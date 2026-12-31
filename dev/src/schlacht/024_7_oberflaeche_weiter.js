let erklaert=0,gewaehltJe=false;
const FAEH_BILD={feuerpfeil:'feuerpfeil',schildkroete:'schildkroete',keil:'keil',schildwall:'schildwall',salve:'salve'};
const karten=[],feinde=[],BN=[],selM=new Set();   // Kartenleiste (eigene), Feindliste, Banner über den Einheiten (Index = Einheit), Auswahl
let laufAn=false;   // Knopf „Laufen“: neue Marschbefehle im Laufschritt
const kz={on:false,x:0,z:0};                  // Kamera gleitet zu einer Einheit
let schlachtZ=0,lastZ='',hinweisTm=0,fensterId=-2,fw=null,bannerT=0,infoId=-1;   // 30.10. Moritz: Fenster nur auf Wunsch (i auf der Karte), nicht bei jeder Auswahl
const txt=(e,v)=>{if(e._v!==v){e._v=v;e.textContent=v;}};          // DOM nur schreiben, wenn sich der Wert ändert
const wid=(e,v)=>{v=Math.round(v);if(e._w!==v){e._w=v;e.style.width=v+'%';}};
const hrefSet=(e,v)=>{if(e._h!==v){e._h=v;e.setAttribute('href','#'+v);}};
const klasse=(e,c,an)=>{if(e['_c'+c]!==an){e['_c'+c]=an;e.classList.toggle(c,an);}};
/* Einheitenbild wie in der Kampagne: Sondereinheit aus dem Bogen img/u_sheet.webp (8 Spalten × 192 px), Grundeinheit u_e<Epoche>_<Rolle> aus img/pb_ui.json (Daten-URLs, einmal bei Bedarf geladen);
   darunter ein gemalter Platzhalter (Wappenfarbe + Einheitenzeichen) */
let PBUI=null,PBUI_L=false;
function pbLaden(){
  if(PBUI_L)return;PBUI_L=true;
  fetch((OPT.img||'../../img/')+'pb_ui.json').then(r=>r.json()).then(j=>{PBUI=j;pbAnwenden();}).catch(()=>{PBUI={};pbAnwenden();});
}
function pbAnwenden(){
  if(!PBUI)return;
  document.querySelectorAll('img.pb[data-pb]').forEach(im=>{const d=PBUI[im.dataset.pb];if(d){im.src=d;im.removeAttribute('data-pb');}else{im.parentNode.classList.add('leer');im.removeAttribute('data-pb');}});
}
function bildHTML(K,side,B){
  B=B||K.bild;let in_='';
  if(B&&B.typ==='sheet')in_='<div class="sh" style="background-position:'+((B.sheet%8)/7*100)+'% '+(Math.floor(B.sheet/8)/13*100)+'%"></div>';
  else if(B&&B.typ==='url')in_='<img class="pb" alt="" src="'+B.url+'">';
  else if(B&&B.typ==='ui'){in_='<img class="pb" alt="" data-pb="'+B.key+'">';pbLaden();setTimeout(pbAnwenden,0);}
  return '<div class="bild s'+side+'"><div class="ph"><svg class="sy"><use href="#sy-'+K.sym+'"/></svg></div>'+in_+'</div>';
}
function selListe(){   // gewählte, einsatzfähige Einheiten (die Hauptauswahl zuerst)
  const L=[];if(sel>=0&&selM.has(sel)&&!gone(U[sel]))L.push(U[sel]);
  for(const i of selM)if(i!==sel&&!gone(U[i]))L.push(U[i]);return L;
}
/* Blick (25.12.): Feldherrenblick von oben, dann mitten bei der gewählten Einheit, dann zurück. Wer selbst schiebt oder dreht, behält die Hand an der Kamera. */
const BLICK={m:0,alt:null,t:0};
function blickWechsel(){const u=sel>=0?U[sel]:null,nah=u&&u.side===0&&!gone(u)&&u.state!=='wartet';if(!BLICK.m){BLICK.alt={az,el,dist,x:ziel.x,z:ziel.z};BLICK.m=1;}else if(BLICK.m===1&&nah)BLICK.m=2;else BLICK.m=3;BLICK.t=0;kz.on=false;uiAktualisieren();}
function blickAus(){if(BLICK.m){BLICK.m=0;BLICK.alt=null;uiAktualisieren();}}
function blickSchritt(dt){const m=BLICK.m;if(!m)return;BLICK.t+=dt;const k=1-Math.exp(-dt*(m===2?4:5));let Z;
  if(m===1){if(BLICK.t>1.6)return;let n=0,x=0,z=0,r=40;for(const u of U)if(!gone(u)&&u.state!=='wartet'&&!(u.side===1&&u.vers)){n++;x+=u.cx;z+=u.cz;}if(n){x/=n;z/=n;for(const u of U)if(!gone(u)&&u.state!=='wartet'&&!(u.side===1&&u.vers))r=Math.max(r,Math.abs(u.cx-x)/Math.max(.8,innerWidth/innerHeight)+16,Math.abs(u.cz-z)+16);}Z=[Math.abs(wrap(az-PI))<PI/2?PI:0,1.22,Math.min(290,r*2.5),x,z];}
  else if(m===2){const u=U[sel];if(!u||gone(u)||u.state==='flieht'){BLICK.m=3;BLICK.t=0;return;}const sx=Math.sin(u.f),sz=Math.cos(u.f);Z=[u.f+PI+.35,.17,u.reit||u.ele?15:11,(u.sn>0?u.mx:u.cx)+sx*2.5,(u.sn>0?u.mz:u.cz)+sz*2.5];}
  else{const a=BLICK.alt;if(!a||BLICK.t>1.4){blickAus();return;}Z=[a.az,a.el,a.dist,a.x,a.z];}
  az+=wrap(Z[0]-az)*k;el+=(Z[1]-el)*k;dist+=(Z[2]-dist)*k;ziel.x+=(Z[3]-ziel.x)*k;ziel.z+=(Z[4]-ziel.z)*k;}
