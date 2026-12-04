import { Response } from 'express';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getMyNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const notifications = await Notification.find({ user: req.user?.id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  const unreadCount = await Notification.countDocuments({
    user: req.user?.id,
    isRead: false,
  });

  sendSuccess(res, 200, 'Notifications retrieved.', { notifications, unreadCount });
});

export const markNotificationRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user?.id },
    { isRead: true },
    { new: true }
  );
  if (!notif) {
    throw new ApiError(404, 'Notification not found.');
  }
  sendSuccess(res, 200, 'Notification marked as read.', notif);
});

export const markAllNotificationsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  await Notification.updateMany({ user: req.user?.id, isRead: false }, { isRead: true });
  sendSuccess(res, 200, 'All notifications marked as read.');
});
