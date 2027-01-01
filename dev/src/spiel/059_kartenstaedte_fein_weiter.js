function frame(t){
  requestAnimationFrame(frame);
  const dt=Math.min(0.05,(t-last)/1000);last=t;
  KLANGORT.t(t);
  if(ESCH&&ESCH.api){try{ESCH.api.schleife(t);}catch(e){if(!ESCH.err++)console.error('Echtzeitschlacht',e);}return;}   // neue Echtzeitschlacht (ESCH) rendert selbst
  if(BATTLE){battleFrame(dt);return;}
  if(needRender>0&&dt<0.2)prWatch(dt);
  {const det=CAM.d<8;if(det!==ARMYDET){ARMYDET=det;HM_C.x=CAM.tx;HM_C.z=CAM.tz;if(S)try{syncTokens();}catch(e){}}else if(det&&HMAP_ON&&S&&Math.hypot(CAM.tx-HM_C.x,CAM.tz-HM_C.z)>0.8){HM_C.x=CAM.tx;HM_C.z=CAM.tz;try{syncTokens();}catch(e){}}}
  try{tradeAnim(t);}catch(e){}
  if(camTween){const k=REDUCED?1:1-Math.exp(-dt*5);CAM.tx+=(camTween.tx-CAM.tx)*k;CAM.tz+=(camTween.tz-CAM.tz)*k;CAM.d+=(camTween.d-CAM.d)*k;clampCam();if(Math.abs(camTween.tx-CAM.tx)+Math.abs(camTween.tz-CAM.tz)<0.01&&Math.abs(camTween.d-CAM.d)<0.03)camTween=null;}
  if(CITYV&&!camTween&&!REDUCED){CAM.yaw=(CAM.yaw||0)+dt*0.07;needRender=Math.max(needRender,1);}
  applyCam();
  const lk=REDUCED?1:1-Math.exp(-dt*2.2);let moving=false;
  const TKS=clamp(0.27+CAM.d*0.07,0.36,1);for(const f2 of FLT.values())if(Math.abs(f2.g.scale.x-TKS*.85)>0.004)f2.g.scale.setScalar(TKS*.85);
  for(const t2 of TOK.values()){if(Math.abs(t2.g.scale.x-TKS)>0.004)t2.g.scale.setScalar(TKS);const d2=t2.g.position.distanceToSquared(t2.target);
    if(t2.dust){const on=d2>1e-6&&!REDUCED&&CAM.d<14;if(t2.dust.visible!==on)t2.dust.visible=on;if(on){const k=1+0.15*Math.sin(t*0.012+t2.seed);t2.dust.scale.set(k,1,k);t2.dust.position.x=-0.12;}}
    if(d2>1e-6){if(d2>4e-4)t2.face=Math.atan2(-(t2.target.z-t2.g.position.z),t2.target.x-t2.g.position.x);
      if(HEER.lebt()&&t2.hs&&d2>4e-4){const D=Math.sqrt(d2);if(!t2.mv||t2.mv.x!==t2.target.x||t2.mv.z!==t2.target.z)t2.mv={x:t2.target.x,z:t2.target.z,v:D/clamp(D*3,1.1,3.6)};t2.g.position.lerp(t2.target,Math.min(1,t2.mv.v*dt/D));}else t2.g.position.lerp(t2.target,lk);{const gy=groundAt(t2.g.position.x,t2.g.position.z);if(t2.g.position.y<gy)t2.g.position.y=gy;}moving=true;t2.walk=1;}else t2.walk=0;
    if(t2.mg){const want=t2.face!=null?t2.face:-0.5;let da=want-t2.mg.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>0.003){t2.mg.rotation.y+=REDUCED?da:da*Math.min(1,dt*6);moving=true;}
      const by=t2.walk&&!REDUCED&&!t2.hs?Math.abs(Math.sin(t*0.00628+t2.seed))*0.012:0;if(by!==t2.mg.position.y){t2.mg.position.y=by;moving=true;}{if(t2.mg.rotation.order!=='YXZ')t2.mg.rotation.order='YXZ';const sw=t2.walk&&!REDUCED&&!t2.hs?Math.sin(t*0.00314+t2.seed)*0.05:0;if(sw!==t2.mg.rotation.x){t2.mg.rotation.x=sw;moving=true;}}
      if(t2.am&&!t2.atk){const w=t2.walk&&!REDUCED?1:0,cw=t2.am.au.uW.value;if(cw!==w){t2.am.au.uW.value=w>cw?Math.min(1,cw+dt*5):Math.max(0,cw-dt*5);moving=true;}}}}
  AU_T.value=t*0.001;SMOKE.m.material.uniforms.uT.value=AU_T.value;if(BOATS)BOATS.m.material.uniforms.uT.value=AU_T.value;if(SAILS)SAILS.m.material.uniforms.uT.value=REDUCED?0:AU_T.value;FLAGWAVE.value=AU_T.value;if(!REDUCED&&CAM.d<12&&t-lastWave>(HEER.lebt()?33:45)){needRender=Math.max(needRender,1);}
  if(!REDUCED&&t-lastWave>(HEER.lebt()?33:AMB.active()?45:70)){lastWave=t;needRender=Math.max(needRender,1);}
  {let wx=null;try{wx=MAPWX.kind();}catch(e){}if(wx&&t-lastWave>33){lastWave=t;needRender=Math.max(needRender,1);}}
  const ck=CAM.tx.toFixed(3)+'|'+CAM.tz.toFixed(3)+'|'+CAM.d.toFixed(3)+'|'+(CAM.yaw||0).toFixed(3)+'|'+innerWidth+'|'+innerHeight;
  if(!(moving||camTween||ck!==lastCk||needRender>0))return;
  lastCk=ck;if(needRender>0)needRender--;lodCities();lodTrees();if(KIT_ON&&KIT[ep()])rebuildKit();
  {const fs=CAM.d>9?1.8:CAM.d>6?1.35:1;for(const t2 of TOK.values()){t2.flag.rotation.y=Math.sin(t*0.003+t2.seed)*0.25;if(t2.flag.scale.x!==fs)t2.flag.scale.set(fs,fs,1);}}
  for(const t2 of FLT.values()){const p=t2.g.position;p.y=clamp(heightAt(p.x,p.z)-0.01,0,0.5)+Math.sin(t*0.0015+t2.seed)*0.012;}
  TU.uSea.value=season();try{seasonLight();TAG.frame(t);}catch(e){}try{BAUKRAN.frame(t);}catch(e){if(!window.__bkErr){window.__bkErr=1;console.warn('Baustellen',e);}}try{fleetAnim(t);}catch(e){}updateShips(t);try{if(typeof KAHN!=='undefined')KAHN.frame(t);}catch(e){if(!window.__knErr){window.__knErr=1;console.warn('Kähne',e);}}try{if(!AMB.g.parent)scene.add(AMB.g);AMB.frame(t);}catch(e){}try{DORF.frame();}catch(e){if(!window.__dfErr){window.__dfErr=1;console.warn('Dörfer',e);}}try{KWET.frame(t);}catch(e){if(!window.__kwErr){window.__kwErr=1;console.warn('Kartenwetter',e);}}try{if(!LIFE.g.parent)scene.add(LIFE.g);LIFE.frame(t);}catch(e){if(!window.__lifeErr){window.__lifeErr=1;console.warn('Kartenleben',e);}}try{MAPWX.frame(t);}catch(e){}
  {const fd=CAM.d;TMAT.uniforms.time.value=t/1000;TMAT.uniforms.fogNear.value=scene.fog.near=fd*1.3;TMAT.uniforms.fogFar.value=scene.fog.far=fd*3.3;}
  try{KF.zeichnen(t);}catch(e){}
  {const c0=performance.now();KNB.zeichne(scene,camera,true);try{FPSMON.tick(performance.now(),performance.now()-c0);}catch(e){}}
  try{placeRealmLabels();}catch(e){}
  try{meerFrame();}catch(e){}
  const showNames=CAM.d<KARTE_FERN;
  PLAB.forEach((el,i)=>{const m=PMARK[i]|0;if(!isAct(i)||!isKnown(i)||(!showNames&&!m)){el.style.visibility='hidden';return;}el.classList.toggle('nur',!showNames&&m===1);const c=CAP[i];placeEl(el,c.x,c.hd+(m===2?0.75:0.6),c.z);});
  for(const T of TOWNL){if(!showNames||CAM.d>11||PCENTER[T.pi].th!==CAM.th){T.el.style.visibility='hidden';continue;}placeEl(T.el,T.x,T.y,T.z);}
  placeChips();
  for(const t2 of FLT.values()){if(!t2.g.visible)continue;const p=t2.g.position;placeEl(t2.chip,p.x,p.y+0.75,p.z);}
  if(pathLabPos)placeEl(pathLab,pathLabPos.x,pathLabPos.y,pathLabPos.z);
  placeBub();placeUndo();try{placeHint();}catch(e){}
  for(const o of OCEAN_STUBS){if(o.on&&PCENTER[o.a].th===CAM.th)placeEl(o.el,o.x,0.45,o.z);else o.el.style.visibility='hidden';}
}

