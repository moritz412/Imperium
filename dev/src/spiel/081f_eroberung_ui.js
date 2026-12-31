/* ===================== Erobern nach Provinzen: Vorschau, Fenster, Karte, Lage (Etappe 3) =====================
   Nur Anzeige und Auswahl, die Regel steht in 081d. */
// Reihe aus kleinen Schildern: was fällt, was aushält (mit Runden), was frei wird
function eroSchild(pi,art,n){const P=S.prov[pi],k=art==='halt'?'walls':Object.keys(P.b).filter(x=>BUILDINGS[x]&&P.b[x]>0&&x!=='walls').sort((a,b)=>(a==='farm')-(b==='farm')||P.b[b]-P.b[a])[0]||'farm',u=X3.bau(k)||'';return`<span class="ers ${art}"><i${u?` style="background-image:url('${u}')"`:''}>${n!=null?`<em>${n}</em>`:''}</i><b>${esc(eroStadt(pi))}</b></span>`;}
function eroStreifen(X){const G=(t,L,a)=>L.length?`<div class="erg ${a}"><h4>${t}</h4><div>${L.slice(0,L.length>9?8:9).map(x=>Array.isArray(x)?eroSchild(x[0],a,x[1]):eroSchild(x,a)).join('')}${L.length>9?`<span class="ers mehr"><b>und ${L.length-8} weitere</b></span>`:''}</div></div>`:'';
  return`<div class="erv">${G('Kehren heim',X.frei,'frei')}${G(X.markt&&X.markt.length?'Verlieren ihren Markt':'Fallen mit',X.markt&&X.markt.length?X.markt:X.mit,'mit')}${G('Halten aus',X.halt,'halt')}</div>`;}
// Dasselbe schmal, für das Angriffsfenster: Namen in einer Zeile, bei Festungen die Runden
function eroZeile(X){const G=(t,L,a)=>L.length?`<p class="erz ${a}"><i>${t}</i>${L.slice(0,L.length>4?3:4).map(x=>Array.isArray(x)?`<b>${esc(eroStadt(x[0]))}${x[1]!=null?`<em>${x[1]}</em>`:''}</b>`:`<b>${esc(eroStadt(x))}</b>`).join('')}${L.length>4?`<b>+${L.length-3}</b>`:''}</p>`:'';return G('Kehren heim',X.frei,'frei')+G('Verarmen',X.markt,'mit')+G('Fallen mit',X.mit,'mit')+G('Halten aus',X.halt,'halt');}
// Ein Satz vor dem Angriff
function eroSatz(X){if(!X)return'';const c=eroStadt(X.ti),R=REG[X.reg].name,s=[];
  if(X.frei.length)s.push(`Nimmst du ${c} zurück, ist ${R} befreit.`);
  if(X.haupt&&X.kern)s.push(`${R} ist ihr Kernland. Hier fällt jeder Ort nur einzeln.`);
  else if(X.haupt&&X.markt.length)s.push(`${c} ist der Markt von ${R}. Ohne ihn verarmen ${eroZahl(X.markt.length)}.`);
  else if(X.haupt&&(X.mit.length||X.halt.length))s.push(X.mit.length?`Mit ${c} ${eroMitText(X.mit.length)}.${X.halt.length?` ${eroHaltText(X.halt.length)}.`:''}`:`${c} ist die Hauptstadt von ${R}. ${eroHaltText(X.halt.length)}.`);
  return s.join(' ');}
function eroVorschau(a,pi){try{const X=eroPlan(pi,a.f);if(!X)return'';const t=eroSatz(X);if(!t)return'';return`<p class="erk">${esc(t)}</p>${eroZeile(X)}`;}catch(e){console.warn('Vorschau',e);return'';}}
// Karte: Beim Ziehen auf eine Provinzhauptstadt leuchtet, was mitfällt (rot) und was aushält (gold)
function eroLeuchten(hi){try{const a=getArmy(UI.army);if(!a||UI.preview==null||!eroAn())return;const X=eroPlan(UI.preview,a.f);if(!X)return;for(const i of X.mit.concat(X.markt))hi.set(i,4);for(const i of X.frei)hi.set(i,6);for(const[i]of X.halt)hi.set(i,7);}catch(e){}}
/* Ein Fenster je Provinz: Die erste Eroberung in einer Provinz fragt, was geschehen soll. Die Antwort gilt ERO_WAHL_T Runden für alle weiteren Orte dort.
   In der Antike zählt jede Stadt einzeln, dort bleibt es bei der Frage je Ort. Liefert true, wenn das alte Fenster nicht gebraucht wird */
