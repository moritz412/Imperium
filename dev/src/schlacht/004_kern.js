
/* Schlachtkern: eine Fassung für die Testseite (dev/proto/schlacht_spiel.html) und das Hauptspiel (imperium.html, Abschnitt ESCH-KERN).
   Aufruf schlachtKern(OPT): OPT.root Wurzelelement (#esch) · OPT.renderer/OPT.canvas gemeinsamer Renderer (sonst eigener) · OPT.extern Hauptschleife von außen (api.schleife)
   · OPT.assets/img Pfade · OPT.onEnde(ergebnis) Hauptspiel-Modus · OPT.bdiff Schwierigkeit 0..3 (fehlt: alte Testwerte) · OPT.limit/zeitSieg Zeitgrenze (bei ruhigem Tempo länger) · OPT.tempo 'ruhig'|'zuegig' · OPT.punkt Eroberungspunkt {seite:Verteidiger,x,z,r,zeit} · OPT.farben Wappenfarben · OPT.ton Lautstärke aus dem Spiel */
/* Für geteilte Uniformen: bewusst außerhalb der Schlacht. Übersetzt die Karte während einer Schlacht ein Material, behält sie diese Werte –
   eine Funktion aus der Schlacht hielte dann die ganze beendete Schlacht im Speicher (rund 80 MB). */
function selbstKlon(){return this;}
function schlachtKern(OPT){
'use strict';
OPT=OPT||{};
/* ====================================================================================================
   Spielbare Testschlacht. Abschnitte: 1 Figurenmotor · 2 Gelände · 3 Einheiten/Formation · 4 Kampfregeln · 5 KI
   · 6 Steuerung · 7 Oberfläche · 8 Hauptschleife/Test-Schnittstelle.  Einheit: 1 m. Figuren blicken nach +Z.
   ==================================================================================================== */
const WURZ=OPT.root||document.getElementById('esch');
const $=id=>WURZ.querySelector('#'+id);
const AS=OPT.assets||'';
const ZL=[];   // alle Zuhörer außerhalb von #esch, damit sie beim Abbau wieder verschwinden
function lis(el,t,f,o){el.addEventListener(t,f,o);ZL.push(()=>el.removeEventListener(t,f,o));}
const HANDY=/iPhone|iPod/.test(navigator.userAgent)||/Android.*Mobile/.test(navigator.userAgent);   // Telefone haben sehr wenig Speicher je Seite (27.12.: Absturz beim Schlachtstart)
const KNAPP=HANDY||(navigator.maxTouchPoints>1&&/Macintosh|iPad/.test(navigator.userAgent));   // auch das iPad verliert bei voller Pixeldichte den Grafikspeicher (27.12., mittelalterliche Stadt): Bilder nach dem Hochladen freigeben, Kantenglättung des Nachbilds zweifach statt vierfach
const TEXS=[];   // alle Texturen der Schlacht (werden beim Abbau freigegeben)
const THREE=(()=>{const T=window.THREE,o=Object.assign({},T);for(const n of['DataTexture','CanvasTexture','Texture','DataTexture2DArray'/* 30.12.: fehlte; der Stapel der Häuserbilder blieb auf „niedrig“ nach jeder offenen Feldschlacht liegen, 29 MB je Schlacht */]){const C=T[n];o[n]=function(...a){const x=new C(...a);TEXS.push(x);return x;};o[n].prototype=C.prototype;}return o;})();
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const PI=Math.PI,TAU=PI*2;
const wrap=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a;};
const fmt=n=>String(Math.round(n*10)/10).replace('.',',');

/* ---------- Daten ---------- */
/* ====================================================================================================
   E1  SCHLACHT-EINHEIT AUS DER KAMPAGNEN-EINHEIT                        (30.10.2026)
   Eigenständiger Abschnitt: schlachtEinheit() und ihre Tabellen hängen nur an den Kampagnendaten (KAMP =
   dev/proto/einheiten_kampagne.json) und lassen sich später unverändert ins Spiel verschieben.

   Eingabe  {volk, kultur, rolle, variante, epoche, mann, waffen, ruestung, tier, rang, ausruestungEpoche}
            wie eine Einheit auf der Kampagnenkarte (volk = Schlüssel in UNIT_MOD, z. B. 'rom').
   Kampagnenstärke  str  = ROLES[rolle].str  (Epoche 0, keine Variante: UNIT_MOD[volk][rolle].str)
                          × VARIANTS[v].m.str × EPOCH_STR[ue] (Fernkampf zusätzlich × FERN_EPOCHE[ue]);  tier: × 1,2
                          (ue = Epoche der Ausrüstung, höchstens die Epoche der Einheit)
   Verhältnis       q    = str / (ROLES[rolle].str × EPOCH_STR[ue])
   Angriff = Grund-Angriff(Rolle) × √q × b.atk × (1+Rang.b) × (1+0,08·Waffenstufe)
   Abwehr  = Grund-Abwehr(Rolle)  × √q × b.def × (1+Rang.b) × (1+0,08·Rüstungsstufe)
   Moral   = Grund-Moral(Rolle) + 2·b.mor + Rang.m
   Tempo   = Grundtempo × b.spd · Ansturm = Grund-Ansturm × b.chg · Leben = Grundwert(Rolle)
   Fernkampf (nur Rolle missile): Waffenart (Wurfspeer/Schleuder) nach Figurenpaket; Reichweite × b.range,
            Schaden × b.ratk, Vorrat je Mann × b.ammo · Plänkeln = b.skirm · Pike = b.pike
   Figuren = round(mann/3), 4 bis 60 · Paket = Profil.paket (Rückfall: paketGenau=false -> „Figuren vorläufig“)
   ==================================================================================================== */
let KAMP=null;   // Inhalt von einheiten_kampagne.json
const ECHT_ROLLE={   // Echtzeit-Grundwerte je Kampagnenrolle (Gehen/Laufen in m/s)
  spear:{atk:8,def:9.4,hp:3,mor:65,walk:1.3,run:3.6,ans:1,sym:'speer'},   // 31.10.: war 9/12 mit Schlagweite 2,0; Speerträger schlugen die Schwertkämpfer (Kampagnenstärke 7 gegen 9) in allen Paarungen, gemessen
  sword:{atk:11,def:10,hp:3,mor:62,walk:1.35,run:3.8,ans:1.1,sym:'schwert'},
  missile:{atk:6,def:6,hp:2.5,mor:55,walk:1.4,run:4.0,ans:.8,sym:'wurfspeer'},
  cav:{atk:12,def:9,hp:4.5,mor:70,walk:2,run:8,ans:1.8,sym:'reiter'},
  art:{atk:3,def:3,hp:2,mor:50,walk:.6,run:.7,ans:0,sym:'schwert'},   // Geschütz (R6): langsam, kein Laufen, Bedienung wehrt sich schwach
};
/* Waffenarten des Fernkampfs (reich m · nachl [min,max] s · vorrat je Mann · schaden · moral = Zusatzabzug je Treffer · wurfT Zeitpunkt des Abwurfs im Clip
   · v Fluggeschwindigkeit m/s · weich = Plänkler weicht, wenn Nahkämpfer näher als m · rueck = so weit weicht er zurück) */
