/* ===================== Freie Schlacht (v419, Wunsch Moritz 26.12.): Zeitalter, Art, Gelände und zwei Heere wählen, sofort kämpfen =====================
   Rechnet auf einer Wegwerf-Welt der gewählten Epoche. Solange FREI gesetzt ist, wird nichts gespeichert: laufende Feldzüge bleiben unberührt. */
let FREI=null;
{const _s=save;save=function(){return FREI?true:_s.apply(this,arguments);};const _c=cloudSave;cloudSave=function(){return FREI?Promise.resolve(false):_c.apply(this,arguments);};}
const FR_ART={feld:['Feldschlacht','ev_feldherr'],tor:['Vor der Stadt','conq'],sturm:['Stadt stürmen','siege'],halten:['Stadt verteidigen','grenzmark'],burg:['Burg','siege'],see:['Seeschlacht','naval_win']},
 FR_LAND={heimat:'Heimat',ebene:'Ebene',huegel:'Hügel',berg:'Gebirge',wald:'Wald',wueste:'Wüste',fluss:'Fluss'},FR_WET={klar:'Klar',regen:'Regen',nebel:'Nebel',schnee:'Schnee',hitze:'Hitze'},FR_FEST=['Einfach','Befestigt','Stark','Gewaltig'],FR_ORT=['Klein','Stadt','Großstadt'],FR_MAX=12;
/* Brücke im Feld (28.12.): Stein, wo man Bögen baute, sonst Holz */
function flussBr(cul,ti){const e=ep();return e>=3||/latein|byzant|griech|hellen/.test(cul)&&(e===0||e===2||roadLv(ti)>0)||/arab|pers|osman|chines|indisch/.test(cul)&&e>=1||e===2&&(S.prov[ti].b.market||0)>1?'stein':'holz';}
function freiGel(g,F,ti,att){delete g.lager;delete g.hinterhalt;g.kueste=false;g.fluss=undefined;g.wetter=F.wet;g.saat=(Math.random()*9e4)|0;
  const L={ebene:{typ:'plain',form:'ebene',wald:.12},huegel:{typ:'rough',form:'huegel',wald:.25},berg:{typ:'mountain',form:'pass',wald:.35,acker:0},wald:{typ:'rough',form:'huegel',klima:'wald',wald:.75,acker:0},wueste:{typ:'plain',klima:'wueste',wald:0,acker:0,flora:undefined},fluss:{typ:'plain',form:'ebene',fluss:{z:(Math.random()-.5)*12,fords:[-(50+Math.random()*50)],bruecken:[10+Math.random()*25],stil:flussBr((()=>{try{return facCul(S.prov[ti].owner)||'';}catch(e){return'';}})(),ti)}}}[F.land];if(L)Object.assign(g,L);
  if(F.wet==='schnee'&&g.klima!=='wueste')g.klima='schnee';else if(F.wet!=='schnee'&&g.klima==='schnee')g.klima='gemaessigt';   // gewähltes Wetter gilt, auch wenn auf der Karte Winter ist (29.12.)
  if(F.nacht)g.nacht={von:att?0:1};
  if(F.art==='feld'){g.mauer=undefined;return;}
  if(F.art==='burg'){g.mauer=undefined;g.fluss=undefined;g.typ='plain';g.form=undefined;if(g.klima==='wueste')g.klima='mittelmeer';g.burg={art:F.bauw||'hoehe',stufe:F.burg===2?2:1,seite:att?1:0,saat:1+((Math.random()*40)|0),schaden:0,vorrat:3};return;}   // Höhenburg (28.12.), nur Hochmittelalter
  const st=eschStil(ti),cu=(()=>{try{return facCul(S.prov[ti].owner)||'';}catch(e){return'';}})(),e=ep(),fe=[{},{graben:'graben'},{graben:'graben',turm:'schuetzen',tor:'doppel'},{graben:'wasser',turm:'geschuetz',tor:'torburg',wall:'hoch',innen:'zitadelle'}][F.fest],st_=F.art!=='tor';if(st_)g.fluss=undefined;
  g.mauer={plan:st==='ostasien_cn'||e===0&&(cu==='latein'||/griech|hellen/.test(cu)&&hash(S.turn||1,3)>.5),fest:fe,stil:st==='nordam'?undefined:st,seite:att?1:0,stufe:Math.min(3,F.fest+1),grad:F.fest+1,ep:e,art:st==='nordam'||e<=1&&!F.fest&&/kelt|german|nord|slaw|thrak|brit/.test(cu)?'holz':OST_C.includes(cu)?'orient':'stein',schaden:st_?.2:0};
  if(st_){g.mauer.sturm=true;g.mauer.ring=ringGeht(g.mauer);g.mauer.gross=F.ort|0;   /* große Stadt (27.12.), vorerst nur hier */g.mauer.geraet={lad:!!F.ger.lad,ram:!!F.ger.ram,tow:!!F.ger.tow&&e<=2&&fe.graben!=='wasser',bat:false};}}
const freiVoelker=()=>PLAYABLE.filter(f=>S.fac[f]&&S.fac[f].alive&&FACTIONS[f]&&provsOf(f).length&&f!=='horde').sort((a,b)=>FACTIONS[a].name.localeCompare(FACTIONS[b].name,'de'));
function freiTruppen(f){const e=ep(),c=facCul(f),O=[];for(const q of['spear','sword','missile','cav','art'])if(!((q==='cav'||q==='art')&&noHorse(f,q)))O.push({r:q});
  for(const k in VARIANTS){const V=VARIANTS[k];if(V.auf||e<V.ep||e>V.e1||(V.role==='cav'||V.role==='art')&&noHorse(f,V.role)||V.pp&&!V.pp.includes(facPid(f))||V.ohne&&V.ohne.includes(facPid(f))||V.nog&&V.nog.includes(c)||!V.g&&e<=3&&c==='indigen'||V.g&&!V.g.includes(c)&&!(V.fac&&V.fac.includes(f)))continue;O.push({r:V.role,v:k});}
  const o={sword:0,spear:1,missile:2,cav:3,art:4};return O.sort((a,b)=>o[a.r]-o[b.r]);}