function eroFenster(pi){if(!eroAn()||ep()===0)return false;const reg=PROV_DEF[pi].reg,E=S.ero,W=E.w[reg],R=REG[reg].name,c=eroStadt(pi),X=Object.assign({mit:[],halt:[],markt:[],frei:[]},E.neu[pi]);delete E.neu[pi];
  X.mit=X.mit.filter(i=>S.prov[i].owner===S.player);X.halt=X.halt.filter(x=>S.prov[x[0]].owner===X.v);const gross=X.mit.length||X.halt.length,wahl=W&&S.turn-W.t<ERO_WAHL_T?W.k:null,alle=[pi].concat(X.mit);
  const weiter=()=>{refreshOwnership();refresh();setTimeout(showConquest,50);};
  if(X.frei.length){showModal(`${heroHtml('ev_conq',S.turn+'_'+pi,true)}<h2>${esc(R)} ist frei</h2><p>In ${esc(c)} läuten alle Glocken.</p>${eroStreifen(X)}`,[{label:'Weiter',cls:'primary',fn:weiter}]);return true;}
  if(wahl){if(wahl!=='besetzen')applyConquest(S.player,pi,wahl);
    if(!gross){toast(`${c}: ${CONQ[wahl].n}, wie in ganz ${R}`);refreshOwnership();refresh();setTimeout(showConquest,50);return true;}
    showModal(`${heroHtml('ev_conq',S.turn+'_'+pi,true)}<h2>${esc(R)} folgt seiner Hauptstadt</h2>${eroStreifen(X)}<p>${eroFolge(reg)}</p>`,[{label:'Weiter',cls:'primary',fn:weiter}]);return true;}
  const gold=k=>alle.reduce((s,i)=>s+conqGold(i,k),0),D={besetzen:gross?eroFolge(reg):'Der Ort bleibt, wie er ist.',pluendern:'Viel Gold. Ein Viertel der Menschen flieht, ein Gebäude je Ort brennt, Unruhe +3.',ausloeschen:'Wenig Gold, 60 % der Menschen sterben. Keine Unruhe, aber alle Reiche trauen dir weniger.'};
  showModal(`${heroHtml('ev_conq',S.turn+'_'+pi,true)}<h2>${gross?`${esc(R)} folgt seiner Hauptstadt`:`${esc(c)} ist gefallen`}</h2>${gross?eroStreifen(X):''}<p>Was geschieht mit ${gross?'der Provinz':`${esc(c)}`}? Dein Wort gilt für alle Orte, die in ${esc(R)} noch fallen.</p><div class="list cqw">${['besetzen','pluendern','ausloeschen'].map(k=>`<button class="btn${k==='besetzen'?' primary':''}" data-cq="${k}"><b>${CONQ[k].n}${k==='besetzen'?'':` · +${zahl(gold(k))} Gold`}</b><small>${D[k]}</small></button>`).join('')}</div>`,[]);
  document.querySelectorAll('#dialog [data-cq]').forEach(b=>b.onclick=()=>{const k=b.dataset.cq;closeModal();E.w[reg]={k,t:S.turn};applyConquest(S.player,pi,k);AUDIO.sfx(k==='besetzen'?'click':'coin');weiter();});return true;}
