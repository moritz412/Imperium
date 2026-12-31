/* ===================== Ambitionen je Epoche und Epochenwertung (Konzept Spätspiel, Säule 4) =====================
   Je Epoche wählt der Spieler eine von drei Ambitionen (oder keine). Erfüllt bringt sie einen bleibenden Titel mit kleinem Bonus.
   An der Wende ersetzt das Wertungsblatt das Kapitelfenster. Nur freies Spiel, nur der Spieler; die KI bekommt nichts davon. Stand in S.ambi, Schalter AMBI_AN. */
let AMBI_AN=true;
const AMBI=(()=>{
const an=()=>AMBI_AN&&kapAn();
const st=()=>{const A=S.ambi||(S.ambi={});if(!A.g)A.g={};if(!A.titel)A.titel=[];return A;};
const own=f=>provsOf(f),ec=()=>EPOCH_COST[ep()],grenz=(v,a,b)=>Math.round(clamp(v,a,b));
const stufen=P=>BKEYS.reduce((s,k)=>s+(P.b[k]||0),0),kueste=f=>own(f).filter(i=>feat(i).coast);
const schiffe=f=>(S.fleets||[]).filter(x=>x.f===f).reduce((s,x)=>s+x.n,0),hafen=f=>kueste(f).filter(i=>S.prov[i].b.port>0).length;
const mauern=f=>own(f).filter(i=>(S.prov[i].b.walls||0)>=2).length,freunde=f=>rivals(f).filter(x=>x!=='horde'&&dip(f,x).st==='ally').length;
const fromm=f=>{const r=facRel(f);return own(f).filter(i=>(S.prov[i].b.temple||0)>0&&(!S.prov[i].rel||S.prov[i].rel===r)).length;};
const ordnung=f=>{const L=own(f).map(i=>provOrder(i));return{avg:L.length?L.reduce((a,b)=>a+b,0)/L.length:0,min:L.length?Math.min(...L):0};};
const siege=f=>stv(f,'win')+stv(f,'defwin');
const werke=f=>{const W=new Set();for(const i of own(f))for(const x of S.prov[i].wz||[])if(x.e===ep())W.add('z'+x.k);for(const id in S.wonders||{}){const w=S.wonders[id];if(w&&S.prov[w.pi]&&S.prov[w.pi].owner===f)W.add('w'+id);}return[...W];};
const haus=f=>{const D=dynOf(f),h=dynHeir(f);return(h&&h.age>=16?1:0)+(h&&h.sp?1:0)+(D.kids.length>=2?1:0);};
const heiraten=(f,t0)=>rivals(f).filter(x=>(dip(f,x).wed||-1)>=t0).length;
const basis=(f,fn)=>Object.fromEntries(own(f).map(i=>[i,fn(i)])),zuwachs=(f,B,fn)=>Object.keys(B).reduce((s,i)=>s+(S.prov[i].owner===f?Math.max(0,fn(+i)-B[i]):0),0);
// neu(f,c) baut das Ziel aus der Lage (null: passt nicht). val zählt den Stand, tick läuft je Runde. c: n Orte, q Anteil der verbleibenden Epoche, R Runden
const DEF={
 land:{cat:'krieg',n:'Neues Land',img:'ev_conq',i:'vas',b:['atk',.03],t:['Mehrer der Grenzen','Landnehmer','Mehrer des Reiches','Herr neuer Lande','Neuordner der Karte'],
  neu:(f,c)=>{const k=grenz((4+c.n*.35)*c.q,3,28);return{z:k,u:'Orte dazu',txt:`Halte am Ende ${k} Orte mehr als heute (${c.n+k}).`,x:c.n};},val:(f,a)=>Math.max(0,own(f).length-a.x)},
 region:{cat:'krieg',n:'Eine Provinz vereinen',img:'ev_triumph',i:'karte',b:['order',.3],t:['Hegemon','Heerkönig','Herzog','Landesherr','Protektor'],
  neu:(f,c)=>{const L=REGION_LIST.map(R=>{const P=R.provs.filter(isAct),h=P.filter(i=>S.prov[i].owner===f).length;return{R,P,h,m:P.length-h};}).filter(x=>x.P.length>=3&&x.h>=1&&x.m>=2&&x.m<=Math.max(3,Math.round(2+c.n*.15))).sort((a,b)=>a.m-b.m||b.h-a.h);
   const x=L[0];return x?{z:x.P.length,s:x.h,u:'Orten der Provinz',txt:`Halte alle ${x.P.length} Orte der Provinz ${x.R.name}.`,x:x.R.id,zu:` von ${x.R.name}`}:null;},val:(f,a)=>REG[a.x].provs.filter(i=>isAct(i)&&S.prov[i].owner===f).length},
 burg:{cat:'krieg',n:'Feste Städte bezwingen',img:'siege',i:'krieg',b:['atk',.03],t:['Städtebezwinger','Burgenbrecher','Bezwinger der Burgen','Meister der Bastionen','Festungsbezwinger'],
  neu:(f,c)=>{const k=grenz((2+c.n/15)*c.q,2,5);return{z:k,u:'Städten',txt:`Nimm ${k} Städte durch Belagerung.`,x:stv(f,'siege')};},val:(f,a)=>stv(f,'siege')-a.x},
 sieg:{cat:'krieg',n:'Ruhm im Feld',img:'battle_win',i:'krieg',b:['atk',.03],t:['Sieger im Feld','Heerkönig','Schlachtenlenker','Feldherrnfürst','Marschall der Siege'],
  neu:(f,c)=>{const k=grenz((13+c.n*.4)*c.q,7,34);return{z:k,u:'Siegen',txt:`Gewinne ${k} Schlachten, im Angriff oder in der Abwehr.`,x:siege(f)};},val:(f,a)=>siege(f)-a.x},
 mauern:{cat:'wehr',n:'Ein Ring aus Mauern',img:'ev_grenzmark',i:'prov',b:['gar',.05],t:['Erbauer der Mauern','Wächter der Grenzen','Burgenherr','Herr der Schanzen','Hüter der Festungen'],
  neu:(f,c)=>{const s=mauern(f),z=Math.min(c.n,s+grenz((2+c.n*.2)*c.q,2,8));return z-s>=1&&z>=2?{z,s,u:'ummauerten Orten',txt:`Gib ${z} Orten Mauern der Stufe II.`}:null;},val:f=>mauern(f)},
 treu:{cat:'wehr',n:'Keinen Fußbreit',img:'amb_grenze|ev_feldherr',i:'prov',b:['gar',.05],t:['Schirmherr des Landes','Wächter der Marken','Schild des Reiches','Wahrer des Gleichgewichts','Bollwerk der Heimat'],
  neu:(f,c)=>{if(c.n<3)return null;const k=grenz(22*c.q,12,22);return{z:k,u:'Runden ohne Verlust',txt:`Verliere ${k} Runden lang keinen Ort. Geht einer verloren, beginnt die Zählung neu.`,x:own(f)};},
  tick:(f,a)=>{if(a.x.some(i=>S.prov[i].owner!==f))a.c=0;else a.c=(a.c||0)+1;a.x=own(f);},val:(f,a)=>a.c||0},
 ruhe:{cat:'frieden',n:'Ein Land ohne Murren',img:'ev_ernte',i:'brief',b:['order',.3],t:['Friedensstifter','Stifter des Landfriedens','Gesetzgeber','Vater des Landes','Reformer'],
  neu:(f,c)=>{if(c.n<3)return null;const T=clamp(Math.round((ordnung(f).avg+1)*2)/2,3,6.5),k=grenz(22*c.q,12,22);return{z:k,u:'ruhigen Runden',txt:`${k} Runden, in denen die Ordnung im Schnitt mindestens ${fmtNum(T).replace('+','')} ist und kein Ort unter null fällt.`,x:T};},
  tick:(f,a)=>{const o=ordnung(f);if(o.avg>=a.x&&o.min>=0)a.c=(a.c||0)+1;},val:(f,a)=>a.c||0},
 handel:{cat:'handel',n:'Netz der Händler',img:'ev_haendler',i:'trade',b:['trade',.05],t:['Gastfreund der Kaufleute','Herr der Karawanen','Schutzherr der Messen','Patron der Kompanien','Meister des Welthandels'],
  neu:(f,c)=>{const N=grenz(tradeCount(f)+2,2,Math.max(2,tradeSlots(f)+1)),k=grenz(14*c.q,8,14);return{z:k,u:'Runden',txt:`Halte ${k} Runden lang ${N} Handelsabkommen zugleich.`,x:N};},tick:(f,a)=>{if(tradeCount(f)>=a.x)a.c=(a.c||0)+1;},val:(f,a)=>a.c||0},
 gold:{cat:'handel',n:'Volle Schatzkammer',img:'ev_schatz',i:'trade',b:['tax',.03],t:['Herr der Schätze','Münzherr','Schatzmeister des Reiches','Fürst des Goldes','Sanierer der Finanzen'],
  neu:(f,c)=>{let net=0;try{net=Math.max(15,income(f).net);}catch(e){}const g=Math.max(0,S.fac[f].gold),z=Math.ceil(Math.max(900*ec(),g+net*18*c.q)/100)*100;return{z,s:Math.round(g),u:'Gold',txt:`Fülle die Schatzkammer auf ${z.toLocaleString('de-DE')} Gold.`};},val:f=>Math.round(S.fac[f].gold)},
 flotte:{cat:'see',n:'Flotte auf allen Wellen',img:'naval_win',i:'karte',b:['trade',.05],t:['Herr der Meerengen','Seekönig','Herr der Galeeren','Admiral der Meere','Herr der Ozeane'],
  neu:(f,c)=>{if(!kueste(f).length)return null;const s=schiffe(f),k=grenz((4+c.n/8)*c.q,3,10);return{z:s+k,s,u:'Schiffen',txt:`Unterhalte eine Flotte von ${s+k} Schiffen.`};},val:f=>schiffe(f)},
 hafen:{cat:'see',n:'Häfen an jeder Küste',img:'amb_haefen|dip_handel',i:'trade',b:['tax',.03],t:['Gründer der Häfen','Herr der Küsten','Schutzherr der Seestädte','Herr der Häfen','Meister der Werften'],
  neu:(f,c)=>{const K=kueste(f).length,s=hafen(f),z=Math.min(K,s+grenz((2+K*.25)*c.q,2,7));return z-s>=2?{z,s,u:'Häfen',txt:`Besitze ${z} Häfen.`}:null;},val:f=>hafen(f)},
 staedte:{cat:'bau',n:'Städte wachsen lassen',img:'fest',i:'prov',b:['grow',.05],t:['Städtegründer','Neugründer der Städte','Städtefürst','Zierde der Residenzen','Baumeister der Metropolen'],
  neu:(f,c)=>{const k=grenz((4+c.n*.45)*c.q,3,16);return{z:k,u:'Aufstiegen',txt:`Lass deine Orte zusammen ${k} Stufen wachsen (Dorf, Stadt, Großstadt).`,x:basis(f,lvlOf)};},val:(f,a)=>zuwachs(f,a.x,lvlOf)},
 bau:{cat:'bau',n:'Ein Zeitalter des Bauens',img:'amb_bauen|ev_reform',i:'prov',b:['grow',.05],t:['Baumeister','Erneuerer der Straßen','Dombauherr','Bauherr des Reiches','Ingenieur auf dem Thron'],
  neu:(f,c)=>{const k=grenz((12+c.n*2)*c.q,8,45);return{z:k,u:'Ausbauten',txt:`Stelle ${k} Ausbaustufen in deinen heutigen Orten fertig.`,x:basis(f,i=>stufen(S.prov[i]))};},val:(f,a)=>zuwachs(f,a.x,i=>stufen(S.prov[i]))},
 wunder:{cat:'bau',n:'Werke für die Ewigkeit',img:'amb_werke|ev_triumph',i:'gb',b:['order',.3],t:['Erbauer der Wunder','Stifter der Denkmäler','Erbauer der Kathedralen','Herr der Prachtbauten','Schöpfer der Monumente'],
  neu:(f,c)=>{const moeglich=vqAn()&&own(f).some(i=>vtAn(i))||WONDERS.some(W=>W.ep===ep()&&wonderDarf(f,W)&&!S.wonders[W.id]);if(!moeglich||c.q<.6)return null;const k=c.n>=4?2:1;return{z:k,u:k>1?'Werken':'Werk',txt:`Vollende ${k===1?'ein Wahrzeichen oder einen Großbau':`${k} Wahrzeichen oder Großbauten`} dieser Zeit.`,x:werke(f)};},val:(f,a)=>werke(f).filter(k=>!a.x.includes(k)).length},
 schrift:{cat:'geist',n:'Vorsprung des Wissens',img:'ev_gelehrte',i:'buch',b:['rp',.04],t:['Freund der Weisheit','Hüter der Schriften','Stifter der Schulen','Mäzen der Gelehrten','Förderer der Wissenschaft'],
  neu:(f,c)=>{const L=TECHS.filter(t=>t.ep===ep()&&!t.xc),s=epochTechCount(f,ep()),r=Math.max(1,researchRate(f)),av=L.length?L.reduce((a,t)=>a+t.cost,0)/L.length:60,z=Math.min(L.length-3,Math.max(EPOCH_TECHS+5,s+grenz(c.R*r*1.7/av,8,20)));return z-s>=3?{z,s,u:'Künsten dieser Zeit',txt:`Erforsche ${z} Künste dieses Zeitalters.`}:null;},val:f=>epochTechCount(f,ep())},
 kunst:{cat:'geist',n:'Hof der Künste',img:'ev_denker',i:'buch',b:['rp',.04],t:['Gönner der Sänger','Schirmherr der Chronisten','Gönner der Künste','Fürst der Musen','Förderer der Akademien'],
  neu:(f,c)=>{const k=Math.ceil((culturePerTurn(f)*c.R*1.5+80*c.q)/10)*10;return{z:k,u:'Kulturpunkten',txt:`Sammle ${k.toLocaleString('de-DE')} Kulturpunkte (Tempel, Schulen, Wunder).`,x:Math.floor(S.culture[f]||0)};},val:(f,a)=>Math.floor(S.culture[f]||0)-a.x},
 glaube:{cat:'geist',n:'Heiligtümer im Land',img:'re_konzil',i:'gb',b:['order',.3],t:['Hüter der Heiligtümer','Schirmherr des Glaubens','Beschützer des Glaubens','Verteidiger des Glaubens','Versöhner der Bekenntnisse'],
  neu:(f,c)=>{const s=fromm(f),z=Math.min(c.n,s+grenz((2+c.n*.3)*c.q,2,9));return z-s>=2?{z,s,u:'Orten',txt:`${z} Orte mit Heiligtum, in denen dein Glaube gilt.`}:null;},val:f=>fromm(f)},
 heirat:{cat:'haus',n:'Ehen mit fremden Höfen',img:'ev_heirat',i:'hos',b:['order',.3],t:['Stifter von Ehebünden','Schwiegervater der Könige','Heiratsfürst','Vater der Höfe','Meister der Allianzen'],
  neu:f=>{if(!marryTargets(f).length)return null;return{z:2,u:'Ehen',txt:'Verheirate dein Haus mit zwei fremden Höfen.',x:S.turn};},val:(f,a)=>heiraten(f,a.x)},
 haus:{cat:'haus',n:'Das Haus sichern',img:'ev_thron',i:'hos',b:['order',.3],t:['Stammvater','Ahnherr des Hauses','Begründer der Dynastie','Patriarch des Hauses','Wahrer der Erbfolge'],
  neu:f=>{const s=haus(f);return s<=1?{z:3,s,u:'Stützen des Hauses',txt:'Ein erwachsener Erbe, mit ihm verheiratet, und mindestens zwei Kinder des Herrschers.'}:null;},val:f=>haus(f)},
 bund:{cat:'bund',n:'Treue Verbündete',img:'dip_buendnis',i:'nap',b:['gar',.05],t:['Eidgenosse','Herr des Bundes','Lehnsherr der Fürsten','Schiedsrichter der Höfe','Haupt der Koalition'],
  neu:(f,c)=>{if(!rivals(f).some(x=>x!=='horde'&&knows(x)))return null;const N=grenz(freunde(f)+1,1,3),k=grenz(20*c.q,12,20);return{z:k,u:'Runden',txt:`Halte ${k} Runden lang ${N===1?'ein Bündnis':`${N} Bündnisse zugleich`}.`,x:N};},tick:(f,a)=>{if(freunde(f)>=a.x)a.c=(a.c||0)+1;},val:(f,a)=>a.c||0}};
const BON={atk:v=>`Angriff +${Math.round(v*100)} %`,order:v=>`Ordnung +${fmtNum(v).replace('+','')}`,gar:v=>`Garnisonen +${Math.round(v*100)} %`,trade:v=>`Handel +${Math.round(v*100)} %`,tax:v=>`Steuern +${Math.round(v*100)} %`,grow:v=>`Wachstum +${Math.round(v*100)} %`,rp:v=>`Forschung +${Math.round(v*100)} %`};
const bonus=k=>BON[DEF[k].b[0]](DEF[k].b[1]);
function lage(f){const da=S.turn-(S.epochTurn||0),R=Math.max(12,EPOCH_MIN+3-da);return{n:own(f).length,R,q:clamp(R/(EPOCH_MIN+3),.45,1)};}
// Eine Ambition aus der heutigen Lage bauen (null, wenn sie nicht passt)
function bauen(k,f){const D=DEF[k];if(!D||!own(f).length)return null;let p=null;try{p=D.neu(f,lage(f));}catch(e){console.warn('Ambition '+k,e);}if(!p)return null;
  const a=Object.assign({k,e:ep(),s:0,t0:S.turn},p);a.titel=D.t[ep()]+(a.zu||'');if(!(a.z>(a.s||0)))return null;return a;}
const stand=(a,f)=>{let v=0;try{v=DEF[a.k].val(f||S.player,a);}catch(e){}return Math.max(0,Math.floor(v||0));};
const anteil=(a,f)=>a.done?1:clamp((stand(a,f)-a.s)/Math.max(1,a.z-a.s),0,1);
// Was zum Volk und zur Lage passt, kommt eher; drei verschiedene Arten, höchstens eine kriegerische
const VOLK={latein:'bau mauern staedte land',griechisch:'handel kunst hafen schrift',punisch:'handel flotte hafen gold',semitisch:'handel glaube gold',arabisch:'handel glaube land schrift',aegyptisch:'wunder glaube bau',persisch:'bund land handel wunder',keltisch:'sieg haus kunst',germanisch:'sieg bund haus',nordisch:'flotte sieg handel',britisch:'hafen flotte haus',iberisch:'mauern sieg hafen',slawisch:'mauern haus staedte',thrakisch:'sieg mauern',steppe:'sieg land bund burg',berber:'handel sieg treu',afrikanisch:'handel haus gold',habescha:'glaube wunder treu',indisch:'glaube schrift wunder',chinesisch:'schrift ruhe bau mauern',japanisch:'haus ruhe kunst',koreanisch:'schrift mauern ruhe',suedostasiatisch:'wunder handel flotte',indigen:'bund treu haus',kaukasisch:'mauern treu glaube'};
function angebot(f){const A=st(),c=lage(f),V=(VOLK[facCul(f)]||'').split(' '),krieg=rivals(f).some(x=>x!=='horde'&&atWar(f,x)),war=new Set(A.titel.map(t=>t.k));
  const P=Object.keys(DEF).filter(k=>bauen(k,f)).map(k=>{const D=DEF[k];let w=1;if(V.includes(k))w*=2.6;if(krieg&&(D.cat==='krieg'||D.cat==='wehr'))w*=1.6;if(!krieg&&(D.cat==='bau'||D.cat==='handel'))w*=1.3;
    if(c.n<=3&&(k==='land'||k==='region'||D.cat==='haus'))w*=1.5;if(c.n>=15&&(k==='ruhe'||k==='treu'||k==='staedte'))w*=1.5;if(war.has(k))w*=.3;return{k,w,cat:D.cat};});
  const out=[];while(out.length<3&&P.length){let r=Math.random()*P.reduce((s,x)=>s+x.w,0),i=0;while(i<P.length-1&&(r-=P[i].w)>0)i++;const x=P[i];out.push(x.k);for(let j=P.length-1;j>=0;j--)if(P[j].cat===x.cat)P.splice(j,1);}
  return out;}
// Angebot öffnen, wählen, ablehnen
function anbieten(){if(!an())return false;const A=st(),e=ep(),f=S.player;if(A.g[e]||A.offen&&A.offen.e===e||A.act&&A.act.e===e)return false;const da=S.turn-(S.epochTurn||0);if(da<(e?2:3)||da>EPOCH_MIN-10)return false;
  const L=angebot(f);if(!L.length)return false;A.offen={e,L,t:S.turn};return true;}
function offen(){if(!an())return null;const A=st(),O=A.offen;if(!O||O.e!==ep()||A.g[O.e])return null;let L=O.L.map(k=>bauen(k,S.player)).filter(Boolean);if(L.length<O.L.length){O.L=angebot(S.player);L=O.L.map(k=>bauen(k,S.player)).filter(Boolean);}return L.length?L:null;}
function waehlen(k){const L=offen();if(!L)return false;const a=L.find(x=>x.k===k);if(!a)return false;const A=st();A.act=a;A.g[ep()]=1;A.offen=null;addLog(`Ambition gewählt: ${DEF[k].n}. ${a.txt}`,true,'info');return true;}
function ablehnen(){const A=st();A.g[ep()]=1;A.offen=null;}
function erfuellt(a){const A=st(),f=S.player,D=DEF[a.k];if(a.done)return;a.done=S.turn;a.half=1;let h='';try{h=dynOf(f).ruler.n;}catch(e){}
  A.titel.push({e:a.e,k:a.k,n:a.titel,y:S.year,h});addMod(f,D.b[0],D.b[1],99999,'Titel: '+a.titel);
  addLog(`Ambition erfüllt: Man nennt ${h||'dich'} nun „${a.titel}“. ${bonus(a.k)}, dauerhaft.`,true,'good');try{chronAdd('hist',`Ehrenname „${a.titel}“`);}catch(e){}try{AUDIO.sfx('win');}catch(e){}if(!botAn())toast(`Ambition erfüllt: ${a.titel}`);}
function pruefen(runde){if(!an())return;const a=st().act;if(!a||a.done||a.e!==ep())return;const f=S.player;if(!DEF[a.k]||!own(f).length)return;
  if(runde&&DEF[a.k].tick)try{DEF[a.k].tick(f,a);}catch(e){console.warn('Ambition',e);}
  const v=stand(a,f);if(v>=a.z){erfuellt(a);return;}
  if(!a.half&&(v-a.s)*2>=a.z-a.s){a.half=1;addLog(`Ambition „${DEF[a.k].n}“: Die Hälfte ist geschafft (${v.toLocaleString('de-DE')} von ${a.z.toLocaleString('de-DE')}).`,true,'good');}}
return{DEF,an,st,bauen,stand,anteil,angebot,anbieten,offen,waehlen,ablehnen,pruefen,erfuellt,bonus,lage};})();
// ---------- Oberfläche: Wahl, Stand unter „Ziele“, Wertungsblatt an der Wende ----------
// „neu|alt“: das eigene Bild der Ambition, sonst (andere Zeit, noch nicht geladen) das bisherige
const amKey=k=>{const L=String(k).split('|');return L.find((x,i)=>i===L.length-1||heroImg(x,0,false));};
const amWertBg=e=>{const n=`amb_wertung_${eraOf(e)}1`;return PKOF[n]&&pkUrl(n)||`img/ep_${e}.webp`;};
const amBild=(k,s)=>{try{return heroImg(amKey(k),s||0,true)||`img/ep_${ep()}.webp`;}catch(e){return`img/ep_${ep()}.webp`;}};
function amNach(){for(const q of[600,2000,4500])setTimeout(()=>{if(!SZ.auf||!SZ.el.classList.contains('amb'))return;SZ.el.querySelectorAll('[data-ab]').forEach(e=>{const u=amBild(e.dataset.ab,+e.dataset.as||0);if(u&&!u.startsWith('data:image/gif'))e.style.backgroundImage=`url('${u}')`;});},q);}
const amHg=(k,s)=>`data-ab="${k}" data-as="${s||0}" style="background-image:url('${amBild(k,s)}')"`;
let AM_BOTE=null;
const amOffenSz=()=>SZ.auf&&SZ.el.classList.contains('amb');
function amWahlKarten(L){return L.map((a,i)=>{const D=AMBI.DEF[a.k];return`<article><i class="bi" ${amHg(D.img,i)}></i><div><h2>${esc(D.n)}</h2><p>${esc(a.txt)}</p><p class="ti">${SIEG(D.i)}<span><b>${esc(a.titel)}</b><small>${AMBI.bonus(a.k)}, dauerhaft</small></span></p><button class="szc" data-amw="${a.k}">Das soll es sein</button></div></article>`;}).join('');}
function zeigWahl(done){const weiter=done||(()=>{const L=AM_BOTE;AM_BOTE=null;if(L&&L[2]===S.turn)boteZeigen(L[0],L[1]);});const L=AMBI.offen();if(!L){weiter();return false;}
  S.ambi.offen.gezeigt=1;const kopf=`<h1>Was soll diese Zeit bringen?</h1><p class="szm">Eine Ambition für das Zeitalter ${esc(EPOCHS[ep()].gen)}. Gelingt sie, bleibt der Titel für immer.</p>`;
  if(!SZ.ok()){showModal(`<h2>Was soll diese Zeit bringen?</h2><div class="list">${L.map(a=>`<button class="rcard evopt" data-amw="${a.k}"><b>${esc(AMBI.DEF[a.k].n)}</b><small>${esc(a.txt)} Titel „${esc(a.titel)}“: ${AMBI.bonus(a.k)}.</small></button>`).join('')}</div>`,[{label:'Ohne Ambition weiter',fn:()=>{AMBI.ablehnen();weiter();}},{label:'Später',fn:weiter}]);
    document.querySelectorAll('#dialog [data-amw]').forEach(b=>b.onclick=()=>{AMBI.waehlen(b.dataset.amw);closeModal();refresh();weiter();});return true;}
  boteWeg();SZ.zeigen('amb awa',`<div class="szbg" ${amHg('amb_wahl|ev_thron',ep())}></div><div class="szv"></div><header>${kopf}</header><div class="amk">${amWahlKarten(L)}</div><button class="amx" data-amx>Ohne Ambition weiter</button>`,weiter);amNach();AUDIO.sfx('horn');return true;}
