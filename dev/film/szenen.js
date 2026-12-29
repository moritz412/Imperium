/* Einstellungen (Drehbuch: dev/docs/drehbuch_trailer5.md). Angreifer s=0 (Blick +z, zur Stadt), Verteidiger s=1 (Blick -z). Mauer bei z=10, Fluss bei z=-118.
   Sonne [az, Höhe in Grad]: 0 = hinter der Stadt, 180 = hinter den Angreifern, 90 = +x. */
window.SZENEN=(()=>{
  const PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
  const V={ngl:['england','germanisch',2],rom:['rom','latein',0],kelt:['arverner','keltisch',0],pun:['karthago','punisch',0],
    kreuz:['frankreich','latein',2],sara:['aegypten','arabisch',2],span:['spanien','iberisch',3],schwed:['schweden','germanisch',3],
    franz:['frankreich_nz','latein',4],oest:['habsburg','germanisch',4]};
  const E=(s,h,rolle,x,z,extra)=>Object.assign({s,volk:V[h][0],kultur:V[h][1],epoche:V[h][2],rolle,x,z,mann:120,minFig:60,f0:s?PI:0},extra);
  /* Block aus Einheiten: nx nebeneinander, nz Glieder hintereinander */
  const block=(s,h,rollen,x,z,nx,nz,dx,dz,extra)=>{const a=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a.push(E(s,h,rollen[(i+j*3)%rollen.length],x+(i-(nx-1)/2)*(dx||13),z-(s?-1:1)*j*(dz||9),extra));return a;};
  /* alle Einheiten an ihren Platz (x,z der Aufstellung), leicht ungleich */
  const aufstellen=(A,heer,un)=>heer.forEach((e,i)=>A.stell(i,e.x+(A.zufall()-.5)*1.2,e.z+(A.zufall()-.5)*1.4,e.s?PI:0,un==null?.35:un));
  const idx=(heer,f)=>heer.map((e,i)=>f(e)?i:-1).filter(i=>i>=0);
  const paare=(A,a,b)=>a.forEach(i=>{let m=b[0],d=1e9;for(const j of b){const q=Math.hypot(A.U[i].cx-A.U[j].cx,(A.U[i].cz-A.U[j].cz)*.4);if(q<d){d=q;m=j;}}A.angriff(i,m);});
  const Z={};

  /* ---------- Licht- und Farbstimmungen ---------- */
  const MORGEN={himmel:{hor:[214,176,152],zen:[58,80,122],schein:[255,188,130],dunst:[70,1100],sonne:[0xffb47a,2.7]},
    o:{cSonne:[1.15,.70,.42],cLuft:[.13,.17,.27],nebel:[.0034,.6,9,.9],schacht:.8,bel:.98,glanz:.4,tief:[.82,.93,1.18],hoch:[1.05,.99,.94],sat:.82,kon:.42,hebe:.004}};
  const GOLD={himmel:{hor:[214,194,172],zen:[80,106,146],schein:[255,206,150],dunst:[80,1200],sonne:[0xffc890,3.1]},
    o:{cSonne:[1.18,.84,.54],cLuft:[.18,.20,.25],nebel:[.0036,.6,7,.85],schacht:.85,bel:1.0,glanz:.42,tief:[.88,.96,1.13],hoch:[1.04,1,.94],sat:.82,kon:.40,hebe:.005}};
  const REGEN={himmel:{hor:[128,142,154],zen:[46,58,76],schein:[190,205,225],dunst:[40,620],sonne:[0x9db4d6,1.7],decke:1},
    o:{cSonne:[.55,.66,.82],cLuft:[.17,.21,.27],nebel:[.0075,.6,11,.8],schacht:.5,bel:1.12,glanz:.45,tief:[.88,.97,1.12],hoch:[.97,1,1.05],sat:.66,kon:.42,hebe:.014,schein:.25}};
  const DAEMMER={himmel:{hor:[176,104,100],zen:[24,34,70],schein:[255,128,70],dunst:[60,900],sonne:[0xff7a44,1.35]},
    o:{cSonne:[.92,.40,.22],cLuft:[.07,.10,.19],nebel:[.0038,.6,10,.8],schacht:.9,bel:1.05,glanz:1.15,tief:[.82,.94,1.22],hoch:[1.08,.98,.90],sat:.88,kon:.36,hebe:.004}};
  const PULVER={himmel:{hor:[210,188,152],zen:[90,104,128],schein:[255,210,150],dunst:[50,900],sonne:[0xffc680,2.8]},
    o:{cSonne:[1.12,.82,.48],cLuft:[.24,.22,.21],nebel:[.0052,.6,9,.95],schacht:.9,bel:.95,glanz:.45,tief:[.94,.97,1.06],hoch:[1.06,1,.89],sat:.74,kon:.42,hebe:.008}};
  const NAPO={himmel:{hor:[178,180,184],zen:[74,84,102],schein:[255,176,110],dunst:[45,800],sonne:[0xffc090,3.0]},
    o:{cSonne:[1.05,.74,.50],cLuft:[.18,.20,.24],nebel:[.0058,.6,10,.95],schacht:.9,bel:.94,glanz:.55,tief:[.93,.98,1.07],hoch:[1.05,1,.95],sat:.64,kon:.42,hebe:.008}};
  const ASCHE={himmel:{hor:[188,166,150],zen:[78,86,108],schein:[255,186,130],dunst:[50,800],sonne:[0xffb27c,2.3]},
    o:{cSonne:[.95,.66,.44],cLuft:[.20,.21,.24],nebel:[.0065,.6,10,.95],schacht:1.1,bel:.98,glanz:.45,tief:[.92,.97,1.09],hoch:[1.05,1,.93],sat:.56,kon:.40,hebe:.012}};

  const figuren=(s,h,rolle,n,extra)=>Array.from({length:n},(_,i)=>E(s,h,rolle,(i-n/2)*12,s?-30:-90,Object.assign({mann:120,minFig:60},extra)));

  /* ---------- 0 Die Stadt im Morgengrauen ---------- */
  {const heer=[...block(1,'rom',['spear'],0,-2,2,1,60)];
    Z.stadt=Object.assign({ep:0,sonne:[24,6.5],heer,vor:1.5,los(A){heer.forEach((e,i)=>A.stell(i,e.x,30,PI,0));A.rauch({x:-30,y:8,z:70,gr:3,al:.16,rate:1,leben:14});A.rauch({x:35,y:8,z:95,gr:3,al:.14,rate:1,leben:14});for(let i=0;i<60;i++)A.tlWolke((A.zufall()-.5)*260,.8+A.zufall()*2,-118+(A.zufall()-.5)*18,.3,.02,0,60,9+A.zufall()*8,.16,1);},
      kams:[{p:[-58,5,-172],l:[-2,15,40],fov:25},{p:[34,2.2,-150],l:[-4,17,55],fov:21},{p:[-120,30,-120],l:[0,8,55],fov:24}]},MORGEN);
    Z.stadt.o=Object.assign({},MORGEN.o,{bel:.74,nebel:[.0019,.6,8,.9],schacht:.35,glanz:.22,kon:.56,hebe:0,cSonne:[.85,.5,.3],cLuft:[.09,.12,.20]});}

  /* ---------- 1 Wächter und Horizont ---------- */
  {const heer=[E(1,'rom','spear',3,0),...block(0,'kelt',['spear','sword','spear','sword'],0,-92,9,3,19,17),...block(0,'kelt',['sword','spear'],-105,-128,3,3,17,15),...block(0,'kelt',['sword','spear'],108,-134,3,3,17,15),E(0,'pun','cav',-70,-78,{minFig:24}),E(0,'pun','cav',74,-86,{minFig:24})];
    Z.waechter=Object.assign({ep:0,sonne:[169,6],heer,vor:2,staub:2.2,
      los(A){aufstellen(A,heer,.6);for(let i=1;i<heer.length;i++)A.befehl(i,A.U[i].cx,A.U[i].cz+40,false);A.einzel(0,11,A.mz(11,.3),PI,A.WA.h);},
      kams:[(t,A)=>({abs:true,p:[12.2,A.krone(11)+1.55,A.mz(11,4.0)],l:[12.7,A.krone(11)+1.40,A.mz(11,-20)],fov:30,f:5.4,auf:.012,schatten:[0,-45,70],o:{rand:[.72,.55],bel:.6,kon:.62,hebe:0,sat:.85,cSonne:[.7,.42,.24],cLuft:[.09,.11,.18],nebel:[.0016,.6,9,.9],schacht:.3,glanz:.22}}),
        (t,A)=>({abs:true,p:[11.9,A.krone(11)+1.95,A.mz(11,1.7)],l:[9.0,A.krone(11)+1.25,A.mz(11,-28)],fov:30,f:1.9,auf:.012,schatten:[0,-30,60],o:{rand:[.72,.55],bel:.6,kon:.62,hebe:0,sat:.85,cSonne:[.7,.42,.24],cLuft:[.09,.11,.18],nebel:[.0016,.6,9,.9],schacht:.3,glanz:.22}}),
        (t,A)=>({abs:true,p:[11,A.krone(11)+4.5,A.mz(11,-3.5)],l:[2,3,-125],fov:16,f:100,auf:.02,schatten:[0,-100,120],o:{rand:[.72,.55],bel:.6,kon:.62,hebe:0,sat:.85,cSonne:[.7,.42,.24],cLuft:[.09,.11,.18],nebel:[.0016,.6,9,.9],schacht:.3,glanz:.22}}),
        (t,A)=>({abs:true,p:[12.2,A.krone(11)+1.9,A.mz(11,3.8)],l:[12.7,A.krone(11)+1.05,A.mz(11,-20)],fov:30,f:5.2,auf:.012,schatten:[0,-45,70],o:{rand:[.72,.55],bel:.6,kon:.62,hebe:0,sat:.85,cSonne:[.7,.42,.24],cLuft:[.09,.11,.18],nebel:[.0016,.6,9,.9],schacht:.3,glanz:.22}})],
      dann(A){for(let i=0;i<90;i++){const x=(A.zufall()-.5)*230,z=-106-A.zufall()*45;A.tlWolke(x,A.H(x,z)+1+A.zufall()*3,z,.6,.25,.3,40,3+A.zufall()*5,.3,0);}}},MORGEN);}

  /* Mitte zwischen den vordersten Männern beider Seiten */
  const naht=(A,heer)=>(A.front(idx(heer,e=>e.s===0),0,1)-A.front(idx(heer,e=>e.s===1),0,-1))/2;
  const antike=()=>{const heer=[...block(1,'rom',['sword','sword','spear','sword'],0,-48,6,2,12.6,10),...block(0,'kelt',['sword','spear','sword'],0,-72,6,3,12.6,10)];return heer;};
  const antikeLos=heer=>A=>{aufstellen(A,heer);const d=idx(heer,e=>e.s===1),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);};
  const spitzen=(heer)=>(front)=>-(front(idx(heer,e=>e.s===0),0,1)+front(idx(heer,e=>e.s===1),0,-1));   // Abstand der vordersten Männer
  const antikeSzene=(extra,abstand,nach)=>{const heer=antike(),g=spitzen(heer);let t0=null;
    return Object.assign({ep:0,sonne:[238,11],heer,vorMax:12,staub:1.6,los:antikeLos(heer),bis(front){if(g(front)<abstand){if(t0==null)t0=0;}if(t0!=null){t0+=1/30;return t0>(nach||0);}return false;}},GOLD,extra);};
  const an=(heer,f)=>(t,A)=>f(naht(A,heer),A);
  Z.antike_vor=antikeSzene({},7.5);
  Z.antike_vor.kams=[an(Z.antike_vor.heer,z=>({p:[45,1.5,z],l:[18,1.5,z+.3],fov:24,auf:.035})),
    an(Z.antike_vor.heer,z=>({p:[24,.65,z-.6],l:[0,1.75,z],fov:34,f:8,auf:.02})),
    an(Z.antike_vor.heer,z=>({p:[47,3.4,z-19],l:[12,1.0,z+3],fov:28,f:34,auf:.04}))];
  Z.antike_prall=antikeSzene({verschluss:.24},.2,.45);
  Z.antike_prall.kams=[an(Z.antike_prall.heer,z=>({p:[42,1.7,z],l:[18,1.3,z],fov:22,auf:.035})),
    an(Z.antike_prall.heer,z=>({p:[42,.7,z+5],l:[26,1.6,z-1],fov:30,auf:.025})),
    an(Z.antike_prall.heer,z=>({p:[46,9,z+17],l:[14,.6,z-1],fov:28,auf:.04}))];

  /* Testfilm: Lauf – Zeitlupe – volles Tempo (96 Bilder = 4 s) */
  Z.probe=antikeSzene({saat:0,verschluss:.3,tempo:t=>t<.8?1:t<2.7?.28:1},6.5);
  Z.probe.dann=function(A){this.z=naht(A,this.heer);};
  Z.probe.kams=[function(t,A){const z=Z.probe.z,k=Math.min(1,t/4);return{p:[mix(46,43,k),mix(2.5,2.1,k),z-9],l:[mix(25,24,k),1.2,z],fov:23,auf:.02};}];

  /* ---------- 4 Reiter in die Flanke ---------- */
  {const heer=[...block(1,'rom',['sword','spear','sword'],-14,-50,3,2,12.6,9),...block(0,'kelt',['sword','spear'],-14,-62,3,3,12.6,9),...[0,1,2,3].map(k=>E(1,'rom','cav',42+(k%2)*13,-52-k*7,{minFig:30}))];
    const R=idx(heer,e=>e.rolle==='cav');
    Z.reiter=Object.assign({verschluss:.28,ep:0,sonne:[245,9],heer,vorMax:9,staub:1.8,
      los(A){aufstellen(A,heer);const d=idx(heer,e=>e.s===1&&e.rolle!=='cav'),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);R.forEach(i=>A.stell(i,heer[i].x,heer[i].z,-PI/2,.5));
        this.frei=false;},
      jede(h,t,A){if(!this.frei&&A.front(R,-1,0)<-30){}},
      dann(A){},
      kams:[{p:[-38,2.6,-48],l:[12,1.6,-63],fov:18,f:46,auf:.04},
        {p:[1,1.6,-44],l:[26,1.6,-66],fov:28,f:16,auf:.035},
        {p:[48,2.8,-72],l:[6,1.2,-61],fov:24,f:26,auf:.04}]},GOLD);
    Z.reiter.los=function(A){aufstellen(A,heer);const d=idx(heer,e=>e.s===1&&e.rolle!=='cav'),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);const ziele=a.slice().sort((p,q)=>A.U[q].cx-A.U[p].cx);R.forEach((i,k)=>{A.stell(i,heer[i].x,heer[i].z,-PI/2,.5);A.angriff(i,ziele[k%3]);});};
    Z.reiter.bis=front=>-front(R,-1,0)<13.5;}

  /* ---------- 5 Ritter im Regen gegen Speere ---------- */
  {const heer=[...[-20,-7,6,19].map((x,k)=>E(1,'kreuz','cav',x,-38-(k%2)*3,{minFig:30})),...[-14,0,14].map((x,k)=>E(1,'kreuz','cav',x+3,-29,{minFig:24})),...block(0,'ngl',['spear'],0,-72,5,3,12.4,7)];
    const R=idx(heer,e=>e.rolle==='cav'),S=idx(heer,e=>e.s===0);
    Z.ritter=Object.assign({ep:2,wetter:'regen',sonne:[215,20],heer,vorMax:9,staub:1,
      los(A){aufstellen(A,heer);paare(A,R,S);paare(A,S,R);S.forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz,false));},
      bis:front=>-front(R,0,-1)<-61,
      kams:[{p:[-30,3.2,-84],l:[6,1.6,-52],fov:22,f:46,auf:.03},
        (t,A)=>({p:[44,1.1,-A.front(R,0,-1)-4],l:[2,1.9,-A.front(R,0,-1)-3],fov:21,f:40,auf:.03}),
        (t,A)=>({p:[1,.75,-A.front(R,0,-1)-6.5],l:[0,2.1,-A.front(R,0,-1)+2],fov:36,f:7,auf:.012,beben:.008})]},REGEN);
    Z.ritter.o=Object.assign({},REGEN.o,{bel:1.0,cSonne:[.75,.85,1.0],schein:.5});}

  /* ---------- 6 Feuerpfeile über der Mauer ---------- */
  {const heer=[...[-36,-12,14,38].map(x=>E(0,'sara','missile',x,-68,{minFig:60})),...[-24,0,26].map(x=>E(0,'sara','sword',x,-36,{minFig:60})),...[-48,48].map(x=>E(0,'sara','spear',x,-48)),...[-26,-9,9,26].map(x=>E(1,'kreuz','missile',x,14,{minFig:36}))];
    const B=idx(heer,e=>e.s===0&&e.rolle==='missile'),F=idx(heer,e=>e.s===0&&e.rolle==='sword'),W=idx(heer,e=>e.s===1);
    let nachSalve=-1;
    Z.feuerpfeile=Object.assign({ep:2,flamme:1.25,sonne:[18,3.2],heer,vorMax:22,staub:.6,leitern:true,
      bis(front,U){if(nachSalve<0){if(U.some(u=>u.fp&&u.fpFrei>0)&&++this.n>0&&this.t>6)nachSalve=0;}else nachSalve+=1/30;this.t+=1/30;return nachSalve>.75;},n:0,t:0,
      jede(h,t,A){B.forEach((i,k)=>{const u=A.U[i];if(this.q){u.wZ=this.q[k];u.hasDest=false;u.wA=null;u.mun=999;}});},
      dann(A){const von=[];for(const i of B)for(const id of A.leute(i))von.push(A.pos(id));
        const nach=[];for(let x=-26;x<=26;x+=4){const z=A.mz(x,0);nach.push([x,A.H(x,z)+A.WA.h+2.5,z+2]);}A.PROPS.pfeile(von,nach,48,7,x=>A.mz(x,0),x=>A.krone(x));},
      los(A){aufstellen(A,heer);const q=A.WA.L.filter(s=>s.k);this.q=B.map(i=>q.slice().sort((a,b)=>Math.abs(a.x-heer[i].x)-Math.abs(b.x-heer[i].x))[0]);A.halten(B);
        W.forEach((i,k)=>{const s=q.slice().sort((a,b)=>Math.abs(a.x-heer[i].x)-Math.abs(b.x-heer[i].x))[0];if(s)A.wehrAuf(A.U[i],s,true);});
        B.forEach(i=>{const u=A.U[i];A.fpSchalten(u,true);u.mun=999;});
        F.forEach((i,k)=>{const x=A.U[i].cx,s=q.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(s)A.sturm(i,s);});
        const ud=A.STADT.userData;if(ud.zuend){ud.zuend(-20,1,60,12);ud.zuend(34,1,85,12);}
        A.rauch({x:-20,y:7,z:60,gr:4,al:.3,rate:2,leben:14,art:0});A.rauch({x:34,y:7,z:85,gr:4,al:.3,rate:2,leben:14,art:0});},
      kams:[{p:[-34,8,-68],l:[2,10,-24],fov:36,f:28,auf:.015,schatten:[0,-35,70],o:{bel:.92}},
        {p:[4,2.2,-83],l:[-3,15,-19],fov:40,f:16,auf:.015,schatten:[0,-35,70]},
        {p:[-52,11,-40],l:[6,7,12],fov:30,f:60,auf:.05,schatten:[-10,-5,70]}]},DAEMMER);}

  /* ---------- 7 Das Tor bricht ---------- */
  {const heer=[E(0,'sara','sword',0,-31,{minFig:60}),E(0,'sara','spear',0,-42,{minFig:60}),...block(0,'sara',['sword','spear'],0,-55,4,2,12,10),E(1,'kreuz','spear',0,6,{minFig:60}),E(1,'kreuz','sword',-12,8,{minFig:40}),E(1,'kreuz','sword',12,8,{minFig:40})];
    const tor=A=>A.WA.L.find(q=>q.id===0||q.k===0);
    Z.tor=Object.assign({ep:2,sonne:[181,11],heer,vor:1,staub:1.4,weich:.006,
      los(A){aufstellen(A,heer);},
      dann(A){const q=tor(A);A.wandSchaden(q,1e9);const z=A.mz(0,0),y=A.H(0,z);A.PROPS.torlicht(0,y-.1,z-.15,4.4,4.7);
        /* Männer, die durch den Bogen stürmen */
        A.streu(0,[[-.9,z+1.6],[.7,z+2.4],[1.5,z+.9],[-.3,z+.7],[-1.7,z+3.1]],0);A.streu(1,[[.1,z+.5],[1.1,z+1.7],[-1.4,z+1.2]],0);A.befehl(0,0,z+14,true);
        A.PROPS.splitter(0,y+.2,z+.9,1,150,4.2,4.2,11);
        for(let i=0;i<20;i++)A.tlWolke((A.zufall()-.5)*5,y+A.zufall()*3,z+1+A.zufall()*3,(A.zufall()-.5)*2,.5+A.zufall(),1.5+A.zufall()*3,7,1.3+A.zufall()*1.5,.38,0);},
      kams:[(t,A)=>({p:[.6,1.25,A.mz(0,15)],l:[0,2.6,A.mz(0,0)],fov:30,f:13,auf:.015,schatten:[0,-20,35]}),
        (t,A)=>({p:[-3.4,.7,A.mz(0,10)],l:[.5,2.5,A.mz(0,0)],fov:36,f:9,auf:.018,schatten:[0,-20,35]}),
        (t,A)=>({p:[1.4,1.7,A.mz(0,8)],l:[-.3,2.0,A.mz(0,0)],fov:40,f:7,auf:.02,schatten:[0,-20,25]})],
      nach:.4},MORGEN);
    Z.tor.himmel=Object.assign({},MORGEN.himmel,{sonne:[0xffa860,3.4]});Z.tor.o=Object.assign({},MORGEN.o,{bel:1.2,schacht:2.2,cSonne:[1.0,.68,.45],cLuft:[.15,.19,.27],tief:[.80,.93,1.22],sat:.70,kon:.42,glanz:.9});}

  /* ---------- 8 Kanonen und Pikenwald ---------- */
  {const heer=[...[-24,-8,8,24].map(x=>E(0,'schwed','art',x,-84,{mann:30,minFig:12})),...block(1,'span',['spear','spear','spear'],2,-54,5,2,12.4,8),...block(0,'schwed',['spear','missile'],-66,-103,3,1,13,10),...block(0,'schwed',['spear','missile'],66,-103,3,1,13,10),E(1,'span','cav',48,-60,{minFig:30}),E(1,'span','cav',60,-68,{minFig:30})];
    const K=idx(heer,e=>e.rolle==='art'),P=idx(heer,e=>e.s===1&&e.rolle==='spear');
    Z.kanonen=Object.assign({ep:3,sonne:[252,10],heer,vor:7,staub:1,
      los(A){aufstellen(A,heer);A.halten(idx(heer,e=>e.s===1));K.forEach((i,k)=>A.angriff(i,P[k%P.length]));idx(heer,e=>e.s===0&&e.z<-90).forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz+18,false));},
      dann(A){for(const i of K){const x=A.U[i].cx,z=A.U[i].cz+2.6;A.PROPS.blitz(x,A.H(x,z)+1.25,z,1.5);}for(const i of K)for(let n=0;n<14;n++){const x=A.U[i].cx+(A.zufall()-.5)*9,z=A.U[i].cz+2+A.zufall()*9;A.tlWolke(x,A.H(x,z)+.7+A.zufall()*1.6,z,.6,.25,1.6+A.zufall(),9,1.4+A.zufall()*2,.55,1);}},
      kams:[{p:[42,1.9,-79],l:[0,1.9,-83],fov:24,f:34,auf:.025},
        {p:[17,2.3,-95],l:[-6,1.8,-58],fov:32,f:14,auf:.012},
        {p:[46,2.6,-66],l:[-4,2.4,-54],fov:24,f:46,auf:.02}],nach:.3},PULVER);}

  /* ---------- 9 Napoleon: Salve und Bajonettangriff ---------- */
  {const heer=[...block(1,'franz',['missile'],0,-56,9,2,12.4,7),...block(0,'oest',['missile'],0,-93,9,2,12.4,9)];
    const D=idx(heer,e=>e.s===1),A0=idx(heer,e=>e.s===0);
    Z.salve=Object.assign({ep:4,sonne:[250,9],heer,vor:5.6,staub:.5,
      los(A){aufstellen(A,heer,.12);A.halten(D);paare(A,D,A0);paare(A,A0,D);},
      dann(A){for(const[L,dz]of[[D,-1.8],[A0,1.8]])for(const i of L)for(let n=0;n<5;n++){const x=A.U[i].cx+(A.zufall()-.5)*11,z=A.front([i],0,dz<0?-1:1)*(dz<0?-1:1)+dz*(.5+A.zufall()*.6);A.tlWolke(x,A.H(x,z)+1.3+A.zufall()*.5,z,.5,.18,dz*.5,8,.9+A.zufall()*1.3,.5,1);}},
      kams:[{p:[-7,3.4,-44],l:[8,1.2,-94],fov:28,f:38,auf:.02},
        {p:[-7.5,2.35,-99],l:[4,1.5,-56],fov:33,f:16,auf:.012},
        {p:[-48,11,-112],l:[6,3,-55],fov:28,f:60,auf:.03}]},NAPO);
    const heer2=heer.map(e=>Object.assign({},e)),g=spitzen(heer2);
    Z.bajonett=Object.assign({ep:4,sonne:[240,10],heer:heer2,vorMax:14,staub:.55,verschluss:.22,
      los(A){aufstellen(A,heer2,.3);D.forEach(i=>{const u=A.U[i];u.mun=0;});A0.forEach(i=>{A.U[i].mun=0;});paare(A,D,A0);paare(A,A0,D);},
      bis:front=>g(front)<2.2,
      kams:[an(heer2,z=>({p:[62,2.6,z],l:[30,1.3,z],fov:24,auf:.03,beben:.008})),
        an(heer2,z=>({p:[30,.75,z-.4],l:[0,1.8,z+.6],fov:34,f:9,auf:.02,beben:.008})),
        an(heer2,z=>({p:[-14,4,z-34],l:[4,1,z+5],fov:28,f:34,auf:.035}))]},NAPO);}

  /* ---------- 10 Stille danach ---------- */
  {const heer=[...figuren(0,'oest','missile',2),...figuren(1,'franz','missile',2),E(1,'franz','cav',30,-30,{minFig:12})];
    Z.stille=Object.assign({ep:4,schaden:.55,sonne:[14,8],heer,vor:4.5,staub:0,
      stoss:A=>({M:[0,-60],L:[1,0],N:[0,1],staub:0,baue(B){
        const a=B.vorrat(0,false),b=B.vorrat(1,false),P=[];let k=0;
        const frei=(x,z,d)=>P.every(p=>Math.hypot(p[0]-x,p[1]-z)>d);
        const leg=(x,z)=>{P.push([x,z]);const id=(k%3?a:b)[k++];if(id==null)return;B.neu(id,{typ:'liegt',l:x,n:z+60,blick:1,dreh:B.rnd(-PI,PI),schmutz:B.rnd(.4,.9)});};
        /* vier nahe, einzeln und gut lesbar; dahinter locker verstreut */
        for(const[x,z]of[[9.2,-80.4],[14.6,-78.2],[5.4,-76.5],[11.8,-72.6]])leg(x,z);
        for(let t=0;t<900&&k<52;t++){const x=B.rnd(-22,26),z=B.rnd(-74,-34);if(frei(x,z,3.2))leg(x,z);}
        const r=B.vorrat(1,true);if(r.length)B.neu(r[0],{typ:'pferd',l:2.5,n:-12.5,blick:1,dreh:1.9,schmutz:.5});
      },jede(){}}),
      dann(A){for(const[x,z,n]of[[7.6,-79,'schild'],[12.6,-76,'muskete'],[8,-74,'hut'],[3,-70,'schild'],[16,-70,'muskete'],[-4,-66,'schild'],[10,-63,'schild'],[13,-81,'hut']])A.fund(n,x,z);
        A.PROPS.fahne(7.1,A.H(7.1,-70.5)-.3,-70.5,0x8e1c14,.95,t=>.32);
        for(const[x,z,g]of[[-34,52,5],[22,70,6],[48,44,4],[-60,95,6]]){A.rauch({x,y:6,z,gr:g,al:.34,rate:1.8,leben:16,art:0,steig:2.2,wx:1.6});const ud=A.STADT.userData;if(ud.zuend)ud.zuend(x,1,z,9);}
        for(let i=0;i<12;i++)A.rauch({x:(A.zufall()-.5)*90,y:.3,z:-45-A.zufall()*60,gr:1.6,al:.12,rate:.6,leben:10,steig:.6,art:1});},
      kams:[{p:[12,1.6,-87],l:[3,3.2,-48],fov:34,f:14,auf:.012,schatten:[4,-66,36]},
        {p:[13,4.2,-88],l:[1,3,-48],fov:30,f:24,auf:.015,schatten:[0,-62,40]}]},ASCHE);}

  /* ---------- 11 Jetzt gehört sie dir: über die Schultern des Heeres ---------- */
  {const heer=[...block(1,'rom',['sword','spear','sword','spear'],0,-62,7,4,12.6,9),...block(0,'pun',['spear','sword'],0,-130,9,3,17,12),E(0,'pun','cav',-90,-108,{minFig:24}),E(0,'pun','cav',92,-112,{minFig:24})];
    Z.heer=Object.assign({ep:0,sonne:[172,7],heer,vor:2.5,staub:2,
      los(A){aufstellen(A,heer,.25);idx(heer,e=>e.s===0).forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz+40,false));},
      kams:[{p:[2.6,5.2,-32],l:[-1,1.8,-95],fov:28,f:24,auf:.035,schatten:[0,-55,60]},
        {p:[1.5,2.15,-53.5],l:[-.5,1.9,-105],fov:30,f:8,auf:.025,schatten:[0,-58,45]},
        (t,A)=>({abs:true,p:[-13,A.krone(-13)+3.6,A.mz(-13,-4)],l:[5,2,-105],fov:30,f:50,auf:.02,schatten:[0,-70,100]})]},MORGEN);
    Z.heer.o=Object.assign({},MORGEN.o,{bel:.86,sat:.92,kon:.44,schacht:.8});}
  /* ---------- Zusammenstoss (Regie in stoss.js): Kamera schraeg auf die Beruehrungslinie ---------- */
  const norm=(x,z)=>{const l=Math.hypot(x,z);return[x/l,z/l];};
  const feld=(M,lx,lz)=>{const L=norm(lx,lz);return{M,L,N:[L[1],-L[0]]};};   // +N zeigt im Bild nach links, A kommt von rechts, B von links
  const TH=1.45;   // Aufprall nach so vielen Sekunden (davon VOR Sekunden vor dem ersten Bild)
  const VOR=.55,TS=TH-VOR;
  const rampe=(t,a,d)=>{const k=Math.max(0,Math.min(1,(t-a)/d));return k*k*(3-2*k);};
  const tempoStoss=t=>1-.58*(rampe(t,TS-.3,.35)-rampe(t,TS+.7,.45));   // Zeitlupe weich hinein und heraus
  /* Film-Sekunde des Aufpralls (fuer das Ruetteln) */
  const beben=()=>0;   // das Ruetteln wirkte als Zittern (gemessen: Kameraruck 11 cm je Bild)
  /* Erdbrocken, Gras und Staub an den Fuessen im Vordergrund, solange der Aufprall dauert */
  const boden=(A,H_,T,o,von,bis,l0,l1,breit)=>{if(T<von||T>bis||T<(o.bz||0))return;o.bz=T+.06;for(let i=0;i<2;i++){const l=H_.rnd(l0,l1),[x,z]=H_.welt(l,H_.rnd(-breit,breit));A.PROPS.brocken(x,z,0,0,5,T-VOR);
      if(i===0)A.tlWolke(x,A.H(x,z)+H_.rnd(.05,.3),z,H_.rnd(-.6,.6),H_.rnd(.2,.8),H_.rnd(-.6,.6),H_.rnd(1.6,2.6),H_.rnd(.5,1.1),H_.rnd(.2,.32),0);}};
  /* Fusstruppen beider Seiten im Sturm */
  /* Heer im Hintergrund (Moritz 29.12.: „mehr als ein Trupp“): die Kampflinie laeuft weiter in die Tiefe, hinter beiden Seiten ruecken geschlossene Haufen nach */
  const heerHinten=(B,s,vor,k,o)=>{const O=Object.assign({linie:[22,62],haufen:[[4,15],[19,17],[35,16],[51,18],[11,27],[28,29],[46,28],[62,30]],v:1.35,br:13,tief:6},o);
    if(O.linie)for(let r=0;r<4;r++)for(let l=O.linie[0]+(r%2)*.45;l<O.linie[1];l+=1.0){if(k>=vor.length)return k;if(B.Z()<.1)continue;const w=Math.sin(l*.31)*1.3+Math.sin(l*.9+1)*.5;
      B.neu(vor[k++],{typ:'linie',st:'kampf',blick:s,r,l:l+B.rnd(-.3,.3),n:w-s*(.7+r*1.05+B.rnd(-.2,.4)),dreh:B.rnd(-.45,.45),schmutz:B.rnd(.1,.6)});}
    for(const[L,N]of O.haufen)for(let r=0;r<O.tief;r++)for(let i=0;i<O.br;i++){if(k>=vor.length)return k;
      B.neu(vor[k++],{typ:'marsch',st:'marsch',blick:s,r:5,l:L+(i-O.br/2)*.95+B.rnd(-.1,.1),n:-s*(N+r*1.2)+B.rnd(-.12,.12),v:O.v*B.rnd(.96,1.04),lauf:O.lauf,dreh:B.rnd(-.04,.04),schmutz:B.rnd(0,.3)});}
    return k;};
  const sturm=(F,hieb,o)=>{const O=Object.assign({von:.2,bis:21,glieder:6,dl:.9,v:4.6,welle:1.1,prall:true,schildW:.5,wirft:.36,toetet:.3,gehen:o.gehen},o);return Object.assign({},F,O,{hieb,staub:O.staub||1,baue(B){
    const ph=[B.rnd(0,6),B.rnd(0,6),B.rnd(0,6)];
    for(const s of[1,-1]){const vor=B.vorrat(s>0?0:1,false);let k=0;
      for(let r=0;r<O.glieder;r++)for(let l=O.von+(r%2)*.45;l<O.bis;l+=O.dl){if(k>=vor.length)break;if(s>0&&r>0&&r<4&&Math.abs(l-KAML)<.62)continue;   // Gasse fuer die mitlaufende Kamera
        const v=O.v*B.rnd(.92,1.09),nase=r===0?B.rnd(-.9,.55):B.rnd(-.25,.25),w=O.welle*(Math.sin(l*.55+ph[0])*.6+Math.sin(l*1.37+ph[s>0?1:2])*.5)*(l<4?.35:1);
        B.neu(vor[k++],{typ:'fuss',blick:s,r,l:l+B.rnd(-.2,.2),n:-s*(.33+O.v*TH+r*1.12+nase)+w,v,halt:0,dreh:B.rnd(-.09,.09),lauf:B.wahl(...O.lauf()),schmutz:B.rnd(0,.4),k:B.rnd(.6,1.4)*(s>0?1.12:1)});}
      heerHinten(B,s,vor,k,{lauf:O.gehen});}}});};
  const KAML=2.05;
  /* Zwei Einstellungen in einer: erst laeuft die Kamera in der Gasse hinter dem ersten Glied mit, kurz vor dem Stoss Schnitt auf die Beruehrungslinie, nah und tief */
  const SCHNITTZ=TS-.12;
  const stossKams=(F,o)=>{const O=Object.assign({v:4.6,h1:1.95,z1:2.7,fov1:42,h2:2.15,d2:3.9,fov2:40,ly2:1.28,quer:0,mit:0},o);
    const P=(l,n)=>[F.M[0]+F.L[0]*l+F.N[0]*n,F.M[1]+F.L[1]*l+F.N[1]*n];
    return[t=>{
      if(t<SCHNITTZ){const n=-.33-O.v*(TS-t)-O.z1,a=P(KAML,n),b=P(KAML+.5,n+9),m=P(3,-2);return{p:[a[0],O.h1,a[1]],l:[b[0],1.25,b[1]],fov:O.fov1,f:O.z1+4,auf:.010,schatten:[m[0],m[1],24]};}
      const q=t-SCHNITTZ,k=Math.min(1,q/2.4),n=O.mit*k*k*(3-2*k),a=P(-O.d2+k*.55,O.quer+n),b=P(3.2,n*1.0),u=t-TS,ruck=u>0?.05*Math.exp(-u*7)*Math.sin(u*38):0;   // ein einziger gedaempfter Ruck beim Stoss
      return{p:[a[0],O.h2+ruck,a[1]],l:[b[0],O.ly2+ruck*.6,b[1]],fov:O.fov2-3*k,f:O.d2+1.4,auf:.012,schatten:[P(6,0)[0],P(6,0)[1],22]};}];};
  const STOSSLICHT=(G,az,el,o)=>Object.assign({},G,{sonne:[az,el],schattenKarte:2048,weich:.008,vor:VOR,staub:0,verschluss:.001,tempo:tempoStoss,o:Object.assign({},G.o,o)});

  {const F=feld([0,-52],.46,.89);
    Z.stoss_antike=Object.assign({ep:0,heer:[...figuren(1,'rom','sword',15),...figuren(0,'kelt','sword',15)],
      stoss:A=>{const C=A.C;
        return Object.assign(sturm(F,()=>[C.schlag_a,C.schlag_b,C.ueberkopf,C.stoss_speer][A.zufall()*4|0],{lauf:()=>[C.sturm,C.sturm_b,C.laufen],gehen:C.gehen}),{
        jede(T,H_){
          const wolke=(von,bis,schritt,y0,y1,auf,gr,al)=>{for(let l=von;l<bis;l+=schritt){const[x,z]=H_.welt(l,H_.rnd(-.6,.6));A.tlWolke(x,A.H(x,z)+H_.rnd(y0,y1),z,H_.rnd(-.9,.9),H_.rnd(auf*.6,auf),H_.rnd(-.9,.9),H_.rnd(2.6,4.2),H_.rnd(gr*.7,gr),H_.rnd(al*.7,al),0);}};
          if(!this.w1&&T>=TH){this.w1=true;wolke(1,14,.6,.2,1.1,2.4,2.8,.46);}
          boden(A,H_,T,this,TH-.05,TH+.9,-1.6,5,1.3);
          if(!this.w2&&T>=TH+.22){this.w2=true;wolke(2,16,.8,1.2,2.6,3.2,3.4,.36);}}});}},STOSSLICHT(GOLD,305,14,{bel:1.12,glanz:.55}));
    Z.stoss_antike.kams=stossKams(F,{h2:1.32,d2:3.0,fov2:43,ly2:1.22});Z.stoss_antike.fuell=[0xffe6c6,.85];Z.stoss_antike.o=Object.assign({},Z.stoss_antike.o,{bel:1.26,kon:.44,hebe:.004,sat:.86});}
  {const F=feld([0,-52],.46,.89);
    Z.stoss_napoleon=Object.assign({ep:4,heer:[...figuren(1,'franz','missile',15),...figuren(0,'oest','missile',15)],
      stoss:A=>{const C=A.C;return Object.assign(sturm(F,()=>[C.stoss_speer,C.stoss_speer,C.tiefstich][A.zufall()*3|0],{lauf:()=>[C.sturm,C.laufen,C.laufen_b],schildW:.12,toetet:.36,gehen:C.gehen}),{
        schub:0,
        jede(T,H_){
          /* Salve aus beiden vorderen Gliedern, unmittelbar vor dem Stoss: Feuer, Pulverdampf, Getroffene */
          if(!this.salve&&T>=TH-.42){this.salve=true;const P=[];for(const a of H_.A){if(a.r>1||a.st!=='lauf'||A.zufall()<.45)continue;const[x,z]=H_.welt(a.l+.15,a.n+a.blick*1.15),y=A.H(x,z)+1.38;P.push([x,y,z]);
              for(let j=0;j<2;j++)A.tlWolke(x+H_.rnd(-.3,.3),y+H_.rnd(-.1,.3),z+H_.rnd(-.3,.3),H_.rnd(-.5,.5),H_.rnd(.2,.8),H_.rnd(-.5,.5),H_.rnd(4,7),H_.rnd(.9,1.9),H_.rnd(.3,.5),1);}
            A.PROPS.salve(P,TH-.42-VOR);
            for(const a of H_.A)if(a.r<=1&&a.st==='lauf'&&A.zufall()<.14)H_.stirb(a,-a.blick,H_.rnd(.3,.7));}
          boden(A,H_,T,this,TH-.05,TH+.9,-2,5,1.3);
          this.rz=this.rz||TH;if(T>=this.rz&&T<TH+2.2){this.rz+=.16;const l=H_.rnd(-2,14),[x,z]=H_.welt(l,H_.rnd(-.8,.8)+this.schub*Math.max(0,T-TH-.35));A.tlWolke(x,A.H(x,z)+H_.rnd(.2,1.8),z,H_.rnd(-.6,.6),H_.rnd(.4,1.2),H_.rnd(-.6,.6),H_.rnd(3,5),H_.rnd(1,2.2),H_.rnd(.2,.34),H_.rnd(0,1)<.5?0:1);}}});}},STOSSLICHT(NAPO,28,22,{bel:1.10,glanz:.6,schacht:1.0,sat:.58,kon:.48,hebe:.002}));
    Z.stoss_napoleon.fuell=[0xffe8d0,.65];
    const P=(l,n)=>[F.M[0]+F.L[0]*l+F.N[0]*n,F.M[1]+F.L[1]*l+F.N[1]*n];   // tief von der Seite, die Linie laeuft in die Tiefe
    Z.stoss_napoleon.kams=[t=>{if(t<SCHNITTZ){const k=t/SCHNITTZ,a=P(-8.4+k*.7,-1.9),b=P(3,.4),m=P(1,0);return{p:[a[0],1.25,a[1]],l:[b[0],1.2,b[1]],fov:36,f:9,auf:.008,schatten:[m[0],m[1],20]};}
      const k=Math.min(1,(t-SCHNITTZ)/2.4),a=P(-4.6+k*.6,1.1),b=P(2.5,-.15),m=P(2,0);return{p:[a[0],1.08+.2*k,a[1]],l:[b[0],1.22,b[1]],fov:42-3*k,f:5.5,auf:.009,schatten:[m[0],m[1],18]};}];}
  /* Reiter gegen stehende Speere */
  {const F=feld([0,-52],.55,.84);
    Z.stoss_ritter=Object.assign({ep:2,wetter:'regen',heer:[...figuren(1,'kreuz','cav',7,{minFig:30}),...figuren(1,'kreuz','sword',9),...figuren(0,'ngl','spear',14,{filmPak:'M2_pike'})],
      stoss:A=>Object.assign({},F,{durch:false,brems:.45,vmin:2.4,spiess:true,stand:A.C.kampf_bereit,hieb:()=>A.C.stoss_speer,
        jede(T,H_){   // Hufe werfen Erde und Gras, Staub im Vordergrund
          if(T>=(this.hz||0)){this.hz=T+.05;for(const a of H_.A){if(a.typ!=='ross'||a.r>1||a.l>9||a.vn<2.2||A.zufall()>.4)continue;const[x,z]=H_.welt(a.l+H_.rnd(-.3,.3),a.n-.9);A.PROPS.brocken(x,z,-F.N[0]*-1.6,-F.N[1]*-1.6,4,T-VOR);
              if(A.zufall()<.3)A.tlWolke(x,A.H(x,z)+H_.rnd(.1,.45),z,H_.rnd(-.5,.5),H_.rnd(.3,.9),H_.rnd(-.5,.5),H_.rnd(1.6,2.8),H_.rnd(.6,1.3),H_.rnd(.2,.34),0);}}
          boden(A,H_,T,this,TH-.05,TH+.7,-1,6,1.2);},
        baue(B){
        const sp=B.vorrat(0,false),rt=B.vorrat(1,true);let k=0,j=0;
        for(let r=0;r<4;r++)for(let l=-1.1+(r%2)*.45;l<22;l+=.9){if(k>=sp.length)break;B.neu(sp[k++],{typ:'wehr',st:'steht',blick:-1,r,l:l+B.rnd(-.1,.1),n:r*.9+B.rnd(-.1,.1),dreh:B.rnd(-.08,.08),schmutz:B.rnd(.1,.6)});}
        for(let r=0;r<4;r++)for(let l=-.4+(r%2)*.8,f=0;l<20;l+=1.6,f++){if(j>=rt.length)break;const v=7.2*B.rnd(.94,1.06),scheit=r===0?[.4,.1,.45,.2,.4,.12,.5][f%7]:0,halt=scheit?-2.5-(f%3)*.35:-2.2-r*2.9;   // der Angriff zerbricht: Pferde steigen oder stuerzen vor den Spiessen (Moritz 29.12.: Reiter duerfen Speertraeger nicht abraeumen)
          B.neu(rt[j++],{typ:'ross',blick:1,r,l:l+B.rnd(-.2,.2),n:halt-v*(TH+B.rnd(-.07,.07))-r*.3,v,halt,art:scheit||(r===0?.8:B.Z()),pgal:B.Z()<.5?A.P_GAL:A.P_ANST,schmutz:B.rnd(.1,.5)});}
        heerHinten(B,-1,sp,k,{linie:null,lauf:A.C.gehen,haufen:[[2,9],[17,9],[33,10],[49,10],[9,19],[26,19],[43,20]]});
        heerHinten(B,1,B.vorrat(1,false),0,{linie:null,lauf:A.C.gehen,haufen:[[3,24],[19,25],[36,24],[52,26],[11,35],[29,35]]});}})},
      STOSSLICHT(REGEN,70,18,{bel:1.5,cSonne:[.85,.92,1.05],schein:.6}));
    {const P=(l,n)=>[F.M[0]+F.L[0]*l+F.N[0]*n,F.M[1]+F.L[1]*l+F.N[1]*n],CUT=TS-.2;
      /* erst mit den Reitern mit, dann von vorn hinter den Spiessen den Pferden entgegen */
      Z.stoss_ritter.kams=[t=>{if(t<CUT){const n=-1.15-7.2*Math.max(0,TH-(t+VOR)),a=P(-3.9,n-3.2),b=P(2.2,n+4),m=P(2,-4);return{p:[a[0],2.6,a[1]],l:[b[0],1.55,b[1]],fov:40,f:7,auf:.008,schatten:[m[0],m[1],24]};}
        const k=Math.min(1,(t-CUT)/2.4),u=t-TS,ruck=u>0?.05*Math.exp(-u*6)*Math.sin(u*34):0,a=P(-7+k*.6,3.4-k*.4),b=P(2,-1.2),m=P(2,0);return{p:[a[0],3.5-.4*k+ruck,a[1]],l:[b[0],1.35+ruck*.6,b[1]],fov:37-3*k,f:8.5,auf:.008,schatten:[m[0],m[1],22]};}];}}
  /* ---------- Flanke: Reiter schlagen in die Seite einer kaempfenden Linie, von schraeg oben hinter den Reitern ---------- */
  {const F={M:[0,-52],L:[1,0],N:[0,1]},R={M:[9,-53.5],L:[0,1],N:[-1,0]};
    Z.flanke=Object.assign({ep:0,heer:[...figuren(1,'rom','sword',4),...figuren(0,'pun','spear',4),...figuren(1,'rom','cav',3,{minFig:30})],
      stoss:A=>Object.assign({},F,{brems:.55,hieb:()=>[A.C.schlag_a,A.C.schlag_b,A.C.stoss_speer,A.C.schild_stoss][A.zufall()*4|0],
        baue(B){
          for(const s of[1,-1]){const v=B.vorrat(s>0?0:1,false);let k=0;for(let r=0;r<5;r++)for(let l=-30+(r%2)*.45;l<8+(r%3)*.6;l+=.95){if(k>=v.length)break;if(B.Z()<.12+r*.05)continue;
              const welle=Math.sin(l*.42)*.75+Math.sin(l*1.13+2)*.4;B.neu(v[k++],{typ:'linie',st:'kampf',blick:s,r,l:l+B.rnd(-.4,.4),n:welle-s*(.6+r*(.95+r*.16)+B.rnd(-.25,.55)),dreh:B.rnd(-.55,.55),schmutz:B.rnd(.2,.8)});}
            for(let i=0;i<14&&k<v.length;i++){const l=B.rnd(-24,6);B.neu(v[k++],{typ:'liegt',l,n:Math.sin(l*.42)*.75+s*B.rnd(-.3,2.6),blick:s,dreh:B.rnd(-PI,PI),schmutz:B.rnd(.5,.9)});}}
          const rt=B.vorrat(1,true);let j=0;for(let r=0;r<5;r++)for(let l=-2.9+(r%2)*.7;l<3.2;l+=1.45){if(j>=rt.length)break;if(Math.abs(l)>1.2+r*1.3)continue;const v=7.4*B.rnd(.95,1.05);
            B.neu(rt[j++],{typ:'ross',f:R,blick:1,r:r?1:0,l:l+B.rnd(-.15,.15),n:-r*2.7-v*TH*1.02+Math.abs(l)*-.35,v,halt:.4-r*1.8,art:.6+B.Z()*.4,pgal:B.Z()<.5?A.P_GAL:A.P_ANST,schmutz:B.rnd(0,.3)});}},
        jede(T,H_){
          this.sz=this.sz||0;if(T>=this.sz){this.sz=T+.09;for(let i=0;i<3;i++){const l=H_.rnd(-26,8),[x,z]=H_.welt(l,Math.sin(l*.42)*.75+H_.rnd(-1.6,1.6));A.tlWolke(x,A.H(x,z)+H_.rnd(.2,1.3),z,H_.rnd(-.6,.6),H_.rnd(.3,1.1),H_.rnd(-.6,.6),H_.rnd(2.5,4.5),H_.rnd(1.1,2.6),H_.rnd(.22,.4),0);}}
          const{sRt,sX,sZ,sSt,S_FORM}=A,rt=H_.A.filter(a=>sRt[a.id]&&a.st!=='sturz'&&a.vn>1.5);
          for(const a of H_.A){if(sRt[a.id]||a.st==='tot'||a.blick!==1&&!a.f)continue;if(sSt[a.id]!==S_FORM)continue;
            for(const b of rt){const dx=sX[a.id]-sX[b.id],dz=sZ[a.id]-sZ[b.id],vor=-dx,quer=dz;if(vor>-.3&&vor<1.5&&Math.abs(quer)<.8){H_.umsetzen(a,R);a.vl=quer*2.5;H_.stirb(a,1,H_.rnd(1,2.1));break;}}}}})},
      STOSSLICHT(GOLD,200,24,{bel:1.05,nebel:[.0025,.6,7,.85]}),{tempo:t=>1-.45*(rampe(t,TS-.25,.35)-rampe(t,TS+.8,.45))});
    Z.flanke.nach=1.9;   // Standbild: erst nach dem Einschlag
    Z.flanke.kams=[t=>{const k=Math.min(1,t/3.6);return{p:[mix(17,12,k),mix(6,4.8,k),-59.5],l:[2,.6,-52.4],fov:34,f:11,auf:.015,beben:beben(t,.06),schatten:[2,-52,34]};}];}


  /* ================= Trailer "nur Schlachten": Aufmarsch, Anmarsch, Sturm der Neuzeit, Feld vor der brennenden Stadt ================= */
  /* Marschblock: glieder hintereinander, Breite von..bis; vorn = Lage des ersten Glieds entlang der Marschrichtung */
  const zug=(B,seite,blick,o)=>{const vor=B.vorrat(seite,false);let k=0;
    for(let r=0;r<o.glieder;r++)for(let l=o.von+(o.versatz?(r%2)*.45:0);l<o.bis;l+=o.dl){if(k>=vor.length)break;if(o.gasse&&Math.abs(l-o.gasse)<.7)continue;
      B.neu(vor[k++],{typ:'marsch',blick,r,l:l+B.rnd(-.13,.13),n:blick*(o.vorn-r*o.tief+B.rnd(-.12,.12)),v:o.v,lauf:o.lauf(B),dreh:B.rnd(-.04,.04),schmutz:B.rnd(0,.25)});}};
  const staubZug=(A,H_,T,s,lv,lb,nn)=>{s.sz=s.sz||0;while(T>=s.sz){s.sz+=.07;const l=H_.rnd(lv,lb),[x,z]=H_.welt(l,H_.rnd(nn[0],nn[1]));A.tlWolke(x,A.H(x,z)+H_.rnd(.1,.6),z,H_.rnd(-.4,.4),H_.rnd(.15,.6),H_.rnd(-.4,.4),H_.rnd(2.5,4),H_.rnd(.7,1.7),H_.rnd(.16,.3),0);}};
  {const F=feld([0,-52],1,0);   // +N zeigt nach -z: das Heer kommt von der Stadt her auf die Kamera zu
    Z.aufmarsch=Object.assign({ep:0,heer:figuren(0,'pun','spear',7),
      stoss:A=>Object.assign({},F,{baue(B){zug(B,0,1,{glieder:22,von:-9,bis:9.5,dl:1.12,vorn:13,tief:1.3,v:1.3,gasse:-2.6,lauf:()=>A.C.gehen});},
        jede(T,H_){staubZug(A,H_,T,this,-10,10,[-12,10]);}})},GOLD,{sonne:[252,12],schattenKarte:2048,weich:.008,vor:1.2,staub:0,verschluss:.001,o:Object.assign({},GOLD.o,{bel:.90})});
    Z.aufmarsch.kams=[t=>{const k=Math.min(1,t/3.2);return{p:[mix(-13,-11.2,k),mix(3.4,3.0,k),mix(-75,-73.2,k)],l:[1.5,1.5,-58],fov:32,f:11,auf:.012,schatten:[0,-58,30]};}];}
  {const F=feld([0,-52],.46,.89);
    Z.anmarsch=Object.assign({ep:0,heer:[...figuren(1,'rom','sword',6),...figuren(0,'kelt','sword',6)],
      stoss:A=>Object.assign({},F,{baue(B){for(const s of[1,-1])zug(B,s>0?0:1,s,{glieder:7,von:-11,bis:26,dl:1.08,versatz:true,vorn:-5.6,tief:1.15,v:1.35,lauf:()=>A.C.gehen});},
        jede(T,H_){staubZug(A,H_,T,this,-10,26,[-13,13]);}})},GOLD,{sonne:[305,13],schattenKarte:2048,weich:.008,vor:.8,staub:0,verschluss:.001,o:Object.assign({},GOLD.o,{bel:1.1,glanz:.5})});
    Z.anmarsch.kams=[t=>{const k=Math.min(1,t/3.2),d=mix(21,18.5,k),mx=F.M[0],mz=F.M[1];return{p:[mx-F.L[0]*d,mix(6.4,5.2,k),mz-F.L[1]*d],l:[mx+F.L[0]*3,.6,mz+F.L[1]*3],fov:35,f:d+1,auf:.012,schatten:[mx+F.L[0]*6,mz+F.L[1]*6,34]};}];}
  /* Spanien gegen Schweden: zwei Pikenhaufen (Fuehrung in stoss.js, typ 'pike') */
  {const F=feld([0,-52],.46,.89),P=(l,n)=>[F.M[0]+F.L[0]*l+F.N[0]*n,F.M[1]+F.L[1]*l+F.N[1]*n],PTH=1.62;
    Z.stoss_neuzeit=Object.assign({ep:3,heer:[...figuren(1,'span','spear',14),...figuren(0,'schwed','spear',14),...figuren(1,'span','sword',3,{filmPak:'N1_rodela'})]},STOSSLICHT(PULVER,292,21,{bel:1.14,glanz:.45}),{
      tempo:t=>1-.3*(rampe(t,.75,.35)-rampe(t,1.9,.5)),fuell:[0xffe2c0,.45],
      stoss:A=>Object.assign({},F,{v:1.5,g0:8.6,reich:3.7,tief:1.15,th:PTH,schieb:.22,reihe:{},baue(B){
        const RE=this.reihe;
        for(const s of[1,-1]){const v=B.vorrat(s>0?0:1,false,d=>d.sar);let k=0;
          for(let l=-4.5+(s>0?0:.52),f=0;l<27;l+=1.0,f++){const key=s+':'+f;RE[key]=[];
            for(let r=0;r<8;r++){if(k>=v.length)break;const a=B.neu(v[k++],{typ:'pike',blick:s,key,rg:r,l:l+B.rnd(-.05,.05),j:B.rnd(-.07,.07),ph:B.rnd(0,.05),schmutz:B.rnd(.05,.4),art:[4,4,0,2][B.Z()*4|0]});RE[key].push(a);
              if(r===0&&B.Z()<.4)a.faellt=PTH+B.rnd(.02,.8);else if(r===1&&B.Z()<.16)a.faellt=PTH+B.rnd(.8,1.6);}}
          heerHinten(B,s,v,k,{linie:null,lauf:A.C.gehen_sarissa_hoch,v:.8,haufen:[[7,21],[22,22],[37,21],[14,32],[31,33]]});}
        const rd=B.vorrat(1,false,d=>!d.sar);[1,2,4,5,7,9,12].forEach((f,i)=>{if(i<rd.length)B.neu(rd[i],{typ:'brecher',blick:-1,l:-4.5+f+.5,los:PTH-.4+B.rnd(0,.45),schmutz:.2});});   // Rondellschuetzen brechen durch
      },jede(T,H_){
        if(!this.w1&&T>=PTH){this.w1=true;for(let l=-3;l<16;l+=1.1){const[x,z]=H_.welt(l,H_.rnd(-1.6,1.6));A.tlWolke(x,A.H(x,z)+H_.rnd(.1,.4),z,H_.rnd(-.7,.7),H_.rnd(.5,1.2),H_.rnd(-.7,.7),H_.rnd(2.4,3.6),H_.rnd(.8,1.7),H_.rnd(.22,.36),0);}}
        if(T>=PTH-.1&&T<PTH+1.5&&T>=(this.br||0)){this.br=T+.07;const l=H_.rnd(-4,5),n=(H_.rnd(0,1)<.5?-1:1)*H_.rnd(1.6,3),[x,z]=H_.welt(l,n);A.PROPS.brocken(x,z,0,0,5,T-VOR);}}})});
    Z.stoss_neuzeit.kams=[t=>{if(t<1.12){const k=t/1.12,a=P(-11.2+k*.7,-2.2),b=P(1,.1),m=P(1,0);return{p:[a[0],3.3,a[1]],l:[b[0],1.3,b[1]],fov:34,f:8.5,auf:.006,schatten:[m[0],m[1],22]};}
      const k=Math.min(1,(t-1.12)/2.1),a=P(-8.3+k*.5,1.5),b=P(-1.2,-.1),m=P(-1,0);return{p:[a[0],2.75-k*.15,a[1]],l:[b[0],1.05,b[1]],fov:32,f:5.6,auf:.007,schatten:[m[0],m[1],18]};}];}
  /* Salve auf Salve: erst feuern wir, drueben fallen Maenner; dann antwortet der Gegner, und vorn im Bild fallen eigene */
  {const F={M:[0,-74],L:[1,0],N:[0,1]};
    Z.salve2=Object.assign({ep:4,sonne:[250,9],heer:[...figuren(1,'franz','missile',15),...figuren(0,'oest','missile',15)],
      stoss:A=>Object.assign({},F,{staub:.6,hieb:()=>A.C.stoss_speer,baue(B){this.B=B;
          for(const s of[1,-1]){const v=B.vorrat(s>0?0:1,false);let k=0;for(let r=0;r<4;r++)for(let l=-19+(r%2)*.38;l<44;l+=.76){if(k>=v.length)break;
              B.neu(v[k++],{typ:'schuetze',blick:s,r,l:l+B.rnd(-.06,.06),n:-s*(10.5+r*1.0)+B.rnd(-.06,.06),dreh:B.rnd(-.05,.05),schmutz:B.rnd(.1,.4)});}
            heerHinten(B,s,v,k,{linie:null,lauf:A.C.gehen,haufen:[[-6,19],[10,20],[26,19],[42,21],[2,30],[19,31],[36,30]]});}},
        jede(T,H_){const salve=(s,t0,quote)=>{const P=[];for(const a of H_.A){if(a.st==='tot'||a.typ!=='schuetze')continue;
              if(a.blick===s&&a.r<2){const v=H_.rnd(0,.22);a.schuss=t0+v;const[x,z]=H_.welt(a.l+.12*s,a.n+a.blick*1.15),y=A.H(x,z)+1.42;P.push([x,y,z]);
                for(let j=0;j<3;j++)A.tlWolke(x+H_.rnd(-.2,.2),y+H_.rnd(-.1,.2),z+s*H_.rnd(.1,.9),H_.rnd(-.3,.5),H_.rnd(.15,.6),s*H_.rnd(.6,2),H_.rnd(5,8),H_.rnd(.7,1.7),H_.rnd(.3,.5),1);}
              if(a.blick!==s&&!a.fall&&a.r<3&&A.zufall()<quote*(a.r===0?1:a.r===1?.7:.3))a.fall=t0+(s>0?.3:.14)+Math.pow(H_.rnd(0,1),1.4)*1.35;}   // Stuerze ueber gut eine Sekunde verteilt
            A.PROPS.salve(P,t0-VOR);};
          if(!this.a&&T>=VOR+.35){this.a=true;salve(1,T,.55);}if(!this.b&&T>=VOR+1.75){this.b=true;salve(-1,T,.34);}}})},STOSSLICHT(NAPO,250,16,{bel:.80,glanz:.5,sat:.66}),{tempo:()=>1});
    Z.salve2.kams=[t=>{
      if(t<.66){const k=t/.66;return{p:[-7.2+k*.5,1.62,-81.6],l:[2.5,1.38,-84.6],fov:36,f:5.5,auf:.012,schatten:[0,-82,20]};}   // an der eigenen Reihe entlang: Muendungsfeuer
      const k=Math.min(1,(t-.66)/2);return{p:[-4.6+k*.5,1.35,-70.6+k*.4],l:[2.6,1.02,-61.8],fov:38,f:8,auf:.011,schatten:[1,-63,20]};}];}   // drueben: Getroffene fallen, dann feuert die Linie zurueck
  /* Feldzeichen ueber den nachrueckenden Haufen, sie ziehen mit */
  const feldzeichen=(n,F,fa,fb,orte,wa,wb)=>{const S=Z[n],alt=S.stoss,vorher=S.dann;let fl=[];
    S.dann=A=>{if(vorher)vorher(A);fl=[];for(const s of[1,-1])for(const[l,N]of orte){const x=F.M[0]+F.L[0]*l-F.N[0]*s*N,z=F.M[1]+F.L[1]*l-F.N[1]*s*N,g=A.PROPS.fahne(x,A.H(x,z),z,s>0?fa:fb,.92,t=>.05*Math.sin(t*2.1+l),s>0?wa:wb);g.children[0].material.fog=true;fl.push({g,l,N,s});}};
    S.stoss=A=>{const o=alt(A),j=o.jede;let t0=null;o.jede=function(T,H_){if(j)j.call(o,T,H_);if(t0==null)t0=T;for(const q of fl){const n=q.N-1.35*(T-t0),x=F.M[0]+F.L[0]*q.l-F.N[0]*q.s*n,z=F.M[1]+F.L[1]*q.l-F.N[1]*q.s*n;q.g.position.set(x,A.H(x,z),z);}};return o;};};
  {const O=[[5,16],[19,18],[35,17],[52,19],[12,28],[28,30],[46,29]],F1=feld([0,-52],.46,.89),F2=feld([0,-52],.55,.84);
    feldzeichen('stoss_antike',F1,0x23415f,0x8e1c14,O,'sonne','raute');feldzeichen('stoss_napoleon',F1,0x8a7038,0x24346a,O,'raute','baender');feldzeichen('stoss_ritter',F2,0x9a1f1a,0x2a3f74,O.map(q=>[q[0],q[1]+6]),'kreuz','sparren');
    feldzeichen('stoss_neuzeit',F1,0x8a2a1c,0x2c4a78,O,'andreas','kreuz');feldzeichen('salve2',{M:[0,-74],L:[1,0],N:[0,1]},0x8a7038,0x24346a,[[-6,17],[10,18],[26,17],[42,19]],'raute','baender');}
  /* Das Feld voller Gefallener vor der brennenden Stadt; die Kamera hebt sich */
  {Z.finale=Object.assign({ep:4,schaden:.75,sonne:[14,7],heer:[...figuren(0,'oest','missile',4),...figuren(1,'franz','missile',4)],vor:4.5,staub:0,
      stoss:A=>({M:[0,-60],L:[1,0],N:[0,1],staub:0,baue(B){
        const a=B.vorrat(0,false),b=B.vorrat(1,false),P=[];let k=0;
        const frei=(x,z,d)=>P.every(p=>Math.hypot(p[0]-x,p[1]-z)>d);
        const leg=(x,z)=>{P.push([x,z]);const q=k%2?a:b,id=q[k>>1];k++;if(id==null)return;B.neu(id,{typ:'liegt',l:x,n:z+60,blick:1,dreh:B.rnd(-PI,PI),schmutz:B.rnd(.4,.9)});};
        for(let t=0;t<9000&&k<230;t++){const nah=t<2500,x=nah?B.rnd(-11,13):B.rnd(-34,34),z=nah?B.rnd(-79,-58):B.rnd(-80,-22);if(frei(x,z,nah?1.75:1.8))leg(x,z);}
      },jede(){}}),
      dann(A){for(let i=0;i<46;i++)A.fund(['schild','muskete','hut','muskete'][i%4],(A.zufall()-.5)*56,-78+A.zufall()*48);
        for(const[x,z,g]of[[-34,52,7],[22,66,8],[48,44,6],[-60,95,8],[4,40,7],[-18,30,5],[34,28,5]]){A.rauch({x,y:6,z,gr:g,al:.38,rate:2,leben:18,art:0,steig:2.4,wx:1.6});const ud=A.STADT.userData;if(ud.zuend){ud.zuend(x,1,z,12);ud.zuend(x+7,1,z-4,10);}}
        for(let i=0;i<16;i++)A.rauch({x:(A.zufall()-.5)*80,y:.3,z:-28-A.zufall()*55,gr:1.7,al:.12,rate:.6,leben:10,steig:.6,art:1});},
      kams:[t=>{const k=Math.min(1,t/5),u=k*k*(3-2*k);return{p:[mix(5,2,u),mix(1.5,5.2,u),mix(-82,-87,u)],l:[1,mix(3.0,2.2,u),-42],fov:30,f:mix(9,24,u),auf:.012,schatten:[0,-58,48]};}]},ASCHE);
    Z.finale.o=Object.assign({},ASCHE.o,{bel:1.55,kon:.42,sat:.78,schacht:.6,nebel:[.0030,.6,10,.95]});}

  /* ---------- Hoehepunkt: Flug an der feuernden Batterie entlang, dann hinauf ueber beide Heere (Moritz 29.12.) ----------
     120 Schlaege je Minute: alle 0,5 s faellt genau ein Geschuetz in den Schlag, 8 m Abstand, Kamera 16 m/s */
  {const BZ=-18,VB=3,X0=-62,VK=16,AB=8,camx=t=>X0+VK*t-(t>3.4?1.7*(t-3.4)*(t-3.4):0),wk=k=>{k=Math.max(0,Math.min(1,k));return k*k*k*(k*(k*6-15)+10);};
    Z.batterie=Object.assign({ep:4,heer:[...figuren(0,'oest','art',9,{mann:30,minFig:12}),...figuren(0,'oest','missile',40),...figuren(1,'franz','missile',44)],
      stoss:A=>({M:[0,-60],L:[1,0],N:[0,1],staub:.4,hieb:()=>A.C.stoss_speer,
        baue(B){
          this.R=[];let x=X0+10;A.U.forEach((u,i)=>{const a=u.def.art;if(!a||u.side!==0)return;const w=a.guns*AB;if(this.R.length+a.guns>18||x>86){u.weg=1;A.stell(i,-300,-300,0,0);return;}A.stell(i,x+w/2-AB/2,-60+BZ,0,.1);for(let g=0;g<a.guns;g++)this.R.push({u,g,x:x+g*AB});x+=w;});
          for(let x=-60;x<95;x+=7.5){A.rauch({x,y:.5,z:-60+BZ+5.5,gr:3.6,al:.30,rate:3.4,leben:7,br:8.5,tf:8,steig:.35,art:1,wz:.5});A.rauch({x,y:.7,z:-60+6,gr:3.2,al:.34,rate:3.0,leben:7,br:8.5,tf:5,steig:.4,art:1,wz:-.5});}
          const cr=B.vorrat(0,false,d=>!!d.art);let c0=0;
          for(const q of this.R)for(const[dx,dz,bl]of[[-.72,-1.75,1],[1.45,.1,1],[1.85,-1.9,1],[-1.6,-3.1,1]]){if(c0>=cr.length)break;B.neu(cr[c0++],{typ:'marsch',st:'steht',ruhe:A.C.stehen_bereit,blick:1,r:5,l:q.x+dx,n:BZ+dz,dreh:B.rnd(-.35,.35),schmutz:B.rnd(.2,.5)});}
          const a=B.vorrat(0,false,d=>!d.art),b=B.vorrat(1,false,d=>!d.art);let k=0,j=0;
          /* eigenes Heer: geschlossene Bataillone hinter der Batterie, Gewehr bei Fuss */
          for(let q=0;q<3;q++)for(let c=0;c<9;c++)for(let r=0;r<5;r++)for(let i=0;i<17;i++){if(k>=a.length)break;B.neu(a[k++],{typ:'marsch',st:'steht',ruhe:A.C.stehen_bereit,blick:1,r:5,l:-66+c*18.5+(q%2)*7+i*.82+B.rnd(-.05,.05),n:BZ-8-q*9.5-r*1.15+B.rnd(-.06,.06),dreh:B.rnd(-.05,.05),schmutz:B.rnd(0,.25)});}
          /* Gegner: durchgehende Feuerlinie, dahinter ruecken Bataillone heran */
          for(let r=0;r<3;r++)for(let l=-60+(r%2)*.4;l<92;l+=.86){if(j>=b.length)break;B.neu(b[j++],{typ:'schuetze',blick:-1,r,l:l+B.rnd(-.06,.06),n:9+r*1.0+B.rnd(-.06,.06),dreh:B.rnd(-.05,.05),schmutz:B.rnd(.1,.4)});}
          for(let q=0;q<3;q++)for(let c=0;c<9;c++)for(let r=0;r<5;r++)for(let i=0;i<17;i++){if(j>=b.length)break;B.neu(b[j++],{typ:'marsch',st:'marsch',lauf:A.C.gehen,blick:-1,r:5,l:-62+c*18.5+(q%2)*7+i*.82+B.rnd(-.05,.05),n:18+q*10.5+1.2*4+r*1.15+B.rnd(-.08,.08),v:1.2*B.rnd(.97,1.03),dreh:B.rnd(-.04,.04),schmutz:B.rnd(0,.3)});}
          this.zahl=[k,j,this.R.length];window.BATT=this.zahl;},
        jede(T,H_){const t=T-VB,rnd=H_.rnd;
          for(const q of this.R){q.u.gun=q.u.gun||[];const g=q.u.gun[q.g]||(q.u.gun[q.g]={weg:0});g.x=q.x;g.z=-60+BZ;g.r=0;g.gesetzt=true;}
          if(!this.plan){this.plan=true;
            this.R.forEach((q,i)=>{q.t=i*.5;if(i>=9)q.t=4.5+(i-9)*.25;A.PROPS.geschuetz(q.x,A.H(q.x,-60+BZ)+1.22,-60+BZ+1.75,1,q.t);});
            const P=[];for(const a of H_.A){if(a.typ!=='schuetze'||a.r>1)continue;const s=(a.l-X0-30)/VK+rnd(-.16,.16)+(a.r?.45:0);a.s0=s;if(s<-.4)continue;const[x,z]=H_.welt(a.l-.12,a.n-1.15);a.pz=[x,A.H(x,z)+1.42,z];(this.S=this.S||[]).push(a);}
            for(const a of this.S)A.PROPS.salve([a.pz],a.s0-.1);
            this.S2=this.S.filter(()=>A.zufall()<.75).map(a=>{const z=rnd(3.9,6.2);A.PROPS.salve([a.pz],z-.1);return{z,p:a.pz};});
            this.E=[[1.2,9.5],[2.2,7.5],[3.2,11]].map(([z,n])=>({t:z,x:camx(z)+15,n}));}
          for(const q of this.R)if(!q.los&&t>=q.t){q.los=true;const g=q.u.gun&&q.u.gun[q.g];if(g)g.tS=A.uhr();const z=-60+BZ+2.2,y=A.H(q.x,z)+1.25;
              for(let i=0;i<22;i++){const f=i/22;A.tlWolke(q.x+rnd(-.35,.35)*(1+f*2.4),y+rnd(-.25,.35),z+f*4.6,rnd(-.7,.7),rnd(.3,1.1),rnd(1.5,5)*(1.2-f*.6),rnd(4,7.5),rnd(1.2,2.3)*(1+f*1.1),rnd(.5,.75),1);}
              for(let i=0;i<5;i++)A.tlWolke(q.x+rnd(-1.6,1.6),A.H(q.x,z)+.2,z+rnd(-.5,2.5),rnd(-1.6,1.6),rnd(.1,.4),rnd(.2,1.8),rnd(2,3.5),rnd(.9,1.7),rnd(.35,.5),0);
              q.e=t+.14;}
          for(const q of this.R)if(q.e&&t>=q.e){q.e=0;const x=q.x+rnd(-2,2),z=-60+9.5;A.PROPS.brocken(x,z,0,3,26,t);A.PROPS.brocken(x+.6,z+1,0,3,18,t);for(let i=0;i<8;i++)A.tlWolke(x+rnd(-.8,.8),A.H(x,z)+rnd(.1,1.2),z+rnd(-.6,1.4),rnd(-.7,.7),rnd(.8,3),rnd(0,1.4),rnd(2.5,4.5),rnd(1.2,2.4),rnd(.45,.65),0);
              for(const a of H_.A)if(a.typ==='schuetze'&&a.st!=='tot'&&Math.abs(a.l-x)<1.9&&A.zufall()<.8)a.fall=T+rnd(0,.12);}
          for(const e of this.E)if(!e.los&&t>=e.t){e.los=true;const x=e.x,z=-60+BZ+e.n;for(let i=0;i<4;i++)A.PROPS.brocken(x+rnd(-.5,.5),z+rnd(-.5,.5),0,0,24,t);for(let i=0;i<14;i++)A.tlWolke(x+rnd(-.7,.7),A.H(x,z)+rnd(.1,1.6),z+rnd(-.7,.7),rnd(-1,1),rnd(1.5,5),rnd(-1,1),rnd(2.5,4.5),rnd(1.0,2.2),rnd(.5,.7),0);}
          for(const q of this.S2)if(!q.los&&t>=q.z){q.los=1;if(A.zufall()<.8)A.tlWolke(q.p[0],q.p[1],q.p[2]-.5,rnd(-.3,.3),rnd(.2,.6),-rnd(.6,2.2),rnd(3,5),rnd(1.2,2.4),rnd(.4,.6),1);}
          if(this.S)for(const a of this.S)if(!a.weg&&t>=a.s0-.1){a.weg=1;if(a.st!=='tot')a.schuss=T;if(A.zufall()<.8)A.tlWolke(a.pz[0],a.pz[1],a.pz[2]-.5,rnd(-.3,.3),rnd(.15,.5),-rnd(.6,2),rnd(3,5),rnd(1.1,2.2),rnd(.4,.6),1);}
        }}),
      rauchNah:true,freiX:260,
      dann(A){for(const[l,n,s]of[[-52,-30,0],[-15,-30,0],[22,-30,0],[59,-30,0],[-30,-40,0],[8,-40,0],[45,-40,0],[-44,30,1],[-8,30,1],[29,30,1],[66,30,1],[-26,42,1],[11,42,1],[48,42,1]]){const g=A.PROPS.fahne(l,A.H(l,n-60),n-60,s?0x24346a:0x8a7038,.95,t=>.05*Math.sin(t*2.1+l),s?'baender':'raute');g.children[0].material.fog=true;}},
      kams:[t=>{const u=wk((t-2.9)/2.9),x=camx(t),z=-60+BZ+mix(4.7,-1.5,u);return{p:[x,mix(1.55,23,u),z],l:[x+mix(16,46,u),mix(1.5,1,u),mix(-60+BZ+3.0,-60,u)],fov:mix(46,44,u),f:mix(13,70,u),auf:.008,schatten:[x+mix(14,40,u),-66,mix(34,80,u)]};}]},
      STOSSLICHT(NAPO,34,17,{bel:1.0,glanz:.5,schacht:.7,sat:.68,kon:.5,hebe:.001,nebel:[.0034,.6,10,.95]}),{vor:VB,schattenKarte:4096,tempo:()=>1,verschluss:.22});
    Z.batterie.fuell=[0xffe8d0,.7];}

  /* Hilfsansicht: Draufsicht je Zeit (nur zum Setzen der Kameras) */
  [0,2,3,4].forEach(ep=>{Z['karte'+ep]={ep,sonne:[200,60],heer:[E(1,'rom','spear',0,-40),E(0,'kelt','spear',0,-90)],vor:.1,los(A){aufstellen(A,this.heer);},kams:[{p:[0,330,-41],l:[0,0,-40],fov:42,schatten:[0,0,130]}],himmel:MORGEN.himmel,o:Object.assign({},GOLD.o,{nebel:[0,.6,9,0],schacht:0,bel:1.2,cLuft:[0,0,0]})};});
  /* ---------- Vorspann: die Pfuetze. Je Schritt ein Ring, je Ring steht im Spiegel ein Soldat einer anderen Zeit; der letzte Schritt tritt hinein ---------- */
  {const weichP=k=>{k=k<0?0:k>1?1:k;return k*k*(3-2*k);},M=[0,-52],SCHR=[.55,1.25,1.85,2.35,2.80],TRITT=3.22,F={M,L:[1,0],N:[0,1]};
    const heer=[...figuren(1,'rom','sword',1),...figuren(1,'kreuz','spear',1),...figuren(1,'span','spear',1),...figuren(1,'franz','missile',2)];
    Z.pfuetze=Object.assign({ep:0,sonne:[176,9],heer,vor:.4,verschluss:.4,ohneFahnen:true,schattenKarte:2048,weich:.008,staub:0,
      vorher:A=>{A.BFELD.an=false;return A.PFUETZE.bauen(M[0],M[1]);},
      stoss(A){const G=[];const S=this;S.G=G;
        return Object.assign({},F,{staub:0,sauber:true,baue(B){
          heer.forEach((e,i)=>{const L=A.leute(i);if(i===4)return;const g=[];
            const P=[[.12,-2.45,i?.0:.5],[-1.05,-3.5,.1],[1.30,-3.8,-.1],[.35,-5.6,0],[-2.2,-6.3,.1],[2.7,-6.6,-.1],[-.8,-7.6,0],[1.6,-8.2,0]];
            P.forEach((p,k)=>{if(L[k]==null)return;g.push(B.neu(L[k],{typ:'marsch',st:'steht',ruhe:A.C.stehen,blick:1,r:0,l:p[0],n:p[1],dreh:p[2],schmutz:.2}));});G.push(g);});
          const L=A.leute(4);let k=0;for(let r=0;r<7;r++)for(let q=-3;q<=3;q++){if(L[k]==null)break;B.neu(L[k++],{typ:'marsch',st:'marsch',blick:1,r:5,l:(r===0&&q===0?.30:q*.92+(r%2)*.3)+B.rnd(-.08,.08),n:-(TRITT+.4)*1.9-.02-r*1.25-(q&&r===0?.3:0),v:1.9,lauf:A.C.gehen,schmutz:.3,letzte:1});}},
          jede(T,H_){const t=T-.4;let k=-1;for(let i=0;i<4;i++)if(t>=SCHR[i]+.05)k=i;
            G.forEach((g,i)=>{for(const a of g)A.sSt[a.id]=i===k&&t<SCHR[4]?A.S_FORM:A.S_WEG;});for(const a of H_.A)if(a.letzte)A.sSt[a.id]=t>=SCHR[4]?A.S_FORM:A.S_WEG;
            SCHR.forEach((s,i)=>{if(!S['s'+i]&&t>=s){S['s'+i]=1;A.PFUETZE.ring(M[0]+[.5,-.55,.35,-.3,.1][i],M[1]+[-.45,.15,.3,-.35,0][i],s,.10+.035*i);A.PFUETZE.ring(M[0]+[-1,1.1,-1.1,.9,-.7][i],M[1]-.5,s+.03,.05+.02*i);}});
            if(!S.tr&&t>=TRITT){S.tr=1;A.PFUETZE.ring(M[0]+.2,M[1]+.12,TRITT,.42);A.PFUETZE.spritzer(M[0]+.2,M[1]+.12,TRITT,1000,2.5,A.zufall);}}});},
      kams:[(t,A)=>{const k=Math.min(1,t/3.6),b=SCHR.concat([TRITT]).reduce((s,x,i)=>s+(t>=x?Math.exp(-(t-x)*9)*Math.sin((t-x)*46)*(.0016+.0011*i):0),0),y=A.PFUETZE.y;
        const h=weichP((t-2.75)/.75),n=22.5-1.5*k-8.5*h,p=[M[0]+.06,y+.66-.10*k-.16*h+b,M[1]+1.86-.16*k];return{abs:true,p,l:[p[0]-.04,p[1]-Math.tan(n*PI/180)*2+b,p[2]-2],fov:35,nah:.05,f:3.4-1.4*h,auf:.010,schatten:[M[0],M[1]-3,9]};}]},MORGEN);
    Z.pfuetze.sonne=[176,9];Z.pfuetze.o=Object.assign({},MORGEN.o,{nebel:[.004,.4,3,.8],schacht:.5,bel:1.0,kon:.5,schein:.6});}
  /* Nur zum Messen: dieselben Szenen ohne die Massnahmen gegen Flimmern */
  for(const n of['stoss_neuzeit','stoss_ritter'])Z[n+'_alt']=Object.assign({},Z[n],{alt:true});
  return Z;
})();
