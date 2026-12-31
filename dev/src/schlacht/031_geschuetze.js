/* ==== Geschütze (24.12. neu): Balliste, Onager, Blide, Bombarde, Kanone, Haubitze – bewegliche Teile je Geschütz, eigene Mannschaft mit Kurbeln, Laden, Wischen, Zünden ==== */
const ARTG=(function(){
  const cap=20,{HOLZ,DUNKEL,EISEN,HAUT,TUCH,SEIL,BRONZE,STEIN}=GERAET.F,mk=g=>{const m=new THREE.InstancedMesh(g,GERAET.hm,cap*4);m.userData.sonne=0;m.frustumCulled=false;m.count=0;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;};
  const dreh=(pr,s)=>new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(p[0],p[1])),s||20),B=()=>GERAET.bau();
  const rad=(r,b,n)=>{const q=B(),R=(pr,f,s)=>q.roh(dreh(pr,s||28),0,0,0,0,0,PI/2,f);R([[r*.86,-b/2],[r,-b/2],[r,b/2],[r*.86,b/2],[r*.86,-b/2]],HOLZ);R([[r,-b/2-.004],[r+.018,-b/2-.004],[r+.018,b/2+.004],[r,b/2+.004]],EISEN);
    R([[.02,-.17],[.07,-.17],[.085,-.09],[.115,-.04],[.115,.04],[.085,.09],[.07,.17],[.02,.17]],DUNKEL,14);R([[.074,-.16],[.092,-.16],[.092,-.12],[.080,-.12]],EISEN,14);R([[.080,.12],[.092,.12],[.092,.16],[.074,.16]],EISEN,14);
    for(let k=0;k<n;k++){const a=k/n*TAU;q.zyl(.036,.027,r*.80,0,Math.cos(a)*r*.47,Math.sin(a)*r*.47,HOLZ,a,0,0,6);}return q.geo();};
  const seite=(pts,d,x,q,f)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,steps:1});g.translate(0,0,-d/2);g.rotateY(-PI/2);q.roh(g,x,0,0,0,0,0,f);};   // Umriss (z,y), d Dicke in x
  const kugeln=(q,x,z,r)=>{for(const[a,b,c]of[[0,0,0],[2,0,0],[1,0,1.73],[1,0,-1.73],[3,0,-1.73],[-1,0,1.73],[1,1.63,.58],[0,1.63,-1.1],[2,1.63,-1.1]].slice(0,9))q.roh(new THREE.IcosahedronGeometry(r,2),x+(a-1)*r,r+b*r,z+c*r,0,0,0,EISEN);};
  const kiste=(q,x,z)=>{q.balk(.62,.34,.42,x,.20,z,HOLZ);for(const a of[-.22,.22])q.balk(.05,.36,.45,x+a,.20,z,EISEN);q.balk(.66,.05,.46,x,.40,z,DUNKEL);};
  function rohr(L,r,f,rin){   // Umriss des Rohrs, Achse +y, Stoßboden bei 0
    const p=[[.001,-r*1.9],[r*.45,-r*1.75],[r*.55,-r*1.35],[r*.28,-r*.95],[r*.34,-r*.7],[r*1.02,-r*.45],[r*1.30,-r*.2],[r*1.30,0],[r*1.12,r*.12]],t=(a,k)=>{const R=r*(1.12-.34*a);p.push([R,L*a-.03],[R*k,L*a-.018],[R*k,L*a+.018],[R,L*a+.03]);};for(let k=0;k<rin.length;k++)t(rin[k],1.13);
    const e=r*.78;p.push([e,L*.93],[e*1.28,L*.965],[e*1.34,L*.985],[e*1.22,L],[e*.62,L+.004],[e*.58,L*.93]);return dreh(p,24);}
  const T={};
  // --- Kanonen: fest = Beiwerk am Boden, ganz = Lafette mit Rohr (Rückstoß), rad = zwei Räder
  const kan=(o)=>{const q=B(),y=o.y,f=o.f||BRONZE;q.roh(rohr(o.L,o.r,f,o.ringe),0,y,-o.L*.42,PI/2-o.hoch,0,0,f);
    if(o.zier)for(const s of[-1,1]){q.roh(new THREE.TorusGeometry(.055,.014,6,10,PI),s*.05,y+o.r*1.0+Math.sin(o.hoch)*.1,-.02,0,PI/2,0,f);}
    q.zyl(o.r*.42,o.r*.42,o.b*2+.16,0,y-.01,.02,f,0,0,PI/2,12);
    seite(o.wange,.075,o.b,q,HOLZ);seite(o.wange,.075,-o.b,q,HOLZ);for(const s of[-1,1]){q.balk(.02,.045,.34,s*(o.b+.045),y+.055,.02,EISEN,.02);for(const z of[-.35,-.85,.3])q.balk(.018,.22,.04,s*(o.b+.046),y-.13+(z<-.5?-.16:0),z,EISEN);}
    q.balk(o.b*2+.1,.11,.10,0,y-.20,.42,DUNKEL);q.balk(o.b*2,.10,.12,0,y-.30,-.42,DUNKEL);q.balk(o.b*2+.02,.12,.16,0,.16,o.sporn,DUNKEL);q.balk(o.b*2+.16,.07,.24,0,.10,o.sporn-.06,EISEN);
    q.balk(1.36,.13,.14,0,o.R,.10,DUNKEL);q.zyl(.035,.035,1.62,0,o.R,.10,EISEN,0,0,PI/2,8);
    q.zyl(.022,.022,.30,0,y-.20,-o.L*.36,EISEN,0,0,0,8);q.balk(.20,.02,.02,0,y-.32,-o.L*.36,EISEN);q.zyl(.075,.09,.19,.34,o.R-.22,-.18,DUNKEL,0,0,0,12);q.roh(new THREE.TorusGeometry(.075,.007,4,12,PI),.34,o.R-.13,-.18,0,0,0,EISEN);
    q.roh(new THREE.TorusGeometry(.085,.016,5,14),-(o.b+.09),y-.24,-.62,0,PI/2,.2,SEIL);q.zyl(.012,.012,1.5,-(o.b+.07),y-.33,-.55,HOLZ,PI/2-.32,0,0,6);
    const h=B();kugeln(h,1.95,-1.15,.075);kiste(h,-1.9,-1.9);if(o.fass){h.roh(dreh([[.001,0],[.17,0],[.205,.12],[.215,.25],[.205,.38],[.17,.50],[.001,.50]],16),-1.25,0,-2.3,0,0,0,HOLZ);for(const y2 of[.09,.41])h.roh(dreh([[.196,-.02],[.212,-.02],[.212,.02],[.196,.02]],16),-1.25,y2,-2.3,0,0,0,EISEN);}
    return{fest:mk(h.geo()),ganz:mk(q.geo()),rad:mk(rad(o.R,o.rb,o.n)),R:o.R,rx:.70,rz:.10,mund:[o.L*.58*Math.cos(o.hoch),y+o.L*.58*Math.sin(o.hoch)],rueck:o.rueck};};
  const W4=[[.62,.92],[.60,1.06],[.18,1.10],[.12,1.02],[-.10,1.02],[-.18,1.08],[-.62,.98],[-1.02,.70],[-1.78,.24],[-1.98,.16],[-2.02,.05],[-1.80,.06],[-1.20,.32],[-.55,.62],[.10,.72],[.52,.78]];
  const def={
    kanone4:()=>kan({L:1.72,r:.125,y:1.06,hoch:.05,b:.155,R:.70,rb:.075,n:12,sporn:-1.88,rueck:.85,zier:1,ringe:[.18,.36,.52,.72],wange:W4}),
    haubitze:()=>kan({L:1.02,r:.165,y:1.08,hoch:.30,b:.20,R:.70,rb:.075,n:12,sporn:-1.88,rueck:.70,zier:1,ringe:[.22,.5],wange:W4}),
    kanone3:()=>kan({L:2.55,r:.150,y:1.02,hoch:.045,b:.185,R:.72,rb:.10,n:10,sporn:-2.10,rueck:.65,zier:1,fass:1,ringe:[.10,.22,.34,.46,.60,.74],wange:[[.80,.84],[.80,1.04],[.20,1.08],[.10,.98],[-.10,.98],[-.20,1.06],[-1.10,.92],[-1.60,.60],[-2.10,.30],[-2.26,.18],[-2.26,.04],[-1.9,.05],[-1.0,.44],[0,.66],[.6,.70]]}),
    kanone3o:()=>kan({L:2.9,r:.185,y:1.02,hoch:.045,b:.22,R:.74,rb:.12,n:8,sporn:-2.10,rueck:.55,zier:1,fass:1,ringe:[.06,.16,.30,.44,.58,.72,.84],wange:[[.80,.84],[.80,1.04],[.20,1.08],[.10,.98],[-.10,.98],[-.20,1.06],[-1.10,.92],[-1.60,.60],[-2.10,.30],[-2.26,.18],[-2.26,.04],[-1.9,.05],[-1.0,.44],[0,.66],[.6,.70]]}),
    bombarde(){const q=B();   // geschmiedete Stäbe und Reifen in einem Balkenbett
      const p=[[.001,-1.30],[.13,-1.30],[.16,-1.24],[.16,-.62],[.20,-.58],[.21,-.40]];for(let k=0;k<11;k++){const y=-.34+k*.155;p.push([.215,y],[.250,y+.012],[.250,y+.055],[.215,y+.067]);}p.push([.27,1.40],[.29,1.44],[.28,1.50],[.16,1.51],[.155,1.30]);q.roh(dreh(p,22),0,.78,0,PI/2-.10,0,0,EISEN);
      for(const s of[-1,1]){q.balk(.24,.30,3.1,s*.31,.44,-.15,HOLZ);for(const z of[-1.2,-.3,.6,1.1])q.balk(.27,.33,.06,s*.31,.44,z,EISEN);q.balk(.20,.95,.20,s*.52,.60,-1.35,DUNKEL,.25);}
      q.balk(1.0,.24,.26,0,.20,1.05,DUNKEL);q.balk(1.0,.24,.26,0,.20,-1.25,DUNKEL);q.balk(1.1,.40,.34,0,.62,-1.62,DUNKEL);for(const z of[-.55,.35])q.roh(new THREE.TorusGeometry(.30,.030,6,20,PI*1.1),0,.70+z*.10,z,0,0,-.16,SEIL);
      const h=B();for(const s of[-1,1]){h.balk(.16,2.1,.16,s*1.0,1.05,1.95,DUNKEL);h.balk(.12,2.2,.12,s*1.0,.85,1.35,DUNKEL,-.62);}for(let k=0;k<7;k++)if(k!==3)h.balk(.27,1.55,.07,-.84+k*.28,1.42,2.02,k%2?HOLZ:DUNKEL,-.10);h.balk(2.1,.10,.10,0,2.0,2.0,DUNKEL);h.balk(2.1,.10,.10,0,1.25,2.08,DUNKEL);
      for(const[a,b,c]of[[0,0,0],[.36,0,.06],[.17,.29,.03],[.16,0,.33]])h.roh(new THREE.IcosahedronGeometry(.165,2),1.6+a,.165+b,-1.3+c,0,0,0,STEIN);kiste(h,-1.9,-1.8);
      return{fest:mk(h.geo()),ganz:mk(q.geo()),mund:[1.5,.95],rueck:.28};},
    balliste(){const q=B();   // Torsionsrahmen auf Dreibein, Schieber und Winde
      q.zyl(.075,.065,1.05,0,.72,0,HOLZ,0,0,0,10);for(let k=0;k<3;k++){const a=k*TAU/3+PI;q.balk(.09,1.15,.09,Math.sin(a)*.38,.42,Math.cos(a)*.38,HOLZ,Math.cos(a)*-.72,0,Math.sin(a)*.72);}q.zyl(.11,.11,.12,0,1.24,0,BRONZE);
      q.balk(.17,.14,2.15,0,1.36,-.35,HOLZ);for(const s of[-1,1])q.balk(.035,.07,2.05,s*.085,1.46,-.33,EISEN);q.balk(1.30,.10,.26,0,1.16,.52,HOLZ);q.balk(1.30,.10,.26,0,1.74,.52,HOLZ);
      for(const s of[-1,1]){for(const x of[.24,.60])q.balk(.07,.56,.24,s*x,1.45,.52,DUNKEL);q.balk(.02,.50,.20,s*.642,1.45,.52,BRONZE);q.zyl(.095,.095,.72,s*.42,1.45,.52,SEIL,0,0,0,14);for(const y of[1.08,1.82]){q.roh(dreh([[.05,-.03],[.135,-.03],[.140,.0],[.120,.035],[.05,.035]],16),s*.42,y,.52,0,0,0,BRONZE);q.balk(.24,.03,.035,s*.42,y+(y>1.4?.045:-.045),.52,EISEN);}q.balk(1.2,.012,.27,0,1.45+s*.348,.52,EISEN);}
      q.zyl(.06,.06,.44,0,1.36,-1.32,DUNKEL,0,0,PI/2,10);for(const s of[-1,1]){for(let k=0;k<2;k++)q.balk(.03,.52,.045,s*.25,1.36,-1.32,HOLZ,k*PI/2+.4);q.balk(.06,.22,.20,s*.13,1.38,-1.30,DUNKEL);}
      const h=B();for(let k=0;k<7;k++){h.zyl(.018,.018,.95,1.55+k*.05,.20+(k%2)*.045,-.9,HOLZ,PI/2,.05*(k-3),0,6);h.roh(new THREE.ConeGeometry(.03,.12,4),1.55+k*.05,.20+(k%2)*.045,-.38,PI/2,0,0,EISEN);}for(const z of[-1.2,-.6]){h.balk(.55,.06,.06,1.7,.12,z,DUNKEL);}
      const a=B();a.zyl(.050,.030,.66,.33,0,0,HOLZ,0,0,-PI/2,8);a.roh(new THREE.TorusGeometry(.036,.012,5,8),.645,0,0,0,PI/2,0,EISEN);a.balk(.03,.055,.055,.12,0,0,EISEN);
      const b=B();b.zyl(.020,.020,1.0,0,0,.50,HOLZ,PI/2,0,0,7);b.roh(new THREE.ConeGeometry(.036,.17,4),0,0,1.08,PI/2,0,0,EISEN);for(let k=0;k<3;k++)b.balk(.006,.075,.18,Math.sin(k*2.09)*.04,Math.cos(k*2.09)*.04,.10,TUCH,0,0,-k*2.09);b.balk(.10,.035,.30,0,-.035,.02,DUNKEL);
      const s=B();s.zyl(.013,.013,1,0,0,.5,SEIL,PI/2,0,0,6);return{fest:mk(h.geo()),ganz:mk(q.geo()),arm:mk(a.geo()),bolz:mk(b.geo()),seil:mk(s.geo()),mund:[1.2,1.5],rueck:.03};},
    onager(){const q=B();
      for(const s of[-1,1]){q.balk(.17,.26,3.0,s*.55,.46,-.25,HOLZ);q.balk(.15,1.55,.17,s*.55,1.30,.82,HOLZ,.10);q.balk(.11,1.45,.12,s*.55,1.02,.30,DUNKEL,.80);for(const z of[-1.5,-.4,1.0])q.balk(.19,.28,.05,s*.55,.46,z,EISEN);q.roh(dreh([[.05,-.04],[.20,-.04],[.21,.0],[.18,.05],[.05,.05]],18),s*.67,.50,.22,0,0,s*-PI/2,BRONZE);q.balk(.05,.36,.04,s*.74,.50,.22,EISEN);}
      for(const z of[-1.55,-.75,1.05])q.balk(1.0,.18,.16,0,.42,z,DUNKEL);q.balk(1.34,.20,.20,0,2.02,.90,HOLZ);q.zyl(.17,.17,.86,0,1.86,.74,HAUT,0,0,PI/2,12);for(const x of[-.3,0,.3])q.roh(new THREE.TorusGeometry(.175,.016,5,14),x,1.86,.74,0,PI/2,0,SEIL);
      q.zyl(.13,.13,1.02,0,.50,.22,SEIL,0,0,PI/2,14);q.zyl(.085,.085,1.24,0,.66,-1.42,DUNKEL,0,0,PI/2,10);for(const s of[-1,1]){q.balk(.10,.36,.22,s*.55,.66,-1.42,DUNKEL);for(let k=0;k<2;k++)q.zyl(.022,.018,.86,s*.72,.66,-1.42,HOLZ,k*PI/2+.5,0,0,7);q.roh(new THREE.CylinderGeometry(.12,.12,.03,14),s*.64,.66,-1.42,0,0,PI/2,EISEN);}
      const a=B();a.zyl(.085,.050,1.86,0,.93,0,HOLZ,0,0,0,10);for(const y of[.35,.8,1.3])a.roh(dreh([[.05,-.03],[.095-.02*y,-.03],[.095-.02*y,.03],[.05,.03]],12),0,y,0,0,0,0,y>1?EISEN:SEIL);a.roh(new THREE.SphereGeometry(.17,14,6,0,TAU,0,PI*.5),0,1.90,.05,PI*.5,0,0,DUNKEL);a.balk(.30,.05,.05,0,1.72,0,EISEN);
      const st=B();{const g=new THREE.IcosahedronGeometry(.135,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.10*Math.sin(p.getX(i)*31+p.getY(i)*17)+.07*Math.sin(p.getZ(i)*43);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);}g.computeVertexNormals();st.roh(g,0,0,0,0,0,0,STEIN);}
      const s=B();s.zyl(.018,.018,1,0,0,.5,SEIL,PI/2,0,0,6);const h=B();for(const[x,y,z]of[[0,.13,0],[.29,.13,.05],[.13,.13,.27],[.42,.13,.31],[.16,.35,.12]])h.roh(new THREE.IcosahedronGeometry(.14,1),1.5+x,y,-.6+z,x*9,z*7,0,STEIN);
      return{fest:mk(h.geo()),ganz:mk(q.geo()),rad:mk(rad(.42,.09,8)),R:.42,rx:.78,rz:.9,rz2:-1.2,arm:mk(a.geo()),stein:mk(st.geo()),seil:mk(s.geo()),mund:[.9,2.6],rueck:.10,onager:1};},
    blide(){const q=B(),H0=3.7;
      for(const s of[-1,1]){q.balk(.24,.24,5.4,s*.85,.14,-.55,HOLZ);q.balk(.20,4.0,.22,s*.74,1.95,.85,HOLZ,-.40,0,s*.06);q.balk(.20,4.0,.22,s*.74,1.95,-.75,HOLZ,.40,0,s*.06);q.balk(.18,3.6,.20,s*.70,1.85,.05,DUNKEL,0,0,s*.06);q.balk(.12,.14,1.75,s*.72,1.7,.05,DUNKEL);q.balk(.10,2.2,.12,s*1.35,1.0,.05,DUNKEL,0,0,s*.50);q.balk(.34,.30,.40,s*.62,H0+.02,.05,DUNKEL);q.balk(.36,.05,.42,s*.62,H0+.19,.05,EISEN);q.balk(.5,.16,.16,s*1.55,.12,.05,DUNKEL);}
      for(const z of[-3.1,-1.7,.05,1.95])q.balk(1.95,.20,.22,0,.18,z,DUNKEL);q.zyl(.085,.085,1.62,0,H0,.05,EISEN,0,0,PI/2,12);for(let k=0;k<4;k++)q.balk(.17,.06,3.1,-.27+k*.18,.32,-1.2,HOLZ);
      q.zyl(.12,.12,1.75,0,.62,-2.85,DUNKEL,0,0,PI/2,12);for(const s of[-1,1]){q.balk(.14,.72,.30,s*.86,.48,-2.85,DUNKEL);for(let k=0;k<3;k++)q.zyl(.026,.022,1.25,s*1.0,.62,-2.85,HOLZ,k*PI/3+.3,0,0,7);}
      const a=B();a.zyl(.17,.075,6.3,0,1.75,0,HOLZ,0,0,0,10);for(let k=0;k<8;k++)a.roh(dreh([[.05,-.05],[.186-.0125*(k*.75),-.05],[.186-.0125*(k*.75),.05],[.05,.05]],12),0,-1.1+k*.78,0,0,0,0,k%2?EISEN:SEIL);a.balk(.40,.34,.36,0,0,0,DUNKEL);a.zyl(.05,.05,.7,0,-1.32,0,EISEN,0,0,PI/2,8);a.zyl(.02,.012,.24,0,4.98,0,EISEN,0,0,0,6);
      const g=B();for(const s of[-1,1])g.balk(.07,1.05,.12,s*.30,-.50,0,EISEN);g.balk(1.15,1.10,1.10,0,-1.35,0,HOLZ);for(const y of[-.88,-1.35,-1.82])g.balk(1.21,.10,1.16,0,y,0,EISEN);for(const s of[-1,1])g.balk(.10,1.12,1.18,s*.55,-1.35,0,DUNKEL);for(let k=0;k<9;k++)g.roh(new THREE.IcosahedronGeometry(.19+.05*(k%3),0),-.36+(k%3)*.36,-.80,-.34+((k/3)|0)*.34,k,k*2,0,STEIN);
      const st=B();st.roh(new THREE.IcosahedronGeometry(.23,1),0,0,0,0,0,0,STEIN);st.roh(new THREE.TorusGeometry(.235,.018,5,16),0,0,0,PI/2,0,0,HAUT);const s=B();s.zyl(.020,.020,1,0,0,.5,SEIL,PI/2,0,0,6);const h=B();for(const[x,y,z]of[[0,.22,0],[.48,.22,.08],[.22,.22,.45],[.68,.22,.5],[.28,.58,.2]])h.roh(new THREE.IcosahedronGeometry(.23,1),2.0+x,y,-2.2+z,x*9,z*7,0,STEIN);
      return{fest:mk(h.geo()),ganz:mk(q.geo()),arm:mk(a.geo()),gew:mk(g.geo()),stein:mk(st.geo()),seil:mk(s.geo()),mund:[1.2,8.2],rueck:.05,blide:1,H0};}
  };
  // Mannschaft: [x,z,Blick] in Ruhe, beim Laden, beim Marsch
  const PL={kan:[[-.62,-1.55,.35],[1.35,.25,-1.2],[1.75,-1.75,.2]],kanL:[[-.62,-1.55,.35],[.30,2.55,PI],[1.95,-1.70,0]],balliste:[[-.95,-.75,1.2],[0,-1.98,0],[1.45,-1.25,.2]],onager:[[-1.15,-1.1,.9],[0,-2.02,0],[1.6,-1.25,.1]],blide:[[-1.75,-1.3,1.2],[0,-3.45,0],[2.15,-2.75,.1]]};
  const m=new THREE.Matrix4(),b=new THREE.Matrix4(),a=new THREE.Matrix4(),va=new THREE.Vector3(),vb=new THREE.Vector3(),qu=new THREE.Quaternion(),eu=new THREE.Euler(),ei=new THREE.Vector3(1,1,1),ZA=new THREE.Vector3(0,0,1);
  const setz=(t,M)=>{if(t.count<cap*4)t.setMatrixAt(t.count++,M);},teil=(t,x,y,z,rx,ry,rz,k)=>{a.compose(va.set(x,y,z),qu.setFromEuler(eu.set(rx,ry||0,rz||0)),ei);if(k)a.multiply(k);setz(t,m.multiplyMatrices(b,a));};
  const seil=(t,x0,y0,z0,x1,y1,z1)=>{va.set(x1-x0,y1-y0,z1-z0);const l=va.length()||.01;qu.setFromUnitVectors(ZA,va.multiplyScalar(1/l));a.compose(vb.set(x0,y0,z0),qu,va.set(1,1,l));setz(t,m.multiplyMatrices(b,a));};
  const wt=x=>x<=0?0:x>=1?1:x*x*(3-2*x),ruck=x=>{const n=9,f=x*n%1;return(Math.floor(x*n)+wt(f*1.6))/n;};   // Winde: ruckweise mit Sperrklinke
  function zeichne(q,g){   // ein Geschütz g an Stelle q (x,z,r) – t: Sekunden seit dem Schuss (negativ = gleich)
    const G_=T[g]||(T[g]=def[g]()),t=spielzeit-(q.tS==null?-99:q.tS),D=q.dauer||10,re=t<0||t>5?0:t<.10?wt(t/.10):t<1.1?1:1-wt((t-1.1)/2.6),rz=-re*G_.rueck,ni=t>0&&t<.5?Math.sin(t*12)*Math.exp(-t*7)*.05:0,kip=G_.arm?0:-ni*1.4;
    qu.setFromEuler(eu.set(0,q.r,0));const c=Math.cos(q.r),s=Math.sin(q.r);b.compose(va.set(q.x,H(q.x,q.z),q.z),qu,ei);if(!q.fahrt)setz(G_.fest,b);
    b.compose(va.set(q.x+s*rz,H(q.x+s*rz,q.z+c*rz),q.z+c*rz),qu,ei);teil(G_.ganz,0,0,0,kip,0,0);
    if(G_.rad)for(const x of[-1,1])for(const z of G_.rz2?[G_.rz,G_.rz2]:[G_.rz])teil(G_.rad,x*G_.rx,G_.R,z,((q.weg||0)+rz)/G_.R,0,0);
    const sp=t<0?1:t<D*.18?0:t<D*.72?ruck((t-D*.18)/(D*.54)):1;   // Spannung 0..1
    if(G_.bolz){const lo=t>=0&&t<.07?1-t/.07:0,p=t>=0&&t<.07?lo:sp,w=.10+.88*p,L=.645,zn=.52-L*Math.sin(w)-1.02*p*.9-.03,tx=.42+L*Math.cos(w),tz=.52-L*Math.sin(w);for(const x of[-1,1]){teil(G_.arm,x*.42,1.45,.52,0,x>0?w:PI-w,0);seil(G_.seil,x*tx,1.47,tz,0,1.50,zn);}if(sp>.98&&t<0||t>D*.80)teil(G_.bolz,0,1.525,zn,0,0,0);}
    if(G_.onager){const p=t>=-.10&&t<.03?1-Math.pow((t+.10)/.13,1.7):t<-.10?1:sp,w=.14-1.60*p+(t>0&&t<1.2?Math.sin(t*24)*Math.exp(-t*4.5)*.12:0),y=.50+1.88*Math.cos(w),z=.22+1.88*Math.sin(w);teil(G_.arm,0,.50,.22,w,0,0);if(p>.02&&(t>.2||t<-.1))seil(G_.seil,0,y-.1,z,0,.70,-1.42);if(t<-.02||t>D*.82)teil(G_.stein,0,y+.10,z+.02,0,0,0);}
    if(G_.blide){const H0=G_.H0,p=t>=-.62&&t<.25?1-Math.pow((t+.62)/.87,1.9):t<-.62?1:sp,nach=t>0&&t<4?Math.sin((t-.1)*3.4)*Math.exp(-t*1.1)*.26:0,w=.18-2.42*p+nach,cy=Math.cos(w),sy=Math.sin(w),ty=H0+4.95*cy,tz=.05+4.95*sy;teil(G_.arm,0,H0,.05,w,0,0);teil(G_.gew,0,H0-1.32*cy,.05-1.32*sy,nach*.9,0,0);
      if(t<-.62||t>D*.74){const z=.05;for(const x of[-.10,.10])seil(G_.seil,0,ty,tz,x,.55,z-.2);if(t<-.62||t>D*.84)teil(G_.stein,0,.60,z-.2,0,0,0);}
      else if(t<0){const u=(t+.62)/.62,an=w-1.5+3.0*u*u;for(const x of[-.06,.06])seil(G_.seil,0,ty,tz,x,ty+1.7*Math.cos(an),tz+1.7*Math.sin(an));teil(G_.stein,0,ty+1.8*Math.cos(an),tz+1.8*Math.sin(an),0,0,0);}
      else seil(G_.seil,0,ty,tz,0,ty-1.7*Math.cos(nach*2),tz+1.7*Math.sin(nach*2));
      if(t>D*.18&&t<D*.72)seil(G_.seil,0,ty,tz,0,.70,-2.85);}
  }
  let warm=0;const LEER=new THREE.Matrix4().makeScale(0,0,0);
  /* vor(): Geschütze, die später als Verstärkung kommen, schon beim Laden bauen und einmal unsichtbar zeichnen (27.12.: iPad verlor genau beim Eintreffen den Grafikspeicher) */
  return{T,PL,zeichne,vor(L){for(const g of L)if(g&&!T[g]){T[g]=def[g]();warm=3;}},neu(){for(const k in T)for(const n in T[k])if(T[k][n].isInstancedMesh)T[k][n].count=0;},fertig(){for(const k in T)for(const n in T[k]){const o=T[k][n];if(o.isInstancedMesh){if(warm>0&&!o.count){o.setMatrixAt(0,LEER);o.count=1;}o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;}}if(warm>0)warm--;},mund:g=>(T[g]||(T[g]=def[g]())).mund};
})();
/* ==== Streitwagen (24.12.): zwei Pferde, Wagen läuft an der Deichsel nach, Lenker und Kämpfer stehen auf dem Korb. Britannisch-keltisch, persischer Sichelwagen, chinesischer Wagen mit Schirm ==== */
const WAGEN=(function(){
  const CAP=120,L=2.35,{HOLZ,DUNKEL,EISEN,HAUT,HAUT2,TUCH,SEIL,BRONZE}=GERAET.F,LACK=0x6e2318,SCHW=0x2b211b;
  const mk=(g,n)=>{const m=new THREE.InstancedMesh(g,GERAET.hm,n);m.userData.sonne=0;m.frustumCulled=false;m.count=0;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);return m;};
  const dreh=(pr,s)=>new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(p[0],p[1])),s||24),bogen=(P,r,n,s)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),n||14,r,s||6,false);
  const rad=(r,n,b,f,sichel)=>{const q=GERAET.bau(),R=(p,c,s)=>q.roh(dreh(p,s||30),0,0,0,0,0,PI/2,c);
    R([[r*.90,-b/2],[r*.985,-b/2],[r*.985,b/2],[r*.90,b/2],[r*.90,-b/2]],f);R([[r*.985,-b/2-.003],[r,-b/2-.003],[r,b/2+.003],[r*.985,b/2+.003]],EISEN);R([[.02,-.17],[.05,-.17],[.062,-.10],[.085,-.045],[.085,.045],[.062,.10],[.05,.17],[.02,.17]],DUNKEL,14);for(const y of[-.12,.12])R([[.056,y-.02],[.072,y-.02],[.072,y+.02],[.056,y+.02]],BRONZE,14);
    for(let k=0;k<n;k++){const a=k/n*TAU;q.zyl(.021,.016,r*.84,0,Math.cos(a)*r*.49,Math.sin(a)*r*.49,f,a,0,0,6);}
    if(sichel){const s=new THREE.Shape();s.moveTo(0,-.05);s.quadraticCurveTo(.45,-.08,.82,.10);s.quadraticCurveTo(.42,.02,0,.05);const g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false});q.roh(g,.12,0,-.006,0,0,0,EISEN);q.zyl(.035,.028,.18,.18,0,0,EISEN,0,0,PI/2,8);}
    return q.geo();};
  const grund=(q,R,bo,b,t,jy)=>{   // Achse, Boden, Deichsel, Joch, Stränge, Zügel
    q.zyl(.036,.036,b*2+.44,0,R,0,DUNKEL,0,0,PI/2,10);q.balk(b*2,.05,t,0,bo-.025,.02,HOLZ);for(const z of[-t/2+.05,t/2-.02])q.balk(b*2+.06,.07,.06,0,bo-.06,z,DUNKEL);for(const s of[-1,1])q.balk(.06,.07,t,s*(b-.02),bo-.06,.02,DUNKEL);
    q.roh(bogen([[0,R+.04,-.2],[0,R+.06,.7],[0,R+.24,1.5],[0,jy-.10,2.25],[0,jy,2.95]],.036,24,8),0,0,0,0,0,0,HOLZ);q.roh(new THREE.SphereGeometry(.055,10,8),0,jy+.01,2.99,0,0,0,BRONZE);
    q.roh(bogen([[-.70,jy-.04,2.80],[-.46,jy+.09,2.80],[-.2,jy+.02,2.80],[0,jy+.03,2.80],[.2,jy+.02,2.80],[.46,jy+.09,2.80],[.70,jy-.04,2.80]],.034,28,8),0,0,0,0,0,0,DUNKEL);q.roh(new THREE.TorusGeometry(.055,.020,6,12),0,jy+.01,2.80,PI/2,0,0,SEIL);
    for(const s of[-1,1]){for(const a of[-.17,.17])q.zyl(.012,.012,.11,s*.46+a,jy+.11,2.80,BRONZE,0,0,0,7);for(const a of[-.17,.17])q.roh(new THREE.TorusGeometry(.026,.007,5,10),s*.46+a,jy+.18,2.80,0,0,0,BRONZE);
      q.roh(bogen([[s*.46-.25,jy-.02,2.80],[s*.46-.20,jy-.30,2.98],[s*.46,jy-.44,3.12],[s*.46+.20,jy-.30,2.98],[s*.46+.25,jy-.02,2.80]],.024,16,6),0,0,0,0,0,0,HAUT);
      for(const a of[-.27,.27])q.roh(bogen([[s*.46+a,jy-.34,2.92],[s*.46+a*1.08,jy-.42,2.1],[s*.30+a*.5,R+.12,.55]],.011,12,5),0,0,0,0,0,0,HAUT);
      for(const a of[-.085,.085])q.roh(bogen([[-.27+s*.05,bo+1.00,.44],[s*.30+a*.5,jy+.10,1.6],[s*.46+a*1.9,jy+.18,2.80],[s*.46+a*.5,jy+.17,3.08]],.006,14,4),0,0,0,0,0,0,DUNKEL);}};
  const korb=(q,P,h,f,d)=>{for(let k=0;k<P.length-1;k++){const[a,b]=[P[k],P[k+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);q.balk(d||.03,h(k),l+.01,(a[0]+b[0])/2,q.bo+h(k)/2,(a[1]+b[1])/2,f,0,Math.atan2(b[0]-a[0],b[1]-a[1]));}};
  const def={
    kelt(){const q=GERAET.bau(),R=.48,bo=q.bo=.60,b=.56;grund(q,R,bo,b,1.12,1.36);
      for(const s of[-1,1]){for(const z of[-.27,.29]){q.roh(bogen([[s*b,bo-.02,z-.28],[s*(b+.02),bo+.40,z-.22],[s*(b+.03),bo+.56,z],[s*(b+.02),bo+.40,z+.22],[s*b,bo-.02,z+.28]],.022,20,7),0,0,0,0,0,0,HOLZ);q.roh(new THREE.SphereGeometry(.035,8,6),s*(b+.03),bo+.57,z,0,0,0,BRONZE);
          for(let k=0;k<5;k++)q.balk(.022,.045,.50-.045*k,s*(b+.004*k),bo+.05+k*.085,z,k%2?HAUT2:0xa58a5c);for(let k=0;k<4;k++)q.zyl(.010,.010,.40-.10*Math.abs(k-1.5)/1.5,s*(b+.012),bo+.20,z-.17+k*.113,DUNKEL,0,0,0,5);}
        q.roh(dreh([[.001,.045],[.05,.04],[.09,.012],[.27,.0],[.285,-.012],[.27,-.02]],20),s*(b+.075),bo+.26,.02,0,0,-s*PI/2,s>0?TUCH:0x33502f);q.roh(new THREE.TorusGeometry(.275,.012,5,24),s*(b+.078),bo+.26,.02,0,PI/2,0,BRONZE);}
      for(let k=0;k<6;k++)q.zyl(.012,.010,1.25,-.30+k*.12,bo+.42,-.54,HOLZ,-.12,0,.05*(k-2.5),5);q.balk(.95,.05,.05,0,bo+.16,-.53,DUNKEL);   // Wurfspeere hinten
      return{R,bo,b:b+.20,ganz:q.geo(),rad:rad(R,12,.055,HOLZ),lenk:[-.24,.22],kmpf:[.24,-.12]};},
    sichel(){const q=GERAET.bau(),R=.60,bo=q.bo=.74,b=.58;grund(q,R,bo,b,1.05,1.40);
      const P=[[-b,-.50],[-b,.22],[-.42,.48],[-.16,.58],[.16,.58],[.42,.48],[b,.22],[b,-.50]],h=k=>[.62,.86,.98,1.02,.98,.86,.62][k];korb(q,P,h,LACK,.035);for(const y of[.10,.34,.58])for(let k=0;k<7;k++){const[a,c]=[P[k],P[k+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);q.balk(.05,.028,l+.03,(a[0]+c[0])/2*1.01,bo+y,(a[1]+c[1])/2*1.01,BRONZE,0,Math.atan2(c[0]-a[0],c[1]-a[1]));}
      for(let k=0;k<7;k++){const[a,c]=[P[k],P[k+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);q.balk(.06,.05,l+.05,(a[0]+c[0])/2,bo+h(k),(a[1]+c[1])/2,DUNKEL,0,Math.atan2(c[0]-a[0],c[1]-a[1]));q.balk(.055,h(k)+.02,.055,a[0],bo+h(k)/2,a[1],DUNKEL);}
      q.roh(dreh([[.001,.05],[.06,.045],[.10,.015],[.17,.008],[.18,-.01]],20),0,bo+.62,.605,PI/2,0,0,BRONZE);
      for(const s of[-1,1]){const g=new THREE.ConeGeometry(.035,.75,4);q.roh(g,s*.95,1.36,2.86,0,0,-s*PI/2,EISEN);q.balk(.05,.10,.55,s*(b+.05),bo+.40,-.10,HAUT);for(let k=0;k<4;k++)q.zyl(.010,.008,1.1,s*(b+.07),bo+.72,-.28+k*.09,HOLZ,-.10,0,0,5);}
      return{R,bo,b:b+.21,ganz:q.geo(),rad:rad(R,10,.07,DUNKEL,true),lenk:[-.25,.22],kmpf:[.24,-.10]};},
    cn(){const q=GERAET.bau(),R=.68,bo=q.bo=.80,b=.70;grund(q,R,bo,b,.98,1.42);
      const gel=(x0,z0,x1,z1,h)=>{const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),n=Math.round(l/.13);for(let k=0;k<=n;k++){const t=k/n;q.zyl(.012,.012,h,x0+(x1-x0)*t,bo+h/2,z0+(z1-z0)*t,k%n?SCHW:LACK,0,0,0,6);}for(const y of[.06,h*.5,h])q.balk(.032,.030,l+.03,(x0+x1)/2,bo+y,(z0+z1)/2,LACK,0,a);};
      gel(-b,.46,b,.46,.52);for(const s of[-1,1]){gel(s*b,-.44,s*b,.46,.46);gel(s*b,-.44,s*.34,-.44,.46);q.balk(.02,.30,.66,s*(b+.03),bo+.25,.02,HAUT);q.roh(dreh([[.001,.03],[.05,.025],[.08,0]],14),s*(b+.045),bo+.26,.02,0,0,-s*PI/2,BRONZE);for(let k=0;k<3;k++){q.zyl(.012,.012,2.3,s*(b+.05),bo+1.0,-.40+k*.05,HOLZ,-.07,0,-s*.04,6);q.roh(new THREE.ConeGeometry(.03,.20,4),s*(b+.05)+s*.09,bo+2.24,-.48+k*.05,-.07,0,0,BRONZE);}}
      q.roh(bogen([[-b,bo+.52,.46],[-.3,bo+.66,.52],[.3,bo+.66,.52],[b,bo+.52,.46]],.022,16,7),0,0,0,0,0,0,LACK);
      q.zyl(.028,.024,2.05,0,bo+1.02,.10,LACK,0,0,0,8);const sh=dreh([[.001,.30],[.10,.285],[.45,.20],[.86,.03],[.90,-.02],[.88,-.03],[.84,0],[.44,.165],[.001,.26]],16);q.roh(sh,0,bo+1.98,.10,0,0,0,0x7a2a1c);for(let k=0;k<16;k++){const a=k/16*TAU;q.balk(.012,.012,.84,Math.sin(a)*.44,bo+2.10,.10+Math.cos(a)*.44,DUNKEL,.36,a);}q.roh(new THREE.SphereGeometry(.045,8,6),0,bo+2.30,.10,0,0,0,BRONZE);
      for(let k=0;k<16;k++){const a=(k+.5)/16*TAU;q.balk(.30,.09,.012,Math.sin(a)*.875,bo+1.92,.10+Math.cos(a)*.875,k%2?0xb98a3c:0x7a2a1c,0,a);}
      return{R,bo,b:b+.24,ganz:q.geo(),rad:rad(R,20,.055,LACK),lenk:[-.32,.20],kmpf:[.32,-.02]};},
    ind(){const q=GERAET.bau(),R=.62,bo=q.bo=.76,b=.64,OCK=0xa8762c,WEI=0xcdbf9c;grund(q,R,bo,b,1.10,1.42);   // Ratha: hohe Bordwand vorn mit Bronzebuckeln, niedrige Seiten, Köcher und Standarte
      const P=[[-b,-.46],[-b,.26],[-.40,.50],[.40,.50],[b,.26],[b,-.46]],h=k=>[.44,.70,.84,.70,.44][k];korb(q,P,h,OCK,.04);
      for(let k=0;k<5;k++){const[a,c]=[P[k],P[k+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1]),w=Math.atan2(c[0]-a[0],c[1]-a[1]),mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;for(const y of[.05,h(k)*.55])q.balk(.055,.05,l+.03,mx*1.01,bo+y,mz*1.01,k%2?WEI:LACK,0,w);q.balk(.07,.055,l+.06,mx,bo+h(k),mz,DUNKEL,0,w);q.balk(.06,h(k)+.02,.06,a[0],bo+h(k)/2,a[1],DUNKEL);}
      for(const x of[-.24,0,.24])q.roh(dreh([[.001,.045],[.045,.035],[.075,.01],[.085,0]],16),x,bo+.64,.525,PI/2,0,0,BRONZE);
      for(const s of[-1,1]){q.zyl(.07,.055,.62,s*(b+.09),bo+.42,.16,HAUT,-.16,0,-s*.10,12);for(let k=0;k<7;k++)q.zyl(.006,.006,.30,s*(b+.12)+(k%3-1)*.032,bo+.84,.09+((k/3)|0)*.032,WEI,-.16,0,-s*.10,4);}
      q.zyl(.026,.020,2.5,0,bo+1.18,-.44,HOLZ,0,0,0,8);q.roh(new THREE.SphereGeometry(.055,10,8),0,bo+2.46,-.44,0,0,0,BRONZE);const f=new THREE.Shape();f.moveTo(0,0);f.quadraticCurveTo(-.32,.05,-.80,-.20);f.quadraticCurveTo(-.36,-.24,0,-.46);q.roh(new THREE.ExtrudeGeometry(f,{depth:.010,bevelEnabled:false}),0,bo+2.36,-.46,0,-PI/2,0,TUCH);
      return{R,bo,b:b+.22,ganz:q.geo(),rad:rad(R,12,.065,LACK),lenk:[-.28,.20],kmpf:[.26,-.10]};},
    kyr(){const q=GERAET.bau(),R=.46,bo=q.bo=.58,b=.60;grund(q,R,bo,b,.92,1.38);   // Viergespann aus Kyrene: griechischer Kasten mit rundem Bronzegeländer, zwei Leinenpferde außen
      const P=[];for(let k=0;k<=26;k++){const w=-PI*.5+PI*k/26;P.push([Math.sin(w)*b,-.02+Math.cos(w)*.50]);}P.unshift([-b,-.40]);P.push([b,-.40]);const n=P.length,h=k=>k<1||k>n-3?.40:.50+.24*Math.sin(PI*(k-1)/(n-4));korb(q,P,h,0xb8a98a,.03);
      q.roh(bogen(P.map((p,k)=>[p[0]*1.01,bo+(k<1||k>n-2?.46:.56+.26*Math.sin(PI*(k-1)/(n-3))),p[1]*1.01]),.024,40,8),0,0,0,0,0,0,BRONZE);q.roh(bogen(P.map(p=>[p[0]*1.02,bo+.05,p[1]*1.02]),.020,40,6),0,0,0,0,0,0,LACK);q.roh(bogen(P.map(p=>[p[0]*1.025,bo+.26,p[1]*1.025]),.012,40,6),0,0,0,0,0,0,0x2f4a5c);
      q.roh(dreh([[.001,.05],[.05,.045],[.10,.018],[.15,.01],[.16,-.01]],22),0,bo+.50,.50,PI/2,0,0,BRONZE);
      for(const s of[-1,1])for(const a of[-.27,.27])q.roh(bogen([[s*1.34+a,1.04,2.92],[s*1.30+a,.96,2.1],[s*.55,bo-.02,.42]],.010,14,5),0,0,0,0,0,0,HAUT);
      return{R,bo,b:b+.20,ganz:q.geo(),rad:rad(R,8,.06,HOLZ),lenk:[-.25,.18],kmpf:[.26,-.08],pf:[-1.34,-.46,.46,1.34]};}
  };
  const T={},hol=k=>{if(T[k])return T[k];const d=def[k]();d.G=mk(d.ganz,CAP);d.W=mk(d.rad,CAP*2);return T[k]=d;};
  const dAn=new Float32Array(N*12),sWR=new Float32Array(N).fill(99),M=new THREE.Matrix4(),b=new THREE.Matrix4(),a=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),e2=new THREE.Euler(),EI=new THREE.Vector3(1,1,1),SP=new THREE.Vector3(-1,1,1);
  function zeichne(i,u,l,gr,gy,sch){
    const D=hol(u.wagen),w=i*4,o=i*12,PF=KIT[PFK],K=KIT[sKit[i]],LK=KIT[KITIX[WAG_LENKER[u.wagen]]],tot=sSt[i]>=S_STIRBT,t=tot?Math.min(1,(spielzeit-sAn[o+2])/.55):0,x=sX[i],z=sZ[i],sr=Math.sin(sR[i]),cr=Math.cos(sR[i]);if(D.G.count>=CAP)return;
    if(!sWA[w+3]||Math.hypot(x-sWA[w],z-sWA[w+1])>7){sWA[w]=x-sr*L;sWA[w+1]=z-cr*L;sWA[w+3]=1;}
    let dx=x-sWA[w],dz=z-sWA[w+1],d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
    if(dx*sr+dz*cr<.62){dx+=(sr-dx)*.08;dz+=(cr-dz)*.08;const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;}   // Deichsel knickt nicht weiter als etwa 50 Grad
    const nx=x-dx*L,nz=z-dz*L,vor=(nx-sWA[w])*dx+(nz-sWA[w+1])*dz;sWA[w]=nx;sWA[w+1]=nz;sWA[w+2]=(sWA[w+2]+vor/D.R)%TAU;
    const ya=H(nx,nz),yw=Math.atan2(dx,dz),p=Math.max(-.4,Math.min(.4,Math.atan2(gy-ya,L))),sp=Math.hypot(sVX[i],sVZ[i]),r=Math.min(1,sp/6)*.022,rt=Math.sin(spielzeit*21+i*1.7)*r,sd=sSd[i],kipp=sd*.95*t*t+rt*.9,c=Math.cos(yw),s=Math.sin(yw);
    b.compose(v.set(nx+c*sd*.5*t,ya+rt*.6+t*.10,nz-s*sd*.5*t),q.setFromEuler(e.set(-p,yw,-kipp)),EI);D.G.setMatrixAt(D.G.count++,b);
    for(const k of[-1,1]){a.compose(v.set(k*D.b,D.R,0),q.setFromEuler(e2.set(k<0?-sWA[w+2]:sWA[w+2],k<0?PI:0,0)),EI);D.W.setMatrixAt(D.W.count++,M.multiplyMatrices(b,a));}
    const sr2=Math.sin(sR[i]),pf=Math.max(-.35,Math.min(.35,Math.atan2(H(x+sr*1.1,z+cr*1.1)-H(x-sr*1.1,z-cr*1.1),2.2)));
    for(const k of D.pf||[-.46,.46]){const hx=x+cr*k,hz=z-sr2*k,st=pAn[o+2],sa=pAn[o+6],vz=k>1?.17:k>0?.09:k<-1?.05:0;if(vz){pAn[o+2]=st-vz;pAn[o+6]=sa-vz;}instSchreiben(PF,l,sR[i],gr*.95,hx,H(hx,hz),hz,pAn,o,tot?0:pf);if(sch)instSchreiben(PF,-1,sR[i],gr*.95,hx,H(hx,hz),hz,pAn,o,tot?0:pf);pAn[o+2]=st;pAn[o+6]=sa;}
    // Lenker: Hände vorn an den Zügeln; fällt mit dem Wagen
    const ck=tot?LK.clip.sterben_seite||LK.clip.sterben_vorn:LK.clip.schieben||LK.clip.stehen;dAn[o]=ck.row;dAn[o+1]=ck.len;dAn[o+2]=tot?sAn[o+2]:0;dAn[o+3]=tot?1:0;for(let k=0;k<4;k++)dAn[o+4+k]=dAn[o+k];dAn[o+8]=dAn[o+9]=0;dAn[o+10]=-9;
    const steh=(KT,An,lx,lz,rot,aus)=>{const f=tot?aus*t:0,X=nx+c*(lx+f)+s*lz,Z=nz-s*(lx+f)+c*lz,g=tot?(1-t)*(1-t):1,Y=(ya+D.bo+Math.sin(p)*lz+rt)*g+H(X,Z)*(1-g);instSchreiben(KT,l,rot,gr,X,Y,Z,An,o,tot?0:p*.5);if(sch&&KT.sch)instSchreiben(KT,-1,rot,gr,X,Y,Z,An,o,tot?0:p*.5);};
    steh(LK,dAn,D.lenk[0],D.lenk[1],yw,-1.5*sd);
    const fo=sFoe[i]>=0?sFoe[i]:sTgt[i],zi=!tot&&fo>=0&&sAct[i]!==A_NIX?Math.atan2(sX[fo]-nx,sZ[fo]-nz):yw+.22;if(sWR[i]===99)sWR[i]=zi;if(!tot)sWR[i]+=wrap(zi-sWR[i])*.18;
    steh(K,sAn,D.kmpf[0],D.kmpf[1],sWR[i],1.7*sd);
  }
  return{T,dAn,zeichne,neu(){for(const k in T)T[k].G.count=T[k].W.count=0;},fertig(){for(const k in T)for(const o of[T[k].G,T[k].W]){o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;}}};
})();
const artTakt=(u,g)=>{const q=u.gun&&u.gun[g];if(!q||q.tS==null)return null;const t=spielzeit-q.tS;return t<0||t>q.dauer?null:t/q.dauer;};   // Fortschritt des Ladens 0..1, sonst null
function artPlatz(u,s){   // Platz, Blick und Tätigkeit eines Kanoniers -> [x,z,Blick,Clip]
  const A=u.def.art,c=A.crew,g=(s/c)|0,k=s%c,x0=(g-(A.guns-1)/2)*ART_ABST,mar=u.hasDest&&phase==='schlacht';
  if(!A.geraet)return[x0+(k-1)*1.6,k===0?-.6:0,0,null];
  if(mar)return[x0+[-.55,.55,1.7][k%3],(A.kan?-2.5:A.geraet==='blide'?-3.9:-2.2)+(k===2?1.2:0),0,k<2?C.schieben:null];
  const p=phase==='schlacht'&&u.mun>0?artTakt(u,g):null,L=A.kan&&p!==null&&p>.24&&p<.78,P=ARTG.PL[A.kan?(L?'kanL':'kan'):A.geraet],o=P[k%3];let cl=null;
  if(p!==null){if(k===1)cl=A.kan?(L&&p>.30?C.wischen:null):p>.18&&p<.72?C.kurbeln:null;else if(k===2)cl=p>.10&&p<.84?C.laden:null;else if(p>.45&&p<.72)cl=C.heben;}
  return[x0+o[0],o[1],o[2],cl];
}
async function paketLaden(id,i,n,ladeBar){
  return figurLaden(id,i,n,ladeBar);
}
async function paketeFuer(R,ladeBar){
  const need=[...new Set(R.map(r=>r.paket).concat(R.some(r=>r.werte.reit&&!r.werte.ele)?['P_pferd']:[]).concat(R.some(r=>r.werte.kamel)?['K_kamel']:[]).concat(R.filter(r=>r.werte.pferd).map(r=>r.werte.pferd)).concat(R.filter(r=>r.werte.wagen).map(r=>WAG_LENKER[r.werte.wagen])).concat(R.some(r=>r.werte.ele)?['E_elefant']:[]).concat(R.map(traegerFuer).filter(Boolean)))].filter(id=>!GELADEN[id]);
  for(let i=0;i<need.length;i++)try{await paketLaden(need[i],i,need.length,ladeBar);}catch(e){if(need[i].slice(0,2)!=='F_')throw e;console.warn('Fahnenträger fehlt',need[i]);}   // ohne Träger steckt das Feldzeichen wie früher im Boden
}
function markerWeg(){RW.weg();ZM.weg();punktWeg();for(const u of U){for(const o of [u.ring,u.flag,u.auraR])if(o){scene.remove(o);o.traverse(c=>{if(c.geometry&&!FAHNGEOS.has(c.geometry))c.geometry.dispose();});}}}
let gefechtBusy=false;
async function gefechtWaehlen(name){   // Vorlage wählen, fehlende Figurenpakete laden, Aufstellung neu bauen
  const g=name&&typeof name==='object'?name:GEFECHTE.find(x=>x.id===name||x.n===name);if(!g||gefechtBusy)return false;   // auch ein Beschreibungsobjekt (Tests: Spiegel- und Paargefechte)
  if(phase!=='aufstellung'&&phase!=='ende')return false;
  gefechtBusy=true;const alt=phase;phase='laden';
  try{
    const R=gefechtAufloesen(g);
    const ld=$('lade');ld.style.display='flex';const bar=f=>$('balki').style.width=Math.round(f*100)+'%';
    await paketeFuer(R,bar);
    await umgebungLaden();
    ld.style.display='none';
    GEFECHT=g;ROSTER=R;SEITE=g.seiten;umweltBauen(g);
    $('kS0').textContent=SEITE[0];$('kS1').textContent=SEITE[1];
    markerWeg();$('ende').style.display='none';
    blutLeeren();gefallen[0]=gefallen[1]=0;ergebnis=null;if(ZIT)ZIT.reset();pausiert=false;tempoV=1;sel=-1;selM.clear();schlachtZ=0;fensterId=-2;infoId=-1;
    if(HANTIK)HANTIK(ROSTER);einheitenAnlegen();marker();uiBauen();
    setGrafik(grafikName);sturmBlick();
    phase='aufstellung';tickAcc=0;lastZ='';FE_AUF=false;hinweisLeeren();uiAktualisieren();
    return true;
  }catch(e){phase=alt;$('lade').style.display='none';console.error(e);return false;}
  finally{gefechtBusy=false;}
}
function gefechteAuf(){
  const e=$('gefechte');
  e.innerHTML='<h3>Gefecht wählen</h3>'+GEFECHTE.map(g=>'<button class="gf'+(g===GEFECHT?' on':'')+'" data-g="'+g.id+'"><b>'+g.n+'</b><small>'+g.text+'</small></button>').join('');
  e.classList.add('an');
  const b=$('bGefecht').getBoundingClientRect(),h=e.offsetHeight,w=e.offsetWidth;
  e.style.left=Math.max(8,b.left-w-10)+'px';e.style.top=Math.max(8,Math.min(innerHeight-h-8,b.top))+'px';
  e.querySelectorAll('.gf').forEach(k=>{k.onclick=()=>{gefechteZu();if(GEFECHTE.find(g=>g.id===k.dataset.g)!==GEFECHT)gefechtWaehlen(k.dataset.g);};k.addEventListener('pointerdown',ev=>ev.stopPropagation());});
}
function gefechteZu(){$('gefechte').classList.remove('an');}
/* ---- Schlachtordnung vor Beginn (28.12., Moritz: „keine Formationsvorauswahl“). Jede Ordnung verteilt die eigenen Einheiten nach Rollen; die Zeichnung auf dem Täfelchen entsteht aus denselben Plätzen.
   Plätze {u,x,z}: x quer (nach Westen +, wie im Feld), z zum Feind (+). Nur vor Beginn und nur auf Antippen; danach frei verschiebbar. Sturm, Burg und Hinterhalt haben ihre eigene Aufstellung. ---- */