function eroFolge(reg){const s=eroStand(S.player,reg);return!s?'':s.dran?`Besetztes Land zahlt ${Math.round(ERO_STEUER*100)} % der Steuern. In ${s.r} ${s.r===1?'Runde':'Runden'} ist es eingegliedert.`:`Besetztes Land zahlt ${Math.round(ERO_STEUER*100)} % der Steuern. Es wartet, bis eine andere Provinz eingegliedert ist.`;}
// Offene Dinge: belagerte Provinzhauptstädte und eigene Festungen auf Frist
function eroTodo(out){if(!eroAn())return;const me=S.player,zeig=pi=>{selProv(pi);focusProv(pi,8);};
  for(const d of eroDrohung(me)){const X=d.X,n=X.mit.length+X.frei.length,h=X.halt.length;out.push({k:'erohpt',ico:'',img:'unruhe',warn:true,pr:97,t:`${eroStadt(d.ti)} wird belagert`,
    fo:`${n?`Mit der Stadt ${eroMitText(n)}. `:h?`${eroHaltText(h)}, wenn die Stadt fällt. `:X.markt.length?`Fällt die Stadt, verarmen ${eroZahl(X.markt.length)}. `:X.kern?'Kernland: Es fällt nichts mit. ':''}${d.n?`Sturm in ${d.n} ${d.n===1?'Runde':'Runden'} möglich.`:'Der Sturm kann jede Runde kommen.'}`,go:()=>zeig(d.ti)});}
  const F=eroFristen(me).sort((a,b)=>a.due-b.due);if(F.length){const x=F[0],r=eroRunden(x);out.push({k:'erofest',ico:'',img:'unruhe',warn:true,pr:95,t:F.length===1?`${eroStadt(x.pi)} hält aus`:`${F.length} Orte halten aus`,fo:`${F.length===1?'Ergibt':eroStadt(x.pi)+' ergibt'} sich in ${r} ${r===1?'Runde':'Runden'}. Ein Heer im Ort hält ihn.`,go:i=>zeig(F[(i||0)%F.length].pi)});}}
Object.assign(RSZ_B,{erohpt:'siege',erofest:'siege'});
// Karte: aushaltende Orte tragen eine Fahne mit den Runden bis zur Übergabe
function eroFahnen(){const M=new Map();if(eroAn())for(const x of S.ero.f)if(S.prov[x.pi].owner===x.v)M.set(x.pi,eroHeer(x.pi,x.v)?' ':eroRunden(x));
  PLAB.forEach((el,i)=>{const n=M.get(i),v=n==null?'':String(n);if((el.dataset.aus||'')!==v){if(v)el.dataset.aus=v;else delete el.dataset.aus;}});}
// Schraffur: Farbe des alten Herrn über der Farbe des Besatzers. Die Farbe liegt am Ende der ersten Palettenzeile, ihr Platz in der dritten (Shader 051)
function eroPalette(){const L=[];for(let i=0;i<PROV_DEF.length;i++){const B=S&&S.prov[i].bes?eroBes(i):null,k3=(2*PAL_W+i)*4+3;if(!B||B.v==='frei'){PAL[k3]=255;continue;}let k=L.indexOf(B.v);if(k<0){if(L.length>=200){PAL[k3]=255;continue;}k=L.push(B.v)-1;const c=FCOL[B.v]||FCOL.frei,q=(PAL_W-1-k)*4;PAL[q]=c.r*255;PAL[q+1]=c.g*255;PAL[q+2]=c.b*255;PAL[q+3]=255;}PAL[k3]=k;}}
// Ortsblatt und Seite der Provinz
function eroOrtHtml(pi){if(!eroAn())return'';const B=eroBes(pi),x=S.ero.f.find(q=>q.pi===pi&&q.v===S.prov[pi].owner);
  if(x&&eroHeer(pi,x.v))return'<p class="note" style="color:var(--bronze-hi)">Hält aus, solange das Heer bleibt.</p>';if(x)return`<p class="note" style="color:var(--bronze-hi)">Hält aus: ergibt sich in ${eroRunden(x)} ${eroRunden(x)===1?'Runde':'Runden'} ${esc(FACTIONS[x.a].name)}, wenn kein Heer kommt.</p>`;
  if(!B)return S.prov[pi].owner===S.player&&eroMarktlos(pi)?'<p class="note" style="color:var(--bronze-hi)">Der Markt der Provinz ist verloren: weniger Steuern, kleinere Garnison.</p>':'';if(B.a!==S.player)return'';
  return`<p class="note" style="color:var(--bronze-hi)">Besetzt. ${eroFolge(PROV_DEF[pi].reg)}</p>`;}
