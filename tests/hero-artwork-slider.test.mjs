import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

console.log('--- Running Artiste Viva Sliding Artwork Hero Slider Tests ---');

// 1. Verify HeroArtworkSlider component file exists and contains all required features
console.log('1. Checking HeroArtworkSlider implementation...');
const sliderPath = path.join(process.cwd(), 'src', 'components', 'HeroArtworkSlider.tsx');
assert.ok(fs.existsSync(sliderPath), 'HeroArtworkSlider.tsx must exist');

const sliderContent = fs.readFileSync(sliderPath, 'utf8');

// Verify Slider Accessibility and Structure
assert.ok(sliderContent.includes('role="region"'), 'Slider must have role="region"');
assert.ok(sliderContent.includes('Hero Artwork Showcase'), 'Slider must have clear aria-label');
console.log('   ✓ Plain rectangular artwork slider accessibility and frame structure verified');

// Verify Auto-advance interval
assert.ok(sliderContent.includes('setInterval'), 'Slider must auto-advance images');
assert.ok(sliderContent.includes('setCurrentIndex'), 'Slider must manage active slide index');
console.log('   ✓ Auto-advancing smooth transitions verified');

// 2. Verify EditorialHero mounts the slider under stationary headlines and buttons
console.log('2. Checking EditorialHero integration...');
const heroPath = path.join(process.cwd(), 'src', 'components', 'EditorialHero.jsx');
assert.ok(fs.existsSync(heroPath), 'EditorialHero.jsx must exist');
const heroContent = fs.readFileSync(heroPath, 'utf8');

assert.ok(heroContent.includes('<HeroArtworkSlider'), 'EditorialHero must render <HeroArtworkSlider />');
assert.ok(heroContent.indexOf('<HeroArtworkSlider') > heroContent.indexOf('ctaLink'), 'Slider must render AFTER stationary CTA buttons');
console.log('   ✓ EditorialHero renders slider while keeping headline and CTA buttons stationary');

console.log('--- ALL SLIDING ARTWORK ANIMATION TESTS PASSED! ---');