const freiName=(f,u)=>{try{return unitStat(f,u.r,u.v).name;}catch(e){return u.v||u.r;}};
const freiVoll=(i,v)=>{const m=v&&VARIANTS[v].max;return!!m&&FRW.h[i].filter(u=>u.v===v).length>=m;};   // seltene Einheiten auch hier höchstens zweimal
function freiHeer(f){const T=freiTruppen(f).filter(x=>!(x.v&&VARIANTS[x.v].max)),w=q=>{const L=T.filter(x=>x.r===q);return L.length?L[Math.floor(Math.random()*L.length)]:null;};return['spear','spear','sword','sword','sword','missile','missile','cav','cav',ep()>=2?'art':'spear'].map(w).filter(Boolean).map(x=>({...x}));}
{const st=document.createElement('style');st.textContent=`#frei{position:fixed;inset:0;z-index:1200;color:#f3ead6;font:500 17px/1.3 'Alegreya Sans',sans-serif;background:#0d0a07;overflow:auto;-webkit-overflow-scrolling:touch}#frei[hidden]{display:none}
#frei .fbg{position:fixed;inset:0;background-size:cover;background-position:50% 30%;filter:brightness(.42) saturate(.9)}#frei .fv{position:fixed;inset:0;background:linear-gradient(#0d0a07b0,#0d0a0766 30%,#0d0a07e6 78%)}
#frei .fin{position:relative;max-width:1240px;margin:0 auto;padding:max(20px,env(safe-area-inset-top)) max(26px,env(safe-area-inset-right)) 104px max(26px,env(safe-area-inset-left))}
#frei button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}#frei button:focus-visible{outline:2px solid #ffdf9a;outline-offset:2px}
#frei h1{font:700 38px/1.1 Alegreya,serif;margin:0}#frei .fk{display:flex;justify-content:space-between;align-items:center;gap:20px}#frei .fk button{font:700 19px/46px Alegreya,serif;color:#e9c277}
#frei .fz{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:10px}#frei .fz>span{width:104px;color:#cbbd9f;font-size:17px}#frei .fz button{font:700 18px/44px Alegreya,serif;padding:0 13px;border-radius:8px;color:#e9dcc0}#frei .fz button.an{background:linear-gradient(#c79a4c,#9a6f2c);color:#1c1408}
#frei .fart{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:14px}#frei .fart button{height:104px;border-radius:10px;border:1px solid #6b5230;background-size:cover;background-position:50% 35%;display:flex;align-items:flex-end;padding:10px 12px;font:700 19px/1.1 Alegreya,serif;text-shadow:0 1px 6px #000,0 0 14px #000}#frei .fart button.an{border-color:#ffdf9a;box-shadow:0 0 0 2px #ffdf9a}
#frei .fh{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:20px}#frei .fvo{display:flex;align-items:center;gap:12px;min-height:56px;width:100%}#frei .fvo .crest{width:40px;height:46px;flex:none}#frei .fvo b{font:700 25px/1.1 Alegreya,serif;display:block}#frei .fvo small{color:#cbbd9f;font-size:16px}#frei .fvo i{margin-left:auto;font:700 17px/44px Alegreya,serif;color:#e9c277}
#frei .fu{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:8px}#frei .fu button,#frei .ftr button{position:relative;height:112px;border-radius:9px;border:1px solid #6b5230;background:#241b13 center 22%/cover no-repeat;overflow:hidden}#frei .fu button.leer{background:#17110b99;border:2px dashed #8a6a38;display:grid;place-items:center;font:400 34px/1 Alegreya,serif;color:#e9c277}
#frei .fu span,#frei .ftr span{position:absolute;left:0;right:0;bottom:0;padding:18px 7px 6px;font:700 15px/1.08 Alegreya,serif;text-align:center;background:linear-gradient(#0d0a0700,#0d0a07f0 60%);hyphens:auto;overflow-wrap:anywhere}
#frei .fun{position:fixed;left:0;right:0;bottom:0;padding:12px max(26px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(26px,env(safe-area-inset-left));display:flex;justify-content:space-between;align-items:center;gap:20px;background:linear-gradient(#0d0a0700,#0d0a07 45%)}#frei .fun p{margin:0;font:700 20px/1.2 Alegreya,serif;color:#e9c277}#frei .fun button{margin-left:auto;font:700 23px/58px Alegreya,serif;padding:0 42px;border-radius:10px;color:#1c1408;background:linear-gradient(#e0b562,#9a6f2c)}#frei .fun button[disabled]{opacity:.45}
#frei .fdr{position:fixed;inset:0;z-index:2;background:#0d0a07f2;padding:max(20px,env(safe-area-inset-top)) max(26px,env(safe-area-inset-right)) 30px max(26px,env(safe-area-inset-left));overflow:auto}#frei .ftr{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:12px;margin-top:16px}#frei .ftr button{height:140px}
#frei .ftr button:disabled{opacity:.4;cursor:default}#frei .fvl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px 18px;margin-top:14px}#frei .fvl button{display:flex;align-items:center;gap:12px;min-height:52px;font:700 19px/1.1 Alegreya,serif}#frei .fvl .crest{width:32px;height:37px;flex:none}
#frei .fss{display:flex;align-items:center;gap:20px;margin-top:14px}#frei .fss button{width:56px;height:56px;border-radius:50%;border:2px solid #8a6a38;text-align:center;font:400 34px/50px Alegreya,serif;color:#e9c277}#frei .fss b{font:700 40px/1 Alegreya,serif;min-width:52px;text-align:center}
@media(max-width:760px){#frei .fh{grid-template-columns:1fr}#frei .fart{grid-template-columns:repeat(2,minmax(0,1fr))}#frei h1{font-size:28px}}`;document.head.appendChild(st);}
const FR_GER={lad:'Leitern',ram:'Rammbock',tow:'Belagerungsturm'};
const FR_BURG={1:'Kleine Burg',2:'Volle Burg'},FR_BAUW={hoehe:'Höhenburg',ring:'Ringburg',castello:'Alcázar',donjon:'Donjon'},FR_ROLLE={0:'Stürmen',1:'Halten'};
const FRW={burg:1,bauw:'hoehe',bh:0,ger:{lad:true,ram:true,tow:false},e:0,art:'feld',land:'heimat',wet:'klar',nacht:false,fest:1,ort:0,v:[null,null],h:[[],[]],s:[4,4],wahl:null,txt:''};
function freiEl(){let e=$('#frei');if(!e){e=document.createElement('div');e.id='frei';e.hidden=true;document.body.appendChild(e);e.addEventListener('click',freiKlick);}return e;}
async function freiWelt(e){if(FRW.laedt)return;FRW.laedt=1;try{await freiWelt2(e);}finally{FRW.laedt=0;}}
async function freiWelt2(e){FRW.e=e;try{for(const t of SBODEN.values()){t.tex.dispose();t.mat.dispose();}SBODEN.clear();}catch(x){}   /* Stadtböden der vorigen Welt freigeben */
if(e!==2&&FRW.art==='burg')FRW.art='feld';const el=freiEl();el.hidden=false;el.innerHTML='<div class="fin"><h1>Die Zeit wird vorbereitet …</h1></div>';
  try{try{if(KIT_ON)loadKit(e);}catch(x){}if(!e)newGame('rom');else{if(!WORLDS_IDX)await loadWorlds();const f=WORLDS_IDX[e].facs[0].f;if(!prepWorld(e,f,await wjGet(e)))throw new Error('Welt');}}catch(x){console.warn('Freie Schlacht',x);toast('Dieses Zeitalter ließ sich nicht laden.');freiZu();return;}
  try{pkPreload();}catch(x){}try{refreshAdj();for(const f of PLAYABLE)applyPeople(f);applyEpochLook();}catch(x){console.warn('Freie Schlacht Aussehen',x);}
  const V=freiVoelker(),G=V.filter(f=>CINE_EU.includes(facCul(f))).sort((a,b)=>provsOf(b).length-provsOf(a).length);FRW.v=e?[G[0]||V[0],G[1]||V[1]]:['rom','karthago'];S.player=FRW.v[0];FRW.h=FRW.v.map(freiHeer);FRW.txt='';freiBau();for(const q of[900,2500,5000])setTimeout(()=>{if(FREI&&!el.hidden&&!ESCH)freiBau();},q);}
const freiKarte=(f,u,d,aus)=>`<button data-fr="${d}"${aus?' disabled':''} style="background-image:url('${PIC.unit(f,u.r,ep(),freiName(f,u),!!u.v)||''}')"><span lang="de">${trenn(esc(freiName(f,u)))}</span></button>`;
function freiBau(){const el=freiEl(),W=FRW,see=W.art==='see',Y=el.scrollTop,z=(t,o,a,k)=>`<div class="fz"><span>${t}</span>${Object.entries(o).map(([i,n])=>`<button data-fr="${k}:${i}" class="${String(a)===String(i)?'an':''}">${esc(n)}</button>`).join('')}</div>`;
  const bild=k=>k.startsWith('naval')?heroImg(k,1,true):k==='siege'?heroImg('siege',1,true):heroImg(k.startsWith('ev_')?k:'ev_'+k,1,true),st=W.art==='sturm'||W.art==='halten'||W.art==='tor';
  const seite=i=>{const f=W.v[i];return`<section><button class="fvo" data-fr="volk:${i}"><span class="crest" style="${cst(f)}"></span><span><b>${esc(FACTIONS[f].name)}</b><small>${i?'Gegner':'Du'}</small></span><i>Volk ändern</i></button>${see?`<div class="fss"><button data-fr="s-:${i}" aria-label="Weniger">−</button><b>${W.s[i]}</b><button data-fr="s+:${i}" aria-label="Mehr">+</button><span>${W.s[i]===1?'Schiff':'Schiffe'}</span></div>`:`<div class="fu">${Array.from({length:FR_MAX},(_,k)=>W.h[i][k]?freiKarte(f,W.h[i][k],`weg:${i}:${k}`):`<button class="leer" data-fr="plus:${i}" aria-label="Truppe hinzufügen">+</button>`).join('')}</div>`}</section>`;};
  let dr='';if(W.wahl){const[a,i]=W.wahl,f=W.v[i];dr=`<div class="fdr"><div class="fk"><h1>${a==='volk'?(i?'Wer ist dein Gegner?':'Welches Volk führst du?'):`Truppen für ${esc(FACTIONS[f].name)} (${W.h[i].length} von ${FR_MAX})`}</h1><button data-fr="zu">Fertig</button></div>${a==='volk'?`<div class="fvl">${freiVoelker().map(x=>`<button data-fr="nimm:${i}:${x}"><span class="crest" style="${cst(x)}"></span>${esc(FACTIONS[x].name)}</button>`).join('')}</div>`:`<div class="ftr">${freiTruppen(f).map(u=>freiKarte(f,u,`dazu:${i}:${u.r}:${u.v||''}`,freiVoll(i,u.v))).join('')}</div>`}</div>`;}
  el.innerHTML=`<div class="fbg" style="background-image:url('${bild(FR_ART[W.art][1])}')"></div><div class="fv"></div><div class="fin"><div class="fk"><h1>Freie Schlacht</h1><button data-fr="raus">Zum Hauptmenü</button></div>
   ${z('Zeitalter',Object.fromEntries(EPOCHS.map((x,i)=>[i,x.name])),W.e,'e')}<div class="fart"${W.e===2?' style="grid-template-columns:repeat(6,minmax(0,1fr))"':''}>${Object.entries(FR_ART).filter(([k])=>k==='burg'?W.e===2:k!=='see'||seeGeht()).map(([k,[n,b]])=>`<button data-fr="art:${k}" class="${W.art===k?'an':''}" style="background-image:linear-gradient(#0000 30%,#0009),url('${bild(b)}')">${n}</button>`).join('')}</div>
   ${see?'':z('Gelände',W.art==='burg'?Object.fromEntries(Object.entries(FR_LAND).filter(([k])=>k==='heimat'||k==='wald')):st&&W.art!=='tor'?Object.fromEntries(Object.entries(FR_LAND).filter(([k])=>k!=='fluss'&&k!=='berg')):FR_LAND,W.land,'land')+z('Wetter',FR_WET,W.wet,'wet').replace(/<\/div>$/,`<button data-fr="nacht:${W.nacht?0:1}" class="${W.nacht?'an':''}" aria-pressed="${W.nacht}" style="margin-left:22px">Bei Nacht</button></div>`)}${W.art==='burg'?z('Bauweise',FR_BAUW,W.bauw,'bauw')+z('Burg',FR_BURG,W.burg,'burg')+z('Du willst sie',FR_ROLLE,W.bh,'bh'):''}${st?z('Festung',FR_FEST,W.fest,'fest'):''}${W.art==='sturm'||W.art==='halten'?z('Ort',FR_ORT,W.ort,'ort'):''}${W.art==='sturm'||W.art==='halten'?`<div class="fz"><span>Gerät</span>${Object.entries(FR_GER).filter(([k])=>k!=='tow'||W.e<=2&&W.fest<3).map(([k,n])=>`<button data-fr="ger:${k}" class="${W.ger[k]?'an':''}" aria-pressed="${!!W.ger[k]}">${n}</button>`).join('')}</div>`:''}
   <div class="fh">${seite(0)}${seite(1)}</div></div><div class="fun">${W.txt?`<p>${esc(W.txt)}</p>`:''}<button data-fr="los"${see||W.h[0].length&&W.h[1].length?'':' disabled'}>In die Schlacht</button></div>${dr}`;el.scrollTop=Y;}
