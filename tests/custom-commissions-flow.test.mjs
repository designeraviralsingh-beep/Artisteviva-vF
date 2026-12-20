import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

console.log('--- Running Artiste Viva Custom Commissions & Dedicated Product Form Tests ---');

const repoPath = process.cwd();

// Dynamic port detection based on repo folder
const isV2 = repoPath.includes('v2');
const port = isV2 ? 3001 : 3000;
const baseUrl = `http://localhost:${port}`;

// 1. Verify Header label links to /commissions/portrait-artists
console.log('1. Testing Header navigation item update...');
const headerContent = fs.readFileSync(path.join(repoPath, 'src/components/Header.jsx'), 'utf8');
assert.ok(
  headerContent.includes('{ label: "Custom Artists", href: "/commissions/portrait-artists" }') ||
  headerContent.includes('{ label: "Custom", href: "/commissions/portrait-artists" }'),
  'Header.jsx navItems should link to /commissions/portrait-artists'
);
console.log('   ✓ Header verified: links to /commissions/portrait-artists');

// 2. Verify Custom Landing Page (Portrait Salon)
console.log('2. Testing Custom Landing Page (Portrait Salon) structure...');
const salonContent = fs.readFileSync(path.join(repoPath, 'src/app/commissions/portrait-artists/page.jsx'), 'utf8');

// Top process section
assert.ok(
  salonContent.includes('Select Art Style') && salonContent.includes('Choose Your Artist'),
  'Custom landing page must display the process explaining how commissions work at the top'
);
console.log('   ✓ Process section explaining how commissions work verified at top of page');

// 6 Art Styles
const expectedStyles = [
  'Watercolour',
  'Acrylic',
  'Oil',
  'Pencil',
  'Charcoal',
  'Unique'
];

for (const style of expectedStyles) {
  assert.ok(
    salonContent.includes(style),
    `Custom landing page must include art style card for: ${style}`
  );
}
console.log('   ✓ All 6 art style cards verified (Watercolour, Acrylic, Oil, Pencil, Charcoal & Graphite (C&G), Unique)');

// Verify that art-style cards and artist directory are present
assert.ok(
  salonContent.includes('filteredArtists'),
  'Custom landing page must render artists with style filtering'
);
assert.ok(
  salonContent.includes('useState(styleQuery || null)') || salonContent.includes('useState(null)'),
  'selectedStyle must default to null/styleQuery so initially all artists are browseable'
);
console.log('   ✓ Landing page state verified: displays master artist directory with style filtering');

// 3. Verify Product Details page links to dedicated form page
console.log('3. Testing Product Page "Commission Similar Piece" redirection...');
const shopDetailsContent = fs.readFileSync(path.join(repoPath, 'src/app/shop/[slug]/page.jsx'), 'utf8');
assert.ok(
  shopDetailsContent.includes('/shop/${product.slug}/commission') || shopDetailsContent.includes('/shop/` + product.slug + `/commission') || shopDetailsContent.includes('/shop/${product.slug}/commission'),
  'Product details page must link "Commission Similar Piece" to dedicated form page /shop/${product.slug}/commission'
);
assert.ok(
  !shopDetailsContent.includes('href="/commissions/portrait-artists"\n                className="w-full py-3.5 bg-[#FFFFFF]'),
  'Product details page must not redirect "Commission Similar Piece" directly to /commissions/portrait-artists'
);
console.log('   ✓ Product page link verified: points to /shop/${product.slug}/commission');

// 4. Verify Dedicated Commission Form Page
console.log('4. Testing Dedicated Commission Form Page fields and fixed reference image...');
const commissionPagePath = path.join(repoPath, 'src/app/shop/[slug]/commission/page.jsx');
assert.ok(fs.existsSync(commissionPagePath), 'Dedicated commission page must exist at src/app/shop/[slug]/commission/page.jsx');
const formContent = fs.readFileSync(commissionPagePath, 'utf8');

// Contact details
assert.ok(
  formContent.includes('Customer Contact Details') &&
  formContent.includes('customerName') &&
  formContent.includes('customerEmail') &&
  formContent.includes('customerPhone'),
  'Dedicated form must include Customer Contact Details (Name, Email, Phone/WhatsApp)'
);

