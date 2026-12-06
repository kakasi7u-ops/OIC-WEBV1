import test from 'node:test';
import assert from 'node:assert/strict';
import {
  enquirySchema,
  mapQueryTypeToEnquiryType,
  submitEnquiry,
} from './enquiry';

test('mapQueryTypeToEnquiryType resolves URL query aliases cleanly', () => {
  assert.equal(mapQueryTypeToEnquiryType('commission'), 'Commission a piece');
  assert.equal(mapQueryTypeToEnquiryType('visit'), 'Visit the gallery');
  assert.equal(mapQueryTypeToEnquiryType('gifting'), 'Corporate gifting');
  assert.equal(mapQueryTypeToEnquiryType('buy'), 'Buy an artwork');
  assert.equal(mapQueryTypeToEnquiryType(undefined), 'Buy an artwork');
});

test('enquirySchema requires name, consent, and at least one of phone or email', () => {
  const missingContact = enquirySchema.safeParse({
    name: 'Ananya Das',
    phone: '',
    email: '',
    enquiryType: 'Buy an artwork',
    artwork: 'Shri Jagannath Trinity',
    message: '',
    consent: true,
    website: '',
  });
  assert.equal(missingContact.success, false);

  const phoneOnly = enquirySchema.safeParse({
    name: 'Ananya Das',
    phone: '+91 98765 43210',
    email: '',
    enquiryType: 'Buy an artwork',
    artwork: 'Shri Jagannath Trinity',
    message: 'Interested in dimensions and framing.',
    consent: true,
    website: '',
  });
  assert.equal(phoneOnly.success, true);

  const emailOnly = enquirySchema.safeParse({
    name: 'Ananya Das',
    phone: '',
    email: 'ananya@example.com',
    enquiryType: 'Commission a piece',
    artwork: '',
    message: '',
    consent: true,
    website: '',
  });
  assert.equal(emailOnly.success, true);

  const noConsent = enquirySchema.safeParse({
    name: 'Ananya Das',
    phone: '',
    email: 'ananya@example.com',
    enquiryType: 'Buy an artwork',
    artwork: '',
    message: '',
    consent: false,
    website: '',
  });
  assert.equal(noConsent.success, false);
});

test('submitEnquiry blocks honeypot, routes WhatsApp/mailto when configured, and returns unavailable when null', async () => {
  const validPayload = {
    name: 'Rohan Patnaik',
    phone: '',
    email: 'rohan@example.com',
    enquiryType: 'Buy an artwork' as const,
    artwork: 'Shri Jagannath Trinity',
    message: 'Could you share price and availability?',
    consent: true,
    website: '',
  };

  const botResult = await submitEnquiry({
    ...validPayload,
    website: 'https://spam.invalid',
  });
  assert.deepEqual(botResult, { status: 'blocked', reason: 'honeypot' });

  const unavailable = await submitEnquiry(validPayload, {
    name: 'Gallery OCI',
    whatsapp: null,
    email: null,
  });
  assert.equal(unavailable.status, 'unavailable');
  if (unavailable.status === 'unavailable') {
    assert.ok(unavailable.summary.includes('Shri Jagannath Trinity'));
  }

  const viaWhatsApp = await submitEnquiry(validPayload, {
    name: 'Gallery OCI',
    whatsapp: '+91 98765 43210',
    email: 'hello@galleryoci.in',
  });
  assert.equal(viaWhatsApp.status, 'handoff');
  if (viaWhatsApp.status === 'handoff') {
    assert.equal(viaWhatsApp.channel, 'whatsapp');
    assert.ok(viaWhatsApp.url.startsWith('https://wa.me/919876543210?text='));
  }

  const viaMailto = await submitEnquiry(validPayload, {
    name: 'Gallery OCI',
    whatsapp: null,
    email: 'hello@galleryoci.in',
  });
  assert.equal(viaMailto.status, 'handoff');
  if (viaMailto.status === 'handoff') {
    assert.equal(viaMailto.channel, 'mailto');
    assert.ok(viaMailto.url.startsWith('mailto:hello@galleryoci.in?subject='));
  }
});
