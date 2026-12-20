import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { 
  getAllReviews, 
  toggleReviewHomepage, 
  updateReviewStatus,
  getRecentCustomerReviews 
} from '../src/lib/db.ts';

console.log('--- Running Owner Portal, Support, Reviews & Appearance Tests ---');

// 1. Owner Portal Primary Tabs & Ordering
console.log('1. Testing Owner Portal Tab Names and Positions in AdminArtistsManager.tsx...');
const adminManagerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/AdminArtistsManager.tsx'), 'utf8');

assert.ok(adminManagerCode.includes('<span>Custom Orders</span>'), 'Must have Custom Orders tab');
assert.ok(!adminManagerCode.includes('<span>Custom Portraits</span>'), 'Must NOT have Custom Portraits tab');
assert.ok(adminManagerCode.includes('<span>Artist Applications</span>'), 'Must have Artist Applications tab');
assert.ok(!adminManagerCode.includes('<span>Portrait Applications</span>'), 'Must NOT have Portrait Applications tab');
assert.ok(adminManagerCode.includes('<span>Artist Profiles ('), 'Must have Artist Profiles tab');
assert.ok(!adminManagerCode.includes('<span>Portrait Artists ('), 'Must NOT have Portrait Artists tab');
assert.ok(adminManagerCode.includes('<span>Artisan Applications</span>'), 'Must have Artisan Applications tab');
assert.ok(!adminManagerCode.includes('<span>Shop Artisan Apps</span>'), 'Must NOT have Shop Artisan Apps tab');
assert.ok(adminManagerCode.includes('<span>Artisan Profiles ('), 'Must have Artisan Profiles tab');
assert.ok(adminManagerCode.includes('<span>Reviews ('), 'Must have Reviews tab');
assert.ok(adminManagerCode.includes('<span>Support</span>'), 'Must have Support tab (formerly Customer Inquiries)');
assert.ok(adminManagerCode.includes('<span>Reported Issues</span>'), 'Must have Reported Issues tab');
assert.ok(adminManagerCode.includes('<span>Contact Settings</span>'), 'Must have Contact Settings tab');

// Check ordering: Artist Profiles must appear BEFORE Artisan Applications
const artistProfilesIdx = adminManagerCode.indexOf('<span>Artist Profiles (');
const artisanAppsIdx = adminManagerCode.indexOf('<span>Artisan Applications</span>');
assert.ok(artistProfilesIdx < artisanAppsIdx, 'Artist Profiles must appear BEFORE Artisan Applications');

// Check ordering: Reported Issues must appear BEFORE Contact Settings
const issuesIdx = adminManagerCode.indexOf('<span>Reported Issues</span>');
const settingsIdx = adminManagerCode.indexOf('<span>Contact Settings</span>');
assert.ok(issuesIdx < settingsIdx, 'Reported Issues must appear directly before Contact Settings');

console.log('   ✓ Owner Portal tabs ordering and renaming verified.');

// 2. Confirmed Custom Orders next to Rejected Requests
console.log('2. Testing CustomOrdersSection confirmed tab position...');
const customOrdersCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/CustomOrdersSection.tsx'), 'utf8');
const rejectedIdx = customOrdersCode.indexOf('id: "rejected"');
const confirmedIdx = customOrdersCode.indexOf('id: "confirmed_register"');
assert.ok(rejectedIdx !== -1 && confirmedIdx !== -1, 'Both rejected and confirmed tabs must exist');
assert.ok(Math.abs(rejectedIdx - confirmedIdx) < 800, 'Confirmed Custom Orders must be placed directly adjacent to Rejected Requests');
console.log('   ✓ Confirmed Custom Orders tab is directly adjacent to Rejected Requests.');

// 3. Customer Inquiries Reference Photos
console.log('3. Testing Reference Photos display in InquiriesSection.tsx...');
const inquiriesCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/InquiriesSection.tsx'), 'utf8');
assert.ok(inquiriesCode.includes('previewPhoto'), 'Must include previewPhoto modal state for uploaded reference images');
assert.ok(inquiriesCode.includes('Customer Uploads & Reference Photos') || inquiriesCode.includes('Reference Photos'), 'Must display Customer Uploads & Reference Photos section');
console.log('   ✓ Reference photos and attachments are properly rendered in InquiriesSection.');

// 4. Reported Issues Subsections
console.log('4. Testing Reported Issues subsections (All, Not Resolved, Resolved)...');
const issuesSectionCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/ReportedIssuesSection.tsx'), 'utf8');
assert.ok(issuesSectionCode.includes('setCurrentTab("all")'), 'Must have All subsection');
assert.ok(issuesSectionCode.includes('setCurrentTab("not_resolved")'), 'Must have Not Resolved subsection');
assert.ok(issuesSectionCode.includes('setCurrentTab("resolved")'), 'Must have Resolved subsection');
console.log('   ✓ Reported Issues subsections (All, Not Resolved, Resolved) verified.');

