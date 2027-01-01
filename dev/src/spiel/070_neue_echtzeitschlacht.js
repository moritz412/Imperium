/* ===================== Neue Echtzeitschlacht (ESCH) =====================
   Einzelsoldaten-Schlacht aus schlachtKern (Abschnitt ESCH-KERN, gleiche Quelle wie dev/proto/schlacht_spiel.html), nutzt den Renderer der Kampagne.
   Nur Antike, ohne Mauern mit Garnison, nicht im Mehrspieler und nur mit Schalter (Einstellungen > Grafik oder ?eschlacht=1); sonst die alte Schlacht (startBattle).
   Kampagnen-Einheit -> Beschreibung für schlachtEinheit; am Ende Männer = Männer × (Überlebende + Geflohene) / Start-Figuren. */
let ESCH=null;
const ESCFG={an:true};   // seit v251 Standard; abschaltbar unter Einstellungen > Grafik
try{Object.assign(ESCFG,JSON.parse(localStorage.getItem('imperium.esch')||'{}'));}catch(e){}
const BDIFF_N=['Leicht','Normal','Schwer','Sehr schwer'];
let startBDiff=1;try{const d=localStorage.getItem('imperium.bdiff');if(d!=null)startBDiff=Math.max(0,Math.min(3,+d||0));}catch(e){}
const STEMPO_N=['Ruhig','Zügig'];let stempo=0;try{stempo=localStorage.getItem('imperium.stempo')==='1'?1:0;}catch(e){}   // Schlachttempo gilt für das Gerät, nicht für den Spielstand
const stempoSetzen=v=>{stempo=v===1?1:0;try{localStorage.setItem('imperium.stempo',stempo);}catch(e){}};
const bdiffNow=()=>S&&S.bdiff!=null?Math.max(0,Math.min(3,S.bdiff|0)):1;   // alte Spielstände ohne bdiff: Normal
function eschGewollt(){try{if(/[?&]eschlacht=1(&|$)/.test(location.search))return true;}catch(e){}return!!ESCFG.an;}
/* Höhenburg in der Kampagne (28.12.): Wer im Hochmittelalter Europas eine zur Burg ausgebaute Siedlung stürmt, kämpft um Höfe und Bergfried statt um eine Stadt.
   Nur wenn die Besatzung hineinpasst (höchstens sieben Einheiten, höchstens zwei zu Pferd, keine Geschütze), sonst bleibt es bei der Stadtmauer. Schalter BURG_KAMPAGNE. */
const BURG_KAMPAGNE=true;
function burgGeht(ti,gel,E,att){if(!BURG_KAMPAGNE||ep()!==2||!gel||!gel.mauer||!gel.mauer.sturm||gel.mauer.stil||gel.mauer.art!=='stein'||pKind(ti)!=='burg'||isCapP(ti))return false;const d=E.filter(e=>e.s===(att?1:0)&&!e.verst);
  return d.length>0&&d.length<=7&&d.filter(e=>e.rolle==='cav'&&e.tag!=='gen').length<=2&&!d.some(e=>e.rolle==='art'||e.rolle==='ele');}
/* Bauweise der Burg nach Verteidiger und Lage: Italien und Iberien Alcázar, die Britischen Inseln Ringburg, Frankreich im Norden und Westen (Loire, Normandie, Bretagne) Donjon, sonst Höhenburg mit Kegeldächern, übrige Länder deutsche Höhenburg */
/* Bauweise der Stadt und Burg für Frankreich und England (31.12.): nach dem Volk des Verteidigers, freie Orte nach der Lage. Ab dem Mittelalter. */
function volkBauVon(f,ti){if(ep()<2)return;const p=String(f==='frei'?'':facPid(f));
  if(/^(frankreich|burgund|normann)/.test(p))return'fr';if(/^(england|grossbritannien|wessex|angelsachsen)/.test(p))return'en';
  const sued=ep()>=2;if(sued&&/^(granada|cordoba|almohaden|almoraviden)/.test(p))return'al';if(sued&&/^(kastilien|aragon|portugal|leon|navarra|spanien)/.test(p))return'es';if(sued&&/^(venedig|toskana|florenz|genua|pisa|mailand|neapel|kirchenstaat|sizilien|italien|sardinien)/.test(p))return'it';
  const la=PROV_DEF[ti]?PROV_DEF[ti].lat:0,lo=PROV_DEF[ti]?PROV_DEF[ti].lon:0;
  if(/^(polen|polanen|ungarn|boehmen|litauen)/.test(p))return'po';if(/^(kiewer_rus|moskau|russland|nowgorod|novgorod)/.test(p))return'ru';if(/^(wikinger|skandinavier|daenemark|schweden|norwegen)/.test(p))return'sk';
  if(/^(hrr|sachsen|brandenburg|preussen|niederlande|rheinbund|habsburg|oesterreich|bayern|alemannen|thueringer)/.test(p)){if(la>=52&&lo>3&&lo<20)return'nb';return;}
  if(f==='frei'&&la>=55&&lo>4&&lo<25)return'sk';if(f==='frei'&&la>=47&&lo>=27&&lo<62)return'ru';if(f==='frei'&&la>45.5&&la<54.5&&lo>=15&&lo<27)return'po';if(f==='frei'&&la>=52&&la<55&&lo>6.5&&lo<15)return'nb';
  if(f==='frei'){const d=PROV_DEF[ti];if(d.lat>50&&d.lat<56&&d.lon>-6&&d.lon<2)return'en';if(d.lat>43&&d.lat<=50&&d.lon>-5&&d.lon<6.5)return'fr';if(sued&&d.lat>36&&d.lat<43.9&&d.lon>-10&&d.lon<3.4)return'es';if(sued&&d.lat>36.5&&d.lat<46.8&&d.lon>7&&d.lon<18.6&&!(d.lat<44&&d.lon>15.8&&d.lat>42))return'it';}}
function burgArt(ti){const f=S.prov[ti].owner,p=String(f==='frei'?'':facPid(f)),d=PROV_DEF[ti];
  if(/^(kastilien|aragon|portugal|granada|venedig|toskana|genua|neapel|kirchenstaat)/.test(p))return'castello';
  if(/^(england|schottland|angelsachsen)/.test(p))return'ring';
  if(/^(frankreich|frankenreich|burgund|normann|nordleute|normandie|bretagne)/.test(p)||f==='frei'&&d.lon>-5&&d.lon<6.5&&d.lat>43.2&&d.lat<=50.3)return d.lon<=2.2&&d.lat>=46||/^(norm|nordl|bret)/.test(p)?'donjon':'hoehe';
  if(f==='frei'&&d.lon>-10&&d.lon<19&&d.lat<44.5&&d.lat>36)return'castello';
  if(f==='frei'&&d.lon>-11&&d.lon<2&&d.lat>50)return'ring';
  return'hoehe';}
function burgAus(ti,gel,E,att){const s=S.sieges&&S.sieges[ti],w=S.prov[ti].b.walls||0,f=S.prov[ti].owner,n=E.filter(e=>e.s===(att?1:0)&&!e.verst).length;
  return{art:burgArt(ti),stufe:w>=2||n>5?2:1,seite:gel.mauer.seite,saat:1+ti%40,schaden:gel.mauer.schaden,vorrat:Math.max(0,3+w-(s?s.t||0:0)),entsatz:S.armies.some(a=>a.f===f&&a.p!==ti&&a.units.length&&[...ADJ[ti]].includes(a.p)),pluendert:false};}
function eschGeeignet(a,ti){
  try{if(ESCH||!eschGewollt()||!S||S.mp||typeof schlachtKern!=='function')return false;
    // Mauern (22.12.): sturmreif = Sturm in der neuen Schlacht (gel.mauer.sturm), vorher treffen sich die Heere vor den Toren
    return!!window.WebGLRenderingContext;}catch(e){return false;}
}
const eschMult=(f,ga,role)=>{try{return{atk:(hasTech(f,'drill')?1.1:1)*(1+techBonus(f,'atk'))*(1+genFx(ga,'atk')+(role==='cav'?genFx(ga,'cav'):0)),def:(hasTech(f,'iron')?1.1:1)*(1+techBonus(f,'def'))*(1+genFx(ga,'def')),mor:genFx(ga,'mor')};}catch(e){return{atk:1,def:1,mor:0};}};
function wetterVon(ti){   // Wetter einer Provinz in dieser Runde: fest je Runde, benachbarte Provinzen ähnlich (Fronten); Verteilung nach Klima und Jahreszeit wie in der Schlacht
  const pd=PROV_DEF[ti],c=PCENTER[ti]||CAP[ti],T=S.turn||0,ar=aridAt(pd.lon,pd.lat),se=season(),dry=isAfr(pd.lon,pd.lat)||pd.lat<38.6||ar>0.55;
  const fr=k=>{const v=vnoise(c.x*0.21+T*5.37+k*31.7,c.z*0.21+T*2.91+k*17.3)*0.72+vnoise(c.x*0.6+T*9.1+k*7.7,c.z*0.6+k*3.1)*0.28;return clamp((v-0.2)/0.6,0,0.999);};
  const r=fr(1),nth=pd.lat>50;let w=dry?(r<0.6?'klar':r<0.9?'hitze':r<0.95?'nebel':'regen'):nth?(r<0.4?'klar':r<0.65?'regen':r<0.8?'nebel':'schnee'):(r<0.55?'klar':r<0.8?'regen':r<0.93?'nebel':pd.lat>44?'schnee':'regen');
  const n46=pd.lat>46;if(se===3&&w!=='schnee'&&fr(2)<(n46?0.55:pd.lat>41?0.2:0))w='schnee';if(se===1&&dry&&w==='klar'&&fr(3)<0.35)w='hitze';if(se!==3&&w==='schnee')w=se===1?'klar':'regen';
  return w;
}
const eschVolk=(f,ti)=>{const F=S&&S.fac&&S.fac[f]||{};let g='';try{const c0=capitalOf(f),c=c0!=null&&c0>=0?c0:ti;if(facCul(f)==='indigen'&&c!=null&&!/azt|maya|taras|tlax/.test(facPid(f)||''))g={meso:'',anden:' inka',nordam:' irokesen'}[eschStil(c)]||'';}catch(e){}return{stamm:String(facPid(f)||F.people||f||'')+g,gewehr:!!F.gun};};   // für die Figuren der Völker Amerikas
function eschBild(f,u){if(u.r==='art'&&(!u.v||u.v==='chinkat')&&(u.ep===1||u.ep===2))try{const n=u.v?VARIANTS[u.v].n:unitName(f,'art',u.ep),b=PIC.unit(f,'art',u.ep,n,false,true);if(b)return b;}catch(e){}   // Katapulte und Bliden: Bild der Kampagne statt der Ballista   // außerhalb Europas das Bild aus der Kampagne (dort hat jedes Volk seine eigenen), sonst die Schlachtkarten
  try{return(u.v?!SP_IMGS.includes(u.v)||u.v==='machimoi':PIC.figur(f,u.r))||(!u.v||!SP_IMGS.includes(u.v))&&['cn','jp','sea','ind','afr','hab','ame','stp'].includes(CUL_ART(f))?PIC.unit(f,u.r,u.ep==null?0:u.ep,unitName(f,u.r,u.ep==null?0:u.ep),false,true)||undefined:undefined;}catch(e){return undefined;}
}
const CUL_ART=f=>({habescha:'hab',chinesisch:'cn',koreanisch:'cn',japanisch:'jp',suedostasiatisch:'sea',khmer:'sea',suedost:'sea',indisch:'ind',indigen:'ame',afrikanisch:'afr',steppe:'stp'})[facCul(f)];
function eschMusik(){   // Schlachtmusik nach Volk und Epoche; in der Antike bleiben die eigenen Stücke für Rom, Karthago, Kelten und Griechen
  try{const e=ep(),c=capitalOf(S.player),id=musTrackId(c!=null&&c>=0?c:undefined);if(e<=1&&/^(rom_ant|gri_ant|kelt)$/.test(id))return undefined;
    return{marsch:id,kampf:e<=1?undefined:e===2?'schlacht_ma':'schlacht_nz',laden:AUDIO.stueck};}catch(e){return undefined;}
}
function eschStil(ti){   // Baustil der Stadt außerhalb Europas und des Orients (22.12.)
  try{const c=cityStyle(ti,ep()),d=PROV_DEF[ti];return{cn:'ostasien_cn',jp:'ostasien_jp',sea:'suedost',ind:'indien',afr:'afrika',hab:'habescha'}[c]||(c==='ame'?(d.lat>24?'nordam':d.lat>8?'meso':'anden'):undefined);}catch(e){return undefined;}
}
function eschName(f,u){try{return String(u.reg?u.reg.n:uStat(f,u).name||'').replace(/ \(Veteranen\)$/,'')||undefined;}catch(e){return undefined;}}   // v366: Truppen heißen in der Schlacht wie in der Kampagne
function eschDesc(sp,seite){   // Kampagnen-Einheit oder Garnison -> Beschreibung für schlachtEinheit (x, z kommen aus eschAufstellen)
  const f=sp.f,cu=facCul(f)||'latein';
  if(sp.mil&&(f==='frei'||!facCul(f))&&sp.ti!=null){const k=cultOfProv(sp.ti),st=eschStil(sp.ti);   // freie Stadt: Männer der Gegend statt Römer
    if(k)return{s:seite,volk:f,stamm:{meso:'azteken',anden:'inka',nordam:'irokesen'}[st]||'',kultur:k,rolle:'spear',epoche:ep(),mann:sp.men,name:'Garnison',mil:1,minFig:8,mult:{atk:0.85,def:0.85+.07*(sp.mw||0),mor:4*(sp.mw||0)}};}
  if(sp.mil)return{s:seite,volk:f,...eschVolk(f,sp.ti),bildUrl:eschBild(f,{r:'spear',ep:ep()}),kultur:cu,rolle:'spear',epoche:ep(),mann:sp.men,name:'Garnison',mil:1,minFig:8,mult:{atk:0.85,def:0.85+.07*(sp.mw||0),mor:4*(sp.mw||0)}};
  const u=sp.ref;
  return{s:seite,volk:f,...eschVolk(f),bildUrl:eschBild(f,u),kultur:cu,rolle:u.r,variante:u.v||undefined,epoche:ep(),ausruestungEpoche:u.ep==null?0:u.ep,mann:u.men,waffen:u.wpn||0,ruestung:u.arm||0,tier:u.tier?1:0,rang:rankOf(u),minFig:8,mult:eschMult(f,sp.ga,u.r),name:eschName(f,u)};
}
function eschAufstellen(L,seite){   // Fußtruppen in Reihen (bis 6 nebeneinander), Fernkämpfer davor, Reiter auf den Flügeln, Leibwache hinter der Mitte
  const dz=seite===0?-1:1,z0=dz*60,W=26,per=6;
  const inf=L.filter(d=>d.tag!=='gen'&&(d.rolle==='spear'||d.rolle==='sword')),mis=L.filter(d=>d.rolle==='missile'),cav=L.filter(d=>d.tag!=='gen'&&d.rolle==='cav'),gen=L.filter(d=>d.tag==='gen'),art=L.filter(d=>d.rolle==='art'),oth=L.filter(d=>!inf.includes(d)&&!mis.includes(d)&&!cav.includes(d)&&!gen.includes(d)&&!art.includes(d));
  const cl=x=>Math.max(-188,Math.min(188,x));
  const row=(arr,z,w)=>arr.forEach((d,k)=>{d.x=cl((k-(arr.length-1)/2)*w);d.z=z;});
  const rows=Math.max(1,Math.ceil((inf.length+oth.length)/per));
  const base=inf.concat(oth);
  for(let r=0;r*per<base.length;r++)row(base.slice(r*per,r*per+per),z0+dz*r*20,W);
  row(mis,z0-dz*22,22);
  const infW=Math.max(1,Math.min(per,base.length))*W;
  cav.forEach((d,k)=>{const sg=k%2?1:-1,col=Math.floor(k/2);d.x=cl(sg*(infW/2+28+col*24));d.z=z0+dz*8;});
  gen.forEach((d,k)=>{d.x=cl((k-(gen.length-1)/2)*24);d.z=z0+dz*(rows*20+8);});
  art.forEach((d,k)=>{const sg=k%2?1:-1;d.x=cl(sg*(40+Math.floor(k/2)*34));d.z=z0+dz*(rows*20+14);});   // Geschütze (31.10., R6): hinter der Linie, seitlich der Leibwache
  art.forEach((d,k)=>{const x0=d.x,fr=x=>base.every(b=>Math.abs(b.x-x)>=12)&&art.every((o,j)=>j>=k||Math.abs(o.x-x)>=26);for(let w=0;w<=90;w+=2){const x=fr(x0+w)?x0+w:fr(x0-w)?x0-w:null;if(x!=null){d.x=cl(x);break;}}});   // 28.12.: in einer Lücke der Reihen, damit die eigenen Leute nicht im Schuss stehen
}
// Aufstellung im Hinterhalt: eigene Leute im Waldsaum, der Feind als Marschkolonne auf der Straße (Reiter vorn, Schützen und Geschütze hinten)
function hinterStellen(L){const m=L.filter(d=>d.s===0&&!d.verst),f=L.filter(d=>d.s===1&&!d.verst),nah=m.filter(d=>d.tag!=='gen'&&(d.rolle==='sword'||d.rolle==='spear')),cav=m.filter(d=>d.tag!=='gen'&&d.rolle==='cav'),hint=m.filter(d=>!nah.includes(d)&&!cav.includes(d));
  nah.sort((a,b)=>(a.rolle==='spear')-(b.rolle==='spear'));const setz=(R,z,w)=>R.forEach((d,k)=>{const j=(k%2?1:-1)*Math.ceil(k/2);d.x=8+j*w;d.z=z;});setz(nah.slice(0,7),-50,24);setz(nah.slice(7),-64,24);setz(hint,-60,22);cav.forEach((d,k)=>{d.x=(k%2?-1:1)*(96+Math.floor(k/2)*22);d.z=-48;});
  const r={cav:0,sword:1,spear:2,missile:3,art:4},rg=d=>d.tag==='gen'?1.5:r[d.rolle]??2;f.sort((a,b)=>rg(a)-rg(b));const w=Math.min(15,170/Math.max(1,f.length));f.forEach((d,k)=>{d.x=16+k*w;d.z=0;d.f0=-Math.PI/2;});}
