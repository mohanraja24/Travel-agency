export type UserRole = 'super_admin' | 'admin' | 'travel_manager' | 'customer';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  preferences?: {
    travelStyle?: string;
    dietaryNotes?: string;
    newsletterSubscribed?: boolean;
  };
  bookingsCount?: number;
  totalSpent?: number;
  lastLogin?: string;
  createdAt?: string;
}

export interface Destination {
  _id: string;
  name: string;
  slug: string;
  country: string;
  continent: string;
  region: string;
  category: string;
  tagline: string;
  overview: string;
  coverImage: string;
  gallery: string[];
  bestTimeToVisit: string;
  popularAttractions: string[];
  activities: string[];
  travelInfo?: {
    currency?: string;
    language?: string;
    visaInfo?: string;
    climate?: string;
    airport?: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  isFeatured: boolean;
  isPopular: boolean;
  isPublished: boolean;
  packageCount?: number;
  startingPrice?: number | null;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string[];
  accommodation?: string;
}

export interface TourPackage {
  _id: string;
  title: string;
  slug: string;
  destination: Destination;
  category: string;
  durationDays: number;
  durationNights: number;
  pricePerPerson: number;
  discountPercentage: number;
  offerTag?: string;
  availableSeats: number;
  maxGroupSize: number;
  departureDates: string[];
  coverImage: string;
  gallery: string[];
  overview: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  accommodationInfo: string;
  transportDetails: string;
  inclusions: string[];
  exclusions: string[];
  importantInfo: string[];
  ratingAverage: number;
  reviewCount: number;
  bookingsCount: number;
  isFeatured: boolean;
  isSpecialOffer: boolean;
  isDomestic: boolean;
  isPublished: boolean;
}

export interface Booking {
  _id: string;
  bookingRef: string;
  user?: string | User;
  package: TourPackage;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  travelDate: string;
  adults: number;
  children: number;
  rooms: number;
  pickupLocation?: string;
  specialRequirements?: string;
  pricePerAdult: number;
  pricePerChild: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  paymentOption: 'full' | 'advance' | 'pay_later';
  bookingStatus: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded';
  cancellationReason?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface PaymentRecord {
  _id: string;
  booking: Booking;
  gateway: 'razorpay' | 'stripe' | 'manual';
  gatewayPaymentId?: string;
  amount: number;
  currency: string;
  paymentType: 'advance' | 'full';
  status: 'created' | 'pending' | 'captured' | 'failed' | 'refunded';
  paidAt?: string;
  createdAt: string;
}

export interface ReviewItem {
  _id: string;
  package: string | { _id: string; title: string; slug: string };
  user: { _id: string; name: string; avatar?: string; email?: string };
  rating: number;
  title: string;
  comment: string;
  travelDate?: string;
  status: 'pending' | 'approved' | 'rejected';
  isFeatured: boolean;
  createdAt: string;
}

export interface InquiryItem {
  _id: string;
  type: 'contact' | 'custom_trip' | 'newsletter';
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
  preferredDestination?: string;
  travelStartDate?: string;
  travelEndDate?: string;
  travelers?: number;
  budgetRange?: string;
  travelPreferences?: string[];
  accommodationPreference?: string;
  transportationPreference?: string;
  specialRequirements?: string;
  status: 'new' | 'in_progress' | 'quoted' | 'resolved' | 'closed';
  assignedTo?: { _id: string; name: string; email: string };
  internalNotes: Array<{ authorName: string; note: string; createdAt: string }>;
  createdAt: string;
}

export interface GalleryItem {
  _id: string;
  title: string;
  caption?: string;
  imageUrl: string;
  category: string;
  destination?: { _id: string; name: string; slug: string; country: string };
  isFeatured: boolean;
  order: number;
}

export interface TestimonialItem {
  _id: string;
  customerName: string;
  customerLocation: string;
  avatar?: string;
  tripName: string;
  rating: number;
  quote: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'inquiry' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface WebsiteSettings {
  companyName: string;
  tagline: string;
  logoUrl?: string;
  email: string;
  phone: string;
  whatsapp?: string;
  officeAddress: string;
  businessHours: string;
  coordinates: { lat: number; lng: number };
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
  heroBanners: Array<{
    title: string;
    subtitle: string;
    imageUrl: string;
    ctaText: string;
    ctaLink: string;
  }>;
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage?: string;
  };
  footerContent: string;
  currency: string;
  taxPercentage: number;
  advancePaymentPercentage: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
