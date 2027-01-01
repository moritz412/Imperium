/* ---- Feuer mit Wind (28.12.): Einschläge von Kanonen und Steingeschossen, selten auch Musketenfeuer, setzen trockenes Korn, Steppengras, Wald und Gehöfte in Brand. Zellen von 4 m (Raster der Waldmaske), ein Rechenschritt je Sekunde.
   Der Wind (WIND) treibt das Feuer vor sich her. Niemand marschiert in brennende Zellen: Die Truppe wartet davor oder gleitet seitlich vorbei, bis es niedergebrannt ist. Wer im Feuer steht, verliert Leben und Mut.
   Der Computer tritt aus dem Feuer, dem Spieler sagt es der Zustand der Einheit. Rauch versperrt Flachfeuer die Sicht. Aus bei Regen, Schnee, im Sturm (die Stadt hat eigene Brände) und mit GEL.feuer===false. ---- */
const FEU=!GEL||WA||HINT||NASS||WET==='schnee'||GKL==='schnee'||GEL.feuer===false?null:(()=>{
  const n=FWX*FWZ,st=new Uint8Array(n),br=new Uint8Array(n),L=[],MAXB=170,HI=WET==='hitze'?1.7:GKL==='steppe'||GKL==='mittelmeer'?1:.7,P=[0,0,.05,.17,.11,.30],D=[0,0,60,24,15,80],AN=420,wl=Math.hypot(WIND.x,WIND.y),wx=WIND.x/wl,wz=WIND.y/wl;
  let gesagt=false,uhr=0,bT=0,fl=null,as=null,aH=0,neu=false;
  const zelle=(x,z)=>{const i=((x+HX)*.25+.5)|0,j=((z+HZ)*.25+.5)|0;return i<1||j<1||i>=FWX-1||j>=FWZ-1?-1:j*FWX+i;};
  const stoff=c=>{if(br[c])return br[c];const x=-HX+(c%FWX)*4,z=-HZ+((c/FWX)|0)*4;let k=1;   // 1 nichts · 2 Wald · 3 reifes Korn, Stoppeln · 4 trockenes Gras · 5 Gehöft
    if(wegD(x,z)<3||FLU&&Math.abs(z-flussZ(x))<FLHW+4)k=1;
    else{for(let q=0;q<HS.length;q+=4)if(Math.hypot(HS[q]-x,HS[q+1]-z)<HS[q+2]+1)k=5;
      if(k===1&&FW[c]>95)k=2;
      if(k===1&&LACKER>0){const T=feldTex.image.data,o=(Math.min(SPZ-1,((z+HZ)/(2*HZ)*SPZ)|0)*SPX+Math.min(SPX-1,((x+HX)/(2*HX)*SPX)|0))*4;if(T[o+3]>120&&T[o]>=48&&T[o]>=T[o+1]*1.15)k=3;}
      if(k===1&&(GKL==='steppe'||WET==='hitze'&&GKL!=='wueste')&&vn(x*.05+7,z*.05+3)>.42)k=4;}
    return br[c]=k;};
  function start(c){if(c<0||st[c]||L.length>=MAXB)return false;const k=stoff(c);if(k<2)return false;st[c]=1;L.push({c,x:-HX+(c%FWX)*4+(Math.random()-.5)*1.6,z:-HZ+((c/FWX)|0)*4+(Math.random()-.5)*1.6,k,t:0,d:D[k]*(.75+Math.random()*.5),z0:UWT.value,s:Math.random()});neu=true;zaehler.feuer=(zaehler.feuer||0)+1;
    if(!gesagt){gesagt=true;ereignis('kriegsgeschrei',L[0].x,L[0].z);hinweis((k===2?'Der Wald':k===5?'Ein Gehöft':k===3?'Das Kornfeld':'Das trockene Gras')+' brennt! Der Wind treibt das Feuer weiter. Truppen warten davor, Rauch nimmt Schützen die Sicht.');}
    return true;}
  function takt(){   // je Sekunde
    if(!L.length)return;const m=L.length;
    for(let i=0;i<m;i++){const f=L[i];f.t++;if(f.t<4||f.t>f.d)continue;
      for(let j=-1;j<=1;j++)for(let h=-1;h<=1;h++){if(!h&&!j)continue;const c=f.c+j*FWX+h;if(st[c])continue;const k=stoff(c);if(k<2)continue;const w=(h*wx+j*wz)/Math.hypot(h,j);if(Math.random()<P[k]*HI*(w>0?.45+1.5*w:.45+.38*w)*(h&&j?.7:1))start(c);}}
    for(let i=L.length-1;i>=0;i--){const f=L[i];if(f.t<=f.d)continue;st[f.c]=2;asche(f);L[i]=L[L.length-1];L.pop();neu=true;}
    for(const u of U)u.feuB=0;
    for(let i=0;i<NA;i++){if(sSt[i]>S_FLIEH)continue;const c=zelle(sX[i],sZ[i]);if(c<0||st[c]!==1)continue;const u=U[sUnit[i]];if(u.state==='wartet')continue;u.feuB++;u.morale-=.10;if(Math.random()<.5){sHP[i]-=.35;if(sHP[i]<=0){zaehler.feuerTote=(zaehler.feuerTote||0)+1;sterbeDir(i,wx,wz,u,1);}}}
    for(const u of U){if(!u.feuB||!aktiv(u)||!KIS[u.side]||u.engaged||u.hasDest)continue;   // Computer: heraus aus dem Feuer, möglichst quer oder gegen den Wind
      let b=null,bw=-1e9;for(let a=0;a<8;a++){const ax=Math.sin(a*PI/4),az_=Math.cos(a*PI/4),x=u.cx+ax*24,z=u.cz+az_*24;if(Math.abs(x)>FELD_X-6||Math.abs(z)>FELD_Z-6)continue;let q=-(ax*wx+az_*wz)*3;for(let r=8;r<=32;r+=8){const c=zelle(u.cx+ax*r,u.cz+az_*r);if(c>=0&&st[c]===1)q-=2;if(r===24&&c>=0&&!st[c]&&stoff(c)>1)q-=1;}if(q>bw){bw=q;b=[x,z];}}
      if(b){u.destX=b[0];u.destZ=b[1];u.hasDest=true;u.atkT=-1;u.run=true;u.feuW=0;}}
  }
  function rauch(ax,az_,dx,dz,l){let m=0;for(const f of L){if(f.t<4)continue;const ex=f.x+wx*7-ax,ez=f.z+wz*7-az_,t=(ex*dx+ez*dz)/l;if(t>3&&t<l-3&&Math.abs(ex*dz-ez*dx)/l<6&&++m>=4)return true;}return false;}
  /* Bild: Flammenzungen (eine Zeichnung, gleiche Rechnung wie die Stadtbrände), Rauch und Funken aus den vorhandenen Teilchen, verbrannter Boden als Flecken */
  function netze(){
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);
    g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(MAXB*12),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(MAXB*12),3).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
    fl=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:UWT,uW:{value:new THREE.Vector2(WIND.x,WIND.y)},uN:TLU.uN},
      vertexShader:`attribute vec3 iP;attribute vec3 iA;uniform float uT;uniform vec2 uW;varying vec2 vU;varying vec3 vD;
void main(){float se=iA.x,q=iA.y,an=smoothstep(0.,5.,uT-iA.z);vU=position.xy;float fw=.76+.24*sin(uT*(6.+fract(se*7.)*5.)+se*50.)*sin(uT*3.7+se*23.),w=1.5*q,h=1.9*q*an*fw,y=(position.y+.5)*h;
vec4 m=viewMatrix*vec4(iP,1.);m.x+=position.x*w;m.xyz+=(viewMatrix*vec4(uW.x*y*.45,y,uW.y*y*.45,0.)).xyz;vD=vec3(se,an,smoothstep(${FOG_N.toFixed(1)},${FOG_F.toFixed(1)},-m.z));gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 vU;varying vec3 vD;uniform float uT;uniform sampler2D uN;
void main(){float se=vD.x,v=vU.y+.5,n=texture2D(uN,vec2(vU.x*.7+se*5.3,v*.6-uT*(.55+fract(se*3.)*.2))).r,m=texture2D(uN,vec2(vU.x*1.7+se*2.9,v*1.3-uT*1.15)).g,x=vU.x+(n-.5)*.62*v+sin(v*5.-uT*7.+se*30.)*.09*v;
float f=(1.-abs(x)*2.3/(1.05-v*.76))*.98+(n-.5)*1.5*(.22+v)+(m-.5)*.8*(.3+v)-v*.46;f*=smoothstep(0.,.14,v)*(1.-smoothstep(.8,1.,v))*(1.-smoothstep(.36,.5,abs(vU.x)));
float a=smoothstep(.02,.34,f)*vD.y;vec3 c=mix(vec3(.42,.055,.008),vec3(1.,.36,.04),smoothstep(.04,.36,f));c=mix(c,vec3(1.,.66,.20),smoothstep(.34,.7,f));c=mix(c,vec3(1.,.90,.62),smoothstep(.62,1.,f)*(1.-v));
gl_FragColor=vec4(c*a,a*.62)*(1.-.7*vD.z);}`}));
    fl.frustumCulled=false;fl.renderOrder=3;scene.add(fl);
    const q=new THREE.PlaneGeometry(1,1);q.rotateX(-PI/2);as=new THREE.InstancedMesh(q,new THREE.MeshBasicMaterial({map:blutTex,color:lin(26,22,18),transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),AN);as.count=0;as.frustumCulled=false;as.renderOrder=1.5;scene.add(as);
  }
  function asche(f){if(!as)netze();KTRIT.setze(f.x,f.z,255);KTRIT.setze(f.x+1.6,f.z,255);KTRIT.setze(f.x,f.z+1.6,255);const i=aH%AN;aH++;grad(f.x,f.z);_bp.set(f.x,H(f.x,f.z)+.06,f.z);const nn=new THREE.Vector3(-_gx,1,-_gz).normalize();_bq.setFromUnitVectors(_by,nn).multiply(new THREE.Quaternion().setFromAxisAngle(_by,Math.random()*6.28));const q=7+Math.random()*2.5;_bs.set(q,1,q*(.8+Math.random()*.4));_bm.compose(_bp,_bq,_bs);as.setMatrixAt(i,_bm);as.count=Math.min(AN,aH);as.instanceMatrix.needsUpdate=true;}
  function bild(dt){
    if(!L.length&&!neu)return;if(!fl)netze();
    if(neu){neu=false;const A=fl.geometry.attributes.iP,B=fl.geometry.attributes.iA;let o=0;for(const f of L)for(let k=0;k<(f.k===2||f.k===5?4:3);k++){const a=f.s*40+k*2.1,r=k?1.3+((f.s*17+k*.37)%1)*.7:0,x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;A.setXYZ(o,x,H(x,z)-.1,z);B.setXYZ(o,(f.s*7.7+k*.31)%1,(f.k===2?2.3:f.k===5?2.6:f.k===3?1.25:.85)*(.7+((f.s*31+k*.61)%1)*.6),f.z0+k*.8);o++;}
      fl.geometry.instanceCount=o;A.needsUpdate=B.needsUpdate=true;}
    bT+=dt*Math.min(26,L.length*.8);while(bT>1&&L.length){bT--;const f=L[(Math.random()*L.length)|0],x=f.x+(Math.random()-.5)*3,z=f.z+(Math.random()-.5)*3,y=H(x,z),g=f.k===2||f.k===5?1.5:1;tlWolke(x,y+1.2*g,z,WIND.x*.9,1.5+Math.random()*1.1,WIND.y*.9,5+Math.random()*4,(1.9+Math.random()*1.5)*g,.55,1);if(Math.random()<.5)tl(KLEIN,x,y+1,z,WIND.x+(Math.random()-.5),1.6+Math.random()*1.8,WIND.y+(Math.random()-.5),1+Math.random()*1.4,.06,1,5,y);}
  }
  return{L,vor(){if(!fl)netze();},start:(x,z)=>start(zelle(x,z)),zuend:(x,z,w)=>Math.random()<w*HI&&start(zelle(x,z)),an:(x,z)=>{const c=zelle(x,z);return c>=0&&st[c]===1;},stoff:(x,z)=>{const c=zelle(x,z);return c<0?0:stoff(c);},rauch,bild,
    schritt(dt){if(!L.length)return;if((uhr+=dt)>=1){uhr=0;takt();}},leer(){st.fill(0);br.fill(0);L.length=0;gesagt=false;aH=0;if(as)as.count=0;neu=!!fl;}};
})();
let tickN=0,nachS=0;
const NACHSETZ=25;   // Sekunden: Die Schlacht ist entschieden, aber Reiter des Siegers holen noch Fliehende ein. Danach (oder wenn keiner mehr in der Nähe ist) endet sie. Nicht im Sturm.
function nachsetzen(s,dt){
  if(WA||nachS>=NACHSETZ)return false;
  for(const u of U){if(u.side!==s||!u.reit||u.ele||!aktiv(u))continue;
    for(const v of U)if(v.side!==s&&v.state==='flieht'&&v.sn>0&&Math.hypot(v.mx-u.mx,v.mz-u.mz)<45){if(!nachS&&!KIS[s]&&s===0)hinweis('Der Feind flieht! Die Reiter setzen nach.');nachS+=dt;return true;}}
  return false;
}
function kampfTick(dt){
  if(WA&&phase==='schlacht'){sturmTick(dt);minenTakt(dt);engeTick(dt);}
  if(FWK&&phase==='schlacht')FWK.takt(dt);
  versteckTick(dt);if(WA&&phase==='schlacht')fpSturm(dt);
  // --- Einheitswerte, Nähe
  for(const u of U){u.kontakt=false;u.nahF=false;u.nF=0;u.fatS=0;u.nL=0;u.kaempfend=0;u.cnt.fill(0);u.munS=0;u.scheu=0;if(u.fp||u.fpB>0||u.fpS>0)fpTick(u,dt);
    if(u.beschuss>0)u.beschuss-=dt;if(u.schiessT>0)u.schiessT-=dt;formTick(u,dt);if(u.fern||u.muske){fernZiel(u);feuerTick(u,dt);}karreeTick(u,dt);if(u.salveT>0)salveTick(u,dt);if(u.panikCool>0)u.panikCool-=dt;
    u.m0=u.morale;u.aura=0;}
  for(const g of U){   // Aura des Feldherrn: eigene Einheiten im Umkreis (wirkt nur, solange er nicht selbst flieht)
    if(!g.gen||!g.genAlive||g.genId<0||sSt[g.genId]>S_KAMPF)continue;
    const gx=sX[g.genId],gz=sZ[g.genId];
    for(const v of U)if(v.side===g.side&&!gone(v)&&Math.hypot(v.mx-gx,v.mz-gz)<AURA_R)v.aura=Math.max(v.aura,g.auraW);}
  for(const e of U){   // Furcht vor Elefanten: Fußvolk verliert Moral, Reiterei scheut (langsamer, Moral sinkt)
    if(!e.ele||gone(e)||e.state==='flieht'||e.sn<=0)continue;
    const k=Math.min(1,e.strength/4);
    for(const v of U){if(v.side===e.side||gone(v)||v.ele||v.sn<=0)continue;
      const d=Math.hypot(v.mx-e.mx,v.mz-e.mz);
      if(v.def.reit){if(d<32){v.scheu=1;v.morale-=.6*k*dt/ZK;}}
      else if(d<28)v.morale-=.55*k*(1-d/40)*dt/ZK;}
  }
  for(const e of U){if(!e.def.kamel||gone(e)||e.state==='flieht')continue;for(const v of U)if(v.side!==e.side&&!gone(v)&&v.def.reit&&!v.ele&&!v.def.kamel&&Math.hypot(v.mx-e.mx,v.mz-e.mz)<24){v.scheu=1;v.morale-=.25*dt/ZK;}}   // Pferde scheuen vor Kamelen
  for(const u of U){if(gone(u)||u.state==='flieht')continue;
    for(const v of U){if(v.side===u.side||gone(v))continue;if(Math.hypot(u.mx-v.mx,u.mz-v.mz)<55){u.nahF=true;break;}}}
  for(const u of U)if(u.abzT>0)abzugTick(u,dt);
  // --- Kontakt (Raster) : Feind näher als 6 m
  for(let i=0;i<NA;i++){
    if(sSt[i]>S_KAMPF)continue;
    const u=U[sUnit[i]];if(u.kontakt||!u.nahF||u.state==='flieht'||u.sperre>0||((u.loesen||u.abzug)&&u.hasDest))continue;   // lösende Reiter und Einheiten im Abzug gehen durch
    const side=sSide[i],cx=((sX[i]-GX0)/ZELLE)|0,cz=((sZ[i]-GZ0)/ZELLE)|0;
    const g0=Math.max(0,cx-3),g1=Math.min(GW-1,cx+3),h0=Math.max(0,cz-3),h1=Math.min(GH-1,cz+3);
    found:for(let gz=h0;gz<=h1;gz++)for(let gx=g0;gx<=g1;gx++){
      for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
        if(sSide[j]===side||sSt[j]>S_FLIEH)continue;
        const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i];
        if(dx*dx+dz*dz<KONT_R2){if(FWK&&(FWK.tY[i]>1.5||FWK.tY[j]>1.5)||WA&&(gangTrennt(i,j)||wandTrennt(sX[i],sZ[i],sX[j],sZ[j]))||FWK&&FWK.aktiv&&FWK.trennt(sX[i],sZ[i],sX[j],sZ[j]))continue;const v=U[sUnit[j]],d2=dx*dx+dz*dz;if(laesst(u,v,d2))continue;u.kontakt=true;if(v.state!=='flieht'&&v.sperre<=0&&!laesst(v,u,d2)&&!((v.loesen||v.abzug)&&v.hasDest))v.kontakt=true;break found;}
      }
    }
  }
  for(const u of U){
    if(gone(u))continue;
    if(u.sperre>0)u.sperre=Math.max(0,u.sperre-dt);
    if(u.state==='flieht')continue;
    if(u.loesen&&!u.hasDest&&!u.engaged){u.sammelT-=dt;u.morale=Math.min(u.def.mor,u.morale+2*dt/ZK);if(u.sammelT<=0)u.loesen=false;}   // Reiterei sammelt sich nach dem Lösen
    if(u.kontakt)u.kT=KONT_HALT;else u.kT-=dt;
    if((u.loesen||u.abzug)&&u.hasDest)u.kT=0;else if(u.abzug)u.abzug=false;   // Abzug endet am Ziel
    const eng=u.kT>0;
    if(eng&&!u.engaged)beginEngage(u);else if(!eng&&u.engaged)endEngage(u);
    u.engaged=eng;
    if(u.charge>0)u.charge=Math.max(0,u.charge-dt);
  }
  // --- Ziele prüfen, Angreifer zählen
  sNAtt.fill(0);
  for(let i=0;i<NA;i++){
    const j=sFoe[i];if(j<0)continue;
    if(sSt[i]!==S_KAMPF||sSt[j]>S_FLIEH){sFoe[i]=-1;continue;}
    const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i];
    if(dx*dx+dz*dz>196||FWK&&(FWK.tY[i]>1.5||FWK.tY[sFoe[i]]>1.5)||WA&&(gangTrennt(i,j)||wandTrennt(sX[i],sZ[i],sX[j],sZ[j]))||FWK&&FWK.aktiv&&FWK.trennt(sX[i],sZ[i],sX[j],sZ[j])){sFoe[i]=-1;continue;}
    /* 28.12. (Moritz: 200 Mann stehen um 7 Schützen, keiner fällt): Bei wenigen Übrigen, Eingekesselten und Fliehenden gibt ein Angreifer, der im Gedränge nicht herankommt, das Ziel frei. Sonst sperrten zwei Ferne die Männer, die direkt daneben stehen (MAXANG). */
    {const Ud=U[sUnit[j]],r=U[sUnit[i]].def.rg+.9+(sRad[j]>1?1.3:0);if((Ud.kessel||Ud.state==='flieht'||Ud.strength<=REST_MANN)&&dx*dx+dz*dz>r*r&&!sAct[i]){if((sWart[i]+=dt)>WART_FREI){sWart[i]=0;sFoe[i]=-1;sRet[i]=.7+Math.random()*.6;continue;}}else sWart[i]=0;}
    sNAtt[j]++;sAtt[j]=i;
  }
  // --- Soldaten (Reihenfolge je Takt umgekehrt: sonst gewinnt bei gleichzeitigem Treffer immer der Soldat mit dem kleineren Index, also Seite 0; gemessen 69 % Siege in Spiegelgefechten)
  tickN++;
  for(let k=0;k<NA;k++){
    const i=(tickN&1)?NA-1-k:k;
    const st=sSt[i];if(st>S_FLIEH)continue;
    const u=U[sUnit[i]];
    u.nL++;u.fatS+=sFat[i];
    if(st!==S_KAMPF){const fa=sFat[i];sFat[i]=u.run&&u.curSpeed>u.def.walk*1.2?Math.min(1,fa+(u.def.reit?.002:.003)*WFATK*dt*T_WEG):u.curSpeed>.2?Math.max(0,fa-.002*dt/ZK):Math.max(0,fa-.006*dt/ZK);}   // Ausdauer (31.10.): Rennen kostet, Gehen/Stehen erholt
    if(sCool[i]>0)sCool[i]-=dt;
    sRet[i]-=dt;sBackT[i]-=dt;
    const act=sAct[i];
    if((u.fern||u.muske)&&(!u.art||(u.ein.epoche|0)<3||artSchuetze(u,i)))u.munS+=sAmmo[i];   // Pulvergeschütz: nur der Vorrat des Richtschützen ist wirklich verschießbar (31.12.; ältere Geschütze wie bisher, Epochen 0–2 bleiben unverändert)
    if(act===A_WURF){
      sAT[i]+=dt;
      if(sPh[i]===0&&sAT[i]>=sHitT[i]){sPh[i]=1;abwurf(i);}
      if(sAT[i]>=sDur[i]){sAct[i]=A_NIX;sCool[i]=Math.max(.3,sPer[i]-sDur[i]);
        const kc=KIT[sKit[i]].cl;if((u.fern||u.muske)&&!u.art&&!sRt[i]&&sSt[i]===S_FORM&&sAmmo[i]>0&&sCool[i]>1.6&&kc[C.laden]!==kc[C.stehen_bereit]){const L=kc[C.laden].len/30,tp=Math.max(.7,Math.min(2.2,L/Math.max(.5,sCool[i]-.25)));sGest[i]=setClip(i,C.laden,tp,true);sDreh[i]=0;}}   // 26.12.: Musketen und Armbrüste werden sichtbar geladen
    }else if(act===A_SCHLAG){
      sAT[i]+=dt;
      if(sPh[i]===0&&sAT[i]>=sReaT[i]){sPh[i]=1;reaktion(i);}
      if(sPh[i]===1&&sAT[i]>=sHitT[i]){sPh[i]=2;wirkung(i);}
      if(sAct[i]===A_SCHLAG&&sAT[i]>=sDur[i]){sAct[i]=A_NIX;sCool[i]=Math.max(.05,sPer[i]-sDur[i])+sLeih[i];sLeih[i]=0;
        if(nachT[i]!==0){const q=nachT[i];nachT[i]=0;if(sAtt[i]<0||sSt[sAtt[i]]!==S_KAMPF){const dn=setClip(i,q<0?C.niederstoss:C.bruell,sJit[i],true);sAct[i]=A_REAKT;sActT[i]=dn*.96;sFace[i]=-1;sKX[i]=sKZ[i]=0;if(q<0){const j=-q-1;spritzer(sX[j],sZ[j],0,0,3);}else ereignis('kriegsgeschrei',sX[i],sZ[i]);}}}
    }else if(act!==A_NIX){
      sActT[i]-=dt;if(sActT[i]<=0){sAct[i]=A_NIX;sKX[i]=sKZ[i]=0;}
    }
    if(sSt[i]!==S_KAMPF){
      if((u.fZ>=0||u.wZ)&&darfFeuern(u)&&karreeSchuss(u,i)&&(!u.fp||u.fpFrei>0)&&st===S_FORM&&sAct[i]===A_NIX&&sCool[i]<=0&&sDelay[i]<=0&&sAmmo[i]>0&&phase==='schlacht'&&(!u.art||artSchuetze(u,i)))wurfStart(i,u);
      continue;
    }
    let f=sFoe[i];
    if(u.linie){if(f>=0)sFrei[i]=0;else if(u.lnN>1&&u.pauseT<=0)sFrei[i]+=dt;}
    if(f>=0){u.nF++;const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i];if(dx*dx+dz*dz<4.5)u.kaempfend++;}
    if(sAct[i]!==A_NIX||sDelay[i]>0||sCh[i]===1||sPanK[i]||sTr[i]>0)continue;
    if(f>=0&&sRet[i]<=0){const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i];if(dx*dx+dz*dz>12.25){sNAtt[f]--;sFoe[i]=-1;f=-1;}}
    if(f<0&&sRet[i]<=0){suche(i);f=sFoe[i];sRet[i]=.2+Math.random()*.2;}
    if(f<0)continue;
    const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i],d2=dx*dx+dz*dz,K=u.def,rg=K.rg+(sRad[f]>1?1.3:0);   // Elefanten sind groß: Schlagweite wächst
    if(u.linie&&u.pauseT>0)continue;
    const rgL=u.linie&&K.speer?rg+Math.min(3,gliedVon(i))*(K.sar?1.15:.55)+(K.sar?.5:0):rg;   // Speere der hinteren Glieder reichen nach vorn, Sarissen aus drei Gliedern
    if(sCool[i]<=0&&d2<rgL*rgL&&(!WA||engGlied(u,i))){startSwing(i,f);continue;}
    if(!u.linie&&u.pr>.12&&sBackT[i]<=0&&d2<4){   // unterlegene Seite weicht Schritt für Schritt zurück
      sBackT[i]=(1.6+Math.random()*2.4)/(.6+u.pr*1.5);rueckweichen(i,f);
    }
  }
  for(const u of U)if(u.linie&&!gone(u)&&u.state!=='flieht'){if(u.engaged){linienTick(u,dt);duellTick(u,dt);}if(u.engaged||u.bf)frontDruck(u,dt);}
  umstelltTick(dt);umringtTick(dt);
  // --- Einheiten: Druck, Moral
  for(const u of U){
    if(gone(u))continue;
    u.lebend=u.strength;u.muede=u.nL?u.fatS/u.nL:0;if(u.fern||u.muske)u.mun=u.munS;
  }
  for(let i=0;i<NA;i++){const j=sFoe[i];if(j>=0&&sSt[i]===S_KAMPF)U[sUnit[i]].cnt[sUnit[j]]++;}
  for(const u of U){
    if(gone(u))continue;
    let best=0;u.foeU=-1;for(let k=0;k<NU;k++)if(u.cnt[k]>best){best=u.cnt[k];u.foeU=k;}
    if(u.foeU<0){for(let k=0;k<NU;k++)if(U[k].cnt[u.i]>best){best=U[k].cnt[u.i];u.foeU=k;}}
    u.pr=0;u.flank=1;
    for(let k=0;k<NU;k++)if(U[k].cnt[u.i]>(WA?2:u.reit&&U[k].reit?1:4)&&!gone(U[k])&&!(formW(U[k]).starr&&(U[k].flank>1||flankF(U[k],u)>1))){const f=flankF(u,U[k]);if(f>u.flank)u.flank=f;}
    if(u.qU===u.i||u.fa==='karree')u.flank=1;if(WA&&engDrin(u)&&u.flank<=1.5)u.flank=1;formFlanke(u,dt);   // Ring: keine Flanke
    let nG=0;for(let k=0;k<NU;k++)if(U[k].side!==u.side&&!gone(U[k])&&(U[k].cnt[u.i]>2||U[k].atkT===u.i&&U[k].engaged&&U[k].foeU===u.i))nG++;u.nG=nG;   // so viele Einheiten setzen ihr zu
    if(u.engaged){const P=u.prot||(u.prot={a:schlachtZ,k:0,f:0,g:0,n:0,m:u.morale});P.k+=dt;if(u.flank>1)P.f+=dt;if(u.gedr>.3)P.g+=dt;if(nG>P.n)P.n=nG;}   // Schlachtbericht
    if(u.state==='flieht')continue;
    if(u.engaged&&u.foeU>=0){
      const F=U[u.foeU];
      const mk=WA&&(engDrin(u)||engDrin(F))?.06:.25,Su=(u.nF+mk*(u.strength-u.nF))*(.4+u.morale/166.7),Sf=(F.nF+mk*(F.strength-F.nF))*(.4+F.morale/166.7);
      u.pr=Sf>Su?Math.min(1,(Sf-Su)/Math.max(Sf,1)):0;
      const dH=u.hoehe-F.hoehe;u.pr*=dH>2?.85:dH<-2?1.12:1;   // Hügelkuppe: wer oben steht, wankt weniger (Sicht/Moral)
      if(u.pr>1)u.pr=1;
      if(u.pr>.3)u.morale-=MV_UEBER*u.pr*dt/ZK;                 // Übermacht im Zweikampf
      if(u.flank>1)u.morale-=(u.linie?(u.flank>1.6?MV_RUECKEN:MV_FLANKE):1.5)*formFlankMut(u)*frisch(u)*dt/ZK;      // Flanke / Rücken (im Sturm für frische Einheiten gedämpft)
      if(u.linie&&u.lnN)u.morale-=MV_MUEDE*(.5+u.muede)*dt/ZK;   // Zermürbung
      if(u.linie&&!WA){u.kaT=(u.kaT||0)+dt;u.morale-=MV_LANG*Math.min(1,u.kaT/(30*ZK))*dt/ZK;}   // 29.12. (Moritz: „halten viel zu lang stand“): je länger das Drücken dauert, desto schneller sinkt der Mut
      if(!WA&&u.nG>1)u.morale-=MV_ZAHL*Math.min(5,u.nG-1)*dt/ZK;   // von mehreren Einheiten zugleich bedrängt
      if(!WA&&u.reit&&!u.ele&&!F.reit){u.kaT=(u.kaT||0)+dt;u.morale-=MV_REITLANG*Math.min(1,u.kaT/(20*ZK))*dt/ZK;}   // Reiter leben vom Stoß, nicht vom Stehen
      if(u.fern&&!u.bajo&&!F.fern&&!WA&&(u.ein.epoche|0)<4)u.morale-=MV_SCHUETZ*(F.reit?1.5:1)*dt/ZK;   // 29.12.: Schützen mit Messer und Kurzschwert halten einer Nahkampftruppe nicht stand
    }else if(!u.engaged){if(u.kaT>0)u.kaT=Math.max(0,u.kaT-dt*1.5);u.morale=Math.min(u.def.mor,u.morale+(u.beschuss>0&&!WA?.3:1.2)*(u.vkR||1)*dt/ZK);}   // unter Beschuss fasst sich kaum jemand
    if(u.engaged&&u.foeU>=0)u.morale-=rolleMut(u,U[u.foeU],dt);
    if(u.druck)u.morale-=u.druck*dt;   // nur für Tests: gleichmäßiger Moralverlust je Sekunde
    const mH=mutHoch(u),mL=FWK?FWK.mut(u):1,zR=rolleZaeh(u);if(u.aura>0||u.zaeh<1||mH>1||mL<1||zR!==1){const d=u.morale-u.m0;if(d<0)u.morale=u.m0+d*(1-.35*u.aura)*u.zaeh*mH*mL*zR;   // Aura: Moralverlust ×0,65 (bei Stärke 1), Erholung schneller
      if(!u.engaged)u.morale=Math.min(u.def.mor,u.morale+.9*u.aura*dt/ZK);}
    if(u.festT>0){u.festT-=dt;if(u.morale<FLIEH_MORAL+2)u.morale=FLIEH_MORAL+2;}   // frisch gesammelt: kurz standfest
    if(u.anfT>0){u.anfT-=dt;if(u.anfT<0)u.anfT=0;}   // Anfeuern: Angriff ×1,2 (in reaktion), solange anfT läuft
    if(u.morale<0)u.morale=0;
    if(u.zu)u.morale-=UMR[u.reit?'reiter':'fuss'].mut*dt/ZK;
    if(u.kessel){kesselTick(u,dt);continue;}
    if(u.morale<FLIEH_MORAL&&u.strength>0){if(u.zu||kesselZu(u))kesselAn(u);else floh(u);}
  }
  // --- Fluchtrichtung weg vom nächsten Feind (je Soldat gestreut)
  for(const u of U){if(u.state!=='flieht'){u.fluT=0;continue;}if(gone(u))continue;
    if(u.anfT>0)u.anfT=Math.max(0,u.anfT-dt);   // Anfeuern läuft auch auf der Flucht ab
    u.fluT=(u.fluT||0)+dt;if(u.fluT>70){for(let s=0;s<PRO;s++){const id=u.i*PRO+s;if(sSt[id]===S_FLIEH)soldatWeg(id);}continue;}   // versprengt: verlässt das Feld endgültig
    const e=naechster(u,true);let dx=u.fx,dz=u.fz;
    if(e){dx=u.cx-e.cx;dz=u.cz-e.cz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}
    u.fx=dx;u.fz=dz;u.fAng=Math.atan2(dx,dz);}
  for(let i=0;i<NA;i++)if(sSt[i]===S_FLIEH)sFA[i]=U[sUnit[i]].fAng+sFOff[i];
  // --- Ende?
  if(phase==='schlacht'){
    stillT=U.some(u=>!gone(u)&&(u.engaged||u.schiessT>0))||LAU&&LAU.an?0:stillT+dt/ZK;   // lange kein Kontakt: Suchende finden auch Versteckte, Reiter reiten geradeaus (sonst zog sich etwa jede zwanzigste Schlacht bis zur Zeitgrenze)
    const r=U.some(u=>u.side===0&&(aktiv(u)||u.state==='wartet')),k=U.some(u=>u.side===1&&(aktiv(u)||u.state==='wartet'));   // R5: solange Verstärkung im Anmarsch ist, endet die Schlacht nicht
    if(BU&&(WA.seite===1?!k&&r:!r&&k)){if(!BU.st.fin)BU.finale();}   // die letzten Verteidiger retten sich in den Bergfried
    else if((!k||!r)&&nachsetzen(k?1:0,dt)){}
    else if(!k)ende('sieg');else if(!r)ende('niederlage');
  }
}
/* ---- Hinterhalt und Regie (23.12.2026, Wunsch Moritz: filmreife Szenen) ----
   LAU: Der Feind zieht in Marschkolonne die Straße entlang, die eigenen Leute liegen im Wald. Der Spieler wählt den Augenblick; je mehr der Kolonne vor ihm ist, desto größer der Schreck.
   REG: kurze Einstellungen (Kamera, Zeitlupe, Balken), nur nach eigener Leistung des Spielers, Antippen beendet sie. OPT.regie===false schaltet sie ab. */
