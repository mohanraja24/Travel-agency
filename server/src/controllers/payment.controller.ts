import crypto from 'crypto';
import { Request, Response } from 'express';
import { env, isRazorpayConfigured, isStripeConfigured } from '../config/env';
import { Booking } from '../models/Booking';
import { Payment } from '../models/Payment';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logActivity, notifyUser } from '../services/audit.service';
import {
  createRazorpayOrder,
  createStripePaymentIntent,
  getPaymentConfigStatus,
  getStripeInstance,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../services/payment.service';
import { ADMIN_ROLES, AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getPaymentStatusConfig = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, 200, 'Payment configuration status.', getPaymentConfigStatus());
});

export const getMyPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookings = await Booking.find({
    $or: [{ user: req.user?.id }, { customerEmail: req.user?.email }],
  }).select('_id');

  const bookingIds = bookings.map((b) => b._id);

  const payments = await Payment.find({
    $or: [{ user: req.user?.id }, { booking: { $in: bookingIds } }],
  })
    .populate({
      path: 'booking',
      select: 'bookingRef travelDate totalAmount bookingStatus package',
      populate: { path: 'package', select: 'title slug' },
    })
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'Payment history retrieved.', payments);
});

export const getAllPayments = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const payments = await Payment.find()
    .populate({
      path: 'booking',
      select: 'bookingRef customerName customerEmail totalAmount',
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  sendSuccess(res, 200, 'All payments retrieved.', payments);
});

export const initiatePayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, gateway, paymentType, idempotencyKey } = req.body;

  if (!['razorpay', 'stripe'].includes(gateway)) {
    throw new ApiError(400, 'Supported gateways are razorpay and stripe.');
  }

  if (gateway === 'razorpay' && !isRazorpayConfigured) {
    throw new ApiError(
      503,
      'Razorpay payment gateway is not configured yet. Your booking request remains saved and can be confirmed by our travel team.'
    );
  }

  if (gateway === 'stripe' && !isStripeConfigured) {
    throw new ApiError(
      503,
      'Stripe payment gateway is not configured yet. Your booking request remains saved and can be confirmed by our travel team.'
    );
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isOwner =
    req.user &&
    (String(booking.user) === req.user.id || booking.customerEmail === req.user.email);
  if (!isOwner && !ADMIN_ROLES.includes(req.user!.role)) {
    throw new ApiError(403, 'Not authorized to pay for this booking.');
  }

  if (booking.paymentStatus === 'paid') {
    throw new ApiError(400, 'This booking has already been paid in full.');
  }

  const effectiveKey =
    idempotencyKey || `${bookingId}-${gateway}-${paymentType || 'full'}-${booking.amountPaid}`;

  const existing = await Payment.findOne({ idempotencyKey: effectiveKey });
  if (existing && existing.status === 'captured') {
    throw new ApiError(409, 'Duplicate payment request detected.');
  }
  if (existing && existing.status === 'created') {
    return sendSuccess(res, 200, 'Existing payment session resumed.', existing);
  }

  const settings = await WebsiteSettings.findOne();
  const currency = settings?.currency || 'USD';
  const advancePct = settings?.advancePaymentPercentage ?? 30;
  const remaining = Math.max(0, booking.totalAmount - booking.amountPaid);

  const amountToCharge =
    paymentType === 'advance' && booking.amountPaid === 0
      ? Math.round(booking.totalAmount * (advancePct / 100) * 100) / 100
      : remaining;

  if (amountToCharge <= 0) {
    throw new ApiError(400, 'No remaining balance to charge.');
  }

  if (gateway === 'razorpay') {
    const order = await createRazorpayOrder({
      amountInMajorUnits: amountToCharge,
      currency,
      receipt: booking.bookingRef,
    });

    const payment = await Payment.create({
      booking: booking._id,
      user: req.user?.id,
      gateway: 'razorpay',
      gatewayOrderId: order.id,
      idempotencyKey: effectiveKey,
      amount: amountToCharge,
      currency,
      paymentType: paymentType === 'advance' ? 'advance' : 'full',
      status: 'created',
    });

    return sendSuccess(res, 201, 'Razorpay order created.', {
      payment,
      gatewayOrder: order,
      keyId: env.razorpayKeyId,
    });
  }

  const intent = await createStripePaymentIntent({
    amountInMajorUnits: amountToCharge,
    currency,
    metadata: { bookingId: String(booking._id), bookingRef: booking.bookingRef },
    idempotencyKey: effectiveKey,
  });

  const payment = await Payment.create({
    booking: booking._id,
    user: req.user?.id,
    gateway: 'stripe',
    gatewayOrderId: intent.id,
    idempotencyKey: effectiveKey,
    amount: amountToCharge,
    currency,
    paymentType: paymentType === 'advance' ? 'advance' : 'full',
    status: 'created',
  });

  sendSuccess(res, 201, 'Stripe payment intent created.', {
    payment,
    clientSecret: intent.client_secret,
  });
});

