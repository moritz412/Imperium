// Stände (Schritt 3) und Viertel für alle Völker (Schritt 4): node -r ./cloud.js staende_t.js [bildordner]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BD = process.argv[2] || null; let ok = 0, n = 0; const t = (a, b, c) => { n++; if (a) ok++; console.log((a ? 'PASS ' : 'FAIL ') + b + (c != null ? '  ' + c : '')); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 820 } }); p.setDefaultTimeout(600000);
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 200))); p.on('console', m => { if (/Stände|Viertel|Wahrzeichen/.test(m.text()) && /warn|error/.test(m.type())) err.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { localStorage.setItem('imperium.gfx', JSON.stringify({ q: 'leicht' })); localStorage.setItem('imperium.hints', 'off'); } catch (e) {} });
  await p.route(/fonts\.g/, r => r.abort()); await p.route(/\/imperium\.html$/, r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, '../imperium.html')), contentType: 'text/html; charset=utf-8' }));
  await p.goto(`http://localhost:${process.env.PORT || 8772}/imperium.html`, { timeout: 600000 }).catch(() => {});
  await p.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 600000, polling: 1000 }); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    window.showEvent = () => {}; window.picMsg = () => {}; window.toast = () => {}; newGame('rom'); S.turn = 6; loadGame(S); closeModal(); S.fac.rom.eco = S.fac.rom.eco || { foodR: 1 };
    const pi = capitalOf('rom'), P = S.prov[pi], o = { an: zsAn(pi), ki: VQ_KI };
    { const x = S.scen; S.scen = { id: 'x' }; o.scen = zsAn(pi); S.scen = x; }
    P.lvl = 4; P.sh = { c: .4, n: .1 }; P.zs = null; S.fac.rom.gold = 5000;
    const mangel = () => { P.sup = { c: .2, n: .2, k: 1, s: .4, by: { food: 1, kleid: .1, geschirr: .2 } }; };
    const posten = () => orderParts(pi).filter(q => /unzufrieden|versorgt|Hunger/.test(q[0])).map(q => q[0] + ' ' + q[1]).join(', ');
    mangel(); o.vorher = posten(); o.verlauf = [];
    for (let i = 1; i <= 6; i++) { mangel(); zsRunde(); const pr = stadtProblem(pi), L = botListe([], null).filter(x => /in Roma/i.test(x.t)); o.verlauf.push({ i, z: P.zs.c, posten: posten(), satz: pr.t + ' ' + pr.l, karten: zsKarte() ? 1 : 0, karte: zsKarte() && zsKarte().t }); }
    o.ein6 = provIncome(pi); { const z = P.zs.c; P.zs.c = 0; o.ein0 = provIncome(pi); P.zs.c = z; }
    { const c6 = recruitCost('rom', pi, 'sword'), z = P.zs.a; P.zs.a = 0; o.aus = [c6, recruitCost('rom', pi, 'sword')]; P.zs.a = z; }
    { const pop = P.pop; P.zs.b = 7; const su = zsMangel; const E = S.fac.rom.eco || (S.fac.rom.eco = {}); E.foodR = .5; E.isoFr = {}; zsRunde(); o.pop = [pop, P.pop, P.zs.b]; E.foodR = 1; }
    P.sup = { c: 1, n: 1, k: 1, s: 1, by: { food: 1 } }; zsRunde(); o.gut = [P.zs.b, P.zs.c, P.zs.a, posten()];
    ZS_SCHALTER = false; mangel(); o.alt = posten(); ZS_SCHALTER = true;
    // Eine echte Runde: ohne Fehler, Zähler entstehen
    for (let i = 0; i < 3; i++) newRound(); o.echt = !!S.prov[pi].zs; return o;
  });
  console.log(JSON.stringify(r));
  t(r.an && !r.scen && r.ki === 0, 'Stände nur im freien Spiel, KI-Viertel stehen auf aus');
  t(!/unzufrieden/.test(r.vorher) && r.verlauf.slice(0, 2).every(v => !/unzufrieden|Hunger/.test(v.posten)), 'Zwei Runden Vorwarnung ohne Folge');
  t(/in 2 Runden/.test(r.verlauf[0].satz) && /nächste Runde/.test(r.verlauf[1].satz), 'Vorwarnung steht als Satz auf der Stadtseite', r.verlauf[0].satz + ' | ' + r.verlauf[1].satz);
  t(/unzufrieden -1/.test(r.verlauf[2].posten) && /unzufrieden -2/.test(r.verlauf[2].posten), 'Ab der dritten Runde derselbe Ordnungsposten wie früher', r.verlauf[2].posten);
  t(r.ein6 < r.ein0 && r.aus[0] > r.aus[1], 'Ab der sechsten Runde: Streik und Groll', r.ein0 + ' -> ' + r.ein6 + ' Gold, Ausheben ' + r.aus[1] + ' -> ' + r.aus[0]);
  t(r.pop[1] < r.pop[0], 'Bauern wandern ab', r.pop.join(' '));
  t(r.gut[0] === 0 && r.gut[1] === 0 && r.gut[2] === 0 && !/unzufrieden|Hunger/.test(r.gut[3]), 'Wieder versorgt: sofort vorbei', r.gut[3]);
  t(/unzufrieden/.test(r.alt), 'Schalter aus: alte Posten sofort', r.alt);
  t([1, 3, 6].every(i => r.verlauf[i - 1].karten === 1) && [2, 4, 5].every(i => !r.verlauf[i - 1].karten), 'Höchstens eine Karte, nur bei Neuem', r.verlauf.map(v => v.karte || '-').join(' | '));
  t(r.echt, 'Echte Runden laufen');

  // ---- 31.12.: Adel ohne Ansprüche, Abhilfe im Satz, zweiter Weg für Werkzeug ----
  const w = await p.evaluate(() => {
    newGame('rom'); S.turn = 6; loadGame(S); closeModal(); document.querySelector('#start').hidden = true; const pi = window.__pi = capitalOf('rom'), P = S.prov[pi], F = S.fac.rom, o = {}; F.gold = 3000; F.eco = F.eco || { foodR: 1, prod: {}, use: {} };
    P.lvl = 3; P.sh = { c: .38, n: .07 }; P.sup = { c: 1, n: 0, k: 1, s: .95, by: { food: 1 } }; P.zs = null; for (let i = 0; i < 4; i++) zsRunde(); o.stadt = [P.zs.a, orderParts(pi).some(q => / unzufrieden/.test(q[0]))];
    P.lvl = 4; for (let i = 0; i < 4; i++) zsRunde(); o.gross = [P.zs.a, orderParts(pi).some(q => / unzufrieden/.test(q[0]))]; P.zs = null; P.sh = { c: .38, n: 0 };
    const satz = () => stadtProblem(pi); addMod('rom', 'order', -20, 6, 'Thronfolgekrise'); o.krise = satz(); P.fest = S.turn + 3; P.festCd = S.turn + 8; o.krise2 = satz(); P.fest = 0; P.festCd = S.turn + 5; F.gold = 0; F.taxRate = 'low'; S.armies.forEach(a => { if (a.f === 'rom') a.p = pi; }); o.nichts = satz(); S.mods = []; P.festCd = 0; F.gold = 3000; F.taxRate = 'normal';
    { const E = F.eco, i0 = E.iso, z0 = P.zs; E.iso = [pi]; P.sup = { c: 0, n: 0, k: 0, s: .5, by: { food: 1 } }; P.zs = { f: 'rom', b: 0, c: 7, a: 0 }; o.ab = satz(); E.iso = i0; P.zs = z0; P.sup = { c: 1, n: 1, k: 1, s: 1, by: { food: 1 } }; }
    const reg = PROV_DEF[pi].reg, j = landEig(reg).find(i => i !== pi) ?? provsOf('rom').find(i => i !== pi), Q = S.prov[j]; S.land = null; F.store = {}; if (F.eco) F.eco.prod = {}; P.vo = { handwerk: { w: 'gueter', s: 2, e: ep() } }; const wz = () => vqBraucht(pi, 'handwerk', 2, 'gueter').find(b => b.t === 'Werkzeug');
    (F.hort = F.hort || {})[j] = 1; F.hort[pi] = 1; Q.vo = { handwerk: { w: 'gueter', s: 2, e: ep() } }; o.wz0 = wz(); Q.vo = { handwerk: { w: 'waffen', s: 2, e: ep() } }; o.wz1 = wz(); o.selbst = vqWaffenstadt(j); return o;
  });
  t(w.stadt[0] === 0 && !w.stadt[1], 'Gut versorgte Stadt: kein unzufriedener Adel ohne Ansprüche', w.stadt.join(' ')); t(w.gross[0] === 4 && w.gross[1], 'Großstadt: Adel verlangt weiter seine Waren', w.gross.join(' '));
  t(/noch 6 Runden/.test(w.krise.t) && w.krise.z === 'mehr' && w.krise2.z && w.krise2.z !== 'mehr', 'Satz nennt Dauer und ein mögliches Mittel, nach dem Fest ein anderes', [w.krise.t, w.krise.l, w.krise2.l].join(' | ')); t(/geht wieder in/.test(w.nichts.l) && !w.nichts.z, 'Geht gerade nichts, sagt er, wann wieder', w.nichts.l);
  t(/Nachschub/.test(w.ab.t) && /Hafen/.test(w.ab.l), 'Abgeschnittener Ort: Satz nennt den Weg statt Getreide', w.ab.t + ' ' + w.ab.l);
  t(!w.wz0.ok && w.wz1.ok && !w.selbst && (/Waffen ausrichten/.test(w.wz0.weg) || /Umland/.test(w.wz0.weg)), 'Eine andere Waffenstadt deckt Werkzeug, sich selbst nicht', w.wz0.weg);
  for (const [z, k] of [['stk:geist', 'stsz'], ['ware:tuch', 'wrsz'], ['gov:it_mitte', 'gvsz'], ['land:it_mitte', 'rgsz'], ['steuer', 'wsz'], ['hof:kir', 'hz-kir'], ['mehr', 'mrsz']]) {
    const da = await p.evaluate(([z]) => { szStadt(__pi); const q = document.querySelector('#szene .stpr'); q.outerHTML = stzSatz({ t: 'T', l: 'L', z, c: 1 }, '#fff'); document.querySelector('#szene [data-stw]').click(); return 1; }, [z]); await p.waitForTimeout(500);
    const kl = await p.evaluate(() => SZ.auf ? SZ.el.className : ''); t(da && kl.includes(k), `Satz führt hin: ${z}`, kl);
  }
  await p.evaluate(() => { SZ.weg(); closeModal(); });

  // ---- Alle Völker und Zeitalter: Namen, Bilder, Bau ----
  await p.evaluate(async () => { for (const k of ['pk_fb', 'pk_fk0', 'pk_fk1', 'pk_fk2', 'pk_fk3']) await X3.lad(k); await loadWorlds(); });
  const alle = {};
  for (const e of [0, 1, 2, 3, 4]) {
    const r = await p.evaluate(async e => {
      S = null; if (e) { await startWorld(e, WORLDS_IDX[e].facs[0].f); for (let i = 0; i < 600 && !(S && S.turn); i++) await new Promise(r => setTimeout(r, 100)); } else { newGame('rom'); loadGame(S); } closeModal();
      const out = [], ich = S.player;
      for (const f of PLAYABLE) {
        if (!S.fac[f] || !S.fac[f].alive || !provsOf(f).length) continue; const o = { f };
        try { S.player = f; PRV++; const c = capitalOf(f); if (c == null) continue; const F = S.fac[f]; F.gold = 50000; o.kreis = vkKreis(); o.an = vqAn() && vtAn(c);
          if (o.an) { const T = viertelStand(c); o.namen = VQ_O.map(q => vqName(q, '')).join('/'); o.ohneBild = []; o.wz = wzListe(c).map(k => { if (!wzBild(k)) o.ohneBild.push('wz:' + k); return wzName(k); });
            for (const q of VQ_O) for (const w of ['', ...Object.keys(VQ[q].w)]) { if (!vqName(q, w)) o.leer = 1; if (!/src=/.test(vqBild(c, q, w))) o.ohneBild.push(q + w + '=' + vqPlan(c, q, w, 3).map(x => x[0]).join('+')); viertelVorschau(c, q, w); }
            const P = S.prov[c]; P.lvl = 4; P.vo = null; P.vb = null; o.bau = VQ_O.some(q => (vqVon(c)[q] && vqVon(c)[q].s > 1 ? [vqVon(c)[q].w] : Object.keys(VQ[q].w).concat('')).some(w => vtStart(c, q, w))); vtAb(c); stzHtml.call; STZ.pi = c; STZ.k = 'geist'; o.seite = stzHtml().length > 500; stadtProblem(c); } }
        catch (x) { o.fehler = x.message.slice(0, 120); } finally { S.player = ich; PRV++; }
        out.push(o);
      }
      return out;
    }, e);
    alle[e] = r;
    const schlecht = r.filter(o => o.fehler || !o.an || o.leer || !o.bau || !o.seite);
    t(r.length > 5 && !schlecht.length, `Epoche ${e}: ${r.length} Völker mit Vierteln, Namen und Bau`, JSON.stringify(schlecht).slice(0, 500));
    const K = {}; for (const o of r) if (o.an && !K[o.kreis]) K[o.kreis] = o; for (const k in K) console.log('NAMEN', e, k, K[k].f, K[k].namen, '|', K[k].wz.join(', '));
    console.log('OHNEBILD', e, JSON.stringify([...new Set(r.flatMap(o => (o.ohneBild || []).map(x => o.kreis + ':' + x)))]));
  }

  // ---- Bilder der Stadtseite ----
  const bild = async (name, e, f, viertel, mangel) => {
    const info = await p.evaluate(async ([e, f, viertel, mangel]) => {
      S = null; if (e) { const L = WORLDS_IDX[e].facs.map(x => x.f); if (!L.includes(f)) f = L[0]; await startWorld(e, f); for (let i = 0; i < 600 && !(S && S.turn); i++) await new Promise(r => setTimeout(r, 100)); } else { newGame(f); loadGame(S); } closeModal(); document.querySelector('#start').hidden = true;
      const c = capitalOf(f), P = S.prov[c]; P.lvl = 4; S.fac[f].gold = 3000; P.vo = { markt: { w: 'volk', s: 2, e: ep() }, heer: { w: '', s: 1, e: ep() }, geist: { w: 'glaube', s: 2, e: ep() } }; for (const k of ['market', 'temple']) P.b[k] = 2; P.b.barracks = 1;
      P.sh = { c: .4, n: .1 }; P.sup = { c: mangel ? .2 : 1, n: 1, k: 1, s: .8, by: { food: 1, kleid: mangel ? .1 : 1 } }; P.zs = { f, b: 0, c: mangel, a: 0 };
      szStadt(c, viertel); return { f, stadt: PROV_DEF[c].city, satz: document.querySelector('#szene .stpr').innerText };
    }, [e, f, viertel, mangel]);
    await p.waitForTimeout(3500);
    for (const [w, h] of [[1180, 820], [844, 390]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900);
      const m = await p.evaluate(([v]) => { szStadt(STZ.pi, v); const s = document.querySelector('#szene .stpr'), r = s.getBoundingClientRect(); return { mass: [s.scrollWidth, s.clientWidth, s.scrollHeight, s.clientHeight], ganz: s.scrollWidth <= s.clientWidth + 1 && s.scrollHeight <= s.clientHeight + 6, sichtbar: r.width > 0 && r.bottom < innerHeight && getComputedStyle(s).display !== 'none' }; }, [viertel]);
      await p.waitForTimeout(1500);
      t(m.sichtbar && m.ganz, `${name} ${w}x${h}: Satz ganz sichtbar`, info.stadt + ': ' + info.satz + ' ' + m.mass.join('/'));
      if (BD) await p.screenshot({ path: `${BD}/bild_st_${name}_${w}.png` });
    }
    await p.setViewportSize({ width: 1180, height: 820 }); await p.evaluate(() => closeModal());
  };
  await bild('rom', 0, 'rom', 'markt', 1); await bild('athen', 0, 'athen', 'geist', 2); await bild('gallier', 0, 'arverner', 'heer', 4); await bild('islam', 2, 'almohaden', 'wz', 6);
  t(!err.length, 'Keine Fehler', [...new Set(err)].slice(0, 4).join(' | ')); console.log(ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 600)); process.exit(1); });
