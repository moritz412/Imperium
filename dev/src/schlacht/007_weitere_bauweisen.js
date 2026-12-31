/* ================= Weitere Bauweisen (28.12.) =================
   Jede Bauweise liefert dieselben Daten wie die deutsche Höhenburg (Ringe, Tore, Sturmstellen, Türme, Bauten, Höhen), dazu
   reihe (Ringe von außen nach innen), fuehrung (Namen und Posten der Schlacht) und kniff. Alles für die Echtzeitschlacht, Feldhöhe YA=38.
   Maße: dev/docs/bauplaene/burgen_europa.md. stufe 1 = nur der Kern. */
const st01=(a,b,v)=>{v=klemm((v-a)/(b-a),0,1);return v*v*(3-2*v);};
function planArt(o){
  const art=o.art,saat=o.saat==null?1:o.saat,stufe=o.stufe===1?1:2,R=zufall(saat),j=(p,a=1)=>p.map(q=>[+(q[0]+R(-a,a)).toFixed(2),+(q[1]+R(-a,a)).toFixed(2)]);
  const YA=38,P={version:1,einheit:'m',art,saat,stufe,talboden:0,YA,mass:{breite:110,tiefe:100,mensch:1.75},ringe:[],tore:[],tuerme:[],bauten:[],hoefe:[],wege:[],laufwege:[],orte:[],treppen:[],rampen:[],sturm:[],fels:[]};
  const feld=o.feld||(()=>YA);
  const A=ART[art]({P,R,j,stufe,saat,YA});
  const GX=A.GX;P.graben={x:GX,halbbreite:3.5,sohle:YA-4,breite:7};P.sporn=x=>17+Math.max(0,x-GX-6)*1.6;
  P.reihe=A.ringe.map(r=>r.id);P.bogen=A.bogen||null;if(A.wasser!=null)P.aussen=A.ringe[0].pts;P.kasten0=A.kasten;P.wasser=A.wasser==null?null:A.wasser;P.fuehrung=A.fuehrung;P.kniff=A.kniff||null;
  for(const r of A.ringe){const pts=r.pts,M=(r.offen?pts.slice(0,-1):pts).map((q,i)=>{const k=(r.kante&&r.kante[i])||r.wand,h=+(k[0]+(A.glatt?0:R(-.25,.35))).toFixed(2);return{id:r.id+'_'+i,von:q,nach:pts[(i+1)%pts.length],hoehe:h,oben:+(r.boden+h).toFixed(2),dicke:k[1],art:k[2],gang:k[3]||'offen'};});P.ringe.push({id:r.id,name:r.name,boden:r.boden,umriss:pts,mauern:M});}
  const lage=(rid,kante,f)=>{const rg=P.ringe.find(r=>r.id===rid),m=rg.mauern[kante],x=lerp(m.von[0],m.nach[0],f),z=lerp(m.von[1],m.nach[1],f),L=Math.hypot(m.nach[0]-m.von[0],m.nach[1]-m.von[1]);let nx=(m.nach[1]-m.von[1])/L,nz=-(m.nach[0]-m.von[0])/L;if(drin(x+nx*2,z+nz*2,rg.umriss)){nx=-nx;nz=-nz;}return{rg,m,x:+x.toFixed(2),z:+z.toFixed(2),nx,nz,L};};
  /* Anteil einer Kante, an dem sie die Querlage z schneidet */
  const beiZ=(rid,kante,z)=>{const m=P.ringe.find(r=>r.id===rid).mauern[kante];return klemm((z-m.von[1])/(m.nach[1]-m.von[1]),.08,.92);};
  A.tore.forEach(t=>{const l=lage(t.ring,t.kante,t.f!=null?t.f:beiZ(t.ring,t.kante,t.z0));const d={...t,mauer:l.m.id,x:l.x,z:l.z,n:[+l.nx.toFixed(3),+l.nz.toFixed(3)],ry:+Math.atan2(l.nx,l.nz).toFixed(4),breite:3.8,durch:3.6};delete d.z0;delete d.f;delete d.kante;P.tore.push(d);});
  for(const s of A.sturm){const l=lage(s.ring,s.kante,s.f!=null?s.f:beiZ(s.ring,s.kante,s.z0)),hb=l.m.dicke/2,q={ring:s.ring,mauer:l.m.id,x:l.x,z:l.z,n:[l.nx,l.nz],hb,oben:l.m.oben,boden:l.rg.boden,breite:6.8,lauf:(l.m.oben-l.rg.boden)*(s.steil||.6)};P.sturm.push(q);
    if(s.damm){const k=(GX+8.2-q.x)/q.n[0];P.rampen.push({von:[q.x+q.n[0]*k,q.z+q.n[1]*k,YA],nach:[q.x+q.n[0]*(hb+.2),q.z+q.n[1]*(hb+.2),l.rg.boden],breite:8.6,damm:1});}}
  for(const r of A.rampen||[])P.rampen.push(r);
  for(const t of A.tuerme)P.tuerme.push(t);
  for(const b of A.bauten)P.bauten.push({...b,ry:+(b.ry||0).toFixed(4)});
  P.hoefe=A.hoefe;
  /* Brücke vom äußersten Tor (oder an fester Stelle) zum Feld */
  {const G=P.tore[0],n=G.n,bz=G.z+n[1]*G.t/2;P.bruecke=A.bruecke||{von:[+(G.x+n[0]*G.t/2).toFixed(2),G.boden,bz],nach:[GX+6.8,YA,bz+(GX+6.8-G.x-n[0]*G.t/2)*n[1]/(n[0]||1)],breite:4.4,zugbruecke:4.2};}
  const E=P.bruecke.nach;P.wege.push({id:'aufweg',name:'Weg',breite:3.4,punkte:[[E[0]+34,YA,E[2]-2],[E[0]+14,YA,E[2]+.6],[E[0],YA,E[2]]]});
  const nsaat=saat*31+7;
  P.rohhoehe=(x,z)=>{const fe=feld(x,z),n=(fb(x*.09,z*.09,nsaat+13)-.5),W=st01(95,240,Math.hypot(x+4,z));let h=A.boden(x,z,fe,n,nsaat);
    if(W>0)h=lerp(h,fe,W);
    if(x>GX+3.5&&Math.abs(z)<=P.sporn(x)-3){const f=lerp(YA,fe,st01(22,75,x-GX))+n*.5*klemm((x-GX-14)/10,0,1);h=Math.max(h,lerp(Math.min(h,f),f,st01(GX+3.5,GX+6.6,x)));}
    return h;};
  P.hoehe=(x,z)=>{let h=P.rohhoehe(x,z);
    for(const r of P.rampen){if(r.damm&&!P.mitDamm)continue;const[d,t]=strecke(x,z,r.von,r.nach),w=r.breite/2,rd=r.damm?4.5:.9;if(d<w+rd&&t>0&&t<1){let k=d<w?1:1-(d-w)/rd;if(r.damm){k=k*k*(3-2*k);if(h>lerp(r.von[2],r.nach[2],t))continue;}h+=(lerp(r.von[2],r.nach[2],t)-h)*k;}}
    return h;};
  /* Treppen auf die Wehrgänge, Laufwege */
  for(const[rid,kante,f0]of A.treppen){const l=lage(rid,kante,.5),m=l.m,L=l.L,ux=(m.nach[0]-m.von[0])/L,uz=(m.nach[1]-m.von[1])/L,nx=-l.nx,nz=-l.nz,v=m.dicke/2+.62,lauf=Math.min(L*.75,(m.oben-l.rg.boden)*1.35),s0=L*f0,pt=(s,y)=>[+(m.von[0]+ux*s+nx*v).toFixed(2),y,+(m.von[1]+uz*s+nz*v).toFixed(2)];
    P.treppen.push({id:'treppe_'+m.id,mauer:m.id,von:pt(s0,l.rg.boden),nach:pt(Math.min(L-.5,s0+lauf),m.oben),breite:1.1});}
  LETZT=P;return P;}
