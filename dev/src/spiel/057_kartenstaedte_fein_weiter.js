function cityTier(i,caps){const d=PROV_DEF[i];if(!S)return d.cap?3:2;const P=S.prov[i];if(caps&&caps.has(i))return 4;
  if(P.owner==='frei')return d.cap||(P.b&&P.b.walls>0)?3:(P.pop||0)>=1.05?2:1;
  const l=lvlOf(i);return Math.max(l>=5?4:l>=3?3:l>=2?2:1,P.b&&P.b.walls>0?3:1);}
// Weicher Kontaktschatten unter Städten: eine gemeinsame Textur, ein gemeinsames Material
const BLOBTEX=(()=>{try{return softTex([[32,32,4,32,[[0,0,0,0,0.55],[0.55,0,0,0,0.32],[1,0,0,0,0]]]]);}catch(e){return null;}})();
const BLOBMAT=new THREE.MeshBasicMaterial({map:BLOBTEX,color:'#2a2418',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const BLOBGEO=new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2);
// Wahrzeichen der Hauptstädte je Epoche (aus vorhandenen Grundkörpern, einmal je Epoche zusammengeführt)
const MONU={};function monumentGeo(e){if(MONU[e])return MONU[e];const P=[];
  if(e===0){P.push(part(PG.box,0,0.012,0,0.19,0.024,0.13,'#d9cfb8'),part(PG.box,0,0.05,0,0.12,0.06,0.08,'#efe7d6'));for(const[cx,cz]of[[-0.08,-0.05],[-0.027,-0.05],[0.027,-0.05],[0.08,-0.05],[-0.08,0.05],[-0.027,0.05],[0.027,0.05],[0.08,0.05]])P.push(part(PG.cyl,cx,0.055,cz,0.008,0.065,0.008,'#f4eee2'));P.push(part(PG.box,0,0.092,0,0.18,0.016,0.12,'#e8e0cc'),part(PG.roof,0,0.118,0,0.18,0.04,0.12,'#b0552f'));}
  else if(e===1)P.push(part(PG.cyl,0,0.1,0,0.045,0.2,0.045,'#b9ad94'),part(PG.cyl,0,0.205,0,0.052,0.016,0.052,'#a89c84'),part(PG.cone,0,0.25,0,0.055,0.08,0.055,'#6a5848'));
  else if(e<=3)P.push(part(PG.box,0,0.05,0,0.07,0.1,0.15,'#d8ccb0'),part(PG.roof,0,0.115,0,0.07,0.03,0.15,'#5b5650'),part(PG.cyl,0,0.13,0.06,0.03,0.26,0.03,'#d8ccb0'),part(PG.cone,0,0.31,0.06,0.035,0.12,0.035,'#5b5650'));
  else P.push(part(PG.box,0,0.05,0,0.16,0.1,0.12,'#e2d8c2'),part(PG.cyl,0,0.11,0,0.05,0.04,0.05,'#d8ceb6'),part(PG.sph,0,0.14,0,0.06,0.06,0.06,'#7a8a86'),part(PG.cyl,0,0.21,0,0.006,0.04,0.006,'#c9a86a'));
  return MONU[e]=mergeParts(P);}

// ---------- Gebäude rund um die Stadt (je Stadt eine zusammengeführte Geometrie, nur nah sichtbar) ----------
const WORK_COL={smith:'#5a4a40',smelter:'#4a3e38',brauerei:'#8a6a3a',toepferei:'#b07a4a',tischlerei:'#8a6448',goldschmied:'#c9a86a',weaver:'#a89a7a',scriptorium:'#d8ccb0',fishery:'#7a6a50',pelzposten:'#6a5038'};
// Steinbruch (v360): Hügel mit abgestuftem Anschnitt als kleines Höhenfeld
let BRUCHG=null;const pk2=(A,x)=>A[Math.floor(Math.abs(x)*997)%A.length];
function bruchTeil(X,Y,Z,ry,sc){if(!BRUCHG){const n=26,H=(u,v)=>{const r=Math.hypot(u,v*1.08)+(vnoise(u*2.3+5,v*2.3+2)-.5)*.34,hg=.062*Math.pow(Math.max(0,1-r*r),.8)*(.75+.5*vnoise(u*3+1,v*3+7)),d=Math.hypot(u*.95,v-.42)+(vnoise(u*5+2,v*5+3)-.5)*.10;if(d>.92||v>.95)return[hg-.004,0];const st=Math.max(0,d-.36)/.56,f=Math.floor(st*4)/4+Math.min(1,(st*4%1)*6)/4*0,t=.062*Math.min(1,f);return t<hg?[t+(vnoise(u*14,v*14)-.5)*.003,1]:[hg-.004,0];},F=[],C=[],V=(i,j)=>{const u=i/n*2-1,v=j/n*2-1,h=H(u,v);return[u*.082,h[0],v*.075,h[1]];},st=[[.52,.48,.41],[.45,.415,.35],[.58,.54,.46]],gr=[[.30,.30,.16],[.36,.345,.19],[.27,.28,.15]];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=V(i,j),b=V(i,j+1),c=V(i+1,j+1),d=V(i+1,j);for(const T of[[a,b,c],[a,c,d]]){if(Math.max(T[0][1],T[1][1],T[2][1])<=-.0035)continue;const fels=T[0][3]+T[1][3]+T[2][3]>0||Math.max(T[0][1],T[1][1],T[2][1])-Math.min(T[0][1],T[1][1],T[2][1])>.009,q=(fels?st:gr)[Math.floor(vnoise(i*1.7+T[1][0]*90,j*1.9)*2.99)];for(const p of T){F.push(p[0],p[1],p[2]);C.push(q[0],q[1],q[2]);}}}
    BRUCHG=new THREE.BufferGeometry();BRUCHG.setAttribute('position',new THREE.Float32BufferAttribute(F,3));BRUCHG.setAttribute('color',new THREE.Float32BufferAttribute(C,3));BRUCHG.computeVertexNormals();}
  const t=part(BRUCHG,X,Y,Z,sc,sc,sc,'#fff',ry);t.col=null;return t;}
function propParts(k,lvl,e,x,y,z,a){const P=[],sc=(1+0.18*(lvl-1))*(KIT_ON&&KIT[e]?0.34:1)*(['quarry','stud','sheep','lumber','mine'].includes(k)?1.65:1),ca=Math.cos(a),sa=Math.sin(a),p=(g,dx,dy,dz,sx,sy,sz,col,ry)=>P.push(part(g,x+(dx*ca+dz*sa)*sc,y+dy*sc,z+(dz*ca-dx*sa)*sc,sx*sc,sy*sc,sz*sc,col,(ry||0)+a));   // v360: Teile drehen sich mit dem Bau
  switch(k){
    case'market':[-1,0,1].forEach(i=>{p(PG.box,i*0.07,0.02,0,0.05,0.04,0.05,'#8a6a48');p(PG.box,i*0.07,0.05,0,0.066,0.012,0.066,['#8a5a44','#6e6a5c','#a8925a'][i+1]);});break;
    case'temple':if(e<=1){p(PG.box,0,0.01,0,0.16,0.02,0.11,'#d9cfb8');for(const cx of[-0.06,-0.02,0.02,0.06])for(const cz of[-0.04,0.04])p(PG.cyl,cx,0.045,cz,0.007,0.05,0.007,'#f4eee2');p(PG.box,0,0.075,0,0.16,0.012,0.11,'#e8e0cc');p(PG.roof,0,0.095,0,0.16,0.035,0.11,'#b0552f');}
      else{p(PG.box,0,0.035,0,0.07,0.07,0.13,'#d8ccb0');p(PG.roof,0,0.085,0,0.07,0.03,0.13,'#5b5650');p(PG.cyl,0,0.09,0.06,0.022,0.18,0.022,'#d8ccb0');p(PG.cone,0,0.2,0.06,0.028,0.06,0.028,'#5b5650');}break;
    case'barracks':if(e<=1){for(const[dx,dz]of[[-0.05,0],[0.05,0],[0,0.06]])p(PG.cone,dx,0.03,dz,0.035,0.06,0.035,'#cdbb92');p(PG.cyl,0.09,0.06,0,0.004,0.12,0.004,'#4a3826');}
      else{p(PG.box,0,0.025,0,0.17,0.05,0.07,'#9a8064');p(PG.roof,0,0.065,0,0.17,0.03,0.07,'#6a4a34');p(PG.cyl,0.1,0.07,0,0.004,0.14,0.004,'#4a3826');}break;
    case'library':p(PG.box,0,0.025,0,0.1,0.05,0.1,'#e2d8c2');p(PG.sph,0,0.055,0,0.04,0.04,0.04,'#7a8a86');break;
    case'lagerhaus':p(PG.box,0,0.03,0,0.14,0.06,0.09,'#8a6a48');p(PG.roof,0,0.075,0,0.14,0.035,0.09,'#5b4632');break;
    case'kontor':p(PG.box,0,0.035,0,0.1,0.07,0.08,'#c8b896');p(PG.roof,0,0.085,0,0.1,0.03,0.08,'#7a3a2a');break;
    // v309: Gruben, Steinbruch, Holzplatz aus vielen kleinen, gedeckten Teilen statt Kugel und weißer Würfel
    case'mine':for(const[dx,dz,q,h]of[[0,0,.075,.05],[-.06,.02,.055,.035],[.045,-.045,.06,.04],[-.02,-.06,.05,.045]])p(PG.roof,dx,h*.42,dz,q*1.5,h,q*1.3,['#5c5140','#6a5d49','#4f4637','#665a45'][Math.round(q*200)%4],dx*20);
      p(PG.box,.052,.018,.05,.022,.034,.012,'#17110b');for(const q of[-.013,.013])p(PG.box,.052+q,.02,.057,.005,.042,.006,'#6d5234');p(PG.box,.052,.042,.057,.038,.006,.008,'#7a5d3b');for(const[dx,dz]of[[.1,.075],[.12,.06],[.105,.055]])p(PG.roof,dx,.008,dz,.03,.018,.028,'#4a3f33',dx*30);p(PG.box,.07,.008,.085,.02,.012,.013,'#5a4327',.4);p(PG.box,-.09,.018,.07,.04,.03,.032,'#7a6546',.3);p(PG.roof,-.09,.043,.07,.046,.022,.038,'#5d4e36',.3);break;
    case'quarry':P.push(bruchTeil(x,y,z,a,sc));for(const[dx,dz,w]of[[.03,.052,.2],[.045,.045,.5],[.036,.064,1.3],[-.02,.066,.9],[-.034,.056,.3]])p(PG.box,dx,.0035,dz,.011,.007,.007,pk2(['#a3977e','#8f846d','#b0a48a'],dx),w);p(PG.box,.034,.0105,.05,.010,.007,.007,'#a89c82',.4);
      for(const q of[-1,1])p(PG.box,-.004+q*.006,.022,.03,.0016,.044,.0016,'#5a4327',.2);p(PG.box,.008,.043,.031,.034,.0018,.0018,'#5a4327',.2);p(PG.box,.023,.034,.028,.0006,.018,.0006,'#2b2118');p(PG.box,.023,.023,.028,.007,.005,.005,'#a3977e');
      p(PG.box,-.062,.007,.066,.024,.014,.016,'#84725a',.3);p(PG.roof,-.062,.019,.066,.029,.010,.021,'#6a4c38',.3);break;
    case'lumber':for(let q=0;q<3;q++)for(let w=0;w<4-q;w++)p(PG.box,(w-(3-q)/2)*.0135,.007+q*.0115,0,.011,.011,.085,['#7a5a3a','#6d4f32','#846543'][(w+q)%3],.3);for(const[dx,dz]of[[.07,.02],[.085,-.02],[.06,-.05],[-.06,.05],[-.075,.01]])p(PG.cyl,dx,.006,dz,.007,.012,.007,'#8a6d48');p(PG.box,-.05,.018,-.05,.045,.03,.034,'#6d5638',.5);p(PG.roof,-.05,.043,-.05,.05,.022,.04,'#4e4130',.5);break;
    case'sheep':case'stud':{const pf=k==='stud',W=pf?.074:.056,D2=pf?.054:.044,zc=['#6b573f','#7a6549','#5d4b36'];   // v360: Koppel mit Zaun, Stall und Tieren statt vier Balken
      for(const[ax,az,bx,bz]of[[-W,-D2,W,-D2],[W,-D2,W,D2],[W,D2,.018,D2],[-.004,D2,-W,D2],[-W,D2,-W,-D2]]){const l=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.round(l/.015)),w=-Math.atan2(bz-az,bx-ax);for(let q=0;q<=n;q++)p(PG.box,ax+(bx-ax)*q/n,.0045,az+(bz-az)*q/n,.0018,.011+(q%3)*.001,.0018,zc[q%3],q);for(const h of pf?[.0045,.0085]:[.003,.0055,.008])p(PG.box,(ax+bx)/2,h,(az+bz)/2,l,.0011,.0009,zc[1],w);}
      const st=pf?[-.044,-.032,.046,.018]:[-.034,-.026,.030,.015];p(PG.box,st[0],.007,st[1],st[2],.014,st[3],e>=3?'#8d7a63':'#7d6a50');p(PG.roof,st[0],.019,st[1],st[2]*1.12,.011,st[3]*1.35,e>=3?'#7b4d3a':'#87764e');for(let q=-1;q<=1;q++)p(PG.box,st[0]+q*st[2]*.3,.005,st[1]+st[3]*.5,.006,.009,.0008,'#2a2018');p(PG.box,W*.55,.002,D2*.55,.016,.004,.005,'#5b4630',.4);
      const m2=pf?7:13;for(let q=0;q<m2;q++){const hx=(((q*.618+.13)%1)*2-1)*W*.8,hz=(((q*.377+.31)%1)*1.35-.45)*D2*.8,w=q*2.3,c=Math.cos(w),s2=Math.sin(w),f=pf?['#5a3a24','#3b2a20','#7a5434','#8a7a68','#4a2f1e'][q%5]:['#cfc6b0','#c2b89f','#d8d0bd'][q%3],a=pf?1:.62;
        p(PG.box,hx,(pf?.0092:.0058),hz,.0125*a,.0048*(pf?1:1.15),.0042*(pf?1:1.1),f,w);for(const u of[-1,1])p(PG.box,hx+c*u*.0044*a,.0034*(pf?1:.62),hz-s2*u*.0044*a,.0012,.0070*a,.0030*a,pf?f:'#4a4136',w);
        if(pf){p(PG.box,hx+c*.0068,.0132,hz-s2*.0068,.0030,.0066,.0020,f,w);p(PG.box,hx+c*.0092,.0158,hz-s2*.0092,.0052,.0024,.0018,f,w);p(PG.box,hx-c*.0068,.0084,hz+s2*.0068,.0012,.0056,.0012,'#241a13',w);}else p(PG.box,hx+c*.0046,.0068,hz-s2*.0046,.0026,.0022,.0018,'#4a4136',w);}}break;
    case'vineyard':case'plantage':case'gewuerzgarten':for(let i=-2;i<=2;i++){for(let w=-3;w<=3;w++)p(PG.box,i*0.024+(w%2)*.002,0.008,w*.017,0.010,0.015+(w%2?.003:0),0.012,k==='vineyard'?['#4c5a2c','#5a6834'][w&1]:k==='plantage'?['#6f7d3a','#626f33'][w&1]:['#55663a','#4a5932'][w&1]);};break;
    case'mill':if(e<=1){p(PG.box,0,0.025,0,0.06,0.05,0.06,'#a08864');p(PG.roof,0,0.06,0,0.06,0.025,0.06,'#6a4a34');p(PG.cyl,0.04,0.03,0,0.03,0.008,0.03,'#5a4030');}
      else{p(PG.cyl,0,0.04,0,0.022,0.08,0.022,'#d8ccb0');p(PG.cone,0,0.09,0,0.026,0.03,0.026,'#6a4a34');p(PG.box,0,0.07,0.025,0.1,0.008,0.003,'#e8e0cc');p(PG.box,0,0.07,0.025,0.008,0.1,0.003,'#e8e0cc');}break;
    default:{const c=WORK_COL[k]||'#9a8064',rf=e<=1?'#8a4f38':'#6f4635',wd='#6b5338';p(PG.box,-.012,.013,-.008,.050,.026,.030,c);p(PG.roof,-.012,.034,-.008,.057,.016,.038,rf);p(PG.box,.028,.009,.000,.032,.018,.024,'#8c775c');p(PG.roof,.028,.023,0,.037,.011,.030,'#7b5a42');   // v360: Werkstatt aus Haus, Anbau, Schuppen und Hof statt eines Klotzes
      p(PG.box,-.012,.008,.0075,.010,.014,.001,'#2a2018');for(const q of[-.028,.004])p(PG.box,q,.017,.0075,.005,.005,.001,'#2a2018');for(const q of[-.03,-.016,-.002])p(PG.box,q,.009,.040,.0016,.018,.0016,wd);p(PG.box,-.016,.0185,.036,.036,.0018,.016,'#75603f',.02);p(PG.box,-.016,.004,.034,.026,.008,.008,wd);
      for(const[dx,dz,q]of[[.022,.030,0],[.029,.034,1],[.024,.040,0],[.036,.028,1],[.044,.036,0]])q?p(PG.cyl,dx,.004,dz,.0032,.008,.0032,'#7a5836'):p(PG.box,dx,.0032,dz,.007,.0064,.006,'#8d7146',dx*40);
      if(k!=='weaver'&&k!=='scriptorium'){p(PG.box,.010,.036,-.016,.0075,.036,.0075,'#6b5a4c');p(PG.box,.010,.0548,-.016,.009,.002,.009,'#4a3e35');}for(const[ax,az,l,w]of[[-.052,.012,.075,1.571],[0,.052,.104,0]])for(let q=0;q<l/.008;q++)p(PG.box,ax+(w?0:-l/2+q*.008),.004,az+(w?-l/2+q*.008:0),.0014,.009,.0014,wd);}
  }
  return P;}
const PROP_ANG=[0.35,1.0,1.65,2.3,2.95,3.6,5.6,6.1,0.68,1.33,1.98,2.63,3.28,3.93,5.25];
function syncCityProps(c,i){const P=S?S.prov[i]:null;if(!P||!c.vis){if(c.props)c.props.visible=false;return;}
  const e=ep(),keys=[...BKEYS,...EKEYS].filter(k=>P.b[k]>0&&!['farm','walls','strasse','port'].includes(k)&&(!dioPre(i,cityStyle(i,e),e)||['mine','quarry','lumber','sheep','stud','vineyard','plantage','gewuerzgarten','mill'].includes(k))),sig=e+'|'+keys.map(k=>k+P.b[k]).join(',')+'|'+(P.b.port||0)+(KIT[e]?'k':'');
  if(sig===c.psig)return;c.psig=sig;if(c.props){c.g.remove(c.props);c.props.geometry.dispose();c.props=null;}
  const cx=c.g.position.x,cz=c.g.position.z,cy=c.g.position.y,parts=[];let ai=0;
  for(const k of keys){let placed=false;for(let t=0;t<PROP_ANG.length&&!placed;t++){const a=PROP_ANG[(ai+t)%PROP_ANG.length],r=(ai+t)%2?0.82:0.66,x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(!trocken(cx+x,cz+z))continue;ai=ai+t+1;placed=true;parts.push(...propParts(k,P.b[k],e,x,heightAt(cx+x,cz+z)-cy,z,-a));}}
  // Hafen: Steg Richtung Wasser
  if(P.b.port>0&&GFX.q==='leicht'){/* v300: alter Steg nur noch ohne Hafenmodell */let best=null;for(let a=0;a<6.28;a+=0.39){for(let r=0.5;r<1.4;r+=0.1){if(!isLandTex(cx+Math.cos(a)*r,cz+Math.sin(a)*r)){if(!best||r<best.r)best={a,r};break;}}}
    if(best){const n=2+P.b.port,dx=Math.cos(best.a),dz=Math.sin(best.a);for(let k=0;k<n;k++){const r=best.r-0.06+k*0.06;parts.push(part(PG.box,dx*r,-cy+0.005,dz*r,0.05,0.012,0.05,'#6b5034',-best.a));}
      const r2=best.r+n*0.06;parts.push(part(PG.box,dx*r2+dz*0.05,-cy+0.01,dz*r2-dx*0.05,0.03,0.02,0.09,'#5a4030',-best.a+Math.PI/2),part(PG.box,dx*r2+dz*0.05,-cy+0.05,dz*r2-dx*0.05,0.003,0.07,0.003,'#3a2a1c'));
      for(let k=1;k<P.b.port;k++){const s=k%2?-1:1,rr=best.r+(n-1)*0.06-0.02*k,ox=dx*rr-dz*0.07*s*k,oz=dz*rr+dx*0.07*s*k;if(isLandTex(cx+ox,cz+oz))continue;
        parts.push(part(PG.box,ox,-cy+0.01,oz,0.026,0.018,0.075,'#5b3e26',-best.a),part(PG.box,ox,-cy+0.05,oz,0.003,0.065,0.003,'#3a2a1c'),part(PG.box,ox,-cy+0.052,oz,0.004,0.04,0.045,'#e9e1cc',-best.a));}}}
  if(!parts.length)return;c.props=new THREE.Mesh(mergeParts(parts),VCMAT);c.props.visible=CAM.d<10;c.g.add(c.props);}
