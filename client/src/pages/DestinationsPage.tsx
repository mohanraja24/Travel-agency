import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { DestinationCard } from '../components/DestinationCard';
import { EmptyState } from '../components/EmptyState';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SEO } from '../components/SEO';
import { CardSkeleton } from '../components/Skeletons';
import { api } from '../services/api';
import { Destination, PaginationMeta } from '../types';

const DESTINATION_CATEGORIES = [
  'Beach Destinations',
  'Hill Stations',
  'Adventure Destinations',
  'Cultural Destinations',
  'Wildlife Tourism',
  'Honeymoon Destinations',
  'Family Destinations',
  'Luxury Destinations',
];

export const DestinationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [countries, setCountries] = useState<string[]>([]);
  const [continents, setContinents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const country = searchParams.get('country') || '';
  const continent = searchParams.get('continent') || '';
  const category = searchParams.get('category') || '';
  const featured = searchParams.get('featured') || '';
  const popular = searchParams.get('popular') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    api.get('/destinations/filters').then((res) => {
      setCountries(res.data.data?.countries || []);
      setContinents(res.data.data?.continents || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchDestinations = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('limit', '9');
        if (search) params.set('search', search);
        if (country) params.set('country', country);
        if (continent) params.set('continent', continent);
        if (category) params.set('category', category);
        if (featured) params.set('featured', featured);
        if (popular) params.set('popular', popular);

        const res = await api.get(`/destinations?${params.toString()}`);
        setDestinations(res.data.data || []);
        setMeta(res.data.meta || null);
      } catch {
        setDestinations([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, [search, country, continent, category, featured, popular, page]);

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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <div>
      <SEO
        title="Destinations"
        description="Discover luxury beach retreats, cultural cities, wildlife safaris, and alpine destinations around the world."
      />

      <section className="bg-ocean py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sand">
            Destination Directory
          </span>
          <BlurText
            as="h1"
            text="Explore Our World"
            className="mt-2 text-3xl font-bold text-white sm:text-5xl"
          />
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Browse curated regions by continent, country, or travel mood to find your ideal
            setting.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="card-surface p-5">
          <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search destination or region..."
                className="input-field pl-10"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={continent}
                onChange={(e) => updateParam('continent', e.target.value)}
                className="input-field"
              >
                <option value="">All Continents</option>
                {continents.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={country}
                onChange={(e) => updateParam('country', e.target.value)}
                className="input-field"
              >
                <option value="">All Countries</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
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
                {DESTINATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <button type="submit" className="btn-primary w-full px-3">
                Go
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-borderLight pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-text">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Quick Filters:
              </span>
              <button
                type="button"
                onClick={() => updateParam('featured', featured === 'true' ? '' : 'true')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  featured === 'true'
                    ? 'bg-ocean text-white'
                    : 'bg-ivory text-navy hover:bg-borderLight'
                }`}
              >
                Featured
              </button>
              <button
                type="button"
                onClick={() => updateParam('popular', popular === 'true' ? '' : 'true')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  popular === 'true'
                    ? 'bg-teal text-white'
                    : 'bg-ivory text-navy hover:bg-borderLight'
                }`}
              >
                Popular
              </button>
            </div>

            {(search || country || continent || category || featured || popular) && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ocean hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Clear All Filters
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : destinations.length === 0 ? (
            <EmptyState
              title="No matching destinations found"
              description="Try clearing a filter or searching for another country or travel style."
              action={
                <button onClick={clearFilters} className="btn-primary">
                  Reset Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.map((dest, idx) => (
                  <AnimatedContent key={dest._id} delayMs={idx * 65} distance={22}>
                    <DestinationCard destination={dest} />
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
