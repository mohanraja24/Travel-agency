import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentGateway = 'razorpay' | 'stripe' | 'manual';
export type PaymentRecordStatus = 'created' | 'pending' | 'captured' | 'failed' | 'refunded';

export interface IPayment extends Document {
  booking: Types.ObjectId;
  user?: Types.ObjectId;
  gateway: PaymentGateway;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
  idempotencyKey: string;
  amount: number;
  currency: string;
  paymentType: 'advance' | 'full';
  status: PaymentRecordStatus;
  refundId?: string;
  refundAmount?: number;
  refundedAt?: Date;
  paidAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    booking: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    gateway: {
      type: String,
      enum: ['razorpay', 'stripe', 'manual'],
      required: true,
    },
    gatewayOrderId: { type: String, trim: true, index: true },
    gatewayPaymentId: { type: String, trim: true, index: true },
    gatewaySignature: { type: String, trim: true },
    idempotencyKey: { type: String, required: true, unique: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD', uppercase: true, trim: true },
    paymentType: {
      type: String,
      enum: ['advance', 'full'],
      default: 'full',
    },
    status: {
      type: String,
      enum: ['created', 'pending', 'captured', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    refundId: { type: String, trim: true },
    refundAmount: { type: Number, min: 0 },
    refundedAt: { type: Date },
    paidAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
