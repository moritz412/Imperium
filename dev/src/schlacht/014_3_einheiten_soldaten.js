/* ====================================================================================================
   3  EINHEITEN / SOLDATEN  (v2: jeder Soldat ein eigener Körper; Formation ist nur Ziel)
   ==================================================================================================== */
/* ---- Abstimmung (alle Werte hier) ---- */
const TICK=0.05;            // feste Kampfschritte: 20 Hz
const DREH=4.19;            // max. Drehrate rad/s (240°/s)
const BESCHL=3;             // Beschleunigung m/s²
const BREMS=6;              // Bremsen m/s²
const BLEND=0.2;            // Überblendung der Clips (Sekunden, im Shader)
const ZELLE=2;              // Raster-Hash, Zellgröße m
const SEP=0.75,SEP_F=0.85,SEP_L=0.62;   // Mindestabstand: Freund, Feind, Leiche
const KONT_R=6,KONT_R2=KONT_R*KONT_R;   // Kampfmodus ab 6 m
const KONT_HALT=1.5;        // Kampfmodus bleibt so lange nach letztem Kontakt
const SUCH1=4,SUCH2=7;      // Suchradius in Zellen (8 m / 14 m)
const MAXANG=2;             // höchstens 2 Angreifer je Verteidiger
const NOGOAL=-99999;
const GX0=-(FELD_X+30),GZ0=-(FELD_Z+30),GW=Math.ceil(2*(FELD_X+30)/ZELLE),GH=Math.ceil(2*(FELD_Z+30)/ZELLE);
const CN=['stehen','gehen','laufen','fliehen','stehen_bereit','kampf_bereit','schlag_a','schlag_b','schlag_c','stoss_speer','schild_stoss',
  'abwehr_schild','parade','ausweichen','treffer','sterben_vorn','sterben_hinten','jubeln',
  'speerwurf','schleuder','bogen','schild_hoch','gehen_b','laufen_b','stehen_b','schlag_a_b','schlag_b_b','sterben_knie',
  'stolpern','reiten','lanze_gesenkt','stoss_reiter','schlag_reiter','treffer_reiter','wurf_reiter','sarissa_bereit','sarissa_stoss','gehen_sarissa','bogen_reiter',
  'ueberkopf','tiefstich','draengen','niederstoss','bruell','sterben_wurf','sterben_dreh','sterben_langsam','testudo_dach','testudo_vorn','testudo_links','testudo_rechts','nachsetzen','kurbeln','wischen','laden','zuenden','ohren','heben','schieben','hinken','umsehen','helm','schultern','strecken','waffe_heben','reiten_umsehen','klettern','sturm','sturm_b','vorgehen','ruhe_bein','ruhe_ab','ruhe_stuetz','ruhe_blick','sarissa_schraeg','sarissa_hoch','gehen_sarissa_hoch'];
/* Varianten (24.12.): beim Wechsel in einen dieser Clips nimmt jeder Mann zufällig den Grundclip oder eine Spielart; Treffpunkt und Ablauf sind gleich */
const ALT={schlag_a:['schlag_a2','schlag_a3'],schlag_a_b:['schlag_a3'],schlag_b:['schlag_b2','schlag_b3'],schlag_b_b:['schlag_b2'],schlag_c:['schlag_c2','schlag_c3'],ueberkopf:['ueberkopf2'],stoss_speer:['stoss_speer2','stoss_speer3'],schild_stoss:['schild_stoss2'],treffer:['treffer2','treffer3'],stolpern:['stolpern2'],ausweichen:['ausweichen2'],abwehr_schild:['abwehr_schild2'],
  sterben_hinten:['sterben_starr','sterben_seite'],sterben_vorn:['sterben_bauch','sterben_seite'],jubeln:['jubeln2','jubeln3'],bruell:['bruell2'],fliehen:['fliehen2'],stoss_reiter:['stoss_reiter2'],schlag_reiter:['schlag_reiter2','schlag_reiter3'],treffer_reiter:['treffer_reiter2']};
const CN_ERSATZ={sarissa_schraeg:'sarissa_bereit',sarissa_hoch:'sarissa_bereit',gehen_sarissa_hoch:'gehen_sarissa',ruhe_bein:'stehen',ruhe_ab:'stehen',ruhe_stuetz:'stehen',ruhe_blick:'stehen',sturm:'laufen',sturm_b:'laufen',vorgehen:'gehen',gehen_b:'gehen',laufen_b:'laufen',stehen_b:'stehen_bereit',schlag_a_b:'schlag_a',schlag_b_b:'schlag_b',sterben_knie:'sterben_vorn',schild_hoch:'stehen_bereit',
  stolpern:'treffer',reiten:'stehen',lanze_gesenkt:'stehen',stoss_reiter:'schlag_a',schlag_reiter:'schlag_a',treffer_reiter:'treffer',wurf_reiter:'speerwurf',sarissa_bereit:'kampf_bereit',sarissa_stoss:'stoss_speer',gehen_sarissa:'gehen',bogen_reiter:'wurf_reiter',ueberkopf:'schlag_b',tiefstich:'schlag_a',draengen:'kampf_bereit',niederstoss:'schlag_b',bruell:'kampf_bereit',sterben_wurf:'sterben_hinten',sterben_dreh:'sterben_vorn',sterben_langsam:'sterben_knie',testudo_dach:'schild_hoch',testudo_vorn:'schild_hoch',testudo_links:'schild_hoch',testudo_rechts:'schild_hoch',nachsetzen:'gehen',kurbeln:'stehen_bereit',wischen:'stehen_bereit',laden:'stehen_bereit',zuenden:'speerwurf',ohren:'stehen_bereit',heben:'stehen_bereit',schieben:'gehen',hinken:'gehen',klettern:'gehen',umsehen:'stehen_bereit',helm:'stehen_bereit',schultern:'stehen_bereit',strecken:'stehen_bereit',waffe_heben:'stehen_bereit',reiten_umsehen:'stehen'};   // fehlt ein Clip im Paket
/* Reiterpakete (haben den Clip „reiten“): die Fußclips werden durch Sitzclips ersetzt, damit der übrige Kampfcode unverändert bleibt */
const RIT={ruhe_ab:'reiten',stehen:'reiten',gehen:'reiten',laufen:'reiten',fliehen:'reiten',stehen_bereit:'reiten',kampf_bereit:'reiten',stehen_b:'reiten',gehen_b:'reiten',laufen_b:'reiten',schild_hoch:'reiten',
  parade:'reiten',abwehr_schild:'reiten',ausweichen:'reiten',jubeln:'reiten',treffer:'treffer_reiter',schlag_a:'stoss_reiter',schlag_a_b:'stoss_reiter',schlag_b:'schlag_reiter',schlag_b_b:'schlag_reiter',
  schlag_c:'schlag_reiter',stoss_speer:'stoss_reiter',schild_stoss:'schlag_reiter',speerwurf:'wurf_reiter',schleuder:'wurf_reiter',bogen:'bogen_reiter',ueberkopf:'schlag_reiter',niederstoss:'schlag_reiter',tiefstich:'stoss_reiter',draengen:'reiten',bruell:'reiten',stolpern:'treffer_reiter',nachsetzen:'reiten',reiten_umsehen:'reiten_umsehen',hinken:'reiten',umsehen:'reiten',helm:'reiten'};
/* Pferd (Paket P_pferd): eigene Clipliste, unabhängig von CN */
const PFN=['stehen','schritt','trab','galopp','ansturm','steigen','treffer','sterben','panik','trompeten','scharren','kopfwerfen','umsehen','senken','taenzeln','ausschlagen','treffer2','sterben2','galopp2','ansturm2','steigen2','kampf','kampf2','zurueck','draengen','hochwerfen','ruhen','schnauben'];
const EFN=['stehen','gehen','gehen','ansturm','ansturm','stampfen','treffer','sterben','panik','trompeten','staub','ohren','umsehen','schaukeln','schaukeln','kopfstoss','treffer2','sterben2','ansturm','ansturm','stampfen'];   // Elefant: gleiche Plätze wie beim Pferd (Steigen = Stampfen)
const P_ST=0,P_SCHR=1,P_TRAB=2,P_GAL=3,P_ANST=4,P_STEIG=5,P_TREFF=6,P_STERB=7,P_PANIK=8,P_TRUMP=9,P_SCHARR=10,P_WERF=11,P_UMS=12,P_SENK=13,P_TANZ=14,P_AUS=15,P_TREFF2=16,P_STERB2=17,P_GAL2=18,P_ANST2=19,P_STEIG2=20,P_KAMPF=21,P_KAMPF2=22,P_ZUR=23,P_DRAENG=24,P_HOCH=25,P_RUH=26,P_SCHN=27;
const C={};CN.forEach((n,i)=>C[n]=i);
const S_FORM=0,S_KAMPF=1,S_FLIEH=2,S_STIRBT=3,S_TOT=4,S_WEG=5;
const A_NIX=0,A_SCHLAG=1,A_REAKT=2,A_TREFFER=3,A_WURF=4;

