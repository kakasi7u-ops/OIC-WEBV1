import { siteConfig } from '@/src/config/site';

export const ABOUT_STORY_PARAGRAPHS = [
  `${siteConfig.name} is a physical gallery in Bhubaneswar dedicated to traditional Patachitra cloth paintings from Odisha. Every painting in our collection is presented in full, without cropping, alongside its exact dimensions, medium and the narrative it carries.`,
  'Working with natural and mineral pigments bound on hand-prepared cloth, Patachitra rewards slow, unhurried looking. Whether you are a collector seeking an heirloom scroll, an architect specifying a piece for a quiet interior, or a visitor encountering the craft in person, we guide every choice with clarity.',
  'From single works in our gallery room to custom commissions and thoughtful corporate gifting, each piece leaves Bhubaneswar with care and quiet permanence.',
] as const;

export const ABOUT_SERVICES = [
  {
    index: '01',
    title: 'Collectors & homes',
    detail:
      'Guidance on theme, proportion, finish and placement so the painting you bring home fits its wall and light naturally.',
    href: '/artworks',
    cta: 'Browse available works',
  },
  {
    index: '02',
    title: 'Architects & interior designers',
    detail:
      'Custom dimensions, multi-panel compositions and calm consultation for residences, hotels and cultural spaces.',
    href: '/contact?type=commission',
    cta: 'Discuss a commission',
  },
  {
    index: '03',
    title: 'Corporate & ceremonial gifting',
    detail:
      'Curated small-format Patachitra paintings prepared with care for milestone occasions and institutional gifts.',
    href: '/contact?type=gifting',
    cta: 'Enquire for gifting',
  },
] as const;