let LAU=null,REG=null;
const HUNS=HINT&&GEL.hinterhalt===2;   // v371: wir sind die Überfallenen: eigene Kolonne auf der Straße, Feind auf beiden Hängen
const lauerAn=()=>HINT&&!HUNS;
function hunsStart(){   // der Feind bricht aus dem Wald: Schreck für die Kolonne, kleiner, wenn die Vorhut gewarnt hat
  const gw=!!GEL.gewarnt,Z=U.filter(u=>u.side===0&&!gone(u)),bel=new Map();
  for(const u of Z){const v=gw?3:u.gen?5:13;u.morale=Math.max(14,u.morale-v);u.m0=Math.max(14,(u.m0||u.morale)-v*.5);}
  for(const u of U.filter(u=>u.side===1&&!gone(u)&&u.state!=='wartet')){let b=null,bd=1e9;for(const v of Z){const d=Math.abs(v.cx-u.cx)*1.3+Math.abs(v.cz-u.cz)+24*(bel.get(v.i)||0);if(d<bd){bd=d;b=v;}}if(b){bel.set(b.i,(bel.get(b.i)||0)+1);u.stance='angreifen';if(u.fern)angriff(u.i,b.i);else auftrag(u,b.i,true);}}
  zaehler.hinterhalt++;setTimeout(()=>{if(!abbauT)for(const u of U)if(u.side===1&&!gone(u))ereignis('kriegsgeschrei',u.cx,u.cz);},350);
  az=-PI/2-.32;el=.4;dist=92;ziel.x=6;ziel.z=wegZ(6);camSetzen();   // Blick die Straße entlang: beide Hänge sind im Bild
  hinweis(gw?'Die Vorhut hat gewarnt: Sie kommen von beiden Hängen! Schließt die Reihen!':'Hinterhalt! Sie kommen von beiden Hängen!');
}
function lauerStart(){
  LAU={an:true,bis:0,teil:0,txt:'Warte, bis die Kolonne vor dir ist',t0:schlachtZ};
  for(const u of U)if(u.side===1&&!gone(u)){u.run=false;u.atkT=-1;u.destX=-FELD_X+14;u.destZ=wegZ(-FELD_X+14);u.hasDest=true;}
  hinweis('Still. Der Feind ahnt nichts. Schlag zu, wenn die Kolonne vor dir ist.');
}
function lauerTick(){
  let m=0,n=0;for(const u of U)if(u.side===0&&!gone(u)){m+=u.cx;n++;}m/=n||1;let da=0,al=0,kopf=1e9;
  for(const u of U){if(u.side!==1||gone(u))continue;al+=u.strength;if(Math.abs(u.cx-m)<64)da+=u.strength;kopf=Math.min(kopf,u.cx);
    if(u.hasDest){const zx=Math.max(-FELD_X+14,u.cx-14);u.destX=zx;u.destZ=wegZ(zx);}}
  LAU.teil=al?da/al:0;const p=Math.round(LAU.teil*100);LAU.txt=p<25?'Noch zu früh':p<55?p+' % der Kolonne vor dir':p<80?p+' % – jetzt lohnt es sich':p+' % – die Falle ist voll';
  for(const u of U)if(u.side===0&&u.engaged){zuschlagen();return;}
  if(kopf<-FELD_X+34){hinweis('Die Vorhut ist durch. Jetzt oder nie.');zuschlagen();}
}
function zuschlagen(){
  if(!LAU||!LAU.an)return false;const p=LAU.teil;LAU.an=false;LAU.p=p;LAU.los=schlachtZ;LAU.bis=schlachtZ+3+6*p;
  for(const u of U)if(u.side===1&&!gone(u)){u.hasDest=false;u.atkT=-1;const v=8+20*p;u.morale=Math.max(12,u.morale-v);u.m0=Math.max(12,(u.m0||u.morale)-v*.6);}
  const Z=U.filter(u=>u.side===1&&!gone(u)),bel=new Map();
  for(const u of U.filter(u=>u.side===0&&!gone(u)&&u.state!=='wartet').sort((a,b)=>a.cx-b.cx)){let b=null,bd=1e9;for(const v of Z){const d=Math.abs(v.cx-u.cx)*1.3+Math.abs(v.cz-u.cz)+26*(bel.get(v.i)||0);if(d<bd){bd=d;b=v;}}if(b){bel.set(b.i,(bel.get(b.i)||0)+1);u.stance='angreifen';if(u.fern)angriff(u.i,b.i);else auftrag(u,b.i,true);}}
  zaehler.hinterhalt++;ereignis('horn',ziel.x,ziel.z);setTimeout(()=>{if(!abbauT)for(const u of U)if(u.side===0&&!gone(u))ereignis('kriegsgeschrei',u.cx,u.cz);},500);
  if(OPT.regie!==false)ueberfallSzene();else hinweis('Überfall!');uiAktualisieren();return true;
}
// Mittlere Lage der vordersten Läufer einer Einheit (für Kamerafahrten)
function spitze(u,o){let n=0,x=0,z=0,b=-1e9;for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_FLIEH&&sZ[id]>b)b=sZ[id];}for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_FLIEH&&sZ[id]>b-3){x+=sX[id];z+=sZ[id];n++;}}o.x=n?x/n:u.cx;o.z=n?z/n:u.cz;return o;}
const _rp=new THREE.Vector3(),_rb=new THREE.Vector3(),_rs={x:0,z:0};
const sanft=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function ueberfallSzene(){
  const F=U.filter(u=>u.side===0&&!gone(u)&&!u.fern&&!u.gen&&!u.reit&&!u.def.speer);const u=(F.length?F:U.filter(q=>q.side===0)).slice().sort((a,b)=>Math.abs(a.cx-ziel.x)-Math.abs(b.cx-ziel.x))[0];if(!u)return;
  const x0=u.cx,v=U[u.atkT>=0?u.atkT:U.findIndex(q=>q.side===1)],wahl=[];
  // 1 Aus dem Unterholz über die Schultern auf die Kolonne
  wahl.push({d:1.7,z:.55,f(t){_rp.set(x0+2.4-1.2*t,0,u.cz-9+2.5*t);_rp.y=H(_rp.x,_rp.z)+2.5;_rb.set(x0-3,H(x0-3,wegZ(x0))+1.2,wegZ(x0));}});
  // 2 Vor dem Waldrand: sie brechen heraus, auf die Kamera zu
  wahl.push({d:3.4,z:.6,an(){spitze(u,_rs);this.zz=_rs.z+15;},f(t){spitze(u,_rs);_rp.set(_rs.x-5+2*t,0,Math.max(this.zz,_rs.z+4.5));_rp.y=H(_rp.x,_rp.z)+1.15+.5*t;_rb.set(_rs.x+1.5,H(_rs.x,_rs.z)+1.7,_rs.z-6);}});
  // 3 Mitlaufen: dicht hinter den Läufern, die Kolonne wächst im Bild
  wahl.push({d:5.5,z:.85,bis:()=>u.engaged||Math.abs(u.cz-(v?v.cz:0))<9,f(t){spitze(u,_rs);const w=.35*Math.sin(REG.t*7);_rp.set(_rs.x+6.5-2.5*t,0,_rs.z-6.5);_rp.y=H(_rp.x,_rp.z)+2+.05*w;_rb.set(_rs.x-3,H(_rs.x,_rs.z)+1.35+.06*w,_rs.z+14);}});
  // 4 Einschlag: entlang der Naht zwischen beiden Reihen, fast Stillstand, dann reißt die Zeit wieder an
  wahl.push({d:3.4,z:.3,an(){spitze(u,_rs);this.x=_rs.x;this.zz=_rs.z;ereignis('aufprall',_rs.x,_rs.z);ereignis('schildstoss',_rs.x,_rs.z);},f(t){REG.z=t<.55?.28:.28+.72*sanft((t-.55)/.45);_rp.set(this.x+10.5-2*t,0,this.zz-1.6-3.5*t);_rp.y=H(_rp.x,_rp.z)+1.75+1.8*t;_rb.set(this.x-2,H(this.x,this.zz)+1.25,this.zz+1.2);}});
  // 5 Aufsteigen: die ganze Kolonne unter Angriff, von hier übernimmt der Spieler
  wahl.push({d:2.6,z:1,an(){this.x=u.cx;this.zz=wegZ(u.cx);this.v=camera.position.clone();},f(t){const k=sanft(t);az=PI;el=.4;dist=78;ziel.x=this.x;ziel.z=this.zz-4;const y=H(ziel.x,ziel.z);_rp.set(ziel.x,y+dist*Math.sin(el),ziel.z-dist*Math.cos(el)).lerp(this.v,1-k);_rb.set(this.x,H(this.x,this.zz)+1.2*(1-k),ziel.z+2.5*(1-k));}});
  regie(wahl,()=>hinweis(LAU.p>.5?'Der Überfall gelingt! Die Kolonne kommt nicht in Schlachtordnung.':'Überfall! Ein Teil der Kolonne ist noch auf der Straße.'));
}
function regie(L,fertig){
  if(OPT.regie===false||!L.length)return false;if(REG)regieAus();
  REG={kino:false,L,k:-1,t:0,z:1,ende:performance.now()+L.reduce((s,q)=>s+q.d,0)*1600+1500,fertig,fov:camera.fov,m:{az,el,dist,x:ziel.x,z:ziel.z}};kz.on=false;
  const w=$('hinweis').parentNode.parentNode;w.classList.add('regie');let b=$('regie');if(!b){b=document.createElement('div');b.id='regie';b.innerHTML='<i></i><i></i><small>Antippen: weiter</small>';w.appendChild(b);b.addEventListener('pointerdown',e=>regieTipp(b,e));}
  b.classList.remove('an','kino');b.style.pointerEvents='';{const u=b.querySelector('u');if(u)u.style.opacity='0';}void b.offsetWidth;b.classList.add('an');TON.dicht(true);if(OPT.log)OPT.log('Filmszene',L.length+' Einstellungen');regieWeiter();return true;
}
function regieWeiter(){const s=REG.L[++REG.k];if(!s){regieAus();return;}REG.t=0;REG.z=s.z||1;if(s.an)s.an();camera.fov=s.fov||38;camera.updateProjectionMatrix();}
function regieAus(){
  const R=REG;if(!R)return;REG=null;camera.fov=R.fov;camera.updateProjectionMatrix();TON.dicht(false);if(R.weg)R.weg();
  const L=R.L[R.L.length-1];if(L&&L.heim)L.heim();else if(R.k<R.L.length&&LAU){az=PI;el=.4;dist=78;const u=U.find(q=>q.side===0&&!gone(q));if(u){ziel.x=u.cx;ziel.z=wegZ(u.cx)-4;}}
  const b=$('regie');if(b)b.classList.remove('an');b&&b.parentNode.classList.remove('regie');if(R.fertig&&!abbauT)R.fertig();
}
function regieSchritt(dt){
  if(pausiert||performance.now()>REG.ende){regieAus();camSetzen();return;}   // 27.12.: Eine Szene darf die Kamera nie festhalten (Pause, wenige Bilder je Sekunde)
  REG.t+=Math.min(dt,.25);let s=REG.L[REG.k];
  if(REG.t>=s.d||REG.t>.4&&s.bis&&s.bis()){regieWeiter();if(!REG){camSetzen();return;}s=REG.L[REG.k];}
  s.f(Math.min(1,REG.t/s.d));if(!REG){camSetzen();return;}
  const hc=HA(_rp.x,_rp.z)+.7;if(_rp.y<hc)_rp.y=hc;camera.position.copy(_rp);camera.lookAt(_rb);camera.updateMatrixWorld();
  if(s!==REG.L[REG.L.length-1]||s.heim){ziel.set(_rb.x,H(_rb.x,_rb.z),_rb.z);dist=Math.max(12,_rp.distanceTo(_rb));}   // Schatten, Gras und Bäume folgen der Aufnahme
}
