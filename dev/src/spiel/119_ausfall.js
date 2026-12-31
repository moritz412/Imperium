/* ===================== Ausfall der Besatzung (31.12., freigegeben 30.12.) =====================
   Höchstens einer je Belagerung (s.aus). Der Computer als Verteidiger entscheidet je Runde selbst, der Spieler befiehlt ihn in seiner belagerten Stadt.
   Unbemerkt: nur Meldung mit Verlusten. Bemerkt: berechnen oder als Nachtschlacht im Lager selbst führen (args.ausfall in eschStart, Lager in 011d).
   Wartende Fragen stehen in S.ausQ, zerstörtes Gerät ohne Bauplan in s.verz. Alles freiwillige Felder: alte Spielstände laufen weiter. Nur freies Spiel. */
const ausAn=()=>!!S&&!S.scen&&!S.mp;
const AUSN={lad:'Sturmleitern',ram:'Rammbock',tow:'Belagerungsturm',bat:'Batterie',fuell:'Reisig für den Graben',vorrat:'Versorgungszug'};
const ausMann=ti=>clamp(Math.round(S.prov[ti].gar*12*.7),40,600);
const ausOrt=ti=>PROV_DEF[ti].city||PROV_DEF[ti].name;
const ausLager=a=>['latein','griechisch','hellenistisch','persisch','chinesisch','japanisch'].includes(facCul(a.f))&&ep()<=1;   // befestigte, bewachte Lager
/* was vor dem Wall steht: das Wertvollste zuerst */
function ausGeraet(ti){const s=S.sieges&&S.sieges[ti];if(!s)return[];let L;
  if(s.plan)L=['tow','ram','bat','lad','fuell'].filter(k=>(s.bau[k]||0)>0);
  else{const e=siegeEq(s.f,ti);L=['tow','ram','bat','lad'].filter(k=>e[k]);}
  if(L.length<2)L.push('vorrat');return L;}
function ausWache(ti,a){let p=.45+.12*Math.min(2,a.units.filter(u=>u.r==='cav'&&u.men>0).length);   // Reiter sind die Späher
  if(ausLager(a))p+=.1;if(genOf(a).tr.some(t=>t==='taktiker'||t==='vorsichtig'))p+=.15;if(festVon(ti).tor==='ausfall')p-=.15;return clamp(p,.2,.9);}
/* Wahrscheinlichkeit je Runde für den Computer: Garnison, Vorräte, Gerät, Pforte, Lager */
function ausLust(ti){const s=S.sieges[ti],a=getArmy(s.aid),P=S.prov[ti];if(!a||s.aus||s.t<2||P.gar<4)return 0;
  const g=ausMann(ti)/Math.max(1,armyMen(a));if(g<.06)return 0;
  let p=.07*(.4+1.2*Math.min(1,P.gar/Math.max(1,garMax(ti))));
  const lang=festVon(ti).innen==='speicher'?2:0;if(s.t>=4+lang)p+=.05;if(s.t>=6+lang)p+=.04;   // die Vorräte gehen zur Neige
  p+=Math.min(.1,.03*ausGeraet(ti).filter(k=>k!=='vorrat').length);
  if(festVon(ti).tor==='ausfall')p+=.07;if(ausLager(a))p-=.02;if(P.gar<12)p+=.1;/* kleine Besatzung: jetzt oder nie */if(g>.5)p+=.05;if(g<.12)p-=.04;return clamp(p*.75,0,.25);}   // gemessen über viele Städte: rund jede dritte Belagerung
/* Verluste anwenden; frac = Anteil der Belagerer, mann = gefallene Verteidiger */
function ausVerluste(ti,a,frac,mann,weg){const s=S.sieges&&S.sieges[ti],P=S.prov[ti],m0=armyMen(a);
  for(const k of weg){if(k==='vorrat'){frac+=.04;continue;}if(!s)continue;if(s.plan){if(s.bau[k])s.bau[k]=0;}else(s.verz=s.verz||{})[k]=S.turn+2;}
  if(frac>0)applyLoss(a,frac);const fm=m0-armyMen(a);
  const g0=P.gar;if(mann>0&&g0>1)P.gar=Math.max(1,g0-Math.max(1,Math.round(mann/12)));
  if(!a.units.length){liftSiege(a);removeEmpty();}
  return{feind:Math.max(0,fm),eigen:(g0-P.gar)*12};}