// Soldaten (SoA), Index = Einheit*PRO + laufende Nummer
const sX=new Float32Array(N),sZ=new Float32Array(N),sVX=new Float32Array(N),sVZ=new Float32Array(N),sR=new Float32Array(N);
const sHP=new Float32Array(N),sFat=new Float32Array(N),sJit=new Float32Array(N),sJX=new Float32Array(N),sJZ=new Float32Array(N),sJR=new Float32Array(N);
const sDelay=new Float32Array(N),sCool=new Float32Array(N),sLeih=new Float32Array(N),sZei=new Float32Array(N),sRet=new Float32Array(N),sBackT=new Float32Array(N),sPX=new Float32Array(N),sPZ=new Float32Array(N);
const sFOff=new Float32Array(N),sFA=new Float32Array(N),sFSp=new Float32Array(N),sKX=new Float32Array(N),sKZ=new Float32Array(N);
const sActT=new Float32Array(N),sAT=new Float32Array(N),sDur=new Float32Array(N),sHitT=new Float32Array(N),sReaT=new Float32Array(N),sPer=new Float32Array(N),sDmg=new Float32Array(N);
const sKit=new Uint8Array(N),sUnit=new Uint8Array(N),sSide=new Uint8Array(N),sSt=new Uint8Array(N),sAct=new Uint8Array(N),sSlot=new Uint8Array(N),sMov=new Uint8Array(N);
const sDeath=new Uint8Array(N),sOut=new Uint8Array(N),sPh=new Uint8Array(N),sNAtt=new Uint8Array(N),sJub=new Uint8Array(N);
const sCur=new Int8Array(N),sFoe=new Int16Array(N),sAtt=new Int16Array(N),sTgt=new Int16Array(N),sFace=new Int16Array(N),sCell=new Int32Array(N),sNext=new Int16Array(N);
const sSpk=new Uint8Array(N);   // im Schild steckende Wurfspeere (23.12.): ein beschwerter Schild deckt schlechter
const sAmmo=new Uint8Array(N),sVar=new Uint8Array(N),sAX=new Float32Array(N),sAZ=new Float32Array(N);   // Fernkampf: Vorrat, Clip-Variante (b), Zielpunkt des Wurfs
const sAn=new Float32Array(N*12);   // je Soldat: [row,len,start,spd, rowAlt,lenAlt,startAlt,spdAlt, loop,loopAlt,blendStart, -]
/* Reiterei: Pferd und Reiter teilen sich einen Platz (Ort, Richtung, Tempo); das Pferd hat eigenen Clipzustand pAn (wie sAn) */
const sRt=new Uint8Array(N),sCh=new Uint8Array(N),sSd=new Int8Array(N);          // Reiter? · Ansturm 0 nein / 1 bereit / 2 vollzogen · Seite, auf die der Reiter fällt
const sCT=new Int16Array(N).fill(-1),sChT=new Float32Array(N),sRush=new Float32Array(N),sImp=new Float32Array(N),sRad=new Float32Array(N).fill(.375),pT=new Float32Array(N);   // Eindringzeit · Aufprallgeschwindigkeit · Kollisionsradius · Sonderclip des Pferdes läuft noch
const pfNur=new Uint8Array(N),pfZahl=new Uint16Array(N);   // Regung im Stand (nur Bild, weicht sofort dem Gang) · wie viele es schon waren (fester Zufall je Tier, ändert den Spielzufall nicht)
const sWA=new Float32Array(N*4);   // Streitwagen: Achse x, z, Raddrehung, bereit
const pAn=new Float32Array(N*12),pCur=new Int8Array(N).fill(-1);
/* Elefanten: Reittier-Kit je Soldat · Panik (0 nein, 1 läuft, 2 läuft vom Feld) mit Dauer und Richtung · Trompeten (Warten/Dauer) · Trampel-Takt · Fernkampf-Wunden */
const sMk=new Uint8Array(N).fill(255),sPanK=new Uint8Array(N),sPan=new Float32Array(N),sPA=new Float32Array(N),sTr=new Float32Array(N),sTw=new Float32Array(N),sTT=new Float32Array(N),sHurt=new Float32Array(N);
const cHead=new Int16Array(GW*GH).fill(-1);
/* Eigenleben je Mann (23.12.): nur Darstellung. sOX/sOZ Versatz beim Zeichnen, sNg Neigung, sGest laufende Regung (s), sGT bis zur naechsten,
   sDreh Blickdrehung waehrend der Regung, sWild Vorpreschen (Stammeskrieger), sScheu Pferd hat vor Speeren gescheut */
const sOX=new Float32Array(N),sOZ=new Float32Array(N),sNg=new Float32Array(N),sGest=new Float32Array(N),sGT=new Float32Array(N),sDreh=new Float32Array(N),sWild=new Float32Array(N),sScheu=new Uint8Array(N);
const gattung=(K,e)=>K.sar?'pike':K.reit||K.ele||K.art?'':e&&(e.kultur==='keltisch'||e.kultur==='germanisch')?'wild':K.speer&&e&&e.kultur==='griechisch'?'hoplit':e&&e.kultur==='latein'&&!K.fern&&!K.speer&&(e.epoche|0)===0?'rom':'';
/* Feldherr (Paket I3): eine Figur der Leibwache (u.genId) ist der Feldherr: größer, getönt, mehr Leben, Standarte über ihm. Aura (Moral), Sammeln, Anfeuern, Tod = Moralschock */
const sGen=new Uint8Array(N);
const sTon=new Float32Array(N*4).fill(-1);   // je Soldat: Palettenindex Kleidung, Schild, Helligkeit Kleidung, Schild; −1 = Farbe des Pakets
/* Farben je Kultur (31.10., F2): Stoffe nach dem, was die Völker färben konnten (ungefärbte Wolle/Leinen, Krapp-Rot, Waid-Blau, Ocker,
   Purpur bei Karthago). Mehrfach genannte Farben kommen häufiger vor. bunt: Schild je Soldat (Stammeskrieger), sonst je Einheit. */
const KFARB={
  latein:{s:[[150,42,32],[150,42,32],[188,174,148],[132,36,28]],h:[[146,36,28],[118,30,24]]},
  griechisch:{s:[[200,190,165],[200,190,165],[160,48,36],[66,74,112]],h:[[168,42,32],[200,190,162],[52,62,104],[150,112,52]]},
  punisch:{s:[[206,196,172],[206,196,172],[112,42,84]],h:[[202,192,164],[140,42,36]]},
  iberisch:{s:[[214,204,180],[214,204,180],[150,42,32]],h:[[122,92,60],[202,192,164]]},
  keltisch:{s:[[70,88,52],[118,64,40],[58,66,92],[138,116,62],[100,86,62],[96,84,70]],h:[[70,88,52],[124,48,36],[58,66,92],[138,116,72],[102,82,56]],bunt:1},
  germanisch:{s:[[112,92,66],[92,86,76],[62,72,96]],h:[[112,82,52],[140,42,32],[62,72,96]],bunt:1},
  berber:{s:[[206,196,172],[150,116,76]],h:[[150,110,70]]},
  aegyptisch:{s:[[226,218,200]],h:[[202,192,162],[150,110,60]]},
  semitisch:{s:[[206,196,172],[150,46,40],[62,62,110]],h:[[160,122,62]]},
  chinesisch:{s:[[122,32,26],[96,28,22],[58,50,44]],h:[[150,112,52],[122,34,26]]},japanisch:{s:[[42,54,98],[112,32,26],[50,48,46]],h:[[60,50,40]]},   // Lack und Schnürung (31.10.)
  habescha:{s:[[222,212,190],[160,52,42]],h:[[132,96,62]]},afrikanisch:{s:[[222,212,190],[160,52,42]],h:[[132,96,62]]}};
for(const k in KFARB){const F=KFARB[k];for(const t of['s','h'])F[t+'i']=F[t].map(c=>{UPAL.value.push(new THREE.Vector3(...c.map(v=>Math.pow(v/255,2.2))));return UPAL.value.length-1;});}   // Palette (linear) für den Figuren-Shader
const FELL0=UPAL.value.length,FELLE=[[94,56,34],[86,52,32],[68,40,26],[112,66,36],[48,36,30],[160,152,138],[80,50,32],[34,29,27],[128,98,62],[104,60,34]],KAMF=FELL0+FELLE.length,KAMELE=[[168,122,74],[156,110,64],[178,138,92],[134,92,56],[186,152,108]];   // Pferde: Braune, Füchse, Rappen, Schimmel
for(const c of FELLE.concat(KAMELE))UPAL.value.push(new THREE.Vector3(...c.map(v=>Math.pow(v/255,2.2))));
/* Uniformen je Volk ab der Frühen Neuzeit (22.12., 31.12.), nach den gebräuchlichen Rockfarben, gedeckt; der zweite Ton gilt, wenn der Gegner fast dieselbe trägt.
   Schlüssel ist das Volk (stamm, z. B. grossbritannien); volk ist in der Kampagne die Fraktion (z. B. briten) und traf die Liste nie */
const UNIFORM={frankreich_nz:[[32,58,108],[168,158,134]],frankreich:[[32,58,108],[168,158,134]],england:[[136,24,22],[44,56,88]],grossbritannien:[[136,24,22],[44,66,48]],habsburg:[[186,180,164],[112,82,52]],oesterreich:[[186,180,164],[112,82,52]],brandenburg:[[30,40,68],[96,96,100]],preussen:[[26,34,58],[96,96,100]],
  moskau_gf:[[48,82,52],[150,44,34]],russland:[[46,80,50],[186,180,164]],schweden:[[42,62,104],[196,168,70]],daenemark:[[140,34,32],[40,54,78]],niederlande:[[40,56,92],[186,108,48]],spanien:[[184,176,152],[60,72,110]],kastilien:[[150,116,52],[120,40,34]],portugal:[[48,66,100],[104,74,46]],
  polen:[[136,38,48],[44,58,98]],osmanen:[[140,40,34],[40,94,72]],neapel:[[188,180,162],[58,86,132]],venedig:[[132,40,36],[186,180,164]],sachsen:[[180,174,156],[62,92,66]],usa:[[42,56,96],[120,96,66]],
  kurbayern:[[96,140,170],[150,44,36]],italien:[[52,72,112],[80,96,66]],sardinien_p:[[46,66,108],[96,96,100]],griechenland:[[62,92,140],[170,162,142]],serbien_f:[[70,72,92],[120,40,34]]};
for(const k in UNIFORM)UNIFORM[k]=UNIFORM[k].map(c=>{UPAL.value.push(new THREE.Vector3(...c.map(v=>Math.pow(v/255,2.2))));return{i:UPAL.value.length-1,c};});
UNIFORM.frankreich_kaiser=UNIFORM.frankrep=UNIFORM.frankreich;UNIFORM.kursachsen=UNIFORM.sachsen;
const GRUEN_JAEGER=(()=>{const c=[42,62,42];UPAL.value.push(new THREE.Vector3(...c.map(v=>Math.pow(v/255,2.2))));return{i:UPAL.value.length-1,c};})();   // Büchsenschützen der Briten und Preußen trugen Grün
const volkVon=e=>{const s=e&&e.stamm&&String(e.stamm).split(' ')[0];return s&&UNIFORM[s]?s:e&&e.volk;};
function uniformVon(u){const v=volkVon(u.ein),L=UNIFORM[v];if(!L||u.ein.epoche<3||!/^(N\d|G[34])_/.test(u.ein.paket||''))return null;
  if(u.ein.paket==='N2_jaeger'&&(v==='grossbritannien'||v==='preussen'))return GRUEN_JAEGER;if(u.side===0)return L[0];
  const g=ROSTER.find(r=>r.s===0&&UNIFORM[volkVon(r)]),a=g&&UNIFORM[volkVon(g)][0];return a&&Math.hypot(a.c[0]-L[0].c[0],a.c[1]-L[0].c[1],a.c[2]-L[0].c[2])<52?L[1]:L[0];}
