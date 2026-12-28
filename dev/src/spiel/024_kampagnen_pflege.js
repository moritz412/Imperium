/* ===================== Kampagnen-Pflege: heutige Regeln + zusätzliche Entscheidungen ===================== */
// 1) Sold: Viele Geschichten begannen nach den Umbauten (Dörfer, Steuern, Sold) tief im Minus. Die Heimat trägt den Fehlbetrag
//    vom Start als festen Betrag, höchstens den jetzigen Sold. Neue Truppen und Eroberungen rechnen wie immer.
// Nach dem Sieg läuft die Stütze in 20 Runden gleichmäßig aus.
const STZ_AUS=20;
const scenSold=(f,upk)=>{const Z=S&&S.scen;if(!Z||!Z.stz||f!==S.player)return 0;const rest=Z.stzT==null?1:clamp(1-(S.turn-Z.stzT)/STZ_AUS,0,1);return Math.min(Math.round(Z.stz*rest),Math.round(upk));};
{const _w=scenWin;scenWin=function(quiet){const Z=S.scen,neu=Z&&!Z.over;_w.apply(this,arguments);if(neu&&!quiet&&Z.res==='win'&&Z.stz){Z.stzT=S.turn;addLog(`Die Stütze aus Heimat und Hausschatz läuft aus. In ${STZ_AUS} Runden fehlen dir ${Z.stz} Gold je Runde.`,true,'info');}};}
// USA und Kaleb: 20 Runden Schonfrist, in denen keine fremde Macht die Hauptstadt angreift oder belagert.
function scenSchon(f,j){const Z=S&&S.scen;if(!Z||Z.over||(Z.id!=='usa'&&Z.id!=='kaleb')||f===S.player)return false;return S.turn<Z.t0+20&&j===PI[SCEN[Z.id].cap]&&S.prov[j].owner===S.player;}
// 2) Bauziele: Ist der Ort für das Gebäude zu klein, wächst er mit dem Schritt. Ist kein Bauplatz frei, kommt einer dazu (je Vorhaben einmal).
function scenBauReif(){const Z=S.scen;if(!Z||Z.over)return;const f=S.player,s=stState(f),g=s&&!s.done&&!s.end&&s.g;if(!g)return;
  const ks=g.build?[g.build[0]]:g.cond==='bau'?g.k:null,i=ks?PI[g.build?g.build[2]:g.p]:null;if(i==null||S.prov[i].owner!==f)return;
  const P=S.prov[i];if(ks.some(k=>(P.b[k]||0)>0||(P.build&&P.build.k===k)))return;
  const k=ks.reduce((a,b)=>(BLVL[b]||1)<(BLVL[a]||1)?b:a),B=BUILDINGS[k],need=BLVL[k]||1,ort=PROV_DEF[i].city||PROV_DEF[i].name;
  if(lvlOf(i)<need){P.lvl=need;P.gr=25;P.bad=0;addLog(`${ort} ist zur ${LVLN[need]} gewachsen. Damit kannst du hier bauen.`,true,'good');}
  if(B.kind!=='b'&&!B.free&&P.spk!==k&&slotsUsed(i)>=slotsOf(i)){P.spk=k;P.sp=(P.sp||0)+slotsUsed(i)-slotsOf(i)+1;addLog(`${ort} bekommt einen Bauplatz für dieses Vorhaben.`,true,'good');}}
{const _h=stHook;stHook=function(f,i){_h.apply(this,arguments);try{if(S.scen&&!S.scen.over&&f===S.player){if(i===0&&S.scen.stz==null){const I=income(f);S.scen.stz=I.net<-20?Math.ceil(-I.net):0;if(S.scen.stz)addLog(`Heimat und Hausschatz tragen ${S.scen.stz} Gold vom Sold deiner Heere, jede Runde.`,true,'info');}scenBauReif();}}catch(e){console.warn('Geschichte Pflege',e);}};}
{const _r=storyRound;storyRound=function(){try{if(S&&S.scen)scenBauReif();}catch(e){console.warn('Geschichte Pflege',e);}return _r.apply(this,arguments);};}
{const _sn=scenNeed;scenNeed=function(f,g){if(g&&g.cond==='gel')return 4+15*Math.max(1,(g.n||1)-(S.scen.flags.gel||0));return _sn(f,g);};}
SCEN.portugal.rules=Object.assign({},SCEN.portugal.rules,{fakt:1});// drei Faktoreien waren mit 5 bis 7 Provinzen nicht möglich
for(const st of SCEN.haudenosaunee.chapter.steps)if(st.g.cond==='bund')st.g.ids=['bithynien','zhao','qi'];// nur europäische Mächte zählen
for(const st of SCEN.mansa.chapter.steps)if(st.g.cond==='gel')st.g.txt='Zweimal Gelehrte fördern (Übersicht, Zeichen der Zeit). Dafür braucht Niani eine Bibliothek oder Lehmmoschee.';
// 3) Zusätzliche Entscheidungen. Ohne Ton (ki:0); die alten Schritte behalten ihre Sprecher-Schlüssel, Haken rücken mit.
function kampEin(id,nach,t,img,txt,frage,choice){const D=SCEN[id],L=D.chapter.steps;L.forEach((x,i)=>{if(x.ki==null)x.ki=i+1;});
  const at=L.findIndex(x=>x.t===nach)+1;if(!at){console.warn('Schritt fehlt',id,nach);return;}
  L.splice(at,0,{t,ki:0,img,txt,g:{cond:'choice',flag:'k_'+choice[0].act,txt:frage},rew:{},choice});
  const H={};for(const k in D.hooks||{})H[+k>=at?+k+1:k]=D.hooks[k];D.hooks=H;}
