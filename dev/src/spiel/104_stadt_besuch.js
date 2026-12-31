/* ===================== Deine Stadt wird echt, Etappe 2 (28.12.2026, Konzept dev/docs/konzept_stadt_echt.md) =====================
   stadtPlan(pi) rechnet aus dem Spielstand die kleine Beschreibung, aus der der Schlachtkern die Stadt baut. Nur lesen, nichts ändern.
   Besuch aus der Stadtseite (derselbe Kern ohne Heere, gemeinsamer Zeichner wie bei der Schlacht, die Karte ruht solange).
   Stadtteil hinter dem Baumenü: fertige Standbilder aus demselben Kern (dev/tests/stadtviertel_bilder.js). Heute nur Rom in der Antike. */
const STADT_BESUCH_ORTE={latium:{kultur:'rom',epoche:0,saat:11}};   // Saat des Orts fest: dieselben Häuser bei jedem Besuch und in den Standbildern
function stadtUnterstuetzt(pi){try{const P=S.prov[pi],O=STADT_BESUCH_ORTE[PROV_DEF[pi].id];return!!(O&&P&&!S.mp&&!S.scen&&ep()===O.epoche&&P.owner===S.player&&facCul(P.owner)==='latein'&&vqAn()&&vtAn(pi));}catch(e){return false;}}
const STADT_JAHR=['fruehling','sommer','herbst','winter'];
function stadtPlan(pi){if(!stadtUnterstuetzt(pi))return null;
  const P=S.prov[pi],O=STADT_BESUCH_ORTE[PROV_DEF[pi].id],A=vqVon(pi),B=P.vb,l=lvlOf(pi),viertel={};
  for(const q of VQ_O){const x=A[q];viertel[q]={w:x&&x.w?(x.w==='reit'?'reiter':x.w):null,s:x?Math.min(3,x.s|0):0};if(B&&B.o===q)viertel[q].bau=true;}
  const wz=wzVon(pi).map(x=>({amphitheater:'amphi',aquaedukt:'aquae'})[x.k]).filter(Boolean).sort();
  const stimmung=zsZahl(pi,'b')>0?'hunger':provOrder(pi)<0?'unruhe':festOn(P)?'fest':'ruhe';
  const si=S.sieges&&S.sieges[pi],mauer=Math.round(Math.max(siegeAt(pi)?Math.min(1,.12+(si.t||0)*.2):0,nbMauer(pi))*10)/10;
  let wetter='klar';try{wetter=wetterVon(pi);}catch(e){}
  return{v:1,ort:PROV_DEF[pi].city,saat:O.saat,kultur:O.kultur,epoche:O.epoche,groesse:wz.length?3:l<=2?1:l===3?2:3,festung:{stufe:clamp(P.b.walls||0,0,3),art:'stein'},
    viertel,wahrzeichen:wz,schaeden:mauer?{mauer}:{},stimmung,jahreszeit:STADT_JAHR[season()],wetter};}
/* ---------- Standbilder der Viertel ---------- */
const stadtBildUrl=(q,s,w,offen)=>`img/vr_rom_${q}_${s}${s>=2?(w&&w===STADT_RICHTUNG_B[q]?'b':'a'):''}${offen?'o':''}.webp`;   // o: offene Stadt ohne Mauer
const STADT_RICHTUNG_B={markt:'volk',handwerk:'waffen',heer:'reit',geist:'wissen'};
/* ---------- Besuch ---------- */
function stadtKarte(pi,q){if(!VQ[q])return null;const x=viertelStand(pi).viertel.find(v=>v.v===q);if(!x)return null;
  const zeile=x.bau?`${x.bau.name} ${RST_N[x.bau.stufe]} im Bau, noch ${fszR(x.bau.runden)}`:x.stufe?`${x.name} ${roman(x.stufe)}${x.fehlt.length?` · ${x.fehlt[0]} fehlt`:''}`:'Noch nicht ausgebaut';
  return{zeile,knopf:`${x.titel} ausbauen`};}
