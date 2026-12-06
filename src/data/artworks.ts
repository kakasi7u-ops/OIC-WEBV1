import type { CategorySlug } from './categories';

export type ArtworkStatus = 'available' | 'reserved' | 'sold';

export interface ArtworkImage {
  src: string | null;
  alt: string;
  w: number;
  h: number;
}

export interface Artwork {
  slug: string;
  title: string;
  category: CategorySlug;
  story: string;
  medium: string;
  dimensionsCm: {
    width: number;
    height: number;
  };
  year?: number | null;
  artist: string | null;
  price: number | null;
  status: ArtworkStatus;
  images: ArtworkImage[];
  featured: boolean;
  sample: true;
}

export const artworks: Artwork[] = [
  {
    slug: 'shri-jagannath-trinity-scroll',
    title: 'Shri Jagannath Trinity',
    category: 'jagannath-trinity',
    story:
      'Lord Jagannath, Balabhadra and Subhadra depicted on prepared cloth in hingula red, conch-shell white and lamp-soot black within a traditional decorative border.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 60, height: 90 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Traditional Patachitra painting of Lord Jagannath, Balabhadra and Subhadra on prepared cloth',
        w: 600,
        h: 800,
      },
    ],
    featured: true,
    sample: true,
  },
  {
    slug: 'krishna-raas-leela-frieze',
    title: 'Krishna Raas Leela',
    category: 'krishna-leela',
    story:
      'A rhythmic Krishna Leela composition painted with fine brushes in natural pigments, framed by double ornamental borders on tamarind-gum prepared cloth.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 105, height: 60 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Horizontal Patachitra scroll depicting a Krishna Leela episode with decorative borders',
        w: 1200,
        h: 800,
      },
    ],
    featured: true,
    sample: true,
  },
  {
    slug: 'dashavatara-ten-forms',
    title: 'Dashavatara Panel',
    category: 'dashavatara',
    story:
      'The ten incarnations of Vishnu presented across balanced registers, painted in harital yellow, hingula red and indigo on polished cloth.',
    medium: 'Natural pigments on prepared cloth, lacquer finish',
    dimensionsCm: { width: 75, height: 95 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Patachitra panel illustrating the Dashavatara in structured registers',
        w: 600,
        h: 800,
      },
    ],
    featured: true,
    sample: true,
  },
  {
    slug: 'kalpavriksha-tree-of-life',
    title: 'Tree of Life in Conch & Indigo',
    category: 'tree-of-life',
    story:
      'A dense Tree of Life rendered in plant greens, indigo and conch-shell white, enclosed within a finely patterned cloth border.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 75, height: 75 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Square Patachitra Tree of Life painting in natural indigo, plant green and white',
        w: 800,
        h: 800,
      },
    ],
    featured: true,
    sample: true,
  },
  {
    slug: 'ramayana-narrative-scroll',
    title: 'Episodes from the Ramayana',
    category: 'ramayana-epics',
    story:
      'Scenes from the Ramayana unfolded in narrative bands, painted with fine linework and mineral pigments bound in natural gum.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 120, height: 60 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Wide Patachitra scroll showing narrative episodes from the Ramayana',
        w: 1200,
        h: 800,
      },
    ],
    featured: true,
    sample: true,
  },
  {
    slug: 'jagannath-temple-sanctum',
    title: 'The Trinity of Puri',
    category: 'jagannath-trinity',
    story:
      'Jagannath, Balabhadra and Subhadra in a vertical scroll inspired by the sacred visual traditions of Puri and Raghurajpur.',
    medium: 'Natural pigments on prepared cloth, lacquer finish',
    dimensionsCm: { width: 45, height: 60 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Vertical Patachitra of the Jagannath Trinity painted on prepared cloth',
        w: 600,
        h: 800,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'krishna-bansi-vadana',
    title: 'Krishna Beneath the Kadamba',
    category: 'krishna-leela',
    story:
      'Krishna playing the flute in a quiet Krishna Leela study, coloured with lamp-soot black, harital yellow and plant greens.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 40, height: 55 },
    year: null,
    artist: null,
    price: null,
    status: 'reserved',
    images: [
      {
        src: null,
        alt: 'Patachitra painting of Krishna beneath a tree in natural pigments',
        w: 600,
        h: 800,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'mahabharata-court-episode',
    title: 'Episode from the Mahabharata',
    category: 'ramayana-epics',
    story:
      'A classic Mahabharata episode framed in bold red and ochre bands, finished with a fine lacquer coat for gentle sheen.',
    medium: 'Natural pigments on prepared cloth, lacquer finish',
    dimensionsCm: { width: 90, height: 60 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Horizontal Patachitra scroll depicting a Mahabharata scene on cloth',
        w: 1200,
        h: 800,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'dashavatara-circular-study',
    title: 'Dashavatara Mandala',
    category: 'dashavatara',
    story:
      'The ten incarnations arranged in a balanced square format with crisp lamp-soot outlines and traditional decorative borders.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 65, height: 65 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Square Patachitra Dashavatara composition with fine brushwork',
        w: 800,
        h: 800,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'tree-of-life-hingula',
    title: 'Tree of Life on Hingula Ground',
    category: 'tree-of-life',
    story:
      'A tall botanical Tree of Life rising from an ornamental base, painted in conch-shell white and leaf green over hingula red.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 50, height: 75 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Vertical Tree of Life Patachitra on a hingula red ground',
        w: 600,
        h: 900,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'village-procession-scroll',
    title: 'Festive Procession',
    category: 'folk-village-life',
    story:
      'A lively village procession painted in Odisha’s scroll tradition, uniting figure silhouettes with rhythmic ornamental borders.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 90, height: 45 },
    year: null,
    artist: null,
    price: null,
    status: 'available',
    images: [
      {
        src: null,
        alt: 'Horizontal Patachitra depicting a traditional village procession',
        w: 1200,
        h: 600,
      },
    ],
    featured: false,
    sample: true,
  },
  {
    slug: 'folk-flora-and-birds-panel',
    title: 'Village Courtyard & Birds',
    category: 'folk-village-life',
    story:
      'A quiet study of village motifs and birds painted with mineral pigments bound in natural gum on chalk-prepared cloth.',
    medium: 'Natural and mineral pigments on prepared cloth',
    dimensionsCm: { width: 35, height: 45 },
    year: null,
    artist: null,
    price: null,
    status: 'sold',
    images: [
      {
        src: null,
        alt: 'Small Patachitra panel featuring folk motifs and birds on prepared cloth',
        w: 600,
        h: 800,
      },
    ],
    featured: false,
    sample: true,
  },
];
