// node -r ./cloud.js stadtbesuch_t.js – „Deine Stadt wird echt“, Etappe 2, im echten Spiel: Stadtplan aus dem Spielstand, Besuch von der Stadtseite und zurück
// (dreimal), Spielstand unverändert, Speicher wächst nicht, Viertelbild hinter dem Baumenü, danach Schlacht und Rundenende. Bilder /tmp/bild_sb_*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 8772, FILE = path.join(__dirname, '..', 'imperium.html'), PROTO = path.join(__dirname, '..', 'proto');
const MIME = { '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
(async () => {
  const R = [], ok = (n, c, i = '') => { R.push(!!c); console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== '' ? '  ' + (typeof i === 'string' ? i : JSON.stringify(i)) : '')); };
  const b = await chromium.launch({ args: ['--enable-precise-memory-info'] }), p = await b.newPage({ viewport: { width: 1194, height: 834 } }), err = []; p.setDefaultTimeout(900000);
  p.on('pageerror', e => err.push(e.message + ' | ' + String(e.stack).split('\n')[1])); p.on('console', m => { if (/Stadtbesuch|Stadtbild/.test(m.text())) err.push(m.text().slice(0, 300)); });
  await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} });
  await p.route(/fonts\.g/, r => r.abort());
  await p.route(/\/imperium\.html/, r => r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html; charset=utf-8' }));
  await p.route(/\/proto\//, r => { const f = path.join(PROTO, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*\/proto\//, ''))); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || 'application/octet-stream' }); });
  const cdp = await p.context().newCDPSession(p);
  const bild = async n => p.screenshot({ path: `/tmp/bild_sb_${n}.png`, timeout: 180000 });
  const ruhe = ms => p.waitForTimeout(ms);
  await p.goto(`http://localhost:${PORT}/imperium.html`, { timeout: 600000 });
  await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 });
  // ---- Stadtplan ----
  const plan = await p.evaluate(() => {
    window.showEvent = () => {}; newGame('rom'); loadGame(S); closeModal(); const pi = capitalOf('rom'), o = {}; window.__pi = pi;
    window.__gross = () => { const P = S.prov[pi]; P.lvl = 5; P.b.walls = 3; P.vb = null; P.vo = { markt: { w: 'volk', s: 3, e: 0 }, handwerk: { w: 'waffen', s: 2, e: 0 }, heer: { w: 'fuss', s: 3, e: 0 }, geist: { w: 'glaube', s: 3, e: 0 } }; P.wz = [{ k: 'amphitheater', e: 0 }, { k: 'aquaedukt', e: 0 }]; };
    const vor = JSON.stringify(S), A = stadtPlan(pi); o.liest = JSON.stringify(S) === vor; o.a = A; o.gleich = JSON.stringify(A) === JSON.stringify(stadtPlan(pi));
    const kopie = JSON.parse(JSON.stringify(S.prov[pi])); __gross(); const v2 = JSON.stringify(S), B = stadtPlan(pi); o.liest2 = JSON.stringify(S) === v2; o.b = B; S.prov[pi] = kopie; o.zurueck = JSON.stringify(stadtPlan(pi)) === JSON.stringify(A);
    const andere = S.prov.findIndex((P, i) => i !== pi && P.owner === 'rom'); o.andere = andere < 0 ? false : stadtUnterstuetzt(andere); o.fremd = stadtUnterstuetzt(S.prov.findIndex(P => P.owner !== 'rom'));
    const P = S.prov[pi], vb = P.vb; P.vb = { o: 'markt', w: '', st: 1, t: 2, t0: 3 }; const pz = P.zs, ft = P.fest; P.zs = { f: 'rom', b: 2, c: 0, a: 0 }; o.hunger = stadtPlan(pi).stimmung; o.bau = !!stadtPlan(pi).viertel.markt.bau; P.zs = pz; P.fest = S.turn + 2; o.fest = stadtPlan(pi).stimmung; P.fest = ft; P.vb = vb;
    o.ep = (() => { const e = S.epoch; S.epoch = 2; try { return ep() === 2 ? stadtUnterstuetzt(pi) : 'ep'; } finally { S.epoch = e; } })();
    return o;
  });
  console.log('PLAN klein', JSON.stringify(plan.a)); console.log('PLAN gross', JSON.stringify(plan.b));
  ok('Stadtplan liest nur (Spielstand unverändert)', plan.liest && plan.liest2);
  ok('gleicher Stand -> gleicher Plan', plan.gleich && plan.zurueck);
  ok('zwei Spielstände -> zwei verschiedene Pläne', JSON.stringify(plan.a) !== JSON.stringify(plan.b) && plan.b.groesse === 3 && plan.a.groesse < 3 && plan.b.wahrzeichen.length === 2);
  ok('nur Rom in der Antike unterstützt', !plan.andere && !plan.fremd && !plan.ep);
  ok('Zustände aus dem Spielstand: Hunger, Bau, Fest', plan.hunger === 'hunger' && plan.bau && plan.fest === 'fest', [plan.hunger, plan.bau, plan.fest]);
  await ruhe(20000);
  for (let k = 0, gleich = 0, alt = ''; k < 25 && gleich < 3; k++) { await ruhe(5000); const j = await p.evaluate(() => renderer.info.memory.geometries + '/' + renderer.info.memory.textures); gleich = j === alt ? gleich + 1 : 0; alt = j; }
  const speicher = async () => { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); return p.evaluate(() => ({ geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures, prog: renderer.info.programs.length, heapMB: Math.round(performance.memory.usedJSHeapSize / 1048576), enc: renderer.outputEncoding, tm: renderer.toneMapping, bel: renderer.toneMappingExposure, sh: renderer.shadowMap.enabled })); };
  const vorher = await speicher(); console.log('SPEICHER vor', JSON.stringify(vorher));
  // ---- dreimal hinein und zurück: klein, gross, gross ----
  const SP = [];
  for (let n = 1; n <= 3; n++) {
    await p.evaluate(n => { if (n === 2) __gross(); S.__n = 0; delete S.__n; szStadt(__pi, 'heer'); }, n);
    await p.waitForSelector('#szene .besk', { state: 'visible' }); await ruhe(2500);
    if (n < 3) await bild(`${n}_stadtseite`);
    const s0 = await p.evaluate(() => JSON.stringify(S));
    const t0 = Date.now(); await p.click('#szene .besk');
    if (n === 1) { await ruhe(500); await bild('1_uebergang'); }
    await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.besuch && document.getElementById('lade').style.display === 'none', null, { polling: 500 });
    const ladeS = (Date.now() - t0) / 1000; console.log('LADEZEIT Besuch', n, ladeS, 's');
    if (n === 1) { await ruhe(700); await bild('1_uebergang2'); }
    await p.waitForFunction(() => !document.getElementById('flug'), null, { polling: 500 });
    await p.evaluate(() => new Promise(r => { let k = 0; const f = () => ++k < 10 ? requestAnimationFrame(f) : r(); requestAnimationFrame(f); }));
    if (n < 3) await bild(`${n}_ankunft`);
    const da = await p.evaluate(() => { const A = ESCH.api.besuch, z = A.zustand; return { antik: A.stand.antikeBilder, offen: A.stand.offen, mauern: S.prov[__pi].b.walls | 0, frei: z.frei, leute: A.leute.length, bauten: A.stand.info.map(i => i.name), mem: ESCH.api.zeichnen, sichtbar: [...document.querySelectorAll('#esch button')].filter(e => e.getClientRects().length).map(e => e.textContent.trim()) }; });
    console.log('BESUCH', n, JSON.stringify(da));
    ok(`Besuch ${n}: Straße steht, Leute da, nur Zurück als Knopf`, da.frei && da.leute > 40 && da.sichtbar.join() === 'Zurück', [da.leute, da.sichtbar]);
    ok(`Besuch ${n}: antike Stadt, keine Hausbilder einer anderen Epoche (auch nicht in der Ferne)`, da.antik === true, da.antik);
    ok(`Besuch ${n}: Mauer nur mit Festung im Spielstand`, da.offen === !(da.mauern > 0), [da.offen, da.mauern]);
    // Hauptbau antippen: vor einen Bau stellen, der dann wirklich im Bild ist, und dort echt tippen
    let K = { an: false }, Q = '';
    for (const q of ['heer', 'markt', 'handwerk', 'geist']) {
      const P = await p.evaluate(q => { const A = ESCH.api.besuch; A.schau(q); const I = A.stand.info.find(i => i.q === q); return I && A.bildschirm(I.x, Math.min(3, I.h * .7), I.z); }, q);
      console.log('TIPP', n, q, JSON.stringify(P));
      if (!P || !(P[2] < 1 && P[0] > 150 && P[0] < 1044 && P[1] > 150 && P[1] < 700)) continue;
      await ruhe(1500); await p.mouse.click(P[0], P[1]); await ruhe(1200);
      K = await p.evaluate(() => { const k = document.querySelector('#bes .bk'); return { an: k.classList.contains('an'), t: k.querySelector('b').textContent, z: k.querySelector('small').textContent, kn: k.querySelector('button').textContent, q: k.querySelector('button').dataset.q }; });
      if (K.an && /ausbauen/.test(K.kn)) { Q = K.q; break; }
    }
    await p.evaluate(() => ESCH.api.besuch.schau(null));
    ok(`Besuch ${n}: Antippen zeigt die Karte des Viertels`, !!Q && K.z.length > 3, K);
    if (n < 3) await bild(`${n}_karte`);
    if (n === 3 && Q) await p.click('#bes .bk button'); else await p.click('#bes .bz');
    await p.waitForFunction(() => !ESCH && !BATTLE && !document.getElementById('szene').hidden, null, { polling: 500 });
    await ruhe(2500);
    const z = await p.evaluate(() => ({ s: JSON.stringify(S), k: STZ.k, pi: STZ.pi === __pi, esch: document.getElementById('esch').hidden, cls: document.getElementById('szene').className }));
    ok(`Besuch ${n}: zurück auf der Stadtseite ${n === 3 ? '(Karte des Viertels)' : ''}`, z.pi && z.esch && /stsz/.test(z.cls) && z.k === (n === 3 && Q ? Q : 'heer'), [z.k, z.cls]);
    let d = ''; if (z.s !== s0) { let i = 0; while (z.s[i] === s0[i]) i++; d = s0.slice(i - 80, i + 80) + ' >>> ' + z.s.slice(i - 80, i + 80); }
    ok(`Besuch ${n}: Spielstand unverändert`, z.s === s0, d);
    await p.evaluate(() => SZ.weg()); await ruhe(9000);
    SP.push(Object.assign(await speicher(), { ladeS })); console.log('SPEICHER nach', n, JSON.stringify(SP[n - 1]));
  }
  // Besuch 1 ist das kleine, 2 und 3 das grosse Rom; der vierte ist wieder gross: vom zweiten bis zum letzten darf nichts mehr wachsen
  ok('Speicher nach dem dritten Besuch nicht gewachsen (Netze, Bilder, Heap)', SP[2].geo <= SP[1].geo + 3 && SP[2].tex <= SP[1].tex + 2 && SP[2].heapMB <= SP[1].heapMB * 1.08 + 8, SP.map(x => [x.geo, x.tex, x.heapMB]));
  ok('Zeichner zurückgesetzt', SP[2].enc === vorher.enc && SP[2].tm === vorher.tm && SP[2].sh === vorher.sh && Math.abs(SP[2].bel - vorher.bel) < .01, [vorher, SP[2]]);
  // ---- Baumenü mit Stadtteil: jedes Viertel, dann Bauen mit Überblendung ----
  await p.evaluate(() => { const P = S.prov[__pi]; P.lvl = 5; P.vo = { markt: { w: 'volk', s: 2, e: 0 }, handwerk: { w: 'waffen', s: 2, e: 0 }, heer: { w: 'reit', s: 3, e: 0 }, geist: { w: '', s: 1, e: 0 } }; S.fac.rom.gold = 9000; });
  for (const q of ['markt', 'handwerk', 'heer', 'geist']) {
    await p.evaluate(q => szStadt(__pi, q), q); await ruhe(3500);
    await p.waitForFunction(() => { const i = document.querySelector('#szene:not([hidden]) .vrbild i:last-child'); return i && +getComputedStyle(i).opacity > .9; }, null, { polling: 500, timeout: 90000 }).catch(() => {});
    const v = await p.evaluate(() => { const i = [...document.querySelectorAll('#szene .vrbild i')]; return { n: i.length, u: i.length ? i[i.length - 1].style.backgroundImage : '', o: i.length ? getComputedStyle(i[i.length - 1]).opacity : 0 }; });
    ok(`Baumenü ${q}: Viertelbild steht hinten`, v.u.includes('vr_rom_' + q) && +v.o > .9, [v.u, v.o, v.n]); await bild(`m_${q}`);
  }
  await p.evaluate(() => { szStadt(__pi, 'geist'); }); await ruhe(2000);
  await p.click('#szene [data-vqs]:not([disabled])'); await ruhe(900); await bild('u_mitte'); await ruhe(3000); await bild('u_nachher');
  const u = await p.evaluate(() => ({ bau: !!S.prov[__pi].vb, u: VRB.url, wird: !!document.querySelector('#szene .vrwird') }));
  ok('Bauen: Bild blendet zum Nachher, „So wird es“', u.bau && /geist_2/.test(u.u) && u.wird, u);
  await p.evaluate(() => szStadt(__pi, 'fest')); await ruhe(1500);
  ok('Festung: wieder das Menübild', await p.evaluate(() => VRB.url === '' && !document.getElementById('szene').classList.contains('vrt')));
  await p.evaluate(() => SZ.weg());
  // ---- danach: Schlacht und Rundenende ----
  await p.evaluate(() => {
    const a = S.armies.find(x => x.f === S.player && x.units.length); let ti = null; for (const n of ADJ[a.p]) { if (isSeaLink(a.p, n) || S.prov[n].owner === S.player) continue; ti = n; break; }
    if (S.prov[ti].b) S.prov[ti].b.walls = 0; startBattle({ a, ti, playerAttacker: true, done: () => {} });
  });
  await p.waitForFunction(() => ESCH && ESCH.api && ESCH.api.phase === 'aufstellung', null, { polling: 500 });
  console.log('SPEICHER in der Schlacht', JSON.stringify(await speicher()));
  ok('Danach normale Schlacht startet', await p.evaluate(() => ESCH.api.units.length > 2 && !document.querySelector('#bes')));
  await ruhe(2000); await bild('s_schlacht');
  await p.evaluate(() => { ESCH.api.ende ? 0 : 0; eschEnde({ rueckzug: true, sieg: false, einheiten: [], feldherr: null }); });
  await p.waitForFunction(() => !ESCH && !BATTLE, null, { polling: 500 }); await ruhe(2000);
  console.log('SPEICHER nach der Schlacht', JSON.stringify(await speicher()));
  const r = await p.evaluate(async () => { closeModal(); const t = S.turn; endTurn(); for (let i = 0; i < 600 && (S.turn === t || busy); i++) await new Promise(r => setTimeout(r, 200)); return [t, S.turn]; });
  ok('Runde beenden geht noch', r[1] === r[0] + 1, r);
  ok('keine Seitenfehler', !err.length, err.slice(0, 4));
  console.log(`${R.filter(x => x).length}/${R.length} bestanden`); await b.close(); process.exit(R.every(x => x) ? 0 : 1);
})();
