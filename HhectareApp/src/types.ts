export type UserRole = 'Buyer' | 'Seller' | 'Agent' | 'Investor';
export const landCategories = [
  'Agricultural',
  'Residential',
  'Commercial',
  'Farmhouse',
] as const;
export type LandCategory = (typeof landCategories)[number];
export type EnquiryStatus = 'Pending' | 'Responded' | 'Scheduled';

export interface PropertyMedia {
  uri: string;
  type: 'image' | 'video';
  fileName?: string;
  mimeType?: string;
}

export interface Property {
  id: string;
  title: string;
  location: string;
  district: string;
  category: LandCategory;
  area: string;
  price: number;
  image: string;
  media?: PropertyMedia[];
  verified: boolean;
  description: string;
  seller: string;
  agent_listing?: boolean;
  views: number;
  enquiries: number;
  status: 'Active' | 'Pending' | 'Draft' | 'Paused';
  source?: 'local' | 'x-realtors';
  propertyType?: 'sale' | 'rent';
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle?: string;
  teamRequest?: boolean;
  teamResponse?: string;
  opening?: string;
  createdAt?: string;
  updatedAt?: string;
  buyer: string;
  preview: string;
  date: string;
  status: EnquiryStatus;
}
