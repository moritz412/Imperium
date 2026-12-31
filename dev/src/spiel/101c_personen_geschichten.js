/* ===================== PERSONEN: GESCHICHTEN (31.12.) =====================
   Eine Geschichte beginnt, wenn die Lage sie hergibt (start liefert den Kontext c oder null), und kehrt über peSaat 15 bis 28 Runden später wieder.
   PE_G: Szenen mit Entscheidung (zählen im Takt von 101, eine je zehn Runden). folge: kommt nur aus einer Saat. ohne: niemand aus dem Kreis steht im Mittelpunkt.
   PE_ECHO: kurze Nachricht ohne Fenster. Wirkungen klein halten (KE_FX), Texte ohne Zahlenkolonnen. */
const PE_G=[],PE_ECHO={};
const peWer=id=>id==null?null:peFinde(id);
const peMod=(k,v,t,n)=>KE_FX[k](S.player,{},v,t,n);
const peRegFrei=(r,p)=>{const G=govOf(S.player,r);return!G||!(G.pe&&S.pe.L[G.pe.id])&&!G.fam&&(!p||G.n!==p.n);};
const peRegN=r=>REG[r]?REG[r].name:'die Provinz';
// Vom Heer in die Provinz: der Mensch bleibt derselbe, mit Gesicht und Gedächtnis
function peZumGov(p,reg){const f=S.player,a=p.ort,o=p.obj,q=o.pe;if(p.rolle!=='gen'||!REG[reg])return false;fhMig(o);
  govsOf(f)[reg]=govMigrate({n:o.n,s:(o.lvl||1)>=4?3:2,t:q.m==='geiz'?'gierig':q.tg==='fromm'?'fromm':q.tg==='klug'?'tuechtig':'streng',face:o.face||0,e:ep(),dir:'grow',auto:true,since:S.turn,loy:Math.min(100,Math.max(65,o.loy+20)),amb:Math.round(o.amb||40),pot:0,bud:'norm'});
  const G=govsOf(f)[reg];G.pe=q;delete o.pe;const E=S.pe.L[q.id];if(E){E.rolle='gov';E.q=Object.assign({},q);}fhNewGen(a,o);peFrisch();return true;}
