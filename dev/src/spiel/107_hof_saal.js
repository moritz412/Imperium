/* ===================== Der Hof als Saal (30.12., UI-Konzept Etappe 2) =====================
   Vier Seiten: Leute (107c, dahinter die Ämter), Familie, Stände, Glaube. Die Statthalter wohnen im Reich, die Feldherren am Heer,
   Geheimes bei der Diplomatie. Im freien Spiel gibt es das alte Hof- und Rat-Fenster nicht mehr;
   Seit Etappe 4 gilt das auch in den Geschichten; nur der Mehrspieler behält die alten Fenster. Spielregeln ändern sich nicht.
   Alle Farben und Schriften sind benannte Werte: eine spätere Kulturfassung tauscht nur diese. */
const hofNeu=()=>lstAn()&&!SZ_ALT;

// ---------- Köpfe: drei Bewerber sollen nicht dasselbe Gesicht tragen ----------
const HOF_KULT=()=>{const k=hofPortraitKey('x');return k?k.replace('hof_x_',''):'rom';};
function hofKopfPool(){const e=clamp(ep(),0,4),c=bildCul(S.player),eu=KOPF_EU.has(c),P=[];
  if(!eu)for(const z of['x1','m1','n1'])P.push('vm_'+c+'_'+z);
  const sk=spaetKoepfe(S.player,e);if(sk)P.push(...sk);else if(eu){if(e>=2)P.push('vm_'+c+'_'+(e>=3?'n1':'m1'));P.push(`gp_e${e}_0`,`gp_e${e}_1`);}
  if(!sk||e<2)P.push('hof_statthalter_'+HOF_KULT(),'hof_berater_'+HOF_KULT());
  return P.filter(n=>n.startsWith('gp_')||PKOF[n]);}
const hofBildUrl=n=>pkUrl(n)||(PKOF[n]?kopfWart(n):`img/${n}.webp`);
const hofKopf=m=>{if(m.kp&&!spaetKpOk(m.kp))delete m.kp;if(m.kp){const[n,q]=m.kp.split('|');return{u:hofBildUrl(n),q:!!q};}return kopfUrl(m.f||S.player,m.n||m.name,m.face,clamp(m.e==null?ep():m.e,0,4));};
// Wer am selben Tisch steht wie ein anderer mit gleichem Bild, bekommt ein anderes (nur Darstellung, bleibt am Menschen haften)
function hofKoepfe(fest,neu){const hat=new Set(fest.filter(Boolean).map(m=>hofKopf(m).u)),pool=hofKopfPool().concat(leErsatz());   // gespiegelt ist kein neues Gesicht
  for(const m of neu){let k=hofKopf(m);if(hat.has(k.u)){const n=pool.find(n=>!hat.has(hofBildUrl(n)));if(n){m.kp=n;k=hofKopf(m);}}hat.add(k.u);}}
const hofImg=(m,cls)=>{const k=hofKopf(m);return`<img class="${cls||''}${k.q?' flip':''}" src="${k.u}" alt="">`;};
const hofStuhl=()=>`<img class="stuhl" src="${pkUrl('ui_hof')||'img/ui_hof.webp'}" alt="">`;

// ---------- gemeinsamer Rahmen ----------
const hofGrund=u=>`<div class="szbg hfbg" style="background-image:url('${u}')"></div><div class="szv hfv"></div>`;
const hofNav=t=>`<nav class="fsze hzn">${HZ_T.map(([k,n])=>`<button data-hzt="${k}" class="${k===t?'an':''}">${k==='hof'&&leuteAn()?'Leute':n}</button>`).join('')}</nav>`;
const hofKopfzeile=(titel,unter)=>`<div class="fszk hfk"><div><h1>${titel}</h1>${unter?`<p>${unter}</p>`:''}</div></div>`;
// Familie und Stammbaum: Thronsaal des eigenen Kulturraums; wo es für diese Zeit keinen gibt (Mexiko um 1500), der Hofsaal statt eines Pariser Salons
function familienBild(){const m=maSaal();if(m)return m;let q=false;try{q=facCul(S.player)==='indigen'&&!kulRaum(S.player,eraOf(ep()));}catch(e){}return q?hofSaalBild():heroImg('ev_thron',1,true);}
const hofSaalBild=()=>maSaal()||hofBg(weltBg(heroImg('ev_thron',0,true)));

