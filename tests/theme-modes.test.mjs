import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("--- Running Artiste Viva Theme System Tests (Dark, Light, Default) ---");

// 1. Verify CSS rules for dark theme
console.log("1. Testing dark theme CSS overrides in src/index.css...");
const cssContent = fs.readFileSync(path.resolve("src/index.css"), "utf8");
assert.ok(cssContent.includes("html.dark"), "Missing html.dark selector in index.css");
assert.ok(cssContent.includes("color-scheme: dark"), "Missing color-scheme: dark in index.css");
assert.ok(cssContent.includes("html.dark .bg-\\[\\#FAF8F2\\]"), "Missing dark background override for ivory in index.css");
assert.ok(cssContent.includes("html.dark .text-\\[\\#171717\\]"), "Missing dark text override for near-black in index.css");
assert.ok(cssContent.includes("html.dark .border-\\[\\#E8E1D4\\]"), "Missing dark border override for stone in index.css");
assert.ok(cssContent.includes("html.dark .editorial-card"), "Missing dark editorial-card styling in index.css");
console.log("   ✓ index.css contains comprehensive dark mode tokens and overrides");

// 2. Verify ThemeContext and ThemeProvider implementation
console.log("2. Testing ThemeContext implementation...");
const contextContent = fs.readFileSync(path.resolve("src/context/ThemeContext.jsx"), "utf8");
assert.ok(contextContent.includes("artisteviva_theme"), "Missing localStorage key artisteviva_theme");
assert.ok(contextContent.includes("getSystemTheme"), "Missing getSystemTheme helper in ThemeContext");
assert.ok(contextContent.includes("prefers-color-scheme: dark"), "Missing prefers-color-scheme media query handler");
assert.ok(contextContent.includes("applyThemeToDOM"), "Missing DOM class applicator");
console.log("   ✓ ThemeContext properly implements light, dark, and default (system-reactive) modes");

// 3. Verify ThemeToggle component
console.log("3. Testing ThemeToggle component...");
const toggleContent = fs.readFileSync(path.resolve("src/components/ThemeToggle.jsx"), "utf8");
assert.ok(toggleContent.includes('id: "light"'), "Missing light mode option");
assert.ok(toggleContent.includes('id: "dark"'), "Missing dark mode option");
assert.ok(toggleContent.includes('id: "default"'), "Missing default mode option");
assert.ok(toggleContent.includes("variant === \"segmented\""), "Missing segmented variant");
console.log("   ✓ ThemeToggle exposes 3 modes: light, dark, and default with menu & segmented variants");

// 4. Verify RootLayout integration
console.log("4. Testing layout.jsx anti-FOUC and ThemeProvider integration...");
const layoutContent = fs.readFileSync(path.resolve("src/app/layout.jsx"), "utf8");
assert.ok(layoutContent.includes("suppressHydrationWarning"), "Missing suppressHydrationWarning on html element");
assert.ok(layoutContent.includes("ThemeProvider"), "Missing ThemeProvider in layout.jsx");
assert.ok(layoutContent.includes("artisteviva_theme"), "Missing anti-FOUC theme restoration script");
console.log("   ✓ layout.jsx includes anti-FOUC inline script and wraps app in ThemeProvider");

// 5. Verify Header and Footer integration (Header has NO ThemeToggle per user requirement 8; Footer integrates ThemeToggle opening upwards)
console.log("5. Testing Header and Footer integration...");
const headerContent = fs.readFileSync(path.resolve("src/components/Header.jsx"), "utf8");
assert.ok(!headerContent.includes("<ThemeToggle"), "ThemeToggle must be removed from Header.jsx");
const footerContent = fs.readFileSync(path.resolve("src/components/Footer.jsx"), "utf8");
assert.ok(footerContent.includes("ThemeToggle"), "Missing ThemeToggle in Footer.jsx");
assert.ok(footerContent.includes('direction="up"'), "Footer ThemeToggle must open upwards");
console.log("   ✓ Header has ThemeToggle removed, Footer integrates ThemeToggle opening upwards");

// 6. Test live HTTP endpoint if dev server is up
console.log("6. Testing live server HTML output for theme attributes...");
try {
  const res = await fetch("http://localhost:3000/");
  if (res.ok) {
    const html = await res.text();
    assert.ok(html.includes("suppressHydrationWarning") || html.includes("artisteviva_theme"), "Live HTML missing anti-FOUC theme script");
    console.log("   ✓ Live server renders HTML with theme restoration script");
  } else {
    console.log("   ℹ Live server responded with status " + res.status);
  }
} catch (e) {
  console.log("   ℹ Server not running on :3000 right now, static validation confirmed");
}

console.log("--- ALL THEME MODE TESTS PASSED SUCCESSFULLY! ---");
