export type UserRole = 'Buyer' | 'Seller';
export type LandCategory =
  | 'Agricultural'
  | 'Residential'
  | 'Commercial'
  | 'Farmhouse';
export type EnquiryStatus = 'Pending' | 'Responded' | 'Scheduled';

export interface Property {
  id: string;
  title: string;
  location: string;
  district: string;
  category: LandCategory;
  area: string;
  price: number;
  image: string;
  verified: boolean;
  description: string;
  seller: string;
  views: number;
  enquiries: number;
  status: 'Active' | 'Pending' | 'Draft' | 'Paused';
}

export interface Enquiry {
  id: string;
  propertyId: string;
  buyer: string;
  preview: string;
  date: string;
  status: EnquiryStatus;
}

export const mockProperties: Property[] = [
  {
    id: 'HH-2481',
    title: 'Quiet acres by the lake',
    location: 'Mulshi, Pune',
    district: 'Pune',
    category: 'Farmhouse',
    area: '2.5 Acres',
    price: 8750000,
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1100&auto=format&fit=crop&q=85',
    verified: true,
    description:
      'A thoughtfully located parcel surrounded by open countryside, with gentle terrain and year-round road access. Ideal for a private farmhouse or a long-term land investment.',
    seller: 'Anand Deshmukh',
    views: 1240,
    enquiries: 18,
    status: 'Active',
  },
  {
    id: 'HH-2476',
    title: 'A greener kind of getaway',
    location: 'Karjat, Raigad',
    district: 'Raigad',
    category: 'Agricultural',
    area: '1.8 Acres',
    price: 5425000,
    image:
      'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1100&auto=format&fit=crop&q=85',
    verified: true,
    description:
      'Fertile land with a beautiful tree line, clear ownership records and access from a maintained village road.',
    seller: 'Meera Shah',
    views: 876,
    enquiries: 12,
    status: 'Active',
  },
  {
    id: 'HH-2462',
    title: 'Room to grow, close to Pune',
    location: 'Paud, Pune',
    district: 'Pune',
    category: 'Residential',
    area: '8,000 Sq.Ft',
    price: 3680000,
    image:
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1100&auto=format&fit=crop&q=85',
    verified: true,
    description:
      'A well connected plot in a quiet neighbourhood with nearby utilities and a clear approach road.',
    seller: 'Kunal Patil',
    views: 642,
    enquiries: 9,
    status: 'Active',
  },
  {
    id: 'HH-2459',
    title: 'The orchard at the foothills',
    location: 'Bhor, Pune',
    district: 'Pune',
    category: 'Agricultural',
    area: '3.2 Acres',
    price: 9900000,
    image:
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1100&auto=format&fit=crop&q=85',
    verified: false,
    description:
      'Expansive countryside land with mature trees and a peaceful outlook across the surrounding hills.',
    seller: 'Rohan Kulkarni',
    views: 518,
    enquiries: 5,
    status: 'Active',
  },
];

export const mockEnquiries: Enquiry[] = [
  {
    id: 'EN-1024',
    propertyId: 'HH-2481',
    buyer: 'Aarav Mehta',
    preview: 'Could you share more about the approach road and water access?',
    date: 'Today, 10:42 am',
    status: 'Pending',
  },
  {
    id: 'EN-1020',
    propertyId: 'HH-2476',
    buyer: 'Isha Kulkarni',
    preview: 'I would love to schedule a visit this weekend.',
    date: 'Yesterday',
    status: 'Scheduled',
  },
  {
    id: 'EN-1013',
    propertyId: 'HH-2462',
    buyer: 'Neil Shah',
    preview: 'Are the title documents available for review?',
    date: 'Mon, 24 Nov',
    status: 'Responded',
  },
];
