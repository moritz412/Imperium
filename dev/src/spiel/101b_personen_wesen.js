/* ===================== PERSONEN: WESEN, GEDÄCHTNIS, VORZEICHEN (31.12., dev/docs/konzept_personen.md) =====================
   Zu Wunsch und Makel (101) kommen Herkunft, eine Stärke, ein Gedächtnis und Worte statt Treuezahlen. Alles hängt am Menschen (obj.pe):
   hp Heimatort, tg Stärke, g Gedächtnis [{t,s,g}], kr Kränkungen, vz Vorzeichen, le Lehrer, son Nachkomme. S.pe.sp hält, was viel später wiederkehrt. */
// ---------- Wörter je Kultur (immer mit Artikel im passenden Fall) ----------
const PE_FEIER={med:['einen Festzug','einen Festzug','einen Festzug','eine Parade','eine Parade'],nord:['ein Siegesmahl','ein Siegesmahl','einen Festzug','eine Parade','eine Parade'],alt:'einen Festzug',orient:'einen Festzug mit Trommeln',
  indien:'einen Umzug mit Elefanten',steppe:'ein großes Gelage',china:'einen feierlichen Empfang',japan:'ein Siegesfest',korea:'einen feierlichen Empfang',suedost:'einen Festumzug',afrika:'ein Fest mit Trommeln',amerika:'ein Fest auf dem großen Platz'};
function peWort(k){const f=S.player,g=peGrp(f),e=ep();
  if(k==='feier'){if(e===0&&facCul(f)==='latein')return'einen Triumph';const x=PE_FEIER[g]||PE_FEIER.med;return Array.isArray(x)?x[e]:x;}
  if(k==='tafel')return g==='steppe'?'deinem Zelt':g==='japan'?'deiner Halle':g==='amerika'?'deinem Rat':'deiner Tafel';
  if(k==='lehre')return g==='steppe'?'reiten':g==='amerika'?'zählen':'lesen';
  return'';}
// ---------- Herkunft ---------- [Epoche von, bis, Text]
const PE_HER={
 med:[[0,0,'Sohn eines Veteranen aus {stadt}'],[0,0,'Enkel eines Freigelassenen aus {stadt}'],[0,1,'Gutsbesitzer aus der Gegend von {stadt}'],[0,2,'Sohn eines Reeders aus {stadt}'],[1,2,'Sohn eines Stadtrichters aus {stadt}'],[1,2,'Dritter Sohn eines Grundherrn bei {stadt}'],[2,3,'Sohn eines Tuchhändlers aus {stadt}'],[3,4,'Sohn eines Notars aus {stadt}'],[3,4,'Aus verarmtem Adel bei {stadt}'],[3,4,'Enkel eines Büchsenmachers aus {stadt}']],
 nord:[[0,1,'Sohn eines Schmieds aus {stadt}'],[0,0,'Als Geisel bei Fremden aufgewachsen'],[0,1,'Aus einer alten Sippe bei {stadt}'],[0,2,'Sohn eines Pferdezüchters bei {stadt}'],[1,2,'Dritter Sohn eines Grundherrn bei {stadt}'],[1,2,'Sohn eines Schiffbauers aus {stadt}'],[2,3,'Sohn eines Tuchhändlers aus {stadt}'],[3,4,'Pfarrerssohn aus {stadt}'],[3,4,'Aus verarmtem Adel bei {stadt}'],[3,4,'Sohn eines Kaufmanns aus {stadt}']],
 alt:[[0,1,'Sohn eines Karawanenführers aus {stadt}'],[0,1,'Enkel eines Tempelschreibers aus {stadt}'],[0,1,'Aus einer Familie von Pferdezüchtern bei {stadt}'],[0,1,'Sohn eines Töpfers aus {stadt}']],
 orient:[[0,4,'Sohn eines Karawanenführers aus {stadt}'],[0,4,'Enkel eines Richters aus {stadt}'],[0,4,'Sohn eines Kupferschmieds aus {stadt}'],[1,4,'Aus einer Familie von Pferdezüchtern bei {stadt}']],
 indien:[[0,4,'Sohn eines Dorfvorstehers bei {stadt}'],[0,3,'Aus einer Familie von Elefantenführern bei {stadt}'],[0,4,'Enkel eines Tuchhändlers aus {stadt}'],[0,4,'Am Tempel von {stadt} erzogen']],
 steppe:[[0,4,'Aus einer Sippe von Hirten bei {stadt}'],[0,4,'Sohn eines Falkners bei {stadt}'],[0,4,'Mit neun Jahren zum ersten Mal in den Krieg geritten'],[0,4,'Als Waise im Zelt deines Vaters aufgewachsen']],
 china:[[0,4,'Sohn eines Bauern bei {stadt}'],[0,4,'Aus einer Beamtenfamilie in {stadt}'],[0,4,'Enkel eines Seidenhändlers aus {stadt}'],[1,4,'Über die Prüfungen aus {stadt} an den Hof gekommen']],
 japan:[[0,4,'Zweiter Sohn eines Kriegers aus {stadt}'],[0,4,'Aus einer alten Familie bei {stadt}'],[1,4,'Im Tempel bei {stadt} erzogen'],[0,4,'Sohn eines Schwertschmieds aus {stadt}']],
 korea:[[0,4,'Aus einer Beamtenfamilie in {stadt}'],[0,4,'Sohn eines Fischers bei {stadt}'],[1,4,'Im Kloster bei {stadt} erzogen'],[0,4,'Enkel eines Grenzwächters bei {stadt}']],
 suedost:[[0,4,'Sohn eines Bootsbauers aus {stadt}'],[0,4,'Enkel eines Gewürzhändlers aus {stadt}'],[0,4,'Aus einer Familie von Reisbauern bei {stadt}'],[0,4,'Am Tempel von {stadt} erzogen']],
 afrika:[[0,4,'Sohn eines Eisenschmieds aus {stadt}'],[0,4,'Enkel eines Goldhändlers aus {stadt}'],[0,4,'Aus einer Familie von Viehhirten bei {stadt}'],[0,4,'Sohn eines Erzählers aus {stadt}']],
 amerika:[[0,4,'Sohn eines Maisbauern bei {stadt}'],[0,4,'Enkel eines Fernhändlers aus {stadt}'],[0,4,'Aus einer Familie von Läufern bei {stadt}'],[0,4,'Sohn eines Webers aus {stadt}']]};
