const fs = require('fs');

const theme = JSON.parse(fs.readFileSync('design-theme-terracotta.json', 'utf8'));
const colors = theme.designTheme.namedColors || {};

let cssVars = '@import "tailwindcss";\n\n@theme {\n';
for (const [key, value] of Object.entries(colors)) {
  cssVars += `  --color-${key.replace(/_/g, '-')}: ${value};\n`;
}

cssVars += `  --spacing-margin: 3rem;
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
}

@layer base {
  :root {
    --bg-main: var(--color-background);
    --bg-secondary: var(--color-surface-container);
    --bg-surface: var(--color-surface);
    --text-primary: var(--color-on-surface);
    --text-muted: var(--color-on-surface-variant);
    --accent-gold: var(--color-primary);
    --border-subtle: var(--color-outline-variant);
    --border-accent: var(--color-primary);
  }

  html {
    scroll-behavior: smooth;
    font-family: 'Source Sans 3', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--color-on-surface);
    background-color: var(--color-background);
  }

  h1, h2, h3, h4, .font-serif-editorial {
    font-family: 'Playfair Display', Georgia, serif;
    letter-spacing: -0.01em;
  }
}

/* Elegant Scrollbar for Editorial Feel */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: var(--color-surface-container-low);
}
::-webkit-scrollbar-thumb {
  background: var(--color-surface-variant);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--color-outline);
}

/* Editorial Primary Button */
.btn-editorial-primary {
  background-color: var(--color-primary);
  color: var(--color-on-primary);
  font-family: 'Source Sans 3', sans-serif;
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 0.875rem 2rem;
  border-radius: 0.25rem;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
}
.btn-editorial-primary:hover {
  background-color: var(--color-primary-container);
  color: var(--color-on-primary-container);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(200, 90, 50, 0.15);
}

/* Editorial Ghost Button */
.btn-editorial-secondary {
  background-color: transparent;
  color: var(--color-on-surface);
  font-family: 'Source Sans 3', sans-serif;
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 0.875rem 2rem;
  border-radius: 0.25rem;
  border: 1px solid var(--color-outline-variant);
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}
.btn-editorial-secondary:hover {
  border-color: var(--color-outline);
  background-color: var(--color-surface-container);
}

/* Warm Light Hover Animations for Cards */
.editorial-card {
  background-color: var(--color-surface-container-low);
  border: 1px solid rgba(42, 39, 37, 0.08);
  border-radius: 0.5rem;
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.editorial-card:hover {
  background-color: var(--color-surface-container-lowest);
  box-shadow: 0 24px 48px rgba(42, 39, 37, 0.06);
  transform: translateY(-2px);
}

.img-zoom-container {
  overflow: hidden;
  border-radius: 0.5rem;
}
.img-zoom-container img {
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.img-zoom-container:hover img {
  transform: scale(1.02);
}

/* Terracotta Accent Link */
.gold-link {
  color: var(--color-primary);
  font-family: 'Source Sans 3', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  transition: gap 0.25s ease, color 0.25s ease;
}
.gold-link:hover {
  color: var(--color-primary-container);
  gap: 0.625rem;
}

/* Section Rule */
.section-divider {
  height: 1px;
  background-color: var(--color-outline-variant);
  opacity: 0.5;
  width: 100%;
}
`;

fs.writeFileSync('src/index.css', cssVars);
console.log('Updated src/index.css for Terracotta');
