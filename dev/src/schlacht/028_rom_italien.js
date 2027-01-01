/* ========== Rom / Italien ========== */
/* Dachaufbau: Turmzimmer an einer hinteren Ecke, mit eigenem Dach – bricht die Kastenform */
function aufbau(w,d,y,o,s){const a=w*.42,b=d*.42,h=2.7;wo(s*(w/2-a/2),y,-d/2+b/2,0,()=>{if(DET===2)fernRing(a,b,0,h,o,null);else ringsum(a,b,(L,i)=>wandF(L,0,h,i===2?[]:[[L/2-.35,1.25,.7,.85,'f']],o,null));
  if(s>0)walm(a,b,h,Math.min(a,b)*.22,o,.45);else pult(a,b,h,b*.2,o,.4);});}
/* Atriumhaus: Außenmauern, nach innen geneigte Dächer um die Dachöffnung, Läden beiderseits der Tür */
function atrium(w,d,o,p){const h=p.h||3.5,hh=h+.85,ow=w*.30,od=d*.28,so={h:p.so||1.1,c:o.sockel};
  if(DET===2){fernRing(w,d,0,hh,o,so);}else ringsum(w,d,(L,i)=>{let oe=[];if(i===0){const tx=L/2-.65;oe.push([tx,.14,1.3,2.45,'t']);const lb=Math.min(2.1,tx-.7);if(p.laeden&&lb>1){oe.unshift([tx-lb-.4,.12,lb,2.25,'l']);if(p.laeden>1)oe.push([tx+1.7,.12,lb,2.25,'l']);else oe.push([L-1.2,2.35,.55,.6,'f']);}else oe.unshift([.8,2.3,.5,.6,'f']),oe.push([L-1.3,2.3,.5,.6,'f']);}
      else oe=reihe(L,2.25,i===2?2:1+(L>6.2),.45,.55);wandF(L,0,hh,oe,o,so);
      if(i===0){kasten('putz',-.04,hh-.02,-.12,L+.04,hh+.14,.08,mal(o.putz,.82),'u');if(p.vordach)vordach(.1,L-.1,3.05,.75,o,0);}else if(!DET)kasten('putz',0,hh-.02,-.1,L,hh+.08,.04,mal(o.putz,.8),'u');});
  /* Dächer: von den Außenmauern hinab zur Öffnung */
  const X=w/2+.06,Z=d/2+.06,a=ow/2,b=od/2,yo=hh+.02,yi=h-.1,zz=-d*.04;
  flaeche([a,yi,zz+b],[-a,yi,zz+b],[-X,yo,Z],[X,yo,Z],o);flaeche([-a,yi,zz-b],[a,yi,zz-b],[X,yo,-Z],[-X,yo,-Z],o);
  flaeche([a,yi,zz-b],[a,yi,zz+b],[X,yo,Z],[X,yo,-Z],o);flaeche([-a,yi,zz+b],[-a,yi,zz-b],[-X,yo,-Z],[-X,yo,Z],o);
  if(DET<2){for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])grat([s*a,yi,zz+t*b],[s*X,yo,t*Z],o,.09);wo(0,0,zz,0,()=>ringsum(ow,od,(L)=>quad(o.wand,0,0,L,yi,mal(o.sockel,.8),0,[.3,.3,.6,.6])));
    boden('stein',-a,zz-b,a,zz+b,.1,[.5,.46,.4]);boden('glas',-a*.55,zz-b*.55,a*.55,zz+b*.55,.14,[1,1.2,1.3]);
    if(!DET)for(const s of[-1,1])for(const t of[-1,1])saeule(s*(a-.16),0,zz+t*(b-.16),yi,.11,o,STEIN);}
  else boden('glas',-a,zz-b,a,zz+b,yi-.3,[.7,.6,.5]);
  if(p.turm)aufbau(w,d,hh-.5,o,p.turm);
  if(!DET&&p.krug){dolium(-w/2+.5,d/2+.32,.9);dolium(-w/2+.95,d/2+.26,.7);}}
/* Mietshaus: 3–4 Geschosse, Läden unten, Holzbalkon, wahlweise Portikus (Erdgeschoss zurückgesetzt) */
function insula(w,d,o,p){const eg=3.3,og=2.75,n=p.og,H=eg+n*og,so={h:1.15,c:o.sockel},port=p.portikus?1.15:0,oz=Object.assign({},o,{wand:p.ziegel?'fachwand':o.wand,putz:p.ziegel?[.82,.84,.82]:o.putz});
  if(DET===2){fernRing(w,d,0,H,o,so);if(port)for(const x of[-w/2+.2,0,w/2-.2])saeule(x,0,d/2+.03,eg-.3,.2,o,STEIN);}
  else ringsum(w,d,(L,i)=>{let oe=[];const nl=Math.max(2,Math.round(L/2.2)),g=L/nl;
      if(i===0){const tu=p.tuer%nl;for(let k=0;k<nl;k++)oe.push(k===tu?[g*k+g/2-.5,.14,1.0,2.4,'t']:[g*k+.25,.12,g-.5,2.5,'l']);
        const unten=()=>wandF(L,0,eg,oe,oz,port?null:{h:1.0,c:o.sockel});
        if(port){wo(0,0,-port,0,unten);q4('holz',[0,eg,-port],[L,eg,-port],[L,eg,0],[0,eg,0],K.UV('holz',L,port),mal(o.holz,.6));for(const x of[0,L])q4(o.wand,[x,0,-port],[x,0,0],[x,eg,0],[x,eg,-port],K.UV(o.wand,port,eg),mal(o.putz,.8));
          for(let k=0;k<=nl;k++){const x=Math.min(L-.22,Math.max(.22,g*k));if(p.pfeiler)kasten(oz.wand,x-.24,0,-.42,x+.24,eg-.28,.0,mal(oz.putz,.95),'ou');else saeule(x,0,-.22,eg-.28,.19,o,STEIN);}kasten('holz',0,eg-.3,-.36,L,eg-.02,-.04,o.holz);}
        else{unten();if(p.vordach)vordach(.1,L-.1,eg-.05,.7,o,0);}}
      else wandF(L,0,eg,i===2?[[L*.3,.14,.95,2.2,'t'],[L*.68,1.6,.6,.8,'f']]:reihe(L,1.8,1,.5,.7),o,so);
      for(let e=0;e<n;e++){const y=eg+e*og,m=i===0?nl:Math.max(1,Math.round(L/2.6)),gross=e===0&&i===0;oe=reihe(L,y+(e===n-1?1.0:.95),m,gross?.8:e===n-1?.52:.68,gross?1.25:e===n-1?.7:1.05);
        if(i%2&&e%2)oe=oe.slice(0,1);o.gitter=e===n-1;wandF(L,y,y+og,oe,o,null);o.gitter=0;
        if(i!==1&&i!==3&&DET<2){if(DET)quad('putz',0,y-.06,L,y+.07,mal(o.putz,.7),.03);else kasten('putz',0,y-.05,-.02,L,y+.07,.05,mal(o.putz,.8),'h');}}
      if(!DET&&K.fein)FEIN.gesims(L,H,o.putz);
      if(i===0&&p.balkon)for(const e of p.balkon)balkon(e[1]*L,e[2]*L,eg+e[0]*og+.06,o,e[3]);
      if(i===0&&!DET&&n>2){const y=eg+og*.9;kasten('holz',L*.2,y+1.9,.02,L*.2+.03,y+1.95,.6,o.holz);kasten('stoff',L*.2-.25,y+1.2,.5,L*.2+.3,y+1.9,.52,lin(wahl(['#b7a88a','#8d6a52','#77807a'])));}});
  if(p.dach==='walm')walm(w,d,H,Math.min(w,d)*.17,o,.4);else if(p.dach==='pult')pult(w,d,H,d*.16,o,.45);else if(p.dach==='giebel')sattelG(w,d,H,w*.19,o,.4,.3);else sattel(w,d,H,d*.19,o,.6);
  if(p.turm)aufbau(w,d,H,o,p.turm);
  if(!DET&&p.krug){dolium(w/2-.5,d/2-.5*port+.1,.9);}}
/* Werkstatt / Bude: ein Geschoss, breite Öffnung, Pult- oder Satteldach, Ofen und Krüge */
function werkstatt(w,d,o,p){const h=p.h||3.1,so={h:.9,c:o.sockel};
  if(DET===2)fernRing(w,d,0,h,o,so);else ringsum(w,d,(L,i)=>{wandF(L,0,h,i===0?(L>4.6?[[.45,.12,L*.46,2.35,'l'],[L*.62,.14,1.0,2.2,'t']]:[[.4,.12,L-1.9,2.3,'l'],[L-1.25,.14,.85,2.1,'t']]):i===2?[[L*.6,1.7,.5,.55,'f']]:reihe(L,1.8,1,.45,.55),o,so);
    if(i===0&&p.markise){const x0=.3,x1=L*.66;q4('stoff',[x0,2.25,1.0],[x1,2.25,1.0],[x1,2.75,0],[x0,2.75,0],[[0,0],[(x1-x0)/1.2,0],[(x1-x0)/1.2,.9],[0,.9]],p.markise);for(const x of[x0+.05,x1-.05])kasten('holz',x-.035,0,.9,x+.035,2.27,.97,o.holz,'ou');}});
  if(p.dach==='sattel')sattel(w,d,h,d*.2,o);else if(p.dach==='giebel')sattelG(w,d,h,w*.21,o,.3,.3);else if(p.dach==='walm')walm(w,d,h,Math.min(w,d)*.2,o);else pult(w,d,h,d*.2,o);
  if(!DET){dolium(w/2-.35,d/2+.3);if(p.holz2)for(let i=0;i<5;i++)kasten('holz',-w/2+.15,.02+i*.09,d/2+.1+(i%2)*.04,-w/2+1.5,.1+i*.09,d/2+.3+(i%2)*.04,mal(o.holz,zw(.8,1.4)));}}
/* ========== Griechisch / punisch / östlich ========== */
/* Geschlossener Kubus mit wenigen kleinen Fenstern */
function kubus(w,d,y1,o,fe,tuer,x=0,zz=0){const so={h:p0.so,c:o.sockel};
  if(DET===2){fernRing(w,d,0,y1,o,so,x,zz);return;}
  ringsum(w,d,(L,i)=>{const et=Math.max(1,Math.round(y1/3.1)),eh=y1/et;for(let e=0;e<et;e++){let oe=[];const n=fe[i]||0;
      if(e===0&&tuer&&i===0){const tx=L*tuer-.55;oe=[[tx,.14,1.1,2.2,'t']];if(L>4.5)oe=tuer<.5?oe.concat([[L*.74,1.75,.45,.55,'f']]):[[L*.2,1.75,.45,.55,'f']].concat(oe);}
      else if(n&&(e>0||i!==0))oe=reihe(L,e*eh+(e?1.15:1.85),e?n:1,e===et-1&&et>1?.55:.42,e?.75:.5);o.gitter=e===0;wandF(L,e*eh,(e+1)*eh,oe,o,e===0?so:null);o.gitter=0;}},x,zz);}
const p0={so:.7};
function wuerfel(w,d,o,p){const h=p.h||3.2;kubus(w,d,h,o,p.fe||[0,1,1,1],p.tuer||.3);flach(-w/2,-d/2,w/2,d/2,h,o);
  if(p.haube){const a=w*.42,b=d*.4;wo(-w/2+a/2,h,-d/2+b/2,0,()=>{if(DET===2)fernRing(a,b,0,1.9,o,null);else ringsum(a,b,(L,i)=>wandF(L,0,1.9,i===0?[[L*.5-.4,0,.8,1.7,'t']]:[],o,null));flach(-a/2,-b/2,a/2,b/2,1.9,o,.18);});}
  if(p.laube&&DET<2){const x0=w*.02,x1=w/2-.3,z0=-d*.1,z1=d/2-.3;for(const x of[x0,x1])for(const q of[z0,z1])kasten('holz',x-.05,h,q-.05,x+.05,h+2,q+.05,o.holz,'ou');for(let q=z0;q<=z1+.01;q+=(z1-z0)/5)kasten('holz',x0-.15,h+2,q-.04,x1+.15,h+2.07,q+.04,o.holz);boden('stroh',x0,z0,x1,z1,h+2.09,[.8,.75,.55]);}
  if(p.treppe&&DET<2)wo(w/2,0,0,Math.PI/2,()=>{for(let i=0;i<9;i++)kasten('stein',-d/2+.3+i*.32,0,0,-d/2+.62+i*.32,(i+1)*h/9,.34,mal(STEIN,.9),'h');});
  if(!DET&&p.krug){dolium(-w/2+.4,d/2+.28,.9);dolium(w/2-.4,d/2+.25,.65);}}
/* Zweigeschossiger Bau mit zurückgesetztem Obergeschoss (Dachterrasse) */
function stufe2(w,d,o,p){const h=3.2,H=p.h||6.0,dd=d*.6;kubus(w,d,h,o,[0,1,1,1],.3);flach(-w/2,-d/2,w/2,d/2,h,o,.55);
  wo(p.seite?-w*.17:0,h,-d/2+dd/2,0,()=>{const ww=p.seite?w*.66:w;if(DET===2)fernRing(ww,dd,0,H-h,o,null);else ringsum(ww,dd,(L,i)=>wandF(L,0,H-h,i===0?[[L*.18,0,.9,2.0,'t'],[L*.66,.95,.55,.75,'f']]:reihe(L,1.1,1,.5,.65),o,null));
    if(p.dach==='ziegel')sattel(ww,dd,H-h,dd*.18,o,.3);else flach(-ww/2,-dd/2,ww/2,dd/2,H-h,o);});
  if(!DET&&p.krug){dolium(w/2-.4,d/2+.28,.85);}}
/* Hofhaus: Flügel um einen Hof, zur Straße nur Mauer und Tür; wahlweise mit Säulenumgang (Peristyl) */
function hofhaus(w,d,o,p){const h=p.h||3.2,hw=p.h2||h,tw=p.tief||Math.min(2.6,w*.36),mh=2.7,so={h:.7,c:o.sockel};
  const fl=(x,zz,a,b,hoe,dachart,fe,tu)=>wo(x,0,zz,0,()=>{kubus(a,b,hoe,o,fe,tu);if(dachart==='z'){const laengs=a>=b;wo(0,0,0,laengs?0:Math.PI/2,()=>sattel(laengs?a:b,laengs?b:a,hoe,Math.min(a,b)*.2,o,.28,.08));}else flach(-a/2,-b/2,a/2,b/2,hoe,o,.4);});
  const bt=Math.min(3,d*.4);fl(0,-d/2+bt/2,w,bt,hw,p.dach,[2,1,1,1],p.peri?0:.3);                              // hinterer Trakt
  fl(-w/2+tw/2,bt/2,tw,d-bt,h,p.dach,[0,0,0,1],0);                                                              // linker Flügel
  if(p.u)fl(w/2-tw/2,bt/2,tw,d-bt,h,p.dach,[0,1,0,0],0);
  const x0=-w/2+tw,x1=p.u?w/2-tw:w/2,z0=-d/2+bt,z1=d/2;boden('erde',x0,z0,x1,z1,.08,[1.05,.95,.8]);
  /* Hofmauer mit Tor */
  if(DET===2){quad('fachwand',x0,0,x1,mh,o.putz,z1-.02);if(!p.u)wo(w/2,0,z1,Math.PI/2,()=>quad('putz',0,0,d-bt,mh,o.putz));}
  else{const mauer=(L,oe)=>{wandF(L,0,mh,oe,o,so);wo(L,0,-.3,Math.PI,()=>wandF(L,0,mh,[],o,null));kasten('putz',-.02,mh,-.34,L+.02,mh+.1,.04,mal(o.putz,.8),'u');};
    wo(x0,0,z1,0,()=>mauer(x1-x0,x1-x0>1.8?[[(x1-x0)/2-.6,.05,1.2,2.2,'t']]:[]));if(!p.u)wo(w/2,0,z1,Math.PI/2,()=>mauer(d-bt,[]));}
  if(p.peri&&DET<2){const cx=x1-x0,n=Math.max(2,Math.round(cx/1.3));for(let i=0;i<=n;i++)saeule(x0+.25+i*(cx-.5)/n,0,z0+.9,2.45,.13,o);kasten('stein',x0,2.45,z0+.75,x1,2.68,z0+1.05,MARMOR);flaeche([x0,2.7,z0+1.2],[x1,2.7,z0+1.2],[x1,3.05,z0],[x0,3.05,z0],o);}
  if(!DET){dolium((x0+x1)/2+.6,z0+1.5,1);dolium(x0+.4,z1-.7,.8);if(p.brunnen)wo((x0+x1)/2,0,(z0+z1)/2+.3,0,()=>{rohr('stein',.5,.48,.6,10,STEIN,1,0);boden('glas',-.3,-.3,.3,.3,.5,[.8,1,1.1]);});}}
/* Flaches Ziegeldach (griechisch) */
function ziegelhaus(w,d,o,p){const h=p.h||3.3;kubus(w,d,h,o,p.fe||[1,1,1,1],p.tuer||.3);
  if(p.dach==='giebel')sattelG(w,d,h,w*.17,o,.35,.3);else if(p.dach==='walm')walm(w,d,h,Math.min(w,d)*.16,o);else if(p.dach==='pult')pult(w,d,h,d*.15,o,.4);else sattel(w,d,h,d*.17,o,.4,.2);
  if(p.galerie)wo(-w/2,0,d/2,0,()=>balkon(.15,w-.15,h*.52,o,0));
  if(p.vordach)wo(-w/2,0,d/2,0,()=>vordach(.2,w*.6,2.85,.8,o,1));
  if(!DET&&p.krug){dolium(w/2-.4,d/2+.28,.95);}}
/* Hohes punisches Haus: 3 Geschosse, Flachdach */
function hochhaus(w,d,o,p){const H=p.h||9.2;kubus(w,d,H,o,[2,1,1,1],p.tuer||.3);flach(-w/2,-d/2,w/2,d/2,H,o,.7);
  if(DET<2){ringsum(w,d,(L,i)=>{if(!DET)for(const e of[1,2])kasten('putz',0,e*H/3-.06,-.02,L,e*H/3+.06,.05,mal(o.putz,.78),'h');});}
  if(p.balkon)wo(-w/2,0,d/2,0,()=>balkon(w*.18,w*.82,H*2/3+.1,o,p.balkon>1));
  if(p.haube)wo(w*.18,H,-d*.2,0,()=>{if(DET===2)fernRing(w*.45,d*.45,0,2,o,null);else ringsum(w*.45,d*.45,(L,i)=>wandF(L,0,2,i===0?[[L/2-.4,0,.8,1.75,'t']]:[],o,null));flach(-w*.225,-d*.225,w*.225,d*.225,2,o,.2);});}
