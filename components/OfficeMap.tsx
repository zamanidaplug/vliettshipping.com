import { Navigation } from 'lucide-react';

// OpenStreetMap embed with a pin, plus a directions link that opens the visitor's maps app.
export default function OfficeMap({ lat, lng, address, className = 'h-80' }: { lat: number; lng: number; address: string; className?: string }) {
  const dx = 0.012, dy = 0.0065;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - dx}%2C${lat - dy}%2C${lng + dx}%2C${lat + dy}&layer=mapnik&marker=${lat}%2C${lng}`;
  return (
    <div className="relative">
      <iframe title={`Map: ${address}`} className={`w-full border-0 ${className}`} loading="lazy" src={src} />
      <a href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`} target="_blank" rel="noopener noreferrer" className="btn btn-brand absolute bottom-3 left-3 shadow-lg"><Navigation size={14} />Get directions</a>
    </div>
  );
}
