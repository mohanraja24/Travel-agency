import { Response } from 'express';
import { Booking } from '../models/Booking';
import { TourPackage } from '../models/TourPackage';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logActivity, notifyUser } from '../services/audit.service';
import { bookingConfirmationTemplate, sendEmail } from '../services/email.service';
import { generateBookingConfirmationPdf } from '../services/pdf.service';
import { ADMIN_ROLES, AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeRegex } from '../utils/slugify';

const generateBookingRef = async (): Promise<string> => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  let ref = '';
  let exists = true;
  while (exists) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    ref = `AV-${datePart}-${rand}`;
    exists = Boolean(await Booking.exists({ bookingRef: ref }));
  }
  return ref;
};

export const createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    packageId,
    customerName,
    customerEmail,
    customerPhone,
    travelDate,
    adults,
    children,
    rooms,
    pickupLocation,
    specialRequirements,
    paymentOption,
  } = req.body;

  const pkg = await TourPackage.findById(packageId);
  if (!pkg || !pkg.isPublished) {
    throw new ApiError(404, 'Selected tour package is not available.');
  }

  const parsedTravelDate = new Date(travelDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsedTravelDate < today) {
    throw new ApiError(400, 'Travel date must be today or in the future.');
  }

  const totalTravelers = Number(adults) + Number(children || 0);
  if (pkg.availableSeats < totalTravelers) {
    throw new ApiError(
      400,
      `Only ${pkg.availableSeats} seat(s) remain for this tour package. Please adjust traveler count.`
    );
  }

  const settings = await WebsiteSettings.findOne();
  const taxPct = settings?.taxPercentage ?? 5;

  // Authoritative server-side price calculation
  const pricePerAdult = pkg.pricePerPerson;
  const pricePerChild = Math.round(pkg.pricePerPerson * 0.7 * 100) / 100;
  const grossAmount = adults * pricePerAdult + (children || 0) * pricePerChild;
  const discountAmount =
    pkg.discountPercentage > 0
      ? Math.round(grossAmount * (pkg.discountPercentage / 100) * 100) / 100
      : 0;
  const taxableAmount = Math.max(0, grossAmount - discountAmount);
  const taxAmount = Math.round(taxableAmount * (taxPct / 100) * 100) / 100;
  const totalAmount = Math.round((taxableAmount + taxAmount) * 100) / 100;

  const bookingRef = await generateBookingRef();

  // Reserve seats atomically
  const updatedPkg = await TourPackage.findOneAndUpdate(
    { _id: pkg._id, availableSeats: { $gte: totalTravelers } },
    { $inc: { availableSeats: -totalTravelers, bookingsCount: 1 } },
    { new: true }
  );

  if (!updatedPkg) {
    throw new ApiError(409, 'Seats were just reserved by another traveler. Please retry.');
  }

  const booking = await Booking.create({
    bookingRef,
    user: req.user?.id,
    package: pkg._id,
    customerName,
    customerEmail,
    customerPhone,
    travelDate: parsedTravelDate,
    adults,
    children: children || 0,
    rooms: rooms || 1,
    pickupLocation,
    specialRequirements,
    pricePerAdult,
    pricePerChild,
    discountAmount,
    taxAmount,
    totalAmount,
    amountPaid: 0,
    paymentOption: paymentOption || 'pay_later',
    bookingStatus: 'pending',
    paymentStatus: 'unpaid',
  });

  if (req.user?.id) {
    await notifyUser({
      userId: req.user.id,
      title: `Booking Request Received (${bookingRef})`,
      message: `Your booking request for ${pkg.title} on ${parsedTravelDate.toDateString()} has been submitted.`,
      type: 'booking',
      link: '/dashboard',
    });
  }

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || customerName,
    action: 'CREATE_BOOKING',
    entityType: 'Booking',
    entityId: String(booking._id),
    details: `Ref ${bookingRef} for ${pkg.title} (${totalTravelers} travelers)`,
    ipAddress: req.ip,
  });

  await sendEmail({
    to: customerEmail,
    subject: `${settings?.companyName || 'Aurelia Voyages'} — Booking Request ${bookingRef}`,
    html: bookingConfirmationTemplate({
      companyName: settings?.companyName || 'Aurelia Voyages',
      customerName,
      bookingRef,
      packageTitle: pkg.title,
      travelDate: parsedTravelDate.toLocaleDateString('en-US', { dateStyle: 'long' }),
      travelers: `${adults} Adult(s), ${children || 0} Child(ren)`,
      totalAmount: `${settings?.currency || 'USD'} ${totalAmount.toFixed(2)}`,
      status: booking.bookingStatus,
    }),
  });

  const populated = await booking.populate({
    path: 'package',
    select: 'title slug coverImage durationDays durationNights pricePerPerson destination',
    populate: { path: 'destination', select: 'name country slug' },
  });

  sendSuccess(res, 201, 'Booking request submitted successfully.', populated);
});

export const getMyBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const bookings = await Booking.find({
    $or: [{ user: req.user?.id }, { customerEmail: req.user?.email }],
  })
    .populate({
      path: 'package',
      select: 'title slug coverImage durationDays durationNights destination',
      populate: { path: 'destination', select: 'name country slug' },
    })
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'Customer bookings retrieved.', bookings);
});