const peMannK=(a,vater)=>{const f=S.player,v=String(vater||'').split(' '),e=['med','nord'].includes(peGrp(f));if(!vater){const n=cFull(f,ep());if(n)return n;}const n=orName(newPerson('m',a||22),f).n.split(' ')[0];return e&&v.length===2?n+' '+v[1]:n;};   // Sohn trägt den Namen des Vaters
{const G=(id,o)=>PE_G.push(Object.assign({id,k:'g'},o));

/* ---------- Der Feldherr und das Land, das er nahm ---------- */
G('prov',{b:'wunsch',ro:['gen'],start(p){const q=p.obj.pe,n=q.nimm,f=S.player;if(!n||S.turn-n.t<2||S.turn-n.t>25||p.obj.fam||p.obj.leg||p.ort.boat||S.prov[n.pi].owner!==f)return null;const reg=PROV_DEF[n.pi].reg,c=capitalOf(f);
   if(!REG[reg]||c!=null&&PROV_DEF[c].reg===reg||!peRegFrei(reg,p))return null;return{pi:n.pi,reg};},
  t:'Das Land, das er nahm',s:'{n} hat {ort} genommen und ist seitdem kaum fortgeritten. {Er} spricht dort Recht, kennt die Ältesten beim Namen und lässt die Dächer flicken. Heute bittet {er} dich um die ganze Provinz: {reg}. Nicht um Gold, nicht um einen Titel.',
  o:[{l:'Ihm die Provinz geben',d:'{Er} legt den Befehl nieder und regiert in {ort}. Das Heer bekommt einen neuen Feldherrn.',f(p,c){if(!peZumGov(p,c.reg))return'';const x=peWer(p.obj.pe?p.obj.pe.id:c.id);if(x)peGut(x,`Du hast {ihm} die Provinz ${peRegN(c.reg)} gegeben, die {er} selbst erobert hat.`,15,true);peSaat('prov_a',18,{id:c.id,reg:c.reg,pi:c.pi});return`${c.name} regiert jetzt ${peRegN(c.reg)}.`;}},
    {l:'Ihn feiern, aber nicht belehnen',p:80,d:'Du richtest {ihm} {feier} aus. Ordnung +0,5 für 8 Runden. Die Provinz bekommt {er} nicht, und das merkt {er} sich.',f(p,c){peMod('order',.5,8,p.n);peLoy(p,10);peMerk(p,`Du hast {ihn} gefeiert und {ihm} die Provinz ${peRegN(c.reg)} nicht gegeben.`,1);peSaat('prov_b',17,c);return`${p.n} verneigt sich.`;}},
    {l:'Das Land gehört mir',d:'{Er} gehorcht. Vergessen wird {er} es nicht.',f(p,c){peKraenk(p,`Du hast {ihm} die Provinz ${peRegN(c.reg)} verweigert.`,15);peSaat('prov_c',15,c);return`${p.n} gehorcht.`;}}]});
G('prov_a',{b:'wunsch',folge:1,start(p,c){return p.rolle==='gov'&&p.ort===c.reg?{reg:c.reg,pi:c.pi}:null;},
  t:'Der Herr der Provinz',s:'Du hast {n} einst die Provinz {reg} gegeben. Die Wege dort sind sicher und die Speicher voll. Bei Festen nennt man zuerst {seinen} Namen, dann deinen. Nun lädt {er} dich ein, selbst nachzusehen.',
  o:[{l:'Hinreisen und an {seiner} Seite sitzen',p:60,d:'Das Volk sieht, wer wen eingesetzt hat. {Er} steht fest zu dir, Ordnung +1 für 8 Runden.',f(p,c){peMod('order',1,8,p.n);peGut(p,`Du bist nach ${peRegN(c.reg)} gekommen und hast an {seiner} Seite gesessen.`,25,true);peSaat('prov_dank',16,{id:p.obj.pe.id,reg:c.reg});return`${peRegN(c.reg)} jubelt euch beiden zu.`;}},
    {l:'Einen Aufseher schicken',d:'Steuern +3 % für 12 Runden. {Er} versteht, was das heißt.',f(p,c){peMod('tax',.03,12,p.n);peKraenk(p,'Du hast {ihm} einen Aufseher vor die Nase gesetzt.',15);return`Der Aufseher reist nach ${peRegN(c.reg)}.`;}},
    {l:'{Ihn} abberufen, bevor es zu spät ist',d:'{Er} geht. {reg} steht ohne Statthalter da und murrt: Ordnung −0,5 für 6 Runden.',f(p){peMod('order',-.5,6,p.n);peRaus(p,'weg');return`${p.n} räumt sein Haus.`;}}]});
PE_ECHO.prov_dank={start(p,c){return p.rolle==='gov'&&p.ort===c.reg&&peNaehe(p)>=3;},k:'good',s:'{n} schickt aus {reg} Korn und Silber, um das du nie gebeten hast. „Für den Tag, an dem du hier warst“, steht dabei.',f(p){S.fac[S.player].gold+=pk2Gold(70);}};
G('prov_b',{b:'wunsch',folge:1,start(p,c){if(p.rolle!=='gen'||S.prov[c.pi].owner!==S.player)return null;const g=govOf(S.player,c.reg);return{pi:c.pi,reg:c.reg,frei:peRegFrei(c.reg,p)&&!g?1:0,g:g?g.n:''};},
  t:'Nach dem Fest',s:c=>'{n} hat sich für das Fest bedankt und nie wieder davon gesprochen. Über {reg} spricht {er} oft. '+(c.g?'Dort regiert {g}, und {n} kennt jeden Fehler, den {g} macht.':'Dort sitzt noch immer niemand, der in deinem Namen entscheidet.'),
  o:[{l:c=>c.frei?'Ihm die Provinz doch noch geben':'Ihm ein Haus in {ort} schenken',p:c=>c.frei?0:90,d:c=>c.frei?'{Er} regiert in {ort}, {sein} Heer bekommt einen neuen Feldherrn.':'{Er} hat dort einen Platz, wenn auch keinen Befehl. {Er} steht wieder fest zu dir.',f(p,c){if(c.frei){if(!peZumGov(p,c.reg))return'';const x=peWer(c.id);if(x)peGut(x,`Spät, aber doch: Du hast {ihm} die Provinz ${peRegN(c.reg)} gegeben.`,10,true);}else peGut(p,`Du hast {ihm} ein Haus in ${keDo(c.pi)} geschenkt.`,20,true);return`${c.name} ist am Ziel.`;}},
    {l:'{Ihm} sagen, dass es dabei bleibt',d:'{Er} ist gekränkt, aber {er} weiß, woran {er} ist.',f(p,c){peKraenk(p,`Du hast {ihm} die Provinz ${peRegN(c.reg)} ein zweites Mal verweigert.`,8);return`${p.n} fragt nicht wieder.`;}},
    {l:'{Ihn} reden lassen',d:'Heute kostet es nichts.',f(p){peKraenk(p,'Du hast {ihn} reden lassen und nicht geantwortet.',6,.5);return`${p.n} redet weiter.`;}}]});
G('prov_c',{b:'bruch',folge:1,start(p,c){return p.rolle==='gen'&&S.prov[c.pi].owner===S.player?{pi:c.pi,reg:c.reg,frei:peRegFrei(c.reg,p)?1:0}:null;},
  t:'Wem gehört {ort}?',s:'Am Feuer fragt ein Soldat, wem {ort} eigentlich gehört. Einer lacht, die anderen sehen zu {n} hinüber. {Er} hat das Gerücht nicht gestreut. {Er} hat es auch nicht verboten.',
  o:[{l:'Das ganze Heer beschenken, {ihn} zuerst',p:110,d:'Die Männer sehen wieder zu dir, und {er} auch.',f(p){peGut(p,'Du hast {sein} ganzes Heer beschenkt, {ihn} zuerst.',25);return'Im Lager wird dein Name gerufen.';}},
    {l:c=>c.frei?'{Ihm} die Provinz jetzt geben':'{Ihn} zu dir an den Tisch holen',d:c=>c.frei?'{Er} bekommt, was {er} wollte. Das Heer bekommt einen neuen Feldherrn.':'{Er} schluckt den Ärger, der Adel auch.',f(p,c){if(c.frei){if(!peZumGov(p,c.reg))return'';const x=peWer(c.id);if(x)peGut(x,`Du hast {ihm} die Provinz ${peRegN(c.reg)} erst gegeben, als das Heer murrte.`,5);}else{peGut(p,'Du hast {ihn} an deinen Tisch geholt, als das Heer murrte.',8);peMod('adel',-4,0,'');}return`${c.name} nickt.`;}},
    {l:'Es überhören',d:'Heute geschieht nichts.',f(p){peKraenk(p,'Du hast das Gerede im Lager überhört.',12,2);return'Das Feuer brennt weiter.';}}]});

/* ---------- Der übergangene Verwandte ---------- */
G('bruder',{b:'ev_erbstreit',ro:['fam'],start(p){const f=S.player,k=p.obj,D=dynOf(f),h=dynHeir(f);if(k.sex!=='m'||k.age<18||!h||h.id===k.id||k.job||k.spOf!=null)return null;
   const A=dynGenArmies(f).filter(a=>!a.boat&&a.gen&&!a.gen.pe&&!a.gen.fam&&!a.gen.leg).sort((a,b)=>a.units.length-b.units.length)[0],reg=A?null:dynRegs(f).find(r=>!govOf(f,r));if(!A&&!reg)return null;return{verw:relOf(D,k),erbe:h.n,hid:h.id,aid:A?A.id:null,heer:A?A.name:'',reg};},
  t:'Der zweite Platz',s:'Beim Empfang stand {erbe} vorn bei dir. {n}, dein {verw}, stand weiter hinten, und trotzdem gingen am Ende mehr Gäste zu {ihm}. {Er} hat sie nicht gerufen. {Er} hat sie auch nicht weggeschickt.',
  o:[{l:'{Ihm} eine Aufgabe geben',d:c=>c.aid!=null?'{Er} übernimmt den Befehl über {heer}. Wer Männer führt, muss nicht um Gäste werben.':'{Er} regiert {reg} in deinem Namen.',f(p,c){const f=S.player,k=p.obj,q=k.pe;let o=null;if(c.aid!=null&&getArmy(c.aid)){dynMakeGen(f,k,c.aid);o=getArmy(c.aid).gen;}else if(c.reg){dynMakeGov(f,k,c.reg);o=govOf(f,c.reg);}if(!o)return'';o.pe=q;delete k.pe;const E=S.pe.L[q.id];E.rolle=c.aid!=null?'gen':'gov';E.q=Object.assign({},q);k.loyal=1;loyAdd(k,20);peFrisch();const x=peWer(q.id);if(x)peGut(x,'Du hast {ihm} eine Aufgabe gegeben, als andere nur {seinen} Namen sahen.',15,true);peSaat('bruder_a',17,{id:q.id,hid:c.hid,kid:k.id});return`${k.n} reist noch heute ab.`;}},
    {l:'Alle auf {erbe} schwören lassen',d:'Ordnung +0,5 für 10 Runden. {n} schwört als Letzter.',f(p,c){peMod('order',.5,10,'Eid auf den Erben');peKraenk(p,`Du hast {ihn} vor allen auf ${c.erbe} schwören lassen.`,18);peSaat('bruder_b',16,{id:p.obj.pe.id});return'Alle haben geschworen.';}},
    {l:'Nichts sagen',d:'Vielleicht war es nur ein Abend.',f(p){peMerk(p,'Du hast {ihm} beim Empfang zugesehen und geschwiegen.',0);peSaat('bruder_b',13,{id:p.obj.pe.id});return'Die Gäste gehen spät.';}}]});
G('bruder_a',{b:'wunsch',folge:1,start(p,c){const D=dynOf(S.player),h=dynHeir(S.player);if(p.rolle==='fam'||!h||h.age<12||h.id===c.kid)return null;return{erbe:h.n,hid:h.id,f:h.sex==='f'?1:0,kid:c.kid};},
  t:'Zusammen unterwegs',s:c=>`Du hast {n} eine Aufgabe gegeben, als er nur der Zweite war. Heute bittet {er} dich, {erbe} für eine Weile mitzunehmen. „${c.f?'Sie':'Er'} soll sehen, was ein Befehl kostet“, sagt {er}.`,
  o:[{l:'Beide ziehen lassen',d:'Angriff +3 % für 12 Runden. Die beiden lernen einander kennen.',f(p,c){peMod('atk',.03,12,p.n);peGut(p,`Du hast {ihm} ${c.erbe} anvertraut.`,15,true);peSaat('bruder_dank',15,{id:p.obj.pe.id,hid:c.hid,kid:c.kid});return'Sie brechen im Morgengrauen auf.';}},
    {l:'Nur in deiner Nähe',d:'Ordnung +0,5 für 8 Runden. {Er} hatte mehr erwartet.',f(p){peMod('order',.5,8,p.n);peMerk(p,'Du hast {ihm} den Erben nur unter deinen Augen gelassen.',0);return'Sie üben im Hof.';}},
    {l:'{erbe} bleibt hier',d:'{Er} hört, was du nicht sagst.',f(p,c){peKraenk(p,`Du hast {ihm} ${c.erbe} nicht anvertraut.`,12);return`${p.n} reist allein.`;}}]});
PE_ECHO.bruder_dank={start(p,c){const h=dynHeir(S.player);return!!h&&h.id===c.hid&&peNaehe(p)>=3;},k:'good',s:'{n} und {erbe} haben einander geschworen, sich nie um den Thron zu streiten. Es war ihr eigener Einfall.',f(p,c){const k=peVerwandt(p);if(k){k.loyal=1;k.groll=0;loyAdd(k,20);}peMod('order',.5,10,p.n);}};
G('bruder_b',{b:'bruch',folge:1,start(p){const k=p.obj;return p.rolle==='fam'&&!k.job?{kin:(dynOf(S.player).kin||[]).includes(k)?1:0,verw:relOf(dynOf(S.player),k)}:null;},
  t:'Licht im zweiten Haus',s:'Im Haus von {n} brennt jede Nacht Licht. Anfangs kamen sechs Gäste, heute waren es dreißig. Dein Hofmeister hat mitgezählt, und {n} weiß das.',
  o:[{l:'Hingehen und dich dazusetzen',p:100,d:'Wer dich dort sieht, kommt morgen zu dir. {n} vergibt dir.',f(p){peGut(p,'Du bist in {sein} Haus gekommen und hast dich dazugesetzt.',30,true);p.obj.loyal=1;p.obj.groll=0;return'Ihr redet bis zum Morgen.';}},
    {l:c=>c.kin?'{Ihn} verbannen':'{Ihm} die Gäste verbieten',d:c=>c.kin?'{Er} geht an einen fremden Hof und nimmt {seinen} Anspruch mit.':'Ordnung +0,5 für 8 Runden. {Er} bleibt, und mit {ihm} der Ärger.',f(p,c){if(c.kin){const o=p.obj;peRaus(p,'bann');dynExile(S.player,o);return`${p.n} verlässt das Land.`;}peMod('order',.5,8,p.n);peKraenk(p,'Du hast {ihm} die eigenen Gäste verboten.',15,2);return'Das Licht ist aus.';}},
    {l:'Weiter zählen lassen',d:'{Er} sammelt weiter Freunde. Beim nächsten Thronwechsel sind sie da.',f(p){p.obj.groll=1;p.obj.loyal=0;peKraenk(p,'Du hast {seine} Gäste zählen lassen.',12,2);return'Morgen sind es vielleicht vierzig.';}}]});

/* ---------- Der alte Lehrer ---------- */
G('lehrer',{b:'ev_denker',ro:['off'],start(p){const f=S.player,x=peFeind(f);return p.obj.pe.le&&x&&atWar(f,x)?{x}:null;},
  t:'Der Rat des Alten',s:'{n} hat dich als Kind {lehre} gelehrt. Heute wartet {er}, bis alle gegangen sind. „Im Krieg mit {x} gewinnst du vielleicht ein Stück Land“, sagt {er}. „Zähl vorher, wen du dafür begräbst.“',
  o:[{l:'Auf ihn hören',d:'Beziehung zu {x} +12, Angriff −3 % für 8 Runden. Frieden schließen musst du selbst.',f(p,c){relAdd(S.player,c.x,12,p.n);peMod('atk',-.03,8,p.n);peGut(p,'Du hast im Krieg auf {ihn} gehört.',15,true);peSaat('lehrer_f',18,{id:p.obj.pe.id,x:c.x,pn:provsOf(S.player).length,w:0});return`${p.n} legt dir die Hand auf die Schulter.`;}},
    {l:'Ihm danken und weitermachen',d:'{Er} nickt und schweigt.',f(p,c){peMerk(p,`{Er} hat dir vom Krieg mit ${peReich(c.x)} abgeraten.`,0);peSaat('lehrer_f',18,{id:p.obj.pe.id,x:c.x,pn:provsOf(S.player).length,w:1});return`${p.n} nickt.`;}},
    {l:'Ihn vor allen zurechtweisen',d:'Angriff +3 % für 10 Runden. Ein zweites Mal rät {er} dir nicht.',f(p,c){peMod('atk',.03,10,p.n);peKraenk(p,'Du hast {ihn} vor allen zurechtgewiesen.',18);peSaat('lehrer_f',18,{id:p.obj.pe.id,x:c.x,pn:provsOf(S.player).length,w:2});return'Im Saal wird es still.';}}]});
G('lehrer_f1',{b:'ev_talent',folge:1,saat:'lehrer_f',start(p,c){return c.w===0&&!(alive(c.x)&&atWar(S.player,c.x))?{x:c.x}:null;},
  t:'Ein ruhiger Morgen',s:'Mit {x} ist Ruhe, seit du auf {n} gehört hast. Heute bringt {er} einen jungen Mann mit, kaum zwanzig. „Den hättest du sonst nie kennengelernt“, sagt {er}.',
  o:[{l:'Den jungen Mann an den Hof nehmen',d:'Forschung +4 % für 12 Runden.',f(p){peMod('rp',.04,12,p.n);peGut(p,'Du hast den jungen Mann behalten, den {er} dir gebracht hat.',10,true);return'Er schreibt schon mit.';}},
    {l:'Ihn nach Hause schicken, solange er eines hat',d:'Ordnung +0,5 für 10 Runden.',f(p){peMod('order',.5,10,p.n);peMerk(p,'Du hast einen jungen Mann nach Hause geschickt statt in den Krieg.',1);return`${p.n} lächelt.`;}},
    {l:'Den Alten fragen, was er selbst braucht',p:50,d:'Zum ersten Mal fragt ihn das jemand. {Er} steht fest zu dir.',f(p){peGut(p,'Du hast {ihn} gefragt, was {er} braucht.',30,true);return'Einen Stuhl am Fenster, sagt er.';}}]});
G('lehrer_f2',{b:'ev_krank',folge:1,saat:'lehrer_f',start(p,c){return c.w>0&&provsOf(S.player).length<=c.pn?{x:c.x}:null;},
  t:'Die Liste',s:'{n} hatte dir vom Krieg mit {x} abgeraten. Heute legt {er} dir eine Liste hin. Darauf stehen nur Namen. {Er} sagt nichts dazu, und du kennst mehr davon, als dir lieb ist.',
  o:[{l:'Die Familien versorgen',p:110,d:'Ordnung +1 für 10 Runden. {n} faltet die Liste zusammen.',f(p){peMod('order',1,10,p.n);peGut(p,'Du hast die Familien auf {seiner} Liste versorgt.',25,true);return'Es dauert drei Tage.';}},
    {l:'Die Namen vor dem Volk verlesen lassen',d:'Ordnung −0,5 für 5 Runden, dafür glaubt man dir wieder: Ruf +4.',f(p){peMod('order',-.5,5,p.n);KE_FX.ruf(S.player,{},4,0,p.n);peMerk(p,'Du hast die Namen laut verlesen lassen.',1);peLoy(p,10);return'Niemand geht vor dem letzten Namen.';}},
    {l:'Die Liste wegschließen',d:'{Er} hat eine Abschrift.',f(p){peKraenk(p,'Du hast {seine} Liste weggeschlossen.',14);return'Der Schlüssel dreht sich schwer.';}}]});
G('lehrer_f3',{b:'ev_gelehrte',folge:1,saat:'lehrer_f',start(p,c){return c.w>0&&provsOf(S.player).length>c.pn?{x:c.x}:null;},
  t:'Der Alte irrt sich',s:'{n} hatte dir vom Krieg mit {x} abgeraten. Nun misst {er} mit dem Daumen auf der Karte nach, was seitdem dazugekommen ist. „Ich habe mich geirrt“, sagt {er}. „Frag mich trotzdem wieder.“',
  o:[{l:'Ihm den Platz neben dir lassen',d:'Ordnung +0,5 für 10 Runden. {Er} steht fest zu dir.',f(p){peMod('order',.5,10,p.n);peGut(p,'Du hast {ihm} einen Irrtum verziehen.',25,true);return'Der Stuhl bleibt, wo er ist.';}},
    {l:'Ihn in Ehren ausruhen lassen',d:'{Er} nimmt Abschied. Das Amt wird frei.',f(p){peMerk(p,'Zuletzt gab {er} zu, sich geirrt zu haben.',4);peRaus(p,'ehre');return`${p.n} geht langsam hinaus.`;}},
    {l:'Lachen und weiterziehen',d:'Angriff +3 % für 8 Runden. {Er} lacht nicht mit.',f(p){peMod('atk',.03,8,p.n);peKraenk(p,'Du hast über {seinen} Irrtum gelacht.',10);return'Der Daumen liegt noch auf der Karte.';}}]});

/* ---------- Zwei verfeinden sich ---------- */
G('streit',{b:'bruch',start(p){if(p.rolle==='fam')return null;const L=peListe().filter(x=>x.obj!==p.obj&&x.rolle!=='fam'&&!x.obj.pe.ab&&x.obj.pe.st!=='rival'),R=['gen','off','gov'];if(p.obj.pe.st==='rival'||p.obj.pe.fe)return null;
   const m=L.find(x=>!x.obj.pe.fe&&R.indexOf(x.rolle)>=R.indexOf(p.rolle)&&(p.rolle!=='gen'||x.rolle!=='gov'||x.ort!==PROV_DEF[p.ort.p].reg||1));if(!m||S.turn-p.obj.pe.seit<6)return null;return{mid:m.obj.pe.id,m:m.n,art:p.rolle+m.rolle};},
  t:'Zwei, die sich nicht grüßen',s:c=>'{n} und {m} gehen einander aus dem Weg. '+({gengen:'{n} sagt, {m} sei beim letzten Marsch zu spät gekommen. {m} sagt, {n} sei zu früh losgezogen.',genoff:'{n} wartet auf den Sold für {seine} Männer. {m} will zuerst die Listen sehen, und zwar ehrliche.',gengov:'{n} hat in der Provinz von {m} Korn und Vieh genommen. {m} hat genau mitgezählt.',
    offoff:'Beide haben dir am selben Tag das Gegenteil geraten, und beide waren laut.',offgov:'Aus der Provinz von {m} kommen weniger Abgaben, als {n} erwartet. {n} nennt das ein Loch, {m} nennt es ein schlechtes Jahr.',govgov:'Beide beanspruchen dasselbe Tal, und beide haben schon Pfähle gesetzt.'})[c.art]+' Heute stehen beide vor dir und warten.',
  o:[{l:'{n} recht geben',d:'{m} wird sich das merken.',f(p,c){return peUrteil(p,peWer(c.mid));}},{l:'{m} recht geben',d:'{n} wird sich das merken.',f(p,c){const m=peWer(c.mid);return m?peUrteil(m,p):'';}},
    {l:'Beide zum Handschlag zwingen',p:70,d:'Keiner gewinnt, keiner verliert das Gesicht.',f(p,c){const m=peWer(c.mid);for(const[x,y]of[[p,m],[m,p]])if(x&&y){x.obj.pe.fe=y.obj.pe.id;peLoy(x,6);peMerk(x,`Du hast {ihn} mit ${y.n} versöhnt.`,1);}peSaat('streit_c',15,{id:p.obj.pe.id,mid:c.mid});return'Der Händedruck ist kurz.';}}]});
function peUrteil(a,b){if(!a||!b)return'';a.obj.pe.fe=b.obj.pe.id;b.obj.pe.fe=a.obj.pe.id;peLoy(a,12);peMerk(a,`Du hast {ihm} gegen ${b.n} recht gegeben.`,1);peKraenk(b,`Du hast ${a.n} recht gegeben und nicht {ihm}.`,14);peSaat('streit_b',17,{id:b.obj.pe.id,mid:a.obj.pe.id});return`${b.n} geht ohne Gruß.`;}
G('streit_b',{b:'ev_urkunden',folge:1,start(p,c){const m=peWer(c.mid);return m?{mid:c.mid,m:m.n}:null;},
  t:'Drei Zeugen',s:'{n} hat den Streit mit {m} nicht vergessen. Heute bringt {er} drei Zeugen mit. {Er} hatte damals recht, und jeder im Raum weiß noch, wie du entschieden hast.',
  o:[{l:'Dich vor allen berichtigen',d:'{n} steht wieder zu dir. {m} verliert das Gesicht.',f(p,c){const m=peWer(c.mid);peGut(p,'Du hast dich vor allen berichtigt und {ihm} recht gegeben.',25,true);if(m)peKraenk(m,`Du hast {ihn} vor ${p.n} bloßgestellt.`,12);return'Man hört die Leute atmen.';}},
    {l:'Die beiden allein reden lassen',p:40,d:'Es wird laut, aber danach ist es gesagt. Beide bleiben.',f(p,c){const m=peWer(c.mid);peGut(p,'Du hast {ihn} endlich ausreden lassen.',12);if(m)peMerk(m,`{Er} hat sich mit ${p.n} ausgesprochen.`,0);return'Nach einer Stunde kommen sie zusammen heraus.';}},
    {l:'Die Zeugen heimschicken',d:'Ordnung +0,5 für 6 Runden. {n} hat verstanden.',f(p){peMod('order',.5,6,p.n);peKraenk(p,'Du hast {seine} Zeugen weggeschickt.',16,2);return`${p.n} hält ihnen die Tür auf.`;}}]});
PE_ECHO.streit_c={start(p,c){return!!peWer(c.mid);},k:'good',s:'{n} und {m} sitzen neuerdings nebeneinander, wenn du sie rufst. Den Handschlag damals erwähnt keiner von beiden.',c:c=>({m:(peWer(c.mid)||{}).n}),f(p){peMod('order',.5,8,p.n);}};

/* ---------- Der müde Sieger ---------- */
G('muede',{b:'wunsch',ro:['gen'],start(p){const d=p.obj.dd||{};return(d.w||0)+(d.d||0)>=3&&!p.obj.leg?{}:null;},
  t:'Siege ohne Schlaf',s:'{n} hat mehr als eine Schlacht für dich gewonnen. {Er} bittet nicht um Land und nicht um Gold. „Ich höre sie nachts“, sagt {er}. „Gib mir eine Zeit ohne Marsch.“',
  o:[{l:'Ihn schonen',d:'Angriff −3 % für 8 Runden. Das vergisst {er} dir nie.',f(p){peMod('atk',-.03,8,p.n);peGut(p,'Du hast {ihm} Ruhe gegönnt, als {er} nicht mehr schlief.',30,true);peSaat('muede_dank',17,{id:p.obj.pe.id});return`${p.n} schläft bis zum Mittag.`;}},
    {l:'{Ihm} einen guten Arzt schicken',p:80,d:'Der Arzt hört zu. Mehr kann er nicht.',f(p){peLoy(p,12);peMerk(p,'Du hast {ihm} einen Arzt geschickt, als {er} nicht mehr schlief.',1);return'Der Arzt bleibt drei Nächte.';}},
    {l:'Siege fragen nicht nach Schlaf',d:'Angriff +3 % für 8 Runden. {Er} marschiert.',f(p){peMod('atk',.03,8,p.n);peKraenk(p,'Du hast {ihn} weitermarschieren lassen, als {er} um Ruhe bat.',12);peSaat('muede_b',15,{id:p.obj.pe.id});return`${p.n} ruft zum Aufbruch.`;}}]});
PE_ECHO.muede_dank={start(p){return p.rolle==='gen';},k:'good',s:'{n} schläft wieder. Den Männern erzählt {er}, wer {ihm} die Zeit dafür gegeben hat.',f(p){peMod('atk',.03,10,p.n);genXP(p.ort,80);}};
G('muede_b',{b:'ev_feldherr',folge:1,start(p){return p.rolle==='gen'?{}:null;},
  t:'Der Stab auf dem Tisch',s:'{n} hat dich einmal um Ruhe gebeten. Diesmal bittet {er} nicht. {Er} legt dir {seinen} Befehlsstab auf den Tisch und bleibt stehen.',
  o:[{l:'Den Stab annehmen und {ihn} ehren',d:'{Er} geht in Ehren. Das Heer bekommt einen neuen Feldherrn.',f(p){peMerk(p,'Am Ende legte {er} dir selbst den Stab auf den Tisch.',4);peRaus(p,'ehre');return'Die Männer stehen Spalier.';}},
    {l:'{Ihn} umarmen und um ein letztes Jahr bitten',p:90,d:'{Er} bleibt, für dich.',f(p){peGut(p,'Du hast {ihn} um ein letztes Jahr gebeten.',20);return`${p.n} nimmt den Stab zurück.`;}},
    {l:'{Ihm} den Stab wortlos zurückgeben',d:'{Er} gehorcht. Mehr nicht.',f(p){peKraenk(p,'Du hast {ihm} den Stab wortlos zurückgegeben.',20,2);return'Draußen packen die Männer.';}}]});

/* ---------- Der Statthalter und der volle Speicher ---------- */
G('korn',{b:'ev_ernte',ro:['gov'],start(p){return S.turn-(p.obj.since==null?S.turn:p.obj.since)>=8?{reg:p.ort}:null;},
  t:'Das verteilte Korn',s:'In {reg} war dein Speicher voll, und die Dörfer waren leer. {n} hat ihn geöffnet und alles verteilt. In deinem Namen, sagt {er}. Die Leute nennen {seinen}.',
  o:[{l:'Es nachträglich befehlen',d:'Steuern −3 % für 8 Runden, Ordnung +1 für 8 Runden.',f(p){peMod('tax',-.03,8,p.n);peMod('order',1,8,p.n);peGut(p,'Du hast das verteilte Korn zu deinem Befehl gemacht.',15,true);peSaat('korn_dank',16,{id:p.obj.pe.id,reg:p.ort});return'Der Befehl trägt das Datum von gestern.';}},
    {l:'Den Wert zurückfordern',d:()=>`${pk2Gold(80)} Gold kommen zurück, dazu Unruhe +1 in {ort}.`,f(p){S.fac[S.player].gold+=pk2Gold(80);const pi=peOrt(p);if(pi!=null)xUnrest(pi,1,p.n);peKraenk(p,'Du hast {ihn} für verteiltes Korn zahlen lassen.',15);return'Die Kasse stimmt wieder.';}},
    {l:'{Ihm} leise danken',d:'Beim nächsten Mal fragt {er} wieder nicht.',f(p){peLoy(p,8);peMerk(p,'Du hast {ihm} für das Korn leise gedankt.',1);peSaat('korn_b',15,{id:p.obj.pe.id,reg:p.ort});return`${p.n} versteht.`;}}]});
PE_ECHO.korn_dank={start(p,c){return p.rolle==='gov'&&p.ort===c.reg;},k:'good',s:'Aus {reg} kommen Wagen, die niemand angefordert hat. Die Dörfer geben das Korn von damals zurück, mit etwas darüber.',f(){S.fac[S.player].gold+=pk2Gold(60);}};
G('korn_b',{b:'ev_ernte',folge:1,start(p,c){return p.rolle==='gov'&&p.ort===c.reg?{reg:c.reg}:null;},
  t:'Ein Speicher mit einem Tor',s:'{n} baut in {ort} einen neuen Speicher, mit dicken Mauern und einem einzigen Tor. Für schlechte Jahre, lässt {er} ausrichten. Den Schlüssel erwähnt {er} nicht.',
  o:[{l:'Dein Zeichen über das Tor setzen',p:60,d:'Alle wissen, wem das Korn gehört. {Er} auch, und {er} nimmt es gut auf.',f(p){peGut(p,'Du hast dein Zeichen über {seinen} Speicher gesetzt.',14);peMod('order',.5,8,p.n);return'Der Steinmetz ist schnell.';}},
    {l:'Den Schlüssel verlangen',d:'Steuern +3 % für 10 Runden. {Er} schickt ihn ohne Brief.',f(p){peMod('tax',.03,10,p.n);peKraenk(p,'Du hast {ihm} den Schlüssel zum Speicher abverlangt.',14);return'Der Schlüssel ist kalt.';}},
    {l:'{Ihm} vertrauen',d:'Es kostet nichts, nur ein wenig Schlaf.',f(p){peMerk(p,'Du hast nicht nach dem Schlüssel gefragt.',1);if(peNaehe(p)>=3)peSaat('korn_dank',14,{id:p.obj.pe.id,reg:p.ort});else peZeichen(p);return'Du fragst nicht nach.';}}]});

/* ---------- Die Frau, die über die Tür entscheidet ---------- */
G('haus',{b:'ev_thron',ro:['fam'],start(p){return p.obj.sex==='f'&&p.obj.age>=18?{verw:relOf(dynOf(S.player),p.obj)}:null;},
  t:'Wer zu dir durchkommt',s:'Wer dich sprechen will, fragt inzwischen zuerst {n}, deine {verw}. {Er} hört zu, sortiert aus und irrt sich selten. Deine Räte nennen das Anmaßung. Die Bittsteller nennen es Glück.',
  o:[{l:'{Ihm} das Siegel anvertrauen',d:'Ordnung +0,5 für 12 Runden. Der Adel murrt.',f(p){peMod('order',.5,12,p.n);KE_FX.adel(S.player,{},-5);peGut(p,'Du hast {ihm} das Siegel anvertraut.',25,true);peSaat('haus_b',15,{id:p.obj.pe.id});return'Das Siegel wechselt die Hand.';}},
    {l:'{Ihm} ein eigenes Haus geben',p:90,d:'Dichter und Gelehrte folgen {ihm}: Kultur +25.',f(p){KE_FX.kul(S.player,{},25);peGut(p,'Du hast {ihm} ein eigenes Haus gegeben.',18,true);return'Am ersten Abend reichen die Stühle nicht.';}},
    {l:'Die Tür selbst öffnen',d:'Der Adel ist zufrieden, {n} nicht.',f(p){KE_FX.adel(S.player,{},4);peKraenk(p,'Du hast {ihm} die Tür aus der Hand genommen.',14);return'Vor der Tür stehen vierzig Leute.';}}]});
PE_ECHO.haus_b={start(p){return peNaehe(p)>=3;},k:'good',s:'{n} hat einen Brief abgefangen, der nicht für dich bestimmt war. Wer ihn schrieb, sagt {er} dir nur ins Ohr.',f(p){const r=peListe().find(x=>x.obj.pe.st==='rival');if(r){r.obj.pe.vz=(r.obj.pe.vz||[]).slice(0,1);r.obj.pe.rsz=null;}peMod('order',.5,8,p.n);}};

/* ---------- Nachfolge ---------- */
G('schueler',{b:'ev_talent',ro:['off'],start(p){return p.obj.pe.a>=57&&!p.obj.pe.sch?{kn:peMannK(24)}:null;},
  t:'Der Platz am Fenster',s:'{n} schreibt langsamer als früher und weiß es. Neben {ihm} sitzt seit Wochen {kn} und schreibt mit. „Frag nicht mich, ob er etwas taugt“, sagt {n}. „Frag ihn.“',
  o:[{l:'{kn} das Amt geben',d:'{n} geht in Ehren. Der Neue ist unerfahren und dir ergeben.',f(p,c){const f=S.player,o=p.ort,alt=p.obj;peMerk(p,`{Seinen} Nachfolger ${c.kn} hat {er} selbst ausgebildet.`,4);peRaus(p,'ehre');S.fac[f].hof[o]=minMigrate({n:c.kn,o,s:Math.max(1,alt.s-1),t:'treu',e:ep(),face:(alt.face+1)%4,age:26});const x=peAlle().find(y=>y.obj===S.fac[f].hof[o]);if(x&&Object.keys(S.pe.L).length<PE_MAX){peNeu(x);x.obj.pe.sch=p.n;x.obj.pe.le=0;peMerk(x,'Du hast {ihm} den Platz am Fenster gegeben.',1);}peFrisch();return`${c.kn} rückt den Stuhl zurecht.`;}},
    {l:'{n} bitten zu bleiben',d:'{Er} bleibt, solange die Hand noch schreibt.',f(p,c){peGut(p,'Du hast {ihn} gebeten zu bleiben.',12);return`${c.kn} schreibt weiter mit.`;}},
    {l:'Keinem von beiden etwas versprechen',d:'Niemand verliert etwas. Niemand freut sich.',f(p){peMerk(p,'Du hast {ihm} zur Nachfolge nichts versprochen.',0);peLoy(p,-6);return'Die Federn kratzen weiter.';}}]});
G('waise',{b:'ev_talent',folge:1,ohne:1,start(p,c){const f=S.player,A=S.armies.filter(a=>a.f===f&&a.units.length&&a.levy==null&&!a.boat&&a.gen&&!a.gen.pe&&!a.gen.fam&&!a.gen.leg).sort((a,b)=>a.gen.lvl-b.gen.lvl||a.units.length-b.units.length)[0];if(!A)return null;return{n:c.n,art:c.art,kn:peMannK(21,c.n),aid:A.id,heer:A.name,sex:'m'};},
  t:'Einer steht am Tor',s:c=>c.art==='verrat'?'Am Tor steht {kn}, der Sohn von {n}. Er weiß, was dieser Name hier bedeutet, und nennt ihn trotzdem zuerst. Er bittet um eine Aufgabe.':c.art==='schlacht'?'Am Tor steht {kn}, der Sohn von {n}, der für dich gefallen ist. Er trägt den Mantel des Vaters, der ihm zu groß ist, und bittet um eine Aufgabe.':'Am Tor steht {kn}, der Sohn von {n}, der dir lange gedient hat. Er trägt den Mantel des Vaters, der ihm zu groß ist, und bittet um eine Aufgabe.',
  o:[{l:'Ihn in Dienst nehmen',d:'{kn} übernimmt {heer}. Er ist jung und will dir etwas beweisen.',f(p,c){const a=getArmy(c.aid);if(!a||!a.gen)return'';const g=newGeneral(S.player);g.n=c.kn;g.lvl=Math.max(2,a.gen.lvl);g.xp=GEN_LV[g.lvl-1]||0;a.gen=g;fhMig(g);g.loy=80;const x=peAlle().find(y=>y.obj===g);if(x&&Object.keys(S.pe.L).length<PE_MAX){peNeu(x);g.pe.son=c.n;g.pe.a=22;peMerk(x,`Du hast {ihn} aufgenommen, ${c.art==='verrat'?'trotz {seines} Namens':'als {er} am Tor stand'}.`,1);}peFrisch();return`${c.kn} verneigt sich zu tief.`;}},
    {l:'Ihm Geld und guten Rat mitgeben',p:50,d:'Man wird davon erzählen: Ruf +3.',f(){KE_FX.ruf(S.player,{},3,0,'Der Mann am Tor');return'Er zählt das Geld nicht nach.';}},
    {l:'Das Tor bleibt zu',d:'Er geht. Irgendwohin.',f(p,c){const x=peFeind(S.player)||keNb(S.player)[0];if(x)peSaat('waise_x',15,{kn:c.kn,x,ohne:1});return'Am Abend ist er fort.';}}]});
PE_ECHO.waise_x={ohne:1,start(p,c){return alive(c.x);},k:'warn',s:'{kn}, den du einst am Tor stehen ließest, dient jetzt {x}. Er erzählt dort gern, wie hoch deine Mauern sind.',f(p,c){relAdd(S.player,c.x,-6,c.kn);}};

/* ---------- Erfüllte und versagte Wünsche kehren als Nachricht wieder ---------- */
const N=(k,s,f,ok)=>{PE_ECHO['w_'+k]={k:'good',start:(p,c)=>!ok||ok(p,c),s,f:f||(()=>{})};};
N('amt','{n} trägt den Rang von damals ohne Aufhebens. Heute hat {er} drei junge Leute mitgebracht, die bei dir lernen wollen.',p=>peMod('rp',.03,10,p.n));
N('kommando','Die Männer, die du {n} anvertraut hast, stehen noch beisammen. Kein anderes Heer übt so früh am Morgen.',p=>peMod('atk',.02,8,p.n));
N('bau','In {ort} ist fertig, was {n} sich gewünscht hat. Am Eingang stehen zwei Namen. Deiner steht oben.',p=>peMod('order',.5,8,p.n));
N('heirat','Im Haus von {n} ist ein Kind geboren. Es trägt einen Namen aus deiner Familie.',p=>peMod('order',.5,6,p.n));
N('ruhe','Bei {ort} geht man wieder ohne Waffen aufs Feld. {n} hat es dir eigens melden lassen.',p=>peMod('order',.5,6,p.n));
N('schuld','{n} hat dir alles zurückgezahlt, auf einmal und ohne Mahnung.',()=>{S.fac[S.player].gold+=pk2Gold(90);});
N('trunk','{n} trinkt seit dem Besuch des Arztes nur noch Wasser. {Er} erzählt es jedem, ob man fragt oder nicht.',p=>{p.obj.pe.mz=S.turn+40;});
PE_ECHO.w_nein={k:'warn',start:p=>peNaehe(p)<=2,s:'{n} hat {seinen} alten Wunsch nie wieder erwähnt. {Er} erwähnt inzwischen überhaupt wenig.',f(p){const q=p.obj.pe;if(!(q.vz||[]).length)q.vz=[S.turn];}};
PE_ECHO.not={k:'good',start:()=>true,s:'{n} hat gehört, wie es steht, und schickt dir ungefragt Gold. {Er} hat nicht vergessen, was du für {ihn} getan hast.',f(p){S.fac[S.player].gold+=pk2Gold(90);}};}

