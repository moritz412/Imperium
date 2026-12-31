function lmList(i,st,e){const d=PROV_DEF[i],P=S&&S.prov?S.prov[i]:null,c=(P&&P.cul)||cultOfProv(i);let rel=P&&P.rel;if(st!=='ame'&&c==='indigen')rel='christ';if(!rel)try{rel=relFor(i,c,e);}catch(er){rel=null;}
  const isl=rel==='islam',chr=['christ','ortho','evang','tewahedo'].includes(rel);let L=((LMK[st]||LMK.med)[e]||[]).slice();
  if(S&&S.year<-70)L=L.map(x=>x==='amphi'?'temple':x);   // steinerne Amphitheater erst ab etwa 70 v. Chr. (Pompeji), davor kein Kolosseum vor Rom
  if(c==='aegyptisch')L=e===0?['egy','epyr','egy']:e===1?(chr?['basilica','egy','temple_s']:['egy','temple','egy']):L;
  else if(c==='griechisch')L=e===0?['temple','theater','temple_s']:e===1?['basilica','theater','temple_s']:L;
  else if(c==='punisch')L=e===0?['temple','temple_s','temple_s']:e===1?(chr?['basilica','temple_s','temple']:['temple_s','temple','temple_s']):L;
  else if(c==='semitisch'&&e<=1)L=d.reg==='mesopotamien'?(e===0?['ziggurat','temple_s','ziggurat']:chr?['basilica','ziggurat','temple_s']:['ziggurat','temple_s','ziggurat']):(e===0?['temple_s','temple','temple_s']:chr?['basilica','temple_s','temple']:['temple_s','temple','temple_s']);
  else if((c==='arabisch'||c==='berber')&&e<=1)L=['temple_s','temple_s','temple_s'];
  else if(c==='kaukasisch'&&e===1&&chr)L=['basilica','fire','temple_s'];
  else if((c==='kaukasisch'||c==='persisch')&&e===0)L=['apadana','temple_s','apadana'];
  if(st==='bar'&&e===1&&!['nordisch','germanisch','britisch'].includes(c))L=L.map(k=>k==='stave'?(chr?'basilica':'hall_s'):k);
  if(st==='stp'&&e<=1)L=['khan','kurgan','khan'];
  if(st==='afr'){const zr=d.reg==='simbabwe'||d.reg==='seen'||d.reg==='madagaskar';if(zr)L=['chief','kraal','chief'];else if(e>=2)L=L.map(k=>k==='chief'?'kraal':k);if(d.reg==='simbabwe'&&e>=1)L.unshift('zimb');}
  if(st==='ame'){const r=d.reg,g=r==='mittelamerika'||r==='neuspanien'?'meso':d.lat>24||r==='westen'?'nord':['karibik','brasilien','la_plata','chile_r','neugranada'].includes(r)?'wald':'anden';
    L=g==='meso'?['pyramid','pyramid','pyramid']:g==='anden'?['inca','inca','inca']:g==='nord'?['mound','kraal','mound']:['kraal','chief','kraal'];
    if(chr&&e>=3)L=['cath_rom','baroque','dome','church_nor'].concat(L);}
  // Glaube: Moscheen nur in islamischen Provinzen, Kirchen nicht in islamischen
  if(e>=2){if(!isl){const alt=chr?(st==='nor'||st==='bar'?['cath_goth','church_nor','cath_rom']:['basilica','cath_rom','dome','citadel']):rel==='zoro'?['fire','apadana','citadel']:st==='stp'?['khan','kurgan']:st==='afr'?['kraal']:['citadel','temple_s'];
      L=L.flatMap(k=>LM_MOS.has(k)?alt:[k]);}
    else{const alt=st==='afr'?(['sahel_w','sahel_o','sahara','maur'].includes(d.reg)?['mudmosque']:['kilwa']):st==='ind'?['mughal','mosque']:['mosque_b','mosque'];L=L.flatMap(k=>LM_CHR.has(k)||k==='hindu'&&e>=3?alt:[k]);if(!L.some(k=>LM_MOS.has(k)||k==='mughal'||k==='kilwa'))L.unshift(...alt);}}
  if(st==='afr'&&isl&&!['sahel_w','sahel_o','sahara','maur','nubien'].includes(d.reg))L=L.map(k=>k==='mudmosque'?'kilwa':k);
  if(L.includes('zimb'))L=['zimb'].concat(L.filter(k=>k!=='zimb'));
  return L;}
function kitHouses(K,st,e,i){if(false&&i!=null){const pre=pcPre(i,st,e);if(pre&&PCC_SET.has(pre)){mdlNeed(pcPart(pre,'k'));const L=['h_pc_'+pre+'_0','h_pc_'+pre+'_1','h_pc_'+pre+'_2'].filter(k=>K[k]);if(L.length)return L;}}
  if(st==='cn'||st==='jp'||st==='sea')st='ind';let L=Object.keys(K).filter(k=>k.startsWith(`h_${st}_`));
  if(st==='stp'&&e>=2)L=L.concat(Object.keys(K).filter(k=>k.startsWith('h_ost_')).slice(0,6));
  if(!L.length)L=Object.keys(K).filter(k=>k.startsWith('h_med_'));return L;}
