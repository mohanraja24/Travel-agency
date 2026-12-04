import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface GoogleMapEmbedProps {
  lat: number;
  lng: number;
  label: string;
}

export const GoogleMapEmbed: React.FC<GoogleMapEmbedProps> = ({ lat, lng, label }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const src = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}&zoom=10`
    : `https://maps.google.com/maps?q=${lat},${lng}&z=10&output=embed`;

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-borderLight px-5 py-3.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-navy">
          <MapPin className="h-4 w-4 text-teal" />
          <span>{label}</span>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-ocean hover:underline"
        >
          Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="h-72 w-full bg-ivory">
        <iframe
          title={`Map of ${label}`}
          src={src}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
};
