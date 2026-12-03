import { UserRole } from '../types';

export type AppRoute =
  | 'UnifiedLogin'
  | 'Search'
  | 'Filters'
  | 'PropertyDetails'
  | 'BuyerHome'
  | 'Saved'
  | 'BuyerEnquiries'
  | 'SellerHome'
  | 'Listings'
  | 'AddLand'
  | 'PreviewListing'
  | 'EnquiryDetail'
  | 'SellerEnquiries'
  | 'ListingDetails'
  | 'Profile'
  | 'Notifications'
  | 'Help'
  | 'Kyc'
  | 'Plans'
  | 'NoInternet'
  | 'EmptyState';

export interface RouteParams {
  propertyId?: string;
  enquiryId?: string;
}

export const tabsByRole: Record<
  UserRole,
  { route: AppRoute; label: string; icon: string }[]
> = {
  Buyer: [
    { route: 'BuyerHome', label: 'Home', icon: '⌂' },
    { route: 'Search', label: 'Explore', icon: '⌕' },
    { route: 'Saved', label: 'Saved', icon: '♡' },
    { route: 'BuyerEnquiries', label: 'Enquiries', icon: '▤' },
    { route: 'Profile', label: 'Profile', icon: '♙' },
  ],
  Seller: [
    { route: 'SellerHome', label: 'Dashboard', icon: '⌂' },
    { route: 'Listings', label: 'Listings', icon: '▧' },
    { route: 'AddLand', label: 'Add Land', icon: '+' },
    { route: 'SellerEnquiries', label: 'Enquiries', icon: '▤' },
    { route: 'Profile', label: 'Profile', icon: '♙' },
  ],
};