const ORDN_NAME={linie:'Linie mit Reserve',treffen:'Drei Treffen',fluegel:'Starker Flügel',wall:'Schildwall',mond:'Halbmond',haufen:'Gewalthaufen',schuetzen:'Schützen voran',batterie:'Große Batterie'};
const oRolle=u=>u.gen?'gen':u.art?'art':u.ele||u.wagen?'ele':u.def.reit?'reit':u.fern?'fern':u.def.speer?'speer':'schwert';
const oBreit=u=>u.art||u.ele||u.wagen?u.rx*2:(u.br-1)*u.abx+2,oTief=u=>u.art?8:Math.max(4,(u.tief-1)*u.abz+2);
const ordnungMoeglich=()=>phase==='aufstellung'&&!WA&&!BU&&!HINT&&!LAU;
const eigene=()=>U.filter(u=>u.side===0&&u.state!=='wartet'&&!gone(u));
function volkArt(){const k=(ROSTER.find(r=>r.s===0)||{}).kultur||'';return /latein/.test(k)?'rom':/griech|hellen|makedon/.test(k)?'hellas':/german|nord|kelt|brit|slaw|iber|thrak/.test(k)?'nord':/punisch|berber|arab|persi|steppe|semit|aegypt|osman|türk/.test(k)?'ost':'sonst';}
function epocheHeer(){const n=[0,0,0,0,0];for(const r of ROSTER)if(r.s===0)n[Math.max(0,Math.min(4,r.epoche|0))]++;return n.indexOf(Math.max(...n));}
function ordnungen(L){   // fünf bis sieben passende, die des Volkes zuerst
  const ep=epocheHeer(),v=volkArt(),n=k=>L.filter(u=>k.includes(oRolle(u))).length,F=n(['speer','schwert','ele']),S=n(['fern']),R=n(['reit']),A=n(['art']);
  const ok={linie:L.length>=3,treffen:ep!==3&&F>=4,fluegel:F>=3&&ep!==2,wall:ep<=2&&F>=3&&!(ep===0&&v==='rom'),mond:F>=3&&R>=1,haufen:(ep>=1&&ep<=3||ep===0&&(v==='nord'||v==='hellas'))&&F>=3,schuetzen:S>=1&&F>=2,batterie:ep>=3&&A>=1};
  const R0=ep>=3?['linie','batterie','schuetzen','haufen','treffen','mond','fluegel','wall']:{rom:['treffen','linie','fluegel','mond','schuetzen','haufen','wall'],hellas:['fluegel','wall','linie','haufen','mond','schuetzen','treffen'],nord:['wall','haufen','linie','schuetzen','fluegel','mond','treffen'],ost:['mond','linie','schuetzen','fluegel','treffen','wall','haufen'],sonst:['linie','wall','treffen','haufen','mond','schuetzen','fluegel']}[v];
  return R0.filter(k=>ok[k]).slice(0,7);
}
function ordnungPlan(art,L){
  const O=[],g=k=>L.filter(u=>k.includes(oRolle(u))),F=g(['schwert','speer','ele']),S=g(['fern']),R=g(['reit']),G=g(['gen']),A=g(['art']),Sp=F.filter(u=>oRolle(u)==='speer'),Sw=F.filter(u=>oRolle(u)!=='speer');
  const breite=(M,gap)=>M.reduce((a,u)=>a+oBreit(u),0)+gap*Math.max(0,M.length-1);
  const reihe=(M,z,gap,mitte,dz)=>{let x=(mitte||0)-breite(M,gap)/2;M.forEach((u,i)=>{const w=oBreit(u);O.push({u,x:x+w/2,z:z+(dz?dz(i,M.length):0)});x+=w+gap;});return breite(M,gap)/2;};
  const flanken=(M,halb,z,dz)=>{const r=[halb,halb];M.forEach((u,i)=>{const s=i%2,w=oBreit(u);O.push({u,x:(s?-1:1)*(r[s]+7+w/2),z:z+(dz||0)*((i/2)|0)});r[s]+=w+3;});};
  const aussen=(a,b)=>{const h=Math.ceil(b.length/2);return b.slice(0,h).concat(a,b.slice(h));};   // a in die Mitte, b auf die Flügel
  const fest=S.filter(u=>FLACH[u.fern.typ]),bogen=S.filter(u=>!FLACH[u.fern.typ]);   // Flachschuss braucht freies Feld, Bogenschuss darf hinten stehen
  if(art==='linie'){const nr=F.length>=7?2:F.length>=4?1:0,res=Sw.concat(Sp).slice(0,nr),vorn=F.filter(u=>!res.includes(u));
    const h=reihe(aussen(aussen(vorn.filter(u=>oRolle(u)!=='speer'),vorn.filter(u=>oRolle(u)==='speer')),fest.concat(A)),0,4);
    reihe(bogen,-13,6);reihe(res,-28,12);reihe(G,-42,6);flanken(R.slice(),h,-3);}
  else if(art==='treffen'){const M=Sw.concat(Sp),k=Math.ceil(M.length/3),a=M.slice(0,k),b=M.slice(k,2*k),c=M.slice(2*k),luecke=a.length?oBreit(a[0])*.85:12;
    const h=reihe(a,0,luecke);reihe(b,-16,luecke);reihe(c,-32,luecke);reihe(S,15,10);reihe(A,-44,12);reihe(G,-48,6,A.length?30:0);flanken(R,Math.max(h,breite(b,luecke)/2),-6);}
  else if(art==='fluegel'){const M=Sp.concat(Sw),nd=Math.min(3,Math.floor(M.length/3)),stark=M.slice(0,nd*2),rest=M.slice(nd*2);   // +x ist die linke Seite des Blicks, rechts also -x
    let x=0;stark.slice(0,nd).forEach((u,i)=>{const w=oBreit(u),t=stark[nd+i];x-=w/2;O.push({u,x,z:4},{u:t,x,z:4-oTief(u)-4});x-=w/2+2;});
    let y=0;rest.forEach((u,i)=>{const w=oBreit(u);y+=w/2+(i?5:2);O.push({u,x:y,z:-4-6*i});y+=w/2;});
    const h0=-x,h1=y;reihe(bogen,-6-6*rest.length-6,6,h1/2);reihe(fest.concat(A),8,6,h1/2+4);reihe(G,-30,6,-h0/2);
    const rr=Math.max(0,R.length-1);let q=h0+7;R.slice(0,rr||R.length).forEach(u=>{const w=oBreit(u);O.push({u,x:-q-w/2,z:6});q+=w+3;});if(rr)O.push({u:R[rr],x:h1+10+oBreit(R[rr])/2,z:-4-6*rest.length});}
  else if(art==='wall'){const M=aussen(Sp,Sw),zwei=M.length>8,a=zwei?M.slice(0,Math.ceil(M.length/2)):M,b=zwei?M.slice(a.length):[];
    const h=reihe(a.concat(fest,A),0,.8);reihe(b,-11,.8);reihe(bogen,zwei?-22:-12,3);reihe(G,zwei?-34:-24,6);flanken(R,h,-16);}
  else if(art==='mond'){const M=aussen(Sw,Sp),n=M.length;const h=reihe(M,0,3,0,(i,n)=>-9+22*Math.pow(n>1?Math.abs(i/(n-1)*2-1):0,1.6));
    reihe(bogen.concat(fest),9,7);reihe(A,-24,14);reihe(G,-22,6);flanken(R,h,20,3);}
  else if(art==='haufen'){const M=Sp.concat(Sw),n=Math.max(1,Math.min(4,Math.ceil(M.length/2))),spalt=n*14<30?16:Math.max(...M.map(oBreit))+9;
    M.forEach((u,i)=>{const c=i%n,t=(i/n)|0;O.push({u,x:(c-(n-1)/2)*spalt,z:-t*(oTief(u)+1.5)-(c===0||c===n-1?0:-3)});});
    const h=(n-1)/2*spalt+spalt/2;flanken(S,h-4,3);const h2=h+(S.length?breite(S.slice(0,Math.ceil(S.length/2)),3)+4:0);flanken(R,h2,-5);reihe(A,13,spalt-6);reihe(G,-30,6);}
  else if(art==='schuetzen'){const h=reihe(aussen(S,A),0,5);reihe(aussen(Sw,Sp),-18,9);reihe(G,-34,6);flanken(R,Math.max(h,breite(F,9)/2),-12);}
  else if(art==='batterie'){const li=Math.ceil(F.length/2),vorn=F.slice(0,li).concat(A,F.slice(li));const h=reihe(vorn,0,4);reihe(fest,13,14);reihe(bogen,-13,6);reihe(G,-28,6);flanken(R,h,-18);}
  for(const u of L)if(!O.some(o=>o.u===u))O.push({u,x:0,z:-52});
  return O;
}
const ORDN_KEY='schlachtOrdnung';
function eigeneLesen(){try{const a=JSON.parse(localStorage.getItem(ORDN_KEY));if(Array.isArray(a))return[0,1,2].map(i=>Array.isArray(a[i])&&a[i].length?a[i]:null);}catch(e){}return[null,null,null];}
function eigeneSchreiben(a){try{localStorage.setItem(ORDN_KEY,JSON.stringify(a));return true;}catch(e){return false;}}
function ordnungAnker(){const R=ROSTER.filter(r=>r.s===0&&!r.verst);let zv=Math.max(...R.filter(r=>!r.werte.reit).map(r=>r.z),-1e9);return{x:R.reduce((a,r)=>a+r.x,0)/(R.length||1),z:zv<-1e8?-50:zv};}   // Bezugspunkt: die Aufstellung, mit der das Gefecht beginnt
function ordnungSpeichern(k){const L=eigene();if(!L.length||!ordnungMoeglich())return false;const m=ordnungAnker(),a=eigeneLesen();
  a[k]=L.map(u=>({r:oRolle(u),x:Math.round((u.cx-m.x)*10)/10,z:Math.round((u.cz-m.z)*10)/10,br:u.br}));const ok=eigeneSchreiben(a);hinweis(ok?'Eigene Ordnung gespeichert':'Dieses Gerät erlaubt kein Speichern');ordnungBauen();return ok;}
