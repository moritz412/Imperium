function stPack(pid,e){{const v=VG_PACK[pid+'_'+e];if(v)return v+'_'+pid+'_'+e;}return(+e===0?'stE0'+(ST_PACK_A.includes(pid)?'a':'b'):'stE'+e)+'_'+pid+'_'+e;}
function stState(f){S.story=S.story||{};return S.story[f];}
function stMsg(f,E){const s=stState(f);if(!s)return;(s.q=s.q||[]).push(E);}
function stStart(f){const C=stChapter(f),pid=stPid(f),e=ep();S.story[f]={pid,e,i:0,t0:S.turn,w0:stW(f),sw0:stv(f,'seewin'),g:stResolve(f,C.steps[0].g),done:false,q:[],gen:!!C.gen,ct:C.t};
  if(C.gen)S.story[f].C=C;
  stMsg(f,{k:'intro'});stHook(f,0);}
function stHook(f,i){if(S.scen&&!S.scen.over&&f===S.player){const H=SCEN[S.scen.id].hooks;if(H&&H[i])try{H[i](f);}catch(e){console.warn('Geschichte Hook',e);}try{const st=SCEN[S.scen.id].chapter.steps[i];if(st&&st.year&&st.year>S.year){S.scen.yoff=(S.scen.yoff||0)+(st.year-S.year);S.year=st.year;}}catch(e){console.warn('Geschichte Jahr',e);}try{scenStepTime(f,i);}catch(e){console.warn('Geschichte Frist',e);}}}
// Geschichten: Jeder Schritt bekommt genug Zeit. Reicht die Restfrist für das neue Ziel nicht (Entfernung, Anzahl, Seeweg), verlängert sie sich.
function scenNeed(f,g){const s=stState(f);
  const terr=(L,k)=>{const T=L.filter(i=>S.prov[i].owner!==f);k=Math.min(k,T.length);if(k<=0)return 3;const src=[...new Set(S.armies.filter(a=>a.f===f&&a.units.length).map(a=>a.p).concat(provsOf(f)))];
    const d=PROV_DEF.map(()=>Infinity),q=src.slice();for(const x of src)d[x]=0;while(q.length){const c=q.shift();for(const n of ADJ[c])if(d[n]===Infinity){d[n]=d[c]+1;q.push(n);}}
    const ds=T.map(i=>d[i]===Infinity?7:d[i]).sort((a,b)=>a-b).slice(0,k);return Math.max(...ds)*2+k*3+3;};
  if(g.hold)return terr(stIds(g.hold),stIds(g.hold).length);if(g.any)return terr(stIds(g.any[0]),g.any[1]-stIds(g.any[0]).filter(i=>S.prov[i].owner===f).length);
  if(g.region&&REG[g.region]){const L=REG[g.region].provs.filter(isAct);return terr(L,L.length);}
  if(g.wins)return 4+g.wins*4;if(g.provs)return 4+Math.max(0,g.provs-provsOf(f).length)*4;if(g.trade)return 8+g.trade*2;if(g.gold||g.build)return 10;
  if(g.cond==='holdfor')return(g.n||8)+(g.ids?terr(stIds(g.ids),g.ids.length):0);if(g.cond==='dort'&&g.ids)return terr(stIds(g.ids),1);if(g.cond==='choice'||g.cond==='rubikon')return 3;if(g.cond==='seesieg')return 4+(g.n||1)*4+(g.ids?terr(stIds(g.ids),g.ids.length):0);if(g.cond==='anker')return 6;return 8;}
function scenStepTime(f,i){const Z=S.scen,D=SCEN[Z.id],s=stState(f);if(!s||!s.g||Z.over)return;const st=D.chapter.steps[i];if(!st)return;
  const need=clamp(Math.round(scenNeed(f,s.g)),3,30),left=D.turns+(Z.ext||0)-(S.turn-Z.t0);if(left>=need)return;const x=need-left;Z.ext=(Z.ext||0)+x;
  if(S.turn>Z.t0)addLog(`Geschichte: Für „${st.t}“ bleibt mehr Zeit. Die Frist verlängert sich um ${x} ${x===1?'Runde':'Runden'}.`,true,'info');}
function stCh(f){const s=stState(f);if(S.scen&&f===S.player&&SCEN[S.scen.id])return SCEN[S.scen.id].chapter;return s&&s.C?s.C:(STORY[s.pid]&&STORY[s.pid][s.e])||stGeneric(f);}
function stGrant(f,r){const EC=EPOCH_COST[ep()];if(r.gold)S.fac[f].gold+=Math.round(r.gold*EC);if(r.order)addMod(f,'order',r.order,10,'Geschichte');if(r.rp)addMod(f,'rp',r.rp,10,'Geschichte');if(r.tax)addMod(f,'tax',r.tax,10,'Geschichte');if(r.atk)addMod(f,'atk',r.atk,10,'Geschichte');}
function stRew(r){const EC=EPOCH_COST[ep()];return rewText(Object.assign({},r,r.gold?{gold:Math.round(r.gold*EC)}:{}));}
function storyRound(){if(!S||S.over)return;S.story=S.story||{};
  for(const f of PLAYABLE){if(!isHumanP(f)||!alive(f)||f==='horde')continue;let s=S.story[f];
    if(!s||(!(S.scen&&f===S.player)&&(s.pid!==stPid(f)||s.e!==ep()))){stStart(f);continue;}
    if(s.done||s.end)continue;const C=stCh(f),st=C.steps[s.i];if(!st){s.end=true;stMsg(f,{k:'end'});continue;}
    const[c,n]=stProg(f,s.g,s);if(c<n&&n>0)continue;
    const rw=(S.scen&&f===S.player&&S.scen.id==='hannibal'&&s.i===HN_STEP_CAN&&S.scen.flags.hn_can==='lost')?{gold:Math.round((st.rew.gold||0)/4)}:(st.rew||{});// Cannae verloren: nur ein Viertel der Belohnung
    stGrant(f,rw);addLog(`Geschichte: ${st.t} erfüllt.${stRew(rw)?' '+stRew(rw)+'.':''}`,f===S.player,'good');try{if(f===S.player)chronAdd('hist',`${C.t}: ${st.t}`);}catch(e){}
    s.i++;s.t0=S.turn;s.w0=stW(f);s.sw0=stv(f,'seewin');
    if(S.scen&&S.scen.einfl!=null&&f===S.player)S.scen.einfl+=6;
    if(s.i<C.steps.length){s.g=stResolve(f,C.steps[s.i].g);stMsg(f,{k:'step',done:st.t});stHook(f,s.i);}else{s.end=true;stMsg(f,{k:'end',done:st.t});}}}
function stSkip(f){const s=stState(f);if(!s||s.done||s.end)return;const C=stCh(f);addLog(`Geschichte: ${C.steps[s.i].t} aufgegeben.`,true,'info');s.i++;s.t0=S.turn;s.w0=stW(f);s.sw0=stv(f,'seewin');
  if(s.i<C.steps.length){s.g=stResolve(f,C.steps[s.i].g);stMsg(f,{k:'step'});stHook(f,s.i);}else{s.end=true;stMsg(f,{k:'end'});}}