const ECHT_FERN={
  speer:{typ:'speer',reich:48,nachl:[4,6],vorrat:7,schaden:2.2,moral:.7,clip:'speerwurf',wurfT:.55,v:30,weich:18,rueck:28,schildW:.70,voll:.33},
  pfeil:{typ:'pfeil',reich:110,nachl:[3,4.5],vorrat:20,schaden:1.0,moral:.3,clip:'bogen',wurfT:.72,v:55,weich:20,rueck:30,voll:.09},   // Kompositbogen (E2, 30.10.)
  bolzen:{typ:'bolzen',reich:220,nachl:[8,10],vorrat:4,schaden:4.5,moral:1,clip:'zuenden',wurfT:.735,v:70,weich:0,rueck:0,streu:.3,schildW:.25,durch:true},   // Torsionsgeschütz (R6, 31.10.): Bolzen, Schild hilft wenig, trifft ggf. noch einen Nachbarn
  brocken:{typ:'brocken',reich:220,nachl:[9,12],vorrat:9,schaden:5,moral:1.6,clip:'zuenden',wurfT:.735,v:40,weich:0,rueck:0,streu:.55,schildW:.05,durch:true},   // Onager und Blide (24.12.): Steinbrocken in hohem Bogen, streut stärker als der Bolzen, wuchtiger im Ziel
  kugel:{typ:'kugel',reich:85,nachl:[11,15],vorrat:16,schaden:2.7,moral:.9,clip:'bogen',wurfT:.735,v:190,weich:0,rueck:0,streu:1.15,schildW:.12},   // Muskete (22.12.): langsam zu laden, durchschlägt Schilde, erschüttert
  kanone:{typ:'kanone',reich:260,nachl:[11,14],vorrat:12,schaden:6,moral:2.4,clip:'zuenden',wurfT:.735,v:150,weich:0,rueck:0,streu:.45,schildW:.01,durch:true},   // Feldgeschütz: Vollkugel, reißt mehrere Männer mit
  stein:{typ:'stein',reich:70,nachl:[2.5,4],vorrat:25,schaden:.8,ungeschuetzt:1.6,clip:'schleuder',wurfT:.65,v:40,weich:24,rueck:34,voll:.10},
  naphtha:{typ:'stein',naft:1,reich:50,nachl:[7,10],vorrat:5,schaden:1.7,moral:2.2,clip:'speerwurf',wurfT:.55,v:22,weich:20,rueck:30,schildW:.45,voll:.33},   // Töpfe mit brennendem Naphtha (28.12.): kurz, langsam, wenige Würfe, erschüttert. Vorher schossen sie wie Bogenschützen mit 40 % mehr Schaden
};
const SARISSA={A7_phalangit:1,M2_pike:1,A7_silberschild:1,M2_gewalthaufe:1};   // Pakete mit langer Pike (eigene Haltung und Stich)
const FERN_PAKET={M3_naphtha:'speer',A1_veles:'speer',A4_balearisch:'stein',A7_toxotes:'pfeil',A6_plaenkler:'speer',A8_nubisch:'pfeil',M1_bogen:'pfeil',M3_toxotes:'pfeil',M2_langbogen:'pfeil',M2_armbrust:'pfeil',O1_cn_armbrust:'pfeil',O1_jp_bogen:'pfeil',O1_jp_reiter:'pfeil',M3_ar_bogen:'pfeil',M3_st_bogen:'pfeil',M4_af_bogen:'pfeil',S1_in_bogen:'pfeil',N1_musketier:'kugel',N1_ar_musket:'kugel',N1_as_musket:'kugel',N2_linie:'kugel',A9_skythe:'pfeil',N2_sepoy:'kugel',N2_guerilla:'kugel',N2_grenadier:'kugel',N1_janitschar:'kugel',N2_jaeger:'kugel',U1_az_wurf:'speer',U1_in_schleuder:'stein',U1_pl_bogen:'pfeil',U1_pl_muskete:'kugel',S2_so_bogen:'pfeil',O1_kr_bogen:'pfeil',O1_qing_reiter:'pfeil',N1_strelitze:'kugel',N2_nizam:'kugel'};   // Pakete mit Fern-Clip; andere Fernkämpfer bekommen A1_veles
const ECHT_PAKET={M3_naphtha:{schild:0},A1_praetorianer:{schild:.62},A7_silberschild:{schild:.35},A2_heiligeschar:{schild:.6},A6_gaesat:{schild:.4,bloss:true},M2_plattenreiter:{schild:.5},M2_gewalthaufe:{schild:0},M2_almogavar:{schild:0},N1_doppelsoeldner:{schild:0},N1_langerkerl:{schild:0},N2_graureiter:{schild:0},   // seltene Einheiten (28.12.)
  A6_speer:{schild:.4},A6_nackt:{schild:.35,bloss:true},A6_reiter:{schild:.35},A7_hetairos:{schild:0},M1_berserker:{schild:.35,bloss:true},M2_templer:{schild:.5},N1_landsknecht:{schild:0},N1_rodela:{schild:.4},N1_janitschar:{schild:0},N2_husar:{schild:0},N2_kuerass:{schild:0},N2_jaeger:{schild:0},O1_ashigaru:{schild:0},
  // Ausrüstung der Figuren: schild = Chance, ein Geschoss von vorn abzuwehren · bloss = ungeschützt (Steine ×1,6)
  A1_hastatus:{schild:.68},A1_veles:{schild:.4},A2_libysch:{schild:.45},A3_iberisch:{schild:.45},
  A4_balearisch:{schild:0,bloss:true},A6_keltisch:{schild:.35,bloss:true},A7_hellenistisch:{schild:.5},
  A7_phalangit:{schild:.3},A7_hoplit:{schild:.6},A7_toxotes:{schild:0,bloss:true},A6_plaenkler:{schild:.3,bloss:true},
  A1_legion:{schild:.6},A6_adlig:{schild:.45},A6_falx:{schild:0,bloss:true},A8_nubisch:{schild:0,bloss:true},A8_aksum:{schild:.4},
  M1_heerbann:{schild:.5},M1_huskarl:{schild:.55},M1_bogen:{schild:0,bloss:true},M1_panzerreiter:{schild:.45},   // Frühmittelalter (31.10.)
  M3_skutatos:{schild:.55},M3_thematen:{schild:.5},M3_toxotes:{schild:0},M3_kataphrakt:{schild:.4},
  M2_ritter:{schild:.5},M2_sergeant:{schild:.55},M2_knecht:{schild:.55},M2_langbogen:{schild:0},M2_armbrust:{schild:0},
  A1_triarius:{schild:.62},O1_cn_speer:{schild:.5},O1_cn_dao:{schild:.45},O1_cn_armbrust:{schild:0,bloss:true},O1_cn_reiter:{schild:.35},   // Triarier, Ostasien (31.10.)
  O1_jp_speer:{schild:0},O1_jp_tachi:{schild:0},O1_jp_bogen:{schild:0},O1_jp_reiter:{schild:0},
  M3_ar_speer:{schild:.5},M3_ar_schwert:{schild:.5},M3_ar_bogen:{schild:0},M3_ar_reiter:{schild:.4},M3_st_bogen:{schild:0},M3_st_lanze:{schild:.35},M3_st_speer:{schild:.4},   // Orient, Steppe, Westafrika, Indien, Pike/Hellebarde (22.12.)
  M4_af_speer:{schild:.5},M4_af_schwert:{schild:.5},M4_af_bogen:{schild:0,bloss:true},M4_af_reiter:{schild:.4},S1_in_speer:{schild:.5,bloss:true},S1_in_schwert:{schild:.45},S1_in_bogen:{schild:0,bloss:true},S1_in_reiter:{schild:.35},M2_pike:{schild:0},M2_hellebarde:{schild:0},
  U1_az_schwert:{schild:.5},U1_az_speer:{schild:.5},U1_az_wurf:{schild:.3,bloss:true},U1_in_keule:{schild:.45},U1_in_speer:{schild:.45},U1_in_schleuder:{schild:0},U1_pl_bogen:{schild:0,bloss:true},U1_pl_keule:{schild:.4,bloss:true},U1_pl_speer:{schild:.4,bloss:true},U1_pl_reiter:{schild:.2,bloss:true},U1_pl_muskete:{schild:0,bloss:true},   // Völker Amerikas (22.12.)
  // Völker außerhalb Roms (26.12.)
  M1_krieger:{schild:.5},M1_franke:{schild:.7},R1_comitat:{schild:.62},R1_speer:{schild:.6},S2_so_schwert:{schild:.55,bloss:true},S2_so_speer:{schild:.55,bloss:true},S2_so_bogen:{schild:0,bloss:true},S2_so_reiter:{schild:.3,bloss:true},O1_kr_speer:{schild:.4},O1_kr_schwert:{schild:.4},O1_kr_bogen:{schild:0},
  // Sondertruppen mit eigener Figur (26.12.)
  A7_machimoi:{schild:.5},A2_beduine:{schild:.3},M4_tuareg:{schild:.5},A9_skythe:{schild:0},M3_mamluk:{schild:.4},N1_sipahi:{schild:.4},N1_kizil:{schild:.35},N2_bey:{schild:0},N1_kosak:{schild:0},S1_mansab:{schild:.4},N2_sepoy:{schild:0},O1_kr_hwarang:{schild:.4},O1_jp_sohei:{schild:0},S2_viet:{schild:.5},S2_kris:{schild:.4,bloss:true},U1_az_jaguar:{schild:.5},U1_az_adler:{schild:.5},N2_hochland:{schild:0},N1_karolin:{schild:0},N2_kontin:{schild:0},N2_guerilla:{schild:0},
  O1_qing_speer:{schild:.45},O1_qing_schwert:{schild:.45},O1_qing_reiter:{schild:0},N1_strelitze:{schild:0},N1_fluegelhusar:{schild:0},N2_nizam:{schild:0},
};
/* Fähigkeiten (31.10., R1): je Paket höchstens zwei; ein Knopf „Fähigkeit“ schaltet sie. Schildkröte/Schildwall/Keil sind An/Aus-Haltungen, die Wurfsalve gibt es einmal je Schlacht.
   Schildkröte: Fernschaden ×0,25 (von allen Seiten, Schilde auch oben), Tempo ×0,4, Angriff ×0,8, enger Verband · Keil (nur berittene Schwerreiter): Ansturm ×1,25, Abwehr ×0,85
   Schildwall: Abwehr ×1,2 von vorn, Reiteransturm von vorn ×0,5 (31.10. abgeschwächt), kein Laufen · Wurfsalve: eine Pilum-Salve je Mann auf die nächste Einheit in 32 m (wie Plänkler-Speere) */
const PULVER_PAK={N1_musketier:1,N1_ar_musket:1,N1_as_musket:1,N2_linie:1,N2_grenadier:1,N1_janitschar:1,N2_jaeger:1,U1_pl_muskete:1,N1_strelitze:1,N2_nizam:1,N2_sepoy:1,N2_guerilla:1,N2_hochland:1,N1_karolin:1,N2_kontin:1};   // tragen Musketen: Fußvolk ohne Fernrolle feuert einmal eine Salve, dann Bajonett
const FAEH={A7_machimoi:['schildwall'],S2_viet:['schildwall'],M3_mamluk:['keil'],N1_sipahi:['keil'],N1_kizil:['keil'],N2_bey:['keil'],S1_mansab:['keil'],N2_hochland:['salve'],N1_karolin:['salve'],N2_kontin:['salve'],M1_franke:['salve'],R1_comitat:['schildkroete','salve'],R1_speer:['schildwall'],S2_so_speer:['schildwall'],O1_kr_speer:['schildwall'],O1_qing_speer:['schildwall'],N1_fluegelhusar:['keil'],N1_strelitze:['salve'],N2_nizam:['salve'],N2_linie:['salve'],N2_grenadier:['salve'],M2_hellebarde_:[],A1_hastatus:['schildkroete','salve'],A1_legion:['schildkroete','salve'],A1_eques:['keil'],A7_hetairos:['keil'],A6_reiter:['keil'],M2_templer:['keil'],N2_kuerass:['keil'],A6_adlig:['keil'],A7_hoplit:['schildwall'],A7_phalangit:['schildwall'],A2_libysch:['schildwall'],
  M1_heerbann:['schildwall'],M3_skutatos:['schildwall'],M1_panzerreiter:['keil'],M3_kataphrakt:['keil'],M2_sergeant:['schildwall'],M2_ritter:['keil'],
  A1_triarius:['schildwall'],O1_cn_speer:['schildwall'],O1_cn_reiter:['keil'],M3_ar_speer:['schildwall'],M4_af_speer:['schildwall'],S1_in_speer:['schildwall'],M2_pike:['schildwall'],M3_ar_reiter:['keil'],M3_st_lanze:['keil']};
