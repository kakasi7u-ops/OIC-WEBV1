import type { MetadataRoute } from 'next';
import { siteConfig } from '@/src/config/site';

function getBaseUrl(): string {
  const candidate =
    siteConfig.siteUrl ??
    process.env.APP_URL ??
    'http://localhost:3000';
  return candidate.replace(/\/$/, '');
}

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
