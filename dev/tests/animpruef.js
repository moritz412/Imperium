// Prüfstand der Figurenbewegungen ohne Browser:  node animpruef.js [ordner mit b2_*.json | git-Stand] [--alles]
// Geht alle Bewegungen und die Übergänge des Spiels durch und nennt die zehn schlechtesten Fälle. Masse: Fußgleiten (cm je Schritt), Naht einer
// Schleife (cm Zusatzsprung), Sprung beim Übergang (cm, größter Gelenkabstand, Mittel über alle Zeitpunkte), Schrumpfen der Glieder mitten in der
// Überblendung (%). Rang = Wert / Schwelle (ab 1,0 fällt es auf). Rein rechnerisch, ersetzt das Ansehen in dev/proto/animpruef.html nicht.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const M = require('../proto/animmess.js');
const Q = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '../proto/figuren');
const b64 = s => { const x = Buffer.from(s, 'base64'); return x.buffer.slice(x.byteOffset, x.byteOffset + x.length); };
const namen = fs.readdirSync(path.join(__dirname, '../proto/figuren')).filter(f => /^b2_.*\.json$/.test(f));
const lies = f => JSON.parse(fs.existsSync(Q) ? fs.readFileSync(path.join(Q, f)) : execFileSync('git', ['show', Q + ':dev/proto/figuren/' + f], { cwd: __dirname, maxBuffer: 1 << 26 }));
let R = [];
for (const f of namen) { const art = f.slice(3, -5); R = R.concat(M.alle(M.paket(lies(f), b64), art)); }
// gleiche Bewegung in mehreren Kampfarten nur einmal zeigen (schlechteste), Zahl der betroffenen Arten dazu
const G = new Map(); for (const r of R) { const k = r.mass + '|' + r.fall, g = G.get(k); if (!g) G.set(k, Object.assign({ n: 0 }, r)); else if (r.note > g.note) Object.assign(g, r, { n: g.n }); if (r.note >= 1) G.get(k).n++; }
const T = [...G.values()].sort((a, b) => b.note - a.note), z = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
const EINH = { gleiten: 'cm/Schritt', naht: 'cm', sprung: 'cm', schrumpf: '%' };
console.log(namen.length + ' Pakete, ' + R.length + ' Messungen. Schwellen: ' + Object.entries(M.SCHWELLE).map(([k, v]) => k + ' ' + v + ' ' + EINH[k]).join(', '));
const tab = L => { console.log('Rang  Maß       Kampfart    Fall                                Wert        Arten über Schwelle  Zusatz'); L.forEach((r, i) => console.log(String(i + 1).padEnd(6) + r.mass.padEnd(10) + r.art.padEnd(12) + r.fall.padEnd(36) + (z(r.wert) + ' ' + EINH[r.mass]).padEnd(20) + String(r.n).padEnd(13) + r.zusatz)); };
console.log('\nDie zehn schlechtesten Fälle'); tab(T.slice(0, 10));
for (const m of Object.keys(EINH)) { console.log('\nSchlechteste je Maß: ' + m); tab(T.filter(r => r.mass === m).slice(0, process.argv.includes('--alles') ? 40 : 4)); }
