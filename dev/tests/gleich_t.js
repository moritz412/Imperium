// node -r ./cloud.js gleich_t.js <alt.html> <neu.html> [port] – Nachweis „Epochen 0 bis 2 unverändert“: dieselben Gefechte (Computer gegen Computer, Epoche 0–2) in beiden Fassungen,
// je Gefecht eine frische Seite, fester Zufall je Rechenschritt, alles am Stück. Verglichen wird der Stand aller Truppen nach jeder halben Sekunde. ZWEIMAL=1 prüft alt gegen alt.
const {chromium}=require('playwright'),fs=require('fs');const [ALT,NEU]=process.argv.slice(2,4),PORT=process.argv[4]||process.env.PORT||8772,NUR=process.env.NUR||'';
const MANN={spear:170,sword:120,missile:131,cav:43},R4=['spear','sword','cav','missile'],E=(s,rolle,epoche,x,z,o)=>Object.assign({s,volk:'rom',kultur:'latein',rolle,epoche,x,z},o||{});
const L=[];
for(const ep of[0,1,2])for(let i=0;i<4;i++)for(let j=i;j<4;j++){const a=R4[j],b=R4[i];L.push({k:`e${ep} ${a}-${b}`,e:[E(0,a,ep,0,-32,{mann:MANN[a]}),E(1,b,ep,0,32,{mann:MANN[b]})]});}
for(const ep of[0,1,2]){const e=[];for(const s of[0,1]){const v=s?1:-1;for(const x of[-30,0,30])e.push(E(s,'sword',ep,x,60*v));for(const x of[-45,45])e.push(E(s,'spear',ep,x,74*v));e.push(E(s,'missile',ep,-12,40*v),E(s,'missile',ep,16,40*v),E(s,'cav',ep,72,66*v),E(s,'art',ep,-55,80*v,{mann:30}),E(s,'cav',ep,0,88*v,{tag:'gen',name:'Leibwache '+s,feldherr:'Feldherr '+s,mann:60,minFig:8}));}L.push({k:'feld e'+ep,e});}
(async()=>{const b=await chromium.launch();let gleich=0,anders=0,fehl=0;
 const lauf=async(html,f)=>{const p=await b.newPage({viewport:{width:320,height:200}});try{p.setDefaultTimeout(600000);await p.route(/fonts\.g/,r=>r.abort());await p.route(/schlacht_spiel\.html/,r=>r.fulfill({body:fs.readFileSync(html,'utf8'),contentType:'text/html; charset=utf-8'}));
   await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=niedrig&gel=plain&klima=gemaessigt&saat=0`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung');
   return await p.evaluate(async f=>{window.requestAnimationFrame=()=>0;const saat=q=>{let z=q>>>0;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
     let h=7;for(const c of f.k)h=h*31+c.charCodeAt(0)|0;const S=SCHLACHT;saat(h);
     await S.gefecht({id:'g',n:'Gleich',seiten:['A','B'],text:'',umgebung:'keine',einheiten:f.e});await new Promise(r=>setTimeout(r,3000));
     saat(h+1);S.neu();S.kiSeiten(true,true);S.units.forEach(u=>S.haltung(u.i,'angreifen'));saat(h+2);S.start();
     const T=[],stand=()=>S.units.map(u=>[u.strength,u.gef,u.mun,u.cx.toFixed(3),u.cz.toFixed(3),u.morale.toFixed(3),u.state].join(',')).join('|');let k=0;T.push(stand());
     while(S.phase==='schlacht'&&S.schlachtZeit<600){saat(h+1000+(++k)*2654435761);S.rechne(.5,1/20);T.push(stand());}
     return{T,e:S.phase==='schlacht'?'offen':S.ergebnis,t:Math.round(S.schlachtZeit),n:S.units.map(u=>u.strength)};},f);}finally{await p.close();}};
 for(const f of L.filter(f=>!NUR||f.k.includes(NUR))){try{let a,c,i,g,v=0;const A=[],C=[];   // Ein Rest an Zufall aus dem Laden bleibt (auch alt gegen alt): bis zu fünf Läufe je Fassung, ein Stand-für-Stand gleiches Paar genügt
   do{v++;A.push(await lauf(ALT,f));C.push(await lauf(process.env.ZWEIMAL?ALT:NEU,f));const gl=(x,y)=>x.T.length===y.T.length&&x.T.every((t,k)=>t===y.T[k]);let paar=null;for(const x of A)for(const y of C)if(!paar&&gl(x,y))paar=[x,y];g=!!paar;[a,c]=paar||[A[v-1],C[v-1]];}while(!g&&v<5);
   i=0;while(i<a.T.length&&a.T[i]===c.T[i])i++;g?gleich++:anders++;
   console.log((g?'GLEICH ':'ANDERS ')+f.k+'  '+a.e+' '+a.t+' s, '+a.T.length+' Stände'+(v>1?', Anlauf '+v:'')+(g?'':'  erste Abweichung Stand '+i+'\n  alt '+a.T[i]+'\n  neu '+c.T[i]));}catch(e){fehl++;console.log('FEHLER',f.k,String(e.message).slice(0,200));}}
 console.log('SUMME gleich',gleich,'anders',anders,'Fehler',fehl);await b.close();process.exit(anders||fehl?1:0);})();
