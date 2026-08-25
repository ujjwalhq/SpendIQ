const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      replaceInDir(p);
    } else if (p.endsWith('.jsx')) {
      let content = fs.readFileSync(p, 'utf8');
      content = content.replace(/style="font-variation-settings:\s*'FILL'\s*1;?"/g, "style={{fontVariationSettings: \"'FILL' 1\"}}");
      fs.writeFileSync(p, content);
    }
  });
}
replaceInDir('./src');
console.log("Done");