/* Ein Bewerber: groß, Wirkung groß, Preis im Knopf */
const hofWirkung=t=>{const s=String(t).replace(/\s*\([^)]*\)/,''),m=/[+−-]\s?\d+(?:,\d+)?(?:\s?%)?/.exec(s);if(!m)return['',s];return[m[0],(s.slice(0,m.index)+s.slice(m.index+m[0].length)).replace(/\s+/g,' ').trim()];};
const hofBewerber=(m,w,unter,zeile,knopf,daten,fehlt)=>`<div class="hk"><i>${hofImg(m)}</i><div><h3>${esc(m.n)}</h3>${w[0]?`<p class="hkw">${w[0]}</p>`:''}<p>${esc(w[1])}</p>${unter?`<p class="hkm${zeile?' warnt':''}">${unter}</p>`:''}<button class="hkt" ${fehlt>0?'disabled':daten}>${knopf}</button>${fehlt>0?`<p class="hkm warnt">Dir fehlen ${zahl(Math.ceil(fehlt))} Gold.</p>`:''}</div></div>`;

// ---------- Ämter: das Halbrund ----------
const HSZ={o:null};
const HOF_FRAGE={kanzler:'Wer soll deine Steuern eintreiben?',marschall:'Wer soll deine Heere im Angriff schulen?',gelehrter:'Wer soll deine Gelehrten führen?',baumeister:'Wer soll für dich bauen?',diplomat:'Wer soll für dich bei den Reichen sprechen?',heermeister:'Wer soll dir ein weiteres Heer ermöglichen?',statthalter:'Wer soll im ganzen Reich für Ordnung sorgen?'};
const HOF_BOGEN=[80,38,10,0,10,38,80];
const hofAmtZeile=m=>`${MIN_TRAITS[m.t].n}. Gehalt ${minSalary(m)} je Runde.${m.t==='ehrgeizig'?' Geht manchmal.':''}`;
const hofRatZahl=m=>m.ok||m.no?` Ratschläge: ${m.ok||0} angenommen, ${m.no||0} abgelehnt.`:'';
function hofhKnopf(f){if(!kapAn())return'';const F=S.fac[f],v=hofhStufe(f),w=F.festT!=null?FEST_CD-(S.turn-F.festT):0,c=festPreis(f);
  return`<button class="hfh" data-hof="haltung">Hofhaltung ${esc(HOFH[v].n.toLowerCase())}<small>${w>0?`Reichsfest in ${w} Runden`:F.gold<c?`Reichsfest kostet ${zahl(c)} Gold`:'Reichsfest möglich'}</small></button>`;}