// Burg: Bergfried mit Turm neben der Stadt, ab der Frühen Neuzeit ein Sternwall aus Bastionen
const KEEPG={},KEEPART={med:'stein',nor:'stein',bar:'holz',ost:'lehm',ind:'lehm',afr:'lehm',hab:'feld',cn:'asien',jp:'asien',sea:'asien',stp:'holz',ame:'holz'};const KEEPMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function kpm(L,geo,x,y,z,sx,sy,sz,col,ry){L.push({geo,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),new THREE.Vector3(sx,sy,sz)),col:new THREE.Color(col)});}
// 26.12.: Burg je Kulturraum – Bergfried (Europa), Lehmfort mit Ecktürmen (Orient, Indien, Afrika), Feldsteinturm (Äthiopien), Wachturm mit Stufendach auf Steinsockel (Ostasien), Palisade mit Blockturm (Steppe, Amerika, Barbaricum)
function keepGeo(art){if(KEEPG[art])return KEEPG[art];const L=[];if(art!=='stein'){const B=(x,y,z,l,h,t,c,ry)=>kpm(L,PG.box,x,y+h/2,z,l,h,t,c,ry),Z=(x,y,z,r,h,c)=>kpm(L,PG.cyl,x,y+h/2,z,r,h,r,c),K=(x,y,z,r,h,c)=>kpm(L,PG.cone,x,y+h/2,z,r,h,r,c);
  if(art==='lehm'){const w='#a5855a',w2='#8f7049';for(const s of[-1,1]){B(s*.07,0,0,.014,.07,.14,w);B(0,0,s*.07,.14,.07,.014,w);for(const u of[-1,1]){Z(s*.07,0,u*.07,.024,.098,w2);Z(s*.07,.098,u*.07,.028,.010,w);}for(let j=-3;j<=3;j++){B(s*.07,.07,j*.018,.014,.010,.009,w2);B(j*.018,.07,s*.07,.009,.010,.014,w2);}}B(-.015,0,-.015,.06,.13,.06,w);B(-.015,.13,-.015,.068,.010,.068,w2);for(const s of[-1,1])for(const u of[-1,1])B(-.015+s*.028,.14,-.015+u*.028,.012,.014,.012,w);B(0,0,.0775,.03,.045,.004,'#2b2622');}
  else if(art==='feld'){const w='#8f8271';Z(0,0,0,.045,.13,w);Z(0,.13,0,.049,.010,'#7d7161');for(let j=0;j<8;j++){const a=j*.785;B(Math.cos(a)*.044,.14,Math.sin(a)*.044,.012,.014,.012,w,-a);}for(let j=0;j<12;j++){const a=j*.5236;if(j===3)continue;B(Math.cos(a)*.092,0,Math.sin(a)*.092,.050,.034,.012,'#7d7161',1.5708-a);}Z(.05,0,-.045,.022,.03,w);K(.05,.03,-.045,.030,.028,'#8b7a50');}
  else if(art==='asien'){const h='#7a5a42',d='#4a4a48';for(let j=0;j<4;j++)B(0,j*.014,0,.13-j*.010,.014,.13-j*.010,j%2?'#8d877c':'#807a70');for(let j=0;j<3;j++){const s=.082-j*.018,y=.056+j*.045;B(0,y,0,s,.030,s,j===0?'#c0b29a':h);kpm(L,PG.roof,0,y+.045,0,s*1.36,.020,s*1.36,d);B(0,y+.030,0,s*1.40,.005,s*1.40,d);}for(const s of[-1,1]){B(s*.095,0,0,.010,.03,.20,'#807a70');B(0,0,s*.095,.20,.03,.010,'#807a70');}}
  else{const h='#6b5438',h2='#59452e';for(let j=0;j<26;j++){const a=j/26*6.2832;if(j===6||j===7)continue;Z(Math.cos(a)*.088,0,Math.sin(a)*.088,.0085,.052+.008*(j%3),j%2?h:h2);}for(const s of[-1,1])for(const u of[-1,1])Z(s*.024,0,u*.024,.006,.10,h2);B(0,.09,0,.070,.008,.070,h);B(0,.098,0,.056,.030,.056,h2);kpm(L,PG.roof,0,.143,0,.080,.030,.080,'#7d6e50');B(.045,0,-.04,.045,.025,.03,h);kpm(L,PG.roof,.045,.036,-.04,.055,.022,.040,'#7d6e50');}
  return KEEPG[art]=mergeParts(L);}
  kpm(L,PG.box,0,0.1,0,0.08,0.2,0.08,'#6c655b');kpm(L,PG.box,0,0.203,0,0.092,0.012,0.092,'#59534b');
  for(const[dx,dz]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]])kpm(L,PG.box,dx*0.038,0.222,dz*0.038,0.016,0.026,0.016,'#625b51');
  kpm(L,PG.cyl,0.075,0.075,0.055,0.028,0.15,0.028,'#726a5f');kpm(L,PG.cone,0.075,0.175,0.055,0.036,0.06,0.036,'#3e4652');
  kpm(L,PG.box,0.04,0.035,0.03,0.09,0.07,0.012,'#655e54',0.6);kpm(L,PG.box,-0.02,0.06,0.045,0.02,0.035,0.004,'#2b2622');
  return KEEPG[art]=mergeParts(L);}
// Festungsgürtel (22.12.): Wall mit spitzen Bastionen, Futtermauer, Graben und Glacis – aus einem Grundriss gezogen und ans Gelände gelegt
function festungGeo(cx,cz,RI,y0,sd){const n=RI>.36?8:7,h=RI*.052,X=[],T=[],da=6.2832/n,w0=hash(sd,3)*6.28,pt=(a,q)=>T.push([Math.cos(a)*q,Math.sin(a)*q]);
  for(let k=0;k<n;k++){const a=w0+k*da;pt(a-da*.17,1);pt(a-da*.215,1.115);pt(a,1.30);pt(a+da*.215,1.115);pt(a+da*.17,1);for(let j=1;j<4;j++)pt(a+da*(.17+j*.165),1);}
  // Profil: Abstand nach außen (in RI), Höhe (in h), Farbe des Streifens bis hierher
  const PR=[[-.075,0],[-.045,1,'#6b7048'],[-.012,1,'#7c7353'],[-.008,1.22,'#8d8370'],[0,1.22,'#a0967f'],[.004,-.25,'#8a7f6c'],[.052,-.25,'#4d4b38'],[.056,.35,'#81775f'],[.15,0,'#66704a']],m=T.length,P=[],C=[],col=new THREE.Color();
  const V=(k,p)=>{const t=T[(k+m)%m],l=Math.hypot(t[0],t[1]),q=(l+PR[p][0])/l,x=t[0]*q*RI,z=t[1]*q*RI;return[x,Math.max(.004,heightAt(cx+x,cz+z))-y0+PR[p][1]*h+(p===0||p===PR.length-1?-.004:.002),z];};
  for(let k=0;k<m;k++){const tor=k%8===6&&(k>>3)%2===0;for(let p=1;p<PR.length;p++){const a=V(k,p-1),b=V(k+1,p-1),c=V(k+1,p),d=V(k,p);if(tor&&(p===6)){c[1]=d[1]=a[1]+h*.0;}col.set(PR[p][2]);const f=.92+hash(k,p+sd)*.16;for(const v of[a,b,c,a,c,d]){P.push(v[0],v[1],v[2]);C.push(col.r*f,col.g*f,col.b*f);}}
    if(tor){const a=V(k,4),b=V(k+1,4),o=V(k,8),q=V(k+1,8),mx=(a[0]+b[0])/2,mz=(a[2]+b[2])/2,ox=(o[0]+q[0])/2,oz=(o[2]+q[2])/2,tx=(b[0]-a[0])*.16,tz=(b[2]-a[2])*.16,y=(a[1]+b[1])/2-h*1.0,i0=[mx-(ox-mx)*.8,mz-(oz-mz)*.8];col.set('#8c7a5e');   // Torweg über den Graben
      for(const v of[[i0[0]-tx,y+h*.5,i0[1]-tz],[i0[0]+tx,y+h*.5,i0[1]+tz],[ox+tx,y+h*.05,oz+tz],[i0[0]-tx,y+h*.5,i0[1]-tz],[ox+tx,y+h*.05,oz+tz],[ox-tx,y+h*.05,oz-tz]]){P.push(v[0],v[1],v[2]);C.push(col.r,col.g,col.b);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;}
const STARMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function syncKeep(c,i){const k=S?pKind(i):null,burg=k==='burg'&&c.vis;
  if(!burg){if(c.keep)c.keep.visible=false;if(c.star)c.star.visible=false;return;}
  const R=CITY_R[clamp(c.tier||2,1,4)]||0.3;
  const kst=cityStyle(i,ep()),kart=KEEPART[kst]||'stein';{const kg=keepGeo(kart);if(!c.keep){c.keep=new THREE.Mesh(kg,KEEPMAT);c.g.add(c.keep);}else if(c.keep.geometry!==kg)c.keep.geometry=kg;}
  const x=-R*0.78,z=-R*0.5,gx=c.g.position.x+x,gz=c.g.position.z+z;c.keep.position.set(x,Math.max(0,heightAt(gx,gz))-c.g.position.y,z);const sc=.42+R*.3;c.keep.scale.set(sc,sc,sc);c.keep.visible=true;
  if(ep()>=3&&/^(med|nor|ost|ind)$/.test(kst)){let ri=R*.8;if(c.dio&&c.dio.geometry.boundingSphere)ri=clamp(c.dio.geometry.boundingSphere.radius*c.dio.scale.x*1.0,R*.45,R*1.15);const o=c.dio?c.dio.position:{x:0,z:0},sg=ri.toFixed(3)+'|'+o.x.toFixed(3)+'|'+o.z.toFixed(3);if(c.starS!==sg){c.starS=sg;if(c.star){c.g.remove(c.star);c.star.geometry.dispose();}c.star=new THREE.Mesh(festungGeo(c.g.position.x+o.x,c.g.position.z+o.z,ri,c.g.position.y,i),STARMAT);c.star.position.set(o.x,0,o.z);c.g.add(c.star);}c.star.visible=true;c.keep.visible=false;}else if(c.star)c.star.visible=false;}
// Städte (22.12.): nur im Umkreis der Kamera voll aufbauen; ferne bekommen c.alt und folgen beim Heranfahren (lodCities, höchstens 5 je Bild)
let CCAPS=null;
function syncCities(){const caps=CCAPS=cityCaps();CITY.forEach((c,i)=>cityOne(c,i,caps,false));if(KIT_ON&&KIT[ep()])rebuildKit();else hideKit();}
function cityOne(c,i,caps,nach){
  c.vis=isAct(i)&&isKnown(i);c.kw=false;c.g.visible=c.vis&&lodOk(c);const own=S?S.prov[i].owner:PROV_DEF[i].owner;c.flag.material=FLAGMAT[own];
  if(!nach&&KIT_ON&&KIT[ep()]&&!c.g.visible&&!(CITYV&&CITYV.pi===i)&&UI.sel!==i){c.alt=true;c.tier=cityTier(i,caps);return;}c.alt=false;
  try{syncKeep(c,i);}catch(e){console.warn('Burg',e);}
  if(MODELS_READY){try{syncCityProps(c,i);}catch(e){console.warn(e);}}
  if(KIT_ON&&KIT[ep()]){const tier=cityTier(i,caps);c.tier=tier;syncCityKit(c,i,tier,own);try{syncKeep(c,i);}catch(e){}
    if(c.mg){c.g.remove(c.mg);c.mg=null;}if(c.monu){c.g.remove(c.monu);c.monu=null;}if(c.mesh){c.g.remove(c.mesh);c.mesh=null;}c.fac=null;c.flag.visible=false;c.pole.visible=false;c.sig='K';
    if(!c.blob){c.blob=new THREE.Mesh(BLOBGEO,BLOBMAT);c.blob.position.y=0.006;c.blob.renderOrder=1;c.g.add(c.blob);}c.blob.visible=false;if(c.gnd)c.gnd.visible=true;return;}
  if(KIT_ON){loadKit(ep());if(c.sig==='K')c.sig='';
    // Baukasten lädt noch: Stadt ausblenden statt kurz die alte Ersatzstadt zu zeigen (Rückfall nur bei Ladefehler oder nach 25 s)
    if(KIT_LOADING[ep()]&&!KIT_FAIL[ep()]){if(!KIT_WAIT[ep()])KIT_WAIT[ep()]=Date.now();if(Date.now()-KIT_WAIT[ep()]<25000){c.kw=true;c.g.visible=false;return;}}}
  if(c.gnd)c.gnd.visible=false;
  if(MODELS_READY&&MODELS['city'+ep()]){if(c.fac)c.fac.material=FMAT[own]||FMAT.frei;const d=PROV_DEF[i],tier=cityTier(i,caps),big=tier>=3,e=ep(),key=`city${e}${big?'b':''}`,sig='M'+key+tier;if(sig===c.sig)return;c.sig=sig;c.tier=tier;
    if(c.mesh){c.g.remove(c.mesh);c.mesh=null;}if(c.mg)c.g.remove(c.mg);if(c.monu){c.g.remove(c.monu);c.monu=null;}
    if(tier>=2&&!c.blob){c.blob=new THREE.Mesh(BLOBGEO,BLOBMAT);c.blob.position.y=0.006;c.blob.renderOrder=1;c.g.add(c.blob);}if(c.blob){c.blob.visible=tier>=2;c.blob.scale.setScalar(CITY_BLOB[tier]);}
    const M=MODELS[key],mg=new THREE.Group(),north=d.lat>47,rm=north?(e>=2?ROOFMAT.sl:ROOFMAT.n):aridAt(d.lon,d.lat)>0.6&&e<3?ROOFMAT.w:ROOFMAT.s;
    mg.add(new THREE.Mesh(M.base,VCMAT2));if(M.roof)mg.add(new THREE.Mesh(M.roof,rm));c.fac=M.fac?new THREE.Mesh(M.fac,FMAT[own]||FMAT.frei):null;if(c.fac)mg.add(c.fac);
    mg.scale.setScalar(CITY_SCALE[tier]);mg.rotation.y=hash(i*1.7,3.1)*Math.PI*2;c.mg=mg;c.g.add(mg);
    // Hauptstadt: Wahrzeichen hinter dem Stadtkern (von der Kamera aus nicht verdeckend) und hohe Reichsflagge
    const cap=tier===4;c.flag.visible=cap;c.pole.visible=cap;
    if(cap){c.monu=new THREE.Mesh(monumentGeo(e),VCMAT);c.monu.scale.setScalar(2.0);c.monu.position.set(0.08,0,-0.47);c.g.add(c.monu);c.pole.scale.set(0.007,0.62,0.007);c.pole.position.set(-0.2,0.31,-0.3);c.flag.position.set(-0.12,0.56,-0.3);}
    return;}
  const sig=(S?S.prov[i].b.walls:0)+'|'+ep();if(sig===c.sig)return;c.sig=sig;
  if(c.mesh){c.g.remove(c.mesh);c.mesh.geometry.dispose();}
  c.mesh=new THREE.Mesh(mergeParts(cityParts(i)),VCMAT);c.mesh.scale.setScalar(PROV_DEF[i].cap?1.7:1.25);c.g.add(c.mesh);
}
function hideKit(){for(const p of KPOOL.values()){p.im.visible=false;p.im.count=0;}kitSig='';}
// Heere: Feldherr zu Pferd mit Banner
const GEO={disc:new THREE.CylinderGeometry(0.15,0.16,0.012,24),flag:new THREE.PlaneGeometry(0.13,0.2),ring:new THREE.RingGeometry(0.18,0.22,32)};
GEO.ring.rotateX(-Math.PI/2);
const ARMY_GEO=mergeParts([
  part(PG.box,0,0.13,0,0.07,0.07,0.2,'#5a3e2a'),part(PG.box,0,0.19,0.1,0.04,0.09,0.05,'#5a3e2a'),part(PG.box,0,0.215,0.135,0.035,0.035,0.07,'#4c3424'),
  part(PG.box,0.025,0.05,0.07,0.018,0.1,0.018,'#3e2c20'),part(PG.box,-0.025,0.05,0.07,0.018,0.1,0.018,'#3e2c20'),part(PG.box,0.025,0.05,-0.07,0.018,0.1,0.018,'#3e2c20'),part(PG.box,-0.025,0.05,-0.07,0.018,0.1,0.018,'#3e2c20'),
  part(PG.cyl,0,0.22,0,0.028,0.09,0.028,'#9a9a92'),part(PG.sph,0,0.285,0,0.022,0.022,0.022,'#d6ad84'),part(PG.cone,0,0.31,0,0.024,0.03,0.024,'#8a8a82'),
  part(PG.cyl,0.05,0.3,-0.02,0.006,0.52,0.006,'#4a3826'),part(PG.box,0.115,0.55,-0.02,0.15,0.012,0.012,'#4a3826'),part(PG.sph,0.05,0.565,-0.02,0.014,0.014,0.014,'#c99a48'),
  ...[[-0.11,-0.05],[0.12,-0.07],[-0.02,-0.13]].flatMap(([x,z])=>[part(PG.cyl,x,0.05,z,0.022,0.1,0.022,'#8a8478'),part(PG.sph,x,0.115,z,0.018,0.018,0.018,'#d6ad84'),part(PG.cyl,x+0.025,0.1,z,0.004,0.2,0.004,'#5a4630'),part(PG.box,x,0.06,z+0.022,0.045,0.06,0.008,'#7a3a2a')]),
]);
const TOK=new Map();
// Gemalte Aufsteller: freigestellte Einheitenbilder als Figur auf der Karte
const SPRITE_TOK=false,STEX={},TLOADER=new THREE.TextureLoader();
function spriteKey(a){let best=a.units[0],bs=-1;for(const u of a.units){const s=(u.r==='cav'?3:u.r==='art'?2.5:u.r==='sword'?2:1)+(u.tier||0);if(s>bs){bs=s;best=u;}}if(!best)return'e0_spear';
  const nm=uStat(a.f,best).name||'',e=clamp(Math.min(best.ep==null?ep():best.ep,ep()),0,4);
  return/elefant/i.test(nm)?'elefant':/kamel/i.test(nm)?'kamel':/jaguar/i.test(nm)?'jaguar':/sowar/i.test(nm)?'sowar':/keulenkrieger|schleuderer|orejones/i.test(nm)&&facPid(a.f)==='inka'?'inka':`e${e}_${best.r==='art'&&e<3?'cav':best.r}`;}
function spriteMat(k){if(!STEX[k]){const t=TLOADER.load(`img/s_${k}.webp`,tx=>{needRender=3;try{if(S)syncTokens();}catch(e){}});t.anisotropy=4;STEX[k]=new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:0.25,depthWrite:true});}return STEX[k];}
const labelsEl=$('#labels');
// Afrikanische Kartenfiguren aus Grundkörpern: weißes Gewand (Schamma), Speer, Rundschild aus Leder (Schild in Fraktionsfarbe); ab der Frühen Neuzeit mit Luntenflinte
function afrGeo(P){let g=mergeParts(P);if(g.index)g=g.toNonIndexed();g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const b=g.boundingBox;g.userData={w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,r:0.5*Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)};return g;}
function addAfrArmy(A,e){const ref=A.as_w||A.as_n;if(!ref)return;if(!ref.boundingBox)ref.computeBoundingBox();const H=ref.boundingBox.max.y,u=H*0.44,B=PG.box,C=PG.cyl,SP=PG.sph,skin='#4a2e1e',robe='#e8e0cc',robe2='#b8a888',dk='#2a1c14',wood='#6a4a2a',iron='#8a8a86';
  const body=(P,gun)=>{P.push(part(B,0,0.2*u,0.05*u,0.07*u,0.4*u,0.07*u,skin),part(B,0,0.2*u,-0.05*u,0.07*u,0.4*u,0.07*u,skin),part(B,0,0.56*u,0,0.16*u,0.36*u,0.22*u,robe),part(B,0,0.42*u,0,0.18*u,0.12*u,0.25*u,robe2),
      part(SP,0,0.83*u,0,0.075*u,0.085*u,0.075*u,skin),part(SP,-0.01*u,0.87*u,0,0.08*u,0.06*u,0.08*u,dk),part(B,0.03*u,0.66*u,0.125*u,0.05*u,0.24*u,0.05*u,robe));
    if(gun)P.push(part(B,0.12*u,0.62*u,0.14*u,0.5*u,0.025*u,0.025*u,wood),part(B,0.3*u,0.64*u,0.14*u,0.2*u,0.02*u,0.02*u,iron));
    else P.push(part(B,0.08*u,0.62*u,0.14*u,0.025*u,1.25*u,0.025*u,wood),part(PG.cone,0.08*u,1.28*u,0.14*u,0.03*u,0.1*u,0.03*u,iron));};
  const shield=(P)=>{const s={geo:C,m:new THREE.Matrix4().compose(new THREE.Vector3(0.12*u,0.56*u,-0.14*u),new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),new THREE.Vector3(0.17*u,0.025*u,0.17*u)),col:new THREE.Color('#ffffff')};P.push(s);};
  const gun=e>=3;{const P=[];body(P,gun);A.as_a=afrGeo(P);const F=[];shield(F);A.as_a_F=afrGeo(F);}
  {const hb='#5a3a24',P=[part(B,0,0.62*u,0,0.62*u,0.24*u,0.2*u,hb),part(B,0.36*u,0.82*u,0,0.12*u,0.32*u,0.1*u,hb),part(B,0.46*u,0.92*u,0,0.2*u,0.1*u,0.09*u,hb),part(B,-0.31*u,0.62*u,0,0.06*u,0.18*u,0.04*u,'#2a1c14')];
    for(const[x,z]of[[0.24,0.06],[0.24,-0.06],[-0.24,0.06],[-0.24,-0.06]])P.push(part(B,x*u,0.25*u,z*u,0.06*u,0.5*u,0.06*u,hb));
    P.push(part(B,0,1.0*u,0.12*u,0.07*u,0.26*u,0.07*u,skin),part(B,0,1.0*u,-0.12*u,0.07*u,0.26*u,0.07*u,skin),part(B,0,1.14*u,0,0.18*u,0.34*u,0.22*u,robe),part(SP,0,1.41*u,0,0.075*u,0.085*u,0.075*u,skin),part(SP,-0.01*u,1.45*u,0,0.08*u,0.06*u,0.08*u,dk),
      part(B,0.15*u,1.25*u,0.14*u,0.025*u,1.2*u,0.025*u,wood),part(PG.cone,0.15*u,1.88*u,0.14*u,0.03*u,0.1*u,0.03*u,iron));A.ag_a=afrGeo(P);
    const F=[part(B,0,0.76*u,0,0.4*u,0.04*u,0.26*u,'#ffffff'),part(B,-0.09*u,1.2*u,0,0.04*u,0.34*u,0.26*u,'#ffffff')];A.ag_a_F=afrGeo(F);}
  {const P=[];body(P,false);P.push(part(B,-0.02*u,0.95*u,0.12*u,0.025*u,1.9*u,0.025*u,wood));A.ab_a=afrGeo(P);const F=[];shield(F);F.push(part(B,-0.02*u,1.7*u,0.3*u,0.01*u,0.32*u,0.36*u,'#ffffff'));A.ab_a_F=afrGeo(F);}}
