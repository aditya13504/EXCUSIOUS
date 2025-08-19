import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
type ProofMapProps = { lat: number; lng: number };
export default function ProofMap({ lat, lng }: ProofMapProps) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  // Configure default marker icons (Next.js bundling doesn't auto-resolve Leaflet image paths)
  useEffect(() => {
    // Only run client-side
    const Icon = L.Icon.Default as any;
    delete Icon.prototype._getIconUrl;
    Icon.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }, []);

  if (!isClient) return null;
  return (
    <MapContainer {...({ center: [lat, lng], zoom: 13, style: { height: '300px', width: '100%' } } as any)}>
      <TileLayer {...({ attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a> contributors', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' } as any)} />
      <Marker position={[lat, lng]}>
        <Popup>Proof Location</Popup>
      </Marker>
    </MapContainer>
  );
}