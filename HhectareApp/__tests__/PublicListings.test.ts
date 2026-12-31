import axios from 'axios';
import { client } from '../src/services/api/client';
import { listXRealtorsProperties } from '../src/services/api/marketplace';
jest.unmock('../src/services/api/marketplace');
jest.mock('../src/services/api/client', () => ({ client: { get: jest.fn() } }));
jest.mock('axios', () => ({ create: jest.fn(() => ({ get: jest.fn() })) }));
const get = (axios.create as jest.Mock).mock.results[0].value.get;
it('loads all public pages independently of the authenticated Django client', async () => {
  expect(axios.create).toHaveBeenCalledWith(
    expect.objectContaining({
      baseURL: 'https://x-realtors.in',
      withCredentials: false,
    }),
  );
  get
    .mockResolvedValueOnce({
      data: {
        results: [
          {
            id: 21,
            title: 'Farm',
            category_display: 'Weekend Farm',
            location: 'Mulshi, Pune',
            total_area: '2',
            area_unit: 'acre',
            price: '100000.00',
            featured_image: '/media/plot.jpg',
            images: [{ url: '/media/plot.jpg' }],
            videos: [{ video_url: '/media/clip.mp4' }],
          },
        ],
        next: 'page 2',
      },
    })
    .mockResolvedValueOnce({
      data: { results: [{ id: 22, title: 'Plot', category: 'residential' }] },
    });
  const { rows } = await listXRealtorsProperties();
  expect(client.get).not.toHaveBeenCalled();
  expect(get).toHaveBeenLastCalledWith('/api/v1/properties/', {
    params: expect.objectContaining({ page: 2 }),
  });
  expect(rows.map(r => r.id)).toEqual(['xr-21', 'xr-22']);
  expect(rows[0]).toMatchObject({
    category: 'Farmhouse',
    price: 100000,
    area: '2 Acres',
    district: 'Pune',
    image: 'https://x-realtors.in/media/plot.jpg',
    media: [{ type: 'image' }, { type: 'video' }],
  });
});
it('falls back to Django when public access fails', async () => {
  get.mockRejectedValueOnce(new Error('offline'));
  (client.get as jest.Mock).mockResolvedValueOnce({
    data: [{ id: 'xr-5', price: '100' }],
    headers: { 'x-listing-source': 'cached' },
  });
  expect(await listXRealtorsProperties()).toMatchObject({
    stale: true,
    rows: [{ id: 'xr-5', price: 100 }],
  });
});
