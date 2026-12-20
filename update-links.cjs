const fs = require('fs');
const glob = require('fs').globSync || require('glob').sync || function(p){ return []; }; // If I don't have glob, I'll just hardcode files

const files = [
    'src/components/Header.tsx',
    'src/components/Footer.tsx',
    'src/app/page.tsx',
    'src/app/artists/page.tsx',
    'src/app/commissions/page.tsx',
    'src/app/gallery-shop/page.tsx'
];

for (const file of files) {
    if (!fs.existsSync(file)) continue;
    let content = fs.readFileSync(file, 'utf-8');

    // Make sure Link is imported if it's not
    if (!content.includes("import Link from 'next/link'") && content.includes('<Link')) {
        // Wait, Header and Footer already have Link imported. Other pages have <a> instead of Link.
        // If we replace <a with <Link, we must add the import.
    }

    // Header / Footer specific data-paths
    content = content.replace(/data-path="home" href="#"/g, 'data-path="home" href="/"');
    content = content.replace(/data-path="portrait-artists" href="#"/g, 'data-path="portrait-artists" href="/artists"');
    content = content.replace(/data-path="commissions-hub" href="#"/g, 'data-path="commissions-hub" href="/commissions"');
    content = content.replace(/data-path="gallery-shop" href="#"/g, 'data-path="gallery-shop" href="/gallery-shop"');
    
    // Other links in Header/Footer
    content = content.replace(/href="#"(.*?)>Portrait Artists/g, 'href="/artists"$1>Portrait Artists');
    content = content.replace(/href="#"(.*?)>Commissions Hub/g, 'href="/commissions"$1>Commissions Hub');
    content = content.replace(/href="#"(.*?)>Gallery Shop/g, 'href="/gallery-shop"$1>Gallery Shop');
    content = content.replace(/href="#"(.*?)>Home/g, 'href="/"$1>Home');

    // Replace generic <a with <Link
    let addedLinkImport = false;
    if (content.includes('<a ')) {
        content = content.replace(/<a /g, '<Link ');
        content = content.replace(/<\/a>/g, '</Link>');
        addedLinkImport = true;
    }

    // Replace specific generic links that we can map in page.tsx
    content = content.replace(/href="#"(.*?)>Find an Artist/g, 'href="/artists"$1>Find an Artist');
    content = content.replace(/href="#"(.*?)>Post a Commission/g, 'href="/commissions"$1>Post a Commission');
    content = content.replace(/href="#"(.*?)>Start a Commission/g, 'href="/commissions"$1>Start a Commission');
    content = content.replace(/href="#"(.*?)>Browse Gallery Shop/g, 'href="/gallery-shop"$1>Browse Gallery Shop');
    content = content.replace(/href="#"(.*?)>View Full Directory/g, 'href="/artists"$1>View Full Directory');
    content = content.replace(/href="#"(.*?)>Shop All Artifacts/g, 'href="/gallery-shop"$1>Shop All Artifacts');
    
    // View Profile buttons in artists/page.tsx
    content = content.replace(/href="#"(.*?)>View Profile/g, 'href="/artists/elena-vance"$1>View Profile');

    // Add import if needed
    if (addedLinkImport && !content.includes("import Link from")) {
        content = "import Link from 'next/link';\n" + content;
    }

    fs.writeFileSync(file, content);
}
