import { UserRole } from '../types';
import type { LineIconName } from '../components/ui/LineIcon';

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

type Tab = { route: AppRoute; label: string; icon: LineIconName };
const buyerTabs: Tab[] = [
  { route: 'BuyerHome', label: 'Home', icon: 'home' },
  { route: 'Search', label: 'Explore', icon: 'search' },
  { route: 'Saved', label: 'Saved', icon: 'heart' },
  { route: 'BuyerEnquiries', label: 'Enquiries', icon: 'enquiries' },
  { route: 'Profile', label: 'Profile', icon: 'profile' },
];
const sellerTabs: Tab[] = [
  { route: 'SellerHome', label: 'Dashboard', icon: 'home' },
  { route: 'Listings', label: 'Listings', icon: 'listings' },
  { route: 'AddLand', label: 'Add Land', icon: 'plus' },
  { route: 'SellerEnquiries', label: 'Enquiries', icon: 'enquiries' },
  { route: 'Profile', label: 'Profile', icon: 'profile' },
];
export const tabsByRole: Record<UserRole, Tab[]> = {
  Buyer: buyerTabs,
  Seller: sellerTabs,
  Agent: sellerTabs,
  Investor: buyerTabs,
};
