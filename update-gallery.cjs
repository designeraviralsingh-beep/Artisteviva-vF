const fs = require('fs');

const file = 'src/app/gallery-shop/page.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Add use client
if (!content.includes('"use client"')) {
    content = `"use client";\n` + content;
}

// Replace Add to Bag buttons
content = content.replace(
    /<button className="bg-surface-container border border-outline-variant text-on-surface px-space-sm py-space-xs rounded font-label-sm hover:bg-primary hover:text-on-primary hover:border-transparent transition-all">Add to Bag<\/button>/g,
    '<button onClick={() => alert("Added to bag!")} className="bg-surface-container border border-outline-variant text-on-surface px-space-sm py-space-xs rounded font-label-sm hover:bg-primary hover:text-on-primary hover:border-transparent transition-all">Add to Bag</button>'
);

fs.writeFileSync(file, content);