function kameraZu(u){if(BLICK.m===2)return;kz.on=true;kz.x=u.cx;kz.z=u.cz;}
const KTIPP={i:-1,t:0};
function kameraHin(u){if(!u||gone(u))return;if(BLICK.m)blickAus();kameraZu(u);kz.d=dist>75?62:0;}   // Doppeltipp auf eine Karte: hin zur Truppe und nah genug, um sie zu sehen (Moritz 28.12.)
function langDruck(el,kurz,lang){
  let tm=0,l=false,t0=0;   // Zeitstempel zusätzlich zum Timer: bei langsamen Bildern kommt pointerup sonst vor dem Timer
  el.addEventListener('pointerdown',e=>{e.stopPropagation();l=false;t0=performance.now();clearTimeout(tm);tm=setTimeout(()=>{if(!l){l=true;lang();}},450);});
  const ab=()=>clearTimeout(tm);
  el.addEventListener('pointerleave',ab);el.addEventListener('pointercancel',ab);
  el.addEventListener('pointerup',e=>{e.stopPropagation();ab();if(!l){if(performance.now()-t0>=450){l=true;lang();}else kurz();}});
}
function uiBauen(){
  const kb=$('karten'),fb=$('feinde'),bn=$('banner');
  kb.innerHTML=fb.innerHTML=bn.innerHTML='';karten.length=feinde.length=BN.length=0;kartenB='';
  U.forEach(u=>{
    const K=u.def,i=u.i;
    const b=document.createElement('div');b.className='bnr s'+u.side;
    b.innerHTML='<svg class="bs" viewBox="0 0 44 52"><path d="M3 3h38v25c0 12-10 18-19 22C13 46 3 40 3 28z"/><g class="sym"><use href="#sy-'+K.sym+'" x="9" y="7" width="26" height="26"/></g></svg><div class="bb"><i></i></div><em></em><u class="gz"><svg viewBox="0 0 32 32"><use href="#gz0"/></svg></u>';
    bn.appendChild(b);BN[i]={el:b,bar:b.querySelector('.bb i'),vis:false,tf:'',op:-1,em:b.querySelector('em'),gz:b.querySelector('.gz'),gu:b.querySelector('.gz use'),zx:0,zy:0,ox:0,oy:0};
    if(u.side===0){
      const d=document.createElement('div');d.className='karte';
      d.innerHTML=bildHTML(K,0)+'<button class="info" aria-label="Einzelheiten"><span>i</span></button><div class="ring" role="img"><svg viewBox="0 0 32 32"><path d="M10 27V5m0 1c5-3 8 3 14 0v11c-6 3-9-3-14 0"/></svg></div><div class="mk">✓</div><div class="gz"><svg viewBox="0 0 32 32"><use href="#gz0"/></svg></div><div class="zst"><svg><use href="#zs-steht"/></svg><span></span></div>'
        +'<div class="band"><div class="n"></div><div class="stz"><div class="zbar"><i></i></div><b></b></div><div class="mud"><i></i></div></div>';
      kb.appendChild(d);
      d.querySelector('.n').textContent=u.name;
      karten.push({i,d,ring:d.querySelector('.ring'),zi:d.querySelector('.zst use'),zt:d.querySelector('.zst span'),
        bar:d.querySelector('.zbar i'),gz:d.querySelector('.gz'),gu:d.querySelector('.gz use'),sn:d.querySelector('.stz b'),mu:d.querySelector('.mud i'),mk:d.querySelector('.mk')});
      langDruck(d,()=>{const jt=performance.now(),dp=KTIPP.i===i&&jt-KTIPP.t<380;KTIPP.i=i;KTIPP.t=jt;if(dp){KTIPP.t=0;infoId=-1;select(i);kameraHin(U[i]);return;}if(innerHeight<=500&&sel===i&&infoId!==i){infoId=i;return;}if(infoId>=0&&innerHeight<=500)infoId=-1;select(sel===i&&selM.size===1&&innerHeight>500?-1:i);},()=>select(i,true));   // Handy: das kleine i fehlt dort, zweites Antippen der gewählten Karte zeigt die Einzelheiten
      langDruck(d.querySelector('.gz'),()=>gruppeWaehlen(U[i].grp,i),()=>select(i,true));   // Zeichen: immer die ganze Gruppe
      {const ib=d.querySelector('.info');const auf=ev=>{ev.stopPropagation();ev.preventDefault();infoId=infoId===i?-1:i;};
       ib.addEventListener('pointerdown',ev=>ev.stopPropagation());ib.addEventListener('pointerup',auf);ib.addEventListener('click',ev=>{ev.stopPropagation();ev.preventDefault();});}
    }else{
      const d=document.createElement('div');d.className='fk';
      d.innerHTML=bildHTML(K,1)+'<div class="t"><div class="n"></div><div class="b"><i></i></div><div class="z"><span></span><b></b></div></div><div class="kl"><svg class="sy"><use href="#sy-'+K.sym+'"/></svg><span></span><i><u></u></i></div>';
      d.title=u.name;
      fb.appendChild(d);d.querySelector('.n').textContent=u.name.replace(/^Leibwache de[sr] .*$/,'Leibwache');   // voller Name im Titel
      feinde.push({i,d,kn:d.querySelector('.kl span'),kb:d.querySelector('.kl u'),bar:d.querySelector('.b i'),zt:d.querySelector('.z span'),sn:d.querySelector('.z b')});
      langDruck(d,()=>{const v=U[i];if(v.vers)return;kameraZu(v);if(phase==='schlacht')gruppenAngriff(i);},()=>{if(!U[i].vers)kameraZu(U[i]);});
    }
  });
  if(feinde.length){const z=document.createElement('button');z.className='fkz';z.setAttribute('aria-label','Feindreihe einklappen');z.innerHTML='<svg viewBox="0 0 32 32"><path d="M6 21l10-10 10 10"/></svg>';
    z.addEventListener('pointerdown',e=>e.stopPropagation());z.addEventListener('pointerup',e=>{e.stopPropagation();feindeKlappen(false);});fb.appendChild(z);}
}
function gzSetzen(o,u){const g=u.side===0&&u.grp!=null&&grFrei(u)&&mitglieder(u.grp).length>1?u.grp:-1;klasse(o.gz,'an',g>=0);if(g>=0)hrefSet(o.gu,'gz'+g);}
function zustand(u){   // -> [Zeichen, Text]
  if(pausiert&&phase==='schlacht'&&u.side===0&&!gone(u)&&u.state!=='flieht'){const v=vorgemerkt(u);if(v)return v;}
  if(u.state==='wartet')return['zs-steht',phase==='schlacht'&&schlachtZ>=u.ank.t?'wartet auf Platz':'in '+Math.max(1,Math.ceil(u.ank.t-schlachtZ))+' s'];
  if(u.state==='geflohen')return['zs-flucht','geflohen'];
  if(u.state==='aufgerieben')return['zs-kampf','aufgerieben'];
  if(u.state==='flieht')return['zs-flucht','flieht!'];
  if(u.kessel)return['zs-kampf','im Kessel'];   // eingekesselt; kurz für die schmale Karte
  if(u.finte)return['zs-flucht','weicht zum Schein'];
  if(u.loesen)return['zs-flucht',u.hasDest?'löst sich':'sammelt sich'];
  if(u.salveT>0)return['zs-schuss',PULVER_PAK[u.def.pakId]?'Salve':'Wurfsalve'];
  if(u.halten)return['zs-steht','hält Feuer'];
  if(u.muske&&u.schiessT>0&&!u.engaged)return['zs-schuss','schießt'];
  if(u.vers)return['zs-steht','getarnt'];   // kurz für die schmale Karte (versteckt im Wald)
  if(u.faT>0)return['zs-steht','ordnet sich'];
  if(u.fa)return['zs-steht',FAEH_KURZ[u.fa]||FAEH_NAME[u.fa]];   // schmale Karte: Kurzform
  if(u.fp&&!u.engaged)return['zs-schuss','Feuer an'];
  if(u.feuB>2)return['zs-flucht','im Feuer!'];
  if(u.feuW>0&&u.hasDest&&!u.engaged)return['zs-steht','vor dem Feuer'];
  if(u.engaged||u.state==='kampf')return['zs-kampf',u.gedr>.3?'im Gedränge':'kämpft'];
  if(u.rueck)return['zs-flucht','weicht aus'];
  if(u.fern&&u.mun>0&&u.schiessT>0)return['zs-schuss','schießt · '+u.mun];
  if(u.state==='lauf')return['zs-marsch','stürmt'];
  if(u.state==='marsch')return['zs-marsch','marschiert'];
  if(u.fern&&u.mun>0&&u.sperrG&&u.sperrT>1&&phase==='schlacht')return['zs-steht','keine Sicht'];   // kurz für die schmale Karte, Grund im Einheitenfenster und im Hinweis
  if(u.fern)return u.mun>0?['zs-schuss','bereit · '+u.mun]:['zs-steht','Vorrat leer'];
  return['zs-steht','bereit'];
}
function vorgemerkt(u){   // Pause: was beim Weiterlaufen geschieht (28.12.)
  if(u.salveT>0)return['zs-schuss','Salve'];
  if(u.faT>0)return['zs-steht','ordnet sich'];
  if(u.atkT>=0||u.fBef>=0)return['zs-kampf','Angriff'];
  if(u.hasDest)return['zs-marsch',u.run?'im Lauf':'Marsch'];
  if(u.zielF!=null&&Math.abs(wrap(u.zielF-u.f))>.05)return['zs-steht','dreht'];
  return null;
}
function moralFarbe(m){return m>55?'#7bbf5a':m>35?'#d9a63a':'#c4503f';}
function formZeilen(u){   // Stärke und Schwäche der jetzigen Ordnung (004b)
  const p=$('fenster').querySelector('p.fw'),T=formW(u),k=T.stark?formName(u):'';if(!p||p.dataset.k===k)return;p.dataset.k=k;
  p.innerHTML=k?'<b>'+T.n+'</b><br>Stark gegen '+T.stark+'<br>Schwach gegen '+T.schwach:'';p.hidden=!k;
}
function fensterBauen(u){
  const K=u.def,E=u.ein,e=$('fenster');
  const gear=(E.waffen||E.ruestung||E.tier||E.rang)?'Waffen: '+STUFE_NAME[E.waffen]+' · Rüstung: '+STUFE_NAME[E.ruestung]+(E.rang?' · Rang: '+E.rangName:'')+(E.tier?' · aufgewertet (Stärke ×1,2)':''):'Waffen und Rüstung: einfach';
  e.innerHTML='<button class="x" aria-label="Schließen">×</button>'+bildHTML(K,u.side)+'<div class="w"><h3></h3><div class="sub"></div>'
    +'<div class="zl"><span>Mannschaft</span><b data-k="m"></b></div><div class="zl"><span>Angriff</span><b data-k="a"></b></div>'
    +'<div class="zl"><span>Abwehr</span><b data-k="d"></b></div><div class="zl"><span>Mut</span><b data-k="o"></b></div><div class="zl"><span>Ausdauer</span><b data-k="f"></b></div>'
    +'<div class="zl"><span>Tempo</span><b data-k="t"></b></div><div class="zl"><span>'+(K.fern||K.muske?'Reichweite':'Kampf')+'</span><b data-k="r"></b></div></div>'
    +'<p class="bs rs"></p><p class="fa"></p><p class="sub" style="flex-basis:100%;margin:0"></p><p class="bs"></p><p class="bs fw"></p><p class="bs fh"></p><p class="vl"></p>';
  e.querySelector('h3').textContent=u.name;
  e.querySelector('.w .sub').textContent='Kampagnenstärke '+fmt(E.str)+' · '+E.mann+' Mann';
  e.querySelector('.fa').textContent=(u.gen?'Feldherr: '+u.gname+' · Aura '+AURA_R+' m (Mut hält besser, Sammeln, Anfeuern). ':'')+(E.faehigkeiten.length?E.faehigkeiten.join(' · ')+'. ':'')+gear;
  e.querySelector('p.sub').textContent='';
  e.querySelector('p.bs').textContent=(E.beschreibung||'')+(SZ&&SZ.kann(u)?' Setzschilde: Im Sturm führen sie Pavesen mit, die im Stand die meisten Pfeile von vorn abfangen.':'');
  formZeilen(u);
  {const r=rolleText(u),p=e.querySelector('p.rs');p.hidden=!r;p.innerHTML=r?'<b>Stark gegen</b> '+r[0]+'<br><b>Schwach gegen</b> '+r[1]:'';}
  e.querySelector('p.fh').textContent=faehigListe(u).map(n=>n==='schildwall'&&(u.def.sar||!u.ant&&u.def.speer)?'Speerwall: Spitzen nach vorn gesenkt; die Einheit läuft nicht.':n==='salve'&&feuerwaffe(u)?'Feuer halten lädt alle Gewehre; die Salve entlädt sie auf einmal und erschüttert aus der Nähe. Beliebig oft.':FAEH_TEXT[n]).join(' ');
  e.querySelector('.vl').textContent=E.paketGenau?'':'Für diese Einheit gibt es noch keine eigenen Figuren.';
  fw={m:e.querySelector('[data-k=m]'),a:e.querySelector('[data-k=a]'),d:e.querySelector('[data-k=d]'),o:e.querySelector('[data-k=o]'),f:e.querySelector('[data-k=f]'),t:e.querySelector('[data-k=t]'),r:e.querySelector('[data-k=r]')};
  e.querySelector('.x').onclick=()=>{infoId=-1;};
  e.querySelector('.x').addEventListener('pointerdown',ev=>ev.stopPropagation());
}
function fmtZeit(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
/* Eine Hinweiszeile mit Warteschlange: Ereignisse nacheinander (je mind. 2,5 s), Zustandstexte (st) nur, wenn sonst nichts zu sagen ist */
const HW={j:null,z:null,L:[]},FLA={t:-1e9,L:[]};
function hinweis(t,st){
  if(!t)return;const n=performance.now(),ev=window.event,sofort=!st&&ev&&/^(pointer|click|mouse|touch)/.test(ev.type),m={t,st:!!st,n};   // sofort: Antwort auf einen Tipp wartet nicht
  if(HW.j&&HW.j.t===t){HW.j.von=n;hinweisPlan();return;}
  if(st){if(HW.j&&!HW.j.st)HW.z=m;else hinweisZeigen(m);return;}
  if(!HW.j||HW.j.st)hinweisZeigen(m);
  else if(sofort){if(n-HW.j.von<1200)HW.L.unshift(HW.j);hinweisZeigen(m);}
  else if(!HW.L.some(q=>q.t===t)){HW.L.push(m);if(HW.L.length>3)HW.L.shift();hinweisPlan();}
}
function hinweisZeigen(m){HW.j=m;m.von=performance.now();if(!m.st)HW.z=null;const e=$('hinweis');e.textContent=m.t;e.classList.add('an');FLA.t=-1e9;hinweisPlan();}
function hinweisPlan(){const m=HW.j;if(!m)return;const d=HW.L.length?(m.t.length>60?3500:2500):m.st&&!m.t.includes(' – ')&&m.t.length<40?3500:6000;clearTimeout(hinweisTm);hinweisTm=setTimeout(hinweisWeiter,Math.max(0,m.von+d-performance.now()));}
function hinweisWeiter(){const n=performance.now();let m=null;while(HW.L.length&&!m){m=HW.L.shift();if(n-m.n>12000)m=null;}
  if(!m&&HW.z&&n-HW.z.n<3000)m=HW.z;HW.z=null;if(m){hinweisZeigen(m);return;}HW.j=null;FLA.t=-1e9;const e=$('hinweis');if(e)e.classList.remove('an');}
function hinweisLeeren(){clearTimeout(hinweisTm);HW.L.length=0;HW.j=HW.z=null;$('hinweis').classList.remove('an');}
/* Gesten-Hilfe: Bit 1 wählen, 2 Ziel, 4 drehen; nur echte Finger zählen. OPT.hilfen===false schaltet sie ganz ab. */
let HILFE=0;try{HILFE=+(localStorage.getItem('schlachtGesten')||0)||0;}catch(e){}
function hilfeGetan(b){if(!window.event||(HILFE&b)===b)return;HILFE|=b;try{localStorage.setItem('schlachtGesten',HILFE);}catch(e){}hilfeZeigen();}
function hilfeZeigen(){const e=$('hgesten'),an=phase==='aufstellung'&&OPT.hilfen!==false&&(HILFE&7)!==7&&$('lade').style.display==='none'&&!$('ordn').classList.contains('an');/* erst die Ordnung, dann die Gesten */klasse(e,'an',an);if(an)for(let k=0;k<3;k++)klasse(e.children[k],'weg',!!(HILFE&1<<k));}
/* Feindreihe: in der Schlacht eingeklappt */
let FE_AUF=false;
function feindeKlappen(auf){if(FE_AUF===auf)return;FE_AUF=auf;FLA.t=-1e9;uiAktualisieren();}
SYMB.gruppe='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"><path d="M8 24h28v24c0 10-7 15-14 18-7-3-14-8-14-18z"/><path d="M76 24h28v24c0 10-7 15-14 18-7-3-14-8-14-18z"/><path d="M39 34h34v30c0 13-8 19-17 23-9-4-17-10-17-23z"/></g><path d="M14 98h84" stroke="#2a1a0a" stroke-width="14" stroke-linecap="round"/><path d="M14 98h84" stroke="url(#g)" stroke-width="8" stroke-linecap="round"/></svg>');
SYMB.front='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"><path d="M8 30h24v34c0 11-5 17-12 21-7-4-12-10-12-21z"/><circle cx="20" cy="54" r="4.5"/><path d="M32 30h24v34c0 11-5 17-12 21-7-4-12-10-12-21z"/><circle cx="44" cy="54" r="4.5"/><path d="M56 30h24v34c0 11-5 17-12 21-7-4-12-10-12-21z"/><circle cx="68" cy="54" r="4.5"/><path d="M80 30h24v34c0 11-5 17-12 21-7-4-12-10-12-21z"/><circle cx="92" cy="54" r="4.5"/></g><path d="M14 98h84" stroke="#2a1a0a" stroke-width="14" stroke-linecap="round"/><path d="M14 98h84" stroke="url(#g)" stroke-width="8" stroke-linecap="round"/></svg>');
SYMB.ordnung='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"><path d="M45 12h22L56 28z"/><path d="M8 40h28v16H8zM42 40h28v16H42zM76 40h28v16H76zM25 66h28v16H25zM59 66h28v16H59z"/><path d="M44 101l12-13 12 13z"/></g></svg>');
SYMB.richtung='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="none" stroke="#2a1a0a" stroke-width="17" stroke-linecap="round"><path d="M26 78a34 34 0 1 1 60 0"/></g><g fill="none" stroke="url(#g)" stroke-width="11" stroke-linecap="round"><path d="M26 78a34 34 0 1 1 60 0"/></g><path d="M70 76l18 24 14-27z" fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"/><path d="M56 44l13 26H43z" fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"/></svg>');
SYMB.feuerpfeil='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><path d="M14 98L70 42" stroke="#2a1a0a" stroke-width="13" stroke-linecap="round"/><path d="M14 98L70 42" stroke="url(#g)" stroke-width="7" stroke-linecap="round"/><g fill="url(#g)" stroke="#2a1a0a" stroke-width="4" stroke-linejoin="round"><path d="M10 82l12 8-2 14-9-9zM24 68l12 8 14-2-9-9z"/><path d="M58 40c-2-14 6-20 14-24-2 8 2 10 6 8 2-8 8-14 18-18-4 10 6 18 2 32-4 14-16 20-28 16-8-3-11-8-12-14z"/><path d="M70 44c0-6 4-9 8-12 0 5 3 6 6 4 2 6 0 14-6 16-4 1-8-2-8-8z"/></g></svg>');
{const zk=d=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 112"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f0cf8c"/><stop offset=".55" stop-color="#b98a44"/><stop offset="1" stop-color="#6f4b1f"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'" stroke="#2a1a0a" stroke-width="15"/><path d="'+d+'" stroke="url(#g)" stroke-width="8"/></g></svg>');
 SYMB.karree=zk('M20 20h72v72H20zM40 40h32v32H40zM56 8v12M56 92v12M8 56h12M92 56h12');
 SYMB.linie=zk('M14 44h84M14 68h84M26 28v-8M56 28v-8M86 28v-8');
 SYMB.musk_halt=zk('M14 98l16-22 18-4-4 12-18 24zM42 72L94 16M52 76l30-32M94 16l8 8');   // Muskete geschultert, noch ungefeuert
 SYMB.musk_salve=zk('M10 46h52M10 74h52M10 102h52M62 46l12-10M64 46h22M62 46l12 10M62 74l12-10M64 74h30M62 74l12 10M62 102l12-10M64 102h22M62 102l12 10');}   // drei Läufe feuern zugleich
