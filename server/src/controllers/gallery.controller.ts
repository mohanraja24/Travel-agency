import { Request, Response } from 'express';
import { Gallery } from '../models/Gallery';
import { logActivity } from '../services/audit.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getGallery = asyncHandler(async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const featured = req.query.featured;

  const filter: Record<string, unknown> = {};
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.isFeatured = true;

  const items = await Gallery.find(filter)
    .populate('destination', 'name slug country')
    .sort({ isFeatured: -1, order: 1, createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'Gallery items retrieved.', items);
});

export const createGalleryItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const item = await Gallery.create(req.body);
  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'CREATE_GALLERY_ITEM',
    entityType: 'Gallery',
    entityId: String(item._id),
    details: `Added photo: ${item.title}`,
    ipAddress: req.ip,
  });
  sendSuccess(res, 201, 'Gallery photo added.', item);
});

export const updateGalleryItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const item = await Gallery.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!item) {
    throw new ApiError(404, 'Gallery item not found.');
  }
  sendSuccess(res, 200, 'Gallery item updated.', item);
});

export const deleteGalleryItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Gallery item not found.');
  }
  sendSuccess(res, 200, 'Gallery item deleted.');
});
