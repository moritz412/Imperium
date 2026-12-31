/* ===================== Hinweise für den Einstieg (28.12., Entscheidung Moritz: keine geführte Einführung, nur abschaltbare Hinweise) =====================
   Ein Hinweis erscheint je Gerät höchstens einmal, wenn etwas zum ersten Mal wichtig wird; höchstens einer je Runde, in der Schlacht alle 45 s.
   Höchstens 14 Wörter: was und warum. Antippen oder TIPP_DAUER räumt ihn weg, die Stelle leuchtet kurz auf. Wer schon über Runde 30 gespielt hat,
   sieht nur Hinweise zu neuen Systemen (neu:1). Schalter „Hinweise“ unter Einstellungen > Oberfläche (imperium.hints). Liest nur, ändert nichts am Spiel. */
const TIPP_DAUER=9000,TIPP_PAUSE=45000,TIPP_ERF=30;
const TIPP={el:null,k:null,bis:0,seit:0,ziel:null,frei:0,sZeit:-1e9,sApi:null,ruh:0,M:null,men:null};
function tippMerk(){if(!TIPP.M){let m=null;try{m=JSON.parse(localStorage.getItem('imperium.tipps'));}catch(e){}TIPP.M=m&&m.g?m:{g:{},erf:0};
    if(!TIPP.M.erf)for(const k of[KEY_AUTO,KEY_MAN])try{const t=localStorage.getItem(k);if(t&&JSON.parse(entpacke(t)).turn>TIPP_ERF)TIPP.M.erf=1;}catch(e){}}return TIPP.M;}
function tippSpeichern(){try{localStorage.setItem('imperium.tipps',JSON.stringify(TIPP.M));}catch(e){}}
const tippDarf=(k,neu)=>!hintsOff()&&!tippMerk().g[k]&&(!!neu||!tippMerk().erf);
// Stellen, auf die ein Hinweis zeigt: Knopf (CSS-Auswahl), Ort, Heer oder Punkt in der Schlacht
const tOrt=pi=>({pi}),tHeer=a=>({heer:a.id,pi:a.p}),tKnopf=s=>({s}),T_LAGE='#lst .lwart',T_UHR='#lst .luhr',tDip='#lst [data-lt="dipl"]',tHof='#lst [data-lt="hof"]',tReich='#lst [data-lt="reich"]',tGold='#lst .lgold';
const tStadt=pi=>PROV_DEF[pi].city||PROV_DEF[pi].name;
function tAngriff(){const me=S.player;let krieg=null;for(const a of S.armies){if(a.f!==me||a.boat||a.mp<=0||!a.units.length)continue;
    for(const n of ADJ[a.p]){const o=S.prov[n].owner;if(o===me||!isAct(n)||isSeaLink(a.p,n))continue;if(o==='frei')return{a,t:'Heer antippen, dann Nachbarort: Freie Orte bringen früh Steuern und Rekruten.'};if(!krieg&&atWar(me,o))krieg={a,t:'Feind nebenan: Greif mit dem Heer an, bevor er sich sammelt.'};}}return krieg;}
