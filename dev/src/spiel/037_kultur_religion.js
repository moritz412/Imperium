/* ===================== KULTUR UND RELIGION ===================== */
const CULT={habescha:{n:['Aksumiten','Aksumiten','Habescha','Habescha','Habescha'],c:'#7a4f86'},
  latein:{n:['Latiner','Romanen','Italiener','Italiener','Italiener'],c:'#c0503a'},griechisch:{n:['Griechen','Rhomäer','Griechen','Griechen','Griechen'],c:'#4a7ac8'},
  punisch:{n:['Punier','Afrikaner','Maghrebiner','Maghrebiner','Maghrebiner'],c:'#8a4aa0'},berber:{n:['Berber','Mauren','Berber','Berber','Berber'],c:'#c89a5a'},
  aegyptisch:{n:['Ägypter','Kopten','Ägypter','Ägypter','Ägypter'],c:'#d8b84a'},semitisch:{n:['Aramäer','Syrer','Araber der Levante','Levantiner','Levantiner'],c:'#a8603a'},
  persisch:{n:['Perser','Perser','Perser','Perser','Perser'],c:'#d07a2a'},kaukasisch:{n:['Kaukasier','Armenier','Georgier','Georgier','Georgier'],c:'#7a8a3a'},
  keltisch:{n:['Kelten','Gallorömer','Franzosen','Franzosen','Franzosen'],c:'#3a9a5a'},iberisch:{n:['Iberer','Hispanier','Spanier','Spanier','Spanier'],c:'#c8783a'},
  germanisch:{n:['Germanen','Germanen','Deutsche','Deutsche','Deutsche'],c:'#5a6a8a'},nordisch:{n:['Nordleute','Skandinavier','Skandinavier','Skandinavier','Skandinavier'],c:'#3a8aa8'},
  britisch:{n:['Britannier','Briten','Engländer','Engländer','Briten'],c:'#a83a4a'},slawisch:{n:['Veneter','Slawen','Slawen','Slawen','Slawen'],c:'#6a4ab0'},
  thrakisch:{n:['Thraker und Illyrer','Balkanvölker','Südslawen','Südslawen','Südslawen'],c:'#8a6a3a'},steppe:{n:['Skythen','Steppenvölker','Kiptschak','Tataren','Tataren'],c:'#a89a4a'},
  arabisch:{n:['Araber','Araber','Araber','Araber','Araber'],c:'#4a9a3a'},afrikanisch:{n:['Afrikaner','Afrikaner','Afrikaner','Afrikaner','Afrikaner'],c:'#9a5a2a'},
  indisch:{n:['Inder','Inder','Inder','Inder','Inder'],c:'#e0903a'},indigen:{n:['Indigene Völker','Indigene Völker','Indigene Völker','Indigene Völker','Indigene Völker'],c:'#3aa89a'},
};
Object.assign(CULT,{chinesisch:{n:['Huaxia','Han-Chinesen','Han-Chinesen','Chinesen','Chinesen'],c:'#d8a52a'},japanisch:{n:['Wa','Yamato','Japaner','Japaner','Japaner'],c:'#d84a5a'},
  koreanisch:{n:['Ye-Maek','Koreaner','Koreaner','Koreaner','Koreaner'],c:'#3a6ac8'},suedostasiatisch:{n:['Mon-Khmer und Austronesier','Mon-Khmer und Malaien','Khmer, Thai, Viet und Malaien','Südostasiaten','Südostasiaten'],c:'#3a9a7a'}});
const REG_CULT={swahili:'afrikanisch',simbabwe:'afrikanisch',seen:'afrikanisch',madagaskar:'afrikanisch',it_mitte:'latein',it_sued:'latein',inseln:'latein',it_nord:'keltisch',africa:'punisch',maur:'berber',sahara:'berber',aegypten:'aegyptisch',levante:'semitisch',mesopotamien:'semitisch',
  persien:'persisch',chorasan:'persisch',afghanistan:'persisch',hellas:'griechisch',makedonien:'griechisch',kleinasien:'griechisch',anatolien:'griechisch',kaukasus:'kaukasisch',
  gallien_mitte:'keltisch',gallien_nord:'keltisch',gallien_sued:'keltisch',pannonien:'keltisch',britannien:'britisch',hibernia:'britisch',hisp_ost:'iberisch',hisp_sued:'iberisch',hisp_west:'iberisch',
  germ_ost:'germanisch',germ_west:'germanisch',skandinavien:'nordisch',weichsel:'slawisch',rus:'slawisch',baltikum:'slawisch',dakien:'thrakisch',illyrien:'thrakisch',steppe:'steppe',wolga:'steppe',
  arabien:'arabisch',jemen:'arabisch',sahel_w:'afrikanisch',sahel_o:'afrikanisch',nubien:'afrikanisch',abessinien:'afrikanisch',indus:'indisch',hindustan:'indisch',bengalen_r:'indisch',dekkan_r:'indisch',gujarat_r:'indisch'};
Object.assign(REG_CULT,{cn_nord:'chinesisch',cn_west:'chinesisch',cn_mitte:'chinesisch',cn_sued:'chinesisch',mandschurei:'chinesisch',korea:'koreanisch',
  jp_west:'japanisch',jp_mitte:'japanisch',jp_ost:'japanisch',mongolei:'steppe',tarim:'steppe',sea_fest:'suedostasiatisch',sea_insel:'suedostasiatisch'});
const RELIG={pantheon:{n:'Götter Roms und Griechenlands',c:'#d9b45a'},baal:{n:'Semitische Götter',c:'#b0603a'},druiden:{n:'Druidenglaube',c:'#5a9a4a'},germ:{n:'Germanische Götter',c:'#6a7a9a'},
  tengri:{n:'Tengrismus',c:'#9a8a5a'},zoro:{n:'Zoroastrismus',c:'#d07a2a'},aegypt:{n:'Götter Ägyptens',c:'#c8a83a'},natur:{n:'Naturreligion',c:'#7a9a6a'},hindu:{n:'Hinduismus',c:'#e08a3a'},
  christ:{n:'Christentum',c:'#c8463a'},tewahedo:{n:'Tewahedo-Kirche',c:'#8a4a9a'},ortho:{n:'Orthodoxe Kirche',c:'#8a6ac0'},islam:{n:'Islam',c:'#3a9a5a'},evang:{n:'Protestantismus',c:'#4a7ac8'}};
Object.assign(RELIG,{buddh:{n:'Buddhismus',c:'#e8c040'},konfuz:{n:'Konfuzianismus und Ahnenkult',c:'#4a8a9a'},shinto:{n:'Shintō',c:'#d05a7a'}});
Object.assign(RELIG,{meso:{n:'Aztekische Götter',c:'#c0306a'},maya:{n:'Maya-Götter',c:'#2a9a8a'},inti:{n:'Inti-Kult',c:'#e0a020'}});
Object.assign(RELIG,{sikh:{n:'Sikhismus',c:'#e07a1a'}});
const relName=r=>r==='christ'&&ep()>=3?'Katholische Kirche':RELIG[r]?RELIG[r].n:'–';
const CUL_REL0={latein:'pantheon',griechisch:'pantheon',punisch:'baal',berber:'natur',aegyptisch:'aegypt',semitisch:'baal',persisch:'zoro',kaukasisch:'zoro',keltisch:'druiden',iberisch:'druiden',
  germanisch:'germ',nordisch:'germ',britisch:'druiden',slawisch:'germ',thrakisch:'druiden',steppe:'tengri',arabisch:'baal',afrikanisch:'natur',indisch:'hindu',indigen:'natur',habescha:'natur'};