const KW={};// Wirkungen: act -> {flag, kost, fx(f, mod)}
function kampW(act,flag,kost,fx){KW[act]={flag:'k_'+flag,kost,fx};}
function scenChoiceK(act){const Z=S.scen,f=S.player,W=Z&&KW[act];if(!W||Z.flags[W.flag])return;
  if(W.kost){if(S.fac[f].gold<W.kost){toast('Zu wenig Gold');return;}S.fac[f].gold-=W.kost;}
  Z.flags[W.flag]=act;W.fx(f,(k,v,t,l)=>addMod(f,k,v,t,l));try{refreshOwnership();}catch(e){}}
const kHeer=(f,id,u,name)=>{let i=PI[id];if(i==null||S.prov[i].owner!==f)i=capitalOf(f);if(i!=null)scenArmy(f,i,u,name);};
const kUnruhe=(f,ids,n)=>{for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner===f)S.prov[i].unrest=clamp((S.prov[i].unrest||0)+n,0,8);}};
const kMann=(a,k)=>{for(const u of a.units)u.men=Math.max(1,Math.round(u.men*k));};

// ---- Augustus
kampEin('augustus','Akt I · Agrippas Flotte','Akt I · Das Testament','ev_thron',
 'Die Vestalinnen verwahren das Testament des Antonius. Es soll Kleopatras Kinder reich bedenken und sein Grab in Alexandria bestimmen. Wer es öffnet, bricht heiliges Recht. Sein Inhalt kann Rom gegen Antonius aufbringen.','Über das Testament entscheiden.',
 [{l:'Vor dem Senat verlesen',d:'Angriff +8 % für 20 Runden, Ordnung −1 für 8 Runden',act:'au_lesen'},{l:'Das Siegel achten',d:'Ordnung +1 für 30 Runden',act:'au_siegel'}]);
kampW('au_lesen','au_lesen',0,(f,m)=>{m('atk',0.08,20,'Italien gegen Antonius');m('order',-1,8,'Gebrochenes Siegel');});
kampW('au_siegel','au_lesen',0,(f,m)=>m('order',1,30,'Achtung vor den Vestalinnen'));
kampEin('augustus','Akt I · Actium','Akt II · Die Veteranen','ev_unrest',
 'In Brundisium fordern die entlassenen Soldaten Land und Geld. Ägyptens Schatz ist noch nicht erobert. Octavian muss mitten im Winter zurück und eine Antwort geben.','Über die Veteranen entscheiden.',
 [{l:'Land kaufen und auszahlen',d:'600 Gold. Ein Heer aus drei Veteranenlegionen tritt wieder ein, Ordnung +1 für 20 Runden',act:'au_zahlen'},{l:'Auf Ägyptens Schatz vertrösten',d:'Ordnung −1 für 12 Runden, Steuern +8 % für 20 Runden',act:'au_warten'}]);
kampW('au_zahlen','au_zahlen',600,(f,m)=>{kHeer(f,'tarent',[['sword','legion'],['sword','legion'],['sword','legion']],'Veteranen');m('order',1,20,'Versorgte Veteranen');});
kampW('au_warten','au_zahlen',0,(f,m)=>{m('order',-1,12,'Wartende Veteranen');m('tax',0.08,20,'Keine Landkäufe');});
kampEin('augustus','Akt III · Vor Alexandria','Akt III · Cäsarion','ev_conq',
 'Kleopatras ältester Sohn gilt als Sohn Cäsars. Octavian selbst ist Cäsar nur durch Adoption. Seine Berater sagen, zwei Erben seien einer zu viel.','Über Cäsarion entscheiden.',
 [{l:'Ihn töten lassen',d:'Ordnung +1 für 40 Runden, Unruhe in Alexandria +3',act:'au_tod'},{l:'Ihn in die Verbannung schicken',d:'Steuern +10 % für 30 Runden, Ordnung −1 für 20 Runden',act:'au_bann'}]);
kampW('au_tod','au_tod',0,(f,m)=>{m('order',1,40,'Ein einziger Erbe');kUnruhe(f,['alexandria'],3);});
kampW('au_bann','au_tod',0,(f,m)=>{m('tax',0.1,30,'Ägypten fügt sich');m('order',-1,20,'Ein zweiter Sohn Cäsars lebt');});

// ---- Cuauhtémoc
kampEin('cuauhtemoc','Akt I · Die Fremden','Akt I · Freunde gewinnen','av_ev_tlaxcala',
 'Ohne die Krieger aus Tlaxcala wären die Fremden verloren. Der Rat kann Gesandte dorthin schicken, zum alten Feind. Oder er erlässt den eigenen Städten den Tribut, damit sie treu bleiben.','Über die Verbündeten entscheiden.',
 [{l:'Gesandte nach Tlaxcala',d:'400 Gold. Bis zu zwei Einheiten aus Tlaxcala verlassen die Fremden',act:'cu_tlax'},{l:'Den Tribut erlassen',d:'Ein neues Heer in Tenochtitlan, Steuern −15 % für 12 Runden',act:'cu_tribut'}]);
kampW('cu_tlax','cu_tlax',400,f=>{let n=2;for(const a of S.armies){if(a.f!=='iberer')continue;a.units=a.units.filter(u=>!(n>0&&u.v==='tlaxcal'&&n--));}S.armies=S.armies.filter(a=>a.units.length||a.boat);addLog('Ein Teil der Krieger aus Tlaxcala kehrt heim.',true,'good');});
kampW('cu_tribut','cu_tlax',0,(f,m)=>{kHeer(f,'tenochtitlan',[['sword','jaguar'],['spear'],['spear'],['missile']],'Krieger der Tributstädte');m('tax',-0.15,12,'Erlassener Tribut');});
kampEin('cuauhtemoc','Akt II · Die Nacht der Trauer','Akt III · Die eisernen Waffen','av_ev_hochfelder',
 'Auf den Dämmen und im Schlamm liegen Schwerter der Fremden. Die Waffenmeister könnten die Klingen auf lange Stangen binden, gegen Pferde. Man kann sie auch den Göttern im Großen Tempel weihen.','Über die Beute entscheiden.',
 [{l:'Klingen auf Stangen',d:'Angriff +10 % für 30 Runden',act:'cu_stangen'},{l:'Den Göttern weihen',d:'Ordnung +2 für 30 Runden',act:'cu_weihe'}]);