function freiKlick(ev){const b=ev.target.closest('[data-fr]');if(!b||b.disabled)return;const[a,x,y,v]=b.dataset.fr.split(':'),W=FRW;AUDIO.sfx('click');
  if(a==='raus'){freiZu();return;}if(a==='los'){freiLos();return;}if(a==='e'){if(+x!==W.e)freiWelt(+x);return;}
  if(a==='art'){const v=W.art;W.art=x;if(x!=='feld'&&x!=='tor'&&(W.land==='fluss'||W.land==='berg'))W.land='heimat';if(x==='burg'){if(W.land!=='wald')W.land='heimat';if(v!=='burg')freiBesatzung();}}else if(a==='bauw')W.bauw=x;else if(a==='burg'||a==='bh'){W[a]=+x;freiBesatzung();}else if(a==='land'||a==='wet')W[a]=x;else if(a==='nacht')W.nacht=x==='1';else if(a==='fest')W.fest=+x;else if(a==='ort')W.ort=+x;else if(a==='ger')W.ger[x]=!W.ger[x];
  else if(a==='volk'||a==='plus')W.wahl=[a,+x];else if(a==='zu')W.wahl=null;else if(a==='nimm'){if(y===W.v[1-x])W.v.reverse(),W.h.reverse();else{W.v[+x]=y;W.h[+x]=freiHeer(y);}W.wahl=null;S.player=W.v[0];}
  else if(a==='dazu'){if(W.h[+x].length<FR_MAX&&!freiVoll(+x,v))W.h[+x].push(v?{r:y,v}:{r:y});if(W.h[+x].length>=FR_MAX)W.wahl=null;}else if(a==='weg')W.h[+x].splice(+y,1);else if(a==='s+'||a==='s-')W.s[+x]=clamp(W.s[+x]+(a==='s+'?1:-1),1,10);
  freiBau();}
function freiBesatzung(){   // Burg: kleine Besatzung zu Fuß gegen ein Heer ohne schwere Geschütze, Verhältnis wie in den Probeläufen
  const W=FRW,d=W.bh?0:1;for(const i of[0,1]){const T=freiTruppen(W.v[i]).filter(x=>!(x.v&&VARIANTS[x.v].max)),w=q=>{const L=T.filter(x=>x.r===q);return L.length?{...L[Math.floor(Math.random()*L.length)]}:null;};W.h[i]=(i===d?(W.burg===2?['spear','sword','sword','sword','missile']:['spear','sword','missile','missile']):['spear','spear','sword','sword','sword','missile','missile'].concat(W.burg===2?['sword','spear']:[])).map(w).filter(Boolean);}}
function freiLos(){const W=FRW,el=freiEl();S.player=W.v[0];if(W.art==='see'){freiSee();return;}
  const hz=W.v.map((f,i)=>({id:900001+i,f,p:capitalOf(f),name:FACTIONS[f].name,mp:0,units:W.h[i].map(u=>newUnit(f,u.r,u.v))})),att=W.art!=='halten'&&!(W.art==='burg'&&W.bh),ti=hz[att?1:0].p??provsOf(W.v[att?1:0])[0];el.hidden=true;$('#start').hidden=true;
  try{eschStart({a:att?hz[0]:hz[1],ti,playerAttacker:att,lager:{foes:[att?hz[1]:hz[0]],bel:false,sally:false},done:()=>{},frei:{...W,ende(r){$('#start').hidden=false;el.hidden=false;if(r){const V=[0,1].map(s=>r.einheiten.filter(e=>e.seite===s).reduce((n,e)=>n+Math.max(0,e.np-e.rest-e.geflohen),0));W.txt=`${r.rueckzug?'Rückzug':r.sieg?'Sieg':'Niederlage'}. Gefallen: ${V[0]} eigene, ${V[1]} feindliche`;}freiBau();}}});}catch(x){console.warn('Freie Schlacht',x);el.hidden=false;$('#start').hidden=false;toast('Diese Schlacht ließ sich nicht beginnen.');}}
function freiSee(){const W=FRW,e=ep(),ost=f=>/chines|japan|korea|suedost/.test(facCul(f)),q=e>=2&&W.v.every(ost)?'5':e>=2?String(e):'',h=document.createElement('div');window.SEE_AUFTRAG={ort:'Freie Seeschlacht',spieler:0,seiten:W.v.map((f,i)=>({name:FACTIONS[f].name,mut:1,schiffe:Array.from({length:W.s[i]},(_,k)=>({n:`${FACTIONS[f].name} ${roman(k+1)}`,men:1,hull:1}))}))};
  h.id='seeRahmen';h.style.cssText='position:fixed;inset:0;z-index:9000;background:#39464c';h.innerHTML=`<iframe src="staedte/see/index.html?g=${GFX.q==='leicht'?'niedrig':GFX.q==='hoch'?'hoch':'mittel'}&saat=${(Math.random()*9e4)|0}${q?'&ep='+q:''}" title="Seeschlacht" allow="autoplay; fullscreen" style="border:0;width:100%;height:100%"></iframe>`;document.body.appendChild(h);let erg=null;
  const hoer=ev=>{if(ev.source!==h.querySelector('iframe').contentWindow||!ev.data)return;if(ev.data.typ==='seeschlacht'){erg=ev.data;return;}if(ev.data.typ!=='seeschlacht-zurueck')return;removeEventListener('message',hoer);h.remove();window.SEE_AUFTRAG=null;W.txt=erg?(erg.sieg?'Sieg zur See':'Niederlage zur See'):'';freiBau();};addEventListener('message',hoer);}
function freiZu(){const el=freiEl();el.hidden=true;el.innerHTML='';FREI=null;S=null;try{resetPeople();}catch(e){}try{showStart();}catch(e){location.reload();}}
/* Nach einem Grafikabsturz (073): Freie Schlachten stehen in keinem Spielstand. Der Aufbau wird gemerkt, „Weiterspielen“ führt zurück in die Auswahl mit denselben Heeren. */
function freiMerken(){if(!FREI||!ESCH||!ESCH.args.frei||!ESCH.args.frei.h||!FRW.h[0].length)return false;const{laedt,wahl,txt,...W}=FRW;sessionStorage.setItem(GWEG+'.frei',JSON.stringify(W));return true;}
async function freiWeiter(){let W=null;try{W=JSON.parse(sessionStorage.getItem(GWEG+'.frei')||'null');sessionStorage.removeItem(GWEG+'.frei');}catch(e){}if(!W)return false;
  FREI=1;S=null;await freiWelt(W.e);if(!FREI)return false;Object.assign(FRW,W,{wahl:null,txt:'Die letzte Schlacht brach ab. Dein Aufbau ist noch da.'});S.player=FRW.v[0];freiBau();return true;}
$('#freiBtn').addEventListener('click',()=>{AUDIO.sfx('click');FREI=1;S=null;freiWelt(FRW.e);});

/* ===================== Berühmte Schlachten und Belagerungsreihe (28.12., Moritz 27.12.) =====================
   Jede Schlacht ist nur ein Datensatz: Er richtet eine Wegwerf-Welt ein (FREI, nichts wird gespeichert) und startet die Strecke der Freien Schlacht
   mit festen Werten. Keine eigenen Kampfregeln, KI und Balance bleiben. Gespeichert werden nur die Medaillen.
   heer: 'rolle[:variante][*anzahl]' je Einheit, m = Mannstärke mal Faktor. verst: Entsatz (t Sekunden, rand aus Sicht von Seite 0: 'rechts' = links im Bild).
   gold/silber: höchster Anteil eigener Gefallener für die Medaille; jeder Sieg gibt mindestens Bronze. */
