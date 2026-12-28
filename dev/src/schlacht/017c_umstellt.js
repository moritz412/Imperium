/* ====================================================================================================
   Umstellt (28.12., Befund vom iPad in Gaugamela: fünf Einheiten als Knäuel um 7 Schützen, Reiter schauen weg)
   Ist eine Fußtruppe eingekesselt oder sind nur noch wenige von ihr übrig und mehrere Gegner da, bildet sie einen Ring: außen kämpft, wer Platz hat, innen wartet die Reserve und füllt Lücken.
   Wer sie angreift, bekommt einen Sektor ringsum, dahinter weitere Bögen; Überzählige halten Abstand. Reiter ohne freies Ziel bleiben außerhalb und sehen zum Feind.
   Nur Plätze im Feld. Kampfwerte, Trefferzeiten und die Regeln des Kessels (015) bleiben. Aus im Sturm (WA) und am Fluss (FLU).
   sPl: 0 = Platz der Formation, 1 = vorderster Bogen, 2, 3 … dahinter · qX, qZ = Platz gegen die Mitte der umstellten Einheit u.qU
   ==================================================================================================== */
const sPl=new Uint8Array(N),qX=new Float32Array(N),qZ=new Float32Array(N),qP=new Float32Array(N);
const RING_AN=GFAN&&!WA&&!FLU,RING_M=.78,BOGEN_M=.86,RING_N=48,_rgS=new Float32Array(RING_N+1);
const ringRad=(F,a)=>{const c=Math.abs(Math.sin(a-F.qF)/F.qa),s=Math.abs(Math.cos(a-F.qF)/F.qb);return Math.pow(Math.pow(c,2.7)+Math.pow(s,2.7),-1/2.7);};   // gerundetes Viereck; a = Richtung in der Welt
const ringLos=u=>{if(u.qU>=0){for(let s=0;s<PRO;s++)sPl[u.i*PRO+s]=0;u.qU=-1;u.qN=0;}};
const teilRund=x=>x-Math.floor(x);
function belagerer(F,L){   // Fußtruppen, die F angreifen und nah dran sind
  L.length=0;for(const v of U){if(v.side===F.side||gone(v)||v.state==='flieht'||!v.linie||v.kessel||v.wehr||v.abzug||v.sn<=0||v.hasDest&&v.atkT<0||v.fern&&v.mun>0&&!v.engaged)continue;
    if(v.atkT>=0&&v.atkT!==F.i||!(v.engaged&&(v.foeU<0?v.nahE:v.foeU)===F.i||v.atkT===F.i))continue;if(Math.hypot(v.mx-F.mx,v.mz-F.mz)<19+v.rz)L.push(v);}
  return L;}
