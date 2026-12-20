const fs = require('fs');
let code = fs.readFileSync('src/app/commissions/portrait-artists/page.jsx', 'utf8');

// Replace <a> tags pointing to '#' with <Link> tags pointing to '/artist-studio'
// Wait, the "Inquire with Curator" button should point to /contact
code = code.replace(/<a([\s\S]*?)href=\"#\"([\s\S]*?)>([\s\S]*?)Inquire with Curator([\s\S]*?)<\/a>/g, '<Link$1href="/contact"$2>$3Inquire with Curator$4</Link>');
code = code.replace(/<a([\s\S]*?)href=\"#\"([\s\S]*?)>/g, '<Link$1href="/artist-studio"$2>');
code = code.replace(/<\/a>/g, '</Link>');

fs.writeFileSync('src/app/commissions/portrait-artists/page.jsx', code);
console.log('Replaced links in page.jsx');
