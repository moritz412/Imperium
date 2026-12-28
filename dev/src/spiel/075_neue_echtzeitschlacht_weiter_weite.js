const OFFUI={run:false,stop:false};
function offSize(set){return OFF_MAN.filter(([p])=>set==='alles'||!/^(audio|proto\/ton)\//.test(p)).reduce((a,[,s])=>a+s,0);}
function offMB(b){return(b/1048576).toFixed(b<1048576*10?1:0).replace('.',',')+' MB';}
function offStat(){const m=OFF.meta();if(!m||!m.files)return null;let n=0,b=0,stale=0;const M=new Map(OFF_MAN);for(const p in m.files){n++;b+=m.files[p];if(M.has(p)&&M.get(p)!==m.files[p])stale++;}
  const miss=OFF_MAN.filter(([p])=>(m.set==='alles'||!/^(audio|proto\/ton)\//.test(p))&&!m.files[p]).length;return{n,b,stale,miss,set:m.set,ver:m.ver,ts:m.ts};}
function offLine(){const s=offStat();if(!s)return'Noch nicht für unterwegs gespeichert.';return`Offline bereit · Stand ${s.ver||'?'} · ${offMB(s.b)} · ${s.n} Dateien${s.set==='alles'?'':' (ohne Musik und Stimmen)'}${s.stale||s.miss?` · ${s.stale+s.miss} Dateien neu oder geändert, bitte aktualisieren`:''}`;}
function offHtml(){const s=offStat(),A=offSize('alles'),K=offSize('klein');
  return`<h2>Für unterwegs speichern</h2><p class="sub">Spiel ohne Internet</p>
  <p class="note">Lädt alle Bilder, Karten, Modelle${''} und auf Wunsch Musik und Stimmen einmal auf dieses Gerät. Danach läuft das Spiel auch ohne Netz, <b>solange der Tab offen bleibt</b> (oder Safari die Seite selbst noch im Speicher hat). Am besten im WLAN, mit Strom. Spielstände liegen ohnehin auf dem Gerät.</p>
  <p id="offLine" class="note"><b>${esc(offLine())}</b></p>
  <div id="offProg" style="display:none;margin:8px 0"><div style="height:10px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden"><i id="offBar" style="display:block;height:100%;width:0;background:var(--bronze,#c9a86a)"></i></div><small id="offTxt" class="muted"></small></div>
  <div class="list">
    <button class="btn block primary" id="offAll">Alles speichern · ${offMB(A)}</button>
    <button class="btn block" id="offSmall">Ohne Musik und Stimmen · ${offMB(K)}</button>
    ${s?'<button class="btn block" id="offDel">Offline-Daten löschen</button>':''}
  </div>
  <p class="note muted">Abbrechen ist jederzeit möglich, ein neuer Start setzt fort. Nach einem Spiel-Update lädt „speichern“ nur geänderte Dateien nach.</p>`;}
function openOffline(){showModal(offHtml(),[{label:'Abbrechen',fn:()=>{OFFUI.stop=true;}},{label:'Schließen',cls:'primary'}]);offWire();}
function offWire(){const a=$('#offAll'),k=$('#offSmall'),d=$('#offDel');if(a)a.onclick=()=>offRun('alles');if(k)k.onclick=()=>offRun('klein');
  if(d)d.onclick=()=>{OFF.clear().then(()=>{OFF.setMeta(null);toast('Offline-Daten gelöscht.');const L=$('#offLine');if(L)L.innerHTML='<b>'+esc(offLine())+'</b>';d.remove();});};
  if(OFFUI.run){const p=$('#offProg');if(p)p.style.display='';}}
async function offRun(set){if(OFFUI.run){toast('Läuft schon.');return;}OFFUI.run=true;OFFUI.stop=false;
  const prog=$('#offProg'),bar=$('#offBar'),txt=$('#offTxt');if(prog)prog.style.display='';
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(e){}
  const m=Object.assign({files:{}},OFF.meta()||{});m.set=set==='alles'?'alles':(m.set||'klein');m.ver=OFF_VER;
  const L=OFF_MAN.filter(([p])=>set==='alles'||!/^(audio|proto\/ton)\//.test(p)),tot=L.reduce((a,[,s])=>a+s,0);let done=0,err=0,quota=false;
  const upd=(t)=>{const b=$('#offBar'),x=$('#offTxt');if(b)b.style.width=Math.min(100,done/tot*100).toFixed(1)+'%';if(x)x.textContent=t||`${offMB(done)} von ${offMB(tot)} · ${Math.round(done/tot*100)} %`;};
  for(const[p,sz]of L){if(OFFUI.stop)break;if(m.files[p]===sz){done+=sz;upd();continue;}
    try{const r=await OFF.nf(p,{cache:'reload'});if(!r.ok)throw new Error('HTTP '+r.status);const a=await r.arrayBuffer();await OFF.put(p,{a,t:r.headers.get('Content-Type')||'',s:sz});m.files[p]=sz;OFF.setMeta(m);}
    catch(e){err++;if(e&&/quota|QuotaExceeded|space/i.test(String(e.name||'')+String(e.message||''))){quota=true;break;}}
    done+=sz;upd();}
  OFF.setMeta(m);OFFUI.run=false;
  const msg=quota?'Der Speicher des Geräts ist voll (Safari-Grenze). Versuch „Ohne Musik und Stimmen“ oder gib Speicher frei.':OFFUI.stop?'Abgebrochen. Ein neuer Start setzt fort.':err?`Fertig, aber ${err} Dateien fehlen (Netz?). Einfach noch einmal starten.`:'Fertig: Das Spiel ist für unterwegs gespeichert.';
  upd(msg);toast(msg);const Ln=$('#offLine');if(Ln)Ln.innerHTML='<b>'+esc(offLine())+'</b>';try{offBadge();}catch(e){}}
function offBadge(){const b=$('#offBtn');if(!b)return;const s=offStat();b.textContent=s?(s.stale||s.miss?'Für unterwegs · aktualisieren':'Offline bereit ✓'):'Für unterwegs speichern';}
setTimeout(()=>{try{const b=$('#offBtn');if(b){b.onclick=openOffline;offBadge();}}catch(e){}},0);

// ---------- PWA (eigenständige Web-App): Service Worker, „Alles herunterladen“, Update-Hinweis ----------
// In der PWA ersetzt der Service Worker den Reisemodus OFF. Dateiliste = OFF_MAN (dieselbe Quelle wie beim Build).
const PWA={on:window.IMP_ENV==='pwa',reg:null,run:false,stop:false,CACHE:'imp-assets'};
async function pwaStat(){if(!('caches' in window))return null;let n=0,b=0;try{const c=await caches.open(PWA.CACHE);for(const[p,s]of OFF_MAN){if(await c.match(p,{ignoreSearch:true})){n++;b+=s;}}}catch(e){return null;}return{n,b,N:OFF_MAN.length,B:offSize('alles')};}
async function pwaLine(){const s=await pwaStat();if(!s)return'Speicher nicht verfügbar.';return s.n>=s.N?`Alles auf dem Gerät · ${offMB(s.b)} · ${s.n} Dateien`:`${s.n} von ${s.N} Dateien auf dem Gerät (${offMB(s.b)} von ${offMB(s.B)}). Fehlendes lädt das Spiel bei Bedarf aus dem Netz.`;}
async function pwaBadge(){const b=$('#offBtn');if(!b||!PWA.on)return;const s=await pwaStat();b.textContent=s&&s.n>=s.N?'Offline bereit ✓':'Alles herunterladen';}
function openPwaOffline(){showModal(`<h2>Alles herunterladen</h2><p class="sub">Spiel ohne Internet</p>
  <p class="note">Lädt Musik, Stimmen, Bilder, Karten und Modelle (${offMB(offSize('alles'))}) einmal auf dieses Gerät. Danach startet die App auch ohne Netz. Am besten im WLAN.</p>
  <p id="offLine" class="note"><b>Prüfe …</b></p>
  <div id="offProg" style="display:none;margin:8px 0"><div style="height:10px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden"><i id="offBar" style="display:block;height:100%;width:0;background:var(--bronze,#c9a86a)"></i></div><small id="offTxt" class="muted"></small></div>
  <div class="list"><button class="btn block primary" id="pwaAll">Alles herunterladen</button></div>
  <p class="note muted">Abbrechen ist jederzeit möglich, ein neuer Start setzt fort. Spielstände liegen auf dem Gerät; sichere sie ab und zu über „Exportieren“.</p>`,[{label:'Abbrechen',fn:()=>{PWA.stop=true;}},{label:'Schließen',cls:'primary'}]);
  pwaLine().then(l=>{const L=$('#offLine');if(L)L.innerHTML='<b>'+esc(l)+'</b>';});$('#pwaAll').onclick=()=>pwaRun();if(PWA.run){const p=$('#offProg');if(p)p.style.display='';}}
async function pwaRun(){if(PWA.run){toast('Läuft schon.');return;}PWA.run=true;PWA.stop=false;const prog=$('#offProg');if(prog)prog.style.display='';
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(e){}
  const tot=offSize('alles');let done=0,err=0,quota=false;
  const upd=t=>{const b=$('#offBar'),x=$('#offTxt');if(b)b.style.width=Math.min(100,done/tot*100).toFixed(1)+'%';if(x)x.textContent=t||`${offMB(done)} von ${offMB(tot)} · ${Math.round(done/tot*100)} %`;};
  let c=null;try{c=await caches.open(PWA.CACHE);}catch(e){}
  for(const[p,sz]of OFF_MAN){if(PWA.stop)break;
    try{if(!c)throw new Error('kein Cache');if(!(await c.match(p,{ignoreSearch:true}))){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);await c.put(p,r);}}
    catch(e){err++;if(e&&/quota|QuotaExceeded|space/i.test(String(e.name||'')+String(e.message||''))){quota=true;break;}}
    done+=sz;upd();}
  PWA.run=false;
  const msg=quota?'Der Speicher des Geräts ist voll. Gib Speicher frei und starte erneut.':PWA.stop?'Abgebrochen. Ein neuer Start setzt fort.':err?`Fertig, aber ${err} Dateien fehlen (Netz?). Einfach noch einmal starten.`:'Fertig: Alles ist auf dem Gerät. Das Spiel läuft jetzt auch offline.';
  upd(msg);toast(msg);pwaLine().then(l=>{const L=$('#offLine');if(L)L.innerHTML='<b>'+esc(l)+'</b>';});pwaBadge();return{err,quota};}
function pwaUpdateBar(w){if($('#pwaUpd'))return;const d=document.createElement('div');d.id='pwaUpd';
  d.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#1b150f;color:#f3e6c8;border:1px solid #c9a86a;border-radius:10px;padding:10px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.5);font:15px/1.3 "Alegreya Sans",system-ui,sans-serif;max-width:calc(100vw - 32px)';
  d.innerHTML='<span>Neue Version verfügbar – neu laden</span><button class="btn primary" id="pwaUpdGo">Neu laden</button><button class="btn" id="pwaUpdNo" aria-label="Später">✕</button>';document.body.appendChild(d);
  $('#pwaUpdGo').onclick=()=>{try{if(S)save(KEY_AUTO);}catch(e){}if(w){PWA.want=true;w.postMessage('skip');setTimeout(()=>location.reload(),4000);}else location.reload();};$('#pwaUpdNo').onclick=()=>d.remove();}
if(PWA.on){
  try{const b=$('#offBtn');if(b){b.onclick=openPwaOffline;b.textContent='Alles herunterladen';}pwaBadge();}catch(e){}
  try{const lb=$('#loadBtn small');if(lb)lb.textContent='Deine gespeicherten Spiele auf diesem Gerät';}catch(e){}
  openOffline=openPwaOffline;
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!PWA.want)return;reloading=true;location.reload();});
    navigator.serviceWorker.register('service-worker.js').then(reg=>{PWA.reg=reg;
      const watch=w=>{if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)pwaUpdateBar(w);});};
      if(reg.waiting&&navigator.serviceWorker.controller)pwaUpdateBar(reg.waiting);
      reg.addEventListener('updatefound',()=>watch(reg.installing));
      setInterval(()=>{try{reg.update();}catch(e){}},30*60*1000);
    }).catch(e=>console.warn('Service Worker',e));}
}

