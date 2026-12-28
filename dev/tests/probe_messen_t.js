// Probe „Bewegung“: Abstände und Schlagzeiten im HEUTIGEN Schlachtkern messen (der Kern auf der Platte bleibt unverändert:
// nur für diesen Lauf wird eine Mitschrift in die ausgelieferte Seite eingefügt). Aufruf: node -r ./cloud.js probe_messen_t.js [laeufe]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.resolve(__dirname, '../..'), PORT = +(process.env.PORT || 8772), LAEUFE = +process.argv[2] || 2;
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, a) => fs.readFile(path.join(W, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': typ[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); a.end(d); }));
const E = (o, s, x, z) => Object.assign({ epoche: 0 }, o, { s, x, z });
const ROM = { volk: 'rom', kultur: 'latein', rolle: 'sword' }, LIB = { volk: 'karthago', kultur: 'punisch', rolle: 'spear', variante: 'libyer' }, KEL = { volk: 'arverner', kultur: 'keltisch', rolle: 'sword', variante: 'langschw' };
const X = [-39, -13, 13, 39];
const FAELLE = [['Schwert gegen Schwert (Hastati/Kelten)', ROM, KEL], ['Speer gegen Schwert (Libyer/Hastati)', LIB, ROM]];
const MARKE = "let out=sOut[i];\n  if(out!==3&&sAct[j]===A_TREFFER)out=3;";
(async () => {
  await new Promise(r => srv.on('error', () => r()).listen(PORT, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  for (const [name, a, c] of FAELLE) {
    const p = await b.newPage({ viewport: { width: 320, height: 200 } }); let drin = false;
    p.on('pageerror', e => console.log('FEHLER', e.message));
    await p.route(/fonts\.g/, r => r.abort());
    await p.route(/schlacht_spiel\.html/, async r => {
      let t = fs.readFileSync(path.join(W, 'dev/proto/schlacht_spiel.html'), 'utf8');
      drin = t.includes(MARKE);
      t = t.replace(MARKE, MARKE + "\n  if(window.__w&&!sRt[i]&&!sRt[j])window.__w.push([Math.hypot(dx,dz),out,sDur[i],sHitT[i],sPer[i],CN[sCur[i]],i,schlachtZeit,sHP[j]-sDmg[i]<=0?1:0]);");
      await r.fulfill({ body: t, contentType: 'text/html' });
    });
    await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig`);
    await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { timeout: 240000 });
    await p.evaluate(f => SCHLACHT.gefecht(f), { id: 'mess', n: 'mess', seiten: ['A', 'B'], text: '', einheiten: X.flatMap(x => [E(a, 0, x, -40), E(c, 1, x, 40)]) });
    await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    let W_ = [];
    for (let l = 0; l < LAEUFE; l++) W_ = W_.concat(await p.evaluate(() => {
      SCHLACHT.neu(); SCHLACHT.kiSeiten(true, true); SCHLACHT.units.forEach(u => u.stance = 'angreifen'); SCHLACHT.start(); window.__w = [];
      while (SCHLACHT.phase === 'schlacht' && SCHLACHT.schlachtZeit < 240) SCHLACHT.rechne(1);
      return window.__w;
    }));
    console.log(`\n== ${name}: ${W_.length} Schläge gemessen, Mitschrift eingebaut: ${drin}`);
    if (!W_.length) { await p.close(); continue; }
    const q = (v, p_) => { const s = v.slice().sort((x, y) => x - y); return s[Math.floor(p_ * (s.length - 1))]; };
    const reihe = (t, v) => console.log(`${t.padEnd(34)} 10% ${q(v, .1).toFixed(2)}  Mitte ${q(v, .5).toFixed(2)}  90% ${q(v, .9).toFixed(2)}`);
    reihe('Abstand beim Treffer (m)', W_.map(x => x[0])); reihe('Clipdauer des Schlags (s)', W_.map(x => x[2])); reihe('Treffer nach (s)', W_.map(x => x[3])); reihe('Takt bis zum nächsten Schlag (s)', W_.map(x => x[4]));
    const n = W_.length, anteil = k => (100 * W_.filter(x => x[1] === k).length / n).toFixed(0) + ' %';
    console.log('Ausgang: Fehlschlag', anteil(0), '| Parade/Schild', anteil(1), '| Ausweichen', anteil(2), '| Treffer', anteil(3), '| davon tödlich', (100 * W_.filter(x => x[1] === 3 && x[8]).length / n).toFixed(1) + ' %');
    for (const [a_, b_] of [[0, .9], [.9, 1.3], [1.3, 1.7], [1.7, 2.2], [2.2, 9]]) console.log(`  Abstand ${a_}–${b_} m: ${(100 * W_.filter(x => x[0] >= a_ && x[0] < b_).length / n).toFixed(0)} %`);
    const clips = {}; for (const x of W_) clips[x[5]] = (clips[x[5]] || 0) + 1; console.log('Clips beim Treffer', JSON.stringify(clips));
    await p.close();
  }
  await b.close(); srv.close();
})();
