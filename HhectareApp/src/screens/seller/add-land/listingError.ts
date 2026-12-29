import { isAxiosError } from 'axios';
export function listingError(cause: unknown, hasMedia: boolean) {
  if (!isAxiosError(cause))
    return cause instanceof Error &&
      cause.message.startsWith('Sign in with a seller')
      ? cause.message
      : 'Unable to confirm the save. Check My listings before retrying.';
  const { response, code } = cause;
  if (response?.status === 413)
    return 'Upload too large. Choose smaller photos or shorter videos.';
  if (response?.status === 401)
    return 'Your session expired. Sign in again to save this listing.';
  if (response?.status === 403)
    return 'A seller account is required to save listings.';
  if (
    response?.status === 400 &&
    response.data &&
    typeof response.data === 'object'
  ) {
    const fields = Object.entries(response.data)
      .map(([key, value]) => {
        const label = ['detail', 'non_field_errors'].includes(key)
          ? ''
          : key.replace(/_/g, ' ') + ' - ';
        const text = Array.isArray(value)
          ? value.join(' ')
          : typeof value === 'string'
          ? value
          : '';
        return text ? label + text : '';
      })
      .filter(Boolean);
    if (fields.length) return fields.join('\n');
  }
  if (code === 'ECONNABORTED' || code === 'ETIMEDOUT')
    return 'Upload timed out. Check My listings before retrying. Try a smaller file or a faster connection.';
  if (!response)
    return hasMedia
      ? 'Upload interrupted. Check your connection and reselect any unavailable photos or videos.'
      : 'Cannot reach Hhectare. Check your connection and try again.';
  return (
    'Could not confirm the save (HTTP ' +
    response.status +
    '). Check My listings before retrying.'
  );
}