const ARMY={},ARMY_LOADING={},ARMY_SC=0.085/1.5*1.35,FKMAT={},AGEO={};

function loadArmy(e){if(ARMY[e]||ARMY_LOADING[e]||typeof fetch==='undefined')return;ARMY_LOADING[e]=true;
  fetch(`models/army${e}.json`).then(r=>{if(!r.ok)throw new Error('army'+e);return r.json();}).then(j=>{ARMY[e]=decodeKit(j,ARMY_SC);try{addAfrArmy(ARMY[e],e);}catch(er){console.warn('Afrika-Figuren',er);}ARMY_LOADING[e]=false;for(const t of TOK.values())t.mk=null;try{if(S)syncTokens();}catch(err){console.warn(err);}needRender=3;})
    .catch(err=>{ARMY_LOADING[e]=false;console.warn('Heerfiguren',err);});}
function armyVar(a){let pi=null;try{pi=capitalOf(a.f);}catch(e){}const c=cultOfProv(pi!=null?pi:a.p);if(c==='habescha'||c==='afrikanisch')return'a';if(OST_C.includes(c)||c==='steppe'||c==='indisch')return'e';if(MED_C.includes(c))return'w';return ep()<=1?'n':'w';}
// Aufstellung hinter dem Feldherrn (Blender-Einheiten: x vorwärts, y links)
const FORM=[[-2.2,0.75],[-2.2,-0.75],[-3.3,0],[-3.3,1.5],[-3.3,-1.5],[-2.2,2.25]];
function mergeGeo(parts){let n=0;for(const p of parts)n+=p[0].attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();let o=0;
  for(const[g,x,z,ry]of parts){m.makeRotationY(ry||0).setPosition(x,0,z);nm.getNormalMatrix(m);const pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color;
    for(let i=0;i<pa.count;i++){const j=(o+i)*3;v.fromBufferAttribute(pa,i).applyMatrix4(m);P[j]=v.x;P[j+1]=v.y;P[j+2]=v.z;v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[j]=v.x;N[j+1]=v.y;N[j+2]=v.z;C[j]=ca.getX(i);C[j+1]=ca.getY(i);C[j+2]=ca.getZ(i);}o+=pa.count;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.computeBoundingSphere();return G;}
const ARMYH={},ARMYH_LOADING={};let ARMYDET=false;
function loadArmyH(e){if(ARMYH[e]||ARMYH_LOADING[e]||typeof fetch==='undefined')return;ARMYH_LOADING[e]=true;
  fetch(`models/army${e}h.json`).then(r=>{if(!r.ok)throw new Error('armyh'+e);return r.json();}).then(j=>{ARMYH[e]=decodeKit(j,ARMY_SC);ARMYH_LOADING[e]=false;for(const t of TOK.values())t.mk=null;try{if(S)syncTokens();}catch(err){}needRender=3;}).catch(()=>{ARMYH_LOADING[e]=false;});}
function armyGeo(e,v,n,h){const k=e+v+n+(h?'h':'');if(AGEO[k])return AGEO[k];const A=h?ARMYH[e]:ARMY[e],u=ARMY_SC,cx=1.4,B=[],Fp=[];
  const put=(nm,x,y,ry,kind,ph)=>{if(A[nm])B.push([A[nm],(cx+x)*u,-y*u,ry,kind,ph]);if(A[nm+'_F'])Fp.push([A[nm+'_F'],(cx+x)*u,-y*u,ry,kind,ph]);};
  put(A['ag_'+v]?'ag_'+v:'ag',0,0,0,1,0);put('ab_'+v,-0.7,1.4,0,0,1.9);for(let k=0;k<n;k++){const f=FORM[k];put('as_'+v,f[0]+((k*37)%7-3)*0.03,f[1],((k*13)%5-2)*0.06,0,(k*2.39+0.7)%6.283);}
  const gb=mergeGeo(B),gf=mergeGeo(Fp);gb.setAttribute('aw',armyAW(B));gf.setAttribute('aw',armyAW(Fp));
  return AGEO[k]={b:gb,f:gf};}

// ---------- Kampagnenkarte: detaillierte Heeresfiguren aus den Schlachtmodellen (Nahsicht) ----------
// Schlachtfigur -> Vertexfarben (Materialfarbe × mittlere Texturfarbe), x vorwärts, Weltmaßstab der Karte
const HMAP={},HMAP_ON=true,HM_C={x:1e9,z:1e9},_TXAVG=new WeakMap();
function texAvg(t){if(!t||!t.image)return null;if(_TXAVG.has(t))return _TXAVG.get(t);let c=null;try{const cv=document.createElement('canvas');cv.width=cv.height=8;const x=cv.getContext('2d');x.drawImage(t.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];}const n=d.length/4;c=new THREE.Color(r/n/255,g/n/255,b/n/255);}catch(e){}_TXAVG.set(t,c);return c;}
// Vertex-Clustering: Ecken im Raster zusammenlegen, entartete Dreiecke verwerfen (Kartenfiguren brauchen keine Feinteilung)
function vclust(g,cs){const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,K=new Map(),rep=[],P=[],N=[],C=[];const key=i=>Math.round(p.getX(i)/cs)+','+Math.round(p.getY(i)/cs)+','+Math.round(p.getZ(i)/cs);
  const id=new Int32Array(p.count);for(let i=0;i<p.count;i++){const k=key(i);let r=K.get(k);if(r==null){r=rep.length;K.set(k,r);rep.push([0,0,0,0]);}const R=rep[r];R[0]+=p.getX(i);R[1]+=p.getY(i);R[2]+=p.getZ(i);R[3]++;id[i]=r;}
  for(let i=0;i<p.count;i+=3){const a=id[i],b=id[i+1],d=id[i+2];if(a===b||b===d||a===d)continue;for(const j of[i,i+1,i+2]){const R=rep[id[j]];P.push(R[0]/R[3],R[1]/R[3],R[2]/R[3]);N.push(n.getX(j),n.getY(j),n.getZ(j));C.push(c.getX(j),c.getY(j),c.getZ(j));}}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return o;}
// Liest eine Canvas-Textur einmal aus und liefert die Farbe an einer UV-Stelle (mit Wiederholung)
const _TXS=new WeakMap();
function texSampler(t){if(_TXS.has(t))return _TXS.get(t);let f=null;try{const im=t.image,W=Math.min(256,im.width),H=Math.min(256,im.height),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data,r=t.repeat||{x:1,y:1},o=t.offset||{x:0,y:0},fl=t.flipY!==false;
  f=(u,v,out)=>{let U=u*r.x+o.x,V=v*r.y+o.y;U-=Math.floor(U);V-=Math.floor(V);const X=Math.min(W-1,Math.floor(U*W)),Y=Math.min(H-1,Math.floor((fl?1-V:V)*H)),k=(Y*W+X)*4;out.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255);};}catch(e){f=null;}_TXS.set(t,f);return f;}
function heroBake(root,s,extra){root.updateMatrixWorld(true);const B=[],F=[],R=new THREE.Matrix4().makeRotationY(Math.PI/2).multiply(new THREE.Matrix4().makeScale(s,s,s)),m=new THREE.Matrix4(),col=new THREE.Color();
  const _sv=new THREE.Vector3();root.traverse(o=>{if(!o.isMesh||!o.visible)return;const M=o.material;if(!M||M.transparent&&M.opacity<0.3)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.getWorldScale(_sv);if(o.geometry.boundingSphere.radius*Math.max(_sv.x,_sv.y,_sv.z)*s<0.0016)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();m.multiplyMatrices(R,o.matrixWorld);g.applyMatrix4(m);
    const k=M.userData&&M.userData.k,fac=k==='scutum';col.copy(M.color||col.set('#ffffff'));const ta=texAvg(M.map);if(ta)col.multiply(ta);if(k==='coat')col.set(extra&&extra.coat||'#6e4a2c').multiply(ta||col.set('#ffffff'));
    col.multiplyScalar(1.18);if(fac){const l=Math.max(0.55,Math.min(1,(ta?(ta.r+ta.g+ta.b)/3:1)*1.05));col.setRGB(l,l,l);}
    const pa=g.attributes.position,c=new Float32Array(pa.count*3);const TS=extra&&extra.tex&&M.map&&g.attributes.uv?texSampler(M.map):null;
    if(TS&&ta){// Textur je Eckpunkt abtasten statt mitteln: Gesicht, Kettenhemd, Muster bleiben sichtbar
      const uv=g.attributes.uv,base=col.clone().multiply(new THREE.Color(1/Math.max(0.05,ta.r),1/Math.max(0.05,ta.g),1/Math.max(0.05,ta.b))),t=new THREE.Color();
      for(let i=0;i<pa.count;i++){TS(uv.getX(i),uv.getY(i),t);if(fac){const l=Math.max(0.5,Math.min(1,(t.r+t.g+t.b)/3*1.05));c[i*3]=l;c[i*3+1]=l;c[i*3+2]=l;}else{c[i*3]=Math.min(1.4,base.r*t.r);c[i*3+1]=Math.min(1.4,base.g*t.g);c[i*3+2]=Math.min(1.4,base.b*t.b);}}}
    else for(let i=0;i<pa.count;i++){c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b;}
    if(extra&&extra.ao){// nach unten gewandte Flächen und Füße dunkler: Achseln, Helmrand, Kinn, Mantelfalten bekommen Tiefe
      const na=g.attributes.normal,H=0.3*s;for(let i=0;i<pa.count;i++){const ny=na.getY(i),y=pa.getY(i);const k=(0.6+0.4*(ny*0.5+0.5))*(0.8+0.2*Math.min(1,Math.max(0,y/H)));c[i*3]*=k;c[i*3+1]*=k;c[i*3+2]*=k;}}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal'&&a!=='color')g.deleteAttribute(a);(fac?F:B).push(g);});
  const CS=extra&&extra.cs||0.0048;const mg=L0=>{const L=L0.map(g=>vclust(g,CS));if(!L.length){const e=new THREE.BufferGeometry();for(const a of['position','normal','color'])e.setAttribute(a,new THREE.BufferAttribute(new Float32Array(9),3));return e;}return mergeGeo(L.map(g=>[g,0,0,0]));};return{b:mg(B),f:mg(F)};}
// Krieger der Neuen Welt: Baumwollpanzer statt Metall, Federkrone, kein Helm aus Bronze
// Kopf über die Hautfarbe des Gesichts finden (Speere, Fahnen und Pferde zählen nicht)
function headBySkin(pa,ca){const c=new THREE.Color(),h={};let my=-1e9;const L=[];
  for(let i=0;i<pa.count;i++){c.setRGB(ca.getX(i),ca.getY(i),ca.getZ(i));c.getHSL(h);if(h.h>0.025&&h.h<0.075&&h.s>0.25&&h.s<0.7&&h.l>0.45&&h.l<0.85){L.push(i);my=Math.max(my,pa.getY(i));}}
  if(!L.length)return null;let x=0,z=0,n=0;for(const i of L)if(pa.getY(i)>my-0.012){x+=pa.getX(i);z+=pa.getZ(i);n++;}return{x:x/n,z:z/n,y:my+0.005};}
// Weitere Völker: Afrika, Indien, Arabien (Stoff statt Metall, Hautton, Kopfbedeckung)
const CULT_LOOK={afr:{cloth:[0.93,0.9,0.82],skin:[0.36,0.23,0.15],bronze:[0.62,0.45,0.22],head:'band',hc:[0.75,0.6,0.2]},
  hin:{cloth:[0.94,0.9,0.8],skin:[0.55,0.38,0.25],bronze:[0.78,0.6,0.25],head:'turban',hc:[0.9,0.55,0.15]},
  ara:{cloth:[0.92,0.89,0.8],skin:[0.62,0.45,0.32],bronze:[0.7,0.55,0.3],head:'kef',hc:[0.95,0.94,0.9]}};
function cultLook(P,ty){const L=CULT_LOOK[ty];if(!L)return;const g=P.b,pa=g.attributes.position,ca=g.attributes.color,c=new THREE.Color(),hsl={};let my=-1e9,ax=0,az=0,an=0,y0=1e9,y1=-1e9;
  for(let i=0;i<pa.count;i++){y0=Math.min(y0,pa.getY(i));y1=Math.max(y1,pa.getY(i));}
  {const h=headBySkin(pa,ca);if(h){ax=h.x;az=h.z;my=h.y;}else{for(let i=0;i<pa.count;i++){const t=(pa.getY(i)-y0)/(y1-y0||1);if(t>0.45&&t<0.6){ax+=pa.getX(i);az+=pa.getZ(i);an++;}}if(an){ax/=an;az/=an;}
  for(let i=0;i<pa.count;i++)if(Math.hypot(pa.getX(i)-ax,pa.getZ(i)-az)<0.014)my=Math.max(my,pa.getY(i));}}
  for(let i=0;i<ca.count;i++){c.setRGB(ca.getX(i),ca.getY(i),ca.getZ(i));c.getHSL(hsl);
    if(hsl.s<0.18&&hsl.l>0.18&&hsl.l<0.9)c.setRGB(...L.cloth);
    else if(hsl.h>0.025&&hsl.h<0.075&&hsl.s>0.25&&hsl.s<0.7&&hsl.l>0.45&&hsl.l<0.85)c.setRGB(...L.skin);
    else if(hsl.h>=0.075&&hsl.h<0.16&&hsl.s>0.3)c.setRGB(...L.bronze);
    ca.setXYZ(i,c.r,c.g,c.b);}
  ca.needsUpdate=true;if(my<-1e8)return;const parts=[[g,0,0,0]];
  const add=(geo,col)=>{const n=geo.toNonIndexed();n.deleteAttribute('uv');n.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n.attributes.position.count*3).map((v,j)=>col[j%3]),3));parts.push([n,0,0,0]);};
  if(L.head==='turban'){const t=new THREE.SphereGeometry(0.0125,8,6);t.scale(1,0.75,1);t.translate(ax,my-0.002,az);add(t,L.hc);const k=new THREE.SphereGeometry(0.004,5,4);k.translate(ax,my+0.007,az);add(k,[0.85,0.2,0.15]);}
  else if(L.head==='kef'){const t=new THREE.SphereGeometry(0.0128,8,6);t.scale(1,0.8,1);t.translate(ax,my-0.003,az);add(t,L.hc);const d=new THREE.BoxGeometry(0.02,0.022,0.004);d.translate(ax-0.008,my-0.016,az);add(d,L.hc);const r=new THREE.TorusGeometry(0.0115,0.0018,4,10);r.rotateX(Math.PI/2);r.translate(ax,my-0.002,az);add(r,[0.12,0.1,0.1]);}
  else if(L.head==='band'){const r=new THREE.TorusGeometry(0.0112,0.0022,4,10);r.rotateX(Math.PI/2);r.translate(ax,my-0.006,az);add(r,L.hc);}
  P.b=mergeGeo(parts);}
