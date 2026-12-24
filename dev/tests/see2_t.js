// Seeschlacht-Probe, Mittelalter (?ep=2): Feuerrohr, Kessel, Befehle, Ende. node see2_t.js [port]
const { chromium } = require('playwright');const PORT = process.argv[2] || 8772;
(async () => { const b = await chromium.launch(), F = []; let g = 0, n = 0; const ok = (t, k, z) => { n++; if (k) g++; console.log(k ? 'PASS' : 'FAIL', t, z == null ? '' : z); };
  const p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(400000); p.on('pageerror', e => F.push(String(e))); await p.route(/fonts\.g/, r => r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/seeschlacht.html?g=niedrig&test&ep=2`); await p.waitForFunction(() => window.SEE && SEE.bereit, null, { polling: 500 });
  ok('Auswahl der anderen Schlachten', await p.evaluate(() => document.querySelectorAll('#wahl a').length === 2)); await p.click('#los');
  ok('Sieben Befehle, gleich groß', await p.evaluate(() => { const r = [...document.querySelectorAll('#bef button')].map(x => x.getBoundingClientRect()); return r.length === 7 && new Set(r.map(x => x.height + '|' + x.left)).size === 1 && r[6].bottom <= innerHeight; }));
  const r = await p.evaluate(() => { const U = SEE.U, a = U[2], z = U[10]; for (const u of U) if (u.s) { u.kT = 9999; u.ord = null; } a.x = 0; a.z = 0; a.a = 0; a.sp = 0; z.x = 0; z.z = 34; z.a = Math.PI / 2; z.sp = 0; a.ord = null; const o = []; SEE.rechne(1); o.push(a.spei); SEE.rechne(3); o.push(z.feuer, a.kes); a.kes = .01; SEE.rechne(1); o.push(a.leer); SEE.rechne(4); o.push(a.spei, a.kes); return o; });
  ok('Feuerrohr zündet den Gegner vor dem Bug an', r[0] === 1 && r[1] > .1, r.map(x => typeof x === 'number' ? x.toFixed(2) : x).join(' ')); ok('Leerer Kessel heizt nach', r[3] === true && r[4] === 0 && r[5] > .05 && r[5] < .5);
  ok('Rus haben kein Feuerrohr', await p.evaluate(() => SEE.U.filter(u => u.s).every(u => u.kes == null)));
  const z = await p.evaluate(() => { SEE.KIS[0] = true; for (const u of SEE.U) u.kT = 0; let k = 0; while (SEE.phase === 'schlacht' && k++ < 120) SEE.rechne(10); return [SEE.phase, SEE.zeit | 0]; }); await p.evaluate(() => { for (let i = 0; i < 3; i++) SEE.bild(.03); }); ok('Schlacht endet', z[0] === 'ende', z.join(' ')); ok('keine Seitenfehler', !F.length, F[0]);
  console.log(g + '/' + n); await b.close(); process.exit(g === n ? 0 : 1); })();
