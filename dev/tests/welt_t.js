// Welt außerhalb Europas (26.12.): Ereignisse, Großbauten und eigene Truppen je Kulturraum. Aufruf: node welt_t.js [port]
const { chromium } = require('playwright'); const fs = require('fs'), PORT = process.argv[2] || 8772; const ok = [], fail = [];
const check = (n, c, i) => { (c ? ok : fail).push(n); console.log((c ? 'OK   ' : 'FAIL ') + n + (i ? '  ' + i : '')); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1180, height: 820 } }), fehler = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => fehler.push(String(e).slice(0, 200))); await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} }); await p.route(/fonts\.g/, r => r.abort());
  if (process.env.DEV) await p.route(/\/imperium\.html$/, r => r.fulfill({ body: fs.readFileSync(__dirname + '/../imperium.html'), contentType: 'text/html; charset=utf-8' }));
  for (const e of (process.argv[3] || '01234')) {
    await p.goto(`http://localhost:${PORT}/${process.env.DEV ? 'imperium.html' : ''}`); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 });
    const r = await p.evaluate(async e => {
      window.toast = () => {}; S = null; if (e) { await loadWorlds(); startWorld(e, WORLDS_IDX[e].facs[0].f); for (let i = 0; i < 300 && !(S && S.turn); i++) await new Promise(r => setTimeout(r, 100)); } else { newGame('rom'); S.turn = 6; loadGame(S); } await new Promise(r => setTimeout(r, 1200)); closeModal();
      const K = {}, bild = new Set(), kap = []; for (const f of PLAYABLE) { if (!S.fac[f] || !S.fac[f].alive || !provsOf(f).length) continue; const c = facCul(f); K[c] = K[c] || { ev: 0, gb: 0, sp: 0, n: 0 }; const k = K[c]; k.n++; k.ev = Math.max(k.ev, HIST.filter(H => H.ep === ep() && !H.chain && histOk(H, f)).length); k.gb = Math.max(k.gb, WONDERS.filter(W => W.ep === ep() && wonderDarf(f, W)).length); k.sp = Math.max(k.sp, Object.keys(VARIANTS).filter(v => { const V = VARIANTS[v]; return ep() >= V.ep && ep() <= V.e1 && (V.g || V.pp) && (!V.g || V.g.includes(c)) && (!V.pp || V.pp.includes(facPid(f))); }).length); }
      const mods = S.mods.length; for (const H of HIST) { if (!H.wk || H.ep !== ep()) continue; let u = null; try { u = heroImg(H.img, 3, true); } catch (x) {} if (!u) bild.add(H.id + ':' + H.img); const f = PLAYABLE.find(f => S.fac[f] && S.fac[f].alive && provsOf(f).length && histOk(H, f)); if (!f) { kap.push(H.id); continue; } for (const o of H.opts) { try { o.desc(f); if (o.cost) o.cost(); o.fx(f, {}); } catch (x) { bild.add(H.id + ' ' + x.message); } } }
      return { K, bild: [...bild], kap, mods: S.mods.length - mods };
    }, +e);
    for (const c in r.K) { const k = r.K[c]; if (!k.ev || !k.gb || !k.sp) console.log('     Lücke', e, c, JSON.stringify(k)); }
    check(`Epoche ${e}: jede Kultur hat ein Ereignis`, Object.values(r.K).every(k => k.ev), Object.entries(r.K).filter(([, k]) => !k.ev).map(x => x[0]).join(' '));
    check(`Epoche ${e}: jede Kultur hat einen Großbau`, Object.values(r.K).every(k => k.gb), Object.entries(r.K).filter(([, k]) => !k.gb).map(x => x[0]).join(' '));
    check(`Epoche ${e}: Bilder und Wirkungen der Ereignisse`, !r.bild.length, r.bild.join(' | ')); if (r.kap.length) console.log('     ohne Volk', r.kap.join(' '));
  }
  check('keine Seitenfehler', !fehler.length, fehler.slice(0, 3).join(' | ')); console.log(`${ok.length} OK, ${fail.length} FAIL`); await b.close(); process.exit(fail.length ? 1 : 0);
})();
