// Seeschlacht: Flotten aus einem Auftrag, Ergebnis zurück. node see_auftrag_t.js [port]
const { chromium } = require('playwright');const PORT = process.argv[2] || 8772;
(async () => { const b = await chromium.launch(), F = []; let g = 0, n = 0; const ok = (t, k, z) => { n++; if (k) g++; console.log(k ? 'PASS' : 'FAIL', t, z == null ? '' : z); };
  const p = await b.newPage({ viewport: { width: 1194, height: 834 } }); p.setDefaultTimeout(400000); p.on('pageerror', e => F.push(String(e))); await p.route(/fonts\.g/, r => r.abort());
  await p.addInitScript(() => { window.SEE_AUFTRAG = { ort: 'Vor Tarent', spieler: null, seiten: [{ schiffe: [...Array(10)].map((_, k) => ({ n: 'R' + k, men: k ? 1 : .5 })) }, { mut: .7, schiffe: [{ n: 'Tanit', hull: .4 }, {}, {}] }] }; window.POST = []; addEventListener('message', e => POST.push(e.data)); });
  await p.goto(`http://localhost:${PORT}/dev/proto/seeschlacht.html?g=niedrig&test`); await p.waitForFunction(() => window.SEE && SEE.bereit, null, { polling: 500 });
  const a = await p.evaluate(() => [SEE.U.filter(u => !u.s).length, SEE.U.filter(u => u.s).length, SEE.U[0].n, SEE.U[0].men, SEE.U[10].hull, document.querySelector('#start h1').textContent, document.querySelector('#wahl').hidden]);
  ok('Flotten wie beauftragt', a[0] === 10 && a[1] === 3 && a[2] === 'R0' && a[3] === 45 && a[4] === .4, a.join(' ')); ok('Ort als Titel, keine Auswahl', a[5] === 'Vor Tarent' && a[6]);
  const z = await p.evaluate(async () => { SEE.start(); let k = 0; while (SEE.phase === 'schlacht' && k++ < 150) SEE.rechne(10); await new Promise(r => setTimeout(r, 300)); return [SEE.phase, POST.find(m => m && m.typ === 'seeschlacht')]; });
  ok('Ergebnis kommt zurück', z[0] === 'ende' && z[1] && z[1].seiten[0].length === 10 && z[1].seiten[1].length === 3 && z[1].seiten.flat().every(s => ['da', 'genommen', 'weg'].includes(s.st) && s.men >= 0 && s.men <= 1), JSON.stringify(z[1] && { sieg: z[1].sieg, geg: z[1].seiten[1] }));
  ok('Übermacht siegt', z[1] && z[1].sieg); ok('Rückweg statt Neustart', await p.evaluate(() => /Zurück zur Karte/.test(document.querySelector('#ende').textContent))); ok('keine Seitenfehler', !F.length, F[0]);
  console.log(g + '/' + n); await b.close(); process.exit(g === n ? 0 : 1); })();
