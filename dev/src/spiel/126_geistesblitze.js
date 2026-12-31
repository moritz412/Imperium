/* ===================== Forschung mit Geistesblitzen (31.12., von Moritz freigegeben) =====================
   Zwei Wege: die Bedingung am Thema (EUR in 006, 60 Themen) und Ereignisse im Spiel (BLZ_E), die ein passendes offenes Thema beflügeln (Kosten ×0,6 wie bisher).
   Zwischen zwei Blitzen liegen mindestens BLZ_PAUSE Runden; ohne Anlass kommt keiner. Dazu Querverbindungen: Wissen aus einem anderen Bereich macht ein Thema 15 % leichter.
   Gilt für alle Reiche im freien Spiel; Geschichten und Mehrspieler behalten eurekaRound. Merker F.blz={t:letzte Runde,q:[[Anlass,Runde]],e:{Anlass:Runde}}. */
const blzAn=()=>!!(S&&!S.scen&&!S.mp);
const BLZ_PAUSE=6,BLZ_FRISCH=9,BLZ_RUHE=12;
/* t = Anlass im Moment, w = Weg dorthin (Forschungsseite), c = Wissensgebiete (t.cat), der Reihe nach */
const BLZ_E={
  seesieg:{t:'Nach dem Sieg zur See',w:'Ein Sieg zur See',c:['see','pulv','geld']},meer:{t:'Dein Meer lehrt dich den Handel',w:'Ein Meer beherrschen',c:['see','geld']},
  strom:{t:'Der Strom ist gebändigt',w:'Einen Strom beherrschen',c:['land','bau']},defwin:{t:'Der Angriff ist abgewehrt',w:'Einen Angriff abwehren',c:['fest','mil']},
  siege:{t:'Die Mauern sind gefallen',w:'Eine Belagerung gewinnen',c:['fest','bau','pulv']},cavwin:{t:'Die Reiter haben entschieden',w:'Ein Sieg der Reiterei',c:['kav','mil']},
  win:{t:'Lehren aus der Schlacht',w:'Eine Schlacht gewinnen',c:['mil','pulv']},conq:{t:'Neues Land will regiert sein',w:'Einen Ort erobern',c:['staat','glaube','wiss']},
  seuche:{t:'Ärzte suchen nach der Ursache',w:'',c:['wiss','land']},exil:{t:'Ein Gelehrter flieht an deinen Hof',w:'',c:['wiss','staat']},
  china:{t:'Kaufleute aus China bringen Papier',w:'Handel mit China',c:['wiss','geld']},karawane:{t:'Eine Karawane bringt fremdes Wissen',w:'Eine Karawanserei bauen',c:['geld','see','wiss']}};
function blzEreignis(f,k){if(!blzAn()||!BLZ_E[k])return;const F=S.fac[f];if(!F||!F.alive)return;const B=F.blz||(F.blz={}),Q=B.q||(B.q=[]);if(!Q.some(x=>x[0]===k))Q.push([k,S.turn]);}
/* Passendes offenes Thema: erst das gerade erforschte, dann das günstigste je Gebiet */
function blzThema(f,cats){const F=S.fac[f],E=F.eur||{};for(const c of cats){const L=TECHS.filter(t=>!t.rep&&!t.wende&&t.cat===c&&!E[t.id]&&techAvail(f,t));if(!L.length)continue;return L.find(t=>F.res&&F.res.id===t.id)||L.sort((a,b)=>(b.ep||0)-(a.ep||0)||a.cost-b.cost)[0];}return null;}
/* Gelehrte im Exil: Fällt eine Stadt mit Bibliothek, fliehen sie zum freundlichsten Nachbarn oder Partner des Verlierers */
function blzExil(){if(S.blzT===S.turn)return;S.blzT=S.turn;S.prov.forEach((P,i)=>{if(P.flip!==S.turn||!(P.b&&P.b.library>0)||P.owner==='frei')return;const o=P.flipFrom;if(!o||o==='frei'||!S.fac[o])return;let b=null,bv=-1e9;
    for(const x of rivals(o)){if(x==='horde'||x===P.owner||!alive(x)||atWar(o,x)||!inContact(o,x))continue;const v=relation(x,o)+(sharesBorder(o,x)?20:0);if(v>bv){bv=v;b=x;}}if(b&&bv>-10)blzEreignis(b,'exil');});}
