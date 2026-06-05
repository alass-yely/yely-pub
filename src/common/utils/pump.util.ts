export const normalizePumpCode = (pumpCode: string): string => {
  return pumpCode
    .trim()
    .replace(/\s+/g, '')
    .replace(/_/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .toUpperCase();
};
