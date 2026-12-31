// Regelvarianten NUR für die Messung (dev/docs/erobern_hebel.md), von erobern_mess.js mit VAR=… in die Seite gesetzt. Im Spiel ist nichts davon.
// VAR: basis (heutige Regel, nur zählen) · k (Mitfallen wie im Konzept) · danach beliebig kombinierbar:
//      1 Kernland weniger geschützt · u Kleinreiche geben auf · f Frieden mit ganzer Provinz · o freie Orte schließen sich an · v höhere Verwaltungsgrenze
// Vereinfachungen: „besetzt“ ohne Steuerabschlag und ohne Eingliederungsdauer; nur die Befreiung (Hauptstadt binnen 6 Runden zurück) ist nachgebildet.
module.exports=function(VAR){
  const an=c=>VAR!=='basis'&&VAR.includes(c),K=an('k'),realm=o=>o&&o!=='frei'&&o!=='horde';
  const H=window.H={faelle:0,ausFrei:0,mit:0,frist:0,befreit:0,frieden:0,auf:0,frei:0};
  let pend=[],bes=[];
  const orte=reg=>REG[reg].provs.filter(i=>isAct(i));
  const heer=(pi,f)=>armiesAt(pi).some(a=>a.f===f);
  const art=pi=>pKind(pi)==='burg'?2:(S.prov[pi].b.walls||0)>0||lvlOf(pi)>2?1:0;
  // Runden bis zur Übergabe je Epoche: [offen, ummauert, Burg]; null = bleibt
  const FRIST=[[null,null,null],[2,null,null],[0,6,null],[0,0,4],[0,0,2]];
  function geben(pi,a,unruhe){const v=S.prov[pi].owner;if(v===a)return false;const P=S.prov[pi];
    if(realm(v)){const P0=P.owner;P.owner=a;for(const x of S.armies)if(x.p===pi&&x.f===v){const back=[...ADJ[pi]].find(n=>S.prov[n].owner===v);if(back!=null)x.p=back;}P.owner=P0;}
    P.owner=a;P.unrest=Math.max(P.unrest||0,unruhe==null?3:unruhe);P.uw='Machtwechsel';P.build=null;P.build2=null;P.q=null;P.prot=null;if(S.sieges&&S.sieges[pi])delete S.sieges[pi];
    M.ev.push({r:M.r,p:pi,v,a,k:'M'});M.own[pi]=a;return true;}
  function fall(reg,haupt,v,a,capVor){
    // Befreiung: der alte Besitzer holt die Hauptstadt binnen 6 Runden zurück
    const b=bes.filter(x=>x.reg===reg&&x.v===a&&x.a===v&&M.r-x.r<=6);for(const x of b)if(S.prov[x.pi].owner===x.a&&geben(x.pi,x.v,1))H.befreit++;
    bes=bes.filter(x=>!b.includes(x));pend=pend.filter(x=>!(x.reg===reg&&x.a!==a));
    if(realm(v))H.faelle++;else H.ausFrei++;
    if(K&&realm(v)){const kern=capVor!=null&&PROV_DEF[capVor].reg===reg;
      if(!kern||an('1'))for(const i of orte(reg)){if(i===haupt||S.prov[i].owner!==v||heer(i,v))continue;const t=art(i);if(kern&&t>0)continue;const d=FRIST[ep()][t];if(d==null)continue;
        if(d===0){if(geben(i,a)){H.mit++;bes.push({reg,pi:i,v,a,r:M.r});}}else pend.push({reg,pi:i,v,a,haupt,due:M.r+d});}}
    if(an('u'))for(const w of [...new Set(orte(reg).map(i=>S.prov[i].owner))]){if(!realm(w)||w===a||w===v||isAlly(a,w)||provsOf(w).length>2)continue;
      for(const i of orte(reg))if(S.prov[i].owner===w&&!heer(i,w)&&geben(i,a,2))H.auf++;}
  }
  for(const name of ['concludeAttack','captureBySiege']){const _f=window[name];window[name]=function(x,y){const ti=name==='concludeAttack'?x.ti:y,a=name==='concludeAttack'?x.a.f:x.f,reg=PROV_DEF[ti].reg,von=S.prov[ti].owner,h=provHaupt(reg)===ti,cap=realm(von)?capitalOf(von):null;
    const r=_f.apply(this,arguments);if(h&&von!==a&&realm(a)&&S.prov[ti].owner===a){fall(reg,ti,von,a,cap);checkElimination();}return r;};}
  if(an('f')){const _k=kiFrieden;window.kiFrieden=function(f,e){const ws=warScore(f,e),W=ws>=0?f:e,L=ws>=0?e:f;
    if(Math.abs(ws)>=30&&realm(W)&&realm(L)){const cap=capitalOf(L),kern=cap!=null?PROV_DEF[cap].reg:null,regs=[...new Set(provsOf(L).map(i=>PROV_DEF[i].reg))].filter(r=>r!==kern);
      let reg=regs.find(r=>{const h=provHaupt(r);return h!=null&&S.prov[h].owner===W;});if(reg==null){const c=cedeCands(W,L).find(i=>PROV_DEF[i].reg!==kern);if(c!=null)reg=PROV_DEF[c].reg;}
      if(reg!=null){const L2=orte(reg).filter(i=>S.prov[i].owner===L);makePeace(W,L);for(const i of L2)if(geben(i,W,1.5))H.frieden++;checkElimination();refreshOwnership();return;}}
    return _k.apply(this,arguments);};}
  if(an('v')){const _c=adminCap;window.adminCap=function(f){return _c.apply(this,arguments)+6*ep();};}
  M.tick=()=>{
    const rest=[];for(const x of pend){if(S.prov[x.pi].owner!==x.v||S.prov[x.haupt].owner!==x.a)continue;if(M.r<x.due){rest.push(x);continue;}if(!heer(x.pi,x.v)&&geben(x.pi,x.a)){H.frist++;bes.push({reg:x.reg,pi:x.pi,v:x.v,a:x.a,r:M.r});}}pend=rest;
    if(an('o'))for(const R of REGION_LIST){const h=provHaupt(R.id);if(h==null)continue;const o=S.prov[h].owner;if(!realm(o))continue;for(const i of orte(R.id))if(S.prov[i].owner==='frei'&&art(i)===0&&geben(i,o,1))H.frei++;}
    checkElimination();};
};