KFARB.nordisch=KFARB.slawisch=KFARB.germanisch;KFARB.britisch=KFARB.thrakisch=KFARB.keltisch;
/* 31.12.: ohne Eintrag blieb die Grundfarbe der Textur stehen (Franzosen, Deutsche, Polen: fast reinweiß) */
KFARB.franzoesisch=KFARB.gallisch=KFARB.deutsch=KFARB.germanisch;KFARB.italienisch=KFARB.latein;KFARB.byzantinisch=KFARB.griechisch;KFARB.polnisch=KFARB.germanisch;   // verwandte Kulturen (Frühmittelalter)
const tonWahl=(L,h)=>L[Math.floor(h*L.length)%L.length],tonHell=a=>Math.pow(.9+.2*a,2.2);
function tonSetzen(id,u){
  const F=KFARB[u.ein&&u.ein.kultur]||(u.ein&&u.ein.epoche>=3?KFARB.germanisch:null);if(!F)return;
  const h1=u.ein.epoche>=3?.01:hash2(id,17),h2=hash2(id,29),hu=hash2(u.i,31),hs=hash2(u.i,43);
  const uf=uniformVon(u),o=id*4;sTon[o]=uf?uf.i:tonWahl(F.si,h1);sTon[o+1]=tonWahl(F.hi,F.bunt?h2:hu);sTon[o+2]=tonHell(h2);sTon[o+3]=tonHell(F.bunt?h1:hs);
}
const AURA_R=40,SAMMEL_R=60,ANF_R=60,SAMMEL_CD=Math.round(45*ZK),ANF_CD=Math.round(60*ZK),ANF_DAUER=Math.round(20*ZK),GEN_HP=3,GEN_SCHOCK=18;   // Meter · Sekunden · Lebensfaktor · Moralschock bei Tod der eigenen Seite
const FK=[{s:0,a:0},{s:0,a:0}];   // Abklingzeit-Ende (schlachtZ) je Seite: Sammeln, Anfeuern
let spielzeit=0;
const U=[];   // Einheiten
let phase='laden',pausiert=false,tempoV=1,sel=-1,ergebnis=null;
const gefallen=[0,0];
const zaehler={gesammelt:0,angefeuert:0,feldherrTod:0,schlaege:0,parade:0,ausweich:0,treffer:0,kills:0,umgeworfen:0,rueckweich:0,fliehende:0,fernTreffer:0,ansturm:0,ansturmAbgewehrt:0,ansturmUmgeworfen:0,loesen:0,stampfen:0,elefAnsturm:0,elefUmgeworfen:0,panik:0,panikTote:0,panikEigene:0,panikFeinde:0,furcht:0,hinterhalt:0};
const G={gesamt:0,fliegend:0,treffer:0,abgewehrt:0,verfehlt:0,speere:0,steine:0};   // Geschosszähler (SCHLACHT.geschosse)
const evZ={muskete:0,kanone:0,wurf:0,schleuder:0,treffer_fern:0,abgewehrt:0,verfehlt:0,klirren:0,schild:0,schildstoss:0,treffer:0,tod:0,speer:0,kriegsgeschrei:0,horn:0,sieg_jubel:0};              // Geräusch-Ereignisse (gezählt; Tonanbindung: window.SCHLACHT_TON.ereignis(typ,x,z))
let tonAn=true;
const TON_ANTEIL={tod:.25,treffer:.6,wiehern:.6,pferd_tod:.35};   // 30.10. Moritz: viel zu viele Schreie -> nur ein Teil der Treffer/Tode wird hörbar
function ereignis(typ,x,z,verz){evZ[typ]=(evZ[typ]||0)+1;if(tonAn&&!(TON_ANTEIL[typ]&&Math.random()>TON_ANTEIL[typ]))TON.ereignis(typ,x,z,verz);}

