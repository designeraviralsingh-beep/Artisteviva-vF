const fs = require('fs');
const path = require('path');
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.jsx')) {
      let c = fs.readFileSync(p, 'utf8');
      if (c.includes('type="range"')) {
        c = c.replace(/value="(\d+)"/g, 'defaultValue="$1"');
        c = c.replace(/oninput="[^"]*"/g, '');
        fs.writeFileSync(p, c);
      }
    }
  }
}
walk('src/app');
console.log('Inputs fixed');