function hszHtml(){const f=S.player,F=S.fac[f],H=hofOf(f),R=facRank(f);if(!HSZ.o||!OKEYS.includes(HSZ.o))HSZ.o=OKEYS.find(o=>!H[o]&&OFFICES[o].rank<=R)||OKEYS.find(o=>!(OFFICES[o].rank>R))||OKEYS[0];
  const o=HSZ.o,O=OFFICES[o],m=H[o],zu=O.rank>R,C=zu?[]:(F.cand[o]||[]).slice(0,3);hofKoepfe([],OKEYS.map(k=>H[k]).filter(Boolean).concat(C));
  const sitze=OKEYS.map((k,i)=>{const x=H[k],z=OFFICES[k].rank>R;return`<button class="hfp${k===o?' an':''}${z?' zu':''}${x?'':' leer'}" data-ho="${k}" style="left:${(9.4+i*13.53).toFixed(2)}%;--y:${HOF_BOGEN[i]||0}"><i>${x?hofImg(x):hofStuhl()}</i><b>${esc(offName(k,f))}</b><small>${x?esc(x.n):z?'ab höherem Rang':'Platz frei'}</small></button>`;}).join('');
  let frage,satz;
  if(zu){frage=`${esc(offName(o,f))} gibt es ab dem Rang ${esc(rankName(f,O.rank))}.`;const w=O.d(1).replace(/\s*\([^)]*\)/,'');satz=`<p>Schon der Geringste im Amt bringt: ${esc(w)}.</p>`;}
  else if(m){const rat=RAT_O.includes(o);if(rat)minMigrate(m);frage=`${esc(m.n)} ist dein ${esc(offName(o,f))}.`;
    satz=`<p><b>${esc(O.d(minEff(m)).replace(/\s*\([^)]*\)/,''))}</b> · ${hofAmtZeile(m)}${rat?` ${m.age} Jahre${TR2[m.tr2]?', '+TR2[m.tr2].n:''}, ${peAn()?peWorte(m.loy):`Treue ${Math.round(m.loy)}`}.${hofRatZahl(m)}`:''}</p>${peZeile(m)}<button class="hfl" data-hfire="${o}">Entlassen</button>`;}
  else{frage=HOF_FRAGE[o]||`Wer soll ${esc(offName(o,f))} werden?`;satz=C.length?'':'<p>Bald bewerben sich neue Kandidaten.</p>';}
  return`${hofGrund(hofSaalBild())}${hofKopfzeile(leuteAn()?'Ämter':'Dein Hof',`Gehälter: ${zahl(hofCost(f))} Gold je Runde`)}${hofNav('hof')}${hofhKnopf(f)}${sitze}
   <div class="hfq"><h2>${frage}</h2>${satz}</div>
   <div class="hkr">${C.map((c,i)=>{const k=appointCost(c);return hofBewerber(c,hofWirkung(O.d(minEff(c))),hofAmtZeile(c),c.t==='korrupt'||c.t==='ehrgeizig',`${m?'Ersetzen':'Ernennen'} · ${zahl(k)} Gold`,`data-hap="${i}"`,k-F.gold);}).join('')}</div>`;}
function szHof(){closeModal();SZ.zeigen('hsz',hszHtml(),()=>refresh());}
function hofhWahl(){const f=S.player,F=S.fac[f],v=hofhStufe(f),w=F.festT!=null?FEST_CD-(S.turn-F.festT):0,c=festPreis(f);
  hzWahl('Wie führst du deinen Hof?',HOFH.map((H,i)=>({n:H.n+(i===v?' (jetzt)':''),s:H.d,b:`<i class="vic">${SIEG(['hos','kranz','kranz'][i]||'hos')}</i>`,zu:i===v,fn:()=>{if(hofhSetzen(f,i))toast(HOFH[i].d);renderTop();szHof();}}))
    .concat([{n:w>0?`Reichsfest in ${w} Runden`:`Reichsfest · ${zahl(c)} Gold`,s:'8 Runden mehr Ordnung. Nachbarn und Stände freuen sich.',b:`<i class="vic">${SIEG('ring')}</i>`,zu:w>0||F.gold<c,fn:()=>{if(reichsfest(f)){AUDIO.sfx('win');toast('Das Fest beginnt. 8 Runden lang ist das Land ruhiger, und die Nachbarn sind dir gewogener.');}renderTop();szHof();}}]));}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('hsz'))return;const b=e.target.closest('[data-hzt],[data-ho],[data-hap],[data-hfire],[data-hof]');if(!b||b.disabled)return;const D=b.dataset,f=S.player,neu=()=>SZ.zeigen('hsz',hszHtml(),()=>refresh());AUDIO.sfx('click');
  if(D.hzt){openHof(D.hzt);return;}if(D.hof==='haltung'){hofhWahl();return;}if(D.ho){HSZ.o=D.ho;neu();return;}
  if(D.hap!=null){const o=HSZ.o;if(appoint(f,o,+D.hap)){AUDIO.sfx('build');toast(`${S.fac[f].hof[o].n} ist neuer ${offName(o,f)}`);}}
  if(D.hfire)delete S.fac[f].hof[D.hfire];renderTop();neu();});

