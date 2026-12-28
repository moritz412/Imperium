// node -r ./cloud.js kont_mess.js <epochen 0,2,3> <varianten basis,kont,samm> <saaten 1-4> [runden] – ganze Welt Computer gegen Computer, fester Zufall, ohne Bild.
// Misst Gold, Versorgung (Mangel), Nahrung und Ordnung aller Reiche und getrennt der Reiche mit Überseebesitz. kont = KONT_AN, samm = SAMMEL_KI (basis = beide aus). Auswertung: node kont_ausw.js <protokolle>.
const { chromium } = require('playwright'), fs = require('fs'), PORT = process.env.PORT || 8772;
const EPS = (process.argv[2] || '3').split(',').map(Number), VAR = (process.argv[3] || 'basis,kont').split(','), [A, B] = (process.argv[4] || '1-4').split('-').map(Number), RUNDEN = +(process.argv[5] || 120), T0 = Date.now(), BUDGET = +(process.env.BUDGET || 2250) * 1000;
(async () => {
  const b = await chromium.launch({});
  const L = []; for (let s = A; s <= (B || A); s++) for (const e of EPS) for (const v of VAR) L.push({ e, v, s });
  async function arbeiter() {
    while (L.length && Date.now() - T0 < BUDGET) {
      const f = L.shift(), p = await b.newPage({ viewport: { width: 600, height: 400 } }); p.setDefaultTimeout(900000);
      const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 200))); await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); } catch (e) {} }); await p.route(/fonts\.g/, r => r.abort());
      await p.route(/\/imperium\.html$/, r => r.fulfill({ body: fs.readFileSync(__dirname + '/../imperium.html'), contentType: 'text/html; charset=utf-8' }));
      try {
        await p.goto(`http://localhost:${PORT}/imperium.html`); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 });
        await p.evaluate(async f => {
          window._saat = q => { let z = q >>> 0; Math.random = () => { z = z + 0x6D2B79F5 >>> 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
          window.showEvent = () => {}; window.picMsg = () => {}; window.toast = () => {}; window.playCine = () => {};
          _saat(f.s * 1009 + f.e * 77); KONT_AN = f.v === 'kont'; SAMMEL_KI = f.v === 'samm';
          if (f.e) { await loadWorlds(); startWorld(f.e, WORLDS_IDX[f.e].facs[0].f); for (let i = 0; i < 300 && !(S && S.turn); i++) await new Promise(r => setTimeout(r, 100)); } else { newGame('rom'); loadGame(S); }
          await new Promise(r => setTimeout(r, 1500)); closeModal(); window.requestAnimationFrame = () => 0; window.refresh = () => {}; window.showModal = () => {}; _saat(f.s * 7919 + f.e * 131);
          window.M = { n: 0, k: {}, samm: 0 };
        }, f);
        let done = 0, fehl = '';
        while (done < RUNDEN && !fehl && Date.now() - T0 < BUDGET) {
          const r = await p.evaluate(() => {
            const add = (k, v) => { const q = M.k[k] || (M.k[k] = [0, 0]); q[0] += v; q[1]++; };
            for (let i = 0; i < 10; i++) {
              try { PENDING.length = 0; for (const q of PLAYABLE) if (q !== S.player) { aiDiplomacy(q); aiFaction(q); } aiFaction(S.player); PENDING.length = 0; M.samm += S.armies.filter(a => a.st === 'sammeln').length; newRound(); } catch (e) { return { fehl: e.message + (e.stack || '').split('\n')[1] }; }
            }
            const F = PLAYABLE.filter(f => f !== 'horde' && alive(f) && provsOf(f).length); let gold = 0, net = 0, ug = 0, un = 0, fill = 0, units = 0;
            for (const f of F) {
              const own = provsOf(f), cap = capitalOf(f), ue = cap != null && own.some(pi => PCENTER[pi].th !== PCENTER[cap].th), g = S.fac[f].gold, n = income(f).net; gold += g; net += n; if (ue) { ug += g; un++; add('ue_netto', n); add('ue_gold', g); }
              const E = S.fac[f].eco; if (E) { add('nahrung', E.foodR); if (ue) add('ue_nahrung', E.foodR); }
              for (const pi of own) { const P = S.prov[pi]; if (P.sup) { add('vers', P.sup.s); add('mangel', P.sup.s < .5 ? 1 : 0); if (ue) { add('ue_vers', P.sup.s); add('ue_mangel', P.sup.s < .5 ? 1 : 0); } } const o = provOrder(pi); add('ordnung', o); add('unruhe', o < 0 ? 1 : 0); if (ue) add('ue_ordnung', o); }
            }
            for (const a of S.armies) if (a.f !== 'horde') for (const u of a.units) { fill += Math.min(1, u.men / uStat(a.f, u).men); units++; }
            add('gold', gold / F.length); add('netto', net / F.length); add('reiche', F.length); add('ue_reiche', un); add('einheiten', units); add('fuellung', units ? fill / units : 1);
            return { t: S.turn };
          });
          if (r.fehl) fehl = r.fehl; done += 10;
        }
        const res = await p.evaluate(() => ({ k: Object.fromEntries(Object.entries(M.k).map(([k, [s, n]]) => [k, Math.round(s / n * 1000) / 1000])), samm: M.samm }));
        console.log('R ' + JSON.stringify(Object.assign({}, f, { runden: done, fehl, err: err.slice(0, 2), sammRunden: res.samm }, res.k)));
      } catch (e) { console.log('FEHLER', JSON.stringify(f), String(e.message).slice(0, 300)); }
      await p.close();
    }
  }
  await Promise.all([arbeiter(), arbeiter(), arbeiter()]); console.log('FERTIG offen', L.length, 'nach', Math.round((Date.now() - T0) / 1000), 's'); await b.close();
})();