/* Flachland mit Wassergraben: Hof auf seiner Höhe, Berme, Graben, außen wieder Feld. ringe = [[Umriss, Höhe]] von außen nach innen */
function wasserBoden(ringe,opt){return(x,z,fe,n,sa)=>{const[aussen,ya]=ringe[0],d=abstand(x,z,aussen);
  if(d<=0){let h=ya;for(let i=1;i<ringe.length;i++){const q=abstand(x,z,ringe[i][0]);h=lerp(h,ringe[i][1],1-st01(1,3.2,q));}return h;}
  if(d<opt.berme)return ya-d*.12;const bett=YAW-4.2+n*.6,e=d-opt.berme,innen=Math.max(bett,ya-.4-e*.62),breit=opt.breite+(fb(x*.03,z*.03,sa+41)-.5)*opt.breite*.5*klemm((Math.abs(z)-24)/14,0,1),aus=fe+n*1.4-.2;
  return e<breit?innen:Math.min(aus,Math.max(innen,bett+(e-breit)*.55));};}
const YAW=38;
const ART={};
/* Fels unter der Burg (wie bei der Höhenburg): Hochfläche mit den Grundrissen, ringsum steiler Abbruch, davor ein trockener Halsgraben */
function felsBoden(P,fels,GX,YA){return(x,z,fe,n,sa)=>{let h=lerp(YA-27+fb(x*.018,z*.018,sa)*5-1.2,fe,st01(95,240,Math.hypot(x+4,z)));
  const hang=(d,y)=>{if(d<=0)return y;const e=Math.max(0,d+(fb(x*.11,z*.11,sa+3)-.5)*6*Math.min(1,d/2.5)-.9),K=7+fb(x*.05,z*.05,sa+5)*9;let q=y-(Math.min(e,K/2.5)*2.5+Math.max(0,e-K/2.5)*.64);if(e>0)q+=(fb(x*.23,z*.23,sa+9)-.5)*3.4*Math.min(1,e/3)+(fb(x*.7,z*.7,sa+11)-.5)*.9*Math.min(1,e);return Math.min(y,q);};
  for(const[U,y]of fels){const d=abstand(x,z,U);if(d<=0){h=Math.max(h,y);continue;}if(y-d*.6>h-6)h=Math.max(h,hang(d,y));}
  {const t=x-(GX-8),d=t<0?Math.hypot(t,Math.max(0,Math.abs(z)-17)):Math.abs(z)-P.sporn(x);h=Math.max(h,hang(d*.9,lerp(YA,fe,st01(22,75,x-GX))));h=boeschung(x,z,h,GX,P.sporn,lerp(YA,fe,st01(22,75,x-GX)));}
  {const m=GX+(fb(z*.09,3,sa+21)-.5)*3*klemm((Math.abs(z)-10)/10,0,1),q=Math.abs(x-m)-3.5,c=YA-9+Math.max(0,q)*3.3+(fb(x*.4,z*.4,sa+23)-.5)*1.1;if(c<h)h=c;}
  return h;};}
