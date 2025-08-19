"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaticProofMapUrl = exports.getStaticProofMapUrlLocationIQ = exports.getStaticProofMapUrlOSM = void 0;
// map helpers using OSM static and LocationIQ fallback
function getStaticProofMapUrlOSM(lat, lng, zoom = 13, width = 600, height = 300) {
    return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=${width}x${height}&markers=${lat},${lng},red-pushpin`;
}
exports.getStaticProofMapUrlOSM = getStaticProofMapUrlOSM;
function getStaticProofMapUrlLocationIQ(lat, lng, zoom = 13, width = 600, height = 300) {
    // Requires LOCATIONIQ_KEY in env
    const key = process.env.LOCATIONIQ_KEY;
    if (!key)
        return null;
    // LocationIQ static map endpoint
    return `https://maps.locationiq.com/v2/staticmap?key=${key}&center=${lat},${lng}&zoom=${zoom}&size=${width}x${height}&markers=icon:large-red-cutout|${lat},${lng}`;
}
exports.getStaticProofMapUrlLocationIQ = getStaticProofMapUrlLocationIQ;
function getStaticProofMapUrl(lat, lng) {
    const osm = getStaticProofMapUrlOSM(lat, lng);
    if (process.env.LOCATIONIQ_KEY) {
        const liq = getStaticProofMapUrlLocationIQ(lat, lng);
        return { primary: osm, fallback: liq };
    }
    return { primary: osm, fallback: null };
}
exports.getStaticProofMapUrl = getStaticProofMapUrl;