const FAEH_KURZ={schildkroete:'Testudo',schildwall:'Wall'};
const FAEH_NAME={schildkroete:'Schildkröte',keil:'Keil',schildwall:'Schildwall',salve:'Salve'};
const FAEH_TEXT={
  schildkroete:'Schildkröte: Schilde über den Köpfen, sehr langsam.',
  keil:'Keil: eine Spitze, die den Gegner aufbrechen soll.',
  schildwall:'Schildwall: die Einheit steht Schild an Schild und läuft nicht.',
  salve:'Salve: einmal je Schlacht Speer, Wurfpfeile, Wurfaxt oder Muskete auf die nächste Einheit (Speer 32 m, Axt 27 m, Muskete 55 m, nicht im Nahkampf).'};
const SALVE_F={typ:'speer',schildW:.9,reich:32,nachl:[.6,1.8],vorrat:1,schaden:1.3,moral:.4,clip:'speerwurf',wurfT:.55,v:24,weich:0,rueck:0};
const SALVE_A=Object.assign({},SALVE_F,{reich:27,schaden:2.3,moral:2,schildW:.55,v:21,axt:1});   // Franziska (Prokop, Goten II 25): kurz vor dem Zusammenstoß geworfen, zerschlägt Schilde
const SALVE_K={typ:'kugel',reich:58,nachl:[.4,1.4],vorrat:1,schaden:2.4,moral:.9,clip:'bogen',wurfT:.735,v:190,weich:0,rueck:0,streu:1.1,schildW:.12},salveF=u=>PULVER_PAK[u.def.pakId]?SALVE_K:u.def.pakId==='M1_franke'?SALVE_A:SALVE_F;   // SALVE_K: Musketen unter Ausrüstung der Frühen Neuzeit
const ECHT_RANG=[{n:'Rekruten',b:0,m:0},{n:'Erprobt',b:.05,m:5},{n:'Veteranen',b:.1,m:10},{n:'Elite',b:.15,m:15},{n:'Legendär',b:.2,m:25}];   // wie RANKS der Kampagne
const STUFE_NAME=['einfach','verbessert','beste'];
const r1=x=>Math.round(x*10)/10;
function profilFinden(e,ue){   // Sondereinheit -> ihr Profil; Grundeinheit -> erstes Profil mit passender Kultur und Epoche, sonst irgendeines der Rolle
  const D=KAMP,P=D.profile;
  if(e.variante&&P[e.variante])return e.variante;
  let s1=null,s2=null;
  for(const id in P){
    if(id.slice(0,6)!=='basis_')continue;const p=P[id];if(p.rolle!==e.rolle)continue;
    const ep=p.epochen.indexOf(ue)>=0;
    if(ep&&p.kulturen.indexOf(e.kultur)>=0)return id;
    if(ep&&!s1)s1=id;if(!s2)s2=id;
  }
  return s1||s2;
}
const PULVER_NAME=/musket|lunte|tufang|barqandaz|tepp|sepoy|janitsch|arkebus|j[äa]ger|voltig|minute|sch[üu]tzen$/i;
function paketNeuzeit(P,pid,rolle,pak){   // 22.12.: Figuren ab der Frühen Neuzeit; die Profile nennen dort noch antike Ersatzpakete
  const k=P.kit||'',feuer=rolle==='missile'&&PULVER_NAME.test(P.n)&&!/bogen|schleuder|atlatl|armbrust/i.test(P.n);
  if(rolle==='art')return/orient/.test(pid)||pid==='topcu'?'N1_ar_musket':/china|japan|korea/.test(pid)?'N1_as_musket':P.epochen.indexOf(4)>=0&&P.epochen.length===1?'N2_linie':'N1_musketier';
  if(k==='N1_pulver_frueh')return pid==='grenad'?'N2_grenadier':rolle==='cav'?'N1_reiter':rolle==='missile'?'N1_musketier':rolle==='spear'?'M2_pike':'M2_hellebarde';
  if(k==='N2_linie')return rolle==='cav'?'N2_reiter':rolle==='sword'||pid==='garde'?'N2_grenadier':'N2_linie';
  if(k==='O1_ostasien'){const j=/japan/.test(pid);return feuer?'N1_as_musket':rolle==='missile'?(j?'O1_jp_bogen':'O1_cn_armbrust'):rolle==='cav'?(j?'O1_jp_reiter':'O1_cn_reiter'):rolle==='spear'?(j?'O1_jp_speer':'O1_cn_speer'):(j?'O1_jp_tachi':'O1_cn_dao');}
  if(feuer)return'N1_ar_musket';
  if(k==='M3_ostrom_orient_steppe'){const st=/steppe|kosak/.test(pid);return{M3_skutatos:st?'M3_st_speer':'M3_ar_speer',M3_thematen:st?'M3_st_speer':'M3_ar_schwert',M3_toxotes:'M3_ar_bogen',M3_kataphrakt:st?'M3_st_lanze':'M3_ar_reiter'}[pak]||pak;}
  return pak;
}
const AMK_ANDEN=/inka|chimu|chanka|colla|quitu|muisca|mapuche/,AMK_NORD=/irokes|komant|lakota|sioux|cheroke|apach|pueblo|missis|cree|huron|navaj/;
function paketAmerika(P,pid,rolle,e){   // 22.12.: Völker Amerikas – Mesoamerika, Anden, Nordamerika mit eigenen Figuren; das Volk kommt als e.stamm aus der Kampagne
  const st=String(e.stamm||''),nord=AMK_NORD.test(st)||/waldkr|comreit/.test(pid),and=!nord&&(AMK_ANDEN.test(st)||/inka|orejon|guecha|mapu/.test(pid));
  if(e.gewehr&&rolle==='missile')return'U1_pl_muskete';
  if(rolle==='cav')return'U1_pl_reiter';
  if(rolle==='art')return nord?'U1_pl_bogen':and?'U1_in_schleuder':'U1_az_wurf';
  if(rolle==='missile')return nord||/tarbog/.test(pid)?'U1_pl_bogen':and?'U1_in_schleuder':/atlatl/.test(pid)||!pid.startsWith('basis')?'U1_az_wurf':'U1_pl_bogen';
  if(rolle==='spear')return nord?'U1_pl_speer':and?'U1_in_speer':'U1_az_speer';
  return nord?'U1_pl_keule':and?'U1_in_keule':'U1_az_schwert';
}
const PAK_EIGEN={galater:'A6_nackt',berserker:'M1_berserker',templer:'M2_templer',landsk:'N1_landsknecht',conquist:'N1_rodela',janits:'N1_janitschar',husar:'N2_husar',chasseur:'N2_husar',jaeger:'N2_jaeger',voltig:'N2_jaeger',minute:'N2_jaeger',streitw:'A6_reiter',germreit:'A6_reiter',auxreit:'A6_reiter',
  machimoi:'A7_machimoi',kamel:'A2_beduine',nabat:'A2_beduine',dromed:'A2_beduine',beduin:'A2_beduine',himkav:'A2_beduine',mehari:'M4_tuareg',parther:'A9_skythe',mamluk:'M3_mamluk',halqa:'M3_mamluk',sipahi:'N1_sipahi',kizil:'N1_kizil',murad:'N2_bey',kosak:'N1_kosak',mansab:'S1_mansab',sepoy:'N2_sepoy',hwarang:'O1_kr_hwarang',sohei:'O1_jp_sohei',thanhduc:'S2_viet',kris:'S2_kris',jaguar:'U1_az_jaguar',adlerkr:'U1_az_adler',hochland:'N2_hochland',karolin:'N1_karolin',kontin:'N2_kontin',guerilla:'N2_guerilla',
  sarmat:'M3_st_lanze',hunne:'M3_st_bogen',kumane:'M3_st_bogen',armkat:'M3_kataphrakt',palmyr:'M3_kataphrakt',monaspa:'M3_st_lanze',thessal:'A7_hetairos',thureo:'A7_hellenistisch',mauryab:'S1_in_bogen',velaik:'S1_in_schwert',yayoi:'O1_jp_speer',hjort:'A6_speer',hakka:'N1_reiter',reichsr:'N1_reiter',ironside:'N1_reiter',druschina:'M1_panzerreiter',murabit:'M3_ar_speer'};