function hinterStellenUns(L){   // v371: eigene Kolonne auf der Straße, der Feind zu zwei Dritteln auf dem einen, zu einem Drittel auf dem anderen Hang
  const f=L.filter(d=>d.s===0&&!d.verst),m=L.filter(d=>d.s===1&&!d.verst),r={cav:0,sword:1,spear:2,missile:3,art:4},rg=d=>d.tag==='gen'?1.5:r[d.rolle]??2;f.sort((a,b)=>rg(a)-rg(b));const w=Math.min(17,170/Math.max(1,f.length));f.forEach((d,k)=>{d.x=((f.length-1)/2-k)*w;d.z=0;d.f0=Math.PI/2;});
  const nah=m.filter(d=>d.rolle==='sword'||d.rolle==='spear'),rest=m.filter(d=>!nah.includes(d)),A=[],B=[];nah.forEach((d,k)=>(k%3===2?B:A).push(d));rest.forEach((d,k)=>(d.tag==='gen'||k%3!==1?A:B).push(d));
  const setz=(R,sg)=>{const v=R.filter(d=>nah.includes(d)),h=R.filter(d=>!nah.includes(d));v.forEach((d,k)=>{d.x=(k%2?1:-1)*Math.ceil(k/2)*25;d.z=sg*52;});h.forEach((d,k)=>{d.x=(k%2?-1:1)*(d.rolle==='cav'?86+Math.floor(k/2)*20:12+Math.floor(k/2)*24);d.z=sg*(d.rolle==='cav'?50:66);});R.forEach(d=>{d.f0=sg>0?Math.PI:0;});};setz(A,1);setz(B,-1);}
function ladeBild(ti,HI){const e=ep(),m=eraOf(e);try{if(!CINE_EU.includes(facCul(S.player)))return'img/load_1.webp';}catch(x){}
  if(!HI&&hatMauer(ti)){const u=heroImg('siege',ti);if(u)return u;}
  return e===0?'img/start_1.webp':e===4?'img/start_5.webp':heroImg(e===1?'hist_katalaun':e===2?'ev_heerfolge':'siege',ti)||`img/ep_${e}.webp`;}
function ladeSchirm(ti,HI,root){   // übernimmt den Titel der Kamerafahrt; bleibt stehen, bis das Schlachtfeld gezeichnet ist
  let el=document.getElementById('flug');if(!el){el=document.createElement('div');el.id='flug';el.innerHTML=`<div><small>${fmtYear(S.year)}</small><h2>${esc(PROV_DEF[ti].city||PROV_DEF[ti].name)}</h2><p>${HI?'Hinterhalt an der Straße':''}</p></div>`;document.body.appendChild(el);}
  el.classList.add('laedt');if(!el.querySelector('.fbild'))flugBild(el,ladeBild(ti,HI));{const b=el.querySelector('.fbild');b.style.transition='none';b.classList.add('an');}el.querySelector('div').insertAdjacentHTML('beforeend','<span class="fbalk"><i></i></span>');
  const i=el.querySelector('.fbalk i');let wegT=false;const T=setInterval(()=>{const b=root.querySelector('#balki');if(b)i.style.width=b.style.width||'0%';},120);
  return{weg(){if(wegT)return;wegT=true;clearInterval(T);i.style.width='100%';el.classList.add('weg');setTimeout(()=>el.remove(),700);}};}
function flugBild(el,u){const b=document.createElement('i');b.className='fbild';b.style.backgroundImage=`linear-gradient(#0006 0,#0000 24%,#0000 45%,#000c 100%),url('${u}')`;el.prepend(b);const im=new Image();im.onload=im.onerror=()=>requestAnimationFrame(()=>b.classList.add('an'));im.src=u;}
// Aus welcher Richtung kommt ein Hilfsheer? Blick des Spielers vom eigenen Heer zum Feind; Rückgabe ist der Feldrand im Schlachtkern (x>0 liegt aus Spielersicht links)
function reLage(x,a,ti,spielerGreiftAn){const o=posOf(x)||CAP[x.p],A=posOf(a)||CAP[a.p],c=CAP[ti];let fx=c.x-A.x,fz=c.z-A.z;if(!spielerGreiftAn){fx=-fx;fz=-fz;}const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;const vx=o.x-c.x,vz=o.z-c.z,v=(vx*fx+vz*fz),q=-vx*fz+vz*fx;return Math.abs(q)>.6*Math.abs(v)||Math.hypot(vx,vz)<.05?(q>=0?'rechts':'links'):v>0?'vorn':'hinten';}
function reRand(x,a,ti,sp,seite){const w=reLage(x,a,ti,sp);return w==='rechts'?'links':w==='links'?'rechts':seite===0?(w==='vorn'?'ruecken':'hinten'):(w==='vorn'?'hinten':'ruecken');}
const LAGE_T={rechts:'von rechts',links:'von links',vorn:['in den Rücken des Feindes','hinter dem Feind'],hinten:['hinter deinen Reihen','in deinen Rücken']};
function lageText(x,a,ti,eigen){const w=reLage(x,a,ti,a.f===S.player),t=LAGE_T[w];return typeof t==='string'?t:t[eigen?0:1];}
const gelName=ti=>{try{return PROV_DEF[ti].city||PROV_DEF[ti].name;}catch(e){return'';}};
/* Während der Schlacht braucht niemand die Kampagnenkarte auf der Grafikkarte: Bilder und Netze freigeben, Three.js lädt sie danach von selbst wieder hoch (27.12., Absturz auf dem iPhone) */
function karteRuht(){FPSMON.ruht();try{KNBWEG();const T=new Set(),G=new Set();scene.traverse(o=>{if(o.geometry)G.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){for(const k in m)if(m[k]&&m[k].isTexture)T.add(m[k]);
    for(const U of[m.uniforms,(renderer.properties.get(m)||{}).uniforms])if(U)for(const k in U){const v=U[k]&&U[k].value;if(v&&v.isTexture)T.add(v);}}});
  for(const x of T)if(!x.isVideoTexture&&x.image)x.dispose();for(const g of G)g.dispose();}catch(e){console.warn('Karte ruht',e);}}
