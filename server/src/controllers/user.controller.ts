import { Response } from 'express';
import { Booking } from '../models/Booking';
import { User } from '../models/User';
import { logActivity } from '../services/audit.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeRegex } from '../utils/slugify';

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const role = typeof req.query.role === 'string' ? req.query.role.trim() : '';
  const status = typeof req.query.isActive === 'string' ? req.query.isActive : '';

  const filter: Record<string, unknown> = {};
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  if (role) filter.role = role;
  if (status === 'true' || status === 'false') {
    filter.isActive = status === 'true';
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const bookingCounts = await Booking.aggregate([
    { $match: { user: { $in: userIds } } },
    { $group: { _id: '$user', count: { $sum: 1 }, totalSpent: { $sum: '$amountPaid' } } },
  ]);
  const countMap = new Map(bookingCounts.map((b) => [String(b._id), b]));

  const enriched = users.map((u) => {
    const stats = countMap.get(String(u._id));
    return {
      ...u,
      bookingsCount: stats?.count || 0,
      totalSpent: stats?.totalSpent || 0,
    };
  });

  sendSuccess(res, 200, 'Users retrieved.', enriched, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

export const getUserById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const bookings = await Booking.find({
    $or: [{ user: user._id }, { customerEmail: user.email }],
  })
    .populate('package', 'title slug coverImage durationDays pricePerPerson')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'User profile retrieved.', { user, bookings });
});

export const updateUserByAdmin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, phone, role, isActive, address } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) {
    throw new ApiError(404, 'User not found.');
  }

  // Only super_admin can elevate or modify super_admin roles
  if (role && role !== target.role) {
    if (req.user?.role !== 'super_admin' && (role === 'super_admin' || target.role === 'super_admin')) {
      throw new ApiError(403, 'Only a Super Admin can modify Super Admin roles.');
    }
    target.role = role;
  }

  if (typeof name === 'string') target.name = name;
  if (typeof phone === 'string') target.phone = phone;
  if (typeof isActive === 'boolean') {
    if (String(target._id) === req.user?.id && !isActive) {
      throw new ApiError(400, 'You cannot deactivate your own active session account.');
    }
    target.isActive = isActive;
  }
  if (address) target.address = address;

  await target.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_USER',
    entityType: 'User',
    entityId: String(target._id),
    details: `Updated user ${target.email} (active=${target.isActive}, role=${target.role})`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'User updated successfully.', target);
});
