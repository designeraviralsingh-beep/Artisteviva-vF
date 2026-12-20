import fs from 'node:fs';
import assert from 'node:assert';
import {
  createInquiry,
  getInquiryById,
  updateSimilarPieceWorkflow,
  deleteInquiry,
  createReview,
  publishReview,
  deleteReview,
  getReviewsForTarget,
  getArtistById,
} from '../src/lib/db.ts';

console.log('--- Running New Changes 9 Verification Tests ---');

const homePage = fs.readFileSync('src/app/page.tsx', 'utf8');
const shopPage = fs.readFileSync('src/app/shop/page.jsx', 'utf8');
const artistsPage = fs.readFileSync('src/app/artists/page.tsx', 'utf8');
const artistDetailPage = fs.readFileSync('src/app/artists/[slug]/page.jsx', 'utf8');
const meetCard = fs.readFileSync('src/components/MeetTheArtistCard.jsx', 'utf8');
const proposalPage = fs.readFileSync('src/app/let-us-find-your-artist/page.tsx', 'utf8');
const proposalApi = fs.readFileSync('src/app/api/project-requests/route.ts', 'utf8');
const proposalBanner = fs.readFileSync('src/components/FindYourArtistSection.tsx', 'utf8');
const adminSimilar = fs.readFileSync('src/app/admin/artists/SimilarPieceRequestsSection.tsx', 'utf8');
const adminCustom = fs.readFileSync('src/app/admin/artists/CustomOrdersSection.tsx', 'utf8');
const adminProjects = fs.readFileSync('src/app/admin/artists/ProjectRequestsSection.tsx', 'utf8');
const adminShop = fs.readFileSync('src/app/admin/artists/ShopOrdersSection.tsx', 'utf8');
const adminReviews = fs.readFileSync('src/app/admin/artists/ReviewsManagerSection.tsx', 'utf8');
const dashboard = fs.readFileSync('src/app/dashboard/page.jsx', 'utf8');
const howItWorksPage = fs.readFileSync('src/app/how-it-works/page.jsx', 'utf8');
const howItWorksComp = fs.readFileSync('src/components/HowItWorks.jsx', 'utf8');

// 1. Commission Custom Art card is black on homepage
console.log('1. Testing Commission Custom Art card black theme...');
assert(homePage.includes('folder-tab-black'), 'Commission Custom Art card must use folder-tab-black');
assert(homePage.includes('theme="dark"'), 'Commission Custom Art slideshow must use dark theme');

// 2. Shop: consistent card sizing, smaller title, category badge moved to image, no gap in between
console.log('2. Testing Shop card sizing, smaller titles, and single art style badge...');
assert(!shopPage.includes('backdrop-blur-md px-2.5 py-0.5 text-[10px] uppercase tracking-wider rounded-xs font-bold border shadow-xs mb-1') , 'Art style badge above Available must be removed');
assert(shopPage.includes('line-clamp-2') && (shopPage.includes('top-2 left-2') || shopPage.includes('top-2.5 left-2.5')), 'Shop page title must clamp and show category badge at top-left of image');
assert(homePage.includes('font-serif text-xs sm:text-sm font-bold') && homePage.includes('line-clamp-2') && (homePage.includes('top-2 left-2') || homePage.includes('top-2.5 left-2.5')), 'Homepage shop card title must be compact with top-left category badge');

// 3. Proposal Form: min ₹5,000 and Project Image naming
console.log('3. Testing Proposal Form min ₹5,000 budget and Project Image naming...');
assert(proposalPage.includes('min="5000"') && proposalPage.includes('Min. ₹5,000'), 'Proposal form must enforce ₹5,000 minimum');
assert(proposalApi.includes('< 5000'), 'Proposal API must enforce 5000 minimum');
assert(proposalBanner.includes('MIN. ₹5,000'), 'Homepage proposal banner must show MIN. ₹5,000');
assert(proposalPage.includes('Project Images (Required) *') && !proposalPage.includes('Reference Images (Required)'), 'Reference Image renamed to Project Image');

// 4. Meet the Artist card UI, 4-image slider, no vertical text, View Artist, no Read Story
console.log('4. Testing Meet the Artist card UI and 4-image slider...');
assert(meetCard.includes('export function getArtistSliderImages') && meetCard.includes('.slice(0, 4)'), 'Artist slider helper must support 4 images');
assert(meetCard.includes('CardImageCarousel'), 'MeetTheArtistCard must render CardImageCarousel slider');
assert(!meetCard.includes('vertical-rl') && !artistsPage.includes('vertical-rl') && !homePage.includes('vertical-rl'), 'Upside-down vertical text must be removed');
assert(meetCard.includes('View Artist') && !meetCard.includes('View Profile') && !meetCard.includes('View Studio'), 'Button text must be View Artist');
assert(!meetCard.includes('Read Story') && !artistsPage.includes('Read Story'), 'Read Story option must be removed');
assert(artistsPage.includes('grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8') && shopPage.includes('grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5'), 'Artist and Shop grids must match configured columns');

// 5. Custom Artist availability Queue – X Days & explanation inside artist profile
console.log('5. Testing Queue – X Days availability status and profile explanation...');
assert(meetCard.includes('Queue – ${queueDays} Days') && meetCard.includes('Commissions Open'));
assert(artistDetailPage.includes('Queue – ${queueDays} Days') && artistDetailPage.includes('What Does Queue Mean?'));

