import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { ActivityLog } from '../models/ActivityLog';
import { Booking } from '../models/Booking';
import { Destination } from '../models/Destination';
import { Gallery } from '../models/Gallery';
import { Inquiry } from '../models/Inquiry';
import { Notification } from '../models/Notification';
import { Payment } from '../models/Payment';
import { Review } from '../models/Review';
import { Testimonial } from '../models/Testimonial';
import { TourPackage } from '../models/TourPackage';
import { User } from '../models/User';
import { WebsiteSettings } from '../models/WebsiteSettings';

const futureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d;
};

const pastDate = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
};

export const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing database collections...');
  await Promise.all([
    User.deleteMany({}),
    Destination.deleteMany({}),
    TourPackage.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
    Review.deleteMany({}),
    Inquiry.deleteMany({}),
    Gallery.deleteMany({}),
    Testimonial.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
    WebsiteSettings.deleteMany({}),
  ]);

  console.log('Seeding WebsiteSettings...');
  await WebsiteSettings.create({
    companyName: 'Aurelia Voyages',
    tagline: 'Discover the World. Create Memories That Last Forever.',
    email: 'concierge@aureliavoyages.com',
    phone: '98132 63928',
    whatsapp: '98132 63928',
    officeAddress: '450 Lexington Avenue, Suite 1800, New York, NY 10017',
    businessHours: 'Mon – Sat: 9:00 AM – 7:00 PM EST',
    coordinates: { lat: 40.7532, lng: -73.9746 },
    socialLinks: {
      instagram: 'https://instagram.com/aureliavoyages',
      facebook: 'https://facebook.com/aureliavoyages',
      twitter: 'https://x.com/aureliavoyages',
      linkedin: 'https://linkedin.com/company/aureliavoyages',
      youtube: 'https://youtube.com/@aureliavoyages',
    },
    heroBanners: [
      {
        title: 'Discover the World. Create Memories That Last Forever.',
        subtitle:
          'Explore breathtaking destinations, discover unforgettable experiences, and plan your perfect journey with our trusted travel experts.',
        imageUrl:
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=85',
        ctaText: 'Explore Destinations',
        ctaLink: '/destinations',
      },
    ],
    seo: {
      metaTitle: 'Aurelia Voyages — Luxury Curated Tours & Bespoke Travel Agency',
      metaDescription:
        'Explore breathtaking destinations, domestic & international tour packages, and custom itineraries crafted by seasoned travel experts.',
    },
    footerContent:
      'Crafting thoughtful, seamless, and deeply personal journeys across the globe since 2012.',
    currency: 'USD',
    taxPercentage: 5,
    advancePaymentPercentage: 30,
  });

  console.log('Seeding Users...');
  const [superAdmin, admin, manager, elena, marcus] = await User.create([
    {
      name: 'Victoria Sterling',
      email: 'superadmin@aureliavoyages.com',
      password: 'Password@123',
      phone: '+1 (212) 555-0101',
      role: 'super_admin',
      isActive: true,
    },
    {
      name: 'Julian Vance',
      email: 'admin@aureliavoyages.com',
      password: 'Password@123',
      phone: '+1 (212) 555-0102',
      role: 'admin',
      isActive: true,
    },
    {
      name: 'Sophia Alverez',
      email: 'manager@aureliavoyages.com',
      password: 'Password@123',
      phone: '+1 (212) 555-0103',
      role: 'travel_manager',
      isActive: true,
    },
    {
      name: 'Elena Rostova',
      email: 'elena@example.com',
      password: 'Password@123',
      phone: '+1 (415) 555-0148',
      role: 'customer',
      isActive: true,
      address: { city: 'San Francisco', state: 'CA', country: 'United States' },
      preferences: { travelStyle: 'Luxury & Cultural', newsletterSubscribed: true },
    },
    {
      name: 'Marcus Chen',
      email: 'marcus@example.com',
      password: 'Password@123',
      phone: '+1 (312) 555-0188',
      role: 'customer',
      isActive: true,
      address: { city: 'Chicago', state: 'IL', country: 'United States' },
      preferences: { travelStyle: 'Adventure & Wildlife', newsletterSubscribed: true },
    },
  ]);

  console.log('Seeding Destinations...');
  const destinations = await Destination.create([
    {
      name: 'Amalfi Coast',
      slug: 'amalfi-coast',
      country: 'Italy',
      continent: 'Europe',
      region: 'Campania',
      category: 'Luxury Destinations',
      tagline: 'Dramatic limestone cliffs, pastel fishing villages, and azure Tyrrhenian waters.',
      overview:
        'Stretching along the southern edge of Italy’s Sorrentine Peninsula, the Amalfi Coast is an iconic UNESCO World Heritage shoreline celebrated for terraced lemon groves, cliffside villas in Positano and Ravello, and sunlit Mediterranean yachting.',
      coverImage:
        'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'May to June & September to October',
      popularAttractions: ['Positano Cliffside', 'Villa Cimbrone in Ravello', 'Capri Blue Grotto', 'Path of the Gods'],
      activities: ['Private Boat Charter', 'Coastal Hiking', 'Limoncello Estate Tasting', 'Pompeii Guided Excursion'],
      travelInfo: {
        currency: 'Euro (EUR)',
        language: 'Italian & English',
        visaInfo: 'Schengen Area rules apply',
        climate: 'Warm Mediterranean summers, mild springs',
        airport: 'Naples International Airport (NAP)',
      },
      coordinates: { lat: 40.6333, lng: 14.6029 },
      isFeatured: true,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Kyoto & Nara',
      slug: 'kyoto-nara',
      country: 'Japan',
      continent: 'Asia',
      region: 'Kansai Region',
      category: 'Cultural Destinations',
      tagline: 'Ancient cedar shrines, tranquil Zen gardens, and timeless geisha heritage.',
      overview:
        'Japan’s cultural heartland blends over a thousand years of imperial heritage with refined modern hospitality. Wander through vermilion torii gates at dawn, partake in private tea ceremonies, and dine on seasonal kaiseki cuisine.',
      coverImage:
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'March to May (Sakura) & October to November (Autumn Foliage)',
      popularAttractions: ['Fushimi Inari Taisha', 'Arashiyama Bamboo Grove', 'Kinkaku-ji Golden Pavilion', 'Gion District'],
      activities: ['Private Tea Ceremony', 'Ryokan Onsen Stay', 'Guided Temple Meditation', 'Nishiki Culinary Walk'],
      travelInfo: {
        currency: 'Japanese Yen (JPY)',
        language: 'Japanese',
        visaInfo: 'Visa-free 90 days for US/EU/UK passports',
        climate: 'Four distinct seasons',
        airport: 'Kansai International Airport (KIX)',
      },
      coordinates: { lat: 35.0116, lng: 135.7681 },
      isFeatured: true,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Maldives Atolls',
      slug: 'maldives-atolls',
      country: 'Maldives',
      continent: 'Asia',
      region: 'Indian Ocean',
      category: 'Honeymoon Destinations',
      tagline: 'Overwater sanctuaries suspended above luminous turquoise lagoons and coral reefs.',
      overview:
        'Comprising over 1,000 coral islands scattered across the equator, the Maldives defines serene barefoot luxury. Experience private seaplane transfers, candlelit sandbank dining, and vibrant marine life right beneath your villa.',
      coverImage:
        'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'November to April (Dry Northeast Monsoon)',
      popularAttractions: ['Baa Atoll Biosphere Reserve', 'Ari Atoll Coral Gardens', 'Private Sandbanks'],
      activities: ['Manta Ray Snorkeling', 'Sunset Dolphin Cruise', 'Overwater Spa Rituals', 'Private Sandbank Dinner'],
      travelInfo: {
        currency: 'Maldivian Rufiyaa / USD accepted',
        language: 'Dhivehi & English',
        visaInfo: 'Free 30-day tourist visa on arrival',
        climate: 'Warm tropical year-round (28–31°C)',
        airport: 'Velana International Airport (MLE)',
      },
      coordinates: { lat: 3.2028, lng: 73.2207 },
      isFeatured: true,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Swiss Alps & Zermatt',
      slug: 'swiss-alps-zermatt',
      country: 'Switzerland',
      continent: 'Europe',
      region: 'Valais & Bernese Oberland',
      category: 'Hill Stations',
      tagline: 'Snow-dusted peaks, panoramic alpine rail journeys, and chalet serenity.',
      overview:
        'Home to the iconic Matterhorn and crystal-clear glacial lakes, the Swiss Alps offer unmatched mountain grandeur. Ride the Glacier Express in first-class comfort and unwind in boutique timber chalets.',
      coverImage:
        'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'June to September (Hiking) & December to March (Skiing)',
      popularAttractions: ['Matterhorn Glacier Paradise', 'Gornergrat Railway', 'Lake Lucerne', 'Jungfraujoch'],
      activities: ['Glacier Express Scenic Rail', 'Alpine Ridge Trekking', 'Thermal Mountain Spa', 'Swiss Chocolate Workshop'],
      travelInfo: {
        currency: 'Swiss Franc (CHF)',
        language: 'German, French, Italian, English',
        visaInfo: 'Schengen Area rules apply',
        climate: 'Crisp alpine seasons',
        airport: 'Zurich (ZRH) or Geneva (GVA)',
      },
      coordinates: { lat: 46.0207, lng: 7.7491 },
      isFeatured: true,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Serengeti & Ngorongoro',
      slug: 'serengeti-ngorongoro',
      country: 'Tanzania',
      continent: 'Africa',
      region: 'Northern Safari Circuit',
      category: 'Wildlife Tourism',
      tagline: 'Endless golden savannahs, the Great Migration, and luxury tented camps.',
      overview:
        'Witness nature’s grandest spectacle across the vast plains of the Serengeti and the emerald caldera of Ngorongoro Crater. Guided by master naturalists, stay in intimate canvas lodges beneath starlit African skies.',
      coverImage:
        'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'June to October (Dry Season) & January to March (Calving)',
      popularAttractions: ['Central Serengeti Plains', 'Ngorongoro Crater', 'Tarangire Baobab Valley'],
      activities: ['Sunrise Hot Air Balloon Safari', '4x4 Private Game Drives', 'Maasai Cultural Visit', 'Sundowner Bush Dining'],
      travelInfo: {
        currency: 'Tanzanian Shilling / USD',
        language: 'Swahili & English',
        visaInfo: 'e-Visa recommended prior to arrival',
        climate: 'Temperate savannah evenings, warm days',
        airport: 'Kilimanjaro International Airport (JRO)',
      },
      coordinates: { lat: -2.3333, lng: 34.8333 },
      isFeatured: false,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Maui & Wailea',
      slug: 'maui-wailea',
      country: 'United States',
      continent: 'North America',
      region: 'Hawaii (Domestic)',
      category: 'Beach Destinations',
      tagline: 'Golden volcanic coastlines, lush rainforest waterfalls, and tranquil Pacific sunsets.',
      overview:
        'Experience the finest domestic tropical escape on the Valley Isle. Drive the scenic Road to Hana, watch sunrise above Haleakala Crater, and relax along Wailea’s crescent beaches.',
      coverImage:
        'https://images.unsplash.com/photo-1542259009477-d625272157b7?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1505852679233-d9fd70aff56d?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'April to May & September to November',
      popularAttractions: ['Road to Hana', 'Haleakala National Park', 'Molokini Crater', 'Wailea Beach'],
      activities: ['Catamaran Snorkel Sail', 'Haleakala Sunrise Tour', 'Private Waterfall Hike', 'Oceanfront Luau'],
      travelInfo: {
        currency: 'US Dollar (USD)',
        language: 'English & Hawaiian',
        visaInfo: 'Domestic US travel',
        climate: 'Tropical trade winds (24–29°C)',
        airport: 'Kahului Airport (OGG)',
      },
      coordinates: { lat: 20.7984, lng: -156.3319 },
      isFeatured: true,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Aspen & Maroon Bells',
      slug: 'aspen-maroon-bells',
      country: 'United States',
      continent: 'North America',
      region: 'Colorado Rockies (Domestic)',
      category: 'Adventure Destinations',
      tagline: 'High-altitude alpine trails, golden aspen groves, and refined mountain lodges.',
      overview:
        'Nestled deep in the Elk Mountains of Colorado, Aspen pairs exhilarating wilderness exploration with world-class wellness retreats and farm-to-table mountain dining.',
      coverImage:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'June to October & December to March',
      popularAttractions: ['Maroon Bells Scenic Area', 'Independence Pass', 'Aspen Mountain Gondola'],
      activities: ['Guided Alpine Trekking', 'Fly Fishing in Roaring Fork', 'Scenic Gondola Ride', 'Stargazing Expedition'],
      travelInfo: {
        currency: 'US Dollar (USD)',
        language: 'English',
        visaInfo: 'Domestic US travel',
        climate: 'Crisp mountain air, abundant sunshine',
        airport: 'Aspen/Pitkin County Airport (ASE)',
      },
      coordinates: { lat: 39.1911, lng: -106.8175 },
      isFeatured: false,
      isPopular: true,
      isPublished: true,
    },
    {
      name: 'Sedona & Grand Canyon',
      slug: 'sedona-grand-canyon',
      country: 'United States',
      continent: 'North America',
      region: 'Arizona Southwest (Domestic)',
      category: 'Family Destinations',
      tagline: 'Red-rock monoliths, vast canyon horizons, and serene desert sanctuary resorts.',
      overview:
        'Discover the dramatic beauty of the American Southwest. From private helicopter vistas over the Grand Canyon to family-friendly canyon hikes and dark-sky stargazing in Sedona.',
      coverImage:
        'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=1600&q=85',
      gallery: [
        'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1200&q=80',
      ],
      bestTimeToVisit: 'March to May & September to November',
      popularAttractions: ['Grand Canyon South Rim', 'Cathedral Rock', 'Oak Creek Canyon', 'Antelope Canyon'],
      activities: ['Private Canyon Helicopter Flight', 'Sunset Jeep Tour', 'Astronomer-Led Stargazing', 'Red Rock Spa'],
      travelInfo: {
        currency: 'US Dollar (USD)',
        language: 'English',
        visaInfo: 'Domestic US travel',
        climate: 'Dry high-desert sunshine',
        airport: 'Phoenix Sky Harbor (PHX) / Flagstaff (FLG)',
      },
      coordinates: { lat: 34.8697, lng: -111.761 },
      isFeatured: false,
      isPopular: false,
      isPublished: true,
    },
  ]);

  const [amalfi, kyoto, maldives, swiss, serengeti, maui, aspen, sedona] = destinations;

  console.log('Seeding TourPackages...');
  const packages = await TourPackage.create([
    {
      title: 'Amalfi & Capri Cliffside Escape',
      slug: 'amalfi-capri-cliffside-escape',
      destination: amalfi._id,
      category: 'Luxury Tours',
      durationDays: 7,
      durationNights: 6,
      pricePerPerson: 3450,
      discountPercentage: 10,
      offerTag: 'Early Spring 10% Off',
      availableSeats: 14,
      maxGroupSize: 16,
      departureDates: [futureDate(25), futureDate(55), futureDate(90)],
      coverImage:
        'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85',
      gallery: amalfi.gallery,
      overview:
        'Immerse yourself in the timeless elegance of southern Italy with sea-view boutique suites in Positano, private Riva yacht charters to Capri, and Michelin-curated coastal gastronomy.',
      highlights: [
        'Private wooden Riva motorboat cruise around Capri & Faraglioni',
        'Guided Ravello villa gardens & private cliffside concert',
        'Sunset limoncello & organic olive oil tasting in Sorrento',
        'Chauffeur-driven Mercedes transfers from Naples',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Arrival in Naples & Transfer to Positano',
          description:
            'Private chauffeur welcome at Naples Airport and scenic coastal transfer to your cliffside sanctuary in Positano with welcome aperitivo.',
          meals: ['Welcome Dinner'],
          accommodation: 'Hotel Palazzo Murat (Sea-View Suite)',
        },
        {
          day: 2,
          title: 'Private Yacht Charter to Capri',
          description:
            'Board a private motorboat along the Sorrentine coastline, cruising past the Blue Grotto and anchoring beneath the Faraglioni stacks.',
          meals: ['Breakfast', 'Lunch Onboard'],
          accommodation: 'Hotel Palazzo Murat',
        },
        {
          day: 3,
          title: 'Ravello Gardens & Amalfi Maritime History',
          description:
            'Explore the hilltop sanctuaries of Villa Rufolo and Villa Cimbrone before strolling Amalfi’s historic cathedral square.',
          meals: ['Breakfast'],
          accommodation: 'Hotel Palazzo Murat',
        },
        {
          day: 4,
          title: 'Path of the Gods & Artisan Lemon Groves',
          description:
            'Morning guided panoramic hike above the sea followed by an intimate farm-to-table lunch nestled in terraced lemon orchards.',
          meals: ['Breakfast', 'Farm Lunch'],
          accommodation: 'Hotel Palazzo Murat',
        },
        {
          day: 5,
          title: 'Pompeii Private Archaeologist Tour',
          description:
            'Step back into antiquity with exclusive access to newly excavated villas led by a resident classical historian.',
          meals: ['Breakfast'],
          accommodation: 'Hotel Palazzo Murat',
        },
        {
          day: 6,
          title: 'Leisure by the Sea & Farewell Gastronomy',
          description:
            'Enjoy a relaxed morning at Arienzo Beach Club before a celebratory Michelin-starred farewell tasting menu.',
          meals: ['Breakfast', 'Farewell Dinner'],
          accommodation: 'Hotel Palazzo Murat',
        },
        {
          day: 7,
          title: 'Departure from Naples',
          description: 'Unhurried breakfast overlooking the bay followed by private airport transfer.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '6 nights in 5-star cliffside boutique hotels with daily breakfast',
      transportDetails: 'Private Mercedes V-Class chauffeur & private Capri motor yacht',
      inclusions: [
        '6 nights luxury sea-view accommodation',
        'Private airport & coastal transfers',
        'Full-day private Capri boat charter',
        'Daily breakfast & 3 curated dining experiences',
        '24/7 Aurelia Voyages local concierge',
      ],
      exclusions: ['International airfare', 'Personal travel insurance', 'City tourist taxes'],
      importantInfo: [
        'Passports must be valid for at least 6 months beyond travel dates.',
        'Comfortable walking shoes recommended for cobblestone lanes.',
      ],
      ratingAverage: 4.9,
      reviewCount: 2,
      bookingsCount: 28,
      isFeatured: true,
      isSpecialOffer: true,
      isDomestic: false,
      isPublished: true,
    },
    {
      title: 'Timeless Kyoto & Imperial Japan',
      slug: 'timeless-kyoto-imperial-japan',
      destination: kyoto._id,
      category: 'International Tours',
      durationDays: 8,
      durationNights: 7,
      pricePerPerson: 3890,
      discountPercentage: 0,
      availableSeats: 12,
      maxGroupSize: 14,
      departureDates: [futureDate(30), futureDate(65), futureDate(110)],
      coverImage:
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85',
      gallery: kyoto.gallery,
      overview:
        'An intimate cultural immersion through Kyoto’s sacred temples, Arashiyama bamboo forests, and a luxury hot-spring ryokan retreat in Nara.',
      highlights: [
        'Dawn private access walk at Fushimi Inari Shrine',
        'Authentic tea ceremony hosted by a Kyoto tea master',
        'Two nights in a traditional cedar Onsen Ryokan with kaiseki dining',
        'Shinkansen Green Car rail passes included',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Arrival in Kyoto & Gion Evening Walk',
          description:
            'Arrive in Kansai and transfer to Kyoto. Evening lantern stroll through historic Gion.',
          meals: ['Welcome Dinner'],
          accommodation: 'The Thousand Kyoto',
        },
        {
          day: 2,
          title: 'Fushimi Inari & Kiyomizu-dera',
          description:
            'Early morning visit to the vermilion gates followed by Higashiyama’s artisan pottery alleys.',
          meals: ['Breakfast', 'Lunch'],
          accommodation: 'The Thousand Kyoto',
        },
        {
          day: 3,
          title: 'Arashiyama Bamboo & Zen Gardens',
          description:
            'River boat glide along Hozu Gorge and tranquil reflection inside Tenryu-ji Zen Garden.',
          meals: ['Breakfast'],
          accommodation: 'The Thousand Kyoto',
        },
        {
          day: 4,
          title: 'Nara Deer Park & Todai-ji',
          description:
            'Discover the ancient Great Buddha Hall before checking into your private onsen ryokan.',
          meals: ['Breakfast', 'Kaiseki Dinner'],
          accommodation: 'Nara Kasuga Onsen Ryokan',
        },
        {
          day: 5,
          title: 'Uji Matcha Heritage & Tea Ceremony',
          description:
            'Journey to Uji, Japan’s storied tea region, for a private master-led matcha ceremony.',
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Nara Kasuga Onsen Ryokan',
        },
        {
          day: 6,
          title: 'Golden Pavilion & Nishiki Market',
          description:
            'Visit Kinkaku-ji shimmering over Mirror Pond and sample culinary delicacies at Nishiki.',
          meals: ['Breakfast', 'Culinary Tasting'],
          accommodation: 'The Thousand Kyoto',
        },
        {
          day: 7,
          title: 'Free Exploration & Farewell Kaiseki',
          description:
            'Optional private calligraphy workshop followed by a curated multi-course farewell dinner.',
          meals: ['Breakfast', 'Farewell Dinner'],
          accommodation: 'The Thousand Kyoto',
        },
        {
          day: 8,
          title: 'Departure Transfer',
          description: 'Private transfer to Kansai Airport or onward bullet train connection.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '5 nights luxury city hotel + 2 nights traditional Onsen Ryokan',
      transportDetails: 'Private luxury van, Shinkansen Green Car & dedicated English guide',
      inclusions: [
        '7 nights curated hotel & ryokan stays',
        'All temple entry fees & private tea ceremony',
        'Daily breakfast & 5 authentic Japanese meals',
        'Dedicated cultural guide throughout',
      ],
      exclusions: ['International flights', 'Optional gratuities', 'Personal expenses'],
      importantInfo: ['Tattoo-friendly private onsen suites available upon request.'],
      ratingAverage: 4.8,
      reviewCount: 1,
      bookingsCount: 24,
      isFeatured: true,
      isSpecialOffer: false,
      isDomestic: false,
      isPublished: true,
    },
    {
      title: 'Maldives Overwater Honeymoon Sanctuary',
      slug: 'maldives-overwater-honeymoon-sanctuary',
      destination: maldives._id,
      category: 'Honeymoon Packages',
      durationDays: 6,
      durationNights: 5,
      pricePerPerson: 4200,
      discountPercentage: 15,
      offerTag: 'Honeymoon Privilege 15% Off',
      availableSeats: 10,
      maxGroupSize: 10,
      departureDates: [futureDate(18), futureDate(45), futureDate(75)],
      coverImage:
        'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1400&q=85',
      gallery: maldives.gallery,
      overview:
        'Designed for serene romance, this five-night overwater pool villa escape includes scenic seaplane transfers, coral reef snorkeling, and a private candlelit sandbank dinner.',
      highlights: [
        'Overwater Sunset Pool Villa with direct lagoon staircase',
        'Round-trip scenic seaplane transfers from Malé',
        'Private sunset dhoni cruise with champagne & canapés',
        'Couples overwater Ayurvedic spa ritual',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Seaplane Flight & Overwater Welcome',
          description:
            'Arrive in Malé and soar above turquoise atolls by seaplane to your private overwater villa.',
          meals: ['Dinner'],
          accommodation: 'Overwater Sunset Pool Villa',
        },
        {
          day: 2,
          title: 'House Reef Snorkeling & Couples Spa',
          description:
            'Guided marine biologist reef tour followed by a 90-minute sunset spa ritual.',
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Overwater Sunset Pool Villa',
        },
        {
          day: 3,
          title: 'Private Sandbank Picnic & Dolphin Cruise',
          description:
            'Sail to an uninhabited sandbank for a bespoke shaded lunch before spotting spinner dolphins at dusk.',
          meals: ['Breakfast', 'Sandbank Lunch', 'Dinner'],
          accommodation: 'Overwater Sunset Pool Villa',
        },
        {
          day: 4,
          title: 'Lagoon Kayaking & Starlit Dining',
          description:
            'Morning paddleboarding across crystal waters and a private four-course beachfront dinner.',
          meals: ['Breakfast', 'Private Beach Dinner'],
          accommodation: 'Overwater Sunset Pool Villa',
        },
        {
          day: 5,
          title: 'Leisure Day in Paradise',
          description:
            'Floating champagne breakfast in your infinity pool and relaxed afternoon at your own pace.',
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Overwater Sunset Pool Villa',
        },
        {
          day: 6,
          title: 'Seaplane Return to Malé',
          description: 'Final morning dip in the lagoon before your scenic seaplane departure.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '5 nights in a private Overwater Infinity Pool Villa',
      transportDetails: 'Round-trip Maldivian Air Taxi Seaplane transfers',
      inclusions: [
        '5 nights Overwater Pool Villa',
        'Half-board gourmet dining',
        'Round-trip seaplane transfers',
        'Couples spa treatment & sunset cruise',
      ],
      exclusions: ['International flights', 'Scuba certification courses'],
      importantInfo: ['Baggage allowance on seaplanes is 20kg checked + 5kg hand luggage.'],
      ratingAverage: 5.0,
      reviewCount: 1,
      bookingsCount: 31,
      isFeatured: true,
      isSpecialOffer: true,
      isDomestic: false,
      isPublished: true,
    },
    {
      title: 'Grand Swiss Glacier & Alpine Rail Tour',
      slug: 'grand-swiss-glacier-alpine-rail-tour',
      destination: swiss._id,
      category: 'Group Tours',
      durationDays: 7,
      durationNights: 6,
      pricePerPerson: 3150,
      discountPercentage: 0,
      availableSeats: 18,
      maxGroupSize: 20,
      departureDates: [futureDate(35), futureDate(70)],
      coverImage:
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=85',
      gallery: swiss.gallery,
      overview:
        'Traverse Switzerland’s snow-crowned peaks aboard the legendary Glacier Express and Gornergrat cogwheel railway, staying in refined lakeside and alpine hotels.',
      highlights: [
        'First-class panoramic seats on the Glacier Express',
        'Ascent to Gornergrat facing the Matterhorn',
        'Lake Lucerne paddle-steamer cruise',
        'Swiss Travel Pass for seamless exploration',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Zurich to Lucerne',
          description: 'Scenic rail arrival in Lucerne and walking tour of Chapel Bridge.',
          meals: ['Welcome Dinner'],
          accommodation: 'Hotel Schweizerhof Luzern',
        },
        {
          day: 2,
          title: 'Mount Pilatus & Lake Cruise',
          description: 'Golden Round Trip combining lake steamer and steepest cogwheel railway.',
          meals: ['Breakfast'],
          accommodation: 'Hotel Schweizerhof Luzern',
        },
        {
          day: 3,
          title: 'Interlaken & Jungfrau Foothills',
          description: 'Travel through emerald valleys to Grindelwald and Lauterbrunnen waterfalls.',
          meals: ['Breakfast', 'Alpine Fondue Dinner'],
          accommodation: 'Victoria-Jungfrau Grand Hotel',
        },
        {
          day: 4,
          title: 'Arrival in Car-Free Zermatt',
          description: 'Electric shuttle ascent into Zermatt beneath the towering Matterhorn.',
          meals: ['Breakfast'],
          accommodation: 'Mont Cervin Palace',
        },
        {
          day: 5,
          title: 'Gornergrat Summit Panorama',
          description: 'Cogwheel ascent to 3,089m overlooking 29 four-thousand-meter peaks.',
          meals: ['Breakfast', 'Mountain Lunch'],
          accommodation: 'Mont Cervin Palace',
        },
        {
          day: 6,
          title: 'Glacier Express to St. Moritz',
          description: 'Full-day first-class panoramic rail journey across 291 bridges and the Oberalp Pass.',
          meals: ['Breakfast', '3-Course Train Lunch'],
          accommodation: 'Kulm Hotel St. Moritz',
        },
        {
          day: 7,
          title: 'Return to Zurich Airport',
          description: 'Scenic Albula line descent to Zurich for your onward flight.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '6 nights in historic 4-star & 5-star Swiss alpine hotels',
      transportDetails: '1st-Class Swiss Rail Pass & Glacier Express Excellence reservation',
      inclusions: ['6 nights accommodation', '1st-Class Swiss Travel Pass', 'Glacier Express lunch', 'Mountain excursions'],
      exclusions: ['International flights', 'Optional ski rentals'],
      importantInfo: ['Warm layered clothing advised year-round for high-altitude summits.'],
      ratingAverage: 4.7,
      reviewCount: 0,
      bookingsCount: 19,
      isFeatured: false,
      isSpecialOffer: false,
      isDomestic: false,
      isPublished: true,
    },
    {
      title: 'Serengeti Migration Luxury Safari',
      slug: 'serengeti-migration-luxury-safari',
      destination: serengeti._id,
      category: 'Adventure Tours',
      durationDays: 7,
      durationNights: 6,
      pricePerPerson: 4650,
      discountPercentage: 8,
      offerTag: 'Limited Safari Allocation',
      availableSeats: 8,
      maxGroupSize: 12,
      departureDates: [futureDate(40), futureDate(85)],
      coverImage:
        'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1400&q=85',
      gallery: serengeti.gallery,
      overview:
        'Venture deep into Tanzania’s iconic wildlife sanctuaries in custom-built 4x4 Land Cruisers, paired with intimate luxury tented camps and a sunrise balloon flight.',
      highlights: [
        'Sunrise Hot Air Balloon flight over the Serengeti plains',
        'Private 4x4 safari vehicle with guaranteed window seating',
        'Ngorongoro Crater floor Big Five wildlife expedition',
        'All-inclusive gourmet bush dining & sundowners',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Arusha Arrival & Coffee Estate Retreat',
          description: 'Warm Kilimanjaro welcome and briefing at a tranquil coffee plantation lodge.',
          meals: ['Dinner'],
          accommodation: 'Arusha Coffee Lodge',
        },
        {
          day: 2,
          title: 'Tarangire National Park',
          description: 'Morning game drive among ancient baobab trees and vast elephant herds.',
          meals: ['Breakfast', 'Lunch', 'Dinner'],
          accommodation: 'Tarangire Treetops',
        },
        {
          day: 3,
          title: 'Ngorongoro Crater Descent',
          description: 'Descend 600 meters into the volcanic caldera teeming with lions, rhinos, and flamingos.',
          meals: ['Breakfast', 'Crater Picnic', 'Dinner'],
          accommodation: 'Ngorongoro Crater Lodge',
        },
        {
          day: 4,
          title: 'Into the Central Serengeti',
          description: 'Fly or drive onto the endless plains with afternoon predator tracking.',
          meals: ['Breakfast', 'Lunch', 'Dinner'],
          accommodation: 'Serengeti Pioneer Camp',
        },
        {
          day: 5,
          title: 'Sunrise Balloon Safari & Great Migration',
          description: 'Drift silently over acacia woodlands at dawn followed by a champagne bush breakfast.',
          meals: ['Champagne Breakfast', 'Lunch', 'Dinner'],
          accommodation: 'Serengeti Pioneer Camp',
        },
        {
          day: 6,
          title: 'Full-Day Big Cat Tracking',
          description: 'Follow riverine corridors with your master guide and conclude with a lantern-lit boma dinner.',
          meals: ['Breakfast', 'Lunch', 'Boma Dinner'],
          accommodation: 'Serengeti Pioneer Camp',
        },
        {
          day: 7,
          title: 'Bush Flight to Kilimanjaro',
          description: 'Scenic light-aircraft flight back to Kilimanjaro Airport for departure.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '6 nights in luxury eco-tented camps and crater lodges',
      transportDetails: 'Custom 4x4 Land Cruiser + internal light aircraft transfer',
      inclusions: ['All park conservation fees', 'Full-board gourmet meals', 'Hot air balloon flight', 'Bush flight'],
      exclusions: ['International flights', 'Tanzania visa', 'Tips for safari guides'],
      importantInfo: ['Soft-sided duffel bags (max 15kg) required for bush flights.'],
      ratingAverage: 4.9,
      reviewCount: 0,
      bookingsCount: 15,
      isFeatured: true,
      isSpecialOffer: true,
      isDomestic: false,
      isPublished: true,
    },
    {
      title: 'Maui Oceanfront & Hana Retreat',
      slug: 'maui-oceanfront-hana-retreat',
      destination: maui._id,
      category: 'Domestic Tours',
      durationDays: 5,
      durationNights: 4,
      pricePerPerson: 1890,
      discountPercentage: 10,
      offerTag: 'Domestic Escape 10% Off',
      availableSeats: 16,
      maxGroupSize: 16,
      departureDates: [futureDate(15), futureDate(42), futureDate(70)],
      coverImage:
        'https://images.unsplash.com/photo-1542259009477-d625272157b7?auto=format&fit=crop&w=1400&q=85',
      gallery: maui.gallery,
      overview:
        'A restorative five-day Hawaiian coastal retreat featuring Wailea beachfront suites, a private Road to Hana waterfall expedition, and a Molokini reef sail.',
      highlights: [
        '4 nights oceanfront resort in Wailea',
        'Private guided Road to Hana rainforest & black sand beach tour',
        'Catamaran snorkel excursion to Molokini Crater',
        'Haleakala sunrise experience above the clouds',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Arrival in Kahului & Wailea Check-in',
          description: 'Lei greeting and private transfer to your beachfront resort in sunny Wailea.',
          meals: ['Welcome Mai Tai & Appetizers'],
          accommodation: 'Andaz Maui at Wailea Resort',
        },
        {
          day: 2,
          title: 'Molokini Crater Catamaran Sail',
          description: 'Morning sail to the crescent volcanic reef with sea turtle snorkeling and onboard lunch.',
          meals: ['Breakfast', 'Catamaran Lunch'],
          accommodation: 'Andaz Maui at Wailea Resort',
        },
        {
          day: 3,
          title: 'Private Road to Hana Expedition',
          description: 'Explore cascading waterfalls, bamboo trails, and Waiʻānapanapa black sand cove.',
          meals: ['Breakfast', 'Picnic Lunch'],
          accommodation: 'Andaz Maui at Wailea Resort',
        },
        {
          day: 4,
          title: 'Haleakala Sunrise & Upcountry Farm',
          description: 'Witness daybreak at 10,000 feet followed by lavender farm brunch and beach leisure.',
          meals: ['Breakfast', 'Farm Brunch'],
          accommodation: 'Andaz Maui at Wailea Resort',
        },
        {
          day: 5,
          title: 'Morning Beach Walk & Departure',
          description: 'Final ocean swim before private transfer to Kahului Airport.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '4 nights ocean-view resort suite in Wailea',
      transportDetails: 'Private SUV excursions & airport transfers',
      inclusions: ['4 nights Wailea resort', 'Daily breakfast', 'Catamaran sail', 'Private Road to Hana tour'],
      exclusions: ['Domestic flights to OGG', 'Resort parking if self-driving'],
      importantInfo: ['Reef-safe mineral sunscreen is mandatory across Maui waters.'],
      ratingAverage: 4.8,
      reviewCount: 0,
      bookingsCount: 22,
      isFeatured: true,
      isSpecialOffer: true,
      isDomestic: true,
      isPublished: true,
    },
    {
      title: 'Aspen Alpine Wellness & Ridge Trek',
      slug: 'aspen-alpine-wellness-ridge-trek',
      destination: aspen._id,
      category: 'Weekend Getaways',
      durationDays: 4,
      durationNights: 3,
      pricePerPerson: 1450,
      discountPercentage: 0,
      availableSeats: 12,
      maxGroupSize: 12,
      departureDates: [futureDate(14), futureDate(38)],
      coverImage:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
      gallery: aspen.gallery,
      overview:
        'Recharge in the Colorado Rockies with guided Maroon Bells trails, Silver Queen Gondola panoramas, and restorative thermal spa afternoons.',
      highlights: [
        'Guided sunrise hike around Maroon Lake & Crater Lake',
        'Aspen Mountain Silver Queen Gondola pass',
        'Afternoon spa sanctuary & alpine hydrotherapy access',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Arrival in Aspen & Village Stroll',
          description: 'Check into your timber-and-stone mountain lodge and enjoy evening artisanal dining.',
          meals: ['Welcome Dinner'],
          accommodation: 'The Little Nell Aspen',
        },
        {
          day: 2,
          title: 'Maroon Bells Wilderness Trek',
          description: 'Naturalist-led trek beneath Colorado’s most photographed twin peaks.',
          meals: ['Breakfast', 'Trail Lunch'],
          accommodation: 'The Little Nell Aspen',
        },
        {
          day: 3,
          title: 'Gondola Ridge & Mountain Wellness',
          description: 'Ride to 11,200 feet for summit yoga and spend the afternoon in the thermal spa.',
          meals: ['Breakfast'],
          accommodation: 'The Little Nell Aspen',
        },
        {
          day: 4,
          title: 'Morning Coffee & Departure',
          description: 'Unhurried breakfast and private transfer to Aspen Airport.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '3 nights luxury ski-in/mountain-view lodge in downtown Aspen',
      transportDetails: 'Private Aspen airport shuttle & trailhead SUV transfers',
      inclusions: ['3 nights boutique lodge', 'Daily breakfast', 'Guided trek & gondola passes'],
      exclusions: ['Domestic flights', 'Spa add-on treatments'],
      importantInfo: ['Stay well hydrated due to 8,000 ft base elevation.'],
      ratingAverage: 4.7,
      reviewCount: 0,
      bookingsCount: 14,
      isFeatured: false,
      isSpecialOffer: false,
      isDomestic: true,
      isPublished: true,
    },
    {
      title: 'Grand Canyon & Sedona Family Expedition',
      slug: 'grand-canyon-sedona-family-expedition',
      destination: sedona._id,
      category: 'Family Tours',
      durationDays: 5,
      durationNights: 4,
      pricePerPerson: 1620,
      discountPercentage: 12,
      offerTag: 'Family Value 12% Off',
      availableSeats: 20,
      maxGroupSize: 20,
      departureDates: [futureDate(20), futureDate(50), futureDate(80)],
      coverImage:
        'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=1400&q=85',
      gallery: sedona.gallery,
      overview:
        'An unforgettable multi-generational Southwest journey combining red-rock Sedona canyon adventures, Navajo cultural storytelling, and Grand Canyon South Rim vistas.',
      highlights: [
        'Private canyon-rim family picnic & sunset jeep excursion',
        'Astronomer-led Sedona Dark Sky telescope evening',
        'Family-friendly Oak Creek Canyon hike',
      ],
      itinerary: [
        {
          day: 1,
          title: 'Phoenix Arrival & Drive to Sedona',
          description: 'Scenic drive into Red Rock Country and sunset welcome dinner.',
          meals: ['Dinner'],
          accommodation: 'Enchantment Resort Sedona',
        },
        {
          day: 2,
          title: 'Red Rock Jeep Tour & Stargazing',
          description: 'Adventure through Boynton Canyon followed by private dark-sky astronomy.',
          meals: ['Breakfast', 'Lunch'],
          accommodation: 'Enchantment Resort Sedona',
        },
        {
          day: 3,
          title: 'Grand Canyon South Rim Exploration',
          description: 'Guided rim walk with geological naturalist and sunset at Hopi Point.',
          meals: ['Breakfast', 'Rim Picnic'],
          accommodation: 'El Tovar Hotel',
        },
        {
          day: 4,
          title: 'Canyon Sunrise & Oak Creek Return',
          description: 'Watch dawn illuminate the gorge before returning through scenic Oak Creek Canyon.',
          meals: ['Breakfast', 'Farewell Dinner'],
          accommodation: 'Enchantment Resort Sedona',
        },
        {
          day: 5,
          title: 'Morning Leisure & Departure',
          description: 'Poolside morning before private transfer back to Phoenix Airport.',
          meals: ['Breakfast'],
        },
      ],
      accommodationInfo: '4 nights in family canyon resorts & historic Grand Canyon lodge',
      transportDetails: 'Private luxury family SUV & open-air Red Rock 4x4 jeep',
      inclusions: ['4 nights family suites', 'National Park passes', 'Guided jeep & stargazing tours'],
      exclusions: ['Domestic airfare', 'Optional helicopter upgrade'],
      importantInfo: ['Child rates automatically apply for travelers aged 2–12.'],
      ratingAverage: 4.9,
      reviewCount: 0,
      bookingsCount: 17,
      isFeatured: false,
      isSpecialOffer: true,
      isDomestic: true,
      isPublished: true,
    },
  ]);

  const [amalfiPkg, kyotoPkg, maldivesPkg, swissPkg, safariPkg, mauiPkg] = packages;

  console.log('Seeding Gallery & Testimonials...');
  await Gallery.create([
    {
      title: 'Positano Golden Hour',
      caption: 'Cliffside terraces glowing over the Tyrrhenian Sea.',
      imageUrl: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=1200&q=80',
      category: 'Destinations',
      destination: amalfi._id,
      isFeatured: true,
      order: 1,
    },
    {
      title: 'Kyoto Vermilion Gates',
      caption: 'Morning mist along the sacred mountain paths of Fushimi Inari.',
      imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
      category: 'Culture & Heritage',
      destination: kyoto._id,
      isFeatured: true,
      order: 2,
    },
    {
      title: 'Maldives Lagoon Villas',
      caption: 'Calm Indian Ocean mornings directly off your private deck.',
      imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
      category: 'Luxury Stays',
      destination: maldives._id,
      isFeatured: true,
      order: 3,
    },
    {
      title: 'Alpine Ridge Passage',
      caption: 'Panoramic glacier vistas along the Swiss rail route.',
      imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80',
      category: 'Tour Highlights',
      destination: swiss._id,
      isFeatured: true,
      order: 4,
    },
    {
      title: 'Savannah Dawn Patrol',
      caption: 'Golden-hour wildlife encounters across the Serengeti.',
      imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
      category: 'Experiences',
      destination: serengeti._id,
      isFeatured: true,
      order: 5,
    },
    {
      title: 'Wailea Pacific Horizon',
      caption: 'Gentle Hawaiian surf and palm-fringed shorelines.',
      imageUrl: 'https://images.unsplash.com/photo-1542259009477-d625272157b7?auto=format&fit=crop&w=1200&q=80',
      category: 'Destinations',
      destination: maui._id,
      isFeatured: false,
      order: 6,
    },
  ]);

  await Testimonial.create([
    {
      customerName: 'Elena & Daniel Rostova',
      customerLocation: 'San Francisco, CA',
      tripName: 'Amalfi & Capri Cliffside Escape',
      rating: 5,
      quote:
        'Every transfer, boat charter, and hidden coastal restaurant felt effortless. Aurelia Voyages turned our anniversary into the most restorative week we have ever spent abroad.',
      isFeatured: true,
      isPublished: true,
    },
    {
      customerName: 'Marcus Chen',
      customerLocation: 'Chicago, IL',
      tripName: 'Serengeti Migration Luxury Safari',
      rating: 5,
      quote:
        'From the bush flights to our sunrise balloon breakfast over the Serengeti, the attention to safety, timing, and authentic naturalist insight was extraordinary.',
      isFeatured: true,
      isPublished: true,
    },
    {
      customerName: 'Claire & Thomas Bennett',
      customerLocation: 'Boston, MA',
      tripName: 'Timeless Kyoto & Imperial Japan',
      rating: 5,
      quote:
        'Having early private access and a deeply knowledgeable guide made Kyoto feel serene even during peak season. We are already planning next year’s trip.',
      isFeatured: true,
      isPublished: true,
    },
  ]);

  console.log('Seeding Sample Bookings, Payments, Reviews, Inquiries & Activity Logs...');
  const sampleBookings = await Booking.create([
    {
      bookingRef: 'AV-20261015-8K2P',
      user: elena._id,
      package: amalfiPkg._id,
      customerName: 'Elena Rostova',
      customerEmail: 'elena@example.com',
      customerPhone: '+1 (415) 555-0148',
      travelDate: pastDate(20),
      adults: 2,
      children: 0,
      rooms: 1,
      pickupLocation: 'Naples Airport',
      pricePerAdult: 3450,
      pricePerChild: 2415,
      discountAmount: 690,
      taxAmount: 310.5,
      totalAmount: 6520.5,
      amountPaid: 6520.5,
      paymentOption: 'full',
      bookingStatus: 'completed',
      paymentStatus: 'paid',
      createdAt: pastDate(75),
    },
    {
      bookingRef: 'AV-20261108-4M9Q',
      user: marcus._id,
      package: safariPkg._id,
      customerName: 'Marcus Chen',
      customerEmail: 'marcus@example.com',
      customerPhone: '+1 (312) 555-0188',
      travelDate: futureDate(40),
      adults: 2,
      children: 0,
      rooms: 1,
      pickupLocation: 'Kilimanjaro Airport',
      pricePerAdult: 4650,
      pricePerChild: 3255,
      discountAmount: 744,
      taxAmount: 427.8,
      totalAmount: 8983.8,
      amountPaid: 2695.14,
      paymentOption: 'advance',
      bookingStatus: 'confirmed',
      paymentStatus: 'partial',
      createdAt: pastDate(35),
    },
    {
      bookingRef: 'AV-20261124-7R3W',
      user: elena._id,
      package: maldivesPkg._id,
      customerName: 'Elena Rostova',
      customerEmail: 'elena@example.com',
      customerPhone: '+1 (415) 555-0148',
      travelDate: futureDate(45),
      adults: 2,
      children: 0,
      rooms: 1,
      pickupLocation: 'Malé Seaplane Lounge',
      specialRequirements: 'Vegetarian dining preferences for sunset dinner',
      pricePerAdult: 4200,
      pricePerChild: 2940,
      discountAmount: 1260,
      taxAmount: 357,
      totalAmount: 7497,
      amountPaid: 0,
      paymentOption: 'pay_later',
      bookingStatus: 'pending',
      paymentStatus: 'unpaid',
      createdAt: pastDate(6),
    },
    {
      bookingRef: 'AV-20261129-2T5N',
      user: marcus._id,
      package: mauiPkg._id,
      customerName: 'Marcus Chen',
      customerEmail: 'marcus@example.com',
      customerPhone: '+1 (312) 555-0188',
      travelDate: futureDate(15),
      adults: 2,
      children: 1,
      rooms: 2,
      pickupLocation: 'Kahului Airport',
      pricePerAdult: 1890,
      pricePerChild: 1323,
      discountAmount: 510.3,
      taxAmount: 229.64,
      totalAmount: 4822.34,
      amountPaid: 4822.34,
      paymentOption: 'full',
      bookingStatus: 'confirmed',
      paymentStatus: 'paid',
      createdAt: pastDate(2),
    },
  ]);

  await Payment.create([
    {
      booking: sampleBookings[0]._id,
      user: elena._id,
      gateway: 'manual',
      gatewayPaymentId: 'TXN-AV-90124',
      idempotencyKey: 'seed-pay-1',
      amount: 6520.5,
      currency: 'USD',
      paymentType: 'full',
      status: 'captured',
      paidAt: pastDate(70),
    },
    {
      booking: sampleBookings[1]._id,
      user: marcus._id,
      gateway: 'manual',
      gatewayPaymentId: 'TXN-AV-90418',
      idempotencyKey: 'seed-pay-2',
      amount: 2695.14,
      currency: 'USD',
      paymentType: 'advance',
      status: 'captured',
      paidAt: pastDate(34),
    },
    {
      booking: sampleBookings[3]._id,
      user: marcus._id,
      gateway: 'manual',
      gatewayPaymentId: 'TXN-AV-91005',
      idempotencyKey: 'seed-pay-3',
      amount: 4822.34,
      currency: 'USD',
      paymentType: 'full',
      status: 'captured',
      paidAt: pastDate(2),
    },
  ]);

  await Review.create([
    {
      package: amalfiPkg._id,
      user: elena._id,
      rating: 5,
      title: 'Effortless Italian Riviera luxury',
      comment:
        'Our Positano suite and private boat day around Capri exceeded every expectation. Every driver arrived early and every recommendation was spot on.',
      travelDate: pastDate(20),
      status: 'approved',
      isFeatured: true,
    },
    {
      package: amalfiPkg._id,
      user: marcus._id,
      rating: 5,
      title: 'Unforgettable Ravello & Path of the Gods',
      comment:
        'Stunning coastal vistas and deeply knowledgeable local guides. Worth every moment.',
      travelDate: pastDate(45),
      status: 'approved',
      isFeatured: false,
    },
    {
      package: kyotoPkg._id,
      user: elena._id,
      rating: 5,
      title: 'Serene temples and exquisite ryokan hospitality',
      comment:
        'The private tea ceremony and dawn visit to Fushimi Inari felt magical without the crowds.',
      travelDate: pastDate(90),
      status: 'approved',
      isFeatured: true,
    },
  ]);

  await Inquiry.create([
    {
      type: 'custom_trip',
      name: 'Amelia Hawthorne',
      email: 'amelia.h@example.com',
      phone: '+1 (646) 555-0192',
      preferredDestination: 'Patagonia & Atacama Desert, Chile',
      travelStartDate: futureDate(95),
      travelEndDate: futureDate(107),
      travelers: 4,
      budgetRange: '$15,000 – $25,000',
      travelPreferences: ['Adventure', 'Luxury Lodges', 'Photography'],
      accommodationPreference: '5-Star Eco-Luxury Lodges',
      transportationPreference: 'Private Regional Flights & 4x4 SUV',
      specialRequirements: 'Celebrating a 25th wedding anniversary with adult children.',
      status: 'in_progress',
      assignedTo: manager._id,
      internalNotes: [
        {
          author: manager._id,
          authorName: manager.name,
          note: 'Requested availability from Explora Patagonia and Awasi Atacama.',
          createdAt: pastDate(1),
        },
      ],
    },
    {
      type: 'contact',
      name: 'David Kensington',
      email: 'david.k@example.com',
      phone: '+1 (206) 555-0131',
      subject: 'Private Corporate Retreat for 14 Executives',
      message:
        'Looking for a curated 5-day Swiss Alps retreat in late spring with private conference dining and scenic rail charter.',
      status: 'new',
    },
  ]);

  await Notification.create([
    {
      user: elena._id,
      title: 'Booking Request Received (AV-20261124-7R3W)',
      message: 'Your Maldives Overwater Honeymoon Sanctuary request is under concierge review.',
      type: 'booking',
      link: '/dashboard',
      isRead: false,
    },
    {
      user: marcus._id,
      title: 'Upcoming Trip Reminder: Maui Retreat',
      message: 'Your Maui Oceanfront & Hana Retreat departs in 15 days. Download your confirmation PDF anytime.',
      type: 'booking',
      link: '/dashboard',
      isRead: false,
    },
  ]);

  await ActivityLog.create([
    {
      actor: superAdmin._id,
      actorName: superAdmin.name,
      action: 'SEED_PLATFORM',
      entityType: 'System',
      details: 'Initialized Aurelia Voyages production sample catalog and bookings',
    },
    {
      actor: manager._id,
      actorName: manager.name,
      action: 'CONFIRM_BOOKING',
      entityType: 'Booking',
      entityId: String(sampleBookings[3]._id),
      details: 'Confirmed AV-20261129-2T5N (Maui Oceanfront & Hana Retreat)',
    },
  ]);

  void admin;
  void swissPkg;

  console.log('Seed completed successfully!');
  console.log('Demo Accounts:');
  console.log('  Super Admin : superadmin@aureliavoyages.com / Password@123');
  console.log('  Admin       : admin@aureliavoyages.com      / Password@123');
  console.log('  Manager     : manager@aureliavoyages.com    / Password@123');
  console.log('  Customer    : elena@example.com             / Password@123');
};

if (require.main === module) {
  seedDatabase()
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
