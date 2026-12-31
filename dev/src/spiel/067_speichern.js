/* ===================== SPEICHERN ===================== */
const KEY_AUTO='imperium.auto.v1',KEY_MAN='imperium.manual.v1',KEY_BATTLE='imperium.battle.v1',KEY_BMETA='imperium.battle.meta',KEYS_B=[KEY_BATTLE,'imperium.battle2.v1','imperium.battle3.v1'];
/* Gepackte Spielstände (v437): Ein Stand hat 1,2–1,6 Mio. Zeichen. Safari gibt einer Seite nur rund 5 MB (je Zeichen 2 Byte), schon der zweite Stand passte dort womöglich nicht mehr.
   Kleiner, schneller Packer nach dem LZ4-Prinzip, 15 Bit je Zeichen. Ungepackte alte Stände werden weiter gelesen. */
const PACKZ='\u0001P1';
function packe(str){const b=new TextEncoder().encode(str),n=b.length,H=new Int32Array(65536).fill(-1),o=new Uint8Array(n+(n>>7)+64);let w=0,i=0,lit=0;
  const lang=v=>{while(v>=255){o[w++]=255;v-=255;}o[w++]=v;},folge=(l0,l1,d,m)=>{const l=l1-l0,mm=m-4;o[w++]=(Math.min(l,15)<<4)|(d?Math.min(mm,15):0);if(l>=15)lang(l-15);o.set(b.subarray(l0,l1),w);w+=l;if(d){o[w++]=d&255;o[w++]=d>>8;if(mm>=15)lang(mm-15);}};
  while(i<n-4){const h=Math.imul(b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24,2654435761)>>>16,k=H[h];H[h]=i;if(k>=0&&i-k<65536&&b[k]===b[i]&&b[k+1]===b[i+1]&&b[k+2]===b[i+2]&&b[k+3]===b[i+3]){let m=4;while(i+m<n&&b[k+m]===b[i+m])m++;folge(lit,i,i-k,m);const e=i+m;for(let q=i+2;q<Math.min(e,n-4);q+=3)H[Math.imul(b[q]|b[q+1]<<8|b[q+2]<<16|b[q+3]<<24,2654435761)>>>16]=q;i=e;lit=i;}else i++;}
  folge(lit,n,0,4);let s=PACKZ+n+'|'+w+'|',a=0,z=0;const T=new Uint16Array(8192);let c=0;const raus=v=>{T[c++]=v+256;if(c===8192){s+=String.fromCharCode.apply(null,T);c=0;}};for(let q=0;q<w;q++){a|=o[q]<<z;z+=8;if(z>=15){raus(a&32767);a>>>=15;z-=15;}}if(z)raus(a&32767);return s+String.fromCharCode.apply(null,T.subarray(0,c));}
function entpacke(s){if(!s.startsWith(PACKZ))return s;const p1=s.indexOf('|'),p2=s.indexOf('|',p1+1),n=+s.slice(PACKZ.length,p1),w=+s.slice(p1+1,p2),o=new Uint8Array(w),b=new Uint8Array(n);let a=0,z=0,k=0;for(let q=p2+1;q<s.length;q++){a|=(s.charCodeAt(q)-256)<<z;z+=15;while(z>=8&&k<w){o[k++]=a&255;a>>>=8;z-=8;}}
  let i=0,j=0;while(i<w){const t=o[i++];let l=t>>4,v;if(l===15)do{v=o[i++];l+=v;}while(v===255);b.set(o.subarray(i,i+l),j);i+=l;j+=l;if(i>=w)break;const d=o[i]|o[i+1]<<8;i+=2;let m=t&15;if(m===15)do{v=o[i++];m+=v;}while(v===255);m+=4;for(let q=0;q<m;q++,j++)b[j]=b[j-d];}
  if(j!==n)throw new Error('Spielstand beschädigt');return new TextDecoder().decode(b);}