function cityLayout(i,K,e,tier){
  const c=CAP[i],d=PROV_DEF[i],P=S?S.prov[i]:null,st=cityStyle(i,e),own=P?P.owner:d.owner;let seed=(i*7919+e*104729+13)>>>0;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const R=CITY_R[tier],rot0=rnd()*Math.PI*2,out=[],occ=[],land=(x,z)=>isLandTex(x,z);
  // v181 Optik: Hanglage – früher Minimum der Stichproben (Bergseite steckte bis 3× Hausehöhe im Boden); jetzt Mittel leicht talwärts, steile Plätze werden übersprungen
  let ySp=0;const yAt=(x,z,r)=>{let m=heightAt(x,z),mn=m,mx=m,sm=m,nn=1;if(r>0.01)for(let k=0;k<8;k++){const a=k*0.785,h=heightAt(x+Math.cos(a)*r*0.8,z+Math.sin(a)*r*0.8);mn=Math.min(mn,h);mx=Math.max(mx,h);sm+=h;nn++;}ySp=mx-mn;return Math.max(sm/nn-0.2*ySp,0.0)-0.003;};
  const tintH=()=>{const f=0.9+rnd()*0.16;return[f*(0.98+rnd()*0.04),f,f*(0.97+rnd()*0.05)];};
  const DIOK_=!!dioPre(i,st,e);
  const add=(k,x,z,ry,o={})=>{const g=K[k];if(!g||DIOK_&&/^field/.test(k))return null;const s=(o.s||1)*(DIOK_?/^(farm|hay)/.test(k)?0.26:/^tr_/.test(k)?0.55:/^L_/.test(k)?0.42:1:1),sx=o.sx||1,r=g.userData.r*s*Math.max(1,sx*0.9);
    if(!o.force&&!land(x,z))return null;const yy=o.y!=null?o.y:yAt(x,z,r);if(o.y==null&&!o.force&&/^(h_|farm|hay|tr_)/.test(k)){if(g.userData.hh==null){if(!g.boundingBox)g.computeBoundingBox();g.userData.hh=g.boundingBox.max.y-g.boundingBox.min.y;}if(ySp>Math.max(0.6*g.userData.hh*s,0.01))return null;}const I={k,x,y:yy,z,ry,s,sx,col:o.col||[1,1,1],lv:o.lv||0};out.push(I);
    if(o.occ!==false)occ.push([x,z,r*(o.pad||0.85)]);
    if(K[k+'_F']){const fc=o.fcol||FAC_RGB(own),mu=k.startsWith('h_')||k.startsWith('farm')?0.86:0;out.push({...I,k:k+'_F',col:mu?[fc[0]*(1-mu)+0.62*mu,fc[1]*(1-mu)+0.56*mu,fc[2]*(1-mu)+0.46*mu]:fc,fac:1});}return I;};
  const free=(x,z,r)=>{for(const[a,b,rr]of occ)if((x-a)*(x-a)+(z-b)*(z-b)<(r+rr)*(r+rr))return false;return true;};
  const walls=tier>=3||(P&&P.b&&P.b.walls>0&&tier>=2);
  dioReady(i,st,e);const DIOK=!!dioPre(i,st,e);if(DIOK)// Platz fürs Diorama schon freihalten, solange es lädt: keine alte Stadt aufbauen, die gleich wieder verschwindet
  occ.push([c.x,c.z,R*DIO_SC*1.05]);
  // Grundriss: römisch rechteckig, am Fluss länglich, sonst gewachsen mit Ausbuchtungen
  const fe=feat(i),gridC=(st==='med'&&e===0)||(st==='nor'&&e>=4)||(st==='med'&&e>=3),shp=gridC?'rect':fe.river?'oval':'lobe',ph1=rnd()*6.28,ph2=rnd()*6.28,asp=1.2+rnd()*0.35;
  const shf=a=>{const u=a-rot0,cu=Math.cos(u),su=Math.sin(u);if(shp==='rect'){const A=asp,Bq=1/asp;return 1/Math.pow(Math.pow(Math.abs(cu)/A,4)+Math.pow(Math.abs(su)/Bq,4),0.25)*0.92;}
    if(shp==='oval'){const A=asp*1.1,Bq=1/(asp*1.1);return 1/Math.sqrt(cu*cu/(A*A)+su*su/(Bq*Bq));}
    return 1+0.13*Math.sin(3*a+ph1)+0.08*Math.sin(5*a+ph2);};
  const nG=tier>=4?4:3,gates=[];for(let k=0;k<nG;k++)gates.push(rot0+k*Math.PI*2/nG+(rnd()-0.5)*0.4);
  const dirt=['bar','afr','stp','ame','hab','sea'].includes(st)||e===0&&st!=='med';
  const roadDist=(x,z)=>{let m=9;const dx=x-c.x,dz=z-c.z;for(const a of gates){const ux=Math.cos(a),uz=Math.sin(a),t=dx*ux+dz*uz;if(t<0)continue;m=Math.min(m,Math.abs(-dx*uz+dz*ux));}return m;};
  // Straßen zu den Toren und darüber hinaus
  if(!DIOK)for(const a of gates){const ux=Math.cos(a),uz=Math.sin(a);for(let t=DIOK?R*DIO_SC:0.06;t<R*1.75;t+=0.1){const x=c.x+ux*(t+0.05),z=c.z+uz*(t+0.05);
    add(t>R||dirt?'road_d':'road',x,z,-a,{occ:false,lv:1,col:t>R?[0.95,0.95,0.95]:[1,1,1]});}}
  // Mauerring
  const PCW=null;// Moritz 19.10.: alte Mauern, Kulturbausatz nur als Wahrzeichen
  if(walls&&!DIOK&&!(st==='stp'&&K['L_pcc_steppe_ring'])){const wk=PCW?PCW:(e>=4&&!['ost','ind','afr','stp','ame'].includes(st))||(e===3&&tier>=4&&['med','nor'].includes(st))?'bas':['bar','ame'].includes(st)||(st==='afr'&&e<2)?'pal':['ost','afr','stp'].includes(st)||(st==='hab'&&e<3)?'mud':'st';
    const tk=wk==='st'&&K['w_st_trd']&&(st==='nor'||st==='med'&&e===3)?'w_st_trd':`w_${wk}_tsq`,wcol=st==='ind'?[1.08,0.8,0.7]:[1,1,1];
    const WS=1.3,Rw=R*1.04,ex=0.06*(rnd()-0.5),rx=Rw*(1+ex),rz=Rw*(1-ex),n=wk==='bas'?(tier>=4?6:5):Math.max(7,Math.round(2*Math.PI*Rw*(shp==='lobe'?1.1:1.25)/(0.12*WS)));
    // Ring folgt der Küste: liegt ein Punkt im Wasser, rückt er nach innen, so bleibt die Mauer geschlossen
    const pt=a=>{const ca=Math.cos(a)*rx*shf(a),sa=Math.sin(a)*rz*shf(a);for(let q=1;q>0.45;q-=0.06){const x=c.x+ca*q,z=c.z+sa*q;if(land(x,z))return[x,z];}return[c.x+ca*0.45,c.z+sa*0.45];};const used=new Set();
    for(let k=0;k<n;k++){const a0=rot0+k/n*Math.PI*2,a1=rot0+(k+1)/n*Math.PI*2,[x0,z0]=pt(a0),[x1,z1]=pt(a1),mx=(x0+x1)/2,mz=(z0+z1)/2,L=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(mx-c.x,mz-c.z),
        ry=Math.atan2(x1-x0,z1-z0)-Math.PI/2;
      // Lokale x-Achse entlang der Sehne, +z nach außen: so schließen die Stücke lückenlos aneinander an
      let out_=Math.atan2(-(z1-z0),x1-x0);if(Math.sin(out_)*(mx-c.x)+Math.cos(out_)*(mz-c.z)<0)out_+=Math.PI;
      let gate=false;for(const g of gates){let da=Math.atan2(Math.sin((a0+a1)/2-g),Math.cos((a0+a1)/2-g));if(Math.abs(da)<Math.PI/n&&!used.has(g)){gate=true;used.add(g);}}
      add(tk,x0,z0,Math.atan2(x0-c.x,z0-c.z),{lv:0,col:wcol,pad:0.6,s:WS,force:true});
      const tw=(wk==='bas'?0.08:0.035)*WS,segL=Math.max(0.02,L-tw);
      if(gate)add(`w_${wk}_gate`,mx,mz,out_,{lv:0,col:wcol,sx:wk==='bas'?segL/(0.1*WS):1,pad:0.5,s:WS,force:true});
      if(!gate||wk!=='bas'){const sl=gate?(segL-0.1*WS)/2:segL;if(sl>0.015){
        if(gate){for(const s of[-1,1]){const f=0.5+s*(0.1*WS+sl)/(2*L);add(`w_${wk}_seg`,x0+(x1-x0)*f,z0+(z1-z0)*f,out_,{lv:0,sx:sl/(0.1*WS),col:wcol,pad:0.4,s:WS,force:true});}}
        else add(`w_${wk}_seg`,mx,mz,out_,{lv:0,sx:sl/(0.1*WS),col:wcol,pad:0.4,s:WS,force:true});}}}}
  // Wahrzeichen
  let L0=lmList(i,st,e);{const pre=pcPre(i,st,e);if(pre&&PCC_SET.has(pre)){mdlNeed(pcPart(pre,'t'));let rl=null;try{rl=(P&&P.rel)||relFor(i,cultOfProv(i),e);}catch(er){}const isl=rl==='islam',chr=['christ','ortho','evang','tewahedo','kath','prot'].includes(rl),fit=pre==='orient'||pre==='afrika'?isl:pre==='indien'||pre==='suedost'?!isl:pre==='eu_ant'?!chr&&!isl:pre==='eu_ma'||pre==='eu_nz'||pre==='nord'?chr:true;
    if(fit&&K['L_pcc_'+pre])L0=['pcc_'+pre];if(pre==='steppe'&&K['L_pcc_steppe_ring']&&tier>=3)L0=L0.concat(['pcc_steppe_ring']);}}
  const lm=[...new Set(L0.filter(k=>K['L_'+k]))];if(lm.length<3)for(const k of L0)if(K['L_'+k]&&lm.length<3)lm.push(k);{const SPX={zimbabwe:'zimb',mapungubwe:'zimb',butua:'zimb',mutapa:'zimb',kilwa:'kilwa',mombasa:'kilwa',sansibar:'kilwa',lamu:'kilwa',malindi:'kilwa',mogadischu:'kilwa',mosambik:'kilwa',sofala:'kilwa'}[d.id];if(SPX&&K['L_'+SPX]&&!lm.includes(SPX))lm.unshift(SPX);}
  const picks=tier>=4?lm.slice(0,3):tier===3?lm.slice(0,2):tier===2?lm.slice(-1):[];
  picks.forEach((k,j)=>{const g=K['L_'+k];if(!g||DIOK_&&STADT_ART.has(dioPre(i,st,e)))return;const r=g.userData.r;let x=c.x,z=c.z,ok=false;
    for(let t=0;t<40&&!ok;t++){const rr=j===0&&t<4?R*0.12*t:R*(0.3+rnd()*0.45),a=rnd()*Math.PI*2;x=c.x+Math.cos(a)*rr;z=c.z+Math.sin(a)*rr;ok=free(x,z,r*0.8)&&roadDist(x,z)>r*0.55&&land(x,z);}
    if(ok)add('L_'+k,x,z,rot0+Math.round(rnd()*3)*Math.PI/2,{lv:0,pad:0.8});});
  // Platz mit Markt
  if(!DIOK&&tier>=2&&['med','nor','ost','ind'].includes(st)){const a=gates[0]+0.5,x=c.x+Math.cos(a)*R*0.25,z=c.z+Math.sin(a)*R*0.25;if(free(x,z,0.05)){add('plaza',x,z,rot0,{lv:1,pad:1});if(tier>=4)add('stalls',x+0.025,z+0.01,rot0,{lv:2,occ:false});}}
  // Häuser
  const HS0=kitHouses(K,st,e,i),tall=HS0.filter(k=>K[k].userData.h>0.095),HS=HS0.filter(k=>!tall.includes(k)),big=HS.filter(k=>K[k].userData.w*K[k].userData.d>0.0035),small=HS.filter(k=>!big.includes(k));
  const grid=(st==='med'&&e===0)||(st==='nor'&&e>=4)||(st==='med'&&e>=3),organic=['bar','afr','stp','ame','sea'].includes(st);
  const pcH=HS0.some(k=>k.startsWith('h_pc_')),N=DIOK?0:Math.round([0,20,62,140,250][tier]*(organic?0.75:1)*(pcH?0.3:1));let placed=0;
  for(let t=0;t<N*3&&placed<N;t++){const k0=tall.length&&rnd()<0.05?tall[Math.floor(rnd()*tall.length)]:rnd()<0.4&&big.length?big[Math.floor(rnd()*big.length)]:small.length?small[Math.floor(rnd()*small.length)]:HS[Math.floor(rnd()*HS.length)];let x=0,z=0,rr=0,k=k0,ok=false;
    for(let tt=0;tt<10&&!ok;tt++){const u=rnd(),a=rnd()*Math.PI*2;rr=R*Math.sqrt(u)*(walls?0.95:1.05)*shf(a);if(big.includes(k0)&&rr>R*0.7)rr*=0.7;x=c.x+Math.cos(a)*rr;z=c.z+Math.sin(a)*rr;const r=K[k].userData.r*0.8;ok=free(x,z,r)&&roadDist(x,z)>=r*0.6+0.01&&land(x,z);}
    if(!ok)continue;
    const face=Math.atan2(c.x-x,c.z-z),ry=grid?rot0+Math.round((face-rot0)/(Math.PI/2))*Math.PI/2:organic?face+(rnd()-0.5)*1.2:face+(rnd()-0.5)*0.35;
    add(k,x,z,ry,{lv:placed<Math.min(40,N*0.24)&&tier>=2?0:placed<N*0.5?1:2,col:tintH(),pad:0.72});placed++;}
  // Bäume in Gärten
  const tr=st==='ost'||st==='ind'||st==='afr'?'tr_palm':st==='med'?'tr_cyp':st==='stp'?null:st==='nor'&&d.lat>55?'tr_pine':null;
  if(tr)for(let k=0;k<tier*2;k++){const rr=R*(0.4+rnd()*0.65),a=rnd()*6.28,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;if(free(x,z,0.02))add(tr,x,z,rnd()*6.28,{lv:2,col:tr==='tr_palm'?tintH():tintH().map((v,n)=>v*[0.6,0.68,0.66][n]),pad:0.5});}// gedeckter, passend zum neuen Waldgrün
  // Vorstadt: Höfe, Felder, Heu (Plätze der Gebäude-Requisiten freihalten)
  for(const a of PROP_ANG)for(const r of[0.66,0.82])occ.push([c.x+Math.cos(a)*r,c.z+Math.sin(a)*r,0.05]);
  if(tier>=2&&st!=='stp'){const farmK=st==='nor'||st==='bar'?'farm_nor':st==='med'?'farm_med':'farm_ost';
    for(let k=0;k<tier*4;k++){const a=rnd()*6.28,rr=R*(1.12+rnd()*0.55)*shf(a),x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;const kk=k%3===0?farmK:k%3===1?(['field_w','field_g','field_p'][Math.floor(rnd()*3)]):'hay';
      if(free(x,z,0.04)&&roadDist(x,z)>0.03)add(kk,x,z,rot0+Math.round(rnd()*3)*Math.PI/2+(rnd()-0.5)*0.2,{lv:2,col:kk.startsWith('field')?tintH():[1,1,1],pad:0.9});}
    if(st==='hab'&&e>=1&&K.L_debre&&rnd()<0.75){for(let t=0;t<12;t++){const a=rnd()*6.28,rr=R*(1.7+rnd()*0.5),x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;if(free(x,z,0.08)&&land(x,z)){add('L_debre',x,z,rnd()*6.28,{lv:0,pad:0.9});break;}}}
    if(e>=2&&(st==='nor'||st==='med')&&rnd()<0.7){const a=rnd()*6.28,x=c.x+Math.cos(a)*R*1.5,z=c.z+Math.sin(a)*R*1.5;if(free(x,z,0.03))add('windmill',x,z,rnd()*6.28,{lv:1});}}
  // Weltwunder als Großbauten vor den Mauern
  if(S&&S.wonders){const WK={akademie:['temple','forum','dome'],amphitheater:['amphi'],basilika:['basilica','cath_rom'],bibliothek:['temple','apadana','dome'],kathedrale:['cath_goth','cath_rom'],universitas:['cath_rom','rathaus','dome'],
      palast:['palace','dome'],arsenal:['keep','citadel'],triumph:['arch'],boerse:['rathaus','palace']};let wi=0;
    for(const id in S.wonders){if(S.wonders[id].pi!==i)continue;const WB=WONDER_BY[id]||{},wm=WB.mdl||'w_'+id;if(!WB.cu||WB.mdl)mdlNeed(wm);const L=['pc_'+wm].concat(WK[id]||WB.al||[]).concat(lm,['temple','dome','cath_goth','keep','palace','mosque_b','hindu','hall']).map(k=>'L_'+k).filter(k=>K[k]);if(!L.length)continue;
      const k=L[0],r=K[k].userData.r*1.2;let ok=false,x=0,z=0;for(let t=0;t<48&&!ok;t++){const a=gates[wi%gates.length]+0.5+rnd()*0.8+(t>15?t*0.41:0),rr=(walls?R*1.08:R*0.6)+r*(1+t*0.025);x=c.x+Math.cos(a)*rr;z=c.z+Math.sin(a)*rr;ok=free(x,z,r*0.8)&&land(x,z);}
      if(ok){add(k,x,z,Math.atan2(c.x-x,c.z-z),{lv:0,s:k.startsWith('L_pc_')?1:1.2,pad:0.85});wi++;}}}
  // Wahrzeichen an ihrem historischen Ort (Moritz' Modelle), vor den Mauern
  {const LL=pcLmkFor(i);let li=0;for(const id of LL){if(!mdlNeed(id))continue;const k='L_pc_'+id;if(!K[k])continue;const r=K[k].userData.r;let ok=false,x=0,z=0;
      for(let t=0;t<64&&!ok;t++){const a=(gates.length?gates[(li+1)%gates.length]:0)+0.9+rnd()*0.6+t*0.61,rr=(walls?R*1.05:R*0.7)+r+t*0.008;x=c.x+Math.cos(a)*rr;z=c.z+Math.sin(a)*rr;ok=free(x,z,r*0.85)&&land(x,z);}
      if(ok){add(k,x,z,Math.atan2(c.x-x,c.z-z),{lv:0,pad:0.9});li++;}}}
  // Fahnen in Reichsfarbe
  const fl=tier>=3?2:1;for(let k=0;k<fl;k++){const a=gates[k%gates.length]+0.15,rr0=walls?R*1.0:R*0.3,rr=[1,.8,.6,.4,.2].map(q=>rr0*q).find(q=>trocken(c.x+Math.cos(a)*q,c.z+Math.sin(a)*q,.4))||rr0*.2,x=c.x+Math.cos(a)*rr,z=c.z+Math.sin(a)*rr;add('flag',x,z,-a+Math.PI/2,{lv:0,occ:false,s:tier>=3?1.2:1,force:true});}
  // Matrizen vorberechnen
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),Sc=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
  for(const I of out){Q.setFromAxisAngle(Y,I.ry);M.compose(V.set(I.x,I.y,I.z),Q,Sc.set(I.s*I.sx,I.s,I.s));I.m=M.toArray(new Float32Array(16));}
  return out;}
