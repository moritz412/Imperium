/* ===================== Übergabe aushandeln (31.12., von Moritz gewählt) =====================
   Eine belagerte Stadt oder Burg kann sich gegen Bedingungen ergeben. Wie nahe sie daran ist (uebNot), ergibt sich aus Vorräten, Garnison, Kräfteverhältnis,
   Bresche und Entsatz. Der Computer bietet höchstens zweimal je Belagerung an (der Verteidiger) oder fordert (der Belagerer); der Spieler kann selbst
   höchstens alle zwei Runden fragen. Wortbruch ist möglich und wirkt 40 Runden nach (S.fac[f].wortbruch). Fragen laufen über S.ausQ (119).
   Nur freiwillige Felder (s.ueb, F.wortbruch): alte Spielstände laufen weiter. Nur freies Spiel, nicht im Mehrspieler. */
const UEB={abzug:{n:'Freier Abzug mit Waffen',ab:.42,ico:'leute',ruf:3,ruhe:1.5,k:'Die Besatzung zieht bewaffnet ab. Keine Beute, wenig Unruhe.'},
  tribut:{n:'Schonung gegen Tribut',ab:.52,ico:'gold',ruf:2,ruhe:1,k:'Die Stadt zahlt und wird nicht angerührt. Die Besatzung legt die Waffen ab und bleibt.'},
  ohne:{n:'Abzug ohne Waffen',ab:.62,ico:'sperre',ruf:1,ruhe:2.5,k:'Die Waffen bleiben zurück. Nur die Hälfte der Besatzung kommt an.'}};
const UEB_FOLGE=40;let UEB_LAUF=0;
// Bilder: im Rat wird verhandelt (uebergabe_rat), am offenen Tor vollzogen (uebergabe)
const uebKopf=(ti,offen)=>belKopf(offen?'uebergabe':'uebergabe_rat',S.turn+'_u'+ti);
const uebBrach=f=>{const w=S.fac[f]&&S.fac[f].wortbruch;return w!=null&&S.turn-w<UEB_FOLGE?1-(S.turn-w)/UEB_FOLGE:0;};
const uebMiss=f=>{const b=uebBrach(f);return b?.12+.3*b:0;};   // um so viel schlechter muss es der Stadt gehen, bis sie einem Wortbrüchigen die Tore öffnet
function uebBresche(ti,s){if(minFertig(ti))return 1;const e=siegeEq(s.f,ti);return e.bat||e.tow?.7:e.ram?.5:e.lad&&(S.prov[ti].b.walls||0)<2?.3:0;}
function uebEntsatz(ti,a){const o=S.prov[ti].owner,P=armyPower(a)*.7;return S.armies.some(x=>x.units.length&&!x.boat&&(x.f===o||isAlly(o,x.f))&&atWar(x.f,a.f)&&(x.p===ti||ADJ[x.p].has(ti)||[...ADJ[x.p]].some(n=>ADJ[n].has(ti)))&&armyPower(x)>=P);}
/* Not der Stadt, 0..1 */
function uebNot(ti){const s=siegeAt(ti);if(!s)return 0;const a=getArmy(s.aid),P=S.prov[ti];
  const max=festVon(ti).innen==='speicher'?12:8,ende=ringOn(s)?6:max,hunger=clamp(s.t/ende,0,1),leer=1-clamp(P.gar/Math.max(1,garMax(ti)),0,1),kraft=clamp((armyMen(a)/Math.max(1,P.gar*12)-1)/5,0,1);
  return clamp(.45*hunger+.2*leer+.15*kraft+.15*uebBresche(ti,s)+(uebEntsatz(ti,a)?-.15:.08),0,1);}
const uebKann=ti=>{const s=ausAn()&&siegeAt(ti);return!!(s&&s.t>=1&&S.prov[ti].gar>0);};
const uebNimmtVerteidiger=(ti,k)=>uebNot(ti)>=UEB[k].ab+uebMiss(S.sieges[ti].f);
const uebNimmtBelagerer=(ti,k)=>{const n=uebNot(ti);return k==='abzug'?n<.7:n<.82;};   // steht die Stadt kurz vor dem Fall, will er sie ganz
function uebHeim(f,ti,mann){if(mann<=0)return null;const seen=new Set([ti]);let rand=[ti];   // nächste eigene Stadt
  for(let w=0;w<6&&rand.length;w++){const nx=[];for(const i of rand)for(const n of ADJ[i])if(!seen.has(n)&&isAct(n)){seen.add(n);nx.push(n);}
    const L=nx.filter(n=>S.prov[n].owner===f);if(L.length){const n=L.sort((x,y)=>S.prov[x].gar-S.prov[y].gar)[0],Q=S.prov[n];Q.gar=Math.max(Q.gar,Math.min(Math.round(garMax(n)*1.5),Q.gar+mann));return n;}rand=nx;}
  const c=capitalOf(f);if(c!=null&&c>=0&&c!==ti&&S.prov[c].owner===f){S.prov[c].gar=Math.max(S.prov[c].gar,Math.min(Math.round(garMax(c)*1.5),S.prov[c].gar+mann));return c;}return null;}
