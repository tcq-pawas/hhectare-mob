import { API_BASE } from '../../constants/config';

// Django may return a relative file path when serializing a nested property.
export function mediaUrl(value?: string | null) {
  const url = value?.trim() ?? '';
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('//')) return 'https:' + url;
  if (/^\/?media\//.test(url))
    return API_BASE.split('/api/')[0] + '/' + url.replace(/^\//, '');
  return '';
}