function einheitenAnlegen(){   // am Ende: Lagernde hinter dem Wall antreten lassen
  LAU=null;if(REG)regieAus();kinoNeu();finteNeu();
  spielzeit=tickN=tickAcc=kiAcc=aufT_=umrT_=umT_=engUhr=0;   // jede Schlacht beginnt mit denselben Zählern: gleiche Saat, gleicher Verlauf (31.12.)
  verstLetzt[0]=verstLetzt[1]=-99;HALT[0]=HALT[1]=false;U.length=0;cHead.fill(-1);sCell.fill(-1);sSt.fill(S_WEG);sGen.fill(0);genTonSetzen();FK[0].s=FK[0].a=FK[1].s=FK[1].a=0;
  TRITT.leer();for(const k in zaehler)zaehler[k]=0;for(const k in G)G[k]=0;for(const k in evZ)evZ[k]=0;gA.fill(0);sAmmo.fill(0);fpLeer();
  NU=ROSTER.length;NA=NU*PRO;nachS=0;
  if(BU){wandReset();BU.aufstellen();}
  else if(WA&&RI){wandReset();if(GROSSE)for(const r of ROSTER)if(r.s!==WA.seite&&!r.verst&&!r.grOk){r.grOk=1;r.z=Math.max(-FELD_Z+10,Math.min(FELD_Z-10,r.z-WA.s*GRV));}
    {const A=ROSTER.filter(r=>r.s!==WA.seite&&!r.verst&&!r.abOk&&!r.werte.art);if(A.length){let re=WA.fest.turm==='schuetzen'?78:62;for(const r of ROSTER)if(r.s===WA.seite&&r.werte.fern&&!r.werte.art&&!r.werte.reit)re=Math.max(re,r.werte.fern.reich);const nah=Math.min(...A.map(r=>-wandD(r.z,r.x))),h=Math.max(0,re+8-nah),fern=Math.max(...A.map(r=>-WA.s*r.z)),weg=Math.min(h,FELD_Z-12-fern);if(weg>0)for(const r of ROSTER)if(r.s!==WA.seite&&!r.verst){if(!r.abOk&&!r.werte.art)r.z-=WA.s*weg;r.abOk=1;}}}   // Belagerer beginnen möglichst außer Schussweite der Mauer (Moritz 28.12.)
    let k=0,kr=0;const T=RI.stra,Q=[[0,-6],[8,4],[-8,4],[0,8]];for(const r of ROSTER)if(r.s===WA.seite&&!r.wandOk){r.wandOk=1;if(r.werte.fern&&!r.werte.reit&&!r.werte.art){RI.pos(k*26*(k&1?1:-1),6);r.x=_wgx;r.z=_wgz;}else if(r.werte.reit||r.werte.art){const q=Q[kr++%4];r.x=RI.cx+q[0];r.z=RI.cz+q[1];}else{const a=T[k%RI.tor.size];RI.pos(RI.sVon(a)+(k>=RI.tor.size?14*(k&1?1:-1):0),k>=RI.tor.size?6.5:14);r.x=_wgx;r.z=_wgz;}k++;}
    if(WA.BT.length){let k=0;for(const r of ROSTER)if(r.s!==WA.seite&&r.werte.art&&!r.verst&&!r.wandOk&&k<2){r.wandOk=1;const b=WA.BT[k++];r.x=b.x;r.z=wandZ(b.d);}}}
  else if(WA){wandReset();for(const r of ROSTER)if(r.s===WA.seite&&!r.wandOk){r.wandOk=1;r.x=Math.max(-37,Math.min(37,r.x*.55));const t=Math.abs(r.z);r.z=wandZ(r.werte.art?74:r.werte.reit?56+(Math.abs(r.x)<14?14:0):r.werte.fern?9:Math.max(16,Math.min(70,16+(t-60)*.75)));if(r.werte.reit)r.x=r.x<0?-34:34;}
    if(WA.BT.length){let k=0;for(const r of ROSTER)if(r.s!==WA.seite&&r.werte.art&&!r.verst&&!r.wandOk&&k<2){r.wandOk=1;const b=WA.BT[k++];r.x=b.x;r.z=wandZ(b.d);}}}
  ROSTER.forEach((r,i)=>{
    const K0=wetterWerte((BD&&r.s===1)?Object.assign({},r.werte,{atk:r.werte.atk*BD.am,def:r.werte.def*BD.am,mor:Math.max(20,Math.min(98,r.werte.mor+BD.mor))}):r.werte),K=T_WEG===1?K0:Object.assign({},K0,{walk:K0.walk*T_WEG,run:K0.run*T_WEG}),np=r.figuren,side=r.s;
    const u={i,side,name:r.anzeige,def:K,ein:r,np,art:K.art||null,tief:K.art?1:Math.ceil(np/(K.ele||K.wagen?5:BREIT)),br:K.art?np:K.ele||K.wagen?5:BREIT,ele:!!K.ele,wagen:K.wagen||null,mk:K.ele?EFK:K.kamel?KITIX.K_kamel:K.pferd&&KITIX[K.pferd]!=null?KITIX[K.pferd]:PFK,mh:K.ele?1.98:K.kamel?1.30:.62,mf:K.ele?1.05:K.kamel?-.06:-.05,scheu:0,trumT:0,panikN:0,panikCool:0,panikGes:0,ai:K.reit?'reit':K.ans>=1.6?'sturm':K.speer?'linie':r.rolle==='sword'?'spaet':'linie',
      reit:!!K.reit,abx:K.ele?4.2:K.wagen?4.4:K.reit?1.6:ABST,abz:K.ele?6.4:K.wagen?8.2:K.reit?3.0:ABST,rx:K.art?(K.art.guns-1)*ART_ABST/2+4:K.ele||K.wagen?(Math.min(np,5)-1)*2.1+4.2:K.reit?(Math.min(np,BREIT)-1)*.8+2.6:7.4,rz:K.art?5:K.ele||K.wagen?(Math.ceil(np/5)-1)*3.2+5.2:K.reit?(Math.ceil(np/BREIT)-1)*1.5+3.2:4.4,nahT:0,loesen:false,sammelT:0,reitW:null,chF:-1,
      strength:np,morale:K.mor,state:'steht',
      gat:gattung(K,r),ant:(r.epoche|0)<FORM_EPOCHEN,fo:formGrund(K,r,gattung(K,r)),faT:0,faZ:null,eben:1,zoeg:0,zogen:false,zT:Math.random()*.3,knall:0,knallZ:-9,wank:0,
      cx:r.x,cz:r.z,f:side===0?0:PI,destX:0,destZ:0,hasDest:false,run:false,atkT:-1,stance:side===0?'halten':'angreifen',
      occ:new Int16Array(PRO).fill(-1),charge:0,runT:0,engaged:false,kT:0,sperre:0,kontakt:false,nahF:false,foeU:-1,curSpeed:0,aiT:Math.random()*.5,
      wpK:-1,wpS:0,stX:0,stZ:0,feindD:999,sarT:0,fx:0,fz:(side===0?-1:1),fAng:0,fled:0,flank:1,pr:0,loose:0,startX:r.x,startZ:r.z,
      mx:r.x,mz:r.z,sn:np,ax:0,az:0,an:0,nF:0,fatS:0,nL:np,cnt:new Int16Array(NU),
      lebend:np,kaempfend:0,muede:0,hoehe:0,kessel:false,kesZ:0,kesT:0,qU:-1,qR:-1,zaeh:WA?1:Math.max(.5,(r.tag==='gen'?.65:1)*(1-.07*(r.rang||0))*(1-Math.max(0,r.werte.mor-72)*.012)),dAcc:0,linie:!K.reit&&!K.ele&&!K.art,leicht:!WA&&r.rolle==='missile'&&(r.epoche|0)<3,lnN:0,nahE:-1,lueck:2,ringT:0,ringZ:(16+Math.random()*10)*ZK,pauseT:0,stoss:false,wendT:0,
      mkt:MKT?MKT[Math.max(0,Math.min(4,r.epoche|0))]:1,gen:r.tag==='gen',gname:r.fname||'Feldherr',auraW:Math.max(1,Math.min(1.6,r.aura||1)),genId:-1,genAlive:false,genHP0:1,genWund:false,aura:0,m0:K.mor,anfT:0,festT:0,druck:0,kiW:0,reserve:false,fern:K.fern||null,muske:K.muske||null,halten:false,fBef:-1,fZ:-1,plaenk:true,rueck:false,zurueck:false,gedr:0,feuB:0,feuW:0,sperrG:'',sperrT:0,sperrS:false,siT:null,siG:null,stelT:0,beschuss:0,schiessT:0,mun:K.fern?K.fern.vorrat*(K.art&&(r.epoche|0)>=3?K.art.guns:np):K.muske?K.muske.vorrat*np:0,munS:0,eng:true,fk:1,gef:0,weichT:0,fa:null,faV:1,faNoRun:false,salveT:0,salveVerbr:false,vers:false,aufT:0};
    if(r.f0!=null)u.f=r.f0;
    if(r.verst){u.state='wartet';u.ank={t:Math.max(0,+r.verst.t||60)*ZK,rand:['links','rechts','ruecken'].includes(r.verst.rand)?r.verst.rand:'hinten',grp:r.verst.grp,heer:r.verst.heer||''};if(u.ank.rand==='ruecken'&&GEL&&GEL.mauer&&GEL.mauer.seite!==u.side)u.ank.rand='rechts';}   // hinter dem Feind steht seine Stadt: von dort kann keine Hilfe kommen, sie umgeht die Stadt und kommt über die Flanke
    U.push(u);formStand(u);   // das Tempo der Grundordnung gilt von Anfang an
    for(let s=0;s<np;s++){
      const id=i*PRO+s;
      sKit[id]=KITIX[r.paket];sUnit[id]=i;sTon.fill(-1,id*4,id*4+4);if(!K.ele)tonSetzen(id,u);sSide[id]=side;sSt[id]=r.verst?S_WEG:S_FORM;sAct[id]=0;sSlot[id]=s;u.occ[s]=id;sMov[id]=0;sFoe[id]=-1;sAtt[id]=-1;sTgt[id]=-1;sFace[id]=-1;
      sJit[id]=.88+Math.random()*.24;sJX[id]=(Math.random()-.5)*.5;sJZ[id]=(Math.random()-.5)*.5;sJR[id]=(Math.random()-.5)*.14;
      sOX[id]=sOZ[id]=sNg[id]=sGest[id]=sDreh[id]=0;sUm[id]=sPl[id]=0;sScheu[id]=0;sGT[id]=Math.random()*5;sWild[id]=u.gat==='wild'&&Math.random()<.55?.6+Math.random()*2.2:0;
      sHP[id]=K.hp;sLeih[id]=0;sZei[id]=0;sSpk[id]=0;sFat[id]=0;sFrei[id]=0;sDelay[id]=0;sCool[id]=K.fern||K.muske?Math.random()*(K.fern||K.muske).nachl[1]:Math.random()*.8;sAmmo[id]=(K.fern||K.muske||{}).vorrat|0;sVar[id]=Math.random()<.5?1:0;sRet[id]=Math.random()*.2;sBackT[id]=Math.random()*2;
      sPX[id]=NOGOAL;sPZ[id]=0;sVX[id]=sVZ[id]=0;sKX[id]=sKZ[id]=0;sJub[id]=0;sNAtt[id]=0;sFOff[id]=0;sFA[id]=0;sFSp[id]=1;
      sRt[id]=K.reit?1:0;sRad[id]=K.ele?1.6:K.wagen?1.3:K.reit?.75:.375;sCh[id]=0;sRush[id]=0;sImp[id]=0;pT[id]=0;sSd[id]=K.ele?-1:Math.random()<.5?1:-1;pCur[id]=-1;
      sMk[id]=K.reit?u.mk:255;sWA[id*4+3]=0;sPanK[id]=0;sPan[id]=0;sTr[id]=0;sTw[id]=0;sTT[id]=0;sHurt[id]=0;
      slotPos(u,s,id);sX[id]=_tx;sZ[id]=_tz;sR[id]=u.f+sJR[id];sCur[id]=-1;
      initClip(id,C.stehen_bereit);if(K.reit)initClipP(id,P_ST);
    }
    for(let s=np;s<PRO;s++){const id=i*PRO+s;sUnit[id]=i;sSt[id]=S_WEG;sHP[id]=0;sRt[id]=0;}   // freie Plätze
    if(traegerFuer(r)){const gs=np>=BREIT+7?BREIT+(u.gen?5:6):Math.min(np-1,(np>>1)+1);if(traegerSetzen(u,i*PRO+gs)){initClip(u.traeger,C.stehen_bereit);}}
    if(u.gen){const gs=np>=BREIT+5?BREIT+4:np>>1,id=i*PRO+gs;u.genId=id;u.genAlive=true;sHP[id]=K.hp*GEN_HP;u.genHP0=sHP[id];sGen[id]=1;}   // Feldherr: zweite Reihe, dreifaches Leben
  });
  if(WA)sGa.fill(0);
  if(BU){sWY.fill(0);BU.aufMauer();}
  else if(WA){sWY.fill(0);const F=U.filter(u=>u.fern&&wehrGeht(u)&&!u.ank);F.forEach((u,k)=>{const q=RI?WA.L.filter(o=>wehrFrei(o,u)&&Math.min(...[...RI.tor].map(i=>Math.abs(dS(o.s,i*RI.seg))))<RI.seg*1.5).sort((a,b)=>Math.abs(a.s)-Math.abs(b.s))[k<2?0:0]:WA.L[3+[1,-1,2,-2,3,-3][k]||0];if(k<6&&q&&!q.offen)wehrAuf(u,q,true);});}
  if(WA)sappeNeu();
  if(FWK){for(const u of U){u.fwF=u.fwM=u.post=null;u.fwZ=-9;u.fwPost2=false;}lagerAufstellen();ausfallStellen();fwKiSetzen();FWK.neuAnfang();}
  reserveWaehlen();
  if(SZ)SZ.neu();if(GER)GER.neu();
}
function reserveWaehlen(){   // Feldschlacht: letzte Fußeinheit der KI (bei mindestens 4) bleibt Reserve, bis die Linie wankt oder 130 s um sind (28.12., vorher nur „Sehr schwer“ und 40 s; gemessen höchstens ein kleiner Vorteil). Nicht auf „Leicht“
  const alt=!!(WA||HINT||PK);if(alt?!BD||!BD.reserve:BD&&BD.n==='Leicht')return;   // Sturm, Hinterhalt und Siedlung wie bisher
  for(const sd of alt?[1]:[0,1]){const L=U.filter(u=>u.side===sd&&!u.def.reit&&!u.fern&&!u.ank&&!u.art);if(L.length>=4)L[L.length-1].reserve=true;}
}
/* Fahnenträger (26.12.): ein Mann je Fußtruppe trägt das Feldzeichen wirklich in beiden Händen; fällt er, sinkt es, und der Nächste hebt es auf */
function traegerKit(pk){const P=/^([A-Z]\d)_(..)/.exec(pk||'');if(!P)return null;const a=P[1],b=P[2];
  if(a==='R1')return'F_spaet';if(a==='S2')return'F_so';if(b==='kr')return'F_kr';if(b==='qi')return'F_qing';if(pk==='N2_nizam')return'F_orient';
  if(a==='A1'||a==='A3')return'F_rom';if(a==='A2'||a==='A7')return'F_hell';if(a==='A8'||a==='M4')return'F_afr';if(a==='A4'||a==='A6')return'F_kelt';if(a==='M1')return'F_frueh';
  if(a==='M3')return b==='ar'?'F_orient':b==='st'?'F_ost':'F_frueh';if(a==='M2')return'F_hoch';if(a==='O1')return'F_ost';if(a==='S1')return'F_ind';
  if(a==='N1')return b==='ar'||b==='ja'?'F_orient':b==='as'?'F_ost':'F_nz';if(a==='N2')return'F_nap';return null;}
const traegerFuer=r=>r.werte.reit||r.werte.ele||r.werte.art||r.werte.wagen?null:traegerKit(r.paket);
function traegerSetzen(u,id){const k=KITIX[traegerFuer(ROSTER[u.i])];if(k==null)return false;sKit[id]=k;u.traeger=id;u.trWe=0;
  if(sCur[id]>=0)initClip(id,sCur[id],true);   // anderes Paket, andere Bewegungstextur: nie aus einer Zeile des alten Pakets einblenden
  return true;}