// ---------- Statthalter: Reich → Region ----------
const GVZ={reg:null};
const govRegionen=f=>[...new Set(provsOf(f).map(pi=>PROV_DEF[pi].reg))].filter(r=>REG[r]);
const govBild=reg=>{const L=regOwn(S.player,reg);return L.length?stzBild(L[0]):hofSaalBild();};
const govKopfM=G=>({f:S.player,n:G.n+(G.kz||''),face:G.face,e:G.e==null?ep():G.e});
const govOrte=n=>`${n} ${n===1?'Ort':'Orte'}`;
function gvzHtml(){const f=S.player,reg=GVZ.reg,G=govOf(f,reg),own=regOwn(f,reg),name=esc(REG[reg].name),gold=S.fac[f].gold;
  if(!G){const L=govCands(f,reg),K=L.map(x=>govKopfM(x));hofKoepfe(Object.values(govsOf(f)).map(govKopfM),K);
    return`${hofGrund(govBild(reg))}${hofKopfzeile(`Wer soll ${name} regieren?`,`${govOrte(own.length)}. Ein Statthalter hält Ordnung, führt die Kasse der Provinz und berichtet dir.`)}
     <div class="hkr hoch">${L.slice(0,3).map((x,i)=>hofBewerber(Object.assign({},K[i],{n:x.n}),['',GOV_TR[x.t].n],esc(GOV_TR[x.t].d)+`<br>Stufe ${x.s} von 3`,false,`Ernennen · ${zahl(govCost(x))} Gold`,`data-gv="neu:${i}"`,govCost(x)-gold)).join('')}</div>`;}
  govMigrate(G);const gc=govGiftCost(G),pc=govPromoCost(G),gW=(G.giftT||-99)+6-S.turn,hW=(G.honT||-99)+12-S.turn,D=GOV_DIR[G.dir]||GOV_DIR.grow,xpN=[30,80,150].find(x=>x>G.xp);
  const wahl=(t,sub,O,an,k,lab)=>`<div class="gvw"><span>${t}</span><div>${Object.keys(O).map(x=>`<button data-gv="${k}:${x}" class="${an===x?'an':''}">${esc(O[x].n)}${lab?lab(O[x]):''}</button>`).join('')}</div><small>${sub}</small></div>`;
  return`${hofGrund(govBild(reg))}${hofKopfzeile(`${name} unter ${esc(G.n)}`,`${govOrte(own.length)}, Gehalt ${Math.round(3*G.s*EPOCH_INC[ep()])} Gold je Runde`)}
   <div class="gvl"><i>${hofImg(govKopfM(G))}</i><div><h2>${esc(GOV_TR[G.t].n)}</h2><p>${esc(GOV_TR[G.t].d)}</p><p>Stufe ${G.s} von 3${G.fam?', aus deiner Familie':''}${(G.ret||[]).length?`. Gefolge: ${G.ret.map(k=>`${esc(GOV_RET[k].n)} (${esc(GOV_RET[k].d)})`).join(', ')}`:''}</p>${peZeile(G)}</div></div>
   <section class="hfbox gvm">${G.warn!=null?`<p class="warnt"><b>Abfall droht in ${Math.max(0,G.warn-S.turn)} ${G.warn-S.turn===1?'Runde':'Runden'}.</b> ${peAn()?'Ein Geschenk':'Treue über 25'} oder ein Heer in der Provinz ${peAn()?'verhindert':'verhindern'} ihn.</p>`:''}
     ${peAn()?`<h2>${esc(G.n)} ${peWorte(G.loy)}.</h2>${G.loy<40?`<p class="hkm">Ein Teil der Steuern kommt nicht bei dir an.</p>`:''}`:`<div class="gvb"><span>Treue</span><i><u style="width:${Math.round(G.loy)}%;background:${G.loy<35?'var(--ui-krieg)':'var(--ui-bronze)'}"></u></i><b>${Math.round(G.loy)}</b></div><p class="hkm">${esc(govLoyTxt(G.loy))}${G.loy<40?`, zweigt ${Math.round((.05+.1*(40-G.loy)/40)*100)} % der Steuern ab`:''}</p>${loyWhy(G.loy,G.tgtL)}`}
     <div class="gvb"><span>Erfahrung</span><i><u style="width:${Math.round(xpN?G.xp/xpN*100:100)}%"></u></i><b>${Math.round(G.xp)}</b></div>
     ${wahl('Er kümmert sich um',esc(D.d),GOV_DIR,G.dir,'dir')}
     ${wahl(`Provinzkasse: ${Math.round(G.pot||0)} von ${govPotCap(f,reg,G)} Gold, +${Math.round(govPotIn(f,reg,G))} je Runde`,'Anteil der Steuern, der in seine Kasse fließt.',GOV_POT,G.bud,'pot',o=>` ${Math.round(o.p*100)} %`)}
     <p class="hkm">${G.rep&&G.rep.b.length?'Zuletzt gebaut: '+esc(G.rep.b.slice(-2).join(', ')):''}</p></section>
   <div class="gva"><button class="hkt" data-gv="act:gift"${gold>=gc&&gW<=0?'':' disabled'}>Beschenken · ${zahl(gc)} Gold</button><small>${gW>0?`Wieder in ${gW} Runden`:peAn()?'Er merkt es sich':'Treue +20'}</small>
     <button class="hfl" data-gv="act:honor"${hW>0?' disabled':''}>Ehren</button><small>${hW>0?`Wieder in ${hW} Runden`:peAn()?'Kostet nichts':'Treue +12'}</small>
     <button class="hfl" data-gv="act:promo"${gold>=pc&&G.s<3?'':' disabled'}>Befördern · ${zahl(pc)} Gold</button><small>${G.s>=3?'Höchste Stufe':''}</small>
     <button class="hfl hart" data-gv="ab">Abberufen</button></div>`;}
