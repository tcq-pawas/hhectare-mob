import { publicListings } from './publicListings';
import { mediaUrl } from './mediaUrl';
import { Enquiry, Property, PropertyMedia } from '../../types';
import { AuthUser } from './auth';
import { client } from './client';

interface ApiProperty
  extends Omit<Property, 'area' | 'price' | 'seller' | 'enquiries' | 'media'> {
  area: string | number;
  area_unit: string;
  price: string | number;
  seller: string;
  enquiries_count?: number;
  media?: { url: string; type: 'image' | 'video'; position: number }[];
}

interface ApiEnquiry {
  id: string;
  property_id: string;
  property_title: string;
  buyer_name: string;
  message: string;
  preview: string;
  status: Enquiry['status'];
  created_at: string;
  updated_at?: string;
}

const toProperty = (item: ApiProperty): Property => {
  const media: PropertyMedia[] = (item.media ?? [])
    .map(file => ({
      uri: mediaUrl(file.url),
      type: file.type,
    }))
    .filter(file => file.uri);
  return {
    ...item,
    id: String(item.id),
    area: `${item.area} ${item.area_unit}`,
    price: Number(item.price),
    seller: item.seller,
    enquiries: item.enquiries_count ?? 0,
    media,
    image:
      media.find(file => file.type === 'image')?.uri ?? mediaUrl(item.image),
    source: item.source ?? 'local',
  };
};

const toEnquiry = (item: ApiEnquiry): Enquiry => ({
  id: item.id,
  propertyId: item.property_id,
  propertyTitle: item.property_title,
  buyer: item.buyer_name,
  opening: item.message,
  createdAt: item.created_at,
  updatedAt: item.updated_at ?? item.created_at,
  preview: item.preview || item.message,
  date: new Date(item.updated_at ?? item.created_at).toLocaleDateString(),
  status: item.status,
});

export async function listLocalProperties(query = '', mine = false) {
  const { data } = await client.get<ApiProperty[]>('/properties/', {
    params: { search: query || undefined, mine: mine || undefined },
  });
  return data.map(toProperty);
}

export async function listXRealtorsProperties(query = '') {
  try {
    return { rows: await publicListings(query), stale: false };
  } catch {
    return proxyListings(query);
  }
}
async function proxyListings(query: string) {
  const { data, headers } = await client.get<Property[]>(
    '/external/properties/',
    {
      params: query ? { search: query } : undefined,
      timeout: 30000,
    },
  );
  const rows = data.map(item => {
    const media = (item.media ?? [])
      .map(file => ({ ...file, uri: mediaUrl(file.uri) }))
      .filter(file => file.uri);
    return {
      ...item,
      id: String(item.id),
      price: Number(item.price),
      media,
      image:
        mediaUrl(item.image) ||
        media.find(file => file.type === 'image')?.uri ||
        '',
      source: 'x-realtors' as const,
    };
  });
  return { rows, stale: headers['x-listing-source'] === 'cached' };
}

export async function listSavedProperties() {
  const { data } = await client.get<{ property: ApiProperty }[]>('/saved/');
  const local = data.map(item => ({ id: String(item.property.id) }));
  const saved = await client
    .get<{ property_id: string }[]>('/external/saved/')
    .catch(() => null);
  return [
    ...local,
    ...(saved?.data ?? []).map(row => ({ id: row.property_id })),
  ];
}

export async function saveProperty(propertyId: string) {
  await client.post(
    propertyId.startsWith('xr-') ? '/external/saved/' : '/saved/',
    { property_id: propertyId },
  );
}

export async function unsaveProperty(propertyId: string) {
  if (propertyId.startsWith('xr-')) {
    await client.delete('/external/saved/', {
      params: { property_id: propertyId },
    });
    return;
  }
  await client.delete(`/saved/${propertyId}/`);
}

type TeamRequest = Pick<
  ApiEnquiry,
  | 'id'
  | 'property_id'
  | 'property_title'
  | 'message'
  | 'created_at'
  | 'updated_at'