const REIT_KAMEL=/^(kamel|nabat|dromed|beduin|mehari)$/,REIT_WAGEN={streitw:'kelt',galwagen:'kelt',kyrwagen:'kyr',ratha:'ind',cnwagen:'cn'};
function weltPaket(pid,rolle,ue,kultur,st,pak){   // 26.12.: Völker, die bisher fremde Figuren trugen; st = Volk aus der Kampagne
  if(rolle==='art')return null;const T=(a,b,c,d)=>({sword:a,spear:b,missile:c,cav:d})[rolle]||null,basis=pid.slice(0,6)==='basis_',feuer=PULVER_PAK[pak]&&rolle==='missile';
  if(ue===1){   // Völkerwanderung (31.12.): neue Ausrüstung heißt neue Figur, auch für die Sondertruppen der Antike
    if(pid==='legion'||pid==='evocati')return'R1_comitat';if(pid==='auxreit'||pid==='germreit')return'M1_panzerreiter';if(pid==='sachs')return'M1_krieger';}
  if(!basis)return null;
  if(ue===1&&/latein|griech/.test(kultur))return T('R1_comitat','R1_speer','M3_toxotes','M3_kataphrakt');
  if(kultur==='suedostasiatisch')return ue>=3&&feuer?'N1_as_musket':T('S2_so_schwert','S2_so_speer','S2_so_bogen','S2_so_reiter');
  if(kultur==='koreanisch'&&ue>=2)return T('O1_kr_schwert','O1_kr_speer',feuer?null:'O1_kr_bogen','O1_cn_reiter');
  if(kultur==='chinesisch'&&(ue===4||/qing|mandschu/.test(st)))return T('O1_qing_schwert','O1_qing_speer',null,'O1_qing_reiter');
  if(/osman/.test(st)&&ue>=2)return ue===4?T('M3_ar_schwert','N2_nizam','N1_ar_musket','M3_ar_reiter'):T('M3_ar_schwert','M3_ar_speer',ue===3?'N1_ar_musket':'M3_ar_bogen','M3_ar_reiter');
  if(/ungarn/.test(st)&&ue===3)return T('N1_landsknecht','M2_pike','N1_musketier','N1_reiter');
  if(/haiti/.test(st))return T('N2_grenadier','N2_linie','N2_linie','N2_reiter');
  if(/cordoba|granada/.test(st)&&ue>=1&&ue<=3)return T('M3_ar_schwert','M3_ar_speer','M3_ar_bogen','M3_ar_reiter');
  if(ue===4&&rolle==='spear'&&/arab|semit|aegypt|berber|pers|kaukas|punisch/.test(kultur))return'M3_ar_speer';
  if(ue===3&&/^polen/.test(st)&&rolle==='cav')return'N1_fluegelhusar';
  if(ue===3&&kultur==='slawisch'&&rolle==='missile'&&!/^polen|boehm/.test(st))return'N1_strelitze';
  if(ue===0&&/dakier|illyrer/.test(st))return T('A6_keltisch','A6_speer',null,null);
  if(ue===0&&/seleuk/.test(st))return T('A7_hellenistisch','A7_hellenistisch','A7_toxotes','A7_hetairos');
  if(ue>=1&&kultur==='habescha'&&rolle==='spear')return'A8_aksum';
  return null;
}
function eigenePaket(pid,rolle,ue,kultur,pak){   // 24.12.: eigene Figuren für Einheiten, die vorher das Modell einer anderen trugen
  if(PAK_EIGEN[pid])return PAK_EIGEN[pid];if(pid==='harch'&&ue===0&&/steppe|persisch|kaukas|thrak/.test(kultur||''))return'A9_skythe';if(pid==='kuerass')return ue>=4?'N2_kuerass':'N1_reiter';
  const kel=/kelt|german|britisch|nordisch|slaw/.test(kultur||''),basis=pid.slice(0,6)==='basis_';if(!basis)return null;
  if(ue===0){if(rolle==='spear'&&(kel||/kelten/.test(pid)))return'A6_speer';if(rolle==='cav'){if(/griech/.test(kultur)||/hellen/.test(pid))return'A7_hetairos';if(kel||/kelten|thrak/.test(pid)||kultur==='thrakisch')return'A6_reiter';}if(rolle==='sword'&&kel)return'A6_keltisch';if(rolle==='missile'&&kel)return'A6_plaenkler';}
  const T=(a,b,c,d)=>({sword:a,spear:b,missile:c,cav:d})[rolle]||null;   // Antike außerhalb Roms und Lücken späterer Epochen
  if(ue===0){if(kultur==='punisch')return T('A3_iberisch','A2_libysch','A4_balearisch','A2_numidisch');if(kultur==='iberisch')return T('A3_iberisch',null,null,null);if(kultur==='steppe')return T('M3_st_speer','M3_st_speer','M3_st_bogen','M3_st_bogen');
    if(/persisch|aegypt/.test(kultur))return T('A7_hellenistisch','A2_libysch','A7_toxotes',kultur==='persisch'?'M3_kataphrakt':'A7_hetairos');if(/arab|semit|berber|kaukas/.test(kultur))return T('A2_libysch','A2_libysch',kultur==='berber'?'A4_balearisch':'A7_toxotes','A2_numidisch');}
  if(ue===0&&kultur==='japanisch')return T('O1_jp_tachi','O1_jp_speer','O1_jp_bogen','O1_jp_reiter');
  if((ue===0&&kultur==='chinesisch')||(kultur==='koreanisch'&&(ue<3||rolle!=='missile')))return T('O1_cn_dao','O1_cn_speer','O1_cn_armbrust','O1_cn_reiter');
  if(ue===0&&/indisch|suedost|khmer/.test(kultur))return T('S1_in_schwert','S1_in_speer','S1_in_bogen','S1_in_reiter');
  if(ue===0&&/habesch/.test(kultur))return T('A8_aksum','A8_aksum','A8_nubisch','M4_af_reiter');if(ue===0&&kultur==='afrikanisch')return T('M4_af_schwert','M4_af_speer','M4_af_bogen','M4_af_reiter');
  if(ue>=3&&rolle==='spear'&&kultur==='japanisch')return'O1_ashigaru';
  if(ue===3&&rolle==='sword'){if(/iberisch/.test(kultur))return'N1_rodela';if(/german|latein|nordisch/.test(kultur)&&/west/.test(pid))return'N1_landsknecht';}
  return null;
}
/* Abgleich (28.12.): Völker bei gleichen Kosten. Nur Schlachtwerte (Angriff, Abwehr, Schaden; Moral halb so stark), höchstens ±15 %; Kampagne und Preise unverändert.
   Schlüssel: Sondertruppe (variante), sonst Figurenpaket. Messung: dev/docs/formationen_werte.md */
const ABGLEICH={voltig:.85,jaeger:1.07,A7_hoplit:.9,A6_keltisch:1.08,A6_speer:1.05,lang:.92,
  M3_skutatos:.93,M3_thematen:.93,M3_toxotes:.93,M3_kataphrakt:.93,M3_st_speer:1.12,M3_st_bogen:1.1,M3_st_lanze:1.1,O1_cn_speer:1.1,O1_cn_dao:1.1,O1_cn_armbrust:1.1,
  M3_ar_speer:1.06,M3_ar_schwert:1.06,M3_ar_bogen:1.06,M3_ar_reiter:1.04,janits:1.13,
  U1_az_schwert:.85,U1_az_speer:.85,U1_az_wurf:.85,jaguar:.85,O1_jp_tachi:1.08,samurai:1.08,teppo:1.08,O1_ashigaru:1.08,O1_jp_reiter:1.08,N1_fluegelhusar:1.15};
const ABGLEICH_LEBEN={voltig:.85,U1_az_schwert:.92,U1_az_speer:.92,U1_az_wurf:.92,jaguar:.92};
/* Völkerwanderung (31.12.): Abgleich je Volk statt je Figur, wenn Zeit und Ausrüstung Epoche 1 sind. Messung: rollen_mess.js SATZ=volk, dev/docs/befund_epoche1_schlacht.md */
const ABGLEICH_SPAET=[[/^frank/,1.3],[/^alemann/,1.22],[/^vandal/,.84],[/gote|gepid/,1.05],[/hunn/,.89]],
  ABGLEICH_SPAET_K={latein:1.05,griechisch:1.05,persisch:.88,chinesisch:.9,steppe:.89,keltisch:.99,britisch:.99};
function abgleichSpaet(e){const s=String(e.stamm||e.volk||'');for(const[r,k]of ABGLEICH_SPAET)if(r.test(s))return k;return ABGLEICH_SPAET_K[e.kultur||'']||null;}
/* Mittelalter (31.12.): Faktor je Volk zusätzlich zum Abgleich der Figur, nur bei Zeit und Ausrüstung Epoche 2. Messung: dev/docs/befund_epoche2.md */
const ABGLEICH_MA=[[/^(sizilien|nordleute)/,.9],[/^frankreich/,.95],[/^bulgar/,1.24],[/^(abbas|fatimid)/,1.08],[/^hrr/,1.05],[/^ungarn/,.78],[/^mongol/,.77],[/^seldsch/,.91]];
function abgleichMa(e){const s=String(e.stamm||e.volk||'');for(const[r,k]of ABGLEICH_MA)if(r.test(s))return k;return 1;}
/* Frühe Neuzeit: Musketiere kommen wegen verdeckter Sicht selten zum Schuss, alte Bogenschützen schießen im Bogen über alle hinweg. Das neue Heer schlug das gleich teure alte nur in 3 % der Schlachten.
   mut: wer ohne Feuerwaffen in die neue Zeit geht, traut sich weniger zu · bogen, pmut: Pfeile gegen Brustpanzer, Schaden und Schrecken (der Schrecken war der stärkste Hebel) · moral, nachl: Musketen erschüttern, Drill lädt schneller
   alt: Nahkampfwerte alter Ausrüstung Messung: dev/docs/befund_epoche3.md */
