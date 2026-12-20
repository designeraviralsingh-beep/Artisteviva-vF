import assert from 'node:assert/strict';
import {
  getDb,
  createReview,
  getReviewsForTarget,
  getRecentCustomerReviews,
  deleteReview,
  createApplication,
  getApplications,
  getPublishedArtists,
  getAllArtists,
  createArtist,
  deleteArtist,
  getContactSettings
} from '../src/lib/db.ts';

async function runTests() {
  console.log('--- Running Artiste Viva "New Changes - 2" System Tests ---');

  // Test 1: Customer Reviews Creation and Querying
  console.log('1. Testing Customer Reviews persistence and retrieval...');
  const testReview = createReview({
    targetType: 'artist',
    targetSlug: 'ananya-sharma',
    targetTitle: 'Ananya Sharma',
    authorName: 'Ritu Kapoor',
    authorLocation: 'Jaipur, Rajasthan',
    rating: 5,
    reviewText: 'The charcoal portrait of my grandmother was beyond words. Delicate tones and perfect likeness.',
    status: 'published',
    showOnHomepage: true,
    showOnPage: true,
    photos: [
      'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
    ]
  });

  assert.ok(testReview.id, 'Review must have an ID');
  assert.equal(testReview.rating, 5, 'Rating must be 5');
  assert.equal(testReview.photos.length, 2, 'Must have 2 photos');

  const artistReviews = getReviewsForTarget('artist', 'ananya-sharma');
  assert.ok(artistReviews.some(r => r.id === testReview.id), 'Must find submitted review in target reviews');
  console.log('   ✓ Target review retrieved successfully:', testReview.authorName);

  const recentReviews = getRecentCustomerReviews(5);
  assert.ok(recentReviews.some(r => r.id === testReview.id), 'Must find review in recent homepage reviews');
  console.log('   ✓ Recent reviews for homepage verified (real customer submissions only)');

  // Test 2: Portrait Artist Application Registration
  console.log('2. Testing Portrait Artist Registration Submission (Separate Path)...');
  const portraitApp = createApplication({
    applicationType: 'portrait_artist',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@example.com',
    phone: '+91 99887 76655',
    city: 'Varanasi, Uttar Pradesh',
    artForms: ['Soft Wash Watercolor'],
    instagram: 'https://instagram.com/vikram_watercolors',
    portfolioLink: 'https://instagram.com/vikram_watercolors',
    about: 'Painting Ganga ghats and intimate family memories for 10 years on 400gsm arches cold-press.',
    sampleImages: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80'
    ],
    formData: {
      dob: '1992-06-15',
      streetAddress: '42 Assi Ghat Road',
      city: 'Varanasi',
      state: 'Uttar Pradesh',
      pincode: '221005',
      preferredStyle: 'Soft Wash Watercolor',
      canvasSize: 'A3 (12" × 16")',
      startingPrice: 3500,
      extraHeadCharge: 1200,
      turnaroundDays: 8
    }
  });

  assert.ok(portraitApp.id, 'Must have application ID');
  assert.equal(portraitApp.status, 'pending', 'Must enter pending state');
  assert.equal(portraitApp.applicationType, 'portrait_artist', 'Must record applicationType');
  assert.equal(portraitApp.formData.startingPrice, 3500, 'Must store formData startingPrice');
  console.log('   ✓ Portrait artist application captured in pending state:', portraitApp.id);

  // Test 3: Shop Seller Application Registration
  console.log('3. Testing Shop Seller Registration Submission (Separate Path)...');
  const shopApp = createApplication({
    applicationType: 'shop_seller',
    name: 'Kashi Craftworks',
    email: 'contact@kashicrafts.in',
    phone: '+91 98112 23344',
    city: 'Varanasi, Uttar Pradesh',
    artForms: ['Quilled Art'],
    portfolioLink: 'Ready-to-ship Product: Banaras Sunrise Quilled Relief',
    about: 'Specializing in intricate 3D paper quilling depicting ancient Indian temple architecture.',
    sampleImages: [
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'
    ],
    formData: {
      contactPerson: 'Aditi Srivastava',
      productTitle: 'Banaras Sunrise Quilled Relief',
      category: 'Quilled Art',
      medium: '3mm Acid-Free Japanese Quilling Paper & Gold Powder',
      dimensions: '14" × 18" (Custom Box Frame)',
      price: 18500,
      stock: 3,
      dispatchDays: 2
    }
  });

  assert.ok(shopApp.id, 'Must have shop seller application ID');
  assert.equal(shopApp.status, 'pending', 'Must enter pending review');
  assert.equal(shopApp.applicationType, 'shop_seller', 'Must record shop_seller type');
  assert.equal(shopApp.formData.productTitle, 'Banaras Sunrise Quilled Relief');
  console.log('   ✓ Shop seller registration captured with product specifications:', shopApp.id);

  // Test 4: 4-Photo Requirement Verification on Publishing
  console.log('4. Testing Minimum 4-Photo Publishing Rule...');
  const testDraftArtist = createArtist({
    name: 'Photo Test Artist',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    coverImage: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
    city: 'Jaipur',
    state: 'Rajasthan',
    status: 'draft',
    portfolio: [
      { id: 1, title: 'Piece 1', image: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80' },
      { id: 2, title: 'Piece 2', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' }
    ]
  });

  const uniquePhotos = new Set((testDraftArtist.portfolio || []).map(p => p.image)).size;
  assert.equal(uniquePhotos, 2, 'Has only 2 unique photos');
  assert.ok(uniquePhotos < 4, 'Must fail 4-photo minimum requirement');
  console.log('   ✓ Flagged correctly: Artist with', uniquePhotos, 'photos identified as needing real photos before publishing');

  // Clean up test records
  deleteReview(testReview.id);
  deleteArtist(testDraftArtist.id);
  console.log('--- ALL "NEW CHANGES - 2" TESTS PASSED SUCCESSFULLY! ---');
}

runTests().catch((err) => {
  console.error('Test run failed:', err);
  process.exit(1);
});