kampW('cu_stangen','cu_stangen',0,(f,m)=>m('atk',0.1,30,'Erbeutete Klingen'));
kampW('cu_weihe','cu_stangen',0,(f,m)=>m('order',2,30,'Weihe im Großen Tempel'));

// ---- Die Hundert Tage
kampEin('hundert','Akt I · Die Armee des Nordens','Akt I · Die Zusatzakte','ev_thron',
 'Frankreich will keinen Kaiser wie früher. Eine Zusatzakte zur Verfassung verspricht zwei Kammern und eine freie Presse. Sie kostet Napoleon Macht über den Staatsschatz.','Über die Verfassung entscheiden.',
 [{l:'Die Zusatzakte verkünden',d:'Ordnung +2 für 30 Runden, Steuern −8 % für 30 Runden',act:'hu_akte'},{l:'Allein regieren',d:'Steuern +10 % für 30 Runden, Ordnung −1 für 30 Runden',act:'hu_allein'}]);
kampW('hu_akte','hu_akte',0,(f,m)=>{m('order',2,30,'Die Zusatzakte');m('tax',-0.08,30,'Kammern bewilligen die Steuern');});
kampW('hu_allein','hu_akte',0,(f,m)=>{m('tax',0.1,30,'Kriegssteuern');m('order',-1,30,'Unmut im Land');});
kampEin('hundert','Akt II · Ligny','Akt II · Grouchy','battle_win',
 'Blüchers Preußen weichen, aber sie sind nicht vernichtet. Marschall Grouchy kann mit rund dreißigtausend Mann nachsetzen. Oder alle Korps bleiben beisammen für Wellington.','Über die Verfolgung entscheiden.',
 [{l:'Grouchy setzt nach',d:'Die preußischen Heere verlieren ein Viertel ihrer Männer. Dein Angriff −8 % für 8 Runden',act:'hu_nach'},{l:'Die Armee bleibt beisammen',d:'Dein Angriff +10 % für 8 Runden',act:'hu_bei'}]);
kampW('hu_nach','hu_nach',0,(f,m)=>{for(const a of S.armies)if(a.f==='germanen')kMann(a,0.75);m('atk',-0.08,8,'Grouchy ist fern');});
kampW('hu_bei','hu_nach',0,(f,m)=>m('atk',0.1,8,'Alle Korps beisammen'));

// ---- Süleyman
kampEin('suleiman','Akt I · Rhodos','Akt II · Der Brief aus Frankreich','ev_haendler',
 'König Franz von Frankreich saß nach Pavia in Gefangenschaft des Kaisers. Seine Mutter bittet den Sultan um Hilfe. Im selben Jahr 1525 meutern in Istanbul die Janitscharen.','Über Frankreich entscheiden.',
 [{l:'Hilfe zusagen, Kaufleute empfangen',d:'Steuern +8 % für 40 Runden',act:'su_fr'},{l:'Zuerst die Janitscharen beschenken',d:'500 Gold. Angriff +10 % für 25 Runden',act:'su_jan'}]);
kampW('su_fr','su_fr',0,(f,m)=>m('tax',0.08,40,'Handel mit Frankreich'));
kampW('su_jan','su_fr',500,(f,m)=>m('atk',0.1,25,'Geschenk an die Janitscharen'));
kampEin('suleiman','Akt I · Rhodos','Akt I · Die Ritter','ev_conq',
 'Die Johanniter bieten die Übergabe an, wenn sie mit Waffen und Schiffen abziehen dürfen. Wer sie gehen lässt, sieht sie vielleicht wieder.','Über die Ritter entscheiden.',
 [{l:'Freien Abzug gewähren',d:'Ordnung +1 für 40 Runden',act:'su_frei'},{l:'Die Schätze des Ordens nehmen',d:'+700 Gold, Ordnung −1 für 15 Runden',act:'su_beute'}]);
kampW('su_frei','su_frei',0,(f,m)=>m('order',1,40,'Das Wort des Sultans'));
kampW('su_beute','su_frei',0,(f,m)=>{S.fac[f].gold+=700;m('order',-1,15,'Gebrochene Zusage');});

// ---- Mansa Musa
kampEin('mansa','Akt II · Die Pilgerfahrt','Akt II · Gold in Kairo','ev_haendler',
 'In Kairo erwartet man vom Herrn des Goldes Geschenke. Gibt er mit vollen Händen, spricht die Welt von Mali, aber der Weg zurück wird teuer.','Über die Geschenke entscheiden.',
 [{l:'Mit vollen Händen schenken',d:'500 Gold. Forschung +15 % und Ordnung +1 für 30 Runden, die Mamluken sind dir gewogen',act:'mm_gold'},{l:'Sparsam reisen',d:'Steuern +5 % für 20 Runden',act:'mm_spar'}]);