// 6. Owner Portal Similar Piece categories & Approve/Reject (no Send Quote)
console.log('6. Testing Owner Portal Similar Piece tabs & workflow...');
for (const label of ['New', 'Payment', 'In Progress', 'Out for Delivery', 'Completed', 'Rejected', 'All']) {
  assert(adminSimilar.includes(label), `Similar Piece Owner Portal missing category: ${label}`);
}
assert(adminSimilar.includes('Approve') && adminSimilar.includes('Reject'));
assert(!adminSimilar.includes('Send Quote &amp; Proposal') && !adminSimilar.includes('Quote Sent'));

// 7 & 8. Customer Dashboard Similar Piece workflow + Completion Time across Owner & Customer portals
console.log('7 & 8. Testing Customer Dashboard Similar Piece workflow & Completion Time fields...');
assert(dashboard.includes('Report an Issue') && dashboard.includes('Milestone Timeline') && dashboard.includes('Artwork Progress (Artist Studio)'));
assert(adminCustom.includes('Estimated Artwork Completion Time') && adminCustom.includes('update_completion_time'));
assert(adminProjects.includes('Estimated Artwork Completion Time') && adminProjects.includes('update_completion_time'));
assert(adminSimilar.includes('Estimated Artwork Completion Time') && adminSimilar.includes('update_completion_time'));
assert(adminShop.includes('Estimated Completion / Delivery Time') && adminShop.includes('update_completion_time'));
assert(dashboard.includes('Est. Artwork Completion Time:') && dashboard.includes('Est. Completion / Delivery:'));

// Real DB round-trip test for Similar Piece approve -> reject -> completion time
const inquiry = createInquiry({
  name: 'Test Patron 9',
  email: 'patron9-test@example.com',
  phone: '9999999999',
  inquiryType: 'similar_piece',
  message: 'Please recreate this.',
  sourcePage: '/shop/test',
  metadata: { productTitle: 'Golden Horizon', artist: 'Aman' },
});
const approvedInq = updateSimilarPieceWorkflow(inquiry.id, {
  workflowStatus: 'payment_pending',
  quotePrice: 9500,
  artistName: 'Aman',
  expectedCompletionDate: '12 Days',
  actor: 'Owner',
  historyAction: 'Request Approved',
});
assert.strictEqual(approvedInq?.workflowStatus, 'payment_pending');
assert.strictEqual(approvedInq?.expectedCompletionDate, '12 Days');
const rejectedInq = updateSimilarPieceWorkflow(inquiry.id, {
  workflowStatus: 'rejected',
  rejectionReason: 'Studio booked out',
  actor: 'Owner',
  historyAction: 'Request Rejected',
});
assert.strictEqual(rejectedInq?.workflowStatus, 'rejected');
assert.strictEqual(rejectedInq?.rejectionReason, 'Studio booked out');
assert(getInquiryById(inquiry.id)?.history?.length >= 3);
// Cleanup test inquiry row
deleteInquiry(inquiry.id);

// 9. Custom Artist Reviews (supports portrait_artist & artist target types, owner filter, rating sync)
console.log('9. Testing Custom Artist Reviews fixes...');
assert(adminReviews.includes('portrait_artist'), 'ReviewsManagerSection must include portrait_artist target type');
const legacyPortraitArtistReviews = getReviewsForTarget('artist', 'rajesh-kumar');
assert(Array.isArray(legacyPortraitArtistReviews) && legacyPortraitArtistReviews.length >= 1, 'getReviewsForTarget must match legacy portrait_artist reviews');

const beforeArtist = getArtistById('ananya-sharma');
const createdArtistReview = createReview({
  targetType: 'portrait_artist',
  targetId: beforeArtist?.id || 'ananya-sharma',
  targetSlug: 'ananya-sharma',
  targetTitle: beforeArtist?.name || 'Ananya Sharma',
  authorName: 'Test Collector 9',
  rating: 5,
  reviewText: 'Wonderful heirloom custom portrait!',
  status: 'pending',
  showOnPage: false,
  showOnHomepage: false,
});
publishReview(createdArtistReview.id, 'both');
const publishedReviews = getReviewsForTarget('artist', 'ananya-sharma');
assert(publishedReviews.some((r) => r.id === createdArtistReview.id), 'Published portrait_artist review must appear on artist profile');
const afterPublishArtist = getArtistById('ananya-sharma');
assert((afterPublishArtist?.reviewsCount || 0) >= 1, 'Artist reviewsCount must recalculate when review is published');
deleteReview(createdArtistReview.id);

// 10. Card animations removed on Shop and Meet the Artist
console.log('10. Testing card animations removed on Shop & Meet the Artist...');
assert(!shopPage.includes('TiltCard3D') && !shopPage.includes('scroll-reveal-card'), 'Shop cards must not use TiltCard3D or scroll-reveal-card');
assert(!artistsPage.includes('TiltCard3D') && !artistsPage.includes('scroll-reveal-card'), 'Meet the Artist page must not use TiltCard3D or scroll-reveal-card');

// 11. How It Works includes Get Proposal and Similar Piece
console.log('11. Testing How It Works Get Proposal & Similar Piece explanations...');
assert(howItWorksPage.includes('Get Proposal') && howItWorksPage.includes('Similar Piece'));
assert(howItWorksComp.includes('Get Proposal') && howItWorksComp.includes('Similar Piece'));

console.log('--- ALL NEW CHANGES 9 TESTS PASSED SUCCESSFULLY! ---');