function blzZustand(f){const B=S.fac[f].blz||(S.fac[f].blz={}),Z=B.z||(B.z={}),e=ep();
  if(Z.china!==e&&facCul(f)!=='chinesisch'&&rivals(f).some(x=>facCul(x)==='chinesisch'&&dip(f,x).trade&&dip(f,x).st!=='war')){Z.china=e;blzEreignis(f,'china');}
  if(Z.karawane!==e&&(nB(f,'karawanserei')>=1||goldCaravan(f)>0)){Z.karawane=e;blzEreignis(f,'karawane');}}
function blzRunde(f){if(f==='horde')return;const F=S.fac[f],B=F.blz||(F.blz={});F.eur=F.eur||{};B.e=B.e||{};try{blzExil();blzZustand(f);}catch(e){console.warn('Blitz',e);}
  B.q=(B.q||[]).filter(x=>S.turn-x[1]<=BLZ_FRISCH);if(B.t!=null&&S.turn-B.t<BLZ_PAUSE||S.turn<3)return;
  for(const x of B.q.slice().reverse()){const k=x[0];if(B.e[k]!=null&&S.turn-B.e[k]<BLZ_RUHE)continue;const t=blzThema(f,BLZ_E[k].c);if(!t)continue;B.q.splice(B.q.indexOf(x),1);B.e[k]=S.turn;blzGib(f,t,BLZ_E[k].t);return;}
  const L=Object.keys(EUR).filter(id=>{const t=TECH_BY[id];return t&&!F.eur[id]&&techAvail(f,t)&&eurDa(f,id);}).map(id=>TECH_BY[id]).sort((a,b)=>(b.ep||0)-(a.ep||0)||a.cost-b.cost);if(L.length)blzGib(f,L[0],EUR[L[0].id][0]);}
function blzGib(f,t,anlass){const F=S.fac[f];F.eur[t.id]=S.turn;F.blz.t=S.turn;F.blz.n=(F.blz.n||0)+1;if(f!==S.player)return;addLog(`Geistesblitz: ${anlass}. ${tName(f,t)} kostet 40 % weniger Forschung.`,false,'good');BLZ_M={id:t.id,a:anlass};blzMelden();}

/* ---------- Querverbindungen: Ziel → [Quelle aus einem anderen Bereich] ---------- */
const QV={roads:'iron',citizenship:'coinage',siege:'architecture',trade:'writing',kettenhemd:'muehle',skriptorium:'kloster',kastelle:'gewoelbe',muenzreform:'kodex',
  plattenpanzer:'zuenfte',burgen:'gotik',staedtebuende:'lehnsrecht',universitaet:'messen',banken:'buchdruck',stehendesheer:'banken',bastionen:'barock',absolutismus:'stehendesheer',
  dampf:'aufklaerung',feldartillerie:'fabriken',festungsguertel:'kanaele',nation:'levee'};
const qvRabatt=(f,t)=>QV[t.id]&&blzAn()&&hasTech(f,QV[t.id])?.15:0;
const QV_B=['Heer','Land und Handel','Geist und Staat'];

/* ---------- Forschungsseite ---------- */
const BLZ_SY='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="blzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#e0ab52"/><stop offset="1" stop-color="#8a5f26"/></linearGradient></defs><g fill="url(#blzg)" stroke="#2a1c0a" stroke-width=".9" stroke-linejoin="round"><path d="M24 2c2 7 9 9 9 17 0 5-4 9-9 9s-9-4-9-9c0-4 3-6 5-9 0 3 1 5 2 6 2-4 3-8 2-14z"/><path d="M6 31h31c3 0 5-2 7-4 0 8-5 13-13 13H18C11 40 7 36 6 31z"/><path d="M17 40h14l3 5H14z"/></g></svg>';
const blzCatSy={mil:'krieg',kav:'hos',fest:'prov',pulv:'bruch',see:'trade',geld:'gold',land:'ware',wiss:'buch',staat:'brief',bau:'balken',glaube:'gb'};
const blzMarke=(f,t,s)=>blzAn()&&!t.rep&&s!=='da'&&s!=='aus'&&S.fac[f].eur&&S.fac[f].eur[t.id]?`<em class="blzm">${BLZ_SY}</em>`:'';
const blzStand=(f,id)=>{const n=EUR[id][2];if(n<2)return'';let h=0;try{h=EUR[id][1](f);}catch(e){}return`${zahl(Math.floor(Math.min(h,n)))} von ${zahl(n)}`;};
function blzDetail(f,t,s){if(t.rep||s==='da'&&!blzAn()||s==='aus')return'';const eu=EUR[t.id],hat=S.fac[f].eur&&S.fac[f].eur[t.id];if(!blzAn())return eu?`<p class="szm">${hat?'Geistesblitz: ':'Geht schneller mit: '}${esc(eu[0])}</p>`:'';
  const Z=[],q=QV[t.id],h=Object.keys(QV).filter(x=>QV[x]===t.id&&!hasTech(f,x)).map(x=>tName(f,TECH_BY[x]));
  if(s!=='da'){if(hat)Z.push(['Ein Geistesblitz macht es 40 % leichter',1]);else if(eu){const n=blzStand(f,t.id);Z.push([`Geistesblitz: ${eu[0]}${n&&!eurDa(f,t.id)?`, ${n}`:''}`,0]);}
    if(q)Z.push([hasTech(f,q)?`${tName(f,TECH_BY[q])} macht es 15 % leichter`:`${tName(f,TECH_BY[q])} würde es 15 % leichter machen`,hasTech(f,q)?1:0]);}
  if(h.length)Z.push([`Hilft auch bei ${h.join(' und ')}`,0]);
  return Z.map(([x,an])=>`<p class="blzd${an?' an':''}">${esc(x)}</p>`).join('');}