// ---------- Ablauf ----------
const peMeld=id=>(S.pe.used[id]==null||S.turn-S.pe.used[id]>=40)&&!(S.turn-(S.pe.et==null?-99:S.pe.et)<4);
function peEcho(){const P=peS(),f=S.player;let da=false;
  // Hilfe in der Not: wer dir viel verdankt, meldet sich von selbst, einmal
  if(peMeld('not')&&(S.fac[f].gold<0||P.vl!=null&&S.turn-P.vl<3)){const p=peListe().find(x=>x.obj.pe.st==='treu'&&x.obj.pe.erf&&!x.obj.pe.not);if(p){p.obj.pe.not=1;peSag('not',PE_ECHO.not,p,{});da=true;}}
  for(const x of(P.sp||[]).filter(x=>PE_ECHO[x.id]&&x.at<=S.turn)){const E=PE_ECHO[x.id];if(da||!peMeld(x.id)){if(S.turn-x.at>12)P.sp=P.sp.filter(y=>y!==x);continue;}P.sp=P.sp.filter(y=>y!==x);const p=E.ohne?null:peWer(x.c.id);if(!E.ohne&&!p)continue;let ok=false;try{ok=E.start(p,x.c);}catch(e){}if(!ok)continue;peSag(x.id,E,p,Object.assign({},x.c,E.c?E.c(x.c):{}));da=true;}}
