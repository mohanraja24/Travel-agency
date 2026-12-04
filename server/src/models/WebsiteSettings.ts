import mongoose, { Document, Schema } from 'mongoose';

export interface IHeroBanner {
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  ctaLink: string;
}

export interface IWebsiteSettings extends Document {
  companyName: string;
  tagline: string;
  logoUrl?: string;
  email: string;
  phone: string;
  whatsapp?: string;
  officeAddress: string;
  businessHours: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
  heroBanners: IHeroBanner[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage?: string;
  };
  footerContent: string;
  currency: string;
  taxPercentage: number;
  advancePaymentPercentage: number;
  updatedAt: Date;
}

const websiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    companyName: { type: String, default: 'Aurelia Voyages', trim: true },
    tagline: {
      type: String,
      default: 'Discover the World. Create Memories That Last Forever.',
      trim: true,
    },
    logoUrl: { type: String, trim: true },
    email: { type: String, default: 'concierge@aureliavoyages.com', trim: true },
    phone: { type: String, default: '98132 63928', trim: true },
    whatsapp: { type: String, default: '98132 63928', trim: true },
    officeAddress: {
      type: String,
      default: '450 Lexington Avenue, Suite 1800, New York, NY 10017',
      trim: true,
    },
    businessHours: {
      type: String,
      default: 'Mon – Sat: 9:00 AM – 7:00 PM EST',
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: 40.7532 },
      lng: { type: Number, default: -73.9746 },
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      twitter: { type: String, default: 'https://x.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      youtube: { type: String, default: 'https://youtube.com' },
    },
    heroBanners: [
      {
        title: { type: String, trim: true },
        subtitle: { type: String, trim: true },
        imageUrl: { type: String, trim: true },
        ctaText: { type: String, trim: true },
        ctaLink: { type: String, trim: true },
      },
    ],
    seo: {
      metaTitle: { type: String, default: 'Aurelia Voyages — Bespoke Travel & Curated Tours' },
      metaDescription: {
        type: String,
        default:
          'Explore breathtaking destinations, discover unforgettable experiences, and plan your perfect journey with our trusted travel experts.',
      },
      ogImage: { type: String, trim: true },
    },
    footerContent: {
      type: String,
      default:
        'Crafting thoughtful, seamless, and deeply personal journeys across the globe since 2012.',
    },
    currency: { type: String, default: 'USD', uppercase: true },
    taxPercentage: { type: Number, default: 5, min: 0, max: 50 },
    advancePaymentPercentage: { type: Number, default: 30, min: 10, max: 100 },
  },
  { timestamps: true }
);

export const WebsiteSettings = mongoose.model<IWebsiteSettings>(
  'WebsiteSettings',
  websiteSettingsSchema
);
