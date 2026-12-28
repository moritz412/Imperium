/* ====================================================================================================
   BESUCHSSTADT: VIERTEL   („Deine Stadt wird echt“, 28.12.2026)
   Je Viertel ein fester Bauplatz (hängt nur an Ort und Größe, nie an der Ausbaustufe). Darauf stehen Hauptbau und Zubehör der Stufe 0–3 und der Richtung.
   Die Häuser ringsum und die Straßen bleiben in allen Stufen gleich; nur das Viertel wächst. Nur mit OPT.stadtplan, sonst wird nichts davon gebaut.
   ==================================================================================================== */
const STADTVIERTEL=(()=>{
const V=['markt','handwerk','heer','geist'];
/* Richtung des Viertels vom Markt aus (Winkel wie bei den Straßen: 0 = Haupttor) */
const SEK={markt:PI/4,heer:-PI/4,handwerk:3*PI/4,geist:-3*PI/4};
const PLATZ={markt:[[18,16],[26,20],[32,24]],geist:[[16,20],[21,26],[27,32]],heer:[[18,16],[25,21],[32,26]],handwerk:[[15,13],[21,17],[26,20]]};
/* Häuser je Viertel (Nummern aus HAUSAN.KAT.rom), je Stadtgröße */
const HAEUSER={markt:[[1,4,0,5],[1,4,8,9,10],[1,8,9,13,14,11]],handwerk:[[3,4,5],[3,4,5,10,12],[3,4,7,10,12,11]],
  heer:[[0,2,6],[2,6,10,12],[2,7,10,12]],geist:[[0,6,2],[0,6,2,10],[6,2,0,9,10]]};
let staende=[],arbeit=[],LEER=false;
let ST=null;   // Stand der gebauten Stadt: {plots:{viertel:{x,z,ry,w,d}}, kollision:[], bauten:[], lampen:[]}

function bauplaetze(o){const g=Math.max(0,Math.min(2,o.plan.groesse-1)),d=o.RI.plan?o.RI.dreh:0,L=[];
  for(const q of V)L.push({art:'plot',plot:1,w:PLATZ[q][g][0],d:PLATZ[q][g][1],sek:d+SEK[q],q,ort:'viertel'});
  L.push({art:'plot',plot:1,w:[9,11,13][g],d:[12,14,17][g],sek:d+PI+.3,q:'curia',ort:'viertel'});
  if(g===2){L.push({art:'plot',plot:1,w:48,d:38,sek:d-3*PI/4,q:'amphi',fern:1,ort:'viertel'});L.push({art:'plot',plot:1,w:40,d:5,sek:d-PI/4,q:'aquae',fern:1,ort:'viertel'});}
  return L;}
/* Vorplatz vor jedem Viertelbau (zum Markt hin) frei halten: keine Hofmauer, kein Haus, kein Schuppen verstellt den Blick */
function freiraum(A){const P=A.gross.filter(b=>b&&b.m&&b.m.plot);
  const vorn=(x,z,rand)=>P.some(b=>{const dx=x-b.x,dz=z-b.z,c=Math.cos(b.ry),s=Math.sin(b.ry),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<b.hb*rand&&v>b.ht-.6&&v<b.ht+15;});
  const durch=q=>{for(let k=0;k<=8;k++)if(vorn(q[0]+(q[2]-q[0])*k/8,q[1]+(q[3]-q[1])*k/8,1.05))return true;return false;};
  const sieb=(L,weg)=>{for(let i=L.length;i--;)if(weg(L[i]))L.splice(i,1);};
  for(const q of A.zaun)if(q[4]==='zaun')q[4]='mauer';   // Flechtzäune wirken in den Gassen wie in die Hauswand gesteckt
  sieb(A.zaun,durch);sieb(A.zaun,q=>Math.hypot(q[2]-q[0],q[3]-q[1])<1.8);   // einzelne Mauerstummel stehen wie Pappe herum
  sieb(A.hof,h=>vorn(h.x,h.z,1.05));sieb(A.haeuser,h=>vorn(h.x,h.z,.72));
  /* freistehende Mauerstücke wirken wie Pappwände: es bleibt nur, was (über andere Stücke) an einem Haus hängt */
  {const Z=A.zaun,am=(x,z)=>A.haeuser.some(b=>{const dx=x-b.x,dz=z-b.z;return Math.abs(dx*b.c-dz*b.s)<b.hb+1.2&&Math.abs(dx*b.s+dz*b.c)<b.ht+1.2;}),
    fest=new Set(Z.filter(q=>am(q[0],q[1])&&am(q[2],q[3])));
    /* ein Stück bleibt, wenn BEIDE Enden an Haus oder stehendem Stück hängen */
    const ende=(x,z,q)=>am(x,z)||Z.some(o=>o!==q&&(Math.hypot(o[0]-x,o[1]-z)<1.2||Math.hypot(o[2]-x,o[3]-z)<1.2));
    for(const q of Z)if(ende(q[0],q[1],q)&&ende(q[2],q[3],q))fest.add(q);
    sieb(Z,q=>!fest.has(q));}}
const viertelVon=(RI,s,x,z)=>{const a=Math.atan2(x-RI.cx,-s*(z-RI.cz))-(RI.plan?RI.dreh:0);let best='markt',bd=9;for(const q of V){const d=Math.abs(Math.atan2(Math.sin(a-SEK[q]),Math.cos(a-SEK[q])));if(d<bd){bd=d;best=q;}}return best;};

/* ---------- Muster: Bauten in echten Maßen, Front nach +z ---------- */
let H_=null,K=null;
const lin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];},mal=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
function baukasten(){if(H_)return;H_=HAUSAN.helfer;K=HAUS.kit;}
const wandO=(o,p,fa)=>Object.assign({},o,{wand:'putz',putz:p,farbe:lin(fa||'#4f3d28')});
function fenster(L,y,n,b,h){const A=[];for(let i=0;i<n;i++)A.push([L*(i+.5)/n-b/2,y,b,h,'f']);return A;}
function wandUm(w,d,y0,y1,o,so,oeff){if(H_.det()===2){H_.fernRing(w,d,y0,y1,o,so);return;}H_.ringsum(w,d,(L,i)=>H_.wandF(L,y0,y1,oeff?oeff(L,i):[],o,so));}
/* Basilika: Seitenschiffe mit Pultdach, hohes Mittelschiff mit Fensterreihe und Satteldach, Säulenfront auf drei Stufen */
function basilika(o,p){const{STEIN,MARMOR,SOCKEL}=H_,w=p.w,d=p.d,kk=K.kasten,sh=4.6,o1=wandO(o,[.90,.83,.68]),o2=wandO(o,[.88,.80,.64]);
  for(let i=0;i<3;i++)kk('stein',-w/2-.9+i*.3,i*.16,-d/2,w/2+.9-i*.3,(i+1)*.16,d/2+1.2-i*.34,mal(STEIN,.86+.05*i),'u');
  K.wo(0,.48,-1.4,0,()=>{const dd=d-2.8;wandUm(w-.6,dd,0,sh,o1,{h:1.1,c:SOCKEL[1]},(L,i)=>i===0?[0,1,2,3,4].map(k=>[L*(k+.5)/5-.9,0,1.8,3.2,'t']):fenster(L,2.3,Math.max(2,Math.round(L/3.2)),.8,1.2));
    const nw=w*.62,nd=dd*.56;wandUm(nw,nd,sh+.2,sh+3.4,o2,null,(L)=>fenster(L,sh+1.2,Math.max(3,Math.round(L/2.2)),1.0,1.4));
    for(const s of[-1,1]){const x=w/2,xn=nw/2,z=dd/2+.05,zn=nd/2;
      H_.flaeche(s>0?[x,sh,z]:[-x,sh,-z],s>0?[x,sh,-z]:[-x,sh,z],s>0?[xn,sh+1.0,-zn]:[-xn,sh+1.0,zn],s>0?[xn,sh+1.0,zn]:[-xn,sh+1.0,-zn],o);
      H_.flaeche(s>0?[-x,sh,z]:[x,sh,-z],s>0?[x,sh,z]:[-x,sh,-z],s>0?[xn,sh+1.0,zn]:[-xn,sh+1.0,-zn],s>0?[-xn,sh+1.0,zn]:[xn,sh+1.0,-zn],o);}
    const hh=nd*.26;H_.sattel(nw,nd,sh+3.4,hh,Object.assign({},o,{wand:'putz',putz:[.88,.8,.64]}),.5,.35);});
  const n=Math.max(5,Math.round(w/2.7)),zf=d/2-.3;for(let i=0;i<n;i++)H_.saeule(-w/2+.8+i*(w-1.6)/(n-1),.48,zf,3.7,.3,o);
  kk('stein',-w/2+.3,4.18,zf-.45,w/2-.3,4.75,zf+.45,MARMOR);if(H_.det()<2)kk('putz',-w/2+.3,4.45,zf+.45,w/2-.3,4.62,zf+.47,[.46,.19,.12]);
  H_.flaeche([-w/2+.1,4.75,zf+.7],[w/2-.1,4.75,zf+.7],[w/2-.1,5.35,d/2-2.8],[-w/2+.1,5.35,d/2-2.8],o);}