function eroProvSatz(reg){const s=eroAn()&&eroStand(S.player,reg);return s?s.dran?`Besetzt, in ${s.r} ${s.r===1?'Runde':'Runden'} eingegliedert`:'Besetzt, wartet auf die Verwaltung':'';}
function eroProvKnopf(reg){const s=eroAn()&&eroStand(S.player,reg);return s&&!s.dran?'<button class="hkt" data-rg="erst">Zuerst eingliedern</button>':'';}
// Unterwerfung der freien Orte: ein Fenster für alle zusammen
function eroEreignis(x,p,q){if(!eroAn())return;const L=eroFreieIn(p,x.reg);if(!L.length||S.prov[eroHaupt(x.reg)].owner!==p)return;const R=REG[x.reg].name;
  q.push({E:{id:'ero_frei',img:'ev_heerfolge',eb:R,title:()=>L.length===1?`${eroStadt(L[0])} bietet die Unterwerfung an`:`${L.length} freie Orte bieten die Unterwerfung an`,text:()=>`Du hältst ${eroStadt(eroHaupt(x.reg))} und das meiste Land von ${R}. Vor deinem Zelt warten Boten aus ${eroNamen(L)}.`,
    opts:[{label:'Annehmen',desc:()=>`${eroZahl(L.length)} ${L.length===1?'schließt':'schließen'} sich an, ohne Kampf`,fx:()=>{eroFreieNehmen(p,x.reg);refreshOwnership();}},{label:'Ablehnen',desc:()=>'Sie bleiben frei',fx:()=>{}}]},ctx:{}});}
{const st=document.createElement('style');st.textContent=`
.erk{font:700 18px/1.3 Alegreya,serif;color:#f3dfae;margin:8px 0 6px}
.erz{display:flex;flex-wrap:wrap;align-items:center;gap:5px 6px;margin:0 0 6px!important}.erz i{font:600 15px/1.2 Alegreya,serif;color:#d9caa6;font-style:normal;min-width:84px}.erz b{font:600 15px/24px Alegreya,serif;padding:0 9px;border-radius:12px;background:#2a1f12e0;border:1px solid #7a5f38;color:#f3e6c8}.erz.mit b{border-color:#b4503a}.erz.halt b{border-color:#e2b765}.erz.frei b{border-color:#7f9a55}.erz em{font-style:normal;margin-left:6px;color:#f1c768}
.erv{display:flex;flex-wrap:wrap;gap:8px 18px;margin:8px 0 12px}.erg h4{font:600 15px/1.2 Alegreya,serif;margin:0 0 5px;color:#d9caa6}.erg.mit h4{color:#eca089}.erg.halt h4{color:#f1c768}.erg.frei h4{color:#b5d694}.erg>div{display:flex;flex-wrap:wrap;gap:8px}
.ers{width:92px;text-align:center}.ers i{position:relative;display:block;height:56px;border-radius:6px;border:1px solid #7a5f38;background:#241b11 center/cover no-repeat}.ers b{display:block;font:600 14px/1.15 Alegreya,serif;margin-top:3px;color:#f3e6c8;overflow-wrap:anywhere}
.ers.mit i{border-color:#b4503a;box-shadow:inset 0 0 22px #a03a24aa}.ers.halt i{border:2px solid #e2b765}.ers.frei i{border-color:#7f9a55}.ers em{position:absolute;right:-5px;top:-7px;min-width:24px;height:24px;border-radius:12px;background:#d9ae5d;color:#2a1d0c;font:700 15px/24px Alegreya,serif;font-style:normal}.ers.mehr{align-self:center;width:auto}
.plabel[data-aus]::before{content:'⚑ ' attr(data-aus);font:700 14px/20px 'Alegreya Sans',sans-serif;letter-spacing:0;padding:0 7px;border-radius:5px;background:#d9ae5d;color:#2a1d0c;text-shadow:none;box-shadow:0 1px 4px #000a}
`;document.head.appendChild(st);}