/* Die Tore öffnen sich. bruch: der Belagerer hält die Bedingungen nicht */
function uebergeben(ti,k,bruch){const s=siegeAt(ti);if(!s)return null;const a=getArmy(s.aid),P=S.prov[ti],def=P.owner,f=a.f,gar=P.gar,pop=P.pop,tier=P.tier,U_=UEB[k];
  UEB_LAUF=1;try{captureBySiege(a,ti);}finally{UEB_LAUF=0;}
  P.pop=pop;P.tier=tier;const erg={f,def,ti,k,bruch:!!bruch,gold:0,heim:null,mann:0,ruf:0};
  if(bruch){const g0=S.fac[f].gold;applyConquest(f,ti,'pluendern');erg.gold=Math.round(S.fac[f].gold-g0);P.unrest=5;P.uw='Wortbruch';erg.ruf=-12;trustAdd(f,-12,'Wortbruch bei einer Übergabe');S.fac[f].wortbruch=S.turn;
    for(const x of rivals(f))if(x!=='horde'&&S.fac[x]&&S.fac[x].alive)relAdd(f,x,x===def?-20:-8,'Wortbruch');}
  else{P.unrest=U_.ruhe;P.uw='Übergabe';erg.ruf=U_.ruf;trustAdd(f,U_.ruf,'Ehrenvolle Übergabe');
    if(k!=='tribut'){erg.mann=k==='abzug'?gar:Math.round(gar/2);erg.heim=uebHeim(def,ti,erg.mann);}
    erg.gold=k==='tribut'?Math.round(conqGold(ti,'pluendern')*.8):k==='ohne'?Math.round(conqGold(ti,'pluendern')*.3):0;S.fac[f].gold+=erg.gold;
    if(k==='tribut')P.gar=Math.max(P.gar,Math.round(garMax(ti)*.45));}
  const mich=f===S.player||def===S.player;
  if(mich)addLog(bruch?`${ausOrt(ti)}: ${FACTIONS[f].name} bricht das Wort. Die Besatzung wird gefangen, die Stadt geplündert.`:`${ausOrt(ti)} ergibt sich: ${U_.n}.${erg.heim!=null?` Die Besatzung zieht nach ${ausOrt(erg.heim)}.`:''}`,true,bruch?'bad':f===S.player?'good':'info');
  refreshOwnership();return erg;}
{const _c=conquestDecide;conquestDecide=function(a,pi){if(UEB_LAUF)return;return _c.apply(this,arguments);};}   // bei einer Übergabe entscheidet die Bedingung, nicht die Eroberungswahl
/* ---------- Oberfläche ---------- */
LSYM.uebergabe='data:image/svg+xml,'+encodeURIComponent(SIEG('brief').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
const uebIco=x=>`<i class="vic">${SIEG(x)}</i>`;
function uebKarte(k,zahlen){return`<div class="uebk">${uebIco(UEB[k].ico)}<b>${UEB[k].n}</b><small>${UEB[k].k}</small>${zahlen?`<em>${zahlen}</em>`:''}</div>`;}
function uebZahlen(k,ti,ich){const P=S.prov[ti],g=Math.round(conqGold(ti,'pluendern')*(k==='tribut'?.8:k==='ohne'?.3:0)),m=(k==='abzug'?P.gar:k==='ohne'?Math.round(P.gar/2):0)*12;
  return ich?`${g?`${g} Gold · `:''}Ruf +${UEB[k].ruf}`:m?`${zahl(m)} Mann kehren heim`:g?`Kostet die Stadt ${g} Gold`:'';}
function uebBericht(e){const ich=e.f===S.player,ort=esc(ausOrt(e.ti));refresh();
  const t=e.bruch?'Wort gebrochen':ich?`${ort} öffnet die Tore`:`${ort} ist übergeben`;
  const satz=e.bruch?(ich?'Kaum waren die Tore offen, fielen deine Männer über die Abziehenden her. Jede Stadt wird davon hören.':'Kaum waren die Tore offen, fielen sie über die Abziehenden her.'):UEB[e.k].k;
  const st=[ich&&e.gold?`<div><span>Gold</span><b>+${zahl(e.gold)}</b></div>`:'',!e.bruch&&e.heim!=null?`<div><span>Heimgekehrt nach ${esc(ausOrt(e.heim))}</span><b>${zahl(e.mann*12)}</b></div>`:'',ich?`<div><span>Ruf</span><b>${e.ruf>0?'+':''}${e.ruf}</b></div>`:''].join('');
  showModal(`${uebKopf(e.ti,true)}<h2>${t}</h2><p>${satz}</p><div class="stats">${st}</div>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);}
/* der Spieler als Belagerer, die Bedingung ist vereinbart: halten oder brechen */
function uebWort(ti,k){showModal(`${uebKopf(ti,true)}<h2>Die Tore gehen auf</h2><p>Du hast dein Wort gegeben: ${UEB[k].n}.</p><div class="uebw">${uebKarte(k,uebZahlen(k,ti,true))}<div class="uebk rot">${uebIco('bruch')}<b>Wort brechen</b><small>Plündern, die Besatzung gefangen nehmen.</small><em>Ruf −12 · ${UEB_FOLGE} Runden lang traut dir kaum eine Stadt</em></div></div>`,
  [{label:'Wort brechen',cls:'danger',fn:()=>{const e=uebergeben(ti,k,true);AUDIO.sfx('coin');if(e)uebBericht(e);}},{label:'Wort halten',cls:'primary',fn:()=>{const e=uebergeben(ti,k,false);AUDIO.sfx('win');if(e)uebBericht(e);}}]);}
/* Frage aus der Warteschlange: der Computer bietet an (von:'stadt') oder fordert (von:'heer') */
function uebFrage(q){const ti=q.ti,s=ausAn()&&siegeAt(ti);if(!s||s.aid!==q.aid){ausZeigen();return;}
  const a=getArmy(s.aid),ich=a.f===S.player,k=q.kind,ort=esc(ausOrt(ti));
  if(ich!==(q.von==='stadt')||!ich&&S.prov[ti].owner!==S.player){ausZeigen();return;}
  const titel=ich?`Ein Bote aus ${ort}`:`Herold vor ${ort}`;
  const satz=ich?'Die Stadt ist bereit, die Tore zu öffnen, wenn du zustimmst.':uebBrach(a.f)?`Er spricht für ${esc(FACTIONS[a.f].name)}. Dieses Heer hat schon einmal sein Wort gebrochen.`:`Er spricht für ${esc(FACTIONS[a.f].name)} und bietet Bedingungen.`;
  showModal(`${uebKopf(ti)}<h2>${titel}</h2><p>${satz}</p><div class="uebw">${uebKarte(k,uebZahlen(k,ti,ich))}</div>`,[{label:'Ablehnen',cancel:true,fn:()=>refresh()},{label:'Annehmen',cls:'primary',fn:()=>{AUDIO.sfx('click');
    if(!siegeAt(ti))return refresh();if(ich){uebWort(ti,k);return;}
    const bruch=Math.random()<(uebBrach(a.f)?.25:genFx(a,'cruel')?.1:0),e=uebergeben(ti,k,bruch);if(e)uebBericht(e);}}]);}
/* der Spieler fragt selbst: als Belagerer fordern, als Verteidiger anbieten */
const uebDarf=ti=>{const s=S.sieges&&S.sieges[ti];return uebKann(ti)&&(s.uebIch==null||S.turn-s.uebIch>=2);};
function uebVerhandeln(ti){if(!uebDarf(ti))return;const s=S.sieges[ti],a=getArmy(s.aid),ich=a.f===S.player,ort=esc(ausOrt(ti));
  showModal(`${uebKopf(ti)}<h2>${ich?`Übergabe von ${ort} fordern`:`Die Übergabe von ${ort} anbieten`}</h2><div class="uebw">${Object.keys(UEB).map(k=>`<button class="uebk" data-ueb="${k}">${uebIco(UEB[k].ico)}<b>${UEB[k].n}</b><small>${UEB[k].k}</small><em>${uebZahlen(k,ti,ich)}</em></button>`).join('')}</div>`,[{label:'Abbrechen',cancel:true,fn:()=>{}}]);
  document.querySelectorAll('#dialog [data-ueb]').forEach(b=>b.onclick=()=>{const k=b.dataset.ueb;closeModal();if(!siegeAt(ti))return refresh();s.uebIch=S.turn;
    const ja=ich?uebNimmtVerteidiger(ti,k):uebNimmtBelagerer(ti,k);
    if(!ja){AUDIO.sfx('error');showModal(`${uebKopf(ti)}<h2>Abgelehnt</h2><p>${ich?(uebBrach(a.f)?'„Dein Wort ist nichts wert.“':uebNot(ti)>.25?'Noch nicht. Die Vorräte reichen ihnen noch eine Weile.':'Sie lachen von der Mauer herab.'):'Sie wollen die Stadt ohne Bedingungen.'}</p>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);return;}
    AUDIO.sfx('click');if(ich){uebWort(ti,k);return;}
    const e=uebergeben(ti,k,Math.random()<(uebBrach(a.f)?.25:genFx(a,'cruel')?.1:0));if(e)uebBericht(e);});}