/* Iberischer Alcázar: Burgbezirk und höherer Palasthof, Stampflehm mit Quaderecken, Knicktor in einem Mauerrücksprung, davor ein achteckiger Albarrana-Turm mit Brücke zur Mauer */
ART.castello=({P,R,j,stufe,saat,YA})=>{
  const YZ=39.2,YK=40.8,voll=stufe===2,GX=voll?53:20;
  const innen=j([[-64,-26],[-44,-31],[-18,-27],[-15,0],[-19,27],[-45,31],[-64,24],[-69,-2]],.7);
  /* Außenzug: beginnt an der Nordecke des Palasthofs, läuft um den Bezirk bis zur Südecke. Vorn springt die Mauer zurück: dort sitzt das Knicktor */
  const aussen=[innen[2],...j([[6,-35],[28,-30]],.5),[30,3],[11,3],...j([[11,30],[0,35]],.5),innen[4]];
  const ringe=[{id:'kern',name:'Palasthof',boden:YK,pts:innen,wand:[8.4,2.6,'schild']}];
  if(voll)ringe.unshift({id:'aussen',name:'Burgbezirk',boden:YZ,pts:aussen,wand:[7.6,2.4,'mauer'],offen:true});
  const tore=[{id:'tor2',name:'Palasttor',ring:'kern',kante:voll?3:2,z0:voll?3:0,b:9,t:7,boden:YK,hoch:13,dach:'zinnen',zugbruecke:!voll}];
  if(voll)tore.unshift({id:'tor1',name:'Knicktor',ring:'aussen',kante:3,f:.47,b:10,t:7,boden:YZ,hoch:13,dach:'zinnen'});
  const sturm=voll?[{ring:'aussen',kante:2,z0:-17,damm:0,steil:.65},{ring:'kern',kante:2,z0:-13,steil:.6}]:[{ring:'kern',kante:2,z0:-13,damm:1,steil:.6}];
  /* Vorplatz vor der Mauer bis an den Halsgraben (dort steht der Albarrana-Turm); frei sind nur der Weg zum Knicktor und der Damm an der Sturmstelle */
  const rampen=voll?[{von:[innen[3][0]+10,3,YZ],nach:[innen[3][0]-6,3,YK],breite:5.4},{von:[GX-5,15,YZ],nach:[21,15,YZ],breite:12},{von:[20,20,YZ],nach:[20,6,YZ],breite:15}]:[];
  if(voll)sturm[0].damm=1;
  const tuerme=[{id:'bergfried',name:'Torre del Homenaje',form:'torhalle',x:-58,z:-2,b:11,t:13,boden:YK,hoehe:+(23+R(-1,1.5)).toFixed(1),eingang:4,ecken:true}];
  const eck=(id,p,boden,h,b=7)=>tuerme.push({id,name:'Turm',form:'eck',x:+p[0].toFixed(2),z:+p[1].toFixed(2),b,t:b,boden,hoehe:+(h+R(-.4,.6)).toFixed(1),dach:'zinnen'});
  eck('it0',innen[0],YK,13);eck('it1',innen[1],YK,12.5,6);eck('it2',innen[2],YK,13.5);eck('it4',innen[4],YK,13.5);eck('it5',innen[5],YK,12.5,6);eck('it6',innen[6],YK,13);
  if(voll){eck('at1',aussen[1],YZ,12);eck('at2',aussen[2],YZ,12.5);eck('at6',aussen[6],YZ,12);eck('at7',aussen[5],YZ,12);
    tuerme.push({id:'alba',name:'Albarrana-Turm',form:'rund',ecken:8,x:40,z:-10,r:5,boden:YZ,hoehe:17,dach:'zinnen'});}
  const bauten=[{id:'palast',name:'Palast',art:'palas',x:-39,z:-22.5,b:22,t:9,ry:0,boden:YK,traufe:7.6},{id:'saal',name:'Saalbau',art:'palas',x:-40,z:22.5,b:18,t:8,ry:Math.PI,boden:YK,traufe:6.6},{id:'becken',name:'Zisterne',art:'zisterne',x:-34,z:-1,b:4,t:4,boden:YK}];
  if(voll)bauten.push({id:'stall',name:'Stall',art:'stall',x:-4,z:-29.5,b:14,t:5.5,ry:0,boden:YZ,traufe:3},{id:'haus',name:'Wachhaus',art:'kemenate',x:-4,z:28,b:11,t:6.5,ry:Math.PI,boden:YZ,traufe:5},{id:'kapelle',name:'Kapelle',art:'kapelle',x:9,z:-27.5,b:8,t:5.5,ry:0,boden:YZ,traufe:4.8});
  const hoefe=[{id:'kernhof',name:'Palasthof',ring:'kern',boden:YK,umriss:innen}];if(voll)hoefe.push({id:'zwinger',name:'Burgbezirk',ring:'aussen',boden:YZ,umriss:aussen});
  const T={n:'Torre del Homenaje',kurz:'Homenaje',im:'im Homenaje-Turm',der:'Der Homenaje-Turm',den:'den Turm'};
  const fuehrung=voll?{name:['Burgbezirk','Palasthof'],den:['den Burgbezirk','den Palasthof'],nom:['Der Burgbezirk','Der Palasthof'],post:[[[21,-7],[21,-18]],[[-28,-6],[-30,9]]],hinten:[[-2,16],[-47,7]],mitte:[[6,-2],[-31,4]],warte:[null,[[8,14],[8,-16]]],turm:T}
    :{name:['Palasthof'],den:['den Palasthof'],nom:['Der Palasthof'],post:[[[-28,0],[-32,9]]],hinten:[[-47,6]],mitte:[[-33,4]],warte:[null],turm:T};
  const fels=[[innen,YK]];if(voll)fels.push([aussen,YZ],[[[24,-29],[GX-5,-23],[GX-5,24],[24,31]],YZ]);
  return{GX,ringe,tore,sturm,rampen,tuerme,bauten,hoefe,fuehrung,kasten:[-86,GX+13,-58,60],boden:felsBoden(P,fels.concat(tuerme.filter(t=>t.form==='eck').map(t=>{const r=t.b/2+.7;return[[[t.x-r,t.z-r],[t.x+r,t.z-r],[t.x+r,t.z+r],[t.x-r,t.z+r]],t.boden-1.2];})).sort((a,b)=>a[1]-b[1]),GX,YA),   // Fels auch unter den vorspringenden Ecktürmen, sonst liefen ihre Fundamente als Keile in die Tiefe
   
    bruecke:voll?{von:[GX-6.6,YZ,15],nach:[GX+6.8,YA,15],breite:7,zugbruecke:0}:null,
    bogen:voll?{von:[30.5,-10],nach:[36,-10],y:YZ+9,breite:3}:null,
    kniff:voll?{art:'albarrana',hof:0,takt:4,reich:32,fuss:[40,-10],tuerme:[[40,-10,18.5]]}:null,
    treppen:voll?[['kern',0,.12],['kern',4,.12],['aussen',1,.1],['aussen',5,.1]]:[['kern',0,.12],['kern',4,.12]]};};

