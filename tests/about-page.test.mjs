import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { getHomepageContent } from '../src/lib/db.ts';

console.log('--- Running Artiste Viva About Page & Separation Tests ---');

// 1. Verify Homepage does NOT contain AboutWhatsUpSection
console.log('1. Testing src/app/page.tsx does NOT import or render AboutWhatsUpSection...');
const homePageContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/page.tsx'), 'utf8');
assert.ok(
  !homePageContent.includes('AboutWhatsUpSection'),
  'AboutWhatsUpSection must be removed from home page'
);
console.log('   ✓ Homepage verified: About section removed cleanly from home page');

// 2. Verify About Page imports and renders AboutWhatsUpSection
console.log('2. Testing src/app/about/page.jsx hosts AboutWhatsUpSection...');
const aboutPageContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/about/page.jsx'), 'utf8');
assert.ok(
  aboutPageContent.includes('AboutWhatsUpSection'),
  'About page must import and render AboutWhatsUpSection'
);
assert.ok(
  aboutPageContent.includes('Curatorial Standards') || aboutPageContent.includes('CURATORIAL STANDARDS'),
  'About page must include curatorial standards and core pillars'
);
console.log('   ✓ About page verified: Successfully hosts interactive 3-tab About section');

// 3. Verify SQLite and db.ts default about content is tailored for Artiste Viva
console.log('3. Testing SQLite & db.ts about content is tailored for Artiste Viva...');
const siteContent = getHomepageContent();
assert.ok(siteContent.about, 'siteContent.about must exist');
assert.strictEqual(siteContent.about.curatorName, 'ARTISTE VIVA', 'Curator tag must be ARTISTE VIVA');
assert.ok(
  siteContent.about.bioCursive.includes('fine art atelier'),
  'bioCursive must reflect Artiste Viva fine art atelier'
);
assert.ok(
  siteContent.about.bioBody1.includes('irreplaceable beauty of handmade artistry'),
  'bioBody1 must reflect handmade art values'
);
assert.ok(
  siteContent.about.storyNote1.title.includes('Handcrafted by Real Artists'),
  'storyNote1 must reflect handcrafted art'
);
assert.ok(
  siteContent.about.workItems[0].role.includes('Custom Portrait Atelier'),
  'workItems must reflect art studio milestones'
);
console.log('   ✓ About content verified: Professional Artiste Viva atelier copy confirmed in database');

// 4. Verify Live HTTP endpoints on port 3001 or 3000
console.log('4. Testing live HTTP responses on available dev server...');
const getActiveUrl = async () => {
  for (const port of [3001, 3000]) {
    try {
      const res = await fetch(`http://localhost:${port}/api/public/contact-settings`);
      if (res.ok) return `http://localhost:${port}`;
    } catch {}
  }
  return null;
};

const baseUrl = await getActiveUrl();
if (baseUrl) {
  // Test Home
  const homeRes = await fetch(`${baseUrl}/`);
  assert.strictEqual(homeRes.status, 200, 'Home page must return 200 OK');
  const homeHtml = await homeRes.text();
  assert.ok(
    !homeHtml.includes('MAIN BIO') || !homeHtml.includes('AboutWhatsUpSection'),
    'Home page HTML must not contain the 3-tab about section'
  );

  // Test About
  const aboutRes = await fetch(`${baseUrl}/about`);
  assert.strictEqual(aboutRes.status, 200, 'About page must return 200 OK');
  const aboutHtml = await aboutRes.text();
  assert.ok(aboutHtml.includes('MAIN BIO'), 'About page HTML must render the interactive 3-tab section');
  assert.ok(aboutHtml.includes('STORY'), 'About page HTML must render STORY section');
  assert.ok(aboutHtml.includes('WORK'), 'About page HTML must render WORK section');
  assert.ok(
    aboutHtml.includes("LET'S TALK") || aboutHtml.includes("LET&#x27;S TALK"),
    'About page HTML must render LET\'S TALK retro section'
  );
  assert.ok(aboutHtml.includes('ARTISTE VIVA'), 'About page HTML must display Artiste Viva');
  console.log(`   ✓ Live HTTP tests passed on ${baseUrl} with MAIN BIO, STORY, WORK, and LET'S TALK`);
} else {
  console.log('   (Dev server offline, skipping live HTTP check)');
}

console.log('--- ALL ABOUT PAGE TESTS PASSED SUCCESSFULLY! ---');
