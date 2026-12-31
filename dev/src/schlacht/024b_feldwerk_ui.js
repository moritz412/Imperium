/* ====================================================================================================
   Feldbefestigung in der Aufstellung (31.12.): Der Verteidiger einer Feldschlacht setzt höchstens drei Stücke, passend zur Zeit.
   Knopf „Schanzen“ → Stück wählen (eine Spalte) → aufs Feld tippen; die Front zeigt zum Feind. Ein gesetztes Stück antippen nimmt es zurück.
   ==================================================================================================== */
const FW_MAX=3;
const FW_STUECK={   // Strecken: [Art, x0, vor0, x1, vor1] – x quer, vor = zum Feind
  graben:{n:'Wall und Graben',d:'Fußvolk kommt nur langsam hinüber, Reiter gar nicht. Deckt gegen Geschosse.',s:[['schanz',-12,0,-4,0],['schanz',-4,0,4,0],['schanz',4,0,12,0]]},
  pfaehle:{n:'Pfahlreihe',d:'Angespitzte Pfähle: Reiter prallen ab. Fußvolk räumt sie langsam weg.',s:[['pfaehle',-10,0,-2,0],['pfaehle',-2,0,6,0],['pfaehle',6,0,10,0]]},
  verhau:{n:'Verhau',d:'Gefällte Äste bremsen alle und halten Reiter auf. Brennt gut.',s:[['verhau',-10,0,-2,0],['verhau',-2,0,6,0],['verhau',6,0,10,0]]},
  wagen:{n:'Wagenburg',d:'Verkettete Wagen: niemand kommt hindurch, bis eine Lücke gerissen ist.',s:[['wagen',-12,-3,-4,0],['wagen',-4,0,4,0],['wagen',4,0,12,-3]]},
  korb:{n:'Schanzkörbe',d:'Brustwehr für Geschütze und Schützen. Kanonenkugeln zerschlagen sie.',s:[['korb',-8,0,0,0],['korb',0,0,8,0]]},
  reiter:{n:'Spanische Reiter',d:'Halten jede Reiterei auf. Fußvolk räumt sie weg.',s:[['reiter',-8,0,0,0],['reiter',0,0,8,0]]},
  schanze:{n:'Erdschanze',d:'Graben und Brustwehr mit Flügeln. Starke Deckung, nichts für Reiter.',s:[['schanz',-13,-6,-7,0],['schanz',-7,0,0,0],['schanz',0,0,7,0],['schanz',7,0,13,-6]]},
  flesche:{n:'Flesche',d:'Offener Winkel aus Erde: deckt von vorn und von der Seite, hinten offen.',s:[['schanz',-11,-7,0,3],['schanz',0,3,11,-7]]},
  redoute:{n:'Redoute',d:'Geschlossene Schanze mit Zugang von hinten. Ein Stützpunkt für Geschütze.',s:[['schanz',-10,4,0,4],['schanz',0,4,10,4],['schanz',10,4,10,-8],['schanz',10,-8,4,-8],['schanz',-4,-8,-10,-8],['schanz',-10,-8,-10,4]]}};
