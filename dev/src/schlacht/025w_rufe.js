/* ====================================================================================================
   Rufe der eigenen Offiziere (31.12., Hörprobe 3 von Moritz freigegeben: „passt. Ist das Beste bis jetzt“). Stimmen: Qwen3-TTS (Apache 2.0), Dateien ton/s_rf_*.mp3.
   Selten und nur bei echten Anlässen: insgesamt höchstens ein Ruf alle RUF_ALLE Sekunden, derselbe erst nach RUF_GLEICH. Nur die eigene Seite ruft.
   ==================================================================================================== */
const RUF_ALLE=11,RUF_GLEICH=50;
const RUFE={z:-1e9,l:{},t:0,n:{},ev:{},sagt:0,bricht:new Set(),flieht:new Set(),eng:new Set(),neu(){this.z=-1e9;this.l={};this.t=0;this.n={};this.ev={};this.sagt=0;this.bricht.clear();this.flieht.clear();this.eng.clear();}};
/* wichtig = darf den Abstand zum letzten Ruf auf ein Drittel kürzen */
function ruf(art,wichtig){
  const n=performance.now()/1000;if(n-RUFE.z<(wichtig?RUF_ALLE/3:RUF_ALLE)||n-(RUFE.l[art]||-1e9)<RUF_GLEICH)return false;
  RUFE.z=n;RUFE.l[art]=n;RUFE.n[art]=(RUFE.n[art]||0)+1;ereignis('rf_'+art,ziel.x,ziel.z);return true;}
const _rfV=new THREE.Vector3();
function rufSeite(u,v){const x=q=>_rfV.set(q.mx,H(q.mx,q.mz)+1,q.mz).project(camera).x;return x(v)<x(u)?'links':'rechts';}   // vom Bild aus, das der Spieler sieht
function rufeTakt(dt){
  if((RUFE.t+=dt)<.5)return;RUFE.t=0;if(!RUFE.sagt&&schlachtZ<9*ZK){RUFE.sagt=1;if(U.filter(u=>u.side===0).length>3)ruf(Math.random()<.5?'rede':'rede2',true);return;}
  const seit=k=>{const a=RUFE.ev[k]||0,b=evZ[k]||0;RUFE.ev[k]=b;return b>a;},sturm=WA&&angr()===0;
  if(seit('tor_bruch')&&sturm&&ruf('tor',true))return;
  if(seit('mauer_sturz')&&sturm&&ruf('bresche',true))return;
  const pfeil=seit('treffer_fern'),alt=!U.some(u=>u.side===0&&(u.ein.epoche|0)>=3);
  for(const u of U){
    if(u.side===1){if(u.state==='flieht'&&!RUFE.bricht.has(u.i)){RUFE.bricht.add(u.i);if(ruf('brechen'))return;}continue;}
    if(gone(u))continue;
    if(u.state==='flieht'){if(!RUFE.flieht.has(u.i)){RUFE.flieht.add(u.i);if(RUFE.flieht.size>1&&ruf('zurueck'))return;}continue;}
    if(u.engaged){
      if(!RUFE.eng.has(u.i)){RUFE.eng.add(u.i);if(u.stoss||u.def.reit){if(ruf('gebruell'))return;}else if(ruf(Math.random()<.5?'angriff':'vor'))return;}
      if(u.morale<FLIEH_MORAL+14&&ruf(Math.random()<.5?'stand':'weicht'))return;
      continue;}
    if(u.def.reit||u.art)continue;
    for(const v of U)if(v.side===1&&v.def.reit&&!gone(v)&&v.state!=='flieht'&&!v.engaged&&v.hasDest){const d=Math.hypot(v.mx-u.mx,v.mz-u.mz);if(d<65&&d>18&&ruf(rufSeite(u,v)))return;}
  }
  if(pfeil&&alt&&U.some(u=>u.side===1&&u.fern&&u.mun>0&&!gone(u)))ruf(Math.random()<.5?'schilde':'pfeile');}
