import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  Calendar,
  Download,
  ShieldCheck,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SEO } from '../components/SEO';
import { DetailSkeleton } from '../components/Skeletons';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';
import { Booking, TourPackage } from '../types';
import { formatCurrency, formatDate, resolveImageUrl } from '../utils/format';

const bookingFormSchema = z.object({
  customerName: z.string().min(2, 'Full name is required'),
  customerEmail: z.string().email('Valid email address is required'),
  customerPhone: z.string().min(6, 'Phone number is required'),
  travelDate: z.string().min(1, 'Preferred travel date is required'),
  adults: z.coerce.number().int().min(1, 'At least 1 adult required').max(50),
  children: z.coerce.number().int().min(0).max(30),
  rooms: z.coerce.number().int().min(1).max(25),
  pickupLocation: z.string().optional(),
  specialRequirements: z.string().max(1000).optional(),
  paymentOption: z.enum(['pay_later', 'advance', 'full']),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const BookingPage: React.FC = () => {
  const { packageId } = useParams<{ packageId: string }>();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [pkg, setPkg] = useState<TourPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [paymentConfig, setPaymentConfig] = useState<{
    razorpayEnabled: boolean;
    stripeEnabled: boolean;
  }>({ razorpayEnabled: false, stripeEnabled: false });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customerName: user?.name || '',
      customerEmail: user?.email || '',
      customerPhone: user?.phone || '',
      travelDate: '',
      adults: 2,
      children: 0,
      rooms: 1,
      pickupLocation: '',
      specialRequirements: '',
      paymentOption: 'pay_later',
    },
  });

  useEffect(() => {
    if (user) {
      setValue('customerName', user.name);
      setValue('customerEmail', user.email);
      if (user.phone) setValue('customerPhone', user.phone);
    }
  }, [user, setValue]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [pkgRes, payRes] = await Promise.all([
          api.get(`/packages/${packageId}`),
          api.get('/payments/config'),
        ]);
        const loadedPkg: TourPackage = pkgRes.data.data.package;
        setPkg(loadedPkg);
        setPaymentConfig(payRes.data.data);
        if (loadedPkg.departureDates && loadedPkg.departureDates.length > 0) {
          setValue('travelDate', new Date(loadedPkg.departureDates[0]).toISOString().split('T')[0]);
        }
      } catch {
        setPkg(null);
      } finally {
        setLoading(false);
      }
    };
    if (packageId) loadData();
  }, [packageId, setValue]);

  const adults = Number(watch('adults') || 1);
  const children = Number(watch('children') || 0);
  const totalTravelers = adults + children;

  const pricePerAdult = pkg?.pricePerPerson || 0;
  const pricePerChild = Math.round(pricePerAdult * 0.7 * 100) / 100;
  const gross = adults * pricePerAdult + children * pricePerChild;
  const discount = pkg?.discountPercentage
    ? Math.round(gross * (pkg.discountPercentage / 100) * 100) / 100
    : 0;
  const subtotal = Math.max(0, gross - discount);
  const tax = Math.round(subtotal * ((settings.taxPercentage || 5) / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const onSubmit = async (values: BookingFormValues) => {
    if (!pkg) return;
    try {
      const res = await api.post('/bookings', {
        packageId: pkg._id,
        ...values,
      });
      setConfirmedBooking(res.data.data);
      showToast('Booking request submitted successfully!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDownloadPdf = async (bookingId: string, ref: string) => {
    try {
      const res = await api.get(`/bookings/${bookingId}/confirmation-pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Booking-${ref}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      showToast(getErrorMessage(err, 'Please sign in to download confirmation PDF.'), 'error');
    }
  };

  if (loading) return <DetailSkeleton />;

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title="Tour package unavailable"
          description="We could not locate the selected package for booking."
          action={
            <Link to="/packages" className="btn-primary">
              Browse Packages
            </Link>
          }
        />
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <SEO title={`Booking Confirmed ${confirmedBooking.bookingRef}`} />
        <div className="card-surface p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal/15 text-teal">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-ivory px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-ocean">
            Reference: {confirmedBooking.bookingRef}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-navy">Booking Request Submitted</h1>
          <p className="mt-2 text-sm text-slate-text">
            We have sent a confirmation summary to{' '}
            <strong className="text-navy">{confirmedBooking.customerEmail}</strong>. Our travel
            specialists will review availability and finalize your itinerary shortly.
          </p>

          <div className="mt-7 rounded-2xl border border-borderLight bg-ivory p-6 text-left text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className="text-xs text-slate-text">Package</span>
                <p className="font-semibold text-navy">{pkg.title}</p>
              </div>
              <div>
                <span className="text-xs text-slate-text">Travel Date</span>
                <p className="font-semibold text-navy">
                  {formatDate(confirmedBooking.travelDate)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-text">Guests & Rooms</span>
                <p className="font-semibold text-navy">
                  {confirmedBooking.adults} Adult(s), {confirmedBooking.children} Child(ren) •{' '}
                  {confirmedBooking.rooms} Room(s)
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-text">Total Booking Value</span>
                <p className="font-bold text-ocean">
                  {formatCurrency(confirmedBooking.totalAmount, settings.currency)}
                </p>
              </div>
            </div>

            {!paymentConfig.razorpayEnabled && !paymentConfig.stripeEnabled && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-sand bg-white p-3.5 text-xs text-navy">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-ocean" />
                <span>
                  Online payment checkout is not enabled on this server yet. Your booking request
                  has been recorded with status <strong>Pending</strong> and{' '}
                  <strong>Unpaid</strong>; no fake payment was processed.
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user && (
              <button
                onClick={() =>
                  handleDownloadPdf(confirmedBooking._id, confirmedBooking.bookingRef)
                }
                className="btn-secondary"
              >
                <Download className="h-4 w-4" /> Download PDF Confirmation
              </button>
            )}
            <Link to={user ? '/dashboard' : '/packages'} className="btn-primary">
              {user ? 'Go to My Travel Dashboard' : 'Explore More Tours'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO title={`Book ${pkg.title}`} />

      <Link
        to={`/packages/${pkg.slug}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ocean hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {pkg.title}
      </Link>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-7 sm:p-9 lg:col-span-2">
          <h1 className="text-2xl font-bold text-navy sm:text-3xl">
            Complete Your Booking Request
          </h1>
          <p className="mt-1.5 text-sm text-slate-text">
            Exact availability and final pricing are verified securely on our server.
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Full Name *
              </label>
              <input {...register('customerName')} className="input-field" placeholder="Elena Rostova" />
              {errors.customerName && (
                <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Email Address *
              </label>
              <input
                type="email"
                {...register('customerEmail')}
                className="input-field"
                placeholder="you@example.com"
              />
              {errors.customerEmail && (
                <p className="mt-1 text-xs text-red-600">{errors.customerEmail.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Phone Number *
              </label>
              <input
                {...register('customerPhone')}
                className="input-field"
                placeholder="98132 63928"
              />
              {errors.customerPhone && (
                <p className="mt-1 text-xs text-red-600">{errors.customerPhone.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Preferred Travel Date *
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                {...register('travelDate')}
                className="input-field"
              />
              {errors.travelDate && (
                <p className="mt-1 text-xs text-red-600">{errors.travelDate.message}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                  Adults *
                </label>
                <input type="number" min={1} max={50} {...register('adults')} className="input-field" />
                {errors.adults && (
                  <p className="mt-1 text-xs text-red-600">{errors.adults.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                  Children
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  {...register('children')}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                  Rooms
                </label>
                <input type="number" min={1} max={25} {...register('rooms')} className="input-field" />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Pickup Location / Arrival Airport (Optional)
              </label>
              <input
                {...register('pickupLocation')}
                className="input-field"
                placeholder="e.g. Naples International Airport or Downtown Hotel"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Payment Preference
              </label>
              <select {...register('paymentOption')} className="input-field">
                <option value="pay_later">
                  Reserve Now & Pay Upon Concierge Confirmation
                </option>
                <option value="advance">
                  Advance Deposit ({settings.advancePaymentPercentage}% when gateway enabled)
                </option>
                <option value="full">Full Package Payment</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-navy">
                Special Requirements / Dietary / Celebrations
              </label>
              <textarea
                rows={3}
                {...register('specialRequirements')}
                className="input-field"
                placeholder="Allergies, accessibility requests, anniversary arrangements..."
              />
            </div>
          </div>

          {totalTravelers > pkg.availableSeats && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              Only {pkg.availableSeats} seat(s) are currently available for this departure.
            </div>
          )}

          <div className="mt-7 flex items-center justify-between border-t border-borderLight pt-6">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-text">
              <ShieldCheck className="h-4 w-4 text-teal" /> No hidden booking fees
            </span>
            <button
              type="submit"
              disabled={isSubmitting || totalTravelers > pkg.availableSeats}
              className="btn-primary px-8 py-3"
            >
              {isSubmitting ? 'Submitting Request...' : 'Confirm Booking Request'}
            </button>
          </div>
        </form>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface overflow-hidden">
            <img
              src={resolveImageUrl(pkg.coverImage)}
              alt={pkg.title}
              className="h-44 w-full object-cover"
            />
            <div className="p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal">
                Booking Summary
              </span>
              <h2 className="mt-1 font-display text-lg font-bold text-navy">{pkg.title}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-text">
                <Calendar className="h-3.5 w-3.5" /> {pkg.durationDays} Days / {pkg.durationNights}{' '}
                Nights • {pkg.availableSeats} seats left
              </p>

              <div className="mt-5 space-y-2.5 border-y border-borderLight py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-text">
                    Adults ({adults} × {formatCurrency(pricePerAdult, settings.currency)})
                  </span>
                  <span className="font-medium text-navy">
                    {formatCurrency(adults * pricePerAdult, settings.currency)}
                  </span>
                </div>
                {children > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-text">
                      Children ({children} × {formatCurrency(pricePerChild, settings.currency)})
                    </span>
                    <span className="font-medium text-navy">
                      {formatCurrency(children * pricePerChild, settings.currency)}
                    </span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-teal-dark">
                    <span>Package Offer ({pkg.discountPercentage}% Off)</span>
                    <span>-{formatCurrency(discount, settings.currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-text">
                    Taxes & Service ({settings.taxPercentage}%)
                  </span>
                  <span className="font-medium text-navy">
                    {formatCurrency(tax, settings.currency)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-semibold text-navy">Estimated Total</span>
                <span className="text-2xl font-bold text-ocean">
                  {formatCurrency(total, settings.currency)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
