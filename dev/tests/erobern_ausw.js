// node erobern_ausw.js <ordner mit bild_em_*.jpg (gzip-JSONL aus erobern_mess.js)> [weitere Ordner …]
// Gibt die Tabellen für dev/docs/messung_erobern_basis.md aus. Nur Zahlen aus den gelesenen Läufen.
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const L=[];for(const d of process.argv.slice(2))for(const f of fs.readdirSync(d))if(/^bild_em_.*\.jpg$/.test(f))for(const z of zlib.gunzipSync(fs.readFileSync(path.join(d,f))).toString().split('\n'))if(z)L.push(JSON.parse(z));
const P={};for(const x of L){const k=x.modus+'|'+x.start+'|'+x.saat,p=P[k]=P[k]||{modus:x.modus,start:x.start,saat:x.saat,z:[],ev:[]};
  if(x.art==='start')p.anf=x;else if(x.art==='z'){p.z.push(x);p.ev.push(...x.ev.map(e=>({r:e[0],p:e[1],v:e[2],a:e[3],k:e[4],h:e[5]})));}else p.ende=x;}
const G=Object.values(P).filter(p=>p.ende);
const N=['Antike','Völkerwanderung','Mittelalter','Frühe Neuzeit','Napoleon'];
const med=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const f1=v=>v==null?'–':(Math.round(v*10)/10).toString().replace('.',',');
const mm=a=>a.length?`${f1(med(a))} (${f1(Math.min(...a))}–${f1(Math.max(...a))})`:'–';
const pz=(a,b)=>b?f1(a/b*100)+' % ('+a+'/'+b+')':'–';
const realm=o=>o&&o!=='frei'&&o!=='horde',erob=e=>(e.k==='B'||e.k==='F')&&realm(e.a);
const tab=(titel,spalten,zeilen)=>{console.log('\n### '+titel+'\n');console.log('| | '+spalten.join(' | ')+' |');console.log('| --- |'+spalten.map(()=>' --- |').join(''));for(const[n,v]of zeilen)console.log('| '+n+' | '+v.join(' | ')+' |');};

const EP=[0,1,2,3,4].map(e=>G.filter(p=>p.modus==='epoche'&&p.start===e)).map((g,e)=>({e,g})).filter(x=>x.g.length);
const spalten=EP.map(x=>N[x.e]),reihe=(n,fn)=>[n,EP.map(x=>fn(x.g))];
function werte(p){const s=p.ende.schluss,R=p.ende.runden,big=s.top.f;
  const E=p.ev.filter(erob),vonR=E.filter(e=>realm(e.v));
  const lebM=p.z.reduce((n,z)=>n+z.leben,p.anf.leben)/(p.z.length+1);
  const stich=[p.anf,...p.z,s];
  return{big,maxAnt:Math.max(...stich.map(z=>z.top?z.top.anteil:0)),maxReg:Math.max(...s.reiche.map(x=>x[2])),
    bigAll:E.filter(e=>e.a===big).length/R*10,bigR:vonR.filter(e=>e.a===big).length/R*10,
    mAll:E.length/R*10/lebM,mR:vonR.length/R*10/lebM,sumAll:E.length/R*10,sumR:vonR.length/R*10};}
for(const x of EP)for(const p of x.g)p.w=werte(p);
console.log('Partien je Startepoche: '+EP.map(x=>`${N[x.e]} ${x.g.length}`).join(', '));
tab('Länge und Welt',spalten,[
  reihe('Partien',g=>g.length),
  reihe('Runden bis Epochenende',g=>mm(g.map(p=>p.ende.runden))),
  reihe('davon mit Epochenwechsel',g=>g.filter(p=>p.ende.grund==='Epochenwechsel').length),
  reihe('aktive Orte Anfang',g=>mm(g.map(p=>p.anf.akt))),
  reihe('freie Orte Anfang → Ende',g=>f1(med(g.map(p=>p.anf.frei)))+' → '+f1(med(g.map(p=>p.ende.schluss.frei)))),
  reihe('Siegschwelle heute (Orte)',g=>mm(g.map(p=>p.anf.ziel)))]);