/* ========== Kelten und Germanen: Pfostenhaus ========== */
function pfosten(w,d,o,p){const h=p.h||1.9,hh=Math.min(w,d)*(p.steil||.58),ow=Object.assign({},o,{wand:'fachwand',putz:p.lehm?[1.15,1.05,.9]:[.95,.86,.7]});
  if(DET===2){ringsum(w,d,L=>quad('fachwand',0,0,L,h,ow.putz,0,[.8,.8,.5,.5]));}
  else ringsum(w,d,(L,i)=>{wandF(L,0,h,i===0?[[L*(p.tuer||.5)-.55,0,1.1,1.75,'t']]:[],ow,null);const n=Math.max(2,Math.round(L/1.6));for(let k=0;k<n;k++){const x=L*k/n;kasten('holz',x-.09,0,-.05,x+.09,h+.05,.1,mal(o.holz,zw(.8,1.15)),DET?'hou':'u');}kasten('holz',0,h-.07,-.02,L,h+.09,.08,o.holz,'h');});
  const od=Object.assign({},o,{dm:'stroh',dach:p.alt?[.80,.76,.62]:[1.05,.96,.74]});
  if(p.walm)walm(w,d,h+.05,hh,od,.45);else if(p.giebel)sattelG(w,d,h+.05,hh,Object.assign(od,{wand:'fachwand',putz:ow.putz}),.45,.3);else sattel(w,d,h+.05,hh,Object.assign(od,{wand:'fachwand',putz:ow.putz}),.5,.3);
  if(!DET){for(let i=0;i<5;i++)kasten('holz',w/2-1.5,.02+i*.1,d/2+.12+(i%2)*.05,w/2-.15,.11+i*.1,d/2+.34+(i%2)*.05,mal(o.holz,zw(.9,1.5)));dolium(-w/2+.45,d/2+.28,.7);}}
/* ========== Tempel und Hallen ========== */
function giebelfeld(w,y,hh,zz,col,o){const s=K.MASS.putz;col=[.90,.82,.66];q4('putz',[-w/2,y,zz],[w/2,y,zz],[0,y+hh,zz],[0,y+hh,zz],[[0,0],[w/s,0],[w/2/s,hh/s],[w/2/s,hh/s]],col);
  if(o.farbig&&DET<2)q4('putz',[-w*.36,y+.14,zz+.02],[w*.36,y+.14,zz+.02],[0,y+hh*.74,zz+.02],[0,y+hh*.74,zz+.02],[[0,0],[1,0],[.5,.5],[.5,.5]],[.24,.33,.42]);
  if(DET<2)for(const s of[-1,1])q4('putz',[s*w/2,y,zz+.12],[0,y+hh,zz+.12],[0,y+hh+.24,zz+.12],[s*(w/2+.3),y+.06,zz+.12],[[0,0],[1,0],[1,.2],[0,.2]],MARMOR);}
function gebaelk(x0,z0,x1,z1,y,o){kasten('putz',x0,y,z0,x1,y+.45,z1,MARMOR,DET?'u':'');kasten('stein',x0+.04,y+.45,z0+.04,x1-.04,y+.95,z1-.04,STEIN,'uo');
  if(o.farbig&&DET<2){wo((x0+x1)/2,0,(z0+z1)/2,0,()=>ringsum(x1-x0-.08,z1-z0-.08,L=>{for(let q=.25;q<L-.35;q+=.95){quad('putz',q,y+.48,q+.32,y+.92,[.17,.26,.36],.012);quad('putz',q+.32,y+.48,q+.95>L?L:q+.95,y+.92,[.46,.19,.12],.008);}}));}
  kasten('stein',x0-.22,y+.95,z0-.22,x1+.22,y+1.12,z1+.22,MARMOR,DET===2?'u':'');
  if(!DET&&HAUS.kit.fein)FEIN.gebaelk(x0,z0,x1,z1,y);return y+1.12;}
/* Podiumstempel (römisch): hohes Podium, Freitreppe nur vorn, tiefe Vorhalle */
function podium(o,p){const w=p.w,d=p.d,ph=p.ph||2.2,sh=p.sh||6.2,r=p.r||.45,zv=d/2-3.4;/* Vorderkante Podium */
  kasten('stein',-w/2,0,-d/2,w/2,ph,zv,STEIN,'u');kasten('stein',-w/2-.2,0,-d/2-.2,w/2+.2,.35,zv+.2,mal(STEIN,.85),'u');kasten('stein',-w/2-.18,ph-.22,-d/2-.18,w/2+.18,ph+.02,zv+.18,MARMOR,DET===2?'u':'');
  const ns=DET===2?3:10,tb=w*.62;for(let i=0;i<ns;i++){const y=ph*(ns-i)/ns,zz=zv+i*(3.1/ns);kasten('stein',-tb/2,0,zz,tb/2,y,zz+3.1/ns,mal(STEIN,.96+.08*(i%2)),'uh');}
  for(const s of[-1,1])kasten('stein',s*tb/2,0,zv,s*(tb/2+.8),ph,d/2-.3,STEIN,'uh');
  const cw=w-1.5,cz1=zv-d*.34,cz0=-d/2+.7,cl=cz1-cz0;
  wo(0,ph,(cz0+cz1)/2,0,()=>{if(DET===2)ringsum(cw,cl,L=>quad('putz',0,0,L,sh,[.95,.88,.72],0));else ringsum(cw,cl,(L,i)=>{const oz=Object.assign({},o,{wand:'putz',putz:[.98,.9,.73],farbe:lin('#5c4a2c')});wandF(L,0,sh,i===0?[[L/2-1.1,0,2.2,3.9,'t']]:[],oz,{h:1.5,c:[.55,.27,.19]});if(i)for(let q=1.3;q<L-.5;q+=2.1)kasten('stein',q-.22,0,-.03,q+.22,sh,.08,STEIN,'ou');});});
  const n=p.n||4,xa=w/2-.6,zf_=zv-.55;for(let i=0;i<n;i++){const x=-xa+2*xa*i/(n-1);saeule(x,ph,zf_,sh,r,o);}for(const s of[-1,1])for(let q=1;zf_-q*2.3>cz1-.3;q++)saeule(s*xa,ph,zf_-q*2.3,sh,r,o);
  const y=gebaelk(-w/2+.1,-d/2+.2,w/2-.1,zv-.1,ph+sh,o),hh=w*.17,L=d/2-.2+zv-.1;
  wo(0,0,(zv-.1-d/2+.2)/2,0,()=>{const tl=zv-.1+d/2-.2;sattelDach(w+.3,tl+.3,y,hh,o);giebelfeld(w,y,hh-.08,tl/2,STEIN,o);giebelfeld(w,y,hh-.08,-tl/2,STEIN,o);});
  if(!DET){kasten('stein',-.3,y+hh,zv-.5,.3,y+hh+.5,zv-.1,mal(STEIN,.8));for(const s of[-1,1])wo(s*(tb/2+.4),ph,d/2-.75,0,()=>{kasten('stein',-.28,0,-.28,.28,.6,.28,MARMOR,'u');wo(0,.6,0,0,()=>rohr('glas',.14,.22,.35,8,[2.2,2.4,1.7],1));});}}
/* Ziegeldach mit First längs z (ohne Wandgiebel) */
function sattelDach(w,l,y,hh,o){const x=w/2+.15,z0=-l/2,z1=l/2;flaeche([x,y,z1],[x,y,z0],[0,y+hh,z0],[0,y+hh,z1],o);flaeche([-x,y,z0],[-x,y,z1],[0,y+hh,z1],[0,y+hh,z0],o);grat([0,y+hh,z0],[0,y+hh,z1],o);}
/* Ringhallentempel (griechisch): drei Stufen, Säulen ringsum, Farbreste */
function ringhalle(o,p){const w=p.w,d=p.d,sh=p.sh||5.6,r=p.r||.44,nx=p.nx||6,nz=p.nz||9;
  for(let i=0;i<3;i++)kasten('stein',-w/2+i*.32,i*.32,-d/2+i*.32,w/2-i*.32,(i+1)*.32,d/2-i*.32,mal(STEIN,.9+.07*i),'u');
  const y0=.96,xa=w/2-1.4,za=d/2-1.4;for(let i=0;i<nx;i++){const x=-xa+2*xa*i/(nx-1);saeule(x,y0,za,sh,r,o);saeule(x,y0,-za,sh,r,o);}for(let k=1;k<nz-1;k++){const q=-za+2*za*k/(nz-1);saeule(-xa,y0,q,sh,r,o);saeule(xa,y0,q,sh,r,o);}
  const cw=w-5,cl=d-6.4;wo(0,y0,0,0,()=>ringsum(cw,cl,(L,i)=>{if(DET===2){quad('putz',0,0,L,sh,[.9,.82,.66]);return;}const oz=Object.assign({},o,{wand:'putz',putz:[.95,.86,.68],farbe:lin('#4a4030')});wandF(L,0,sh,i===0?[[L/2-.9,0,1.8,3.6,'t']]:[],oz,{h:1.1,c:[.55,.26,.18]});}));
  const y=gebaelk(-xa-r*1.3,-za-r*1.3,xa+r*1.3,za+r*1.3,y0+sh,o),hh=(xa+r)*.34,l=2*(za+r*1.3);
  sattelDach(2*(xa+r*1.3)+.3,l+.4,y,hh,o);giebelfeld(2*(xa+r*1.3),y,hh-.08,l/2,STEIN,o);giebelfeld(2*(xa+r*1.3),y,hh-.08,-l/2,STEIN,o);
  if(!DET)for(const[x,q,h]of[[0,l/2,hh],[0,-l/2,hh],[-xa-r,l/2,0],[xa+r,l/2,0],[-xa-r,-l/2,0],[xa+r,-l/2,0]])wo(x,y+h,q,0,()=>rohr('stein',.28,.04,.7,7,[.8,.7,.55],1,.08));}
/* Säulenhalle (Portikus, Stoa) */
function stoa(o,p){const w=p.w,d=p.d,sh=p.sh||4.2,n=Math.round(w/2.1);
  kasten('stein',-w/2,0,-d/2,w/2,.22,d/2,mal(STEIN,.85),'u');kasten('stein',-w/2+.3,.22,-d/2,w/2-.3,.44,d/2-.35,STEIN,'u');
  const oz=Object.assign({},o,{wand:'putz'});wo(-w/2+.3,0,-d/2+.5,0,()=>{const L=w-.6;if(DET===2)quad('putz',0,0,L,sh+1.2,oz.putz);else wandF(L,0,sh+1.25,reihe(L,1.6,Math.round(L/4),1.0,1.7).map(q=>(q[4]='t',q[1]=.44,q[3]=2.6,q)),oz,{h:1.7,c:o.sockel});});
  wo(w/2-.3,0,-d/2+.1,Math.PI,()=>{if(DET===2)quad('putz',0,0,w-.6,sh+1.2,oz.putz);else wandF(w-.6,0,sh+1.25,[],oz,{h:1,c:o.sockel});});
  for(let i=0;i<=n;i++)saeule(-w/2+.75+i*(w-1.5)/n,.44,d/2-.75,sh,.3,o);
  for(const s of[-1,1]){const x=s*(w/2-.3),sm=K.MASS.putz;q4('putz',[x,0,d/2-.9],[x,0,-d/2+.5],[x,sh+1.25,-d/2+.5],[x,sh+.44,d/2-.9],[[0,0],[d/sm,0],[d/sm,(sh+1.2)/sm],[0,sh/sm]],o.putz);}
  kasten('stein',-w/2+.3,sh+.44,d/2-1.05,w/2-.3,sh+.95,d/2-.45,MARMOR);if(o.farbig&&DET<2)quad('putz',-w/2+.3,sh+.66,w/2-.3,sh+.8,[.46,.19,.12],d/2-.44);
  flaeche([-w/2,sh+.95,d/2-.15],[w/2,sh+.95,d/2-.15],[w/2,sh+2.0,-d/2+.15],[-w/2,sh+2.0,-d/2+.15],o);grat([-w/2,sh+2,-d/2+.15],[w/2,sh+2,-d/2+.15],o);}
/* ========== Kataloge: [Kennung, Breite, Tiefe, Klasse 1|2|3, Funktion, Sonderform] ========== */
const KAT={
  rom:[['atrium klein',6.4,6.2,1,atrium,{laeden:1,krug:1}],['atrium läden',8.2,6.8,1,atrium,{laeden:2,vordach:1}],['atrium geschlossen',7.4,6.6,1,atrium,{h:3.9,so:1.4,krug:1,turm:1}],
    ['werkstatt pult',4.6,4.6,1,werkstatt,{holz2:1}],['bude markise',5.6,4.8,1,werkstatt,{dach:'sattel',markise:lin('#8a6a45')}],['haus giebel',4.4,5.2,1,werkstatt,{dach:'giebel',h:3.4}],['domus walm',7.6,6.2,1,werkstatt,{dach:'walm',h:3.8,markise:lin('#7a4a38')}],
    ['insula schmal',4.8,6.2,2,insula,{og:2,tuer:0,dach:'giebel',turm:-1,balkon:[[0,.08,.92,0]]}],['insula balkon',6.6,6.6,2,insula,{og:2,tuer:1,balkon:[[0,.04,.96,1]],krug:1}],['insula portikus',8.0,6.8,2,insula,{og:2,tuer:2,portikus:1,dach:'walm',turm:1}],
    ['haus zweigeschossig',5.6,6.0,2,insula,{og:1,tuer:1,vordach:1,dach:'walm',krug:1}],['insula ziegel',7.2,6.6,2,insula,{og:2,tuer:0,ziegel:1,portikus:1,pfeiler:1,balkon:[[1,.55,.95,0]]}],['haus pult',6.4,5.8,2,insula,{og:1,tuer:2,dach:'pult',turm:-1,balkon:[[0,.1,.55,1]]}],
    ['insula vier',7.0,7.0,3,insula,{og:3,tuer:1,balkon:[[0,.04,.96,0],[1,.3,.7,0]],dach:'walm'}],['insula vier portikus',8.4,7.0,3,insula,{og:3,tuer:0,turm:1,portikus:1,pfeiler:1,ziegel:1,balkon:[[1,.05,.6,0]]}]],
  ost:[['würfel klein',4.2,4.2,1,wuerfel,{h:2.9,krug:1}],['würfel treppe',5.4,5.0,1,wuerfel,{h:3.2,treppe:1,tuer:.65}],['dachkammer',6.4,5.8,1,wuerfel,{haube:1,krug:1}],['dachlaube',7.4,6.0,1,wuerfel,{laube:1,h:3.4,fe:[0,2,1,2]}],
    ['hofhaus',7.2,6.8,1,hofhaus,{}],['hofhaus ziegel',8.4,7.0,1,hofhaus,{dach:'z',u:1,brunnen:1}],['ziegelhaus giebel',4.8,5.6,1,ziegelhaus,{dach:'giebel',tuer:.65,krug:1}],['ziegelhaus lang',7.4,5.0,1,ziegelhaus,{vordach:1}],
    ['terrassenhaus',5.6,6.0,2,stufe2,{krug:1}],['terrasse ziegel',7.4,6.6,2,stufe2,{dach:'ziegel',seite:1}],['ziegelhaus galerie',6.4,6.2,2,ziegelhaus,{h:5.9,galerie:1,dach:'walm',krug:1}],['peristylhaus',8.4,7.2,2,hofhaus,{h:3.4,h2:5.8,peri:1,u:1,dach:'z',tief:2.2}],
    ['hofhaus hoch',6.8,6.8,2,hofhaus,{h:3.2,h2:6.0}],['würfel zwei',5.0,5.4,2,hochhaus,{h:6.0}],['punisch hoch',5.2,6.0,3,hochhaus,{h:8.8,balkon:1,haube:1}],['punisch breit',7.2,6.6,3,hochhaus,{h:9.2,balkon:2,tuer:.7}]],
  kelt:[['hütte',4.2,4.2,1,pfosten,{walm:1,h:1.7}],['haus giebel',4.8,5.8,1,pfosten,{giebel:1,lehm:1}],['wohnhaus',6.4,5.2,1,pfosten,{tuer:.3}],['wohnhaus walm',7.6,5.6,1,pfosten,{walm:1,alt:1,lehm:1}],['speicher',4.6,5.0,1,pfosten,{giebel:1,h:2.2,alt:1}],['langhaus',8.6,5.8,1,pfosten,{tuer:.4,h:2.1}],
    ['großes haus',7.0,6.4,2,pfosten,{h:2.8,steil:.66,lehm:1}],['halle',8.6,7.0,2,pfosten,{h:3.1,walm:1,steil:.62}]]};
/* Tempel und Hallen je Bauweise: [Kennung, Breite, Tiefe, Funktion, Sonderform] */
const BAUTEN={rom:{tempel:['podiumtempel',11,18,podium,{w:11,d:18,n:4}],tempel2:['kleiner tempel',8,13,podium,{w:8,d:13,n:4,sh:4.6,ph:1.6,r:.34}],halle:['portikus',19,6.4,stoa,{w:19,d:6.4}]},
  ost:{tempel:['ringhallentempel',13,20,ringhalle,{w:13,d:20}],tempel2:['antentempel',8,13,podium,{w:8,d:13,n:4,sh:4.4,ph:.9,r:.36}],halle:['stoa',21,6.4,stoa,{w:21,d:6.4}]},
  kelt:{tempel:['große halle',11,17,pfosten,{h:3.3,giebel:1,steil:.6}],tempel2:['versammlungshaus',9,9,pfosten,{h:2.8,walm:1,steil:.62}],halle:['langhaus',17,7,pfosten,{h:2.4,walm:1,lehm:1,steil:.55}]}};
/* Putzfarben je Bauweise (acht, wie HPUTZ im Spiel): warm, verblasst, kein reines Weiß */
const PUTZ={rom:['#d8d2c4','#c49a5c','#a9654e','#b9b6ac','#d2ae78','#948a76','#c58e74','#dedacd'],ost:['#cec2a6','#bfa67c','#b4936c','#c6bba0','#c9b085','#a98f70','#d2c8b0','#bba98a'],kelt:['#b7a27c','#a89270','#bca986','#9d8a6c','#b09a74','#a5906e','#bba47e','#ad9a78']}
  ,putz=(bau,i)=>{const c=new THREE.Color(PUTZ[bau][((i%8)+8)%8]).convertSRGBToLinear();return[c.r*1.12,c.g*1.12,c.b*1.12];};
/* Kultur der Verteidiger → Bauweise */
function bauweise(kultur,orient){const k=kultur||'';if(/kelt|german|brit|nord|slaw|thrak/.test(k))return'kelt';if(orient||/griech|punisch|aegypt|semit|pers|arab|berber|kaukas|iberisch|steppe|habesch/.test(k))return'ost';return'rom';}
function ein(bau,i,fn,p,w,d){const o={wand:'putz',putz:[1,1,1],holz:HOLZ[i%4],farbe:FARBE[(i*3+1)%4],dach:DACH[(i*3)%4],sockel:SOCKEL[(bau==='rom'?[1,0,3,2,4,1,3,5,2,1,4,3,0,2,4]:[4,2,4,1,4,2,4,3])[i%(bau==='rom'?15:8)]],farbig:bau==='ost'};
  const G=[];for(let q=0;q<3;q++){DET=q;K.DET=q;K.sd=900+i*7919;K.leer();K.W=q<2?1+i*.7:0;fn(o,p,w,d);const m=K.netz();G.push(m.geometry);}DET=0;K.DET=0;K.W=0;return G;}
