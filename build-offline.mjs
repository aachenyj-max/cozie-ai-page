import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = path.join(root, 'index.html');
const requestedOutput = process.argv[2];
if (process.argv.length > 3 || (requestedOutput && path.resolve(requestedOutput) !== output)) {
  throw new Error('Usage: node build-offline.mjs (updates the project index.html)');
}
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
const [index, device, rawStyles, fixtures, rawAllSkills, rawApp, rawFrames, reference, rawV1, fontLicense, statusBar, tabs, postpartumHome] = await Promise.all([
  read('cozie-view.template'),read('device-view.template'),read('styles.css'),read('fixtures.js'),read('all-skills.js'),read('app.js'),read('v1-frames.js'),read('v1-reference.js'),
  read('v1.js'),read('assets/v1/source-serif-4-OFL.txt'),read('device-air2/cozie-status-bar.js'),read('prototype-tabs.js'),read('home-postpartum.js'),
]);
for (const key of rawFrames.match(assetPath) || []) resolveAsset(key);
const app = rawApp
  .replace("'assets/sample-photo.png'", "assetUrls['assets/sample-photo.png']")
  .replace('src="assets/\' + file + \'"', 'src="\' + assetUrls[\'assets/\' + file] + \'"')
  .replace(/src="(assets\/v1\/[\w.-]+\.png)"/g, (_, key) => 'src="' + resolveAsset(key) + '"');
const v1 = rawV1.replace('return path;','return assetUrls[path] || path;')
  .replace('return html;','return html.replace(/assets\\/v1\\/[\\w.-]+\\.(?:svg|png|jpe?g|webp)/g, v1Asset);');
const allSkills = rawAllSkills.replace('const asset = path => path;', 'const asset = path => assetUrls[path];');
const runtime = "(() => {\n'use strict';\nconst assetUrls = " + JSON.stringify(assets) + ';\n' +
  [statusBar,fixtures,allSkills,app,rawFrames,reference,postpartumHome,v1].map(stripModule).join('\n') + '\n})();';
const triggerCss = (await read('device-air2/demo-triggers.css')).split('\n\n.air2-event-overlay')[0] + '\n.demo-trigger-toggle { min-width:auto; height:36px; padding:0 14px; background:#efd5df; color:#613447; font-weight:600; box-shadow:0 4px 14px rgba(81,35,58,.12); }\n.demo-trigger-panel { background:rgba(255,252,250,.97); }\n.demo-trigger-hint { margin:0 4px 12px; color:#68535d; font-size:12px; line-height:1.45; }\n.demo-trigger-action, .demo-trigger-toggle { cursor:pointer; }';
const deviceRoot = 'device-air2/';
const embeddedDeviceAssets = await Promise.all([
  ['pump-start-warning.svg', 'image/svg+xml'],
  ['pump-start-warning-close.svg', 'image/svg+xml'],
  ['AeonikSoftPro-Medium.otf', 'font/otf'],
  ['lactation-plan-experts-mask.svg', 'image/svg+xml']
].map(async ([name, type]) => {
  const relativePath = './assets/' + name;
  const bytes = await fs.readFile(path.join(root, deviceRoot, relativePath));
  if (!bytes.length) throw new Error('Empty embedded device asset: ' + relativePath);
  return [relativePath, 'data:' + type + ';base64,' + bytes.toString('base64')];
}));
const inlineDeviceAssets = source => embeddedDeviceAssets.reduce(
  (markup, [relativePath, data]) => markup.replaceAll(relativePath, data), source
);
const deviceUrls = markup => [...markup.matchAll(/(?:href|src)="\.\/([^"?]+)[^"]*"/g)].map(match => match[1]);
async function deviceCss(file) {
  const css = inlineDeviceAssets(await read(deviceRoot + file));
  const includes = [...css.matchAll(/@import\s+url\(['"]?\.\/([^?'")]+)[^)]*\);/g)];
  const imported = await Promise.all(includes.map(match => deviceCss(match[1])));
  return css.replace(/url\(\s*(['"]?)(\.\/)?(?=assets\/)/g, '$&' + deviceRoot)
    .replace(/@import\s+url\(['"]?\.\/([^?'")]+)[^)]*\);/g, () => imported.shift());
}
const deviceStyles = (await Promise.all(deviceUrls(device).filter(file => file.endsWith('.css')).map(deviceCss))).join('\n') +
  '\n' + device.match(/<style>([\s\S]*?)<\/style>/)[1];
const deviceScripts = (await Promise.all(deviceUrls(device)
  .filter(file => file.endsWith('.js') && file !== 'cozie-status-bar.js')
  .map(file => read(deviceRoot + file))))
  .map(source => inlineDeviceAssets(source)
    .replace(/(?<![\w/])\.\/assets\//g, './device-air2/assets/')
    .replace(/\bdocument\.(body|head|documentElement|querySelectorAll|querySelector|getElementById|addEventListener|dispatchEvent)\b/g, 'air2Document.$1')
    .replace(/\bwindow\.addEventListener\((['"])(click|change|keydown|keyup|pointerdown|pointerup|pointermove|pointercancel|lostpointercapture)\1/g, 'air2Document.addEventListener($1$2$1'));
const deviceAdapter = await read('prototype-device.js');
const reportDemo = await read('report/demo.js');
function script(markup) { return '<script>\n' + markup.replace(/<\/script/gi,'<\\/script') + '\n</script>'; }
const deviceView = '<div id="prototype-device-view" inert><air2-document><air2-head hidden></air2-head><air2-body><div id="demo"></div></air2-body></air2-document></div>' +
  script(deviceAdapter + '\ninstallAir2Styles(' + JSON.stringify(deviceStyles) + ');') +
  deviceScripts.map(script).join('\n');
const cozie = index.replace('  <script src="device-air2/cozie-status-bar.js"></script>\n','').replace(/\s*<script type="module" src="[^"]+"><\/script>/g,'')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n'+inlineAssets(rawStyles)+'\n'+triggerCss+'\n</style>')
  .replace('</body>', () => '<script>\n' + runtime.replace(/<\/script/gi,'<\\/script') + '\n</script>\n<!-- Source Serif 4 font license\n' + fontLicense + '\n-->\n</body>');
const encodeView = markup => JSON.stringify(markup).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Cozie AI</title>
<script>
(() => {
  const mode = new URLSearchParams(location.search).get('cozie');
  const view = ${encodeView(cozie)};
  if (mode === 'sheet') {
    document.write(view);
    return;
  }
  if (mode === 'device-view') {
    const url = new URL(location.href);
    url.searchParams.delete('cozie');
    url.hash = 'device';
    history.replaceState(null, '', url);
  }
  document.documentElement.classList.toggle('prototype-show-device', location.hash === '#device');
  document.documentElement.classList.add('prototype-tab-host');
  const reportBridge = mode === 'report-demo' ? ${encodeView(script(reportDemo))} : '';
  document.write(view.replace('</body>', () => ${encodeView(deviceView + script(tabs))} + reportBridge + '</body>'));
})();
</script>
<noscript>Enable JavaScript to open the Cozie AI prototype.</noscript>
</html>
`;
await fs.writeFile(output,html);
console.log('index.html · ' + Buffer.byteLength(html) + ' bytes');
