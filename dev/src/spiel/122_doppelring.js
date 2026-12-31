/* ===================== Doppelter Belagerungsring (31.12., von Moritz gewählt) =====================
   Karte im Gerätebau: Die Belagerer schanzen nach innen (Einschließung) und nach außen (Schutz gegen Entsatz), wie Caesar vor Alesia, mit Gegenburgen
   im Mittelalter und Schanzlinien in der Neuzeit. s.dring={t,n,turn,k}, fertig: s.doppel=1 und s.ringT (der alte Ring: Hunger und +30 % wirken mit).
   Im freien Spiel ersetzt er den alten kostenlosen Ring, in Geschichten und Mehrspieler bleibt alles wie bisher. Alte Spielstände mit s.ringT laufen weiter. */
const dringName=()=>ep()>=3?'Schanzlinien':'Doppelter Ring';
const dringBildN=()=>IMGLIB.ev_doppelring?'ev_doppelring':IMGLIB.ev_ring?'ev_ring':'siege';
const dringKosten=()=>Math.round(150*EPOCH_COST[ep()]/10)*10;
const dringOn=ti=>!!(S.sieges&&S.sieges[ti]&&S.sieges[ti].doppel);
const ringMul=s=>s&&s.doppel?1.45:ringOn(s)?1.3:1;   // so viel stärker sind die Belagerer gegen ein Entsatzheer
function dringGrund(ti){const s=S.sieges[ti],a=getArmy(s.aid);return!a||a.units.length<4?'Zu wenig Männer für zwei Wälle':'';}
function dringStart(ti,f){const s=S.sieges[ti],F=S.fac[f],k=dringKosten();if(!s||s.dring||s.ringT!=null||dringGrund(ti)||F.gold<k)return false;F.gold-=k;s.dring={t:3,n:3,turn:S.turn,k};if(btAn(s))btGib(s,ti,'dring');return true;}
function dringAb(ti){const s=S.sieges[ti];if(!s||!s.dring||s.doppel||s.dring.turn!==S.turn)return false;S.fac[s.f].gold+=s.dring.k;s.dring=null;return true;}
function dringRunde(){for(const key of Object.keys(S.sieges||{})){const ti=+key,s=siegeAt(ti);if(!s)continue;const a=getArmy(s.aid),ich=s.f===S.player,meine=S.prov[ti].owner===S.player;
    if(!s.dring){   // der Computer schanzt maßvoll, eher wenn ein Entsatzheer in der Nähe steht
      if(!isHumanP(s.f)&&s.ringT==null&&s.t>=1&&s.t<=2&&S.fac[s.f].gold>=dringKosten()+100&&Math.random()<(uebEntsatz(ti,a)?.35:.1))dringStart(ti,s.f);continue;}
    const R=s.dring;if(!s.doppel&&R.turn!==S.turn&&(R.t-=btTempo(s,'dring'))<=0){s.doppel=1;s.ringT=S.turn;
      if(ich){addLog(`Vor ${ausOrt(ti)}: ${dringName()} geschlossen.`,true,'good');(S.ausQ=S.ausQ||[]).push({ti,dring:1});}
      else if(meine)addLog(`${ausOrt(ti)}: Die Belagerer haben ihren Ring mit zwei Wällen geschlossen.`,true,'bad');}}}