function eschStart(args){
  try{AUDIO.siegLaden();}catch(e){}
  const{a,ti,playerAttacker,done}=args;
  if(!args.frei&&!args.gesichert&&schlachtSichern(ti)){args.gesichert=1;toast('Vor der Schlacht gespeichert');}
  const HI=args.hinter||null,LG=args.lager||null,ctx=HI?{a,defArmies:[HI.e],attRe:[],defRe:[],res:{}}:LG?{a,ti,defArmies:LG.foes,attRe:[],defRe:[],res:{}}:startAttackCtx(a,ti),P=S.prov[ti];
  const AF=args.ausfall,atk=AF?AF.atk:a.units.map(u=>({ref:u,f:a.f,ga:a})),def=AF?AF.def:[];
  for(const d of AF?[]:ctx.defArmies)for(const u of d.units)def.push({ref:u,f:d.f,ga:d});
  if(LG){LG.m0=[armyMen(a),LG.foes.reduce((s,x)=>s+armyMen(x),0)];if(LG.sally)atk.splice(Math.min(atk.length,8),0,{mil:true,ti,f:P.owner,ga:a,men:Math.max(20,Math.min(120,Math.round(P.gar*7))),mw:0});}   // Ausfall der Garnison
  if(P.gar>0&&!HI&&!LG){const n=clamp(Math.ceil(P.gar/7),1,3);for(let i=0;i<n;i++)def.push({mil:true,ti,f:P.owner,ga:ctx.defArmies[0]||null,men:Math.max(20,Math.min(150,Math.round(120*(P.gar/n)/7))),mw:P.b.walls||0});}
  const reA=[],reD=[];for(const x of ctx.attRe)for(const u of x.units)reA.push({ref:u,f:x.f,ga:x});for(const x of ctx.defRe)for(const u of x.units)reD.push({ref:u,f:x.f,ga:x});
  const mine=(playerAttacker?atk:def).concat(playerAttacker?reA:reD),foe=(playerAttacker?def:atk).concat(playerAttacker?reD:reA);
  if(HI)HI.m0=[armyMen(HI.x),armyMen(HI.e)];
  const tags=[],weg=[0,0],reMine=playerAttacker?reA:reD,reFoe=playerAttacker?reD:reA;
  const istArt=x=>!!(x.ref&&x.ref.r==='art');   // 27.12.: Geschütze stehen von Anfang an, sie kamen als Letzte der Liste immer erst als Verstärkung
  const bau=(L,seite,gaMain)=>{   // höchstens 9 Einheiten + Leibwache gleichzeitig je Seite (Heer zuerst, Garnison, dann Verstärkungsheere); die nächsten 4 kommen als Verstärkung (R5), der Rest bleibt zurück
    const fremd=gaMain?L.filter(x=>x.ga&&x.ga!==gaMain&&!x.mil&&(seite===0?reMine:reFoe).includes(x)):[],haupt=(H0=>H0.filter(istArt).slice(0,3).concat(H0.filter(x=>!istArt(x)),H0.filter(istArt).slice(3)))(L.filter(x=>!fremd.includes(x))),out=[],vis=haupt.slice(0,9),ver=haupt.slice(9,13),hilf=fremd.slice(0,Math.max(4,13-vis.length-ver.length));weg[seite]=L.length-vis.length-ver.length-hilf.length;   // Zange (23.12.): Hilfsheere kommen geschlossen aus ihrer Kartenrichtung
    for(const sp of vis){const d=eschDesc(sp,seite);d.tag=tags.length;tags.push(sp);out.push(d);}
    if(gaMain){const f=gaMain.f,m=eschMult(f,gaMain,'cav'),h=noHorse(f,'cav'),gn=(gaMain.gen&&gaMain.gen.n)||'Feldherr';   // Feldherr: Leibwache als Reiter (Fußtruppe bei Völkern ohne Pferd), Werte ×1,8 bis zur Kappe; Aura aus den Eigenschaften (genFx mor)
      out.push({s:seite,volk:f,...eschVolk(f),kultur:facCul(f)||'latein',rolle:h?'sword':'cav',epoche:ep(),mann:60,name:'Leibwache des '+gn,bildUrl:eschBild(f,{r:h?'sword':'cav',ep:ep()}),feldherr:gn,aura:1+Math.max(0,m.mor)/50,tag:'gen',minFig:8,mult:{atk:1.8*m.atk,def:1.8*m.def,mor:m.mor}});}
    eschAufstellen(out,seite);
    for(const d of out){const sp=tags[d.tag];if(sp&&sp.spaet){d.verst={t:sp.spaet,rand:'hinten'};d.x=0;d.z=seite===0?-120:120;}}
    if(args.nacht&&seite===(playerAttacker?0:1)&&vis.length>4&&Math.random()<.6){const L=out.filter(d=>d.tag!=='gen'&&!d.mil),d=L[Math.floor(Math.random()*L.length)];if(d){d.verst={t:32+Math.random()*28,rand:Math.random()<.5?'links':'rechts'};d.x=0;d.z=seite===0?-120:120;if(seite===0)toast(`${d.name} haben in der Dunkelheit den Weg verloren und kommen später.`);}}   // Risiko der Nacht
    ver.forEach((sp,k)=>{const d=eschDesc(sp,seite);d.tag=tags.length;tags.push(sp);d.verst={t:60+20*k,rand:['links','rechts','hinten'][k%3]};d.x=0;d.z=seite===0?-120:120;out.push(d);});   // Ankunft ab 60 s, alle 20 s eine (Regeln im Kern: verstTick)
    const hG=[...new Set(hilf.map(x=>x.ga))];hilf.forEach(sp=>{const g=hG.indexOf(sp.ga),d=eschDesc(sp,seite);d.tag=tags.length;tags.push(sp);d.verst={t:38+26*g,rand:reRand(sp.ga,a,ti,playerAttacker,seite),grp:seite+'_'+g,heer:sp.ga.name||''};d.x=0;d.z=seite===0?-120:120;out.push(d);});
    return out;
  };
  const einheiten=bau(mine,0,AF?playerAttacker?null:a:playerAttacker?a:ctx.defArmies[0]).concat(bau(foe,1,AF?playerAttacker?a:null:playerAttacker?ctx.defArmies[0]:a));
  if(HI)(HI.uns?hinterStellenUns:hinterStellen)(einheiten);
  if(args.frei&&args.frei.extra)args.frei.extra(einheiten);   // Berühmte Schlachten: Entsatz und Batterie aus dem Datensatz
  const pf=S.player,ef=AF?(playerAttacker?a.f:P.owner):HI?(HI.uns?HI.x.f:HI.e.f):LG?(playerAttacker?LG.foes[0].f:a.f):playerAttacker?P.owner:a.f;
  const hex=f=>{try{return parseInt(String(FACTIONS[f].color).replace('#',''),16);}catch(e){return null;}};
  let c0=hex(pf),c1=hex(ef);
  if(c0!=null&&c1!=null){const d=Math.hypot(((c0>>16)&255)-((c1>>16)&255),((c0>>8)&255)-((c1>>8)&255),(c0&255)-(c1&255));if(d<70)c1=null;}   // zu ähnlich: Gegner in der Standardfarbe
  const g={id:'kampagne',n:PROV_DEF[ti].city||PROV_DEF[ti].name,seiten:[FACTIONS[pf].name,FACTIONS[ef].name],fahnen:[facPid(pf),facPid(ef)],text:'',einheiten};
  const B=BATTLE={esch:true,ti,ctx,done,attSide:playerAttacker?0:1,ended:false,units:[],sel:new Set(),paused:true,t:0};   // Platzhalter: andere Teile des Spiels warten, solange eine Schlacht läuft
  ESCH={B,ctx,ti,tags,a,playerAttacker,done,err:0,api:null,args};
  $('#top').hidden=true;$('#sheet').hidden=true;$('#hint').hidden=true;window.tippZu&&tippZu();labelsEl.style.display='none';
  const root=$('#esch'),tpl=$('#eschTpl');
  root.textContent='';root.appendChild(tpl.content.cloneNode(true));root.hidden=false;
  const LS=ladeSchirm(ti,HI,root);   // ein Bild von der Karte bis aufs Feld (Spieltest 23.12.)
  const au=AUDIO.cfg,gq=GFX.q==='leicht'?'niedrig':GFX.q==='mittel'||HANDYG?'mittel':'hoch';
  karteRuht();LOGB.ort('Schlacht lädt',(gelName(ti)||'')+' · '+einheiten.length+' Einheiten · Grafik '+(gq||'hoch'));
  let gel;try{   // Gelände aus der Provinz: Typ wie in der alten Schlacht, Klima aus Trockenheit, Breite, Jahreszeit
    const pd=PROV_DEF[ti],ar=aridAt(pd.lon,pd.lat),se=season(),ft=feat(ti),h=((ti*131+(S.turn||0)*17)>>>0)%100;
    const ty=pter(ti),dry=isAfr(pd.lon,pd.lat)||pd.lat<38.6||ar>0.55;
    let mg=0,fg=0,nn=0;for(const c of PROV_TILES[ti]){mg+=sampleGrid(MG,c.x,c.z);fg+=sampleGrid(FG,c.x,c.z);nn++;}mg/=nn||1;fg/=nn||1;   // Gebirge und Wald der Provinz auf der Karte
    const stil0=eschStil(ti),kl0=(se===3&&(pd.lat>46||(pd.lat>41&&h<20)))?'schnee':ar>0.7?'wueste':ar>0.4?'steppe':(!dry&&pd.lat>44.5)?((fg>0.45||pd.lat>56)?'wald':'gemaessigt'):'mittelmeer';
    const kl=kl0==='mittelmeer'&&stil0&&stil0!=='afrika'?'gemaessigt':kl0,flora=/^ostasien/.test(stil0||'')?'bambus':stil0==='nordam'||stil0==='anden'?'karg':stil0?'tropen':(()=>{try{return OST_C.includes(cultOfProv(ti))&&pd.lat<37?'palme':undefined;}catch(e){return undefined;}})();   // Pflanzenwelt der Weltgegend
    const fer=ft&&ft.fert||3,wa=kl==='wueste'?0:Math.max(0.06,Math.min(0.8,fg*1.05*(kl==='steppe'?0.4:1)+mg*0.25)),ak=(kl==='wueste'||mg>0.42)?0:Math.max(0,Math.min(0.75,(fer-1)*0.17*(1-fg*0.6)*(kl==='steppe'?0.4:1)));
    const cul0=(()=>{try{return facCul(P.owner)||'';}catch(e){return'';}})();
    gel={typ:ty,kultur:cul0,breite:pd.lat,laenge:pd.lon,klima:kl,flora,saat:ti*131+(S.turn||0),kueste:!!(ft&&ft.coast)&&((ti*37+(S.turn||0)*13)%5<2),wald:wa,acker:ak,jahr:se,vorteil:playerAttacker?1:0,name:pd.city||pd.name,dorf:stil0&&stil0!=='indien'||/kelt|german|brit|nord|slaw|thrak|iber/.test(cul0)?'kelt':undefined};   // Landschaft III (22.12.): Verteidiger hält den Höhenzug
    if(HI){gel.hinterhalt=HI.uns?2:1;if(HI.uns)gel.gewarnt=HI.gw?1:0;gel.kueste=false;gel.dorf=undefined;if(gel.klima==='wueste')gel.klima='steppe';}
    gel.finteAus=!!(S&&(S.scen||S.mp));
    if(LG&&!LG.offen){gel.lager={seite:playerAttacker?1:0,ring:!!LG.bel,doppel:dringOn(ti)&&LG.foes.some(x=>x.id===S.sieges[ti].aid)};gel.kueste=false;}
    if(!HI&&!LG&&hatMauer(ti))gel.mauer={form:ti*7+3,plan:stil0==='ostasien_cn'||ep()===0&&(cul0==='latein'&&PROV_DEF[ti].id!=='latium'||/griech|hellen/.test(cul0)&&ti%2===0),fest:festVon(ti),stil:stil0==='nordam'?undefined:stil0,seite:playerAttacker?1:0,stufe:Math.max(1,P.b.walls||0),ep:ep(),art:stil0==='nordam'||ep()<=1&&!(P.b.walls>1)&&/kelt|german|nord|slaw|thrak|brit/.test(cul0)?'holz':OST_C.includes(cul0)?'orient':'stein',schaden:Math.max((()=>{const z=S.sieges&&S.sieges[ti];return z?Math.min(1,.12+(z.t||0)*.2):0;})(),Math.min(.6,dvSev(ti)*.6),nbMauer(ti))};
    if(gel.mauer&&P.gar>0&&stormOk(a.f,ti,a)){const e=siegeEq(a.f,ti);gel.mauer.sturm=true;gel.mauer.toroffen=gaTor(ti,a.f)==='offen'?1:0;gel.mauer.ring=ringGeht(gel.mauer);minGel(gel.mauer,ti);gel.mauer.grad=festGrad(ti,gel.mauer);gel.mauer.geraet={lad:e.lad,ram:e.ram||e.tow,tow:e.tow,bat:e.bat&&!gel.mauer.stil,nlad:e.nlad||0};
      if(gel.mauer.geraet.bat&&gel.mauer.art!=='holz'){const f=a.f,sd=playerAttacker?0:1;einheiten.push({s:sd,volk:f,...eschVolk(f),kultur:facCul(f)||'latein',rolle:'art',variante:'kanone',epoche:ep(),mann:40,name:'Belagerungsbatterie',tag:'batterie',minFig:8,x:sd?88:-88,z:sd?48:-48,mult:{atk:1,def:1,mor:10}});}}   // v372: die schweren Geschütze der Belagerung, gehören nicht zum Heer   // Belagerung und Verwüstung sieht man der Stadt an
    if(args.nacht)gel.nacht={von:playerAttacker?0:1};
    if(AF&&gel.lager){gel.lager.geraet=AF.geraet;gel.lager.wach=AF.wach;gel.nacht={von:playerAttacker?0:1,wach:AF.wach};}
    gel.wetter=wetterVon(ti);if(args.frei)freiGel(gel,args.frei,ti,playerAttacker);if(args.frei&&gel.mauer&&gel.mauer.sturm)gel.mauer.orte=1;if(!args.frei&&!HI&&!LG&&burgGeht(ti,gel,einheiten,playerAttacker)){gel.burg=burgAus(ti,gel,einheiten,playerAttacker);gel.typ='plain';gel.form=undefined;gel.kueste=false;if(gel.klima==='wueste')gel.klima='mittelmeer';}
    if(gel.mauer||gel.burg){gel.volkbau=volkBauVon(S.prov[ti].owner,ti);if(ep()===2&&(S.prov[ti].cul==='griechisch'||S.prov[ti].owner!=='frei'&&facCul(S.prov[ti].owner)==='griechisch'))gel.wehrbau='byz';}   // dasselbe Wetter, das die Karte zeigt
    if(ty!=='mountain'&&!HI&&!args.frei){   // Fluss wie in der alten Schlacht: Provinz am Fluss (RIVER_PTS nahe der Hauptstadt / Angriff über einen Fluss), sonst 10 % Zufall
      const cap=CAP[ti],nearR=(cap&&RIVER_PTS.some(q=>Math.hypot(q[0]-cap.x,q[1]-cap.z)<0.9))||!!(ctx&&ctx.res&&ctx.res.river);
      if(nearR||((ti*977+(S.turn||0)*31)>>>0)%100<10){const fr=k=>((Math.sin((ti*131+(S.turn||0))*12.9898+k*78.233)*43758.5453)%1+1)%1;const li=-(40+fr(2)*70),re=40+fr(3)*70,br=roadLv(ti)>0||fr(4)<[.25,.3,.45,.6,.75][ep()]||0;gel.fluss=br?Object.assign({z:(fr(1)-.5)*12},fr(5)<.5?{fords:[li*1.1],bruecken:[re*.45]}:{fords:[re*1.1],bruecken:[li*.45]},{stil:flussBr(cul0,ti)}):{z:(fr(1)-.5)*12,fords:[li,re]};}
    }
  }catch(e){gel=undefined;}
  if(!HI&&!LG&&!(gel&&(gel.burg||gel.mauer&&gel.mauer.sturm)))for(const d of einheiten)if(!d.verst)d.z+=d.s?20:-20;   // 28.12.: Feldschlacht mit mehr Abstand (Schlachtdauer, Raum für Reserven)
  const api=schlachtKern({root,renderer,canvas,extern:true,hilfen:!hintsOff(),tipp:(k,u)=>k==='sicht'?tippSicht(u):k==='flanke'&&tippFlanke(u),regie:GFX.film!==false&&!REDUCED,musik:eschMusik(),assets:'proto/',img:'img/',grafik:gq,bdiff:bdiffNow(),tempo:stempo?'zuegig':'ruhig',limit:AF?270:gel&&gel.mauer&&gel.mauer.sturm?(gel.mauer.gross|0)*150+780:900,punkt:(HI||LG||hatMauer(ti)||!P.owner)?undefined:{seite:playerAttacker?1:0},gelaende:gel,zeitSieg:playerAttacker?'niederlage':'sieg',
    farben:[c0!=null?c0:0xb02a22,c1!=null?c1:0x7a3fa0],fps:!!GFX.fps,log:(a,b)=>LOGB.ort(a,b),ton:{ac:(()=>{try{return AUDIO.ac();}catch(e){return null;}})(),anfang:()=>{if(ESCH&&ESCH.B===B)AUDIO.hush(true);},an:!!(au.sfx||au.music),m:Math.round((au.mv==null?0.6:au.mv)*100),g:Math.round((au.sv==null?0.8:au.sv)*100)},
    onEnde:r=>setTimeout(()=>eschEnde(r),0)});
  ESCH.api=api;
  api.beginne(g,gq).then(ok=>{
    LS.weg();if(ok===false||!ESCH||ESCH.api!==api)return;
    if(HI&&HI.uns)setTimeout(()=>{if(ESCH&&ESCH.api===api)try{api.start();}catch(e){}},900);   // überfallen: keine Zeit zum Aufstellen
    setTimeout(()=>{if(ESCH&&ESCH.api===api)try{AUDIO.hush(true);}catch(e){}},9000);   // spätestens dann schweigt die Karte
    if(weg[0]||weg[1])toast('Nicht alle Einheiten passen aufs Feld'+(weg[0]?' (eigene zurückgehalten: '+weg[0]+')':'')+(weg[1]?' (Gegner zurückgehalten: '+weg[1]+')':''));
  }).catch(err=>{LS.weg();console.warn('Echtzeitschlacht nicht gestartet, alte Schlacht',err);if(ESCH&&ESCH.api===api)eschAbbruch(args);});
}
function eschAbbau(){   // Szene und Oberfläche der neuen Schlacht abbauen, Kampagne wiederherstellen
  const E=ESCH;ESCH=null;try{TIPP.sApi=TIPP.men=null;}catch(e){}
  try{if(E&&E.api)E.api.abbau();}catch(e){console.warn('Abbau',e);}
  BATTLE=null;CV=CAM;
  const r=$('#esch');r.hidden=true;r.textContent='';r.removeAttribute('style');
  $('#top').hidden=false;$('#sheet').hidden=false;labelsEl.style.display='';FPSMON.show(GFX.fps);
  try{renderer.setPixelRatio(PRATIO);resize();prSchon();}catch(e){}
  try{AUDIO.hush(false);AUDIO.setTheme('map');}catch(e){}
  needRender=5;
  return E;
}
function eschAbbruch(args){   // Laden fehlgeschlagen (z. B. offline): zurück zur alten Echtzeitschlacht
  eschAbbau();if(args.frei){toast('Die Schlacht ließ sich nicht laden.');args.frei.ende(null);return;}if(args.lager){toast('Schlacht nicht verfügbar, sie wird berechnet');const res=reliefBattle(args.a,args.ti);refreshOwnership();refresh();args.done(res);return;}if(args.hinter){const{x,e,gw}=args.hinter;toast('Schlacht nicht verfügbar, der Überfall wird berechnet');ambushBattle(x,e,armyPower(x)*(gw?1.05:ambushMul(x)),armyPower(e)*(gw?1:.85));args.done();return;}toast('Neue Schlacht nicht verfügbar, alte Schlacht startet');
  startBattle(Object.assign({alt:true},args));
}
let eschFeldherr=null;   // letztes Ergebnis der Feldherren {name,lebt,verwundet} je Seite (Seite 0 = Spieler); die alte Schlacht wertet den Tod nicht aus, daher hier ebenfalls nur über concludeAttack (Ersatz des Verlierers mit 12 %)
// v221 (Moritz: „Beides kann passieren“): Feldherr in der Schlacht gefallen -> 50 % tot (Nachfolger), 50 % schwer verwundet, überlebt
function eschGenSchicksal(B,fh){
  if(!fh)return;
  for(let s=0;s<2;s++){const f=fh[s];if(!f||f.lebt&&!f.verwundet)continue;
    const x=(s===0)===(B.attSide===0)?B.ctx.a:B.ctx.defArmies[0];if(!x||!x.gen)continue;
    const eig=x.f===S.player,G=genOf(x),alt=G.n;
    if(!f.lebt&&Math.random()<0.5){x.gen=newGeneral(x.f);addLog(eig?`${alt} ist in der Schlacht gefallen. ${x.gen.n} übernimmt ${x.name}.`:`Der feindliche Feldherr ${alt} ist in der Schlacht gefallen.`,true,eig?'bad':'good');}
    else if(!f.lebt){G.wund={bis:S.turn+5,st:2};addLog(eig?`${alt} wurde aus der Schlacht getragen – schwer verwundet, aber am Leben. Fünf Runden lang führt der Feldherr schwächer.`:`Der feindliche Feldherr ${alt} wurde schwer verwundet vom Feld getragen.`,true);}
    else{G.wund={bis:S.turn+2,st:1};if(eig)addLog(`${alt} wurde in der Schlacht verwundet und führt zwei Runden lang schwächer.`,false);}
  }
}
function eschEnde(r){
  const E=ESCH;if(!E||E.fertig)return;E.fertig=true;eschFeldherr=r.feldherr||null;
  if(E.args.frei){eschAbbau();try{GSTUFE.sauber();}catch(e){}E.args.frei.ende(r);return;}
  const B=E.B,P=S.prov[B.ti],rz=!!r.rueckzug,winSide=(!rz&&r.sieg)?0:1,attWin=winSide===B.attSide;
  let gar=0,milN=0,best=null;const rk0=(u,add)=>rankOf({xp:(u.xp||0)-add})<rankOf(u)?u:null;   // Rang gestiegen?
  for(const e of r.einheiten){
    const sp=E.tags[e.tag];if(!sp)continue;
    const frac=e.np>0?Math.max(0,Math.min(1,(e.rest+e.geflohen)/e.np)):0,k=rz&&e.seite===0?0.88:1;   // Rückzug: eigene Seite verliert zusätzlich 12 % (wie bisher)
    if(sp.mil){gar+=Math.max(0,Math.round(sp.men*frac*k));milN++;continue;}
    sp.ref._k=e.kills||0;let m=Math.max(0,Math.round(sp.ref.men*frac*k));if(m<unitStat(sp.f,sp.ref.r,sp.ref.v).men*0.18)m=0;sp.ref.men=m;
    if(m>0&&e.kills>0){const add=Math.min(150,Math.round(e.kills*3*(1+genFx(sp.ga,'xp'))));sp.ref.xp=(sp.ref.xp||0)+add;   // R7 (31.10.): Abschüsse -> Erfahrung (3 EP je Abschuss, höchstens 150)
      if(e.seite===0&&(!best||e.kills>best.k))best={k:e.kills,n:e.name,add,r0:rk0(sp.ref,add)};}
  }
  if(best&&best.k>=5)addLog(`Herausragend in der Schlacht: ${best.n} mit ${best.k} Abschüssen (+${best.add} Erfahrung${best.r0?', jetzt '+RANKS[rankOf(best.r0)].n:''}).`,false,'good');
  if(!attWin&&milN&&!E.args.lager)P.gar=clamp(Math.round(gar/120*7),1,PROV_DEF[B.ti].gar);   // Garnison zurück (Verteidiger gewinnt)
  try{nbMerken(E,r,winSide);}catch(e){console.warn('Narben',e);}
  try{const b=r.burg&&r.burg.ergebnis;if(b&&attWin){const c=PROV_DEF[B.ti].city||PROV_DEF[B.ti].name;if(b.wahl==='feuer')P.ms=Math.max(P.ms||0,.8);
    addLog({abzug:`Die Besatzung von ${c} durfte frei abziehen.`,feuer:`Der Bergfried von ${c} ist ausgebrannt. Die Burg muss instand gesetzt werden.`,sturm:`Der Bergfried von ${c} wurde gestürmt, die letzte Besatzung ist gefangen.`,leer:`Der Bergfried von ${c} stand leer.`}[b.wahl]||`Die Burg ${c} ist gefallen.`,true,winSide===0?'good':'bad');}}catch(e){console.warn('Burg',e);}
  try{LOGB.schlacht(E.args,r);}catch(e){console.warn('Schlachtprotokoll',e);}
  eschAbbau();try{GSTUFE.sauber();}catch(e){}try{schlachtHeim(E.args);}catch(e){}
  if(E.args.lager){const L=E.args.lager;try{eschGenSchicksal(B,eschFeldherr);}catch(er){}const res=reliefBattle(E.args.a,B.ti,{win:attWin,am:L.m0[0],dm:L.m0[1]});removeEmpty();if(res)res.feldherr=eschFeldherr;refreshOwnership();refresh();B.done(res);return;}
  if(E.args.hinter){const{x,e,m0,uns}=E.args.hinter,gut=winSide===0;try{eschGenSchicksal(B,eschFeldherr);}catch(er){}const v=ambushFolge(x,e,uns?!gut:gut,m0[0],m0[1]);removeEmpty();refreshOwnership();refresh();
    if(uns){showModal(`${heroHtml(gut?'battle_win':'battle_lose',S.turn,true)}<h2>${gut?'Der Hinterhalt ist zerschlagen':'Die Straße gehört ihnen'}</h2><p>${gut?`Sie hatten eine Kolonne erwartet. ${esc(genOf(e).n)} hat ihnen eine Schlacht gegeben.`:'Zwischen den Hängen war kein Platz zum Fliehen. Wenige kommen zurück.'}</p><div class="stats"><div><span>Eigene Verluste</span><b>${zahl(v.le)}</b></div><div><span>Verluste des Feindes</span><b>${zahl(v.lx)}</b></div></div>`,[{label:'Weiter',cls:'primary',fn:()=>B.done()}]);return;}
    showModal(`${heroHtml(gut?'battle_win':'battle_lose',S.turn,true)}<h2>${gut?'Der Überfall ist geglückt':'Der Überfall ist gescheitert'}</h2><p>${gut?`${esc(genOf(x).n)} hat die Kolonne zerschlagen. ${e.units.length?'Der Rest flieht.':'Niemand bringt die Nachricht nach Hause.'}`:'Der Feind hat sich auf der Straße gesammelt. Der Wald hat euch nicht geholfen.'}</p><div class="stats"><div><span>Verluste des Feindes</span><b>${zahl(v.le)}</b></div><div><span>Eigene Verluste</span><b>${zahl(v.lx)}</b></div></div>`,[{label:'Weiter',cls:'primary',fn:()=>B.done()}]);return;}
  B.ctx.eschGen=!!eschFeldherr;   // neue Schlacht: Schicksal des Feldherrn aus dem Gefecht statt Würfel 12 %
  const zitAlt=P.owner,res=concludeAttack(B.ctx,attWin);try{zitNachSchlacht(B.ti,zitAlt,res,r.zitadelle);}catch(e){console.warn('Zitadelle',e);}res.feldherr=eschFeldherr;eschGenSchicksal(B,eschFeldherr);battleLog(res);try{res.regH=(res.regH||'')+nbText(B.ti);}catch(e){}
  if(B.attSide===0){UI.mode=res.captured?'prov':'idle';UI.sel=res.captured?B.ti:null;UI.army=null;}
  refreshOwnership();refresh();showBattle(res,B.done);
}
/* ---------- Zitadelle aushungern (28.12., dev/docs/regeln_belagerung.md Teil D) ----------
   Wählt der Angreifer in der Schlacht „Stadt halten“, gehört ihm die Stadt; die Zitadelle bleibt eingeschlossen und fällt nach ZIT_RUNDEN Runden.
   Kein Verlust und keine weitere Folge. Erhält erst Wirkung, wenn der Schlachtkern hier das Feld `zitadelle` liefert. */
