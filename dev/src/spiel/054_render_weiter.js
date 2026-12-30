function mergeParts(parts){
  let n=0;const gs=parts.map(p=>{const g=(p.geo.index?p.geo.toNonIndexed():p.geo.clone());g.applyMatrix4(p.m);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  gs.forEach((g,i)=>{const cnt=g.attributes.position.count,c=parts[i].col;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(!c&&g.attributes.color)col.set(g.attributes.color.array,o*3);else for(let k=0;k<cnt;k++){col[(o+k)*3]=c.r;col[(o+k)*3+1]=c.g;col[(o+k)*3+2]=c.b;}o+=cnt;g.dispose();});
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));out.computeBoundingSphere();return out;
}
const PG={box:new THREE.BoxGeometry(1,1,1),roof:(()=>{const g=new THREE.ConeGeometry(0.72,1,4);g.rotateY(Math.PI/4);return g;})(),cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,10),sph:new THREE.SphereGeometry(1,10,7),disc:new THREE.CylinderGeometry(1,1.06,1,24)};
const _pm=new THREE.Matrix4(),_pq=new THREE.Quaternion(),_pe=new THREE.Euler();
const part=(geo,x,y,z,sx,sy,sz,col,ry=0)=>({geo,m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(sx,sy,sz)),col:new THREE.Color(col)});
// Wälder, Einzelbäume, Felsen und Dörfer (instanziert)
const TREES=[],VEG_CH=24;
// Pflanzen je Klima aus Moritz' Modellen: Arten-Zuordnung (beim Aufbau), Austausch nach dem Laden (vegPcApply)
const VEGPC={old:{},extra:{},done:{},mk:null,mkH:null,houses:[]};
const VEG_MDL={vdsch:['veg_dschungelbaum',{H:0.3}],vkoko:['veg_kokospalme',{H:0.34}],vbamb:['veg_bambus',{H:0.24}],vkirs:['veg_kirschbaum',{H:0.22}],vkief:['veg_kiefer',{H:0.28},'veg_tanne'],vtann:['veg_tanne',{H:0.3}],veich:['veg_eiche',{H:0.24}],vbuch:['veg_buche',{H:0.26}],vbirk:['veg_birke',{H:0.24}],volive:['veg_olive',{H:0.18}],vzypr:['veg_zypresse',{H:0.28}],vweinb:['veg_weinberg',{L:0.15}],vgetr:['veg_getreide',{L:0.12}],
  vfelsa:['n_fels_a',{L:0.07}],vfelsb:['n_fels_b',{L:0.06}],vfelsc:['n_fels_c',{L:0.07}],
  vpalm:['veg_dattelpalmen',{H:0.3}],vsagu:['veg_saguaro',{H:0.18}],vbaob:['veg_baobab',{H:0.27}],vakaz:['veg_akazie',{H:0.22},'veg_baobab'],vgras:['veg_steppengras',{L:0.05}],vreis:['veg_reisterrasse',{L:0.17}],vmilp:['veg_milpa',{L:0.15}]};
const VEG_EU=new Set(['veich','vbuch','vtann','vbirk','volive','vzypr']);
const VEG_SMALL=new Set(['vgras','vreis','vmilp','vweinb','vgetr']),VEG_CON=new Set(['vkief','vtann','vzypr']);
function vegKindF(lon,lat,dry,x,z,con){const tr=tropAt(lon,lat),r=hash(x*11.3,z*7.1);
  if(tr>0.45)return(lon>90||lon<-30)&&r<0.18?'vbamb':r<0.72?'vdsch':'vkoko';
  if((lon>100||thOfLL(lon,lat)===4)&&lat>18&&lat<46){if(lat<29&&r<0.35)return'vbamb';return lon>129&&r<0.16||r<0.07?'vkirs':'vkief';}
  // gemäßigte Zonen (Europa, Vorderasien, Nordamerika, übrige): Nadel-, Laub-, Mittelmeerbäume
  if(con)return Math.abs(lat)<40&&r<0.3?'vzypr':'vtann';if(Math.abs(lat)>56)return r<0.55?'vbirk':'vtann';
  if(Math.abs(lat)<43.5&&dry>0.12)return r<0.6?'volive':'vzypr';return r<0.5?'veich':'vbuch';}
function vegExtraF(lon,lat,dry,fo,h,x,z){const r=hash(x*5.7,z*13.3);
  if(dry>0.55){if(lon<-30)return lat>14&&lat<38&&r<0.012?'vsagu':null;return r<0.0045?'vpalm':null;}
  if(lon>-18&&lon<52&&lat>-26&&lat<16&&dry>0.18&&dry<=0.55&&tropAt(lon,lat)<0.5)return r<0.022?(hash(z,x)<0.5?'vbaob':'vakaz'):null;
  if(lon>28&&lon<128&&lat>37&&lat<56&&dry>0.25&&dry<=0.55)return r<0.04?'vgras':null;
  if((lon>95||thOfLL(lon,lat)===4)&&lat>8&&lat<36&&dry<0.3&&fo<0.25&&h<0.45)return r<0.016?'vreis':null;
  if(lon>-108&&lon<-86&&lat>12&&lat<24&&fo<0.25&&dry<0.6)return r<0.016?'vmilp':null;
  if(lon>-11&&lon<45&&lat>36&&lat<48.5&&dry>0.1&&dry<0.6&&fo<0.25&&h<0.55)return r<0.007?'vweinb':null;
  if(lon>-11&&lon<60&&lat>40&&lat<60&&dry<0.45&&fo<0.25&&h<0.5)return r<0.011?'vgetr':null;
  return null;}
const VEGG={};function vegGeo(k){if(VEGG[k]!==undefined)return VEGG[k];const D=VEG_MDL[k];if(!D)return null;const id=MDL[D[0]]?D[0]:D[2]&&MDL[D[2]]?D[2]:null;if(!id)return null;
  const o=D[1],sz=o.H||o.L,lo=GFX.q==='mittel'?1.4:1;// Dreiecksbudget je Pflanze (tausende Instanzen, iPad): Vereinfachung so lange vergröbern, bis das Budget passt
  const bud=VEG_SMALL.has(k)?110:/^vfels/.test(k)?56:84,tri=g=>g?(g.index?g.index.count:g.attributes.position.count)/3:0;let cs=(o.H?sz/7.5:sz/7)*lo,g=null;
  for(let t=0;t<8;t++){if(g)g.dispose();g=o.H?pcModelGeo(id,{byH:true,H:o.H,cs}):pcModelGeo(id,{L:o.L,H:o.L*0.35,cs});if(!g||tri(g)<=bud)break;cs*=1.3;}
  return VEGG[k]=g;}
// Höhe der Modelle: pcModelGeo skaliert nach Grundseite; für Bäume die Höhe maßgeblich
function vegGeoH(k){const g=vegGeo(k);return g;}
function vegPcApply(){return;/* Moritz 19.10.: GLB-Bäume/Felder wirken pixelig – prozedurale Bäume bleiben */if(!VEGPC.mk)return;
  for(const vk in VEGPC.old){if(VEGPC.done[vk])continue;const g=vegGeoH(vk);if(!g)continue;VEGPC.done[vk]=1;
    for(const T of VEGPC.old[vk]){const bs=T.im.geometry.boundingSphere,ng=g.clone();ng.boundingSphere=bs.clone();T.im.geometry.dispose();T.im.geometry=ng;}}
  for(const xk in VEGPC.extra){if(VEGPC.done[xk])continue;const g=vegGeoH(xk);if(!g)continue;VEGPC.done[xk]=1;const L=VEGPC.extra[xk];if(!L.length)continue;
    const n0=TREES.length;const dk=xk==='vgetr'?0.72:xk==='vweinb'?0.85:1;VEGPC.mk(L,g,(c,p)=>{const v=(0.86+hash(p[0],p[1]*3)*0.26)*dk;c.setRGB(v,v,v*0.97);},VEG_SMALL.has(xk),VEGPC.mat);for(const T of TREES.slice(n0))T.pc=xk;}
  try{dimTrees();}catch(e){}vegCk='';try{lodTrees();}catch(e){}needRender=3;}
// Weiler im Kulturstil: Häuser aus dem Stadtbausatz statt der europäischen Grundkörper
const VHG={};function vegHouseApply(){return;if(!VEGPC.mkH)return;const e=(()=>{try{return ep();}catch(er){return 0;}})(),K={};
  for(const pre of PCC_ALL){if(!MDL[pcPart(pre,'k')])continue;K['h_pc_'+pre+'_0']=VHG[pre+'0']=VHG[pre+'0']||pcGeoB(pcPart(pre,'k'),{L:0.046,H:0.05,cs:0.012,br:1.2},60);K['h_pc_'+pre+'_2']=VHG[pre+'2']=VHG[pre+'2']||pcGeoB(pcPart(pre,'g'),{L:0.064,H:0.06,cs:0.015,br:1.2},80);}
  const by={};for(const T of VEGPC.houses)T.list.forEach((p,ix)=>{let pre=null;try{pre=pcPre(p[6],cityStyle(p[6],e),e);}catch(er){}if(!pre||!K['h_pc_'+pre+'_0']||VEGPC.done['h_'+pre]||T.mats[ix].elements[0]===0)return;(by[pre]=by[pre]||[]).push(p);T.mats[ix]=new THREE.Matrix4().makeScale(0,0,0);T.im.setMatrixAt(ix,T.mats[ix]);T.im.instanceMatrix.needsUpdate=true;});
  if(!Object.keys(by).length)return;for(const pre in by){VEGPC.done['h_'+pre]=1;const L=by[pre];VEGPC.mkH(L.filter((p,j)=>j%3),K['h_pc_'+pre+'_0']);VEGPC.mkH(L.filter((p,j)=>j%3===0),K['h_pc_'+pre+'_2']);}
  try{dimTrees();}catch(er){}vegCk='';try{lodTrees();}catch(er){}needRender=3;}
// Liste nach Kacheln aufteilen; Reihenfolge je Kachel gemischt, damit eine reduzierte Anzahl gleichmäßig ausdünnt
function vegChunks(list){const g=new Map();for(const p of list){const k=Math.floor(p[0]/VEG_CH)*100000+Math.floor(p[1]/VEG_CH);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(p);}
  return[...g.values()].map(a=>a.map(p=>[hash(p[0]*17.3,p[1]*9.1),p]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]));}
function vegBounds(geo,a){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y=0;for(const p of a){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<z0)z0=p[1];if(p[1]>z1)z1=p[1];y+=p[2];}
  const g=geo.clone(),c=new THREE.Vector3((x0+x1)/2,y/a.length,(z0+z1)/2),r=Math.hypot(x1-x0,z1-z0)/2+0.4;g.boundingSphere=new THREE.Sphere(c,r);return{g,c,r};}