function indLook(P,kind){const g=P.b,pa=g.attributes.position,ca=g.attributes.color,c=new THREE.Color(),hsl={};let my=-1e9,ax=0,az=0,an=0,y0=1e9,y1=-1e9;
  for(let i=0;i<pa.count;i++){y0=Math.min(y0,pa.getY(i));y1=Math.max(y1,pa.getY(i));}
  // Körperachse aus dem Rumpfband, Kopfhöhe nur nahe der Achse (Speere und Fahnen zählen nicht)
  {const h=headBySkin(pa,ca);if(h){ax=h.x;az=h.z;my=h.y;}else{for(let i=0;i<pa.count;i++){const t=(pa.getY(i)-y0)/(y1-y0||1);if(t>0.45&&t<0.6){ax+=pa.getX(i);az+=pa.getZ(i);an++;}}if(an){ax/=an;az/=an;}
  for(let i=0;i<pa.count;i++)if(Math.hypot(pa.getX(i)-ax,pa.getZ(i)-az)<0.014)my=Math.max(my,pa.getY(i));}}
  for(let i=0;i<ca.count;i++){c.setRGB(ca.getX(i),ca.getY(i),ca.getZ(i));c.getHSL(hsl);const y=pa.getY(i);
    if(hsl.s<0.18&&hsl.l>0.18&&hsl.l<0.9){c.setRGB(0.92,0.86,0.72);}else if(hsl.h>0.07&&hsl.h<0.16&&hsl.s>0.3&&y>my-0.03&&y<=my+0.001&&Math.hypot(pa.getX(i)-ax,pa.getZ(i)-az)<0.02){c.setRGB(0.12,0.55,0.5);}
    ca.setXYZ(i,c.r,c.g,c.b);}
  ca.needsUpdate=true;const hx=ax,hz=az;if(my<-1e8)return;
  const cols=[[0.75,0.12,0.1],[0.1,0.55,0.25],[0.92,0.75,0.15],[0.1,0.35,0.75],[0.75,0.12,0.1]],parts=[[g,0,0,0]];
  for(let k=0;k<5;k++){const b=new THREE.BoxGeometry(0.0035,0.026,0.0016);b.translate(0,0.013,0);b.rotateX((k-2)*0.32);b.translate(hx,my-0.004,hz);const bn=b.toNonIndexed();bn.deleteAttribute('uv');
    bn.setAttribute('color',new THREE.BufferAttribute(new Float32Array(bn.attributes.position.count*3).map((v,j)=>cols[k][j%3]),3));parts.push([bn,0,0,0]);}
  P.b=mergeGeo(parts);}
// Detailfiguren für die Kampagnenkarte (aus Bildern erzeugte 3D-Modelle, vorerst nur Fußsoldaten einzelner Völker)
// Detailfiguren und Großbauten aus Moritz' 3D-Modellen (GLB → Spielformat: Ecken mit Texturfarbe), gebündelt in wenigen Paketen
const MDL={},MDL_PK={f_eu:['leg','hop','kni','mus','gen'],f_or:['jan','hab'],f_as:['sam','jpa','cn','cnr','kor','khm','mon'],f_am:['jag','may','ink','pla'],
  w_all:['w_akademie','w_amphitheater','w_basilika','w_bibliothek','w_kathedrale','w_universitas','w_palast','w_arsenal','w_triumph','w_boerse'],
  lmk_a:['lmk_stelen','lmk_lalibela','lmk_djenne','lmk_hagia','lmk_alhambra','lmk_kolosseum','lmk_parthenon','lmk_kaiserburg','lmk_stadtschloss'],
  lmk_b:['lmk_templomayor','lmk_angkor','lmk_himeji','lmk_taj','lmk_mauer','lmk_pagode'],
  s_all:['s_triere','s_langschiff','s_kogge','s_karavelle','s_galeone','s_linienschiff','s_dhau','s_galeere_osm','s_dschunke','s_atakebune','s_kanu_azt2','s_einbaum_mali2','s_balsa','s_kanu_nord','s_fischer_med','s_fischer_nord'],
  f_a1:['kav_rit','kav_kur','kav_ant','kav_bar','gen_rit','gen_fnz','gen_nap','gen_bar','kel','ger','byz','vik','pun','bog_ant','bog_ma','art_ant','art_bom','art_kan','chr'],
  f_a2:['per','ara','kav_ori','gen_ori','ind','sep','kav_ind','gen_ind','ele','kav_afr','gen_hab','kav_jp','gen_jp','kam','bog_ori','man','gen_azt','gen_ink'],
  obj_b:['m_hafen_med','m_hafen_nord','m_hafen_ori','m_hafen_asia','m_stern','m_burg','s_sampan','sg_leiter','sg_onager','sg_turm','ff_zelt_rom','ff_zelt_ma','ff_zelt_ori','ff_jurte','ff_feuer','m_fahnenmast','m_geruest','m_grabhuegel','m_ruine','m_bruecke_holz','m_bruecke_stein','t_schaf','t_rind','t_pferd','t_kamel','t_lama','t_hirsch','v_ochsenkarren','v_kutsche','sg_ramme','sg_trebuchet']},MDL_OF={},MDL_ST={};
// Schiffe je Epoche/Kultur (Moritz' Modelle; Bug +Z). Drehversatz je Modell, falls eines rückwärts fährt
const SHIP_RY={};
function shipOf(f,e){try{const cu=f&&S&&S.fac[f]?facCul(f):'',pid=f?facPid(f)||'':'',ug=f?unitCulGroup(f,e):null,y=S?S.year:-500;
    if(/osman/i.test(pid)&&e>=2)return's_galeere_osm';if(cu==='chinesisch'||cu==='koreanisch')return's_dschunke';if(cu==='japanisch')return's_atakebune';
    if(cu==='indigen'){const fa=figAmer(f);return fa==='ink'?'s_balsa':fa==='pla'?'s_kanu_nord':'s_kanu_azt2';}if(cu==='afrikanisch')return's_einbaum_mali2';
    if(cu==='habescha'||ug==='orient'||ug==='pers'||ug==='indien'||cu==='suedostasiatisch')return e>=1?'s_dhau':'s_triere';
    if(e===0)return's_triere';if(e===1)return['nordisch','germanisch','britisch','keltisch','slawisch','baltisch'].includes(cu)?'s_langschiff':'s_triere';
    return y>=1700?'s_linienschiff':y>=1550?'s_galeone':y>=1450?'s_karavelle':'s_kogge';}catch(er){return null;}}
// Schiffsmodell auf die Größe des bisherigen Schiffs bringen (Länge entlang Z), rote Segel/Wimpel in Reichsfarbe
const SHIPG={};function shipGeo(id,SG){if(!id||!mdlNeed(id))return null;const k=id+'|'+SG.b.uuid;if(SHIPG[k])return SHIPG[k];const M=MDL[id];SG.b.computeBoundingBox();const bb=SG.b.boundingBox,L=(bb.max.z-bb.min.z)*0.85;
  let mz=0;for(const g of M)for(let i=2;i<g.p.length;i+=3)mz=Math.max(mz,Math.abs(g.p[i]));const s=L/(2*mz||1),ry=SHIP_RY[id]||0,co=Math.cos(ry),si=Math.sin(ry);
  const mk=g=>{const G=new THREE.BufferGeometry(),p=new Float32Array(g.p.length),n=new Float32Array(g.n.length);for(let i=0;i<p.length;i+=3){const x=g.p[i],z=g.p[i+2];p[i]=(x*co+z*si)*s;p[i+1]=g.p[i+1]*s+bb.min.y;p[i+2]=(-x*si+z*co)*s;n[i]=g.n[i]*co+g.n[i+2]*si;n[i+1]=g.n[i+1];n[i+2]=-g.n[i]*si+g.n[i+2]*co;}
    G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(n,3));G.setAttribute('color',new THREE.BufferAttribute(g.c,3));G.computeBoundingSphere();return G;};
  return SHIPG[k]={b:mk(M[0]),f:mk(M[1])};}
// Stadtbausätze je Kultur und Pflanzen je Klima (Moritz' Modelle); fehlende Teile ergänzt PCC_FB bzw. bleiben prozedural
MDL_PK.c_kit=['afrika_haus_klein','afrika_haus_gross','afrika_tempel','afrika_mauer','anden_haus_klein','anden_haus_gross','anden_tempel','anden_mauer','indien_haus_klein','indien_haus_gross','indien_tempel','indien_mauer','meso_haus_klein','meso_haus_gross','meso_tempel','meso_mauer','nordam_haus_klein','nordam_haus_gross','nordam_tempel','nordam_mauer','orient_haus_klein','orient_tempel','orient_mauer','ostasien_cn_haus_klein','ostasien_cn_haus_gross','ostasien_cn_tempel','ostasien_cn_mauer','ostasien_jp_haus_klein','ostasien_jp_haus_gross','ostasien_jp_tempel','ostasien_jp_mauer','steppe_haus_klein','steppe_haus_gross','steppe_tempel','steppe_mauer','suedost_haus_klein','suedost_haus_gross','suedost_tempel','suedost_mauer'];MDL_PK.veg=['veg_bambus','veg_baobab','veg_dattelpalmen','veg_dschungelbaum','veg_kirschbaum','veg_kokospalme','veg_milpa','veg_reisterrasse','veg_saguaro'];MDL_PK.c_eu=['eu_ant_haus','eu_ant_villa','eu_ant_tempel','eu_ant_mauer','eu_ma_haus','eu_ma_buerger','eu_ma_kirche','eu_ma_mauer','eu_nz_haus','eu_nz_palais','eu_nz_kirche','eu_nz_bastion','nord_haus','nord_halle','nord_kirche','nord_palisade'];MDL_PK.veg_eu=['veg_eiche','veg_buche','veg_tanne','veg_birke','veg_olive','veg_zypresse','veg_weinberg','veg_getreide','n_fels_a','n_fels_b','n_fels_c'];
// v203 (W2 Paket B): Stadtbausatz England (angelsächsisch und Danelag), Vertexfarben; dane_haus_gross seit v210 im Paket (PCC_FB bleibt Rückfall)
MDL_PK.c_en=['angel_haus_klein','angel_haus_gross','angel_halle','angel_kirche','angel_kloster','angel_mauer','angel_markt','dane_haus_klein','dane_lager','dane_markt','dane_mauer','dane_haus_gross'];
for(const pk in MDL_PK)for(const id of MDL_PK[pk])MDL_OF[id]=pk;
// Einfache Schiffe (Hintergrund, Handel, Hafen, Fischer): neues Modell vereinfacht, sonst bisheriges Schiff
const SHIPLO={};function shipIdFor(f,e){try{if(!S||GFX.q==='leicht')return null;return shipOf(f&&S.fac[f]?f:S.player,e);}catch(er){return null;}}
function shipLoKey(e,f,id){id=id||shipIdFor(f,e);return(id&&MDL[id]?id:'-')+'|'+e;}
function shipLoGeo(e,f,id){const SG=SHIPLIB.get(e,true);id=id||shipIdFor(f,e);if(!id||!mdlNeed(id))return SG.b;const k=id+'|'+e;if(SHIPLO[k])return SHIPLO[k];
  try{const G=shipGeo(id,SG);if(!G)return SG.b;const m=mergeGeo([[G.b,0,0,0],[G.f,0,0,0]]);m.computeBoundingBox();const bb=m.boundingBox,cs=Math.max(bb.max.z-bb.min.z,0.001)/(id.startsWith('s_fischer')?80:64),o=vclust(m,cs);m.dispose();o.computeBoundingSphere();return SHIPLO[k]=o;}catch(er){console.warn('Schiff einfach',er);return SG.b;}}
let MDL_REQ=false;
function mdlParse(buf){const h=new Uint32Array(buf,0,2),out=[];let o=8;for(const[nt,fac]of[[h[0],0],[h[1],1]]){const nv=nt*3,P=new Int16Array(buf.slice(o,o+nv*6));o+=nv*6;const N=new Int8Array(buf,o,nv*3);o+=nv*3;const C=new Uint8Array(buf,o,nv*3);o+=nv*3;
    const p=new Float32Array(nv*3),n=new Float32Array(nv*3),c=new Float32Array(nv*3);for(let i=0;i<nv*3;i++){p[i]=P[i]/16000;n[i]=N[i]/127;c[i]=C[i]/255;}out.push({p,n,c});}return out;}
// Nachbesserungen einzelner PC-Modelle (Audit 3D, 26.10.): Farbe dämpfen/aufhellen (s/l/g), Drehung um y (ry), Bodenplatte versenken (sink, Modelleinheiten), drop = Modell nicht verwenden (Ersatz prozedural)
const MDL_FIX={m_hafen_med:{dd:[0.045,0.15],g:0.8,lift:0.24},m_hafen_ori:{dd:[0.045,0.15],g:0.8,lift:0.24},m_hafen_asia:{dd:[0.045,0.15],g:0.8,lift:0.24},m_hafen_nord:{dd:[0.045,0.15],g:0.8,lift:0.24},pla:{s:0.75,l:0.95},meso_tempel:{s:0.38,l:0.84},ger:{g:0.62,ry:Math.PI/2},gen_azt:{g:0.62},
  w_akademie:{sink:0.093},w_amphitheater:{sink:0.069},w_basilika:{sink:0.059},w_bibliothek:{sink:0.138},w_kathedrale:{sink:0.034},w_universitas:{sink:0.064},w_arsenal:{sink:0.087},w_triumph:{sink:0.059},w_boerse:{sink:0.05},
  lmk_stelen:{sink:0.07},lmk_lalibela:{sink:0.077},lmk_djenne:{sink:0.069},lmk_hagia:{sink:0.102},lmk_alhambra:{sink:0.113},lmk_kolosseum:{sink:0.086},lmk_parthenon:{sink:0.105},lmk_kaiserburg:{sink:0.048},lmk_stadtschloss:{sink:0.064},lmk_templomayor:{sink:0.037},lmk_angkor:{sink:0.085},lmk_himeji:{sink:0.073},lmk_taj:{sink:0.079,s:0.55,lift:0.68}};
// Antikes Geschütz (Torsionsballiste) aus Grundkörpern – das PC-Modell art_ant war misslungen (sah aus wie eine Spinne). Format wie mdlParse: [Modell, Reichsfarbteile], Höhe 1, Schussrichtung +z
function ballisteMdl(){const L=[],F=[],box=PG.box,cyl=new THREE.CylinderGeometry(1,1,1,7),V=(x,y,z)=>new THREE.Vector3(x,y,z),one=V(0,1,0);
  const teil=(A,geo,pos,sc,col,q)=>A.push({geo,m:new THREE.Matrix4().compose(pos,q||new THREE.Quaternion(),sc),col:new THREE.Color(col)});
  const b=(x,y,z,sx,sy,sz,col,A)=>teil(A||L,box,V(x,y,z),V(sx,sy,sz),col);
  const st=(a,c,r,col)=>{const d=c.clone().sub(a),l=d.length();teil(L,cyl,a.clone().add(c).multiplyScalar(0.5),V(r,l,r),col,new THREE.Quaternion().setFromUnitVectors(one,d.normalize()));};
  const HOLZ='#8a5d32',DUNKEL='#63411f',EISEN='#5b5a57',BRONZE='#b08a45',SEIL='#d8c59a';
  // Gestell: Säule auf Dreibein mit Querfüßen
  st(V(0,0.02,0),V(0,0.56,0),0.085,HOLZ);for(const a of[0.4,2.75,4.7]){const x=Math.sin(a)*0.52,z=Math.cos(a)*0.52;st(V(x,0.03,z),V(0,0.4,0),0.052,DUNKEL);b(x,0.03,z,0.17,0.06,0.17,DUNKEL);}
  b(0,0.58,0,0.2,0.08,0.2,BRONZE);
  // Schlitten mit Rinne, leicht nach vorn ansteigend
  st(V(0,0.6,-0.78),V(0,0.72,0.66),0.082,HOLZ);st(V(0,0.69,-0.74),V(0,0.82,0.74),0.028,DUNKEL);
  // Spannrahmen vorn mit zwei Sehnenbündeln
  b(0,0.6,0.46,0.8,0.09,0.17,HOLZ);b(0,0.96,0.46,0.8,0.09,0.17,HOLZ);for(const x of[-0.37,-0.11,0.11,0.37])b(x,0.78,0.46,0.07,0.34,0.14,DUNKEL);
  for(const sx of[-0.24,0.24]){st(V(sx,0.62,0.46),V(sx,0.95,0.46),0.085,SEIL);for(const y of[0.54,1.0])st(V(sx,y,0.46),V(sx,y+0.035,0.46),0.11,BRONZE);
    const k=Math.sign(sx),ende=V(k*0.88,0.79,0.14);st(V(sx,0.79,0.46),ende,0.045,DUNKEL);st(ende,V(0,0.8,-0.34),0.014,SEIL);}
  // Bolzen, Winde mit Speichen am Ende
  st(V(0,0.79,-0.34),V(0,0.87,0.86),0.024,HOLZ);teil(L,new THREE.ConeGeometry(1,1,6),V(0,0.882,0.94),V(0.055,0.17,0.055),EISEN,new THREE.Quaternion().setFromUnitVectors(one,V(0,0.066,1).normalize()));
  st(V(-0.24,0.6,-0.72),V(0.24,0.6,-0.72),0.06,HOLZ);for(const sx of[-0.24,0.24])for(let k=0;k<4;k++){const a=k*Math.PI/4;st(V(sx,0.6+Math.cos(a)*0.17,-0.72+Math.sin(a)*0.17),V(sx,0.6-Math.cos(a)*0.17,-0.72-Math.sin(a)*0.17),0.018,DUNKEL);}
  // Vorrat an Bolzen im Gestell
  for(let i=0;i<4;i++){const x=0.5+i*0.07;st(V(x,0.035,-0.55),V(x,0.035,0.2),0.02,HOLZ);b(x,0.035,0.24,0.04,0.04,0.07,EISEN);}
  // Schutzblech und Tuch in Reichsfarbe
  for(const sx of[-0.44,0.44]){b(sx,0.78,0.52,0.13,0.4,0.035,'#ffffff',F);}b(0,1.04,0.46,0.34,0.06,0.2,'#ffffff',F);
  return[L,F].map(A=>{const g=mergeParts(A);return{p:g.attributes.position.array,n:g.attributes.normal.array,c:g.attributes.color.array};});}
