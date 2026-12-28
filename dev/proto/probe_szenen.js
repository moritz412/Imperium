/* PROBE „Bewegung“: die drei Szenen, je alt (heutiges Verhalten, nachgestellt) und neu. Alles aus Saat und Zeit berechnet, also wiederholbar. */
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
/* ================= B: Gefüge 40 gegen 40 ================= */
const SCHLAG=['g_stich','g_hieb','g_schulter','ueberkopf','schlag_a','schlag_b','schlag_c','schild_stoss','abwehr_schild','parade','tiefstich'],V_VOR=.90,V_SEIT=.69;   // m/s der Schritt-Clips
/* Clip wechseln oder Tempo nachführen, ohne dass die Beine springen (Bildnummer bleibt erhalten) */
function gehe(m,name,sp,now){
  const c=m.kit.clip[name];if(m.clip===c&&Math.abs(sp-m.sp)<Math.abs(m.sp)*.08+.03&&Math.sign(sp)===Math.sign(m.sp))return;
  let bild=m.clip===c?(Math.max(now-m.t0,0)*m.sp*30):0;bild=((bild%c.len)+c.len)%c.len;
  if(m.clip!==c)PM.setze(m,name,now,sp);
  m.sp=sp;m.t0=now-(sp<0?bild-c.len:bild)/(sp*30);
}
async function trupp(scene,modus,K){
  const neu=modus==='neu',R=zufall(4711),bew=a=>(neu?'figuren/probe_b2_':'figuren/b2_')+a+'.json';
  const kr=await PM.kit(scene,neu?'probe_f2_legion':'f2_A1_legion',bew('schwert'),40,0),kk=await PM.kit(scene,neu?'probe_f2_kelt':'f2_A6_keltisch',bew('lang'),40,0);
  const FL=10,AB=.92,M=[],spalten=[],FRONT=.68;
  const neuMann=(side,i,x,z,f,r)=>{const kit=side?kk:kr,o={x,z,ry:side?Math.PI:0};
    const m=neu?mensch(kit,side?'kelt':'legion',i+(side?500:100),o):mann(kit,Object.assign(o,{look:(i*7+((i*i)%5))%4,ton:side?[2+(i%3),3]:[0,0],hell:[.85+R()*.3,.85+R()*.3]}));
    Object.assign(m,{side,tx:x,tz:z,file:f,rank:r,frei:R()*1.2,muede:R()*5,j:.9+R()*.2,dx:R()-.5,dz:R()-.5});setze(m,'kampf_bereit',0,m.j,{phase:R()});M.push(m);return m;};
  for(let f=0;f<FL;f++){spalten.push([]);for(let r=0;r<4;r++)spalten[f].push(neuMann(0,f*4+r,(f-(FL-1)/2)*.92+(R()-.5)*.08,-FRONT-r*AB,f,r));}
  const KE=[];for(let i=0;i<40;i++){const f=i%10,r=(i/10)|0;   // Kelten: neu als lockerer Haufen, alt als Raster wie heute
    const x=(f-4.5)*(neu?1.04:.98)+(neu?(R()-.5)*.9:(R()-.5)*.14),z=FRONT+r*(neu?1.02:.95)+(neu?(R()-.5)*.8+Math.abs(f-4.5)*.09:0);KE.push(neuMann(1,i,x,z,f,r));}
  const leben=m=>m.state!=='tot';
  let naechstTod=2.2,stoss=3.5,linie=0,sim=0;
  const tu=(m,c,sp=1,neuStart=true,phase)=>{const d=setze(m,c,sim,sp,{neu:neuStart,phase});m.frei=sim+d;m.tun=c;return d;};
  function stirb(m){m.state='tot';const w=(R()*4)|0;setze(m,neu?['g_fall_knie','g_fall_seite','g_fall_hinten','g_fall_schild'][w]:['sterben_hinten','sterben_vorn','sterben_knie','sterben_dreh'][w],sim,.9+R()*.2,{neu:true});
    if(!m.side){const s=spalten[m.file];s.splice(s.indexOf(m),1);}m.tun='tot';}
  function vorne(f){return spalten[f][0];}
  function gegnerVon(m){let b=null,bd=2.3;for(const g of M){if(g.side===m.side||!leben(g))continue;const d=Math.hypot(g.x-m.x,g.z-m.z);if(d<bd){bd=d;b=g;}}return b;}
  function schlag(m,c,g){const d=tu(m,c,m.j);if(g&&g.side!==m.side&&g.tun!=='g_stich')g.reag={t:sim+d*.45-.12,c:R()<.5?'abwehr_schild':(g.side?'parade':'abwehr_schild')};return d;}
  function denkRom(m){
    const s=spalten[m.file],r=s.indexOf(m);m.rank=r;
    const g=gegnerVon(m),x=m.spX,z=-FRONT-r*(neu?(r===1?.80:.86):AB)+linie;
    m.tx=x+(r>0?m.dx*.08:0);m.tz=z;
    if(sim<m.frei)return;
    if(neu){
      if(r===0){ if(g&&R()<.42)schlag(m,'g_stich',g);else if(g)tu(m,'g_deckung',m.j*(.8+R()*.4));else tu(m,'kampf_bereit'); }
      else if(r===1){ if(g===null&&vorneFeind(m.file)&&R()<.35)schlag(m,'g_schulter',vorneFeind(m.file));else tu(m,'g_deckung',.6+R()*.3,R()<.4); }
      else{ if(vorneFeind(m.file))tu(m,'g_schieben',.85+R()*.25,false);else tu(m,'kampf_bereit',1,false); }
    }else{ if(r===0&&g&&R()<.55)schlag(m,['schlag_a','schlag_b','schlag_c','tiefstich','schild_stoss'][(R()*5)|0],g);else tu(m,r?'stehen_bereit':'kampf_bereit',m.j,false); }
  }
  function vorneFeind(f){const v=vorne(f);return v?gegnerVon(v):null;}
  function denkKelt(m){
    if(sim<m.frei)return;
    if(!neu){const col=KE.filter(k=>leben(k)&&k.file===m.file).sort((a,b)=>a.z-b.z),r=col.indexOf(m);m.tz=FRONT+r*.95+linie;const g=r===0&&gegnerVon(m);
      if(g&&R()<.55)schlag(m,['schlag_a','schlag_b','schlag_c','ueberkopf'][(R()*4)|0],g);else tu(m,r?'stehen_bereit':'kampf_bereit',m.j,false);return;}
    // Haufen: wer Platz vor sich hat, drängt vor; vorn wird einzeln hineingesprungen, ausgeholt und wieder zurückgewichen
    let vor=0;for(const k of KE)if(k!==m&&leben(k)&&Math.abs(k.x-m.x)<.75&&k.z<m.z-.2)vor++;
    const g=gegnerVon(m);
    if(vor===0){
      if(m.zurueck){m.zurueck=false;m.tz=FRONT+.75+R()*.6+linie;m.tx=m.x+(R()-.5)*.8;tu(m,R()<.3?'bruell':'kampf_bereit',m.j,R()<.3);m.frei=sim+.6+R()*1.2;}
      else if(g){const c=R()<.55?'g_hieb':R()<.5?'ueberkopf':R()<.6?'g_stich':'schild_stoss';schlag(m,c,g);m.zurueck=R()<.6;}
      else{m.tz=FRONT-.05+linie;m.tx+=(R()-.5)*.3;tu(m,'kampf_bereit',m.j,false);m.frei=sim+.4;}
    }else{
      if(vor===1&&R()<.14)tu(m,'g_schulter',m.j);
      else if(R()<.16){tu(m,R()<.5?'bruell':'jubeln',m.j);m.frei=sim+1.2+R();}
      else{m.tz=Math.max(FRONT+.8*vor+linie,m.z-.35)+(R()-.5)*.25;m.tx=Math.max(-5.5,Math.min(5.5,m.x+(R()-.5)*.55));tu(m,R()<.45?'g_deckung':'kampf_bereit',m.j*(.8+R()*.4),false);m.frei=sim+.5+R()*1.1;}
    }
  }
  function tick(dt){
    sim+=dt;
    // Lücke schließen: leere Spalten fallen weg, die Nachbarn rücken zusammen
    const voll=[];for(let f=0;f<FL;f++)if(spalten[f].length)voll.push(f);voll.forEach((f,i)=>{for(const m of spalten[f])m.spX=(i-(voll.length-1)/2)*.92;});
    if(neu){   // Druckwelle: die hinteren stemmen sich hinein, die Linie schiebt und gibt wieder nach
      if(sim>stoss){stoss=sim+4.5+R()*2;}const u=stoss-sim;linie=u<1.6?.22*Math.sin(Math.PI*(1.6-u)/1.6):0;
      // Ablösung: wer lange vorn stand, dreht sich durch die Gasse nach hinten
      for(const f of voll){const s=spalten[f],v=s[0];v.muede+=dt;if(v.muede>9&&s.length>2&&!v.gasse&&sim>v.frei-.4){v.gasse=sim+1.3;v.muede=0;s.shift();s.push(v);v.frei=0;}}
    }
    if(sim>naechstTod){naechstTod=sim+1.5+R()*1.3;const f=voll[(R()*voll.length)|0];
      const rom=R()<.33&&spalten[f].length>1,v=rom?spalten[f][0]:KE.filter(leben).sort((a,b)=>a.z-b.z)[(R()*5)|0];if(v)stirb(v);}
    for(const m of M){
      if(!leben(m))continue;
      if(m.reag&&sim>=m.reag.t){if(m.tun!=='g_stich'&&m.tun!=='g_hieb')tu(m,m.reag.c,1);m.reag=null;}
      let tx,tz;
      if(m.gasse){const s=spalten[m.file],i=s.indexOf(m),hz=-FRONT-i*AB;tx=m.spX+(m.gasse>sim?.46:0);tz=hz;if(Math.abs(m.z-hz)<.15&&sim>m.gasse)m.gasse=0;m.tx=tx;m.tz=tz;}
      else if(m.side)denkKelt(m);else denkRom(m);
      let dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz),v=Math.min(1.25,d*2.6);
      m.px=m.x;m.pz=m.z;
      if(d>.03&&!(neu&&SCHLAG.includes(m.tun)&&sim<m.frei)){m.x+=dx/d*v*dt;m.z+=dz/d*v*dt;}   // wer gerade schlägt, steht
      if(!neu&&v>.45&&!['g_stich','g_hieb','g_schulter','ueberkopf','schlag_a','schlag_b','schlag_c','schild_stoss','abwehr_schild','parade','tiefstich'].includes(m.tun)){
        const c=neu?(m.gasse?'gehen':'nachsetzen'):(d>.5?'gehen':'vorgehen');if(m.tun!==c){setze(m,c,sim,Math.max(.7,Math.min(1.4,v)),{neu:false});m.tun=c;}m.frei=sim+.1;}
    }
    // Abstand halten: niemand steht im anderen
    for(let i=0;i<M.length;i++){const a=M[i];if(!leben(a))continue;for(let j=i+1;j<M.length;j++){const b=M[j];if(!leben(b))continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz,min=a.side!==b.side?1.12:.56;
      if(d2<min*min&&d2>1e-6){const d=Math.sqrt(d2),k=(min-d)/d*(neu?.12:.3);a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k;}}}
    // Beine folgen dem WIRKLICH zurückgelegten Weg (mit Abstandschieben): vor/zurück oder seitlich, Tempo = v/v0
    if(neu&&dt>0)for(const m of M){
      if(!leben(m)||m.px==null)continue;
      const s=m.side?-1:1,a=Math.min(1,dt*8);m.vf=(m.vf||0)*(1-a)+(m.z-m.pz)*s/dt*a;m.vs=(m.vs||0)*(1-a)+(m.x-m.px)*s/dt*a;
      const v=Math.hypot(m.vf,m.vs),geht=m.tun==='g_vor'||m.tun==='g_seit';
      if(v>(geht?.07:.16)&&!(SCHLAG.includes(m.tun)&&sim<m.frei)){
        const seit=Math.abs(m.vs)>Math.abs(m.vf)*(m.tun==='g_seit'?.8:1.25),c=seit?'g_seit':'g_vor',w=seit?m.vs:m.vf,v0=seit?V_SEIT:V_VOR;
        gehe(m,c,Math.sign(w||1)*Math.max(.12,Math.min(1.7,v/v0/m.sy)),sim);m.tun=c;m.frei=Math.max(m.frei,sim+.08);
      }else if(geht){tu(m,'g_deckung',m.j,true);m.frei=sim+.25;}
    }
  }
  tick(0);
  /* Rutschen messen: waagerechtes Tempo des Standfußes, während der Mann geht (0 = klebt am Boden) */
  function rutschen(sek){let s=0,n=0,k=0;const vor=new Map();for(let i=0;i<sek*30;i++){tick(1/30);for(const m of M){if(!leben(m)){vor.delete(m);continue;}
        const f=PM.fuesse(m,sim),o=vor.get(m);vor.set(m,{f,x:m.x,z:m.z,c:m.clip});if(!o||Math.hypot(m.x-o.x,m.z-o.z)*30<.25)continue;
        const t=f[0][1]<f[1][1]?0:1,v=Math.hypot(f[t][0]-o.f[t][0],f[t][2]-o.f[t][2])*30;s+=v;n++;k+=Math.hypot(m.x-o.x,m.z-o.z)*30;}}
    return{standfuss_m_s:+(s/n).toFixed(2),koerper_m_s:+(k/n).toFixed(2),proben:n};}
  return{maenner:M,kits:[kr,kk],rutschen,schritt(now){while(sim<now-1e-6)tick(Math.min(1/30,now-sim));},get sim(){return sim;}};
}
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
return{zwei,trupp,reihe};
})();