/* Womit der nächste Blitz gelingt: die zwei nächsten Bedingungen und ein Ereignis, das zur Lage passt */
function blzNaechste(f){const F=S.fac[f],E=F.eur||{},L=[];for(const id in EUR){const t=TECH_BY[id];if(!t||E[id]||!techAvail(f,t))continue;let h=0;try{h=EUR[id][1](f);}catch(e){}L.push({t,w:EUR[id][0],q:Math.min(1,h/EUR[id][2]),s:h>=EUR[id][2]?'Erfüllt, der Einfall reift':blzStand(f,id)});}
  L.sort((a,b)=>b.q-a.q||(b.t.ep||0)-(a.t.ep||0)||a.t.cost-b.t.cost);const O=L.slice(0,2),da=new Set(O.map(x=>x.t.id)),kr=rivals(f).some(x=>atWar(f,x)),own=provsOf(f),
    W=[['seesieg',kr&&(S.fleets||[]).some(x=>x.f===f)],['meer',own.some(i=>S.prov[i].b.port>0)&&!meerMeine(f).length],['strom',own.filter(i=>fluVon(i).length).length>1&&!FLU.some((x,i)=>fluHerr(i)===f)],['siege',kr],['defwin',kr],['china',facCul(f)!=='chinesisch'&&rivals(f).some(x=>facCul(x)==='chinesisch'&&knows(x)&&!dip(f,x).trade)],['conq',true]];
  for(const[k,an]of W){if(!an)continue;const t=blzThema(f,BLZ_E[k].c);if(!t||da.has(t.id))continue;O.push({t,w:BLZ_E[k].w,q:0,s:''});break;}return O;}
function blzLeiste(f){if(!blzAn()||KP())return'';let L=[];try{L=blzNaechste(f);}catch(e){console.warn('Blitz',e);}if(!L.length)return'';
  return`<div class="blzl"><b class="blzk">${BLZ_SY}<span>Der nächste Geistesblitz</span></b>${L.map(x=>`<button data-ft="${x.t.id}"><i>${SIEG(blzCatSy[x.t.cat]||'buch')}</i><span><b>${esc(x.w)}</b><small>${x.s?esc(x.s)+' · ':''}${esc(tName(f,x.t))}</small></span></button>`).join('')}</div>`;}

