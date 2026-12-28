// Probe „Bewegung“: Bilder und Messwerte. Aufruf: node -r ./cloud.js probe_bewegung_t.js [A|B|K|F1..F5|C]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.resolve(__dirname, '../..'), PORT = +(process.env.PORT || 8772), teil = process.argv[2] || 'A';
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => fs.readFile(path.join(W, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': typ[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); a.end(d); }));
(async () => {
  await new Promise(r => srv.on('error', () => r()).listen(PORT, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 640 } }); let fehler = 0;
  p.on('pageerror', e => { fehler++; console.log('FEHLER', e.message); }); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('Konsole', m.text().slice(0, 300)); });
  const auf = async q => { await p.goto(`http://localhost:${PORT}/dev/proto/probe_bewegung.html?${q}`); await p.waitForFunction('window.probe&&window.probe.fertig', null, { timeout: 180000 }); await p.waitForTimeout(400); };
  const foto = async (name, t, o) => { await p.evaluate(([t, o]) => window.probe.zeige(t, o || {}), [t, o]); await p.screenshot({ path: `/tmp/bild_${name}.png` }); };
  if (teil === 'A') {
    const zeiten = { 1: [.5, .8, 1.3, 2.4], 2: [.72, 1.12, 1.3, 2.4], 3: [.64, .9, 1.28, 2.4], 4: [.7, 1.3, 2.02, 3.3], 5: [.9, .98, 1.3, 2.4], 6: [.62, .76, 1.14, 1.3] };
    for (let n = 1; n <= 6; n++) { await auf(`szene=A&p=${n}&modus=beide&t=0&ohne=1`); for (const [i, t] of zeiten[n].entries()) await foto(`A_p${n}_${i}`, t); }
    await auf('szene=A&p=5&modus=beide&t=0&ohne=1'); for (const [i, t] of [.66, .98, 1.3].entries()) await foto(`A_spiel_${i}`, t, { dist: 13, hoch: .62, yaw: .9 });
    for (const n of [1, 2, 3, 4, 5]) { await auf(`szene=A&p=${n}&modus=neu&t=0&ohne=1`); await p.setViewportSize({ width: 560, height: 460 }); for (let i = 0; i < 16; i++) await foto(`Folge_p${n}_${String(i).padStart(2, '0')}`, [.2, .9, .8, .4, .3][n - 1] + i * .12, { dist: 7.5 }); await p.setViewportSize({ width: 1400, height: 640 }); }
  } else if (teil === 'B' || teil === 'K' || teil[0] === 'F') {
    // Gefüge, Eingekreist, Formationen: Übersicht zu mehreren Zeiten, zwei Bildfolgen (0,3 s), Zähler über die ganze Szene
    const F = teil[0] === 'F' ? +teil[1] : 0, q = `szene=${teil[0]}${F ? '&f=' + F : ''}&modus=neu&t=0&ohne=1`, name = teil;
    // [Zeiten der Übersicht], [Beginn Folge nah, Abstand, Blickwinkel], [Beginn Folge Übersicht]
    const P = { B: [[1.6, 3.2, 9, 24], [15, 7.5, -1.45, .7], 9], K: [[2, 6.6, 16, 42], [14, 8, -.5, .75], 1.0], F1: [[3, 9, 19, 30], [8, 8, -1.45, .5], 16.4], F2: [[4, 9, 20, 36], [15, 6.5, -1.3, .55], 1.2], F3: [[3, 8, 20, 36], [15, 9, -1.55, .5], 6], F4: [[3, 6, 9, 14], [6, 10, -.6, .8], 3], F5: [[4, 10, 20, 34], [14, 7, -.8, .5], 12] }[name];
    await p.setViewportSize({ width: 1100, height: 640 }); await auf(q);
    for (const [i, t] of P[0].entries()) { await foto(`${name}_u${i}`, t); }
    await auf(q); for (let i = 0; i < 7; i++) await foto(`${name}_nah${i}`, P[1][0] + i * .3, { dist: P[1][1], yaw: P[1][2], hoch: P[1][3] });
    await auf(q); for (let i = 0; i < 6; i++) await foto(`${name}_folge${i}`, P[2] + i * .3);
    if (name === 'F1') { await auf(q); await foto('F1_wall_vorn', 1.6, { dist: 9, yaw: 3.5, hoch: .28 }); await foto('F1_wall_seite', 3.8, { dist: 11, yaw: -1.55, hoch: .25 }); }
    if (name === 'B') { await auf(q); await foto('B_flanke0', 14, { dist: 11, yaw: -.15, hoch: .95 }); for (let i = 1; i < 4; i++) await foto(`B_flanke${i}`, 14 + i * .3, { dist: 11, yaw: -.15, hoch: .95 }); await foto('B_oben', 24, { dist: 17, yaw: 0, hoch: 1.45 }); }
    await auf(q); await p.evaluate(() => { const d = 55; for (let t = .5; t < d; t += .5) window.probe.schritt(t); });
    const z = (await p.evaluate(() => window.probe.zaehl()))[0];
    console.log('Zähler', JSON.stringify(z));
    await auf(q); console.log('Rutschen', JSON.stringify(await p.evaluate(() => window.probe.rutschen(30))));
    await auf(q); await p.evaluate(() => window.probe.zeige(8)); console.log('Werte', JSON.stringify(await p.evaluate(() => window.probe.werte())));
    console.log('Rechenzeit je Bild (Cloud, Chromium)', JSON.stringify(await p.evaluate(() => window.probe.rechne(600))));
    if (name === 'K' || name === 'F1') { await p.setViewportSize({ width: 1180, height: 820 }); await auf(q.replace('&ohne=1', '').replace('&t=0', '')); await p.waitForTimeout(3000); await p.screenshot({ path: `/tmp/bild_${name}_oberflaeche.png` }); }
    if (name === 'B') { await auf('szene=B&modus=beide&t=0&ohne=1'); await foto('B_beide', 14); }
  } else {
    await auf('szene=C&modus=beide&t=1&ohne=1'); await foto('C_alle', 1);
    console.log('Werte', JSON.stringify(await p.evaluate(() => window.probe.werte())));
    await auf('szene=C&modus=neu&t=1&ohne=1'); await foto('C_neu', 1, { dist: 26 });
    for (const [n, x] of [['legion', -7.4], ['kelt', 0], ['aufgebot', 7.4]]) { await auf(`szene=C&modus=neu&t=1&ohne=1&cx=${x}`); await foto(`C_${n}`, 1, { dist: 9.5 }); await auf(`szene=C&modus=alt&t=1&ohne=1&cx=${x}`); await foto(`C_${n}_alt`, 1, { dist: 9.5 }); await auf(`szene=C&modus=beide&t=1&ohne=1&cx=${x}&ch=1.55`); await foto(`C_${n}_gesichter`, 1, { dist: 4.2 }); }
    for (const [n, x] of [['legion', -7.4], ['kelt', 0], ['aufgebot', 7.4]]) { await auf(`szene=C&modus=neu&t=1&ohne=1&cx=${x}&ch=1.6`); await foto(`C_${n}_gross`, 1, { dist: 2.3 }); await foto(`C_${n}_schraeg`, 1, { dist: 2.3, yaw: .7 }); }
    await p.setViewportSize({ width: 1180, height: 820 }); await auf('szene=A&p=2&modus=beide'); await p.waitForTimeout(2500); await p.screenshot({ path: '/tmp/bild_oberflaeche.png' });
  }
  console.log('Seitenfehler', fehler); await b.close(); srv.close();
})();