const FAC_RGBC={};function FAC_RGB(f){if(!FAC_RGBC[f]){const c=new THREE.Color(FACTIONS[f]?FACTIONS[f].color:'#888');FAC_RGBC[f]=[c.r,c.g,c.b];}return FAC_RGBC[f];}
const KPOOL=new Map();let kitSig='';
const KITSH=SCHATTEN.inst(.3,0,'0.009');
function kitLevel(){return CAM.d<6.5?2:CAM.d<17?1:0;}
const KFR=new THREE.Frustum(),KFM=new THREE.Matrix4(),KSPH=new THREE.Sphere();
let kitE=-1;
function purgeEpochGeo(e){if(typeof SBODEN!=='undefined')for(const t of SBODEN.values())t.tex.dispose();   // Stadtböden: Grafikspeicher frei, lädt bei Bedarf neu
  for(const k in KIT)if(+k!==e)for(const g of Object.values(KIT[k]))g.dispose();
  if(KNAPPG)for(const k in KIT)if(+k!==e){delete KIT[k];KIT_LOADING[k]=false;}   // Tablet und Telefon: auch den Arbeitsspeicher freigeben, der Baukasten lädt bei Bedarf neu
  if(typeof ARMY!=='undefined'){for(const k in ARMY)if(+k!==e)for(const g of Object.values(ARMY[k]))g.dispose();for(const k in AGEO)if((k[0]==='X'?+k[1]:+k[0])!==e){AGEO[k].b.dispose();AGEO[k].f.dispose();delete AGEO[k];}for(const k in HMAP)if(+k.split('|')[2]!==e){HMAP[k].b.dispose();HMAP[k].f.dispose();delete HMAP[k];}for(const k in ARMYH)if(+k!==e){for(const g of Object.values(ARMYH[k]))g.dispose();delete ARMYH[k];}}}
// Herdrauch: kleine Rauchfahnen über Häusern, nur bei naher Sicht. Ein Draw-Call, die Bewegung rechnet der Shader.
const SMOKE=(()=>{const N=360,geo=new THREE.InstancedBufferGeometry();const base=new THREE.PlaneGeometry(1,1);geo.index=base.index;geo.setAttribute('position',base.attributes.position);geo.setAttribute('uv',base.attributes.uv);
  const off=new Float32Array(N*4);geo.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,4));geo.instanceCount=0;
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uS:{value:1}},
    vertexShader:`attribute vec4 aOff;uniform float uT;uniform float uS;varying float vA;varying vec2 vUv;void main(){float ph=fract(uT*0.11+aOff.w);vec3 p=aOff.xyz+vec3(sin(uT*0.7+aOff.w*30.0)*0.015*ph+ph*0.04,ph*0.22,ph*0.015);
      vec4 mv=modelViewMatrix*vec4(p,1.0);float s=(0.02+ph*0.05)*uS;mv.xy+=position.xy*s;vA=smoothstep(0.0,0.12,ph)*(1.0-ph)*0.8;vUv=uv;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying float vA;varying vec2 vUv;void main(){float d=length(vUv-0.5)*2.0;float a=vA*smoothstep(1.0,0.2,d);if(a<0.01)discard;gl_FragColor=vec4(0.78,0.76,0.72,a);}`});
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=5;scene.add(m);
  return{m,geo,off,N,set(L){let n=0;for(const p of L){if(n>=N)break;for(let k=0;k<2&&n<N;k++){off[n*4]=p[0];off[n*4+1]=p[1];off[n*4+2]=p[2];off[n*4+3]=(p[3]+k*0.5)%1;n++;}}geo.instanceCount=n;geo.attributes.aOff.needsUpdate=true;m.visible=n>0;}};})();
