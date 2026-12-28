// node -r ./cloud.js stadtlade_mess.js – was lädt ein zweiter Besuch derselben Stadt neu? Anfragen, Zeiten und die teuersten Funktionen (CPU-Profil). Nur Messung.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8772, FILE = path.join(__dirname, '..', 'imperium.html'), PROTO = path.join(__dirname, '..', 'proto');
const MIME = { '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(900000);
  let anfr = [];
  await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} });
  await p.route(/fonts\.g/, r => r.abort());
  await p.route(/\/imperium\.html/, r => r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html; charset=utf-8' }));
  await p.route(/\/proto\//, r => { const f = path.join(PROTO, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*\/proto\//, ''))); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    anfr.push([path.basename(f), fs.statSync(f).size]); r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto(`http://localhost:${PORT}/imperium.html`, { timeout: 600000 });
  await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 });
  await p.evaluate(() => { window.showEvent = () => {}; newGame('rom'); loadGame(S); closeModal(); });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 2000 });
  for (let n = 1; n <= 2; n++) {
    await p.evaluate(() => szStadt(capitalOf('rom'), 'heer')); await p.waitForSelector('#szene .besk');
    anfr = []; await cdp.send('Profiler.start'); const t0 = Date.now(); await p.click('#szene .besk');
    await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.besuch && document.getElementById('lade').style.display === 'none', null, { polling: 250 });
    const s = (Date.now() - t0) / 1000, { profile } = await cdp.send('Profiler.stop');
    console.log(`BESUCH ${n}: ${s} s, ${anfr.length} Anfragen, ${(anfr.reduce((a, x) => a + x[1], 0) / 1048576).toFixed(2)} MB`);
    console.log('  ' + anfr.map(x => x[0]).join(' '));
    const self = new Map(), dt = profile.timeDeltas, idx = new Map(profile.nodes.map(x => [x.id, x]));
    profile.samples.forEach((id, i) => { const c = idx.get(id).callFrame, k = `${c.functionName || '(anonym)'} ${c.url ? c.url.split('/').pop() + ':' + c.lineNumber + ':' + c.columnNumber : ''}`; self.set(k, (self.get(k) || 0) + (dt[i] || 0) / 1e6); });
    for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 28)) console.log('  ', v.toFixed(2), 's', k);
    const eltern = new Map(); for (const x of profile.nodes) for (const c of x.children || []) eltern.set(c, x.id);
    const kette = new Map(); profile.samples.forEach((id, i) => { if (!/getImageData|InfoLog|texImage2D/.test(idx.get(id).callFrame.functionName)) return; let k = [], a = id; while (a && k.length < 6) { const c = idx.get(a).callFrame; k.push(`${c.functionName || 'anon'}:${c.lineNumber + 1}`); a = eltern.get(a); } k = k.join(' < '); kette.set(k, (kette.get(k) || 0) + (dt[i] || 0) / 1e6); });
    for (const [k, v] of [...kette].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log('  WOHER', v.toFixed(2), 's', k);
    await p.click('#bes .bz'); await p.waitForFunction(() => !ESCH && !BATTLE, null, { polling: 500 }); await p.evaluate(() => SZ.weg()); await p.waitForTimeout(3000);
  }
  await b.close();
})();
