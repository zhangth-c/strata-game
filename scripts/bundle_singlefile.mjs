import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const isPagesMode = process.argv.includes('--pages');
const distDir = path.resolve('dist');
const rawIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

if (isPagesMode) {
  // Verify Vite output uses strictly relative './' asset paths so GitHub Pages works on both
  // https://<user>.github.io/<repo>/ subpaths and custom root domains!
  assert(
    !/\b(?:src|href)="\/(?!\/)/.test(rawIndexHtml),
    'Found root-absolute asset path in dist/index.html; expected relative "./" paths for GitHub Pages compatibility!'
  );
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(path.join(distDir, '404.html'), rawIndexHtml, 'utf8');
}

let html = rawIndexHtml;

// Inline SVG favicon as a data URI for zero-dependency offline single-file HTMLs
html = html.replace(/<link[^>]+rel="icon"[^>]+href="([^"]+)"[^>]*>/g, (full, href) => {
  const iconPath = path.join(distDir, href.replace(/^\.\//, ''));
  if (!fs.existsSync(iconPath)) return full;
  const b64 = fs.readFileSync(iconPath).toString('base64');
  return `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64}" />`;
});

// Inline local CSS <link rel="stylesheet" ... href="./assets/..."> inside <head> (keep external font links intact)
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (full, href) => {
  if (/^https?:\/\//i.test(href)) return full;
  const cssPath = path.join(distDir, href.replace(/^\.\//, ''));
  const css = fs.readFileSync(cssPath, 'utf8');
  return `<style>\n${css}\n</style>`;
});

// Extract JS <script type="module" ... src="./assets/..."></script> and place right before </body>
let inlinedScripts = '';
html = html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const jsPath = path.join(distDir, src.replace(/^\.\//, ''));
  const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
  inlinedScripts += `<script>\n(function(){\n"use strict";\n${js}\n})();\n</script>\n`;
  return '';
});

// IMPORTANT: Always use a replacer function `() => ...` so `$&`, `$$`, `$'` in minified JS
// (such as `sa===$&&(...)`) are NEVER interpreted as special replacement patterns!
html = html.replace('</body>', () => `${inlinedScripts}  </body>`);

// Build-time integrity & syntax verification on final standalone HTML
const bodyCloseCount = (html.match(/<\/body>/gi) || []).length;
assert.equal(bodyCloseCount, 1, `Expected exactly 1 </body> tag in bundled HTML, got ${bodyCloseCount}`);
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert(scriptMatch, 'Missing inlined <script> block in bundled HTML');
new vm.Script(scriptMatch[1]); // Throws SyntaxError immediately if bundle is malformed

const outEnZh = path.join(distDir, 'strata-standalone.html');
const outZhNamed = path.join(distDir, '地层志-五十亿分之一.html');
fs.writeFileSync(outEnZh, html, 'utf8');
fs.writeFileSync(outZhNamed, html, 'utf8');

if (!isPagesMode) {
  const outIndex = path.join(distDir, 'index.html');
  fs.writeFileSync(outIndex, html, 'utf8');
}

const kb = (fs.statSync(outEnZh).size / 1024).toFixed(1);
if (isPagesMode) {
  console.log(
    `Prepared GitHub Pages dist/ bundle (relative ./ paths + .nojekyll + 404.html + ${kb} KB offline standalone HTMLs):\n  - ${path.join(distDir, 'index.html')}\n  - ${path.join(distDir, '.nojekyll')}\n  - ${path.join(distDir, '404.html')}\n  - ${outEnZh}\n  - ${outZhNamed}`
  );
} else {
  console.log(
    `Bundled & syntax-verified standalone files (${kb} KB):\n  - ${outEnZh}\n  - ${outZhNamed}\n  - ${path.join(distDir, 'index.html')}`
  );
}