// Ereignisfenster aus der Warteschlange (nutzt showEvent)
function stEvents(f){const s=stState(f);if(!s||!s.q||!s.q.length)return[];const C=stCh(f),out=[];
  for(const m of s.q.splice(0)){
    const sid=S.scen&&f===S.player?S.scen.id:(f===S.player&&!s.gen&&STORY[s.pid]&&STORY[s.pid][s.e]?stPack(s.pid,s.e):null),gk=!sid&&f===S.player&&!!(s.gen||C.gen);
    if(m.k==='neben'){try{const W=kampNebenEv(m.n);if(W)out.push(W);}catch(e){console.warn('Nebenfrage',e);}continue;}
    if(m.k==='wik'){try{const W=wikEv(m.id);if(W)out.push(W);}catch(e){console.warn('Wikinger-Ereignis',e);}continue;}
    if(m.k==='rm'){try{const W=rmEv(m.id,m);if(W)out.push(W);}catch(e){console.warn('Republik-Ereignis',e);}continue;}
    if(m.k==='hn'){try{const W=hnEv(m.id,m);if(W)out.push(W);}catch(e){console.warn('Hannibal-Ereignis',e);}continue;}
    if(m.k==='end'){if(s.done)continue;const E=C.end;out.push({E:{id:'st_end',img:E.img||C.img||'ev_thron',eb:'Geschichte · Abschluss',vo:(E.vo||E.txt),vk:sid?[sid+'_ende']:gk?genVk(C,s,'ende'):[],title:()=>E.t,text:()=>(m.done?`Erfüllt: ${m.done}. `:'')+E.txt,
      opts:E.opts.map(o=>({label:o.l,desc:()=>o.d,fx:ff=>{const x=o.fx;if(x.cul)S.culture[ff]=(S.culture[ff]||0)+x.cul;for(const k of['order','tax','atk','rp','grow','gar'])if(x[k])addMod(ff,k,x[k],40,'Vermächtnis');const z=stState(ff);if(z)z.done=true;if(S.scen&&ff===S.player)scenWin();try{chronAdd('hist',`${C.t}: ${o.l}`);}catch(e){}return`Kapitel abgeschlossen: ${C.t}`;}}))},ctx:{}});continue;}
    const st=C.steps[s.i];if(!st)continue;
    const intro=m.k==='intro';if(st.choice&&!intro){out.push(stChoiceEv(st,s,C,m.done));continue;}
    let cine=null;if(intro&&!s.cine){s.cine=1;const me=S.scen&&f===S.player,sc=me?S.scen.id:null;cine={pack:me?sc:null,title:C.t,eb:me?'Geschichte':((S.wsT!=null&&S.turn-S.wsT<=2||S.turn<=2)&&s.i===0?'Deine Geschichte beginnt':'Neues Kapitel'),text:(C.vo||C.txt)+' '+(st.vo||st.txt),keys:sid?[sid+'_intro']:gk?genVk(C,s,'intro'):[],ikeys:[...(me?[1,2,3,4].map(n=>'in_'+sc+'_'+n):[]),S.scen&&f===S.player&&SC_IMGS.includes(sc)?`img/sc_${sc}_x1.webp`:null,C.img,stImg(st,s.g),...(me?Object.values(CINE_EXTRA[sc]||{}):[]),`img/ep_${ep()}.webp`]};cine.imgs=cineImgs(cine.ikeys);try{const kv=me&&SCEN[sc]&&SCEN[sc].chapter.kino?vkCine(SCEN[sc].chapter.kino):null;if(kv)cine=kv;}catch(e){}}
    out.push({E:{id:'st_step',cine:cine||(S.scen&&f===S.player&&st.kino?vkCine(st.kino):null),vo:(intro?(C.vo||C.txt)+' ':'')+(st.vo||st.txt),vk:sid?(intro?[sid+'_intro']:stVk(sid,st,s)):gk?genVk(C,s,intro?'intro':'k'):[],img:intro?(C.img||stImg(st,s.g)):stImg(st,s.g),eb:intro?(S.wsT!=null&&S.turn-S.wsT<=2||S.turn<=2?(S.scen?'Geschichte · Der Beginn':'Geschichte · Deine Geschichte beginnt'):`Geschichte · Neues Kapitel`):`Geschichte · Schritt ${s.i+1} von ${C.steps.length}`,title:()=>intro?C.t:st.t,
      text:()=>(intro?C.txt+' ':(m.done?`Erfüllt: ${m.done}. `:''))+(intro?`Erster Schritt: ${st.t}. `:'')+st.txt+' Ziel: '+stGoalText(s.g)+(stRew(st.rew||{})?' Belohnung: '+stRew(st.rew||{})+'.':''),
      opts:[{label:'Weiter',desc:()=>`${C.steps.length} Schritte, am Ende eine Entscheidung`,fx:()=>null}]},ctx:{}});}
  return out;}
function stChoiceEv(st,s,C,done){return{E:{id:'st_choice',cine:S.scen&&st.kino?vkCine(st.kino):null,vo:st.vo||st.txt,vk:S.scen?stVk(S.scen.id,st,s):(!s.gen&&STORY[s.pid]&&STORY[s.pid][s.e]?[stPack(s.pid,s.e)+'_k'+(s.i+1)]:[]),img:st.img||'ev_thron',eb:`Geschichte · Schritt ${s.i+1} von ${C.steps.length}`,title:()=>st.t,text:()=>(done?`Erfüllt: ${done}. `:'')+st.txt,opts:st.choice.map(o=>({label:o.l,desc:()=>o.d,fx:()=>{scenChoice(o.act);return null;}}))},ctx:{}};}
function storyHtml(){const f=S.player,s=stState(f);if(!s)return'';const C=stCh(f);
  if(s.done)return`<h3>Geschichte</h3><div class="list"><div class="mission story done"><span class="oico">📜</span><span class="nm"><b>${esc(C.t)}</b><small>Kapitel abgeschlossen. Das nächste beginnt mit der neuen Epoche.</small></span></div></div>`;
  if(s.end)return`<h3>Geschichte</h3><div class="list"><button class="mission story" data-act="storyend"><span class="oico">📜</span><span class="nm"><b>${esc(C.t)}</b><small>Alle Schritte erfüllt. Tippe hier, um die Schlussentscheidung zu treffen.</small></span></button></div>`;
  const st=C.steps[s.i];if(!st)return'';const[c,n]=stProg(f,s.g,s),age=S.turn-s.t0;
  if(st.choice&&c<n)return`<h3>Geschichte · ${esc(C.t)}</h3><div class="list"><button class="mission story" data-act="storychoice"><span class="oico">📜</span><span class="nm"><b>${esc(st.t)}</b><small>Eine Entscheidung wartet. Tippe hier.</small></span></button></div>`;
  return`<h3>Geschichte · ${esc(C.t)}</h3><div class="list"><button class="mission story" data-act="story"><span class="oico">📜</span><span class="nm"><b>${esc(st.t)} <span class="muted">${s.i+1}/${C.steps.length}</span></b><small>${esc(stGoalText(s.g))} Stand: ${c} von ${n}.</small><small class="rw">${stRew(st.rew||{})}</small></span></button>${age>=30?`<button class="btn ghost small" data-act="storyskip">Schritt aufgeben (keine Belohnung)</button>`:''}</div>`;}

/* ===================== CHRONIK ===================== */
function histRound(){try{revRound();}catch(e){console.warn('Rückblick',e);}S.hist=S.hist||[];const o={};for(const f of PLAYABLE)if(alive(f)){const n=provsOf(f).length;if(n)o[f]=n;}S.hist.push([S.turn,o]);if(S.hist.length>240)S.hist.splice(0,S.hist.length-240);}
// ---------- Rückblick am Ende einer Partie und Erfolge zum Sammeln ----------
// Verlauf: alle 5 Runden ein Besitz-Abbild (ein Zeichen je Provinz), höchstens 90 Abbilder (danach jedes zweite verworfen)
const REV_EVERY=5,REV_MAX=90;
function revOf(){if(!S.rv)S.rv={fk:[],sn:[],bat:[],rul:[],p0:null,low:null,peace:0,maxP:0};return S.rv;}
function revRound(){if(!S||S.mp)return;const R=revOf(),me=S.player,n=provsOf(me).length;
  if(R.p0==null)R.p0=n;R.maxP=Math.max(R.maxP||0,n);if(n>0)R.low=R.low==null?n:Math.min(R.low,n);
  try{const D=dynOf(me),r=D&&D.ruler;if(r){const L=R.rul,last=L[L.length-1];if(!last||last.id!==r.id){L.push({id:r.id,n:r.n,h:D.house||'',t:S.turn,y:S.year});if(L.length>40)L.splice(0,L.length-40);}}}catch(e){}
  try{R.peace=PLAYABLE.some(x=>x!==me&&alive(x)&&atWar(me,x))?0:(R.peace||0)+1;}catch(e){}
  if(!R.sn.length||S.turn%REV_EVERY===0)revSnap();
  try{achRound();}catch(e){console.warn('Erfolge',e);}}
function revSnap(){const R=revOf();let s='';for(let i=0;i<S.prov.length;i++){const o=S.prov[i].owner;let k=0;if(o&&o!=='frei'&&FACTIONS[o]){k=R.fk.indexOf(o);if(k<0){R.fk.push(o);k=R.fk.length-1;}k++;}s+=String.fromCharCode(48+k);}
  const L=R.sn;if(L.length&&L[L.length-1].t===S.turn)L.pop();L.push({t:S.turn,y:S.year,s});
  if(L.length>REV_MAX)R.sn=L.filter((x,i)=>i%2===0||i===L.length-1);}