/* ---------- Der Moment: ein Bild, zwei Zeilen, vergeht von selbst ---------- */
let BLZ_M=null,BLZ_W=0;
function blzMelden(){if(!BLZ_W&&BLZ_M)BLZ_W=setTimeout(blzZeigen,900);}
function blzZeigen(){BLZ_W=0;if(!BLZ_M||!S||S.over)return;if(!$('#modal').hidden||SZ.auf||BATTLE||ESCH||busy||CITYV||!$('#start').hidden||S.momQ&&S.momQ.length||S.ausQ&&S.ausQ.length){BLZ_W=setTimeout(blzZeigen,900);return;}
  const x=BLZ_M,t=TECH_BY[x.id],f=S.player;BLZ_M=null;if(!t||hasTech(f,t.id))return;const n=belBild('geistesblitz'),u=n&&pkUrl(n)||evImg('gelehrte',S.turn);
  let el=document.getElementById('blz');if(el)el.remove();el=document.createElement('button');el.id='blz';el.innerHTML=`<i style="background-image:url('${u}')"></i><span><small>${esc(x.a)}</small><b>${esc(tName(f,t))}</b><em>${BLZ_SY}40 % leichter zu erforschen</em></span>`;
  el.onclick=e=>{e.stopPropagation();el.remove();openResearch(null,x.id);};document.body.appendChild(el);AUDIO.sfx('tech');setTimeout(()=>el.classList.add('weg'),5200);setTimeout(()=>el.remove(),5900);}
{const st=document.createElement('style');st.textContent=`
#blz{all:unset;box-sizing:border-box;cursor:pointer;position:fixed;z-index:57;left:calc(50% + 78px);top:calc(76px + env(safe-area-inset-top));width:min(620px,78vw);height:218px;transform:translateX(-50%);border-radius:12px;overflow:hidden;box-shadow:0 0 0 2px #c79a4c,0 0 60px #ffcf6a55,0 22px 60px #000b;animation:blzan .7s cubic-bezier(.2,.8,.3,1)}
#blz.weg{opacity:0;transition:opacity .6s}#blz i{position:absolute;inset:0;background:#241c12 50% 28%/cover;animation:blzzoom 6s ease-out forwards}#blz:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0d0a0700 20%,#0d0a07e8 74%);animation:blzlicht 1.300s ease-out}
#blz span{position:absolute;z-index:1;right:26px;bottom:24px;width:56%;text-align:right;text-shadow:0 1px 5px #000,0 0 16px #000}#blz small{display:block;font:500 17px/1.25 var(--ui-text);color:var(--ui-hell)}#blz b{display:block;font:700 31px/1.08 var(--ui-titel);color:#ffe9b8;margin:4px 0 6px}#blz em{display:flex;gap:7px;align-items:center;justify-content:flex-end;font:700 16.5px/1.2 var(--ui-titel);color:var(--ui-gold)}#blz svg{width:24px;height:24px}
@keyframes blzan{from{opacity:0;transform:translateX(-50%) translateY(-14px) scale(.96)}}@keyframes blzzoom{from{transform:scale(1.1)}}@keyframes blzlicht{from{background-color:#ffeebbcc}}@media (prefers-reduced-motion:reduce){#blz,#blz i,#blz:after{animation:none}}
body.kp #blz{left:50%;height:168px}.blzl{position:absolute;left:var(--l);right:calc(var(--r) + 346px);bottom:max(14px,env(safe-area-inset-bottom));height:66px;display:flex;gap:10px;align-items:stretch}#szene.fsz:has(.blzl){--c:clamp(42px,6vh,56px)}#szene.fsz:has(.blzl) .fszr{bottom:90px}
.blzk{flex:none;width:136px;display:flex;align-items:center;gap:8px;font:700 16.5px/1.12 var(--ui-titel);color:var(--ui-gold)}.blzk svg{width:38px;height:38px;flex:none}
#szene .blzl button{flex:1;min-width:0;display:flex;gap:9px;align-items:center;padding:4px 10px 4px 6px;border-radius:33px 8px 8px 33px;background:linear-gradient(90deg,#1d1812f0,#1d181290)}#szene .blzl button:active{filter:brightness(1.3)}.blzl i{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 32%,#3a3022,#15110b 72%);border:2px solid #8a6a38;box-sizing:border-box}.blzl i svg{width:30px;height:30px}
.blzl span{min-width:0}.blzl button b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font:700 16px/1.1 var(--ui-titel);color:var(--ui-elfenbein)}.blzl small{display:block;font:500 14.5px/1.2 var(--ui-text);color:var(--ui-beiwort);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.blzm{position:absolute;z-index:2;left:calc(50% + var(--c)*.2);top:calc(50% - var(--c)*.78);width:26px;height:26px;border-radius:50%;background:#1a1510;box-shadow:0 0 0 1.5px #e9c277,0 0 14px #ffcf6a;display:grid;place-items:center}.blzm svg{width:19px;height:19px}
#szene .fszd .in p.blzd{position:relative;padding-left:20px;font-size:16.5px;line-height:1.25;color:var(--ui-hell)}.blzd:before{content:'';position:absolute;left:2px;top:.36em;width:9px;height:9px;transform:rotate(45deg);border:1.5px solid #c79a4c}.blzd.an{color:#b5d694!important}.blzd.an:before{background:#c79a4c}`.replace('1.300s','1.3s');document.head.appendChild(st);}
