"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("react");
const react_leaflet_1 = require("react-leaflet");
const leaflet_1 = __importDefault(require("leaflet"));
function ProofMap({ lat, lng }) {
    const [isClient, setIsClient] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => setIsClient(true), []);
    // Configure default marker icons (Next.js bundling doesn't auto-resolve Leaflet image paths)
    (0, react_1.useEffect)(() => {
        // Only run client-side
        const Icon = leaflet_1.default.Icon.Default;
        delete Icon.prototype._getIconUrl;
        Icon.mergeOptions({
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });
    }, []);
    if (!isClient)
        return null;
    return (<react_leaflet_1.MapContainer {...{ center: [lat, lng], zoom: 13, style: { height: '300px', width: '100%' } }}>
      <react_leaflet_1.TileLayer {...{ attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a> contributors', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' }}/>
      <react_leaflet_1.Marker position={[lat, lng]}>
        <react_leaflet_1.Popup>Proof Location</react_leaflet_1.Popup>
      </react_leaflet_1.Marker>
    </react_leaflet_1.MapContainer>);
}
exports.default = ProofMap;