function amFort(a){const v=AMBI.stand(a);return`<div class="amp"><i style="width:${Math.round(AMBI.anteil(a)*100)}%"></i></div><small>${a.done?'Erfüllt':`${Math.min(v,a.z).toLocaleString('de-DE')} von ${a.z.toLocaleString('de-DE')} ${esc(a.u)}`}</small>`;}
function amZiele(){const A=AMBI.st(),a=A.act&&A.act.e===ep()?A.act:null;let h='';
  if(a){const D=AMBI.DEF[a.k];h+=`<h3>Ambition dieser Zeit</h3><div class="amz"><i style="background-image:url('${amBild(D.img,0)}')"></i><div><b>${esc(D.n)}</b><p>${esc(a.txt)}</p>${amFort(a)}<p class="ti">${a.done?'Titel errungen: ':'Winkt: '}<b>${esc(a.titel)}</b>, ${AMBI.bonus(a.k)}</p></div></div>`;}
  else if(AMBI.offen())h+=`<h3>Ambition dieser Zeit</h3><button class="btn block primary" data-amauf>Ambition wählen</button>`;
  if(A.titel.length)h+=`<h3>Errungene Titel</h3>${amTitel(A.titel)}`;return h;}
const amTitel=L=>`<ul class="kapl amt">${L.map(t=>`<li><i>${SIEG(AMBI.DEF[t.k]?AMBI.DEF[t.k].i:'gb')}</i><span><b>${esc(t.n)}</b><small>${esc(EPOCHS[t.e].name)}${t.h?`, ${esc(t.h)}`:''} · ${AMBI.DEF[t.k]?AMBI.bonus(t.k):''}</small></span></li>`).join('')}</ul>`;
// Was in der zu Ende gehenden Epoche gelang (vor dem Wechsel gesammelt)
function amSammeln(){const f=S.player,e=ep(),A=AMBI.st(),L=provsOf(f),M=PLAYABLE.filter(x=>x!=='horde'&&alive(x)&&provsOf(x).length).sort((a,b)=>facPower(b)-facPower(a));
  let wz=0;for(const i of L)for(const x of S.prov[i].wz||[])if(x.e===e)wz++;const C=(S.chron||[]).filter(x=>x.e===e);
  const a=A.act&&A.act.e===e?A.act:null;return{e,neu:e+1,rang:M.indexOf(f)+1,von:M.length,top:M.slice(0,4).map(x=>[x,FACTIONS[x].name,provsOf(x).length]),p:L.length,
    werke:wz+C.filter(x=>x.k==='wonder').length,staedte:L.filter(i=>lvlOf(i)>=3).length,kunst:epochTechCount(f,e),ehen:C.filter(x=>/^Hochzeit/.test(x.txt||'')).length,throne:C.filter(x=>x.k==='ruler').length,
    herr:(()=>{try{return dynOf(f).ruler.n;}catch(x){return'';}})(),amb:a?{k:a.k,n:AMBI.DEF[a.k].n,titel:a.titel,done:!!a.done,v:AMBI.stand(a),z:a.z,u:a.u}:null};}
