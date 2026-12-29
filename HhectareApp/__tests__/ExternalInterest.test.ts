import { client } from '../src/services/api/client';
import {
  createEnquiry,
  listEnquiries,
  saveProperty,
  unsaveProperty,
} from '../src/services/api/marketplace';
jest.unmock('../src/services/api/marketplace');
jest.mock('../src/services/api/client', () => ({
  client: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
const request = {
  id: 'req',
  property_id: 'xr-25',
  property_title: 'Garden',
  message: 'Details',
  created_at: '2026-01-01',
  response: '',
};
it('uses the signed-in Hhectare client for external requests and replies', async () => {
  (client.post as jest.Mock).mockResolvedValueOnce({ data: request });
  const row = await createEnquiry('xr-25', 'Details');
  expect(client.post).toHaveBeenCalledWith('/external/enquiries/', {
    property_id: 'xr-25',
    message: 'Details',
  });
  expect(row).toMatchObject({
    teamRequest: true,
    status: 'Pending',
    propertyId: 'xr-25',
  });
  (client.get as jest.Mock)
    .mockResolvedValueOnce({ data: [] })
    .mockResolvedValueOnce({
      data: [{ ...request, response: 'Here are the details' }],
    });
  expect(await listEnquiries(true)).toMatchObject([
    { status: 'Responded', teamResponse: 'Here are the details' },
  ]);
});
it('keeps external bookmarks and local enquiries on their own routes', async () => {
  await saveProperty('xr-25');
  await unsaveProperty('xr-25');
  expect(client.post).toHaveBeenCalledWith('/external/saved/', {
    property_id: 'xr-25',
  });
  expect(client.delete).toHaveBeenCalledWith('/external/saved/', {
    params: { property_id: 'xr-25' },
  });
  (client.post as jest.Mock).mockResolvedValueOnce({
    data: { ...request, property_id: 'local', status: 'Pending' },
  });
  const row = await createEnquiry('local', 'Details');
  expect(client.post).toHaveBeenCalledWith('/enquiries/', {
    property_id: 'local',
    message: 'Details',
  });
  expect(row.teamRequest).toBeUndefined();
});
