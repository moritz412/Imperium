// Gemeinsames für kinomoment_t.js und kinomoment_bild.js: Schlacht laden, Bildschleife selbst takten, Angriffe befehlen
const PORT=process.env.PORT||'8772';
async function lade(p,q,gefecht,saat){
  await p.addInitScript(s=>{let a=s*7919+17;window._saat=()=>{a=s*7919+17;};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},saat||3);
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?${q}`,{timeout:240000});
  await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:300000});
  await p.evaluate(()=>{window._t=performance.now();window._cb=null;window.requestAnimationFrame=f=>{window._cb=f;return 1;};
    window.takt=ms=>{const f=window._cb;if(!f)return;window._cb=null;window._t=Math.max(window._t,performance.now())+ms;f(window._t);};});
  await p.waitForFunction(()=>!!window._cb,null,{timeout:120000});
  if(gefecht){await p.evaluate(g=>{_saat();SCHLACHT.gefecht(g);},gefecht);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>6,null,{timeout:240000});}
}
// eigene Truppen greifen an, der Gegner führt selbst
const angriffe=()=>{const S=SCHLACHT,U=S.units,w=u=>u.state!=='geflohen'&&u.state!=='aufgerieben'&&u.state!=='wartet';
  for(const u of U){if(u.side||!w(u)||u.state==='flieht'||u.engaged||u.art)continue;let z=null,d=1e9;for(const v of U){if(!v.side||!w(v)||v.state==='flieht')continue;const q=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(q<d){d=q;z=v;}}if(z)S.angriff(u.i,z.i);}};
module.exports={lade,angriffe,PORT};