kampW('mm_gold','mm_gold',500,(f,m)=>{m('rp',0.15,30,'Gelehrte folgen dem Gold');m('order',1,30,'Ruhm in Kairo');try{relAdd(f,'ptolemaeer',25,'Geschenke in Kairo');}catch(e){}});
kampW('mm_spar','mm_gold',0,(f,m)=>m('tax',0.05,20,'Volle Truhen'));
kampEin('mansa','Akt II · Gao','Akt II · Die Prinzen von Gao','ev_thron',
 'Die Chroniken aus Timbuktu berichten von zwei Prinzen aus Gao am Hof von Mali. Als Geiseln halten sie ihre Stadt ruhig. Ein Statthalter aus Niani holt mehr Abgaben heraus.','Über Gao entscheiden.',
 [{l:'Die Prinzen an den Hof holen',d:'Unruhe in Gao −4, Ordnung +1 für 20 Runden',act:'mm_prinz'},{l:'Einen Statthalter einsetzen',d:'Steuern +10 % für 30 Runden, Unruhe in Gao +2',act:'mm_statt'}]);
kampW('mm_prinz','mm_prinz',0,(f,m)=>{kUnruhe(f,['gao'],-4);m('order',1,20,'Geiseln aus Gao');});
kampW('mm_statt','mm_prinz',0,(f,m)=>{m('tax',0.1,30,'Abgaben aus Gao');kUnruhe(f,['gao'],2);});

// ---- Yi Sun-sin
kampEin('yisunsin','Akt II · Okpo','Akt II · Felder und Kanonen','ev_haendler',
 'Vom Hof kommt wenig Nachschub. Yi kann Seeleute und Flüchtlinge auf den Inseln Felder bestellen lassen oder alles in neue Geschütze stecken.','Über die Versorgung entscheiden.',
 [{l:'Felder auf den Inseln',d:'200 Gold. Sold −15 % für 40 Runden',act:'ys_feld'},{l:'Geschütze gießen',d:'200 Gold. Angriff +10 % für 25 Runden',act:'ys_kanone'},{l:'Nichts ändern',d:'Kein Aufwand',act:'ys_nichts'}]);
kampW('ys_feld','ys_feld',200,(f,m)=>m('upk',-0.15,40,'Militärfelder'));
kampW('ys_kanone','ys_feld',200,(f,m)=>m('atk',0.1,25,'Neue Geschütze'));
kampW('ys_nichts','ys_feld',0,()=>{});
kampEin('yisunsin','Akt IV · Pjöngjang und Haengju','Akt V · Dreizehn Schiffe','ev_thron',
 'Yi hielt einen Befehl des Hofes für eine Falle, verweigerte ihn und kam in den Kerker. Sein Nachfolger verlor fast die ganze Flotte. Nun ist Yi zurück, und der Hof will die letzten Schiffe auflösen und die Seeleute ins Landheer stecken.','Über die letzten Schiffe entscheiden.',
 [{l:'Die Flotte behalten',d:'Angriff +15 % für 20 Runden',act:'ys_see'},{l:'Seeleute ins Landheer',d:'Ein neues Heer in Jeolla, du gibst zwei Schiffe ab, Ordnung +1 für 20 Runden',act:'ys_land'}]);
kampW('ys_see','ys_see',0,(f,m)=>m('atk',0.15,20,'Die letzten Schiffe'));
kampW('ys_land','ys_see',0,(f,m)=>{kHeer(f,'jeolla',[['spear'],['spear'],['missile'],['missile']],'Seeleute von Jeolla');let n=2;for(const x of(S.fleets||[]).filter(x=>x.f===f).sort((a,b)=>b.n-a.n)){const k=Math.min(n,x.n-1);x.n-=k;n-=k;}m('order',1,20,'Gehorsam gegen den Hof');});
// Der Verlust der Flotte geschieht schon mit dieser Entscheidung (vorher erst mit Myeongnyang)
{const D=SCEN.yisunsin,L=D.chapter.steps,a=L.findIndex(x=>x.t==='Akt V · Dreizehn Schiffe'),b=L.findIndex(x=>x.t==='Akt V · Myeongnyang');if(a>=0&&D.hooks[b]){D.hooks[a]=D.hooks[b];delete D.hooks[b];}}

// ---- Naresuan
kampEin('naresuan','Akt III · Nong Sarai','Akt III · Die säumigen Feldherren','ev_thron',
 'In der Schlacht blieben Naresuans Generäle zurück, und er stand fast allein unter Feinden. Nach Kriegsrecht droht ihnen der Tod. Die Mönche bitten um Gnade.','Über die Feldherren entscheiden.',
 [{l:'Gnade gewähren',d:'Die Feldherren machen es gut: ein neues Heer, Ordnung +1 für 20 Runden',act:'nr_gnade'},{l:'Nach Kriegsrecht richten',d:'Angriff +10 % für 30 Runden, Ordnung −1 für 10 Runden',act:'nr_recht'}]);
kampW('nr_gnade','nr_gnade',0,(f,m)=>{kHeer(f,'ayutthaya',[['spear'],['spear'],['sword'],['missile']],'Phraya Chakri');m('order',1,20,'Gnade auf Bitte der Mönche');});
kampW('nr_recht','nr_gnade',0,(f,m)=>{m('atk',0.1,30,'Strenges Kriegsrecht');m('order',-1,10,'Hinrichtungen');});
kampEin('naresuan','Akt IV · Lovek','Akt V · Die Fremden in Ayutthaya','ev_haendler',
 'Portugiesen dienen als Büchsenschützen für Sold. Aus Manila bieten Spanier einen Vertrag über Freundschaft und Handel an.','Über die Fremden entscheiden.',
 [{l:'Portugiesische Schützen anwerben',d:'500 Gold. Zwei Einheiten Arkebusiere',act:'nr_port'},{l:'Den Vertrag mit Manila schließen',d:'Steuern +12 % für 30 Runden',act:'nr_manila'}]);
