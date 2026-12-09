export interface SiteSocials {
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
}

export interface SiteConfig {
  name: string;
  description: string;
  odiaScript: string;
  city: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  hours: string | null;
  mapsUrl: string | null;
  mapEmbedUrl: string | null;
  socials: SiteSocials;
  siteUrl: string | null;
}

export const siteConfig: SiteConfig = {
  name: 'Gallery OIC',
  description:
    'A Bhubaneswar gallery of traditional Patachitra cloth paintings from Odisha, painted with natural and mineral pigments.',
  odiaScript: 'ପଟ୍ଟଚିତ୍ର',
  city: 'Bhubaneswar, Odisha, India',
  address: null, // CLIENT_TO_PROVIDE
  phone: null, // CLIENT_TO_PROVIDE
  whatsapp: null, // CLIENT_TO_PROVIDE (E.164 digits without +, e.g. "9198XXXXXXXX")
  email: null, // CLIENT_TO_PROVIDE
  hours: null, // CLIENT_TO_PROVIDE
  mapsUrl: null, // CLIENT_TO_PROVIDE
  mapEmbedUrl: null, // CLIENT_TO_PROVIDE
  socials: {
    instagram: null, // CLIENT_TO_PROVIDE
    facebook: null, // CLIENT_TO_PROVIDE
    youtube: null, // CLIENT_TO_PROVIDE
  },
  siteUrl: null, // CLIENT_TO_PROVIDE
};
