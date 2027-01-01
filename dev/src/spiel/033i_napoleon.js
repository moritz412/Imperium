/* ===================== Napoleonische Zeit: Menschen, Titel, Ämter um 1790 bis 1821 (01.01.2027) =====================
   Anlass: „Fürst des Französischen Kaiserreichs“, „König von Preußen von Italien“, Bitikchi und Noyan bei den Osmanen, „Nationalstaat“ für alle,
   Barett und Halskrause am Hof von 1790, der neue Herrscher ohne Frau und Kinder. Nur freies Spiel. Befund: dev/docs/befund_epoche4.md */
const napFrei=()=>spFrei()&&ep()===4;
{const Q=(m,s,k,f)=>({e:[4,4],frei:1,m:m.split(','),s:s.split(','),k:k.split(','),f:f.split(',')}),vor=(k,q)=>(VN[k]=VN[k]||[]).unshift(q);
 const rom=Q('Camillo,Marcantonio,Filippo,Luigi,Baldassarre,Vincenzo,Domenico,Giuseppe,Alessandro,Gioacchino,Sigismondo,Paolo','Colonna,Borghese,Chigi,Braschi,Torlonia,Rospigliosi,Barberini,Massimo,Odescalchi,Ruspoli,Altieri,Doria Pamphilj',
  'Cesare,Augusto,Ottaviano,Giulio,Marcello,Aurelio,Costantino,Flavio,Tito,Adriano','Paolina,Costanza,Teresa,Marianna,Giulia,Carolina,Luisa,Livia,Vittoria');
 const gr=Q('Alexandros,Konstantinos,Dimitrios,Ioannis,Nikolaos,Michail,Grigorios,Theodoros,Emmanouil,Andreas,Panagiotis','Ypsilantis,Mavrokordatos,Kantakouzinos,Kallergis,Soutsos,Karatzas,Mourouzis,Palaiologos,Laskaris,Notaras',
  'Konstantinos,Alexandros,Michail,Ioannis,Andronikos,Manouil,Theodoros','Manto,Laskarina,Eleni,Sofia,Ralou,Maria,Anna,Zoe');
 for(const k of['rom','westrom'])vor(k,rom);for(const k of['ostrom','byzanz','rhomaeer'])vor(k,gr);
 {const q=(VN.italien||[]).find(x=>x.e[0]<=4&&x.e[1]>=4);if(q)vor('italien_staaten',Object.assign({},q,{e:[4,4],frei:1}));}
 {const q=(VN.neapel||[]).find(x=>x.e[0]<=4&&x.e[1]>=4);if(q)vor('sizilien_kgr',Object.assign({},q,{e:[4,4],frei:1}));}
 HAUS.rom[4]=HAUS.westrom[4]=['Colonna','Borghese','Chigi','Rospigliosi'];HAUS.sizilien_kgr[4]=['Bourbon-Sizilien','Ventimiglia'];HAUS.frankreich_nz[4]=['Bourbon','Orléans'];if(HAUS.frankreich)HAUS.frankreich[4]=HAUS.frankreich_nz[4];}
/* Titel wie in 033g: [Titel, Reichsform, Zusatz, ab Rang]. Wer einen eigenen Thron hat, heißt nicht „König von Italien und Maghreb“ */
const NAP_TITEL={frankreich_kaiser:['Kaiser','Kaiserreich','der Franzosen',4],oesterreich:['Kaiser','Kaisertum','von Österreich',4],habsburg:['Kaiser','Kaisertum','von Österreich',4],russland:['Zar','Zarenreich','aller Reußen',4],grossbritannien:['König','Königreich','von Großbritannien',4],
 preussen:['König','Königreich','von Preußen',4],schweden:['König','Königreich','von Schweden',4],daenemark:['König','Königreich','von Dänemark',4],portugal:['König','Königreich','von Portugal',4],polen:['König','Königreich','von Polen',4],sardinien_p:['König','Königreich','von Sardinien',3],
 rheinbund:['Fürstprimas','Rheinbund','des Rheinbunds',3],griechenland:['Fürst','Fürstentum','der Griechen',2],toskana:['Großherzog','Großherzogtum','der Toskana',2],usa:['Präsident','Republik','der Vereinigten Staaten',4],rom_rep:['Konsul','Republik','der Römischen Republik',4]};
function napTitel(f){if(!napFrei()||fremdCul(f))return null;const p=facPid(f),n=FACTIONS[f].name;
  if(p==='frankrep')return{t:['Bürgerrepräsentant','Direktor','Erster Konsul','Erster Konsul'][facRank(f)],w:'Republik',g:'der Französischen Republik',r:4};
  let M=NAP_TITEL[p]||({kirchenstaat:1,venedig:1,genua:1,osmanen:1,niederlande:1,schweiz:1}[p]?NZ_TITEL[p]:null);
  if(!M&&istRep(f))M=['Präsident','Republik',dessen(n),4];if(!M&&n.startsWith('Königreich '))M=['König','Königreich','von '+n.slice(11).replace(/^von /,''),3];
  return M?{t:M[0],w:M[1],g:M[2],r:M[3]}:null;}
