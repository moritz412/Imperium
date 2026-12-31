/* ===================== Bautrupps im Gerätebau (31.12., Moritz: „eine Art Baukontingent, welches angezeigt wird“) =====================
   Das Heer hat je nach Größe (und Belagerungskunst) 1 bis 4 Bautrupps. Antippen einer Karte schickt einen Trupp dorthin, auch mehrere auf dasselbe;
   freie Trupps arbeiten von selbst (Leitern, Rammbock, mehr Leitern, Turm). Damm, Stollen und doppelter Ring nehmen dieselben Trupps.
   Arbeit in halben Runden (s.w2): jeder Trupp schafft eine je Runde, zwei Trupps also so viel wie früher. s.tr[i]: '' = von selbst, null = ruht, sonst der Posten.
   s.ls = gewünschte Leiterbündel (je 2 Leitern). Nur für menschliche Belagerer im freien Spiel; Computer, Geschichten und Mehrspieler wie bisher. */
function btAn(s){return!!(s&&s.plan&&ausAn());}
function btZahl(s){const a=getArmy(s.aid);return clamp(1+Math.floor((a?armyMen(a):0)/400),1,3)+(hasTech(s.f,'siege')||techBonus(s.f,'storm')>0?1:0);}
function btNorm(s){if(s.w2)return s;const B=s.bau||(s.bau={});s.w2=1;for(const k of['ram','tow','bat','fuell'])if(B[k])B[k]*=2;if(B.lad)B.lad=2;
  if(s.mine&&!s.mine.ok)btStart(s,'mine');if(s.dring&&!s.doppel)btStart(s,'dring');return s;}
function btTrupps(s){btNorm(s);const n=btZahl(s),T=s.tr||(s.tr=[]);while(T.length<n)T.push('');return T.slice(0,n);}
const btSoll=s=>s.ls||2;
const btBedarf=(ti,k)=>k==='lad'?1:2*SGER[k].r(festVon(ti));
const btZiel=(s,ti,k)=>k==='lad'?btSoll(s):btBedarf(ti,k);
const btVoll=(s,ti,k)=>(s.bau[k]||0)>=btZiel(s,ti,k);
function btPosten(s,ti,k){if(k==='mine')return!!(s.mine&&!s.mine.ok);if(k==='dring')return!!(s.dring&&!s.doppel);return sgListe(ti).includes(k)&&!btVoll(s,ti,k);}
/* wer arbeitet in dieser Runde woran: {wer:[je Trupp], plus:{Posten:Arbeit}} */
function btVerteilung(s,ti){const T=btTrupps(s),wer=T.map(()=>null),plus={},L=sgListe(ti);
  const nimm=(i,k)=>{wer[i]=k;plus[k]=(plus[k]||0)+1;};
  T.forEach((k,i)=>{if(k&&btPosten(s,ti,k))nimm(i,k);});
  const reihe=[...(s.plan||[]).filter(k=>L.includes(k)).map(k=>[k,btZiel(s,ti,k)]),['lad',1],['ram'],['lad',btSoll(s)],['tow'],['bat']].filter(q=>L.includes(q[0]));
  T.forEach((k,i)=>{if(wer[i]||k===null)return;const q=reihe.find(([x,z])=>(s.bau[x]||0)+(plus[x]||0)<(z||btZiel(s,ti,x)));if(q)nimm(i,q[0]);});
  return{wer,plus};}
function btBauen(s,ti){const V=btVerteilung(s,ti);for(const k in V.plus){if(k==='mine'||k==='dring')continue;const war=sgDa(s,ti,k);s.bau[k]=Math.min(btZiel(s,ti,k),(s.bau[k]||0)+V.plus[k]);
    if(!war&&sgDa(s,ti,k)&&s.f===S.player)addLog(`Vor ${ausOrt(ti)}: ${SGER[k].n} ${k==='lad'?'stehen':'steht'} bereit.`,true,'good');}}
/* Stollen und Ring: ein Trupp so schnell wie früher, jeder weitere halb so viel dazu, ohne Trupp ruht die Arbeit */
function btTempo(s,k){if(!btAn(s))return 1;const n=btTrupps(s).filter(x=>x===k).length;return n?1+(n-1)*.5:0;}
function btRunden(s,k,rest){const v=btTempo(s,k);return v?Math.ceil(rest/v):0;}
/* einen Trupp dorthin schicken: erst ruhende, dann freie, dann von dort, wo die meisten stehen. false = alle sind schon da */
function btGib(s,ti,k){const n=btZahl(s),T=s.tr||(s.tr=[]);while(T.length<n)T.push('');const L=T.slice(0,n);let i=L.indexOf(null);if(i<0)i=L.indexOf('');
  if(i<0){const z=x=>L.filter(y=>y===x).length;let m=0;L.forEach((x,j)=>{if(x!==k&&z(x)>m){m=z(x);i=j;}});}if(i<0)return false;T[i]=k;return true;}