const _fg=new THREE.Vector3(),_fa=new THREE.Vector3(),_fq=new THREE.Quaternion(),_fy=new THREE.Quaternion(),OBEN=new THREE.Vector3(0,1,0);
function traegerFahne(u,t){   // Feldzeichen an die Hände des Trägers; true = erledigt
  let id=u.traeger;if(id==null||id<0)return false;const B=KIT[sKit[id]]&&KIT[sKit[id]].pk.bew.hand;if(!B)return false;
  if(sSt[id]>=S_STIRBT||sSt[id]===S_WEG){   // gefallen: Zeichen sinkt neben ihn, nach kurzer Zeit nimmt es der Nächste
    if(!u.trWe){u.trWe=spielzeit;u.trX=sX[id];u.trZ=sZ[id];u.trR=Math.random()*6.28;}
    const w=spielzeit-u.trWe,k=Math.min(1,w/.9),kk=k*k*1.5;_fa.set(Math.sin(u.trR)*Math.sin(kk),Math.cos(kk),Math.cos(u.trR)*Math.sin(kk));u.flag.quaternion.setFromUnitVectors(OBEN,_fa);u.flag.position.set(u.trX,H(u.trX,u.trZ)+.06,u.trZ);
    if(w>2.6&&u.state!=='flieht'){let b=-1,bd=49;for(let s=0;s<PRO;s++){const j=u.occ[s];if(j<0||j===u.genId||sSt[j]>=S_STIRBT||sSt[j]===S_WEG||sSt[j]>S_KAMPF)continue;const d=(sX[j]-u.trX)**2+(sZ[j]-u.trZ)**2;if(d<bd){bd=d;b=j;}}
      if(b>=0&&traegerSetzen(u,b)){const c=sCur[b];setClip(b,c>=0?c:C.stehen_bereit,sAn[b*12+3]||1,true);u.fpX=null;}else if(b<0&&w>12)u.traeger=-1;}
    return true;}
  const o=id*12,ln=gAn[o+1];let f=(spielzeit-gAn[o+2])*gAn[o+3]*30;f=gAn[o+8]>.5?((f%ln)+ln)%ln:Math.max(0,Math.min(ln-1,f));const q=(gAn[o]+Math.min(ln-1,f|0))*6,gr=.91+((id*7919)%101)/101*.14;
  if(u.fpX==null){u.fpX=new Float32Array(6);for(let k=0;k<6;k++)u.fpX[k]=B[q+k];}else for(let k=0;k<6;k++)u.fpX[k]+=(B[q+k]-u.fpX[k])*.4;   // weich über Clipwechsel
  const F=u.fpX;_fy.setFromAxisAngle(OBEN,gRo[id]);_fg.set(F[0]*gr,F[1]*gr,F[2]*gr).applyQuaternion(_fy);_fa.set(F[3],F[4],F[5]).normalize().applyQuaternion(_fy);
  const gy=H(sX[id],sZ[id])+(WA?Math.max(sWY[id],wandHoehe(sX[id],sZ[id]))+(GRT?grabenY(sX[id],sZ[id]):0):0)+(FWK?FWK.tY[id]:0),L=.98;
  u.flag.quaternion.setFromUnitVectors(OBEN,_fa).multiply(_fy);u.flag.position.set(sX[id]+gOX[id]+_fg.x-_fa.x*L,gy+_fg.y-_fa.y*L,sZ[id]+gOZ[id]+_fg.z-_fa.z*L);return true;
}
let _tx=0,_tz=0;
const ART_ABST=8;   // Abstand der Geschütze (m)
function slotPos(u,s,id){   // Weltposition des Platzes s -> _tx,_tz ; lockert sich beim Marsch (u.loose 0..1)
  if(u.art){const p=artPlatz(u,s),cs=Math.cos(u.f),sn=Math.sin(u.f),lx=p[0]+sJX[id]*.3,lz=p[1]+sJZ[id]*.3;_tx=u.cx+lx*cs+lz*sn;_tz=u.cz-lx*sn+lz*cs;return;}   // Geschützmannschaft: Richtschütze, Wischer/Kurbler, Träger
  if(!sPl[id]&&imKarreeBilden(u)){karreeOrt(u,s);const cs=Math.cos(u.f),sn=Math.sin(u.f),lx=_kx+sJX[id]*.2,lz=_kz+sJZ[id]*.2;_tx=u.cx+lx*cs+lz*sn;_tz=u.cz-lx*sn+lz*cs;return;}
  if(ENGE_AN&&u.wehr){gangPlatz(u,s,id);return;}
  if(WA&&u.wehr){const n=Math.max(1,Math.ceil(u.np/2)),c=s%n,rw=(s/n)|0,ab=Math.min(.86,(u.wehr.lg||14.5)/n);{const l=(c-(n-1)/2)*ab+(rw?.2:0)+sJX[id]*.3,d=.05+rw*.85;_tx=qx(u.wehr,d,l);_tz=qz(u.wehr,d,l);}return;}
  const br=u.br,col=s%br,row=(s/br)|0,L=u.loose;
  if(u.fa==='keil'&&u.reit&&!u.engaged){   // Reiterkeil: einer an der Spitze, jede Reihe einer mehr (29.12.: vorher änderten sich nur die Werte, zu sehen war nichts)
    const kr=(Math.sqrt(8*s+1)-1)/2|0,kn=(Math.sqrt(8*u.np+1)-1)/2,lx=(s-kr*(kr+1)/2-kr/2)*u.abx*.95+sJX[id]*.35,lz=(kn*.5-kr)*u.abz*.62+sJZ[id]*.35,c=Math.cos(u.f),sn=Math.sin(u.f);_tx=u.cx+lx*c+lz*sn;_tz=u.cz-lx*sn+lz*c;return;}
  const fk=u.fk;
  const tz=u.fa==='schildkroete',lx=tz?(col-(br-1)/2)*u.abx*fk+sJX[id]*.12:(col-(br-1)/2)*u.abx*fk*(1+.10*L)+((row&1)?.3:-.3)+sJX[id];   // Schildkröte: Mann an Mann, ohne Versatz
  const lz=tz?((u.tief-1)/2-row)*u.abz*.8+sJZ[id]*.12:((u.tief-1)/2-row)*u.abz*fk*(1+.35*L)-row*.25*L+sJZ[id]+(u.bf&&!tz?biegung(u,col):0)-(u.fa==='keil'&&u.ant&&!u.reit?(Math.abs(col-(br-1)/2)-br/4)*u.abx*(u.engaged?.6:1.2):0);   // Keil zu Fuß: die Flügel hängen zurück, die Mitte spitzt vor
  const c=Math.cos(u.f),sn=Math.sin(u.f);
  _tx=u.cx+lx*c+lz*sn;_tz=u.cz-lx*sn+lz*c;
}
function initClip(id,ci,halten){sJa[id]=0;
  const o=id*12,c=KIT[sKit[id]].cl[ci];
  sAn[o]=sAn[o+4]=c.row;sAn[o+1]=sAn[o+5]=c.len;sAn[o+2]=sAn[o+6]=spielzeit-Math.random()*c.len/30;sAn[o+3]=sAn[o+7]=sJit[id];
  sAn[o+8]=sAn[o+9]=c.loop?1:0;sAn[o+10]=-10;sCur[id]=ci;gfNeu(id,halten);
}
/* Clip wechseln (Überblendung im Shader). sp = absolute Abspielgeschwindigkeit. Gibt Dauer in Sekunden zurück. */
const CLIP_HALT=.3;   // ohne Zwang bleibt ein Clip mindestens so lange (vorher sprangen Gehen und Stehen mitten in der Überblendung um)
const D_SPEER=K=>!!K.speer;
/* 27.12.: von Gang zu Gang läuft der Schritt weiter (gehen, vorgehen, hinken, laufen, sturm … und alle Pferdegänge): ph = Phase, in der der linke (Hinter-)Fuß am weitesten vorn ist.
   Gibt den Anteil im neuen Clip zurück oder -1, wenn einer der beiden kein Gang ist */
function anschluss(A,o,c,ph,sp){
  const a=ph&&ph[A[o]],b=ph&&ph[c.row];if(a===undefined||b===undefined||A[o+8]<.5)return -1;
  const p=(spielzeit-A[o+2])*A[o+3]*30/A[o+1]-a+b;return p-Math.floor(p);
}
const GROSS=i=>.91+((i*7919)%101)/101*.14;   // Körpergröße je Figur (wie in baueInstanzen): kleine Leute machen kleinere Schritte
/* Wechsel zwischen verwandten Haltungen (Schild hoch, Waffe vor) nicht alle im selben Augenblick: jeder Mann braucht 0 bis 0,7 s */
const sWz=new Float32Array(N),HALT_G=[C.gehen,C.gehen_b,C.vorgehen,C.gehen_sarissa,C.gehen_sarissa_hoch,C.hinken],HALT_L=[C.laufen,C.laufen_b,C.sturm,C.sturm_b],HALT_S=[C.stehen,C.stehen_b,C.stehen_bereit,C.kampf_bereit,C.schild_hoch,C.sarissa_bereit,C.sarissa_schraeg,C.sarissa_hoch];
function spaet(i,ci,dt){
  const a=sCur[i];if(a===ci){sWz[i]=0;return ci;}
  if(![HALT_G,HALT_L,HALT_S].some(L=>L.includes(a)&&L.includes(ci))){sWz[i]=0;return ci;}
  if((sWz[i]+=dt)<((i*53)%19)/19*.7)return a;sWz[i]=0;return ci;
}
/* Der Reiter schwingt im Takt des Pferds: ein Durchlauf je Galoppsprung bzw. Tritt; im Stand atmet er nur */
function reiterTakt(i,sp){
  const o=i*12;if(sCur[i]!==C.reiten&&sCur[i]!==C.lanze_gesenkt||sAn[o+8]<.5)return;
  const ph=KIT[sMk[i]].pk.bew.ph;
  if(ph&&ph[pAn[o]]!==undefined&&pAn[o+8]>.5){const q=pAn[o+3]*sAn[o+1]/pAn[o+1];sAn[o+3]=q;sAn[o+2]=pAn[o+2]-(((i*17)%11)/11*.08)*sAn[o+1]/30/q;}
  else{const q=.2+((i*29)%13)/13*.16;if(Math.abs(sAn[o+3]-q)>.001){const L=sAn[o+1]/30;let p=((spielzeit-sAn[o+2])*sAn[o+3])%L;if(p<0)p+=L;sAn[o+3]=q;sAn[o+2]=spielzeit-p/q;}}
}
/* Jubel (29.12., Moritz: alle rissen zugleich beide Arme hoch): jeder Mann seine Art, versetzt und im eigenen Tempo. Nur Bild – gezogen wird weiter wie bisher,
   die Art, die der Spielzufall gewählt hat, steht in sJo [Zeile, Länge, Start, Tempo, Schleife] und bestimmt allein, wann gewechselt werden darf */
