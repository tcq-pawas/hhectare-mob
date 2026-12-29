import { client } from '../src/services/api/client';
import { createListing } from '../src/services/api/marketplace';
import { listingError } from '../src/screens/seller/add-land/listingError';
jest.unmock('../src/services/api/marketplace');
jest.mock('../src/services/api/client', () => ({
  client: { post: jest.fn() },
}));
// Node's built-in FormData stringifies React Native file descriptors.
const runtime = globalThis as typeof globalThis & { FormData: typeof FormData };
const originalForm = runtime.FormData;
beforeAll(() => {
  runtime.FormData = jest.requireActual(
    'react-native/Libraries/Network/FormData',
  ).default;
});
afterAll(() => {
  runtime.FormData = originalForm;
});
it.each(['Active', 'Draft'] as const)(
  'uploads a residential listing as %s and reports progress',
  async status => {
    const uri = 'file:///cache/plot.jpg';
    const progress = jest.fn();
    const draft = {
      title: 'Plot',
      area: '0.5 Acres',
      category: 'Residential' as const,
      price: 1000000,
      location: 'Gorakhpur',
      description: 'Colony',
      status,
      image: uri,
      media: [
        {
          type: 'image' as const,
          uri,
          fileName: 'plot.jpg',
          mimeType: 'image/jpeg',
        },
      ],
    };
    (client.post as jest.Mock).mockImplementationOnce(
      async (path, form, options) => {
        expect(path).toBe('/properties/');
        expect(options.headers['X-Listing-Media-Count']).toBe('1');
        expect(form.getAll('area')).toEqual(['0.5']);
        expect(form.getAll('status')).toEqual([status]);
        expect(form.getAll('image')).toEqual(['']);
        expect(form.getAll('media')[0]).toMatchObject({
          uri,
          type: 'image/jpeg',
        });
        expect(options.timeout).toBeGreaterThan(120000);
        options.onUploadProgress({ loaded: 250, total: 1000 });
        options.onUploadProgress({ loaded: 1000, total: 1000 });
        return {
          data: {
            ...draft,
            id: 'one',
            area: '0.50',
            area_unit: 'Acres',
            media: [{ type: 'image', url: '/media/plot.jpg' }],
          },
        };
      },
    );
    const result = await createListing(draft, progress);
    expect(result.status).toBe(status);
    expect(result.image).toContain('/media/plot.jpg');
    expect(progress.mock.calls).toEqual([[25], [100]]);
  },
);
it('shows Django field errors and distinguishes oversized uploads from timeouts', () => {
  const failure = (status: number, data: object) =>
    listingError({ isAxiosError: true, response: { status, data } }, true);
  expect(failure(400, { area: ['Use two decimal places.'] })).toContain(
    'area - Use two decimal places.',
  );
  expect(failure(413, {})).toContain('too large');
  expect(
    listingError({ isAxiosError: true, code: 'ETIMEDOUT' }, true),
  ).toContain('timed out');
});
