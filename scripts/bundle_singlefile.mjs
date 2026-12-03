import fs from 'node:fs';
import path from 'node:path';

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
  inlinedScripts += `<script type="module">\n${js}\n</script>\n`;
  return '';
});

html = html.replace('</body>', `${inlinedScripts}  </body>`);

const outEnZh = path.join(distDir, 'strata-standalone.html');
const outZhNamed = path.join(distDir, '地层志-五十亿分之一.html');
fs.writeFileSync(outEnZh, html, 'utf8');
fs.writeFileSync(outZhNamed, html, 'utf8');

const kb = (fs.statSync(outEnZh).size / 1024).toFixed(1);
console.log(`Bundled standalone files:\n  - ${outEnZh} (${kb} KB)\n  - ${outZhNamed} (${kb} KB)`);
