import crypto from 'crypto';
import Razorpay from 'razorpay';
import Stripe from 'stripe';
import { env, isRazorpayConfigured, isStripeConfigured } from '../config/env';

let razorpayInstance: Razorpay | null = null;
let stripeInstance: Stripe | null = null;

if (isRazorpayConfigured) {
  razorpayInstance = new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}

if (isStripeConfigured) {
  stripeInstance = new Stripe(env.stripeSecretKey);
}

export const getPaymentConfigStatus = () => ({
  razorpayEnabled: isRazorpayConfigured,
  razorpayKeyId: isRazorpayConfigured ? env.razorpayKeyId : null,
  stripeEnabled: isStripeConfigured,
});

export const createRazorpayOrder = async (params: {
  amountInMajorUnits: number;
  currency: string;
  receipt: string;
}) => {
  if (!razorpayInstance) {
    throw new Error('Razorpay credentials are not configured on the server.');
  }
  const order = await razorpayInstance.orders.create({
    amount: Math.round(params.amountInMajorUnits * 100),
    currency: params.currency.toUpperCase(),
    receipt: params.receipt,
  });
  return order;
};

export const verifyRazorpaySignature = (params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean => {
  if (!env.razorpayKeySecret) return false;
  const generated = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(generated), Buffer.from(params.signature));
};

export const verifyRazorpayWebhookSignature = (rawBody: Buffer | string, signature: string): boolean => {
  if (!env.razorpayWebhookSecret) return false;
  const generated = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');
  if (generated.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(generated), Buffer.from(signature));
};

export const createStripePaymentIntent = async (params: {
  amountInMajorUnits: number;
  currency: string;
  metadata: Record<string, string>;
  idempotencyKey: string;
}) => {
  if (!stripeInstance) {
    throw new Error('Stripe credentials are not configured on the server.');
  }
  return stripeInstance.paymentIntents.create(
    {
      amount: Math.round(params.amountInMajorUnits * 100),
      currency: params.currency.toLowerCase(),
      metadata: params.metadata,
      automatic_payment_methods: { enabled: true },
    },
    { idempotencyKey: params.idempotencyKey }
  );
};

export const getStripeInstance = () => stripeInstance;
