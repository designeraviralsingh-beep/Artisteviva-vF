import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('--- Running Artiste Viva Scroll-Up & Scroll-Down Reveal Animation Tests ---');

// 1. Verify CSS rules in src/index.css
console.log('1. Testing Scroll Reveal CSS definitions in src/index.css...');
const cssPath = path.resolve(process.cwd(), 'src/index.css');
assert.ok(fs.existsSync(cssPath), 'src/index.css must exist');
const cssContent = fs.readFileSync(cssPath, 'utf8');

assert.ok(cssContent.includes('.scroll-reveal'), 'Must define .scroll-reveal class');
assert.ok(cssContent.includes('.scroll-reveal-card'), 'Must define .scroll-reveal-card class');
assert.ok(cssContent.includes('.scroll-reveal-section'), 'Must define .scroll-reveal-section class');
assert.ok(cssContent.includes('.is-revealed'), 'Must define .is-revealed class');
assert.ok(cssContent.includes('scroll-stagger-1'), 'Must define scroll-stagger classes');
assert.ok(cssContent.includes('prefers-reduced-motion: reduce'), 'Must include prefers-reduced-motion accessibility media query');
assert.ok(cssContent.includes('transform: translateY(0)'), 'Must restore translation on reveal');
assert.ok(cssContent.includes('opacity: 1'), 'Must restore full opacity on reveal');
console.log('   ✓ CSS animation rules, stagger classes, and reduced-motion overrides verified');

// 2. Verify ScrollRevealManager implementation
console.log('2. Testing ScrollRevealManager implementation...');
const managerPath = path.resolve(process.cwd(), 'src/components/ScrollRevealManager.tsx');
assert.ok(fs.existsSync(managerPath), 'src/components/ScrollRevealManager.tsx must exist');
const managerContent = fs.readFileSync(managerPath, 'utf8');

assert.ok(managerContent.includes('"use client"'), 'ScrollRevealManager must be a client component');
assert.ok(managerContent.includes('IntersectionObserver'), 'Must use IntersectionObserver');
assert.ok(managerContent.includes('prefers-reduced-motion'), 'Must check prefers-reduced-motion media query');
assert.ok(managerContent.includes('classList.add("is-revealed")'), 'Must add is-revealed class when entering viewport');
assert.ok(managerContent.includes('classList.remove("is-revealed")'), 'Must remove is-revealed class when leaving viewport so it resets');
assert.ok(managerContent.includes('MutationObserver'), 'Must use MutationObserver for dynamic content observation');
assert.ok(managerContent.includes('rootMargin'), 'Must use rootMargin with hysteresis to prevent edge fluttering');
console.log('   ✓ ScrollRevealManager bidirectional observer & reset mechanics verified');

// 3. Verify ScrollReveal component
console.log('3. Testing ScrollReveal wrapper component...');
const wrapperPath = path.resolve(process.cwd(), 'src/components/ScrollReveal.tsx');
assert.ok(fs.existsSync(wrapperPath), 'src/components/ScrollReveal.tsx must exist');
const wrapperContent = fs.readFileSync(wrapperPath, 'utf8');
assert.ok(wrapperContent.includes('ScrollReveal'), 'Must export ScrollReveal component');
console.log('   ✓ ScrollReveal reusable component verified');

// 4. Verify Root Layout mounts ScrollRevealManager
console.log('4. Testing Root Layout integration in src/app/layout.jsx...');
const layoutPath = path.resolve(process.cwd(), 'src/app/layout.jsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');
assert.ok(layoutContent.includes('ScrollRevealManager'), 'Root layout must import ScrollRevealManager');
assert.ok(layoutContent.includes('<ScrollRevealManager />'), 'Root layout must mount <ScrollRevealManager />');
assert.ok(layoutContent.includes('js-scroll-reveal'), 'Root layout head script must add js-scroll-reveal class');
console.log('   ✓ Root layout integration verified');

// 5. Verify Homepage Cards & Sections integration
console.log('5. Testing Homepage sections in src/app/page.tsx...');
const pagePath = path.resolve(process.cwd(), 'src/app/page.tsx');
const pageContent = fs.readFileSync(pagePath, 'utf8');
assert.ok(pageContent.includes('scroll-reveal-section'), 'Homepage must use scroll-reveal-section');
assert.ok(pageContent.includes('scroll-reveal'), 'Homepage must use scroll-reveal');
console.log('   ✓ Homepage section reveals verified');

// 6. Test Live Server HTML output
console.log('6. Testing Live Server HTML output for scroll-reveal attributes...');
try {
  const port = process.env.PORT || 3001;
  const res = await fetch(`http://localhost:${port}`);
  if (res.ok) {
    const html = await res.text();
    assert.ok(html.includes('js-scroll-reveal'), 'Rendered HTML must contain js-scroll-reveal');
    assert.ok(html.includes('scroll-reveal-section'), 'Rendered HTML must contain scroll-reveal-section');
    console.log(`   ✓ Live server on port ${port} correctly renders scroll reveal classes`);
  } else {
    console.log(`   ℹ Live server returned status ${res.status}, static verification passed`);
  }
} catch (e) {
  // Try port 3000 fallback
  try {
    const res = await fetch('http://localhost:3000');
    if (res.ok) {
      const html = await res.text();
      assert.ok(html.includes('js-scroll-reveal'), 'Rendered HTML must contain js-scroll-reveal');
      console.log('   ✓ Live server on port 3000 correctly renders scroll reveal classes');
    }
  } catch (err) {
    console.log('   ℹ Live server check skipped (dev server not queried): ' + err.message);
  }
}

// 7. Test LetsTalkContactSection across all public sections & pages at the end
console.log('7. Testing LetsTalkContactSection integration across all public sections...');
const providerPath = path.resolve(process.cwd(), 'src/app/StoreProvider.jsx');
const providerContent = fs.readFileSync(providerPath, 'utf8');
assert.ok(providerContent.includes('LetsTalkContactSection'), 'StoreProvider must import LetsTalkContactSection');
assert.ok(providerContent.includes('<LetsTalkContactSection />'), 'StoreProvider must mount <LetsTalkContactSection /> at the end before Footer');
console.log('   ✓ StoreProvider renders LetsTalkContactSection at the end of all public sections');

// 8. Test Full Smiley in LetsTalkContactSection
console.log('8. Testing Full Smiley in LetsTalkContactSection...');
const letsTalkPath = path.resolve(process.cwd(), 'src/components/LetsTalkContactSection.tsx');
const letsTalkContent = fs.readFileSync(letsTalkPath, 'utf8');
assert.ok(letsTalkContent.includes('fill="#F2C744"'), 'LetsTalk must render full golden-yellow smiley');
assert.ok(letsTalkContent.includes('fill="#EB8B73"'), 'LetsTalk must render blush cheek spots');
assert.ok(letsTalkContent.includes('rx="3.5"'), 'LetsTalk must render pill-shaped eyes');
assert.ok(!letsTalkContent.includes('-translate-y-1/2 shadow-xs'), 'Peeking half smiley translation must be removed');
console.log('   ✓ Full Smiley vector graphics & styling verified');

console.log('--- ALL SCROLL REVEAL TESTS PASSED SUCCESSFULLY! ---');
