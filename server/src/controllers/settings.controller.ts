import { Request, Response } from 'express';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logActivity } from '../services/audit.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getWebsiteSettings = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create({});
  }
  sendSuccess(res, 200, 'Website settings retrieved.', settings);
});

export const updateWebsiteSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
  let settings = await WebsiteSettings.findOne();
  if (!settings) {
    settings = await WebsiteSettings.create(req.body);
  } else {
    Object.assign(settings, req.body);
    await settings.save();
  }

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_SETTINGS',
    entityType: 'WebsiteSettings',
    entityId: String(settings._id),
    details: 'Updated website settings',
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Website settings updated successfully.', settings);
});