export const verifyPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { gateway, paymentId, orderId, signature, paymentIntentId } = req.body;

  if (gateway === 'razorpay') {
    if (!orderId || !paymentId || !signature) {
      throw new ApiError(400, 'Missing Razorpay verification parameters.');
    }
    const valid = verifyRazorpaySignature({ orderId, paymentId, signature });
    if (!valid) {
      throw new ApiError(400, 'Invalid Razorpay payment signature.');
    }

    const payment = await Payment.findOne({ gatewayOrderId: orderId });
    if (!payment) {
      throw new ApiError(404, 'Payment record not found.');
    }
    if (payment.status === 'captured') {
      return sendSuccess(res, 200, 'Payment already verified.', payment);
    }

    payment.gatewayPaymentId = paymentId;
    payment.gatewaySignature = signature;
    payment.status = 'captured';
    payment.paidAt = new Date();
    await payment.save();

    const booking = await Booking.findById(payment.booking);
    if (booking) {
      booking.amountPaid = Math.round((booking.amountPaid + payment.amount) * 100) / 100;
      booking.paymentStatus = booking.amountPaid >= booking.totalAmount ? 'paid' : 'partial';
      if (booking.bookingStatus === 'pending') {
        booking.bookingStatus = 'confirmed';
      }
      await booking.save();

      if (booking.user) {
        await notifyUser({
          userId: booking.user,
          title: `Payment Received (${booking.bookingRef})`,
          message: `Payment of ${payment.currency} ${payment.amount.toFixed(2)} verified.`,
          type: 'payment',
          link: '/dashboard',
        });
      }
    }

    return sendSuccess(res, 200, 'Payment verified successfully.', payment);
  }

  if (gateway === 'stripe') {
    const stripe = getStripeInstance();
    if (!stripe || !paymentIntentId) {
      throw new ApiError(400, 'Stripe is not configured or paymentIntentId is missing.');
    }

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== 'succeeded') {
      throw new ApiError(400, `Payment not completed. Current gateway status: ${intent.status}`);
    }

    const payment = await Payment.findOne({ gatewayOrderId: intent.id });
    if (!payment) {
      throw new ApiError(404, 'Payment record not found.');
    }
    if (payment.status === 'captured') {
      return sendSuccess(res, 200, 'Payment already verified.', payment);
    }

    payment.gatewayPaymentId = intent.id;
    payment.status = 'captured';
    payment.paidAt = new Date();
    await payment.save();

    const booking = await Booking.findById(payment.booking);
    if (booking) {
      booking.amountPaid = Math.round((booking.amountPaid + payment.amount) * 100) / 100;
      booking.paymentStatus = booking.amountPaid >= booking.totalAmount ? 'paid' : 'partial';
      if (booking.bookingStatus === 'pending') {
        booking.bookingStatus = 'confirmed';
      }
      await booking.save();
    }

    return sendSuccess(res, 200, 'Stripe payment verified successfully.', payment);
  }

  throw new ApiError(400, 'Unsupported payment gateway.');
});

