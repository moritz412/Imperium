// Echtzeitschlacht außerhalb Europas (22.12.): Völker Amerikas mit eigenen Figuren, Baustile der Städte. Aufruf: node welt_schlacht_t.js [port]; STADT=meso,anden… EPOCHE=3 BILD=ordner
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
  // Völker Amerikas: jede Gruppe greift eine Nachbarstadt an; geprüft werden Figuren, Baustil und 30 s Kampf
  const W = +(process.env.EPOCHE || 3);
  await p.evaluate(e => { newGame('rom'); loadGame(S); closeModal(); S.epoch = e; }, W);
  const FELD = process.env.STADT ? process.env.STADT.split(',') : ['meso', 'anden', 'nordam', 'ostasien_cn', 'indien', 'afrika'];
  const VOLK = { meso: 'azteken', anden: 'inka', nordam: 'irokesen_v' };
  for (const st of FELD) {
    const set = await p.evaluate(({ st, vk }) => {
      const a = S.armies.find(x => x.f === S.player && x.units.length); a.units = [];
      const ti = PROV_DEF.findIndex((d, i) => S.prov[i] && eschStil(i) === st && S.prov[i].owner !== S.player); if (ti < 0) return null;
      if (vk) { const F = S.fac[S.player]; F.people = vk; F.cul = F.culO = 'indigen'; }
      for (const r of ['sword', 'spear', 'missile', 'cav']) a.units.push(newUnit(S.player, r));
      const P = S.prov[ti]; P.b.walls = 2; if (P.gar < 8) P.gar = 8; a.p = [...ADJ[ti]].find(n => !isSeaLink(ti, n)) ?? [...ADJ[ti]][0];
      const g = eschGeeignet(a, ti); startBattle({ a, ti, playerAttacker: true, done: () => {} }); return { g, prov: PROV_DEF[ti].name, kul: facCul(S.player) };
    }, { st, vk: VOLK[st] });
    if (!set) { ok(st + ': Provinz gefunden', false); continue; }
    ok(st + ' freigegeben', set.g, JSON.stringify(set));
    await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.phase === 'aufstellung', null, { timeout: 300000 });
    const u = await p.evaluate(() => ({ stil: ESCH.api.gelaende, u: ESCH.api.units.map(u => ({ s: u.side, n: u.name, p: u.def.pakId })) }));
    const pk = u.u.filter(x => !x.s && !/^Leib/.test(x.n)).map(x => x.p);
    if (VOLK[st]) ok(st + ': eigene Figuren', pk.every(x => x.startsWith({ meso: 'U1_az', anden: 'U1_in', nordam: 'U1_pl' }[st]) || x === 'U1_pl_reiter' || x === 'U1_pl_bogen'), pk.join(' '));
    if (VOLK[st] && u.u.some(x => x.s && /^Garnison/.test(x.n))) ok(st + ': Garnison aus der Gegend', u.u.filter(x => x.s && /^Garnison/.test(x.n)).every(x => x.p.startsWith({ meso: 'U1_az', anden: 'U1_in', nordam: 'U1_pl' }[st])), u.u.filter(x => x.s).map(x => x.p).join(' '));
    if (process.env.BILD) await p.screenshot({ path: process.env.BILD + '/amk_' + st + '.png' }).catch(() => {});
    await p.evaluate(() => { ESCH.api.start(); ESCH.api.tempo(4); });
    await p.waitForFunction(() => ESCH.api.zeit > 30, null, { timeout: 300000 });
    ok(st + ': 30 s Schlacht ohne Fehler', !errs.length, errs.slice(0, 3).join(' | '));
    await p.evaluate(() => eschAbbau());
  }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 3).join(' | '));
  console.log(R.filter(x => x).length + '/' + R.length, Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); process.exit(R.every(x => x) ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 400)); process.exit(1); });