const RUHM=[
 {id:'gaugamela',n:'Gaugamela',art:'feld',ep:0,jahr:-331,saison:2,ti:'adiabene',ort:'Gaugamela',bild:'battle_win_pers_a1',grad:2,
  du:{f:'makedonien',p:'makedonien',c:'griechisch',fh:'Alexander',heer:'spear:phalanx*3 spear:hoplit sword cav*3 missile:speerw',m:1.1},
  er:{f:'seleukiden',p:'perser',c:'persisch',name:'Persien',fh:'Dareios',heer:'cav:wagen*2 cav:harch cav sword*2 spear:hoplit missile*2',m:1.12},
  gel:{typ:'plain',form:'ebene',klima:'steppe',wald:.02,acker:0},wet:'hitze',
  text:'Alexander trifft auf das weit größere Heer des Großkönigs Dareios III. Ein Stoß seiner Reiterei gegen die Mitte entschied die Schlacht, Dareios floh.',lage:'Offene Ebene ohne Deckung. Persien hat Sichelwagen und viel Reiterei.',ziel:'Zerschlage das persische Heer.',gold:.25,silber:.45},
 {id:'cannae',n:'Cannae',art:'feld',ep:0,jahr:-216,saison:1,ti:'daunien',ort:'Cannae',bild:'hist_cannae_x1',grad:2,
  du:{f:'karthago',p:'karthago',c:'punisch',fh:'Hannibal',heer:'spear:libyer*2 sword:langschw*2 sword:scutar cav:numid*2 cav missile:balear',m:1.35},
  er:{f:'rom',p:'rom',c:'latein',fh:'Paullus',heer:'sword:manipel*3 spear:socii*3 cav missile:speerw',m:0.9},
  gel:{typ:'plain',form:'ebene',klima:'mittelmeer',wald:.03,acker:.15},wet:'hitze',
  text:'Hannibal stand einem weit größeren römischen Heer gegenüber. Er ließ die Mitte zurückweichen und schloss die Flügel zur Umfassung.',lage:'Flaches Land. Rom ist zahlreicher, du hast die bessere Reiterei.',ziel:'Umfasse und schlage Rom.',gold:.25,silber:.45},
 {id:'talas',n:'Am Talas',art:'feld',ep:1,jahr:751,saison:1,ti:'kasachen',ort:'Talas',bild:'battle_win_china_m1',grad:1,
  du:{f:'araber',p:'abbasiden',c:'arabisch',name:'Abbasiden',fh:'Ziyad ibn Salih',heer:'cav:khurasani*2 cav spear*2 sword*2 missile*2',m:1},
  er:{f:'slawen',p:'tang',c:'chinesisch',name:'Tang-China',fh:'Gao Xianzhi',heer:'spear*3 sword*2 missile*3 cav',m:1.05},
  verst:{s:0,t:110,rand:'ruecken',n:'Die Karluken',c:'steppe',p:'uiguren',heer:'cav:harch*2'},
  gel:{typ:'plain',form:'huegel',klima:'steppe',wald:.06,acker:0},wet:'klar',
  text:'Abbasiden und Tang stritten um die Vorherrschaft in Mittelasien. Die Karluken wechselten während der Schlacht die Seite und entschieden sie gegen China.',lage:'Steppe am Fluss Talas. Die Karluken greifen später im Rücken des Feindes ein.',ziel:'Halte stand und schlage das Tang-Heer.',gold:.25,silber:.45},
 {id:'hastings',n:'Hastings',art:'feld',ep:2,jahr:1066,saison:2,ti:'belgae_b',ort:'Hastings',bild:'vk_k3_schildwall_x1',grad:2,
  du:{f:'makedonien',p:'nordleute',c:'keltisch',name:'Normandie',fh:'Wilhelm',heer:'cav:feudal*3 spear:sergeant*2 sword missile*3',m:.95},
  er:{f:'briten',p:'angelsachsen',c:'britisch',name:'Angelsachsen',fh:'Harald',heer:'spear:fyrd*4 sword:husk*3 missile',m:1.6},
  gel:{typ:'rough',form:'huegel',klima:'gemaessigt',wald:.18,acker:.1},wet:'klar',
  text:'Herzog Wilhelm griff König Haralds Schildwall auf einem Höhenzug an. Erst als die Reihen aufbrachen, fiel die Entscheidung; Harald starb in der Schlacht.',lage:'Der Gegner steht oben. Schützen und Reiter müssen den Wall lockern.',ziel:'Brich den Schildwall.',gold:.3,silber:.5},
 {id:'panipat',n:'Panipat',art:'feld',ep:3,jahr:1526,saison:0,ti:'delhi',ort:'Panipat',bild:'in_akbar_4',grad:1,def:1,
  du:{f:'osmanen',p:'mogul',c:'persisch',name:'Babur',fh:'Babur',gun:1,heer:'art*2 missile*3 cav:harch*2 spear*2',m:1.2},
  er:{f:'rom',p:'lodi',c:'indisch',name:'Sultanat Delhi',fh:'Ibrahim Lodi',heer:'cav:elef2 cav:sowar*2 sword*2 spear*2 missile',m:1.2},
  gel:{typ:'plain',form:'ebene',klima:'steppe',wald:.05,acker:.1},wet:'hitze',
  text:'Babur, ein Nachfahre Timurs, schlug den zahlenmäßig weit überlegenen Sultan von Delhi mit Geschützen und Reitern. Der Sieg legte den Grund für das Mogulreich.',lage:'Weite Ebene. Der Sultan bringt Elefanten, du hast Kanonen.',ziel:'Halte die Linie und vertreibe den Gegner.',gold:.25,silber:.45},
 {id:'nagashino',n:'Nagashino',art:'feld',ep:3,jahr:1575,saison:1,ti:'owari',ort:'Nagashino',bild:'in_nobunaga_3',grad:1,def:1,
  du:{f:'syrakus',p:'oda',c:'japanisch',name:'Oda',fh:'Nobunaga',gun:1,heer:'missile*4 spear*3 sword cav',m:1},
  er:{f:'samniten',p:'takeda',c:'japanisch',name:'Takeda',fh:'Katsuyori',heer:'cav*4 sword*2 spear*2 missile',m:.85},
  gel:{typ:'rough',form:'huegel',klima:'gemaessigt',wald:.3,acker:.2,fluss:{z:-4,fords:[-70,-10,55]}},wet:'klar',
  text:'Takeda Katsuyori belagerte die Burg Nagashino. Oda Nobunaga und Tokugawa Ieyasu kamen zum Entsatz und empfingen seine Angriffe mit Arkebusen hinter Palisaden.',lage:'Ein Bach mit Furten trennt die Heere. Deine Schützen sind die Stärke.',ziel:'Halte dem Ansturm stand.',gold:.25,silber:.45},
 {id:'tondibi',n:'Tondibi',art:'feld',ep:3,jahr:1591,saison:0,ti:'gao',ort:'Tondibi',bild:'battle_win_afrika_m1',grad:2,
  du:{f:'karthago',p:'songhai',c:'afrikanisch',name:'Songhai',fh:'Askia Ishaq',heer:'cav*3 spear*3 missile*2 sword',m:1.15},
  er:{f:'rom',p:'marokko',c:'berber',name:'Marokko',fh:'Dschudar Pascha',gun:1,heer:'missile*3 art cav*2 spear',m:1.15},
  gel:{typ:'plain',form:'ebene',klima:'wueste',wald:0,acker:0},wet:'hitze',
  text:'Ein kleines marokkanisches Heer mit Feuerwaffen zog durch die Sahara gegen das Reich Songhai. Bei Tondibi schlug es die Übermacht; hier kannst du die Geschichte wenden.',lage:'Offenes Land am Niger. Du hast mehr Männer, der Gegner Gewehre und Geschütze.',ziel:'Überrenne die Schützenreihe.',gold:.3,silber:.5},
 {id:'waterloo',n:'Waterloo',art:'feld',ep:4,jahr:1815,saison:1,ti:'nervier',ort:'Waterloo',bild:'sc_hundert_x1',grad:2,def:1,
  du:{f:'briten',p:'grossbritannien',c:'britisch',fh:'Wellington',heer:'spear*4 missile:jaeger sword:grenad cav art*2',m:1},
  er:{f:'makedonien',p:'frankreich_kaiser',c:'franzoesisch',name:'Frankreich',fh:'Napoleon',heer:'spear:garde spear*3 sword cav:kuerass*2 art*2',m:1},
  verst:{s:0,t:150,rand:'rechts',n:'Blüchers Preußen',c:'deutsch',p:'preussen',heer:'spear*2 cav'},
  gel:{typ:'rough',form:'huegel',klima:'gemaessigt',wald:.15,acker:.45},wet:'regen',
  text:'Wellington hielt einen Höhenrücken gegen Napoleons Angriffe. Am Nachmittag griffen Blüchers Preußen in der französischen Flanke ein.',lage:'Du hältst die Höhe. Die Preußen kommen von links.',ziel:'Halte aus, bis der Feind weicht.',gold:.25,silber:.45},

 /* ---- Belagerungsreihe, in zeitlicher Folge ---- */
 {id:'handan',n:'Handan',art:'halten',ep:0,jahr:-258,saison:2,ti:'henan',ort:'Handan',bild:'vg_tang_2_x1',grad:1,
  du:{f:'illyrer',p:'zhao',c:'chinesisch',name:'Zhao',fh:'Zhao Sheng',heer:'spear*3 sword*2 missile*3',m:1},
  er:{f:'boier',p:'qin',c:'chinesisch',name:'Qin',fh:'Wang Ling',heer:'spear*3 sword*3 missile*2',m:1},
  verst:{s:0,t:200,rand:'hinten',n:'Entsatz aus Wei und Chu',p:'chu',heer:'spear sword missile'},
  fest:1,mauer:{grad:2,stufe:2,schaden:.15},ger:{lad:true,ram:true},gel:{typ:'plain',klima:'gemaessigt',wald:.12},wet:'klar',
  text:'Qin belagerte die Hauptstadt von Zhao fast drei Jahre lang. Heere aus Wei und Chu brachten schließlich die Rettung.',lage:'Stadt in der Ebene. Entsatz kommt, wenn du lange genug hältst.',ziel:'Halte die Stadt.',gold:.3,silber:.55},
 {id:'syrakus',n:'Syrakus',art:'sturm',ep:0,jahr:-212,saison:0,ti:'syrakus',ort:'Syrakus',bild:'in_hannibal_4',grad:2,
  du:{f:'rom',p:'rom',c:'latein',fh:'Marcellus',heer:'sword:manipel*5 spear:socii*2 missile:speerw*2',m:1.25},
  er:{f:'syrakus',p:'syrakus',c:'griechisch',fh:'Epikydes',heer:'spear:hoplit*2 missile*2 sword',m:.85},
  fest:2,mauer:{grad:3,stufe:2,fest:{turm:'geschuetz'},schaden:.4},ger:{lad:true,ram:true,tow:true},gel:{typ:'rough',klima:'mittelmeer',wald:.1},wet:'klar',
  text:'Rom belagerte Syrakus, dessen Verteidiger Geschütze und Maschinen des Archimedes einsetzten. Erst 212 v. Chr. drang Marcellus in die Stadt ein.',lage:'Starke Mauer, Türme mit Geschützen.',ziel:'Nimm den Markt.',gold:.3,silber:.55},
 {id:'ansi',n:'Ansi',art:'halten',ep:1,jahr:645,saison:2,ti:'liaodong',ort:'Ansi',bild:'vg_goguryeo_1_x1',grad:2,
  du:{f:'syrakus',p:'goguryeo',c:'koreanisch',name:'Goguryeo',fh:'Festungsherrn',heer:'spear*3 missile*3 sword*2',m:1},
  er:{f:'samniten',p:'tang',c:'chinesisch',name:'Tang-China',fh:'Taizong',heer:'spear*3 sword*3 missile*2 cav',m:1},
  fest:2,mauer:{grad:2,stufe:3,fest:{graben:'graben',turm:'schuetzen'},schaden:.2},ger:{lad:true,ram:true,tow:true},gel:{typ:'rough',form:'huegel',klima:'wald',wald:.45},wet:'klar',
  text:'Kaiser Taizong kam mit dem Heer der Tang vor die Bergfestung Ansi. Die Verteidiger hielten auch einem aufgeschütteten Erdwall stand, und vor dem Winter zogen die Tang ab.',lage:'Hohe Mauer im Bergland. Der Gegner bringt viel Gerät.',ziel:'Halte die Festung, bis die Zeit um ist.',gold:.3,silber:.55},
 {id:'gaillard',n:'Château Gaillard',art:'burg',ep:2,jahr:1204,saison:0,ti:'kaleter',ort:'Château Gaillard',bild:'siege_m1',grad:3,burg:2,
  du:{f:'makedonien',p:'frankreich',c:'franzoesisch',name:'Frankreich',fh:'Philipp',heer:'spear*3 sword*4 missile*2',m:1.25},
  er:{f:'briten',p:'england',c:'britisch',name:'England',fh:'Roger de Lacy',heer:'spear sword*2 missile',m:.9},
  gel:{klima:'gemaessigt',wald:.25},wet:'klar',
  text:'Richard Löwenherz hatte die Burg über der Seine bauen lassen. Philipp II. belagerte sie monatelang und nahm sie 1204 Werk für Werk.',lage:'Höhenburg mit Höfen hintereinander. Jeder Hof muss einzeln fallen.',ziel:'Erobere die Burg.',gold:.3,silber:.55},
 {id:'azcapotzalco',n:'Azcapotzalco',art:'sturm',ep:2,jahr:1428,saison:1,ti:'tenochtitlan',ort:'Azcapotzalco',bild:'in_dreibund_1',grad:1,
  du:{f:'rom',p:'azteken',c:'indigen',name:'Mexica',fh:'Itzcóatl',heer:'sword:jaguar*3 spear*3 missile*2 sword',m:1.2},
  er:{f:'karthago',p:'azteken',c:'indigen',name:'Tepaneken',farbe:'#a0522d',fh:'Maxtla',heer:'spear*2 missile*2 sword',m:.9},
  fest:1,mauer:{grad:2,stufe:2,schaden:.2},ger:{lad:true,ram:true},gel:{typ:'plain',klima:'gemaessigt',wald:.12},wet:'klar',
  text:'Tenochtitlan und Texcoco erhoben sich gegen die Tepaneken, die das Hochtal von Mexiko beherrschten. Mit dem Fall ihrer Stadt begann der Aufstieg des Dreibunds.',lage:'Mauern aus Stein im Hochtal. Nur Leitern und Rammbalken.',ziel:'Nimm den Platz der Stadt.',gold:.3,silber:.55},
 {id:'konstantinopel',n:'Konstantinopel',art:'halten',ep:2,jahr:1453,saison:0,ti:'byzantion',ort:'Konstantinopel',bild:'in_suleiman_3',grad:3,
  du:{f:'makedonien',p:'rhomaeer',c:'griechisch',name:'Byzanz',fh:'Konstantin',heer:'spear*3 sword*2 missile*3',m:1},
  er:{f:'osmanen',p:'osmanen',c:'steppe',name:'Osmanen',fh:'Mehmed',gun:1,heer:'missile:janits*2 sword*3 spear*3 missile',m:1},
  fest:2,mauer:{grad:3,stufe:3,art:'stein',fest:{graben:'graben',turm:'schuetzen',tor:'doppel',wall:'dick'},schaden:.3},ger:{lad:true,ram:true},batterie:1,gel:{typ:'plain',klima:'mittelmeer',wald:.08},wet:'klar',
  text:'Sultan Mehmed II. belagerte die Stadt mit großen Geschützen. Sie fiel im Mai 1453, Kaiser Konstantin XI. starb bei der Verteidigung.',lage:'Starke Mauern, wenige Verteidiger. Der Gegner hat schwere Kanonen.',ziel:'Halte die Stadt.',gold:.35,silber:.6},
 {id:'wien',n:'Wien',art:'halten',ep:3,jahr:1683,saison:2,ti:'pannonien',ort:'Wien',bild:'battle_win_n2',grad:2,
  du:{f:'makedonien',p:'habsburg',c:'deutsch',name:'Österreich',fh:'Starhemberg',gun:1,heer:'spear*2 missile*3 sword art',m:1},
  er:{f:'osmanen',p:'osmanen',c:'steppe',name:'Osmanen',fh:'Kara Mustafa',gun:1,heer:'missile:janits*2 sword*3 spear*2 art',m:1},
  verst:{s:0,t:240,rand:'hinten',n:'Sobieskis Entsatzheer',c:'polnisch',p:'polen',heer:'cav:husar*2 sword'},
  fest:2,mauer:{grad:3,stufe:3,schaden:.35},ger:{lad:true,ram:true},batterie:1,gel:{typ:'plain',klima:'gemaessigt',wald:.15},wet:'regen',
  text:'Zwei Monate lang hielt Wien der Belagerung durch das Heer Kara Mustafas stand. Dann kam das Entsatzheer unter König Jan III. Sobieski.',lage:'Bastionen, aber schon angeschlagen. Entsatz ist unterwegs.',ziel:'Halte die Stadt, bis Hilfe kommt.',gold:.3,silber:.55},
 {id:'saragossa',n:'Saragossa',art:'halten',ep:4,jahr:1808,saison:1,ti:'ilergeten',ort:'Saragossa',bild:'siege_n1',grad:2,
  du:{f:'karthago',p:'spanien',c:'iberisch',name:'Spanien',fh:'Palafox',heer:'spear*3 missile:voltig*3 sword art',m:1},
  er:{f:'makedonien',p:'frankreich_kaiser',c:'franzoesisch',name:'Frankreich',fh:'Lefebvre',heer:'spear*3 sword:grenad*2 missile art*2',m:1},
  fest:1,mauer:{grad:3,stufe:2,schaden:.3},ger:{lad:true,ram:true},batterie:1,gel:{typ:'plain',klima:'mittelmeer',wald:.08},wet:'hitze',
  text:'Bürger, Bauern und Soldaten verteidigten Saragossa gegen Napoleons Truppen, die im August 1808 abzogen. Erst eine zweite Belagerung zwang die Stadt 1809 zur Übergabe.',lage:'Schwache alte Mauern, viele entschlossene Verteidiger.',ziel:'Halte die Stadt.',gold:.3,silber:.55}];