kampW('nr_port','nr_port',500,f=>kHeer(f,'ayutthaya',[['missile','arkebus'],['missile','arkebus']],'Söldner der Portugiesen'));
kampW('nr_manila','nr_port',0,(f,m)=>m('tax',0.12,30,'Vertrag mit Manila'));
// ---- Zweite Runde: jede Wahl kostet etwas
const kHeld=k=>{const h=S.armies.find(a=>a.id===S.scen.hero);if(h)kMann(h,k);};
const kRel=(f,x,d)=>{try{if(S.fac[x])relAdd(f,x,d,'Entscheidung der Geschichte');}catch(e){}};
// Haken eines Schritts auf die vorangehende Entscheidung vorziehen
function kampHaken(id,von,auf){const D=SCEN[id],L=D.chapter.steps,a=L.findIndex(x=>x.t===auf),b=L.findIndex(x=>x.t===von);if(a>=0&&D.hooks[b]){D.hooks[a]=D.hooks[b];delete D.hooks[b];}}

// ---- Cäsar
kampEin('caesar','Akt I · Die Belger','Akt I · Die Aduatuker','ev_conq',
 'Die Aduatuker haben sich ergeben und in der Nacht doch angegriffen. Nun liegt ihre Stadt offen. Der Verkauf der Einwohner bringt viel Geld und viel Hass.','Über die Stadt entscheiden.',
 [{l:'Die Einwohner verkaufen',d:'+900 Gold, Ordnung −1 für 15 Runden',act:'ca_verkauf'},{l:'Nur die Anführer strafen',d:'Ordnung +1 für 20 Runden, Angriff −5 % für 15 Runden: die Legionen gehen leer aus',act:'ca_schonen'}]);
kampW('ca_verkauf','ca_verkauf',0,(f,m)=>{S.fac[f].gold+=900;m('order',-1,15,'Verkaufte Stadt');});
kampW('ca_schonen','ca_verkauf',0,(f,m)=>{m('order',1,20,'Schonung');m('atk',-0.05,15,'Keine Beute');});
kampEin('caesar','Akt II · Britannien','Akt III · Die Winterlager','ev_unrest',
 'Nach einer schlechten Ernte reicht das Korn im Herbst 54 nicht für alle an einem Ort. Verteilt man die Legionen, sind sie leichter zu versorgen und leichter zu schlagen.','Über die Winterlager entscheiden.',
 [{l:'Die Legionen verteilen',d:'Sold −15 % für 15 Runden. Jedes deiner Heere verliert ein Zehntel der Männer',act:'ca_verteilt'},{l:'Beisammen bleiben, Korn kaufen',d:'700 Gold',act:'ca_beisammen'}]);
kampW('ca_verteilt','ca_verteilt',0,(f,m)=>{for(const a of S.armies)if(a.f===f)kMann(a,0.9);m('upk',-0.15,15,'Verteilte Winterlager');});
kampW('ca_beisammen','ca_verteilt',700,()=>{});

// ---- Kleopatra
kampEin('kleopatra','Akt I · Ein Teppich für Caesar','Akt I · Die Schulden des Vaters','ev_haendler',
 'Ihr Vater hat sich seinen Thron in Rom mit geliehenem Geld erkauft. Cäsar braucht Mittel für sein Heer und fordert einen Teil der Schuld ein.','Über die Schuld entscheiden.',
 [{l:'Aus dem Schatz zahlen',d:'700 Gold',act:'kl_schatz'},{l:'Auf das Land umlegen',d:'Ordnung −1 für 15 Runden, Unruhe in Memphis und Theben +2',act:'kl_land'}]);
kampW('kl_schatz','kl_schatz',700,()=>{});
kampW('kl_land','kl_schatz',0,(f,m)=>{m('order',-1,15,'Sondersteuer für Rom');kUnruhe(f,['memphis','thebais'],2);});
kampEin('kleopatra','Akt II · Die Bibliothek','Akt II · Der Nil bleibt aus','ev_unrest',
 'Zwei Jahre nacheinander steigt der Nil nicht genug. In den Dörfern fehlt das Korn, in der Kasse bald das Geld.','Über das Korn entscheiden.',
 [{l:'Die Speicher öffnen',d:'Steuern −20 % für 12 Runden, Ordnung +1 für 20 Runden',act:'kl_speicher'},{l:'Die Abgaben eintreiben',d:'+600 Gold, Unruhe in Alexandria, Memphis und Theben +2',act:'kl_abgabe'}]);
kampW('kl_speicher','kl_speicher',0,(f,m)=>{m('tax',-0.2,12,'Geöffnete Speicher');m('order',1,20,'Brot in der Not');});
kampW('kl_abgabe','kl_speicher',0,f=>{S.fac[f].gold+=600;kUnruhe(f,['alexandria','memphis','thebais'],2);});

// ---- Mongolen
kampEin('mongolen','Akt II · Winterfeldzug','Akt II · Tauwetter','ev_unrest',
 'Nowgorod ist noch gut hundert Kilometer entfernt. Der Schnee taut, die Wege werden zu Sumpf. Dort wartet eine reiche Handelsstadt, hinter dem Heer liegen die Weiden.','Über Nowgorod entscheiden.',
 [{l:'Weiter nach Norden',d:'+900 Gold Beute, Batus Heer verliert ein Fünftel der Männer',act:'mo_nord'},{l:'Umkehren',d:'Keine Beute, Ordnung −1 für 8 Runden',act:'mo_kehrt'}]);