/* Kurie: hoher Ziegelbau, schmale Fenster oben, breite Bronzetür, Giebel zum Platz */
function kurie(o,p){const{STEIN,MARMOR,SOCKEL}=H_,w=p.w,d=p.d,sh=8.2,oz=wandO(o,[.72,.52,.38],'#5a4526');
  for(let i=0;i<4;i++)K.kasten('stein',-w/2+1.1-i*.0,i*.2,d/2-1.3,w/2-1.1,(i+1)*.2,d/2+.9-i*.38,mal(STEIN,.9),'u');
  K.kasten('stein',-w/2,0,-d/2,w/2,.8,d/2-1.3,mal(STEIN,.88),'u');
  K.wo(0,.8,-.65,0,()=>{const dd=d-1.3;wandUm(w-.4,dd,0,sh,oz,{h:3.0,c:[.80,.76,.66]},(L,i)=>i===0?[[L*.14,3.6,.8,1.5,'f'],[L/2-1.2,0,2.4,4.2,'t'],[L*.86-.8,3.6,.8,1.5,'f']]:fenster(L,5.4,Math.max(2,Math.round(L/3)),.8,1.5));
    K.kasten('putz',-w/2,sh,-dd/2-.1,w/2,sh+.35,dd/2+.15,MARMOR);K.wo(0,0,0,0,()=>{H_.sattelDach(w+.3,dd+.4,sh+.35,w*.2,o);H_.giebelfeld(w,sh+.35,w*.2-.08,dd/2+.16,STEIN,o);H_.giebelfeld(w,sh+.35,w*.2-.08,-dd/2-.16,STEIN,o);});});}
/* Speicher (Horreum): zwei Geschosse, viele Tore, Strebepfeiler, Walmdach */
function horreum(o,p){const{STEIN,SOCKEL}=H_,w=p.w,d=p.d,h=6.4,oz=wandO(o,[.74,.62,.46]);
  wandUm(w,d,0,h,oz,{h:1.2,c:SOCKEL[2]},(L,i)=>{const n=Math.max(1,Math.round(L/3.2)),A=[];for(let k=0;k<n;k++){const x=L*(k+.5)/n;if(i===0)A.push([x-.7,.05,1.4,2.5,'t']);else A.push([x-.3,1.9,.6,.8,'f']);}return A;});
  if(H_.det()<2)H_.ringsum(w,d,(L,i)=>{const n=Math.max(1,Math.round(L/3.2));for(let k=0;k<=n;k++){const x=Math.min(L-.25,Math.max(.25,L*k/n));K.kasten('stein',x-.25,0,0,x+.25,3.6,.3,mal(STEIN,.8),'hu');}
    if(i===0){K.wo(0,0,0,0,()=>{for(let k=0;k<n;k++){const x=L*(k+.5)/n;K.kasten('glas',x-.3,4.1,.01,x+.3,4.9,.05,[1,1,1],'hlrou');K.kasten('stein',x-.45,4.9,0,x+.45,5.06,.14,STEIN,'h');}});}});
  H_.walm(w,d,h,Math.min(w,d)*.2,o,.5);}
/* Kasernenblock: langes, niedriges Haus, Laubengang mit Holzpfosten, Tür an Tür */
function kaserne(o,p){const{SOCKEL}=H_,w=p.w,d=p.d,h=3.3,oz=wandO(o,[.78,.66,.48],'#5a3524');
  K.wo(0,0,-1.0,0,()=>{const dd=d-2;wandUm(w,dd,0,h,oz,{h:1.0,c:SOCKEL[5]},(L,i)=>{const n=Math.max(1,Math.round(L/2.9)),A=[];for(let k=0;k<n;k++){const x=L*(k+.5)/n;if(i===0){A.push([x-1.15,0,.95,2.2,'t']);A.push([x+.25,1.2,.6,.7,'f']);}else A.push([x-.3,1.5,.6,.7,'f']);}return A;});
    H_.sattel(w,dd,h,dd*.22,o,.45,.2);});
  H_.flaeche([-w/2,2.5,d/2+.15],[w/2,2.5,d/2+.15],[w/2,3.2,d/2-2.1],[-w/2,3.2,d/2-2.1],o);
  const n=Math.max(2,Math.round(w/2.9));for(let i=0;i<=n;i++){const x=-w/2+.15+i*(w-.3)/n;K.kasten('holz',x-.09,0,d/2-.12,x+.09,2.55,d/2+.06,o.holz,'ou');K.kasten('stein',x-.14,0,d/2-.17,x+.14,.18,d/2+.11,H_.STEIN,'u');}
  K.kasten('holz',-w/2,2.38,d/2-.1,w/2,2.52,d/2+.08,o.holz);}
/* Werkhof: offene Halle mit Pfosten, gemauerter Ofen mit Kamin */
function werkhof(o,p){const{STEIN,SOCKEL}=H_,w=p.w,d=p.d,oz=wandO(o,[.76,.64,.47]),kk=K.kasten,zr=-d/2,zm=0;
  wandUmTeil();function wandUmTeil(){K.wo(0,0,-d/4,0,()=>{wandUm(w,d/2,0,3.0,oz,{h:.9,c:SOCKEL[2]},(L,i)=>i===0?[[L*.14,0,L*.2,2.3,'l'],[L*.62,0,1.1,2.2,'t']]:fenster(L,1.6,Math.max(1,Math.round(L/4)),.6,.7));H_.pult(w,d/2,3.0,d*.12,o,.2);});}
  for(let i=0;i<4;i++){const x=-w/2+.2+i*(w-.4)/3;kk('holz',x-.11,0,d/2-.35,x+.11,2.5,d/2-.13,o.holz,'ou');}
  kk('holz',-w/2,2.45,d/2-.38,w/2,2.62,d/2-.1,o.holz);H_.flaeche([-w/2-.2,2.55,d/2+.3],[w/2+.2,2.55,d/2+.3],[w/2+.2,3.1,zm],[-w/2-.2,3.1,zm],o);}
/* Brennofen / Schmiedeesse: Kuppel aus Ziegeln mit Kamin */
function ofen(o){const{STEIN}=H_,c=[.66,.42,.30];K.rohr('putz',1.25,1.15,.9,12,c,0);K.wo(0,.9,0,0,()=>{K.rohr('putz',1.15,.75,.55,12,mal(c,1.05),0);K.wo(0,.55,0,0,()=>K.rohr('putz',.75,.3,.35,12,mal(c,.95),1));K.wo(0,.8,-.35,0,()=>K.rohr('stein',.24,.2,1.4,8,[.5,.44,.38],0));});
  K.kasten('glas',-.3,.12,1.14,.3,.62,1.28,[2.4,1.0,.35],'hu');K.kasten('stein',-.45,.62,1.0,.45,.78,1.36,STEIN);}
/* Amphitheater: Oval mit zwei Geschossen Arkaden, Sitzränge nach innen, Sandfläche */
function amphi(o,p){const{STEIN,MARMOR}=H_,A=p.w/2,B=p.d/2,det=H_.det(),N=det===2?20:det===1?28:44,h1=4.4,h2=8.0,kk=K.kasten;
  const P=(a,f)=>[Math.cos(a)*A*f,Math.sin(a)*B*f];
  for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU,p0=P(a0,1),p1=P(a1,1),mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2,dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx)+PI;
    const aus=(mx*Math.sin(ry)+mz*Math.cos(ry))<0?PI:0;const tor=i%(N/4|0)===0;
    K.wo(mx,0,mz,ry+aus,()=>{const x=L/2+.06;
      if(det===2){H_.quad('putz',-x,0,x,h2+.6,[.86,.79,.64]);return;}
      const bog=(y0,y1,br)=>{const r=br/2,sp=y1-y0-r-.55;kk('stein',-x,y0,-1.1,-r,y0+sp,0,STEIN,'u');kk('stein',r,y0,-1.1,x,y0+sp,0,STEIN,'u');
        const ns=det?3:6;for(let k=0;k<ns;k++){const u0=PI-k/ns*PI,u1=PI-(k+1)/ns*PI,x0=Math.cos(u0)*r,z0=y0+sp+Math.sin(u0)*r,x1=Math.cos(u1)*r,z1=y0+sp+Math.sin(u1)*r,sm=K.MASS.stein;
          K.q4('stein',[x0,z0,0],[x1,z1,0],[x1,y1,0],[x0,y1,0],[[x0/sm,z0/sm],[x1/sm,z1/sm],[x1/sm,y1/sm],[x0/sm,y1/sm]],mal(STEIN,.97+.05*(k&1)));
          K.q4('stein',[x0,z0,-1.1],[x0,z0,0],[x1,z1,0],[x1,z1,-1.1],[[0,0],[.5,0],[.5,.3],[0,.3]],mal(STEIN,.55));}
        H_.quad('stein',-x,y0+sp,-r,y1,STEIN,0);H_.quad('stein',r,y0+sp,x,y1,STEIN,0);
        kk('glas',-r,y0,-1.3,r,y1-.5,-1.15,[.35,.3,.26],'hu');};
      bog(0,h1,tor?L*.82:L*.66);kk('stein',-x,h1,-1.1,x,h1+.35,.22,MARMOR);bog(h1+.35,h2,L*.54);
      kk('stein',-x,h2,-1.1,x,h2+.35,.28,MARMOR);kk('stein',-x,h2+.35,-.55,x,h2+1.25,0,mal(STEIN,.93),'u');
      kk('stein',-.22,.0,0,.22,h1,.24,mal(STEIN,1.04),'hu');kk('stein',-x,h1+.35,0,-x+.18,h2,.2,mal(STEIN,1.04),'hu');});
    /* Ränge: fünf Stufen von außen oben nach innen unten */
    const R=det===2?2:6;for(let k=0;k<R;k++){const f0=.93-k*.33/R,f1=.93-(k+1)*.33/R,y=h2-.3-(k+.5)*(h2-1.9)/R,yn=k===R-1?1.5:y-(h2-1.9)/R,a=P(a0,f0),b=P(a1,f0),c=P(a1,f1),d_=P(a0,f1),sm=K.MASS.stein;
      K.q4('stein',[d_[0],y,d_[1]],[c[0],y,c[1]],[b[0],y,b[1]],[a[0],y,a[1]],[[0,0],[L/sm,0],[L/sm,.6],[0,.6]],mal(STEIN,.82+.1*(k&1)));
      K.q4('stein',[c[0],yn,c[1]],[d_[0],yn,d_[1]],[d_[0],y,d_[1]],[c[0],y,c[1]],[[0,0],[L/sm,0],[L/sm,.4],[0,.4]],mal(STEIN,.6));}
    const i0=P(a0,.6),i1=P(a1,.6);K.q4('putz',[i0[0],0,i0[1]],[i1[0],0,i1[1]],[i1[0],1.5,i1[1]],[i0[0],1.5,i0[1]],[[0,0],[1,0],[1,.4],[0,.4]],[.70,.62,.50]);
    K.q4('erde',[0,.05,0],[0,.05,0],[i1[0],.05,i1[1]],[i0[0],.05,i0[1]],[[0,0],[0,0],[i1[0]/3,i1[1]/3],[i0[0]/3,i0[1]/3]],[1.5,1.25,.85]);}}