Object.assign(CUL_REL0,{chinesisch:'konfuz',koreanisch:'konfuz',japanisch:'shinto',suedostasiatisch:'hindu'});
const OAS_RC={k:'konfuz',b:'buddh',s:'shinto',t:'tengri',h:'hindu',i:'islam',n:'natur',c:'christ'};
const OAS_REL={zhili:'kkkkk',shandong:'kkkkk',henan:'kkkkk',shanxi:'kbbkk',guanzhong:'kkkkk',hexi:'bbbbb',amdo:'bbbbb',sichuan:'kkbkk',yunnan:'nnbbb',
 hubei:'kkkkk',jiangnan:'kbbkk',zhejiang:'bbbkk',jiangxi:'kkbkk',hunan:'kkkkk',fujian:'kkbkk',lingnan:'nkbkk',guangxi:'nnnkk',liaodong:'kkbkk',mandschurei:'nnbnn',formosa:'nnnnk',
 pjongan:'nbbkk',hamgyong:'nnbkk',hanseong:'nbbkk',gongju:'nbbkk',gyeongju:'nnbkk',jeolla:'nbbkk',
 hakata:'ssbbb',satsuma:'sssbs',shikoku:'ssbbb',chugoku:'sssbs',kinai:'ssbbb',owari:'sssbs',hokuriku:'ssbbb',kanto:'sssbb',mutsu:'ssbbs',ezo:'nnnnn',
 orchon:'ttttb',onon:'ttttb',selenge:'ttttb',shangdu:'ttttb',hulunbuir:'ttttb',khovd:'ttttb',dsungarei:'ttbib',turfan:'bbbii',
 daiviet:'nbbkk',champa:'hhhhi',angkor:'hhhbb',ayutthaya:'hhhbb',sukhothai:'bbbbb',lanxang:'nnnbb',pagan:'bbbbb',pegu:'bbbbb',
 malakka:'hhhii',srivijaya:'hhbii',aceh:'hhhii',majapahit:'hhhhi',sunda:'hhhhi',brunei:'hhhii',luzon:'nnnic',molukken:'nnnii'};
// Historische Glaubenswellen je Epoche: [Kulturen, Religion, Anteil]
const REL_TIDE={1:[[['habescha'],'tewahedo',0.95],[['latein','griechisch','aegyptisch','semitisch','punisch','keltisch','iberisch','thrakisch','kaukasisch','britisch'],'christ',0.75]],
  2:[[['arabisch','semitisch','aegyptisch','persisch','berber','punisch'],'islam',0.85],[['griechisch','slawisch','thrakisch','kaukasisch'],'ortho',0.8],[['latein','keltisch','iberisch','germanisch','nordisch','britisch'],'christ',0.9],[['steppe'],'islam',0.4],[['indisch'],'islam',0.15],[['afrikanisch'],'islam',0.35]],
  3:[[['germanisch'],'evang',0.5],[['nordisch','britisch'],'evang',0.85],[['slawisch'],'christ',0.25]],4:[]};
const HAB_P=new Set(['dahlak','aksum','adulis','hamasien','keren','akordat','amhara','schoa']);
function cultOfProv(i){const d=PROV_DEF[i];if(HAB_P.has(d.id))return'habescha';if(REG_CULT[d.reg])return REG_CULT[d.reg];if(d.lon<-30)return'indigen';if(d.lon>61)return'indisch';return d.lat>50?'slawisch':'semitisch';}
function relFor(i,cul,e){{const O=OAS_REL[PROV_DEF[i].id];if(O)return OAS_RC[O[Math.min(4,e)]];}if(cul==='indigen'&&AM_REL[PROV_DEF[i].id])return AM_REL[PROV_DEF[i].id];let r=CUL_REL0[cul]||'natur';for(let k=1;k<=e;k++)for(const[cs,rel,pr]of REL_TIDE[k]||[])if(cs.includes(cul)&&hash(i*1.37+k,4.1)<pr){if(rel==='evang'&&r!=='christ')continue;r=rel;}return r;}
function initFaith(s,force){const e=s.epoch||0;s.prov.forEach((P,i)=>{if(force||!P.cul){P.cul=cultOfProv(i);P.rel=relFor(i,P.cul,e);P.cp=0;P.rp=0;}});if(force)s.amRel=1;else try{amRelFix(s);}catch(er){console.warn('Glaube Amerika',er);}}
function religionTide(e){for(let i=0;i<S.prov.length;i++){const P=S.prov[i];{const O=OAS_REL[PROV_DEF[i].id];if(O){const r=OAS_RC[O[Math.min(4,e)]];if(P.rel!==r&&Math.random()<0.85){P.rel=r;P.rp=0;}continue;}}for(const[cs,rel,pr]of REL_TIDE[e]||[])if(cs.includes(P.cul)&&hash(i*1.37+e,4.1)<pr){if(rel==='evang'&&P.rel!=='christ')continue;if(P.rel===rel)continue;if(['christ','ortho','islam','evang'].includes(P.rel)&&rel!=='evang'&&Math.random()<0.6)continue;P.rel=rel;P.rp=0;}}}
let CAPC={},CAPT=-1;function capC(f){if(CAPT!==S.turn){CAPC={};CAPT=S.turn;}if(!(f in CAPC))CAPC[f]=capitalOf(f);return CAPC[f];}
function faithReset(){CAPC={};}
// Reichskultur stabil: Volk (culO/PEOPLE_CUL) zuerst, sonst gespeicherte F.cul (Mehrheit der Provinzen, Hauptstadt doppelt).
// Sie wechselt nur, wenn eine andere Kultur 20 Runden lang mindestens 60 % der Provinzen stellt (culRound) – nicht durch Hauptstadtverlegung.
function culMaj(f,share){const own=provsOf(f);if(!own.length)return share?null:null;const c=capC(f),cnt={};let n=0;for(const pi of own){const k=S.prov[pi].cul;if(!k)continue;const w=pi===c?2:1;cnt[k]=(cnt[k]||0)+w;n+=w;}let best=null,bv=0;for(const k in cnt)if(cnt[k]>bv){bv=cnt[k];best=k;}return share?(best?{k:best,s:bv/Math.max(1,n)}:null):best;}
// Heimatkultur eines Volks aus den Regionen, in denen es als Nachfolger vorgesehen ist (REG[g].p)
let PID_CUL=null;function pidCul(pid){if(!pid)return null;if(!PID_CUL){PID_CUL={};const T={};for(const g in REG){const R=REG[g];if(!R||!R.p||!R.provs||!R.provs.length)continue;let c=null;{const m={};for(const pi of R.provs){const k=cultOfProv(pi);m[k]=(m[k]||0)+1;}let v=0;for(const k in m)if(m[k]>v){v=m[k];c=k;}}if(!c)continue;for(const L of R.p)for(const id of (L||[])){(T[id]=T[id]||{})[c]=(T[id][c]||0)+1;}}
  for(const id in T){let b=null,v=0;for(const c in T[id])if(T[id][c]>v){v=T[id][c];b=c;}PID_CUL[id]=b;}}return PID_CUL[pid]||null;}
