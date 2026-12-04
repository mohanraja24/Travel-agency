import mongoose, { Document, Schema } from 'mongoose';

export interface ITestimonial extends Document {
  customerName: string;
  customerLocation: string;
  avatar?: string;
  tripName: string;
  rating: number;
  quote: string;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    customerLocation: { type: String, required: true, trim: true, maxlength: 100 },
    avatar: { type: String, trim: true },
    tripName: { type: String, required: true, trim: true, maxlength: 140 },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    quote: { type: String, required: true, trim: true, maxlength: 800 },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model<ITestimonial>('Testimonial', testimonialSchema);