/* ein Joch der Wasserleitung: zwei Pfeiler, Bogen, Rinne */
function joch(o,p){const{STEIN,MARMOR}=H_,L=p.w,h=7.4,det=H_.det(),kk=K.kasten,r=L/2-.55,sp=h-r-.9,z=.75,sm=K.MASS.stein;
  kk('stein',-L/2-.02,0,-z,-r,sp,z,mal(STEIN,.93),'u');kk('stein',r,0,-z,L/2+.02,sp,z,mal(STEIN,.93),'u');
  if(det<2){kk('stein',-L/2,sp-.22,-z-.1,-r+.1,sp,z+.1,MARMOR);kk('stein',r-.1,sp-.22,-z-.1,L/2,sp,z+.1,MARMOR);}
  const n=det===2?4:det?6:10;for(let k=0;k<n;k++){const u0=PI-k/n*PI,u1=PI-(k+1)/n*PI,x0=Math.cos(u0)*r,y0=sp+Math.sin(u0)*r,x1=Math.cos(u1)*r,y1=sp+Math.sin(u1)*r,c=mal(STEIN,.92+.1*(k&1));
    for(const s of[1,-1])K.q4('stein',[s>0?x0:x1,s>0?y0:y1,z*s],[s>0?x1:x0,s>0?y1:y0,z*s],[s>0?x1:x0,h,z*s],[s>0?x0:x1,h,z*s],[[x0/sm,y0/sm],[x1/sm,y1/sm],[x1/sm,h/sm],[x0/sm,h/sm]],c);
    K.q4('stein',[x0,y0,-z],[x0,y0,z],[x1,y1,z],[x1,y1,-z],[[0,0],[.7,0],[.7,.3],[0,.3]],mal(c,.6));}
  for(const s of[-1,1])H_.quad&&K.wo(0,0,0,s>0?0:PI,()=>{H_.quad('stein',-L/2,sp,-r,h,STEIN,z);H_.quad('stein',r,sp,L/2,h,STEIN,z);});
  kk('stein',-L/2,h,-z-.18,L/2,h+.28,z+.18,MARMOR,'');kk('stein',-L/2,h+.28,-z,L/2,h+.95,-z+.28,STEIN,'u');kk('stein',-L/2,h+.28,z-.28,L/2,h+.95,z,STEIN,'u');kk('glas',-L/2,h+.28,-z+.28,L/2,h+.6,z-.28,[.9,1.15,1.2],'ulr');}

const MUSTER={v_basilika:['Basilika',20,12,basilika],v_kurie:['Kurie',11,14,kurie],v_horreum:['Speicher',15,9,horreum],v_kaserne:['Kaserne',20,7,kaserne],v_werkhof:['Werkhof',9,8,werkhof],v_amphi:['Amphitheater',46,36,amphi],v_joch:['Wasserleitung',4.4,1.6,joch]};
/* Muster in HAUSAN anmelden. Jede Größe ist ein eigenes Muster (Name#BxT), damit die Maße echt bleiben statt gezerrt */
function muster(art,w,d){const M=MUSTER[art],key=art+'#'+w.toFixed(1)+'x'+d.toFixed(1);
  if(!HAUSAN.BAUTEN.rom[key])HAUSAN.BAUTEN.rom[key]=[M[0],w,d,(o,p)=>{if(H_.det()<0)return;M[3](o,p);},{w,d}];return key;}
function muster0(art,nm,w,d,fn,p){const key=art+'#'+w.toFixed(1)+'x'+d.toFixed(1);if(!HAUSAN.BAUTEN.rom[key])HAUSAN.BAUTEN.rom[key]=[nm,w,d,fn,p];return key;}

/* ---------- Streugut: Stände, Krüge, Amboss … in ein gemeinsames Netz ---------- */
let rs=1;const rz=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;},rw=(a,b)=>a+(b-a)*rz(),rwahl=a=>a[Math.floor(rz()*a.length)%a.length];
const TUCH=['#8d3b28','#b59256','#6c7350','#9a6a3c','#c8b48a','#7a2f2a','#586876'],TON=['#a5673f','#96573a','#b07a4c','#8a4f33'];
function amphore(x,z,s){K.wo(x,0,z,rz()*6,()=>{const c=lin(rwahl(TON));K.rohr('putz',.07*s,.2*s,.28*s,9,c,0);K.wo(0,.28*s,0,0,()=>{K.rohr('putz',.2*s,.21*s,.24*s,9,c,0);K.wo(0,.24*s,0,0,()=>{K.rohr('putz',.21*s,.07*s,.18*s,9,c,0);K.wo(0,.18*s,0,0,()=>K.rohr('putz',.065*s,.085*s,.14*s,8,mal(c,.85),1));});});});}
function kiste(x,y,z,s,ry){K.wo(x,y,z,ry,()=>{K.kasten('holz',-.3*s,0,-.22*s,.3*s,.34*s,.22*s,mal(lin('#8a6a44'),rw(.8,1.2)),'u');for(const q of[-.27,.27])K.kasten('holz',q*s-.025,0,-.235*s,q*s+.025,.35*s,.235*s,lin('#4f3b26'),'u');});}
function fass(x,z,s){K.wo(x,0,z,rz()*6,()=>{const c=lin('#7a5a38');K.rohr('holz',.3*s,.36*s,.4*s,10,c,0);K.wo(0,.4*s,0,0,()=>K.rohr('holz',.36*s,.29*s,.4*s,10,c,1));for(const y of[.1,.7])K.wo(0,y*s,0,0,()=>K.rohr('glas',.345*s,.345*s,.04,10,[1.6,1.4,1.1],0));});}
const korb=(x,y,z,r,c)=>K.wo(x,y,z,0,()=>{K.rohr('holz',r*.7,r,r*.8,9,lin('#8b6a3e'),0);for(let i=0;i<7;i++){const a=i*2.4,q=i?r*.55:0;K.wo(Math.cos(a)*q,r*.66,Math.sin(a)*q,0,()=>K.rohr('putz',r*.3,r*.16,r*.34,6,lin(c),1));}});
/* Marktstand: Pfosten, Theke mit Auslage, gespanntes Tuch */
function stand(x,z,ry,art,boxen){const b=2.6,t=1.5,c=lin(rwahl(TUCH)),h=lin('#6b4d30');
  K.wo(x,0,z,ry,()=>{for(const sx of[-1,1]){K.kasten('holz',sx*b/2-.05,0,-t/2-.05,sx*b/2+.05,2.45,-t/2+.05,h,'u');K.kasten('holz',sx*b/2-.05,0,t/2-.05,sx*b/2+.05,2.05,t/2+.05,h,'u');}
    K.kasten('holz',-b/2,.82,-.35,b/2,.9,t/2-.05,mal(h,1.25));K.kasten('holz',-b/2+.05,0,t/2-.16,b/2-.05,.82,t/2-.12,mal(h,.8),'u');
    const s=K.MASS.fachwand,uv=[[0,0],[1,0],[1,1],[0,1]];for(let i=0;i<6;i++){const x0=-b/2-.22+i*(b+.44)/6,x1=x0+(b+.44)/6,f=i&1?mal(c,.86):c;
      K.q4('stoff',[x0,2.02,t/2+.35],[x1,2.02,t/2+.35],[x1,2.55,-t/2-.1],[x0,2.55,-t/2-.1],uv,f);K.q4('stoff',[x0,1.82,t/2+.38],[x1,1.82,t/2+.38],[x1,2.02,t/2+.35],[x0,2.02,t/2+.35],uv,mal(f,.9));}
    if(LEER){if((x+z|0)&1)korb(-b/2+.5,.9,.2,.2,'#8b6a3e');return;}   // Hunger: leere Theke
    if(art===0)for(let i=0;i<4;i++)korb(-b/2+.4+i*.6,.9,.2,.24,rwahl(['#b0502f','#c49a3a','#6f7a34','#7a3050']));
    else if(art===1)for(let i=0;i<5;i++){K.wo(-b/2+.35+i*.47,.9,.1,0,()=>{K.rohr('putz',.13,.16,.12,9,lin('#b9854a'),0);K.wo(0,.12,0,0,()=>K.rohr('putz',.16,.07,.08,9,lin('#c89658'),1));});}
    else if(art===2){for(let i=0;i<4;i++){const f=lin(rwahl(TUCH));K.kasten('stoff',-b/2+.2+i*.6,.9,-.25,-b/2+.68+i*.6,1.02+rz()*.14,.5,f,'u');}K.kasten('stoff',-.5,1.1,t/2+.02,.1,1.95,t/2+.04,lin(rwahl(TUCH)));}
    else for(let i=0;i<7;i++){K.wo(-b/2+.3+i*.33,.9,rw(-.1,.4),0,()=>{K.rohr('putz',.07,.12,.2,8,lin(rwahl(TON)),0);K.wo(0,.2,0,0,()=>K.rohr('putz',.12,.06,.1,8,lin(rwahl(TON)),1));});}
    kiste(-b/2+.45,0,-.3,1,.2);amphore(b/2-.35,-.35,1.1);korb(b/2+.35,0,t/2,.26,'#8a7a34');});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:b/2+.2,ht:t/2+.15,h:2.6});staende.push({x,z,ry});}
