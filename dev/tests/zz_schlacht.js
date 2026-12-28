const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
const E=(volk,kultur,rolle,s,x,z,m)=>Object.assign({volk,kultur,rolle,epoche:0,s,x,z},m||{});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
/* Soldatenlage nur fuer diese Messung herausreichen */
await p.route(/schlacht_spiel\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../proto/schlacht_spiel.html','utf8').replace('function bloeckeSuchen(){','window.__roh=()=>({sX,sZ,sSt,PRO,S_FLIEH});function bloeckeSuchen(){')}));
await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&gel=plain&wald=0&acker=0&klima=gemaessigt`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
const setze=async L=>{await p.evaluate(e=>SCHLACHT.gefecht({id:'t',n:'t',seiten:['A','B'],text:'',einheiten:e}),L);await p.waitForTimeout(12000);};
await setze([E('araber','arabisch','cav',0,-14,-20),E('rom','latein','cav',0,4,-20),E('araber','arabisch','spear',0,20,-20),E('rom','latein','sword',1,0,60)]);
console.log('kamel',await p.evaluate(()=>SCHLACHT.units.map(u=>[u.name,!!u.def.kamel])));
for(const[n,a,el,d]of[['kamel_vorn',.5,.3,16],['kamel_seite',1.57,.25,18]]){await p.evaluate(([a,el,d])=>{const u=SCHLACHT.units[0];SCHLACHT.kamera(a,el,d,u.cx+(a>1?6:0),u.cz)},[a,el,d]);await p.waitForTimeout(6000);await p.screenshot({path:`/tmp/bild_s_${n}.png`});}
const mess=async(name,L,sek)=>{await setze(L);await p.evaluate(()=>{window.requestAnimationFrame=()=>0});const r=await p.evaluate(sek=>{const A=SCHLACHT,U=A.units;A.neu();A.kiSeiten(false,false);U.forEach(u=>u.stance='halten');A.start();A.angriff?0:0;A.angriff(0,U.length-1);let sum=0,nah=0,max=0;
 for(let t=0;t<sek;t+=.25){A.rechne(.25);const R=window.__roh(),a=U[0];let k=0,n=0;const fr=U.filter(v=>v.i&&v.side===a.side);const Q=[];for(const v of fr)for(let j=0;j<v.np;j++){const i=v.i*R.PRO+j;if(R.sSt[i]<=R.S_FLIEH)Q.push(R.sX[i],R.sZ[i]);}
  for(let j=0;j<a.np;j++){const i=a.i*R.PRO+j;if(R.sSt[i]>R.S_FLIEH)continue;n++;for(let q=0;q<Q.length;q+=2)if((Q[q]-R.sX[i])**2+(Q[q+1]-R.sZ[i])**2<.36){k++;break;}}
  const f=n?k/n:0;sum+=n;nah+=k;max=Math.max(max,f);}
 return{anteil_prozent:+(100*nah/sum).toFixed(1),spitze_prozent:+(100*max).toFixed(1),ende_z:Math.round(U[0].cz)}},sek);console.log('DURCH',name,JSON.stringify(r));await p.reload();await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');};
const R=(r,x,z,s)=>E('rom','latein',r,s||0,x,z);
await mess('reiter_durch_stehende_eigene',[R('cav',0,-90),R('sword',-9,-60),R('sword',9,-60),R('missile',0,60,1)],40);
await mess('fussvolk_durch_stehende_eigene',[R('sword',0,-60),R('spear',-9,-35),R('spear',9,-35),R('missile',0,30,1)],60);
console.log('fehler',errs.slice(0,4));await b.close();})().catch(e=>{console.log('ABBRUCH',e.message.slice(0,600));process.exit(1)});