let SAILS=null;const mkSails=()=>(()=>{const N=120;
  const P2=[];for(let k=0;k<4;k++){const a=k*Math.PI/2;P2.push({geo:PG.box,m:new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(0.034,0,0)).multiply(new THREE.Matrix4().makeScale(0.068,0.004,0.003)),col:new THREE.Color('#5a4030')});
    P2.push({geo:PG.box,m:new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(0.04,0.008,0.002)).multiply(new THREE.Matrix4().makeScale(0.05,0.014,0.0015)),col:new THREE.Color('#ece3cc')});}
  const src=mergeParts(P2),geo=new THREE.InstancedBufferGeometry();geo.index=src.index;for(const k in src.attributes)geo.setAttribute(k,src.attributes[k]);const off=new Float32Array(N*4);geo.setAttribute('aOff',new THREE.InstancedBufferAttribute(off,4));geo.instanceCount=0;
  const mat=new THREE.ShaderMaterial({vertexColors:true,uniforms:{uT:{value:0},uS:{value:1}},vertexShader:`attribute vec4 aOff;uniform float uT;uniform float uS;varying vec3 vC;void main(){float a=uT*1.2+aOff.w*3.0,ca=cos(a),sa=sin(a);vec3 p=position*uS;p=vec3(p.x*ca-p.y*sa,p.x*sa+p.y*ca,p.z);
      float ry=aOff.w,cr=cos(ry),sr=sin(ry);p=vec3(p.x*cr+p.z*sr,p.y,-p.x*sr+p.z*cr);vC=color*(0.8+0.2*abs(normal.z));gl_Position=projectionMatrix*modelViewMatrix*vec4(aOff.xyz+p,1.0);}`,fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.0);}`});
  const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;scene.add(m);return{m,set(L,s){let n=0;for(const q of L){if(n>=N)break;off.set(q,n*4);n++;}geo.instanceCount=n;geo.attributes.aOff.needsUpdate=true;mat.uniforms.uS.value=s;m.visible=n>0;}};})();
function rebuildKit(force){const e=ep(),K=KIT[e];if(!K)return;if(kitE!==e){if(kitE>=0)purgeEpochGeo(e);kitE=e;}const L=kitLevel();
  camera.updateMatrixWorld();KFM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);KFR.setFromProjectionMatrix(KFM);
  const vis=CITY.filter(c=>{if(!(c.vis&&c.kit&&c.ke===e&&lodOk(c)))return false;const p=CAP[c.i];KSPH.center.set(p.x,c.g.position.y,p.z);KSPH.radius=CITY_R[c.tier||1]*1.9+0.15;return KFR.intersectsSphere(KSPH);}),sig=e+'|'+L+'|'+vis.map(c=>c.i+':'+c.ksig).join(',');if(!force&&sig===kitSig)return;kitSig=sig;
  const cnt=new Map();FAHNE.stadt.length=0;for(const c of vis){const own=S?S.prov[c.i].owner:PROV_DEF[c.i].owner;for(const I of c.kit)if(I.lv<=L){if(I.k.startsWith('flag')){if(I.k!=='flag')continue;const g=K.flag;if(!g.boundingBox)g.computeBoundingBox();const m=I.m;FAHNE.stadt.push({f:own,x:m[12],y:m[13],z:m[14],ry:(CAM.yaw||0)-.12,q:Math.max(.028,g.boundingBox.max.y*(I.s||1)/3.9)});}else cnt.set(I.k,(cnt.get(I.k)||0)+1);}}
  for(const[k,p]of KPOOL){if(!cnt.has(k)||p.e!==e){p.im.count=0;p.im.visible=false;p.sh.count=0;p.sh.visible=false;}}
  for(const[k,n]of cnt){let p=KPOOL.get(k);if(!p||p.cap<n||p.e!==e){if(p){scene.remove(p.im,p.sh);p.im.dispose&&p.im.dispose();}
      const cap=Math.ceil(n*1.5)+4,im=new THREE.InstancedMesh(K[k],k.startsWith('flag')?KITMATFL:k.endsWith('_F')?KITMATF:KITMAT,cap);im.frustumCulled=false;im.setColorAt(0,new THREE.Color(1,1,1));scene.add(im);const sh=SCHATTEN.begleit(im,KITSH,3);scene.add(sh);p={im,sh,cap,e};KPOOL.set(k,p);}
    p.im.visible=true;p.n=0;}
  const FAR=L===0,FS=1.75,TM=new Float32Array(16);
  for(const c of vis)for(const I of c.kit){if(I.lv>L||I.k.startsWith('flag'))continue;const p=KPOOL.get(I.k);if(FAR&&I.k.startsWith('h_')){TM.set(I.m);for(const q of[0,1,2,4,5,6,8,9,10])TM[q]*=FS;p.im.instanceMatrix.array.set(TM,p.n*16);}else p.im.instanceMatrix.array.set(I.m,p.n*16);p.im.instanceColor.array.set(I.col,p.n*3);p.n++;}
  for(const[k,p]of KPOOL)if(cnt.has(k)&&p.e===e){p.im.count=p.n;p.sh.count=p.n;p.sh.visible=true;p.im.instanceMatrix.needsUpdate=true;p.im.instanceColor.needsUpdate=true;}
  try{const WM=K.windmill;if(WM){if(!WM.boundingBox)WM.computeBoundingBox();const bb=WM.boundingBox,L2=[];for(const c of vis)for(const I of c.kit){if(I.k!=='windmill'||I.lv>L)continue;const s=I.s||1,hy=bb.max.y*0.8*s,fz=bb.max.z*s+0.004,cr=Math.cos(I.ry),sr=Math.sin(I.ry);L2.push([I.x+sr*fz,I.y+hy,I.z+cr*fz,I.ry]);}
    (SAILS||(SAILS=mkSails())).set(L2,Math.max(0.15,bb.max.y*0.62/0.07));}}catch(er){console.warn('Flügel',er);}
  try{const src=[];if(!REDUCED&&L>=2&&CAM.d<7.5){const se=season();for(const c of vis){let n=0,maxN=(c.tier||1)*(se===3?5:3);for(const I of c.kit){if(n>=maxN)break;if(!I.k.startsWith('h_'))continue;const hh=(KIT[e][I.k].userData.h||0.06)*(I.s||1);src.push([I.x,I.y+hh+0.01,I.z,((I.x*13.7+I.z*7.3)%1+1)%1]);n++;}}}SMOKE.set(src);}catch(er){}
  needRender=3;}
// Weiche Texturen direkt aus Pixeldaten statt über ein Canvas: Safari/iPad verrauscht Canvas-Daten (Schutz gegen Fingerprinting),
// was in halbtransparenten Verläufen als bunte Punkte sichtbar wird. Blobs: [cx,cy,r0,r1,[[t,r,g,b,a],...]] wie createRadialGradient.
function softTex(blobs,N){N=N||64;const R=new Float32Array(N*N),G=new Float32Array(N*N),B=new Float32Array(N*N),A=new Float32Array(N*N);
  for(const[cx,cy,r0,r1,st]of blobs)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x+0.5-cx,y+0.5-cy);let t=clamp((d-r0)/Math.max(1e-6,r1-r0),0,1);
    let k=0;while(k<st.length-2&&t>st[k+1][0])k++;const s0=st[k],s1=st[Math.min(k+1,st.length-1)],u=s1[0]>s0[0]?clamp((t-s0[0])/(s1[0]-s0[0]),0,1):0;
    const a=(s0[4]+(s1[4]-s0[4])*u),r=s0[1]+(s1[1]-s0[1])*u,g=s0[2]+(s1[2]-s0[2])*u,b=s0[3]+(s1[3]-s0[3])*u,i=y*N+x,oa=a+A[i]*(1-a);
    if(oa>0){R[i]=(r*a+R[i]*A[i]*(1-a))/oa;G[i]=(g*a+G[i]*A[i]*(1-a))/oa;B[i]=(b*a+B[i]*A[i]*(1-a))/oa;}A[i]=oa;}
  const D=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){D[i*4]=R[i];D[i*4+1]=G[i];D[i*4+2]=B[i];D[i*4+3]=Math.round(A[i]*255);}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
const GROUNDTEX=(()=>{try{return softTex([[32,32,2,31,[[0,255,255,255,.96],[0.62,250,247,240,0.9],[0.74,235,228,215,0.55],[1,220,212,198,0]]],[22,24,1,16,[[0,205,200,190,.35],[1,205,200,190,0]]],[42,40,1,14,[[0,190,185,175,.35],[1,190,185,175,0]]]]);}catch(e){return null;}})();
const GROUND_COL={hab:'#6b5742',med:'#8a7b61',nor:'#6b6250',bar:'#544a38',ost:'#85745a',ind:'#7a644e',afr:'#735841',stp:'#6a6147',ame:'#625740'},GROUNDMAT={};
function groundMat(st){return GROUNDMAT[st]||(GROUNDMAT[st]=new THREE.MeshLambertMaterial({map:GROUNDTEX,color:GROUND_COL[st]||'#a09070',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-40}));}
function cityGround(c,i,R,st){if(c.gnd){c.g.remove(c.gnd);c.gnd.geometry.dispose();c.gnd=null;}const cx=CAP[i].x,cz=CAP[i].z,gy=c.g.position.y,NR=10,NA=32,pos=[],uv=[],idx=[];
  pos.push(0,heightAt(cx,cz)-gy+0.007,0);uv.push(0.5,0.5);
  for(let r=1;r<=NR;r++)for(let a=0;a<NA;a++){const rr=R*r/NR,an=a/NA*Math.PI*2,x=Math.cos(an)*rr,z=Math.sin(an)*rr;pos.push(x,Math.max(heightAt(cx+x,cz+z),0)-gy+0.007,z);uv.push(0.5+Math.cos(an)*0.5*r/NR,0.5+Math.sin(an)*0.5*r/NR);}
  for(let a=0;a<NA;a++)idx.push(0,1+(a+1)%NA,1+a);
  for(let r=1;r<NR;r++)for(let a=0;a<NA;a++){const p=1+(r-1)*NA,q=1+r*NA,a1=(a+1)%NA;idx.push(p+a,p+a1,q+a1,p+a,q+a1,q+a);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  c.gnd=new THREE.Mesh(g,groundMat(st));c.gnd.renderOrder=1;c.g.add(c.gnd);}

// Stadt-Dioramen (Moritz' Modelle, je Kultur 3 Größen: _1 Dorf, _2 Stadt, _3 Großstadt mit Mauer) – Hauptdarstellung der Städte für die mittlere Zoomstufe
const DIO_PK={st_a:['eu_ant','eu_ma','eu_nz','nord','orient','afrika','indien','habescha'],st_b:['ostasien_cn','ostasien_jp','suedost','steppe','meso','anden','nordam']},DIO_OF={};for(const pk in DIO_PK)for(const q of DIO_PK[pk])DIO_OF[q]=pk;
const DIO_ON=true,DIO_SC=0.6,WELT_K=0.8;   // WELT_K: Größe der Dinge auf der Karte (Wege und Reichweiten bleiben)
// Dioramen-Nachbesserung (Audit 3D): hängende Bodenschürze entfernen (Dreiecksliste, nur wenn Modell unverändert), Größenstufe Dorf kleiner
const DIO_CUT={eu_ant_2:{ni:7554,t:[185,186,187,188,189,190,191,192,194,205,206,259,793,955,956,957,958,959,960,1298,1299,1303,1306,1315,1419,1439,1588,1589,1590,1592,1593,1594,1598,1602,1631,1981,1982,2393,2395,2401,2417,2423,2428,2435,2442,2448,2456,2465,2477,2484]}},DIO_SCF={eu_ma_1:0.8};const DIO={raw:{},geo:{},mat:{},st:{}};
function dioLoad(pk){if(DIO.st[pk]||typeof fetch==='undefined')return;DIO.st[pk]=1;fetch('models/'+pk+'.json').then(r=>r.ok?r.json():null).then(j=>{if(!j){DIO.st[pk]=3;return;}Object.assign(DIO.raw,j);DIO.st[pk]=2;try{CITY.forEach(c=>{c.ksig='';});if(S)syncCities();needRender=3;}catch(e){console.warn('Dioramen',e);}}).catch(()=>{DIO.st[pk]=3;});}
// v203 (W2 Paket B): englische Stadtbilder – aus Einzelmodellen (c_en, Vertexfarben) zusammengesetzt statt texturiertem Diorama; nur Epoche 1 in den englischen Provinzen
const EN_PROV=new Set(['cantium','trinovanten','belgae_b','dumnonier','dobunner','icener','corieltauver','briganten','votadiner']);
function enPre(i,e){try{if(e!==1||!DIO_ON||GFX.q==='leicht'||MDL_ST.c_en===3||!S)return null;const d=PROV_DEF[i];if(!d||!EN_PROV.has(d.id))return null;const P=S.prov[i],o=P&&P.owner;
    if(o&&o!=='frei'&&(raidKind(o)==='see'||facCul(o)==='nordisch'))return'dane';return P&&P.cul==='nordisch'?'dane':'angel';}catch(er){return null;}}
const EN_G={},EN_C={};
function enPart(id,L,H,bud,long){if(!long){L*=1.2;H*=1.2;}const lo=GFX.q==='mittel'?0.65:1,k=id+'|'+L+'|'+H+'|'+bud+'|'+lo+'|'+(long?1:0);if(EN_G[k])return EN_G[k];const g=pcGeoB(id,{L,H,cs:0.004,br:1.08,long:!!long},Math.round(bud*lo));if(g)EN_G[k]=g;return g;}
// Layout in Einheitsraum (Radius 0,5), kollisionsfrei per Kreisprüfung; Einfriedung als Rechteck (Wand flach gehalten)
function enCityGeo(pre,n,v){const lo=GFX.q==='mittel'?'m':'h',key=pre+n+v+lo;if(EN_C[key])return EN_C[key];
  let sd=v*7.31+n*3.17+(pre==='dane'?11:0);const rnd=()=>{sd=(sd*16807+11)%2147483647;return(sd%100003)/100003;};
  const parts=[],occ=[],ang=pre==='angel',R0=0.46;let rect=null;
  const add=(id,L,H,bud,x,z,ry,long)=>{const g=enPart(id,L,H,bud,long);if(!g)return null;parts.push([g,x,z,ry]);occ.push([x,z,g.userData.r*0.92]);return g;};
  const free=(x,z,r)=>{for(const[a,b,q]of occ)if((x-a)*(x-a)+(z-b)*(z-b)<(r+q)*(r+q))return false;if(rect){const dx=Math.max(Math.abs(x-rect.x)-rect.hx,0),dz=Math.max(Math.abs(z-rect.z)-rect.hz,0);if(dx*dx+dz*dz<r*r)return false;}return true;};
  // Position suchen: Ring (r0..r1) um die Mitte oder innerhalb der Einfriedung
  const put=(id,L,H,bud,r0,r1,inside)=>{const g0=enPart(id,L,H,bud);if(!g0)return false;const r=g0.userData.r*0.92;
    for(let t=0;t<60;t++){let x,z;if(inside&&rect){x=rect.x+(rnd()*2-1)*(rect.hx-r-0.02);z=rect.z+(rnd()*2-1)*(rect.hz-r-0.02);if(rect.maxX!=null&&x+r>rect.x+rect.maxX)continue;}
      else{const a=rnd()*6.283,d=r0+(r1-r0)*rnd();x=Math.cos(a)*d;z=Math.sin(a)*d*0.92;}
      if(Math.hypot(x,z)+r>R0+0.04)continue;
      if(inside&&rect){if(!occ.every(([a,b,q])=>(x-a)*(x-a)+(z-b)*(z-b)>=(r+q)*(r+q)))continue;}else if(!free(x,z,r))continue;
      const ry=Math.round(Math.atan2(-x,-z)/(Math.PI/2))*(Math.PI/2)+(rnd()-0.5)*0.5;return!!add(id,L,H,bud,x,z,ry);}
    return false;};
  const hK=ang?'angel_haus_klein':'dane_haus_klein',hG=ang?'angel_haus_gross':'dane_haus_gross',mk=ang?'angel_markt':'dane_markt',mw=ang?'angel_mauer':'dane_mauer';
  if(n===1){
    if(ang){add('angel_halle',0.22,0.16,800,0,0,rnd()*6.28);for(let k=0;k<4;k++)put(hK,0.1,0.12,350,0.27,0.36);}
    else{add(mk,0.24,0.1,600,0,0,rnd()*6.28);for(let k=0;k<4;k++)put(hK,0.11,0.11,350,0.26,0.36);}
  }else if(n===2){
    if(ang){add('angel_halle',0.2,0.15,800,0,0,rnd()*6.28);put('angel_kirche',0.17,0.19,800,0.2,0.34);put(mk,0.2,0.1,650,0.18,0.34);for(let k=0;k<2;k++)put(hG,0.14,0.12,450,0.2,0.4);for(let k=0;k<5;k++)put(hK,0.095,0.12,320,0.2,0.42);}
    else{add(mk,0.24,0.1,700,0,0,rnd()*6.28);const a=rnd()*6.283;add('dane_lager',0.34,0.07,800,Math.cos(a)*0.28,Math.sin(a)*0.28,rnd()*6.28);for(let k=0;k<2;k++)put(hG,0.15,0.12,450,0.16,0.4);for(let k=0;k<5;k++)put(hK,0.1,0.11,320,0.16,0.42);}
  }else{
    // Burh bzw. befestigte Siedlung: Einfriedung als Umriss (Wand flach), Gebäude innen, wenige außen
    const L=ang?0.7:0.66,g=enPart(mw,L,ang?0.085:0.075,1000,true);
    if(g){const ox=ang?0:-0.07,ry0=0;parts.push([g,ox,0,ry0]);rect={x:ox,z:0,hx:g.userData.w/2*0.9,hz:g.userData.d/2*0.9,maxX:ang?0.13:null};occ.length=0;
      // Gebäude innen (angel_mauer enthält schon eine kleine Halle an einem Ende: dieses Ende frei lassen)
      if(ang){put('angel_kirche',0.15,0.17,800,0,0,true);put('angel_kloster',0.17,0.12,700,0,0,true);for(let k=0;k<2;k++)put(hG,0.12,0.11,420,0,0,true);for(let k=0;k<4;k++)put(hK,0.085,0.1,300,0,0,true);}
      else{put(mk,0.18,0.09,650,0,0,true);for(let k=0;k<2;k++)put(hG,0.12,0.11,420,0,0,true);for(let k=0;k<4;k++)put(hK,0.085,0.1,300,0,0,true);}
      // außerhalb
      if(ang){put('angel_halle',0.17,0.13,700,0.3,0.44);put(mk,0.16,0.09,500,0.3,0.44);for(let k=0;k<3;k++)put(hK,0.085,0.1,280,0.3,0.45);}
      else{add('dane_lager',0.24,0.06,700,0.37,0.02,0.4);for(let k=0;k<3;k++)put(hK,0.085,0.1,280,0.3,0.45);}}
  }
  const out=parts.length?mergeGeo(parts):null;if(out){out.computeBoundingSphere();out.userData={tri:(out.index?out.index.count:out.attributes.position.count)/3,en:1,pre:pre,n:n,v:v};}return EN_C[key]=out;}
function dioPre(i,st,e){if(!DIO_ON||GFX.q==='leicht')return null;{const en=enPre(i,e);if(en)return'en_'+en;}let q=null;try{q=pcPre(i,st,e);}catch(er){}return q&&DIO_OF[q]?q:null;}
function dioReady(i,st,e){const q=dioPre(i,st,e);if(!q)return null;if(STADT_ART.has(q))return q;if(q.startsWith('en_'))return mdlNeed('angel_halle')?q:null;const pk=DIO_OF[q];if(DIO.st[pk]!==2){dioLoad(pk);return null;}return q;}
function dioGeo(id){if(DIO.geo[id])return DIO.geo[id];const R=DIO.raw[id];if(!R)return null;const s=atob(R.v),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);
  const dv=new DataView(u.buffer),nv=dv.getUint32(0,true),ni=dv.getUint32(4,true);let o=8;const P=new Int16Array(u.buffer.slice(o,o+nv*6));o+=nv*6;const N=new Int8Array(u.buffer.slice(o,o+nv*3));o+=nv*3+((nv*3)%2);
  const UV=new Uint16Array(u.buffer.slice(o,o+nv*4));o+=nv*4;let I=new Uint16Array(u.buffer.slice(o,o+ni*2));{const dc=DIO_CUT[id];if(dc&&dc.ni===ni){const D=new Set(dc.t),J=[];for(let t=0;t<ni/3;t++)if(!D.has(t))J.push(I[t*3],I[t*3+1],I[t*3+2]);I=Uint16Array.from(J);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Float32Array.from(P,x=>x/20000),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Float32Array.from(N,x=>x/127),3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(Float32Array.from(UV,x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();return DIO.geo[id]=g;}
// v197: dunkle Dioramen-Texturen (mittlere Helligkeit < 77 statt ~85) aufhellen, höchstens ×1,4 (iPad-Test: Städte zu dunkel)
const DIO_HELL={"ostasien_jp_1":1.4,"nordam_2":1.4,"ostasien_jp_2":1.4,"nord_1":1.31,"ostasien_jp_3":1.31,"suedost_2":1.31,"eu_ant_1":1.29,"eu_ma_2":1.16,"eu_ma_3":1.16,"afrika_1":1.15,"meso_3":1.15,"nord_2":1.13,"nord_3":1.13,"orient_1":1.12,"suedost_3":1.12};
function dioMat(id){if(DIO.mat[id])return DIO.mat[id];const t=new THREE.TextureLoader().load(DIO.raw[id].t,()=>{needRender=3;});t.anisotropy=2;DIO.mat[id]=new THREE.MeshLambertMaterial({map:t,emissive:0x303030,emissiveMap:t,emissiveIntensity:typeof MAPDIMK!=='undefined'?MAPDIMK:1});if(DIO_HELL[id])DIO.mat[id].color.setScalar(DIO_HELL[id]);return DIO.mat[id];}
// Mauerwerk, Fenster und Ziegelreihen der Städte gerechnet, blenden aus, sobald sie kleiner als ein Bildpunkt würden (23.12.); aM = Meter in Modelleinheiten, 0 = ohne
function stadtDetail(m){m.extensions={derivatives:true};m.onBeforeCompile=sh=>{sh.uniforms.uSea=TU.uSea;sh.uniforms.uZs={value:WORLDS[0]?WORLDS[0].T.z(45.2):-99};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aM;varying vec3 vMp,vMn;varying float vMa,vWz;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 wz=modelMatrix*instanceMatrix*vec4(position,1.0);\n#else\nvec4 wz=modelMatrix*vec4(position,1.0);\n#endif\nvWz=abs(wz.x)<40.0?wz.z:99.0;vMa=aM;float am=aM<-5.0?-aM-10.0:aM<0.0?-aM:fract(aM);vMp=am>0.0?position/am:position;vMn=normal;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMp,vMn;varying float vMa,vWz;uniform float uSea,uZs;float mh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mh(i),mh(i+vec2(1.0,0.0)),f.x),mix(mh(i+vec2(0.0,1.0)),mh(i+1.0),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
  if(vMa!=0.0){float typ=vMa>0.0?floor(vMa+0.0004):0.0;vec3 n=normalize(vMn);vec2 tg=normalize(vec2(n.z,-n.x)+1e-5);float u=dot(vMp.xz,tg),px=max(length(fwidth(vMp)),1e-4);
    float fl=mn((vMp.xz+vMp.y*vec2(0.7,0.4))*0.22),f2=mn((vMp.xz-vMp.y*vec2(0.3,0.9))*0.75);
    diffuseColor.rgb*=1.0+0.24*(fl-0.5)+0.16*(f2-0.5)*(1.0-smoothstep(0.8,2.2,px));
    if(typ>2.5&&typ<3.5){float g1=mn(vMp.xz*0.8+vMp.y*vec2(0.9,0.5)),g2=mn(vMp.xz*2.3-vMp.y*vec2(1.7,2.1));float k=1.0-smoothstep(0.9,2.6,px);
      diffuseColor.rgb*=0.62+0.62*g1+k*0.55*(g2-0.5);diffuseColor.rgb*=0.8+0.28*n.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.14,0.7),smoothstep(0.62,0.85,g1)*0.7);}
    else if(typ>1.5&&typ<2.5){float k=1.0-smoothstep(0.7,2.2,px),q=fract(u/2.6);diffuseColor.rgb*=1.0-k*0.3*(1.0-smoothstep(0.0,0.09,min(q,1.0-q)));diffuseColor.rgb*=1.0+0.2*sin(u*1.9+4.0*fl)*k*(1.0-abs(n.y));
      diffuseColor.rgb*=mix(vec3(0.7,0.66,0.58),vec3(1.0),smoothstep(0.0,2.0,vMp.y+1.6*(f2-0.5)));}
    else if(typ>0.5&&typ<1.5||typ>3.5&&abs(n.y)>=0.4&&n.y<0.985){float k=1.0-smoothstep(0.5,1.6,px);
      if(abs(n.y)<0.4){vec2 c=vec2(u/0.95,vMp.y/7.0);float q=fract(c.x);diffuseColor.rgb*=1.0+k*(0.36*(mh(vec2(floor(c.x),3.0))-0.5)-0.4*(1.0-smoothstep(0.0,0.16,q))+0.16*(mn(vec2(u*5.0,vMp.y*0.7))-0.5));
        diffuseColor.rgb*=mix(vec3(0.62,0.6,0.54),vec3(1.0),smoothstep(0.0,2.4,vMp.y+1.8*(f2-0.5)));}
      else if(n.y<0.985){float r=vMp.y/max(0.25,sqrt(1.0-n.y*n.y)),l=fract(r/2.3+0.18*mn(vec2(u*0.7,3.0)));diffuseColor.rgb*=1.0+k*(0.5*(mn(vec2(u*3.4,r*0.55))-0.5)-0.26*(1.0-smoothstep(0.0,0.3,l)));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.7,0.82,0.6),smoothstep(0.58,0.8,mn(vMp.xz*0.2+3.0)));diffuseColor.rgb*=0.84+0.3*step(0.0,dot(n.xz,vec2(-0.6,0.5)));}}
    else if(typ>3.5){float k=1.0-smoothstep(0.7,2.0,px);if(abs(n.y)<0.4){vec2 c=vec2(u/3.4,vMp.y/3.4),f=fract(c);float w=step(0.36,f.x)*step(f.x,0.64)*step(0.42,f.y)*step(f.y,0.78)*step(0.6,mh(floor(c)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.3,w*k);
        diffuseColor.rgb*=1.0-0.2*k*smoothstep(0.62,0.7,mn(vec2(u*1.6,vMp.y*0.4)));diffuseColor.rgb*=mix(vec3(0.66,0.6,0.5),vec3(1.0),smoothstep(0.0,3.0,vMp.y+2.6*(f2-0.5)));}}
    else if(vMa<-5.0&&abs(n.y)<0.4){vec2 c=vec2(u/6.0,vMp.y/5.4),f=fract(c);float o=step(abs(f.x-0.5),0.3)*step(f.y,0.52)+step(length(vec2((f.x-0.5),(f.y-0.52)*1.18)),0.3)*step(0.52,f.y);
      diffuseColor.rgb*=1.0-0.62*clamp(o,0.0,1.0)*step(0.0,vMp.y)*(1.0-smoothstep(1.4,3.2,px));diffuseColor.rgb*=1.0+0.2*step(0.86,f.y);}
    else if(vMa<0.0&&abs(n.y)<0.4){float r=vMp.y/2.2;vec2 c=vec2(u/4.2+0.5*mod(floor(r),2.0),r),f=fract(c);float k=1.0-smoothstep(0.6,1.7,px);
      diffuseColor.rgb*=1.0+k*(0.26*(mh(floor(c))-0.5)-0.28*max(step(f.y,0.2),step(f.x,0.1)));diffuseColor.rgb*=mix(vec3(0.72,0.74,0.62),vec3(1.0),smoothstep(0.0,3.5,vMp.y+2.0*(fl-0.5)));}
    else if(vMa>0.0&&abs(n.y)<0.25){float k=1.0-smoothstep(0.7,2.0,px);vec2 c=vec2(u/4.0,vMp.y/3.9),f=fract(c);float w=step(0.3,f.x)*step(f.x,0.7)*step(0.3,f.y)*step(f.y,0.8)*step(0.22,mh(floor(c)));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.26,w*k);diffuseColor.rgb*=1.0-0.2*step(f.y,0.1)*step(1.0,c.y)*k;
      diffuseColor.rgb*=mix(vec3(0.66,0.62,0.55),vec3(1.0),smoothstep(0.2,3.0,vMp.y+2.4*(f2-0.5)));}
    else if(n.y<0.985&&vMa>0.0){float k=1.0-smoothstep(0.55,1.6,px),r=vMp.y/max(0.25,sqrt(1.0-n.y*n.y))/2.1;float z=fract(r),q=fract(u/1.7+0.5*floor(r));
      diffuseColor.rgb*=1.0-k*(0.34*(1.0-smoothstep(0.0,0.38,z))+0.16*(1.0-smoothstep(0.0,0.3,q))-0.1);diffuseColor.rgb*=1.0+k*0.2*(mh(floor(vec2(u/1.7,r)))-0.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.74,0.8,0.68),smoothstep(0.55,0.8,mn(vMp.xz*0.16+7.0)));
      diffuseColor.rgb*=0.84+0.3*step(0.0,dot(n.xz,vec2(-0.6,0.5)));}
    if(uSea>2.5&&vWz<uZs&&n.y>0.25)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.70,0.70,0.71),0.72*smoothstep(0.25,0.55,n.y)*smoothstep(0.22,0.5,f2+0.12));}`);};m.customProgramCacheKey=()=>'stadt26';return m;}