function mdlFix(id,M){if(id==='art_ant')return ballisteMdl();const f=MDL_FIX[id];if(!f||!M)return M;if(f.drop)return null;const c=new THREE.Color(),hs={h:0,s:0,l:0},co=Math.cos(f.ry||0),si=Math.sin(f.ry||0);
  const kp=(g,ok)=>{const keep=[];for(let t=0;t<g.p.length;t+=9)if(ok(t))keep.push(t);if(keep.length*9<g.p.length){const p=new Float32Array(keep.length*9),n=new Float32Array(keep.length*9),cc=new Float32Array(keep.length*9);keep.forEach((t,k)=>{p.set(g.p.subarray(t,t+9),k*9);n.set(g.n.subarray(t,t+9),k*9);cc.set(g.c.subarray(t,t+9),k*9);});g.p=p;g.n=n;g.c=cc;}};
  // v197: lift entsättigt dunkle Flächen (sonst bunte Dreiecke am Hafen, iPad-Test 28.10.)
  // v181 Optik: dd=[yMax,lMax] – dunkle Bodenplatte (TRELLIS-Häfen: schwarze Wasserplatte/Unterseite) entfällt; lift = Helligkeits-Boden für fast schwarze Flächen
  if(f.dd)for(const g of M){const L=v=>(Math.max(g.c[v],g.c[v+1],g.c[v+2])+Math.min(g.c[v],g.c[v+1],g.c[v+2]))/2;kp(g,t=>Math.max(g.p[t+1],g.p[t+4],g.p[t+7])>=f.dd[0]||(L(t)+L(t+3)+L(t+6))/3>=f.dd[1]);}
  for(const g of M){if(f.s!=null||f.l!=null||f.g!=null||f.lift)for(let i=0;i<g.c.length;i+=3){c.setRGB(g.c[i],g.c[i+1],g.c[i+2]);c.getHSL(hs);let l=hs.l;if(f.g)l=Math.pow(l,f.g);if(f.lift&&l<f.lift){hs.s*=l/f.lift;l+=(f.lift-l)*0.7;}if(f.l!=null)l*=f.l;c.setHSL(hs.h,Math.min(1,hs.s*(f.s==null?1:f.s)),Math.min(1,l));g.c[i]=c.r;g.c[i+1]=c.g;g.c[i+2]=c.b;}
    if(f.ry)for(let i=0;i<g.p.length;i+=3){const x=g.p[i],z=g.p[i+2],nx=g.n[i],nz=g.n[i+2];g.p[i]=x*co+z*si;g.p[i+2]=-x*si+z*co;g.n[i]=nx*co+nz*si;g.n[i+2]=-nx*si+nz*co;}
    if(f.sink){for(let i=1;i<g.p.length;i+=3)g.p[i]-=f.sink;
      // Sockelplatte: Dreiecke, die nach dem Versenken ganz auf/unter Bodenhöhe liegen, entfallen (Boden der Karte scheint durch)
      const keep=[];for(let t=0;t<g.p.length;t+=9)if(Math.max(g.p[t+1],g.p[t+4],g.p[t+7])>0.015)keep.push(t);
      if(keep.length*9<g.p.length){const p=new Float32Array(keep.length*9),n=new Float32Array(keep.length*9),cc=new Float32Array(keep.length*9);keep.forEach((t,k)=>{p.set(g.p.subarray(t,t+9),k*9);n.set(g.n.subarray(t,t+9),k*9);cc.set(g.c.subarray(t,t+9),k*9);});g.p=p;g.n=n;g.c=cc;}}}
  return M;}
// Lädt das Paket eines Modells bei Bedarf; true, wenn das Modell schon da ist
function mdlNeed(id){if(!id)return false;if(MDL[id])return true;if(GFX.q==='leicht'||typeof fetch==='undefined')return false;const pk=MDL_OF[id];if(!pk||MDL_ST[pk])return false;MDL_ST[pk]=1;
  fetch('models/'+pk+'.json').then(r=>r.ok?r.json():null).then(j=>{if(!j){MDL_ST[pk]=3;return;}for(const k in j){try{const s=atob(j[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);MDL[k]=mdlFix(k,mdlParse(u.buffer));if(!MDL[k])delete MDL[k];}catch(e){console.warn('Modell',k,e);}}MDL_ST[pk]=2;mdlRefresh(pk);})
    .catch(e=>{MDL_ST[pk]=3;console.warn('Modellpaket',pk,e);});return false;}
function mdlRefresh(pk){if(pk==='obj_b'||pk==='f_a2'){try{lifeModels();PORTSIG='';if(S){syncPorts();syncMarks();}CITY.forEach(c=>{c.psig='';c.ksig2='';});if(S)syncCities();TRG.traverse(o=>{if(o.isMesh&&o.geometry===VCARTG)o.geometry=vcartGeo();});}catch(e){console.warn('Objekte',e);}needRender=3;if(pk!=='f_a2')return;}if(pk==='s_all'){try{if(S){for(const[id,t]of FLT){scene.remove(t.g);try{t.chip.remove();}catch(e){}FLT.delete(id);}syncFleets();}}catch(e){console.warn('Schiffe',e);}needRender=3;return;}if(pk[0]==='f'){for(const h in HMAP){if(HMAP[h].fid){HMAP[h].b.dispose();HMAP[h].f.dispose();}delete HMAP[h];}for(const a in AGEO){AGEO[a].b.dispose();AGEO[a].f.dispose();delete AGEO[a];}for(const t of TOK.values())t.mk=null;try{if(S)syncTokens();}catch(e){}}
  else if(pk==='veg'||pk==='veg_eu'){try{vegPcApply();}catch(e){console.warn('Pflanzen',e);}}
  else{try{for(const e in KIT)pcKit(KIT[e]);CITY.forEach(c=>{c.sig='';c.ksig='';});if(S)syncCities();if(pk==='c_kit'||pk==='c_eu')vegHouseApply();}catch(e){console.warn('Großbauten',e);}}needRender=3;}
function mdlLoad(){MDL_REQ=true;}
const MSTAT={},OBJMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function mdlStat(id,H,W,ry){const k=id+'|'+(H||0)+'|'+(W||0)+'|'+(ry||0);if(MSTAT[k])return MSTAT[k];if(GFX.q==='leicht'||!mdlNeed(id))return null;const M=MDL[id];
  let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const g of M)for(let i=0;i<g.p.length;i+=3){const x=g.p[i],y=g.p[i+1],z=g.p[i+2];if(y<y0)y0=y;if(y>y1)y1=y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
  const s=W?W/Math.max(x1-x0,z1-z0,1e-6):H/Math.max(y1-y0,1e-6),cx=(x0+x1)/2,cz=(z0+z1)/2,co=Math.cos(ry||0),si=Math.sin(ry||0);let n=0;for(const g of M)n+=g.p.length;
  const P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);let o=0;
  for(const g of M){for(let i=0;i<g.p.length;i+=3){const x=(g.p[i]-cx)*s,z=(g.p[i+2]-cz)*s;P[o+i]=x*co+z*si;P[o+i+1]=(g.p[i+1]-y0)*s;P[o+i+2]=-x*si+z*co;const nx=g.n[i],nz=g.n[i+2];N[o+i]=nx*co+nz*si;N[o+i+1]=g.n[i+1];N[o+i+2]=-nx*si+nz*co;C[o+i]=g.c[i];C[o+i+1]=g.c[i+1];C[o+i+2]=g.c[i+2];}o+=g.p.length;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.computeBoundingSphere();return MSTAT[k]=G;}
// Kartenleben: Tiere, Karren und Menschen als Modelle (sobald geladen)
const LIFE_MDL={sheep:['t_schaf',0.58],cow:['t_rind',0.78],horse:['t_pferd',1.12],camel:['t_kamel',1.35],llama:['t_lama',1.15],deer:['t_hirsch',1.05],cart:['v_ochsenkarren',0.85],};
function lifeModels(){try{if(typeof LIFE==='undefined'||!LIFE.IM||GFX.q==='leicht')return;for(const k in LIFE_MDL){const[id,H]=LIFE_MDL[k],m=LIFE.IM[k];if(!m||m.userData.mdl===id)continue;const G=mdlStat(id,H,0,id==='v_ochsenkarren'?0:Math.PI/2);if(G){m.geometry=G;m.userData.mdl=id;}}}catch(e){console.warn('Kartenleben',e);}}
// Handelskarren
// v181 Optik: Karrenmodell zeigt roh schon mit den Ochsen nach +x (wie VCARTG) – keine Vierteldrehung wie bei den Tieren (fuhr seitwärts)
function vcartGeo(){return mdlStat('v_ochsenkarren',0,0.115,0)||VCARTG;}
function objPreload(){if(GFX.q==='leicht')return;for(const id of['t_schaf'])mdlNeed(id);}
// Figur je Kultur und Epoche (Moritz' Zuordnung); null = bisherige Figur
const FIG_EU=new Set(['latein','griechisch','germanisch','keltisch','nordisch','britisch','iberisch','slawisch','thrakisch','baltisch','ungarisch','italisch','punisch']);
function figAmer(f){try{const c=capitalOf(f),d=c!=null?PROV_DEF[c]:null,pid=facPid(f)||'';if(/maya|tikal|calakmul|yucat|quiche|mayap/i.test(pid)||d&&/yucat|maya/i.test((d.reg||'')+(d.id||'')))return'may';
    if(/inka|inca|chimu|colla|chanka|quitu|tiwanaku|moche|wari/i.test(pid)||d&&['anden','peru','chile_r','neugranada'].includes(d.reg))return'ink';
    if(d&&(d.lat>24||d.reg==='westen'))return'pla';return'jag';}catch(e){return'jag';}}
function figOf(f){const e=ep(),cu=facCul(f),pid=facPid(f)||'',ug=unitCulGroup(f,e),y=S?S.year:-300,osm=/osman/i.test(pid)&&e>=2;let s=null,c=null,g=null,a=null,art=null;
  const BARB=['keltisch','germanisch','britisch','iberisch','thrakisch','slawisch','baltisch','nordisch','ungarisch'],eu=cu==='latein'||cu==='griechisch'||cu==='italisch'||BARB.includes(cu)||FIG_EU.has(cu),orient=osm||ug==='orient'||cu==='arabisch'||cu==='berber'||cu==='persisch';
  // Fußvolk
  if(osm)s='jan';
  else if(cu==='indigen')s=figAmer(f);
  else if(cu==='afrikanisch'||cu==='habescha')s='hab';
  else if(cu==='japanisch')s=e<=2?'sam':'jpa';
  else if(cu==='chinesisch')s=y>=1644?'man':'cn';
  else if(cu==='koreanisch')s='kor';
  else if(cu==='suedostasiatisch')s='khm';
  else if(cu==='steppe')s='mon';
  else if(cu==='persisch')s=e<=2?'per':'jan';
  else if(cu==='indisch')s=e<=2||y<1700?'ind':'sep';
  else if(cu==='arabisch'||cu==='berber')s=e<=2?'ara':'jan';
  else if(cu==='punisch')s=e<=1?'pun':'ara';
  else if(ug==='orient')s=e<=1?'per':e===2?'ara':'jan';
  else if(cu==='latein'||cu==='italisch')s=e<=1?'leg':e===2?'kni':'mus';
  else if(cu==='griechisch')s=e===0?'hop':e<=2?'byz':'mus';
  else if(cu==='nordisch')s=e===0?'ger':e<=2?'vik':'mus';
  else if(['keltisch','britisch','iberisch','thrakisch'].includes(cu))s=e<=1?'kel':e===2?'kni':'mus';
  else if(['germanisch','slawisch','baltisch','ungarisch'].includes(cu))s=e<=1?'ger':e===2?'kni':'mus';
  else s=e===0?'hop':e===1?'leg':e===2?'kni':'mus';
  // Reiter
  if(cu==='chinesisch'||cu==='koreanisch'||cu==='suedostasiatisch')c='cnr';
  else if(cu==='steppe')c='mon';
  else if(cu==='japanisch')c='kav_jp';
  else if(cu==='indigen')c=s==='pla'?'pla':null;// Mesoamerika und Anden ohne Pferde
  else if(cu==='afrikanisch'||cu==='habescha')c='kav_afr';
  else if(cu==='indisch')c='kav_ind';
  else if(orient)c='kav_ori';
  else if(eu)c=e<=1?(BARB.includes(cu)?'kav_bar':'kav_ant'):e===2?'kav_rit':'kav_kur';
  else c=e<=1?'kav_ant':e===2?'kav_rit':'kav_kur';
  // Feldherr (beritten, Amerika zu Fuß)
  if(cu==='chinesisch'||cu==='koreanisch'||cu==='suedostasiatisch')g='cnr';
  else if(cu==='steppe')g='mon';
  else if(cu==='japanisch')g='gen_jp';
  else if(cu==='indigen')g=s==='pla'?'pla':s==='ink'?'gen_ink':'gen_azt';
  else if(cu==='afrikanisch'||cu==='habescha')g='gen_hab';
  else if(cu==='indisch')g='gen_ind';
  else if(orient)g='gen_ori';
  else if(e<=1)g=BARB.includes(cu)?'gen_bar':'gen';
  else g=e===2?'gen_rit':e===3?'gen_fnz':'gen_nap';
  // Fernkämpfer
  if(['chinesisch','koreanisch','japanisch','suedostasiatisch','steppe','indigen','afrikanisch','habescha'].includes(cu)||e>=3)a=s;
  else if(orient||cu==='indisch')a='bog_ori';
  else a=e<=1?'bog_ant':'bog_ma';
  // Geschütze (erst ab Pulverzeit sichtbar; antike Torsionsgeschütze vorerst ohne Modell)
  if(e>=3)art='art_kan';else if(e===2&&y>=1350)art='art_bom';
  return{s,c,g,a,art,ele:'ele',kam:'kam',chr:'chr'};}

function mdlFit(M,P,fh,ry,Ha){P.b.computeBoundingBox();const bb=P.b.boundingBox,H=Ha||(bb.max.y-bb.min.y)*(fh||0.64),cx=(bb.max.x+bb.min.x)/2,cz=(bb.max.z+bb.min.z)/2,co=Math.cos(ry||0),si=Math.sin(ry||0),mk=g=>{const G=new THREE.BufferGeometry(),p=g.p.slice(),n=g.n.slice();for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2];p[i]=(x*co+z*si)*H+cx;p[i+1]=p[i+1]*H+bb.min.y;p[i+2]=(-x*si+z*co)*H+cz;const nx=n[i],nz=n[i+2];n[i]=nx*co+nz*si;n[i+2]=-nx*si+nz*co;}
    G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(n,3));G.setAttribute('color',new THREE.BufferAttribute(g.c,3));return G;};return{b:mk(M[0]),f:mk(M[1]),mdl:true};}
// feste Höhen (Karteneinheiten je Maßstab 1): Fußfigur wie die bisherige römische Figur, Reiter 1,3-fach
const FIG_H={foot:0.21,rider:0.273},FIG_RY=Math.PI/2;
function heroMapPart0(ty,kind,sc,pv,fs,lo){sc=sc||1;pv=pv|0;const fid=fs?(kind==='g'?fs.g:kind==='c'||kind==='ca'?fs.c:kind==='a'?(fs.a||fs.s):kind==='e'?fs.ele:kind==='k'?fs.kam:kind==='t'?fs.art:kind==='w'?fs.chr:fs.s):null,fok=fid&&GFX.q!=='leicht'&&mdlNeed(fid);lo=!!(lo&&fok);const k=ty+'|'+kind+'|'+ep()+'|'+sc+'|'+pv+(fok?'|'+fid:'')+(lo?'|L':'');if(HMAP[k])return HMAP[k];const t1=ty,t0=t1==='ko'?'kn':t1==='eo'?'em':t1==='ind'||t1==='afr'||t1==='ara'||t1==='hin'?'barb':t1,o={type:t0,lo:true,F:0.5,pose:pv,shield:'#d8d8d8',orient:t1==='ko'||t1==='eo',archer:kind==='a'};let r;
  if(kind==='g'&&t1==='ind'){r=buildHero(Object.assign({},o,{pose:1,genCloak:true,cloak:'#8a2a22',crest:'#c0302a',archer:false}));}else if(kind==='g'){r=buildCav(Object.assign({},o,{genPose:true,genCloak:true,cloak:'#8a2a22',crest:'#c0302a',archer:false}));}else if(kind==='c'||kind==='ca'){r=buildCav(Object.assign({},o,{archer:kind==='ca'},kind==='ca'?{caparison:false}:{}));}else r=buildHero(o);
  const S=0.094*sc;const P=heroBake(r,S,{ao:true,coat:(kind==='g'&&t1!=='ind')||kind==='c'||kind==='ca'?'#5a3a24':null,tex:true,cs:kind==='g'?0.0016:0.0022});if(ty==='ind')try{indLook(P,kind);}catch(e){console.warn('Neue Welt',e);}else if(CULT_LOOK[ty])try{cultLook(P,ty);}catch(e){console.warn('Volk',e);}
  if(fok)try{const rid=MDL_RIDER.has(fid),Q=mdlFit(MDL[fid],P,0,FIG_RY,(FIG_HX[fid]||(rid?FIG_H.rider:FIG_H.foot))*sc);P.b.dispose();P.f.dispose();P.b=Q.b;P.f=Q.f;if(lo){const cs=(FIG_HX[fid]||(rid?FIG_H.rider:FIG_H.foot))*sc/16,b2=vclust(Q.b,cs),f2=vclust(Q.f,cs);Q.b.dispose();Q.f.dispose();P.b=b2;P.f=f2;}P.bb=null;P.mdl=true;P.fid=fid;if(rid)P.horse=true;}catch(e){console.warn('Detailfigur',e);}
  if(kind==='b'){// Fahnenträger: Stange und Tuch (Tuch in Reichsfarbe)
    const pole=new THREE.CylinderGeometry(0.0022,0.0022,0.36,5);pole.translate(0.012,0.18,-0.03);const pc=new Float32Array(pole.toNonIndexed().attributes.position.count*3).fill(0.35);const pn=pole.toNonIndexed();pn.setAttribute('color',new THREE.BufferAttribute(pc,3));pn.deleteAttribute('uv');
    const cl=new THREE.PlaneGeometry(0.07,0.1,4,2);const cp=cl.attributes.position;for(let i=0;i<cp.count;i++){const u=cp.getX(i)/0.07+0.5;cp.setZ(i,Math.sin(u*3.2)*0.008);}cl.translate(0.035,0,0);cl.rotateY(Math.PI/2);cl.translate(0.012,0.3,-0.03);const cn=cl.toNonIndexed();cn.computeVertexNormals();cn.deleteAttribute('uv');cn.setAttribute('color',new THREE.BufferAttribute(new Float32Array(cn.attributes.position.count*3).fill(1),3));
    const cn2=cn.clone();const pp=cn2.attributes.position;for(let i=0;i<pp.count;i+=3){for(const a of['position','normal','color']){const A=cn2.attributes[a];const x=A.getX(i+1),y=A.getY(i+1),z=A.getZ(i+1);A.setXYZ(i+1,A.getX(i+2),A.getY(i+2),A.getZ(i+2));A.setXYZ(i+2,x,y,z);}}cn2.computeVertexNormals();
    P.b=mergeGeo([[P.b,0,0,0],[pn,0,0,0]]);P.f=mergeGeo([[P.f,0,0,0],[cn,0,0,0],[cn2,0,0,0]]);}
  P.horse=P.horse||(kind==='g'&&t1!=='ind')||kind==='c'||kind==='ca';return HMAP[k]=P;}
