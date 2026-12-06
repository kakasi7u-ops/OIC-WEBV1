import { z } from 'zod';
import { siteConfig, type SiteConfig } from '@/src/config/site';
import { buildWhatsAppUrl } from './gallery';

export const ENQUIRY_TYPES = [
  'Buy an artwork',
  'Commission a piece',
  'Corporate gifting',
  'Visit the gallery',
  'Other',
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export function mapQueryTypeToEnquiryType(
  raw: string | null | undefined
): EnquiryType {
  if (!raw) return 'Buy an artwork';
  const normalized = raw.trim().toLowerCase();
  switch (normalized) {
    case 'buy':
    case 'artwork':
    case 'buy an artwork':
      return 'Buy an artwork';
    case 'commission':
    case 'commission a piece':
      return 'Commission a piece';
    case 'gifting':
    case 'corporate':
    case 'corporate gifting':
      return 'Corporate gifting';
    case 'visit':
    case 'visit the gallery':
      return 'Visit the gallery';
    case 'other':
      return 'Other';
    default:
      return 'Buy an artwork';
  }
}

export const enquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Please enter your name (at least 2 characters).')
      .max(120, 'Name must be under 120 characters.'),
    phone: z
      .string()
      .trim()
      .max(30, 'Phone number is too long.')
      .refine(
        (val) => val === '' || /^[+\d\s()-]{7,25}$/.test(val),
        'Please enter a valid phone number.'
      ),
    email: z
      .string()
      .trim()
      .max(160, 'Email address is too long.')
      .refine(
        (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        'Please enter a valid email address.'
      ),
    enquiryType: z.enum(ENQUIRY_TYPES),
    artwork: z.string().trim().max(200).optional().default(''),
    message: z.string().trim().max(2000).optional().default(''),
    consent: z.boolean().refine((val) => val === true, {
      message: 'Please confirm that we may contact you regarding this enquiry.',
    }),
    // Honeypot field — must stay empty
    website: z.string().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (!data.phone && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phone'],
        message: 'Please share either a phone number or an email address.',
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['email'],
        message: 'Please share either an email address or a phone number.',
      });
    }
  });

export type EnquiryFormValues = z.input<typeof enquirySchema>;
export type ValidatedEnquiry = z.output<typeof enquirySchema>;

export type SubmitEnquiryResult =
  | {
      status: 'handoff';
      channel: 'whatsapp' | 'mailto';
      url: string;
      summary: string;
    }
  | {
      status: 'unavailable';
      summary: string;
    }
  | {
      status: 'blocked';
      reason: 'honeypot' | 'validation';
    };

export function composeEnquiryMessage(data: ValidatedEnquiry): string {
  const lines = [
    `Enquiry for ${siteConfig.name}`,
    `Type: ${data.enquiryType}`,
    data.artwork ? `Artwork: ${data.artwork}` : null,
    `Name: ${data.name}`,
    data.phone ? `Phone: ${data.phone}` : null,
    data.email ? `Email: ${data.email}` : null,
    data.message ? `Message: ${data.message}` : null,
  ].filter((line): line is string => Boolean(line));

  return lines.join('\n');
}

/**
 * Single enquiry submission entry point across the entire site.
 * Phases 1–3: composes a WhatsApp handoff if configured, else mailto if configured,
 * else returns an honest "unavailable" state so UI never fabricates a sent confirmation.
 * Phase 4 will upgrade this function to persist enquiries and notify the gallery.
 */
export async function submitEnquiry(
  raw: EnquiryFormValues,
  config: Pick<SiteConfig, 'name' | 'whatsapp' | 'email'> = siteConfig
): Promise<SubmitEnquiryResult> {
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: 'blocked', reason: 'validation' };
  }

  const data = parsed.data;

  // Reject automated submissions that fill the hidden honeypot field
  if (data.website && data.website.trim().length > 0) {
    return { status: 'blocked', reason: 'honeypot' };
  }

  const summary = composeEnquiryMessage(data);

  const whatsappUrl = buildWhatsAppUrl(config.whatsapp, summary);
  if (whatsappUrl) {
    return {
      status: 'handoff',
      channel: 'whatsapp',
      url: whatsappUrl,
      summary,
    };
  }

  if (config.email) {
    const subject = data.artwork
      ? `${data.enquiryType}: ${data.artwork} — ${config.name}`
      : `${data.enquiryType} — ${config.name}`;
    const mailtoUrl = `mailto:${config.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(summary)}`;
    return {
      status: 'handoff',
      channel: 'mailto',
      url: mailtoUrl,
      summary,
    };
  }

  return {
    status: 'unavailable',
    summary,
  };
}
