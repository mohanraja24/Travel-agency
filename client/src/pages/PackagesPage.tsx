import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PackageCard } from '../components/PackageCard';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SEO } from '../components/SEO';
import { CardSkeleton } from '../components/Skeletons';
import { api } from '../services/api';
import { Destination, PaginationMeta, TourPackage } from '../types';

const PACKAGE_CATEGORIES = [
  'Domestic Tours',
  'International Tours',
  'Family Tours',
  'Honeymoon Packages',
  'Adventure Tours',
  'Group Tours',
  'Luxury Tours',
  'Weekend Getaways',
  'Customized Tours',
];

export const PackagesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const destination = searchParams.get('destination') || '';
  const category = searchParams.get('category') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const duration = searchParams.get('duration') || '';
  const departureDate = searchParams.get('departureDate') || '';
  const sort = searchParams.get('sort') || 'popular';
  const domestic = searchParams.get('domestic') || '';
  const specialOffer = searchParams.get('specialOffer') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    api.get('/destinations?limit=50').then((res) => {
      setDestinations(res.data.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '9');
        params.set('sort', sort);
        if (search) params.set('search', search);
        if (destination) params.set('destination', destination);
        if (category) params.set('category', category);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (departureDate) params.set('departureDate', departureDate);
        if (domestic) params.set('domestic', domestic);
        if (specialOffer) params.set('specialOffer', specialOffer);

        if (duration === 'short') {
          params.set('minDays', '1');
          params.set('maxDays', '4');
        } else if (duration === 'medium') {
          params.set('minDays', '5');
          params.set('maxDays', '7');
        } else if (duration === 'long') {
          params.set('minDays', '8');
        }

        const res = await api.get(`/packages?${params.toString()}`);
        setPackages(res.data.data || []);
        setMeta(res.data.meta || null);
      } catch {
        setPackages([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, [search, destination, category, maxPrice, duration, departureDate, sort, domestic, specialOffer, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div>
      <SEO
        title="Tour Packages"
        description="Filter curated domestic and international tour packages by destination, budget, duration, departure date, and travel category."
      />

      <section className="bg-ocean py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sand">
            Curated Departures
          </span>
          <BlurText
            as="h1"
            text="Tour Packages"
            className="mt-2 text-3xl font-bold text-white sm:text-5xl"
          />
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Thoughtfully paced itineraries with verified luxury stays, private guides, and
            transparent pricing.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="card-surface p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParam('search', searchInput.trim());
            }}
            className="grid gap-3 md:grid-cols-12"
          >
            <div className="relative md:col-span-4">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tours, destinations..."
                className="input-field pl-10"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={destination}
                onChange={(e) => updateParam('destination', e.target.value)}
                className="input-field"
              >
                <option value="">All Destinations</option>
                {destinations.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                className="input-field"
              >
                <option value="">All Categories</option>
                {PACKAGE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="input-field"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="duration_asc">Shortest Duration</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <button type="submit" className="btn-primary w-full px-3">
                Find
              </button>
            </div>
          </form>

          {/* Secondary Filter Row */}
          <div className="mt-4 grid gap-3 border-t border-borderLight pt-4 sm:grid-cols-4">
            <select
              value={maxPrice}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="input-field"
            >
              <option value="">Any Budget</option>
              <option value="2000">Up to $2,000</option>
              <option value="3500">Up to $3,500</option>
              <option value="4500">Up to $4,500</option>
            </select>

            <select
              value={duration}
              onChange={(e) => updateParam('duration', e.target.value)}
              className="input-field"
            >
              <option value="">Any Duration</option>
              <option value="short">1 – 4 Days (Weekend)</option>
              <option value="medium">5 – 7 Days (Classic)</option>
              <option value="long">8+ Days (Extended)</option>
            </select>

            <input
              type="date"
              value={departureDate}
              onChange={(e) => updateParam('departureDate', e.target.value)}
              className="input-field"
              aria-label="Filter by departure date window"
            />

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  updateParam('specialOffer', specialOffer === 'true' ? '' : 'true')
                }
                className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  specialOffer === 'true'
                    ? 'border-sand bg-sand text-navy'
                    : 'border-borderLight bg-ivory text-navy hover:bg-borderLight/60'
                }`}
              >
                Special Offers
              </button>
              {(search ||
                destination ||
                category ||
                maxPrice ||
                duration ||
                departureDate ||
                domestic ||
                specialOffer) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-ocean hover:bg-ivory"
                >
                  <X className="h-3.5 w-3.5" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : packages.length === 0 ? (
            <EmptyState
              title="No tour packages matched your filters"
              description="Try adjusting your budget, duration, or search criteria."
              action={
                <button onClick={clearFilters} className="btn-primary">
                  Show All Packages
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg, idx) => (
                  <AnimatedContent key={pkg._id} delayMs={idx * 65} distance={22}>
                    <PackageCard pkg={pkg} />
                  </AnimatedContent>
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: meta.totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => {
                          const next = new URLSearchParams(searchParams);
                          next.set('page', String(p));
                          setSearchParams(next);
                        }}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                          p === meta.page
                            ? 'bg-ocean text-white'
                            : 'border border-borderLight bg-white text-navy hover:bg-ivory'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
