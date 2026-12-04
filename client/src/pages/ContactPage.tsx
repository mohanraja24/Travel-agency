import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { GoogleMapEmbed } from '../components/GoogleMapEmbed';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { SEO } from '../components/SEO';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactValues = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      const res = await api.post('/inquiries/contact', values);
      showToast(res.data.message || 'Message sent successfully!', 'success');
      setSent(true);
      reset();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <SEO
        title="Contact Us"
        description={`Reach ${settings.companyName} travel specialists for itinerary consultations, group inquiries, or concierge assistance.`}
      />

      <section className="bg-ocean py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sand">
            Concierge Desk
          </span>
          <BlurText
            as="h1"
            text="Contact Us"
            className="mt-2 text-3xl font-bold text-white sm:text-5xl"
          />
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Have a question about a tour package, group departure, or custom journey? Speak
            directly with our team.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Contact Details */}
          <div className="space-y-6">
            <AnimatedContent distance={20}>
              <SpotlightCard className="card-surface space-y-5 p-7">
                <h2 className="text-xl font-bold text-navy">Office Information</h2>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-text">Address</p>
                  <p className="text-sm font-medium text-navy">{settings.officeAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-text">Phone</p>
                  <p className="text-sm font-medium text-navy">{settings.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-text">Email</p>
                  <p className="text-sm font-medium text-navy">{settings.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-text">
                    Business Hours
                  </p>
                  <p className="text-sm font-medium text-navy">{settings.businessHours}</p>
                </div>
              </div>
              </SpotlightCard>
            </AnimatedContent>

            <GoogleMapEmbed
              lat={settings.coordinates?.lat || 40.7532}
              lng={settings.coordinates?.lng || -73.9746}
              label={`${settings.companyName} Office`}
            />
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            {sent ? (
              <div className="card-surface p-10 text-center">
                <CheckCircle2 className="mx-auto h-14 w-14 text-teal" />
                <h2 className="mt-4 text-2xl font-bold text-navy">Thank You for Reaching Out</h2>
                <p className="mt-2 text-sm text-slate-text">
                  Your message has been logged with our concierge desk. Expect a reply within one
                  business day.
                </p>
                <button onClick={() => setSent(false)} className="btn-primary mt-6">
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-5 p-7 sm:p-9">
                <h2 className="text-2xl font-bold text-navy">Send Us a Message</h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                      Name *
                    </label>
                    <input {...register('name')} className="input-field" placeholder="Your name" />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                      Email *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      className="input-field"
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                      Phone
                    </label>
                    <input
                      {...register('phone')}
                      className="input-field"
                      placeholder="98132 63928"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                      Subject *
                    </label>
                    <input
                      {...register('subject')}
                      className="input-field"
                      placeholder="Inquiry about Amalfi Tour"
                    />
                    {errors.subject && (
                      <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    {...register('message')}
                    className="input-field"
                    placeholder="Share your questions, travel dates, or special requests..."
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary px-8 py-3">
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