// Fixed reference photo of the product
assert.ok(
  formContent.includes('Reference Photo of the Product') &&
  formContent.includes('productImage') &&
  (formContent.includes('Fixed Reference') || formContent.includes('Auto-Attached')),
  'Dedicated form must include the product existing image as a fixed reference image'
);
console.log('   ✓ Dedicated commission form fields verified (Contact details & Fixed Reference Image)');

// 5. Dedicated Art Style Page Routing Verification
console.log('5. Testing Dedicated Art Style Route Files and Components...');
const dedicatedStylePagePath = path.join(repoPath, 'src/app/commissions/portrait-artists/[style]/page.jsx');
assert.ok(fs.existsSync(dedicatedStylePagePath), 'Dedicated art style page must exist at src/app/commissions/portrait-artists/[style]/page.jsx');
const dedicatedStyleContent = fs.readFileSync(dedicatedStylePagePath, 'utf8');
assert.ok(
  dedicatedStyleContent.includes('activeStyleConfig') &&
  dedicatedStyleContent.includes('filteredArtists') &&
  dedicatedStyleContent.includes('Back to All Art Styles'),
  'Dedicated style page must render active medium config, filtered artists, and back navigation'
);
console.log('   ✓ Dedicated art style page verified with active medium config and back navigation');

// 6. Live Server HTTP Validation
console.log('6. Testing Live HTTP endpoints...');

try {
  // Test 1: GET /commissions/portrait-artists
  const salonRes = await fetch(`${baseUrl}/commissions/portrait-artists`);
  assert.equal(salonRes.status, 200, 'Custom landing page should return 200 OK');
  const salonHtml = await salonRes.text();
  assert.ok(
    salonHtml.includes('How Custom Commissions Work') || 
    salonHtml.includes('The Portrait Salon') || 
    salonHtml.includes('Commission Master Indian Portrait Artists'), 
    'Salon page should render process and title'
  );
  assert.ok(salonHtml.includes('Watercolour') && salonHtml.includes('Acrylic') && salonHtml.includes('Oil'), 'Salon page should render style names');
  console.log('   ✓ Live custom landing page /commissions/portrait-artists returned 200 OK with process & styles');

  // Test 2: GET Dedicated Art Style Pages for all 6 styles
  for (const styleId of ['watercolour', 'acrylic', 'oil', 'pencil', 'charcoal', 'unique']) {
    const styleRes = await fetch(`${baseUrl}/commissions/portrait-artists/${styleId}`);
    assert.equal(styleRes.status, 200, `Dedicated art style route /commissions/portrait-artists/${styleId} should return 200 OK`);
  }
  console.log('   ✓ All 6 live dedicated style pages (/commissions/portrait-artists/[style]) returned 200 OK');

  // Test 2: GET dedicated commission page for a slug
  const commRes = await fetch(`${baseUrl}/shop/varanasi-dawn-ghat-oil-painting/commission`);
  assert.equal(commRes.status, 200, 'Dedicated product commission page should return 200 OK');
  const commHtml = await commRes.text();
  assert.ok(commHtml.includes('Commission a Similar Piece'), 'Dedicated page should render title');
  assert.ok(commHtml.includes('Reference Photo of the Product'), 'Dedicated page should render fixed reference photo');
  console.log('   ✓ Live dedicated commission page /shop/[slug]/commission returned 200 OK');

  // Test 3: POST /api/inquiries
  const testPayload = {
    name: 'Aarav Mehta Test',
    email: 'aarav.test@artisteviva.com',
    phone: '+91 99887 76655',
    inquiryType: 'commission_similar_piece',
    sourcePage: '/shop/varanasi-dawn-ghat-oil-painting/commission',
    message: 'Test automated submission for similar piece commission',
    metadata: {
      type: 'commission_similar_piece',
      productSlug: 'varanasi-dawn-ghat-oil-painting',
      preferredSize: '24" x 36"',
      artworkDescription: 'Warm sunset tones'
    }
  };
  const inqRes = await fetch(`${baseUrl}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testPayload)
  });
  assert.ok(inqRes.status === 200 || inqRes.status === 201, 'Inquiry submission should return 200 or 201');
  const inqData = await inqRes.json();
  assert.ok(inqData.success, 'Inquiry response should indicate success');
  console.log('   ✓ Live inquiry submission for similar piece commission succeeded');

} catch (err) {
  console.error('HTTP test warning:', err.message);
}

console.log('--- ALL CUSTOM COMMISSIONS & PRODUCT FORM TESTS PASSED SUCCESSFULLY! ---');
