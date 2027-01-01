/* ===================== NACHGESCHICHTE DER SCHLACHT (v369, 25.12.): gefangene Feldherren und Heeresruhm =====================
   Nur Folgen, die der Spieler selbst entscheidet; die KI entscheidet still nach einfachen Regeln. Nicht in Geschichten, nicht im Mehrspieler. */
const naOn=()=>!!S&&!S.scen&&!S.mp&&!S.over;
function naPush(k,ctx){(S.naQ=S.naQ||[]).push({k,ctx});}
const gefPreis=g=>Math.round((90+70*g.lvl)*G());
const vorN=n=>String(n).split(' ')[0];
// ---- Reserve: freigekaufte oder angeworbene Feldherren führen das nächste Heer ----
{const _n=newGeneral;newGeneral=function(f){const R=S&&S.genRes&&S.genRes[f];if(R)for(let i=0;i<R.length;i++)if(R[i].e===ep()){const g=R.splice(i,1)[0];return g;}return _n.apply(this,arguments);};}
function genEinsatz(f,g){   // führt sofort das Heer mit dem schwächsten Feldherrn, wenn er besser ist; der alte geht in die Reserve
  const L=S.armies.filter(a=>a.f===f&&a.units.length&&!a.boat).sort((p,q)=>genOf(p).lvl-genOf(q).lvl),a=L.find(x=>!genOf(x).leg&&!genOf(x).fam&&genOf(x).lvl<g.lvl);S.genRes=S.genRes||{};const R=S.genRes[f]=S.genRes[f]||[];
  if(!a){R.push(g);return null;}const alt=a.gen;a.gen=g;if(alt.lvl>1){alt.e=ep();R.push(alt);}return a;}
function genZeuge(g,f){const o={n:g.n,lvl:g.lvl,xp:g.xp,tr:(g.tr||[]).slice(),e:g.e,face:g.face|0};if(g.dd)o.dd=g.dd;if(f)o.von=f;return o;}
// ---- Schlachtausgang beobachten ----
function naVor(L){return L.filter(a=>a&&a.units&&a.units.length&&a.f!=='horde'&&a.f!=='frei').map(a=>({id:a.id,f:a.f,g:genOf(a),n:a.name,r:a.ruhm?Object.assign({},a.ruhm):null,m:armyMen(a),b:a.nameB}));}
function naNach(V,sieger,ort,I){if(!naOn()||!sieger||!alive(sieger))return;const me=S.player;
  for(const v of V){if(v.f===sieger)continue;const a=getArmy(v.id),weg=!a||!a.units.length;
    if(weg&&v.r&&v.r.s>0)zeichenFaellt(v,sieger,ort);
    if(sieger==='horde'||sieger==='frei'||I.tot===v.f||v.g.fam||v.g.leg||!alive(v.f))continue;
    if(I.gef||Math.random()>(weg?.55:.1))continue;I.gef=1;const g=genZeuge(v.g,v.f);if(!weg&&a.gen===v.g)a.gen=newGeneral(a.f);
    if(sieger===me)naPush('gefangen',{g,von:v.f,ort});
    else if(v.f===me){const q=Math.random();if(q<.2){genEinsatz(me,g);addLog(`${g.n} geriet bei ${ort} in Gefangenschaft. ${FACTIONS[sieger].name} lässt ihn ohne Lösegeld ziehen.`,true,'good');relAdd(me,sieger,6,'Feldherr freigelassen');}else naPush('verloren',{g,bei:sieger,ort});}
    else if(Math.random()<.25)relAdd(v.f,sieger,-10,'Feldherr hingerichtet');}}
{const _c=concludeAttack;concludeAttack=function(ctx,win){let V=null,wer=null,ort='';try{if(naOn()){V=naVor([ctx.a,...ctx.defArmies]);const o=S.prov[ctx.ti].owner;wer=win?ctx.a.f:(ctx.defArmies.find(d=>d.units.length)||{}).f||o;ort=PROV_DEF[ctx.ti].city||PROV_DEF[ctx.ti].name;}}catch(e){}
  const res=_c.apply(this,arguments);
  try{if(V){const I={};if(ctx.eschGen&&eschFeldherr)for(let s=0;s<2;s++){const f=eschFeldherr[s];if(f&&!f.lebt)I.tot=s===0?S.player:(ctx.a.f===S.player?res.defF:ctx.a.f);}
    const q=res.att/Math.max(1,res.def);if(win&&ctx.a.units.length)ruhmPlus(ctx.a,1+(q<.95?1:0)+(res.captured&&res.defF!=='frei'?1:0),{ort,er:res.captured,un:q<.95});
    if(!win)for(const d of ctx.defArmies)if(d.units.length)ruhmPlus(d,1+(q>1.05?1:0),{ort,un:q>1.05,ab:1});
    naNach(V,wer,ort,I);}}catch(e){console.warn('Nachgeschichte',e);}return res;};}
{const _a=ambushFolge;ambushFolge=function(x,e,win){let V=null;const ort=PROV_DEF[e.p].name;try{if(naOn())V=naVor([x,e]);}catch(er){}const r=_a.apply(this,arguments);try{if(V){const s=win?x:e;if(s.units.length)ruhmPlus(s,1,{ort,hi:win});naNach(V,s.f,ort,{});}}catch(er){console.warn('Nachgeschichte',er);}return r;};}
// ---- Heeresruhm: drei Stufen, Beiname vom Spieler gewählt, geht mit dem Heer unter ----
const RUHM_AB=[0,4,9,16],RUHM_N=['','Bewährt','Berühmt','Legendär'],RUHM_FX=['','Moral +4, Angriff und Verteidigung +2 %','Moral +8, Angriff und Verteidigung +4 %','Moral +12, Angriff und Verteidigung +6 %'];
const ruhmS=a=>a&&a.ruhm&&naOn()?a.ruhm.s|0:0;
{const _g=genFx;genFx=function(a,k){const v=_g.apply(this,arguments),s=ruhmS(a);return!s?v:k==='mor'?v+4*s:k==='atk'||k==='def'?v+.02*s:v;};}
function beiNamen(a,I){const g=genOf(a),L=[];if(I.un)L.push('die Unbeugsamen','die Todesverächter');if(I.er)L.push('die Mauerbrecher',`die Eroberer von ${I.ort}`);if(I.ab)L.push('die Standhaften',`die Wacht von ${I.ort}`);if(I.hi)L.push('die Schatten');
  if(a.units.filter(u=>u.r==='cav').length>=a.units.length*.45)L.push(ep()>=1?'die Donnerreiter':'die Sturmreiter');if(a.units.filter(u=>u.r==='art').length>=2)L.push('die Donnerer');L.push(`die Sieger von ${I.ort}`,`die Männer des ${vorN(g.n)}`,'die Eisernen','die Grauen','die Wölfe');
  const used=new Set(S.armies.map(x=>x.ruhm&&x.ruhm.n));return[...new Set(L)].filter(n=>!used.has(n)).slice(0,3);}
function ruhmName(a,n){if(!a.nameB)a.nameB=a.name;a.ruhm.n=n;a.name=`${a.nameB} „${n}“`;}
function ruhmPlus(a,v,I){if(!naOn()||a.f==='horde'||a.f==='frei')return;const R=a.ruhm||(a.ruhm={p:0,s:0});R.p+=v;let s=0;for(let k=1;k<4;k++)if(R.p>=RUHM_AB[k])s=k;if(s<=R.s)return;R.s=s;
  if(a.f===S.player){if(s===1)naPush('ruhm',{id:a.id,w:beiNamen(a,I),ort:I.ort});else addLog(`${a.name}: Der Ruf dieses Heeres eilt ihm voraus. Es gilt jetzt als ${RUHM_N[s].toLowerCase()} (${RUHM_FX[s]}).`,true,'good');}
  else if(s===1){ruhmName(a,beiNamen(a,I)[0]);if(knows(a.f)&&atWar(a.f,S.player))addLog(`Man spricht von einem Heer aus ${FACTIONS[a.f].name}: ${a.name}.`,true,'info');}}
