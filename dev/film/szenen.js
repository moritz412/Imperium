/* Einstellungen (Drehbuch: dev/docs/drehbuch_trailer5.md). Angreifer s=0 (Blick +z, zur Stadt), Verteidiger s=1 (Blick -z). Mauer bei z=10, Fluss bei z=-118.
   Sonne [az, Höhe in Grad]: 0 = hinter der Stadt, 180 = hinter den Angreifern, 90 = +x. */
window.SZENEN=(()=>{
  const PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
  const V={rom:['rom','latein',0],kelt:['arverner','keltisch',0],pun:['karthago','punisch',0],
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
  const MORGEN={himmel:{hor:[232,178,128],zen:[70,88,132],schein:[255,190,120],dunst:[60,1100],sonne:[0xffb878,2.9]},
    o:{cSonne:[1.25,.72,.38],cLuft:[.17,.19,.27],nebel:[.0042,.6,9,.9],schacht:1.1,bel:1.04,glanz:.55,tief:[.86,.95,1.14],hoch:[1.08,1,.90],sat:.86,kon:.34,hebe:.012}};
  const GOLD={himmel:{hor:[238,192,134],zen:[84,104,146],schein:[255,200,128],dunst:[70,1200],sonne:[0xffbc76,3.2]},
    o:{cSonne:[1.3,.80,.40],cLuft:[.22,.20,.20],nebel:[.0040,.6,7,.85],schacht:1.0,bel:1.02,glanz:.5,tief:[.90,.95,1.10],hoch:[1.09,1,.87],sat:.88,kon:.38,hebe:.008}};
  const REGEN={himmel:{hor:[128,142,154],zen:[46,58,76],schein:[190,205,225],dunst:[40,620],sonne:[0x9db4d6,1.7],decke:1},
    o:{cSonne:[.55,.66,.82],cLuft:[.17,.21,.27],nebel:[.0075,.6,11,.8],schacht:.5,bel:1.12,glanz:.45,tief:[.88,.97,1.12],hoch:[.97,1,1.05],sat:.66,kon:.42,hebe:.014,schein:.25}};
  const DAEMMER={himmel:{hor:[196,104,82],zen:[24,32,66],schein:[255,128,70],dunst:[60,900],sonne:[0xff7a44,1.35]},
    o:{cSonne:[.95,.38,.18],cLuft:[.075,.09,.17],nebel:[.0038,.6,10,.8],schacht:.9,bel:1.05,glanz:1.15,tief:[.86,.94,1.18],hoch:[1.10,.98,.88],sat:.95,kon:.34,hebe:.006}};
  const PULVER={himmel:{hor:[214,196,170],zen:[88,104,134],schein:[255,214,160],dunst:[50,900],sonne:[0xffcc90,2.8]},
    o:{cSonne:[1.1,.82,.52],cLuft:[.26,.25,.25],nebel:[.0055,.6,9,.95],schacht:1.0,bel:.98,glanz:.55,tief:[.93,.97,1.08],hoch:[1.05,1,.92],sat:.74,kon:.40,hebe:.012}};
  const ASCHE={himmel:{hor:[206,170,140],zen:[86,90,108],schein:[255,190,130],dunst:[50,800],sonne:[0xffb27c,2.3]},
    o:{cSonne:[1.0,.66,.42],cLuft:[.23,.22,.23],nebel:[.0065,.6,10,.95],schacht:1.2,bel:1.0,glanz:.5,tief:[.94,.97,1.06],hoch:[1.06,1,.92],sat:.56,kon:.36,hebe:.022}};

  /* ---------- 0 Die Stadt im Morgengrauen ---------- */
  {const heer=[...block(1,'rom',['spear'],0,-2,2,1,60)];
    Z.stadt=Object.assign({ep:0,sonne:[24,6.5],heer,vor:1.5,los(A){heer.forEach((e,i)=>A.stell(i,e.x,30,PI,0));A.rauch({x:-30,y:8,z:70,gr:3,al:.16,rate:1,leben:14});A.rauch({x:35,y:8,z:95,gr:3,al:.14,rate:1,leben:14});for(let i=0;i<60;i++)A.tlWolke((A.zufall()-.5)*260,.8+A.zufall()*2,-118+(A.zufall()-.5)*18,.3,.02,0,60,9+A.zufall()*8,.16,1);},
      kams:[{p:[-58,5,-172],l:[-2,15,40],fov:25},{p:[34,2.2,-150],l:[-4,17,55],fov:21},{p:[-120,30,-120],l:[0,8,55],fov:24}]},MORGEN);}

  /* ---------- 1 Wächter und Horizont ---------- */
  {const heer=[E(1,'rom','spear',3,0),...block(0,'pun',['spear','sword','spear','sword'],0,-92,9,3,19,17),...block(0,'kelt',['sword','spear'],-105,-128,3,3,17,15),...block(0,'kelt',['sword','spear'],108,-134,3,3,17,15),E(0,'pun','cav',-70,-78,{minFig:24}),E(0,'pun','cav',74,-86,{minFig:24})];
    const wand=(A,d)=>A.WA.s*(d+A.WA.z0),krone=(A,x,d)=>A.H(x,wand(A,d))+A.WA.h;
    Z.waechter=Object.assign({ep:0,sonne:[169,6],heer,vor:2,staub:2.2,
      los(A){aufstellen(A,heer,.6);for(let i=1;i<heer.length;i++)A.befehl(i,A.U[i].cx,A.U[i].cz+40,false);
        const z=wand(A,.3);A.einzel(0,3.2,z,PI,A.WA.h);},
      kams:[(t,A)=>({abs:true,p:[4.45,krone(A,3.2,.3)+2.0,wand(A,.3)+3.3],l:[1.0,krone(A,3.2,.3)+.55,wand(A,0)-30],fov:30,f:4.2,auf:.035,schatten:[0,-20,70]}),
        (t,A)=>({abs:true,p:[1.9,krone(A,3.2,.3)+1.75,wand(A,.3)+.9],l:[4.3,krone(A,3.2,.3)+1.0,wand(A,0)-30],fov:34,f:2.6,auf:.03,schatten:[0,0,40]}),
        (t,A)=>({abs:true,p:[-14,krone(A,-14,-1)+3.5,wand(A,-1)],l:[0,3,-100],fov:13,f:110,auf:.05,schatten:[0,-95,120]})]},MORGEN);}

  /* ---------- 2/3 Antike: Lauf und Aufprall ---------- */
  const antike=()=>{const heer=[...block(1,'rom',['sword','sword','spear','sword'],0,-48,6,2,12.6,10),...block(0,'kelt',['sword','spear','sword'],0,-72,6,3,12.6,10)];return heer;};
  const antikeLos=heer=>A=>{aufstellen(A,heer);const d=idx(heer,e=>e.s===1),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);};
  const spitzen=(heer)=>(front)=>-(front(idx(heer,e=>e.s===0),0,1)+front(idx(heer,e=>e.s===1),0,-1));   // Abstand der vordersten Männer
  const antikeSzene=(extra,abstand,nach)=>{const heer=antike(),g=spitzen(heer);let t0=null;
    return Object.assign({ep:0,sonne:[238,11],heer,vorMax:12,staub:1.6,los:antikeLos(heer),bis(front){if(g(front)<abstand){if(t0==null)t0=0;}if(t0!=null){t0+=1/30;return t0>(nach||0);}return false;}},GOLD,extra);};
  Z.antike_vor=antikeSzene({kams:[
      {p:[15,1.25,-60.3],l:[0,1.45,-59.6],fov:30,auf:.06},
      {p:[5.5,.55,-61],l:[-12,1.7,-59],fov:34,f:8,auf:.05},
      {p:[-8,3.0,-37],l:[3,1.0,-66],fov:30,f:20,auf:.07}]},7.5);
  Z.antike_prall=antikeSzene({kams:[
      {p:[13,1.3,-59],l:[0,1.3,-60.5],fov:28,auf:.07},
      {p:[6.5,.7,-55.5],l:[-4,1.5,-62],fov:34,auf:.05},
      {p:[2,6.5,-41],l:[-1,.6,-60.5],fov:30,auf:.08}]},.2,.45);

  /* ---------- 4 Reiter in die Flanke ---------- */
  {const heer=[...block(1,'rom',['sword','spear','sword'],-14,-50,3,2,12.6,9),...block(0,'kelt',['sword','spear'],-14,-62,3,3,12.6,9),...[0,1,2,3].map(k=>E(1,'rom','cav',42+(k%2)*13,-52-k*7,{minFig:30}))];
    const R=idx(heer,e=>e.rolle==='cav');
    Z.reiter=Object.assign({ep:0,sonne:[245,9],heer,vorMax:9,staub:1.8,
      los(A){aufstellen(A,heer);const d=idx(heer,e=>e.s===1&&e.rolle!=='cav'),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);R.forEach(i=>A.stell(i,heer[i].x,heer[i].z,-PI/2,.5));
        this.frei=false;},
      jede(h,t,A){if(!this.frei&&A.front(R,-1,0)<-30){}},
      dann(A){},
      kams:[{p:[8.5,1.0,-77],l:[9,1.7,-60],fov:36,f:14,auf:.05},
        {p:[2,1.5,-47],l:[24,1.6,-65],fov:28,f:14,auf:.07},
        {p:[34,2.6,-70],l:[5,1.0,-61],fov:28,f:24,auf:.07}]},GOLD);
    Z.reiter.los=function(A){aufstellen(A,heer);const d=idx(heer,e=>e.s===1&&e.rolle!=='cav'),a=idx(heer,e=>e.s===0);paare(A,a,d);paare(A,d,a);const ziele=a.slice().sort((p,q)=>A.U[q].cx-A.U[p].cx);R.forEach((i,k)=>{A.stell(i,heer[i].x,heer[i].z,-PI/2,.5);A.angriff(i,ziele[k%3]);});};
    Z.reiter.bis=front=>-front(R,-1,0)<13.5;}

  /* ---------- 5 Ritter im Regen gegen Speere ---------- */
  {const heer=[...[-20,-7,6,19].map((x,k)=>E(1,'kreuz','cav',x,-30-(k%2)*3,{minFig:30})),...[-14,0,14].map((x,k)=>E(1,'kreuz','cav',x+3,-19,{minFig:24})),...block(0,'sara',['spear'],0,-68,5,3,12.4,7)];
    const R=idx(heer,e=>e.rolle==='cav'),S=idx(heer,e=>e.s===0);
    Z.ritter=Object.assign({ep:2,wetter:'regen',sonne:[215,20],heer,vorMax:9,staub:1,
      los(A){aufstellen(A,heer);paare(A,R,S);paare(A,S,R);S.forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz,false));},
      bis:front=>-front(R,0,-1)<-57,
      kams:[{p:[5.5,1.25,-70],l:[-3,2.1,-48],fov:28,f:13,auf:.06,beben:.02},
        {p:[17,.7,-58],l:[-4,1.9,-55],fov:30,f:19,auf:.06,beben:.02},
        {p:[-4,2.5,-77],l:[1,1.4,-52],fov:26,f:20,auf:.08}]},REGEN);}

  /* ---------- 6 Feuerpfeile über der Mauer ---------- */
  {const heer=[...[-36,-12,14,38].map(x=>E(0,'sara','missile',x,-62,{minFig:60})),...[-24,0,26].map(x=>E(0,'sara','sword',x,-22,{minFig:60})),...[-48,48].map(x=>E(0,'sara','spear',x,-48)),...[-26,-9,9,26].map(x=>E(1,'kreuz','missile',x,14,{minFig:36}))];
    const B=idx(heer,e=>e.s===0&&e.rolle==='missile'),F=idx(heer,e=>e.s===0&&e.rolle==='sword'),W=idx(heer,e=>e.s===1);
    Z.feuerpfeile=Object.assign({ep:2,sonne:[18,3.2],heer,vor:7.6,staub:.6,
      los(A){aufstellen(A,heer);const q=A.WA.L.filter(s=>s.k);
        W.forEach((i,k)=>{const s=q.slice().sort((a,b)=>Math.abs(a.x-heer[i].x)-Math.abs(b.x-heer[i].x))[0];if(s)A.wehrAuf(A.U[i],s,true);});
        B.forEach((i,k)=>{const u=A.U[i];A.fpSchalten(u,true);u.fBef=W[k%W.length];u.mun=999;});
        F.forEach((i,k)=>{const x=A.U[i].cx,s=q.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(s)A.sturm(i,s);});
        const ud=A.STADT.userData;if(ud.zuend){ud.zuend(-20,1,60,12);ud.zuend(34,1,85,12);}
        A.rauch({x:-20,y:7,z:60,gr:4,al:.3,rate:2,leben:14,art:0});A.rauch({x:34,y:7,z:85,gr:4,al:.3,rate:2,leben:14,art:0});},
      kams:[{p:[-30,2.3,-86],l:[0,15,10],fov:29,f:80,auf:.05,schatten:[0,-30,80]},
        {p:[20,2.4,-69],l:[-14,9,10],fov:36,f:12,auf:.06,schatten:[0,-35,70]},
        {p:[-52,11,-40],l:[6,7,12],fov:30,f:60,auf:.05,schatten:[-10,-5,70]}]},DAEMMER);}

  /* ---------- 7 Das Tor bricht ---------- */
  {const heer=[E(0,'sara','sword',0,-4,{minFig:60}),E(0,'sara','spear',0,-15,{minFig:60}),...block(0,'sara',['sword','spear'],0,-28,4,2,12,10),E(1,'kreuz','spear',0,31,{minFig:60}),E(1,'kreuz','sword',-12,34,{minFig:40}),E(1,'kreuz','sword',12,34,{minFig:40})];
    const tor=A=>A.WA.L.find(q=>q.id===0||q.k===0);
    Z.tor=Object.assign({ep:2,sonne:[181,9],heer,vor:1.2,staub:1.4,weich:.006,
      los(A){aufstellen(A,heer);A.befehl(0,0,26,true);A.befehl(1,0,18,true);},
      dann(A){const q=tor(A);A.wandSchaden(q,1e9);const z=A.WA.s*A.WA.z0;A.PROPS.splitter(0,A.H(0,z)+.2,z+.6,1,260,4.6,4.2,13);
        for(let i=0;i<26;i++)A.tlWolke((A.zufall()-.5)*6,A.H(0,z)+A.zufall()*3,z+1+A.zufall()*2,(A.zufall()-.5)*2,.6+A.zufall(),2+A.zufall()*4,7,1.6+A.zufall()*2,.5,0);},
      kams:[{p:[1.1,1.35,27],l:[-.2,2.6,9],fov:30,f:18,auf:.04,schatten:[0,14,30]},
        {p:[-4.2,.9,21],l:[1,2.4,9],fov:34,f:12,auf:.05,schatten:[0,14,30]},
        {p:[9,2.2,-22],l:[0,3.4,11],fov:28,f:32,auf:.05,schatten:[0,-5,40]}],
      nach:.38},MORGEN);
    Z.tor.himmel=Object.assign({},MORGEN.himmel,{sonne:[0xffa860,3.4]});}

  /* ---------- 8 Kanonen und Pikenwald ---------- */
  {const heer=[...[-24,-8,8,24].map(x=>E(0,'schwed','art',x,-62,{mann:30,minFig:12})),...block(1,'span',['spear','spear','spear'],2,-22,5,3,12.4,9),...block(0,'schwed',['spear','missile'],0,-92,6,2,13,10),E(1,'span','cav',48,-40,{minFig:30}),E(1,'span','cav',60,-48,{minFig:30})];
    const K=idx(heer,e=>e.rolle==='art'),P=idx(heer,e=>e.s===1&&e.rolle==='spear');
    Z.kanonen=Object.assign({ep:3,sonne:[252,10],heer,vor:7,staub:1,
      los(A){aufstellen(A,heer);K.forEach((i,k)=>A.angriff(i,P[k%P.length]));idx(heer,e=>e.s===0&&e.z<-80).forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz+18,false));},
      dann(A){for(const i of K)for(let n=0;n<14;n++){const x=A.U[i].cx+(A.zufall()-.5)*9,z=A.U[i].cz+2+A.zufall()*9;A.tlWolke(x,A.H(x,z)+.7+A.zufall()*1.6,z,.6,.25,1.6+A.zufall(),9,1.4+A.zufall()*2,.55,1);}},
      kams:[{p:[36,1.5,-70],l:[0,2.6,-42],fov:29,f:40,auf:.05},
        {p:[13,1.0,-70],l:[-8,2.2,-40],fov:36,f:14,auf:.05},
        {p:[34,2.0,-27],l:[-10,2.4,-26],fov:25,f:30,auf:.07}],nach:.3},PULVER);}

  /* ---------- 9 Napoleon: Salve und Bajonettangriff ---------- */
  {const heer=[...block(1,'franz',['missile'],0,-34,9,2,12.4,8),...block(0,'oest',['missile'],0,-74,9,3,12.4,9)];
    const D=idx(heer,e=>e.s===1),A0=idx(heer,e=>e.s===0);
    Z.salve=Object.assign({ep:4,sonne:[250,9],heer,vor:5.6,staub:.5,
      los(A){aufstellen(A,heer,.12);paare(A,D,A0);paare(A,A0,D);},
      kams:[{p:[60,2.1,-41],l:[0,1.7,-52],fov:24,f:52,auf:.05},
        {p:[57,1.45,-35.5],l:[20,1.6,-36.5],fov:19,f:14,auf:.06},
        {p:[-40,9,-10],l:[8,0,-66],fov:30,f:50,auf:.04}]},PULVER);
    const heer2=heer.map(e=>Object.assign({},e)),g=spitzen(heer2);
    Z.bajonett=Object.assign({ep:4,sonne:[240,10],heer:heer2,vorMax:14,staub:1.6,
      los(A){aufstellen(A,heer2,.3);D.forEach(i=>{const u=A.U[i];u.mun=0;});A0.forEach(i=>{A.U[i].mun=0;});paare(A,D,A0);paare(A,A0,D);},
      bis:front=>g(front)<6,
      kams:[{p:[18,1.2,-54.5],l:[0,1.55,-54],fov:30,auf:.05,beben:.02},
        {p:[4,.75,-57],l:[-6,1.8,-47],fov:32,f:9,auf:.05,beben:.02},
        {p:[-12,3.2,-22],l:[4,1,-58],fov:28,f:30,auf:.07}]},PULVER);}

  /* ---------- 10 Stille danach ---------- */
  {const heer=[...block(0,'oest',['missile','spear'],0,-48,6,3,13,12),...block(1,'franz',['missile'],0,-36,6,2,13,10),E(1,'franz','missile',-6,10,{minFig:12})];
    const wand=(A,d)=>A.WA.s*(d+A.WA.z0);
    Z.stille=Object.assign({ep:4,schaden:.55,sonne:[14,8],heer,vor:7,staub:0,heil:false,brechen:true,
      los(A){aufstellen(A,heer,3.5);A.faelle(idx(heer,e=>e.s===0),1);A.faelle(idx(heer,e=>e.s===1&&e.z<0),.93);A.einzel(heer.length-1,-8,wand(A,.4),PI,A.WA.h);
        const y=A.H(-8,wand(A,.4))+A.WA.h;A.PROPS.fahne(-7.3,y-.2,wand(A,.4),0x8e1c14,1.15,.06);
        for(const[x,z,g]of[[-34,52,5],[22,70,6],[48,44,4],[-60,95,6]]){A.rauch({x,y:6,z,gr:g,al:.34,rate:1.8,leben:16,art:0,steig:2.2,wx:1.6});const ud=A.STADT.userData;if(ud.zuend)ud.zuend(x,1,z,9);}
        for(let i=0;i<12;i++)A.rauch({x:(A.zufall()-.5)*90,y:.3,z:-20-A.zufall()*60,gr:1.6,al:.14,rate:.6,leben:10,steig:.6,art:1});},
      kams:[{p:[11,.85,-66],l:[-6,9,10],fov:33,f:22,auf:.05,schatten:[0,-35,70]},
        {p:[-30,6,-80],l:[0,11,30],fov:26,f:90,auf:.03,schatten:[0,-30,100]},
        (t,A)=>({abs:true,p:[-12.5,A.H(-8,wand(A,.4))+A.WA.h+.4,wand(A,-4.5)],l:[-6.6,A.H(-8,wand(A,.4))+A.WA.h+2.3,wand(A,.6)],fov:34,f:6.5,auf:.04,schatten:[-8,10,30]})]},ASCHE);}

  /* ---------- 11 Jetzt gehört sie dir: über die Schultern des Heeres ---------- */
  {const heer=[...block(1,'rom',['sword','spear','sword','spear'],0,-44,7,4,12.6,8.5),...block(0,'pun',['spear','sword'],0,-120,9,3,17,13),E(0,'pun','cav',-90,-108,{minFig:24}),E(0,'pun','cav',92,-112,{minFig:24})];
    Z.heer=Object.assign({ep:0,sonne:[172,7],heer,vor:2.5,staub:2,
      los(A){aufstellen(A,heer,.25);idx(heer,e=>e.s===0).forEach(i=>A.befehl(i,A.U[i].cx,A.U[i].cz+40,false));},
      kams:[{p:[2.6,3.5,-8],l:[-1,2.0,-75],fov:26,f:26,auf:.09,schatten:[0,-40,60]},
        {p:[1.5,2.15,-35.5],l:[-.5,1.9,-90],fov:30,f:8,auf:.06,schatten:[0,-40,45]},
        {p:[-20,16,14],l:[4,0,-80],fov:28,f:70,auf:.04,schatten:[0,-55,100]}]},MORGEN);}
  /* Hilfsansicht: Draufsicht je Zeit (nur zum Setzen der Kameras) */
  [0,2,3,4].forEach(ep=>{Z['karte'+ep]={ep,sonne:[200,60],heer:[E(1,'rom','spear',0,-40),E(0,'kelt','spear',0,-90)],vor:.1,los(A){aufstellen(A,this.heer);},kams:[{p:[0,330,-41],l:[0,0,-40],fov:42,schatten:[0,0,130]}],himmel:MORGEN.himmel,o:Object.assign({},GOLD.o,{nebel:[0,.6,9,0],schacht:0,bel:1.2,cLuft:[0,0,0]})};});
  return Z;
})();
