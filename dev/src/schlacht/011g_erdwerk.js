/* ====================================================================================================
   Erdwerke, Lagerwege und Lagerleben (31.12., Moritz: „nirgends offene Kanten“). Nur Bild, Regeln bleiben in 011b.
   Wall, Schanze und Palisadensockel sind EIN Netz: Die Strecken werden zu Zügen verkettet, Ecken auf Gehrung,
   jeder Punkt liegt auf dem Gelände, freie Enden laufen rund in den Boden aus. Die Krone ist unregelmäßig.
   ==================================================================================================== */
/* Querschnitt von außen nach innen: [z, Höhe, Boden]; Boden 0 = Soden, 1 = frische Erde, 2 = Grabensohle, 3 = Auslauf ins Gelände, 4 = Gras, 5 = Flechtwerk/Holz, 6 = Bohlen; vierter Wert: andere Farbe.
   Der Wall ist innen ein agger (31.12.): Brustwehr aus Soden, festgetretener Laufweg, geschlossene Erdböschung mit einer Sodenlage, Erde statt Rasen; hier und da ein ausgetretener Aufgang. (Bohlen und Stufen warfen ein Gräten-Muster.) */
const ERDPROFIL={
  wall:[[5.7,-.08,3],[5.1,.28,1],[4.5,.58,1],[4.0,.42,1],[3.4,.03,2],[2.9,.02,2],[2.35,.3,1],[1.95,.34,4],[1.5,1.25,0],[1.1,1.62,0],[.7,1.72,1],[.05,1.7,1],[-.14,1.14,.25,6],[-1.0,1.12,1.4,7],[-1.5,.83,1.4,6],[-1.55,.62,.25,6],[-2.2,.4,1.4,6],[-2.25,.2,.25,6],[-3.1,-.08,3]],
  schanz:[[5.6,-.08,3],[5.0,.3,1],[4.4,.66,1],[3.9,.46,1],[3.25,.02,2],[2.75,.02,2],[2.25,.34,1],[1.9,.38,4],[1.35,1.3,0],[.8,1.62,0],[.25,1.66,1],[-.4,1.52,1],[-.55,1.05,5],[-.8,.55,5],[-1.45,.52,1],[-2.3,-.08,3]],
  palisade:[[3.7,-.08,3],[3.1,.3,1],[2.6,.4,1],[2.15,.04,2],[1.7,.03,2],[1.2,.2,1],[.6,.52,4],[.1,.56,1],[-.5,.45,1],[-1.0,.18,1],[-1.7,-.08,3]]};
