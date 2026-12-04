import { Request, Response } from 'express';
import { Destination } from '../models/Destination';
import { TourPackage } from '../models/TourPackage';
import { logActivity } from '../services/audit.service';
import { ADMIN_ROLES, AuthRequest } from '../types';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { escapeRegex, slugify } from '../utils/slugify';

export const getDestinations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
  const continent = typeof req.query.continent === 'string' ? req.query.continent.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const featured = req.query.featured;
  const popular = req.query.popular;
  const includeUnpublished =
    req.query.includeUnpublished === 'true' && req.user && ADMIN_ROLES.includes(req.user.role);

  const filter: Record<string, unknown> = {};
  if (!includeUnpublished) {
    filter.isPublished = true;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { country: regex }, { region: regex }, { tagline: regex }];
  }
  if (country) filter.country = new RegExp(`^${escapeRegex(country)}$`, 'i');
  if (continent) filter.continent = new RegExp(`^${escapeRegex(continent)}$`, 'i');
  if (category) filter.category = category;
  if (featured === 'true') filter.isFeatured = true;
  if (popular === 'true') filter.isPopular = true;

  const [destinations, total] = await Promise.all([
    Destination.find(filter)
      .sort({ isFeatured: -1, isPopular: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Destination.countDocuments(filter),
  ]);

  const destIds = destinations.map((d) => d._id);
  const pkgCounts = await TourPackage.aggregate([
    { $match: { destination: { $in: destIds }, isPublished: true } },
    { $group: { _id: '$destination', count: { $sum: 1 }, minPrice: { $min: '$pricePerPerson' } } },
  ]);
  const pkgMap = new Map(pkgCounts.map((p) => [String(p._id), p]));

  const enriched = destinations.map((d) => {
    const stats = pkgMap.get(String(d._id));
    return {
      ...d,
      packageCount: stats?.count || 0,
      startingPrice: stats?.minPrice || null,
    };
  });

  sendSuccess(res, 200, 'Destinations retrieved.', enriched, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  });
});

export const getDestinationFilters = asyncHandler(async (_req: Request, res: Response) => {
  const [countries, continents, categories] = await Promise.all([
    Destination.distinct('country', { isPublished: true }),
    Destination.distinct('continent', { isPublished: true }),
    Destination.distinct('category', { isPublished: true }),
  ]);
  sendSuccess(res, 200, 'Destination filter options retrieved.', {
    countries: countries.sort(),
    continents: continents.sort(),
    categories: categories.sort(),
  });
});

export const getDestinationBySlug = asyncHandler(async (req: AuthRequest, res: Response) => {
  const slug = String(req.params.slug || '');
  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);
  const query: Record<string, unknown> = slug.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: slug }
    : { slug: slug.toLowerCase() };

  if (!isAdmin) {
    query.isPublished = true;
  }

  const destination = await Destination.findOne(query).lean();
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  const [packages, relatedDestinations] = await Promise.all([
    TourPackage.find({ destination: destination._id, isPublished: true })
      .sort({ isFeatured: -1, pricePerPerson: 1 })
      .lean(),
    Destination.find({
      _id: { $ne: destination._id },
      isPublished: true,
      $or: [{ continent: destination.continent }, { category: destination.category }],
    })
      .limit(3)
      .lean(),
  ]);

  sendSuccess(res, 200, 'Destination details retrieved.', {
    destination,
    packages,
    relatedDestinations,
  });
});

export const createDestination = asyncHandler(async (req: AuthRequest, res: Response) => {
  const baseSlug = slugify(req.body.slug || req.body.name);
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (await Destination.exists({ slug: uniqueSlug })) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const destination = await Destination.create({
    ...req.body,
    slug: uniqueSlug,
  });

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'CREATE_DESTINATION',
    entityType: 'Destination',
    entityId: String(destination._id),
    details: `Created destination: ${destination.name}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 201, 'Destination created successfully.', destination);
});

export const updateDestination = asyncHandler(async (req: AuthRequest, res: Response) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  if (req.body.slug && req.body.slug !== destination.slug) {
    const candidate = slugify(req.body.slug);
    const conflict = await Destination.exists({ slug: candidate, _id: { $ne: destination._id } });
    if (conflict) {
      throw new ApiError(409, 'Another destination already uses this slug.');
    }
    req.body.slug = candidate;
  }

  Object.assign(destination, req.body);
  await destination.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'UPDATE_DESTINATION',
    entityType: 'Destination',
    entityId: String(destination._id),
    details: `Updated destination: ${destination.name}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Destination updated successfully.', destination);
});

export const toggleDestinationPublish = asyncHandler(async (req: AuthRequest, res: Response) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }
  destination.isPublished = !destination.isPublished;
  await destination.save();

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: destination.isPublished ? 'PUBLISH_DESTINATION' : 'UNPUBLISH_DESTINATION',
    entityType: 'Destination',
    entityId: String(destination._id),
    details: `${destination.name} isPublished=${destination.isPublished}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, `Destination ${destination.isPublished ? 'published' : 'unpublished'}.`, destination);
});

export const deleteDestination = asyncHandler(async (req: AuthRequest, res: Response) => {
  const linkedPackages = await TourPackage.countDocuments({ destination: req.params.id });
  if (linkedPackages > 0) {
    throw new ApiError(
      400,
      `Cannot delete destination because ${linkedPackages} tour package(s) are linked to it. Reassign or delete those packages first.`
    );
  }

  const destination = await Destination.findByIdAndDelete(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  await logActivity({
    actor: req.user?.id,
    actorName: req.user?.name || 'Admin',
    action: 'DELETE_DESTINATION',
    entityType: 'Destination',
    entityId: String(destination._id),
    details: `Deleted destination: ${destination.name}`,
    ipAddress: req.ip,
  });

  sendSuccess(res, 200, 'Destination deleted successfully.');
});
