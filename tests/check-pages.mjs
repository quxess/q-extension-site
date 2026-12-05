// Run with:  node tests/check-pages.mjs
// Guards against the "giant icons" bug: browsers can keep an old style.css
// for hours, so (1) every page must load style.css with a ?v= version tag,
// and (2) small icons must carry width/height so they stay small even if CSS
// is stale or missing.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'privacy.html', 'work-tools.html',
  ...readdirSync(join(root, 'works')).filter(f => f.endsWith('.html')).map(f => 'works/' + f)];

const failures = [];
for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  for (const link of html.match(/<link rel="stylesheet"[^>]*style\.css[^>]*>/g) || []) {
    if (!/style\.css\?v=[\w.-]+"/.test(link)) failures.push(`${page}: style.css has no ?v= version tag`);
  }
  // Small icons (privacy page info blocks) must be sized in the HTML itself.
  for (const img of html.match(/class="info-block-icon"><img\b[^>]*>/g) || []) {
    if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) {
      failures.push(`${page}: <img> without width/height -> ${img.slice(0, 80)}`);
    }
  }
}

if (failures.length) {
  console.log(`FAIL (${failures.length})\n` + failures.join('\n'));
  process.exit(1);
}
console.log(`PASS: ${pages.length} pages checked`);
