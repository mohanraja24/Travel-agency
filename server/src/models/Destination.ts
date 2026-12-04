import mongoose, { Document, Schema } from 'mongoose';

export type DestinationCategory =
  | 'Beach Destinations'
  | 'Hill Stations'
  | 'Adventure Destinations'
  | 'Cultural Destinations'
  | 'Wildlife Tourism'
  | 'Honeymoon Destinations'
  | 'Family Destinations'
  | 'Luxury Destinations';

export interface IDestination extends Document {
  name: string;
  slug: string;
  country: string;
  continent: string;
  region: string;
  category: DestinationCategory;
  tagline: string;
  overview: string;
  coverImage: string;
  gallery: string[];
  bestTimeToVisit: string;
  popularAttractions: string[];
  activities: string[];
  travelInfo: {
    currency?: string;
    language?: string;
    visaInfo?: string;
    climate?: string;
    airport?: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  isFeatured: boolean;
  isPopular: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const destinationSchema = new Schema<IDestination>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    country: { type: String, required: true, trim: true, index: true },
    continent: { type: String, required: true, trim: true, index: true },
    region: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Beach Destinations',
        'Hill Stations',
        'Adventure Destinations',
        'Cultural Destinations',
        'Wildlife Tourism',
        'Honeymoon Destinations',
        'Family Destinations',
        'Luxury Destinations',
      ],
      index: true,
    },
    tagline: { type: String, required: true, trim: true, maxlength: 220 },
    overview: { type: String, required: true, trim: true },
    coverImage: { type: String, required: true, trim: true },
    gallery: [{ type: String, trim: true }],
    bestTimeToVisit: { type: String, required: true, trim: true },
    popularAttractions: [{ type: String, trim: true }],
    activities: [{ type: String, trim: true }],
    travelInfo: {
      currency: { type: String, trim: true },
      language: { type: String, trim: true },
      visaInfo: { type: String, trim: true },
      climate: { type: String, trim: true },
      airport: { type: String, trim: true },
    },
    coordinates: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isPopular: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', region: 'text', tagline: 'text' });

export const Destination = mongoose.model<IDestination>('Destination', destinationSchema);