function ruhmHtml(a){const R=a.ruhm;if(!naOn()||!R||!R.p)return'';const nx=RUHM_AB[(R.s|0)+1],v0=RUHM_AB[R.s|0];return`<div class="polrow mid"><div class="polh"><span class="pico">⚑</span><b>${R.s?RUHM_N[R.s]+'es Heer':'Heer ohne Namen'}</b><span class="pbar"><i style="width:${nx?Math.round((R.p-v0)/(nx-v0)*100):100}%"></i></span></div><small>${R.s?RUHM_FX[R.s]+'. ':''}${nx?'Siege bringen Ruhm, besonders gegen eine Übermacht.':'Mehr Ruhm kann ein Heer nicht erwerben.'}${R.s?' Geht das Heer unter, ist auch sein Feldzeichen verloren.':''}</small></div>`;}
// Feldzeichen: verloren mit dem Heer, zurückzuholen durch einen Sieg über den Besitzer
function zeichenFaellt(v,sieger,ort){const me=S.player,n=v.n;if(sieger==='horde'||sieger==='frei')return;S.zeichen=(S.zeichen||[]).filter(z=>alive(z.von)&&alive(z.bei)).slice(-11);S.zeichen.push({n,von:v.f,bei:sieger,t:S.turn,ort});
  if(v.f===me){addMod(me,'order',-1,8,'Verlorenes Feldzeichen');addLog(`${n} ist bei ${ort} untergegangen. ${FACTIONS[sieger].name} führt das Feldzeichen als Beute nach Hause (Ordnung −1 für 8 Runden). Ein Sieg über sie kann es zurückbringen.`,true,'bad');try{chronAdd('lost',`${n} vernichtet, das Feldzeichen verloren`);}catch(e){}}
  else if(sieger===me){addMod(me,'order',1,8,'Erbeutetes Feldzeichen');addLog(`${n} ist vernichtet. Das Feldzeichen wird in deiner Hauptstadt gezeigt (Ordnung +1 für 8 Runden).`,true,'good');try{chronAdd('win',`Feldzeichen erbeutet: ${n}`);}catch(e){}}}
{const _n=naNach;naNach=function(V,sieger){const r=_n.apply(this,arguments);try{if(naOn()&&S.zeichen&&sieger===S.player){const me=S.player,vb=new Set(V.map(v=>v.f)),z=S.zeichen.find(q=>q.von===me&&vb.has(q.bei)&&S.turn>q.t);if(z&&Math.random()<.5){S.zeichen.splice(S.zeichen.indexOf(z),1);addMod(me,'order',2,10,'Feldzeichen zurückgeholt');addLog(`Unter der Beute liegt ein altes Tuch: das Feldzeichen von ${z.n}, verloren bei ${z.ort}. Es kehrt heim (Ordnung +2 für 10 Runden).`,true,'good');try{chronAdd('win',`Feldzeichen von ${z.n} zurückgeholt`);}catch(e){}}}}catch(e){}return r;};}
// ---- Spätere Folgen ----
function naRound(){if(!naOn())return;const me=S.player,Q=S.naSpaet||[];S.naSpaet=Q.filter(q=>q.at>S.turn);for(const q of Q)if(q.at<=S.turn&&alive(q.f))naPush(q.k,q);if(S.gefTot)for(const f in S.gefTot)if(S.turn-S.gefTot[f]>30||!alive(f))delete S.gefTot[f];}
function naSpaeter(k,o,a,b){(S.naSpaet=S.naSpaet||[]).push(Object.assign({k,at:S.turn+a+Math.floor(Math.random()*(b-a+1))},o));}
{const _g=grollParts;grollParts=function(f,me){const P=_g.apply(this,arguments);if(S.gefTot&&S.gefTot[f]!=null&&me===S.player&&alive(f))P.push(['Hingerichteter Feldherr',18,'gef']);return P;};}
const treuT=g=>{let h=0;for(const c of g.n)h=(h*31+c.charCodeAt(0))%997;return(h%100)/100;};   // je Mann fest, damit ein zweiter Blick nichts ändert
const NA_EV={
 ruhm:{img:'ev_triumph',eb:'Heer',ok:c=>{const a=getArmy(c.id);return!!a&&a.units.length&&a.ruhm&&!a.ruhm.n;},title:()=>'Ein Heer bekommt einen Namen',text:c=>{const a=getArmy(c.id);return`Nach ${c.ort} sitzen die Männer von ${a.name} am Feuer, und zum ersten Mal reden sie nicht vom Heimweg. Sie wollen einen Namen auf dem Feldzeichen. ${genOf(a).n} fragt, was darauf stehen soll.`;},
  mk:c=>c.w.map((n,i)=>({label:n[0].toUpperCase()+n.slice(1),desc:()=>i===0?`${RUHM_N[1]}es Heer: ${RUHM_FX[1]}. Der Name bleibt, solange das Heer besteht`:'Derselbe Ruhm, ein anderes Wort auf dem Tuch',fx:()=>{const a=getArmy(c.id);if(a){ruhmName(a,n);try{chronAdd('win',`${a.nameB} heißt nun „${n}“`);}catch(e){}}}}))},
 gefangen:{img:'war_frieden',eb:'Nach der Schlacht',ok:c=>alive(c.von),title:c=>`${c.g.n} ist dein Gefangener`,text:c=>`Sie bringen ihn ohne Helm, den Arm in einer Schlinge. ${c.g.lvl>=3?`Den Namen ${c.g.n} kennt jeder deiner Soldaten, und keiner sagt ihn freundlich.`:`Er kämpfte für ${kurzN(c.von)}, bis bei ${c.ort} kein Heer mehr da war, das er führen konnte.`} ${treuT(c.g)<.45?'Er mustert deine Truppen lange, wie jemand, der rechnet.':'Er sieht an dir vorbei, als wärst du nicht im Raum.'}`,
  mk:c=>{const p=Math.max(0,Math.min(gefPreis(c.g),Math.round(S.fac[c.von].gold*.5))),O=[];const f0=FACTIONS[c.von].name;
   O.push({label:'Lösegeld verlangen',desc:()=>p>=glG(40)?`Sein Hof bietet ${p} Gold. Er kehrt zurück und wird wieder gegen dich reiten`:'Sein Hof hat kaum noch Gold. Viel wird nicht kommen',fx:f=>{S.fac[c.von].gold-=p;S.fac[f].gold+=p;gefHeim(c);addLog(`${f0} zahlt ${p} Gold für ${c.g.n}.`,true,'good');}});
   O.push({label:'Freilassen, mit seinem Schwert',desc:()=>'Kein Gold. Ein Mann wie er vergisst so etwas nicht, und sein Hof auch nicht',fx:f=>{gefHeim(c);relAdd(f,c.von,14,'Feldherr freigelassen');trustAdd(f,4,'Ritterlich gegen Gefangene');naSpaeter('schuld',{f:c.von,g:c.g},6,12);}});
   O.push({label:'Ihm ein Kommando anbieten',desc:()=>`Stufe ${c.g.lvl}: ${c.g.tr.map(t=>GEN_TRAITS[t]?GEN_TRAITS[t].n:'').filter(Boolean).join(', ')||'ohne besondere Gabe'}. Er kann ablehnen, und sein alter Herr wird toben`,fx:f=>{relAdd(f,c.von,-12,'Feldherr abgeworben');if(treuT(c.g)<.45){const a=genEinsatz(f,Object.assign({},c.g,{von:undefined,fremd:c.von}));addLog(`${c.g.n} tritt in deinen Dienst${a?` und führt ${a.name}`:' und wartet auf ein Heer'}.`,true,'good');naSpaeter('heimruf',{f:c.von,g:c.g},7,14);}else{addLog(`${c.g.n} lehnt ab. „Ich habe schon einen Herrn.“ Ein paar Tage später ist er verschwunden, mit einem deiner besten Pferde.`,true,'bad');gefHeim(c);}}});
   O.push({label:'Hinrichten',desc:()=>'Deine Soldaten jubeln: Angriff +5 % für 6 Runden. Sein Volk wird es dir nie verzeihen, andere Höfe trauen dir weniger',fx:f=>{addMod(f,'atk',.05,6,'Der Feldherr des Feindes ist tot');relAdd(f,c.von,-30,'Feldherr hingerichtet');trustAdd(f,-8,'Hinrichtung eines Gefangenen');(S.gefTot=S.gefTot||{})[c.von]=S.turn;naSpaeter('raecher',{f:c.von,g:c.g},4,9);}});return O;}},
 verloren:{img:'ev_lost',eb:'Nach der Schlacht',ok:c=>alive(c.bei),title:c=>`${c.g.n} ist gefangen`,text:c=>`Ein Bote von ${FACTIONS[c.bei].name}, sehr höflich. ${c.g.n} lebe, er esse gut, und er habe nach dir gefragt. Dann nennt er eine Zahl.`,
  mk:c=>{const p=gefPreis(c.g);return[{label:'Zahlen',cost:()=>p,desc:()=>`${c.g.n} (Stufe ${c.g.lvl}) kommt nach Hause und übernimmt wieder ein Heer`,fx:f=>{S.fac[c.bei].gold+=p;const a=genEinsatz(f,c.g);addLog(`${c.g.n} ist frei${a?` und führt nun ${a.name}`:' und wartet auf ein neues Heer'}.`,true,'good');}},
   {label:'Handeln',cost:()=>Math.round(p*.5),desc:()=>'Die Hälfte bieten. Vielleicht genügt es, vielleicht beleidigt es sie',fx:f=>{S.fac[c.bei].gold+=Math.round(p*.5);if(Math.random()<.55){genEinsatz(f,c.g);addLog(`Sie nehmen das halbe Lösegeld. ${c.g.n} ist frei.`,true,'good');}else{addLog(`Sie behalten das Gold und ${c.g.n} dazu.`,true,'bad');relAdd(f,c.bei,-8,'Streit um Lösegeld');}}},
   {label:'Nicht verhandeln',desc:()=>'Er kennt das Spiel. Seine Männer weniger: Ordnung −1 für 5 Runden',fx:f=>{addMod(f,'order',-1,5,'Feldherr aufgegeben');if(Math.random()<.4){addLog(`${FACTIONS[c.bei].name} lässt ${c.g.n} hinrichten.`,true,'bad');relAdd(f,c.bei,-20,'Feldherr hingerichtet');}else addLog(`${c.g.n} bleibt in Gefangenschaft. Man hört nichts mehr von ihm.`,true,'bad');}}];}},
 schuld:{img:'ev_urkunden',eb:'Eine alte Schuld',ok:c=>alive(c.f),title:c=>`Ein Brief von ${c.g.n}`,text:c=>`Du hast ihn einst mit seinem Schwert nach Hause geschickt. ${atWar(S.player,c.f)?`„Mein Hof ist des Krieges müde“, schreibt er, „und ich habe laut gesagt, wem ich mein Leben verdanke. Jetzt wäre ein guter Moment.“`:`„Ich sitze inzwischen im Rat von ${FACTIONS[c.f].name}“, schreibt er. „Man fragt mich dort nach dir. Was soll ich sagen?“`}`,
  mk:c=>atWar(S.player,c.f)?[{label:'Frieden anbieten',desc:()=>'Er wird für dich sprechen. Ganz sicher ist es nicht',fx:f=>{if(Math.random()<.75)makePeace(f,c.f);else addLog(`${FACTIONS[c.f].name} lehnt ab, trotz ${c.g.n}.`,true,'info');}},{label:'Fragen, wo ihre Heere stehen',desc:()=>'Das würde ihn die Ehre kosten',fx:f=>{addLog(`${c.g.n} antwortet nicht. Es war sein letzter Brief.`,true,'info');relAdd(f,c.f,-6,'Zumutung');}},{label:'Ihm danken, mehr nicht',desc:()=>'Der Krieg geht weiter, aber die Achtung bleibt',fx:f=>{relAdd(f,c.f,8,'Achtung unter Feinden');}}]
   :[{label:'Dass wir Freunde sein könnten',desc:()=>'Die Beziehung bessert sich deutlich',fx:f=>{relAdd(f,c.f,18,`${c.g.n} spricht für dich`);}},{label:'Dass wir Handel wollen',desc:()=>dip(S.player,c.f).trade?'Der Handel läuft schon, man legt etwas drauf':'Ein Handelsabkommen',fx:f=>{if(!dip(f,c.f).trade)try{setTrade(f,c.f,true);}catch(e){}relAdd(f,c.f,6,`${c.g.n} spricht für dich`);}},{label:'Die Wahrheit',desc:()=>'Man hält dein Wort danach für verlässlicher',fx:f=>{trustAdd(f,6,'Offenes Wort');}}]},
 heimruf:{img:'ev_verschwoerung',eb:'Der Überläufer',ok:c=>alive(c.f)&&S.armies.some(a=>a.f===S.player&&a.gen&&a.gen.n===c.g.n),title:c=>`Post für ${c.g.n}`,text:c=>`Deine Leute haben einen Brief abgefangen. ${FACTIONS[c.f].name} verspricht ${c.g.n} Vergebung, sein altes Haus und einen Titel, wenn er heimkehrt. Am besten nicht allein. Der Brief ist geöffnet. Er weiß nicht, dass du ihn kennst.`,
  opts:[{label:'Ihm den Brief geben und ihn wählen lassen',desc:()=>'Vertrauen gegen Vertrauen. Viele Männer bleiben, wenn man sie nicht hält',fx:(f,c)=>{const a=S.armies.find(x=>x.f===f&&x.gen&&x.gen.n===c.g.n);if(Math.random()<.7){a.gen.tr=[...new Set([...(a.gen.tr||[]),'beliebt'])];addLog(`${c.g.n} liest, lacht und wirft den Brief ins Feuer. Seine Männer erzählen es weiter.`,true,'good');}else{a.gen=newGeneral(f);gefHeim({g:c.g,von:c.f});addLog(`Am Morgen ist das Zelt von ${c.g.n} leer.`,true,'bad');}}},
   {label:'Sein Haus hier größer machen als das alte',cost:()=>glG(160),desc:()=>'Er bleibt',fx:(f,c)=>{addLog(`${c.g.n} bekommt Land und Titel. Von einem Brief war nie die Rede.`,true,'good');}},
   {label:'Ihn ablösen',desc:()=>'Sicher ist sicher. Du verlierst einen guten Mann',fx:(f,c)=>{const a=S.armies.find(x=>x.f===f&&x.gen&&x.gen.n===c.g.n);a.gen=newGeneral(f);addLog(`${c.g.n} verliert sein Kommando. ${a.gen.n} übernimmt ${a.name}.`,true,'info');}}]},
 raecher:{img:'ev_feldherr',eb:'Blutschuld',ok:c=>alive(c.f)&&S.armies.some(a=>a.f===c.f&&a.units.length),title:c=>`Der Bruder des ${vorN(c.g.n)}`,text:c=>`${FACTIONS[c.f].name} hat einen neuen Feldherrn. Er trägt den Namen des Mannes, den du hinrichten ließest, und dessen Mantel. Er hat geschworen, ihn erst abzulegen, wenn er dir gegenübersteht.`,
  opts:[{label:'Soll er kommen',desc:()=>'Er führt nun ihr stärkstes Heer',fx:(f,c)=>raecherKommt(c,3)},
   {label:'Der Familie ein Blutgeld schicken',cost:()=>glG(220),desc:()=>'Es bringt niemanden zurück. Aber es nimmt dem Schwur die Kraft',fx:(f,c)=>{relAdd(f,c.f,15,'Blutgeld gezahlt');if(S.gefTot)delete S.gefTot[c.f];}},
   {label:'Die Grenze besetzen lassen',desc:()=>'Deine Garnisonen gegen dieses Reich wachsen um 2, er kommt trotzdem',fx:(f,c)=>{raecherKommt(c,2);for(const pi of provsOf(f))if([...ADJ[pi]].some(n=>S.prov[n].owner===c.f))S.prov[pi].gar=Math.min(garMax(pi),S.prov[pi].gar+2);}}]}};
function raecherKommt(c,l){const a=S.armies.filter(x=>x.f===c.f&&x.units.length).sort((p,q)=>armyPower(q)-armyPower(p))[0];if(!a)return;const t=String(c.g.n).split(' ').slice(1).join(' ');let v=null;for(let i=0;i<6;i++){v=cGiven(c.f,'m');if(v&&vorN(v)!==vorN(c.g.n))break;}
  a.gen={n:(vorN(v||'Alexander')+' '+t).trim(),lvl:Math.min(5,Math.max(l,c.g.lvl)),xp:GEN_LV[Math.min(5,Math.max(l,c.g.lvl))-1]||0,tr:['tapfer'],e:ep(),face:c.g.face|0};addLog(`${a.gen.n} führt nun ${a.name} von ${FACTIONS[c.f].name}.`,true,'bad');}
function gefHeim(c){const g=Object.assign({},c.g);delete g.von;(S.genRes=S.genRes||{});(S.genRes[c.von]=S.genRes[c.von]||[]).push(g);}
function naEvents(){const out=[];if(!S.naQ||!S.naQ.length)return out;for(const x of S.naQ.splice(0)){const E=NA_EV[x.k];if(!E)continue;try{const c=x.ctx;if(E.ok&&!E.ok(c))continue;const O=(E.mk?E.mk(c):E.opts).map(o=>({label:o.label,desc:()=>o.desc(c),cost:o.cost,fx:f=>o.fx(f,c)}));
  out.push({E:{id:'na_'+x.k,img:E.img,eb:E.eb,title:()=>E.title(c),text:()=>E.text(c),opts:O},ctx:{}});}catch(e){console.warn('Nachgeschichte',x.k,e);}}return out;}
function naZeigen(next){const L=naOn()?naEvents():[];const go=()=>{const x=L.shift();if(!x){next&&next();return;}showEvent(x.E,x.ctx,go);};go();}
{const _s=showBattle;showBattle=function(res,cb){return _s.call(this,res,()=>naZeigen(cb||afterAction));};}

function kirHtml(f){const F=S.fac[f];let h='';
  if(kirOn(f)){const p=pietyOf(f),P=kirParts(f),v=P.reduce((s,x)=>s+x[1],0);
    h+=`<h3>Kirche</h3><div class="polrow ${p>=75?'good':p<=20?'bad':'mid'}"><div class="polh"><span class="pico">✝</span><b>Gunst der Kirche</b><span class="pbar"><i style="width:${p}%"></i></span><b class="num">${Math.round(p)}</b></div><small>${papal(f)?'Du hältst Rom und bist der Heilige Stuhl. ':''}${P.map(x=>`${x[0]} ${fmtNum(x[1])}`).join(' · ')} · je Runde ${fmtNum(Math.round(v*10)/10)}</small></div>
    <p class="note">Ab 75: Ordnung +1 in katholischen Orten. Bei 0 verhängt der Papst den Bann: Ordnung −2 in katholischen Orten, alle katholischen Reiche −20 Beziehung und haben einen Kriegsgrund.</p>`;
    h+=papstHtml(f);
    if(banned(f))h+=`<p class="dmsg no">Du stehst unter dem Kirchenbann (noch ${F.bann-S.turn} Runden).</p><button class="btn" data-kir="penance"${F.gold>=penanceCost()?'':' disabled'}>Bußgang nach Rom · ${penanceCost()} Gold</button>`;
    h+=`<div class="row" style="margin:8px 0"><button class="btn${F.tithe?' primary':''}" data-kir="tithe">${F.tithe?'Zehnt an Rom zahlen: an':'Zehnt an Rom zahlen: aus'}</button><small class="muted"> 5 % der Steuern (${Math.round(income(f).tax*0.05)} Gold je Runde), Gunst +1,5 je Runde</small></div>`;
    const C=S.crusade;if(C)h+=`<div class="siegebox">⚔ Kreuzzug gegen ${esc(FACTIONS[C.foe].name)} · Ziel ${esc(PROV_DEF[C.ti].city||PROV_DEF[C.ti].name)} · noch ${Math.max(0,C.until-S.turn)} Runden · Teilnehmer: ${Object.keys(C.mem).map(x=>esc(FACTIONS[x].name)).join(', ')||'noch keine'}<small>${C.mem[f]?'Du kämpfst mit: Angriff gegen das Ziel +15 %.':`<button class="btn" data-kir="cross"${!banned(f)&&F.gold>=crCost()?'':' disabled'}>Das Kreuz nehmen · ${crCost()} Gold</button>`}</small></div>`;
    else h+=`<p class="note">Im Mittelalter ruft der Papst von Zeit zu Zeit zum Kreuzzug.</p>`;
    const T=rivals(f).filter(x=>alive(x)&&kirOn(x)&&knows(x));if(T.length)h+=`<h3>Bann beantragen</h3><div class="list">${T.map(x=>{const c=canBann(f,x);return`<div class="rcard"><b><span class="crest" style="${cst(x)}"></span> ${esc(FACTIONS[x].name)} · Kirchengunst ${Math.round(pietyOf(x))}${banned(x)?' · gebannt':''}</b><small>${c.ok?`Kostet ${c.cost} Gunst. Danach Kriegsgrund für alle katholischen Reiche.`:esc(c.why)}</small><button class="btn" data-kir="bann" data-x="${x}"${c.ok?'':' disabled'}>Bann beantragen</button></div>`;}).join('')}</div>`;}
  h=konfHtml()+h;
  if(!kirOn(f)&&!headOn(f)&&KATH(facRel(f)))h+=`<h3>Kirche</h3><p class="note">Die Macht der Kirche (Gunst, Bann, Kreuzzüge, Inquisition) wirkt für katholische Reiche im Mittelalter und in der Frühen Neuzeit. Orthodoxe Reiche haben den Patriarchen, Muslime ab dem Mittelalter den Kalifen, die Tewahedo-Kirche den Abuna. Dein Glaube: ${esc(relName(facRel(f)))}.</p>`;
  // Ritterorden
  if(ordenOn(f)||((ep()===2||ep()===3)&&['christ','ortho'].includes(facRel(f)))){h+=`<h3>Ritterorden</h3>`;if(ordenOn(f)){const O=F.orden;h+=`<p class="note"><b>${esc(O.n)}</b> mit Sitz in ${esc(PROV_DEF[O.pi].city)}: Garnison dort +30 %, Angriff gegen Andersgläubige +10 %, Gunst der Kirche +0,5 je Runde. Unterhalt ${ordenUpk(f)} Gold je Runde.</p>`;}
  else{const B=provsOf(f).filter(pi=>pKind(pi)==='burg'),ok=B.filter(pi=>ordenOk(f,pi).ok);const w=B.length?ordenOk(f,B[0]).why:'Braucht eine Burg';
    h+=`<p class="note">Ein christliches Reich kann im Mittelalter und in der Frühen Neuzeit einen Ritterorden in einer Burg gründen (${ordenCost()} Gold).</p>`+(ok.length?`<div class="list">${ok.slice(0,6).map(pi=>`<button class="arow" data-kir="orden" data-x="${pi}"><span class="nm"><b>Orden in ${esc(PROV_DEF[pi].city)} gründen</b><small>${esc(PROV_DEF[pi].name)} · ${ordenCost()} Gold</small></span></button>`).join('')}</div>`:`<p class="note muted">${esc(w||'Nicht möglich')}</p>`);}}
  // Lehen
  if(((ep()<1&&!satrapOf(f))||ep()>3)&&!fiefsOf(f).length){}else{h+=`<h3>${satrapOf(f)?'Satrapien':'Lehen'} ${fiefsOf(f).length} / ${fiefMax(f)}</h3>`;}if(((ep()<1&&!satrapOf(f))||ep()>3)&&!fiefsOf(f).length){}else if((ep()<1&&!satrapOf(f))||ep()>3)h+=`<p class="note">Lehen gibt es von der Völkerwanderung bis zur Frühen Neuzeit.</p>`;
  else{const L=fiefsOf(f);h+=`<p class="note">Vergib Orte im Ortsblatt an Adlige: Steuern dort −40 %, Garnison +50 %, Ordnung +1, der Adel wird zufriedener. Ist der Adel sehr unzufrieden, verweigern Lehnsleute die Gefolgschaft.</p>`+(L.length?`<div class="list">${L.map(pi=>`<button class="arow" data-goprov2="${pi}"><span class="nm"><b>${esc(PROV_DEF[pi].name)}</b><small>Lehnsmann ${esc(S.prov[pi].fief.n)} seit ${S.turn-S.prov[pi].fief.t} Runden</small></span></button>`).join('')}</div>`:'');}
  return h;}
