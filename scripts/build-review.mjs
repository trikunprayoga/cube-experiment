import { cp, copyFile, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const readDist = file => readFile(new URL(file, dist), 'utf8');

const distHtml = await readDist('index.html');
const script = distHtml.match(/<script\b[^>]*src="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/);
const stylesheet = distHtml.match(/<link\b[^>]*rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/);
if (!script || !stylesheet) throw new Error('Aset utama Vite tidak ditemukan di dist/index.html.');

const [js, css, favicon, fontLicense] = await Promise.all([
  readDist(script[1]),
  readDist(stylesheet[1]),
  readDist('favicon.svg'),
  readDist('licenses/dm-sans-OFL.txt'),
]);

// 1. Sync pre-built static assets to repository root so GitHub Pages (Deploy from branch / root) works immediately
const rootAssets = new URL('./assets/', root);
await rm(rootAssets, { recursive: true, force: true });
await cp(new URL('./assets/', dist), rootAssets, { recursive: true });

await Promise.all([
  copyFile(new URL('favicon.svg', dist), new URL('favicon.svg', root)),
  copyFile(new URL('manifest.webmanifest', dist), new URL('manifest.webmanifest', root)),
  writeFile(new URL('.nojekyll', root), ''),
  writeFile(new URL('index.html', root), distHtml),
]);

// 2. Generate self-contained single-file Buka_Rubik_Lab.html for direct file:// offline opening
const inlineIcon = 'data:image/svg+xml;base64,' + Buffer.from(favicon).toString('base64');
const offlineHtml = distHtml
  .replace(/<script\s+data-dev-redirect>[\s\S]*?<\/script>\s*/i, '')
  .replace(/\s*<link\b[^>]*rel="manifest"[^>]*>/gi, '')
  .replace(script[0], () => `<script type="module">\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`)
  .replace(stylesheet[0], () => `<style>\n${css}\n</style>`)
  .replaceAll('./favicon.svg', inlineIcon)
  .replace('</head>', () => `<!-- Lisensi font DM Sans\n${fontLicense}\n-->\n</head>`);

await writeFile(new URL('Buka_Rubik_Lab.html', root), offlineHtml);
console.log('Build siap untuk GitHub Pages (root & dist/) serta Buka_Rubik_Lab.html (offline).');
