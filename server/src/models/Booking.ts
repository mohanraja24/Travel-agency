import mongoose, { Document, Schema, Types } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
export type BookingPaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

export interface IBooking extends Document {
  bookingRef: string;
  user?: Types.ObjectId;
  package: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  travelDate: Date;
  adults: number;
  children: number;
  rooms: number;
  pickupLocation?: string;
  specialRequirements?: string;
  pricePerAdult: number;
  pricePerChild: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  paymentOption: 'full' | 'advance' | 'pay_later';
  bookingStatus: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  cancellationReason?: string;
  adminNotes?: string;
  confirmationPdfGeneratedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    package: {
      type: Schema.Types.ObjectId,
      ref: 'TourPackage',
      required: true,
      index: true,
    },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    customerPhone: { type: String, required: true, trim: true },
    travelDate: { type: Date, required: true, index: true },
    adults: { type: Number, required: true, min: 1, max: 50 },
    children: { type: Number, default: 0, min: 0, max: 30 },
    rooms: { type: Number, default: 1, min: 1, max: 25 },
    pickupLocation: { type: String, trim: true },
    specialRequirements: { type: String, trim: true, maxlength: 1000 },
    pricePerAdult: { type: Number, required: true, min: 0 },
    pricePerChild: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    paymentOption: {
      type: String,
      enum: ['full', 'advance', 'pay_later'],
      default: 'pay_later',
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    cancellationReason: { type: String, trim: true },
    adminNotes: { type: String, trim: true },
    confirmationPdfGeneratedAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ bookingRef: 'text', customerName: 'text', customerEmail: 'text' });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
