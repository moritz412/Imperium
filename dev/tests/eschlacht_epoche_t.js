// Echtzeitschlacht in Epoche 1 bis 4 aus der Kampagne (22.12.). Aufruf: node eschlacht_epoche_t.js [port]   (Server aus der Repo-Wurzel, Port 8772)
// Prüft je Epoche: Freigabe, Start, Figurenpakete der Zeit, Abschluss, veraltete Truppen schwächer.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PORT = process.argv[2] || '8772';
const FILE = path.join(__dirname, '..', 'imperium.html'), PROTO = path.join(__dirname, '..', 'proto');
const MIME = { '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.html': 'text/html; charset=utf-8' };
(async () => {
  const t0 = Date.now(); const R = []; const ok = (n, c, i = '') => { R.push(!!c); console.log((c ? 'PASS ' : 'FAIL ') + n + (i ? '  ' + i : '')); };
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: process.env.PW_GPU ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1194, height: 834 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = globalThis.__errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e.message + ' @ ' + String(e.stack).split('\n').slice(1, 4).map(x => x.trim().replace(/^at /, '')).join(' < ')));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|WebGL|GPU stall/.test(m.text())) errs.push('CON ' + m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} });
  await p.route(/cdnjs/, r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js')), contentType: 'application/javascript' }));
  await p.route(/fonts\.g/, r => r.abort());
  await p.route(/imperium\.html/, r => r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html; charset=utf-8' }));
  await p.route(/\/proto\//, r => {   // Assets der Schlacht aus dev/proto
    const u = new URL(r.request().url()), f = path.join(PROTO, decodeURIComponent(u.pathname.replace(/^.*\/proto\//, '')));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' });
  });
  await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`, { timeout: 300000 });
  await p.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 300000 });
  await p.evaluate(() => { window.showEvent = (E, c, next) => { try { const o = E.opts.find(o => !o.cost || S.fac[S.player].gold >= o.cost()) || E.opts[0]; o.fx(S.player, c); } catch (e) {} next && next(); }; });
  for (const e of (process.env.EPOCHEN || '1,2,3,4').split(',').map(Number)) {
    const set = await p.evaluate(e => {
      newGame('rom'); loadGame(S); closeModal(); S.epoch = e;
      const a = S.armies.find(x => x.f === S.player && x.units.length); a.units = [];
      for (const r of ['sword', 'spear', 'missile', 'cav', 'art']) a.units.push(newUnit(S.player, r));
      a.units.push(Object.assign(newUnit(S.player, 'sword'), { ep: 0 }));
      let ti = null; for (const n of ADJ[a.p]) { if (isSeaLink(a.p, n) || S.prov[n].owner === S.player) continue; ti = n; break; }
      const P = S.prov[ti]; if (P.b) P.b.walls = 0; if (P.gar < 4) P.gar = 8;
      window.__a = a; window.__ti = ti; window.__done = 0; const g3 = false;
      const g = eschGeeignet(a, ti); startBattle({ a, ti, playerAttacker: true, done: () => { window.__done++; } }); return { g, g3, eps: a.units.map(u => u.r + ':' + u.ep) };
    }, e);
    ok('Epoche ' + e + ' freigegeben', set.g && !set.g3, JSON.stringify(set));
    await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.phase === 'aufstellung', null, { timeout: 300000 });
    const u = await p.evaluate(() => ESCH.api.units.map(u => ({ s: u.side, n: u.name, p: u.def.pakId, a: +u.def.atk.toFixed(2), fig: u.np })));
    console.log(JSON.stringify(u));
    ok('Epoche ' + e + ': eigene Seite mit Figuren der Zeit', u.filter(x => !x.s && !/^[MNOSRG]/.test(x.p)).every(x => /^(Hastati|Triarii)/.test(x.n)), u.filter(x => !x.s).map(x => x.p).join(' '));
    const neu = Math.max(...u.filter(x => !x.s && !/^(Hastati|Triarii)/.test(x.n) && /comitat|knecht|grenadier/.test(x.p)).map(x => x.a));   // Schwertfußvolk der Zeit (die Geschütze stehen vorn in der Liste)
    const at = n => (u.find(x => !x.s && x.n.startsWith(n)) || {}).a;
    ok('Epoche ' + e + ': alte Hastati schwächer als Schwertkämpfer der Zeit', at('Hastati') < neu, at('Hastati') + ' < ' + neu);
    await p.screenshot({ path: 'shot/eschlacht_epoche' + e + '.png' }).catch(() => {});
    await p.evaluate(() => { ESCH.api.start(); ESCH.api.tempo(4); });
    await p.waitForFunction(() => ESCH.api.zeit > 30, null, { timeout: 300000 });
    ok('Epoche ' + e + ': 30 s Schlacht ohne Fehler', !errs.length, errs.slice(0, 3).join(' | '));
    await p.evaluate(() => eschAbbau());
    ok('Epoche ' + e + ': Abbau', await p.evaluate(() => !ESCH && document.getElementById('esch').hidden));
  }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.filter(x => x).length + '/' + R.length, Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); process.exit(R.every(x => x) ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 400)); process.exit(1); });