function ordnungEigen(sp,L){   // gespeicherte Plätze nach Rollen auf die heutigen Einheiten verteilen
  const O=[],ERSATZ={speer:'schwert',schwert:'speer',ele:'reit',reit:'schwert',fern:'schwert',art:'fern',gen:'schwert'},rest={};
  for(const rolle of['speer','schwert','fern','reit','gen','art','ele']){const M=L.filter(u=>oRolle(u)===rolle).sort((a,b)=>a.cx-b.cx);if(!M.length)continue;
    let q=sp.filter(p=>p.r===rolle),ers=false;if(!q.length){q=sp.filter(p=>p.r===ERSATZ[rolle]);ers=true;}if(!q.length)q=sp;q=q.slice().sort((a,b)=>a.x-b.x);
    const n=M.length,m=q.length;M.forEach((u,i)=>{const j=n<=m?(n===1?(m-1)>>1:Math.round(i*(m-1)/(n-1))):i%m,lage=n<=m?0:(i/m)|0;O.push({u,x:q[j].x,z:q[j].z-14*lage-(ers?14:0),br:ers?0:q[j].br});});}
  return O;
}
function ordnungStellen(O,eig){   // Plätze ins Gelände: vor die eigene Seite, dann Überschneidungen auseinanderschieben (Fluss, Felsen und Häuser schiebt platziere heraus)
  const{x:mx,z:zv}=ordnungAnker();
  let zmax=-1e9,zmin=1e9,xa=0;for(const o of O){zmax=Math.max(zmax,o.z);zmin=Math.min(zmin,o.z);xa=Math.max(xa,Math.abs(o.x));}
  let az=Math.min(zv,-24-zmax);az=Math.max(az,-FELD_Z+9-zmin);const ax=Math.max(-FELD_X+9+xa,Math.min(FELD_X-9-xa,mx));
  for(const o of O){const u=o.u;if(o.br&&o.br!==u.br)setBreite(u,o.br*u.abx);u.f=0;u.festF=u.zielF=null;platziere(u,ax+o.x,az+o.z);}
  for(let it=0;it<10;it++){let n=0;for(let i=0;i<O.length;i++)for(let k=i+1;k<O.length;k++){const a=O[i].u,b=O[k].u,dx=b.cx-a.cx,dz=b.cz-a.cz,px=(oBreit(a)+oBreit(b))/2+.5-Math.abs(dx),pz=(oTief(a)+oTief(b))/2+.5-Math.abs(dz);if(px<=.4||pz<=.4)continue;n++;
        if(px<pz*2){const s=(dx>=0?1:-1)*(px/2+.2);platziere(a,a.cx-s,a.cz);platziere(b,b.cx+s,b.cz);}else{const hinten=dz<0||dz===0?b:a;platziere(hinten,hinten.cx,hinten.cz-pz-.3);}}
    if(!n)break;}
}
let ordnAn=null,ordnWahl='';
function ordnungWaehlen(k){const L=eigene();if(!ordnungMoeglich()||!L.length)return false;
  if(typeof k==='number'){const sp=eigeneLesen()[k];if(!sp)return false;ordnungStellen(ordnungEigen(sp,L));}else{if(!ordnungen(L).includes(k))return false;ordnungStellen(ordnungPlan(k,L));}
  ordnWahl=String(k);ereignis('horn',L[0].cx,L[0].cz);ordnungMarke();if(innerHeight<=500)ordnungZu();uiAktualisieren();return true;}