function statue(x,z,ry,boxen){STADTSTRASSE.figur(x,z,ry,1.75,1.2);boxen.push({x,z,c:1,s:0,hb:.85,ht:.85,h:4});}
function brunnen(x,z,ry,boxen){const{STEIN,MARMOR}=H_;K.wo(x,0,z,ry,()=>{for(const[a,b,c,d]of[[-1.3,.75,1.3,.95],[-1.3,-.95,1.3,-.75],[-1.3,-.75,-1.1,.75],[1.1,-.75,1.3,.75]])K.kasten('stein',a,0,b,c,.85,d,STEIN,'u');
    K.kasten('glas',-1.1,.5,-.75,1.1,.68,.75,[.8,1.1,1.15],'ulr');K.kasten('stein',-.3,0,-1.3,.3,1.55,-.95,MARMOR,'u');K.kasten('stein',-.4,1.55,-1.35,.4,1.75,-.9,STEIN);K.kasten('glas',-.05,.66,-.95,.05,1.2,-.85,[1.2,1.6,1.7]);K.kasten('stein',-1.6,0,.95,1.6,.1,1.5,mal(STEIN,.75),'u');});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:1.4,ht:1.35,h:1.8});}
function altar(x,z,ry,boxen){const{STEIN,MARMOR}=H_;K.wo(x,0,z,ry,()=>{K.kasten('stein',-1.3,0,-.9,1.3,.25,.9,mal(STEIN,.85),'u');K.kasten('stein',-.9,.25,-.55,.9,1.15,.55,MARMOR,'u');K.kasten('stein',-1.05,1.15,-.7,1.05,1.36,.7,STEIN);for(const s of[-1,1])K.kasten('stein',s*.9-.15,1.36,-.6,s*.9+.15,1.55,.6,MARMOR);K.kasten('glas',-.4,1.36,-.25,.4,1.5,.25,[2.6,1.1,.35],'u');});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:1.35,ht:.95,h:1.6});}
function signum(x,z){const h=lin('#5c4028');K.wo(x,0,z,0,()=>{K.kasten('holz',-.04,0,-.04,.04,3.4,.04,h,'u');K.kasten('glas',-.45,3.0,-.03,.45,3.07,.03,[2.6,2.1,1.0]);K.kasten('stoff',-.38,2.25,-.012,.38,3.0,.012,lin('#8a2a20'));for(let i=0;i<3;i++)K.wo(0,3.1+i*.14,0,0,()=>K.rohr('glas',.11,.11,.06,10,[2.8,2.2,1.0],1));});}
/* Übungspfahl und Schildgestell im Kasernenhof */
function pfahl(x,z,boxen){K.wo(x,0,z,rz()*3,()=>{K.rohr('holz',.14,.12,1.75,8,lin('#7a5a38'),1);K.kasten('holz',-.4,1.2,-.04,.4,1.3,.04,lin('#6b4d30'));});boxen.push({x,z,c:1,s:0,hb:.25,ht:.25,h:1.8});}
function gestell(x,z,ry,boxen){K.wo(x,0,z,ry,()=>{const h=lin('#5c4028');for(const s of[-1.3,1.3])K.kasten('holz',s-.05,0,-.05,s+.05,1.5,.05,h,'u');K.kasten('holz',-1.35,1.3,-.04,1.35,1.38,.04,h);for(let i=0;i<4;i++){const X=-.95+i*.63;K.kasten('glas',X-.26,.25,.06,X+.26,1.25,.14,lin('#7d2a1e'));K.kasten('glas',X-.06,.68,.14,X+.06,.82,.17,[2.4,2,1.2]);}
      for(let i=0;i<5;i++)K.kasten('holz',-1.1+i*.55,0,-.22,-1.06+i*.55,2.3,-.18,h);});boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:1.4,ht:.3,h:2.3});}
function bank(x,z,ry){K.wo(x,0,z,ry,()=>{K.kasten('stein',-.9,.38,-.22,.9,.5,.22,H_.STEIN);for(const s of[-.7,.7])K.kasten('stein',s-.1,0,-.18,s+.1,.38,.18,mal(H_.STEIN,.8),'u');});}
function tisch(x,z,ry){K.wo(x,0,z,ry,()=>{K.kasten('holz',-.9,.72,-.42,.9,.8,.42,lin('#7b5a38'));for(const s of[-.75,.75])for(const q of[-.3,.3])K.kasten('holz',s-.05,0,q-.05,s+.05,.72,q+.05,lin('#5a4028'),'u');
    for(let i=0;i<3;i++)K.wo(-.6+i*.55,.8,rw(-.15,.15),0,()=>K.rohr('putz',.1,.14,.22,9,lin(rwahl(TON)),0));K.kasten('glas',.55,.8,-.1,.8,.9,.1,[1.2,1.1,1]);});}
function holzstapel(x,z,ry){K.wo(x,0,z,ry,()=>{for(let j=0;j<4;j++)for(let i=0;i<7-j;i++)K.kasten('holz',-.9+i*.25+j*.12,j*.2,-.5,-.68+i*.25+j*.12,.2+j*.2,.5,mal(lin('#8a6a44'),rw(.6,1.2)),'u');});}
function mauerstueck(x0,z0,x1,z1,h,boxen){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<.4)return;const x=(x0+x1)/2,z=(z0+z1)/2,ry=Math.atan2(-dz,dx);
  K.wo(x,0,z,ry,()=>{K.kasten('putz',-L/2,0,-.18,L/2,h,.18,[.76,.66,.50],'u');K.kasten('stein',-L/2-.02,h,-.24,L/2+.02,h+.14,.24,H_.STEIN);K.kasten('stein',-L/2,0,-.22,L/2,.5,.22,mal(H_.STEIN,.7),'u');});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:L/2,ht:.25,h:h+.2});}

/* ---------- Zustände (höchstens vier): Hunger (leere Stände, Schlange), Fest (Banner), Unruhe (Feuer, Gruppen), Bau (Gerüst) ---------- */
function geruest(x,z,ry,hb,ht,h,boxen){const hc=lin('#8a6a42'),hd=lin('#6b4f30'),H=Math.max(3.2,Math.min(8.6,h*.8)),r=.75;
  const pfosten=(u,v)=>{K.kasten('holz',u-.09,0,v-.09,u+.09,H+.9,v+.09,mal(hc,rw(.8,1.15)),'u');const c=Math.cos(ry),s=Math.sin(ry);boxen.push({x:x+u*c+v*s,z:z-u*s+v*c,c,s,hb:.2,ht:.2,h:H});};
  const quer=(u0,y0,v,u1,y1)=>{const a=[u0,y0,v],b=[u1,y1,v],c=[u1,y1+.12,v],d=[u0,y0+.12,v],uv=[[0,0],[1,0],[1,.1],[0,.1]];K.q4('holz',a,b,c,d,uv,hd);K.q4('holz',b,a,d,c,uv,hd);};
  K.wo(x,0,z,ry,()=>{const U=hb+r,V=ht+r,n=Math.max(2,Math.round(2*U/2.4)),m=Math.max(1,Math.round(2*ht/2.6));
    for(let i=0;i<=n;i++)pfosten(-U+2*U*i/n,V);for(const s of[-1,1])for(let i=0;i<m;i++)pfosten(s*U,-ht+2*ht*i/m);
    for(let y=2.3;y<=H;y+=2.3){K.kasten('holz',-U-.15,y,ht+.1,U+.15,y+.09,V+.15,mal(hc,1.1));for(const s of[-1,1])K.kasten('holz',s>0?hb+.1:-U-.15,y,-ht,s>0?U+.15:-hb-.1,y+.09,ht+.1,mal(hc,1.05));
      quer(-U,y+.95,V+.08,U,y+.95);}
    for(let i=0;i<n;i+=2)quer(-U+2*U*i/n,.2,V+.1,-U+2*U*(i+1)/n,Math.min(H,2.3));
    for(let i=0;i<8;i++)K.kasten('holz',-U*.4+i*.02,.3+i*.28,V+.35,-U*.4+.62+i*.02,.36+i*.28,V+.55-i*.02,hd);
    for(let i=0;i<7;i++){const u=U*.35+(i%4)*.62,y=(i/4|0)*.34;K.kasten('stein',u,y,V+.5,u+.56,y+.32,V+1.0,mal(H_.STEIN,rw(.8,1.05)),'u');}});}
function bauwerk(plan,plots,O){for(const q of V){if(!(plan.viertel[q]&&plan.viertel[q].bau))continue;const P=plots[q];if(!P)continue;
    const I=O.info.find(i=>i.q===q),B=I&&I.h>3?O.bauten.find(b=>Math.abs(b.x-I.x)<.1&&Math.abs(b.z-I.z)<.1):null;
    if(B)geruest(B.x,B.z,B.ry,B.bw/2,B.bd/2,B.h,O.boxen);
    else{const[x,z]=welt(P,0,-P.d*.22),hb=3.4,ht=2.6;K.wo(x,0,z,P.ry,()=>{for(const[a,b,c,d,h]of[[-hb,-ht,hb,-ht+.45,2.2],[-hb,-ht,-hb+.45,ht,1.5],[hb-.45,-ht,hb,ht,1.1],[-hb,ht-.45,-1,ht,.7],[1,ht-.45,hb,ht,.7]])K.kasten('stein',a,0,b,c,h,d,mal(H_.STEIN,.92),'u');});
      O.boxen.push({x,z,c:Math.cos(P.ry),s:Math.sin(P.ry),hb,ht,h:2.4});geruest(x,z,P.ry,hb,ht,3.6,O.boxen);}
    const[a,b]=welt(P,-P.w*.12,P.d*.18),[c,d]=welt(P,P.w*.14,P.d*.22);arbeit.push([a,b,a,b-2],[c,d,c,d-2]);}}