/* Baumkacheln außerhalb des Bildes gar nicht erst zeichnen (31.12.). Three.js r128 schaltet die Sichtprüfung bei Vielfachnetzen von selbst ab. Kugel mit Höhenunterschied der Kachel und Zugabe für Kronen und Schatten. */
function vegSicht(im,B,a){let u=1e9,o=-1e9;for(const p of a){if(p[2]<u)u=p[2];if(p[2]>o)o=p[2];}const k=new THREE.Sphere(B.c.clone(),Math.hypot(B.r,Math.max(o-B.c.y,B.c.y-u))+.8);for(const x of[im,...im.children]){x.geometry.boundingSphere=k;x.frustumCulled=true;}}
let vegCk='';
function lodTrees(){const k=Math.round(CAM.tx)+'|'+Math.round(CAM.tz)+'|'+Math.round(CAM.d*2);if(k===vegCk)return;vegCk=k;
  const R=CAM.d*2.7,dens=CAM.d<13?1:CAM.d<24?0.6:0.35;
  for(const T of TREES){if(!T.c||T.off)continue;const dx=T.c.x-CAM.tx,dz=T.c.z-CAM.tz;let on=Math.hypot(dx,dz)<R+T.r;if(on&&T.small&&CAM.d>20)on=false;T.im.visible=on;if(on)T.im.count=Math.max(1,Math.ceil(T.list.length*(T.bb?1:T.house?Math.max(dens,0.6):dens)));}}
{
  const pts=[],rocks=[];
  const CB=new Map();CAP.forEach(c=>{const k=Math.floor(c.x)+'|'+Math.floor(c.z);if(!CB.has(k))CB.set(k,[]);CB.get(k).push(c);});
  const nearCity=(x,z)=>{const fx=Math.floor(x),fz=Math.floor(z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=CB.get((fx+a)+'|'+(fz+b));if(L)for(const c of L)if((c.x-x)*(c.x-x)+(c.z-z)*(c.z-z)<0.36)return true;}return false;};
  const RB=new Map();for(const r of RIVER_PTS){const k=Math.floor(r[0]*2)+'|'+Math.floor(r[1]*2);let a=RB.get(k);if(!a)RB.set(k,a=[]);a.push(r);}
  const nearRiver=(x,z,d)=>{const fx=Math.floor(x*2),fz=Math.floor(z*2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=RB.get((fx+a)+'|'+(fz+b));if(L)for(const r of L)if((r[0]-x)**2+(r[1]-z)**2<d*d)return true;}return false;};
  // Haine (geschlossene Waldflächen): Mindestabstand über ein Raster, damit die Kronen überlappen, aber nicht stapeln
  const HG2=new Map(),frei=(x,z,d)=>{const fx=Math.floor(x/d),fz=Math.floor(z/d);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=HG2.get((fx+a)+'|'+(fz+b));if(L)for(const q of L)if((q[0]-x)**2+(q[1]-z)**2<d*d)return false;}const k=fx+'|'+fz;let L=HG2.get(k);if(!L)HG2.set(k,L=[]);L.push([x,z]);return true;};
  const hainOk=(x,z)=>!CAP.some(c=>(c.x-x)**2+(c.z-z)**2<0.56)&&isLandTex(x+0.12,z)&&isLandTex(x-0.12,z)&&isLandTex(x,z+0.09)&&isLandTex(x,z-0.11)&&!nearRiver(x,z,0.11)&&!nearCity(x,z+0.12)&&!nearCity(x,z-0.12);
  for(const Wd of WORLDS){const wp=[],haine=[];
  for(let z=Wd.Z0+0.06;z<Wd.Z0+Wd.MH;z+=0.11)for(let x=Wd.X0+0.06;x<Wd.X0+Wd.MW;x+=0.11){
    const jx=x+(hash(x,z)-0.5)*0.1,jz=z+(hash(z,x)-0.5)*0.1,lon=Wd.T.lon(jx),lat=Wd.T.lat(jz);
    if(!isLandTex(jx,jz)||nearEdge(jx,jz)||nearCity(jx,jz))continue;
    const h=heightAt(jx,jz),m=sampleGrid(MG,jx,jz);if(sampleGrid(LF,jx,jz)<0.7)continue;
    if(m>0.42&&h<2.1&&hash(jx*5.3,jz*4.1)<(h<1.25?0.2:0.14)*m&&Math.abs(heightAt(jx+.06,jz)-h)+Math.abs(heightAt(jx,jz+.06)-h)<.05){rocks.push([jx,jz,h]);}
    const dry=aridAt(lon,lat);const fo=sampleGrid(FG,jx,jz)*(1-dry);
    if(h>1.0)continue;
    const con=Math.abs(lat)>48||m>0.3?1:0,vk=vegKindF(lon,lat,dry,jx,jz,con);
    const eu=VEG_EU.has(vk);
    if(eu&&fo>=0.37){if(hash(jx*3.1,jz*2.7)<=fo*1.7&&hainOk(jx,jz)){if(frei(jx,jz,0.15))haine.push([jx,jz,h,con,1,'vhain']);}else if(hash(jz*3.7,jx)<0.3)wp.push([jx,jz,h,con,0.85,vk]);}
    else if(!eu&&/^v(dsch|koko|bamb|kief|kirs)$/.test(vk)&&fo>=(/kief|kirs/.test(vk)?0.26:0.34)){if(hash(jx*3.1,jz*2.7)<=fo*1.9&&hainOk(jx,jz)&&frei(jx,jz,0.15)){haine.push([jx,jz,h,0,1,'vhain']);if(hash(jz*5.9,jx*2.3)<0.22)wp.push([jx+0.03,jz+0.04,h,0,1.1,vk]);}else if(hash(jz*3.7,jx)<0.1)wp.push([jx,jz,h,0,1,vk]);}// v329: Regenwald als geschlossenes Kronendach
    else if(eu?fo>=0.18&&hash(jx*3.1,jz*2.7)<=fo*0.55:fo>=0.25&&hash(jx*3.1,jz*2.7)<=fo*0.95)wp.push([jx,jz,h,con,1,vk]);
    else if(dry<0.7&&m<0.35&&hash(jx*7.7,jz*1.9)<0.045)wp.push([jx,jz,h,con&&hash(jx,jz*9)<0.5?1:0,0.75,vegKindF(lon,lat,dry,jx,jz,con&&hash(jx,jz*9)<0.5?1:0)]);
    else if(h<0.8){const xk=vegExtraF(lon,lat,dry,fo,h,jx,jz);if(xk)(VEGPC.extra[xk]=VEGPC.extra[xk]||[]).push([jx,jz,h,0,1]);}
  }
  const cap=Wd.T.trees,stp=wp.length>cap?wp.length/cap:1;for(let q=0;q<wp.length;q+=stp)pts.push(wp[Math.floor(q)]);for(const p of haine)pts.push(p);}
  const trunk=new THREE.CylinderGeometry(1,1.2,1,4,1,true),ico=new THREE.IcosahedronGeometry(1,0),cone=new THREE.ConeGeometry(1,1,6,1,true);
  const P2=(geo,x,y,z,sx,sy,sz,col,ry=0)=>part(geo,x,y,z,sx,sy,sz,col,ry);
  // Bäume und Felsen: unregelmäßige Kronen, Licht von oben (Schattenseite und Kronenansatz dunkler), Felsen mit Schichtung
  const jit=(g,a,sd)=>{const q=g.index?g.toNonIndexed():g.clone(),p=q.attributes.position,M=new Map();for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(3)+','+p.getY(i).toFixed(3)+','+p.getZ(i).toFixed(3);let o=M.get(k);if(!o){const s=Math.sin(M.size*12.9898+sd*78.233)*43758.5453;o=1+(s-Math.floor(s)-0.5)*a;M.set(k,o);}p.setXYZ(i,p.getX(i)*o,p.getY(i)*o,p.getZ(i)*o);}q.computeVertexNormals();return q;};
  const lit=(G,y0,y1,lo,hi)=>{const p=G.attributes.position,n=G.attributes.normal,c=G.attributes.color;for(let i=0;i<p.count;i++){const t=clamp((p.getY(i)-y0)/(y1-y0),0,1),k=(lo+(hi-lo)*t)*(0.92+0.14*Math.max(0,n.getY(i))+0.06*Math.max(0,n.getX(i)-n.getZ(i)));c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}return G;};
  const ico1=new THREE.IcosahedronGeometry(1,0),blob=[0,1,2,3].map(s=>jit(ico1,0.3,s)),ndl=[0,1,2,3].map(s=>jit(new THREE.ConeGeometry(1,1,6,1,true),0.18,s+5)),rk=[0,1].map(s=>jit(new THREE.DodecahedronGeometry(1,0),0.35,s+9));
  const broadG=lit(mergeParts([P2(trunk,0,0.03,0,0.011,0.06,0.011,'#5b4632'),P2(blob[0],0,0.092,0,0.06,0.05,0.058,'#3e5d2c'),P2(blob[1],0.032,0.08,0.02,0.04,0.034,0.04,'#355226',1.2),P2(blob[2],-0.03,0.086,-0.016,0.038,0.034,0.04,'#46672f',2.1),P2(blob[3],0.01,0.128,0.004,0.044,0.038,0.042,'#4d6f35',0.7)]),0.04,0.16,0.62,1.18);
  const conG=lit(mergeParts([P2(trunk,0,0.025,0,0.009,0.05,0.009,'#4a3826'),P2(ndl[0],0,0.074,0,0.056,0.085,0.056,'#28432c'),P2(ndl[1],0,0.112,0,0.046,0.075,0.046,'#2c482f',0.9),P2(ndl[2],0,0.148,0,0.034,0.065,0.034,'#2f4d33',1.7),P2(ndl[3],0,0.186,0,0.021,0.055,0.021,'#3a5d3d',2.6)]),0.03,0.21,0.6,1.15);
  const rockG=lit(mergeParts([P2(rk[0],0,0.014,0,0.048,0.034,0.04,'#8c867b'),P2(rk[1],0.036,0.006,0.02,0.026,0.02,0.024,'#7a746a',1.1)]),-0.01,0.05,0.7,1.12);
  const mat=seasonize(new THREE.MeshLambertMaterial({vertexColors:true}),false,true),matB=seasonize(new THREE.MeshLambertMaterial({vertexColors:true}),true,true);
  const mk=(all,geo0,tintFn,rot,mt)=>{for(const list of vegChunks(all)){const B=vegBounds(geo0,list),geo=B.g;const im=new THREE.InstancedMesh(geo,mt||mat,Math.max(1,list.length)),q=new THREE.Quaternion(),c=new THREE.Color(),mats=[],Y=new THREE.Vector3(0,1,0);
    im.setMatrixAt(0,new THREE.Matrix4().makeScale(0,0,0));
    list.forEach((p,i)=>{const s0=(0.75+hash(p[0]*7,p[1]*5)*0.6)*(p[4]||1)*(rot?1:0.74),sy=s0*(0.85+hash(p[1],p[0])*0.4);q.setFromAxisAngle(Y,rot?hash(p[0]*3,p[1]*11)*6.28:hash(p[0],p[1]*7)*6.28);
      const m=new THREE.Matrix4().compose(new THREE.Vector3(p[0],p[2]-0.012,p[1]),q,new THREE.Vector3(s0,sy,s0*(rot?0.8+hash(p[1]*3,p[0])*0.5:1)));mats.push(m);im.setMatrixAt(i,m);tintFn(c,p);im.setColorAt(i,c);});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;vegSicht(im,B,list);scene.add(im);TREES.push({im,list,mats,c:B.c,r:B.r,small:!!rot});}};
  const tint=(c,p)=>{const v=0.8+hash(p[0],p[1]*3)*0.38,hh=hash(p[0]*13,p[1]);c.setRGB(v*(0.94+0.14*hh),v,v*(0.92+0.08*(1-hh)));};
  mk(pts.filter(p=>p[3]&&!p[5]),conG,tint);mk(pts.filter(p=>!p[3]&&!p[5]),broadG,tint,false,matB);
  // Klima-Bäume: zunächst prozedural, nach dem Laden der Pflanzen-Modelle wird die Geometrie getauscht
  for(const vk of new Set(pts.filter(p=>p[5]).map(p=>p[5]))){const L=pts.filter(p=>p[5]===vk),n0=TREES.length,cf=VEG_CON.has(vk);mk(L,cf?conG:broadG,tint,false,cf?mat:matB);VEGPC.old[vk]=TREES.slice(n0);}
  {const cap=14000,tot=Object.values(VEGPC.extra).reduce((a,l)=>a+l.length,0);if(tot>cap){const f=cap/tot;for(const k in VEGPC.extra){const l=VEGPC.extra[k],o=[];for(let q=0;q<l.length;q+=1/f)o.push(l[Math.floor(q)]);VEGPC.extra[k]=o;}}}
  VEGPC.mk=mk;VEGPC.tint=tint;VEGPC.mat=mat;
  {const rt=(c,p)=>{const v=0.56+hash(p[0]*2,p[1])*0.2,m=hash(p[1]*5,p[0]*3)*0.08;c.setRGB(v*(1.0+m*0.3),v*(0.98+m*0.1),v*(0.93-m));};
   for(const[vk,f]of[['vfelsa',p=>hash(p[0]*3,p[1])<0.34],['vfelsb',p=>{const q=hash(p[0]*3,p[1]);return q>=0.34&&q<0.67;}],['vfelsc',p=>hash(p[0]*3,p[1])>=0.67]]){const n0=TREES.length;mk(rocks.filter(f),rockG,rt,true);VEGPC.old[vk]=TREES.slice(n0);}}
  // Weiler im Umland der Hauptorte
  const houses=[];
  PROV_DEF.forEach((d,i)=>{
    let sd=i*7919+3;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const cells=PROV_TILES[i];if(!cells.length)return;
    const nH=0;let made=0;
    for(let tries=0;tries<40&&made<nH;tries++){
      const c=cells[Math.floor(rr()*cells.length)],x=c.x+(rr()-0.5)*0.4,z=c.z+(rr()-0.5)*0.4,dc=Math.hypot(x-CAP[i].x,z-CAP[i].z);
      if(dc<0.75||pidAt(x,z)!==i||!isLandTex(x,z)||nearEdge(x,z)||sampleGrid(MG,x,z)>0.3||sampleGrid(FG,x,z)>0.5||sampleGrid(LF,x,z)<0.8)continue;
      made++;const n=2+Math.floor(rr()*2),north=d.lat>46.5;
      for(let k=0;k<n;k++){const hx=x+(rr()-0.5)*0.2,hz=z+(rr()-0.5)*0.2;if(!isLandTex(hx,hz)||sampleGrid(LF,hx,hz)<0.86)continue;houses.push([hx,hz,heightAt(hx,hz),k===0&&rr()<0.35?2:rr()<0.3?3:(north?1:0),0.85+rr()*0.4,rr()*6.28,i]);}
    }
  });
  const pl=new THREE.PlaneGeometry(1,1),dw=(x,c)=>[P2(pl,x,0.009,0.0192,0.009,0.018,1,'#4a3424'),P2(pl,x+0.016,0.022,0.0192,0.007,0.007,1,'#2e2620')];
  const hS=mergeParts([P2(PG.box,0,0.017,0,0.05,0.034,0.038,'#ddd1b5'),P2(PG.roof,0,0.046,0,0.05,0.026,0.038,'#9c5a40'),...dw(-0.01),P2(PG.box,0.016,0.058,-0.008,0.007,0.016,0.007,'#b8ac94')]);
  const hN=mergeParts([P2(PG.box,0,0.016,0,0.05,0.032,0.036,'#a88a64'),P2(PG.roof,0,0.047,0,0.054,0.034,0.04,'#7d6a45'),...dw(0.008),P2(PG.box,-0.014,0.06,0.006,0.007,0.016,0.007,'#7a6a58')]);
  const mkH=(all,geo0)=>{for(const list of vegChunks(all)){const B=vegBounds(geo0,list),geo=B.g;const im=new THREE.InstancedMesh(geo,VCMAT,Math.max(1,list.length)),q=new THREE.Quaternion(),c=new THREE.Color(),mats=[],Y=new THREE.Vector3(0,1,0);
    im.setMatrixAt(0,new THREE.Matrix4().makeScale(0,0,0));
    list.forEach((p,i)=>{q.setFromAxisAngle(Y,p[5]);const m=new THREE.Matrix4().compose(new THREE.Vector3(p[0],p[2]-0.008,p[1]),q,new THREE.Vector3(p[4],p[4],p[4]));mats.push(m);im.setMatrixAt(i,m);const v=0.85+hash(p[0]*3,p[1]*5)*0.25;c.setRGB(v,v*0.98,v*0.95);im.setColorAt(i,c);});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);TREES.push({im,list,mats,c:B.c,r:B.r,house:true,small:true});}};
  const hT=mergeParts([P2(PG.box,0,0.017,0,0.05,0.034,0.038,'#d8ccb0'),P2(PG.box,0.034,0.04,0,0.022,0.08,0.022,'#cfc2a4'),P2(PG.roof,0.034,0.092,0,0.026,0.03,0.026,'#8a4e38'),P2(PG.roof,0,0.046,0,0.05,0.026,0.038,'#9c5a40')]);
  const hB=mergeParts([P2(PG.box,0,0.014,0,0.064,0.028,0.034,'#8a6e4c'),P2(PG.roof,0,0.038,0,0.07,0.026,0.04,'#a08550'),P2(PG.box,0.05,0.008,0.03,0.018,0.016,0.018,'#c9b071')]);
  {const n0=TREES.length;mkH(houses.filter(h=>h[3]===0),hS);mkH(houses.filter(h=>h[3]===1),hN);mkH(houses.filter(h=>h[3]===2),hT);mkH(houses.filter(h=>h[3]===3),hB);VEGPC.houses=TREES.slice(n0);VEGPC.mkH=mkH;}
}
function dimTrees(){const Z=new THREE.Matrix4().makeScale(0,0,0),e=ep();for(const T of TREES){if(T.H){const a=T.im.instanceMatrix.array,an=[];let neu=false;for(let i=0;i<T.H.length;i++){const id=T.id[i];let on=an[id];if(on===undefined)on=an[id]=id<NOPB?isAct(id)&&isKnown(id):id<SEA&&id-NOPB<=e;const h=on?T.H[i]:0,o=i*16;if(a[o]!==h){a[o]=a[o+5]=a[o+10]=h;neu=true;}}if(neu)T.im.instanceMatrix.needsUpdate=true;continue;}
    T.list.forEach((p,i)=>{const id=pidAt(p[0],p[1]),on=id<NOPB?isAct(id)&&isKnown(id):id<SEA&&id-NOPB<=e;T.im.setMatrixAt(i,on?T.mats[i]:Z);});T.im.instanceMatrix.needsUpdate=true;}}
