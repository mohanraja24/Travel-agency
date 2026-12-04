import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Award,
  Globe2,
  Headphones,
  Compass,
  Sparkles,
  Tag,
  Quote,
  Star,
  ArrowRight,
  Plane,
  HeartHandshake,
  Camera,
  Mountain,
  Palmtree,
  Landmark,
} from 'lucide-react';
import { DestinationCard } from '../components/DestinationCard';
import { PackageCard } from '../components/PackageCard';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { Magnet } from '../components/reactbits/Magnet';
import { Marquee } from '../components/reactbits/Marquee';
import { ShinyText } from '../components/reactbits/ShinyText';
import { SplitText } from '../components/reactbits/SplitText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { SEO } from '../components/SEO';
import { CardSkeleton } from '../components/Skeletons';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';
import { Destination, GalleryItem, TestimonialItem, TourPackage } from '../types';
import { resolveImageUrl } from '../utils/format';

export const HomePage: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [popularPackages, setPopularPackages] = useState<TourPackage[]>([]);
  const [domesticPackages, setDomesticPackages] = useState<TourPackage[]>([]);
  const [internationalPackages, setInternationalPackages] = useState<TourPackage[]>([]);
  const [specialOffers, setSpecialOffers] = useState<TourPackage[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [destRes, popRes, domRes, intlRes, offerRes, testRes, galRes] = await Promise.all([
          api.get('/destinations?limit=6'),
          api.get('/packages?limit=6&sort=popular'),
          api.get('/packages?limit=3&domestic=true'),
          api.get('/packages?limit=3&domestic=false'),
          api.get('/packages?limit=3&specialOffer=true'),
          api.get('/testimonials'),
          api.get('/gallery?featured=true'),
        ]);
        setDestinations(destRes.data.data || []);
        setPopularPackages(popRes.data.data || []);
        setDomesticPackages(domRes.data.data || []);
        setInternationalPackages(intlRes.data.data || []);
        setSpecialOffers(offerRes.data.data || []);
        setTestimonials((testRes.data.data || []).slice(0, 3));
        setGallery((galRes.data.data || []).slice(0, 6));
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (searchCategory) params.set('category', searchCategory);
    navigate(`/packages?${params.toString()}`);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubmitting(true);
    try {
      const res = await api.post('/inquiries/newsletter', { email: newsletterEmail });
      showToast(res.data.message || 'Subscribed to travel dispatches!', 'success');
      setNewsletterEmail('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const heroImage =
    settings.heroBanners?.[0]?.imageUrl ||
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=85';

  return (
    <div>
      <SEO />

      {/* Hero Section */}
      <section className="relative flex min-h-[640px] items-center overflow-hidden bg-[#0A192B] text-white">
        <img
          src={resolveImageUrl(heroImage)}
          alt="Scenic luxury travel horizon"
          className="animate-ken-burns absolute inset-0 h-full w-full object-cover opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#091A2B]/80 via-[#0E2942]/45 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-sand/50 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest backdrop-blur-sm">
              <Compass className="h-3.5 w-3.5 text-sand-light" />
              <ShinyText text="Curated Journeys Worldwide" speed={4} />
            </span>
            <BlurText
              as="h1"
              text="Discover the World. Create Memories That Last Forever."
              animateBy="words"
              delay={75}
              className="mt-6 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl"
            />
            <p
              style={{ animationDelay: '260ms' }}
              className="animate-fade-up mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg"
            >
              Explore breathtaking destinations, discover unforgettable experiences, and plan your
              perfect journey with our trusted travel experts.
            </p>

            <div
              style={{ animationDelay: '360ms' }}
              className="animate-fade-up mt-8 flex flex-wrap gap-4"
            >
              <Magnet>
                <Link
                  to="/destinations"
                  className="inline-flex items-center gap-2 rounded-lg bg-sand px-6 py-3.5 text-sm font-semibold text-navy transition-all duration-300 hover:-translate-y-0.5 hover:bg-sand-light hover:shadow-soft"
                >
                  Explore Destinations <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnet>
              <Magnet>
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
                >
                  Discover Packages
                </Link>
              </Magnet>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            style={{ animationDelay: '400ms' }}
            className="animate-fade-up mt-12 grid gap-3 rounded-2xl border border-white/15 bg-white p-3.5 shadow-soft sm:grid-cols-12"
          >
            <div className="relative sm:col-span-6">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Where would you like to travel? (e.g. Amalfi, Kyoto, Maui)"
                className="input-field pl-10"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="input-field"
                aria-label="Select travel style"
              >
                <option value="">All Travel Styles</option>
                <option value="Domestic Tours">Domestic Tours</option>
                <option value="International Tours">International Tours</option>
                <option value="Honeymoon Packages">Honeymoon Packages</option>
                <option value="Luxury Tours">Luxury Tours</option>
                <option value="Adventure Tours">Adventure Tours</option>
                <option value="Family Tours">Family Tours</option>
                <option value="Group Tours">Group Tours</option>
                <option value="Weekend Getaways">Weekend Getaways</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary h-full w-full">
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <Marquee
        items={[
          'Amalfi Coast',
          'Kyoto & Nara',
          'Maldives Atolls',
          'Swiss Alps & Zermatt',
          'Serengeti Plains',
          'Maui & Wailea',
          'Aspen Rockies',
          'Sedona & Grand Canyon',
        ]}
      />

      {/* Explore Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-teal">
              Iconic Regions
            </span>
            <SplitText
              text="Explore Destinations"
              className="mt-2 text-3xl font-bold text-navy sm:text-4xl"
            />
            <p className="mt-2 max-w-xl text-sm text-slate-text">
              Handpicked sanctuaries across six continents, vetted for authentic charm, safety,
              and seasonal beauty.
            </p>
          </div>
          <Link to="/destinations" className="btn-outline self-start sm:self-auto">
            All Destinations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <CardSkeleton count={6} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((dest, idx) => (
                <AnimatedContent key={dest._id} delayMs={idx * 75} distance={24}>
                  <DestinationCard destination={dest} />
                </AnimatedContent>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Tour Packages */}
      <section className="border-y border-borderLight bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-teal">
                Most Loved Itineraries
              </span>
              <SplitText
                text="Popular Tour Packages"
                className="mt-2 text-3xl font-bold text-navy sm:text-4xl"
              />
            </div>
            <Link to="/packages" className="btn-outline self-start sm:self-auto">
              View All Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            {loading ? (
              <CardSkeleton count={3} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {popularPackages.map((pkg, idx) => (
                  <AnimatedContent key={pkg._id} delayMs={idx * 75} distance={24}>
                    <PackageCard pkg={pkg} />
                  </AnimatedContent>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Domestic & International Tours */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-16">
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-teal">
                  Closer To Home
                </span>
                <h2 className="mt-1 text-3xl font-bold text-navy">Domestic Tour Packages</h2>
              </div>
              <Link
                to="/packages?domestic=true"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline"
              >
                Explore Domestic Tours <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {domesticPackages.map((pkg, idx) => (
                <AnimatedContent key={pkg._id} delayMs={idx * 75} distance={22}>
                  <PackageCard pkg={pkg} />
                </AnimatedContent>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-teal">
                  Across Horizons
                </span>
                <h2 className="mt-1 text-3xl font-bold text-navy">
                  International Tour Packages
                </h2>
              </div>
              <Link
                to="/packages?domestic=false"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline"
              >
                Explore International Tours <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {internationalPackages.map((pkg, idx) => (
                <AnimatedContent key={pkg._id} delayMs={idx * 75} distance={22}>
                  <PackageCard pkg={pkg} />
                </AnimatedContent>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-ocean py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-sand">
              The Aurelia Standard
            </span>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Why Discerning Travelers Choose Us
            </h2>
            <p className="mt-3 text-sm text-white/75">
              Every journey is anchored by transparent pricing, vetted local specialists, and
              attentive support from departure to return.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Award,
                title: '14+ Years Expertise',
                desc: 'Seasoned destination specialists crafting seamless routes since 2012.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Luxury & Safety',
                desc: 'Every hotel, yacht, and private driver is personally vetted by our team.',
              },
              {
                icon: HeartHandshake,
                title: 'Tailored Flexibility',
                desc: 'Customize pace, stays, and private excursions around your exact preferences.',
              },
              {
                icon: Headphones,
                title: '24/7 Concierge Care',
                desc: 'Direct access to dedicated travel managers throughout your entire trip.',
              },
            ].map((item, idx) => (
              <AnimatedContent key={item.title} delayMs={idx * 90} distance={24}>
                <SpotlightCard
                  spotlightColor="rgba(200, 164, 107, 0.22)"
                  className="h-full rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-sand/50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sand/20 text-sand">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{item.desc}</p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* Travel Experiences */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-teal">
            Curated Styles
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Travel Experiences Built Around You
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Palmtree,
              title: 'Coastal & Island Retreats',
              link: '/destinations?category=Beach+Destinations',
              desc: 'Sun-drenched villas, private reefs, and serene oceanfront sanctuaries.',
            },
            {
              icon: Landmark,
              title: 'Cultural & Heritage',
              link: '/destinations?category=Cultural+Destinations',
              desc: 'Private museum access, historic ryokans, and culinary immersions.',
            },
            {
              icon: Mountain,
              title: 'Alpine & Adventure',
              link: '/destinations?category=Adventure+Destinations',
              desc: 'Guided mountain treks, panoramic rail routes, and wildlife safaris.',
            },
            {
              icon: Sparkles,
              title: 'Bespoke Honeymoons',
              link: '/packages?category=Honeymoon+Packages',
              desc: 'Intimate overwater escapes, sunset sails, and candlelit celebrations.',
            },
          ].map((exp, idx) => (
            <AnimatedContent key={exp.title} delayMs={idx * 80} distance={24}>
              <Link to={exp.link} className="block h-full">
                <SpotlightCard className="card-surface group h-full p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-sand/70 hover:shadow-soft">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal/10 text-teal transition-colors duration-300 group-hover:bg-teal group-hover:text-white">
                    <exp.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-navy">{exp.title}</h3>
                  <p className="mt-2 text-sm text-slate-text">{exp.desc}</p>
                </SpotlightCard>
              </Link>
            </AnimatedContent>
          ))}
        </div>
      </section>

      {/* Special Offers and Discounts */}
      {specialOffers.length > 0 && (
        <section className="border-y border-borderLight bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-teal">
                  <Tag className="h-3.5 w-3.5" /> Seasonal Privileges
                </span>
                <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
                  Special Offers & Early-Bird Savings
                </h2>
              </div>
              <Link to="/packages?specialOffer=true" className="btn-secondary self-start">
                See All Offers
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {specialOffers.map((pkg, idx) => (
                <AnimatedContent key={pkg._id} delayMs={idx * 80} distance={22}>
                  <PackageCard pkg={pkg} />
                </AnimatedContent>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-teal">
            Guest Reflections
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Trusted by Travelers Around the World
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, idx) => (
            <AnimatedContent key={t._id} delayMs={idx * 90} distance={24}>
              <SpotlightCard className="card-surface flex h-full flex-col justify-between p-7 hover:-translate-y-1 hover:shadow-soft">
                <div>
                  <div className="flex items-center justify-between">
                    <Quote className="h-7 w-7 text-sand" />
                    <div className="flex gap-0.5">
                      {Array.from({ length: t.rating }).map((_, idx2) => (
                        <Star key={idx2} className="h-4 w-4 fill-sand text-sand" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-navy/90">“{t.quote}”</p>
                </div>
                <div className="mt-6 border-t border-borderLight pt-4">
                  <p className="text-sm font-semibold text-navy">{t.customerName}</p>
                  <p className="text-xs text-slate-text">
                    {t.customerLocation} • {t.tripName}
                  </p>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
      </section>

      {/* Travel Gallery Preview */}
      {gallery.length > 0 && (
        <section className="border-t border-borderLight bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-teal">
                  <Camera className="h-3.5 w-3.5" /> Visual Journal
                </span>
                <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">Travel Gallery</h2>
              </div>
              <Link to="/gallery" className="btn-outline self-start">
                Open Full Gallery
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((photo, idx) => (
                <AnimatedContent key={photo._id} delayMs={idx * 70} distance={24}>
                  <TiltedCard rotateAmplitude={6} scaleOnHover={1.02}>
                    <Link
                      to="/gallery"
                      className="group relative block h-64 overflow-hidden rounded-2xl border border-borderLight shadow-card transition-all duration-300 hover:shadow-soft"
                    >
                      <img
                        src={resolveImageUrl(photo.imageUrl)}
                        alt={photo.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/80 via-transparent to-transparent opacity-85" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <span className="text-[11px] uppercase tracking-wider text-sand">
                          {photo.category}
                        </span>
                        <p className="mt-0.5 font-serif text-lg font-semibold">{photo.title}</p>
                      </div>
                    </Link>
                  </TiltedCard>
                </AnimatedContent>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter & Contact CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-ocean p-8 text-white sm:p-10">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-sand">
              <Globe2 className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
              Subscribe to Private Travel Dispatches
            </h3>
            <p className="mt-2.5 text-sm text-white/80">
              Receive seasonal destination guides, newly opened sanctuaries, and member-only
              departure privileges.
            </p>
            <form onSubmit={handleNewsletter} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-lg border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/60 focus:border-sand focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterSubmitting}
                className="rounded-lg bg-sand px-6 py-3 text-sm font-semibold text-navy transition hover:bg-sand-light disabled:opacity-60"
              >
                {newsletterSubmitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          </div>

          <div className="card-surface flex flex-col justify-between p-8 sm:p-10">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal/15 text-teal">
                <Plane className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-navy sm:text-3xl">
                Ready for a Custom-Designed Itinerary?
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-text">
                Share your preferred destinations, dates, and travel style. Our senior travel
                designers will prepare a bespoke proposal tailored exclusively for you.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/custom-trip" className="btn-primary">
                Plan a Custom Trip
              </Link>
              <Link to="/contact" className="btn-outline">
                Speak With a Specialist
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
