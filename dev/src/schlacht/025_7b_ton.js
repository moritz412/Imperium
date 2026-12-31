/* ====================================================================================================
   7b  TON  (Web Audio; Vorgabe dev/docs/schlacht_ton.md). Dateien: ton/m_<id>_<a|b>.mp3 (Musik), ton/s_<art>_<n>.mp3 (Geräusche).
   Alles optional: fehlende Dateien werden still übergangen und beim Schlachtbeginn sowie alle 60 s erneut versucht.
   Kein Knoten pro Bild: Teppiche sind Dauerschleifen mit gleitender Lautstärke, Einzelgeräusche kurzlebige Quellen (≤ 12), Zählung 5 Hz.
   ==================================================================================================== */
const TON=(()=>{
  const DIR=AS+'ton/',MAXM=7,POLY=16,HOER=60,FADE=3.5;
  const SFX={klirren:8,schild:6,schildstoss:4,treffer:6,tod:6,speer:4,ruestung:4,kriegsgeschrei:4,horn:4,sieg_jubel:2,marsch:2,sturm:2,kampflaerm_nah:3,kampflaerm_fern:2,wind:2,wiese:1,wald:1,wueste:1,kueste:1,fluss:1,regen:1,pfeil:4,pfeil_treffer:4,schleuder:3,wurf:3,muskete:5,kanone:3,
    hufe_galopp:2,hufe_trab:1,wiehern:4,reiter_aufprall:3,pferd_tod:2,elefant_trompete:4,elefant_schritte:1,elefant_panik:2,elefant_tod:2,feldherr_ruf:3,anfeuern_jubel:2,flucht:1,
    ramme:3,mauer_treffer:3,mauer_sturz:2,tor_bruch:1,leiter:2,katapult:2,feuer:1,glocke:1,gong:1,trommel_marsch:1,trommel_krieg:1,donner:2,
    koerperfall:8,aufprall_linie:4,schild_dumpf:6,schritt_nah:6,gedraenge_tief:3,masse_fern:2,huf_donner:3,aechz:8,ruf_nah:6};
  const RUFN=['rede','rede2','schilde','pfeile','links','rechts','stand','weicht','vor','angriff','tor','bresche','brechen','zurueck','sieg','gebruell'];for(const r of RUFN)SFX['rf_'+r]=2;   // Rufe der Offiziere (31.12.), wann: 025w_rufe.js   // Koerper- und Nahschicht (23.12.): dev/pc/ton_nah.py   // Sturm, Trommeln, Donner (22.12.): gerechnet mit dev/pc/ton_sturm.py   // Reiterei (30.10.): Dateien entstehen am PC, fehlende werden still übergangen
  /* Musik nach der Kultur der Spielerseite (31.10.): Aufmarsch- und Kampfstück des eigenen Volkes, sonst die allgemeinen Stücke */
  const KMUS={latein:'rom',griechisch:'hellen',punisch:'karthago',berber:'karthago',iberisch:'karthago',aegyptisch:'karthago',semitisch:'karthago',keltisch:'kelt',germanisch:'kelt'};
  let KULT='rom';
  const KAMPF=['kampf_4','kampf_5','kampf_6'];   // 30.12.: komponiert aus dem Trailerthema (dev/film/musik/schlacht.py)
  const GR={   // Zustand -> Gruppen in Ausweichreihenfolge (erste Gruppe mit geladenem Stück gewinnt)
    ruhe:[['ruhe_3']],
    aufmarsch:[['aufmarsch_rom','aufmarsch_neu'],['aufmarsch_rom','aufmarsch_karthago','aufmarsch_kelt','aufmarsch_hellen'],KAMPF],
    kampf:[KAMPF],
    hoehepunkt:[['hoehepunkt_3'],KAMPF],
    sieg:[['sieg_3']],niederlage:[['niederlage_3']]};
  const FAC={ruhe:.8,aufmarsch:.8,kampf:1,hoehepunkt:1,sieg:.9,niederlage:.8};
  /* Spielereignis -> Geräuschart · v Lautstärke · t Mindestabstand (s) je Ereignisart · w Hörweite (m) */
  const EV={
    klirren:{a:'klirren',v:.45,t:.22,tp:4200,h:.85,metall:1},schild:{a:'schild',v:.45,t:.22,tp:4800,h:.85,metall:1},schildstoss:{a:'schildstoss',v:.85,t:.2},treffer:{a:'treffer',v:.55,t:.35},tod:{a:'tod',v:.42,t:2.2},speer:{a:'speer',v:.55,t:.2,metall:1},
    schild_dumpf:{a:'schild_dumpf',v:.6,t:.11},koerperfall:{a:'koerperfall',v:.8,t:.2,w:80},aufprall_linie:{a:'aufprall_linie',v:1,t:.45,w:220},
    aechz:{a:'aechz',v:.34,t:.6,w:45,nah:1,tp:3600},ruf_nah:{a:'ruf_nah',v:.4,t:1.7,w:70,nah:1},schritt_nah:{a:'schritt_nah',v:.55,t:.18,w:40,nah:1},ruestung:{a:'ruestung',v:.2,t:.45,w:40,nah:1,tp:4200,h:.85},
    pfeil:{a:'pfeil',v:.55,t:.12},wurf:{a:'wurf',v:.7,t:.2},muskete:{a:'muskete',v:.75,t:.05,w:260},kanone:{a:'kanone',v:1,t:.2,w:900},schleuder:{a:'schleuder',v:.7,t:.15},treffer_fern:{a:'pfeil_treffer',v:.8,t:.15},abgewehrt:{a:'schild_dumpf',v:.7,t:.15},
    kriegsgeschrei:{a:'kriegsgeschrei',v:.6,t:6,w:140},feldherr_ruf:{a:'feldherr_ruf',v:.9,t:4,w:220},anfeuern:{a:'anfeuern_jubel',v:.9,t:4,w:220},flucht:{a:'flucht',v:.6,t:4,w:160},
    aufprall:{a:'reiter_aufprall',v:.8,t:.18,w:110},wiehern:{a:'wiehern',v:.5,t:5,w:120},pferd_tod:{a:'pferd_tod',v:.55,t:1.8},trompeten:{a:'elefant_trompete',v:.7,t:3.5,w:260},elefant_panik:{a:'elefant_panik',v:.8,t:2.5,w:220},elefant_tod:{a:'elefant_tod',v:.75,t:2},horn:{a:'horn',v:1,t:4,w:400},
    ramme:{a:'ramme',v:1,t:.7,w:260},mauer_treffer:{a:'mauer_treffer',v:.9,t:.25,w:320},mauer_sturz:{a:'mauer_sturz',v:1,t:1.5,w:600},tor_bruch:{a:'tor_bruch',v:1,t:1.5,w:500},leiter:{a:'leiter',v:.8,t:.6,w:180},katapult:{a:'katapult',v:.75,t:.12,w:220},glocke:{a:'glocke',v:.42,t:20,w:900},gong:{a:'gong',v:.5,t:20,w:900},donner:{a:'donner',v:.55,t:9,w:1e5},sieg_jubel:{a:'sieg_jubel',v:1,t:5,w:1e5},jubel_klein:{a:'anfeuern_jubel',v:.45,t:7,w:130}};
  for(const r of RUFN)EV['rf_'+r]={a:'rf_'+r,v:/rede/.test(r)?1:.85,t:3,w:1e5};
  for(const k in EV)EV[k].l=-1e9;
  /* Ladeliste: Musik (je Stück zuerst Fassung a, sonst b; höchstens MAXM Stück im Speicher) und Geräusche; Reihenfolge = Wichtigkeit */
  const LISTE=[];
  const M_FEHLT={m_aufmarsch_rom_a:1};   // beim Erzeugen aussortiert: gleich die andere Fassung laden (kein 404)
  const mItem=id=>({alt:['m_'+id+'_a','m_'+id+'_b'].filter(n=>!M_FEHLT[n]),id,art:null,ok:false});
  const OM=OPT.musik||{},KAM=id=>({alt:[id],id,art:null,ok:false,lad:()=>OM.laden(id)});   // Musik der Kampagne nach Volk und Epoche (22.12.)
  if(OM.marsch)LISTE.push(KAM(OM.marsch));   // OM.kampf (altes Kampfstück je Epoche) ist durch KAMPF ersetzt
  LISTE.push(mItem('kampf_4'));
  const SFX_FEHLT={s_speer_1:1};   // beim Erzeugen aussortiert (fast stumm)
  const KLB={wald:GKL==='wald',wueste:GKL==='wueste',kueste:!!(GEL&&GEL.kueste),fluss:!!FLU,regen:WET==='regen',donner:WET==='regen'};   // Klima-Teppiche nur laden, wenn gebraucht
  {const m=GEL&&GEL.mauer,ep0=m?m.ep:0,st=m&&m.stil||'',B=!!(m&&(m.sturm||m.schaden>.1));for(const a of['ramme','mauer_treffer','mauer_sturz','tor_bruch','leiter'])KLB[a]=!!(m&&m.sturm);KLB.feuer=B;
    KLB.gong=!!(m&&m.sturm&&/^ostasien|suedost/.test(st));KLB.glocke=!!(m&&m.sturm&&!st&&m.art==='stein'&&ep0>=1&&ep0<=3);}
  const VORN={ramme:1,leiter:1,tor_bruch:1,mauer_sturz:1,mauer_treffer:1,feuer:1,glocke:1,gong:1};   // im Sturm zuerst, sonst gar nicht geladen
  for(const a of Object.keys(SFX).sort((x,y)=>(VORN[y]||0)-(VORN[x]||0)))for(let n=1;n<=SFX[a];n++)if(!/^rf_/.test(a)&&(!(a in KLB)||KLB[a])&&!SFX_FEHLT['s_'+a+'_'+n])LISTE.push({alt:['s_'+a+'_'+n],id:null,art:a,ok:false});
  for(const id of ['ruhe_3','aufmarsch_neu','hoehepunkt_3','sieg_3','niederlage_3','aufmarsch_%','kampf_%','kampf_5','kampf_6']){const m=mItem(id);if(id.endsWith('%'))m.kz=id;LISTE.push(m);}
  for(const r of RUFN)LISTE.push({alt:['s_rf_'+r+'_'+(Math.random()<.5?1:2)],id:null,art:'rf_'+r,ok:false});   // zuletzt und je Schlacht nur eine Fassung: spart die Hälfte des Speichers
  function kultSetzen(){   // stärkste Kultur der Spielerseite (nach Figuren); noch nicht geladene Volksstücke umstellen
    const z={};for(const u of U){const k=u.side===0&&u.ein&&KMUS[u.ein.kultur];if(k)z[k]=(z[k]||0)+u.np;}
    KULT='rom';for(const k in z)if(z[k]>(z[KULT]||0))KULT=k;
    if(OM.marsch){GR.ruhe=[[OM.marsch,'ruhe_3']];GR.aufmarsch=[[OM.marsch,'aufmarsch_neu'],KAMPF];
      for(const it of LISTE)if(it.id&&/%/.test(it.kz||it.id))it.ok=true;return;}   // Stücke für Rom, Karthago, Kelten und Griechen passen hier nicht
    GR.aufmarsch[0]=['aufmarsch_'+KULT,'aufmarsch_neu'];GR.kampf=[KAMPF.concat('kampf_'+KULT)];GR.hoehepunkt[1]=GR.kampf[0];
    for(const it of LISTE)if(it.kz&&!it.ok){it.id=it.kz.replace('%',KULT);it.alt=['m_'+it.id+'_a','m_'+it.id+'_b'].filter(n=>!M_FEHLT[n]);}
  }
  const MB={},SB={};          // geladene Puffer: Musik je Stück · Geräusche je Art (Liste)
  let abgebaut=false;
  let ctx=null,master=null,busM=null,busS=null,aktiv=false,figFertig=false,laedt=false,nM=0,nS=0,gespielt=0,retryT=0,tT=0;
  let volM=60,volG=80;
  try{const a=localStorage.getItem('schlachtTonM'),b=localStorage.getItem('schlachtTonG');if(a!==null&&!isNaN(+a))volM=Math.max(0,Math.min(100,+a));if(b!==null&&!isNaN(+b))volG=Math.max(0,Math.min(100,+b));}catch(e){}
  if(OPT.ton){tonAn=!!OPT.ton.an;volM=OPT.ton.m;volG=OPT.ton.g;}   // im Hauptspiel gelten die Tonwerte der Kampagne
  const kurve=v=>Math.pow(v/100,1.5);

  function lautstaerke(){
    if(!ctx)return;const n=ctx.currentTime;
    master.gain.setTargetAtTime(tonAn?1:0,n,.05);busM.gain.setTargetAtTime(kurve(volM),n,.05);busS.gain.setTargetAtTime(kurve(volG),n,.05);
  }
  let geteilt=null;
  let ctxLos=null;
  /* ---- Tonwache (28.12., Moritz: Ton fällt mitten in der Schlacht aus): iOS hält den Tonkontext bei Anruf, Kopfhörerwechsel oder Sperre an, mal gemeldet („interrupted“), mal bleibt nur die Uhr stehen.
     Einmal je Sekunde: angehalten → fortsetzen; Uhr steht → anhalten und fortsetzen; hilft das nicht, baut die nächste Berührung einen eigenen neuen Kontext. Die Puffer gelten für jeden Kontext weiter ---- */
  let eigen=false,tot=false,waT=0,waC=-1,waS=0,letzterStart=0,neuN=0;
  function wache(t){
    if(!ctx||abgebaut||t-waT<1000)return;const frisch=t-waT>4000;waT=t;if(document.hidden)return;
    if(nAkt>0&&t-letzterStart>15000)nAkt=0;   // verlorene Endmeldungen sperrten sonst nach und nach alle Stimmen
    if(ctx.state==='closed'){tot=true;aktiv=false;return;}
    if(ctx.state!=='running'){aktiv=false;waC=-1;if(gespielt&&++waS>=4)tot=true;try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}return;}
    const c=ctx.currentTime;if(frisch||c!==waC){waC=c;waS=0;tot=false;aktiv=true;return;}
    waS++;if(waS===2){const x=ctx;try{x.suspend().then(()=>x.resume()).catch(()=>{});}catch(e){}}else if(waS>=4){tot=true;aktiv=false;}
  }
  function neuerKontext(){   // nur aus einer Berührung heraus
    const alt=ctx,g=geteilt;try{if(cur)cur.src.stop();}catch(e){}for(const L of[AMB,HUF])for(const k in L){try{L[k].src.stop();}catch(e){}delete L[k];}
    if(ctxLos){try{ctxLos();}catch(e){}ctxLos=null;}try{master.disconnect();busM.disconnect();busS.disconnect();}catch(e){}
    if(!g&&alt&&alt.state!=='closed')try{alt.close().catch(()=>{});}catch(e){}
    if(stillAudio){try{stillAudio.pause();URL.revokeObjectURL(stillAudio.src);}catch(e){}stillAudio=null;}
    ctx=null;cur=null;nAkt=0;for(const k in EV)EV[k].l=-9;eigen=true;tot=false;waC=-1;waS=0;neuN++;
  }
  function ctxMachen(){
    if(ctx)return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    geteilt=null;try{const q=!eigen&&OPT.ton&&OPT.ton.ac;if(q&&q.state==='running')geteilt=q;}catch(e){}   // laufender Tonkontext der Kampagne: kein erneutes Antippen nötig
    try{ctx=geteilt||new AC();}catch(e){ctx=null;return;}
    const comp=ctx.createDynamicsCompressor();master=ctx.createGain();busM=ctx.createGain();busS=ctx.createGain();
    busM.connect(master);busS.connect(master);master.connect(comp);comp.connect(ctx.destination);
    master.gain.value=tonAn?1:0;busM.gain.value=kurve(volM);busS.gain.value=kurve(volG);
    const c0=ctx,hor=()=>{if(ctx===c0)aktiv=ctx.state==='running';};ctx.addEventListener('statechange',hor);ctxLos=()=>c0.removeEventListener('statechange',hor);   // der Tonkontext gehört oft der Kampagne: ohne Abmelden hielt er die ganze Schlacht im Speicher (~100 MB, 27.12.)
  }
  // iPhone: Web Audio ist bei eingeschaltetem Stummschalter still (iPad hat keinen). Abhilfe (30.10.): Audio-Profil „Wiedergabe“ melden
  // (Safari 16.4+) und beim ersten Tippen ein stilles, endloses <audio> starten – dann behandelt iOS den Ton wie Videoton.
  let stillAudio=null;
  function iosWiedergabe(){
    try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}
    if(stillAudio)return;
    try{
      const sr=8000,n=sr/2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
      w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
      v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
      stillAudio=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));stillAudio.loop=true;stillAudio.setAttribute('playsinline','');
      const p=stillAudio.play();if(p&&p.catch)p.catch(()=>{stillAudio=null;});
    }catch(e){stillAudio=null;}
  }
  function gestik(){   // erste Berührung (iOS): Kontext anlegen / fortsetzen
    if(tot)neuerKontext();
    iosWiedergabe();
    ctxMachen();if(!ctx)return;
    if(ctx.state!=='running'){try{const p=ctx.resume();if(p&&p.then)p.then(()=>{aktiv=ctx.state==='running';lade();},()=>{});}catch(e){}}
    aktiv=ctx.state==='running';lade();
  }
  for(const t of['pointerdown','pointerup','touchend','click','keydown'])lis(window,t,gestik,{capture:true,passive:true});
  lis(document,'visibilitychange',()=>{if(ctx&&!document.hidden&&ctx.state!=='running'&&ctx.state!=='closed'){try{ctx.resume().catch(()=>{});}catch(e){}}});

  /* ---- Laden: nacheinander, alles in try/catch, Puffer einmal dekodiert ---- */
  let nochmal=false;
  async function lade(wieder){
    if(laedt&&wieder)nochmal=true;   // Kampfbeginn, während noch geladen wird: danach gleich weiter, sonst blieben kampf_5/6 aus
    if(laedt||!ctx||!figFertig||abgebaut)return;laedt=true;
    try{
      let i=0,nR=nM;const arbeiter=async()=>{while(i<LISTE.length){const it=LISTE[i++];   // vier Dateien gleichzeitig, Reihenfolge = Wichtigkeit
        if(abgebaut||!ctx)break;
        if(it.ok||it.frei)continue;
        if(it.id){if(nR>=MAXM)continue;nR++;}
        for(const name of it.alt){
          try{
            let ab;if(it.lad){ab=await it.lad();if(!ab)continue;}else{const r=await fetch(DIR+name+'.mp3');if(!r.ok)continue;ab=await r.arrayBuffer();}
            const b=await new Promise((ok,no)=>{try{const p=ctx.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no);}catch(e){no(e);}});
            if(abgebaut||it.frei)break;
            if(it.id){MB[it.id]=b;nM++;}else{(SB[it.art]||(SB[it.art]=[])).push(b);nS++;}
            it.ok=true;break;
          }catch(e){}
        }
        if(it.id&&!it.ok)nR--;
      }};
      await Promise.all([0,1,2,3].map(arbeiter));
    }catch(e){}
    laedt=false;if(nochmal){nochmal=false;lade();}
  }

  /* ---- Einzelgeräusche im Raum ---- */
  let nAkt=0;const lastV={};
  /* Kamerahoehe: nah = einzelne Maenner (Schritte, Aechzen, Schilde), hoch = Masse und Ferne */
  const k01=v=>v<0?0:v>1?1:v,naehe=()=>k01((85-dist)/60),hoehe01=()=>k01((dist-40)/90);
  /* Schwellungen: jede Schicht atmet fuer sich (alle 3-8 s neues Ziel), in Atempausen wird es leiser */
  const WEL=[{v:1,z:1,n:0},{v:1,z:1,n:0},{v:1,z:1,n:0},{v:1,z:1,n:0}];let pauseK=0;
  function wellen(t){
    let n=0,m=0;for(const u of U)if(u.linie&&u.engaged&&!gone(u)){n++;if(u.pauseT>0)m++;}pauseK=n?m/n:0;
    for(let k=0;k<4;k++){const w=WEL[k];if(t>w.n){w.n=t+3000+Math.random()*5000;w.z=k===3?(Math.random()<.3?.15+Math.random()*.25:.6+Math.random()*.5):.55+Math.random()*.6;}w.v+=(w.z-w.v)*.12;}
  }
  function spiele(typ,x,z,verz){
    if(!aktiv||!tonAn)return;
    const e=EV[typ];if(!e)return;
    const now=ctx.currentTime;if(now-e.l<e.t||nAkt>=POLY)return;
    if(e.metall&&(nAkt>=POLY-7||Math.random()>WEL[3].v*(1-.6*pauseK)))return;   // Metall nur in Schwellungen und nie alle Stimmen
    const nf=naehe();if(e.nah&&nf<=0)return;
    const dx=x-ziel.x,dz=z-ziel.z,d=Math.sqrt(dx*dx+dz*dz),R=(e.w||HOER)+.3*dist;
    if(d>R)return;
    const arr=SB[e.a];if(!arr)return;
    e.l=now;
    let k=(Math.random()*arr.length)|0;if(arr.length>1&&k===lastV[e.a])k=(k+1)%arr.length;lastV[e.a]=k;
    const f=1-d/R,gv=e.v*Math.pow(f<0?0:f,1.4)*(.45+.55/(1+dist/120))*(e.nah?nf:e.metall?1-.7*hoehe01():1);
    if(gv<.01)return;
    let pan=(dx*Math.cos(az)-dz*Math.sin(az))/(d+10);pan=pan>.85?.85:pan<-.85?-.85:pan;   // rechts der Kamera = positiv
    const src=ctx.createBufferSource(),g=ctx.createGain();let p=null;
    src.buffer=arr[k];src.playbackRate.value=e.h?e.h+Math.random()*.15:.9+Math.random()*.18;g.gain.value=gv*(.75+Math.random()*.5);
    const d3=Math.hypot(d,dist);let fl=null;   // Entfernung zur Kamera: Luft schluckt die Höhen, der Schall braucht Zeit
    if(d3>60||e.tp){fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=Math.min(e.tp||2e4,Math.max(700,17000*Math.exp(-d3/170)));src.connect(fl);fl.connect(g);}else src.connect(g);
    if(ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(busS);}else g.connect(busS);
    nAkt++;gespielt++;letzterStart=performance.now();
    src.onended=()=>{nAkt=Math.max(0,nAkt-1);try{src.disconnect();g.disconnect();if(fl)fl.disconnect();if(p)p.disconnect();}catch(er){}};
    src.start(typ==='donner'||typ==='sieg_jubel'?0:now+Math.min(.9,d3/343)+(verz||0));
  }

  /* ---- Teppiche: Dauerschleifen, Lautstärke folgt der Zahl nahe kämpfender / marschierender Soldaten ---- */
  const AMB={};let nahK=0,fernK=0,marschK=0,sturmK=0,kampfGes=0;
  function ambQuelle(A,arr,k,blende){   // eine Schleife mit eigener Blende an den Lautstaerkeknoten der Schicht
    const n=ctx.currentTime,src=ctx.createBufferSource(),x=ctx.createGain();src.buffer=arr[k];src.loop=true;src.playbackRate.value=.94+Math.random()*.12;
    x.gain.setValueAtTime(blende?0:1,n);if(blende)x.gain.linearRampToValueAtTime(1,n+blende);src.connect(x);x.connect(A.g);src.start(0,Math.random()*src.buffer.duration);
    A.src=src;A.x=x;A.k=k;A.wechsel=n+8+Math.random()*7;
  }
  function ambStart(name){
    const arr=SB[name];if(AMB[name]||!arr||!arr.length)return;
    const g=ctx.createGain();g.gain.value=0;
    if(name==='kampflaerm_nah'){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;g.connect(f);f.connect(busS);}else g.connect(busS);   // das helle Klingen der Aufnahme daempfen
    const A=AMB[name]={g};ambQuelle(A,arr,(Math.random()*arr.length)|0,0);
  }
  function ambWechsel(){   // alle 8-15 s auf eine andere Fassung (bei nur einer: andere Stelle und Tonhoehe) ueberblenden
    const n=ctx.currentTime;
    for(const k in AMB){const A=AMB[k],arr=SB[k];if(!arr||n<A.wechsel)continue;const alt=A.src,x=A.x;
      x.gain.setValueAtTime(1,n);x.gain.linearRampToValueAtTime(0,n+2.5);alt.stop(n+2.6);alt.onended=()=>{try{alt.disconnect();x.disconnect();}catch(e){}};
      ambQuelle(A,arr,(A.k+1+((Math.random()*(arr.length-1))|0))%arr.length,2.5);}
  }
  /* Nahschicht: aus den Maennern nahe am Blickziel einige auswaehlen (Schritte, Ruestung, Aechzen, Zurufe) */
  const nGeh=new Int16Array(8),nKam=new Int16Array(8);let mGeh=0,mKam=0;
  function nahschicht(){
    if(phase!=='schlacht'&&phase!=='aufstellung'||pausiert||naehe()<=0)return;
    const nimm=(L,m)=>L[(Math.random()*Math.min(8,m))|0];
    if(mGeh&&Math.random()<mGeh/7){const i=nimm(nGeh,mGeh);spiele('schritt_nah',sX[i],sZ[i]);}
    if(mGeh&&Math.random()<mGeh/30){const i=nimm(nGeh,mGeh);spiele('ruestung',sX[i],sZ[i]);}
    if(mKam&&Math.random()<Math.min(.55,mKam/25)*WEL[0].v){const i=nimm(nKam,mKam);spiele('aechz',sX[i],sZ[i]);}
    if(mKam&&Math.random()<.09){const i=nimm(nKam,mKam);spiele('ruf_nah',sX[i],sZ[i]);}
  }
  function zaehlen(){
    nahK=fernK=marschK=sturmK=kampfGes=0;mGeh=mKam=0;
    const zx=ziel.x,zz=ziel.z,res=(L,m,i)=>{if(m<8)L[m]=i;else{const k=(Math.random()*(m+1))|0;if(k<8)L[k]=i;}};
    for(let i=0;i<NA;i++){
      const st=sSt[i];if(st>S_FLIEH)continue;
      const dx=sX[i]-zx,dz=sZ[i]-zz,d2=dx*dx+dz*dz;
      if(d2<900){if(st===S_KAMPF)res(nKam,mKam++,i);else if(sVX[i]*sVX[i]+sVZ[i]*sVZ[i]>.5)res(nGeh,mGeh++,i);}
      if(st===S_KAMPF&&sFoe[i]>=0){kampfGes++;if(d2<2500)nahK++;else if(d2<25600)fernK++;}
      else if(d2<3600){const v2=sVX[i]*sVX[i]+sVZ[i]*sVZ[i];if(v2>9)sturmK++;else if(v2>.8)marschK++;}
    }
  }
  const mn=(a,b)=>a<b?a:b;
  function feuerNah(){   // Brände der Stadt: laut nahe den Flammen, leises Prasseln über dem Feld
    const B=STADTWAND&&STADTWAND.userData.brand;if(!B||!B.length)return 0;let d=1e9;for(const q of B)d=Math.min(d,Math.hypot(q[0]-ziel.x,q[2]-ziel.z));return Math.max(.05,.6*Math.exp(-Math.hypot(d,dist*.6)/70));}
  let trA,marschS=0;
  function trommelArt(){   // Feldmusik der eigenen Seite: Rührtrommeln ab der Frühen Neuzeit in Europa, große Felltrommeln in Asien, Afrika, Amerika und im Orient
    marschS=0;for(let i=0;i<NA;i++)if(sSide[i]===0&&sSt[i]===S_FORM&&sVX[i]*sVX[i]+sVZ[i]*sVZ[i]>.6)marschS++;
    if(trA===undefined){const z={};for(const u of U)if(u.side===0&&u.ein)z[u.ein.kultur+'|'+(u.ein.epoche|0)]=(z[u.ein.kultur+'|'+(u.ein.epoche|0)]||0)+1;const k=Object.keys(z).sort((a,b)=>z[b]-z[a])[0]||'';trA=/chines|japan|korea|suedost|khmer|indisch|steppe|afrikan|habescha|indigen|arabisch|persisch/.test(k)?'krieg':+k.split('|')[1]>=3?'marsch':null;}
    return trA;}
  function teppiche(){
    const n=ctx.currentTime,sz=.5+.5/(1+dist/140),ruhig=phase==='schlacht'&&!pausiert;
    const ho=hoehe01(),nf=naehe(),w0=WEL[0].v*(1-.45*pauseK),w1=WEL[1].v*(1-.35*pauseK),w2=WEL[2].v,masse=ruhig?mn(1,kampfGes/140):0;
    const nah=ruhig?mn(1,nahK/40):0,fern=ruhig?mn(1,(fernK+nahK*ho)/70)*(1-.7*nah*(1-ho)):0,mar=ruhig?mn(1,marschK/50)*(1-.6*nah):0,stu=ruhig?mn(1,sturmK/40)*(1-.5*nah):0;
    const T={kampflaerm_nah:.6*nah*sz*(1-.6*ho)*w0,gedraenge_tief:.95*nah*sz*(1-.45*ho)*w1,kampflaerm_fern:.7*fern*w2,masse_fern:(.45*masse*(1-.6*nf)+.12*nah)*w2,marsch:.7*mar*sz,sturm:.8*stu*sz,wind:GKL==='schnee'?.4:.3,wiese:(GKL==='mittelmeer'||GKL==='steppe'?.25:GKL==='schnee'?.08:0)*(1-.8*nah),wald:KLB.wald?.3*(1-.8*nah):0,wueste:KLB.wueste?.3*(1-.7*nah):0,kueste:KLB.kueste?.28*(1-.8*nah):0,fluss:KLB.fluss?.22*(1-.8*nah):0,regen:KLB.regen?.4*(1-.5*nah):0,feuer:KLB.feuer?feuerNah()*(1-.35*nah):0};
    {const tr=ruhig?trommelArt():null,mt=tr?Math.min(1,marschS/45):0;T.trommel_marsch=tr==='marsch'?.34*mt*(1-.8*nah)*sz:0;T.trommel_krieg=tr==='krieg'?.42*mt*(1-.7*nah)*sz:0;}
    if(busM)busM.gain.setTargetAtTime(kurve(volM)*(1-.28*nah)*DI,n,DI<1?.1:1.2);   // im Getümmel tritt die Musik zurück
    for(const k in T){if(!AMB[k]&&T[k]>0)ambStart(k);const a=AMB[k];if(a)a.g.gain.setTargetAtTime(T[k],n,.6);}
    ambWechsel();
  }

  /* ---- Hufteppich: je bewegter Reitereinheit eine räumliche Schleife (Gang nach Tempo, Lautstärke nach Tempo, Zahl und Abstand) ---- */
  const HUF={};
  function hufAus(k){const h=HUF[k];if(!h)return;delete HUF[k];const n=ctx.currentTime;try{h.g.gain.cancelScheduledValues(n);h.g.gain.setTargetAtTime(0,n,.15);h.src.stop(n+.8);}catch(e){}h.src.onended=()=>{try{h.src.disconnect();h.g.disconnect();if(h.p)h.p.disconnect();}catch(er){}};}
  function schleifeSetzen(key,name,gv,pan){
    const n=ctx.currentTime;let h=HUF[key];
    if(h&&h.name!==name){hufAus(key);h=null;}
    if(!name||gv<.01){if(h)h.g.gain.setTargetAtTime(0,n,.3);return;}
    if(!h){
      const arr=SB[name],src=ctx.createBufferSource(),g=ctx.createGain();let p=null;
      src.buffer=arr[(Math.random()*arr.length)|0];src.loop=true;src.playbackRate.value=.93+Math.random()*.14;g.gain.value=0;src.connect(g);
      if(ctx.createStereoPanner){p=ctx.createStereoPanner();g.connect(p);p.connect(busS);}else g.connect(busS);
      src.start(0,Math.random()*src.buffer.duration);h=HUF[key]={name,g,src,p};
    }
    h.g.gain.setTargetAtTime(gv,n,.3);if(h.p)h.p.pan.setTargetAtTime(pan,n,.3);
  }
  function hufe(){
    const n=ctx.currentTime;
    for(const k in HUF){const u=U[parseInt(k,10)];if(!u||!u.def.reit)hufAus(k);}
    for(const u of U){
      if(!u.def.reit)continue;   // Elefanten (31.10.): schwere Schritte statt Hufe
      let name=null,gv=0,pan=0;
      if(phase==='schlacht'&&!pausiert&&!gone(u)&&u.sn>0&&!u.engaged){
        const sp=u.state==='flieht'?u.def.run:u.curSpeed;
        name=u.def.ele?(sp>1?'elefant_schritte':null):sp>5?'hufe_galopp':sp>1.5?'hufe_trab':null;
        if(name&&!SB[name])name=null;
        if(name){
          const dx=u.mx-ziel.x,dz=u.mz-ziel.z,d=Math.sqrt(dx*dx+dz*dz),R=90+.3*dist;
          if(d<R){const f=1-d/R;gv=.5*f*f*(u.def.ele?Math.min(1,u.sn/4)*Math.min(1,sp/3):Math.min(1,u.sn/20)*Math.min(1,sp/7))*(.45+.55/(1+dist/120));pan=Math.max(-.85,Math.min(.85,(dx*Math.cos(az)-dz*Math.sin(az))/(d+10)));}
        }
      }
      schleifeSetzen(u.i,name,gv,pan);
      const donner=name&&!u.def.ele&&name==='hufe_galopp'&&SB.huf_donner?'huf_donner':null;   // Hufdonner in Schichten: tiefe Erde unter dem Galopp
      schleifeSetzen(u.i+'d',donner,donner?gv*(1.3+.5*Math.min(1,u.sn/30)):0,pan);
    }
  }

  /* ---- Musik: ruhe → aufmarsch → kampf → hoehepunkt → sieg / niederlage; Überblendung FADE s ---- */
  let zust='ruhe',cur=null,letzteId='',kampfT=-1e9,wankT=0,hoeheT=-1e9;
  function zielZustand(t){
    if(phase==='ende')return ergebnis==='sieg'?'sieg':'niederlage';
    if(phase!=='schlacht')return'ruhe';
    if(kampfGes>=4)kampfT=t;
    const z=t-kampfT<15000?'kampf':'aufmarsch';
    let wank=zaehler.fliehende>=30;
    if(!wank)for(const u of U){if(!gone(u)&&u.strength>0&&u.morale<.35*u.def.mor&&(u.engaged||u.state==='flieht')){wank=true;break;}}
    if(wank){if(!wankT)wankT=t;}else wankT=0;
    if(zust==='hoehepunkt'){if(wank||t-hoeheT<25000)return'hoehepunkt';}
    else if(wank&&t-wankT>=1500){hoeheT=t;return'hoehepunkt';}
    return z;
  }
  function waehle(z){
    for(const g of GR[z]){
      const c=g.filter(id=>MB[id]);
      if(c.length){const c2=c.filter(id=>id!==letzteId),L=c2.length?c2:c;return L[(Math.random()*L.length)|0];}
    }
    return null;
  }
  function ausblenden(s,sek){
    const n=ctx.currentTime;
    try{s.g.gain.cancelScheduledValues(n);s.g.gain.setValueAtTime(s.g.gain.value,n);s.g.gain.linearRampToValueAtTime(0,n+sek);s.src.stop(n+sek+.1);}catch(e){}
    s.src.onended=()=>{try{s.src.disconnect();s.g.disconnect();}catch(e){}};
  }
  function spielen(id){
    const n=ctx.currentTime,b=MB[id],fa=FAC[zust]||1,src=ctx.createBufferSource(),g=ctx.createGain();
    const fi=cur?FADE:1.5;if(cur)ausblenden(cur,FADE);
    src.buffer=b;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(fa,n+fi);src.connect(g);g.connect(busM);src.start();
    cur={src,g,id,t0:n,dur:b.duration};letzteId=id;if(OPT.ton&&OPT.ton.anfang){const f=OPT.ton.anfang;OPT.ton.anfang=null;try{f();}catch(e){}}
  }
  function neuWaehlen(wechsel){
    const id=waehle(zust);
    if(id===null){if(cur){ausblenden(cur,FADE);cur=null;}return;}
    if(cur&&wechsel&&cur.id===id){   // dasselbe Stück passt auch zum neuen Zustand: weiterspielen
      const n=ctx.currentTime;try{cur.g.gain.cancelScheduledValues(n);cur.g.gain.setValueAtTime(cur.g.gain.value,n);cur.g.gain.linearRampToValueAtTime(FAC[zust]||1,n+FADE);}catch(e){}
      return;
    }
    spielen(id);
  }

  let donT=0,gloT=0,nachM=false;
  /* ---- Takt 5 Hz (aus der Hauptschleife) ---- */
  function schritt(t){
    wache(t);if(!aktiv||t-tT<200)return;tT=t;
    zaehlen();
    const w=zielZustand(t);
    if(w!==zust){zust=w;neuWaehlen(true);}
    else if(cur&&ctx.currentTime>cur.t0+cur.dur-FADE-.2)neuWaehlen(false);
    else if(!cur)neuWaehlen(false);
    {   // mehr Kampfstuecke: im Gefecht Ruhe und Aufmarsch freigeben, dafuer kampf_5/6 nachladen, auch in Kampagnenschlachten (Speicher bleibt bei MAXM)
      if((zust==='kampf'||zust==='hoehepunkt')&&!nachM){nachM=true;for(const it of LISTE)if(it.id&&/^ruhe|^aufmarsch/.test(it.id)&&!(cur&&cur.id===it.id)){it.frei=true;if(it.ok&&MB[it.id]){delete MB[it.id];it.ok=false;nM--;}}lade(true);}
      else if(phase==='aufstellung'&&nachM){nachM=false;for(const it of LISTE)it.frei=false;}}
    wellen(t);teppiche();hufe();nahschicht();
    if(phase==='schlacht'&&!pausiert){if(KLB.donner&&t>donT){if(donT)ereignis('donner',ziel.x,ziel.z);donT=t+22000+Math.random()*30000;}
      if((KLB.glocke||KLB.gong)&&t>gloT){gloT=t+(gloT?38000:24000);ereignis(KLB.gong?'gong':'glocke',0,RI?RI.cz:wandZ(70));}}   // Sturmglocke über der Stadt
    if(t-retryT>60000){retryT=t;lade();}   // fehlende Dateien später nachholen (ok-Marken bleiben, nur Fehlendes wird erneut angefragt)
  }
  let DI=1;
  function dicht(an,tief){DI=an?.2:1;try{if(ctx&&busM){busM.gain.setTargetAtTime(kurve(volM)*DI,ctx.currentTime,an?.1:.8);busS.gain.setTargetAtTime(kurve(volG)*(an&&tief?.3:1),ctx.currentTime,an?.08:.4);}}catch(e){}}
  function schlag(typ,x,z){try{if(ctx&&busS)busS.gain.setTargetAtTime(kurve(volG),ctx.currentTime,.02);}catch(e){}if(tonAn)spiele(typ==='tor'?'tor_bruch':typ==='flanke'||typ==='stoss'?'aufprall':'schildstoss',x,z);}   // Kinomoment: erst gedämpft, dann ein klarer Schlag   // Regie: Musik tritt zurück, Horn und Schreie tragen
  function start(){ereignis('horn',ziel.x,ziel.z);lade();retryT=performance.now();}
  function bereit(){kultSetzen();figFertig=true;if(OPT.ton&&OPT.ton.ac&&OPT.ton.ac.state==='running'){ctxMachen();aktiv=!!ctx&&ctx.state==='running';}lade();}

  /* ---- Bedienung: Knopf „Ton“ (kurz: an/aus · lang: Tonkarte mit Reglern) ---- */
  const kt=$('tonkarte');
  function karteInfo(){
    const z={ruhe:'Ruhe',aufmarsch:'Aufmarsch',kampf:'Kampf',hoehepunkt:'Höhepunkt',sieg:'Sieg',niederlage:'Niederlage'}[zust];
    $('tInfo').textContent=!ctx||!aktiv?'Tippe aufs Feld, dann startet der Ton.':(cur?'Es spielt: '+z+' ('+cur.id+'). ':'Musik: '+z+' (noch kein Stück). ')+'Geladen: '+nM+' Musikstücke, '+nS+' Geräusche.';
  }
  function karteOffen(){return kt.classList.contains('an');}
  function karteZu(){kt.classList.remove('an');}
  function karteAuf(){
    $('tM').value=volM;$('tG').value=volG;$('tMv').textContent=volM;$('tGv').textContent=volG;karteInfo();
    kt.classList.add('an');
    const b=$('bTon').getBoundingClientRect(),h=kt.offsetHeight,w=kt.offsetWidth;
    kt.style.left=Math.max(8,b.left-w-10)+'px';kt.style.top=Math.max(8,Math.min(innerHeight-h-8,b.top+b.height/2-h/2))+'px';
  }
  function umschalten(){tonAn=!tonAn;try{localStorage.setItem('schlachtTon',tonAn?'1':'0');}catch(e){}lautstaerke();uiAktualisieren();}
  langDruck($('bTon'),umschalten,karteAuf);
  const regler=(id,lab,set,key)=>$(id).addEventListener('input',()=>{const v=+$(id).value;set(v);$(lab).textContent=v;try{localStorage.setItem(key,String(v));}catch(e){}lautstaerke();});
  regler('tM','tMv',v=>{volM=v;},'schlachtTonM');regler('tG','tGv',v=>{volG=v;},'schlachtTonG');
  kt.querySelector('.x').onclick=karteZu;
  lis(document,'pointerdown',e=>{if(karteOffen()&&!kt.contains(e.target)&&!$('bTon').contains(e.target))karteZu();},true);
  function abbau(){   // alles anhalten, Kontext schließen, Puffer freigeben
    abgebaut=true;
    try{if(cur)cur.src.stop();}catch(e){}
    for(const k in AMB)try{AMB[k].src.stop();}catch(e){}
    for(const k in HUF)try{HUF[k].src.stop();}catch(e){}
    if(ctxLos){try{ctxLos();}catch(e){}ctxLos=null;}
    if(ctx){try{master.disconnect();busM.disconnect();busS.disconnect();}catch(e){}if(!geteilt&&ctx.state!=='closed')try{ctx.close();}catch(e){}}
    if(stillAudio){try{stillAudio.pause();URL.revokeObjectURL(stillAudio.src);}catch(e){}stillAudio=null;}
    for(const k in MB)delete MB[k];for(const k in SB)delete SB[k];
    ctx=null;aktiv=false;cur=null;
  }

  return{
    ereignis:spiele,schritt,start,bereit,lautstaerke,abbau,dicht,schlag,
    karte(){if(karteOffen())karteInfo();},
    _pruef(){return{tot,neuN,waS,nAkt,setz(o){if('ctx'in o)ctx=o.ctx;if('nAkt'in o)nAkt=o.nAkt;if('tot'in o)tot=o.tot;}};},   // nur Tests
    info(){return{zustand:zust,stueck:cur?cur.id:null,geladen:{musik:nM,geraeusche:nS},aktiv:!!(aktiv&&tonAn),kontext:ctx?ctx.state:'keiner',gespielt,
      teppiche:Object.keys(AMB),hufe:Object.keys(HUF).length,zaehl:{nah:nahK,fern:fernK,marsch:marschK,sturm:sturmK,kampf:kampfGes},musikPuffer:Object.keys(MB)};}
  };
})();
if(!OPT.onEnde)window.SCHLACHT_TON={ereignis:TON.ereignis,info:TON.info,_pruef:TON._pruef};

