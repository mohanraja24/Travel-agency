import mongoose, { Document, Schema, Types } from 'mongoose';

export type GalleryCategory =
  | 'Destinations'
  | 'Experiences'
  | 'Tour Highlights'
  | 'Luxury Stays'
  | 'Culture & Heritage';

export interface IGallery extends Document {
  title: string;
  caption?: string;
  imageUrl: string;
  category: GalleryCategory;
  destination?: Types.ObjectId;
  isFeatured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    caption: { type: String, trim: true, maxlength: 300 },
    imageUrl: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Destinations', 'Experiences', 'Tour Highlights', 'Luxury Stays', 'Culture & Heritage'],
      default: 'Destinations',
      index: true,
    },
    destination: { type: Schema.Types.ObjectId, ref: 'Destination' },
    isFeatured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Gallery = mongoose.model<IGallery>('Gallery', gallerySchema);