// Heiratsallianzen und Erbansprüche: gehört zur Familie (früher im Glaubensreiter)
function claimsHtml(f){const F=S.fac[f];let h='';
  // Ansprüche
  const cl=Object.keys(F.claims||{}).filter(g=>F.claims[g]>S.turn&&alive(g));const ties=rivals(f).filter(x=>alive(x)&&x!=='horde'&&dip(f,x).wed!=null&&S.turn-dip(f,x).wed<=40);
  h+=`<h3>Heiratsallianzen und Erbansprüche</h3><p class="note">Heiratet dein Herrscher in ein anderes Haus (Hof → Familie), entsteht für 40 Runden eine Verbindung. Stirbt das andere Haus ohne Erben, erhebst du Anspruch: ein Kriegsgrund für 30 Runden. Ist das Reich klein und dir wohlgesinnt, kann es dir sogar ganz zufallen.</p>`+
    (ties.length?`<p class="note">Verschwägert mit: ${ties.map(x=>esc(FACTIONS[x].name)).join(', ')}.</p>`:'')+(cl.length?`<p class="note"><b>Ansprüche:</b> ${cl.map(g=>`${esc(FACTIONS[g].name)} (noch ${F.claims[g]-S.turn} Runden)`).join(', ')}</p>`:'');
  return h;}
function kirAct(k,x){const f=S.player;if(k==='tithe')S.fac[f].tithe=!S.fac[f].tithe;else if(k==='penance')penance(f);else if(k==='cross'){if(crJoin(f))addLog('Du nimmst das Kreuz.',true,'good');}
  else if(k==='bann')askBann(f,x);else if(k==='orden')foundOrden(f,+x);
  else if(k==='hdon')S.fac[f].hdon=!S.fac[f].hdon;else if(k==='hpen')hPenance(f);else if(k==='hwar'){if(declareHolyWar(f,x))AUDIO.sfx('horn');}AUDIO.sfx('click');}

// ===== Kapitel Wirtschaft: Handelskompanien, Aktien, Staatsbankrott =====
const COMP_SH=20,COMP_N={default:['Ostindien-Kompanie','Levante-Kompanie','Westindien-Kompanie','Afrika-Kompanie','Moskowiter-Kompanie','Guinea-Kompanie']};
// Goldkarawanen: Gold aus dem Sahel erreicht über die Sahara die Häfen am Mittelmeer
const SAHEL_GOLD=['ghana','mali_k','timbuktu','gao','takrur','audaghost','bono'],GOLD_N=new Set(['africa','maur','aegypten','sahara','levante']);
function goldCaravan(f){if(!addonOn('af')||!S||ep()<1)return 0;const g=SAHEL_GOLD.filter(id=>PI[id]!=null&&S.prov[PI[id]].owner===f&&isAct(PI[id])).length;if(!g)return 0;
  const own=provsOf(f).some(pi=>GOLD_N.has(PROV_DEF[pi].reg));const parts=rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war'&&provsOf(x).some(pi=>GOLD_N.has(PROV_DEF[pi].reg))).length;
  const outlets=(own?1:0)+Math.min(2,parts);return outlets?Math.round(7*EPOCH_INC[ep()]*g*Math.min(2,outlets)*(S.fac[f].gkT>S.turn?2:1)):0;}

function compsOn(){return addonOn('wi')&&ep()>=3;}
function compsAll(){return S.comps||(S.comps=[]);}
function compOf(f){return compsAll().find(c=>c.f===f&&alive(f))||null;}
function compCost(){return Math.round(500*G());}
function boerseLv(f){return Math.max(0,...provsOf(f).map(pi=>S.prov[pi].b.boerse||0));}
function canFoundComp(f){if(!compsOn())return{ok:false,why:'Ab der Frühen Neuzeit mit dem Kapitel Wirtschaft'};if(compOf(f))return{ok:false,why:'Dein Reich hat schon eine Kompanie'};
  {const L=provsOf(f);if(!L.some(pi=>S.prov[pi].b.port>0)||!L.some(pi=>S.prov[pi].b.kontor>0||S.prov[pi].b.bank>0||(S.prov[pi].b.market||0)>=2))return{ok:false,why:'Braucht einen Hafen und Handelskontor, Bank oder Markt II'};}if(S.fac[f].gold<compCost())return{ok:false,why:'Zu wenig Gold'};return{ok:true};}
function foundComp(f){if(!canFoundComp(f).ok)return false;S.fac[f].gold-=compCost();const used=new Set(compsAll().map(c=>c.n));const n=COMP_N.default.find(x=>!used.has(x))||('Kompanie von '+FACTIONS[f].name);
  const c={id:(S.compId=(S.compId||0)+1),f,n,t0:S.turn,prof:[],sh:{[f]:10}};compsAll().push(c);addLog(`${FACTIONS[f].name} gründet die ${n}.`,f===S.player||knows(f),f===S.player?'good':'info');if(f===S.player)try{chronAdd('hist',`Gründung der ${n}`);}catch(e){}return true;}
function compBase(f){const parts=rivals(f).filter(x=>dip(f,x).trade&&dip(f,x).st!=='war');let sea=0;for(const x of parts){try{if(routeInfo(f,x).sea)sea++;}catch(e){}}
  const c0=capitalOf(f),th=c0!=null?PCENTER[c0].th:0,over=provsOf(f).filter(pi=>PCENTER[pi].th!==th).length,posts=postsOf(f).length;return{sea,over,posts,v:sea+3*over+2*posts};}
function compProfit(c,avg){const B=compBase(c.f);let p=2.5*EPOCH_INC[ep()]*B.v*(1+0.1*boerseLv(c.f))*(avg?1:rnd(0.7,1.3));const bl=provsOf(c.f).filter(pi=>S.prov[pi].b.port>0&&blockaded(pi)).length;if(bl)p*=0.5;return Math.max(0,p);}
function compAvg(c){const L=c.prof.slice(-6);return L.length?L.reduce((s,x)=>s+x,0)/L.length:compProfit(c,true);}
function compPrice(c){return Math.max(Math.round(20*G()),Math.round(compAvg(c)*0.6/COMP_SH*10));}
function compFree(c){return COMP_SH-Object.values(c.sh).reduce((s,x)=>s+x,0);}
function compFee(f){return boerseLv(f)>0?1:1.2;}
function canBuyShare(f,c){if(!compsOn())return{ok:false,why:'Kapitel Wirtschaft ist aus'};if(c.f!==f&&!(dip(f,c.f).trade&&dip(f,c.f).st!=='war'))return{ok:false,why:'Braucht ein Handelsabkommen'};if(compFree(c)<=0)return{ok:false,why:'Keine Anteile frei'};
  const pr=Math.round(compPrice(c)*compFee(f));if(S.fac[f].gold<pr)return{ok:false,why:'Zu wenig Gold'};return{ok:true,cost:pr};}
function buyShare(f,c){const k=canBuyShare(f,c);if(!k.ok)return false;S.fac[f].gold-=k.cost;c.sh[f]=(c.sh[f]||0)+1;if(c.f!==f)S.fac[c.f].gold+=Math.round(k.cost*0.5);return true;}
function sellShare(f,c){if(!(c.sh[f]>0)||(c.f===f&&c.sh[f]<=1))return false;const pr=Math.round(compPrice(c)*0.95);c.sh[f]--;S.fac[f].gold+=pr;return true;}
function compIncome(f){return(S.compInc&&S.compInc[f])||0;}
function compRound(){S.comps=S.comps||[];const inc={};S.comps=S.comps.filter(c=>alive(c.f));
  for(const c of S.comps){let p=compProfit(c);if(Math.random()<0.06){p=0;if(c.sh[S.player])addLog(`${c.n}: Ein Schiff ist im Sturm gesunken, diese Runde keine Dividende.`,true,'bad');}
    c.prof.push(Math.round(p));if(c.prof.length>12)c.prof.shift();const div=p*0.6/COMP_SH;for(const g in c.sh){if(!alive(g))continue;if(g!==c.f&&atWar(g,c.f))continue;inc[g]=(inc[g]||0)+div*c.sh[g];}
    inc[c.f]=(inc[c.f]||0)+p*0.4+div*compFree(c);}
  S.compInc={};for(const g in inc)S.compInc[g]=Math.round(inc[g]);
  // KI: gründen und kaufen
  if(compsOn())for(const f of PLAYABLE){if(!alive(f)||isHumanP(f)||f==='horde')continue;const F=S.fac[f];
    if(!compOf(f)&&S.comps.length<6&&F.gold>compCost()*2.5&&Math.random()<0.05&&compBase(f).v>=6&&canFoundComp(f).ok)foundComp(f);
    if(F.gold>1200*G()&&Math.random()<0.08){const c=S.comps.filter(c=>canBuyShare(f,c).ok&&compAvg(c)*0.6/COMP_SH*10>=compPrice(c)*0.9).sort((a,b)=>compAvg(b)-compAvg(a))[0];if(c)buyShare(f,c);}}}
function compHtml(f){if(!compsOn())return`<p class="note">Handelskompanien gibt es ab der Frühen Neuzeit mit dem Kapitel Wirtschaft.</p>`;return compPic()+compHtml0(f);}
function compPic(){const u=heroImg('wi_kompanie',0,false);return u?`<div class="ephero" style="height:120px;background-image:url('${u}')"></div>`:'';}
function compHtml0(f){const my=compOf(f),L=compsAll().filter(c=>alive(c.f)&&(knows(c.f)||c.f===f));
  let h=`<p class="note">Eine Handelskompanie verdient an Seewegen zu Handelspartnern, an Besitz in Übersee und an Handelsposten. 40 % des Gewinns behält das Gründerreich, 60 % gehen als Dividende an die 20 Anteile. Anteile anderer Kompanien kaufst du mit einem Handelsabkommen, ohne eigene Börse mit 20 % Aufschlag. Im Krieg gibt es keine Dividende vom Feind.</p>`;
  h+=`<p class="note"><b>Einnahmen aus Kompanien diese Runde: +${compIncome(f)} Gold</b></p>`;
  if(!my){const k=canFoundComp(f);const B=compBase(f);h+=`<button class="btn${k.ok?' primary':''}" data-cfound="1"${k.ok?'':' disabled'}>Handelskompanie gründen · ${compCost()} Gold${k.ok?'':' · '+esc(k.why)}</button><p class="note">Erwarteter Gewinn heute: etwa ${Math.round(2.5*EPOCH_INC[ep()]*B.v)} Gold je Runde (${B.sea} Seewege, ${B.over} Orte in Übersee, ${B.posts} Handelsposten).</p>`;}
  if(L.length)h+=`<div class="list">${L.map(c=>{const mine=c.sh[f]||0,pr=compPrice(c),bk=canBuyShare(f,c),av=Math.round(compAvg(c)),div=Math.round(compAvg(c)*0.6/COMP_SH*10)/10,tr=c.prof.length>=2?c.prof[c.prof.length-1]-c.prof[c.prof.length-2]:0;
    return`<div class="rcard"><b><span class="crest" style="${cst(c.f)}"></span> ${esc(c.n)}${c.f===f?' · deine':''}</b><small>${esc(FACTIONS[c.f].name)} · Gewinn ∅ ${av} je Runde ${tr>0?'▲':tr<0?'▼':''} · Dividende ${fmtNum(div).replace('+','')} je Anteil · Kurs ${pr} · frei ${compFree(c)} / ${COMP_SH} · du hältst ${mine}</small>
      <div class="rbtns"><button class="btn" data-cbuy="${c.id}"${bk.ok?'':' disabled'}>Anteil kaufen · ${bk.ok?bk.cost:esc(bk.why)}</button><button class="btn" data-csell="${c.id}"${mine>(c.f===f?1:0)?'':' disabled'}>Verkaufen · ${Math.round(pr*0.95)}</button></div></div>`;}).join('')}</div>`;
  else h+=`<p class="note muted">Noch keine Kompanie bekannt.</p>`;return h;}
