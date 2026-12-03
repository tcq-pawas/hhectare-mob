import { Enquiry, Property, mockProperties } from '../types';

/** Service boundary kept API-shaped so the mock implementation can be replaced with Django later. */
export interface MarketplaceService {
  listProperties(query?: string): Promise<Property[]>;
  createEnquiry(propertyId: string): Promise<Enquiry>;
  publishListing(property: Property): Promise<Property>;
}

export const mockMarketplaceService: MarketplaceService = {
  async listProperties(query = '') {
    const needle = query.trim().toLocaleLowerCase();
    return mockProperties.filter(
      item =>
        !needle ||
        `${item.title} ${item.location} ${item.category}`
          .toLocaleLowerCase()
          .includes(needle),
    );
  },
  async createEnquiry(propertyId) {
    return {
      id: `EN-${Date.now()}`,
      propertyId,
      buyer: 'You',
      preview: 'I am interested in this land. Please share more details.',
      date: 'Just now',
      status: 'Pending',
    };
  },
  async publishListing(property) {
    return { ...property };
  },
};