const sJo=new Float32Array(N*5),sJa=new Uint8Array(N),sJn=new Uint16Array(N);
function jubelBild(i,K,sp){
  const x=Math.sin(i*91.7+(++sJn[i])*47.3)*43758.5453,h=x-Math.floor(x),h2=(h*97)%1,c=K.jub[(h*K.jub.length)|0],o=i*12;
  sAn[o]=c.row;sAn[o+1]=c.len;sAn[o+8]=0;sAn[o+3]=Math.abs(sp)*(.86+h2*.26);sAn[o+2]=spielzeit+((h*13)%1)*(phase==='ende'?1.9:.8);
}
function setClip(id,ci,sp,force){   // sp < 0: rückwärts (weicht mit Blick zum Feind)
  const A=sAn,o=id*12,K_=KIT[sKit[id]];let c=K_.cl[ci],dur=(c.len0||c.len)/30/Math.abs(sp);   // len0: Länge vor den Aufnahmen (29.12.) – die Regeln sehen nur sie, so bleibt bei gleicher Saat der Ablauf
  const J=sJa[id]&&sCur[id]===C.jubeln?sJo:null,j=id*5;
  if(!force&&sCur[id]!==ci&&(J?J[j+4]:A[o+8])>.5&&spielzeit-A[o+10]<CLIP_HALT)return dur;
  if(sCur[id]===ci&&!force){
    if(J){if(J[j+4]>.5&&Math.abs(sp-J[j+3])>.03*Math.abs(J[j+3])){const L=J[j+1]/30;let ph=((spielzeit-J[j+2])*J[j+3])%L;if(ph<0)ph+=L;J[j+3]=sp;J[j+2]=spielzeit-ph/sp;}return dur;}
    if(A[o+8]>.5&&Math.abs(sp-A[o+3])>.03*Math.abs(A[o+3])){const L=A[o+1]/30;let ph=((spielzeit-A[o+2])*A[o+3])%L;if(ph<0)ph+=L;if(sp<0)ph-=L;A[o+3]=sp;A[o+2]=spielzeit-ph/sp;}   // Phase bleibt stetig
    return dur;
  }
  if(!force&&sCur[id]!==ci){const Q=J||A,q=J?j:o,T=K_.pk.bew.tief&&K_.pk.bew.tief[Q[q]];if(T){const L=Q[q+1],r=Q[q+3],t=Math.max(0,spielzeit-Q[q+2])*r*30,f=r<0?Math.max(L-1+t,0):Math.min(t,L-1);if(!T[f|0]){if(r>0){Q[q+3]=-r*1.4;Q[q+2]=spielzeit-(L-1-f)/(42*r);
    if(J){const l=A[o+1],v=A[o+3],g=Math.max(0,Math.min(l-1,(spielzeit-A[o+2])*v*30));A[o+3]=-Math.abs(v)*1.4;A[o+2]=spielzeit-(l-1-g)/(42*Math.abs(v));}}return dur;}}}   // erst den Jubelarm senken (Clip rückwärts), dann wechseln
  const al=K_.alt[ci];if(al){c=al[(Math.random()*al.length)|0];dur=(c.len0||c.len)/30/Math.abs(sp);}
  const an=anschluss(A,o,c,K_.pk.bew.ph,sp);
  A[o+4]=A[o];A[o+5]=A[o+1];A[o+6]=A[o+2];A[o+7]=A[o+3];A[o+9]=A[o+8];
  A[o]=c.row;A[o+1]=c.len;A[o+3]=sp;A[o+8]=c.loop?1:0;
  A[o+2]=spielzeit-(an>=0?(sp<0?an-1:an)*c.len/30/sp:c.loop?Math.random()*c.len/30/Math.abs(sp):0);
  A[o+10]=spielzeit;sCur[id]=ci;sJa[id]=0;
  if(ci===C.jubeln&&K_.jub){const k=id*5;sJo[k]=A[o];sJo[k+1]=A[o+1];sJo[k+2]=A[o+2];sJo[k+3]=A[o+3];sJo[k+4]=A[o+8];sJa[id]=1;jubelBild(id,K_,sp);}
  return dur;
}
function initClipP(id,ci){
  const o=id*12,c=KIT[sMk[id]].pcl[ci],A=pAn;
  A[o]=A[o+4]=c.row;A[o+1]=A[o+5]=c.len;A[o+2]=A[o+6]=spielzeit-Math.random()*c.len/30;A[o+3]=A[o+7]=1;
  A[o+8]=A[o+9]=c.loop?1:0;A[o+10]=-10;pCur[id]=ci;
}
function setClipP(id,ci,sp,force){   // wie setClip, für das Pferd
  const A=pAn,o=id*12,c=KIT[sMk[id]].pcl[ci],dur=c.len/30/sp;
  if(pCur[id]===ci&&!force){
    if(A[o+8]>.5&&Math.abs(sp-A[o+3])>.03*A[o+3]){const ph=(spielzeit-A[o+2])*A[o+3];A[o+3]=sp;A[o+2]=spielzeit-ph/sp;}
    return dur;
  }
  const an=anschluss(A,o,c,KIT[sMk[id]].pk.bew.ph,sp);
  A[o+4]=A[o];A[o+5]=A[o+1];A[o+6]=A[o+2];A[o+7]=A[o+3];A[o+9]=A[o+8];
  A[o]=c.row;A[o+1]=c.len;A[o+3]=sp;A[o+8]=c.loop?1:0;
  A[o+2]=spielzeit-(an>=0?an*c.len/30/sp:c.loop?Math.random()*c.len/30/sp:0);
  A[o+10]=spielzeit;pCur[id]=ci;
  return dur;
}
function pferdZuck(j,ci,dur){pfNur[j]=0;if(ci===P_STEIG&&(j*17)%5<2)ci=P_STEIG2;pT[j]=dur;setClipP(j,ci,1,true);}   // Sonderclip des Pferdes (Treffer, Steigen)
/* ---- Kriegselefanten (30.10.): je Figur Tier + Treiber. Stampfen statt Hieb, Trampelkegel beim Ansturm, Furcht, Panik einzelner Tiere ---- */
function elefStampf(i,f){   // Nahkampf: Vorhand hoch, niederstampfen (Wirkung bei 62 % des Clips); der Treiber sitzt
  const dur=setClipP(i,Math.random()<.4?P_AUS:P_STEIG,.95+Math.random()*.1,true);pT[i]=dur+.05;
  setClip(i,C.reiten,1,true);
  sAct[i]=A_SCHLAG;sAT[i]=0;sDur[i]=dur;sHitT[i]=dur*.62;sReaT[i]=Math.max(0,dur*.62-.15);sPh[i]=0;sDmg[i]=1.6;sTgt[i]=f;sOut[i]=0;
  sPer[i]=(2.3+Math.random()*1.0)*(1+.4*sFat[i])*ZK;sFat[i]=Math.min(1,sFat[i]+.02*WFATK);zaehler.schlaege++;zaehler.stampfen++;
}
/* Kegel vor dem Tier i (len m lang, am Ende 2·b breit): wirft um oder tötet. eigen = auch die eigene Seite (Panik) */
function elefTrampel(i,len,b,dmg,eigen){
  const side=sSide[i],ua=U[sUnit[i]],fx=Math.sin(sR[i]),fz=Math.cos(sR[i]),R=Math.ceil(len/ZELLE)+1;
  const cx=((sX[i]-GX0)/ZELLE)|0,cz=((sZ[i]-GZ0)/ZELLE)|0;
  for(let gz=Math.max(0,cz-R);gz<=Math.min(GH-1,cz+R);gz++)for(let gx=Math.max(0,cx-R);gx<=Math.min(GW-1,cx+R);gx++){
    for(let j=cHead[gz*GW+gx];j>=0;j=sNext[j]){
      if(j===i||sSt[j]>S_FLIEH||sRad[j]>1||sAct[j]===A_TREFFER)continue;
      if(!eigen&&sSide[j]===side)continue;
      const dx=sX[j]-sX[i],dz=sZ[j]-sZ[i],al=dx*fx+dz*fz;
      if(al<-1||al>len)continue;
      const across=dx*fz-dz*fx;if(Math.abs(across)>1.3+Math.max(0,al)/len*b)continue;
      const V=U[sUnit[j]];sHP[j]-=dmg;zaehler.treffer++;V.morale-=.7;
      spritzer(sX[j],sZ[j],fx,fz,3);
      if(sHP[j]<=0){if(eigen){if(sSide[j]===side)zaehler.panikEigene++;else zaehler.panikFeinde++;}sterbeDir(j,-fx,-fz,ua,1.3);continue;}
      if(sSt[j]===S_FLIEH)continue;
      if(sAct[j]===A_SCHLAG)sCool[j]=.3;
      const dur=setClip(j,C.stolpern,sJit[j],true),sg=across>=0?1:-1;
      sAct[j]=A_TREFFER;sActT[j]=Math.max(dur,1.3);sFace[j]=i;sKX[j]=sKZ[j]=0;sVX[j]+=fx*3.2+fz*sg*2.2;sVZ[j]+=fz*3.2-fx*sg*2.2;
      zaehler.elefUmgeworfen++;
    }
  }
}
function elefTick(i,u,dt){   // je Frame und Elefant: Trompeten, Wunden, Panik
  if(sTr[i]>0)sTr[i]-=dt;
  if(sHurt[i]>0)sHurt[i]=Math.max(0,sHurt[i]-.25*dt);
  if(sTw[i]>0){sTw[i]-=dt;if(sTw[i]<=0&&!sPanK[i]&&sAct[i]===A_NIX&&sCh[i]!==1&&sSt[i]<=S_KAMPF){const d=setClipP(i,P_TRUMP,.9+Math.random()*.2,true);pT[i]=d;sTr[i]=d;ereignis('trompeten',sX[i],sZ[i]);}}
  if(phase!=='schlacht')return;
  if(sPanK[i]===1){sPan[i]-=dt;if(sPan[i]<=0)panikEnde(i,u);}
  else if(!sPanK[i]&&sSt[i]<=S_KAMPF)panikPruefen(i,u,dt);
}
function panikPruefen(i,u,dt){   // vorsichtig: höchstens ein Tier je Einheit gleichzeitig, danach 16 s Ruhe, höchstens vier je Schlacht und Einheit
  if(schlachtZ<10||u.panikN>0||u.panikCool>0||u.panikGes>=4||u.state==='flieht')return;
  let p=0;
  if(u.morale<45)p+=(45-u.morale)/45*.05;                 // Moral niedrig
  if(sHurt[i]>=3)p+=.05*(sHurt[i]-2);                       // viele Wurfspeere / Pfeile kurz hintereinander
  if(sHP[i]<u.def.hp*.4)p+=.02;                             // schwer verwundet
  if(p>0&&Math.random()<p*dt)panikStart(i,u);
}
function panikStart(i,u){
  sPanK[i]=1;sPan[i]=7+Math.random()*5;u.panikN++;u.panikGes++;zaehler.panik++;
  const e=naechster(u,true);
  let a=u.side===0?PI:0;if(e)a=Math.atan2(sX[i]-e.cx,sZ[i]-e.cz);   // weg vom Feind, aber schräg durch die Reihen
  sPA[i]=a+(Math.random()<.5?1:-1)*(.9+Math.random()*.5);
  sAct[i]=A_NIX;sCh[i]=0;sRush[i]=0;sTr[i]=0;sTw[i]=0;pT[i]=0;sTT[i]=0;
  ereignis('elefant_panik',sX[i],sZ[i]);u.morale-=2;
}
function panikEnde(i,u){
  u.panikN=Math.max(0,u.panikN-1);u.panikCool=16;
  if(Math.random()<.4){   // der Treiber stirbt, das Tier bricht zusammen
    sPanK[i]=0;zaehler.panikTote++;sHP[i]=0;sterbeDir(i,Math.sin(sPA[i]),Math.cos(sPA[i]),u,1);
  }else{   // das Tier läuft vom Feld (und trampelt weiter)
    sPanK[i]=2;sSt[i]=S_FLIEH;sFoe[i]=-1;sAct[i]=A_NIX;sDelay[i]=0;sFA[i]=sPA[i];sFSp[i]=1;zaehler.fliehende++;
  }
}
function trompetenEinheit(u){   // vor dem Ansturm: die Tiere bleiben nacheinander kurz stehen und trompeten
  for(let s=0;s<PRO;s++){const id=u.occ[s];if(id>=0&&sSt[id]<=S_KAMPF&&!sPanK[id])sTw[id]=.05+Math.random()*.9;}
}
const gone=u=>u.state==='geflohen'||u.state==='aufgerieben'||u.state==='wartet';   // 'wartet': Verstärkung (R5) noch nicht eingetroffen, zählt wie nicht vorhanden
const aktiv=u=>!gone(u)&&u.state!=='flieht';
function slotFrei(u,id){   // Hintermann der Spalte rückt nach
  const slot=sSlot[id];if(u.occ[slot]!==id)return;
  const br=u.br,c=slot%br;
  for(let r=(slot/br)|0;r<u.tief-1;r++){const s1=r*br+c,s2=(r+1)*br+c;u.occ[s1]=u.occ[s2];if(u.occ[s1]>=0)sSlot[u.occ[s1]]=s1;u.occ[s2]=-1;}
  u.occ[(u.tief-1)*br+c]=-1;
  if(u.linie&&u.occ[c]<0){   // Spalte leer: letzter Mann der vollsten Spalte schließt die Lücke
    let bc=-1,bn=1;for(let q=0;q<br;q++){let n=0;while(n<u.tief&&u.occ[n*br+q]>=0)n++;if(n>bn||(n===bn&&bc>=0&&Math.abs(q-c)<Math.abs(bc-c))){bn=n;bc=q;}}
    if(bc>=0&&bn>1){const s2=(bn-1)*br+bc,m=u.occ[s2];u.occ[s2]=-1;u.occ[c]=m;sSlot[m]=c;}
  }
}