function bankruptOk(f){const F=S.fac[f];return isHumanP(f)&&!S.mp&&addonOn('wi')&&(F.bkT==null||S.turn-F.bkT>10);}
KIR_EV.bankrott={id:'bankrott',ok:()=>S.fac[S.player].gold<0,/* wartete das Fenster in der Schlange, war die Kasse oft schon wieder voll: „57.392 Gold Schulden“, und der Bankrott löschte das Guthaben */title:()=>'Die Staatskasse ist leer',text:()=>`Die Schatzmeister melden ${Math.abs(Math.round(S.fac[S.player].gold))} Gold Schulden. Sold, Gehälter${S.fac[S.player].loan?' und die Raten der Anleihe':''} sind nicht gedeckt. Der Rat erwartet eine Entscheidung.`,
  opts:[{label:'Staatsbankrott erklären',desc:()=>'Schulden und Anleihe gestrichen. Ordnung −2 für 6 Runden, Handelspartner −15, 20 Runden keine neue Anleihe',fx:f=>{const F=S.fac[f];F.gold=Math.max(0,F.gold);F.loan=null;F.noLoan=S.turn+20;addMod(f,'order',-2,6,'Staatsbankrott');for(const x of rivals(f))if(dip(f,x).trade)relAdd(f,x,-(15),'Staatsbankrott');if(polOn(f))polOf(f).buerger=Math.max(0,polOf(f).buerger-15);}},
    {label:'Kronschatz verkaufen',desc:()=>`+${Math.round(250*G())} Gold, ein Gebäude der Hauptstadt verliert eine Stufe`,fx:f=>{const F=S.fac[f],c=capitalOf(f);F.gold+=Math.round(250*G());if(c!=null){const P=S.prov[c],k=BKEYS.filter(x=>P.b[x]>1&&x!=='farm').sort((a,b)=>P.b[b]-P.b[a])[0];if(k)P.b[k]--;}if(F.gold<0)F.gold=0;}},
    {label:'Sondersteuer erheben',desc:()=>'Anderthalb Runden Steuern sofort. Ordnung −3 für 4 Runden',fx:f=>{const F=S.fac[f];F.gold+=Math.round(income(f).tax*1.5);addMod(f,'order',-3,4,'Sondersteuer');if(polOn(f))polOf(f).buerger=Math.max(0,polOf(f).buerger-10);if(F.gold<0)F.gold=0;}}]};
function diplomacyRound(){
  const dom=dominant();
  for(const k in S.dip){
    const[a,b]=k.split('|'),d=S.dip[k];if(!alive(a)||!alive(b))continue;
    d.rel*=0.96;{const M=memOf(d);for(const m of M)m.v*=0.96;if(M.some(m=>Math.abs(m.v)<0.5))d.mem=M.filter(m=>Math.abs(m.v)>=0.5);}
    if(d.truce>0)d.truce--;
    if(d.st==='war')d.warT++;
    if(d.trib){d.trib.t--;if(d.trib.t<=0)d.trib=null;}
    if(d.emb>0){d.rel+=2.5;memAdd(d,'Gesandter',2.5);d.emb--;}
    if(dom&&(a===dom||b===dom)&&a!==S.player&&b!==S.player)d.rel-=1.5;
    if(dom&&a!==dom&&b!==dom)d.rel+=1;
  }
  try{sepRound();}catch(e){console.warn('Separatfrieden',e);}
  // Ruf erholt sich langsam bis 50; bestehende Bündnisse und Pakte, die gehalten werden, heben ihn langsam bis 75
  for(const f of PLAYABLE){if(!alive(f)||f==='horde')continue;const t=trustOf(f);let dv=t<50?0.15:0;if(t<75)for(const x of rivals(f)){const d=S.dip[dkey(f,x)];if(d&&(d.st==='ally'||d.nap>S.turn))dv+=0.04;}if(dv)S.fac[f].trust=Math.min(t<50?100:75,t+dv);}
}

function makeVassal(lord,v){const d=dip(lord,v);d.st='ally';d.vas=v;d.vasT=S.turn;d.trib=null;d.rel+=10;
  for(const x of rivals(v))if(x!==lord&&isAlly(v,x))dip(v,x).st='peace';
  addLog(`${FACTIONS[v].name} unterwirft sich ${FACTIONS[lord].name} und wird Vasall.`,lord===S.player||v===S.player,'good');}
function integrateVassal(lord,v){const d=dip(lord,v);
  for(const pi of provsOf(v)){const P=S.prov[pi];P[OWN()]=lord;P.unrest=Math.max(P.unrest,2);}
  for(const a of S.armies)if(a.f===v){a.f=lord;a.goal=null;a.fz=null;}
  const G=S.fac[lord];G.gains=(G.gains||[]).filter(t=>S.turn-t<12);provsOf(lord).slice(0,0);G.gains.push(S.turn);
  d.vas=null;S.fac[v].alive=false;
  addLog(`${FACTIONS[v].name} geht friedlich in ${FACTIONS[lord].name} auf.`,lord===S.player,'good');}
const BUND_MAX=()=>2+Math.floor(ep()/2),bundZahl=f=>rivals(f).filter(x=>{const d=dip(f,x);return d.st==='ally'&&!d.vas;}).length;// KI-Reiche: wenige feste Bündnisse statt Blöcke aus allen
// Frieden zwischen KI-Reichen hat einen Preis (v284): Der Verlierer beugt sich, tritt Land ab oder zahlt; ohne klaren Sieger bleibt es beim Handschlag
function kiFrieden(f,e){const ws=warScore(f,e),W=ws>=0?f:e,L=ws>=0?e:f,s=Math.abs(ws),d=dip(f,e),kennt=knows(W)||knows(L);
  if(s>=20&&eroAn()&&eroKiFriede(W,L,s,kennt))return;
  if(s>=20){const ratio=warPower(W)/Math.max(1,warPower(L)),n=provsOf(L).length;
    if(s>=35&&ratio>=1.8&&n<=6&&n<provsOf(W).length&&!lordOf(L)&&!lordOf(W)&&!vassalsOf(L).length&&Math.random()<(wesHat(L,'stolz')?.3:.65)){makePeace(W,L);makeVassal(W,L);if(kennt)addLog(`${FACTIONS[L].name} verliert den Krieg und schwört ${FACTIONS[W].name} die Treue.`,false,'info');return;}
    const pi=s>=30&&n>=3?cedeCands(W,L).sort((a,b)=>(S.prov[b].flipFrom===W)-(S.prov[a].flipFrom===W))[0]:null;
    if(pi!=null&&aiEval(W,L,'peace',{give:pi}).ok){makePeace(W,L);transferProv(L,W,pi);refreshOwnership();if(kennt)addLog(`${FACTIONS[L].name} tritt ${PROV_DEF[pi].name} an ${FACTIONS[W].name} ab.`,false,'info');return;}
    const amt=Math.round(15*EPOCH_COST[ep()]);if(aiEval(W,L,'peace',{pay:15}).ok){makePeace(W,L,{trib:{from:L,to:W,amt}});return;}}
  if(aiEval(e,f,'peace').ok)makePeace(f,e);}
// Vasallen fallen ab, wenn der Herr schwach geworden ist
function kiAbfall(f){const h=lordOf(f);if(!h||isHumanP(f)||S.mp||S.scen)return;const d=dip(f,h);if(S.turn-(d.vasT||0)<10||relation(f,h)>=30)return;const r=facPower(f)/Math.max(1,facPower(h));if(r<.8||Math.random()>.1)return;
  d.vas=null;d.st='peace';d.truce=5;relAdd(f,h,-20,'Treue aufgekündigt');addLog(`${FACTIONS[f].name} zahlt keine Abgaben mehr und sagt sich von ${FACTIONS[h].name} los.`,h===S.player,h===S.player?'bad':'info');}
function aiVassals(f){try{kiAbfall(f);}catch(e){console.warn('Abfall',e);}
  if(provsOf(f).length>=5)for(const g of rivals(f)){
    if(isHumanP(g)||lordOf(g)||vassalsOf(g).length||provsOf(g).length>2)continue;const d=dip(f,g);
    if(d.st==='war'||d.vas||!sharesBorder(f,g))continue;
    if(warPower(f)/Math.max(1,warPower(g))>=3&&Math.random()<0.05){makeVassal(f,g);break;}
  }
  if(!isHumanP(f))for(const v of vassalsOf(f)){const d=dip(f,v);if(S.scen||S.mp?S.turn-d.vasT>=15&&Math.random()<0.12:S.turn-d.vasT>=30&&provsOf(v).length<=2&&relation(f,v)>=25&&Math.random()<0.03||!S.scen&&!S.mp&&S.turn-d.vasT>=12&&provsOf(v).length<=4&&!isHumanP(v)&&Math.random()<kiE('vasall')&&kiGross(f))integrateVassal(f,v);}
}
// KI-Bewertung eines Angebots von p an ai
function aiEval(ai,p,type,o={}){
  if(type==='peace'&&(p===S.player&&rmKeinFriede(ai)||ai===S.player&&rmKeinFriede(p)))return{ok:false,why:'In dieser Geschichte wird der Krieg erst ausgefochten. Frieden gibt es, wenn der Akt entschieden ist.'};
  if((type==='vassal'||type==='demand')&&p===S.player&&scenNoSubmit(ai))return{ok:false,why:S.scen&&S.scen.id==='hannibal'&&ai==='rom'?'Rom beugt sich keinem Feind. Es verhandelt nur über Frieden.':`${FACTIONS[ai].name} beugt sich nicht – noch nicht.`};
  if(type!=='peace'&&!inContact(ai,p))return{ok:false,why:'Kein Kontakt: Eure Reiche kennen sich kaum. Erst eine Grenze, derselbe Kontinent oder ein Seeweg bringt Gesandte zusammen.'};
  const d=dip(ai,p),rel=relation(ai,p),ratio=warPower(p)/Math.max(1,warPower(ai));
  if(type==='peace'){
    if(d.warT<2)return{ok:false,why:'Der Krieg hat gerade erst begonnen.'};
    let sc=rel/20+Math.min(4,d.warT/3)+(ratio-1)*3+(o.gold||0)/80+(o.pay||0)/8-(o.get||0)/6-(o.cede!=null?1.6+0.5*lvlOf(o.cede):0)-(o.prv?eroPreis(o.prv,ai,p):0)+(o.gprv?eroGabe(o.gprv,p):0)+(o.give!=null?2.2+0.6*lvlOf(o.give):0)+Math.min(3.5,1.2*((d.won&&d.won[ai])||0))+(o.cong?1.5:0)+Math.max(0,wwOf(ai)-30)/20-warScore(ai,p)/30+wesFrieden(ai,p,o)+(KZ_AN&&d.zg?(kzOk(ai,p)?1.4:0)+(kzOk(p,ai)?1.4:0):0);
    return sc>1?{ok:true,m:sc-1}:{ok:false,m:sc-1,why:warScore(ai,p)>=20?`${FACTIONS[ai].name} liegt im Krieg vorn (Kriegsstand ${warScore(ai,p)}) und verlangt mehr.`:ratio<0.9?`${FACTIONS[ai].name} glaubt, den Krieg zu gewinnen.`:`${FACTIONS[ai].name} will mehr für den Frieden.`};
  }
  if(type==='ally'){
    if(d.st==='war')return{ok:false,why:'Ihr seid im Krieg.'};
    {const C=S.coal;if(C&&((C.t===p&&C.m.includes(ai))||(C.t===ai&&C.m.includes(p))))return{ok:false,why:'Die Koalition steht dagegen.'};}
    if(mistrust(p))return{ok:false,why:`Misstrauen: ${p===S.player?'Dein Reich ist':FACTIONS[p].name+' ist'} zu mächtig geworden (Bedrohung ${threatOf(p).v}). Neue Bündnisse gibt es erst wieder unter 24.`};
    const ce=rivals(ai).filter(x=>x!==p&&atWar(ai,x)&&atWar(p,x)).length;
    const dom=dominant();
    const tr=trustOf(p);if(tr<20)return{ok:false,why:`Dein Wort gilt nichts mehr (Ruf ${Math.round(tr)}).`};
    const sc=rel/15+ce*1.5+(dom&&dom!==p&&dom!==ai?(sharesBorder(ai,dom)||atWar(ai,dom)?2.5:1):0)-(dom===p?2:0)+(tr-50)/40+wesBund(ai,p);
    return sc>2.5?{ok:true,m:sc-2.5}:{ok:false,m:sc-2.5,why:`Die Beziehung reicht nicht. Ein gemeinsamer Feind oder Geschenke helfen.`};
  }
  if(type==='gb'){const c=gbCan(ai,p);if(!c.ok)return{ok:false,why:c.why};const tr=trustOf(p);if(tr<15)return{ok:false,why:`Dein Wort gilt nichts mehr (Ruf ${Math.round(tr)}).`};
    {const nf=nemF();if(nf&&(ai===nf||p===nf)&&(ai===S.player||p===S.player))return{ok:false,why:'Der Erzfeind lässt sich nicht binden.'};}
    const sc=rel/15+(tr-50)/40+(rivals(ai).some(x=>atWar(ai,x)&&x!=='horde')?0.5:0)-(dominant()===p?1.5:0)+(wesHat(ai,'fromm')?.7:0)+clamp(.5*wgWert(ai,p),-1,1);
    return sc>1.5?{ok:true,m:sc-1.5}:{ok:false,m:sc-1.5,why:`Die Beziehung reicht noch nicht (${fmtNum(rel)}). Gleicher Glaube allein genügt nicht, Geschenke oder ein Gesandter helfen.`};}
  if(type==='trade'){if(trustOf(p)<15)return{ok:false,why:`Händler meiden dich: Dein Ruf ist zu schlecht (${Math.round(trustOf(p))}).`};return tradeEval(ai,p);}
  if(type==='buy')return buyEval(ai,p,o.pi);
  if(type==='nap'){if(d.st==='war')return{ok:false,why:'Ihr seid im Krieg.'};const nf=nemF();if(nf&&(ai===nf||p===nf)&&(ai===S.player||p===S.player))return{ok:false,why:'Der Erzfeind lässt sich nicht binden.'};
    const need=(trustOf(p)<35?10:0)+(wesHat(ai,'miss')?8:0)-(wesHat(ai,'vors')||wesHat(ai,'treu')?5:0)-Math.round(clamp(8*wgWert(ai,p),-12,8));if(trustOf(p)<15)return{ok:false,why:`Dein Wort gilt nichts mehr (Ruf ${Math.round(trustOf(p))}).`};
    return rel>=need?{ok:true,m:(rel-need)/15}:{ok:false,m:(rel-need)/15,why:`Die Beziehung muss mindestens ${need} sein (jetzt ${fmtNum(rel)})${trustOf(p)<35?', weil dein Ruf schlecht ist':''}.`};}
  if(type==='acc'){if(d.st==='war')return{ok:false,why:'Ihr seid im Krieg.'};const tr=trustOf(p);if(tr<35)return{ok:false,why:`${FACTIONS[ai].name} traut dir nicht (Ruf ${Math.round(tr)}, nötig 35).`};
    return rel>=10?{ok:true,m:(rel-10)/15}:{ok:false,m:(rel-10)/15,why:`Die Beziehung muss mindestens 10 sein (jetzt ${fmtNum(rel)}).`};}
  if(type==='vassal'){
    if(provsOf(ai).length>3)return{ok:false,why:`${FACTIONS[ai].name} ist zu groß, um sich zu unterwerfen.`};
    if(lordOf(ai))return{ok:false,why:`${FACTIONS[ai].name} dient bereits einem anderen Herrn.`};
    return ratio>=3||(ratio>=2&&rel>=20)?{ok:true,m:.4}:{ok:false,m:ratio<2?null:-1.5,why:ratio<2?`${FACTIONS[ai].name} fürchtet dich nicht genug.`:'Die Beziehung reicht nicht. Geschenke helfen.'};
  }
  if(type==='demand'){
    return ratio>2&&sharesBorder(ai,p)?{ok:true}:{ok:false,why:`${FACTIONS[ai].name} fürchtet dich nicht genug.`};
  }
  return{ok:true};
}
// KI-Forderungen an den Spieler: nur wenn die KI weit stärker ist (Gold, Grenzprovinz) oder als Verbündeter (Kriegsbeitritt, Embargo gegen Dritte).
// Abstand: je Reich 30 Runden, insgesamt 15 Runden, nie zwei offene Forderungen.
function aiDemand(f){if(S.mp||f==='horde'||isHumanP(f))return;const p=S.player,t=S.turn;if(!alive(p)||!alive(f)||t<12)return;
  S.demT=S.demT||{};if(t-(S.demT._all??-99)<15||t-(S.demT[f]??-99)<30)return;if(S.props.some(x=>x.type==='dem'))return;
  const d=dip(f,p);if(d.st==='war'||!metBy(p,f))return;let o=null;
  if(d.st==='ally'&&!d.vas){
    const foes=rivals(f).filter(e=>e!==p&&e!=='horde'&&atWar(f,e)&&!atWar(p,e)&&!isAlly(p,e)&&dip(p,e).truce<=0&&!(dip(p,e).nap>t)&&knows(e)&&dip(f,e).warT>=2);
    if(foes.length&&Math.random()<0.35)o={k:'join',e:foes[0]};
    else if(Math.random()<0.15){const tr=rivals(p).filter(e=>e!==f&&e!=='horde'&&dip(p,e).trade&&!isAlly(p,e)&&(atWar(f,e)||relation(f,e)<-40));if(tr.length)o={k:'emb',e:tr[0]};}
  }else if(d.st==='peace'&&d.truce<=0&&!(d.nap>t)&&sharesBorder(f,p)&&relation(f,p)<10){
    const ratio=warPower(f)/Math.max(1,warPower(p));if(ratio<2.2||Math.random()>(wesHat(f,'gier')?0.18:0.1))return;
    const cap=capitalOf(p),bp=ratio>=3?provsOf(p).filter(pi=>pi!==cap&&[...ADJ[pi]].some(n=>S.prov[n].owner===f)).sort((x,y)=>lvlOf(x)-lvlOf(y))[0]:null;
    const G=S.fac[p].gold;if(bp!=null&&Math.random()<0.4)o={k:'prov',pi:bp};else if(G>=80)o={k:'gold',amt:Math.max(40,Math.min(Math.round(G*0.25),60+t))};
  }
  if(!o)return;S.demT._all=t;S.demT[f]=t;S.props.push(Object.assign({from:f,to:p,type:'dem'},o));}
