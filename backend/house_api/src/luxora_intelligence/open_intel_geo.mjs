/**
 * Destination-specific geographic bounds. Never a global extract.
 */

export function destinationBbox(dest, { radiusMiles = null } = {}) {
  const lat = Number(dest?.geo?.hubLat);
  const lng = Number(dest?.geo?.hubLng);
  const radius = Number(radiusMiles ?? dest?.geo?.radiusMiles ?? 20);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const dLat = radius / 69;
  const cos = Math.cos((lat * Math.PI) / 180) || 0.01;
  const dLng = radius / (69 * Math.abs(cos));
  return {
    south: lat - dLat,
    west: lng - dLng,
    north: lat + dLat,
    east: lng + dLng,
    hubLat: lat,
    hubLng: lng,
    radiusMiles: radius,
  };
}

export function diningRadiusMiles(dest) {
  const full = Number(dest?.geo?.radiusMiles || 25);
  return Math.max(8, Math.min(18, full));
}

export function pointInBbox(lat, lng, bbox) {
  if (!bbox) return false;
  return (
    Number(lat) >= bbox.south &&
    Number(lat) <= bbox.north &&
    Number(lng) >= bbox.west &&
    Number(lng) <= bbox.east
  );
}