/* ===================== KÖNIGREICHE, TITEL UND RANG ===================== */
// Provinz → Region (Herzogtum) → Königreich. Titel bringen Boni, der Rang des Herrschers mehr Heere und neue Ämter.
const KGDEF=[['italia',['Italien','Italien','Italien','Italien','Italien'],['it_mitte','it_sued','it_nord','inseln']],['hispania',['Hispanien','Hispanien','Spanien','Spanien','Spanien'],['hisp_ost','hisp_sued','hisp_west']],
  ['gallia',['Gallien','Gallien','Frankreich','Frankreich','Frankreich'],['gallien_sued','gallien_mitte','gallien_nord']],['britannia',['Britannien','Britannien','England','England','Britannien'],['britannien','hibernia']],
  ['germania',['Germanien','Germanien','Deutschland','Deutschland','Deutschland'],['germ_west','germ_ost']],['illyricum',['Illyricum','Illyricum','Balkan','Balkan','Balkan'],['illyrien','dakien','pannonien']],
  ['graecia','Griechenland',['hellas','makedonien']],['anatolia',['Kleinasien','Kleinasien','Anatolien','Anatolien','Anatolien'],['kleinasien','anatolien','kaukasus']],['syria','Syrien und Mesopotamien',['levante','mesopotamien']],
  ['persia','Persien',['persien','chorasan','afghanistan']],['aegyptus','Ägypten',['aegypten','nubien','abessinien']],['africa_k',['Africa','Africa','Maghreb','Maghreb','Maghreb'],['africa','maur','sahara']],
  ['scandia','Skandinavien',['skandinavien','baltikum']],['sarmatia',['Sarmatien','Sarmatien','Rus','Russland','Russland'],['rus','weichsel','wolga','steppe']],['arabia','Arabien',['arabien','jemen']],['sudan','Sudan',['sahel_w','sahel_o']],
  ['hindustan_k','Hindustan',['hindustan','indus','bengalen_r']],['dekkan_k','Dekkan',['dekkan_r','sued_r','gujarat_r']],['neuspanien_k','Neuspanien',['neuspanien','mittelamerika','karibik','westen']],
  ['nordamerika','Nordamerika',['nordost','kolonien_s']],['anden','Andenreich',['neugranada','peru','chile_r']],['brasilien_k','Brasilien und La Plata',['brasilien','la_plata']]];
