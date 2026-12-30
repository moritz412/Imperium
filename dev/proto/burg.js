/* Deutsche Höhenburg des Hochmittelalters in echten Maßen (Meter). Probe, noch nicht im Spiel.
   BURG.plan() liefert nur Daten (auch ohne Three.js nutzbar), BURG.bauen() macht daraus das Aussehen (nutzt HAUS.werk).
   Achsen: x nach Osten (Angriffsseite), z nach Süden, y Höhe über dem Talboden. Format: dev/docs/bauplan_format.md */
const BURG=(()=>{
/* ---- Zufall und Rauschen (eigen, damit der Plan ohne HAUS läuft) ---- */
const ht=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,69069)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const vn=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y);let f=x-X,g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=ht(X,Y,s),b=ht(X+1,Y,s),c=ht(X,Y+1,s),d=ht(X+1,Y+1,s);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g;};
const fb=(x,y,s,o=3)=>{let r=0,a=.5,k=0;for(let i=0;i<o;i++){r+=a*vn(x,y,s+i*17);k+=a;a*=.5;x*=2.03;y*=2.03;}return r/k;};
const zufall=s=>{let v=(s*7919+13)%2147483647||1;return(a=0,b=1)=>{v=(v*48271)%2147483647;return a+(b-a)*(v/2147483647);};};
const lerp=(a,b,t)=>a+(b-a)*t,klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Abstand zu einer Strecke: [Abstand, Anteil t] */
const strecke=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=klemm(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t];};
const drin=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
/* mit Vorzeichen: außen positiv, innen negativ */
const abstand=(x,z,P)=>{let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++)d=Math.min(d,strecke(x,z,P[j],P[i])[0]);return drin(x,z,P)?-d:d;};
let LETZT=null;

/* ================= PLAN ================= */
/* o.schlacht: Fassung für die Echtzeitschlacht. Die Burg liegt auf einem Bergsporn, die Hochfläche davor wird zum Feld hin breit, der Halsgraben ist an der Sturmstelle zugeschüttet,
   Brücke und Durchfahrten sind breiter. o.feld(x,z) = Höhe des Schlachtfelds in Burgmetern. Zusätzlich: P.sturm (Stellen für Leitern mit Holztreppe innen). */
/* Feldseite der Hochfläche (30.12.): Der Abbruch geht ab der Burg in eine runde Böschung über. Vorher stand er als Sägezahnkante im 4-m-Netz des Schlachtfelds. Die Hochfläche selbst bleibt gleich. */
function boeschung(x,z,h,GX,sporn,y){if(x<=GX+3)return h;const d=Math.abs(z)-sporn(x);if(d<=0)return h;let w=klemm((x-GX-3)/10,0,1);w=w*w*(3-2*w);
  const q=y-.55*d*d/(d+11)+(fb(x*.06,z*.06,977)-.5)*2.2*klemm(d/8,0,1);return lerp(h,Math.max(h,Math.min(y,q)),w);}