function enMat(){if(DIO.mat.en_mat)return DIO.mat.en_mat;const m=stadtDetail(new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x1c1c1c,emissiveIntensity:typeof MAPDIMK!=='undefined'?MAPDIMK:1}));return DIO.mat.en_mat=m;}
// Nordeuropäisches Dorf (Kelten, Germanen) aus Grundkörpern: strohgedeckte Rund- und Langhäuser, Speicher, Palisade – ersetzt die
// misslungenen PC-Modelle nord_1..3 (lose Teile, grellgrüne und weiße Texturflecken). n = Größe 1..3, v = Variante 0..3
// Siedlungen nördlich der Alpen (22.12. neu): Oppidum im selben Maßstab wie die Städte – Rund- und Langhäuser in Höfen, Speicher auf Pfosten, Erdwall mit Palisade, Zangentor
// v337 (24.12.): Materialart je Bauteil steckt im ganzzahligen Teil von aM: 0 Haus (Fenster, Ziegel), 1 Holz und Stroh, 2 Zelttuch, 3 Laub, 4 Lehm; negativ Mauerwerk und Bogenreihen
const AM_ART={h:1,s:2,l:3,p:4};
function teileFertig(g,L,m,art){const po=g.attributes.position,am=new Float32Array(po.count);let o=0;g.userData.teile=L.map(t=>{const n0=t.geo.index&&!g.index?t.geo.index.count:t.geo.attributes.position.count,e=t.m.elements,k=t.k||art(t),x=[o,n0,e[12],e[14],t.w];am.fill(k==='m'?-m:k==='a'?-m-10:m+(AM_ART[k]||0),o,o+n0);o+=n0;return x;});if(o!==po.count)g.userData.teile=null;g.setAttribute('aM',new THREE.BufferAttribute(am,1));}
// Acht Stadtgrundrisse mit geraden Mauerzügen statt Kreisen: Lagerrechteck, Dreieck, Langstadt, D-Form, Niere, Fünfeck, Winkel, gewachsen
const STADT_POLY=[[[1.12,.5],[.9,.8],[-.88,.82],[-1.12,.52],[-1.1,-.58],[-.84,-.84],[.86,-.8],[1.12,-.55]],[[1.24,.06],[.55,.98],[-.62,.95],[-1.12,.45],[-1.02,-.38],[-.36,-.98],[.5,-.86]],[[1.26,.3],[.72,.8],[-.2,.86],[-1.02,.74],[-1.26,.08],[-.95,-.64],[-.1,-.82],[.82,-.76],[1.22,-.32]],
  [[1.06,-.74],[-1.06,-.72],[-1.14,.1],[-.76,.88],[0,1.14],[.78,.84],[1.14,.1]],[[1.18,.36],[.62,.98],[-.1,.84],[-.82,1.0],[-1.22,.3],[-.88,-.52],[-.15,-.76],[.62,-1.02],[1.18,-.5]],[[1.24,0],[.4,1.12],[-.96,.78],[-1.0,-.72],[.36,-1.12]],
  [[1.12,.5],[.36,.8],[-.04,1.16],[-.72,.74],[-1.22,.46],[-.86,-.16],[-1.02,-.78],[-.1,-.92],[.66,-1.0],[.88,-.32]],null].map(P=>P&&P.map(p=>[Math.atan2(p[1],p[0]),p[0],p[1]]).sort((a,b)=>a[0]-b[0]));