const KINGDOM={},KREG={};
KGDEF.forEach(([id,n,rs])=>{const r=rs.filter(x=>REG[x]);if(!r.length)return;KINGDOM[id]={id,n,r};r.forEach(x=>KREG[x]=id);});
REGION_LIST.forEach(R=>{if(!KREG[R.id]){KINGDOM['k_'+R.id]={id:'k_'+R.id,n:R.name,r:[R.id]};KREG[R.id]='k_'+R.id;}});
const KLIST=Object.values(KINGDOM);
function kName(K){K=typeof K==='string'?KINGDOM[K]:K;if(K.id.startsWith('k_'))return REG[K.r[0]].name;return Array.isArray(K.n)?K.n[ep()]:K.n;}
const RANK_N=[['Fürst','Fürstin'],['Herzog','Herzogin'],['König','Königin'],['Kaiser','Kaiserin']],RANK_REALM=['Fürstentum','Herzogtum','Königreich','Kaiserreich'],RANK_ICO=['◇','◆','♛','♚'];
// Herrschertitel und Reichsformen je Kulturkreis und Epoche (vier Rangstufen). „Kaiser“ in Europa nur für Rom-, Byzanz- und Reichsnachfolger
const EMP_PID=new Set(['westrom','ostrom','byzanz','rhomaeer','hrr','habsburg','oesterreich','frankreich_kaiser','russland']);
const TITLE_FEM={Präsident:'Präsidentin',Konsul:'Konsulin',Fürstprimas:'Fürstprimas',Gonfaloniere:'Gonfaloniera',Doge:'Dogin',Erzherzog:'Erzherzogin',Statthalter:'Statthalterin',Landammann:'Landammännin',Schah:'Schahbanu',Augustus:'Augusta',Patricius:'Patricia',Knjas:'Knjaginja',Marzban:'Marzbanin',Archon:'Archontin',Fürst:'Fürstin',Herzog:'Herzogin',König:'Königin',Kaiser:'Kaiserin',Großkönig:'Großkönigin',Großfürst:'Großfürstin',Zar:'Zarin',Basileus:'Basilissa',Imperator:'Imperatrix',Sultan:'Sultanin',Khan:'Khatun',Khagan:'Khatun',Großkhan:'Khatun',Qore:'Kandake',Pharao:'Pharaonin',Signore:'Signora',Hochkönig:'Hochkönigin',Emir:'Emira',Despot:'Despotin',Woiwode:'Woiwodin',Großherzog:'Großherzogin',Markgraf:'Markgräfin',Kurfürst:'Kurfürstin',Graf:'Gräfin',Negus:'Nigist','Negus Nagast':'Negiste Negestat',Raja:'Rani',Maharaja:'Maharani',Wang:'Yeowang',Daimyō:'Onna-Daimyō',Vua:'Nữ vương','Hoàng đế':'Nữ hoàng đế'};
function titleSet(f){const e=ep(),cu=facCul(f),pid=facPid(f),F=S&&S.fac[f],rel=(()=>{try{return facRel(f);}catch(x){return null;}})(),isl=rel==='islam',emp=EMP_PID.has(pid)||!!(F&&F.emp);
  const T=(n,r)=>({n,r});const EUR=['Fürstentum','Herzogtum','Königreich','Großreich'];
  if(S&&S.scen&&f===S.player){const q={tzitzi:['Irecha','Reich der Purépecha'],amanirenas:['Kandake','Königreich Kusch'],askia:['Askia','Reich Songhai']}[S.scen.id];if(q)return T([q[0],q[0],q[0],q[0]],[q[1],q[1],q[1],q[1]]);}
  if(istRep(f))return pid==='frankrep'?T(['Bürgerrepräsentant','Direktor','Erster Konsul','Erster Konsul'],['Republik','Republik','Große Republik','Große Republik']):T(['Präsident','Präsident','Präsident','Präsident'],['Republik','Republik','Große Republik','Große Republik']);
  if(kaiserE1(f))return T(['Augustus','Augustus','Augustus','Augustus'],['Kaiserreich','Kaiserreich','Kaiserreich','Imperium']);
  {const m=maTitel(f);if(m)return T(m[0],m[1]);}
  // Neue Welt
  if(cu==='indigen'){{const _a=amkTitle(f,pid);if(_a)return T(_a[0],_a[1]);}if(['azteken'].includes(pid))return T(['Tecuhtli','Tlatoani','Tlatoani','Huey Tlatoani'],['Altepetl','Stadtstaat','Königreich','Dreibund']);
    if(pid==='maya')return T(['Batab','Ajaw','Ajaw',"K'uhul Ajaw"],['Batabil','Stadtstaat','Königreich','Großreich']);
    if(['inka','chimu','colla','chanka','quitu'].includes(pid))return T(['Curaca','Apu','Inka','Sapa Inka'],['Ayllu','Herrschaft','Reich','Tawantinsuyu']);
    if(pid==='muisca')return T(['Cacique','Cacique','Zipa','Zipa'],['Cacicazgo','Cacicazgo','Bund','Bund']);
    if(pid==='mapuche')return T(['Lonko','Lonko','Toqui','Toqui'],['Lof','Rewe','Ayllarewe','Bund']);
    if(['haudeno','irokesen_v'].includes(pid))return T(['Häuptling','Sachem','Sachem','Sachem'],['Dorf','Stamm','Bund','Bund']);
    return T(['Häuptling','Häuptling','Oberhäuptling','Oberhäuptling'],['Dorf','Stamm','Stammesbund','Großer Bund']);}
  {const _c=amkColTitle(f,pid);if(_c)return T(_c[0],_c[1]);}
  // Sonderfälle der Geschichten-Völker
  if(pid==='nuernberg_rs')return T(['Ratsherr','Losunger','Losunger','Losunger'],['Reichsstadt','Reichsstadt','Freie Reichsstadt','Freie Reichsstadt']);
  if(pid==='brandenburg'||pid==='preussen')return S&&S.year>=1701?T(['Kurfürst','Kurfürst','König in Preußen','König von Preußen'],['Kurfürstentum','Kurfürstentum','Königreich Preußen','Königreich Preußen']):(S&&S.year>=1356?T(['Kurfürst','Kurfürst','Kurfürst','Kurfürst'],['Kurfürstentum','Kurfürstentum','Kurfürstentum','Kurfürstentum']):T(['Graf','Markgraf','Markgraf','Markgraf'],['Grafschaft','Markgrafschaft','Markgrafschaft','Markgrafschaft']));
  if(pid==='medri_bahri')return T(['Schum','Bahr Negash','Bahr Negash','Bahr Negash'],['Gebiet','Herrschaft','Medri Bahri','Medri Bahri']);
  // Afrika
  if(cu==='habescha'||pid==='aksum'||pid==='aethiopien'||pid==='zagwe')return T(['Schum','Ras','Negus','Negus Nagast'],['Gebiet','Herrschaft','Königreich','Kaiserreich']);
  if(cu==='afrikanisch'){if(pid==='swahili'||pid==='kilwa'||pid==='oman_sultanat'||isl&&e>=2&&!['mali','songhai','kanem'].includes(pid))return T(['Scheich','Emir','Sultan','Sultan'],['Scheichtum','Emirat','Sultanat','Großsultanat']);
    if(pid==='mali')return T(['Farin','König','Mansa','Mansa'],['Provinz','Königreich','Reich','Großreich']);
    if(pid==='songhai')return T(['Farin','König','Askia','Askia'],['Provinz','Königreich','Reich','Großreich']);
    if(pid==='kanem')return T(['Häuptling','König','Mai','Mai'],['Gebiet','Königreich','Reich','Großreich']);
    if(pid==='mutapa'||pid==='zimbabwe')return T(['Häuptling','Mambo','Mwene Mutapa','Mwene Mutapa'],['Gebiet','Herrschaft','Reich','Großreich']);
    if(pid==='buganda')return T(['Häuptling','Saza-Chef','Kabaka','Kabaka'],['Gebiet','Saza','Königreich','Großreich']);
    return T(['Häuptling','Fürst','König','Großkönig'],['Stammesgebiet','Fürstentum','Königreich','Großreich']);}
  // Indien
  if(cu==='indisch'){if(isl&&e>=2)return T(['Nawab','Sultan','Sultan','Padischah'],['Nawabat','Sultanat','Sultanat','Großreich']);
    if(pid==='marathen')return T(['Sardar','Raja','Peshwa','Chhatrapati'],['Jagir','Königreich','Reich','Konföderation']);
    return T(['Raja','Raja','Maharaja','Samrat'],['Fürstentum','Königreich','Großkönigreich','Großreich']);}
  if(pid==='osmanen')return T(['Bey','Beylerbey','Sultan','Padischah'],['Beylik','Beylerbeylik','Sultanat','Osmanisches Reich']);
  if(pid==='seldschuken')return T(['Beg','Emir','Sultan','Sultan'],['Beylik','Emirat','Sultanat','Großsultanat']);
  if(pid==='ungarn')return T(['Gyula','Fürst','König','König'],['Stammesgebiet','Fürstentum','Königreich','Königreich']);
  // Ostasien
  if(cu==='chinesisch'){const dyn=['han_r','sui','tang','song','ming','qing','nwei','jin_s','liao'].includes(pid);
    if(e===0)return T(['Hou','Gong','Wang','Huangdi'],['Lehen','Herzogtum','Königreich','Reich der Mitte']);
    // Eine Dynastie, die den Thron beansprucht, nennt sich immer Huangdi – auch wenn sie nur Teile Chinas hält
    if(dyn)return T(['Huangdi','Huangdi','Huangdi','Huangdi'],['Kaiserreich','Kaiserreich','Kaiserreich','Reich der Mitte']);
    return T(['Hou','Wang','Wang','Huangdi'],['Lehen','Königreich','Königreich','Reich der Mitte']);}
  if(cu==='japanisch'){if(e>=2&&(pid==='heian'||pid==='yamato'))return T(['Tennō','Tennō','Tennō','Tennō'],['Kaiserhof','Kaiserhof','Kaiserhof','Kaiserreich']);
    if(e<=1||pid==='heian'||pid==='yamato')return T(['Uji-Oberhaupt','Ōkimi','Tennō','Tennō'],['Uji-Land','Kuni','Kaiserhof','Kaiserreich']);
    if(S&&(S.shogun===f&&F&&F.shogun||(['shogunat','tokugawa'].includes(pid)&&(!S.shogun||S.shogun===f))))return T(['Shōgun','Shōgun','Shōgun','Shōgun'],['Shogunat','Shogunat','Shogunat','Shogunat']);
    return T(['Kokujin','Daimyō','Daimyō','Shōgun'],['Herrschaft','Han','Daimyat','Shogunat']);}
  if(cu==='koreanisch'&&e===1&&spFrei())return T(['Wang','Wang','Wang','Taewang'],['Königreich','Königreich','Königreich','Großkönigreich']);
  if(cu==='koreanisch')return T(['Hojok','Wang','Wang','Wang'],['Herrschaft','Königreich','Königreich','Großkönigreich']);
  if(cu==='suedostasiatisch'){if(['aulac','daiviet','tayson','nguyen'].includes(pid))return T(['Hầu','Vương','Vua','Hoàng đế'],['Lehen','Fürstentum','Königreich','Kaiserreich']);
    if((isl&&e>=2)||['malakka_s','aceh_s','demak','brunei_s','johor'].includes(pid))return T(['Sultan','Sultan','Sultan','Sultan'],['Sultanat','Sultanat','Sultanat','Großsultanat']);
    if(['pyu','pagan','taungoo','hanthawaddy','konbaung','ayutthaya','siam','lanxang_k','champa_k','linyi'].includes(pid))return T(['Raja','Raja','Maharaja','Chakravartin'],['Fürstentum','Königreich','Großkönigreich','Mandala-Reich']);
    if(['funan','khmer'].includes(pid))return T(['Mratan','Raja','Kamraten Añ','Chakravartin'],['Gebiet','Königreich','Königreich Kambuja','Reich von Angkor']);
    return T(['Datu','Raja','Maharaja','Chakravartin'],['Herrschaft','Königreich','Großkönigreich','Mandala-Reich']);}
  if(pid==='xiongnu')return T(['Häuptling','Fürst','Chanyu','Chanyu'],['Stammesgebiet','Fürstentum','Bund','Großer Bund']);
  if(pid==='rouran')return T(['Beg','Khan','Khagan','Khagan'],['Ulus','Khanat','Khaganat','Khaganat']);
  // Steppe
  if(cu==='steppe'){if(e===0)return T(['Häuptling','Fürst','König','Großkönig'],['Stammesgebiet','Fürstentum','Königreich','Großreich']);
    if(e>=3)return T(['Mirza','Beg','Khan','Khan'],['Ulus','Beglik','Khanat','Großkhanat']);
    return T(['Beg','Khan','Khagan','Großkhan'],['Ulus','Khanat','Khaganat','Großkhanat']);}
  // Orient
  if(pid==='sassaniden'&&e>=1&&spFrei())return T(['Schahanschah','Schahanschah','Schahanschah','Schahanschah'],['Reich der Arier','Reich der Arier','Reich der Arier','Reich der Arier']);
  if(['sassaniden','parther','safawiden','perser'].includes(pid)){if(e<=1)return T(['Marzban','König','Schah','Schahanschah'],['Marzbanat','Königreich','Schahreich','Reich der Arier']);return T(['Khan','Beglerbeg','Schah','Schahanschah'],['Khanat','Beglerbegtum','Schahreich','Großreich']);}
  if(pid==='bulgaren')return T(['Bojar','Knjas','Zar','Zar'],['Bojarengut','Fürstentum','Zarentum','Zarentum']);
  if(e===0&&pid==='seleukiden')return T(['Strategos','Satrap','Basileus','Basileus Megas'],['Strategie','Satrapie','Königreich','Großreich']);
  if(pid==='osmanen')return T(['Bey','Beylerbey','Sultan','Padischah'],['Beylik','Beylerbeylik','Sultanat','Osmanisches Reich']);
  if(cu==='persisch'){if(e<=1)return T(['Marzban','König','Schah','Schahanschah'],['Marzbanat','Königreich','Schahreich','Reich der Arier']);
    if(e===2)return T(['Emir','Atabeg','Sultan','Großsultan'],['Emirat','Atabegat','Sultanat','Großsultanat']);
    return T(['Khan','Beglerbeg','Schah','Schahanschah'],['Khanat','Beglerbegtum','Schahreich','Großreich']);}
  if(cu==='aegyptisch'){if(e===0)return T(['Strategos','Epistrategos','Basileus','Pharao'],['Gau','Statthalterschaft','Königreich','Pharaonenreich']);
    if(e===1)return T(['Strategos','Dux','Basileus','Basileus'],['Gau','Dukat','Königreich','Großreich']);
    if(e===4)return T(['Bey','Pascha','Wali','Sultan'],['Beylik','Paschalik','Statthalterschaft','Sultanat']);
    return T(['Emir','Emir','Sultan','Sultan'],['Emirat','Emirat','Sultanat','Großsultanat']);}
  if(cu==='berber'){if(e<=1)return T(['Stammesfürst','Fürst','Aguellid','Aguellid'],['Stammesgebiet','Fürstentum','Königreich','Großreich']);
    return T(['Scheich','Emir','Sultan','Amir al-Muminin'],['Scheichtum','Emirat','Sultanat','Kalifat']);}
  if(cu==='arabisch'||cu==='semitisch'){if(e<=1&&!isl)return T(['Scheich','Emir','Malik','Großkönig'],['Scheichtum','Emirat','Königreich','Großreich']);
    if(e===2)return T(['Scheich','Emir','Sultan','Kalif'],['Scheichtum','Emirat','Sultanat','Kalifat']);
    return T(['Scheich','Emir','Sultan','Sultan'],['Scheichtum','Emirat','Sultanat','Großsultanat']);}
  if(cu==='kaukasisch')return T(['Nakharar','Fürst','König','König der Könige'],['Fürstentum','Fürstentum','Königreich','Großreich']);
  // Mittelmeer
  if(cu==='latein'){if(e===0)return T(['Konsul','Konsul','Diktator','Imperator'],['Stadtstaat','Republik','Republik','Imperium']);
    if(e===1)return T(['Dux','Herzog','König',emp?'Augustus':'König'],['Dukat','Herzogtum','Königreich',emp?'Imperium':'Großreich']);
    return T(['Signore','Herzog','König',emp?'Kaiser':'König'],['Signoria','Herzogtum','Königreich',emp?'Kaiserreich':'Großreich']);}
  if(cu==='griechisch'){if(e===0)return T(['Archon','Strategos','Basileus','Basileus'],['Polis','Bund','Königreich','Großreich']);
    if(e<=2||emp&&e===3)return T(['Archon','Despot','Basileus',emp?'Basileus ton Rhomaion':'Basileus'],['Polis','Despotat','Königreich',emp?'Kaiserreich':'Großreich']);
    return T(['Fürst','Herzog','König','König'],EUR);}
  if(cu==='punisch'){if(e<=1)return T(['Suffet','Rab Mahanet','König','Großkönig'],['Stadtstaat','Republik','Königreich','Großreich']);
    return T(['Scheich','Emir','Sultan','Sultan'],['Scheichtum','Emirat','Sultanat','Großsultanat']);}
  if(cu==='thrakisch'){if(e===0)return T(['Häuptling','Fürst','Basileus','Großkönig'],['Stammesgebiet','Fürstentum','Königreich','Großreich']);
    if(e===2)return T(['Župan','Knez','Kral','Car'],['Župa','Fürstentum','Königreich','Zarentum']);
    if(e===3)return T(['Bojar','Woiwode','Hospodar','Fürst'],['Bojarengut','Woiwodschaft','Fürstentum','Fürstentum']);
    return T(['Fürst','Herzog','König','König'],EUR);}
  // Norden
  if(cu==='slawisch'){if(pid==='polen')return T(['Fürst','Herzog','König','König'],EUR);
    if(e<=1)return T(['Häuptling','Knjas','Großfürst','Großfürst'],['Stammesgebiet','Fürstentum','Großfürstentum','Großfürstentum']);
    if(e===2)return T(['Knjas','Fürst','Großfürst','Großfürst'],['Fürstentum','Fürstentum','Großfürstentum','Großfürstentum']);
    if(e===3)return T(['Bojar','Fürst','Großfürst','Zar'],['Bojarengut','Fürstentum','Großfürstentum','Zarentum']);
    return T(['Fürst','Großfürst','Zar','Imperator'],['Fürstentum','Großfürstentum','Zarentum','Kaiserreich']);}
  if(cu==='keltisch'&&e===0)return T(['Häuptling','Vergobret','Rix','Hochkönig'],['Stammesgebiet','Civitas','Königreich','Hochkönigreich']);
  if(cu==='germanisch'&&e===0)return T(['Häuptling','Reiks','Kuning','Großkönig'],['Gau','Stammesherrschaft','Königreich','Großreich']);
  if(cu==='nordisch'&&e<=1)return T(['Hersir','Jarl','Konung','Oberkönig'],['Herrschaft','Jarltum','Königreich','Großreich']);
  if(cu==='britisch'&&e===0)return T(['Häuptling','Rix','König','Hochkönig'],['Stammesgebiet','Herrschaft','Königreich','Hochkönigreich']);
  if(cu==='britisch'&&e===1)return T(['Ealdorman','Unterkönig','Cyning','Bretwalda'],['Gau','Unterkönigreich','Königreich','Oberherrschaft']);
  if(cu==='iberisch'&&e===0)return T(['Häuptling','Fürst','König','Großkönig'],['Stammesgebiet','Fürstentum','Königreich','Großreich']);
  // Europa allgemein ab der Völkerwanderung
  return T(['Fürst','Herzog','König',emp?'Kaiser':'König'],['Fürstentum','Herzogtum','Königreich',emp?'Kaiserreich':'Großreich']);}