/* Stollen oder Ring begonnen: genau ein Trupp geht hin; abgebrochen: er arbeitet wieder von selbst */
function btStart(s,k){if(!(s.tr||[]).includes(k))btGib(s,null,k);}
function btLos(s,k){if(s.tr)s.tr=s.tr.map(x=>x===k?'':x);}
/* ---------- Anzeige ---------- */
const BT_SYMB='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d494"/><stop offset=".55" stop-color="#b98a45"/><stop offset="1" stop-color="#6d4a1f"/></linearGradient></defs><g fill="url(#b)" stroke="url(#b)"><circle cx="21" cy="9" r="6" stroke="none"/><path d="M13 18h15l4 12-5 2-3-6v8l5 13h-7l-3-10-4 10H8l5-14z" stroke="none"/><path d="M39 7L26 38" stroke-width="3" fill="none"/><path d="M24 35l7 3-3 8q-7 0-7-6z" stroke="none"/></g></svg>');
const btName=(s,k)=>k===null?'ruht':!k?'frei':k==='mine'?minName():k==='dring'?dringName():SGER[k].n;
const btMarke=(s,ti,k)=>{if(!btAn(s))return'';const n=btVerteilung(s,ti).wer.filter(x=>x===k).length;return n?`<em class="btm">${`<u style="background-image:url('${BT_SYMB}')"></u>`.repeat(n)}</em>`:'';};
function btKopf(ti){const s=S.sieges[ti],T=btTrupps(s),V=btVerteilung(s,ti);
  const fig=T.map((k,i)=>`<button data-bt="${i}" class="${k===null?'ruht':''}"><u style="background-image:url('${BT_SYMB}')"></u><small>${btName(s,V.wer[i]||(k===null?null:''))}</small></button>`).join('');
  const lad=sgListe(ti).includes('lad')?`<span class="btl">Leitern${[1,2,3].map(n=>`<button data-ls="${n}" class="${btSoll(s)===n?'an':''}">${2*n}</button>`).join('')}</span>`:'';
  return`<div class="btk"><span class="btt"><b>${T.length===1?'1 Bautrupp':T.length+' Bautrupps'}</b>${fig}</span>${lad}</div>`;}
function btKarten(ti){const s=S.sieges[ti],V=btVerteilung(s,ti);return btKopf(ti)+sgListe(ti).map(k=>{const b=s.bau[k]||0,z=btZiel(s,ti,k),da=btVoll(s,ti,k),n=V.plus[k]||0,r=n?Math.ceil((z-b)/n):0;
  const zeile=k==='lad'&&b?`${2*Math.min(b,z)} von ${2*z} stehen`:da?'steht bereit':r?`noch ${r} ${r===1?'Runde':'Runden'}`:'danach';
  return`<button data-sg="${k}" class="${da?'da':n?'an':''}"${da?' disabled':''}><i style="background-image:url('${sgBild(k)}')"></i>${btMarke(s,ti,k)}<b>${SGER[k].n}</b><small>${zeile}</small><small>${SGER[k].d}</small></button>`;}).join('');}
/* Antippen im Gerätebau: Karte = ein Trupp mehr (sind alle dort, arbeiten sie wieder von selbst) · Trupp = ruhen oder freigeben · Zahl = Leitern */
function btTipp(s,ti,b){btTrupps(s);if(b.dataset.ls){s.ls=+b.dataset.ls;return;}
  if(b.dataset.bt!=null){const i=+b.dataset.bt;s.tr[i]=s.tr[i]===''?null:'';return;}
  const k=b.dataset.sg;if(!btGib(s,ti,k))s.tr=s.tr.map(x=>x===k?'':x);}
{const st=document.createElement('style');st.textContent=`.btk{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px 26px;align-items:center;justify-content:space-between}.btt{display:flex;gap:8px;align-items:center}.btt>b{font:600 18px Alegreya,serif;margin-right:4px}.sgk .btk button{flex:0 0 auto;padding:4px 8px 5px;min-width:74px}.btk u,.btm u{display:block;width:34px;height:34px;background:center/contain no-repeat;text-decoration:none}.sgk .btk small{font-size:13px}.sgk .btk .ruht u{filter:grayscale(1) brightness(.55)}.btl{display:flex;gap:6px;align-items:center;font:600 18px Alegreya,serif}.sgk .btk .btl button{min-width:46px;height:44px;font:600 19px Alegreya,serif;justify-content:center}.sgk .btk .btl button.an{border-color:#f0d494;background:linear-gradient(#6b4e24,#3f2d14)}.sgk .btm{position:absolute;top:6px;right:6px;display:flex;font-style:normal;background:#140f0acc;border-radius:5px;padding:1px 3px}.btm u{width:22px;height:22px}`;document.head.appendChild(st);}
