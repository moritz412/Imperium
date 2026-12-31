/* ====================================================================================================
   2  GELÄNDE, BEWUCHS, HIMMEL  (Höhenfeld 648 × 540 m; alles ab hier ist reine Darstellung, nur H/grad/WF wirken ins Spiel)
   ==================================================================================================== */
const HX=[324,352,384][GROSSE],HZ=[270,296,328][GROSSE],GNX=HX+1,GNZ=HZ+1;       // Höhenraster: 2-m-Punkte von −HX..HX / −HZ..HZ
const UWT={value:0};                        // Wind-/Wolkenzeit (Sekunden, echte Zeit)
const sst=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
function hash2(i,j){let h=Math.imul(i,0x27d4eb2d)^Math.imul(j+0x3c6ef372,0x165667b1);h=Math.imul(h^(h>>>15),0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;}
function vn(x,z){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  return hash2(i,j)*(1-u)*(1-v)+hash2(i+1,j)*u*(1-v)+hash2(i,j+1)*(1-u)*v+hash2(i+1,j+1)*u*v;}
function vnp(x,z,p){const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const i0=((i%p)+p)%p,i1=(i0+1)%p,j0=((j%p)+p)%p,j1=(j0+1)%p;
  return hash2(i0,j0)*(1-u)*(1-v)+hash2(i1,j0)*u*(1-v)+hash2(i0,j1)*(1-u)*v+hash2(i1,j1)*u*v;}
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* Gelände aus der Provinz (I6, 31.10.): OPT.gelaende={typ:'plain'|'rough'|'mountain', klima:'mittelmeer'|'steppe'|'wueste'|'wald'|'schnee', saat, kueste}. Fehlt es: unverändertes Gelände der Testschlacht. */
/* Wetter (R4, 31.10.): OPT.gelaende.wetter bzw. OPT.wetter = 'klar'|'regen'|'nebel'|'schnee'|'hitze'; ohne Angabe 'klar' = unverändert.
   Regen: Fernkampf-Treffer ×0,7, Reichweite ×0,85, weicher Boden (28.12.): Tempo ×0,9, Ansturm ×0,7, Kugeln prallen nicht weiter · Nebel: Fernkampf nur ≤ 60 m, Feindbanner nur ≤ 90 m (vom nächsten eigenen Trupp) · Schnee: Tempo ×0,85 · Hitze: Ermüdung ×1,5 */
const WETTER_LISTE=['klar','regen','nebel','schnee','hitze'];
const WET=(OPT.gelaende&&WETTER_LISTE.includes(OPT.gelaende.wetter))?OPT.gelaende.wetter:WETTER_LISTE.includes(OPT.wetter)?OPT.wetter:'klar';
/* Nachtschlacht (26.12.2026, Highlight 3): GEL.nacht={von:0|1} – Seite, die im Dunkeln angreift. Fernkampf nur bis 75 m und ungenauer, fremde Banner erst ab 100 m; der Überraschte beginnt mit weniger Mut und braucht, bis er steht. */
const NACHT=OPT.gelaende&&OPT.gelaende.nacht||OPT.nacht||null;
const NASS=WET==='regen',WTEMPO=WET==='schnee'?.85:NASS?.9:1,WANST=NASS?.7:WET==='schnee'?.85:1,WFATK=WET==='hitze'?1.5:1,WFERN=(WET==='regen'?.7:1)*(NACHT?.75:1),WREICH=WET==='regen'?.85:1,WSICHT=WET==='nebel'?60:NACHT?75:1e9,WBANN=WET==='nebel'?90:NACHT?100:1e9;
const WET_TEXT={regen:'Regen: Geschosse schwächer und kürzer. Der weiche Boden bremst Truppen und Ansturm, Kanonenkugeln prallen nicht weiter.',nebel:'Nebel: Fernkampf nur auf kurze Entfernung, Feinde schwer zu sehen.',schnee:'Schnee: Heere marschieren langsamer.',hitze:'Hitze: Die Truppen ermüden schneller.'};
const NACHT_TEXT=()=>NACHT.von===0?'Nacht: Der Feind schläft noch. Triff ihn, bevor er steht. Schützen sehen nicht weit.':'Nacht: Sie kommen im Dunkeln. Schützen sehen nicht weit.';
function wetterWerte(w){   // Kopie der Einheitenwerte mit Wettereinfluss (Tempo, Reichweite)
  if(WTEMPO===1&&WREICH===1)return w;
  const o=Object.assign({},w);if(WTEMPO!==1){o.walk=w.walk*WTEMPO;o.run=w.run*WTEMPO;}
  if(WREICH!==1&&w.fern)o.fern=Object.assign({},w.fern,{reich:w.fern.reich*WREICH});if(WREICH!==1&&w.muske)o.muske=Object.assign({},w.muske,{reich:w.muske.reich*WREICH});return o;
}
const GEL=OPT.gelaende||null,GKL=GEL&&GEL.klima||'mittelmeer',GTYP=GEL&&GEL.typ||'plain',GSAAT=GEL?((GEL.saat|0)>>>0):0;
const KV=({mittelmeer:{b:1,olive:1,busch:1,stein:1,gras:1},steppe:{b:.3,olive:.2,busch:.55,stein:.8,gras:.8},wueste:{b:.04,olive:0,busch:.1,stein:2.4,gras:.12},
  wald:{b:1,olive:0,busch:1,stein:.7,gras:1},gemaessigt:{b:1,olive:0,busch:.9,stein:.45,gras:1.1},schnee:{b:.8,olive:0,busch:.4,stein:1.2,gras:.3}})[GKL]||{b:1,olive:1,busch:1,stein:1,gras:1};
const FLO=GEL&&GEL.flora||'';   // Pflanzenwelt außerhalb Europas (22.12.): 'tropen'/'palme' = Palmen statt Zypressen, 'bambus' = Ostasien, 'karg' = weder Zypressen noch Oliven
if(FLO&&FLO!=='palme')KV.olive=0;
const rnd=mulberry(20261030+GSAAT*7919);
/* Fluss mit Furten (31.10.) und Brücken (28.12.): OPT.gelaende.fluss={z,fords:[x1,x2],bruecken:[x3],stil:'holz'|'stein'} · quer zwischen den Heeren, leicht geschwungen, 12 m breit; Furten 16 m.
   Brücke: 5 m breit, trocken und schnell, aber eine Engstelle (Regel „Enge“ greift von selbst). FLU.fords enthält alle Übergänge, FLU.br[k] sagt, welche davon Brücken sind. Ohne Angabe: kein Fluss. */
const FLU=GEL&&!GEL.hinterhalt&&GEL.fluss&&!(GEL.mauer&&GEL.mauer.sturm)?(function(F){const b=(F.bruecken||[]).map(Number),f=(F.fords&&F.fords.length?F.fords:b.length?[]:[-60,60]).map(Number);return{z:+F.z||0,fords:f.concat(b),br:f.map(()=>false).concat(b.map(()=>true)),nb:b.length,holz:F.stil==='holz'};})(GEL.fluss):null;
const FLHW=6,FLWB=5.4,FLFW=8,FLWL=.32,BRB=2.5,BRL=9,FLP1=(GSAAT*.37)%6.28,FLP2=(GSAAT*.61)%6.28;   // halbe Breite · Sperrbreite (Tiefwasser) · halbe Furtbreite · Wasserhöhe · Brücke: halbe Breite der Bahn, halbe Länge
function flussZ(x){return FLU.z+4*Math.sin(x*.022+FLP1)+1.5*Math.sin(x*.057+FLP2);}
const ueB=k=>FLU.br[k]?BRB:FLFW;   // halbe Breite des Übergangs
function fordS(x){let s=0;for(let k=0;k<FLU.fords.length;k++){if(FLU.br[k])continue;const v=1-sst(5,8.5,Math.abs(x-FLU.fords[k]));if(v>s)s=v;}return s;}
function flussHoehe(x,z,h){   // Flussbett als Senke, Ufer eben; in der Furt nur eine flache Mulde
  const a=Math.abs(z-flussZ(x));if(a>FLHW+16)return h;
  const rw=1-sst(235,275,Math.abs(x)),w=(1-sst(FLHW+2,FLHW+16,a))*rw;
  h+=(.6-h)*w;
  return h-(1-sst(FLHW*.6,FLHW,a))*rw*(1.6-1.2*fordS(x));
}
let _fx=0,_fz=0;
let BRAN=false;   // erst wenn die Brücken stehen, tragen sie auch (vorher würde das Gelände darüber gezogen)
const brWoelb=t=>.6+(FLU.holz?.55:.95)*(1-(t/BRL)*(t/BRL));   // Höhe der Bahn, t = Abstand von der Flussmitte
function brueckeH(x,z){   // Höhe der Brückenbahn oder -99
  for(let k=0;k<FLU.fords.length;k++)if(FLU.br[k]&&Math.abs(x-FLU.fords[k])<BRB+.4){const t=Math.abs(z-flussZ(FLU.fords[k]));if(t<BRL)return brWoelb(t);}
  return-99;
}
function aufBruecke(x,z){return!!FLU&&FLU.nb>0&&brueckeH(x,z)>-9;}
function fordNah(x){let b=FLU.fords[0],bd=1e9;for(let k=0;k<FLU.fords.length;k++){const d=Math.abs(x-FLU.fords[k]);if(d<bd){bd=d;b=FLU.fords[k];}}return b;}
function imFurt(x,z){   // steht in einer Furt (Flussband, Furtstreifen)
  if(!FLU||Math.abs(z-flussZ(x))>FLHW+1)return false;
  for(let k=0;k<FLU.fords.length;k++)if(!FLU.br[k]&&Math.abs(x-FLU.fords[k])<FLFW)return true;return false;
}
function furtK(x,z){return FLU&&imFurt(x,z)?.5:1;}   // Tempo in der Furt ×0,5
function furtZiel(sx,sz,tx,tz){   // Fluss zwischen Standort und Ziel: Zwischenpunkt an der nächsten Furt (erst Einstieg, in der Furt Ausstieg) -> _fx,_fz
  const a=sz-flussZ(sx),b=tz-flussZ(tx),sa=a>=0?1:-1,sb=b>=0?1:-1,aa=a<0?-a:a;
  let best=fordNah(sx),hw=ueB(FLU.fords.indexOf(best));
  if(sa!==sb){let bd=1e9;for(let k=0;k<FLU.fords.length;k++){const f=FLU.fords[k],d=Math.abs(sx-f)+Math.abs(f-tx);if(d<bd){bd=d;best=f;hw=ueB(k);}}}
  else if(!(aa<FLHW+1&&Math.abs(sx-best)<(hw<FLFW?hw+.5:FLFW+1.5)))return false;   // gleiche Seite: nur in der Furt selbst zum Ausstieg
  const eng=hw<FLFW,lm=eng?BRB-.6:5.5,dx=sx-best,lat=(dx<-lm?-lm:dx>lm?lm:dx)*(eng?.9:.6),col=Math.abs(dx)<(eng?hw-.1:FLFW-1)&&aa<FLHW+7;
  if(sa!==sb&&!col){_fx=best+lat;_fz=flussZ(_fx)+sa*(FLHW+5);}   // zum Einstieg
  else{_fx=best+lat;_fz=flussZ(_fx)+sb*(FLHW+6);}                // durch die Furt zum Ausstieg
  return true;
}
function flussPush(x,z,pad){   // Punkt aus dem Tiefwasser auf das nähere Ufer schieben (Furtstreifen frei) -> _hx,_hz
  _hx=x;_hz=z;if(!FLU)return false;
  const r=flussZ(x),dz=z-r,a=dz<0?-dz:dz,wb=FLWB+pad;
  if(FLU.nb&&!pad&&a<BRL-1.2)for(let k=0;k<FLU.fords.length;k++)if(FLU.br[k]){   // Brüstung: hält auf der Bahn, von außen kommt niemand seitlich hinauf
    const f=FLU.fords[k],q=x-f,b=q<0?-q:q;if(b<BRB)return false;if(b<BRB+(a<FLWB-.8?1.3:.35)){_hx=f+(q<0?-1:1)*(BRB-.05);return true;}if(a>=FLWB&&b<BRB+.8){_hx=f+(q<0?-1:1)*(BRB+.8);return true;}}
  if(a>=wb)return false;
  for(let k=0;k<FLU.fords.length;k++)if(Math.abs(x-FLU.fords[k])<ueB(k))return false;
  _hz=r+(dz<0?-1:1)*wb;return true;
}
/*BURG>*/
/* Kopie von dev/proto/burg.js (Quelle dort), eingesetzt mit dev/proto/burg_einsetzen.py */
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
/* Volk ('fr'|'en', 31.12.): runde Türme beiderseits jedes Tors, in Frankreich mit Kegeldächern. Sie stehen in P.tuerme, damit Sperrflächen und Wehrgang dazu passen. */
function torTuerme(P,volk){P.volk=volk;const fr=volk==='fr';for(const g of P.tore){const n=g.n,l=g.b/2+.5,a=g.t/2-.6;for(const s of[-1,1])P.tuerme.push({id:'tf_'+g.id+s,name:'Torturm',x:+(g.x+n[1]*l*s+n[0]*a).toFixed(2),z:+(g.z-n[0]*l*s+n[1]*a).toFixed(2),
    form:'rund',r:fr?2.1:2.4,boden:g.boden,hoehe:+(g.hoch+(fr?1.6:.8)).toFixed(1),dach:fr?'kegel':'zinnen'});}
  if(!fr){const k=P.tuerme[0];if(k.form==='torhalle')k.ecken=1;}}
function plan(o={}){
  if(o.art&&ART[o.art]){const P=planArt(o);if(o.volk==='en'&&o.art==='ring')torTuerme(P,'en');return P;}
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
  if(o.volk==='fr'){for(const t of P.tuerme){if(t.id==='kt_sw'){t.form='rund';t.r=3.8;t.dach='kegel';delete t.b;delete t.t;}if(t.id!=='bergfried')t.dach='kegel';}torTuerme(P,'fr');}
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