/* Englisch-walisische Ringburg nach Beaumaris: zwei Ringe rund 17 m auseinander, innen 10,5 m hoch und 4,7 m dick, außen 5,5 m, Wassergraben */
ART.ring=({P,R,j,stufe,saat,YA})=>{
  const YZ=38.6,YK=40.4,voll=stufe===2;
  const innen=j([[-45,-25],[-21,-27],[5,-24.5],[6,24.5],[-20,26],[-45,24]],.6),aussen=j([[-65,-36],[-52,-46],[-22,-48],[8,-45],[24,-33],[27,0],[25,31],[10,45],[-20,49],[-52,45],[-65,34],[-68,0]],.8);
  const ringe=[{id:'kern',name:'Innerer Ring',boden:YK,pts:innen,wand:[10.6,4.7,'schild']}];
  if(voll)ringe.unshift({id:'aussen',name:'Äußerer Ring',boden:YZ,pts:aussen,wand:[5.6,2.2,'mauer']});
  const GX=voll?36:17,T2z=voll?-6:0;
  const tore=[{id:'tor2',name:'Inneres Torhaus',ring:'kern',kante:2,z0:T2z,b:17,t:8,boden:YK,hoch:14,dach:'zinnen',zugbruecke:!voll}];
  if(voll)tore.unshift({id:'tor1',name:'Äußeres Tor',ring:'aussen',kante:5,z0:10,b:9,t:6,boden:YZ,hoch:9.5,dach:'zinnen',zugbruecke:true});
  const sturm=voll?[{ring:'aussen',kante:4,z0:-11,damm:1,steil:.75},{ring:'kern',kante:2,z0:13,steil:.6}]:[{ring:'kern',kante:2,z0:13,damm:1,steil:.6}];
  const rampen=voll?[{von:[innen[2][0]+9,T2z,YZ],nach:[innen[2][0]-6,T2z,YK],breite:5}]:[];
  const tuerme=[{id:'bergfried',name:'Großes Torhaus',form:'torhalle',x:-45,z:0,b:12,t:18,boden:YK,hoehe:+(14.5+R(-.5,.8)).toFixed(1),eingang:4}];
  const rund=(id,x,z,r,boden,h,ecken)=>tuerme.push({ecken,id,name:'Turm',form:'rund',x:+x.toFixed(2),z:+z.toFixed(2),r,boden,hoehe:+(h+R(-.3,.5)).toFixed(1),dach:'zinnen'});
  [0,2,3,5].forEach((i,k)=>rund('it'+k,innen[i][0],innen[i][1],6,YK,14));rund('itn',innen[1][0],innen[1][1]-1,4.6,YK,13);rund('its',innen[4][0],innen[4][1]+1,4.6,YK,13);
  if(voll)[0,1,2,3,4,6,7,8,9,10].forEach((i,k)=>rund('at'+k,aussen[i][0],aussen[i][1],3.5,YZ,7.4,11));
  const bauten=[{id:'halle',name:'Halle',art:'palas',x:-23,z:-18.2,b:19,t:8,ry:0,boden:YK,traufe:7},{id:'kueche',name:'Küche',art:'kemenate',x:-27,z:18.2,b:12,t:7,ry:Math.PI,boden:YK,traufe:5.6},{id:'kapelle',name:'Kapelle',art:'kapelle',x:-11,z:18.6,b:9,t:6,ry:Math.PI,boden:YK,traufe:5.4},{id:'brunnen',name:'Brunnen',art:'brunnen',x:-20,z:-2,b:2.6,t:2.6,boden:YK}];
  if(voll)bauten.push({id:'stall',name:'Stall',art:'stall',x:-30,z:-39.5,b:16,t:5.5,ry:0,boden:YZ,traufe:3},{id:'schmiede',name:'Schmiede',art:'schmiede',x:-30,z:40,b:6.5,t:5,ry:Math.PI,boden:YZ,traufe:2.8});
  const hoefe=[{id:'kernhof',name:'Innenhof',ring:'kern',boden:YK,umriss:innen}];if(voll)hoefe.push({id:'zwinger',name:'Zwischenraum',ring:'aussen',boden:YZ,umriss:aussen});
  const fuehrung=voll?{name:['Zwischenraum','Innenhof'],den:['den Zwischenraum','den Innenhof'],nom:['Der Zwischenraum','Der Innenhof'],post:[[[17,11],[15,-12]],[[-6,-6],[-8,9]]],hinten:[[2,34],[-31,0]],mitte:[[16,2],[-18,0]],warte:[null,[[16,14],[16,-16]]],turm:{n:'Großes Torhaus',kurz:'Torhaus',im:'im großen Torhaus',der:'Das Torhaus',den:'das Torhaus'}}
    :{name:['Innenhof'],den:['den Innenhof'],nom:['Der Innenhof'],post:[[[-6,0],[-14,8]]],hinten:[[-32,-4]],mitte:[[-18,0]],warte:[null],turm:{n:'Großes Torhaus',kurz:'Torhaus',im:'im großen Torhaus',der:'Das Torhaus',den:'das Torhaus'}};
  return{GX,ringe,tore,sturm,rampen,tuerme,bauten,hoefe,fuehrung,wasser:YA-1.3,kasten:[-94,GX+13,-80,82],
    boden:wasserBoden(voll?[[aussen,YZ],[innen,YK]]:[[innen,YK]],{berme:2.5,breite:11.5}),
    /* Kreuzfeuer: die Türme beiderseits des inneren Torhauses schießen in den Zwischenraum */
    kniff:voll?{art:'kreuz',hof:0,takt:3.2,tuerme:[[innen[2][0]+1,T2z-14,12],[innen[3][0]+1,T2z+15,12]]}:null,
    treppen:voll?[['kern',1,.15],['kern',3,.15],['aussen',2,.1],['aussen',7,.1]]:[['kern',1,.15],['kern',3,.15]],
    farbe:null};};

/* Prüfung: Stehen Bauten und Türme auf ebenem Hof? (Fundamente reichen immer bis unter das Gelände.) */
function pruefen(P){const aus=[];const pruef=(name,x,z,b,t,ry,boden)=>{let lo=1e9,hi=-1e9;const c=Math.cos(ry||0),s=Math.sin(ry||0);for(let i=0;i<=4;i++)for(let k=0;k<=4;k++){const a=(i/4-.5)*b,q=(k/4-.5)*t,h=P.hoehe(x+c*a+s*q,z-s*a+c*q);lo=Math.min(lo,h);hi=Math.max(hi,h);}aus.push({name,unter:+Math.max(0,boden-lo).toFixed(2),ueber:+Math.max(0,hi-boden).toFixed(2)});};
  for(const g of P.bauten)pruef(g.name,g.x,g.z,g.b,g.t,g.ry,g.boden);for(const t of P.tuerme)pruef(t.name,t.x,t.z,t.b||t.r*2,t.t||t.r*2,0,t.boden);
  for(const t of P.tore)aus.push({name:t.name,unter:+Math.max(0,t.boden-P.hoehe(t.x,t.z)).toFixed(2),ueber:+Math.max(0,P.hoehe(t.x,t.z)-t.boden).toFixed(2)});
  return aus;}

/* ================= AUSSEHEN ================= */
/* Steinfarben je Bauweise; schicht = Muster der Wandflächen im Stadtmaterial (2.375 Stampflehm, 2.4375 Backstein), band = dunkle Steinlagen */
const FARBEN={donjon:{stein:[.98,.95,.86],hell:[1.12,1.07,.95],quader:[1.14,1.09,.96],putz:'#d8cdb2',schicht:2.25},
  castello:{stein:[.76,.69,.57],hell:[.88,.81,.68],quader:[.86,.55,.40],band:[.62,.52,.41],putz:'#cbbd9e',schicht:2.25,dach:.42,schiefer:[1.0,.66,.50]},ring:{stein:[.95,.95,.91],hell:[1.05,1.03,.95],quader:[1.05,1.02,.94],band:[.66,.64,.60],schicht:2.25}};
