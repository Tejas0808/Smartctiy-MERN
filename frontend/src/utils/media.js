export const getMediaUrl = (value) => {
  if (!value) return null;
  if (/^(https?:\/\/|data:)/i.test(value)) return value;
  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (apiUrl.startsWith('http')) {
    return `${apiUrl.replace(/\/api\/?$/, '')}${value}`;
  }
  return value;
};