const RUHM_KEY='imperium.ruhm',RUHM_MED=['','Bronze','Silber','Gold'],RUHM_GRAD=['','Leicht','Mittel','Schwer'];
const ruhmLesen=()=>{try{const m=JSON.parse(localStorage.getItem(RUHM_KEY)||'{}');return m&&typeof m==='object'?m:{};}catch(e){return{};}};
function ruhmMerken(id,stufe){const m=ruhmLesen();if(stufe>(m[id]|0)){m[id]=stufe;try{localStorage.setItem(RUHM_KEY,JSON.stringify(m));}catch(e){}}}
const RUHM_UI={tab:'feld',blatt:null,erg:null,laedt:0};
const ruhmBelag=s=>s.art!=='feld';
/* Heer aus der Kurzschrift */
const ruhmHeer=(f,s,m)=>s.split(' ').flatMap(t=>{const[rv,n]=t.split('*'),[r,v]=rv.split(':');return Array.from({length:+n||1},()=>{const u=newUnit(f,r,v);u.men=Math.round(u.men*(m||1));return u;});});
function ruhmVolk(S_,d){const F=S.fac[d.f];Object.assign(F,{people:d.p,culO:d.c,alive:true,born:true,gun:!!d.gun});delete F.cul;applyPeople(d.f);if(d.name)FACTIONS[d.f].name=d.name;if(d.farbe)FACTIONS[d.f].color=d.farbe;}
/* Werte der Schlacht nach dem Aufbau der Freien Schlacht überschreiben */
{const _g=freiGel;freiGel=function(g,F,ti,att){_g(g,F,ti,att);const z=F.szen;if(!z)return;g.saat=1000+RUHM.indexOf(z)*97;if(z.gel)Object.assign(g,z.gel);if(z.art==='feld'&&!(z.gel&&z.gel.fluss))g.fluss=undefined;
  if(z.art==='feld')g.dorf=undefined;g.kueste=false;
  if(g.mauer&&z.mauer){Object.assign(g.mauer,z.mauer);if(g.mauer.sturm){g.mauer.ring=ringGeht(g.mauer);if(z.batterie)g.mauer.geraet.bat=true;}}
  if(g.burg)g.burg.saat=7;};}