function tViertel(){if(!vqAn())return null;return provsOf(S.player).find(pi=>{if(!vtAn(pi)||S.prov[pi].vb||siegeAt(pi))return false;const T=viertelStand(pi);return T.stufen<T.max&&T.viertel.some(x=>!x.stufe&&viertelVorschau(pi,x.v,'').ok);});}
const tTodo=k=>todoItems().some(x=>x.k===k);
const tErst=f=>provsOf(S.player).find(f);
// Reihenfolge = Vorrang. ok() liefert null oder {t,z,ico}
const TIPPS=[
  {k:'provinz',neu:1,ok:()=>eroAn()&&ep()>=1&&rivals(S.player).some(f=>f!=='horde'&&atWar(S.player,f))&&{t:'Das Land folgt seiner Hauptstadt: Fällt sie, ergeben sich viele Orte.',z:tKnopf(tReich),ico:'heer'}},
  {k:'krise',neu:1,ok:()=>(S.invW&&S.invW.tgt===S.player||S.stm)&&tTodo('inv')&&{t:'Eine Krise naht: Rüste jetzt, sonst trifft sie dich unvorbereitet.',z:tKnopf(T_LAGE),ico:'unruhe'}},
  {k:'ziel',neu:1,ok:()=>rivals(S.player).some(f=>atWar(S.player,f)&&kzOk(S.player,f))&&{t:'Kriegsziel erreicht: Biete Frieden an, bevor der Krieg dich auszehrt.',z:tKnopf(tDip),ico:'export'}},
  {k:'belagern',ok:()=>{const a=S.armies.find(a=>a.f===S.player&&a.st==='belagern');return a&&{t:'Belagerung: Warte auf Leitern und Rammbock, sofortiges Stürmen kostet Männer.',z:tHeer(a),ico:'heer'};}},
  {k:'schon',ok:()=>{const g=dif().grace;return S.turn>=g-3&&S.turn<g&&rivals(S.player).some(x=>x!=='horde'&&atWar(S.player,x))&&{t:'Die Schonfrist endet bald: Sichere die Grenze, sonst wirst du überrannt.',z:tKnopf(tDip),ico:'unruhe'};}},
  {k:'res',ok:()=>!S.fac[S.player].res&&{t:'Wähle eine Forschung: Sie bringt neue Truppen, Bauten und Waren.',z:tKnopf('#lst [data-lt="forsch"],#resBtn'),ico:'forschung'}},
  {k:'viertel',neu:1,ok:()=>{const pi=tViertel();if(pi!=null)return{t:`${tStadt(pi)} hat Platz: Ein Viertel gibt der Stadt ihre Stärke.`,z:tOrt(pi),ico:'bau'};}},
  {k:'bauplatz',ok:()=>!vqAn()&&tTodo('slots')&&{t:'Freier Bauplatz: Bauten bringen Gold, Ordnung oder bessere Truppen.',z:tKnopf(T_LAGE),ico:'bau'}},
  {k:'angriff',ok:()=>{const x=tAngriff();return x&&{t:x.t,z:tHeer(x.a),ico:'heer'};}},
  {k:'ambi',neu:1,ok:()=>AMBI.an()&&!!AMBI.offen()&&{t:'Wähle eine Ambition: Wer sie erfüllt, trägt ihren Titel für immer.',z:tKnopf(tReich),ico:'reich'}},
  {k:'ware',ok:()=>{const x=todoItems().find(x=>x.k==='need');return x&&{t:'Deinen Siedlungen fehlt Ware: Ohne sie wachsen sie kaum.',z:tKnopf(tGold),ico:'export'};}},
  {k:'veralt',neu:1,ok:()=>{if(!vqAn())return null;const pi=tErst(pi=>vtAn(pi)&&!S.prov[pi].vb&&viertelStand(pi).viertel.some(x=>x.veraltet));return pi!=null?{t:`Viertel in ${tStadt(pi)} veraltet: Erneuere es, sonst verliert es Wirkung.`,z:tOrt(pi),ico:'bau'}:null;}},
  {k:'wahrz',neu:1,ok:()=>{if(!vqAn())return null;const pi=tErst(pi=>vtAn(pi)&&!siegeAt(pi)&&wzListe(pi).some(k=>wzVorschau(pi,k).ok));return pi!=null?{t:`Wahrzeichen möglich: Es prägt ${tStadt(pi)} für immer.`,z:tOrt(pi),ico:'bau'}:null;}},
  {k:'ord',ok:()=>{const pi=tErst(pi=>provOrder(pi)<0);return pi!=null&&{t:`${tStadt(pi)} murrt: Tempel oder Truppen verhindern den Aufstand.`,z:tOrt(pi),ico:'unruhe'};}},
  {k:'adm',ok:()=>verwN(S.player)>=adminCap(S.player)-2&&{t:'Verwaltungsgrenze nah: Darüber sinken Ordnung und Steuern. Reformen helfen.',z:tKnopf(tReich),ico:'reich'}},
  {k:'hort',ok:()=>S.fac[S.player].gold>hortCap()&&{t:'Übervolle Schatzkammer kostet Verwahrung: Gib Gold für Bauten oder Truppen aus.',z:tKnopf(tGold),ico:'wirtschaft'}},
  {k:'koal',ok:()=>!!(S.coal&&S.coal.t===S.player)&&{t:'Ein Bund steht gegen dich: Frieden oder weniger Eroberungen lösen ihn.',z:tKnopf(tDip),ico:'export'}},
  {k:'glaube',ok:()=>facRel(S.player)&&provsOf(S.player).some(pi=>S.prov[pi].rel&&S.prov[pi].rel!==facRel(S.player))&&{t:'Fremder Glaube im Land: Lege im Hof fest, wie du ihn behandelst.',z:tKnopf(tHof),ico:'hof'}},
  {k:'kirche',ok:()=>kirOn(S.player)&&{t:'Die Kirche beobachtet dich: Ihre Gunst bringt Ordnung, ein Bann schadet.',z:tKnopf(tHof),ico:'hof'}},
  {k:'dip',ok:()=>rivals(S.player).some(x=>x!=='horde'&&atWar(S.player,x))&&{t:'Reiche vergessen nichts: Krieg ohne Grund schadet deinem Ruf lange.',z:tKnopf(tDip),ico:'export'}},
  {k:'erbe',ok:()=>{const D=dynOf(S.player);return D&&D.ruler&&D.ruler.age>=50&&!istRep(S.player)&&{t:'Dein Herrscher altert: Bestimme im Hof einen Erben gegen Thronstreit.',z:tKnopf(tHof),ico:'hof'};}},
  {k:'mandat',ok:()=>mandOn(S.player)&&{t:'Mandat des Himmels: Ordnung stärkt es, Unruhe und Hunger schwächen es.',z:tKnopf(tReich),ico:'reich'}},
  {k:'daimyo',ok:()=>shoOn(S.player)&&{t:'Daimyō halten deine Orte: Ferne und unruhige werden leicht untreu.',z:tKnopf(tReich),ico:'reich'}},
  {k:'seuche',ok:()=>{const W=weltW();return!!(W.ep&&W.ep.fac&&W.ep.fac[S.player])&&{t:'Seuche im Land: Quarantäne und Hospitäler bremsen ihren Weg.',z:tKnopf(T_UHR),ico:'unruhe'};}},
  {k:'pocken',ok:()=>(amkPoxIn(S.player)||amkEpNW()&&(amkInd(S.player)||provsOf(S.player).some(amkAm)))&&{t:'Fremdes Fieber naht: Absondern bremst es, Berge und Wälder schützen.',z:tKnopf(T_UHR),ico:'unruhe'}},
  {k:'altepetl',ok:()=>provsOf(S.player).some(pi=>S.prov[pi].alt)&&{t:'Altepetl zahlen Tribut: Zu hohe Forderungen treiben sie zum Abfall.',z:tKnopf(tReich),ico:'reich'}},
  {k:'mita',ok:()=>amkInkaOn(S.player)&&{t:'Die Mitʼa verbilligt Bauten und verlängert die Reichsstraße. Ruf sie aus.',z:tKnopf(tReich),ico:'reich'}},
  {k:'rat6',ok:()=>amkRatOn(S.player)&&{t:'Ruf den Rat ein: Einigkeit des Bundes stärkt Verteidigung und Ordnung.',z:tKnopf(tReich),ico:'reich'}},
  {k:'druck',ok:()=>S.turn>=2&&{t:'Halte einen Knopf gedrückt: Er erklärt sich, ohne auszulösen.',z:tKnopf(tGold),ico:'menu'}},
];
// Schlacht: liest nur die Test-Schnittstelle des Kerns (ESCH.api)
const sEig=(A,s)=>A.units.filter(u=>u.side===s&&u.np&&u.state!=='wartet');
const sDa=u=>u.strength>0&&u.state!=='flieht'&&u.state!=='geflohen'&&u.state!=='aufgerieben';
const sPunkt=u=>({x:u.cx,z:u.cz});
const TIPPS_S=[
  {k:'s_auf',ok:A=>A.phase==='aufstellung'&&{t:'Stell Fußvolk nach vorn, Schützen dahinter, Reiter schützen die Flügel.',z:tKnopf('#esch #bBegin'),ico:'heer'}},
  {k:'s_bruecke',neu:1,ok:A=>{const F=A.phase==='aufstellung'&&A.gelaende&&A.gelaende.fluss,x=F&&F.bruecken&&F.bruecken[0];return x!=null&&F&&{t:'Die Brücke ist schnell, aber eng. Die Furt ist breit und verlustreich.',z:{x,z:A.fluss.zAt(x)},ico:'heer'};}},
  {k:'s_leiter',ok:A=>A.sturm&&ESCH.playerAttacker&&{t:'Mauer antippen: Leitern klettern, nur der Rammbock bricht das Tor.',ico:'bau'}},
  {k:'s_feuer',neu:1,ok:A=>{const F=A.feuer;return F&&F.L.length&&{t:'Feuer! Halte Abstand: Der Wind treibt es, Rauch blendet Schützen.',z:{x:F.L[0].x,z:F.L[0].z},ico:'unruhe'};}},
  {k:'s_kessel',neu:1,ok:A=>{const u=A.units.find(u=>u.kessel&&sDa(u));return u&&{t:u.side?'Feind umzingelt: Er flieht nicht mehr und kämpft bis zuletzt.':'Dein Trupp ist eingekesselt: Brich den Ring von außen auf.',z:sPunkt(u),ico:'heer'};}},
  {k:'s_flanke',ok:A=>{if(A.phase!=='schlacht')return null;const U=sEig(A,0).filter(sDa),in_=U.find(u=>u.flank>1);if(in_)return{t:'Angriff in die Flanke: Dreh den Trupp oder schick Hilfe.',z:sPunkt(in_),ico:'heer'};
      const c=U.find(u=>u.def.reit&&!u.def.fern&&!u.engaged),g=sEig(A,1).find(u=>sDa(u)&&u.engaged);return c&&g&&{t:'Reiter frei: Fall dem Gegner in die Flanke, das bricht Mut.',z:sPunkt(g),ico:'heer'};}},
  {k:'s_deck',ok:A=>{if(A.phase!=='schlacht'||!A.wald)return null;const M=TIPP.men||(TIPP.men=new Map());let hit=null;for(const u of sEig(A,0)){const v=M.get(u);M.set(u,u.strength);if(!hit&&v!=null&&v-u.strength>=2&&!u.engaged&&sDa(u)&&!u.def.reit&&A.wald(u.cx,u.cz)<.3)hit=u;}
      if(!hit)return null;for(let x=-120;x<=120;x+=20)for(let z=-90;z<=90;z+=18)if(A.wald(x,z)>.5)return{t:'Beschuss! Im Wald treffen Pfeile und Kugeln viel seltener.',z:sPunkt(hit),ico:'heer'};return null;}},
  {k:'s_rueck',ok:A=>{if(A.phase!=='schlacht')return null;const q=s=>{let a=0,b=0;for(const u of sEig(A,s)){b+=u.np;if(sDa(u))a+=u.strength;}return b?a/b:1;};return q(0)<.5&&q(1)-q(0)>.15&&{t:'Die Lage kippt: Rückzug rettet, was vom Heer noch steht.',z:tKnopf('#esch #bRueck'),ico:'heer'};}},
];
const TIPP_SICHT={k:'s_sicht',neu:1};
function tippSchlachtFrei(){return!!(ESCH&&!ESCH.besuch&&ESCH.api&&!ESCH.api.regie&&!ESCH.api.ergebnis&&!document.querySelector('#flug,#esch .regie,#esch.vorbei'))&&['aufstellung','schlacht'].includes(ESCH.api.phase);}
function tippFlanke(u){if(!tippDarf('s_flanke',1)||!tippSchlachtFrei()||performance.now()-TIPP.sZeit<TIPP_PAUSE)return false;
  tippZeigen('s_flanke',{t:u.side?'Flanke! Die feindliche Phalanx ist dort schwach.':'Deine Phalanx wird in der Flanke getroffen. Dort ist sie schwach.',z:sPunkt(u),ico:'heer'},true);return true;}
