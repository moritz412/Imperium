// node kont_ausw.js <protokolle…> – Mittelwerte je Epoche und Variante aus kont_mess.js
const fs = require('fs'), R = process.argv.slice(2).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(l => l.startsWith('R ')).map(l => JSON.parse(l.slice(2))));
const G = {}; for (const r of R) (G[r.e + ' ' + r.v] = G[r.e + ' ' + r.v] || []).push(r);
const K = ['gold', 'netto', 'vers', 'mangel', 'nahrung', 'ordnung', 'unruhe', 'ue_reiche', 'ue_gold', 'ue_netto', 'ue_vers', 'ue_mangel', 'ue_ordnung', 'fuellung', 'einheiten', 'reiche', 'sammRunden', 'runden'];
console.log(['fall', 'n', ...K].join('\t'));
for (const k of Object.keys(G).sort()) { const L = G[k]; console.log([k, L.length, ...K.map(m => { const v = L.map(r => r[m]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100 : '-'; })].join('\t')); }
for (const r of R) if (r.fehl || (r.err || []).length) console.log('PROBLEM', r.e, r.v, r.s, r.fehl, r.err);
