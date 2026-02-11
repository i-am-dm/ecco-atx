export const SOCRATA_ENDPOINTS = {
  sr311: 'https://data.austintexas.gov/resource/xwdj-i9he.json',
  crash: 'https://data.austintexas.gov/resource/y2wy-tgr5.json',
  fire: 'https://data.austintexas.gov/resource/wpu4-x69d.json',
} as const;

export const AUSTIN_CENTER = {
  latitude: 30.2672,
  longitude: -97.7431,
} as const;

export const AUSTIN_BOUNDS = {
  lat: { min: 29.5, max: 30.7 },
  lng: { min: -98.2, max: -97.3 },
} as const;

export const SOCRATA_PAGE_SIZE = 10000;