// Kriegsstimmung (gleiche Formel wie die KI-Entscheidung) und Vorwarnung vor KI-Kriegserklärungen gegen Spieler
function warMood(f,e,myP){if(myP==null)myP=warPower(f);const cb=cbOf(f,e).length>0,cw=S.scen?0.35:0.6;let sc=(cb?cw:-cw)+grollWar(f,e,cb)+myP/Math.max(1,warPower(e))-relation(f,e)/60+(dominant()===e?1:0)+(isHumanP(e)?dif().war:0)+(rivals(e).some(x=>x!==f&&atWar(e,x))?0.3:0)+(rivals(f).some(x=>isAlly(f,x)&&atWar(x,e))?0.8:0);return sc-garDeter(f,e)+wesKrieg(f,e,cb);}
function warWarnDelay(){const d=S&&S.diff!=null?S.diff:1;return d>=2?1:d===0?3:2;}
function warPendOf(f,e){return(S.wpend||[]).find(w=>w.f===f&&w.e===e)||null;}
function warThreat(f,e){(S.wpend=S.wpend||[]).push({f,e,due:S.turn+warWarnDelay(),t:S.turn});
  const n=warWarnDelay(),G=e===S.player&&S.groll&&S.groll[f],gw=G&&G.v>=30&&G.w&&G.w.length?` Grund: ${G.w.join(', ')}.`:'';addLog(`⚠ ${FACTIONS[f].name} droht mit Krieg: Ohne Zugeständnis erklärt ${FACTIONS[f].name} ${n===1?'in der nächsten Runde':'in '+n+' Runden'} den Krieg.${gw}`,true,'bad',e);
  try{if(e===S.player)toast(`⚠ ${FACTIONS[f].name} droht mit Krieg`);}catch(er){}}
function warPendRound(f){if(!S.wpend||!S.wpend.length)return;S.wpend=S.wpend.filter(w=>{if(w.f!==f)return true;const d=dip(f,w.e);
  if(!alive(f)||!alive(w.e)||d.st!=='peace')return false;
  if(d.nap>S.turn||isAlly(f,w.e)||relation(f,w.e)>=15){addLog(`${FACTIONS[f].name} lässt die Kriegsdrohung fallen.`,true,'good',w.e);return false;}
  if(S.turn<w.due)return true;if(w.e===S.player&&grollOf(f)>=GROLL_ON&&(pk1Busy(f)||pk1Cap())&&(w.hold||0)<8){w.hold=(w.hold||0)+1;w.due=S.turn+1;return true;}declareWar(f,w.e);return false;});}
function warMoodTxt(f,e){const w=warPendOf(f,e);if(w){const n=Math.max(0,w.due-S.turn);return{t:'Droht mit Krieg'+(n?' · noch '+n+(n===1?' Runde':' Runden'):' · diese Runde'),c:'badc'};}
  if(atWar(f,e))return{t:'Im Krieg',c:'badc'};let sc=0;try{sc=warMood(f,e);}catch(er){}
  return sc>1.8?{t:'Kriegsbereit',c:'badc'}:sc>1.3?{t:'Feindselig',c:'badc'}:sc>0.8?{t:'Misstrauisch',c:''}:{t:'Friedlich',c:'okc'};}
function aiDiplomacy(f){if(f==='horde')return;try{warPendRound(f);}catch(er){console.warn('Kriegsdrohung',er);}
  if(!alive(f))return;
  aiVassals(f);try{aiDemand(f);}catch(e){console.warn('Forderung',e);}
  const myP=warPower(f),wars=rivals(f).filter(x=>atWar(f,x));
  for(const e of wars){
    const d=dip(f,e);if(d.warT<4)continue;if(kiFern(f,e,d)){makePeace(f,e);continue;}
    const losing=myP<warPower(e)*0.8;
    const sated=(kiSatt(f,e,(d.won&&d.won[f])||0)||KZ_AN&&kzOk(f,e))&&d.warT>=4,wF=clamp(1+wesSum(f,'fr'),.4,1.7);
    const tired=wwOf(f)>=60&&Math.random()<0.35*wF;if(!(losing||tired||(sated&&Math.random()<0.4*wF)||(d.warT>15&&Math.random()<0.2*wF)))continue;
    if(isHumanP(e)&&!metBy(e,f)){d.st='peace';d.warT=0;d.truce=6;continue;}
    if(isHumanP(e)){if(S.turn-d.prop>=5&&!(e===S.player&&rmKeinFriede(f))){d.prop=S.turn;const wsc=warScore(f,e),g=(losing||wsc<=-30)?Math.min(150+Math.max(0,-wsc),Math.floor(S.fac[f].gold*(wsc<=-50?0.45:0.3))):0;S.props.push({from:f,to:e,type:'peace',gold:g,prv:wsc<=-ERO_KLAR?eroAngebot(e,f):undefined});}}
    else if(!isHumanP(f)&&!S.mp&&!S.scen){if(!kiHart(f,e))kiFrieden(f,e);}else if(aiEval(e,f,'peace').ok)makePeace(f,e);
  }
  if(kiKriegFrei(f,wars)&&S.turn>=4&&wwOf(f)<kiMuede(f)){// kriegsmüde Reiche fangen keinen neuen Krieg an
    for(const e of rivals(f)){
      const d=dip(f,e);if(d.st!=='peace'||d.truce>0||!sharesBorder(f,e))continue;
      if(isHumanP(e)&&(S.turn<8||wars.length>=2))continue;
      if(d.nap>S.turn)continue;
      if(relation(f,e)>=15)continue;
      const sc=warMood(f,e,myP)+kiLust(f,e);if(sc>1.8&&Math.random()<0.12*wesMul(f,'ch')*(kiLust(f,e)?kiE('mut')||1:1)){if(e===S.player&&!S.mp&&sc-grollWar(f,e,cbOf(f,e).length>0)<=1.8){if(S.turn-(S.grollWarT??-99)<6||pk1Busy(f)||pk1Cap())continue;S.grollWarT=S.turn;}if(isHumanP(e)&&!S.mp&&warWarnDelay()>0){if(!warPendOf(f,e))warThreat(f,e);}else declareWar(f,e);break;}
    }
  }
  let gbTry=false;
  for(const g of rivals(f)){
    if(!inContact(f,g))continue;
    const d=dip(f,g);
    if(d.st==='peace'&&relation(f,g)>=15+wesSum(f,'bz')){
      const ok=aiEval(f,g,'ally').ok;
      if(ok){if(isHumanP(g)){if(metBy(g,f)&&S.turn-d.prop>=6&&propAllowed('ally',f,g)){d.prop=S.turn;S.props.push({from:f,to:g,type:'ally'});}}else if((S.scen||bundZahl(f)<BUND_MAX()&&bundZahl(g)<BUND_MAX())&&aiEval(g,f,'ally').ok)makeAlliance(f,g);}
    }
    // Glaubensbund: vorsichtig, nur gleicher Glaube, höchstens 2 Bünde je Reich
    if(!gbTry&&d.st==='peace'&&!d.gb&&relation(f,g)>=22&&facRel(f)&&facRel(f)===facRel(g)&&sharesBorder(f,g)&&Math.random()<(isHumanP(g)?0.06:0.03)&&gbPartners(f).length<(isHumanP(g)?2:1)&&aiEval(f,g,'gb').ok){gbTry=true;
      if(isHumanP(g)){if(metBy(g,f)&&S.turn-d.prop>=6&&propAllowed('gb',f,g)){d.prop=S.turn;S.props.push({from:f,to:g,type:'gb'});}}else if(gbPartners(g).length<1&&aiEval(g,f,'gb').ok)makeGB(f,g);}
    if(d.st!=='war'&&!d.trade&&relation(f,g)>=12-(wesHat(f,'hand')?8:0)&&tradeEval(f,g).ok){
      if(isHumanP(g)){if(metBy(g,f)&&S.turn-d.prop>=6&&Math.random()<0.3&&propAllowed('trade',f,g)&&tradeEval(g,f).ok){d.prop=S.turn;S.props.push({from:f,to:g,type:'trade'});}}
      else if(tradeEval(g,f).ok)setTrade(f,g,true);
    }
  }
}
// Höchstens ein Bündnis- und ein Handelsangebot je Runde, mit Pause dazwischen; Bündnisse nur von relevanten Nachbarn
function propAllowed(type,f,me=S.player){if(!S.propT)S.propT={};const pk=S.mp?me+':'+type:type;
  if(S.props.some(p=>p.type===type&&(p.to||S.player)===me))return false;
  const gap=type==='ally'?6:4;if(S.turn-(S.propT[pk]??-99)<gap)return false;
  if(type==='ally'){const allies=rivals(me).filter(x=>isAlly(me,x)).length;if(allies>=2+Math.floor(ep()/2))return false;
    const ce=rivals(f).some(x=>atWar(f,x)&&atWar(me,x));if(!ce&&!sharesBorder(f,me)&&facDist(me,f)>3)return false;}
  if(type==='gb'){if(gbPartners(me).length>=2)return false;}
  if(type==='trade'){const tr=rivals(me).filter(x=>dip(me,x).trade).length;if(tr>=2+Math.floor(ep()/2)+kontorLv(me))return false;}
  S.propT[pk]=S.turn;return true;}
// Abstand zweier Reiche in Provinzschritten (Land und Seewege)
function facDist(a,b){const src=provsOf(a);if(!src.length)return 99;const seen=new Map();let q=[];for(const pi of src){seen.set(pi,0);q.push(pi);}
  for(let h=0;h<q.length;h++){const pi=q[h],d=seen.get(pi);if(S.prov[pi].owner===b)return d;if(d>=8)continue;for(const n of ADJ[pi])if(!seen.has(n)){seen.set(n,d+1);q.push(n);}}return 99;}
