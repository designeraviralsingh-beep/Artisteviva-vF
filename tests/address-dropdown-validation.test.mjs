import fs from 'node:fs';
import assert from 'node:assert';
import {
  INDIAN_STATES,
  getCitiesForState,
  isValidIndianPincodeFormat,
  isPincodeValidForState,
  validateIndianAddress,
} from '../src/lib/indiaLocations.ts';

console.log('--- Running Address Dropdown & Validation Tests ---');

// 1. Canonical States & Cities coverage
console.log('1. Checking canonical Indian States/UTs and cascading cities...');
assert(INDIAN_STATES.length >= 35, 'Expected all Indian states and UTs');
assert(getCitiesForState('Maharashtra').includes('Mumbai'), 'Maharashtra must include Mumbai');
assert(getCitiesForState('Karnataka').includes('Bengaluru'), 'Karnataka must include Bengaluru');
assert(getCitiesForState('Goa').includes('Panaji'), 'Goa must include Panaji');
console.log('   ✓ State and cascading city lists verified');

// 2. PIN format & State prefix verification (including 3-digit exceptions like 403 Goa)
console.log('2. Checking Indian PIN format and State-PIN matching...');
assert.strictEqual(isValidIndianPincodeFormat('400001'), true);
assert.strictEqual(isValidIndianPincodeFormat('12345'), false);
assert.strictEqual(isValidIndianPincodeFormat('000001'), false);
assert.strictEqual(isValidIndianPincodeFormat('40000a'), false);
assert.strictEqual(isPincodeValidForState('400001', 'Maharashtra'), true);
assert.strictEqual(isPincodeValidForState('110001', 'Maharashtra'), false);
assert.strictEqual(isPincodeValidForState('403001', 'Goa'), true);
assert.strictEqual(isPincodeValidForState('403001', 'Maharashtra'), false);
console.log('   ✓ PIN prefix & state alignment checks verified');

// 3. Full address validator catches garbage / mismatched inputs
console.log('3. Checking full validateIndianAddress rejections...');
const badStreet = validateIndianAddress({
  streetAddress: '123',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
});
assert.strictEqual(badStreet.valid, false);

const badState = validateIndianAddress({
  streetAddress: 'Flat 4B, Marine Drive',
  city: 'Mumbai',
  state: 'India',
  pincode: '400001',
});
assert.strictEqual(badState.valid, false);

const mismatchedPin = validateIndianAddress({
  streetAddress: 'Flat 4B, Marine Drive',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '110001',
});
assert.strictEqual(mismatchedPin.valid, false);

const goodAddr = validateIndianAddress({
  streetAddress: 'Flat 4B, Marine Drive',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
});
assert.strictEqual(goodAddr.valid, true);
console.log('   ✓ Invalid address rejection & valid address approval verified');

// 4. Verify all 4 forms use AddressDropdownFields & validateIndianAddress
console.log('4. Checking UI forms use AddressDropdownFields & validateIndianAddress...');
for (const file of [
  'src/components/CartDrawer.jsx',
  'src/app/dashboard/page.jsx',
  'src/components/PortraitArtistRegistrationForm.tsx',
  'src/components/ShopSellerRegistrationForm.tsx',
]) {
  const content = fs.readFileSync(file, 'utf8');
  assert(content.includes('AddressDropdownFields'), `${file} must render AddressDropdownFields`);
  assert(content.includes('validateIndianAddress'), `${file} must validate with validateIndianAddress`);
}
console.log('   ✓ All 4 forms integrated with dropdown selector & validator');

// 5. Verify /api/shop/checkout rejects bad PIN / mismatched State-PIN cleanly
console.log('5. Testing live /api/shop/checkout validation...');
const baseUrl = `http://localhost:${process.env.TEST_PORT || 3000}`;
try {
  const badPinRes = await fetch(`${baseUrl}/api/shop/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Test Buyer',
      customerEmail: 'buyer.addr.test@example.com',
      shippingAddress: '12 MG Road, Camp',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '123',
      items: [{ id: 'test-1', title: 'Test Art', price: 1000, quantity: 1 }],
    }),
  });
  assert.strictEqual(badPinRes.status, 400, 'Bad PIN must be rejected with 400');

  const mismatchRes = await fetch(`${baseUrl}/api/shop/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Test Buyer',
      customerEmail: 'buyer.addr.test@example.com',
      shippingAddress: '12 MG Road, Camp',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '110001',
      items: [{ id: 'test-1', title: 'Test Art', price: 1000, quantity: 1 }],
    }),
  });
  assert.strictEqual(mismatchRes.status, 400, 'State-PIN mismatch must be rejected with 400');
  console.log('   ✓ Live /api/shop/checkout validation passed');
} catch (err) {
  if (err?.cause?.code === 'ECONNREFUSED') {
    console.log('   (Skipped live API check — dev server not running)');
  } else {
    throw err;
  }
}

console.log('--- ALL ADDRESS DROPDOWN & VALIDATION TESTS PASSED SUCCESSFULLY! ---');
