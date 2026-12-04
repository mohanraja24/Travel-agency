import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Compass } from 'lucide-react';
import { SEO } from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';

const customTripSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(6, 'Phone number is required'),
  preferredDestination: z.string().min(2, 'Preferred destination is required'),
  travelStartDate: z.string().min(1, 'Departure date is required'),
  travelEndDate: z.string().min(1, 'Return date is required'),
  travelers: z.coerce.number().int().min(1).max(100),
  budgetRange: z.string().min(2, 'Please select a budget range'),
  accommodationPreference: z.string().min(2),
  transportationPreference: z.string().min(2),
  specialRequirements: z.string().max(2000).optional(),
});

type CustomTripFormValues = z.infer<typeof customTripSchema>;

const TRAVEL_STYLES = [
  'Luxury & Relaxation',
  'Cultural Heritage',
  'Adventure & Trekking',
  'Wildlife Safari',
  'Gastronomy & Wine',
  'Honeymoon & Romance',
  'Family Friendly',
  'Wellness & Spa',
];

export const CustomTripPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(['Cultural Heritage']);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomTripFormValues>({
    resolver: zodResolver(customTripSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      preferredDestination: searchParams.get('destination') || '',
      travelers: 2,
      budgetRange: '$5,000 – $10,000',
      accommodationPreference: '5-Star Boutique Hotels & Resorts',
      transportationPreference: 'Private Chauffeur & Regional Flights',
    },
  });

  const togglePref = (pref: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const onSubmit = async (values: CustomTripFormValues) => {
    try {
      const res = await api.post('/inquiries/custom-trip', {
        ...values,
        travelPreferences: selectedPrefs,
      });
      showToast(res.data.message || 'Custom trip request submitted!', 'success');
      setSubmitted(true);
      reset();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <SEO
        title="Custom Trip Planner"
        description="Design a tailor-made private itinerary with our senior travel specialists."
      />

      <section className="bg-ocean py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sand">
            <Compass className="h-3.5 w-3.5" /> Bespoke Travel Design
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-5xl">
            Custom Trip Planner
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Tell us where you dream of going, your ideal pace, and how you love to stay. Our
            travel designers will craft a custom proposal within 24 hours.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {submitted ? (
          <div className="card-surface p-10 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-teal" />
            <h2 className="mt-4 text-3xl font-bold text-navy">
              Your Custom Trip Brief Has Been Received
            </h2>
            <p className="mt-2 text-sm text-slate-text">
              A dedicated travel manager will review your preferences and reach out with a
              tailored itinerary proposal.
            </p>
            <button onClick={() => setSubmitted(false)} className="btn-primary mt-6">
              Submit Another Trip Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-6 p-7 sm:p-10">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Your Name *
                </label>
                <input {...register('name')} className="input-field" placeholder="Full Name" />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Email Address *
                </label>
                <input type="email" {...register('email')} className="input-field" placeholder="you@example.com" />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Phone Number *
                </label>
                <input {...register('phone')} className="input-field" placeholder="98132 63928" />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Preferred Destination(s) *
                </label>
                <input
                  {...register('preferredDestination')}
                  className="input-field"
                  placeholder="e.g. Amalfi Coast & Tuscany, Kyoto & Hokkaido, Patagonia..."
                />
                {errors.preferredDestination && (
                  <p className="mt-1 text-xs text-red-600">{errors.preferredDestination.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Travel Start Date *
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  {...register('travelStartDate')}
                  className="input-field"
                />
                {errors.travelStartDate && (
                  <p className="mt-1 text-xs text-red-600">{errors.travelStartDate.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Travel End Date *
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  {...register('travelEndDate')}
                  className="input-field"
                />
                {errors.travelEndDate && (
                  <p className="mt-1 text-xs text-red-600">{errors.travelEndDate.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Number of Travelers *
                </label>
                <input type="number" min={1} max={100} {...register('travelers')} className="input-field" />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Estimated Budget Range *
                </label>
                <select {...register('budgetRange')} className="input-field">
                  <option value="$2,500 – $5,000">$2,500 – $5,000</option>
                  <option value="$5,000 – $10,000">$5,000 – $10,000</option>
                  <option value="$10,000 – $20,000">$10,000 – $20,000</option>
                  <option value="$20,000+">$20,000+</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-navy">
                Travel Preferences
              </label>
              <div className="flex flex-wrap gap-2">
                {TRAVEL_STYLES.map((style) => {
                  const active = selectedPrefs.includes(style);
                  return (
                    <button
                      type="button"
                      key={style}
                      onClick={() => togglePref(style)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-ocean bg-ocean text-white'
                          : 'border-borderLight bg-ivory text-navy hover:border-ocean/40'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Accommodation Preference
                </label>
                <select {...register('accommodationPreference')} className="input-field">
                  <option value="5-Star Boutique Hotels & Resorts">5-Star Boutique Hotels & Resorts</option>
                  <option value="4-Star Handpicked Heritage Stays">4-Star Handpicked Heritage Stays</option>
                  <option value="Private Villas & Eco-Lodges">Private Villas & Eco-Lodges</option>
                  <option value="Traditional Ryokans / Tented Camps">Traditional Ryokans / Tented Camps</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                  Transportation Preference
                </label>
                <select {...register('transportationPreference')} className="input-field">
                  <option value="Private Chauffeur & Regional Flights">Private Chauffeur & Regional Flights</option>
                  <option value="First-Class Rail & Private Transfers">First-Class Rail & Private Transfers</option>
                  <option value="Private Yacht / Charter Aviation">Private Yacht / Charter Aviation</option>
                  <option value="Self-Drive Luxury SUV">Self-Drive Luxury SUV</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                Special Requirements & Notes
              </label>
              <textarea
                rows={4}
                {...register('specialRequirements')}
                className="input-field"
                placeholder="Tell us about milestone occasions, preferred pace, pace of activities, or must-visit landmarks..."
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">
              {isSubmitting ? 'Sending Custom Trip Request...' : 'Request Bespoke Itinerary'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
