import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  X,
  MapPin,
  Star,
  Users,
  Hotel,
  Car,
  Info,
  Sparkles,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { PackageCard } from '../components/PackageCard';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { Magnet } from '../components/reactbits/Magnet';
import { SEO } from '../components/SEO';
import { DetailSkeleton } from '../components/Skeletons';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';
import { ReviewItem, TourPackage } from '../types';
import { formatCurrency, formatDate, getDiscountedPrice, resolveImageUrl } from '../utils/format';

export const PackageDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [pkg, setPkg] = useState<TourPackage | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [related, setRelated] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchPackage = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/packages/${slug}`);
        setPkg(res.data.data.package);
        setReviews(res.data.data.reviews || []);
        setRelated(res.data.data.relatedPackages || []);
      } catch {
        setPkg(null);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchPackage();
  }, [slug]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) return;
    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        packageId: pkg._id,
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      showToast(res.data.message || 'Review submitted for moderation.', 'success');
      setReviewTitle('');
      setReviewComment('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title="Tour package not found"
          description="This package may have been archived or is temporarily unavailable."
          action={
            <Link to="/packages" className="btn-primary">
              Browse Tour Packages
            </Link>
          }
        />
      </div>
    );
  }

  const discountedPrice = getDiscountedPrice(pkg.pricePerPerson, pkg.discountPercentage);

  return (
    <div>
      <SEO
        title={pkg.title}
        description={pkg.overview.slice(0, 155)}
        ogImage={resolveImageUrl(pkg.coverImage)}
      />

      {/* Hero Cover */}
      <section className="relative h-[440px] overflow-hidden bg-ocean-dark text-white">
        <img
          src={resolveImageUrl(pkg.coverImage)}
          alt={pkg.title}
          className="animate-ken-burns h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/80 via-ocean-dark/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <Link
            to="/packages"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-sand-light hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tour Packages
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-teal px-3 py-1 font-semibold text-white">
              {pkg.category}
            </span>
            {pkg.discountPercentage > 0 && (
              <span className="rounded-full bg-sand px-3 py-1 font-semibold text-navy">
                {pkg.offerTag || `${pkg.discountPercentage}% Off`}
              </span>
            )}
          </div>
          <BlurText
            as="h1"
            text={pkg.title}
            className="mt-3 max-w-4xl text-3xl font-bold text-white sm:text-5xl"
          />
          <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-sand" />
              {pkg.destination?.name}, {pkg.destination?.country}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-sand" />
              {pkg.durationDays} Days / {pkg.durationNights} Nights
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-sand" />
              {pkg.availableSeats} Seats Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-sand text-sand" />
              {pkg.ratingAverage ? `${pkg.ratingAverage.toFixed(1)} (${pkg.reviewCount} reviews)` : 'New Departure'}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Left Column */}
          <div className="space-y-10 lg:col-span-2">
            {/* Overview & Highlights */}
            <div className="card-surface p-7">
              <h2 className="text-2xl font-bold text-navy">Journey Overview</h2>
              <p className="mt-3 leading-relaxed text-slate-text">{pkg.overview}</p>

              {pkg.highlights && pkg.highlights.length > 0 && (
                <div className="mt-7 border-t border-borderLight pt-6">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
                    <Sparkles className="h-5 w-5 text-teal" /> Signature Highlights
                  </h3>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {pkg.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm text-navy/90">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="card-surface p-7">
              <h2 className="text-2xl font-bold text-navy">Day-by-Day Itinerary</h2>
              <div className="mt-6 space-y-6">
                {pkg.itinerary.map((item, idx) => (
                  <AnimatedContent key={item.day} delayMs={idx * 60} distance={18}>
                    <div className="relative border-l-2 border-teal/35 pl-6 pb-2 last:pb-0">
                    <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-teal bg-white" />
                    <span className="text-xs font-bold uppercase tracking-wider text-teal">
                      Day {item.day}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-text">
                      {item.description}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-navy/80">
                      {item.meals && item.meals.length > 0 && (
                        <span className="rounded-md bg-ivory px-2.5 py-1">
                          Meals: {item.meals.join(', ')}
                        </span>
                      )}
                      {item.accommodation && (
                        <span className="rounded-md bg-ivory px-2.5 py-1">
                          Stay: {item.accommodation}
                        </span>
                      )}
                    </div>
                  </div>
                  </AnimatedContent>
                ))}
              </div>
            </div>

            {/* Accommodation & Transport */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-surface p-6">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-navy">
                  <Hotel className="h-5 w-5 text-ocean" /> Accommodation
                </div>
                <p className="mt-3 text-sm text-slate-text">{pkg.accommodationInfo}</p>
              </div>
              <div className="card-surface p-6">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-navy">
                  <Car className="h-5 w-5 text-ocean" /> Transportation
                </div>
                <p className="mt-3 text-sm text-slate-text">{pkg.transportDetails}</p>
              </div>
            </div>

            {/* Inclusions & Exclusions */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Included Services
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-navy/85">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-semibold text-navy">
                  Excluded Services
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-text">
                  {pkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Important Travel Info */}
            {pkg.importantInfo && pkg.importantInfo.length > 0 && (
              <div className="card-surface bg-ivory/70 p-6">
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-navy">
                  <Info className="h-4 w-4 text-ocean" /> Important Travel Information
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-text">
                  {pkg.importantInfo.map((info) => (
                    <li key={info}>{info}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Photo Gallery */}
            {pkg.gallery && pkg.gallery.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-navy">Gallery</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {pkg.gallery.map((img, i) => (
                    <img
                      key={i}
                      src={resolveImageUrl(img)}
                      alt={`${pkg.title} ${i + 1}`}
                      loading="lazy"
                      className="h-56 w-full rounded-2xl border border-borderLight object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Customer Reviews */}
            <div className="card-surface p-7">
              <h2 className="text-2xl font-bold text-navy">Guest Reviews</h2>

              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-slate-text">
                  No published reviews yet. Be the first traveler to share your experience.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="border-b border-borderLight pb-5 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-navy">{rev.user?.name || 'Traveler'}</p>
                        <div className="flex gap-0.5">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-4 w-4 fill-sand text-sand" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1 text-sm font-medium text-ocean">{rev.title}</p>
                      <p className="mt-1.5 text-sm text-slate-text">{rev.comment}</p>
                      <p className="mt-1 text-xs text-slate-text">
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {user ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-7 border-t border-borderLight pt-6 space-y-4"
                >
                  <h3 className="font-display text-base font-semibold text-navy">
                    Leave a Review
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-navy">Rating</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="input-field"
                      >
                        <option value={5}>5 Stars — Exceptional</option>
                        <option value={4}>4 Stars — Great</option>
                        <option value={3}>3 Stars — Good</option>
                        <option value={2}>2 Stars — Fair</option>
                        <option value={1}>1 Star — Poor</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-navy">
                        Review Headline
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="Summarize your trip"
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-navy">
                      Your Experience
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share highlights, guides, and accommodations..."
                      className="input-field"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn-secondary"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="mt-6 border-t border-borderLight pt-4 text-xs text-slate-text">
                  <Link to="/login" className="font-semibold text-ocean hover:underline">
                    Sign in
                  </Link>{' '}
                  to write a verified review for this tour.
                </p>
              )}
            </div>
          </div>

          {/* Sticky Booking Card */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card-surface p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal">
                Per Person Rate
              </span>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-ocean">
                  {formatCurrency(discountedPrice, settings.currency)}
                </span>
                {pkg.discountPercentage > 0 && (
                  <span className="text-sm text-slate-text line-through">
                    {formatCurrency(pkg.pricePerPerson, settings.currency)}
                  </span>
                )}
              </div>

              <div className="mt-5 space-y-2.5 border-y border-borderLight py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-text">Duration</span>
                  <span className="font-semibold text-navy">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-text">Group Size</span>
                  <span className="font-semibold text-navy">Max {pkg.maxGroupSize} guests</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-text">Availability</span>
                  <span className="font-semibold text-teal">
                    {pkg.availableSeats > 0 ? `${pkg.availableSeats} seats left` : 'Sold Out'}
                  </span>
                </div>
              </div>

              {pkg.departureDates && pkg.departureDates.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-text">
                    Upcoming Departures
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pkg.departureDates.slice(0, 4).map((d) => (
                      <span
                        key={d}
                        className="rounded-md border border-borderLight bg-ivory px-2.5 py-1 text-xs font-medium text-navy"
                      >
                        {formatDate(d)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-3">
                {pkg.availableSeats > 0 ? (
                  <Magnet className="w-full" strength={0.12}>
                    <Link to={`/booking/${pkg._id}`} className="btn-primary w-full py-3.5">
                      Book This Package
                    </Link>
                  </Magnet>
                ) : (
                  <button disabled className="btn-primary w-full py-3.5">
                    Currently Sold Out
                  </button>
                )}
                <Link
                  to={`/custom-trip?destination=${encodeURIComponent(pkg.destination?.name || '')}`}
                  className="btn-outline w-full"
                >
                  Request Private Customization
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Packages */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-navy">Related Tour Packages</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PackageCard key={item._id} pkg={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