function revBattle(res){if(!S||S.mp||!res||res.attF==null||res.defF==null)return;const me=S.player;if(res.attF!==me&&res.defF!==me)return;
  const R=revOf(),m=Math.round((res.attMen0||0)+(res.defMen0||0)),won=(res.attF===me)===!!res.win;
  R.bat.push({t:S.turn,y:S.year,p:res.prov,a:res.attF,d:res.defF,w:won?1:0,m,l:Math.round((res.attF===me?res.attLost:res.defLost)||0)});
  if(R.bat.length>12){R.bat.sort((x,y)=>y.m-x.m);R.bat.length=12;}
  if(won&&m>=ACH_BIG)achGrant('grossschlacht');if(won&&res.attMen0&&res.defMen0&&((res.attF===me?res.attMen0/res.defMen0:res.defMen0/res.attMen0)<=0.5))achGrant('david');}
// Karte im Zeitraffer: Ausschnitt um alle je besessenen Provinzen, einmal mit pidAt gerastert
let REV_RAS=null;
function revRaster(){const R=revOf(),idx=new Set();for(const sn of R.sn){const me=R.fk.indexOf(S.player)+1;if(!me)break;for(let i=0;i<sn.s.length;i++)if(sn.s.charCodeAt(i)-48===me)idx.add(i);}
  for(const pi of provsOf(S.player))idx.add(pi);if(!idx.size)for(let i=0;i<S.prov.length;i++)if(isAct(i))idx.add(i);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const i of idx){const c=CAP[i];if(!c)continue;x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);z0=Math.min(z0,c.z);z1=Math.max(z1,c.z);}
  let w=x1-x0,h=z1-z0;const cx=(x0+x1)/2,cz=(z0+z1)/2;w=Math.max(w*1.5+4,10);h=Math.max(h*1.5+4,7);if(w/h>1.6)h=w/1.6;else if(w/h<1.1)w=h*1.1;
  const key=[cx,cz,w,h].map(v=>v.toFixed(1)).join(',');if(REV_RAS&&REV_RAS.key===key)return REV_RAS;
  const W=340,H=Math.round(W*h/w),P=new Int32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const id=pidAt(cx-w/2+(i+0.5)/W*w,cz-h/2+(j+0.5)/H*h);P[j*W+i]=id===SEA?-1:(id<NOPB&&id<S.prov.length&&isAct(id))?id:-2;}
  return REV_RAS={key,W,H,P};}
const revHex=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');const v=m?parseInt(m[1],16):0x888888;return[(v>>16)&255,(v>>8)&255,v&255];};
function revDraw(cv,k){const R=revOf(),A=revRaster(),sn=R.sn[k];if(!sn||!cv)return;cv.width=A.W;cv.height=A.H;const x=cv.getContext('2d'),im=x.createImageData(A.W,A.H),D=im.data,me=R.fk.indexOf(S.player)+1;
  const col=R.fk.map((f,i)=>{let c=revHex(FACTIONS[f]&&FACTIONS[f].color);if(i+1!==me){const g=(c[0]+c[1]+c[2])/3;c=c.map(v=>Math.round(v*0.6+g*0.25+40));}return c;});
  for(let p=0;p<A.P.length;p++){const id=A.P[p];let c;if(id===-1)c=[38,62,78];else if(id<0)c=[120,108,84];else{const o=sn.s.charCodeAt(id)-48;c=o>0?col[o-1]:[176,160,124];}
    const i=p%A.W;if(id>=0){const r=i+1<A.W?A.P[p+1]:id,b=p+A.W<A.P.length?A.P[p+A.W]:id;if(r!==id||b!==id){const ow=q=>q>=0?sn.s.charCodeAt(q)-48:-9,o=ow(id),hard=(r!==id&&ow(r)!==o)||(b!==id&&ow(b)!==o);c=c.map(v=>v*(hard?0.5:0.85));}}
    D[p*4]=c[0];D[p*4+1]=c[1];D[p*4+2]=c[2];D[p*4+3]=255;}
  x.putImageData(im,0,0);}
function revScore(){const R=revOf(),me=S.player,st=k=>stv(me,k),act=Math.max(1,S.prov.filter((P,i)=>isAct(i)).length),n=provsOf(me).length;
  const sc=Math.round((R.maxP||n)*12+n*8+st('win')*4+st('conq')*5+st('defwin')*3+Math.min(600,(S.culture[me]||0)/4)+(S.victory?400:0)+(S.scen&&S.scen.res==='win'?300:0));
  const share=n/act;const T=!alive(me)?['Vergessenes Reich','Die Chronisten erinnern sich nur noch an Bruchstücke.']:share>=0.45?['Herr der Welt','Kaum ein Reich der Geschichte kam dir gleich.']:share>=0.25?['Großreich','Dein Name steht neben den großen Imperien.']:n>=25?['Großmacht','Kein Nachbar wagt es, dich zu übergehen.']:n>=10?['Regionalmacht','Eine Macht, mit der man rechnen muss.']:n>=4?['Aufstrebendes Fürstentum','Du hast deinen Platz behauptet.']:['Kleines Herrschaftsgebiet','Du hast überlebt, und das ist viel.'];
  return{sc,T};}