// v338 (Moritz: „die abgerundeteren Städte wirken natürlicher“): bis ins Mittelalter gewachsener, weich geschwungener Mauerzug (v 0–7); gerade Fronten mit Ecken nur in der Neuzeit (v 8–15)
const STADT_WEICH=[];function stadtEck(v,w){const P=STADT_POLY[v%8];if(!P)return 1+.085*Math.sin(2*w+v*1.3)+.07*Math.sin(3*w+v*2.1+.6)+.035*Math.sin(5*w+v*3.7);const c=Math.cos(w),s=Math.sin(w),a=Math.atan2(s,c);let k=0;while(k<P.length&&P[k][0]<=a)k++;const A=P[(k+P.length-1)%P.length],B=P[k%P.length],ex=B[1]-A[1],ez=B[2]-A[2];return(A[1]*ez-A[2]*ex)/(c*ez-s*ex);}
function stadtRad(v,w){if(v>7)return stadtEck(v,w);let T=STADT_WEICH[v];if(!T){T=STADT_WEICH[v]=new Float32Array(180);for(let k=0;k<180;k++){let a=0,g=0;for(let d=-9;d<=9;d++){const q=Math.cos(d/9.5*1.5708);a+=stadtEck(v,(k+d*1.7)/180*6.2832)*q;g+=q;}T[k]=a/g+.022*Math.sin(k/180*6.2832*5+v*2.3)+.014*Math.sin(k/180*6.2832*8+v);}}
  const x=(((w/6.2832)%1+1)%1)*180,k=Math.floor(x),f=x-k;return T[k%180]*(1-f)+T[(k+1)%180]*f;}
// Umland vor den Mauern: Gehöfte, ummauerte Äcker, Weinberge, Obst, Weiden, Mühlen, Öfen, Steinbruch, Gräberstraße. o={P,L,R,m,n,am(w,d),tor[],stil,dach,wand}
let UMG=null;function umlandForm(){
  if(!UMG){const mk=V=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V.flat(),3));g.computeVertexNormals();return g;},a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0],e2=[-.28,1,0],f2=[.28,1,0],B=[[-.5,1,.5],[.5,1,.5],[.5,1,-.5],[-.5,1,-.5]],U=B.map(k=>[k[0],0,k[2]]),W=[0,1,2,3].map(k=>{const j=(k+1)%4;return[U[k],U[j],B[j],U[k],B[j],B[k]];}).flat();
    UMG={bl:mk(W.concat([B[0],B[1],B[2],B[0],B[2],B[3]])),wd:mk(W),gi:mk([a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e]),wa:mk([a,b,f2,a,f2,e2,c,d,e2,c,e2,f2,b,c,f2,d,a,e2]),cy:new THREE.CylinderGeometry(1,1,1,8,1,true).toNonIndexed(),ko:new THREE.ConeGeometry(1,1,8,1,true).toNonIndexed(),bu:new THREE.IcosahedronGeometry(1,0)};for(const k of['cy','ko'])UMG[k].computeVertexNormals();}}
