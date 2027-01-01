/* ====================================================================================================
   Polen/Ungarn/Böhmen, Russland und Skandinavien in Früher Neuzeit (ep 3) und zur Zeit Napoleons (ep 4), 01.01. Häuser und große Bauten auf den Grundflächen von VOLKNZ.
   po: farbige Häuser mit Attika, Tuchhalle, Barockkirche. ru: weiße und farbige Steinhäuser mit Fensterrahmen neben Blockhäusern, Fünfkuppelkathedrale, Glockenturm.
   sk: rote Holzhäuser mit weißen Rahmen, Backstein mit Giebeln, Börse mit Drachenturm. Norddeutschland bleibt beim vorhandenen Bestand. Werkzeug: 030g.
   ==================================================================================================== */
const VOLKNORDNZ=(()=>{
const platz=(w,d,col)=>VOLKBAU.werkzeug().K.kasten('pflaster',-w/2,-.3,-d/2,w/2,.06,d/2,col||[.80,.72,.60],'u');
const gesims=(w,d,y)=>{const{K,CREME}=VOLKNORD.werk(),{kasten,mal}=K;kasten('stein',-w/2-.22,y-.12,-d/2-.22,w/2+.22,y+.1,d/2+.22,CREME,'');if(K.DET<2)kasten('stein',-w/2-.1,y-.3,-d/2-.1,w/2+.1,y-.12,d/2+.1,mal(CREME,.85),'o');};
function muster(volk,ep){const P=VOLKNORD.werk(),{BZ,DZ,DH,HOLZ,HOLZ2,ROT,SCHINDEL,WEISS,GRUEN}=P,h=(w,d,o)=>()=>VOLKNORD.haus(w,d,o),n=ep>=4,C=i=>VOLKNORD.putz('po',i),
    kalk=[1.22,1.18,1.08],gelb=[1.18,.86,.34],rosa=[1.12,.62,.52],blau=[.70,.86,1.06];
  if(volk==='po')return[
    [5.0,5.4,0,h(5,5.4,{col:C(3),dach:DZ[0],steil:1.3})],
    [5.2,6.4,1,h(5.2,6.4,{ge:1,col:C(0),dach:DZ[2],attika:1})],[7.0,6.6,1,h(7,6.6,{ge:1,col:C(1),dach:DZ[0],attika:!n,quer:true,bogen:1})],[5.2,6.4,1,h(5.2,6.4,{ge:1,col:C(2),dach:DZ[3],stufen:1,m:'putz'})],
    [5.4,6.6,2,h(5.4,6.6,{ge:2,col:C(4),dach:DZ[1],attika:1,zier:[1.2,1.1,.9]})],[7.2,6.8,2,h(7.2,6.8,{ge:2,col:C(6),dach:DZ[0],attika:1,bogen:1})],[6.4,6.8,2,h(6.4,6.8,{ge:2,col:C(5),dach:DZ[2],steil:1.25,quer:true})],[8.0,6.8,2,h(8,6.8,{ge:2,col:C(7),dach:DZ[3],attika:1})]];
  if(volk==='ru')return[
    [5.0,5.4,0,h(5,5.4,{block:1,col:HOLZ,dach:SCHINDEL,steil:1.35,rahmen:WEISS})],
    [5.2,6.4,1,h(5.2,6.4,{ge:1,col:kalk,dach:GRUEN,rahmen:[1.1,.55,.38]})],[7.0,6.6,1,h(7,6.6,{ge:1,block:1,col:HOLZ2,dach:DH[1],quer:true,rahmen:[.6,.9,1.0]})],[5.2,6.4,1,h(5.2,6.4,{ge:1,col:gelb,dach:DZ[1],rahmen:WEISS,quer:true})],
    [5.4,6.6,2,h(5.4,6.6,{ge:2,col:rosa,dach:GRUEN,rahmen:WEISS,steil:1.0})],[7.2,6.8,2,h(7.2,6.8,{ge:2,col:kalk,dach:DZ[2],rahmen:[1.1,.55,.38],quer:true,steil:.95})],[6.4,6.8,2,h(6.4,6.8,{ge:1,eg:3.4,block:1,col:HOLZ,dach:SCHINDEL,rahmen:WEISS,steil:1.45})],[8.0,6.8,2,h(8,6.8,{ge:2,col:n?blau:gelb,dach:GRUEN,rahmen:WEISS,quer:true,steil:.9})]];
  return[
    [5.0,5.4,0,h(5,5.4,{block:1,col:ROT,dach:DH[1],steil:1.2,rahmen:WEISS})],
    [5.2,6.4,1,h(5.2,6.4,{ge:1,block:1,col:[.62,.40,.10],dach:DH[2],rahmen:WEISS})],[7.0,6.6,1,h(7,6.6,{ge:1,block:1,col:n?ROT:[1.16,.98,.72],dach:DH[3],quer:true,rahmen:WEISS})],[5.2,6.4,1,h(5.2,6.4,{ge:1,m:'ziegel',col:BZ,dach:DZ[1],stufen:1,rahmen:WEISS})],
    [5.4,6.6,2,h(5.4,6.6,{ge:2,col:gelb,dach:DZ[3],stufen:1,m:'putz',rahmen:WEISS,steil:1.35})],[7.2,6.8,2,h(7.2,6.8,{ge:2,m:'ziegel',col:BZ,dach:DZ[0],stufen:1,rahmen:WEISS})],[6.4,6.8,2,h(6.4,6.8,{ge:2,col:[1.14,.66,.40],dach:DZ[2],quer:true,rahmen:WEISS,steil:1.0})],[8.0,6.8,2,h(8,6.8,{ge:2,block:1,col:ROT,dach:DH[3],quer:true,rahmen:WEISS})]];}
/* Barockkirche 25 × 42: zwei Türme mit geschwungenen Kupferhelmen, Volutengiebel, Laternenkuppel */
function barockKirche(){const P=VOLKNORD.werk(),{K,CREME,HELL,f,tri,seiten,bogen,zwiebel,zelt,tambour,kuppel,KUPFER,GOLD,DZ,HZ}=P,{wo,kasten,mal}=K,det=K.DET,h=12,c=[1.18,1.04,.80];platz(25,42);
  VOLKNORD.schiff(14,-16,14,h,'putz',c,DZ[0],1.0);
  wo(0,0,15,0,()=>{kasten('putz',-5.4,-.4,-1,5.4,h+3,.9,c,'u');wo(0,0,.92,0,()=>{bogen(0,0,2.6,3.6,{r:CREME,t:.5,fm:'holz',fill:mal(HZ,1.1),z:.03});bogen(0,6.4,2.0,2.4,{r:CREME,t:.35});for(const x of[-4.6,-2.6,2.6,4.6])kasten('stein',x-.3,0,0,x+.3,h,.45,HELL,'u');kasten('stein',-5.6,h-.1,0,5.6,h+.5,.6,HELL);});
    tri('stein',[-5,h+3,.9],[5,h+3,.9],[0,h+6.6,.9],HELL);kasten('stein',-5.6,h+2.9,-1,5.6,h+3.25,1.1,HELL);});
  for(const s of[-1,1])wo(s*8.4,0,15,0,()=>{const b=6,H=23;seiten(b,b,(i,L)=>{f('putz',0,-.5,L,H,0,c,[.75,.75,1.03,1.03]);for(const y of[7.5,14,H-.4])kasten('stein',-.12,y,0,L+.12,y+.4,.2,HELL,'h');bogen(L/2,9,1.2,2.4,{r:CREME});bogen(L/2,H-6,L*.36,3.2,{r:CREME,t:.3});for(const x of[.35,L-.35])kasten('stein',x-.3,-.4,0,x+.3,H,.25,HELL,'u');});
    zwiebel(3.0,H,KUPFER);tambour(1.0,H+8,H+10.2,HELL,'stein',8);wo(0,0,0,0,()=>zwiebel(1.25,H+10,KUPFER));});
  wo(0,0,-9,0,()=>{tambour(4.2,h+3,h+8,CREME,'stein',8);tambour(4.5,h+7.8,h+8.4,HELL,'stein',8);kuppel(4.1,h+8.3,4.6,KUPFER,'putz',10);tambour(1.0,h+12.8,h+14.6,HELL,'stein',8);zelt(1.2,h+14.5,2.4,KUPFER,8,'putz');});}
/* Tuchhalle am Ring 34 × 22: lange Halle mit Lauben und Attika, Rathausturm daneben */
function ring(){const P=VOLKNORD.werk(),{K,BZ,KUPFER,zelt,turmschaft,zwiebel,GOLD}=P,{wo}=K;platz(34,22,[.88,.78,.60]);
  wo(-2.5,0,0,Math.PI/2,()=>VOLKNORD.tuchhalle(11,26));wo(14,0,-3,0,()=>{turmschaft(5,21,BZ,'ziegel',{glocke:1});zwiebel(2.5,21,KUPFER);zelt(.9,27.6,3.6,KUPFER,8,'putz');});}
/* Renaissance-Kapelle mit vergoldeter Kuppel */
function goldKapelle(){const P=VOLKNORD.werk(),{K,CREME,HELL,f,seiten,bogen,tambour,kuppel,zelt,GOLD,HZ}=P,{wo,kasten,mal}=K;platz(9,15);
  wo(0,0,-1,0,()=>{seiten(7.6,7.6,(i,L)=>{f('putz',0,-.4,L,6.6,0,[1.14,1.04,.84],[.85,.85,1,1]);if(i===0)bogen(L/2,0,1.8,2.6,{r:HELL,t:.4,fm:'holz',fill:mal(HZ,1.1),z:.04});else bogen(L/2,2.6,1.4,2,{r:CREME,t:.25});for(const x of[.4,L-.4])kasten('stein',x-.28,0,0,x+.28,6.4,.25,HELL,'u');});gesims(7.6,7.6,6.6);
    tambour(3.1,6.6,9.6,HELL,'stein',8);tambour(3.35,9.4,9.9,CREME,'stein',8);kuppel(3.0,9.8,3.4,GOLD,'putz',10);tambour(.6,13.1,14.4,HELL,'stein',8);zelt(.75,14.3,1.4,GOLD,8,'putz');});
  VOLKNORD.schiff(5.2,2.8,7,4.4,'putz',[1.14,1.04,.84],P.DZ[0],1.0);}
/* ---- Russland ---- */
function kathedraleRu(){const P=VOLKNORD.werk(),{K,WEISS,CREME,GOLD,GRUEN,turmschaft,zwiebel,zelt,tambour,seiten,f,bogen}=P,{wo,kasten,mal}=K;platz(25,42);
  wo(0,0,-6,0,()=>K.rein(new THREE.Matrix4().makeScale(1.55,1.45,1.5),()=>VOLKNORD.weisseKathedrale()));
  wo(0,0,11.5,0,()=>{seiten(11,11,(i,L)=>{f('putz',0,-.4,L,6.4,0,WEISS,[.85,.85,1,1]);for(let u=1.8;u<L-1;u+=3.6){bogen(u,2,1.1,2.4,{r:[1.1,.6,.4],t:.3});kasten('putz',u+1.5,-.4,0,u+2.0,6.4,.25,WEISS,'u');}kasten('ziegel',-.1,6.1,0,L+.1,6.45,.25,[1,.6,.48],'h');});P.walm(11,11,6.5,3.0,GRUEN,'ziegel',.2);});
  wo(8.8,0,16,0,()=>{turmschaft(6,17,WEISS,'putz',{glocke:1,r:[1.1,.6,.4]});tambour(2.7,17,25,WEISS,'putz',8);for(let k=0;k<4;k++)wo(0,0,0,k*Math.PI/2,()=>wo(0,0,2.52,0,()=>bogen(0,19.5,1.0,2.4,{r:[1.1,.6,.4],t:.2})));tambour(2.0,25,31,WEISS,'putz',8);tambour(2.2,30.7,31.3,GOLD,'putz',8);zwiebel(2.0,31.2,GOLD);});}
function teremPalast(){const P=VOLKNORD.werk(),{K,WEISS,CREME,GRUEN,GOLD,BZ,zelt,zwiebel,turmschaft,DZ}=P,{wo,kasten,mal}=K;platz(34,22);const h=(w,d,o)=>VOLKNORD.haus(w,d,o),rot=[1.1,.52,.36];
  wo(0,0,-5,0,()=>h(20,9,{ge:2,eg:3.4,col:[1.12,.58,.44],dach:GRUEN,rahmen:WEISS,quer:true,steil:1.25}));for(const s of[-1,1]){wo(s*12.6,0,-1,0,()=>h(6.4,16,{ge:1,eg:3.4,col:WEISS,dach:DZ[0],rahmen:rot,steil:1.3}));
    wo(s*12.6,0,8.4,0,()=>{turmschaft(4.4,12,WEISS,'putz',{r:rot});zelt(3.0,12,9,GRUEN,8);zwiebel(.7,20.6,GOLD);});}
  wo(0,0,-5,0,()=>{turmschaft(5,15,WEISS,'putz',{r:rot});zelt(3.5,15,11,[1.1,.5,.36],8);zwiebel(.9,25.4,GOLD);});
  for(const x of[-6,6])wo(x,0,8.6,0,()=>{kasten('putz',-2.6,-.4,-.5,2.6,2.6,.5,WEISS,'u');kasten('ziegel',-2.7,2.6,-.65,2.7,2.85,.65,DZ[1]);});}
function hofRu(){const P=VOLKNORD.werk(),{K,HOLZ,HOLZ2,SCHINDEL,DH,WEISS}=P,{wo,kasten,mal}=K;platz(12,17,[.5,.4,.3]);
  wo(0,0,-4.6,0,()=>VOLKNORD.haus(11,7,{ge:1,block:1,col:HOLZ,dach:SCHINDEL,rahmen:WEISS,quer:true,steil:1.4}));wo(-3.6,0,3.4,0,()=>VOLKNORD.haus(4,7.6,{block:1,col:HOLZ2,dach:DH[1],rahmen:WEISS,steil:1.2}));
  for(let x=-1.4;x<=5.6;x+=.5)if(Math.abs(x-1.6)>1.3)kasten('holz',x-.2,-.3,7.9,x+.2,2.4+(Math.round(x*2)%2)*.15,8.3,mal(HOLZ2,.9),'u');for(let z=-1;z<8;z+=.5)kasten('holz',5.4,-.3,z-.2,5.8,2.4,z+.2,mal(HOLZ2,.85),'u');}
/* ---- Skandinavien ---- */
function turmkirche(){const P=VOLKNORD.werk(),{K,BZ,BZ2,CREME,KUPFER,GOLD,DZ,turmschaft,zelt,tambour,zwiebel,bogen,HZ}=P,{wo,kasten,mal}=K;platz(25,42);
  wo(0,0,-3,0,()=>K.rein(new THREE.Matrix4().makeScale(1.35,1,1),()=>VOLKNORD.schiff(9.6,-14,13,12,'ziegel',BZ,DZ[3],1.2)));
  wo(0,0,15,0,()=>{turmschaft(8,26,BZ,'ziegel',{glocke:1});wo(0,0,4.05,0,()=>bogen(0,0,2.4,3.4,{r:CREME,t:.5,fm:'holz',fill:mal(HZ,1),z:.05}));tambour(3.6,26,30,CREME,'stein',8);zelt(4.2,29.8,4,KUPFER,8,'putz');tambour(2.2,32.4,35.6,KUPFER,'putz',8);zelt(2.7,35.4,3,KUPFER,8,'putz');tambour(1.1,37.4,39.4,KUPFER,'putz',8);zelt(1.4,39.2,9,KUPFER,8,'putz');kasten('putz',-.07,48,-.07,.07,50,.07,GOLD,'u');});}
function boerse(){const P=VOLKNORD.werk(),{K,BZ,CREME,KUPFER,GOLD,DZ,zelt,tambour,stufengiebel,WEISS}=P,{wo,kasten,mal}=K;platz(34,22,[.82,.74,.62]);
  wo(0,0,-1,Math.PI/2,()=>VOLKNORD.haus(10,30,{ge:1,eg:3.6,m:'ziegel',col:BZ,dach:KUPFER,stufen:1,rahmen:WEISS,steil:1.3}));
  for(const x of[-10,-3.4,3.4,10])wo(x,0,4,0,()=>{kasten('ziegel',-2,-.4,-.4,2,7,.5,BZ,'u');stufengiebel(4,7,3.6,.55,BZ);});
  wo(0,0,-1,0,()=>{tambour(2.0,9,15,BZ,'ziegel',8);tambour(2.3,14.6,15.4,CREME,'stein',8);for(let k=0;k<9;k++){const r=1.9*(1-k/10),y=15.4+k*1.5;wo(0,0,0,k*.5,()=>{tambour(r*.75,y,y+.9,KUPFER,'putz',4);zelt(r,y+.8,1.1,KUPFER,4,'putz');});}kasten('putz',-.06,29,-.06,.06,31,.06,GOLD,'u');});}
function hofSk(){const P=VOLKNORD.werk(),{K,ROT,DH,DZ,WEISS,BZ}=P,{wo,kasten,mal}=K;platz(12,17);
  wo(0,0,-4.6,0,()=>VOLKNORD.haus(11,7,{ge:1,block:1,col:ROT,dach:DZ[0],rahmen:WEISS,quer:true}));wo(-3.6,0,3.4,0,()=>VOLKNORD.haus(4,7.6,{block:1,col:ROT,dach:DH[1],rahmen:WEISS}));
  for(let x=-1.4;x<=5.6;x+=.7)if(Math.abs(x-1.6)>1.3)kasten('holz',x-.1,-.3,8,x+.1,1.3,8.2,WEISS,'u');kasten('holz',-1.5,.9,8.05,.2,1.05,8.15,WEISS);kasten('holz',3,.9,8.05,5.7,1.05,8.15,WEISS);}
function grosse(volk,ep){VOLKBAU.werkzeug();const W=()=>VOLKNORD.werk(),H=(w,d,o)=>()=>VOLKNORD.haus(w,d,typeof o==='function'?o(W()):o),klein=(w,d,fn)=>()=>{platz(w,d);fn();};
  if(volk==='po')return{kirche:[25,42,barockKirche],palais:[34,22,ring],speicher:[10.6,14.2,H(10,13.6,P=>({ge:2,col:VOLKNORD.putz('po',1),dach:P.DZ[0],attika:1,bogen:1}))],wirtshaus:[12,17,klein(12,17,()=>VOLKNORD.haus(11.4,16,{ge:1,eg:3.4,col:VOLKNORD.putz('po',0),dach:W().DZ[2],attika:1,bogen:1}))],kapelle:[9,15,goldKapelle]};
  if(volk==='ru')return{kirche:[25,42,kathedraleRu],palais:[34,22,teremPalast],speicher:[10.6,14.2,H(10,13.6,P=>({ge:2,col:P.WEISS,dach:P.GRUEN,rahmen:[1.1,.55,.38],steil:.9}))],wirtshaus:[12,17,hofRu],kapelle:[9,15,klein(9,15,()=>VOLKNORD.holzKirche())]};
  return{kirche:[25,42,turmkirche],palais:[34,22,boerse],speicher:[10.6,14.2,H(10,13.6,P=>({ge:2,block:1,col:P.ROT,dach:P.DH[1],rahmen:P.WEISS,steil:1.3}))],wirtshaus:[12,17,hofSk],
    kapelle:[9,15,klein(9,15,()=>{const P=W();VOLKNORD.haus(6.4,11,{block:1,eg:4,col:P.ROT,dach:P.DH[3],rahmen:P.WEISS,steil:1.4});P.K.wo(0,0,2.6,0,()=>{P.K.kasten('holz',-.9,7,-.9,.9,10.5,.9,P.ROT,'u');P.zelt(1.4,10.5,4.4,P.DH[1],4);});})]};}
return{muster,grosse};})();
