// node -r ./cloud.js pferd2_video.js <marke> [port] – Reiterei vorher/nachher aus gleicher Kamera, Bild für Bild mit festem Takt (15 je Sekunde):
// Stand vor der Schlacht, Ansturm, Handgemenge (nah und aus Spielhöhe). Die Hauptschleife läuft von Hand (requestAnimationFrame umgelenkt), Zufall fest.
// Ergebnis: /tmp/bild_<marke>_<szene>_<nr>.jpg
const { chromium } = require('playwright'); const PORT = process.env.PORT || process.argv[3] || 8772, M = process.argv[2] || 'n';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.setDefaultTimeout(600000);
  const fehler = []; p.on('pageerror', e => { fehler.push(e.message); console.log('FEHLER', e.message); }); await p.route(/fonts\.g/, r => r.abort());
  await p.addInitScript(() => {
    let s = 4711; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const q = [], echt = window.requestAnimationFrame.bind(window); let t = 0; window.__man = false;
    window.requestAnimationFrame = f => window.__man ? (q.push(f), q.length) : echt(f);
    window.__schritt = (n, ms) => { if (!t) t = performance.now(); for (let i = 0; i < n; i++) { t += ms; q.splice(0).forEach(f => f(t)); } return q.length; };
  });
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=hoch`);
  await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { polling: 500 });
  await p.evaluate(() => SCHLACHT.gefecht('karthago'));
  await p.waitForFunction(() => SCHLACHT.phase === 'aufstellung' && SCHLACHT.units.length > 0 && SCHLACHT.pakete.includes('P_pferd'), null, { polling: 500 });
  await p.waitForTimeout(3000); await p.evaluate(() => { window.__man = true; }); await p.waitForTimeout(1500);
  const schritt = (n, ms = 66) => p.evaluate(v => window.__schritt(v[0], v[1]), [n, ms]);
  const reiter = await p.evaluate(() => SCHLACHT.units.filter(u => u.reit && !u.ele).map(u => ({ i: u.i, side: u.side, x: u.cx, z: u.cz, n: u.strength, name: u.name })));
  console.log('Reiter', JSON.stringify(reiter));
  const rom = reiter.filter(r => r.side === 0), feind = reiter.filter(r => r.side === 1);
  const ort = i => p.evaluate(i => { const u = SCHLACHT.units[i]; return { x: u.cx, z: u.cz, v: u.curSpeed, st: u.state, eng: u.engaged, n: u.strength }; }, i);
  const kam = (a) => p.evaluate(a => SCHLACHT.kamera(...a), a);
  const film = async (name, n, je) => { for (let k = 0; k < n; k++) { await schritt(1); if (je) await je(k); await p.screenshot({ path: `/tmp/bild_${M}_${name}_${String(k).padStart(3, '0')}.jpg`, quality: 82, type: 'jpeg' }); } console.log('Szene', name, n); };
  await kam([Math.PI * .72, .14, 9, rom[0].x, rom[0].z]); await schritt(20); await film('stand', 45);
  await p.evaluate(([a, c, d, e]) => { SCHLACHT.start(); SCHLACHT.angriff(a, c); if (d !== null) SCHLACHT.angriff(d, e); }, [rom[0].i, feind[0].i, rom[1] ? rom[1].i : null, feind[1] ? feind[1].i : feind[0].i]);
  let o, k = 0; do { await schritt(3, 120); o = await ort(rom[0].i); } while (o.v < 6 && ++k < 120);
  console.log('Ansturm', JSON.stringify(o));
  await film('sturm', 24, async () => { const q = await ort(rom[0].i); await kam([Math.PI * .5, .12, 11, q.x, q.z]); });
  k = 0; do { await schritt(5, 120); o = await ort(rom[0].i); } while (!o.eng && ++k < 120);
  await schritt(25, 100); o = await ort(rom[0].i); console.log('Kampf', JSON.stringify(o));
  await kam([Math.PI * .72, .16, 9.5, o.x, o.z]); await schritt(15); await film('kampf', 75);
  await kam([Math.PI * .95, .42, 30, o.x, o.z]); await schritt(15); await film('hoehe', 30);
  console.log('Zustand', JSON.stringify(await p.evaluate(() => { const c = {}; for (let i = 0; i < 2000; i++) { let s; try { s = SCHLACHT.soldat(i); } catch (e) { break; } if (s && s.pferd && s.st < 3) c[s.pferd] = (c[s.pferd] || 0) + 1; } return { zaehler: SCHLACHT.zaehler.kills, pferde: c }; })));
  console.log(fehler.length ? 'FAIL Seitenfehler ' + fehler.length : 'PASS keine Seitenfehler');
  await b.close();
})();
