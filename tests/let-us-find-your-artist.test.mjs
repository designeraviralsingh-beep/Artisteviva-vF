import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  createProjectRequest,
  getAllProjectRequests,
  getProjectRequestsByEmail,
  getProjectRequestById,
  acceptProjectRequest,
  rejectProjectRequest,
  markProjectRequestOutForDelivery,
  markProjectRequestCompleted,
  addProjectRequestReview,
  getProjectRequestStats,
  getCustomerOrders
} from '../src/lib/db.ts';

console.log('--- Running "Let Us Find Your Artist" Test Suite ---');

// 1. Database Operations & Sequential IDs
console.log('1. Testing Database Operations & Sequential IDs (AV-PRJ-xxxxx)...');
const testEmail = `test.patron.${Date.now()}@example.com`;

const newReq = createProjectRequest({
  customerName: 'Aarav Malhotra',
  customerEmail: testEmail,
  customerPhone: '+91 98765 43210',
  artworkType: 'Charcoal & Graphite',
  artworkSurface: 'Paper',
  preferredSize: 'A2 (420 × 594 mm)',
  budgetFrom: 5000,
  budgetTo: 8000,
  requiredDate: '2026-12-15',
  description: 'Heritage family portrait from a vintage black and white photograph with high contrast realism.',
  additionalInstructions: 'Focus on capturing intricate eye expressions and vintage tonal texture.',
  referenceImages: ['data:image/png;base64,samplephoto1', 'data:image/png;base64,samplephoto2'],
  confirmedAccurate: true,
});

assert.ok(newReq, 'Project request must be created');
assert.ok(newReq.requestId.startsWith('AV-PRJ-'), `requestId must start with AV-PRJ-, got ${newReq.requestId}`);
assert.strictEqual(newReq.status, 'new', 'Initial status must be "new"');
assert.strictEqual(newReq.customerEmail, testEmail.toLowerCase());
assert.strictEqual(newReq.budgetFrom, 5000);
assert.strictEqual(newReq.budgetTo, 8000);
assert.strictEqual(newReq.referenceImages.length, 2);

// Check retrieval by ID and by Email
const fetchedById = getProjectRequestById(newReq.id);
assert.ok(fetchedById, 'Should retrieve project request by ID');
assert.strictEqual(fetchedById.requestId, newReq.requestId);

const customerList = getProjectRequestsByEmail(testEmail);
assert.ok(customerList.length >= 1, 'Should retrieve requests by customer email');
assert.strictEqual(customerList[0].id, newReq.id);

// Check getCustomerOrders includes projectRequests
const customerOrders = getCustomerOrders(testEmail);
assert.ok(Array.isArray(customerOrders.projectRequests), 'customerOrders must include projectRequests array');
assert.ok(customerOrders.projectRequests.some(p => p.id === newReq.id), 'Customer orders must contain the new project request');

console.log('   ✓ Project request creation, sequential ID (AV-PRJ), and customer queries verified.');

// 2. Lifecycle Transitions (Accept, Dispatch, Complete, Review, Reject)
console.log('2. Testing Lifecycle Transitions & Stats...');

// Accept project request with artist proposal
const proposalData = {
  artistName: 'Kavita Menon',
  profileLink: '/artists/kavita-menon',
  portfolioLink: '/artists/kavita-menon#portfolio',
  quotedPrice: 6500,
  artworkSize: 'A2 (420 × 594 mm)',
  deliveryTime: '12-14 business days',
  paymentMethod: 'Escrow Milestone Deposit (Artiste Viva Guarantee)',
};

const accepted = acceptProjectRequest(newReq.id, proposalData);
assert.ok(accepted, 'Request should be accepted');
assert.ok(accepted.status === 'in_review_by_customer' || accepted.status === 'in_progress');
assert.strictEqual(accepted.proposalArtistName, 'Kavita Menon');
assert.strictEqual(accepted.proposalQuotedPrice, 6500);

// Mark Out for Delivery
const dispatched = markProjectRequestOutForDelivery(newReq.id, {
  shippingPartner: 'BlueDart White-Glove Art Express',
  trackingId: 'BD-ART-984210',
  trackingLink: 'https://bluedart.com/track/BD-ART-984210',
});
assert.ok(dispatched, 'Request should be marked out for delivery');
assert.strictEqual(dispatched.status, 'out_for_delivery');
assert.strictEqual(dispatched.shippingPartner, 'BlueDart White-Glove Art Express');
assert.strictEqual(dispatched.trackingId, 'BD-ART-984210');

