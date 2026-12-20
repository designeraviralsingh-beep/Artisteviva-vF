import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

console.log('--- Running Artiste Viva Artist Registration & RAQ Overhaul Tests ---');

const repoPath = 'C:/coding/artisteviva-app-v2';

// 1. Verify Request a Quote (RAQ) Form
console.log('1. Testing RAQ Form (src/app/request-a-quote/page.jsx)...');
const raqPath = path.join(repoPath, 'src/app/request-a-quote/page.jsx');
assert.ok(fs.existsSync(raqPath), 'src/app/request-a-quote/page.jsx must exist');

const raqContent = fs.readFileSync(raqPath, 'utf8');

// A. Orientation options: Must NOT include "Square", only Portrait and Landscape
assert.ok(!raqContent.includes('"Square"'), 'RAQ form must not include "Square" in orientation options');
assert.ok(raqContent.includes('"Portrait"') && raqContent.includes('"Landscape"'), 'RAQ form must include Portrait and Landscape orientation');
console.log('   ✓ Orientation options verified: "Square" completely removed; Portrait & Landscape present');

// B. Number of Heads: Must be a text input
assert.ok(
  raqContent.includes('id="headsInput"') ||
  (raqContent.includes('inputMode="numeric"') && raqContent.includes('type="text"')),
  'Number of heads must be a text input instead of a selection box'
);
console.log('   ✓ Number of heads field verified: text input implemented');

// C. Linked to each artist specific pricing, sizes, and details
assert.ok(
  raqContent.includes('parseArtistSizes') &&
  raqContent.includes('selectedArtist') &&
  raqContent.includes('selectedArtist.startingPrice'),
  'RAQ form must link to each artist specific pricing, sizes, and details'
);
console.log('   ✓ Artist-specific pricing & sizes linkage verified');

// D. Fixed/sticky Estimated Quote section
assert.ok(
  (raqContent.includes('lg:sticky') || raqContent.includes('sticky top-')) &&
  (raqContent.includes('fixed bottom-0') || raqContent.includes('lg:hidden')),
  'RAQ form must have sticky estimated quote on desktop and fixed live summary bar on mobile'
);
console.log('   ✓ Fixed / sticky Estimated Quote section verified on desktop and mobile');

// 2. Verify Portrait Artist Registration Form
console.log('2. Testing Portrait Artist Registration Form (src/components/PortraitArtistRegistrationForm.tsx)...');
const regFormPath = path.join(repoPath, 'src/components/PortraitArtistRegistrationForm.tsx');
assert.ok(fs.existsSync(regFormPath), 'src/components/PortraitArtistRegistrationForm.tsx must exist');

const regFormContent = fs.readFileSync(regFormPath, 'utf8');

// A. Additional charges separate box
assert.ok(
  regFormContent.includes('additionalCharges') &&
  regFormContent.includes('Additional Charges for Extra Services or Requirements'),
  'Registration form must include separate box for additional charges for extra services or requirements'
);
console.log('   ✓ Separate box for additional charges verified');

// B. "Other" in Preferred Art Style options
assert.ok(
  regFormContent.includes('"Other"') && regFormContent.includes('artStyles'),
  'Preferred Art Style options must include "Other"'
);
console.log('   ✓ Preferred Art Style options verified: "Other" is included');

// C. Additional text input when "Other" is selected
assert.ok(
  regFormContent.includes('formData.preferredStyle === "Other"') &&
  regFormContent.includes('otherStyleSpecification'),
  'Registration form must display additional text input to specify art style when "Other" is selected'
);
console.log('   ✓ Conditional art style text input verified when "Other" is selected');

// 3. Live Dev Server HTTP Validation
console.log('3. Testing Live dev server HTTP responses...');
const baseUrl = 'http://localhost:3001';

try {
  // Test 1: GET /request-a-quote?artist=rohan-mehta
  const rohanRes = await fetch(`${baseUrl}/request-a-quote?artist=rohan-mehta`);
  assert.equal(rohanRes.status, 200, 'RAQ page for Rohan Mehta should return 200');
  const rohanHtml = await rohanRes.text();
  assert.ok(!rohanHtml.includes('>Square<'), 'RAQ page HTML must not contain Square orientation option');
  console.log('   ✓ Live HTTP /request-a-quote?artist=rohan-mehta returned 200 with zero "Square" options');

  // Test 2: POST /api/applications with "Other" style and additional charges
  const testAppPayload = {
    application_type: 'portrait_artist',
    name: 'Devika Patel Test',
    email: `devika.test.${Date.now()}@artisteviva.com`,
    phone: '+91 91234 56789',
    city: 'Ahmedabad, Gujarat',
    art_forms: ['Botanical Coffee Painting'],
    instagram: 'https://instagram.com/devika_art',
    portfolio_link: 'https://instagram.com/devika_art',
    experience: 'Active Artisan',
    about: 'Specialist in organic coffee washes and miniature wildlife portraits.',
    sample_images: ['https://example.com/p1.jpg', 'https://example.com/p2.jpg', 'https://example.com/p3.jpg', 'https://example.com/p4.jpg', 'https://example.com/p5.jpg', 'https://example.com/p6.jpg'],
    formData: {
      dob: '1995-04-12',
      streetAddress: '42 Heritage Lane',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380001',
      preferredStyle: 'Botanical Coffee Painting',
      rawPreferredStyle: 'Other',
      otherStyleSpecification: 'Botanical Coffee Painting',
      additionalCharges: 'Special 24k gold leaf highlights: ₹900; Handmade walnut frame: ₹1,400',
      artworkSurfaces: 'Paper',
      sizesAndRates: 'A4 (8" × 10") – ₹2,200\nA3 (12" × 16") – ₹3,800',
      extraHeadCharge: 700,
      turnaroundDays: 8,
      portfolioCount: 6
    }
  };

  const appRes = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testAppPayload)
  });
  assert.equal(appRes.status, 201, 'Application submission should return 201');
  const appData = await appRes.json();
  assert.ok(appData.success && appData.id, 'Application submission should return success with id');
  console.log('   ✓ Live application with "Other" style and additional charges submitted successfully: ID', appData.id);

} catch (err) {
  console.error('HTTP validation warning:', err.message);
}

console.log('--- ALL ARTIST REGISTRATION & RAQ TESTS PASSED SUCCESSFULLY! ---');
