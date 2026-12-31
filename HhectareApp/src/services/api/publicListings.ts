import axios from 'axios';
import type { Property, PropertyMedia, LandCategory } from '../../types';

const origin = 'https://x-realtors.in';
// Public browsing must never inherit Hhectare's session or token refresh interceptor.
const publicClient = axios.create({
  baseURL: origin,
  timeout: 10000,
  withCredentials: false,
});
type Row = Record<string, unknown>;
const isRow = (v: unknown): v is Row =>
  !!v && typeof v === 'object' && !Array.isArray(v);
function category(row: Row): LandCategory {
  const label = [row.category, row.category_display].join(' ');
  if (/residential/i.test(label)) return 'Residential';
  if (/commercial/i.test(label)) return 'Commercial';
  return /farmhouse|weekend farm|farm plot/i.test(label)
    ? 'Farmhouse'
    : 'Agricultural';
}
function area(row: Row) {
  const project = String(row.project_size_acre ?? '').trim();
  if (project)
    return /acre|sq|hectare|bigha/i.test(project)
      ? project
      : project + ' Acres';
  const units: Record<string, string> = {
    sqft: 'Sq.Ft',
    sqyard: 'Sq.Yd',
    acre: 'Acres',
    bigha: 'Bigha',
    hectare: 'Hectares',
  };
  const unit = String(row.area_unit || '').toLowerCase();
  if (row.total_area != null && row.total_area !== '')
    return (String(row.total_area) + ' ' + (units[unit] || unit)).trim();
  if (row.area_sqft != null && row.area_sqft !== '')
    return row.area_sqft + ' Sq.Ft';
  return String(row.plot_sizes || row.area || '');
}
function gallery(row: Row) {
  const items: PropertyMedia[] = [];
  const seen = new Set<string>();
  function add(value: unknown, type: PropertyMedia['type']) {
    if (Array.isArray(value)) {
      value.forEach(child => add(child, type));
      return;
    }
    if (isRow(value)) {
      const nested = value.results || value.items || value.images;
      if (Array.isArray(nested)) {
        add(nested, type);
        return;
      }
      if (String(value.type || value.media_type).startsWith('video'))
        type = 'video';
      value =
        value.url ||
        value.uri ||
        value.image ||
        value.video ||
        value.file ||
        value.src ||
        value.image_url ||
        value.video_url ||
        value.file_url;
    }
    if (typeof value !== 'string' || !value.trim()) return;
    let uri = value.trim();
    if (uri.startsWith('//')) uri = 'https:' + uri;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(uri))
      uri = origin + '/' + uri.replace(/^\/+/, '');
    uri = uri.replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(uri) || seen.has(uri)) return;
    seen.add(uri);
    items.push({
      uri,
      type: /\.(mp4|mov|webm|m4v)([?#]|$)/i.test(uri) ? 'video' : type,
    });
  }
  for (const field of [
    'featured_image',
    'featured_image_url',
    'image',
    'image_url',
    'images',
    'property_images',
    'gallery_images',
    'photos',
  ])
    add(row[field], 'image');
  for (const field of [
    'videos',
    'property_video',
    'property_video_url',
    'drone_video',
    'drone_video_url',
    'video',
    'video_url',
  ])
    add(row[field], 'video');
  add(row.media, 'image');
  return items;
}
function mapListing(row: Row): Property {
  const media = gallery(row);
  const location = String(row.location || '');
  return {
    id: 'xr-' + String(row.id ?? row.slug),
    title: String(row.title || 'Land listing'),
    category: category(row),
    location,
    district: location.split(',').pop()?.trim() || '',
    area: area(row),
    price: Number(row.price) || 0,
    image: media.find(m => m.type === 'image')?.uri || '',
    media,
    verified: false,
    description: String(row.public_description || row.description || ''),
    seller: String(row.seller_name || 'X-Realtors seller'),
    views: Number(row.property_views_count) || 0,
    enquiries: Number(row.inquiry_count || row.lead_count) || 0,
    status: 'Active',
    source: 'x-realtors',
    propertyType: row.property_type === 'rent' ? 'rent' : 'sale',
  };
}
export async function publicListings(query = '') {
  const rows = new Map<string, Property>();
  for (let page = 1; page <= 100; page++) {
    const { data } = await publicClient.get('/api/v1/properties/', {
      params: {
        ordering: '-created_at',
        page,
        search: query.trim() || undefined,
      },
    });
    const entries = Array.isArray(data)
      ? data
      : data?.results ?? data?.data ?? data?.properties;
    if (!Array.isArray(entries)) throw Error('Invalid public catalogue');
    const before = rows.size;
    for (const entry of entries) {
      if (!isRow(entry) || !(entry.id ?? entry.slug)) continue;
      const item = mapListing(entry);
      rows.set(item.id, item);
    }
    if (entries.length && before === rows.size)
      throw Error('Invalid listing page');
    if (!data.next && !data.has_next) return Array.from(rows.values());
    if (!entries.length) break;
  }
  throw Error('Incomplete public catalogue');
}
