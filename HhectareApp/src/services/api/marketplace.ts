import { Enquiry, Property, UserRole } from '../../types';
import { client } from './client';

interface ApiProperty
  extends Omit<Property, 'area' | 'price' | 'seller' | 'enquiries'> {
  area: string | number;
  area_unit: string;
  price: string | number;
  seller: string;
  enquiries_count?: number;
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
}

const toProperty = (item: ApiProperty): Property => ({
  ...item,
  id: String(item.id),
  area: `${item.area} ${item.area_unit}`,
  price: Number(item.price),
  seller: item.seller,
  enquiries: item.enquiries_count ?? 0,
});

const toEnquiry = (item: ApiEnquiry): Enquiry => ({
  id: item.id,
  propertyId: item.property_id,
  buyer: item.buyer_name,
  preview: item.preview || item.message,
  date: new Date(item.created_at).toLocaleDateString(),
  status: item.status,
});

export async function checkBackend() {
  await client.get('/health/');
  return true;
}

export async function listProperties(query = '') {
  const { data } = await client.get<ApiProperty[]>('/properties/', {
    params: query ? { search: query } : undefined,
  });
  return data.map(toProperty);
}

export async function listSavedProperties() {
  const { data } = await client.get<{ property: ApiProperty }[]>('/saved/');
  return data.map(item => toProperty(item.property));
}

export async function saveProperty(propertyId: string) {
  await client.post('/saved/', { property_id: propertyId });
}

export async function unsaveProperty(propertyId: string) {
  await client.delete(`/saved/${propertyId}/`);
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const { data } = await client.get<ApiEnquiry[]>('/enquiries/');
  return data.map(toEnquiry);
}

export async function createEnquiry(propertyId: string, message: string) {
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
  >,
) {
  const areaParts = draft.area.trim().split(/\s+/);
  const areaUnit = areaParts.length > 1 ? areaParts.pop()! : 'Acres';
  const areaValue = areaParts.join(' ') || draft.area;
  const { data } = await client.post<ApiProperty>('/properties/', {
    title: draft.title,
    category: draft.category,
    location: draft.location,
    area: Number(areaValue.replace(/[^0-9.]/g, '')) || 0,
    area_unit: areaUnit,
    price: draft.price,
    description: draft.description,
    image: draft.image,
    status: draft.status,
  });
  return toProperty(data);
}

export async function currentUser(): Promise<{
  id: number;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
}> {
  const { data } = await client.get('/auth/me/');
  return data;
}