const tempoTxt=v=>v===.5?'½':fmt(v);
function btnText(id,b,s){const e=$(id);txt(e.querySelector('b'),b);txt(e.querySelector('small'),s);}
/* Ziel in einem Satz statt „Siedlung: 0/60 s“ (konzept_ui_gesamt 10 A) */
function punktSatz(o,z){const ich=PK.seite===1,r=Math.ceil(z-PK.uhr),d=z===60?'eine Minute':z+' Sekunden';return PK.uhr>0?(ich?'Halte '+o+': noch '+r+' s':'Der Feind hält '+o+': noch '+r+' s'):ich?'Halte '+o+' '+d:'Lass keinen Feind an '+o;}
function btnZwei(id,A,B,k,s){const e=$(id),b=e.querySelector('b');if(b._z!==A+B){b._z=A+B;b._k=-1;b.className='zwei';b.innerHTML='<em></em><em></em>';b.children[0].textContent=A;b.children[1].textContent=B;}if(b._k!==k){b._k=k;b.children[0].classList.toggle('an',!k);b.children[1].classList.toggle('an',!!k);}txt(e.querySelector('small'),s);}   // Umschalter: nur der geltende Zustand steht da, das Bild zeigt ihn mit (31.12., vorher beide)
function btnBild(id,k){const e=$(id).querySelector('img');if(e&&e._k!==k){e._k=k;e.src=SYMB[k]||'';}}
function btnMarke(id,t){const e=$(id).querySelector('i');if(e._m!==t){e._m=t;e.setAttribute('data-m',t);}}   // kleine Bronze-Marke am Symbol (Sekunden, Tempo)
/* Namen ganz zeigen: erst kleiner setzen, nur notfalls an der Wortfuge trennen – nie abschneiden */
const FUGE=/(?<=\p{L}{3})(kämpfer|knechte|knecht|sergeanten|sergeant|bardiere|schützinnen|bogner|miliz(?!en)|reiterei|krieger|reiter|schützen|schleuderer|werfer|träger|wache|wachen|söldner|kohorte|grenadiere|husaren|dragoner|kavallerie|infanterie|artillerie|geschütze|regiment|milizen|truppen|phalanx|elefanten)/giu;
function namePassen(e,max,min){
  if(!e.clientWidth)return false;
  if(e._n===undefined)e._n=e.textContent;e.textContent=e._n;e.style.overflowWrap='';   // neu einpassen immer vom vollen Namen aus
  const zu=()=>e.scrollWidth>e.clientWidth+.5||e.offsetHeight>parseFloat(getComputedStyle(e).fontSize)*2.45;
  let g=max;e.style.fontSize=g+'px';
  while(g>min&&zu()){g-=.5;e.style.fontSize=g+'px';}
  if(zu()){e.textContent=e.textContent.replace(FUGE,'\u00AD$1');g=Math.max(min,max-1);e.style.fontSize=g+'px';while(g>min&&zu()){g-=.5;e.style.fontSize=g+'px';}}
  while(g>(innerHeight<=500?12:8.5)&&e.scrollWidth>e.clientWidth+.5){g-=.5;e.style.fontSize=g+'px';}
  if(e.scrollWidth>e.clientWidth+.5)e.textContent=e.textContent.replace(/\p{L}{9,}/gu,w=>{const m=Math.ceil(w.length/2);return w.slice(0,m).replace(/\u00AD/g,'')+'\u00AD'+w.slice(m);});   // Notfall: in der Mitte trennen, nie ein Rest von ein, zwei Buchstaben
  return true;
}
let kartenB='';
function kartenMass(){   // gleich große Karten: Breite nach Anzahl und Schirm, ab zu vielen Einheiten zwei Reihen
  const W=innerWidth,H_=innerHeight,n=karten.length,nf=feinde.length,s=W+'x'+H_+':'+n+':'+nf+':'+(phase==='schlacht'&&FE_AUF);if(s===kartenB||!n)return;kartenB=s;
  const flach=H_<=500,platz=$('karten').clientWidth||W-140;
  let kw=Math.floor((platz-8*(n-1))/n);if(kw<60)kw=Math.floor((platz-8*(Math.ceil(n/2)-1))/Math.ceil(n/2));
  kw=Math.max(flach?44:56,Math.min(flach?60:H_<800?84:92,kw));
  $('karten').style.setProperty('--kw',kw+'px');
  if(!flach)$('karten').style.setProperty('--kh',Math.round(Math.min(kw*1.22,H_<800?100:112))+'px');else $('karten').style.removeProperty('--kh');
  for(const k of karten){klasse(k.d,'schmal',kw<80);k.passt=false;}
  // Feindreihe: alle (auch die Verstärkung) in eine Zeile, erst wenn es zu eng wird zwei gleich lange
  if(nf){const auf=phase==='schlacht'&&FE_AUF,g=flach?4:6,p=Math.min($('oben').clientWidth||600,W-(auf?300:200)),max=flach?(auf?56:40):W<=1100?58:62,b=k=>Math.floor((p-g*(k-1))/k);let k=nf;if(b(k)<(flach?(auf?44:30):46))k=Math.ceil(nf/2);const fw=Math.min(max,b(k)),e=$('feinde').style;e.setProperty('--fw',fw+'px');e.setProperty('--fn',nf);e.setProperty('--fbr',fw*k+g*(k-1)+'px');}
  FLA.t=-1e9;for(const f of feinde)f.passt=false;
}
function uiAktualisieren(){
  {const sch=phase==='schlacht',e=$('feinde');klasse(e,'zu',sch&&!FE_AUF);klasse(e,'auf',sch&&FE_AUF);}
  kartenMass();klasse(WURZ,'vorbei',phase==='ende');
  // Karten (eigene)
  for(const k of karten){
    const u=U[k.i],g=gone(u),zs=zustand(u),m=Math.max(0,Math.min(100,u.morale));
    if(!k.passt)k.passt=namePassen(k.d.querySelector('.n'),innerHeight<=500?12:13.5,innerHeight<=500?12:11);
    klasse(k.d,'sel',selM.has(u.i));klasse(k.d,'multi',selM.size>1&&selM.has(u.i));klasse(k.d,'weg',g);
    gzSetzen(k,u);
    wid(k.bar,u.strength/u.np*100);txt(k.sn,String(u.strength));
    hrefSet(k.zi,zs[0]);
    {const t=zs[1],still=t==='bereit',mun=/^(?:bereit|schießt) · (\d+)$/.exec(t);txt(k.zt,mun?mun[1]:t);klasse(k.zt,'wort',!mun);klasse(k.d.querySelector('.zst'),'still',still);klasse(k.d.querySelector('.zst'),'not',u.state==='flieht'||u.kessel);}   // „bereit“ ist der Normalfall und braucht kein Wort
    wid(k.mu,Math.min(1,u.muede*1.6)*100);{const ms=u.muede>.45?2:u.muede>.22?1:0;if(k.ms!==ms){k.ms=ms;k.mu.style.background=['#c9a24a','#d97a2b','#c0392b'][ms];k.d.title=['','müde','erschöpft'][ms];}}
    if(k.m!==Math.round(m)){k.m=Math.round(m);k.ring.style.setProperty('--m',m);k.ring.style.setProperty('--mc',moralFarbe(u.morale));k.ring.setAttribute('aria-label','Mut '+k.m);}
  }
  // Feindliste
  for(const f of feinde){
    if(!f.passt)f.passt=namePassen(f.d.querySelector('.n'),12,innerHeight<=500?12:10);
    const u=U[f.i],wt=u.state==='wartet',g=gone(u)&&!wt;
    const vf=(!!u.vers||wt)&&!g;klasse(f.d,'weg',g);klasse(f.d,'verst',vf);klasse(f.d,'fl',u.state==='flieht'&&!vf);klasse(f.d,'kampf',u.engaged&&!g);
    {const w=vf?0:u.strength/u.np*100,s=g?'–':vf?'?':String(u.strength);wid(f.bar,w);wid(f.kb,w);txt(f.sn,s);txt(f.kn,s);}
    if(vf){txt(f.zt,'?');continue;}
    txt(f.zt,u.state==='flieht'?'flieht':g?(u.state==='geflohen'?'geflohen':'gefallen'):u.kessel?'im Kessel':u.engaged?'kämpft':u.fern&&u.schiessT>0?'schießt':'');klasse(f.zt,'still',!(g||u.kessel||u.state==='flieht'));   // Kampf zeigt der helle Rahmen
  }
  // Banner: Stärke, Wahl
  for(let i=0;i<NU;i++){const u=U[i],b=BN[i];if(!b)continue;wid(b.bar,u.strength/u.np*100);klasse(b.el,'sel',selM.has(i));klasse(b.el,'fl',u.state==='flieht');gzSetzen(b,u);}
  // Kräftevergleich
  {let p0=0,p1=0,m0=0,m1=0;
   for(const u of U){if(gone(u))continue;const m=u.strength;if(u.side===0)m0+=m;else m1+=m;
     if(u.state==='flieht')continue;const w=m*(.4+.6*Math.max(0,u.morale)/u.def.mor);if(u.side===0)p0+=w;else p1+=w;}
   if(BU&&BU.stand.finale&&BU.imTurm){if(WA.seite===0){m0+=BU.imTurm();p0+=BU.imTurm();}else{m1+=BU.imTurm();p1+=BU.imTurm();}}   // Die letzte Besatzung im Turm zählt mit (Moritz' Bild 28.12.: „0“, obwohl 21 Mann den Turm hielten)
   txt($('kR'),String(m0));txt($('kK'),String(m1));wid($('kBar'),p0+p1>0?p0/(p0+p1)*100:50);
   if(PK){$('kPkt').style.display='block';if(BU)txt($('kPktT'),BU.leiste());else if(ZIT&&ZIT.an)txt($('kPktT'),ZIT.leiste());else txt($('kPktT'),punktSatz(WA?'den Marktplatz':'die Siedlung',PK.zeit));wid($('kPktB'),PK.uhr/PK.zeit*100);}
   if(BU)BU.knopf();if(ZIT)ZIT.knopf();
   txt($('kZeit'),fmtZeit(schlachtZ));txt($('kTempo'),pausiert?'Pause':[WET!=='klar'?WET[0].toUpperCase()+WET.slice(1):'',tempoV!==1?tempoTxt(tempoV)+'× Tempo':''].filter(Boolean).join(' · '));}
  // Einheitenfenster
  const h=infoId>=0?U[infoId]:null,fe=$('fenster');
  if(h&&phase!=='ende'){
    if(fensterId!==h.i){fensterId=h.i;fensterBauen(h);}
    fe.classList.add('an');
    const K=h.def;
    txt(fw.m,h.strength+' von '+h.np);formZeilen(h);const FH=formW(h).vorn||FORM_LEER;txt(fw.a,fmt(K.atk*(h.anfT>0?1.2:1)*(FH.atk||1)));txt(fw.d,fmt(K.def*(FH.def||1))+(h.fa==='schildwall'?' (Schildwall, von vorn)':h.fa==='keil'?' (Keil)':''));txt(fw.o,fmt(Math.max(0,h.morale))+' / '+fmt(K.mor));txt(fw.f,h.muede>.45?'erschöpft':h.muede>.22?'müde':'frisch');
    txt(fw.t,h.faNoRun?fmt(K.walk*h.faV)+' m/s (kein Laufen)':fmt(K.walk*h.faV)+' · '+fmt(K.run*h.faV)+' m/s');txt(fw.r,K.fern||K.muske?fmt((K.fern||K.muske).reich)+' m · '+h.mun+'×'+(h.sperrG?' · keine freie Sicht: '+SICHT_TXT[h.sperrG]:WF(h.cx,h.cz)>.5?' · im Wald gedeckt':''):h.gedr>.3&&h.engaged?'Gedränge: Angriff schwächer':WF(h.cx,h.cz)>.5?'im Wald gedeckt':'Nahkampf');
  }else{fe.classList.remove('an');fensterId=-2;}
  // Knöpfe
  const L=selListe(),hz=L.length?L[0]:null;
  $('bBegin').hidden=phase!=='aufstellung'&&!(LAU&&LAU.an);if(HINT&&!HUNS)btnText('bBegin',LAU&&LAU.an?'Zuschlagen':'Auf die Lauer',LAU&&LAU.an?LAU.txt:'');btnBild('bBegin',HINT&&!HUNS&&!(LAU&&LAU.an)?'lauer':'angreifen');klasse($('bBegin'),'mitText',!!(LAU&&LAU.an));
  if(!HINT){btnText('bBegin','Beginnen','');btnBild('bBegin','angreifen');klasse($('bBegin'),'mitText',false);}
  btnBild('bGefecht','gefecht');btnBild('bAlle','alle');btnBild('bRueck','rueckzug');btnBild('bSammeln','sammeln');btnBild('bAnfeuern','anfeuern');btnBild('bLoesen','loesen');btnBild('bPlaenk','plaenkeln');
  $('bGefecht').hidden=phase!=='aufstellung'||!!OPT.onEnde;btnText('bGefecht','Gefecht',GEFECHT.n.replace('Rom gegen ',''));
  klasse($('kraft').parentElement.parentElement,'kampf',phase==='schlacht'&&!pausiert);
  $('bRueck').hidden=!(OPT.onEnde&&(phase==='aufstellung'||phase==='schlacht'));
  if(BD&&BD.hilfe)flankenHinweis();
  if(phase!=='aufstellung')gefechteZu();
  fwKnopf();
  $('bPause').hidden=$('bTempo').hidden=phase!=='schlacht';$('bBlick').hidden=phase!=='schlacht'&&phase!=='aufstellung';btnBild('bBlick','blick');btnText('bBlick',BLICK.m===1?'Von oben':BLICK.m===2?'Mittendrin':'Blick','');klasse($('bBlick'),'an',BLICK.m>0);
  {const n=U.filter(u=>u.side===0&&!gone(u)&&u.state!=='wartet'&&u.state!=='flieht').length,al=n>0&&selM.size>=n;btnText('bAlle','Alle',al?'Auswahl aufheben':'ganzes Heer wählen');klasse($('bAlle'),'an',al);$('bAlle').hidden=phase==='ende';
   $('bLauf').hidden=phase!=='schlacht'||!hz;$('bHalt').hidden=$('bForm').hidden=$('bRicht').hidden=!hz;btnText('bRicht','Drehen',RICHT?'tippe die Richtung an':'Blickrichtung');btnBild('bRicht','richtung');klasse($('bRicht'),'an',RICHT);btnZwei('bLauf','Gehen','Laufen',laufAn?1:0,laufAn?'im Laufschritt':'im Schritt');btnBild('bLauf',laufAn?'laufen':'schritt');klasse($('bLauf'),'an',laufAn);}
  {const gk=phase==='aufstellung'||phase==='schlacht'?gruppeKnopf():null;$('bGruppe').hidden=!gk;
   if(gk){btnText('bGruppe',gk==='loesen'?'Trennen':'Gruppe',gk==='loesen'?'Gruppe auflösen':'fest verbinden');btnBild('bGruppe','gruppe');klasse($('bGruppe'),'an',gk==='loesen');}}
  {const fm=(phase==='aufstellung'||phase==='schlacht')&&frontMoeglich();$('bFront').hidden=!fm;if(fm){btnText('bFront','Front','schließen');btnBild('bFront','front');}}
  $('bPlaenk').hidden=!(hz&&hz.fern&&!hz.art);
  $('bLoesen').hidden=!(hz&&hz.def.reit&&!hz.def.ele&&phase==='schlacht');
  {const fk=phase==='schlacht'&&finteKann(hz);$('bFinte').hidden=!fk;if(fk){const g=finteGrund(hz);SYMB.finte=FINTE_SYMB;btnText('bFinte','Scheinflucht',g||'weichen und wenden');btnBild('bFinte','finte');$('bFinte').style.opacity=g?.55:1;}}
  {const gu=phase==='schlacht'?genU(0):null;$('bSammeln').hidden=$('bAnfeuern').hidden=!gu;
   if(gu){const cs=Math.ceil(FK[0].s-schlachtZ),ca=Math.ceil(FK[0].a-schlachtZ);
     btnText('bSammeln','Sammeln',cs>0?'noch '+cs+' s':'Fliehende kehren um');btnText('bAnfeuern','Anfeuern',ca>0?'noch '+ca+' s':'Mut und Angriff');btnMarke('bSammeln',cs>0?String(cs):'');btnMarke('bAnfeuern',ca>0?String(ca):'');
     $('bSammeln').style.opacity=cs>0?.55:1;$('bAnfeuern').style.opacity=ca>0?.55:1;}}
  $('bHalt').style.opacity=$('bForm').style.opacity=hz?1:.55;
  {const wn=hz&&phase==='schlacht'?faehigWahl(hz):null,nk=!!(wn&&wn!=='salve'&&hz.ant&&hz.engaged),we=!!(hz&&hz.faT>0),fg=wn==='feuerpfeil'?fpGrund():'',ein=!!(hz&&(wn==='feuerpfeil'?hz.fp:hz.fa===wn));$('bFaeh').hidden=!wn;$('bFaeh').style.opacity=nk||fg||wn==='salve'&&salveGrund(hz)?.55:1;
   const fb=$('bFaeh').querySelector('b');if(wn==='feuerpfeil'&&!fg)btnZwei('bFaeh','Pfeile','Feuerpfeile',ein?1:0,'Feuerpfeile · '+(ein?'an':'aus'));else{if(fb._z){fb._z=null;fb.className='';fb._v=null;}btnText('bFaeh',fg?'Nicht '+fg.replace(' nicht',''):wn?FAEH_NAME[wn]:'Fähigkeit',!hz?'Einheit wählen':!wn?'keine':fg?'Feuerpfeile '+fg:FAEH_NAME[wn]+' · '+(wn==='salve'?salveGrund(hz)||'bereit':nk?'im Nahkampf fest':we?'ordnet sich':ein?'an':'aus'));};btnBild('bFaeh',FAEH_BILD[wn]||'schildwall');klasse($('bFaeh'),'an',!!(hz&&(hz.fa||we||ein)));
   if(wn==='salve'&&feuerwaffe(hz)){const k=feuerKnopf(hz);btnText('bFaeh',k[0],k[1]);btnBild('bFaeh',k[0]==='Salve!'?'musk_salve':'musk_halt');$('bFaeh').style.opacity=1;klasse($('bFaeh'),'an',hz.halten);}}
  {const k=phase==='schlacht'&&karreeKann(hz);$('bKarree').hidden=!k;if(k){const an=imKarreeBilden(hz),we=hz.faT>0;btnText('bKarree',an?'Linie':'Karree',we?'ordnet sich':an?'Karree auflösen':'gegen Reiter');btnBild('bKarree',an?'linie':'karree');klasse($('bKarree'),'an',an);$('bKarree').style.opacity=hz.engaged?.55:1;}}
  if(hz){
    const ang=hz.stance==='angreifen';
    btnZwei('bHalt','Halten','Angreifen',ang?1:0,hz.fern?(ang?'rückt in Schussweite':'schießt vom Platz'):(ang?'stürmt auf Feinde':'steht fest'));
    btnBild('bHalt',ang?'angreifen':'halten');
    btnZwei('bForm','Locker','Eng',hz.eng?1:0,'Formation '+(hz.eng?'eng':'locker'));btnBild('bForm',hz.eng?'eng':'locker');
    btnText('bLoesen','Lösen',hz.loesen?(hz.hasDest?'reitet zurück':'sammelt sich'):'bricht ab, sammelt sich');
    btnText('bPlaenk','Plänkeln',hz.plaenk?'an: weicht aus':'aus: bleibt stehen');klasse($('bPlaenk'),'an',!!hz.plaenk);
  }
  btnText('bPause',pausiert?'Weiter':'Pause',pausiert?'geht weiter':'anhalten');btnBild('bPause',pausiert?'weiter':'pause');klasse($('bPause'),'an',pausiert);
  btnText('bTempo','Tempo',tempoTxt(tempoV)+'×');btnBild('bTempo','tempo');btnMarke('bTempo',tempoV!==1?tempoTxt(tempoV)+'×':'');
  TON.karte();btnText('bTon','Ton',tonAn?'an':'aus');
  // Hinweiszeile (blendet nach 6 s aus)
  let z;
  if(phase==='aufstellung')z=(BU&&angr()===0?'Stelle deine Truppen vor die Burg. Wähle eine Einheit und tippe auf das Tor oder die Mauer: '+(BRE&&BRE.gr.length?'Am Tor hilft der Rammbock. Vor der Mauer liegt ein Graben: erst Faschinen hinein, dann Leitern.':'Dann stehen Rammbock und Leitern bereit.'):WA&&angr()===0?'Stelle deine Truppen rings um die Stadt. Wähle eine Einheit und tippe auf Tor oder Mauer: Dann stehen Rammbock und Leitern bereit.':'Ziehe deine Einheiten. Dann: Beginnen.')+(NACHT?' '+NACHT_TEXT():WET!=='klar'?' '+WET_TEXT[WET]:'');
  else if(phase==='schlacht'&&(NACHT||WET!=='klar')&&!pausiert&&schlachtZ<7)z=NACHT?NACHT_TEXT():WET_TEXT[WET];
  else if(phase==='ende')z=ergebnis==='sieg'?'Das Feld gehört '+SEITE[0]+'.':SEITE[0]+' ist geschlagen.';
  else if(pausiert)z='Pause';
  else{z=hz?hz.name+(selM.size>1?' und '+(selM.size-1)+' weitere':'')+' gewählt':gewaehltJe?'':'Wähle eine Einheit (Karte unten oder auf dem Feld).';if(hz)gewaehltJe=true;   // die Bedienung nur die ersten zwei Male erklären
    if(hz&&erklaert<2&&z!==lastZ.split(' – ')[0]){z+=' – '+(hz.fern?'Feind antippen: beschießen · Gelände zweimal antippen: marschieren':'Gelände zweimal antippen: marschieren · Feind antippen: angreifen');erklaert++;}
    else if(hz&&lastZ.startsWith(z+' – '))z=lastZ;}
  if(z!==lastZ){lastZ=z;hinweis(z,!(phase==='schlacht'&&(NACHT&&z===NACHT_TEXT()||z===WET_TEXT[WET])));}
  ordnungPflegen();hilfeZeigen();
}
function uiAuswahl(){uiAktualisieren();}
let flankT=-1e9;
function flankenHinweis(){   // Leicht: Hinweis, wenn feindliche Reiterei einer eigenen Einheit in Flanke oder Rücken kommt
  if(phase!=='schlacht'||pausiert||schlachtZ-flankT<6)return;
  for(const c of U){
    if(c.side!==1||!c.def.reit||gone(c)||c.state==='flieht')continue;
    for(const p of U){
      if(p.side!==0||gone(p)||p.state==='flieht')continue;
      const d=Math.hypot(c.cx-p.cx,c.cz-p.cz);if(d>70||d<4)continue;
      if(Math.abs(wrap(Math.atan2(c.cx-p.cx,c.cz-p.cz)-p.f))>1.3){flankT=schlachtZ;hinweis('Flankengefahr: '+c.name+' nähert sich '+p.name+' von der Seite.');return;}
    }
  }
}
/* Banner über den Einheiten: höchstens 15 Hz, nur Transform/Opacity */
const _bnp=new THREE.Vector3();
function bannerSchritt(){
  const W=innerWidth,Hh=innerHeight;
  flaechen();ORT.r=null;
  {const e=$('ortsch');let an=false;if(PK&&!PK.fertig&&(phase==='aufstellung'||phase==='schlacht')&&!REG){_bnp.set(PK.x,H(PK.x,PK.z)+6,PK.z);const D=camera.position.distanceTo(_bnp);_bnp.project(camera);const x=(_bnp.x+1)*.5*W,y=(1-_bnp.y)*.5*Hh;
    if(_bnp.z<1&&x>40&&x<W-40&&y>Hh*.16&&y<Hh*.8&&D>30){
      const ich=PK.seite===1,n=performance.now(),k=phase+(PK.uhr>0)+!!PK.a+!!PK.d;   // groß nur zu Beginn und wenn sich etwas ändert, dieselbe Lage höchstens alle 25 s
      if(k!==ORT.k){ORT.k=k;if(n-(ORT.z[k]||-1e9)>25000){ORT.z[k]=n;ORT.bis=n+6000;}}
      const gr=n<ORT.bis;klasse(e,'klein',!gr);klasse(e,'leer',!(PK.uhr>0));
      const bq=BU&&BU.schild(ich)||ZIT&&ZIT.an&&ZIT.schild(ich);txt(e.children[0],bq?bq[0]:ich?(WA?'Marktplatz einnehmen':'Siedlung einnehmen'):(WA?'Marktplatz halten':'Siedlung halten'));txt(e.children[1],bq?bq[1]:ORTE&&ORTE.marktText(ich)||(PK.uhr>0?'noch '+Math.ceil(PK.zeit-PK.uhr)+' s'+(PK.d&&PK.a?', umkämpft':''):ich?PK.zeit+' s ohne Feind im Kreis stehen: Sieg':'Kein Feind darf '+PK.zeit+' s allein im Kreis stehen'));wid(e.children[2].firstChild,PK.uhr/PK.zeit*100);
      if(ORT.g!==gr||!ORT.w||n-ORT.m>500){e.style.display='block';ORT.g=gr;ORT.m=n;ORT.w=e.offsetWidth;ORT.h=e.offsetHeight;}
      const y_=gr?Math.max(y,FLA.u+ORT.h+6):y;ORT.r=[x-ORT.w/2,y_-ORT.h,x+ORT.w/2,y_];an=gr||!unterFlaeche(ORT.r);
      if(an){if(e.style.display!=='block')e.style.display='block';e.style.transform='translate('+x.toFixed(1)+'px,'+y_.toFixed(1)+'px) translate(-50%,-100%)';e.style.setProperty('--oc',ich?'#d9b36a':'#c4503f');}else ORT.r=null;}}
   if(!an&&e.style.display!=='none')e.style.display='none';if(ORTE)ORTE.zeige(W,Hh);}
  const sk=Hh<=500?.8:1;MK.length=0;
  for(let i=0;i<NU;i++){
    const u=U[i],b=BN[i];if(!b)continue;
    let op=0,x=0,y=0,s=1;
    if(!gone(u)&&phase!=='laden'&&!(u.side===1&&u.vers)){
      _bnp.set(u.cx,(BU&&u.wehr?u.wehr.oben+4:H(u.cx,u.cz)+(u.reit||u.ele?6:4.6)+(WA&&u.wehr?WA.h*.7:0)),u.cz);const dist=camera.position.distanceTo(_bnp);_bnp.project(camera);
      x=(_bnp.x+1)*.5*W;y=(1-_bnp.y)*.5*Hh;
      op=_bnp.z>1?0:Math.max(0,Math.min(1,(dist-26)/22));        // in der Nähe ausblenden
      if(u.side===1&&WBANN<1e8){let m=1e9;for(const v of U)if(v.side===0&&!gone(v)){const e=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(e<m)m=e;}if(m>WBANN)op=0;else if(m>WBANN-25)op*=(WBANN-m)/25;}   // Nebel: Feind erst nah zu sehen
      if(x<-60||x>W+60||y<-80||y>Hh+60)op=0;
      s=Math.max(.42,Math.min(.9,74/dist)*sk);                    // mit Entfernung kleiner
    }
    b.op1=op;b.x=x;b.y=y;b.s=s;b.n=0;b.eng=false;b.u=u;if(op>0)MK.push(b);
  }
  if(WA)EZ.frame(W,Hh);
  if(WA||BU)gedraenge(sk);
  markenOrdnen();const jz=performance.now(),gl=1-Math.exp(-(jz-(ORT.t||0))/150);ORT.t=jz;   // gleitet unabhängig von der Bildrate
  for(const b of BN){if(!b)continue;
    if(b.op1<=0){if(b.vis){b.el.style.display='none';b.vis=false;}b.zx=b.zy=0;continue;}
    if(!b.vis){b.el.style.display='block';b.vis=true;b.ox=b.zx;b.oy=b.zy;}
    b.ox+=(b.zx-b.ox)*gl;b.oy+=(b.zy-b.oy)*gl;
    const tf='translate3d('+(b.x+b.ox-22).toFixed(1)+'px,'+(b.y+b.oy-64).toFixed(1)+'px,0) scale('+b.s.toFixed(2)+')';
    if(tf!==b.tf){b.tf=tf;b.el.style.transform=tf;}
    txt(b.em,b.n?'+'+b.n:'');if(b.n){const k=(1/b.s).toFixed(1);if(k!==b.bk){b.bk=k;b.el.style.setProperty('--bk',k);}}
    klasse(b.el,'eng',!!b.eng);
    const o=Math.round(b.op1*20)/20;if(o!==b.op){b.op=o;b.el.style.opacity=o;}
  }
}
/* Flächen der Oberfläche (Karten, Knöpfe, Kopfleiste, offene Fenster): darunter keine Wappen. Zweimal je Sekunde gemessen. */
const ORT={k:'',z:{},bis:0,g:null,w:0,h:0,m:0,r:null},MK=[];
function flaechen(){const n=performance.now();if(n-FLA.t<500)return;FLA.t=n;const L=FLA.L;L.length=0;
  const r=(e,p)=>{if(!e)return null;const q=e.getBoundingClientRect();if(!q.width||!q.height)return null;L.push([q.left-p,q.top-p,q.right+p,q.bottom+p]);return q;};
  for(const k of karten)r(k.d,2);
  WURZ.querySelectorAll('#spalte>.plak,#zeit>.plak').forEach(e=>r(e,0));
  {const k=r($('kraft'),8);if(k)L.push([-1e4,-1e4,1e5,k.top+10]);}let u=0;   // 30.12.: auch der Streifen darüber (Statusleiste) bleibt ohne Wappen
  const f=$('feinde');if(phase==='schlacht'){const q=r(f,3);if(q)u=q.bottom;}else for(const k of feinde){const q=r(k.d,2);if(q)u=Math.max(u,q.bottom);}
  if($('hinweis').classList.contains('an')){const q=r($('hinweis'),3);if(q)u=q.bottom;}
  FLA.u=u||$('kraft').getBoundingClientRect().bottom;
  for(const id of['fenster','tonkarte','gefechte'])r($(id),0);
  const h=$('hgesten');if(h.classList.contains('an')){let b=0;WURZ.querySelectorAll('#zeit>.plak').forEach(e=>{b=Math.max(b,e.getBoundingClientRect().bottom);});b=Math.round(b+(innerHeight<=500?6:22))+'px';if(FLA.b!==b){FLA.b=b;h.style.top=b;}for(let k=0;k<3;k++)r(h.children[k],0);}
}
const trifft=(a,b,r)=>a[0]<b[2]+r&&a[2]>b[0]-r&&a[1]<b[3]+r&&a[3]>b[1]-r;
function unterFlaeche(q){for(const f of FLA.L)if(trifft(q,f,0))return true;return false;}
/* Gedränge an Tor, Brücke und Mauer (28.12.): Wo gekämpft wird, sind die Wappen kleiner und höher, dicht stehende derselben Seite werden eines (+n). */
function gedraenge(sk){
  for(const b of MK){let k=!!b.u.engaged;for(const c of MK)if(c!==b&&Math.hypot(c.u.cx-b.u.cx,c.u.cz-b.u.cz)<16)k=k||!!c.u.engaged;
    const br=BU&&BU.P.bruecke;if(br&&!k){const q=BU.toB(b.u.cx,b.u.cz);k=q[0]>br.von[0]-6&&q[0]<br.nach[0]+6&&Math.abs(q[1]-br.von[2])<8;}   // Kolonne auf der Burgbrücke
    b.eng=k;if(b.eng){b.s*=.68;b.y-=30*sk;}}
}
/* Die kleinen Wappen im Gedränge sind selbst antippbar, mit einem Ziel von mindestens 44 px. */
function wappenBei(px,py){
  let best=null,bd=24;
  for(const b of BN){if(!b||!b.vis||!b.eng||b.op1<=0)continue;const d=Math.hypot(px-(b.x+b.ox),py-(b.y+b.oy-5-29.5*b.s));if(d<bd){bd=d;best=b.u;}}
  return best;
}
/* Wappen, die sich decken: um höchstens gut eine Breite versetzen, sonst mit dem nächsten derselben Seite zusammenfassen (+n) */
function markenOrdnen(){
  const P=[];if(ORT.r)P.push({q:ORT.r,b:null});
  MK.sort((a,b)=>selM.has(b.u.i)-selM.has(a.u.i)||a.u.side-b.u.side||a.u.i-b.u.i);
  for(const b of MK){
    const w=44*b.s,h=59*b.s,K=(x,y)=>[b.x-w/2+x,b.y-5-h+y,b.x+w/2+x,b.y-5+y],q0=K(0,0);
    if(unterFlaeche(q0)){b.op1=0;b.zu=false;continue;}
    const frei=(x,y,r)=>{const q=K(x,y);for(const p of P)if(trifft(q,p.q,r))return false;return !(x||y)||!unterFlaeche(q);};
    if(b.eng&&!selM.has(b.u.i)){const H=P.find(p=>p.b&&p.b.eng&&p.b.u.side===b.u.side&&Math.hypot(p.b.x-b.x,p.b.y-b.y)<52);if(H){H.b.n+=1;b.op1=0;b.zu=true;continue;}}
    let z=null;
    if(frei(0,0,b.zx||b.zy||b.zu?3:-1))z=[0,0];
    else if((b.zx||b.zy)&&Math.abs(b.zx)<=w*1.6&&frei(b.zx,b.zy,0))z=[b.zx,b.zy];   // bleibt, wo es steht: kein Zappeln
    else{const C=[];for(const p of P){const q=p.q;if(!trifft(q0,q,w))continue;C.push([q[2]-q0[0]+2,0],[q[0]-q0[2]-2,0],[0,q[1]-q0[3]-2],[0,q[3]-q0[1]+2]);}
      C.sort((a,c)=>Math.abs(a[0])+1.4*Math.abs(a[1])-Math.abs(c[0])-1.4*Math.abs(c[1]));
      for(const c of C)if(Math.abs(c[0])<=w*1.5&&Math.abs(c[1])<=h*1.15&&frei(c[0],c[1],0)){z=c;break;}}
    if(!z){let H=null,m=1e9;for(const p of P)if(p.b&&p.b.u.side===b.u.side){const d=Math.hypot(p.b.x-b.x,p.b.y-b.y);if(d<m){m=d;H=p.b;}}
      if(H&&m<w*3){H.n+=1;b.op1=0;b.zu=true;continue;}z=[0,0];}
    b.zu=false;b.zx=z[0];b.zy=z[1];P.push({q:K(z[0],z[1]),b});
  }
}
function uiEnde(){
  const e=$('ende'),sieg=ergebnis==='sieg',fl=[0,0],rest=[0,0];
  for(const u of U){fl[u.side]+=u.fled||0;rest[u.side]+=u.strength;}
  let h='<h2 class="titel">'+(sieg?'Sieg':'Niederlage')+'</h2><p class="u">'+(BU?BU.endText(sieg):ZIT&&ZIT.an?ZIT.endText(sieg):PK&&PK.fertig?(sieg?(WA?'Die Stadt ist erobert.':'Die Siedlung ist erobert.'):(WA?'Die Stadt ist gefallen.':'Die Siedlung ist gefallen.')):sieg?'Der Feind weicht. Das Feld ist dein.':'Dein Heer ist zerschlagen.')+'</p><div class="liste">';
  let best=null;for(const u of U)if(u.side===0&&(u.kills||0)>=3&&(!best||u.kills>best.kills))best=u;   // Zusammenfassung (31.10., R9): Abschüsse, beste Einheit
  for(const u of U){if(u.side!==0)continue;
    h+='<div class="eh">'+bildHTML(u.def,0)+'<div class="t"><div class="n">'+u.name+(u===best?' <span class="best">★ beste Einheit</span>':'')+'</div><div class="v"><i style="width:'+(u.strength/u.np*100)+'%;background:#b8862f"></i><i style="width:'+(u.fled/u.np*100)+'%;background:#8a8478"></i><i style="width:'+(u.gef/u.np*100)+'%;background:#9c2a20"></i></div>'
      +'<small>Rest '+u.strength+' · geflohen '+u.fled+' · gefallen '+u.gef+' · Abschüsse '+(u.kills||0)+'</small></div></div>';}
  {const g=U.find(u=>u.gen&&u.side===0);if(g){const fi=feldherrInfo(g);h+='<div class="zl" style="margin-top:6px"><span>Feldherr '+g.gname+'</span><b>'+(!fi.lebt?'gefallen':fi.verwundet?'verwundet':'unversehrt')+'</b></div>';}}
  h+='<div class="zl" style="margin-top:6px"><span>Gefallene '+SEITE[0]+' / '+SEITE[1]+'</span><b>'+gefallen[0]+' / '+gefallen[1]+'</b></div>'
    +'<div class="zl"><span>Geflohen '+SEITE[0]+' / '+SEITE[1]+'</span><b>'+fl[0]+' / '+fl[1]+'</b></div>'
    +'<div class="zl"><span>Auf dem Feld '+SEITE[0]+' / '+SEITE[1]+'</span><b>'+rest[0]+' / '+rest[1]+'</b></div>'
    +'<div class="zl"><span>Wurfgeschosse: Treffer / abgewehrt</span><b>'+G.treffer+' / '+G.abgewehrt+'</b></div>'
    +'</div>'+(OPT.onEnde?'<button class="plak" id="bNoch"><i><img alt="" src="'+SYMB.weiter+'"></i><span><b>Weiter</b></span></button>'
      :'<button class="plak" id="bNoch"><i><img alt="" src="'+SYMB.angreifen+'"></i><span><b>Noch einmal</b></span></button>');
  e.className=sieg?'sieg':'nied';e.innerHTML=h;e.style.display='block';$('bNoch').onclick=OPT.onEnde?()=>{if(!abbauT)OPT.onEnde(ergebnisDaten(false));}:neu;
}
$('feinde').addEventListener('pointerdown',e=>{if(phase==='schlacht'&&!FE_AUF)e.stopPropagation();});
$('feinde').addEventListener('pointerup',e=>{if(phase==='schlacht'&&!FE_AUF){e.stopPropagation();feindeKlappen(true);}});
{const x=$('hgesten').querySelector('button');x.addEventListener('pointerdown',e=>e.stopPropagation());x.onclick=()=>hilfeGetan(7);}
$('bBegin').onclick=()=>LAU&&LAU.an?zuschlagen():start();
let rueckBereit=false;
$('bRueck').onclick=()=>{   // zweimal tippen: Schlacht verlassen = Rückzug
  if(!OPT.onEnde||abbauT)return;
  if(!rueckBereit){rueckBereit=true;btnText('bRueck','Wirklich?','Noch einmal tippen');$('bRueck').classList.add('rot');setTimeout(()=>{rueckBereit=false;if(!abbauT){btnText('bRueck','Rückzug','Schlacht verlassen');$('bRueck').classList.remove('rot');}},3500);return;}
  OPT.onEnde(ergebnisDaten(true));
};
$('bAlle').onclick=()=>{const L=U.filter(u=>u.side===0&&!gone(u)&&u.state!=='wartet'&&u.state!=='flieht');if(selM.size>=L.length&&L.length){select(-1);return;}selM.clear();for(const u of L)selM.add(u.i);sel=L.length?L[0].i:-1;uiAuswahl();};
$('bLauf').onclick=()=>{laufAn=!laufAn;for(const u of selListe())if(u.hasDest&&u.state!=='flieht'){u.run=laufAn&&!u.faNoRun;}hinweis(laufAn?'Befehle im Laufschritt. Laufen macht müde.':'Befehle im Schritt.');uiAktualisieren();};
$('bHalt').onclick=()=>{
  const L=selListe();if(!L.length)return;const s=L[0].stance==='angreifen'?'halten':'angreifen';
  for(const u of L){u.stance=s;if(s==='angreifen'&&!u.fern&&!u.engaged&&u.atkT<0&&phase==='schlacht')autoZiel(u);}uiAktualisieren();};