function ausMerken(ti){const s=S.sieges&&S.sieges[ti];if(s){s.aus=1;s.ausT=S.turn;}}
const ausGName=w=>w.map(k=>AUSN[k]).join(', ');
function ausBericht(ti,a,wir,gut,titel,satz,weg,v){   // wir: 'bel' Spieler belagert, 'def' Spieler wird belagert
  const bel=wir==='bel';showModal(`${heroHtml(gut?'battle_win':'battle_lose',S.turn+'_aus'+ti,true)}<h2>${titel}</h2><p>${satz}</p>${weg.length?`<div class="ausg">${weg.map(ausKarte).join('')}</div>`:''}<div class="stats"><div><span>Eigene Verluste</span><b>${zahl(bel?v.feind:v.eigen)}</b></div><div><span>Verluste des Feindes</span><b>${zahl(bel?v.eigen:v.feind)}</b></div></div>`,[{label:'Weiter',cls:'primary',fn:()=>{refreshOwnership();refresh();}}]);}
const AUSKI={};
function ausKarte(k){let u='';try{if(SGER[k])u=sgBild(k);}catch(e){}return`<figure><i style="background-image:url('${u||pkUrl('ui_'+(k==='vorrat'?'export':'ausheben'))||`img/ui_${k==='vorrat'?'export':'ausheben'}.webp`}')"></i><figcaption>${AUSN[k]}</figcaption></figure>`;}
/* Ausgang ohne eigene Schlacht. merk: bemerkt. Gibt {weg,v,gut(für den Ausfall)} zurück */
function ausRechne(ti,a,merk){const mann=ausMann(ti),G=ausGeraet(ti);ausMerken(ti);
  if(!merk){const weg=G.slice(0,1);return{weg,gut:true,v:ausVerluste(ti,a,rnd(.05,.09),mann*.1,weg)};}
  const wache=Math.min(armyMen(a),mann*1.2),p=clamp(.4+.3*(mann/Math.max(1,wache)-.5),.15,.8),gut=Math.random()<p,weg=gut?G.slice(0,1):[];
  return{weg,gut,v:ausVerluste(ti,a,gut?.05:.02,mann*(gut?.2:.35),weg)};}