function sichere(k,s){let t;try{t=packe(s);if(entpacke(t)!==s)t=s;}catch(e){t=s;}return setzen(k,t);}
function setzen(k,t){for(let n=KEYS_B.length;;){try{localStorage.setItem(k,t);return true;}catch(e){do n--;while(n>=0&&(KEYS_B[n]===k||!localStorage.getItem(KEYS_B[n])));if(n<0)return false;localStorage.removeItem(KEYS_B[n]);}}}   // Speicher voll: die ältesten Schlachtstände weichen zuerst
function save(k){if(S&&S.mp&&S.mp.gid&&k===KEY_AUTO)return true;try{const ok=sichere(k,JSON.stringify(S));if(ok&&k===KEY_AUTO)localStorage.setItem('imperium.auto.t',Date.now());return ok;}catch(e){return false;}}
/* Vor jeder selbst geschlagenen Schlacht ein eigener Stand, getrennt vom Rundenstand; die letzten drei bleiben (Moritz 29.12.) */
const schlachtMeta=()=>{try{const L=JSON.parse(localStorage.getItem(KEY_BMETA)||'[]');return Array.isArray(L)?L:[];}catch(e){return[];}};
function schlachtSichern(ti){if(!S||S.mp)return false;try{const M=schlachtMeta(),n=KEYS_B.length;for(let i=n-1;i>0;i--){const t=localStorage.getItem(KEYS_B[i-1]);if(t){localStorage.removeItem(KEYS_B[i]);setzen(KEYS_B[i],t);}}
    const ok=save(KEY_BATTLE);M.unshift({ort:PROV_DEF[ti]?PROV_DEF[ti].city||PROV_DEF[ti].name:'',t:Date.now()});localStorage.setItem(KEY_BMETA,JSON.stringify(M.slice(0,n)));return ok;}catch(e){return false;}}
function schlachtStaende(){const M=schlachtMeta(),L=[];KEYS_B.forEach((k,i)=>{const s=readSave(k);if(s)L.push({s,ort:M[i]&&M[i].ort||'',t:M[i]&&M[i].t||0});});return L;}
function readSave(k){try{const t=localStorage.getItem(k);return t?parseSave(t):null;}catch(e){return null;}}
function parseSave(t){try{const s=typeof t==='string'?JSON.parse(entpacke(t)):t;if(!s||s.v!==2||!Array.isArray(s.prov)||s.prov.length>PROV_DEF.length||!Array.isArray(s.armies)||!FACTIONS[s.player])return null;return migrate(s);}catch(e){return null;}}
const NEW_SLOTS=['araber','aksum','ghana','seldsch','azteken','inka','mogul','vijaya','usa','marathen','swahili','zimbabwe','buganda','maya','tarasken','muisca','mapuche','haudeno','komantschen'];
function catchUpSpawns(){
  for(let e=1;e<=ep();e++)for(const sp of EPOCHS[e].spawns||[]){
    if(!NEW_SLOTS.includes(sp.slot))continue;const F=S.fac[sp.slot];if(!F||F.born)continue;
    const ps=sp.provs.map(id=>PI[id]).filter(i=>i!=null&&S.prov[i].owner==='frei'&&S.prov[i].act!==false);if(!ps.length)continue;
    Object.assign(F,{gold:350*EPOCH_COST[ep()],alive:true,born:true,people:SLOT_PEOPLE[sp.slot],res:null,saved:{},taxRate:'normal'});
    grantOldTechs(F,ep());
    applyPeople(sp.slot);
    ps.forEach((pi,k)=>{const P=S.prov[pi];P[OWN()]=sp.slot;P.unrest=0;P.b.barracks=Math.max(1,P.b.barracks||0);if(k===0)P.b.temple=1;createArmy(sp.slot,pi,k===0?sp.army:sp.army.slice(0,3),1);});
  }
}
// v181 Ladeschirm bis die sichtbare Welt bereit ist (Moritz: älteres iPad ruckelt anfangs): Pakete der sichtbaren Welt abwarten
// (Baukasten, Dioramen, Modellpakete inkl. Figuren/obj_b/Pflanzen – die Bildschleife fordert sie hinter dem Schirm an), dann Shader vorkompilieren. Obergrenze 20 s.
let GATE=null,GATE_E=null;
function gatePending(){let n=0,st='Karte';const e=S?ep():0;if(KIT_ON&&!KIT[e]&&!(KIT_FAIL[e]>=2)){n++;st='Städte';}
  for(const k in KIT_LOADING)if(KIT_LOADING[k]){n++;st='Städte';}for(const k in DIO.st)if(DIO.st[k]===1){n++;st='Städte';}
  for(const k in MDL_ST)if(MDL_ST[k]===1){n++;if(st==='Karte')st=k[0]==='f'?'Figuren':k.startsWith('veg')?'Landschaft':'Objekte';}return[n,st];}
