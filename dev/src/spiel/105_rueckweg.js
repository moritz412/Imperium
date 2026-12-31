/* ===================== ✕ geht genau eine Ebene zurück (30.12., UI-Konzept Etappe 1) =====================
   Öffnet ein Tipp in einem Schauplatz oder Fenster eine tiefere Ebene (altes Fenster oder Unterseite), merkt RW die Seite davor.
   ✕ (auch Escape und „Abbrechen“) führt dorthin zurück, ohne Merker zur Karte. Fenster zu Fenster regelt weiter NAVSTK (077).
   Gilt überall, wo die neue Oberfläche gilt, und im Startmenü. */
let RW=[],RW_LAUF=false;
const rueckAn=()=>{try{return!$('#start').hidden||lstAn();}catch(e){return false;}};
// Die Ebene, die gerade zu sehen ist: Schlüssel und wie man sie wieder öffnet
function rwJetzt(){
  if(SZ.auf){const c=SZ.el.className,k=c.split(' ')[0];
    if(k==='mnsz')return{art:'sz',key:k,auf:openMenu};if(k==='hfsz')return{art:'sz',key:k,auf:openHelp};if(k==='wsz')return{art:'sz',key:k,auf:szEco};
    if(k==='dsz')return{art:'sz',key:k,auf:szDipWand};if(c==='karte dkarte'){const f=DSZ.f;return{art:'sz',key:'dk',auf:()=>szDip(f)};}
    if(c==='karte'){const r=RSZ.reg;return{art:'sz',key:'karte:'+(r||''),auf:()=>szReich(r)};}
    if(k==='hsz'){const le=/lesz/.test(c);return{art:'sz',key:le||!leuteAn()?'hof':'amt',auf:le?szLeute:szHof};}if(k==='hfu')return{art:'sz',key:'hfu:'+HOFU.key,auf:HOFU.auf};if(k==='hz2'){const t=(/hz-(\w+)/.exec(c)||[])[1];return{art:'sz',key:'hof',auf:t==='ag'?()=>openHof('ag'):()=>szHof2(t),...(t==='ag'?{key:'geheim'}:{})};}
    if(k==='vsz'){const f=VSZ.f;return{art:'sz',key:'vsz',auf:()=>openDiplomacy(f)};}
    if(k==='stsz'&&!/rosz|gvsz/.test(c)){const pi=STZ.pi;return{art:'sz',key:k,auf:()=>szStadt(pi)};}
    if(k==='hrsz'){const id=HT.id,m=HT.m,x=HT.x;return{art:'sz',key:'heer'+(m?':'+m:''),auf:()=>szHeer(id,m,x)};}
    if(k==='gssz')return{art:'sz',key:k,auf:szGesch};if(k==='mrsz'){const w=MH_W;return{art:'sz',key:k,auf:()=>szMehr(w)};}
    if(k==='fsz')return{art:'sz',key:k,auf:()=>openResearch()};if(k==='lgsz')return{art:'sz',key:k,auf:szLage};
    return{art:'sz',key:c,auf:null};}
  if($('#modal').hidden)return null;
  const n=NAV_CUR,stk=NAVSTK.slice();
  return{art:'md',key:'md:'+(n?n.fn:'?'),auf:n?()=>{NAVSTK=stk.slice();NAV_BACKING=true;SZ_ALT=true;try{window[n.fn].apply(null,n.a);}finally{NAV_BACKING=false;SZ_ALT=false;}}:null};}
const rwZurueck=()=>{const x=RW.pop();if(x)try{x.auf();}catch(e){console.warn('Rückweg',e);RW=[];}};
// nach dem Tippen vergleichen: tiefer gegangen, zurück oder fort zur Karte
function rwNach(vor,zurueck){const n=rwJetzt();
  if(!n){if(zurueck)rwZurueck();else RW=[];}
  else if(RW.length&&RW[RW.length-1].key===n.key)RW.pop();
  else if(!zurueck&&vor&&vor.key!==n.key){const i=RW.findIndex(x=>x.key===n.key);if(i>=0)RW.length=i;else if(vor.auf&&(vor.art==='sz'||n.art==='sz'))RW.push(vor);}
  // neben ✕ steht kein zweites „Zurück“
  if(n&&n.art==='md'&&RW.length)for(const b of $('#dialog').querySelectorAll('.actions button'))if(/^‹?\s*Zurück$/.test(b.textContent.trim()))b.style.display='none';
  document.body.classList.toggle('einx',!$('#modal').hidden&&rueckAn());}
function rwMerke(zurueck){if(RW_LAUF)return;const vor=rwJetzt();RW_LAUF=true;setTimeout(()=>{RW_LAUF=false;try{rwNach(vor,zurueck);}catch(e){console.warn('Rückweg',e);}},0);}
addEventListener('click',e=>{if(RW_LAUF)return;const t=e.target;if(!t.closest)return;if(!rueckAn()||!t.closest('#szene,#modal')){RW=[];return;}
  const b=t.closest('button');rwMerke(!!b&&(b.matches('.szx,.dlgx,.dlgback,[data-nein]')||/^(Abbrechen|Lieber nicht|‹?\s*Zurück)$/.test(b.textContent.trim())));},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&SZ.auf&&rueckAn())rwMerke(true);},true);
// Startmenü-Fenster tragen dasselbe dunkle Kleid wie im Spiel (auch ohne laufende Partie)
new MutationObserver(()=>{try{kleidNeu(lstAn()&&!$('#top').hidden);}catch(e){console.warn('Kleid',e);}}).observe($('#modal'),{attributes:true,attributeFilter:['hidden','class']});
{const st=document.createElement('style');st.textContent='body.einx #dialog .dlgback{display:none!important}';document.head.appendChild(st);}
