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
    artworkSlugs: z.array(z.string().trim().min(1).max(120)).max(24).optional(),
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
      status: 'saved';
      id: string;
      emailNotified: boolean;
      summary: string;
      whatsappUrl: string | null;
    }
  | {
      status: 'error';
      message: string;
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
    data.artworkSlugs && data.artworkSlugs.length > 0
      ? `Shortlist slugs: ${data.artworkSlugs.join(', ')}`
      : null,
    `Name: ${data.name}`,
    data.phone ? `Phone: ${data.phone}` : null,
    data.email ? `Email: ${data.email}` : null,
    data.message ? `Message: ${data.message}` : null,
  ].filter((line): line is string => Boolean(line));

  return lines.join('\n');
}

export interface SubmitEnquiryOptions {
  config?: Pick<SiteConfig, 'name' | 'whatsapp' | 'email'>;
  fetchImpl?: typeof fetch;
}

/**
 * Single enquiry submission entry point across the entire site.
 * Validates input, blocks honeypot triggers, persists to PostgreSQL via
 * POST /api/enquiries, and ONLY returns status === 'saved' when persistence succeeds.
 */
export async function submitEnquiry(
  raw: EnquiryFormValues,
  options: SubmitEnquiryOptions = {}
): Promise<SubmitEnquiryResult> {
  const config = options.config ?? siteConfig;
  const fetchImpl = options.fetchImpl ?? fetch;

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: 'blocked', reason: 'validation' };
  }

  const data = parsed.data;

  if (data.website && data.website.trim().length > 0) {
    return { status: 'blocked', reason: 'honeypot' };
  }

  const summary = composeEnquiryMessage(data);

  try {
    const response = await fetchImpl('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          saved?: boolean;
          id?: string;
          emailNotified?: boolean;
          error?: string;
        }
      | null;

    if (response.ok && payload?.saved === true && typeof payload.id === 'string') {
      return {
        status: 'saved',
        id: payload.id,
        emailNotified: Boolean(payload.emailNotified),
        summary,
        whatsappUrl: buildWhatsAppUrl(config.whatsapp, summary),
      };
    }

    return {
      status: 'error',
      message:
        payload?.error ||
        'We could not save your enquiry right now. Please try again shortly.',
      summary,
    };
  } catch {
    return {
      status: 'error',
      message:
        'A connection issue prevented your enquiry from being saved. Please try again.',
      summary,
    };
  }
}