const FIGK_CV=(()=>{const c=document.createElement('canvas');c.width=c.height=1;return c;})();function heroMapPart(){const a=FIGKLEIN;FIGKLEIN=FIGK_CV;try{return heroMapPart0.apply(null,arguments);}finally{FIGKLEIN=a;}}
const MDL_RIDER=new Set(['cnr','mon','pla','gen','kav_rit','kav_kur','kav_ant','kav_bar','kav_ori','kav_ind','kav_afr','kav_jp','gen_rit','gen_fnz','gen_nap','gen_bar','gen_ori','gen_ind','gen_hab','gen_jp','kam','ele','chr']);
// Sonderhöhen (Modelle sind auf Höhe 1 normiert): Elefant größer, Geschütze niedrig
const FIG_HX={ele:0.36,kam:0.3,chr:0.22,art_kan:0.15,art_bom:0.14,art_ant:0.15,p_bauer:0.17,p_volk:0.17};
function armyGeoX(ty,n,na,nc,ca,fs,lo,xs){nc=nc||0;xs=xs||{};const fk=fs?[fs.s,fs.c,fs.g,fs.a].map(x=>x&&MDL[x]?x:'-').join(','):'',xk=['e','k','t','w'].map(q=>xs[q]|0).join(''),k='X'+ep()+ty+n+'_'+na+'_'+nc+(ca?'a':'')+fk+(lo?'L':'')+xk;if(AGEO[k])return AGEO[k];const u=ARMY_SC,cx=1.4,B=[],Fp=[];
  const SH=[];const put=(P,x,y,ry,kind,ph,sc)=>{B.push([P.b,(cx+x)*u,-y*u,ry,kind,ph,sc||1]);Fp.push([P.f,(cx+x)*u,-y*u,ry,kind,ph,sc||1]);try{if(!P.bb){P.b.computeBoundingBox();P.bb=P.b.boundingBox;}const bb=P.bb;SH.push([(cx+x)*u,-y*u,bb.max.y,bb.max.x-bb.min.x,P.horse?1:0]);}catch(e){}};
  // Feldherr groß vorn, Fahnenträger und wenige, größere Soldaten dahinter
  const GS=1.4,TS=1.15;put(heroMapPart(ty,'g',GS,0,fs,lo),0.3,0,0,1,0,GS);if(!lo)put(heroMapPart(ty,'b',TS,0,fs),-1.0,1.55,0,0,1.9,TS);
  const RS=nc>=n?[0,1,2,3,4,5]:[0,1,5];let rc=0;
  for(let k=0;k<n;k++){const f=FORM[k];const rider=RS.includes(k)&&rc<nc&&k<n-na;if(rider)rc++;put(heroMapPart(ty,rider?(ca?'ca':'c'):k>=n-na?'a':'s',TS,k%4,fs,lo),f[0]*TS-0.35+((k*37)%7-3)*0.03,f[1]*TS,((k*13)%5-2)*0.06,0,(k*2.39+0.7)%6.283,TS);}
  // Elefanten (rechts), Kamelreiter (links), Streitwagen (vorn rechts), Geschütze (hinten)
  if(fs&&!lo){for(let k=0;k<(xs.e|0);k++)put(heroMapPart(ty,'e',TS,0,fs),2.3+k*1.2,-0.4+k*1.6,0.1,1,k*1.7,TS);
    for(let k=0;k<(xs.k|0);k++)put(heroMapPart(ty,'k',TS,0,fs),-1.6-k*1.0,2.0+k*1.1,-0.1,1,k*2.1+0.5,TS);
    for(let k=0;k<(xs.w|0);k++)put(heroMapPart(ty,'w',TS,0,fs),2.0+k*1.3,1.9,0,1,k*1.3,TS);
    for(let k=0;k<(xs.t|0);k++)put(heroMapPart(ty,'t',TS,0,fs),-2.2-k*1.2,-0.6+k*1.4,0,2,0,TS);}
  const gb=mergeGeo(B),gf=mergeGeo(Fp);gb.setAttribute('aw',armyAW(B));gf.setAttribute('aw',armyAW(Fp));gb.setAttribute('aw2',armyArm(B));gf.setAttribute('aw2',armyArm(Fp));return AGEO[k]={b:gb,f:gf,sh:figShadowGeo(SH)};}
// Armschwung beim Marschieren: Arme und Schild gegengleich zum Bein derselben Seite
function armyArm(parts){let n=0;for(const p of parts)n+=p[0].attributes.position.count;const W=new Float32Array(n*2),u=ARMY_SC;let o=0;
  for(const[g,,,,kind,,sc]of parts){const pa=g.attributes.position,q=u*(sc||1);if(kind===0)for(let i=0;i<pa.count;i++){const y=pa.getY(i)/q,z=pa.getZ(i)/q;if(Math.abs(z)>0.22&&y>0.75&&y<1.6){W[(o+i)*2]=z>0?1:-1;W[(o+i)*2+1]=Math.min(1,(1.6-y)/0.8)*q;}}o+=pa.count;}
  return new THREE.BufferAttribute(W,2);}
// Weiche Figurenschatten: je Figur ein Viereck in Sonnenrichtung (2 Dreiecke je Figur), neu ausgerichtet nur wenn sich das Heer dreht
function figShadowGeo(L){if(!L.length)return null;const n=L.length,g=new THREE.BufferGeometry(),I=[],UV=new Float32Array(n*8);
  for(let k=0;k<n;k++){I.push(k*4,k*4+2,k*4+1,k*4,k*4+3,k*4+2);UV.set([0,0,1,0,1,1,0,1],k*8);}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3));g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setIndex(I);g.userData.L=L;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),50);return g;}
// Kleine Kontaktschatten: Fußsoldat schmale Ellipse leicht von der Sonne weg, Pferd längs zum Pferd
function figShadowLay(g,dx,dz,K){const L=g.userData.L,P=g.attributes.position.array;
  L.forEach(([x,z,h,w,hr],k)=>{let ax,az,Ln,W;if(hr){ax=1;az=0;Ln=Math.min(w,h*0.9)*0.42;W=h*0.09;}else{ax=dx;az=dz;Ln=h*0.11*Math.min(1.3,K);W=h*0.07;}
    const off=h*0.05,cx=x+dx*off,cz=z+dz*off,px=-az,pz=ax,c=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let j=0;j<4;j++){const a=c[j][0]*Ln,b=c[j][1]*W,o=(k*4+j)*3;P[o]=cx+ax*a+px*b;P[o+1]=0.004;P[o+2]=cz+az*a+pz*b;}});g.attributes.position.needsUpdate=true;}
let FIGSHMAT=null;function figShadowMat(){if(FIGSHMAT)return FIGSHMAT;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.55,'rgba(255,255,255,0.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv);
  return FIGSHMAT=new THREE.MeshBasicMaterial({color:'#100b06',alphaMap:t,transparent:true,opacity:0.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});}
function figShadowMesh(G){if(!G||!G.sh)return null;const g=G.sh.clone();g.userData.L=G.sh.userData.L;const m=new THREE.Mesh(g,figShadowMat());m.userData.own=1;m.frustumCulled=false;m.renderOrder=1;const q=new THREE.Quaternion(),v=new THREE.Vector3();let last=null;
  const K=Math.min(2.2,Math.max(0.6,1/Math.tan(Math.asin(Math.min(0.99,SUN.y)))));
  m.onBeforeRender=()=>{if(!m.parent)return;m.parent.getWorldQuaternion(q);v.set(-SUN.x,0,-SUN.z).applyQuaternion(q.invert());v.y=0;v.normalize();const key=Math.round(v.x*200)+','+Math.round(v.z*200);if(key!==last){last=key;figShadowLay(g,v.x,v.z,K);}};
  m.parent=null;{const v0=new THREE.Vector3(-SUN.x,0,-SUN.z).normalize();figShadowLay(g,v0.x,v0.z,K);}return m;}
// Je Ecke: Phase, Bein-Seite (+1/−1), Beingewicht und Oberkörpergewicht (für Schritt und Ausfall)
function armyAW(parts){let n=0;for(const p of parts)n+=p[0].attributes.position.count;const W=new Float32Array(n*4),u=ARMY_SC;let o=0;
  for(const[g,,,,kind,ph,sc]of parts){const pa=g.attributes.position,q=u*(sc||1);
    for(let i=0;i<pa.count;i++){const x=pa.getX(i)/q,y=pa.getY(i)/q,z=pa.getZ(i)/q,j=(o+i)*4;let sg=0,w=0,up=0;
      if(kind===1){if(y<0.8){w=(0.8-y)/0.8;sg=(z>0?1:-1)*(x>0.17?1:-1);}if(y>1.3)up=(y-1.3)/1.2;}
      else{if(y<0.85){w=(0.85-y)/0.85;sg=z>0.04?1:z<-0.04?-1:0;}if(y>1.0)up=(y-1.0)/1.7;}
      W[j]=ph||0;W[j+1]=sg;W[j+2]=w*q;W[j+3]=up*q;}o+=pa.count;}
  return new THREE.BufferAttribute(W,4);}
const AU_T={value:0};
function armyMatPatch(au,fac){return sh=>{sh.uniforms.uT=AU_T;sh.uniforms.uW=au.uW;sh.uniforms.uA=au.uA;sh.uniforms.uU={value:ARMY_SC};sh.uniforms.uFac={value:fac?1:0};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aw;attribute vec2 aw2;uniform float uT;uniform float uW;uniform float uA;uniform float uU;varying vec3 vOP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=transformed/uU;float sp=sin(uT*16.0+aw.x);transformed.x+=uW*0.38*aw.z*aw.y*sp;transformed.y+=uW*0.10*aw.z*max(0.0,sp*aw.y);transformed.x-=uW*0.22*aw2.y*aw2.x*sp;transformed.y+=uW*uU*0.045*abs(sp);transformed.x+=uA*0.55*aw.w;transformed.y-=uA*0.12*aw.w;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;uniform float uFac;float fh3(vec3 p){p=fract(p*0.3183+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float fn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(fh3(i),fh3(i+vec3(1,0,0)),f.x),mix(fh3(i+vec3(0,1,0)),fh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh3(i+vec3(0,0,1)),fh3(i+vec3(1,0,1)),f.x),mix(fh3(i+vec3(0,1,1)),fh3(i+vec3(1,1,1)),f.x),f.y),f.z);}float gMet=0.0;')
    .replace('#include <color_fragment>','#include <color_fragment>\n{vec3 vc=vColor.rgb;float mx=max(max(vc.r,vc.g),vc.b),mn=min(min(vc.r,vc.g),vc.b),sat=(mx-mn)/(mx+0.001);'+
      'float grey=smoothstep(0.42,0.6,mx)*(1.0-smoothstep(0.1,0.22,sat));float brz=smoothstep(0.5,0.62,mx)*smoothstep(0.5,0.62,sat)*step(vc.b,vc.g)*step(vc.g,vc.r)*(1.0-smoothstep(0.82,0.95,vc.g/(vc.r+0.001)));'+
      'gMet=(1.0-uFac)*clamp(grey+brz,0.0,1.0);float n2=fn3(vOP*7.0),n1=fn3(vOP*24.0+3.1);'+
      'diffuseColor.rgb*=mix((0.86+0.2*n2)*(0.93+0.1*n1),0.92+0.12*n2,gMet);'+
      'float dirt=(1.0-smoothstep(0.02,0.5,vOP.y))*(0.55+0.45*n2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.24,0.19,0.13),dirt*0.5);}')
    .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength=0.03+gMet*1.1;')
    .replace('#include <output_fragment>','{float rim=1.0-abs(dot(normal,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*pow(rim,3.0)*0.12;}\n#include <output_fragment>');};}
// Matter Look: Glanzlichter dämpfen, Metall behält etwas Glanz
function matteM(m){if(!m||!m.isMeshPhongMaterial||m.userData.mt)return m;m.userData.mt=1;const c=m.color,met=m.shininess>=45&&(c.r+c.g+c.b>0.45||!!m.map);m.specular.multiplyScalar(met?0.45:0.3);if(!met)m.shininess=Math.max(4,m.shininess*0.8);return m;}
function armyMats(t,f){if(t.am&&t.am.f===f)return t.am;const au={uW:{value:0},uA:{value:0}};
  const b=new THREE.MeshPhongMaterial({vertexColors:true,shininess:42,specular:0x5a5650}),hell=ep()>=3?1.75:1.4;b.color.setRGB(hell,hell*.98,hell*.95);const fm=new THREE.MeshPhongMaterial({vertexColors:true,color:FACTIONS[f]?FACTIONS[f].color:'#888',shininess:14,specular:0x303030});
  b.onBeforeCompile=armyMatPatch(au,false);b.customProgramCacheKey=()=>'armyanim2';fm.onBeforeCompile=armyMatPatch(au,true);fm.customProgramCacheKey=()=>'armyanim2f';
  return t.am={f,b,fm,au};}
// Angriff auf der Karte: Figuren stürmen vor, stoßen zweimal zu, Verteidiger halten dagegen, dann das Ergebnis
function tokAttack(a,ti,cb){const t=a&&TOK.get(a.id);if(REDUCED||!t||!t.mg||!t.am||!CAP[ti]){cb&&cb();return;}
  const c=CAP[ti],p0=t.g.position,dx=c.x-p0.x,dz=c.z-p0.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,reach=Math.min(0.16,L*0.3)/(t.g.scale.x||1)*1.5;
  t.face=Math.atan2(-dz,dx);t.atk=true;const defs=armiesAt(ti).map(x=>TOK.get(x.id)).filter(x=>x&&x.mg&&x.am);
  for(const d of defs)d.face=Math.atan2(-(p0.z-d.g.position.z),p0.x-d.g.position.x);
  const T0=performance.now(),D=1250;AUDIO.sfx('horn');
  const step=now=>{const k=Math.min(1,(now-T0)/D);
    const run=k<0.35?k/0.35:k<0.75?1:1-(k-0.75)/0.25,ease=run*run*(3-2*run);
    t.mg.position.x=ux*reach*ease;t.mg.position.z=uz*reach*ease;
    t.am.au.uW.value=k<0.35||k>0.75?1:0;
    const hit=k>0.32&&k<0.8?Math.max(0,Math.sin((k-0.32)/0.48*Math.PI*4)):0;t.am.au.uA.value=hit;
    for(const d of defs)d.am.au.uA.value=k>0.38&&k<0.85?Math.max(0,Math.sin((k-0.38)/0.47*Math.PI*3))*0.7:0;
    needRender=Math.max(needRender,2);
    if(k<1)requestAnimationFrame(step);else{t.atk=false;t.mg.position.x=0;t.mg.position.z=0;t.am.au.uA.value=0;t.am.au.uW.value=0;for(const d of defs)d.am.au.uA.value=0;cb&&cb();}};
  requestAnimationFrame(step);}
/* Kartenfiguren (23.12., Spieltest „altes Design, zu pixelig“): dieselben Figuren wie in der Schlacht, eingefroren gebacken (pc/kartenfiguren/backen.py -> proto/kf).
   Ein InstancedMesh je Paket, Gehen über eine Versatz-Textur mit sechs Haltungen, Volksfarbe über die Maske im Alphakanal. */
