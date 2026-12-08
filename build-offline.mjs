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
const [index, device, rawStyles, fixtures, rawApp, rawFrames, reference, rawV1, fontLicense, statusBar] = await Promise.all([
  read('cozie-view.template'),read('device-view.template'),read('styles.css'),read('fixtures.js'),read('app.js'),read('v1-frames.js'),read('v1-reference.js'),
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
const cozie = index.replace('  <script src="device-air2/cozie-status-bar.js"></script>\n','').replace(/\s*<script type="module" src="[^"]+"><\/script>/g,'')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n'+inlineAssets(rawStyles)+'\n</style>')
  .replace('</body>', () => '<script>\n' + runtime.replace(/<\/script/gi,'<\\/script') + '\n</script>\n<!-- Source Serif 4 font license\n' + fontLicense + '\n-->\n</body>');
const encodeView = markup => JSON.stringify(markup).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Cozie AI</title>
<script>
(() => {
  const isDevice = location.hash === '#device';
  window.addEventListener('hashchange', () => {
    if ((location.hash === '#device') === isDevice) return;
    if (isDevice) history.replaceState({ cozieViewSwitch: true }, '');
    location.reload();
  });
  document.write(isDevice ? ${encodeView(device)} : ${encodeView(cozie)});
})();
</script>
<noscript>Enable JavaScript to open the Cozie AI prototype.</noscript>
</html>
`;
const outputFolder = path.dirname(path.resolve(output));
const embeddedDevice = path.join(outputFolder,'device-air2');
const bundledDevice = path.join(root,'device-air2');
await fs.mkdir(outputFolder,{recursive:true});
if (path.resolve(bundledDevice) !== path.resolve(embeddedDevice)) {
  await fs.cp(bundledDevice,embeddedDevice,{recursive:true});
}
await fs.writeFile(output,html);
console.log(output + ' · ' + Buffer.byteLength(html) + ' bytes');