const ZIT_RUNDEN=3;
function zitNachSchlacht(ti,alt,res,z){const P=S.prov[ti];delete P.zit;
  if(!res.captured||!z||z.wahl!=='halten')return;
  P.zit={a:P.owner,v:alt,n:z.besatzung|0,r:ZIT_RUNDEN};
  if(P.owner===S.player||alt===S.player)addLog(`${PROV_DEF[ti].city||PROV_DEF[ti].name}: Die Stadt ist genommen, ${zahl(P.zit.n)} Mann halten noch die Zitadelle. Sie fällt in ${ZIT_RUNDEN} Runden.`,true,P.owner===S.player?'info':'bad');}
function zitRunde(){for(let ti=0;ti<S.prov.length;ti++){const P=S.prov[ti],z=P&&P.zit;if(!z)continue;
  if(P.owner!==z.a){delete P.zit;continue;}   // die Stadt hat wieder den Besitzer gewechselt
  if(--z.r>0)continue;delete P.zit;
  if(z.a===S.player||z.v===S.player)addLog(`${PROV_DEF[ti].city||PROV_DEF[ti].name}: Die ausgehungerte Zitadelle ergibt sich.`,true,z.a===S.player?'good':'bad');}}
/* ---------- Angriffsfenster, Weg in die Schlacht und Schlachtfelder (22.12.) ---------- */
const WETN={klar:'Klares Wetter',regen:'Regen: Bögen schwächer',nebel:'Nebel: Fernkampf nur nah',schnee:'Schnee: Truppen langsamer',hitze:'Hitze: Truppen ermüden'};
const armZus=L=>{const z={};for(const a of L)for(const u of a.units)if(u.men>0)z[u.r]=(z[u.r]||0)+u.men;return['spear','sword','missile','cav','art'].filter(k=>z[k]).map(k=>[({spear:'Speere',sword:'Schwerter',missile:'Schützen',cav:'Reiter',art:'Geschütze'})[k],z[k]]);};
function angriffHtml(a,pi,cx,pct,oc,ot){const P=S.prov[pi],D=armiesAt(pi).filter(x=>x.f!==a.f),dm=D.reduce((s,x)=>s+armyMen(x),0),gm=Math.round(P.gar*12);
  const seite=(f,men,L,re,gar)=>`<div class="ags" style="--fc:${esc(FACTIONS[f].color)}"><div class="who"><span class="crest" style="${cst(f)}"></span>${esc(FACTIONS[f].name)}</div><b class="agm">${zahl(men)}</b><small>Mann${re.length?` · ${re.length} ${re.length===1?'Heer':'Heere'} zur Hilfe`:''}</small><div class="agz">${armZus(L).map(([n,m])=>`<span>${n}<i>${zahl(m)}</i></span>`).join('')}${gar?`<span>Garnison<i>${zahl(gar)}</i></span>`:''}</div></div>`;
  let w='klar';try{w=wetterVon(pi);}catch(e){}const U=[WETN[w]];for(const x of cx.attRe)U.push(`${esc(x.name)} kommt ${lageText(x,a,pi,true)}`);for(const x of cx.defRe)U.push(`Feindliches Heer kommt ${lageText(x,a,pi,false)}`);if(cx.res.river)U.push('Angriff über den Fluss, Verteidiger +20 %');if(P.b.walls)U.push('Mauern');if((S.feld||[]).some(f=>f.pi===pi&&(f.a===a.f||f.d===a.f)))U.push('Hier habt ihr schon gekämpft: mehr Mut');if(nbMauer(pi)&&hatMauer(pi))U.push(nbMauer(pi)>=.75?'In der Mauer klafft eine Bresche':'Mauern beschädigt');{const n=a.units.filter(u=>nbErs(u)).length;if(n)U.push(n===1?'Eine Einheit ist noch erschüttert':`${n} Einheiten sind noch erschüttert`);}if(siegeAt(pi))U.push(`Seit ${siegeAt(pi).t} Runden belagert, Mauern bei ${Math.round(siegeMul(pi)*100)} %`);
  return`<div class="ag">${seite(a.f,armyMen(a),[a],cx.attRe,0)}<span class="agx">gegen</span>${seite(P.owner,dm+gm,D,cx.defRe,gm)}</div><div class="agw" style="--p:${pct}%;--a:${esc(FACTIONS[a.f].color)};--b:${esc(FACTIONS[P.owner].color)}"><i></i></div><p class="agt"><b style="color:${oc}">${ot}</b><span>${U.join(' · ')}</span></p>`;}
let FLUG=null;const zahl=n=>Math.round(n||0).toLocaleString('de-DE');
// Kamerafahrt von der Karte zum Schlachtort, Titel mit beiden Seiten, dann Abblende; Antippen überspringt
function zurSchlacht(args){const{a,ti}=args,c=CAP[ti],o=CAP[a.p];if(FLUG||!c){if(!c)startBattle(args);return;}let x=c.x,z=c.z;if(o&&o!==c){const dx=o.x-c.x,dz=o.z-c.z,L=Math.hypot(dx,dz)||1;x+=dx/L*.4;z+=dz/L*.4;}
  const alt={tx:CAM.tx,tz:CAM.tz,d:CAM.d},P=S.prov[ti],ef=a.f===S.player?P.owner:a.f;args.kam={x,z,alt};let w='klar';try{w=wetterVon(ti);}catch(e){}
  const el=document.createElement('div');el.id='flug';el.innerHTML=`<div><small>${fmtYear(S.year)}</small><h2>${esc(PROV_DEF[ti].city||PROV_DEF[ti].name)}</h2><p><span class="crest" style="${cst(S.player)}"></span>${esc(FACTIONS[S.player].name)}<em>gegen</em><span class="crest" style="${cst(ef)}"></span>${esc(FACTIONS[ef].name)}</p><small>${args.nacht?(a.f===S.player?'Im Schutz der Nacht':'Mitten in der Nacht'):WETN[w].split(':')[0]}</small></div>`;if(args.nacht)el.classList.add('nacht');document.body.appendChild(el);document.body.classList.add('flugan');
  busy=true;if(PCENTER[ti].th!==CAM.th)focusProv(ti,4);camTween={tx:x,tz:z+.1,d:1.75};try{AUDIO.sfx('horn');}catch(e){}
  const neu=!args.alt&&eschGeeignet(a,ti),lb=neu?ladeBild(ti):null;if(lb)new Image().src=lb;
  let fertig=false;const los=()=>{if(fertig)return;fertig=true;clearTimeout(FLUG);if(neu)flugBild(el,lb);else el.classList.add('zu');setTimeout(()=>{FLUG=null;busy=false;camTween=null;document.body.classList.remove('flugan');try{startBattle(args);}finally{if(!el.classList.contains('laedt'))setTimeout(()=>{el.classList.add('weg');setTimeout(()=>el.remove(),450);},120);}},neu?750:380);};
  FLUG=setTimeout(los,REDUCED?500:2300);el.addEventListener('click',los);}
// Nach der Schlacht: am Schlachtort beginnen und langsam wegziehen
function schlachtHeim(args){const k=args&&args.kam;if(!k)return;CAM.tx=k.x;CAM.tz=k.z+.1;CAM.d=2.1;clampCam();applyCam();camTween={tx:k.x+sheetShift(5.5),tz:k.z+.5,d:5.5};}
// Große Schlachten bleiben: Grabhügel und Feldzeichen auf der Karte, Eintrag im Provinzfenster
function feldMerken(res,x,z){const men=(res.attLost||0)+(res.defLost||0);if(men<[260,320,420,600,800][ep()])return;const F=S.feld=S.feld||[];F.push({pi:res.prov,x:+x.toFixed(2),z:+z.toFixed(2),t:S.turn,y:S.year,a:res.attF,d:res.defF,w:res.win?1:0,m:men,e:ep()});if(F.length>30){const me=f=>f.a===S.player||f.d===S.player?1.8:1;F.sort((p,q)=>q.m*me(q)-p.m*me(p));F.length=30;F.sort((p,q)=>p.t-q.t);}}
function feldText(f){const me=S.player,s=f.w?f.a:f.d,v=f.w?f.d:f.a,n=q=>FACTIONS[q]?FACTIONS[q].name:'Unbekannt';return`<b>${fmtYear(f.y)}</b> ${s===me?`Sieg über ${esc(n(v))}`:v===me?`Niederlage gegen ${esc(n(s))}`:`${esc(n(s))} schlägt ${esc(n(v))}`}<i>${zahl(Math.round(f.m/10)*10)} Gefallene</i>`;}
function feldHtml(pi){const L=(S.feld||[]).filter(f=>f.pi===pi).slice(-3).reverse();return L.length?`<div class="feldl"><h3>Schlachtfelder</h3>${L.map(f=>`<p>${feldText(f)}</p>`).join('')}</div>`:'';}
function mkFelder(vis){const je={};for(const f of(S.feld||[])){if(!vis(f.pi))continue;const n=je[f.pi]=(je[f.pi]||0)+1;if(n>3)continue;const c=CAP[f.pi];let r=.4;try{const cc=CITY[f.pi];r=(cc&&cc.tier?CITY_R[cc.tier]:.3)+.16+.09*n;}catch(e){}const w=Math.atan2(f.z-c.z,f.x-c.x);let x=0,z=0,ok=false;for(const dw of[0,.5,-.5,1,-1,1.6,-1.6]){x=c.x+Math.cos(w+dw)*r;z=c.z+Math.sin(w+dw)*r;if(isLandTex(x,z)){ok=true;break;}}if(!ok)continue;
  const y=groundAt(x,z),g=Math.min(1.5,.8+f.m/4000),age=S.turn-f.t;malBau(f,x,y,z,g);FMK_P.set(f,[x,z]);
  const S2=[f.a,f.d];for(let k=0;k<2;k++){const px=x+(k?-.045:.05)*g,pz=z+(k?.03:-.012),py=groundAt(px,pz),q=mk(MKG.pole,MKM.pole,px,py+.032,pz,.0022,.07,.0022);const neig=(k===(f.w?1:0))?.85:.14;q.rotation.z=k?neig:-neig;if(neig>.5)q.position.y=py+.018;else{const fl=mk(MKG.flag,FMAT[S2[k]]||MKM.plague,px+(k?-.022:.022),py+.055,pz,.034,.024,1);fl.rotation.y=.4;}}
  if(age<=3)for(let k=0;k<7;k++){const w2=k*2.4+f.t,d=.05+.035*(k%4),a=x+Math.cos(w2)*d*1.5,b=z+Math.sin(w2)*d,q=mk(MKG.pole,MKM.iron,a,groundAt(a,b)+.008,b,.0014,.034,.0014);q.rotation.set(.9*Math.sin(w2*3),0,.9*Math.cos(w2*2));}}}
