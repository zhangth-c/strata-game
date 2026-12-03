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

const outPath = path.join(distDir, 'strata-standalone.html');
fs.writeFileSync(outPath, html, 'utf8');
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Bundled standalone file: ${outPath} (${kb} KB)`);
