/* ====================================================================================================
   Feldwerk (31.12., Moritz: „Feldlager zum Kämpfen … recyceln, um es auf dem freien Feld auch zu nutzen“)
   Wälle, Palisaden, Wagen, Zäune und Schanzen als Strecken im Gelände. Dieselben Stücke bauen das Feldlager (011c) und die Feldbefestigung (024b).
   hart = hält alle auf, Fußvolk reißt es nieder (Bresche); Tore lassen nur die eigene Seite durch. weich = Fußvolk kommt langsam hinüber, Reiter, Elefanten und Geschütze gar nicht.
   Wege: Raster von 2 m, Feld der Wegkosten je Ziel (Einheit und einzelner Mann). Fliehende klettern überall hinüber, damit niemand hängen bleibt.
   Brand: Zelte, Wagen und Holz fangen durch Feuerpfeile, Feuertöpfe, Geschütze oder Angreifer im Lager.
   Niemand geht durch ein heiles Werk: auch Fliehende nicht (flucht: eigenes Wegefeld zum Feldrand durch Tore und Breschen). Werke brechen in Stufen (s.stufe 0–3, dann tot).
   Für später (Ausfall, Nachtschlacht im Lager): GEL.lager={seite,typ?,ring?} zusammen mit GEL.nacht genügt; FWK.lage gibt das Rechteck, FWK.stand() Breschen und verbrannte Zelte.
   ==================================================================================================== */
const FWART={   // hp: Mann-Sekunden bis zur Bresche · deck: Geschosse abgefangen · parade: Hiebe über das Werk hinweg abgewehrt · brand: Entzündbarkeit
  wall:{hart:1,hoch:1,hp:220,deck:.6,parade:.35,brand:0},palisade:{hart:1,hoch:1,hp:170,deck:.55,parade:.3,brand:.35},wagen:{hart:1,hoch:1,hp:190,deck:.6,parade:.35,brand:.7},
  tor:{hart:1,hoch:1,tor:1,hp:90,deck:.45,parade:.2,brand:.6},zaun:{hart:1,hoch:1,hp:100,deck:.4,parade:.2,brand:.9},
  schanz:{tempo:.4,deck:.55,parade:.35,brand:0},korb:{tempo:.6,hp:140,deck:.55,parade:.25,brand:0},reiter:{tempo:.5,hp:60,deck:0,parade:.1,brand:.2},
  pfaehle:{tempo:.5,hp:70,deck:0,parade:.15,brand:.3},verhau:{tempo:.35,hp:100,deck:.3,parade:.2,brand:.9}};
