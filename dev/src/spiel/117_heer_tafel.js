/* ===================== Heerestafel (31.12., UI-Konzept Etappe 4) =====================
   Ersetzt das alte Heer- und Provinzblatt: Truppen als Bilder, Befehle in einer Spalte, Teilen und Tauschen auf derselben Seite.
   Seltene Befehle (auch die der Geschichten) werden weiter aus dem unsichtbaren Blatt gelesen und dort ausgelöst: nichts geht verloren, keine Regel ändert sich. */
const HT={id:null,i:-1,m:'',x:null,g:'',sel:new Set()};
// Was die Tafel oder die Leiste schon selbst zeigt
const HT_WEG=/^(move|cancelMove|prov|go|unpreview|army|stance|split|splitTog|splitDo|armyBack|mergeWith|xfer|xferU|storm|attackFrom|eqw|eqa|upg|retr|undoMove)$/;
const HT_GRUPPE={ret:'Gefolge',armGo:'Aufrüsten',plan:'Schlachtplan'};
const HT_SIEG={raub:'bruch',retreat:'acc',ring:'ring',bridge:'balken',unsiege:'frieden',plan:'buch',fzPick:'karte',fzEnd:'sperre',sldPick:'gold',trBuy:'ware',trDrop:'sperre',ret:'hos',armGo:'trib',fleet:'trade',embark2:'trade',clearGoal:'sperre',lager:'ring',fz:'karte'};
const htBild=(a,u)=>{const st=uStat(a.f,u);return PIC.unit(a.f,u.r,u.ep==null?ep():Math.min(u.ep,ep()),st.name,st.elite);};
// Das Blatt steht für dieses Heer (ohne Marschmodus, sonst fehlen Befehle)
function htBlatt(a){UI.army=a.id;UI.sel=a.p;UI.mode='army';UI.preview=null;UI.previewPt=null;renderSheet();}
function szHeer(id,m,x){const a=getArmy(id);if(!a||a.f!==S.player)return;if(HT.id!==id||!m&&HT.m){HT.i=-1;HT.sel=new Set();HT.g='';}HT.id=id;HT.m=m||'';HT.x=x==null?null:x;LTAB=null;
  if(!(SZ.auf&&SZ.el.classList.contains('hrsz'))){htBlatt(a);refresh();}htMalen();}
let HT_L=[],HT_HINWEIS=[];
function htMalen(){const a=getArmy(HT.id);if(!a){SZ.weg();return;}htBlatt(a);const B=$('#shBody');HT_L=blattKnoepfe(B,HT_WEG);
  HT_HINWEIS=[...new Set([...B.querySelectorAll('.siegebox,.fzline,p.note[style*="danger"]')].map(e=>{const k=e.cloneNode(true);k.querySelectorAll('button').forEach(y=>y.remove());return blattText(k.textContent);}).filter(Boolean))];
  const roll=SZ.auf&&SZ.el.classList.contains('hrsz')&&SZ.el.querySelector('.htb'),top=roll?roll.scrollTop:0;
  SZ.zeigen('hrsz'+(HT.m?' '+HT.m:''),htHtml(a),()=>{UI.mode='army';refresh();});SZ.el.querySelector('.htb').scrollTop=top;}
function htKarte(a,u,i,an,daten){const st=uStat(a.f,u),mx=unitStat(a.f,u.r,u.v).men||u.men;let auf=false;if(!HT.m)try{auf=canUpgrade(a.f,a,u).ok||retrainTargets(a.f,u).some(k=>canRetrain(a.f,a,u,k).ok)||(u.wpn||0)<2&&canEquip(a.f,a,u,'wpn').ok||(u.arm||0)<2&&canEquip(a.f,a,u,'arm').ok;}catch(e){}
  return`<button class="htu${an?' an':''}${st.rn?' regi':''}" ${daten} aria-pressed="${!!an}" aria-label="${esc(st.rn||st.name)}, ${u.men} Mann"><i style="background-image:url('${htBild(a,u)}');--v:${Math.round(100*clamp(u.men/mx,0,1))}%">${auf?'<em>+</em>':''}${st.rn?regBand(u):''}</i><b>${esc(st.rn||st.name)}</b><small>${u.men} Mann</small></button>`;}
