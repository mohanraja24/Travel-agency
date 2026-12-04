import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { Destination } from '../types';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useSettings } from '../contexts/SettingsContext';

export const DestinationCard: React.FC<{ destination: Destination }> = ({ destination }) => {
  const { settings } = useSettings();

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className="group card-surface flex h-full flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-sand/70 hover:shadow-soft"
    >
      <div className="relative h-60 shrink-0 overflow-hidden">
        <img
          src={resolveImageUrl(destination.coverImage)}
          alt={destination.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/70 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-ocean backdrop-blur-sm">
          {destination.category}
        </span>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <div className="flex items-center gap-1 text-xs text-sand-light">
            <MapPin className="h-3.5 w-3.5" />
            <span>
              {destination.country} • {destination.continent}
            </span>
          </div>
          <h3 className="mt-1 text-xl font-semibold text-white">{destination.name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <p className="min-h-[2.75rem] line-clamp-2 text-sm leading-relaxed text-slate-text">
          {destination.tagline}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-borderLight pt-3.5 text-sm">
          <span className="text-slate-text">
            {destination.packageCount ? `${destination.packageCount} curated tour(s)` : 'Explore destination'}
            {destination.startingPrice
              ? ` • From ${formatCurrency(destination.startingPrice, settings.currency)}`
              : ''}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-ocean transition-transform group-hover:translate-x-0.5">
            Discover <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
};
