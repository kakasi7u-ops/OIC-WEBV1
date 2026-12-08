import type { MetadataRoute } from 'next';
import { siteConfig } from '@/src/config/site';
import { artworks } from '@/src/data/artworks';
import { posts } from '@/src/data/posts';

function getBaseUrl(): string {
  const candidate =
    siteConfig.siteUrl ??
    process.env.APP_URL ??
    'http://localhost:3000';
  return candidate.replace(/\/$/, '');
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/artworks`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/patachitra`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/journal`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const artworkRoutes: MetadataRoute.Sitemap = artworks.map((piece) => ({
    url: `${baseUrl}/artworks/${piece.slug}`,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const journalRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/journal/${post.slug}`,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticRoutes, ...artworkRoutes, ...journalRoutes];
}