tab('Größtes Reich',spalten,[
  reihe('Orte am Anfang',g=>mm(g.map(p=>p.anf.top.orte))),
  reihe('Orte am Ende',g=>mm(g.map(p=>p.ende.schluss.top.orte))),
  reihe('Anteil am Anfang %',g=>mm(g.map(p=>p.anf.top.anteil))),
  reihe('Anteil am Ende %',g=>mm(g.map(p=>p.ende.schluss.top.anteil))),
  reihe('Regionen mit Mehrheit, Anfang',g=>mm(g.map(p=>Math.max(...p.anf.reiche.map(x=>x[2]))))),
  reihe('Regionen mit Mehrheit, Ende',g=>mm(g.map(p=>p.w.maxReg))),
  reihe('höchster Anteil je Partie %',g=>mm(g.map(p=>p.w.maxAnt))),
  reihe('Partien mit Reich über 35 %',g=>pz(g.filter(p=>p.w.maxAnt>35).length,g.length)),
  reihe('Partien mit Reich über 50 %',g=>pz(g.filter(p=>p.w.maxAnt>50).length,g.length))]);
tab('Lebende Reiche',spalten,[
  reihe('Anfang',g=>mm(g.map(p=>p.anf.leben))),
  reihe('Ende',g=>mm(g.map(p=>p.ende.schluss.leben))),
  reihe('Ende in % vom Anfang',g=>mm(g.map(p=>p.ende.schluss.leben/p.anf.leben*100)))]);
tab('Eroberungen je 10 Runden (Sturm, Feld, Belagerung)',spalten,[
  reihe('größtes Reich, mit freien Orten',g=>mm(g.map(p=>p.w.bigAll))),
  reihe('größtes Reich, nur von Reichen',g=>mm(g.map(p=>p.w.bigR))),
  reihe('je lebendem Reich, mit freien',g=>mm(g.map(p=>p.w.mAll))),
  reihe('je lebendem Reich, nur von Reichen',g=>mm(g.map(p=>p.w.mR))),
  reihe('ganze Welt, nur von Reichen',g=>mm(g.map(p=>p.w.sumR))),
  reihe('Anteil davon nach Belagerung',g=>{const E=g.flatMap(p=>p.ev.filter(e=>erob(e)&&realm(e.v)));return pz(E.filter(e=>e.k==='B').length,E.length);}),
  reihe('im Frieden abgetreten je Partie',g=>mm(g.map(p=>p.ev.filter(e=>e.k==='V').length))),
  reihe('sonst übertragen je Partie (Erbe, Vasall …)',g=>mm(g.map(p=>p.ev.filter(e=>e.k==='U').length))),
  reihe('ohne Beobachter gewechselt je Partie (Aufstand, Krise …)',g=>mm(g.map(p=>p.ev.filter(e=>e.k==='S').length)))]);
// Rückeroberung: nur Eroberungen, nach denen noch 10 volle Runden gelaufen sind
function zurueck(g){let n=0,z=0,zk=0;for(const p of g)for(const e of p.ev)if(erob(e)&&realm(e.v)&&e.r<=p.ende.runden-10){n++;const b=p.ev.find(x=>x.p===e.p&&x.r>e.r&&x.r<=e.r+10&&x.a===e.v);if(b){z++;if(erob(b))zk++;}}return{n,z,zk};}
tab('Rückeroberung binnen 10 Runden (nur Orte von Reichen, mit vollem Beobachtungsfenster)',spalten,[
  reihe('zurück beim alten Besitzer',g=>{const q=zurueck(g);return pz(q.z,q.n);}),
  reihe('davon mit Waffen zurückgeholt',g=>{const q=zurueck(g);return pz(q.zk,q.n);})]);
const H=g=>g.flatMap(p=>p.ev.filter(e=>e.h));
const art=(g,fn)=>{const h=H(g);return pz(h.filter(e=>fn(e.h)).length,h.length);};
const schnitt=(h,fn)=>h.length?f1(h.reduce((s,e)=>s+fn(e.h),0)/h.length):'–';
tab('Fall des Hauptorts einer Region (Reich gegen Reich, Eroberung, Abtretung oder Übertragung)',spalten,[
  reihe('Fälle',g=>H(g).length),
  reihe('einziger Ort des Besitzers dort',g=>art(g,c=>!c.n&&!c.vor)),
  reihe('zuerst (andere stehen noch, keiner vorher)',g=>art(g,c=>c.n&&!c.vor)),
  reihe('mittendrin',g=>art(g,c=>c.n&&c.vor)),
  reihe('zuletzt (nur vorher andere)',g=>art(g,c=>!c.n&&c.vor)),
  reihe('in der Kernland-Region',g=>art(g,c=>c.kern)),
  reihe('stehende Orte je Fall, Mittel',g=>schnitt(H(g),c=>c.n)),
  reihe('– davon offen',g=>schnitt(H(g),c=>c.offen)),
  reihe('– davon ummauert/Stufe über 2',g=>schnitt(H(g),c=>c.mauer)),
  reihe('– davon Burg',g=>schnitt(H(g),c=>c.burg)),
  reihe('– davon mit eigenem Heer',g=>schnitt(H(g),c=>c.heer)),
  ['mit der Konzeptregel zusätzlich je Fall (sofort oder nach Frist, ohne Entsatz; Kernland ausgenommen)',EP.map(x=>schnitt(H(x.g),c=>c.kern?0:[0,c.offen,c.offen+c.mauer,c.offen+c.mauer+c.burg,c.offen+c.mauer+c.burg][x.e]))]]);
