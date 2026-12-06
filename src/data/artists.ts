export interface Artist {
  slug: string;
  name: string;
  village: string | null;
  bio: string | null;
  portrait: {
    src: string | null;
    alt: string;
    w: number;
    h: number;
  } | null;
}

// CLIENT_TO_PROVIDE: Populate when artist profiles are approved.
// The About page Artists section automatically hides while this array is empty.
export const artists: Artist[] = [];
