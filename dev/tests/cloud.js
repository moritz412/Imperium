// Vorlader fuer Umgebungen ohne CDN/GPU (Cloud): node -r ./cloud.js <test>.js …
// leitet three.min.js auf node_modules um, nutzt das vorhandene Chromium und Software-WebGL, Screenshots duerfen ausfallen.
const path = require('path'), fs = require('fs'), pw = require('playwright'), T = path.join(__dirname, 'node_modules/three/build/three.min.js');
const l0 = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async o => {
  o = Object.assign({}, o); if (!process.env.PW_CHROMIUM && fs.existsSync('/opt/pw-browsers/chromium')) o.executablePath = '/opt/pw-browsers/chromium';
  o.args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'].concat((o.args || []).filter(a => !/use-gl|use-angle/.test(a)));
  const b = await l0(o), seite = async p => { await p.route(/three(\.min)?\.js/, r => /cdnjs|jsdelivr|unpkg/.test(r.request().url()) ? r.fulfill({ path: T, contentType: 'text/javascript' }) : r.continue()); const s = p.screenshot.bind(p); p.screenshot = x => s(Object.assign({ timeout: 60000 }, x)).catch(e => console.log('(kein Bild: ' + String(e.message).split('\n')[0] + ')')); return p; };
  const np = b.newPage.bind(b); b.newPage = async x => seite(await np(x)); const nc = b.newContext.bind(b);
  b.newContext = async x => { const c = await nc(x), n = c.newPage.bind(c); c.newPage = async () => seite(await n()); return c; };
  return b;
};