function stadtLadeSchirm(pi,root){   // das Menübild mit Dunst, bis die Straße gezeichnet ist
  const el=document.createElement('div');el.id='flug';el.className='laedt stadt';el.innerHTML=`<div><small>${fmtYear(S.year)}</small><h2>${esc(PROV_DEF[pi].city)}</h2><span class="fbalk"><i></i></span></div>`;document.body.appendChild(el);
  const bild=VRB.url&&VRB.laden[VRB.url]&&VRB.laden[VRB.url].ok?VRB.url:stzBild(pi);flugBild(el,bild);{const b=el.querySelector('.fbild');b.style.transition='none';b.classList.add('an');}
  const i=el.querySelector('.fbalk i'),T=setInterval(()=>{const b=root.querySelector('#balki');if(b)i.style.width=b.style.width||'0%';},120);let weg=false;
  return{weg(){if(weg)return;weg=true;clearInterval(T);i.style.width='100%';el.classList.add('weg');setTimeout(()=>el.remove(),1500);}};}
function stadtBesuch(pi){
  if(BATTLE||ESCH||busy||typeof schlachtKern!=='function')return false;const plan=stadtPlan(pi);if(!plan)return false;
  const k=STZ.k;AUDIO.sfx('click');
  const B=BATTLE={esch:true,besuch:true,ti:pi,ended:false,units:[],sel:new Set(),paused:true,t:0};
  const E=ESCH={B,besuch:pi,err:0,api:null,args:{}};
  SZ.weg();$('#top').hidden=true;$('#sheet').hidden=true;$('#hint').hidden=true;window.tippZu&&tippZu();labelsEl.style.display='none';
  const root=$('#esch'),tpl=$('#eschTpl');root.textContent='';root.appendChild(tpl.content.cloneNode(true));root.hidden=false;
  const LS=stadtLadeSchirm(pi,root);
  const zurueck=(q,fehler)=>{if(ESCH!==E)return;eschAbbau();LS.weg();szStadt(pi,q&&VQ[q]?q:k);if(fehler)toast('Die Stadt ließ sich nicht laden.');};
  karteRuht();LOGB.ort('Stadtbesuch lädt',plan.ort);
  let api=null;const gq=GFX.q==='leicht'?'niedrig':GFX.q==='mittel'||HANDYG?'mittel':'hoch';
  try{
    const c=(()=>{try{return parseInt(String(FACTIONS[S.player].color).replace('#',''),16);}catch(e){return 0xb02a22;}})();
    api=schlachtKern({root,renderer,canvas,extern:true,hilfen:false,regie:false,assets:'proto/',img:'img/',farben:[0x2c2a28,c],fps:!!GFX.fps,log:(a,b)=>LOGB.ort(a,b),
      besuch:true,grafik:gq,stadtplan:plan,gelaende:STADTPLAN.gelaende(plan),wetter:plan.wetter==='klar'?undefined:plan.wetter,
      karte:q=>stadtKarte(pi,q),onEnde:r=>setTimeout(()=>zurueck(r&&r.q),0)});
  }catch(e){console.warn('Stadtbesuch',e);zurueck(null,true);return false;}
  E.api=api;
  api.beginne({id:'besuch',n:plan.ort,name:plan.ort,seiten:['—',plan.ort],einheiten:[]},gq).then(ok=>{
    if(ESCH!==E)return;if(ok===false){zurueck(null,true);return;}LS.weg();
  }).catch(err=>{console.warn('Stadtbesuch',err);zurueck(null,true);});
  return true;
}
/* ---------- Stadtseite: Knopf „Besuchen“ und das Viertel hinter dem Baumenü ---------- */
const VRB={el:null,url:'',pi:-1,gezeigt:{},laden:{}};
function vrBereit(u){let L=VRB.laden[u];if(!L){const im=new Image();L=VRB.laden[u]={ok:false,im,p:new Promise(r=>{im.onload=()=>{L.ok=true;r(true);};im.onerror=()=>{delete VRB.laden[u];r(false);};})};im.src=u;}return L;}
function vrSetzen(u,weich){const el=VRB.el;if(u===VRB.url)return;VRB.url=u;
  const alt=[...el.children];if(!u){for(const a of alt){a.style.transitionDuration='.4s';a.style.opacity=0;setTimeout(()=>a.remove(),500);}return;}
  vrBereit(u).p.then(ok=>{if(!ok||VRB.url!==u)return;const i=document.createElement('i'),davor=[...el.children];i.style.backgroundImage=`url('${u}')`;i.style.transitionDuration=(weich||.5)+'s';el.appendChild(i);i.offsetWidth;i.style.opacity=1;
    setTimeout(()=>{if(VRB.url===u)for(const a of davor)a.remove();},(weich||.5)*1000+80);});}
