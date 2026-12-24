// Seeschlacht-Probe, Ostasien (?ep=5): Breitseite je Seite, Schildkrötenschiffe, Ende. node see5_t.js [port]
const { chromium } = require('playwright');const PORT = process.argv[2] || 8772;
(async () => { const b = await chromium.launch(), F = []; let g = 0, n = 0; const ok = (t, k, z) => { n++; if (k) g++; console.log(k ? 'PASS' : 'FAIL', t, z == null ? '' : z); };
  const p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(400000); p.on('pageerror', e => F.push(String(e))); await p.route(/fonts\.g/, r => r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/seeschlacht.html?g=niedrig&test&ep=5`); await p.waitForFunction(() => window.SEE && SEE.bereit, null, { polling: 500 }); await p.click('#los');
  ok('Zwei Schildkrötenschiffe', await p.evaluate(() => SEE.U.filter(u => u.geo).length === 2 && SEE.U.filter(u => u.geo).every(u => !u.s)));
  const r = await p.evaluate(() => { const U = SEE.U, a = U[3], z = U[10]; for (const u of U) if (u.s) { u.kT = 9999; u.ord = null; } a.x = 0; a.z = 0; a.a = 0; a.sp = 0; a.la = [1, 1]; a.kes = 1; z.x = 35; z.z = 0; z.a = 0; z.sp = 0; const h = z.hull; SEE.rechne(3); return [h - z.hull, a.la[0], a.la[1]]; });
  ok('Nur die Seite zum Feind feuert', r[0] > .02 && r[1] < .4 && r[2] === 1, r.map(x => x.toFixed(2)).join(' '));
  const z = await p.evaluate(() => { SEE.KIS[0] = true; for (const u of SEE.U) u.kT = 0; let k = 0; while (SEE.phase === 'schlacht' && k++ < 150) SEE.rechne(10); return [SEE.phase, SEE.zeit | 0]; }); await p.evaluate(() => { for (let i = 0; i < 3; i++) SEE.bild(.03); }); ok('Schlacht endet', z[0] === 'ende', z.join(' ')); ok('keine Seitenfehler', !F.length, F[0]);
  console.log(g + '/' + n); await b.close(); process.exit(g === n ? 0 : 1); })();