/* ---- Linienkampf (22.12.): Fußtruppen fechten in Reihe und Glied statt im Knäuel.
   Quellen für das Modell: Sabin, The Face of Roman Battle (Schübe mit Atempausen, Sieger meist um 5 % Verluste); Krentz, Casualties in Hoplite Battles (Verlierer grob das Dreifache, das meiste auf der Flucht).
   - Jeder Mann bleibt an seinem Platz angeleint (LEINE je Glied); nur vorn wird gefochten, hinten nachgerückt (slotFrei).
   - Der Anker der Einheit hält die Fühlung: rückt nach, weicht unter Druck, langsamer bergauf.
   - Ringen 16-26 s, dann Atempause 5-7 s: beide Linien lösen sich auf etwa 3 m, müde Männer vorn werden abgelöst.
   - Wer an den Enden keinen Gegner hat, schwenkt nach einigen Sekunden ein (Umfassung). ---- */
/* Kampfwerte der Feldschlacht (28.12., gemessen mit dev/tests/balance_mess.js). Im Sturm auf Stadt und Burg (WA) gelten unverändert die alten Werte, dort ist die Belagerung eigens abgestimmt.
   Schadensfaktor im Handgemenge: L_WUNDE Front gegen Front (meist Fleischwunden), L_SEITE in Flanke oder Durchbruch, L_REITER Reiter gegen Fußvolk, L_GEGEN Fußvolk gegen Reiter, L_RR Reiter gegen Reiter,
   L_JAGD Fußvolk gegen Fliehende, FERN_FELD Pfeile, Speere, Steine, Musketenkugeln (nicht Geschütze) · JAGD_TREFF Reiterhieb auf Fliehende
   ANST_… Ansturm: Schaden gegen geschlossene Front und gegen Reiter, Mutverlust je Aufprall · MV_… Mutverlust: je Gefallenem (bei 40 Mann, Reiter bei 20), Nachbarflucht, je Sekunde bei Ermüdung, Unterlegenheit, in Flanke und Rücken */
const FERN_FELD=WA?1:.7,L_GEN=WA?1:.65,L_JAGD=WA?1:.55,[L_WUNDE,L_SEITE,L_REITER,L_GEGEN,L_RR]=WA?[1,1,1,1,1]:[.9,.5,.2,.34,.12],JAGD_TREFF=WA?1:.25,[ANST_LINIE,ANST_REITER,ANST_MUT]=WA?[1.25,1.25,.45]:[.55,.3,.15];
const MV_NACHBAR=4,[MV_TOT,MV_REIT]=WA?[2.1,0]:[1.5,3.2],[MV_MUEDE,MV_UEBER,MV_FLANKE,MV_RUECKEN]=WA?[.13,.35,1.8,3.2]:[.13,.32,.75,1.8],MV_SCHUETZ=1,MV_LANG=.35,MV_ZAHL=.55,MV_REITLANG=.5;
/* 29.12. abends (Moritz: „manche Einheiten halten so lange aus, dass es keinen Sinn ergibt“, gemessen mit ueberzahl_t.js): MV_ZAHL Mutverlust je Sekunde für jede weitere Einheit, die denselben Trupp angreift;
   MV_REITLANG stehende Reiter im Handgemenge mit Fußvolk; mutHoch: gute Feldherren heben den Mut bis 98, dafür fällt er von so weit oben etwas schneller (sonst verdoppelte sich jede Kampfdauer) */
const mutHoch=u=>WA||u.def.mor<=70?1:1+(u.def.mor-70)*.012;
const LEICHT_SCHILD=.55,LEICHT_WUNDE=2;   // Schleuderer, Bogenschützen, Speerwerfer haben keine Schildreihe: gegen Schwert und Speer deckt sie der Schild seltener, Treffer wiegen schwerer (Moritz 28.12.: hielten über zwei Minuten durch)
const LSCHILD=WA?.84:.88,LTAKT=1.85,LEINE=[1.7,1.15,.6,.45],sFrei=new Float32Array(60*64);
function gliedVon(i){if(sPl[i])return sPl[i]-1;const u=U[sUnit[i]];return(sSlot[i]/u.br)|0;}
function abloesen(u){   // Atempause: müde Männer des ersten Glieds tauschen mit dem Hintermann
  for(let c=0;c<u.br;c++){const a=u.occ[c],b=u.occ[u.br+c];if(a<0||b<0||sFat[a]<sFat[b]+.04||a===u.genId||b===u.genId)continue;u.occ[c]=b;u.occ[u.br+c]=a;sSlot[b]=c;sSlot[a]=u.br+c;sFoe[a]=sFoe[b]=-1;}
}
/* ---- Zweikämpfe und Druck in der Linie (v418, 26.12.) ----
   Zweikampf: Wer im ersten Glied demselben Mann gegenübersteht wie dieser ihm, löst sich mit ihm aus der Reihe. Andere halten sich heraus, die beiden umkreisen sich.
   Dort zählt Können mehr (Verhältnis hoch 1,4), der Nachbarschild fehlt, der Kampf ist schneller und ermüdet stärker. Dichte Ordnungen (Piken, Hopliten, Schildwall) lassen kaum welche zu, wilde Haufen viele.
   Druck: Die Front hat fünf Abschnitte. Masse, Tiefe, Frische, Mut und Anlauf schieben, die Linie biegt sich; wo sie lange nachgibt, bricht der Gegner durch und trifft dort wie aus der Flanke. */
const sDu=new Int32Array(N).fill(-1),sDuT=new Float32Array(N),BFN=5;
const duAnteil=u=>u.def.sar||u.fa==='schildkroete'?0:u.fa==='schildwall'?.06:u.gat==='hoplit'||u.gat==='pike'?.10:u.gat==='wild'?.55:.34;
function duellEnde(i){const j=sDu[i];sDu[i]=-1;if(j>=0&&sDu[j]===i)sDu[j]=-1;}
function duellTick(u,dt){let n=0;
  for(let c=0;c<u.br*2;c++){const i=u.occ[c];if(i<0||sDu[i]<0)continue;const j=sDu[i],dx=sX[j]-sX[i],dz=sZ[j]-sZ[i];sDuT[i]-=dt;
    if(sSt[i]!==S_KAMPF||sSt[j]!==S_KAMPF||sDu[j]!==i||sDuT[i]<=0||u.pauseT>0||dx*dx+dz*dz>14||U[sUnit[j]].state==='flieht')duellEnde(i);else{n++;sFoe[i]=j;}}
  const mx=duAnteil(u)*u.br;if(u.pauseT>0||n>=mx)return;
  for(let c=0;c<u.br&&n<mx;c++){const i=u.occ[c];if(i<0||sDu[i]>=0||sSt[i]!==S_KAMPF||Math.random()>dt*.45/ZK)continue;const j=sFoe[i];if(j<0||sDu[j]>=0||sFoe[j]!==i||sSt[j]!==S_KAMPF||sRt[j]||sRad[j]>1)continue;
    const V=U[sUnit[j]],dx=sX[j]-sX[i],dz=sZ[j]-sZ[i];if(!V.linie||!duAnteil(V)||dx*dx+dz*dz>7.3||Math.random()>duAnteil(V)*2)continue;
    sDu[i]=j;sDu[j]=i;sDuT[i]=sDuT[j]=(8+Math.random()*9)*ZK;n++;zaehler.duelle=(zaehler.duelle||0)+1;
    for(const[W,z]of[[u,j],[V,i]])for(let q=0;q<W.br*2;q++){const k=W.occ[q];if(k>=0&&k!==i&&k!==j&&sFoe[k]===z&&sAct[k]!==A_SCHLAG){sFoe[k]=-1;}}}
}
function frontKraft(u,s){let p=0;const br=u.br,a=Math.floor(s*br/BFN),b=Math.max(a+1,Math.floor((s+1)*br/BFN));for(let c=a;c<b&&c<br;c++)for(let g=0;g<u.tief;g++){const i=u.occ[g*br+c];if(i>=0)p+=(g?g<2?.6:.35:1)*(1-.45*sFat[i]);}
  return p/(b-a)*Math.max(.8,Math.min(1.4,u.def.def/9))*(u.def.sar?1.35:u.gat==='hoplit'||u.fa==='schildwall'?1.2:u.fa==='keil'&&s===2?1.3:1)*(.55+u.morale/150)*(u.charge>0?1+.35*u.def.ans:1)*u.bn[s];}
