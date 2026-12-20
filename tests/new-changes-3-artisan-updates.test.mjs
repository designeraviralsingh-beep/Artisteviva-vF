import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
  createArtist,
  getArtistById,
  updateArtist,
  deleteArtist,
  getAllShopArtisans,
  createShopArtisan,
  updateShopArtisan,
  deleteShopArtisan,
  getAllShopProducts,
  createShopProduct,
  updateShopProduct,
  toggleShopProductStock,
  deleteShopProduct,
} from '../src/lib/db.ts';

async function runTests() {
  console.log('=== Running Artiste Viva Requirements Verification Suite ===\n');

  // ---------------------------------------------------------
  // 1. Text & Copy Requirements Check
  // ---------------------------------------------------------
  console.log('1. Checking Homepage and Website Text Requirements...');
  const homePagePath = path.resolve('src/app/page.tsx');
  const homePageContent = fs.readFileSync(homePagePath, 'utf8');

  assert.ok(
    homePageContent.includes('Pan-India Delivery'),
    'Homepage must contain "Pan-India Delivery"'
  );
  assert.ok(
    !homePageContent.includes('Free Pan-India Delivery'),
    'Homepage must NOT contain "Free Pan-India Delivery"'
  );
  assert.ok(
    homePageContent.includes(
      'Payment is held by Artiste Viva and released after the artwork is delivered.'
    ),
    'Homepage must contain exact Secure Payment text: "Payment is held by Artiste Viva and released after the artwork is delivered."'
  );
  console.log('   ✓ Pan-India Delivery & Secure Payment escrow copy verified on homepage.\n');

  // ---------------------------------------------------------
  // 2. Portrait Artist Registration & Data Model
  // ---------------------------------------------------------
  console.log('2. Testing Portrait Artist Registration & Application Flow...');
  const allowedPortraitStyles = [
    'Charcoal & Graphite',
    'Pencil',
    'Oil',
    'Acrylic',
    'Watercolor',
    'Unique',
  ];

  const samplePortraitImages = [
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1582561121111-e6d0a79e496a?auto=format&fit=crop&w=800&q=80',
  ];
  assert.ok(samplePortraitImages.length >= 6, 'Requires at least 6 unique artwork photos');

  const portraitApp = createApplication({
    applicationType: 'portrait_artist',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    city: 'Jaipur, Rajasthan',
    artForms: ['Charcoal & Graphite'],
    instagram: 'https://instagram.com/aaravmehta_art',
    portfolioLink: 'https://instagram.com/aaravmehta_art',
    about: 'Classical charcoal & graphite portraiture specializing in archival family portraits.',
    sampleImages: samplePortraitImages,
    formData: {
      avatar: samplePortraitImages[0],
      coverPhoto: samplePortraitImages[1],
      artStyle: 'Charcoal & Graphite',
      surfaces: ['Paper', 'Canvas'],
      sizesAndRates: 'A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\n16" × 20" – ₹4,200',
      dob: '1992-04-15',
      streetAddress: '42 Heritage Lane, C-Scheme',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
      turnaroundDays: 7,
      extraHeadCharge: 800,
    },
  });

  assert.ok(portraitApp.id, 'Portrait application must have an ID');
  assert.equal(portraitApp.applicationType, 'portrait_artist');
  assert.equal(portraitApp.formData.avatar, samplePortraitImages[0]);
  assert.equal(portraitApp.formData.coverPhoto, samplePortraitImages[1]);
  assert.ok(allowedPortraitStyles.includes(portraitApp.formData.artStyle));
  assert.deepEqual(portraitApp.formData.surfaces, ['Paper', 'Canvas']);
  assert.ok(portraitApp.formData.sizesAndRates.includes('A4 (8" × 10") – ₹1,500'));
  assert.ok(portraitApp.sampleImages.length >= 6);
  console.log('   ✓ Portrait artist application created with avatar, cover photo, 6+ photos, and surfaces.');

  // ---------------------------------------------------------
  // 3. Shop Ready Artisan Registration & Application Flow
  // ---------------------------------------------------------
  console.log('3. Testing Shop Ready Artisan Registration & Application Flow...');
  const shopApp = createApplication({
    applicationType: 'shop_seller',
    name: 'Kalamkari Heritage Studio',
    email: 'kalamkari@example.com',
    phone: '+91 97654 32109',
    city: 'Machilipatnam, Andhra Pradesh',
    artForms: ['Kalamkari Hand-Painted Folk Art'],
    instagram: 'https://instagram.com/kalamkari_heritage',
    portfolioLink: 'https://kalamkariheritage.com',
    about: 'Authentic vegetable-dyed Kalamkari textiles and framed heirloom wall tapestries.',
    sampleImages: samplePortraitImages,
    formData: {
      contactPerson: 'Srinivasa Rao',
      artStyleName: 'Kalamkari Hand-Painted Folk Art', // Replaces Category with text input
      productTitle: 'Tree of Life Natural Dye Painting',
      medium: 'Natural Vegetable Dyes on Handloom Cotton',
      dimensions: '24" × 36"',
      price: 8500,
      stock: 3,
      dispatchDays: 2,
      packagingStandard: 'Moisture-sealed acid-free sleeve with wooden outer crate',
      streetAddress: '12 Weavers Colony',
      city: 'Machilipatnam',
      state: 'Andhra Pradesh',
      pincode: '521001',
      description: 'Handcrafted masterwork depicting the mythological Tree of Life.',
    },
  });

  assert.ok(shopApp.id, 'Shop application must have an ID');
  assert.equal(shopApp.applicationType, 'shop_seller');
  assert.equal(shopApp.formData.artStyleName, 'Kalamkari Hand-Painted Folk Art');
  assert.equal(shopApp.formData.price, 8500);
  assert.equal(shopApp.formData.stock, 3);
  assert.ok(shopApp.sampleImages.length >= 6);
  console.log('   ✓ Shop ready artisan application created with Art Style Name and 6+ photos.');

  // ---------------------------------------------------------
  // 4. Owner Portal: Application Separation & Status Tracking
  // ---------------------------------------------------------
  console.log('4. Testing Application Separation & Review Workflows...');
  const retrievedPortraitApps = getApplications(undefined, 'portrait_artist');
  const retrievedShopApps = getApplications(undefined, 'shop_seller');

  assert.ok(retrievedPortraitApps.some((a) => a.id === portraitApp.id));
  assert.ok(!retrievedPortraitApps.some((a) => a.id === shopApp.id));

  assert.ok(retrievedShopApps.some((a) => a.id === shopApp.id));
  assert.ok(!retrievedShopApps.some((a) => a.id === portraitApp.id));
  console.log('   ✓ Portrait and Shop applications strictly isolated in database queries.');

  // Test Approve portrait application
  const approvedPortrait = updateApplicationStatus(portraitApp.id, 'approved');
  assert.equal(approvedPortrait?.status, 'approved');

  // Test Reject shop application with rejection reason
  const rejectedShop = updateApplicationStatus(
    shopApp.id,
    'rejected',
    'Photos contain identifying watermark text in lower right corner.'
  );
  assert.equal(rejectedShop?.status, 'rejected');
  assert.equal(
    rejectedShop?.rejectionReason,
    'Photos contain identifying watermark text in lower right corner.'
  );
  console.log('   ✓ Application approval and rejection with reason verified.');

  // ---------------------------------------------------------
  // 5. Owner Portal: Portrait Artist Profiles (Waitlist, Slideshow, Sizes & Rates)
  // ---------------------------------------------------------
  console.log('5. Testing Portrait Artist Profile Enhancements...');
  const testArtist = createArtist({
    name: 'Devika Ray',
    slug: 'devika-ray-test',
    avatar: samplePortraitImages[0],
    coverImage: samplePortraitImages[1],
    cardPhotos: samplePortraitImages.slice(0, 4), // At least 3 photos
    city: 'Kolkata',
    state: 'West Bengal',
    startingPrice: 7500, // New option tier
    turnaroundDays: 10,
    availableForCommissions: false, // Waitlist
    waitlistDays: 21, // Required waitlist duration
    sizesAndRates: 'A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\n18" × 24" – ₹5,000',
    artworkSurfaces: ['Paper', 'Canvas'],
    mediums: ['Charcoal & Graphite', 'Pencil'],
    styles: ['Realistic'],
    portraitTypes: ['Custom Portrait'],
    bestFor: 'Detailed fine-art graphite portraits',
    bio: 'Renowned portraitist from Government College of Art & Craft, Kolkata.',
    portfolio: [
      { id: 1, title: 'Portrait Study 1', image: samplePortraitImages[0] },
      { id: 2, title: 'Portrait Study 2', image: samplePortraitImages[1] },
      { id: 3, title: 'Portrait Study 3', image: samplePortraitImages[2] },
      { id: 4, title: 'Portrait Study 4', image: samplePortraitImages[3] },
    ],
    status: 'published',
  });

  assert.ok(testArtist.id);
  assert.equal(testArtist.startingPrice, 7500);
  assert.equal(testArtist.availableForCommissions, false);
  assert.equal(testArtist.waitlistDays, 21);
  assert.ok(testArtist.cardPhotos.length >= 3);
  assert.ok(testArtist.sizesAndRates.includes('A4 (8" × 10") – ₹1,500'));
  assert.equal(testArtist.artworkSurfaces, 'Paper, Canvas');

  // Update waitlist days and card photos
  const updatedArtist = updateArtist(testArtist.id, {
    waitlistDays: 28,
    cardPhotos: [...testArtist.cardPhotos, samplePortraitImages[4]],
  });
  assert.equal(updatedArtist?.waitlistDays, 28);
  assert.equal(updatedArtist?.cardPhotos.length, 5);
  console.log('   ✓ Waitlist period (28 days) and Card Slideshow (5 photos) persisted successfully.');

  // ---------------------------------------------------------
  // 6. Owner Portal: Shop Ready Artisan Profiles & Live Stock Toggles
  // ---------------------------------------------------------
  console.log('6. Testing Shop Ready Artisan Profiles & Stock Management...');
  const testArtisan = createShopArtisan({
    name: 'Kalamkari Heritage Studio',
    slug: 'kalamkari-heritage-studio-test',
    artStyleName: 'Kalamkari Folk Art',
    city: 'Machilipatnam',
    state: 'Andhra Pradesh',
    bio: 'Centuries-old family tradition of authentic hand-drawn Kalamkari.',
    avatar: samplePortraitImages[0],
    coverImage: samplePortraitImages[1],
    portfolio: samplePortraitImages.slice(0, 3),
    status: 'published',
    applicationId: shopApp.id,
  });
  assert.ok(testArtisan.id);
  assert.equal(testArtisan.name, 'Kalamkari Heritage Studio');
  assert.equal(testArtisan.applicationId, shopApp.id);

  // Verify updating/unlinking and re-linking applicationId
  const unlinkedArtisan = updateShopArtisan(testArtisan.id, { applicationId: null });
  assert.equal(unlinkedArtisan?.applicationId, null);
  const relinkedArtisan = updateShopArtisan(testArtisan.id, { applicationId: shopApp.id });
  assert.equal(relinkedArtisan?.applicationId, shopApp.id);

  const testProduct = createShopProduct({
    artisanId: testArtisan.id,
    title: 'Tree of Life Kalamkari Original',
    slug: 'tree-of-life-kalamkari-original-test',
    artStyleName: 'Kalamkari Folk Art',
    price: 9500,
    dimensions: '24" × 36"',
    medium: 'Natural Pigments on Handspun Cotton',
    stock: 2,
    isOutOfStock: false,
    dispatchDays: 2,
    description: 'Museum-quality hand-painted Tree of Life using herbal dyes.',
    images: samplePortraitImages.slice(0, 4),
    status: 'published',
    acceptsMadeToOrder: false,
  });
  assert.ok(testProduct.id);
  assert.equal(testProduct.artisanName, 'Kalamkari Heritage Studio');
  assert.equal(testProduct.isOutOfStock, false);
  assert.equal(testProduct.acceptsMadeToOrder, false);

  const enabledMtoProduct = updateShopProduct(testProduct.id, { acceptsMadeToOrder: true });
  assert.equal(enabledMtoProduct?.acceptsMadeToOrder, true);

  // Toggle Out of Stock
  const outOfStockProduct = toggleShopProductStock(testProduct.id, true);
  assert.equal(outOfStockProduct?.isOutOfStock, true);
  console.log('   ✓ Product marked OUT OF STOCK successfully.');

  // Restore Availability
  const restoredProduct = toggleShopProductStock(testProduct.id, false);
  assert.equal(restoredProduct?.isOutOfStock, false);
  console.log('   ✓ Product stock RESTORED successfully.');

  // ---------------------------------------------------------
  // 7. Cleanup Test Records
  // ---------------------------------------------------------
  deleteApplication(portraitApp.id);
  deleteApplication(shopApp.id);
  deleteArtist(testArtist.id);
  deleteShopProduct(testProduct.id);
  deleteShopArtisan(testArtisan.id);
  console.log('   ✓ Temporary test artifacts cleaned up.');

  console.log('\n=== ALL REQUIREMENTS VERIFIED AND PASSING SUCCESSFULLY ===');
}

runTests().catch((err) => {
  console.error('\n❌ Test Failure:', err);
  process.exit(1);
});