function realmName(f,r){try{const k=r==null?facRank(f):r,N=maTitel(f)?null:namTitel(f);return N&&k<N.r&&N.w?N.w:titleSet(f).r[k];}catch(e){return RANK_REALM[r==null?0:r];}}

const RANK_FX=[{acap:0,txt:'Grundrang'},{acap:1,txt:'+1 Heer gleichzeitig im Feld'},{acap:2,txt:'+2 Heere gleichzeitig im Feld, neues Amt: Diplomat'},{acap:4,txt:'+4 Heere gleichzeitig im Feld, neues Amt: Heermeister, Steuern +5 %'}];
function regActive(R){return R.provs.filter(isAct);}
function kRegs(K){return K.r.filter(r=>regActive(REG[r]).length);}
function kNeed(K){return Math.max(1,Math.ceil(kRegs(K).length*0.51));}
function titlesOf(f){const T=S&&S.titles;if(!T)return{r:[],k:[]};return{r:Object.keys(T.r).filter(k=>T.r[k]===f),k:Object.keys(T.k).filter(k=>T.k[k]===f)};}
function calcRank(f){const t=titlesOf(f);return t.k.length>=2||(t.k.length>=1&&t.r.length>=6)?3:t.k.length>=1?2:t.r.length>=1?1:0;}
function facRank(f){if(!S||!S.titles)return 0;if(!S.rk)S.rk={};if(S.rk[f]==null)S.rk[f]=calcRank(f);return S.rk[f];}
function rankName(f,r){const D=S.fac[f]&&S.fac[f].dyn,fem=!!(D&&D.ruler&&D.ruler.sex==='f'),k=r==null?facRank(f):r;try{const N=maTitel(f)?null:namTitel(f),t=N&&k<N.r?N.t:titleSet(f).n[k];return fem?(TITLE_FEM[t]||t):t;}catch(e){return RANK_N[k][fem?1:0];}}
function mainTitle(f){if(kaiserMa(f))return`${rankName(f)} ${KAISER_MA[facPid(f)]}`;if(ep()===2&&spFrei()&&facPid(f)==='kirchenstaat')return`${rankName(f)} der Römer`;{const N=namTitel(f);if(N&&facRank(f)<(maTitel(f)?1:N.r))return`${rankName(f)} ${N.g}`;}if(kaiserE1(f))return`${rankName(f)} ${facPid(f)==='rom'?'des Römischen Reichs':facPid(f)==='westrom'?'im Westen':'im Osten'}`;const t=titlesOf(f),r=facRank(f);
  if(r>=2){const ks=t.k.map(x=>KINGDOM[x]).sort((a,b)=>b.r.length-a.r.length);return r===3?`${rankName(f)} von ${ks.map(kName).slice(0,2).join(' und ')}`:`${rankName(f)} ${dessen(kName(ks[0]))}`;}
  if(r===1){const R=t.r.map(x=>REG[x]).sort((a,b)=>b.provs.length-a.provs.length)[0];return`${rankName(f)} ${dessen(R.name)}`;}
  return`${rankName(f)} ${dessen(FACTIONS[f].name)}`;}
