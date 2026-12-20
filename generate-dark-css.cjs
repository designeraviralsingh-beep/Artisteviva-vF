const fs = require('fs');

const cssFile = 'src/index.css';
let content = fs.readFileSync(cssFile, 'utf8');

// Replace the @theme block
const newTheme = `@theme {
  --color-on-tertiary-fixed-variant: #d4cbb8;
  --color-on-primary-fixed-variant: #ffb59c;
  --color-surface-container-high: #2a2a26;
  --color-tertiary-container: #3d3d3a;
  --color-on-surface: #f4ebdd;
  --color-surface-bright: #333330;
  --color-on-secondary-fixed-variant: #bbcbb6;
  --color-inverse-on-surface: #1e1b19;
  --color-on-secondary-container: #e6e1d1;
  --color-on-primary-fixed: #390c00;
  --color-on-tertiary: #1c1c1a;
  --color-on-tertiary-container: #e3dec9;
  --color-surface-variant: #403e39;
  --color-tertiary-fixed-dim: #c9c6c1;
  --color-inverse-primary: #9f3c16;
  --color-background: #11110f;
  --color-primary: #c89b57;
  --color-surface-container-low: #191917;
  --color-primary-container: #4d3b1e;
  --color-on-primary-container: #f4ebdd;
  --color-outline: #524b40;
  --color-surface-container-lowest: #0a0a09;
  --color-surface-dim: #11110f;
  --color-tertiary-fixed: #e5e2dc;
  --color-primary-fixed-dim: #ffb59c;
  --color-surface: #11110f;
  --color-secondary-container: #3d3b31;
  --color-secondary-fixed-dim: #bbcbb6;
  --color-primary-fixed: #ffdbcf;
  --color-secondary: #9b9888;
  --color-error: #ffb4ab;
  --color-secondary-fixed: #d7e7d1;
  --color-on-primary: #1a1208;
  --color-outline-variant: #33302a;
  --color-surface-container: #22221f;
  --color-on-error-container: #ffdad6;
  --color-tertiary: #a8a69e;
  --color-on-tertiary-fixed: #1c1c18;
  --color-surface-tint: #c89b57;
  --color-on-secondary-fixed: #111f11;
  --color-on-secondary: #1c1b14;
  --color-error-container: #93000a;
  --color-inverse-surface: #e8e1de;
  --color-on-surface-variant: #b8ad9a;
  --color-on-error: #690005;
  --color-on-background: #f4ebdd;
  --color-surface-container-highest: #333330;
  --spacing-margin: 3rem;
  --spacing-space-sm: 0.75rem;
  --spacing-space-xs: 0.375rem;
  --spacing-gutter: 2rem;
  --spacing-space-xl: 6rem;
  --spacing-space-lg: 3rem;
  --spacing-space-md: 1.5rem;
  --font-body-lg: "Source Sans 3", sans-serif;
  --font-body-sm: "Source Sans 3", sans-serif;
  --font-headline-lg-mobile: "Playfair Display", serif;
  --font-headline-xl-mobile: "Playfair Display", serif;
  --font-label-md: "Source Sans 3", sans-serif;
  --font-body-md: "Source Sans 3", sans-serif;
  --font-headline-md: "Playfair Display", serif;
  --font-label-sm: "Source Sans 3", sans-serif;
  --font-headline-lg: "Playfair Display", serif;
  --font-headline-xl: "Playfair Display", serif;
  --font-headline-sm: "Playfair Display", serif;
  --font-display-xl: "Playfair Display", serif;
  --radius-sm: 0.125rem;
  --radius-DEFAULT: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-full: 9999px;
}`;

content = content.replace(/@theme \{[\s\S]*?\n\}/m, newTheme);

// Ensure cursors use the new primary color #c89b57
content = content.replace(/%239f3c16/g, '%23c89b57');
content = content.replace(/%23c85a32/g, '%23c89b57');

fs.writeFileSync(cssFile, content);
console.log('Dark mode theme applied successfully.');