/* Entsatz und Belagerungsbatterie: zusätzliche Einheiten, gleiche Bauart wie in der Kampagne */
function ruhmExtra(einheiten,z,a,feind){
  const V=z.verst;if(V){const d0=V.s?z.er:z.du,f=d0.f,ga=V.s?feind:a;ruhmHeer(f,V.heer,d0.m).forEach((u,k)=>{const d=eschDesc({ref:u,f,ga},V.s);Object.assign(d,{tag:'entsatz'+k,x:0,z:V.s?120:-120,verst:{t:V.t,rand:V.rand,grp:V.s+'_9',heer:V.n}});if(V.c)d.kultur=V.c;if(V.p)d.stamm=V.p;einheiten.push(d);});}
  if(z.batterie){const sd=z.art==='halten'?1:0,f=(sd?z.er:z.du).f;einheiten.push({s:sd,volk:f,...eschVolk(f),kultur:facCul(f),rolle:'art',variante:'kanone',epoche:ep(),mann:40,name:'Belagerungsbatterie',tag:'batterie',minFig:8,x:sd?88:-88,z:sd?48:-48,mult:{atk:1,def:1,mor:10}});}}
const ruhmStufe=(z,r)=>{if(!r||!r.sieg||r.rueckzug)return{stufe:0,anteil:0};let n=0,g=0;for(const e of r.einheiten)if(e.seite===0){n+=e.np;g+=Math.max(0,e.np-e.rest-e.geflohen);}const a=n?g/n:0;return{stufe:a<=z.gold?3:a<=z.silber?2:1,anteil:a};};

// Eigene Gemälde (29.12.) ersetzen die Ersatzbilder; lädt eines nicht, bleibt das bisherige
const RUHM_ALT={};for(const z of RUHM){const n=`ruhm_${z.id}_x1`;if(PKOF[n]){RUHM_ALT[n]=z.bild;z.bild=n;}}
function ruhmEl(){let e=$('#ruhm');if(!e){e=document.createElement('div');e.id='ruhm';e.hidden=true;document.body.appendChild(e);e.addEventListener('click',ruhmKlick);}return e;}
function ruhmBild(k){if(PKU[k])return PKU[k];const p=PKOF[k]||RUHM_PK[k];if(p){const zeig=()=>{const u=PKU[k]||RUHM_ALT[k]&&ruhmBild(RUHM_ALT[k]);if(u)document.querySelectorAll(`#ruhm [data-bild="${k}"]`).forEach(x=>x.style.backgroundImage=`url('${u}')`);};Promise.resolve(pkLoad(p)).then(zeig,zeig);}return'';}
const RUHM_PK={in_akbar_4:'in_n1',in_suleiman_3:'in_n1',in_nobunaga_3:'in_as',in_hannibal_4:'in_a',in_dreibund_1:'in_am',battle_win_n2:'pb_kampf',siege_m1:'pb_kampf',siege_n1:'pb_kampf',hist_cannae_x1:'pb_ev_x',sc_hundert_x1:'pb_sc'};
const ruhmBg=k=>{const u=ruhmBild(k);return`data-bild="${k}"${u?` style="background-image:url('${u}')"`:''}`;};
const ruhmSiegel=s=>s?`<span class="ru-rsieg s${s}"><i></i>${RUHM_MED[s]}</span>`:'';
const ruhmDu=z=>z.du.name||PEOPLE[z.du.p].name,ruhmEr=z=>z.er.name||PEOPLE[z.er.p].name;
function ruhmBau(){const el=ruhmEl(),U=RUHM_UI,M=ruhmLesen(),Y=el.scrollTop,bel=U.tab==='bel',L=RUHM.filter(z=>ruhmBelag(z)===bel),naechst=bel?L.find(z=>!M[z.id]):null,zahl=b=>{const l=RUHM.filter(z=>ruhmBelag(z)===b);return`${l.filter(z=>M[z.id]).length}/${l.length}`;};
  let bl='';const z=U.blatt&&RUHM.find(x=>x.id===U.blatt);
  if(z){const E=U.erg;bl=`<div class="ru-rblatt"><i class="ru-rbg" ${ruhmBg(z.bild)}></i><div class="ru-rtext">${E?`<p class="ru-rerg ${E.stufe?'sieg':''}">${E.stufe?`Sieg ${ruhmSiegel(E.stufe)}`:E.rueckzug?'Rückzug':'Niederlage'}${E.stufe?`<small>${Math.round(E.anteil*100)} % eigene Gefallene</small>`:''}</p>`:''}
     <em>${fmtYear(z.jahr)}</em><h1>${esc(z.n)}</h1><h2>Du: ${esc(ruhmDu(z))} · Gegner: ${esc(ruhmEr(z))}</h2><p>${esc(z.text)}</p>
     <dl><dt>Lage</dt><dd>${esc(z.lage)}</dd><dt>Ziel</dt><dd>${esc(z.ziel)}</dd><dt>Schwierigkeit</dt><dd><span class="ru-rpkt">${[1,2,3].map(i=>`<i class="${i<=z.grad?'an':''}"></i>`).join('')}</span>${RUHM_GRAD[z.grad]}</dd><dt>Gold</dt><dd>Sieg mit höchstens ${Math.round(z.gold*100)} % Gefallenen</dd></dl>
     <div class="ru-rknopf"><button class="ru-rlos" data-r="los:${z.id}">${E?'Noch einmal':'In die Schlacht'}</button><button data-r="zu">Zurück</button></div></div></div>`;}
  el.innerHTML=`<div class="ru-rin"><div class="ru-rkopf"><h1>Berühmte Schlachten</h1><button data-r="raus">Zum Hauptmenü</button></div>
   <div class="ru-rtabs"><button data-r="tab:feld" class="${bel?'':'an'}">Feldschlachten <small>${zahl(false)}</small></button><button data-r="tab:bel" class="${bel?'an':''}">Belagerungsreihe <small>${zahl(true)}</small></button></div>
   <div class="ru-rgrid">${L.map((z,i)=>`<button class="ru-rkarte${z===naechst?' naechst':''}${M[z.id]?' fertig':''}" data-r="karte:${z.id}"><i class="ru-rpic" ${ruhmBg(z.bild)}>${z===naechst?'<u>Als Nächstes</u>':''}${ruhmSiegel(M[z.id]|0)}</i><span><b>${bel?`<s>${i+1}</s>`:''}${esc(z.n)}</b><small>${fmtYear(z.jahr)}</small><em>Du: ${esc(ruhmDu(z))}</em></span></button>`).join('')}</div></div>${bl}`;el.scrollTop=Y;}
function ruhmKlick(ev){const b=ev.target.closest('[data-r]');if(!b||b.disabled||RUHM_UI.laedt)return;const[a,x]=b.dataset.r.split(':'),U=RUHM_UI;AUDIO.sfx('click');
  if(a==='raus'){ruhmZu();return;}if(a==='los'){ruhmLos(x);return;}
  if(a==='tab')U.tab=x;else if(a==='karte'){U.blatt=x;U.erg=null;}else if(a==='zu'){U.blatt=null;U.erg=null;}ruhmBau();}
function ruhmAuf(){FREI=1;S=null;Object.assign(RUHM_UI,{blatt:null,erg:null,laedt:0});ruhmEl().hidden=false;ruhmBau();}
function ruhmZu(){const e=ruhmEl();e.hidden=true;e.innerHTML='';freiZu();}
/* Wegwerf-Welt der Epoche (wie bei der Freien Schlacht), dann die beiden Völker und das Heer nach dem Datensatz */
async function ruhmWelt(e){try{for(const t of SBODEN.values()){t.tex.dispose();t.mat.dispose();}SBODEN.clear();}catch(x){}
  try{if(KIT_ON)loadKit(e);}catch(x){}if(!e)newGame('rom');else{if(!WORLDS_IDX)await loadWorlds();const f=WORLDS_IDX[e].facs[0].f;if(!prepWorld(e,f,await wjGet(e)))throw new Error('Welt');}
  try{pkPreload();}catch(x){}try{refreshAdj();for(const f of PLAYABLE)applyPeople(f);applyEpochLook();}catch(x){console.warn('Berühmte Schlacht Aussehen',x);}}