let FWK=null;
const HEIM=.15,MUT=.35;
function feldwerkNeu(){
  const SEG=[],ITEMS=[],RAST=new Map(),NX=FELD_X+5,NZ=FELD_Z+5,NC=NX*NZ,ZS=new Int16Array(NC),FELDER=new Map(),HEAP=[],HK=[];
  let ver=1,nFeld=0,uhr=0,torU=0,ansage={},brennt=0,verbrannt=0,breschen=0;
  const W={seg:SEG,items:ITEMS,lager:null,seite:null,lage:null,stuecke:[],aktiv:false,offen:false,AT:new Float32Array(N).fill(-9),AF:new Float32Array(N),tY:new Float32Array(N),tuerme:[]};
  const FL=new Map(),haengt=new Float32Array(N);
  const rc=(x,z)=>((x+FELD_X+32)>>3)*512+((z+FELD_Z+32)>>3);
  /* ---- Strecken ---- */
  function seg(t,ax,az,bx,bz,seite,extra){const A=FWART[t],s=Object.assign({i:SEG.length,t,A,ax,az,bx,bz,seite,hp:A.hp||0,tot:false,stueck:null},extra);s.lg=Math.hypot(bx-ax,bz-az)||.1;s.ux=(bx-ax)/s.lg;s.uz=(bz-az)/s.lg;SEG.push(s);return s;}
  function ordnen(){   // nach dem Setzen oder Entfernen: beide Raster neu
    RAST.clear();ZS.fill(-1);ver++;W.aktiv=SEG.length>0;
    for(const s of SEG){s.i=SEG.indexOf(s);
      const x0=Math.min(s.ax,s.bx)-3,x1=Math.max(s.ax,s.bx)+3,z0=Math.min(s.az,s.bz)-3,z1=Math.max(s.az,s.bz)+3;
      for(let x=(x0+FELD_X+32)>>3;x<=(x1+FELD_X+32)>>3;x++)for(let z=(z0+FELD_Z+32)>>3;z<=(z1+FELD_Z+32)>>3;z++){const k=x*512+z;let L=RAST.get(k);if(!L)RAST.set(k,L=[]);L.push(s);}
      for(let j=Math.max(0,zj(z0));j<=Math.min(NZ-1,zj(z1));j++)for(let i=Math.max(0,zi(x0));i<=Math.min(NX-1,zi(x1));i++){
        if(dist(s,wx(i),wz(j))>1.35)continue;const c=j*NX+i,o=ZS[c]<0?null:SEG[ZS[c]];if(!o||o.A.tor||(!o.A.hart&&s.A.hart&&!s.A.tor))ZS[c]=s.i;}}
    FELDER.clear();FL.clear();}
  const zi=x=>((x+FELD_X+5)*.5)|0,zj=z=>((z+FELD_Z+5)*.5)|0,wx=i=>i*2-FELD_X-4,wz=j=>j*2-FELD_Z-4;
  function dist(s,x,z){const t=Math.max(0,Math.min(s.lg,(x-s.ax)*s.ux+(z-s.az)*s.uz));return Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t);}
  const sperrt=(s,kl,seite)=>!s.tot&&(s.A.hart?!(s.A.tor&&seite===s.seite):kl===1);
  function schnitt(s,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,ex=s.bx-s.ax,ez=s.bz-s.az,n=dx*ez-dz*ex;if(n>-1e-9&&n<1e-9)return false;
    const t=((s.ax-ax)*ez-(s.az-az)*ex)/n,u=((s.ax-ax)*dz-(s.az-az)*dx)/n;return t>=0&&t<=1&&u>=-.02&&u<=1.02;}
  function nahe(ax,az,bx,bz){return Math.abs(bx-ax)<12&&Math.abs(bz-az)<12?RAST.get(rc((ax+bx)/2,(az+bz)/2)):SEG;}
  function quer(ax,az,bx,bz,kl,seite){const L=nahe(ax,az,bx,bz);if(!L)return null;for(const s of L)if(sperrt(s,kl,seite)&&schnitt(s,ax,az,bx,bz))return s;return null;}
  W.quer=quer;W.dist=dist;
  W.trennt=(ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az;if(dx*dx+dz*dz<6.8)return false;const L=nahe(ax,az,bx,bz);if(!L)return false;for(const s of L)if(!s.tot&&s.A.hart&&schnitt(s,ax,az,bx,bz))return true;return false;};
  W.sichtSperre=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az)||1;for(const s of SEG)if(!s.tot&&s.A.hoch&&dist(s,ax,az)>6&&dist(s,bx,bz)>6&&schnitt(s,ax,az,bx,bz))return true;return false;};
  function hinter(x,z,fx,fz,was){   // bestes Werk dicht vor dem Mann in Richtung des Angreifers
    const L=RAST.get(rc(x,z));if(!L)return 0;const dx=fx-x,dz=fz-z,l=Math.hypot(dx,dz)||1,k=Math.min(1,4.5/l);let w=0;
    for(const s of L)if(!s.tot&&s.A[was]>w&&schnitt(s,x,z,x+dx*k,z+dz*k))w=s.A[was];return w;}
  W.deckung=(x,z,sx,sz)=>hinter(x,z,sx,sz,'deck');
  W.parade=(x,z,ax,az)=>hinter(x,z,ax,az,'parade');
  /* Heimvorteil (31.12., gemessen mit lager_balance): wer sein eigenes Lager hält, kennt Gassen und Deckung und wehrt mehr Hiebe ab. Redoute und Fleschen brauchen das nicht. */
  W.heim=(x,z,side)=>{const L=W.lage;return W.lager&&side===W.seite&&W.lager.typ!=='redoute'&&x>L.x0-3&&x<L.x1+3&&z>L.z0-3&&z<L.z1+3?HEIM:0;};
  /* … und hält stand: so viel vom Mutverlust entfällt im eigenen Lager (es gibt kein Zurück, die Kameraden stehen in den Gassen) */
  W.mut=u=>W.heim(u.cx,u.cz,u.side)?1-MUT:1;
  W.tempo=(x,z)=>{const L=RAST.get(rc(x,z));if(!L)return 1;let t=1;for(const s of L)if(!s.tot&&s.A.tempo<t&&dist(s,x,z)<1.5)t=s.A.tempo;return t;};
  /* Mann aus dem Werk schieben; ox,oz = Ort vor diesem Bild (bestimmt die Seite) -> FWK.x, FWK.z, Rückgabe: das Werk oder null */
  W.schieb=(x,z,ox,oz,r,kl,seite)=>{const L=RAST.get(rc(x,z));W.x=x;W.z=z;if(!L)return null;let hit=null;const m=.4+r;
    for(const s of L){if(!sperrt(s,kl,seite))continue;const t=(W.x-s.ax)*s.ux+(W.z-s.az)*s.uz;if(t<-m||t>s.lg+m)continue;
      const n=(W.x-s.ax)*-s.uz+(W.z-s.az)*s.ux,no=(ox-s.ax)*-s.uz+(oz-s.az)*s.ux,sg=no>=0?1:-1;
      if(n*sg>=m)continue;if(n*sg<-2.5&&Math.abs(no)>.01)continue;
      if(t<0||t>s.lg){const ex=s.ax+s.ux*(t<0?0:s.lg),ez=s.az+s.uz*(t<0?0:s.lg),d=Math.hypot(W.x-ex,W.z-ez);if(d<m&&d>1e-4){W.x=ex+(W.x-ex)/d*m;W.z=ez+(W.z-ez)/d*m;hit=s;}continue;}
      W.x+=-s.uz*(sg*m-n);W.z+=s.ux*(sg*m-n);hit=s;}
    return hit;};
  /* ---- Wege ---- */
  const kosten=(c,kl,seite)=>{const k=ZS[c];if(k<0)return 10;const s=SEG[k];if(s.tot)return 10;
    if(s.A.hart){if(s.A.tor&&seite===s.seite)return 10;if(seite===s.seite)return 900;return kl?1500:20+s.hp*1.1;}
    return kl?1500:10/s.A.tempo;};
  function hPush(v,c){let i=HEAP.length;HEAP.push(c);HK.push(v);while(i){const p=(i-1)>>1;if(HK[p]<=v)break;HEAP[i]=HEAP[p];HK[i]=HK[p];i=p;}HEAP[i]=c;HK[i]=v;}
  function hPop(){const c=HEAP[0],l=HEAP.pop(),v=HK.pop(),n=HEAP.length;if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&HK[k+1]<HK[k])k++;if(HK[k]>=v)break;HEAP[i]=HEAP[k];HK[i]=HK[k];i=k;}HEAP[i]=l;HK[i]=v;}return c;}
  const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[-1,1,1.41],[1,-1,1.41],[-1,-1,1.41]];
  function feld(x,z,kl,seite){   // Wegkosten zum Ziel; höchstens zwei neue Felder je Takt
    const i0=Math.max(1,Math.min(NX-2,zi(x))),j0=Math.max(1,Math.min(NZ-2,zj(z))),key=((j0*NX+i0)*4+kl*2+seite);
    for(const G_ of FELDER.values())if(G_.ver===ver&&G_.kl===kl&&G_.seite===seite&&Math.abs(G_.x-x)<4&&Math.abs(G_.z-z)<4&&!quer(G_.x,G_.z,x,z,1,-1))return G_;   // Nachbarziel auf derselben Seite: gleiches Feld
    let F=FELDER.get(key);if(F&&F.ver===ver)return F;if(nFeld>=2)return null;
    if(!F){if(FELDER.size>=12){const k0=FELDER.keys().next().value;F=FELDER.get(k0);FELDER.delete(k0);}else F={D:new Uint16Array(NC)};FELDER.set(key,F);}
    nFeld++;F.ver=ver;F.kl=kl;F.seite=seite;F.x=x;F.z=z;const D=F.D;D.fill(65535);HEAP.length=HK.length=0;const c0=j0*NX+i0;D[c0]=0;hPush(0,c0);
    while(HEAP.length){const v=HK[0],c=hPop();if(v>D[c])continue;if(v>9000)break;const i=c%NX,j=(c/NX)|0,kc=kosten(c,kl,seite);
      for(const[a,b,f]of NB){const i2=i+a,j2=j+b;if(i2<0||j2<0||i2>=NX||j2>=NZ)continue;const c2=c+b*NX+a;
        if(a&&b&&(ZS[c+a]>=0||ZS[c+b*NX]>=0))continue;const w=v+kc*f|0;if(w<D[c2]){D[c2]=w;hPush(w,c2);}}}
    return F;}
  function ab(F,c){const D=F.D,i=c%NX,j=(c/NX)|0;let best=c,bv=D[c];for(const[a,b]of NB){const i2=i+a,j2=j+b;if(i2<0||j2<0||i2>=NX||j2>=NZ)continue;if(a&&b&&(ZS[c+a]>=0||ZS[c+b*NX]>=0))continue;const c2=c+b*NX+a;if(D[c2]<bv){bv=D[c2];best=c2;}}return best;}
  const klasse=u=>u.def.reit||u.ele||u.art?1:0;
  W.klasse=klasse;
  /* Zwischenziel der Einheit (-> W.x, W.z) oder false, wenn der gerade Weg frei ist */
  W.weg=u=>{const kl=klasse(u),tx=u.destX,tz=u.destZ,d=Math.hypot(tx-u.cx,tz-u.cz);
    if(!quer(u.cx,u.cz,tx,tz,kl,u.side))return false;
    const F=feld(tx,tz,kl,u.side)||u.fwF;if(!F)return false;u.fwF=F;
    let c=Math.max(0,Math.min(NZ-1,zj(u.cz)))*NX+Math.max(0,Math.min(NX-1,zi(u.cx))),px=null,pz=0;
    for(let k=0;k<30;k++){const n=ab(F,c);if(n===c)break;c=n;const x=wx(c%NX),z=wz((c/NX)|0);
      if(quer(u.cx,u.cz,x,z,kl,u.side)){if(px==null||Math.hypot(px-u.cx,pz-u.cz)<1.5){px=x;pz=z;}break;}px=x;pz=z;}
    if(px==null||d<1)return false;W.x=px;W.z=pz;return true;};
  /* Anker nach seinem Schritt: nie durch ein heiles Werk. Wer davorsteht, reißt es nieder. */
  W.anker=(u,ox,oz)=>{const s=quer(ox,oz,u.cx,u.cz,klasse(u),u.side);if(!s)return;u.cx=ox;u.cz=oz;u.fwZ=schlachtZ;u.fwS=s;};
  /* Platz eines Mannes: nicht jenseits eines Werks vom Anker; steht er selbst jenseits, geht er den Weg zum Anker (ändert _tx,_tz) */
  W.platz=(u,i,kl)=>{let s=quer(u.cx,u.cz,_tx,_tz,kl,u.side);
    if(s){const sg=(u.cx-s.ax)*-s.uz+(u.cz-s.az)*s.ux>=0?1:-1,n=(_tx-s.ax)*-s.uz+(_tz-s.az)*s.ux,q=sg*1.1-n;_tx+=-s.uz*q;_tz+=s.ux*q;}
    if(!quer(sX[i],sZ[i],_tx,_tz,kl,u.side))return;
    const F=feld(u.cx,u.cz,kl,u.side)||u.fwM;if(!F)return;u.fwM=F;let c=Math.max(0,Math.min(NZ-1,zj(sZ[i])))*NX+Math.max(0,Math.min(NX-1,zi(sX[i])));
    for(let k=0;k<3;k++)c=ab(F,c);_tx=wx(c%NX);_tz=wz((c/NX)|0);u.fwZ=schlachtZ;};
  /* Flucht: nur durch Tor oder Bresche hinaus. Ein Feld je Seite und Klasse vom ganzen Feldrand her; Werke sind hier nie zu überrennen. */
  function fluchtFeld(kl,seite){
    const key=kl*2+seite;let F=FL.get(key);if(F&&F.ver===ver)return F;
    F={ver,D:F?F.D:new Uint16Array(NC)};FL.set(key,F);const D=F.D;D.fill(65535);HEAP.length=HK.length=0;
    const zu=c=>{const k=ZS[c];return k>=0&&sperrt(SEG[k],kl,seite);},rand=c=>{if(!zu(c)){D[c]=0;hPush(0,c);}};
    for(let i=1;i<NX-1;i++){rand(NX+i);rand((NZ-2)*NX+i);}for(let j=2;j<NZ-2;j++){rand(j*NX+1);rand(j*NX+NX-2);}
    while(HEAP.length){const v=HK[0],c=hPop();if(v>D[c])continue;const i=c%NX,j=(c/NX)|0;
      for(const[a,b,f]of NB){const i2=i+a,j2=j+b;if(i2<1||j2<1||i2>NX-2||j2>NZ-2)continue;const c2=c+b*NX+a;if(zu(c2)||a&&b&&(zu(c+a)||zu(c+b*NX)))continue;const w=v+10*f|0;if(w<D[c2]){D[c2]=w;hPush(w,c2);}}}
    return F;}
  /* Fliehender Mann i mit Wunschrichtung vx,vz: liegt ein Werk im Weg, folgt er dem Feld (-> W.x,W.z). false = freie Bahn. Wer keinen Ausweg hat, gibt nach 8 s auf (W.x=null). */
  W.flucht=(i,u,vx,vz,dt)=>{const x=sX[i],z=sZ[i],l=Math.hypot(vx,vz)||1,kl=klasse(u);
    let nah=false;for(const s of SEG)if(sperrt(s,kl,u.side)&&dist(s,x,z)<22){nah=true;break;}
    if(!nah||!quer(x,z,x+vx/l*18,z+vz/l*18,kl,u.side)){haengt[i]=0;return false;}
    const F=fluchtFeld(kl,u.side);let c=Math.max(1,Math.min(NZ-2,zj(z)))*NX+Math.max(1,Math.min(NX-2,zi(x)));
    if(F.D[c]===65535){let b=-1;for(const[a,b_]of NB){const c2=c+b_*NX+a;if(c2>=0&&c2<NC&&F.D[c2]!==65535&&!quer(x,z,wx(c2%NX),wz((c2/NX)|0),kl,u.side)){b=c2;break;}}
      if(b<0){W.x=(haengt[i]+=dt)>8?null:0;W.z=0;return true;}c=b;}
    for(let k=0;k<3;k++){const n=ab(F,c);if(n===c||quer(x,z,wx(n%NX),wz((n/NX)|0),kl,u.side)&&k)break;c=n;}
    haengt[i]=0;const dx=wx(c%NX)-x,dz=wz((c/NX)|0)-z,d=Math.hypot(dx,dz)||1;W.x=dx/d*l;W.z=dz/d*l;return true;};
  /* ---- Schaden und Brand ---- */
  const stufeVon=s=>{const q=s.hp/s.A.hp;return q<.3?3:q<.55?2:q<.82?1:0;};
  function werkStufe(s){s.hit=schlachtZ;const n=stufeVon(s);if(n!==s.stufe){s.stufe=n;W.bild.stufe(s);const x=(s.ax+s.bx)/2,z=(s.az+s.bz)/2;staub(x,z,4,1.2,.4);ereignis('schild_dumpf',x,z);}}
  function bruch(s,feuer){if(s.tot)return;s.tot=true;s.stufe=4;s.hp=0;ver++;breschen++;W.offen=true;W.bild.bruch(s,feuer);
    const x=(s.ax+s.bx)/2,z=(s.az+s.bz)/2;staub(x,z,8,1.6,.5);erde(x,H(x,z)+.5,z,8,.8);ereignis('aufprall',x,z);
    if(W.lager&&!ansage[s.A.tor?'tor':'br']){ansage[s.A.tor?'tor':'br']=1;hinweis(s.seite===0?(s.A.tor?'Ein Lagertor ist aufgebrochen!':'Eine Bresche im Lager!'):(s.A.tor?'Das Tor des Lagers ist offen!':'Eine Bresche im feindlichen Lager!'));}}
  W.schaden=(x,z,n)=>{for(const s of SEG)if(!s.tot&&s.hp>0&&dist(s,x,z)<2.4){s.hp-=n;if(s.hp<=0)bruch(s);else werkStufe(s);}turmSchaden(W,x,z,n);};
  function zuenden(o){if(o.st||(o.seg&&o.seg.tot))return false;o.st=1;o.t=0;o.d=24+Math.random()*14;brennt++;W.bild.brand(o);
    if(!ansage.feuer){ansage.feuer=1;ereignis('kriegsgeschrei',o.x,o.z);hinweis(W.lager?(o.seite===0?'Unser Lager brennt!':'Das feindliche Lager brennt!'):'Die Befestigung brennt!');}return true;}
  W.hitze=(x,z,p)=>{const n=NASS||WET==='schnee'?.25:1;for(const o of ITEMS)if(!o.st&&Math.hypot(o.x-x,o.z-z)<o.r+1.3&&Math.random()<p*o.brand*n)zuenden(o);};
  W.item=(x,z,r,brand,seite,extra)=>{const o=Object.assign({x,z,r,brand,seite,st:0,t:0,fackel:0},extra);ITEMS.push(o);return o;};
  W.zuenden=zuenden;
  function sekunde(){
    const NAH=new Map();
    for(let i=0;i<NA;i++){if(sSt[i]>S_KAMPF)continue;const u=U[sUnit[i]];if(u.state==='flieht'||u.state==='wartet')continue;
      const L=RAST.get(rc(sX[i],sZ[i]));if(!L)continue;
      const will=u.engaged||schlachtZ-u.fwZ<3;if(!will)continue;
      for(const s of L){if(s.tot||!(s.hp>0)||s.seite===u.side||dist(s,sX[i],sZ[i])>2.1)continue;NAH.set(s,(NAH.get(s)||0)+(u.ele?4:klasse(u)?.3:1));
        {const t=Math.max(0,Math.min(s.lg,(sX[i]-s.ax)*s.ux+(sZ[i]-s.az)*s.uz));W.AT[i]=schlachtZ;W.AF[i]=Math.atan2(s.ax+s.ux*t-sX[i],s.az+s.uz*t-sZ[i]);}break;}}
    turmSekunde(W);
    for(const[s,n]of NAH){s.hp-=Math.min(14,n);if(Math.random()<.5){const q=Math.random(),x=s.ax+s.ux*s.lg*q,z=s.az+s.uz*s.lg*q;staub(x,z,2,.8,.35);if(Math.random()<.4)ereignis('schild_dumpf',x,z);}
      if(!ansage.axt&&W.lager&&n>3){ansage.axt=1;hinweis(s.seite===0?'Der Feind reißt am Lagerzaun!':'Eure Männer reißen die Befestigung ein.');}
      if(s.hp<=0)bruch(s);else werkStufe(s);}
    // Brand
    const nass=NASS||WET==='schnee'?.3:1;
    for(const o of ITEMS){
      if(o.st===1){o.t++;if(o.seg&&!o.seg.tot){o.seg.hp-=o.seg.hp>0?7:0;}
        if(o.t>3&&o.t<o.d-6&&!o.turm)for(const p of ITEMS)   /* ein brennender Turm steckt nichts an: er steht frei, sonst fällt das Lager mit ihm (31.12.) */
        if(!p.st&&Math.hypot(p.x-o.x,p.z-o.z)<o.r+p.r+4){const w=((p.x-o.x)*WIND.x+(p.z-o.z)*WIND.y)>0?1.8:.6;if(Math.random()<.022*w*p.brand*nass)zuenden(p);}
        if(o.t>=o.d){o.st=2;brennt--;if(o.zelt)verbrannt++;if(o.seg)bruch(o.seg,true);W.bild.asche(o);}}
      else if(!o.st&&(o.zelt||o.geraet||o.turm)){let n=0;for(let i=0;i<NA&&n<8;i++)if(sSt[i]<=S_KAMPF&&sSide[i]!==o.seite&&Math.abs(sX[i]-o.x)<o.r+2.2&&Math.abs(sZ[i]-o.z)<o.r+2.2&&U[sUnit[i]].state!=='flieht')n++;   // Angreifer im Lager legen Feuer
        if(n){o.fackel+=n;if(o.fackel>(o.geraet||o.turm?150:30)/nass)zuenden(o);}}}
    if(brennt){for(let i=0;i<NA;i++){if(sSt[i]>S_FLIEH)continue;const x=sX[i],z=sZ[i];for(const o of ITEMS)if(o.st===1&&o.t>2&&!o.turm&&Math.abs(x-o.x)<o.r+1&&Math.abs(z-o.z)<o.r+1){const u=U[sUnit[i]];u.morale-=.06;if(Math.random()<.25){sHP[i]-=.25;if(sHP[i]<=0)sterbeDir(i,WIND.x,WIND.y,u,1);}break;}}}
    const stufe=verbrannt>=10?2:verbrannt>=4?1:0;
    if(W.lager&&stufe>(ansage.mut||0)){ansage.mut=stufe;for(const u of U)if(u.side===W.seite&&!gone(u))u.morale-=5;hinweis(W.seite===0?'Unsere Zelte brennen nieder, der Mut sinkt.':'Die Zelte des Feindes brennen nieder, sein Mut sinkt.');}
  }
  W.takt=dt=>{nFeld=0;if(!W.aktiv&&!ITEMS.length)return;turmPruef(W,dt);if((uhr+=dt)>=1){uhr-=1;sekunde();}};
  W.stand=()=>({seite:W.seite,typ:W.lager&&W.lager.typ,breschen,zelte:verbrannt,stuecke:W.stuecke.length});
  W.neuAnfang=()=>{W.AT.fill(-9);haengt.fill(0);turmNeuAnfang(W);ansage={};brennt=verbrannt=breschen=0;uhr=0;W.offen=false;for(const s of SEG){s.tot=false;s.stufe=0;s.hit=-9;s.hp=s.A.hp||0;}for(const o of ITEMS){o.st=0;o.t=0;o.fackel=0;}for(const u of U){u.fwF=u.fwM=null;u.fwZ=-9;}ver++;W.bild&&W.bild.neu();};
  /* ---- Feldbefestigung setzen (024b) ---- */
  W.stueckNeu=(art,x,z,seite,strecken)=>{const P={art,x,z,seite,segs:[]},f=seite===0?1:-1;
    for(const[t,a,b,c,d]of strecken){const s=seg(t,x+a*f,z+b*f,x+c*f,z+d*f,seite);s.stueck=P;P.segs.push(s);if(s.A.brand>=.3)P.item=W.item(x+(a+c)/2*f,z+(b+d)/2*f,Math.min(3.5,s.lg/2),s.A.brand,seite,{seg:s});}
    W.stuecke.push(P);ordnen();W.bild.neu();return P;};
  W.stueckWeg=P=>{for(const s of P.segs){SEG.splice(SEG.indexOf(s),1);for(let k=ITEMS.length;k--;)if(ITEMS[k].seg===s)ITEMS.splice(k,1);}W.stuecke.splice(W.stuecke.indexOf(P),1);ordnen();W.bild.neu();};
  W.bauSeg=seg;W.ordnen=ordnen;W.dist=dist;W.nass=(x,z)=>!!(FLU&&Math.abs(z-flussZ(x))<FLHW+3)||!!(LP&&LP.ks&&kuestS(x,z)>-8);
  /* ---- Computer-Führung: true = Einheit ist damit beschäftigt ---- */
  W.ki=u=>{
    if(!KIS[u.side]||gone(u)||u.state==='flieht'||u.engaged||(u.gen&&u.genAlive))return false;
    turmKI(W,u);
    const L=W.lage;
    if(W.geraet){const r=ausfallKI(W,u);if(r!=null)return r;}
    if(!W.lager){   // freies Feld: Wer an seiner Befestigung steht, läuft dem Feind nicht gleich entgegen
      if(u.side!==W.seite||!W.stuecke.length||u.def.reit||u.fern||schlachtZ>150*ZK)return false;
      if(!W.stuecke.some(p=>Math.hypot(p.x-u.cx,p.z-u.cz)<22))return false;const T=naechster(u,false);if(!T||Math.hypot(T.cx-u.cx,T.cz-u.cz)<55)return false;halt(u);return true;}
    const drin=v=>v.cx>L.x0&&v.cx<L.x1&&v.cz>L.z0&&v.cz<L.z1,abst=v=>Math.hypot(Math.max(L.x0-v.cx,0,v.cx-L.x1),Math.max(L.z0-v.cz,0,v.cz-L.z1));
    if(u.side!==W.seite){   // Angreifer: Reiter warten, bis ein Tor oder eine Bresche offen ist, statt am Wall zu stehen
      if(!u.def.reit||u.ele||W.offen||!W.zu)return false;
      let T=null,bd=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.vers||abst(v)<3)continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;T=v;}}
      if(T){auftrag(u,T.i,true);return true;}
      if(u.fern&&u.mun>0)return false;halt(u);return true;}
    if(u.fern&&u.mun>0&&!u.art){const T=naechster(u,false);if(T&&Math.hypot(T.cx-u.cx,T.cz-u.cz)<12)return false;if(u.atkT>=0||u.hasDest&&!u.fwPost)halt(u);return true;}   // Schützen bleiben hinter dem Werk, fernZiel schießt von selbst
    if(u.art)return false;
    const R=u.def.reit?30:11;let T=null,bd=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.vers||abst(v)>R)continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;T=v;}}
    if(T&&(drin(T)||bd<(u.def.reit?70:32)||schlachtZ>120*ZK)){u.fwPost2=true;auftrag(u,T.i,bd<30);return true;}
    if(u.post&&u.fwPost2&&Math.hypot(u.post[0]-u.cx,u.post[1]-u.cz)>8){u.destX=u.post[0];u.destZ=u.post[1];u.atkT=-1;u.hasDest=true;u.run=false;u.fwPost2=false;return true;}
    if(u.atkT>=0)halt(u);return true;};
  return W;
}