Object.assign(PEOPLE_CUL,{kusch:'afrikanisch',sonni:'afrikanisch',mossi_r:'afrikanisch',hausa_s:'afrikanisch'});// Geschichten Kusch und Songhai
function facCul(f){const F=S&&S.fac&&S.fac[f];if(!F)return null;if(F.culO)return F.culO;{const pc=PEOPLE_CUL[F.people]||pidCul(F.people);if(pc)return pc;}if(F.cul)return F.cul;const m=culMaj(f);if(m)F.cul=m;return m;}
// Staatsglaube eigenes Feld F.rel (Start: Glaube der Hauptstadt); wechselt nur bewusst (Glauben annehmen, Reformation, KI bei klarer Mehrheit)
function facRel(f){const F=S&&S.fac&&S.fac[f];if(!F)return null;if(F.rel)return F.rel;const own=provsOf(f);if(!own.length)return null;const c=capC(f),cnt={};for(const pi of own){const r=S.prov[pi].rel;if(r)cnt[r]=(cnt[r]||0)+(pi===c?2:1);}let r=null,v=0;for(const k in cnt)if(cnt[k]>v){v=cnt[k];r=k;}if(r)F.rel=r;return r;}
function relShares(f){const own=provsOf(f),cnt={};for(const pi of own){const r=S.prov[pi].rel;if(r)cnt[r]=(cnt[r]||0)+1;}const n=Math.max(1,own.length);return Object.keys(cnt).map(k=>[k,cnt[k]/n]).sort((a,b)=>b[1]-a[1]);}
function setStateRel(f,r,why){const F=S.fac[f];if(!F||!r||F.rel===r)return false;const old=F.rel;F.rel=r;F.relT=S.turn;S.relSw=(S.relSw||0)+1;try{for(const x of rivals(f)){const d=S.dip[dkey(f,x)];if(d&&d.gb&&facRel(x)!==r)endGB(f,x,'Glaubenswechsel');}}catch(e){}const c=capitalOf(f);if(c!=null&&S.prov[c].rel!==r){S.prov[c].rel=r;S.prov[c].rp=0;}
  if(f===S.player){addLog(`Neuer Staatsglaube: ${relName(r)}${why?' ('+why+')':''}.`,true,'info');try{chronAdd('faith',`Neuer Staatsglaube: ${relName(r)}`);}catch(e){}}try{if(typeof kirOn==='function'&&old&&KATH(old)&&!KATH(r)){F.piety=Math.max(0,(F.piety||50)-20);}}catch(e){}return true;}
// Glauben annehmen: mindestens 40 % der Provinzen, Ordnung −2 für 10 Runden, Abklingzeit 25 Runden
function canAdoptRel(f,r){const F=S.fac[f];if(!F||F.rel===r)return{ok:false,why:'Ist schon Staatsglaube'};if(F.relT!=null&&S.turn<F.relT+25)return{ok:false,why:`Erst wieder ab Runde ${F.relT+25}`};const sh=(relShares(f).find(x=>x[0]===r)||[r,0])[1];if(sh<0.4)return{ok:false,why:`Nur ${Math.round(sh*100)} % deiner Provinzen (mindestens 40 %)`};return{ok:true,sh};}
function adoptRel(f,r){const c=canAdoptRel(f,r);if(!c.ok)return false;setStateRel(f,r,'Glaubenswechsel');addMod(f,'order',-2,10,'Glaubenswechsel');return true;}
// Toleranzpolitik: 0 Verfolgung, 1 Duldung (Standard), 2 Toleranz
const TOL=[{n:'Verfolgung',d:'Bekehrung ×1,6 · fremder Glaube Ordnung −2,5 je Provinz (mit Tempel −1,5) · Klerus +0,3 und Bürger −0,3 je Runde · Kirchengunst +0,3 je Runde · Reiche, deren Glaubensbrüder bei dir leben: Beziehung −6'},{n:'Duldung',d:'Bekehrung ×1 · fremder Glaube Ordnung −2 je Provinz (mit Tempel −1)'},{n:'Toleranz',d:'Bekehrung ×0,5 · fremder Glaube Ordnung −0,8 je Provinz (mit Tempel −0,4) · Steuern +5 % · Bürger +0,3 und Klerus −0,3 je Runde · Kirchengunst −0,3 je Runde'}];
function tolOf(f){const F=S.fac[f];return F&&F.tol!=null?F.tol:1;}
// Gotteshäuser je Glaube: kleine eigene Wirkung (Ordnung/Steuern/Forschung)
function templeRelFx(pi){const P=S.prov[pi],lv=bLv(P,'temple');if(!lv)return null;const f=P.owner,r=facRel(f);if(!r)return null;
  if(r==='islam')return{tax:0.04*lv,n:'Moschee und Basar'};if(r==='hindu')return{tax:0.02*lv,ord:0.3*lv,n:'Tempelfeste'};if(r==='zoro')return{ord:0.5*lv,n:'Heiliges Feuer'};
  if(['christ','ortho','evang','tewahedo'].includes(r))return{rp:0.3*lv,n:'Kirchenschule'};
  if(r==='buddh')return{rp:0.2*lv,ord:0.3*lv,n:'Kloster und Lehre'};if(r==='konfuz')return{tax:0.02*lv,rp:0.2*lv,n:'Ahnentempel und Akademie'};if(r==='shinto')return{ord:0.5*lv,n:'Schrein der Kami'};
  if(r==='meso')return{ord:0.4*lv,n:'Großer Tempel'};if(r==='maya')return{rp:0.3*lv,n:'Tempel der Sternkundigen'};if(r==='inti')return{tax:0.03*lv,n:'Sonnentempel'};if(P.cul&&P.cul===facCul(f))return{ord:0.5*lv,n:'Heiligtum der Ahnen'};return null;}
// Heilige Stätten: Pilgergold für Halter des passenden Glaubens; fremde Besetzung erzürnt Glaubensbrüder
const HOLY_REL=Object.fromEntries(Object.entries(HOLY_SITES).map(([k,v])=>[k,v.rel]));
function pilgrimGold(f){const r=facRel(f);if(!r)return 0;let v=0;for(const id in HOLY_REL){const i=PI[id];if(i==null||!isAct(i)||S.prov[i].owner!==f)continue;if(HOLY_REL[id].includes(r))v+=8*EPOCH_INC[ep()];}return Math.round(v);}
function relRound(){if(!S)return;try{gbRound();}catch(e){console.warn('Glaubensbund',e);}S.holyOwn=S.holyOwn||{};
  for(const id in HOLY_REL){const i=PI[id];if(i==null)continue;const o=S.prov[i].owner,was=S.holyOwn[id];S.holyOwn[id]=o;if(was===undefined||was===o||o==='frei'||!S.fac[o])continue;const ro=facRel(o);if(HOLY_REL[id].includes(ro))continue;
    for(const x of PLAYABLE){if(x===o||!alive(x)||!HOLY_REL[id].includes(facRel(x)))continue;try{relAdd(x,o,-(15),'Heilige Stätte in fremder Hand');}catch(e){}}if(o===S.player||PLAYABLE.some(x=>x===S.player&&HOLY_REL[id].includes(facRel(x))))addLog(`${PROV_DEF[i].name}, eine heilige Stätte, ist in der Hand von ${FACTIONS[o].name}. Alle Gläubigen sind empört.`,true,'bad');}
  for(const f of PLAYABLE){const F=S.fac[f];if(!F)continue;if(!alive(f)){delete F.cul;delete F.culK;delete F.rel;continue;}
    // Kulturwechsel nur bei dauerhafter Mehrheit
    if(!F.culO&&!PEOPLE_CUL[F.people]&&!pidCul(F.people)){const m=culMaj(f,true);if(m&&F.cul&&m.k!==F.cul&&m.s>=0.6){F.culK=(F.culK||0)+1;if(F.culK>=20){const o=F.cul;F.cul=m.k;F.culK=0;if(f===S.player)addLog(`Dein Reich hat die Kultur gewechselt: Die Mehrheit deiner Untertanen gehört jetzt zur Kultur ${CULT[m.k]?CULT[m.k].n[ep()]:m.k}.`,true,'info');}}else F.culK=0;}
    // KI: klarer Mehrheitsglaube wird angenommen, Toleranz vorsichtig
    if(!isHumanP(f)&&!(S.scen&&f===S.player)){const sh=relShares(f),top=sh[0];if(top&&top[0]!==F.rel&&top[1]>=0.6&&(F.relT==null||S.turn>=F.relT+25)&&!(F.rel&&KATH(F.rel)&&top[0]==='evang'&&Math.random()<0.5))setStateRel(f,top[0]);
      if(S.turn%10===0){const foreign=1-((sh.find(x=>x[0]===F.rel)||[0,1])[1]);F.tol=foreign>=0.35?2:foreign>=0.1?1:(KATH(F.rel)&&ep()===2&&Math.random()<0.3?0:1);}}
    // Toleranz wirkt auf Stände und Kirchengunst
    const t=tolOf(f);if(t!==1){try{if(polOn(f)){const P=polOf(f);if(t===0){P.klerus=Math.min(100,P.klerus+0.3);P.buerger=Math.max(0,P.buerger-0.3);}else{P.buerger=Math.min(100,P.buerger+0.3);P.klerus=Math.max(0,P.klerus-0.3);}}}catch(e){}
      try{if(kirOn(f))F.piety=clamp((F.piety==null?50:F.piety)+(t===0?0.3:-0.3),0,100);}catch(e){}}}}