function amWertHtml(W){const x=W.kap,K=x&&KAP[x.k],a=W.amb,me=S.player,zahl=(n,l,s)=>!n?'':`<li><b>${n}</b><span>${l}${s?`<small>${s}</small>`:''}</span></li>`;
  const rang=W.top.map((t,i)=>[i+1,...t]);if(W.rang>4)rang[3]=[W.rang,me,FACTIONS[me].name,W.p];
  return`<div class="szbg" style="background-image:url('${amWertBg(W.e)}')"></div><div class="szv"></div><section class="aml"><p class="ey">Das Zeitalter ${esc(EPOCHS[W.e].gen)} endet</p><h1>${K?`Die Zeit der ${esc(kapPl(x.k))}`:esc(EPOCHS[W.e].name)}</h1><p class="sa">${K?esc(K.s):'Was blieb, erzählen die Enkel.'}</p>
   ${a?`<div class="ama${a.done?' ja':''}"><i>${SIEG(AMBI.DEF[a.k]?AMBI.DEF[a.k].i:'gb')}</i><span><b>${a.done?esc(a.titel):esc(a.n)}</b><small>${a.done?`Ambition „${esc(a.n)}“ erfüllt · ${AMBI.bonus(a.k)}, dauerhaft`:`Nicht vollendet: ${a.v.toLocaleString('de-DE')} von ${a.z.toLocaleString('de-DE')} ${esc(a.u)}`}</small></span></div>`:''}
   <ul class="amn">${zahl(W.werke,W.werke===1?'Werk vollendet':'Werke vollendet')}${zahl(W.siege,W.siege===1?'Sieg im Feld':'Siege im Feld',`Belagerungen ${W.bel}, Abwehren ${W.abw}`)}${zahl(W.staedte,W.staedte===1?'große Stadt':'große Städte',`${W.p0} → ${W.p} Orte`)}${zahl(W.kunst,'Künste erforscht')}${zahl(W.ehen,W.ehen===1?'Hochzeit':'Hochzeiten',`unter ${esc(W.herr)}`)}</ul>
   <button class="szc" data-amweiter>Die neue Zeit beginnt</button></section>
   <aside class="szg amr"><h3>Unter den Mächten der Welt</h3><p class="gr"><b>${W.rang}.</b> <span>von ${W.von}</span></p><ol>${rang.map(([n,f,nm,p])=>`<li class="${f===me?'ich':''}"><em>${n}.</em><span class="crest" style="${cst(f)}"></span><span><b>${esc(nm)}</b><small>${p} ${p===1?'Ort':'Orte'}</small></span></li>`).join('')}</ol></aside>`;}
