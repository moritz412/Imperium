const { chromium } = require('playwright'); const S = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1194, height: 834 } }); const f = [];
  p.on('pageerror', e => f.push(String(e.stack || e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') f.push(m.text().slice(0, 200)); });
  await p.goto(`http://localhost:8772/dev/proto/${S}?g=mittel`);
  await p.waitForFunction(() => window.SCHLACHT && SCHLACHT.phase === 'aufstellung', null, { timeout: 120000 });
  await p.evaluate(() => { SCHLACHT.start(); SCHLACHT.tempo(3); SCHLACHT.units.forEach((u, i) => { if (u.side === 0) SCHLACHT.angriff(i, i === 0 ? 4 : i === 1 ? 5 : 6); }); });
  const t0 = Date.now(); let k = 0;
  while (k < 25 && Date.now() - t0 < 1500000) { await p.waitForTimeout(45000);
    const r = await p.evaluate(() => ({ k: SCHLACHT.zaehler.kills, t: SCHLACHT.zaehler.treffer, ph: SCHLACHT.phase, hud: (document.body.innerText.match(/\d+:\d\d/) || [''])[0] })); k = r.k;
    console.log(S, Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(r), JSON.stringify(f.slice(0, 3))); }
  await b.close();
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 500)); process.exit(1); });