/* ---------- Der Computer ---------- */
function uebRunde(){for(const key of Object.keys(S.sieges||{})){const ti=+key,s=siegeAt(ti);if(!s||s.t<2||S.prov[ti].gar<=0)continue;
    if((s.ueb||0)>=2||s.uebT!=null&&S.turn-s.uebT<3)continue;
    const a=getArmy(s.aid),def=S.prov[ti].owner,hb=isHumanP(a.f),hd=isHumanP(def),n=uebNot(ti),frage=(von,kind)=>{s.ueb=(s.ueb||0)+1;s.uebT=S.turn;(S.ausQ=S.ausQ||[]).push({ueb:1,von,kind,ti,aid:a.id});};
    if(hb){   // die Stadt bietet an: je größer die Not, desto mehr gibt sie
      const k=n>=.72?'ohne':n>=.6?'tribut':'abzug';if(n>=UEB.abzug.ab+uebMiss(a.f)&&Math.random()<.17)frage('stadt',k);}
    else if(hd){if(n>=.4&&Math.random()<.17)frage('heer',n<.55?'abzug':n<.68?'tribut':'ohne');}
    else if(Math.random()<.07){const k=n<.6?'abzug':S.fac[a.f].gold<300?'tribut':'ohne';if(uebNimmtVerteidiger(ti,k)&&uebNimmtBelagerer(ti,k)){s.ueb=2;uebergeben(ti,k,genFx(a,'cruel')>0&&Math.random()<.1);}}}}
{const _r=siegeRound;siegeRound=function(){const r=_r.apply(this,arguments);try{if(ausAn())uebRunde();}catch(e){console.warn('Übergabe',e);}return r;};}
{const _o=lOrt;lOrt=function(pi){let h=_o.apply(this,arguments);try{if(S.prov[pi].owner===S.player&&uebDarf(pi))h=h.replace('<div class="lsym">','<div class="lsym">'+lSym('uebergabe','Übergabe','uebergabe'));}catch(e){console.warn('Übergabe',e);}return h;};}
{const _h=lHeer;lHeer=function(a){let h=_h.apply(this,arguments);try{if(a.f===S.player&&a.st==='belagern'&&uebDarf(a.sieg)){const i=h.indexOf('data-lt="sturm"'),j=i<0?-1:h.indexOf('</button>',i);if(j>0)h=h.slice(0,j+9)+lSym('uebergabe','Übergabe','uebergabe')+h.slice(j+9);}}catch(e){console.warn('Übergabe',e);}return h;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lt="uebergabe"]');if(!b)return;e.stopPropagation();e.preventDefault();AUDIO.sfx('click');
  const a=UI.mode!=='prov'&&UI.army!=null&&getArmy(UI.army);uebVerhandeln(a&&a.st==='belagern'?a.sieg:UI.sel);},true);
{const st=document.createElement('style');st.textContent=`.uebw{display:flex;gap:12px;justify-content:center;margin:12px 0}.uebk{flex:1 1 0;max-width:250px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:12px 10px;border:1px solid #7a5f38;border-radius:6px;background:linear-gradient(#3a2d1d,#241b11);color:#ecdcb8;font:inherit}button.uebk{cursor:pointer}.uebk .vic{display:block;width:52px;height:52px}.uebk .vic svg{width:100%;height:100%}.uebk b{display:block;font:600 19px/1.2 var(--f-display),serif;margin:6px 0}.uebk small{font-size:15px;line-height:1.3;color:#c9b68e}.uebk em{margin-top:auto;padding-top:8px;font-style:normal;color:#f0cf8a;font-size:16px}.uebk.rot{border-color:#9a4a38}`;document.head.appendChild(st);}
