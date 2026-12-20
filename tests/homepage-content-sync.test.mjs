import assert from 'node:assert';
import { getHomepageContent, updateHomepageContent, updateArtist, getArtistById, getAllArtists } from '../src/lib/db.ts';

console.log('--- Running Artiste Viva Homepage Elements & Photo Sync Tests ---');

// 1. Testing Default Homepage Content retrieval & resolution
console.log('1. Testing Homepage Content retrieval & resolution...');
const initialContent = getHomepageContent();
assert.ok(initialContent, 'Homepage content must be defined');
assert.ok(initialContent.hero, 'Hero section config must exist');
assert.ok(initialContent.about, 'About section config must exist');
assert.ok(initialContent.pathways, 'Pathways section config must exist');
assert.ok(initialContent.resolved, 'Resolved real-time data must exist');
assert.ok(initialContent.resolved.hero.leftImage, 'Resolved hero left avatar image must exist');
console.log('   ✓ Default content structure and initial resolution verified');

// 2. Testing that updating an artist profile photo directly updates the hero section avatar
console.log('2. Testing that artist profile photo updates automatically reflect in the hero section...');
const artists = getAllArtists();
const ananya = artists.find(a => a.slug === 'ananya-sharma') || artists[0];
assert.ok(ananya, 'Target artist must exist');

const testNewAvatar = 'https://images.unsplash.com/photo-test-updated-avatar.jpg';
const originalAvatar = ananya.avatar;

// Update artist avatar
updateArtist(ananya.id, {
  ...ananya,
  avatar: testNewAvatar
});

// Re-fetch homepage content
const updatedContentAfterProfileEdit = getHomepageContent();
assert.strictEqual(
  updatedContentAfterProfileEdit.resolved.hero.leftImage,
  testNewAvatar,
  'Hero section avatar must immediately reflect the updated profile photo from the owner portal'
);
console.log('   ✓ Artist profile photo update verified: Hero left avatar instantly synchronized with new photo');

// Restore original avatar
updateArtist(ananya.id, {
  ...ananya,
  avatar: originalAvatar
});

// 3. Testing Owner Content Customization (Stickers, Headlines, Custom Avatars)
console.log('3. Testing Owner Content Customization persistence in SQLite...');
const customUpdate = {
  hero: {
    mainBrandTitle: "ARTISTE VIVA ATELIER",
    headline: "Custom Patrons & Master Artists Test Headline 🎨🌸",
    stickers: {
      tl: "HANDCRAFTED 2026",
      tr: "VERIFIED ORIGINALS",
      bl: "DELHI ATELIER",
      br: "PAN-INDIA"
    }
  }
};

const savedContent = updateHomepageContent(customUpdate);
assert.strictEqual(savedContent.hero.mainBrandTitle, "ARTISTE VIVA ATELIER");
assert.strictEqual(savedContent.hero.headline, "Custom Patrons & Master Artists Test Headline 🎨🌸");
assert.strictEqual(savedContent.hero.stickers.tl, "HANDCRAFTED 2026");

const reloaded = getHomepageContent();
assert.strictEqual(reloaded.hero.mainBrandTitle, "ARTISTE VIVA ATELIER");
console.log('   ✓ Content elements successfully updated and persisted in database');

// Clean up: Reset to standard default
updateHomepageContent({});
const cleaned = getHomepageContent();
assert.strictEqual(cleaned.hero.mainBrandTitle, "ARTISTE VIVA");
console.log('   ✓ Cleaned up test data and restored default homepage content');

console.log('--- ALL HOMEPAGE CONTENT & PHOTO SYNC TESTS PASSED! ---');