function htEinheit(a,i){const u=a.units[i],st=uStat(a.f,u),rk=st.rank,R=RANKS[rk],nx=RANKS[rk+1],e=Math.min(u.ep==null?ep():u.ep,ep()),EQ=EQ_NAMES[e]||EQ_NAMES[0],K=[],why=[];
  const k=(t,c,d,sub)=>{if(!c.ok&&c.why&&!/^(Beste|Höchste) Stufe/.test(c.why))why.push(c.why);K.push(`<button class="htk" ${c.ok?d:'disabled'}><b>${esc(t)}</b><small>${sub?esc(sub):c.ok?`${c.cost} Gold`:esc(c.why||'')}</small></button>`);};
  const w=canEquip(a.f,a,u,'wpn'),ar=canEquip(a.f,a,u,'arm'),up=canUpgrade(a.f,a,u),I=up.I;
  if((u.wpn||0)<2)k('Bessere Waffen',w,'data-hte="eqw"');if((u.arm||0)<2)k('Bessere Rüstung',ar,'data-hte="eqa"');if(I.kind!=='max')k(blattText(I.label),up,'data-hte="upg"');
  for(const v of retrainTargets(a.f,u)){const c=canRetrain(a.f,a,u,v),n=VARIANTS[v].n;k('Zu '+n,c,`data-hte="retr" data-to="${v}"`,c.ok?`${retrainCost(a.f,u,v)} Gold, Stärke ${unitStat(a.f,u.r,v).str}`:c.why);}
  return`<div class="hte"><i style="background-image:url('${htBild(a,u)}')"></i><div class="htn"><h2>${esc(st.rn||st.name)}</h2><p>${esc(st.rn?st.name+', ':'')}${esc(st.label)}${st.elite?', Elite':''}${st.old?', veraltet':''}</p><p>${esc(R.n)}${nx?`, ${u.xp||0} von ${nx.xp} Erfahrung`:''}</p><p>${esc(EQ[0][u.wpn||0])}, ${esc(EQ[1][u.arm||0])}</p>${u.reg?`<p>${esc(blattText(regText(u)))}</p>`:''}</div><div class="htks">${K.join('')||'<p class="szm">Mehr ist hier nicht zu verbessern.</p>'}</div></div>`;}
function htGruppe(g){const L=HT_L.map((x,i)=>[x,i]).filter(q=>q[0].act===g);
  return`<div class="htg"><h2>${HT_GRUPPE[g]}</h2><div>${L.map(([x,i])=>`<button class="htk${x.act==='plan'&&getArmy(HT.id).plan===x.d.p?' an':''}" data-htb="${i}"${x.zu?' disabled':''}><b>${esc(x.n)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:x.act==='plan'&&PLANS[x.d.p]?`<small>${esc(PLANS[x.d.p].d)}</small>`:''}</button>`).join('')}</div></div>`;}
function htKnoepfe(a){const K=[],kn=(ico,n,d,o={})=>K.push(`<button class="htb1${o.zu?' zu':''}${o.an?' an':''}" ${d}${o.zu?` data-htz="${esc(o.zu)}"`:''}><i class="vic">${ico}</i><span><b>${esc(n)}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</span></button>`),bild=k=>`<img src="${LSYM[k]||pkUrl('ui_'+k)||`img/ui_${k}.webp`}" alt="">`;
  if(!a.boat){kn(SIEG('leute'),'Teilen','data-htm="teilen"',{zu:a.units.length>1?'':'Nur eine Einheit.'});
    for(const x of S.armies.filter(x=>x.f===a.f&&x.p===a.p&&x!==a&&!x.boat)){const passt=a.units.length+x.units.length<=armyMax(a.f);kn(SIEG('weiter'),'Tauschen',`data-htm="tauschen" data-x="${x.id}"`,{sub:x.name});if(passt)kn(SIEG('gb'),'Vereinen',`data-htv="${x.id}"`,{sub:'mit '+x.name});}}
  const da=new Set();HT_L.forEach((x,i)=>{if(HT_GRUPPE[x.act]){if(da.has(x.act))return;da.add(x.act);const cur=x.act==='plan'?PLANS[a.plan||'frontal'].n:'';kn(SIEG(HT_SIEG[x.act]),HT_GRUPPE[x.act],`data-htg="${x.act}"`,{sub:cur,an:HT.g===x.act});return;}
    const teil=x.n.split(' · ');kn(x.act==='lager'?bild('lager'):SIEG(HT_SIEG[x.act]||'brief'),teil[0],`data-htb="${i}"`,{sub:teil.slice(1).join(', ')||'',zu:x.zu?x.sub||'Das geht gerade nicht.':''});});
  return K.join('');}