const NZ_WERT={mut:5,bogen:.4,pmut:.5,moral:2.2,nachl:.7,alt:.95};
const ABGLEICH_NZ=[[/^osman/,.79],[/^(rom|westrom)$/,1.06],[/^(rhomaeer|byzanz|ostrom)/,1.08],[/^frankreich/,.94],[/^venedig/,1.06],[/^kastil/,.97]];
function abgleichNz(e){const s=String(e.stamm||e.volk||'');for(const[r,k]of ABGLEICH_NZ)if(r.test(s))return k;return 1;}
/* Napoleonische Zeit (01.01.2027), behutsam: alt = Truppen mit Ausrüstung der Frühen Neuzeit etwas zäher (vorher verlor das gleich teure alte Heer 88 bis 100 %), dazu ein Faktor je Volk. Messung: dev/docs/befund_epoche4.md */
const NAP_WERT={alt:1.1,mut:4,feuer:.6};
const ABGLEICH_NAP=[[/^(oesterreich|habsburg)/,.83],[/^preuss/,.91],[/^(frankreich|frankrep)/,.95],[/^(grossbrit|england)/,.94],[/^russland/,.96],[/^italien/,1.04]];
function abgleichNap(e){const s=String(e.stamm||e.volk||'');for(const[r,k]of ABGLEICH_NAP)if(r.test(s))return k;return 1;}
function schlachtEinheit(e){
  const D=KAMP;if(!D)throw new Error('Kampagnendaten nicht geladen');
  const ep=e.epoche|0,ue=e.ausruestungEpoche==null?ep:Math.min(ep,e.ausruestungEpoche|0);
  const V=e.variante?D.VARIANTS[e.variante]:null,rolle=V?V.role:e.rolle,R0=D.ROLES[rolle],B=V?V.b:{},M=V?V.m:{};
  const pid=profilFinden({variante:e.variante,rolle,kultur:e.kultur},ue),P=D.profile[pid];
  const tier=e.tier?1:0,wpn=e.waffen|0,arm=e.ruestung|0,rk=Math.max(0,Math.min(4,(e.rang!=null?e.rang:e.erfahrung||0)|0)),RG=ECHT_RANG[rk];
  // Kampagnenstärke (wie unitStat/uStat der Kampagne)
  const mod=(ep===0&&!V)?((D.UNIT_MOD[e.volk]||{})[rolle]||{}):{};
  let str=(mod.str||R0.str)*(M.str||1);
  str=Math.round(str*EP_STR(ue,rolle)*10)/10;
  if(tier)str=Math.round(str*1.2*10)/10;
  const q=str*(P.schlacht||1)/(R0.str*D.EPOCH_STR[ep]*(rolle==='missile'?D.FERN_EPOCHE[ep]:1)),   // P.schlacht: Feinabstimmung seltener Einheiten nur für die Schlacht (28.12., gemessen)
      // 22.12.: gemessen an der Epoche der Kampagne – veraltete Ausrüstung kämpft schwächer
    sq=Math.sqrt(q/Math.max(.5,(B.atk||1)*(B.def||1)));   // 31.10.: die Kampagnenstärke der Sondereinheit enthält ihre Boni b.atk/b.def bereits; sie nicht noch einmal aufschlagen (Libyer Abwehr ×1,23, Hopliten, Phalanx waren sonst überstark)
  const G=ECHT_ROLLE[rolle],atkM=(1+RG.b)*(1+.08*wpn),defM=(1+RG.b)*(1+.08*arm),spd=B.spd||1;
  // Figurenpaket (Fernkämpfer brauchen ein Paket mit Wurf-Clips)
  let pak=(P.paketKultur&&P.paketKultur[e.kultur])||P.paket,genau=P.paketGenau!==false;
  if(ue>=3&&P.reittier!=='E_elefant'&&!P.fest){const q=paketNeuzeit(P,pid,rolle,pak);if(q!==pak){pak=q;genau=true;}}
  if(e.kultur==='indigen'&&!(ue>=4&&rolle==='art')){pak=paketAmerika(P,pid,rolle,e);genau=true;}
  {const q=weltPaket(pid,rolle,ue,e.kultur||'',String(e.stamm||e.volk||''),pak)||eigenePaket(pid,rolle,ue,e.kultur,pak);if(q){pak=q;genau=true;}}
  if(V&&/^(speermil|bogen|leichtr|armbr|aufg_sp|aufg_sw|aufg_rt)$/.test(pid)&&!/latein|griech|german|kelt|brit|nord|iber|slaw|thrak/.test(e.kultur||'')){   // 26.12.: Truppen, die jedes Volk hat, tragen die Tracht ihres Volkes
    try{const q=schlachtEinheit(Object.assign({},e,{variante:undefined,rolle})).werte;if(!q.wagen&&!q.ele&&(rolle!=='missile'||FERN_PAKET[q.pakId]==='pfeil')){pak=q.pakId;genau=true;}}catch(x){}}
  /* Goten, Vandalen, Alemannen, Franken, Briten: gewöhnliche Krieger ohne Kettenhemd; Veteranen und Gefolge des Feldherrn tragen es */
  if(ue===1&&pid.startsWith('basis_')&&rolle==='sword'&&/german|kelt|brit|iber|thrak/.test(e.kultur||'')&&!tier&&e.tag!=='gen'){pak=/^frank/.test(String(e.stamm||e.volk||''))?'M1_franke':'M1_krieger';genau=true;}
  if(pid==='naffat'){pak='M3_naphtha';genau=true;}   // Naphthawerfer: eigene Figur mit Tontopf, gleich aus welcher Kultur
  if(rolle==='missile'&&!FERN_PAKET[pak]){pak=ue>0?'M1_bogen':'A1_veles';genau=false;}   // 22.12.: ab dem Frühmittelalter Bogen statt Velites
  const art=rolle==='art',artN=art?Math.max(2,Math.min(5,Math.round((e.mann!=null?e.mann|0:R0.men*(M.men||1))/10))):0;   // R6: je 10 Mann ein Geschütz (2 bis 5), je Geschütz 3 Mann Bedienung (Figurenpaket Velites)
  const schl=art&&e.kultur==='indigen'&&!e.gewehr,KA=e.kultur,ost=/chines|japan|korea|suedost|khmer/.test(KA),mor=/arab|semit|aegypt|berber|pers|steppe|indisch|afrik|habesch|punisch/.test(KA);
  const geraet=!art||schl?null:/haubitze/.test(pid)?'haubitze':pid==='bombarde'?(ue>2?'kanone3':'bombarde'):pid==='topcu'?'kanone3o':ue>=4?'kanone4':ue===3?'kanone3':ue===2?'blide':ue===1&&pid!=='torsion'?'onager':'balliste';
  if(art&&!schl){pak=ue<2&&!mor&&!ost&&ue===0?'G0_mann':ost?'G6_mann':mor&&ue>0?'G5_mann':ue<2?(ue===1&&!/latein|griech/.test(KA)?'G2_mann':'G0_mann'):ue===2?'G2_mann':ue===3?'G3_mann':'G4_mann';genau=true;}
  if(schl){pak='U1_in_schleuder';genau=true;}
  const ele=rolle==='cav'&&P.reittier==='E_elefant';   // Kriegselefant: Treiber (Reiterpaket) auf dem Reittier E_elefant
  // Reittier (24.12.): Kamel und Streitwagen mit eigenem Modell
  const vk=e.volk||'',wagen=rolle!=='cav'||ele?null:REIT_WAGEN[pid]?REIT_WAGEN[pid]:pid==='wagen'?(/kelt|brit/.test(e.kultur||'')?'kelt':'sichel'):ue===0&&!V&&/^(qin|chu|qi)$/.test(vk)?'cn':null,
    kamel=rolle==='cav'&&!ele&&!wagen&&(REIT_KAMEL.test(pid)||ue<4&&!V&&/^(araber|garamanten|almoraviden|tuareg)$/.test(vk));
  if(wagen){pak=wagen==='cn'?'O1_cn_speer':wagen==='ind'?(B.range?'S1_in_bogen':'S1_in_speer'):wagen==='kyr'?'A7_hellenistisch':wagen==='sichel'?'A2_libysch':B.range?'A6_plaenkler':'A6_speer';genau=true;}
  const PK=ele?{schild:0}:art?{schild:.2}:(ECHT_PAKET[pak]||{schild:.4});
  let fern=null;
  const reit=rolle==='cav';
  if(rolle==='missile'){
    const W=pid==='naffat'?ECHT_FERN.naphtha:ECHT_FERN[FERN_PAKET[pak]];
    fern=Object.assign({},W,{reich:W.reich*(B.range||1),schaden:W.schaden*(B.ratk||1),vorrat:Math.max(1,Math.round(W.vorrat*(B.ammo||1)))});
  }else if(art){
    {const W=schl?Object.assign({},ECHT_FERN.stein,{reich:90,schaden:1.6,streu:.7}):/kanone|haubitze|bombarde/.test(geraet)?ECHT_FERN.kanone:geraet==='balliste'?ECHT_FERN.bolzen:ECHT_FERN.brocken;fern=Object.assign({},W,{reich:W.reich*(B.range||1)});}
  }else if(wagen){if(B.range){const pf=wagen==='ind',W=pf?ECHT_FERN.pfeil:ECHT_FERN.speer;fern=Object.assign({},W,{reich:W.reich*B.range*(pf?1:1.6),schaden:W.schaden*(B.ratk||1),vorrat:Math.max(1,Math.round(W.vorrat*(B.ammo||1))),weich:22,rueck:45});}
  }else if(reit&&B.range&&pak==='A2_numidisch'){   // Reiter-Plänkler (Numider): Wurfspeere vom Pferd, weichen früher und weiter aus als Fußplänkler
    const W=ECHT_FERN.speer;
    fern=Object.assign({},W,{clip:'wurf_reiter',reich:W.reich*B.range,schaden:W.schaden*(B.ratk||1),vorrat:Math.max(1,Math.round(W.vorrat*(B.ammo||1))),weich:22,rueck:45});
  }
  else if(reit&&B.range&&FERN_PAKET[pak]==='pfeil'){   // Bogenreiter (22.12.): schießen vom Pferd; Plänkler (skirm) weichen früh aus
    const W=ECHT_FERN.pfeil;
    fern=Object.assign({},W,{clip:'bogen_reiter',reich:W.reich*B.range,schaden:W.schaden*(B.ratk||1),vorrat:Math.max(1,Math.round(W.vorrat*(B.ammo||1))),weich:B.skirm?30:0,rueck:B.skirm?50:0});
  }
  // Kappen (30.10.): einzelne Kampagnen-Boni kumulieren sonst zu Ausreißern (Pikenphalanx Abwehr 18,2, Soldurii Moral 98)
  const kap=(v,g)=>Math.min(v,g*1.6);
  const werte={atk:kap(G.atk*sq*(B.atk||1)*atkM,G.atk),def:kap(G.def*sq*(B.def||1)*defM,G.def),mor:Math.min(ele?72:90,G.mor+2*(B.mor||0)+RG.m),hp:ele?G.hp*3:wagen?G.hp*2.3:G.hp,
    walk:G.walk*spd,run:ele?Math.min(G.run*spd,5.5):G.run*spd,ans:G.ans*(B.chg||1),pike:B.pike||0,skirm:B.skirm?1:(rolle==='missile'?1:0),
    schild:PK.schild,bloss:!!PK.bloss,speer:rolle==='spear',sar:rolle==='spear'&&!ele&&SARISSA[pak]===1,sym:ele?'elefant':reit?G.sym:fern?(fern.typ==='stein'?'schleuder':fern.typ==='pfeil'||fern.typ==='kugel'?'bogen':'wurfspeer'):G.sym,fern,art:art?{guns:artN,crew:3,kan:/kanone|haubitze|bombarde/.test(geraet||''),geraet}:null,pakId:pak,
    reit,ele,wagen,kamel,brecher:!!B.brecher,pferd:P.pferd||null,fell:P.fell||null,gross:P.gross||1,lanze:reit&&!ele&&!wagen&&pak!=='A2_numidisch'&&pak!=='N2_husar'&&pak!=='N2_kuerass'&&pak!=='N2_graureiter'&&!FERN_PAKET[pak],rg:ele?3.0:reit?2.1:rolle==='spear'?(B.pike?1.9:1.7):1.6,reach:ele?2.4:reit?1.7:rolle==='spear'?(B.pike?1.35:1.2):1.1};   // Speerlänge: nur wenig weiter als das Schwert (war 2,0/1,45; schon 0,1 m mehr Schlagweite entschied Paargefechte)   // reit = Reiter (Pferd + Reiter je Figur) · lanze = Ansturm mit gesenkter Lanze · rg Schlagweite · reach Standabstand
  if(pak==='M1_franke')werte.ans*=1.35;else if(pak==='M1_krieger')werte.ans*=1.15;   // stürmischer Anlauf der Stammeskrieger
  if(ep===1&&ue===0)werte.mor-=3;else if(ep===2&&ue===1)werte.mor-=e.kultur==='griechisch'?2:0;   // 31.12.: wer die alte Ausrüstung trägt, traut sich in der neuen Zeit weniger zu
  if(ue<ep&&werte.fern)werte.fern.schaden*=D.EPOCH_STR[ue]/D.EPOCH_STR[ep];   // 31.12.: alte Fernwaffen trafen wie neue, nur Nahkampfwerte sanken
  if(ep===4&&ue===3&&!art){werte.mor+=NAP_WERT.mut;werte.atk*=NAP_WERT.alt;werte.def*=NAP_WERT.alt;}
  if(ep===3&&!art){const F=werte.fern;   // Frühe Neuzeit (01.01.): siehe NZ_WERT
    if(ue<3){werte.mor-=NZ_WERT.mut;werte.atk*=NZ_WERT.alt;werte.def*=NZ_WERT.alt;if(F)werte.fern=Object.assign({},F,{schaden:F.schaden*NZ_WERT.bogen,moral:F.moral*NZ_WERT.pmut,zermuerbt:NZ_WERT.pmut});}
    else if(rolle==='missile'&&F&&F.typ==='kugel')werte.fern=Object.assign({},F,{moral:F.moral*NZ_WERT.moral,nachl:F.nachl.map(t=>t*NZ_WERT.nachl)});}
  {const k=(ep===1&&ue===1&&!ABGLEICH[e.variante]&&abgleichSpaet(e))||(ABGLEICH[e.variante]||ABGLEICH[pak]||1)*(ep===2&&ue===2?abgleichMa(e):ep===2&&ue===1&&e.kultur==='griechisch'?.95:ep===3&&ue===3?abgleichNz(e):ep===4&&ue===4?abgleichNap(e):1);if(k!==1){werte.atk*=k;werte.def*=k;werte.mor*=e.variante==='voltig'?k:1+(k-1)*.5;if(fern&&werte.fern)werte.fern.schaden*=k;werte.hp*=ABGLEICH_LEBEN[e.variante]||ABGLEICH_LEBEN[pak]||1;}}
  const f=[];
  if(art){f.push(ue>=3?'Geschütze: größte Reichweite, lange Nachladezeit, die Vollkugel reißt ganze Reihen':'Geschütze: größte Reichweite, lange Nachladezeit, durchschlagender Bolzen');f.push('Sehr langsam; die Bedienung wehrt sich im Nahkampf kaum');}
  else if(fern)f.push(fern.typ==='stein'?'Schleuderer: große Reichweite':fern.typ==='pfeil'?'Bogenschützen: größte Reichweite':fern.typ==='kugel'?'Musketen: schwere Treffer, langsam zu laden, Schilde helfen kaum':'Wurfspeere: kurze Reichweite');
  else if(PULVER_PAK[pak]&&!reit)f.push(ue>=3?'Musketen: feuern von selbst; Feuer halten und als Salve aus der Nähe entladen':'Eine Salve aus nächster Nähe, dann das Bajonett');
  else if(ue>=3&&reit&&/dragoner/.test(pid))f.push('Karabiner: schießen im Stehen aus dem Sattel');
  if(B.skirm)f.push('Plänkeln: weicht dem Nahkampf aus');else if(rolle==='missile')f.push('Plänkeln (Fernkämpfer weichen aus)');
  if(B.pike)f.push('Pike: Abwehr ×1,5 gegen Ansturm von vorn');
  if(B.brecher)f.push('Zweihänder: gegen Piken Angriff ×1,6 und Abwehr ×1,5');
  if(ele){f.push('Kriegselefanten: trampeln Gegner nieder, Fußvolk fürchtet sie, Pferde scheuen');f.push('Sehr zäh, aber gegen Wurfspeere und Pfeile verwundbar; einzelne Tiere können in Panik geraten');}
  else if(wagen){f.push('Streitwagen: Wucht im Ansturm, wenden weit, im Stand verwundbar');if(fern)f.push('Speere vom Wagen: weicht früh aus');}
  else if(kamel)f.push('Kamelreiter: ausdauernd, Pferde scheuen vor ihnen');
  else if(reit)f.push('Reiterei: Ansturm bricht Linien (von der Seite am stärksten), im Nahkampf schwächer; Speere von vorn halten sie ab');
  if(reit&&fern&&!wagen)f.push(fern.typ==='pfeil'?'Pfeile vom Pferd'+(B.skirm?': weicht früh aus':''):'Wurfspeere vom Pferd: weicht früh aus');
  if(werte.ans>=1.6&&!reit)f.push('Wuchtiger Ansturm');
  if(spd>1.05)f.push('Schnell');else if(spd<.95)f.push('Langsam');
  werte.sym=waffenSym(ue,pid,pak,rolle,reit,art,geraet)||werte.sym;
  muskeWerte(werte,ue,pid,pak,rolle,reit,art);
  const mann=e.mann!=null?e.mann|0:Math.round(R0.men*(M.men||1));
  const bild=e.bildUrl?{typ:'url',url:e.bildUrl}:e.kultur==='indigen'&&!(P.sheet>=0)?{typ:'wappen'}:P.sheet>=0?{typ:'sheet',sheet:P.sheet}:art&&D.profile[ue<3?'torsion':'feldkan'].sheet>=0?{typ:'sheet',sheet:D.profile[ue<3?'torsion':'feldkan'].sheet}:{typ:'ui',key:'u_e'+ue+'_'+rolle};
  return{id:pid,name:P.n+(tier?' (Veteranen)':''),rolle,epoche:ep,ausruestungEpoche:ue,kit:P.kit,paket:pak,paketGenau:genau,reittier:ele?'E_elefant':kamel?'K_kamel':null,
    figuren:art?artN*3:Math.max(4,Math.min(ele||wagen?10:60,Math.round(mann/3))),mann,bild,str,q,werte,faehigkeiten:f,beschreibung:V?V.d:'',
    waffen:wpn,ruestung:arm,tier,rang:rk,rangName:RG.n,sondereinheit:!!V};
}
function EP_STR(ue,rolle){return KAMP.EPOCH_STR[ue]*(rolle==='missile'?KAMP.FERN_EPOCHE[ue]:1);}