function peHerkunft(p){const q=p.obj.pe,f=S.player,st=q.hp!=null&&PROV_DEF[q.hp]?keDo(q.hp):'der Hauptstadt';if(q.son)return`Sohn von ${q.son}`;if(q.sch)return`Schüler von ${q.sch}`;if(q.le)return`Dein alter Lehrer aus ${st}`;
  const k=peVerwandt(p);if(k)return`${k.sex==='f'?'Deine':'Dein'} ${relOf(dynOf(f),k)}`;
  const L=(PE_HER[peGrp(f)]||PE_HER.med).filter(x=>ep()>=x[0]&&ep()<=x[1]),x=(L.length?L:PE_HER.med)[peHex(p.n+'her')%(L.length||PE_HER.med.length)];return x[2].replace('{stadt}',st);}
// Der Mensch im Stammbaum, auch wenn er gerade ein Heer oder eine Provinz führt
function peVerwandt(p){const D=S.fac[S.player].dyn;if(!D)return null;if(p.rolle==='fam')return p.obj;return p.obj.fam!=null?(D.kids||[]).concat(D.kin||[]).find(k=>k.id===p.obj.fam)||null:null;}
// ---------- Eine Stärke neben dem Makel ----------
const PE_T={tapfer:'Tapfer',klug:'Klug',gerecht:'Gerecht',beliebt:'Beliebt',fromm:'Fromm',belesen:'Belesen',vorsichtig:'Vorsichtig',freigebig:'Freigebig'};
const PE_TN={geiz:['freigebig'],zorn:['vorsichtig'],grausam:['gerecht','beliebt'],trunk:['fromm'],schuld:['klug'],eitel:[]};
const PE_TSATZ={tapfer:'Wo es eng wird, steht {er} vorn.',klug:'{Er} fragt lange und irrt selten.',gerecht:'Wen {er} bestraft, der bekommt vorher Gehör.',beliebt:'Auf der Straße grüßt man {ihn} zuerst.',fromm:'{Er} betet, bevor {er} entscheidet, und entscheidet dann schnell.',belesen:'{Er} kennt die Fehler deiner Vorgänger auswendig.',vorsichtig:'{Er} sieht die Falle meist vor den anderen.',freigebig:'{Er} schenkt lieber, als {er} besitzt.'};
const peEigen=q=>`${PE_T[q.tg]||'Klug'} und ${PE_M[q.m].toLowerCase()}`.replace('und trinkt','und trinkt gern').replace('und verschuldet','und hoch verschuldet');
// Alte Spielstände und neue Leute: Fehlendes ergänzen
function peGanz(p){const q=p.obj.pe,f=S.player;if(!q)return;if(!q.tg){const L=Object.keys(PE_T).filter(t=>!(PE_TN[q.m]||[]).includes(t));q.tg=L[peHex(p.n+'tg')%L.length];}
  if(!q.g)q.g=[];if(q.hp==null){const L=p.rolle==='gov'?regOwn(f,p.ort):provsOf(f);if(L.length)q.hp=L[peHex(p.n+'hp')%L.length];}
  if(p.rolle==='off'&&q.le==null){const da=peListe().some(x=>x.obj.pe.le);q.le=!da&&!q.son&&!q.sch&&(q.a>=38||RAT_O.includes(p.ort))?1:0;if(q.le)q.a=Math.max(q.a,52);}}
