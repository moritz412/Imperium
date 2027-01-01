/* ====================================================================================================
   Italien, Iberien und Al-Andalus in Früher Neuzeit (ep 3) und zur Zeit Napoleons (ep 4), 01.01. Häuser und große Bauten auf den Grundflächen von VOLKNZ.
   it: Palazzi mit Quadersockel, Fenstergiebeln und Kranzgesims, Loggien, Kuppelkirche mit Campanile. es: eiserne Balkone, Azulejo-Bänder, Plaza Mayor mit Ecktürmen,
   Kirche mit zwei Türmen und blauen Kuppeln. al: die Häuser des Mittelalters bleiben, große Bauten auf die neuen Grundflächen gestreckt. Werkzeug: 030e.
   ==================================================================================================== */
const VOLKSUEDNZ=(()=>{
const BLAU=[.16,.30,.62],GELB=[1.0,.74,.20],SCHIEF=[.28,.38,.52];
function werk(){const P=VOLKSUED.werk(),{K,HELL,CREME,f,HZ}=P,{kasten,mal,q4}=K;
  /* Rechteckfenster mit Gewände; dach: 'giebel'|'sims' */
  const fenster=(cx,y,b,h,o={})=>{f('glas',cx-b/2,y,cx+b/2,y+h,.02,[.20,.19,.20]);if(K.DET===2)return;const s=o.rahmen||CREME;kasten('stein',cx-b/2-.1,y-.14,0,cx+b/2+.1,y,.12,s,'h');kasten('stein',cx-b/2-.08,y+h,0,cx+b/2+.08,y+h+.14,.09,s,'h');
    if(!K.DET){for(const e of[-1,1])kasten('stein',cx+e*b/2+(e<0?-.08:0),y,0,cx+e*b/2+(e<0?0:.08),y+h,.06,s,'hu');kasten('holz',cx-.025,y,0,cx+.025,y+h,.035,mal(HZ,1.6),'h');}
    if(o.dach==='giebel'){kasten('stein',cx-b/2-.18,y+h+.26,0,cx+b/2+.18,y+h+.34,.18,s,'h');P.tri('stein',[cx-b/2-.18,y+h+.34,.16],[cx+b/2+.18,y+h+.34,.16],[cx,y+h+.68,.16],s);}
    else if(o.dach==='sims')kasten('stein',cx-b/2-.18,y+h+.28,0,cx+b/2+.18,y+h+.4,.2,s,'h');
    if(o.laden&&!K.DET)for(const e of[-1,1]){const x0=cx+e*(b/2+.1)+(e<0?-b*.46:0);kasten('holz',x0,y,0,x0+b*.46,y+h,.07,o.laden,'h');}};
  const achsen=(L,ab,fn)=>{const n=Math.max(1,Math.floor((L-.5)/ab)),g=L/n;for(let k=0;k<n;k++)fn(g*(k+.5),k,n,g);};
  /* eiserner Balkon unter einem Fenster */
  const balkon=(cx,y,b)=>{if(K.DET===2)return;kasten('stein',cx-b/2,y-.14,0,cx+b/2,y,.55,CREME,'h');const E=[.07,.07,.08];kasten('holz',cx-b/2,y+.92,.48,cx+b/2,y+1.0,.55,E);if(!K.DET)for(let x=cx-b/2+.03;x<cx+b/2;x+=.2)kasten('holz',x,y,.49,x+.035,y+.93,.53,E,'u');};
  /* Kachelband: abwechselnd blaue und gelbe Fliesen */
  const azulejo=(x0,x1,y,h)=>{if(K.DET===2){f('putz',x0,y,x1,y+h,.03,BLAU);return;}const n=Math.max(1,Math.round((x1-x0)/(h*.9))),g=(x1-x0)/n;f('putz',x0,y,x1,y+h,.025,[1.15,1.12,1.0]);
    for(let k=0;k<n;k++)f('putz',x0+g*k+g*.14,y+h*.14,x0+g*(k+1)-g*.14,y+h*.86,.035,k%2?GELB:BLAU);};
  /* Kranzgesims rundum */
  const gesims=(w,d,y,col)=>{kasten('stein',-w/2-.22,y-.12,-d/2-.22,w/2+.22,y+.1,d/2+.22,col||CREME,'');if(K.DET<2)kasten('stein',-w/2-.1,y-.3,-d/2-.1,w/2+.1,y-.12,d/2+.1,mal(col||CREME,.85),'o');};
  return{...P,fenster,achsen,balkon,azulejo,gesims};}
/* ---------------- Italien ---------------- */
/* Palazzo: ge Obergeschosse; bogen = Arkaden unten, loggia = offenes Dachgeschoss */
function palazzo(w,d,o){const P=werk(),{K,W1,HELL,CREME,f,seiten,sockel,bogen,fenster,achsen,gesims,walmC,ZI,HZ,LADEN}=P,{kasten,mal}=K,det=K.DET,ge=o.ge,eg=3.2,og=2.85,H=eg+og*ge,c=o.col||W1,m=o.m||'putz';sockel(w,d,.35);
  seiten(w,d,(i,L)=>{f('stein',0,0,L,eg,0,mal(CREME,.86),[.8,.8,1,1]);if(det<2)for(let y=.55;y<eg-.2;y+=.55)f('stein',0,y,L,y+.07,.012,[.52,.47,.38]);
    f(m,0,eg,L,H,0,c,[.96,.96,1,1]);kasten('stein',-.05,eg-.05,0,L+.05,eg+.15,.14,CREME,'h');
    if(i===0){if(o.bogen)achsen(L,2.1,(x,k,n,g)=>bogen(x,0,g*.7,eg-g*.35-.35,{r:CREME,t:.22,fill:[.14,.11,.09],z:.02}));
      else achsen(L,1.9,(x,k)=>{if(k===0)bogen(x,0,1.2,1.9,{r:CREME,t:.28,fm:'holz',fill:mal(HZ,1.1),z:.03});else fenster(x,1.0,.75,1.2);});}
    else if(i!==2)achsen(L,2.3,x=>fenster(x,1.1,.7,1.0));
    for(let g=0;g<ge;g++){const y=eg+og*g,top=g===ge-1;
      if(o.loggia&&top&&i<2){f('glas',.3,y+.5,L-.3,y+2.3,.015,[.13,.10,.08]);achsen(L-.6,1.6,(x,k,n,gw)=>{kasten('stein',.3+x-gw/2-.09,y+.5,0,.3+x-gw/2+.09,y+2.0,.16,CREME,'u');if(det<2)bogen(.3+x,y+.5,gw*.82,1.35,{r:CREME,t:.12,fill:[.13,.10,.08],z:.03});});kasten('stein',L-.39,y+.5,0,L-.21,y+2.0,.16,CREME,'u');kasten('stein',.2,y+.35,0,L-.2,y+.52,.2,CREME,'h');}
      else if(i!==2||det<2)achsen(L,1.9,x=>fenster(x,y+.65,.82,g===0?1.6:1.35,{dach:i===0?(g===0?'giebel':'sims'):null,laden:g?o.laden:null}));}});
  gesims(w,d,H);walmC(w+.35,d+.35,H+.1,1.25,o.dach);if(det<2)for(const s of[-1,1])P.kamin(s*w*.3,-d*.15,H,H+1.9,1,mal(c,.92),m);}
/* ---------------- Iberien ---------------- */
function casa(w,d,o){const P=werk(),{K,W1,CREME,f,seiten,sockel,bogen,fenster,achsen,balkon,azulejo,gesims,walmC,coppi,giebelC,HZ,OCKER}=P,{kasten,mal}=K,det=K.DET,ge=o.ge,eg=3.0,og=2.8,H=eg+og*ge,m=o.m||'putz',c=o.col||W1;sockel(w,d,.35);
  seiten(w,d,(i,L)=>{f(m,0,-.2,L,H,0,c,[.85,.85,1,1]);f('stein',0,-.2,L,.7,.015,[.80,.70,.52]);
    if(i===0){achsen(L,2.0,(x,k)=>{if(k===0){bogen(x,0,1.2,1.9,{r:OCKER,t:.3,fm:'holz',fill:mal(HZ,1),z:.04});}else{fenster(x,.95,.85,1.25,{rahmen:OCKER});if(!det)for(let u=-.3;u<=.31;u+=.2)kasten('holz',x+u-.02,.9,0,x+u+.02,2.25,.14,[.07,.07,.08]);}});
        azulejo(0,L,eg-.42,.4);}
    else if(i!==2)achsen(L,2.4,x=>fenster(x,1.1,.7,.9,{rahmen:OCKER}));
    for(let g=0;g<ge;g++){const y=eg+og*g;if(i!==2||det<2)achsen(L,1.9,x=>{if(i===0){fenster(x,y+.12,.85,1.9,{rahmen:CREME,dach:g===0?'sims':null,laden:o.laden});balkon(x,y+.12,1.4);}else fenster(x,y+.8,.75,1.2,{rahmen:CREME});});}
    if(o.fries&&i<2)azulejo(0,L,H-.5,.36);kasten('stein',-.06,H-.1,0,L+.06,H+.08,.2,OCKER,'h');});
  if(o.mirador&&ge){const y=eg+og*(ge-1)+.1,x=w*.18;kasten('holz',x-.9,y,d/2,x+.9,y+2.3,d/2+.7,mal(HZ,1.25),'u');for(const u of[-.45,.45])f&&K.wo(0,0,d/2+.71,0,()=>f('glas',x+u-.36,y+.7,x+u+.36,y+1.9,0,[.35,.42,.52]));K.wo(x,0,d/2+.35,0,()=>walmC(2.0,.9,y+2.3,.4,o.dach));}
  const Hh=coppi(w,d,H,o.dach,o.quer,.34);giebelC(w,d,H,Hh,m,c,o.quer);if(det<2)P.kamin(w*.27,-d*.2,H,H+Hh+.6,1,mal(c,.94),m);}
/* ---------------- große Bauten ---------------- */
function platz(w,d,col){const{K}=VOLKBAU.werkzeug();K.kasten('pflaster',-w/2,-.3,-d/2,w/2,.06,d/2,col||[.86,.78,.62],'u');}
/* Stufen und niedrige Poller am Rand, damit die Grundfläche bebaut aussieht */
function poller(w,d){const{K,HELL}=VOLKBAU.werkzeug();if(K.DET<2)for(let x=-w/2+.5;x<w/2;x+=2.4)if(Math.abs(x)>2)K.kasten('stein',x-.18,0,d/2-.4,x+.18,.8,d/2-.1,K.mal(HELL,.85),'u');}
/* Kuppelkirche 25 × 42: Langhaus, Querschiff, große Kuppel auf Tambour, Tempelfront, Campanile */
function kuppelkirche(){const P=werk(),{K,W1,CREME,HELL,f,tri,seiten,bogen,coppi,kuppel,tambour,fenster,gesims,ZI,BRAND,OCKER}=P,{wo,kasten,mal}=K,det=K.DET,h=12.5;platz(25,42);poller(25,42);
  const body=(x,z,w,d,quer)=>wo(x,0,z,0,()=>{seiten(w,d,(i,L)=>{f('putz',0,-.4,L,h,0,OCKER,[.85,.85,1,1]);for(let u=2.2;u<L-1;u+=4){bogen(u,6,1.4,2.4,{r:CREME,t:.28});if(det<2)kasten('stein',u+1.7,-.4,0,u+2.4,h-.6,.3,CREME,'u');}});gesims(w,d,h);const Hh=coppi(w,d,h,ZI[0],quer,.36);P.giebel(w,d,h,Hh,'putz',OCKER,quer,0,null);});
  body(0,1,14,32,false);body(0,-7,22,11,true);
  wo(0,0,17.2,0,()=>{const b=8.6;kasten('stein',-b,-.4,-.7,b,h+.4,.4,CREME,'u');for(const x of[-7.6,-4.6,-2,2,4.6,7.6]){kasten('stein',x-.35,0,.4,x+.35,8.6,.8,HELL,'u');if(det<2)kasten('stein',x-.5,8.6,.4,x+.5,9.0,.95,HELL);}
    kasten('stein',-b-.25,9.0,.2,b+.25,9.8,1.0,HELL);kasten('stein',-5.4,h+.4,-.7,5.4,h+3.4,.4,CREME,'u');for(const x of[-4.8,4.8])kasten('stein',x-.3,h+.4,.4,x+.3,h+3.2,.7,HELL,'u');tri('stein',[-6,h+3.4,.5],[6,h+3.4,.5],[0,h+6.4,.5],HELL);kasten('stein',-6.2,h+3.2,-.6,6.2,h+3.55,.7,HELL);
    wo(0,0,.42,0,()=>{bogen(0,0,2.8,3.8,{r:HELL,t:.5,fm:'holz',fill:mal(P.HZ,1.1),z:.03});for(const x of[-6,6])bogen(x,0,1.5,2.6,{r:HELL,t:.3,fm:'holz',fill:mal(P.HZ,1),z:.03});bogen(0,h+.7,1.8,1.2,{r:HELL,t:.3});});});
  wo(0,0,-7,0,()=>{tambour(6.4,h+1,h+7.5,CREME,'stein',12);if(det<2)for(let k=0;k<8;k++)wo(0,h+3.4,0,k*Math.PI/4,()=>wo(0,0,6.22,0,()=>bogen(0,0,1.3,1.9,{r:HELL,t:.2})));tambour(6.7,h+7.3,h+8.0,HELL,'stein',12);kuppel(6.3,h+7.9,8.2,[1.08,.62,.46],'ziegel',12);
    const t=h+7.9+8.1;tambour(1.2,t,t+2.2,HELL,'stein',8);kuppel(1.25,t+2.2,1.4,[1.0,.62,.46],'ziegel',8);kasten('holz',-.08,t+3.9,-.08,.08,t+5.6,.08,[.9,.7,.3],'u');kasten('holz',-.5,t+4.9,-.07,.5,t+5.05,.07,[.9,.7,.3]);});
  wo(9.6,0,-17.4,0,()=>{const b=4.6,H=31;seiten(b,b,(i,L)=>{f('ziegel',0,-.4,L,H,0,BRAND,[.75,.75,1.03,1.03]);for(const y of[9,16,21])kasten('stein',-.08,y,0,L+.08,y+.3,.14,CREME,'h');bogen(L/2,11,.9,1.6,{r:CREME});for(const x of[L*.3,L*.7])bogen(x,H-6,L*.26,3,{r:CREME,t:.2});});gesims(b,b,H);tambour(1.9,H,H+2.6,CREME,'stein',8);kuppel(1.85,H+2.6,2.6,[.55,.62,.58],'ziegel',8);});}
/* Kirche 25 × 42, spanisch: zwei Türme mit blauen Kachelkuppeln, Portalwand, blaue Vierungskuppel */
function doppelturm(){const P=werk(),{K,CREME,HELL,f,seiten,bogen,coppi,kuppel,tambour,gesims,azulejo,ZI,OCKER,HZ}=P,{wo,kasten,mal}=K,det=K.DET,h=11.5;platz(25,42);poller(25,42);
  const body=(x,z,w,d,quer)=>wo(x,0,z,0,()=>{seiten(w,d,(i,L)=>{f('putz',0,-.4,L,h,0,[1.12,1.04,.88],[.85,.85,1,1]);for(let u=2.4;u<L-1;u+=4.4){bogen(u,5.6,1.1,2.2,{r:OCKER,t:.25});if(det<2)kasten('stein',u+1.7,-.4,0,u+2.6,h-1.6,.9,OCKER,'u');}});gesims(w,d,h,OCKER);const Hh=coppi(w,d,h,ZI[1],quer,.36);P.giebel(w,d,h,Hh,'putz',[1.12,1.04,.88],quer,0,null);});
  body(0,-1,13,29,false);body(0,-8,20,10,true);
  wo(0,0,14.5,0,()=>{kasten('stein',-6,-.4,-1.4,6,h+1.5,1.4,OCKER,'u');wo(0,0,1.42,0,()=>{for(let k=0;k<3;k++)bogen(0,0,4.2-k*.8,4.0,{r:k%2?OCKER:HELL,t:.35,fm:'holz',fill:mal(HZ,1),z:.03+k*.05});bogen(0,h-3.4,2.2,1.4,{r:HELL,t:.35});for(const x of[-4.4,4.4]){kasten('stein',x-.45,0,0,x+.45,h-1,.5,HELL,'u');}azulejo(-6,6,h-.4,.8);});
    kasten('stein',-3.4,h+1.5,-1,3.4,h+4,.9,OCKER,'u');P.tri('stein',[-3.8,h+4,.9],[3.8,h+4,.9],[0,h+6,.9],HELL);});
  for(const s of[-1,1])wo(s*9.2,0,14.5,0,()=>{const b=5.6,H=21;seiten(b,b,(i,L)=>{f('stein',0,-.5,L,H,0,OCKER,[.75,.75,1.03,1.03]);for(const y of[7,13.5,H-.35])kasten('stein',-.1,y,0,L+.1,y+.35,.18,HELL,'h');bogen(L/2,9,1.0,1.8,{r:HELL});bogen(L/2,H-5.4,L*.4,2.9,{r:HELL,t:.28});azulejo(.2,L-.2,14.4,.55);});
    tambour(2.5,H,H+3.4,CREME,'stein',8);if(det<2)for(let k=0;k<4;k++)wo(0,H+.8,0,k*Math.PI/2,()=>wo(0,0,2.32,0,()=>bogen(0,0,1.0,1.4,{r:HELL,t:.14})));tambour(2.75,H+3.3,H+3.8,HELL,'stein',8);kuppel(2.5,H+3.7,3.6,[.30,.52,.95],'putz',8);
    kasten('holz',-.06,H+8,-.06,.06,H+9.6,.06,[.9,.7,.3],'u');for(const x of[-2.5,2.5])for(const z of[-2.5,2.5])kasten('stein',x-.22,H,z-.22,x+.22,H+1.5,z+.22,HELL,'u');});
  wo(0,0,-8,0,()=>{tambour(4.6,h+1,h+5.4,CREME,'stein',8);tambour(4.9,h+5.2,h+5.8,HELL,'stein',8);kuppel(4.5,h+5.7,5.2,[.30,.52,.95],'putz',10);kuppel(1.0,h+10.8,1.4,[1.1,.8,.25],'putz',8);});}
/* Palazzo 34 × 22 (it): Haupthaus mit Arkaden, zwei Flügel, Ehrenhof */
function reggia(){const P=werk(),{K,CREME,ZI}=P,{wo}=K;platz(34,22);
  wo(0,0,-5.5,0,()=>palazzo(20,10,{ge:2,bogen:1,col:[1.12,.80,.52],dach:ZI[0]}));for(const s of[-1,1])wo(s*13.2,0,-.5,0,()=>palazzo(6.6,20,{ge:2,loggia:1,col:[1.16,.90,.62],dach:ZI[1]}));
  if(K.DET<2){for(let x=-8.5;x<=8.5;x+=1.7)if(Math.abs(x)>2)K.kasten('stein',x-.14,0,10.2,x+.14,1.0,10.5,CREME,'u');K.kasten('stein',-2.2,0,2,2.2,.5,5.6,CREME,'u');K.kasten('glas',-1.9,.5,2.3,1.9,.56,5.3,[.25,.45,.6],'u');K.kasten('stein',-.3,.5,3.5,.3,2.2,4.1,CREME,'u');}}
/* Plaza Mayor 34 × 22: rote Häuserzeilen auf Arkaden rund um den Platz, Ecktürme mit Schieferspitzen */
function plazaMayor(){const P=werk(),{K,CREME,HELL,f,seiten,bogen,fenster,achsen,balkon,walm}=P,{wo,kasten,mal}=K,det=K.DET,ZG=[1.05,.52,.40],h=9.2;platz(34,22,[.92,.80,.60]);
  const zeile=(x,z,ry,L,t,tor)=>wo(x,0,z,ry,()=>{seiten(L,t,(i,W)=>{f('ziegel',0,3.3,W,h,0,ZG,[.9,.9,1,1]);f('stein',0,-.4,W,3.3,0,CREME,[.8,.8,1,1]);if(i===0||i===2){achsen(W,2.4,(u,k,n)=>{const mitte=tor&&Math.abs(k-(n-1)/2)<.6;bogen(u,0,mitte?2.4:1.7,mitte?2.0:1.8,{r:HELL,t:.25,fill:[.13,.10,.08]});});
        for(const y of[3.55,6.3])achsen(W,2.4,u=>{if(det<2||y<4){fenster(u,y+.1,.9,1.75,{rahmen:HELL});if(i===0)balkon(u,y+.1,1.5);}});}else achsen(W,2.6,u=>{fenster(u,4,.9,1.4,{rahmen:HELL});fenster(u,6.5,.9,1.4,{rahmen:HELL});});kasten('stein',-.05,h-.2,0,W+.05,h+.05,.2,HELL,'h');});walm(L,t,h,1.7,SCHIEF,'ziegel',.2);
    if(det<2)for(let u=-L/2+2.4;u<L/2-1.6;u+=3.6){kasten('stein',u-.45,h+.1,t/2-1.1,u+.45,h+1.2,t/2-.35,CREME,'u');walmAuf(u,t/2-.72,1.1,.95,h+1.2,.55);}});
  const walmAuf=(x,z,b,t,y,hh)=>wo(x,0,z,0,()=>walm(b,t,y,hh,SCHIEF,'ziegel',.1));
  zeile(0,-8.4,0,23,5,true);zeile(0,8.4,Math.PI,23,5,true);for(const s of[-1,1])zeile(s*14.4,0,-s*Math.PI/2,11.8,4.6,false);
  for(const s of[-1,1])for(const t of[-1,1])wo(s*14.2,0,t*8.4,0,()=>{const b=5.4,H=13.2;seiten(b,b,(i,L)=>{f('ziegel',0,-.4,L,H,0,ZG,[.85,.85,1.02,1.02]);for(const y of[3.6,6.5,10])achsen(L,2.4,u=>fenster(u,y,.9,1.6,{rahmen:HELL}));bogen(L/2,0,1.8,1.8,{r:HELL,t:.25,fill:[.13,.10,.08]});kasten('stein',-.08,H-.25,0,L+.08,H,.22,HELL,'h');});
    walm(b,b,H,2.2,SCHIEF,'ziegel',.25);kasten('stein',-.9,H+1.5,-.9,.9,H+3,.9,CREME,'u');walm(1.9,1.9,H+3,3.6,mal(SCHIEF,.9),'ziegel',.15);kasten('holz',-.05,H+6.4,-.05,.05,H+7.8,.05,[.9,.7,.3],'u');});
  if(det<2){kasten('stein',-1.4,0,-1.4,1.4,.6,1.4,CREME,'u');kasten('stein',-.7,.6,-.7,.7,1.9,.7,HELL,'u');kasten('holz',-.35,1.9,-.9,.35,3.1,.9,[.14,.18,.14],'u');kasten('holz',-.2,2.8,.4,.2,3.9,.8,[.14,.18,.14],'u');}}
function locanda(es){const P=werk(),{K,ZI,CREME}=P,{wo,kasten}=K;platz(12,17);
  const H=(w,d,o)=>es?casa(w,d,o):palazzo(w,d,o);wo(0,0,-5,0,()=>H(11.2,6.4,{ge:1,dach:ZI[0],laden:P.LADEN[1],col:es?[1.14,1.06,.86]:[1.15,.84,.55]}));wo(-3.8,0,2.6,0,()=>H(3.8,8,{ge:1,dach:ZI[1],col:es?[1.14,.82,.52]:[1.10,.70,.50],quer:false,bogen:1}));
  kasten('putz',5.2,-.4,-1.8,5.6,2.6,8.2,es?[1.15,1.10,.98]:[1.1,.82,.56],'u');kasten('ziegel',5.1,2.6,-1.85,5.7,2.8,8.25,ZI[0]);for(const x of[-1.9,2.2])kasten('stein',x,-.4,7.7,x+.6,3.2,8.3,CREME,'u');P.baum(2.6,3,1.1);}
function cappella(){const P=werk(),{K,CREME,HELL,f,tri,seiten,bogen,kuppel,tambour,gesims,BRAND,HZ}=P,{wo,kasten,mal}=K;platz(9,15);
  wo(0,0,-1,0,()=>{seiten(7.4,9,(i,L)=>{f('putz',0,-.4,L,6.4,0,[1.15,.86,.56],[.85,.85,1,1]);if(i===0){bogen(L/2,0,1.8,2.6,{r:HELL,t:.35,fm:'holz',fill:mal(HZ,1.1),z:.04});for(const x of[.5,L-.5])kasten('stein',x-.3,0,0,x+.3,6.2,.25,CREME,'u');}else bogen(L/2,2.8,1.1,1.8,{r:CREME});});gesims(7.4,9,6.4);P.walm(7.6,9.2,6.5,.9,P.ZI[0],'ziegel',.1);
    tambour(2.9,6.6,9.4,CREME,'stein',8);tambour(3.1,9.2,9.7,HELL,'stein',8);kuppel(2.8,9.6,3.2,[1.08,.62,.46],'ziegel',10);kasten('holz',-.05,13.4,-.05,.05,14.6,.05,[.9,.7,.3],'u');});
  wo(0,0,3.6,0,()=>tri('stein',[-4,6.6,0],[4,6.6,0],[0,8.4,0],HELL));}
/* ---------------- Muster und Zuordnung ---------------- */
function muster(volk,ep){if(volk==='al')return VOLKSUED.muster('al');
  const P=werk(),{ZI,LADEN,OCKER}=P,n=ep>=4,it=(w,d,o)=>()=>palazzo(w,d,o),es=(w,d,o)=>()=>casa(w,d,o),gruen=LADEN[0],blau=LADEN[2];
  if(volk==='it')return[
    [5.0,5.4,0,it(5,5.4,{ge:0,dach:ZI[0]})],
    [5.2,6.4,1,it(5.2,6.4,{ge:1,dach:ZI[1],laden:gruen,col:n?[1.14,1.02,.80]:[1.16,.84,.52]})],[7.0,6.6,1,it(7,6.6,{ge:1,dach:ZI[0],bogen:1,col:[1.12,.66,.48]})],[5.2,6.4,1,it(5.2,6.4,{ge:1,loggia:1,dach:ZI[2],col:[1.18,.96,.62]})],
    [5.4,6.6,2,it(5.4,6.6,{ge:2,dach:ZI[3],laden:gruen,col:[1.14,.74,.50]})],[7.2,6.8,2,it(7.2,6.8,{ge:2,dach:ZI[0],loggia:1,col:[1.18,.92,.60]})],[6.4,6.8,2,it(6.4,6.8,{ge:2,dach:ZI[1],laden:blau,col:n?[1.16,1.08,.88]:[1.10,.62,.46]})],[8.0,6.8,2,it(8,6.8,{ge:2,dach:ZI[2],bogen:1,col:[1.16,.86,.54]})]];
  return[
    [5.0,5.4,0,es(5,5.4,{ge:0,dach:ZI[0]})],
    [5.2,6.4,1,es(5.2,6.4,{ge:1,dach:ZI[1],col:[1.16,1.14,1.06],fries:1})],[7.0,6.6,1,es(7,6.6,{ge:1,dach:ZI[0],col:[1.14,.84,.48],quer:true})],[5.2,6.4,1,es(5.2,6.4,{ge:1,dach:ZI[2],col:[1.14,1.08,.92],mirador:1})],
    [5.4,6.6,2,es(5.4,6.6,{ge:2,dach:ZI[3],col:n?[1.12,1.02,.86]:[1.08,.66,.50],laden:gruen})],[7.2,6.8,2,es(7.2,6.8,{ge:2,dach:ZI[0],col:[1.16,1.14,1.06],fries:1,quer:true})],[6.4,6.8,2,es(6.4,6.8,{ge:2,dach:ZI[1],m:'ziegel',col:[1.04,.62,.48]})],[8.0,6.8,2,es(8,6.8,{ge:2,dach:ZI[2],col:[1.16,.90,.56],mirador:1,quer:true})]];}
function grosse(volk,ep){VOLKBAU.werkzeug();
  if(volk==='al'){const G=VOLKSUED.grosse('al'),str=(art,w,d)=>[w,d,()=>{const[a,b,fn]=G[art],{K}=VOLKBAU.werkzeug();platz(w,d);K.rein(new THREE.Matrix4().makeScale(w/a*.96,Math.min(1.3,Math.sqrt(w*d/(a*b))),d/b*.96),fn);}];
    return{kirche:str('kirche',25,42),palais:str('rathaus',34,22),speicher:str('speicher',10.6,14.2),wirtshaus:str('rathaus',12,17),kapelle:str('kapelle',9,15)};}
  const es=volk==='es';
  return{kirche:[25,42,es?doppelturm:kuppelkirche],palais:[34,22,es?plazaMayor:reggia],wirtshaus:[12,17,()=>locanda(es)],
    speicher:[10.6,14.2,es?()=>casa(10,13.6,{ge:2,dach:werk().ZI[0],col:[1.14,.80,.48],fries:1}):()=>palazzo(10,13.6,{ge:1,bogen:1,loggia:1,col:[1.16,.90,.62],dach:werk().ZI[2]})],
    kapelle:[9,15,es?()=>{const{K}=VOLKBAU.werkzeug(),[a,b,fn]=VOLKSUED.grosse('es').kapelle;platz(9,15);fn();}:cappella]};}
return{muster,grosse};})();
