import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.argv[2];
if (!output) throw new Error('Usage: node build-offline.mjs <output.html>');
const read = file => fs.readFile(path.join(root, file), 'utf8');
const mime = { '.png':'image/png', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2' };
const assets = {};
for (const folder of ['assets','assets/v1']) {
  for (const file of await fs.readdir(path.join(root, folder), { withFileTypes:true })) {
    if (!file.isFile() || !mime[path.extname(file.name)]) continue;
    const name = folder + '/' + file.name;
    const bytes = await fs.readFile(path.join(root,name));
    if (!bytes.length) throw new Error('Empty asset: ' + name);
    assets[name] = 'data:' + mime[path.extname(file.name)] + ';base64,' + bytes.toString('base64');
  }
}
const assetPath = /assets\/(?:v1\/)?[\w.-]+\.(?:svg|png|jpe?g|webp|woff2)/g;
const resolveAsset = key => {
  if (!assets[key]) throw new Error('Missing asset: ' + key);
  return assets[key];
};
const inlineAssets = text => text.replace(assetPath, resolveAsset);
const stripModule = text => text.replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
const [index, rawStyles, fixtures, rawApp, rawFrames, reference, rawV1, fontLicense, statusBar] = await Promise.all([
  read('index.html'),read('styles.css'),read('fixtures.js'),read('app.js'),read('v1-frames.js'),read('v1-reference.js'),
  read('v1.js'),read('assets/v1/source-serif-4-OFL.txt'),read('device-air2/cozie-status-bar.js'),
]);
for (const key of rawFrames.match(assetPath) || []) resolveAsset(key);
const app = rawApp
  .replace("'assets/sample-photo.png'", "assetUrls['assets/sample-photo.png']")
  .replace('src="assets/\' + file + \'"', 'src="\' + assetUrls[\'assets/\' + file] + \'"')
  .replace(/src="(assets\/v1\/[\w.-]+\.png)"/g, (_, key) => 'src="' + resolveAsset(key) + '"');
const v1 = rawV1.replace('return path;','return assetUrls[path] || path;')
  .replace('return html;','return html.replace(/assets\\/v1\\/[\\w.-]+\\.(?:svg|png|jpe?g|webp)/g, v1Asset);');
const runtime = "(() => {\n'use strict';\nconst assetUrls = " + JSON.stringify(assets) + ';\n' +
  [statusBar,fixtures,app,rawFrames,reference,v1].map(stripModule).join('\n') + '\n})();';
const html = index.replace('  <script src="device-air2/cozie-status-bar.js"></script>\n','').replace(/\s*<script type="module" src="[^"]+"><\/script>/g,'')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n'+inlineAssets(rawStyles)+'\n</style>')
  .replace('</body>', () => '<script>\n' + runtime.replace(/<\/script/gi,'<\\/script') + '\n</script>\n<!-- Source Serif 4 font license\n' + fontLicense + '\n-->\n</body>');
const outputFolder = path.dirname(path.resolve(output));
const embeddedDevice = path.join(outputFolder,'device-air2');
const bundledDevice = path.join(root,'device-air2');
const localEntry = index.match(/data-local-source="([^"]+)"/)?.[1];

async function readLocalDevice(url) {
  if (!url) return null;
  const entry = fileURLToPath(url);
  try {
    return { folder:path.dirname(entry), html:await fs.readFile(entry,'utf8') };
  } catch (error) {
    if (['ENOENT','ENOTDIR','EACCES'].includes(error.code)) return null;
    throw error;
  }
}

async function writeDeviceBundle() {
  const source = await readLocalDevice(localEntry);
  if (!source) {
    try {
      await fs.access(path.join(embeddedDevice,'index.html'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await fs.cp(await fs.realpath(bundledDevice),embeddedDevice,{recursive:true});
    }
    return;
  }

  const hasBridge = /<script\b[^>]*\bsrc=["'](?:\.\/)?cozie-embed\.js(?:[?#][^"']*)?["']/i.test(source.html);
  const entry = hasBridge ? source.html :
    source.html.replace(/<\/body>/i,'<script src="./cozie-embed.js"></script></body>');
  if (!hasBridge && entry === source.html) throw new Error('Air2 index.html is missing its closing body tag.');

  const references = new Set();
  const entryUrl = new URL(localEntry);
  for (const match of entry.matchAll(/<(?:script|link|img|source|iframe)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi)) {
    const url = new URL(match[1],entryUrl);
    if (url.protocol !== 'file:') continue;
    const relative = path.relative(source.folder,fileURLToPath(url));
    if (relative && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) references.add(relative);
  }
  // Air2 scripts also generate asset URLs at runtime.
  await fs.cp(path.join(source.folder,'assets'),path.join(embeddedDevice,'assets'),{recursive:true});
  for (const relative of references) {
    if (relative.startsWith('assets' + path.sep)) continue;
    const file = !hasBridge && relative === 'cozie-embed.js' ?
      path.join(bundledDevice,relative) : path.join(source.folder,relative);
    const target = path.join(embeddedDevice,relative);
    await fs.mkdir(path.dirname(target),{recursive:true});
    if (file !== target) await fs.copyFile(file,target);
  }
  await fs.writeFile(path.join(embeddedDevice,'index.html'),entry);
}

await fs.mkdir(outputFolder,{recursive:true});
await writeDeviceBundle();
await fs.writeFile(output,html);
console.log(output + ' · ' + Buffer.byteLength(html) + ' bytes');
