const fs = require('fs');
const path = require('path');

const hexMap = {
  '#080807': '#11110F',
  '#11100D': '#191917',
  '#24201A': '#22221F',
  '#F1E3D0': '#F4EBDD',
  '#B9A58C': '#B8AD9A',
  '#D7B37A': '#C89B57',
  '#C5A168': '#B68A48', // Darker gold for hover states
  '#1A1813': '#1D1C19',
  '#3A332A': '#33322E'
};

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.jsx') || p.endsWith('.css')) {
      let c = fs.readFileSync(p, 'utf8');
      let changed = false;
      
      for (const [oldHex, newHex] of Object.entries(hexMap)) {
        // Replace exact case
        const exactRegex = new RegExp(oldHex, 'g');
        if (exactRegex.test(c)) {
          c = c.replace(exactRegex, newHex);
          changed = true;
        }
        
        // Replace lowercase hex
        const lowerOldHex = oldHex.toLowerCase();
        const lowerRegex = new RegExp(lowerOldHex, 'g');
        if (lowerRegex.test(c)) {
          c = c.replace(lowerRegex, newHex.toLowerCase());
          changed = true;
        }
      }
      
      if (changed) {
        fs.writeFileSync(p, c);
      }
    }
  }
}

walk('src');
console.log('Hex codes replaced successfully.');