function stadtUmland(o){const{P,L,R,m,n,am,tor,stil}=o,pick=a=>a[Math.floor(R()*a.length)];
  umlandForm();
  const G=UMG,T=.05,lok=(x,z,ry,dx,dz)=>{const co=Math.cos(ry),si=Math.sin(ry);return[x+dx*co+dz*si,z-dx*si+dz*co];};
  let X=0,Z=0,Y=0;const q=(g,k,dx,y,dz,sx,sy,sz,col,rr,w)=>{const c=lok(X,Z,Y,dx*m,dz*m);P(g,c[0],y*m,c[1],sx*m,sy*m,sz*m,col,Y+(rr||0));const t=L[L.length-1];t.k=k;if(w){t.w=1;t.col.multiplyScalar(1.75);}else t.col.multiplyScalar(1.18);},B=(k,dx,dz,l,h,t,col,rr)=>q(G.bl,k,dx,-T/m,dz,l,h+T/m,t,col,rr);
  const wand=o.wand||['#b0a288','#9f9078','#bdb096'],dach=o.dach||['#8a5842','#7d4f3c','#966449'],strohd=o.stroh,dk=strohd?'h':0,laub=['#4a5638','#5a6440','#3f4c33','#66703f','#525a34'];
  const bau=(dx,dz,l,t,h,rr)=>{B(o.wk||0,dx,dz,l,h,t,pick(wand),rr);q(strohd?G.gi:R()<.5?G.gi:G.wa,dk||undefined,dx,h,dz,l*1.1,t*(o.dh||.5),t*1.22,pick(dach),rr);if(!dk&&!L[L.length-1].k)L[L.length-1].k=0;};
  const baum=(dx,dz,s)=>{q(G.cy,'h',dx,1.2*s,dz,.35*s,2.4*s,.35*s,'#4a3c2a');q(G.bu,'l',dx,3.8*s,dz,2.3*s,2.7*s,2.1*s,pick(laub),R()*3);q(G.bu,'l',dx+(R()-.5)*2.4*s,3*s,dz+(R()-.5)*2.4*s,1.6*s,1.8*s,1.6*s,pick(laub),R()*3);};
  const rahmen=(l,t,art)=>{const n4=[[0,-.5,0,l],[0,.5,0,l],[-.5,0,1,t],[.5,0,1,t]];for(const[a,b,rr,len]of n4){if(R()<.12)continue;q(G.bl,art==='hecke'?'l':art==='zaun'?'h':'m',a*l,-.6,b*t,len,art==='hecke'?2.6:1.9,art==='hecke'?1.7:art==='zaun'?.3:.8,art==='hecke'?pick(laub):art==='zaun'?'#66543a':'#8c836f',rr*1.5708,1);}};
  const acker=()=>{const l=(n===3?46:34)+R()*30,t=(n===3?30:22)+R()*16,ho=pick(o.feld||['#8f8048','#7a7340','#9c8748','#6f5a3c']),br=R()<.3;q(G.bl,'l',0,-T/m,0,l,T/m+.5,t,br?'#6b553a':'#77693f',0,1);const N=8;for(let k=0;k<N;k++)q(G.bl,'l',0,-.4,((k+.5)/N-.5)*t*.94,l*.95,br?1.1:1.9,t/N*(br?.4:.62),br?'#7d6545':ho,0,1);rahmen(l+3,t+3,pick(['stein','hecke','hecke']));if(R()<.5)baum(l*.5,t*.5,1);return 30;};
  const wein=()=>{const l=(n===3?46:36)+R()*16,N=n===3?12:9;q(G.bl,'l',0,-T/m,0,l,T/m+.4,N*3.4,'#7d6a48',0,1);for(let k=0;k<N;k++)q(G.bl,'l',0,-.4,(k-(N-1)/2)*3.3,l*.96,2.5,1.1,pick(['#56613a','#4a5834','#636b3d']),0,1);rahmen(l+3,N*3.4+3,'stein');bau(-l*.5-6,0,8,6,3.6,1.57);return 28;};
  const obst=()=>{for(let a=0;a<4;a++)for(let b=0;b<3;b++)if(R()<.92)baum((a-1.5)*7+(R()-.5),(b-1)*7+(R()-.5),.85+R()*.25);rahmen(31,24,'stein');return 24;};
  const hof=()=>{bau(0,-8,20,8,5.4);bau(-11,2,14,6.5,4.2,1.57);if(R()<.7)bau(11,3,11,6,3.8,1.57);rahmen(32,28,'stein');q(G.ko,'h',5,2.4,7,2.6,5,2.6,'#9a8448');q(G.ko,'h',9.5,2,9,2.1,4,2.1,'#8d7a42');for(let k=0;k<3;k++)baum(-15+k*13,14+R()*3,.9+R()*.3);return 26;};
  const weide=()=>{rahmen(30,22,'zaun');const hell=R()<.6;for(let k=0;k<9;k++){const a=(R()-.5)*25,b=(R()-.5)*17,rr=R()*6;q(G.bl,'s',a,.7,b,hell?1.5:2.3,hell?1:1.4,hell?.8:1,hell?'#c9c0aa':pick(['#6b4a32','#8a6a48','#4e3a2a']),rr);q(G.bl,'s',a+Math.cos(rr)*(hell?1:1.5),1.2,b-Math.sin(rr)*(hell?1:1.5),.7,.7,.5,hell?'#8f8676':'#4a3628',rr);}B('h',-11,-7,7,3,5,'#75624a');q(G.gi,'h',-11,3,-7,8,2.4,6.4,'#7f6e4a');baum(13,10,1.2);return 24;};
  const muehle=()=>{q(G.cy,stil==='eu_ma'?'h':0,0,4.6-T/m/2,0,3.4,9.2+T/m,3.4,stil==='eu_ma'?'#6f5a3f':'#b5a990');q(G.ko,'h',0,11.2,0,4,4.2,4,'#5c4a38');for(const rr of[.5,.5+1.5708]){const M=new THREE.Matrix4().makeRotationZ(rr);for(const s2 of[-1,1]){const c=lok(X,Z,Y,Math.sin(rr)*s2*5*m*-1,3.9*m);P(G.bl,c[0],9*m,c[1],1.9*m,8*m,.25*m,'#b9ad92',Y);const t=L[L.length-1],e=new THREE.Matrix4().makeRotationZ(rr);t.k='s';t.m=new THREE.Matrix4().makeTranslation(c[0],9.6*m*1.3,c[1]).multiply(new THREE.Matrix4().makeRotationY(Y)).multiply(new THREE.Matrix4().makeTranslation(-lok(0,0,0,Math.sin(rr)*s2*5*m*-1,0)[0],0,0)).multiply(e).multiply(new THREE.Matrix4().makeTranslation(0,s2>0?1.2*m:-9.6*m,0)).multiply(new THREE.Matrix4().makeScale(1.9*m,8.4*m,.25*m));}}bau(9,4,9,6,3.8);return 14;};
  const ofen=()=>{for(let k=0;k<3;k++){q(G.cy,'m',k*7-7,1.4-T/m/2,(k%2)*4,2.6,2.8+T/m,2.6,'#94704f');q(G.ko,'m',k*7-7,4,(k%2)*4,2.6,2.6,2.6,'#8a6548');q(G.cy,'m',k*7-7,5.2,(k%2)*4,.7,2.2,.7,'#4a3c32');}bau(0,-9,18,7,3.4);for(let k=0;k<5;k++)q(G.bl,'h',(R()-.5)*18,0,8+R()*4,3,1.4,1.6,'#6b543a',R()*3);return 18;};
  const bruch=()=>{const f=['#857b68','#786e5c','#91866f'];for(let k=0;k<5;k++)B('m',(k-2)*6.4,-6-(k%2)*2,6.8,7-Math.abs(k-2)*1.6+R()*2,9,pick(f),(R()-.5)*.1);for(let k=0;k<4;k++)B('m',(k-1.5)*7,1.5,7.2,2.6-(k%2),7,pick(f));for(let k=0;k<9;k++)B('m',(R()-.5)*26,8+R()*7,2.4,1.5,1.6,pick(f),R()*3);for(const a of[-1,1])q(G.bl,'h',a*1.6,0,7,.5,8,.5,'#5d4830');q(G.bl,'h',0,8,8.4,.5,.5,7,'#5d4830');bau(14,8,7,5,3.2);return 22;};
  const graeber=()=>{for(let k=0;k<6;k++){const a=k*6.4-16,h=2.6+R()*3.4;for(const s2 of[-1,1]){if(R()<.2)continue;const c=pick(['#948a76','#867c69','#a0957f']),b=s2*(6.4+R());B('m',a,b,3.6,h,3.2,c);if(R()<.55)q(G.gi,'m',a,h,b,4,1.3,3.7,c);else if(R()<.4)q(G.cy,'m',a,h+1.3,b,1.5,2.6,1.5,c);}}return 20;};
  const kapelle=()=>{B('m',0,0,11,5,6,'#a59a86');q(G.gi,0,0,5,0,11.4,4.6,6.8,'#63503f');B('m',-6.4,0,4,10,4,'#9a8f7b');q(G.ko,0,-6.4,12.4,0,2.9,5.4,2.9,'#4f4a45',.4);rahmen(26,20,'stein');for(let k=0;k<8;k++)B('m',(k%4)*3.4+1,7+(k>>2)*0-(k>>2)*14,.8,1.6,.4,'#a09786');baum(-10,7,1.3);return 18;};
  const reis=()=>{for(let a=0;a<3;a++)for(let b=0;b<2;b++){const x=(a-1)*13,z=(b-.5)*14;q(G.bl,'l',x,-T/m,z,12.2,T/m+.7,13,'#6b6440',0,1);q(G.bl,undefined,x,0,z,11,.95,11.8,R()<.6?'#5f7a72':'#77854a',0,1);}bau(24,0,10,6.5,3.8,1.57);return 28;};
  const terr=()=>{for(let k=0;k<5;k++){q(G.bl,'m',0,-T/m,-k*5.2+9,38-k*3,T/m+1.2+k*1.3,5.4,'#8d8470',0,1);q(G.bl,'l',0,1+k*1.3,-k*5.2+9,36-k*3,.9,4,pick(['#6f7a42','#848045','#5f6c3c']),0,1);}bau(24,4,9,6,3.4,1.57);return 27;};
  const S={eu_ant:[acker,acker,wein,wein,obst,hof,hof,weide,ofen,bruch,graeber],eu_ma:[acker,acker,acker,obst,hof,hof,weide,weide,muehle,kapelle,bruch],eu_nz:[acker,acker,wein,obst,hof,hof,weide,muehle,muehle,kapelle,ofen],orient:[acker,acker,obst,obst,hof,weide,ofen,graeber,wein],nord:[acker,acker,weide,weide,hof,weide],
    ostasien_cn:[reis,reis,reis,hof,obst,ofen,acker],ostasien_jp:[reis,reis,reis,hof,obst,terr],suedost:[reis,reis,reis,hof,obst],indien:[acker,reis,hof,obst,weide,ofen],afrika:[acker,acker,weide,weide,hof],habescha:[terr,acker,terr,weide,hof],steppe:[weide,weide,weide],meso:[terr,acker,acker,hof],anden:[terr,terr,terr,weide],nordam:[acker,acker]}[stil]||[acker,hof],N=[5,11,17][n-1],occ=o.occ||[];
  let k=0;const v0=Math.floor(R()*S.length);for(let t=0;t<N*5&&k<N;t++){const f=S[(v0+k)%S.length],w=f===graeber?tor[Math.floor(R()*tor.length)]:R()*6.2832,dw=Math.min(...tor.map(g=>Math.abs(Math.atan2(Math.sin(w-g),Math.cos(w-g)))));if(f!==graeber&&dw<.19)continue;
    const d=f===graeber?(n===3?64:n===2?40:22):[26,28,30][n-1]+R()*[24,42,62][n-1],c=am(w,d*m);if(occ.some(q2=>(c[0]-q2[0])**2+(c[1]-q2[1])**2<(q2[2]+25*m)**2))continue;X=c[0];Z=c[1];Y=-w+(f===graeber?0:1.5708+(R()-.5)*.5);const r=f();occ.push([X,Z,r*m]);k++;}}
// Festungsteile für Städte außerhalb des Mittelmeerbaukastens (v342): ring(w,d) = Punkt d Meter vor der Mauer, tor = Torrichtungen, wh = Mauerhöhe in Metern
function festRing(o){const{P,L,R,m,ring,tor,fc,wh,col,dach,holz}=o,FC=k=>!!fc&&fc.includes(k);if(!fc)return;const am=(w,t)=>tor.some(g=>Math.abs(Math.atan2(Math.sin(w-g),Math.cos(w-g)))<t),G=UMG||(umlandForm(),UMG);const T=.05/m;
  const q=(g,k,p,y,a,b,c,cl,ry,w)=>{P(g,p[0],y*m,p[1],a*m,b*m,c*m,cl,ry||0);const t=L[L.length-1];t.k=k;if(w)t.w=1;},N=96;
  if(FC('G')||FC('W')||FC('P'))for(let k=0;k<N;k++){const w0=k/N*6.2832,w1=(k+1)/N*6.2832,wm=(w0+w1)/2;if(am(wm,.075))continue;if(FC('P')){for(let j=0;j<3;j++){const p=ring(w0+(j+R()*.6)/3*(w1-w0),8+(j%2)*4+R());q(G.ko,'h',p,1.6,.6,3.8,.6,'#8a6d48',R());}continue;}
    for(const[d,y,b,c,kk]of[[5.5,.75,2.4,'#8d7c5a','l'],[11,.55,8.6,FC('W')?'#7fa9b8':'#4a3d2a',FC('W')?0:'l'],[16.5,.8,2.6,'#8d7c5a','l']]){const A=ring(w0,d),Z=ring(w1,d),l=Math.hypot(Z[0]-A[0],Z[1]-A[1])/m;q(G.bl,kk,[(A[0]+Z[0])/2,(A[1]+Z[1])/2],-T,l*1.06,T+y,b,c,-Math.atan2(Z[1]-A[1],Z[0]-A[0]),1);}}
  if(o.bau)for(let k=0;k<48;k++){const w0=k/48*6.2832,w1=(k+1)/48*6.2832;if(am((w0+w1)/2,.07))continue;const A=ring(w0,0),Z=ring(w1,0),l=Math.hypot(Z[0]-A[0],Z[1]-A[1])/m,p=[(A[0]+Z[0])/2,(A[1]+Z[1])/2];q(G.bl,holz?'h':'m',p,-T,l*1.04,T+wh,FC('D')?5:3,col,-Math.atan2(Z[1]-A[1],Z[0]-A[0]));}
  if(FC('S')||FC('K')||FC('F'))for(let k=0;k<14;k++){const w=(k+.5)/14*6.2832;if(am(w,.14))continue;const p=ring(w,0),a=ring(w+.02,0),ry=-Math.atan2(a[1]-p[1],a[0]-p[0]),b=FC('K')?10.5:7,h=wh+(FC('S')?8:5);q(G.bl,holz?'h':'m',p,-T,b,T+h,b,col,ry);if(FC('S'))q(G.wa,holz?'h':0,p,h,b*1.3,3.4,b*1.3,dach,ry);else if(FC('K')){q(G.bl,'h',p,h,1.6,2.4,6,'#5d4830',ry+.6);q(G.bl,'h',p,h+1.6,6.5,.7,.7,'#6d5538',ry+.6);}else q(G.ko,'h',p,h+1.4,1.6,3,1.6,'#d08030');}
  if(FC('B')||FC('T'))for(const g of tor){const dw=FC('B')?.05:.035;for(const s2 of[-1,1]){const p=ring(g+s2*dw,FC('B')?3:1),a=ring(g+s2*dw+.02,FC('B')?3:1),ry=-Math.atan2(a[1]-p[1],a[0]-p[0]),b=FC('B')?11:7.5,h=wh+(FC('B')?8:4);q(G.bl,holz?'h':'m',p,-T,b,T+h,b,col,ry);q(G.wa,holz?'h':0,p,h,b*1.25,3.6,b*1.25,dach,ry);}}
  if(FC('R')||FC('H')||FC('D'))for(let k=0;k<48;k++){const w0=k/48*6.2832,w1=(k+1)/48*6.2832;if(am((w0+w1)/2,.1))continue;const A=ring(w0,0),Z=ring(w1,0),l=Math.hypot(Z[0]-A[0],Z[1]-A[1])/m,p=[(A[0]+Z[0])/2,(A[1]+Z[1])/2],ry=-Math.atan2(Z[1]-A[1],Z[0]-A[0]);if(FC('R'))q(G.wa,holz?'h':0,p,wh+2.2,l*1.04,2.4,7,dach,ry);else if(FC('H'))q(G.bl,holz?'h':'m',p,wh-1,l*1.03,4.2,holz?1.4:4,col,ry);else{const pd=ring((w0+w1)/2,3);q(G.bl,holz?'l':'m',pd,-T,l*1.06,T+wh*.55,5,holz?'#666644':col,ry);}}
  if(FC('Z')){const c=ring(tor[0]+.5,0),p=[c[0]*.6,c[1]*.6];q(G.bl,holz?'h':'m',p,-T,34,T+8,30,col,.2);q(G.bl,holz?'h':'m',p,-T,17,T+23,17,col,.2);q(G.wa,holz?'h':0,p,23,20,6,20,dach,.2);for(const a of[-1,1])for(const b of[-1,1]){const e=[p[0]+(a*17*Math.cos(.2)+b*15*Math.sin(.2))*m,p[1]+(-a*17*Math.sin(.2)+b*15*Math.cos(.2))*m];q(G.bl,holz?'h':'m',e,-T,7,T+14,7,col,.2);}}}
