/* ===================== Unterminieren und Graben füllen (31.12., freigegeben 30.12.) =====================
   Mine: s.mine={t,n,turn,k,ok,gesehen} an der Belagerung; die Mineure arbeiten neben dem Gerätebau. Der Verteidiger kann sie entdecken und eine Gegenmine
   graben (s.gegen: danach keine zweite Mine). Graben füllen ist ein Posten im Gerätebau (SGER.fuell, drei Runden Arbeit der Männer).
   Fels und Wassergraben verhindern die Mine. Ohne eigene Schlacht zählen beide in siegeMul. Nur freies Spiel. */
const minKosten=()=>Math.round(120*EPOCH_COST[ep()]/10)*10;
const minName=()=>ep()>=3?'Pulvermine':'Stollen';
const minHolz=ti=>ep()<=1&&!((S.prov[ti].b.walls||0)>1)&&/kelt|german|nord|slaw|thrak|brit/.test(facCul(S.prov[ti].owner)||'');
/* '' = geht, sonst der Grund; null = hier gibt es nichts zu untergraben */
function minGrund(ti){if(!ausAn()||(S.prov[ti].b.walls||0)<1||minHolz(ti))return null;
  if(pter(ti)==='mountain'||pKind(ti)==='burg'&&['hoehe','donjon'].includes(burgArt(ti)))return'Fels unter der Mauer';
  if(festVon(ti).graben==='wasser')return'Der Wassergraben läuft in den Stollen';return'';}
function minStart(ti,f){const s=S.sieges[ti],F=S.fac[f],k=minKosten();if(!s||s.mine||s.gegen||minGrund(ti)!==''||F.gold<k)return false;F.gold-=k;if(btAn(s))btNorm(s);
  const n=(S.prov[ti].b.walls||0)>=3?4:3;s.mine={t:n,n,turn:S.turn,k,ok:0,gesehen:0};if(btAn(s))btStart(s,'mine');return true;}
function minAb(ti){const s=S.sieges[ti];if(!s||!s.mine||s.mine.turn!==S.turn||s.mine.gesehen)return false;S.fac[s.f].gold+=s.mine.k;s.mine=null;btLos(s,'mine');return true;}
const minFertig=ti=>{const s=S.sieges&&S.sieges[ti];return!!(s&&s.mine&&s.mine.ok);};
/* wie weit der Graben gefüllt ist, 0..1 */
function fuellStand(ti){const s=S.sieges&&S.sieges[ti],g=ausAn()&&festVon(ti).graben;if(!s||g!=='graben'&&g!=='wasser')return 0;
  return clamp(s.plan?(s.bau.fuell||0)/(s.w2?6:3):(s.t-2)/6,0,s.plan?1:.67);}
/* der Verteidiger hat die Mine gehört */
function gegenGraben(ti,f,chance){const s=S.sieges&&S.sieges[ti],F=S.fac[f],k=Math.round(minKosten()/2),mich=f===S.player;if(!s||!s.mine||mich&&F.gold<k)return null;F.gold-=Math.min(k,Math.max(0,F.gold));   // der Computer zahlt, was er hat: seine Männer graben ohnehin
  if(Math.random()>=chance)return false;s.mine=null;s.gegen=1;return true;}