function mapGate(soft){if(GATE||typeof document==='undefined')return;const L=$('#loading');if(!L)return;const t0=performance.now(),CAPMS=soft?12000:20000;
  const B=L.querySelector('.ldbar'),I=B&&B.querySelector('i'),T=L.querySelector('.ldbox b');let shown=false,mx=1,quiet=0;
  const show=()=>{if(shown)return;shown=true;L.dataset.gate='1';if(T)T.textContent='Die Karte wird vorbereitet …';if(B)B.classList.add('det');L.hidden=false;};
  const set=(p,st)=>{if(I)I.style.width=Math.round(5+90*p)+'%';L.style.setProperty('--ld',(.06+.94*p).toFixed(3));if(p>=1)L.dataset.voll='1';else delete L.dataset.voll;if(T)T.textContent='Die Karte wird vorbereitet … · '+st;};
  GATE={t0};if(!soft)show();
  const step=()=>{if(!GATE)return;const dt=performance.now()-t0,[n,st]=gatePending();mx=Math.max(mx,n+1);needRender=Math.max(needRender||0,2);
    if(n>0&&soft&&dt>150)show();quiet=n?0:quiet+150;if(shown)set(1-n/mx,n?st:'Bereit');
    if((quiet>=600&&(dt>=(soft?0:700)))||dt>CAPMS){
      const fin=()=>{try{if(shown){set(1,'Bereit');renderer.compile(scene,camera);}}catch(e){console.warn('Vorkompilieren',e);}
        setTimeout(()=>{if(shown){L.hidden=true;delete L.dataset.gate;if(B)B.classList.remove('det');if(I)I.style.width='';}window.__gateMs=Math.round(performance.now()-t0);GATE=null;needRender=Math.max(needRender||0,3);},shown?120:0);};
      if(shown)requestAnimationFrame(()=>requestAnimationFrame(fin));else fin();return;}
    setTimeout(step,150);};
  setTimeout(step,150);}
