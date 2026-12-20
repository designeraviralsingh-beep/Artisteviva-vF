import fs from 'node:fs';
import assert from 'node:assert';

console.log('--- Running Artiste Viva Artist & Product Cards Tests ---');

// 1. Full-width images in artist cards and product cards
console.log('1. Testing full-width artwork images in artist cards and product cards...');
const pageTsx = fs.readFileSync('src/app/page.tsx', 'utf8');
const shopJsx = fs.readFileSync('src/app/shop/page.jsx', 'utf8');
const salonJsx = fs.readFileSync('src/app/commissions/portrait-artists/page.jsx', 'utf8');
const meetCardJsx = fs.readFileSync('src/components/MeetTheArtistCard.jsx', 'utf8');
const salonCardJsx = fs.readFileSync('src/components/ArtistSalonCard.jsx', 'utf8');

// Homepage Ready-to-Ship Product Cards: p-0 on card, w-full on image frame
const rtsBlock = pageTsx.slice(pageTsx.indexOf('id="shop-selection"'), pageTsx.indexOf('id="artists"'));
assert(rtsBlock.includes('rounded-xl overflow-hidden p-0'), 'Homepage product cards must have p-0 for full-width image');
assert(rtsBlock.includes('aspect-[4/5] w-full overflow-hidden'), 'Homepage product cards must have 4:5 w-full image frame');

// Homepage Custom Artist Cards: uses MeetTheArtistCard (rounded-xl overflow-hidden p-0, w-full image frame)
const customCatalogId = pageTsx.includes('id="custom-portrait-artists"') ? 'id="custom-portrait-artists"' : 'id="custom-artist-catalog"';
const customBlock = pageTsx.slice(pageTsx.indexOf(customCatalogId), pageTsx.indexOf('id="shop-selection"'));
assert(customBlock.includes('<MeetTheArtistCard') && meetCardJsx.includes('rounded-xl overflow-hidden p-0'), 'Homepage custom artist cards must use MeetTheArtistCard with rounded-xl overflow-hidden p-0');
assert(meetCardJsx.includes('w-full rounded-xl overflow-hidden'), 'MeetTheArtistCard must have w-full image frame');

// Homepage Meet the Artists Cards: uses MeetTheArtistCard
const meetBlock = pageTsx.slice(pageTsx.indexOf('id="artists"'), pageTsx.indexOf('id="explore-pathways"'));
assert(meetBlock.includes('<MeetTheArtistCard'), 'Homepage meet artists cards must use MeetTheArtistCard');

// Shop Catalog Product Cards: p-0 on card, w-full on carousel
assert(shopJsx.includes('polaroid-card washi-tape-strip p-0 rounded-xl overflow-hidden'), 'Shop product cards must have p-0 for full-width image');
assert(shopJsx.includes('relative w-full overflow-hidden border-b'), 'Shop product cards must have full-width image container');

// Portrait Salon Artist Cards: delegates to ArtistSalonCard -> MeetTheArtistCard
assert(salonJsx.includes('ArtistSalonCard') && salonCardJsx.includes('MeetTheArtistCard'), 'Portrait salon artist cards must use ArtistSalonCard / MeetTheArtistCard');
console.log('   ✓ Artwork images in artist cards and product cards expand cleanly');

// 2. Display product price in product cards
console.log('2. Testing product price displayed in product cards...');
// Homepage product cards:
assert(rtsBlock.includes('artwork.formattedPrice') || rtsBlock.includes('artwork.price'), 'Homepage product cards must display formattedPrice');

// Shop catalog product cards:
assert(shopJsx.includes('formatPrice(art.price') || shopJsx.includes('art.price.toLocaleString') || shopJsx.includes('artwork.price'), 'Shop catalog product cards must render price');
console.log('   ✓ Product price displayed in product cards');

// 3. Display "View Artist" CTA button on artist cards without Story or Commission clutter (New Changes 9)
console.log('3. Testing "View Artist" CTA on artist cards...');
assert(meetCardJsx.includes('View Artist'), 'MeetTheArtistCard must display "View Artist" button');
assert(!meetCardJsx.includes('Read Story') && !salonJsx.includes('Read Story'), 'Artist cards must not have Read Story option');
console.log('   ✓ Clean "View Artist" button displayed on artist cards');

// 4. Remove turnaround days from artist cards on Portrait Salon page
console.log('4. Testing removal of turnaround days on Portrait Salon page...');
assert(!meetCardJsx.includes('Turnaround:'), 'Artist cards must not contain "Turnaround:"');
assert(!meetCardJsx.includes('artist.turnaroundDays'), 'Artist cards must not display turnaroundDays');
console.log('   ✓ Turnaround days omitted on artist cards');

// 5. Mobile sideward-sliding cards on Shop, Meet the Artist, and Custom sections
console.log('5. Testing mobile sideward-sliding cards on Shop, Meet the Artist, and Custom sections...');
const slideClass = 'overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory no-scrollbar';
assert(rtsBlock.includes(slideClass), 'Shop section must display sideward-sliding cards on mobile');
assert(customBlock.includes(slideClass), 'Custom section must display sideward-sliding cards on mobile');
assert(meetBlock.includes(slideClass), 'Meet the Artist section must display sideward-sliding cards on mobile');

assert(rtsBlock.includes('snap-center'), 'Shop cards must have snap-center on mobile');
assert(customBlock.includes('snap-center'), 'Custom cards must have snap-center on mobile');
assert(meetBlock.includes('snap-center'), 'Meet the Artist cards must have snap-center on mobile');
console.log('   ✓ Shop, Meet the Artist, and Custom sections display sideward-sliding cards on mobile UI');

console.log('--- ALL ARTIST & PRODUCT CARDS TESTS PASSED SUCCESSFULLY! ---');