// 5. Reviews Management in Database and Owner Portal
console.log('5. Testing Reviews Management (show_on_homepage, artist vs product)...');
const reviews = getAllReviews();
assert.ok(Array.isArray(reviews), 'getAllReviews must return an array');
if (reviews.length > 0) {
  const firstRev = reviews[0];
  const initialFlag = firstRev.showOnHomepage !== false;
  // Toggle
  toggleReviewHomepage(firstRev.id, !initialFlag);
  const updatedRev = getAllReviews().find(r => r.id === firstRev.id);
  assert.strictEqual(updatedRev?.showOnHomepage, !initialFlag, 'showOnHomepage toggle must persist');
  // Restore
  toggleReviewHomepage(firstRev.id, initialFlag);
}
const reviewsSectionCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/ReviewsManagerSection.tsx'), 'utf8');
assert.ok(reviewsSectionCode.includes("activeSubsection === 'artist'"), 'Must filter by artist reviews');
assert.ok(reviewsSectionCode.includes("activeSubsection === 'product'"), 'Must filter by product reviews');
assert.ok(reviewsSectionCode.includes("activeSubsection === 'homepage'"), 'Must filter by homepage featured reviews');
assert.ok(reviewsSectionCode.includes('handleToggleHomepage'), 'Must allow toggling homepage display');
console.log('   ✓ Reviews management, separation, and homepage toggle verified.');

// 6. Header & Footer Appearance
console.log('6. Testing Header & Footer ThemeToggle and Concierge removal...');
const headerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Header.jsx'), 'utf8');
assert.ok(!headerCode.includes('<ThemeToggle'), 'ThemeToggle must be removed from Header');
assert.ok(!headerCode.includes('Concierge & Contact'), 'Concierge must be removed from Header navigation');
assert.ok(headerCode.includes('Support & Contact'), 'Header navigation must use Support & Contact');

const footerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.jsx'), 'utf8');
assert.ok(footerCode.includes('direction="up"'), 'Footer ThemeToggle must open upwards with direction="up"');
assert.ok(!footerCode.includes('>Concierge<') && !footerCode.includes('"Concierge"'), 'Concierge must not be displayed in Footer');

const themeToggleCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ThemeToggle.jsx'), 'utf8');
assert.ok(themeToggleCode.includes('direction = "down"'), 'ThemeToggle must accept direction prop');
assert.ok(themeToggleCode.includes('bottom-full mb-2 origin-bottom-right'), 'ThemeToggle must position dropdown upwards when direction="up"');
console.log('   ✓ Header and Footer appearance verified.');

// 7. Let\'s Talk Section & Sticky Notes
console.log('7. Testing Let\'s Talk only on Homepage & Sticky Note Adjustments...');
const storeProviderCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/StoreProvider.jsx'), 'utf8');
assert.ok(storeProviderCode.includes('const isHomepage = pathname === \'/\';'), 'Must check isHomepage');
assert.ok(storeProviderCode.includes('{isHomepage && <LetsTalkContactSection />}'), 'LetsTalkContactSection must ONLY be mounted on homepage');

const reviewsComponentCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ReviewsSection.jsx'), 'utf8');
assert.ok(!reviewsComponentCode.includes('OVERLAPPING PERIWINKLE STICKY NOTE'), 'Reviews section must NOT have overlapping sticky note');

const letsTalkComponentCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/LetsTalkContactSection.tsx'), 'utf8');
assert.ok(letsTalkComponentCode.includes('pt-14 sm:pt-16'), 'Must give card adequate top padding so sticky note never covers text');
console.log('   ✓ Let\'s Talk homepage exclusivity and sticky note positioning verified.');

// 8. Contact Form Photo Uploads
console.log('8. Testing Photo Uploads in Contact Forms...');
const contactPageCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/contact/page.jsx'), 'utf8');
assert.ok(contactPageCode.includes('uploadedPhotos'), 'Contact page must handle uploadedPhotos');
assert.ok(contactPageCode.includes('handlePhotoUpload'), 'Contact page must provide photo upload handlers');
assert.ok(contactPageCode.includes('Attach Reference Photos') || contactPageCode.includes('Upload Photos'), 'Contact forms must display Attach Reference Photos / Upload Photos button');
console.log('   ✓ Contact forms photo uploads verified.');

console.log('--- All Owner Portal, Support, Reviews & Appearance Tests Passed! ---');