async function ruhmLos(id){const z=RUHM.find(x=>x.id===id),el=ruhmEl(),U=RUHM_UI;if(!z||U.laedt)return;U.laedt=1;U.blatt=id;U.erg=null;const k=el.querySelector('.ru-rlos');if(k){k.disabled=true;k.textContent='Die Heere sammeln sich …';}
  let stadtAlt=null,pi=-1;const zurueck=()=>{if(stadtAlt!=null&&PROV_DEF[pi])PROV_DEF[pi].city=stadtAlt;stadtAlt=null;};
  try{await ruhmWelt(z.ep);
    pi=PROV_DEF.findIndex(d=>d.id===z.ti);if(pi<0||!S.prov[pi])throw new Error('Ort '+z.ti);
    S.year=z.jahr;S.turn=40+z.saison;S.bdiff=startBDiff;const du=z.du,er=z.er;ruhmVolk(S,du);ruhmVolk(S,er);S.player=du.f;
    const att=z.art==='sturm'||z.art==='burg'||z.art==='feld'&&!z.def;S.prov[pi].owner=att?er.f:du.f;
    stadtAlt=PROV_DEF[pi].city;PROV_DEF[pi].city=z.ort;
    const hz=[du,er].map((d,i)=>({id:900001+i,f:d.f,p:pi,name:FACTIONS[d.f].name,mp:0,units:ruhmHeer(d.f,d.heer,d.m)}));
    hz.forEach((a,i)=>{const d=i?er:du;if(d.fh){a.gen=newGeneral(a.f);Object.assign(a.gen,{n:d.fh,tr:[]});}});
    const fest=z.fest==null?1:z.fest,ger={lad:false,ram:false,tow:false,...z.ger};
    el.hidden=true;$('#start').hidden=true;
    eschStart({a:att?hz[0]:hz[1],ti:pi,playerAttacker:att,lager:{foes:[att?hz[1]:hz[0]],bel:false,sally:false},done:()=>{},
      frei:{szen:z,art:z.art,e:z.ep,land:'heimat',wet:z.wet,nacht:false,fest,ort:0,ger,burg:z.burg||1,bh:0,
        extra:L=>ruhmExtra(L,z,hz[0],hz[1]),
        ende(r){zurueck();$('#start').hidden=false;el.hidden=false;U.laedt=0;if(r){const q=ruhmStufe(z,r);U.erg={...q,rueckzug:!!r.rueckzug};if(q.stufe)ruhmMerken(z.id,q.stufe);}else U.erg=null;ruhmBau();}}});
    const fb=document.querySelector('#flug .fbild');const fu=PKU[z.bild]||PKU[RUHM_ALT[z.bild]];if(fb&&fu)fb.style.backgroundImage=`linear-gradient(#0006 0,#0000 24%,#0000 45%,#000c 100%),url('${fu}')`;
    U.laedt=0;
  }catch(x){console.warn('Berühmte Schlacht',x);zurueck();U.laedt=0;el.hidden=false;$('#start').hidden=false;toast('Diese Schlacht ließ sich nicht beginnen.');ruhmBau();}}
{const st=document.createElement('style');st.textContent=`#ruhm{position:fixed;inset:0;z-index:1200;color:#f3ead6;font:500 17px/1.3 'Alegreya Sans',sans-serif;background:radial-gradient(circle at 50% -10%,#33281a,#0d0a07 65%);overflow:auto;-webkit-overflow-scrolling:touch}#ruhm[hidden]{display:none}
#ruhm button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}#ruhm button:focus-visible{outline:2px solid #ffdf9a;outline-offset:2px}
#ruhm h1{font:700 38px/1.1 Alegreya,serif;margin:0}#ruhm .ru-rin{max-width:1240px;margin:0 auto;padding:max(18px,env(safe-area-inset-top)) max(24px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left))}
#ruhm .ru-rkopf{display:flex;justify-content:space-between;align-items:center;gap:20px}#ruhm .ru-rkopf button{font:700 19px/46px Alegreya,serif;color:#e9c277}
#ruhm .ru-rtabs{display:flex;gap:10px;margin:12px 0 16px}#ruhm .ru-rtabs button{font:700 21px/48px Alegreya,serif;padding:0 22px;border-radius:10px;border:1px solid #6b5230;color:#e9dcc0}#ruhm .ru-rtabs button.an{background:linear-gradient(#c79a4c,#9a6f2c);color:#1c1408;border-color:#f3d58e}#ruhm .ru-rtabs small{font:500 16px 'Alegreya Sans',sans-serif;opacity:.8;margin-left:6px}
#ruhm .ru-rgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1fr;gap:16px}
#ruhm .ru-rkarte{display:flex;flex-direction:column;height:clamp(250px,37vh,330px);border-radius:12px;border:1px solid #6b5230;background:linear-gradient(#2e261d,#201a13);overflow:hidden;box-shadow:0 4px 14px #0008}
#ruhm .ru-rkarte.naechst{border-color:#ffdf9a;box-shadow:0 0 0 2px #ffdf9a,0 0 26px #ffcf6a66}
#ruhm .ru-rpic{position:relative;flex:1;min-height:0;background:#241b13 center 30%/cover no-repeat;font-style:normal}#ruhm .ru-rpic u{position:absolute;left:0;top:10px;text-decoration:none;font:700 15px/28px Alegreya,serif;padding:0 12px 0 10px;border-radius:0 8px 8px 0;background:linear-gradient(#ecc46c,#a5702a);color:#22170a}
#ruhm .ru-rkarte>span{display:block;padding:8px 12px 10px}#ruhm .ru-rkarte b{display:block;font:700 21px/1.15 Alegreya,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ruhm .ru-rkarte b s{text-decoration:none;color:#e9c277;margin-right:8px}#ruhm .ru-rkarte small{display:block;color:#cbbd9f;font-size:15px}#ruhm .ru-rkarte em{display:block;font-style:normal;color:#e9c277;font-size:16px}
#ruhm .ru-rsieg{display:inline-flex;align-items:center;gap:6px;font:700 15px/28px Alegreya,serif;padding:0 10px 0 4px;border-radius:15px;background:#140f0ae6;border:1px solid var(--mc);color:var(--mc)}#ruhm .ru-rsieg i{width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,var(--mc) 45%,#0006);box-shadow:inset 0 0 0 2px #0004}
#ruhm .ru-rsieg.s1{--mc:#c98a54}#ruhm .ru-rsieg.s2{--mc:#cfd6dc}#ruhm .ru-rsieg.s3{--mc:#f3cf6a}#ruhm .ru-rpic .ru-rsieg{position:absolute;right:8px;top:8px}
#ruhm .ru-rblatt{position:fixed;inset:0;z-index:2;background:#0a0806;overflow:auto}#ruhm .ru-rbg{position:fixed;inset:0;background:center 30%/cover no-repeat}#ruhm .ru-rbg:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0a0806f7 0,#0a0806e8 40%,#0a080633 75%,#0a080600)}
#ruhm .ru-rtext{position:relative;width:min(560px,100%);min-height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 34px max(24px,env(safe-area-inset-bottom)) max(40px,env(safe-area-inset-left))}
#ruhm .ru-rtext em{font-style:normal;color:#e9c277;font:700 19px Alegreya,serif}#ruhm .ru-rtext h1{font-size:48px;margin:2px 0}#ruhm .ru-rtext h2{font:700 21px/1.2 Alegreya,serif;color:#e9dcc0;margin:0 0 10px}#ruhm .ru-rtext p{margin:0 0 14px;font-size:19px;line-height:1.4}
#ruhm dl{display:grid;grid-template-columns:auto 1fr;gap:7px 16px;margin:0 0 20px;border-top:1px solid #8a6a38;padding-top:12px}#ruhm dt{color:#cbbd9f}#ruhm dd{margin:0}
#ruhm .ru-rpkt{display:inline-flex;gap:4px;margin-right:8px}#ruhm .ru-rpkt i{width:11px;height:11px;transform:rotate(45deg);border:1px solid #e9c277}#ruhm .ru-rpkt i.an{background:#e9c277}
#ruhm .ru-rknopf{display:flex;align-items:center;gap:22px}#ruhm .ru-rlos{font:700 23px/58px Alegreya,serif;padding:0 40px;border-radius:10px;color:#1c1408;background:linear-gradient(#e0b562,#9a6f2c)}#ruhm .ru-rlos[disabled]{opacity:.6}#ruhm .ru-rknopf button[data-r=zu]{font:700 19px/46px Alegreya,serif;color:#e9c277;padding:0 8px}
#ruhm .ru-rtext p.ru-rerg{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font:700 30px/1.2 Alegreya,serif;color:#d8a092}#ruhm .ru-rtext p.ru-rerg.sieg{color:#ffe3a3}#ruhm .ru-rerg small{font:500 16px 'Alegreya Sans',sans-serif;color:#cbbd9f}
@media(max-width:900px){#ruhm .ru-rgrid{grid-template-columns:repeat(2,minmax(0,1fr))}#ruhm h1{font-size:28px}}@media(max-height:500px){#ruhm .ru-rkarte{height:200px}#ruhm .ru-rtext{justify-content:flex-start}#ruhm .ru-rtext h1{font-size:30px}#ruhm .ru-rtext p{font-size:16px}}
@media(max-height:900px){#start #stMain .stmenu .stbig{min-height:66px}#start #stMain .stmenu .stbig.primary{min-height:80px}}`;document.head.appendChild(st);}
$('#ruhmBtn').addEventListener('click',()=>{AUDIO.sfx('click');ruhmAuf();});


/* v419: Wer beim Kriegsausbruch schon im Land des Gegners steht, lagert dort und kann die Stadt oder ein Heer angreifen. */
const imFeindland=()=>{try{if(!S||S.mp)return;for(const a of S.armies)if(a.f===S.player&&!a.boat&&a.st!=='belagern'&&a.inl!==a.p&&feindland(a.f,a.p)&&atWar(a.f,S.prov[a.p].owner))a.inl=a.p;}catch(e){}};
{const _d=declareWar;declareWar=function(){const r=_d.apply(this,arguments);imFeindland();return r;};const _s=selectArmy;selectArmy=function(){imFeindland();return _s.apply(this,arguments);};}
/* v419: Werft in der Leiste der Stadt. Vorher gab es den Schiffbau nur im Fenster einer schon vorhandenen Flotte. */
function werftZeigen(pi){const f=S.player,c=canBuildShip(f,pi),F=S.fleets.filter(x=>x.f===f&&x.p===pi)[0],n=F?F.n:0;
  showModal(`${heroHtml('naval_win',S.turn+'_w'+pi,true)}<h2>Werft von ${esc(PROV_DEF[pi].city)}</h2><p>${n?`${n} ${n===1?'Schiff liegt':'Schiffe liegen'} im Hafen.`:'Noch liegt kein Schiff im Hafen.'} Schiffe tragen Heere über See, schützen Händler und sperren feindliche Häfen.</p>${c.ok?'':`<p class="note">${esc(c.why||'Gerade nicht möglich.')}</p>`}`,
   [{label:'Schließen',cancel:true},...(F?[{label:'Zur Flotte',fn:()=>onFleetChip(F.id)}]:[]),{label:`Schiff bauen · ${shipCost(f)} Gold`,cls:c.ok?'primary':'',zu:!c.ok,fn:()=>{if(!canBuildShip(f,pi).ok){toast(canBuildShip(f,pi).why||'Gerade nicht möglich.');return;}buildShip(f,pi);AUDIO.sfx('build');refresh();werftZeigen(pi);}}]);}