// ---------- Gedächtnis ----------
function peMerk(p,s,g){const q=p.obj.pe;if(!q)return;q.g=(q.g||[]).filter(x=>x.s!==s).concat([{t:S.turn,s:peV(p.obj,s),g:g||0}]).slice(-8);}
const PE_GAB={amt:['Du hast {ihm} den Rang gegeben, den {er} wollte.','Du hast {ihm} den Rang verweigert.'],kommando:['Du hast {ihm} mehr Männer anvertraut.','Du hast {ihm} kein größeres Kommando gegeben.'],rache:['Du hast {ihm} Vergeltung versprochen.','Du hast {seine} Rache nicht zu deiner gemacht.'],
  bau:['Du hast {seinen} Bau bezahlt.','Für {seinen} Bau war kein Gold da.'],heirat:['Du hast {seine} Ehe gestiftet.','Du hast {ihm} deinen Segen zur Ehe versagt.'],ruhe:['Du hast die Grenze gesichert, als {er} bat.','Du hast {seine} Sorge um die Grenze abgetan.'],
  geiz:['Du hast {ihm} {seinen} Anteil gezahlt.','Du hast {ihm} {seinen} Anteil verweigert.'],zorn:['Du hast {ihn} nach einem Wutausbruch gedeckt.','Du hast {ihn} für einen Wutausbruch büßen lassen.'],trunk:['Du hast {ihm} einen Arzt geschickt.','Du hast {ihm} beim Trinken nicht geholfen.'],
  schuld:['Du hast {seine} Schulden beglichen.','Du hast {ihn} mit {seinen} Schulden allein gelassen.'],eitel:['Du hast {ihn} vor allen gefeiert.','Du hast {ihm} den Ruhm nicht gegönnt.'],grausam:['Du hast {seine} Härte gebilligt.','Du hast {seine} Härte getadelt.']};
// Siege und Städte: aus genDeed (032), nur für die Leute dieser Runde
function peTatMerk(a,k){try{if(!S||a.f!==S.player||!a.gen||!a.gen.pe||!S.pe||!S.pe.L||!S.pe.L[a.gen.pe.id])return;const q=a.gen.pe,o=keDo(a.p),p={obj:a.gen};
  if(k==='c'){q.nimm={pi:a.p,t:S.turn};peMerk(p,`{Er} hat ${o} für dich genommen.`,2);}else if(k==='w'||k==='d'){q.g=(q.g||[]).filter(x=>x.g!==3);peMerk(p,`Gemeinsamer Sieg bei ${o}.`,3);}}catch(e){}}
