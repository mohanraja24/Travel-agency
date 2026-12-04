import mongoose, { Document, Schema, Types } from 'mongoose';

export type PackageCategory =
  | 'Domestic Tours'
  | 'International Tours'
  | 'Family Tours'
  | 'Honeymoon Packages'
  | 'Adventure Tours'
  | 'Group Tours'
  | 'Luxury Tours'
  | 'Weekend Getaways'
  | 'Customized Tours';

export interface IItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string[];
  accommodation?: string;
}

export interface ITourPackage extends Document {
  title: string;
  slug: string;
  destination: Types.ObjectId;
  category: PackageCategory;
  durationDays: number;
  durationNights: number;
  pricePerPerson: number;
  discountPercentage: number;
  offerTag?: string;
  availableSeats: number;
  maxGroupSize: number;
  departureDates: Date[];
  coverImage: string;
  gallery: string[];
  overview: string;
  highlights: string[];
  itinerary: IItineraryDay[];
  accommodationInfo: string;
  transportDetails: string;
  inclusions: string[];
  exclusions: string[];
  importantInfo: string[];
  ratingAverage: number;
  reviewCount: number;
  bookingsCount: number;
  isFeatured: boolean;
  isSpecialOffer: boolean;
  isDomestic: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const itinerarySchema = new Schema<IItineraryDay>(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    meals: [{ type: String, trim: true }],
    accommodation: { type: String, trim: true },
  },
  { _id: false }
);

const tourPackageSchema = new Schema<ITourPackage>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    destination: {
      type: Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Domestic Tours',
        'International Tours',
        'Family Tours',
        'Honeymoon Packages',
        'Adventure Tours',
        'Group Tours',
        'Luxury Tours',
        'Weekend Getaways',
        'Customized Tours',
      ],
      index: true,
    },
    durationDays: { type: Number, required: true, min: 1 },
    durationNights: { type: Number, required: true, min: 0 },
    pricePerPerson: { type: Number, required: true, min: 0, index: true },
    discountPercentage: { type: Number, default: 0, min: 0, max: 90 },
    offerTag: { type: String, trim: true },
    availableSeats: { type: Number, required: true, min: 0, default: 20 },
    maxGroupSize: { type: Number, required: true, min: 1, default: 20 },
    departureDates: [{ type: Date }],
    coverImage: { type: String, required: true, trim: true },
    gallery: [{ type: String, trim: true }],
    overview: { type: String, required: true, trim: true },
    highlights: [{ type: String, trim: true }],
    itinerary: [itinerarySchema],
    accommodationInfo: { type: String, required: true, trim: true },
    transportDetails: { type: String, required: true, trim: true },
    inclusions: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],
    importantInfo: [{ type: String, trim: true }],
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    bookingsCount: { type: Number, default: 0, min: 0, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isSpecialOffer: { type: Boolean, default: false, index: true },
    isDomestic: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

tourPackageSchema.index({ title: 'text', overview: 'text', highlights: 'text' });

export const TourPackage = mongoose.model<ITourPackage>('TourPackage', tourPackageSchema);