function fest(RI,s,d){const R=RI.PR*.82,n=10,oben=[];const F=['#9c2f22','#d9b24a','#e8dcc0','#7a2430'];
  for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,x=RI.cx+Math.sin(a)*R,z=RI.cz+Math.cos(a)*R;oben.push([x,z]);K.wo(x,0,z,a+PI,()=>{K.kasten('holz',-.07,0,-.07,.07,5.6,.07,lin('#5c4028'),'u');K.kasten('holz',-.55,5.25,-.05,.55,5.35,.05,lin('#5c4028'));
      const c=lin(F[i%2?0:3]);K.kasten('stoff',-.46,2.9,-.015,.46,5.25,.015,c);K.kasten('stoff',-.46,3.15,-.02,.46,3.3,.02,lin(F[1]));K.kasten('glas',-.12,5.6,-.12,.12,5.85,.12,[2.4,1.9,.9]);});}
  /* Wimpelschnüre von Mast zu Mast, leicht durchhängend */
  for(let i=0;i<n;i++){const A=oben[i],B=oben[(i+1)%n],N=14;for(let k=0;k<N;k++){const p=t=>[A[0]+(B[0]-A[0])*t,5.3-Math.sin(PI*t)*.7,A[1]+(B[1]-A[1])*t],a=p((k+.1)/N),b=p((k+.8)/N),m=p((k+.45)/N),c=lin(F[(i+k)%4]),uv=[[0,0],[1,0],[.5,1],[.5,1]],u=[m[0],m[1]-.5,m[2]];
      K.q4('stoff',a,b,u,u,uv,c);K.q4('stoff',b,a,u,u,uv,c);}}}
let rauch=null;   // das räumliche Feuer mit Rauch der Stadtbrände, klein (030a)
function feuer(x,z,boxen){const k=lin('#241a12');K.wo(x,0,z,rz()*3,()=>{K.kasten('holz',-1.3,.55,-.12,1.3,.75,.12,k);K.kasten('holz',-.12,.3,-1.2,.12,.5,1.2,mal(k,1.4));for(let i=0;i<9;i++)K.wo(rw(-.7,.7),0,rw(-.6,.6),rz()*6,()=>K.kasten('holz',-.7,i*.05,-.09,.7,.16+i*.07,.09,mal(k,rw(.7,1.6))));
  });
  boxen.push({x,z,c:1,s:0,hb:1.1,ht:1.0,h:2});}
/* Tücher an der Leine (Güter), Zelt der Fernhändler, Wimpelschnur (Volksmarkt), Heu und Anbindebalken (Reiter) */
function leine(x,z,ry,farben,l,boxen){K.wo(x,0,z,ry,()=>{const h=lin('#5c4028'),n=farben.length;for(const s of[-l/2,l/2])K.kasten('holz',s-.07,0,-.07,s+.07,2.7,.07,h,'u');K.kasten('holz',-l/2,2.55,-.04,l/2,2.63,.04,h);
    farben.forEach((f,i)=>{const u0=-l/2+.25+i*(l-.5)/n,u1=u0+(l-.5)/n-.18,c=lin(f),uv=[[0,0],[1,0],[1,1],[0,1]];K.q4('stoff',[u0,.75,.45],[u1,.75,.45],[u1,2.56,0],[u0,2.56,0],uv,c);K.q4('stoff',[u1,.75,.45],[u0,.75,.45],[u0,2.56,0],[u1,2.56,0],uv,mal(c,.8));});});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:l/2+.1,ht:.6,h:2.6});}
function zelt(x,z,ry,farbe,boxen){K.wo(x,0,z,ry,()=>{const b=5.4,t=3.4,c=lin(farbe),h=lin('#5c4028'),uv=[[0,0],[2,0],[2,1],[0,1]];for(const u of[-b/2,0,b/2])for(const v of[-t/2,t/2])K.kasten('holz',u-.06,0,v-.06,u+.06,2.1,v+.06,h,'u');
    for(const s of[-1,1]){const a=[-b/2-.2,2.1,s*(t/2+.25)],d=[b/2+.2,2.1,s*(t/2+.25)],e=[b/2+.2,3.0,0],f=[-b/2-.2,3.0,0];K.q4('stoff',a,d,e,f,uv,c);K.q4('stoff',d,a,f,e,uv,mal(c,.8));}});
  boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:3,ht:2,h:3});}
function wimpel(a,b,boxen){const F=['#b8321f','#e0ae3c','#efe4c8','#2f6a52'];for(const p of[a,b]){K.wo(p[0],0,p[1],0,()=>K.kasten('holz',-.08,0,-.08,.08,4.4,.08,lin('#5c4028'),'u'));boxen.push({x:p[0],z:p[1],c:1,s:0,hb:.2,ht:.2,h:4});}
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(6,Math.round(L/.8)),p=t=>[a[0]+(b[0]-a[0])*t,4.3-Math.sin(PI*t)*.8,a[1]+(b[1]-a[1])*t],uv=[[0,0],[1,0],[.5,1],[.5,1]];
  for(let k=0;k<N;k++){const u=p((k+.05)/N),v=p((k+.9)/N),m=p((k+.48)/N),w=[m[0],m[1]-.75,m[2]],c=lin(F[k%4]);K.q4('stoff',u,v,w,w,uv,c);K.q4('stoff',v,u,w,w,uv,c);}}
function heu(x,z,boxen){const c=lin('#c7a64e');K.wo(x,0,z,rz()*6,()=>{K.rohr('holz',.95,.85,.7,10,c,0);K.wo(0,.7,0,0,()=>K.rohr('holz',.85,.12,1.0,10,mal(c,1.1),1));});boxen.push({x,z,c:1,s:0,hb:1,ht:1,h:1.8});}
function balken(x,z,ry,boxen){K.wo(x,0,z,ry,()=>{const h=lin('#6b4d30');for(const u of[-1.8,0,1.8])K.kasten('holz',u-.08,0,-.08,u+.08,1.15,.08,h,'u');K.kasten('holz',-1.95,1.05,-.07,1.95,1.18,.07,mal(h,1.2));
    K.kasten('stein',-1.5,0,.45,1.5,.55,1.05,mal(H_.STEIN,.85),'u');K.kasten('glas',-1.38,.45,.56,1.38,.56,.94,[.7,1.0,1.1],'ulr');});boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:2,ht:1.1,h:1.3});}