/* ---- Gefechte (Vorlagen): jede Einheit ist eine Kampagnen-Einheit; Seite 0 = Spieler, Seite 1 = Gegner; x/z = Platz in Metern ---- */
const GEFECHTE=[
  {id:'hinterhalt',n:'Überfall im Wald',seiten:['Cherusker','Rom'],text:'Eine römische Kolonne auf der Waldstraße. Du liegst im Unterholz.',
   einheiten:[
    {s:0,volk:'arverner',kultur:'germanisch',rolle:'sword',epoche:0,x:-10,z:-50},{s:0,volk:'arverner',kultur:'germanisch',rolle:'spear',epoche:0,x:14,z:-50},{s:0,volk:'arverner',kultur:'germanisch',rolle:'sword',epoche:0,x:38,z:-50},{s:0,volk:'arverner',kultur:'keltisch',rolle:'sword',epoche:0,x:-34,z:-50},
    {s:0,volk:'arverner',kultur:'keltisch',rolle:'missile',epoche:0,x:2,z:-60},{s:0,volk:'arverner',kultur:'keltisch',rolle:'cav',epoche:0,x:62,z:-50},
    ...['cav','sword','sword','spear','sword','missile','sword','spear'].map((q,k)=>({s:1,volk:'rom',kultur:'latein',rolle:q,epoche:0,x:20+k*15,z:0,f0:-Math.PI/2}))]},
  {id:'karthago',n:'Rom gegen Karthago',seiten:['Rom','Karthago'],text:'Gedrillte Legionäre gegen Libyer, Iberer und keltische Söldner.',
   einheiten:[
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:45,z:-60},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:15,z:-60,tier:1,rang:2},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-15,z:-60,waffen:1,ruestung:2},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-45,z:-60,tier:1},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:-30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'missile',epoche:0,x:0,z:-38},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:70,z:-66},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:-70,z:-66},
    {s:1,volk:'karthago',kultur:'keltisch',rolle:'sword',epoche:0,x:48,z:60},
    {s:1,volk:'karthago',kultur:'punisch',rolle:'spear',variante:'libyer',epoche:0,x:24,z:60},
    {s:1,volk:'karthago',kultur:'iberisch',rolle:'sword',variante:'scutar',epoche:0,x:0,z:60},
    {s:1,volk:'karthago',kultur:'punisch',rolle:'spear',variante:'libyer',epoche:0,x:-24,z:60},
    {s:1,volk:'karthago',kultur:'keltisch',rolle:'sword',epoche:0,x:-48,z:60},
    {s:1,volk:'karthago',kultur:'iberisch',rolle:'missile',variante:'balear',epoche:0,x:-8,z:40},
    {s:1,volk:'karthago',kultur:'punisch',rolle:'cav',variante:'elef',epoche:0,x:16,z:46},
    {s:1,volk:'karthago',kultur:'punisch',rolle:'cav',variante:'numid',epoche:0,x:86,z:64},
    {s:1,volk:'karthago',kultur:'keltisch',rolle:'cav',epoche:0,x:-84,z:64},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:0,z:-86,tag:'gen',name:'Leibwache des Konsuls',feldherr:'Konsul',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
    {s:1,volk:'karthago',kultur:'punisch',rolle:'cav',epoche:0,x:0,z:88,tag:'gen',name:'Leibwache des Feldherrn der Punier',feldherr:'Feldherr der Punier',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
  ]},
  {id:'makedonien',n:'Rom gegen Makedonien',seiten:['Rom','Makedonien'],text:'Die Legion gegen Pikenphalanx und Hopliten; Fernkämpfer mit vorläufigen Figuren.',
   einheiten:[
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:45,z:-60},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:15,z:-60,waffen:1,ruestung:1},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-15,z:-60,tier:1},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-45,z:-60},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:-30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'missile',epoche:0,x:0,z:-38},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:68,z:-66},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:-68,z:-66},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'spear',variante:'phalanx',epoche:0,x:36,z:60},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'spear',variante:'phalanx',epoche:0,x:12,z:60},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'spear',variante:'hoplit',epoche:0,x:-12,z:60},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'spear',epoche:0,x:-36,z:60},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'sword',epoche:0,x:-60,z:60},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'missile',epoche:0,x:0,z:40},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'cav',epoche:0,x:80,z:64},
    {s:1,volk:'makedonien',kultur:'thrakisch',rolle:'cav',epoche:0,x:-96,z:64},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:0,z:-86,tag:'gen',name:'Leibwache des Konsuls',feldherr:'Konsul',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
    {s:1,volk:'makedonien',kultur:'griechisch',rolle:'cav',epoche:0,x:0,z:88,tag:'gen',name:'Leibwache des Königs',feldherr:'König',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
  ]},
  {id:'kelten',n:'Rom gegen Kelten',seiten:['Rom','Kelten'],text:'Wilder Ansturm gegen die Schildwand: Langschwertkrieger, Soldurii, Galater.',
   einheiten:[
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:45,z:-60,tier:1},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:15,z:-60},
    {s:0,volk:'rom',kultur:'latein',rolle:'sword',epoche:0,x:-15,z:-60,tier:1},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'spear',epoche:0,x:-30,z:-74},
    {s:0,volk:'rom',kultur:'latein',rolle:'missile',epoche:0,x:0,z:-38},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:68,z:-66},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:-68,z:-66},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'sword',variante:'langschw',epoche:0,x:48,z:60},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'sword',variante:'langschw',epoche:0,x:24,z:60},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'sword',variante:'soldurii',epoche:0,x:0,z:60},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'sword',variante:'galater',epoche:0,x:-24,z:60},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'spear',epoche:0,x:-48,z:60},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'missile',epoche:0,x:-8,z:40},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'cav',variante:'auxreit',epoche:0,x:76,z:64},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'cav',epoche:0,x:-76,z:64},
    {s:0,volk:'rom',kultur:'latein',rolle:'cav',epoche:0,x:0,z:-86,tag:'gen',name:'Leibwache des Konsuls',feldherr:'Konsul',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
    {s:1,volk:'arverner',kultur:'keltisch',rolle:'cav',epoche:0,x:0,z:88,tag:'gen',name:'Leibwache des Stammesfürsten',feldherr:'Stammesfürst',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
  ]},
  {id:'kreuzzug',n:'Kreuzfahrer gegen Sultanat',seiten:['Kreuzfahrer','Sultanat'],text:'Panzerreiter und Schildreihen gegen Bogenreiter und Garden.',einheiten:[
    ...[['sword',null,45],['spear',null,15],['spear','sergeant',-15],['sword','hellebarde',-45]].map(([rolle,v,x])=>({s:0,volk:'frankreich',kultur:'latein',rolle,variante:v||undefined,epoche:2,x,z:-60})),
    {s:0,volk:'frankreich',kultur:'latein',rolle:'missile',variante:'armbr',epoche:2,x:0,z:-38},{s:0,volk:'frankreich',kultur:'latein',rolle:'cav',variante:'templer',epoche:2,x:72,z:-66},{s:0,volk:'frankreich',kultur:'latein',rolle:'cav',epoche:2,x:-72,z:-66},
    ...[['sword',null,45],['spear',null,15],['spear',null,-15],['sword','ghazi',-45]].map(([rolle,v,x])=>({s:1,volk:'aegypten',kultur:'arabisch',rolle,variante:v||undefined,epoche:2,x,z:60})),
    {s:1,volk:'aegypten',kultur:'arabisch',rolle:'missile',epoche:2,x:0,z:40},{s:1,volk:'aegypten',kultur:'arabisch',rolle:'cav',variante:'mamluk',epoche:2,x:76,z:64},{s:1,volk:'aegypten',kultur:'steppe',rolle:'cav',variante:'mongbog',epoche:2,x:-76,z:64},
    {s:0,volk:'frankreich',kultur:'latein',rolle:'cav',epoche:2,x:0,z:-86,tag:'gen',name:'Leibwache des Königs',feldherr:'König',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
    {s:1,volk:'aegypten',kultur:'arabisch',rolle:'cav',epoche:2,x:0,z:88,tag:'gen',name:'Leibwache des Sultans',feldherr:'Sultan',mann:60,minFig:8,mult:{atk:1.8,def:1.8}},
  ]},
  {id:'neuzeit',n:'Spanien gegen Schweden',seiten:['Spanien','Schweden'],text:'Musketen und Piken im Dreißigjährigen Krieg.',
   einheiten:[
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'missile',epoche:3,x:-54,z:-52},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'missile',epoche:3,x:-18,z:-52},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'missile',epoche:3,x:18,z:-52},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'missile',epoche:3,x:54,z:-52},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'spear',epoche:3,x:-36,z:-72},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'spear',epoche:3,x:36,z:-72},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'sword',epoche:3,x:0,z:-74},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'cav',epoche:3,x:-92,z:-66},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'cav',epoche:3,x:92,z:-66},
    {s:0,volk:'spanien',kultur:'iberisch',rolle:'art',epoche:3,x:20,z:-92},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'missile',epoche:3,x:-54,z:52},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'missile',epoche:3,x:-18,z:52},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'missile',epoche:3,x:18,z:52},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'missile',epoche:3,x:54,z:52},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'spear',epoche:3,x:-36,z:72},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'spear',epoche:3,x:36,z:72},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'sword',epoche:3,x:0,z:74},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'cav',epoche:3,x:-92,z:66},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'cav',epoche:3,x:92,z:66},
    {s:1,volk:'schweden',kultur:'germanisch',rolle:'art',epoche:3,x:-20,z:92},
   ]},
  {id:'napoleon',n:'Frankreich gegen Österreich',seiten:['Frankreich','Österreich'],text:'Linieninfanterie, Grenadiere und Feldgeschütze.',
   einheiten:[
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'missile',epoche:4,x:-54,z:-52},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'missile',epoche:4,x:-18,z:-52},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'missile',epoche:4,x:18,z:-52},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'missile',epoche:4,x:54,z:-52},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'spear',epoche:4,x:-36,z:-72},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'spear',epoche:4,x:36,z:-72},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'sword',epoche:4,x:0,z:-74},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'cav',epoche:4,x:-92,z:-66},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'cav',epoche:4,x:92,z:-66},
    {s:0,volk:'frankreich_nz',kultur:'latein',rolle:'art',epoche:4,x:20,z:-92},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'missile',epoche:4,x:-54,z:52},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'missile',epoche:4,x:-18,z:52},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'missile',epoche:4,x:18,z:52},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'missile',epoche:4,x:54,z:52},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'spear',epoche:4,x:-36,z:72},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'spear',epoche:4,x:36,z:72},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'sword',epoche:4,x:0,z:74},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'cav',epoche:4,x:-92,z:66},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'cav',epoche:4,x:92,z:66},
    {s:1,volk:'habsburg',kultur:'germanisch',rolle:'art',epoche:4,x:-20,z:92},
   ]},
  {id:'weltreiche',n:'Indien gegen Westafrika',seiten:['Indien','Westafrika'],text:'Truppenschau zweier Reiche des Hochmittelalters.',einheiten:[
    ...[[0,'indien','indisch',-1],[1,'mali','afrikanisch',1]].flatMap(([s,volk,kultur,d])=>[...[['sword',30],['spear',0],['spear',-30]].map(([rolle,x])=>({s,volk,kultur,rolle,epoche:2,x,z:60*d})),{s,volk,kultur,rolle:'missile',epoche:2,x:0,z:40*d},{s,volk,kultur,rolle:'cav',epoche:2,x:60,z:64*d},{s,volk,kultur,rolle:'cav',epoche:2,x:0,z:88*d,tag:'gen',name:'Leibwache des Herrschers',feldherr:'Herrscher',mann:60,minFig:8,mult:{atk:1.8,def:1.8}}]),
  ]},
  {id:'mexiko',n:'Spanier gegen Azteken',seiten:['Spanien','Azteken'],text:'Musketen, Piken und Reiter gegen Obsidianschwerter und Federschmuck.',
   einheiten:[{s:0,volk:'kastilien',kultur:'iberisch',rolle:'spear',epoche:3,x:-15,z:-60},{s:0,volk:'kastilien',kultur:'iberisch',rolle:'sword',epoche:3,x:15,z:-60},{s:0,volk:'kastilien',kultur:'iberisch',rolle:'missile',epoche:3,x:-14,z:-38},{s:0,volk:'kastilien',kultur:'iberisch',rolle:'missile',epoche:3,x:14,z:-38},{s:0,volk:'kastilien',kultur:'iberisch',rolle:'cav',epoche:3,x:56,z:-52},
    {s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'sword',variante:'adlerkr',epoche:3,x:0,z:60},{s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'sword',epoche:3,x:-28,z:60},{s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'spear',epoche:3,x:28,z:60},{s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'spear',epoche:3,x:-56,z:60},{s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'missile',variante:'atlatl',epoche:3,x:-14,z:38},{s:1,volk:'azteken',stamm:'azteken',kultur:'indigen',rolle:'missile',epoche:3,x:16,z:38}]}
];
if(OPT.standalone&&OPT.gelaende&&OPT.gelaende.burg){const v=OPT.gelaende.burg.stufe===2,e=(s,volk,rolle,variante,x,z,d)=>Object.assign({s,volk,kultur:'germanisch',rolle,variante,epoche:2,x,z},d),A=OPT.gelaende.burg.seite===0?1:0,z=A?1:-1,D=1-A;   // Testseite ?burg=1|2: Belagerer gegen eine kleine Besatzung
  GEFECHTE.unshift({id:'burg',n:'Sturm auf die Burg',seiten:A?['Burgherr','Belagerer']:['Belagerer','Burgherr'],text:'Hof für Hof hinauf, zuletzt der Bergfried.',einheiten:[...[['spear','speermil'],['sword','husk'],['sword','hellebarde'],['spear','sergeant'],['sword','husk'],...(v?[['sword','hellebarde'],['spear','speermil']]:[])].map((q,k)=>e(A,'franken',q[0],q[1],(k%4-1.5)*24,z*(62+(k>>2)*18))),
    e(A,'franken','missile','armbr',-26,z*44),e(A,'franken','missile','armbr',26,z*44),e(A,'franken','cav','ritter',0,z*104,{tag:'gen',name:'Gefolge des Grafen',feldherr:'Graf',mann:60,minFig:8,mult:{atk:1.8,def:1.8}}),
    ...[['spear','sergeant'],['sword','husk'],...(v?[['spear','speermil'],['sword','hellebarde']]:[])].map(q=>e(D,'franken',q[0],q[1],0,-z*60)),e(D,'franken','missile','armbr',0,-z*50),...(v?[]:[e(D,'franken','missile','armbr',0,-z*50)]),e(D,'franken','sword','husk',0,-z*70,{tag:'gen',name:'Burgmannen',feldherr:'Burggraf',mann:60,minFig:14,mult:{atk:1.5,def:1.5}})]});}