function armyCount(f){return S.armies.filter(a=>a.f===f&&a.units.length).length;}
function armyCap(f){return 4+RANK_FX[facRank(f)].acap+Math.floor(provsOf(f).length/6)+minSum(f,'acap');}
function canNewArmy(f){return isHumanP(f)||armyCount(f)<armyCap(f);}
// Weiche Heeresgrenze: mehr Heere erlaubt, aber jeder über der Grenze kostet Sold und Ordnung
function armyOver(f){return Math.max(0,armyCount(f)-armyCap(f));}
function updateTitles(quiet){if(!S)return;if(!S.titles)S.titles={r:{},k:{}};const T=S.titles,me=S.player,r0=S.rk&&S.rk[me]!=null?S.rk[me]:null,ev=[];
  for(const R of REGION_LIST){const act=regActive(R);if(!act.length){delete T.r[R.id];continue;}
    const cnt={};for(const i of act){const o=S.prov[i].owner;if(o&&o!=='frei')cnt[o]=(cnt[o]||0)+1;}
    const sh=f=>(cnt[f]||0)/act.length;let h=T.r[R.id];
    if(h&&(!alive(h)||sh(h)<0.34)){ev.push(['lr',h,R]);delete T.r[R.id];h=null;}
    let best=null,bs=0;for(const f in cnt)if(sh(f)>bs){bs=sh(f);best=f;}
    if(best&&best!==h&&bs>=0.6&&(!h||(sh(h)<0.5&&bs>=0.75))){if(h)ev.push(['lr',h,R]);T.r[R.id]=best;ev.push(['gr',best,R]);}}
  for(const K of KLIST){const rs=kRegs(K);if(!rs.length){delete T.k[K.id];continue;}const need=kNeed(K),c={};for(const r of rs){const h=T.r[r];if(h)c[h]=(c[h]||0)+1;}
    let h=T.k[K.id];if(h&&(!alive(h)||(c[h]||0)<Math.max(1,need-1))){ev.push(['lk',h,K]);delete T.k[K.id];h=null;}
    if(!h){let best=null,bs=0;for(const f in c)if(c[f]>bs){bs=c[f];best=f;}if(best&&bs>=need){T.k[K.id]=best;ev.push(['gk',best,K]);}}}
  S.rk={};
  if(!quiet)for(const[t,f,X]of ev){const mine=f===me,nem=f===nemF();if(!mine&&!(nem||knows(f)))continue;
    const nm=FACTIONS[f].name;let txt;
    if(mine)txt=t==='gr'?`Du bist jetzt ${kaiserMa(me)||kaiserE1(me)?'Herr':rankName(me,1)} von ${X.name}: Steuern +8 % und Ordnung +0,5 in der Provinz.`:t==='lr'?`Du verlierst den Titel ${kaiserMa(me)||kaiserE1(me)?'Herr':rankName(me,1)} von ${X.name}.`:t==='gk'?`Du trägst jetzt die Krone von ${kName(X)}: Ordnung +1 im ganzen Königreich.`:`Du verlierst die Krone von ${kName(X)}.`;
    else txt=t==='gr'?`${nm} beansprucht ${X.name}.`:t==='lr'?`${nm} verliert den Anspruch auf ${X.name}.`:t==='gk'?`${nm} erhebt sich zum Königreich ${kName(X)}.`:`${nm} verliert die Krone von ${kName(X)}.`;
    addLog(txt,mine||nem,mine?(t[0]==='g'?'good':'bad'):nem&&t[0]==='g'?'bad':'info');if(mine)toast(txt);}
  const r1=facRank(me);if(!quiet&&r0!=null&&r1!==r0)S.rankNews={from:r0,to:r1};}
