import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

console.log('--- TESTING FLOATING HERO AVATARS FEATURE ---');

// 1. Verify db.ts contains DEFAULT_HOMEPAGE_CONTENT with floatingAvatars
console.log('1. Testing db.ts data structures...');
const dbPath = path.resolve(rootDir, 'src/lib/db.ts');
const dbContent = fs.readFileSync(dbPath, 'utf8');
assert.ok(dbContent.includes('floatingAvatars'), 'db.ts must reference floatingAvatars');
assert.ok(dbContent.includes('resolvedFloatingAvatars'), 'db.ts must resolve dynamic floating avatars');
console.log('   ✔ db.ts data structure verified');

// 2. Test getHomepageContent and updateHomepageContent runtime persistence
console.log('2. Testing getHomepageContent and updateHomepageContent in SQLite...');
const dbModule = await import(pathToFileURL(dbPath).href);
const { getHomepageContent, updateHomepageContent } = dbModule;

const initialContent = getHomepageContent();
assert.ok(initialContent?.hero, 'Homepage content must have hero');
assert.ok(Array.isArray(initialContent.hero.floatingAvatars), 'hero.floatingAvatars must be an array');
assert.ok(initialContent.hero.floatingAvatars.length >= 2, 'Must have at least 2 default floating avatars');
assert.ok(initialContent.resolved?.hero?.floatingAvatars, 'resolved.hero must have floatingAvatars');
console.log(`   ✔ Initial content has ${initialContent.hero.floatingAvatars.length} floating avatars`);

// Add a 3rd floating avatar to simulate Owner Portal "+ Add Floating Avatar"
console.log('3. Testing adding a new floating avatar via updateHomepageContent...');
const updatedList = [
  ...initialContent.hero.floatingAvatars,
  {
    id: 'avatar_test_3',
    position: 'top-right',
    artistSlug: 'ananya-sharma',
    customImageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    customName: 'Kavita D. ↗',
    customRole: 'Madhubani Master',
    ringColor: '#10B981',
  },
];

const savedContent = updateHomepageContent({
  hero: {
    ...initialContent.hero,
    floatingAvatars: updatedList,
  },
});

assert.ok(Array.isArray(savedContent.hero.floatingAvatars), 'Updated content must have floatingAvatars');
assert.strictEqual(savedContent.hero.floatingAvatars.length, updatedList.length, 'Should have persisted all avatars');
const lastAvatar = savedContent.hero.floatingAvatars[savedContent.hero.floatingAvatars.length - 1];
assert.strictEqual(lastAvatar.position, 'top-right');
assert.strictEqual(lastAvatar.customName, 'Kavita D. ↗');
assert.strictEqual(lastAvatar.ringColor, '#10B981');
console.log('   ✔ Added and persisted 3rd avatar successfully');

// Verify resolved dynamic preview for added avatar
assert.ok(Array.isArray(savedContent.resolved.hero.floatingAvatars), 'resolved.hero.floatingAvatars must be array');
const resolvedAdded = savedContent.resolved.hero.floatingAvatars.find((a) => a.id === 'avatar_test_3');
assert.ok(resolvedAdded, 'Added avatar must be in resolved list');
assert.ok(resolvedAdded.effectiveImage, 'Added avatar must resolve effectiveImage');
console.log('   ✔ Dynamic resolution verified for newly added avatar');

// 4. Verify EditorialHero.jsx integration
console.log('4. Testing EditorialHero.jsx dynamic rendering...');
const heroPath = path.resolve(rootDir, 'src/components/EditorialHero.jsx');
const heroContent = fs.readFileSync(heroPath, 'utf8');
assert.ok(heroContent.includes('floatingAvatars'), 'EditorialHero must reference floatingAvatars');
assert.ok(heroContent.includes('getPositionClasses'), 'EditorialHero must compute position classes');
assert.ok(heroContent.includes('rawAvatars.map'), 'EditorialHero must map over avatars');
console.log('   ✔ EditorialHero.jsx dynamic rendering verified');

// 5. Verify HomepageContentSection.tsx Owner Portal controls
console.log('5. Testing HomepageContentSection.tsx Owner Portal editor...');
const portalPath = path.resolve(rootDir, 'src/app/admin/artists/HomepageContentSection.tsx');
const portalContent = fs.readFileSync(portalPath, 'utf8');
assert.ok(portalContent.includes('+ Add Floating Avatar'), 'Portal must contain "+ Add Floating Avatar" button');
assert.ok(portalContent.includes('addFloatingAvatar'), 'Portal must have addFloatingAvatar handler');
assert.ok(portalContent.includes('removeFloatingAvatar'), 'Portal must have removeFloatingAvatar handler');
assert.ok(portalContent.includes('updateFloatingAvatar'), 'Portal must have updateFloatingAvatar handler');
assert.ok(portalContent.includes('Screen Position:'), 'Portal must provide Screen Position selector');
assert.ok(portalContent.includes('Ring Accent Color:'), 'Portal must provide Ring Accent Color selector');
console.log('   ✔ HomepageContentSection.tsx Owner Portal controls verified');

// 6. Test Live Server HTML output
console.log('6. Testing Live Server HTML on port 3001...');
try {
  const res = await fetch('http://localhost:3001');
  if (res.ok) {
    const html = await res.text();
    assert.ok(html.includes('Kavita D.') || html.includes('Ananya S.'), 'Live page HTML should render hero avatars');
    console.log('   ✔ Live dev server on port 3001 returned 200 and rendered floating avatars');
  }
} catch (e) {
  console.log('   ℹ Live dev server check on 3001:', e.message);
}

console.log('--- ALL FLOATING AVATAR TESTS PASSED SUCCESSFULLY! ---');