/* Der Computer in der Stadt befiehlt einen Ausfall */
function ausComputer(ti){const s=S.sieges[ti],a=getArmy(s.aid),P=S.prov[ti];if(!a||isHumanP(P.owner))return false;
  const merk=Math.random()<ausWache(ti,a),mich=a.f===S.player;
  if(mich&&merk&&lagerSelbst(a,ti)){ausMerken(ti);(S.ausQ=S.ausQ||[]).push({ti,aid:a.id});return true;}
  const r=ausRechne(ti,a,merk);
  if(mich){const t=!merk?`Nächtlicher Ausfall aus ${ausOrt(ti)}`:r.gut?`Ausfall aus ${ausOrt(ti)}: Sie sind durchgebrochen`:`Ausfall aus ${ausOrt(ti)} abgewehrt`;
    addLog(`${t}${r.weg.length?': '+ausGName(r.weg)+' verbrannt':''}, ${zahl(r.v.feind)} Mann verloren.`,true,r.gut?'bad':'good');
    (S.ausQ=S.ausQ||[]).push({ti,aid:a.id,bericht:{gut:!r.gut,titel:t,satz:!merk?'Niemand hat sie kommen sehen. Als die Wachen Alarm schlugen, brannte es schon.':r.gut?'Die Wachen waren auf den Beinen, aber nicht schnell genug.':'Die Wachen haben sie vor dem Gerät gestellt und in die Stadt zurückgetrieben.',weg:r.weg,v:r.v}});}
  return true;}
{const _r=siegeRound;siegeRound=function(){const r=_r.apply(this,arguments);try{if(ausAn())for(const k of Object.keys(S.sieges||{})){const ti=+k,s=siegeAt(ti);if(s&&Math.random()<ausLust(ti))ausComputer(ti);}}catch(e){console.warn('Ausfall',e);}return r;};}
{const _e=siegeEq;siegeEq=function(f,ti){const e=_e.apply(this,arguments),s=S.sieges&&S.sieges[ti];if(s&&s.verz&&s.f===f)for(const k in s.verz)if(s.verz[k]>S.turn)e[k]=false;return e;};}
/* ---------- Die Nachtschlacht ---------- */
function ausSchlacht(ti,a,ich,merk,done){   // ich: der Spieler führt den Ausfall (sonst hält er das Lager)
  const P=S.prov[ti],mann=ausMann(ti),n=clamp(Math.ceil(mann/150),2,4),je=Math.max(20,Math.min(150,Math.round(mann/n)));
  const aus=[];for(let i=0;i<n;i++)aus.push({mil:true,ti,f:P.owner,ga:null,men:je,mw:0});
  const L=a.units.filter(u=>u.men>0).map(u=>({ref:u,f:a.f,ga:a})),soll=n*je*.8;let da=0,k=0;
  for(const x of[...L].sort((p,q)=>(p.ref.r==='cav')-(q.ref.r==='cav'))){if(x.ref.r==='art')continue;if(da<soll)da+=x.ref.men;else x.spaet=40+15*k++;}
  ausMerken(ti);
  eschStart({a,ti,playerAttacker:ich,nacht:false,lager:{foes:[a],bel:false,sally:false},ausfall:{atk:aus,def:L,wach:merk,mann:n*je,geraet:ausGeraet(ti)},done:done||(()=>{})});}
function ausEnde(E,r){   // nach der Schlacht: verbranntes Gerät und Verluste, keine weitere Folge
  const X=E.args.ausfall,B=E.B,ti=B.ti,a=E.args.a,P=S.prov[ti],ich=E.playerAttacker,sally=ich?0:1;
  let weg=[];try{weg=E.api.feldwerk.items.filter(o=>o.geraet&&o.st>0).map(o=>o.geraet);}catch(e){}
  let np=0,rest=0;const m0=armyMen(a),rz=!!r.rueckzug;
  for(const e of r.einheiten){const sp=E.tags[e.tag];if(!sp||e.np<=0)continue;const q=Math.max(0,Math.min(1,(e.rest+e.geflohen)/e.np))*(rz&&e.seite===0?.92:1);
    if(sp.mil){np+=sp.men;rest+=sp.men*q;}else{let m=Math.round(sp.ref.men*q);if(m<unitStat(sp.f,sp.ref.r,sp.ref.v).men*.18)m=0;sp.ref.men=m;if(m>0&&e.kills>0){sp.ref.xp=(sp.ref.xp||0)+Math.min(60,e.kills*2);}}}
  a.units=a.units.filter(u=>u.men>0);
  const fh=r.feldherr?r.feldherr.map((f,s)=>s===sally?null:f):null;
  try{LOGB.schlacht(E.args,r);}catch(e){}
  eschAbbau();try{GSTUFE.sauber();}catch(e){}try{schlachtHeim(E.args);}catch(e){}
  try{B.ctx.a=a;eschGenSchicksal(B,fh);}catch(e){}
  const v=ausVerluste(ti,a,0,np?mann0(X)*(1-rest/np):0,weg);v.feind+=Math.max(0,m0-armyMen(a)-v.feind);
  removeEmpty();refreshOwnership();refresh();
  const gutAus=weg.length>0,gut=ich?gutAus:!gutAus;
  const titel=ich?gutAus?'Das Feuer brennt':'Der Ausfall ist gescheitert':gutAus?'Sie sind durchgebrochen':'Der Ausfall ist abgewehrt';
  addLog(`Ausfall in ${ausOrt(ti)}: ${weg.length?ausGName(weg)+' verbrannt':'das Gerät steht noch'}.`,true,gut?'good':'bad');
  ausBericht(ti,a,ich?'def':'bel',gut,titel,weg.length?'Verbrannt ist:':ich?'Eure Männer kamen nicht an das Gerät heran.':'Alles Gerät steht noch.',weg,v);
  try{B.done&&B.done();}catch(e){}}
