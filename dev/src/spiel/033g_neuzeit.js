/* ===================== Frühe Neuzeit: Menschen, Titel, Ämter, Bilder um 1500 (01.01.2027) =====================
   Anlass: 1500 regierte in Rom das „Haus der Crescentier“ und in Konstantinopel die „Lakapenen“, Venedig führte ein „Signore der Republik Venedig“,
   die Osmanen hatten Bitikchi und Noyan (mongolische Ämter), überall hieß die Staatsform „Absolutismus“, am Hof standen Männer in Uniformen des 19. Jahrhunderts und Perücken.
   Nur freies Spiel. Befund: dev/docs/befund_epoche3.md */
const nzFrei=()=>spFrei()&&ep()===3;
const NZ_FRUEH=1660;   // davor Renaissance, danach Barock
const nzFrueh=()=>nzFrei()&&S.year<NZ_FRUEH;
{const Q=(m,s,k,f)=>({e:[3,3],frei:1,m:m.split(','),s:s.split(','),k:k.split(','),f:f.split(',')});
 // Roms Stadtadel um 1500; die Kaiser tragen antike Namen, wie es die Renaissance liebte
 const rom=Q('Marcantonio,Fabrizio,Prospero,Pompeo,Giulio,Virginio,Camillo,Ascanio,Lorenzo,Alessandro,Paolo,Ottavio',
  'Colonna,Orsini,Savelli,Conti,Caetani,Cesarini,Massimo,Frangipani,Santacroce,Cenci,Altieri,della Valle,Mattei',
  'Cesare,Ottaviano,Aurelio,Flavio,Adriano,Costantino,Antonio,Claudio,Giulio,Marcello,Traiano','Vittoria,Lucrezia,Faustina,Olimpia,Giulia,Cornelia,Livia,Ortensia,Camilla,Lavinia');
 for(const k of['rom','westrom'])(VN[k]=VN[k]||[]).unshift(rom);
 (VN.sizilien_kgr=VN.sizilien_kgr||[]).unshift(Q('Federico,Ferrante,Alfonso,Carlo,Giovanni,Antonio,Blasco,Simone,Pietro,Artale','Ventimiglia,Chiaramonte,Moncada,Alagona,Lanza,Branciforte,Gravina,Filangieri,Spatafora','Alfonso,Ferrante,Federico,Carlo,Giovanni,Martino','Eleonora,Bianca,Costanza,Giovanna,Isabella,Beatrice'));
 (VN.neapel=VN.neapel||[]).unshift(Q('Ferrante,Fabrizio,Alfonso,Troiano,Ettore,Andrea,Giovanni,Luigi,Antonello',"Carafa,d'Avalos,Sanseverino,Caracciolo,Pignatelli,Ruffo,del Balzo,Acquaviva",'Ferrante,Alfonso,Federico,Carlo,Giovanni','Isabella,Giovanna,Costanza,Eleonora,Beatrice'));
 HAUS.rom[3]=HAUS.westrom[3]=['Colonna','Orsini','Savelli','Caetani'];HAUS.ostrom[3]=HAUS.byzanz[3]=HAUS.rhomaeer[3];HAUS.sizilien_kgr[3]=['Trastámara','Aragona','Ventimiglia'];
 if(HAUS.frankreich&&HAUS.frankreich_nz)HAUS.frankreich[3]=HAUS.frankreich_nz[3];}
