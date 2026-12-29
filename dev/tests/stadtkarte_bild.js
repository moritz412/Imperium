// node -r ./cloud.js stadtkarte_bild.js – Besuch im echten Spiel, Hauptbau antippen, warten bis die Karte sichtbar ist. Bild /tmp/bild_sb_karte_sichtbar.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8772, FILE = path.join(__dirname, '..', 'imperium.html'), PROTO = path.join(__dirname, '..', 'proto');
const MIME = { '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(900000);
  await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} });
  await p.route(/fonts\.g/, r => r.abort());
  await p.route(/\/imperium\.html/, r => r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html; charset=utf-8' }));
  await p.route(/\/proto\//, r => { const f = path.join(PROTO, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*\/proto\//, ''))); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto(`http://localhost:${PORT}/imperium.html`, { timeout: 600000 });
  await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 });
  await p.evaluate(() => { window.showEvent = () => {}; newGame('rom'); loadGame(S); closeModal(); szStadt(capitalOf('rom'), 'heer'); });
  await p.click('#szene .besk');
  await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.besuch && document.getElementById('lade').style.display === 'none' && !document.getElementById('flug'), null, { polling: 500 });
  const P = await p.evaluate(() => { const A = ESCH.api.besuch; A.schau('heer'); const I = A.stand.info.find(i => i.q === 'heer'); return A.bildschirm(I.x, Math.min(3, I.h * .7), I.z); });
  await p.waitForTimeout(1500); await p.mouse.click(P[0], P[1]);
  const da = await p.waitForFunction(() => +getComputedStyle(document.querySelector('#bes .bk')).opacity > .95, null, { polling: 500, timeout: 90000 }).then(() => true, () => false);
  console.log((da ? 'PASS' : 'FAIL') + ' Karte sichtbar', JSON.stringify(await p.evaluate(() => { const k = document.querySelector('#bes .bk'), r = k.getBoundingClientRect(); return { kl: k.className, op: getComputedStyle(k).opacity, r: [r.x, r.y, r.width, r.height].map(Math.round) }; })));
  await p.screenshot({ path: '/tmp/bild_sb_karte_sichtbar.png', timeout: 180000 });
  await b.close(); process.exit(da ? 0 : 1);
})();
