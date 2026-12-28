// kamp2 (28.12.): Vertragszeichen, Haltung „Sammeln“, Kontinenthandel, neue Geschichten. Aufruf: node kamp2_t.js [port] [teile: zs h g] – echtes iPad nicht getestet.
const { chromium } = require('playwright'); const fs = require('fs'), PORT = process.argv[2] || process.env.PORT || 8772, TEILE = process.argv[3] || 'zs'; const ok = [], fail = [];
const check = (n, c, i) => { (c ? ok : fail).push(n); console.log((c ? 'OK   ' : 'FAIL ') + n + (i !== undefined ? '  ' + JSON.stringify(i) : '')); };
(async () => {
  const b = await chromium.launch({}), p = await b.newPage({ viewport: { width: 1180, height: 820 } }), fehler = []; p.setDefaultTimeout(300000);
  p.on('pageerror', e => fehler.push(String(e).slice(0, 200))); await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); localStorage.setItem('imperium.hints', 'off'); } catch (e) {} }); await p.route(/fonts\.g/, r => r.abort());
  await p.route(/\/imperium\.html$/, r => r.fulfill({ body: fs.readFileSync(__dirname + '/../imperium.html'), contentType: 'text/html; charset=utf-8' }));
  const lade = async () => { await p.goto(`http://localhost:${PORT}/imperium.html`); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { polling: 1000 }); await p.evaluate(() => { window.toast = () => {}; window.playCine = (o, d) => { d && d(); }; }); };
  const bild = async n => { await p.waitForFunction(() => !document.querySelector('#loading[data-gate]') && document.getElementById('loading').hidden, null, { polling: 1000 }).catch(() => {}); await p.waitForTimeout(3500); await p.screenshot({ path: `/tmp/bild_k2_${n}.png` }); };
  if (/z/.test(TEILE)) {   // Vertragszeichen
    await lade();
    const r = await p.evaluate(async () => {
      newGame('rom'); S.turn = 6; loadGame(S); await new Promise(r => setTimeout(r, 1500)); closeModal(); const me = S.player;
      const L = PLAYABLE.filter(f => f !== me && f !== 'horde' && alive(f) && provsOf(f).length).sort((a, b) => facDist(me, a) - facDist(me, b)).slice(0, 8); L.forEach(f => revealFaction(f));
      const D = f => dip(me, f); L.slice(0, 5).forEach(f => { D(f).st = 'peace'; D(f).trade = false; D(f).nap = 0; });
      D(L[0]).trade = true; D(L[0]).tEnd = S.turn + 20; D(L[1]).nap = S.turn + 20; D(L[2]).trade = true; D(L[2]).tEnd = S.turn + 20; D(L[2]).st = 'ally'; D(L[3]).acc = S.turn + 20; D(L[4]).trib = { from: L[4], amt: 10, t: 10 };
      refresh(); szDipWand(); await new Promise(r => setTimeout(r, 600));
      const soll = L.slice(0, 5).map(f => vsymListe(f).join()), portrait = new Set([0, 1, 2, 3].flatMap(s => { DSZ.s = s; SZ.zeigen('dsz', dszHtml(), () => refresh()); return [...SZ.el.querySelectorAll('.hsp')].filter(x => x.querySelector('.vsy')).map(x => x.dataset.df); })).size; DSZ.s = 0; DSZ.f = null; SZ.zeigen('dsz', dszHtml(), () => refresh()); const ov = [...SZ.el.querySelectorAll('.hsp')].filter(x => x.getBoundingClientRect().bottom > SZ.el.querySelector('.dsu').getBoundingClientRect().top + 1).length;
      return { soll, portrait, ov, text: /Handel(?!s)/.test([...SZ.el.querySelectorAll('.hsp')].map(x => x.textContent).join(' ')) };
    });
    check('Zeichen je Vertrag', r.soll.join('|') === 'trade|nap|trade,ally|acc|trib', r.soll);
    check('Porträtreihe zeigt Zeichen, ohne Überlappung mit der Tafel', r.portrait >= 5 && !r.ov, r); await bild('1_portraits');
    await p.evaluate(async () => { SZ.weg(); szDip(); await new Promise(r => setTimeout(r, 1500)); }); await bild('1_karte');
    const k = await p.evaluate(() => document.querySelectorAll('#szene .dkn .vsy').length); check('Karte: Zeichen an den Wappen', k > 0, k);
    await p.evaluate(async () => { SZ.weg(); SZ_ALT = true; openDipHub('reiche'); SZ_ALT = false; }); const l = await p.evaluate(() => document.querySelectorAll('#dialog .dk .vsy').length); check('Liste: Zeichen auf den Karten', l >= 5, l); await bild('1_liste');
  }
  if (/s/.test(TEILE)) {   // Sammeln
    await lade();
    const r = await p.evaluate(async () => {
      newGame('rom'); S.turn = 6; loadGame(S); await new Promise(r => setTimeout(r, 1500)); closeModal(); const f = S.player;
      const a = S.armies.find(x => x.f === f && S.prov[x.p].owner === f && !x.boat); a.mp = maxMP(a); a.st = null;
      const voll = canStance(a, 'sammeln'); a.units.forEach(u => u.men = Math.round(uStat(f, u).men * .4));
      const men = () => armyMen(a), lauf = st => { a.units.forEach(u => u.men = Math.round(uStat(f, u).men * .4)); a.st = null; a.mp = maxMP(a); if (st) setStance(a, st); const m0 = men(); replenish(f); return { plus: men() - m0, def: stanceDef(a) }; };
      const ohne = lauf(null), fest = lauf('fest'), sam = lauf('sammeln'), n = sammelNachbarn(a);
      a.goal = 3; a.st = null; a.mp = maxMP(a); setStance(a, 'sammeln'); const ziel = a.goal; let runden = 0; while (a.st === 'sammeln' && runden < 20) { replenish(f); runden++; }
      a.units.forEach(u => u.men = Math.round(uStat(f, u).men * .4)); a.mp = maxMP(a); a.st = null; UI.sel = null; UI.mode = 'army'; UI.army = a.id; refresh(); await new Promise(r => setTimeout(r, 800));
      const knopf = document.querySelector('#lst [data-lt="st:sammeln"]'); if (knopf) knopf.click(); await new Promise(r => setTimeout(r, 500));
      return { voll: voll.why, ohne, fest, sam, n, ziel, runden, ende: a.st, knopf: !!knopf, nachKlick: a.st };
    });
    check('vollzählig: nicht wählbar', r.voll === 'Das Heer ist vollzählig', r.voll);
    check('füllt schneller als ohne und als befestigt', r.sam.plus > r.fest.plus && r.sam.plus > r.ohne.plus && r.runden < 20, r);
    check('verwundbarer (0,75), Marschziel gelöscht', r.sam.def === .75 && r.ziel === null);
    check('Knopf in der Leiste schaltet die Haltung', r.knopf && r.nachKlick === 'sammeln', r); await bild('2_sammeln');
    const q = await p.evaluate(async () => { const a = getArmy(UI.army); a.st = null; a.mp = maxMP(a); SZ_ALT = true; document.getElementById('sheet').hidden = false; refresh(); const h = stanceHtml(a, true); return { n: (h.match(/data-act="stance"/g) || []).length }; });
    check('fünf Haltungen im Heerblatt', q.n === 5, q);
    const t = await p.evaluate(async () => { const a = getArmy(UI.army); setStance(a, 'sammeln'); const n0 = S.turn; for (let k = 0; k < 4 && S.turn === n0; k++) { if (!busy) endTurn(); for (let j = 0; j < 600 && busy; j++) { closeModal(); await new Promise(r => setTimeout(r, 50)); } } return { turn: S.turn - n0, st: a.st, lebt: S.armies.includes(a), stand: sammelStand(a) }; });
    check('Rundenwechsel: Haltung bleibt, Heer füllt auf', t.turn === 1 && (!t.lebt || t.st === 'sammeln' || t.stand > .99), t);
  }
  if (/g/.test(TEILE)) {   // Neue Geschichten: Auswahlkarte, Kapitelblatt, Karte zu Beginn
    await lade();
    await p.evaluate(async () => { const b = [...document.querySelectorAll('#start button')].find(x => /Geschicht/i.test(x.textContent)); if (b) b.click(); await new Promise(r => setTimeout(r, 1200)); const k = [...document.querySelectorAll('.scencard')].find(x => /Kandake gegen Rom/.test(x.textContent)); if (k) k.scrollIntoView({ block: 'center' }); });
    const n = await p.evaluate(() => ['Herren des Sees', 'Amanirenas', 'Askia Muhammad'].filter(t => [...document.querySelectorAll('.scencard')].some(x => x.textContent.includes(t))).length); check('drei neue Geschichten in der Auswahl', n === 3, n); await bild('3_auswahl');
    for (const id of ['tzitzi', 'amanirenas', 'askia']) {
      await lade();
      const r = await p.evaluate(async id => { startScenario(id); loadGame(S); storyRound(); await new Promise(r => setTimeout(r, 2500)); const R = dynOf(S.player).ruler; return { r: R.n, sex: R.sex, provs: provsOf(S.player).map(i => PROV_DEF[i].id), netto: Math.round(income(S.player).net) }; }, id);
      check(id + ': Start', r.provs.length > 0 && (id !== 'amanirenas' || r.sex === 'f'), r); await bild('3_' + id + '_a');
      await p.evaluate(async () => { closeModal(); document.querySelectorAll('#szene .szx,[data-szx]').forEach(x => x.click()); await new Promise(r => setTimeout(r, 1200)); }); await bild('3_' + id + '_b');
    }
  }
  check('keine Seitenfehler', !fehler.length, fehler.slice(0, 3)); console.log(`${ok.length}/${ok.length + fail.length} bestanden`); await b.close(); process.exit(fail.length ? 1 : 0);
})();
