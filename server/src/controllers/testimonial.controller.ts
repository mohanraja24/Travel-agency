import { Request, Response } from 'express';
import { Testimonial } from '../models/Testimonial';
import { ADMIN_ROLES, AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getTestimonials = asyncHandler(async (req: AuthRequest, res: Response) => {
  const includeAll =
    req.query.includeAll === 'true' && req.user && ADMIN_ROLES.includes(req.user.role);
  const filter = includeAll ? {} : { isPublished: true };
  const testimonials = await Testimonial.find(filter)
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();
  sendSuccess(res, 200, 'Testimonials retrieved.', testimonials);
});

export const createTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const item = await Testimonial.create(req.body);
  sendSuccess(res, 201, 'Testimonial created.', item);
});

export const updateTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const item = await Testimonial.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!item) {
    throw new ApiError(404, 'Testimonial not found.');
  }
  sendSuccess(res, 200, 'Testimonial updated.', item);
});

export const deleteTestimonial = asyncHandler(async (req: Request, res: Response) => {
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Testimonial not found.');
  }
  sendSuccess(res, 200, 'Testimonial deleted.');
});