function propContext(g){const me=S.player,mp=facPower(me),gp=facPower(g),dist=facDist(me,g),wars=rivals(g).filter(x=>atWar(g,x)&&x!=='horde'),allies=rivals(g).filter(x=>isAlly(g,x));
  const common=wars.filter(x=>atWar(me,x)),dragged=wars.filter(x=>!atWar(me,x)&&x!==me);
  const ratio=gp/Math.max(1,mp),pw=ratio>1.5?'deutlich stärker als du':ratio>1.1?'etwas stärker als du':ratio>0.9?'etwa gleich stark':ratio>0.6?'etwas schwächer':'deutlich schwächer';
  const cap=capitalOf(g),nm=x=>esc(FACTIONS[x].name);
  return`<div class="propctx"><div><span>Lage</span><b>${dist===0||sharesBorder(me,g)?'Direkter Nachbar':dist<99?`${dist} Orte entfernt`:'Weit entfernt'}${cap!=null?` · Hauptstadt ${esc(PROV_DEF[cap].city)}`:''}</b></div>
    <div><span>Größe</span><b>${provsOf(g).length} Orte · ${pw}</b></div>
    <div><span>Kriege</span><b>${wars.length?wars.map(x=>`<i class="${atWar(me,x)?'okc':''}">${nm(x)}</i>`).join(', '):'keine'}</b></div>
    ${allies.length?`<div><span>Bündnisse</span><b>${allies.map(nm).join(', ')}</b></div>`:''}
    <div><span>Handel</span><b>${dip(me,g).trade?'Abkommen besteht':'kein Abkommen'}</b></div></div>`+
    (common.length?`<p class="note" style="color:var(--good)">Gemeinsamer Feind: ${common.map(nm).join(', ')}.</p>`:'')+
    (dragged.length?`<p class="note" style="color:var(--bronze-hi)">Ein Bündnis kann dich in den Krieg gegen ${dragged.map(nm).join(', ')} ziehen.</p>`:'');}
let PROP_PEEK=null;
function peekFaction(g,back){const keep=MAPMODE;closeModal();revealFaction(g);const cap=capitalOf(g);PROP_PEEK={keep,back,sel:UI.sel,mode:UI.mode,col:$('#sheet').classList.contains('collapsed')};$('#sheet').classList.add('collapsed');if(cap!=null){UI.sel=cap;if(UI.mode==='idle')UI.mode='prov';}setMapMode('dip');if(cap!=null){focusProv(cap,Math.max(12,Math.min(26,6+provsOf(g).length*1.2)));camTween=null;const c=CAP[cap];CAM.tx=c.x;CAM.tz=c.z+0.6;CAM.d=Math.max(12,Math.min(26,6+provsOf(g).length*1.2));clampCam();}
  let bar=$('#peekBar');if(!bar){bar=document.createElement('div');bar.id='peekBar';document.body.appendChild(bar);}
  bar.hidden=false;bar.innerHTML=`<span class="crest" style="${cst(g)}"></span><b>${esc(FACTIONS[g].name)}</b><small>${provsOf(g).length} Orte · Diplomatie-Ansicht</small><button class="btn primary">Zurück zum Angebot</button>`;
  bar.querySelector('button').onclick=()=>{bar.hidden=true;const P=PROP_PEEK;PROP_PEEK=null;UI.sel=P.sel;UI.mode=P.mode;if(!P.col)$('#sheet').classList.remove('collapsed');setMapMode(P.keep);refresh();P.back();};}
// Eine Gesandtschaft bringt Kunde vom eigenen Reich: dessen Provinzen werden auf der Karte sichtbar
function revealFaction(g){if(!S.known)return;let ch=false;for(const pi of provsOf(g))if(!S.known[pi]){S.known[pi]=true;ch=true;}if(ch){try{applyKnown();syncTiles();}catch(e){}}}
function showProposals(done){
  const fr=S.props.findIndex(evFriede),k=fr>=0&&nachWechsel(12)?fr:S.props.findIndex(x=>!x.to||x.to===S.player);if(k<0||!evFrei(0,fr>=0)){done&&done();return;}const p=S.props.splice(k,1)[0];
  if(!alive(p.from)||!knows(p.from)){showProposals(done);return;}
  evZahl();
  const F=FACTIONS[p.from],me=S.player,d=dip(p.from,me),hum=isHuman(p.from);
  if(p.type==='dem'){showDemand(p,done);return;}
  if(p.type==='gbhelp'){showGbHelp(p,done);return;}
  if(p.type==='dane'){showDane(p,done);return;}
  const txt=p.type==='peace'?`${F.name} bietet Frieden an${p.gold?` und zahlt ${p.gold} Gold`:''}${p.prv?`. Dafür erhältst du ${p.prv.map(r=>REG[r].name).join(' und ')}`:''}. Danach gilt 10 Runden Waffenstillstand.`:p.type==='ally'?`${F.name} schlägt ein Bündnis vor. Verbündete verteidigen sich gegenseitig.`:p.type==='nap'?`${F.name} schlägt einen Nichtangriffspakt für 20 Runden vor.`:p.type==='gb'?`${F.name} schlägt einen Glaubensbund vor (${relName(facRel(p.from))}). Beziehung +6. Wird einer von euch angegriffen, kann er den anderen um Goldhilfe bitten.`:`${F.name} schlägt ein Handelsabkommen vor. Beide Reiche verdienen jede Runde Gold.`;
  if((p.type==='peace'&&d.st!=='war')||(p.type==='ally'&&d.st!=='peace')||(p.type==='nap'&&(d.st==='war'||d.nap>S.turn))||(p.type==='gb'&&!gbCan(p.from,me).ok)||(p.type==='trade'&&(d.trade||d.st==='war'||tradeCount(me)>=tradeSlots(me)||tradeCount(p.from)>=tradeSlots(p.from)))){showProposals(done);return;}
  revealFaction(p.from);
  showModal(`${p.type==='gb'?heroOr('ev_glaubensbund','dip_buendnis',S.turn+'_'+p.from):heroHtml({peace:'dip_frieden',ally:'dip_buendnis',nap:'dip_buendnis',trade:'dip_handel'}[p.type]||'dip_buendnis',S.turn+'_'+p.from,false)}<h2>${hum?`Angebot von ${esc(F.name)}`:`Eine Gesandtschaft`}</h2><p class="sub">${hum?'Mitspieler · ':esc(F.name)+' · '}Beziehung ${fmtNum(relation(p.from,me))}</p><p>${esc(txt)}</p>${propContext(p.from)}`,[
    {label:'Auf Karte zeigen',fn:()=>{peekFaction(p.from,()=>{S.props.unshift(p);showProposals(done);});},keep:true},
    ...(hum||S.mp?[]:[{label:'Verhandeln',fn:()=>{tischVon(p);showProposals(done);}}]),
    {label:'Ablehnen',fn:()=>{relAdd(p.from,me,-5,'Angebot abgelehnt');if(hum)addLog(`${FACTIONS[me].name} lehnt dein Angebot ab (${{peace:'Frieden',ally:'Bündnis',trade:'Handel',nap:'Nichtangriffspakt',gb:'Glaubensbund'}[p.type]}).`,true,'bad',p.from);showProposals(done);}},
    {label:'Annehmen',cls:'primary',fn:()=>{
      if(p.type==='peace')makePeace(p.from,me,p.gold?{gold:{from:p.from,to:me,amt:Math.min(p.gold,S.fac[p.from].gold)}}:null),p.prv&&eroAbtreten(p.from,me,p.prv);
      else if(p.type==='ally')makeAlliance(p.from,me);else if(p.type==='gb')makeGB(p.from,me);else if(p.type==='nap'){d.nap=S.turn+20;d.rel+=5;addLog(`Nichtangriffspakt zwischen ${F.name} und ${FACTIONS[me].name} für 20 Runden.`,true,'good');}else setTrade(p.from,me,true);
      AUDIO.sfx('tech');refreshOwnership();refresh();showProposals(done);}}]);
}
function showGbHelp(p,done){const me=S.player,v=p.from,e=p.e,N=NF(v),E=NF(e),amt=Math.min(p.amt||gbHelpAmt(),Math.floor(S.fac[me].gold));
  if(!alive(v)||!alive(e)||!atWar(v,e)||!isGB(me,v)){showProposals(done);return;}revealFaction(v);
  showModal(`${heroHtml('dip_krieg',S.turn+'_'+v,false)}<h2>Bitte aus ${esc(N)}</h2><p class="sub">Glaubensbund · Beziehung ${fmtNum(relation(v,me))}</p><p>${esc(E)} hat ${esc(N)} angegriffen. Euer Glaubensbund bittet dich um Hilfe: ${amt} Gold für den Krieg. Du selbst trittst nicht in den Krieg ein.</p><p class="note">Helfen: −${amt} Gold, Beziehung zu ${esc(N)} +5.<br>Ablehnen: Beziehung zu ${esc(N)} −8.</p>${propContext(v)}`,[
    {label:'Ablehnen',fn:()=>{gbHelpRefuse(me,v,e);showProposals(done);}},
    {label:amt>0?`${amt} Gold schicken`:'Kein Gold',cls:'primary',fn:()=>{if(amt>0)gbHelpGive(me,v,e,amt);else gbHelpRefuse(me,v,e);AUDIO.sfx('recruit');refresh();showProposals(done);}}]);}
function demValid(p){const me=S.player,f=p.from,d=dip(f,me),t=S.turn;if(!alive(f)||d.st==='war')return false;
  if(p.k==='gold')return S.fac[me].gold>=p.amt;if(p.k==='prov')return S.prov[p.pi].owner===me&&d.st!=='ally';
  if(p.k==='emb')return isAlly(f,me)&&alive(p.e)&&dip(me,p.e).trade;if(p.k==='join')return isAlly(f,me)&&alive(p.e)&&atWar(f,p.e)&&!atWar(me,p.e)&&!isAlly(me,p.e)&&!(dip(me,p.e).nap>t);return false;}
function showDemand(p,done){const me=S.player,f=p.from,N=NF(f),E=p.e?NF(p.e):'';if(!demValid(p)){showProposals(done);return;}revealFaction(f);
  const ally=p.k==='join'||p.k==='emb';
  const txt=p.k==='gold'?`${N} ist dir weit überlegen und fordert ${p.amt} Gold. Zahlst du, gibt ${N} 15 Runden Ruhe (Nichtangriffspakt).`
    :p.k==='prov'?`${N} ist dir weit überlegen und fordert den Grenzort ${PROV_DEF[p.pi].name}. Trittst du sie ab, gibt ${N} 15 Runden Ruhe (Nichtangriffspakt).`
    :p.k==='emb'?`Dein Verbündeter ${N} bittet dich, den Handel mit ${E} zu beenden und ein Embargo zu verhängen.`
    :`Dein Verbündeter ${N} steht im Krieg gegen ${E} und ruft dich zu den Waffen.`;
  const no=ally?(p.k==='join'?`Fernbleiben: Beziehung zu ${N} −10, dein Ruf −4.`:`Ablehnen: Beziehung zu ${N} −6.`):`Ablehnen: Beziehung −15, und ${N} hat 25 Runden lang einen Kriegsgrund gegen dich.`;
  const yes=p.k==='join'?`Annehmen: Krieg gegen ${E} (Bündnispflicht, kein Rufverlust), Beziehung zu ${N} +10, dein Ruf +3.`:p.k==='emb'?`Annehmen: Embargo gegen ${E} (Beziehung zu ${E} −15), Beziehung zu ${N} +8, Ruf +2.`:`Annehmen: Beziehung +8.`;
  const lab=p.k==='gold'?`${p.amt} Gold zahlen`:p.k==='prov'?'Ort abtreten':p.k==='emb'?'Embargo verhängen':'Zu den Waffen';
  showModal(`${heroHtml(p.k==='join'?'dip_krieg':p.k==='emb'?'dip_handel':'dip_tribut',S.turn+'_'+f,false)}<h2>${ally?'Bitte':'Forderung'} aus ${esc(N)}</h2><p class="sub">Beziehung ${fmtNum(relation(f,me))} · Dein Ruf ${Math.round(trustOf(me))}</p><p>${esc(txt)}</p><p class="note">${esc(yes)}<br>${esc(no)}</p>${propContext(f)}`,[
    {label:'Auf Karte zeigen',fn:()=>{peekFaction(f,()=>{S.props.unshift(p);showProposals(done);});},keep:true},
    {label:p.k==='join'?'Fernbleiben':'Ablehnen',fn:()=>{demAnswer(p,false);showProposals(done);}},
    {label:lab,cls:'primary',fn:()=>{demAnswer(p,true);AUDIO.sfx(p.k==='join'?'horn':'tech');refreshOwnership();refresh();showProposals(done);}}]);}
function demAnswer(p,yes){const me=S.player,f=p.from,N=NF(f),E=p.e?NF(p.e):'';if(!demValid(p))return false;const d=dip(f,me);
  if(!yes){if(p.k==='join'){relAdd(f,me,-10,'Kriegshilfe verweigert');trustAdd(me,-4,'Bündnispflicht verweigert');addLog(`Du bleibst dem Krieg von ${N} gegen ${E} fern.`,true,'bad');}
    else if(p.k==='emb'){relAdd(f,me,-6,'Bitte abgelehnt');addLog(`Du lehnst die Bitte von ${N} um ein Embargo gegen ${E} ab.`,true,'info');}
    else{relAdd(f,me,-15,'Forderung abgelehnt');const X=S.fac[f];X.ult=X.ult||{};X.ult[me]=S.turn+25;addLog(`Du weist die Forderung von ${N} zurück. ${N} hat jetzt einen Kriegsgrund gegen dich.`,true,'bad');}
    return true;}
  if(p.k==='gold'){S.fac[me].gold-=p.amt;S.fac[f].gold+=p.amt;relAdd(f,me,8,'Forderung erfüllt');d.nap=Math.max(d.nap||0,S.turn+15);addLog(`Du zahlst ${N} ${p.amt} Gold. 15 Runden Nichtangriffspakt.`,true,'info');}
  else if(p.k==='prov'){transferProv(me,f,p.pi);relAdd(f,me,8,'Forderung erfüllt');d.nap=Math.max(d.nap||0,S.turn+15);addLog(`Du trittst ${PROV_DEF[p.pi].name} an ${N} ab. 15 Runden Nichtangriffspakt.`,true,'bad');}
  else if(p.k==='emb'){setEmbargo(me,p.e,true);relAdd(f,me,8,'Embargo mitgetragen');trustAdd(me,2,'Bündnistreue');}
  else if(p.k==='join'){declareWar(me,p.e);relAdd(f,me,10,'Hilfe im Krieg');wgAdd(f,me,'hilfe');trustAdd(me,3,'Bündnistreue');addLog(`Du folgst dem Ruf von ${N} in den Krieg gegen ${E}.`,true,'info');}
  return true;}