kampW('mo_nord','mo_nord',0,f=>{S.fac[f].gold+=900;kHeld(0.8);});
kampW('mo_kehrt','mo_nord',0,(f,m)=>m('order',-1,8,'Entgangene Beute'));
kampEin('mongolen','Akt II · Kiew','Akt II · Streit beim Festmahl','ev_thron',
 'Güyük, der Sohn des Großkhans, und Büri haben Batu beim Festmahl verhöhnt. Batu kann beim Großkhan Klage führen oder schweigen.','Über den Streit entscheiden.',
 [{l:'Klage beim Großkhan',d:'Deine Heere geben je eine Einheit ab, Ordnung +1 für 30 Runden',act:'mo_klage'},{l:'Schweigen',d:'Angriff −8 % für 15 Runden',act:'mo_schweigen'}]);
kampW('mo_klage','mo_klage',0,(f,m)=>{for(const a of S.armies)if(a.f===f&&a.units.length>3)a.units.pop();m('order',1,30,'Batus Ansehen');});
kampW('mo_schweigen','mo_klage',0,(f,m)=>m('atk',-0.08,15,'Zwist der Prinzen'));

// ---- Saladin
kampEin('saladin','Akt I · Damaskus','Akt I · Die Assassinen','ev_revolt',
 'Zweimal haben die Männer aus den Bergburgen Syriens versucht, Saladin zu töten. Er kann vor ihre Burg Masyaf ziehen oder sich mit ihrem Herrn Sinan verständigen.','Über Masyaf entscheiden.',
 [{l:'Masyaf belagern',d:'Saladins Heer verliert ein Sechstel der Männer, Ordnung +1 für 30 Runden',act:'sa_masyaf'},{l:'Sich verständigen',d:'500 Gold',act:'sa_sinan'}]);
kampW('sa_masyaf','sa_masyaf',0,(f,m)=>{kHeld(0.83);m('order',1,30,'Keine Furcht vor Dolchen');});
kampW('sa_sinan','sa_masyaf',500,()=>{});
kampEin('saladin','Akt III · Gnade oder Rache','Akt III · Tyros','siege',
 'Konrad von Montferrat hält Tyros. Es ist Winter, die Emire wollen mit ihren Leuten nach Hause. Wer jetzt abzieht, lässt den Franken einen Hafen.','Über die Belagerung entscheiden.',
 [{l:'Weiter belagern',d:'Deine Heere verlieren je ein Sechstel der Männer, die Franken ebenso ein Viertel',act:'sa_bleiben'},{l:'Das Heer entlassen',d:'Sold −20 % für 12 Runden, die Franken gewinnen zwei Einheiten',act:'sa_heim'}]);
kampW('sa_bleiben','sa_bleiben',0,f=>{for(const a of S.armies){if(a.f===f)kMann(a,0.83);else if(a.f==='rom')kMann(a,0.75);}});
kampW('sa_heim','sa_bleiben',0,(f,m)=>{m('upk',-0.2,12,'Entlassene Aufgebote');const a=S.armies.find(x=>x.f==='rom'&&x.units.length&&!x.boat);if(a)for(const r of['spear','missile'])a.units.push(newUnit('rom',r));else{const i=capitalOf('rom');if(i!=null)scenArmy('rom',i,[['spear'],['missile']]);}});

// ---- Akbar
kampEin('akbar','Akt I · Panipat','Akt I · Bairam Khan','ev_thron',
 'Bairam Khan hat als Regent das Reich gerettet. Akbar ist nun erwachsen, und am Hof drängt man ihn, den Alten zu entlassen. Bairam Khan hat viele Anhänger im Heer.','Über den Regenten entscheiden.',
 [{l:'Ihn entlassen',d:'Steuern +8 % für 30 Runden, Ordnung −1 und Angriff −5 % für 10 Runden',act:'ak_selbst'},{l:'Ihn im Amt lassen',d:'Angriff +8 % für 20 Runden, Steuern −8 % für 20 Runden',act:'ak_bairam'}]);
kampW('ak_selbst','ak_selbst',0,(f,m)=>{m('tax',0.08,30,'Akbar regiert selbst');m('order',-1,10,'Bairams Aufstand');m('atk',-0.05,10,'Gespaltenes Heer');});
kampW('ak_bairam','ak_selbst',0,(f,m)=>{m('atk',0.08,20,'Bairam Khan führt');m('tax',-0.08,20,'Hof der Günstlinge');});
kampEin('akbar','Akt II · Gujarat','Akt II · Ränge und Pferdebrand','ev_reform',
 'Jeder Amtsträger soll einen Rang erhalten und seine Pferde brennen lassen, damit niemand Reiter abrechnet, die es nicht gibt. Die Emire sehen ihre Einkünfte schwinden.','Über die Reform entscheiden.',
 [{l:'Die Reform durchsetzen',d:'Sold −12 % für 40 Runden, Ordnung −1 für 15 Runden, Unruhe in Delhi und Awadh +2',act:'ak_brand'},{l:'Den Emiren ihre Lehen lassen',d:'Ordnung +1 für 20 Runden, Sold +10 % für 30 Runden',act:'ak_lehen'}]);
kampW('ak_brand','ak_brand',0,(f,m)=>{m('upk',-0.12,40,'Pferdebrand');m('order',-1,15,'Murrende Emire');kUnruhe(f,['delhi','awadh'],2);});
kampW('ak_lehen','ak_brand',0,(f,m)=>{m('order',1,20,'Zufriedene Emire');m('upk',0.1,30,'Reiter nur auf dem Papier');});

// ---- Pachacútec
kampEin('pachacutec','Akt I · Cusco halten','Akt I · Vater und Sohn','ev_thron',
 'Die Chroniken erzählen: Der alte Inka Viracocha war vor den Chanka aus Cusco gewichen und hatte einen anderen Sohn zum Erben bestimmt. Der Sieger kann jetzt selbst die Stirnbinde nehmen oder den Vater im Amt ehren.','Über die Herrschaft entscheiden.',
 [{l:'Die Stirnbinde nehmen',d:'Angriff +8 % für 30 Runden, Ordnung −1 für 12 Runden',act:'pa_binde'},{l:'Den Vater ehren',d:'Ordnung +1 für 30 Runden, Steuern −10 % für 20 Runden',act:'pa_vater'}]);
