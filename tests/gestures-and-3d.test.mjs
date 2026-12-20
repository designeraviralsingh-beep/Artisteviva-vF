// tests/gestures-and-3d.test.mjs
import fs from 'fs';
import path from 'path';
import assert from 'assert';

console.log('--- Running Artiste Viva 3D Elements & Option Removal Tests ---');

// 1. Check TiltCard3D Component
console.log('1. Verifying TiltCard3D component...');
const tiltCardFile = path.resolve('src/components/TiltCard3D.jsx');
assert(fs.existsSync(tiltCardFile), 'TiltCard3D.jsx must exist');
const tiltCardContent = fs.readFileSync(tiltCardFile, 'utf8');
assert(tiltCardContent.includes('rotateX'), 'TiltCard3D must compute rotateX 3D transform');
assert(tiltCardContent.includes('rotateY'), 'TiltCard3D must compute rotateY 3D transform');
assert(tiltCardContent.includes('onTouchMove'), 'TiltCard3D must handle touch gesture events');
assert(tiltCardContent.includes('prefers-reduced-motion'), 'TiltCard3D must respect accessibility reduced motion preference');
assert(tiltCardContent.includes('mix-blend-overlay'), 'TiltCard3D must provide dynamic glare reflection overlay');
console.log('   ✓ TiltCard3D verified with 3D perspective, gesture events, and glare sheen');

// 2. Check Interactive3DGalleryViewer Component file
console.log('2. Verifying Interactive3DGalleryViewer component file integrity...');
const viewerFile = path.resolve('src/components/Interactive3DGalleryViewer.jsx');
assert(fs.existsSync(viewerFile), 'Interactive3DGalleryViewer.jsx must exist');
console.log('   ✓ Interactive3DGalleryViewer component exists');

// 3. Verify 3D View option is REMOVED from Homepage
console.log('3. Verifying Homepage has NO 3D View option...');
const homePage = fs.readFileSync(path.resolve('src/app/page.tsx'), 'utf8');
assert(!homePage.includes('3D View'), 'Homepage must NOT include 3D View option');
assert(!homePage.includes('Interactive3DGalleryViewer'), 'Homepage must NOT import Interactive3DGalleryViewer');
console.log('   ✓ Homepage verified: 3D View option absent');

// 4. Verify 3D View option is REMOVED from Shop Catalog
console.log('4. Verifying Shop catalog has NO 3D View option...');
const shopPage = fs.readFileSync(path.resolve('src/app/shop/page.jsx'), 'utf8');
assert(!shopPage.includes('3D View'), 'Shop page must NOT include 3D View option');
assert(!shopPage.includes('Interactive3DGalleryViewer'), 'Shop page must NOT import Interactive3DGalleryViewer');
assert(!shopPage.includes('onInspect3D'), 'Shop page must NOT pass onInspect3D callback');
console.log('   ✓ Shop catalog verified: 3D View option completely removed');

// 5. Verify 3D View option is REMOVED from Product Details Page
console.log('5. Verifying Product Details page has NO 3D View option...');
const productPage = fs.readFileSync(path.resolve('src/app/shop/[slug]/page.jsx'), 'utf8');
assert(!productPage.includes('Inspect in 3D Gallery View'), 'Product page must NOT have 3D Gallery View button');
assert(!productPage.includes('Interactive3DGalleryViewer'), 'Product page must NOT import Interactive3DGalleryViewer');
assert(!productPage.includes('show3DViewer'), 'Product page must NOT manage show3DViewer state');
console.log('   ✓ Product details page verified: 3D View option completely removed');

// 6. Verify 3D View option is REMOVED from Portrait Salon & Artist Profile
console.log('6. Verifying Portrait Salon & Artist Profile have NO 3D View option...');
const portraitPage = fs.readFileSync(path.resolve('src/app/commissions/portrait-artists/page.jsx'), 'utf8');
assert(!portraitPage.includes('3D View'), 'Portrait salon must NOT include 3D View option');
assert(!portraitPage.includes('Interactive3DGalleryViewer'), 'Portrait salon must NOT import Interactive3DGalleryViewer');

const artistProfilePage = fs.readFileSync(path.resolve('src/app/artists/[slug]/page.jsx'), 'utf8');
assert(!artistProfilePage.includes('3D View'), 'Artist profile must NOT include 3D View option');
assert(!artistProfilePage.includes('Interactive3DGalleryViewer'), 'Artist profile must NOT import Interactive3DGalleryViewer');
console.log('   ✓ Portrait Salon and Artist Profile verified: 3D View option completely removed');

console.log('--- ALL 3D OPTION REMOVAL TESTS PASSED SUCCESSFULLY! ---');