function relHtml(f){const F=S.fac[f],r=facRel(f),sh=relShares(f),t=tolOf(f),pg=pilgrimGold(f);
  let h=`<h3>Staatsglaube</h3><p><b>${esc(relName(r))}</b>${F.relT!=null?` · angenommen in Runde ${F.relT}`:''}${pg?` · Pilgergold +${pg} je Runde`:''}</p>`;
  h+=`<div class="relbar">${sh.map(([k,v])=>`<i style="width:${(v*100).toFixed(1)}%;background:${RELIG[k]?RELIG[k].c:'#888'}" title="${esc(relName(k))} ${Math.round(v*100)} %"></i>`).join('')}</div><ul class="log">${sh.map(([k,v])=>{const c=k===r?null:canAdoptRel(f,k);return`<li><span style="color:${RELIG[k]?RELIG[k].c:'#888'}">●</span> ${esc(relName(k))}: ${Math.round(v*100)} %${k===r?' · Staatsglaube':c&&c.ok?` <button class="btn" data-adoptrel="${k}">Annehmen</button>`:''}</li>`;}).join('')}</ul>`;
  h+=`<p class="note">Glauben annehmen geht, wenn mindestens 40 % deiner Provinzen ihm folgen. Kostet Ordnung −2 für 10 Runden, danach 25 Runden Pause.</p>`;
  {const ct=canTol(f),fs=1-((sh.find(x=>x[0]===r)||[0,0])[1]);h+=`<h3>Glaubenspolitik</h3><div class="seg" id="tolSeg">${TOL.map((x,i)=>`<button data-tol="${i}" class="${i===t?'on':''}"${i!==t&&!ct?' disabled':''}>${x.n}</button>`).join('')}</div><p class="note"><b>${esc(TOL[t].n)}:</b> ${esc(TOL[t].d)}. Andersgläubige im Reich: ${Math.round(fs*100)} %.${ct?' Ein Wechsel ist danach 10 Runden lang gesperrt.':` Wechsel wieder ab Runde ${S.fac[f].tolT+10}.`}</p>`;}
  {const conv=provsOf(f).filter(pi=>convInfo(pi)).sort((a,b)=>(S.prov[b].rp||0)-(S.prov[a].rp||0));if(conv.length)h+=`<h3>Bekehrung</h3><ul class="log">${conv.slice(0,8).map(pi=>{const c=convInfo(pi),P=S.prov[pi];return`<li><span style="color:${RELIG[P.rel].c}">●</span> ${esc(PROV_DEF[pi].name)}: ${esc(relName(P.rel))} · ${Math.round(P.rp||0)} % · ${fmtNum(c.v)} je Runde · ~${c.left} R.${P.b.temple?'':' · kein Tempel'}</li>`;}).join('')}${conv.length>8?`<li class="muted">… und ${conv.length-8} weitere</li>`:''}</ul>`;}
  h+=`<div class="row" style="margin:6px 0"><button class="btn" data-relmap="1">Religionskarte zeigen</button></div>`;
  h+=holyListHtml(f)+headHtml(f)+hwHtml(f);
  return h;}
function relBind(d,f){d.querySelectorAll('[data-adoptrel]').forEach(b=>b.onclick=()=>confirmAct(`${relName(b.dataset.adoptrel)} als Staatsglauben annehmen?`,'Ordnung −2 für 10 Runden. Provinzen deines bisherigen Glaubens gelten danach als fremd.','Glauben wechseln',()=>{if(adoptRel(f,b.dataset.adoptrel)){AUDIO.sfx('horn');refresh();}openHof('kir');},()=>openHof('kir')));
  d.querySelectorAll('[data-tol]').forEach(b=>b.onclick=()=>{const F=S.fac[f],v=+b.dataset.tol;if(v===tolOf(f)||!canTol(f))return;F.tol=v;F.tolT=S.turn;AUDIO.sfx('click');refresh();openHof('kir');});
  d.querySelectorAll('[data-relmap]').forEach(b=>b.onclick=()=>{closeModal();setMapMode('rel');});}
function faithParts(pi){const P=S.prov[pi],f=P.owner,o=[];if(f==='frei'||f==='horde')return o;
  if(P.cul&&P.cul!==facCul(f)&&!(fiefOn(pi)&&satrapOf(f)))o.push(['Fremde Kultur',-1.5]);if(P.rel&&P.rel!==facRel(f)){const t=tolOf(f);o.push(['Fremder Glaube'+(t===0?' (Verfolgung)':t===2?' (Toleranz)':''),t===0?(P.b.temple?-1.5:-2.5):t===2?(P.b.temple?-0.4:-0.8):(P.b.temple?-1:-2)]);}{const x=templeRelFx(pi);if(x&&x.ord)o.push([x.n,Math.round(x.ord*10)/10]);}return o;}
function faithRound(){for(let i=0;i<S.prov.length;i++){const P=S.prov[i],f=P.owner;if(f==='frei'||f==='horde'||!isAct(i))continue;const fc=facCul(f),fr=facRel(f);
  if(fc&&P.cul!==fc){P.cp=(P.cp||0)+(0.8+0.6*(P.tier||0)+0.4*(P.b.library||0)+0.3*(P.b.temple||0)+0.5*(P.b.weisheit||0)+[0,0.5,0.8,1.2][P.b.festplatz||0])*(hasTech(f,'citizenship')?1.5:1);
    if(P.cp>=100){P.cul=fc;P.cp=0;if(f===S.player)addLog(`${PROV_DEF[i].name} hat die Kultur der ${CULT[fc].n[ep()]} angenommen.`,true,'good');}}else P.cp=0;
  if(P.mon&&(P.mon.u<=S.turn||P.mon.f!==f))P.mon=null;
  if(fr&&P.rel!==fr){const ci=convInfo(i);P.rp=(P.rp||0)+(ci?ci.v:0);if(P.rp>=100){P.rel=fr;P.rp=0;P.mon=null;if(f===S.player)addLog(`${PROV_DEF[i].name} bekennt sich nun zum Glauben: ${relName(fr)}.`,true,'good');}}else P.rp=0;}
}
function faithHtml(pi){const P=S.prov[pi];if(!P.cul)return'';const f=P.owner,fc=f!=='frei'?facCul(f):null,fr=f!=='frei'?facRel(f):null;
  const hsid=PROV_DEF[pi].id,HS=HOLY_SITES[hsid];let h=(HS?sysImg('hs_'+hsid)+`<p class="note" style="margin:4px 0">✦ Heilige Stätte ${esc(HS.n)}</p>`:'')+`<div class="faith"><span><i style="background:${CULT[P.cul].c}"></i>${CULT[P.cul].n[ep()]}</span><span><i style="background:${RELIG[P.rel].c}"></i>${relName(P.rel)}</span></div>`;
  if(f===S.player){const n=[];if(fc&&P.cul!==fc)n.push(`Angleichung an ${CULT[fc]?'die '+vmName(fc):'deine Kultur'} ${Math.round(P.cp||0)} %`);if(n.length)h+=`<p class="note" style="margin:4px 0 0">${n.join(' · ')}</p>`;if(fr&&P.rel!==fr)h+=convHtml(pi);}
  return h;}