function ordnungMarke(){for(const b of $('ordn').querySelectorAll('[data-o]'))b.classList.toggle('on',b.dataset.o===ordnWahl);}
function ordnungBild(c,P){   // P: [{r,x,z,w,t}] – von oben, der Feind oben (roter Keil)
  const d=2,W=c.width=88*d,H_=c.height=62*d,g=c.getContext('2d');
  const gr=g.createRadialGradient(W/2,H_*.45,4,W/2,H_/2,W*.7);gr.addColorStop(0,'#5b5136');gr.addColorStop(1,'#2b2517');g.fillStyle=gr;g.fillRect(0,0,W,H_);
  let q=7;for(let i=0;i<260;i++){q=q*48271%2147483647;const x=q%W;q=q*48271%2147483647;g.fillStyle=i%2?'#ffffff0c':'#0000001c';g.fillRect(x,q%H_,2,2);}   // Körnung
  g.fillStyle='#b8462f';g.beginPath();g.moveTo(W/2-13,2);g.lineTo(W/2+13,2);g.lineTo(W/2,11);g.fill();
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p.x-p.w/2);x1=Math.max(x1,p.x+p.w/2);z0=Math.min(z0,p.z-p.t/2);z1=Math.max(z1,p.z+p.t/2);}
  const m=Math.min((W-10)/Math.max(30,x1-x0),(H_-24)/Math.max(20,z1-z0)),mx=(x0+x1)/2,mz=(z0+z1)/2;
  for(const p of P){const x=W/2-(p.x-mx)*m,y=(H_+10)/2-(p.z-mz)*m,w=Math.max(7,p.w*m-1.5),h=Math.max(8,Math.min(15,p.t*m));
    g.lineWidth=1.6;g.strokeStyle='#160f06';
    const f=g.createLinearGradient(0,y-h/2,0,y+h/2);f.addColorStop(0,'#f0d79a');f.addColorStop(1,'#a87a38');g.fillStyle=f;
    if(p.r==='reit'){g.beginPath();g.moveTo(x-w/2,y+h/2+1);g.lineTo(x,y-h/2-3);g.lineTo(x+w/2,y+h/2+1);g.closePath();g.fill();g.stroke();}
    else if(p.r==='fern'){const n=Math.max(3,Math.round(w/7));for(let i=0;i<n;i++){g.beginPath();g.arc(x-w/2+(i+.5)*w/n,y+(i%2?1.5:-1.5),2.9,0,TAU);g.fill();g.stroke();}}
    else if(p.r==='art'){g.fillRect(x-2.5,y-10,5,12);g.strokeRect(x-2.5,y-10,5,12);for(const s of[-1,1]){g.beginPath();g.arc(x+s*5,y+1,4,0,TAU);g.fill();g.stroke();}}
    else if(p.r==='gen'){g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,rr=i%2?4:9;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fillStyle='#ffe9ad';g.fill();g.stroke();}
    else{g.fillRect(x-w/2,y-h/2,w,h);g.strokeRect(x-w/2,y-h/2,w,h);
      if(p.r==='speer'){g.strokeStyle='#f3deaa';g.lineWidth=1.4;for(let i=x-w/2+2.5;i<x+w/2-1;i+=4.5){g.beginPath();g.moveTo(i,y-h/2);g.lineTo(i,y-h/2-6);g.stroke();}}
      else{g.strokeStyle='#5d3f15';g.lineWidth=1.2;g.beginPath();g.moveTo(x-w/2+1,y);g.lineTo(x+w/2-1,y);g.stroke();}}
  }
}
function ordnungBauen(){
  const e=$('ordn').querySelector('.oz');e.textContent='';const L=eigene();if(!L.length)return;
  const bild=O=>O.map(o=>({r:oRolle(o.u),x:o.x,z:o.z,w:oBreit(o.u),t:oTief(o.u)}));
  const karte=(klasse_,name,attr)=>{const b=document.createElement('button');b.className='ok'+klasse_;if(attr!=null)b.dataset.o=attr;b.setAttribute('aria-label',name);e.appendChild(b);return b;};
  const tipp=(b,fn)=>{let p=null;b.addEventListener('pointerdown',ev=>{ev.stopPropagation();p=[ev.clientX,ev.clientY];});b.addEventListener('pointerup',ev=>{ev.stopPropagation();if(p&&Math.hypot(ev.clientX-p[0],ev.clientY-p[1])<12)fn();p=null;});b.addEventListener('pointercancel',()=>{p=null;});};   // Wischen rollt die Leiste
  const bez=(b,P,t)=>{const c=document.createElement('canvas');ordnungBild(c,P);b.appendChild(c);const sp=document.createElement('span');sp.textContent=t;b.appendChild(sp);};
  for(const k of ordnungen(L)){const n=k==='fluegel'&&volkArt()==='hellas'?'Phalanx, rechts stark':ORDN_NAME[k],b=karte('',n,k);bez(b,bild(ordnungPlan(k,L)),n);tipp(b,()=>ordnungWaehlen(k));}
  const tr=document.createElement('i');tr.className='otr';e.appendChild(tr);
  const A=eigeneLesen();let leer=false;
  for(let k=0;k<3;k++){if(A[k]){const b=karte('', 'Eigene Ordnung '+(k+1),k);bez(b,A[k].map(p=>({r:p.r,x:p.x,z:p.z,w:p.r==='art'?12:p.r==='reit'?14:13,t:6})),'Eigene '+(k+1));tipp(b,()=>ordnungWaehlen(k));
      const x=document.createElement('span');x.className='weg';x.setAttribute('role','button');x.setAttribute('aria-label','Eigene Ordnung '+(k+1)+' löschen');b.appendChild(x);tipp(x,()=>{const a=eigeneLesen();a[k]=null;eigeneSchreiben(a);ordnungBauen();});}
    else if(!leer){leer=true;const b=karte(' leer','Aufstellung als eigene Ordnung speichern');b.innerHTML='<em>+</em><span>Eigene speichern</span>';tipp(b,()=>ordnungSpeichern(k));}}
  ordnungMarke();
}
let ordnStand='';
function ordnungPflegen(){   // aus uiAktualisieren
  const geht=ordnungMoeglich()&&eigene().length>1;$('bOrdnung').hidden=!geht;
  if(geht&&ordnAn===null)ordnAn=innerHeight>500;
  const an=geht&&ordnAn;klasse($('ordn'),'an',an);klasse($('bOrdnung'),'an',an);
  if(geht){btnText('bOrdnung','Ordnung','Schlachtordnung wählen');btnBild('bOrdnung','ordnung');}
  if(an){const s=GEFECHT.id+':'+U.length+':'+eigene().map(u=>u.i).join();if(s!==ordnStand||!$('ordn').querySelector('.ok')){ordnStand=s;ordnungBauen();}}
}
function ordnungZu(){if(ordnAn){ordnAn=false;klasse($('ordn'),'an',false);klasse($('bOrdnung'),'an',false);}}
$('bGefecht').onclick=()=>{if($('gefechte').classList.contains('an'))gefechteZu();else gefechteAuf();};
$('bGefecht').addEventListener('pointerdown',e=>e.stopPropagation());
lis(document,'pointerdown',e=>{if($('gefechte').classList.contains('an')&&!$('gefechte').contains(e.target)&&!$('bGefecht').contains(e.target))gefechteZu();},true);

