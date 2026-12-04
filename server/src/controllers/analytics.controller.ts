import { Response } from 'express';
import { ActivityLog } from '../models/ActivityLog';
import { Booking } from '../models/Booking';
import { Destination } from '../models/Destination';
import { Inquiry } from '../models/Inquiry';
import { Payment } from '../models/Payment';
import { TourPackage } from '../models/TourPackage';
import { User } from '../models/User';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getDashboardAnalytics = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    upcomingTrips,
    totalCustomers,
    totalPackages,
    totalDestinations,
    revenueAgg,
    monthlyBookingAgg,
    popularPackages,
    popularDestinations,
    recentBookings,
    recentInquiries,
    recentActivities,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ bookingStatus: 'pending' }),
    Booking.countDocuments({ bookingStatus: 'confirmed' }),
    Booking.countDocuments({ bookingStatus: { $in: ['cancelled', 'rejected'] } }),
    Booking.countDocuments({
      bookingStatus: { $in: ['pending', 'confirmed'] },
      travelDate: { $gte: now },
    }),
    User.countDocuments({ role: 'customer' }),
    TourPackage.countDocuments(),
    Destination.countDocuments(),
    Payment.aggregate([
      { $match: { status: 'captured' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          bookings: { $sum: 1 },
          bookingValue: { $sum: '$totalAmount' },
          collectedRevenue: { $sum: '$amountPaid' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    TourPackage.find({ isPublished: true })
      .populate('destination', 'name country')
      .sort({ bookingsCount: -1, ratingAverage: -1 })
      .limit(5)
      .select('title slug pricePerPerson bookingsCount ratingAverage coverImage destination')
      .lean(),
    Booking.aggregate([
      {
        $lookup: {
          from: 'tourpackages',
          localField: 'package',
          foreignField: '_id',
          as: 'pkg',
        },
      },
      { $unwind: '$pkg' },
      {
        $lookup: {
          from: 'destinations',
          localField: 'pkg.destination',
          foreignField: '_id',
          as: 'dest',
        },
      },
      { $unwind: '$dest' },
      {
        $group: {
          _id: '$dest._id',
          name: { $first: '$dest.name' },
          country: { $first: '$dest.country' },
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
    ]),
    Booking.find()
      .populate('package', 'title slug')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Inquiry.find({ type: { $in: ['contact', 'custom_trip'] } })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyStats = monthlyBookingAgg.map((m) => ({
    label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    bookings: m.bookings,
    bookingValue: Math.round(m.bookingValue),
    collectedRevenue: Math.round(m.collectedRevenue),
  }));

  const bookingValueFallback = await Booking.aggregate([
    { $match: { bookingStatus: { $in: ['confirmed', 'completed'] } } },
    { $group: { _id: null, total: { $sum: '$amountPaid' } } },
  ]);

  const capturedTotal = revenueAgg[0]?.totalRevenue || 0;
  const totalRevenue = capturedTotal > 0 ? capturedTotal : bookingValueFallback[0]?.total || 0;

  sendSuccess(res, 200, 'Analytics retrieved.', {
    overview: {
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      upcomingTrips,
      totalCustomers,
      totalPackages,
      totalDestinations,
      totalRevenue,
    },
    monthlyStats,
    popularPackages,
    popularDestinations,
    recentBookings,
    recentInquiries,
    recentActivities,
  });
});