function openReview(back){if(!S)return;const R=revOf();revSnap();const me=S.player,F=FACTIONS[me],st=k=>stv(me,k),Z=S.scen,{sc,T}=revScore();
  const s0=R.sn[0],n0=R.p0!=null?R.p0:(s0?[...s0.s].filter(ch=>ch.charCodeAt(0)-48===R.fk.indexOf(me)+1).length:0),n=provsOf(me).length;
  const box=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`;
  const bat=R.bat.slice().sort((a,b)=>b.m-a.m).slice(0,5).map(b=>`<li><span class="muted">${fmtYear(b.y)}</span> ${b.w?'⚔':'✖'} ${esc(PROV_DEF[b.p]?PROV_DEF[b.p].name:'')}: ${esc(FACTIONS[b.a]?FACTIONS[b.a].name:'')} gegen ${esc(FACTIONS[b.d]?FACTIONS[b.d].name:'')} · ${b.m.toLocaleString('de-DE')} Mann · ${b.w?'gewonnen':'verloren'}</li>`).join('');
  const rul=R.rul.map((r,i)=>{const nx=R.rul[i+1],t1=nx?nx.t:S.turn;return`<li><span class="muted">${fmtYear(r.y)}</span> ${esc(r.n)}${r.h?' <span class="muted">· Haus '+esc(r.h)+'</span>':''} · ${t1-r.t} ${t1-r.t===1?'Runde':'Runden'}${nx?'':' (regiert)'}</li>`;}).join('');
  const pr={brk:0,hist:1,conq:2,win:3,lost:4},ev=(S.chron||[]).slice().sort((a,b)=>(pr[a.k]??9)-(pr[b.k]??9)||a.t-b.t).slice(0,10).sort((a,b)=>a.t-b.t),ico={brk:'★',hist:'📜',conq:'⚔',lost:'✖',win:'🛡'};
  const evH=ev.map(d=>`<li><span class="muted">${fmtYear(d.y)}</span> ${ico[d.k]||'·'} ${esc(d.txt)}</li>`).join('');
  const head=Z?`${esc(SCEN[Z.id]?SCEN[Z.id].n:'Geschichte')}${Z.over?(Z.res==='win'?' · gewonnen, Wertung '+esc(Z.rank||''):Z.res==='lose'?' · verloren':' · beendet'):''}`:(S.victory?'Sieg: '+esc(S.victory):'Endlosspiel');
  const N=R.sn.length;
  showModal(`<p class="eyebrow" style="margin:0 0 6px">Rückblick</p><h2>${esc(F.name)}: ${esc(T[0])}</h2><p class="sub">${head} · ${s0?fmtYear(s0.y):''} bis ${fmtYear(S.year)} · ${S.turn} Runden · Wertung ${sc.toLocaleString('de-DE')} Punkte</p><p>${esc(T[1])}</p>
  <div class="revmap"><canvas id="revCv" aria-label="Karte im Zeitraffer"></canvas><div class="revctl"><button class="btn" id="revPlay">▶ Abspielen</button><input type="range" id="revSl" min="0" max="${Math.max(0,N-1)}" value="${Math.max(0,N-1)}"><b id="revY"></b></div></div>
  <div class="stats">${box('Provinzen',`${n0} → ${n}`)}${box('Größte Ausdehnung',R.maxP||n)}${box('Siege',st('win'))}${box('Eroberungen',st('conq'))}${box('Abwehrerfolge',st('defwin'))}${box('Kultur',Math.round(S.culture[me]||0).toLocaleString('de-DE'))}</div>
  ${bat?`<h3>Größte Schlachten</h3><ul class="log">${bat}</ul>`:''}${rul?`<h3>Herrscher</h3><ul class="log">${rul}</ul>`:''}${evH?`<h3>Wichtigste Ereignisse</h3><ul class="log">${evH}</ul>`:''}${(()=>{try{return chronicleHtml();}catch(e){return'';}})()}`,
  [{label:'Erfolge',fn:()=>openAch(()=>openReview(back))},{label:'Schließen',cls:'primary',fn:typeof back==='function'?back:null}]);$('#dialog').classList.add('wide');
  const cv=$('#revCv'),sl=$('#revSl'),yl=$('#revY');let tm=null;const show=k=>{try{revDraw(cv,k);yl.textContent=fmtYear(R.sn[k].y);}catch(e){console.warn('Rückblick',e);}};show(N-1);
  sl.oninput=()=>{if(tm){clearInterval(tm);tm=null;$('#revPlay').textContent='▶ Abspielen';}show(+sl.value);};
  $('#revPlay').onclick=()=>{if(tm){clearInterval(tm);tm=null;$('#revPlay').textContent='▶ Abspielen';return;}let k=+sl.value>=N-1?0:+sl.value;$('#revPlay').textContent='❚❚ Anhalten';tm=setInterval(()=>{if(!document.body.contains(cv)){clearInterval(tm);return;}sl.value=k;show(k);if(++k>=N){clearInterval(tm);tm=null;$('#revPlay').textContent='▶ Abspielen';}},Math.max(120,Math.min(450,9000/N)));};}
// ----- Erfolge: geräteübergreifend (lokal und, wenn vorhanden, in der Cloud) -----
const ACH_KEY='imperium.ach.v1',ACH_BIG=2500;
const ACH=[
  ['erstsieg','Feuertaufe','Gewinne deine erste Schlacht.','⚔','krieg'],['sieg25','Feldherr','Gewinne 25 Schlachten in einer Partie.','⚔','krieg'],['sieg100','Kriegsherr','Gewinne 100 Schlachten in einer Partie.','⚔','krieg'],
  ['erob20','Eroberer','Erobere 20 Provinzen in einer Partie.','🏴','krieg'],['belag10','Mauerbrecher','Gewinne 10 Belagerungen in einer Partie.','🏰','krieg'],['abwehr10','Bollwerk','Wehre 10 Angriffe ab.','🛡','krieg'],
  ['grossschlacht','Feld der Tausende','Gewinne eine Schlacht, an der mehr als '+ACH_BIG.toLocaleString('de-DE')+' Mann beteiligt sind.','⚔','krieg'],['david','David gegen Goliath','Gewinne eine Schlacht gegen eine mindestens doppelt so starke Streitmacht.','✦','krieg'],
  ['prov10','Regionalmacht','Herrsche über 10 Provinzen.','🗺','reich'],['prov25','Großmacht','Herrsche über 25 Provinzen.','🗺','reich'],['prov50','Großreich','Herrsche über 50 Provinzen.','🗺','reich'],['prov100','Weltreich','Herrsche über 100 Provinzen.','🌍','reich'],
  ['anteil30','Vorherrschaft','Halte ein Drittel aller Provinzen der Karte.','👑','reich'],['aufstieg','Vom Stadtstaat zum Reich','Beginne mit höchstens zwei Provinzen und herrsche später über 20.','↗','reich'],['phoenix','Phönix','Sinke auf eine einzige Provinz und herrsche danach wieder über 10.','🔥','reich'],
  ['gold5k','Volle Truhen','Besitze 5.000 Gold auf einmal.','💰','wirtschaft'],['gold20k','Krösus','Besitze 20.000 Gold auf einmal.','💰','wirtschaft'],['handel5','Handelsnetz','Unterhalte 5 Handelsverträge zugleich.','⚖','wirtschaft'],['hafen10','Herr der Meere','Besitze 10 Provinzen mit ausgebautem Hafen.','⚓','wirtschaft'],
  ['kultur1','Mäzen','Sammle 200 Kultur.','🎭','kultur'],['kultur2','Leuchtturm der Bildung','Sammle 1.000 Kultur.','🎭','kultur'],['wunder','Bauherr der Welt','Besitze ein vollendetes Weltwunder.','🏛','kultur'],['pax','Pax','Bleibe 30 Runden ohne Krieg, mit mindestens 10 Provinzen.','🕊','kultur'],
  ['ep1','Durch die Zeiten I','Führe dein Reich ins zweite Zeitalter.','⏳','zeit'],['ep2','Durch die Zeiten II','Führe dein Reich ins dritte Zeitalter.','⏳','zeit'],['ep3','Durch die Zeiten III','Führe dein Reich ins vierte Zeitalter.','⏳','zeit'],['ep4','Durch die Zeiten IV','Führe dein Reich ins letzte Zeitalter.','⏳','zeit'],['r200','Langer Atem','Spiele 200 Runden in einer Partie.','⏳','zeit'],
  ['dyn5','Dynastie','Erlebe fünf Herrscher in einer Partie.','👑','zeit'],['regent40','Langer Thron','Ein Herrscher regiert 40 Runden.','👑','zeit'],
  ['v_Herrschaft','Sieg durch Herrschaft','Erringe den Herrschaftssieg im Endlosspiel.','🏆','sieg'],['v_Kultur','Sieg durch Kultur','Erringe den Kultursieg im Endlosspiel.','🏆','sieg'],
  ['story1','Erste Geschichte','Gewinne eine Geschichte.','📜','sieg'],['story_gold3','Goldene Feder','Gewinne drei Geschichten mit Gold.','📜','sieg'],['story_alle','Chronist aller Zeiten','Gewinne alle Geschichten (ohne Bonus-Geschichten).','📜','sieg'],
  ['ohnepferd','Ohne Ross und Reiter','Gewinne als Volk der Neuen Welt 10 Schlachten.','🪶','volk'],['steppe15','Herr der Steppe','Herrsche als Steppenvolk über 15 Provinzen.','🐎','volk'],['nomade','Wanderer zwischen den Welten','Gewinne Partien mit Völkern aus drei verschiedenen Kulturen.','🧭','volk']];
const ACH_GRP={krieg:'Krieg',reich:'Reich',wirtschaft:'Wirtschaft',kultur:'Kultur und Frieden',zeit:'Zeit und Dynastie',sieg:'Siege und Geschichten',volk:'Völker'};
function achGet(){try{const o=JSON.parse(localStorage.getItem(ACH_KEY)||'{}');return o&&typeof o==='object'?o:{};}catch(e){return{};}}
function achPut(o){try{localStorage.setItem(ACH_KEY,JSON.stringify(o));}catch(e){}}
let ACH_PEND=[];
function achGrant(id){if(!S||S.mp)return false;const A=ACH.find(a=>a[0]===id);if(!A)return false;const o=achGet();if(o[id])return false;o[id]={t:Date.now(),f:S.player,y:S.year};achPut(o);ACH_PEND.push(A);
  try{toast(`🏆 Erfolg: ${A[1]}`);}catch(e){}achCloudPush();return true;}
function achRound(){if(!S||S.mp||!S.player)return;const me=S.player,F=S.fac[me];if(!F||!alive(me))return;const R=revOf(),n=provsOf(me).length,st=k=>stv(me,k),g=(id,c)=>{if(c)achGrant(id);};
  g('erstsieg',st('win')>=1);g('sieg25',st('win')>=25);g('sieg100',st('win')>=100);g('erob20',st('conq')>=20);g('belag10',st('siege')>=10);g('abwehr10',st('defwin')>=10);
  g('prov10',n>=10);g('prov25',n>=25);g('prov50',n>=50);g('prov100',n>=100);{const act=S.prov.filter((P,i)=>isAct(i)).length;g('anteil30',act>30&&n*3>=act);}
  g('aufstieg',R.p0!=null&&R.p0<=2&&n>=20);g('phoenix',R.low===1&&n>=10&&(R.maxP||0)>=10);
  g('gold5k',F.gold>=5000);g('gold20k',F.gold>=20000);
  try{g('handel5',PLAYABLE.filter(x=>{if(x===me||!alive(x))return false;const d=S.dip[dkey(me,x)];return!!(d&&d.trade);}).length>=5);}catch(e){}
  g('hafen10',provsOf(me).filter(pi=>(S.prov[pi].b.port||0)>=2).length>=10);
  const cu=S.culture[me]||0;g('kultur1',cu>=200);g('kultur2',cu>=1000);
  try{g('wunder',Object.values(S.wonders||{}).some(w=>w&&w.pi!=null&&S.prov[w.pi].owner===me));}catch(e){}
  g('pax',(R.peace||0)>=30&&n>=10);const e=ep();g('ep1',e>=1);g('ep2',e>=2);g('ep3',e>=3);g('ep4',e>=4);g('r200',S.turn>=200);
  g('dyn5',R.rul.length>=5);try{const D=dynOf(me);g('regent40',D&&D.since!=null&&S.turn-D.since>=40);}catch(e2){}
  const cul=facCul(me);g('ohnepferd',cul==='indigen'&&st('win')>=10);g('steppe15',cul==='steppe'&&n>=15);}
function achStory(){let W={};try{W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};}catch(e){}const ids=Object.keys(SCEN).filter(k=>!SCEN[k].bonus);
  if(Object.keys(W).length)achGrant('story1');if(Object.values(W).filter(r=>r==='Gold').length>=3)achGrant('story_gold3');if(ids.length&&ids.every(k=>W[k]))achGrant('story_alle');}
function achWin(){try{const o=achGet(),k='__cul';const c=new Set(o[k]&&o[k].l||[]);c.add(facCul(S.player));o[k]={l:[...c]};achPut(o);if(c.size>=3)achGrant('nomade');}catch(e){}}
// Cloud: ein kleines Dokument "ach", beim Start zusammengeführt (Vereinigung beider Stände)
let achCloudT=null;function achCloudPush(){clearTimeout(achCloudT);achCloudT=setTimeout(async()=>{try{const db=await CLOUD.ready;if(!db)return;await db.collection('data/users/'+CLOUD.uid).doc('ach').set({d:JSON.stringify(achGet())});}catch(e){}},1500);}
// Gewonnene Geschichten geräteübergreifend: lokal imperium.scenWins + Cloud-Dokument 'wins', beste Stufe gewinnt
const WRANK=['Bronze','Silber','Gold'];
// Einmalige Gutschrift: Kleopatra in Gold (auf Wunsch von Moritz, Sieg auf anderem Gerät)
try{if(!localStorage.getItem('imperium.grant.kleo1')){const W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};if(WRANK.indexOf(W.kleopatra)<2)W.kleopatra='Gold';localStorage.setItem('imperium.scenWins',JSON.stringify(W));localStorage.setItem('imperium.grant.kleo1','1');}}catch(e){}
// Einmalige Gutschrift: Cäsar in Gold (auf Wunsch von Moritz, scheiterte nur an der alten, zu knappen Frist)
try{if(!localStorage.getItem('imperium.grant.caesar1')){const W=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};if(WRANK.indexOf(W.caesar)<2)W.caesar='Gold';localStorage.setItem('imperium.scenWins',JSON.stringify(W));localStorage.setItem('imperium.grant.caesar1','1');}}catch(e){}
async function winsSync(){try{const db=await CLOUD.ready;if(!db)return;const ref=db.collection('data/users/'+CLOUD.uid).doc('wins'),m=await ref.get();let loc={};try{loc=JSON.parse(localStorage.getItem('imperium.scenWins')||'{}')||{};}catch(e){}
  const r=m.exists?JSON.parse(m.data().d||'{}'):{};let lc=false,rc=false;
  for(const k in r)if(!loc[k]||WRANK.indexOf(r[k])>WRANK.indexOf(loc[k])){loc[k]=r[k];lc=true;}
  for(const k in loc)if(!r[k]||WRANK.indexOf(loc[k])>WRANK.indexOf(r[k]))rc=true;
  if(lc){try{localStorage.setItem('imperium.scenWins',JSON.stringify(loc));}catch(e){}try{renderScenarios();renderLegacy();}catch(e){}}
  if(rc)await ref.set({d:JSON.stringify(loc),t:Date.now()});}catch(e){console.warn('Siege Cloud',e);}}
async function achSync(){try{const db=await CLOUD.ready;if(!db)return;const m=await db.collection('data/users/'+CLOUD.uid).doc('ach').get();const loc=achGet();let changed=false;
  if(m.exists){const r=JSON.parse(m.data().d||'{}');for(const k in r){if(k==='__cul'){const c=new Set([...(loc[k]&&loc[k].l||[]),...(r[k].l||[])]);if(!loc[k]||c.size!==(loc[k].l||[]).length){loc[k]={l:[...c]};changed=true;}}else if(!loc[k]){loc[k]=r[k];changed=true;}}
    if(changed)achPut(loc);if(Object.keys(loc).some(k=>!r[k]))achCloudPush();}else if(Object.keys(loc).length)achCloudPush();if(changed)try{renderAchBtn();}catch(e){}}catch(e){console.warn('Erfolge Cloud',e);}}
function achCount(){const o=achGet();return ACH.filter(a=>o[a[0]]).length;}
function renderAchBtn(){const b=$('#achBtn');if(b)b.querySelector('small').textContent=`${achCount()} von ${ACH.length} freigeschaltet`;}
function openAch(back){const o=achGet();const grp={};for(const a of ACH)(grp[a[4]]=grp[a[4]]||[]).push(a);
  const card=a=>{const d=o[a[0]];return`<div class="achc${d?' on':''}"><i>${a[3]}</i><div><b>${esc(a[1])}</b><small>${esc(a[2])}</small>${d?`<small class="achd">${new Date(d.t).toLocaleDateString('de-DE')}${d.f&&FACTIONS[d.f]?' · '+esc(FACTIONS[d.f].name):''}</small>`:''}</div></div>`;};
  showModal(`<h2>Erfolge</h2><p class="sub">${achCount()} von ${ACH.length} freigeschaltet · gelten für alle Partien und, wenn angemeldet, auf allen Geräten</p>${Object.keys(ACH_GRP).filter(k=>grp[k]).map(k=>`<h3>${ACH_GRP[k]}</h3><div class="achgrid">${grp[k].map(card).join('')}</div>`).join('')}`,
    [{label:typeof back==='function'?'Zurück':'Schließen',cls:'primary',fn:typeof back==='function'?back:null}]);$('#dialog').classList.add('wide');}

// ---------- Das Buch des Reiches (früher Reichschronik): Taten je Epoche, am Epochenende als Kapitel ----------
function chronSnap(){const me=S.player;return{e:ep(),turn:S.turn,year:S.year,prov:provsOf(me).length,pop:Math.round(provsOf(me).reduce((s,pi)=>s+S.prov[pi].pop,0)*10)/10,st:Object.assign({},S.fac[me].st||{}),cul:Math.round(S.culture[me]||0)};}
function chronAdd(k,txt,x){if(!S||S.mp)return;S.chron=S.chron||[];if(!S.chronStart)S.chronStart=Object.assign(chronSnap(),{turn:S.epochTurn||0,year:EPOCHS[ep()].year});let r='';try{const R=dynOf(S.player).ruler;r=R?R.n:'';}catch(e){}const d={e:ep(),t:S.turn,y:S.year,k,txt,r};if(x&&x.img)d.img=x.img;S.chron.push(d);if(S.chron.length>400)S.chron.splice(0,S.chron.length-400);try{ratVoiceEv(k,txt);}catch(e){}}
function chronBook(){const me=S.player;if(!S.chronStart)S.chronStart=Object.assign(chronSnap(),{turn:S.epochTurn||0,year:EPOCHS[ep()].year});const a=S.chronStart,b=chronSnap(),e=a.e;const dv=k=>(b.st[k]||0)-(a.st[k]||0);
  const deeds=(S.chron||[]).filter(x=>x.e===e);const pr={wonder:0,ruler:0,epoch:0,hero:1,faith:1,brk:2,conq:2,lost:2,war:3,peace:3,ally:3,plague:3,famine:3,hist:3,win:4};deeds.sort((x,y)=>(pr[x.k]??9)-(pr[y.k]??9)||x.t-y.t);
  return{e,name:EPOCHS[e].name,from:a.year,to:b.year,turns:[a.turn,b.turn],prov:[a.prov,b.prov],pop:[a.pop,b.pop],wins:dv('win'),conq:dv('conq'),sieges:dv('siege'),defw:dv('defwin'),cul:b.cul-a.cul,deeds:deeds.slice(0,60).sort((x,y)=>x.t-y.t)};}
// Kartenausschnitt je Kapitel: Besitz am Kapitelende als Bitfeld (Base64, ca. 1 Zeichen je 6 Provinzen)
function bkOwnSnap(){const me=S.player,n=PROV_DEF.length,b=new Uint8Array(Math.ceil(n/8));let c=0;for(let i=0;i<n;i++)if(S.prov[i]&&S.prov[i].owner===me){b[i>>3]|=1<<(i&7);c++;}if(!c)return null;let t='';for(const x of b)t+=String.fromCharCode(x);return btoa(t);}
function bkOwnSet(s){const o=new Set();try{const t=atob(s);for(let k=0;k<t.length;k++){const v=t.charCodeAt(k);if(v)for(let j=0;j<8;j++)if(v&(1<<j))o.add(k*8+j);}}catch(e){}return o;}
function bkMapHtml(own,i,cur){if(!own)return`<p class="bknote">Für dieses Kapitel ist keine Karte verzeichnet. Karten gibt es für Kapitel, die ab dieser Version enden.</p>`;
  return`<figure class="bkmapf"><canvas class="bkmap" width="440" height="264" data-bkmap="${i}"></canvas><figcaption class="bkcap">${cur?'Das Reich heute':'Das Reich am Ende des Zeitalters'}</figcaption></figure>`;}
function bkDrawMap(cv,own){try{if(!cv||!own||typeof pidAt!=='function')return;const set=bkOwnSet(own);if(!set.size)return;
  const th={};for(const i of set){const t=PCENTER[i]&&PCENTER[i].th;th[t]=(th[t]||0)+1;}const bt=Object.keys(th).sort((a,b)=>th[b]-th[a])[0];
  const foc=[...set].filter(i=>String(PCENTER[i]&&PCENTER[i].th)===bt&&CAP[i]);if(!foc.length)return;
  const F=terrFrame(foc,cv.width,cv.height);terrRaster(cv,F,()=>true,o=>o===1?'#9c2f22':'#d9c69c',null,null,id=>set.has(id)?1:0);}catch(e){console.warn('Buchkarte',e);}}
function bookHtml(B){const ico=BK_ICO;const st=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`;
  return`<div class="ephero evhero" style="background-image:url('img/ep_${clamp(B.e,0,4)}.webp')"></div><p class="eyebrow" style="margin:0 0 6px">Das Buch des Reiches · neues Kapitel</p><h2>${esc(FACTIONS[S.player].name)} im Zeitalter ${esc(B.name)}</h2><p class="sub">${fmtYear(B.from)} bis ${fmtYear(B.to)} · Runde ${B.turns[0]} bis ${B.turns[1]}</p>
  <div class="stats">${st('Provinzen',`${B.prov[0]} → ${B.prov[1]}`)}${st('Bevölkerung',`${fmtNum(B.pop[0]).replace('+','')} → ${fmtNum(B.pop[1]).replace('+','')}`)}${st('Siege',B.wins)}${st('Eroberungen',B.conq)}${st('Abwehrerfolge',B.defw)}${st('Kultur',fmtNum(B.cul))}</div>${B.own?bkMapHtml(B.own,0,false):''}
  ${B.deeds.length?`<h3>Denkwürdige Taten</h3><ul class="log">${(B.deeds.length>16?B.deeds.slice().sort((a,b)=>(BK_W[b.k]||1)-(BK_W[a.k]||1)||a.t-b.t).slice(0,16).sort((a,b)=>a.t-b.t):B.deeds).map(d=>`<li><span class="muted">${fmtYear(d.y)}</span> ${ico[d.k]||'·'} ${esc(d.txt)}</li>`).join('')}</ul>`:'<p class="note">Eine stille Epoche ohne große Taten.</p>'}`;}
