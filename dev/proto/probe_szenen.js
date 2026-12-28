/* PROBE „Bewegung“: die Szenen, je alt (heutiges Verhalten, nachgestellt; nur Zweikampf, Gefüge, Gesichter) und neu. Alles aus Saat und Zeit berechnet, also wiederholbar. */
const PS=(()=>{
const{mann,mensch,setze,zufall}=PM;
/* ================= A: Zweikampf ================= */
const ALT_ABL={   // [wer schlägt, Clip] je Treffer; Ablauf wie reaktion()/wirkung() im Kern: Verteidiger reagiert 0,15 s vor dem Treffer
  p1:[['a','ueberkopf'],['b','tiefstich']],p2:[['a','schlag_b']],p3:[['a','schild_stoss'],['a','schlag_a']],p4:[['a','schild_stoss'],['a','niederstoss']],p5:[['a','stoss_speer']],p6:[['a','schlag_a'],['b','schlag_a']]};
async function zwei(scene,modus,abl,K){
  const neu=modus==='neu',kits={},M={};
  for(const s of['a','b']){const d=abl[s],key=s+d.kit;kits[s]=K[key]||(K[key]=await PM.kit(scene,'f2_'+d.kit,(neu?'figuren/probe_b2_':'figuren/b2_')+d.art+'.json',2));}
  M.a=mann(kits.a,{ton:s_(abl.a.kit),hell:[1,1]});M.b=mann(kits.b,{z:abl.D,ry:Math.PI,ton:s_(abl.b.kit),hell:[1,1]});
  function s_(k){return k.startsWith('A1')?[0,0]:[2,4];}
  const T=abl.T+.7;let zyk=-1,plan=[];
  return{maenner:[M.a,M.b],kits:[...new Set(Object.values(kits))],
    schritt(now){
      const z=Math.floor(now/T),t0=z*T,t=now-t0;
      if(z!==zyk){zyk=z;for(const s of['a','b']){M[s].clip=null;setze(M[s],neu?abl.id+'_'+s:'kampf_bereit',t0,1,{neu:true});}
        plan=[];if(!neu){const r=zufall(z*31+5);
          abl.treffer.forEach(([tt,art],i)=>{const[w,c]=ALT_ABL[abl.id][i],g=w==='a'?'b':'a',C=M[w].kit.clip,dur=(C[c]||C.schlag_a).len/30;
            plan.push([tt-dur*.5,w,c,true]);plan.push([tt-.15,g,art==='schild'?(r()<.5?'parade':'abwehr_schild'):null,false]);
            if(art==='leib')plan.push([tt,g,['sterben_hinten','sterben_vorn','sterben_knie'][(r()*3)|0],'tot']);});
          plan=plan.filter(p=>p[2]);plan.sort((x,y)=>x[0]-y[0]);}}
      while(plan.length&&plan[0][0]<=t){const[tp,s,c,art]=plan.shift(),m=M[s];if(m.tot)continue;const d=setze(m,c,t0+tp,1,{neu:true});m.ende=art==='tot'?1e9:t0+tp+d;if(art==='tot')m.tot=true;}
      if(!neu)for(const s of['a','b']){const m=M[s];if(t<.05){m.tot=false;m.ende=0;}else if(!m.tot&&m.ende&&now>m.ende){setze(m,'kampf_bereit',now);m.ende=0;}}
    }};
}
/* ================= Masse: ein Gefecht aus Plätzen (B, Eingekreist, Formationen) =================
   Verteidiger (side 0) stehen auf Plätzen ihrer Formation. Die Angreifer (side 1) bekommen ebenfalls Plätze:
   vorn je ein Gegenüber, dicht dahinter Glieder, die drücken, dazu Flügel („zwei gegen einen“). Wird ein Platz frei,
   rückt der nächste sofort nach. Eigene kleine Simulation der Probe, NICHT die Kampfregeln. */
const ANGRIFF=['g_hieb','g_stich','g_schulter','ueberkopf','tiefstich','schild_stoss','schlag_a','schlag_b','schlag_c','stoss_speer','stoss_speer2','sarissa_stoss'];
const ABWEHR=['abwehr_schild','parade','treffer2'];
const GANG={g_vor:.90,g_seit:.68,gehen:1.10,laufen:2.7,sturm:2.7,testudo_vorn:1.12,testudo_dach:1.12,testudo_links:1.12,testudo_rechts:1.12,gehen_sarissa:1.12};
const wi=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* Clip wechseln oder Tempo nachführen, ohne dass die Beine springen (Bildnummer bleibt erhalten) */
function gehe(m,name,sp,now){
  const c=m.kit.clip[name];if(m.clip===c&&Math.abs(sp-m.sp)<Math.abs(m.sp)*.025+.012&&Math.sign(sp)===Math.sign(m.sp))return;
  let bild=m.clip===c?(Math.max(now-m.t0,0)*m.sp*30):0;bild=((bild%c.len)+c.len)%c.len;
  if(m.clip!==c)PM.setze(m,name,now,sp);
  m.sp=sp;m.t0=now-(sp<0?bild-c.len:bild)/(sp*30);
}
/* reich = bis zu diesem Abstand (Mitte zu Mitte) erreicht die Waffe den Gegner oder seinen Schild (aus den Netzen geschätzt) */
const ART={
  gefuege:{dauer:50,seed:4711,sicht:{z:.1,h:.7,d:17,y:.44,a:-1.12},form:'linie',spalten:10,glieder:4,breit:.92,tief:.82,ab:1.34,auf:6.5,welle:8,todR:4.6,todK:2.1,rom:'kurz',ab_nah:11},
  kessel:{dauer:50,seed:815,sicht:{z:0,h:.6,d:18,y:.66,a:-.7},form:'ring',nRom:24,nKelt:48,ab:1.34,auf:6,welle:9,todR:3.3,todK:2.0,rom:'kurz'},
  schildwall:{dauer:45,seed:31,sicht:{z:.2,h:.8,d:14,y:.36,a:-1.3},form:'linie',spalten:12,glieder:3,breit:.64,tief:.82,ab:1.4,auf:6,welle:8,todR:7,todK:2.2,rom:'wall',nKelt:36},
  phalanx:{dauer:45,seed:77,sicht:{z:1.0,h:.8,d:19,y:.36,a:-1.35},form:'linie',spalten:8,glieder:4,breit:.86,tief:.95,ab:3.55,auf:5,welle:9,todR:11,todK:2.4,rom:'sarissa',nKelt:34},
  keil:{dauer:30,seed:5,sicht:{z:.8,h:.6,d:17,y:.75,a:-.35},form:'keil',nRom:21,nKelt:34,ab:1.34,auf:0,welle:0,todR:6,todK:1.3,rom:'kurz'},
  keltwall:{dauer:45,seed:58,sicht:{z:0,h:.7,d:17,y:.5,a:-1.2},form:'linie',spalten:12,glieder:3,breit:.64,tief:.80,ab:1.34,auf:5,welle:8,todR:6,todK:2.6,rom:'kurz',dir:-1,bruch:17,nKelt:30},
  schildkroete:{dauer:40,seed:12,sicht:{z:-.4,h:.8,d:13,y:.4,a:-.85},form:'linie',spalten:5,glieder:5,breit:.70,tief:.80,ab:1.32,auf:5,welle:8,todR:14,todK:999,rom:'kroete',nKelt:30}
};
async function masse(scene,art,K){
  const A=ART[art],R=zufall(A.seed),bew=a=>'figuren/probe_b2_'+a+'.json',b2=a=>'figuren/b2_'+a+'.json';
  const nRom=A.nRom||A.spalten*A.glieder,nKelt=A.nKelt||40;
  let kr,kr2=null;
  if(art==='keltwall')kr=await PM.kit(scene,'probe_f2_kelt',bew('lang'),52,0);
  else if(art==='keil')kr=await PM.kit(scene,'f2_A6_speer',bew('speer'),40,0);
  else if(A.rom==='wall'){kr=await PM.kit(scene,'f2_A7_hoplit',b2('speer'),40,0);kr2=await PM.kit(scene,'f2_A7_hoplit',bew('speer'),40,0);}
  else if(A.rom==='sarissa')kr=await PM.kit(scene,'f2_A7_phalangit',b2('sarissa'),40,0);
  else if(A.rom==='kroete')kr=await PM.kit(scene,'probe_f2_legion',b2('schwert'),40,0);
  else kr=await PM.kit(scene,'probe_f2_legion',bew('schwert'),40,0);
  const kk=art==='keltwall'||art==='keil'?await PM.kit(scene,'probe_f2_legion',bew('schwert'),44,0):await PM.kit(scene,'probe_f2_kelt',bew('lang'),52,0);
  kr.typ=art==='keltwall'?'kelt':'legion';kk.typ=art==='keltwall'||art==='keil'?'legion':'kelt';let dir=A.dir||1,gebrochen=false;
  const M=[],RO=[],KE=[],spalten=[],leben=m=>m.state!=='tot';
  let sim=0,aufprall=-9,letzteWelle=-1,tR=A.todR+A.auf*.6,tK=A.auf+1.5;const tod=[0,0];
  const ZW={luft:0,schlaege:0,starr:0,zeit:0,schleich:0,gleit:0,kelt:{kaempft:0,draengt:0,laeuft:0,wartet:0},abstand_wartende:[],glied:[],gliedRom:[],fuell:[],fuellRom:[],offen:0};
  const halter={},luecken=[];
  function neuMann(side,i,x,z,ry,kit){
    const o={x,z,ry};let m;
    if(kit.bau)m=mensch(kit,kit.typ,i+(side?500:100),o);
    else m=mann(kit,Object.assign(o,{look:(i*7+((i*i)%5))%4,ton:[2+(i%5),1],hell:[.85+R()*.3,.85+R()*.3],sx:.96+R()*.08,sy:.95+R()*.09,sz:.96+R()*.08}));
    if(art==='keltwall'&&!side){m.teile=m.teile.filter(t=>!t.startsWith('schild.')).concat(i%3?'schild.oval':'schild.sechseck');}
    Object.assign(m,{id:M.length,side,tx:x,tz:z,nx:0,nz:(side?-1:1)*dir,rang:0,frei:R()*.8,pause:0,muede:R()*5,j:.9+R()*.2,dx:R()-.5,dz:R()-.5,geht:false,v:0});
    setze(m,'kampf_bereit',0,m.j,{phase:R()});M.push(m);(side?KE:RO).push(m);return m;}
  /* ---- Verteidiger ---- */
  if(A.form==='linie'){
    for(let f=0;f<A.spalten;f++){spalten.push([]);for(let r=0;r<A.glieder;r++){const i=f*A.glieder+r,kit=kr2&&r>0?kr2:kr;const m=neuMann(0,i,(f-(A.spalten-1)/2)*A.breit+(R()-.5)*.05,dir*(-A.ab/2-r*A.tief),dir>0?0:Math.PI,kit);m.file=f;spalten[f].push(m);}}
  }else for(let i=0;i<nRom;i++)neuMann(0,i,(R()-.5)*3,(R()-.5)*3-(A.form==='keil'?5:0),0,kr);
  const vorstoss=()=>{const u=sim-aufprall;return u>0&&u<1.7?Math.sin(Math.PI*u/1.7):0;};
  const front={linie:0,keil:0};
  let ringR=2.2;
  /* Plätze greedy vergeben: in der Reihenfolge ihrer Wichtigkeit, der Nächste rückt ein (wer den Platz schon hat, behält ihn eher) */
  function vergib(plaetze,leute,kleb){const frei=new Set(leute);for(const p of plaetze){let b=null,bd=1e9;for(const m of frei){const d=Math.hypot(m.x-p.x,m.z-p.z)-(m.schluessel===p.key?kleb:0)+(m.side&&A.form==='linie'&&m.x*p.x<0&&(Math.abs(m.x-p.x)>4||dir*(m.z-front.linie)<.8&&Math.abs(m.x-p.x)>2.5)?30:0);if(d<bd){bd=d;b=m;}}if(!b)break;frei.delete(b);b.platz=p;b.schluessel=p.key;}for(const m of frei){m.platz=null;m.schluessel=null;}}
  function formation(){
    const L=RO.filter(leben),stoss=vorstoss()*(A.form==='keil'?0:1);
    if(A.form==='linie'){
      const voll=spalten.filter(s=>s.length);front.linie=A.rom==='kroete'?-A.ab/2-1.4+Math.min(2.4,Math.max(0,sim-A.auf)*.09):A.bruch&&gebrochen?front.bruch:-A.ab/2*dir;
      voll.forEach((s,i)=>s.forEach((m,r)=>{m.rang=r;m.nx=0;m.nz=dir;m.tx=(i-(voll.length-1)/2)*A.breit+(A.breit>.8?(i===0?-.12:i===voll.length-1?.12:0):0)+(r?m.dx*.06:0)+(A.rom==='wall'&&r%2?.3:0);m.tz=front.linie-dir*r*A.tief-dir*stoss*(A.rom==='sarissa'?.1:.34)*(r<3?1:.6);
        m.flanke=i===0?-1:i===voll.length-1?1:0;if(m.gasse){m.tx+=m.gasse>sim?.46:0;if(sim>m.gasse&&Math.abs(m.z-m.tz)<.2)m.gasse=0;}}));
    }else if(A.form==='ring'){
      const n=Math.min(L.length,Math.max(8,Math.round(L.length*.74))),Rr=ringR=Math.max(.85,n*.78/(2*Math.PI))-stoss*.3,P=3.2,P_=[];
      for(let i=0;i<n;i++){const w=i/n*2*Math.PI+.35,c=Math.cos(w),s=Math.sin(w),r=Rr/Math.pow(Math.pow(Math.abs(c),P)+Math.pow(Math.abs(s),P),1/P)*(1+.04*Math.sin(i*2.3)),x=c*r,z=s*r,gx=Math.sign(x)*Math.pow(Math.abs(x),P-1),gz=Math.sign(z)*Math.pow(Math.abs(z),P-1),gl=Math.hypot(gx,gz)||1;P_.push({x,z,nx:gx/gl,nz:gz/gl,rang:0,key:'r'+i});}
      const inn=L.length-n;for(let i=0;i<inn;i++){const w=i/inn*2*Math.PI,r=inn>1?Math.max(.45,Rr-1.05):0;P_.push({x:Math.cos(w)*r,z:Math.sin(w)*r,nx:Math.cos(w),nz:Math.sin(w),rang:1,key:'i'+i});}
      vergib(P_,L,.8);for(const m of L)if(m.platz){const p=m.platz;m.tx=p.x;m.tz=p.z;m.nx=p.nx;m.nz=p.nz;m.rang=p.rang;m.flanke=0;}
    }else{   // Keil: Spitze voran, Zeile i hat i+1 Mann
      const spitze=front.keil=-3.6+Math.min(8.2,Math.max(0,sim-1.2)*.62),P_=[];
      for(let i=0;i<6;i++)for(let j=0;j<=i;j++){const x=(j-i/2)*.80,z=spitze-i*.78,rand=j===0||j===i;let nx=0,nz=1;if(rand&&i){nx=(j===0?-1:1)*.86;nz=.5;}P_.push({x,z,nx,nz,rang:rand||i<2?0:1,key:'k'+i+'_'+j,o:i*10+(rand?0:5)});}
      P_.sort((a,b)=>a.o-b.o);vergib(P_.slice(0,L.length),L,.6);for(const m of L)if(m.platz){const p=m.platz;m.tx=p.x;m.tz=p.z;m.nx=p.nx;m.nz=p.nz;m.rang=p.rang;m.flanke=0;}
    }
  }
  /* ---- Angreifer: Plätze ---- */
  const dreh=(x,z,w)=>[x*Math.cos(w)+z*Math.sin(w),z*Math.cos(w)-x*Math.sin(w)];
  const GL=.86;   // Abstand erstes/zweites Glied der Angreifer (Mitte zu Mitte)
  function ziele(){
    const L=RO.filter(leben),P_=[],voll=spalten.filter(s=>s.length),seit=A.rom==='sarissa'?.43:0;
    const platz=(x,z,nx,nz,d,prio,key,typ,fl=0)=>P_.push({x,z,nx,nz,d,prio,key,typ,fl});
    const rotte=(d,nx,nz,k,prio,fl=0,sx=0)=>{const ab=fl&&A.rom==='sarissa'?1.3:A.ab,x=d.tx+nx*ab-nz*sx,z=d.tz+nz*ab+nx*sx;platz(x,z,nx,nz,d,prio,'f'+k,'vorn',fl);P_[P_.length-1].ab=ab;platz(x+nx*GL,z+nz*GL,nx,nz,d,prio+1,'s'+k,'zweit',fl);};
    if(A.form==='linie'){
      voll.forEach(sp=>{const d=sp[0];rotte(d,0,dir,'c'+d.file,d.file*.001,0,seit);platz(d.tx-seit,d.tz+dir*(A.ab+GL+.74),0,dir,d,4+Math.abs(d.tx)*.02,'tc'+d.file,'hinten');});
      // Umfassen: freie Männer an die Flanken, Glied für Glied nach hinten
      for(const[sp,f]of[[voll[0],-1],[voll[voll.length-1],1]]){if(!sp)continue;for(let k=A.rom==='sarissa'?1:0;k<Math.min(4,sp.length);k++){const d=sp[k],w=f*(k===3?2.15:k?1.5:1.12),nx=Math.sin(w),nz=dir*Math.cos(w);rotte(d,nx,nz,(f<0?'l':'r')+k,2+k*.1,f);}}
      // wer dann noch frei ist, schiebt im dritten Glied
      for(let i=0,n=voll.length*2;i<n;i++){const d=voll[i%voll.length][0];platz(d.tx+(i<voll.length?.4:-.4),d.tz+dir*(A.ab+GL+1.45+(i%3)*.12),0,dir,d,5+i*.01,'u'+i,'hinten');}
    }else if(A.form==='ring'){
      for(const d of L)if(d.rang===0){rotte(d,d.nx,d.nz,d.schluessel,(d.id%7)*.01);}
      for(let k=0;k<3;k++){const r=ringR+A.ab+GL+.78+k*.75,n=Math.floor(2*Math.PI*r/.92);for(let i=0;i<n;i++){const w=(i+k*.5)/n*2*Math.PI+Math.sin(i*3.3+k)*.04,c=Math.cos(w),q=Math.sin(w);platz(c*r,q*r,c,q,null,4+k+((i*7)%n)/n*.9,'h'+k+'_'+i,'hinten');}}
    }else{   // Keil: die Linie dahinter; wer im Weg steht, wird zur Seite gedrängt
      const sp=front.keil;
      for(const d of L)if(d.rang===0&&d.tz>-.4&&Math.abs(d.nx)>.1)rotte(d,d.nx,d.nz,d.schluessel,d.id%7*.01);
      for(let k=0;k<3;k++)for(let i=0;i<13;i++){let x=(i-6)*.82+(k%2?.35:0)+Math.sin(i*4.7+k*2)*.14,z=.9+k*.95+Math.sin(i*2.1+k)*.14;const tief=sp-z,halb=tief>-.9?Math.min(2.4,Math.max(0,tief)/.78*.40)+1.25:0;if(Math.abs(x)<halb)x=(x<0?-1:1)*(halb+k*.3+Math.abs(x)*.35);else if(tief>1)x=(x<0?-1:1)*(halb+(Math.abs(x)-halb)*.35+k*.25);
        platz(x,z,0,1,null,2+k+Math.abs(i-6)*.01,'h'+k+'_'+i,'hinten');}
    }
    // Plätze, die ineinander oder im Gegner liegen, fallen weg
    P_.sort((a,b)=>a.prio-b.prio);const gut=[],n=KE.filter(leben).length;
    for(const p of P_){if(gut.length>=n)break;if(p.typ!=='zweit'&&gut.some(q=>q.typ!=='zweit'&&Math.hypot(q.x-p.x,q.z-p.z)<.5))continue;if(p.typ==='zweit'&&!gut.some(q=>q.key==='f'+p.key.slice(1)))continue;if(L.some(d=>d!==p.d&&Math.hypot(d.tx-p.x,d.tz-p.z)<(p.typ==='vorn'?1.15:1.3)))continue;gut.push(p);}
    return gut;
  }
  const tu=(m,c,sp=1,neuStart=true,phase)=>{const d=setze(m,c,sim,sp,{neu:neuStart,phase});m.frei=sim+d;m.tun=c;return d;};
  const halte=(m,c,sp,dauer)=>{if(m.tun!==c)tu(m,c,sp,true,R());m.frei=sim+dauer;};
  function stirb(m){
    if(sim>A.auf+1){if(m.side&&m.platz&&m.platz.typ==='vorn'){const h=KE.find(k=>leben(k)&&k!==m&&k.schluessel==='s'+m.platz.key.slice(1));if(h){h.platz=m.platz;h.schluessel=m.platz.key;h.frei=sim;h.wechsel=0;}luecken.push({t:sim,side:1,key:m.platz.key});}
      else if(!m.side&&m.rang===0&&spalten.length&&spalten[m.file].length>1){const h=spalten[m.file][1];h.frei=sim;h.tun='';luecken.push({t:sim,side:0,file:m.file});}}
    m.state='tot';const w=(R()*4)|0;setze(m,m.kit.clip.g_fall_knie?['g_fall_knie','g_fall_seite','g_fall_hinten','g_fall_schild'][w]:['sterben_hinten','sterben_vorn','sterben_knie','sterben_seite'][w],sim,.9+R()*.2,{neu:true});
    if(!m.side&&spalten.length){const s=spalten[m.file];s.splice(s.indexOf(m),1);}m.tun='tot';}
  function naechster(m,liste,max){let b=null,bd=max;for(const g of liste){if(!leben(g))continue;const d=Math.hypot(g.x-m.x,g.z-m.z);if(d<bd){bd=d;b=g;}}return b;}
  /* Ein Schlag zählt „in die Luft“, wenn kein Gegner innerhalb der Reichweite vor dem Mann steht */
  function schlag(m,c,g,reich){const d=tu(m,c,m.j);ZW.schlaege++;
    const w=g?Math.hypot(g.x-m.x,g.z-m.z):99;if(!g||w>reich||Math.abs(wi(Math.atan2(g.x-m.x,g.z-m.z)-m.ry))>.55){ZW.luft++;return d;}
    let faellt=tod[g.side]&&(g.side||!spalten.length||spalten[g.file].length>1);if(faellt)tod[g.side]=0;
    if(!g.reag||faellt){if(!(g.reag&&g.reag.c==='tot'))g.reag={t:sim+d*(faellt?.48:.40),c:faellt?'tot':A.rom==='kroete'&&!g.side?null:g.side&&R()<.35?'parade':'abwehr_schild'};}return d;}
  /* ---- Verteidiger handeln ---- */
  function denkRom(m){
    if(sim<m.frei||m.geht&&Math.hypot(m.tx-m.x,m.tz-m.z)>.45)return;
    const g=naechster(m,KE,A.rom==='sarissa'?4.6:2.7),w=g?Math.hypot(g.x-m.x,g.z-m.z):99,vor=g&&Math.abs(wi(Math.atan2(g.x-m.x,g.z-m.z)-m.ry))<.45;
    if(A.rom==='kroete'){const r=m.rang,s=spalten.filter(q=>q.length),f=s.indexOf(spalten[m.file]);const c=r===0?'testudo_vorn':f===0?'testudo_rechts':f===s.length-1?'testudo_links':'testudo_dach';if(m.tun!==c)tu(m,c,.05,true);m.frei=sim+.1;return;}
    if(A.rom==='sarissa'){
      if(m.rang<2){const ziel=KE.find(k=>leben(k)&&Math.abs(k.x-m.x)<.62&&k.z-m.z>.8&&k.z-m.z<4.2);if(ziel&&m.pause<sim&&R()<.6){schlag(m,'sarissa_stoss',ziel,4.25);m.pause=m.frei+.3+R()*1.4;}else halte(m,'sarissa_bereit',.8+R()*.3,.25+R()*.3);}
      else halte(m,m.rang===2?'sarissa_schraeg':'sarissa_hoch',.8+R()*.3,.5);return;}
    if(A.rom==='wall'){
      if(m.rang===0){if(vor&&w<2.3&&m.pause<sim&&R()<.5){schlag(m,'stoss_speer',g,2.45);m.pause=m.frei+.4+R()*1.6;}else halte(m,'testudo_vorn',.02,.2+R()*.3);}
      else if(m.rang===1){if(vor&&w<2.55&&m.pause<sim&&R()<.6){schlag(m,'stoss_speer2',g,2.65);m.pause=m.frei+.3+R()*1.2;}else halte(m,vorstoss()>.1?'g_schieben':'g_deckung',.8+R()*.4,.3);}
      else halte(m,'g_schieben',.8+R()*.4,.6);return;}
    if(art==='keltwall'&&!gebrochen&&m.rang>0&&!(vor&&w<1.9&&m.pause<sim)){if(m.rang===1){tu(m,'schild_hoch',.04,true,.3+R()*.2);m.frei=sim+.8+R();}else halte(m,m.id%2?'g_schieben':'g_deckung',.8+R()*.4,.8+R());return;}
    if(m.rang===0&&vor&&w<1.75){if(m.pause<sim&&R()<.55){schlag(m,R()<.75?'g_stich':'schild_stoss',g,1.8);m.pause=m.frei+.2+R()*1.0;}else halte(m,'g_deckung',m.j*(.8+R()*.4),.3+R()*.4);}
    else if(m.rang===0)halte(m,'g_deckung',.6+R()*.4,.3);
    else if(vor&&w<1.9&&m.pause<sim){schlag(m,'g_schulter',g,1.95);m.pause=m.frei+.8+R()*1.5;}
    else if(m.rang===1)halte(m,vorstoss()>.1?'g_schieben':'g_deckung',.7+R()*.4,.3+R()*.4);
    else halte(m,A.form==='ring'?'g_deckung':'g_schieben',.8+R()*.3,.6);
  }
  /* ---- Angreifer handeln ---- */
  let locker=0;
  function denkKelt(m){
    const p=m.platz;if(!p){if(sim>=m.frei)halte(m,'g_deckung',m.j,.4);return;}
    const reich=A.rom==='sarissa'?2.0:1.8;
    if(sim<m.frei)return;
    if(m.geht&&(p.typ!=='vorn'||Math.hypot(p.x-m.x,p.z-m.z)>.6))return;   // unterwegs: die Beine gehören dem Laufen
    const g=p.typ==='vorn'&&p.d&&leben(p.d)?p.d:naechster(m,RO,2.6),w=g?Math.hypot(g.x-m.x,g.z-m.z):99,vor=g&&Math.abs(wi(Math.atan2(g.x-m.x,g.z-m.z)-m.ry))<.45,da=Math.hypot(p.x-m.x,p.z-m.z)<.45;
    if(A.rom==='sarissa'&&p.typ==='vorn'&&!p.fl&&da&&!locker){   // an den Speerspitzen: auf die Schäfte hacken (kein Gegner in Armreichweite – eigener Fall, zählt nicht als Schlag am Mann)
      if(m.pause<sim){tu(m,R()<.5?'g_hieb':R()<.5?'ueberkopf':'schild_stoss',m.j);ZW.schaft=(ZW.schaft||0)+1;m.pause=m.frei+.2+R()*.8;}else halte(m,'g_deckung',m.j,.2);return;}
    if(!locker&&vor&&w<1.72){
      if(m.pause<sim){const k=R();schlag(m,k<.45?'g_hieb':k<.68?'ueberkopf':k<.86?'g_stich':'schild_stoss',g,reich);m.pause=m.frei+(p.typ==='vorn'?.1+R()*.7:.4+R()*1.1);}
      else halte(m,'g_deckung',m.j*1.15,.15);return;}
    if(p.typ==='zweit'){if(sim<(m.wechsel||0)){m.frei=sim+.1;return;}glied2(m);return;}
    if(p.typ==='vorn'){halte(m,locker&&R()<.15?'bruell':'g_deckung',m.j,.25);return;}
    // hintere Glieder: stemmen sich mit dem Schild in den Vordermann
    if(!locker||A.form==='keil'){if(sim<(m.wechsel||0)){m.frei=sim+.1;return;}glied2(m);}
    else if(R()<.18){tu(m,R()<.6?'bruell':'jubeln',m.j*1.1);}
    else halte(m,m.id%2?'g_schieben':'g_deckung',.9,.3);
  }
  /* hinteres Glied: stemmen, nachdrücken, Schild hoch, Waffe über der Schulter bereit, Tritt fassen – jeder für sich */
  function glied2(m){const k=R(),sp=.7+R()*.6;let c,tempo=sp,halt=.6+R()*1.3;
    if(k<.26)c='g_schieben';else if(k<.44)c='draengen';else if(k<.60)c='schild_hoch';else if(k<.72)c='g_deckung';else if(k<.80)c='abwehr_schild';else if(k<.88)c='nachsetzen';else{c='g_schulter';tempo=.07;halt=.5+R()*.8;}
    if(!m.kit.clip[c]||c==='schild_hoch'&&m.platz.typ!=='zweit')c=m.kit.clip.g_schieben?'g_schieben':'g_deckung';const d=tu(m,c,tempo,true,c==='g_schulter'?.2+R()*.12:R()*.5);
    if(!m.kit.clip[c].loop&&c!=='g_schulter')halt=Math.min(halt,d*.5);m.wechsel=sim+halt;m.frei=sim+.1;}
  /* ---- ein Schritt ---- */
  // Ansturm: alle Angreifer beginnen weit draußen auf derselben Linie wie ihr Platz
  formation();for(const m of RO){m.x=m.tx;m.z=m.tz;m.ry=Math.atan2(m.nx,m.nz);}
  {for(let i=0;i<nKelt;i++)neuMann(1,i,A.form==='keil'?(i%13-6)*.8:(R()-.5)*8,A.form==='keil'?1+((i/13)|0)*.95:dir*(2+R()*3),dir>0?Math.PI:0,kk);
   if(A.auf){const P_=ziele();KE.forEach((m,i)=>{const p=P_[i];if(!p)return;m.platz=p;m.schluessel=p.key;const n=A.form==='linie'?[0,dir]:[p.nx,p.nz],l=A.form==='ring'?4.6+R()*.5:6.2+R()*.6;m.x=p.x+n[0]*l+(R()-.5)*.3+(A.form==='linie'?p.fl*1.4:0);m.z=p.z+n[1]*l+(R()-.5)*.3;m.ry=Math.atan2(-n[0],-n[1]);m.sturm=true;m.frei=0;});}
   else{vergib(ziele(),KE,0);for(const m of KE)if(m.platz){m.x=m.platz.x;m.z=m.platz.z;}}}
  let neuPlan=0;
  /* Der Schildwall bricht auf (Kelten): sie kämpfen frei und umfassen; die Römer stehen nun als Linie dagegen */
  function brich(){
    gebrochen=true;const roem=KE.filter(leben),kelt=RO.filter(leben),toteR=KE.filter(m=>!leben(m)),toteK=RO.filter(m=>!leben(m));
    RO.length=0;RO.push(...roem,...toteR);KE.length=0;KE.push(...kelt,...toteK);dir=1;
    for(const m of M){m.side^=1;m.platz=null;m.schluessel=null;m.reag=null;m.geht=false;m.gasse=0;m.sturm=false;m.wechsel=0;}
    const nach=roem.slice().sort((a,b)=>a.x-b.x),n=Math.min(8,roem.length);spalten.length=0;
    for(let f=0;f<n;f++){const sp=nach.slice(Math.round(f*nach.length/n),Math.round((f+1)*nach.length/n)).sort((a,b)=>b.z-a.z);sp.forEach(m=>m.file=f);spalten.push(sp);}
    front.bruch=front.linie=spalten.reduce((a,s)=>a+s[0].z,0)/spalten.length;
    aufprall=-9;luecken.length=0;tod[0]=tod[1]=0;tR=sim+A.todR;tK=sim+1.5;neuPlan=0;
  }
  function tick(dt){
    sim+=dt;const imSturm=sim<A.auf;if(A.bruch&&!gebrochen&&sim>A.bruch)brich();
    if(A.welle&&sim>A.auf+1){const u=(sim-A.auf)%A.welle,nr=Math.floor((sim-A.auf)/A.welle),war=locker;locker=u>A.welle-2.2&&u<A.welle-.9?1:0;
      if(war&&!locker){aufprall=sim+.45;for(const m of KE)if(m.platz&&m.platz.typ==='vorn'){m.pause=sim+.3+R()*.3;}}}
    formation();
    if(sim>neuPlan){neuPlan=sim+.2;const L=KE.filter(m=>leben(m)),P_=ziele();if(imSturm){for(const m of L)if(m.platz){const q=P_.find(p=>p.key===m.platz.key);if(q)m.platz=q;}}else vergib(P_,L,.9);}
    else for(const m of KE){const p=m.platz;if(p&&p.d&&p.typ==='vorn'){const q=A.rom==='sarissa'&&p.fl===0?.43:0;const ab=p.ab||A.ab;p.x=p.d.tx+p.nx*ab-p.nz*q;p.z=p.d.tz+p.nz*ab+p.nx*q;}}
    for(const k in halter)delete halter[k];for(const m of KE)if(leben(m)&&m.platz)halter[m.platz.key]=m;
    if(sim>tR){tR=sim+A.todR*(.7+R()*.6);tod[0]=1;}if(sim>tK){tK=sim+A.todK*(.6+R()*.8);tod[1]=1;}
    if(A.form==='linie'&&art==='gefuege')for(const s of spalten){const v=s[0];if(!v)continue;v.muede+=dt;if(v.muede>9&&s.length>2&&!v.gasse&&sim>v.frei-.4&&sim>A.auf+3){v.gasse=sim+1.3;v.muede=0;s.shift();s.push(v);v.frei=0;}}
    for(const m of M){
      if(!leben(m))continue;
      if(m.reag&&sim>=m.reag.t){const c=m.reag.c;m.reag=null;if(c==='tot'){stirb(m);continue;}if(c&&!(ANGRIFF.includes(m.tun)&&sim<m.frei)&&!m.geht&&A.rom!=='sarissa')tu(m,c,1.05);}
      let tx=m.tx,tz=m.tz,p=null;
      if(m.side){p=m.platz;if(p){tx=p.x;tz=p.z;const vm=p.typ==='zweit'?halter['f'+p.key.slice(1)]:null;
          if(vm&&!m.sturm){const gl=GL+.07*Math.sin(sim*2.6+m.id);tx=vm.x+p.nx*gl;tz=vm.z+p.nz*gl;}
          if(p.typ==='hinten'&&!locker){const h=.19*Math.sin(sim*1.7-p.prio*1.3+p.x*.9);tx+=p.nx*h;tz+=p.nz*h;}if(locker&&!vm){tx+=p.nx*(.34+.2*((m.id*7)%3)/3);tz+=p.nz*(.34+.2*((m.id*7)%3)/3);}}else{tx=m.x;tz=m.z;}
        if(m.sturm){const g=naechster(m,RO,p&&p.typ==='vorn'?A.ab+.3:1.5),d=Math.hypot(tx-m.x,tz-m.z);if(d<.3||g){m.sturm=false;m.frei=0;
              if(p&&p.typ==='vorn'&&g){if(aufprall<0)aufprall=sim;m.ry=Math.atan2(g.x-m.x,g.z-m.z);if(A.rom!=='sarissa')schlag(m,'schild_stoss',g,A.ab+.4);m.pause=m.frei+R()*.5;}}
          else if(!g){}}
      }
      if(m.side)denkKelt(m);else denkRom(m);
      m.zx=tx;m.zz=tz;
      let dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);
      if(m.side&&p&&p.fl&&A.form==='linie'){const voll=spalten.filter(s=>s.length),hw=(voll.length-1)*A.breit/2,zf=front.linie;if(p.fl*m.x<hw+1.0&&dir*(tz-zf)<.5){dx=p.fl*(hw+2.1)-m.x;dz=zf+dir*1.6-m.z;d=Math.max(d,Math.hypot(dx,dz));}}
      // nicht durch den Block hindurch: erst vor die Front
      if(m.side&&A.form==='linie'&&!m.sturm&&dir*(m.z-front.linie)<.6){const voll=spalten.filter(s=>s.length),hw=(voll.length-1)*A.breit/2;if(Math.abs(m.x)>hw+.4&&m.x*(tx-m.x)<0&&Math.abs(tx-m.x)>2){dx=Math.sign(m.x)*(hw+2)-m.x;dz=front.linie+dir*1.8-m.z;d=Math.max(d,Math.hypot(dx,dz));}}
      // Um den Ring herum statt hindurch
      if(m.side&&A.form==='ring'&&!m.sturm&&d>1){const w=Math.atan2(m.z,m.x),wz=Math.atan2(tz,tx),dw=wi(wz-w);if(Math.abs(dw)>.55){const r=Math.max(Math.hypot(tx,tz),ringR+2.3),n=w+Math.sign(dw)*.5;dx=Math.cos(n)*r-m.x;dz=Math.sin(n)*r-m.z;d=Math.max(d,Math.hypot(dx,dz));}}
      const schlaegt=ANGRIFF.includes(m.tun)&&sim<m.frei;
      if(m.geht?d<.07:d>(m.side&&p&&p.typ==='zweit'?.11:m.side&&p&&p.typ==='hinten'?.16:.2))m.geht=!m.geht;
      let v=0;if(m.geht){v=Math.max(.55,Math.min(m.side?1.3:1.05,d*2.6));if(d>1.3)v=Math.min(m.side?2.5:1.6,d*1.6);if(d>.3&&(m.side?p&&p.typ!=='hinten':m.rang===0&&A.form==='linie'))v=Math.max(v,1.65);if(A.rom==='kroete'&&!m.side)v=Math.min(v,.8);}
      if(m.sturm)v=3.0*(.93+(m.id%7)*.02);
      if(!m.side&&A.rom==='kroete'){v=Math.min(.8,d*2);m.geht=d>.02;}
      // Richtung: Gegner, beim Laufen die Laufrichtung
      let so;if(m.side){const g=p&&p.d&&leben(p.d)?p.d:naechster(m,RO,30),um=m.sturm||(d>1.4&&p&&p.fl);so=um&&v>.3?Math.atan2(dx,dz):g?Math.atan2(g.x-m.x,g.z-m.z):m.ry;}
      else{const n=Math.atan2(m.nx,m.nz),g=A.rom==='kroete'?null:naechster(m,KE,2.5),lim=A.rom==='sarissa'?0:A.form==='ring'?1.1:A.rom==='wall'?.25:m.flanke?1.5:.45;so=g?n+Math.max(-lim,Math.min(lim,wi(Math.atan2(g.x-m.x,g.z-m.z)-n))):n;}
      if(!schlaegt||m.sturm){const dr=m.geht?4:2.5;m.ry+=Math.max(-dt*dr,Math.min(dt*dr,wi(so-m.ry)));}
      m.px=m.x;m.pz=m.z;
      if(m.geht&&d>1e-4&&!schlaegt){const sn=Math.sin(m.ry),cs=Math.cos(m.ry);let f=dx*sn+dz*cs,q=dx*cs-dz*sn;
        if(!(sim<m.achsBis)||Math.abs(m.achse?q:f)<.06){const neu=Math.abs(q)>Math.abs(f)?1:0;if(neu!==m.achse)m.achsBis=sim+.5;m.achse=neu;}
        if(m.achse){f=0;v=Math.min(v,1.1);}else{q=0;if(f<0)v=Math.min(v,1.25);}
        const l=Math.hypot(f,q);if(l>1e-4){const s=Math.min(v*dt,l)/l;m.x+=(f*sn+q*cs)*s;m.z+=(f*cs-q*sn)*s;}}
      m.v=v;
    }
    // Abstand halten: niemand steht im anderen; die Verteidiger geben weniger nach als die Angreifer
    for(let i=0;i<M.length;i++){const a=M[i];if(!leben(a))continue;for(let j=i+1;j<M.length;j++){const b=M[j];if(!leben(b))continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz,feind=a.side!==b.side,min=feind?1.08:!a.side&&A.rom!=='wall'&&A.form==='linie'&&A.breit>.8?.68:.54;
      if(d2<(min-.025)*(min-.025)&&d2>1e-6){const d=Math.sqrt(d2),k=(min-.025-d)/d*.2,s0=A.form==='keil'?[.1,1.9]:[.4,1.6],fest=m=>ANGRIFF.includes(m.tun)&&sim<m.frei?.35:1,wa=(feind?(!a.side&&a.flanke?.12:s0[a.side]):1)*fest(a),wb=(feind?(!b.side&&b.flanke?.12:s0[b.side]):1)*fest(b);a.x-=dx*k*wa;a.z-=dz*k*wa;b.x+=dx*k*wb;b.z+=dz*k*wb;}}}
    // Beine folgen dem WIRKLICH zurückgelegten Weg
    if(dt>0)for(const m of M){
      if(!leben(m)||m.px==null)continue;
      const sn=Math.sin(m.ry),cs=Math.cos(m.ry),ax=m.x-m.px,az=m.z-m.pz,a=Math.min(1,dt*25);m.vf=(m.vf||0)*(1-a)+(ax*sn+az*cs)/dt*a;m.vs=(m.vs||0)*(1-a)+(ax*cs-az*sn)/dt*a;
      const v=Math.hypot(m.vf,m.vs),geht=m.tun==='g_vor'||m.tun==='g_seit'||m.tun==='laufen'||m.tun==='sturm'||m.tun==='gehen_sarissa',schlaegt=ANGRIFF.includes(m.tun)&&sim<m.frei;
      if(A.rom==='kroete'&&!m.side){if(m.clip.n.startsWith('testudo'))gehe(m,m.tun,Math.max(.02,Math.min(1.2,v/1.12/m.sy)),sim);}
      else if(v>(geht?.1:.2)&&!schlaegt){
        let c,w,sp;if(v>1.5&&m.vf>v*.7){c=m.sturm&&m.id%2?'sturm':'laufen';sp=Math.min(1.25,v/GANG.laufen/m.sz);}
        else if(A.rom==='sarissa'&&!m.side){c='gehen_sarissa';sp=Math.sign(m.vf||1)*Math.max(.3,v/1.12/m.sz);}
        else{const seit=Math.abs(m.vs)>Math.abs(m.vf)*(m.tun==='g_seit'?.8:1.25);c=seit?'g_seit':'g_vor';w=seit?m.vs:m.vf;sp=Math.sign(w||1)*Math.max(.2,Math.min(1.8,Math.abs(w)/GANG[c]/(seit?m.sx:m.sz)));
          if(!m.kit.clip[c]){c='gehen';sp=Math.sign(m.vf||1)*Math.max(.2,v/GANG.gehen/m.sz);}}
        gehe(m,c,sp,sim);m.tun=c;m.frei=Math.max(m.frei,sim+.08);
      }else if(geht){const hinten=m.side&&m.platz&&m.platz.typ==='hinten'&&!locker,c=hinten?(m.id%2?'g_schieben':'draengen'):A.rom==='sarissa'&&!m.side?'sarissa_bereit':!m.side&&A.rom==='wall'&&m.rang===0?'testudo_vorn':'g_deckung';tu(m,m.kit.clip[c]?c:'kampf_bereit',c==='testudo_vorn'?.02:m.j,true);m.frei=sim+.15;}
      const c=m.clip,bild=(sim-m.t0)*m.sp*30;ZW.zeit+=dt;if(!c.loop&&bild>c.len+3){ZW.starr+=dt;if(ZW.wer)ZW.wer[c.n+'/'+m.tun+'/'+m.side]=(ZW.wer[c.n+'/'+m.tun+'/'+m.side]||0)+1;}if((m.tun==='g_vor'||m.tun==='g_seit')&&Math.abs(m.sp)<.35)ZW.schleich+=dt;
      if(v>.35&&!schlaegt&&!GANG[m.tun])ZW.gleit+=dt;
    }
    // Messung: Abstand erstes/zweites Glied, Zeit bis eine Lücke vorn gefüllt ist
    if(sim>A.auf+1.5){if(((sim*30)|0)%15===0){for(const m of KE){const p=m.platz;if(!leben(m)||!p||p.typ!=='zweit')continue;const v=halter['f'+p.key.slice(1)];if(v&&leben(v)){const d=Math.hypot(v.x-m.x,v.z-m.z);ZW.glied.push(d);if(d>1.4&&ZW.dbg)ZW.dbg.push([+sim.toFixed(1),p.key,+d.toFixed(1),+m.x.toFixed(1),+m.z.toFixed(1),+v.x.toFixed(1),+v.z.toFixed(1),m.tun]);}}
        if(A.form==='linie')for(const sp of spalten)if(sp.length>1)ZW.gliedRom.push(Math.hypot(sp[0].x-sp[1].x,sp[0].z-sp[1].z));}
      for(let i=luecken.length-1;i>=0;i--){const l=luecken[i];let ok=false;if(sim-l.t<.05)continue;if(l.side){const h=KE.find(k=>leben(k)&&k.platz&&k.platz.key===l.key);ok=!!h&&h.zx!=null&&Math.hypot(h.x-h.zx,h.z-h.zz)<.3;}else{const v=spalten[l.file][0];ok=!!v&&Math.hypot(v.x-v.tx,v.z-v.tz)<.3;}
        if(ok){(l.side?ZW.fuell:ZW.fuellRom).push(sim-l.t);luecken.splice(i,1);}else if(sim-l.t>4){ZW.offen++;luecken.splice(i,1);}}}
    // Aufgaben der Angreifer zählen (nach dem Ansturm)
    if(sim>A.auf)for(const m of KE){if(!leben(m))continue;const p=m.platz,g=naechster(m,RO,A.rom==='sarissa'?4.6:1.9);
      const zweit=p&&p.typ==='zweit',kaempft=!zweit&&(ANGRIFF.includes(m.tun)||ABWEHR.includes(m.tun))&&sim<m.frei||(p&&p.typ==='vorn'&&g),laeuft=m.v>.3&&m.geht;
      let draengt=false;if(!kaempft&&!laeuft&&(zweit||m.tun==='g_schieben'||m.tun==='draengen')){const fx=Math.sin(m.ry),fz=Math.cos(m.ry);draengt=M.some(o=>o!==m&&leben(o)&&(o.x-m.x)*fx+(o.z-m.z)*fz>.3&&Math.hypot(o.x-m.x,o.z-m.z)<1.0);}
      const k=kaempft?'kaempft':laeuft?'laeuft':draengt?'draengt':'wartet';ZW.kelt[k]+=dt;if(k==='wartet'){const r=naechster(m,RO,30);if(r&&R()<.02)ZW.abstand_wartende.push(Math.hypot(r.x-m.x,r.z-m.z));}}
  }
  tick(0);
  return{maenner:M,kits:[kr,kr2,kk].filter(Boolean),zaehl:ZW,dauer:A.dauer,sicht:A.sicht,rutschen:sek=>rutschMess(M,tick,()=>sim,sek),schritt(now){while(sim<now-1e-6)tick(Math.min(1/30,now-sim));},get sim(){return sim;}};
}
/* ================= B heute: nachgestellt wie im Kern (Raster, Nebeneinander) ================= */
async function heute(scene,K){
  const R=zufall(4711),bew=a=>'figuren/b2_'+a+'.json';
  const kr=await PM.kit(scene,'f2_A1_legion',bew('schwert'),40,0),kk=await PM.kit(scene,'f2_A6_keltisch',bew('lang'),40,0);
  const FL=10,AB=.92,M=[],spalten=[],FRONT=.68;
  const neuMann=(side,i,x,z,f,r)=>{const m=mann(side?kk:kr,{x,z,ry:side?Math.PI:0,look:(i*7+((i*i)%5))%4,ton:side?[2+(i%3),3]:[0,0],hell:[.85+R()*.3,.85+R()*.3]});
    Object.assign(m,{side,tx:x,tz:z,file:f,rank:r,frei:R()*1.2,j:.9+R()*.2});setze(m,'kampf_bereit',0,m.j,{phase:R()});M.push(m);return m;};
  for(let f=0;f<FL;f++){spalten.push([]);for(let r=0;r<4;r++)spalten[f].push(neuMann(0,f*4+r,(f-(FL-1)/2)*.92+(R()-.5)*.08,-FRONT-r*AB,f,r));}
  const KE=[];for(let i=0;i<40;i++){const f=i%10,r=(i/10)|0;KE.push(neuMann(1,i,(f-4.5)*.98+(R()-.5)*.14,FRONT+r*.95+(R()-.5)*.14,f,r));}
  const leben=m=>m.state!=='tot';let naechstTod=2.2,sim=0;
  const tu=(m,c,sp=1,neuStart=true)=>{const d=setze(m,c,sim,sp,{neu:neuStart});m.frei=sim+d;m.tun=c;return d;};
  function stirb(m){m.state='tot';setze(m,['sterben_hinten','sterben_vorn','sterben_knie','sterben_dreh'][(R()*4)|0],sim,.9+R()*.2,{neu:true});if(!m.side){const s=spalten[m.file];s.splice(s.indexOf(m),1);}m.tun='tot';}
  function gegnerVon(m){let b=null,bd=2.3;for(const g of M){if(g.side===m.side||!leben(g))continue;const d=Math.hypot(g.x-m.x,g.z-m.z);if(d<bd){bd=d;b=g;}}return b;}
  function schlag(m,c,g){const d=tu(m,c,m.j);if(g)g.reag={t:sim+d*.45-.12,c:R()<.5?'abwehr_schild':(g.side?'parade':'abwehr_schild')};}
  function tick(dt){
    sim+=dt;
    const voll=[];for(let f=0;f<FL;f++)if(spalten[f].length)voll.push(f);voll.forEach((f,i)=>{for(const m of spalten[f])m.spX=(i-(voll.length-1)/2)*.92;});
    if(sim>naechstTod){naechstTod=sim+1.7+R()*1.4;const f=voll[(R()*voll.length)|0],rom=R()<.33&&spalten[f].length>1,v=rom?spalten[f][0]:KE.filter(leben).sort((a,b)=>a.z-b.z)[(R()*5)|0];if(v)stirb(v);}
    for(const m of M){
      if(!leben(m))continue;
      if(m.reag&&sim>=m.reag.t){tu(m,m.reag.c,1);m.reag=null;}
      if(m.side){if(sim>=m.frei){const col=KE.filter(k=>leben(k)&&k.file===m.file).sort((a,b)=>a.z-b.z),r=col.indexOf(m);m.tz=FRONT+r*.95;const g=r===0&&gegnerVon(m);
          if(g&&R()<.55)schlag(m,['schlag_a','schlag_b','schlag_c','ueberkopf'][(R()*4)|0],g);else tu(m,r?'stehen_bereit':'kampf_bereit',m.j,false);}}
      else{const r=spalten[m.file].indexOf(m),g=gegnerVon(m);m.tx=m.spX;m.tz=-FRONT-r*AB;
        if(sim>=m.frei){if(r===0&&g&&R()<.55)schlag(m,['schlag_a','schlag_b','schlag_c','tiefstich','schild_stoss'][(R()*5)|0],g);else tu(m,r?'stehen_bereit':'kampf_bereit',m.j,false);}}
      const dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz),v=Math.min(1.25,d*2.6);m.px=m.x;m.pz=m.z;
      if(d>.03){m.x+=dx/d*v*dt;m.z+=dz/d*v*dt;}
      if(v>.45&&!ANGRIFF.includes(m.tun)&&m.tun!=='abwehr_schild'&&m.tun!=='parade'){const c=d>.5?'gehen':'vorgehen';if(m.tun!==c){setze(m,c,sim,Math.max(.7,Math.min(1.4,v)),{neu:false});m.tun=c;}m.frei=sim+.1;}
    }
    for(let i=0;i<M.length;i++){const a=M[i];if(!leben(a))continue;for(let j=i+1;j<M.length;j++){const b=M[j];if(!leben(b))continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz,min=a.side!==b.side?1.12:.56;
      if(d2<min*min&&d2>1e-6){const d=Math.sqrt(d2),k=(min-d)/d*.3;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k;}}}
  }
  tick(0);
  return{maenner:M,kits:[kr,kk],dauer:50,rutschen:sek=>rutschMess(M,tick,()=>sim,sek),schritt(now){while(sim<now-1e-6)tick(Math.min(1/30,now-sim));},get sim(){return sim;}};
}
/* Rutschen messen: waagerechtes Tempo des Standfußes, während der Mann geht (0 = klebt am Boden) */
function rutschMess(M,tick,zeit,sek){let s=0,n=0,k=0,sa=0,na=0;const vor=new Map();for(let i=0;i<sek*30;i++){tick(1/30);for(const m of M){if(m.state==='tot'){vor.delete(m);continue;}
      const f=PM.fuesse(m,zeit()),o=vor.get(m);vor.set(m,{f,x:m.x,z:m.z,c:m.clip});if(!o||o.c!==m.clip||Math.hypot(m.x-o.x,m.z-o.z)*30<.25)continue;
      const t=f[0][1]<f[1][1]?0:1,v=Math.hypot(f[t][0]-o.f[t][0],f[t][2]-o.f[t][2])*30;sa+=v;na++;
      if(f[t][1]<.12*m.sy&&o.f[t][1]<.12*m.sy){s+=v;n++;k+=Math.hypot(m.x-o.x,m.z-o.z)*30;}}}
  return{standfuss_m_s:+(s/(n||1)).toFixed(2),koerper_m_s:+(k/(n||1)).toFixed(2),proben:n,alle_bilder_m_s:+(sa/(na||1)).toFixed(2)};}