let umT_=0;const _bl=[],_rm=[],_in=[];
function umstelltTick(dt){
  if(!RING_AN||(umT_-=dt)>0)return;umT_=.4;
  for(const u of U){u.qR=-1;u.qNeu=false;}
  for(const F of U){if(!F.linie||gone(F)||F.state==='flieht'||F.sn<=0||!F.engaged||F.abzug)continue;
    const war=F.qU===F.i;if(!F.kessel&&F.strength>(war?24:20))continue;
    belagerer(F,_bl);if(!F.kessel&&!(_bl.length>1&&(F.strength<=REST_MANN||kesselZu(F)))&&!(war&&_bl.length>1))continue;
    ringStellen(F);F.qNeu=true;if(_bl.length>1||F.kessel&&_bl.length)bogenStellen(F,_bl);
    for(const v of U)if(v.reit&&!v.ele&&!v.wagen&&v.side!==F.side&&!gone(v)&&v.state!=='flieht'&&!(v.hasDest&&v.atkT!==F.i)&&(v.atkT===F.i||v.foeU===F.i)&&Math.hypot(v.mx-F.mx,v.mz-F.mz)<26)v.qR=F.i;}
  for(const u of U)if(!u.qNeu)ringLos(u);
}
function ringStellen(F){
  _rm.length=_in.length=0;const neu=F.qU!==F.i;
  if(neu){ringLos(F);F.qU=F.i;F.qF=F.f;F.qAs=Math.max(1,Math.min(1.5,(F.br*F.abx)/Math.max(1,F.tief*F.abz)));F.cx=F.mx;F.cz=F.mz;F.qN0=Math.ceil(F.strength*.74);F.qN=0;}
  const n=F.strength;if(n===F.qN)return;F.qN=n;
  const nr=Math.max(1,Math.min(n,F.qN0,n<8?n:Math.ceil(n*.86))),P=Math.max(3.4,nr*RING_M)*.93,as=F.qAs;F.qb=P/(TAU*Math.sqrt((as*as+1)/2));F.qa=F.qb*as;
  let L=0,px=0,pz=0;for(let k=0;k<=RING_N;k++){const a=F.qF+k/RING_N*TAU,r=ringRad(F,a),x=Math.sin(a)*r,z=Math.cos(a)*r;if(k)L+=Math.hypot(x-px,z-pz);_rgS[k]=L;px=x;pz=z;}for(let k=0;k<=RING_N;k++)_rgS[k]/=L;
  const M=[];for(let s=0;s<PRO;s++){const i=F.occ[s];if(i>=0&&sSt[i]<=S_KAMPF){M.push(i);if(neu||!sPl[i]){const a=Math.atan2(sX[i]-F.cx,sZ[i]-F.cz);qP[i]=teilRund((a-F.qF)/TAU);sPl[i]=2;if(neu)qX[i]=Math.hypot(sX[i]-F.cx,sZ[i]-F.cz)/ringRad(F,a);}}}
  if(neu){M.sort((a,b)=>qX[b]-qX[a]);M.forEach((i,k)=>sPl[i]=k<nr?1:2);}
  for(const i of M)(sPl[i]===1?_rm:_in).push(i);
  while(_rm.length<nr&&_in.length){   // Lücke im Ring: der Nächste von innen tritt hinein
    _rm.sort((a,b)=>qP[a]-qP[b]);let g=0,gp=0;const m=_rm.length;for(let k=0;k<m;k++){const d=m>1?teilRund(qP[_rm[(k+1)%m]]-qP[_rm[k]])||1:1;if(d>g){g=d;gp=teilRund(qP[_rm[k]]+d/2);}}
    let b=0,bd=9;_in.forEach((i,k)=>{const d=Math.abs(teilRund(qP[i]-gp+.5)-.5);if(d<bd){bd=d;b=k;}});const i=_in.splice(b,1)[0];sPl[i]=1;qP[i]=gp;_rm.push(i);}
  while(_rm.length>nr){const i=_rm.pop();sPl[i]=2;_in.push(i);}
  for(const[G,f]of[[_rm,1],[_in,_in.length<2?0:.5]]){const m=G.length;if(!m)continue;G.sort((a,b)=>qP[a]-qP[b]);let s=0,c=0;G.forEach((i,k)=>{const d=(qP[i]-k/m)*TAU;s+=Math.sin(d);c+=Math.cos(d);});const v=Math.atan2(s,c)/TAU;   // gleichmäßig verteilen, so wenig wie möglich rücken
    G.forEach((i,k)=>{const p=qP[i]=teilRund(k/m+v);let q=0;while(q<RING_N-1&&_rgS[q+1]<p)q++;const a=F.qF+(q+(p-_rgS[q])/Math.max(1e-5,_rgS[q+1]-_rgS[q]))/RING_N*TAU,r=ringRad(F,a)*f;qX[i]=Math.sin(a)*r+sJX[i]*.25;qZ[i]=Math.cos(a)*r+sJZ[i]*.25;});}
}
function bogenStellen(F,L){
  const rm=(F.qa+F.qb)/2;let su=0;
  for(const v of L){const R0=rm+v.def.reach+(v.def.sar?.6:.1);if(v.qU!==F.i){ringLos(v);v.qU=F.i;v.qA=Math.atan2(v.mx-F.cx,v.mz-F.cz);v.qN=-1;}v.qNeu=true;v.qR0=R0;v.qH=Math.min(1.45,Math.min(v.br,v.strength)*BOGEN_M/2/R0);su+=v.qH*2;}
  if(su>TAU*.97)for(const v of L)v.qH*=TAU*.97/su;
  L.sort((a,b)=>wrap(a.qA)-wrap(b.qA));const n=L.length;
  if(n>1)for(let t=0;t<10;t++)for(let k=0;k<n;k++){const a=L[k],b=L[(k+1)%n];let d=(b.qA-a.qA)%TAU;if(d<0)d+=TAU;const u=a.qH+b.qH-d;if(u>0&&d<PI){a.qA-=u*.5;b.qA+=u*.5;}}
  for(const v of L){let k=0,r=0;const w=v.qH*2,M=[];for(let s=0;s<PRO;s++){const i=v.occ[s];if(i>=0&&sSt[i]<=S_KAMPF)M.push(i);}
    while(k<M.length){const Rr=v.qR0+r*BOGEN_M+(r>2?1.7:0),c=Math.max(2,Math.floor(w*Rr/BOGEN_M)),G=M.slice(k,k+c),m=G.length;G.sort((a,b)=>sSlot[a]%v.br-sSlot[b]%v.br);
      G.forEach((i,q)=>{const a=v.qA-(q-(m-1)/2)*Math.min(w/m,BOGEN_M*1.12/Rr),R=ringRad(F,a)-rm+Rr;sPl[i]=Math.min(200,r+1);qX[i]=Math.sin(a)*R+sJX[i]*.3;qZ[i]=Math.cos(a)*R+sJZ[i]*.3;});k+=m;r++;}
    v.qAus=v.qR0+r*BOGEN_M+2;}
}
function umPlatzRing(u,i){   // Platz des Mannes -> _tx,_tz; wer auf die andere Seite muss, geht außen herum
  const F=U[u.qU];let x=qX[i],z=qZ[i];
  if(F!==u){const px=sX[i]-F.cx,pz=sZ[i]-F.cz,a=Math.atan2(px,pz),d=wrap(Math.atan2(x,z)-a);if(Math.abs(d)>.6){const R=Math.max(Math.hypot(x,z),Math.min(Math.hypot(px,pz),u.qAus||9)),b=a+(d>0?.5:-.5);x=Math.sin(b)*R;z=Math.cos(b)*R;}}
  _tx=F.cx+x;_tz=F.cz+z;}
const ringBlick=(u,i)=>u.qU===u.i?Math.atan2(sX[i]-u.cx,sZ[i]-u.cz):Math.atan2(U[u.qU].cx-sX[i],U[u.qU].cz-sZ[i]);
function ringAnker(u,dt){   // Anker der Einheit: der Ring steht, die Angreifer drehen sich mit ihrem Sektor
  const F=U[u.qU];if(F===u){const x=u.mx-u.cx,z=u.mz-u.cz,l=Math.hypot(x,z);if(l>1.6){const k=Math.min(1,dt*.6)*(l-1.6)/l;u.cx+=x*k;u.cz+=z*k;}return;}
  const R=(u.qR0+(u.qAus||u.qR0))/2,x=F.cx+Math.sin(u.qA)*R-u.cx,z=F.cz+Math.cos(u.qA)*R-u.cz,l=Math.hypot(x,z)+1e-6,s=Math.min(l,2*dt);u.cx+=x/l*s;u.cz+=z/l*s;
  const w=wrap(u.qA+PI-u.f);u.f+=Math.max(-dt,Math.min(dt,w));}