/* Eigene Musterhäuser für HAUS.stadt. L-Einträge: Haus {x,y,z,ry,b,t,h,c}, Bauwerk {kirche:1,art:'tempel'|'tempel2'|'halle',bw,bd,…} */
function stadt(L,Z,bau,spaet){bilder(bau);const art={},BT=spaet?spaetBauten(bau):BAUTEN[bau];let vf=-1;
  return fernSchatten(HAUS.stadt(L,Z,{bau(mu){K.material();
      KAT[bau].forEach(([name,w,d,g,fn,p],i)=>mu.push({name,w,d,g,G:ein(bau,i,(o,p)=>fn(w,d,o,p),p,w,d)}));
      let j=40;if(BT.verfallen){vf=mu.length;BT.verfallen.forEach(([v,fn])=>mu.push({name:'verfallen',w:6.2,d:6,g:8,G:ein(bau,60+v,fn,{v},6.2,6)}));}
      for(const a in BT){if(a==='verfallen'||!L.some(h=>h.art===a))continue;const[name,w,d,fn,p]=BT[a];art[a]=mu.length;mu.push({name,w,d,g:9,k:1,G:ein(bau,j++,(o,p)=>{o.sockel=SOCKEL[1];fn===pfosten?fn(w,d,o,p):fn(o,p);},p,w,d)});}},
    wahl(h,i,mu){if(h.kirche){const k=art[h.art]!=null?art[h.art]:Object.values(art)[0],m=mu[k];h.s=Math.max(.45,Math.min(1.3,Math.min(h.bw/m.w,h.bd/m.d)));return k;}
      if(vf>=0&&ht(i,31,7)<.11){h.yk=1;return vf+(i&1);}   // Spätantike: jedes neunte Haus steht leer
      if(h.mod!=null)return h.mod;   // Ansichtsseite: bestimmtes Muster
      if(h.liste){let best=h.liste[0],bw=1e9;for(const k of h.liste){const m=mu[k],e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))*.6+ht(i,k,5)*.55;if(e<bw){bw=e;best=k;}}h.yk=h.yk0||1.1;return best;}   // Besuchsstadt: Häuser passend zum Viertel
      /* Zeilenhäuser höher als der Platzwert, damit die Stadt gegen die Mauer besteht; nur das Bild, Grundflächen bleiben */
      const r=ht(i,9,3),g=h.h>8.5?3:h.h>5.5?(r<(bau==='rom'?.55:.3)?3:2):h.h>4?(r<(bau==='rom'?.65:.45)?2:1):(r<.15?2:1),gm=bau==='kelt'?Math.min(2,g):g;h.yk=bau==='kelt'?1.05:1.12;let best=0,bw=1e9;mu.forEach((m,k)=>{if(m.g!==gm)return;const e=Math.abs(Math.log(m.w/h.b))+Math.abs(Math.log(m.d/h.t))*.6+ht(i,k,5)*.55;if(e<bw){bw=e;best=k;}});return best;}}),L.length);}
/* Die Fernstufe wirft selbst keinen Schatten; ein Netz aus Kästen mit Satteldach (im Haus verborgen) tut es für alle zusammen */
function fernSchatten(S,n){const P=[],v=(x,y,zz)=>[x,y,zz],tri=(a,b,c)=>P.push(...a,...b,...c),qd=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
  const A=v(-.5,0,.5),B=v(.5,0,.5),C=v(.5,0,-.5),D=v(-.5,0,-.5),E=v(-.5,.78,.5),F=v(.5,.78,.5),G=v(.5,.78,-.5),H=v(-.5,.78,-.5),R=v(-.5,1,0),Q=v(.5,1,0);
  qd(A,B,F,E);qd(B,C,G,F);qd(C,D,H,G);qd(D,A,E,H);qd(E,F,Q,R);qd(G,H,R,Q);tri(F,G,Q);tri(H,E,R);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const mat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}),im=new THREE.InstancedMesh(g,mat,n*2),fern=S.meshes.filter((_,i)=>i%3===2),box=new Map();
  if(SONNE_AN)nurSchatten(im);im.castShadow=true;im.receiveShadow=false;im.frustumCulled=false;im.count=0;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for(const m of fern){m.castShadow=false;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;box.set(m,new THREE.Matrix4().makeScale((b.max.x-b.min.x)*.82,b.max.y*.86,(b.max.z-b.min.z)*.82));}
  const tick=S.tick,weg=S.weg,M=new THREE.Matrix4();let sig='';
  S.tick=function(C){tick.call(this,C);let k=0,s='';for(const m of fern){const c=m.visible?m.count:0;s+=c+',';}const p=C.position;s+=(p.x|0)+','+(p.z|0);if(s===sig)return;sig=s;
    for(const m of fern)if(m.visible)for(let i=0;i<m.count;i++){M.fromArray(m.instanceMatrix.array,i*16).multiply(box.get(m));M.toArray(im.instanceMatrix.array,16*k++);}im.count=k;im.visible=k>0;im.instanceMatrix.needsUpdate=true;};
  S.weg=()=>{weg();g.dispose();mat.dispose();};S.meshes.push(im);return S;}
/* Bauteile und Muster für die Viertelbauten der Besuchsstadt (032_stadt_viertel.js) */
const helfer={det:()=>DET,bilder,ein,ringsum,wandF,fernRing,reihe,quad,boden,flaeche,grat,sattel,sattelG,walm,pult,flach,saeule,dolium,vordach,balkon,podium,stoa,sattelDach,giebelfeld,gebaelk,STEIN,MARMOR,SOCKEL,HOLZ,FARBE,DACH,HELL};
return{stadt,putz,bauweise,KAT,BAUTEN,schatten:fernSchatten,helfer};})();
/*<HAUSAN*/
/*WEHR>*/
/* Stadtmauer aus Bauteilen in echten Maßen (Meter), Mittelalter. Nutzt HAUS (Bilder, Material, Bauwerkzeug).
   Nur Bild: Lage, Wehrgangshöhe h, Tordurchfahrt und Turmstellen kommen vom Spiel. Im Schnitt ist z = Abstand von der Mauerlinie nach außen, y = Höhe über dem Boden. */