const FELDM={gras:new THREE.MeshLambertMaterial({color:'#5c6240'}),stein:new THREE.MeshLambertMaterial({color:'#8b887e'})};
function startBattle(args){const{a,ti,playerAttacker,done}=args;
  if(!args.alt&&eschGeeignet(a,ti)){eschStart(args);return;}   // neue Echtzeitschlacht (Schalter, Antike bis Hochmittelalter, ohne Mauern); sonst die alte
  if(!args.gesichert&&schlachtSichern(ti)){args.gesichert=1;toast('Vor der Schlacht gespeichert');}
  const ctx=startAttackCtx(a,ti),P=S.prov[ti];
  const atk=a.units.map(u=>({ref:u,f:a.f,role:u.r,ga:a}));
  const def=[];for(const d of ctx.defArmies)for(const u of d.units)def.push({ref:u,f:d.f,role:u.r,ga:d});
  if(P.gar>0){const n=clamp(Math.ceil(P.gar/7),1,3);for(let i=0;i<n;i++)def.push({mil:true,f:P.owner,role:'spear',men:Math.max(20,Math.min(150,Math.round(120*(P.gar/n)/7))),mw:P.b.walls||0});}
  const B={ctx,ti,done,attSide:playerAttacker?0:1,units:[],t:0,limit:480,paused:true,speed:1,sel:new Set(),arrows:[],hits:[],aiT:0,aiAggro:false,ended:false,uiT:0,markT:0,
    enemyF:playerAttacker?P.owner:a.f};
  BATTLE=B;
  if((P.b.walls||0)>0&&P.gar>0){const ds=1-B.attSide,lv=P.b.walls;B.wall={z:ds===0?9.5:-9.5,ds,sg:ds===0?1:-1,lv,hp:70+60*lv,max:70+60*lv,towT:0,broken:false,eq:siegeEq(B.attSide===0?a.f:a.f,ti),lads:[]};}
  B.scene=new THREE.Scene();
  buildTerrain();
  (playerAttacker?atk:def).slice(0,14).forEach(sp=>B.units.push(mkUnit(sp,0)));
  (playerAttacker?def:atk).slice(0,14).forEach(sp=>B.units.push(mkUnit(sp,1)));
  for(const side of[0,1]){const L=B.units.filter(u=>u.side===side);if(!L.length)continue;const ga=(side===0)===playerAttacker?a:ctx.defArmies[0];
    const g=mkUnit({role:noHorse(L[0].f)?'sword':'cav',f:L[0].f,mil:true,men:40,ga},side);g.mil=false;g.ref=null;g.gen=true;g.name=ga&&ga.gen&&ga.gen.n?ga.gen.n:ga?'Feldherr':'Stadtkommandant';g.st.atk*=1.8;g.st.def*=1.8;g.st.chg*=1.3;g.baseMor=g.morale=96;B.units.push(g);}
  B.ab={rally:0,inspire:0},B.abE={rally:0,inspire:0};
  const reAtk=[],reDef=[];for(const x of ctx.attRe)for(const u of x.units)reAtk.push({ref:u,f:x.f,role:u.r,ga:x});for(const x of ctx.defRe)for(const u of x.units)reDef.push({ref:u,f:x.f,role:u.r,ga:x});
  (playerAttacker?reAtk:reDef).slice(0,8).forEach(sp=>{const u=mkUnit(sp,0);u.reinf=true;if(sp.f!==S.player)u.ally=true;B.units.push(u);});
  (playerAttacker?reDef:reAtk).slice(0,8).forEach(sp=>{const u=mkUnit(sp,1);u.reinf=true;B.units.push(u);});
  deploy(0);deploy(1);
  for(const g of B.units.filter(u=>u.gen)){g.x=0;g.z=g.side===0?31:-31;g.th=g.tth=g.side===0?Math.PI:0;}
  for(const u of B.units){const st=u.st,W=B.weather;
    if(W==='regen'){if(st.range){st.ratk*=st.gun?0.55:0.75;st.range*=0.85;}if(u.role==='cav')st.chg*=0.75;st.spd*=0.9;}
    else if(W==='nebel'){if(st.range)st.range*=0.6;}
    else if(W==='schnee'){st.spd*=0.85;}
    else if(W==='hitze'){st.spd*=0.95;}}
  if(B.wall){for(const u of B.units)if(u.side===B.wall.ds&&(u.role==='missile'||u.role==='art')&&!u.reinf){u.st.range+=6;u.z=B.wall.z+B.wall.sg*1.6;}buildWall();try{siegeEngines();}catch(e){console.warn('Gerät',e);}}
  buildFigures();
  B.init=[0,1].map(sidePower);
  CV=BCAM;BCAM.tx=0;BCAM.tz=10;BCAM.d=innerWidth<innerHeight?62:46;
  $('#top').hidden=true;$('#sheet').hidden=true;$('#hint').hidden=true;window.tippZu&&tippZu();labelsEl.style.display='none';
  buildBattleUI();
  AUDIO.setTheme('battle');AUDIO.sfx('horn');
  briefing();
  {const r0=B.units.filter(u=>u.reinf&&u.side===0).length,r1=B.units.filter(u=>u.reinf&&u.side===1).length;if(r0)setTimeout(()=>bmsg(`Verstärkung: ${r0} Einheiten rücken vom Rand an`,'good'),900);if(r1)setTimeout(()=>bmsg(`Feindliche Verstärkung: ${r1} Einheiten`,'bad'),1400);}
}
function mkUnit(sp,side){
  const b=Object.assign({},BROLE[sp.role],(BROLE_E[ep()]||{})[sp.role]||{}),TV=sp.ref&&sp.ref.v&&VARIANTS[sp.ref.v]?VARIANTS[sp.ref.v].b||{}:{};
  if(TV.spd)b.spd*=TV.spd;if(TV.chg)b.chg*=TV.chg;if(TV.atk)b.atk*=TV.atk;if(TV.def)b.def*=TV.def;if(TV.mor)b.mor+=TV.mor;
  if(TV.range){const mb=Object.assign({},BROLE.missile,(BROLE_E[ep()]||{}).missile||{});if(b.range){b.range*=TV.range;}else{b.range=mb.range*TV.range;b.ratk=mb.ratk*(TV.ratk||1);b.ammo=Math.round(mb.ammo*(TV.ammo||1));}}
  if(TV.ratk&&sp.role!=='cav')b.ratk*=TV.ratk;if(TV.ammo&&sp.role!=='cav')b.ammo=Math.round(b.ammo*TV.ammo);
  const cs=sp.ref?uStat(sp.f,sp.ref):unitStat(sp.f,sp.role),k=sp.mil?0.85*EPOCH_STR[ep()]:cs.str/ROLES[sp.role].str;
  const maxMen=sp.mil?sp.men:cs.men,men=sp.mil?sp.men:sp.ref.men;
  const baseMor=Math.min(98,b.mor*(sp.mil?0.85:1)+(k-1)*25+(cs.morB||0)+genFx(sp.ga,'mor')),gA=1+genFx(sp.ga,'atk')+(sp.role==='cav'?genFx(sp.ga,'cav'):0),gD=(1+genFx(sp.ga,'def'))*stanceDef(sp.ga);
  return{id:++BUID,side,f:sp.f,role:sp.role,mil:!!sp.mil,ref:sp.ref||null,name:sp.mil?'Garnison':cs.name,rank:cs.rank||0,arm:sp.ref?sp.ref.arm||0:0,maxMen,men,baseMor,morale:baseMor,
    pike:TV.pike||0,skirm:!!(TV.skirm||(sp.role==='missile'&&!b.gun)),st:{gun:!!b.gun,atk:b.atk*k*(cs.atkM||1)*(hasTech(sp.f,'drill')?1.1:1)*(1+techBonus(sp.f,'atk'))*gA,def:b.def*k*(cs.defM||1)*(hasTech(sp.f,'iron')?1.1:1)*(1+techBonus(sp.f,'def'))*gD,chg:b.chg,spd:b.spd*(sp.role==='cav'&&hasTech(sp.f,'horses')?1.1:1),range:b.range||0,ratk:(b.ratk||0)*k},ammo:b.ammo||0,ratio:b.ratio,
    x:0,z:0,th:0,tth:0,order:null,state:'idle',form:side===1&&sp.role==='cav'?'wedge':'line',charge:0,moveT:0,fireT:Math.random()*2,lossWin:0,flank:0,fireHit:0,rallyT:0,
    engaged:[],wasEng:false,alive:[],slots:[],hw:1,hd:1,files:3};
}
function deploy(side){
  const re=BATTLE.units.filter(u=>u.side===side&&u.reinf);
  re.forEach((u,k)=>{const zb=side===0?BD+6:-BD-6,sx=(k%2?1:-1)*(BW-4-Math.floor(k/2)*5);u.x=sx;u.z=zb+(side===0?1:-1)*Math.floor(k/2)*2;u.th=u.tth=side===0?Math.PI:0;u.order={type:'move',x:sx*0.7,z:side===0?BD-4:-BD+4};});
  const list=BATTLE.units.filter(u=>u.side===side&&!u.reinf);
  const fz=side===0?-1:1,z0=side===0?17:-17,th=side===0?Math.PI:0,W=11;
  const inf=list.filter(u=>u.role==='spear'||u.role==='sword'),mis=list.filter(u=>u.role==='missile'),cav=list.filter(u=>u.role==='cav'),art=list.filter(u=>u.role==='art');
  const row=(arr,z)=>arr.forEach((u,k)=>{u.x=(k-(arr.length-1)/2)*W;u.z=z;});
  for(let r=0;r*5<inf.length;r++)row(inf.slice(r*5,r*5+5),z0-fz*r*9);
  row(mis,z0+fz*7);
  row(art,z0-fz*(Math.ceil(inf.length/5)*9+2));
  const infW=Math.max(1,Math.min(5,inf.length))*W;
  cav.forEach((u,k)=>{const sgn=k%2===0?1:-1,col=Math.floor(k/2);u.x=sgn*(infW/2+6+col*9);u.z=z0-fz*2;});
  list.forEach(u=>{u.x=clamp(u.x,-BW+3,BW-3);u.th=u.tth=th;});
}
// Dichtes Gras: Büschel aus schmalen Halmen, wiegen im Wind; Wiesenblumen im Frühling und Sommer
const GRASSGEO=(()=>{const P=[],C=[];for(let b=0;b<11;b++){const a=b/11*Math.PI*2+Math.random()*0.6,r=0.03+Math.random()*0.16,x=Math.cos(a)*r,z=Math.sin(a)*r,h=0.14+Math.random()*0.2,w=0.016,lx=Math.cos(a+1.57)*w,lz=Math.sin(a+1.57)*w,tx=x+Math.cos(a)*0.06,tz=z+Math.sin(a)*0.06;
  P.push(x-lx,0,z-lz, x+lx,0,z+lz, tx,h,tz);C.push(0.78,0.8,0.72, 0.78,0.8,0.72, 1.12,1.12,1.05);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();g.userData.keep=1;return g;})();
const FLOWERGEO=(()=>{const g=new THREE.ConeGeometry(0.05,0.07,5);g.rotateX(Math.PI);g.translate(0,0.2,0);g.userData.keep=1;return g;})();
const GRASSMAT=(()=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uWT=FLAGU.uT;sh.vertexShader='uniform float uWT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat wph=instanceMatrix[3].x*0.35+instanceMatrix[3].z*0.22;transformed.x+=sin(uWT*1.7+wph)*0.07*position.y*3.0;transformed.z+=cos(uWT*1.3+wph)*0.04*position.y*3.0;');};m.customProgramCacheKey=()=>'grass1';return m;})();
function battleGrass(B,okAt){if(B.weather==='schnee'||REDUCED)return;const P=B.gpal,se=B.season||0,N=P.dry?7000:se===3?8000:14000,L=[];
  for(let i=0;i<N*3&&L.length<N;i++){const x=rnd(-58,58),z=rnd(-52,52);if(!okAt(x,z)||inForest(x,z))continue;const m=fbm(x*0.018+7.3,z*0.018-2.1,3);if(Math.random()>0.35+m*0.9)continue;L.push([x,z,m]);}
  const im=new THREE.InstancedMesh(GRASSGEO,GRASSMAT,Math.max(1,L.length));const c0=new THREE.Color(),c1=new THREE.Color(),c2=new THREE.Color();
  L.forEach(([x,z,m],i)=>{const s=0.9+Math.random()*0.9;_Q.setFromEuler(_E.set(0,Math.random()*6.28,0));_M.compose(_P.set(x,gh(x,z)-0.02,z),_Q,new THREE.Vector3(s*1.3,s*(0.8+m*0.6),s*1.3));im.setMatrixAt(i,_M);
    c0.setRGB(P.G1[0]/255,P.G1[1]/255,P.G1[2]/255);c1.setRGB(P.LUSH[0]/255,P.LUSH[1]/255,P.LUSH[2]/255);c2.setRGB(P.STRAW[0]/255,P.STRAW[1]/255,P.STRAW[2]/255);c0.lerp(c1,clamp((m-0.4)*2.2,0,1)).lerp(c2,clamp((0.45-m)*1.8,0,1)*0.6);c0.lerp(c1,0.25);c0.multiplyScalar(1.0+Math.random()*0.18);im.setColorAt(i,c0);});
  im.frustumCulled=false;B.scene.add(im);
  if(!P.dry&&se<=1){const FL=[];const cols=['#c8302a','#e8c43a','#f2f0e6','#8a6ad0','#e07ab0'];for(let k=0;k<26;k++){const cx=rnd(-55,55),cz=rnd(-48,48),col=cols[Math.floor(Math.random()*cols.length)],n=20+Math.floor(Math.random()*40);for(let j=0;j<n;j++){const x=cx+rnd(-3,3),z=cz+rnd(-3,3);if(okAt(x,z)&&!inForest(x,z))FL.push([x,z,col]);}}
    const fm=new THREE.InstancedMesh(FLOWERGEO,new THREE.MeshLambertMaterial(),Math.max(1,FL.length));FL.forEach(([x,z,col],i)=>{const s=0.8+Math.random()*0.6;_M.compose(_P.set(x,gh(x,z),z),_Q.identity(),new THREE.Vector3(s,s,s));fm.setMatrixAt(i,_M);fm.setColorAt(i,_C.set(col));});fm.frustumCulled=false;B.scene.add(fm);}}