function zeigWertung(W,done){SZ.zeigen('amb awt',amWertHtml(W),done);AUDIO.sfx('horn');}
SZ.el.addEventListener('click',e=>{if(!SZ.el.classList.contains('amb'))return;const b=e.target.closest('[data-amw],[data-amx],[data-amweiter]');if(!b)return;AUDIO.sfx('click');
  if(b.dataset.amw){if(AMBI.waehlen(b.dataset.amw)){toast(`Ambition: ${AMBI.DEF[b.dataset.amw].n}. Den Stand findest du unter Reich, Ziele.`);try{refresh();}catch(er){}}}else if(b.hasAttribute('data-amx'))AMBI.ablehnen();SZ.weg();});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#dialog [data-amauf]')){AUDIO.sfx('click');closeModal();zeigWahl();}});
// Einhängen: Runde, Wende, Lagebericht, Hinweise, Ziele, Buchende
{const _n=newRound;newRound=function(){const r=_n.apply(this,arguments);try{if(AMBI.an()){AMBI.pruefen(true);AMBI.anbieten();}}catch(e){console.warn('Ambitionen',e);}return r;};}
{const _d=doEpoch;doEpoch=function(){let W=null;try{if(AMBI.an()){AMBI.pruefen(true);W=amSammeln();}}catch(e){console.warn('Wertung',e);}const r=_d.apply(this,arguments);
  try{if(W){const A=AMBI.st(),B=(S.books||[])[S.books.length-1]||{};Object.assign(W,{siege:B.wins||0,bel:B.sieges||0,abw:B.defw||0,p0:B.prov?B.prov[0]:W.p,kap:S.kapNeu?{k:S.kapNeu.k}:null});A.wert=W;A.act=null;A.offen=null;}}catch(e){console.warn('Wertung',e);}return r;};}