function dringMeldung(ti){if(!dringOn(ti)){ausZeigen();return;}
  showModal(`${heroHtml(dringBildN(),S.turn+'_d'+ti,true)}<h2>${dringName()} um ${esc(ausOrt(ti))}</h2><p>Kein Korn kommt mehr hinein. Ein Entsatzheer muss erst über deine Wälle.</p>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);}
{const _r=siegeRound;siegeRound=function(){const r=_r.apply(this,arguments);try{if(ausAn())dringRunde();}catch(e){console.warn('Doppelring',e);}return r;};}
{const _l=ausLust;ausLust=function(ti){return _l(ti)*(dringOn(ti)?.4:1);};}
{const _w=ausWache;ausWache=function(ti,a){return Math.min(.92,_w(ti,a)+(dringOn(ti)?.2:0));};}
/* ---------- Karte im Gerätebau ---------- */
function dringModell(){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),K=(b,h,t,x,y,z,c,ry)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(b,h,t),M(c));q.position.set(x,y,z);q.rotation.y=ry||0;g.add(q);};
  K(4.6,.12,3.8,0,-.06,0,0x6e5a3c);
  for(const[r,hz]of[[1,.55],[1.95,.62]])for(let i=0;i<14;i++){const a=(i+.5)/14*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r*.8,w=r*.46,ry=-Math.atan2(Math.cos(a)*.8,-Math.sin(a));
    K(w,hz*.5,.24,x,hz*.25,z,0x75603f,ry);for(const q of[-.28,.02,.32])K(.07,hz*.5,.07,x+Math.cos(ry)*q*w,hz*.68,z-Math.sin(ry)*q*w,0x5a4029);}
  for(const[x,z]of[[1.95,0],[-1.95,0],[0,1.56],[0,-1.56]]){K(.36,1.15,.36,x,.58,z,0x5a4029);K(.52,.1,.52,x,1.2,z,0x3d2b1b);}
  for(const[x,z,h]of[[0,0,.75],[.3,.18,.5],[-.28,-.12,.55]]){K(.3,h,.3,x,h/2,z,0x9c9284);K(.36,.12,.36,x,h+.06,z,0x8a4a32);}
  return g;}
const DRB={};
function dringBild(){if(!DRB.u){SGER.dring={m:'',o:dringModell,r:()=>1};delete SGB.dring;DRB.u=sgBild('dring');delete SGER.dring;}return DRB.u;}
function dringKarte(ti){const s=S.sieges[ti];if(!ausAn()||s.ringT!=null&&!s.dring)return'';const R=s.dring,k=dringKosten(),F=S.fac[S.player],g=dringGrund(ti);
  let zeile,zu=false,cls='';
  if(R){const r=s.doppel?0:btRunden(s,'dring',R.t);zeile=s.doppel?'geschlossen':r?`noch ${r} ${r===1?'Runde':'Runden'}`:'ruht';cls=s.doppel?'da':'an';zu=s.doppel||R.turn!==S.turn&&!btAn(s);}
  else if(g){zeile=g;zu=true;}else{zeile=`${k} Gold · 3 Runden`;zu=F.gold<k;}
  return`<button data-dring="${ti}" class="${cls}${zu&&!R?' nein':''}"${zu?' disabled':''}><i style="background-image:url('${dringBild()}')"></i>${btMarke(s,ti,'dring')}<b>${dringName()}</b><small>${zeile}</small><small>${R&&!s.doppel&&R.turn===S.turn?'antippen: abbrechen':'hungert aus, sperrt Entsatz'}</small></button>`;}
{const _k=sgKarten;sgKarten=function(ti){return _k.apply(this,arguments)+dringKarte(ti);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dring]');if(!b||b.disabled)return;e.stopPropagation();e.preventDefault();const ti=+b.dataset.dring,s=S.sieges&&S.sieges[ti];if(!s)return;
  if(s.dring&&btAn(s)&&s.dring.turn!==S.turn)btGib(s,ti,'dring');else if(s.dring)dringAb(ti);else dringStart(ti,S.player);AUDIO.sfx('click');const K=b.parentNode;K.innerHTML=sgKarten(ti);refresh();},true);
{const _t=siegeEqTxt;siegeEqTxt=function(f,ti){let t=_t.apply(this,arguments);const s=S.sieges&&S.sieges[ti];if(s&&s.f===f&&f===S.player&&s.dring)t+=s.doppel?` ${dringName()} geschlossen.`:` ${dringName()}: noch ${Math.ceil(s.dring.t)} ${Math.ceil(s.dring.t)===1?'Runde':'Runden'}.`;return t;};}
