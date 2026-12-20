import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { 
  getPaymentSettings, 
  getPublicPaymentSettings, 
  updatePaymentSettings 
} from '../src/lib/db.ts';

console.log('--- Running Owner Portal Editable Payment Options Tests ---');

const repoPath = process.cwd();
const isV2 = repoPath.includes('v2');
let port = Number(process.env.TEST_PORT) || (isV2 ? 3001 : 3000);
try {
  const probe = await fetch(`http://localhost:${port}/api/public/payment-settings`);
  if (!probe.ok) throw new Error('not ok');
} catch {
  port = port === 3001 ? 3000 : 3001;
}
const baseUrl = `http://localhost:${port}`;

// 1. Test Database Operations & Security
console.log('1. Testing Payment Settings Database Operations and Data Masking...');
const initialSettings = getPaymentSettings();
assert.ok(initialSettings, 'Initial payment settings must exist');
assert.equal(typeof initialSettings.razorpayEnabled, 'boolean', 'razorpayEnabled must be boolean');
assert.equal(initialSettings.bankTransferEnabled, false, 'Non-Razorpay bank transfer must be disabled');
assert.equal(initialSettings.codEnabled, false, 'Non-Razorpay COD must be disabled');
assert.ok(initialSettings.razorpayKeyId, 'razorpayKeyId must be set');
assert.ok(initialSettings.currency === 'INR', 'Default currency must be INR');

// Verify public masking
const publicSettings = getPublicPaymentSettings();
assert.ok(!('razorpayKeySecret' in publicSettings), 'Public payment settings MUST NOT expose razorpayKeySecret');
assert.ok('razorpayKeyId' in publicSettings, 'Public payment settings should expose public razorpayKeyId');
console.log('   ✓ Database operations & public secret masking verified');

// 2. Test Payment Settings Updates in DB
console.log('2. Testing updatePaymentSettings()...');
const updatedInDb = updatePaymentSettings({
  razorpayKeyId: 'rzp_test_UpdatedKey2026',
  depositPercentage: 50,
  bankTransferEnabled: true,
  codEnabled: true,
});
assert.equal(updatedInDb.razorpayKeyId, 'rzp_test_UpdatedKey2026', 'Razorpay Key ID should be updated');
assert.equal(updatedInDb.depositPercentage, 50, 'Escrow deposit percentage should be updated');
assert.equal(updatedInDb.bankTransferEnabled, false, 'bankTransferEnabled must stay disabled');
assert.equal(updatedInDb.codEnabled, false, 'codEnabled must stay disabled');

// Revert back to exact original DB snapshot
updatePaymentSettings({
  razorpayEnabled: initialSettings.razorpayEnabled,
  razorpayKeyId: initialSettings.razorpayKeyId,
  razorpayKeySecret: initialSettings.razorpayKeySecret,
  depositPercentage: initialSettings.depositPercentage,
});
console.log('   ✓ updatePaymentSettings() persistence and rollback verified');

// 3. Test Owner Portal Component Files & Tabs
console.log('3. Testing Owner Portal Component Files and Tabs...');
const sectionPath = path.join(repoPath, 'src/app/admin/artists/PaymentSettingsSection.tsx');
assert.ok(fs.existsSync(sectionPath), 'PaymentSettingsSection.tsx must exist');
const sectionContent = fs.readFileSync(sectionPath, 'utf8');
assert.ok(sectionContent.includes('Razorpay Online Payment Gateway'), 'Must contain Razorpay configuration section');
assert.ok(!sectionContent.includes('Cash on Delivery (COD)'), 'Must NOT contain Cash on Delivery option');
assert.ok(!sectionContent.includes('Direct Bank Wire Transfer'), 'Must NOT contain Direct Bank Wire option');
assert.ok(sectionContent.includes('Commission Escrow Policy'), 'Must contain Escrow policy section');

const managerPath = path.join(repoPath, 'src/app/admin/artists/AdminArtistsManager.tsx');
const managerContent = fs.readFileSync(managerPath, 'utf8');
assert.ok(managerContent.includes('Payment Settings'), 'AdminArtistsManager must render Payment Settings tab button');
assert.ok(managerContent.includes('<PaymentSettingsSection'), 'AdminArtistsManager must render PaymentSettingsSection component');
console.log('   ✓ Owner Portal PaymentSettingsSection component & tab button verified');

// 4. Test Live HTTP API Endpoints
console.log(`4. Testing Live HTTP API Endpoints on ${baseUrl}...`);

