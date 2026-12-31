/* ====================================================================================================
   Ausfall der Besatzung im Feldlager (31.12., freigegeben 30.12.): Das Belagerungsgerät steht vor dem Wall (GEL.lager.geraet),
   die Ausfalltruppe kommt nachts aus kurzer Entfernung und will es anzünden, die Belagerer halten es. Brennen geschieht wie bei den Zelten (011b).
   Modelle aus den Bausteinen der Sturmmodelle (TRM, 029b), erst beim Aufstellen gebaut: je Stück ein kleines Netz, keine Bilder.
   ==================================================================================================== */
const AUSG={tow:'Der Belagerungsturm',ram:'Der Rammbock',bat:'Die Batterie',lad:'Die Sturmleitern',fuell:'Das Reisig',vorrat:'Der Versorgungszug'};
function ausfallLager(W,L,P,seite){   // Plätze vor der Front, das Tor in der Mitte bleibt frei
  if(!L.geraet)return;const X=[-18,18,-36,36,-8,8];W.geraet=true;
  L.geraet.slice(0,6).forEach((k,i)=>{const[x,z]=P(X[i],i>3?-17:-11);W.item(x,z,3,.75,seite,{geraet:k,inst:[]});});
  const weg0=W.bild.weg,brand0=W.bild.brand,neu0=W.bild.neu;
  W.bild.weg=()=>{for(const o of W.items)if(o.netz){scene.remove(o.netz);o.netz.geometry.dispose();o.netz.material.dispose();o.netz=null;}weg0();};
  W.bild.neu=()=>{for(const o of W.items)if(o.netz)o.netz.material.color.setScalar(1);neu0();};
  W.bild.brand=o=>{brand0(o);if(o.netz){o.netz.material.color.setScalar(.34);if(phase==='schlacht'){ereignis('kriegsgeschrei',o.x,o.z);hinweis((AUSG[o.geraet]||'Das Gerät')+' brennt!');}}};
}
function ausfallModell(k){const B=TRM.neu(),K=(x,y,z,b,h,t,c,rx,ry,rz)=>TRM.kasten(B,x,y,z,b,h,t,c,rx,ry,rz),T=(a,b,r,c)=>TRM.stab(B,a,b,r,c),H1=0x6b4f34,H2=0x57422d,H3=0xb89a6c,HAUT=0x7a5236,EISEN=0x3a3632;
  const rad=(x,y,z,r)=>{for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;T([x,y+Math.sin(a)*r,z+Math.cos(a)*r],[x,y+Math.sin(b)*r,z+Math.cos(b)*r],.09,H2);if(!(i&1))T([x,y,z],[x,y+Math.sin(a)*r,z+Math.cos(a)*r],.05,H1);}};
  if(k==='tow'){for(const a of[-1.3,1.3])for(const c of[-1.3,1.3])T([a,.4,c],[a*.85,6.4,c*.85],.14,H2);for(const y of[1.4,3.1,4.8,6.3])K(0,y,0,2.7,.14,2.7,H1);
    for(let y=1.6;y<6.4;y+=.42){K(0,y,1.34-y*.03,2.6,.38,.08,y%.84<.42?HAUT:H1);for(const a of[-1,1])K(a*(1.34-y*.03),y,0,.08,.38,2.5,H1);}for(const a of[-1.5,1.5])for(const c of[-.9,.9])rad(a,.55,c,.55);}
  else if(k==='ram'){for(const a of[-.95,.95]){K(a,.45,0,.16,.16,4.2,H2);for(const c of[-1.8,0,1.8])T([a,.45,c],[a,1.9,c],.08,H1);for(const c of[-1.4,1.4])rad(a*1.25,.45,c,.45);}
    for(const s of[-1,1])for(let c=-1.9;c<2;c+=.55)K(s*.55,2.2,c,1.35,.08,.5,c%1.1?HAUT:0x66432c,0,0,-s*.62);T([0,1.1,-1.6],[0,1.1,2.8],.22,H1);T([0,1.1,2.8],[0,1.1,3.3],.26,EISEN);}
  else if(k==='lad'){for(let j=0;j<3;j++){const x=(j-1)*1.1;for(const s of[-.32,.32])T([x+s,0,-1.6],[x+s,2.3,1.4],.07,H1);for(let i=1;i<9;i++){const t=i/9;T([x-.32,2.3*t,-1.6+3*t],[x+.32,2.3*t,-1.6+3*t],.045,H3);}}T([-1.9,2.2,1.35],[1.9,2.2,1.35],.1,H2);for(const s of[-1.9,1.9])T([s,0,1.35],[s,2.3,1.35],.1,H2);}
  else if(k==='bat'){for(const x of[-1.4,1.4]){K(x,.65,0,.9,.35,1.8,H1);for(const s of[-.6,.6])rad(x+s,.55,-.4,.55);T([x,.95,-.8],[x,1.15,1.5],.22,EISEN);}for(let x=-2.8;x<3;x+=.8)T([x,0,2.1],[x,1.2,2.1],.38,0x8c7048);}
  else if(k==='fuell'){for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)TRM.faschine(B,(i-(3-r)/2)*.62,.3+r*.5,(r%2)*.15,0,0,1,2,.3);}
  else{for(const x of[-1.4,1.4]){K(x,.85,0,1.4,.2,2.4,H1);for(const s of[-.75,.75])for(const c of[-.8,.8])rad(x+s,.55,c,.5);for(let i=0;i<4;i++)K(x+(i%2-.5)*.6,1.25,(i>>1)*.9-.45,.55,.6,.7,i%2?0xa68f62:0x8d7a56);}}
  return TRM.netz(B);}