function htHtml(a){const G=genOf(a),b=HT.m==='tauschen'?getArmy(+HT.x):null,mx=armyMax(a.f);if(HT.i>=a.units.length)HT.i=-1;
  const zustand=a.st&&STANCES[a.st]?STANCES[a.st].n:a.mp>0?'bereit':'ruht bis zur nächsten Runde';
  const reihe=(h,wer)=>a&&h.units.map((u,i)=>htKarte(h,u,i,HT.m==='teilen'?HT.sel.has(i):!HT.m&&HT.i===i,HT.m==='teilen'?`data-hts="${i}"`:HT.m==='tauschen'?`data-htx="${wer}:${i}"`:`data-htu="${i}"`)).join('');
  let mitte,unten,nav;
  if(HT.m==='tauschen'&&b){mitte=`<h3>${esc(a.name)}, ${a.units.length} von ${mx}</h3><div class="htr">${reihe(a,a.id)}</div><h3>${esc(b.name)}, ${b.units.length} von ${mx}</h3><div class="htr">${reihe(b,b.id)}</div>`;unten=`<div class="htf"><p>Tippe eine Truppe an: Sie wechselt ins andere Heer.</p><button class="szc" data-htm="">Fertig</button></div>`;nav='';}
  else if(HT.m==='teilen'){const n=HT.sel.size,ok=n&&n<a.units.length;mitte=`<div class="htr">${reihe(a,a.id)}</div>`;unten=`<div class="htf"><p>Wer zieht ins neue Heer?${n?` ${n} hier, ${a.units.length-n} bleiben bei ${esc(G.n)}.`:''}</p><button class="stl" data-htm="">Lieber nicht</button><button class="szc" data-htt${ok?'':' disabled'}>Neues Heer${n?` mit ${n}`:''}</button></div>`;nav='';}
  else{mitte=`<div class="htr">${reihe(a,a.id)}</div>`;unten=HT.g&&HT_L.some(x=>x.act===HT.g)?htGruppe(HT.g):HT.i>=0?htEinheit(a,HT.i):`<div class="htf"><p>${HT_HINWEIS.length?HT_HINWEIS.map(esc).join('<br>'):'Tippe eine Truppe an, um sie auszurüsten.'}</p></div>`;nav=htKnoepfe(a);}
  return`${hofGrund(evImg('feldherr','heer'))}<div class="fszk hfk"><div><h1>${esc(a.name)}</h1><p>${zahl(armyMen(a))} Mann, Stärke ${Math.round(armyPower(a))}, in ${esc(PROV_DEF[a.p].name)}, ${esc(zustand)}</p></div></div>
   <div class="htfh"><i>${genPortrait(a,'')}</i><b>${esc(G.n)}</b><small>${esc(G.tr.map(t=>GEN_TRAITS[t]?GEN_TRAITS[t].n:'').filter(Boolean).join(', ')||'Noch ohne Ruf')}</small></div>
   <section class="htm${nav?'':' breit'}"><div class="htb">${mitte}</div><div class="htu0 szg">${unten}</div></section>${nav?`<nav class="htn1">${nav}</nav>`:''}`;}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('hrsz'))return;const t=e.target.closest('button');if(!t||t.disabled||busy||t.matches('.szx'))return;const D=t.dataset,a=getArmy(HT.id);if(!a)return;
  if(D.htz){toast(D.htz);return;}AUDIO.sfx('click');
  if(D.htu!=null){HT.i=HT.i===+D.htu&&!HT.g?-1:+D.htu;HT.g='';}
  else if(D.htm!=null){HT.sel=new Set();HT.i=-1;HT.g='';szHeer(a.id,D.htm,D.x);return;}
  else if(D.hts!=null){const i=+D.hts;HT.sel.has(i)?HT.sel.delete(i):HT.sel.add(i);}
  else if(D.htt!=null){UI.splitSel=new Set(HT.sel);tun('splitDo');HT.sel=new Set();const n=getArmy(UI.army);HT.m='';HT.i=-1;if(n)HT.id=n.id;}
  else if(D.htx){const[w,i]=D.htx.split(':');UI.army=a.id;UI.xfer=+HT.x;tun('xferU',{a:w,i});}
  else if(D.htv){tun('mergeWith',{id:D.htv});HT.i=-1;}
  else if(D.hte){tun(D.hte,D.to?{i:HT.i,to:D.to}:{i:HT.i});}
  else if(D.htg){HT.g=HT.g===D.htg?'':D.htg;HT.i=-1;}
  else if(D.htb!=null){const x=HT_L[+D.htb];if(!x)return;
    // Was die Karte braucht oder ein eigenes Fenster öffnet, verlässt die Tafel
    if(/^(fzPick|sldPick|lager|unsiege|fleet|embark2|armGo)$/.test(x.act)){SZ.weg();htBlatt(a);blattTun(x);return;}
    blattTun(x);if(x.act==='retreat'){SZ.weg();return;}}
  if(SZ.auf&&SZ.el.classList.contains('hrsz'))htMalen();});