function showBookNews(done){const B=S.bookShow;if(!B){done();return;}S.bookShow=null;showModal(bookHtml(B)+chronicleHtml(),[{label:'Im Buch lesen',fn:()=>openReichBook('last',done)},{label:'Weiter',cls:'primary',fn:done}]);$('#dialog').classList.add('wide');if(B.own)bkDrawMap(document.querySelector('#dialog canvas[data-bkmap]'),B.own);}
function openBooks(){openChronicle('buch');}
// ---------- „Das Buch des Reiches“: Kapitel je Epoche, darin Abschnitte je Herrscher, Doppelseiten mit Initiale und Bild ----------
const BK_ICO={brk:'★',hist:'📜',conq:'⚔',lost:'✖',win:'🛡',ruler:'👑',war:'⚔',peace:'🕊',ally:'🤝',wonder:'🏛',faith:'✝',plague:'☠',famine:'🌾',epoch:'⏳',hero:'✦'};
const BK_W={wonder:9,epoch:2,conq:7,win:6,lost:6,ruler:5,hero:6,war:4,peace:4,ally:3,faith:5,plague:5,famine:4,brk:3,hist:3};
// Chronisten-Vorlagen: {y} Jahr, {t} Tat; je Art 3–4 Fassungen
const BK_TPL={
 win:['Im Jahre {y} behielten die Waffen des Reiches das Feld: {t}.','Ruhmvoll verzeichnet der Chronist das Jahr {y}: {t}.','Das Jahr {y} brachte einen Tag der Ehre. {T}.','Noch lange sprach man vom Jahre {y}: {t}.'],
 conq:['Im Jahre {y} wuchs das Reich: {t}.','Das Jahr {y} brachte neues Land unter die Herrschaft des Hauses. {T}.','So geschah es im Jahre {y}, und die Grenzen rückten weiter: {t}.'],
 lost:['Schwer lastet das Jahr {y} auf diesen Seiten: {t}.','Mit Kummer vermerkt der Chronist für das Jahr {y}: {t}.','Ein dunkles Jahr war {y}. {T}.'],
 hist:['Im Jahre {y}: {t}.','Es begab sich im Jahre {y}: {t}.','Für das Jahr {y} ist vermerkt: {t}.','Im Jahre {y} geschah Folgendes: {t}.'],
 brk:['Im Jahre {y} mehrten die Gelehrten das Wissen des Reiches. {T}.','Die Schreibstuben feierten das Jahr {y}: {t}.','Im Jahre {y} öffnete sich dem Reich neues Wissen. {T}.'],
 ruler:['{T}. So begann im Jahre {y} eine neue Herrschaft.','Im Jahre {y} wechselte die Krone: {t}.','Das Jahr {y} sah einen neuen Herrscher. {T}.'],
 war:['Im Jahre {y} griff man zu den Waffen: {t}.','Das Jahr {y} brachte Krieg. {T}.','Im Jahre {y} zogen die Heere aus: {t}.'],
 peace:['Im Jahre {y} schwiegen die Waffen: {t}.','Das Jahr {y} brachte Frieden. {T}.','Im Jahre {y} wurde Frieden geschlossen: {t}.'],
 ally:['Im Jahre {y} reichten sich Fürsten die Hand: {t}.','Ein Bund wurde im Jahre {y} geschlossen. {T}.','Im Jahre {y} fand das Reich Verbündete: {t}.'],
 wonder:['Im Jahre {y} vollendeten die Baumeister ein Werk für die Ewigkeit: {t}.','Das Jahr {y} sah ein Wunder entstehen. {T}.','Bis in ferne Länder sprach man vom Jahre {y}: {t}.'],
 faith:['Im Jahre {y} wandte sich das Reich einem neuen Glauben zu: {t}.','Das Jahr {y} veränderte den Glauben des Reiches. {T}.','Im Jahre {y}: {t}. Die Priester verkündeten es in allen Städten.'],
 plague:['Im Jahre {y} kam großes Leid über das Land: {t}.','Das Jahr {y} brachte Krankheit und Tod. {T}.','Mit Schrecken erinnert man sich des Jahres {y}: {t}.'],
 famine:['Im Jahre {y} blieben die Speicher leer: {t}.','Das Jahr {y} brachte Hunger. {T}.','Schwer traf das Jahr {y} die Bauern: {t}.'],
 epoch:['{T}. Eine neue Zeit brach an im Jahre {y}.','Mit dem Jahre {y} begann ein neues Zeitalter: {t}.','Im Jahre {y} wandelte sich die Welt. {T}.'],
 hero:['Im Jahre {y} fiel ein Held: {t}. Sein Name bleibt in diesen Zeilen.','Das Jahr {y} kostete das Reich einen großen Mann. {T}.','Im Jahre {y}: {t}. Die Lieder der Krieger erzählen davon.']};