function tippSicht(u){if(!tippDarf(TIPP_SICHT.k,1)||!tippSchlachtFrei()||performance.now()-TIPP.sZeit<TIPP_PAUSE)return false;
  tippZeigen(TIPP_SICHT.k,{t:'Keine freie Sicht: Schützen vor die Reihe oder auf Höhen stellen.',z:sPunkt(u),ico:'heer'},true);return true;}
function tippZu(){const e=TIPP.el;TIPP.k=null;TIPP.ziel=null;TIPP.el=null;if(e)e.remove();tippGl(null);const r=$('#tippRing');if(r)r.remove();}
function tippGl(el){document.querySelectorAll('.tippgl').forEach(x=>x!==el&&x.classList.remove('tippgl'));if(el)el.classList.add('tippgl');}
function tippZeigen(k,h,schlacht){tippZu();const M=tippMerk(),d=document.createElement('div');d.id='tipp';d.setAttribute('role','status');if(schlacht)d.className='s';
  d.innerHTML=`<i>${lBild(h.ico||'reich')}</i><p>${esc(h.t)}</p><button type="button">Keine Hinweise mehr</button>`;document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>e.stopPropagation());
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('button')){try{localStorage.setItem('imperium.hints','off');}catch(x){}tippZu();toast('Hinweise sind aus. Einschalten unter Einstellungen → Oberfläche.');return;}
    const z=TIPP.ziel;tippZu();try{if(z&&z.pi!=null&&!ESCH&&!tippOrtBild(z))focusProv(z.pi,Math.min(CAM.d,12));}catch(x){}});
  TIPP.el=d;TIPP.k=k;TIPP.ziel=h.z||null;TIPP.seit=performance.now();TIPP.bis=TIPP.seit+TIPP_DAUER;M.g[k]=1;tippSpeichern();
  if(schlacht)TIPP.sZeit=TIPP.seit;else S.tippT=S.turn;
  tippPlatz();tippZeige();}