/* ===================== GLAUBE UND DIPLOMATIE (Paket 1+2) ===================== */
// Glaubensfamilien und Rivalen: mild (etwa ±15), nur bei Kontakt
const REL_FAM={christ:'chr',ortho:'chr',evang:'chr',tewahedo:'chr',buddh:'asia',konfuz:'asia',shinto:'asia',pantheon:'alt',baal:'alt',aegypt:'alt',druiden:'alt',germ:'alt',meso:'meso',maya:'meso'};
const CHR=['christ','ortho','evang','tewahedo'];
function relRival(a,b){if(!a||!b||a===b)return false;const e=ep();
  if(e>=2&&e<=3&&((CHR.includes(a)&&b==='islam')||(CHR.includes(b)&&a==='islam')))return'Glaubensfeinde';
  if(e===3&&!(S&&S.relFr)&&((a==='christ'&&b==='evang')||(a==='evang'&&b==='christ')))return'Konfessionsstreit';
  if(e>=2&&e<=3&&((a==='islam'&&b==='hindu')||(a==='hindu'&&b==='islam')))return'Glaubensfeinde';
  return false;}
function relGap(a,b){if(!a||!b)return null;if(a===b)return['Gleicher Glaube',14];if(S&&S.relFr&&ep()===3&&((a==='christ'&&b==='evang')||(a==='evang'&&b==='christ')))return['Konfessionen im Frieden',-2];const rv=relRival(a,b);if(rv)return[rv,rv==='Konfessionsstreit'?-8:-10];
  if(ep()>=2&&((a==='christ'&&b==='ortho')||(a==='ortho'&&b==='christ')))return['Kirchenspaltung',-4];
  const fa=REL_FAM[a],fb=REL_FAM[b];if(fa&&fa===fb)return[fa==='chr'?'Verwandter Glaube':fa==='asia'?'Verwandte Lehren':fa==='meso'?'Verwandte Götter':'Alte Götter',fa==='alt'||fa==='meso'?2:4];
  return['Fremder Glaube',-8];}
// Welche Glaubensrichtungen leben in einem Reich (für „verfolgt Glaubensbrüder“), einmal je Runde berechnet
let RSET={},RSET_T=-1;function relSetOf(f){if(RSET_T!==S.turn){RSET={};RSET_T=S.turn;}if(!RSET[f]){const s=new Set();for(const pi of provsOf(f)){const r=S.prov[pi].rel;if(r)s.add(r);}RSET[f]=s;}return RSET[f];}
function persecutes(b,a){const ra=facRel(a),rb=facRel(b);return!!(ra&&rb&&ra!==rb&&tolOf(b)===0&&relSetOf(b).has(ra));}
let RLIVE=null,RLIVE_T=-1;function relLive(r){if(RLIVE_T!==S.turn){RLIVE=new Set();for(const P of S.prov)if(P.rel)RLIVE.add(P.rel);for(const f in S.fac){const F=S.fac[f];if(F&&F.rel&&alive(f))RLIVE.add(F.rel);}RLIVE_T=S.turn;}return RLIVE.has(r);}
function holyLive(id){return HOLY_SITES[id].rel.some(relLive);}
function holyFor(id,r){const H=HOLY_SITES[id];return!!(H&&r&&H.rel.includes(r));}
// Bekehrung: Rate je Runde mit Aufschlüsselung (Grundwert, Gotteshäuser, Glaubenspolitik, Mission)
function convInfo(pi){const P=S.prov[pi],f=P.owner;if(f==='frei'||f==='horde'||!S.fac[f])return null;const fr=facRel(f);if(!fr||!P.rel||P.rel===fr)return null;
  const L=[['Grundwert',0.6]],tl=P.b.temple||0;if(tl)L.push([bNameP(P,'temple'),1.6*tl+(fr==='islam'?0.4*tl:0)]);
  if(P.b.weisheit)L.push([bNameP(P,'weisheit'),0.8*P.b.weisheit]);if(P.b.felskirche)L.push([bNameP(P,'felskirche'),1.2*P.b.felskirche]);if(P.b.lehmmoschee)L.push([bNameP(P,'lehmmoschee'),0.8*P.b.lehmmoschee]);
  const t=tolOf(f),tk=[1.6,1,0.5][t],base=L.reduce((s,x)=>s+x[1],0)*tk;const M=P.mon&&P.mon.f===f&&P.mon.u>S.turn?P.mon:null;const v=base+(M?M.v:0);
  return{L,t,tk,base,M,v,left:Math.max(1,Math.ceil((100-(P.rp||0))/Math.max(0.01,v))),fr};}
function convWords(r){return CHR.includes(r)?{force:'Die Taufe erzwingen',miss:'Mönche schicken',who:'Mönche'}:r==='islam'?{force:'Die Bekehrung erzwingen',miss:'Gelehrte und Prediger schicken',who:'Prediger'}:r==='buddh'?{force:'Die Lehre aufzwingen',miss:'Mönche schicken',who:'Mönche'}:{force:'Den Kult aufzwingen',miss:'Priester schicken',who:'Priester'};}
function convHtml(pi){const P=S.prov[pi],ci=convInfo(pi);if(!ci)return'';const n=x=>fmtNum(x),n0=x=>(Math.round(x*10)/10).toLocaleString('de-DE');
  let s=`Bekehrung zu ${esc(relName(ci.fr))} <b>${Math.round(P.rp||0)} %</b> · ${n(ci.v)} je Runde · fertig in etwa ${ci.left} ${ci.left===1?'Runde':'Runden'}`;
  const parts=ci.L.map(([l,v])=>`${esc(l)} ${n0(v)}`);if(ci.tk!==1)parts.push(`${TOL[ci.t].n} ×${n0(ci.tk)}`);if(ci.M)parts.push(`${esc(ci.M.w||'Mission')} ${n(ci.M.v)} (noch ${ci.M.u-S.turn} R.)`);
  let x=`<small class="muted">${parts.join(' · ')}</small>`;if(!P.b.temple)x+=`<small class="muted">Ein Gotteshaus (${esc(bName('temple'))}) brächte ${n(1.6*ci.tk)} je Runde.</small>`;
  return`<p class="note convnote" style="margin:4px 0 0">${s}${x}</p>`;}
// Toleranz: Wechsel höchstens alle 10 Runden
function canTol(f){const F=S.fac[f];return F.tolT==null||S.turn>=F.tolT+10;}
// Amerika: eigene Religionen (ohne Kontaktmechanik)
const AM_REL={tenochtitlan:'meso',veracruz:'meso',oaxaca:'meso',michoacan:'meso',yucatan:'maya',guatemala:'maya',cusco:'inti',lima:'inti',cajamarca:'inti',charcas:'inti',collao:'inti',quito:'inti'};
function amRelFix(s){if(!s||!s.prov||s.amRel)return;s.prov.forEach((P,i)=>{const r=AM_REL[PROV_DEF[i]&&PROV_DEF[i].id];if(r&&P.cul==='indigen'&&P.rel==='natur'){P.rel=r;P.rp=0;}});
  if(s.fac)for(const f in s.fac){const F=s.fac[f];if(!F||F.rel!=='natur')continue;const cnt={};s.prov.forEach((P,i)=>{if(P.owner===f&&P.rel)cnt[P.rel]=(cnt[P.rel]||0)+1;});let b=null,v=0;for(const k in cnt)if(cnt[k]>v){v=cnt[k];b=k;}if(b&&b!=='natur'&&['meso','maya','inti'].includes(b))F.rel=b;}
  s.amRel=1;}