let GEFECHT=GEFECHTE[0],ROSTER=[],SEITE=['Rom','Karthago'];
function multAnwenden(r,m){   // Aufschläge aus dem Hauptspiel (Feldherr, Techniken, Garnison); nach oben weiter durch die Kappe begrenzt
  const G=ECHT_ROLLE[r.rolle],w=r.werte;
  if(m.atk)w.atk=m.atk>1?Math.min(w.atk*m.atk,Math.max(w.atk,G.atk*1.6)):w.atk*m.atk;
  if(m.def)w.def=m.def>1?Math.min(w.def*m.def,Math.max(w.def,G.def*1.6)):w.def*m.def;
  if(m.mor)w.mor=Math.max(20,Math.min(98,w.mor+m.mor));
}
function gefechtAufloesen(g){   // Beschreibungen -> Einheiten mit Echtzeitwerten; gleiche Namen bekommen römische Ziffern
  const zaehl={},anz={},R=[];
  for(const d of g.einheiten){
    let r;try{r=schlachtEinheit(d);}catch(e){try{r=schlachtEinheit(Object.assign({},d,{variante:undefined,rolle:d.rolle==='cav'?'sword':'spear'}));}catch(e2){console.warn('Einheit übersprungen',d,e2);continue;}}   // unbekannte Einheit: Grundeinheit, sonst weglassen
    if(d.mult)multAnwenden(r,d.mult);
    if(d.name)r.name=d.name;
    if(d.minFig)r.figuren=Math.min(60,Math.max(d.minFig,r.figuren));
    r.verst=d.verst||null;r.volk=d.volk;r.stamm=d.stamm;r.kultur=d.kultur;r.tag=d.tag;r.mil=!!d.mil;r.fname=d.feldherr||null;r.aura=d.aura||1;   // tag 'gen': Leibwache mit Feldherr (feldherr = Name, aura = Stärke ab 1)
    r.werte.bild=r.bild;r.s=d.s;r.x=d.x;r.z=d.z;r.f0=d.f0;R.push(r);const k=d.s+r.name;anz[k]=(anz[k]||0)+1;}
  const zif=n=>'X'.repeat(n/10|0)+['','I','II','III','IV','V','VI','VII','VIII','IX'][n%10];   // bis 39 (bis v518 nur bis VI: ab der siebten gleichen Einheit „Miliz undefined“)
  for(const r of R){const k=r.s+r.name;zaehl[k]=(zaehl[k]||0)+1;r.anzeige=anz[k]>1?r.name+' '+zif(zaehl[k]):r.name;}
  return R;
}
/* Schwierigkeit der Echtzeitschlacht (nur KI-Seite 1): Angriff/Abwehr der Einheiten, Moral, Reaktionszeit der KI, Taktik. OPT.bdiff fehlt (Testseite): alte Werte, 0,5 s, volle Taktik */
const BDIFF=[{n:'Leicht',am:.9,mor:-10,iv:2,flanke:false,loesen:false,gezielt:false,reserve:false,hilfe:true,sam:true,anf:false},{n:'Normal',am:1,mor:0,iv:1,flanke:true,loesen:false,gezielt:false,reserve:false,hilfe:false,sam:true,anf:true},
  {n:'Schwer',am:1,mor:5,iv:.5,flanke:true,loesen:true,gezielt:true,reserve:false,hilfe:false,sam:true,anf:true},{n:'Sehr schwer',am:1.1,mor:10,iv:.5,flanke:true,loesen:true,gezielt:true,reserve:true,hilfe:false,sam:true,anf:true}];