// ---------- Nähe: Verhalten statt Zahl ----------
function peLoyZ(p){const o=p.obj;return o.loy!=null?o.loy:o.loyal?80:o.groll?20:60;}
function peNaehe(p){const q=p.obj.pe,l=peLoyZ(p);if(q.st==='rival')return(q.vz||[]).length>1?0:1;return q.st==='treu'?4:l>=78?4:l>=48?3:l>=30?2:1;}
const PE_NAH=['Geht eigene Wege','Verbittert','Zurückhaltend','Verlässlich','Treu ergeben'];
const PE_VERH=[
 [['{Er} empfängt Gäste, die niemand gemeldet hat.'],['{Seine} Wachen fragen deine Boten nach dem Namen.'],['Die Männer sehen erst zu {ihm} und dann zu dir.','gen'],['Aus der Provinz schreibt dir nur noch {sein} Schreiber.','gov']],
 [['{Er} bleibt {tafel} fern.'],['{Er} lässt deine Boten vor der Tür warten.'],['Wenn dein Name fällt, wechselt {er} das Thema.']],
 [['{Er} antwortet dir höflich und sehr kurz.'],['{Seine} Berichte kommen später als früher.','gen gov off'],['Beim Reden sieht {er} an dir vorbei.']],
 [['{Er} tut, was vereinbart ist, und sagt, wenn es nicht geht.'],['{Seine} Berichte sind kurz und stimmen.','gen gov off'],['{Er} widerspricht dir unter vier Augen und nie vor anderen.']],
 [['{Er} schickt dir auch schlechte Nachrichten sofort.'],['Im Lager lässt {er} zuerst auf dich trinken.','gen'],['{Er} fragt nicht, warum. {Er} fragt, wann.'],['{Er} bleibt, bis du gegangen bist.','off fam']]];
function peVerhalten(p){const n=peNaehe(p),L=PE_VERH[n].filter(x=>!x[1]||x[1].split(' ').includes(p.rolle)),x=L[peHex(p.n+n)%L.length];return peFuell(p,x[0]);}
// Worte für alle anderen (Statthalter, Verwandte, Räte ohne eigene Geschichte)
const peWorte=v=>v>=75?'steht fest zu dir':v>=55?'ist zuverlässig':v>=40?'tut seine Pflicht':v>=25?'ist unzufrieden':'hört nicht mehr auf dich';
// In fremden Fenstern: Zahl für Geschichten und Mehrspieler, Worte im freien Spiel
const peTw=(zahl,wort)=>peAn()?wort:zahl;
// ---------- Platzhalter ----------
// Reiche im dritten Fall: „mit den Samniten“, „dem Osmanischen Reich“, „der Ming-Dynastie“, „Karthago“
const PE_VOLK=/^(Samniten|Arverner|Odrysen|Keltiberer|Etrusker|Illyrer|Dakier|Numider|Lusitaner|Belger|Boier|Germanen|Briten|Westgoten|Ostgoten|Wikinger|Gallier|Seldschuken|Azteken|Muisca|Mapuche|Purépecha|Komantschen|Inka|Marathen|Xiongnu|Rouran|Mongolen|Jurchen|Hunnen|Sachsen|Garamanten|Mauren|Langobarden|Alanen|Gepiden|Wenden|Sueben|Thüringer|Balten|Sassaniden|Nordleute|Dänen|Vandalen|Franken|Alemannen|Burgunder|Hephthaliten|Polanen|Nordmänner|Svear|Angelsachsen|Fatimiden|Chasaren|Petschenegen|Karmaten|Abbasiden|Zaiditen|Samaniden|Mamluken|Safawiden|Usbeken|Radschputen|Tuareg|Uesugi|Hosokawa|Imagawa|Uiguren von .*|Fürsten des .*|Scherifen von .*|Niederlande|Vereinigte Staaten|(Irische|Arabische|Freie) .*|.*(Stadtstaaten|-Sultanate|-Reiche)|(Nördliche|Östliche|Westliche|Südliche|Spätere) .*|Abtrünnige)$/;
function peReich(x){let n=x&&FACTIONS[x]?FACTIONS[x].name:null;if(!n)return'dem Feind';const beug=s=>s.replace(/^((?:[A-ZÄÖÜ][a-zäöüß]+(?:es|er|e) )+)(?=[A-ZÄÖÜĐÂ])/,m=>m.replace(/(es|er|e) /g,'en '));
  if(PE_VOLK.test(n)){n=beug(n);return'den '+(/(er|te|männer|lande|eiche|anate|Reiche|Königreiche|leute)$/.test(n)&&!/ von | des /.test(n)?n+'n':n.replace(/Stämme$/,'Stämmen').replace(/Völker$/,'Völkern'));}
  if(/(Dynastie|Kompanie|monarchie|schaft|Walachei| Republik|Kiewer Rus)$|^(Republik|Regentschaft) /.test(n))return'der '+(/^Kiewer/.test(n)?n:beug(n));
  if(/( Reich|-Reich|(Ptolemäer|Seleukiden|Mogul|franken)reich|staat|bund|-Hof|Shogunat|Orden|-Sultanat|-Khanat)$|^(Königreich|Vizekönigreich|Herzogtum|Großfürstentum|Großherzogtum|Sultanat|Emirat|Reich) /.test(n))return'dem '+beug(n);return n;}