function dipBadge(f){const d=dip(S.player,f),st=d.st;if(d.vas)return`<span class="dtag ally">${d.vas===f?'Vasall':'Lehnsherr'}</span>`;return`<span class="dtag ${st}">${stName(st)}</span>`;}
function openDiplomacy(f,msg){
  const p=S.player,d=dip(p,f),F=FACTIONS[f],rel=relation(f,p),parts=relParts(f,p),ratio=facPower(f)/Math.max(1,facPower(p));
  const myGold=S.fac[p].gold,tried=t=>d.tried[t]===S.turn;
  // Vorschau: würde die KI annehmen? (gleiche Bewertung wie beim echten Angebot)
  const PV={peace:['peace',{}],peaceGold:['peace',{gold:100}],peacePay:['peace',{pay:15}],peaceGet:['peace',{get:15}],ally:['ally',{}],trade:['trade',{}],demand:['demand',{}],vassal:['vassal',{}],nap:['nap',{}],acc:['acc',{}],gb:['gb',{}]};
  const pvHtml=act=>{if(isHuman(f))return'';const pv=PV[act]||(act.startsWith('give:')?['peace',{give:+act.slice(5)}]:act.startsWith('cede:')?['peace',{cede:+act.slice(5)}]:act.startsWith('buy:')?['buy',{pi:+act.slice(4)}]:null);if(!pv)return'';let r;try{r=aiEval(f,p,pv[0],pv[1]);}catch(e){return'';}
    return r.ok?`<small class="dpv ok">✓ würde annehmen</small>`:`<small class="dpv no">✗ ${esc(r.why||'würde ablehnen')}</small>`;};
  const pvK=act=>PV[act]?PV[act][0]:/^(cede|give):/.test(act)?'peace':act.startsWith('buy:')?'buy':act;
  const btn=(act,label,cls,dis)=>`<button class="btn block ${cls||''}${(PV[act]||/^(cede|buy|give):/.test(act))&&!isHuman(f)?' dpvb':''}" data-dip="${act}"${dis?' disabled':''}>${label}${dis&&tried(pvK(act))?'<small class="dpv">Diese Runde schon versucht</small>':pvHtml(act)}</button>`;
  let acts='';
  if(d.st==='war'){
    try{acts+=warStandHtml(f);}catch(e){console.warn('Kriegsstand',e);}
    if(raidKind(f)&&!isHuman(f)){const dgOn=d.dg&&d.dg.until>S.turn,amt=daneAmt(p);acts+=dgOn?`<p class="note okc">Danegeld gezahlt: ${esc(F.name)} lässt dich noch ${d.dg.until-S.turn} Runden vor Raubzügen in Ruhe.</p>`:btn('dane',`Danegeld zahlen · ${amt} Gold`,'',myGold<amt)+`<p class="note" style="margin:-4px 0 8px">${DANE_T} Runden lang keine Raubzüge und keine Angriffe von ${esc(F.name)} gegen dich. Der Krieg bleibt bestehen.</p>`;}
    acts+=btn('peace','Frieden anbieten','',tried('peace'))+btn('peaceGold','Frieden und 100 Gold zahlen','',tried('peace')||myGold<100)
      +btn('peacePay','Frieden und 15 Gold Tribut pro Runde zahlen','',tried('peace'))+btn('peaceGet','Frieden fordern: 15 Gold Tribut an dich','',tried('peace'));
    if(!isHuman(f))for(const pi of cedeCands(f,p))acts+=btn('give:'+pi,`Frieden anbieten und ${esc(PROV_DEF[pi].name)} abtreten (${LVLN[lvlOf(pi)]})`,'',tried('peace'));
    {const al=rivals(p).filter(c=>c!==f&&isAlly(p,c)&&atWar(c,f));if(al.length)acts+=`<p class="note badc">Separatfrieden: ${al.map(c=>esc(NF(c))).join(', ')} ${al.length>1?'kämpfen':'kämpft'} weiter gegen ${esc(F.name)}. Schließt du allein Frieden, sinkt die Beziehung zu ${al.length>1?'ihnen':'diesem Verbündeten'} um 15 und dein Ruf um 6.</p>`;}
    if(!isHuman(f))for(const pi of cedeCands(p,f))acts+=btn('cede:'+pi,`Frieden fordern: ${esc(PROV_DEF[pi].name)} abtreten (${LVLN[lvlOf(pi)]})`,'',tried('peace'));
  }else{
    if(d.st==='peace')acts+=btn('ally','Bündnis vorschlagen','primary',tried('ally'));
    if(d.st==='peace'){if(isGB(p,f)){acts+=sysImg('ev_glaubensbund','small')+`<p class="note">Glaubensbund (${esc(relName(facRel(p)))}): Beziehung +6. Wer angegriffen wird, kann den Partner um ${gbHelpAmt()} Gold Hilfe bitten (alle ${GB_HELP_CD} Runden). Der Bund endet bei Krieg, Bündnis oder Glaubenswechsel.</p>`;
        const foes=rivals(p).filter(e=>e!==f&&e!=='horde'&&atWar(p,e)&&!atWar(f,e)).slice(0,2),ak=d.gbAsk!=null?GB_HELP_CD-(S.turn-d.gbAsk):0;for(const e of foes)acts+=btn('gbask:'+e,ak>0?`Bund um Hilfe gegen ${esc(FACTIONS[e].name)} bitten (wieder in ${ak} Runden)`:`Bund um Hilfe gegen ${esc(FACTIONS[e].name)} bitten · ${gbHelpAmt()} Gold`,'',ak>0);
        acts+=btn('ungb','Glaubensbund lösen · Beziehung −6','danger');}
      else{const gc=gbCan(p,f);if(gc.ok)acts+=btn('gb',`Glaubensbund vorschlagen (${esc(relName(facRel(p)))}) · Beziehung +6, Goldhilfe bei Angriff`,'',tried('gb'));}}
    acts+=d.trade?btn('untrade',`Handel beenden (Vertrag noch ${Math.max(0,(d.tEnd||S.turn)-S.turn)} Runden)`):btn('trade',embargoBetween(p,f)?'Handel unmöglich: Embargo':'Handelsabkommen vorschlagen · 20 Runden','',tried('trade')||embargoBetween(p,f));
    {const lo=lendOk(p,f);if(lo.ok||lo.why!=='Braucht eine eigene Bank')acts+=btn('lend',lo.ok?`Kredit gewähren · ${lendAmt()} Gold, zurück 10 × ${Math.round(lendAmt()*1.15/10)}`:`Kredit: ${lo.why}`,'',!lo.ok||myGold<lendAmt());}
    acts+=d.emb2&&d.emb2.by===p?btn('unembargo','Embargo aufheben'):d.emb2&&d.emb2.by===f?`<p class="note badc">${esc(F.name)} hat ein Embargo gegen dich verhängt.</p>`:btn('embargo','Embargo verhängen · Beziehung −15, beendet den Handel','danger');
    acts+=btn('demand','Tribut fordern (15 Gold pro Runde)','',tried('demand')||!!d.trib||scenNoSubmit(f));
    if(!isHuman(f)){const cs=cedeCands(p,f);if(cs.length){acts+=`<h3 class="dsub">Gebiete kaufen</h3>`;for(const pi of cs){const v=provValue(pi);acts+=btn('buy:'+pi,`${esc(PROV_DEF[pi].name)} kaufen (${LVLN[lvlOf(pi)]}) · ${v} Gold`,'',tried('buy')||myGold<v);}}}
    {const mu=mapsUnknown(p,f),mc=mapCost(f),cd=(d.mapT||-99)+15-S.turn;if(mu>0)acts+=btn('maps',cd>0?`Karten kaufen (wieder in ${cd} Runden)`:`Karten kaufen · ${mc} Gold · ${mu} unbekannte Orte`,'',cd>0||myGold<mc||relation(f,p)<-20);}
    if(d.vas===f){const cost=40*provsOf(f).length,since=S.turn-d.vasT,ok=since>=10&&rel>=25;acts+=`<p class="note">Vasall seit ${since} Runden, zahlt ${vassalTribute(f)} Gold Tribut pro Runde. Eingliedern geht nach 10 Runden bei Beziehung ab +25.</p>`+btn('integrate',`Friedlich eingliedern (${cost} Gold)`,'primary',!ok||myGold<cost);}
    else if(!d.vas&&d.st!=='war'&&(provsOf(f).length<=3||scenNoSubmit(f)))acts+=btn('vassal','Unterwerfung fordern','',tried('vassal')||scenNoSubmit(f));
    if(f==='rom'&&scenNoSubmit(f)&&S.scen&&S.scen.id==='hannibal')acts+='<p class="note">Rom beugt sich keinem Feind. Es verhandelt nur über Frieden.</p>';
    if(d.st==='ally')acts+=btn('unally',d.vas===f?'Vasallen freigeben':'Bündnis lösen','danger');
    {const cb=cbOf(p,f);acts+=`<p class="note cbline" style="margin:8px 0 4px">${cb.length?`<b class="okc">Kriegsgrund:</b> ${cb.map(c=>`<b>${esc(c.n)}</b> – ${esc(c.d)}`).join(' · ')}`:`<b class="badc">Kein Kriegsgrund.</b> Ein Krieg kostet dich Beziehung bei allen Reichen (−12) und Ruf (−8) und ${NOCB_TURNS} Runden lang Ordnung −1 im ganzen Reich. Alte Verträge aus einem Geheimauftrag wären einer.`}</p>`;}
    acts+=btn('war',d.truce>0?`Krieg erklären (Waffenstillstand noch ${d.truce} Runden)`:'Krieg erklären','danger',d.truce>0);
  }
  try{acts+=dipCoalHtml(f,btn);}catch(e){console.warn('Koalition',e);}
  try{acts+=amkDipHtml(f,btn);}catch(e){console.warn('Amerika',e);}
  try{acts+=triHtml(f,btn);}catch(e){console.warn('Tribut',e);}
  if(d.st!=='war'){const ec=envoyCost(),cd=(d.envT||-99)+8-S.turn;acts+=`<h3 class="dsub">Beziehung verbessern</h3>`+btn('envoy',d.emb>0?`Gesandter am Hof (noch ${d.emb} Runden)`:cd>0?`Gesandter wieder in ${cd} Runden`:`Gesandten schicken · ${ec} Gold · +2,5 Beziehung je Runde für 6 Runden`,'',d.emb>0||cd>0||myGold<ec);
    if(d.st==='peace'&&!isHuman(f))acts+=d.acc>S.turn?`<p class="note">Durchmarschrecht (gegenseitig) noch ${d.acc-S.turn} Runden. Heere ziehen ohne Beziehungsverlust durch.</p>`+btn('unacc','Durchmarschrecht kündigen · Beziehung −5'):btn('acc','Durchmarschrecht aushandeln · 30 Runden, gegenseitig','',tried('acc'));
    else if(d.st==='ally')acts+=`<p class="note">Als Verbündete dürft ihr euer Land frei durchqueren.</p>`;
    if(!(d.nap>S.turn)&&d.st==='peace')acts+=btn('nap','Nichtangriffspakt vorschlagen · 20 Runden, Beziehung +10','',tried('nap'));else if(d.nap>S.turn)acts+=`<p class="note">Nichtangriffspakt noch ${d.nap-S.turn} Runden. Ein Bruch kostet Ansehen bei allen Reichen.</p>`;
    const st=S.fac[p].store||{},lux=GKEYS.filter(g=>GOODS[g].p>=4&&(st[g]||0)>=5).sort((a,b)=>GOODS[b].p-GOODS[a].p).slice(0,4);
    if(lux.length)acts+=`<div class="row" style="margin-top:2px;flex-wrap:wrap">${lux.map(g=>btn('goods:'+g,`${GOODS[g].i} 5 ${GOODS[g].n} schenken (+${Math.min(20,Math.round(GOODS[g].p*2.2))})`,'',(d.giftT||-99)===S.turn)).join('')}</div>`;
    else acts+=`<p class="note">Warengeschenke: Sobald du mindestens 5 Einheiten Wein, Tuch, Schmuck, Gewürze oder andere Luxuswaren lagerst, kannst du sie hier verschenken.</p>`;
    const foes=rivals(f).filter(e=>e!==p&&e!=='horde'&&atWar(f,e)&&!atWar(p,e)&&!isAlly(p,e)&&knows(e));for(const e of foes.slice(0,3))acts+=btn('join:'+e,`Dem Krieg gegen ${FACTIONS[e].name} beitreten · Beziehung +25`,'',false);
    {const R=dynOf(p).ruler;if(!R.sp&&R.age>=16)acts+=btn('marry',`Ehe stiften (Familie) · Beziehung +${WED_REL}`,'',false);}}
  acts+=`<div class="row" style="margin-top:2px">${btn('gift50','50 Gold schenken','',myGold<50)}${btn('gift150','150 Gold schenken','',myGold<150)}</div>`;
  if(!inContact(p,f))acts=`<p class="dmsg no" style="margin-top:8px">Kein Kontakt: ${esc(F.name)} liegt zu weit entfernt. Gesandte, Verträge, Handel und Heiraten werden erst möglich, wenn ihr eine gemeinsame Grenze habt, auf demselben Kontinent herrscht oder ab der Frühen Neuzeit beide einen Hafen besitzt.</p>`;
  const trib=d.trib?`<p class="note">Tribut: ${d.trib.from===p?'du zahlst':'du erhältst'} ${d.trib.amt} Gold pro Runde, noch ${d.trib.t} Runden.</p>`:'';
  const pct=Math.round((rel+100)/2);
  showModal(`${f===nemF()?`<p class="dmsg no" style="margin-top:0">⚔ Erzfeind: Bündnis und Handel sind ausgeschlossen, Frieden ist schwer zu bekommen. <button class="btn" data-nemopen style="margin-left:6px">Lage ansehen</button></p>`:''}<div class="ptitle"><span class="crest" style="${cst(f)}"></span><div><h2>${esc(F.name)}</h2><p>${S.fac[f].was?`<span class="muted">vormals ${esc(S.fac[f].was)}</span> · `:''}${dipBadge(f)}${facRank(f)>0?` · ${esc(mainTitle(f))}`:''}${d.st==='war'?` seit ${d.warT} Runden`:''}${d.trade?' · Handel':''}${(()=>{try{if(isHumanP(f))return'';const m=warMoodTxt(f,p);return` · Stimmung: <b class="${m.c}">${m.t}</b>`;}catch(e){return'';}})()}</p></div></div>
  <p style="margin:4px 0 0">${attTag(f)}${d.trade?' <span class="dtag">⚖ Handel</span>':''}</p>${relLadder(f)}
  <div class="relbar"><i style="left:${pct}%"></i></div>
  <p class="note" style="margin-top:6px">Beziehung <b>${fmtNum(rel)}</b>:</p><div class="dmem">${parts.map(([l,v])=>{const m=memOf(d).find(x=>x.k===l),ag=m?S.turn-m.t:null;return`<span class="${v>=0.5?'pos':v<=-0.5?'neg':''}">${esc(l)} <b>${fmtNum(Math.round(v))}</b>${ag!=null?`<small>${ag<1?'diese Runde':`vor ${ag} R.`}</small>`:''}</span>`;}).join('')||'<span>neutral</span>'}</div>
  ${grollHtml(f)}${dipHouseHtml(f)}<p class="note">Glaube: <b>${esc(relName(facRel(f)))}</b> · Glaubenspolitik: ${esc(TOL[tolOf(f)].n)}${headTitle(f)?' · '+esc(headTitle(f)):''}${S.fac[f].hw&&S.fac[f].hw.until>S.turn?` · ${esc(hwName(facRel(f)))} gegen ${esc(FACTIONS[S.fac[f].hw.x].name)}`:''}${hbanned(f)?' · '+esc(HEADS[facRel(f)].ban):''}</p>
  <p class="note">Dein Ruf <b>${Math.round(trustOf(p))}</b> (${trustName(trustOf(p))}) · Ruf von ${esc(F.name)} <b>${Math.round(trustOf(f))}</b> (${trustName(trustOf(f))}). Wer Verträge bricht, bekommt schwerer Bündnisse, Pakte und Handel.</p>
  <div class="stats" style="margin-top:10px"><div><span>Orte</span><b>${provsOf(f).length}</b></div><div><span>Heere</span><b>${S.armies.filter(a=>a.f===f).length}</b></div><div><span>Macht</span><b style="font-size:14px">${ratio>1.3?'Stärker':ratio<0.77?'Schwächer':'Ähnlich'}</b></div></div>
  ${trib}${msg?`<p class="dmsg ${msg.ok?'ok':'no'}">${esc(msg.t)}</p>`:''}${d.st!=='war'?tradeInfoHtml(f):''}${dipMapHtml()}
  <div class="list" style="margin-top:12px">${acts}</div>`,[{label:'Zurück',fn:()=>openDipHub()},{label:'Auf der Karte',fn:()=>{setMapMode('dip');setDipView(f);const c=capitalOf(f);if(c!=null)focusProv(c,12);}},{label:'Schließen',cls:'primary'}]);
  $('#dialog').classList.add('wide');try{drawDipMap(f);}catch(e){console.warn(e);}
  document.querySelectorAll('[data-dip]').forEach(b=>b.onclick=()=>{const a=b.dataset.dip,N=FACTIONS[f].name,d=dip(S.player,f);
    const C={war:[`Krieg gegen ${N} erklären?`,`${d.nap>S.turn?'Damit brichst du den Nichtangriffspakt: Beziehung zu allen −12, Ruf −20. ':''}Ein Krieg ohne Kriegsgrund kostet Beziehung zu allen und Ruf.`,'Krieg erklären'],
      embargo:[`Embargo gegen ${N}?`,`Der Handel mit ${N} endet, Beziehung −15.`,'Embargo verhängen'],unally:[`Bündnis mit ${N} lösen?`,'Das Bündnis endet sofort. Verbündete merken sich das.','Bündnis lösen'],
      ungar:[`Garantie für ${N} aufheben?`,`Beziehung zu ${N} −25, zu allen anderen −5.`,'Garantie aufheben']}[a];
    if(C)confirmAct(C[0],C[1],C[2],()=>dipAction(f,a),()=>openDiplomacy(f),{war:'dip_krieg',embargo:'dip_handel'}[a]);else dipAction(f,a);});
  document.querySelectorAll('[data-nemopen]').forEach(b=>b.onclick=()=>openNemesis());document.querySelectorAll('[data-riseopen]').forEach(b=>b.onclick=()=>openRiser(b.dataset.riseopen));
  document.querySelectorAll('[data-coalopen]').forEach(b=>b.onclick=e=>{e.preventDefault();openCoalition();});
}
function envoyCost(){return Math.round(30*EPOCH_COST[ep()]);}
function relLadder(f){const p=S.player,d=dip(p,f),cur=d.st==='war'?0:d.vas?6:d.st==='ally'?5:isGB(p,f)?4:d.trade?3:d.nap>S.turn?2:1;
  const L=['Krieg','Frieden','Nichtangriffspakt','Handel','Glaubensbund','Bündnis','Vasall'];return`<div class="ladder">${L.map((n,i)=>`<span class="${i===cur?'on':i<cur?'past':''}">${n}</span>`).join('<i>›</i>')}</div>`;}