// Wasseroberfläche im Flussbett: Wellen, Glanzlichter, weiche Ufer
function battleWater(B){const AF=[],nx=160,nw=6,W0=2.6,g=new THREE.PlaneGeometry(1,1,nx,nw),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){const u=p.getX(i)+0.5,v=p.getY(i)+0.5,x=-62+u*124,rz=riverZ(x),z=rz-(v-0.5)*2*W0,base=(gh(x,rz-3.2)+gh(x,rz+3.2))/2,ford=B.river.fords.some(fx=>Math.abs(x-fx)<3.5);p.setXYZ(i,x,base-(ford?0.12:0.32),z);uv.setXY(i,u,v);AF.push(Math.max(0,...B.river.fords.map(fx=>clamp((4.6-Math.abs(x-fx))/2,0,1))));}
  g.setAttribute('aF',new THREE.Float32BufferAttribute(AF,1));g.computeVertexNormals();g.userData.keep=0;
  const m=new THREE.MeshPhongMaterial({color:B.weather==='schnee'?'#5a7a8a':'#2a5c6c',specular:'#a8b8c0',shininess:90,transparent:true,opacity:0.88,depthWrite:false});
  const skyC=new THREE.Color(B.weather==='regen'?'#9aa6ac':B.weather==='nebel'?'#c4c8c8':B.weather==='schnee'?'#d6dce2':'#b4cad6');
  m.onBeforeCompile=sh=>{sh.uniforms.uWT=FLAGU.uT;sh.uniforms.uSky={value:skyC};sh.vertexShader='uniform float uWT;attribute float aF;varying float vF;\nvarying vec2 vWv;\nvarying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aF;vWv=uv;vWp=position;transformed.y+=sin(position.x*1.3+uWT*1.6)*0.03+sin(position.z*2.1-uWT*1.1)*0.02;');
    sh.fragmentShader='uniform float uWT;uniform vec3 uSky;varying float vF;\nvarying vec2 vWv;\nvarying vec3 vWp;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal+vec3(sin(vWp.x*4.0+uWT*2.0)*0.18+sin(vWp.x*9.0-vWp.z*5.0+uWT*3.1)*0.08,0.0,cos(vWp.z*6.0-uWT*1.7)*0.16));').replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat ed=smoothstep(0.0,0.22,vWv.y)*smoothstep(1.0,0.78,vWv.y);gl_FragColor.a*=ed*(1.0-vF*0.8);float rp=sin(vWp.x*2.6+vWp.z*1.4+uWT*1.8)*sin(vWp.x*1.1-vWp.z*3.3-uWT*1.2);float st=smoothstep(0.55,0.95,rp);float deep=1.0-abs(vWv.y-0.5)*2.0;gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*0.72,deep*0.5)+vec3(0.12,0.15,0.16)*st;float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.5);gl_FragColor.rgb=mix(gl_FragColor.rgb,uSky,clamp(fr*0.6+0.06,0.0,0.55));float sp=pow(max(0.0,sin(vWp.x*7.0+uWT*3.0)*sin(vWp.z*9.0-uWT*2.3)*sin(vWp.x*3.1-vWp.z*4.7+uWT*1.3)),10.0);gl_FragColor.rgb+=vec3(0.95,0.96,0.9)*sp*0.55*ed;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(0.62,0.72,0.6),(1.0-smoothstep(0.1,0.3,vWv.y)*smoothstep(0.9,0.7,vWv.y))*0.35);');};
  m.customProgramCacheKey=()=>'bwater3';const w=new THREE.Mesh(g,m);w.renderOrder=2;B.scene.add(w);B.waterMesh=w;
  // Schilf und Ufersteine (nicht an Furten)
  if(B.weather!=='schnee'){const L=[],R=[];for(let x=-60;x<60;x+=0.8){if(B.river.fords.some(fx=>Math.abs(x-fx)<4.5))continue;for(const s of[-1,1]){const xx=x+rnd(-0.35,0.35),z=riverZ(xx)+s*rnd(1.55,2.4);if(Math.random()<0.5)L.push([xx,z]);else if(Math.random()<0.12)R.push([xx,riverZ(xx)+s*rnd(1.9,2.6)]);}}
    const pl=(geo,A,mt,col,sc)=>{if(!A.length)return;const im=new THREE.InstancedMesh(geo,mt,A.length);A.forEach(([x,z],i)=>{const s=sc*(0.7+Math.random()*0.6);_Q.setFromEuler(_E.set(0,Math.random()*6.28,0));_M.compose(_P.set(x,gh(x,z)-0.05,z),_Q,new THREE.Vector3(s,s*(0.8+Math.random()*0.5),s));im.setMatrixAt(i,_M);col(_C);im.setColorAt(i,_C);});im.frustumCulled=false;B.scene.add(im);};
    const dry=B.gpal&&B.gpal.dry;pl(LANDGEO.reed,L,FIELDMATP,c=>c.setHSL(dry?0.13:0.2+Math.random()*0.06,dry?0.35:0.4,dry?0.5:0.36+Math.random()*0.1),1);pl(FIELDGEO.rock,R,FIELDMAT,c=>c.setHSL(0.08,0.06,0.55+Math.random()*0.15),0.45);}}
// ---------- Landschaft: Büsche, Felder, Hecken, Mauern, Zäune, Gehöft ----------
const LANDGEO=(()=>{const T=THREE,hs=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
  const lump=(r,det,amp)=>{const g=new T.IcosahedronGeometry(r,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(hs(Math.round(x*40),Math.round(y*40),Math.round(z*40))-0.5)*amp;p.setXYZ(i,x*k,y*k,z*k);}return g;};
  const shade=(G,lo,hi,y0,y1)=>{const p=G.attributes.position,c=G.attributes.color;for(let i=0;i<p.count;i++){const t=clamp((p.getY(i)-y0)/(y1-y0),0,1),k=lo+(hi-lo)*t;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}return G;};
  const L1=lump(1,1,0.4),L2=lump(1,1,0.5);
  const bush=shade(figMerge([{g:L1,p:[0,0.3,0],s:[0.44,0.36,0.44]},{g:L2,p:[0.34,0.22,0.12],s:[0.33,0.28,0.33],c:'#e8f0e0'},{g:L2,p:[-0.3,0.24,-0.14],s:[0.31,0.27,0.31],c:'#f4f4ea'},{g:L1,p:[0.04,0.52,0.06],s:[0.26,0.22,0.26]}]),0.55,1.12,0,0.75);
  const hedge=shade(figMerge([{g:L1,p:[-0.45,0.5,0],s:[0.55,0.52,0.42]},{g:L2,p:[0.3,0.55,0.04],s:[0.55,0.56,0.42],c:'#eef2e6'},{g:L1,p:[0.8,0.46,-0.04],s:[0.45,0.48,0.4]},{g:L2,p:[0,0.92,0],s:[0.45,0.3,0.34],c:'#f6f6ee'}]),0.5,1.12,0,1.2);
  const stones=[];for(let row=0;row<3;row++){const n=row<2?4:5;for(let k=0;k<n;k++){const sx=1.6/n;stones.push({g:new T.DodecahedronGeometry(0.2,0),p:[-0.8+sx*(k+0.5)+(row%2?sx*0.3:0)+(hs(row,k,1)-0.5)*0.06,0.13+row*0.2,(hs(k,row,2)-0.5)*0.06],s:[sx*2.3,row===2?0.7:0.95,row===2?1.0:1.25],r:[0,hs(k,row,3)*3,0],c:['#ffffff','#e6e2da','#d4d0c6','#f0eadc'][(row*3+k)%4]});}}
  const wall=figMerge(stones);
  const box=(w,hh,d)=>new T.BoxGeometry(w,hh,d);
  const fence=figMerge([{g:box(0.1,1.05,0.1),p:[0,0.48,0],r:[0,0.3,0.03],c:'#d8ccc0'},{g:box(2.02,0.08,0.05),p:[1,0.42,0],r:[0,0,0.02]},{g:box(2.02,0.08,0.05),p:[1,0.8,0.01],r:[0,0,-0.015]}]);
  const wl=[{g:box(0.07,1.0,0.07),p:[0,0.45,0],c:'#d0c4b4'}];for(let k=0;k<7;k++)wl.push({g:new T.CylinderGeometry(0.028,0.028,2.02,5),p:[1,0.12+k*0.11,(k%2?0.025:-0.025)],r:[0,0,Math.PI/2],c:k%2?'#f0e6d8':'#ffffff'});const wattle=figMerge(wl);
  const house=(roof,wallC)=>{const rf=new T.CylinderGeometry(0.01,1.25,1.1,4,1);rf.rotateY(Math.PI/4);const R=new T.BufferGeometry().copy(rf);return figMerge([{g:box(3.2,1.5,2.2),p:[0,0.75,0],c:wallC},{g:R,p:[0,2.0,0],s:[1.55,1,1.08],c:roof},{g:box(0.5,0.9,0.06),p:[0.6,0.45,1.11],c:'#5a4030'},{g:box(0.4,0.35,0.06),p:[-0.8,0.95,1.11],c:'#2e2620'},{g:box(0.3,0.8,0.3),p:[1.1,2.4,-0.4],c:'#8a7e70'}]);};
  const rd=[];for(let k=0;k<7;k++){const a=k*2.4,r=0.05+(k%3)*0.05,hh=0.55+((k*37)%10)/22;rd.push({g:new T.ConeGeometry(0.022,hh,3),p:[Math.cos(a)*r,hh/2,Math.sin(a)*r],r:[Math.sin(a)*0.18,0,Math.cos(a)*0.18]});if(k%3===0)rd.push({g:new T.CylinderGeometry(0.03,0.03,0.12,5),p:[Math.cos(a)*r+Math.sin(a)*0.18*hh*0.1,hh*0.8,Math.sin(a)*r],c:'#6a4a2a'});}const reed=shade(figMerge(rd),0.6,1.15,0,1);
  return{reed,bush,hedge,wall,fence,wattle,houseA:house('#b89a5c','#e8dcc0'),houseB:house('#8a4a32','#d8cdb4'),barn:figMerge([{g:box(3.6,2.0,2.6),p:[0,1.0,0],c:'#8a6a4a'},{g:(()=>{const r=new T.CylinderGeometry(0.01,1.5,1.2,4,1);r.rotateY(Math.PI/4);return r;})(),p:[0,2.6,0],s:[1.5,1,1.1],c:'#6a5a48'},{g:box(1.2,1.5,0.06),p:[0,0.75,1.31],c:'#4a3626'}])};})();
function fieldCol(L,x,z){for(const f of L){const dx=x-f.x,dz=z-f.z,u=dx*f.ca+dz*f.sa,v=-dx*f.sa+dz*f.ca,e=Math.min(f.w/2-Math.abs(u),f.d/2-Math.abs(v));if(e>0){const st=0.5+0.5*Math.sin(v*7.5);return[f.col.map(c=>c*(0.74+0.34*st)),clamp(e*1.6,0,1)*0.95];}}return null;}
function landFields(B,dry){const L=[];if(B.wall||B.terr==='mountain')return L;const n=B.terr==='rough'?3:4+Math.floor(Math.random()*3),se=B.season||0;
  const PAL=dry?[[196,170,104],[170,140,96],[150,138,90]]:[[[96,134,58],[118,92,64],[124,146,72]],[[200,172,96],[180,162,92],[112,132,62]],[[186,160,104],[104,76,52],[146,112,66]],[[106,86,64],[122,106,82],[98,98,72]]][se];
  for(let k=0;k<n*10&&L.length<n;k++){let x,z;if(Math.random()<0.5){x=(Math.random()<0.5?-1:1)*rnd(44,54);z=rnd(-44,44);}else{z=(Math.random()<0.5?-1:1)*rnd(46,50);x=rnd(-50,50);}
    const w=rnd(8,14),d=rnd(6,10),a=rnd(-0.35,0.35),R=Math.hypot(w,d)/2;if(Math.abs(x)-R<37&&Math.abs(z)-R<41)continue;if(Math.abs(x)+R>59||Math.abs(z)+R>54)continue;
    if(B.river&&Math.abs(z-riverZ(x))<R+3)continue;if(B.forests.some(f=>Math.hypot(x-f.x,z-f.z)<f.r+R+2))continue;if(B.hills.some(q=>Math.hypot(x-q.x,z-q.z)<q.r*0.7&&q.h>1.5))continue;if(L.some(o=>Math.hypot(o.x-x,o.z-z)<o.R+R+2.5))continue;
    L.push({x,z,w,d,a,R,ca:Math.cos(a),sa:Math.sin(a),col:PAL[Math.floor(Math.random()*3)]});}
  return L;}
function battleLand(B,okAt){const F=B.fields||[],snow=B.weather==='schnee',dry=B.gpal&&B.gpal.dry,e=ep(),se=B.season||0,lines={hedge:[],wall:[],fence:[],wattle:[]};
  const style=()=>{const r=Math.random();if(dry)return r<0.7?'wall':'hedge';if(e<=1)return r<0.5?'wall':'hedge';if(e===2)return r<0.4?'wattle':r<0.75?'hedge':'wall';return r<0.5?'fence':r<0.85?'hedge':'wall';};
  const SEG={hedge:1.35,wall:1.55,fence:2,wattle:2};
  const line=(st,x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/SEG[st])),th=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(st==='fence'||st==='wattle')?i/n:(i+0.5)/n;lines[st].push([x0+(x1-x0)*t,z0+(z1-z0)*t,th,L/n/SEG[st]]);}};
  for(const f of F){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const u=a*(f.w/2+0.5),v=b*(f.d/2+0.5);return[f.x+u*f.ca-v*f.sa,f.z+u*f.sa+v*f.ca];});const st=style();
    for(let k=0;k<4;k++)if(Math.random()<0.72)line(Math.random()<0.8?st:style(),c[k][0],c[k][1],c[(k+1)%4][0],c[(k+1)%4][1]);}
  // freie Heckenzüge im Außenbereich
  for(let k=0;k<(dry?1:3);k++){const sx=Math.random()<0.5?-1:1,x0=sx*rnd(38,56),z0=rnd(-46,10),len=rnd(12,24),a=rnd(1.2,1.9);const x1=x0+Math.cos(a)*len*0.3,z1=z0+Math.sin(a)*len;if(B.river&&(Math.abs(z0-riverZ(x0))<3||Math.abs(z1-riverZ(x1))<3||(z0-riverZ(x0))*(z1-riverZ(x1))<0))continue;line('hedge',x0,z0,x1,z1);}
  const green=(c,x,z)=>{c.setHSL(dry?0.15:se===2&&Math.random()<0.12?0.08+Math.random()*0.06:0.26+Math.random()*0.06,dry?0.3:0.45,dry?0.4:0.22+Math.random()*0.07);if(snow)c.lerp(_HC.set('#e8eef2'),0.45);};
  const put=(geo,L,col,yo,mt)=>{if(!L.length)return;const im=new THREE.InstancedMesh(geo,mt||FIELDMAT,L.length);L.forEach(([x,z,th,sx],i)=>{const s=0.9+Math.random()*0.25;_Q.setFromEuler(_E.set(0,th+(geo===LANDGEO.hedge?(Math.random()-0.5)*0.25:0),0));_M.compose(_P.set(x,gh(x,z)-(yo||0),z),_Q,new THREE.Vector3((sx||1)*(geo===LANDGEO.fence||geo===LANDGEO.wattle?1:s),s,geo===LANDGEO.hedge?s:1));im.setMatrixAt(i,_M);col(_C,x,z);im.setColorAt(i,_C);});im.frustumCulled=false;B.scene.add(im);};
  put(LANDGEO.hedge,lines.hedge,green,0.05,FIELDMATP);
  put(LANDGEO.wall,lines.wall,c=>{c.setHSL(0.09,0.08,0.52+Math.random()*0.14);if(snow)c.lerp(_HC.set('#eef2f4'),0.3);},0.02);
  put(LANDGEO.fence,lines.fence,c=>c.setHSL(0.07,0.32,0.3+Math.random()*0.08),0);
  put(LANDGEO.wattle,lines.wattle,c=>c.setHSL(0.08,0.35,0.36+Math.random()*0.08),0);
  // Unterholz an Waldrändern
  const ub=[];for(const fo of B.forests){const n=Math.round(fo.r*5);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=fo.r+rnd(-0.5,2.6),x=fo.x+Math.cos(a)*r,z=fo.z+Math.sin(a)*r;if(okAt(x,z))ub.push([x,z,Math.random()*6.28,1]);}}put(LANDGEO.bush,ub,green,0.04);
  // Gehöft neben einem Feld
  let fp=null;if(!dry)for(const f of F){for(const sg of[1,-1])for(const[u,v]of[[sg*(f.w/2+4.5),0],[0,sg*(f.d/2+4.5)]]){const x=f.x+u*f.ca-v*f.sa,z=f.z+u*f.sa+v*f.ca;if(Math.abs(x)<55&&Math.abs(z)<49&&(Math.abs(x)>39||Math.abs(z)>43)&&okAt(x,z)&&!(B.river&&Math.abs(z-riverZ(x))<5)&&!F.some(o=>Math.hypot(o.x-x,o.z-z)<o.R+2.5)&&!B.forests.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+3)){fp=[x,z,f];break;}}if(fp)break;}
  if(fp){const[hx,hz,f]=fp;{const g=new THREE.Group(),y=gh(hx,hz);const m1=new THREE.Mesh(e>=2?LANDGEO.houseB:LANDGEO.houseA,FIELDMAT),m2=new THREE.Mesh(LANDGEO.barn,FIELDMAT);m1.position.set(0,0,0);m2.position.set(4.2,0,-1.2);m2.rotation.y=Math.PI/2;g.add(m1,m2);
      if(snow)g.traverse(o=>{if(o.isMesh)o.material=FIELDMATSNOW;});g.position.set(hx,y-0.1,hz);g.rotation.y=-f.a+(Math.random()<0.5?0:Math.PI/2);B.scene.add(g);B.farm=g;}}}