const AGGER_TAKT=19,AGGER_BREIT=3.2,AGGER_AB=-1.0,AGGER_FUSS=-3.1;   // Rampen: Abstand, Breite, Beginn und Fuß quer
const erdRausch=(x,z)=>Math.sin(x*.83+z*.37)*.5+Math.sin(x*.29-z*1.31+2.1)*.3+Math.sin(x*2.17+z*1.93)*.2;
function erdwerk(W){
  let mesh=null,mat=null;
  const lin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];};
  function material(){
    mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
    /* Struktur im Programm: Sodenlagen mit Fugen, Schollen und Steine in der Erde, Flecken im Gras, Flechtwerk innen */
    mat.onBeforeCompile=sh=>{
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aE;varying vec3 vE;varying vec3 vEW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;vEW=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vE;varying vec3 vEW;
float eh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
{float m=vE.z,n1=en(vEW.xz*.55),n2=en(vEW.xz*2.6+vEW.y*3.1),n3=en(vEW.xz*9.+vEW.y*7.);float k=.74+.28*n1+.2*n2+.14*n3;
if(m<.5){float r=floor(vE.y/.36+en(vec2(vE.x*.9,0.))*.35),u=vE.x/.82+eh(vec2(r,3.))*.9,fy=fract(vE.y/.36+en(vec2(vE.x*.9,0.))*.35),fx=fract(u);
float in_=step(.1,m),fuge=max(1.-smoothstep(.0,.22,fy),(1.-smoothstep(.0,.1,fx))*(1.-.6*in_));k*=(1.-(.5-.12*in_)*fuge)*(.76+(.48-.26*in_)*eh(vec2(floor(u),r)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.16,.075),smoothstep(.45,.8,n2)*.55+fuge*.35);}
else if(m<2.5){float st=step(m,1.2)+step(1.6,m);k*=1.-(.12+.23*st)*smoothstep(.62,.8,n3);diffuseColor.rgb+=vec3(.08,.07,.055)*st*smoothstep(.83,.9,en(vEW.xz*5.5+31.));if(st<.5){k=mix(.95,k,.8);k*=1.-.22*smoothstep(.66,.8,en(vEW.xz*4.3+vEW.y*5.));diffuseColor.rgb+=vec3(.05,.04,.025)*smoothstep(.74,.84,en(vEW.xz*7.+17.));}}
else if(m>5.5){float b=vE.x/.34+en(vec2(vE.y*3.,0.))*.08,f=fract(b);k*=(.78+.4*eh(vec2(floor(b),7.)))*(1.-.55*(1.-smoothstep(.0,.16,f)));k*=.92+.16*en(vec2(vE.x*2.,vE.y*22.));}
else if(m>4.5){float w=sin(vE.x*11.+sin(vE.y*26.)*1.4);k*=.8+.3*smoothstep(-.3,.6,w)*step(.25,fract(vE.y*7.));}
else if(m>3.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.11,.05),smoothstep(.52,.75,n2*.6+n1*.4));}
diffuseColor.rgb*=k;}`);};
  }
  function bauen(){
    if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null;}
    const SEGE=W.seg.filter(s=>ERDPROFIL[s.t]);if(!SEGE.length)return;
    if(!mat)material();
    const boden=lin(GKL==='wueste'?0x987e56:GKL==='steppe'?0x7c6a42:GKL==='schnee'?0xa8aaac:0x6e643a),gras=lin(GKL==='wueste'?0x857548:GKL==='steppe'?0x716838:GKL==='schnee'?0xa8acae:0x596230);
    const FARBE=[lin(GKL==='wueste'?0xa08a5c:GKL==='schnee'?0x8e9088:0x55522a),lin(0x765633),lin(0x3f2c19),boden,gras,lin(0x5c4630),lin(0x6b4a29),lin(0x7e5c37),lin(0x8a683f),lin(0xa5834f)];   // 6 Soden innen, 7 festgetretene Erde, 8 Rampe
    const P=[],C=[],E=[],I=[],VOR=[],NACH=[];
    const key=(t,x,z)=>t+':'+Math.round(x*4)+':'+Math.round(z*4);
    const nach=new Map(),vor=new Map();for(const s of SEGE){nach.set(key(s.t,s.ax,s.az),s);vor.set(key(s.t,s.bx,s.bz),s);}
    const anschluss=(x,z)=>W.seg.some(q=>!ERDPROFIL[q.t]&&(q.t==='tor'||q.t==='reiter')&&(Math.hypot(q.ax-x,q.az-z)<.6||Math.hypot(q.bx-x,q.bz-z)<.6));
    const fertig=new Set();
    for(const s0 of SEGE){if(fertig.has(s0))continue;
      let s=s0;const seen=new Set([s]);for(;;){const q=vor.get(key(s.t,s.ax,s.az));if(!q||seen.has(q)||fertig.has(q))break;seen.add(q);s=q;}
      const Z=[];while(s&&!fertig.has(s)){fertig.add(s);Z.push(s);s=nach.get(key(s.t,s.bx,s.bz));}
      zug(Z);}
    function zug(Z){
      const erst=Z[0],letzt=Z[Z.length-1],rund=Z.length>2&&Math.hypot(erst.ax-letzt.bx,erst.az-letzt.bz)<.4,prof=ERDPROFIL[erst.t];
      const ende=(x,z)=>anschluss(x,z)?{T:1.3,V:.9}:{T:4.2,V:2.2};
      const A=rund?null:ende(erst.ax,erst.az),B=rund?null:ende(letzt.bx,letzt.bz);
      /* Gehrungsebene an einem Knick: Normale = Winkelhalbierende der Richtungen */
      const ebene=(x,z,a,b)=>{if(!a||!b)return null;let mx=a.ux+b.ux,mz=a.uz+b.uz;const l=Math.hypot(mx,mz);if(l<.25)return null;return{x,z,mx:mx/l,mz:mz/l};};
      let lauf=0;
      for(let k=0;k<Z.length;k++){const s=Z[k],pre=k?Z[k-1]:rund?letzt:null,fol=k<Z.length-1?Z[k+1]:rund?erst:null;
        const E0=ebene(s.ax,s.az,pre,s),E1=ebene(s.bx,s.bz,s,fol),u0=pre?0:-A.V,u1=s.lg+(fol?0:B.V),n=Math.max(2,Math.ceil((u1-u0)/.7));
        const basis=P.length/3,M=prof.length;
        for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,cx=s.ax+s.ux*u,cz=s.az+s.uz*u;
          /* f: Höhe des Zugs an dieser Stelle (freie Enden und Breschen) */
          let f=1,br=1;
          if(!pre){const t=Math.max(0,Math.min(1,(u+A.V)/(A.T+A.V)));f*=Math.sin(t*PI/2);br*=.35+.65*Math.sin(t*PI/2);}
          if(!fol){const t=Math.max(0,Math.min(1,(s.lg+B.V-u)/(B.T+B.V)));f*=Math.sin(t*PI/2);br*=.35+.65*Math.sin(t*PI/2);}
          /* niedergetreten Stufe um Stufe; an der Naht zweier beschädigter Stücke der Mittelwert, neben einem heilen der heile Wert */
          const stand=q=>q.tot?1:[0,.14,.34,.55][q.stufe|0],mein=stand(s),naht=o=>{const q=stand(o);return q&&mein?(q+mein)/2:Math.min(q,mein);};
          let tot=mein;if(pre&&u<1.8)tot+=(naht(pre)-mein)*(1-Math.max(0,u)/1.8);if(fol&&s.lg-u<1.8)tot+=(naht(fol)-mein)*(1-Math.max(0,s.lg-u)/1.8);
          f*=1-.72*tot;
          /* ausgetretener Aufgang: hier ist aus den Stufen eine Erdrampe geworden */
          const rampe=prof===ERDPROFIL.wall&&u>.6&&u<s.lg-.6&&((lauf+u+4)%AGGER_TAKT)<AGGER_BREIT;
          for(let j=0;j<M;j++){let[z,h,m,fc]=prof[j];const innen=prof===ERDPROFIL.wall&&z<0;
            if(rampe&&z<AGGER_AB){h=Math.max(-.08,1.1*(1-(AGGER_AB-z)/(AGGER_AB-AGGER_FUSS-.3)));m=1.4;const q=Math.abs(((lauf+u+4)%AGGER_TAKT)/AGGER_BREIT-.5);fc=q<.3?9:8;z=AGGER_AB+(z-AGGER_AB)*1.65;}   // in der Mitte hell ausgetreten
            const wx=cx-s.uz*z,wz=cz+s.ux*z,r=erdRausch(wx,wz),r2=erdRausch(wz*1.7+9,wx*1.7);
            const hoch=h>.25?h*(1+(innen?.006:h>1?.13:.06)*r+(innen?.006:.03)*r2):h;
            let zz=(z+(m===3?.55*r2:(innen?.04:.14)*r2))*br;
            let x=cx-s.uz*zz,y_=cz+s.ux*zz;
            for(const[e,vz]of[[E0,1],[E1,-1]]){if(!e)continue;const d=(x-e.x)*e.mx+(y_-e.z)*e.mz,am=vz>0?i===0:i===n;
              if(am||d*vz<0){const q=s.ux*e.mx+s.uz*e.mz;x-=s.ux*d/q;y_-=s.uz*d/q;}}
            const hh=hoch>0?hoch*f:hoch;
            VOR.push(i?basis+(i-1)*M+j:basis+j);NACH.push(basis+Math.min(n,i+1)*M+j);
            P.push(x,H(x,y_)+hh+(f<.02&&hh>0?-.05:0)-.02,y_);
            let c=FARBE[fc!=null?fc:m===6?9:m];if(m===1&&r2>.45&&!innen)c=FARBE[4];if(tot>.1){const q=Math.min(1,tot*1.6),e=FARBE[5];c=[c[0]+(e[0]-c[0])*q,c[1]+(e[1]-c[1])*q,c[2]+(e[2]-c[2])*q];}if(f<.55&&m!==2){const q=1-f/.55;c=[c[0]+(boden[0]-c[0])*q,c[1]+(boden[1]-c[1])*q,c[2]+(boden[2]-c[2])*q];}
            C.push(c[0],c[1],c[2]);E.push(lauf+u,0,tot>.3?1:m);}
          /* Bogenlänge quer, für die Sodenlagen */
          let v=0;const o=basis*3+i*M*3;for(let j=M-2;j>=0;j--){v+=Math.hypot(P[o+j*3]-P[o+j*3+3],P[o+j*3+1]-P[o+j*3+4],P[o+j*3+2]-P[o+j*3+5]);E[(basis+i*M+j)*3+1]=v;}
          if(i&&!W.nass(cx,cz))for(let j=0;j<M-1;j++){const a=basis+(i-1)*M+j,b=basis+i*M+j;I.push(a,b+1,a+1,a,b,b+1);}}
        lauf+=s.lg;}
    }
    /* getrennte Ecken je Fläche: harte Sodenkanten und ein Material je Band */
    const n=I.length,PP=new Float32Array(n*3),CC=new Uint8Array(n*3),EE=new Float32Array(n*3),NN=new Float32Array(n*3),va=new THREE.Vector3(),vb=new THREE.Vector3();
    // Normalen: längs weich, quer mit Kanten je Band (sonst zerfällt die Krone in Dreiecke)
    
    for(let i=0;i<n;i++){const o=I[i]*3,q=I[i-i%6+2]*3;for(let k=0;k<3;k++){PP[i*3+k]=P[o+k];CC[i*3+k]=Math.min(255,Math.round(C[o+k]*255));}EE[i*3]=E[o];EE[i*3+1]=E[o+1];EE[i*3+2]=E[q+2];
      const v=I[i],t=i%6,quer=t===1||t===2||t===5?v-1:v,w0=quer,w1=quer+1;
      va.set(P[NACH[v]*3]-P[VOR[v]*3],P[NACH[v]*3+1]-P[VOR[v]*3+1],P[NACH[v]*3+2]-P[VOR[v]*3+2]);vb.set(P[w1*3]-P[w0*3],P[w1*3+1]-P[w0*3+1],P[w1*3+2]-P[w0*3+2]);va.cross(vb).normalize();NN[i*3]=va.x;NN[i*3+1]=va.y;NN[i*3+2]=va.z;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(PP,3));g.setAttribute('color',new THREE.BufferAttribute(CC,3,true));g.setAttribute('aE',new THREE.BufferAttribute(EE,3));g.setAttribute('normal',new THREE.BufferAttribute(NN,3));
    mesh=new THREE.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=false;/* die Schatten der Pfähle legten ein Gitter über die Böschung */mesh.frustumCulled=false;scene.add(mesh);
  }
  return{bauen,weg(){if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null;}if(mat){mat.dispose();mat=null;}lagerWegeWeg();werkZeichenWeg();},stand:()=>mesh?mesh.geometry.attributes.position.count/3:0};
}
/* Welches Bauteil steht an dieser Stelle einer Strecke */
function fwVariante(s,i){
  const k=i+s.i;
  if(s.t==='wagen'){const ep=fwEpoche(s.seite),steppe=W_TYP()==='jurten';return(ep>=2&&!steppe?'kampfwagen':'planwagen')+['','2','3'][k%3];}
  if(s.t==='palisade')return'palisade'+['','2','3'][k%3];
  if(s.t==='wall'||s.t==='zaun'||s.t==='schanz')return s.t+(k%2?'2':'');
  return s.t;
}
const W_TYP=()=>FWK&&FWK.lager?FWK.lager.typ:'';
/* Geschlossene Ecken: dicke Eckstämme an Knicken und freien Enden der Palisade, Schanzkörbe am Ende der Schanzen am Tor */
function fwEcken(W,setze){
  const M=new Map(),key=(x,z)=>Math.round(x*4)+':'+Math.round(z*4);
  for(const s of W.seg)if(s.t==='palisade'||s.t==='wall')for(const[x,z]of[[s.ax,s.az],[s.bx,s.bz]]){const k=key(x,z);let L=M.get(k);if(!L)M.set(k,L={x,z,s:[]});L.s.push(s);}
  for(const q of M.values()){const[a,b]=q.s;if(q.s.length>1&&Math.abs(a.ux*b.ux+a.uz*b.uz)>.99)continue;if(W.nass(q.x,q.z))continue;
    if(a.t==='palisade'||q.s.length===1)setze('eckpfosten',q.x,q.z,(q.x*7+q.z)%3);}
  /* Aushub in Haufen vor den Gräben */
  for(const s of W.seg)if(s.t==='wall'||s.t==='schanz')for(let u=2;u<s.lg;u+=3.7){const j=erdRausch(s.ax+u,s.az),x=s.ax+s.ux*u-s.uz*(5.0+j*.5),z=s.az+s.uz*u+s.ux*(5.0+j*.5);if(!W.nass(x,z))setze('scholle',x,z,Math.atan2(-s.uz,s.ux),.9+j*.3,undefined,H(x,z)+.18);}
}
/* ---- Ausgetretene Wege und Matsch: ein Netz knapp über dem Boden, weiche und zerfranste Ränder ---- */
let LWEGE=null;
function lagerWegeWeg(){if(LWEGE){scene.remove(LWEGE);LWEGE.geometry.dispose();LWEGE.material.dispose();LWEGE=null;}}
function lagerWege(wege,flecken){
  lagerWegeWeg();
  const P=[],C=[];
  const lin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];};
  const weg=lin(GKL==='schnee'?0x7a7268:0x745636),matsch=lin(0x45321f);
  const v=(x,z,c,a,h)=>{P.push(x,H(x,z)+h,z);C.push(c[0],c[1],c[2],a);};
  /* Band a->b, Breite br, quer fünf Spuren (zwei Radspuren) */
  for(const[ax,az,bx,bz,br]of wege){const lg=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/lg,uz=(bz-az)/lg,n=Math.ceil(lg/1.4),Q=[[-1,0,weg],[-.62,.8,weg],[-.4,1,matsch],[-.15,.7,weg],[.15,.7,weg],[.4,1,matsch],[.62,.8,weg],[1,0,weg]];
    const p=(i,k)=>{const u=lg*i/n,x=ax+ux*u,z=az+uz*u,w=br/2*(1+.18*erdRausch(x*.6,z*.6)),q=Q[k][0]*w+.35*erdRausch(x*.21,z*.21),rand=Math.min(1,Math.min(u,lg-u)/3);return[x-uz*q,z+ux*q,Q[k][2],Q[k][1]*rand*.85];};
    for(let i=0;i<n;i++)for(let k=0;k<Q.length-1;k++){const a=p(i,k),b=p(i+1,k),c=p(i+1,k+1),d=p(i,k+1);for(const t of[a,c,b,a,d,c])v(t[0],t[1],t[2],t[3],.07);}}
  for(const[x,z,r,st]of flecken){const n=14,p=(i,q)=>{const w=i/n*TAU,rr=r*q*(1+.35*erdRausch(x+i*2.3,z+i));return[x+Math.cos(w)*rr,z+Math.sin(w)*rr];};
    for(let i=0;i<n;i++){const a=p(i,.55),b=p(i+1,.55),c=p(i+1,1),d=p(i,1);v(x,z,matsch,st,.09);v(b[0],b[1],matsch,st*.8,.09);v(a[0],a[1],matsch,st*.8,.09);
      for(const[t,al]of[[a,st*.8],[b,st*.8],[c,0],[a,st*.8],[c,0],[d,0]])v(t[0],t[1],matsch,al,.09);}}
  if(!P.length)return;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));
  const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  const m=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLW=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLW;float wh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>','#include <color_fragment>\n{float a=wn(vLW.xz*.9),b=wn(vLW.xz*3.7);diffuseColor.a*=clamp(a*1.3+b*.6-.25,0.,1.);diffuseColor.rgb*=.8+.4*b;}');};
  LWEGE=new THREE.Mesh(g,m);LWEGE.renderOrder=1;LWEGE.receiveShadow=true;LWEGE.frustumCulled=false;scene.add(LWEGE);
}
/* ---- Leben im Lager: Wege, Matsch an Toren, Feuern und Pferdeleinen, Gerät in den Gassen ---- */
function lagerLeben(W,typ,P,deko,rn){
  const{HW,D}=W.lager,w=HW,wege=[],fl=[],weg=(a,b,c,d,br)=>{const p=P(a,b),q=P(c,d);if(!W.nass((p[0]+q[0])/2,(p[1]+q[1])/2))wege.push([p[0],p[1],q[0],q[1],br]);},fleck=(x,d,r,st=.75)=>{const p=P(x,d);if(!W.nass(p[0],p[1]))fl.push([p[0],p[1],r,st]);};
  /* Hauptgasse vom vorderen zum hinteren Tor und Querstraße */
  const quer=typ==='redoute'?D-22:D-23;
  weg(0,typ==='redoute'?22:-9,0,D+8,typ==='castrum'?7:5.5);weg(-w+3,quer,w-3,quer,typ==='castrum'?6:4.5);
  if(typ==='castrum'){weg(-w+4,4,w-4,4,3.5);weg(-w+4,D-3.5,w-4,D-3.5,3);weg(-w+4,4,-w+4,D-4,3);weg(w-4,4,w-4,D-4,3);}
  else{weg(-w*.45,quer,-w*.62,3,3);weg(w*.45,quer,w*.62,3,3);}
  if(typ!=='redoute'){fleck(0,2,7);fleck(0,D-2,6);}
  for(const q of[-1,1]){fleck(q*(w-3.6),D-13,6,.85);for(let i=0;i<5;i++)fleck(q*(6+rn()*(w-14)),D-4-rn()*18,2+rn()*3,.45);for(const x of[w*.3,w*.72])fleck(q*x,D-24,3,.6);
    for(let i=0;i<9;i++)fleck(q*(5+rn()*(w-10)),4+rn()*(D-8),2.5+rn()*4,.3+rn()*.25);}
  lagerWege(wege,fl);
  /* Gerät: an der Querstraße und in den Winkeln, nie in den Toren */
  const rom=typ==='castrum',ost=typ==='asien';
  for(const q of[-1,1]){
    for(const x of[.14,.42,.64,.86])deko(rom?'schilde':'waffen',q*w*x+(rn()-.5)*2,D-21,rom?0:rn()*TAU);
    deko('faesser',q*(w*.24),D-25.5,rn()*TAU);deko('faesser',q*(w-7),D-4.5,rn()*TAU);
    deko('kisten',q*(w*.56),D-25.3,rn()*.5);deko('kisten',q*9.5,D-3.6,rn()*TAU);
    for(const x of[.36,.78])deko('kessel',q*w*x,D-22.8+(rn()-.5),rn()*TAU);
    deko('karren',q*(w-7),D-18,q*.3+PI/2);deko('holz',q*(w*.83),D-3,rn()*.4);
    if(typ!=='wagenburg')deko('pflock',q*(w-7.5),D-9,PI/2);
    deko(ost?'faesser':'pflock',q*w*.55,D-28,0);}
}
