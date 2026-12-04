import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Star, Users, ArrowUpRight } from 'lucide-react';
import { TourPackage } from '../types';
import { formatCurrency, getDiscountedPrice, resolveImageUrl } from '../utils/format';
import { useSettings } from '../contexts/SettingsContext';

export const PackageCard: React.FC<{ pkg: TourPackage }> = ({ pkg }) => {
  const { settings } = useSettings();
  const discountedPrice = getDiscountedPrice(pkg.pricePerPerson, pkg.discountPercentage);
  const hasDiscount = pkg.discountPercentage > 0;

  return (
    <div className="group card-surface flex h-full flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-sand/70 hover:shadow-soft">
      <Link to={`/packages/${pkg.slug}`} className="relative block h-56 shrink-0 overflow-hidden">
        <img
          src={resolveImageUrl(pkg.coverImage)}
          alt={pkg.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <span className="rounded-full bg-ocean/90 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {pkg.category}
          </span>
          {hasDiscount && (
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-navy">
              {pkg.offerTag || `${pkg.discountPercentage}% Off`}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs text-slate-text">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-teal" />
            {pkg.destination?.name || 'Curated Destination'}, {pkg.destination?.country}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-navy">
            <Star className="h-3.5 w-3.5 fill-sand text-sand" />
            {pkg.ratingAverage ? pkg.ratingAverage.toFixed(1) : 'New'}
          </span>
        </div>

        <Link to={`/packages/${pkg.slug}`} className="mt-2 block">
          <h3 className="min-h-[3.25rem] line-clamp-2 text-lg font-semibold leading-snug text-navy transition-colors group-hover:text-ocean">
            {pkg.title}
          </h3>
        </Link>

        <p className="mt-2 min-h-[2.5rem] line-clamp-2 text-sm text-slate-text">{pkg.overview}</p>

        <div className="mt-auto pt-4">
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-slate-text">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-ocean" />
              {pkg.durationDays}D / {pkg.durationNights}N
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-ocean" />
              {pkg.availableSeats} seats left
            </span>
          </div>

          <div className="flex items-end justify-between border-t border-borderLight pt-4">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-slate-text">
              From per person
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-ocean">
                {formatCurrency(discountedPrice, settings.currency)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-text line-through">
                  {formatCurrency(pkg.pricePerPerson, settings.currency)}
                </span>
              )}
            </div>
          </div>

          <Link
            to={`/packages/${pkg.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-ivory px-3.5 py-2 text-xs font-semibold text-ocean transition-colors hover:bg-ocean hover:text-white"
          >
            View Itinerary <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
};