function loadGame(s,noMp){try{if(KIT_ON&&s&&s.epoch!=null)loadKit(s.epoch);}catch(e){}try{const sw=!$('#start').hidden||GATE_E!==(s&&s.epoch);GATE_E=s&&s.epoch;if(sw&&s)mapGate(false);}catch(e){}try{if(s&&s.scen&&s.scen.id)NARR.pre(s.scen.id);}catch(e){}pkPreload();try{const Z=s&&s.scen;if(Z&&Z.res==='win'&&Z.rank&&Z.id){const W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};if(!W[Z.id]||WRANK.indexOf(Z.rank)>WRANK.indexOf(W[Z.id])){W[Z.id]=Z.rank;localStorage.setItem('imperium.scenWins',JSON.stringify(W));setTimeout(()=>{try{winsSync();}catch(e){}},500);}}}catch(e){}
  S=s;try{wikMigrate();}catch(e){console.warn('Wikinger-Umrechnung',e);}try{contsApply();}catch(e){COFF=null;}try{applyUiTheme();}catch(e){}try{houseFix();spaetantikHeilen();mittelalterHeilen();}catch(e){console.warn('Häuser',e);}mpUncover();if(!noMp)MPWAIT=null;UI.sel=null;UI.army=null;UI.mode='idle';closeModal();catchUpSpawns();
  refreshAdj();for(const f of PLAYABLE)applyPeople(f);applyEpochLook();
  $('#start').hidden=true;$('#top').hidden=false;$('#sheet').hidden=false;
  refreshOwnership();refresh();
  {const cp=capitalOf(S.player),pi=cp!=null?cp:(provsOf(S.player)[0]??0);setTheater(PCENTER[pi].th);focusProv(pi,13);setTimeout(()=>{try{if(S&&!BATTLE&&!CITYV)focusProv(pi,13);}catch(e){}},600);}
  if(S.over&&!S.mp)showDefeat();
  if(S.mp&&!noMp)mpResume();
}
// ---------- Cloud-Speicher: Spielstände pro Person über claude.ai, geräteübergreifend ----------
const CLOUD={uid:null};
CLOUD.ready=(async()=>{try{if(window.IMP_ENV==='pwa')return null;if(typeof window==='undefined'||!window.claude||!window.claude.use)return null;const user=await window.claude.use('user'),db=await window.claude.use('db');if(!user||!db)return null;CLOUD.user=user;CLOUD.uid=await user.id();return CLOUD.uid?db:null;}catch(e){return null;}})();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);};
async function packSave(o){const s=JSON.stringify(o);if(typeof CompressionStream!=='undefined'){try{const st=new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));return{z:1,d:b64(new Uint8Array(await new Response(st).arrayBuffer()))};}catch(e){}}return{z:0,d:s};}
async function unpackSave(z,d){if(!z)return d;const bin=atob(d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}
let cloudBusy=null;
async function cloudSave(k){if(!S)return false;const db=await CLOUD.ready;if(!db)return false;if(cloudBusy)await cloudBusy.catch(()=>{});
  cloudBusy=(async()=>{const{z,d}=await packSave(S),N=180000,n=Math.max(1,Math.ceil(d.length/N)),col=db.collection('data/users/'+CLOUD.uid);
    for(let i=0;i<n;i++)await col.doc(`${k}_${i}`).set({d:d.slice(i*N,(i+1)*N)});
    await col.doc(k).set({z,n,turn:S.turn,year:S.year,player:S.player,over:!!S.over,t:Date.now()});return true;})();
  try{return await cloudBusy;}catch(e){console.warn('Cloud-Speichern',e);return false;}finally{cloudBusy=null;}}
async function cloudMeta(k){const db=await CLOUD.ready;if(!db)return null;try{const m=await db.collection('data/users/'+CLOUD.uid).doc(k).get();return m.exists?m.data():null;}catch(e){return null;}}
async function cloudLoad(k){const db=await CLOUD.ready;if(!db)return null;try{const col=db.collection('data/users/'+CLOUD.uid),m=await col.doc(k).get();if(!m.exists)return null;const M=m.data();let d='';
  for(let i=0;i<M.n;i++){const c=await col.doc(`${k}_${i}`).get();if(!c.exists)return null;d+=c.data().d;}return parseSave(await unpackSave(M.z,d));}catch(e){console.warn('Cloud-Laden',e);return null;}}
const cloudInfo=m=>`Runde ${m.turn} · ${fmtYear(m.year)} · ${FACTIONS[m.player]?FACTIONS[m.player].name:''}`;
function saveInfo(s){return`Runde ${s.turn} · ${fmtYear(s.year)} · ${FACTIONS[s.player].name}`;}
// ---------- Mehrere Spielstände (lokal komprimiert, zusätzlich in der Cloud) ----------
const SLOT_IDX='imperium.slots.v1',SLOT_MAX=12;
function slotList(){try{const L=JSON.parse(localStorage.getItem(SLOT_IDX)||'[]');return Array.isArray(L)?L:[];}catch(e){return[];}}
function slotListSet(L){try{localStorage.setItem(SLOT_IDX,JSON.stringify(L));return true;}catch(e){return false;}}
async function slotWrite(id,name){if(!S)return{ok:false};const meta={id,name:String(name||'').slice(0,40)||saveInfo(S),turn:S.turn,year:S.year,player:S.player,scen:S.scen?S.scen.id:null,t:Date.now(),...slotLook(S)};
  let ok=false;try{const{z,d}=await packSave(S);ok=setzen('imperium.slot.'+id,JSON.stringify({z,d}));}catch(e){console.warn('Spielstand',e);}
  if(ok){const L=slotList().filter(x=>x.id!==id);L.unshift(meta);slotListSet(L);}
  let cloud=false;try{cloud=await cloudSave('s'+id);if(cloud){const db=await CLOUD.ready;const col=db.collection('data/users/'+CLOUD.uid);const ix=await col.doc('slotidx').get();let CL=ix.exists?(ix.data().L||[]):[];CL=CL.filter(x=>x.id!==id);CL.unshift(meta);await col.doc('slotidx').set({L:CL.slice(0,SLOT_MAX*2)});}}catch(e){}
  return{ok,cloud};}
async function slotRead(id){try{const t=localStorage.getItem('imperium.slot.'+id);if(!t)return null;const o=JSON.parse(t);return parseSave(await unpackSave(o.z,o.d));}catch(e){return null;}}
function slotDel(id){try{localStorage.removeItem('imperium.slot.'+id);}catch(e){}slotListSet(slotList().filter(x=>x.id!==id));
  CLOUD.ready.then(async db=>{if(!db)return;try{const col=db.collection('data/users/'+CLOUD.uid),ix=await col.doc('slotidx').get();if(ix.exists)await col.doc('slotidx').set({L:(ix.data().L||[]).filter(x=>x.id!==id)});}catch(e){}});}
const slotWhen=t=>{try{return new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}catch(e){return'';}};
// Spielstand-Karten: Epochenbild, Wappen, Herrscher, Runde und Jahr
function slotLook(s){const o={ep:clamp(s&&s.epoch||0,0,4)};try{const D=s.fac[s.player].dyn,r=D&&D.ruler;if(r){o.rn=String(r.n||'').slice(0,30);o.rs=r.sex;o.rf=(r.face|0)%2;o.re=r.e==null?o.ep:clamp(r.e,0,4);}}catch(e){}return o;}
const svEp=m=>{if(m.ep!=null)return clamp(m.ep,0,4);let e=0;EPOCHS.forEach((E,i)=>{if((m.year||-9999)>=E.year)e=i;});return clamp(e,0,4);};
function svCard(m,o){const fa=FACTIONS[m.player],e=svEp(m),pk=m.rs==='m'&&PORTRAITS.has(`gp_e${m.re==null?e:m.re}_${m.rf|0}`)?`img/gp_e${m.re==null?e:m.re}_${m.rf|0}.webp`:null;
  const auto=!m.name||/^Runde \d+ · /.test(m.name)||(fa&&m.name===`${fa.name} · Runde ${m.turn}`),nm=o.title||(auto?(fa?fa.name:'Spielstand'):m.name),sc=m.scen&&SCEN[m.scen]?SCEN[m.scen].n:'';
  return`<div class="svc${o.cls?' '+o.cls:''}"><button class="svmain" ${o.attr}><span class="svpic" style="background-image:url('img/ep_${e}.webp')">${m.player&&fa?`<span class="crest" style="${cst(m.player)}"></span>`:''}</span>
    <span class="svtx"><b class="svn">${esc(nm)}</b><span class="svr">${pk?`<img src="${pk}" alt="">`:''}<span>${[m.rn?esc(m.rn):'',fa&&nm!==fa.name?esc(fa.name):'',sc?esc(sc):''].filter(Boolean).join(' · ')}</span></span>
    <span class="svm"><span class="svrd">Runde <b>${m.turn}</b></span><span class="svyr">${fmtYear(m.year)}</span>${m.t?`<small>${o.when||'gesichert'} ${slotWhen(m.t)}</small>`:''}</span></span>
    <span class="svgo">${o.act}</span></button>${o.del?`<button class="svdel sdel" data-sdel="${m.id}" aria-label="Löschen">✕</button>`:''}</div>`;}
const svMeta=s=>s?{turn:s.turn,year:s.year,player:s.player,scen:s.scen?s.scen.id:null,...slotLook(s)}:null;
function openSaveSlots(){if(!S)return;const L=slotList(),def=`${FACTIONS[S.player].name} · Runde ${S.turn}`,full=L.length>=SLOT_MAX;
  showModal(`<h2 class="svh">Spiel speichern</h2><header class="fban svban" style="background-image:url('img/load_2.webp')"><h3>Die Schreibstube</h3><p class="fcnt"><b>${L.length}</b> von ${SLOT_MAX} Plätzen belegt</p></header>
    <div class="svnew"><span class="svpic" style="background-image:url('img/ep_${ep()}.webp')"><span class="crest" style="${cst(S.player)}"></span></span><label class="svin"><small>Name im Buch</small><input id="slotName" maxlength="40" value="${esc(def)}" aria-label="Name des Spielstands"></label><button class="btn primary svbtn" id="slotNew"${full?' disabled':''}>Neu speichern</button></div>
    ${full?'<p class="note">Alle Plätze belegt: Tippe einen Spielstand an, um ihn zu überschreiben, oder lösche einen alten.</p>':''}
    ${L.length?`<div class="fsm"><h3>Über einen Spielstand schreiben</h3></div><div class="svgrid">${L.map(m=>svCard(m,{attr:`data-sover="${m.id}"`,del:true,act:'Überschreiben'})).join('')}</div>`:'<p class="note svnone">Noch keine Spielstände. Dein erster landet hier im Buch.</p>'}`,[]);
  $('#dialog').classList.add('wide','svw');
  const done=async(id,name)=>{closeModal();toast('Speichere …');const r=await slotWrite(id,name);toast(r.ok?(r.cloud?'Gespeichert, auch in der Cloud':'Gespeichert'):r.cloud?'In der Cloud gespeichert (Gerätespeicher voll)':'Speichern nicht möglich. Lösche alte Spielstände oder nutze Exportieren.');};
  $('#slotNew').onclick=()=>done(Date.now().toString(36),$('#slotName').value.trim()||def);
  document.querySelectorAll('[data-sover]').forEach(b=>b.onclick=()=>{const m=slotList().find(x=>x.id===b.dataset.sover);if(m)done(m.id,$('#slotName').value.trim()&&$('#slotName').value.trim()!==def?$('#slotName').value.trim():m.name);});
  document.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{if(b.dataset.ok){slotDel(b.dataset.sdel);openSaveSlots();}else{b.dataset.ok=1;b.textContent='Löschen?';b.classList.add('warn');}});}
