const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      replaceInDir(p);
    } else if (p.endsWith('.jsx')) {
      let content = fs.readFileSync(p, 'utf8');
      content = content.replace(/viewbox=/g, 'viewBox=');
      content = content.replace(/fill-rule=/g, 'fillRule=');
      content = content.replace(/clip-rule=/g, 'clipRule=');
      content = content.replace(/stroke-width=/g, 'strokeWidth=');
      content = content.replace(/stroke-linecap=/g, 'strokeLinecap=');
      content = content.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
      fs.writeFileSync(p, content);
    }
  });
}
replaceInDir('./src');
console.log("Done SVG fix");