/* ---------- Titel. r: ab dieser Rangstufe gilt wieder der erworbene Titel, 4: nie ---------- */
const NZ_TITEL={kirchenstaat:['Gonfaloniere','Kirchenstaat','der Kirche',4],venedig:['Doge','Republik','von Venedig',4],genua:['Doge','Republik','von Genua',4],florenz:['Gonfaloniere','Republik','von Florenz',4],
 osmanen:['Sultan','Sultanat','der Osmanen',4],kastilien:['König','Königreich','von Kastilien',3],habsburg:['Erzherzog','Erzherzogtum','von Österreich',2],polen:['König','Königreich','von Polen',3],
 portugal:['König','Königreich','von Portugal',3],aragon:['König','Königreich','von Aragón',3],schweden:['König','Königreich','von Schweden',3],daenemark:['König','Königreich','von Dänemark',3],schottland:['König','Königreich','der Schotten',3],ungarn:['König','Königreich','von Ungarn',3],
 brandenburg:['Kurfürst','Kurfürstentum','von Brandenburg',2],kursachsen:['Kurfürst','Kurfürstentum','von Sachsen',2],niederlande:['Statthalter','Republik','der Niederlande',4],schweiz:['Landammann','Eidgenossenschaft','der Eidgenossen',4],safawiden:['Schah','Schahreich','der Safawiden',4],krimkhanat:['Khan','Khanat','der Krim',4]};
function nzTitel(f){if(!nzFrei()||fremdCul(f))return null;const p=facPid(f),n=FACTIONS[f].name;let M=NZ_TITEL[p];
  if(!M&&p==='italien_staaten'){const c=capitalOf(f);if(c!=null)M=['Signore','Signoria','von '+(PROV_DEF[c].city||PROV_DEF[c].name),2];}
  if(!M&&n.startsWith('Königreich '))M=['König','Königreich','von '+n.slice(11).replace(/^von /,''),3];
  return M?{t:M[0],w:M[1],g:M[2],r:M[3]}:null;}
/* ---------- Ämter ---------- */
const OFF_NZ={rom:{kanzler:'Schatzmeister',marschall:'Generalkapitän',gelehrter:'Bibliothekar',baumeister:'Hofarchitekt',diplomat:'Gesandter',heermeister:'Feldzeugmeister',statthalter:'Großkanzler',gov:'Präfekt'},
 byz:{kanzler:'Großlogothet',marschall:'Großdomestikos',gelehrter:'Didaskalos',baumeister:'Baumeister',diplomat:'Gesandter',heermeister:'Protostrator',statthalter:'Mesazon',gov:'Kephale'},
 papst:{kanzler:'Kardinalkämmerer',marschall:'Generalkapitän der Kirche',gelehrter:'Bibliothekar',baumeister:'Dombaumeister',diplomat:'Nuntius',heermeister:'Hauptmann der Garde',statthalter:'Gouverneur von Rom',gov:'Legat'},
 sued:{kanzler:'Großkämmerer',marschall:'Großkonstabler',gelehrter:'Hofgelehrter',baumeister:'Hofarchitekt',diplomat:'Gesandter',heermeister:'Großadmiral',statthalter:'Großjustitiar',gov:'Landeshauptmann'},
 republik:{kanzler:'Prokurator',marschall:'Generalkapitän',gelehrter:'Bibliothekar',baumeister:'Stadtbaumeister',diplomat:'Botschafter',heermeister:'Kapitän zur See',statthalter:'Großkanzler',gov:'Podestà'},
 osman:{kanzler:'Defterdar',marschall:'Serasker',gelehrter:'Hofastronom',baumeister:'Hofarchitekt',diplomat:'Reis Efendi',heermeister:'Aga der Janitscharen',statthalter:'Großwesir',gov:'Beylerbey'},
 frankreich:{kanzler:'Surintendant',marschall:'Konnetabel',gelehrter:'Hofgelehrter',baumeister:'Baumeister des Königs',diplomat:'Gesandter',heermeister:'Großmeister der Artillerie',statthalter:'Siegelbewahrer',gov:'Gouverneur'},
 iberien:{kanzler:'Oberrechnungsrat',marschall:'Generalkapitän',gelehrter:'Kosmograph',baumeister:'Hofbaumeister',diplomat:'Botschafter',heermeister:'Feldmeister',statthalter:'Großkanzler',gov:'Vizekönig'},
 reich:{kanzler:'Hofkammerpräsident',marschall:'Feldmarschall',gelehrter:'Hofastronom',baumeister:'Hofbaumeister',diplomat:'Gesandter',heermeister:'Feldzeugmeister',statthalter:'Reichsvizekanzler',gov:'Landeshauptmann'},
 england:{kanzler:'Lordschatzmeister',marschall:'Earl Marshal',gelehrter:'Hofgelehrter',baumeister:'Hofbaumeister',diplomat:'Gesandter',heermeister:'Feldzeugmeister',statthalter:'Lordkanzler',gov:'Lord Lieutenant'},
 ungarn:{kanzler:'Schatzmeister',marschall:'Ban',gelehrter:'Hofgelehrter',diplomat:'Gesandter',heermeister:'Oberstallmeister',statthalter:'Palatin',gov:'Gespan'},
 eu:{kanzler:'Schatzmeister',marschall:'Feldmarschall',gelehrter:'Hofgelehrter',diplomat:'Gesandter',heermeister:'Feldzeugmeister',statthalter:'Großkanzler',gov:'Gouverneur'},
 seldsch:{kanzler:'Mustaufi',marschall:'Sipahsalar',gelehrter:'Hofgelehrter',diplomat:'Gesandter',heermeister:'Hadschib',statthalter:'Wesir',gov:'Atabeg'}};
