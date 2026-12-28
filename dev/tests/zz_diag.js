// Feuerpfeile (28.12.). Aufruf: node -r ./cloud.js feuerpfeil_t.js [test|sturm|bild|mess <schwert|phalanx|reiter|elefant>]
// Messung (12 Saaten): ein Bogenschützen-Trupp gegen ein stehendes Ziel auf 60 m. "beschuss" = 120 s Pfeile; "angriff" = 60 s Vorbeschuss (ohne / normal / feuer), dann greifen Hastati aus 45 m an.
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,MODUS=process.argv[2]||'test',ZIEL=process.argv[3]||'schwert',R=[];
const ok=(n,c,i='')=>{R.push(!!c);console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const u=(s,volk,kultur,rolle,epoche,x,z,extra)=>Object.assign({s,volk,kultur,rolle,epoche,x,z},extra);
const BOG={variante:'bogen'};
const G={id:'fp',n:'fp',seiten:['A','B'],text:'',einheiten:[
  u(0,'makedonien','griechisch','missile',0,0,-30,BOG), u(0,'rom','latein','sword',0,30,-60), u(0,'rom','latein','missile',0,-30,-60),
  u(0,'england','latein','missile',2,60,-60,{variante:'lang'}), u(0,'genua','latein','missile',2,-60,-60,{variante:'armbr'}), u(0,'mali','afrikanisch','missile',2,90,-60,{variante:'malibog'}),
  u(1,'rom','latein','sword',0,0,30), u(1,'makedonien','griechisch','spear',0,30,60,{variante:'phalanx'}), u(1,'rom','latein','cav',0,-30,60), u(1,'karthago','punisch','cav',0,60,60,{variante:'elef'}), u(1,'rom','latein','sword',0,-60,60)]};
const S0={id:'fps',n:'fps',seiten:['A','B'],text:'',einheiten:[
  u(0,'rom','latein','sword',0,0,-70), u(0,'makedonien','griechisch','missile',0,30,-70,BOG),
  u(1,'makedonien','griechisch','missile',0,-20,40,BOG), u(1,'makedonien','griechisch','missile',0,20,40,BOG), u(1,'rom','latein','sword',0,0,60),
  u(0,'makedonien','griechisch','missile',0,-30,-70,BOG), u(0,'rom','latein','sword',0,50,-70)]};
const NR={schwert:6,phalanx:7,reiter:8,elefant:9};
const STURM='niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&saat=5';
(async()=>{const b=await chromium.launch(),err=[];
const seite=async(q,g=G)=>{const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))err.push(m.text());});await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:400000});
  await p.evaluate(g=>SCHLACHT.gefecht(g),g);await p.waitForFunction(()=>SCHLACHT.phase==='aufstellung'&&SCHLACHT.units.length>0);await p.waitForTimeout(800);
  await p.evaluate(()=>{window.H={saat(s){let z=s*7919+17;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},
    neu(s){H.saat(s);if(SCHLACHT.phase!=='aufstellung')SCHLACHT.neu();},
    // nur die genannten Einheiten bleiben in der Mitte: [i,x,z]
    stell(L){const S=SCHLACHT,nutz=new Set(L.map(q=>q[0]));let a=0,c=0;S.kiSeiten(false,false);S.units.forEach(v=>{S.haltung(v.i,'halten');if(!nutz.has(v.i)){if(v.side===0)S.versetzen(v.i,-170,-120+30*a++);else S.versetzen(v.i,170,-120+30*c++);}});for(const[i,x,z]of L){S.versetzen(i,x,z);S.units[i].f=S.units[i].side?Math.PI:0;}},
    bis(t){const S=SCHLACHT;while(S.phase==='schlacht'&&S.schlachtZeit<t)S.rechne(.5,1/20);},
    weg(i){for(const id of[...SCHLACHT.units[i].occ])if(id>=0)SCHLACHT.stirb(id);},
    aussen(q,m){const c=SCHLACHT._ri,x=q.x,z=q.z!=null?q.z:0,dx=x-c.cx,dz=z-c.cz,l=Math.hypot(dx,dz)||1;return[x+dx/l*m,z+dz/l*m];}};});
  return p;};

let p=await seite('niedrig');
let r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(1);H.stell([[0,0,-30],[6,0,30]]);S.start();S.faehigkeit(0,'feuerpfeil');S.angriff(0,6);const st={},T=[],A=[];let n=0;
 for(let k=0;k<600;k++){S.rechne(.05,1/20);for(const id of S.units[0].occ)if(id>=0){const m=S.soldat(id);if(m.act!==st[id]){if(st[id]!==undefined)A.push([+S.schlachtZeit.toFixed(2),m.act,m.clip,id]);st[id]=m.act;}}const g=S.geschosse.gesamt;for(;n<g;n++)T.push(+S.schlachtZeit.toFixed(2));}
 const h=L=>{const o={};for(const x of L)o[x]=(o[x]||0)+1;return o;};const t0=T.filter(t=>t>T[0]+3)[0];return{schuss:h(T.filter(t=>t>=t0&&t<t0+4)),wechsel:h(A.filter(a=>a[0]>t0-4&&a[0]<t0+4).map(a=>a[0]+' '+a[1]+' '+a[2]))};});
console.log('DIAG '+JSON.stringify(r));await p.close();
p=await seite(STURM,S0);
r=await p.evaluate(()=>{const S=SCHLACHT;H.neu(5);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S._wa.tow=true;const q=S._wa.L.filter(q=>q.k&&!q.bas)[3],a=H.aussen(q,30);S.versetzen(0,a[0],a[1]);S._stB(0,q);
 for(let k=0;k<600&&!S._wa.towQ;k++)S.rechne(1,1/20);const c=S._ri,dx=c.cx-q.x,dz=c.cz-(q.z||0),l=Math.hypot(dx,dz),D=[];
 for(const i of[2,3]){S.versetzen(i,q.x+dx/l*14+(i-2.5)*8*dz/l,(q.z||0)+dz/l*14-(i-2.5)*8*dx/l);S.faehigkeit(i,'feuerpfeil');}
 for(let k=0;k<100;k++){S.rechne(1,1/20);if(k%10===0)D.push([S.geschosse.gesamt,S._wa.turmG||0,!!S._wa.towQ].concat([2,3].map(i=>{const u=S.units[i];return[u.fp?1:0,u.wZ?1:0,u.wZ===S._wa.towQ?1:0,u.wehr?1:0,u.fZ,u.state,u.engaged?1:0,u.mun,u.strength,Math.round(u.cx),Math.round(u.cz)].join('/');})));}
 return{q:[q.x,q.z],c:[c.cx,c.cz],D};});
console.log('DIAG '+JSON.stringify(r));
await b.close();})();