const WEHR=(()=>{
function bauen(o){const K=HAUS.kit;K.material();K.ERS=o.volk==='ru'?{stein:'holz',putz:'holz'}:null;const{h,Hb}=o,q4=K.q4,kasten=K.kasten,wo=K.wo,rein=K.rein;
  let sd=(o.saat|0)%2147483646+1;const z=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},zw=(a,b)=>a+(b-a)*z(),wahl=a=>a[Math.floor(z()*a.length)%a.length];K.saat((o.saat|0)%99991+7);
  const mal=(c,f)=>[c[0]*f,c[1]*f,c[2]*f],lin=s=>{const c=new THREE.Color(s).convertSRGBToLinear();return[c.r,c.g,c.b];};
  const ALB=9,fr=o.volk==='fr',en=o.volk==='en',it=o.volk==='it',es=o.volk==='es',al=o.volk==='al',nb=o.volk==='nb',po=o.volk==='po',ru=o.volk==='ru',by=o.volk==='byz',flachT=(by||o.sand)&&!(it||es||al),WM=al?'putz':'stein',ST=nb?[.92,.50,.38]:po?[.94,.66,.48]:ru?[.44,.29,.17]:al?[.86,.60,.38]:it?[.86,.64,.50]:es?[.88,.74,.52]:o.sand?[.98,.82,.58]:fr?[.93,.86,.70]:en?[.69,.69,.66]:by?[.88,.82,.70]:[.80,.755,.66],QU=ru?[.25,.16,.09]:nb?[.70,.40,.30]:po?[.56,.36,.28]:o.sand?[.66,.53,.36]:by?[.62,.33,.22]:[.36,.33,.27],FU=o.sand?[.70,.55,.36]:[.56,.50,.40],QP=[QU[0]*.47,QU[1]*.46,QU[2]*.44],HZ=lin('#8a7258'),HZD=lin('#4e3f30'),EI=[.035,.033,.032],DU=[.025,.022,.02];
  const SL=[.25,.50,.80],DACH=ru?[[.62,.46,.36],[.52,.40,.32],[.70,.52,.40],[.46,.38,.32],[.58,.44,.36],[.66,.50,.38]]:fr?[SL,[.29,.54,.82],SL,[.22,.45,.74],SL,[.31,.56,.84]]:en?[[.62,.66,.70],[.56,.60,.66],[1,.82,.72],[.66,.68,.68],[.56,.58,.64],[.90,.74,.66]]:it||es||al||nb||po?[[1.16,.84,.66],[1.04,.74,.58],[1.22,.92,.70],[1.10,.78,.60],[.96,.70,.56],[1.18,.88,.68]]:[[1.02,.86,.76],[.90,.78,.72],[1.08,.94,.82],[.78,.68,.64],[.56,.58,.64],[.96,.80,.68]];
  /* feine Streuung entlang der Mauer: unten dunkler und grünlich, unter Gesims Schatten, Wasserfahnen */
  const rau=(a,b)=>{const X=Math.floor(a),Y=Math.floor(b);let f=a-X,g=b-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const n=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v);};return(n(X,Y)*(1-f)+n(X+1,Y)*f)*(1-g)+(n(X,Y+1)*(1-f)+n(X+1,Y+1)*f)*g;};
  const ton=(s,y)=>{let k=.80+.30*rau(s*.23,y*.31)+.14*rau(s*1.1+9,y*.8);if(y<1.6)k*=.80+.125*Math.max(0,y);if(y>h-1.5&&y<h-.3)k*=1-.14*(y-h+1.5);if(y>2)k*=1-.30*Math.max(0,rau(s*1.7,.5)-.62)*2*Math.max(0,(y-2)/(h-2));return k;};
  /* ---------- Verlauf: Abschnitte als Strecken, an den Ecken weich gerundet ---------- */
  const SK=o.sek,n=SK.length,F=4.6;let s0=0;
  for(const q of SK){const dx=q.B[0]-q.A[0],dz=q.B[1]-q.A[1];q.L=Math.hypot(dx,dz);q.tx=dx/q.L;q.tz=dz/q.L;q.s0=s0;s0+=q.L;q.y=Hb((q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2);
    let nx=-q.tz,nz=q.tx;const mx=(q.A[0]+q.B[0])/2,mz=(q.A[1]+q.B[1])/2;if(nx*(o.innen?mx-o.innen[0]:0)+nz*(o.innen?mz-o.innen[1]:o.aus)<0){nx=-nx;nz=-nz;}q.sg=(-q.tz*nx+q.tx*nz)>0?1:-1;}
  SK.forEach((q,i)=>{q.vor=o.zu?SK[(i+n-1)%n]:SK[i-1];q.nach=o.zu?SK[(i+1)%n]:SK[i+1];});
  const C=(q,u)=>{let x=q.A[0]+q.tx*u,zz=q.A[1]+q.tz*u,tx=q.tx,tz=q.tz;const bez=(V,a,b,t)=>{const p0=[V[0]-a[0]*F,V[1]-a[1]*F],p2=[V[0]+b[0]*F,V[1]+b[1]*F],m=1-t;x=m*m*p0[0]+2*m*t*V[0]+t*t*p2[0];zz=m*m*p0[1]+2*m*t*V[1]+t*t*p2[1];tx=m*(V[0]-p0[0])+t*(p2[0]-V[0]);tz=m*(V[1]-p0[1])+t*(p2[1]-V[1]);const l=Math.hypot(tx,tz);tx/=l;tz/=l;};
    if(u<F&&q.vor)bez(q.A,[q.vor.tx,q.vor.tz],[q.tx,q.tz],.5+u/(2*F));else if(u>q.L-F&&q.nach)bez(q.B,[q.tx,q.tz],[q.nach.tx,q.nach.tz],(u-(q.L-F))/(2*F));return[x,zz,-tz*q.sg,tx*q.sg];};
  const P=(q,u,zz,y)=>{const c=C(q,u);return[c[0]+c[2]*zz,q.y+y,c[1]+c[3]*zz];};
  /* Viereck so wickeln, dass seine Vorderseite nach (nx,ny,nz) zeigt: falsch herum würde sich die Fläche selbst verschatten */
  const O4=(m,a,b,c,d,uv,col,ao,nx,ny,nz)=>{const x=b[0]-a[0],y=b[1]-a[1],w=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],W=d[2]-a[2];if((y*W-w*Y)*nx+(w*X-x*W)*ny+(x*Y-y*X)*nz<0)q4(m,b,a,d,c,[uv[1],uv[0],uv[3],uv[2]],col,ao&&[ao[1],ao[0],ao[3],ao[2]]);else q4(m,a,b,c,d,uv,col,ao);};
  /* Fläche im Schnitt (z0,y0)-(z1,y1) von u0 bis u1, Bild im festen Maßstab; sz: Blickrichtung senkrechter Flächen (+1 Feld, -1 Stadt) */
  const fl=(q,u0,u1,z0,y0,z1,y1,m,col,v0,dunkel,sz)=>{const c=C(q,(u0+u1)/2),steil=Math.abs(y1-y0)>Math.abs(z1-z0),s=sz||(z0+z1>=0?1:-1);const S=m==='pflaster'?3.2:m==='holz'?1.1:2.1,a=(q.s0+u0)/S,b=(q.s0+u1)/S,l=Math.hypot(z1-z0,y1-y0),va=(v0==null?y0:v0)/S,vb=va+l/S,st=(m==='stein'||al&&m==='putz')&&!dunkel;
    O4(m,P(q,u0,z0,y0),P(q,u1,z0,y0),P(q,u1,z1,y1),P(q,u0,z1,y1),[[a,va],[b,va],[b,vb],[a,vb]],col,st?[ton(q.s0+u0,y0),ton(q.s0+u1,y0),ton(q.s0+u1,y1),ton(q.s0+u0,y1)]:null,steil?c[2]*s:0,steil?0:1,steil?c[3]*s:0);};
  const quer=(q,u,z0,y0,z1,y1,m,col,s)=>{const c=C(q,u);O4(m,P(q,u,z0,y0),P(q,u,z1,y0),P(q,u,z1,y1),P(q,u,z0,y1),[[z0/2.1,y0/2.1],[z1/2.1,y0/2.1],[z1/2.1,y1/2.1],[z0/2.1,y1/2.1]],col,null,c[3]*q.sg*s,0,-c[2]*q.sg*s);};
  /* Quader, der der Kurve folgt */
  const kbox=(q,u0,u1,z0,z1,y0,y1,m,col,ohne='')=>{fl(q,u0,u1,z1,y0,z1,y1,m,col,null,0,1);if(!ohne.includes('h'))fl(q,u0,u1,z0,y0,z0,y1,m,mal(col,.92),null,0,-1);fl(q,u0,u1,z0,y1,z1,y1,m,mal(col,1.04),z0);if(!ohne.includes('e')){quer(q,u0,z0,y0,z1,y1,m,mal(col,.9),-1);quer(q,u1,z0,y0,z1,y1,m,mal(col,.9),1);}};
  /* unregelmäßiger Stein */
  const brocken=(c,a,b,d,col,m='stein')=>{const ry=z()*6.28,rx=zw(-.5,.5),rz=zw(-.5,.5),M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)),v=new THREE.Vector3(),E=[];for(let i=0;i<8;i++){v.set((i&1?.5:-.5)*a*zw(.55,1.25),(i&2?.5:-.5)*b*zw(.55,1.25),(i&4?.5:-.5)*d*zw(.55,1.25)).applyMatrix4(M);E.push([c[0]+v.x,c[1]+v.y,c[2]+v.z]);}
    const u=z(),w=z(),uv=[[u,w],[u+a/2.1,w],[u+a/2.1,w+b/2.1],[u,w+b/2.1]];for(const[i,j,k,l]of[[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2]])q4(m,E[i],E[j],E[k],E[l],uv,col);};
  /* ---------- Ein Stück Mauer: Fuß, Schaft, Gesims, Wehrgang ---------- */
  const scheiben=(a,b,w=1.45)=>{const k=Math.max(1,Math.round((b-a)/w)),L=[];for(let i=0;i<k;i++)L.push([a+(b-a)*i/k,a+(b-a)*(i+1)/k]);return L;};
  const aussen=(q,a,b,top)=>{ // Außenhaut bis zur Höhe top
    const Y=[[1.98,-1.6],[1.90,.35],[1.78,.47],[1.42,2.3],[1.40,2.3+(h-2.65)*.34],[1.40,2.3+(h-2.65)*.68],[1.40,h-.35]];for(let i=0;i<Y.length-1;i++){const[z0,y0]=Y[i];let[z1,y1]=Y[i+1];if(y0>=top)break;if(y1>top){z1=z0+(z1-z0)*(top-y0)/(y1-y0);y1=top;}fl(q,a,b,z0,y0,z1,y1,i<2?'stein':WM,i<2?mal(ST,.86):ST);}
    if(ru)for(let y=.4;y<top-.2;y+=.62)fl(q,a,b,y<2.3?1.80:1.412,y,y<2.3?1.80:1.412,y+.09,'holz',mal(ST,.5),null,1,1);
    if(al)for(let y=2.3;y<top-.2;y+=.95){fl(q,a,b,1.412,y,1.412,y+.05,'putz',mal(ST,.66),null,1,1);for(let u=a+.3;u<b-.2;u+=1.9)fl(q,u,u+.1,1.414,y+.22,1.414,y+.32,'holz',DU,null,1,1);}
    if(by)for(let y=2.7;y+.5<top;y+=1.9)fl(q,a,b,1.43,y,1.43,y+.42,'stein',QU);};   // Ziegelbänder, durchgehend wie an den Landmauern Konstantinopels
  const innenseite=(q,a,b)=>{fl(q,a,b,-1.58,-1.6,-1.48,.5,'stein',mal(ST,.8));fl(q,a,b,-1.48,.5,-1.38,h*.55,WM,mal(ST,.92));fl(q,a,b,-1.38,h*.55,-1.38,h-.18,WM,mal(ST,.92));fl(q,a,b,-1.56,h-.18,-1.56,h+.02,'stein',mal(QU,1.02));fl(q,a,b,-1.56,h-.18,-1.38,h-.18,'stein',mal(QU,.7),-1.4);};
  const kopf=(q,a,b)=>{ // Gesims, Gehweg, Brustwehr
    fl(q,a,b,1.40,h-.35,1.58,h-.25,'stein',mal(QU,.8),h-.45);fl(q,a,b,1.58,h-.25,1.58,h-.02,'stein',QU);fl(q,a,b,1.58,h-.02,1.45,h+.06,'stein',mal(QU,1.05),h-.02);fl(q,a,b,1.45,h+.06,1.45,h+.70,'stein',ST);
    fl(q,a,b,1.48,h+.70,.93,h+.80,'stein',mal(QU,1.04),0);fl(q,a,b,.95,h,.95,h+.80,'stein',mal(ST,.9),null,0,-1);fl(q,a,b,-1.56,h+.02,.95,h+.02,'pflaster',[.66,.62,.54],-1.5);};
  const mauer=(q,a,b)=>{for(const[u0,u1]of scheiben(a,b)){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);}
    // Sockelsteine: einzelne große Quader am Fuß, mal vorstehend, mal fehlend
    for(let u=a;u<b-.5;){const w=zw(.6,1.25);if(z()<.82)kbox(q,u,Math.min(b,u+w-.05),1.7,zw(1.99,2.08),-.4,zw(.3,.55),'stein',mal(QU,zw(.72,.98)),'h');u+=w;}};
  const zinne=(q,a,b,schlitz)=>{const t=h+.78,hh=h+zw(1.62,1.74),col=mal(ST,zw(.9,1.08)),m=(a+b)/2;
    if(it){const w=(b-a)*.34,y=t+.45;kbox(q,a,b,.95,1.45,t,y,'stein',col);for(const[u,s]of[[a,1],[b,-1]]){kbox(q,Math.min(u,u+s*w),Math.max(u,u+s*w),.95,1.45,y,hh+.12,'stein',col);for(const zz of[.95,1.45])q4('stein',P(q,u+s*w,zz,y),P(q,u+s*w*.0,zz,hh+.12),P(q,u,zz,hh+.55),P(q,u,zz,hh+.55),[[0,0],[.2,.1],[.1,.3],[.1,.3]],col);}return;}
    if(al||ru){const y=hh-.28;kbox(q,a,b,.95,1.45,t,y,'putz',col);const S_=[P(q,a,.92,y),P(q,b,.92,y),P(q,b,1.48,y),P(q,a,1.48,y)],T=P(q,m,1.2,y+.5);for(let k=0;k<4;k++)q4('putz',S_[k],S_[(k+1)%4],T,T,[[0,0],[.5,0],[.25,.3],[.25,.3]],mal(ST,k%2?1.08:.94));return;}
    kbox(q,a,b,.95,1.45,t,hh,'stein',col);
    // Abdeckstein als kleines Satteldach, leicht überstehend
    fl(q,a-.06,b+.06,1.53,hh,1.20,hh+.20,'stein',mal(QU,1.08),0);fl(q,a-.06,b+.06,.87,hh,1.20,hh+.20,'stein',mal(QU,.95),0);for(const[u,s]of[[a-.06,-1],[b+.06,1]]){const c=C(q,u);O4('stein',P(q,u,.87,hh),P(q,u,1.53,hh),P(q,u,1.2,hh+.2),P(q,u,1.2,hh+.2),[[0,0],[.3,0],[.15,.1],[.15,.1]],QU,null,c[3]*q.sg*s,0,-c[2]*q.sg*s);}
    if(schlitz){fl(q,m-.035,m+.035,1.462,t+.12,1.462,hh-.14,'stein',DU,null,1);for(const s of[-1,1])kbox(q,m+s*.09-.05,m+s*.09+.05,1.44,1.485,t+.08,hh-.1,'stein',mal(QU,1.05),'h');}};
  const zinnen=(q,a,b)=>{const L=b-a,k=Math.max(1,Math.round(L/2.35)),p=L/k,br=Math.min(1.6,p-.9);for(let i=0;i<k;i++){const m=a+(i+.5)*p;zinne(q,m-br/2,m+br/2,i%2===(k%2?0:1));}};
  /* ---------- Schmuck des Abschnitts ---------- */
  const pfeiler=(q,u)=>{const w=zw(.55,.75),top=h*zw(.52,.72),za=zw(2.25,2.45),c=mal(ST,zw(.88,1.02));
    fl(q,u-w,u+w,za+.15,-1.2,za,1.0,'stein',c);const ym=top*.55,zm=za-.1;fl(q,u-w,u+w,za,1.0,zm,ym,'stein',c);fl(q,u-w,u+w,zm,ym,zm-.24,ym+.28,'stein',mal(QU,1.02));fl(q,u-w,u+w,zm-.24,ym+.28,za-.36,top,'stein',c);fl(q,u-w,u+w,za-.36,top,1.4,top+.95,'stein',mal(QU,1.05));
    for(const s of[-1,1]){const c_=C(q,u),dx=c_[3]*q.sg*s,dz=-c_[2]*q.sg*s;O4('stein',P(q,u+s*w,1.4,-1.2),P(q,u+s*w,za+.15,-1.2),P(q,u+s*w,za,1.0),P(q,u+s*w,1.4,1.0),[[0,0],[.5,0],[.45,1],[0,1]],mal(c,.85),null,dx,0,dz);O4('stein',P(q,u+s*w,1.4,1.0),P(q,u+s*w,za,1.0),P(q,u+s*w,za-.36,top),P(q,u+s*w,1.4,top+.95),[[0,.5],[.45,.5],[.4,top/2.1],[0,top/2.1+.45]],mal(c,.85),null,dx,0,dz);
      }
    // Abschlussstein auf der Schräge
    kbox(q,u-w-.06,u+w+.06,za-.44,za-.30,top-.02,top+.14,'stein',mal(QU,1.02));};
  const flicken=(q)=>{const u=zw(1.5,q.L-4),y=zw(2.6,Math.max(2.8,h-3)),ziegel=z()<.15,c=ziegel?[1.05,.9,.76]:mal(ST,z()<.5?1.14:.88);for(let r=0,k=3+(z()*4|0);r<k;r++){const a=u+zw(-.7,.8),b=a+zw(.35,2.2),yy=y+r*.3;if(yy+.3<h-.5)fl(q,a,b,1.425,yy,1.425,yy+.3,ziegel?'ziegel':'stein',mal(c,zw(.9,1.1)),null,1);}};
  const schartenWand=(q,u,y)=>{const H1=y+zw(.85,1.15),c=C(q,u),tx=c[3]*q.sg,tz=-c[2]*q.sg,w=mal(ST,zw(.96,1.12));fl(q,u-.035,u+.035,1.412,y,1.412,H1,'stein',DU,null,1,1);
    for(const s of[-1,1]){O4('stein',P(q,u+s*.035,1.41,y),P(q,u+s*.14,1.53,y),P(q,u+s*.14,1.53,H1),P(q,u+s*.035,1.41,H1),[[0,0],[.1,0],[.1,.5],[0,.5]],mal(ST,.55),null,-s*tx*.8+c[2]*.6,0,-s*tz*.8+c[3]*.6);kbox(q,u+s*.2-.06,u+s*.2+.06,1.40,1.53,y,H1,'stein',w,'h');}
    kbox(q,u-.29,u+.29,1.40,1.55,H1,H1+.19,'stein',mal(w,1.04),'h');kbox(q,u-.28,u+.28,1.40,1.57,y-.14,y,'stein',mal(w,.95),'h');};
  const innenPfeiler=(q,u)=>{kbox(q,u-.35,u+.35,-1.75,-1.3,-1.2,h-.22,'stein',mal(ST,.9),'');};
  /* Hurde: hölzerner Wehrerker vor der Brustwehr, mit Schindeldach */
  const hurde=(q,a,b)=>{const c=mal(HZ,zw(.8,1.15));for(let u=a+.2;u<b;u+=1.15){kbox(q,u-.09,u+.09,1.3,2.5,h-.02,h+.18,'holz',mal(HZD,1.1));q4('holz',P(q,u,1.4,h-.95),P(q,u,1.5,h-1.05),P(q,u,2.35,h-.02),P(q,u,2.2,h-.02),[[0,0],[0,.1],[1,.1],[1,0]],HZD);q4('holz',P(q,u-.07,1.4,h-.95),P(q,u+.07,1.4,h-.95),P(q,u+.07,2.28,h-.02),P(q,u-.07,2.28,h-.02),[[0,0],[0,.14],[1,.14],[1,0]],HZD);
      kbox(q,u-.07,u+.07,2.36,2.5,h+.18,h+2.02,'holz',HZD);}
    for(const[u0,u1]of scheiben(a,b,1.15)){fl(q,u0,u1,1.45,h+.18,2.55,h+.18,'holz',mal(c,.9),0);
      for(let k=0;k<4;k++){const x0=u0+(u1-u0)*k/4+.012,x1=u0+(u1-u0)*(k+1)/4-.012,cc=mal(c,zw(.72,1.18)),offen=k===1;fl(q,x0,x1,2.5,h+.02,2.5,h+(offen?.85:1.88+zw(-.06,0)),'holz',cc);if(offen)fl(q,x0,x1,2.5,h+1.45,2.5,h+1.88,'holz',cc);}
      kbox(q,u0,u1,2.5,2.56,h+.55,h+.68,'holz',HZD,'he');kbox(q,u0,u1,2.34,2.52,h+1.88,h+2.02,'holz',HZD,'he');}
    for(const u of[a,b])fl(q,u,u+.02,2.5,h+.2,2.5,h+1.9,'holz',c);for(const u of[a,b]){q4('holz',P(q,u,1.45,h+.8),P(q,u,2.5,h+.8),P(q,u,2.5,h+1.9),P(q,u,1.45,h+1.9),[[0,0],[1,0],[1,1],[0,1]],mal(c,.8));}
    dachstreifen(q,a-.25,b+.25,2.85,h+1.92,.75,h+3.0,wahl([[.62,.46,.34],[.5,.42,.36],[.85,.66,.52]]));};
  /* Ziegelreihen entlang der Kurve von der Traufe (z0,y0) zum First (z1,y1) */
  const dachstreifen=(q,a,b,z0,y0,z1,y1,col)=>{const l=Math.hypot(z1-z0,y1-y0),R=Math.max(2,Math.round(l/.24)),SC=scheiben(a,b,1.6),P2=(u,t,he)=>P(q,u,z0+(z1-z0)*t,y0+(y1-y0)*t+he);
    for(let r=0;r<R;r++){const t0=r/R,t1=Math.min(1,(r+1)/R+.025),vv=Math.floor(z()*6)/6,c=mal(col,zw(.9,1.08));for(const[u0,u1]of SC){const U0=u0/2.1,U1=u1/2.1;O4('ziegel',P2(u0,t0,.05),P2(u1,t0,.05),P2(u1,t1,0),P2(u0,t1,0),[[U0,vv+.02],[U1,vv+.02],[U1,vv+.15],[U0,vv+.15]],c,null,0,1,0);q4('ziegel',P2(u0,t0,.0),P2(u1,t0,.0),P2(u1,t0,.05),P2(u0,t0,.05),[[U0,vv],[U1,vv],[U1,vv+.02],[U0,vv+.02]],mal(c,.4));}}
    for(const[u0,u1]of SC){O4('holz',P2(u0,0,-.05),P2(u1,0,-.05),P2(u1,1,-.05),P2(u0,1,-.05),[[u0,0],[u1,0],[u1,l],[u0,l]],mal(HZD,.9),null,0,-1,0);kbox(q,u0,u1,z1-.09,z1+.09,y1-.04,y1+.1,'ziegel',mal(col,.7),'e');}};
  /* überdachter Wehrgang: Pfosten hinter der Brustwehr und am Innenrand */
  const gang=(q,a,b)=>{for(let u=a+.15;u<b;u+=(b-a-.3)/Math.max(1,Math.round((b-a)/2.6))){kbox(q,u-.09,u+.09,.72,.9,h,h+2.45,'holz',HZD);kbox(q,u-.09,u+.09,-1.45,-1.27,h,h+2.45,'holz',HZD);kbox(q,u-.07,u+.07,-1.5,.95,h+2.32,h+2.48,'holz',mal(HZD,1.15));}
    const c=wahl(DACH);dachstreifen(q,a-.2,b+.2,1.75,h+2.2,-.25,h+3.6,c);dachstreifen(q,a-.2,b+.2,-1.95,h+2.3,-.25,h+3.6,mal(c,.92));};
  /* ---------- Schäden ---------- */
  const glocke=x=>Math.max(0,1-x*x);
  const angeschlagen=(q,stufe,a,b)=>{const L=q.L,ti=stufe===1?.34:.86,br=stufe===1?.30:.43,off=zw(0,9);
    for(const[u0,u1]of scheiben(a,b,.85)){const e=((u0+u1)/2-L/2)/(L*br),dip=glocke(e)>0?h*ti*Math.pow(glocke(e),.8)*(.75+.5*rau(u0*1.3+off,stufe)):0;
      if(dip<.3){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);if(z()<.55)zinne(q,u0+.05,u0+1.2,0);continue;}
      const yt=Math.max(.5,Math.round((h-dip)/.3)*.3),zk=stufe===1?.55:.15;aussen(q,u0,u1,yt);innenseite(q,u0,u1);
      fl(q,u0,u1,zk,yt-.05,yt<2.3?1.55:1.4,yt,'stein',mal(FU,.95),0,1);fl(q,u0,u1,zk,yt-.05,zk,h,'stein',mal(FU,zw(.72,.92)),null,1);fl(q,u0,u1,-1.56,h+.02,zk,h+.02,'pflaster',[.55,.5,.43],-1.5);
      quer(q,u0,zk,yt-.3,1.4,yt,'stein',mal(FU,.7),1);quer(q,u1,zk,yt-.3,1.4,yt,'stein',mal(FU,.7),-1);
      for(let i=0;i<2;i++)brocken(P(q,zw(u0,u1),zw(zk,1.3),yt+zw(0,.2)),zw(.2,.5),zw(.15,.32),zw(.2,.45),mal(z()<.5?ST:FU,zw(.8,1.15)));
      for(let i=0;i<3;i++)brocken(P(q,zw(u0,u1),zk+zw(-.05,.1),zw(yt,h-.1)),zw(.18,.4),zw(.18,.36),zw(.2,.35),mal(FU,zw(.75,1.2)));}
    halde(q,L*(stufe===1?.26:.40),stufe===1?1.0:2.2,1.7,stufe===1?2.4:4.6,stufe===1?18:40,false);};
  /* Schuttkegel: flacher Staubhügel, darauf viele Steine, unten die großen */
  const halde=(q,br,hoch,z0,weit,zahl,beide)=>{const L=q.L,prof=(u,zz)=>{const a=glocke((u-L/2)/br),t=beide?Math.max(0,1-Math.abs(zz)/weit):Math.max(0,1-(zz-z0)/weit);return hoch*a*t;},NX=10,NZ=7,z1=beide?-weit:z0-.2,z2=beide?weit:z0+weit,G=[];
    for(let i=0;i<=NX;i++){G[i]=[];for(let j=0;j<=NZ;j++){const u=L/2-br+2*br*i/NX,zz=z1+(z2-z1)*j/NZ;G[i][j]=P(q,u,zz,prof(u,zz)*(.75+.35*rau(u*1.4,zz*1.4))-.08);}}
    for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)O4('erde',G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],[[i*.4,j*.4],[i*.4+.4,j*.4],[i*.4+.4,j*.4+.4],[i*.4,j*.4+.4]],o.sand?[.85,.68,.46]:[.70,.62,.50],null,0,1,0);
    for(let i=0;i<zahl;i++){const u=L/2+(z()+z()-1)*br*1.05,zz=beide?(z()+z()-1)*weit*1.1:z0+Math.pow(z(),1.25)*weit*1.15,y=prof(u,zz),gr=zw(.18,.48)*(i<zahl*.1?1.9:1);brocken(P(q,u,zz,Math.max(0,y)+gr*.12),gr*zw(.9,1.5),gr*zw(.5,.85),gr*zw(.8,1.2),mal(z()<.7?ST:z()<.6?FU:QU,zw(.62,1.12)));}};
  const bresche=(q,a,b)=>{const L=q.L,SC=scheiben(a,b,.62),off=zw(0,9),T=SC.map(([u0,u1])=>{const e=Math.abs((u0+u1)/2-L/2)/(L/2),r=rau(u0*1.6+off,3.7);const y=h*Math.pow(Math.min(1,Math.max(0,(e-.22)/.68)),1.5)*(.72+.56*r)+.2;return Math.max(.2,Math.round(Math.min(h+.0,y)/.3)*.3);});
    T.forEach((t,i)=>{const[u0,u1]=SC[i],voll=t>h-.45,t2=Math.max(.2,Math.round((t+(rau(u0*2.3,8)-.5)*1.5)/.3)*.3);
      if(voll){aussen(q,u0,u1,h-.35);innenseite(q,u0,u1);kopf(q,u0,u1);return;}
      aussen(q,u0,u1,t);const ti=Math.min(t2,h-.35);fl(q,u0,u1,-1.58,-1.6,-1.48,Math.min(.5,ti),'stein',mal(ST,.8));if(ti>.5)fl(q,u0,u1,-1.48,.5,-1.38,ti,'stein',mal(ST,.9));
      // Füllmauerwerk: die Schalen stehen, dazwischen liegt grober Bruch im Mörtel
      const m=Math.max(.15,(t+ti)/2-.25);fl(q,u0,u1,.95,t,1.42,t,'stein',mal(ST,.95),0,1);fl(q,u0,u1,-1.38,ti,-.92,ti,'stein',mal(ST,.9),0,1);fl(q,u0,u1,.95,m,.95,t,'stein',mal(FU,.66),null,1,-1);fl(q,u0,u1,-.92,m,-.92,ti,'stein',mal(FU,.6),null,1,1);fl(q,u0,u1,-.92,m,.95,m+zw(-.1,.15),'erde',mal(FU,1.15),0);
      for(let k=0;k<4;k++)brocken(P(q,zw(u0,u1),zw(-.95,.95),m+zw(0,.28)),zw(.18,.46),zw(.14,.34),zw(.18,.42),mal(FU,zw(.7,1.35)));});
    for(let i=0;i<=T.length;i++){const l=i?T[i-1]:T[0],r=i<T.length?T[i]:l,u=i?SC[i-1][1]:SC[0][0];if(Math.abs(l-r)<.1)continue;const s=l>r?1:-1;const lo=Math.max(0,Math.min(l,r)),hi=Math.min(h,Math.max(l,r));   // abgebrochene Stirnseiten
      quer(q,u,-.92,lo-.2,.95,hi,'stein',mal(FU,.74),s);quer(q,u,.95,lo,1.42,hi,'stein',mal(ST,.95),s);quer(q,u,-1.38,lo,-.92,hi,'stein',mal(ST,.9),s);
      for(let y=lo+.1;y<hi;y+=.35)for(let k=0;k<2;k++)brocken(P(q,u,zw(-.9,.9),y+zw(0,.2)),zw(.18,.36),zw(.14,.28),zw(.18,.4),mal(FU,zw(.65,1.4)));}
    halde(q,L*.38,1.15,0,6.8,170,true);};
  /* ---------- Türme ---------- */
  const dachfl=(a,b,c,d,col)=>{const V=p=>new THREE.Vector3(p[0],p[1],p[2]),A=V(a),B=V(b),Cc=V(c),D=V(d),N=B.clone().sub(A).cross(D.clone().sub(A)).normalize();if(N.y<0)N.negate();const l=D.clone().add(Cc).multiplyScalar(.5).distanceTo(A.clone().add(B).multiplyScalar(.5)),R=Math.max(3,Math.round(l/.27)),w=A.distanceTo(B),
      P2=(s,t,he)=>{const p=A.clone().lerp(D,t),q=B.clone().lerp(Cc,t);p.lerp(q,s).addScaledVector(N,he);return[p.x,p.y,p.z];};
    for(let r=0;r<R;r++){const t0=r/R,t1=Math.min(1,(r+1)/R+.02),uu=z(),m=Math.max(1,Math.round(w*(1-t0)/.55)),U=s=>uu+(s-.5)*w*(1-t0)/2.1;for(let i=0;i<m;i++){const a=i/m,b=(i+1)/m,vv=Math.floor(z()*6)/6,q=z(),cc=mal(col,q<.07?zw(.55,.7):q>.95?zw(1.2,1.35):zw(.82,1.14)),lf=zw(.045,.085);
      q4('ziegel',P2(a,t0,lf),P2(b,t0,lf),P2(b,t1,0),P2(a,t1,0),[[U(a),vv+.02],[U(b),vv+.02],[U(b),vv+.15],[U(a),vv+.15]],cc);q4('ziegel',P2(a,t0,0),P2(b,t0,0),P2(b,t0,lf),P2(a,t0,lf),[[U(a),vv],[U(b),vv],[U(b),vv+.02],[U(a),vv+.02]],mal(cc,.38));}}};
  const grat=(a,b,col)=>{const k=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.42));for(let i=0;i<k;i++){const p=a.map((v,j)=>v+(b[j]-v)*(i+.5)/k),c=mal(col,zw(.55,.85));kasten('ziegel',p[0]-.085,p[1]-.02,p[2]-.085,p[0]+.085,p[1]+.13+zw(0,.04),p[2]+.085,c,'u');}};
  /* kleine Dachgaube auf einem Kegeldach */
  const gaube=(y,rr,col)=>{const w=.34,hh=.55,d=.75;kasten('holz',-w,y,rr-d,w,y+hh,rr,mal(HZ,.75),'u');kasten('stein',-.14,y+.1,rr-.02,.14,y+.45,rr+.015,DU,'hlrou');dachfl([-w-.14,y+hh-.08,rr+.16],[-w-.14,y+hh-.08,rr-d-.3],[0,y+hh+.4,rr-d-.3],[0,y+hh+.4,rr+.16],col);dachfl([w+.14,y+hh-.08,rr-d-.3],[w+.14,y+hh-.08,rr+.16],[0,y+hh+.4,rr+.16],[0,y+hh+.4,rr-d-.3],col);
    O4('holz',[-w,y+hh,rr],[w,y+hh,rr],[0,y+hh+.36,rr],[0,y+hh+.36,rr],[[0,0],[.6,0],[.3,.3],[.3,.3]],mal(HZ,.7),null,0,0,1);};

  const spitze=(x,y,zz,fahne)=>{kasten('holz',x-.035,y-.3,zz-.035,x+.035,y+.95,zz+.035,EI);kasten('putz',x-.09,y+.32,zz-.09,x+.09,y+.5,zz+.09,[.5,.36,.12]);if(fahne)q4('stoff',[x+.05,y+.65,zz],[x+1.15,y+.78,zz+.14],[x+1.15,y+1.06,zz+.14],[x+.05,y+1.1,zz],[[0,0],[1,0],[1,.4],[0,.4]],o.farbe);};
  /* Schießscharte oder Fenster auf einer Turmfläche (lokal: Fläche bei z=0) */
  const scharte=(y,x=0)=>{const H1=y+zw(.85,1.1),w=mal(ST,zw(.96,1.12));kasten('stein',x-.035,y,-.02,x+.035,H1,.016,DU,'hlrou');
    for(const s of[-1,1]){O4('stein',[x+s*.035,y,.012],[x+s*.14,y,.13],[x+s*.14,H1,.13],[x+s*.035,H1,.012],[[0,0],[.1,0],[.1,.5],[0,.5]],mal(ST,.55),null,-s*.8,0,.6);kasten('stein',x+s*.2-.06,y,-.05,x+s*.2+.06,H1,.13,w,'h');}
    kasten('stein',x-.29,H1,-.05,x+.29,H1+.19,.15,mal(w,1.04),'h');kasten('stein',x-.28,y-.14,-.05,x+.28,y,.17,mal(w,.95),'h');};
  const fensterT=(y,x,b=.6,hh=.85)=>{kasten('glas',x-b/2,y,-.02,x+b/2,y+hh,.025,[.9,.95,1],'hlrou');for(const s of[-1,1])kasten('putz',x+s*(b/2+.1)-.1,y-.02,-.05,x+s*(b/2+.1)+.1,y+hh,.09,QU,'h');kasten('putz',x-b/2-.24,y+hh,-.05,x+b/2+.24,y+hh+.22,.11,mal(QU,1.05),'h');kasten('putz',x-b/2-.24,y-.2,-.05,x+b/2+.24,y-.02,.14,mal(QU,.9),'h');kasten('holz',x-.035,y,.02,x+.035,y+hh,.055,HZD,'hou');kasten('holz',x-b/2,y+hh*.55,.02,x+b/2,y+hh*.55+.06,.055,HZD,'h');};
  const stein=(tint,warm)=>[ST[0]*tint*warm,ST[1]*tint,ST[2]*tint/warm];
  const rund=(cz,r,th,was,dachF,tint,fahne,warm=1)=>{const N=was.n||20,okt=N===8,ko=okt?Math.cos(Math.PI/8):1,J=[];for(let i=0;i<N;i++)J.push(1+(okt?0:zw(-.018,.018)));const R=(i,q)=>{const a=(i+(okt?.5:0))/N*6.2832;return[Math.sin(a)*q*J[i%N],Math.cos(a)*q*J[i%N],a];},col=stein(tint,warm);
    const ring=(y0,y1,r0,r1,c,m='stein')=>{for(let i=0;i<N;i++){const a=R(i,r0),b=R(i+1,r0),c2=R(i+1,r1),d=R(i,r1),u0=i*r*.314/2.1,u1=(i+1)*r*.314/2.1,k=y=>.82+.3*rau(i*.9+r*7,y*.33)*1-(y<1.2?.12:0)+.03;
        q4(m,[a[0],y0,cz+a[1]],[b[0],y0,cz+b[1]],[c2[0],y1,cz+c2[1]],[d[0],y1,cz+d[1]],[[u0,y0/2.1],[u1,y0/2.1],[u1,y1/2.1],[u0,y1/2.1]],c,[k(y0),k(y0),k(y1),k(y1)]);}};
    ring(-2,.4,r*1.17,r*1.15,mal(col,.84));ring(.4,.6,r*1.17,r*1.12,QU);ring(.6,2.8,r*1.11,r,col);const k=Math.max(3,Math.round((th-2.8)/1.7));for(let i=0;i<k;i++)ring(2.8+(th-2.8)*i/k,2.8+(th-2.8)*(i+1)/k,r*(1-.02*i/k),r*(1-.02*(i+1)/k),col);
    ring(th*.46,th*.46+.2,r+.12,r+.12,QU);ring(th*.46+.2,th*.46+.3,r+.12,r*.99,mal(QU,1.05));
    let y=th;const R2=r+(was.kragen?.55:.2);
    if(was.kragen){for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832;wo(0,0,cz,a,()=>{kasten('putz',-.16,y-.35,r*.93,.16,y,r+.52,mal(QU,.9));kasten('putz',-.16,y-.68,r*.93,.16,y-.35,r+.28,mal(QU,.8),'o');});}ring(y-.12,y,r*.98,r+.5,mal(QU,.35));ring(y,y+1.15,R2,R2,col);ring(y+1.15,y+1.3,R2+.1,R2+.02,mal(QU,1.05));
      for(let i=0;i<N;i+=okt?1:2){const a=okt?i/N*6.2832:(i+1)/N*6.2832;wo(0,0,cz,a,()=>{wo(0,0,R2*ko-.02,0,()=>fensterT(y+.25,0,.34,.55));});}y+=1.3;}
    else{ring(y,y+.3,r*.98,R2,mal(QU,.85));ring(y+.3,y+.5,R2,R2,QU);y+=.5;}
    // Scharten und Fenster nur auf der Feldseite und an den Flanken
    for(const[a,yy]of[[zw(-.2,.2),2.9],[zw(.8,1.2),th*.52+.5],[-zw(.8,1.2),th*.54+.2],[zw(-.25,.25),th*.68],[zw(1.7,2.1),th*.3],[-zw(1.7,2.1),th*.3]])if(yy<th-1.6){const q=r*ko*(yy<2.8?1+.11*(2.8-yy)/2.2:1-.02*yy/th),aa=okt?Math.round(a/(Math.PI/4))*Math.PI/4:a;wo(0,0,cz,aa,()=>wo(0,0,q*1.005,0,()=>scharte(yy)));}
    if(dachF){for(const a of[zw(-.3,.3),zw(1.3,1.7),-zw(1.3,1.7)])if(!was.kragen){const aa=okt?Math.round(a/(Math.PI/4))*Math.PI/4:a;wo(0,0,cz,aa,()=>wo(0,0,r*ko*.985,0,()=>fensterT(th-1.35,0,.5,.7)));}
      const eR=R2+.24,HS=eR*was.steil,M=okt?8:18,tc=was.tc||wahl(DACH),eY=y-.08,mid=eY+HS*.14,mR=eR*.78;
      for(let i=0;i<M;i++){const a=(i+(okt?.5:0))/M*6.2832,b=a+6.2832/M,p=(w,q,yy)=>[Math.sin(w)*q,yy,cz+Math.cos(w)*q];ringdach(p,a,b,eR,eY,mR,mid,tc);ringdach(p,a,b,mR,mid,.06,eY+HS,tc);q4('holz',p(a,R2-.2,y),p(b,R2-.2,y),p(b,eR,eY-.03),p(a,eR,eY-.03),[[0,0],[.5,0],[.5,.4],[0,.4]],mal(HZD,.8));if(okt){grat(p(a,eR,eY),p(a,mR,mid),tc);grat(p(a,mR,mid),p(a,.08,eY+HS),tc);}}
      if(!okt&&HS>3)for(const a of(z()<.5?[zw(-.5,.5)]:[zw(.4,.9),-zw(.4,.9)]))wo(0,0,cz,a,()=>gaube(eY+HS*.24,mR*(1-(.24-.14)/.86)+.12,tc));
      spitze(0,eY+HS,cz,fahne);return eY+HS;}
    // offene Wehrplatte mit Zinnenkranz
    for(let i=0;i<N;i++){const a=R(i,R2),b=R(i+1,R2);O4('pflaster',[a[0],y,cz+a[1]],[b[0],y,cz+b[1]],[0,y,cz],[0,y,cz],[[a[0]/3,a[1]/3],[b[0]/3,b[1]/3],[0,0],[0,0]],[.55,.5,.44],null,0,1,0);}
    const m=Math.max(6,Math.round(6.2832*R2/2.2));for(let i=0;i<m;i++){const a=(i+.5)/m*6.2832,br=6.2832*R2/m-.9;wo(0,0,cz,a,()=>{kasten('stein',-br/2,y,R2-.45,br/2,y+.95,R2,col);kasten('putz',-br/2-.07,y+.95,R2-.52,br/2+.07,y+1.13,R2+.08,mal(QU,1.05));if(i%2)kasten('stein',-.035,y+.15,R2-.01,.035,y+.8,R2+.012,DU,'hlrou');});}
    return y+1.1;};
  const ringdach=(p,a,b,r0,y0,r1,y1,col)=>dachfl(p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),col);
  /* eckiger Turm: w breit, t tief, Mitte bei z=cz */
  const eckig=(cz,w,t,th,dachArt,tint,fahne,warm=1,holzOben=0)=>{const col=stein(tint,warm),x=w/2,z0=cz-t/2,z1=cz+t/2;
    const seite=(ax,az,ry,br)=>wo(ax,0,az,ry,()=>{const fuss=.45;q4('stein',[-fuss,-2,fuss],[br+fuss,-2,fuss],[br+fuss*.6,.5,fuss*.6],[-fuss*.6,.5,fuss*.6],[[0,0],[br/2.1,0],[br/2.1,1.2],[0,1.2]],mal(col,.8));q4('stein',[-fuss*.6,.5,fuss*.6],[br+fuss*.6,.5,fuss*.6],[br,2.4,0],[0,2.4,0],[[0,.24],[br/2.1,.24],[br/2.1,1.15],[0,1.15]],mal(col,.9));
        const k=Math.max(3,Math.round((th-2.4)/1.6)),m=3;for(let j=0;j<k;j++)for(let i=0;i<m;i++){const a=br*i/m,b=br*(i+1)/m,y0=2.4+(th-2.4)*j/k,y1=2.4+(th-2.4)*(j+1)/k,f=(X,Y)=>.82+.30*rau(X*.7+ax*3+az,Y*.33)-(Y>th-.8?.1:0);q4('stein',[a,y0,0],[b,y0,0],[b,y1,0],[a,y1,0],[[a/2.1,y0/2.1],[b/2.1,y0/2.1],[b/2.1,y1/2.1],[a/2.1,y1/2.1]],col,[f(a,y0),f(b,y0),f(b,y1),f(a,y1)]);}
        // Eckquader, abwechselnd lang und kurz, beide Ecken
        for(const e of[0,1])for(let y=.3,i=(z()*2|0);y<th-.3;y+=.42,i++){const l=(i%2?.78:.46)*zw(.88,1.12),in_=y<2.4?fuss*.6*(2.4-y)/1.9:0,X=e?br+in_-l:-in_;kasten('putz',X,y,in_-.12,X+l,y+.38,in_+.05,mal(QU,zw(.84,1.08)),'h');}
        kasten('putz',-.14,th*.52,-.02,br+.14,th*.52+.2,.14,mal(QU,1.02),'h');if(al)for(let y=2.4;y<th-.4;y+=.95)kasten('putz',0,y,-.02,br,y+.05,.02,mal(col,.66),'hu');kasten('putz',-.2,th-.12,-.02,br+.2,th+.2,.18,QU,'h');});
    seite(-x,z1,0,w);seite(x,z1,Math.PI/2,t);seite(-x,z0,-Math.PI/2,t);seite(x,z0,Math.PI,w);
    wo(0,0,z1,0,()=>{scharte(3.1,zw(-.6,.6));scharte(th*.56+.3,zw(-1,-.6));scharte(th*.56+.3,zw(.6,1));if(z()<.6)fensterT(th-1.8,0,.7,1.0);else{scharte(th-2,-1.1);scharte(th-2,1.1);}});
    for(const[X,ry]of[[x,Math.PI/2],[-x,-Math.PI/2]])wo(X,0,cz,ry,()=>{scharte(th*.34,zw(-.8,.8));fensterT(th-1.9,zw(-.6,.6),.5,.75);});
    wo(0,0,z0,Math.PI,()=>{fensterT(th-1.8,zw(-.8,.8),.6,.9);kasten('holz',-.55,h,-.02,.55,h+2.0,.07,mal(HZ,.6),'h');});
    let y=th+.2;const tc=wahl(DACH);let x2=x,a0=z0,a1=z1;
    if(holzOben){const o=.45,hh=2.2,hc=mal(HZ,zw(.8,1.1));x2=x+o;a0=z0-o;a1=z1+o;for(const[ax,az,ry,br]of[[-x2,a1,0,2*x2],[x2,a1,Math.PI/2,a1-a0],[-x2,a0,-Math.PI/2,a1-a0],[x2,a0,Math.PI,2*x2]])wo(ax,y,az,ry,()=>{const n=Math.round(br/.34);for(let i=0;i<n;i++){const u=br*i/n,v=br*(i+1)/n-.015,zu=i%6===3;kasten('holz',u,0,-.1,v,zu?.8:hh,0,mal(hc,zw(.7,1.2)),'hou');if(zu)kasten('holz',u,1.5,-.1,v,hh,0,mal(hc,zw(.7,1.2)),'ho');}
        for(const Y of[-.02,.75,1.5,hh-.14])kasten('holz',-.03,Y,-.05,br+.03,Y+.14,.05,HZD,'h');for(let u=.25;u<br;u+=1.3){kasten('holz',u-.09,-.22,-.6,u+.09,0,.06,HZD);kasten('holz',u-.08,-.6,-.6,u+.08,-.22,-.38,mal(HZD,.85));}});
      q4('holz',[-x2,y,a0],[x2,y,a0],[x2,y,a1],[-x2,y,a1],[[0,0],[5,0],[5,5],[0,5]],mal(HZD,.7));y+=hh;}
    if(dachArt==='walm'){const e=.3,ex=x2+e,ez0=a0-e,ez1=a1+e,HS=Math.min(w,t)*zw(.45,.68),f=Math.max(.04,(w-t)/2),g=Math.max(.04,(t-w)/2),A=[-ex,y-.08,ez1],B=[ex,y-.08,ez1],Cc=[ex,y-.08,ez0],D=[-ex,y-.08,ez0],F1=[-f,y+HS,cz+g],F2=[f,y+HS,cz+g],F3=[f,y+HS,cz-g],F4=[-f,y+HS,cz-g];
      dachfl(A,B,F2,F1,tc);dachfl(B,Cc,F3,F2,tc);dachfl(Cc,D,F4,F3,mal(tc,.92));dachfl(D,A,F1,F4,mal(tc,.95));q4('holz',D,Cc,B,A,[[0,0],[3,0],[3,3],[0,3]],mal(HZD,.8));for(const[a,b]of[[A,F1],[B,F2],[Cc,F3],[D,F4]])grat(a,b,tc);
      spitze(f>.1?-f:0,y+HS,cz,fahne);if(f>.1)spitze(f,y+HS,cz,false);}
    else if(dachArt==='sattel'){const st=zw(.9,1.2),o2={dach:tc,holz:HZD,putz:[.72,.66,.52],stufen:z()<.5,muster:2},Hh=w/2*st;wo(-x,y,z1,0,()=>K.dach(w,t,0,st,o2,.25));for(const[X,Z,ry]of[[-x,z1+.02,0],[x,z0-.02,Math.PI]])wo(X,y,Z,ry,()=>K.giebel(w,Hh,o2,0));spitze(0,y+Hh+.1,cz,fahne);}
    else{q4('pflaster',[-x,y,z1],[x,y,z1],[x,y,z0],[-x,y,z0],[[0,0],[w/3,0],[w/3,t/3],[0,t/3]],[.55,.5,.44]);for(const[ax,az,ry,br]of[[-x,z1,0,w],[x,z1,Math.PI/2,t],[-x,z0,-Math.PI/2,t],[x,z0,Math.PI,w]])wo(ax,y,az,ry,()=>{const k=Math.max(2,Math.round(br/2.3)),p=br/k;for(let i=0;i<k;i++){const a=i*p+.45,b=(i+1)*p-.45;
      if(it){const w=(b-a)*.34;kasten('stein',a,0,-.45,b,.45,.05,col);for(const[x0,x1,xs]of[[a,a+w,a],[b-w,b,b]]){kasten('stein',x0,.45,-.45,x1,1.15,.05,col);for(const zz of[.05,-.45])q4('stein',[x0,1.15,zz],[x1,1.15,zz],[xs,1.6,zz],[xs,1.6,zz],[[0,0],[.3,0],[.15,.2],[.15,.2]],col);}continue;}
      if(al){const m=(a+b)/2;kasten('putz',a,0,-.45,b,.75,.05,col);const S_=[[a-.05,.75,.1],[b+.05,.75,.1],[b+.05,.75,-.5],[a-.05,.75,-.5]],T=[m,1.35,-.2];for(let j=0;j<4;j++)q4('putz',S_[j],S_[(j+1)%4],T,T,[[0,0],[.5,0],[.25,.3],[.25,.3]],mal(col,j%2?1.1:.92));continue;}
      kasten('stein',a,0,-.45,b,1.0,.05,col);kasten('putz',a-.07,1.0,-.52,b+.07,1.18,.13,mal(QU,1.05));}kasten('stein',0,0,-.4,br,.3,.0,col,'u');});}};
  /* Schalenturm: außen halbrund, zur Stadt offen, Holzböden */
  const schale=(cz,r,th,tint)=>{const col=mal(ST,tint),N=12,A0=-1.85,A1=1.85,p=(a,q,y)=>[Math.sin(a)*q,y,cz+Math.cos(a)*q];
    for(let i=0;i<N;i++){const a=A0+(A1-A0)*i/N,b=A0+(A1-A0)*(i+1)/N,u0=i*r*.31/2.1,u1=(i+1)*r*.31/2.1,top=th-(i<2||i>N-3?zw(0,.9):0);
      const am=(a+b)/2,ring=(y0,y1,q0,q1,c,f=1,sz=1)=>O4('stein',p(a,q0,y0),p(b,q0,y0),p(b,q1,y1),p(a,q1,y1),[[u0,y0/2.1],[u1,y0/2.1],[u1,y1/2.1],[u0,y1/2.1]],mal(c,f*(.86+.26*rau(i*.8+r*5,y0*.4))),null,Math.sin(am)*sz,0,Math.cos(am)*sz);
      ring(-2,.5,r*1.14,r*1.12,col,.8);ring(.5,2.6,r*1.12,r,col,.92);for(let j=0;j<4;j++){const y0=2.6+(top-2.6)*j/4,y1=2.6+(top-2.6)*(j+1)/4;ring(y0,y1,r,r,col);ring(y0,y1,r-.85,r-.85,col,.72,-1);}ring(-1,2.6,r-.85,r-.85,col,.6,-1);
      O4('stein',p(a,r-.85,top),p(b,r-.85,top),p(b,r,top),p(a,r,top),[[0,0],[.5,0],[.5,.4],[0,.4]],QU,null,0,1,0);
      for(const y of[h,th-3<h+1?h+2.9:th-3]){O4('holz',p(a,r-.85,y),p(b,r-.85,y),[Math.sin(b)*.3,y,cz-.9],[Math.sin(a)*.3,y,cz-.9],[[u0,0],[u1,0],[u1,2.4],[u0,2.4]],mal(HZ,zw(.6,.9)),null,0,1,0);}
      if(i%2===0){const m=(a+b)/2;wo(0,0,cz,m,()=>{kasten('stein',-.55,top,r-.6,.55,top+.95,r,col);kasten('putz',-.62,top+.95,r-.67,.62,top+1.12,r+.08,mal(QU,1.05));});}
      if(i%3===1)wo(0,0,cz,(a+b)/2,()=>wo(0,0,r*1.0,0,()=>{scharte(3.3);scharte(th-2.2);}));}
    for(const a of[A0,A1]){q4('stein',p(a,r-.85,-1),p(a,r,-1),p(a,r,th-.9),p(a,r-.85,th-.9),[[0,0],[.4,0],[.4,th/2.1],[0,th/2.1]],mal(col,.9));wo(0,0,cz,a,()=>{for(let y=.4,i=0;y<th-1.2;y+=.42,i++){const l=i%2?.6:.38;kasten('putz',-.06,y,r-l,.06,y+.38,r+.04,mal(QU,zw(.85,1.08)));}});}
    for(const x of[-r*.55,r*.55])kasten('holz',x-.1,-.5,cz-.95,x+.1,(th-3<h+1?h+2.9:th-3),cz-.75,HZD,'u');kasten('holz',-r*.75,h-.22,cz-1.0,r*.75,h,cz-.72,HZD);
    const y=th-3<h+1?h+2.9:th-3;kasten('holz',-r*.75,y-.22,cz-1.0,r*.75,y,cz-.72,HZD);for(let i=0;i<5;i++){const x=-r*.62+i*r*.31;kasten('holz',x-.05,y,cz-.9,x+.05,y+1.0,cz-.8,HZD,'u');}kasten('holz',-r*.68,y+1.0,cz-.92,r*.68,y+1.1,cz-.78,HZD);};
  const banner=(x,y,zz,br,hh)=>{const NX=12,NY=14,go=[.55,.40,.14],se=zw(0,6);
    kasten('holz',x-br/2-.18,y,zz+.1,x+br/2+.18,y+.08,zz+.18,HZD);for(const s of[-1,1])kasten('putz',x+s*(br/2+.2)-.05,y-.01,zz+.09,x+s*(br/2+.2)+.05,y+.1,zz+.19,go);
    const p=(i,j)=>{const s=i/NX,v=j/NY,len=hh*(1-.17*Math.max(0,1-Math.abs(s-.5)*2.6)),ph=s*10.5+v*2.2+se,a=Math.sqrt(v),wz=a*(.085*Math.sin(ph)+.035*Math.sin(s*19-v*6+se))+.06*v;
      return{p:[x+(s-.5)*br*(1-.07*v*(.6+.4*Math.sin(v*5+se))),y-v*len,zz+.17+wz],k:1+.42*a*Math.cos(ph)-.10*v};};
    const G=[];for(let i=0;i<=NX;i++){G[i]=[];for(let j=0;j<=NY;j++)G[i][j]=p(i,j);}
    for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const s=(i+.5)/NX,v=(j+.5)/NY,gold=v>.93||i===0||i===NX-1,A=G[i][j+1],B=G[i+1][j+1],Cc=G[i+1][j],D=G[i][j];
      O4('stoff',A.p,B.p,Cc.p,D.p,[[s,v*2],[s+.08,v*2],[s+.08,v*2-.14],[s,v*2-.14]],gold?go:o.farbe,[A.k,B.k,Cc.k,D.k],0,0,1);}
    // Raute, liegt dem Faltenwurf auf
    const r=(a,b)=>p((.5+.27*(a-b))*NX,(.42+.2*(a+b-1))*NY);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const A=r(i/5,j/5),B=r((i+1)/5,j/5),Cc=r((i+1)/5,(j+1)/5),D=r(i/5,(j+1)/5),up=q=>[q.p[0],q.p[1],q.p[2]+.016];O4('stoff',up(A),up(B),up(Cc),up(D),[[0,0],[.1,0],[.1,.1],[0,.1]],go,[A.k,B.k,Cc.k,D.k],0,0,1);}};
  /* ---------- Torhaus ---------- */
  const RB=2.6,KY=2.5,bogen=x=>KY+Math.sqrt(Math.max(0,RB*RB-x*x)),ZV=2.05,ZH=-2.0;
  const torbau=(haupt,nr)=>{const th=h+(haupt?3.4:2.2),col=mal(ST,1.04),X=3.45,N=18;
    for(const[zz,s]of[[ZV,1],[ZH,-1]]){const w=(a,c,d,e,c0,d0)=>O4('stein',[a,c,zz],[d,c0,zz],[d,e,zz],[a,d0,zz],[[a/2.1,c/2.1],[d/2.1,c0/2.1],[d/2.1,e/2.1],[a/2.1,d0/2.1]],col,[.8+.3*rau(a,c*.4),.8+.3*rau(d,c0*.4),.8+.3*rau(d,e*.4),.8+.3*rau(a,d0*.4)],0,0,s);
      for(const e of[-1,1]){const a=e<0?-X:RB,b=e<0?-RB:X;for(let j=0;j<3;j++){const y0=-1.5+(KY+1.5)*j/3,y1=-1.5+(KY+1.5)*(j+1)/3;w(a,y0,b,y1,y0,y1);}w(a,KY,b,th,KY,th);}
      for(let i=0;i<N;i++){const a=-RB+2*RB*i/N,b=-RB+2*RB*(i+1)/N,ya=bogen(a),yb=bogen(b),m=(ya+yb)/2,k=Math.max(2,Math.round((th-m)/1.8));for(let j=0;j<k;j++){const f=j/k,g=(j+1)/k;w(a,ya+(th-ya)*f,b,ya+(th-ya)*g,yb+(th-yb)*f,yb+(th-yb)*g);}}
      // Keilsteine des Bogens und Gewändequader
      if(al){const R=RB-.04,cy=KY+.25;for(let i=0;i<22;i++){const a=-.6+(i+.5)/22*(Math.PI+1.2);rein(new THREE.Matrix4().makeRotationZ(a-Math.PI/2).setPosition(0,cy,zz),()=>kasten('putz',-.17,R-.05,-.12,.17,R+.62,s>0?.12:.09,i%2?[.66,.24,.16]:[1.12,1.04,.88],''));}
        const x=R+.95,y=cy+R+.95;for(const e of[-1,1])kasten('putz',e*x-.11,cy-1.5,zz-.1,e*x+.11,y,zz+.13,mal(QU,1.15),'');kasten('putz',-x-.11,y,zz-.1,x+.11,y+.24,zz+.15,[.70,.30,.20],'');}
      else for(let i=0;i<=16;i++){const a=i/16*Math.PI;rein(new THREE.Matrix4().makeRotationZ(a-Math.PI/2).setPosition(0,KY,zz),()=>{const l=i===8?.75:i%2?.52:.60;kasten('putz',-.24,RB-.01,-.12,.24,RB+l,s>0?.09+(i===8?.06:0):.09,mal(QU,zw(.82,1.08)),'');});}
      for(const e of[-1,1])for(let y=-.2,i=0;y<KY-.3;y+=.44,i++){const l=i%2?.8:.5;kasten('putz',e<0?-RB-l:RB,y,zz-.13,e<0?-RB:RB+l,y+.4,zz+.08,mal(QU,zw(.82,1.08)));}}
    // Laibung, Gewölbe, Pflaster der Durchfahrt
    for(const e of[-1,1])O4('stein',[e*RB,-1,ZH],[e*RB,-1,ZV],[e*RB,KY,ZV],[e*RB,KY,ZH],[[0,0],[2,0],[2,1.7],[0,1.7]],mal(col,.62),null,-e,0,0);
    for(let i=0;i<N;i++){const a=-RB+2*RB*i/N,b=-RB+2*RB*(i+1)/N;q4('stein',[a,bogen(a),ZH],[b,bogen(b),ZH],[b,bogen(b),ZV],[a,bogen(a),ZV],[[a/2.1,0],[b/2.1,0],[b/2.1,2],[a/2.1,2]],mal(col,.5));}
    O4('pflaster',[-RB,.04,ZH-.6],[RB,.04,ZH-.6],[RB,.04,ZV+.8],[-RB,.04,ZV+.8],[[0,0],[1.6,0],[1.6,2],[0,2]],[.55,.5,.43],null,0,1,0);
    for(const e of[-1,1]){O4('stein',[e*X,-1,ZH],[e*X,-1,ZV],[e*X,th,ZV],[e*X,th,ZH],[[0,0],[2,0],[2,th/2.1],[0,th/2.1]],mal(col,.9),null,e,0,0);}
    // Gesims, Fenster der Torstube
    for(const[zz,ry]of[[ZV,0],[ZH,Math.PI]])wo(0,0,zz,ry,()=>{kasten('putz',-X,h-.25,-.05,X,h+.05,.16,QU,'h');kasten('putz',-X-.1,th-.15,-.05,X+.1,th+.18,.2,mal(QU,1.05),'h');for(const x of[-2.2,2.2])scharte(h+.75,x);if(ry)for(const x of[-.8,.8])fensterT(h+.7,x,.6,.95);});
    // Pechnase: Kragsteine, Gehäuse mit Scharten, Pultdach
    const py=Math.max(6.9,h-.35);for(const x of[-1.05,0,1.05]){kasten('putz',x-.17,py-.3,ZV-.05,x+.17,py,ZV+.78,mal(QU,.9));kasten('putz',x-.17,py-.62,ZV-.05,x+.17,py-.3,ZV+.45,mal(QU,.85),'o');kasten('putz',x-.17,py-.9,ZV-.05,x+.17,py-.62,ZV+.2,mal(QU,.8),'o');}
    kasten('stein',-1.3,py,ZV+.5,1.3,py+2.0,ZV+.82,mal(col,1.05),'u');for(const e of[-1,1])kasten('stein',e<0?-1.3:1.02,py,ZV-.05,e<0?-1.02:1.3,py+2.0,ZV+.5,col,'u');for(const x of[-.65,0,.65])kasten('stein',x-.035,py+.55,ZV+.815,x+.035,py+1.45,ZV+.835,DU,'hlrou');kasten('putz',-1.38,py+.12,ZV+.5,1.38,py+.3,ZV+.9,QU);
    dachfl([-1.55,py+1.92,ZV+1.1],[1.55,py+1.92,ZV+1.1],[1.55,py+2.65,ZV-.05],[-1.55,py+2.65,ZV-.05],wahl(DACH));for(const e of[-1.3,1.3])q4('stein',[e,py+2,ZV-.05],[e,py+2,ZV+.82],[e,py+2.14,ZV+.82],[e,py+2.6,ZV-.05],[[0,0],[.4,0],[.4,.1],[0,.3]],col);
    // Wappenstein über dem Bogen
    {const y=(KY+RB+.68+py-.9)/2,hh=Math.min(.62,(py-.92-KY-RB-.62)/2),b=.55;if(hh>.2&&(al||!o.sand)){const Z=ZV+(al?.15:.02);kasten('putz',-b-.16,y-hh-.14,ZV-.05,b+.16,y+hh+.14,Z+.05,mal(QU,.92));kasten('putz',-b-.26,y+hh+.14,ZV-.05,b+.26,y+hh+.27,ZV+.16,QU);
        if(al){const go=[.07,.30,.34],R=Math.min(b,hh)*.92;for(const[k,zz]of[[0,Z+.1],[Math.PI/4,Z+.105]]){const p=j=>[Math.cos(k+j*Math.PI/2)*R,y+Math.sin(k+j*Math.PI/2)*R,zz];q4('putz',p(0),p(1),p(2),p(3),[[0,0],[.3,0],[.3,.3],[0,.3]],go);}kasten('putz',-R*.25,y-R*.25,Z+.1,R*.25,y+R*.25,Z+.14,[.90,.66,.22]);}else{
        const sch=[[-b,y+hh],[-b,y],[-b*.72,y-hh*.55],[0,y-hh],[b*.72,y-hh*.55],[b,y],[b,y+hh]];for(let i=0;i<sch.length;i++){const p=sch[i],q=sch[(i+1)%sch.length];q4('putz',[0,y,Z+.12],[p[0],p[1],Z+.085],[q[0],q[1],Z+.085],[0,y,Z+.12],[[0,0],[.3,0],[.3,.3],[0,0]],mal(o.farbe,1.5));}
        const go=[.85,.62,.24];kasten('putz',-.075,y-hh*.7,Z+.1,.075,y+hh*.75,Z+.15,go);kasten('putz',-b*.7,y+hh*.12,Z+.1,b*.7,y+hh*.36,Z+.155,go);}}}
    // Dach der Torstube
    const tc=wahl(DACH);if(flachT){const y=th+.18;O4('pflaster',[-X,y,ZH],[X,y,ZH],[X,y,ZV],[-X,y,ZV],[[0,0],[2,0],[2,1.3],[0,1.3]],[.6,.55,.47],null,0,1,0);for(const zz of[ZV-.45,ZH])for(let k=0;k<4;k++){const x=-X+.15+k*1.85;kasten('stein',x,y,zz,x+1.2,y+1.1,zz+.45,col);kasten('putz',x-.05,y+1.1,zz-.05,x+1.25,y+1.25,zz+.5,mal(QU,1.05));}}
    else if(haupt){const e=.5,y=th+.18,HS=2.8,A=[-X-e,y,ZV+e],B=[X+e,y,ZV+e],Cc=[X+e,y,ZH-e],D=[-X-e,y,ZH-e],F1=[-1.5,y+HS,0],F2=[1.5,y+HS,0];dachfl(A,B,F2,F1,tc);dachfl(Cc,D,F1,F2,mal(tc,.92));dachfl(B,Cc,F2,F2,tc);dachfl(D,A,F1,F1,tc);q4('holz',D,Cc,B,A,[[0,0],[3,0],[3,2],[0,2]],mal(HZD,.8));kasten('ziegel',-1.55,y+HS-.08,-.13,1.55,y+HS+.14,.13,mal(tc,.7),'u');spitze(-1.5,y+HS,0,true);spitze(1.5,y+HS,0,false);}
    else{const st=.95,y=th+.18,w=ZV-ZH,o2={dach:tc,holz:HZD,putz:[.72,.66,.52],muster:1};wo(-X-.05,y,ZH,Math.PI/2,()=>K.dach(w,2*X+.1,0,st,o2,.4));for(const[x,zz,ry]of[[X+.02,ZV,Math.PI/2],[-X-.02,ZH,-Math.PI/2]])wo(x,y,zz,ry,()=>K.giebel(w,w/2*st,o2,0));}
    // Fallgatter, hochgezogen: nur der untere Teil mit den Spitzen ragt in den Bogen
    for(let x=-2.25;x<=2.3;x+=.56){const top=bogen(x);kasten('holz',x-.065,3.75,ZV-.62,x+.065,top+.05,ZV-.5,mal(HZD,.7),'ou');kasten('holz',x-.035,3.55,ZV-.6,x+.035,3.75,ZV-.53,EI);}
    for(const y of[3.95,4.55]){const x=Math.sqrt(Math.max(0,RB*RB-Math.max(0,y+.1-KY)**2));kasten('holz',-x,y,ZV-.6,x,y+.11,ZV-.49,mal(HZD,.8));}
    // Banner auf den Flanken
    };
  /* Torflügel: Bohlen, Eisenbänder, Nägel. s = Seite, Drehpunkt an der Laibung */
  const fluegel=(s)=>{const nb=6,b=RB/nb;for(let i=0;i<nb;i++){const a=i*b,x0=s<0?a:-a-b,x1=x0+b-.012,xm=(a+b/2),t=bogen(RB-xm)-.04;kasten('holz',x0,.06,-.07,x1,t,.07,mal(HZ,zw(.62,.95)));}
    for(const y of[.45,1.6,2.75,3.8]){const e=y<3?RB:RB*(y>3.5?.7:.95),x0=s<0?.04:-e,x1=s<0?e:-.04;if(y>3.5){kasten('holz',s<0?.9:-RB+.08,y,.07,s<0?RB-.08:-.9,y+.13,.10,[.10,.095,.09]);continue;}kasten('holz',x0,y,.07,x1,y+.15,.10,[.10,.095,.09]);kasten('holz',x0,y,-.10,x1,y+.15,-.07,[.08,.075,.07]);for(let x=Math.min(x0,x1)+.12;x<Math.max(x0,x1);x+=.34)kasten('holz',x-.03,y+.045,.10,x+.03,y+.105,.135,[.24,.22,.2],'h');}
    const rx=s<0?RB-.28:-RB+.28;kasten('holz',rx-.11,1.95,.11,rx+.11,2.0,.15,[.24,.22,.2]);kasten('holz',rx-.11,2.2,.11,rx+.11,2.25,.15,[.24,.22,.2]);for(const e of[-.11,.08])kasten('holz',rx+e,1.95,.11,rx+e+.03,2.25,.15,[.24,.22,.2]);};
  const torZu=()=>{for(const s of[-1,1])wo(s*(RB-.01),0,.75,0,()=>fluegel(s));};
  const torAuf=()=>{wo(-RB+.08,0,.75,1.62,()=>fluegel(-1));rein(new THREE.Matrix4().makeRotationY(-1.3).setPosition(RB-.1,0,.75),()=>rein(new THREE.Matrix4().makeRotationZ(.05),()=>fluegel(1)));
    for(let i=0;i<22;i++)rein(new THREE.Matrix4().makeRotationY(z()*6).setPosition(zw(-2.2,2.2),.07+zw(0,.1),zw(-3.2,.9)),()=>kasten('holz',-zw(.15,.8),0,-.08,zw(.15,.6),.07,.08,mal(HZ,zw(.6,1.2))));};
  /* ---------- Zusammenbau in wenige Netze ---------- */
  let tn=0;
  const NC=Math.min(5,Math.max(1,Math.round(n/5))),BL=[...Array(NC)].map(()=>[]),TEILE={},meshes=[],mat=K.mat(o.Z),
    dirty=new Set(),CH=[];
  SK.forEach((q,i)=>{const c=Math.min(NC-1,i*NC/n|0);BL[c].push([q,i]);});
  const TY=nb?['eck','okt2','eck','rund2','eck','okt2','eck']:po?['eck','okt2','rund','okt','eck','rund2','okt2']:al?['eck','eck','eck','eck','eck','eck','eck']:it?['eck','okt2','eck','rund2','eck','okt2','eck']:es?['eck','rund2','eck','rund2','eck','schale','okt2']:flachT?(by?['eck','okt2','eck','rund2','eck','okt2']:['eck','rund2','eck','eck','rund2']):fr?['rund','rund','okt','rund','rund','schale','rund']:en?['rund2','okt2','rund2','eck','rund2','okt2','schale']:['rund','walm','schale','okt','sattel','holz','rund2','eck','okt2','walm'];
  /* Rus: Blockturm mit überstehendem Wehrgang und hohem Zeltdach */
  const zeltturm=(cz,w,th)=>{const x=w/2,H=th+.2,c=ST,dk=mal(ST,.5);kasten('holz',-x,-2,cz-x,x,H,cz+x,c,'u');for(let y=.5;y<H-.3;y+=.62)kasten('holz',-x-.12,y,cz-x-.12,x+.12,y+.13,cz+x+.12,dk,'ou');
    const X=x+.55;kasten('holz',-X,H,cz-X,X,H+1.9,cz+X,mal(c,1.08),'');for(let u=-X+.7;u<X-.4;u+=1.25)for(const s of[-1,1]){kasten('holz',u,H+.7,cz+s*X-.03,u+.35,H+1.25,cz+s*X+.03,[.08,.06,.05],'');kasten('holz',s*X-.03,H+.7,cz+u,s*X+.03,H+1.25,cz+u+.35,[.08,.06,.05],'');}
    const A=[[-X-.35,cz+X+.35],[X+.35,cz+X+.35],[X+.35,cz-X-.35],[-X-.35,cz-X-.35]],y=H+1.9,T=[0,y+w*1.25,cz];for(let i=0;i<4;i++){const a=A[i],b=A[(i+1)%4];q4('ziegel',[a[0],y,a[1]],[b[0],y,b[1]],T,T,[[0,0],[w/2,0],[w/4,3],[w/4,3]],mal(DACH[0],[1.1,.95,.85,1][i]));}
    kasten('holz',-.12,T[1]-.3,cz-.12,.12,T[1]+1.0,cz+.12,dk,'u');};
  /* Polen: Barbakane vor dem Haupttor, vorn und hinten offen (Trefferflächen: 010) */
  const barbakane=()=>{const cz=ZV+13,R=11,H=4.6,col=mal(ST,.98),zr=(p,s)=>[s*R*Math.sin(p),-(cz+R*Math.cos(p))];
    for(const s of[-1,1]){for(let k=0;k<6;k++){const p0=(40+k*100/6)*Math.PI/180,p1=(40+(k+1)*100/6)*Math.PI/180,A=zr(p0,s),B=zr(p1,s),l=Math.hypot(B[0]-A[0],B[1]-A[1]);
          wo((A[0]+B[0])/2,0,(A[1]+B[1])/2,Math.atan2(A[1]-B[1],B[0]-A[0]),()=>{kasten('stein',-l/2-.12,-2,-.65,l/2+.12,H,.65,col,'u');kasten('putz',-l/2-.14,H-.25,-.75,l/2+.14,H,.75,mal(QU,1.3));for(const u of[-l/4,l/4]){kasten('stein',u-.5,H,.2,u+.5,H+.9,.65,col,'u');kasten('stein',u-.5,H,-.65,u+.5,H+.9,-.2,col,'u');kasten('stein',u-.06,1.8,-.68,u+.06,2.9,.68,DU,'');}});}
      {const[x,z_]=zr(140*Math.PI/180,s),z1=-2.6;kasten('stein',x-.55,-2,z_,x+.55,H-.6,z1,col,'u');kasten('putz',x-.65,H-.85,z_,x+.65,H-.6,z1,mal(QU,1.3));}
      for(const p of[40,90,140]){const[x,z_]=zr(p*Math.PI/180,s),r=1.25,n=8,h2=H+2.2,P8=(k,y,rr)=>{const a=k/n*6.2832;return[x+Math.sin(a)*rr,y,z_+Math.cos(a)*rr];};for(let k=0;k<n;k++){q4('stein',P8(k,-2,r),P8(k+1,-2,r),P8(k+1,h2,r),P8(k,h2,r),[[0,0],[.5,0],[.5,3],[0,3]],mal(col,k%2?1.06:.92));const T=[x,h2+2.6,z_];q4('ziegel',P8(k,h2,r+.25),P8(k+1,h2,r+.25),T,T,[[0,0],[.5,0],[.25,1.5],[.25,1.5]],mal(DACH[0],k%2?1.05:.9));}}}};
  const turm=q=>{const c=C(q,0),a=Math.atan2(c[2],c[3]),ty=TY[tn%TY.length],k=++tn,v=(k*.618)%1,tint=.84+.30*((k*.377)%1),warm=.95+.11*((k*.73)%1),r=2.6+1.25*v,th=h+2.1+3.6*((k*.445)%1),fahne=k%3===0,schiefer=DACH[4];
    wo(c[0],q.y,c[1],a,()=>{if(ru)zeltturm(.9,5.2+.6*v,th-1.6);else if(ty==='rund')rund(.9,r,th,{kragen:fr||k%2,steil:fr?1.75+.3*v:1.15+.35*v,tc:fr?DACH[k%6]:null},true,tint,fahne,warm);else if(ty==='rund2')rund(.9,r+.2,th-1.2,{kragen:true,steil:0},false,tint,false,warm);
      else if((en||flachT)&&ty==='okt2')rund(.9,r+.25,th-.8,{n:8,kragen:true,steil:0},false,tint,false,warm);else if(ty==='okt'||ty==='okt2')rund(.9,r+.25,th-(ty==='okt'?0:.8),{n:8,kragen:ty==='okt2',steil:ty==='okt'?1.45:.85,tc:ty==='okt'?schiefer:null},true,tint,fahne,warm);
      else if(ty==='schale')schale(.9,r+.2,th-.8,tint);else if(ty==='walm')eckig(.9,5.2+1.6*v,5.2+1.2*((k*.29)%1),th,'walm',tint,fahne,warm);else if(ty==='sattel')eckig(.9,5.0+1.1*v,5.4+1.4*((k*.71)%1),th-.6,'sattel',tint,fahne,warm);
      else if(ty==='holz')eckig(.9,5.0+.8*v,5.0+.6*v,th-1.8,'walm',tint,false,warm,1);else eckig(.9,5.8+v,5.6,th-.4,'zinnen',tint,false,warm);});};
  let tore=0;
  BL.forEach((L,ci)=>{K.beginn();const R={},marke=(key,name,fn)=>{const a=K.zahl();fn();const b=K.zahl();if(b>a)((R[key]||(R[key]={}))[name]||(R[key][name]=[])).push([a,b]);};
    for(const[q,i]of L){K.saat((o.saat%9973)*13+i*977+5);sd=((o.saat|0)*31+i*7919)%2147483646+1;
      if(q.tor!=null){const c=C(q,q.L/2),a=Math.atan2(c[2],c[3]),haupt=q.tor===0,key=q.schluessel;const m=q.L/2;
        marke('fest','a',()=>{for(const[a0,b0]of[[0,m-3.4],[m+3.4,q.L]]){mauer(q,a0,b0);zinnen(q,a0,b0);}
          wo(c[0],q.y,c[1],a,()=>{torbau(haupt,tore);
            const e=tore%2?-1:1;
            for(const s of[-1,1]){wo(s*6.6,0,0,0,()=>{
              if(ru)zeltturm(.8,5.6,h+(haupt?2.6:1.8));else if(it||es||al)eckig(.8,5.6,5.6,h+(haupt?4.0:3.0),'zinnen',s>0?.96:1.04,false);else if(fr)rund(.95,haupt?3.45:3.1,h+(haupt?4.2:3.2),{kragen:true,steil:1.85,n:18,tc:SL},true,s>0?.98:1.04,s>0);else if(en)rund(.95,haupt?3.5:3.2,h+(haupt?3.9:3.0),{kragen:true,steil:0,n:18},false,s>0?.98:1.04,false);else if(flachT)eckig(.95,6.1,6.3,h+(haupt?4.2:3.1),'zinnen',s>0?.98:1.04,false);else if(haupt)rund(.95,s*e>0?3.5:3.25,h+(s*e>0?5.0:4.0),{kragen:s*e>0,steil:s*e>0?1.2:1.55,n:s*e>0?20:8},true,s>0?.98:1.05,s*e>0);else eckig(.8,5.6,5.6+(s>0?.6:0),h+(s>0?3.6:2.7),s*e>0?'walm':'sattel',s>0?.95:1.06,false);});
              const bz=ru?.8+2.8+.2:it||es||al?.8+2.8+.19:fr?.95+(haupt?3.45:3.1)+.57:en?.95+(haupt?3.5:3.2)+.57:flachT?.95+3.15+.19:haupt?(s*e>0?.95+3.5:.95+3.25)+.02:.8+(5.6+(s>0?.6:0))/2+.19;banner(s*6.6,h+.4,bz,1.5,3.2);}});if(po&&haupt)barbakane();tore++;});
        marke(key,'zu',()=>wo(c[0],q.y,c[1],a,torZu));marke(key,'auf',()=>wo(c[0],q.y,c[1],a,torAuf));
        continue;}
      const Lq=q.L,br=q.key!=null,ziel=br?q.key:'fest',hurdeHier=!flachT&&(o.gang?i%2===0:i%4===1),gangHier=o.gang?i%2===1||flachT:!flachT&&i%5===3;
      marke(ziel,br?'heil':'a',()=>{mauer(q,0,Lq);zinnen(q,0,Lq);
        if(i%3===0)pfeiler(q,zw(1.5,2.2)+(i%2?0:.2));if(i%4===2)pfeiler(q,Lq-zw(1.6,2.4));if(i%5===0){pfeiler(q,Lq*.33);pfeiler(q,Lq*.68);}
        for(let u=2.6+zw(0,1.5);u<Lq-2;u+=zw(3.6,5.6))if(z()<.75&&!(i%5===0&&(Math.abs(u-Lq*.33)<1.2||Math.abs(u-Lq*.68)<1.2)))schartenWand(q,u,h*.5+(i%2)*.4);
        for(let k=0,m=z()<.45?1:z()<.3?2:0;k<m;k++)flicken(q);
        for(let u=zw(1.5,3);u<Lq-1;u+=zw(4.2,6))innenPfeiler(q,u);});
      // Holzaufbauten eigens: sie verschwinden mit dem ersten Schaden und wo Leitern anliegen
      if((hurdeHier||gangHier)&&!al)marke(ziel,br?'holz':'a',()=>{if(hurdeHier){const l=zw(6,9.5),a0=zw(3.6,Lq-3.6-l);hurde(q,a0,a0+l);}else gang(q,zw(2.5,4),Lq-zw(2.5,4));});
      if(br&&!o.eigenBresche){marke(ziel,'s1',()=>{angeschlagen(q,1,0,Lq);});marke(ziel,'s2',()=>{angeschlagen(q,2,0,Lq);});marke(ziel,'schutt',()=>bresche(q,0,Lq));}}
    for(const[q,i]of L)if(q.alb){K.saat(i*331+5);sd=i*7919+1;const c=C(q,0),a=Math.atan2(c[2],c[3]);marke('fest','a',()=>wo(c[0],q.y,c[1],a,()=>{const col=stein(.98,1.04),zm=ALB,r=3.1,th=h+3.4;
      eckig(zm,2*r,2*r,th,'zinnen',1.02,false,1.04);
      for(const s of[-1,1]){kasten('putz',s*1.3-.2,h-.9,1.2,s*1.3+.2,h+.95,zm-r,col,'u');for(let k=0;k<6;k++){const z0=1.45+(zm-r-1.45)*k/6,z1=1.45+(zm-r-1.45)*(k+1)/6,bg=t=>h-3.4+2.6*Math.sin(Math.PI*t);q4('putz',[s*1.5,bg(k/6),z0],[s*1.5,bg((k+1)/6),z1],[s*1.5,h-.3,z1],[s*1.5,h-.3,z0],[[z0/2,0],[z1/2,0],[z1/2,1],[z0/2,1]],mal(col,.9));}}
      kasten('holz',-1.3,h-.3,1.2,1.3,h,zm-r,mal(HZ,.9),'');}));}
    for(const[q,i]of L)if(q.turm){K.saat((o.saat%9973)*7+i*613+11);sd=((o.saat|0)*17+i*3571)%2147483646+1;tn=((o.saat>>>0)%TY.length)+q.turmNr;marke('fest','a',()=>turm(q));}
    const m=K.netz();m.material=mat;m.receiveShadow=m.castShadow=true;CH[ci]={m,R,an:{}};meshes.push(m);});
  /* sichtbare Teile als Index: Verstecktes kostet nichts */
  const index=c=>{const V=[];let s=0;for(const k in c.R)for(const nm in c.R[k])if(c.an[k+'|'+nm]!==false){for(const r of c.R[k][nm]){V.push(r);s+=r[1]-r[0];}}const I=new Uint32Array(s);let j=0;for(const[a,b]of V)for(let i=a;i<b;i++)I[j++]=i;c.m.geometry.setIndex(new THREE.BufferAttribute(I,1));};
  for(const c of CH){for(const k in c.R){for(const nm of['s1','s2','schutt','auf'])if(c.R[k][nm])c.an[k+'|'+nm]=false;}c.m.geometry.computeBoundingSphere();index(c);}
  const teil=(key,nm)=>{const L=CH.filter(c=>c.R[key]&&c.R[key][nm]);return L.length?{netze:L.map(c=>({m:c.m,R:c.R[key][nm]})),zeig(v){for(const c of L){if((c.an[key+'|'+nm]!==false)===v)continue;c.an[key+'|'+nm]=v;index(c);}}}:{zeig(){}};};
  for(const q of SK){if(q.tor!=null){const zu=teil(q.schluessel,'zu'),auf=teil(q.schluessel,'auf');TEILE[q.schluessel]={zeig(v){zu.zeig(v);auf.zeig(!v);}};}else if(q.key!=null){const k=q.key;TEILE[k]={heil:teil(k,'heil'),s1:teil(k,'s1'),s2:teil(k,'s2'),schutt:teil(k,'schutt'),holz:teil(k,'holz')};}}
  K.ERS=null;return{meshes,mat,TEILE};}
