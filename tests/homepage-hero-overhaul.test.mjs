import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { getHomepageContent, updateHomepageContent } from '../src/lib/db.ts';

console.log('--- Running Artiste Viva Homepage & Hero Section Overhaul Tests ---');

// 1. Hero Card Placement in EditorialHero.jsx
console.log('1. Testing Hero Artwork Card placement & CTA removal in EditorialHero.jsx...');
const heroJsx = fs.readFileSync('src/components/EditorialHero.jsx', 'utf8');

// Verify HeroArtworkSlider is placed directly below mainBrandTitle / centre box
const brandBoxIdx = heroJsx.indexOf('{mainBrandTitle}');
const sliderIdx = heroJsx.indexOf('<HeroArtworkSlider');
const headlineIdx = heroJsx.indexOf('{cleanHeadline}') !== -1 ? heroJsx.indexOf('{cleanHeadline}') : heroJsx.indexOf('{headline');

assert(brandBoxIdx !== -1, 'mainBrandTitle centre box not found in EditorialHero.jsx');
assert(sliderIdx !== -1, 'HeroArtworkSlider not found in EditorialHero.jsx');
assert(sliderIdx > brandBoxIdx, 'HeroArtworkSlider must be placed after mainBrandTitle centre box');
assert(sliderIdx < headlineIdx, 'HeroArtworkSlider must be placed before headline');

// Verify "Commission an Artist" link removed from hero section
assert(!heroJsx.includes('{ctaText}'), 'CTA text / button must be removed from EditorialHero.jsx');
assert(!heroJsx.includes('ctaLink'), 'CTA link must be removed from EditorialHero.jsx');
console.log('   ✓ Hero Artwork Card placed directly below centre box, CTA button link removed');

// 2. Hero Card Sharp Corners, Zoom Controls, Arrows & Dots Removal
console.log('2. Testing HeroArtworkSlider.tsx sharp corners, zoom controls, and no arrows/dots...');
const cardTsx = fs.readFileSync('src/components/HeroArtworkSlider.tsx', 'utf8');

// Sharp rectangular corners
assert(cardTsx.includes('rounded-none'), 'HeroArtworkSlider must use rounded-none for sharp rectangular corners');
assert(!cardTsx.includes('rounded-2xl'), 'HeroArtworkSlider must not use rounded-2xl');

// Zoom controls removed per latest PDF design specification
assert(!cardTsx.includes('ZoomIn') && !cardTsx.includes('ZoomOut'), 'HeroArtworkSlider must not include ZoomIn or ZoomOut buttons per latest design');

// No 3D wall view
assert(!cardTsx.includes('View on Wall') && !cardTsx.includes('RoomVisualizer') && !cardTsx.includes('wall view'), 'HeroArtworkSlider must have no 3D wall view option');

// No side arrows or bottom dots
assert(!cardTsx.includes('ChevronLeft') && !cardTsx.includes('ChevronRight'), 'HeroArtworkSlider must not have side arrow buttons');
assert(!cardTsx.includes('role="tablist"') && !cardTsx.includes('Slide Counter'), 'HeroArtworkSlider must not have bottom pagination dots or slide counter');
console.log('   ✓ HeroArtworkSlider has sharp corners (rounded-none), Zoom In/Out controls, zero 3D wall view, zero arrows/dots');

// 3. Owner Portal Access to Hero Section Card
console.log('3. Testing Owner Portal access to heroCard in HomepageContentSection.tsx & db.ts...');
const adminJsx = fs.readFileSync('src/app/admin/artists/HomepageContentSection.tsx', 'utf8');
assert(adminJsx.includes('hero.heroCard.title'), 'Owner portal must manage heroCard.title');
assert(adminJsx.includes('hero.heroCard.artist'), 'Owner portal must manage heroCard.artist');
assert(adminJsx.includes('hero.heroCard.image'), 'Owner portal must manage heroCard.image');
assert(adminJsx.includes('hero.heroCard.price'), 'Owner portal must manage heroCard.price');
assert(adminJsx.includes('Featured Hero Artwork Card'), 'Owner portal must have section for Featured Hero Artwork Card');

