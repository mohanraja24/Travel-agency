import React, { useEffect, useState } from 'react';
import { X, Camera, MapPin } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { SEO } from '../components/SEO';
import { CardSkeleton } from '../components/Skeletons';
import { api } from '../services/api';
import { GalleryItem } from '../types';
import { resolveImageUrl } from '../utils/format';

const GALLERY_CATEGORIES = [
  'All',
  'Destinations',
  'Experiences',
  'Tour Highlights',
  'Luxury Stays',
  'Culture & Heritage',
];

export const GalleryPage: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      setLoading(true);
      try {
        const q = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
        const res = await api.get(`/gallery${q}`);
        setItems(res.data.data || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, [category]);

  return (
    <div>
      <SEO
        title="Travel Gallery"
        description="Explore curated travel photography showcasing iconic coastlines, alpine peaks, cultural rituals, and luxury sanctuaries."
      />

      <section className="bg-ocean py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sand">
            <Camera className="h-3.5 w-3.5" /> Visual Stories
          </span>
          <BlurText
            as="h1"
            text="Travel Gallery"
            className="mt-2 text-3xl font-bold text-white sm:text-5xl"
          />
          <p className="mt-3 max-w-2xl text-sm text-white/80">
            Moments captured across our favorite coastlines, mountain passes, and cultural
            landmarks.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-ocean text-white'
                  : 'border border-borderLight bg-white text-navy hover:bg-ivory'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <CardSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No photographs in this category"
              description="Try selecting another gallery category."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <AnimatedContent key={item._id} delayMs={idx * 65} distance={22}>
                  <TiltedCard rotateAmplitude={6} scaleOnHover={1.02}>
                    <button
                      onClick={() => setActivePhoto(item)}
                      className="group relative block h-72 w-full overflow-hidden rounded-2xl border border-borderLight bg-white text-left shadow-card hover:shadow-soft"
                    >
                      <img
                        src={resolveImageUrl(item.imageUrl)}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ocean-dark/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <span className="text-[11px] uppercase tracking-wider text-sand">
                          {item.category}
                        </span>
                        <h3 className="mt-0.5 font-serif text-lg font-semibold text-white">
                          {item.title}
                        </h3>
                        {item.destination && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-white/80">
                            <MapPin className="h-3 w-3" /> {item.destination.name},{' '}
                            {item.destination.country}
                          </p>
                        )}
                      </div>
                    </button>
                  </TiltedCard>
                </AnimatedContent>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/90 p-4 backdrop-blur-sm"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="animate-modal-pop relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-navy shadow hover:bg-white"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={resolveImageUrl(activePhoto.imageUrl)}
              alt={activePhoto.title}
              className="max-h-[72vh] w-full object-contain bg-ocean-dark"
            />
            <div className="p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal">
                {activePhoto.category}
              </span>
              <h3 className="mt-1 font-serif text-xl font-bold text-navy">{activePhoto.title}</h3>
              {activePhoto.caption && (
                <p className="mt-1 text-sm text-slate-text">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