/* ---------- Geistliche Häupter: Patriarch, Kalif, Abuna (gleiche Mechanik wie die Kirchengunst) ---------- */
const HEADS={ortho:{n:'Patriarch von Konstantinopel',t:'Patriarch',seat:'byzantion',ico:'☦',eps:[1,2,3],g:'Gunst des Patriarchen',don:'Abgabe an das Patriarchat',ban:'Anathema',banN:'das Anathema',banA:'das Anathema',banD:'dem Anathema',pen:'Bußgang nach Konstantinopel',hold:'Schutzherr der Orthodoxie'},
  islam:{n:'Kalif',t:'Kalif',seat:'hedschas',ico:'☪',eps:[2,3],g:'Gunst des Kalifen',don:'Zakat an den Kalifen',ban:'Bann des Kalifen',banN:'der Bann des Kalifen',banA:'den Bann des Kalifen',banD:'dem Bann des Kalifen',pen:'Sühnegabe an den Kalifen',hold:'Kalif und Hüter der heiligen Stätten'},
  tewahedo:{n:'Abuna',t:'Abuna',seat:'aksum',ico:'✝',eps:[1,2,3],g:'Gunst des Abuna',don:'Abgabe an den Abuna',ban:'Bann des Abuna',banN:'der Bann des Abuna',banA:'den Bann des Abuna',banD:'dem Bann des Abuna',pen:'Bußgang nach Aksum',hold:'Schutzherr der Tewahedo-Kirche'}};
let RSH={},RSHT=-1;function relShareOf(f,r){if(RSHT!==S.turn){RSH={};RSHT=S.turn;}const k=f+'|'+r;if(!(k in RSH)){const L=provsOf(f);RSH[k]=L.length?L.filter(pi=>S.prov[pi].rel===r).length/L.length:0;}return RSH[k];}
function headOf(f){const r=facRel(f);return r&&HEADS[r]?HEADS[r]:null;}
function headOn(f){if(!S||!f||f==='horde'||f==='frei'||!S.fac[f]||!S.fac[f].alive)return false;const H=headOf(f);return!!(H&&H.eps.includes(ep())&&relShareOf(f,facRel(f))>=0.5);}
function headSeat(r){const H=HEADS[r];if(!H)return null;const pi=PI[H.seat];if(pi==null||!isAct(pi))return null;const o=S.prov[pi].owner;return o&&o!=='frei'&&o!=='horde'&&S.fac[o]&&facRel(o)===r?o:null;}
function headSeatLost(r){const H=HEADS[r];if(!H)return false;const pi=PI[H.seat];if(pi==null||!isAct(pi))return false;const o=S.prov[pi].owner;return o!=='frei'&&!!S.fac[o]&&facRel(o)!==r;}
function hgOf(f){const F=S.fac[f];if(F.hg==null)F.hg=50;return F.hg;}
function hbanned(f){return!!(S&&S.fac[f]&&S.fac[f].hban>S.turn);}
function hgParts(f){const own=provsOf(f),n=Math.max(1,own.length),F=S.fac[f],r=facRel(f),H=HEADS[r],L=[];
  const t=own.reduce((s,pi)=>s+(S.prov[pi].b.temple?1:0)+(S.prov[pi].b.kloster?1:0)+(S.prov[pi].b.felskirche?1:0)+(S.prov[pi].b.lehmmoschee?1:0),0);
  L.push(['Grundwert',-0.4]);L.push(['Gotteshäuser',Math.round(Math.min(1.5,t/n*1.5)*10)/10]);if(F.hdon)L.push([H.don,1.5]);
  if(F.hw&&F.hw.until>S.turn)L.push([hwName(r),1]);
  const agg=rivals(f).filter(x=>atWar(f,x)&&facRel(x)===r&&!hbanned(x)&&S.cbAgg&&S.cbAgg[x+'<'+f]&&S.turn-S.cbAgg[x+'<'+f].t<25).length;if(agg)L.push(['Angriff auf Glaubensbrüder',-1.2*agg]);
  const her=own.filter(pi=>S.prov[pi].rel&&S.prov[pi].rel!==r).length;if(her)L.push(['Andersgläubige im Reich',-Math.round(Math.min(1,her/n*1.5)*10)/10]);
  if(headSeatLost(r))L.push([`${PROV_DEF[PI[H.seat]].city} in fremder Hand`,-0.3]);if(hbanned(f))L.push([H.ban,-0.5]);return L;}
function hbanCast(x){const X=S.fac[x],r=facRel(x),H=HEADS[r];X.hban=S.turn+12;X.hg=15;for(const y of PLAYABLE)if(y!==x&&alive(y)&&headOn(y)&&facRel(y)===r)relAdd(x,y,-20,H.ban);
  addLog(`${H.n} verhängt ${H.banA} über ${FACTIONS[x].name}. Reiche desselben Glaubens dürfen es ohne Rufverlust angreifen.`,x===S.player||knows(x),x===S.player?'bad':'info');}
function hpenCost(){return Math.round(250*G());}
function hPenance(f){const F=S.fac[f];if(!hbanned(f)||F.gold<hpenCost())return false;F.gold-=hpenCost();F.hban=0;F.hg=Math.min(100,hgOf(f)+15);if(f===S.player)addLog(`${HEADS[facRel(f)].pen}: Der Bann ist aufgehoben.`,true,'good');return true;}
function headRound(f){if(!headOn(f))return;const F=S.fac[f],r=facRel(f);hgOf(f);const v=hgParts(f).reduce((s,x)=>s+x[1],0);F.hg=clamp(Math.round((F.hg+v)*10)/10,0,100);
  if(headSeat(r)===f){F.hg=100;F.hban=0;}if(F.hg<=0&&!hbanned(f)){if(isHumanP(f)&&headSeat(r))hbanCast(f);else F.hg=10;}
  // KI: zahlt die Abgabe, wenn die Kasse voll ist oder die Gunst sinkt (vorsichtig, damit sie nicht ständig gebannt wird)
  if(!isHumanP(f)){F.hdon=F.gold>900*G()||(F.hg<45&&F.gold>150*G())||(F.hg<25&&F.gold>60*G());if(hbanned(f)&&F.gold>hpenCost()*2)hPenance(f);}}
function headCost(f,tax){const F=S.fac[f];return F&&F.hdon&&headOn(f)?Math.round(tax*0.05):0;}
function headTitle(f){for(const r in HEADS)if(headSeat(r)===f&&HEADS[r].eps.includes(ep()))return HEADS[r].hold;return'';}
/* ---------- Heiliger Krieg (alle Religionen, strenge Bedingungen) ---------- */
function hwName(r){return r==='islam'?'Dschihad':r==='hindu'?'Dharmayuddha':CHR.includes(r)?'Glaubenskrieg':'Heiliger Krieg';}
function hwDat(r){return r==='islam'?'zum Dschihad':r==='hindu'?'zum Dharmayuddha':CHR.includes(r)?'zum Glaubenskrieg':'zum Heiligen Krieg';}
function hwCost(){return Math.round(150*G());}
function hwWhy(f,x){const fr=facRel(f),xr=facRel(x);if(!fr||!xr||!relRival(fr,xr))return null;
  const hs=provsOf(x).filter(pi=>isAct(pi)&&holyFor(PROV_DEF[pi].id,fr)&&!holyFor(PROV_DEF[pi].id,xr));if(hs.length)return{pi:hs[0],t:`${HOLY_SITES[PROV_DEF[hs[0]].id].n} ist heilig für deinen Glauben`};
  const br=provsOf(x).filter(pi=>S.prov[pi].rel===fr&&[...ADJ[pi]].some(q=>S.prov[q].owner===f));if(br.length)return{pi:br[0],t:`In ${PROV_DEF[br[0]].name} leben Glaubensbrüder unter fremder Herrschaft`};return null;}
