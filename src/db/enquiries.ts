import { randomUUID } from 'node:crypto';
import { db } from './index.ts';
import { enquiries } from './schema.ts';

export interface CreateEnquiryInput {
  name: string;
  phone: string | null;
  email: string | null;
  enquiryType: string;
  artwork: string | null;
  message: string | null;
  consent: boolean;
}

/**
 * Inserts an enquiry row into PostgreSQL.
 * Deliberately omits .returning() because `enquiries` enforces INSERT-only RLS
 * with no public SELECT policy.
 */
export async function insertEnquiry(
  input: CreateEnquiryInput
): Promise<{ id: string }> {
  const id = randomUUID();
  try {
    await db.insert(enquiries).values({
      id,
      name: input.name,
      phone: input.phone,
      email: input.email,
      enquiryType: input.enquiryType,
      artwork: input.artwork,
      message: input.message,
      consent: input.consent,
    });
    return { id };
  } catch (error) {
    console.error('Database enquiry insert failed:', error);
    throw new Error('Could not save your enquiry right now. Please try again later.', {
      cause: error,
    });
  }
}