function openLoad(fromStart){
  const slots=[['Manuell gespeichert',readSave(KEY_MAN)],['Automatisch (letzte Runde)',readSave(KEY_AUTO)]],BS=schlachtStaende();
  const SL=slotList(),au=slots[1][1],more=[0].filter(i=>slots[i][1]);
  const chron=au?svCard(svMeta(au),{attr:'data-slot="1"',cls:'svbig',title:'Chronik · letzte Runde',act:'Weiterspielen'}):'';
  showModal(`<h2 class="svh">Spielstand laden</h2>${chron||`<header class="fban svban" style="background-image:url('img/load_1.webp')"><h3>Der Kartentisch</h3></header>`}
    ${BS.length?`<div class="fsm"><h3>Vor der Schlacht</h3></div><div class="svgrid">${BS.map((b,i)=>svCard({...svMeta(b.s),t:b.t},{attr:`data-sbat="${i}"`,title:b.ort?`Vor ${b.ort}`:'Vor der Schlacht',act:'Laden'})).join('')}</div>`:''}
    ${SL.length?`<div class="fsm"><h3>Deine Spielstände</h3></div><div class="svgrid">${SL.map(m=>svCard(m,{attr:`data-sload="${m.id}"`,del:true,act:'Laden'})).join('')}</div>`:''}
    ${more.length?`<div class="fsm"><h3>Weitere Sicherungen</h3></div><div class="svgrid">${more.map(i=>svCard(svMeta(slots[i][1]),{attr:`data-slot="${i}"`,title:slots[i][0],act:'Laden',cls:'svsm'})).join('')}</div>`:''}
    ${!au&&!SL.length&&!more.length&&!BS.length?'<p class="note svnone">Noch kein Spielstand auf diesem Gerät. Beginne ein Spiel, die Chronik sichert jede Runde von selbst.</p>':''}
    ${window.IMP_ENV==='pwa'?'<p class="note">Spielstände liegen auf diesem Gerät. Für ein anderes Gerät: im Spielmenü „Exportieren“ und dort „Importieren“.</p>':'<div class="fsm"><h3>In der Cloud</h3></div><div class="svgrid" id="cloudList"><p class="note" style="margin:0">Wird geladen …</p></div>'}`,[]);
  $('#dialog').classList.add('wide','svw');
  document.querySelectorAll('[data-sbat]').forEach(b=>b.onclick=()=>{const x=BS[+b.dataset.sbat];if(x)loadGame(x.s);});
  document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const s=slots[+b.dataset.slot][1];if(s)loadGame(s);});
  document.querySelectorAll('[data-sload]').forEach(b=>b.onclick=async()=>{b.disabled=true;let s=await slotRead(b.dataset.sload);if(!s)s=await cloudLoad('s'+b.dataset.sload);if(s)loadGame(s);else{toast('Spielstand nicht lesbar.');b.disabled=false;}});
  document.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{if(b.dataset.ok){slotDel(b.dataset.sdel);openLoad(fromStart);}else{b.dataset.ok=1;b.textContent='Löschen?';b.classList.add('warn');}});
  CLOUD.ready.then(db=>db?Promise.all([cloudMeta('auto'),cloudMeta('man'),db.collection('data/users/'+CLOUD.uid).doc('slotidx').get().then(x=>x.exists?(x.data().L||[]):[]).catch(()=>[])]):null).then(r=>{const el=$('#cloudList');if(!el||!el.innerHTML)return;if(!r){el.innerHTML='<p class="note" style="margin:0">Cloud-Speicher ist hier nicht verfügbar, zum Beispiel ohne Anmeldung bei claude.ai.</p>';return;}const[a,m]=r;
    const L=[['auto','Automatisch (letzte Runde)',a],['man','Manuell gespeichert',m]];
    const loc=new Set(slotList().map(x=>x.id));for(const m of (r[2]||[]))if(!loc.has(m.id))L.push(['s'+m.id,m.name,m]);
    const LL=L.filter(x=>x[2]);el.innerHTML=(LL.length?LL.map(([k,n,x])=>svCard(x,{attr:`data-cloud="${k}"`,title:n,act:'Laden',cls:'svsm'})).join(''):'<p class="note" style="margin:0">Noch nichts in der Cloud.</p>')+'<p class="note" style="margin:6px 0 0;grid-column:1/-1">Cloud-Spielstände gelten auf allen deinen Geräten.</p>';
    el.querySelectorAll('[data-cloud]').forEach(b=>b.onclick=async()=>{b.disabled=true;toast('Lade aus der Cloud …');const s=await cloudLoad(b.dataset.cloud);if(s)loadGame(s);else{toast('Cloud-Spielstand nicht lesbar.');b.disabled=false;}});});
}
// ---------- Export/Import (überall): Datei über Teilen-Dialog (iPad: „In Dateien sichern“) oder Download, dazu Text ----------
function expPayload(){let wins={};try{wins=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};}catch(e){}
  return{imperium:'export',v:1,t:Date.now(),env:window.IMP_ENV,save:S,profile:{wins,ach:achGet()}};}
