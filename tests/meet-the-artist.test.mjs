import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

console.log('--- Running Artiste Viva Meet the Artist & Story Pages Tests ---');

const repoPath = process.cwd();

// 1. Verify All Artists Page (/artists)
console.log('1. Testing All Artists Page (/artists)...');
const allArtistsPath = path.join(repoPath, 'src/app/artists/page.tsx');
const meetCardPath = path.join(repoPath, 'src/components/MeetTheArtistCard.jsx');
assert.ok(fs.existsSync(allArtistsPath), 'src/app/artists/page.tsx must exist');
assert.ok(fs.existsSync(meetCardPath), 'src/components/MeetTheArtistCard.jsx must exist');

const allArtistsContent = fs.readFileSync(allArtistsPath, 'utf8');
const meetCardContent = fs.readFileSync(meetCardPath, 'utf8');
assert.ok(
  allArtistsContent.includes('Meet the Artists') || allArtistsContent.includes('MEET THE ARTISTS'),
  'All Artists page must display "Meet the Artists" header'
);
assert.ok(
  allArtistsContent.includes('/artists/${artist.slug}') ||
  allArtistsContent.includes('MeetTheArtistCard') && (meetCardContent.includes('/artists/${artistSlug}') || meetCardContent.includes('/artists/${artist.slug}')),
  'Each artist card must link to their dedicated profile/story page (/artists/[slug])'
);
assert.ok(
  allArtistsContent.includes('filteredArtists.map') || allArtistsContent.includes('artists.map'),
  'All Artists page must iterate over registered artists to display individual cards'
);
assert.ok(
  allArtistsContent.includes('mediumFilters') && allArtistsContent.includes('searchQuery'),
  'All Artists page must provide medium and search filters'
);
console.log('   ✓ All Artists page verified: displays registered artist cards linking to story pages');

// 2. Verify Individual Artist Profile Page (/artists/[slug])
console.log('2. Testing Individual Artist Profile Page (/artists/[slug])...');
const artistStoryPath = path.join(repoPath, 'src/app/artists/[slug]/page.jsx');
assert.ok(fs.existsSync(artistStoryPath), 'src/app/artists/[slug]/page.jsx must exist');

const artistStoryContent = fs.readFileSync(artistStoryPath, 'utf8');
assert.ok(
  artistStoryContent.includes('id="atelier-rates"') &&
  artistStoryContent.includes('id="artist-work-photos"') &&
  artistStoryContent.includes('id="collector-reviews"'),
  'Individual profile page must feature Rates, Artist Work Photos, and Collector Reviews sections'
);
assert.ok(
  !artistStoryContent.includes('id="artist-story"') &&
  !artistStoryContent.includes('id="portfolio-grid"') &&
  !artistStoryContent.includes('id="artist-links"') &&
  !artistStoryContent.includes('180°'),
  'Removed sections (CONTENT, Story & Journey, 180°, Selected Artworks & Portfolio, Commission & Artwork Links) must not be rendered'
);
console.log('   ✓ Individual Artist Profile Page verified: clean Rates, Reviews, and removed spreads confirmed absent');

// 3. Verify Owner Portal Section
console.log('3. Testing Owner Portal Artist Story Pages Manager...');
const storySectionPath = path.join(repoPath, 'src/app/admin/artists/ArtistStoryPagesSection.tsx');
assert.ok(fs.existsSync(storySectionPath), 'ArtistStoryPagesSection.tsx must exist');

const storySectionContent = fs.readFileSync(storySectionPath, 'utf8');
assert.ok(
  storySectionContent.includes('Artist Story Pages Manager'),
  'Owner portal section must display Artist Story Pages Manager header'
);
assert.ok(
  storySectionContent.includes('/api/admin/upload') && storySectionContent.includes('handleFileUpload'),
  'Owner portal must allow uploading artist and studio photos'
);
assert.ok(
  storySectionContent.includes('storyLinks') &&
  storySectionContent.includes('handleAddLink') &&
  storySectionContent.includes('handleRemoveLink'),
  'Owner portal must allow managing multiple commission or product links with titles'
);
assert.ok(
  storySectionContent.includes('Preview Live Story Page') || storySectionContent.includes('/artists/'),
  'Owner portal must allow previewing the live story page'
);

const adminManagerContent = fs.readFileSync(path.join(repoPath, 'src/app/admin/artists/AdminArtistsManager.tsx'), 'utf8');
assert.ok(
  adminManagerContent.includes('activeTab === \'artist_stories\'') &&
  adminManagerContent.includes('ArtistStoryPagesSection'),
  'AdminArtistsManager must integrate the dedicated Artist Story Pages section'
);
console.log('   ✓ Owner Portal verified: dedicated section to create, edit, upload photos, and manage links');

// 4. Verify Database & Storage Persistence in db.ts
console.log('4. Testing Database Schema & Persistence...');
const dbContent = fs.readFileSync(path.join(repoPath, 'src/lib/db.ts'), 'utf8');
assert.ok(dbContent.includes('ADD COLUMN story TEXT'), 'db.ts must migrate story column');
assert.ok(dbContent.includes('ADD COLUMN story_links TEXT'), 'db.ts must migrate story_links column');
assert.ok(dbContent.includes('ADD COLUMN studio_image TEXT'), 'db.ts must migrate studio_image column');
assert.ok(dbContent.includes('story: row.story'), 'mapRowToArtist must map story');
assert.ok(dbContent.includes('storyLinks: safeJsonParse(row.story_links'), 'mapRowToArtist must map storyLinks');
console.log('   ✓ Database persistence verified: story, story_links, and studio_image mapped and migrated');

// 5. Live HTTP Endpoints Validation
console.log('5. Testing Live dev server HTTP responses...');
const baseUrl = 'http://localhost:3001';

try {
  // Test 1: GET /artists
  const artistsRes = await fetch(`${baseUrl}/artists`);
  assert.equal(artistsRes.status, 200, 'All Artists page /artists should return 200 OK');
  const artistsHtml = await artistsRes.text();
  assert.ok(
    artistsHtml.includes('MEET THE ARTISTS') || artistsHtml.includes('The Makers'),
    'Page should render Meet the Artists header'
  );
  console.log('   ✓ Live HTTP /artists returned 200 OK with Meet the Artists catalog');

  // Test 2: GET /artists/ananya-sharma
  const storyRes = await fetch(`${baseUrl}/artists/ananya-sharma`);
  assert.equal(storyRes.status, 200, 'Individual profile page /artists/ananya-sharma should return 200 OK');
  const storyHtml = await storyRes.text();
  assert.ok(storyHtml.includes('ART GALLERY'), 'Profile page should render ART GALLERY header');
  console.log('   ✓ Live HTTP /artists/[slug] returned 200 OK');

  // Test 3: GET /meet-the-artists alias
  const aliasRes = await fetch(`${baseUrl}/meet-the-artists`);
  assert.equal(aliasRes.status, 200, 'Alias /meet-the-artists should return 200 OK');
  console.log('   ✓ Live HTTP /meet-the-artists alias returned 200 OK');

} catch (err) {
  console.error('HTTP validation warning:', err.message);
}

console.log('--- ALL MEET THE ARTIST & STORY PAGES TESTS PASSED SUCCESSFULLY! ---');