// Mark Completed
const completed = markProjectRequestCompleted(newReq.id);
assert.ok(completed, 'Request should be marked completed');
assert.strictEqual(completed.status, 'completed');
assert.ok(completed.updatedAt, 'Updated timestamp must be set');

// Add Customer Review
const reviewed = addProjectRequestReview(newReq.id, 5, 'Masterful charcoal detail! The eyes look alive.');
assert.ok(reviewed, 'Review should be added');
assert.strictEqual(reviewed.reviewRating, 5);
assert.strictEqual(reviewed.reviewComment, 'Masterful charcoal detail! The eyes look alive.');

// Test Rejection on a second request
const reqToReject = createProjectRequest({
  customerName: 'Vikram Joshi',
  customerEmail: 'vikram.joshi@example.com',
  customerPhone: '+91 91234 56789',
  artworkType: 'Unique',
  artworkSurface: 'Canvas',
  preferredSize: 'A1',
  budgetFrom: 5000,
  budgetTo: 8000,
  description: 'Experimental sculpture-relief with mixed media canvas.',
  confirmedAccurate: true,
});
assert.ok(reqToReject);

const rejected = rejectProjectRequest(reqToReject.id, 'No artist currently available specializing in 3D relief canvas techniques for this timeline.');
assert.ok(rejected);
assert.strictEqual(rejected.status, 'rejected');
assert.strictEqual(rejected.rejectionReason, 'No artist currently available specializing in 3D relief canvas techniques for this timeline.');

// Check stats
const stats = getProjectRequestStats();
assert.ok(stats.total >= 2);
assert.ok(typeof stats.new === 'number');
assert.ok(typeof stats.in_progress === 'number');
assert.ok(typeof stats.out_for_delivery === 'number');
assert.ok(typeof stats.completed === 'number');
assert.ok(typeof stats.rejected === 'number');
console.log('   ✓ Lifecycle states (In Progress, Out for Delivery, Completed, Reviewed, Rejected) and stats verified.');

// 3. Feature Placements: Homepage, Header, Footer
console.log('3. Testing Feature Placement (Homepage, Header, Footer)...');

// Homepage
const homepageCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/page.tsx'), 'utf8');
assert.ok(homepageCode.includes('FindYourArtistSection'), 'src/app/page.tsx must import and render FindYourArtistSection');

const findSectionCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/FindYourArtistSection.tsx'), 'utf8');
assert.ok(findSectionCode.includes('Let Us Find Your Artist'), 'FindYourArtistSection must feature title "Let Us Find Your Artist"');
assert.ok(findSectionCode.includes('/let-us-find-your-artist'), 'FindYourArtistSection must link to /let-us-find-your-artist');

// Header
const headerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Header.jsx'), 'utf8');
assert.ok(headerCode.includes('/let-us-find-your-artist'), 'Header must have link to /let-us-find-your-artist');
assert.ok(headerCode.includes('Get Proposals') || headerCode.includes('Find Artist') || headerCode.includes('Let Us Find Your Artist'), 'Header must include link item to /let-us-find-your-artist');

// Footer
const footerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Footer.jsx'), 'utf8');
assert.ok(footerCode.includes('/let-us-find-your-artist'), 'Footer must contain link to /let-us-find-your-artist');
assert.ok(footerCode.includes('Let Us Find Your Artist'), 'Footer link text must be "Let Us Find Your Artist"');

console.log('   ✓ Placement on Homepage, Header navigation, and Footer verified.');

// 4. Dedicated Submission Page (/let-us-find-your-artist)
console.log('4. Testing Dedicated Submission Page (/let-us-find-your-artist)...');
const submitPageCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/let-us-find-your-artist/page.tsx'), 'utf8');