const peKurz=n=>String(n||'').replace(/ (aus|von|vom|zu|van) .*$/,'');
function peFuell(p,s,c,kurz){let nn=kurz?1:0,nm=kurz?1:0;const f=S.player,o=p?p.obj:null,q=o?o.pe:null,pi=c&&c.pi!=null?c.pi:p?peOrt(p):null,x=c&&c.x||q&&q.x;c=c||{};
  const h=c.erbe!=null?null:dynHeir(f);let t=String(s).replace(/\{tat\}/g,()=>c.tat!=null?c.tat:p?peTat(p):'').replace(/\{(\w+)\}/g,(m,k)=>k==='n'?(x0=>nn++?peKurz(x0):x0)(c.n||p&&p.n||''):k==='m'?(nm++?peKurz(c.m):c.m||''):k==='kn'?(c.kn||''):k==='herr'?peHerr():k==='ort'?(pi!=null?keDo(pi):'deiner Stadt'):k==='x'?peReich(x):k==='xn'?(x&&FACTIONS[x]?FACTIONS[x].name:'Feind'):
    k==='reg'?(c.reg&&REG[c.reg]?REG[c.reg].name:'die Provinz'):k==='heer'?(c.heer||'ein Heer'):k==='erbe'?(c.erbe||h&&h.n||'der Erbe'):k==='verw'?(c.verw||'Verwandter'):k==='g'?(c.g||''):k==='tafel'?peWort('tafel'):k==='feier'?peWort('feier'):k==='lehre'?peWort('lehre'):m);
  if(o||c.sex)t=peV(o||{sex:c.sex},t);return t.replace(/ {2,}/g,' ').replace(/ ([.,])/g,'$1').trim();}
// ---------- Gutes und Schlechtes ----------
function peGut(p,s,d,treu){const q=p.obj.pe;q.vt=0;q.kr=0;q.vz=[];q.rsz=null;if(q.st==='rival'||treu)q.st=treu?'treu':'';if(treu)q.erf=(q.erf||0)+1;peLoy(p,d==null?20:d);if(s)peMerk(p,s,1);}
function peKraenk(p,s,d,w){const q=p.obj.pe;if(q.st==='treu')q.st='';q.kr=(q.kr||0)+(w==null?1:w);q.kt=S.turn;peLoy(p,-(d==null?15:d));if(s)peMerk(p,s,-1);if(q.kr>=1.5)peRival(p);}
function peRival(p){const q=p.obj.pe;if(q.st==='rival')return;q.st='rival';q.nx=Math.min(q.nx||0,S.turn+4);if(!(q.vz||[]).length)peZeichen(p);}
/* ---------- Vorzeichen: niemand fällt aus heiterem Himmel ab ----------
   Erstes Zeichen beim Bruch im Stillen, zweites frühestens 6 Runden später und erst, wenn der Spieler antworten konnte; danach erst kann er gehen.
   peReif fragt dasselbe für den Putsch (062) und den Abfall der Statthalter (072): deren eigene Warnung ist dann das zweite Zeichen. */
const PE_VZ={gen:[['{n} hat das letzte Siegesmahl ohne einen Trinkspruch auf dich beendet.','{n} lässt deine Befehle neuerdings zweimal vorlesen, bevor {er} sie befolgt.'],['Im Lager von {n} üben Männer, die auf keiner Liste stehen.','{n} hat die Unterführer getauscht. Die neuen kennt bei dir niemand.']],
 off:[['{n} kommt nur noch in den Rat, wenn {er} gerufen wird.','{n} hat {seine} Bücher aus dem Amt nach Hause tragen lassen.'],['Bei {n} gehen abends Gesandte aus und ein, die sich bei dir nicht gemeldet haben.','{n} hat Haus und Garten verkauft und verrät nicht, warum.']],
 gov:[['{n} schickt die Abgaben aus {reg} pünktlich, aber ohne ein Wort dazu.','In {reg} hängt dein Zeichen nicht mehr über jedem Tor. {n} nennt es ein Versehen.'],['{n} hat die Tore von {ort} mit eigenen Leuten besetzt.','{n} hält in {reg} Gericht, ohne deinen Namen zu nennen.']],
 fam:[['{n} fehlt beim Familienfest und lässt sich nicht entschuldigen.','{n} grüßt {erbe} nicht mehr.'],['Im Haus von {n} treffen sich Leute, die dir alle etwas übelnehmen.','{n} hat Geld geliehen, viel Geld, und will nicht sagen, wofür.']]};