try {
  // Test Public Endpoint
  const pubRes = await fetch(`${baseUrl}/api/public/payment-settings`);
  assert.equal(pubRes.status, 200, 'GET /api/public/payment-settings must return 200');
  const pubData = await pubRes.json();
  assert.ok(pubData.success, 'Public response must indicate success');
  assert.ok(pubData.settings, 'Public settings object must be returned');
  assert.ok(!('razorpayKeySecret' in pubData.settings), 'Public API must never expose razorpayKeySecret');
  console.log('   ✓ GET /api/public/payment-settings returned 200 without exposing secrets');

  // Test Admin Endpoint Unauthenticated (Should be rejected with 401)
  const unauthRes = await fetch(`${baseUrl}/api/admin/payment-settings`);
  assert.equal(unauthRes.status, 401, 'Unauthenticated GET /api/admin/payment-settings must return 401');

  const unauthPut = await fetch(`${baseUrl}/api/admin/payment-settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ razorpayKeyId: 'attacker_key' }),
  });
  assert.equal(unauthPut.status, 401, 'Unauthenticated PUT /api/admin/payment-settings must return 401');
  console.log('   ✓ Unauthenticated access strictly blocked with 401 Unauthorized');

  // Login as Owner
  const ownerEmail = process.env.OWNER_EMAIL || 'owner@artisteviva.com';
  const ownerPassword = process.env.OWNER_PASSWORD || 'ArtisteViva@Owner2026!';
  const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ownerEmail, password: ownerPassword }),
  });
  assert.equal(loginRes.status, 200, 'Owner login must return 200');
  const cookieHeader = loginRes.headers.get('set-cookie');
  assert.ok(cookieHeader, 'Owner login must set session cookie');
  const sessionCookie = cookieHeader.split(';')[0];

  // Test Authenticated Admin GET
  const adminGetRes = await fetch(`${baseUrl}/api/admin/payment-settings`, {
    headers: { Cookie: sessionCookie },
  });
  assert.equal(adminGetRes.status, 200, 'Authenticated GET /api/admin/payment-settings must return 200');
  const adminGetData = await adminGetRes.json();
  assert.ok(adminGetData.success, 'Admin GET response must be successful');
  assert.ok(adminGetData.settings.razorpayKeySecret, 'Admin GET response must include razorpayKeySecret for editing');
  const originalLiveSettings = adminGetData.settings;
  console.log('   ✓ Authenticated Owner GET /api/admin/payment-settings returned full settings');

  // Test Authenticated Admin PUT (Update Razorpay payment options)
  const updatePayload = {
    razorpayEnabled: true,
    razorpayKeyId: 'rzp_test_EditedKey2026',
    upiEnabled: true,
    cardsEnabled: true,
    netbankingEnabled: true,
    bankTransferEnabled: true,
    codEnabled: true,
    depositPercentage: 50,
  };

  const adminPutRes = await fetch(`${baseUrl}/api/admin/payment-settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: sessionCookie,
    },
    body: JSON.stringify(updatePayload),
  });
  assert.equal(adminPutRes.status, 200, 'Authenticated PUT /api/admin/payment-settings must return 200');
  const adminPutData = await adminPutRes.json();
  assert.ok(adminPutData.success, 'Admin PUT response must indicate success');
  assert.equal(adminPutData.settings.razorpayKeyId, 'rzp_test_EditedKey2026', 'Razorpay key ID should reflect edited value');
  assert.equal(adminPutData.settings.depositPercentage, 50, 'Deposit percentage should reflect edited value');
  assert.equal(adminPutData.settings.bankTransferEnabled, false, 'Bank transfer must remain disabled');
  assert.equal(adminPutData.settings.codEnabled, false, 'COD must remain disabled');
  console.log('   ✓ Authenticated Owner PUT /api/admin/payment-settings updated Razorpay options in real-time');

  // Restore exact pre-test configuration (never overwrite owner's custom Razorpay keys)
  await fetch(`${baseUrl}/api/admin/payment-settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: sessionCookie,
    },
    body: JSON.stringify({
      razorpayEnabled: originalLiveSettings.razorpayEnabled,
      razorpayKeyId: originalLiveSettings.razorpayKeyId,
      razorpayKeySecret: originalLiveSettings.razorpayKeySecret,
      upiEnabled: originalLiveSettings.upiEnabled,
      cardsEnabled: originalLiveSettings.cardsEnabled,
      netbankingEnabled: originalLiveSettings.netbankingEnabled,
      depositPercentage: originalLiveSettings.depositPercentage,
      escrowBadgeEnabled: originalLiveSettings.escrowBadgeEnabled,
    }),
  });
  console.log('   ✓ Restored exact pre-test payment configuration');

} catch (err) {
  console.error('HTTP test warning:', err.message);
  throw err;
}

console.log('🎉 ALL OWNER PORTAL EDITABLE PAYMENT OPTIONS TESTS PASSED! 🎉');