/* ================= C: Gesichter ================= */
async function reihe(scene,modus,K){
  const neu=modus==='neu',M=[],kits=[],R=zufall(99);
  const L=neu?[['probe_f2_legion','schwert','legion'],['probe_f2_kelt','lang','kelt'],['probe_f2_aufgebot','schwert','aufgebot']]:[['f2_A1_legion','schwert'],['f2_A6_keltisch','lang'],['f2_M1_heerbann','speer']];
  for(let g=0;g<3;g++){const[pk,art,typ]=L[g],k=await PM.kit(scene,pk,'figuren/b2_'+art+'.json',24);kits.push(k);
    for(let i=0;i<14;i++){const r=(i/7)|0,c=i%7,o={x:(g-1)*7.4+(c-3)*.86+r*.4,z:-r*1.15};
      const m=neu?mensch(k,typ,g*100+i+3,o):mann(k,Object.assign(o,{look:(i*3+r)%4,ton:g?[g===1?2+(i%3):8+(i%4),3]:[0,0],hell:[.9+R()*.2,.9+R()*.2]}));
      setze(m,i%3?'stehen':'stehen_b',0,.8+R()*.4,{phase:R()});M.push(m);}}
  return{maenner:M,kits,schritt(){}};
}
return{zwei,heute,masse,reihe};
})();
