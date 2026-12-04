import { Request, Response } from 'express';
import { Review } from '../models/Review';
import { TourPackage } from '../models/TourPackage';
import { logActivity } from '../services/audit.service';
import { AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const recalculatePackageRating = async (packageId: string) => {
  const approved = await Review.find({ package: packageId, status: 'approved' }).select('rating');
  const reviewCount = approved.length;
  const ratingAverage =
    reviewCount > 0
      ? Math.round((approved.reduce((acc, r) => acc + r.rating, 0) / reviewCount) * 10) / 10
      : 0;

  await TourPackage.findByIdAndUpdate(packageId, { ratingAverage, reviewCount });
};

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { packageId, rating, title, comment, travelDate } = req.body;

  const pkgExists = await TourPackage.exists({ _id: packageId });
  if (!pkgExists) {
    throw new ApiError(404, 'Tour package not found.');
  }

  const existing = await Review.findOne({ package: packageId, user: req.user?.id });
  if (existing) {
    throw new ApiError(409, 'You have already submitted a review for this package.');
  }

  const review = await Review.create({
    package: packageId,
    user: req.user?.id,
    rating,
    title,
    comment,
    travelDate: travelDate ? new Date(travelDate) : undefined,
    status: 'pending',
  });

  sendSuccess(
    res,
    201,
    'Thank you! Your review has been submitted and is awaiting moderation.',
    review
  );
});

export const getPackageReviews = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await Review.find({
    package: req.params.packageId,
    status: 'approved',
  })
    .populate('user', 'name avatar')
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'Approved reviews retrieved.', reviews);
});

export const getAllReviewsAdmin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const reviews = await Review.find(filter)
    .populate('user', 'name email avatar')
    .populate('package', 'title slug')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, 200, 'Reviews retrieved.', reviews);
});

export const moderateReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, isFeatured } = req.body;
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    review.status = status;
  }
  if (typeof isFeatured === 'boolean') {
    review.isFeatured = isFeatured;
  }
  await review.save();
  await recalculatePackageRating(String(review.package));

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'MODERATE_REVIEW',
    entityType: 'Review',
    entityId: String(review._id),
    details: `Review status=${review.status}, featured=${review.isFeatured}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Review updated successfully.', review);
});

export const deleteReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }
  await recalculatePackageRating(String(review.package));
  sendSuccess(res, 200, 'Review deleted.');
});