function szGov(reg){if(!reg||!REG[reg]||!regOwn(S.player,reg).length){szGovListe();return;}GVZ.reg=reg;closeModal();hofUnter('gov:'+reg,'gvsz',gvzHtml(),()=>szGov(reg));}
function govListeHtml(){const f=S.player,GS=govsOf(f),L=govRegionen(f),mit=L.filter(r=>GS[r]),R=S.govRep;hofKoepfe([],mit.map(r=>govKopfM(GS[r])));
  const karte=r=>{const G=GS[r]&&govMigrate(GS[r]);return`<button class="gvka${G&&G.warn!=null?' warnt':''}" data-gv="reg:${r}"><i>${G?hofImg(govKopfM(G)):hofStuhl()}</i><span><b>${esc(REG[r].name)}</b><small>${G?peAn()?`${esc(G.n)} ${peWorte(G.loy)}`:`${esc(G.n)}, Treue ${Math.round(G.loy)}`:'Platz frei'}</small>${G&&G.warn!=null?'<small class="warnt">Droht abzufallen</small>':`<small>${govOrte(regOwn(f,r).length)}</small>`}</span></button>`;};
  return`${hofGrund(hofSaalBild())}${hofKopfzeile('Wer verwaltet deine Provinzen?',`${mit.length} von ${L.length} ${L.length===1?'Provinz':'Provinzen'} mit Statthalter`)}<button class="hfh" data-gv="regeln">Regeln für Statthalter</button>
   <div class="gvgr">${L.sort((a,b)=>!!GS[a]-!!GS[b]).map(karte).join('')}${R&&R.L.length?`<div class="gvr"><h2>Letzter Bericht, Runde ${R.t}</h2>${R.L.map(govRepLine).join('')}</div>`:''}</div>`;}
