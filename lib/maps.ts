// map helpers using OSM static and LocationIQ fallback
export function getStaticProofMapUrlOSM(lat: number, lng: number, zoom = 13, width = 600, height = 300) {
  return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=${width}x${height}&markers=${lat},${lng},red-pushpin`;
}

export function getStaticProofMapUrlLocationIQ(lat: number, lng: number, zoom = 13, width = 600, height = 300) {
  // Requires LOCATIONIQ_KEY in env
  const key = process.env.LOCATIONIQ_KEY;
  if (!key) return null;
  // LocationIQ static map endpoint
  return `https://maps.locationiq.com/v2/staticmap?key=${key}&center=${lat},${lng}&zoom=${zoom}&size=${width}x${height}&markers=icon:large-red-cutout|${lat},${lng}`;
}

export function getStaticProofMapUrl(lat: number, lng: number) {
  const osm = getStaticProofMapUrlOSM(lat, lng);
  if (process.env.LOCATIONIQ_KEY) {
    const liq = getStaticProofMapUrlLocationIQ(lat, lng);
    return { primary: osm, fallback: liq };
  }
  return { primary: osm, fallback: null };
}