function titleTaxMul(f,pi){if(!S||!S.titles)return 1;const d=PROV_DEF[pi];let m=1;if(S.titles.r[d.reg]===f)m*=1.08;if(facRank(f)>=3)m*=1.05;return m;}
function titleOrderParts(f,pi){const o=[];if(!S||!S.titles)return o;const d=PROV_DEF[pi];if(S.titles.r[d.reg]===f)o.push(['Herzogstitel',0.5]);if(S.titles.k[KREG[d.reg]]===f)o.push(['Königstitel',1]);return o;}
function titlesHtml(){const f=S.player,r=facRank(f),t=titlesOf(f),cap=armyCap(f),cnt=armyCount(f);
  let h=`<h3>Rang und Titel</h3><div class="rankcard"><span class="rkcrown">${RANK_ICO[r]}</span><div><b>${esc(mainTitle(f))}</b><small>${realmName(f,r)} · Heere im Feld ${cnt}, Grenze ${cap}${cnt>cap?' (darüber: mehr Sold, weniger Ordnung)':''} · ${RANK_FX[r].txt}</small></div></div>`;
  if(t.k.length||t.r.length)h+=`<p class="note">Kronen: ${t.k.map(k=>esc(kName(k))).join(', ')||'keine'} · Herzogtümer: ${t.r.map(x=>esc(REG[x].name)).join(', ')||'keine'}</p>`;
  // Fortschritt zu den nächsten Titeln
  const rows=[];
  for(const K of KLIST){const rs=kRegs(K);if(!rs.length)continue;const mineR=rs.filter(x=>S.titles.r[x]===f).length,holder=S.titles.k[K.id];
    const prov=rs.reduce((s,x)=>s+regActive(REG[x]).filter(i=>S.prov[i].owner===f).length,0);if(!prov&&holder!==f)continue;
    rows.push({sc:(holder===f?10:0)+mineR*2+prov/10,html:`<div class="${holder===f?'full':''}"><span>${holder===f?'♛ ':''}${esc(kName(K))}${holder&&holder!==f?` <small class="muted">· Krone: ${esc(FACTIONS[holder].name)}</small>`:''}</span><span class="pbar"><i style="width:${Math.round(Math.min(1,mineR/kNeed(K))*100)}%"></i></span><b class="num">${mineR}/${kNeed(K)}</b></div>`});}
  rows.sort((a,b)=>b.sc-a.sc);
  if(rows.length)h+=`<div class="reglist">${rows.slice(0,6).map(x=>x.html).join('')}</div><details class="mehr"><summary>So steigst du auf</summary><p class="note">Zahl = gehaltene Herzogtümer von den nötigen für die Krone. Ein Herzogtum erhältst du ab 60 % der Orte einer Provinz.</p>`;
  h+=`${rows.length?'':'<details class="mehr"><summary>So steigst du auf</summary>'}<p class="note"><b>Aufstieg:</b> ${rankName(f,1)}: eine Provinz zu 60 % halten → +1 Heer. ${rankName(f,2)}: Mehrheit der Herzogtümer eines Königreichs → +2 Heere, Amt Diplomat. ${rankName(f,3)}: zwei Kronen (oder eine Krone und sechs Herzogtümer) → +4 Heere, Amt Heermeister, Steuern +5 %. Dazu kommt je sechs Orte ein weiteres Heer.</p></details>`;
  return h;}
function showRankNews(cb){const N=S.rankNews;if(!N||nachWechsel(1)){cb&&cb();return;}S.rankNews=null;const f=S.player,up=N.to>N.from;
  showModal(`<div class="rankup ${up?'up':'down'}"><span class="rkcrown big">${RANK_ICO[N.to]}</span><h2>${up?'Aufstieg':'Abstieg'}: ${esc(mainTitle(f))}</h2>
    <p>${up?`Dein Reich gilt nun als ${realmName(f,N.to)}.`:`Dein Reich gilt nur noch als ${realmName(f,N.to)}.`}</p><p class="note">${RANK_FX[N.to].txt}. Heere im Feld: ${armyCount(f)} von ${armyCap(f)}.</p></div>`,
    [{label:'Weiter',cls:'primary',fn:()=>cb&&cb()}]);AUDIO.sfx(up?'win':'lose');}

