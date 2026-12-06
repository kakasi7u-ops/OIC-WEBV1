import { NextRequest, NextResponse } from 'next/server';
import { enquirySchema } from '@/src/lib/enquiry';
import { insertEnquiry } from '@/src/db/enquiries.ts';
import { sendEnquiryEmailNotification } from '@/src/lib/notify';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { saved: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        saved: false,
        error: 'Please check the required enquiry fields and try again.',
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Reject automated submissions that populate the hidden honeypot field
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      { saved: false, error: 'Submission could not be accepted.' },
      { status: 400 }
    );
  }

  const record = {
    name: data.name,
    phone: data.phone ? data.phone : null,
    email: data.email ? data.email : null,
    enquiryType: data.enquiryType,
    artwork: data.artwork ? data.artwork : null,
    message: data.message ? data.message : null,
    consent: data.consent,
  };

  try {
    const { id } = await insertEnquiry(record);

    const notification = await sendEnquiryEmailNotification({
      id,
      ...record,
    });

    return NextResponse.json(
      {
        saved: true,
        id,
        emailNotified: notification.sent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/enquiries failed:', error);
    return NextResponse.json(
      {
        saved: false,
        error:
          'We could not save your enquiry right now. Please try again shortly.',
      },
      { status: 500 }
    );
  }
}
