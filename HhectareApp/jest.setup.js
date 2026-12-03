jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn().mockResolvedValue(false),
  setGenericPassword: jest.fn().mockResolvedValue(true),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

jest.mock('./src/services/api/marketplace', () => ({
  checkBackend: jest.fn().mockResolvedValue(true),
  listProperties: jest.fn().mockResolvedValue([]),
  listSavedProperties: jest.fn().mockResolvedValue([]),
  listEnquiries: jest.fn().mockResolvedValue([]),
  updateEnquiry: jest.fn().mockResolvedValue(undefined),
  createEnquiry: jest.fn().mockResolvedValue(undefined),
  createListing: jest.fn().mockResolvedValue(undefined),
  saveProperty: jest.fn().mockResolvedValue(undefined),
  unsaveProperty: jest.fn().mockResolvedValue(undefined),
  currentUser: jest.fn().mockResolvedValue(null),
}));
