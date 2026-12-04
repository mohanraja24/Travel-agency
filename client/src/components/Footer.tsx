import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';

export const Footer: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/inquiries/newsletter', { email });
      showToast(res.data.message || 'Subscribed successfully!', 'success');
      setEmail('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-ocean text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sand">
                <Compass className="h-5 w-5" />
              </div>
              <span className="font-serif text-xl font-bold text-white">
                {settings.companyName}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/75">{settings.footerContent}</p>
            <div className="space-y-2 pt-2 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                <span>{settings.officeAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sand" />
                <span>{settings.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sand" />
                <span>{settings.email}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-sand">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/destinations" className="hover:text-white">
                  All Destinations
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-white">
                  Curated Tour Packages
                </Link>
              </li>
              <li>
                <Link to="/packages?domestic=true" className="hover:text-white">
                  Domestic Getaways
                </Link>
              </li>
              <li>
                <Link to="/packages?domestic=false" className="hover:text-white">
                  International Expeditions
                </Link>
              </li>
              <li>
                <Link to="/custom-trip" className="hover:text-white">
                  Custom Trip Planner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-sand">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/about" className="hover:text-white">
                  About {settings.companyName}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-white">
                  Travel Gallery
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Manage My Bookings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Traveler Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-sand">
              Travel Dispatches
            </h4>
            <p className="mt-4 text-sm text-white/75">
              Receive seasonal destination inspiration, private departures, and member privileges.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/60 focus:border-sand focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sand px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-sand-light disabled:opacity-60"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/65 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {settings.socialLinks?.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Instagram
              </a>
            )}
            {settings.socialLinks?.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Facebook
              </a>
            )}
            {settings.socialLinks?.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
