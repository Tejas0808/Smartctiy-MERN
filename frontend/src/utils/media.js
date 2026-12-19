export const getMediaUrl = (relativePath) => {
  if (!relativePath) return null;
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (apiUrl.startsWith('http')) {
    return `${apiUrl.replace(/\/api\/?$/, '')}${relativePath}`;
  }
  return relativePath;
};