function canHolyWar(f,x){const F=S.fac[f];if(ep()<1||ep()>3)return{ok:false,why:'Heilige Kriege gibt es von der Spätantike bis zur Frühen Neuzeit'};
  if(kirOn(f))return{ok:false,why:'Katholische Reiche folgen dem Kreuzzugsaufruf des Papstes'};
  if(F.hw&&F.hw.until>S.turn)return{ok:false,why:`Läuft schon (noch ${F.hw.until-S.turn} Runden)`};
  if(F.hwT!=null&&S.turn<F.hwT+40)return{ok:false,why:`Wieder ab Runde ${F.hwT+40}`};
  if(!alive(x)||!inContact(f,x))return{ok:false,why:'Kein Kontakt'};
  const w=hwWhy(f,x);if(!w)return{ok:false,why:'Nur gegen ein Reich eines feindlichen Glaubens, das eine heilige Stätte deines Glaubens hält oder Glaubensbrüder an deiner Grenze beherrscht'};
  const viaH=headOn(f)&&!hbanned(f)&&hgOf(f)>=60,c=hwCost();if(!viaH&&F.gold<c)return{ok:false,why:'Zu wenig Gold',w};return{ok:true,w,viaH,cost:viaH?0:c};}
function declareHolyWar(f,x){const c=canHolyWar(f,x);if(!c.ok)return false;const F=S.fac[f],fr=facRel(f);if(c.viaH)F.hg=Math.max(0,hgOf(f)-20);else F.gold-=c.cost;
  F.hw={x,until:S.turn+20,t0:S.turn,pi:c.w.pi};F.hwT=S.turn;S.hwLast=S.turn;S.hwN=(S.hwN||0)+1;try{if(polOn(f)){const Q=polOf(f);Q.klerus=Math.min(100,Q.klerus+5);}}catch(e){}
  for(const y of PLAYABLE){if(y===f||y===x||!alive(y)||!inContact(f,y))continue;const yr=facRel(y);if(yr===fr)relAdd(f,y,5,'Glaubenskrieg unterstützt');else if(yr===facRel(x))relAdd(f,y,-10,hwName(fr)+' gegen Glaubensbrüder');}
  addLog(`${FACTIONS[f].name} ruft ${hwDat(fr)} gegen ${FACTIONS[x].name} auf: ${c.w.t}.`,f===S.player||x===S.player||knows(f),f===S.player?'good':x===S.player?'bad':'info');
  if(f===S.player)try{chronAdd('hist',`${hwName(fr)} gegen ${FACTIONS[x].name}`);}catch(e){}return true;}
function hwRound(){if(!S)return;for(const f of PLAYABLE){const F=S.fac[f];if(!F||!alive(f))continue;const W=F.hw;
    if(W&&W.until>S.turn){if(W.pi!=null&&S.prov[W.pi].owner===f){addMod(f,'order',2,10,hwName(facRel(f))+' siegreich');if(headOn(f))F.hg=Math.min(100,hgOf(f)+15);
        addLog(`${hwName(facRel(f))} siegreich: ${FACTIONS[f].name} hält ${PROV_DEF[W.pi].city||PROV_DEF[W.pi].name}.`,f===S.player||W.x===S.player||knows(f),f===S.player?'good':'info');if(f===S.player)try{chronAdd('win',`${hwName(facRel(f))}: ${PROV_DEF[W.pi].city||PROV_DEF[W.pi].name} gewonnen`);}catch(e){}W.until=S.turn;}
      else if(!alive(W.x))W.until=S.turn;}
    // KI: selten, nur gegen Rivalen, mit denen schon Krieg ist oder die Beziehung schlecht ist, und nicht zu schwach
    if(!isHumanP(f)&&!(S.scen&&f===S.player)&&ep()>=1&&ep()<=3&&(S.hwLast==null||S.turn-S.hwLast>=10)&&Math.random()<0.02){
      const xs=rivals(f).filter(x=>x!=='horde'&&alive(x)&&(atWar(f,x)||relation(f,x)<-30)&&facPower(f)>=facPower(x)*0.8&&canHolyWar(f,x).ok);if(xs.length)declareHolyWar(f,xs[0]);}}}
function hwAtt(a,ti){const W=S.fac[a.f]&&S.fac[a.f].hw;return W&&W.until>S.turn&&S.prov[ti].owner===W.x?1.1:1;}
/* ---------- Glaubensreiter im Hof: Heilige Stätten, Haupt, Heiliger Krieg ---------- */
function holyListHtml(f){const fr=facRel(f),rows=[];for(const id of HOLY){const pi=PI[id];if(pi==null||!isAct(pi)||!isKnown(pi)||!holyLive(id))continue;const H=HOLY_SITES[id],o=S.prov[pi].owner,mine=H.rel.includes(fr);
    rows.push(`<li${mine?'':' class="muted"'}>${sysThumb('hs_'+id,`<span style="color:${RELIG[H.rel[0]].c}">✦</span>`)}<span><b>${esc(H.n)}</b>${PROV_DEF[pi].name!==H.n?` (${esc(PROV_DEF[pi].name)})`:''} · heilig für ${H.rel.filter(relLive).map(r=>esc(relName(r))).join(', ')} · ${o===f?'<b class="okc">deine</b>':o==='frei'?'frei':esc(FACTIONS[o].name)}</span></li>`);}
  return rows.length?`<h3>Heilige Stätten</h3><p class="note">Wer eine heilige Stätte seines Glaubens hält, bekommt Ordnung +1 im ganzen Reich (höchstens +2) und Pilgergold. Hält sie ein Reich anderen Glaubens, sind alle Gläubigen empört und haben einen Kriegsgrund.</p><ul class="log">${rows.join('')}</ul>`:'';}