/* Aufstellung aus einer Gefechtsbeschreibung g {seiten,einheiten:[{s,volk,kultur,rolle,…,x,z}]} aufbauen (Hauptspiel: ohne eigene Schleife, Aufruf von außen) */
async function beginne(g,grafik){
  if(OPT.fps===false)$('fps').style.display='none';   // Bilderanzeige nur auf Wunsch (Hauptspiel: Einstellung Leistungsanzeige)
  groesse();
  if(BESUCH){const t=$('lade').querySelector('.titel');if(t)t.textContent=OPT.stadtplan.ort;}
  const balken=f=>{if(!abbauT)$('balki').style.width=Math.round(f*100)+'%';},ladeBar=f=>balken(f*.7),luft=()=>new Promise(r=>setTimeout(r,30));
  if(LFORM){const t=$('lade').querySelector('.titel');if(t&&!BESUCH)t.textContent=(GEL.name?GEL.name+' – ':'')+LNAME[LFORM]+(FLU?' am Fluss':LP.ks?' an der Küste':'');}
  $('ladez').textContent='Kampagnendaten …';
  KAMP=await (await holFest(AS+'einheiten_kampagne.json')).json();
  GEFECHT=g;ROSTER=gefechtAufloesen(GEFECHT);SEITE=GEFECHT.seiten;
  $('kS0').textContent=SEITE[0];$('kS1').textContent=SEITE[1];
  await paketeFuer(ROSTER,ladeBar);
  balken(.74);await umgebungLaden();
  if(abbauT)return false;
  $('ladez').textContent='Gelände …';balken(.8);await luft();if(abbauT)return false;
  umweltBauen(g);balken(.9);$('ladez').textContent='Aufstellung …';await luft();if(abbauT)return false;
  if(BESUCH&&(OPT.extern||BESUCH.leute)){await STADTLEUTE.laden();if(abbauT)return false;}
  if(HANTIK)HANTIK(BESUCH?BESUCH.roster():ROSTER);einheitenAnlegen();marker();uiBauen();
  {let gr=grafik;
   if(!STUFEN[gr])gr=HANDY?'mittel':'hoch';
   setGrafik(gr);}
  if(bildAn('eck'))try{eckSchatten();}catch(e){console.warn('Eckschatten',e);}
  await FOTO.himmelUeberall();if(abbauT)return false;
  sturmBlick();$('ladez').textContent='Truppen treten an …';await luft();if(abbauT)return false;await vorwaermen();if(abbauT)return false;await probelauf();if(abbauT)return false;
  phase='aufstellung';TON.bereit();balken(.96);
  uiAktualisieren();
  if(OPT.extern&&BESUCH&&!BESUCH.start())return false;
  if(OPT.extern){const b0=bildN,t0=performance.now();while(!abbauT&&bildN<b0+3&&performance.now()-t0<20000)await new Promise(r=>setTimeout(r,60));if(abbauT)return false;}   // Schirm bleibt, bis das Feld wirklich gezeichnet ist
  balken(1);$('lade').style.display='none';
  return true;
}
async function laden(){
  let g=null;try{const q=new URLSearchParams(location.search).get('g');g=STUFEN[q]?q:localStorage.getItem('schlachtGrafik');}catch(e){}
  await beginne(BESUCH?BESUCH.gefecht():GEFECHTE[0],g);
  if(BESUCH){BESUCH.start();window.STADTBESUCH=BESUCH.api;}
  requestAnimationFrame(schleife);
}
function feldherrInfo(g){   // lebt: nicht gefallen (auch geflohen); verwundet: lebt mit weniger als 60 % Leben
  return{name:g.gname,lebt:!!g.genAlive,verwundet:!!(g.genAlive&&(g.genWund||(g.genId>=0&&sHP[g.genId]<g.genHP0*.6)))};
}
function ergebnisDaten(rz){   // Ergebnis für das Hauptspiel: je Einheit Start-Figuren, Rest, Geflohene, Gefallene
  return{sieg:ergebnis==='sieg',rueckzug:!!rz,zeit:Math.round(schlachtZ),seiten:SEITE.slice(),lager:FWK?FWK.stand():undefined,orte:ORTE?ORTE.stand.orte.map(o=>({typ:o.typ,bes:o.bes})):undefined,burg:BU?BU.stand:undefined,zitadelle:ZIT?ZIT.daten(ergebnis==='sieg'):undefined,
    feldherr:[0,1].map(sd=>{const g=U.find(u=>u.gen&&u.side===sd);return g?feldherrInfo(g):null;}),   // je Seite: {name, lebt, verwundet} (null: kein Feldherr)
    einheiten:U.map(u=>{const z=ZIT&&ZIT.S().wahl==='halten'&&ZIT.S().gar.has(u.i);return{tag:u.ein.tag,mil:!!u.ein.mil,seite:u.side,name:u.name,np:u.np,rest:z?0:u.strength,geflohen:z?0:u.fled,zit:z?u.strength:undefined,gefallen:u.gef,kills:u.kills||0,mut:Math.round(u.prot?u.prot.m:u.morale),mutE:Math.max(0,Math.round(u.morale)),kontakt:u.prot?u.prot.a:null,kampf:u.prot?u.prot.k:null,flanke:u.prot?u.prot.f:null,gedraenge:u.prot?u.prot.g:null,gegner:u.prot?u.prot.n:0,flucht:u.fluchtZ==null?null:u.fluchtZ,verst:u.ank?(u.ank.da?u.ank.zeit:-1):undefined,gefangen:u.gefangen||undefined};})};
}
function abbau(){   // Szene, Geometrien, Texturen, Ton, Zuhörer freigeben; gemeinsamen Renderer zurücksetzen
  if(abbauT)return;abbauT=true;phase='aus';
  if(FWK){try{FWK.bild.weg();}catch(e){}FWK=null;}
  for(const f of ZL.splice(0))try{f();}catch(e){}
  clearTimeout(hinweisTm);
  try{SCHFEST.weg();}catch(e){}
  try{TON.abbau();}catch(e){}
  scene.traverse(o=>{
    try{if(o.geometry)o.geometry.dispose();}catch(e){}
    const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    for(const m of ms)try{m.dispose();}catch(e){}
    try{if(o.customDepthMaterial)o.customDepthMaterial.dispose();}catch(e){}
    try{if(o.isInstancedMesh)o.dispose();}catch(e){}
  });
  try{if(FERNRT)FERNRT.dispose();}catch(e){}
  for(const m of GMATS)try{m.dispose();}catch(e){}
  for(const k in FAHNTEX)FAHNTEX[k].dispose();for(const g of FAHNGEOS)g.dispose();
  for(const x of TEXS)try{x.dispose();x.onUpdate=null;x.image=null;x.mipmaps=[];}catch(e){}   // Bilddaten loslassen: Wer die Schlacht noch irgendwo festhält, hielt sonst je Schlacht rund 60 MB im Hauptspeicher
  TEXS.length=0;KIT.length=0;for(const k in BEW)delete BEW[k];
  try{if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}catch(e){}
  try{scene.clear();}catch(e){}
  THREE.ShaderChunk.fog_fragment=FOG0[0];THREE.ShaderChunk.fog_pars_fragment=FOG0[1];THREE.ShaderChunk.fog_vertex=FOG0[2];THREE.ShaderChunk.fog_pars_vertex=FOG0[3];THREE.ShaderChunk.common=COM0;THREE.ShaderChunk.shadowmap_pars_fragment=SCH0;[THREE.ShaderChunk.lights_fragment_begin,THREE.ShaderChunk.shadowmask_pars_fragment,THREE.ShaderChunk.aomap_fragment]=LFB0;for(const k of['lambert','phong','physical']){delete THREE.ShaderLib[k].uniforms.uSonK;delete THREE.ShaderLib[k].uniforms.uSonP;delete THREE.ShaderLib[k].uniforms.uWolk;/* fehlte: hielt auf „mittel“ und „hoch“ die ganze Schlacht im Hauptspeicher fest */}try{NACHB.weg();SPIEGEL.weg();SONNE.weg();}catch(e){}
  if(R0){if(R0.gf!=null)renderer.gammaFactor=R0.gf;renderer.outputEncoding=R0.enc;renderer.toneMapping=R0.tm;renderer.toneMappingExposure=R0.ex;renderer.shadowMap.enabled=R0.sh;renderer.shadowMap.type=R0.st;}
  U.length=0;karten.length=feinde.length=BN.length=0;selM.clear();
  WURZ.textContent='';
}
/* Testseite ?verst=1 (R5): jedes Gefecht bekommt je Seite 2 Verstärkungen (Kopien von Fußeinheiten), Ankunft ab 60 s, dann alle 20 s, von links / rechts */
if(OPT.standalone){try{if(new URLSearchParams(location.search).get('verst')==='1')for(const g of GEFECHTE)for(const sd of [0,1]){
  const L=g.einheiten.filter(d=>d.s===sd&&d.tag!=='gen'&&(d.rolle==='sword'||d.rolle==='spear'));
  for(let k=0;k<2&&L.length;k++)g.einheiten.push(Object.assign({},L[k%L.length],{x:k?60:-60,z:sd?96:-96,verst:{t:60+20*k,rand:k?'rechts':'links'}}));}}catch(e){console.warn(e);}}
