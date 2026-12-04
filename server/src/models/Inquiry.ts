import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IInternalNote {
  author: Types.ObjectId;
  authorName: string;
  note: string;
  createdAt: Date;
}

export interface IInquiry extends Document {
  type: 'contact' | 'custom_trip' | 'newsletter';
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
  preferredDestination?: string;
  travelStartDate?: Date;
  travelEndDate?: Date;
  travelers?: number;
  budgetRange?: string;
  travelPreferences?: string[];
  accommodationPreference?: string;
  transportationPreference?: string;
  specialRequirements?: string;
  status: 'new' | 'in_progress' | 'quoted' | 'resolved' | 'closed';
  assignedTo?: Types.ObjectId;
  internalNotes: IInternalNote[];
  createdAt: Date;
  updatedAt: Date;
}

const internalNoteSchema = new Schema<IInternalNote>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    note: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const inquirySchema = new Schema<IInquiry>(
  {
    type: {
      type: String,
      enum: ['contact', 'custom_trip', 'newsletter'],
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    subject: { type: String, trim: true, maxlength: 200 },
    message: { type: String, trim: true, maxlength: 3000 },
    preferredDestination: { type: String, trim: true },
    travelStartDate: { type: Date },
    travelEndDate: { type: Date },
    travelers: { type: Number, min: 1 },
    budgetRange: { type: String, trim: true },
    travelPreferences: [{ type: String, trim: true }],
    accommodationPreference: { type: String, trim: true },
    transportationPreference: { type: String, trim: true },
    specialRequirements: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'quoted', 'resolved', 'closed'],
      default: 'new',
      index: true,
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    internalNotes: [internalNoteSchema],
  },
  { timestamps: true }
);

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ name: 'text', email: 'text', subject: 'text', preferredDestination: 'text' });

export const Inquiry = mongoose.model<IInquiry>('Inquiry', inquirySchema);