const FIELDMATSNOW=new THREE.MeshLambertMaterial({vertexColors:true,color:'#e8ecf0'});
function buildTerrain(){
  const B=BATTLE,cap=CAP[B.ti],pd=PROV_DEF[B.ti],dry=isAfr(pd.lon,pd.lat)||pd.lat<38.6||aridAt(pd.lon,pd.lat)>0.55;
  const mf=0.7+cap.m*1.6,ter=pter(B.ti);B.terr=ter;
  // Gelände nach Provinz: Ebene, Wald und Hügel, Gebirge (Pass zwischen zwei Kämmen)
  B.hills=[];B.forests=[];
  if(ter==='mountain'){for(const sx of[-1,1]){B.hills.push({x:sx*rnd(32,40),z:rnd(-10,10),r:rnd(12,16),h:rnd(4,6)});B.hills.push({x:sx*rnd(22,30),z:rnd(-24,24),r:rnd(6,9),h:rnd(2,3.5)});}
    for(let i=0;i<1+Math.floor(Math.random()*2);i++){const sx=Math.random()<0.5?-1:1;B.forests.push({x:sx*rnd(16,26),z:rnd(-16,16),r:rnd(3,5)});}}
  else if(ter==='rough'){const nh=3+Math.floor(Math.random()*3);for(let i=0;i<nh;i++)B.hills.push({x:rnd(-32,32),z:rnd(-20,20),r:rnd(6,11),h:rnd(1.2,2.8)*mf});
    const nf=3+Math.floor(Math.random()*3);for(let i=0;i<nf;i++){const sx=Math.random()<0.5?-1:1;B.forests.push({x:sx*rnd(6,32),z:rnd(-18,18),r:rnd(5,8)});}}
  else{const nh=1+Math.floor(Math.random()*2);for(let i=0;i<nh;i++)B.hills.push({x:rnd(-32,32),z:rnd(-20,20),r:rnd(7,12),h:rnd(0.6,1.6)*mf});
    if(Math.random()<0.6){const sx=Math.random()<0.5?-1:1;B.forests.push({x:sx*rnd(18,32),z:rnd(-18,18),r:rnd(3,6)});}}
  if(B.wall){B.forests=B.forests.filter(f=>Math.abs(f.z-B.wall.z)>f.r+5);B.hills=B.hills.filter(k=>Math.abs(k.z-B.wall.z)>k.r+2);}
  // Fluss zwischen den Heeren, wenn die Provinz an einem Fluss liegt (mit zwei Furten)
  B.river=null;if(!B.wall&&ter!=='mountain'){const nearR=RIVER_PTS.some(p=>Math.hypot(p[0]-cap.x,p[1]-cap.z)<0.9)||!!(B.ctx&&B.ctx.res&&B.ctx.res.river);if(nearR||Math.random()<0.1){B.river={z:rnd(-3,3),a:rnd(1.5,4),f:rnd(0.04,0.08),fords:[rnd(-26,-8),rnd(8,26)]};B.forests=B.forests.filter(f=>Math.abs(f.z-B.river.z)>f.r+3);}}
  // Wetter nach Klima
  {const north=pd.lat>50,r=Math.random();B.weather=dry?(r<0.6?'klar':r<0.9?'hitze':r<0.95?'nebel':'regen'):north?(r<0.4?'klar':r<0.65?'regen':r<0.8?'nebel':'schnee'):(r<0.55?'klar':r<0.8?'regen':r<0.93?'nebel':pd.lat>44?'schnee':'regen');}
  {const se=season(),north=pd.lat>46;B.season=se;if(se===3&&B.weather!=='schnee'&&Math.random()<(north?0.55:pd.lat>41?0.2:0))B.weather='schnee';if(se===1&&dry&&B.weather==='klar'&&Math.random()<0.35)B.weather='hitze';if(se===1&&B.weather==='schnee')B.weather='klar';}
  if(window.FORCE_W)B.weather=window.FORCE_W;// nur für Tests
  const geo=new THREE.PlaneGeometry(120,110,110,100);geo.rotateX(-Math.PI/2);
  {const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,gh(pos.getX(i),pos.getZ(i)));}
  geo.computeVertexNormals();
  const TS=768,cv=document.createElement('canvas');cv.width=cv.height=TS;
  const cx=cv.getContext('2d'),im=cx.createImageData(TS,TS),Dd=im.data;
  const roadZ=rnd(-8,8),roadA=rnd(2,7),roadF=rnd(0.03,0.07);B.fields=[];
  const SEAG=[[[84,124,54],[120,150,70]],[[98,122,58],[146,150,82]],[[112,112,62],[150,136,80]],[[104,104,80],[134,128,100]]][B.season||0];
  const G1=dry?[148,136,84]:SEAG[0],G2=dry?[182,164,108]:SEAG[1],FO=dry?[100,100,60]:[50,74,40],DIRT=[136,114,80],ROCK=[124,118,106],LUSH=dry?[120,124,70]:[[62,104,44],[78,112,46],[96,100,48],[84,92,66]][B.season||0],STRAW=dry?[196,176,120]:[[150,150,86],[176,160,92],[180,150,90],[150,140,112]][B.season||0];B.gpal={G1,G2,LUSH,STRAW,dry};B.fields=landFields(B,dry);const FLD=B.fields;
  const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  for(let py=0;py<TS;py++)for(let px=0;px<TS;px++){
    const x=(px+0.5)/TS*120-60,z=(py+0.5)/TS*110-55,h=gh(x,z),hx=gh(x+0.5,z)-gh(x-0.5,z),hz=gh(x,z+0.5)-gh(x,z-0.5);
    const nl=Math.hypot(hx,1,hz),sh=clamp(0.8+0.35*((-hx*-0.5+0.8-hz*-0.3)/nl-0.8),0.7,1.12);
    const n1=fbm(x*0.05,z*0.05,4),n2=vnoise(x*0.8,z*0.8),n3=vnoise(x*3,z*3);
    let c=mx(G1,G2,n1);const mN=fbm(x*0.018+7.3,z*0.018-2.1,3);c=mx(c,LUSH,sstep(0.46,0.72,mN)*0.65);c=mx(c,STRAW,sstep(0.5,0.26,mN)*0.45);
    if(inForest(x,z))c=mx(c,FO,0.8);
    if(FLD.length){const fc=fieldCol(FLD,x,z);if(fc)c=mx(c,fc[0],fc[1]);}
    const rd=Math.abs(z-(roadZ+roadA*Math.sin(x*roadF)));if(rd<1.8)c=mx(c,DIRT,clamp(1.8-rd,0,1)*0.75);
    if(B.river){const rz=Math.abs(z-riverZ(x)),fd=B.river.fords.some(fx=>Math.abs(x-fx)<3.5);if(rz<2.4){if(fd)c=mx(c,[176,160,120],clamp(2.4-rz,0,1)*0.7);else{c=mx(c,[98,90,64],clamp(2.4-rz,0,1)*0.6);if(rz<1.7)c=mx(c,[58,96,112],clamp((1.7-rz)*1.5,0,1)*0.92);}}}
    {const gy=(c[0]+c[1]+c[2])/3;c=mx(c,[gy*0.96,gy*1.02,gy*0.9],0.16);}
    if(B.weather==='schnee')c=mx(c,[232,236,240],0.5+0.2*n2);
    c=mx(c,ROCK,sstep(2.4,3.6,h)*0.55);
    const edge=clamp((Math.max(Math.abs(x)-BW,Math.abs(z)-BD-2))/10,0,1),k=sh*(0.86+0.16*n2+0.1*n3+(Math.random()-0.5)*0.05)*(1-edge*0.3);
    const o=(py*TS+px)*4;Dd[o]=clamp(c[0]*k,0,255);Dd[o+1]=clamp(c[1]*k,0,255);Dd[o+2]=clamp(c[2]*k,0,255);Dd[o+3]=255;
  }
  cx.putImageData(im,0,0);
  const gtex=new THREE.CanvasTexture(cv);gtex.anisotropy=4;
  {const gm=new THREE.MeshLambertMaterial({map:gtex});gm.onBeforeCompile=sh=>{sh.uniforms.dMap={value:GDETAIL};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D dMap;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(0.8,1.18,texture2D(dMap,vUv*44.0).r)*mix(0.92,1.06,texture2D(dMap,vUv*9.0).g);');};gm.customProgramCacheKey=()=>'gdet1';
   B.ground=new THREE.Mesh(geo,gm);B.scene.add(B.ground);}
  const trees=[];for(const f of B.forests){const n=Math.round(f.r*f.r*0.9);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*f.r;trees.push([f.x+Math.cos(a)*r,f.z+Math.sin(a)*r]);}}
  {const north=pd.lat>47||ter==='mountain',pines=[],oaks=[];for(const t of trees)(Math.random()<(dry?0.15:north?0.7:0.35)?pines:oaks).push(t);
   const put=(geo,L,sc,mt)=>{const tm=new THREE.InstancedMesh(geo,mt||FIELDMAT,Math.max(1,L.length));tm.setMatrixAt(0,ZERO);tm.setColorAt(0,_C.set('#ffffff'));
     L.forEach(([x,z],i)=>{const s=sc*(0.75+Math.random()*0.55);_Q.setFromEuler(_E.set(0,Math.random()*6.28,0));_M.compose(_P.set(x,gh(x,z)-0.08,z),_Q,new THREE.Vector3(s,s*(0.85+Math.random()*0.35),s));tm.setMatrixAt(i,_M);
       _C.setHSL(dry?0.16:0.27+Math.random()*0.06,dry?0.25:0.35,0.82+Math.random()*0.3);if(B.weather==='schnee')_C.lerp(_HC.set('#ffffff'),0.35);tm.setColorAt(i,_C);});tm.frustumCulled=false;B.scene.add(tm);};
   put(FIELDGEO.pine,pines,1.05,FIELDMATP);put(FIELDGEO.oak,oaks,dry?0.75:1);
   // Streugut: Felsen, Büsche, Grasbüschel
   const okAt=(x,z)=>!(B.river&&Math.abs(z-riverZ(x))<2.6)&&!(B.wall&&Math.abs(z-B.wall.z)<4)&&!(B.fields.length&&fieldCol(B.fields,x,z));
   const scatter=(geo,n,f,col)=>{const L=[];for(let i=0;i<n*4&&L.length<n;i++){const x=rnd(-58,58),z=rnd(-52,52);if(okAt(x,z)&&f(x,z))L.push([x,z]);}
     const im=new THREE.InstancedMesh(geo,FIELDMAT,Math.max(1,L.length));im.setMatrixAt(0,ZERO);im.setColorAt(0,_C.set('#ffffff'));
     L.forEach(([x,z],i)=>{const s=0.6+Math.random()*0.9;_Q.setFromEuler(_E.set(0,Math.random()*6.28,0));_M.compose(_P.set(x,gh(x,z)-0.03,z),_Q,new THREE.Vector3(s,s*(0.8+Math.random()*0.4),s));im.setMatrixAt(i,_M);col(_C,x,z);im.setColorAt(i,_C);});im.frustumCulled=false;B.scene.add(im);};
   const nR=ter==='mountain'?70:ter==='rough'?40:14;scatter(FIELDGEO.rock,nR,(x,z)=>gh(x,z)>0.4||Math.random()<0.35,c=>c.setHSL(0.09,0.06,0.85+Math.random()*0.25));
   scatter(LANDGEO.bush,dry?40:95,(x,z)=>B.forests.some(f=>Math.hypot(x-f.x,z-f.z)<f.r+4)||Math.random()<0.35,c=>{c.setHSL(dry?0.15:(B.season===2&&Math.random()<0.3)?0.08+Math.random()*0.06:0.25+Math.random()*0.05,dry?0.3:0.42,dry?0.4:0.27+Math.random()*0.08);if(B.weather==='schnee')c.lerp(_HC.set('#e8eef2'),0.4);});
   try{battleLand(B,okAt);}catch(e){console.warn('Land',e);}
   try{battleGrass(B,okAt);}catch(e){console.warn('Gras',e);}
   try{if(B.river)battleWater(B);}catch(e){console.warn('Wasser',e);}
   if(B.weather!=='schnee')scatter(FIELDGEO.tuft,3200,()=>true,c=>c.setHSL(dry?0.13:0.22+Math.random()*0.05,dry?0.35:0.45,dry?0.5+Math.random()*0.12:0.3+Math.random()*0.1));}
  const W=B.weather,sky=new THREE.Color(W==='regen'?'#8e989e':W==='nebel'?'#c4c8c8':W==='schnee'?'#d6dce2':dry?'#d4ccb0':'#b6c6cc');B.scene.background=sky;B.scene.fog=new THREE.Fog(sky.getHex(),W==='nebel'?22:W==='regen'?50:80,W==='nebel'?78:W==='regen'?130:170);
  {const sg=new THREE.SphereGeometry(185,24,12),top=new THREE.Color(dry?'#8fa9c4':'#6f93b8'),cs=[];for(let i=0;i<sg.attributes.position.count;i++){const c=sky.clone().lerp(top,clamp(sg.attributes.position.getY(i)/185*2.2,0,1));cs.push(c.r,c.g,c.b);}sg.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));B.scene.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false})));}
  B.scene.add(new THREE.HemisphereLight('#eef2f0','#4a3c28',0.8));
  const sl=new THREE.DirectionalLight(B.weather==='hitze'?'#fff0c8':'#fff0d6',B.weather==='regen'?0.45:B.weather==='nebel'?0.5:B.weather==='hitze'?1.0:0.8);sl.position.set(-20,40,15);B.scene.add(sl);
  // Regen und Schnee als Teilchen (eine Instanz-Geometrie)
  if(B.weather==='regen'||B.weather==='schnee'){const sn=B.weather==='schnee',N=sn?500:700,g=sn?new THREE.SphereGeometry(0.09,4,3):new THREE.BoxGeometry(0.03,0.9,0.03),m=new THREE.MeshBasicMaterial({color:sn?'#ffffff':'#c8d4dc',transparent:true,opacity:sn?0.9:0.45,depthWrite:false});
    const im=new THREE.InstancedMesh(g,m,N);im.frustumCulled=false;const P=[];for(let i=0;i<N;i++)P.push([rnd(-45,45),rnd(0,30),rnd(-35,45),sn?rnd(2,3.5):rnd(22,30)]);B.precip={im,P,sn};B.scene.add(im);}
}
const _RZ=new THREE.Matrix4().makeRotationZ(0.15);
function weatherFrame(dt){const B=BATTLE,W=B.precip;if(!W)return;const cx=BCAM.tx,cz=BCAM.tz;
  for(let i=0;i<W.P.length;i++){const p=W.P[i];p[1]-=p[3]*dt;if(W.sn){p[0]+=Math.sin(B.t*0.7+i)*0.4*dt;}if(p[1]<gh(p[0]+cx,p[2]+cz)-1){p[1]=rnd(22,32);p[0]=rnd(-45,45);p[2]=rnd(-35,45);}
    _M.makeTranslation(p[0]+cx,p[1],p[2]+cz);if(!W.sn)_M.multiply(_RZ);W.im.setMatrixAt(i,_M);}W.im.instanceMatrix.needsUpdate=true;}