// ---------- Flotte: eigene Zeile in der Leiste ----------
let FL_L=[];
const flAn=()=>(UI.mode==='fleet'||UI.mode==='fsail')&&(S.fleets||[]).find(x=>x.id===UI.fleet)||null;
const FL_SIEG={fsail:'weiter',fexplore:'karte',ship:'ware',focean:'weiter',fport:'trade',fattack:'bruch',land:'acc'};
function lFlotte(fl){const mine=fl.f===S.player,T=SHIP_T[clamp(fl.e,0,4)];FL_L=mine?blattKnoepfe($('#shBody'),/^(prov|army|fleet)$/):[];
  const an=FL_L.filter(x=>x.act==='land'),sonst=FL_L.filter(x=>x.act!=='land');
  const k=(ico,n,d,zu)=>`<button class="ls${zu?' zu':''}" data-lt="${d}"${zu?` data-lz="${esc(zu)}"`:''}><i>${ico==='streife'?MEER_SYMB:SIEG(ico)}</i>${esc(n)}</button>`;
  const kurz={fsail:'Segeln',ship:'Schiff bauen',fexplore:'Erkunden'};
  return`<div class="lbild"><span class="crest" style="${cst(fl.f)}"></span></div><div class="lmitte"><div class="lname"><h2>${esc(fl.name)}</h2><span>${UI.mode==='fsail'?'Tippe auf dem Meer auf das Ziel':`${fl.n} ${esc(T.n)}, Zustand ${fl.hp} %`}</span></div><div class="lsym">${sonst.slice(0,5).map(x=>k(FL_SIEG[x.act]||'brief',kurz[x.act]||x.n.split(':')[0].split(' · ')[0],'fl:'+FL_L.indexOf(x),x.zu?x.sub||'Geht gerade nicht':'')).join('')}${an.length?k('acc','Anlanden','mehr:flotte'):''}${sonst.length>5?k('brief','Mehr','mehr:flotte'):''}</div></div><div class="lreihe"></div>`;}

