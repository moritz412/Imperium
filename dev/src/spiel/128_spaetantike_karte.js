/* ===================== Völkerwanderung auf der Karte: Was vom alten Reich im Land steht (31.12.) =====================
   Aquädukt mit Lücken, aufgelassener Gutshof, umgestürzte Meilensteine. Drei Netze, je ein InstancedMesh, nur in Epoche 1.
   Orte: neben den Landstraßen zwischen zwei Städten, wo wenigstens eine römisch gebaut ist; an Grenzen öfter, im Inneren selten. */
const RUI={g:null,im:[],sig:''},RUI_S=[1.75,1.5,1.05],RUI_MAX=40;
function ruinenBau(){const st=['#7d725e','#6e6451','#8a7f69'],box=PG.box,cy=new THREE.CylinderGeometry(1,1,1,8),A=[],V=[],M=[],p=(L,g,x,y,z,sx,sy,sz,c,ry)=>L.push(part(g,x,y,z,sx,sy,sz,c,ry||0));
  // Aquädukt: Pfeilerreihe, zweimal unterbrochen; über ganzen Feldern Bogen (drei Keilstücke) und Rinne
  const N=9,b=.05,h=.105,da=[1,1,1,0,1,1,0,0,1];for(let k=0;k<=N;k++){const x=(k-N/2)*b,hh=da[k]||da[k-1]?h:h*[.35,.55,.25][k%3];p(A,box,x,hh/2-.05,0,.014,hh+.1,.02,st[k%3]);}
  for(let k=0;k<N;k++){const x=(k+.5-N/2)*b;if(!da[k]){p(A,box,x+.01,.004,.012,.018,.012,.014,st[1],k);p(A,box,x-.012,.003,-.014,.012,.01,.012,st[2],k*2);continue;}for(const s of[-1,1])p(A,box,x+s*.0145,h+.004,0,.012,.018,.02,st[0]);p(A,box,x,h+.012,0,.024,.01,.02,st[1]);p(A,box,x,h+.026,0,b*1.01,.018,.022,st[2]);p(A,box,x,h+.038,0,b*1.01,.007,.026,'#5f5a48');}
  // Gutshof: Mauern ohne Dach, ein Flügel halb gedeckt, Säulen, verwilderter Hof
  const w='#857660',r='#6b4334';for(const[x,z,sx,sz,hh]of[[0,-.06,.17,.008,.03],[-.085,-.01,.008,.1,.022],[.085,-.02,.008,.08,.036],[-.045,.04,.08,.008,.014],[.03,-.03,.007,.06,.026]])p(V,box,x,hh/2-.01,z,sx,hh+.02,sz,w);
  p(V,box,.058,.04,-.035,.062,.005,.055,r,.0);for(let k=0;k<5;k++)p(V,cy,-.06+k*.026,[.013,.006,.013,.004,.011][k],.018,.0032,[.026,.012,.026,.008,.022][k],.0032,'#928870');
  for(const[x,z,s]of[[-.03,-.03,.022],[.055,.03,.018],[-.1,.05,.026]])p(V,PG.bush||PG.ico||new THREE.IcosahedronGeometry(1,0),x,s*.7,z,s,s*1.1,s,'#38422a');
  // Straße: ein Meilenstein steht, zwei liegen, Pflaster aufgerissen
  p(M,cy,0,.026,0,.0085,.062,.0085,'#8f8570');p(M,box,0,-.002,0,.026,.012,.026,st[1]);for(const[x,z,a]of[[.05,.012,.5],[-.055,-.008,2.2]])p(M,box,x,.007,z,.05,.015,.015,st[2],a);for(let k=0;k<8;k++)p(M,box,-.09+k*.026,.001,.03+.004*(k%3),.02,.006,.024,st[k%2],k*.4);
  return[A,V,M].map(L=>mergeParts(L));}
function ruinenOrte(){const o=[[],[],[]],me=S.player,rom=i=>cityStyle(i,1)==='med';let n=0;
  for(let i=0;i<PROV_DEF.length&&n<RUI_MAX*3;i++){if(!isAct(i)||!isKnown(i))continue;for(const j of ADJ[i]){if(j<=i||!isAct(j)||!isKnown(j)||isSeaLink(i,j)||!(rom(i)||rom(j)))continue;
    const gr=S.prov[i].owner!==S.prov[j].owner,h=hash(i*1.31+7,j*2.17);if(h>(gr?.8:.3))continue;const L=roadPts(i,j,0);if(!L||L.length<5)continue;
    const k=clamp(Math.round(L.length*(.42+hash(j,i)*.2)),1,L.length-2),a=L[k-1],q=L[k+1],w=Math.atan2(q.z-a.z,q.x-a.x),u=hash(i+3.3,j+1.7),t=u<.34?0:u<.7?1:2,ab=[.26,.24,.05][t],s=hash(j,3.1)<.5?-1:1;
    for(const v of[s,-s]){const x=L[k].x-Math.sin(w)*ab*v,z=L[k].z+Math.cos(w)*ab*v;if(!trocken(x,z,[.3,.34,.1][t])||o[t].length>=RUI_MAX)continue;const y=heightAt(x,z),dx=Math.cos(w)*.1,dz=Math.sin(w)*.1;if(Math.abs(heightAt(x+dx,z+dz)-heightAt(x-dx,z-dz))>.08)continue;o[t].push([x,y,z,-w,1+hash(i,9)*.25]);n++;break;}}}
  return o;}
function ruinenKarte(){const an=!!S&&ep()===1&&spFrei();if(!an){if(RUI.sig){for(const m of RUI.im)m.visible=m.userData.sh.visible=false;RUI.sig='';}return;}
  let k=0;for(let i=0;i<S.prov.length;i++){const P=S.prov[i];if(!isAct(i)||!isKnown(i))continue;const w=P.owner;k=(k*31+i*7+w.length*131+w.charCodeAt(0)*17+w.charCodeAt(w.length-1))>>>0;}const sig='r'+k;if(sig===RUI.sig)return;RUI.sig=sig;
  if(!RUI.g)RUI.g=ruinenBau();RUI.O=ruinenOrte();RUI.g.forEach((g,t)=>{if(RUI.im[t])return;const m=RUI.im[t]=new THREE.InstancedMesh(g,VCMAT,RUI_MAX),sh=m.userData.sh=SCHATTEN.begleit(m,KITSH,3);m.frustumCulled=false;scene.add(m);scene.add(sh);});ruinenNah();}
// Nur was in Sichtweite steht, wird gezeichnet (ruft lodCities bei jeder größeren Kamerabewegung)
function ruinenNah(){if(!RUI.sig||!RUI.O)return;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),R=(CAM.d*2.6)**2;
  RUI.im.forEach((m,t)=>{let n=0;for(const[x,y,z,w,s]of RUI.O[t]){if((x-CAM.tx)**2+(z-CAM.tz)**2>R)continue;Q.setFromAxisAngle(Y,w);M.compose(new THREE.Vector3(x,y,z),Q,new THREE.Vector3(1,1,1).multiplyScalar(s*RUI_S[t]));m.setMatrixAt(n++,M);}
    m.count=m.userData.sh.count=n;m.visible=m.userData.sh.visible=n>0;m.instanceMatrix.needsUpdate=true;});needRender=Math.max(needRender,2);}
