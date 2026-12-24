// Kamel und Streitwagen (v344): eigene Reittiere, Wagen läuft nach, Räder drehen, Tod. Aufruf: node wagen_t.js [port]
const { chromium } = require('playwright');const PORT = process.argv[2] || 8772;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 460 } }), F = []; p.setDefaultTimeout(400000); p.on('pageerror', e => F.push(String(e))); await p.route(/fonts\.g/, r => r.abort());
  let g = 0, n = 0; const ok = (t, k) => { n++; if (k) g++; console.log(k ? 'PASS' : 'FAIL', t); };
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain`); await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { polling: 1000 });
  const E = [['araber', 'arabisch', 'kamel'], ['briten', 'britisch', 'streitw'], ['seleukiden', 'persisch', 'wagen'], ['qin', 'chinesisch', null], ['tuareg', 'berber', null], ['rom', 'latein', null]];
  await p.evaluate(g => SCHLACHT.gefecht(g), { id: 'wt', n: 'w', seiten: ['A', 'B'], text: '', einheiten: [...E.map(([volk, kultur, variante], i) => ({ s: 0, volk, kultur, variante, rolle: 'cav', epoche: 0, x: -75 + i * 30, z: -50 })), ...[-60, 0, 60].map(x => ({ s: 1, volk: 'rom', kultur: 'latein', rolle: 'spear', epoche: 0, x, z: 50 }))] });
  await p.waitForFunction(() => SCHLACHT.phase === 'aufstellung' && SCHLACHT.units.length === 9, null, { polling: 500 }); await p.waitForTimeout(1500);
  const w = await p.evaluate(() => SCHLACHT.units.map(u => [u.def.kamel, u.def.wagen, u.np, u.ein.paket]));
  ok('Kamelreiter reiten Kamele, auch die der Tuareg', w[0][0] && w[4][0]); ok('Wagenarten: keltisch, Sichel, chinesisch', w[1][1] === 'kelt' && w[2][1] === 'sichel' && w[3][1] === 'cn'); ok('Equites bleiben zu Pferd', !w[5][0] && !w[5][1]); ok('höchstens 10 Wagen je Einheit', [1, 2, 3].every(i => w[i][2] <= 10));
  ok('Kamelpaket geladen', await p.evaluate(() => SCHLACHT.pakete.includes('K_kamel')));
  const z = await p.evaluate(() => { SCHLACHT.kiSeiten(true, true); SCHLACHT.start(); const l = i => SCHLACHT.units[i].cz, a = l(2); SCHLACHT.rechne(8, 1 / 20); return [a, l(2)]; }); ok('Wagen fahren an', z[1] - z[0] > 12);
  await p.waitForTimeout(1200); const t = await p.evaluate(() => { SCHLACHT.rechne(50, 1 / 20); return SCHLACHT.units.slice(0, 5).reduce((s, u) => s + u.np - u.lebend, 0); }); await p.waitForTimeout(1500); ok('Verluste ohne Seitenfehler (' + t + ')', t > 0 && !F.length); if (F.length) console.log(F[0]);
  console.log(g + '/' + n); await b.close(); process.exit(g === n ? 0 : 1); })();