assert.ok(submitPageCode.toLowerCase().includes('let us find your artist'), 'Page must have heading "Let Us Find Your Artist"');
assert.ok(submitPageCode.includes('decide which artist to choose'), 'Page must have subheading');
assert.ok(submitPageCode.includes('Share Your Requirements'), 'Page must include Step 1');
assert.ok(submitPageCode.includes('We Find Suitable Artists'), 'Page must include Step 2');
assert.ok(submitPageCode.includes('Receive Artist Proposals'), 'Page must include Step 3');
assert.ok(submitPageCode.includes('Choose Your Artist'), 'Page must include Step 4');
assert.ok(submitPageCode.includes('Minimum Artwork Size') && submitPageCode.includes('A2'), 'Eligibility box must mention Minimum Size A2');
assert.ok(submitPageCode.includes('5,000') || submitPageCode.includes('5000'), 'Eligibility box must mention Minimum Budget ₹5,000');
assert.ok(submitPageCode.includes('Charcoal & Graphite'), 'Form must include art styles including Charcoal & Graphite');
assert.ok(submitPageCode.includes('Paper') && submitPageCode.includes('Canvas'), 'Form must include surface options Paper and Canvas');
assert.ok((submitPageCode.includes('budgetMin') || submitPageCode.includes('budgetFrom')) && (submitPageCode.includes('budgetMax') || submitPageCode.includes('budgetTo')), 'Form must have From and To budget inputs');
assert.ok(submitPageCode.includes('Submit Project Request'), 'Form must have Submit Project Request button');
assert.ok(submitPageCode.includes('I confirm that the information and project images provided are accurate'), 'Form must include mandatory disclaimer checkbox');

console.log('   ✓ Dedicated Submission Page content, eligibility requirements, and form fields verified.');

// 5. Owner Portal "Project Requests" Management
console.log('5. Testing Owner Portal Project Requests Section...');
const adminManagerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/AdminArtistsManager.tsx'), 'utf8');
assert.ok(adminManagerCode.includes('project_requests'), 'AdminArtistsManager must have project_requests tab');
assert.ok(adminManagerCode.includes('Project Requests'), 'AdminArtistsManager must display Project Requests tab title');

const projectSectionCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/admin/artists/ProjectRequestsSection.tsx'), 'utf8');
assert.ok(projectSectionCode.includes('New Requests'), 'Must have New Requests subsection');
assert.ok(projectSectionCode.includes('In Progress'), 'Must have In Progress subsection');
assert.ok(projectSectionCode.includes('Out for Delivery'), 'Must have Out for Delivery subsection');
assert.ok(projectSectionCode.includes('Completed'), 'Must have Completed subsection');
assert.ok(projectSectionCode.includes('Rejected'), 'Must have Rejected subsection');
assert.ok(projectSectionCode.includes('Accept & Move to In Progress') || projectSectionCode.includes('Enter Artist Proposal'), 'Must have Accept modal action');
assert.ok(projectSectionCode.includes('Reject') && projectSectionCode.includes('Rejection Reason'), 'Must have Reject modal action');
assert.ok(projectSectionCode.includes('Dispatch Request') || projectSectionCode.includes('OUT FOR DELIVERY'), 'Must have Dispatch modal action');

console.log('   ✓ Owner Portal 5 subsections and proposal/tracking modals verified.');

// 6. Customer Dashboard "Requested Projects"
console.log('6. Testing Customer Dashboard "Requested Projects"...');
const dashboardCode = fs.readFileSync(path.resolve(process.cwd(), 'src/app/dashboard/page.jsx'), 'utf8');

assert.ok(dashboardCode.includes('requested_projects'), 'Dashboard must support requested_projects tab');
assert.ok(dashboardCode.includes('Requested Projects ('), 'Dashboard must show Requested Projects tab button with counter');
assert.ok(dashboardCode.includes('In Review'), 'Dashboard must display In Review status badge');
assert.ok(dashboardCode.includes('Assigned Artist & Confirmed Proposal') || dashboardCode.includes('Assigned Artist'), 'Dashboard must display matched artist proposal card');
assert.ok(dashboardCode.includes('Out for Delivery'), 'Dashboard must display Out for Delivery tracking module');
assert.ok(dashboardCode.includes('Delivered / Completed') || dashboardCode.includes('Delivered & Project Completed'), 'Dashboard must display Delivered state');
assert.ok(dashboardCode.includes('handleSubmitProjectReview'), 'Dashboard must support submitting project review');
assert.ok(dashboardCode.includes('Report an Issue with this Delivery'), 'Dashboard must support reporting issue on completed project');

console.log('   ✓ Customer Dashboard Requested Projects tab, proposal viewing, tracking, and review verified.');

console.log('\n--- ALL "LET US FIND YOUR ARTIST" TESTS PASSED SUCCESSFULLY ---');
