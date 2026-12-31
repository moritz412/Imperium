// Ton der neuen Schlacht (22.12.): Musik nach Volk und Epoche, Sturmgeräusche. Aufruf: node schlachtton_t.js [port]. Prüft Laden und Auslösen, nicht den Klang.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PORT = process.argv[2] || '8772';
const FILE = path.join(__dirname, '..', 'imperium.html'), PROTO = path.join(__dirname, '..', 'proto');
const MIME = { '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.html': 'text/html; charset=utf-8' };
(async () => {
  const t0 = Date.now(); const R = []; const ok = (n, c, i = '') => { R.push(!!c); console.log((c ? 'PASS ' : 'FAIL ') + n + (i ? '  ' + i : '')); };
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: process.env.PW_GPU ? ['--autoplay-policy=no-user-gesture-required'] : ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 700, height: 460 }, deviceScaleFactor: 1 });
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
  // Je Fall: Volk, Epoche, erwartetes Marschstück, Kampfstück, Trommelart
  const FALL = process.env.NUR_STURM ? [] : [['rom', 0, undefined, undefined, 'latein'], ['rom', 2, 'eu_ma', 'schlacht_ma'], ['rom', 4, 'eu_nap', 'schlacht_nz'], ['china', 2, 'china', 'schlacht_ma']];
  for (const [v, e, marsch, kampf] of FALL) {
    const m = await p.evaluate(async ({ v, e }) => {
      newGame('rom'); loadGame(S); closeModal(); S.epoch = e; S.year = [-200, 700, 1200, 1600, 1805][e];
      AUDIO.cfg.music = AUDIO.cfg.sfx = true;
      if (v === 'china') { const i = PROV_DEF.findIndex((d, i) => S.prov[i] && cultOfProv(i) === 'chinesisch'); const old = capitalOf; window.__co = old; capitalOf = f => f === S.player ? i : old(f); }
      const a = S.armies.find(x => x.f === S.player && x.units.length); let ti = null; for (const n of ADJ[a.p]) { if (isSeaLink(a.p, n) || S.prov[n].owner === S.player) continue; ti = n; break; }
      const P = S.prov[ti]; P.b.walls = 0; if (P.gar < 8) P.gar = 8; const mu = eschMusik(); startBattle({ a, ti, playerAttacker: true, done: () => {} }); return mu && { marsch: mu.marsch, kampf: mu.kampf };
    }, { v, e });
    ok(v + ' Epoche ' + e + ': Musikwahl', (m ? m.marsch : undefined) === marsch && (m ? m.kampf : undefined) === kampf, JSON.stringify(m));
    await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.phase === 'aufstellung', null, { timeout: 300000 });
    await p.mouse.click(330, 260);
    await p.waitForFunction(k => { const t = ESCH.api.ton; return t.geladen.musik >= 1 && (!k || t.musikPuffer.includes(k)); }, marsch, { timeout: 120000 }).catch(() => {});
    await p.evaluate(() => { ESCH.api.start(); ESCH.api.tempo(4); }); await p.waitForFunction(() => ESCH.api.zeit > 4, null, { timeout: 300000 });
    const t = await p.evaluate(() => ESCH.api.ton);
    ok(v + ' Epoche ' + e + ': Stück geladen und läuft', t.kontext === 'running' && !!t.stueck && (!marsch || (t.musikPuffer.includes(marsch) && !/rom|karthago|hellen|kelt/.test(t.musikPuffer.filter(x => x !== marsch).join()))), t.stueck + ' · ' + t.musikPuffer.join(' '));
    if (v === 'china') {   // Kampagnenschlacht: im Gefecht müssen alle drei Kampfstücke geladen sein (v499, vorher lief immer nur eines)
      await p.evaluate(() => ESCH.api.kiSeiten && ESCH.api.kiSeiten(true, true));   /* ohne Befehle steht das Heer des Spielers, es käme nie zum Kampf und damit nie zur Kampfmusik */
      let q = null; for (let i = 0; i < 90; i++) { q = await p.evaluate(() => { try { ESCH.api.phase === 'schlacht' && ESCH.api.ton.zustand !== 'hoehepunkt' && ESCH.api.rechne(6); } catch (e) {} return ESCH.api.ton.musikPuffer; }); if (q.includes('kampf_5') && q.includes('kampf_6')) break; await p.waitForTimeout(1500); }
      ok('Kampagne: drei Kampfstücke im Gefecht', q.includes('kampf_4') && q.includes('kampf_5') && q.includes('kampf_6'), q.join(' ')); }
    await p.evaluate(() => { eschAbbau(); if (window.__co) { capitalOf = window.__co; window.__co = null; } });
  }
  // Sturm: alle neuen Geräusche werden gemeldet
  { const q = await ctx.newPage(); q.on('pageerror', e => errs.push('KERN ' + e.message));
    await q.route(/cdnjs/, r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js')), contentType: 'application/javascript' })); await q.route(/fonts\.g/, r => r.abort());
    await q.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&wetter=regen&mauer=2,2,stein,.6,sturm&saat=7`); await q.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { timeout: 240000 });
    await q.mouse.click(330, 260); await q.waitForFunction(() => SCHLACHT.ton.geladen.geraeusche > 120, null, { timeout: 120000 }).catch(() => {});
    await q.evaluate(() => { SCHLACHT.kiSeiten(true, true); SCHLACHT.start(); SCHLACHT.kamera(3.14, .4, 60, 0, 34); }); await q.waitForTimeout(6000);
    for (let i = 0; i < 45; i++) { const f = await q.evaluate(() => { SCHLACHT.rechne(8); const e = SCHLACHT.ereignisse; return (e.tor_bruch || 0) + (e.mauer_sturz || 0) > 0 && (e.glocke || 0) > 0 && (e.leiter || 0) > 0; }); if (f && i > 13) break; await q.waitForTimeout(500); }
    const t = await q.evaluate(() => ({ e: SCHLACHT.ereignisse, t: SCHLACHT.ton })); const n = k => t.e[k] || 0;
    ok('Sturm: Rammbock, Leitern, Öffnung hörbar', n('ramme') > 0 && n('leiter') > 0 && n('tor_bruch') + n('mauer_sturz') > 0, JSON.stringify({ ramme: n('ramme'), leiter: n('leiter'), tor: n('tor_bruch'), sturz: n('mauer_sturz') }));
    ok('Sturm: Glocke, Feuer, Regen', n('glocke') > 0 && t.t.teppiche.includes('feuer') && t.t.teppiche.includes('regen'), t.t.teppiche.join(' ') + ' · geladen ' + t.t.geladen.geraeusche + ' · Glocke ' + n('glocke') + ' ' + t.t.kontext); }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.filter(x => x).length + '/' + R.length, Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); process.exit(R.every(x => x) ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 400)); process.exit(1); });
