import { ActivityLog } from '../models/ActivityLog';
import { Notification } from '../models/Notification';
import { Types } from 'mongoose';

interface LogActivityInput {
  actor?: string | Types.ObjectId;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
}

export const logActivity = async (input: LogActivityInput): Promise<void> => {
  try {
    await ActivityLog.create({
      actor: input.actor || undefined,
      actorName: input.actorName,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      details: input.details,
      ipAddress: input.ipAddress,
    });
  } catch (err) {
    console.error('Failed to record activity log:', err);
  }
};

interface NotifyUserInput {
  userId: string | Types.ObjectId;
  title: string;
  message: string;
  type?: 'booking' | 'payment' | 'inquiry' | 'system';
  link?: string;
}

export const notifyUser = async (input: NotifyUserInput): Promise<void> => {
  try {
    await Notification.create({
      user: input.userId,
      title: input.title,
      message: input.message,
      type: input.type || 'system',
      link: input.link,
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
};
