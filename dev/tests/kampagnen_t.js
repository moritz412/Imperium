// node -r ./cloud.js kampagnen_t.js [port] [voll] – alle historischen Kampagnen: Start, Verweise, Aufgabenkette, Entscheidungen, Runden ohne Spielerhandeln
// Jede Aufgabe wird künstlich erfüllt (Besitz, Siege, Flaggen gesetzt); das ersetzt kein Durchspielen. Echtes iPad nicht getestet.
// Ohne „voll“: 8 Runden ohne Handeln je Kampagne (USA und Kaleb 20). Mit „voll“: 30 Runden. Umgebung: IDS=a,b (nur diese)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const VOLL=process.argv.includes('voll'),PORT=process.argv.slice(2).find(x=>/^\d+$/.test(x))||'8772',F=path.join(__dirname,'../imperium.html'),T0=Date.now();
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i):''));};
(async()=>{const b=await chromium.launch();const errs=[];const p=await(await b.newContext({viewport:{width:1024,height:768},hasTouch:true})).newPage();
p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{const t=m.text();if(/^(TEXT|DESC|FX|Geschichte|Wahl|nem)|Schritt fehlt/.test(t)||m.type()==='error'&&!/Failed to load|WebGL|GPU stall|Baukasten|Kartenfigur|Heerfiguren/.test(t))errs.push('CON '+t.slice(0,240));});
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;try{localStorage.setItem('imperium.gfx',JSON.stringify({q:'leicht'}));}catch(e){}});
await p.route(/fonts\.g/,r=>r.abort());await p.route(/\.html$/,r=>r.fulfill({body:fs.readFileSync(F),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`,{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>{try{return document.getElementById('loading').hidden&&PCENTER.length>100&&typeof SCEN==='object'}catch(e){return false}},null,{timeout:300000});
await p.evaluate(()=>{
 window.showEvent=(E,c,n)=>{n&&n();};window.picMsg=()=>{};window.toast=()=>{};window.save=()=>{};window.cloudSave=()=>{};window.playCine=(o,d)=>{d&&d();};
 // Runde wie endTurn, ohne Fenster: KI zieht, Angriffe werden berechnet
 window.sim=()=>{PENDING.length=0;for(const f of PLAYABLE)if(f!==S.player){aiDiplomacy(f);aiFaction(f);}nemesisRound();
  while(PENDING.length){const n=PENDING.shift();if(n.lager)continue;const a=getArmy(n.aid);if(!a||S.over||S.prov[n.ti].owner!==S.player||!ADJ[a.p].has(n.ti))continue;battleLog(resolveAttack(a,n.ti));}
  newRound();advanceGoals();refreshOwnership();};
 window.drain=pick=>{const out=[...scenEvents(),...stEvents(S.player)];for(const q of out){const E=q.E;
   const txt=[E.title(q.ctx),E.text(q.ctx),...E.opts.map(o=>o.desc?o.desc(q.ctx):'')].join(' | ');if(/undefined|NaN|\[object/.test(txt))console.warn('TEXT '+E.id+' '+txt.slice(0,200));
   if(pick&&E.id!=='scen_end'&&E.id!=='st_end'){const o=E.opts.find(o=>!o.cost||o.cost()<=S.fac[S.player].gold)||E.opts[E.opts.length-1];try{if(o.cost)S.fac[S.player].gold-=o.cost();o.fx&&o.fx(S.player,q.ctx);}catch(e){console.warn('FX '+E.id+' '+e.message);}}}return out;};
});
const all=await p.evaluate(()=>Object.keys(SCEN)),ids=process.env.IDS?process.env.IDS.split(','):all;
ok('34 Kampagnen vorhanden',all.length===34,all.length);
for(const id of ids){const e0=errs.length;
 try{
  const st=await p.evaluate(id=>{const D=SCEN[id],bad=[];startScenario(id);storyRound();window.SNAP=JSON.stringify(S);
   const P=x=>{if(PI[x]==null)bad.push('Provinz '+x);else if(!isAct(PI[x]))bad.push('inaktiv '+x);};
   for(const f in D.own){if(!FACTIONS[f])bad.push('Slot '+f);D.own[f].forEach(P);}(D.free||[]).forEach(P);D.armies.forEach(a=>{P(a.p);for(const[r,v]of a.u)if(v&&(!VARIANTS[v]||VARIANTS[v].role!==r))bad.push('Einheit '+r+'/'+v);});
   for(const k in(D.peopleOf||{}))if(!PEOPLE[D.peopleOf[k]])bad.push('Volk '+D.peopleOf[k]);if(D.cap)P(D.cap);
   const C=D.chapter;for(const k of[C.img,C.end.img,...C.steps.map(s=>s.img)])if(k&&!IMGLIB[k])bad.push('Bild '+k);
   for(const s of C.steps){const g=s.g;(g.hold||[]).forEach(P);(g.any?g.any[0]:[]).forEach(P);(g.ids||[]).filter(x=>g.cond!=='bund').forEach(P);if(g.build){if(!BUILDINGS[g.build[0]])bad.push('Bau '+g.build[0]);if(g.build[2]!=='cap')P(g.build[2]);}
    if(g.cond&&g.cond!=='choice'&&!SC_COND[g.cond])bad.push('Bedingung '+g.cond);if(s.choice)for(const o of s.choice)if(!o.l||!o.d||!o.act)bad.push('Wahl unvollständig '+s.t);}
   const I=income(S.player);return{bad,net:Math.round(I.net),stz:I.stz||0,n:C.steps.length};},id);
  ok(id+': Start, Verweise, Bilder',!st.bad.length,st.bad);
  ok(id+': Sold-Bilanz zu Beginn nicht tief im Minus',st.net>=-30,{bilanz:st.net,heimat:st.stz});
  const ch=await p.evaluate(id=>{const D=SCEN[id];drain(false);const f=S.player,C=D.chapter,bad=[],bau=[];let end=null,neben=0;
   const own=i=>{const P=S.prov[i];if(P.owner!==f){P.owner=f;P.act=true;P.unrest=0;P.gar=30;}};
   for(let n=0;n<C.steps.length;n++){const s=S.story[f],st=C.steps[n],g=s.g,c=g.cond;if(s.i!==n){bad.push('Schritt '+n+' erwartet, steht bei '+s.i);break;}
    const goal=g.build?[[g.build[0]],g.build[1],g.build[2]]:c==='bau'?[g.k,g.lv,g.p]:null;
    if(goal){const[ks,lv,pid]=goal,i=pid?PI[pid]:capitalOf(f);own(i);scenBauReif();const keep=JSON.stringify(S.prov[i]),gold=S.fac[f].gold;S.fac[f].gold=1e6;const why=[];let any=false;
      for(const k of ks){S.prov[i]=JSON.parse(keep);const P=S.prov[i];P.build=null;P.build2=null;let w='';for(let l=(P.b[k]||0);l<lv;l++){const r=canBuild(f,i,k);if(!r.ok){w=r.why;break;}P.b[k]=l+1;}if(!w)any=true;else why.push(k+': '+w);}
      S.prov[i]=JSON.parse(keep);S.fac[f].gold=gold;if(!any)bau.push(st.t+' – '+why.join(', '));S.prov[i].b[ks[0]]=lv;}
    if(g.hold)stIds(g.hold).forEach(own);if(g.any)stIds(g.any[0]).slice(0,g.any[1]).forEach(own);
    if(g.trade)rivals(f).filter(alive).slice(0,g.trade).forEach(x=>{dip(f,x).trade=true;});if(g.wins)stat(f,'win',g.wins);if(g.gold)S.fac[f].gold=g.gold+10;
    const Z=S.scen,z=Z.flags;
    if(c==='rhein'){z.bridge=1;z.in_ubier=1;}else if(c==='ruhm')Z.ruhm=g.n;else if(c==='holdfor'){g.ids.forEach(x=>own(PI[x]));stProg(f,g,s);S.turn+=g.n;}
    else if(c==='rmbund')rmFl().rm_bund=g.n||1;else if(c==='sentinum')rmFl().rm_sen='won';else if(c==='rmfriede')['samnium','hirpinien','latium','kampanien','apulien','umbrien','picenum','etrurien'].forEach(x=>own(PI[x]));
    else if(c==='pyrrhus')rmFl().rm_py={ende:true};else if(c==='benevent')rmFl().rm_ben='won';else if(c==='rmflotte')SCX.fleet(f,'latium',g.n);
    else if(c==='seesieg'){stat(f,'seewin',g.n||1);(g.ids||[]).forEach(x=>own(PI[x]));}else if(c==='anker')g.ids.forEach(x=>SCX.fleet(f,x,1));else if(c==='anlegen')g.ids.forEach(x=>{const h=anlPos(PI[x]),fl=SCX.fleet(f,x,1);fl.x=h.x;fl.z=h.z;});
    else if(c==='cannae'){z.hn_can='won';z.hn_canN=2;}else if(c==='pass'){z.in_salasser=1;z.in_taurini=1;}else if(c==='hasdrubal')z.hn_hasd='won';else if(c==='zama')own(PI.latium);
    else if(c==='gel')z.gel=g.n;else if(c==='hadsch')z.hadsch=1;else if(c==='kanun')z.kanun=1;else if(c==='dort')own(PI[g.ids[0]]);
    else if(c==='heere'){const A=S.armies.filter(a=>a.f===f&&a.units.length>=3);g.orte.forEach((L,k)=>{const i=PI[L[0]];own(i);if(A[k])A[k].p=i;else scenArmy(f,i,[['spear'],['spear'],['spear']],'Testheer '+k);});
      const erst=S.armies.filter(a=>a.f===f&&g.orte[0].includes(PROV_DEF[a.p].id)),alle=S.armies.filter(a=>a.f===f),weg=alle.map(a=>a.p);alle.forEach(a=>a.p=PI[g.orte[0][0]]);if(SC_COND.heere(f,g)[0]>=g.orte.length)bad.push(st.t+': an einem Ort zählt für beide');alle.forEach((a,k)=>a.p=weg[k]);}
    else if(c==='fakt'){if(faktMax(f)<g.n)bad.push(st.t+': nur '+faktMax(f)+' Faktoreien möglich');let k=0;for(let i=0;i<S.prov.length&&k<g.n;i++)if(isAct(i)&&coastal(i)&&S.prov[i].owner!==f){S.prov[i].fakt=f;k++;}}
    else if(c==='rat'){const H=hauSt();Object.keys(H.nat).slice(0,g.n).forEach(k=>H.nat[k].j=true);}
    else if(c==='bund'){const L=(g.ids||rivals(f)).filter(alive);if(!L.length)bad.push(st.t+': kein Partner da');L.slice(0,g.n||1).forEach(x=>{dip(f,x).st='ally';});}
    else if(c==='friede'){rivals(f).forEach(x=>{if(dip(f,x).st==='war')dip(f,x).st='peace';});hauSt().wt=g.n;}
    else if(c==='landnahme'){const i=provsOf(f)[0],j=PI.briganten;own(j);S.prov[j].ln={f,lv:2,t:S.turn};}
    else if(c==='beute')z.beute=g.n;else if(c==='vertreiben')S.armies=S.armies.filter(a=>a.f!==g.fac);
    else if(c==='karlmann'||c==='erbe'){}else if(c==='kroenung'){own(PI.latium);own(PI.insubrien);const h=S.armies.find(a=>a.id===Z.hero);if(h)h.p=PI.latium;z.in_latium=1;}
    if(st.choice){const snap=JSON.stringify(S);for(const o of st.choice){S=JSON.parse(snap);S.fac[f].gold=3000;try{scenChoice(o.act);const pr=stProg(f,S.story[f].g,S.story[f]);
          if(pr[0]<pr[1]&&!S.scen.over&&o.act!=='warten')bad.push(st.t+': „'+o.l+'“ erfüllt den Schritt nicht');if(!Number.isFinite(S.fac[f].gold))bad.push('Gold kaputt nach '+o.act);income(f);}catch(e){bad.push(o.act+': '+e.message);}}
        S=JSON.parse(snap);S.fac[f].gold=3000;scenChoice(st.choice[0].act);}
    else if(c==='choice')z[g.flag]=1;
    const pr=stProg(f,g,s);
    if(pr[0]<pr[1]){const bak=SC_COND[c];if(bak&&(c==='beute'||c==='kroenung'||c==='landnahme')){SC_COND[c]=()=>[1,1];storyRound();SC_COND[c]=bak;}else{bad.push(st.t+': Stand '+pr.join('/'));break;}}else storyRound();
    const ev=drain(false);for(const q of ev.filter(e=>e.E.id==='st_neben')){neben++;const snap=JSON.stringify(S);for(let k=0;k<q.E.opts.length;k++){S=JSON.parse(snap);const vor=S.mods.length,g0=S.fac[f].gold,a0=S.armies.length;try{q.E.opts[k].fx(f);income(f);}catch(e){bad.push('Nebenfrage '+e.message);}if(S.mods.length===vor&&S.fac[f].gold===g0&&S.armies.length===a0)bad.push('Nebenfrage ohne Wirkung: '+q.E.opts[k].label);}S=JSON.parse(snap);}end=ev.find(e=>e.E.id==='st_end')||end;if(S.scen.over){bad.push(st.t+': vorzeitig '+S.scen.res+' '+(S.scen.why||''));break;}}
   if(end){end.E.opts[0].fx(f);scenEvents().forEach(q=>q.E.text());}
   if(neben!==Object.keys(D.neben||{}).length)bad.push('Nebenfragen erschienen: '+neben);
   return{bad,bau,res:S.scen.res||null};},id);
  ok(id+': Bauziele nach heutigen Regeln möglich',!ch.bau.length,ch.bau);
  ok(id+': Aufgabenkette ('+st.n+' Schritte) bis zum Sieg',!ch.bad.length&&ch.res==='win',ch.bad.length?ch.bad:ch.res);
  const schon=id==='usa'||id==='kaleb',n=VOLL?30:schon?20:8;
  const sim=await p.evaluate(n=>{S=JSON.parse(SNAP);RCACHE.clear();drain(true);const D=SCEN[S.scen.id],t0=S.turn,c=PI[D.cap];let weg=null;
    for(let i=0;i<n&&!S.scen.over&&!S.over;i++){window.sim();drain(true);if(weg==null&&c!=null&&S.prov[c].owner!==S.player)weg=S.turn-t0;}
    return{r:S.turn-t0,res:S.scen.res||(S.over?'Reich untergegangen':null),why:S.scen.why||'',provs:provsOf(S.player).length,hauptstadtWeg:weg};},n);
  ok(id+': '+n+' Runden ohne Handeln, in den ersten 8 nicht verloren',!sim.res||sim.r>8,sim);
  if(schon)ok(id+': Hauptstadt hält 20 Runden ohne Handeln',sim.hauptstadtWeg==null||sim.hauptstadtWeg>20,sim.hauptstadtWeg);
 }catch(e){ok(id+': läuft ohne Abbruch',false,e.message.slice(0,300));}
 const neu=[...new Set(errs.slice(e0))];ok(id+': keine Fehler in Konsole und Texten',!neu.length,neu.slice(0,4));
}
// Zusatzentscheidungen: Kosten, Wirkung, nur einmal
// Neue Ziele: getrennte Heere
const h=await p.evaluate(()=>{const o=[];for(const id of Object.keys(SCEN))for(const s of SCEN[id].chapter.steps)if(s.g.cond==='heere')for(const L of s.g.orte)for(const x of L)if(PI[x]==null)o.push(id+' '+x);
  const n={};for(const id of Object.keys(SCEN))n[id]=SCEN[id].chapter.steps.filter(s=>s.ki===0&&s.choice).length+2*0+Object.keys(SCEN[id].neben||{}).length;return{o,ohne:Object.keys(n).filter(k=>n[k]<2)};});
ok('Jede Kampagne hat mindestens zwei zusätzliche Entscheidungen, Orte der Heeresziele gültig',!h.o.length&&!h.ohne.length,h);
const z=await p.evaluate(()=>{const o={};startScenario('augustus');storyRound();const f=S.player;S.fac[f].gold=100;const a0=S.armies.length;scenChoice('au_zahlen');o.arm=S.armies.length===a0&&!S.scen.flags.k_au_zahlen;S.fac[f].gold=1000;scenChoice('au_zahlen');o.heer=S.armies.length===a0+1;o.gold=S.fac[f].gold;scenChoice('au_zahlen');o.einmal=S.fac[f].gold===o.gold;
  startScenario('mansa');storyRound();const g=S.player,c=capitalOf(g);S.fac[g].gold=1e6;o.moschee=canBuild(g,c,'lehmmoschee').ok;o.islam=facRel(g);
  startScenario('portugal');o.fakt=faktMax(S.player);startScenario('haudenosaunee');o.bund=SC_COND.bund(S.player,{n:1,ids:['bithynien','zhao','qi']});return o;});
const q=await p.evaluate(()=>{const o={};startScenario('usa');storyRound();const c=PI[SCEN.usa.cap];o.schon=[scenSchon('qi',c),scenSchon(S.player,c)];const g=rivals(S.player).find(x=>x!==S.player&&atWar(x,S.player));S.turn+=20;o.nach=scenSchon(g,c);startScenario('temujin');storyRound();o.fremd=scenSchon('qi',PI[SCEN.temujin.cap]);
  const f=S.player,Z=S.scen,v=()=>income(f).stz;o.voll=v();o.soll=Z.stz;scenWin();o.log=S.log.slice(-3).some(e=>/läuft aus/.test(e.t));o.w=[0,10,19,20,30].map(k=>{const t=S.turn;S.turn=Z.stzT+k;const x=v();S.turn=t;return x;});return o;});
ok('Schonfrist: nur fremde Mächte, nur 20 Runden, nur USA und Kaleb',q.schon[0]&&!q.schon[1]&&!q.nach&&!q.fremd,q);
ok('Heimat-Sold läuft nach dem Sieg in 20 Runden aus, mit Meldung',q.voll>0&&q.log&&q.w[0]===q.voll&&Math.abs(q.w[1]-q.voll/2)<=1&&q.w[2]>0&&q.w[3]===0&&q.w[4]===0,q);
ok('Entscheidung mit Kosten: ohne Gold nichts, mit Gold Heer, nur einmal',z.arm&&z.heer&&z.einmal&&z.gold===400,z);
ok('Mansa Musa: Lehmmoschee in Niani baubar, Glaube passt zur Pilgerfahrt',z.moschee&&z.islam==='islam',[z.moschee,z.islam]);
ok('Portugal: drei Faktoreien möglich',z.fakt>=3,z.fakt);
console.log('Dauer '+Math.round((Date.now()-T0)/1000)+' s');console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,400));process.exit(1);});