const mann0=X=>X.mann;
{const _e=eschEnde;eschEnde=function(r){const E=ESCH;if(!E||E.fertig||!E.args.ausfall)return _e.apply(this,arguments);E.fertig=true;eschFeldherr=r.feldherr||null;try{ausEnde(E,r);}catch(e){console.warn('Ausfall-Ende',e);eschAbbau();refresh();}};}
{const _f=eschAbbruch;eschAbbruch=function(args){if(!args.ausfall)return _f.apply(this,arguments);eschAbbau();toast('Schlacht nicht verfügbar, der Ausfall wird berechnet');
  const r=ausRechne(args.ti,args.a,args.ausfall.wach),ich=args.playerAttacker;ausBericht(args.ti,args.a,ich?'def':'bel',ich?r.gut:!r.gut,'Der Ausfall ist vorbei',r.weg.length?'Verbrannt ist:':'Alles Gerät steht noch.',r.weg,r.v);args.done&&args.done();};}
/* ---------- Fragen an den Spieler ---------- */
let ausWart=0;
function ausZeigen(){ausWart=0;if(!S||!S.ausQ||!S.ausQ.length||S.over)return;
  if(!$('#modal').hidden||BATTLE||ESCH||busy){ausWart=setTimeout(ausZeigen,700);return;}
  const q=S.ausQ.shift(),ti=q.ti,a=getArmy(q.aid);
  if(q.mine){mineFrage(ti);return;}if(q.ueb){uebFrage(q);return;}if(q.dring){dringMeldung(ti);return;}
  if(q.bericht){const b=q.bericht;ausBericht(ti,a,'bel',b.gut,b.titel,b.satz,b.weg,b.v);return;}
  const s=siegeAt(ti);if(!a||!s||s.aid!==q.aid){ausZeigen();return;}
  const rechne=()=>{const r=ausRechne(ti,a,true);ausBericht(ti,a,'bel',!r.gut,r.gut?'Sie sind durchgebrochen':'Der Ausfall ist abgewehrt',r.weg.length?'Verbrannt ist:':'Alles Gerät steht noch.',r.weg,r.v);};
  showModal(`${belKopf('ausfall_wehr',S.turn+'_aus'+ti)}<h2>Ausfall aus ${esc(ausOrt(ti))}!</h2><p>${zahl(ausMann(ti))} Mann kommen durch die Nacht. Eure Wachen haben sie gesehen.</p><div class="ausg">${ausGeraet(ti).map(ausKarte).join('')}</div>`,
    [{label:'Berechnen',fn:rechne},{label:'Selbst führen',cls:'primary',fn:()=>ausSchlacht(ti,a,false,true)}]);}
function ausMelden(){if(!ausWart&&S&&S.ausQ&&S.ausQ.length)ausWart=setTimeout(ausZeigen,400);}
{const _r=refresh;refresh=function(){const r=_r.apply(this,arguments);try{ausMelden();}catch(e){}return r;};}
{const _a=afterAction;afterAction=function(){const r=_a.apply(this,arguments);try{ausMelden();}catch(e){}return r;};}
/* ---------- Bilder (Paket pk_belag3 und was später dazukommt) ----------
   Erst der Kulturraum des Spielers, dann die Zeit: eigenes Bild des Raums, sonst das Bild Orient/Indien/Ostasien (für alle Zeiten), sonst Europa je Epoche. */
