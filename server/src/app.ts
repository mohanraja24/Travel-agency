import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error';
import { apiLimiter } from './middleware/rateLimit';
import { sanitizeRequest } from './middleware/sanitize';
import analyticsRoutes from './routes/analytics.routes';
import authRoutes from './routes/auth.routes';
import bookingRoutes from './routes/booking.routes';
import destinationRoutes from './routes/destination.routes';
import galleryRoutes from './routes/gallery.routes';
import inquiryRoutes from './routes/inquiry.routes';
import notificationRoutes from './routes/notification.routes';
import packageRoutes from './routes/package.routes';
import paymentRoutes from './routes/payment.routes';
import reviewRoutes from './routes/review.routes';
import seoRoutes from './routes/seo.routes';
import settingsRoutes from './routes/settings.routes';
import testimonialRoutes from './routes/testimonial.routes';
import uploadRoutes from './routes/upload.routes';
import userRoutes from './routes/user.routes';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(compression());
app.use(cookieParser());

app.use(
  express.json({
    limit: '2mb',
    verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
      if (req.originalUrl.includes('/api/payments/webhook')) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(sanitizeRequest);

if (!env.isProd) {
  app.use(morgan('dev'));
}

app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Aurelia Voyages API is healthy', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/packages', packageRoutes);
routerMount();

function routerMount() {
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/inquiries', inquiryRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/testimonials', testimonialRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/', seoRoutes);
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