function ausfallStellen(){   // beim Aufstellen: Modelle setzen, die Ausfalltruppe steht schon dicht vor dem Lager
  if(!FWK||!FWK.geraet)return;const{P,s}=FWK.lager;
  for(const o of FWK.items)if(o.geraet&&!o.netz){const m=ausfallModell(o.geraet);m.material=m.material.clone();m.position.set(o.x,H(o.x,o.z),o.z);m.rotation.y=s>0?Math.PI:0;m.scale.setScalar(1.15);scene.add(m);o.netz=m;hindAdd(o.x,o.z,1.6);}
  const A=U.filter(u=>u.side!==FWK.seite&&u.state!=='wartet');if(!A.length)return;
  const vorn=Math.max(...A.map(u=>u.cz*s)),ziel=P(0,-52)[1]*s,dz=(ziel-vorn)*s;
  for(const u of A){u.cz+=dz;u.cx=Math.max(-90,Math.min(90,u.cx*.8));u.post=null;setzSofort(u);}
}
/* Führung des Computers: die Ausfalltruppe geht aufs Gerät, die Wache verteidigt es. null = die allgemeine Lagerführung entscheidet */
function ausfallKI(W,u){
  const G=W.items.filter(o=>o.geraet&&!o.st);
  if(u.side!==W.seite){
    if(u.def.reit||u.ele||u.art||u.fern)return null;let nah=1e9;for(const v of U)if(v.side!==u.side&&!gone(v)&&v.state!=='flieht'&&v.state!=='wartet')nah=Math.min(nah,Math.hypot(v.cx-u.cx,v.cz-u.cz));
    let T=null,bd=1e9;for(const o of G){const d=Math.hypot(o.x-u.cx,o.z-u.cz)+(u.i%G.length===G.indexOf(o)?0:14);if(d<bd){bd=d;T=o;}}if(!T||nah<9)return null;
    if(Math.hypot(T.x-u.cx,T.z-u.cz)<2.5){halt(u);return true;}
    u.destX=T.x;u.destZ=T.z;u.atkT=-1;u.hasDest=true;u.run=true;return true;}
  if(u.fern&&u.mun>0||u.art)return null;
  let T=null,bd=1e9;for(const v of U){if(v.side===u.side||gone(v)||v.state==='flieht'||v.vers||v.state==='wartet')continue;if(!G.some(o=>Math.hypot(o.x-v.cx,o.z-v.cz)<18))continue;const d=Math.hypot(v.cx-u.cx,v.cz-u.cz);if(d<bd){bd=d;T=v;}}
  if(!T)return null;u.fwPost2=true;auftrag(u,T.i,true);return true;}
function ausfallText(){return GEL.nacht.von===0?'Nacht: Steckt ihr Gerät in Brand. Wer nah genug steht, legt Feuer.':GEL.nacht.wach?'Ausfall! Eure Wachen haben es bemerkt. Haltet das Gerät.':'Ausfall! Haltet das Gerät, die anderen wachen erst auf.';}