function frontDruck(u,dt){if(!u.bf){u.bf=new Float32Array(BFN);u.bn=new Float32Array(BFN).fill(1);u.bt=new Float32Array(BFN);u.lochT=0;u.lochS=-1;u.brZ=-99;}
  if(u.lochT>0)u.lochT-=dt;const F=u.nahE>=0?U[u.nahE]:null,B=u.bf,an=F&&F.linie&&F.bf&&u.engaged&&F.engaged&&F.nahE===u.i&&u.pauseT<=0&&F.pauseT<=0&&F.state!=='flieht'&&u.lnN>=3&&Math.abs(wrap(F.f-u.f))>2.2;
  if(!an){for(let s=0;s<BFN;s++){B[s]*=Math.max(0,1-dt*(u.engaged?.35:1.2));u.bt[s]=0;}return;}
  const w=u.br*u.abx*u.fk,cs=Math.cos(u.f),sn=Math.sin(u.f),cF=Math.cos(F.f),sF=Math.sin(F.f),wF=F.br*F.abx*F.fk;let m=0;
  for(let s=0;s<BFN;s++){u.bn[s]=Math.max(.8,Math.min(1.25,u.bn[s]+(Math.random()-.5)*.5*Math.sqrt(dt)*.6+(1-u.bn[s])*.06*dt));
    const lx=((s+.5)/BFN-.5)*w,ex=u.cx+lx*cs-F.cx,ez=u.cz-lx*sn-F.cz,q=Math.floor(((ex*cF-ez*sF)/wF+.5)*BFN);let v=0;
    if(q>=0&&q<BFN){const a=frontKraft(u,s),b=frontKraft(F,q),d=(a-b)/Math.max(.1,a+b);v=Math.max(-.5,Math.min(.5,d*2.2));
      if(B[s]>1.15&&d>0&&F.bf[q]<-.5)u.bt[s]+=dt;else u.bt[s]=Math.max(0,u.bt[s]-dt);
      if(u.bt[s]>2.2*ZK&&schlachtZ-F.brZ>30*ZK&&F.lochT<=0){u.bt[s]=0;F.brZ=schlachtZ;F.lochT=7*ZK;F.lochS=q;F.morale-=5*frisch(F);u.morale=Math.min(u.def.mor,u.morale+3);zaehler.durchbruch=(zaehler.durchbruch||0)+1;ereignis('kriegsgeschrei',u.mx,u.mz);if(!REG&&typeof hinweis==='function')hinweis(u.side===0?u.name+' bricht durch die Reihen!':'Der Feind bricht bei '+F.name+' durch!');}}
    B[s]+=v*dt/ZK;m+=B[s];}
  m/=BFN;for(let s=0;s<BFN;s++){const l=s?B[s-1]:B[s+1],k=s<BFN-1?B[s+1]:B[s-1];B[s]=Math.max(-2.6,Math.min(2.6,B[s]-m+((l+k)/2-B[s])*Math.min(1,dt*.12)));}
}
const biegung=(u,col)=>{const x=(col+.5)/u.br*BFN-.5,a=Math.max(0,Math.min(BFN-1,Math.floor(x))),b=Math.min(BFN-1,a+1),k=Math.max(0,Math.min(1,x-a)),h=k*k*(3-2*k);return u.bf[a]*(1-h)+u.bf[b]*h;};
function linienTick(u,dt){   // je Kampfschritt: Fühlung, Ringen und Atempause
  umfassen(u,dt);
  let n=0,g=0;const K=u.def;
  for(let c=0;c<u.br;c++){const i=u.occ[c];if(i<0||sSt[i]!==S_KAMPF)continue;const f=sFoe[i];
    if(f>=0&&sSt[f]<=S_KAMPF){const dx=sX[f]-sX[i],dz=sZ[f]-sZ[i];if(dx*Math.sin(u.f)+dz*Math.cos(u.f)>0){n++;g+=Math.sqrt(dx*dx+dz*dz)-K.reach-(K.sar?.5:0);}}}
  if(u.foeU>=0&&!gone(U[u.foeU]))u.nahE=u.foeU;else{const e=naechster(u,true);u.nahE=e&&Math.hypot(e.mx-u.mx,e.mz-u.mz)<30?e.i:-1;}   // Fühlung fehlt: auf den nächsten zu
  u.lnN=n;u.lueck=n?g/n:2;
  if(!u.knall&&n>=3&&schlachtZ-u.knallZ>8*ZK&&u.nahE>=0){u.knall=1;u.knallZ=schlachtZ;aufprallLinie(u,U[u.nahE]);}
  if(n>=2&&u.lueck<.7)u.stoss=false;
  const F=u.nahE>=0?U[u.nahE]:null;
  if(u.pauseT>0){u.pauseT-=dt;if(!F||!F.linie||F.pauseT<=0||u.flank>1)u.pauseT=0;if(u.pauseT<=0){u.ringT=0;}return;}
  if(n>=2)u.ringT+=dt;
  if(F&&F.linie&&F.nahE===u.i&&u.ringT>u.ringZ&&F.ringT>8*ZK&&u.flank<=1&&F.flank<=1&&F.pauseT<=0&&F.state!=='flieht'&&!(u.fa==='schildwall'&&F.fa==='schildwall')){
    u.pauseT=F.pauseT=(5+Math.random()*2)*ZK;u.ringZ=(16+Math.random()*10)*ZK;F.ringZ=(16+Math.random()*10)*ZK;abloesen(u);abloesen(F);zaehler.pausen=(zaehler.pausen||0)+1;}
}
/* Der Augenblick des Zusammenpralls, je Gattung anders (nur Darstellung und Klang; Roemer und Piken halten das erste Glied kurz fest) */
function aufprallLinie(u,F){
  const sx=Math.sin(u.f),sz=Math.cos(u.f),vor=(u.tief-1)/2*u.abz+.8;
  formBruch(u,F);prallBild(u,F);
  if(u.stoss||!F.knall||schlachtZ-F.knallZ>2){ereignis('aufprall_linie',u.cx+sx*vor,u.cz+sz*vor,Math.random()*.15);
    for(let k=0;k<5;k++){const q=(Math.random()-.5)*u.br*u.abz;staub(u.cx+sx*vor+sz*q,u.cz+sz*vor-sx*q,2,1.2,.4);}}
  const regt=(id,ci,d,tp)=>{if(id<0||sAct[id]!==A_NIX||sSt[id]>S_KAMPF||sRt[id])return;setClip(id,ci,tp||1,true);sGest[id]=d;sDreh[id]=0;};
  for(let c=0;c<u.br*2;c++){const id=u.occ[c];if(id<0)continue;const vorn=c<u.br;
    if(u.gat==='rom'){if(vorn){regt(id,C.schild_stoss,.66,1);sCool[id]=Math.max(sCool[id],.2);}}   // Schildstoss: alle im selben Augenblick
    else if(u.gat==='wild')regt(id,Math.random()<.4?C.ueberkopf:Math.random()<.5?C.bruell:C.schild_stoss,.5+Math.random()*.6,.8+Math.random()*.6);
    else if(u.gat==='hoplit'){if(!vorn||c&1)regt(id,C.draengen,1.6,.8+Math.random()*.3);}
    else if(u.gat!=='pike'&&vorn&&Math.random()<.5)regt(id,C.schild_stoss,.6,.8+Math.random()*.4);}
  if(u.gat==='rom'||u.gat==='pike'||u.gat==='wild')for(let c=0;c<F.br;c++){const id=F.occ[c];   // die andere Front bekommt den Stoss zu spueren
    if(id>=0&&sSt[id]<=S_KAMPF&&Math.random()<(u.gat==='wild'?.2:.4)){regt(id,C.stolpern,.6,.8+Math.random()*.4);sOX[id]-=Math.sin(F.f)*.55;sOZ[id]-=Math.cos(F.f)*.55;}}
  if(u.gat==='pike')for(let k=0;k<3;k++)ereignis('speer',u.cx+sx*(vor+2),u.cz+sz*(vor+2),k*.12);
}
function linienAnker(u,dt){
  const dr=formW(u).dreh||1,fest=(formW(u).starr||u.umf)&&u.engaged;   // Phalanx dreht langsam, im Nahkampf gar nicht zur Seite (Polybios XVIII 30)   // Anker im Nahkampf (ersetzt das Nachziehen auf den Schwerpunkt)
  const F=u.nahE>=0?U[u.nahE]:null;let v=0;
  if(F&&F.sn>0){
    const dx=F.mx-u.cx,dz=F.mz-u.cz,h=Math.atan2(dx,dz),df=wrap(h-u.f),ad=Math.abs(df);
    if(ad<1.1||u.lnN===0)u.wendT+=dt;else u.wendT=0;
    if(fest&&ad>.7);else if(ad<1.1)u.f+=Math.max(-.35*dr*dt,Math.min(.35*dr*dt,df));else if(u.wendT>1.5&&u.lnN===0)u.f+=Math.max(-.8*dr*dt,Math.min(.8*dr*dt,df));   // vorn frei: Front zum Gegner drehen
    if(F.state==='flieht')v=u.stance==='halten'&&u.side===0?0:2.2;   // Verfolgung, außer der Spieler lässt halten
    else if(u.pauseT>0){const D=(F.cx-u.cx)*Math.sin(u.f)+(F.cz-u.cz)*Math.cos(u.f),so=(u.tief-1)/2*u.abz+(F.tief-1)/2*F.abz+3.4;v=D<so?-.75:0;}
    else{
      const halten=u.stance==='halten'&&u.atkT<0&&!u.hasDest;
      v=u.stoss&&u.charge>0?Math.min(u.def.run*.85,u.lueck*2+.6):Math.max(-.35,Math.min(halten?.45:1.1,(u.lueck-.15)*1.1));
      if(ad<1.1&&F.linie&&Math.abs(wrap(F.f-u.f))>2){   // Front gegen Front: Abstand der ersten Glieder regeln, Blöcke schieben sich nicht ineinander
        const D=(F.cx-u.cx)*Math.sin(u.f)+(F.cz-u.cz)*Math.cos(u.f),so=(u.tief-1)/2*u.abz*u.fk+(F.tief-1)/2*F.abz*F.fk+Math.max(u.def.reach,F.def.reach)+.25+(u.def.sar||F.def.sar?.5:0);u.lueckF=D-so;
        v=u.stoss&&u.charge>0&&u.lueckF>.3?Math.min(u.def.run*.85,u.lueckF*1.5+.3):Math.max(-1.6,Math.min(halten?.45:1.1,u.lueckF*(u.lueckF<0?1.6:.8)));if(u.lueckF<.4)u.stoss=false;
      }
      if(ad>1.1)v*=.2;
      if(u.pr>.1)v-=.75*u.pr;   // unterlegene Linie wird zurückgedrückt, die andere rückt über die Lücke nach
    }
  }
  if(v){const sx=Math.sin(u.f),sz=Math.cos(u.f);grad(u.cx,u.cz);const st=(_gx*sx+_gz*sz)*(v>0?1:-1);v*=st>0?Math.max(.45,1-st*2.2):1;u.cx+=sx*v*dt;u.cz+=sz*v*dt;}
  if(u.sn>0){const ex=u.mx-u.cx,ez=u.mz-u.cz,l=Math.hypot(ex,ez);if(l>3.5){const k=Math.min(1,dt*.8)*(l-3.5)/l;u.cx+=ex*k;u.cz+=ez*k;}}
}