/* ---------- Belegung eines Bauplatzes ---------- */
/* P = Bauplatz {x,z,ry,w,d}; lokale Achsen: u nach rechts (vom Markt aus gesehen: nach links), v zur Vorderseite */
function welt(P,u,v){const c=Math.cos(P.ry),s=Math.sin(P.ry);return[P.x+u*c+v*s,P.z-u*s+v*c];}
function belegen(q,P,plan,O){const{bauten,boxen,info}=O,a=plan.viertel[q]||{s:0},st=a.s|0,w=P.w,d=P.d,weit=a.w;rs=1000+plan.saat*31+V.indexOf(q)*977+7;
  const bau=(key,u,v,bw,bd,h,dr,extra)=>{const[x,z]=welt(P,u,v),ry=P.ry+(dr||0);bauten.push({art:key,x,z,ry,bw,bd,h});boxen.push(Object.assign({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:bw/2,ht:bd/2,h},extra||{}));return{x,z,ry};};
  const ding=(fn,u,v,dr,...r)=>{const[x,z]=welt(P,u,v);fn(x,z,P.ry+(dr||0),...r);};
  const titel=(o,nm,satz,h)=>info.push({q,x:o.x,z:o.z,ry:o.ry,hb:o.hb,ht:o.ht,h,name:nm,satz});
  const haupt=(key,u,v,bw,bd,h,nm,satz,dr)=>{const o=bau(key,u,v,bw,bd,h,dr);titel({x:o.x,z:o.z,ry:o.ry,hb:bw/2+.5,ht:bd/2+.5},nm,satz,h);return o;};
  const staende=(n,u0,u1,v,dr)=>{for(let i=0;i<n;i++)ding((x,z,ry)=>stand(x,z,ry,(i+(v|0)+8)%4,boxen),u0+(u1-u0)*(i+.5)/n+rw(-.2,.2),v+rw(-.25,.25),(dr||0)+rw(-.08,.08));};
  const kruege=(u,v,n)=>{for(let i=0;i<n;i++){const[x,z]=welt(P,u+(i%4)*.46+rw(-.06,.06),v+(i/4|0)*.46);amphore(x,z,rw(1,1.35));}const[x,z]=welt(P,u+.7,v+.25*Math.ceil(n/4));boxen.push({x,z,c:Math.cos(P.ry),s:Math.sin(P.ry),hb:1.05,ht:.3*Math.ceil(n/4)+.2,h:.9});};
  if(q==='markt'){const n=Math.max(2,Math.floor(w/4.4));
    if(st===0){staende(Math.max(2,n-2),-w*.3,w*.3,d*.1);titel({x:P.x,z:P.z,ry:P.ry,hb:w/2,ht:d/2},'Marktplatz','Zweimal im Monat bringen die Bauern ihre Ware hierher.',3);return;}
    const bw=st===1?w*.78:w*.84,bd=st===1?Math.min(6.4,d*.34):Math.min(13,d*.52),v0=-d/2+bd/2+.2;
    if(st===1)haupt(muster0('v_portikus','Säulenhalle',bw,bd,HAUSAN.helfer.stoa,{w:bw,d:bd}),0,v0,bw,bd,6,'Säulenhalle am Markt','Unter dem Dach wechseln Korn, Öl und Geschirr den Besitzer.');
    else if(st===2)haupt(muster('v_basilika',bw,bd),0,v0,bw,bd,10,'Basilika','Halle für Handel und Gericht: Hier werden Verträge besiegelt.');
    else{const hw=Math.min(9,w*.28),b2=w-hw-1.6;haupt(muster('v_basilika',b2,bd),-(w-b2)/2+.2,v0,b2,bd,10,'Basilika','Halle für Handel und Gericht: Hier werden Verträge besiegelt.');
      const l=Math.min(16,d*.78);haupt(muster('v_horreum',l,hw),w/2-hw/2-.2,-d/2+l/2+.2,l,hw,8,'Speicher','Korn für den Winter. Ein voller Speicher hält die Stadt ruhig.',-PI/2);}
    const frei=-d/2+bd+2.2,rest=d/2-frei;const um=st===3?w-Math.min(9,w*.28)-1:w,um0=st===3?-(w-um)/2:0,m=Math.max(2,Math.floor(um/4.2))-(st===1?1:0);
    staende(Math.min(m,st+2),um0-um*.42,um0+um*.42,d/2-1.4,PI);
    if(rest>6&&st>=2)staende(Math.min(m,st+1),um0-um*.4,um0+um*.2,frei+1.2);
    if(st>=2)ding((x,z,ry)=>brunnen(x,z,ry,boxen),um0+um*.36,frei+1.4);
    if(weit==='fern'){kruege(um0-um*.45,frei,8+st*3);for(let i=0;i<st*3;i++)ding((x,z,ry)=>{kiste(x,0,z,1.3,ry);},um0+um*.22+(i%3)*.8,frei-.3+(i/3|0)*.55);}
    else if(st>=2){ding(tisch,um0-um*.36,frei+1);ding(bank,um0-um*.36,frei+2);ding(tisch,um0-um*.12,frei+.6,.4);ding(bank,um0-um*.12,frei+1.6,.4);}
    if(st>=2&&weit==='volk'){for(let i=0;i<st-1;i++){const v=frei+.4+i*3.2;wimpel(welt(P,um0-um*.48,v),welt(P,um0+um*.48,v),boxen);}ding(tisch,um0+um*.14,frei+1.2,-.3);ding(bank,um0+um*.14,frei+2.2,-.3);}
    if(st>=2&&weit==='fern'){ding((x,z,ry)=>zelt(x,z,ry,'#2f4f7a',boxen),um0-um*.3,frei+1.6,.1);if(st>=3)ding((x,z,ry)=>zelt(x,z,ry,'#8a2f22',boxen),um0+um*.08,frei+1.4,-.08);}
  }else if(q==='geist'){
    if(st===0){ding((x,z,ry)=>altar(x,z,ry,boxen),0,d*.1);titel({x:P.x,z:P.z,ry:P.ry,hb:w/2,ht:d/2},'Heiliger Bezirk','Ein Altar unter freiem Himmel. Ein Tempel fehlt noch.',3);return;}
    const k=[0,.56,.74,.86][st],tw=Math.min(14,w*k*(st===3?.8:1)),td=Math.min(st===3?d*.72:d*.66,tw*1.7),v0=-d/2+td/2+.3;
    const key=muster0('v_tempel'+st,'Tempel',tw,td,HAUSAN.helfer.podium,{w:tw,d:td,n:st===1?4:6,sh:[0,4.2,5.4,6.6][st],ph:[0,1.2,1.8,2.4][st],r:[0,.3,.38,.46][st]});
    if(weit==='wissen'){const bw=w*.44;haupt(muster0('v_biblio','Bibliothek',bw,6.4,HAUSAN.helfer.stoa,{w:bw,d:6.4}),-w/2+bw/2+.3,-d/2+3.5,bw,6.4,6,'Bibliothek','Rollen aus halber Welt. Wer lesen kann, findet hier Rat.');
      const t2=Math.min(tw,w*.46);haupt(muster0('v_tempelw','Tempel',t2,t2*1.6,HAUSAN.helfer.podium,{w:t2,d:t2*1.6,n:4,sh:4.6,ph:1.4,r:.32}),w/2-t2/2-.4,-d/2+t2*.8+.3,t2,t2*1.6,9,'Tempel','Opfer und Orakel: Vor jeder Entscheidung fragt die Stadt die Götter.');}
    else haupt(key,0,v0,tw,td,[0,8,11,13][st],['','Kleiner Tempel','Tempel','Großer Tempel des Iuppiter'][st],['','Vier Säulen, ein Giebel: Hier opfert die junge Stadt.','Das Podium hebt die Götter über den Lärm der Gassen.','Kein Feldherr zieht aus, ohne hier geopfert zu haben.'][st]);
    ding((x,z,ry)=>altar(x,z,ry,boxen),0,v0+td/2+2.0);
    if(st>=2)for(const s of[-1,1]){const[x,z]=welt(P,s*(w/2-1.4),d/2-1.4);statue(x,z,P.ry,boxen);}
    if(st===3&&weit!=='wissen'){const l=d*.8,hw=Math.min(4.4,(w-tw)/2-.6);if(hw>2.6)for(const s of[-1,1])bau(muster0('v_porticus','Halle',l,hw,HAUSAN.helfer.stoa,{w:l,d:hw}),s*(w/2-hw/2),-d/2+l/2+.2,l,hw,6,-s*PI/2);
      for(const s of[-1,1])ding((x,z,ry)=>bank(x,z,ry),s*w*.24,d/2-1);}
    if(st===3&&weit==='wissen'){const l=d*.62,hw=4.2;for(const s of[-1,1])bau(muster0('v_porticus','Halle',l,hw,HAUSAN.helfer.stoa,{w:l,d:hw}),s*(w/2-hw/2),d/2-l/2-1.6,l,hw,5,-s*PI/2);
      for(const s of[-1,1]){const[x,z]=welt(P,s*w*.13,d*.2);statue(x,z,P.ry,boxen);}}
  }else if(q==='heer'){
    const hof=()=>{for(const s of[-1,1]){const[x,z]=welt(P,s*w*.5,d*.5),[x2,z2]=welt(P,s*w*.17,d*.5);mauerstueck(x,z,x2,z2,2.3,boxen);const[x3,z3]=welt(P,s*w*.5,-d*.1);mauerstueck(x,z,x3,z3,2.3,boxen);}};
    if(st===0){for(let i=0;i<3;i++){const[x,z]=welt(P,-3+i*3,0);pfahl(x,z,boxen);}titel({x:P.x,z:P.z,ry:P.ry,hb:w/2,ht:d/2},'Übungsplatz','Die Männer der Stadt üben hier, eine Kaserne gibt es noch nicht.',2);return;}
    hof();const bd=Math.min(7,d*.27);
    haupt(muster('v_kaserne',w*.9,bd),0,-d/2+bd/2+.2,w*.9,bd,6,weit==='reiter'?'Stallungen':'Kaserne',weit==='reiter'?'Pferde und Sattelzeug: Von hier rückt die Reiterei aus.':'Acht Mann je Stube. Vor Sonnenaufgang wird angetreten.');
    if(st>=2){const l=Math.min(d*.52,14),bb=Math.min(6,w*.2);bau(muster('v_kaserne',l,bb),-w/2+bb/2+.3,-d/2+bd+l/2+.6,l,bb,5,PI/2);}
    if(st>=3){const l=Math.min(d*.52,14),bb=Math.min(6,w*.2);bau(muster('v_kaserne',l,bb),w/2-bb/2-.3,-d/2+bd+l/2+.6,l,bb,5,-PI/2);}
    {const[x,z]=welt(P,0,-d/2+bd+2);signum(x,z);if(st>=2)for(const s of[-1,1]){const[a,b]=welt(P,s*1.6,-d/2+bd+2);signum(a,b);}}
    for(let i=0;i<st+1;i++){const[x,z]=welt(P,-w*.14+i*w*.1,d*.14+(i&1)*1.6);pfahl(x,z,boxen);if(i<2){const[a,b]=welt(P,-w*.14+i*w*.1,d*.14+(i&1)*1.6+1.1);arbeit.push([a,b,x,z]);}}
    ding((x,z,ry)=>gestell(x,z,ry,boxen),w*.16,-d/2+bd+4.6,.0);
    if(weit==='reiter'){for(let i=0;i<st+1;i++){const[x,z]=welt(P,w*.04+(i%3)*2.3,d*.24+(i/3|0)*2.3);heu(x,z,boxen);}for(let i=0;i<Math.max(1,st-1);i++)ding((x,z,ry)=>balken(x,z,ry,boxen),-w*.2+i*.6,d*.3+i*2.2);}
    for(const s of[-1,1]){const[x,z]=welt(P,s*w*.17,d*.5);K.wo(x,0,z,P.ry,()=>{K.kasten('stein',-.34,0,-.34,.34,2.7,.34,mal(H_.STEIN,.85),'u');K.kasten('stein',-.44,2.7,-.44,.44,2.95,.44,H_.STEIN);});boxen.push({x,z,c:1,s:0,hb:.4,ht:.4,h:3});}
  }else if(q==='handwerk'){
    if(st===0){ding(tisch,-2,0);ding(holzstapel,2.5,-1,.3);titel({x:P.x,z:P.z,ry:P.ry,hb:w/2,ht:d/2},'Werkplatz','Ein paar Bänke unter freiem Himmel: mehr Handwerk gibt es noch nicht.',2);return;}
    const waffen=weit==='waffen',n=st===1?1:2,bw=n===1?Math.min(10,w*.6):w*.46,bd=Math.min(8.4,d*.48);
    for(let i=0;i<n;i++)haupt(muster('v_werkhof',bw,bd),n===1?0:(i?1:-1)*(w/2-bw/2-.2),-d/2+bd/2+.2,bw,bd,5,waffen?(i?'Waffenlager':'Schmiede'):(i?'Weberei':'Töpferei'),waffen?(i?'Speere, Klingen und Helme, gezählt und geölt.':'Der Hammer schweigt erst nach Sonnenuntergang.'):(i?'Wolle wird zu Tuch: für Mäntel, Segel und den Markt.':'Krüge und Amphoren: ohne sie reist kein Öl.'));
    for(let i=0;i<(st>=2?2:1);i++){const[x,z]=welt(P,(i?1:-1)*w*.24,d*.12);K.wo(x,0,z,P.ry,()=>ofen({}));boxen.push({x,z,c:1,s:0,hb:1.35,ht:1.35,h:3});const[a,b]=welt(P,(i?1:-1)*w*.24,d*.12+2.0);arbeit.push([a,b,x,z]);}
    if(st>=3){const bb=Math.min(8,w*.3),bt=5.4;bau(muster('v_werkhof',bb,bt),-w/2+bt/2+.2,d*.14,bb,bt,4,PI/2);}
    if(!waffen&&st>=2){const T=['#9b2f22','#d39b36','#3d5f86','#e3d8bd','#5f7a3a','#7b3a5e'];for(let i=0;i<st;i++)ding((x,z,ry)=>leine(x,z,ry,T.slice(i).concat(T.slice(0,i)),6.4,boxen),w*.08,d*.26+i*2.4);}
    ding(tisch,0,d*.3);if(st>=2){ding(tisch,-w*.3,d*.38,.1);ding(holzstapel,w*.36,d*.36,-.2);}if(st>=3)ding(holzstapel,w*.4,-d*.02,PI/2);
    if(waffen){ding((x,z,ry)=>gestell(x,z,ry,boxen),w*.05,d*.45,PI);for(let i=0;i<st;i++){const[x,z]=welt(P,-w*.08+i*1.1,d*.14);K.wo(x,0,z,P.ry,()=>{K.rohr('holz',.25,.28,.55,9,lin('#6b4d30'),1);K.kasten('glas',-.3,.55,-.1,.3,.75,.1,[.5,.5,.55]);K.kasten('glas',.3,.66,-.05,.48,.73,.05,[.5,.5,.55]);});boxen.push({x,z,c:1,s:0,hb:.35,ht:.35,h:1});}}
    else{kruege(-w*.46,d*.2,6+st*4);if(st>=2)kruege(w*.2,d*.42,8);}
  }else if(q==='curia'){const bw=w*.92,bd=d*.92;haupt(muster('v_kurie',bw,bd),0,0,bw,bd,13,'Curia','Hier berät der Rat. Die Stadt wird von diesen Stufen aus verwaltet.');
  }else if(q==='amphi'){if((plan.wahrzeichen||[]).includes('amphi')){haupt(muster('v_amphi',w*.96,d*.96),0,0,w*.96,d*.96,9.5,'Amphitheater','Spiele für das Volk: An solchen Tagen murrt niemand.');}
    else{for(let i=0;i<26;i++){const[x,z]=welt(P,rw(-.45,.45)*w,rw(-.45,.45)*d);O.baeume.push([x,z,rz()<.5?'zypresse':'pinie',rw(.45,.62)]);boxen.push({x,z,c:1,s:0,hb:.5,ht:.5,h:6});}}
  }else if(q==='aquae'){if((plan.wahrzeichen||[]).includes('aquae')){const n=Math.floor(w/4.4),L=w/n;for(let i=0;i<n;i++){const[x,z]=welt(P,-w/2+L*(i+.5),0);bauten.push({art:muster('v_joch',L,1.6),x,z,ry:P.ry,bw:L,bd:1.6,h:8.5});
          for(const s of[-1,1]){const[a,b]=welt(P,-w/2+L*(i+.5)+s*(L/2),0);boxen.push({x:a,z:b,c:Math.cos(P.ry),s:Math.sin(P.ry),hb:.6,ht:.85,h:9});}}
        const[x,z]=welt(P,0,0);titel({x,z,ry:P.ry,hb:w/2,ht:1.5},'Wasserleitung','Frisches Wasser aus den Bergen. Die Stadt darf wachsen.',8.5);}
    else for(let i=0;i<9;i++){const[x,z]=welt(P,-w*.45+i*w*.112,rw(-.6,.6));O.baeume.push([x,z,'zypresse',rw(.4,.55)]);boxen.push({x,z,c:1,s:0,hb:.4,ht:.4,h:6});}}
}

