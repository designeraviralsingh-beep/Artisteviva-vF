import assert from 'node:assert/strict';

async function getBaseUrl() {
  if (process.env.TEST_PORT) return `http://localhost:${process.env.TEST_PORT}`;
  try {
    const r = await fetch('http://localhost:3001/api/public/contact-settings');
    if (r.ok) return 'http://localhost:3001';
  } catch {}
  return 'http://localhost:3000';
}

async function runLiveTests() {
  const BASE_URL = await getBaseUrl();
  console.log(`--- Running Artiste Viva Live HTTP Integration & E2E Tests on ${BASE_URL} ---`);

  // 1. Public contact settings
  console.log('1. Testing GET /api/public/contact-settings...');
  const publicRes = await fetch(`${BASE_URL}/api/public/contact-settings`);
  assert.equal(publicRes.status, 200, 'Public settings must be accessible');
  const publicJson = await publicRes.json();
  assert.ok(publicJson.success, 'Response must be success');
  const publicData = publicJson.settings;
  assert.ok(publicData.contactEmail, 'Must have contactEmail');
  assert.ok(publicData.whatsappNumber, 'Must have whatsappNumber');
  assert.ok(publicData.whatsappUrl, 'Must have whatsappUrl');
  console.log('   ✓ Public contact settings returned:', publicData.contactEmail, publicData.whatsappNumber);

  // 2. Security: Unauthorized rejection (401)
  console.log('2. Testing unauthenticated rejection on owner endpoints...');
  const unauthSettingsGet = await fetch(`${BASE_URL}/api/admin/settings`);
  assert.equal(unauthSettingsGet.status, 401, 'Unauthenticated GET /api/admin/settings must return 401');

  const unauthSettingsPut = await fetch(`${BASE_URL}/api/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contactEmail: 'hacker@evil.com', whatsappNumber: '+1234567890' }),
  });
  assert.equal(unauthSettingsPut.status, 401, 'Unauthenticated PUT /api/admin/settings must return 401');

  const unauthInquiriesGet = await fetch(`${BASE_URL}/api/admin/inquiries`);
  assert.equal(unauthInquiriesGet.status, 401, 'Unauthenticated GET /api/admin/inquiries must return 401');

  const unauthInquiryPatch = await fetch(`${BASE_URL}/api/admin/inquiries/test_id`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'resolved' }),
  });
  assert.equal(unauthInquiryPatch.status, 401, 'Unauthenticated PATCH /api/admin/inquiries must return 401');
  console.log('   ✓ Server-side owner authentication strictly enforced (all returned 401)');

  // 3. Public Customer Inquiry Submission
  console.log('3. Testing public customer inquiry submission...');
  // 3a. Honeypot check (bot submission is quietly absorbed without creating records)
  const spamRes = await fetch(`${BASE_URL}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Spam Bot',
      email: 'bot@spam.com',
      message: 'Buy cheap things',
      inquiryType: 'General Inquiry',
      website_hp: 'http://spam-link.com', // Honeypot filled
    }),
  });
  assert.equal(spamRes.status, 200, 'Honeypot request gracefully returns 200 without creating entry');
  const spamJson = await spamRes.json();
  assert.equal(spamJson.id, undefined, 'Honeypot entry must not generate an ID');

  // 3b. Missing fields check
  const invalidRes = await fetch(`${BASE_URL}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Tester',
      // email missing
      message: 'Hello',
    }),
  });
  assert.equal(invalidRes.status, 400, 'Missing email must return 400');

  // 3c. Valid submission
  const validInquiryRes = await fetch(`${BASE_URL}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Live Test Customer',
      email: 'customer@livetest.com',
      phone: '+91 98765 00000',
      inquiryType: 'Commission Quote Request',
      message: 'I would like a customized charcoal sketch.',
      sourcePage: '/request-a-quote',
      metadata: { medium: 'Charcoal', size: 'A3' },
      website_hp: '', // empty honeypot
    }),
  });
  assert.equal(validInquiryRes.status, 201, 'Valid inquiry must be created with 201');
  const createdInquiry = await validInquiryRes.json();
  assert.ok(createdInquiry.id, 'Inquiry must have an id');
  console.log('   ✓ Customer inquiry successfully submitted and stored with ID:', createdInquiry.id);

  // 4. Owner Login & Cookie Capture
  console.log('4. Testing owner login...');
  const loginRes = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'owner@artisteviva.com',
      password: 'ArtisteViva@Owner2026!',
    }),
  });
  assert.equal(loginRes.status, 200, 'Owner login must return 200');
  const setCookieHeader = loginRes.headers.get('set-cookie');
  assert.ok(setCookieHeader, 'Owner login must set a session cookie');
  const cookieMatch = setCookieHeader.match(/av_admin_session=([^;]+)/);
  assert.ok(cookieMatch, 'Must find av_admin_session cookie');
  const ownerCookie = `av_admin_session=${cookieMatch[1]}`;
  console.log('   ✓ Owner login succeeded with valid session cookie');

  // 5. Authenticated Owner Inquiries Fetch
  console.log('5. Testing owner fetching inquiries...');
  const inquiriesRes = await fetch(`${BASE_URL}/api/admin/inquiries`, {
    headers: { Cookie: ownerCookie },
  });
  assert.equal(inquiriesRes.status, 200, 'Owner must be able to list inquiries');
  const inquiriesJson = await inquiriesRes.json();
  const inquiriesList = inquiriesJson.inquiries || inquiriesJson;
  assert.ok(Array.isArray(inquiriesList), 'Inquiries must be an array');
  const foundInquiry = inquiriesList.find(i => i.id === createdInquiry.id);
  assert.ok(foundInquiry, 'Recently created inquiry must be present in owner list');
  assert.equal(foundInquiry.name, 'Live Test Customer');
  assert.equal(foundInquiry.status, 'new');
  console.log('   ✓ Owner listed inquiries and found newly captured lead');

  // 6. Update Inquiry Status Lifecycle
  console.log('6. Testing inquiry status update to in_progress and resolved...');
  const patchRes1 = await fetch(`${BASE_URL}/api/admin/inquiries/${createdInquiry.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
    body: JSON.stringify({ status: 'in_progress' }),
  });
  assert.equal(patchRes1.status, 200, 'Status update must succeed');
  const patched1 = await patchRes1.json();
  assert.equal((patched1.inquiry || patched1).status, 'in_progress');

  const patchRes2 = await fetch(`${BASE_URL}/api/admin/inquiries/${createdInquiry.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
    body: JSON.stringify({ status: 'resolved' }),
  });
  assert.equal(patchRes2.status, 200, 'Status update must succeed');
  const patched2 = await patchRes2.json();
  assert.equal((patched2.inquiry || patched2).status, 'resolved');
  console.log('   ✓ Inquiry status successfully progressed to resolved');

  // 7. Update Contact Settings & verify immediate public propagation
  console.log('7. Testing owner updating contact settings and verifying live propagation...');
  const originalEmail = publicData.contactEmail;
  const originalWhatsApp = publicData.whatsappNumber;

  const updateSettingsRes = await fetch(`${BASE_URL}/api/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
    body: JSON.stringify({
      contactEmail: 'curator-test@artisteviva.com',
      whatsappNumber: '+91 99887 76655',
      defaultWhatsappMessage: 'Hello from automated live verification test!',
    }),
  });
  assert.equal(updateSettingsRes.status, 200, 'Owner must be able to update settings');
  const updatedSettingsJson = await updateSettingsRes.json();
  assert.equal(updatedSettingsJson.settings.contactEmail, 'curator-test@artisteviva.com');
  assert.equal(updatedSettingsJson.settings.whatsappNumber, '+91 99887 76655');

  // Verify public endpoint immediately reflects this change without restart
  const publicUpdatedRes = await fetch(`${BASE_URL}/api/public/contact-settings`);
  const publicUpdatedJson = await publicUpdatedRes.json();
  assert.equal(publicUpdatedJson.settings.contactEmail, 'curator-test@artisteviva.com');
  assert.equal(publicUpdatedJson.settings.whatsappNumber, '+91 99887 76655');
  assert.ok(publicUpdatedJson.settings.whatsappUrl.includes('919988776655'));
  console.log('   ✓ Contact settings updated persistently and immediately reflected publicly');

  // 8. Clean up: Delete inquiry & restore contact settings
  console.log('8. Cleaning up test inquiry and restoring default contact settings...');
  const deleteInquiryRes = await fetch(`${BASE_URL}/api/admin/inquiries/${createdInquiry.id}`, {
    method: 'DELETE',
    headers: { Cookie: ownerCookie },
  });
  assert.equal(deleteInquiryRes.status, 200, 'Inquiry deletion must succeed');

  const restoreSettingsRes = await fetch(`${BASE_URL}/api/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
    body: JSON.stringify({
      contactEmail: originalEmail,
      whatsappNumber: originalWhatsApp,
      defaultWhatsappMessage: 'Hello Artiste Viva, I would like to inquire about a custom handmade art commission.',
    }),
  });
  assert.equal(restoreSettingsRes.status, 200, 'Settings restoration must succeed');

  console.log('--- ALL LIVE INTEGRATION & E2E TESTS PASSED SUCCESSFULLY! ---');
}

runLiveTests().catch(err => {
  console.error('E2E test failed:', err);
  process.exit(1);
});
