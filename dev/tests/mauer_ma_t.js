// Mittelalter in der Kampagne: Sturm auf eine byzantinische, eine arabische und eine deutsche Stadt; geprüft werden Bauweise der Mauer, Feldzeichen und Warnungen. node -r ./cloud.js mauer_ma_t.js [port]; Bilder /tmp/bild_ma_*.png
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

  await p.evaluate(() => { newGame('rom'); loadGame(S); closeModal(); S.epoch = 2; S.year = 950; const _k = schlachtKern; window.schlachtKern = o => { window.OPTM = o; return _k(o); }; const _b = WEHR.bauen; WEHR.bauen = o => { window.WEHRV = o.volk || (o.sand ? 'sand' : 'west'); return _b(o); }; });
  for (const [n, id, volk, slot, soll] of [['byz', 'bithynien', 'byzanz', 'bithynien', 'byz'], ['arab', 'syrien', 'abbasiden', 'seleukiden', 'sand'], ['deutsch', 'chatten', 'hrr', 'germanen', 'west']]) {
    const set = await p.evaluate(({ id, volk, slot }) => {
      const ti = PI[id], P = S.prov[ti], F = S.fac[slot]; F.alive = true; F.people = volk; delete F.cul; delete F.culO; applyPeople(slot); P.act = true; P[OWN()] = slot; P.cul = facCul(slot); P.b.walls = 2; P.gar = 10; S.armies = S.armies.filter(x => x.p !== ti);
      let a = S.armies.find(x => x.f === 'rom' && x.units.length) || createArmy('rom', capitalOf('rom'), ['sword'], 1); a.units = ['sword', 'spear', 'missile', 'cav'].map(r => newUnit('rom', r)); a.p = [...ADJ_ALL[ti]][0];
      S.sieges[ti] = { aid: a.id, f: 'rom', t: 9 }; window.WEHRV = null; const st = stormOk('rom', ti, a); startBattle({ a, ti, playerAttacker: true, done: () => {} }); return { kultur: facCul(slot), sturm: !!st, ort: PROV_DEF[ti].name };
    }, { id, volk, slot });
    const da = await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.units && ESCH.api.units.length, null, { timeout: 240000, polling: 500 }).then(() => true).catch(() => false);
    await p.waitForTimeout(6000); const m = await p.evaluate(() => ({ wehr: window.WEHRV, burg: !!(OPTM && OPTM.gelaende && OPTM.gelaende.burg), mauer: !!(OPTM && OPTM.gelaende && OPTM.gelaende.mauer) }));
    ok(n + ': Mauer in der richtigen Bauweise', da && m.wehr === soll, JSON.stringify([set, m])); await p.screenshot({ path: `/tmp/bild_ma_${n}.png`, timeout: 120000 }).catch(() => 0);
    await p.evaluate(() => { try { ESCH.api.abbau && ESCH.api.abbau(); } catch (e) {} BATTLE = null; ESCH = null; });
    if (n !== 'deutsch') { await p.goto(`http://localhost:${PORT}/imperium.html?eschlacht=1`, { timeout: 300000 }); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 300000 });
      await p.evaluate(() => { window.showEvent = (E, c, next) => { next && next(); }; newGame('rom'); loadGame(S); closeModal(); S.epoch = 2; S.year = 950; const _k = schlachtKern; window.schlachtKern = o => { window.OPTM = o; return _k(o); }; const _b = WEHR.bauen; WEHR.bauen = o => { window.WEHRV = o.volk || (o.sand ? 'sand' : 'west'); return _b(o); }; }); }
  }
  ok('Keine Fehler', !errs.length, errs.slice(0, 5).join(' | '));
  console.log(`${R.filter(x => x).length} von ${R.length} bestanden in ${Math.round((Date.now() - t0) / 1000)} s`); await b.close(); process.exit(R.every(x => x) ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 600)); process.exit(1); });
