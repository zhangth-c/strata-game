import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const distDir = path.resolve('dist');
let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Inline CSS <link rel="stylesheet" ... href="./assets/..."> inside <head>
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (_, href) => {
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
const outIndex = path.join(distDir, 'index.html');
fs.writeFileSync(outEnZh, html, 'utf8');
fs.writeFileSync(outZhNamed, html, 'utf8');
fs.writeFileSync(outIndex, html, 'utf8');

const kb = (fs.statSync(outEnZh).size / 1024).toFixed(1);
console.log(
  `Bundled & syntax-verified standalone files (${kb} KB):\n  - ${outEnZh}\n  - ${outZhNamed}\n  - ${outIndex}`
);