> & { response: string };
function toTeamRequest(row: TeamRequest): Enquiry {
  return {
    ...toEnquiry({
      ...row,
      buyer_name: 'You',
      preview: row.response || row.message,
      status: row.response ? 'Responded' : 'Pending',
    }),
    teamRequest: true,
    teamResponse: row.response,
  };
}
export async function listEnquiries(includeTeam = false): Promise<Enquiry[]> {
  const { data } = await client.get<ApiEnquiry[]>('/enquiries/');
  const rows = data.map(toEnquiry);
  if (!includeTeam) return rows;
  const requests = await client.get<TeamRequest[]>('/external/enquiries/');
  return [...rows, ...requests.data.map(toTeamRequest)].sort(
    (a, b) => Date.parse(b.updatedAt || '') - Date.parse(a.updatedAt || ''),
  );
}

export async function createEnquiry(propertyId: string, message: string) {
  if (propertyId.startsWith('xr-')) {
    const { data } = await client.post<TeamRequest>('/external/enquiries/', {
      property_id: propertyId,
      message,
    });
    return toTeamRequest(data);
  }
  const { data } = await client.post<ApiEnquiry>('/enquiries/', {
    property_id: propertyId,
    message,
  });
  return toEnquiry(data);
}

export async function updateEnquiry(id: string, status: Enquiry['status']) {
  const { data } = await client.patch<ApiEnquiry>(`/enquiries/${id}/`, {
    status,
  });
  return toEnquiry(data);
}

export async function createListing(
  draft: Pick<
    Property,
    | 'title'
    | 'category'
    | 'location'
    | 'area'
    | 'price'
    | 'description'
    | 'image'
    | 'status'
    | 'media'
  >,
  onProgress?: (percent: number) => void,
) {
  const areaParts = draft.area.trim().split(/\s+/);
  const areaUnit = areaParts.length > 1 ? areaParts.pop()! : 'Acres';
  const areaValue = areaParts.join(' ') || draft.area;
  const form = new FormData();
  form.append('title', draft.title);
  form.append('category', draft.category);
  form.append('location', draft.location);
  form.append('area', String(Number(areaValue.replace(/[^0-9.]/g, '')) || 0));
  form.append('area_unit', areaUnit);
  form.append('price', String(draft.price));
  form.append('description', draft.description);
  form.append('image', mediaUrl(draft.image));
  form.append('status', draft.status);
  (draft.media ?? []).forEach((media, index) => {
    const extension =
      media.fileName?.split('.').pop() ||
      (media.type === 'video' ? 'mp4' : 'jpg');
    const mimeType =
      media.mimeType ||
      `${media.type}/${extension === 'jpg' ? 'jpeg' : extension}`;
    form.append('media', {
      uri: media.uri,
      name: media.fileName || `property-${index}.${extension}`,
      type: mimeType,
    } as any);
  });
  const { data } = await client.post<ApiProperty>('/properties/', form, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'X-Listing-Media-Count': String(draft.media?.length ?? 0),
    },
    // The emulator may need several minutes to transmit a single full-resolution photo.
    timeout: draft.media?.length ? 600_000 : 30_000,
    onUploadProgress: ({ loaded, total }) => {
      if (total)
        onProgress?.(Math.min(100, Math.floor((100 * loaded) / total)));
    },
  });
  return toProperty(data);
}

export async function currentUser(): Promise<AuthUser> {
  const { data } = await client.get<AuthUser>('/auth/me/');
  return data;
}

export interface ChatReply {
  id: number;
  text: string;
  mine: boolean;
  created_at: string;
}
export async function listReplies(id: string, after: number) {
  const { data } = await client.get<ChatReply[]>(
    '/enquiries/' + id + '/messages/',
    { params: { after } },
  );
  return data;
}
export async function postReply(id: string, text: string, clientId: string) {
  const { data } = await client.post<ChatReply>(
    '/enquiries/' + id + '/messages/',
    { text, client_id: clientId },
  );
  return data;
}
