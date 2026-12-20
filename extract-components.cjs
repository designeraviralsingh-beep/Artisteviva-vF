const fs = require('fs');

const pageFile = 'src/app/page.tsx';
let content = fs.readFileSync(pageFile, 'utf-8');

// Extract Header
const headerMatch = content.match(/<header[\s\S]*?<\/header>/);
if (headerMatch) {
    const headerContent = headerMatch[0];
    const headerComponent = `import Link from 'next/link';\n\nexport default function Header() {\n  return (\n    ${headerContent}\n  );\n}\n`;
    // We can replace a href="#" with Link href="..."
    fs.writeFileSync('src/components/Header.tsx', headerComponent.replace(/<a /g, '<Link ').replace(/<\/a>/g, '</Link>'));
    console.log('Created Header.tsx');
}

// Extract Footer
const footerMatch = content.match(/<footer[\s\S]*?<\/footer>/);
if (footerMatch) {
    const footerContent = footerMatch[0];
    const footerComponent = `import Link from 'next/link';\n\nexport default function Footer() {\n  return (\n    ${footerContent}\n  );\n}\n`;
    fs.writeFileSync('src/components/Footer.tsx', footerComponent.replace(/<a /g, '<Link ').replace(/<\/a>/g, '</Link>'));
    console.log('Created Footer.tsx');
}

// Remove header and footer from all pages
const pages = [
    'src/app/page.tsx',
    'src/app/gallery-shop/page.tsx',
    'src/app/artists/[id]/page.tsx',
    'src/app/commissions/page.tsx',
    'src/app/artists/page.tsx'
];

for (const page of pages) {
    if (fs.existsSync(page)) {
        let pageContent = fs.readFileSync(page, 'utf-8');
        pageContent = pageContent.replace(/<header[\s\S]*?<\/header>/, '');
        pageContent = pageContent.replace(/<footer[\s\S]*?<\/footer>/, '');
        fs.writeFileSync(page, pageContent);
        console.log(`Removed header/footer from ${page}`);
    }
}
