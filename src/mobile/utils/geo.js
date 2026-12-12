// Koordináta-segédek

export const DEFAULT_COORDS = {
  latitude: 46.5425,
  longitude: 24.5575,
};

// számmá alakít, érvénytelen értéknél null
export const toCoord = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

// { latitude, longitude } vagy null, ha bármelyik hiányzik
export const toPoint = (lat, lng) => {
  const latitude = toCoord(lat);
  const longitude = toCoord(lng);
  return latitude !== null && longitude !== null ? { latitude, longitude } : null;
};

export const isValidCoords = (coords) =>
  Number.isFinite(coords?.latitude) &&
  Number.isFinite(coords?.longitude) &&
  coords.latitude >= -90 &&
  coords.latitude <= 90 &&
  coords.longitude >= -180 &&
  coords.longitude <= 180;