function belBild(motiv){try{const c=facCul(S.player),z=ep()>=4?'nap':eraOf(ep())+'1',e1=eraOf(ep())+'1',raum=kulRaum(S.player,eraOf(ep())),
    reg=raum&&raum!=='nord'?c==='indigen'&&techRegion(S.player)==='and'?'and':raum:null,
    grp={orient:'orient',afrika:'orient',steppe:'orient',indien:'indien',china:'ostasien',japan:'ostasien',korea:'ostasien',sea:'ostasien'}[reg];
  return[reg&&`ev_${motiv}_${reg}_${e1}`,grp&&`ev_${motiv}_${grp}_${e1}`,grp&&`ev_${motiv}_${grp}_m1`,`ev_${motiv}_${z}`,`ev_${motiv}_${e1}`].find(n=>n&&PKOF[n])||null;}catch(e){return null;}}
/* Kopfbild einer Seite; solange das Paket lädt, steht das Ersatzbild da und wird nachgetauscht (data-sys) */
function belKopf(motiv,seed,ersatz){const n=belBild(motiv);if(!n)return heroHtml(ersatz||'siege',seed,true);const u=pkUrl(n);if(u)return`<div class="ephero evhero" style="background-image:url('${u}')"></div>`;
  const h=heroHtml(ersatz||'siege',seed,true);return h.replace('<div ',`<div data-sys="${n}" `);}
setTimeout(()=>{try{pkLoad('pk_belag3');}catch(e){}},9000);
function ausKann(pi){const s=ausAn()&&S.prov[pi].owner===S.player&&siegeAt(pi);return!!(s&&!s.aus&&S.prov[pi].gar>=6);}
function ausBefehl(pi){if(!ausKann(pi))return;const a=getArmy(S.sieges[pi].aid);
  const los=selbst=>{const merk=Math.random()<ausWache(pi,a);if(selbst){ausSchlacht(pi,a,true,merk);return;}
    const r=ausRechne(pi,a,merk);ausBericht(pi,a,'def',r.gut,!merk?'Überrascht!':r.gut?'Das Feuer brennt':'Der Ausfall ist gescheitert',!merk?'Im Lager hat niemand etwas bemerkt.':r.gut?'Die Wachen waren wach, aber nicht schnell genug.':'Die Wachen standen bereit.',r.weg,r.v);};
  const B=[{label:'Abbrechen',cancel:true,fn:()=>{}},{label:'Berechnen',fn:()=>los(false)}];if(lagerSelbst(a,pi))B.push({label:'Selbst führen',cls:'primary',fn:()=>los(true)});
  const G=ausGeraet(pi),nurKorn=G.every(k=>k==='vorrat');
  showModal(`${belKopf(belBild('ausfallblick')?'ausfallblick':'ausfall',S.turn+'_aus'+pi)}<h2>Ausfall befehlen</h2><p><b>${nurKorn?'Im Lager vor der Stadt liegen ihre Vorräte. Verbrennt sie!':'Das steht im Lager vor der Stadt. Verbrennt es!'}</b></p><p>${zahl(ausMann(pi))} Mann gehen nachts hinüber, nur einmal in dieser Belagerung.</p><div class="ausg">${ausGeraet(pi).map(ausKarte).join('')}</div>`,B);}
{const _o=lOrt;lOrt=function(pi){let h=_o.apply(this,arguments);try{if(ausKann(pi))h=h.replace('<div class="lsym">','<div class="lsym">'+lSym('gewalt','Ausfall','ausfall',{an:true}));}catch(e){console.warn('Ausfall',e);}return h;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lt="ausfall"]');if(!b||UI.sel==null)return;e.stopPropagation();e.preventDefault();AUDIO.sfx('click');ausBefehl(UI.sel);},true);
{const st=document.createElement('style');st.textContent=`.ausg{display:flex;justify-content:center;gap:12px;margin:12px 0}.ausg figure{margin:0;width:128px;text-align:center}.ausg i{display:block;height:100px;background:center/contain no-repeat}.ausg figcaption{font-size:15px}`;document.head.appendChild(st);}
