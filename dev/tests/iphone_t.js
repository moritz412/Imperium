// Handy quer (v463): node -r ./cloud.js iphone_t.js [breite höhe] – jede Seite: nichts ragt heraus, kein Knopf verdeckt, Tippflächen ab 40 px, Schrift ab 12 px, Schließen erreichbar
const {chromium,oeffne,SPIEL,RUHE,SEITEN,SEITEN_START,SEITEN_SCHLACHT}=require('./iphone_seiten');
const R=[];const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i!==''?'  '+JSON.stringify(i).slice(0,900):''));};
const GR=process.argv[2]?[[+process.argv[2],+process.argv[3]]]:[[844,390],[932,430],[740,360]];
// Sicherheitsränder des iPhone (Kamera-Insel links/rechts, Balken unten)
const RAND={844:[47,47,21],932:[59,59,21],740:[0,0,0]};
const PRUEF=()=>{const W=innerWidth,H=innerHeight,out={raus:[],klein:[],verdeckt:[],schrift:[],quer:[],ab:[],x:true,gekuerzt:[]};
  const wurzeln=[...document.querySelectorAll('#ruhm,#frei,#start,#modal,#szene,#lst,#bote')].filter(e=>{const c=getComputedStyle(e);return !e.hidden&&c.display!=='none'&&c.visibility!=='hidden';});
  if(document.querySelector('#esch #karten .karte'))wurzeln.push(document.querySelector('#esch'));
  const top=['esch','ruhm','frei','start'].map(i=>document.getElementById(i)).find(e=>wurzeln.includes(e));
  let L=wurzeln;if(top)L=[top];else if(wurzeln.some(e=>e.id==='modal'))L=wurzeln.filter(e=>e.id==='modal');else if(wurzeln.some(e=>e.id==='szene')){const s=document.getElementById('szene');L=[s];}
  // offene Zwischenebene (Rückfrage, Auswahl, Schlachtblatt): nur sie prüfen, der Rest liegt absichtlich darunter
  const ueber=[...document.querySelectorAll('#szene:not([hidden]) .vfr,#szene:not([hidden]) .vwahl,#ruhm:not([hidden]) .ru-rblatt')].find(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed'&&getComputedStyle(e).display!=='none'&&!e.hidden);if(ueber)L=[ueber];
  const name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className&&e.className.baseVal===undefined?e.className:'').split(' ')[0])+' "'+(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,24)+'"';
  const sicht=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0||x.hidden)return false;}const r=e.getBoundingClientRect();return r.width>1&&r.height>1;};
  const roller=e=>{for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(/auto|scroll/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+2)return x;}return null;};
  const merk=[];for(const w of L){for(const x of[w,...w.querySelectorAll('*')]){const c=getComputedStyle(x);if(/auto|scroll/.test(c.overflowY)||/auto|scroll/.test(c.overflowX)){merk.push([x,x.scrollTop]);if(x.scrollWidth>x.clientWidth+2&&/auto|scroll/.test(c.overflowX)&&sicht(x))out.quer.push(name(x)+' '+x.scrollWidth+'>'+x.clientWidth);}}}
  for(const w of L)for(const e of w.querySelectorAll('*')){if(e.closest('svg')&&e.tagName!=='svg')continue;if(!sicht(e))continue;
    const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()),knopf=e.matches('button,[data-lt],input,select,summary')&&!e.disabled,c=getComputedStyle(e);
    if(!txt&&!knopf)continue;let r=e.getBoundingClientRect();
    if(txt){const f=parseFloat(c.fontSize);if(f<11.95)out.schrift.push(name(e)+' '+f.toFixed(1));if(c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1||c.webkitLineClamp!=='none'&&e.scrollHeight>e.clientHeight+3)out.gekuerzt.push(name(e));}
    const ro=roller(e);if(r.right>W+1||r.left<-1)out.raus.push(name(e)+' x '+Math.round(r.left)+'–'+Math.round(r.right));
    if(!ro&&(r.bottom>H+1||r.top<-1))out.raus.push(name(e)+' y '+Math.round(r.top)+'–'+Math.round(r.bottom));
    // abgeschnitten: Text ragt aus einem Kasten mit overflow:hidden
    if(txt){for(let x=e.parentElement;x&&x!==w;x=x.parentElement){const cx=getComputedStyle(x);if(cx.overflowY==='auto'||cx.overflowY==='scroll')break;if(cx.overflow==='hidden'){const q=x.getBoundingClientRect();if(r.bottom>q.bottom+3||r.right>q.right+3){out.ab.push(name(e)+' in '+name(x).slice(0,20));}break;}}}
    if(knopf){if(r.width<39.5||r.height<39.5)out.klein.push(name(e)+' '+Math.round(r.width)+'×'+Math.round(r.height));
      if(ro){e.scrollIntoView({block:'center',inline:'nearest'});r=e.getBoundingClientRect();}
      const px=r.left+r.width/2,py=r.top+r.height/2;if(px>0&&px<W&&py>0&&py<H&&c.pointerEvents!=='none'){const t=document.elementFromPoint(px,py);if(t&&t!==e&&!e.contains(t))out.verdeckt.push(name(e)+' unter '+name(t));}
      for(const[x,y]of merk)x.scrollTop=y;}}
  const x=ueber?null:document.querySelector('#szene:not([hidden]) .szx');if(x){const prob=()=>{const r=x.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.right<=W&&(t===x||x.contains(t));};out.x=prob();for(const[q]of merk)q.scrollTop=9999;out.x=out.x&&prob();for(const[q,y]of merk)q.scrollTop=y;}
  if(document.documentElement.scrollWidth>W+1)out.quer.push('Seite '+document.documentElement.scrollWidth);
  for(const k in out)if(Array.isArray(out[k]))out[k]=[...new Set(out[k])];return out;};