let TEX=null;
function texturen(){if(TEX)return TEX;const mach=(fn,N=256)=>{const D=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=fn(x/N,y/N);for(let k=0;k<4;k++)D[(y*N+x)*4+k]=klemm(c[k]*255,0,255);}const T=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.anisotropy=8;T.needsUpdate=true;return T;};
  const H=THREE.MathUtils,pv=(u,v,p,q,s)=>{const X=Math.floor(u*p),Y=Math.floor(v*q);let f=u*p-X,g=v*q-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const m=(a,b)=>ht(((a%p)+p)%p,((b%q)+q)%q,s);return lerp(lerp(m(X,Y),m(X+1,Y),f),lerp(m(X,Y+1),m(X+1,Y+1),f),g);},pf=(u,v,p,q,s,o=4)=>{let r=0,a=.5,k=0;for(let i=0;i<o;i++){r+=a*pv(u,v,p<<i,q<<i,s+i);k+=a;a*=.5;}return r/k;};
  TEX={
    fels:mach((u,v)=>{const w=pf(u,v,4,4,5),n=pf(u,v,16,16,9),bank=pf(u,v+w*.22,2,11,13,3),k=pf(u+w*.12,v*1,9,3,21,3),riss=Math.max(0,1-Math.abs(k-.5)*22),fuge=Math.max(0,1-Math.abs(((v+w*.16)*6)%1-.5)*9)*pf(u,v,5,5,31,2),
      h=bank*.55+n*.3+w*.35-riss*.09-fuge*.2,q=.36+(bank-.5)*.3+(n-.5)*.3+(w-.5)*.18-riss*.035-fuge*.08,fl=pf(u,v,6,6,41),mo=Math.max(0,fl-.58)*2.2;const koern=(pv(u,v,128,128,43)-.5)*.05;return[lerp(q*1.05,.27,mo)+koern,lerp(q*.98,.30,mo)+koern,lerp(q*.86,.16,mo)+koern,h+koern];},512),
    gras:mach((u,v)=>{const a=pf(u,v,5,5,51),b=pf(u,v,40,40,55,3),h=pf(u,v,64,64,57,2),h2=pf(u,v,96,96,59,2),d=Math.max(0,a-.55)*2.2,q=.72+(b-.5)*.7+(Math.max(h,h2)-.6)*.8;return[lerp(.27,.45,d)*q,lerp(.34,.39,d)*q,lerp(.14,.19,d)*q,b*.5+h*.5];}),
    erde:mach((u,v)=>{const a=pf(u,v,6,6,61),b=pf(u,v,48,48,63,3),s=pf(u,v,22,22,67,2),st=Math.max(0,s-.64)*5,q=.43+(a-.5)*.2+(b-.5)*.22;return[q*1.02+st*.08,q*.89+st*.09,q*.70+st*.09,a*.25+b*.25+st*.5];})};
  {const q=TEX.fels.image.data,N=512,D=new Uint8Array(N*N*4),H=(x,y)=>q[(((y+N)%N)*N+(x+N)%N)*4+3]/255;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H(x+2,y)-H(x-2,y))*5,dy=(H(x,y+2)-H(x,y-2))*5,l=Math.hypot(dx,dy,1),o=(y*N+x)*4;D[o]=127.5-dx/l*127;D[o+1]=127.5-dy/l*127;D[o+2]=127.5+127/l;D[o+3]=255;}
    const T=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.anisotropy=8;T.needsUpdate=true;TEX.felsN=T;}
  return TEX;}
