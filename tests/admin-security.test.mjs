import assert from 'node:assert/strict';
import {
  getDb,
  createApplication,
  getApplications,
  getPublishedArtists,
  getPublishedArtistBySlug,
  createArtist,
  updateArtistStatus,
  getAdminSession,
  getContactSettings,
  updateContactSettings,
  createInquiry,
  getInquiryById,
  updateInquiryStatus,
  getAllInquiries,
} from '../src/lib/db.ts';
import { verifyOwnerCredentials, createOwnerSession } from '../src/lib/auth.ts';

console.log('--- Running Artiste Viva Owner Security & Artist Management Tests ---');

// Pre-test cleanup in case prior interrupted runs left records
const preDb = getDb();
preDb.prepare('DELETE FROM artist_profiles WHERE name = ?').run('Draft Studio Master');
preDb.prepare('DELETE FROM artist_applications WHERE name = ?').run('Test Artist Applicant');
preDb.prepare('DELETE FROM customer_inquiries WHERE name = ?').run('Ananya Collector');

// Test 1: Verify Owner Authentication
console.log('1. Testing Owner Authentication credentials check...');
assert.equal(verifyOwnerCredentials('owner@artisteviva.com', 'ArtisteViva@Owner2026!'), true, 'Valid owner credentials must pass');
assert.equal(verifyOwnerCredentials('owner@artisteviva.com', 'WrongPassword123'), false, 'Wrong password must fail');
assert.equal(verifyOwnerCredentials('hacker@random.com', 'ArtisteViva@Owner2026!'), false, 'Wrong email must fail');
assert.equal(verifyOwnerCredentials('', ''), false, 'Empty credentials must fail');
console.log('   ✓ Owner credential verification passed');

// Test 2: Verify Session Creation & Expiry
console.log('2. Testing Session Generation and Validation...');
const rawToken = createOwnerSession('owner@artisteviva.com');
assert.ok(rawToken && rawToken.length === 64, 'Token must be 64-char hex string');
const crypto = await import('node:crypto');
const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
const session = getAdminSession(tokenHash);
assert.ok(session, 'Session must exist in DB');
assert.equal(session.email, 'owner@artisteviva.com');
console.log('   ✓ Session management passed');

// Test 3: Public Application Submission Flow
console.log('3. Testing Artist Application Submission (Pending, Not Public)...');
const initialPublishedCount = getPublishedArtists().length;
const testApp = createApplication({
  name: 'Test Artist Applicant',
  email: 'applicant@test.com',
  phone: '+91 99999 88888',
  city: 'Jaipur, Rajasthan',
  artForms: ['Watercolor', 'Pencil'],
  portfolioLink: 'https://instagram.com/testartist',
  about: 'Crafting fine watercolors for 5 years.',
  sampleImages: ['/uploads/sample.jpg'],
});

assert.ok(testApp.id.startsWith('app_'), 'Application ID must be generated');
assert.equal(testApp.status, 'pending', 'New application must be strictly pending');

// Verify that creating an application did NOT create or alter public profiles!
const afterAppPublished = getPublishedArtists();
assert.equal(afterAppPublished.length, initialPublishedCount, 'Public artists count must remain unchanged after application submission');
const publicMatch = afterAppPublished.find(a => a.name === 'Test Artist Applicant');
assert.equal(publicMatch, undefined, 'Applicant must NOT be listed in public artists');
console.log('   ✓ Application created as pending, confirmed absent from public profiles');

// Test 4: Creation of Draft Profile (Unpublished)
console.log('4. Testing Draft Artist Profile (Hidden from Public)...');
const draftArtist = createArtist({
  name: 'Draft Studio Master',
  slug: 'draft-studio-master',
  avatar: '/logo.png',
  coverImage: '/logo.png',
  city: 'Mumbai',
  state: 'Maharashtra',
  startingPrice: 3000,
  bio: 'A draft master profile.',
  mediums: ['Oil Paint'],
  status: 'draft',
});

assert.equal(draftArtist.status, 'draft');
assert.equal(getPublishedArtistBySlug(draftArtist.slug), null, 'Draft artist must return null for public queries');
const publishedListWithDraft = getPublishedArtists();
assert.equal(publishedListWithDraft.some(a => a.slug === draftArtist.slug), false, 'Draft artist must not be in published list');
console.log('   ✓ Draft artist is completely hidden from public listings');

