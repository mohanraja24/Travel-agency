import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Sun,
  Compass,
  Plane,
  Globe,
  CreditCard,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { DestinationCard } from '../components/DestinationCard';
import { EmptyState } from '../components/EmptyState';
import { GoogleMapEmbed } from '../components/GoogleMapEmbed';
import { PackageCard } from '../components/PackageCard';
import { SEO } from '../components/SEO';
import { DetailSkeleton } from '../components/Skeletons';
import { api } from '../services/api';
import { Destination, TourPackage } from '../types';
import { resolveImageUrl } from '../utils/format';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [related, setRelated] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/destinations/${slug}`);
        setDestination(res.data.data.destination);
        setPackages(res.data.data.packages || []);
        setRelated(res.data.data.relatedDestinations || []);
      } catch {
        setDestination(null);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchDetail();
  }, [slug]);

  if (loading) return <DetailSkeleton />;

  if (!destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title="Destination not found"
          description="The destination you requested may have moved or is currently unavailable."
          action={
            <Link to="/destinations" className="btn-primary">
              Browse Destinations
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <SEO
        title={`${destination.name}, ${destination.country}`}
        description={destination.tagline}
        ogImage={resolveImageUrl(destination.coverImage)}
      />

      {/* Cover Hero */}
      <section className="relative h-[430px] overflow-hidden bg-ocean-dark text-white">
        <img
          src={resolveImageUrl(destination.coverImage)}
          alt={destination.name}
          className="animate-ken-burns h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/80 via-ocean-dark/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <Link
            to="/destinations"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-sand-light hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Destinations
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sand">
            <MapPin className="h-3.5 w-3.5" />
            <span>
              {destination.region}, {destination.country} ({destination.continent})
            </span>
          </div>
          <h1 className="mt-2 text-4xl font-bold text-white sm:text-5xl">{destination.name}</h1>
          <p className="mt-2 max-w-2xl text-base text-white/85">{destination.tagline}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-10 lg:col-span-2">
            <div className="card-surface p-7">
              <h2 className="text-2xl font-bold text-navy">Destination Overview</h2>
              <p className="mt-4 leading-relaxed text-slate-text">{destination.overview}</p>
            </div>

            {/* Attractions & Activities */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Popular Attractions
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-navy/85">
                  {destination.popularAttractions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Signature Experiences
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-navy/85">
                  {destination.activities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Compass className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Photo Gallery */}
            {destination.gallery && destination.gallery.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-navy">Destination Gallery</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {destination.gallery.map((img, i) => (
                    <img
                      key={i}
                      src={resolveImageUrl(img)}
                      alt={`${destination.name} view ${i + 1}`}
                      loading="lazy"
                      className="h-56 w-full rounded-2xl border border-borderLight object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            {destination.coordinates &&
              (destination.coordinates.lat !== 0 || destination.coordinates.lng !== 0) && (
                <GoogleMapEmbed
                  lat={destination.coordinates.lat}
                  lng={destination.coordinates.lng}
                  label={`${destination.name}, ${destination.country}`}
                />
              )}
          </div>

          {/* Sidebar Travel Info */}
          <aside className="space-y-6">
            <div className="card-surface p-6">
              <h3 className="font-display text-lg font-semibold text-navy">
                Essential Travel Information
              </h3>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Sun className="mt-0.5 h-4 w-4 shrink-0 text-sand-dark" />
                  <div>
                    <dt className="font-semibold text-navy">Best Time to Visit</dt>
                    <dd className="text-slate-text">{destination.bestTimeToVisit}</dd>
                  </div>
                </div>
                {destination.travelInfo?.currency && (
                  <div className="flex items-start gap-3">
                    <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    <div>
                      <dt className="font-semibold text-navy">Currency</dt>
                      <dd className="text-slate-text">{destination.travelInfo.currency}</dd>
                    </div>
                  </div>
                )}
                {destination.travelInfo?.language && (
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                    <div>
                      <dt className="font-semibold text-navy">Language</dt>
                      <dd className="text-slate-text">{destination.travelInfo.language}</dd>
                    </div>
                  </div>
                )}
                {destination.travelInfo?.airport && (
                  <div className="flex items-start gap-3">
                    <Plane className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                    <div>
                      <dt className="font-semibold text-navy">Primary Gateway</dt>
                      <dd className="text-slate-text">{destination.travelInfo.airport}</dd>
                    </div>
                  </div>
                )}
                {destination.travelInfo?.visaInfo && (
                  <div className="rounded-xl bg-ivory p-3.5 text-xs text-slate-text">
                    <strong className="block text-navy">Entry & Visa Notes:</strong>
                    {destination.travelInfo.visaInfo}
                  </div>
                )}
              </dl>

              <div className="mt-6 border-t border-borderLight pt-5">
                <Link
                  to={`/custom-trip?destination=${encodeURIComponent(destination.name)}`}
                  className="btn-primary w-full"
                >
                  Customize a Trip Here
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Available Packages */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            Available Tour Packages in {destination.name}
          </h2>
          {packages.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No fixed departures currently listed"
                description="Let our travel designers build a private custom itinerary for this destination."
                action={
                  <Link
                    to={`/custom-trip?destination=${encodeURIComponent(destination.name)}`}
                    className="btn-primary"
                  >
                    Request Custom Trip
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}
        </section>

        {/* Related Destinations */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-navy">Related Destinations</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((d) => (
                <DestinationCard key={d._id} destination={d} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
