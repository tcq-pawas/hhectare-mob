import { galleryItems } from '../src/components/property/PropertyGallery';
import { mediaUrl } from '../src/services/api/mediaUrl';
import { API_BASE } from '../src/constants/config';

it('uses the configured server for Django media and preserves signed URLs', () => {
  const url = 'https://example.com/tour.mp4?key=ab%2Fcd&sig=123';
  expect(mediaUrl(url)).toBe(url);
  expect(mediaUrl('/media/plot.jpg')).toBe(
    API_BASE.split('/api/')[0] + '/media/plot.jpg',
  );
  expect(mediaUrl('file:///phone/plot.jpg')).toBe('');
  expect(mediaUrl('content://picker/123')).toBe('');
});

it('retains the cover and video without duplicate or empty slides', () => {
  const video = { uri: 'https://example.com/plot.mp4', type: 'video' as const };
  const photo = { uri: 'https://example.com/plot.jpg', type: 'image' as const };
  expect(
    galleryItems({
      image: photo.uri,
      media: [video, photo, { uri: '', type: 'image' }],
    }),
  ).toEqual([photo, video]);
  expect(galleryItems({ image: '', media: [video] })).toEqual([video]);
});
