import { z } from 'zod';

export const destinationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().optional(),
  country: z.string().trim().min(2).max(80),
  continent: z.string().trim().min(2).max(60),
  region: z.string().trim().min(2).max(100),
  category: z.enum([
    'Beach Destinations',
    'Hill Stations',
    'Adventure Destinations',
    'Cultural Destinations',
    'Wildlife Tourism',
    'Honeymoon Destinations',
    'Family Destinations',
    'Luxury Destinations',
  ]),
  tagline: z.string().trim().min(5).max(220),
  overview: z.string().trim().min(20),
  coverImage: z.string().trim().min(1, 'Cover image is required'),
  gallery: z.array(z.string().trim()).optional().default([]),
  bestTimeToVisit: z.string().trim().min(2),
  popularAttractions: z.array(z.string().trim()).optional().default([]),
  activities: z.array(z.string().trim()).optional().default([]),
  travelInfo: z
    .object({
      currency: z.string().trim().optional(),
      language: z.string().trim().optional(),
      visaInfo: z.string().trim().optional(),
      climate: z.string().trim().optional(),
      airport: z.string().trim().optional(),
    })
    .optional(),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  isFeatured: z.boolean().optional().default(false),
  isPopular: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
});

export const packageSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().optional(),
  destination: z.string().trim().min(1, 'Destination is required'),
  category: z.enum([
    'Domestic Tours',
    'International Tours',
    'Family Tours',
    'Honeymoon Packages',
    'Adventure Tours',
    'Group Tours',
    'Luxury Tours',
    'Weekend Getaways',
    'Customized Tours',
  ]),
  durationDays: z.coerce.number().int().min(1).max(90),
  durationNights: z.coerce.number().int().min(0).max(90),
  pricePerPerson: z.coerce.number().min(0),
  discountPercentage: z.coerce.number().min(0).max(90).optional().default(0),
  offerTag: z.string().trim().optional(),
  availableSeats: z.coerce.number().int().min(0).default(20),
  maxGroupSize: z.coerce.number().int().min(1).default(20),
  departureDates: z.array(z.string()).optional().default([]),
  coverImage: z.string().trim().min(1, 'Cover image is required'),
  gallery: z.array(z.string().trim()).optional().default([]),
  overview: z.string().trim().min(20),
  highlights: z.array(z.string().trim()).optional().default([]),
  itinerary: z
    .array(
      z.object({
        day: z.coerce.number().int().min(1),
        title: z.string().trim().min(2),
        description: z.string().trim().min(5),
        meals: z.array(z.string()).optional().default([]),
        accommodation: z.string().trim().optional(),
      })
    )
    .optional()
    .default([]),
  accommodationInfo: z.string().trim().min(3),
  transportDetails: z.string().trim().min(3),
  inclusions: z.array(z.string().trim()).optional().default([]),
  exclusions: z.array(z.string().trim()).optional().default([]),
  importantInfo: z.array(z.string().trim()).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isSpecialOffer: z.boolean().optional().default(false),
  isDomestic: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
});

export const createBookingSchema = z.object({
  packageId: z.string().trim().min(1, 'Package is required'),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email('Valid email is required').toLowerCase(),
  customerPhone: z.string().trim().min(6, 'Phone number is required').max(25),
  travelDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Valid travel date is required'),
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(30).default(0),
  rooms: z.coerce.number().int().min(1).max(25).default(1),
  pickupLocation: z.string().trim().max(200).optional(),
  specialRequirements: z.string().trim().max(1000).optional(),
  paymentOption: z.enum(['full', 'advance', 'pay_later']).default('pay_later'),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
});

export const customTripSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(6).max(25),
  preferredDestination: z.string().trim().min(2).max(160),
  travelStartDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Valid start date required'),
  travelEndDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Valid end date required'),
  travelers: z.coerce.number().int().min(1).max(100),
  budgetRange: z.string().trim().min(2).max(100),
  travelPreferences: z.array(z.string().trim()).optional().default([]),
  accommodationPreference: z.string().trim().min(2).max(120),
  transportationPreference: z.string().trim().min(2).max(120),
  specialRequirements: z.string().trim().max(2000).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  name: z.string().trim().max(100).optional(),
});

export const reviewSchema = z.object({
  packageId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(140),
  comment: z.string().trim().min(10).max(1500),
  travelDate: z.string().optional(),
});