return{bauen};})();
/*<WEHR*/
/*STADTBAU>*/
/* Umkämpfte Stadt (27.12.2026): Bebauungsplan und Kleinkram. plan() rechnet nur Grundrisse (ohne Three.js, in Node prüfbar): große Bauten, geschlossene Straßenfronten,
   Hinterhäuser und Höfe in den Blöcken, die RI.haus() als bebaubar kennt. Straßen, Gasse und Markt bleiben, wie das Spiel sie kennt. kram() baut daraus Höfe, Schuppen, Gärten,
   Marktstände, Rinnen und die Vorstadt als wenige feste Netze. */
const STADTBAU=(()=>{
const PI=Math.PI,TAU=PI*2;
/* o={RI,s:Richtung,ep,rnd,sperr:[schon gesetzte Rechtecke],gross:[{art,w,d,ort:'markt'|'kirche'|'block'|'rand',pflicht}]}; Rechteck: {x,z,ry,c,s,hb,ht}, Vorderseite nach (s,c) */
function plan(o){const{RI,rnd:z}=o,wahl=a=>a[Math.floor(z()*a.length)],zw=(a,b)=>a+(b-a)*z();
  const BX=o.sperr||[],GR=[],HA=[],HOF=[],LUE=[],A={gross:GR,haeuser:HA,hof:HOF,luecken:LUE,box:BX};
  /* Baufläche einmal im Halbmeterraster, danach nur noch nachsehen */
  const HW=RI.rmax||112,HN=Math.ceil(HW*4)+1,HR=new Float32Array(HN*HN);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HR[j*HN+i]=RI.haus(RI.cx-HW+i*.5,RI.cz-HW+j*.5,0);
  const haus=(x,zz)=>{const i=Math.round((x-RI.cx+HW)*2),j=Math.round((zz-RI.cz+HW)*2);return i<0||j<0||i>=HN||j>=HN?0:HR[j*HN+i];};
  const kasten=(x,zz,ry,b,t)=>({x,z:zz,ry,c:Math.cos(ry),s:Math.sin(ry),hb:b/2,ht:t/2});
  const punkt=(b,u,v)=>[b.x+u*b.hb*b.c+v*b.ht*b.s,b.z-u*b.hb*b.s+v*b.ht*b.c];
  const innen=(b,pad)=>{const nu=Math.max(1,Math.ceil(b.hb/.9)),nv=Math.max(1,Math.ceil(b.ht/.9));for(let i=-nu;i<=nu;i++)for(let j=-nv;j<=nv;j++){if(Math.abs(i)<nu&&Math.abs(j)<nv&&(i+j&1))continue;const p=punkt(b,i/nu,j/nv);if(haus(p[0],p[1])<=(pad||0))return false;}return true;};
  const trifft=(a,b,tol)=>{const dx=b.x-a.x,dy=b.z-a.z,r=Math.hypot(a.hb,a.ht)+Math.hypot(b.hb,b.ht);if(dx*dx+dy*dy>r*r)return false;
    for(const[p,q]of[[a,b],[b,a]])for(const[ex,ez,l]of[[p.c,-p.s,p.hb],[p.s,p.c,p.ht]]){const w=Math.abs(q.c*ex-q.s*ez)*q.hb+Math.abs(q.s*ex+q.c*ez)*q.ht;if(Math.abs(dx*ex+dy*ez)>l+w-tol)return false;}return true;};
  const passt=(b,pad,tol)=>innen(b,pad)&&!BX.some(q=>trifft(b,q,q.art?.02:tol==null?.12:tol));
  const nimm=(b,m)=>{Object.assign(b,m||{});BX.push(b);return b;};
  /* freie Fläche im Raster, für die Suche nach Bauplätzen */
  const R0=Math.ceil(RI.rmax||110),FR=[];for(let i=-R0;i<=R0;i+=2)for(let j=-R0;j<=R0;j+=2){const x=RI.cx+i,zz=RI.cz+j,h=haus(x,zz);if(h>2)FR.push([x,zz,h]);}
  /* nächste Kante eines Blocks: Richtung zur Straße, Gasse oder zum Markt */
  const kante=(x,zz)=>{const e=.7,h=RI.haus(x,zz,0),gx=RI.haus(x+e,zz,0)-h,gz=RI.haus(x,zz+e,0)-h;return Math.atan2(-gx,-gz);};
  const PLZ=RI.plz||[],GAS=RI.gas||[],SL=PLZ.length||GAS.length?RI.rmax:104,mass=Math.max(1,(FR.length*4)/9000);   // große Stadt: weitere Plätze und Gassen, Mengen nach Fläche
  const markt=(a)=>{const q=RI.mr(a);return[RI.cx+Math.sin(a)*q,RI.cz-o.s*Math.cos(a)*q];};
  const marktP=a=>{const p=markt(a),q=markt(a+.02),l=Math.hypot(q[0]-p[0],q[1]-p[1]);let nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;if(nx*(p[0]-RI.cx)+nz*(p[1]-RI.cz)<0){nx=-nx;nz=-nz;}return[p[0],p[1],nx,nz];};
  /* ---- große Bauten ---- */
  for(const g of o.gross){let best=null,bw=1e9;
    if(g.sek!=null){   /* Besuchsstadt: fester Bauplatz im Viertel, unabhängig von der Ausbaustufe. Vorderseite zum Markt, notfalls etwas kleiner */
      for(const f of[1,.9,.8,.72,.64,.56]){for(const[x,zz,h]of FR){const a=Math.atan2(x-RI.cx,-o.s*(zz-RI.cz)),da=Math.atan2(Math.sin(a-g.sek),Math.cos(a-g.sek));if(Math.abs(da)>.62||h<Math.min(g.w,g.d)*f*.3)continue;
          const q=Math.hypot(x-RI.cx,zz-RI.cz),w=q*(g.fern?-.4:1)+Math.abs(da)*14;if(w>=bw)continue;const dreh=o.plan?-o.s*(RI.dreh||0):0,ry=Math.round((Math.atan2(RI.cx-x,RI.cz-zz)-dreh)/(PI/2))*PI/2+dreh,b=kasten(x,zz,ry,g.w*f,g.d*f);if(passt(b,.2)){bw=w;best=b;}}
        if(best)break;}
      GR.push(best?nimm(best,{art:g.art,m:g,k:best.hb*2/g.w}):null);continue;}
    if(g.ort==='markt'){for(let k=0;k<90;k++){const a=(k+z()*.6)/90*TAU,[x,zz,nx,nz]=marktP(a),b=kasten(x+nx*(g.d/2+.25),zz+nz*(g.d/2+.25),Math.atan2(-nx,-nz),g.w,g.d);const w=z()+(g.fern&&GR.length&&GR[GR.length-1]?-Math.min(1.4,Math.hypot(b.x-GR[GR.length-1].x,b.z-GR[GR.length-1].z)/30):0);if(w<bw&&passt(b,.08)){bw=w;best=b;}}}
    else for(const[x,zz,h]of FR){if(h<Math.min(g.w,g.d)*.42)continue;const r0=kante(x,zz);for(let k=0;k<4;k++){const b=kasten(x,zz,r0+k*PI/2,g.w,g.d);let nah=1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,1],[0,-1],[1,0],[-1,0]]){const p=punkt(b,u,v),dx=p[0]-RI.cx,dy=p[1]-RI.cz;nah=Math.min(nah,Math.hypot(dx,dy)-RI.mr(Math.atan2(dx,-o.s*dy)));}
          if(g.ort==='kirche'&&nah<9)continue;let w=(g.ort==='rand'?-nah*.05:nah*.03)+z()*.5+k%2*.1;if(g.ort==='kirche'){for(const q of GR)if(q&&/kirche|kapelle|tempel/.test(q.art))w-=Math.min(3,Math.hypot(q.x-x,q.z-zz)/18);for(const q of PLZ)w-=Math.max(0,1.6-Math.max(0,Math.hypot(q.x-x,q.z-zz)-Math.min(q.hb,q.ht)-Math.min(g.w,g.d)/2)*.16);}
          if(w<bw&&passt(b,.25)){bw=w;best=b;}}}
    GR.push(best?nimm(best,{art:g.art,m:g}):null);}
  /* ---- geschlossene Fronten ---- */
  const versuch=(P,M,klasse,tol)=>{const[x,zz,ex,ez]=P,rz=Math.atan2(-ex,-ez);for(const kb of[1,.84,.7])for(const kt of[1,.8,.62]){const b=Math.max(M.min,M.b*kb),t=Math.max(M.tmin,M.t*kt),vs=M.vor*(kb===1?1:.4),k=kasten(x+ex*(t/2+.12+vs),zz+ez*(t/2+.12+vs),rz+M.dr,b,t);if(passt(k,.04,tol))return nimm(k,{h:M.h,r:M.r,zeile:klasse});}return null;};
  const maß=(kl)=>{const e=o.ep,ant=e<=1,reich=kl==='markt'?zw(.7,1):kl==='strasse'?zw(.3,.85):kl==='gasse'?zw(0,.45):zw(0,.35);
    const b=kl==='markt'?zw(6,8):kl==='strasse'?zw(5.1,7.4):zw(4.4,6.2),t=kl==='markt'?zw(7.2,8.2):kl==='strasse'?zw(6.2,7.8):zw(4.6,6);
    const h=ant?(kl==='markt'?(z()<.4?8.7:7.3):kl==='strasse'?(z()<.45?7.3:4.6):z()<.2?7.3:4.6):(kl==='markt'?8.4:kl==='strasse'?(z()<.45?8.4:6):z()<.42?6:3.4);
    return{b:b*(ant?1.08:1)*(SL>104?1.15:1),t:t*(SL>104?1.08:1),h,r:reich,min:4.2,tmin:4,vor:zw(0,kl==='gasse'?.5:.22),dr:o.plan?0:zw(-.035,.035)};};
  const front=(n,at,kl,tol)=>{let l=0,vor=null;while(l<n){const M=maß(kl),P=at(l+M.b/2);if(!P){l+=.6;vor=null;continue;}const k=versuch(P,M,kl,tol);if(k){l+=(M.b+k.hb*2)/2;if(z()<.10){LUE.push([k,1.5]);l+=1.5;}else l+=.02;vor=k;}else l+=.3;}};
  {let n=0;const S=[0];for(let i=1;i<=360;i++){const p=markt((i-1)/360*TAU),q=markt(i/360*TAU);S.push(n+=Math.hypot(q[0]-p[0],q[1]-p[1]));}   // Marktfront
    front(n,l=>{let i=1;while(i<360&&S[i]<l)i++;return marktP((i-1+(l-S[i-1])/(S[i]-S[i-1]))/360*TAU);},'markt',1);}
  for(const a of RI.stra)for(const s of[-1,1])front(SL,l=>{const q=RI.PR+2+l,m=RI.st(a,q),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'strasse',1);
  for(const q of PLZ)for(let k=0;k<4;k++){const u=k&1?q.ht:q.hb,v=k&1?q.hb:q.ht,w=q.ry+k*PI/2,nx=Math.sin(w),nz=Math.cos(w);front(u*2,l=>[q.x+nx*v+nz*(l-u),q.z+nz*v-nx*(l-u),nx,nz],k?'strasse':'markt',1);}
  /* Linienzug einer Gasse: Punkt auf der Hauslinie der Seite e */
  const zugAt=(g,e)=>{const S=[0];for(let i=1;i<g.P.length;i++)S.push(S[i-1]+Math.hypot(g.P[i][0]-g.P[i-1][0],g.P[i][1]-g.P[i-1][1]));return[S[S.length-1],l=>{let i=1;while(i<S.length-1&&S[i]<l)i++;const a=g.P[i-1],b=g.P[i],k=(l-S[i-1])/(S[i]-S[i-1]||1),n=S[i]-S[i-1]||1,tx=(b[0]-a[0])/n,tz=(b[1]-a[1])/n;return[a[0]+(b[0]-a[0])*k+tz*e*g.b,a[1]+(b[1]-a[1])*k-tx*e*g.b,tz*e,-tx*e];}];};
  GAS.forEach((g,i)=>{for(const e of[-1,1]){const[n,at]=zugAt(g,e);front(n,at,g.b>2.5&&(i*7%5<3)?'strasse':'gasse',1);}});
  front(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'gasse',1.1);
  /* ---- Hinterhäuser: Flügel quer an der Rückseite, dann freie Bauten im Blockinneren ---- */
  for(const h of HA.concat(BX.filter(b=>b.zeile))){if(z()>(o.dicht||.62)||h.ht<2)continue;const s=z()<.5?-1:1,b=zw(3.9,4.8),t=zw(4,7);for(const kt of[1,.7]){const T=Math.max(3.6,t*kt),q=s*(h.hb-b/2-.05),v=-(h.ht+T/2-.35),x=h.x+q*h.c+v*h.s,zz=h.z-q*h.s+v*h.c,k=kasten(x,zz,h.ry+(z()<.5?0:PI),b,T);
      if(innen(k,.3)&&!BX.some(p=>p!==h&&trifft(k,p,.15))){nimm(k,{h:h.h>5&&z()<.4?6:3.4,r:h.r*.5,zeile:'hinten'});break;}}}
  const richt=(x,zz)=>{let bd=1e9,ry=0;for(const b of HV){const d=(b.x-x)**2+(b.z-zz)**2;if(d<bd){bd=d;ry=b.ry;}}return ry;},HV=BX.filter(b=>b.zeile&&b.zeile!=='hinten');A.richt=richt;
  for(let k=0;k<1500*mass;k++){const f=wahl(FR);if(!f)break;if(f[2]<4)continue;const b=zw(4.2,5.6),t=zw(4,5.4),q=kasten(f[0]+zw(-1,1),f[1]+zw(-1,1),richt(f[0],f[1])+wahl([0,PI/2,PI,-PI/2]),b,t);if(z()<(o.leer||.1))continue;const weit=kasten(q.x,q.z,q.ry,b+.5,t+.5);if(passt(weit,.2,.0))nimm(q,{h:z()<.25?6:3.4,r:zw(0,.3),zeile:'hinten'});}
  for(const b of BX)if(b.zeile)HA.push(b);
  /* ---- Höfe: was frei bleibt. Abstand zum nächsten Haus und zur Straße bestimmt den Inhalt ---- */
  const abst=(x,zz)=>{let m=haus(x,zz);if(m<=0)return 0;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(X*X+Z*Z>500)continue;const u=Math.max(0,Math.abs(X*b.c-Z*b.s)-b.hb),w=Math.max(0,Math.abs(X*b.s+Z*b.c)-b.ht),d=Math.hypot(u,w);if(d<m)m=d;}for(const h of HOF){const d=Math.hypot(h.x-x,h.z-zz)-h.r;if(d<m)m=d;}return m;};A.abst=abst;
  for(const[art,r,n]of[['garten',2.3,40],['garten',1.7,40],['baum',1.5,26],['schuppen',1.35,46],['holz',1,40],['mist',1,14],['busch',.75,60]].map(q=>[q[0],q[1],Math.round(q[2]*(1+(mass-1)*(q[0]==='garten'||q[0]==='baum'?.8:.45)))])){for(let k=0,c=0;k<n*22&&c<n;k++){const f=wahl(FR);if(!f)break;const x=f[0]+zw(-1.4,1.4),zz=f[1]+zw(-1.4,1.4),d=abst(x,zz);if(d<r+.1)continue;HOF.push({art,x,z:zz,r:Math.min(d-.1,r*1.5),ry:richt(x,zz)+(z()<.5?PI/2:0)});c++;}}
  /* Mauern und Zäune: Lücken in der Straßenfront schließen, soweit dahinter ein Hof liegt */
  const ZA=A.zaun=[];const frei=(x,zz)=>{if(haus(x,zz)<=.05)return false;for(const b of BX){const X=x-b.x,Z=zz-b.z;if(Math.abs(X*b.c-Z*b.s)<b.hb+.05&&Math.abs(X*b.s+Z*b.c)<b.ht+.05)return false;}return true;};
  const linie=(n,at,art)=>{let an=null,le=null;for(let l=0;l<=n;l+=.6){const P=at(l),f=P&&frei(P[0]+P[2]*.35,P[1]+P[3]*.35);if(f){const p=[P[0]+P[2]*.35,P[1]+P[3]*.35];if(!an)an=p;le=p;if(Math.hypot(p[0]-an[0],p[1]-an[1])>3){ZA.push([an[0],an[1],p[0],p[1],art]);an=p;}}else{if(an&&Math.hypot(le[0]-an[0],le[1]-an[1])>.5)ZA.push([an[0],an[1],le[0],le[1],art]);an=null;}}};
  for(const a of RI.stra)for(const s of[-1,1])linie(SL>104?SL:100,l=>{const m=RI.st(a,RI.PR+2+l),ex=m[3]*s,ez=-m[2]*s;return[m[0]+ex*RI.SB,m[1]+ez*RI.SB,ex,ez];},'mauer');
  linie(RI.L,l=>{const s=l-RI.L/2,p=RI.pos(s,RI.GA).slice(),q=RI.pos(s,RI.GA+1).slice(),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[p[0],p[1],(q[0]-p[0])/n,(q[1]-p[1])/n];},'zaun');
  for(const g of GAS)for(const e of[-1,1]){const[n,at]=zugAt(g,e);linie(n,at,z()<.4?'zaun':'mauer');}
  linie(TAU*(RI.PR+6),l=>marktP(l/(RI.PR+6)),'mauer');
  return A;}