function vrZeigen(pi){
  if(!stadtUnterstuetzt(pi)||!SZ.el.classList.contains('stvq')){VRB.url='';return;}
  if(!VRB.el){VRB.el=document.createElement('div');VRB.el.className='vrbild';}
  if(VRB.pi!==pi){VRB.pi=pi;VRB.url='';VRB.el.textContent='';VRB.gezeigt={};}
  const bg=SZ.el.querySelector('.szbg');if(!bg)return;bg.after(VRB.el);
  const T=viertelStand(pi);const O=!(S.prov[pi].b.walls>0);for(const x of T.viertel)vrBereit(stadtBildUrl(x.v,Math.min(3,x.stufe),x.richtung,O));
  const x=T.viertel.find(v=>v.v===STZ.k),v=SZ.el.querySelector('.szv');let u='',neu=false;
  if(x){const b=x.bau;neu=!!b;u=b?stadtBildUrl(x.v,Math.min(3,b.stufe),b.richtung,O):stadtBildUrl(x.v,Math.min(3,x.stufe),x.richtung,O);}
  SZ.el.classList.toggle('vrt',!!u);
  const vorher=x&&VRB.gezeigt[x.v],wechsel=!!(vorher&&vorher!==u);if(x)VRB.gezeigt[x.v]=u;
  /* beim Bauen: erst vorher stehen lassen, dann langsam zum Nachher */
  if(wechsel&&VRB.url!==vorher){VRB.url=vorher;VRB.el.textContent='';const i=document.createElement('i');i.style.backgroundImage=`url('${vorher}')`;i.style.opacity=1;VRB.el.appendChild(i);}
  vrSetzen(u,wechsel?1.8:0);
  if(neu){const m=document.createElement('div');m.className='vrwird';m.textContent='So wird es';SZ.el.appendChild(m);}
}
function besuchKnopf(pi){if(!stadtUnterstuetzt(pi))return;const h=SZ.el.querySelector('.fszk');if(!h)return;
  const b=document.createElement('button');b.className='besk';b.textContent='Besuchen';b.onclick=e=>{e.stopPropagation();stadtBesuch(pi);};SZ.el.appendChild(b);}
{const _z=SZ.zeigen;SZ.zeigen=function(cls){const r=_z.apply(this,arguments);try{if(cls&&/^stsz( stvq)?$/.test(cls)){besuchKnopf(STZ.pi);vrZeigen(STZ.pi);}}catch(e){console.warn('Stadtbild',e);}return r;};}
{const st=document.createElement('style');st.textContent=`
#szene .besk{position:absolute;right:var(--r);top:96px;z-index:5;min-width:148px;height:48px;padding:0 22px;border-radius:8px;border:1px solid #e8c98a;background:linear-gradient(#c79a4c,#8f6728);color:#1c1408;font:700 19px/46px Alegreya,serif;text-align:center;box-shadow:inset 0 1px 0 #ffe9b8aa,0 6px 18px #0008}
#szene .besk:active{filter:brightness(.88)}
.vrbild{position:absolute;inset:0;pointer-events:none;overflow:hidden}.vrbild>i{position:absolute;inset:0;background:center/cover;opacity:0;transition:opacity .5s ease}
#szene.stvq.vrt .szv{background:linear-gradient(90deg,#0d0a07d0 0,#0d0a0788 30%,#0d0a0700 58%),linear-gradient(#0d0a0766 0,#0d0a0700 22%,#0d0a0700 38%,#0d0a07b8 50%,#0d0a07e6 66%,#0d0a07 100%)!important}
#szene.vrt .stb,#szene.vrt .stq button{text-shadow:0 1px 4px #000,0 0 10px #000,0 0 18px #000}
.vrwird{position:absolute;right:var(--r);top:150px;font:italic 500 18px Alegreya,serif;color:#f3ead6;text-shadow:0 1px 6px #000,0 0 12px #000;pointer-events:none}
#flug.stadt{cursor:default}#flug.stadt .fbild{animation:stfahrt 45s cubic-bezier(.2,.6,.4,1) forwards;transform-origin:62% 38%}@keyframes stfahrt{from{transform:scale(1.02)}to{transform:scale(1.34) translate(-3%,2%)}}#flug.stadt.weg{animation:none;transition:opacity 1.4s ease,filter 1.4s ease;opacity:0;filter:blur(9px) brightness(1.5) sepia(.25);pointer-events:none}`;document.head.appendChild(st);}
