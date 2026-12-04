import { Request, Response, Router } from 'express';
import { env } from '../config/env';
import { Destination } from '../models/Destination';
import { TourPackage } from '../models/TourPackage';

const router = Router();

router.get('/robots.txt', (_req: Request, res: Response) => {
  const siteUrl = env.clientUrl.replace(/\/$/, '');
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nSitemap: ${siteUrl}/sitemap.xml\n`
  );
});

router.get('/sitemap.xml', async (_req: Request, res: Response) => {
  const siteUrl = env.clientUrl.replace(/\/$/, '');
  const [destinations, packages] = await Promise.all([
    Destination.find({ isPublished: true }).select('slug updatedAt').lean(),
    TourPackage.find({ isPublished: true }).select('slug updatedAt').lean(),
  ]);

  const staticPaths = [
    '/',
    '/about',
    '/destinations',
    '/packages',
    '/custom-trip',
    '/gallery',
    '/contact',
  ];

  const urls = [
    ...staticPaths.map(
      (p) => `  <url><loc>${siteUrl}${p}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...destinations.map(
      (d) =>
        `  <url><loc>${siteUrl}/destinations/${d.slug}</loc><lastmod>${new Date(
          d.updatedAt
        ).toISOString()}</lastmod><changefreq>weekly</changefreq></url>`
    ),
    ...packages.map(
      (p) =>
        `  <url><loc>${siteUrl}/packages/${p.slug}</loc><lastmod>${new Date(
          p.updatedAt
        ).toISOString()}</lastmod><changefreq>weekly</changefreq></url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
    '\n'
  )}\n</urlset>`;

  res.header('Content-Type', 'application/xml').send(xml);
});

export default router;