/* Vorstadt vor den Toren: Gärten, Zäune, ausgebrannte und stehende Hütten neben der Straße. Nur aus RI gerechnet, damit Bodenkarte und Bild dieselbe Lage haben. */
function vorstadt(RI,s,saat,gross){let q=(saat*131+977)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},L=[];
  const tore=[...RI.tor].map(i=>RI.wrapS(i*RI.seg));for(const t of tore)for(const e of[-1,1]){let l=9+z()*3;for(let k=0;k<(RI.G>2?4:3);k++){const haupt=Math.abs(t)<1,d=-(22+z()*17),S=t+e*(l+3);l+=7.5+z()*7;
      let nah=1e9;for(const o of tore)if(o!==t)nah=Math.min(nah,Math.abs(RI.wrapS(o-S)));if(nah<16)continue;const p=RI.pos(S,d).slice(),p1=RI.pos(S,d+1).slice();if(Math.abs(p[1])>gross[1]-14||Math.abs(p[0])>gross[0]-14)continue;
      const art=haupt?(k===1?'ruine':'garten'):(z()<.55?'huette':z()<.3?'ruine':'garten');L.push({art,x:p[0],z:p[1],ry:Math.atan2(p1[0]-p[0],p1[1]-p[1])+PI+(z()-.5)*.5,r:art==='garten'?4.2:3.4,k:z()});}}
  return L;}