function peSag(id,E,p,c){const P=S.pe,s=peFuell(p,E.s,c);P.used[id]=P.et=S.turn;P.en=(P.en||0)+1;E.f(p,c);addLog(s,true,E.k);try{chronAdd('hist',s);}catch(e){}}
// Welche Geschichte ist reif? Erst was wiederkehrt, dann eine neue; dieselbe frühestens nach 60 Runden
function peGWahl(){const P=peS();
  for(const x of(P.sp||[]).filter(x=>!PE_ECHO[x.id]&&x.at<=S.turn).sort((a,b)=>a.at-b.at)){const Z=PE_G.filter(z=>z.folge&&(z.id===x.id||z.saat===x.id));let da=null;
    for(const z of Z){if(P.used[z.id]!=null&&S.turn-P.used[z.id]<40)continue;const p=z.ohne?null:peWer(x.c.id);if(!z.ohne&&(!p||p.obj.pe.ab))continue;let c=null;try{c=z.start(p,x.c);}catch(e){console.warn('Personen',z.id,e);}if(c){da={z,p,c};break;}}
    P.sp=P.sp.filter(y=>y!==x);if(da)return da;}
  return null;}
function peGNeu(){const P=peS(),L=peListe().filter(p=>!p.obj.pe.ab&&p.obj.pe.st!=='rival'&&!(p.rolle==='gen'&&p.obj.pw!=null)).sort((a,b)=>(b.obj.pe.kr||0)-(a.obj.pe.kr||0)),K=[];
  for(const z of PE_G){if(z.folge||P.used[z.id]!=null&&S.turn-P.used[z.id]<60)continue;for(const p of L){if(z.ro&&!z.ro.includes(p.rolle))continue;let c=null;try{c=z.start(p);}catch(e){console.warn('Personen',z.id,e);}if(c){K.push({z,p,c});break;}}}
  if(!K.length)return null;const w=x=>(x.z.id==='prov'?30:0)+(P.used[x.z.id]==null?100:0)+(x.p.obj.pe.kr?40:0)+peHex(x.z.id+S.turn+S.player)%50;return K.sort((a,b)=>w(b)-w(a))[0];}