// ---------- „Mehr hier“: seltene Befehle eines Orts (auch die der Geschichten) ----------
const ORT_WEG=/^(recruit|buy|buyn|buildmenu|build|modern|back|cityview|attackFrom|army|dip|regview|region|lvlup|stile|stnew|fam|eco|hof|realm|mission|story|storychoice|storyend|storyskip|scenbribe|hnrat|hnsold|rmlegion)$/;
let MH_L=[],MH_W='';
function ortMehr(pi){if(UI.mode!=='prov'||UI.sel!==pi)return[];try{return blattKnoepfe($('#shBody'),ORT_WEG);}catch(e){return[];}}
const MH_SIEG={rmbund:'gb',defect:'bruch',kb:'brief',fief:'vas',unfief:'vas',inq:'gb',movecap:'prov',post:'trade',messe:'ware',fest:'gb',prot:'nap',protoff:'sperre',aux:'leute',colonize:'prov',wonder:'ring',sway:'brief',spec:'buch',prof:'buch',gather:'leute',rally:'karte',unrally:'sperre',ship:'trade',fleet:'trade',landnahme:'prov',f3:'brief',amkcol:'prov',amkint:'vas',kind:'ring',land:'acc',cancelbuild:'sperre',cancelbuild2:'sperre'};
function szMehr(was){MH_W=was;const fl=was==='flotte'?flAn():null,pi=UI.sel;if(was==='ort'&&pi==null)return;
  MH_L=fl?blattKnoepfe($('#shBody'),/^(prov|army|fleet)$/):ortMehr(pi);if(!MH_L.length){SZ.weg();return;}
  const titel=fl?esc(fl.name):`Was noch in ${esc(PROV_DEF[pi].city)} geht`,alt=SZ.auf&&SZ.el.classList.contains('mrsz')&&SZ.el.querySelector('.mrg'),top=alt?alt.scrollTop:0;
  SZ.zeigen('mrsz',`${hofGrund(fl?evImg('haendler','see'):stzBild(pi))}${hofKopfzeile(titel,'')}<div class="mrg">${MH_L.map((x,i)=>{const t=x.n.split(' · ');return`<button class="szg${x.zu?' zu':''}" data-mr="${i}"><i class="vic">${SIEG(MH_SIEG[x.act]||'brief')}</i><span><b>${esc(t[0])}</b>${t.length>1?`<em>${esc(t.slice(1).join(', '))}</em>`:''}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span></button>`;}).join('')}</div>`,()=>refresh());SZ.el.querySelector('.mrg').scrollTop=top;}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('mrsz'))return;const b=e.target.closest('[data-mr]');if(!b||busy)return;const x=MH_L[+b.dataset.mr];if(!x)return;if(x.zu){toast(x.sub||'Das geht gerade nicht.');return;}AUDIO.sfx('click');
  if(/^(fsail|fleet|land|fport|focean|fattack|movecap|amkint|amkcol|wonder|inq|hauopen)$/.test(x.act)){SZ.weg();blattTun(x);return;}
  blattTun(x);if(SZ.auf&&SZ.el.classList.contains('mrsz'))szMehr(MH_W);});