(async()=>{const b=await chromium.launch();
for(const[w,h]of GR){let{ctx,p,err}=await oeffne(b,{width:w,height:h});const[sl,sr,sb]=RAND[w]||[0,0,0];
  await p.addStyleTag({content:`:root{--sal:${sl}px!important;--sar:${sr}px!important;--sab:${sb}px!important}#loading{display:none!important}`});
  const seite=async([n,fn,warte])=>{try{await p.evaluate(fn);}catch(e){ok(`${w} ${n}: öffnet`,false,e.message.slice(0,200));return;}await p.waitForTimeout(warte||1500);
    await p.screenshot({path:`/tmp/bild_${w}_${n}.png`,animations:'disabled'});await p.waitForTimeout(200);const o=await p.evaluate(PRUEF);
    const schlimm={};for(const k of['raus','klein','verdeckt','schrift','quer','ab'])if(o[k].length)schlimm[k]=o[k].slice(0,6);if(!o.x)schlimm.x='Schließen nicht erreichbar';
    ok(`${w}×${h} ${n}`,!Object.keys(schlimm).length,Object.keys(schlimm).length?schlimm:'');if(o.gekuerzt.length)console.log(`INFO ${w} ${n} gekürzt: `+o.gekuerzt.slice(0,8).join(' | '));};
  for(const s of SEITEN_START)await seite(s);
  await p.evaluate(()=>{try{ruhmZu&&ruhmZu();}catch(e){}for(const q of['#ruhm','#frei']){const e=document.querySelector(q);if(e){e.hidden=true;}}FREI=null;});
  await p.evaluate(SPIEL);await p.waitForTimeout(3000);
  for(const s of SEITEN){await p.evaluate(RUHE);await p.waitForTimeout(300);await seite(s);}
  const s=await p.evaluate(()=>({kp:document.body.classList.contains('kp'),neu:SZ.ok()&&lstAn()}));ok(`${w}×${h}: neue Oberfläche an`,s.kp&&s.neu,s);
  ok(`${w}×${h}: keine Fehler`,!err.length,err.slice(0,5));await ctx.close();
  // Schlacht auf frischer Seite
  {const{ctx,p:q,err}=await oeffne(b,{width:w,height:h});await q.addStyleTag({content:`:root{--sal:${sl}px!important;--sar:${sr}px!important;--sab:${sb}px!important}#loading{display:none!important}`});p=q;for(const s of SEITEN_SCHLACHT)await seite(s);ok(`${w}×${h} Schlacht: keine Fehler`,!err.length,err.slice(0,5));await ctx.close();}}
console.log(R.filter(Boolean).length+'/'+R.length);await b.close();process.exit(R.every(Boolean)?0:1);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