function expName(){const f=S&&FACTIONS[S.player]?FACTIONS[S.player].name:'spiel';
  return('imperium_'+f+'_runde'+(S?S.turn:0)).toLowerCase().replace(/[äöüß]/g,c=>({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})[c]).replace(/[^a-z0-9_]+/g,'_')+'.json';}
async function expFile(){if(!S)return;const txt=JSON.stringify(expPayload()),name=expName(),blob=new Blob([txt],{type:'application/json'});
  if(window.IMP_ENV!=='pwa'&&window.claude&&claude.use){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:txt});toast('Spielstand gesichert: '+name);return;}}catch(e){if(e&&e.code==='declined')return;}}
  const touch=navigator.maxTouchPoints>1||/iPad|iPhone|Android/.test(navigator.userAgent);
  if(touch&&navigator.canShare){try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});toast('Spielstand gesichert');return;}}catch(e){if(e&&e.name==='AbortError')return;}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{try{URL.revokeObjectURL(a.href);a.remove();}catch(e){}},5000);toast('Datei gespeichert: '+name);}catch(e){toast('Datei nicht möglich, nutze „Text kopieren“.');}}
function openExport(){
  const txt=JSON.stringify(expPayload());
  showModal(`<h2>Exportieren</h2><p class="sub">Sichere den Spielstand samt Siegen und Erfolgen als Datei. Mit „Importieren“ lädst du ihn auf jedem Gerät, auch in der App bzw. auf claude.ai.</p>
    <button class="btn primary block" id="expFile">Als Datei sichern</button><p class="note">Auf dem iPad: im Teilen-Dialog „In Dateien sichern“ wählen (z. B. iCloud Drive).</p>
    <details><summary>Als Text</summary><textarea id="expTxt" readonly>${esc(txt)}</textarea></details>`,[{label:'Text kopieren',keep:true,fn:()=>{const ta=$('#expTxt');navigator.clipboard?.writeText(txt).then(()=>toast('Kopiert'),()=>{ta.focus();ta.select();toast('Text markiert, jetzt kopieren');})??(ta.select());}},{label:'Schließen'}]);
  $('#expFile').onclick=()=>expFile();
}
function parseImport(t){let o;try{o=typeof t==='string'?JSON.parse(t):t;}catch(e){return null;}if(!o||typeof o!=='object')return null;
  if(o.imperium==='export'){const s=o.save?parseSave(o.save):null;return s||o.profile?{save:s,profile:o.profile||null}:null;}
  const s=parseSave(o);return s?{save:s,profile:null}:null;}