{const st=document.createElement('style');st.textContent=`
.htfh{position:absolute;left:var(--l);top:108px;width:168px;text-align:center;text-shadow:0 1px 5px #000,0 0 12px #000}.htfh>i{display:block;width:160px;height:196px;margin:0 auto 10px;border-radius:80px 80px 10px 10px;border:3px solid var(--ui-bronze);overflow:hidden;background:#241c12;box-shadow:0 14px 30px #000c}.htfh img,.htfh canvas{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}.htfh b{display:block;font:700 21px/1.15 var(--ui-titel)}.htfh small{display:block;font-size:15px;line-height:1.25;color:var(--ui-hell);margin-top:4px}
.htm{position:absolute;left:calc(var(--l) + 188px);right:calc(var(--r) + 204px);top:100px;bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}.htm.breit{right:var(--r)}
.htb{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}.htb h3{text-shadow:0 1px 6px #000;margin:0 0 6px!important}.htr{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px 8px;margin-bottom:10px;padding:2px}
#szene .htu{text-align:center;min-width:0;padding:4px;border-radius:12px;border:2px solid #0000}#szene .htu.an{border-color:var(--ui-gold-hell);background:#0d0a0788;box-shadow:0 0 22px #ffcf6a55}
.htu i{position:relative;display:block;width:100%;max-width:104px;height:clamp(88px,15vh,126px);margin:0 auto 4px;border-radius:52px 52px 8px 8px;background:#241c12 46% 30%/auto 136%;border:2px solid #8a6a38;box-shadow:0 8px 18px #000a,inset 0 -30px 26px -12px #000c}.htu i:after{content:'';position:absolute;left:9px;right:9px;bottom:7px;height:5px;border-radius:3px;background:linear-gradient(90deg,#b9d089 var(--v,100%),#0009 0)}.htu em{position:absolute;right:2px;top:4px;width:24px;height:24px;border-radius:50%;background:var(--ui-gold);color:#1c1408;font:700 20px/23px var(--ui-titel);font-style:normal}
.htu b{display:block;font:700 15px/1.12 var(--ui-titel);text-shadow:0 1px 5px #000;overflow-wrap:anywhere;hyphens:auto}.htu small{display:block;font-size:14px;color:var(--ui-beiwort);text-shadow:0 1px 5px #000}
.tauschen .htu i{height:clamp(76px,12vh,100px)}.tauschen .htr{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}
.htu0{flex:none;min-height:96px;padding:12px 16px}.teilen .htu0,.tauschen .htu0{min-height:0}
.hte{display:grid;grid-template-columns:96px minmax(0,1fr) minmax(0,1.5fr);gap:16px;align-items:center}.hte>i{display:block;height:150px;border-radius:48px 48px 8px 8px;background:#241c12 46% 30%/auto 136%;border:2px solid #8a6a38}.htn h2{font-size:21px!important}.htn p{font-size:15px;line-height:1.3;color:var(--ui-hell);margin-top:3px!important}
.htks,.htg>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;max-height:190px;overflow-y:auto;scrollbar-width:none}.htg h2{font-size:21px!important;margin-bottom:8px}
#szene .htk{min-height:54px;padding:6px 10px;border-radius:8px;border:1px solid var(--ui-bronze);background:#ffffff0d;text-align:center}#szene .htk:active{background:#e9c27733}#szene .htk.an{background:#c79a4c38;border-color:var(--ui-gold-hell)}#szene .htk[disabled]{border-color:#e8c98a26;cursor:default}.htk b{display:block;font:700 16.5px/1.15 var(--ui-titel);color:var(--ui-elfenbein)}.htk small{display:block;font-size:14px;line-height:1.18;color:var(--ui-gold);margin-top:2px}.htk[disabled] small{color:var(--ui-beiwort)}
.htf{display:flex;align-items:center;gap:18px;min-height:70px}.htf p{flex:1;font-size:18px}#szene .htf .szc{width:auto;min-width:220px}#szene .htf .stl{color:var(--ui-gold);font:700 17px/44px var(--ui-titel);padding:0 8px}
.htn1{position:absolute;right:var(--r);top:80px;bottom:max(14px,env(safe-area-inset-bottom));width:184px;display:flex;flex-direction:column;justify-content:safe center;gap:4px;overflow-y:auto;scrollbar-width:none}
#szene .htb1{flex:none;display:flex;align-items:center;gap:10px;min-height:58px;padding:2px 4px;border-radius:10px;text-align:left}#szene .htb1:active{background:#e9c27722}#szene .htb1.zu{opacity:.45}#szene .htb1.an b{color:var(--ui-gold-hell)}.htb1 .vic{display:grid;place-items:center;width:52px;height:52px;flex:none;border-radius:50%;background:radial-gradient(circle at 50% 32%,#3a3022,#15110b 72%);border:2px solid #8a6a38}.htb1.an .vic{border-color:var(--ui-gold-hell)}.htb1 .vic svg{width:32px;height:32px}.htb1 .vic img{width:40px;height:40px;object-fit:contain;filter:brightness(1.28)}.htb1 span{min-width:0}.htb1 b{display:block;font:700 16px/1.12 var(--ui-titel);text-shadow:0 1px 4px #000}.htb1 small{display:block;font-size:14px;line-height:1.15;color:var(--ui-beiwort);text-shadow:0 1px 4px #000}
.mrg{position:absolute;left:var(--l);right:var(--r);top:100px;bottom:max(24px,env(safe-area-inset-bottom));overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-content:start}#szene .mrg button{display:grid;grid-template-columns:58px minmax(0,1fr);gap:12px;align-items:center;min-height:104px;padding:12px 14px;text-align:left}#szene .mrg button.zu{opacity:.55}.mrg .vic{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 50% 32%,#3a3022,#15110b 72%);border:2px solid #8a6a38}.mrg .vic svg{width:36px;height:36px}.mrg b{display:block;font:700 18px/1.15 var(--ui-titel);color:var(--ui-elfenbein)}.mrg em{display:block;font-style:normal;font-size:15px;color:var(--ui-gold);margin-top:2px}.mrg small{display:block;font-size:14.5px;line-height:1.22;color:var(--ui-beiwort);margin-top:4px}
#lst .ls i svg{width:44px;height:44px}#lst div.lbild{pointer-events:auto}
body.kp .htfh{display:none}body.kp .htm{left:var(--l);top:66px;right:calc(var(--r) + 190px)}body.kp .htm.breit{right:var(--r)}body.kp .htu i{height:70px}body.kp .hte>i{display:none}body.kp .hte{grid-template-columns:minmax(0,1fr) minmax(0,1.5fr)}body.kp .htks,body.kp .htg>div{max-height:110px}body.kp .htn1{top:66px}body.kp .mrg{top:66px;grid-template-columns:repeat(2,minmax(0,1fr))}`;document.head.appendChild(st);}