function dipAction(f,act){
  const p=S.player,d=dip(p,f),N=FACTIONS[f].name;let msg=null;
  if(isHuman(f)&&f!==p){const T={peace:'peace',peaceGold:'peace',ally:'ally',trade:'trade',nap:'nap',gb:'gb'}[act];
    if(T){if(S.props.some(x=>x.from===p&&x.to===f&&x.type===T))msg={ok:false,t:'Dieses Angebot liegt schon vor.'};
      else{S.props.push({from:p,to:f,type:T,gold:act==='peaceGold'?100:0});d.tried[T]=S.turn;AUDIO.sfx('recruit');msg={ok:true,t:`Angebot an ${N} gesendet. ${N} entscheidet im nächsten eigenen Zug.`};}
      openDiplomacy(f,msg);return;}
    if(['peacePay','peaceGet','demand','vassal','acc'].includes(act)){openDiplomacy(f,{ok:false,t:`${N} wird von einem Mitspieler geführt. Frieden, Bündnis, Handel und Nichtangriffspakt gehen als Angebot.`});return;}}
  if(act==='coalbuy'||act==='coalneu'||act==='gar'||act==='ungar'){msg=dipCoalAct(f,act);refresh();openDiplomacy(f,msg);return;}
  if(act==='amkpact'||act==='amkpacc'||act==='amkkette'){msg=amkDipAct(f,act);refresh();openDiplomacy(f,msg);return;}
  if(act==='tri'||act==='untri'||act==='trito'){msg=triAct(f,act);refresh();openDiplomacy(f,msg);return;}
  const attempt=(type,o,onOk)=>{d.tried[type==='peace'?'peace':type]=S.turn;const r=aiEval(f,p,type,o);if(r.ok){onOk();AUDIO.sfx('tech');}else{relAdd(p,f,-2,'Abgewiesene Anfragen');AUDIO.sfx('error');}return r.ok?null:{ok:false,t:`${N} lehnt ab. ${r.why}`};};
  if(act==='peace')msg=attempt('peace',{},()=>makePeace(p,f))||{ok:true,t:`${N} nimmt den Frieden an.`};
  else if(act==='dane'){const amt=daneAmt(p);if(!raidKind(f)||S.fac[p].gold<amt||(d.dg&&d.dg.until>S.turn))msg={ok:false,t:'Das geht jetzt nicht.'};else{daneStart(p,f,amt);AUDIO.sfx('coin');addLog(`Danegeld an ${N}: ${amt} Gold. ${DANE_T} Runden Ruhe vor Raubzügen.`,true,'info');msg={ok:true,t:`${N} nimmt ${amt} Gold. ${DANE_T} Runden Ruhe vor Raubzügen.`};}}
  else if(act==='peaceGold')msg=attempt('peace',{gold:100},()=>makePeace(p,f,{gold:{from:p,to:f,amt:100}}))||{ok:true,t:`${N} nimmt Frieden und Gold an.`};
  else if(act==='peacePay')msg=attempt('peace',{pay:15},()=>makePeace(p,f,{trib:{from:p,to:f,amt:15}}))||{ok:true,t:`${N} nimmt den Frieden gegen Tribut an.`};
  else if(act==='peaceGet')msg=attempt('peace',{get:15},()=>makePeace(p,f,{trib:{from:f,to:p,amt:15}}))||{ok:true,t:`${N} beugt sich und zahlt Tribut.`};
  else if(act==='ally')msg=attempt('ally',{},()=>makeAlliance(p,f))||{ok:true,t:`${N} wird dein Verbündeter.`};
  else if(act==='gb')msg=attempt('gb',{},()=>makeGB(p,f))||{ok:true,t:`${N} schließt mit dir einen Glaubensbund.`};
  else if(act==='ungb'){endGB(p,f,'du hast ihn gelöst');relAdd(p,f,-6,'Glaubensbund gelöst');msg={ok:true,t:'Glaubensbund gelöst.'};}
  else if(act.startsWith('gbask:')){const e=act.slice(6);msg=gbAsk(p,f,e);}
  else if(act==='trade')msg=attempt('trade',{},()=>setTrade(p,f,true))||{ok:true,t:`Handelsabkommen mit ${N} geschlossen.`};
  else if(act==='lend'){const X=S.fac[f];if(X.gold>lendAmt()*3&&relation(f,p)<30){msg={ok:false,t:`${N} braucht kein Geld.`};}else{msg=lend(p,f)?{ok:true,t:`${N} nimmt den Kredit an. Beziehung +10.`}:{ok:false,t:'Kredit nicht möglich.'};}}
  else if(act==='embargo'){setEmbargo(p,f,true);AUDIO.sfx('horn');msg={ok:true,t:`Embargo gegen ${N}: kein Handel, ${N} verliert Handelseinnahmen.`};}
  else if(act==='unembargo'){setEmbargo(p,f,false);msg={ok:true,t:'Embargo aufgehoben.'};}
  else if(act==='untrade'){setTrade(p,f,false);relAdd(p,f,-8,'Handel gekündigt');msg={ok:true,t:'Handel beendet.'};}
  else if(act==='demand'){msg=attempt('demand',{},()=>{d.trib={from:f,to:p,amt:15,t:10};relAdd(p,f,-15,'Tribut erzwungen');addLog(`${N} zahlt dir Tribut.`,true,'good');})||{ok:true,t:`${N} zahlt 10 Runden lang Tribut.`};if(!msg.ok)relAdd(p,f,-8,'Dreiste Forderung');}
  else if(act==='vassal')msg=attempt('vassal',{},()=>makeVassal(p,f))||{ok:true,t:`${N} wird dein Vasall.`};
  else if(act==='integrate'){const cost=40*provsOf(f).length;S.fac[p].gold-=cost;integrateVassal(p,f);AUDIO.sfx('win');refreshOwnership();refresh();closeModal();toast(`${N} gehört jetzt zu deinem Reich`);return;}
  else if(act==='unally'){d.st='peace';d.vas=null;relAdd(p,f,-20,'Bündnis gelöst');addLog(`Bündnis mit ${N} gelöst.`,true,'info');msg={ok:true,t:'Bündnis gelöst.'};}
  else if(act==='war'){const broke=d.nap>S.turn;declareWar(p,f);if(broke){d.nap=0;for(const x of rivals(p))if(x!==f)relAdd(p,x,-12,'Paktbruch');addLog(`Du brichst den Nichtangriffspakt mit ${N}. Alle Reiche trauen dir weniger.`,true,'bad');}AUDIO.sfx('horn');msg={ok:true,t:`Krieg gegen ${N}.`};}
  else if(act==='envoy'){const c=envoyCost();S.fac[p].gold-=c;d.emb=6;d.envT=S.turn;relAdd(p,f,3,'Gesandter');AUDIO.sfx('recruit');msg={ok:true,t:`Dein Gesandter ist am Hof von ${N}. Sechs Runden lang steigt die Beziehung.`};}
  else if(act==='nap')msg=attempt('nap',{},()=>{d.nap=S.turn+20;relAdd(p,f,5,'Nichtangriffspakt');addLog(`Nichtangriffspakt mit ${N} für 20 Runden.`,true,'good');})||{ok:true,t:`${N} schließt einen Nichtangriffspakt.`};
  else if(act.startsWith('goods:')){const g=act.slice(6),st=S.fac[p].store||{};if((st[g]||0)>=5){st[g]-=5;const so=S.fac[f].store||(S.fac[f].store={});so[g]=(so[g]||0)+5;const gain=Math.min(20,Math.round(GOODS[g].p*2.2));relAdd(p,f,gain,'Geschenk');d.giftT=S.turn;AUDIO.sfx('recruit');msg={ok:true,t:`${N} freut sich über 5 ${GOODS[g].n}: Beziehung +${gain}.`};}}
  else if(act.startsWith('join:')){const e=act.slice(5);if(!atWar(p,e)){declareWar(p,e);relAdd(p,f,25,'Hilfe im Krieg');wgAdd(f,p,'hilfe');trustAdd(p,2,'Bündnistreue');AUDIO.sfx('horn');msg={ok:true,t:`Du trittst dem Krieg gegen ${FACTIONS[e].name} bei. ${N} ist dir dankbar (+25).`};}}
  else if(act==='marry'){closeModal();openHof('fam');return;}
  else if(act.startsWith('give:')){const pi=+act.slice(5);msg=attempt('peace',{give:pi},()=>{makePeace(p,f);transferProv(p,f,pi);refreshOwnership();})||{ok:true,t:`${N} nimmt ${PROV_DEF[pi].name} und schließt Frieden.`};}
  else if(act.startsWith('cede:')){const pi=+act.slice(5);msg=attempt('peace',{cede:pi},()=>{makePeace(p,f);transferProv(f,p,pi);refreshOwnership();})||{ok:true,t:`${N} schließt Frieden und tritt ${PROV_DEF[pi].name} ab.`};}
  else if(act.startsWith('buy:')){const pi=+act.slice(4),v=provValue(pi);if(S.fac[p].gold>=v){msg=attempt('buy',{pi},()=>{S.fac[p].gold-=v;S.fac[f].gold+=v;transferProv(f,p,pi);d.rel-=5;refreshOwnership();})||{ok:true,t:`${N} verkauft dir ${PROV_DEF[pi].name} für ${v} Gold.`};}}
  else if(act==='acc')msg=attempt('acc',{},()=>{d.acc=S.turn+30;relAdd(p,f,3,'Durchmarschrecht');addLog(`Durchmarschrecht mit ${N} für 30 Runden.`,true,'good');})||{ok:true,t:`${N} gewährt gegenseitiges Durchmarschrecht für 30 Runden.`};
  else if(act==='unacc'){d.acc=0;relAdd(p,f,-5,'Durchmarschrecht gekündigt');msg={ok:true,t:'Durchmarschrecht gekündigt.'};}
  else if(act==='maps'){msg=buyMaps(p,f)?{ok:true,t:`${N} verkauft dir Karten. Ihr Reich und seine Nachbarn sind aufgedeckt.`}:{ok:false,t:'Karten gibt es gerade nicht. Die Beziehung muss mindestens −20 sein.'};}
  else if(act==='route'){msg=upgradeRoute(f)?{ok:true,t:`Route nach ${N} ausgebaut.`}:{ok:false,t:'Ausbau nicht möglich.'};}
  else if(act==='gift50'||act==='gift150'){const g=act==='gift50'?50:150;S.fac[p].gold-=g;S.fac[f].gold+=g;relAdd(p,f,Math.min(25,g/6),'Geschenk');AUDIO.sfx('recruit');msg={ok:true,t:`${N} nimmt dein Geschenk dankbar an.`};}
  refreshOwnership();refresh();openDiplomacy(f,msg);
}