/* Offene Stadt (keine Festung): am Rand Feldsteinmäuerchen, Gemüsebeete, Obstbäume und Zypressen; vor jedem Stadtausgang ein Zollposten, draußen die Gräberstraße */
function stadtrand(RI,H){const L=RI.L,tore=[...RI.tor].map(i=>i*RI.seg),ab=s=>Math.min(...tore.map(t=>{const d=Math.abs(((s-t)%L+L*1.5)%L-L/2);return d;}));
  const holz=lin('#5c4028'),stamm=lin('#6b5238'),g1=[.30,.36,.17],g2=[.36,.40,.19],erde=[.34,.24,.15];
  const auf=(x,z,ry,f)=>K.wo(x,H(x,z),z,ry,f),richt=(s,d)=>{const a=RI.pos(s,d).slice(),b=RI.pos(s+1,d).slice();return[a[0],a[1],Math.atan2(-(b[1]-a[1]),b[0]-a[0])];};
  const zypresse=(h)=>{K.rohr('holz',.14,.1,1.0,6,stamm,1);const c=mal([.15,.21,.12],rw(.85,1.15)),r=rw(.46,.6);let y0=.7;for(const[a,b,t]of[[.45,1,.2],[1,.88,.3],[.88,.55,.27],[.55,.04,.23]]){K.wo(0,y0,0,rz()*3,()=>K.rohr('stoff',r*a,r*b,h*t,8,mal(c,rw(.9,1.1)),1));y0+=h*t;}};
  const obstbaum=()=>{K.rohr('holz',.16,.11,1.5,6,stamm,1);for(let i=0;i<5;i++)K.wo(rw(-.7,.7),rw(1.3,2.2),rw(-.7,.7),rz()*3,()=>K.rohr('stoff',rw(.55,.9),rw(.2,.45),rw(.7,1.1),7,mal(rz()<.5?g1:g2,rw(.8,1.15)),0));};
  for(let s=0,i=0;s<L;s+=6.2,i++){if(ab(s)<11)continue;
    {const[x,z,ry]=richt(s,-1.2);auf(x,z,ry,()=>{for(let k=0;k<7;k++)K.kasten('stein',-3+k*.86,0,-.24,-3+k*.86+.8,rw(.45,.75),.24,mal(H_.STEIN,rw(.7,.95)),'u');});}
    if(i%3!==2){const[x,z,ry]=richt(s,-5.2);auf(x,z,ry,()=>{for(let r=0;r<4;r++){K.kasten('stoff',-2.6,0,-2+r*1.1,2.6,.05,-1.35+r*1.1,mal(erde,rw(.85,1.15)),'u');for(let k=0;k<9;k++)if(rz()<.8)K.kasten('stoff',-2.4+k*.58,.05,-1.85+r*1.1,-2.4+k*.58+.3,rw(.16,.34),-1.55+r*1.1,mal(r%2?g1:g2,rw(.85,1.25)),'u');}});}
    else{for(const u of[-1.6,1.7]){const[x,z]=RI.pos(s+u,-5-rw(0,1.5));auf(x,z,rz()*6,obstbaum);}}
    if(i%4===1){const[x,z]=RI.pos(s+2,-9.5);auf(x,z,0,()=>zypresse(rw(4.2,5.6)));}}
  const grab=(art)=>{const st=mal(H_.STEIN,rw(.95,1.15));
    if(art===0){K.kasten('stein',-.55,0,-.25,.55,.22,.25,st,'u');K.kasten('stein',-.4,.22,-.12,.4,1.45,.12,mal(st,1.1),'u');K.kasten('stein',-.46,1.45,-.15,.46,1.6,.15,st);}
    else if(art===1){K.kasten('stein',-.8,0,-.6,.8,.35,.6,st,'u');K.kasten('putz',-.55,.35,-.4,.55,1.35,.4,[.84,.78,.66],'u');K.kasten('stein',-.66,1.35,-.5,.66,1.55,.5,st);for(const u of[-1,1])K.kasten('stein',u*.62-.1,1.55,-.42,u*.62+.1,1.75,.42,st);}
    else{K.kasten('stein',-1.3,0,-1.1,1.3,.8,1.1,st,'u');K.kasten('putz',-1.05,.8,-.9,1.05,2.7,.25,[.82,.75,.62],'u');for(const u of[-.82,.82])K.wo(u,.8,.75,0,()=>K.rohr('stein',.16,.14,1.9,8,mal(st,1.12),0));K.kasten('stein',-1.2,2.7,-1.05,1.2,2.95,1.0,st);
      for(let k=0;k<5;k++)K.kasten('ziegel',-1.2+k*.22,2.95+k*.14,-1.05,1.2-k*.22,3.09+k*.14,1.0,[.9,.74,.62],'u');}};
  for(const t of tore){const[x,z,ry]=richt(t,-1);
    auf(x,z,ry,()=>{for(const u of[-1,1]){K.kasten('stein',u*4.2-.4,0,-.4,u*4.2+.4,2.5,.4,H_.STEIN,'u');K.kasten('stein',u*4.2-.52,2.5,-.52,u*4.2+.52,2.75,.52,mal(H_.STEIN,1.1));}
      K.kasten('holz',-3.8,.9,-.06,-1.4,1.02,.06,holz);K.kasten('holz',-1.5,0,-.09,-1.35,1.1,.09,holz,'u');
      /* Zollhäuschen */K.kasten('putz',5.0,0,-1.6,8.2,2.5,1.4,[.80,.71,.56],'u');K.kasten('stein',4.95,0,-1.65,8.25,.45,1.45,mal(H_.STEIN,.8),'u');K.kasten('holz',5.6,0,1.4,6.6,1.95,1.46,mal(holz,.8),'u');
      for(let k=0;k<6;k++)K.kasten('ziegel',4.7,2.5+k*.17,-1.95+k*.3,8.5,2.67+k*.17,1.75-k*.3,[.95,.76,.62],'u');K.kasten('holz',2.2,.72,.5,3.9,.82,1.4,mal(holz,1.2));for(const u of[2.35,3.65])K.kasten('holz',u,0,.6,u+.1,.72,1.3,holz,'u');});
    for(let k=0;k<6;k++)for(const e of[-1,1]){if(rz()<.22)continue;const d=-(9+k*7+rw(0,3)),[a,b]=RI.pos(t+e*rw(5,7),d),[c,f,r]=richt(t,d);auf(a,b,r+(e>0?PI/2:-PI/2),()=>grab((k*2+(e>0?1:0))%3));
      if(rz()<.6){const[p,q]=RI.pos(t+e*rw(9,11),d-3);auf(p,q,0,()=>zypresse(rw(4.5,6.5)));}}}}

