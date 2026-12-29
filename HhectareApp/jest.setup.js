jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: () => (props: Record<string, unknown>) =>
        React.createElement(View, props),
    },
  );
});

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn().mockResolvedValue({ didCancel: true }),
}));

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn().mockResolvedValue(false),
  setGenericPassword: jest.fn().mockResolvedValue(true),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

jest.mock('./src/services/api/marketplace', () => ({
  listLocalProperties: jest.fn().mockResolvedValue([]),
  listXRealtorsProperties: jest.fn().mockResolvedValue({rows: [], stale: false}),
  listSavedProperties: jest.fn().mockResolvedValue([]),
  listReplies: jest.fn().mockResolvedValue([]),
  postReply: jest.fn(),
  listEnquiries: jest.fn().mockResolvedValue([]),
  updateEnquiry: jest.fn().mockResolvedValue(undefined),
  createEnquiry: jest.fn().mockResolvedValue(undefined),
  createListing: jest.fn().mockResolvedValue(undefined),
  saveProperty: jest.fn().mockResolvedValue(undefined),
  unsaveProperty: jest.fn().mockResolvedValue(undefined),
  currentUser: jest.fn().mockResolvedValue(null),
}));