function mergeProfile(p){if(!p)return 0;let n=0;
  try{if(p.wins&&typeof p.wins==='object'){const loc=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};for(const k in p.wins)if(!loc[k]||WRANK.indexOf(p.wins[k])>WRANK.indexOf(loc[k])){loc[k]=p.wins[k];n++;}if(n)localStorage.setItem('imperium.scenWins',JSON.stringify(loc));}}catch(e){}
  try{if(p.ach&&typeof p.ach==='object'){const loc=achGet();let c=0;for(const k in p.ach){if(k==='__cul'){const u=new Set([...(loc[k]&&loc[k].l||[]),...(p.ach[k].l||[])]);if(!loc[k]||u.size!==(loc[k].l||[]).length){loc[k]={l:[...u]};c++;}}else if(!loc[k]){loc[k]=p.ach[k];c++;}}if(c){achPut(loc);n+=c;}}}catch(e){}
  if(n){try{renderScenarios();renderLegacy();renderAchBtn();}catch(e){}}return n;}
function applyImport(r){if(!r)return false;const n=mergeProfile(r.profile);if(r.save){loadGame(r.save);toast(n?'Spielstand geladen, Siege/Erfolge übernommen':'Spielstand geladen');}else{closeModal();toast(n?'Siege/Erfolge übernommen':'Nichts Neues in der Datei');}return true;}
function openImport(){
  showModal(`<h2>Importieren</h2><p class="sub">Wähle eine exportierte Datei (iPad: aus „Dateien“/iCloud Drive) oder füge den Text ein.</p>
    <button class="btn primary block" id="impFile">Datei wählen …</button><input type="file" id="impInp" accept=".json,.imp,application/json,text/plain" hidden>
    <textarea id="impTxt" placeholder="… oder Spielstand-Text hier einfügen"></textarea><p class="note" id="impErr" hidden style="color:var(--danger)">Das ist kein gültiger Spielstand.</p>`,[{label:'Abbrechen'},{label:'Laden',cls:'primary',keep:true,fn:()=>{if(!applyImport(parseImport($('#impTxt').value.trim())))$('#impErr').hidden=false;}}]);
  const inp=$('#impInp');$('#impFile').onclick=()=>inp.click();
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;let txt='';try{txt=await f.text();}catch(e){}if(!applyImport(parseImport(txt))){const e=$('#impErr');if(e)e.hidden=false;}};
}

