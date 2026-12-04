import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, Globe, ShieldCheck, Users, Sparkles } from 'lucide-react';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { CountUp } from '../components/reactbits/CountUp';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { SEO } from '../components/SEO';
import { useSettings } from '../contexts/SettingsContext';

export const AboutPage: React.FC = () => {
  const { settings } = useSettings();

  const team = [
    {
      name: 'Victoria Sterling',
      role: 'Founder & Managing Director',
      bio: '18 years curating bespoke European and Indian Ocean journeys with deep hospitality partnerships.',
      image:
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Julian Vance',
      role: 'Head of Global Operations',
      bio: 'Former boutique hotelier overseeing itinerary precision, private aviation, and 24/7 concierge care.',
      image:
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Sophia Alverez',
      role: 'Lead Safari & Adventure Designer',
      bio: 'Naturalist and expedition planner specializing in East Africa, Patagonia, and Japan cultural immersion.',
      image:
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <div>
      <SEO
        title="About Us"
        description={`Learn about ${settings.companyName}, our story, travel philosophy, leadership team, and commitment to unforgettable journeys.`}
      />

      {/* Header */}
      <section className="bg-ocean py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-sand">
            Our Heritage & Philosophy
          </span>
          <BlurText
            as="h1"
            text="Crafting Journeys Defined by Calm, Authenticity & Trust"
            animateBy="words"
            delay={70}
            className="mt-3 max-w-3xl text-4xl font-bold text-white sm:text-5xl"
          />
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80">
            Founded in 2012, {settings.companyName} bridges refined hospitality with genuine local
            connection across more than 45 countries.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Client Satisfaction', to: 98.7, decimals: 1, suffix: '%' },
            { label: 'Curated Destinations', to: 45, decimals: 0, suffix: '+' },
            { label: 'Journeys Delivered', to: 12400, decimals: 0, suffix: '+' },
            { label: 'Years of Excellence', to: 14, decimals: 0, suffix: '+' },
          ].map((stat) => (
            <SpotlightCard key={stat.label} className="card-surface p-6 text-center">
              <p className="font-serif text-3xl font-bold text-ocean">
                <CountUp to={stat.to} decimals={stat.decimals} suffix={stat.suffix} />
              </p>
              <p className="mt-1 text-sm text-slate-text">{stat.label}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Our Story & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-teal">
              Our Story
            </span>
            <h2 className="mt-2 text-3xl font-bold text-navy">
              Born From a Belief That Travel Should Feel Effortless
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-text">
              We started {settings.companyName} with a single guiding principle: extraordinary
              travel should never feel rushed or transactional. Every itinerary begins with
              listening—understanding how you like to wake up in a new city, what inspires your
              curiosity, and how much breathing room makes a trip truly restorative.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-borderLight bg-white p-5">
                <Compass className="h-6 w-6 text-ocean" />
                <h3 className="mt-3 font-display text-base font-semibold text-navy">Our Mission</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-text">
                  To design deeply personal, responsible journeys that honor local cultures while
                  delivering seamless comfort.
                </p>
              </div>
              <div className="rounded-xl border border-borderLight bg-white p-5">
                <Globe className="h-6 w-6 text-teal" />
                <h3 className="mt-3 font-display text-base font-semibold text-navy">Our Vision</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-text">
                  To remain the most trusted boutique travel partner for families, couples, and
                  global explorers.
                </p>
              </div>
            </div>
          </div>
          <TiltedCard rotateAmplitude={5} scaleOnHover={1.015}>
            <div className="overflow-hidden rounded-3xl border border-borderLight shadow-soft">
              <img
                src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=85"
                alt="Scenic coastal travel route"
                className="h-[420px] w-full object-cover"
              />
            </div>
          </TiltedCard>
        </div>
      </section>

      {/* Why Travel With Us */}
      <section className="border-y border-borderLight bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-navy">Our Travel Expertise</h2>
            <p className="mt-2 text-sm text-slate-text">
              What sets every Aurelia departure apart.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Financial & Booking Protection',
                desc: 'Clear itemized pricing, verified confirmations, and transparent cancellation policies.',
              },
              {
                icon: Sparkles,
                title: 'Vetted Local Partnerships',
                desc: 'Long-standing relationships with family-owned villas, naturalists, and private guides.',
              },
              {
                icon: Award,
                title: 'Award-Winning Satisfaction',
                desc: '98.7% guest satisfaction across domestic retreats and multi-week expeditions.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-borderLight bg-ivory p-7">
                <item.icon className="h-7 w-7 text-ocean" />
                <h3 className="mt-4 font-display text-lg font-semibold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-text">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-teal">
              <Users className="h-3.5 w-3.5" /> Leadership
            </span>
            <h2 className="mt-2 text-3xl font-bold text-navy">Meet Our Travel Experts</h2>
          </div>
          <Link to="/contact" className="btn-primary self-start">
            Consult Our Team
          </Link>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {team.map((member, idx) => (
            <AnimatedContent key={member.name} delayMs={idx * 85} distance={24}>
              <SpotlightCard className="card-surface h-full overflow-hidden hover:-translate-y-1 hover:shadow-soft">
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-72 w-full object-cover"
                />
                <div className="p-6">
                  <h3 className="font-display text-lg font-semibold text-navy">{member.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm text-slate-text">{member.bio}</p>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </div>
      </section>
    </div>
  );
};