$('bFront').onclick=()=>{frontSchliessen();uiAktualisieren();};
$('bGruppe').onclick=()=>{const k=gruppeKnopf();if(k==='loesen')gruppeLoesen();else if(k)gruppeBilden();uiAktualisieren();};
$('bOrdnung').onclick=()=>{ordnAn=!ordnAn;ordnStand='';uiAktualisieren();};
{const x=$('ordn').querySelector('.x');x.addEventListener('pointerdown',e=>e.stopPropagation());x.onclick=()=>{ordnungZu();};}
$('ordn').addEventListener('pointerdown',e=>e.stopPropagation());
$('bSammeln').onclick=()=>{sammeln(0);uiAktualisieren();};
$('bAnfeuern').onclick=()=>{anfeuern(0);uiAktualisieren();};
$('bLoesen').onclick=()=>{for(const u of selListe())if(u.def.reit&&phase==='schlacht')loesen(u);uiAktualisieren();};
$('bPlaenk').onclick=()=>{const L=selListe();if(!L.length)return;const s=!L[0].plaenk;for(const u of L)if(u.fern)u.plaenk=s;uiAktualisieren();};
$('bFinte').onclick=()=>{let n=0,g='';for(const u of selListe())if(finteKann(u)){if(finteStart(u))n++;else g=finteGrund(u);}if(!n&&g)hinweis('Scheinflucht: '+g);uiAktualisieren();};
$('bRicht').onclick=()=>{if(!selListe().length)return;RICHT=!RICHT;if(RICHT)hinweis('Tippe dorthin, wohin sie schauen sollen');uiAktualisieren();};
$('bKarree').onclick=()=>{let an=null;for(const u of selListe()){if(!karreeKann(u))continue;if(an===null)an=!imKarreeBilden(u);karreeSchalten(u,an);}uiAktualisieren();};
$('bForm').onclick=()=>{const L=selListe();if(!L.length)return;const e=!L[0].eng;for(const u of L){u.eng=e;faehigFk(u);}uiAktualisieren();};
$('bFaeh').onclick=()=>{let an=null;for(const u of selListe()){const n=faehigWahl(u);if(n==='feuerpfeil'){if(an===null)an=!u.fp;if(!!u.fp!==an)faehigAnwenden(u,n);}else if(n)faehigAnwenden(u,n);}uiAktualisieren();};   // Gruppe: alle gleich schalten
$('bPause').onclick=()=>{pausiert=!pausiert;uiAktualisieren();};
$('bBlick').onclick=()=>blickWechsel();
$('bTempo').onclick=()=>{const T=[.5,1,2,4];tempoV=T[(T.indexOf(tempoV)+1)%T.length]||1;hinweis('Tempo '+tempoTxt(tempoV)+'×'+(tempoV<1?' – halb so schnell':tempoV===1?' – gewöhnlich':' – schneller')+'  (½ · 1 · 2 · 4)');uiAktualisieren();};
$('bGrafik').onclick=()=>setGrafik(GRAFIK_ORDNUNG[(GRAFIK_ORDNUNG.indexOf(grafikName)+1)%3]);
for(const id of['bOrdnung','bBegin','bAlle','bGruppe','bFront','bLauf','bHalt','bPlaenk','bLoesen','bFinte','bForm','bRicht','bFaeh','bSammeln','bAnfeuern','bPause','bTempo','bBlick','bGrafik','bTon','bRueck'])$(id).addEventListener('pointerdown',e=>e.stopPropagation());


