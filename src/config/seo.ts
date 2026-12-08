import { siteConfig } from './site';

export interface RouteSeoEntry {
  title: string;
  description: string;
  canonical: string;
}

/**
 * Central per-route title and description config so the SEO team can edit
 * every static route's metadata in a single file.
 */
export const routeSeo = {
  siteDefault: {
    title: `${siteConfig.name} — Traditional Patachitra Gallery`,
    description: `${siteConfig.name} in Bhubaneswar, Odisha presents traditional Patachitra cloth paintings created with natural and mineral pigments.`,
    canonical: '/',
  },
  home: {
    title: `${siteConfig.name} — Traditional Patachitra Gallery`,
    description: `${siteConfig.name} is a Bhubaneswar gallery of traditional Patachitra cloth paintings from Odisha, painted with natural and mineral pigments.`,
    canonical: '/',
  },
  artworks: {
    title: 'Artworks',
    description: `Browse traditional Patachitra cloth paintings at ${siteConfig.name}, Bhubaneswar — filter by theme, size and availability.`,
    canonical: '/artworks',
  },
  patachitra: {
    title: 'The Art of Patachitra',
    description:
      'Discover Odisha’s cloth-based scroll painting tradition — how the cloth is prepared, natural pigments are made, and sacred themes are painted.',
    canonical: '/patachitra',
  },
  about: {
    title: 'About',
    description: `About ${siteConfig.name} in Bhubaneswar, Odisha — a quiet gallery dedicated to traditional Patachitra cloth paintings.`,
    canonical: '/about',
  },
  journal: {
    title: 'Journal',
    description: `Notes on Patachitra tradition, natural pigment craft, and collecting cloth paintings from ${siteConfig.name} in Bhubaneswar.`,
    canonical: '/journal',
  },
  contact: {
    title: 'Contact & Visit',
    description: `Enquire about an artwork, commission a Patachitra piece, discuss corporate gifting, or plan a visit to ${siteConfig.name} in Bhubaneswar.`,
    canonical: '/contact',
  },
} as const satisfies Record<string, RouteSeoEntry>;