function plan(o={}){
  if(o.art&&ART[o.art])return planArt(o);
  const SL=!!o.schlacht;
  const saat=o.saat==null?1:o.saat,stufe=o.stufe===1?1:2,R=zufall(saat),j=(p,a=1.2)=>p.map(q=>[+(q[0]+R(-a,a)).toFixed(2),+(q[1]+R(-a,a)).toFixed(2)]);
  const YK=46,YV=40,YZ=38,YA=stufe===2?38:45.5,GX=stufe===2?59:7;
  const kern=j([[-56,-8],[-50,-20],[-36,-23],[-18,-21],[-6,-15],[-4,4],[-10,18],[-28,22],[-46,18],[-55,8]]);
  /* Vorburg und Zwinger schließen an die Kernmauer an */
  const vor=[kern[4],...j([[8,-22],[26,-20],[38,-12],[40,6],[32,18],[12,21]]),[lerp(kern[6][0],kern[5][0],.1),lerp(kern[6][1],kern[5][1],.1)+1.2]];
  const zw=[[lerp(kern[7][0],kern[8][0],.25),lerp(kern[7][1],kern[8][1],.25)],...j([[-30,28],[-8,29.5],[16,30],[38,26],[49,13],[50,-8],[43,-18]],.8),[vor[2][0]+1,vor[2][1]]];
  const P={version:1,einheit:'m',saat,stufe,talboden:0,
    mass:{breite:stufe===2?108:52,tiefe:stufe===2?54:45,mensch:1.75},ringe:[],tore:[],tuerme:[],bauten:[],hoefe:[],wege:[],laufwege:[],orte:[],treppen:[]};
  P.fels=stufe===2?[{umriss:kern,y:YK},{umriss:vor,y:YV},{umriss:[...zw,[10,-19],[-10,-13],[-30,0]],y:YZ}]:[{umriss:kern,y:YK}];
  P.graben={x:GX,halbbreite:3.5,sohle:(stufe===2?YZ:YK)-9,breite:12.5};

  /* ---- Ringe: offene Mauerzüge, jede Kante mit eigener Höhe und Dicke ---- */
  const ring=(id,name,boden,pts,kanten)=>{const M=kanten.map((k,i)=>{const h=+(k[0]+R(-.5,.7)).toFixed(2);return{id:id+'_'+i,von:pts[k[3]==null?i:k[3]],nach:pts[((k[3]==null?i:k[3])+1)%pts.length],hoehe:h,oben:+(boden+h).toFixed(2),dicke:k[1],art:k[2],gang:k[4]||'offen'};});P.ringe.push({id,name,boden,umriss:pts,mauern:M});return M;};
  const K=[[8.5,1.9,'mauer',null],[8,1.9,'mauer',null,'gedeckt'],[8.5,1.9,'mauer',null],[9,2.2,'mauer',null],
    [12,3.2,'schild',null],[12.5,3.2,'schild',null],[8,2,'mauer',null],[7,1.8,'mauer',null,'gedeckt'],[7.5,1.8,'mauer',null],[9,2,'mauer',null]];
  if(stufe===1){K[3]=[11,2.8,'schild',null];if(SL)K[5]=[7.6,2,'mauer',null];}
  ring('kern','Kernburg',YK,kern,K);
  if(stufe===2){
    ring('vorburg','Vorburg',YV,vor,[[6,1.6,'mauer',0],[6.5,1.6,'mauer',1,'gedeckt'],[6,1.6,'mauer',2],[7.5,2,'schild',3],[7,1.8,'mauer',4],[5.5,1.5,'mauer',5],[5.5,1.5,'mauer',6]]);
    ring('zwinger','Zwinger',YZ,zw,[[4,1.2,'zwinger',0],[4,1.2,'zwinger',1],[3.8,1.2,'zwinger',2],[4.2,1.3,'zwinger',3],[4.6,1.5,'zwinger',4],[5,1.8,'zwinger',5],[4.6,1.5,'zwinger',6],[4.2,1.3,'zwinger',7]]);
  }
  /* ---- Tore: auf einer Mauerkante, n zeigt nach außen ---- */
  const tor=(id,name,rid,kante,f,d)=>{const rg=P.ringe.find(r=>r.id===rid),m=rg.mauern[kante],x=lerp(m.von[0],m.nach[0],f),z=lerp(m.von[1],m.nach[1],f),L=Math.hypot(m.nach[0]-m.von[0],m.nach[1]-m.von[1]);let nx=(m.nach[1]-m.von[1])/L,nz=-(m.nach[0]-m.von[0])/L;if(drin(x+nx*2,z+nz*2,rg.umriss)){nx=-nx;nz=-nz;}
    const t={id,name,ring:rid,mauer:m.id,x:+x.toFixed(2),z:+z.toFixed(2),n:[+nx.toFixed(3),+nz.toFixed(3)],ry:+Math.atan2(nx,nz).toFixed(4),...d};P.tore.push(t);return t;};
  P.rampen=[];P.sturm=[];const DB=SL?3.8:3;
  let T1,T2,T3;
  if(stufe===2){
    const u=vor[4],v=vor[5];
    T1=tor('tor1','Äußeres Tor','zwinger',5,clampF(zw[5],zw[6],-3),{b:8,t:6,boden:YZ,breite:DB,durch:3.6,hoch:9.5,zugbruecke:true});
    T2=tor('tor2','Inneres Tor','vorburg',4,.5,{b:9,t:7.5,boden:39.2,breite:DB,durch:3.6,hoch:11.5});
    T3=tor('tor3','Burgtor','kern',4,.55,{b:7.5,t:6,boden:44,breite:SL?DB:2.8,durch:3.4,hoch:14.5});
    P.rampen.push({von:[T2.x+T2.n[0]*8,T2.z+T2.n[1]*8,YZ],nach:[T2.x-T2.n[0]*9,T2.z-T2.n[1]*9,YV],breite:SL?5.2:4.6});
    P.rampen.push({von:[15,T3.z,YV],nach:[-1.6,T3.z,44],breite:4.6,mauer:1},{von:[-1.6,T3.z,44],nach:[-9,T3.z,44],breite:4.6,mauer:1},{von:[-9,T3.z,44],nach:[-19,T3.z,YK],breite:4.6,mauer:1});
  }else{
    T3=tor('tor3','Burgtor','kern',4,SL?.42:.55,{b:8,t:6.5,boden:YK,breite:DB,durch:3.5,hoch:14,zugbruecke:true});
  }
  function clampF(a,b,z){return klemm((z-a[1])/(b[1]-a[1]),.2,.8);}
  const G=stufe===2?T1:T3;
  P.bruecke={von:[+(G.x+G.n[0]*G.t/2).toFixed(2),G.boden,G.z+G.n[1]*G.t/2],nach:[GX+6.8,YA,G.z+G.n[1]*G.t/2+(GX+6.8-G.x-G.n[0]*G.t/2)*G.n[1]/(G.n[0]||1)],breite:SL?4.4:3.2,zugbruecke:4.2};

  /* ---- Sturmstellen der Schlacht: Mauerstück, an dem Leitern stehen können; innen eine breite Holztreppe, außen (erster Ring) der zugeschüttete Graben ---- */
  if(SL)for(const[rid,kante,f,damm]of stufe===2?[['zwinger',5,.357,1],['vorburg',5,.72,0]]:[['kern',5,.5,1]]){const rg=P.ringe.find(q=>q.id===rid),m=rg.mauern[kante],x=lerp(m.von[0],m.nach[0],f),z=lerp(m.von[1],m.nach[1],f),L=Math.hypot(m.nach[0]-m.von[0],m.nach[1]-m.von[1]);let nx=(m.nach[1]-m.von[1])/L,nz=-(m.nach[0]-m.von[0])/L;if(drin(x+nx*2,z+nz*2,rg.umriss)){nx=-nx;nz=-nz;}
    const hb=m.dicke/2,q={ring:rid,mauer:m.id,x,z,n:[nx,nz],hb,oben:m.oben,boden:rg.boden,breite:6.8,lauf:(m.oben-rg.boden)*(rid==='zwinger'?.55:.8)};P.sturm.push(q);
    if(damm){const k=(GX+8.2-x)/nx;P.rampen.push({von:[x+nx*k,z+nz*k,YA],nach:[x+nx*(hb+.2),z+nz*(hb+.2),rg.boden],breite:8.6,damm:1});}}

  /* ---- Serpentinenweg: vom Tal auf den Sattel vor dem Graben ---- */
  const E=P.bruecke.nach,dx=GX-59,
    sp=[[182,100,.5],[120,96,6],[88,78,12],[84,66,15],[96,56,18],[146,48,24],[156,40,27],[148,31,29],[104,30,33],[86,20,36],[80,8,37.6],[E[0]+5-dx,E[2],38]];
  const pfad=sp.map((p,i)=>[+(p[0]+dx+(i<sp.length-1?R(-2,2):0)).toFixed(2),+(p[2]*YA/38).toFixed(2),+(i<sp.length-1?p[1]+R(-2,2):p[1]).toFixed(2)]);pfad.push([E[0],YA,E[2]]);if(SL)pfad.splice(0,pfad.length,[E[0]+34,YA,E[2]-2],[E[0]+14,YA,E[2]+.6],[E[0],YA,E[2]]);
  P.wege.push({id:'aufweg',name:'Serpentinenweg',breite:3.4,punkte:pfad});

  /* ---- Höhe des Geländes ---- */
  const nsaat=saat*31+7;
  /* Schlacht: halbe Breite der Hochfläche im Abstand t vor dem Graben */
  P.sporn=x=>17+Math.max(0,x-GX-6)*1.6;const feld=o.feld||(()=>YA),st01=(a,b,v)=>{v=klemm((v-a)/(b-a),0,1);return v*v*(3-2*v);};
  P.rohhoehe=(x,z)=>{let h=fb(x*.018,z*.018,nsaat)*5-1.2,fe=YA;if(SL){fe=feld(x,z);h=lerp(YA-27+h,fe,st01(95,240,Math.hypot(x+4,z)));if(x>GX+6&&Math.abs(z)<=P.sporn(x)-3)return lerp(YA,fe,st01(22,75,x-GX))+(fb(x*.09,z*.09,nsaat+13)-.5)*.5*klemm((x-GX-14)/10,0,1);}
    const fels=(d,y)=>{if(d<=0)return y;const e=Math.max(0,d+(fb(x*.11,z*.11,nsaat+3)-.5)*6*Math.min(1,d/2.5)-.9),K=7+fb(x*.05,z*.05,nsaat+5)*9;let q=y-(Math.min(e,K/2.5)*2.5+Math.max(0,e-K/2.5)*.64);if(e>0)q+=(fb(x*.23,z*.23,nsaat+9)-.5)*3.4*Math.min(1,e/3)+(fb(x*.7,z*.7,nsaat+11)-.5)*.9*Math.min(1,e);return Math.min(y,q);};
    for(const f of P.fels){const d=abstand(x,z,f.umriss);if(d<=0){h=Math.max(h,f.y);continue;}if(f.y-d*.6>h-6)h=Math.max(h,fels(d,f.y));}
    /* Bergrücken auf der Angriffsseite, läuft nach Osten weiter */
    if(SL){const t=x-(GX-8),d=t<0?Math.hypot(t,Math.max(0,Math.abs(z)-17)):Math.abs(z)-P.sporn(x);h=Math.max(h,fels(d*.9,lerp(YA,fe,st01(22,75,x-GX))));h=boeschung(x,z,h,GX,P.sporn,lerp(YA,fe,st01(22,75,x-GX)));}
    else{const xr=GX-8,cz=Math.sin((x-xr)*.031)*7,d=Math.hypot(Math.max(0,xr-x),Math.max(0,Math.abs(z-cz)-17+Math.max(0,x-120)*.03)),y=YA+klemm((x-GX-18)*.05,0,7)-klemm((x-190)*.22,0,45);h=Math.max(h,d<=0?y+(fb(x*.09,z*.09,nsaat+13)-.5)*.7*klemm((x-GX-14)/10,0,1):fels(d*.9,y));}
    /* Halsgraben quer durch den Rücken */
    {const m=GX+(fb(z*.09,3,nsaat+21)-.5)*3*klemm((Math.abs(z)-10)/10,0,1),q=Math.abs(x-m)-P.graben.halbbreite;const c=P.graben.sohle+Math.max(0,q)*3.3+(fb(x*.4,z*.4,nsaat+23)-.5)*1.1;if(c<h)h=c;}
    return h;};
  P.hoehe=(x,z)=>{let h=P.rohhoehe(x,z);
    let best=9,by=0;for(let i=1;i<pfad.length;i++){const a=pfad[i-1],b=pfad[i],[d,t]=strecke(x,z,[a[0],a[2]],[b[0],b[2]]);if(d<best){best=d;by=lerp(a[1],b[1],t);}}
    if(best<6&&x>GX+6.2){const k=best<2.2?1:1-(best-2.2)/3.8;h+=(by-h)*k*k*(3-2*k);}
    for(const r of P.rampen){if(r.damm&&!P.mitDamm)continue;const[d,t]=strecke(x,z,r.von,r.nach),w=r.breite/2,rd=r.damm?4.5:.9;if(d<w+rd&&t>0&&t<1){let k=d<w?1:1-(d-w)/rd;if(r.damm){k=k*k*(3-2*k);if(h>lerp(r.von[2],r.nach[2],t))continue;}h+=(lerp(r.von[2],r.nach[2],t)-h)*k;}}
    return h;};

  /* ---- Türme ---- */
  const turm=(id,name,x,z,d)=>P.tuerme.push({id,name,x:+x.toFixed(2),z:+z.toFixed(2),...d});
  turm('bergfried','Bergfried',stufe===2?-16:SL?-27:-17,stufe===1&&SL?8:7,{form:'eck',b:10,t:10,boden:YK,hoehe:+(27+R(-1.5,2)).toFixed(1),eingang:10});
  turm('kt_sw','Südwestturm',kern[8][0],kern[8][1],{form:'eck',b:7,t:7,boden:YK,hoehe:+(11.5+R(-.8,1)).toFixed(1),dach:'walm'});
  turm('kt_nw','Nordwestturm',kern[1][0]+.5,kern[1][1]+.5,{form:'rund',r:+(3.6+R(-.2,.4)).toFixed(2),boden:YK,hoehe:+(12+R(-1,1.5)).toFixed(1),dach:'kegel'});
  if(stufe===2){
    turm('vt_no','Nordostturm der Vorburg',vor[3][0],vor[3][1],{form:'rund',r:4,boden:YV,hoehe:+(10+R(-.8,1)).toFixed(1),dach:'kegel'});
    turm('zt_so','Flankenturm Süd',zw[5][0],zw[5][1],{form:'rund',r:3.3,boden:YZ,hoehe:+(6+R(-.4,.8)).toFixed(1),dach:'zinnen'});
    turm('zt_no','Flankenturm Nord',zw[7][0],zw[7][1],{form:'rund',r:3.1,boden:YZ,hoehe:+(5.5+R(-.4,.8)).toFixed(1),dach:'zinnen'});
  }
  /* Fels auch unter den vorspringenden Türmen (30.12.), sonst liefen ihre Fundamente als Keile in die Tiefe */
  if(SL){for(const t of P.tuerme){if(t.id==='bergfried')continue;const r=(t.r||t.b/2)+.7;P.fels.push({umriss:[[t.x-r,t.z-r],[t.x+r,t.z-r],[t.x+r,t.z+r],[t.x-r,t.z+r]],y:t.boden-1.2});}P.fels.sort((a,b)=>a.y-b.y);}
  /* ---- Bauten: x,z Mitte; b entlang der lokalen x-Achse, t quer; ry Drehung; Front = lokal +z ---- */
  const bau=(id,name,art,x,z,b,t,ry,boden,d={})=>P.bauten.push({id,name,art,x,z,b,t,ry:+ry.toFixed(4),boden,...d});
  const Q=Math.PI/2;
  if(stufe===2){
    bau('palas','Palas','palas',-44.5,.5,21,10.5,Q,YK,{traufe:+(10.6+R(-.4,.6)).toFixed(1)});
    bau('kapelle','Kapelle','kapelle',-31,-15,10.5,7,0,YK,{traufe:6.2});
    bau('kemenate','Küche und Kemenate','kemenate',-30,14,12,7,Math.PI,YK,{traufe:6});
    bau('zisterne','Zisterne','zisterne',-31,-2,4,4,0,YK);
    bau('stall','Stall','stall',11,-16,17,6,0,YV,{traufe:3.2});
    bau('scheune','Scheune','scheune',5,13,13,8,Math.PI,YV,{traufe:3.6});
    bau('schmiede','Schmiede','schmiede',26.5,-12.5,6.5,5,-.35,YV,{traufe:2.8});
    bau('brunnen','Brunnen','brunnen',17,-1,2.6,2.6,0,YV);
  }else{
    bau('palas','Palas','palas',-44.5,.5,19,10,Q,YK,{traufe:+(9+R(-.4,.6)).toFixed(1)});
    bau('zisterne','Zisterne','zisterne',-31,-6,4,4,0,YK);
    bau('stall','Stall','stall',SL?-32:-30,-16,12,5.5,0,YK,{traufe:3});
    bau('schmiede','Schmiede','schmiede',SL?-37:-28,SL?16.4:14,6.5,5,Math.PI,YK,{traufe:2.8});
  }
  /* ---- Höfe, Treppen auf die Wehrgänge, Laufwege, Schlüsselorte ---- */
  P.hoefe.push({id:'kernhof',name:'Kernhof',ring:'kern',boden:YK,umriss:kern});
  if(stufe===2){P.hoefe.push({id:'vorhof',name:'Vorburghof',ring:'vorburg',boden:YV,umriss:vor},{id:'zwinger',name:'Zwinger',ring:'zwinger',boden:YZ,umriss:zw});}
  const treppe=(rid,kante,f0)=>{const rg=P.ringe.find(r=>r.id===rid),m=rg.mauern[kante],dx=m.nach[0]-m.von[0],dz=m.nach[1]-m.von[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;let nx=uz,nz=-ux;if(!drin(m.von[0]+dx/2+nx*2,m.von[1]+dz/2+nz*2,rg.umriss)){nx=-nx;nz=-nz;}/* n zeigt hier nach innen */
    const o=m.dicke/2+.62,lauf=Math.min(L*.75,(m.oben-rg.boden)*1.35),s0=L*f0,pt=(s,y)=>[+(m.von[0]+ux*s+nx*o).toFixed(2),y,+(m.von[1]+uz*s+nz*o).toFixed(2)];
    P.treppen.push({id:'treppe_'+m.id,mauer:m.id,von:pt(s0,rg.boden),nach:pt(Math.min(L-.5,s0+lauf),m.oben),breite:1.1});};
  treppe('kern',2,.08);treppe('kern',6,.1);if(stufe===2){treppe('vorburg',1,.1);treppe('vorburg',5,.1);}
  for(const rg of P.ringe)for(const m of rg.mauern){const dx=m.nach[0]-m.von[0],dz=m.nach[1]-m.von[1],L=Math.hypot(dx,dz);let nx=dz/L,nz=-dx/L;if(!drin(m.von[0]+dx/2+nx*2,m.von[1]+dz/2+nz*2,rg.umriss)){nx=-nx;nz=-nz;}
    const e=Math.max(.1,m.dicke/2-.1);P.laufwege.push({id:'gang_'+m.id,art:'wehrgang',mauer:m.id,breite:+(m.dicke-.5+.7).toFixed(2),punkte:[[+(m.von[0]+nx*e).toFixed(2),m.oben,+(m.von[1]+nz*e).toFixed(2)],[+(m.nach[0]+nx*e).toFixed(2),m.oben,+(m.nach[1]+nz*e).toFixed(2)]]});}
  const bf=P.tuerme[0],ort=(id,name,x,z,y)=>P.orte.push({id,name,x:+x.toFixed(2),y:+(y==null?P.hoehe(x,z):y).toFixed(2),z:+z.toFixed(2)});
  ort('bruecke','Zugbrücke am Halsgraben',(P.bruecke.von[0]+P.bruecke.nach[0])/2,P.bruecke.von[2],G.boden);
  for(const t of P.tore)ort(t.id,t.name,t.x,t.z,t.boden);
  if(stufe===2){ort('vorhof','Vorburghof',18,3);ort('brunnen','Brunnen',17,-1);ort('schmiede','Schmiede',26.5,-8);}
  ort('kernhof','Kernhof',-31,4);ort('zisterne','Zisterne',P.bauten.find(b=>b.id==='zisterne').x,P.bauten.find(b=>b.id==='zisterne').z);
  ort('palas','Palas',-37.5,.5,YK);ort('hocheingang','Hocheingang des Bergfrieds',bf.x-5.6,bf.z+4.2,YK+10);ort('wehrplatte','Wehrplatte',bf.x,bf.z,YK+bf.hoehe);
  const sturm=[...pfad];if(stufe===2){sturm.push([T1.x,YZ,T1.z],[44.5,YZ,6],[T2.x+T2.n[0]*6,YZ,T2.z+T2.n[1]*6],[T2.x,39.2,T2.z],[T2.x-T2.n[0]*9,YV,T2.z-T2.n[1]*9],[15,YV,T3.z]);}
  sturm.push([T3.x,T3.boden,T3.z],[-18,YK,T3.z],[bf.x-7,YK,bf.z+6]);
  P.wege.push({id:'angriff',name:'Weg des Angreifers',breite:3,punkte:sturm});
  LETZT=P;return P;}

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
const FARBEN={castello:{stein:[.76,.69,.57],hell:[.88,.81,.68],quader:[.86,.55,.40],band:[.62,.52,.41],putz:'#cbbd9e',schicht:2.25,dach:.42,schiefer:[1.0,.66,.50]},ring:{stein:[.95,.95,.91],hell:[1.05,1.03,.95],quader:[1.05,1.02,.94],band:[.66,.64,.60],schicht:2.25}};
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

/* ================= BAUWERKE (mit den HAUS-Bauteilen) ================= */
function burgbau(P,G,opt){
  const W=HAUS.werk,{q4,kasten,balken,rohr,wo,rein,kugel,lin,mal}=W,R=zufall(P.saat+7),hz=P.hoehe;
  const F_=(P.art&&FARBEN[P.art])||{},STEIN=F_.stein||[1.02,.97,.85],HELL=F_.hell||[1.12,1.06,.92],QUADER=F_.quader||[1.2,1.13,.98],PUTZ=lin(F_.putz||'#d9cfb8'),DN=F_.dach||1,HOLZ=lin('#7d6247'),ALT=lin('#6a5a48'),SCHIEFER=F_.schiefer||[.48,.72,1.02],ZIEGEL=[.90,.80,.74],ALTZIEGEL=[.66,.66,.64],BRAUN=[.76,.64,.56],STROH=[.95,.90,.78];
  const meshes=[];
  /* Flickwerk auf Ziegel (Schicht 3) und Stroh (9): Felder aus alten, bemoosten und neu gedeckten Stücken */
  const wetter=g=>{const p=g.attributes.position,u=g.attributes.aU,c=g.attributes.color,A=c.array;for(let i=0;i<p.count;i+=6){const L=u.getZ(i);if(L!==3&&L!==9)continue;const x=(p.getX(i)+p.getX(i+2))/2,y=(p.getY(i)+p.getY(i+2))/2,z=(p.getZ(i)+p.getZ(i+2))/2,
        gross=W.fb(x*.09+z*.05+70,z*.09+y*.11,61,61,121,3),mittel=W.fb(x*.55+y*.2+90,z*.55-y*.3,97,97,131,2),fx=Math.floor((x+z*.93+.6*W.vn(y*.7,x*.3,31,31,9))/1.5),fy=Math.floor(y/.55),zz=ht(fx,fy,133),
        hell=.62+gross*.75+(ht(Math.floor((x+z)/.45),Math.floor(y/.17),137)-.5)*.26;let f=[hell,hell,hell];
      if(mittel>.56){const k=Math.min(L===9?.45:1,(mittel-.56)*7);f=[f[0]*(1-.38*k),f[1]*(1-.08*k),f[2]*(1-.18*k)];}/* Moos und Flechte */
      else if(gross<.44){f=[f[0]*.86,f[1]*.98,f[2]*1.08];}/* vergraut */
      if(zz>.93)f=[f[0]*1.35,f[1]*1.22,f[2]*1.05];else if(zz<.07)f=[f[0]*.66,f[1]*.66,f[2]*.7];/* ausgebessert */
      for(let v=0;v<6;v++)for(let k=0;k<3;k++){const o=(i+v)*4+k;A[o]=Math.min(255,A[o]*Math.sqrt(f[k]));}}};
  const gruppe=(saat,fn)=>{W.start(saat,0);fn();const m=W.netz();wetter(m.geometry);if(F_.schicht){const u=m.geometry.attributes.aU,A=u.array;for(let i=2;i<A.length;i+=3)if(A[i]===2)A[i]=F_.schicht;}m.castShadow=m.receiveShadow=true;G.add(m);meshes.push(m);return m;};
  const kreuz=(a,b,d)=>[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])];
  /* Viereck, dessen Vorderseite in Richtung n zeigt; uv je Ecke */
  const viereck=(m,p,uv,n,col,ao)=>{const k=kreuz(p[0],p[1],p[3]);let k2=k;if(!(k[0]||k[1]||k[2]))k2=kreuz(p[1],p[2],p[0]);if(k2[0]*n[0]+k2[1]*n[1]+k2[2]*n[2]<0){p=[p[1],p[0],p[3],p[2]];uv=[uv[1],uv[0],uv[3],uv[2]];ao=ao&&[ao[1],ao[0],ao[3],ao[2]];}q4(m,p[0],p[1],p[2],p[3],uv,col,ao);};
  const flaeche=(m,p,n,col,ao,dreh)=>{const s=W.MASS[m],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);const uv=p.map(q=>ay>.75?[q[0]/s,q[2]/s]:dreh?[dreh(q),q[1]/s]:ax>az?[q[2]/s,q[1]/s]:[q[0]/s,q[1]/s]);viereck(m,p,uv,n,col,ao);};
  const flick=(x,y,z)=>(.93+.14*ht(Math.floor(y/2.4),Math.floor((x-z)*.045),91))*(.82+.38*W.fb((x+z*.7)*.011+.3,y*.013,31,31,77,4)+(W.fb((x-z)*.07,y*.05,41,41,5,3)-.5)*.22);
  /* Mauerwerk zwischen zwei Grundrisspunkten: unten dem Gelände folgend, mit Anlauf, fleckig */
  function steinflaeche(a,b,ya0,yb0,ya1,yb1,n,u0,anlauf=0,col=STEIN){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),H=Math.max(ya1-ya0,yb1-yb0);if(H<.02)return;const K=Math.max(1,Math.ceil(H/(F_.band?1.1:2.4))),s=1/2.1,va=typeof anlauf==='number'?[n[0]*anlauf,n[1]*anlauf,n[0]*anlauf,n[1]*anlauf]:anlauf;
    for(let k=0;k<K;k++){const t0=k/K,t1=(k+1)/K,P1=(p,y0,y1,t,o)=>{const f=(1-t)*(1-t);return[p[0]+va[o]*f,lerp(y0,y1,t),p[1]+va[o+1]*f];},A=P1(a,ya0,ya1,t0,0),B=P1(b,yb0,yb1,t0,2),C=P1(b,yb0,yb1,t1,2),D=P1(a,ya0,ya1,t1,0),p=[A,B,C,D];
      const ao=p.map((q,i)=>{const boden=i<2?t0:t1;return flick(q[0],q[1],q[2])*(boden<.01?.72:1);});
      const moos=k===0&&H>3&&anlauf!==0;/* Moos nur am Mauerfuß *//* Bild leicht verzogen, damit sich das Muster nicht sichtbar wiederholt */
      const wz=(q,u)=>[(u+(W.fb(q[0]*.21+q[2]*.17+40,q[1]*.19,31,31,61,2)-.5)*1.0)*s,(q[1]+(W.fb(q[0]*.16-q[2]*.2+40,q[1]*.23,31,31,67,2)-.5)*.7)*s];
      const bd=F_.band&&Math.floor((A[1]+D[1])/2/1.1)%4===0?F_.band:col;viereck('stein',p,[wz(A,u0),wz(B,u0+L),wz(C,u0+L),wz(D,u0)],[n[0],0,n[1]],moos?[bd[0]*.88,bd[1]*.95,bd[2]*.82]:bd,ao);}}
  const decke=(p,col=STEIN,m='stein')=>flaeche(m,p,[0,1,0],col);
  /* Zinne 0,9 breit; mit Scharte: Spalt von 9 cm, außen abgefast */
  function zinne(mit,c){if(!mit){kasten('stein',-.45,0,-.5,.45,.86,0,c,'u');return;}for(const s of[-1,1]){const A=s*.45,I=s*.045,F=s*.13,x0=Math.min(A,F),x1=Math.max(A,F);kasten('stein',x0,0,-.5,x1,.86,0,c,'u');kasten('stein',Math.min(F,I),0,-.5,Math.max(F,I),.86,-.14,mal(c,.62),'u');kasten('stein',Math.min(F,I),0,-.14,Math.max(F,I),.16,0,c,'u');kasten('stein',Math.min(F,I),.72,-.14,Math.max(F,I),.86,0,c,'u');}}
  /* ---- Mauern ---- */
  const mauerNormal=(rg,m)=>{const dx=m.nach[0]-m.von[0],dz=m.nach[1]-m.von[1],L=Math.hypot(dx,dz);let nx=dz/L,nz=-dx/L;if(drin(m.von[0]+dx/2+nx*1.5,m.von[1]+dz/2+nz*1.5,rg.umriss)){nx=-nx;nz=-nz;}return[nx,nz,dx/L,dz/L,L];};
  function mauer(rg,m,vorher,nachher){
    const[nx,nz,ux,uz,L]=mauerNormal(rg,m),d=m.dicke/2,y=m.oben;
    /* Gehrung an den Ecken */
    const ecke=(p,nb,seite)=>{if(!nb)return[p[0]+nx*seite,p[1]+nz*seite];const[ax,az]=mauerNormal(rg,nb),k=1+ax*nx+az*nz;if(k<.35)return[p[0]+nx*seite,p[1]+nz*seite];return[p[0]+(nx+ax)/k*seite,p[1]+(nz+az)/k*seite];};
    const o0=ecke(m.von,vorher,d),o1=ecke(m.nach,nachher,d),i0=ecke(m.von,vorher,-d),i1=ecke(m.nach,nachher,-d),PT=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
    /* Lücken für Tore */
    const lue=P.tore.filter(t=>t.mauer===m.id).map(t=>{const s=(t.x-m.von[0])*ux+(t.z-m.von[1])*uz;return[(s-t.b/2+.5)/L,(s+t.b/2-.5)/L];});
    const N=Math.ceil(L/1.7),T=[];for(let i=0;i<=N;i++)T.push(i/N);for(const l of lue)T.push(...l);const S=[...new Set(T.filter(t=>t>=0&&t<=1))].sort((a,b)=>a-b);
    const unten=t=>{const a=PT(o0,o1,t),b=PT(i0,i1,t);return Math.min(hz(a[0],a[1]),hz(a[0]+nx*.7,a[1]+nz*.7),hz(b[0],b[1]),hz((a[0]+b[0])/2,(a[1]+b[1])/2))-.8;};
    for(let k=0;k<S.length-1;k++){const t0=S[k],t1=S[k+1];if(t1-t0<.002||lue.some(l=>(t0+t1)/2>l[0]&&(t0+t1)/2<l[1]))continue;
      const A=PT(o0,o1,t0),B=PT(o0,o1,t1),C=PT(i1===null?i0:i0,i1,t1),D=PT(i0,i1,t0),u0=unten(t0),u1=unten(t1);
      {const g0=[(o0[0]-i0[0])/m.dicke,(o0[1]-i0[1])/m.dicke],g1=[(o1[0]-i1[0])/m.dicke,(o1[1]-i1[1])/m.dicke],ga=PT(g0,g1,t0),gb=PT(g0,g1,t1),ka=Math.min(.9,(y-u0)*.06),kb=Math.min(.9,(y-u1)*.06);steinflaeche(A,B,u0,u1,y+1,y+1,[nx,nz],t0*L,[ga[0]*ka,ga[1]*ka,gb[0]*kb,gb[1]*kb]);}
      steinflaeche(D,C,u0,u1,y,y,[-nx,-nz],t0*L,0,mal(STEIN,.95));
      const E=PT([o0[0]-nx*.5,o0[1]-nz*.5],[o1[0]-nx*.5,o1[1]-nz*.5],t0),F=PT([o0[0]-nx*.5,o0[1]-nz*.5],[o1[0]-nx*.5,o1[1]-nz*.5],t1);
      decke([[E[0],y,E[1]],[F[0],y,F[1]],[C[0],y,C[1]],[D[0],y,D[1]]],mal(STEIN,.9));
      steinflaeche(E,F,y,y,y+1,y+1,[-nx,-nz],t0*L);decke([[A[0],y+1,A[1]],[B[0],y+1,B[1]],[F[0],y+1,F[1]],[E[0],y+1,E[1]]],QUADER);
      /* Stirnseiten an Lücken und Enden */
      for(const[t,s,uu]of[[t0,-1,u0],[t1,1,u1]])if(t<.001||t>.999||lue.some(l=>Math.abs(l[0]-t)<.001||Math.abs(l[1]-t)<.001)){const a=PT(o0,o1,t),b=PT(i0,i1,t);steinflaeche(a,b,uu,uu,y+1,y+1,[ux*s,uz*s],0);}
    }
    const frei=s=>!lue.some(l=>s/L>l[0]-.4/L&&s/L<l[1]+.4/L),ry=Math.atan2(nx,nz),ex=nz,ez=-nx,vz=Math.sign(ex*ux+ez*uz)||1;
    const O=s=>PT(o0,o1,s/L),I=s=>PT(i0,i1,s/L);
    /* Zinnen: 0,9 breit und hoch, Lücke 0,6 */
    const n=Math.max(1,Math.floor((L-.4)/1.5)),rest=L-n*1.5+.6;
    for(let i=0;i<n;i++){const s=rest/2+i*1.5+.45;if(!frei(s))continue;const p=O(s);wo(p[0],y+1,p[1],ry,()=>{const c=mal(STEIN,flick(p[0],y,p[1])*1.03);zinne(i%3===1,c);kasten('stein',-.5,.86,-.55,.5,.96,.05,mal(QUADER,.95),'u');});}
    /* Wehrgang aus Holz: Bohlen kragen nach innen aus */
    const br=m.art==='zwinger'?.55:.75;
    for(let s=.2;s<L-.3;s+=1.9){const e=Math.min(L-.2,s+1.88);if(!frei(s)||!frei(e))continue;const a=I(s),b=I(e),a2=[a[0]-nx*br,a[1]-nz*br],b2=[b[0]-nx*br,b[1]-nz*br],c=mal(ALT,W.zw(.85,1.15));
      decke([[a[0],y+.02,a[1]],[b[0],y+.02,b[1]],[b2[0],y+.02,b2[1]],[a2[0],y+.02,a2[1]]],c,'holz');
      viereck('holz',[[a2[0],y-.14,a2[1]],[b2[0],y-.14,b2[1]],[b2[0],y+.02,b2[1]],[a2[0],y+.02,a2[1]]],[[0,0],[1.7,0],[1.7,.15],[0,.15]],[-nx,0,-nz],mal(c,.8));
      viereck('holz',[[a[0],y-.14,a[1]],[b[0],y-.14,b[1]],[b2[0],y-.14,b2[1]],[a2[0],y-.14,a2[1]]],[[0,0],[1.7,0],[1.7,.7],[0,.7]],[0,-1,0],mal(c,.5));
      wo(a[0],y,a[1],ry,()=>{kasten('holz',-.08,-.3,-br,.08,-.12,.1,mal(HOLZ,.9));rein(new THREE.Matrix4().makeRotationX(Math.atan2(br*.85,.95)).setPosition(0,-1.15,0),()=>kasten('holz',-.06,0,-.06,.06,Math.hypot(br*.85,.95),.06,mal(HOLZ,.8)));
        kasten('holz',-.05,0,-br,.05,1.0,-br+.1,HOLZ,'u');});
      balken3([a2[0]-nx*-.05,y+1.0,a2[1]-nz*-.05],[b2[0]-nx*-.05,y+1.0,b2[1]-nz*-.05],.09,HOLZ);}
    /* Gedeckter Wehrgang: Pfosten und Pultdach */
    if(m.gang==='gedeckt'){for(let s=.3;s<L-.3;s+=Math.max(1.8,(L-.6)/Math.round((L-.6)/2.2))){if(!frei(s))continue;const a=I(s),o=O(s);wo(a[0]-nx*br,y,a[1]-nz*br,ry,()=>kasten('holz',-.08,0,0,.08,2.35,.16,HOLZ,'u'));wo(o[0]-nx*.3,y+1,o[1]-nz*.3,ry,()=>kasten('holz',-.07,0,-.07,.07,1.75,.07,HOLZ,'u'));}
      const K=Math.ceil(L/2.4);for(let k=0;k<K;k++){const s0=L*k/K,s1=L*(k+1)/K;if(!frei(s0)||!frei(s1))continue;const o=O(s0),p=O(s1),q=I(s1),r=I(s0),a=[o[0]+nx*.35,y+2.95,o[1]+nz*.35],b=[p[0]+nx*.35,y+2.95,p[1]+nz*.35],c=[q[0]-nx*(br+.35),y+2.25,q[1]-nz*(br+.35)],e=[r[0]-nx*(br+.35),y+2.25,r[1]-nz*(br+.35)];dachfeld(a,b,c,e,m.art==='schild'?SCHIEFER:rg.id==='kern'?ALTZIEGEL:BRAUN,s0);
        balken3([o[0],y+2.72,o[1]],[r[0]-nx*br,y+2.25,r[1]-nz*br],.12,HOLZ);}}
  }
  /* Balken frei im Raum */
  function balken3(a,b,d,col,m='holz'){const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();if(l<.01)return;const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),v.normalize());rein(new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(a[0],a[1],a[2]),()=>kasten(m,0,-d/2,-d/2,l,d/2,d/2,col));}
  /* Dachfläche zwischen Traufe c,e (unten) und First a,b (oben) in Ziegelreihen */
  function dachfeld(a,b,c,e,col,u0=0,mt='ziegel'){const l=Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2]),Rn=Math.max(1,Math.round(l/.34)),n=kreuz(e,c,a);if(n[1]<0){n[0]*=-1;n[1]*=-1;n[2]*=-1;}const ln=Math.hypot(...n),nn=n.map(v=>v/ln),breit=(x,y)=>Math.hypot(x[0]-y[0],x[2]-y[2]),sv=mt==='stroh'?1/2.2:1/1.14,su=mt==='stroh'?1/2.2:1/2.1;
    for(let r=0;r<Rn;r++){const t0=r/Rn,t1=(r+1)/Rn,h=mt==='stroh'?.05:.035,M=(p,q,t,k)=>[lerp(p[0],q[0],t)+nn[0]*k,lerp(p[1],q[1],t)+nn[1]*k,lerp(p[2],q[2],t)+nn[2]*k],p0=M(e,a,t0,h),p1=M(c,b,t0,h),p2=M(c,b,Math.min(1,t1+.015),0),p3=M(e,a,Math.min(1,t1+.015),0),w0=breit(p0,p1),w1=breit(p3,p2),v0=(t0*l)*sv,v1=(t1*l)*sv,uo=u0*su+ht(r,Math.round(u0*3),9),m0=(w0-w1)/2;
      const k=.9+.2*ht(r,7,Math.round(u0)),K=Math.max(1,Math.ceil(Math.max(w0,w1)/1.1)),I=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];for(let j=0;j<K;j++){const s0=j/K,s1=(j+1)/K;viereck(mt,[I(p0,p1,s0),I(p0,p1,s1),I(p3,p2,s1),I(p3,p2,s0)],[[uo+w0*su*s0,v0],[uo+w0*su*s1,v0],[uo+(m0+w1*s1)*su,v1],[uo+(m0+w1*s0)*su,v1]],nn,mal(col,k));}
      const q0=M(e,a,t0,0),q1=M(c,b,t0,0);viereck(mt,[q0,q1,p1,p0],[[uo,v0],[uo+w0*su,v0],[uo+w0*su,v0+.02],[uo,v0+.02]],[e[0]-a[0],e[1]-a[1],e[2]-a[2]],mal(col,.45));}
    viereck('holz',[e,c,b,a].map(p=>[p[0],p[1]-.09,p[2]]),[[0,0],[3,0],[3,3],[0,3]],[-nn[0],-nn[1],-nn[2]],mal(ALT,.6));}
  /* Walm- oder Pyramidendach über w×d, Mitte im Ursprung */
  function walm(x,y,z,w,d,h,col,ry=0,ueb=.45){wo(x,y,z,ry,()=>{const a=w/2+ueb,b=d/2+ueb,f=Math.max(0,(w-d)/2),g=Math.max(0,(d-w)/2),F=[[-f,h,-g],[f,h,-g],[f,h,g],[-f,h,g]],E=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b]];
    dachfeld(F[3],F[2],E[2],E[3],col,1);dachfeld(F[1],F[0],E[0],E[1],col,2);dachfeld(F[2],F[1],E[1],E[2],col,3);dachfeld(F[0],F[3],E[3],E[0],col,4);
    for(let i=0;i<4;i++)balken3([E[i][0],.05,E[i][2]],[F[i][0],F[i][1]+.05,F[i][2]],.2,mal(col,.62),'ziegel');if(f||g)balken3([F[0][0],h+.06,F[0][2]],[F[2][0],h+.06,F[2][2]],.24,mal(col,.6),'ziegel');
    if(!f&&!g){kasten('glas',-.04,h,-.04,.04,h+1.1,.04,[2,1.9,1.6]);kugel('putz',0,h+.35,0,.16,lin('#8a7440'));}});}
  /* ---- Wand mit echten Öffnungen: lokal x=0..w, y=0..h, Front z=0 nach +z ---- */
  function wand(w,h,oe,m,col,y0=0){const X=[0,w],Y=[y0,h];for(const o of oe){X.push(o.x,o.x+o.b);Y.push(o.y,o.y+o.h);}for(let x=2.6;x<w-.4;x+=2.6)X.push(x);for(let y=2.4;y<h-.4;y+=2.4)Y.push(y);
    const U=a=>[...new Set(a.map(v=>+v.toFixed(3)))].sort((p,q)=>p-q),xs=U(X),ys=U(Y),s=W.MASS[m],uo=R(0,1);
    for(let i=0;i<xs.length-1;i++)for(let k=0;k<ys.length-1;k++){const a=xs[i],b=xs[i+1],c=ys[k],d=ys[k+1],mx=(a+b)/2,my=(c+d)/2;if(a<0||b>w||c<y0||d>h||oe.some(o=>mx>o.x&&mx<o.x+o.b&&my>o.y&&my<o.y+o.h))continue;
      const ao=[[a,c],[b,c],[b,d],[a,d]].map(([x,y])=>(m==='stein'?.84+.3*W.fb((x+uo*30)*.03,y*.05,31,31,9,3):.92+.14*W.fb((x+uo*30)*.04,y*.06,31,31,11,3))*(y<.5?.8:1)*(y>h-.35?.82:1));
      q4(m,[a,c,0],[b,c,0],[b,d,0],[a,d,0],[[a/s+uo,c/s],[b/s+uo,c/s],[b/s+uo,d/s],[a/s+uo,d/s]],col,ao);}
    for(const o of oe)oeffnung(o,m,col);}
  /* Schießscharte im Loch x..x+b: außen abgefaste Gewände, dann ein 10 cm schmaler Schacht ins Dunkle */
  function scharte(o,m,col){const{x,y,b,h}=o,mx=x+b/2,i=.05,f=.12,t=.7,a=[[x,y],[x+b,y],[x+b,y+h],[x,y+h]],c=[[mx-i,y+f],[mx+i,y+f],[mx+i,y+h-f],[mx-i,y+h-f]],N=[[0,1,.7],[-1,0,.7],[0,-1,.7],[1,0,.7]];
    for(let k=0;k<4;k++){const p=a[k],q=a[(k+1)%4],u=c[(k+1)%4],v=c[k];viereck('stein',[[p[0],p[1],0],[q[0],q[1],0],[u[0],u[1],-.17],[v[0],v[1],-.17]],[[k*.3,0],[k*.3+.3,0],[k*.3+.3,.09],[k*.3,.09]],N[k],mal(HELL,k===2?.7:.92));
      viereck(m,[[v[0],v[1],-.17],[u[0],u[1],-.17],[u[0],u[1],-t],[v[0],v[1],-t]],[[0,0],[.1,0],[.1,.25],[0,.25]],[N[k][0],N[k][1],0],mal(col,.3));}
    kasten('glas',mx-i,y+f,-t-.02,mx+i,y+h-f,-t,[.35,.33,.3],'hlrou');}
  const SCHARTE=(cx,y,h=1.0)=>({x:cx-.17,y,b:.34,h,art:'schlitz',rund:0});
  function oeffnung(o,m,col){if(o.art==='gang')return;/* Durchfahrt: nur das Loch, Bogen und Gewölbe baut torgang (bis v475 wurde sie weggefiltert, jedes Burgtor sah zugemauert aus) */if(o.art==='schlitz')return scharte(o,m,col);const{x,y,b,h}=o,t=o.tief||.45,r=b/2,bogen=o.rund!==0,ym=y+h-r,N=8;
    /* Laibung */
    const lq=(p,n)=>viereck(m,p,[[0,0],[.2,0],[.2,.5],[0,.5]],n,mal(col,.62));
    lq([[x,y,0],[x,y,-t],[x,y+h,-t],[x,y+h,0]],[1,0,0]);lq([[x+b,y,0],[x+b,y,-t],[x+b,y+h,-t],[x+b,y+h,0]],[-1,0,0]);lq([[x,y+h,0],[x+b,y+h,0],[x+b,y+h,-t],[x,y+h,-t]],[0,-1,0]);lq([[x,y,0],[x+b,y,0],[x+b,y,-t],[x,y,-t]],[0,1,0]);
    if(o.art==='tuer'||o.art==='tor'){const c=mal(HOLZ,.9);if(o.offen){for(const[px,s]of[[x,1],[x+b,-1]])wo(px,y,-t,s*1.25,()=>{for(let i=0;i<4;i++)kasten('holz',s>0?i*r/4:-(i+1)*r/4,.03,-.08,s>0?(i+1)*r/4-.01:-i*r/4-.01,h-r*.5,0,mal(c,W.zw(.8,1.15)));});}
      else{for(let i=0;i<b/.19;i++)kasten('holz',x+i*.19,y,-t,Math.min(x+b,x+i*.19+.182),y+h,-t+.05,mal(c,W.zw(.8,1.15)),'hu');for(const q of[.18,.7])kasten('glas',x+.05,y+h*q,-t+.05,x+b*.85,y+h*q+.07,-t+.065,[1.3,1.2,1.1],'h');}}
    else kasten('glas',x,y,-t-.02,x+b,y+h,-t,[1,1.05,1.15],'hlrou');
    if(bogen){/* Zwickel füllen und Keilsteine setzen */
      const pt=(i,rr=r)=>{const a=Math.PI*(1-i/N);return[x+r+Math.cos(a)*rr,ym+Math.sin(a)*rr];};
      for(let i=0;i<N;i++){const a=pt(i),c=pt(i+1);q4(m,[a[0],a[1],.0015],[c[0],c[1],.0015],[c[0],y+h,.0015],[a[0],y+h,.0015],[[a[0]/2.1,a[1]/2.1],[c[0]/2.1,c[1]/2.1],[c[0]/2.1,(y+h)/2.1],[a[0]/2.1,(y+h)/2.1]],col);
        const p=pt(i,r-.02),q=pt(i+1,r-.02),e=pt(i+1,r+.22),f=pt(i,r+.22);q4('stein',[p[0],p[1],.05],[q[0],q[1],.05],[e[0],e[1],.05],[f[0],f[1],.05],[[i*.13,0],[i*.13+.12,0],[i*.13+.12,.1],[i*.13,.1]],mal(HELL,.9+.18*ht(i,3,Math.round(x*7))));}
      for(const px of[x-.2,x+b])kasten('stein',px,y,-.02,px+.2,ym,.05,mal(HELL,.95),'h');}
    else{kasten('stein',x-.14,y+h,-.04,x+b+.14,y+h+.2,.05,HELL,'h');for(const px of[x-.12,x+b])kasten('stein',px,y,-.02,px+.12,y+h,.04,HELL,'h');}
    if(o.art==='fen'||o.art==='bi'){kasten('stein',x-.2,y-.15,-.05,x+b+.2,y,.11,HELL,'h');if(o.art==='bi'){rein(new THREE.Matrix4().makeTranslation(x+r,y,-.1),()=>{rohr('stein',.075,.065,h-r*.9,8,HELL,1);kasten('stein',-.13,h-r-.08,-.08,.13,h-r+.08,.08,HELL);});kasten('holz',x,y+h-r*.9,-t+.03,x+b,y+h-r*.9+.05,-t+.08,HOLZ,'h');}
      else{kasten('holz',x+r-.025,y,-t,x+r+.025,y+h,-t+.05,HOLZ,'hou');kasten('holz',x,y+h*.55,-t,x+b,y+h*.55+.05,-t+.05,HOLZ,'hlr');}}
    if(o.art==='tuer')kasten('stein',x-.2,y-.14,-.1,x+b+.2,y,.3,mal(QUADER,.85));}
  /* Vier Seiten eines Baus um den Ursprung: 0 Front(+z), 1 rechts(+x), 2 hinten, 3 links */
  function seiten(b,t,fn){[[-b/2,t/2,0,b],[b/2,t/2,Math.PI/2,t],[b/2,-t/2,Math.PI,b],[-b/2,-t/2,-Math.PI/2,t]].forEach(([x,z,ry,w],i)=>wo(x,0,z,ry,()=>fn(i,w)));}
  const welt=(g,a,c)=>[g.x+Math.cos(g.ry)*a+Math.sin(g.ry)*c,g.z-Math.sin(g.ry)*a+Math.cos(g.ry)*c];
  function sockel(g,col=STEIN){let lo=g.boden;for(const a of[-1,0,1])for(const c of[-1,0,1]){const p=welt(g,a*g.b/2,c*g.t/2);lo=Math.min(lo,hz(p[0],p[1]));}lo=lo-g.boden-.7;seiten(g.b+.24,g.t+.24,(i,w)=>q4('stein',[0,lo,0],[w,lo,0],[w,.35,0],[0,.35,0],W.UV('stein',w,.35-lo),mal(col,.78)));seiten(g.b+.24,g.t+.24,(i,w)=>q4('stein',[0,.35,0],[w,.35,0],[w-.12,.35,-.12],[.12,.35,-.12],W.UV('stein',w,.12),col));}
  /* Ecken aus großen Quadern */
  function quader(b,t,y0,y1){for(const[sx,sz]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let y=y0,i=0;while(y<y1-.1){const h=Math.min(y1-y,.38+.16*ht(i,sx+3*sz+9,4)),l=i%2?.95:.55,q=i%2?.55:.95;kasten('stein',sx<0?-b/2-.06:b/2-l,y+.015,sz<0?-t/2-.06:t/2-q,sx<0?-b/2+l:b/2+.06,y+h-.015,sz<0?-t/2+q:t/2+.06,mal(QUADER,.86+.26*ht(i,sx*5+sz,8)),'u');y+=h;i++;}}}
  function zinnenkranz(b,t,y){seiten(b,t,(i,w)=>{kasten('stein',0,y-.3,-.02,w,y,.14,mal(QUADER,.9),'h');q4('stein',[0,y,0],[w,y,0],[w,y+1,0],[0,y+1,0],W.UV('stein',w,1),STEIN);q4('stein',[w-.45,y,-.45],[.45,y,-.45],[.45,y+1,-.45],[w-.45,y+1,-.45],W.UV('stein',w,1),mal(STEIN,.9));q4('stein',[0,y+1,0],[w,y+1,0],[w-.45,y+1,-.45],[.45,y+1,-.45],W.UV('stein',w,.45),QUADER);
    const n=Math.max(2,Math.floor((w-.9)/1.5)+1),g=(w-n*.9)/(n-1);for(let k=0;k<n;k++){const x=k*(.9+g);kasten('stein',x,y+1,-.45,x+.9,y+1.86,0,mal(STEIN,.92+.2*ht(k,i,6)),'u');kasten('stein',x-.04,y+1.86,-.5,x+.94,y+1.96,.05,QUADER,'u');}});}
  /* ---- Türme ---- */
  function eckturm(t){const b=t.b,y1=t.hoehe,berg=t.id==='bergfried';let lo=t.boden;for(const a of[-1,0,1])for(const c of[-1,0,1])lo=Math.min(lo,hz(t.x+a*b/2,t.z+c*t.t/2));
    wo(t.x,t.boden,t.z,0,()=>{const u=lo-t.boden-.8;
      seiten(b,t.t,(i,w)=>{const oe=[];if(berg){/* lokal: Seite 3 = Westen */
            if(i===3){oe.push({x:t.t/2+4.2-.5,y:t.eingang,b:1,h:2.05,art:'tuer',tief:.9});oe.push(SCHARTE((w/2-.1)+.11,19,1.05));}
            else{oe.push(SCHARTE((w/2-.1+(i-1)*1.3)+.11,13.5,1.1),SCHARTE((w/2-.1-(i-1)*1.1)+.11,18.5,1.1),{x:w/2-.55,y:y1-4,b:1.1,h:1.5,art:'bi'});}}
          else oe.push(SCHARTE((w/2-.1)+.11,y1*.4,1.1),SCHARTE((w/2-.1)+.11,y1-2.8,1.1));
          wand(w,y1,oe,'stein',STEIN,0);
          /* Anlauf am Fuß, folgt dem Fels */
          q4('stein',[-.5,u,.5],[w+.5,u,.5],[w,0,0],[0,0,0],W.UV('stein',w,-u),mal(STEIN,.82));});
      quader(b,t.t,0,y1-.3);
      if(t.dach==='walm'){kasten('stein',-b/2-.12,y1-.2,-t.t/2-.12,b/2+.12,y1+.05,t.t/2+.12,QUADER);walm(0,y1+.05,0,b,t.t,b*.72,ALTZIEGEL);}
      else{kasten('holz',-b/2+.4,y1-.08,-t.t/2+.4,b/2-.4,y1,t.t/2-.4,ALT,'u');zinnenkranz(b+.1,t.t+.1,y1);
        /* Aufsatz mit Turmhelm, rundum Platz auf der Wehrplatte */
        const a=b-3.6;if(berg)seiten(a,a,(i,w)=>{wo(0,y1,0,0,()=>wand(w,2.5,i===3?[{x:w/2-.5,y:0,b:1,h:2,art:'tuer',rund:1,tief:.3}]:[{x:w/2-.35,y:1,b:.7,h:.9,art:'fen'}],'stein',HELL));});if(berg)walm(0,y1+2.5,0,a,a,6.8,SCHIEFER);}});
    if(berg)holztreppe(t);}
  /* Holztreppe zum Hocheingang an der Westseite: zwei Läufe, Stufe 18/25 cm */
  function holztreppe(t){const x0=t.x-t.b/2,z=t.z,y=t.boden,H=t.eingang,c=mal(HOLZ,1.0);
    const lauf=(xa,za,zb,ya,yb)=>{const n=Math.round((yb-ya)/.178);for(let i=0;i<n;i++){const zz=lerp(za,zb,i/n),z2=lerp(za,zb,(i+1)/n),h=y+ya+(yb-ya)*(i+1)/n;kasten('holz',xa,h-.06,Math.min(zz,z2)-.01,xa+1.1,h,Math.max(zz,z2)+.01,mal(c,W.zw(.8,1.15)));}
        for(const x of[xa-.06,xa+1.16]){balken3([x,y+ya-.05,za],[x,y+yb-.05,zb],.16,HOLZ);balken3([x,y+ya+1.0,za],[x,y+yb+1.0,zb],.09,c);for(let k=0;k<=5;k++){const zz=lerp(za,zb,k/5),h=y+lerp(ya,yb,k/5);balken3([x,h,zz],[x,h+1.0,zz],.08,HOLZ);}}};
    const podest=(xa,xb,za,zb,h)=>{for(let x=xa;x<xb-.05;x+=.22)kasten('holz',x,y+h-.07,za,Math.min(xb,x+.21),y+h,zb,mal(c,W.zw(.8,1.15)));
      for(const px of[xa+.08,(xa+xb)/2,xb-.08])for(const pz of[za+.08,zb-.08]){if(px>x0-.4)continue;kasten('holz',px-.09,hz(px,pz)-.3,pz-.09,px+.09,y+h,pz+.09,HOLZ);}
      balken3([xa,y+h-.2,za],[xb,y+h-.2,za],.16,HOLZ);balken3([xa,y+h-.2,zb],[xb,y+h-.2,zb],.16,HOLZ);balken3([xa,y+h+1,za],[xa,y+h+1,zb],.09,c);for(const pz of[za,(za+zb)/2,zb])balken3([xa,y+h,pz],[xa,y+h+1,pz],.08,HOLZ);
      for(const pz of[za+.08,zb-.08])balken3([xa+.1,y+h-2,pz],[xa+1.4,y+h-.25,pz],.12,HOLZ);};
    lauf(x0-2.5,z+3.4,z-3.6,0,H/2);podest(x0-2.55,x0,z-5.1,z-3.6,H/2);lauf(x0-1.3,z-3.6,z+3.4,H/2,H);podest(x0-1.6,x0,z+3.4,z+5.2,H);
    for(const zz of[z-.1])for(const px of[x0-2.5,x0-1.4])kasten('holz',px-.08,y-.3,zz-.08,px+.08,y+H*.25+(px>x0-2?H*.5:0),zz+.08,HOLZ);
    balken3([x0-1.6,y+H+2.5,z+3.3],[x0,y+H+3.1,z+3.3],.12,HOLZ);balken3([x0-1.6,y+H+2.5,z+5.2],[x0,y+H+3.1,z+5.2],.12,HOLZ);for(const pz of[z+3.4,z+5.15])balken3([x0-1.55,y+H,pz],[x0-1.55,y+H+2.5,pz],.11,HOLZ);dachfeld([x0,y+H+3.2,z+3.15],[x0,y+H+3.2,z+5.4],[x0-1.85,y+H+2.5,z+5.4],[x0-1.85,y+H+2.5,z+3.15],ZIEGEL,3);}
  function rundturm(t){const N=t.ecken||13,y1=t.boden+t.hoehe,rad=i=>t.r*(.95+.1*ht(i%N,Math.round(t.x),12)),pt=(i,k=1)=>{const a=i/N*6.2832;return[t.x+Math.sin(a)*rad(i)*k,t.z+Math.cos(a)*rad(i)*k];};
    const fuss=i=>{const p=pt(i,1.1);return Math.min(hz(p[0],p[1]),t.boden)-.8;};
    for(let i=0;i<N;i++){const a=pt(i),b=pt(i+1),am=(i+.5)/N*6.2832,n=[Math.sin(am),Math.cos(am)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      const ry=Math.atan2(n[0],n[1]),mit=i%3===1&&!drin(m[0]+n[0],m[1]+n[1],P.hoefe[0].umriss),ys=t.boden+t.hoehe*.3;
      const strahl=k=>{const q=pt(k),l=Math.hypot(q[0]-t.x,q[1]-t.z),w=Math.min(.8,(y1-fuss(k%N))*.055);return[(q[0]-t.x)/l*w,(q[1]-t.z)/l*w];},an=[...strahl(i),...strahl(i+1)];
      steinflaeche(a,b,fuss(i),fuss(i+1),ys,ys,n,i*L,an);
      if(mit)wo(m[0],t.boden,m[1],ry,()=>wo(-L/2,0,0,0,()=>wand(L,t.hoehe,[.45,.74].map(f=>SCHARTE(L/2,t.hoehe*f,1.1)),'stein',STEIN,t.hoehe*.3)));
      else steinflaeche(a,b,ys,ys,y1,y1,n,i*L);
      decke([[a[0],y1-.02,a[1]],[b[0],y1-.02,b[1]],[t.x,y1-.02,t.z],[t.x,y1-.02,t.z]],mal(STEIN,.8));
      wo(m[0],y1,m[1],ry,()=>{kasten('stein',-L/2,-.25,-.1,L/2,0,.14,mal(QUADER,.9),'h');
        if(t.dach==='kegel'){if(i%2){for(const q of[-1,1]){kasten('stein',Math.min(q*L/2,q*.14),0,-.5,Math.max(q*L/2,q*.14),1.1,0,STEIN,'u');kasten('stein',Math.min(q*.14,q*.05),0,-.5,Math.max(q*.14,q*.05),1.1,-.15,mal(STEIN,.6),'u');}kasten('stein',-.14,0,-.15,.14,.25,0,STEIN,'u');kasten('stein',-.14,.95,-.5,.14,1.1,0,STEIN,'u');}else kasten('stein',-L/2,0,-.5,L/2,1.1,0,STEIN,'u');}
        else{kasten('stein',-L/2,0,-.45,L/2,1,0,STEIN,'u');kasten('stein',-.42,1,-.45,.42,1.86,0,mal(STEIN,1.05),'u');kasten('stein',-.47,1.86,-.5,.47,1.96,.05,QUADER,'u');}});
      if(t.dach==='kegel'){const S=[t.x,y1+1.1+t.r*1.75,t.z],p=pt(i,1.13),q=pt(i+1,1.13),ym=y1+1.05,v=pt(i,.82),w=pt(i+1,.82),h=ym+t.r*.45;
        dachfeld([v[0],h,v[1]],[w[0],h,w[1]],[q[0],ym,q[1]],[p[0],ym,p[1]],SCHIEFER,i*1.3);dachfeld(S,S,[w[0],h,w[1]],[v[0],h,v[1]],SCHIEFER,i*1.3);}}
    if(t.dach==='kegel'){kasten('glas',t.x-.04,y1+1+t.r*1.75,t.z-.04,t.x+.04,y1+2.4+t.r*1.75,t.z+.04,[2,1.9,1.6]);kugel('putz',t.x,y1+1.5+t.r*1.75,t.z,.18,lin('#8a7440'));}}
  /* Großes Torhaus als letzte Zuflucht (Ringburg): breiter Saalbau, zwei halbrunde Türme zum Hof */
  function torhalle(t){const b=t.b,d=t.t,h=t.hoehe;let lo=t.boden;for(const a of[-1,0,1])for(const c of[-1,0,1])lo=Math.min(lo,hz(t.x+a*b/2,t.z+c*d/2));
    wo(t.x,t.boden,t.z,0,()=>{const u=lo-t.boden-.8;seiten(b,d,(i,w)=>{const oe=[];if(i===1){oe.push({x:w/2-1.1,y:.1,b:2.2,h:3.4,art:'tuer',tief:.9});for(const x of[2.2,5.2,w-5.9,w-2.9])oe.push({x,y:5.2,b:.7,h:2.2,art:'fen'},{x,y:h-3.6,b:.7,h:1.7,art:'fen'});}
          else{for(let x=2;x<w-2;x+=3.4)oe.push(SCHARTE(x,4.5,1.2),{x,y:h-3.6,b:.65,h:1.4,art:'fen'});}
          wand(w,h,oe,'stein',STEIN,0);q4('stein',[-.4,u,.4],[w+.4,u,.4],[w,0,0],[0,0,0],W.UV('stein',w,-u),mal(STEIN,.82));kasten('stein',-.05,4.3,-.02,w+.05,4.55,.1,QUADER,'h');});
      quader(b,d,0,h-.3);kasten('holz',-b/2+.4,h-.08,-d/2+.4,b/2-.4,h,d/2-.4,ALT,'u');zinnenkranz(b+.1,d+.1,h);});
    if(t.ecken)for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])rundturm({x:t.x+a*b/2,z:t.z+c*d/2,r:1.7,ecken:9,boden:t.boden,hoehe:h+2.2,dach:'zinnen'});else for(const s of[-1,1])rundturm({x:t.x+b/2-.6,z:t.z+s*d*.36,r:2.9,boden:t.boden,hoehe:h+2.6,dach:'zinnen'});}
  /* Wassergräben und Uferbefestigung der weiteren Bauweisen */
  function rand_(){const g=P.bogen;if(!g)return;const L=g.nach[0]-g.von[0],b=g.breite/2,y=g.y,z=g.von[1];
    decke([[g.von[0],y,z-b],[g.nach[0],y,z-b],[g.nach[0],y,z+b],[g.von[0],y,z+b]],QUADER);
    for(const s of[-1,1]){const zz=z+s*b,n=10,bo=i=>y-1.2-5.2*(1-Math.sin(Math.PI*i/n));
      for(let i=0;i<n;i++){const x0=g.von[0]+L*i/n,x1=g.von[0]+L*(i+1)/n;steinflaeche([x0,zz],[x1,zz],bo(i),bo(i+1),y+1,y+1,[0,s],i*L/n);
        if(s<0)viereck('stein',[[x0,bo(i),z-b],[x1,bo(i+1),z-b],[x1,bo(i+1),z+b],[x0,bo(i),z+b]],[[0,0],[.4,0],[.4,1.4],[0,1.4]],[0,-1,0],mal(STEIN,.6));}
      for(let x=g.von[0]+.3;x<g.nach[0]-.8;x+=1.5)kasten('stein',x,y+1,zz-.25,x+.9,y+1.8,zz+.25,STEIN,'u');}}
  /* ---- Torhäuser ---- */
  function torhaus(g){const b=g.b,t=g.t,w=g.breite,h=g.durch,H=g.hoch,r=w/2,ym=h-r;let lo=g.boden;for(const a of[-1,0,1])for(const c of[-1,0,1]){const p=welt({x:g.x,z:g.z,ry:g.ry},a*b/2,c*t/2);lo=Math.min(lo,hz(p[0],p[1]));}
    wo(g.x,g.boden,g.z,g.ry,()=>{const u=lo-g.boden-.8,x0=b/2-r,aussen=i=>i===0||i===2;
      seiten(b,t,(i,sw)=>{q4('stein',[-.3,u,.3],[aussen(i)?x0:sw+.3,u,.3],[aussen(i)?x0:sw,0,0],[0,0,0],W.UV('stein',sw,-u),mal(STEIN,.8));
        if(aussen(i)){q4('stein',[sw-x0,u,.3],[sw+.3,u,.3],[sw,0,0],[sw-x0,0,0],W.UV('stein',x0,-u),mal(STEIN,.8));
          wand(sw,H,[{x:x0,y:0,b:w,h,art:'gang',tief:.001},SCHARTE((x0*.45)+.11,H*.62,1.1),SCHARTE((sw-x0*.45-.2)+.11,H*.62,1.1),{x:sw/2-.4,y:H-2.5,b:.8,h:1.1,art:'fen'}],'stein',STEIN);}
        else wand(sw,H,[SCHARTE((sw/2-.1)+.11,H*.55,1.1),{x:sw/2-.35,y:H-2.4,b:.7,h:1,art:'fen'}],'stein',STEIN);});
      quader(b,t,0,H-.3);kasten('stein',-b/2-.16,H-.22,-t/2-.16,b/2+.16,H+.05,t/2+.16,QUADER);if(g.dach==='zinnen')zinnenkranz(b+.1,t+.1,H+.05);else walm(0,H+.05,0,b,t,Math.min(b,t)*.62,g.id==='tor3'?SCHIEFER:g.id==='tor2'?ALTZIEGEL:ZIEGEL);
      /* Fundament unter der Durchfahrt und Boden */
      for(const s of[-1,1])q4('stein',[-s*r,u,s*t/2],[s*r,u,s*t/2],[s*r,.02,s*t/2],[-s*r,.02,s*t/2],W.UV('stein',w,-u),mal(STEIN,.85));
      decke([[-r,.03,-t/2],[r,.03,-t/2],[r,.03,t/2],[-r,.03,t/2]],[.75,.70,.62],'pflaster');
    });
    wo(g.x,g.boden,g.z,g.ry,()=>torgang(g));}
  /* Die Frontwände haben die Durchfahrt ausgespart: Gang mit Rundbogen */
  /* Torflügel; auf = Öffnungswinkel (0 = zu) */
  function fluegel(g,auf){const t=g.t,r=g.breite/2,ym=g.durch-r;
    
    for(const s of[-1,1])wo(s*(r-.06),0,t/2-1.1,s*auf,()=>{const br=r-.08;for(let i=0;i<6;i++){const a=i*br/6;kasten('holz',s>0?-(a+br/6-.01):a,.05,-.09,s>0?-a:a+br/6-.01,ym+Math.sin(Math.acos(klemm(1-(a+.1)/r,-1,1)))*r*.9,0,mal(HOLZ,W.zw(.75,1.1)));}for(const y of[.4,ym*.8])kasten('glas',s>0?-br:0,y,0,s>0?0:br,y+.09,.02,[1.5,1.4,1.3]);});}
  /* Fallgatter; in der Schlacht gehört es zum Tor und verschwindet, wenn das Tor zerschlagen wird */
  function gatter(g){const t=g.t,w=g.breite,h=g.durch,r=w/2,ym=h-r;
    for(let x=-r+.2;x<r;x+=.32){kasten('holz',x,ym+.15,t/2-.55,x+.09,h+.2,t/2-.45,mal(ALT,.8),'u');kasten('glas',x+.02,ym+.02,t/2-.54,x+.07,ym+.16,t/2-.46,[2,1.9,1.7]);}
    for(const y of[ym+.45,h-.45])kasten('holz',-r,y,t/2-.54,r,y+.09,t/2-.46,mal(ALT,.8));}
  function torgang(g){const t=g.t,w=g.breite,h=g.durch,r=w/2,ym=h-r,N=10,arc=i=>{const a=Math.PI*(1-i/N);return[Math.cos(a)*r,ym+Math.sin(a)*r];};
    for(const s of[-1,1])viereck('stein',[[s*r,0,-t/2],[s*r,0,t/2],[s*r,ym,t/2],[s*r,ym,-t/2]],W.UV('stein',t,ym),[-s,0,0],mal(STEIN,.6));
    for(let i=0;i<N;i++){const a=arc(i),c=arc(i+1);viereck('stein',[[a[0],a[1],t/2],[c[0],c[1],t/2],[c[0],c[1],-t/2],[a[0],a[1],-t/2]],[[0,i*.22],[0,i*.22+.22],[t/2.1,i*.22+.22],[t/2.1,i*.22]],[-(a[0]+c[0])/2,ym-(a[1]+c[1])/2,0],mal(STEIN,.5));}
    for(const s of[1,-1]){const z=s*t/2;for(let i=0;i<N;i++){const a=arc(i),c=arc(i+1);viereck('stein',[[a[0],a[1],z],[c[0],c[1],z],[c[0],h,z],[a[0],h,z]],[[a[0]/2.1,a[1]/2.1],[c[0]/2.1,c[1]/2.1],[c[0]/2.1,h/2.1],[a[0]/2.1,h/2.1]],[0,0,s],STEIN);
        const o=(p,k)=>[p[0]*k,ym+(p[1]-ym)*k,z+s*.06];viereck('stein',[o(a,.99),o(c,.99),o(c,1.3),o(a,1.3)],[[i*.17,0],[i*.17+.16,0],[i*.17+.16,.2],[i*.17,.2]],[0,0,s],mal(HELL,.86+.25*ht(i,s+2,3)));}
      for(const x of[-r-.42,r])kasten('stein',x,0,Math.min(z,z+s*.07),x+.42,ym,Math.max(z,z+s*.07),mal(HELL,.92));}
    if(!opt.schlacht)fluegel(g,1.45);
    if(!opt.schlacht)gatter(g);
    /* Wappen */
    kasten('stein',-.5,h+.5,t/2,.5,h+1.55,t/2+.08,HELL);kasten('putz',-.34,h+.82,t/2+.08,.34,h+1.42,t/2+.11,lin('#7c2a22'));kasten('putz',-.18,h+.64,t/2+.08,.18,h+.82,t/2+.11,lin('#7c2a22'));kasten('putz',-.07,h+.72,t/2+.11,.07,h+1.38,t/2+.13,lin('#c6a24e'));}
  /* ---- Brücke und Zugbrücke über den Halsgraben ---- */
  function bruecke(){const br=P.bruecke,a=br.von,b=br.nach,L=Math.hypot(b[0]-a[0],b[2]-a[2]),g=P.art||P.stufe===2?P.tore[0]:P.tore[P.tore.length-1];
    wo(a[0],a[1],a[2],Math.atan2(b[0]-a[0],b[2]-a[2]),()=>{});
    const ux=(b[0]-a[0])/L,uz=(b[2]-a[2])/L,at=(s,q,y)=>[a[0]+ux*s-uz*q,(lerp(a[1],b[1],s/L))+y,a[2]+uz*s+ux*q],B=br.breite/2;
    for(let s=.15;s<L+.4;s+=.27){const c=mal(ALT,W.zw(.8,1.3));balken3(at(s,-B,-.05),at(s,B,-.05+R(-.012,.012)),.1,c);if(s<br.zugbruecke){balken3(at(s+.12,-B,-.04),at(s+.12,B,-.04),.09,c);}else balken3(at(s+.13,-B,-.05),at(s+.13,B,-.05),.1,c);}
    for(const q of[-B+.2,0,B-.2])balken3(at(.1,q,-.3),at(L+.3,q,-.3),.28,mal(HOLZ,.8));
    for(const q of[-B+.05,B-.05]){balken3(at(br.zugbruecke+.3,q,1.0),at(L,q,1.0),.12,HOLZ);for(let s=br.zugbruecke+.3;s<=L+.1;s+=(L-br.zugbruecke-.3)/4)balken3(at(s,q,-.2),at(s,q,1.05),.15,HOLZ);}
    /* Joche auf Steinsockeln */
    for(const s of[br.zugbruecke+.4,L-2.8]){for(const q of[-B+.25,B-.25]){const p=at(s,q,0),f=hz(p[0],p[2]);kasten('stein',p[0]-.45,f-.6,p[2]-.45,p[0]+.45,f+1.1,p[2]+.45,mal(STEIN,.85));balken3([p[0],f+1,p[2]],[p[0],p[1]-.35,p[2]],.34,HOLZ);}
      const f=hz(at(s,0,0)[0],at(s,0,0)[2]),y=lerp(f+1,a[1],.55)-a[1];balken3(at(s,-B+.25,y),at(s,B-.25,-.5),.16,HOLZ);balken3(at(s,B-.25,y),at(s,-B+.25,-.5),.16,HOLZ);}
    /* Schwungruten und Ketten */
    if(br.zugbruecke)for(const q of[-1.15,1.15]){const k=at(br.zugbruecke,q,.05),dr=at(-.1,q,g.durch+1.3),sp=at(br.zugbruecke*.95,q,g.durch+1.3);balken3(at(-1.6,q,g.durch+.95),sp,.24,HOLZ);
      for(let i=0;i<14;i++){const p=(n)=>[lerp(sp[0],k[0],n),lerp(sp[1],k[1],n),lerp(sp[2],k[2],n)];balken3(p(i/14),p((i+.82)/14),i%2?.05:.085,[1.6,1.5,1.4],'glas');}}
    /* Holzstützmauer am Ende */
    const e=at(L+.2,0,0),f=hz(e[0],e[2]);kasten('stein',e[0]-.6,Math.min(f,e[1])-2.5,e[2]-B-.3,e[0]+.5,e[1]-.12,e[2]+B+.3,mal(STEIN,.9));}
  /* ---- Gebäude ---- */
  function giebelfeld(t,h,hf,m,col){/* Dreieck in der Ebene z=0, Breite t */const s=W.MASS[m];q4(m,[0,h,0],[t,h,0],[t/2,h+hf,0],[t/2,h+hf,0],[[0,h/s],[t/s,h/s],[t/2/s,(h+hf)/s],[t/2/s,(h+hf)/s]],col);}
  /* Satteldach, First entlang der langen Seite b */
  function satteldach(b,t,h,st,col,stroh){const hf=t/2*st;rein(new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(b/2-.2,0,t/2),()=>W.dach(t,b-.4,h,st,{dach:col,holz:ALT,stroh},.5));return hf;}
  function kamin(x,y,z,h){kasten('stein',x-.4,y,z-.4,x+.4,y+h,z+.4,mal(STEIN,.95),'u');kasten('stein',x-.48,y+h,z-.48,x+.48,y+h+.16,z+.48,QUADER);kasten('glas',x-.24,y+h+.16,z-.24,x+.24,y+h+.17,z+.24,[.6,.6,.6]);}
  function palas(g){const b=g.b,t=g.t,h=g.traufe,st=1.38*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const oe=[];
      if(i===0){/* Hofseite: Keller, Saalgeschoss mit Biforien, Kammern */
        const e=2.6;oe.push({x:e,y:3.6,b:1.25,h:2.4,art:'tuer',tief:.6});for(let x=5.6;x<w-2.4;x+=3.1)oe.push({x,y:4.3,b:1.5,h:2.0,art:'bi',tief:.5});for(let x=2.2;x<w-2;x+=3.3)oe.push({x:x+(R()<.3?.3:0),y:h-2.6,b:.75,h:1.2,art:'fen'});for(let x=6.5;x<w-2;x+=4.5)oe.push(SCHARTE(x+.17,1.1,.85));}
      else if(i===2){for(let x=3;x<w-2;x+=4.2)oe.push({x,y:4.6,b:.7,h:1.25,art:'fen'},{x:x+1.6,y:h-2.4,b:.6,h:.9,art:'fen'});for(let x=4;x<w-2;x+=6)oe.push(SCHARTE(x+.1,1.6,.9));}
      else{oe.push({x:w/2-.75,y:4.4,b:1.5,h:2,art:'bi'},{x:w*.2,y:h-2.4,b:.7,h:1.1,art:'fen'},{x:w*.8-.7,y:h-2.4,b:.7,h:1.1,art:'fen'});}
      wand(w,h,oe,i===2?'stein':'putz',i===2?STEIN:PUTZ,0);if(i!==2){kasten('stein',0,3.3,-.02,w,3.5,.09,HELL,'h');}kasten('stein',-.05,h-.18,-.02,w+.05,h+.02,.14,HELL,'h');});
    quader(b,t,.35,h-.2);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);for(const dx of[-.55,.15])oeffnung({x:t/2+dx,y:h+1.2,b:.4,h:1.0,art:'fen',tief:.02},'putz',PUTZ);balken3([0,h,.06],[t/2,h+hf,.06],.22,HELL,'stein');balken3([t,h,.06],[t/2,h+hf,.06],.22,HELL,'stein');kasten('stein',t/2-.14,h+hf-.1,-.3,t/2+.14,h+hf+.75,.14,HELL);});
    satteldach(b,t,h,st,SCHIEFER);
    if(DN===1)kamin(-b*.22,h+hf*.35,-t*.22,hf*.85);if(DN===1)kamin(b*.3,h+hf*.55,0,hf*.62);
    /* steinerne Freitreppe zum Saal */
    const x0=-b/2+2.4,n=20,br=1.5;for(let i=0;i<n;i++){const xa=x0+1.45+(n-1-i)*.3,y=3.6*(i+1)/n;kasten('stein',xa,-.4,t/2,xa+.31,y,t/2+br,mal(STEIN,W.zw(.9,1.12)),'uh');kasten('stein',xa-.02,y-.06,t/2,xa+.32,y,t/2+br+.04,QUADER,'h');}
    kasten('stein',x0-.45,-.4,t/2,x0+1.46,3.6,t/2+br+.1,STEIN,'uh');kasten('stein',x0-.5,3.6,t/2,x0+1.5,3.62,t/2+br+.15,QUADER,'u');kasten('stein',x0-.45,3.6,t/2+br-.1,x0+1.46,4.6,t/2+br+.1,STEIN,'u');kasten('stein',x0-.45,3.6,t/2,x0-.25,4.6,t/2+br,STEIN,'u');
    for(let i=0;i<=4;i++){const x=x0+1.46+i*1.46,y=3.6-i*.9;balken3([x,y,t/2+br],[x,y+1,t/2+br],.1,HOLZ);}balken3([x0+1.46,4.6,t/2+br],[x0+7.3,1.0,t/2+br],.12,HOLZ);}
  function kapelle(g){const b=g.b,t=g.t,h=g.traufe,st=1.35*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const oe=[];if(i===0){oe.push({x:1.2,y:.14,b:1.3,h:2.5,art:'tuer',tief:.5});for(let x=3.8;x<w-1.2;x+=2.4)oe.push({x,y:2.4,b:.65,h:2.2,art:'fen'});}else if(i===2){for(let x=1.8;x<w-1;x+=2.8)oe.push({x,y:2.4,b:.65,h:2.2,art:'fen'});}else if(i===3)oe.push({x:w/2-.45,y:3.6,b:.9,h:1.5,art:'fen'});
      if(i===1){kasten('stein',0,h-.18,-.02,w,h,.1,HELL,'h');return wand(w,h,[],'putz',PUTZ);}wand(w,h,oe,'putz',PUTZ);kasten('stein',-.05,h-.18,-.02,w+.05,h+.02,.14,HELL,'h');
      if(i===0||i===2)for(const x of[.35,w*.55,w-.35]){kasten('stein',x-.28,0,0,x+.28,h*.62,.55,mal(STEIN,.95),'uh');q4('stein',[x-.3,h*.62,.58],[x+.3,h*.62,.58],[x+.3,h*.8,0],[x-.3,h*.8,0],W.UV('stein',.6,1),QUADER);}});
    quader(b,t,.35,h-.2);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);balken3([0,h,.05],[t/2,h+hf,.05],.2,HELL,'stein');balken3([t,h,.05],[t/2,h+hf,.05],.2,HELL,'stein');});
    satteldach(b,t,h,st,ZIEGEL);
    /* Apsis im Osten */
    const r=2.4,N=5,H=h-1.2;for(let i=0;i<N;i++){const p=k=>[b/2+Math.sin(k/N*Math.PI)*r,Math.cos(k/N*Math.PI)*r],a=p(i),c=p(i+1),am=(i+.5)/N*Math.PI,n=[Math.sin(am),0,Math.cos(am)];
      flaeche('putz',[[a[0],-1,a[1]],[c[0],-1,c[1]],[c[0],H,c[1]],[a[0],H,a[1]]],n,PUTZ);dachfeld([b/2,H+2,0],[b/2,H+2,0],[c[0]*1.02+Math.sin((i+1)/N*Math.PI)*.2,H-.05,c[1]*1.14],[a[0]*1.02+Math.sin(i/N*Math.PI)*.2,H-.05,a[1]*1.14],ZIEGEL,i);
      if(i>0&&i<4)wo((a[0]+c[0])/2,2.2,(a[1]+c[1])/2,Math.atan2(n[0],n[2]),()=>{kasten('glas',-.22,0,-.05,.22,1.7,.02,[1,1.05,1.3],'h');kasten('stein',-.34,-.15,-.05,.34,0,.1,HELL);for(const x of[-.3,.22])kasten('stein',x,0,-.05,x+.08,1.7,.06,HELL,'h');kasten('stein',-.34,1.7,-.05,.34,1.9,.07,HELL);});}
    /* Dachreiter mit Glocke */
    const rx=-b/2+1.6,y=h+hf-.3;for(const a of[-.55,.55])for(const c of[-.55,.55])kasten('holz',rx+a-.09,y-.5,c-.09,rx+a+.09,y+1.6,c+.09,HOLZ);for(const yy of[.5,1.45]){seitenrahmen(rx,y+yy,.62);}rohr_an(rx,y+.75,0);walm(rx,y+1.6,0,1.3,1.3,2.2,SCHIEFER,0,.25);}
  function seitenrahmen(x,y,a){for(const s of[-a,a]){kasten('holz',x-a,y,s-.07,x+a,y+.14,s+.07,HOLZ);kasten('holz',x+s-.07,y,-a,x+s+.07,y+.14,a,HOLZ);}}
  function rohr_an(x,y,z){wo(x,y,z,0,()=>rohr('glas',.3,.14,.45,10,[3,2.3,1.2],0,.04));}
  function kemenate(g){const b=g.b,t=g.t,h=g.traufe,st=1.3*DN,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{const eg=[];if(i===0){eg.push({x:1,y:.14,b:1,h:2.05,art:'tuer',rund:1},{x:3,y:1.1,b:.7,h:.9,art:'fen',rund:0},{x:5.4,y:1.1,b:.7,h:.9,art:'fen',rund:0},{x:w-2.4,y:.14,b:1.1,h:2,art:'tuer',rund:0,offen:1});}else if(i!==2)eg.push({x:w/2-.3,y:1.2,b:.6,h:.8,art:'fen',rund:0});
      wand(w,3,eg,'stein',STEIN);
      /* Obergeschoss: Fachwerk */
      const og=h-3,n=Math.max(2,Math.round(w/1.15)),gw=w/n;kasten('holz',-.06,2.94,-.05,w+.06,3.18,.09,HOLZ,'h');kasten('holz',-.06,h-.18,-.05,w+.06,h+.02,.09,HOLZ,'h');
      for(let k=0;k<n;k++){const x0=k*gw,fen=k%2===1&&i!==2;if(fen)wo(x0,3.18,.0,0,()=>{const o=[{x:(gw-.6)/2,y:.75,b:.6,h:.85,art:'fen',rund:0,tief:.2}];wand(gw,og-.36,o,'putz',PUTZ);});else q4('putz',[x0,3.18,0],[x0+gw,3.18,0],[x0+gw,h-.18,0],[x0,h-.18,0],W.UV('putz',gw,og),mal(PUTZ,W.zw(.9,1.08)));}
      for(let k=0;k<=n;k++){const x=klemm(k*gw,.09,w-.09);kasten('holz',x-.09,3.1,-.03,x+.09,h-.1,.04,mal(HOLZ,W.zw(.85,1.15)),'hou');}
      for(let k=0;k<n;k++)if(k%2===0)balken(k*gw+.1,3.2,(k+1)*gw-.1,h-.2,.15,HOLZ);else balken(k*gw,3.82,(k+1)*gw,3.82,.13,HOLZ);});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{giebelfeld(t,h,hf,'putz',PUTZ);for(const f of[.3,.5,.7])balken(t*f,h,t*f,h+hf*(1-Math.abs(f-.5)*2)-.15,.15,HOLZ);balken(0,h,t/2,h+hf,.18,HOLZ);balken(t,h,t/2,h+hf,.18,HOLZ);balken(t*.22,h+hf*.42,t*.78,h+hf*.42,.14,HOLZ);});
    satteldach(b,t,h,st,BRAUN);kamin(-b*.3,h+hf*.2,-t*.18,hf*1.05);
    wo(-b/2+4,0,t/2+.8,0,()=>{W.scheite(0,0,2.4,.9,0);});W.fass(b/2-.6,t/2+.6,.9);W.fass(b/2-1.3,t/2+.55,.8);}
  function stall(g){const b=g.b,t=g.t,h=g.traufe,st=1.05,hf=t/2*st;sockel(g);
    /* Ständerbau mit Bohlenwänden, Fronttüren als Halbtüren */
    const bohle=(x0,x1,y0,y1,z)=>{for(let x=x0;x<x1-.02;x+=.26)kasten('holz',x,y0,z-.09,Math.min(x1,x+.245),y1,z-.04,mal(lin('#76654f'),W.zw(.75,1.2)),'u');};
    seiten(b,t,(i,w)=>{const n=Math.round(w/2.1),gw=w/n;for(let k=0;k<=n;k++)kasten('holz',klemm(k*gw-.11,0,w-.22),0,-.2,klemm(k*gw+.11,.22,w),h,.02,HOLZ,'u');kasten('holz',0,h-.22,-.2,w,h,.04,HOLZ);
      for(let k=0;k<n;k++){const x0=k*gw+.11,x1=(k+1)*gw-.11;if(i===0&&k%2===1){const m=(x0+x1)/2;kasten('glas',m-.6,.14,-.7,m+.6,2.3,-.68,[.55,.45,.35],'hlrou');bohle(x0,m-.6,.1,h-.2,0);bohle(m+.6,x1,.1,h-.2,0);bohle(m-.6,m+.6,2.3,h-.2,0);bohle(m-.6,m+.6,.14,1.25,0);kasten('holz',m-.6,1.25,-.12,m+.6,1.36,0,HOLZ);}
          else{bohle(x0,x1,.1,h-.2,0);balken(x0,.3,x1,h-.4,.13,HOLZ,-.05,.0);}}
      kasten('holz',0,.02,-.2,w,.2,.03,mal(HOLZ,.8));});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.26){const hh=(1-Math.abs(xx+.13-t/2)/(t/2))*hf;kasten('holz',xx,h,-.08,Math.min(t,xx+.245),h+hh,-.03,mal(lin('#76654f'),W.zw(.75,1.2)),'u');}});
    satteldach(b,t,h,st,STROH,g.id==='stall'&&P.stufe===2?0:1);
    wo(0,0,t/2+.9,0,()=>{kasten('holz',-6,.3,0,-3.6,.75,.55,mal(HOLZ,.8));kasten('glas',-5.9,.72,.06,-3.7,.73,.49,[.9,1.3,1.6]);for(const x of[-5.8,-3.9])kasten('holz',x,0,.05,x+.12,.3,.5,HOLZ);heu(4.6,.2,1.1);W.karren(b/2-1.6,.8,1.9,-.22);});}
  function heu(x,z,r){for(let i=0;i<22;i++){const a=i*2.4,q=r*Math.sqrt(i/22);kugel('stroh',x+Math.cos(a)*q,(1-q/r)*r*.55+.1,z+Math.sin(a)*q,.3+.2*ht(i,2,2),[1.0,.86,.52],.7);}}
  function scheune(g){const b=g.b,t=g.t,h=g.traufe,st=1.15,hf=t/2*st;sockel(g);
    seiten(b,t,(i,w)=>{if(i===0){wand(w,h,[{x:w/2-1.6,y:.05,b:3.2,h:3.1,art:'tor',rund:0,tief:.35,offen:1},SCHARTE((1.3)+.11,1.5,0.95),SCHARTE((w-1.6)+.11,1.5,0.95)],'stein',mal(STEIN,.98));kasten('glas',w/2-1.55,.05,-1.6,w/2+1.55,3.1,-1.58,[.45,.35,.25],'hlrou');}else wand(w,h,[SCHARTE((w/2-.12)+.11,1.6,0.95)],'stein',mal(STEIN,.98));});
    quader(b,t,.35,h);
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.28){const hh=(1-Math.abs(xx+.14-t/2)/(t/2))*hf;kasten('holz',xx,h,-.08,Math.min(t,xx+.265),h+hh,-.02,mal(lin('#6f604d'),W.zw(.75,1.2)),'u');}});
    satteldach(b,t,h,st,STROH,1);
    wo(0,0,t/2+.8,0,()=>{heu(-4,.4,1.3);for(const[x,z]of[[3,.1],[3.6,.5],[4.2,0],[3.4,1]])W.sack(x,z,.65);W.rad(5.4,.55,-.45,.55,.1);});}
  function schmiede(g){const b=g.b,t=g.t,h=g.traufe;sockel(g);
    seiten(b,t,(i,w)=>{if(i===0){for(const x of[.12,w/2,w-.12])kasten('holz',x-.12,0,-.24,x+.12,h,0,HOLZ,'u');kasten('holz',0,h-.24,-.26,w,h,.02,HOLZ);balken(.2,h-1,1.1,h-.2,.13,HOLZ,-.2,-.06);balken(w-.2,h-1,w-1.1,h-.2,.13,HOLZ,-.2,-.06);}else wand(w,h,i===2?[]:[{x:w/2-.35,y:1.2,b:.7,h:.8,art:'fen',rund:0}],'stein',STEIN);});
    for(const[x,ry]of[[b/2,Math.PI/2],[-b/2,-Math.PI/2]])wo(x,0,ry>0?t/2:-t/2,ry,()=>{for(let xx=0;xx<t-.05;xx+=.28){const hh=(1-Math.abs(xx+.14-t/2)/(t/2))*t*.45;kasten('holz',xx,h,-.08,Math.min(t,xx+.265),h+hh,-.02,mal(ALT,W.zw(.8,1.2)),'u');}});
    satteldach(b,t,h,.9,ALTZIEGEL);
    /* Esse mit Glut, Amboss, Wassertrog, Kohle */
    kasten('stein',-b/2+.4,0,-t/2+.3,-b/2+2,.9,-t/2+1.5,mal(STEIN,.9),'u');kasten('glas',-b/2+.7,.9,-t/2+.55,-b/2+1.6,.93,-t/2+1.2,[.3,.2,.2]);for(let i=0;i<14;i++)kugel('putz',-b/2+.8+ht(i,1,1)*.7,.95,-t/2+.6+ht(i,2,1)*.5,.06,i%3?[.08,.07,.07]:[2,.55,.08]);
    q4('stein',[-b/2+.4,1.9,-t/2+1.5],[-b/2+2,1.9,-t/2+1.5],[-b/2+1.6,2.9,-t/2+.9],[-b/2+.8,2.9,-t/2+.9],W.UV('stein',1.6,1),mal(STEIN,.8));kamin(-b/2+1.2,2.8,-t/2+.65,3);
    kasten('holz',.2,0,-.3,.65,.55,.15,HOLZ,'u');kasten('glas',.25,.55,-.2,.6,.68,.05,[2,2,2.1]);kasten('glas',.05,.68,-.24,.8,.82,.09,[2.2,2.2,2.3]);kasten('glas',.8,.72,-.15,1.05,.8,0,[2.2,2.2,2.3]);
    kasten('holz',1.3,0,.4,2.5,.55,1,mal(HOLZ,.7),'u');kasten('glas',1.38,.52,.47,2.42,.53,.93,[.8,1.2,1.6]);W.fass(b/2-.4,t/2+.6,.85);for(let i=0;i<5;i++)balken3([-b/2+2.4+i*.18,0,-t/2+.35],[-b/2+2.4+i*.18,1.5,-t/2+.12],.035,[2,1.9,1.8],'glas');}
  function zisterne(g){/* gemauerter Schacht mit Holzdeckel unter Schutzdach */
    rohr('stein',1.45,1.4,.85,14,HELL,1);rohr('stein',1.12,1.12,.85,14,mal(STEIN,.6),1);for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,p=(w,r,y)=>[Math.sin(w)*r,y,Math.cos(w)*r];viereck('stein',[p(a,1.52,.87),p(b,1.52,.87),p(b,1.05,.87),p(a,1.05,.87)],[[0,0],[.3,0],[.3,.2],[0,.2]],[0,1,0],QUADER);}
    for(let x=-1;x<.3;x+=.22)kasten('holz',x,.86,-Math.sqrt(1.1-x*x),x+.21,.92,Math.sqrt(1.1-x*x),mal(HOLZ,W.zw(.8,1.2)));
    for(const x of[-1.8,1.8])for(const z of[-1.8,1.8])kasten('holz',x-.1,-.3,z-.1,x+.1,2.6,z+.1,HOLZ);seitenrahmen(0,2.5,1.85);walm(0,2.65,0,3.8,3.8,1.9,ZIEGEL,0,.4);
    W.korb(1.9,.6,lin('#6b5a3a'),0,.8);}
  function brunnen(g){rohr('stein',1.2,1.15,.9,14,HELL,1);rohr('stein',.9,.9,.9,14,mal(STEIN,.5),1);for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,p=(w,r,y)=>[Math.sin(w)*r,y,Math.cos(w)*r];viereck('stein',[p(a,1.28,.92),p(b,1.28,.92),p(b,.86,.92),p(a,.86,.92)],[[0,0],[.3,0],[.3,.2],[0,.2]],[0,1,0],QUADER);}
    for(const s of[-1,1])kasten('holz',s*1.05-.1,-.2,-.1,s*1.05+.1,2.5,.1,HOLZ);balken3([-1.2,2.05,0],[1.45,2.05,0],.2,HOLZ);balken3([1.45,2.05,0],[1.45,1.65,0],.05,[2,2,2],'glas');balken3([1.45,1.65,0],[1.45,1.65,.3],.05,[2,2,2],'glas');balken3([0,2.0,0],[0,1.2,0],.035,[1.2,1,.7],'stoff');wo(0,.95,0,0,()=>rohr('holz',.16,.19,.3,10,HOLZ,1));walm(0,2.5,0,2.4,1.4,1,ZIEGEL,0,.35);}
  const BAU={palas,kapelle,kemenate,stall,scheune,schmiede,zisterne,brunnen};
  /* Treppe an der Mauerinnenseite, massiv */
  function treppe(tr){const a=tr.von,b=tr.nach,L=Math.hypot(b[0]-a[0],b[2]-a[2]),H=b[1]-a[1],n=Math.max(2,Math.round(H/.2)),ry=Math.atan2(b[0]-a[0],b[2]-a[2]),g=L/n;
    wo(a[0],0,a[2],ry,()=>{for(let i=0;i<n;i++){const zz=i*g,x=Math.sin(ry)*zz+a[0],z=Math.cos(ry)*zz+a[2],y=a[1]+H*(i+1)/n,f=Math.min(hz(x,z),a[1])-.4;kasten('stein',-.55,f,zz,.55,y-.07,zz+g+.01,mal(STEIN,.92+.16*ht(i,4,4)),'u');kasten('stein',-.6,y-.08,zz-.02,.6,y,zz+g+.02,QUADER,'u');}});}
  /* Stützmauern und Brüstung an den Rampen */
  function rampenmauern(){for(const q of P.rampen){if(q.damm)continue;const a=q.von,b=q.nach,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,w=q.breite/2+.25,n=Math.ceil(L/1.2);for(const s of[-1,1])for(let i=0;i<n;i++){const m=(i+.5)/n,x=a[0]+dx*m-uz*w*s,z=a[1]+dz*m+ux*w*s,y=lerp(a[2],b[2],m),aus=P.rohhoehe(a[0]+dx*m-uz*(w+1.3)*s,a[1]+dz*m+ux*(w+1.3)*s),f=Math.min(aus,hz(x,z),y)-.5;if(y-aus<.45||P.tore.some(t=>Math.hypot(t.x-x,t.z-z)<t.b/2+.3))continue;
      wo(x,0,z,Math.atan2(-uz,ux),()=>{const l=L/n/2+.02;kasten('stein',-l,f,-.3,l,y+.3,.3,mal(STEIN,.88+.2*ht(i,s+2,31)),'u');kasten('stein',-l,y+.3,-.34,l,y+.44,.34,QUADER,'u');});}}}
  /* Mensch zum Vergleich: 1,75 m */
  function mensch(x,z,ry,y){wo(x,y==null?hz(x,z):y,z,ry,()=>{const rock=lin(['#6e3a2a','#4f5a44','#6b5a3c','#44505c'][Math.abs(Math.round(x*3+z))%4]),hose=lin('#3d3a34'),haut=lin('#c99573');for(const s of[-.16,.04]){kasten('stoff',s,0,-.07,s+.12,.86,.07,hose);kasten('holz',s-.005,0,-.08,s+.125,.09,.15,mal(HOLZ,.6));}
    wo(0,.76,0,0,()=>rein(new THREE.Matrix4().makeScale(1,1,.66),()=>rohr('stoff',.25,.21,.74,10,rock)));kasten('holz',-.23,1.02,-.16,.23,1.08,.16,mal(HOLZ,.5));
    for(const s of[-1,1]){balken3([s*.23,1.44,0],[s*.33,.86,.02],.1,rock,'stoff');kugel('putz',s*.335,.82,.02,.05,haut);}
    wo(0,1.49,0,0,()=>rohr('putz',.055,.055,.06,8,haut,1));kugel('putz',0,1.625,0,.115,haut,1.08);kugel('stoff',0,1.665,-.012,.12,lin('#4a3524'),.72);});}

  /* ================= Zusammenbau in wenigen Netzen ================= */
  P.ringe.forEach((rg,ri)=>gruppe(100+ri,()=>{const M=rg.mauern;M.forEach((m,i)=>{const vor=M.find(q=>q!==m&&q.nach[0]===m.von[0]&&q.nach[1]===m.von[1]),nach=M.find(q=>q!==m&&q.von[0]===m.nach[0]&&q.von[1]===m.nach[1]);mauer(rg,m,vor,nach);});for(const t of P.treppen)if(t.mauer.startsWith(rg.id+'_'))treppe(t);}));
  gruppe(200,()=>{for(const t of P.tuerme)if(t.id!=='bergfried')(t.form==='rund'?rundturm:eckturm)(t);if(P.art)rand_();});
  gruppe(210,()=>(P.tuerme[0].form==='torhalle'?torhalle:eckturm)(P.tuerme[0]));
  gruppe(220,()=>{for(const g of P.tore)torhaus(g);bruecke();rampenmauern();});
  P.bauten.forEach((g,i)=>gruppe(300+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>BAU[g.art](g))));
  /* Die Bauten zu zwei Netzen verschmelzen spart Zeichenaufrufe */
  const bn=meshes.splice(meshes.length-P.bauten.length),zus=new THREE.BufferGeometry();for(const a of['position','normal','aU','color']){const L=bn.map(m=>m.geometry.attributes[a]),n=L.reduce((s,q)=>s+q.array.length,0),A=new L[0].array.constructor(n);let o=0;for(const q of L){A.set(q.array,o);o+=q.array.length;}zus.setAttribute(a,new THREE.BufferAttribute(A,L[0].itemSize,L[0].normalized));}
  for(const m of bn){G.remove(m);m.geometry.dispose();}const bm=new THREE.Mesh(zus,W.mat);bm.castShadow=bm.receiveShadow=true;G.add(bm);
  /* Kleinteile in den Höfen */
  if(!opt.schlacht&&!P.art)gruppe(400,()=>{const Y=(x,z,f)=>wo(x,hz(x,z),z,0,f);
    if(P.stufe===2){Y(20.5,-2.5,()=>{W.korb(0,0,lin('#7f8a3c'),0,.9);});Y(8,4,()=>W.karren(0,0,.5,.2));Y(23,6,()=>{W.kiste(0,0,.7,.55,.3);W.kiste(.1,.05,.55,.45,.8,.55);W.fass(1,.2);W.fass(1.6,-.3,.9);W.sack(-.8,.3);W.sack(-1,-.2,.6,1);});Y(30,-7,()=>W.scheite(0,0,2.6,1.1,-.35));Y(1,-10,()=>{W.fass(0,0);W.fass(.7,.15,.9);});
      for(const[x,z,a]of[[12,-6,1],[13,-5,3],[10,-8,5],[14,3,2],[2,4,4],[19,8,0]])Y(x,z,()=>W.huhn(0,0,a,lin(a%2?'#6b452c':'#c4b79c')));}
    Y(-37,-9,()=>{W.fass(0,0);W.fass(.75,.1);W.kiste(1.6,0,.6,.5,.2);});Y(-23,-9,()=>{W.kiste(0,0,.8,.5,0);W.sack(1,0);W.sack(.8,.5,.6,1);});Y(-38,14,()=>W.scheite(0,0,2.2,1,1.4));Y(-27,3,()=>W.huhn(0,0,2,lin('#8a4a26')));Y(-10,13,()=>{W.fass(0,0);W.fass(0,.8,.9);W.kiste(.1,-1,.6,.5,.4);});
    for(const t of P.tore){const n=t.n,q=[t.x+n[0]*(t.t/2+.6)-n[1]*(t.breite/2+.9),t.z+n[1]*(t.t/2+.6)+n[0]*(t.breite/2+.9)];if(t.id!=='tor1'&&!t.zugbruecke)Y(q[0],q[1],()=>W.fass(0,0,.8));}
    });gruppe(401,()=>{/* Fahne auf dem Bergfried */
    const bf=P.tuerme[0],fahne=(x,y,z,l)=>{kasten('holz',x-.06,y,z-.06,x+.06,y+l,z+.06,ALT);const N=8;for(let i=0;i<N;i++){const p=k=>[x+k/N*2.3,y+l-.05-k/N*.25,z+Math.sin(k*1.1)*.16*k/N],a=p(i),b=p(i+1);q4('stoff',[a[0],a[1]-1.1,a[2]],[b[0],b[1]-1.1,b[2]],[b[0],b[1],b[2]],[a[0],a[1],a[2]],[[i*.2,0],[i*.2+.2,0],[i*.2+.2,.9],[i*.2,.9]],lin(i<3?'#c6a24e':'#7c2a22'));}};
    fahne(bf.x,bf.boden+bf.hoehe+(P.art?0:2.5+6.8),bf.z,P.art?5:3.2);});
  if(opt.schlacht){const Sg=opt.schlacht;Sg.zu=P.tore.map((g,i)=>gruppe(410+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>{fluegel(g,0);for(const y of[1.1,2.1])kasten('holz',-g.breite/2+.1,y,g.t/2-1.35,g.breite/2-.1,y+.2,g.t/2-1.2,mal(HOLZ,.7));gatter(g);})));
    Sg.auf=P.tore.map((g,i)=>{const m=gruppe(420+i,()=>wo(g.x,g.boden,g.z,g.ry,()=>{fluegel(g,1.35);for(let k=0;k<5;k++)rein(new THREE.Matrix4().makeRotationY(R(0,3)).setPosition(R(-1.2,1.2),.06,R(-g.t/2,g.t/2-1)),()=>kasten('holz',-.7,0,-.12,.7,.07,.12,mal(ALT,.8)));gatter(g);}));m.visible=false;return m;});
    /* Leitern an den Sturmstellen: je drei, oben an der Brustwehr angelehnt */
    Sg.leitern=P.sturm.map((q,i)=>{const m=gruppe(430+i,()=>{const n=q.n,tx=-n[1],tz=n[0],fuss=q.hb+1.75,kopf=q.hb+.12;for(const l of[-2.5,0,2.5]){const a=[q.x+n[0]*fuss+tx*l,0,q.z+n[1]*fuss+tz*l];P.mitDamm=true;a[1]=hz(a[0],a[2])-.1;P.mitDamm=false;const b=[q.x+n[0]*kopf+tx*l,q.oben+1.35,q.z+n[1]*kopf+tz*l],H=b[1]-a[1];for(const s of[-.27,.27])balken3([a[0]+tx*s,a[1],a[2]+tz*s],[b[0]+tx*s,b[1],b[2]+tz*s],.09,HOLZ);for(let y=.35;y<H-.2;y+=.32){const t=y/H,c=[lerp(a[0],b[0],t),a[1]+y,lerp(a[2],b[2],t)];balken3([c[0]-tx*.3,c[1],c[2]-tz*.3],[c[0]+tx*.3,c[1],c[2]+tz*.3],.055,mal(HOLZ,1.1));}}});m.visible=false;return m;});
    /* Breite Holztreppe vom Wehrgang in den Hof */
    gruppe(440,()=>{for(const q of P.sturm){const n=q.n,tx=-n[1],tz=n[0],H=q.oben-q.boden,N=Math.round(H/.24),w=3.0,at=(d,l,y)=>[q.x-n[0]*d+tx*l,y,q.z-n[1]*d+tz*l],d0=q.hb+.5;
      for(let i=0;i<N;i++){const y=q.oben-(i+1)*H/N,d=d0+(i+.5)*q.lauf/N,a=at(d,-w,y-.05),b=at(d,w,y-.05);wo((a[0]+b[0])/2,a[1],(a[2]+b[2])/2,Math.atan2(n[0],n[1]),()=>kasten('holz',-w,-.03,-q.lauf/N*.62,w,.05,q.lauf/N*.62,mal(ALT,W.zw(1.0,1.35))));}
      for(const l of[-w,0,w]){balken3(at(d0-.2,l,q.oben-.35),at(d0+q.lauf,l,q.boden-.1),.24,HOLZ);for(const t of[.05,.4,.72])balken3(at(d0+q.lauf*t,l,q.boden-.3),at(d0+q.lauf*t,l,q.oben-H*t-.3),.2,HOLZ);}
      for(const l of[-w,w]){balken3(at(d0,l,q.oben+.85),at(d0+q.lauf,l,q.boden+.9),.1,HOLZ);for(const t of[0,.33,.66,1])balken3(at(d0+q.lauf*t,l,q.oben-H*t-.2),at(d0+q.lauf*t,l,q.oben-H*t+.95),.1,HOLZ);}}});}
  const figuren=opt.schlacht||P.art?new THREE.Group():gruppe(500,()=>{const bf=P.tuerme[0],g3=P.tore.find(t=>t.id==='tor3');mensch(bf.x-8.2,bf.z+4.8,1.9);mensch(-37.3,4.2,1.2);mensch(g3.x-g3.n[0]*5,g3.z-g3.n[1]*5+.8,1.4);mensch(bf.x-5.7,bf.z+4.1,-1.57,bf.boden+bf.eingang);
    if(P.stufe===2){mensch(19,1.5,-.6);mensch(10,-10.8,.4);mensch(25,-8.4,2.8);mensch(3,7.6,.2);const t2=P.tore[1];mensch(t2.x+t2.n[0]*5.5,t2.z+t2.n[1]*5.5+1,.9);mensch(P.tore[0].x-5,-1,1.6);}
    const br=P.bruecke;mensch((br.von[0]+br.nach[0])/2+2,br.von[2]+.6,-1.4,br.von[1]+.02);});
  figuren.visible=opt.figuren!==false;
  return{meshes,figuren};}

/* Alles in eine Gruppe; weg() gibt den Speicher frei */
function bauen(szene,P,opt={}){const G=new THREE.Group();szene.add(G);const t0=performance.now(),Z={};const z=(k,f)=>{const a=performance.now(),r=f();Z[k]=Math.round(performance.now()-a);return r;};
  z('material',()=>HAUS.werk.mat);z('gelaende',()=>gelaende(P,G));z('felsen',()=>felsen(P,G));z('wasser',()=>wasser(P,G));z('wald',()=>wald(P,G));const b=z('burg',()=>burgbau(P,G,opt));
  let D=0;G.traverse(m=>{if(m.isMesh){const g=m.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;D+=n*(m.isInstancedMesh?m.count:1);}});
  return{gruppe:G,figuren:b.figuren,meshes:b.meshes,dreiecke:D,zeiten:Z,ms:Math.round(performance.now()-t0),weg(){szene.remove(G);G.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}};}

return{plan,pruefen,bauen,texturen,hoehe:(x,z)=>(LETZT||plan()).hoehe(x,z)};})();
if(typeof module!=='undefined')module.exports=BURG;