function minRunde(){for(const k of Object.keys(S.sieges||{})){const ti=+k,s=siegeAt(ti);if(!s)continue;const P=S.prov[ti],ich=s.f===S.player,meine=P.owner===S.player,ort=ausOrt(ti);
    if(!s.mine){   // der Computer gräbt maßvoll gegen Mauern des Spielers
      if(meine&&!ich&&s.t===2&&(P.b.walls||0)>=2&&Math.random()<.25)minStart(ti,s.f);continue;}
    const M=s.mine;
    if(!M.gesehen&&M.turn!==S.turn&&Math.random()<(meine?.45:.25*Math.min(1,btTempo(s,'mine')||1))){M.gesehen=1;
      if(meine){(S.ausQ=S.ausQ||[]).push({ti,mine:1});}
      else{const r=gegenGraben(ti,P.owner,.65);if(r&&ich){addLog(`Vor ${ort}: Der Verteidiger hat gegengegraben. Der ${minName()==='Stollen'?'Stollen ist eingestürzt':'Gang zur Pulvermine ist verschüttet'}.`,true,'bad');continue;}if(r)continue;}}
    if(!M.ok&&M.turn!==S.turn&&(M.t-=btTempo(s,'mine'))<=0){M.ok=1;if(ich)(S.ausQ=S.ausQ||[]).push({ti,mine:2});if(ich)addLog(`Vor ${ort}: ${ep()>=3?'Die Pulvermine liegt':'Der Stollen reicht'} unter der Mauer. Beim Sturm stürzt ein Stück ein.`,true,'good');}}}
{const _r=siegeRound;siegeRound=function(){const r=_r.apply(this,arguments);try{if(ausAn())minRunde();}catch(e){console.warn('Mine',e);}return r;};}
{const _m=siegeMul;siegeMul=function(ti){let v=_m.apply(this,arguments);try{if(minFertig(ti))v*=.82;v*=1-.1*fuellStand(ti);}catch(e){}return v;};}
/* in die Echtzeitschlacht: der Damm ist breiter, die Mine zündet (und ist damit verbraucht) */
function minGel(m,ti){const s=S.sieges&&S.sieges[ti];if(!s||!ausAn())return;m.fuell=fuellStand(ti);if(s.mine&&s.mine.ok){m.mine=1;s.mine=null;s.gegen=1;}}
function mineFrage(ti){const s=siegeAt(ti);if(s&&s.mine&&s.mine.ok&&s.f===S.player&&S.prov[ti].owner!==S.player){showModal(`${belKopf('mine_einsturz',S.turn+'_me'+ti)}<h2>${ep()>=3?'Die Pulvermine liegt':'Der Stollen reicht unter die Mauer'}</h2><p>Beim Sturm auf ${esc(ausOrt(ti))} stürzt ein Stück Mauer ein.</p>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);return;}
  if(!s||!s.mine||S.prov[ti].owner!==S.player){ausZeigen();return;}
  const k=Math.round(minKosten()/2),kann=S.fac[S.player].gold>=k,B=[{label:'Abwarten',cancel:true,fn:()=>refresh()}];
  if(kann)B.push({label:`Gegenmine graben · ${k} Gold`,cls:'primary',fn:()=>{const r=gegenGraben(ti,S.player,.75);AUDIO.sfx(r?'build':'error');
    showModal(`${belKopf('mine',S.turn+'_m'+ti)}<h2>${r?'Ihr Gang ist eingestürzt':'Am Feind vorbeigegraben'}</h2><p>${r?'Eure Leute sind in ihren Gang durchgebrochen. Die Mauer steht fest.':'Unter der Mauer wird weiter gegraben.'}</p>`,[{label:'Weiter',cls:'primary',fn:()=>refresh()}]);}});
  showModal(`${belKopf('mine',S.turn+'_m'+ti)}<h2>Sie graben unter deiner Mauer</h2><p>In ${esc(ausOrt(ti))} zittert das Wasser in den Schalen.${kann?'':` Für eine Gegenmine fehlt das Gold (${k}).`}</p>`,B);}
/* ---------- Bilder und Karten im Gerätebau ---------- */
function sgModell(art){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c}),add=(geo,c,x,y,z,rx,ry,rz)=>{const q=new THREE.Mesh(geo,M(c));q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,rz||0);g.add(q);return q;},K=(b,h,t,x,y,z,c,rz)=>add(new THREE.BoxGeometry(b,h,t),c,x,y,z,0,0,rz);
  const bund=(x,y,z)=>{add(new THREE.CylinderGeometry(.24,.24,1.7,9),0x7a5d36,x,y,z,Math.PI/2);for(const d of[-.5,.5])add(new THREE.CylinderGeometry(.255,.255,.09,9),0x3d2b1b,x,y,z+d,Math.PI/2);};
  if(art==='fuell'){for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)bund((i-(3-r)/2)*.5,.24+r*.42,(r%2)*.12);}
  else{K(3.4,.12,2.6,0,-.06,0,0x6e5a3c);for(const[x,y,z,r]of[[-1.15,.35,-.4,.8],[1.15,.3,-.3,.7],[0,1.35,-.75,.75],[-.6,1.1,-.6,.7],[.65,1.05,-.6,.65]])add(new THREE.DodecahedronGeometry(r),0x75603f,x,y,z);
    K(1.15,1.25,.2,0,.62,.28,0x140f0a);for(const x of[-.66,.66])K(.18,1.45,.3,x,.72,.4,0x5a4029);K(1.65,.2,.34,0,1.5,.4,0x674a30);K(.1,.9,.16,-.3,.85,.45,0x4a3522,-.7);
    if(art==='pulver')for(const[x,z]of[[1.15,.8],[1.5,.45],[1.3,.6]])add(new THREE.CylinderGeometry(.2,.2,.5,10),0x4e3823,x,.26+(x===1.3?.45:0),z);else for(let i=0;i<4;i++)add(new THREE.CylinderGeometry(.08,.08,1.3,7),0x8a6a42,1.3,.1+i*.13,.6+(i%2)*.12,0,0,Math.PI/2);}
  return g;}
SGER.fuell={n:'Reisigdamm',m:'',o:()=>sgModell('fuell'),r:()=>3,d:'füllt den Graben vor dem Tor'};
{const _l=sgListe;sgListe=function(ti){const L=_l(ti),g=ausAn()&&festVon(ti).graben;if(g==='graben'||g==='wasser')L.push('fuell');return L;};}
const MINB={};
function minBild(){const k=ep()>=3?'pulver':'stollen';if(!MINB[k]){SGER.mine={m:'',o:()=>sgModell(k),r:()=>1};delete SGB.mine;MINB[k]=sgBild('mine');delete SGER.mine;}return MINB[k];}
function minKarte(ti){const s=S.sieges[ti],g=minGrund(ti);if(g===null)return'';const M=s.mine,k=minKosten(),F=S.fac[S.player];
  let zeile,zu=false,cls='';
  if(M){const r=M.ok?0:btRunden(s,'mine',M.t);zeile=M.ok?'liegt bereit':r?`noch ${r} ${r===1?'Runde':'Runden'}`:'ruht';cls=M.ok?'da':'an';zu=M.turn!==S.turn&&!(btAn(s)&&!M.ok);}
  else if(s.gegen){zeile='Der Verteidiger lauscht';zu=true;}else if(g){zeile=g;zu=true;}else{zeile=`${k} Gold · ${(S.prov[ti].b.walls||0)>=3?4:3} Runden`;zu=F.gold<k;}
  return`<button data-mine="${ti}" class="${cls}${zu&&!M?' nein':''}"${zu?' disabled':''}><i style="background-image:url('${minBild()}')"></i>${btMarke(s,ti,'mine')}<b>${minName()}</b><small>${zeile}</small><small>${M&&!M.ok&&M.turn===S.turn?'antippen: abbrechen':'ein Mauerstück stürzt ein'}</small></button>`;}
{const _k=sgKarten;sgKarten=function(ti){return _k.apply(this,arguments)+minKarte(ti);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mine]');if(!b||b.disabled)return;e.stopPropagation();e.preventDefault();const ti=+b.dataset.mine,s=S.sieges&&S.sieges[ti];if(!s)return;
  if(s.mine&&btAn(s)&&s.mine.turn!==S.turn)btGib(s,ti,'mine');else if(s.mine)minAb(ti);else minStart(ti,S.player);AUDIO.sfx('click');const K=b.parentNode;K.innerHTML=sgKarten(ti);refresh();},true);
{const _t=siegeEqTxt;siegeEqTxt=function(f,ti){let t=_t.apply(this,arguments);const s=S.sieges&&S.sieges[ti];if(s&&s.f===f&&f===S.player&&s.mine)t+=s.mine.ok?` ${minName()} bereit.`:` ${minName()}: noch ${Math.ceil(s.mine.t)} ${Math.ceil(s.mine.t)===1?'Runde':'Runden'}.`;return t;};}
{const st=document.createElement('style');st.textContent=`.sgk{flex-wrap:wrap}.sgk button{flex:1 1 118px}.sgk button.nein{opacity:.55;cursor:default}`;document.head.appendChild(st);}
