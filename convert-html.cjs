const fs = require('fs');

function convertHtmlToJsx(html) {
    // Basic replacements
    let jsx = html.replace(/class=/g, 'className=');
    jsx = jsx.replace(/for=/g, 'htmlFor=');
    
    // Convert style="background-image: url('...');" to style={{ backgroundImage: 'url(...)' }}
    jsx = jsx.replace(/style="background-image:\s*url\('([^']+)'\);?"/g, 'style={{ backgroundImage: `url(\'$1\')` }}');
    
    // Same for style="font-variation-settings: 'FILL' 0;"
    jsx = jsx.replace(/style="font-variation-settings:\s*'([^']+)'\s*([^;]+);?"/g, 'style={{ fontVariationSettings: `\'$1\' $2` }}');
    
    // Remove DOCTYPE, html, head, body tags (keep contents of body)
    const bodyMatch = jsx.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyMatch) {
        jsx = bodyMatch[1];
    }
    
    // Find unclosed img, input, br, hr tags and close them
    jsx = jsx.replace(/<(img|input|br|hr)([^>]*?)(?<!\/)>/g, '<$1$2 />');
    
    // Fix any double closed tags like <img ... /> />
    jsx = jsx.replace(/\/> \/>/g, '/>');

    // Fix stroke-width, stroke-linecap, stroke-linejoin, fill-rule, clip-rule SVG attributes
    jsx = jsx.replace(/stroke-width=/g, 'strokeWidth=');
    jsx = jsx.replace(/stroke-linecap=/g, 'strokeLinecap=');
    jsx = jsx.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
    jsx = jsx.replace(/fill-rule=/g, 'fillRule=');
    jsx = jsx.replace(/clip-rule=/g, 'clipRule=');
    jsx = jsx.replace(/clip-path=/g, 'clipPath=');
    
    // In React, <!-- comments --> need to be {/* comments */}
    jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/* $1 */}');

    return `<>\n${jsx}\n</>`;
}

const files = [
    { src: 'home.html', dest: 'src/app/page.tsx', name: 'Home' },
    { src: 'gallery_shop.html', dest: 'src/app/gallery-shop/page.tsx', name: 'GalleryShop' },
    { src: 'elena_vance.html', dest: 'src/app/artists/[id]/page.tsx', name: 'ArtistProfile' },
    { src: 'commissions_hub.html', dest: 'src/app/commissions/page.tsx', name: 'CommissionsHub' },
    { src: 'portrait_artists.html', dest: 'src/app/artists/page.tsx', name: 'PortraitArtists' }
];

for (const file of files) {
    if (fs.existsSync(file.src)) {
        const html = fs.readFileSync(file.src, 'utf-8');
        let jsx = convertHtmlToJsx(html);
        
        const componentCode = `export default function ${file.name}() {\n  return (\n    ${jsx}\n  );\n}\n`;
        
        const dir = file.dest.substring(0, file.dest.lastIndexOf('/'));
        fs.mkdirSync(dir, { recursive: true });
        
        fs.writeFileSync(file.dest, componentCode);
        console.log(`Converted ${file.src} to ${file.dest}`);
    }
}