// Test 5: Owner Approves and Publishes Profile
console.log('5. Testing Owner Publishing Profile...');
const publishedArtist = updateArtistStatus(draftArtist.id, 'published');
assert.equal(publishedArtist.status, 'published');
const publicFetched = getPublishedArtistBySlug(draftArtist.slug);
assert.ok(publicFetched, 'Published artist must now be visible publicly');
assert.equal(publicFetched.name, 'Draft Studio Master');
console.log('   ✓ Published artist is now live on public directory');

// Test 6: Owner Unpublishes & Archives Profile
console.log('6. Testing Owner Unpublishing & Archiving Profile...');
updateArtistStatus(draftArtist.id, 'unpublished');
assert.equal(getPublishedArtistBySlug(draftArtist.slug), null, 'Unpublished artist must disappear from public query');

updateArtistStatus(draftArtist.id, 'archived');
assert.equal(getPublishedArtistBySlug(draftArtist.slug), null, 'Archived artist must remain hidden from public query');
console.log('   ✓ Unpublished and archived profiles are completely hidden');

// Test 7: Owner-Managed Contact Settings
console.log('7. Testing Contact Settings persistence & WhatsApp link generation...');
const initialSettings = getContactSettings();
assert.ok(initialSettings.contactEmail, 'Contact email must exist');
assert.ok(initialSettings.whatsappNumber, 'WhatsApp number must exist');

const updatedSettings = updateContactSettings({
  contactEmail: 'artcurator@artisteviva.com',
  whatsappNumber: '+91 91234 56789',
  defaultWhatsappMessage: 'Custom Test Message for Artiste Viva Concierge',
});
assert.equal(updatedSettings.contactEmail, 'artcurator@artisteviva.com');
assert.equal(updatedSettings.whatsappNumber, '+91 91234 56789');
assert.equal(updatedSettings.defaultWhatsappMessage, 'Custom Test Message for Artiste Viva Concierge');
assert.ok(updatedSettings.whatsappUrl?.includes('919123456789'), 'WhatsApp URL must contain clean digits');
assert.ok(updatedSettings.whatsappUrl?.includes('Custom%20Test%20Message'), 'WhatsApp URL must contain encoded message');
console.log('   ✓ Contact settings updated and persisted successfully');

// Test 8: Customer Inquiry Submission
console.log('8. Testing Customer Inquiry Creation & Persistent Storage...');
const testInquiry = createInquiry({
  name: 'Ananya Collector',
  email: 'ananya@collector.com',
  phone: '+91 98888 77777',
  inquiryType: 'Commission Quote Request',
  message: 'Seeking a 16x20 graphite portrait of family heirloom photograph.',
  sourcePage: '/request-a-quote',
  metadata: { heads: 2, size: 'A3', estimatedTotal: 3400 },
});
assert.ok(testInquiry.id.startsWith('inq_'), 'Inquiry ID must start with inq_');
assert.equal(testInquiry.status, 'new', 'Inquiry must default to new status');
assert.equal(testInquiry.name, 'Ananya Collector');
assert.equal(testInquiry.metadata?.heads, 2);

const fetchedInquiry = getInquiryById(testInquiry.id);
assert.ok(fetchedInquiry, 'Inquiry must be retrievable from database');
assert.equal(fetchedInquiry.email, 'ananya@collector.com');
console.log('   ✓ Customer inquiry successfully captured and saved');

// Test 9: Inquiry Status Lifecycle Updates
console.log('9. Testing Inquiry Status Lifecycle (new -> in_progress -> resolved)...');
const inProgressInquiry = updateInquiryStatus(testInquiry.id, 'in_progress');
assert.equal(inProgressInquiry?.status, 'in_progress');

const resolvedInquiry = updateInquiryStatus(testInquiry.id, 'resolved');
assert.equal(resolvedInquiry?.status, 'resolved');

const allResolved = getAllInquiries('resolved');
assert.ok(allResolved.some(i => i.id === testInquiry.id), 'Inquiry must appear in resolved filter');
console.log('   ✓ Inquiry status transitions verified');

// Clean up test artist, application, inquiry, and restore default settings
const db = getDb();
db.prepare('DELETE FROM artist_profiles WHERE id = ?').run(draftArtist.id);
db.prepare('DELETE FROM artist_applications WHERE id = ?').run(testApp.id);
db.prepare('DELETE FROM customer_inquiries WHERE id = ?').run(testInquiry.id);
db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);

// Restore default contact settings
updateContactSettings({
  contactEmail: 'contact@artisteviva.com',
  whatsappNumber: '+91 98765 43210',
  defaultWhatsappMessage: 'Hello Artiste Viva, I would like to inquire about a custom handmade art commission.',
});

console.log('--- ALL TESTS PASSED SUCCESSFULLY! ---');