const FW_ZEIT=[['graben','pfaehle','verhau'],['wagen','graben','verhau'],['pfaehle','wagen','graben'],['korb','reiter','schanze'],['flesche','redoute','reiter','verhau']];
const fwEpoche=s=>Math.max(0,Math.min(4,...[Math.max(0,...U.filter(u=>u.side===s).map(u=>u.ein.epoche|0))]));
const fwDarf=()=>!!FWK&&!FWK.lager&&FWK.seite===0&&!KIS[0]&&phase==='aufstellung'&&!WA&&!HINT&&!BESUCH;
function fwBildchen(art,px=64,ton='#d9b36a'){   // Draufsicht aus denselben Strecken, die gesetzt werden
  const P=FW_STUECK[art].s.map(([t,a,b,c,d])=>`<line x1="${32+a*2}" y1="${22-b*2}" x2="${32+c*2}" y2="${22-d*2}" stroke="${t==='wagen'?'#b98a52':t==='verhau'?'#7f8f4e':t==='schanz'?'#a8895a':ton}" stroke-width="${t==='schanz'?6:t==='wagen'?7:4}" stroke-dasharray="${t==='pfaehle'||t==='reiter'?'2 3':t==='korb'?'5 1.5':t==='wagen'?'7 2':t==='verhau'?'4 1':''}"/>`).join('');
  return'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px*.72}" viewBox="0 0 64 46"><path d="M32 2l5 6h-10z" fill="#e0705c"/>${P}</svg>`);}
let fwModus=null;
function fwPlatz(art,x,z,seite){   // setzt ein Stück; false, wenn der Ort nicht taugt
  const f=seite===0?1:-1;x=Math.max(-FELD_X+16,Math.min(FELD_X-16,x));z=-f*Math.max(12,Math.min(FELD_Z-16,-z*f));
  if(FWK.nass(x,z)||FWK.stuecke.some(p=>Math.hypot(p.x-x,p.z-z)<14))return false;
  FWK.stueckNeu(art,x,z,seite,FW_STUECK[art].s);return true;}
function fwTipp(x,z){   // Tipp aufs Feld in der Aufstellung; true = verbraucht
  if(!fwModus||!fwDarf())return false;
  const p=FWK.stuecke.find(q=>q.seite===0&&q.segs.some(s=>FWK.dist(s,x,z)<4));
  if(p){FWK.stueckWeg(p);hinweis(FW_STUECK[p.art].n+' zurückgenommen.');}
  else if(FWK.stuecke.length>=FW_MAX)hinweis('Drei Stücke stehen. Tippe eines an, um es zurückzunehmen.');
  else if(fwPlatz(fwModus,x,z,0)){ereignis('aufprall',x,z);if(FWK.stuecke.length>=FW_MAX){fwModus=null;hinweis('Alle drei Stücke stehen.');}}
  else hinweis('Hier geht es nicht: zu nah am letzten Stück oder im Wasser.');
  uiAktualisieren();return true;}
function fwMenue(){
  const e=$('gefechte'),ep=fwEpoche(0),voll=FWK.stuecke.length>=FW_MAX;
  e.innerHTML='<h3>Befestigen · '+FWK.stuecke.length+' von '+FW_MAX+'</h3>'+FW_ZEIT[ep].map(a=>{const A=FW_STUECK[a];return'<button class="gf fwgf" data-a="'+a+'"'+' style="display:flex;gap:10px;align-items:center;text-align:left'+(voll?';opacity:.5':'')+'"><img alt="" width="64" height="46" style="flex:none" src="'+fwBildchen(a)+'"><span><b>'+A.n+'</b><small style="display:block">'+A.d+'</small></span></button>';}).join('')+
    (FWK.stuecke.length?'<button class="gf fwgf" data-a="weg"><b>Zurücknehmen</b><small>Danach ein gesetztes Stück antippen.</small></button>':'');
  e.classList.add('an');const b=$('bSchanz').getBoundingClientRect(),h=e.offsetHeight,w=e.offsetWidth;e.style.left=Math.max(8,b.left-w-10)+'px';e.style.top=Math.max(8,Math.min(innerHeight-h-8,b.top))+'px';
  e.querySelectorAll('.fwgf').forEach(k=>{k.addEventListener('pointerdown',ev=>ev.stopPropagation());k.onclick=()=>{gefechteZu();const a=k.dataset.a;
    fwModus=a==='weg'?FW_ZEIT[ep][0]:a;hinweis(a==='weg'||voll?'Tippe ein gesetztes Stück an, um es zurückzunehmen.':'Tippe auf dein Feld: '+FW_STUECK[a].n+'. Die Front zeigt zum Feind.');uiAktualisieren();};});}
function fwKnopf(){
  const b=$('bSchanz'),da=fwDarf();if(!da)fwModus=null;b.hidden=!da;if(!da)return;
  btnText('bSchanz','Schanzen',FWK.stuecke.length+' von '+FW_MAX);btnMarke('bSchanz',FWK.stuecke.length?String(FWK.stuecke.length):'');klasse(b,'an',!!fwModus);
  const i=b.querySelector('img'),a=FW_ZEIT[fwEpoche(0)][0];if(i._k!==a){i._k=a;i.src=fwBildchen(a,64,'#f0d090');}}
/* Computer als Verteidiger: maßvoll, höchstens zwei Stücke, vor Geschütze oder Schützen */
function fwKiSetzen(){
  if(!FWK||FWK.lager||FWK.stuecke.length||!KIS[FWK.seite]||!(OPT.extern||GEL.feldwerk))return;
  const s=FWK.seite,f=s===0?1:-1,ep=fwEpoche(s),M=U.filter(u=>u.side===s&&u.state!=='wartet'),reit=U.some(u=>u.side!==s&&u.def.reit);
  const nach=L=>L.sort((a,b)=>b.strength-a.strength),Z=[...nach(M.filter(u=>u.art)),...nach(M.filter(u=>u.fern&&!u.art&&!u.def.reit))];
  const deck=['pfaehle','wagen','pfaehle','korb','flesche'][ep],sperre=['verhau','verhau','pfaehle','reiter','reiter'][ep];
  if(Z[0])fwPlatz(deck==='wagen'&&!/german|nordisch|slaw|kelt/.test(Z[0].ein.kultur||'')?'graben':deck,Z[0].cx,Z[0].cz+f*(Z[0].rz+5),s);
  if(reit&&(GSAAT|0)%3){const F=nach(M.filter(u=>!u.art&&!u.def.reit&&u!==Z[0]));const u=F[0];if(u)fwPlatz(sperre,u.cx+(u.cx<0?-1:1)*(u.rx+9),u.cz+f*(u.rz+4),s);}
}
{const b=document.createElement('button');b.className='plak';b.id='bSchanz';b.hidden=true;b.innerHTML='<i><img alt=""></i><span><b>Schanzen</b><small></small></span>';$('bBegin').after(b);
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=()=>{if(!fwDarf())return;if($('gefechte').classList.contains('an')){gefechteZu();return;}if(fwModus){fwModus=null;hinweisLeeren();uiAktualisieren();return;}fwMenue();};}