const NZ_AMT={rom:'rom',westrom:'rom',italien_staaten:'rom',ostrom:'byz',byzanz:'byz',rhomaeer:'byz',kirchenstaat:'papst',sizilien_kgr:'sued',neapel:'sued',venedig:'republik',genua:'republik',florenz:'republik',osmanen:'osman',frankreich:'frankreich',frankreich_nz:'frankreich',burgunder:'frankreich',burgund_hz:'frankreich',
 kastilien:'iberien',aragon:'iberien',portugal:'iberien',hrr:'reich',habsburg:'reich',england:'england',schottland:'england',ungarn:'ungarn'};
function nzAmt(o,f){const g=fremdCul(f)?null:NZ_AMT[facPid(f)],k=g||(KOPF_EU.has(facCul(f))?'eu':null);return k&&OFF_NZ[k][o]||null;}
// Ungarn und Seldschuken rechnet das Spiel zur Steppe; ihre Ämter waren nicht mongolisch
const steppeAmt=(o,f)=>{const p=facPid(f);return p==='ungarn'?OFF_NZ.ungarn[o]:p==='seldschuken'?OFF_NZ.seldsch[o]:p==='osmanen'?OFF_NZ.osman[o]:null;};
function nzFeldherr(f){if(!nzFrei())return null;const p=facPid(f),c=facCul(f);if(p==='osmanen')return'Sandschakbey';if(p==='ungarn')return'Hauptmann';if(['ostrom','byzanz','rhomaeer'].includes(p))return'Stratege';
  return!nzFrueh()?null:c==='latein'?'Condottiere':c==='germanisch'?'Feldobrist':KOPF_EU.has(c)?'Feldhauptmann':null;}
/* ---------- Staatsform: Absolutismus gab es erst im 17. Jahrhundert ---------- */
const weltForm=c=>({chinesisch:'Kaiserreich',japanisch:'Fürsten unter dem Shogun',koreanisch:'Königreich',suedostasiatisch:'Königreich',indisch:'Sultanate und Königreiche',steppe:'Khanat',arabisch:'Sultanat',persisch:'Schahreich',berber:'Sultanat',semitisch:'Emirat',aegyptisch:'Sultanat',punisch:'Sultanat',afrikanisch:'Königreich',habescha:'Kaiserreich',indigen:'Bund der Städte'}[c]||null);
function staatsformNz(f){if(!nzFrei())return null;const p=facPid(f),c=facCul(f),X={rom:'Kaiserreich',westrom:'Kaiserreich',ostrom:'Kaiserreich',byzanz:'Kaiserreich',rhomaeer:'Kaiserreich',hrr:'Wahlreich der Fürsten',kirchenstaat:'Herrschaft der Kirche',italien_staaten:'Bund der Signorien',venedig:'Republik unter dem Dogen',genua:'Republik unter dem Dogen',florenz:'Republik',
  niederlande:'Republik der Provinzen',schweiz:'Eidgenossenschaft',polen:'Adelsrepublik',osmanen:'Sultanat',moskau_gf:'Autokratie'};if(X[p]&&!fremdCul(f))return X[p];
  if(KOPF_EU.has(c))return nzFrueh()?'Ständemonarchie':'Absolutismus';
  return weltForm(c);}