// ---------- Bewuchs und Felsen als Bildkarten: ein Atlas (img/veg_bb.json), je Art 3 Varianten; ersetzt die prozeduralen Grundkörper ----------
// Europa/Mittelmeer (Bäume, Haine, Felsen): in Blender modelliert und im Blickwinkel der Karte gerendert (dev/pc/karte_bb); diese Einträge haben
// zusätzlich Fußpunkt (anker) und Größe in Karteneinheiten, stehen der Kamera voll zugewandt und werden nicht gespiegelt (Licht von links).
// Übrige Klimazonen: Moritz' gemalte Bilder (PC-Auftrag 8). alphaTest, Jahreszeiten wie die übrigen Bäume. Lädt der Atlas nicht, bleiben die Grundkörper.
const VEGBB={st:0,tex:null,mat:null,meta:null,n:0,
  // Höhe je Bildart (Karteneinheiten) und Jahreszeit: 1 Laub (Herbstfarbe, Winter kahl-grau), 0.5 Nadel (nur Schnee), 0 immergrün/tropisch
  H:{eiche:0.19,buche:0.2,tanne:0.2,birke:0.19,olive:0.14,zypresse:0.2,dattelpalme:0.2,kokospalme:0.21,dschungelbaum:0.21,bambus:0.15,kiefer_ostasien:0.17,kirschbaum:0.16,akazie:0.17,baobab:0.2,saguaro:0.13,steppengras:0.08,busch:0.06,schilf:0.075},
  SEA:{eiche:1,buche:1,birke:1,kirschbaum:1,tanne:0.5,kiefer_ostasien:0.5,zypresse:0.5,pinie:0.5,hain_laub:1,hain_med:0.5,hain_nadel:0.5},
  VK:{vdsch:'dschungelbaum',vkoko:'kokospalme',vbamb:'bambus',vkirs:'kirschbaum',vkief:'kiefer_ostasien',vtann:'tanne',veich:'eiche',vbuch:'buche',vbirk:'birke',volive:'olive',vzypr:'zypresse',vsagu:'saguaro',vbaob:'baobab',vakaz:'akazie',vgras:'steppengras',vhain:'hain_laub',vfelsa:'fels',vfelsb:'fels',vfelsc:'fels'}};
// Bildart je Standort: Klima-Art aus vegKindF, dazu Tropen, Savanne, Trockenwälder Indiens/Amerikas und Oasen nach Länge/Breite
function vegBBArt(p,vk){const r=hash(p[0]*3.9,p[1]*6.1);if(vk==='vpalm')return r<0.85?'dattelpalme':'busch';if(vk==='vschilf')return'schilf';
  const V=VEGBB.VK[vk];if(/^v(sagu|baob|akaz|gras)$/.test(vk))return V;
  const W=worldAt(p[0],p[1]);if(!W)return V;const lon=W.T.lon(p[0]),lat=W.T.lat(p[1]),dry=aridAt(lon,lat),tr=tropAt(lon,lat);
  if(V==='fels')return V;
  if(vk==='vhain'&&(tr>0.3||Math.abs(lat)<26))return'hain_tropen';
  if(vk==='vhain'&&lon>95)return r<(lat>42?0.6:0.3)?'hain_nadel':'hain_laub';
  if(vk==='vhain')return lat>57||(p[3]&&r<(lat>45?0.8:0.3))?'hain_nadel':lat<44.5?'hain_med':'hain_laub';
  if(lon>-13&&lon<46&&lat>27){// Europa und Mittelmeerraum
    if(vk==='vbirk')return'birke';if(lat<34&&dry>0.4)return r<0.55?'dattelpalme':r<0.8?'olive':'pinie';
    if(vk==='vtann')return lat<44&&r<0.45?'pinie':'tanne';
    if(vk==='vzypr')return r<0.3?'zypresse':r<0.72?'pinie':'busch';
    if(vk==='volive')return r<0.45?'olive':r<0.68?'pinie':r<0.86?'busch':'eiche';
    return lat<45&&r<0.25?'pinie':lat<45&&r<0.33?'busch':V||'eiche';}
  if(vk==='vkirs'&&lon<129)return'kiefer_ostasien';// Kirschblüte nur in Japan
  if(vk==='vbamb'||vk==='vkirs'||vk==='vkief')return V;// Ostasien wie bisher
  if(lon>60&&lon<135&&lat>41&&dry>0.2)return r<0.55?'birke':'tanne';// Steppenrand Innerasiens: Birken und Lärchen statt Eichen
  if(tr>0.45||vk==='vdsch'||vk==='vkoko'){if(lon>85&&r<0.2)return'bambus';return r<0.74?'dschungelbaum':'kokospalme';}
  if(lon>60&&lon<100&&lat<31){if(dry>0.35)return r<0.7?'akazie':'dschungelbaum';return r<0.62?'dschungelbaum':r<0.8?'bambus':'akazie';}
  if(lon>92&&lat<24)return r<0.6?'dschungelbaum':r<0.82?'bambus':'kokospalme';
  if(lon>-18&&lon<52&&lat<15.5&&lat>-36){if(dry>0.35)return r<0.78?'akazie':'baobab';return r<0.6?'dschungelbaum':'akazie';}
  if(lon<-30&&lat<27&&lat>-32){if(dry>0.35)return lat>14&&r<0.3?'saguaro':'akazie';return r<0.75?'dschungelbaum':'kokospalme';}
  if(lon>-18&&lon<61&&lat<34&&dry>0.4)return r<0.7?'dattelpalme':'olive';
  return V||'eiche';}
// Lichtung um Heere: Wald direkt an und vor einem Heer wird ausgeblendet, damit die Figuren lesbar bleiben (16 Heere nahe der Bildmitte)
const VEGHEER={value:Array.from({length:16},()=>new THREE.Vector2(-999,-999))};let vegHeerF=-1;
function vegHeer(){const f=renderer.info.render.frame;if(f===vegHeerF)return;vegHeerF=f;const L=[];try{for(const t of TOK.values())if(t.g.visible){const q=t.g.position;L.push([(q.x-CAM.tx)**2+(q.z-CAM.tz)**2,q.x,q.z]);}}catch(e){}
  L.sort((a,b)=>a[0]-b[0]);VEGHEER.value.forEach((v,i)=>L[i]?v.set(L[i][1],L[i][2]):v.set(-999,-999));}
