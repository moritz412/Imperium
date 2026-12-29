// node -r ./cloud.js bew_bild.js [gefecht] – Bewegung im Spiel ansehen (fester Takt): Stand, Sturm, Handgemenge von Reitern und Fußvolk, Jubel nach dem Sieg.
// Bilder: /tmp/bild_<gefecht>_<szene>_<nr>.jpg
const { chromium } = require('playwright'), fs = require('fs'); const PORT = process.env.PORT || 8772, G = process.argv[2] || 'karthago';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 520 } }); p.setDefaultTimeout(600000);
  let fehler = 0; p.on('pageerror', e => { fehler++; console.log('FEHLER', e.message); }); await p.route(/fonts\.g/, r => r.abort());
  await p.route(/schlacht_spiel\.html/, r => { const a = 'let spielzeit=0;'; r.fulfill({ body: fs.readFileSync(__dirname + '/../proto/schlacht_spiel.html', 'utf8').replace(a, a + 'window.__ende=w=>ende(w);'), contentType: 'text/html' }); });
  await p.addInitScript(() => {
    let s = 4711; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const q = [], echt = window.requestAnimationFrame.bind(window); let t = 0; window.__man = false;
    window.requestAnimationFrame = f => window.__man ? (q.push(f), q.length) : echt(f);
    window.__schritt = (n, ms) => { if (!t) t = performance.now(); for (let i = 0; i < n; i++) { t += ms; q.splice(0).forEach(f => f(t)); } };
  });
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel`);
  await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { polling: 500 });
  await p.evaluate(g => SCHLACHT.gefecht(g), G);
  await p.waitForFunction(() => SCHLACHT.phase === 'aufstellung' && SCHLACHT.units.length > 0, null, { polling: 500 });
  await p.waitForTimeout(4000); await p.evaluate(() => { window.__man = true; }); await p.waitForTimeout(1500);
  const schritt = (n, ms = 80) => p.evaluate(v => window.__schritt(v[0], v[1]), [n, ms]), kam = a => p.evaluate(a => SCHLACHT.kamera(...a), a);
  const U = await p.evaluate(() => SCHLACHT.units.map(u => ({ i: u.i, side: u.side, reit: !!u.reit && !u.ele, fern: !!u.fern, x: u.cx, z: u.cz })));
  const fuss = s => U.filter(u => u.side === s && !u.reit && !u.fern), reit = s => U.filter(u => u.side === s && u.reit);
  const ort = i => p.evaluate(i => { const u = SCHLACHT.units[i]; return { x: u.cx, z: u.cz, v: u.curSpeed, eng: u.engaged }; }, i);
  await p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' });
  const film = async (name, n, i, w, h, d) => { for (let k = 0; k < n; k++) { await schritt(1); const o = await ort(i); await kam([w, h, d, o.x, o.z]); await p.screenshot({ path: `/tmp/bild_${G}_${name}_${String(k).padStart(2, '0')}.jpg`, quality: 80, type: 'jpeg' }); } console.log('Szene', name, n); };
  const a = fuss(0)[0], r = reit(0)[0], fa = fuss(1)[0], fr = reit(1)[0] || fa;
  await film('stand', 6, a.i, Math.PI * .72, .14, 8);
  await p.evaluate(v => { SCHLACHT.start(); SCHLACHT.angriff(v[0], v[1]); if (v[2] !== null) SCHLACHT.angriff(v[2], v[3]); }, [a.i, fa.i, r ? r.i : null, fr.i]);
  let o, k = 0; do { await schritt(3, 120); o = await ort(a.i); } while (o.v < 2.5 && ++k < 80);
  await film('sturm', 8, a.i, Math.PI * .5, .12, 8);
  k = 0; do { await schritt(5, 120); o = await ort(a.i); } while (!o.eng && ++k < 160); await schritt(20, 100);
  await film('kampf', 24, a.i, Math.PI * .5, .2, 8);
  if (r) { await film('reiter', 24, r.i, Math.PI * .72, .16, 9); }
  await p.evaluate(() => window.__ende('sieg')); await schritt(4, 100);
  await film('jubel', 32, a.i, Math.PI * .5, .16, 11);
  console.log(fehler ? 'FAIL Seitenfehler ' + fehler : 'PASS keine Seitenfehler'); await b.close();
})();
