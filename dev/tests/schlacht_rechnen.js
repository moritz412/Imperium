// Durchrechnen der Echtzeitschlacht ohne Bild (22.12.): viele Läufe je Fall, Kennzahlen gegen Sollwerte aus der Militärgeschichte.
// Aufruf: node -r ./cloud.js schlacht_rechnen.js [läufe=6] [port=8772] [fall,fall|alle]
// Ausgabe: Siege, Dauer bis zur Entscheidung, Gefallene Sieger/Verlierer, Anteil der Verlierer-Gefallenen vor der ersten Flucht, Knäuel (Anteil kämpfender Fußsoldaten mit Feind im Rücken), Abstand vom Platz (m).
const { chromium } = require('playwright');
const LAEUFE = +process.argv[2] || 6, PORT = process.argv[3] || 8772, NUR = process.argv[4] && process.argv[4] !== 'alle' ? process.argv[4].split(',') : null;
const E = (o, s, x, z, m) => Object.assign({ epoche: 0 }, o, { s, x, z }, m || {});
const ROM = { volk: 'rom', kultur: 'latein', rolle: 'sword' }, TRI = { volk: 'rom', kultur: 'latein', rolle: 'spear' }, EQ = { volk: 'rom', kultur: 'latein', rolle: 'cav' }, VEL = { volk: 'rom', kultur: 'latein', rolle: 'missile' };
const LIB = { volk: 'karthago', kultur: 'punisch', rolle: 'spear', variante: 'libyer' }, KEL = { volk: 'arverner', kultur: 'keltisch', rolle: 'sword', variante: 'langschw' }, PHA = { volk: 'makedonien', kultur: 'griechisch', rolle: 'spear', variante: 'phalanx' };
const g = (id, einheiten, gel) => ({ id, n: id, seiten: ['A', 'B'], text: '', einheiten, gel });
const X = [-39, -13, 13, 39];
const FAELLE = [
  g('spiegel_hastati', X.flatMap(x => [E(ROM, 0, x, -50), E(ROM, 1, x, 50)])),
  g('spiegel_libyer', X.flatMap(x => [E(LIB, 0, x, -50), E(LIB, 1, x, 50)])),
  g('hastati_kelten', X.flatMap(x => [E(ROM, 0, x, -50), E(KEL, 1, x, 50)])),
  g('hastati_phalanx', X.flatMap(x => [E(ROM, 0, x, -50), E(PHA, 1, x, 50)])),
  g('flanke', [E(ROM, 0, -13, -50), E(ROM, 0, 13, -50), E(ROM, 1, -13, 50), E(ROM, 1, 13, 50), E(ROM, 0, 60, 30, { f: 1 })]),   // eine Einheit mehr, greift aus der Seite an
  g('huegel', X.flatMap(x => [E(ROM, 0, x, -50), E(ROM, 1, x, 50)]), 'gel=rough&klima=mittelmeer&form=hoehenzug&vorteil=1&saat=7&acker=0&wald=0'),   // Seite 1 hält den Rücken
  g('reiter_ruecken', [E(ROM, 0, -13, -50), E(ROM, 0, 13, -50), E(EQ, 0, 70, 60), E(ROM, 1, -13, 50), E(ROM, 1, 13, 50)]),
  g('ueberzahl_ki', [-26, 0, 26, 52].map(x => E(ROM, 0, x, -50)).concat([-13, 13].map(x => E(TRI, 1, x, 50)))),   // vier gegen zwei: umfasst die KI?
  g('huegel_ki', X.flatMap(x => [E(ROM, 0, x, -50), E(ROM, 1, x, 50)]), 'gel=rough&klima=mittelmeer&form=hoehenzug&vorteil=1&saat=7&acker=0&wald=0'),   // beide KI, Seite 1 soll oben warten
  { id: 'karthago' }, { id: 'kreuzzug' },
].filter(f => !NUR || NUR.includes(f.id));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const erg = [], fehler = [];
  for (const f of FAELLE) {
    const p = await b.newPage({ viewport: { width: 320, height: 200 } });
    p.on('pageerror', e => fehler.push(String(e)));
    await p.goto(`http://localhost:${PORT}/dev/proto/${process.env.SEITE || 'schlacht_spiel.html'}?g=niedrig${f.gel ? '&' + f.gel : ''}`);
    await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { timeout: 240000 });
    await p.evaluate(f => SCHLACHT.gefecht(f), f.einheiten ? f : f.id);
    await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    const L = [];
    for (let l = 0; l < LAEUFE; l++) {
      L.push(await p.evaluate(async id => {
        SCHLACHT.neu(); const U = SCHLACHT.units; SCHLACHT.kiSeiten(true, id !== 'huegel'); U.forEach(u => { u.stance = 'angreifen'; if (id === 'huegel' && u.side === 1) u.stance = 'halten'; });
        const n0 = [0, 0]; U.forEach(u => n0[u.side] += u.np); SCHLACHT.start();
        let vor = null, t = 0, mix = 0, ab = 0, k = 0, erstK = -1;
        while (SCHLACHT.phase === 'schlacht' && SCHLACHT.schlachtZeit < 600) {
          SCHLACHT.rechne(1); const o = SCHLACHT.ordnung(); if (o.n > 12) { mix += o.mix; ab += o.ab; k++; if (erstK < 0) erstK = SCHLACHT.schlachtZeit; }
          if (!vor && U.some(u => u.state === 'flieht')) { const s = U.find(u => u.state === 'flieht'); vor = { s: s.side, g: SCHLACHT.gefallen.slice(), t: SCHLACHT.schlachtZeit }; }
        }
        return { du: (SCHLACHT.zaehler.duelle||0), br: (SCHLACHT.zaehler.durchbruch||0), n0, g: SCHLACHT.gefallen.slice(), e: SCHLACHT.ergebnis, t: SCHLACHT.schlachtZeit, vor, mix: k ? mix / k : 0, ab: k ? ab / k : 0, erstK };
      }, f.id));
    }
    const s0 = L.filter(x => x.e === 'sieg').length, mw = h => { const v = L.map(h).filter(x => x != null && isFinite(x)); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : NaN; }, pc = v => (100 * v).toFixed(0) + '%';
    const S = x => x.e === 'sieg' ? 0 : 1;
    console.log(f.id.padEnd(16), `Siege A/B ${s0}/${L.length - s0}`.padEnd(16), `Dauer ${mw(x => x.t).toFixed(0)} s, Kampf bis 1. Flucht ${mw(x => x.vor ? x.vor.t - x.erstK : NaN).toFixed(0)} s`, `| Gefallene Sieger ${pc(mw(x => x.g[S(x)] / x.n0[S(x)]))} Verlierer ${pc(mw(x => x.g[1 - S(x)] / x.n0[1 - S(x)]))}, bis 1. Flucht je Seite ${pc(mw(x => x.vor ? (x.vor.g[0] + x.vor.g[1]) / (x.n0[0] + x.n0[1]) : NaN))}`, `| Knäuel ${pc(mw(x => x.mix))} Platzabstand ${mw(x => x.ab).toFixed(1)} m | Duelle ${mw(x => x.du).toFixed(0)} Durchbrüche ${mw(x => x.br).toFixed(1)}`);
    await p.close();
  }
  console.log('FEHLER', fehler.length ? fehler.slice(0, 4).join(' | ') : 'keine'); await b.close();
})();
