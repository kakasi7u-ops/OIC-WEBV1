import { siteConfig } from '@/src/config/site';

export interface EnquiryNotificationPayload {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  enquiryType: string;
  artwork: string | null;
  message: string | null;
}

export interface NotificationResult {
  sent: boolean;
  configured: boolean;
}

/**
 * Sends a real client email notification via Resend when RESEND_API_KEY,
 * ENQUIRY_NOTIFY_EMAIL (or siteConfig.email), and ENQUIRY_FROM_EMAIL are configured.
 * Never fakes delivery when credentials are absent.
 */
export async function sendEnquiryEmailNotification(
  payload: EnquiryNotificationPayload
): Promise<NotificationResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient =
    process.env.ENQUIRY_NOTIFY_EMAIL?.trim() || siteConfig.email?.trim() || '';
  const fromAddress = process.env.ENQUIRY_FROM_EMAIL?.trim();

  if (!apiKey || !recipient || !fromAddress) {
    return { sent: false, configured: false };
  }

  const subject = payload.artwork
    ? `New ${payload.enquiryType}: ${payload.artwork} — ${siteConfig.name}`
    : `New ${payload.enquiryType} — ${siteConfig.name}`;

  const textLines = [
    `New enquiry received for ${siteConfig.name}`,
    `Reference ID: ${payload.id}`,
    `Type: ${payload.enquiryType}`,
    payload.artwork ? `Artwork: ${payload.artwork}` : null,
    `Name: ${payload.name}`,
    payload.phone ? `Phone: ${payload.phone}` : null,
    payload.email ? `Email: ${payload.email}` : null,
    payload.message ? `\nMessage:\n${payload.message}` : null,
  ].filter((line): line is string => Boolean(line));

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: payload.email ?? undefined,
        subject,
        text: textLines.join('\n'),
      }),
    });

    if (!response.ok) {
      console.error(
        'Enquiry email notification failed with status:',
        response.status
      );
      return { sent: false, configured: true };
    }

    return { sent: true, configured: true };
  } catch (error) {
    console.error('Enquiry email notification error:', error);
    return { sent: false, configured: true };
  }
}