/* Testseite ?art=<Epoche>,<Variante>,<Kultur> (R6): jedes Gefecht bekommt je Seite eine Artillerie-Einheit (Torsionsgeschütze) hinter der Linie, seitlich versetzt */
if(OPT.standalone){try{if(new URLSearchParams(location.search).get('art'))for(const g of GEFECHTE)for(const sd of [0,1]){
  const b=g.einheiten.find(d=>d.s===sd&&d.tag!=='gen'&&d.rolle==='sword')||g.einheiten.find(d=>d.s===sd);if(!b)continue;
  const q=new URLSearchParams(location.search).get('art').split(',');g.einheiten.push({s:sd,volk:b.volk,kultur:q[2]||b.kultur,rolle:'art',variante:q[1]||undefined,epoche:+q[0],x:sd?-110:110,z:sd?112:-112});}}catch(e){console.warn(e);}}
if(OPT.standalone)laden().catch(e=>{$('ladez').textContent='Fehler: '+e.message;console.error(e);});

/* Test-Schnittstelle (Testseite: window.SCHLACHT; Hauptspiel: ESCH.api) */
return{
  beginne,abbau,schleife,ergebnisDaten,get bdiffName(){return BD?BD.n:null;},get kiIntervall(){return KI_IV;},get abgebaut(){return abbauT;},
  get phase(){return phase;},get pausiert(){return pausiert;},get tempoWert(){return tempoV;},get zeit(){return spielzeit;},
  get units(){return U;},get gefallen(){return gefallen.slice();},get ergebnis(){return ergebnis;},get fps(){return fpsLog;},
  get besuch(){return BESUCH&&BESUCH.an?BESUCH.api:null;},
  get orte(){return ORTE?ORTE.stand:null;},get burg(){return BU?BU.stand:null;},_bu:BU,get zitadelle(){return ZIT?Object.assign({},ZIT.S(),{gar:[...ZIT.S().gar],T:ZIT.T_HOF,X:ZIT.form.X,Z:ZIT.form.Z,E:ZIT.form.E,k:ZIT.form.k,fx:ZIT.form.fx,fz:ZIT.form.fz}):null;},zitadelleWahl(w){return ZIT?ZIT.wahl(w):false;},zitadelleFall(){return ZIT?ZIT.stadtFaellt():false;},burgWahl(w){return BU?BU.wahl(w):false;},
  get punkt(){return PK?{x:PK.x,z:PK.z,r:PK.r,seite:PK.seite,zeit:PK.zeit,uhr:PK.uhr,a:PK.a,d:PK.d,fertig:PK.fertig,ring:!!PK.ring}:null;},
  get _vorst(){return VORST;},_rg:(x,z)=>{RI.at(x,z);return[_wgs,_wgd,_wgr,_wgt];},_gas:(a,b,c,d)=>RI.gasse(a,b,c,d)?[_fx,_fz]:null,
  get tris(){return KIT.map(k=>k.tris);},get _figuren(){return{KIT,sX,sZ,sSt,sUnit,sKit,sCur,CN,NA,U};},   // nur für Tests (figurheil_t.js)
  get _szene(){return{scene,camera,renderer,KIT,LODV,VEG,UMW,KRAM,GARB,GRAS,KORNR,blobMesh,gelNetz,gelAussen,HSTADT,STUFE,SONNE,SD,H,baueInstanzen,BFELD};},   // nur für Tests (blickfeld_mess.js, blickfeld_t.js)
_wz:(a,b,c,d,p)=>{let x=c,z=d;if(WA&&wandZiel(a,b,c,d,true)){x=_fx;z=_fz;}const l=Math.hypot(x-a,z-b)||1e-6,k=Math.min(1,1/l);let n=a+(x-a)*k,m=b+(z-b)*k;if(wandPush(n,m,.5,true)){n=_hx;m=_hz;}return[n,m];},get _ri(){return RI;},get _tritt(){return TRITT;},_wehrB(i,q){return wehrBefehl(i,q);},get nachbild(){return NACHB;},get feuer(){return FEU;},get spiegel(){return SPIEGEL;},get sonne(){return SD;},get licht(){return LAGE;},get sonnenkarte(){return SONNE;},get _gl(){return renderer;},_wd(x,z){return wandD(z,x).toFixed(1);},_stB(i,q){return sturmBefehl(i,q);},_innen(u){return wandInnen(u.cz,u.cx);},get _wa(){return WA;},get _veg(){return{N:NEARGEO,S:VEGGEO.stein,A:atlas,T:THREE};},get zaehler(){return zaehler;},
  get zeichnen(){return{aufrufe:renderer.info.render.calls,dreiecke:renderer.info.render.triangles,geometrien:renderer.info.memory.geometries,texturen:renderer.info.memory.textures};},
  stirb(id){sterbeDir(id,0,1,U.find(v=>v.side!==sSide[id]),false);},   /* nur für Bilder und Tests */
  soldat(id){return{x:sX[id],z:sZ[id],st:sSt[id],act:sAct[id],hp:sHP[id],fat:sFat[id],clip:CN[sCur[id]],foe:sFoe[id],unit:sUnit[id],pferd:pCur[id]>=0?(U[sUnit[id]].ele?EFN:PFN)[pCur[id]]:null,ch:sCh[id],rush:sRush[id],v:Math.hypot(sVX[id],sVZ[id]),reit:sRt[id],ele:!!(sRt[id]&&U[sUnit[id]].ele),pan:sPanK[id],hurt:sHurt[id],rad:sRad[id],tr:U[sUnit[id]].traeger===id};},
  elefPanik(i,w){const u=U[i];if(!u||!u.ele)return -1;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_KAMPF&&!sPanK[id]){panikStart(id,u);if(w!=null)sPA[id]=w;return id;}}return -1;},   // nur für Tests / Bilder
  get umwelt(){const o={hindernisse:HN,gruppen:HC.slice(),teile:{}};for(const k in UMW)o.teile[k]={n:UMW[k].n,sichtbar:UMW[k].m.count};o.liste=HIND.map(h=>[h.k||'',Math.round(h.x*10)/10,Math.round(h.z*10)/10,h.r]);return o;},
  faehigkeit(i,n){const u=U[i];return u?faehigAnwenden(u,n||faehigWahl(u)):false;},faehig(i){const u=U[i];return u?{liste:faehigListe(u),wahl:faehigWahl(u),fa:u.fa,salveVerbr:u.salveVerbr,salveT:u.salveT,salveBereit:salveBereit(u)}:null;},
  loesen(i){return loesen(U[i]);},sammeln(s){return sammeln(s==null?0:s);},anfeuern(s){return anfeuern(s==null?0:s);},get abklingzeit(){return FK;},
  feldherr(sd){const g=U.find(u=>u.gen&&u.side===sd);if(!g)return null;const id=g.genId;return Object.assign(feldherrInfo(g),{i:g.i,id,x:sX[id],z:sZ[id],st:sSt[id],hp:sHP[id],hp0:g.genHP0,aura:g.aura,auraW:g.auraW,schritt:sGen[id]});},
  feldherrLeben(sd,f){const g=U.find(u=>u.gen&&u.side===sd&&u.genAlive);if(g)sHP[g.genId]=g.genHP0*f;},   // nur für Tests
  druck(i,w){if(U[i])U[i].druck=+w||0;},
  tötefeldherr(sd){const g=U.find(u=>u.gen&&u.side===sd&&u.genAlive);if(!g)return false;sHP[g.genId]=0;sterbeDir(g.genId,0,1,U.find(u=>u.side!==sd)||g,1);return true;},
  get ton(){return TON.info();},get geschosse(){return G;},get ereignisse(){return evZ;},get auswahl(){return[...selM];},get schlachtZeit(){return schlachtZ;},
  zuschlagen,get lauer(){return LAU?{an:LAU.an,teil:LAU.teil,txt:LAU.txt,p:LAU.p}:null;},get regie(){return REG?{k:REG.k,t:REG.t,n:REG.L.length,z:REG.z,kino:REG.kino}:null;},regieAus,
  get kino(){return{n:AUG.n,uhr:AUG.uhr,letzt:AUG.letzt,q:AUG.q.map(c=>c.typ),log:AUG.log.slice(),nein:AUG.nein.slice()};},_kinoFrei(){AUG.n=0;AUG.letzt=-1e9;ZIEHT=-1e9;},
  _kinoSchalter(v){OPT.regie=v;},_kinoNur(t){AUG.nur=t||'';},_kinoHalt(){if(REG)REG.ende=1e15;},_kinoLauf(){return camera.position.toArray().concat(camera.fov,camera.near,REG?1:0);},_kinoWahl(c){const r=kinoWahl(c);return r.e?{shot:r.e.name,wert:r.wert}:r;},_heer(i){return augenblick('heer',i);},_kam(){return[az,el,dist,ziel.x,ziel.z];},get augenblicke(){return AUG.n;},
  start,befehl,angriff,neu,waehle:select,setGrafik,get grafik(){return grafikName;},hoehe:H,wald:WF,vegInfo,lodUpdate,
  kamera(a,e,d,x,z){az=a;el=e;dist=d;ziel.x=x;ziel.z=z;camSetzen();},
  tempo(n){tempoV=Math.max(.1,Math.min(30,+n||1));uiAktualisieren();},
  pause(p){pausiert=p===undefined?!pausiert:!!p;uiAktualisieren();},
  hinweise(){return[HW.j&&HW.j.t,...HW.L.map(q=>q.t)].filter(Boolean);},vorStellen(i,q){return phase==='aufstellung'&&U[i]?vorStellen(U[i],q,0):false;},stellen(i,x,z){if(phase==='aufstellung'&&U[i])platziere(U[i],x,z);},
  versetzen(i,x,z){const u=U[i];if(!u)return;const dx=x-u.cx,dz=z-u.cz;u.cx=x;u.cz=z;u.mx+=dx;u.mz+=dz;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0){sX[id]+=dx;sZ[id]+=dz;}}},   // nur für Tests: Einheit samt Soldaten umsetzen
  _wand(L){for(const[k,a]of L){const w=WA.L[k+3];w.hp=w.max*a;if(a<=0)wandSchaden(w,1);}},leiterZahl(){let n=0,b=null;if(WA&&WA.o.length)for(let i=0;i<NA;i++)if(sSt[i]<S_STIRBT&&!U[sUnit[i]].wehr&&!sRt[i]){const t=leiterT(sX[i],sZ[i]);if(t>=0){n++;if(t>.2&&t<.8)b=[_lx,_lz];}}return[n,b];},get sturm(){return WA?{q:WA.L,bt:WA.BT.length,o:WA.o.map(o=>({x:o.x,art:o.art})),L:WA.L.map(q=>({k:q.k,hp:Math.round(q.hp),max:q.max,offen:q.offen,leiter:q.leiter})),pk:PK&&{uhr:PK.uhr,a:PK.a,d:PK.d}}:null;},sturmBefehl(i,k){return!!WA&&sturmBefehl(i,WA.L[k+3]);},wandAn(x,y){const q=WA&&wandAn(x,y);return q?q.k:null;},
  get korn(){return{reihen:KORNR.n,sichtbar:KORNR.m?KORNR.n:0};},_korn(x,z){const D=feldTex.image.data;if(!(LACKER>0)||Math.abs(x)>HX||Math.abs(z)>HZ)return 0;const o=(Math.min(SPZ-1,((z+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x+HX)/(2*HX)*SPX)|0))*4;return D[o+3]<200?0:D[o]>=51&&D[o+2]<D[o]*.36?1:D[o]>=48&&D[o]>D[o+1]?2:D[o]<48&&D[o]>D[o+1]?3:4;},   // nur Tests: 1 Korn, 2 Stoppel, 3 Acker, 4 Grün
  _mann(i){const u=U[sUnit[i]];if(sPl[i])umPlatzRing(u,i);else slotPos(u,sSlot[i],i);return{u:u.i,x:sX[i],z:sZ[i],tx:_tx,tz:_tz,vx:sVX[i],vz:sVZ[i],st:sSt[i],act:sAct[i],mov:sMov[i],slot:sSlot[i],mun:sAmmo[i],cool:sCool[i]};},   // nur Tests
  _info(){renderer.render(scene,camera);return{calls:renderer.info.render.calls,tri:renderer.info.render.triangles,reihen:KORNR.n};},_kornNah(x,z){if(!KORNR.h)return null;for(let r=0;r<200;r+=4)for(let a=0;a<6.28;a+=.3){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(KORNR.h(px,pz)&&KORNR.h(px+14,pz)&&KORNR.h(px-14,pz)&&KORNR.h(px,pz+14)&&KORNR.h(px,pz-14))return[+px.toFixed(1),+pz.toFixed(1)];}return[x,z];},   // nur Tests
  _gf(){gefuegeBild();},bildMann(i){const K=KIT[sKit[i]],r=gAn[i*12];let c=null;for(const n in K.clip)if(K.clip[n].row===r){c=n;break;}return{x:sX[i]+gOX[i],z:sZ[i]+gOZ[i],r:sRt[i]?sR[i]:gRo[i],reit:sRt[i],st:sSt[i],clip:c,sp:gAn[i*12+3],eigen:GFAN?gMo[i]:0,um:sUm[i],tempo:c&&K.clip[c].speed||0,gr:GROSS(i)};},   // nur Tests: der Mann, wie er gezeichnet wird
  _enge:i=>enge(i),get _em(){return ENGE_MESS;},_strahl:(i,j)=>sichtStrahl(U[i],U[i].mx,U[i].mz,U[j]),zustand:i=>zustand(U[i])[1],   // nur für Tests
  hoehe(x,z){return H(x,z);},get wetter(){return WET;},bildFest(){NACHB.zwang(true);},get licht(){return{bild:NACHB.info,eck:ECK,himmel:!!PROBE,fest:SCHFEST.info};},get gelaende(){return{typ:GTYP,klima:GKL,saat:GSAAT,gesetzt:!!GEL,form:LFORM,name:LFORM?LNAME[LFORM]:'',wald:LWALD,acker:LACKER,vorteil:LP?(LP.vs<0?0:1):-1,fluss:FLU?{z:FLU.z,fords:FLU.fords.filter((f,k)=>!FLU.br[k]),bruecken:FLU.fords.filter((f,k)=>FLU.br[k])}:null};},
  fluss:{aktiv:!!FLU,zAt(x){return FLU?flussZ(x):null;},tief(x,z){return!!FLU&&Math.abs(z-flussZ(x))<FLWB-.6&&!FLU.fords.some((f,k)=>Math.abs(x-f)<ueB(k));},furt:imFurt,bruecke:aufBruecke},
  bildPos(x,z,h=0){const v=new THREE.Vector3(x,H(x,z)+h,z).project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];},
  verst(i){const u=U[i];return u?{vers:!!u.vers,aufT:+u.aufT.toFixed(2),wald:+WF(u.cx,u.cz).toFixed(2),zustand:zustand(u)[1],ring:u.ring?u.ring.visible:null,bannerAus:u.side===1&&!!u.vers,fkVerst:!!(feinde.find(f=>f.i===i)&&feinde.find(f=>f.i===i).d.classList.contains('verst'))}:null;},
  get hinterhalt(){return zaehler.hinterhalt;},
  get _mp(){return MP;},get _bre(){return BRE;},get _sbr(){return SBR;},get _ger(){return GER;},get _sz(){return SZ;},get _sw(){return SW;},get _sb(){return SBILD;},get _zz(){return ZZ;},_ram(){if(!WA||!WA.ramM||!WA.ramM.visible)return null;const p=WA.ramM.position,v=new THREE.Vector3(p.x,p.y+1.4,p.z).project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];},_tippen(x,y){tippen(x,y);},_schaden(q,n){wandSchaden(q,n);},_wzz(q){return qz(q,0);},_mauerAuf(k,L){return mauerAuf(WA.L[k],L.map(i=>U[i]));},_mannPunkt(i){const u=U[i],id=u.occ.find(q=>q>=0);_v.set(sX[id],H(sX[id],sZ[id])+sWY[id]+1.1,sZ[id]).project(camera);return[(_v.x+1)/2*innerWidth,(1-_v.y)/2*innerHeight];},   // nur für Tests
  gedeckt(i,s){return gedeckt(U[i],s);},marsch(x,z){gruppenBefehl(x,z,false);},front(L){selM.clear();for(const i of L)selM.add(i);sel=L[0];return frontSchliessen();},frontMass(i){return frontMass(U[i]);},
  haltung(i,s){if(U[i])U[i].stance=s;},ordnung_(k){return ordnungWaehlen(k);},ordnungen(){return ordnungen(eigene());},ordnungSpeichern(k){return ordnungSpeichern(k);},ordnungMass(){return eigene().map(u=>({i:u.i,r:oRolle(u),x:u.cx,z:u.cz,w:oBreit(u),t:oTief(u),nass:!!FLU&&Math.abs(u.cz-flussZ(u.cx))<FLWB&&!imFurt(u.cx,u.cz)}));},gruppe(L){selM.clear();for(const i of L)selM.add(i);sel=L.length?L[0]:-1;const k=gruppeBilden();uiAktualisieren();return k;},marsch(x,z,l){gruppenBefehl(x,z,!!l);},greif(t){gruppenAngriff(t);},partikel(sek){for(let t=0;t<sek;t+=.05){staubEmission(.05);staubSchritt(.05);}},rechne(sek,dt){dt=dt||1/30;for(let t=0;t<sek&&phase==='schlacht';t+=dt)schritt(dt);return phase;},   // nur Tests: Rechenlauf ohne Bild
  ordnung(){   // nur Tests: je kämpfender Fußeinheit Anteil der Männer mit Feind im Rücken (Knäuel) und mittlerer Abstand zum Platz
    let n=0,m=0,ab=0;for(let i=0;i<NA;i++){if(sSt[i]!==S_KAMPF||sRt[i])continue;const u=U[sUnit[i]];if(u.art||!u.engaged)continue;n++;slotPos(u,sSlot[i],i);ab+=Math.hypot(_tx-sX[i],_tz-sZ[i]);
      const fx=Math.sin(u.f),fz=Math.cos(u.f);let hit=0;for(let j=0;j<NA&&!hit;j++){if(sSide[j]===sSide[i]||sSt[j]!==S_KAMPF)continue;const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],l=Math.hypot(dx,dz);if(l<3.5&&(dx*fx+dz*fz)/(l+1e-6)<-.35)hit=1;}m+=hit;}
    return{n,mix:n?m/n:0,ab:n?ab/n:0};},
  durchritt(){let n=0;const D=this._d||(this._d=new Map());let g=0;for(let i=0;i<NA;i++){if(sSt[i]!==S_FORM&&sSt[i]!==S_KAMPF)continue;const u=U[sUnit[i]];if(!u.reit||u.ele)continue;g++;for(const v of U){const key=i*100+v.i;if(v===u||gone(v)||v.state==='flieht'||v.state==='wartet'||u.atkT===v.i||u.foeU===v.i||u.engaged||v.side===u.side&&v.curSpeed>1&&!v.engaged){D.delete(key);continue;}const e=v.engaged&&v.sn>0,dx=sX[i]-(e?v.mx:v.cx),dz=sZ[i]-(e?v.mz:v.cz),c=Math.cos(v.f),q=Math.sin(v.f),a=dx*c-dz*q,b=dx*q+dz*c,rin=Math.abs(a)<v.rx+1&&Math.abs(b)<v.rz+1.5;if(!rin){D.delete(key);continue;}const s=b>v.rz*.5?1:b<-v.rz*.5?-1:0,w=D.get(key);if(!w){if(s)D.set(key,{s});}else if(s&&s!==w.s){n++;w.s=s;}}}return[n,g];},   // nur Tests: Reiter unterwegs, die quer durch einen fremden Block geritten sind
  get feldwerk(){return FWK;},_sim(s){const n=Math.ceil(s/.05);for(let k=0;k<n&&(phase==='schlacht'||phase==='ende');k++)schritt(.05);return schlachtZ;},_fwPlatz(a,x,z,s){return fwPlatz(a,x,z,s);},   // nur Tests (feldlager_t.js)
  kiSeiten(a,b){KIS[0]=!!a;KIS[1]=!!b;},
  rufe(){return Object.assign({},RUFE.n);},
  finte(){return{versuche:FINTE.versuche,hereingefallen:FINTE.hereingefallen};},finteAus(a){GEL.finteAus=!!a;},finteKann(i){return finteKann(U[i]);},finteP(v,u,n){return finteP(U[v],U[u],n);},finte_(i){return finteStart(U[i]);},waehle(L){L=[].concat(L);selM.clear();for(const i of L)selM.add(i);sel=L[0];uiAktualisieren();},   // Scheinflucht: nur Tests   // nur für Tests: true = Computer-Führung, false = Haltung/Befehle (Spielerseite)

  einheit(d){return schlachtEinheit(d);},gefecht(n){return gefechtWaehlen(n);},get gefechte(){return GEFECHTE.map(g=>g.id);},get aktuellesGefecht(){return GEFECHT.id;},
  get pakete(){return Object.keys(GELADEN);},
  geschuetze(i){const u=U[i];return u&&u.gun?u.gun.map(q=>({x:q.x,z:q.z,tot:q.tot})):[];},get geschuetzSichtbar(){return UMW.balliste?UMW.balliste.m.count:-1;},
};
}
