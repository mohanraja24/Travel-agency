import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  package: Types.ObjectId;
  user: Types.ObjectId;
  rating: number;
  title: string;
  comment: string;
  travelDate?: Date;
  status: 'pending' | 'approved' | 'rejected';
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    package: {
      type: Schema.Types.ObjectId,
      ref: 'TourPackage',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    comment: { type: String, required: true, trim: true, maxlength: 1500 },
    travelDate: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

reviewSchema.index({ package: 1, user: 1 }, { unique: true });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