kampW('pa_binde','pa_binde',0,(f,m)=>{m('atk',0.08,30,'Der neue Inka');m('order',-1,12,'Streit der Sippen');});
kampW('pa_vater','pa_binde',0,(f,m)=>{m('order',1,30,'Der alte Inka bleibt');m('tax',-0.1,20,'Güter des Vaters');});
kampEin('pachacutec','Akt II · Der Titicacasee','Akt II · Umsiedler','ev_wanderzug',
 'Die Inka versetzen ganze Dorfgemeinschaften: treue Familien in unruhiges Land, unruhige weit fort. Das hält die Ruhe und kostet Ernten.','Über die Colla entscheiden.',
 [{l:'Dörfer umsiedeln',d:'Unruhe im Collao −4, Steuern −10 % für 15 Runden',act:'pa_mitma'},{l:'Die Dörfer lassen',d:'Steuern +8 % für 30 Runden, Unruhe im Collao +3',act:'pa_bleiben'}]);
kampW('pa_mitma','pa_mitma',0,(f,m)=>{kUnruhe(f,['collao'],-4);m('tax',-0.1,15,'Umsiedlung');});
kampW('pa_bleiben','pa_mitma',0,(f,m)=>{m('tax',0.08,30,'Herden und Wolle');kUnruhe(f,['collao'],3);});

// ---- Kaleb
kampEin('kaleb','Akt I · Ein Hilferuf aus Nadschran','Akt I · Schiffe für die Überfahrt','naval_win',
 'Für das Heer fehlen Schiffe. In den Häfen liegen Kaufleute aus Rom, Persien und Indien. Eine alte christliche Schrift berichtet, der König habe solche Schiffe für den Feldzug genommen.','Über die Schiffe entscheiden.',
 [{l:'Kaufschiffe beschlagnahmen',d:'Zwei Schiffe in Adulis, Steuern −10 % für 20 Runden',act:'ka_nehmen'},{l:'Eigene Schiffe bauen',d:'700 Gold. Zwei Schiffe in Adulis',act:'ka_bauen'}]);
const kSchiffe=(f,id,n)=>{try{const i=PI[id];if(i!=null&&S.prov[i].owner===f)SCX.fleet(f,id,n,'Flotte von Adulis');}catch(e){}};
kampW('ka_nehmen','ka_nehmen',0,(f,m)=>{kSchiffe(f,'adulis',2);m('tax',-0.1,20,'Kaufleute meiden den Hafen');});
kampW('ka_bauen','ka_nehmen',700,f=>kSchiffe(f,'adulis',2));
kampEin('kaleb','Akt III · Der Weihrauch','Akt III · Die Seide','ev_haendler',
 'Kaiser Justinian bittet Aksum, in Indien Seide zu kaufen und an Rom weiterzugeben. So verlöre Persien das Geschäft. In den indischen Häfen sitzen persische Händler allerdings fest im Sattel.','Über die Bitte entscheiden.',
 [{l:'Schiffe nach Indien schicken',d:'600 Gold. Steuern +10 % für 30 Runden',act:'ka_seide'},{l:'Höflich ablehnen',d:'Byzanz ist verstimmt, Steuern −5 % für 15 Runden',act:'ka_nein'}]);
kampW('ka_seide','ka_seide',600,(f,m)=>{m('tax',0.1,30,'Indienhandel');kRel(f,'ptolemaeer',10);});
kampW('ka_nein','ka_seide',0,(f,m)=>{kRel(f,'ptolemaeer',-25);m('tax',-0.05,15,'Weniger Schiffe aus Byzanz');});

// ---- Venedig
kampEin('venedig','Akt I · Zara','Akt I · Der Bann','ev_mission',
 'Weil eine christliche Stadt angegriffen wurde, belegt der Papst die Venezianer mit dem Bann. Sie können um Lösung bitten oder weitersegeln, als wäre nichts.','Über den Bann entscheiden.',
 [{l:'Um Lösung bitten',d:'500 Gold Buße',act:'ve_busse'},{l:'Weitersegeln',d:'Ordnung −1 für 15 Runden, Angriff +5 % für 15 Runden',act:'ve_trotz'}]);
kampW('ve_busse','ve_busse',500,()=>{});
kampW('ve_trotz','ve_busse',0,(f,m)=>{m('order',-1,15,'Unter dem Bann');m('atk',0.05,15,'Die Flotte segelt');});
kampEin('venedig','Akt III · Stato da Mar','Akt III · Vettor Pisani','naval_lose',
 'Genua steht im Krieg gegen Venedig. Admiral Pisani sitzt nach seiner Niederlage vor Pola im Kerker. Die Seeleute wollen nur unter ihm fahren.','Über den Admiral entscheiden.',
 [{l:'Pisani freilassen',d:'Angriff +10 % für 20 Runden, Ordnung −1 für 10 Runden: der Rat hat nachgegeben',act:'ve_pisani'},{l:'Das Urteil gilt',d:'Ordnung +1 für 15 Runden, Angriff −8 % für 15 Runden',act:'ve_urteil'}]);
kampW('ve_pisani','ve_pisani',0,(f,m)=>{m('atk',0.1,20,'Pisani führt');m('order',-1,10,'Der Rat gibt nach');});
kampW('ve_urteil','ve_pisani',0,(f,m)=>{m('order',1,15,'Das Recht gilt');m('atk',-0.08,15,'Verdrossene Seeleute');});
kampHaken('venedig','Akt III · Chioggia','Akt III · Vettor Pisani');