export const handlePaymentWebhook = asyncHandler(async (req: Request, res: Response) => {
  const razorpaySig = req.headers['x-razorpay-signature'];
  const stripeSig = req.headers['stripe-signature'];

  if (typeof razorpaySig === 'string') {
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || JSON.stringify(req.body);
    if (!verifyRazorpayWebhookSignature(rawBody, razorpaySig)) {
      throw new ApiError(400, 'Invalid Razorpay webhook signature.');
    }
    const event = req.body;
    if (event.event === 'payment.captured') {
      const entity = event.payload?.payment?.entity;
      if (entity?.order_id) {
        await Payment.findOneAndUpdate(
          { gatewayOrderId: entity.order_id, status: { $ne: 'captured' } },
          {
            status: 'captured',
            gatewayPaymentId: entity.id,
            paidAt: new Date(),
          }
        );
      }
    }
    return res.status(200).json({ received: true });
  }

  if (typeof stripeSig === 'string') {
    const stripe = getStripeInstance();
    if (!stripe || !env.stripeWebhookSecret) {
      throw new ApiError(400, 'Stripe webhook secret not configured.');
    }
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!rawBody) {
      throw new ApiError(400, 'Raw request body required for Stripe webhook verification.');
    }
    const event = stripe.webhooks.constructEvent(rawBody, stripeSig, env.stripeWebhookSecret);
    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      await Payment.findOneAndUpdate(
        { gatewayOrderId: intent.id, status: { $ne: 'captured' } },
        { status: 'captured', gatewayPaymentId: intent.id, paidAt: new Date() }
      );
    }
    return res.status(200).json({ received: true });
  }

  throw new ApiError(400, 'Missing recognized payment webhook signature.');
});

export const recordManualPaymentOrRefund = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingId, amount, action, reference } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const settings = await WebsiteSettings.findOne();
  const currency = settings?.currency || 'USD';

  if (action === 'refund') {
    const refundAmt = Number(amount) || booking.amountPaid;
    booking.paymentStatus = 'refunded';
    booking.amountPaid = Math.max(0, booking.amountPaid - refundAmt);
    await booking.save();

    await Payment.create({
      booking: booking._id,
      user: booking.user,
      gateway: 'manual',
      gatewayPaymentId: reference || `REF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      idempotencyKey: `manual-refund-${booking._id}-${Date.now()}`,
      amount: refundAmt,
      currency,
      paymentType: 'full',
      status: 'refunded',
      refundAmount: refundAmt,
      refundedAt: new Date(),
    });

    await logActivity({
      actor: req.user?.id,
      actorName: req.user?.name || 'Admin',
      action: 'RECORD_REFUND',
      entityType: 'Payment',
      entityId: String(booking._id),
      details: `Refunded ${currency} ${refundAmt} for ${booking.bookingRef}`,
      ipAddress: req.ip,
    });

    return sendSuccess(res, 200, 'Refund recorded successfully.', booking);
  }

  const payAmt = Number(amount);
  if (!payAmt || payAmt <= 0) {
    throw new ApiError(400, 'Payment amount must be greater than zero.');
  }

  booking.amountPaid = Math.round((booking.amountPaid + payAmt) * 100) / 100;
  booking.paymentStatus = booking.amountPaid >= booking.totalAmount ? 'paid' : 'partial';
  if (booking.bookingStatus === 'pending') {
    booking.bookingStatus = 'confirmed';
  }
  await booking.save();

  const payment = await Payment.create({
    booking: booking._id,
    user: booking.user,
    gateway: 'manual',
    gatewayPaymentId: reference || `MAN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    idempotencyKey: `manual-pay-${booking._id}-${Date.now()}`,
    amount: payAmt,
    currency,
    paymentType: booking.amountPaid >= booking.totalAmount ? 'full' : 'advance',
    status: 'captured',
    paidAt: new Date(),
  });

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'RECORD_MANUAL_PAYMENT',
    entityType: 'Payment',
    entityId: String(payment._id),
    details: `Recorded ${currency} ${payAmt} for ${booking.bookingRef}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 201, 'Manual payment recorded successfully.', { booking, payment });
});