const BK_SUM={win:['Siege','Zwischen {y1} und {y2} errangen die Heere {n} Siege, darunter: {l}.','In den Jahren {y1} bis {y2} behielt das Reich in {n} Schlachten das Feld: {l}.'],
 conq:['Eroberungen','Zwischen {y1} und {y2} fielen dem Reich {n} Städte zu: {l}.','In den Jahren {y1} bis {y2} rückten die Grenzen weit vor; {n} Städte wurden gewonnen: {l}.'],
 lost:['Verluste','Zwischen {y1} und {y2} musste das Reich {n} schwere Verluste hinnehmen: {l}.','Bitter waren die Jahre {y1} bis {y2}: {l}.']};
function bkHash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function bkCap(s){s=String(s||'').trim().replace(/[.\s]+$/,'');return s.charAt(0).toUpperCase()+s.slice(1);}
function bkSent(d){const L=BK_TPL[d.k]||BK_TPL.hist,tpl=L[bkHash(d.t+'|'+d.txt)%L.length],t=String(d.txt||'').trim().replace(/[.\s]+$/,'');
  return tpl.replace('{y}',fmtYear(d.y)).replace('{T}',bkCap(t)).replace('{t}',t);}
// Bild eines Abschnitts nach der wichtigsten Tat (Epoche der Tat, nicht der heutigen)
function bkImgKey(d){const t=d.txt||'';switch(d.k){case'win':return'battle_win';case'conq':return'ev_conq';case'lost':return/Thron|Gegenkönig|Statthalter/.test(t)?'ev_erbstreit':/Bann/.test(t)?'ev_thronwarnung':'ev_lost';
  case'ruler':return'ev_thron';case'hist':return/Hochzeit/.test(t)?'ev_heirat':/Reform/.test(t)?'ev_reform':/adoptiert|Thron|Erb/.test(t)?'ev_thron':/Hauptstadt/.test(t)?'ev_haendler':'ev_denker';
  case'brk':return'ev_gelehrte';case'war':return'ev_feldherr';case'peace':return'ev_haendler';case'ally':return'ev_heirat';case'faith':return'ev_denker';case'plague':return'ev_seuche';case'famine':return'ev_ernte';case'hero':return'battle_lose';default:return null;}}