const KF=(()=>{const K={},W=6,CAPN=150,G=new THREE.Group();G.name='heerfig';scene.add(G);const DIR='proto/kf/',SC=ARMY_SC*1.4;let an=true,kampL=0;
  const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T?new T(u.buffer):u;};
  const neu=()=>{for(const t of TOK.values())t.mk=null;try{if(S&&!BATTLE)syncTokens();}catch(e){}needRender=3;};
  let KD=null,EH=null;const kamp=()=>{if(EH)return true;if(!kampL){kampL=1;fetch('proto/einheiten_kampagne.json').then(r=>r.ok?r.json():null).then(j=>{if(j){KD=j;EH=schlachtKern({nurPaket:j});neu();}else an=false;}).catch(()=>{an=false;neu();});}return false;};
  function lade(k){if(K[k])return K[k];const o=K[k]={st:0};fetch(DIR+k.replace(/_w[ksc]$/,'')+'.json').then(r=>{if(!r.ok)throw new Error(k);return r.json();}).then(d=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok([d,im]);im.onerror=no;im.src='data:image/webp;base64,'+d.t;})).then(([d,im])=>{
      const n=d.n,q=b64(d.p,Uint16Array),P=new Float32Array(n*3),nr=b64(d.nr,Int8Array),N=new Float32Array(n*3),V=new Float32Array(n);for(let i=0;i<n;i++){V[i]=i;for(let c=0;c<3;c++){P[i*3+c]=q[i*3+c]/65535*d.sp[c]+d.lo[c];N[i*3+c]=nr[i*3+c]/127;}}
      const uv=new Uint16Array(b64(d.uv,Uint16Array)),D=new Uint8Array(n*W*4);d.w.forEach((w,j)=>{const x=b64(w,Int8Array);for(let i=0;i<n;i++)for(let c=0;c<3;c++)D[(j*n+i)*4+c]=x[i*3+c]+128;});
      const dt=new THREE.DataTexture(D,n,W,THREE.RGBAFormat);dt.magFilter=dt.minFilter=THREE.NearestFilter;dt.generateMipmaps=false;dt.needsUpdate=true;const map=new THREE.Texture(im);map.flipY=false;map.anisotropy=4;map.needsUpdate=true;
      const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('aV',new THREE.BufferAttribute(V,1));g.setIndex(new THREE.BufferAttribute(b64(d.i,Uint16Array),1));
      o.aG=new THREE.InstancedBufferAttribute(new Float32Array(CAPN*2),2);o.aT=new THREE.InstancedBufferAttribute(new Float32Array(CAPN*3),3);g.setAttribute('aG',o.aG);g.setAttribute('aT',o.aT);
      const m=new THREE.MeshLambertMaterial({map,color:0xffffff});m.onBeforeCompile=sh=>{sh.uniforms.uD={value:dt};sh.uniforms.uK={value:new THREE.Vector2(n,d.dm)};
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aV;attribute vec2 aG;attribute vec3 aT;varying vec3 vTn;uniform highp sampler2D uD;uniform vec2 uK;vec3 kfD(float r){return (texture2D(uD,vec2((aV+0.5)/uK.x,(r+0.5)/6.0)).rgb*255.0-128.0)/127.0*uK.y;}').replace('#include <begin_vertex>','#include <begin_vertex>\nvTn=aT;if(aG.y>0.01){float r0=floor(aG.x),r1=mod(r0+1.0,6.0);transformed+=mix(kfD(r0),kfD(r1),fract(aG.x))*aG.y;}');
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTn;').replace('#include <map_fragment>','vec4 tx=texture2D(map,vUv);vec3 bc=tx.rgb;float m1=1.0-smoothstep(0.76,0.9,tx.a),m2=1.0-smoothstep(0.54,0.7,tx.a);float gl=dot(bc,vec3(0.3,0.59,0.11));vec3 t2=mix(vTn,vec3(0.72,0.66,0.55),0.45);bc=mix(bc,mix(vTn,t2,m2)*(gl*1.9+0.08),m1*0.92);diffuseColor.rgb=bc*1.02;');};m.customProgramCacheKey=()=>'kf1';
      const im2=new THREE.InstancedMesh(g,m,CAPN);im2.frustumCulled=false;im2.count=0;im2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);G.add(im2);o.im=im2;o.st=1;neu();}).catch(e=>{o.st=2;console.warn('Kartenfigur',k);neu();});return o;}
  const cache={},fc={};
  function figur(f,r,v){if(!kamp())return null;const k=f+'|'+r+'|'+(v||'')+'|'+ep();if(fc[k]!==undefined)return fc[k];let p=null;try{const w=EH({volk:f,stamm:facPid(f),kultur:facCul(f)||'latein',rolle:r,variante:v&&KD.VARIANTS[v]?v:undefined,epoche:ep(),gewehr:!!(S.fac[f]&&S.fac[f].gun)}).werte;p=w.ele||w.art?null:w.wagen?'W_'+w.wagen:w.pakId+(w.kamel?'_k':'');}catch(e){}return fc[k]=p;}
  const paket=(f,r,v)=>{const k=f+'|'+r+'|'+(v||'')+'|'+ep();if(cache[k]!==undefined)return cache[k];let p=null;try{const w=EH({volk:f,kultur:facCul(f)||'latein',rolle:r,variante:v&&KD.VARIANTS[v]?v:undefined,epoche:ep()}).werte;p=w.ele?'E_elefant':w.art?null:w.wagen?{kelt:'A6_reiter_wk',sichel:'A7_hetairos_ws',cn:'O1_cn_reiter_wc',ind:'S1_in_reiter_wk',kyr:'A7_hetairos_wk'}[w.wagen]:w.kamel&&/^(M3_ar_reiter|A2_numidisch|A2_beduine|M4_tuareg)$/.test(w.pakId)?w.pakId+'_kam':w.pakId||null;}catch(e){}return cache[k]=p;};
  const FO=[[1.15,0],[-.75,-1.15],[-.75,1.15],[-2.15,-.35],[-2.2,1.5],[-.2,-2.3]],EO=[[-1,-4],[-1.6,4.1],[-6.2,0]];
  function plan(a){   // Figuren eines Heeres: Anführer zu Pferd, dann die häufigsten Waffen
    const f=a.f,z={};for(const u of a.units){const r=u.r==='art'?null:u.r;if(!r)continue;const k=r+'|'+(u.v||'');z[k]=(z[k]||0)+1;}
    const L=Object.entries(z).sort((x,y)=>y[1]-x[1]).map(([k,n])=>{const[r,v]=k.split('|');return{p:paket(f,r,v),n,r};}).filter(x=>x.p),n=Math.min(5,Math.max(1,Math.ceil(a.units.length/1.8))),out=[];
    const wg=L.find(x=>/_w[ksc]$/.test(x.p)),pf=wg?wg.p:paket(f,noHorse(f,'cav')?'sword':'cav');if(pf)out.push(pf);const Q=L.map(x=>({...x}));while(out.length<n+1&&Q.length){Q.sort((x,y)=>y.n-x.n);out.push(Q[0].p);Q[0].n=Q[0].n*.5-.01;if(Q[0].n<.12)Q.shift();}{let e=0;for(let i=0;i<out.length;i++)if(out[i]==='E_elefant'&&++e>3)out.splice(i--,1);}
    return out;}
  const TON={},ton=f=>TON[f]||(TON[f]=(()=>{const c=new THREE.Color(FACTIONS[f]?FACTIONS[f].color:'#777'),h={};c.getHSL(h);c.setHSL(h.h,Math.min(.62,h.s*.9),clamp(h.l,.26,.52));return c;})());
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3();
  function zeichnen(t){for(const k in K)if(K[k].im)K[k].c=0;const R=CAM.d*1.7+2;FAHNE.heer.length=0;SCHATTEN.an(GFX.q!=='leicht');HEER.beginn(t);
    if(S&&!CITYV)for(const o of TOK.values()){if(!o.kf||!o.g.visible||!o.mg)continue;const p=o.g.position,s=o.g.scale.x,m=o.mg.position;if(Math.abs(p.x-CAM.tx)>R||Math.abs(p.z-CAM.tz)>R)continue;
      const lebend=HEER.zeichne(o,p.y,FAHNE.heer);if(o.sh)o.sh.visible=!lebend;if(lebend)continue;
      const bx=p.x+m.x*s,by=p.y,bz=p.z+m.z*s,ph=o.mg.rotation.y,co=Math.cos(ph),si=Math.sin(ph),q=s*SC,L=o.kf,nm=CAM.d>16?1:CAM.d>10?3:L.length,T=ton(o.kfF),w=o.am.au.uW.value;Q.setFromAxisAngle(Y,ph+Math.PI/2);
      for(let i=0;i<nm&&i<L.length;i++){const D=K[L[i]];if(!D||!D.im||D.c>=CAPN)continue;const f=L[i]==='E_elefant'?EO[Math.min(2,L.slice(0,i).filter(x=>x==='E_elefant').length)]:FO[i],hx=(i%2?.12:-.08),x=bx+(f[0]*co+(f[1]+hx)*si)*q,z=bz+(-f[0]*si+(f[1]+hx)*co)*q;Sc.setScalar(q);M.compose(P.set(x,Math.max(.02,Math.abs(x-p.x)+Math.abs(z-p.z)<.001?by:by+Math.max(-.03,Math.min(.03,heightAt(x,z)-heightAt(p.x,p.z)))),z),Q,Sc);
        const n=D.c++;D.im.setMatrixAt(n,M);D.aG.array[n*2]=((t*.0053+i*1.7+o.seed)%6+6)%6;D.aG.array[n*2+1]=w;D.aT.array[n*3]=T.r;D.aT.array[n*3+1]=T.g;D.aT.array[n*3+2]=T.b;}
      {const f=[.35,-1.05],x=bx+(f[0]*co+f[1]*si)*q,z=bz+(-f[0]*si+f[1]*co)*q;FAHNE.heer.push({f:o.kfF,x,y:by,z,ry:(CAM.yaw||0)+.22,q});}}
    for(const k in K){const D=K[k];if(!D.im)continue;D.im.count=D.c;if(D.c){D.im.instanceMatrix.needsUpdate=true;D.aG.needsUpdate=true;D.aT.needsUpdate=true;}D.im.visible=D.c>0;}
    HEER.ende();FAHNE.zeichnen();}
  return{figur,an:()=>an,zeichnen,K,plan,ton,
    token(t,a){   // true: dieses Heer zeigt die neuen Figuren (oder lädt sie gerade)
      if(!an)return false;const key='KF'+ep()+a.f+'|'+a.units.map(u=>u.r+(u.v||'')).sort().join();if(t.mk===key)return true;
      if(!kamp()){if(!t.mg){t.mg=new THREE.Group();t.g.add(t.mg);}t.am=t.am||{f:a.f,au:{uW:{value:0},uA:{value:0}}};t.body.visible=t.cloak.visible=t.flag.visible=t.disc.visible=false;return true;}
      const L=plan(a);if(!L.length)return false;const D=L.map(lade);if(D.some(d=>d.st===2)&&!D.some(d=>d.st===1)&&!D.some(d=>d.st===0))return false;
      if(t.mg&&(t.mg.children.length||!t.kf)){t.g.remove(t.mg);tokFree(t.mg);t.mg=null;}if(!t.mg){t.mg=new THREE.Group();t.mg.rotation.y=t.face!=null?t.face:-.5;t.g.add(t.mg);}
      t.am={f:a.f,au:{uW:{value:0},uA:{value:0}}};t.kf=L.filter((k,i)=>D[i].st===1);t.kfF=a.f;t.body.visible=t.cloak.visible=t.flag.visible=t.disc.visible=false;t.shad=true;t.ring.scale.setScalar(.9);if(D.every(d=>d.st))t.mk=key;return true;}};
})();
/* Lebende Heerfiguren (23.12.): die Schlachtfiguren (proto/figuren: Pakete f2_ und Bewegungen b2_) mit Skelettbewegung nah an der Kamera – schlanke Kartenfassung
   außerhalb des Schlachtkerns. Feldherr zu Pferd, Standartenträger, lockere Gruppe (zwei reden, einer stützt sich); eigener Zeitversatz je Figur.
   Fern, bei „leicht“ oder reduzierter Bewegung zeichnet wie bisher KF. */
const HEER=(()=>{const G=new THREE.Group();G.name='heerfig';scene.add(G);const DIR='proto/figuren/',CAPI=64,FERN=8,MAXH=10,SC=ARMY_SC*1.4;
  const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T?new T(u.buffer):u;};
  const SKIN=`attribute vec4 aBone;attribute vec4 aWeight;attribute vec4 aAnim;attribute vec4 aAlt;attribute vec3 aLoop;uniform highp sampler2D uAnim;uniform vec2 uGr;
vec4 bT(float b,float r,float k){return texture2D(uAnim,vec2((b*4.0+k+0.5)/uGr.x,(r+0.5)/uGr.y));}
mat4 bM(float b,float a,float c,float f){return mat4(mix(bT(b,a,0.0),bT(b,c,0.0),f),mix(bT(b,a,1.0),bT(b,c,1.0),f),mix(bT(b,a,2.0),bT(b,c,2.0),f),mix(bT(b,a,3.0),bT(b,c,3.0),f));}
mat4 clip(vec4 an,float lp){float n=an.y,t=max(an.z,0.0),a,c;if(lp>0.5){t=mod(t,n);a=floor(t);c=mod(a+1.0,n);}else{t=min(t,n-1.0);a=floor(t);c=min(a+1.0,n-1.0);}
  mat4 s=mat4(0.0);for(int i=0;i<4;i++){float w=aWeight[i];if(w>0.0)s+=w*bM(aBone[i],an.x+a,an.x+c,t-a);}return s;}
mat4 haut(){mat4 s=clip(aAnim,aLoop.x);if(aLoop.z<1.0){mat4 o=clip(aAlt,aLoop.y);s=o+(s-o)*aLoop.z;}return s;}
`;
  /* Bewegungen: aus b2_* lesen, dazu eigene Haltungen (reden, lehnen, umschauen, Pferd senkt den Kopf) als Zusatzbilder – Drehung eines Knochens samt Nachfolgern */
  function bewegung(d){const nb=d.bones.length,Q0=b64(d.q,Int16Array),H0=b64(d.hip,Float32Array),clips={};for(const c of d.clips)clips[c.n]={row:c.row,len:c.len,loop:!!c.loop};
    const nam=d.bones.map(b=>b.name||b.n),sub=n=>{const r=[],i=nam.indexOf(n);if(i<0)return r;r.push(i);for(let k=i+1;k<nb;k++)if(r.includes(d.bones[k].p))r.push(k);return r;};
    const neu=[],S2=x=>Math.sin(x*Math.PI*2),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
    const X=(bone,ang,ax)=>[sub(bone),ang,ax||0];
    const eigen=nam.includes('pf_hals1')?[['kopf','stehen',180,f=>{const k=sm(30,62,f)-sm(125,160,f);return[X('pf_hals1',k*.75+.05*S2(f/60)),X('pf_kopf',k*.15+(1-k)*.14*S2(f/36)*(f>150?1:0)),X('pf_hals1',.2*S2(f/90)*(1-k),2)];}]]
      :[['reden','stehen',90,f=>[X('RightArm',-.34-.2*S2(f/45)),X('RightForeArm',-.55-.35*S2(f/30)),X('Neck',.07*S2(f/22.5)),X('Neck',.16*S2(f/90),2),X('Spine',.05*S2(f/45),2)]],
        ['lehnen','stehen_b',59,f=>[X('LowerBack',.1,0),X('LowerBack',.09,1),X('Neck',.2),X('RightArm',-.34),X('RightForeArm',-.3),X('LeftUpLeg',-.16),X('LeftLeg',.3)]],
        ['schauen','stehen',150,f=>[X('Neck',.75*S2(f/150),2),X('Spine',.22*S2(f/150),2)]]];
    let h=d.h;for(const[n,basis,len,fn]of eigen){const b=clips[basis];if(!b)continue;clips[n]={row:h,len,loop:true};neu.push([b,len,fn]);h+=len;}
    const q=new Float32Array(h*nb*4),hip=new Float32Array(h*3);for(let i=0;i<d.h*nb*4;i++)q[i]=Q0[i]/32767;hip.set(H0.subarray(0,d.h*3));
    let row=d.h;for(const[b,len,fn]of neu){for(let f=0;f<len;f++,row++){const src=b.row+Math.floor(f/len*b.len);q.copyWithin(row*nb*4,src*nb*4,(src+1)*nb*4);hip.copyWithin(row*3,src*3,src*3+3);
        for(const[bs,ang,ax]of fn(f)){const s=Math.sin(ang/2),w2=Math.cos(ang/2),x2=ax===0?s:0,y2=ax===1?s:0,z2=ax===2?s:0;
          for(const i of bs){const o=(row*nb+i)*4,x1=q[o],y1=q[o+1],z1=q[o+2],w1=q[o+3];q[o]=w2*x1+x2*w1+y2*z1-z2*y1;q[o+1]=w2*y1-x2*z1+y2*w1+z2*x1;q[o+2]=w2*z1+x2*y1-y2*x1+z2*w1;q[o+3]=w2*w1-x2*x1-y2*y1-z2*z1;}}}}
    const F=new Float32Array(h*nb*16),R=new Float32Array(nb*9),Xp=new Float32Array(nb*3),J=d.j;
    for(let f=0;f<h;f++)for(let i=0;i<nb;i++){const o=(f*nb+i)*4,x=q[o],y=q[o+1],z=q[o+2],w=q[o+3],r=i*9,p=d.bones[i].p,j=J[i];
      R[r]=1-2*(y*y+z*z);R[r+1]=2*(x*y-z*w);R[r+2]=2*(x*z+y*w);R[r+3]=2*(x*y+z*w);R[r+4]=1-2*(x*x+z*z);R[r+5]=2*(y*z-x*w);R[r+6]=2*(x*z-y*w);R[r+7]=2*(y*z+x*w);R[r+8]=1-2*(x*x+y*y);
      if(p<0)for(let k=0;k<3;k++)Xp[i*3+k]=hip[f*3+k];else{const a=j[0]-J[p][0],b=j[1]-J[p][1],c=j[2]-J[p][2],s=p*9;for(let k=0;k<3;k++)Xp[i*3+k]=Xp[p*3+k]+R[s+k*3]*a+R[s+k*3+1]*b+R[s+k*3+2]*c;}
      const t0=Xp[i*3]-R[r]*j[0]-R[r+1]*j[1]-R[r+2]*j[2],t1=Xp[i*3+1]-R[r+3]*j[0]-R[r+4]*j[1]-R[r+5]*j[2],t2=Xp[i*3+2]-R[r+6]*j[0]-R[r+7]*j[1]-R[r+8]*j[2],e=(f*nb+i)*16;
      F[e]=R[r];F[e+1]=R[r+6];F[e+2]=-R[r+3];F[e+4]=R[r+2];F[e+5]=R[r+8];F[e+6]=-R[r+5];F[e+8]=-R[r+1];F[e+9]=-R[r+7];F[e+10]=R[r+4];F[e+12]=t0;F[e+13]=t2;F[e+14]=-t1;F[e+15]=1;}
    const t=new THREE.DataTexture(F,nb*4,h,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;
    return{clips,uAnim:{value:t},uGr:{value:new THREE.Vector2(nb*4,h)}};}
  const BW={},bew=art=>BW[art]||(BW[art]=fetch(DIR+'b2_'+art+'.json').then(r=>{if(!r.ok)throw new Error(art);return r.json();}).then(bewegung));
  const bildL=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width/2;c.height=i.height/2;c.getContext('2d').drawImage(i,0,0,c.width,c.height);const t=new THREE.Texture(c);t.flipY=false;t.anisotropy=4;t.needsUpdate=true;ok(t);};i.onerror=()=>no(new Error(src));i.src=src;});
  function geometrie(s){const g=new THREE.InstancedBufferGeometry(),q=b64(s.pos,Uint16Array),p=new Float32Array(s.n*3),n3=b64(s.nrm,Int8Array),n=new Float32Array(s.n*3);
    for(let i=0;i<s.n;i++)for(let k=0;k<3;k++){p[i*3+k]=q[i*3+k]/65535*s.sp[k]+s.lo[k];n[i*3+k]=n3[i*3+k]/127;}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(b64(s.uv,Uint16Array),2,true));
    g.setAttribute('aBone',new THREE.BufferAttribute(b64(s.si),4));g.setAttribute('aWeight',new THREE.BufferAttribute(b64(s.sw),4,true));g.setIndex(new THREE.BufferAttribute(b64(s.idx,Uint16Array),1));return g;}
  function material(tex,B){const m=new THREE.MeshPhongMaterial({side:THREE.DoubleSide,shininess:26,specular:0x3a352c});m.extensions={derivatives:true};
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uAnim:B.uAnim,uGr:B.uGr,tA:{value:tex.a},tN:{value:tex.n},tR:{value:tex.r}});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aT1;attribute vec3 aT2;varying vec2 vU2;varying vec3 vT1;varying vec3 vT2;varying float vHo;'+SKIN)
        .replace('#include <beginnormal_vertex>','mat4 skM=haut();vec3 objectNormal=(skM*vec4(normal,0.0)).xyz;').replace('#include <begin_vertex>','vec3 transformed=(skM*vec4(position,1.0)).xyz;vU2=uv;vT1=aT1.xyz;vT2=aT2;vHo=transformed.y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tA;uniform sampler2D tN;uniform sampler2D tR;varying vec2 vU2;varying vec3 vT1;varying vec3 vT2;varying float vHo;')
        .replace('#include <map_fragment>',`vec3 tn=texture2D(tN,vU2).rgb,tr=texture2D(tR,vU2).rgb,bc=texture2D(tA,vU2).rgb;float mk=tn.b,gl=dot(bc,vec3(.3,.59,.11));vec3 tf=mk>.75?vT2:vT1;
bc=mix(bc,tf*(gl*1.3+.08),smoothstep(.2,.4,mk));diffuseColor.rgb=bc*1.16*mix(1.0,tr.r,.55)*(.82+.18*smoothstep(0.0,.9,vHo));`)
        .replace('#include <specularmap_fragment>','float specularStrength=.15+tr.b*1.3;')
        .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(vViewPosition),q1=dFdy(vViewPosition);vec2 s0=dFdx(vU2),s1=dFdy(vU2);float sd=sign(s1.t*s0.s-s0.t*s1.s);
vec3 T=-(q0*s1.t-q1*s0.t)*sd,B=-(-q0*s1.s+q1*s0.s)*sd;vec2 mn=tn.xy*2.0-1.0;float mz=sqrt(max(1.0-dot(mn,mn),.04));float lt=dot(T,T),lb=dot(B,B);
if(lt>1e-20&&lb>1e-20)normal=normalize(T*inversesqrt(lt)*mn.x+B*inversesqrt(lb)*mn.y+normal*mz);}`)
        // Streiflicht vom Himmel, damit die Figuren sich vom Boden lösen
        .replace('#include <envmap_fragment>','#include <envmap_fragment>\n{float rim=1.0-abs(dot(normal,normalize(vViewPosition)));outgoingLight+=(diffuseColor.rgb*.5+vec3(.09,.085,.07))*pow(rim,3.0)*.75;}');};
    m.customProgramCacheKey=()=>'heer1';return m;}
  function schattenMat(B,alpha,weit){return SCHATTEN.mat(alpha,`attribute vec4 aT1;uniform vec2 uS;uniform float uW;varying float vK;
