import { Response } from 'express';
import { Destination } from '../models/Destination';
import { Review } from '../models/Review';
import { TourPackage } from '../models/TourPackage';
import { logActivity } from '../services/audit.service';
import { ADMIN_ROLES, AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeRegex, slugify } from '../utils/slugify';

export const getPackages = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const destinationParam =
    typeof req.query.destination === 'string' ? req.query.destination.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const minDays = req.query.minDays ? Number(req.query.minDays) : undefined;
  const maxDays = req.query.maxDays ? Number(req.query.maxDays) : undefined;
  const departureMonth =
    typeof req.query.departureDate === 'string' ? req.query.departureDate.trim() : '';
  const sortParam = typeof req.query.sort === 'string' ? req.query.sort : 'popular';
  const includeUnpublished =
    req.query.includeUnpublished === 'true' && req.user && ADMIN_ROLES.includes(req.user.role);

  const filter: Record<string, unknown> = {};
  if (!includeUnpublished) filter.isPublished = true;
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.specialOffer === 'true') filter.isSpecialOffer = true;
  if (req.query.domestic === 'true') filter.isDomestic = true;
  if (req.query.domestic === 'false') filter.isDomestic = false;
  if (category) filter.category = category;

  if (destinationParam) {
    if (destinationParam.match(/^[0-9a-fA-F]{24}$/)) {
      filter.destination = destinationParam;
    } else {
      const matchedDest = await Destination.find({
        $or: [
          { slug: destinationParam.toLowerCase() },
          { name: new RegExp(escapeRegex(destinationParam), 'i') },
          { country: new RegExp(escapeRegex(destinationParam), 'i') },
        ],
      }).select('_id');
      filter.destination = { $in: matchedDest.map((d) => d._id) };
    }
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    const matchedDests = await Destination.find({
      $or: [{ name: regex }, { country: regex }],
    }).select('_id');
    filter.$or = [
      { title: regex },
      { overview: regex },
      { category: regex },
      { destination: { $in: matchedDests.map((d) => d._id) } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceQuery: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceQuery.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceQuery.$lte = maxPrice;
    filter.pricePerPerson = priceQuery;
  }

  if (minDays !== undefined || maxDays !== undefined) {
    const daysQuery: Record<string, number> = {};
    if (minDays !== undefined && !Number.isNaN(minDays)) daysQuery.$gte = minDays;
    if (maxDays !== undefined && !Number.isNaN(maxDays)) daysQuery.$lte = maxDays;
    filter.durationDays = daysQuery;
  }

  if (departureMonth) {
    const parsedDate = new Date(departureMonth);
    if (!Number.isNaN(parsedDate.getTime())) {
      const endOfRange = new Date(parsedDate);
      endOfRange.setDate(endOfRange.getDate() + 31);
      filter.departureDates = { $elemMatch: { $gte: parsedDate, $lte: endOfRange } };
    }
  }

  let sortOption: Record<string, 1 | -1> = { isFeatured: -1, bookingsCount: -1, createdAt: -1 };
  if (sortParam === 'price_asc') sortOption = { pricePerPerson: 1 };
  else if (sortParam === 'price_desc') sortOption = { pricePerPerson: -1 };
  else if (sortParam === 'rating') sortOption = { ratingAverage: -1, reviewCount: -1 };
  else if (sortParam === 'newest') sortOption = { createdAt: -1 };
  else if (sortParam === 'duration_asc') sortOption = { durationDays: 1 };

  const [packages, total] = await Promise.all([
    TourPackage.find(filter)
      .populate('destination', 'name slug country continent region category coordinates')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    TourPackage.countDocuments(filter),
  ]);

  sendSuccess(res, 200, 'Tour packages retrieved.', packages, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

export const getPackageBySlug = asyncHandler(async (req: AuthRequest, res: Response) => {
  const slug = String(req.params.slug || '');
  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);
  const query: Record<string, unknown> = slug.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: slug }
    : { slug: slug.toLowerCase() };

  if (!isAdmin) query.isPublished = true;

  const tourPackage = await TourPackage.findOne(query)
    .populate('destination', 'name slug country continent region category coordinates travelInfo')
    .lean();

  if (!tourPackage) {
    throw new ApiError(404, 'Tour package not found.');
  }

  const [reviews, relatedPackages] = await Promise.all([
    Review.find({ package: tourPackage._id, status: 'approved' })
      .populate('user', 'name avatar')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(12)
      .lean(),
    TourPackage.find({
      _id: { $ne: tourPackage._id },
      isPublished: true,
      $or: [{ destination: tourPackage.destination._id }, { category: tourPackage.category }],
    })
      .populate('destination', 'name slug country')
      .limit(3)
      .lean(),
  ]);

  sendSuccess(res, 200, 'Tour package details retrieved.', {
    package: tourPackage,
    reviews,
    relatedPackages,
  });
});

export const createPackage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const dest = await Destination.findById(req.body.destination);
  if (!dest) {
    throw new ApiError(404, 'Selected destination does not exist.');
  }

  const baseSlug = slugify(req.body.slug || req.body.title);
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (await TourPackage.exists({ slug: uniqueSlug })) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const pkg = await TourPackage.create({
    ...req.body,
    slug: uniqueSlug,
  });

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'CREATE_PACKAGE',
    entityType: 'TourPackage',
    entityId: String(pkg._id),
    details: `Created package: ${pkg.title}`,
    ipAddress: req.ip,
  });

  const populated = await pkg.populate('destination', 'name slug country');
  sendSuccess(res, 201, 'Tour package created successfully.', populated);
});

export const updatePackage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const pkg = await TourPackage.findById(req.params.id);
  if (!pkg) {
    throw new ApiError(404, 'Tour package not found.');
  }

  if (req.body.destination) {
    const destExists = await Destination.exists({ _id: req.body.destination });
    if (!destExists) {
      throw new ApiError(404, 'Selected destination does not exist.');
    }
  }

  if (req.body.slug && req.body.slug !== pkg.slug) {
    const candidate = slugify(req.body.slug);
    const conflict = await TourPackage.exists({ slug: candidate, _id: { $ne: pkg._id } });
    if (conflict) {
      throw new ApiError(409, 'Another tour package already uses this slug.');
    }
    req.body.slug = candidate;
  }

  Object.assign(pkg, req.body);
  await pkg.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_PACKAGE',
    entityType: 'TourPackage',
    entityId: String(pkg._id),
    details: `Updated package: ${pkg.title}`,
    ipAddress: req.ip,
  });

  const populated = await pkg.populate('destination', 'name slug country');
  sendSuccess(res, 200, 'Tour package updated successfully.', populated);
});

export const togglePackagePublish = asyncHandler(async (req: AuthRequest, res: Response) => {
  const pkg = await TourPackage.findById(req.params.id);
  if (!pkg) {
    throw new ApiError(404, 'Tour package not found.');
  }
  pkg.isPublished = !pkg.isPublished;
  await pkg.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: pkg.isPublished ? 'PUBLISH_PACKAGE' : 'UNPUBLISH_PACKAGE',
    entityType: 'TourPackage',
    entityId: String(pkg._id),
    details: `${pkg.title} isPublished=${pkg.isPublished}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, `Package ${pkg.isPublished ? 'published' : 'unpublished'}.`, pkg);
});

export const deletePackage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const pkg = await TourPackage.findByIdAndDelete(req.params.id);
  if (!pkg) {
    throw new ApiError(404, 'Tour package not found.');
  }

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'DELETE_PACKAGE',
    entityType: 'TourPackage',
    entityId: String(pkg._id),
    details: `Deleted package: ${pkg.title}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Tour package deleted successfully.');
});