function peGEreignis(z,p,c0){const c=Object.assign({},c0,{id:p?p.obj.pe.id:null,name:p?p.n:c0.kn}),v=x=>typeof x==='function'?x(c):x,fill=(s,k)=>peFuell(p,v(s),c,k),rang=p?`${peRang(p)} · ${p.n}`:'Ein neuer Name';
  return{id:'pe_'+z.id,img:peBildG(z),pb:z.b,eb:rang,title:()=>fill(z.t,1),text:()=>fill(z.s),opts:z.o.map(o=>{const g=v(o.p)||0,l=fill(o.l,1),d=fill(o.d,1);return{label:l,cost:g?()=>peKost(g):undefined,desc:()=>d,fx:()=>{const m=o.f(p,c);peFrisch();return m;}};})};}
// Bild: das gemalte Bild des Kulturraums, sonst wie bei den Wünschen
function peGemalt(m){const n=belBild('person_'+m)||(['indien'].includes(peGrp(S.player))?'ev_person_'+m+'_orient_m1':null);if(!n||!PKOF[n])return null;const eu=/_(a1|m1|n1|nap)$/.test(n)&&!/(orient|ostasien|indien)/.test(n);return eu&&!['med','nord'].includes(peGrp(S.player))?null:n;}
const peBildG=z=>z.b==='wunsch'||z.b==='bruch'?peBild({k:z.b==='bruch'?'r':'w',key:'amt'}):(['med','nord'].includes(peGrp(S.player))||kulKey(z.b)!==z.b)&&heroImg(z.b,1,false)?z.b:peBild({k:'w',key:z.b==='ev_ernte'?'bau':'amt'});
PKREG.pk_person=['wunsch_a1','wunsch_m1','wunsch_n1','wunsch_nap','wunsch_orient_m1','wunsch_ostasien_m1','bruch_a1','bruch_m1','bruch_nap','bruch_orient_m1','bruch_ostasien_m1','bruch_indien_m1'].map(n=>'ev_person_'+n);
for(const n of PKREG.pk_person)PKOF[n]='pk_person';
setTimeout(()=>{try{pkLoad('pk_person');}catch(e){}},9500);