tab('Rundenrechenzeit (GitHub-Runner, ohne Bild, nicht iPad)',spalten,[
  reihe('Median je Partie, ms',g=>mm(g.map(p=>p.ende.ms.med))),
  reihe('langsamste Runde je Partie, ms',g=>mm(g.map(p=>p.ende.ms.max)))]);
tab('Auffälligkeiten',spalten,[
  reihe('laufende Kriege am Ende',g=>mm(g.map(p=>p.ende.schluss.kriege))),
  reihe('Kriege seit mind. 25 Runden am Ende',g=>mm(g.map(p=>p.ende.schluss.alt.length))),
  reihe('Reiche, die überleben und nie angreifen oder belagern',g=>mm(g.map(p=>p.ende.schluss.reiche.filter(r=>!p.ende.att[r[0]]&&!p.ende.belag[r[0]]).length))),
  reihe('Fehler in KI/Rundenrechnung',g=>g.reduce((s,p)=>s+p.ende.nfehler,0)),
  reihe('Konsolenmeldungen',g=>g.reduce((s,p)=>s+p.ende.meldungen.reduce((a,m)=>a+m[0],0),0))]);
const wer={};for(const x of EP)for(const p of x.g){const k=x.e+' '+p.w.big;wer[k]=(wer[k]||0)+1;}
console.log('\nWer ist am Ende am größten (Startepoche Reich Anzahl): '+EP.map(x=>N[x.e]+': '+Object.entries(wer).filter(([k])=>k.startsWith(x.e+' ')).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>k.slice(2)+' '+n).join(', ')).join(' | '));
const txt={};for(const p of G){for(const m of p.ende.meldungen){const k=m[1].replace(/\d+/g,'#').slice(0,200);txt[k]=(txt[k]||0)+m[0];}for(const m of p.ende.fehler){const k='FEHLER '+m.replace(/\d+/g,'#').slice(0,200);txt[k]=(txt[k]||0)+1;}}
console.log('\nMeldungen/Fehler:',Object.keys(txt).length?'':'keine');for(const[k,n]of Object.entries(txt).sort((a,b)=>b[1]-a[1]).slice(0,10))console.log(n+'x',k);
// lange Läufe
const La=G.filter(p=>p.modus==='lang').sort((a,b)=>a.saat-b.saat);
if(La.length){console.log('\n### Lange Läufe (Start Antike), Stand je Epochenende und am Schluss: Runde / Orte / Anteil % / Regionen / lebende Reiche\n');
  for(const p of La){const s=p.ende.schluss;console.log(`- Saat ${p.saat}: `+p.ende.epEnden.map(z=>`${N[z.ep]} R${z.r} ${z.top.orte}/${f1(z.top.anteil)}/${z.top.reg}/${z.leben}`).join('; ')+`; Schluss ${N[s.ep]} R${s.r} ${s.top.f} ${s.top.orte}/${f1(s.top.anteil)}/${s.top.reg}/${s.leben}; höchster Anteil ${f1(Math.max(...p.z.map(z=>z.top.anteil)))} %; ms med ${p.ende.ms.med}`);}
  const ant=La.map(p=>Math.max(...p.z.map(z=>z.top.anteil)));console.log(`\n${La.length} lange Läufe: über 35 %: ${ant.filter(v=>v>35).length}, über 50 %: ${ant.filter(v=>v>50).length}`);}
const offen=Object.values(P).filter(p=>!p.ende);if(offen.length)console.log('Unvollständig:',offen.length);