function computeSlots(u){
  const n=u.alive.length,s=u.role==='art'?3.2:u.role==='cav'?1.7:1.15,pts=[];
  if(u.form==='wedge'){let k=0;while(pts.length<n){for(let j=0;j<=2*k&&pts.length<n;j++)pts.push([(j-k)*s*0.85,-k*s*0.9]);k++;}}
  else if(u.form==='circle'){pts.push([0,0]);let rr=s*0.95;while(pts.length<n){const m=Math.max(6,Math.floor(2*Math.PI*rr/s));for(let j=0;j<m&&pts.length<n;j++){const a=j/m*Math.PI*2;pts.push([Math.sin(a)*rr,Math.cos(a)*rr]);}rr+=s;}}
  else{const ranks=u.role==='art'?1:u.role==='cav'||u.role==='missile'?2:3,files=Math.max(1,Math.ceil(n/ranks));for(let i=0;i<n;i++){const f=i%files,r=Math.floor(i/files),inRank=Math.min(files,n-r*files);pts.push([(f-(inRank-1)/2)*s,-r*s]);}}
  if(pts.length){let mz=0;for(const p of pts)mz+=p[1];mz/=pts.length;for(const p of pts)p[1]-=mz;}
  u.slots=pts;let hw=0,hd=0;for(const p of pts){hw=Math.max(hw,Math.abs(p[0]));hd=Math.max(hd,Math.abs(p[1]));}
  u.hw=hw+s*0.5;u.hd=Math.max(0.8,hd+s*0.5);
  u.files=u.form==='line'?Math.max(1,Math.ceil(n/(u.role==='art'?1:u.role==='cav'||u.role==='missile'?2:3))):3;
}
const _HC=new THREE.Color();
function buildFigures(){
  const B=BATTLE;let nb=0,nh=0;
  for(const u of B.units){u.nfig=Math.ceil(u.maxMen/u.ratio);nb+=u.nfig;if(u.role==='cav'||u.role==='art')nh+=u.nfig;}
  for(const u of B.units){u.ele=u.role==='cav'&&!!(u.ref&&u.ref.v&&/^elef/.test(u.ref.v));u.chr=u.role==='cav'&&!!(u.ref&&/^(streitw|wagen|galwagen|kyrwagen|ratha|cnwagen)$/.test(u.ref.v||''));u.cam=u.role==='cav'&&!u.ele&&!u.chr&&!!(u.ref&&/^(kamel|nabat|dromed|beduin|mehari)$/.test(u.ref.v||''));}
  let na=0;for(const u of B.units)if(u.role==='art')na+=u.nfig;nh=0;let ne=0,nc=0,nk=0;for(const u of B.units)if(u.role==='cav'){if(u.ele)ne+=u.nfig;else if(u.chr)nc+=u.nfig;else if(u.cam)nk+=u.nfig;else nh+=u.nfig;}
  let ns=0,np=0;for(const u of B.units){u.shield=(u.role==='spear'||u.role==='sword')&&ep()<=2;u.spearLen=u.role==='spear'?(ep()===3?3.6:ep()===4?1.5:2.5):(u.role==='missile'&&ep()>=3?1.3:0);if(u.shield)ns+=u.nfig;if(u.spearLen)np+=u.nfig;}
  B.mShield=new THREE.InstancedMesh(SHGEO,SHMAT,Math.max(1,ns));B.mSpear=new THREE.InstancedMesh(BGEO.spear,BMAT.fig,Math.max(1,np));
  [B.mShield,B.mSpear].forEach(m=>{m.frustumCulled=false;m.setMatrixAt(0,ZERO);m.setColorAt(0,_C.set('#6b5a44'));B.scene.add(m);});
  let si=0,spi=0;
  const fe=clamp(ep(),0,4);B.animL=figAnimAttr(FIGGEO.limb,nb);B.animH=figAnimAttr(FIGGEO.horse,nh);figAnimAttr(FIGGEO.body,nb);figAnimAttr(FIGGEO.gun,na);figAnimAttr(FIGGEO.engine,na);
  B.mBody=new THREE.InstancedMesh(FIGGEO.body,FIGMATB,nb);B.mLimb=new THREE.InstancedMesh(FIGGEO.limb,FIGMAT,nb);B.mHead=new THREE.InstancedMesh(FIGGEO.helm[fe],BMAT.fig,nb);B.mHorse=new THREE.InstancedMesh(FIGGEO.horse,FIGMAT,Math.max(1,nh));B.mGun=new THREE.InstancedMesh(fe>=3?FIGGEO.gun:FIGGEO.engine,FIGMAT,Math.max(1,na));
  B.animE=figAnimAttr(FIGGEO.eleph,ne);B.mEle=new THREE.InstancedMesh(FIGGEO.eleph,FIGMAT,Math.max(1,ne));B.mEle.frustumCulled=false;B.mEle.setMatrixAt(0,ZERO);B.mEle.setColorAt(0,_C.set('#ffffff'));B.scene.add(B.mEle);let ei=0;B.animC=figAnimAttr(FIGGEO.chariot,nc);B.mChr=new THREE.InstancedMesh(FIGGEO.chariot,FIGMAT,Math.max(1,nc));B.mChr.frustumCulled=false;B.mChr.setMatrixAt(0,ZERO);B.mChr.setColorAt(0,_C.set('#ffffff'));B.scene.add(B.mChr);let ci=0;B.animK=figAnimAttr(FIGGEO.camel,nk);B.mCam=new THREE.InstancedMesh(FIGGEO.camel,FIGMAT,Math.max(1,nk));B.mCam.frustumCulled=false;B.mCam.setMatrixAt(0,ZERO);B.mCam.setColorAt(0,_C.set('#ffffff'));B.scene.add(B.mCam);let ki=0;
  [B.mBody,B.mLimb,B.mHead,B.mHorse,B.mGun].forEach(m=>{m.frustumCulled=false;B.scene.add(m);});B.mGun.setMatrixAt(0,ZERO);B.mGun.setColorAt(0,_C.set('#ffffff'));
  B.mShadow=new THREE.InstancedMesh(FIELDGEO.shadow,SHADOWMAT,nb);B.mShadow.frustumCulled=false;B.mShadow.renderOrder=1;B.scene.add(B.mShadow);
  {const L=B.mLimb,SHD=B.mShadow,base=THREE.InstancedMesh.prototype.setMatrixAt,e=new THREE.Matrix4();B.mBody.setMatrixAt=function(i,m){base.call(this,i,m);base.call(L,i,m);const E=m.elements;
    if(E[0]===0&&E[5]===0&&E[10]===0)base.call(SHD,i,ZERO);else{const x=E[12],z=E[14];e.makeTranslation(x,gh(x,z)+0.04,z);base.call(SHD,i,e);}};}
  let gi=0,nsw=0,nbw=0;for(const u of B.units){u.wpn=u.role==='sword'||u.role==='cav'?'sword':u.role==='missile'&&!u.spearLen?'bow':null;if(u.wpn==='sword')nsw+=u.nfig;else if(u.wpn==='bow')nbw+=u.nfig;}
  figAnimAttr(WPNGEO.sword,nsw);figAnimAttr(WPNGEO.bow,nbw);
  B.mSword=new THREE.InstancedMesh(WPNGEO.sword,FIGMAT,Math.max(1,nsw));B.mBow=new THREE.InstancedMesh(WPNGEO.bow,FIGMAT,Math.max(1,nbw));
  [B.mSword,B.mBow].forEach(m=>{m.frustumCulled=false;for(let i=0;i<m.count;i++){m.setMatrixAt(i,ZERO);m.setColorAt(i,_C.set('#ffffff'));}B.scene.add(m);});let swi=0,bwi=0;B.fall=[];
  const skin=new THREE.Color('#d6ad84');let bi=0,hi=0;
  B.mHorse.setMatrixAt(0,ZERO);B.mHorse.setColorAt(0,skin);
  {B.gearM={};B.gearOf=new Int32Array(nb).fill(-1);B.gearT=[];const cnt={};for(const u of B.units){u.gear=u.role==='art'?null:gearOf(u.f);if(u.gear)cnt[u.gear]=(cnt[u.gear]||0)+u.nfig;}
   for(const t in cnt){figAnimAttr(FIGGEO.gear[t],cnt[t]);const m=new THREE.InstancedMesh(FIGGEO.gear[t],FIGMAT,cnt[t]);m.frustumCulled=false;for(let i=0;i<cnt[t];i++){m.setMatrixAt(i,ZERO);m.setColorAt(i,_C.set('#ffffff'));}B.scene.add(m);B.gearM[t]={m,n:0};}
   const H=B.mHead,orig=H.setMatrixAt.bind(H);H.setMatrixAt=(i,M)=>{const q=B.gearOf[i];if(q>=0){const G=B.gearT[i];G.m.setMatrixAt(q,M);orig(i,ZERO);}else orig(i,M);};}
  for(const u of B.units){
    const fc=new THREE.Color(FACTIONS[u.f].color),alive=Math.ceil(u.men/u.ratio);
    for(let k=0;k<u.nfig;k++){
      const g={wi:u.wpn==='sword'?swi++:u.wpn==='bow'?bwi++:-1,bi:bi++,hi:u.role==='cav'&&!u.ele&&!u.chr&&!u.cam?hi++:-1,ei:u.ele?ei++:-1,ci:u.chr?ci++:-1,ki:u.cam?ki++:-1,gi:u.role==='art'?gi++:-1,si:u.shield?si++:-1,pi:u.spearLen?spi++:-1,x:u.x,z:u.z};if(u.gear&&B.gearM[u.gear]){const G=B.gearM[u.gear];B.gearOf[g.bi]=G.n++;B.gearT[g.bi]=G;}
      if(g.si>=0){B.mShield.setColorAt(g.si,_C.copy(fc).multiplyScalar(1.05));B.mShield.setMatrixAt(g.si,ZERO);}
      if(g.pi>=0){B.mSpear.setColorAt(g.pi,_C.set(u.role==='spear'&&ep()<=2?'#7a6448':'#4a4440'));B.mSpear.setMatrixAt(g.pi,ZERO);}
      _C.copy(fc).multiplyScalar(0.85+Math.random()*0.3);if(u.arm)_C.lerp(_HC.set(u.arm>=2?'#b9bec4':'#a8865a'),u.arm>=2?0.35:0.2);B.mBody.setColorAt(g.bi,_C);B.mHead.setColorAt(g.bi,u.arm>=2?_HC.set('#c3c8ce'):u.arm===1?_HC.set('#b08a52'):ep()>=3?_HC.copy(fc).multiplyScalar(0.45):_HC.setHSL(0.07,0.4,0.1+Math.random()*0.12));
      B.mBody.setMatrixAt(g.bi,ZERO);B.mHead.setMatrixAt(g.bi,ZERO);
      if(g.hi>=0){_C.setHSL(0.07,0.35+Math.random()*0.15,0.14+Math.random()*0.2);if(Math.random()<0.15)_C.setHSL(0.08,0.05,0.75);B.mHorse.setColorAt(g.hi,_C);B.mHorse.setMatrixAt(g.hi,ZERO);B.animH.setXY(g.hi,g.hi*1.37,0);}
      if(g.gi>=0){B.mGun.setColorAt(g.gi,_C.set('#ffffff'));B.mGun.setMatrixAt(g.gi,ZERO);}
      if(g.ci>=0){B.mChr.setColorAt(g.ci,_C.set('#ffffff'));B.mChr.setMatrixAt(g.ci,ZERO);B.animC.setXY(g.ci,g.ci*1.3,0);}
      if(g.ki>=0){B.mCam.setColorAt(g.ki,_C.setHSL(0.09,0.3+((g.ki*7)%5)*0.04,0.85+((g.ki*3)%4)*0.05));B.mCam.setMatrixAt(g.ki,ZERO);B.animK.setXY(g.ki,g.ki*1.1,0);}
      if(g.ei>=0){B.mEle.setColorAt(g.ei,_C.setHSL(0.08,0.04,0.9+Math.random()*0.1));B.mEle.setMatrixAt(g.ei,ZERO);B.animE.setXY(g.ei,g.ei*1.7,0);}
      if(g.wi>=0)(u.wpn==='sword'?B.mSword:B.mBow).setMatrixAt(g.wi,ZERO);
      B.mLimb.setColorAt(g.bi,_C.setHSL(0.07,0.25+Math.random()*0.15,0.82+Math.random()*0.18));B.animL.setXY(g.bi,g.bi*0.91,0);
      if(k<alive)u.alive.push(g);
    }
    computeSlots(u);
    const fx=Math.sin(u.th),fz=Math.cos(u.th);
    u.alive.forEach((g,k)=>{const s=u.slots[k];g.x=u.x+fz*s[0]+fx*s[1];g.z=u.z-fx*s[0]+fz*s[1];});
    u.ring=new THREE.Mesh(BGEO.ring,BMAT.sel);u.ring.visible=false;B.scene.add(u.ring);
    u.banner=new THREE.Group();const fl=new THREE.Mesh(FLAGWGEO,flagWave(u.f));fl.position.set(0.5,2.6,0);u.banner.add(new THREE.Mesh(BGEO.pole,MAT.wood),fl);B.scene.add(u.banner);
  }
  try{detBuild(B);}catch(e){console.warn(e);}
  for(const u of B.units)if(u.gen){const G=makeGenModel(u);if(G){u.gm=G;B.scene.add(G.outer);}}
  B.mArrow=new THREE.InstancedMesh(BGEO.arrow,BMAT.arrow,240);B.mArrow.frustumCulled=false;
  for(let i=0;i<240;i++)B.mArrow.setMatrixAt(i,ZERO);B.scene.add(B.mArrow);B.freeArrows=[...Array(240).keys()];
  try{smokeBuild(B);}catch(e){console.warn(e);}
  try{gunBuild(B);}catch(e){console.warn(e);}
  B.marker=new THREE.Mesh(BGEO.ring,BMAT.mark);B.marker.visible=false;B.scene.add(B.marker);
}