/* Nach dem Bebauungsplan, vor dem Errichten der Häuser: Häuser dem Viertel zuordnen, Hauptbauten anhängen, Streugut in ein Netz */
let netz=null;
function einrichten(E){const{NEUH,PLANA,RI,plan,y,scene,boxen:BX,GROSSE}=E,s=E.WA.s;baukasten();
  for(let i=NEUH.length;i--;)if(NEUH[i].viertelbau)NEUH.splice(i,1);
  const g=Math.max(0,Math.min(2,plan.groesse-1));
  for(const h of NEUH){if(h.kirche||h.pi==null&&h.pi!==0)continue;const q=viertelVon(RI,s,h.x,h.z);let L=HAEUSER[q][g];if(h.h<4){const e=L.filter(k=>k<7);L=e.length?e:[0,5];}h.liste=L;h.yk0=g===0?1.0:1.1;}
  const O={bauten:[],boxen:[],info:[],baeume:[]};staende=[];arbeit=[];LEER=plan.stimmung==='hunger';H_.bilder(E.bau);K.material();K.leer();K.sd=4242+plan.saat;K.W=1;K.DET=0;
  const plots={};for(const b of PLANA.gross){if(!b||!b.m||!b.m.plot)continue;plots[b.m.q]={x:b.x,z:b.z,ry:b.ry,w:b.hb*2,d:b.ht*2};}
  for(const q in plots)K.wo(0,y,0,0,()=>belegen(q,plots[q],plan,O));
  K.wo(0,y,0,0,()=>bauwerk(plan,plots,O));
  /* Markt in der Mitte: Forum mit Standbild und Brunnen; kleine Städte haben nur den Brunnen */
  rs=7000+plan.saat;K.wo(0,y,0,0,()=>{const d=RI.plan?-s*RI.dreh:0,P={x:RI.cx,z:RI.cz,ry:d},F=(u,v)=>welt(P,u,v),R=RI.PR;
    {const[x,z]=F(-R*.45,-R*.3*s);brunnen(x,z,d,O.boxen);}if(g>0){const[x,z]=F(R*.45,R*.2*s);statue(x,z,d+(s>0?0:PI),O.boxen);}
    const n=[2,4,6][g];for(let i=0;i<n;i++){const u=(i%2?1:-1)*R*.62,v=(-.5+(i>>1)*.42)*R;const[x,z]=F(u,v*s);stand(x,z,d+(i%2?-PI/2:PI/2),i%4,O.boxen);}
    for(const u of[-R*.2,R*.2]){const[x,z]=F(u,R*.62*s);bank(x,z,d);}});
  /* Blickfang der Ankunft: ein Tempel am hinteren Forumsrand, Front zum Haupttor */
  let tempel=null;{const P=RI.st(RI.stra[0],RI.PR+20),l=Math.hypot(P[0]-RI.cx,P[1]-RI.cz)||1,gx=(P[0]-RI.cx)/l,gz=(P[1]-RI.cz)/l,tw=[8.5,11.5,13.5][g],td=[9,11,12][g],r=RI.PR-td/2-.5,x=RI.cx-gx*r,z=RI.cz-gz*r,ry=Math.atan2(gx,gz),sh=[5.2,6.6,7.6][g];
    const art=muster0('v_forumtempel'+g,'Tempel',tw,td,HAUSAN.helfer.podium,{w:tw,d:td,n:g?6:4,sh,ph:2,r:[.36,.44,.5][g]});
    O.bauten.push({art,x,z,ry,bw:tw,bd:td,h:sh+5});O.boxen.push({x,z,c:Math.cos(ry),s:Math.sin(ry),hb:tw/2+.3,ht:td/2+.3,h:sh+5});
    O.info.push({q:'forum',x,z,ry,hb:tw/2+.5,ht:td/2+.5,h:sh+5,name:'Tempel am Forum',satz:'Vor seinen Stufen spricht man Recht, handelt und streitet.'});
    tempel={x,z,ry,gx,gz,tw,td,sh,ph:2};}
  /* Zustände am Forum */
  let brand=null,schlange=null;if(rauch){scene.remove(rauch);rauch=null;}
  if(plan.stimmung==='fest')K.wo(0,y,0,0,()=>fest(RI,s));
  if(plan.stimmung==='unruhe'){   /* offener Fleck auf dem Forum, auf der Seite des Haupttors */
    const a=RI.stra[0],frei=(x,z)=>O.boxen.every(b=>{const dx=x-b.x,dz=z-b.z;return Math.abs(dx*b.c-dz*b.s)>b.hb+2.2||Math.abs(dx*b.s+dz*b.c)>b.ht+2.2;});let Q=null;
    for(const[r,u]of[[.55,3],[.55,-3],[.4,5],[.4,-5],[.7,4],[.7,-4],[.3,2]]){const P=RI.st(a,RI.PR*r),q=[P[0]+u,P[1]];if(frei(q[0],q[1])){Q=q;break;}}if(!Q){const P=RI.st(a,RI.PR*.5);Q=[P[0]+3,P[1]];}brand={x:Q[0],z:Q[1]};K.wo(0,y,0,0,()=>feuer(Q[0],Q[1],O.boxen));rauch=STADTWAND&&STADTWAND.userData.kleinerHerd(Q[0],y+.25,Q[1],.34);}
  if(plan.stimmung==='hunger'){const I=O.info.find(i=>i.name==='Speicher')||O.info.find(i=>i.q==='markt')||O.info.find(i=>i.q==='forum');
    if(I){const vx=Math.sin(I.ry),vz=Math.cos(I.ry),d=I.ht+1.1;schlange={x:I.x+vx*d,z:I.z+vz*d,dx:vx,dz:vz};}}
  if(E.offen)K.wo(0,0,0,0,()=>stadtrand(RI,E.H));
  const M=K.netz();M.castShadow=true;M.receiveShadow=true;M.frustumCulled=false;K.W=0;M.layers.enable(2);if(netz){scene.remove(netz);netz.geometry.dispose();}netz=M;scene.add(M);
  for(const b of O.bauten)NEUH.push({kirche:1,viertelbau:1,art:b.art,x:b.x,y,z:b.z,ry:b.ry,s:1,bw:b.bw,bd:b.bd,b:1,t:1,h:b.h,r:.8,c:[.84,.78,.66]});
  /* Hofmauern, Zäune, Schuppen und Bäume der Straßenzüge zählen als Hindernis für Kamera und Leute */
  for(const q of PLANA.zaun){const dx=q[2]-q[0],dz=q[3]-q[1],L=Math.hypot(dx,dz),r=Math.atan2(-dz,dx);if(L>.3)O.boxen.push({x:(q[0]+q[2])/2,z:(q[1]+q[3])/2,c:Math.cos(r),s:Math.sin(r),hb:L/2,ht:.25,h:2.3});}
  for(const h of PLANA.hof){const r=h.art==='schuppen'?h.r*.7:h.art==='holz'?h.r*.8:h.art==='baum'?.5:h.art==='garten'?0:h.r*.6;if(r)O.boxen.push({x:h.x,z:h.z,c:Math.cos(h.ry||0),s:Math.sin(h.ry||0),hb:r,ht:r,h:h.art==='busch'||h.art==='mist'?1:3});}
  ST={tempel,brand,schlange,staende,arbeit,plots,info:O.info,boxen:O.boxen.concat(BX),baeume:O.baeume,RI,WA:E.WA,NEUH,y,g,plan,viertelVon:(x,z)=>viertelVon(RI,s,x,z)};}
return{bauplaetze,freiraum,einrichten,get stand(){return ST;},V,kram:{amphore,kiste,korb,fass,bank}};})();

