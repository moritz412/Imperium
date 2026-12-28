// Probe „Bewegung“: Bilder und Messwerte. Aufruf: node -r ./cloud.js probe_bewegung_t.js [A|B|C]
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
  } else if (teil === 'B') {
    await auf('szene=B&modus=beide&t=0&ohne=1'); for (const t of [3, 6, 11]) await foto(`B_${t}`, t);
    await auf('szene=B&modus=neu&t=0&ohne=1'); for (const t of [4, 9.5]) await foto(`B_neu_${t}`.replace('.', '_'), t, { dist: 9.5, yaw: -1.35 });
    for (let i = 0; i < 8; i++) await foto(`B_folge_${i}`, 10 + i * .25, { dist: 9.5, yaw: -1.35 });
    await foto('B_spaet_nah', 30, { dist: 11, yaw: -1.5 }); await foto('B_spaet', 45, { dist: 17, yaw: -1.12 });
    await auf('szene=B&modus=beide&t=0&ohne=1'); await p.evaluate(() => window.probe.zeige(2)); console.log('Werte', JSON.stringify(await p.evaluate(() => window.probe.werte())));
    console.log('Rechenzeit je Bild (Cloud, Chromium, 80 Mann)', JSON.stringify(await p.evaluate(() => window.probe.rechne(600))));
    await auf('szene=B&modus=beide&t=0&ohne=1'); console.log('Rutschen', JSON.stringify(await p.evaluate(() => window.probe.rutschen(20))));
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