export const getAllBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const paymentStatus =
    typeof req.query.paymentStatus === 'string' ? req.query.paymentStatus.trim() : '';
  const travelDateFrom =
    typeof req.query.travelDateFrom === 'string' ? req.query.travelDateFrom : '';
  const travelDateTo = typeof req.query.travelDateTo === 'string' ? req.query.travelDateTo : '';

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { bookingRef: regex },
      { customerName: regex },
      { customerEmail: regex },
      { customerPhone: regex },
    ];
  }
  if (status) filter.bookingStatus = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (travelDateFrom || travelDateTo) {
    const dateFilter: Record<string, Date> = {};
    if (travelDateFrom) dateFilter.$gte = new Date(travelDateFrom);
    if (travelDateTo) dateFilter.$lte = new Date(travelDateTo);
    filter.travelDate = dateFilter;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate({
        path: 'package',
        select: 'title slug coverImage durationDays pricePerPerson destination',
        populate: { path: 'destination', select: 'name country' },
      })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Bookings retrieved.', bookings, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

export const getBookingById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id)
    .populate({
      path: 'package',
      populate: { path: 'destination', select: 'name country slug' },
    })
    .populate('user', 'name email phone');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);
  const isOwner =
    req.user &&
    (String(booking.user?._id || booking.user) === req.user.id ||
      booking.customerEmail === req.user.email);

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'You are not authorized to view this booking.');
  }

  sendSuccess(res, 200, 'Booking retrieved.', booking);
});

export const updateBookingStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { bookingStatus, adminNotes, cancellationReason } = req.body;
  const booking = await Booking.findById(req.params.id).populate('package');
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const previousStatus = booking.bookingStatus;
  if (
    !['pending', 'confirmed', 'rejected', 'cancelled', 'completed'].includes(bookingStatus)
  ) {
    throw new ApiError(400, 'Invalid booking status.');
  }

  // Restore seats if transitioning into cancelled/rejected from an active status
  const wasActive = ['pending', 'confirmed'].includes(previousStatus);
  const isNowInactive = ['rejected', 'cancelled'].includes(bookingStatus);
  if (wasActive && isNowInactive) {
    const seatsToRestore = booking.adults + booking.children;
    await TourPackage.findByIdAndUpdate(booking.package._id, {
      $inc: { availableSeats: seatsToRestore },
    });
  }

  booking.bookingStatus = bookingStatus;
  if (adminNotes !== undefined) booking.adminNotes = adminNotes;
  if (cancellationReason !== undefined) booking.cancellationReason = cancellationReason;
  await booking.save();

  if (booking.user) {
    await notifyUser({
      userId: booking.user,
      title: `Booking ${booking.bookingRef} ${bookingStatus.toUpperCase()}`,
      message: `Your booking status has been updated to ${bookingStatus}.`,
      type: 'booking',
      link: '/dashboard',
    });
  }

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_BOOKING_STATUS',
    entityType: 'Booking',
    entityId: String(booking._id),
    details: `${booking.bookingRef}: ${previousStatus} -> ${bookingStatus}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, `Booking status updated to ${bookingStatus}.`, booking);
});

export const requestBookingCancellation = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isOwner =
    String(booking.user) === req.user?.id || booking.customerEmail === req.user?.email;
  if (!isOwner && !ADMIN_ROLES.includes(req.user!.role)) {
    throw new ApiError(403, 'You are not authorized to cancel this booking.');
  }

  if (['cancelled', 'rejected', 'completed'].includes(booking.bookingStatus)) {
    throw new ApiError(400, `Cannot cancel a booking that is already ${booking.bookingStatus}.`);
  }

  booking.bookingStatus = 'cancelled';
  booking.cancellationReason = req.body.reason || 'Requested by customer';
  await booking.save();

  await TourPackage.findByIdAndUpdate(booking.package, {
    $inc: { availableSeats: booking.adults + booking.children },
  });

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || booking.customerName,
    action: 'CANCEL_BOOKING',
    entityType: 'Booking',
    entityId: String(booking._id),
    details: `Cancelled ${booking.bookingRef}: ${booking.cancellationReason}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Booking cancelled successfully.', booking);
});

export const downloadBookingConfirmation = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);
  const isOwner =
    req.user &&
    (String(booking.user) === req.user.id || booking.customerEmail === req.user.email);

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'You are not authorized to download this confirmation.');
  }

  const [pkg, settings] = await Promise.all([
    TourPackage.findById(booking.package),
    WebsiteSettings.findOne(),
  ]);

  if (!pkg) {
    throw new ApiError(404, 'Associated tour package not found.');
  }

  const pdfBuffer = await generateBookingConfirmationPdf(booking, pkg, settings);
  booking.confirmationPdfGeneratedAt = new Date();
  await booking.save();

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Booking-${booking.bookingRef}.pdf"`
  );
  res.send(pdfBuffer);
});

export const exportBookingsCsv = asyncHandler(async (req: AuthRequest, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const filter: Record<string, unknown> = {};
  if (status) filter.bookingStatus = status;

  const bookings = await Booking.find(filter)
    .populate('package', 'title')
    .sort({ createdAt: -1 })
    .lean();

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '');
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const headers = [
    'Booking Ref',
    'Customer Name',
    'Email',
    'Phone',
    'Package',
    'Travel Date',
    'Adults',
    'Children',
    'Rooms',
    'Total Amount',
    'Amount Paid',
    'Booking Status',
    'Payment Status',
    'Created At',
  ];

  const rows = bookings.map((b) => [
    b.bookingRef,
    b.customerName,
    b.customerEmail,
    b.customerPhone,
    (b.package as { title?: string } | null)?.title || 'N/A',
    new Date(b.travelDate).toISOString().split('T')[0],
    b.adults,
    b.children,
    b.rooms,
    b.totalAmount.toFixed(2),
    b.amountPaid.toFixed(2),
    b.bookingStatus,
    b.paymentStatus,
    new Date(b.createdAt).toISOString(),
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bookings-report.csv"');
  res.send(csvContent);
});