// ---- Ziele statt nur Eroberung: getrennte Heere, Flotte, Blockade
function kampZiel(id,nach,t,img,txt,g,rew,hook){const D=SCEN[id],L=D.chapter.steps;L.forEach((x,i)=>{if(x.ki==null)x.ki=i+1;});
  const at=L.findIndex(x=>x.t===nach)+1;if(!at){console.warn('Schritt fehlt',id,nach);return;}
  L.splice(at,0,{t,ki:0,img,txt,g,rew});
  const H={};for(const k in D.hooks||{})H[+k>=at?+k+1:k]=D.hooks[k];if(hook)H[at]=hook;D.hooks=H;}
// Jeder Eintrag in g.orte braucht ein eigenes Heer mit mindestens drei Einheiten
SC_COND.heere=(f,g)=>{const A=S.armies.filter(a=>a.f===f&&a.units.length>=3);
  const best=(k,used)=>{if(k>=g.orte.length)return 0;let m=best(k+1,used);for(const a of A)if(!used.has(a)&&g.orte[k].includes(PROV_DEF[a.p].id)){used.add(a);m=Math.max(m,1+best(k+1,used));used.delete(a);}return m;};
  return[best(0,new Set()),g.orte.length];};
const kHafen=ids=>f=>{if(provsOf(f).some(i=>S.prov[i].b.port>0))return;for(const id of ids){const i=PI[id];if(i!=null&&S.prov[i].owner===f){S.prov[i].b.port=1;addLog(`${PROV_DEF[i].name}: Die Werft hat einen Hafen angelegt.`,true,'good');return;}}};
kampZiel('usa','Akt I · Die Erklärung','Akt II · Die Kontinentalmarine','naval_win',
 'Im Herbst 1775 beschließt der Kongress eine eigene Marine. Handelsschiffe bekommen Kanonen. John Paul Jones wird später die britische Küste selbst heimsuchen.',
 {cond:'rmflotte',n:2,txt:'Zwei Kriegsschiffe in Dienst stellen.'},{gold:300},kHafen(['neuengland','pennsylvanien','virginia','carolina']));
kampZiel('ostindien','Akt I · Der Diwan von Bengalen','Akt II · Die Blockade','naval_win',
 'Eine Festung am Meer lebt vom Nachschub. Legt sich die Flotte vor Pondichéry, bekommt die französische Besatzung weder Reis noch Verstärkung.',
 {cond:'anker',ids:['madurai'],txt:'Mit einer Flotte vor Pondichéry ankern.'},{gold:300},kHafen(['kalkutta','konkan','koromandel']));
kampZiel('saladin','Akt II · Aleppo und Mossul','Akt II · Die Flotte Ägyptens','naval_win',
 'Die Franken beherrschen das Meer, ihre Häfen bekommen Pilger, Pferde und Waffen aus Europa. Saladin lässt in Alexandria und Damietta Galeeren bauen und gibt der Flotte eine eigene Behörde.',
 {cond:'rmflotte',n:3,txt:'Drei Kriegsschiffe aufs Meer bringen.'},{gold:300},kHafen(['alexandria','pelusion']));
kampZiel('akbar','Akt III · Sulh-i-kul','Akt III · Der Marsch im Monsun','ev_feldherr',
 'Akbar zieht 1574 mitten in der Regenzeit den Ganges hinab nach Osten, mit Booten und zu Land. Die Hauptstadt darf dabei nicht ohne Schutz bleiben.',
 {cond:'heere',orte:[['awadh','bihar'],['delhi','punjab']],txt:'Ein Heer in Agra oder Bihar, ein zweites in Delhi oder Pandschab.'},{gold:300});
kampZiel('temujin','Akt II · Merkiten und Naiman','Akt II · Jebe und Subutai','ev_feldherr',
 'Temüjin gibt seinen besten Männern eigene Aufträge. Subutai verfolgt die Söhne des Merkitenfürsten, Jebe den Naiman-Prinzen Küchlüg. Beide führen ihre Heere weit vom Khan entfernt.',
 {cond:'heere',orte:[['selenge'],['khovd','dsungarei']],txt:'Gleichzeitig ein Heer an der Selenge und eines am Altai oder in der Dsungarei.'},{gold:200});
{const L=SCEN.mongolen.chapter.steps,st=L.find(x=>x.t==='Akt III · Liegnitz');if(st)st.g={cond:'heere',orte:[['lugier','kotiner'],['aquincum','jazygen','transsilvanien','pannonien']],txt:'Zwei Heere: eines in Schlesien oder Kleinpolen, eines in Ungarn, Pest, der Theißebene oder Transsilvanien.'};}
kampZiel('atahualpa','Akt II · Die Küste','Akt III · Zwei Feldherren','ev_feldherr',
 'Atahualpa führt den Krieg nicht selbst bis ans Ende. Chalcuchímac und Quisquis ziehen nach Süden gegen Cusco, der Inka bleibt mit eigenen Truppen im Norden.',
 {cond:'heere',orte:[['cajamarca'],['lima','cusco']],txt:'Ein Heer in Cajamarca, ein zweites an der Küste oder in Tawantinsuyu.'},{gold:300});
kampZiel('naresuan','Akt III · Die säumigen Feldherren','Akt III · Zwei Fronten','ev_grenzmark',
 'Birma kann nach jeder Regenzeit wiederkommen, und im Osten wartet Kambodscha. Bevor Naresuan gegen Lovek zieht, müssen Norden und Hauptstadt gedeckt sein.',
 {cond:'heere',orte:[['sukhothai'],['ayutthaya']],txt:'Je ein Heer in Sukhothai und in Ayutthaya.'},{gold:300});

