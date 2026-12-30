/* ===================== TON & MUSIK (WebAudio, live erzeugt) ===================== */
const AUDIO=(()=>{
  const cfg={music:true,sfx:true,mv:0.6,sv:0.8};
  try{Object.assign(cfg,JSON.parse(localStorage.getItem('imperium.audio')||'{}'));}catch(e){}
  let ac=null,out,musBus,sfxBus,rev,nb=null,theme=null,want='map',bus=null,nextT=0,step=0,amb=[],crowdG=null,clashAcc=0,intensity=0,mel=62;
  const last={};
  const mtof=m=>440*Math.pow(2,(m-69)/12);
  // Komponierte Stücke (audio/m_<paket>.json; rom_ant, eu_ma, china, gri_ant, orient_ma, japan, eu_nz, kelt komponiert mit dev/film/musik/karte*.py, übrige MusicGen; entpackt bleiben höchstens zwei im Speicher): nach Region/Kultur und Epoche, prozedurale Musik als Rückfall
  const TRK={id:null,src:null,g:null,buf:{},bad:{},pk:{},want:null,wt:0};
  const TRK_PK={rom_ant:'eu',gri_ant:'eu',kelt:'eu',byz_ma:'eu',eu_ma:'eu',eu_nz:'eu',eu_nap:'eu',orient_ma:'or',osman:'or',afrika:'or',habescha:'or',indien:'or',china:'as',japan:'as',suedost:'as',steppe:'as',meso:'as',anden:'as',nordam:'as',schlacht_ant:'sl',schlacht_ma:'sl',schlacht_nz:'sl'};
  function trkRoh(id){const pk=TRK_PK[id];if(!pk)return Promise.resolve(null);return(TRK.pk[pk]||(TRK.pk[pk]=fetch('audio/m_'+pk+'.json').then(r=>r.ok?r.json():null).catch(()=>null))).then(d=>{if(!d||!d[id])return null;const b=atob(d[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;});}   // für die neue Schlacht (eigener Kontext)
  function trkOn(){return cfg.music&&cfg.mtrack!==false;}
  function trkLoad(id){if(!ac||TRK.buf[id]||TRK.bad[id]||TRK.buf[id]===0)return;const pk=TRK_PK[id];if(!pk){TRK.bad[id]=1;return;}TRK.buf[id]=0;
    (TRK.pk[pk]||(TRK.pk[pk]=fetch('audio/m_'+pk+'.json').then(r=>r.ok?r.json():null).catch(()=>null))).then(d=>{
      if(!d||!d[id]){TRK.bad[id]=1;delete TRK.buf[id];return;}const b=atob(d[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
      const ok=x=>{for(const k in TRK.buf)if(TRK.buf[k]&&k!==TRK.id&&k!==id)delete TRK.buf[k];TRK.buf[id]=x;},no=()=>{TRK.bad[id]=1;delete TRK.buf[id];};try{const pr=ac.decodeAudioData(u.buffer,ok,no);if(pr&&pr.catch)pr.catch(no);}catch(e){no();}});}
  function trkStop(fade){if(!TRK.src)return;const t=ac.currentTime,g=TRK.g,s=TRK.src;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(fade||2.5));setTimeout(()=>{try{s.stop();}catch(e){}try{g.disconnect();}catch(e){}},(fade||2.5)*1000+200);TRK.src=null;TRK.g=null;TRK.id=null;}
  function trkPlay(id){const b=TRK.buf[id];if(!b)return;trkStop(2.5);const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.9,t+2.5);s.connect(g);g.connect(musBus);try{s.start(t);}catch(e){return;}TRK.src=s;TRK.g=g;TRK.id=id;}
  function trkWant(){const now=performance.now();if(want==='battle'){try{const e=ep();return e<=1?'schlacht_ant':e===2?'schlacht_ma':'schlacht_nz';}catch(e){return'schlacht_ant';}}
    if(TRK.want&&now-TRK.wt<1500)return TRK.want;TRK.wt=now;let id=null;try{id=musTrackId();}catch(e){id=null;}return TRK.want=id;}
  function save(){try{localStorage.setItem('imperium.audio',JSON.stringify(cfg));}catch(e){}}
  function init(){
    if(ac){if(ac.state!=='running'){try{ac.resume();}catch(e){}}return;}
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{ac=new AC();}catch(e){ac=null;return;}
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.connect(ac.destination);
    out=ac.createGain();out.gain.value=0.9;out.connect(comp);
    musBus=ac.createGain();sfxBus=ac.createGain();musBus.connect(out);sfxBus.connect(out);
    rev=ac.createConvolver();rev.buffer=impulse(3,2.4);const rg=ac.createGain();rg.gain.value=0.4;rev.connect(rg);rg.connect(out);
    try{const b=ac.createBuffer(1,1,22050),sb=ac.createBufferSource();sb.buffer=b;sb.connect(ac.destination);sb.start(0);}catch(e){}
    vol();setTheme(want);
    if(!trkOn()){const T=TH[ep()]||TH[0];loadAll([T.pad,T.arp,T.lead,T.perc,T.bass,T.air]);}
    setInterval(tick,50);
    document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume();});
  }
  let HUSH=false;   // Kampagnenmusik schweigt (neue Echtzeitschlacht hat eigenen Ton)
  let SIEGB=null,siegL=0;function siegLaden(){if(siegL||!ac)return;siegL=1;fetch('proto/ton/s_sieg_kurz_1.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b)ac.decodeAudioData(b,x=>{SIEGB=x;},()=>{});}).catch(()=>{siegL=0;});}   // Trommeln, Hörner, Jubel statt Synthesizer-Fanfare (v280)
  function vol(){if(!ac)return;const t=ac.currentTime,m=cfg.music&&!HUSH?cfg.mv*0.85:0,x=cfg.sfx?cfg.sv:0;musBus.gain.setTargetAtTime(m,t,0.25);sfxBus.gain.setTargetAtTime(x,t,0.05);
    setTimeout(()=>{if(ac.state!=='running')return;const n=ac.currentTime;musBus.gain.cancelScheduledValues(n);musBus.gain.setValueAtTime(m,n);sfxBus.gain.cancelScheduledValues(n);sfxBus.gain.setValueAtTime(x,n);},1600);}
  function impulse(sec,dec){const len=Math.floor(ac.sampleRate*sec),b=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,dec);}return b;}
  function noiseSrc(){if(!nb){nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;return s;}
  function send(node,dest,rv){node.connect(dest);if(rv){const g=ac.createGain();g.gain.value=rv;node.connect(g);g.connect(rev);}}
  function note(o){
    const t=o.t??ac.currentTime,osc=ac.createOscillator();osc.type=o.type||'triangle';
    osc.frequency.setValueAtTime(o.f,t);if(o.f2)osc.frequency.exponentialRampToValueAtTime(o.f2,t+(o.glide||o.dur));
    if(o.det)osc.detune.value=o.det;
    let n=osc;if(o.lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;fl.Q.value=o.q||0.8;n.connect(fl);n=fl;}
    const g=ac.createGain(),a=o.a||0.01,v=o.v||0.2;
    if(o.hold){const r=Math.min(o.r||0.5,o.dur-a);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+o.dur-r);g.gain.linearRampToValueAtTime(0,t+o.dur);}
    else{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+o.dur);}
    n.connect(g);send(g,o.dest||bus||musBus,o.rv);
    if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.value=o.vd||8;l.connect(lg);lg.connect(osc.detune);l.start(t);l.stop(t+o.dur+0.1);}
    osc.start(t);osc.stop(t+o.dur+0.1);
  }
  function hit(o){
    const t=o.t??ac.currentTime,s=noiseSrc(),fl=ac.createBiquadFilter();fl.type=o.ft||'bandpass';fl.frequency.setValueAtTime(o.f,t);if(o.f2)fl.frequency.exponentialRampToValueAtTime(o.f2,t+o.dur);fl.Q.value=o.q||1;
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.v||0.2,t+(o.a||0.005));g.gain.exponentialRampToValueAtTime(0.0001,t+o.dur);
    s.connect(fl);fl.connect(g);send(g,o.dest||sfxBus,o.rv);s.start(t,Math.random());s.stop(t+o.dur+0.05);
  }
  function drum(t,v,dest,f0=140,f1=50){note({t,type:'sine',f:f0,f2:f1,glide:0.22,dur:0.45,v,a:0.004,dest,rv:0.15});hit({t,f:600,ft:'lowpass',dur:0.08,v:v*0.5,dest});}
  // Kampagne: ruhige mediterrane Weise in D (Dm – C – B – A)
  const CHORDS=[[50,53,57],[48,52,55],[46,50,53],[45,49,52]];
  function walk(m,ci){
    const sc=ci===3?[0,2,4,5,7,9,1]:[0,2,3,5,7,9,10],ch=CHORDS[ci],cand=[];
    for(let k=-4;k<=4;k++){const x=m+k;if(x<57||x>74)continue;const r=((x-50)%12+12)%12;if(!sc.includes(r))continue;let w=Math.abs(k)<=2?3:1;if(k===0)w=0.4;if(ch.some(c=>((c-x)%12+12)%12===0))w*=2.2;cand.push([x,w]);}
    if(!cand.length)return 62;let r=Math.random()*cand.reduce((s,c)=>s+c[1],0);for(const[x,w]of cand){r-=w;if(r<=0)return x;}return cand[0][0];
  }
  function mapStep(s,t,d){
    const bar=Math.floor(s/8),beat=s%8,ci=Math.floor(bar/2)%4,ch=CHORDS[ci],sec=Math.floor(bar/8)%3;
    if(s%16===0){ch.forEach((m,i)=>note({t,type:'sawtooth',f:mtof(m),dur:d*16+1.5,a:1.6,r:1.6,hold:true,v:0.02,lp:700,det:(i-1)*7,rv:0.6}));note({t,type:'triangle',f:mtof(ch[0]-12),dur:d*16+1,a:1.2,r:1.2,hold:true,v:0.05,lp:500});}
    if(beat===0)drum(t,0.08,bus,110,48);if(beat===3||beat===6)drum(t,0.035,bus,170,80);
    if(sec===2&&bar%8>=6)return;
    if(sec===1){if(beat===0||(beat===4&&Math.random()<0.5)){mel=walk(mel,ci);note({t,type:'sine',f:mtof(mel+12),dur:d*(beat===0?3.5:2.5),a:0.14,v:0.06,vib:5,vd:10,rv:0.6,hold:true,r:0.4});}}
    else if(Math.random()<(beat%2===0?0.6:0.3)){mel=walk(mel,ci);note({t,type:EPOCHS[ep()].lead.type,f:mtof(mel),dur:1.3,a:0.004,v:EPOCHS[ep()].lead.type==='triangle'?0.1:0.045,lp:EPOCHS[ep()].lead.lp,rv:0.45});note({t,type:'sine',f:mtof(mel+12),dur:0.5,a:0.003,v:0.022});}
  }
  // Schlacht: Ostinato, Trommeln, Hörner
  function battleStep(s,t,d){
    const bar=Math.floor(s/8),beat=s%8,ci=Math.floor(bar/2)%4,r=[38,34,36,33][ci],pat=[0,0,12,0,3,0,12,-2];
    note({t,type:'sawtooth',f:mtof(r+pat[beat]),dur:d*0.9,a:0.005,v:0.055,lp:520,q:2});
    if(beat===0||beat===4)drum(t,0.22,bus,120,45);
    if(beat===2||beat===6)hit({t,f:1800,dur:0.12,v:0.05,q:0.8,dest:bus});
    if(beat===7&&bar%2===1)drum(t,0.14,bus,150,60);
    if(intensity>0.4&&(beat===3||beat===5))drum(t,0.1*intensity,bus,180,70);
    if(s%16===0)[[50,53,57],[46,50,53],[48,52,55],[45,49,52]][ci].forEach((m,i)=>note({t,type:'sawtooth',f:mtof(m+12),dur:d*16,a:0.6,r:0.6,hold:true,v:0.016,lp:1400,det:(i-1)*6,rv:0.4}));
    if(bar%4===2&&beat===0){let tt=t;for(const[m,l]of[[45,2],[50,2],[53,3],[52,1],[50,4]]){note({t:tt,type:'sawtooth',f:mtof(m),dur:l*d*0.98,a:0.06,v:0.065,lp:1100,vib:5,vd:6,rv:0.5,hold:true,r:0.15});note({t:tt,type:'sawtooth',f:mtof(m),det:9,dur:l*d*0.98,a:0.06,v:0.045,lp:1100,rv:0.5,hold:true,r:0.15});tt+=l*d;}}
  }
  // ---- Gesampelte Instrumente (FluidR3 GM von Frank Wen, CC BY 3.0) ----
  const SMP={},LOADING={};
  // Instrumente gebündelt in 4 Paketen (Dateigrenze des Artefakts)
  const SND_GRP={"orchestral_harp": "base", "string_ensemble_1": "base", "choir_aahs": "base", "flute": "base", "tremolo_strings": "base", "french_horn": "base", "pizzicato_strings": "base", "timpani": "base", "pan_flute": "folk", "recorder": "folk", "acoustic_guitar_nylon": "folk", "oboe": "folk", "harpsichord": "folk", "trumpet": "folk", "bagpipe": "folk", "fiddle": "folk", "whistle": "folk", "banjo": "folk", "koto": "asia", "shakuhachi": "asia", "shamisen": "asia", "taiko_drum": "asia", "sitar": "asia", "shanai": "asia", "kalimba": "world", "marimba": "world", "melodic_tom": "world", "ocarina": "world", "woodblock": "world"},SND_G={};
  const INST_ALL=['orchestral_harp','string_ensemble_1','pan_flute','taiko_drum','choir_aahs','flute','tremolo_strings','french_horn','pizzicato_strings','timpani','recorder','acoustic_guitar_nylon','oboe','harpsichord','trumpet'];
  function loadInst(n){
    if(n in LOADING)return LOADING[n];
    LOADING[n]=(async()=>{try{
      const g=SND_GRP[n]||'base';const GJ=await(SND_G[g]||(SND_G[g]=fetch('snd/g_'+g+'.json').then(r=>{if(!r.ok)throw new Error('http');return r.json();}).catch(e=>{delete SND_G[g];throw e;})));const j=GJ[n];if(!j)throw new Error('inst');const o={};
      await Promise.all(Object.entries(j.n).map(async([m,b64])=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);try{o[m]=await new Promise((res,rej)=>{const pr=ac.decodeAudioData(u.buffer,res,rej);if(pr&&pr.catch)pr.catch(rej);});}catch(e){}}));
      SMP[n]=Object.keys(o).length?o:null;
    }catch(e){SMP[n]=null;}})();
    return LOADING[n];
  }
  function loadAll(first){(async()=>{for(const n of[...first,...INST_ALL])await loadInst(n);})();}
  const has=(...n)=>n.every(x=>SMP[x]);
  function samp(inst,midi,t,dur,vel,o={}){
    const set=SMP[inst];if(!set)return;
    let best=null,bd=99;for(const k in set){const dd=Math.abs(midi-k);if(dd<bd){bd=dd;best=+k;}}
    const buf=set[best],src=ac.createBufferSource(),rate=Math.pow(2,(midi-best)/12);src.buffer=buf;src.playbackRate.value=rate;
    const g=ac.createGain(),a=o.a||0.004,rel=o.rel||0.35,end=t+Math.max(a+0.02,Math.min(dur,buf.duration/rate-0.08));
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+a);g.gain.setValueAtTime(vel,end);g.gain.linearRampToValueAtTime(0,end+rel);
    src.connect(g);send(g,o.dest||bus||musBus,o.rv==null?0.35:o.rv);src.start(t);src.stop(end+rel+0.05);
  }
  const MODES={dorian:[0,2,3,5,7,9,10],aeolian:[0,2,3,5,7,8,10],major:[0,2,4,5,7,9,11],mixo:[0,2,4,5,7,9,10],phryg:[0,1,3,5,7,8,10],hijaz:[0,1,4,5,7,8,10],bhairav:[0,1,4,5,7,8,11],pentm:[0,3,5,7,10],pentM:[0,2,4,7,9],tizita:[0,2,4,7,8]};
  const TH=[
    {bpm:72,mode:'dorian',prog:[0,6,3,0,0,4,6,0],lead:'pan_flute',lo:1,arp:'orchestral_harp',pad:'string_ensemble_1',air:'choir_aahs',bass:'string_ensemble_1',perc:'taiko_drum',pp:[0.5,0,0,0.22,0,0,0.32,0]},
    {bpm:66,mode:'aeolian',prog:[0,5,2,6,0,5,3,4],lead:'flute',lo:1,arp:'orchestral_harp',pad:'choir_aahs',air:'string_ensemble_1',bass:'string_ensemble_1',perc:'taiko_drum',pp:[0.55,0,0,0,0.3,0,0,0]},
    {bpm:76,mode:'dorian',prog:[0,6,0,3,0,6,4,0],lead:'recorder',lo:1,arp:'acoustic_guitar_nylon',pad:'choir_aahs',air:'oboe',bass:'string_ensemble_1',perc:'taiko_drum',pp:[0.45,0,0.2,0,0.35,0,0.2,0]},
    {bpm:84,mode:'major',prog:[0,4,5,3,0,3,4,4],lead:'flute',lo:1,arp:'harpsichord',pad:'string_ensemble_1',air:'oboe',bass:'pizzicato_strings',perc:'timpani',pp:[0.35,0,0,0,0.2,0,0,0]},
    {bpm:96,mode:'major',prog:[0,3,4,0,5,3,4,4],lead:'french_horn',lo:0,arp:'string_ensemble_1',pad:'string_ensemble_1',air:'trumpet',bass:'pizzicato_strings',perc:'timpani',pp:[0.45,0,0,0,0.3,0,0,0],snare:true},
  ];
  // Komponierte Melodien (Skalenstufen, je Achtel; null = halten/Pause), 8 Takte
  const MELS={wanderer:[7,null,8,9,10,null,9,8,7,null,null,null,5,null,6,7,8,null,9,10,11,null,10,9,10,null,null,null,null,null,null,null,10,null,11,12,11,null,10,9,8,null,9,10,9,null,8,7,6,null,7,8,7,null,6,5,7,null,null,null,null,null,null,null],hof:[7,9,11,null,9,7,9,null,10,9,8,null,7,null,null,null,8,10,12,null,10,8,10,null,11,10,9,null,8,null,null,null,12,null,11,10,9,null,10,11,12,null,11,10,9,null,null,null,10,9,8,9,10,null,8,null,7,null,null,null,null,null,null,null],sturm:[7,7,null,7,10,null,9,null,8,null,7,null,5,null,null,null,7,7,null,7,11,null,10,null,9,null,8,null,7,null,null,null,10,null,10,11,12,null,11,null,10,null,9,null,8,null,null,null,9,null,8,null,7,null,6,null,7,null,null,null,null,null,null,null],meer:[5,null,7,null,9,null,10,9,8,null,null,null,7,null,null,null,6,null,8,null,10,null,11,10,9,null,null,null,8,null,null,null,9,null,10,null,11,null,12,11,10,null,9,null,8,null,7,null,8,null,7,null,6,null,5,null,7,null,null,null,null,null,null,null],hirte:[7,null,9,10,11,null,10,9,8,null,7,null,null,null,null,null,9,null,10,11,12,null,11,10,11,null,null,null,null,null,null,null,12,null,11,10,9,null,10,11,10,null,9,8,7,null,null,null,8,null,9,10,9,null,8,6,7,null,null,null,null,null,null,null],marsch:[7,null,7,9,11,null,11,null,12,null,11,9,10,null,null,null,9,null,9,10,11,null,12,null,14,null,null,null,11,null,null,null,12,null,12,11,10,null,9,null,11,null,10,9,8,null,null,null,9,null,10,8,7,null,6,null,7,null,null,null,null,null,null,null],klage:[11,null,null,null,10,null,9,null,10,null,null,null,null,null,null,null,9,null,null,null,8,null,7,null,8,null,null,null,null,null,null,null,11,null,12,null,13,null,12,null,11,null,null,null,10,null,null,null,9,null,8,null,7,null,8,null,7,null,null,null,null,null,null,null],reigen:[7,9,11,null,9,11,12,null,11,10,9,null,10,null,null,null,8,10,12,null,10,12,13,null,12,11,10,null,11,null,null,null,12,null,11,null,10,null,9,null,10,null,9,null,8,null,7,null,9,8,7,null,6,null,8,null,7,null,null,null,null,null,null,null],held:[7,null,null,11,null,null,14,null,14,null,13,null,12,null,null,null,11,null,null,12,null,null,13,null,12,null,null,null,null,null,null,null,14,null,null,13,null,null,12,null,11,null,12,null,10,null,null,null,11,null,null,10,null,null,9,null,7,null,null,null,null,null,null,null],zier:[9,10,9,null,7,null,null,null,11,12,11,null,9,null,null,null,12,13,12,11,10,null,9,null,10,null,null,null,null,null,null,null,9,10,9,null,7,null,6,null,7,null,9,null,10,null,null,null,11,10,9,8,7,null,8,null,7,null,null,null,null,null,null,null],abend:[11,null,null,null,null,null,9,null,10,null,null,null,8,null,null,null,9,null,null,null,null,null,7,null,8,null,null,null,null,null,null,null,7,null,8,null,9,null,11,null,10,null,null,null,9,null,null,null,8,null,7,null,6,null,null,null,7,null,null,null,null,null,null,null],fest:[7,null,8,9,10,null,9,8,9,null,10,11,12,null,11,10,11,null,12,13,14,null,13,12,11,null,null,null,9,null,null,null,10,null,11,12,11,null,10,9,8,null,9,10,9,null,8,7,8,null,6,null,7,null,null,null,7,null,null,null,null,null,null,null]};
  // Weitere Stücke je Epoche (überschreiben Felder des Grundstücks)
  const TV=[
    [{},{bpm:64,mode:'aeolian',prog:[0,3,4,0,5,3,6,4],lead:'oboe',arp:'acoustic_guitar_nylon',pp:[0.4,0,0,0,0.25,0,0,0]},{bpm:80,mode:'mixo',prog:[0,6,3,0,4,6,0,0],lead:'flute',arp:'orchestral_harp',air:'pan_flute',pp:[0.5,0,0.2,0,0.4,0,0.2,0.2]},{mel:'hirte',bpm:70,lead:'pan_flute',lead2:'flute',arp:'orchestral_harp'},{mel:'klage',bpm:58,mode:'aeolian',lead:'oboe',lead2:'string_ensemble_1',arp:'orchestral_harp',pp:[0.3,0,0,0,0,0,0,0]},{mel:'reigen',bpm:88,mode:'mixo',lead:'recorder',lead2:'pan_flute',arp:'acoustic_guitar_nylon',pp:[0.5,0,0.25,0,0.4,0,0.25,0.25]},{mel:'held',bpm:74,mode:'dorian',lead:'french_horn',lead2:'choir_aahs',arp:'string_ensemble_1'},{mel:'wanderer',bpm:66,mode:'dorian',lead:'pan_flute',lead2:'flute',arp:'orchestral_harp'},{mel:'sturm',bpm:88,mode:'aeolian',lead:'french_horn',lead2:'choir_aahs',arp:'string_ensemble_1'}],
    [{},{bpm:60,mode:'dorian',prog:[0,3,0,6,0,3,4,0],lead:'pan_flute',arp:'acoustic_guitar_nylon',pad:'string_ensemble_1'},{bpm:70,mode:'phryg',prog:[0,1,0,6,0,1,5,0],lead:'oboe',air:'choir_aahs',pp:[0.6,0,0,0.3,0,0,0.3,0]},{mel:'abend',bpm:62,mode:'aeolian',lead:'flute',lead2:'oboe',arp:'acoustic_guitar_nylon'},{mel:'marsch',bpm:80,mode:'dorian',lead:'french_horn',lead2:'pan_flute',pp:[0.6,0,0.3,0,0.5,0,0.3,0.3]},{mel:'zier',bpm:68,mode:'phryg',lead:'oboe',lead2:'flute',arp:'orchestral_harp'},{mel:'hirte',bpm:72,mode:'mixo',lead:'recorder',lead2:'choir_aahs',arp:'orchestral_harp'},{mel:'meer',bpm:62,mode:'aeolian',lead:'flute',lead2:'choir_aahs',arp:'acoustic_guitar_nylon'},{mel:'sturm',bpm:84,mode:'phryg',lead:'french_horn',lead2:'string_ensemble_1',arp:'string_ensemble_1'}],
    [{},{bpm:84,mode:'aeolian',prog:[0,6,5,6,0,6,4,0],lead:'oboe',arp:'acoustic_guitar_nylon',pp:[0.5,0,0.25,0,0.45,0,0.25,0.2]},{bpm:66,mode:'mixo',prog:[0,6,3,0,0,4,6,0],lead:'recorder',arp:'orchestral_harp',pad:'choir_aahs',air:'string_ensemble_1'},{mel:'reigen',bpm:90,mode:'dorian',lead:'recorder',lead2:'oboe',arp:'acoustic_guitar_nylon',pp:[0.5,0,0.3,0,0.45,0,0.3,0.3]},{mel:'klage',bpm:56,mode:'aeolian',lead:'choir_aahs',lead2:'oboe',arp:'orchestral_harp',pad:'string_ensemble_1'},{mel:'fest',bpm:84,mode:'mixo',lead:'flute',lead2:'recorder',arp:'harpsichord'},{mel:'abend',bpm:64,mode:'dorian',lead:'oboe',lead2:'flute',arp:'acoustic_guitar_nylon'},{mel:'wanderer',bpm:74,mode:'mixo',lead:'recorder',lead2:'oboe',arp:'acoustic_guitar_nylon'},{mel:'hof',bpm:96,mode:'dorian',lead:'recorder',lead2:'flute',arp:'acoustic_guitar_nylon'}],
    [{},{bpm:76,mode:'aeolian',prog:[0,3,6,2,5,1,4,4],lead:'oboe',arp:'harpsichord',bass:'pizzicato_strings'},{bpm:92,mode:'major',prog:[0,5,3,4,0,1,4,0],lead:'recorder',arp:'acoustic_guitar_nylon',air:'flute'},{mel:'zier',bpm:80,mode:'major',lead:'flute',lead2:'oboe',arp:'harpsichord',bass:'pizzicato_strings'},{mel:'abend',bpm:60,mode:'aeolian',lead:'oboe',lead2:'string_ensemble_1',arp:'acoustic_guitar_nylon'},{mel:'fest',bpm:96,mode:'major',lead:'recorder',lead2:'flute',arp:'harpsichord',perc:'timpani'},{mel:'held',bpm:72,mode:'major',lead:'french_horn',lead2:'trumpet',arp:'string_ensemble_1'},{mel:'hof',bpm:104,mode:'major',lead:'flute',lead2:'oboe',arp:'harpsichord',bass:'pizzicato_strings'},{mel:'meer',bpm:70,mode:'major',lead:'oboe',lead2:'string_ensemble_1',arp:'harpsichord'}],
    [{},{bpm:88,mode:'aeolian',prog:[0,5,6,4,0,5,3,4],lead:'french_horn',arp:'string_ensemble_1',air:'trumpet',snare:true},{bpm:72,mode:'major',prog:[0,3,0,4,5,3,1,4],lead:'flute',lo:1,arp:'orchestral_harp',air:'oboe',perc:'timpani',pp:[0.25,0,0,0,0,0,0,0],snare:false},{mel:'marsch',bpm:104,mode:'major',lead:'trumpet',lead2:'french_horn',arp:'string_ensemble_1',snare:true},{mel:'abend',bpm:66,mode:'major',lead:'oboe',lead2:'flute',arp:'orchestral_harp',snare:false,perc:'timpani',pp:[0.2,0,0,0,0,0,0,0]},{mel:'held',bpm:84,mode:'aeolian',lead:'french_horn',lead2:'string_ensemble_1',arp:'pizzicato_strings',snare:true},{mel:'fest',bpm:92,mode:'mixo',lead:'flute',lead2:'oboe',arp:'harpsichord',snare:false},{mel:'sturm',bpm:100,mode:'major',lead:'trumpet',lead2:'french_horn',arp:'string_ensemble_1',snare:true},{mel:'hof',bpm:108,mode:'major',lead:'flute',lead2:'oboe',arp:'pizzicato_strings'}],
  ];
  // Regionale Stücke (überschreiben das Grundstück der Epoche); Region = Kultur der Provinz unter der Kamera
  const RM={
    nord:[{bpm:84,mode:'dorian',prog:[0,6,0,3,0,6,4,0],lead:'whistle',lead2:'fiddle',arp:'acoustic_guitar_nylon',pad:'string_ensemble_1',air:'bagpipe',bass:'string_ensemble_1',perc:'taiko_drum',pp:[0.4,0,0,0.2,0.3,0,0,0]},
      {mel:'reigen',bpm:92,mode:'mixo',prog:[0,6,0,4,0,6,3,4],lead:'bagpipe',lead2:'whistle',arp:'orchestral_harp',pad:'string_ensemble_1',air:'fiddle',perc:'taiko_drum',pp:[0.45,0,0.2,0,0.4,0,0.2,0]},
      {mel:'abend',bpm:64,mode:'aeolian',prog:[0,5,3,6,0,5,4,0],lead:'fiddle',lead2:'whistle',arp:'orchestral_harp',pad:'choir_aahs',air:'string_ensemble_1',perc:'taiko_drum',pp:[0.35,0,0,0,0,0,0,0]},
      {bpm:76,mode:'dorian',prog:[0,3,0,6,0,3,4,0],lead:'fiddle',arp:'acoustic_guitar_nylon',pad:'string_ensemble_1',air:'whistle',perc:'taiko_drum',pp:[0.4,0,0.15,0,0.3,0,0.15,0]}],
    orient:[{bpm:72,mode:'hijaz',prog:[0,1,0,6,0,1,4,0],lead:'shanai',lead2:'shakuhachi',arp:'acoustic_guitar_nylon',pad:'string_ensemble_1',air:'choir_aahs',bass:'string_ensemble_1',perc:'taiko_drum',pp:[0.55,0,0,0.3,0.35,0,0.3,0]},
      {bpm:60,mode:'hijaz',prog:[0,0,1,0,6,5,1,0],lead:'shakuhachi',lead2:'shanai',arp:'orchestral_harp',pad:'string_ensemble_1',air:'shanai',perc:'taiko_drum',pp:[0.5,0,0,0,0.3,0,0,0]},
      {mel:'wanderer',bpm:80,mode:'phryg',prog:[0,1,6,0,0,1,4,0],lead:'shanai',lead2:'flute',arp:'acoustic_guitar_nylon',pad:'choir_aahs',air:'string_ensemble_1',perc:'melodic_tom',pn:45,pp:[0.6,0,0.25,0.4,0.5,0,0.3,0.2]},
      {bpm:68,mode:'hijaz',prog:[0,6,5,1,0,6,4,0],lead:'flute',lead2:'shanai',arp:'sitar',pad:'string_ensemble_1',air:'choir_aahs',perc:'taiko_drum',pp:[0.45,0,0,0.25,0,0,0.3,0]}],
    indien:[{bpm:64,mode:'bhairav',prog:[0,0,3,0,0,4,1,0],lead:'sitar',lead2:'shanai',arp:'sitar',pad:'string_ensemble_1',air:'choir_aahs',bass:'string_ensemble_1',perc:'melodic_tom',pn:45,pp:[0.5,0,0.2,0.3,0,0.25,0.3,0]},
      {bpm:76,mode:'mixo',prog:[0,0,6,0,3,0,4,0],lead:'shanai',lead2:'flute',arp:'sitar',pad:'string_ensemble_1',air:'flute',perc:'melodic_tom',pn:48,pp:[0.45,0,0.25,0.35,0.4,0,0.25,0.3]},
      {bpm:58,mode:'dorian',prog:[0,0,0,3,0,0,4,0],lead:'flute',lead2:'sitar',arp:'sitar',pad:'choir_aahs',air:'shanai',perc:'melodic_tom',pn:45,pp:[0.4,0,0,0.2,0,0,0.25,0]}],
    steppe:[{bpm:70,mode:'pentm',prog:[0,3,0,4,0,3,2,0],lead:'shakuhachi',lead2:'fiddle',arp:'koto',pad:'string_ensemble_1',air:'choir_aahs',perc:'taiko_drum',pp:[0.5,0,0,0.25,0.35,0,0,0]},
      {bpm:100,mode:'pentm',prog:[0,0,3,0,4,3,0,0],lead:'fiddle',lead2:'shakuhachi',arp:'shamisen',pad:'string_ensemble_1',air:'fiddle',perc:'taiko_drum',pp:[0.6,0,0.3,0.4,0.6,0,0.3,0.4]},
      {bpm:62,mode:'pentM',prog:[0,2,0,3,0,4,3,0],lead:'shakuhachi',lead2:'koto',arp:'koto',pad:'choir_aahs',air:'string_ensemble_1',perc:'taiko_drum',pp:[0.35,0,0,0,0,0,0,0]}],
    afrika:[{bpm:96,mode:'pentM',prog:[0,3,0,4,0,3,1,0],lead:'flute',lead2:'kalimba',arp:'kalimba',pad:'choir_aahs',air:'marimba',bass:'string_ensemble_1',perc:'woodblock',pn:66,pp:[0.4,0.2,0,0.35,0.3,0,0.35,0.2]},
      {bpm:84,mode:'tizita',prog:[0,0,3,0,2,0,4,0],lead:'shanai',lead2:'flute',arp:'kalimba',pad:'choir_aahs',air:'string_ensemble_1',perc:'taiko_drum',pp:[0.5,0,0.25,0.35,0.45,0,0.3,0.25]},
      {bpm:108,mode:'pentM',prog:[0,4,3,0,0,4,1,0],lead:'marimba',lead2:'kalimba',arp:'marimba',pad:'choir_aahs',air:'flute',perc:'melodic_tom',pn:43,pp:[0.55,0.25,0.3,0.4,0.5,0.25,0.35,0.3]}],
    amerika:[{bpm:72,mode:'pentm',prog:[0,3,0,4,0,3,1,0],lead:'ocarina',lead2:'pan_flute',arp:'marimba',pad:'choir_aahs',air:'pan_flute',bass:'string_ensemble_1',perc:'woodblock',pn:66,pp:[0.45,0,0.25,0.3,0.4,0,0.3,0]},
      {bpm:88,mode:'pentm',prog:[0,0,3,4,0,3,4,0],lead:'pan_flute',lead2:'ocarina',arp:'marimba',pad:'string_ensemble_1',air:'ocarina',perc:'melodic_tom',pn:43,pp:[0.55,0,0.3,0.35,0.5,0,0.3,0.3]},
      {bpm:60,mode:'dorian',prog:[0,6,0,3,0,6,4,0],lead:'ocarina',lead2:'pan_flute',arp:'orchestral_harp',pad:'choir_aahs',air:'string_ensemble_1',perc:'taiko_drum',pp:[0.4,0,0,0,0.25,0,0,0]}]};
  let mReg='med',mRegT=-1e9;
  function curReg(){const nw=performance.now();if(nw-mRegT>3000){mRegT=nw;try{mReg=typeof musRegionNow==='function'?musRegionNow():'med';}catch(e){mReg='med';}
    if(RM[mReg]){const need=[...new Set(RM[mReg].flatMap(v=>[v.lead,v.lead2,v.arp,v.air,v.perc]).filter(Boolean))];if(ac)need.forEach(n=>{if(!(n in LOADING))loadInst(n);});if(!need.every(n=>SMP[n]))return'med';}}
    return RM[mReg]&&[...new Set(RM[mReg].flatMap(v=>[v.lead,v.arp]))].every(n=>SMP[n])?mReg:'med';}
  let piece=0,pieceStart=0,pieceEp=-1,pieceReg='med',PIECE_LEN=256,GAP=16,recent=[];
  function nextPiece(e){const n=(pieceReg!=='med'&&RM[pieceReg]?RM[pieceReg]:(TV[e]||[{}])).length;let c=[...Array(n).keys()].filter(i=>!recent.includes(i));if(!c.length)c=[...Array(n).keys()].filter(i=>i!==piece);piece=c[Math.floor(Math.random()*c.length)];recent.push(piece);if(recent.length>Math.min(3,n-1))recent.shift();
    PIECE_LEN=192+64*Math.floor(Math.random()*3);GAP=12+Math.floor(Math.random()*24);}
  function curT(){const e=ep(),rg=curReg();if(step<pieceStart)pieceStart=step;
    if(e!==pieceEp||(rg!==pieceReg&&step%64===0)){pieceEp=e;pieceReg=rg;recent=[];nextPiece(e);pieceStart=step;motif=null;}
    if(step-pieceStart>=PIECE_LEN+GAP){nextPiece(e);pieceStart=step;motif=null;}
    const L=pieceReg!=='med'&&RM[pieceReg]?RM[pieceReg]:(TV[e]||[]);return Object.assign({},TH[e]||TH[0],L[piece]||{});}
  const BTS=[{mode:'aeolian',prog:[0,5,3,4,0,5,6,4]},{mode:'phryg',prog:[0,1,0,5,0,1,6,4]},{mode:'dorian',prog:[0,6,5,6,0,3,4,4]},{mode:'aeolian',prog:[0,3,6,4,5,3,4,4]}];let BT=BTS[0];
  const ROOT=50;
  function deg(T,dg,oct){const sc=MODES[T.mode],n=sc.length,o=Math.floor(dg/n),i=((dg%n)+n)%n;return ROOT+sc[i]+12*(o+oct);}
  const chordOf=(T,dg,oct)=>[deg(T,dg,oct),deg(T,dg+2,oct),deg(T,dg+4,oct)];
  let motif=null,melDeg=7;
  function newMotif(){const R=[[1,0,1,0,1,1,0,0],[1,0,0,1,0,1,0,0],[1,1,0,1,0,0,1,0],[1,0,1,1,1,0,0,0],[1,0,0,0,1,0,1,0]][Math.floor(Math.random()*5)],st=[];let x=0;for(let i=0;i<8;i++){if(R[i]){x+=[-1,1,1,-2,2,0,1,-1][Math.floor(Math.random()*8)];st.push(x);}else st.push(null);}return st;}
  const ALT=['string_ensemble_1','orchestral_harp','flute','choir_aahs','pan_flute','recorder','harpsichord','acoustic_guitar_nylon'];
  const P=n=>SMP[n]?n:(ALT.find(x=>SMP[x])||n);
  function sampledMapStep(s,t,d,T){
    const bar=Math.floor(s/8),beat=s%8,cd=T.prog[Math.floor(bar/2)%T.prog.length],sec=Math.floor(bar/8)%4,pad=P(T.pad),arp=P(T.arp),lead=P(T.lead);
    if(beat===0||beat===4)chordOf(T,cd,0).forEach(m=>samp(pad,m,t,d*4.6,0.17,{a:0.35,rel:0.9,rv:0.5}));
    if(beat===0)samp(P(T.bass),deg(T,cd,-1),t,d*7.5,0.2,{a:0.2,rel:1,rv:0.3});
    if(T.bass==='pizzicato_strings'&&(beat===0||beat===4))samp('pizzicato_strings',deg(T,cd,-1),t,0.8,0.36,{rv:0.2});
    if(sec!==3){const ch=chordOf(T,cd,1),pat=[0,1,2,1,2,1,0,1];
      if(arp==='string_ensemble_1'){if(beat%2===0)samp(arp,ch[pat[beat]],t,d*0.9,0.14,{rv:0.3});}
      else samp(arp,ch[pat[beat]]+(beat===4?12:0),t,1.6,beat%4===0?0.34:0.22,{rv:0.45});}
    if(T.mel&&MELS[T.mel]&&!(bar<2)){const Mm=MELS[T.mel],i=(bar%8)*8+beat,v=Mm[i];
      if(v!=null){let L=1;while(L<6&&Mm[(i+L)%64]==null)L++;const cyc=Math.floor(bar/8),inst=P(cyc%2&&T.lead2?T.lead2:T.lead),oc=(cyc%4===3?-1:0)+T.lo;
        samp(inst,deg(T,v,oc),t,d*L*0.95,inst==='choir_aahs'||inst==='string_ensemble_1'?0.3:0.42,{a:0.03,rel:0.5,rv:0.5});
        if(cyc%2===1&&beat===0&&(bar%2===0))samp(P(T.lead),deg(T,v-2,T.lo-1),t,d*L*0.9,0.18,{a:0.08,rel:0.6,rv:0.5});}}
    else if(sec!==3&&!(sec===0&&bar%8<4)){
      if(beat===0&&(bar%4===0||!motif))motif=newMotif();
      const m=motif[beat];
      if(m!=null){let dd=Math.max(4,Math.min(13,melDeg+m));if(beat===0){const ch=[cd,cd+2,cd+4].map(x=>x+7);dd=ch.reduce((b,x)=>Math.abs(x-dd)<Math.abs(b-dd)?x:b,ch[0]);}
        samp(lead,deg(T,dd,T.lo),t,d*(motif[beat+1]==null?1.8:0.95),0.42,{a:0.03,rel:0.45,rv:0.5});if(beat===7||motif[beat+1]==null)melDeg=dd;}
    }
    if(sec===3&&beat===0&&bar%2===0)chordOf(T,cd,1).forEach(m=>samp(P(T.air),m,t,d*7,0.15,{a:0.6,rel:1.2,rv:0.6}));
    const pv=T.pp[beat];if(pv)samp(T.perc,T.perc==='timpani'?deg(T,cd,-1):(T.pn||38)+(T.pn&&beat%4===3?5:0),t,1.5,pv*1.2,{rv:0.25});
    if(T.snare&&(beat===2||beat===6||(beat===7&&bar%2)))hit({t,f:2200,dur:0.11,v:0.08,q:0.9,dest:bus});
  }
  // Schlachtmusik je Region (Kultur der umkämpften Provinz); 'med' bleibt das Orchester
  const BREG={
    nord:{bts:[{mode:'dorian',prog:[0,6,5,6,0,3,4,4]},{mode:'aeolian',prog:[0,5,3,4,0,5,6,4]}],tr:'tremolo_strings',pz:'pizzicato_strings',dr:'taiko_drum',dn:[36,40],tim:true,call:'bagpipe',call2:'whistle',trv:0.16},
    orient:{bts:[{mode:'hijaz',prog:[0,1,0,6,0,1,4,0]},{mode:'phryg',prog:[0,1,0,5,0,1,6,4]}],tr:'tremolo_strings',pz:'acoustic_guitar_nylon',dr:'melodic_tom',dn:[40,46],dr2:'taiko_drum',call:'shanai',trv:0.15},
    indien:{bts:[{mode:'bhairav',prog:[0,0,1,0,0,4,1,0]},{mode:'mixo',prog:[0,0,6,0,3,0,4,0]}],tr:'sitar',pz:'sitar',dr:'melodic_tom',dn:[40,46],call:'shanai',trv:0.22},
    steppe:{bts:[{mode:'pentm',prog:[0,0,3,0,4,3,0,0]},{mode:'pentm',prog:[0,3,0,4,0,3,2,0]}],tr:'fiddle',pz:'shamisen',dr:'taiko_drum',dn:[36,40],gallop:true,call:'fiddle',call2:'shakuhachi',trv:0.15},
    afrika:{bts:[{mode:'pentM',prog:[0,3,0,4,0,3,1,0]},{mode:'tizita',prog:[0,0,3,0,2,0,4,0]}],tr:'kalimba',pz:'marimba',dr:'melodic_tom',dn:[40,46],dr2:'woodblock',call:'shanai',trv:0.24},
    amerika:{bts:[{mode:'pentm',prog:[0,3,0,4,0,3,1,0]},{mode:'pentm',prog:[0,0,3,4,0,3,4,0]}],tr:'marimba',pz:'marimba',dr:'melodic_tom',dn:[40,46],dr2:'woodblock',call:'ocarina',call2:'pan_flute',trv:0.24}};
  let BR=null,BRK='med';
  const brNeed=R=>[R.tr,R.pz,R.dr,R.dr2,R.call,R.call2].filter(Boolean);
  function battleRegionPick(){BR=null;BRK='med';let k='med';try{k=typeof battleMusRegion==='function'?battleMusRegion():'med';}catch(e){}
    if(BREG[k]){BR=BREG[k];BRK=k;BT=BR.bts[Math.floor(Math.random()*BR.bts.length)];if(ac)brNeed(BR).forEach(n=>{if(!(n in LOADING))loadInst(n);});}else BT=BTS[Math.floor(Math.random()*BTS.length)];}
  function regionBattleStep(R,s,t,d){
    const T=BT,bar=Math.floor(s/8),beat=s%8,cd=T.prog[Math.floor(bar/2)%T.prog.length],I=0.6+0.4*intensity;
    samp(R.tr,deg(T,cd,0)+[0,0,12,0,0,0,7,0][beat],t,d*0.95,R.trv||0.16,{rv:0.25});
    if(beat===0||beat===4)samp(R.pz,deg(T,cd,-1),t,0.7,0.35,{rv:0.2});
    if(beat===0)chordOf(T,cd,0).forEach(m=>samp('string_ensemble_1',m,t,d*7.6,0.1,{a:0.3,rel:0.8,rv:0.4}));
    const tk=(R.gallop?[0.7,0,0.4,0.5,0.7,0,0.4,0.5]:[0.7,0,0.25,0,0.55,0,0.3,0.35])[beat];if(tk)samp(R.dr,R.dn[beat%4===0?0:1],t,1.4,tk*I,{rv:0.2});
    if(R.dr2){const w=[0,0.3,0,0.35,0,0.3,0.2,0.35][beat];if(w)samp(R.dr2,R.dr2==='woodblock'?66:36,t,0.6,w*I,{rv:0.15});}
    if(R.tim&&beat===0&&bar%2===0)samp('timpani',deg(T,cd,-1),t,2,0.4,{rv:0.3});
    if(bar%4===2&&beat===0){const c=R.call2&&bar%8===6?R.call2:R.call;let tt=t;for(const[dg,l]of[[4,2],[7,2],[9,3],[8,1],[7,4]]){samp(c,deg(T,dg,0),tt,l*d*0.98,0.36,{a:0.04,rel:0.3,rv:0.5});tt+=l*d;}}
    if(intensity>0.5&&bar%4===0&&beat===0)chordOf(T,cd,1).forEach(m=>samp('choir_aahs',m,t,d*7.5,0.12*intensity,{a:0.5,rel:1,rv:0.6}));
  }
  function sampledBattleStep(s,t,d){
    if(BR&&has(...brNeed(BR)))return regionBattleStep(BR,s,t,d);
    const T=BT,bar=Math.floor(s/8),beat=s%8,cd=T.prog[Math.floor(bar/2)%T.prog.length];
    samp('tremolo_strings',deg(T,cd,0)+[0,0,12,0,0,0,7,0][beat],t,d*0.95,0.16,{rv:0.25});
    if(beat===0||beat===4)samp('pizzicato_strings',deg(T,cd,-1),t,0.7,0.35,{rv:0.2});
    if(beat===0)chordOf(T,cd,0).forEach(m=>samp('string_ensemble_1',m,t,d*7.6,0.11,{a:0.3,rel:0.8,rv:0.4}));
    const tk=[0.7,0,0.25,0,0.55,0,0.3,0.35][beat];if(tk)samp('taiko_drum',beat%4===0?36:40,t,1.4,tk*(0.6+0.4*intensity),{rv:0.2});
    if(beat===0&&bar%2===0)samp('timpani',deg(T,cd,-1),t,2,0.4,{rv:0.3});
    if(bar%4===2&&beat===0){let tt=t;for(const[dg,l]of[[4,2],[7,2],[9,3],[8,1],[7,4]]){samp('french_horn',deg(T,dg,0),tt,l*d*0.98,0.34,{a:0.06,rel:0.3,rv:0.5});tt+=l*d;}}
    if(intensity>0.5&&bar%4===0&&beat===0)chordOf(T,cd,1).forEach(m=>samp('choir_aahs',m,t,d*7.5,0.12*intensity,{a:0.5,rel:1,rv:0.6}));
  }
  function chirp(){const t=ac.currentTime,f=2400+Math.random()*1400;for(let i=0;i<2+Math.floor(Math.random()*3);i++)note({t:t+i*0.11,type:'sine',f,f2:f*1.25,glide:0.06,dur:0.08,a:0.005,v:0.012,dest:sfxBus,rv:0.3});}
  function tick(){
    if(!ac)return;
    if(ac.state!=='running'){if(!document.hidden&&Math.random()<0.05){try{ac.resume();}catch(e){}}return;}
    if(theme!==want){setTheme(want);vol();}
    if(!theme)return;
    if(trkOn()){const id=trkWant();if(id){if(TRK.buf[id]){if(TRK.id!==id)trkPlay(id);}else trkLoad(id);}
      if(TRK.id){if(nextT<ac.currentTime)nextT=ac.currentTime+0.05;while(nextT<ac.currentTime+0.3){nextT+=0.25;step++;}if(theme==='map'&&cfg.sfx&&Math.random()<0.004)chirp();return;}}
    else if(TRK.id)trkStop(1.5);
    const T=curT(),rest=step-pieceStart>=PIECE_LEN,sm=theme==='map'?!!(SMP[T.pad]||SMP[T.arp]||SMP[T.lead]||SMP.string_ensemble_1||SMP.orchestral_harp):!!(SMP.tremolo_strings||SMP.string_ensemble_1);
    const d=theme==='battle'?60/112/2:60/(sm?T.bpm:EPOCHS[ep()].bpm)/2;
    if(nextT<ac.currentTime)nextT=ac.currentTime+0.05;
    while(nextT<ac.currentTime+0.3){if(cfg.music){if(theme==='map'){if(rest){}else if(sm)sampledMapStep(step-pieceStart,nextT,d,T);else mapStep(step,nextT,d);}else{if(sm)sampledBattleStep(step,nextT,d);else battleStep(step,nextT,d);}}nextT+=d;step++;}
    if(theme==='map'&&cfg.sfx&&Math.random()<0.004)chirp();
  }
  function ambient(freq,v,lfo,band){
    const s=noiseSrc(),fl=ac.createBiquadFilter();fl.type=band?'bandpass':'lowpass';fl.frequency.value=freq;fl.Q.value=band?0.7:0.5;
    const g=ac.createGain();g.gain.value=v;
    const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=lfo;lg.gain.value=v*0.6;l.connect(lg);lg.connect(g.gain);
    s.connect(fl);fl.connect(g);g.connect(sfxBus);s.start();l.start();amb.push({s,l,g});return g;
  }
  function setTheme(name){
    want=name;if(!ac||theme===name)return;if(name==='battle')battleRegionPick();
    if(ac.state!=='running'){try{ac.resume();}catch(e){}return;}
    const t=ac.currentTime;
    if(bus){const old=bus;old.gain.setTargetAtTime(0,t,0.6);setTimeout(()=>{try{old.disconnect();}catch(e){}},3500);}
    amb.forEach(n=>{n.g.gain.cancelScheduledValues(t);n.g.gain.setTargetAtTime(0,t,0.5);setTimeout(()=>{try{n.s.stop();n.l.stop();}catch(e){}},2500);});amb=[];crowdG=null;
    theme=name;step=0;nextT=t+0.15;intensity=0;
    bus=ac.createGain();bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(1,t+2);bus.connect(musBus);
    {const bb=bus;setTimeout(()=>{if(bus!==bb||!ac)return;const n=ac.currentTime;bb.gain.cancelScheduledValues(n);bb.gain.setValueAtTime(1,n);},2300);}
    if(name==='battle'){ambient(360,0.03,0.11);crowdG=ambient(650,0,0.3,true);}
  }
  function battle(pairs,dt){
    if(!ac||theme!=='battle')return;
    intensity=Math.min(1,pairs/5);
    if(crowdG)crowdG.gain.setTargetAtTime(Math.min(0.12,pairs*0.02),ac.currentTime,0.3);
    if(!cfg.sfx)return;
    clashAcc+=dt*Math.min(12,pairs*2.2);
    while(clashAcc>1){clashAcc-=1;const t=ac.currentTime+Math.random()*0.1,f=2400+Math.random()*3200;hit({t,f,q:9,dur:0.07+Math.random()*0.05,v:0.04+Math.random()*0.05,rv:0.1});note({t,type:'triangle',f:f*0.55,dur:0.12,a:0.002,v:0.01,dest:sfxBus});}
  }
  // ---- Klanglandschaft der Karte (22.12.): dieselben Naturaufnahmen wie in der Schlacht, gemischt nach Ort, Höhe und Wetter; Stadt, Vögel und Donner als Einzelereignisse ----
  const KL={},KL_V={kueste:.5,wald:.42,wiese:.34,regen:.5,wind:.4,fluss:.4,wueste:.4,marsch:.5};let klZiel={},klEv=0,klBlitz=null;
  function klLade(a){if(KL[a])return;const K=KL[a]={g:null,ok:false};fetch('proto/ton/s_'+a+'_1.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ja,no)=>{const q=ac.decodeAudioData(b,ja,no);if(q&&q.catch)q.catch(no);})).then(b=>{
      const sr=b.sampleRate,x=Math.floor(sr*1.4),n=b.length-x,B=ac.createBuffer(b.numberOfChannels,n,sr);for(let c=0;c<b.numberOfChannels;c++){const A=b.getChannelData(c),D=B.getChannelData(c);for(let i=0;i<n;i++)D[i]=A[i];for(let i=0;i<x;i++){const k=i/x;D[i]=A[i]*Math.sqrt(k)+A[n+i]*Math.sqrt(1-k);}}   // Ende in den Anfang blenden: nahtlose Schleife
      const q=ac.createBufferSource(),g=ac.createGain();q.buffer=B;q.loop=true;g.gain.value=0;q.connect(g);g.connect(sfxBus);q.start(0,Math.random()*2);K.g=g;K.ok=true;}).catch(()=>{});}
  function klang(z){if(!ac||ac.state!=='running')return;const an=cfg.sfx&&theme==='map'&&!HUSH;klZiel=an?z||{}:{};const t=ac.currentTime;
    for(const a in KL_V){const v=(klZiel[a]||0)*KL_V[a];if(v>.02&&!KL[a])klLade(a);const K=KL[a];if(K&&K.ok)K.g.gain.setTargetAtTime(v,t,.9);}
    if(!an||t<klEv)return;klEv=t+.5;const D=sfxBus,R=Math.random,k=klZiel;
    if((k.stadt||0)>.25){const v=k.stadt;if(R()<.10*v){const f=1500+R()*900,n=2+Math.floor(R()*3);for(let i=0;i<n;i++)metall(t+i*(.34+R()*.05),f,.018*v,.22,D);}   // Schmied
      if(R()<.14*v)holz(t+R()*.3,.05*v,D);if(R()<.012*v&&(k.ep||0)>=1)glocke(t,.05*v,D);if(R()<.05*v)hit({t,f:420+R()*300,q:1.4,dur:.5,a:.15,v:.012*v,dest:D,rv:.3});}
    if((k.bau||0)>.2){const v=k.bau;if(R()<.22*v){const n=3+Math.floor(R()*3),f=300+R()*120;for(let i=0;i<n;i++)holz(t+i*(.27+R()*.04),.05*v,D,f);}if(R()<.05*v)hit({t,f:260,q:.8,dur:.7,a:.2,v:.02*v,dest:D,rv:.2});}   // Zimmerleute, knarrender Kran
    if((k.kueste||0)>.35&&R()<.035)moewe(t,.03*k.kueste);
    if((k.wald||0)+(k.wiese||0)>.4&&!k.winter&&!(k.regen>.3)&&R()<.07)vogel(t,.012);
    if(k.winter&&(k.wald||0)>.3&&R()<.02)kraehe(t,.03);
    if((k.regen||0)>.55&&R()<.014)donner(t);}
  const metall=(t,f,v,d,D)=>[[1,1],[2.76,.55],[5.4,.3],[8.9,.14]].forEach(([m,a])=>note({t,type:'sine',f:f*m,dur:d/(1+m*.18),a:.001,v:v*a,dest:D||sfxBus,rv:.12}));
  const holz=(t,v,D,f=210)=>{note({t,type:'sine',f:f*1.6,f2:f,glide:.03,dur:.09,a:.001,v,dest:D||sfxBus});hit({t,f:900,q:1.2,dur:.035,v:v*.7,dest:D||sfxBus});};
  const glocke=(t,v,D)=>{const f=196+Math.random()*40;[[.5,.6,5],[1,1,4],[1.19,.55,3],[1.5,.4,2.6],[2,.5,2.2],[2.74,.22,1.4]].forEach(([m,a,d])=>note({t,type:'sine',f:f*m,dur:d,a:.004,v:v*a,dest:D||sfxBus,rv:.5}));};
  const moewe=(t,v)=>{const n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++)note({t:t+i*.32,type:'sawtooth',f:1250,f2:880,glide:.22,dur:.26,a:.04,v:v*(1-i*.15),lp:2600,vib:26,vd:40,rv:.6,dest:sfxBus});};
  const vogel=(t,v)=>{const a=Math.random(),f=2600+Math.random()*1700;if(a<.5)for(let i=0;i<4+Math.random()*4;i++)note({t:t+i*.085,type:'sine',f:f*(1+(i%2)*.16),f2:f*1.1,glide:.05,dur:.07,a:.006,v,dest:sfxBus,rv:.5});else{note({t,type:'sine',f,f2:f*.72,glide:.3,dur:.34,a:.03,v,dest:sfxBus,rv:.5});note({t:t+.42,type:'sine',f:f*.8,f2:f*1.05,glide:.2,dur:.24,a:.02,v,dest:sfxBus,rv:.5});}};
  const kraehe=(t,v)=>{for(let i=0;i<2+Math.floor(Math.random()*2);i++){note({t:t+i*.42,type:'sawtooth',f:520,f2:430,glide:.2,dur:.24,a:.02,v,lp:1500,vib:60,vd:120,dest:sfxBus,rv:.5});}};
  const donner=t=>{if(klBlitz)try{klBlitz();}catch(e){}const d=.8+Math.random()*2.2;hit({t:t+d,f:160,ft:'lowpass',f2:60,dur:3.6,a:.08,v:.34,dest:sfxBus,rv:.6});hit({t:t+d+.2,f:420,ft:'lowpass',f2:90,dur:1.4,a:.02,v:.16,dest:sfxBus,rv:.5});for(let i=0;i<4;i++)hit({t:t+d+.7+i*.5+Math.random()*.3,f:110,ft:'lowpass',dur:1.3,a:.15,v:.14/(1+i*.5),dest:sfxBus,rv:.5});};
  const blatt=(t,v)=>{for(let i=0;i<5;i++)hit({t:t+i*.026+Math.random()*.012,f:2200+Math.random()*2600,q:.9,dur:.05+Math.random()*.05,a:.006,v:v*(.5+Math.random()*.5),dest:sfxBus});};
  function sfx(name){
    if(!ac||!cfg.sfx||ac.state!=='running')return;const t=ac.currentTime;
    if(last[name]&&t-last[name]<(name==='arrows'?0.3:0.12))return;last[name]=t;
    const D=sfxBus;
    switch(name){
      // Bedienung klingt nach Schreibtisch: Holz, Pergament, Münzen (22.12.)
      case'click':holz(t,.045,D,190+Math.random()*50);break;
      case'select':holz(t,.07,D,150);blatt(t+.02,.022);break;
      case'page':blatt(t,.05);break;
      case'coin':for(let i=0;i<5;i++)metall(t+i*.045+Math.random()*.03,2300+Math.random()*1500,.02,.24,D);break;
      case'sail':hit({t,f:600,f2:300,q:0.6,dur:0.9,v:0.08,a:0.25,dest:D,rv:0.3});note({t:t+0.1,type:'sine',f:110,f2:95,dur:0.8,v:0.05,dest:D});break;
      case'recruit':[0,.16,.32].forEach((x,i)=>drum(t+x,i===2?.24:.15,D,120,46));metall(t+.34,1250,.03,.5,D);hit({t:t+.34,f:2600,q:3,dur:.14,v:.05,dest:D,rv:.2});break;
      case'march':if(KL.marsch&&KL.marsch.ok||klLade('marsch')){}for(let i=0;i<6;i++){const x=i*.27;hit({t:t+x,f:260,ft:'lowpass',dur:.13,v:.16,dest:D,rv:.1});hit({t:t+x+.02,f:1900,q:2,dur:.05,v:.018,dest:D});}drum(t,.12,D,100,45);drum(t+.81,.1,D,100,45);break;
      case'build':[0,.24,.48].forEach((x,i)=>{holz(t+x,.12,D,260-i*20);metall(t+x,900,.012,.1,D);});blatt(t+.7,.02);break;
      case'turn':if(SMP.timpani)samp('timpani',38,t,2.5,0.45,{dest:D,rv:0.4});[[98,0.12],[196.7,0.06],[294.5,0.04],[415,0.025],[523,0.015]].forEach(([f,v])=>note({t,type:'sine',f,dur:3.2,a:0.01,v,dest:D,rv:0.5}));break;
      case'tech':if(SMP.orchestral_harp){[62,65,69,74,77].forEach((m,i)=>samp('orchestral_harp',m,t+i*0.09,1.6,0.38,{dest:D,rv:0.6}));break;}[62,65,69,74,77].forEach((m,i)=>note({t:t+i*0.09,type:'triangle',f:mtof(m),dur:1.4,a:0.003,v:0.08,lp:3000,dest:D,rv:0.6}));break;
      case'horn':if(SMP.french_horn){samp('french_horn',45,t,1.1,0.5,{dest:D,rv:0.6,a:0.08});samp('french_horn',50,t+1,1.8,0.55,{dest:D,rv:0.6,a:0.08});break;}[[45,0,1.1],[50,1,1.8]].forEach(([m,x,l])=>{note({t:t+x,type:'sawtooth',f:mtof(m),dur:l,a:0.12,v:0.13,lp:900,vib:4.5,vd:10,hold:true,r:0.4,dest:D,rv:0.7});note({t:t+x,type:'sawtooth',f:mtof(m)*1.006,dur:l,a:0.15,v:0.09,lp:800,hold:true,r:0.4,dest:D,rv:0.7});});break;
      case'arrows':hit({t,f:3500,f2:700,q:1.2,dur:0.7,v:0.08,a:0.05,dest:D});break;
      case'charge':hit({t,f:220,ft:'lowpass',dur:1.6,v:0.28,a:0.2,dest:D});for(let i=0;i<10;i++)drum(t+i*0.12,0.05,D,90,40);break;
      case'rout':note({t,type:'sawtooth',f:mtof(50),f2:mtof(45),glide:0.8,dur:1,a:0.08,v:0.07,lp:800,dest:D,rv:0.5});break;
      case'win':siegLaden();if(SIEGB){const q=ac.createBufferSource(),g=ac.createGain();q.buffer=SIEGB;g.gain.value=.9;q.connect(g);g.connect(D);q.start(t);break;}if(SMP.trumpet){[62,66,69,74].forEach((m,i)=>samp('trumpet',m,t+i*0.28,i===3?1.6:0.32,0.42,{dest:D,rv:0.5}));if(SMP.timpani)samp('timpani',38,t+0.84,2,0.6,{dest:D});break;}[[62,0,0.35],[66,0.3,0.35],[69,0.6,0.35],[74,0.9,1.4]].forEach(([m,x,l])=>{note({t:t+x,type:'sawtooth',f:mtof(m-12),dur:l,a:0.04,v:0.11,lp:1500,hold:true,r:0.2,dest:D,rv:0.6});note({t:t+x,type:'sawtooth',f:mtof(m),dur:l,a:0.04,v:0.05,lp:1800,hold:true,r:0.2,dest:D,rv:0.6});});drum(t+0.9,0.3,D);break;
      case'lose':if(SMP.string_ensemble_1){[[50,0],[48,0.7],[46,1.4],[45,2.1]].forEach(([m,x],i)=>samp('string_ensemble_1',m,t+x,i===3?2.2:0.8,0.4,{dest:D,a:0.1,rv:0.6}));break;}[[50,0,0.8],[48,0.7,0.8],[46,1.4,0.8],[45,2.1,1.8]].forEach(([m,x,l])=>note({t:t+x,type:'sawtooth',f:mtof(m),dur:l,a:0.1,v:0.09,lp:700,hold:true,r:0.3,dest:D,rv:0.7}));break;
      case'musket':for(let i=0;i<6;i++)hit({t:t+Math.random()*0.3,f:900+Math.random()*600,q:0.7,dur:0.16,v:0.12,dest:D,rv:0.2});break;
      case'cannon':note({t,type:'sine',f:90,f2:32,glide:0.6,dur:1.1,v:0.35,a:0.003,dest:D,rv:0.5});hit({t,f:400,ft:'lowpass',dur:0.9,v:0.3,dest:D,rv:0.4});break;
      case'error':note({t,type:'square',f:140,dur:0.18,v:0.035,lp:600,dest:D});break;
    }
  }
  function duck(on){if(!ac)return;const t=ac.currentTime,m=cfg.music?cfg.mv*0.85:0;musBus.gain.setTargetAtTime(on?m*0.35:m,t,0.3);}
  return{ac:()=>ac,siegLaden,init,setTheme,sfx,battle,cfg,duck,klang,stueck:trkRoh,blitz(f){klBlitz=f;},klStand:()=>({ziel:klZiel,da:Object.keys(KL).filter(k=>KL[k].ok)}),hush(v){HUSH=!!v;vol();},track:()=>({id:TRK.id,want:TRK.want,loaded:Object.keys(TRK.buf).filter(k=>TRK.buf[k])}),battleReg:()=>({k:BRK,ready:!!(BR&&has(...brNeed(BR))),mode:BT&&BT.mode}),running:()=>!!ac&&ac.state==='running',set(k,v){cfg[k]=v;save();vol();}};
})();
['pointerdown','touchstart','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>AUDIO.init(),{passive:true}));
// Startmenü: Musik beginnt mit der ersten Berührung; der Knopf zeigt den Zustand und schaltet um
setInterval(()=>{const b=document.getElementById('startMus');if(!b)return;const on=AUDIO.running()&&AUDIO.cfg.music;b.textContent=on?'♪ Musik an':'♪ Musik einschalten';b.classList.toggle('on',on);},700);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#startMus');if(!b)return;AUDIO.init();if(AUDIO.running()&&AUDIO.cfg.music&&b.classList.contains('on'))AUDIO.set('music',false);else{AUDIO.set('music',true);AUDIO.setTheme('map');}});

