// node -r ./cloud.js gesicht2_bild.js <marke> [port] – Gesichter aus gleicher Kamera vorher/nachher: Bürger und Legionär nah und aus normaler Entfernung.
const { chromium } = require('playwright'); const PORT = process.env.PORT || process.argv[3] || 8772, M = process.argv[2] || 'n';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(900000); await p.route(/fonts\.g/, r => r.abort());
  p.on('pageerror', e => console.log('FEHLER', e.message));
  await p.addInitScript(() => { let s = 4711; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  const warte = n => p.evaluate(n => new Promise(r => { let i = 0; const f = () => ++i < n ? requestAnimationFrame(f) : r(); requestAnimationFrame(f); }), n);
  const bild = async (n, clip) => { await warte(3); await p.screenshot(Object.assign({ path: `/tmp/bild_${M}_${n}.png`, timeout: 300000 }, clip ? { clip } : {})); console.log('Bild', n); };
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);
  await p.waitForFunction(() => window.STADTBESUCH && document.getElementById('lade').style.display === 'none', null, { polling: 1000 }); await warte(2);
  const leute = () => p.evaluate(() => STADTBESUCH.leute);
  for (const kit of ['Z_mann', 'Z_arbeiter']) {
    const L = await leute(), i = L.findIndex(o => o.kit === kit && o.art === 'geht' && o.v > 0); if (i < 0) { console.log('niemand', kit); continue; }
    const a = L[i]; await p.evaluate(() => STADTBESUCH.lauf(3, .05)); const c = (await leute())[i], w = Math.atan2(c.x - a.x, c.z - a.z);
    for (const [n, d, clip] of [['nah', 1.25, { x: 347, y: 100, width: 500, height: 600 }], ['mittel', 4.5, { x: 297, y: 120, width: 600, height: 650 }]]) {
      const o = (await leute())[i]; await p.evaluate(v => STADTBESUCH.setze(v), { x: o.x + Math.sin(w + .25) * d, z: o.z + Math.cos(w + .25) * d, yaw: w + .25 + Math.PI, h: n === 'nah' ? -.04 : 0 }); await bild(`buerger_${kit}_${n}`, clip);
    }
  }
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch`);
  await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { polling: 500 });
  await p.evaluate(() => SCHLACHT.gefecht('karthago'));
  await p.waitForFunction(() => SCHLACHT.phase === 'aufstellung' && SCHLACHT.units.length > 0, null, { polling: 500 }); await warte(30);
  const u = await p.evaluate(() => { const u = SCHLACHT.units.find(u => u.side === 0 && /Hastati|Legion/.test(u.name)); let best = null; for (let i = 0; i < 3000; i++) { let s; try { s = SCHLACHT.soldat(i); } catch (e) { break; } if (!s || s.unit !== u.i) continue; const v = (s.x - u.cx) * Math.sin(u.f) + (s.z - u.cz) * Math.cos(u.f) - .15 * Math.abs((s.x - u.cx) * Math.cos(u.f) - (s.z - u.cz) * Math.sin(u.f)); if (!best || v > best.v) best = { v, x: s.x, z: s.z }; } return { x: best.x, z: best.z, f: u.f, name: u.name }; });
  console.log('Einheit', JSON.stringify(u));
  for (const [n, d, pi] of [['nah', 4, .1], ['mittel', 13, .2], ['fern', 40, .5]]) { await p.evaluate(a => SCHLACHT.kamera(...a), [u.f + .3, pi, d, u.x, u.z]); await warte(20); await bild('legion_' + n); }
  await b.close();
})();