/* Ämter: Aus Hofämtern werden Ministerien */
const OFF_NAP={eu:{kanzler:'Finanzminister',marschall:'Kriegsminister',gelehrter:'Präsident der Akademie',baumeister:'Generalingenieur',diplomat:'Außenminister',heermeister:'Generalinspekteur',statthalter:'Staatskanzler',gov:'Präfekt'},
 frankreich:{marschall:'Marschall',gelehrter:'Präsident des Instituts',heermeister:'Generalstabschef',statthalter:'Erzkanzler'},
 england:{kanzler:'Schatzkanzler',marschall:'Oberbefehlshaber',gelehrter:'Königlicher Astronom',baumeister:'Königlicher Architekt',heermeister:'Generalquartiermeister',statthalter:'Premierminister',gov:'Lord Lieutenant'},
 reich:{kanzler:'Hofkammerpräsident',marschall:'Feldmarschall',baumeister:'Hofbaudirektor',heermeister:'Generalquartiermeister',gov:'Gouverneur'},
 preussen:{marschall:'Feldmarschall',baumeister:'Oberbaudirektor',heermeister:'Generalquartiermeister',gov:'Oberpräsident'},
 russland:{marschall:'Feldmarschall',baumeister:'Hofarchitekt',heermeister:'Generalquartiermeister',statthalter:'Reichskanzler',gov:'Gouverneur'},
 spanien:{marschall:'Generalkapitän',baumeister:'Hofbaumeister',diplomat:'Botschafter',statthalter:'Erster Staatssekretär',gov:'Intendant'},
 griechen:{gov:'Nomarch'},amerika:{gelehrter:'Bibliothekar des Kongresses',baumeister:'Architekt des Kapitols',statthalter:'Vizepräsident',gov:'Gouverneur'}};
const NAP_AMT={frankreich_nz:'frankreich',frankreich_kaiser:'frankreich',frankrep:'frankreich',grossbritannien:'england',england:'england',oesterreich:'reich',habsburg:'reich',hrr:'reich',preussen:'preussen',brandenburg:'preussen',russland:'russland',moskau_gf:'russland',spanien:'spanien',kastilien:'spanien',portugal:'spanien',
 ostrom:'griechen',byzanz:'griechen',rhomaeer:'griechen',griechenland:'griechen'};
function napAmt(o,f){const p=facPid(f),v=!fremdCul(f);if(v&&p==='osmanen')return OFF_NZ.osman[o]||null;if(v&&p==='ungarn')return OFF_NZ.ungarn[o]||null;
  const k=v&&(NAP_AMT[p]||p!=='frankrep'&&istRep(f)&&'amerika')||(KOPF_EU.has(facCul(f))?'eu':null);if(k==='amerika'&&o==='gelehrter'&&p!=='usa')return'Gelehrter der Republik';if(k==='amerika'&&o==='baumeister'&&p!=='usa')return'Generalingenieur';return k&&(OFF_NAP[k][o]||OFF_NAP.eu[o])||null;}
const napFeldherr=f=>napFrei()&&facPid(f)==='osmanen'&&!fremdCul(f)?'Sandschakbey':null;
function staatsformNap(f){if(!napFrei())return null;const p=facPid(f),c=facCul(f);if(istRep(f))return'Republik mit Verfassung';const X={rom:'Kaiserreich',westrom:'Kaiserreich',ostrom:'Kaiserreich',byzanz:'Kaiserreich',rhomaeer:'Kaiserreich',frankreich_kaiser:'Kaiserreich durch Volksabstimmung',oesterreich:'Kaisertum',russland:'Autokratie',
  grossbritannien:'Monarchie mit Parlament',hrr:'Wahlreich der Fürsten',rheinbund:'Bund der Fürsten',kirchenstaat:'Herrschaft der Kirche',venedig:'Republik unter dem Dogen',genua:'Republik unter dem Dogen',schweiz:'Eidgenossenschaft',niederlande:'Republik der Provinzen',osmanen:'Sultanat',polen:'Monarchie mit Verfassung'};
  if(X[p]&&!fremdCul(f))return X[p];return KOPF_EU.has(c)?'Monarchie mit Ministern':weltForm(c);}
/* Gesichter: Kleidung von 1780 bis 1821; Barett, Halskrause und Pelzkragen der Renaissance bleiben draußen */
const NAP_W=['gp_e4_0','gp_e4_1'],NAP_KOPF={latein:['vm_latein_n1',...NAP_W,'vm_britisch_n1'],iberisch:['vm_latein_n1',...NAP_W,'vm_britisch_n1'],griechisch:['vm_griechisch_n1','vm_kaukasisch_n1',...NAP_W],keltisch:[...NAP_W,'vm_latein_n1','vm_britisch_n1'],
 germanisch:[...NAP_W,'vm_latein_n1','vm_britisch_n1'],britisch:['vm_britisch_n1',...NAP_W,'vm_latein_n1'],nordisch:['vm_britisch_n1',...NAP_W,'vm_latein_n1'],slawisch:['vm_slawisch_n1',...NAP_W,'vm_latein_n1']};
const NAP_ERS_=['vm_britisch_n1','vm_latein_n1','hof_berater_eu_nz',...NAP_W,'vm_griechisch_n1','hof_statthalter_eu_nz','vm_keltisch_n1','vm_nordisch_n1','vm_germanisch_n1']/* die letzten beiden tragen Hüte späterer Zeit */,NAP_ERSATZ=Object.fromEntries(Object.keys(NAP_KOPF).map(k=>[k,NAP_ERS_]));
NAP_ERSATZ.griechisch=['hof_berater_orient','vm_kaukasisch_m1','vm_latein_n1','hof_berater_eu_nz','vm_slawisch_n1','vm_britisch_n1'];NAP_ERSATZ.slawisch=['vm_kaukasisch_n1',...NAP_ERS_];