// Die Wertung der alten Zeit steht vor dem Bild der neuen (vorher kam sie nach Volk und Glauben)
function wertungZuerst(los){let W=null;try{if(AMBI.an()){const A=AMBI.st();if(A.wert&&A.wert.neu===ep()){W=A.wert;if(SZ.ok())A.wert=null;}}}catch(e){console.warn('Wertung',e);}
  if(!W||!SZ.ok())return false;S.kapNeu=null;try{closeModal();zeigWertung(W,los);return true;}catch(e){console.warn('Wertungsblatt',e);return false;}}
{const _e=epochChoices;epochChoices=function(done){let W=null;try{if(AMBI.an()){const A=AMBI.st();if(A.wert&&A.wert.neu===ep())W=A.wert;A.wert=null;}}catch(e){console.warn('Wertung',e);}
  const wahl=()=>{try{if(AMBI.an()){AMBI.anbieten();}if(AMBI.an()&&AMBI.offen()&&!S.ambi.offen.gezeigt&&evFrei()){zeigWahl(done);return;}}catch(e){console.warn('Ambitionen',e);}done();};
  if(!W||!SZ.ok()){return _e.call(this,wahl);}
  S.kapNeu=null;try{closeModal();zeigWertung(W,()=>_e(wahl));}catch(e){console.warn('Wertungsblatt',e);_e(wahl);}};}
{const _a=afterAction;afterAction=function(){const r=_a.apply(this,arguments);try{if(AMBI.an()&&!S.over&&$('#modal').hidden&&!SZ.auf&&!BATTLE){const L=AMBI.offen();if(L&&!S.ambi.offen.gezeigt&&evFrei()){evZahl();zeigWahl();}}}catch(e){console.warn('Ambitionen',e);}return r;};}
{const _z=boteZeigen;boteZeigen=function(mine,gl){if(amOffenSz()){AM_BOTE=[mine,gl,S.turn];return;}return _z.apply(this,arguments);};}
{const _l=botListe;botListe=function(){return _l.apply(this,arguments).map(x=>/^Ambition /.test(x.t)?Object.assign(x,{r:1.5}):x).sort((a,b)=>a.r-b.r);};}
{const _b=botBild;botBild=function(t,k){if(/^Ambition /.test(t)){const u=heroImg('ev_triumph',0,true)||heroImg('ev_thron',0,true);if(u)return u;}return _b.apply(this,arguments);};}
RSZ_B.ambi='thron';RAT_SUB.ambi='Ein Ziel für dieses Zeitalter, mit bleibendem Titel.';
{const _t=todoItems;todoItems=function(){const out=_t();try{if(S&&!S.over&&AMBI.an()&&AMBI.offen())out.push({k:'ambi',ico:'',img:'ev_thron',pr:8,t:'Wähle eine Ambition',go:()=>zeigWahl()});}catch(e){console.warn('Ambition Hinweis',e);}return out;};}
{const _v=victoryHtml;victoryHtml=function(){let h=_v.apply(this,arguments);try{if(AMBI.an())h=amZiele()+h;}catch(e){console.warn('Ambition Ziele',e);}return h;};}
{const _r=rszHtml;rszHtml=function(){let h=_r.apply(this,arguments);try{const a=AMBI.an()&&!RSZ.reg&&AMBI.st().act;if(a&&a.e===ep())h=h.replace('</p></div>',`</p><p class="amrz">Ambition: <b>${esc(AMBI.DEF[a.k].n)}</b> · ${a.done?'erfüllt':`${Math.min(AMBI.stand(a),a.z).toLocaleString('de-DE')} von ${a.z.toLocaleString('de-DE')} ${esc(a.u)}`}</p></div>`);}catch(e){console.warn('Ambition Reich',e);}return h;};}
{const _k=kapEnde;kapEnde=function(){try{if(AMBI.an())AMBI.pruefen(true);}catch(e){}const r=_k.apply(this,arguments);try{const L=AMBI.an()?AMBI.st().titel:[],D=$('#dialog'),a=D.querySelector('.actions');if(L.length&&a)a.insertAdjacentHTML('beforebegin',`<h3>Errungene Titel</h3>${amTitel(L)}`);}catch(e){console.warn('Titel am Ende',e);}return r;};}
{const st=document.createElement('style');st.textContent=`
#szene.amb .szbg{background-position:center 30%}#szene.amb .szv{background:linear-gradient(90deg,#0d0a07f0,#0d0a07b0 55%,#0d0a0770),linear-gradient(#0d0a0730,#0d0a07d8)}
.awa header{position:absolute;left:var(--l);top:28px;right:calc(var(--r) + 66px)}#szene.awa header p{margin-top:8px;font-size:19px}
.amk{position:absolute;left:var(--l);right:var(--r);top:128px;bottom:max(86px,calc(env(safe-area-inset-bottom) + 76px));display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));grid-auto-rows:100%;gap:18px}
.amk article{display:flex;flex-direction:column;min-height:0;overflow:hidden;border-radius:12px;background:linear-gradient(180deg,#1d1812,#14100c);border:1px solid #e8c98a3a;box-shadow:0 16px 40px #000b}.amk .bi{flex:1 1 42%;min-height:90px;background:center 30%/cover;-webkit-mask:linear-gradient(#000 70%,#0000);mask:linear-gradient(#000 70%,#0000)}
.amk article>div{flex:0 0 auto;display:flex;flex-direction:column;gap:10px;padding:0 18px 18px}#szene .amk h2{font-size:25px}#szene .amk p{font-size:17px;line-height:1.3;min-height:66px}
#szene .amk .ti{display:grid;grid-template-columns:44px 1fr;gap:11px;align-items:center;min-height:52px}.ti svg,.ama svg{width:30px;height:30px}.amk .ti>svg{width:44px;height:44px;padding:7px;border-radius:50%;background:#2a2319;border:2px solid #8a6a38}.amk .ti b{display:block;font:700 19px/1.12 Alegreya,serif;color:#ffe3a3}.amk .ti small{display:block;font-size:15.5px;color:#cbbd9f}
#szene .amx{position:absolute;left:50%;transform:translateX(-50%);bottom:max(22px,env(safe-area-inset-bottom));min-height:46px;padding:0 24px;font:700 18px/46px Alegreya,serif;color:#e9c277;white-space:nowrap}
.aml{position:absolute;left:var(--l);top:26px;bottom:max(22px,env(safe-area-inset-bottom));width:min(640px,calc(100% - var(--l) - var(--r) - 380px));display:flex;flex-direction:column;justify-content:center;gap:16px}
#szene .aml .ey{font-size:19px;color:#e9c277}#szene .aml h1{font-size:clamp(36px,6vh,50px)}#szene .aml .sa{font-size:21px;line-height:1.35;color:#f0e5cc;max-width:540px;text-shadow:0 1px 6px #000}
.ama{display:grid;grid-template-columns:58px 1fr;gap:14px;align-items:center}.ama i{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:#2a2319;border:3px solid #6f6350;filter:grayscale(.8)}.ama.ja i{border-color:#ffdf9a;filter:none;box-shadow:0 0 22px #ffcf6a66}.ama b{display:block;font:700 24px/1.1 Alegreya,serif;color:#cbbd9f}.ama.ja b{color:#ffe3a3}.ama small{display:block;font-size:16.5px;color:#cbbd9f}
.amn{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px 22px}.amn li{display:grid;grid-template-columns:54px 1fr;gap:10px;align-items:center;margin:0!important;padding:0!important;border:0!important;background:none!important}.amn li:before{content:none!important}.amn li>b{font:700 34px/1 Alegreya,serif;color:#e9c277;text-align:right}.amn span{font:700 18px/1.15 Alegreya,serif}.amn small{display:block;font:500 15px/1.2 'Alegreya Sans',sans-serif;color:#cbbd9f}
.aml .szc{max-width:340px;flex:none}
.amr{position:absolute;right:var(--r);top:86px;width:320px;padding:18px 20px}.amr .gr{display:flex;align-items:baseline;gap:10px;margin:8px 0 12px}.amr .gr b{font:700 58px/1 Alegreya,serif;color:#ffe3a3}.amr .gr span{font-size:18px;color:#cbbd9f}.amr ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}.amr li{display:grid;grid-template-columns:30px 34px 1fr;gap:10px;align-items:center;margin:0!important;padding:5px 6px!important;border:0!important;border-radius:8px;background:none!important}.amr li:before{content:none!important}.amr li.ich{background:linear-gradient(90deg,#c79a4c55,#c79a4c10)!important}.amr em{font:700 18px Alegreya,serif;font-style:normal;color:#e9c277}.amr .crest{width:34px;height:40px}.amr li b{display:block;font:700 17px/1.15 Alegreya,serif}.amr li small{display:block;font-size:14px;color:#cbbd9f}
.amz{display:grid;grid-template-columns:120px 1fr;gap:14px;margin:6px 0 14px}.amz>i{border-radius:8px;background:center/cover;min-height:110px}.amz b{font:700 19px/1.15 Alegreya,serif;color:#ffe3a3}.amz p{margin:4px 0!important;font-size:16px}.amz .ti b{font-size:inherit}.amz small{font-size:15px;color:#cbbd9f}.amp{height:8px;border-radius:4px;background:#ffffff22;overflow:hidden;margin:6px 0 3px}.amp i{display:block;height:100%;background:#a9d07f}
#szene .amrz{margin-top:4px;font-size:16px;color:#e9c277;text-shadow:0 1px 6px #000}#szene .amrz b{color:#ffe3a3}`;document.head.appendChild(st);}
// Schauplätze oben: Wörter statt Kasten (v309)
{const st=document.createElement('style');st.textContent=`body.neu #thSel{background:none!important;border:0!important;box-shadow:none!important;gap:0!important;padding:0!important}body.neu #thSel button{font:700 17px/40px Alegreya,serif!important;padding:0 11px!important;color:#cbbd9f!important;background:none!important;border-radius:0!important;text-shadow:0 1px 5px #000,0 0 10px #000}body.neu #thSel button.on{color:#ffdf9a!important;box-shadow:inset 0 -2px #ffdf9a!important}`;document.head.appendChild(st);}