function szGovListe(){closeModal();hofUnter('govl','gvsz gvlist',govListeHtml(),szGovListe);}
function govRegeln(){const O=hofOpt(),neu=()=>{szGovListe();govRegeln();};
  hzWahl('Regeln für Statthalter',[{n:`Abfall ${O.abfall?'ist möglich':'ist ausgeschlossen'}`,s:O.abfall?'Ab Runde 30, mit 2 Runden Vorwarnung. Antippen schaltet ab.':'Antippen schaltet den Abfall wieder ein.',b:`<i class="vic">${SIEG('krieg')}</i>`,fn:()=>{O.abfall=!O.abfall;neu();}}]
    .concat([3,5,10].map(n=>({n:`Bericht alle ${n} Runden`,s:O.rep===n?'Gilt jetzt':'Antippen wählt das',b:`<i class="vic">${SIEG('brief')}</i>`,zu:O.rep===n,fn:()=>{O.rep=n;neu();}}))));}
function gvKlick(D){const f=S.player,reg=GVZ.reg,neu=()=>{renderTop();szGov(GVZ.reg);},[k,x]=D.gv.split(':');
  if(k==='reg'){szGov(x);return;}if(k==='regeln'){govRegeln();return;}
  if(k==='neu'){if(appointGov(f,reg,+x)){AUDIO.sfx('recruit');refresh();}neu();return;}
  const G=govOf(f,reg);if(!G)return;
  if(k==='dir'){G.dir=x;G.auto=x!=='hold';neu();}else if(k==='pot'){G.bud=x;neu();}
  else if(k==='act'){if(govAct(f,reg,x)){AUDIO.sfx('coin');refresh();}neu();}
  else if(k==='ab')hzWahl('Statthalter abberufen?',[{n:'Abberufen',s:`${G.n} verlässt ${REG[reg].name}. Unruhe in der Provinz +1, die anderen Statthalter verlieren etwas Treue.`,b:`<i class="vic">${SIEG('krieg')}</i>`,fn:()=>{if(govAct(f,reg,'off')){refresh();}neu();}}]);}

// ---------- Feldherren: die Tafel am Heer ----------
const hofHeere=f=>S.armies.filter(a=>a.f===f&&a.units.length&&a.levy==null).sort((a,b)=>genOf(b).lvl-genOf(a).lvl||genOf(b).xp-genOf(a).xp);
function zeigeFeldherr(id){const a=id!=null&&getArmy(id)||hofHeere(S.player)[0];if(!a){toast('Du hast gerade kein Heer im Feld.');return;}
  SZ.weg();closeModal();UI.army=a.id;UI.sel=a.p;UI.mode='army';focusProv(a.p,8);LKEY=UI.army+'|'+UI.sel;LTAB='profil';refresh();}

// ---------- Wege: alles, was früher ins alte Hof-Fenster führte ----------
{const _h=openHof;openHof=function(tab){if(!hofNeu())return _h.apply(this,arguments);const t=typeof tab==='string'?tab:'hof';
  try{if(t==='hof'&&leuteAn())szLeute();else if(t==='hof'||t==='amt'){HOF_TAB='hof';szHof();}else if(t==='fam'||t==='pol'||t==='kir'){HOF_TAB=t;szHof2(t);}else if(t==='gov')szGovListe();else if(t==='gen')zeigeFeldherr();else if(t==='ag'){closeModal();gaHof();}else if(t==='rat')szLage();else szHof();}
  catch(e){console.warn('Hof',t,e);SZ.weg();SZ_ALT=true;try{return _h.apply(this,arguments);}finally{SZ_ALT=false;}}};}
{const _r=openRat;openRat=function(){if(!hofNeu())return _r.apply(this,arguments);szLage();};}