${SKIN}void main(){mat4 s=haut();vec3 p=(s*vec4(position,1.0)).xyz+normalize((s*vec4(normal,0.0)).xyz)*uW;vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.0);float h=max(wp.y-aT1.w,0.0);vK=1.0;wp.xz-=uS*h;wp.y=aT1.w+0.0025;gl_Position=projectionMatrix*viewMatrix*wp;}`,{uAnim:B.uAnim,uGr:B.uGr,uW:{value:weit}});}
  const PK={};   // Paket-Id -> {st: 0 lädt, 1 bereit, 2 fehlt}
  function lade(id){if(PK[id])return PK[id];const o=PK[id]={st:0,id};const P=DIR+'f2_'+id.replace(/_(kam|w[ksc])$/,'');
    fetch(P+'.json').then(r=>{if(!r.ok)throw new Error(id);return r.json();}).then(pk=>Promise.all([bew(pk.clips),bildL(P+'_a.webp'),bildL(P+'_n.webp'),bildL(P+'_r.webp')]).then(([B,a,n,r])=>{
      o.clips=B.clips;o.reiter=/^r_/.test(pk.clips);const mat=material({a,n,r},B),s1=schattenMat(B,.42,0),s2=schattenMat(B,.18,.085);
      o.lv=[0,1].map(l=>{const g=geometrie(pk.stufen[l]),at={aAnim:4,aAlt:4,aLoop:3,aT1:4,aT2:3};for(const k in at){const x=new THREE.InstancedBufferAttribute(new Float32Array(CAPI*at[k]),at[k]);x.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,x);}
        const im=new THREE.InstancedMesh(g,mat,CAPI);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.count=0;im.visible=false;G.add(im);
        const a1=SCHATTEN.begleit(im,s1,3),a2=SCHATTEN.begleit(im,s2,3.5);G.add(a1,a2);return{im,sh:[a1,a2],g,n:0};});
      o.st=1;needRender=3;})).catch(e=>{o.st=2;console.warn('Heerfigur',id,e.message);});return o;}
  // Fleck unter den Füßen (Kontaktschatten) – nutzt denselben Stempel wie die Schlagschatten
  const fleck=(()=>{const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);const m=SCHATTEN.mat(.34,'varying float vK;varying vec2 vU;void main(){vU=uv*2.0-1.0;vK=1.0;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);}',null,
      'uniform float uA;varying vec2 vU;void main(){float a=uA*smoothstep(1.0,.25,length(vU));if(a<.02)discard;gl_FragColor=vec4(.06,.045,.028,a);}');
    const im=new THREE.InstancedMesh(g,m,CAPI*2);im.frustumCulled=false;im.count=0;im.renderOrder=3.8;G.add(im);return im;})();
  const FELL=[[126,74,42],[96,54,32],[150,92,52],[62,44,34],[176,166,150],[112,66,40]].map(c=>c.map(v=>v/255));
  const rnd=a=>()=>{a=(a*16807+11)%2147483647;return(a%100003)/100003;};
  /* Plätze in Metern (x vorwärts, z seitlich). Ruhe: lockere Gruppe; Marsch: kurze Kolonne */
  const RUHE={gen:[.6,.1,.3],std:[.25,-1.55,.25],redA:[-.5,2.0],redB:[-1.65,1.55],lehn:[-1.6,-.1,.5],schau:[-2.0,-1.75,2.4],wache:[1.9,-1.7,.8],ele0:[-1.2,-4.1,.12],ele1:[-1.9,4.3,-.15],ele2:[-6.4,.2,.05]};
  const MARSCH={gen:[1.6,0],std:[.35,-1.2],redA:[-.75,.65],redB:[-.95,-.55],lehn:[-2.1,.5],schau:[-2.3,-.65],wache:[-3.4,0],ele0:[-6.4,-1.5],ele1:[-7.1,1.6],ele2:[-12.4,0]};
  const FOLGE=['redA','redB','lehn','schau','wache'];
  function gruppe(a,L){const R=rnd(a.id*7919+17),out=[];const gen=L[0]==='E_elefant'?L.find(id=>id!=='E_elefant')||L[0]:L[0],nEl=Math.min(3,a.units.filter(u=>u.v&&/^elef/.test(u.v)).length),fuss=L.slice(1).filter(id=>id!=='E_elefant'&&!/reiter|eques|ritter|numid|hetairos|_r_/.test(id));if(!fuss.length)fuss.push(L.slice(1).find(id=>id!=='E_elefant')||gen);
    const n=clamp(Math.ceil(a.units.length/1.8)+1,3,5),mk=(rolle,id)=>{const r=RUHE[rolle];const f={rolle,id,x:r[0]+(R()-.5)*.3,z:r[1]+(R()-.5)*.3,h:r[2]!=null?r[2]+(R()-.5)*.4:0,gr:.94+R()*.12,ph:R()*9,tp:.85+R()*.3,clip:'stehen',cph:R()*3,alt:null,aph:0,bl:1,t:R()*6,cx:0,cz:0,ch:0};out.push(f);return f;};
    mk('gen',gen).gr=1.06;mk('std',fuss[0]).gr=1.02;for(let i=0;i<n;i++)mk(FOLGE[i],fuss[(i+1)%fuss.length]);
    if(L.includes('E_elefant'))for(let i=0;i<nEl;i++)mk('ele'+i,'E_elefant');   // v373: Elefanten stehen neben und hinter dem Trupp, nie ineinander
    // die beiden Redenden schauen sich an
    const A=out.find(f=>f.rolle==='redA'),B=out.find(f=>f.rolle==='redB');if(A&&B){A.h=-Math.atan2(B.z-A.z,B.x-A.x)+.2;B.h=-Math.atan2(A.z-B.z,A.x-B.x)-.25;}
    for(const f of out){f.cx=f.x;f.cz=f.z;f.ch=f.h;}
    return{figs:out,fell:FELL[Math.floor(R()*FELL.length)],m:0,sp:1,horse:{clip:'stehen',cph:R()*2,alt:null,aph:0,bl:1,t:2+R()*5},sel:false,jub:0,wx:null,wz:0};}
  function setze(f,c){if(f.clip===c)return;f.alt=f.clip;f.aph=f.cph;f.clip=c;f.cph=0;f.bl=0;}
  // Ruhe-Bewegung je Rolle: abwechselnd, mit eigenem Takt
  function ruheClip(f,dt){f.t-=dt;if(f.t>0)return f.wahl||'stehen';const r=Math.random();
    if(f.id==='E_elefant'){f.wahl=['stehen','ohren','umsehen','schaukeln'][Math.floor(r*4)];f.t=4+Math.random()*5;return f.wahl;}
    if(f.rolle==='redA'||f.rolle==='redB'){f.wahl=f.wahl==='reden'?'stehen_b':'reden';f.t=3+r*5;}
    else if(f.rolle==='lehn'){f.wahl='lehnen';f.t=20;}
    else if(f.rolle==='schau'||f.rolle==='wache'){f.wahl=r<.5?'schauen':'stehen';f.t=5+r*6;}
    else if(f.rolle==='std'){f.wahl=r<.3?'schauen':r<.65?'stehen_b':'stehen';f.t=5+r*7;}
    else{f.wahl='reiten';f.t=9;}return f.wahl;}
  const TEMPO={reiten:.16,stehen:.8,stehen_b:.8,reden:1,lehnen:.55,schauen:.7,kopf:.85,jubeln:1};
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3(),FR=new THREE.Frustum(),FM=new THREE.Matrix4(),SP=new THREE.Sphere();
  let aktiv=new Set(),lt=0,dt=0,nF=0,lv=1,lebt=false;
  function schreib(D,x,y,z,ry,q,f,boden,t1,t2){const L=D.lv[lv],k=L.n;if(k>=CAPI)return;L.n++;M.compose(P.set(x,y,z),Q.setFromAxisAngle(Y,ry),Sc.setScalar(q));L.im.setMatrixAt(k,M);const A=L.g.attributes,C=D.clips[f.clip]||D.clips.stehen,B=f.alt&&D.clips[f.alt]||C;
    const bild=(c,ph)=>c.loop?(ph*30)%c.len:Math.min(ph*30,c.len-1);
    A.aAnim.array.set([C.row,C.len,bild(C,f.cph),0],k*4);A.aAlt.array.set([B.row,B.len,bild(B,f.aph),0],k*4);A.aLoop.array.set([C.loop?1:0,B.loop?1:0,f.bl],k*3);A.aT1.array.set([t1[0],t1[1],t1[2],boden],k*4);A.aT2.array.set(t2,k*3);}
  function fuss(x,y,z,sx,sz,ry){if(nF>=fleck.instanceMatrix.count)return;M.compose(P.set(x,y+.0028,z),Q.setFromAxisAngle(Y,ry),Sc.set(sx,1,sz));fleck.setMatrixAt(nF++,M);}
  /* Streitwagen auf der Karte (24.12.): Wagen in Metern, +z = Fahrtrichtung; Räder drehen mit dem Weg */
  const WB={},WR=.52,wagenBau=k=>{if(WB[k])return WB[k];const L=[],B=(x,y,z,sx,sy,sz,c,ry)=>L.push(part(PG.box,x,y,z,sx,sy,sz,c,ry||0)),C=(x,y,z,a,h,c)=>L.push(part(PG.cyl,x,y,z,a,h,a,c)),ho='#6f5334',dk='#43301f',b=k==='c'?.70:.57,h=k==='s'?.95:k==='c'?.50:.46,kl={k:'#a58a5c',s:'#5e1f18',c:'#5a1f17'}[k];
    B(0,.62,0,b*2,.06,1.1,ho);B(0,.52,0,b*2+.5,.07,.07,dk);B(0,.66,1.55,.07,.07,2.3,ho);B(0,1.24,2.72,1.35,.06,.07,dk);B(0,.95,2.6,.06,.55,.06,ho);
    if(k==='k'){for(const v of[-1,1])for(let j=0;j<7;j++)B(v*b,.66+h*(.35+.6*Math.sin(j/6*3.14))/2,-.45+j*.15,.035,h*(.35+.6*Math.sin(j/6*3.14)),.05,j%2?kl:ho);for(let j=0;j<5;j++)B(-.3+j*.15,1.2,-.52,.022,1.15,.022,ho);}
    else{for(const v of[-1,1]){B(v*b,.65+h/2,0,.05,h,1.05,kl);B(v*b,.66+h,0,.075,.05,1.1,k==='s'?'#a07c3c':dk);for(let j=0;j<4;j++)B(v*(b+.015),.66+h/2,-.42+j*.28,.05,h*.96,.03,k==='s'?'#a07c3c':dk);}B(0,.65+h*.55,.52,b*2,h*1.1,.05,kl);B(0,.66+h*1.1,.52,b*2+.05,.05,.075,k==='s'?'#a07c3c':dk);}
    if(k==='s')for(const v of[-1,1]){B(v*1.18,WR,0,.75,.025,.07,'#8d8f90',v*.12);B(v*.85,1.24,2.75,.45,.03,.06,'#8d8f90');}
    if(k==='c'){C(0,1.75,.05,.028,2.2,dk);for(let j=0;j<3;j++)L.push(part(PG.cone,0,2.92-j*.03,.05,.95-j*.28,.30+j*.05,.95-j*.28,j%2?'#a88443':'#6b2419'));for(const v of[-1,1])B(v*(b+.05),1.6,-.4,.025,2.1,.025,ho);}
    const R=[],T=new THREE.TorusGeometry(WR-.045,.045,6,20).rotateY(Math.PI/2),S1=new THREE.BoxGeometry(.045,(WR-.05)*2,.04);R.push(part(T,0,0,0,1,1,1,k==='c'?'#6b2419':dk));for(let j=0;j<(k==='c'?6:4);j++){const g=S1.clone().rotateX(j*Math.PI/(k==='c'?6:4));R.push(part(g,0,0,0,1,1,1,ho));}R.push(part(new THREE.CylinderGeometry(.09,.09,.20,10).rotateZ(Math.PI/2),0,0,0,1,1,1,'#96743a'));
    const mk=(g,n)=>{const m=new THREE.InstancedMesh(mergeParts(g),WMAT,n);m.frustumCulled=false;m.count=0;m.renderOrder=4;G.add(m);return m;};return WB[k]={w:mk(L,24),r:mk(R,48)};},WMAT=new THREE.MeshLambertMaterial({vertexColors:true}),WE=new THREE.Euler(0,0,0,'YXZ');
  function wagen(k,x,y,z,ry,q,weg){const W=wagenBau(k);if(W.w.count>=24)return;const c=Math.cos(ry),s=Math.sin(ry),b=(k==='c'?.70:.57)+.17,X=x-s*2.75*q,Z=z-c*2.75*q;W.w.setMatrixAt(W.w.count++,M.compose(P.set(X,y,Z),Q.setFromAxisAngle(Y,ry),Sc.setScalar(q)));for(const v of[-1,1])W.r.setMatrixAt(W.r.count++,M.compose(P.set(X+c*b*v*q,y+WR*q,Z-s*b*v*q),Q.setFromEuler(WE.set(weg/WR,ry,0)),Sc.setScalar(q)));W.w.instanceMatrix.needsUpdate=W.r.instanceMatrix.needsUpdate=true;fuss(X,y,Z,1.7*q,1.7*q,ry);}
  function beginn(t){for(const k in WB)WB[k].w.count=WB[k].r.count=0;dt=lt?Math.min(.12,(t-lt)/1000):0;lt=t;nF=0;lv=CAM.d<1.5?0:1;aktiv=new Set();
    for(const k in PK)if(PK[k].lv)for(const L of PK[k].lv)L.n=0;
    camera.updateMatrixWorld();FM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(FM);
    if(S&&!CITYV&&!REDUCED&&GFX.q!=='leicht'&&CAM.d<FERN){const C=[];for(const o of TOK.values()){if(!o.kf||!o.g.visible||!o.mg||!o.a)continue;const p=o.g.position;SP.center.copy(p);SP.radius=5*SC*o.g.scale.x;if(!FR.intersectsSphere(SP))continue;C.push([(p.x-CAM.tx)**2+(p.z-CAM.tz)**2,o]);}
      C.sort((a,b)=>a[0]-b[0]);for(const[,o]of C.slice(0,MAXH))aktiv.add(o);}}
  // true: dieses Heer ist vollständig gezeichnet (sonst zeichnet KF)
  function zeichne(o,by,fahnen){if(!aktiv.has(o))return false;const a=o.a;const key=ep()+a.f+'|'+a.units.map(u=>u.r+(u.v||'')).sort().join();
    if(o.hk!==key){let L;try{L=KF.plan(a);}catch(e){return false;}if(!L.length)return false;o.hk=key;o.hs=gruppe(a,L);}
    const H=o.hs,p=o.g.position,s=o.g.scale.x,m=o.mg.position,q=s*SC,ids=new Set(H.figs.map(f=>f.id));ids.add('P_pferd');for(const i of ids)if(/_kam$/.test(i)){ids.add('K_kamel');break;}
    let ok=true;for(const id of ids){const D=lade(id);if(D.st===2){o.hfehl=1;}if(D.st!==1)ok=false;}if(!ok)return false;
    const ph=o.mg.rotation.y,co=Math.cos(ph),si=Math.sin(ph),bx=p.x+m.x*s,bz=p.z+m.z*s,hb=heightAt(p.x,p.z),T=KF.ton(o.kfF),t1=[T.r,T.g,T.b],hell=[T.r*.45+.42,T.g*.45+.38,T.b*.45+.28];
    const geht=!!o.walk||!!o.atk,schlag=o.atk&&o.am&&o.am.au.uA.value>.12;H.m=clamp(H.m+(geht?dt*2.6:-dt*1.3),0,1);const mw=H.m*H.m*(3-2*H.m);
    // eigene Bodengeschwindigkeit des Heeres in „Metern“ je Sekunde (für das Schrittmaß)
    const v=H.wx!=null&&dt>0?Math.hypot(bx-H.wx,bz-H.wz)/dt/q:0;H.wx=bx;H.wz=bz;
    if(!geht&&H.m<=0)H.sp=Math.cos(ph-(CAM.yaw||0))<0?-1:1;
    const sel=UI.army===a.id;if(sel&&!H.sel)H.jub=2.1;H.sel=sel;H.jub=Math.max(0,H.jub-dt);
    for(const f of H.figs){const D=PK[f.id],ross=D.reiter||f.rolle==='gen'&&D.clips.reiten,r=MARSCH[f.rolle];
      const sp=H.sp,gx=f.x+(r[0]-f.x)*mw,gz=f.z*sp+(r[1]*sp-f.z*sp)*mw,dx=gx-f.cx,dz=gz-f.cz,w=dt>0?Math.hypot(dx,dz)/dt:0;f.cx=gx;f.cz=gz;
      const soll=geht?0:f.h*sp,d=Math.atan2(Math.sin(soll-f.ch),Math.cos(soll-f.ch));f.ch+=d*Math.min(1,dt*3.5);
      const lauf=Math.max(geht?v:0,w);let c,rate;
      if(schlag&&!ross){c=D.clips.stoss_speer?'stoss_speer':'schlag_a';rate=1;}
      else if(lauf>.25||o.atk){if(ross){c='reiten';rate=clamp(lauf/3,.6,1.8);}else if(lauf>2.1){c='laufen';rate=clamp(lauf/2.86,.7,1.9);}else{c='gehen';rate=clamp(lauf/1.09,.55,1.8);}}
      else if(H.jub>0&&!ross&&(f.rolle==='std'||f.rolle==='redB'||f.rolle==='schau')){c='jubeln';rate=1;}
      else{c=ross?'reiten':ruheClip(f,dt);rate=(TEMPO[c]||.8)*f.tp;}
      const wag=ross&&/_w([ksc])$/.exec(f.id);if(wag)c='stehen';
      if(!D.clips[c])c=D.clips.stehen_b&&c==='lehnen'?'stehen_b':'stehen';
      if(f.clip!==c){const neu=!f.gestartet;setze(f,c);if(neu){f.cph=f.ph;f.bl=1;}}f.gestartet=1;f.cph+=dt*rate;f.aph+=dt*rate;f.bl=Math.min(1,f.bl+dt/.35);
      const wx=bx+(f.cx*co+f.cz*si)*q,wz=bz+(-f.cx*si+f.cz*co)*q,wy=Math.max(.02,by+clamp(heightAt(wx,wz)-hb,-.03,.03)),ry=ph+Math.PI/2+f.ch,fq=q*f.gr;
      if(ross){const kam=/_kam$/.test(f.id),R=kam?PK.K_kamel:PK.P_pferd,h=H.horse;let hc,hr;
        if(lauf>.25||o.atk){if(lauf>5){hc='galopp';hr=clamp(lauf/7.5,.7,1.7);}else if(lauf>2){hc='trab';hr=clamp(lauf/3.8,.6,1.4);}else{hc='schritt';hr=clamp(lauf/1.6,.5,1.4);}}
        else{h.t-=dt;if(h.t<=0){h.wahl=h.wahl==='kopf'?'stehen':'kopf';h.t=h.wahl==='kopf'?6:4+Math.random()*7;}hc=h.wahl||'stehen';hr=.85;}
        setze(h,R.clips[hc]?hc:'stehen');h.cph+=dt*hr;h.aph+=dt*hr;h.bl=Math.min(1,h.bl+dt/.4);
        if(wag){f.weg=(f.weg||0)+lauf*dt;const c=Math.cos(ry)*fq,s=Math.sin(ry)*fq;for(const v of[-.46,.46])schreib(R,wx+c*v,wy,wz-s*v,ry,fq*.95,h,wy,t1,H.fell);wagen(wag[1],wx,wy,wz,ry,fq,f.weg);schreib(D,wx-s*2.72,wy+.63*fq,wz-c*2.72,ry,fq*1.02,f,wy,t1,hell);fuss(wx,wy,wz,1.7*fq,2.4*fq,ry);continue;}
        schreib(R,wx,wy,wz,ry,fq,h,wy,t1,kam?[.64,.46,.28]:H.fell);const k=-.05*fq;schreib(D,wx+Math.sin(ry)*k,wy+(kam?1.30:.62)*fq,wz+Math.cos(ry)*k,ry,fq*1.02,f,wy,t1,hell);
        fuss(wx,wy,wz,.95*fq,2.5*fq,ry);}
      else{schreib(D,wx,wy,wz,ry,fq,f,wy,t1,f.rolle==='std'?t1:hell);if(f.id==='E_elefant')fuss(wx,wy,wz,2.3*fq,4.6*fq,ry);else fuss(wx,wy,wz,.85*fq,.8*fq,ry);}
      // Standarte: in der rechten Hand des Trägers, Schaft am Boden
      if(f.rolle==='std'){const ox=-.4*Math.cos(ry)+.1*Math.sin(ry),oz=.4*Math.sin(ry)+.1*Math.cos(ry);fahnen.push({f:o.kfF,x:wx+ox*fq,y:wy,z:wz+oz*fq,ry:(CAM.yaw||0)+.22,q:fq*.84});}}
    return true;}
  function ende(){lebt=aktiv.size>0;for(const k in PK){const D=PK[k];if(!D.lv)continue;for(const L of D.lv){const n=L.n;for(const x of[L.im,L.sh[0],L.sh[1]]){x.count=n;x.visible=n>0;}L.sh[1].visible=n>0&&CAM.d<3.5;
      if(n){L.im.instanceMatrix.needsUpdate=true;for(const a of['aAnim','aAlt','aLoop','aT1','aT2'])L.g.attributes[a].needsUpdate=true;}}}
    fleck.count=nF;fleck.visible=nF>0;fleck.instanceMatrix.needsUpdate=true;}
  return{beginn,zeichne,ende,lebt:()=>lebt,PK,G};})();