function peZeichen(p){const q=p.obj.pe,V=q.vz||(q.vz=[]),n=Math.min(1,V.length),L=PE_VZ[p.rolle][n],s=peFuell(p,L[peHex(p.n+S.turn)%2],{reg:p.rolle==='gov'?p.ort:null});V.push(S.turn);if(V.length>2)q.vz=V.slice(-2);addLog(s,true,'warn');if(!q.g)q.g=[];q.zt=s;}
function peReif(o){try{if(!peAn()||!o||!o.pe||o.pe.ende||!S.pe||!S.pe.L||!S.pe.L[o.pe.id])return true;const p=peListe().find(x=>x.obj===o);if(!p)return true;const V=o.pe.vz||[];if(!V.length){peZeichen(p);return false;}return S.turn-V[0]>=4;}catch(e){return true;}}
function peKette(p){const q=p.obj.pe,V=q.vz||[];
  // Eine Kränkung, die niemand heilt, gärt bei stolzen Naturen weiter
  if(q.st!=='rival'&&q.kr>=.75&&q.st!=='treu'&&S.turn-(q.kt==null?S.turn:q.kt)>=8&&['eitel','zorn','grausam','geiz'].includes(q.m)&&Math.random()<.15){peRival(p);return false;}
  if(q.st!=='rival'){if(V.length&&S.turn-V[V.length-1]>=15&&peNaehe(p)>=3)q.vz=[];return false;}
  if(!V.length){peZeichen(p);return false;}if(V.length===1){if(S.turn-V[0]>=6&&(q.rsz||S.turn-V[0]>=16))peZeichen(p);return false;}
  return!!q.rsz&&!q.ab&&S.turn-V[1]>=5&&Math.random()<.2;}
// Der Mächtige nimmt mit, was er in der Hand hat; Grenze bleibt pk2Room (höchstens ein kleiner Teil des Reichs je Epoche)
function peAbfall(p){try{const f=S.player;if(S.turn<30||S.diff===0||!pk2F())return false;
  if(p.rolle==='gen'){const a=p.ort;if(a.units.length<4||a.boat||p.obj.fam||p.obj.leg||provsOf(f).length<8||pk2Room()<1)return false;fhMig(p.obj);fhPutsch(a);return true;}
  if(p.rolle==='gov'){const own=regOwn(f,p.ort);if(!hofOpt().abfall||own.length<2||provsOf(f).length<8||pk2Room()<1||p.obj.fam)return false;const G=p.obj;if(!pk2GovRevolt(f,p.ort,G,own,capitalOf(f)))return false;delete govsOf(f)[p.ort];return true;}
  }catch(e){console.warn('Personen',e);}return false;}
// ---------- Würdigung ----------
function peWuerde(n,q,E){if(!q)return'';const L=(q.g||[]).slice().sort((a,b)=>Math.abs(b.g)-Math.abs(a.g)||b.t-a.t),x=L[0],hk=E&&E.hk?E.hk+'. ':'';return` ${hk}${x?x.s:''}`.trimEnd();}
function peGedenk(n,rang,art,q,E,o){const P=peS(),b=o||{};P.tot=(P.tot||[]).concat([{n,rang,art,t:S.turn,face:b.face|0,e:b.e==null?ep():b.e,kp:b.kp,sex:b.sex||'m',age:q&&q.a||50,s:peWuerde(n,q,E).trim()}]).slice(-4);
  // Nachfolge: Jahre später steht jemand am Tor
  if(E&&E.rolle!=='fam'&&art!=='weg'&&b.sex!=='f')peSaat('waise',15+peHex(n)%7,{n,art,rang});}
// ---------- Was später wiederkehrt ----------
function peSaat(id,ab,c){const P=peS();P.sp=(P.sp||[]).filter(x=>x.at>S.turn-40).concat([{id,at:S.turn+ab,c:c||{}}]).slice(-14);}