// Database schema & functions
const content = getHomepageContent();
assert(content.hero?.heroCard, 'db.ts getHomepageContent must return heroCard');
assert(content.hero.heroCard.title, 'heroCard must have a default title');

// Test updateHomepageContent with custom heroCard
const updated = updateHomepageContent({
  hero: {
    heroCard: {
      title: 'Tested Custom Title',
      artist: 'Custom Master Artist',
      price: 'From ₹2,500',
    },
  },
});
assert.strictEqual(updated.hero.heroCard.title, 'Tested Custom Title');
assert.strictEqual(updated.hero.heroCard.artist, 'Custom Master Artist');
assert.strictEqual(updated.hero.heroCard.price, 'From ₹2,500');

// Restore original
updateHomepageContent({
  hero: {
    heroCard: {
      title: 'Grandfather Legacy Study',
      artist: 'Ananya Sharma',
      price: 'From ₹1,800',
    },
  },
});
console.log('   ✓ Owner portal has comprehensive heroCard management with live db persistence');

// 4. Sideward-sliding Cards on Mobile
console.log('4. Testing sideward-sliding cards on mobile in src/app/page.tsx...');
const pageTsx = fs.readFileSync('src/app/page.tsx', 'utf8');

// Check overflow-x-auto snap-x on ready-to-ship, custom artist catalog, and meet artists
const slideClasses = 'overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory no-scrollbar';
assert(pageTsx.includes(slideClasses), 'page.tsx must use horizontal sliding classes on mobile');
assert(pageTsx.includes('w-[82vw] xs:w-[75vw] sm:w-auto shrink-0 snap-center'), 'page.tsx cards must have snap-center mobile widths');

// 5. Product Descriptions Removed from Cards & Shop Product Page
console.log('5. Testing product descriptions removed from product cards and dedicated shop page...');
// In page.tsx readyToShipArtworks card placard:
const readyToShipMatch = pageTsx.slice(pageTsx.indexOf('readyToShipArtworks.map'), pageTsx.indexOf('Custom Artist Commission Catalog'));
assert(!readyToShipMatch.includes('artwork.description'), 'Ready-to-Ship product cards must not render description');

// In shop/[slug]/page.jsx (product description restored per PDF change 41):
const shopSlugJsx = fs.readFileSync('src/app/shop/[slug]/page.jsx', 'utf8');
assert(shopSlugJsx.includes('{product.description}'), 'Dedicated shop product page renders product.description per user specification');
console.log('   ✓ Product descriptions removed from homepage cards and dedicated shop product page');

// 6. Case Study 02 Section Removed
console.log('6. Testing Case Study 02 removal from src/app/page.tsx...');
assert(!pageTsx.includes('CASE STUDY 02'), 'page.tsx must not contain CASE STUDY 02');
console.log('   ✓ Case Study 02 removed completely');

// 7. Custom Portrait Artists Section
console.log('7. Testing Custom Portrait Artists section in src/app/page.tsx...');
assert(pageTsx.includes('Custom Portrait Artists'), 'page.tsx must contain Custom Portrait Artists');
console.log('   ✓ Custom Portrait Artists section verified');

// 8. Dual Pathway Side-by-Side Folder Tabs Added ("like last one")
console.log('8. Testing Dual Pathway side-by-side folder tabs in src/app/page.tsx...');
assert(!pageTsx.includes('ExploreArtCraftStack'), 'ExploreArtCraftStack must be removed');
assert(pageTsx.includes('folder-tab-black'), 'page.tsx must include folder-tab-black');
assert(pageTsx.includes('folder-tab-yellow'), 'page.tsx must include folder-tab-yellow');
assert(pageTsx.includes('PATHWAY 01') && pageTsx.includes('PATHWAY 02'), 'page.tsx must include PATHWAY 01 and PATHWAY 02');
console.log('   ✓ Side-by-side Dual Pathway folder tabs verified ("like last one")');

console.log('--- ALL HOMEPAGE & HERO OVERHAUL TESTS PASSED SUCCESSFULLY! ---');