const BD=OPT.bdiff==null?null:BDIFF[Math.max(0,Math.min(3,OPT.bdiff|0))];
const KI_IV=BD?BD.iv:.5;
if(OPT.nurPaket){KAMP=OPT.nurPaket;return schlachtEinheit;}   // Kartenfiguren: nur die Zuordnung Einheit -> Figurenpaket
const PRO=60,BREIT=10,ABST=1.2;            // höchstens 60 Figuren je Einheit (Platz-Raster 10 breit), Abstand 1,2 m
const MAXU=28;                              // höchstens 28 Einheiten im Gefecht: je Seite 10 gleichzeitig auf dem Feld, dazu bis zu 4 Verstärkungen (R5)
let NU=0,NA=0;                              // NU Einheiten, NA = NU × PRO belegte Soldaten-Plätze
const N=MAXU*PRO;
;
/* Große Städte (27.12.2026): GEL.mauer.gross (Schalter, Standard 0) 1 = Stadt etwa 220 × 165 m, 2 = Großstadt etwa 300 × 220 m; nur beim Sturm mit Ring. Feld und Höhenraster wachsen mit, GRV = so weit rückt die Vorderseite der Stadt dem Angreifer entgegen. */
const GROSSE=(m=>m&&m.sturm&&m.ring&&!OPT.gelaende.burg?Math.max(0,Math.min(2,m.gross|0)):0)(OPT.gelaende&&OPT.gelaende.mauer),GRV=[0,28,66][GROSSE];
const FELD_X=[200,230,262][GROSSE],FELD_Z=[150,176,208][GROSSE];               // Feld 400 × 300 m
const NAH=60;                              // Meter: nähere Figuren in voller Stufe
const FLIEH_MORAL=25;
/* Fernkampf (Waffenarten: ECHT_FERN) */
const GN=300;               // Ringpuffer je Geschossart (Speere / Steine)
const GRAV=9.8;             // m/s²
const TREFF_R=.6;           // Geschoss trifft eine Figur, die beim Aufprall näher als 0,6 m steht
const STREU0=.45,STREU1=.05; // Streuung (m) = STREU0 + STREU1 × Entfernung
const SCHILD_WINKEL=1.3;    // Schild wirkt, wenn das Geschoss aus ±75° vor der Figur kommt
const FORM_K={eng:1,locker:1.5};   // Abstand der Formation (Faktor auf ABST)

