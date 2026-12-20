const fs = require('fs');
const path = require('path');
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.jsx')) {
      let c = fs.readFileSync(p, 'utf8');
      if (c.includes('style=')) {
        // Fix string styles to object styles for font-variation-settings
        c = c.replace(/style="font-variation-settings:\s*'FILL'\s*1;?"/g, "style={{ fontVariationSettings: \"'FILL' 1\" }}");
        c = c.replace(/style="font-variation-settings:\s*'FILL'\s*0;?"/g, "style={{ fontVariationSettings: \"'FILL' 0\" }}");
        
        fs.writeFileSync(p, c);
      }
    }
  }
}
walk('src/app');
console.log('Styles fixed');
