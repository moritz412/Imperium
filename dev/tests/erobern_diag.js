// Nur für erobern_mess.js mit DIAG=1: Warum wachsen die fünf größten Reiche nicht? Beobachtet, ändert nichts. Ergebnis in window.H.
module.exports=function(){
  const H=window.H={runden:0,heere:0,einh:0,krieg:0,kriege:0,lager:{},gewinn:{},verlust:{},ww:0,koal:0,gold:0,ordnung:0,frieden:0,belagEnde:{},friedenNach:[]};
  const top=()=>PLAYABLE.filter(f=>f!=='horde'&&alive(f)).sort((a,b)=>provsOf(b).length-provsOf(a).length).slice(0,5);
  const zu=(o,k,n=1)=>o[k]=(o[k]||0)+n;let T=[],R0=-1;
  const _a=aiFaction;aiFaction=function(f){if(S.turn!==R0){R0=S.turn;T=top();H.runden++;if(S.coal&&T.includes(S.coal.t))H.koal++;}
    if(f===T[0]&&S.turn%5===0){const A=S.armies.filter(a=>a.f===f),I=income(f);(H.top=H.top||[]).push([S.turn,f,provsOf(f).length,'Heere',A.length+'/'+armyCap(f),'Einh',A.reduce((s,a)=>s+a.units.length,0),'Deckel',Math.round(6+provsOf(f).length*2.5),'Gold',Math.round(S.fac[f].gold),'netto',Math.round(I.net),'Steuer',Math.round(I.tax),'Sold',Math.round(I.upk),'Preis',recruitCost(f,capitalOf(f),'sword'),'Kraft',Math.round(facPower(f)),'Feinde',rivals(f).filter(x=>x!=='horde'&&atWar(f,x)).map(x=>x+':'+Math.round(facPower(x))+(sharesBorder(f,x)?'g':'')).join(' ')].join(' '));}
    if(T.includes(f)){const A=S.armies.filter(a=>a.f===f&&!a.boat),W=rivals(f).filter(x=>x!=='horde'&&atWar(f,x));H.heere+=A.length;H.einh+=A.reduce((s,a)=>s+a.units.length,0);if(W.length)H.krieg++;H.kriege+=W.length;H.ww+=wwOf(f);H.gold+=S.fac[f].gold/EPOCH_COST[ep()];const O=provsOf(f);H.ordnung+=O.filter(i=>provOrder(i)<0).length/O.length;
      for(const a of A){const p=armyPower(a),hT=threat(a.p,f);let g='';
        if(a.st==='belagern')g='belagert';else if(a.mp<=0)g='ohneZug';else if(a.hold>=S.turn)g='haelt';
        else{let best=0,frei=0,feind=0;for(const n of ADJ[a.p]){const o=S.prov[n].owner;if(o===f||!atWar(f,o))continue;const r=p/Math.max(1,provDefense(n,f,true))/(riverX(a.p,n)?1.2:1);if(o==='frei')frei=Math.max(frei,r);else{feind=1;best=Math.max(best,r);}}
          g=hT>0&&hT>(provDefense(a.p)-p)*1.1?'bindetHeimat':feind?best>=1.3?'kannAngreifen':best>=.75?'nurBelagern':'zuSchwach':frei?frei>=1.6?'freiMoeglich':'freiZuSchwach':W.length?'fernVomFeind':'Friede';}
        zu(H.lager,g);}}
    return _a.apply(this,arguments);};
  const _k=makePeace;makePeace=function(a,b){const d=dip(a,b);if(d.st==='war'&&(T.includes(a)||T.includes(b))){H.frieden++;H.friedenNach.push(d.warT);}return _k.apply(this,arguments);};
  let vor=S.prov.map(P=>P.owner);const _n=newRound;newRound=function(){const r=_n.apply(this,arguments);S.prov.forEach((P,i)=>{if(vor[i]!==P.owner){const art=o=>o==='frei'?'frei':o==='horde'?'horde':'reich';if(T.includes(P.owner))zu(H.gewinn,art(vor[i]));if(T.includes(vor[i]))zu(H.verlust,art(P.owner));}});vor=S.prov.map(P=>P.owner);return r;};
};