function bkImg(d,e){if(d&&d.img)return d.img;const key=d&&bkImgKey(d);if(d&&(d.k==='epoch'||d.k==='wonder'))return`img/ep_${clamp(e,0,4)}.webp`;
  if(key){const era=eraOf(e),all=IMGLIB[key]||[],va=all.filter(v=>v[0]===era||v[0]==='x');const pool=(va.length?va:all).filter(v=>pkOk(key+'_'+v)||!PKOF[key+'_'+v]);
    if(pool.length){const nm=`${key}_${pool[bkHash(d.t+d.txt)%pool.length]}`;return PKU[nm]||`img/${nm}.webp`;}}
  return`img/ep_${clamp(e,0,4)}.webp`;}
// Absätze eines Herrscher-Abschnitts: gleichartige Siege/Eroberungen/Verluste in Folge (ab 3) werden zusammengefasst
function bkParas(L){const out=[];for(let i=0;i<L.length;){const d=L[i];let j=i;while(j<L.length&&L[j].k===d.k)j++;const n=j-i;
    if(n>=3&&BK_SUM[d.k]){const S2=BK_SUM[d.k],tp=S2[1+bkHash(d.t+d.k)%2],l=L.slice(i,Math.min(j,i+3)).map(x=>String(x.txt||'').replace(/[.\s]+$/,'')).join('; ')+(n>3?' und weitere':'');
      out.push({k:d.k,y:d.y,txt:tp.replace('{y1}',fmtYear(d.y)).replace('{y2}',fmtYear(L[j-1].y)).replace('{n}',n).replace('{l}',l)});i=j;continue;}
    for(;i<j;i++)out.push({k:L[i].k,y:L[i].y,txt:bkSent(L[i])});}return out;}
// Kapitel → Abschnitte je Herrscher
function bkSections(B){const D=(B.deeds||[]).slice().sort((a,b)=>a.t-b.t),out=[];for(const d of D){const r=d.r||'';let s=out[out.length-1];if(!s||s.r!==r){s={r,L:[]};out.push(s);}s.L.push(d);}return out;}
function bkIntro(B,cur){const nm=esc(FACTIONS[S.player].name),p0=B.prov[0],p1=B.prov[1];
  let t=`Als das Zeitalter ${esc(B.name)} anbrach, gebot ${nm} über ${p0} ${p0===1?'Provinz':'Provinzen'}. ${cur?'Bis heute':'Als es endete'} ${p1===1?'war es noch eine':'waren es '+p1}.`;
  const bits=[];if(B.wins)bits.push(`${B.wins} ${B.wins===1?'Sieg':'Siege'} im Feld`);if(B.conq)bits.push(`${B.conq} ${B.conq===1?'Eroberung':'Eroberungen'}`);if(B.defw)bits.push(`${B.defw} abgewehrte Angriffe`);
  if(bits.length)t+=` Die Register nennen ${bits.join(', ').replace(/, ([^,]*)$/,' und $1')}.`;else t+=' Es war eine stille Zeit, arm an Schlachten.';return t;}