function gelaendeMat(){const T=texturen();HAUS.werk.mat;const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});m.onBeforeCompile=s=>{s.uniforms.tF={value:T.fels};s.uniforms.tN={value:T.felsN};s.uniforms.tG={value:T.gras};s.uniforms.tE={value:T.erde};s.uniforms.tH={value:HAUS.stapel[0]};
    s.vertexShader='attribute vec3 aM;varying vec3 vM;varying vec3 vWp;varying vec3 vWn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;vM=vec3(0.,0.,-1.);
      #else
      vM=aM;
      #endif
      vWp=wp.xyz;vWn=normalize(wn);`);
    s.fragmentShader='precision highp sampler2DArray;uniform mat3 normalMatrix;uniform sampler2DArray tH;uniform sampler2D tF;uniform sampler2D tN;uniform sampler2D tG;uniform sampler2D tE;varying vec3 vM;varying vec3 vWp;varying vec3 vWn;vec3 gNorm;float hz(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader
      .replace('#include <map_fragment>',`{vec3 n=normalize(vWn),fg=normalize(cross(dFdx(vWp),dFdy(vWp)));if(dot(fg,n)<0.)fg=-fg;   // Projektion nach der wirklichen Fläche: sonst schmieren Steilwände in Schlieren
        vec3 w=pow(abs(normalize(mix(n,fg,.7))),vec3(4.));w/=w.x+w.y+w.z;
        vec4 f=texture2D(tF,vWp.zy/9.)*w.x+texture2D(tF,vWp.xz/9.)*w.y+texture2D(tF,vWp.xy/9.)*w.z;
        vec4 f2=texture2D(tF,vWp.zy/37.+.3)*w.x+texture2D(tF,vWp.xz/37.+.3)*w.y+texture2D(tF,vWp.xy/37.+.3)*w.z;
        f.rgb*=.76+.6*f2.a;
        float nah=1.-smoothstep(25.,70.,length(vViewPosition));if(nah>.01){vec4 f3=texture2D(tE,vWp.zy/2.3)*w.x+texture2D(tE,vWp.xz/2.3)*w.y+texture2D(tE,vWp.xy/2.3)*w.z;f.rgb*=mix(1.,.35+1.55*f3.g,nah*.75);f.a=mix(f.a,f.a*.75+f3.a*.25,nah);}
        vec4 g=texture2D(tG,vWp.xz/4.5),g2=texture2D(tG,vWp.xz/23.+.4);g.rgb*=.6+1.6*g2.g;
        vec4 e=texture2D(tE,vWp.xz/4.6);e.rgb=mix(e.rgb,texture2D(tE,vWp.xz/1.3+.5).rgb,.35);
        float n1=nz(vWp.xz*.13),n2=nz(vWp.xz*.55+9.),steil=1.-n.y;
        float fw=smoothstep(.20,.34,steil+(n1-.5)*.22+(n2-.5)*.14);if(vM.z<-.5)fw=max(fw,.93);
        /* Tal: Felder und Wiesen */
        float tal=1.-smoothstep(3.,9.,vWp.y);vec2 fz=floor((vWp.xz+vec2(nz(vWp.xz*.02),nz(vWp.xz*.02+5.))*30.)/vec2(46.,31.));float ff=hz(fz);
        g.rgb=mix(g.rgb,g.rgb*(ff<.25?vec3(1.55,1.3,.85):ff<.45?vec3(1.2,1.0,.8):ff<.7?vec3(.86,.96,.9):vec3(1.04,1.03,.95)),tal);
        /* Fels: Bankfugen und feines Korn auch im Schatten und aus Spielhöhe (30.12.) */
        if(fw>.01){vec4 f4=texture2D(tF,vWp.zy/3.7+.21)*w.x+texture2D(tF,vWp.xz/3.7+.21)*w.y+texture2D(tF,vWp.xy/3.7+.21)*w.z;float mitte=1.-smoothstep(90.,200.,length(vViewPosition));
          float bank=nz(vec2(vWp.y*.85+nz(vWp.xz*.11)*2.6,(vWp.x+vWp.z)*.06));f.rgb*=mix(1.,.62+.95*f4.a,mitte)*(.82+.36*bank);}
        vec4 c=mix(g,f,fw);float hk=max(vM.x,vM.y);float ek=smoothstep(.25,.75,hk+(n2-.5)*.7)*(1.-fw*.6);
        c=mix(c,e,ek);
        if(vM.z>.01){vec3 pf=texture(tH,vec3(vWp.xz/3.2,4.)).rgb;c=mix(c,vec4(pf*1.05,dot(pf,vec3(.9))),smoothstep(.3,.7,vM.z+(n2-.5)*.6)*(1.-fw));}
        c.rgb*=.82+.36*nz(vWp.xz*.031+3.);
        diffuseColor.rgb=pow(c.rgb,vec3(2.2))*1.12;
        {vec2 a=texture2D(tN,vWp.zy/9.).xy*2.-1.,b=texture2D(tN,vWp.xz/9.).xy*2.-1.,d=texture2D(tN,vWp.xy/9.).xy*2.-1.;
         vec2 a2=texture2D(tN,vWp.zy/2.7+.6).xy*2.-1.,b2=texture2D(tN,vWp.xz/2.7+.6).xy*2.-1.,d2=texture2D(tN,vWp.xy/2.7+.6).xy*2.-1.;
         a+=a2*.45;b+=b2*.45;d+=d2*.45;gNorm=normalize(n+(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(d.x,d.y,0.)*w.z)*mix(.15,.62,fw));}}`)
      .replace('#include <normal_fragment_maps>',`normal=normalize(normalMatrix*gNorm);`);};
  m.customProgramCacheKey=()=>'burggel7';return m;}

function gelaende(P,G){
  const achse=(a,b,c,d,fein,grob)=>{const X=[a];while(X[X.length-1]<d-.01){const x=X[X.length-1],s=x<b?Math.min(grob,Math.max(fein,(b-x)*.14)):x<c?fein:Math.min(grob,Math.max(fein,(x-c)*.14));X.push(Math.min(d,x+s));}return X;};
  const kl=P.kasten,X=kl?achse(kl[0],kl[0],kl[1],kl[1],1.1,1.1):achse(-900,-68,P.graben.x+16,900,1.0,32),Z=kl?achse(kl[2],kl[2],kl[3],kl[3],1.1,1.1):achse(-900,-38,44,900,1.0,32),nx=X.length,nz=Z.length,p=new Float32Array(nx*nz*3),a=new Float32Array(nx*nz*3),I=[];
  const hof=P.hoefe,bt=P.wege[0].punkte,rp=P.rampen;
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const n=k*nx+i,rand=i===0||k===0||i===nx-1||k===nz-1,x=X[i]+(rand?0:(ht(i,k,3)-.5)*.55*(i&&X[i]-X[i-1]<2?1:2)),z=Z[k]+(rand?0:(ht(i,k,4)-.5)*.55);p[n*3]=x;p[n*3+1]=P.hoehe(x,z);p[n*3+2]=z;
    let weg=0,h=0,pf=0;
    if(x>P.graben.x+5&&x<200&&z>-30&&z<115)for(let q=1;q<bt.length;q++){const d=strecke(x,z,[bt[q-1][0],bt[q-1][2]],[bt[q][0],bt[q][2]])[0];weg=Math.max(weg,klemm((2.6-d)/1.2,0,1));}
    if(x>-62&&x<55&&Math.abs(z)<34)for(const H of hof){const d=abstand(x,z,H.umriss);if(d<1){const v=fb(x*.14,z*.14,91);if(H.id==='kernhof')pf=Math.max(pf,klemm((v-.25)*4,0,1));else h=Math.max(h,klemm((v-.33)*3.2,0,1)*(H.id==='zwinger'?.7:1));}}
    for(const r of rp){const d=strecke(x,z,r.von,r.nach)[0],k=klemm((r.breite/2+.4-d),0,1);if(r.mauer)pf=Math.max(pf,k);else if(!r.damm)weg=Math.max(weg,k);}
    if(kl&&x>P.graben.x+6)weg=Math.max(weg,klemm(1.05-Math.abs(z-bt[bt.length-1][2])*.012,0,1)*klemm((x-P.graben.x-5.5)/2,0,1));
    a[n*3]=weg;a[n*3+1]=h;a[n*3+2]=pf;
    if(i<nx-1&&k<nz-1)I.push(n,n+nx,n+1,n+1,n+nx,n+nx+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aM',new THREE.BufferAttribute(a,3));g.setIndex(I);g.computeVertexNormals();
  /* Schlacht: nur Fels, Graben und Höfe tragen das Burgmaterial, der Rest den Boden des Schlachtfelds. So gibt es keinen eckigen Rand. */
  let mt=gelaendeMat();if(P.matFeld){const A=[],F=[];for(let i=0;i<I.length;i+=3){const x=(p[I[i]*3]+p[I[i+1]*3]+p[I[i+2]*3])/3,z=(p[I[i]*3+2]+p[I[i+1]*3+2]+p[I[i+2]*3+2])/3,rn=fb(x*.16,z*.16,77)*9;
      (P.aussen?Math.min(p[I[i]*3+1],p[I[i+1]*3+1],p[I[i+2]*3+1])<P.YA-.35||abstand(x,z,P.aussen)<2.4+rn*.15:Math.min(x-X[0],z-Z[0],Z[nz-1]-z)>3+rn&&(x<P.graben.x+5.5+rn*.45||x<P.graben.x+12&&(p[I[i]*3+1]+p[I[i+1]*3+1]+p[I[i+2]*3+1])/3<P.YA-2.5))?A.push(I[i],I[i+1],I[i+2]):F.push(I[i],I[i+1],I[i+2]);}
    /* eigene Netze: das Feldmaterial wirft keinen Schatten auf sich selbst (sonst schwarze Flecken auf ebenem Boden). Beide gelten in der Sonnenkarte als Boden, auch bei der
       Höhenburg (30.12.): sonst war der Graben dort, wo das Schlachtfeld ein Loch hat, in schwarzen Zacken gezeichnet */
    g.setIndex(A);const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(F);const q=new THREE.Mesh(h,P.matFeld);q.receiveShadow=true;q.userData.ohneBacken=true;q.userData.sonne='boden';G.add(q);}
  const m=new THREE.Mesh(g,mt);m.receiveShadow=m.castShadow=true;if(P.art||P.matFeld){m.userData.ohneBacken=true;m.userData.sonne='boden';/* Sonnenkarte: als Boden, im Loch des Schlachtfelds wäre er sonst schwarz */}G.add(m);return m;}

/* ---- Felsblöcke und Geröll an den Hängen ---- */
function felsen(P,G){if(P.wasser!=null)return;const geo=new THREE.IcosahedronGeometry(1,1),q=geo.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=.8+.4*ht(Math.round(x*9),Math.round(y*9)+31*Math.round(z*9),7);q.setXYZ(i,x*k,y*k*.8,z*k);}geo.computeVertexNormals();{const nn=geo.attributes.normal,v=new THREE.Vector3(),a=new THREE.Vector3();for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).normalize();a.fromBufferAttribute(nn,i).addScaledVector(v,1.4).normalize();nn.setXYZ(i,a.x,a.y,a.z);}}
  const R=zufall(P.saat+400),L=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();let v=0;
  while(L.length<(P.kasten?200:520)&&v++<9000){const nah=v%4!==0,x=nah?R(-72,P.graben.x+12):R(-110,P.graben.x+90),z=nah?R(-48,50):R(-90,95),h=P.hoehe(x,z),gx=P.hoehe(x+1,z)-h,gz=P.hoehe(x,z+1)-h,st=Math.hypot(gx,gz);
    if(st<.55||h<3||P.kasten&&(x<P.kasten[0]+4||x>P.graben.x+6||z<P.kasten[2]+4||z>P.kasten[3]-4||P.rampen.some(q=>strecke(x,z,q.von,q.nach)[0]<q.breite/2+2)))continue;if(P.hoefe.some(H=>abstand(x,z,H.umriss)<1.6))continue;if(P.wege[0].punkte.some((a,i,A)=>i&&strecke(x,z,[A[i-1][0],A[i-1][2]],[a[0],a[2]])[0]<4))continue;if(Math.abs(z-P.bruecke.von[2])<3.5&&Math.abs(x-P.graben.x)<9)continue;
    const s=R(.35,1)*R(.6,2.4);E.set(R(-.4,.4),R(0,6.3),R(-.4,.4));M.compose(new THREE.Vector3(x,h-s*.42,z),Q.setFromEuler(E),new THREE.Vector3(s,s*R(.7,1.5),s*R(.7,1.3)));L.push(M.clone());}
  const m=new THREE.InstancedMesh(geo,gelaendeMat(),L.length);L.forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;G.add(m);}

/* ---- Wasser: eine dunkle, leicht gekräuselte Fläche auf Grabenhöhe (nur Flachland-Burgen) ---- */
function wasser(P,G){if(P.wasser==null)return;const N=128,D=new Uint8Array(N*N*4),H=(x,y)=>fb(((x+N)%N)/N*8,((y+N)%N)/N*8,401,3);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H(x+1,y)-H(x-1,y))*5,dy=(H(x,y+1)-H(x,y-1))*5,l=Math.hypot(dx,dy,1),o=(y*N+x)*4;D[o]=127.5-dx/l*127;D[o+1]=127.5-dy/l*127;D[o+2]=127.5+127/l;D[o+3]=255;}
  const T=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.magFilter=THREE.LinearFilter;T.generateMipmaps=true;T.needsUpdate=true;
  const K=P.kasten,x0=K[0]+2,x1=P.graben.x+9,z0=K[2]+2,z1=K[3]-2,geo=new THREE.PlaneGeometry(x1-x0,z1-z0);geo.rotateX(-Math.PI/2);const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(x1-x0)/11,u.getY(i)*(z1-z0)/11);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:new THREE.Color('#4a5e54').convertSRGBToLinear(),roughness:.12,metalness:.18,normalMap:T,normalScale:new THREE.Vector2(.35,.35)}));m.position.set((x0+x1)/2,P.wasser,(z0+z1)/2);m.receiveShadow=true;m.userData.ohneBacken=true;m.userData.sonne='boden';G.add(m);return m;}

/* ---- Bäume und Büsche ---- */
let LAUB=null;
function laubbild(){if(LAUB)return LAUB;const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),R=zufall(5);
  for(let i=0;i<520;i++){const a=R(0,6.283),r=Math.sqrt(R())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,l=R(55,150)*(1-(y-128)/420);g.fillStyle=`rgb(${l*.72|0},${l|0},${l*.42|0})`;g.beginPath();g.ellipse(x,y,R(8,15),R(4,8),R(0,3.14),0,6.3);g.fill();}
  g.fillStyle='#5a4a38';g.fillRect(256,0,256,256);for(let i=0;i<500;i++){const l=R(40,120);g.fillStyle=`rgb(${l|0},${l*.86|0},${l*.66|0})`;g.fillRect(R(256,505),R(0,240),R(2,7),R(10,50));}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return LAUB=t;}
function baumGeo(art,s){const R=zufall(s),p=[],n=[],u=[],c=[];const tri=(a,na,ua,k)=>{p.push(...a);n.push(...na);u.push(...ua);c.push(k,k,k);};
  const quad=(P4,N4,U4,K4)=>{for(const i of[0,1,2,0,2,3])tri(P4[i],N4[i],U4[i],K4[i]);};
  /* Stamm, Höhe 1 */
  for(let i=0;i<5;i++){const a=i/5*6.283,b=(i+1)/5*6.283,v=(w,r,y)=>[Math.cos(w)*r,y,-Math.sin(w)*r],nn=w=>[Math.cos(w),0,-Math.sin(w)];quad([v(a,.028,-.06),v(b,.028,-.06),v(b,.012,.62),v(a,.012,.62)],[nn(a),nn(b),nn(b),nn(a)],[[.52+i*.09,0],[.6+i*.09,0],[.6+i*.09,1],[.52+i*.09,1]],[.8,.8,.9,.9]);}
  const N=art===2?46:art===3?26:58;
  for(let i=0;i<N;i++){let x,y,z,g;
    if(art===2){const t=i/N;y=.16+t*.8;const r=(1-t)*.27+.025,a=i*2.399;x=Math.cos(a)*r*R(.5,1);z=Math.sin(a)*r*R(.5,1);g=.10+(1-t)*.12;}
    else{const a=R(0,6.283),h=R(-1,1),r=Math.sqrt(1-h*h)*Math.cbrt(R(.35,1));x=Math.cos(a)*r*(art?.30:.37);z=Math.sin(a)*r*(art?.30:.37);y=(art===3?.42:.64)+h*(art===1?.34:art===3?.38:.29);g=R(.13,.2)*(art===3?1.35:1);}
    const nx=x,ny=(y-(art===3?.3:.55))*.9+.12,nz=z,l=Math.hypot(nx,ny,nz)||1,N1=[nx/l,ny/l,nz/l],w=R(0,6.283),kipp=R(-.6,.6),ax=[Math.cos(w)*g,Math.sin(kipp)*g*.6,Math.sin(w)*g],bx=[-Math.sin(w)*Math.sin(kipp)*g,Math.cos(kipp)*g,Math.cos(w)*Math.sin(kipp)*g],
      P4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+ax[0]*a+bx[0]*b,y+ax[1]*a+bx[1]*b,z+ax[2]*a+bx[2]*b]),k=klemm(.55+(y-.3)*.75+R(-.1,.1),.45,1.15)*(art===2?.72:1);
    quad(P4,[N1,N1,N1,N1],[[0,0],[.5,0],[.5,1],[0,1]],[k,k,k,k]);}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q;}
function wald(P,G){const R=zufall(P.saat+90),L=[[],[],[],[]],bt=P.wege[0].punkte;
  const frei=(x,z)=>{if(P.hoefe.some(H=>abstand(x,z,H.umriss)<3))return false;if(bt.some((a,i)=>i&&strecke(x,z,[bt[i-1][0],bt[i-1][2]],[a[0],a[2]])[0]<3.6))return false;if(Math.abs(x-P.graben.x)<9&&Math.abs(z)<32)return false;return true;};
  const vorn=(x,z)=>P.sturm.some(q=>Math.hypot(x-q.x-q.n[0]*4,z-q.z-q.n[1]*4)<7.5)||P.tore.some(t=>Math.hypot(x-t.x-t.n[0]*5,z-t.z-t.n[1]*5)<6)||P.rampen.some(q=>q.damm&&strecke(x,z,q.von,q.nach)[0]<q.breite/2+2);const KA=P.kasten,N1=KA?260:2700,N2=KA?120:320;let n=0,v=0;while(n<N1&&v++<60000){const nah=KA||R()<.68,x=nah?R(-130,P.graben.x+130):R(-260,300),z=nah?R(-110,125):R(-220,230);
    const feld=x>P.graben.x+8&&x<P.graben.x+55&&Math.abs(z)<19;const h=P.hoehe(x,z);
    if(P.wasser!=null&&(h<P.wasser+.5||abstand(x,z,P.aussen)<24))continue;const dichte=fb(x*.028,z*.028,P.saat+17);if(dichte<(h<6?.56:.40))continue;if(feld||!frei(x,z)||KA&&(vorn(x,z)||x>P.graben.x-8||x<KA[0]+3||z<KA[2]+3||z>KA[3]-3||R()<.75*klemm(1-(Math.min(x-KA[0],z-KA[2],KA[3]-z)-3)/14,0,1)))continue;
    const st=Math.hypot(P.hoehe(x+1,z)-h,P.hoehe(x,z+1)-h);if(st>1.5)continue;
    let H=R(6,12);let art=fb(x*.015,z*.015,P.saat+29)>.56?2:R()<.4?1:0;
    const d=Math.max(Math.abs(x+8)-55,Math.abs(z)-30,0);if(d<34&&x<P.graben.x+10)H=Math.min(H,Math.max(2,34+d*.3-h));
    if(x>P.graben.x-16&&x<Math.max(125,P.graben.x+62)&&z>-30&&z<48){H=Math.min(H,Math.max(1.4,35-h));if(H<4)art=3;}
    if(st>.95||d<8&&x<P.graben.x+8){art=3;H=R(1.5,3.6);}
    L[art].push([x,h,z,H,R(0,6.3),R(.8,1.25),R()]);n++;}
  /* Büsche am Fels und am Weg */
  v=0;let b=0;while(b<N2&&v++<5000){const x=R(-75,P.graben.x+45),z=R(-48,52);if(!frei(x,z)||KA&&(vorn(x,z)||x>P.graben.x-6||x<KA[0]+3||P.rampen.some(q=>strecke(x,z,q.von,q.nach)[0]<q.breite/2+2)))continue;const h=P.hoehe(x,z);if(h<4)continue;L[3].push([x,h-.15,z,R(.6,2),R(0,6.3),R(.9,1.6),R()]);b++;}
  const t=laubbild(),mat=new THREE.MeshStandardMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:1,metalness:0,vertexColors:true});
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');};mat.customProgramCacheKey=()=>'burglaub';
  const tief=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.45,side:THREE.DoubleSide});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Vector3(0,1,0),C=new THREE.Color();
  L.forEach((A,art)=>{if(!A.length)return;const m=new THREE.InstancedMesh(baumGeo(art,art*13+3),mat,A.length);A.forEach(([x,y,z,H,w,br,f],i)=>{M.compose(new THREE.Vector3(x,y,z),Q.setFromAxisAngle(E,w),new THREE.Vector3(H*br,H,H*br));m.setMatrixAt(i,M);C.setRGB(.62+f*.34,.66+f*.2,.62+(1-f)*.2);if(art===2)C.multiplyScalar(.8);m.setColorAt(i,C);});m.castShadow=m.receiveShadow=true;m.customDepthMaterial=tief;m.frustumCulled=false;G.add(m);});}