const nordRad=(v,w,k)=>k*(1+.1*Math.sin(2*w+v*1.9)+.055*Math.sin(3*w+v*2.7+1)+.03*Math.sin(5*w+v*2));
const NORDG={};function nordDorf(n,v,fc,lh){if(n<2)fc='';const key=n+'_'+v+(fc?'_'+fc:'')+(lh?'_l':'');if(NORDG[key])return NORDG[key];
  let sd=n*1009+v*7717+11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)];
  const hl=[.088,.062,.049][n-1],m=hl/14,HY=1.4,RD=[.41,.41,.45][n-1],T=.05,L=[],D=[],occ=[],cyl=new THREE.CylinderGeometry(1,1,1,8,1,true),dach=new THREE.ConeGeometry(1,1,8,1,true),busch=KST.krone(new THREE.IcosahedronGeometry(1,0)),box=PG.box;
  const mk=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();return g;},a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.4,1,0],f=[.4,1,0],first=mk([a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e]);
  const w0=[-.5,0,.5],w1=[.5,0,.5],w2=[.5,0,-.5],w3=[-.5,0,-.5],o0=[-.5,1,.16],o1=[.5,1,.16],o2=[.5,1,-.16],o3=[-.5,1,-.16],wall=mk([w0,w1,o1,w0,o1,o0,o0,o1,o2,o0,o2,o3,w2,w3,o3,w2,o3,o2]);
  const P=(g,x,y,z,sx,sy,sz,col,ry)=>L.push(part(g,x,y*HY,z,sx,sy*HY,sz,col,ry||0)),lok=(x,z,ry,dx,dz)=>{const co=Math.cos(ry),si=Math.sin(ry);return[x+dx*co+dz*si,z-dx*si+dz*co];};
  const REET=['#7d6e50','#8a7957','#6e6147','#96845f','#655a45'],WAND=['#8d7c60','#7a6a50','#9b8a6c','#6a563e'];
  const frei=(x,z,r)=>{if(occ.some(q=>(x-q[0])**2+(z-q[1])**2<(r+q[2])**2))return false;occ.push([x,z,r]);return true;};
  const rund=(x,z,r)=>{const h=2.1*m;P(cyl,x,(h-T)/2,z,r,h+T,r,pick(WAND));P(dach,x,h+r*.52,z,r*1.34,r*1.04,r*1.34,pick(REET),R()*6);};
  const lang=(x,z,l,ry)=>{const t=l*.44,h=2.2*m;const w=pick(WAND);P(box,x,(h-T)/2,z,l,h+T,t,w,ry);P(first,x,h*.86,z,l*1.12,t*.72,t*1.42,pick(REET),ry);L[L.length-1].wc=w;
    const o=lok(x,z,ry,(R()-.5)*l*.5,t*.51);D.push(part(KST.tuer,o[0],0,o[1],1.3*m,1.7*m*HY,1,'#33261a',ry));D.push(part(box,x,(h*.86+t*.72)*HY+.2*m,z,l*1.02,.45*m*HY,.6*m,'#4f4230',ry));
    if(R()<.4){const q=lok(x,z,ry,l*.62,t*.2);D.push(part(box,q[0],.6*m*HY,q[1],2.4*m,1.2*m*HY,1.3*m,pick(['#6d5538','#7b6242']),ry+R()));}};
  const speicher=(x,z,ry)=>{for(const[dx,dz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const o=lok(x,z,ry,dx*1.4*m,dz*1.2*m);P(box,o[0],.8*m,o[1],.5*m,1.8*m,.5*m,'#4a3a28');}P(box,x,2.6*m,z,3.8*m,2*m,3.2*m,'#75624a',ry);P(first,x,3.5*m,z,4.8*m,2.2*m,4.4*m,pick(REET),ry);};
  const zaun=(x,z,ry,l,t)=>{for(const[dx,dz,rr,q]of[[0,-.5,0,l],[0,.5,0,l],[-.5,0,1,t],[.5,0,1,t]]){const o=lok(x,z,ry,dx*l,dz*t);P(box,o[0],.3*m,o[1],q,1.3*m,.35*m,'#5d4c36',ry+rr*1.5708);}};
  // Halle des Fürsten mit Hof, sonst das größte Haus des Weilers
  if(n>1){const l=(n===3?34:26)*m;lang(0,0,l,.35);zaun(0,0,.35,l*1.7,l*1.15);const o=lok(0,0,.35,l*.6,l*.36);speicher(o[0],o[1],.35);const o2=lok(0,0,.35,-l*.62,l*.3);rund(o2[0],o2[1],4*m);occ.push([0,0,l*.98]);}else{lang(0,0,24*m,.4);zaun(0,0,.4,38*m,27*m);occ.push([0,0,22*m]);const N=30;for(let k=0;k<N;k++){const w=(k+.5)/N*6.2832,d=Math.abs(Math.atan2(Math.sin(w-1.5708),Math.cos(w-1.5708)));if(d<.24||Math.abs(w-4.4)<.2)continue;const q=RD*nordRad(v,w,1.12);P(box,Math.cos(w)*q,1.1*m,Math.sin(w)*q*.94,q*6.2832/N*1.04,2.4*m,.7*m,k%2?'#5b4933':'#66523a',Math.PI/2-w);}for(let k=0;k<4;k++){const w=.9+k*1.45+R()*.4,q=RD*1.32;zaun(Math.cos(w)*q,Math.sin(w)*q*.94,w,(13+R()*8)*m,(10+R()*5)*m);}}// v332: Flechtzaun ums Dorf, Viehpferche davor
  // Höfe: Haupthaus, Nebenhaus oder Speicher, manchmal eingezäunt; Wege bleiben als Gassen frei
  const nh=[24,40,135][n-1];for(let t=0,k=0;k<nh&&t<nh*26;t++){const w=R()*6.283,rr=(n===1?Math.pow(R(),.7):Math.sqrt(R()))*RD*.9*nordRad(v,w,1),x=Math.cos(w)*rr,z=Math.sin(w)*rr*.94;if(n>1&&(Math.abs(Math.sin(w-1.5708))*rr<4*m&&Math.sin(w)>0||Math.abs(Math.sin(w+.6))*rr<3*m))continue;
    const ry=Math.atan2(x,z)+(R()-.5)*.7,q=lh?.5+R()*.5:R();/* lh: Völkerwanderung, Langhäuser statt Rundhütten */if(q<.5){const r=(3.3+R()*1.9)*m;if(!frei(x,z,r*1.42))continue;rund(x,z,r);}else if(q<.86){const l=(lh?13+R()*9:11+R()*7)*m;if(!frei(x,z,l*(lh?.46:.52)))continue;lang(x,z,l,ry+1.57);if(R()<.3){const o=lok(x,z,ry+1.57,0,l*.5);zaun(o[0],o[1],ry+1.57,l*.9,l*.55);}}else{if(!frei(x,z,3.6*m))continue;speicher(x,z,ry);}k++;}
  for(let k=0,t=0;k<n*9&&t<300;t++){const w=R()*6.283,rr=Math.sqrt(R())*RD*1.05,x=Math.cos(w)*rr,z=Math.sin(w)*rr;if(!frei(x,z,2*m))continue;k++;if(k%3===0)P(dach,x,1.6*m,z,1.7*m,3.2*m,1.7*m,'#8d7b4e');else P(busch,x,2.6*m,z,2.6*m,3.4*m,2.6*m,pick(['#48523a','#515a3e','#3f4a35']),R()*3);}
  // Erdwall mit Palisade ab Stadtgröße; nach Süden ein Zangentor mit Torhaus
  if(n>1){const N=n===3?44:34,rw=k=>{const w=k/N*6.2832,q=nordRad(v,w,1.09);return[Math.cos(w)*RD*q,Math.sin(w)*RD*q*.94];},wh=(n===3?4.6:3.4)*m;
    for(let k=0;k<N;k++){const A=rw(k),Z=rw(k+1),mw=(k+.5)/N*6.2832,tor=Math.abs(Math.atan2(Math.sin(mw-1.5708),Math.cos(mw-1.5708)))<3.2/N,l=Math.hypot(Z[0]-A[0],Z[1]-A[1]),ry=-Math.atan2(Z[1]-A[1],Z[0]-A[0]),mx=(A[0]+Z[0])/2,mz=(A[1]+Z[1])/2;if(tor)continue;
      P(wall,mx,-T*.4,mz,l*1.12,wh+T*.4,wh*2.9,pick(['#5f6242','#666644','#6b6549']),ry);P(box,mx,wh+1.1*m,mz,l*1.02,3*m,.7*m,k%2?'#5b4933':'#66523a',ry);if(k%6===2){P(box,A[0],wh+2.2*m,A[1],3.6*m,6*m,3.6*m,'#5a4832',ry);P(first,A[0],wh+5*m,A[1],5*m,2.2*m,5*m,pick(REET),ry);}}
    const zt=RD*nordRad(v,1.5708,1.09)*.94;for(const s2 of[-1,1]){P(box,s2*5.4*m,3*m,zt,4*m,9*m,5*m,'#5a4832');P(first,s2*5.4*m,7.4*m,zt,5.6*m,2.6*m,6.6*m,pick(REET));P(wall,s2*6.4*m,-T*.4,zt+6*m,13*m,wh*.9+T*.4,6*m,'#5f6242',1.5708);}P(box,0,6*m,zt,8*m,1.6*m,3.4*m,'#5a4832');}
  festRing({P,L,R,m,fc,ring:(w,d)=>{const k=RD*nordRad(v,w,1.09)+d*m;return[Math.cos(w)*k,Math.sin(w)*k*.94];},tor:[1.5708],wh:n===3?7:5.6,col:'#66523a',dach:REET[1],holz:1});
  stadtUmland({P,L,R,m,n,am:(w,d)=>{const k=RD*nordRad(v,w,1.09)+d;return[Math.cos(w)*k,Math.sin(w)*k*.95];},tor:[1.5708,4.4],stil:'nord',wand:WAND,dach:REET,stroh:1,wk:'h',dh:.8});
  const nB=KST.basis(L);for(const t of D){t.k='h';L.push(t);}
  const g=mergeParts(L),po=g.attributes.position,co=g.attributes.color;teileFertig(g,L,m,t=>t.geo===busch?'l':t.geo===wall?'l':'h');KST.farbe(g,L);g.userData.basis=nB;g.setDrawRange(0,nB);
  for(let k=0;k<po.count;k++){const q=(.6+.4*clamp(po.getY(k)/(7*m*HY),0,1))*1.16;co.setXYZ(k,Math.min(1,co.getX(k)*q),Math.min(1,co.getY(k)*q),Math.min(1,co.getZ(k)*q));}g.computeBoundingSphere();[cyl,dach,busch,first,wall].forEach(q=>q.dispose());return NORDG[key]=g;}