// Seiten (je Seite HTML); auf schmalen Bildschirmen einzeln, sonst als Doppelseite
function bkPages(){const f=S.player,F=FACTIONS[f],P=[],toc=[];let house='';try{house=dynOf(f).house||'';}catch(e){}
  const books=(S.books||[]).slice(),cur=chronBook();cur.cur=true;try{cur.own=bkOwnSnap();}catch(e){}const maps=[];if((cur.deeds||[]).length||!books.length)books.push(cur);
  const ini=t=>{t=String(t);const m=t.match(/^(\s*)(\S)/);return m?`<span class="bkini">${esc(m[2])}</span>${esc(t.slice(m[0].length))}`:esc(t);};
  const pic=(u,cap)=>`<div class="bkpic" style="background-image:url('${u}')"></div>${cap?`<p class="bkcap">${esc(cap)}</p>`:''}`;
  P.push(`<div class="bkcover"><span class="crest bkcrest" style="${cst(f)}"></span><p class="bkey">Das Buch des Reiches</p><h2>${esc(F.name)}</h2>${house?`<p class="bksub">Chronik des Hauses ${esc(house)}</p>`:''}<p class="bksub">${books.length?fmtYear(books[0].from):''} bis ${fmtYear(S.year)}</p></div>`);
  const tocAt=P.length;P.push('');
  books.forEach((B,bi)=>{toc.push([B,P.length]);
    P.push(pic(`img/ep_${clamp(B.e,0,4)}.webp`,fmtYear(B.from)===fmtYear(B.to)?`seit ${fmtYear(B.from)}`:`${fmtYear(B.from)} bis ${fmtYear(B.to)}`));
    P.push(`<p class="bkey">Kapitel ${bi+1}${B.cur?' · Entwurf':''}</p><h2>Das Zeitalter ${esc(B.name)}</h2><p class="bktxt">${ini(bkIntro(B,B.cur))}</p>${B.story?'<p class="bknote">In dieser Zeit erfüllte sich die Geschichte des Volkes.</p>':''}${bkMapHtml(B.own,maps.push(B.own||null)-1,B.cur)}`);
    const SEC=bkSections(B);if(!SEC.length){P.push(pic(`img/ep_${clamp(B.e,0,4)}.webp`,''));P.push(`<p class="bktxt">${ini('Über diese Jahre weiß der Chronist wenig zu berichten. Das Reich lebte still, die Felder trugen, und die Herrscher regierten ohne großen Lärm.')}</p>`);}
    for(const s of SEC){const pa=bkParas(s.L),top=s.L.slice().sort((a,b)=>(BK_W[b.k]||1)-(BK_W[a.k]||1)||a.t-b.t)[0];const per=6;
      for(let i=0;i<pa.length;i+=per){const part=pa.slice(i,i+per),im=i===0?top:(s.L.find(d=>d.k===part[0].k)||top);
        P.push(pic(bkImg(im,B.e),`${fmtYear(im.y)} · ${String(im.txt||'').replace(/[.\s]+$/,'')}`));
        P.push(`${i===0?`<p class="bkey">${esc(B.name)}</p><h3 class="bkruler">${s.r?esc(s.r):'Aus den Annalen'}</h3><p class="bksub">${fmtYear(s.L[0].y)}${s.L.length>1?' bis '+fmtYear(s.L[s.L.length-1].y):''}</p>`:`<h3 class="bkruler">${s.r?esc(s.r):'Aus den Annalen'} <small>(Fortsetzung)</small></h3>`}${part.map((x,j)=>`<p class="bktxt"><span class="bkyr">${BK_ICO[x.k]||'·'} ${fmtYear(x.y)}</span>${i===0&&j===0?ini(x.txt):esc(x.txt)}</p>`).join('')}`);}}
    const st=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`;
    P.push(`<p class="bkey">Aus den Registern des Kanzlers</p><h3>${esc(B.name)}</h3><div class="stats">${st('Provinzen',`${B.prov[0]} → ${B.prov[1]}`)}${st('Bevölkerung',`${fmtNum(B.pop[0]).replace('+','')} → ${fmtNum(B.pop[1]).replace('+','')}`)}${st('Siege',B.wins)}${st('Eroberungen',B.conq)}${st('Abwehrerfolge',B.defw)}${st('Kultur',fmtNum(B.cul))}</div>`);
    if(P.length%2===1)P.push(`<div class="bkorn">❦</div>`);});
  // Nachwort am Ende der Partie
  const end=S.over||S.victory||(S.scen&&S.scen.over);
  if(end){const all=books,p0=all.length?all[0].prov[0]:0,p1=provsOf(f).length,w=all.reduce((s,B)=>s+(B.wins||0),0),c=all.reduce((s,B)=>s+(B.conq||0),0);let rul=0;try{rul=new Set(all.flatMap(B=>(B.deeds||[]).map(d=>d.r).filter(Boolean))).size;}catch(e){}
    const how=S.over?'Das Reich ist untergegangen. Seine letzten Provinzen fielen an Fremde, und mit ihnen schließt dieses Buch.':S.victory?`Am Ende stand ein Sieg: ${esc(S.victory)}. Die Welt kannte keinen Namen, der heller strahlte.`:S.scen&&S.scen.res==='win'?'Die Geschichte, für die dieses Buch begonnen wurde, hat sich erfüllt.':'Die Geschichte nahm ein anderes Ende, als ihre Helden gehofft hatten.';
    P.push(pic(`img/ep_${clamp(ep(),0,4)}.webp`,fmtYear(S.year)));
    P.push(`<p class="bkey">Nachwort</p><h2>Was bleibt</h2><p class="bktxt">${ini(`Von ${p0} ${p0===1?'Provinz':'Provinzen'} zu ${p1}: So maß sich das Reich über ${all.length} ${all.length===1?'Zeitalter':'Zeitalter'}.${rul?` ${rul} ${rul===1?'Herrscher prägte':'Herrscher prägten'} diese Seiten.`:''} Die Register zählen ${w} Siege und ${c} Eroberungen.`)}</p><p class="bktxt">${how}</p>${chronicleHtml()}`);
    if(P.length%2===1)P.push(`<div class="bkorn">❦</div>`);}
  P[tocAt]=`<p class="bkey">Inhalt</p><h3>Kapitel</h3><div class="bktoc">${toc.map(([B,pg],i)=>`<button class="bktocl" data-bkgo="${pg}"><span>${i+1}. ${esc(B.name)}${B.cur?' (Entwurf)':''}</span><span class="muted">${fmtYear(B.from)}</span></button>`).join('')}${end?`<button class="bktocl" data-bkgo="${P.length-2}"><span>Nachwort</span><span></span></button>`:''}</div>`;
  return{P,toc,maps};}
let BK=null;
function openReichBook(at,onClose){let R;try{R=bkPages();}catch(e){console.warn('Buch',e);toast('Das Buch lässt sich gerade nicht öffnen.');return;}const P=R.P;
  const one=()=>innerWidth<760,step=()=>one()?1:2;let i=0;
  if(at==='last'){const c=R.toc[R.toc.length-1];i=c?c[1]:0;}else if(typeof at==='number'){const c=R.toc[at];i=c?c[1]:0;}
  const norm=()=>{i=Math.max(0,Math.min(P.length-1,i));if(!one())i-=i%2;};norm();
  showModal(`<div class="bkwrap"><div class="bkbook" id="bkBook"></div><div class="bknav"><button class="btn" id="bkPrev" aria-label="Zurückblättern">‹</button><span class="muted" id="bkPg"></span><button class="btn" id="bkNext" aria-label="Weiterblättern">›</button></div></div>`,[{label:onClose?'Weiter':'Schließen',cls:'primary',fn:onClose||undefined}]);
  const d=$('#dialog');d.classList.add('wide','bookdlg');const el=$('#bkBook');
  const draw=(dir)=>{norm();const n=step(),pg=P.slice(i,i+n);el.className='bkbook'+(n===1?' one':'');el.innerHTML=pg.map((h,j)=>`<section class="bkpage ${j===0&&n===2?'l':'r'}">${h||''}<span class="bkno">${i+j>0?i+j+1:''}</span></section>`).join('');
    if(dir){el.classList.add(dir>0?'fwd':'bwd');}$('#bkPg').textContent=`${i+1}${n===2&&i+1<P.length?'–'+(i+2):''} / ${P.length}`;$('#bkPrev').disabled=i<=0;$('#bkNext').disabled=i+n>=P.length;
    el.querySelectorAll('[data-bkgo]').forEach(b=>b.onclick=()=>{i=+b.dataset.bkgo;draw(1);});el.querySelectorAll('canvas[data-bkmap]').forEach(cv=>bkDrawMap(cv,(R.maps||[])[+cv.dataset.bkmap]));};
  const go=k=>{const n=step();if(k>0&&i+n>=P.length)return;if(k<0&&i<=0)return;i+=k*n;AUDIO.sfx('click');draw(k);};
  $('#bkPrev').onclick=()=>go(-1);$('#bkNext').onclick=()=>go(1);
  let x0=null;el.addEventListener('pointerdown',e=>{x0=e.clientX;});el.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>50)go(dx<0?1:-1);});
  if(BK&&BK.key)document.removeEventListener('keydown',BK.key);const key=e=>{if(!document.body.contains(el)){document.removeEventListener('keydown',key);return;}if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);};document.addEventListener('keydown',key);BK={key};
  draw(0);}

function chronicleHtml(){const Hh=S.hist||[];if(Hh.length<2)return'';const last=Hh[Hh.length-1][1];
  const top=Object.keys(last).filter(f=>f!==S.player).sort((a,b)=>last[b]-last[a]).slice(0,5);if(last[S.player])top.unshift(S.player);
  const W=520,Hh2=170,pl=34,pr=110,pt=10,pb=24,t0=Hh[0][0],t1=Hh[Hh.length-1][0],mx=Math.max(4,...Hh.map(h=>Math.max(0,...top.map(f=>h[1][f]||0))));
  const X=t=>pl+(t-t0)/Math.max(1,t1-t0)*(W-pl-pr),Y=v=>pt+(1-v/mx)*(Hh2-pt-pb);
  let s=`<svg viewBox="0 0 ${W} ${Hh2}" class="chron" role="img" aria-label="Provinzen je Reich über die Zeit">`;
  for(const v of[0,Math.round(mx/2),mx])s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" class="ax">${v}</text>`;
  s+=`<text x="${pl}" y="${Hh2-6}" class="ax">Runde ${t0}</text><text x="${W-pr}" y="${Hh2-6}" text-anchor="end" class="ax">Runde ${t1}</text>`;
  const ends=[];for(const f of top){const pts=Hh.filter(h=>h[1][f]!=null).map(h=>`${X(h[0]).toFixed(1)},${Y(h[1][f]).toFixed(1)}`);if(pts.length<1)continue;
    s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${FACTIONS[f].color}" stroke-width="${f===S.player?3:2}" stroke-linejoin="round" stroke-linecap="round"><title>${esc(FACTIONS[f].name)}: ${last[f]} Provinzen</title></polyline>`;ends.push({f,y:Y(last[f]||0)});}
  ends.sort((a,b)=>a.y-b.y);for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<13)ends[i].y=ends[i-1].y+13;
  for(const e of ends)s+=`<text x="${W-pr+6}" y="${e.y+4}" class="lb${e.f===S.player?' me':''}">${esc(FACTIONS[e.f].name.length>16?FACTIONS[e.f].name.slice(0,15)+'…':FACTIONS[e.f].name)} ${last[e.f]}</text>`;
  s+='</svg>';
  return`<h3>Chronik · Provinzen je Reich</h3>${s}<div class="chleg">${top.map(f=>`<span><i style="background:${FACTIONS[f].color}"></i>${esc(FACTIONS[f].name)}</span>`).join('')}</div>`;}