// Bildschirmstelle eines Orts, Heers oder Schlachtpunkts
function tippOrtBild(z){try{if(z.x!=null)return ESCH&&ESCH.api?ESCH.api.bildPos(z.x,z.z):null;const t=z.heer!=null&&TOK.get(z.heer),c=CAP[z.pi],p=t&&t.g.visible?t.g.position:{x:c.x,y:c.hd,z:c.z},v=new THREE.Vector3(p.x,p.y+.35,p.z).project(camera),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;
    return v.z<1&&x>20&&y>20&&x<innerWidth-20&&y<innerHeight-20?[x,y]:null;}catch(e){return null;}}
function tippZeige(){const z=TIPP.ziel;if(!z)return;if(z.s){const e=[...document.querySelectorAll(z.s)].find(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden');tippGl(e||null);return;}
  const p=tippOrtBild(z);let r=$('#tippRing');if(!p){if(r)r.remove();return;}if(!r){r=document.createElement('div');r.id='tippRing';document.body.appendChild(r);}r.style.left=p[0]+'px';r.style.top=p[1]+'px';}
// Platz: unten über dem, was dort steht; deckt er dabei einen Knopf zu, weiter nach oben
function tippPlatz(){const d=TIPP.el;if(!d)return;const W=innerWidth,H_=innerHeight,w=d.offsetWidth,h=d.offsetHeight,X=[Math.round((W-w)/2),Math.round(W*.34-w/2),Math.round(W*.66-w/2),10,W-w-10].filter(x=>x>=8&&x+w<=W-8);
  const E=[...document.querySelectorAll('button,select,input,a[href],#lst .lunten,#lst .ltab,#lst .lfad,#lst .lkopf,#esch #karten,#esch #hinweis,#esch #kraft,#esch #feinde')].filter(e=>!d.contains(e)&&e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility!=='hidden'&&!(e.id==='hinweis'&&!e.classList.contains('an')));
  const fest=E.filter(e=>!labelsEl.contains(e)).map(e=>e.getBoundingClientRect()),alle=E.map(e=>e.getBoundingClientRect());
  for(const R of[alle,fest])for(let y=H_-h-12;y>8;y-=10)for(const x of X)if(!R.some(r=>r.left<x+w+4&&r.right>x-4&&r.top<y+h+4&&r.bottom>y-4)){d.style.left=x+'px';d.style.top=y+'px';return;}
  d.style.left=(X[0]||8)+'px';d.style.top=Math.round(H_*.22)+'px';}   // Marken auf der Karte zählen nur, wenn daneben noch Platz ist
function tippKarteFrei(){return!!(S&&!S.mp&&!S.over&&!busy&&!BATTLE&&!ESCH&&$('#loading').hidden&&$('#modal').hidden&&!SZ.auf&&!CITYV&&$('#start').hidden&&!$('#top').hidden&&!document.querySelector('.cine,#flug'));}
function tippTakt(){const jetzt=performance.now(),schl=!!ESCH;
  if(S&&S.turn>TIPP_ERF&&!schl){const M=tippMerk();if(!M.erf){M.erf=1;tippSpeichern();}}
  if(TIPP.el){const passt=TIPP.el.classList.contains('s')?tippSchlachtFrei():tippKarteFrei();
    if(!passt){if(jetzt-TIPP.seit<2500){delete TIPP.M.g[TIPP.k];tippSpeichern();if(!schl&&S)S.tippT=null;else TIPP.sZeit=-1e9;}tippZu();}else if(jetzt>TIPP.bis||hintsOff())tippZu();else{tippPlatz();tippZeige();}return;}
  if(hintsOff()){TIPP.frei=0;return;}
  if(schl){if(TIPP.sApi!==ESCH.api){TIPP.sApi=ESCH.api;TIPP.sZeit=-1e9;TIPP.men=null;}
    if(!tippSchlachtFrei()){TIPP.frei=0;return;}if(++TIPP.frei<2||jetzt-TIPP.sZeit<TIPP_PAUSE)return;
    for(const T of TIPPS_S){if(!tippDarf(T.k,T.neu))continue;let h=null;try{h=T.ok(ESCH.api);}catch(e){console.warn('Hinweis',T.k,e);}if(h){tippZeigen(T.k,h,true);return;}}return;}
  if(!tippKarteFrei()||S.tippT===S.turn){TIPP.frei=0;return;}if(++TIPP.frei<3||jetzt<TIPP.ruh)return;TIPP.frei=0;TIPP.ruh=jetzt+4000;   // ohne Treffer nicht dauernd suchen
  for(const T of TIPPS){if(!tippDarf(T.k,T.neu))continue;let h=null;try{h=T.ok();}catch(e){}if(h){tippZeigen(T.k,h,false);return;}}}
setInterval(()=>{try{tippTakt();}catch(e){console.warn('Hinweise',e);}},600);
{const st=document.createElement('style');st.textContent=`
#tipp{position:fixed;z-index:8;display:grid;grid-template-columns:44px auto;column-gap:12px;align-items:center;width:max-content;max-width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:8px 18px 4px 8px;border-radius:30px 8px 8px 30px;background:linear-gradient(90deg,#1d1710f4,#2e261df2);border:1px solid #8a6a38;box-shadow:0 8px 22px #000a,inset 0 0 0 1px #0008;color:#f3ead6;cursor:pointer;animation:tippein .35s ease-out}
#tipp.s{z-index:20}
#tipp i{grid-row:1/3;width:44px;height:44px;border-radius:50%;overflow:hidden;border:2px solid #c79a50;box-shadow:0 2px 8px #000b;display:block}#tipp i img{width:100%;height:100%;object-fit:cover;display:block}
#tipp p{margin:0;font:500 16px/1.25 'Alegreya',serif;max-width:340px}
#tipp button{justify-self:end;min-height:30px;margin:0 -8px 0 0;padding:0 8px;background:none;border:0;color:#b9a887;font:500 13px 'Alegreya Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
body.kp #tipp{padding:5px 14px 2px 6px;grid-template-columns:36px auto;column-gap:9px;max-width:380px}body.kp #tipp i{width:36px;height:36px}body.kp #tipp p{font-size:14px;max-width:290px}
.tippgl{animation:tippgl 1.2s ease-in-out 3!important}
@keyframes tippgl{50%{filter:brightness(1.45) drop-shadow(0 0 10px #ffd98a)}}
@keyframes tippein{from{opacity:0;transform:translateY(8px)}}
#tippRing{position:fixed;z-index:7;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:2px solid #ffd98a;box-shadow:0 0 16px #ffd98acc,inset 0 0 12px #ffd98a99;pointer-events:none;opacity:0;animation:tippring 1.2s ease-out 3}
@keyframes tippring{0%{transform:scale(1.5);opacity:0}35%{opacity:1}100%{transform:scale(.7);opacity:0}}
@media (prefers-reduced-motion:reduce){#tipp,.tippgl{animation:none!important}#tippRing{animation:none;opacity:.8}}`;document.head.appendChild(st);}