LSYM.schiff='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d592"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="url(#g)" stroke="#2a1a0a" stroke-width="2.500" stroke-linejoin="round"><path d="M45 10h5v50h-5z"/><path d="M22 18c14 4 36 4 50 0 5 12 5 24 0 35-14 4-36 4-50 0 5-11 5-23 0-35z"/><path d="M8 58c10 5 24 6 40 6s30-1 38-8c3 4 3 8 0 10-3 12-12 18-22 18H32C20 84 11 76 8 58z"/><path d="M24 70l-9 18M38 72l-6 18M52 72l-3 18M66 72l1 17" fill="none" stroke="#b98a44" stroke-width="4" stroke-linecap="round"/></g></svg>');
{const _o=lOrt;lOrt=function(pi){let h=_o.apply(this,arguments);try{if(S.prov[pi].owner===S.player&&S.prov[pi].b.port>0&&!S.mp){const k=lSym('schiff','Schiffe','werft:'+pi).replace('data-lt=','data-werft="'+pi+'" data-x=');h=h.replace('<div class="lsym">','<div class="lsym">\u0001').replace(/\u0001((?:<button[\s\S]*?<\/button>){0,2})/,(m,a)=>a+k);if(innerWidth<1200)h=h.replace(/<button class="ls[^"]*" data-lt="heer:\d+"[\s\S]*?<\/button>/,'');}}catch(e){console.warn('Werft',e);}return h;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-werft]');if(!b||!S||busy)return;e.stopPropagation();e.preventDefault();AUDIO.sfx('click');werftZeigen(+b.dataset.werft);},true);

/* v420: Belagerung auf der Karte: von der ersten Runde an ein Ring aus Lagern, Schutzwänden, Leitern und Geschützen um die Stadt; der Turm wächst mit den Runden. */
// Wahrer Mauerverlauf einer Stadt (Weltkoordinaten): Radius je Richtung aus Umrissform, Drehung und Größe des Stadtmodells; ohne Modell der Kreis
const RIM_C=new Map();
function stadtRim(pi){const C=CAP[pi],q=CITY[pi];if(!C||!q)return null;const L=[].concat(q.dio||[],q.kit||[]);let m=null;for(const o of L)if(o&&o.traverse)o.traverse(x=>{if(!m&&x.geometry&&x.geometry.userData.boden&&x.geometry.userData.boden.RD)m=x;});if(!m){const W=(q.kit||[]).filter(x=>/^w_/.test(x.k));if(W.length<6)return null;const k=q.ksig+'|'+pi;if(RIM_C.has(k))return RIM_C.get(k);const A=new Float32Array(72);for(const x of W){const dx=x.x-C.x,dz=x.z-C.z,b=(Math.floor((Math.atan2(dz,dx)+6.28318)/6.28318*72)%72+72)%72;A[b]=Math.max(A[b],Math.hypot(dx,dz)+.03);}for(let n=0;n<144;n++){const i=n%72;if(!A[i])A[i]=A[(i+71)%72];}RIM_C.set(k,A);return A;}const k=m.uuid+m.geometry.uuid+m.scale.x;if(RIM_C.has(k))return RIM_C.get(k);
  m.updateWorldMatrix(true,false);const B=m.geometry.userData.boden,A=new Float32Array(72),v=new THREE.Vector3();for(let i=0;i<288;i++){const w=i/288*6.28318,s=B.RD*stadtRad(B.v,w);v.set(Math.cos(w)*s,0,Math.sin(w)*s).applyMatrix4(m.matrixWorld);const dx=v.x-C.x,dz=v.z-C.z,b=(Math.floor((Math.atan2(dz,dx)+6.28318)/6.28318*72)%72+72)%72;A[b]=Math.max(A[b],Math.hypot(dx,dz));}
  for(let n=0;n<72;n++)if(!A[n])A[n]=A[(n+71)%72]||A[(n+1)%72];if(RIM_C.size>200)RIM_C.clear();RIM_C.set(k,A);return A;}
function rimR(pi,w,rk){const A=stadtRim(pi);if(!A)return rk;const x=((w+12.56637)/6.28318*72)%72,a=Math.floor(x),k=x-a;return A[a]*(1-k)+A[(a+1)%72]*k;}
{const _c=campPt;campPt=function(ti,from){const p=_c(ti,from);try{const C=CAP[ti],w0=p?Math.atan2(p.z-C.z,p.x-C.x):0;if(stadtRim(ti))for(const da of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.3,-2.3])for(const d of[.20,.14]){const w=w0+da,q=rimR(ti,w,.3)+d,x=C.x+Math.cos(w)*q,z=C.z+Math.sin(w)*q;if(pidAt(x,z)===ti&&isLandTex(x,z))return{x,z};}}catch(e){}return p;};}
var STB={belagern:'belagern',fest:'lager',hinter:'lauer',gewalt:'gewalt',sammeln:'sammeln'};
LSYM.sammeln='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d592"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="url(#g)" stroke="#2a1a0a" stroke-width="2.500" stroke-linejoin="round"><path d="M45.500 6h5v84h-5z"/><path d="M30 14h36v30l-6-4-6 6-6-6-6 6-6-6-6 4z"/><circle cx="48" cy="8" r="5.500"/><path d="M4 66h18v-10l18 16-18 16V78H4zM92 66H74v-10L56 72l18 16V78h18z"/></g></svg>');
{const _k=mkSiegeCamp;mkSiegeCamp=function(ti,cityR){_k(ti,cityR);const s=siegeAt(ti),a=s&&getArmy(s.aid);if(!a)return;const C=CAP[ti],p=posOf(a)||campPt(ti,a.sFrom);if(!p)return;const w0=Math.atan2(p.z-C.z,p.x-C.x),e=ep(),sieht=(x,z)=>isLandTex(x,z)&&pidAt(x,z)===ti,run=s.t||0;
   const pt=(w,q)=>{const s=rimR(ti,w,cityR)+q-cityR;return[C.x+Math.cos(w)*s,C.z+Math.sin(w)*s];},blick=w=>Math.atan2(-Math.cos(w),-Math.sin(w));
   for(const da of[-1.15,1.15,-2.2,2.2]){const w=w0+da;for(const[dw,dr,k]of[[-.16,.23,0],[.16,.24,1],[0,.31,2]]){const[x,z]=pt(w+dw,cityR+dr);if(!sieht(x,z))continue;if(!mkM(campTent(a.f),.062,x,z,blick(w)+k*.7)){const q=mk(MKG.tent,k?MKM.tent2:MKM.tent,x,groundAt(x,z)+.025,z,.037,.05,.037);q.rotation.y=blick(w)+Math.PI/4;}}
     const[fx,fz]=pt(w,cityR+.235);if(sieht(fx,fz)){mkM('ff_feuer',.03,fx,fz,0);mkPlume(PLUME.feuer,fx,fz,.032,.038,8);}}
   for(let k=-7;k<=7;k++){const w=w0+k*.4;if(Math.abs(k)===1)continue;const[x,z]=pt(w,cityR+.10);if(!sieht(x,z))continue;const y=groundAt(x,z),h=blick(w);for(const o of[-.02,0,.02]){const b=mk(MKG.sbox,MKM.swood,x+Math.cos(h)*o,y+.017,z-Math.sin(h)*o,.017,.036+(k*k%3)*.003,.006);b.rotation.order='YXZ';b.rotation.y=h;b.rotation.x=-.2;}}
   if(e<=2){for(const da of[-.55,.55]){const w=w0+da,[x,z]=pt(w,cityR+.17);if(sieht(x,z))mkM(e===2?'sg_trebuchet':'sg_onager',e===2?.105:.066,x,z,blick(w)+Math.PI);}
     for(const da of[-.95,.95,1.6]){const w=w0+da,[x,z]=pt(w,cityR+.05);if(sieht(x,z))mkM('sg_leiter',.10,x,z,blick(w));}
     if(!siegeEq(a.f,ti).tow){const w=w0-.24,[x,z]=pt(w,cityR+.19);if(sieht(x,z)){mkM('sg_turm',.09+Math.min(3,run)*.03,x,z,blick(w));mkM('m_geruest',.075,x+.03,z,0);}}}
   else for(const da of[-.6,-.42,.42,.6]){const w=w0+da,[x,z]=pt(w,cityR+.17);if(sieht(x,z))mkM('art_kan',.055,x,z,blick(w)+Math.PI);}};}
{const _s=startSiege;startSiege=function(){const r=_s.apply(this,arguments);if(r)try{syncMarks();needRender=5;}catch(e){}return r;};}
