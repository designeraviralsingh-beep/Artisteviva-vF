const fs = require('fs');
const files = [
    'src/app/page.tsx',
    'src/app/gallery-shop/page.tsx',
    'src/app/artists/[id]/page.tsx',
    'src/app/commissions/page.tsx',
    'src/app/artists/page.tsx'
];
for (const file of files) {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf-8');
        content = content.replace(/onclick="[^"]*"/g, '');
        content = content.replace(/onInput="[^"]*"/g, '');
        fs.writeFileSync(file, content);
    }
}