function vegBBMat(tex){const U=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},uSea:TU.uSea,uSunC:TU.uSunC,uAmbC:TU.uAmbC,uDim:{value:1}}]);U.map.value=tex;U.uSea=TU.uSea;U.uSunC=TU.uSunC;U.uAmbC=TU.uAmbC;U.uDim=VEGDIM;U.uHeer=VEGHEER;
  return new THREE.ShaderMaterial({uniforms:U,fog:true,
    vertexShader:`attribute vec4 aUV;attribute vec4 aK;attribute float aA;varying vec2 vUv;varying float vB;varying float vS;varying float vSn;varying vec2 vL;varying vec2 vW;uniform vec2 uHeer[16];
#include <fog_pars_vertex>
void main(){vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);
 if(aA<=0.001){sx*=0.5;sy*=0.5;}else{sx*=0.64;sy*=0.64;}
 for(int i=0;i<16;i++){vec2 d=c.xz-uHeer[i];if(abs(d.x)<0.3&&d.y>-0.26&&d.y<0.48){sx=0.;sy=0.;}}
 vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);r.y=0.;r=normalize(r+vec3(1e-5,0.,0.));
 vec3 cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 up=normalize(mix(vec3(0.,1.,0.),cu,aA>0.001?1.0:0.35));
 vec3 wp=c.xyz+r*(position.x*sx*aK.x)+up*((position.y-aA)*sy);
 if(aA>0.001)wp+=normalize(cameraPosition-c.xyz)*(aA*sy*1.1+0.025);// sonst schneidet das Gelände den vorderen Kronenrand ab
 float u=aK.y>0.5?uv.x:1.-uv.x;vUv=vec2(mix(aUV.x,aUV.z,u),mix(aUV.y,aUV.w,uv.y));vB=aK.z;vSn=step(1.5,aK.w);vS=aK.w-2.0*vSn;vL=vec2(position.x+.5,uv.y);vW=c.xz;
 vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:STIMMUNG+`uniform sampler2D map;uniform float uSea;uniform float uDim;uniform vec3 uSunC;uniform vec3 uAmbC;varying vec2 vUv;varying float vB;varying float vS;varying float vSn;varying vec2 vL;varying vec2 vW;
#include <fog_pars_fragment>
float wh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 t=texture2D(map,vUv);float al=clamp((t.a-.5)/max(fwidth(t.a),1e-3)+.5,0.,1.);if(al<.06)discard;vec3 c=t.rgb;
 float gd=c.g-max(c.r,c.b);if(gd>0.02&&vS>0.){float L=dot(c,vec3(0.33));
  if(uSea>1.5&&uSea<2.5&&vS>0.75)c=mix(c,mix(vec3(0.50,0.45,0.24),mix(vec3(0.60,0.44,0.20),vec3(0.56,0.33,0.19),step(0.72,fract(vB*61.0))),smoothstep(0.30,0.55,fract(vB*37.0)))*(0.55+L*1.3),0.46);
  else if(uSea>2.5)c=vS>0.75?mix(c,vec3(0.45,0.38,0.31)*(0.75+L),0.55):mix(c,vec3(0.88,0.9,0.94)*(0.8+L*0.3),0.3);
  else if(uSea<0.5&&vS>0.75)c*=vec3(0.97,1.05,0.94);}
 float L2=dot(c,vec3(0.3,0.59,0.11));c=mix(c,vec3(L2)*vec3(1.04,1.0,0.86),0.16);
 if(uSea>2.5&&vSn>0.5){float k=smoothstep(0.30,0.62,L2*1.25+vL.y*0.22-0.06);c=mix(c*vec3(0.80,0.82,0.84),vec3(0.80,0.82,0.85)*(0.70+0.45*L2),k*0.62);}
 float ty=fract(vB*53.0),gw=wn(vW*1.35)*.65+wn(vW*3.7+7.)*.35;c*=mix(vec3(0.90,0.98,0.94),vec3(1.05,1.0,0.90),ty*.45+gw*.55)*mix(.98,1.28,gw);/* v441: große, weiche Farbflächen im Wald statt Baum für Baum gleich */// v310: jeder Baum mit eigenem Grün, Krone oben links im Licht, unten im Schatten
 c*=mix(0.84,1.08,smoothstep(0.05,0.95,vL.y*0.8+(1.0-vL.x)*0.2));
 c*=vB*(uAmbC*0.42+uSunC*0.5)*uDim;
 gl_FragColor=vec4(stimmung(c),al);
#include <fog_fragment>
}`,alphaToCoverage:true,extensions:{derivatives:true}});}
function vegBBLoad(){if(VEGBB.st||typeof fetch==='undefined')return;VEGBB.st=1;
  fetch('img/veg_bb.json').then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.img||!j.t){VEGBB.st=3;return;}const im=new Image();
    im.onload=()=>{try{const t=new THREE.Texture(im);t.flipY=true;t.anisotropy=2;t.needsUpdate=true;VEGBB.tex=t;VEGBB.meta=j.t;for(const k of[1,2,3])if(j.t['hain_laub_'+k]&&!j.t['hain_tropen_'+k])j.t['hain_tropen_'+k]=j.t['hain_laub_'+k];VEGBB.mat=vegBBMat(t);vegBBBuild();VEGBB.st=2;}catch(e){VEGBB.st=3;console.warn('Pflanzen-Billboards',e);}};
    im.onerror=()=>{VEGBB.st=3;};im.src=j.img;}).catch(e=>{VEGBB.st=3;console.warn('Pflanzen-Billboards',e);});}
// Bodenschatten je Baum: weiche Ellipse, von der Sonne weg gestreckt
let VEGSHM=null;function VEGSH(){return VEGSHM||(VEGSHM=SCHATTEN.mat(.4,`attribute vec4 aK;attribute float aA;uniform vec2 uS;uniform vec2 uHeer[16];varying vec2 vU;
void main(){vec3 c=instanceMatrix[3].xyz;float H=length(instanceMatrix[0].xyz);float r=H*(aA<=0.001?0.2:0.26)*clamp(aK.x,0.4,1.4);
 for(int i=0;i<16;i++){vec2 d=c.xz-uHeer[i];if(abs(d.x)<0.3&&d.y>-0.26&&d.y<0.48)r=0.;}
 vec2 a=normalize(uS);float l=r*1.7;vec2 q=c.xz-a*r*0.9+(-a*position.x*l)+vec2(-a.y,a.x)*position.z*r;vU=position.xz;
 gl_Position=projectionMatrix*viewMatrix*vec4(q.x,c.y+0.014,q.y,1.);}`,{uHeer:VEGHEER},'uniform float uA;varying vec2 vU;void main(){float a=uA*smoothstep(1.0,0.35,length(vU));if(a<0.02)discard;gl_FragColor=vec4(0.05,0.05,0.03,a);}'));}
// Wo im Winter Schnee liegt (für Bäume und Dächer)
function schneeLand(x,z){const W=worldAt(x,z);return!!W&&Math.abs(W.T.lat(z))+Math.sin(x*3.1+z*1.7)*0.9+Math.sin(x*37.7+z*51.3)*0.7>45.2;}
function vegBBMesh(all){// all: [x,z,h,nadel,scale], Art in p.art
  const M=VEGBB.meta,V={};let n=0;
  for(const L of vegChunks(all)){const base=new THREE.PlaneGeometry(1,1);base.translate(0,0.5,0);const B=vegBounds(base,L),g=new THREE.InstancedBufferGeometry();
    g.index=B.g.index;g.setAttribute('position',B.g.attributes.position);g.setAttribute('uv',B.g.attributes.uv);g.boundingSphere=B.g.boundingSphere;
    const uvA=new Float32Array(L.length*4),kA=new Float32Array(L.length*4),aA=new Float32Array(L.length),Hs=new Float32Array(L.length),ids=new Uint16Array(L.length),mats=null,m=new THREE.Matrix4(),im=new THREE.InstancedMesh(g,VEGBB.mat,Math.max(1,L.length));
    L.forEach((p,i)=>{const art=p.art,vars=V[art]||(V[art]=[1,2,3].map(v=>M[art+'_'+v]).filter(Boolean));
      const r=hash(p[0]*13.7,p[1]*7.3),v=vars[Math.floor(r*vars.length)%vars.length],neu=v.length>5,h1=hash(p[0]*7,p[1]*5);
      const H=(art==='fels'?.62:1)*(neu?v[6]*(0.86+h1*0.3)*((p[4]||1)<1?0.85:1):(VEGBB.H[art]||0.18)*1.15*(0.78+h1*0.5)*(p[4]||1));
      uvA.set([v[0],v[1],v[2],v[3]],i*4);kA.set([v[4],!neu&&hash(p[1]*3.3,p[0]*1.7)<0.5?1:0,(art==='fels'?0.62:art==='fels'?0.62:neu?1.14:0.88)+hash(p[0]*2.1,p[1]*9.7)*0.22,(VEGBB.SEA[art]||0)+(schneeLand(p[0],p[1])?2:0)],i*4);aA[i]=neu?Math.max(v[5],0.002):0;
      m.makeScale(H,H,H);m.setPosition(p[0],p[2]-(art==='fels'?H*.2:0.006),p[1]);Hs[i]=H;ids[i]=pidAt(p[0],p[1]);im.setMatrixAt(i,m);});
    g.setAttribute('aUV',new THREE.InstancedBufferAttribute(uvA,4));g.setAttribute('aK',new THREE.InstancedBufferAttribute(kA,4));g.setAttribute('aA',new THREE.InstancedBufferAttribute(aA,1));
    im.onBeforeRender=vegHeer;{const sg=new THREE.InstancedBufferGeometry(),f=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);sg.index=f.index;sg.setAttribute('position',f.attributes.position);sg.setAttribute('aK',g.attributes.aK);sg.setAttribute('aA',g.attributes.aA);const sh=new THREE.InstancedMesh(sg,VEGSH(),1);sh.instanceMatrix=im.instanceMatrix;sh.count=L.length;sh.frustumCulled=false;sh.renderOrder=3.6;sh.onBeforeRender=vegHeer;im.add(sh);}vegSicht(im,B,L);scene.add(im);TREES.push({im,list:L,mats,H:Hs,id:ids,c:B.c,r:B.r+0.3,bb:true});n+=L.length;}
  return n;}
// Waldboden und Schlagschatten in die Bodenkarte malen (einmalig): dunkler Unterwuchs unter Hainen, Schatten nach Osten (Sonne von Westen)
function vegGround(all){for(const Wd of WORLDS){if(!Wd.texc)continue;const g=Wd.texc.getContext('2d'),kx=Wd.texc.width/Wd.MW,kz=Wd.texc.height/Wd.MH;let n=0;
  const VL={},fleck=(x,z,rx,rz,col)=>{g.setTransform(rx*kx,0,0,rz*kz,(x-Wd.X0)*kx,(z-Wd.Z0)*kz);let gr=VL[col];if(!gr){gr=VL[col]=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(0.55,col);gr.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));}   // ein Verlauf je Farbe: einzeln angelegt kostete das ein Fünftel des Starts
    g.fillStyle=gr;g.fillRect(-1,-1,2,2);};
  g.save();
  for(const p of all){const x=p[0],z=p[1];if(x<Wd.X0||x>=Wd.X0+Wd.MW||z<Wd.Z0||z>=Wd.Z0+Wd.MH)continue;const a=p.art;n++;
    if(a.startsWith('hain')){fleck(x,z,0.15,0.12,'rgba(58,72,40,0.26)');fleck(x+0.04,z-0.02,0.12,0.09,'rgba(34,42,28,0.12)');}
    else if(a==='fels')fleck(x+0.022,z-0.004,0.036,0.022,'rgba(30,27,22,0.28)');
    else if(a!=='schilf'&&a!=='steppengras'){const s=(a==='busch'?0.6:1)*(p[4]||1);fleck(x+0.03*s,z-0.006,0.05*s,0.028*s,'rgba(24,32,20,0.24)');}}
  g.restore();g.setTransform(1,0,0,1,0,0);if(n)Wd.tex.needsUpdate=true;}}
function vegBBBuild(){const all=[],by={},add=(p,vk)=>{const q=p.slice(0,5);q.art=vegBBArt(p,vk);all.push(q);by[q.art]=(by[q.art]||0)+1;
    // v310: kleinere Kronen, dafür Nachbarbäume – gleiche gezeichnete Fläche, aber Wald statt einzelner Riesen
    if(/^(fels|schilf|steppengras|saguaro)$/.test(q.art))return;const W0=worldAt(p[0],p[1]),l0=W0?W0.T.lon(p[0]):0,b0=W0?W0.T.lat(p[1]):0,kern=l0>-12&&l0<60&&b0>28;const nb=q.art.startsWith('hain')?(kern?2:hash(p[0],p[1]*3)<.5?1:0):!kern?0:hash(p[0]*4.7,p[1]*8.3)<.62?1:0;
    for(let k=0;k<nb;k++){const w=hash(p[0]*5.1+k,p[1]*3.7)*6.283,d=(q.art.startsWith('hain')?.1:.075)*(.7+.6*hash(p[0]*2.2,p[1]*6.6+k)),x=p[0]+Math.cos(w)*d,z=p[1]+Math.sin(w)*d*.8;
      if(!isLandTex(x,z)||pidAt(x,z)!==pidAt(p[0],p[1]))continue;const h=heightAt(x,z);if(h<.012)continue;const e=[x,z,h,p[3],(p[4]||1)*(.72+.35*hash(z*3.1,x*7.7))];e.art=q.art;all.push(e);}};
  // prozedurale Klima-Bäume und Felsen aus, ihre Standorte als Bildkarten; dazu Palmen, Savanne, Kakteen, Steppengras und Schilf
  for(const vk in VEGPC.old){if(!VEGBB.VK[vk])continue;for(const T of VEGPC.old[vk]){T.off=true;T.im.visible=false;for(const p of T.list)add(p,vk);}}
  for(const xk of['vpalm','vsagu','vbaob','vakaz','vgras'])for(const p of VEGPC.extra[xk]||[])add(p,xk);
  for(const p of vegReedPts())add(p,'vschilf');
  // v312: Streuobst, Macchia und Einzelbäume im offenen Land, damit zwischen Wald und Stadt keine leere Fläche bleibt
  let str=0;for(const Wd of WORLDS){const T=Wd.T;if(!T)continue;for(let gz=Wd.Z0+.2;gz<Wd.Z0+Wd.MH;gz+=.34)for(let gx=Wd.X0+.2;gx<Wd.X0+Wd.MW;gx+=.34){const r=hash(gx*3.3,gz*7.9),kl=vnoise(gx*.8+3,gz*.8)*.6+vnoise(gx*2.1,gz*2.1+9)*.4;if(r>clamp((kl-.36)*2.6,.04,.85))continue;
    const x=gx+(hash(gx*9.1,gz)-.5)*.3,z=gz+(hash(gz*5.7,gx)-.5)*.3;if(!isLandTex(x,z))continue;const lat=T.lat(z),lon=T.lon(x);if(lat>64||!(lon>-12&&lon<60&&lat>28)&&r>.2||aridAt(lon,lat)>.55)continue;const h=heightAt(x,z);if(h<.018||h>.5)continue;const id=pidAt(x,z);if(id>=NOPB||!CAP[id]||Math.hypot(x-CAP[id].x,z-CAP[id].z)<.62)continue;
    const n=r<.12?3:r<.3?2:1,med=lat<44&&lat>28,w=worldAt(x,z);for(let k=0;k<n;k++){const X=x+(hash(x*7+k,z)-.5)*.13,Z=z+(hash(z*7+k,x)-.5)*.11;if(!isLandTex(X,Z))continue;const q=hash(X*17,Z*13),e=[X,Z,heightAt(X,Z),0,.7+.4*q];e.art=k===0&&r<.2?(med?(q<.5?'olive':'pinie'):lat>=44?(q<.5?'eiche':'birke'):'busch'):'busch';if(!e.art||!VEGBB.meta[e.art+'_1'])e.art='busch';all.push(e);str++;}}}
  by.streu=str;
  VEGBB.n=vegBBMesh(all);VEGBB.by=by;
  try{vegGround(all);}catch(e){console.warn('Waldboden',e);}
  try{dimTrees();}catch(e){}vegCk='';try{lodTrees();}catch(e){}needRender=3;}
// Schilf an Flussufern: neben den Flusspunkten, nicht im Wasser, nicht an Städten, nicht im hohen Norden
function vegReedPts(){const out=[];for(let i=0;i<RIVER_PTS.length;i+=2){const[x0,z0]=RIVER_PTS[i];
  for(let k=0;k<2;k++){const a=hash(x0*3+k,z0*7)*6.283,d=0.075+hash(z0*5,x0+k)*0.06,x=x0+Math.cos(a)*d,z=z0+Math.sin(a)*d;
    if(!isLandTex(x,z)||nearEdge(x,z))continue;let ok=true;for(let j=Math.max(0,i-6);j<Math.min(RIVER_PTS.length,i+7);j++){const q=RIVER_PTS[j];if((q[0]-x)**2+(q[1]-z)**2<0.0036){ok=false;break;}}if(!ok)continue;
    if(CAP.some(c=>(c.x-x)**2+(c.z-z)**2<0.45))continue;const h=heightAt(x,z);if(h>0.9)continue;out.push([x,z,h,0,0.8+hash(x,z)*0.4]);}}
  return out;}
try{vegBBLoad();}catch(e){console.warn('Pflanzen-Billboards',e);}
function cityParts(pi){
  const d=PROV_DEF[pi],P=S?S.prov[pi]:{b:{walls:d.gar>=14?1:0}},e=ep(),north=d.lat>47;let seed=pi*977+13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const parts=[],R0=d.cap?0.36:0.3;
  const nh=10+Math.round(d.tax/3)+(d.cap?10:0),roofC=north?(e>=2?'#5b5650':'#6b5038'):'#b8562f',wallC=north&&e<=1?'#8a6c4c':'#ece4d2';
  const SC=d.cap?1.7:1.25;
  for(let k=0;k<nh;k++){const a=rnd()*Math.PI*2,rr=0.06+Math.sqrt(rnd())*(R0*0.86-0.06),w=0.045+rnd()*0.03,dd=0.045+rnd()*0.035,h=0.035+rnd()*0.04,x=Math.cos(a)*rr,z=Math.sin(a)*rr;if(!isLandTex(CAP[pi].x+x*SC,CAP[pi].z+z*SC))continue;
    parts.push(part(PG.box,x,h/2,z,w,h,dd,wallC,-a));parts.push(part(PG.roof,x,h+0.02,z,w,0.04,dd,roofC,-a));}
  if(e===0){parts.push(part(PG.box,0,0.012,0,0.19,0.024,0.13,'#d9cfb8'));parts.push(part(PG.box,0,0.05,0,0.12,0.06,0.08,'#efe7d6'));for(const[cx,cz]of[[-0.08,-0.05],[-0.027,-0.05],[0.027,-0.05],[0.08,-0.05],[-0.08,0.05],[-0.027,0.05],[0.027,0.05],[0.08,0.05]])parts.push(part(PG.cyl,cx,0.055,cz,0.008,0.065,0.008,'#f4eee2'));parts.push(part(PG.box,0,0.092,0,0.18,0.016,0.12,'#e8e0cc'));parts.push(part(PG.roof,0,0.118,0,0.18,0.04,0.12,'#b0552f'));}
  else if(e===1){parts.push(part(PG.cyl,0,0.1,0,0.045,0.2,0.045,'#b9ad94'));parts.push(part(PG.cone,0,0.24,0,0.055,0.08,0.055,'#6a5848'));}
  else if(e<=3){parts.push(part(PG.box,0,0.05,0,0.07,0.1,0.15,'#d0c4a8'));parts.push(part(PG.cyl,0,0.13,0.06,0.03,0.26,0.03,'#d0c4a8'));parts.push(part(PG.cone,0,0.31,0.06,0.035,0.12,0.035,'#5b5650'));}
  else{parts.push(part(PG.box,0,0.05,0,0.16,0.1,0.12,'#e2d8c2'));parts.push(part(PG.sph,0,0.11,0,0.06,0.06,0.06,'#7a8a86'));}
  const wl=P.b.walls||0;
  if(wl>0){const n=26,wr=R0+0.02,wh=0.04+0.015*wl;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;parts.push(part(PG.box,Math.cos(a)*wr,wh/2,Math.sin(a)*wr,0.025,wh,2*Math.PI*wr/n*1.05,'#a89c84',-a));}
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2+0.3;parts.push(part(PG.cyl,Math.cos(a)*wr,wh*0.75,Math.sin(a)*wr,0.025,wh*1.5,0.025,'#9a8e78'));}}
  return parts;
}
// ---------- Prozedurale Schiffe je Epoche (Kampagnenkarte): Rumpf, Deck, Masten, Segel, Riemen, Takelage ----------
// Modell: Länge 1 entlang +z (Bug vorn), Wasserlinie y=0. Rückgabe {b: Geometrie mit Vertexfarben, f: Fraktionsteile (weiß, per Material eingefärbt)}
const SHIPLIB=(()=>{const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),C=c=>new T.Color(c);
  const acc=()=>({P:[],N:[],C:[]});
  const add=(A,g,m,col)=>{let q=g.index?g.toNonIndexed():g.clone();if(!q.attributes.normal)q.computeVertexNormals();if(m)q.applyMatrix4(m);const p=q.attributes.position,n=q.attributes.normal;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);A.P.push(x,y,z);A.N.push(n.getX(i),n.getY(i),n.getZ(i));const c=typeof col==='function'?col(x,y,z):col;A.C.push(c.r,c.g,c.b);}q.dispose();};
  const geo=A=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(A.N,3));g.setAttribute('color',new T.Float32BufferAttribute(A.C,3));g.computeBoundingSphere();return g;};
  const M=(x,y,z,rx,ry,rz,sx,sy,sz)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),V(sx==null?1:sx,sy==null?(sx==null?1:sx):sy,sz==null?(sx==null?1:sx):sz));
  const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,6),cyl8=new T.CylinderGeometry(1,1,1,8);
  // Stab zwischen zwei Punkten (Masten, Rahen, Taue, Riemen)
  const rod=(A,a,b,r,col,seg)=>{const d=b.clone().sub(a),L=d.length(),m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(r,L,r));add(A,seg||cyl,m,col);};
  // Rumpf als Loft: Spanten von Heck (t=0) bis Bug (t=1)
  const hull=(A,o)=>{const N=o.n||28,K=o.k||10,pos=[],idx=[],cols=[];const shp=o.shape||1.7,full=o.full||0.75;
    const sec=t=>{const s=2*t-1,w=o.B/2*Math.pow(Math.max(0,1-Math.pow(Math.abs(s),shp)),full)*(s>0?1:o.stern||1),top=o.h+o.sheer*s*s+(s>0?o.bowUp||0:o.sternUp||0)*Math.pow(Math.abs(s),4),bot=-o.draft*(1-Math.pow(Math.abs(s),3.2));return{w,top,bot,z:-0.5+t+(s>0?(o.rake||0)*Math.pow(s,3)*(1-(top-0)/(o.h+o.sheer+0.001)*0):0)};};
    const ea=o.ea||2.4;const xr=(S,y)=>S.w*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(S.top-y)/(S.top-S.bot)),ea)),1/ea);
    for(let i=0;i<=N;i++){const t=i/N,S=sec(t);for(let j=0;j<=K;j++){const u=j/K*2-1,v=Math.abs(u),y=S.top-(S.top-S.bot)*Math.pow(1-v,1.15),x=Math.sign(u)*xr(S,y);pos.push(x,y,S.z);}}
    for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j,b=a+K+1;idx.push(a,b,a+1,b,b+1,a+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    // Außenhaut zeigt nach außen? Prüfen und notfalls umdrehen
    {const n=g.attributes.normal,p=g.attributes.position,mid=Math.floor(N/2)*(K+1);if(n.getX(mid)*p.getX(mid)>0||n.getY(mid)>0){/* port side at j=0: x<0, normal must be -x */}const tx=p.getX(mid),nx=n.getX(mid);if(tx*nx<0){const I=g.index.array;for(let q=0;q<I.length;q+=3){const t0=I[q+1];I[q+1]=I[q+2];I[q+2]=t0;}g.computeVertexNormals();}}
    add(A,g,null,o.col);
    // Innenseite der Bordwand (dunkler) und Deck
    const gi=g.clone();{const I=gi.index.array;for(let q=0;q<I.length;q+=3){const t0=I[q+1];I[q+1]=I[q+2];I[q+2]=t0;}gi.computeVertexNormals();}add(A,gi,null,o.inner||C('#3a2a1c'));
    const dp=[],di=[];for(let i=0;i<=N;i++){const S=sec(i/N),y=S.top-(o.deckDrop||0.035);dp.push(-S.w*0.97,y,S.z,S.w*0.97,y,S.z);}for(let i=0;i<N;i++){const a=i*2;di.push(a,a+1,a+2,a+1,a+3,a+2);}
    const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dp,3));dg.setIndex(di);dg.computeVertexNormals();if(dg.attributes.normal.getY(2*Math.floor(N/2))<0){const I=dg.index.array;for(let q=0;q<I.length;q+=3){const t0=I[q+1];I[q+1]=I[q+2];I[q+2]=t0;}dg.computeVertexNormals();}
    add(A,dg,null,o.deck||C('#a07a4c'));
    const xAt=(y,z)=>{const S=sec(Math.min(1,Math.max(0,z+0.5)));return y>S.top||y<S.bot?0:xr(S,y);};
    for(const[by,bh,bc]of o.bands||[]){const bp=[],bi=[];for(let i=0;i<=N;i++){const S=sec(i/N);const x0=xr(S,by-bh/2),x1=xr(S,by+bh/2);bp.push(x0+0.002,by-bh/2,S.z,x1+0.002,by+bh/2,S.z,-x0-0.002,by-bh/2,S.z,-x1-0.002,by+bh/2,S.z);}
      for(let i=0;i<N;i++){const a=i*4,b=a+4;bi.push(a,b,a+1,b,b+1,a+1, a+2,a+3,b+2,b+2,a+3,b+3);}const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(bp,3));bg.setIndex(bi);bg.computeVertexNormals();add(A,bg,null,bc);}
    return{sec,xAt};};
  // Segel: gewölbte Fläche (beidseitig), u quer, v hoch
  const sail=(A,cx,cy,cz,w,h,belly,col,ry,tri,top)=>{const nu=6,nv=5,pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu-0.5,v=j/nv;let ww=w;if(tri)ww=w*(1-v*0.92);const x=u*ww+(tri?(v*w*0.4):0),y=-h/2+v*h*(top||1),z=belly*Math.sin(Math.PI*(u+0.5))*(0.35+0.65*Math.sin(Math.PI*Math.min(1,v*1.1)));pos.push(x,y,z);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,a+1,b,a+1,b+1,b);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx.slice());g.computeVertexNormals();const m=M(cx,cy,cz,0,ry||0,0);add(A,g,m,col);
    const g2=g.clone();const I=g2.index.array;for(let q=0;q<I.length;q+=3){const t0=I[q+1];I[q+1]=I[q+2];I[q+2]=t0;}g2.computeVertexNormals();add(A,g2,m,col);};
  const flag=(A,x,y,z,w,h,ry)=>{const g=new T.PlaneGeometry(w,h,3,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w+0.5;p.setX(i,p.getX(i)+w/2);p.setZ(i,Math.sin(u*3.5)*w*0.12);}g.computeVertexNormals();const m=M(x,y,z,0,ry||Math.PI/2,0);add(A,g,m,C('#ffffff'));const g2=g.clone();const I=g2.index.array;for(let q=0;q<I.length;q+=3){const t0=I[q+1];I[q+1]=I[q+2];I[q+2]=t0;}g2.computeVertexNormals();add(A,g2,m,C('#ffffff'));};
  const pennant=(A,x,y,z,L)=>{const g=new T.BufferGeometry(),pts=[0,0.02,0,0,-0.02,0,L,0,0.0];g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();const m=M(x,y,z,0,Math.PI/2,0);add(A,g,m,C('#ffffff'));const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute([0,-0.02,0,0,0.02,0,L,0,0],3));g2.computeVertexNormals();add(A,g2,m,C('#ffffff'));};
  const WOOD=C('#6b4a2e'),DARK=C('#2e2218'),TAR=C('#1e1814'),ROPE=C('#2a2018'),CLOTH=C('#e9e0c8'),CLOTH2=C('#d8ccb0');
  const hullCol=(base,band,bandY,water)=>(x,y,z)=>{if(y<0.012)return water||TAR;if(band&&Math.abs(y-bandY)<0.012)return band;const k=0.9+0.12*Math.sin(y*260);return C(base).multiplyScalar(k);};
  function build(e,lo){const A=acc(),F=acc();
    if(e===0){// Trireme: lang, niedrig, Rammsporn, Rahsegel, drei Riemenreihen angedeutet
      hull(A,{n:lo?14:30,k:lo?6:10,B:0.15,h:0.06,sheer:0.03,sternUp:0.1,bowUp:0.02,draft:0.04,shape:1.5,full:0.7,box:0.8,col:hullCol('#5a3e26'),bands:[[0.05,0.014,C('#b8362a')]],deck:C('#7e6040')});
      add(A,box,M(0,0.0,0.53,0,0,0,0.02,0.025,0.08),C('#9c7a3a'));// Rammsporn (Bronze)
      add(A,box,M(0,0.13,-0.5,-0.5,0,0,0.012,0.12,0.02),WOOD);// Achtersteven (Aplustre)
      for(const s of[-1,1])add(A,box,M(s*0.07,0.07,0.43,0,0,0,0.006,0.02,0.02),C('#f0e8d8'));// Augen
      rod(A,V(0,0.03,0.06),V(0,0.48,0.06),0.006,WOOD);rod(A,V(-0.17,0.44,0.07),V(0.17,0.44,0.07),0.004,WOOD);
      sail(A,0,0.31,0.075,0.32,0.26,0.04,(x,y,z)=>Math.abs(Math.round((y-0.18)/0.045)%2)?C('#e4d6b4'):C('#b8462e'));
      if(!lo){for(const s of[-1,1])for(let k=0;k<14;k++){const z=-0.3+k*0.045;rod(A,V(s*0.06,0.045,z),V(s*0.2,-0.02,z-0.03),0.0035,C('#7a5a3a'));}
        for(const s of[-1,1])rod(A,V(s*0.05,0.08,-0.42),V(s*0.08,-0.03,-0.5),0.006,WOOD);// Steuerruder
        rod(A,V(0,0.48,0.06),V(0,0.06,0.48),0.0015,ROPE);rod(A,V(0,0.48,0.06),V(0,0.1,-0.42),0.0015,ROPE);}
      pennant(F,0,0.49,0.06,0.09);flag(F,0,0.17,-0.46,0.07,0.045);}
    else if(e===1){// Langschiff / Dromon: geschwungener Steven, Schilde an der Bordwand, Rahsegel
      hull(A,{n:lo?14:30,k:lo?6:10,B:0.2,h:0.05,sheer:0.05,sternUp:0.12,bowUp:0.14,draft:0.045,shape:1.6,full:0.8,box:0.85,col:hullCol('#6e4c2c',null,0),deck:C('#80623f')});
      add(A,box,M(0,0.23,0.5,0.35,0,0,0.012,0.08,0.02),WOOD);add(A,box,M(0,0.21,-0.5,-0.35,0,0,0.012,0.07,0.02),WOOD);
      rod(A,V(0,0.03,0.0),V(0,0.46,0.0),0.006,WOOD);rod(A,V(-0.18,0.42,0.01),V(0.18,0.42,0.01),0.004,WOOD);
      sail(A,0,0.3,0.015,0.34,0.24,0.045,(x,y,z)=>Math.abs(Math.round(x/0.06))%2?C('#e6dcc4'):C('#a8322a'));
      if(!lo)for(const s of[-1,1])for(let k=0;k<9;k++){const z=-0.28+k*0.07;const g=new T.CylinderGeometry(0.022,0.022,0.006,10);add(A,g,M(s*0.095,0.075,z,0,0,Math.PI/2),k%2?C('#c8b070'):C('#8a2a22'));}
      if(!lo){for(const s of[-1,1])for(let k=0;k<8;k++){const z=-0.25+k*0.07;rod(A,V(s*0.09,0.06,z),V(s*0.22,-0.01,z-0.02),0.003,C('#7a5a3a'));}rod(A,V(0,0.46,0),V(0,0.1,0.45),0.0015,ROPE);rod(A,V(0,0.46,0),V(0,0.1,-0.45),0.0015,ROPE);}
      pennant(F,0,0.47,0,0.09);}
    else if(e===2){// Kogge: bauchiger Rumpf, Kastelle vorn und hinten, ein Mast mit Rahsegel und Mastkorb
      hull(A,{n:lo?12:26,k:lo?6:10,B:0.36,h:0.1,sheer:0.035,sternUp:0.04,bowUp:0.04,draft:0.07,shape:2.6,full:0.55,box:0.65,col:hullCol('#6a4a2c',null,0,C('#2a201a')),deck:C('#86683f')});
      const cast=(z,L,hh,y0)=>{add(A,box,M(0,y0+hh/2,z,0,0,0,0.3,hh,L),C('#7a5634'));add(A,box,M(0,y0+hh+0.004,z,0,0,0,0.31,0.008,L+0.01),C('#a88452'));if(!lo)for(let k=0;k<5;k++)for(const s of[-1,1])add(A,box,M(s*0.15,y0+hh+0.022,z-L/2+0.02+k*(L-0.04)/4,0,0,0,0.012,0.03,0.025),C('#7a5634'));};
      cast(-0.36,0.22,0.08,0.11);cast(0.38,0.14,0.06,0.12);
      rod(A,V(0,0.06,0.02),V(0,0.62,0.02),0.009,WOOD);rod(A,V(-0.22,0.52,0.035),V(0.22,0.52,0.035),0.005,WOOD);
      sail(A,0,0.36,0.05,0.42,0.32,0.07,CLOTH);add(A,cyl8,M(0,0.6,0.02,0,0,0,0.03,0.03,0.03),C('#7a5634'));
      add(A,box,M(0,0.22,0.5,0.6,0,0,0.012,0.012,0.2),WOOD);// Bugspriet
      if(!lo){for(const s of[-1,1]){for(let k=0;k<3;k++)rod(A,V(s*0.17,0.13,-0.1+k*0.08),V(0,0.58,0.02),0.0015,ROPE);}rod(A,V(0,0.62,0.02),V(0,0.27,0.58),0.0015,ROPE);rod(A,V(0,0.62,0.02),V(0,0.2,-0.46),0.0015,ROPE);
        add(A,box,M(0,0.04,-0.5,0,0,0,0.012,0.12,0.04),WOOD);}
      flag(F,0,0.64,0.02,0.08,0.05);flag(F,0,0.23,-0.46,0.07,0.045);}
    else if(e===3){// Galeone: drei Masten, Rahsegel und Lateinersegel, hohes Achterkastell, Stückpforten
      const H3=hull(A,{n:lo?12:28,k:lo?6:10,B:0.27,h:0.1,sheer:0.05,sternUp:0.1,bowUp:0.03,draft:0.07,shape:2.2,full:0.6,col:hullCol('#5a3c22',null,0,C('#3a2418')),bands:[[0.088,0.012,C('#c8a040')]],deck:C('#86683f')});
      add(A,box,M(0,0.21,-0.36,0,0,0,0.22,0.1,0.2),C('#6a4628'));add(A,box,M(0,0.27,-0.42,0,0,0,0.2,0.05,0.1),C('#6a4628'));add(A,box,M(0,0.2,0.36,0,0,0,0.16,0.06,0.12),C('#6a4628'));
      if(!lo){for(const s of[-1,1])for(let k=0;k<7;k++){const z=-0.2+k*0.06;add(A,box,M(s*(H3.xAt(0.06,z)+0.001),0.06,z,0,0,0,0.006,0.016,0.016),TAR);}for(let k=0;k<3;k++)add(A,box,M(-0.06+k*0.06,0.22,-0.461,0,0,0,0.03,0.025,0.004),C('#e0c070'));}
      add(A,box,M(0,0.18,0.55,0.45,0,0,0.01,0.01,0.22),WOOD);
      const mast=(z,H,ys)=>{rod(A,V(0,0.08,z),V(0,H,z),0.008,WOOD);for(const[y,w,h]of ys){rod(A,V(-w/2,y+h/2,z+0.01),V(w/2,y+h/2,z+0.01),0.004,WOOD);sail(A,0,y,z+0.02,w,h,0.045,CLOTH);}};
      mast(0.2,0.6,[[0.3,0.3,0.2],[0.5,0.22,0.12]]);mast(-0.02,0.75,[[0.33,0.38,0.25],[0.58,0.28,0.15]]);
      rod(A,V(0,0.12,-0.28),V(0,0.55,-0.28),0.006,WOOD);sail(A,0,0.37,-0.27,0.22,0.3,0.03,CLOTH2,Math.PI/2,true);
      if(!lo){for(const z of[0.2,-0.02])for(const s of[-1,1])for(let k=0;k<2;k++)rod(A,V(s*0.13,0.13,z-0.03+k*0.06),V(0,z>0?0.58:0.72,z),0.0013,ROPE);rod(A,V(0,0.75,-0.02),V(0,0.6,0.2),0.0013,ROPE);rod(A,V(0,0.6,0.2),V(0,0.24,0.62),0.0013,ROPE);}
      pennant(F,0,0.77,-0.02,0.12);pennant(F,0,0.62,0.2,0.09);flag(F,0,0.33,-0.47,0.08,0.05);}
    else{// Linienschiff: zwei Batteriedecks, gelbe Bänder, drei Masten mit gestaffelten Rahsegeln
      const H4=hull(A,{n:lo?12:28,k:lo?6:10,B:0.26,h:0.13,sheer:0.03,sternUp:0.05,bowUp:0.02,draft:0.07,shape:2.3,full:0.6,col:(x,y,z)=>y<0.012?C('#5a3a2a'):C('#20201e'),bands:[[0.055,0.024,C('#d8b048')],[0.105,0.024,C('#d8b048')]],deck:C('#8c6e48')});
      if(!lo)for(const s of[-1,1])for(const y of[0.055,0.105])for(let k=0;k<11;k++){const z=-0.3+k*0.055;add(A,box,M(s*(H4.xAt(y,z)+0.003),y,z,0,0,0,0.006,0.013,0.013),C('#101010'));}
      add(A,box,M(0,0.2,-0.42,0,0,0,0.22,0.06,0.1),C('#20201e'));if(!lo)for(let k=0;k<4;k++)add(A,box,M(-0.075+k*0.05,0.2,-0.471,0,0,0,0.03,0.03,0.004),C('#e8d8a0'));
      add(A,box,M(0,0.2,0.57,0.4,0,0,0.01,0.01,0.26),WOOD);
      const mast=(z,H,ys)=>{rod(A,V(0,0.08,z),V(0,H,z),0.008,WOOD);for(const[y,w,h]of ys){rod(A,V(-w/2,y+h/2,z+0.01),V(w/2,y+h/2,z+0.01),0.004,WOOD);sail(A,0,y,z+0.02,w,h,0.04,CLOTH);}};
      mast(0.22,0.72,[[0.28,0.3,0.16],[0.45,0.26,0.13],[0.6,0.18,0.09]]);mast(0,0.82,[[0.3,0.36,0.18],[0.49,0.3,0.15],[0.66,0.22,0.1]]);mast(-0.24,0.62,[[0.3,0.24,0.13],[0.46,0.2,0.11]]);
      sail(A,0,0.27,-0.3,0.16,0.18,0.025,CLOTH2,Math.PI/2,true);
      sail(A,0,0.22,0.48,0.12,0.14,0.02,CLOTH2,Math.PI/2,true);
      if(!lo){for(const z of[0.22,0,-0.24])for(const s of[-1,1])for(let k=0;k<2;k++)rod(A,V(s*0.13,0.14,z-0.03+k*0.06),V(0,z===0?0.8:z>0?0.7:0.6,z),0.0012,ROPE);rod(A,V(0,0.82,0),V(0,0.7,0.22),0.0012,ROPE);rod(A,V(0,0.7,0.22),V(0,0.26,0.68),0.0012,ROPE);}
      pennant(F,0,0.84,0,0.14);pennant(F,0,0.73,0.22,0.1);flag(F,0,0.25,-0.48,0.09,0.06);}
    if(!lo){const dk=(x,z,y)=>add(A,box,M(x,y,z,0,0,0,0.05,0.012,0.04),C('#3a2a1c'));
      if(e>=2){dk(0,-0.12,e===4?0.12:0.075);dk(0,0.12,e===4?0.12:0.075);for(let k=0;k<3;k++)add(A,cyl8,M(0.06+k*0.022,e===4?0.13:0.09,0.2,0,0,0,0.01,0.018,0.01),C('#6a4a2a'));}
      if(e>=3){const bt=new T.CylinderGeometry(0.03,0.02,0.12,8,1,false,0,Math.PI);add(A,bt,M(0.05,e===4?0.14:0.1,0.08,Math.PI/2,0,Math.PI,1,1,0.6),C('#7a5a38'));}
      if(e>=2)add(A,box,M(0,0.05,-0.5,0,0,0,0.012,0.1,0.05),C('#4a3422'));}
    return{b:geo(A),f:geo(F)};}
  const cache={};return{build,get:(e,lo)=>cache[e+(lo?'l':'')]||(cache[e+(lo?'l':'')]=build(e,!!lo))};})();

const SHIP_GEO=mergeParts([part(PG.box,0,0.02,0,0.05,0.03,0.17,'#5a4030'),part(PG.box,0,0.04,0.075,0.03,0.02,0.04,'#5a4030'),part(PG.cyl,0,0.1,0,0.004,0.13,0.004,'#3a2a1c'),part(PG.box,0,0.11,0.005,0.11,0.08,0.004,'#e8dfc8')]);
const SHIPS=SEA_LINES.map((sl,k)=>{const m=new THREE.Mesh(SHIPLIB.get(0,true).b,VCMAT);m.scale.setScalar(0.15);scene.add(m);return{sl,m,ph:k*1.7,sp:0.025+(k%3)*0.008,e:0};});
// Kielwasser: zwei auseinanderlaufende Bugwellen und Schraubenschaum hinter jedem Schiff (Bug = +z)
// v379: Städte auf Inseln, die das Kartenraster nicht kennt (Dahlak, Orkney, Jamaika …): eigenes Eiland mit Strand und Brandung, statt Häusern im Wasser
const EILAND=(()=>{const G=new THREE.Group();scene.add(G);let fertig=false;const mS=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true});
  mS.onBeforeCompile=sh=>{sh.uniforms.bod=TU.bod;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;attribute float aR;varying float vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.0)).xyz;vR=aR;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying float vR;uniform sampler2D bod;').replace('#include <color_fragment>',`vec3 t1=texture2D(bod,vWp.xz*1.7).rgb,t2=texture2D(bod,vWp.zx*6.1).rgb;float n=t1.g*.6+t2.r*.4,r=vR+(n-.5)*.22;
vec3 gr=mix(vColor*.62,vColor*vec3(1.05,1.0,.72),smoothstep(.3,.7,n));gr=mix(gr,vec3(.30,.27,.16),smoothstep(.55,.75,t2.g)*.5);vec3 sa=vec3(.52,.45,.30)*(.72+.5*t2.r);diffuseColor.rgb=mix(gr,sa,smoothstep(.72,.86,r));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.19),smoothstep(.93,.99,r));
float br=smoothstep(.985,1.0,r)*(1.0-smoothstep(1.03,1.13,r));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.85),br*.8);diffuseColor.a=1.0-smoothstep(1.0,1.03,r)*(1.0-br*.55);if(r>1.14)discard;`);};mS.customProgramCacheKey=()=>'eiland1';
  function insel(x,z,y,R,s){const N=72,ring=[0,.35,.62,.8,.92,1.04,1.2],hh=[1,1,.98,.86,.5,.08,0],P=[],C=[],I=[],rd=a=>R*(1+.13*Math.sin(a*2+s)+.09*Math.sin(a*3+s*2.3)+.06*Math.sin(a*5+s*4.1)+.04*Math.sin(a*9+s)+.025*Math.sin(a*17+s*3)),nah=PROV_LAT(z,x)>50,g1=new THREE.Color(nah?'#5d6b3c':'#7d8046'),g2=new THREE.Color(nah?'#74764a':'#9a8c55'),sa=new THREE.Color('#c9b583'),na=new THREE.Color('#8d7a58'),c=new THREE.Color();
    const A=[];ring.forEach((r,k)=>{for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,q=rd(a)*r,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;P.push(X,hh[k]*(y-.004)+.0025,Z);C.push(g1.r,g1.g,g1.b);A.push(r);}});
    for(let k=0;k<ring.length-1;k++)for(let i=0;i<N;i++){const a=k*(N+1)+i,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);g.computeVertexNormals();G.add(new THREE.Mesh(g,mS));}
  const PROV_LAT=(z,x)=>{let b=0,d=1e9;for(let i=0;i<CAP.length;i++)if(CAP[i]){const q=Math.hypot(CAP[i].x-x,CAP[i].z-z);if(q<d){d=q;b=PROV_DEF[i].lat;}}return Math.abs(b);};
  function bau(){if(fertig)return;fertig=true;try{for(let i=0;i<CAP.length;i++){const c=CAP[i];if(!c)continue;const W=worldAt(c.x,c.z);if(!W||!W.cd)continue;const k=W.cd(c.x,c.z);if(!(k<.75)||k<-20)continue;const y=groundAt(c.x,c.z),s=i*1.37;insel(c.x,c.z,y,.36,s);insel(c.x+Math.cos(s)*.58,c.z+Math.sin(s)*.58,y*.6,.10,s+2);insel(c.x+Math.cos(s+2.2)*.55,c.z+Math.sin(s+2.2)*.55,y*.6,.06,s+4);}}catch(e){console.warn('Eiland',e);}}
  return{bau};})();
const KIEL=(()=>{const g=new THREE.PlaneGeometry(1.5,2.6,1,1).rotateX(-Math.PI/2).translate(0,0,-0.95);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{bod:TU.bod,time:TU.time},vertexShader:'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D bod;uniform float time;varying vec2 vU;varying vec3 vW;void main(){float t=vU.y,x=abs(vU.x-0.5)*2.0;float n=texture2D(bod,vW.xz*3.1+vec2(time*0.03,0.0)).g;float arm=1.0-smoothstep(0.0,0.07+0.12*t,abs(x-(0.12+0.8*t)+(n-0.5)*0.12));float mid=(1.0-smoothstep(0.05,0.16+0.22*t,x+(n-0.5)*0.4))*(1.0-smoothstep(0.15,0.75,t));float a=(arm*0.55*(1.0-t)+mid*smoothstep(0.3,0.65,n+0.15)*0.8)*smoothstep(0.02,0.16,t);if(a<0.02)discard;gl_FragColor=vec4(0.78,0.84,0.84,a);}'});
  return()=>{const k=new THREE.Mesh(g,m);k.renderOrder=3;return k;};})();
for(const sh of SHIPS){const k=KIEL();k.position.y=-0.02;sh.m.add(k);}
function updateShips(t){EILAND.bau();const e0=typeof S!=='undefined'&&S?ep():0;for(const[,ft]of FLT)ft.ships.forEach((m,i)=>{if(i%2)return;m.rotation.z=Math.sin(t/900+ft.seed+i)*0.035;m.rotation.x=Math.sin(t/1300+ft.seed*2+i)*0.02;m.position.y=0.005+Math.sin(t/700+ft.seed+i)*0.004;});
  for(const sh of SHIPS){const on=sh.sl.ln.visible;sh.m.visible=on;if(!on)continue;{const ow=S&&S.prov[sh.sl.a]?S.prov[sh.sl.a].owner:null,gk=shipLoKey(e0,ow);if(sh.e!==gk){sh.e=gk;sh.m.geometry=shipLoGeo(e0,ow);}}const A=CAP[sh.sl.a],B=CAP[sh.sl.b],u=(sh.sl.u0||0)+((sh.sl.u1||1)-(sh.sl.u0||0))*(0.5-0.5*Math.cos(t/1000*sh.sp+sh.ph)),x=A.x+(B.x-A.x)*u,z=A.z+(B.z-A.z)*u,dir=Math.sin(t/1000*sh.sp+sh.ph)>=0?1:-1;{const W=worldAt(x,z);if(W&&W.cd&&W.cd(x,z)>-.6){sh.m.visible=false;continue;}}
  sh.m.position.set(x+Math.sin(u*Math.PI)*0.25*(B.z-A.z)/Math.max(0.1,Math.hypot(B.x-A.x,B.z-A.z)),0.01+Math.sin(t/600+sh.ph)*0.006,z-Math.sin(u*Math.PI)*0.25*(B.x-A.x)/Math.max(0.1,Math.hypot(B.x-A.x,B.z-A.z)));sh.m.rotation.y=Math.atan2((B.x-A.x)*dir,(B.z-A.z)*dir);sh.m.rotation.z=Math.sin(t/800+sh.ph)*0.04;}}
// ---------- 3D-Miniaturen aus Blender (GLB) ----------
const MODELS={};let MODELS_READY=false;
function parseGLB(buf){const dv=new DataView(buf);let off=12,json=null,bin=null;
  while(off<buf.byteLength){const len=dv.getUint32(off,true),type=dv.getUint32(off+4,true);if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(type===0x004E4942)bin=buf.slice(off+8,off+8+len);off+=8+len;}
  const CT={5126:Float32Array,5123:Uint16Array,5121:Uint8Array,5125:Uint32Array,5122:Int16Array,5120:Int8Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},MX={5123:65535,5121:255,5122:32767,5120:127};
  const acc=i=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],T=CT[a.componentType],n=NC[a.type];return{arr:new T(bin,(bv.byteOffset||0)+(a.byteOffset||0),a.count*n),n,count:a.count,ct:a.componentType};};
  const out={};
  for(const nd of json.nodes||[]){if(nd.mesh==null)continue;const M=json.meshes[nd.mesh],P=[],N=[],C=[],I=[];let base=0;
    for(const pr of M.primitives){const pa=acc(pr.attributes.POSITION),na=acc(pr.attributes.NORMAL),ca=pr.attributes.COLOR_0!=null?acc(pr.attributes.COLOR_0):null;
      for(let k=0;k<pa.count;k++){P.push(pa.arr[k*3],pa.arr[k*3+1],pa.arr[k*3+2]);N.push(na.arr[k*3],na.arr[k*3+1],na.arr[k*3+2]);
        if(ca){const s=MX[ca.ct]||1;for(let j=0;j<3;j++)C.push(Math.pow(ca.arr[k*ca.n+j]/s,1/2.2));}}
      if(pr.indices!=null){const ia=acc(pr.indices);for(let k=0;k<ia.count;k++)I.push(ia.arr[k]+base);}else for(let k=0;k<pa.count;k++)I.push(k+base);
      base+=pa.count;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(C.length)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
    g.setIndex(base>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1));g.computeBoundingSphere();out[nd.name||M.name]=g;}
  return out;}
const MODEL_LIST=[];
function loadModels(){if(typeof fetch==='undefined')return;Promise.all(MODEL_LIST.map(n=>fetch(`models/${n}.json`).then(r=>{if(!r.ok)throw new Error(n);return r.json();}).then(j=>{const s=atob(j.glb),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);return u.buffer;}).then(b=>{MODELS[n]=parseGLB(b);})))
  .then(()=>{MODELS_READY=true;CITY.forEach(c=>c.sig='');for(const t of TOK.values())t.mk=null;try{if(S){syncCities();syncTokens();}}catch(e){console.warn(e);}needRender=3;}).catch(e=>console.warn('Modelle',e));}
// ---------- Stadt-Baukasten aus Blender: Teile je Epoche, Städte je Provinz einzeln angelegt, global instanziert ----------
const KIT={},KIT_LOADING={},KIT_FAIL={},KIT_WAIT={},KITMAT=new THREE.MeshLambertMaterial({vertexColors:true}),KITMATF=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const FLAGWAVE={value:0},KITMATFL=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
KITMATFL.onBeforeCompile=sh=>{sh.uniforms.uWv=FLAGWAVE;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uWv;').replace('#include <begin_vertex>',`#include <begin_vertex>
  float ph=0.0;
  #ifdef USE_INSTANCING
  ph=instanceMatrix[3].x*7.0+instanceMatrix[3].z*5.0;
  #endif
  float ax=abs(position.x);transformed.z+=sin(uWv*4.0+ph+position.x*60.0)*ax*0.35;transformed.y+=sin(uWv*3.1+ph+position.x*45.0)*ax*0.08;`);};KITMATFL.customProgramCacheKey=()=>'flagwave';
let KIT_ON=true;
// Glatte Normalen für nicht-indizierte Dreiecke: Nachbarn gleicher Position mitteln, harte Kanten (Winkel > acos(ct)) bleiben
function smoothNormals(g,ct){const P=g.attributes.position.array,N=g.attributes.normal.array,n=P.length/3,M=new Map(),O=new Float32Array(N.length);
  for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e4)+'_'+Math.round(P[i*3+1]*2e4)+'_'+Math.round(P[i*3+2]*2e4);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(i);}
  for(const l of M.values())for(const i of l){let x=0,y=0,z=0;const a=i*3;
    for(const j of l){const b=j*3;if(N[a]*N[b]+N[a+1]*N[b+1]+N[a+2]*N[b+2]>=ct){x+=N[b];y+=N[b+1];z+=N[b+2];}}
    const L=Math.hypot(x,y,z)||1;O[a]=x/L;O[a+1]=y/L;O[a+2]=z/L;}
  g.attributes.normal.array.set(O);g.attributes.normal.needsUpdate=true;}
function decodeKit(j,SC=0.01){const out={};
  for(const k in j){const d=j[k],pb=atob(d.p),cb=atob(d.c),u=new Uint8Array(pb.length);for(let i=0;i<pb.length;i++)u[i]=pb.charCodeAt(i);
    const q=new Uint16Array(u.buffer),n=q.length/3,P=new Float32Array(n*3),Cl=new Float32Array(n*3);
    for(let i=0;i<n;i++)for(let a=0;a<3;a++){P[i*3+a]=(d.lo[a]+q[i*3+a]*d.sc[a])*SC;Cl[i*3+a]=cb.charCodeAt(i*3+a)/255;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(Cl,3));g.computeVertexNormals();if(SC===ARMY_SC)smoothNormals(g,0.55);g.computeBoundingBox();g.computeBoundingSphere();
    const b=g.boundingBox;g.userData={w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,r:0.5*Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)};out[k]=g;}
  return out;}
// Häuser ruhiger färben: kräftige Akzentfarben (Markisen, Läden) werden zu erdigen Tönen, Dächer bleiben
// Einfache Bausätze an die texturierten PC-Modelle angleichen (Moritz 26.10.: Stil detailliert; bis zum Ersatz): grelles Weiß zu warmem Stein, sehr satte Farben gedämpft, leichte Helligkeitsstreuung je Ecke wie Pinselstrich
function harmKit(K){const c=new THREE.Color(),hs={h:0,s:0,l:0};for(const k in K){if(!(k.startsWith('L_')||k.startsWith('h_')||k.startsWith('farm')||k==='stalls')||/_F$/.test(k)||k.startsWith('L_pc'))continue;const g=K[k],A=g&&g.attributes&&g.attributes.color,Pp=g&&g.attributes&&g.attributes.position;if(!A||!Pp||g.userData&&g.userData.pc)continue;
    for(let i=0;i<A.count;i++){c.setRGB(A.getX(i),A.getY(i),A.getZ(i));c.getHSL(hs);let{h,s,l}=hs;
      if(s<0.3&&l>(k.startsWith('L_')?0.45:0.62)){const t0=k.startsWith('L_')?0.45:0.62;l=t0+(l-t0)*0.6;h=0.09;s=Math.max(s,0.16);}else if(s>0.5){s*=0.8;l*=0.95;}
      const x=Pp.getX(i),y=Pp.getY(i),z=Pp.getZ(i),n=Math.sin(x*91.7+y*47.3+z*63.1)*43758.5453;l*=0.92+0.16*(n-Math.floor(n));
      c.setHSL(h,s,Math.min(1,l));A.setXYZ(i,c.r,c.g,c.b);}A.needsUpdate=true;}}
function dimKit(K){   // 25.12.: reinweiße Flächen (Höfe, Mauerkronen) brennen im Sonnenlicht aus – auf hellen, warmen Stein begrenzen
  for(const k in K){const g=K[k],A=g&&g.attributes&&g.attributes.color;if(!A||k.startsWith('flag'))continue;const a=A.array,n=A.itemSize,M=A.normalized?255:1;let neu=false;for(let i=0;i<a.length;i+=n){const m=Math.max(a[i],a[i+1],a[i+2])/M;if(m<=.6)continue;const f=(.6+(m-.6)*.22)/m;a[i]*=f;a[i+1]*=f*.96;a[i+2]*=f*.88;neu=true;}if(neu)A.needsUpdate=true;}}
function muteKit(K){const c=new THREE.Color(),hs={h:0,s:0,l:0};for(const k in K){if(!(k.startsWith('h_')||k.startsWith('farm')||k==='stalls'))continue;const g=K[k],A=g&&g.attributes&&g.attributes.color;if(!A)continue;
    for(let i=0;i<A.count;i++){c.setRGB(A.getX(i),A.getY(i),A.getZ(i));c.getHSL(hs);const roof=hs.h<0.09||hs.h>0.95;if(hs.s>0.32&&!roof){c.setHSL(0.09,Math.min(hs.s,0.22),hs.l*0.92);A.setXYZ(i,c.r,c.g,c.b);}else if(roof&&hs.s>0.45){c.setHSL(hs.h,hs.s*0.82,hs.l*0.94);A.setXYZ(i,c.r,c.g,c.b);}}A.needsUpdate=true;}}
// Habescha-Baukasten: Häuser, Stelen, Felsenkirche, Kloster auf dem Tafelberg, Kirche von Aksum, Burg von Gondar
function kitGeo(P){const g=mergeParts(P);g.computeBoundingBox();g.computeBoundingSphere();const b=g.boundingBox;g.userData={w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,r:0.5*Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)};return g;}
function addEafKit(K){const B=PG.box,C=PG.cyl,CO=PG.cone,SP=PG.sph;
  {const P=[];const g='#9a9080',g2='#857b6c';for(let k=0;k<28;k++){const a=k/28*Math.PI*2,r=0.07*(1+0.18*Math.cos(a)),x=Math.cos(a)*r,z=Math.sin(a)*r*0.8;P.push(part(B,x,0.018,z,0.022,0.036,0.012,k%2?g:g2,-a+Math.PI/2));}
    P.push(part(C,0.025,0.03,0.01,0.012,0.06,0.012,g),part(CO,0.025,0.068,0.01,0.012,0.016,0.012,g2),part(C,-0.03,0.012,-0.02,0.04,0.024,0.03,'#7a6a52'));for(let k=0;k<8;k++){const a=k/8*Math.PI*2;P.push(part(B,0.1+Math.cos(a)*0.03,0.01,0.05+Math.sin(a)*0.025,0.014,0.02,0.008,g2,-a));}K.L_zimb=kitGeo(P);}
  {const w='#e4dccb',w2='#cfc5b0',P=[part(B,0,0.016,0,0.11,0.032,0.07,w)];for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)P.push(part(SP,i*0.021,0.034,j*0.021,0.011,0.012,0.011,w2));P.push(part(C,0.06,0.03,-0.03,0.009,0.06,0.009,w),part(SP,0.06,0.062,-0.03,0.01,0.01,0.01,w2));K.L_kilwa=kitGeo(P);}}
function addHabKit(K){const B=PG.box,C=PG.cyl,CO=PG.cone,SP=PG.sph,st='#8c7b66',st2='#7a6a57',wh='#cfc3ad',mud='#9a7652',dk='#2d241c',wood='#5a3e26',th='#a88c58',rock='#9a5a42';
  const beams=(P,w,hh,d,y,col)=>{for(const s of[-1,1])for(let k=-1;k<=1;k++){P.push(part(B,k*w*0.3,y,s*(d/2+0.0015),0.004,0.004,0.004,col||wood));}};
  // Häuser
  {const P=[part(B,0,0.015,0,0.04,0.03,0.03,st),part(B,0,0.0315,0,0.043,0.003,0.033,st2),part(B,0,0.004,0,0.044,0.008,0.034,st2),part(B,0.008,0.01,0.0152,0.008,0.014,0.001,dk)];beams(P,0.04,0.03,0.03,0.02);K.h_hab_0=kitGeo(P);}
  {const P=[part(B,0,0.011,0,0.056,0.022,0.026,mud),part(B,0,0.0235,0,0.058,0.003,0.028,'#7a5a3e'),part(B,-0.012,0.008,0.0132,0.007,0.012,0.001,dk),part(B,0.014,0.008,0.0132,0.007,0.012,0.001,dk)];K.h_hab_1=kitGeo(P);}
  {const P=[part(C,0,0.011,0,0.017,0.022,0.017,wh),part(CO,0,0.031,0,0.021,0.022,0.021,th),part(B,0,0.007,0.0165,0.007,0.012,0.002,dk)];K.h_hab_2=kitGeo(P);}
  {const P=[part(B,0,0.023,0,0.036,0.046,0.032,st),part(B,0,0.0475,0,0.039,0.003,0.035,st2),part(B,0,0.005,0,0.04,0.01,0.036,st2)];beams(P,0.036,0.046,0.032,0.02);beams(P,0.036,0.046,0.032,0.036);P.push(part(B,0,0.03,0.0165,0.007,0.01,0.001,dk));K.h_hab_3=kitGeo(P);}
  {const P=[part(C,0,0.013,0,0.02,0.026,0.02,mud),part(CO,0,0.036,0,0.025,0.024,0.025,th),part(C,0,0.05,0,0.002,0.008,0.002,wood)];K.h_hab_4=kitGeo(P);}
  // Stelen von Aksum
  {const P=[part(B,0,0.003,0,0.11,0.006,0.07,'#8a8070')];for(const[x,z,hh]of[[0,0,0.16],[-0.035,0.018,0.1],[0.035,-0.01,0.075],[0.02,0.025,0.05]]){P.push(part(B,x,0.006+hh/2,z,0.016*(hh/0.16+0.5),hh,0.007,'#9a9284'),part(SP,x,0.006+hh,z,0.009*(hh/0.16+0.5),0.008,0.0035,'#9a9284'));
    for(let k=1;k<5;k++)P.push(part(B,x,0.006+hh*k/5.4,z+0.0037,0.012*(hh/0.16+0.5),0.002,0.0008,'#6a6255'));}K.L_stele=kitGeo(P);}
  // Kirche (Maryam Tsion)
  {const P=[part(B,0,0.006,0,0.12,0.012,0.08,st2),part(B,0,0.014,0,0.1,0.004,0.065,st2),part(B,0,0.036,0,0.075,0.04,0.045,st),part(B,0,0.058,0,0.05,0.008,0.03,st2),part(B,0,0.068,0,0.03,0.012,0.02,st),part(B,0,0.083,0,0.003,0.02,0.003,'#c9a86a'),part(B,0,0.088,0,0.012,0.003,0.003,'#c9a86a')];beams(P,0.075,0.04,0.045,0.03);K.L_tsion=kitGeo(P);}
  // Felsenkirche: kreuzförmig in den Fels gehauen, mit Graben
  {const P=[part(B,0,0.001,0,0.14,0.002,0.14,'#4a3020'),part(B,0,0.016,0,0.1,0.032,0.034,rock),part(B,0,0.016,0,0.034,0.032,0.1,rock),part(B,0,0.0325,0,0.098,0.002,0.03,'#8a4e3a'),part(B,0,0.0325,0,0.03,0.002,0.098,'#8a4e3a')];
    for(const[x,z]of[[0.03,0.0172],[-0.03,0.0172],[0.0172,0.03],[0.0172,-0.03]])P.push(part(B,x,0.02,z,0.005,0.008,0.001,dk));
    for(const[x,z,w,d]of[[0,0.064,0.14,0.012],[0,-0.064,0.14,0.012],[0.064,0,0.012,0.14],[-0.064,0,0.012,0.14]])P.push(part(B,x,0.017,z,w,0.034,d,'#a8705a'));K.L_felsk=kitGeo(P);}
  // Kloster auf dem Tafelberg (Debre Damo)
  {const P=[part(C,0,0.035,0,0.07,0.07,0.07,'#8a6a4a'),part(C,0,0.072,0,0.066,0.004,0.066,'#6f8a4a'),part(B,0,0.085,0,0.04,0.022,0.026,st),part(B,0,0.098,0,0.042,0.003,0.028,st2),part(B,0,0.108,0,0.002,0.016,0.002,'#c9a86a'),part(B,0,0.112,0,0.009,0.002,0.002,'#c9a86a'),part(C,0.069,0.04,0,0.0015,0.06,0.0015,wood)];beams(P,0.04,0.022,0.026,0.088);K.L_debre=kitGeo(P);}
  // Burg von Gondar
  {const P=[part(B,0,0.03,0,0.08,0.06,0.055,'#7a6650'),part(B,0,0.0625,0,0.083,0.005,0.058,'#6a5844')];for(const[x,z]of[[0.04,0.0275],[-0.04,0.0275],[0.04,-0.0275]])P.push(part(C,x,0.036,z,0.014,0.072,0.014,'#7a6650'),part(SP,x,0.074,z,0.014,0.012,0.014,'#8a7a62'));
    P.push(part(B,-0.032,0.045,-0.024,0.022,0.09,0.022,'#7a6650'),part(B,-0.032,0.092,-0.024,0.025,0.004,0.025,'#6a5844'));for(let k=-3;k<=3;k++)P.push(part(B,k*0.011,0.067,0.0285,0.005,0.006,0.003,'#6a5844'));
    for(const x of[-0.02,0,0.02])P.push(part(B,x,0.04,0.0281,0.006,0.012,0.001,dk));K.L_gondar=kitGeo(P);}}
// Kulturgerechte Wahrzeichen: Pylontempel (Ägypten), Theater (Griechen), Inka-Tempel mit Terrassen, Erdhügel (Nordamerika), Kurgan (Steppe), Rundhütten-Hof
// Moritz' Großbauten/Wahrzeichen als Stadtbausteine (L_pc_<id>), Breite in Karteneinheiten je Gebäude
const PC_W={w_akademie:0.17,w_amphitheater:0.18,w_basilika:0.13,w_bibliothek:0.15,w_kathedrale:0.075,w_universitas:0.15,w_palast:0.17,w_arsenal:0.2,w_triumph:0.085,w_boerse:0.105,
  lmk_stelen:0.12,lmk_lalibela:0.12,lmk_djenne:0.15,lmk_hagia:0.17,lmk_alhambra:0.22,lmk_kolosseum:0.2,lmk_parthenon:0.18,lmk_kaiserburg:0.13,lmk_stadtschloss:0.17,
  lmk_templomayor:0.16,lmk_angkor:0.22,lmk_himeji:0.16,lmk_taj:0.18,lmk_mauer:0.26,lmk_pagode:0.085};
// Wahrzeichen am historischen Ort: Provinz, ab Jahr (bzw. Epoche), bis Jahr
const PC_LMK=[['lmk_stelen','aksum',300],['lmk_hagia','byzantion',537],['lmk_mauer','zhili',-214],
  ['lmk_pagode','henan',1049],['lmk_angkor','angkor',1150],['lmk_lalibela','amhara',1200],['lmk_djenne','timbuktu',1250],['lmk_alhambra','malaka',1240],['lmk_kaiserburg','vindeliker',1050],
  ['lmk_templomayor','tenochtitlan',1325,1521],['lmk_himeji','kinai',1609],['lmk_taj','delhi',1632],['lmk_stadtschloss','semnonen',null,null,3]];
// Kulturkreis → Modellsatz; Stil 'ame' je Region
const PCC_PRE={hab:'habescha',cn:'ostasien_cn',jp:'ostasien_jp',sea:'suedost',stp:'steppe',ost:'orient',afr:'afrika',ind:'indien'},PCC_FB={orient_haus_gross:'orient_haus_klein',dane_haus_gross:'angel_haus_gross'};
const PCC_ALL=['anden','meso','nordam','ostasien_cn','ostasien_jp','suedost'];const PCC_SET=new Set(PCC_ALL);
const PCC_PART={eu_ant:{k:'haus',g:'villa',t:'tempel',w:'mauer'},eu_ma:{k:'haus',g:'buerger',t:'kirche',w:'mauer'},eu_nz:{k:'haus',g:'palais',t:'kirche',w:'bastion'},nord:{k:'haus',g:'halle',t:'kirche',w:'palisade'}};
const pcPart=(pre,x)=>pre+'_'+((PCC_PART[pre]||{k:'haus_klein',g:'haus_gross',t:'tempel',w:'mauer'})[x]);
// Europa: Antike → eu_ant, Mittelalter → eu_ma, Neuzeit → eu_nz; Norden/Barbaren → nord (Holz), im Norden ab Mittelalter eu_ma
function pcPreEu(st,e){if(st==='med')return e<=1?'eu_ant':e===2?'eu_ma':'eu_nz';if(st==='nor')return e<=1?'nord':e<=3?'eu_ma':'eu_nz';if(st==='bar')return'nord';return null;}
function pcPre(i,st,e){if(e==null)try{e=ep();}catch(er){e=0;}const eu=pcPreEu(st,e);if(eu)return eu;if(st==='ame'){const d=PROV_DEF[i],r=d.reg;return r==='mittelamerika'||r==='neuspanien'?'meso':d.lat>24||r==='westen'?'nordam':['karibik','brasilien','la_plata','chile_r'].includes(r)?'nordam':'anden';}return PCC_PRE[st]||null;}
// Modell → Geometrie: längste Grundseite = L, Höhe höchstens H, optional längere Seite auf x (Mauerstücke), vereinfacht per Vertex-Clustering
function pcModelGeo(id,o){const M=MDL[id]||MDL[PCC_FB[id]];if(!M)return null;const g0=M[0];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=0;
  for(let i=0;i<g0.p.length;i+=3){const x=g0.p[i],y=g0.p[i+1],z=g0.p[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;if(y>y1)y1=y;}
  const rot=o.long&&(z1-z0)>(x1-x0)*1.05,lx=rot?z1-z0:x1-x0,lz=rot?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,s=o.byH?o.H/Math.max(y1,1e-4):(o.L||0.05)/Math.max(o.long?lx:Math.max(lx,lz),1e-4),sy=o.byH?s:Math.min(s,(o.H||1)/Math.max(y1,1e-4));
  const n=g0.p.length,P=new Float32Array(n),N=new Float32Array(n);
  for(let i=0;i<n;i+=3){let x=g0.p[i]-cx,z=g0.p[i+2]-cz,nx=g0.n[i],nz=g0.n[i+2];if(rot){const t=x;x=-z;z=t;const tn=nx;nx=-nz;nz=tn;}P[i]=x*s;P[i+1]=g0.p[i+1]*sy;P[i+2]=z*s;N[i]=nx;N[i+1]=g0.n[i+1];N[i+2]=nz;}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));{const cc=new Float32Array(g0.c);const br=o.br||1;if(br!==1)for(let q=0;q<cc.length;q++)cc[q]=Math.min(1,cc[q]*br);g.setAttribute('color',new THREE.BufferAttribute(cc,3));}
  if(o.cs){const v=vclust(g,o.cs);g.dispose();g=v;}
  g.computeBoundingBox();g.computeBoundingSphere();const b=g.boundingBox;g.userData={w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,r:0.5*Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z),pc:1};return g;}
// wie pcModelGeo, aber mit Dreiecksbudget (Vereinfachung wird schrittweise gröber)
function pcGeoB(id,o,bud){let cs=o.cs||0.01,g=null;const tri=x=>x?(x.index?x.index.count:x.attributes.position.count)/3:0;for(let t=0;t<8;t++){if(g)g.dispose();g=pcModelGeo(id,Object.assign({},o,{cs}));if(!g||tri(g)<=bud)break;cs*=1.3;}return g;}
function pcCityKit(K){for(const pre of PCC_ALL){if(K['L_pcc_'+pre]||!MDL[pcPart(pre,'t')])continue;const lo=GFX.q==='mittel'?1.35:1;
    K['L_pcc_'+pre]=pcGeoB(pcPart(pre,'t'),{L:0.16,H:0.2,cs:0.005*lo,br:1.1},1600);
    for(const k in K)if(K[k]==null)delete K[k];}}
function pcKit(K){try{pcCityKit(K);}catch(e){console.warn('Stadtbausatz',e);}for(const id in PC_W){const kk='L_pc_'+id;if(K[kk]||!MDL[id])continue;const M=MDL[id][0];let mx=0;for(let i=0;i<M.p.length;i+=3)mx=Math.max(mx,Math.abs(M.p[i]),Math.abs(M.p[i+2]));const s=PC_W[id]*1.35/(2*mx||1);
    const p=new Float32Array(M.p.length);for(let i=0;i<p.length;i++)p[i]=M.p[i]*s;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(M.n,3));g.setAttribute('color',new THREE.BufferAttribute(M.c,3));
    g.computeBoundingBox();g.computeBoundingSphere();const b=g.boundingBox;g.userData={w:b.max.x-b.min.x,d:b.max.z-b.min.z,h:b.max.y,r:0.5*Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z),pc:1};K[kk]=g;}}
function pcLmkFor(i){const d=PROV_DEF[i],e=ep(),y=S?S.year:-1e9,out=[];for(const[id,pid,y0,y1,e0]of PC_LMK){if(d.id!==pid)continue;if(e0!=null?e<e0:(y0!=null&&y<y0))continue;if(y1!=null&&y>y1)continue;out.push(id);}return out;}
function addCulKit(K){const B=PG.box,C=PG.cyl,CO=PG.cone,SP=PG.sph,R4=PG.roof;
  {const s='#d8bf8c',s2='#bfa26c',dk='#3a2c1e',P=[part(B,0,0.003,0,0.14,0.006,0.13,s2)];
    for(const x of[-0.028,0.028]){P.push(part(B,x,0.032,0.04,0.036,0.058,0.02,s),part(B,x,0.0625,0.04,0.038,0.004,0.022,s2));}
    P.push(part(B,0,0.024,0.04,0.02,0.042,0.016,s2),part(B,0,0.016,0.0485,0.01,0.024,0.001,dk),part(B,0,0.02,-0.012,0.08,0.034,0.08,s),part(B,0,0.0385,-0.012,0.082,0.003,0.082,s2));
    for(let k=-2;k<=2;k++)P.push(part(C,k*0.014,0.02,0.027,0.003,0.03,0.003,s2));
    for(const x of[-0.022,0.022])P.push(part(B,x,0.035,0.075,0.006,0.064,0.006,'#cdb58a'),part(R4,x,0.071,0.075,0.006,0.008,0.006,'#c9a86a'));K.L_egy=kitGeo(P);}
  {const s='#d9c48e',P=[];for(let k=0;k<5;k++){const w=0.13-k*0.024;P.push(part(B,0,0.004+k*0.009,0,w,0.009,w,k%2?s:'#ccb680'));}P.push(part(R4,0,0.06,0,0.02,0.018,0.02,'#e2d3a4'));K.L_epyr=kitGeo(P);}
  {const s='#d6cdb8',s2='#bdb39c',P=[part(B,0,0.002,0,0.14,0.004,0.12,'#9c9078')];for(let r=0;r<4;r++){const rr=0.03+r*0.012;for(let k=0;k<11;k++){const a=Math.PI*(0.08+0.84*k/10);P.push(part(B,Math.cos(a)*rr,0.004+r*0.006,-Math.sin(a)*rr*0.9+0.02,0.012,0.008+r*0.002,0.012,r%2?s:s2,-a+Math.PI/2));}}
    P.push(part(B,0,0.012,0.04,0.08,0.024,0.012,s),part(B,0,0.025,0.04,0.084,0.003,0.014,s2));for(let k=-3;k<=3;k++)P.push(part(C,k*0.011,0.012,0.048,0.0025,0.022,0.0025,s2));K.L_theater=kitGeo(P);}
  {const st='#8f8676',st2='#7b7262',gr='#6f8a4a',P=[];for(let k=0;k<4;k++){const w=0.14-k*0.026;P.push(part(B,0,0.005+k*0.01,-0.01*k,w,0.01,w*0.8,st2),part(B,0,0.0105+k*0.01,-0.01*k,w-0.004,0.001,w*0.8-0.004,gr));}
    P.push(part(B,0,0.058,-0.03,0.05,0.026,0.03,st),part(B,0,0.0725,-0.03,0.053,0.003,0.033,st2),part(B,0,0.052,-0.0145,0.008,0.014,0.001,'#2a2219'),part(C,0,0.086,-0.016,0.008,0.001,0.008,'#d8b040'));
    P.push(part(B,0,0.08,-0.016,0.001,0.012,0.001,'#7a6a40'));K.L_inca=kitGeo(P);}
  {const e1='#7a6a48',e2='#6a7a40',P=[part(B,0,0.012,0,0.12,0.024,0.1,e1),part(B,0,0.025,0,0.1,0.003,0.082,e2),part(B,0,0.032,-0.01,0.04,0.016,0.03,'#8a6a42'),part(R4,0,0.05,-0.01,0.032,0.022,0.026,'#a88c58')];
    for(let k=0;k<6;k++)P.push(part(B,0,0.002+k*0.0038,0.05+k*0.004,0.016,0.004,0.006,'#6a5a3a'));K.L_mound=kitGeo(P);}
  {const P=[part(SP,0,0,0,0.07,0.03,0.07,'#6f7a44'),part(C,0,0.03,0,0.004,0.03,0.004,'#7a6a52')];for(let k=0;k<6;k++){const a=k/6*6.28;P.push(part(B,Math.cos(a)*0.07,0.01,Math.sin(a)*0.07,0.012,0.02,0.01,'#8a8070',-a));}
    P.push(part(CO,0.05,0.012,0.05,0.016,0.024,0.016,'#8a8070'),part(B,0.05,0.03,0.05,0.002,0.016,0.002,'#5a3e26'),part(B,0.052,0.036,0.05,0.004,0.002,0.001,'#3a6aa8'));K.L_kurgan=kitGeo(P);}
  {const P=[part(B,0,0.002,0,0.13,0.004,0.12,'#8a6a46')];for(let k=0;k<20;k++){const a=k/20*6.28;P.push(part(C,Math.cos(a)*0.058,0.009,Math.sin(a)*0.05,0.003,0.018,0.003,'#6a4e30'));}
    for(const[x,z,r]of[[0,0,0.022],[-0.03,0.02,0.015],[0.03,0.018,0.015],[0.026,-0.024,0.014],[-0.028,-0.022,0.013]]){P.push(part(C,x,0.008,z,r,0.016,r,'#a0784e'),part(CO,x,0.026,z,r*1.25,0.022,r*1.25,'#a88c58'));}K.L_kraal=kitGeo(P);}}
function loadKit(e){if(KIT[e]||KIT_LOADING[e]||typeof fetch==='undefined')return;KIT_LOADING[e]=true;
  fetch(`models/kit${e}.json`).then(r=>{if(!r.ok)throw new Error('kit'+e);return r.json();}).then(j=>{KIT[e]=decodeKit(j);try{muteKit(KIT[e]);harmKit(KIT[e]);}catch(er){console.warn('Farben',er);}try{addHabKit(KIT[e]);addEafKit(KIT[e]);addCulKit(KIT[e]);dimKit(KIT[e]);}catch(er){console.warn('Habescha-Modelle',er);}try{pcKit(KIT[e]);}catch(er){console.warn('Großbauten',er);}try{vegHouseApply();}catch(er){}KIT_LOADING[e]=false;if(S&&ep()===e){CITY.forEach(c=>{c.sig='';c.ksig='';});syncCities();WMESH.forEach(m=>m.visible=false);}needRender=3;})
    .catch(err=>{KIT_LOADING[e]=false;KIT_FAIL[e]=(KIT_FAIL[e]||0)+1;console.warn('Baukasten',err);try{if(S&&ep()===e){CITY.forEach(c=>{c.sig='';});syncCities();needRender=3;}}catch(er){}});}
const OST_C=['aegyptisch','semitisch','persisch','arabisch','berber','kaukasisch'],MED_C=['latein','griechisch','punisch','iberisch'];
// v330: Städte in Amerika unter europäischer Herrschaft bekommen ab der letzten Epoche Kirche, Palast und Ziegeldächer der Kolonialzeit
function kolonial(i,e){try{if(e<4||!S)return null;const P=S.prov[i],o=P&&P.owner;if(!o||o==='frei')return null;const f=facCul(o);return MED_C.includes(f)?'med':['britisch','keltisch','germanisch','nordisch','slawisch'].includes(f)?'nor':null;}catch(er){return null;}}
function cityStyle(i,e){const c=cultOfProv(i),d=PROV_DEF[i];
  if(c==='habescha')return'hab';if(c==='chinesisch'||c==='koreanisch')return'cn';if(c==='japanisch')return'jp';if(c==='suedostasiatisch'||c==='khmer'||c==='suedost')return'sea';if(c==='indisch')return'ind';if(c==='indigen')return kolonial(i,e)||'ame';if(c==='afrikanisch')return'afr';if(c==='steppe'){if(e>=2&&d.lon<84&&d.lat<58)try{const P=S&&S.prov[i];if(P&&(d.lat<42.5||P.b&&P.b.walls>0||pKind(i)==='burg'||capitalOf(P.owner)===i))return'ost';}catch(x){}return'stp';}   // 26.12.: Oasen und befestigte Orte (Samarkand, Bachtschyssaraj, Kasan) sind Städte, keine Jurtenlager
  if(OST_C.includes(c))return'ost';
  if(e>=2&&d.lat<42.5&&(MED_C.includes(c)||c==='thrakisch'))try{const P=S&&S.prov[i];if(P&&(/islam|sunn|schi/.test(P.rel||'')||P.owner==='osmanen'&&capitalOf(P.owner)===i))return'ost';}catch(x){}   // 26.12.: al-Andalus, Africa und Konstantinopel unter den Osmanen
  if(MED_C.includes(c))return'med';if(d.id==='epirus'&&e<=1)return'med';
  if(c==='thrakisch')return e<=1?'bar':'med';
  if(c==='keltisch'){if(e===0)return'bar';return d.lat<45.5?'med':e===1?'bar':'nor';}
  return e<=1?'bar':'nor';}
const LMK={med:[['temple','forum','amphi','temple_s'],['basilica','amphi','aqueduct','temple_s'],['cath_rom','keep','basilica'],['dome','hall_s','keep','cath_rom'],['baroque','palace','dome']],
  nor:[[],[],['cath_goth','keep','church_nor'],['cath_goth','rathaus','keep','church_nor'],['palace','rathaus','cath_goth','church_nor']],
  bar:[['hall','stones','hall_s'],['hall','stave','hall_s'],[],[],[]],
  ost:[['apadana','ziggurat','temple_s'],['fire','apadana','fire'],['mosque_b','citadel','mosque'],['mosque_b','citadel','mosque'],['mosque_b','citadel','mosque']],
  ind:[['hindu','hindu','hindu'],['hindu','hindu','hindu'],['hindu','citadel','hindu'],['mughal','citadel','hindu'],['mughal','citadel','hindu']],
  hab:[['stele','stele','stele'],['stele','tsion','stele'],['felsk','tsion','stele'],['gondar','felsk','tsion'],['gondar','tsion','felsk']],
  afr:[['chief','chief','chief'],['chief','chief','chief'],['mudmosque','chief','chief'],['mudmosque','citadel','chief'],['mudmosque','citadel','chief']],
  stp:[['khan','khan','khan'],['khan','khan','khan'],['khan','mosque','khan'],['mosque','khan','khan'],['mosque','khan','khan']],
  cn:[[],[],[],[],[]],jp:[[],[],[],[],[]],sea:[[],[],[],[],[]],
  ame:[['pyramid','pyramid','pyramid'],['pyramid','pyramid','pyramid'],['pyramid','pyramid','pyramid'],['pyramid','pyramid','pyramid'],['pyramid','pyramid','pyramid']]};
const CITY_R=[0,0.19,0.3,0.42,0.55];
const LM_MOS=new Set(['mosque','mosque_b','mudmosque']),LM_CHR=new Set(['basilica','cath_rom','cath_goth','church_nor','dome','baroque','tsion','felsk','gondar']);