/* Umland der großen Stadt (GEL.mauer.gross): Zeilen an den Torwegen, Handwerk am Rand, Felder, Obstwiesen, Heu. Am Haupttor hat der Verteidiger fast alles niedergebrannt (freies Feld für den Sturm);
   Antike: Gräber an der Straße und Landgüter; Neuzeit: Schussfeld frei, nur weit draußen Felder. hart = steht als Hindernis im Feld. */
function umland(RI,s,saat,gross,ep){let q=(saat*173+3511)%2147483646+1;const z=()=>{q=(q*16807)%2147483647;return q/2147483647;},zw=(a,b)=>a+(b-a)*z(),L=[],ant=ep<=1,nz=ep>=3,tore=[...RI.tor],weg=(i,d)=>RI.pos(i*RI.seg+Math.sin(d*.07+i)*d*.10,-d).slice(),
    WG=[];for(const i of tore)for(let d=16;d<104;d+=4)WG.push(weg(i,d));const X=gross[0]-14,Z=gross[1]-14,
    frei=(x,zz,r,wr)=>{if(Math.abs(x)>X||Math.abs(zz)>Z)return false;RI.at(x,zz);const p=RI.dv?RI.dv(x,zz):0;if(p>-20-r*.6)return false;for(const w of WG)if(Math.hypot(w[0]-x,w[1]-zz)<r*wr+2.6)return false;return!L.some(o=>Math.hypot(o.x-x,o.z-zz)<o.r+r+.6);},
    setz=(art,x,zz,ry,r,m,wr)=>{if(!frei(x,zz,r,wr==null?1:wr))return false;L.push(Object.assign({art,x,z:zz,ry,r,k:z()},m));return true;};
  if(!nz)for(const i of tore){const haupt=i===0,D=haupt?62:84;for(const e of[-1,1])for(let d=zw(25,30),k=0;d<D;k++){const a=weg(i,d),b=weg(i,d+1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*e,nzz=(b[0]-a[0])/l*e,f=(art,r,ab,m)=>setz(art,a[0]+nx*ab,a[1]+nzz*ab,Math.atan2(-nx,-nzz)+zw(-.12,.12),r,m,.72),w=z();let r=4.2;
        if(ant&&w<.55){r=2.1;f('grab',2.1,zw(5.2,6.4));}
        else if(haupt&&w<.72||d<44&&w<.45){r=3.9;f('ruine',3.6,zw(7.6,9));}
        else if(haupt)f(w<.86?'garten':'karren',w<.86?4.2:2.4,w<.86?zw(8,10):5.4);
        else if(w<.60){r=4.6;f('huette',4.3,zw(7.8,8.8),{hart:2.7,b:zw(5.4,7.4),t:zw(4.8,6),h:z()<.4?6:3.4});}
        else if(w<.68&&!L.some(o=>o.art==='schenke')){r=6;f('schenke',5.6,9.4,{hart:3.7});}
        else if(w<.78){r=5;f('schmiede',4.6,8.6,{hart:2.8});}
        else if(w<.90)f('garten',4.4,8.8);else f('schuppen',3.4,8,{hart:2.2});
        d+=r*2+zw(.6,3.4);}
    if(!haupt)for(let k=0;k<6;k++){const p=weg(i,zw(30,70));if(setz('karren',p[0]+zw(-4.6,4.6),p[1]+zw(-4.6,4.6),z()*6,1.2,{fl:1},0))break;}}
  const rand=(art,n,r,d0,d1,m,vorn)=>{for(let k=0,c=0;k<n*40&&c<n;k++){const S=zw(-.5,.5)*RI.L;if(!vorn&&Math.abs(S)<78)continue;const d=-zw(d0,d1),a=RI.pos(S,d).slice(),b=RI.pos(S,d+1).slice();if(setz(art,a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1])+zw(-.5,.5),r,m))c++;}};
  if(!nz){if(ant)rand('landgut',2,10,48,86,{hart:0});else{rand('muehle',2,3.6,40,80,{hart:1.6});}rand('gerber',1,5.2,24,32,{hart:0});rand('ziegelei',1,6.6,38,76,{hart:0});rand('obst',3,8,34,84);rand('schuppen',3,3.4,34,84,{hart:2.2});}
  rand('feld',nz?4:8,9.5,nz?98:30,nz?120:90,null,!nz);rand('heu',nz?3:6,2.6,nz?96:30,nz?120:86,null,true);
  return L;}

