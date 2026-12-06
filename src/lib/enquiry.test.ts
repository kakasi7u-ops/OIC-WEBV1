import test from 'node:test';
import assert from 'node:assert/strict';
import {
  enquirySchema,
  mapQueryTypeToEnquiryType,
  submitEnquiry,
} from './enquiry';

test('mapQueryTypeToEnquiryType resolves URL query aliases cleanly', () => {
  assert.equal(mapQueryTypeToEnquiryType(null), 'Buy an artwork');
  assert.equal(mapQueryTypeToEnquiryType('commission'), 'Commission a piece');
  assert.equal(mapQueryTypeToEnquiryType('gifting'), 'Corporate gifting');
  assert.equal(mapQueryTypeToEnquiryType('visit'), 'Visit the gallery');
  assert.equal(mapQueryTypeToEnquiryType('unknown'), 'Buy an artwork');
});

test('enquirySchema requires name, consent, and at least one of phone or email', () => {
  const missingContact = enquirySchema.safeParse({
    name: 'Ananya Mohanty',
    phone: '',
    email: '',
    enquiryType: 'Buy an artwork',
    artwork: 'Shri Jagannath Trinity',
    message: '',
    consent: true,
    website: '',
  });
  assert.equal(missingContact.success, false);

  const validPhoneOnly = enquirySchema.safeParse({
    name: 'Ananya Mohanty',
    phone: '+91 98765 43210',
    email: '',
    enquiryType: 'Commission a piece',
    artwork: '',
    message: 'Looking for a vertical scroll for our foyer.',
    consent: true,
    website: '',
  });
  assert.equal(validPhoneOnly.success, true);

  const missingConsent = enquirySchema.safeParse({
    name: 'Ananya Mohanty',
    phone: '',
    email: 'collector@example.com',
    enquiryType: 'Visit the gallery',
    artwork: '',
    message: '',
    consent: false,
    website: '',
  });
  assert.equal(missingConsent.success, false);
});

test('submitEnquiry blocks honeypot, persists via POST /api/enquiries, and never fakes success on failure', async () => {
  const basePayload = {
    name: 'Rohan Das',
    phone: '+91 98765 43210',
    email: 'rohan@example.com',
    enquiryType: 'Buy an artwork' as const,
    artwork: 'Tree of Life',
    message: 'Is this available unframed?',
    consent: true,
    website: '',
  };

  let fetchCalls = 0;
  const mockFetchSuccess = (async () => {
    fetchCalls += 1;
    return new Response(
      JSON.stringify({ saved: true, id: 'enq-123', emailNotified: false }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  }) as unknown as typeof fetch;

  // Honeypot blocks without calling backend
  const honeypotResult = await submitEnquiry(
    { ...basePayload, website: 'https://spam.example' },
    { fetchImpl: mockFetchSuccess }
  );
  assert.deepEqual(honeypotResult, { status: 'blocked', reason: 'honeypot' });
  assert.equal(fetchCalls, 0);

  // Real 201 saved response returns status === 'saved'
  const savedResult = await submitEnquiry(basePayload, {
    config: { name: 'Gallery OCI', whatsapp: null, email: null },
    fetchImpl: mockFetchSuccess,
  });
  assert.equal(savedResult.status, 'saved');
  if (savedResult.status === 'saved') {
    assert.equal(savedResult.id, 'enq-123');
    assert.equal(savedResult.emailNotified, false);
    assert.equal(savedResult.whatsappUrl, null);
  }
  assert.equal(fetchCalls, 1);

  // Server 500 error MUST NOT return saved
  const mockFetchFailure = (async () => {
    return new Response(
      JSON.stringify({ saved: false, error: 'Database unavailable' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }) as unknown as typeof fetch;

  const failedResult = await submitEnquiry(basePayload, {
    fetchImpl: mockFetchFailure,
  });
  assert.equal(failedResult.status, 'error');
});