/* ---------- Gesichter: vorhandene Bilder, deren Kleidung zwischen 1500 und 1690 möglich ist. Gehrock, Epauletten und Halsbinde des 19. Jh. bleiben draußen ---------- */
const NZ_KOPF={latein:['vm_latein_m1','gp_e3_0','gp_e3_1','vm_iberisch_n1'],iberisch:['vm_iberisch_n1','gp_e3_0','gp_e3_1'],griechisch:['vm_griechisch_m1','vm_griechisch_n1','vm_kaukasisch_n1'],keltisch:['vm_keltisch_m1','gp_e3_0','gp_e3_1','hof_statthalter_eu_ma'],
 germanisch:['vm_germanisch_m1','gp_e3_0','gp_e3_1','hof_statthalter_eu_ma'],britisch:['vm_britisch_m1','gp_e3_0','gp_e3_1','hof_statthalter_eu_ma'],nordisch:['gp_e3_0','gp_e3_1','hof_statthalter_eu_ma','vm_thrakisch_n1']};
const NZ_ERS_=['hof_statthalter_eu_nz','hof_berater_eu_ma','hof_berater_eu_nz','hof_statthalter_eu_ma','vm_iberisch_n1','vm_thrakisch_n1','vm_latein_m1'],
 NZ_ERSATZ={latein:NZ_ERS_,iberisch:NZ_ERS_,keltisch:NZ_ERS_,germanisch:NZ_ERS_,britisch:NZ_ERS_,nordisch:NZ_ERS_,griechisch:['hof_berater_orient','vm_kaukasisch_m1','vm_thrakisch_n1','hof_berater_eu_ma','gp_e3_0','hof_statthalter_eu_ma']};
/* ---------- Bilder: Die Gemälde der „Neuzeit“ zeigen meist Perücken, Dreispitz und Uniformen von 1760. Vor 1660 stehen dafür Bilder der Renaissance ---------- */
const NZ_BILD={ev_feldherr:'war_soeldner_n1',ev_denker:'ev_gelehrte_n1',ev_erbstreit:'ev_gegenkoenig_n1',ev_brautwerbung:'ev_heirat_n1',ev_krank:'ev_thronwarnung_n1',ev_conq:'ev_uebergabe_n1',
 battle_win:'war_triumph_n1',battle_lose:'battle_lose_n2',ev_lost:'ev_lost_n3',ev_unrest:'ev_aufruhr_n1',hunger:'hist_preisrevolution_n1',war_frieden:'hist_religionsfrieden_n1',kr_nach_gut:'ev_haendler_n1',kr_nach_schlecht:'ev_seuche_n1',kr_vorzeichen_bruch:'hist_preisrevolution_n1',kr_vorzeichen_konf:'hist_reformation_n1',kr_koalition:'hist_religionsfrieden_n1',
 amb_grenze:'ev_grenzmark_n1',amb_bauen:'ev_haendler_n1',amb_werke:'ev_haendler_n1',amb_haefen:'ev_seeherrschaft_n1',amb_wahl:'ev_talent_n1',amb_wertung:'ev_geistesblitz_n1'};
const nzBildUrl=n=>{const u=PKU[n]||(PKOF[n]?pkUrl(n):`img/${n}.webp`);return u||null;};
function nzBild(key,seed){if(!nzFrueh())return null;if(key==='ev_thron')return nzBildUrl(['ostrom','byzanz','rhomaeer'].includes(facPid(S.player))?'ev_thron_a1':seed===1?'ev_thronwarnung_n1':'hist_religionsfrieden_n1');const n=NZ_BILD[key];return n?nzBildUrl(n):null;}
function nzVorladen(){for(const k of['ev_thron','ev_feldherr'])nzBild(k,0);nzBild('ev_thron',1);}
