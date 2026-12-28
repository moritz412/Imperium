/* Messungen an den Figurenbewegungen (b2_*.json), gemeinsam für dev/proto/animpruef.html (Browser) und dev/tests/animpruef.js (Node).
   Fußgleiten wie dev/tests/fussgleiten.js; Übergang wie im Schlachtkern (setClip/anschluss: 0,2 s Überblendung der Knochenmatrizen).
   Alle Längen in cm, Achsen wie in den Paketen (Blender: z oben, vorn = -y). */
(function (g) {
  const F = 30, BLEND = .2, GR = [.91, .98, 1.05];
  const kl = (a, b, x) => Math.max(a, Math.min(b, x));
  function paket(d, b64) {
    return { d, n: d.bones.length, nm: d.bones.map(b => b.n), Q: new Int16Array(b64(d.q)), H: new Float32Array(b64(d.hip)), J: d.j, cl: Object.fromEntries(d.clips.map(c => [c.n, c])), w: new Map() };
  }
  function dreh(P, f, b, x, y, z) {
    const w = (f * P.n + b) * 4, Q = P.Q, a = Q[w] / 32767, e = Q[w + 1] / 32767, c = Q[w + 2] / 32767, q = Q[w + 3] / 32767, tx = 2 * (e * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - e * x);
    return [x + q * tx + e * tz - c * ty, y + q * ty + c * tx - a * tz, z + q * tz + a * ty - e * tx];
  }
  /* Lage aller Gelenke im Bild f (absolut im Datensatz), Zusatzknochen (Waffe, Sehne) ausgelassen */
  function welt(P, f) {
    let X = P.w.get(f); if (X) return X; X = [];
    for (let i = 0; i < P.n; i++) {
      const p = P.d.bones[i].p;
      if (p === -2) X[i] = null; else if (p < 0) X[i] = [P.H[f * 3], P.H[f * 3 + 1], P.H[f * 3 + 2]];
      else { const v = dreh(P, f, p, P.J[i][0] - P.J[p][0], P.J[i][1] - P.J[p][1], P.J[i][2] - P.J[p][2]); X[i] = [X[p][0] + v[0], X[p][1] + v[1], X[p][2] + v[2]]; }
    }
    P.w.set(f, X); return X;
  }
  const PUNKTE = ['Hips', 'Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'pf_ruecken', 'pf_kopf', 'pf_hl_huf', 'pf_hr_huf', 'pf_vl_huf', 'pf_vr_huf', 'el_becken', 'el_kopf', 'el_hl_fuss', 'el_hr_fuss', 'el_vl_fuss', 'el_vr_fuss'];
  const punkte = P => P.pk || (P.pk = PUNKTE.map(n => P.nm.indexOf(n)).filter(i => i >= 0));
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  /* größter Abstand der Hauptgelenke zweier Bilder in cm, dazu der Knochen */
  function abstand(P, f, h) { const A = welt(P, f), B = welt(P, h); let m = 0, k = -1; for (const i of punkte(P)) { const v = d3(A[i], B[i]); if (v > m) { m = v; k = i; } } return [m * 100, k]; }
  /* Überblendung der Matrizen in der Mitte: wie stark schrumpfen Gliedmaßen (Anteil der Sollänge, der fehlt) */
  function schrumpf(P, f, h) {
    const A = welt(P, f), B = welt(P, h); let m = 0;
    for (let i = 0; i < P.n; i++) { const p = P.d.bones[i].p; if (p < 0) continue; const L = Math.hypot(P.J[i][0] - P.J[p][0], P.J[i][1] - P.J[p][1], P.J[i][2] - P.J[p][2]); if (L < .12) continue;
      const v = [0, 1, 2].map(q => (A[i][q] + B[i][q] - A[p][q] - B[p][q]) / 2); m = Math.max(m, 1 - Math.hypot(...v) / L); }
    return m * 100;
  }
  /* Phase je Gang: linker Fuß am weitesten vorn (wie gangPhase im Schlachtkern) */
  function phasen(P) {
    if (P.ph) return P.ph; const r = P.ph = {}, k = ['LeftFoot', 'pf_hl_huf', 'el_hl_fuss'].map(n => P.nm.indexOf(n)).find(i => i >= 0); if (k === undefined) return r;
    for (const c of P.d.clips) { if (!c.speed || c.n === 'klettern') continue; let a = 0, e = 0; for (let f = 0; f < c.len; f++) { const y = welt(P, c.row + f)[k][1] - welt(P, c.row + f)[0][1]; a -= y * Math.cos(f / c.len * 2 * Math.PI); e -= y * Math.sin(f / c.len * 2 * Math.PI); } r[c.n] = (Math.atan2(e, a) / 2 / Math.PI + 1) % 1; }
    return r;
  }
  /* Startbilder des Zielclips beim Wechsel von Bild f (im Clip a) nach Clip b: Gänge phasengleich, Schleifen zufällig (hier 8 gleichverteilt), sonst Bild 0 */
  function starts(P, a, fa, b) {
    const ph = phasen(P);
    if (ph[a.n] !== undefined && ph[b.n] !== undefined && a.loop) { const p = fa / a.len - ph[a.n] + ph[b.n]; return [Math.floor((p - Math.floor(p)) * b.len) % b.len]; }
    if (b.loop) return Array.from({ length: 8 }, (_, i) => Math.floor(i * b.len / 8));
    return [0];
  }
  /* wie jubelTief im Schlachtkern: aus dem Jubel wird nur gewechselt, wenn die Hände fast unten sind */
  function tief(P, a) {
    if (!/^jubeln/.test(a.n) || a.loop || !P.cl.stehen) return null; const h = ['LeftHand', 'RightHand'].map(n => P.nm.indexOf(n)), z = welt(P, P.cl.stehen.row);
    const v = Array.from({ length: a.len }, (_, f) => Math.max(...h.map(k => d3(welt(P, a.row + f)[k], z[k])))), g = Math.min(...v) + .2; return v.map(x => x <= g);
  }
  /* Sprung beim Übergang: Mittel über alle Wechselzeitpunkte (Einmal-Clips: vom letzten Bild) */
  function uebergang(P, an, bn) {
    const a = P.cl[an], b = P.cl[bn]; if (!a || !b) return null; const T = tief(P, a), von = a.loop ? Array.from({ length: a.len }, (_, i) => i) : [T ? T.lastIndexOf(true) : a.len - 1];   // Jubel: Spiel spielt rückwärts bis hierher
    let s = 0, n = 0, max = 0, sch = 0, knochen = -1;
    for (const f of von) for (const q of starts(P, a, f, b)) { const [v, k] = abstand(P, a.row + f, b.row + q); s += v; n++; if (v > max) { max = v; knochen = k; } sch = Math.max(sch, schrumpf(P, a.row + f, b.row + q)); }
    return { mittel: s / n, max, schrumpf: sch, knochen: P.nm[knochen] };
  }
  /* Naht einer Schleife: Schritt vom letzten zum ersten Bild gegenüber dem größten üblichen Schritt im Clip (cm zu viel) */
  function naht(P, n) {
    const c = P.cl[n]; if (!c || !c.loop) return null; const v = []; for (let f = 0; f < c.len - 1; f++) v.push(abstand(P, c.row + f, c.row + f + 1)[0]);
    v.sort((a, b) => a - b); return Math.max(0, abstand(P, c.row + c.len - 1, c.row)[0] - (v[Math.floor(v.length * .9)] || 0));
  }
  function sohlen(P) {
    if (P.nm.includes('LeftFoot')) return ['Left', 'Right'].map(S => { const f = P.nm.indexOf(S + 'Foot'), t = P.nm.indexOf(S + 'ToeBase'), x = P.J[f][0]; return [[f, [x, .046, 0]], [f, [x, -.162, 0]], [t, [x, -.225, 0]]]; });
    const el = P.nm.includes('el_becken'); return ['hl', 'hr', 'vl', 'vr'].map(l => { const f = P.nm.indexOf((el ? 'el_' : 'pf_') + l + (el ? '_fuss' : '_huf')), [x, y] = P.J[f], q = el ? [.13, -.20] : l[0] === 'h' ? [.03, -.17] : [.02, -.145]; return q.map(o => [f, [x, y + o, 0]]); });
  }
  /* cm Rutschen je Stützphase beim Tempo v (m/s), Abspielrate rate, Körpergröße gr */
  function gleiten(P, n, v, rate, gr) {
    const c = P.cl[n], L = c.len; let sum = 0; const B = sohlen(P);
    for (const b of B) {
      const pt = []; for (let f = 0; f < L; f++) pt.push(b.map(([k, p]) => { const X = welt(P, c.row + f)[k], w = dreh(P, c.row + f, k, p[0] - P.J[k][0], p[1] - P.J[k][1], p[2] - P.J[k][2]); return [(X[0] + w[0]) * gr, (X[1] + w[1]) * gr, (X[2] + w[2]) * gr]; }));
      const tief = pt.map(q => Math.min(...q.map(p => p[2]))), lo = Math.min(...tief);
      for (let f = 0; f < L; f++) { const h = (f + 1) % L; if (tief[f] > lo + .012 || tief[h] > lo + .012) continue; let i = 0, m = 9; b.forEach((_, k) => { const s = pt[f][k][2] + pt[h][k][2]; if (s < m) { m = s; i = k; } }); sum += Math.hypot(pt[h][i][0] - pt[f][i][0], pt[h][i][1] - pt[f][i][1] - v / F / rate); }
    }
    return sum / B.length * 100;
  }
  /* Abspielrate wie im Spiel */
  const rate = (art, v, speed, gr) => art === 'pferd' || art === 'kamel' ? kl(.4, 1.75, v / (speed * gr)) : art === 'elefant' ? kl(.4, 1.8, v / (speed * gr)) : kl(.5, 1.9, v / (speed * gr));
  /* typisches Einheitentempo je Gang (m/s) */
  const TEMPO = { pferd: { schritt: 1.8, trab: 3.5, galopp: 7, galopp2: 7, ansturm: 8, ansturm2: 8 }, kamel: { schritt: 1.8, trab: 3.5, galopp: 7, galopp2: 7, ansturm: 8, ansturm2: 8 }, elefant: { gehen: 1.6, ansturm: 5, panik: 5 },
    fuss: { schieben: 1.2, gehen: 1.35, gehen_b: 1.35, vorgehen: 1.35, hinken: .9, laufen: 3.8, laufen_b: 3.8, sturm: 3.6, sturm_b: 3.6, fliehen: 3.8, fliehen2: 3.8 } };
  const tempo = (art, n, c) => (TEMPO[art] || TEMPO.fuss)[n] || c.speed;
  const gleitenMittel = (P, art, n, v) => GR.reduce((s, q) => s + gleiten(P, n, v, rate(art, v, P.cl[n].speed, q), q), 0) / GR.length;
  /* Übergänge, die das Spiel wirklich macht (setClip im Schlachtkern) */
  const ST = ['sterben_vorn', 'sterben_hinten', 'sterben_knie', 'sterben_wurf', 'sterben_dreh', 'sterben_langsam', 'sterben_seite', 'sterben_bauch', 'sterben_starr'];
  const SCHLAG = ['schlag_a', 'schlag_b', 'schlag_c', 'stoss_speer', 'ueberkopf', 'tiefstich', 'niederstoss', 'schild_stoss'];
  function paare(P, art) {
    const L = [], da = n => P.cl[n], zu = (a, b) => { if (da(a) && da(b)) L.push([a, b]); }, beide = (a, b) => { zu(a, b); zu(b, a); };
    if (art === 'pferd' || art === 'kamel' || art === 'elefant') {
      const G = art === 'elefant' ? ['stehen', 'gehen', 'ansturm'] : ['stehen', 'schritt', 'trab', 'galopp', 'ansturm']; for (let i = 0; i < G.length - 1; i++) beide(G[i], G[i + 1]);
      for (const n of ['treffer', 'steigen', 'sterben', 'sterben2']) zu('stehen', n); zu('ansturm', 'sterben'); zu('treffer', 'stehen'); zu('steigen', 'stehen'); zu('stehen', 'scharren'); zu('scharren', 'stehen'); return L;
    }
    if (da('reiten')) {   // Reiterpakete: Sitzclips
      beide('reiten', 'lanze_gesenkt'); for (const n of ['stoss_reiter', 'stoss_reiter2', 'schlag_reiter', 'schlag_reiter2', 'treffer_reiter', 'wurf_reiter', 'bogen_reiter', 'reiten_umsehen']) beide('reiten', n); zu('lanze_gesenkt', 'stoss_reiter'); for (const n of ST) zu('reiten', n); return L;
    }
    beide('stehen', 'gehen'); beide('gehen', 'laufen'); beide('laufen', 'sturm'); beide('gehen', 'vorgehen'); zu('vorgehen', 'kampf_bereit'); zu('sturm', 'kampf_bereit'); zu('kampf_bereit', 'vorgehen'); zu('laufen', 'fliehen'); zu('kampf_bereit', 'fliehen');
    beide('stehen', 'stehen_bereit'); beide('stehen_bereit', 'kampf_bereit'); beide('kampf_bereit', 'schild_hoch'); beide('kampf_bereit', 'draengen');
    for (const n of ['ruhe_bein', 'ruhe_ab', 'ruhe_stuetz', 'ruhe_blick', 'jubeln', 'umsehen']) beide('stehen', n);
    for (const n of SCHLAG) beide('kampf_bereit', n); beide('sarissa_bereit', 'sarissa_stoss'); beide('sarissa_bereit', 'gehen_sarissa');
    for (const n of ['treffer', 'abwehr_schild', 'parade', 'ausweichen', 'stolpern']) beide('kampf_bereit', n); zu('schlag_a', 'treffer'); zu('laufen', 'treffer');
    for (const n of ['bogen', 'speerwurf', 'schleuder', 'laden']) beide('stehen_bereit', n);
    for (const n of ST) zu('kampf_bereit', n); zu('laufen', 'sterben_vorn');
    return L;
  }
  /* alle Fälle eines Pakets. Schwelle: ab hier fällt es im Spiel auf (Wert/Schwelle = Gewicht für die Rangliste) */
  const SCHWELLE = { gleiten: 8, naht: 6, sprung: 60, schrumpf: 35 };
  function alle(P, art) {
    const R = [], add = (art_, fall, mass, wert, zusatz) => R.push({ art: art_, fall, mass, wert, note: wert / SCHWELLE[mass], zusatz: zusatz || '' });
    const reiter = !!P.cl.reiten;   // Reiterpakete sitzen: ihre Fußgänge zeigt das Spiel nie (RIT im Schlachtkern)
    for (const c of P.d.clips) {
      if (reiter && !/^(reiten|lanze_gesenkt)/.test(c.n)) continue;
      if (c.speed && c.n !== 'klettern' && !c.n.startsWith('testudo') && !/^panik/.test(c.n)) { const v = tempo(art, c.n, c); add(art, c.n, 'gleiten', gleitenMittel(P, art, c.n, v), v.toFixed(1) + ' m/s'); }
      if (c.loop) add(art, c.n, 'naht', naht(P, c.n));
    }
    for (const [a, b] of paare(P, art)) { const u = uebergang(P, a, b); if (!/^sterben/.test(b)) add(art, a + ' > ' + b, 'sprung', u.mittel, 'max ' + u.max.toFixed(0) + ' cm ' + u.knochen); add(art, a + ' > ' + b, 'schrumpf', u.schrumpf); }
    return R;
  }
  const api = { paket, welt, abstand, schrumpf, phasen, starts, uebergang, naht, gleiten, gleitenMittel, rate, tempo, paare, alle, SCHWELLE, BLEND };
  if (typeof module !== 'undefined') module.exports = api; else g.ANIMMESS = api;
})(typeof window !== 'undefined' ? window : this);