// System-Bilder (Paket pk_sys, PC-Auftrag 21.10.): Glaube, Familie, Heer, Ratsfeuer. Fehlt das Paket, bleibt alles wie bisher.
const SYS_KEYS=["am_blumenkrieg", "am_malon", "am_mita", "am_quipu", "am_salz", "am_tribut", "ev_bann", "ev_busse", "ev_mission", "ev_predigt", "ev_steuerstreik", "ev_verschwoerung", "fam_enkel", "fam_exil", "fam_fremdheirat", "fam_geisel", "fam_lehen", "fam_onkelmacht", "fam_personalunion", "fam_regentschaft", "fam_tochterhilfe", "fam_verlobung", "fam_zwist", "hau_ratsfeuer", "head_islam", "head_ortho", "head_tewahedo", "hs_aksum", "hs_amhara", "hs_awadh", "hs_bihar", "hs_byzantion", "hs_cusco", "hs_hedschas", "hs_judaea", "hs_kinai", "hs_latium", "hs_shandong", "hs_tenochtitlan", "hs_yucatan", "hw_dharma", "hw_dschihad", "hw_heilig", "mil_banner", "mil_buerger", "mil_bund", "mil_condottieri", "mil_corvee", "mil_habesha", "mil_heerbann", "mil_iqta", "mil_kapikulu", "mil_legion", "mil_lehen", "mil_levee", "mil_mansab", "mil_mita", "mil_orden", "mil_phalanx", "mil_sahel", "mil_samurai", "mil_stehend", "mil_tumen", "tewahedo_af", "war_frieden", "war_muede", "war_musterung", "war_triumph", "weisheit_ar"];
try{for(const k of SYS_KEYS)if(!IMGLIB[k])IMGLIB[k]=['x1'];}catch(e){}
try{const M={"relconq": "ev_mission", "regentschaft": "fam_regentschaft", "lehen": "fam_lehen", "zwist": "fam_zwist", "fremdheirat": "fam_fremdheirat", "enkel": "fam_enkel", "tochterhilfe": "fam_tochterhilfe", "onkelmacht": "fam_onkelmacht", "verschwoerung": "ev_verschwoerung", "predigt": "ev_predigt", "steuerstreik": "ev_steuerstreik", "am_tribut": "am_tribut", "am_blumenkrieg": "am_blumenkrieg", "am_mita": "am_mita", "am_quipu": "am_quipu", "am_malon": "am_malon", "am_salz": "am_salz", "tewahedo_af": "tewahedo_af", "weisheit_ar": "weisheit_ar"};for(const k in M)if(!EVIMG[k])EVIMG[k]=M[k];}catch(e){}
function sysImg(key,cls){const e=eraOf(ep()),n=[key+'_'+e+'1',key+'_x1',...['a','m','n'].map(x=>key+'_'+x+'1')].find(k=>PKOF[k]);if(!n)return'';const u=pkUrl(n)||(PKOF[key+'_x1']&&n!==key+'_x1'?pkUrl(key+'_x1'):null);return u?`<div class="sysimg ${cls||''}" style="background-image:url('${u}')"></div>`:`<div class="sysimg ${cls||''}" data-sys="${n}" hidden></div>`;}
function sysThumb(key,fb){const n=key+'_x1';if(!PKOF[n])return fb;const u=pkUrl(n);return u?`<span class="systh" style="background-image:url('${u}')"></span>`:fb;}
function headHtml(f){if(!headOn(f))return'';const F=S.fac[f],r=facRel(f),H=HEADS[r],p=hgOf(f),P=hgParts(f),v=P.reduce((s,x)=>s+x[1],0),seat=headSeat(r),pi=PI[H.seat];
  let h=`<h3>${H.ico} ${esc(H.n)}</h3>${sysImg('head_'+r)}<div class="polrow ${p>=75?'good':p<=20?'bad':'mid'}"><div class="polh"><span class="pico">${H.ico}</span><b>${esc(H.g)}</b><span class="pbar"><i style="width:${p}%"></i></span><b class="num">${Math.round(p)}</b></div><small>${seat===f?`Du hältst ${esc(PROV_DEF[pi].city)}: ${esc(H.hold)}. `:''}${P.map(x=>`${esc(x[0])} ${fmtNum(x[1])}`).join(' · ')} · je Runde ${fmtNum(Math.round(v*10)/10)}</small></div>`;
  h+=`<p class="note">Sitz: ${esc(PROV_DEF[pi].city)} (${seat?esc(FACTIONS[seat].name):headSeatLost(r)?'in fremder Hand':'frei'}). Ab 75: Ordnung +1 in Provinzen deines Glaubens. Bei 0 droht dir ${esc(H.banN)}, sofern der Sitz in der Hand deines Glaubens ist: Ordnung −2 in diesen Provinzen, Reiche deines Glaubens −20 Beziehung und Kriegsgrund. Wer den Sitz hält, hat volle Gunst und gilt allen Glaubensbrüdern als Schutzherr (+6 Beziehung).</p>`;
  if(hbanned(f))h+=`<p class="dmsg no">Du stehst unter ${esc(H.banD)} (noch ${F.hban-S.turn} Runden).</p><button class="btn" data-kir="hpen"${F.gold>=hpenCost()?'':' disabled'}>${esc(H.pen)} · ${hpenCost()} Gold</button>`;
  h+=`<div class="row" style="margin:8px 0"><button class="btn${F.hdon?' primary':''}" data-kir="hdon">${esc(H.don)}: ${F.hdon?'an':'aus'}</button><small class="muted"> 5 % der Steuern (${Math.round(income(f).tax*0.05)} Gold je Runde), Gunst +1,5 je Runde</small></div>`;return h;}
function hwHtml(f){const r=facRel(f);if(!r||ep()<1||ep()>3)return'';const F=S.fac[f],nm=hwName(r);let h=`<h3>${esc(nm)}</h3>${sysImg(r==='islam'?'hw_dschihad':CHR.includes(r)?'hw_kreuzzug':'hw_glaubenskrieg')}`;
  if(kirOn(f))return h+`<p class="note">Katholische Reiche ziehen in den Kreuzzug, wenn der Papst ruft.</p>`;
  if(F.hw&&F.hw.until>S.turn)return h+`<div class="siegebox">⚔ ${esc(nm)} gegen ${esc(FACTIONS[F.hw.x].name)} · Ziel ${esc(PROV_DEF[F.hw.pi].city||PROV_DEF[F.hw.pi].name)} · noch ${F.hw.until-S.turn} Runden<small>Kriegsgrund, Angriff gegen dieses Reich +10 %. Nimmst du das Ziel: Ordnung +2 für 10 Runden${headOn(f)?', Gunst +15':''}.</small></div>`;
  const xs=rivals(f).filter(x=>x!=='horde'&&alive(x)&&knows(x)&&hwWhy(f,x));
  h+=`<p class="note">Nur gegen ein Reich eines feindlichen Glaubens (${ep()===3?'Christen und Muslime, Katholiken und Protestanten, Muslime und Hindus':'Christen und Muslime, Muslime und Hindus'}), das eine heilige Stätte deines Glaubens hält oder Glaubensbrüder an deiner Grenze beherrscht. Bringt 20 Runden Kriegsgrund, Angriff +10 % und Klerus +5. Glaubensbrüder +5 Beziehung, Reiche des anderen Glaubens −10. Danach 40 Runden Pause.${headOn(f)?` Ab ${esc(HEADS[r].g)} 60 trägt das Haupt die Kosten (Gunst −20 statt Gold).`:''}</p>`;
  if(!xs.length)return h+`<p class="note muted">Derzeit kein passendes Ziel.</p>`;
  return h+`<div class="list">${xs.slice(0,4).map(x=>{const c=canHolyWar(f,x),w=hwWhy(f,x);return`<div class="rcard"><b><span class="crest" style="${cst(x)}"></span> ${esc(FACTIONS[x].name)} · ${esc(relName(facRel(x)))}</b><small>${esc(w.t)}.${c.ok?'':' '+esc(c.why)}</small><button class="btn" data-kir="hwar" data-x="${x}"${c.ok?'':' disabled'}>${esc(nm)} ausrufen${c.ok?(c.viaH?' · Gunst −20':` · ${c.cost} Gold`):''}</button></div>`;}).join('')}</div>`;}
/* ---------- Religionskarte: heilige Stätten und laufende Bekehrungen ---------- */
const HMK=[];let hmkSig='';
function syncHolyMarks(){if(typeof labelsEl==='undefined')return;const parts=[];if(S&&MAPMODE==='rel'){const me=S.player,mr=facRel(me);
    for(const id of HOLY){const pi=PI[id];if(pi==null||!isAct(pi)||!isKnown(pi)||!holyLive(id))continue;const H=HOLY_SITES[id];parts.push({pi,t:'✦ '+H.n,sub:H.rel.filter(relLive).map(r=>relName(r)).join(', '),c:RELIG[H.rel[0]].c,k:'h'});}
    if(mr)for(const pi of provsOf(me)){const P=S.prov[pi];if(P.rel!==mr&&(P.rp||0)>=1)parts.push({pi,t:Math.round(P.rp)+' %',c:RELIG[mr].c,k:'c'});}}
  const sig=parts.map(p=>p.pi+p.t).join('|');if(sig===hmkSig)return;hmkSig=sig;HMK.forEach(m=>m.el.remove());HMK.length=0;
  for(const p of parts){const el=document.createElement('div');el.className='hmark '+p.k;el.style.setProperty('--c',p.c);el.innerHTML=esc(p.t)+(p.sub?`<small>${esc(p.sub)}</small>`:'');labelsEl.appendChild(el);HMK.push({el,pi:p.pi,k:p.k});}try{needRender=Math.max(needRender,2);}catch(e){}}
function placeHolyMarks(){for(const m of HMK){if(PCENTER[m.pi].th!==CAM.th){m.el.style.visibility='hidden';continue;}const c=CAP[m.pi];placeEl(m.el,c.x,0.25,c.z,m.k==='c'?22:-4);}}


