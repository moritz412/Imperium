// node -r ./cloud.js truppenrollen_t.js [port] – Schere, Stein, Papier: prüft die Zielkorridore aus dev/docs/rollen.md (Messung mit rollen_mess.js, fester Zufall, je Fall N=8).
// EP=0,4 begrenzt die Epochen. Kleine Stichprobe: Die Grenzen sind darum weiter als die Ziele im Papier.
const {spawn}=require('child_process'),{auswerten}=require('./rollen_mess.js');
const PORT=process.argv[2]||process.env.PORT||'8772',EPS=(process.env.EP||'0,1,2,3,4').split(',').map(Number);
// [Satz, Fall, Epochen, Sieg der ersten Truppe von…bis in %, höchstens so viele Sekunden Nahkampf bis zum Bruch]
const ALLE=[0,1,2,3,4],ALT=[0,1,2,3];
const Z=[
  ['matrix','leicht-geschuetz',ALLE,75,100,6],['matrix','schwer-geschuetz',ALLE,90,100,6],
  ['matrix','schwert-geschuetz',ALLE,90,100,12],['matrix','speer-geschuetz',ALLE,75,100,12],
  ['matrix','speer-schwer',ALLE,90,100],['matrix','speer-leicht',ALLE,75,100],
  ['matrix','schuetz-schwer',ALT,0,20],['matrix','schwert-speer',ALT,70,100],
  ['sturm','schwer-speer-front',ALLE,0,15],['sturm','schwer-speer-ruecken',ALLE,75,100],
  ['sturm','schwer-schwert-flanke',ALLE,75,100],['sturm','leicht-speer-front',ALLE,0,25],
];
const faelle=Z.flatMap(z=>z[2].filter(e=>EPS.includes(e)).map(e=>`${z[0]} e${e} ${z[1]}`));
const p=spawn(process.execPath,[...process.execArgv,__dirname+'/rollen_mess.js',PORT],{env:Object.assign({},process.env,{SATZ:'matrix,sturm',EP:EPS.join(','),N:'8',SEITEN:process.env.SEITEN||'3',NUR:faelle.join(',')}),cwd:__dirname});
let aus='';p.stdout.on('data',d=>aus+=d);p.stderr.on('data',d=>aus+=d);
p.on('close',()=>{
  const R=aus.split('\n').filter(z=>z.startsWith('R {')).map(z=>JSON.parse(z.slice(2))),log=console.log;console.log=()=>0;const G=auswerten(R);console.log=log;
  let schlecht=0;const ok=(n,c,i)=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+'  '+i);};
  for(const[satz,k,eps,von,bis,nah]of Z)for(const e of eps.filter(e=>EPS.includes(e))){const q=G[satz+'|'+e+'|'+k];if(!q||q.n<6){ok(`${satz} e${e} ${k}`,false,'zu wenige Läufe: '+(q?q.n:0));continue;}
    const a=Math.round(100*q.a);ok(`${satz} e${e} ${k}: ${von}–${bis} %${nah?', Nahkampf ≤ '+nah+' s':''}`,a>=von&&a<=bis&&(!nah||q.nah!=null&&q.nah<=nah),`Sieg ${a} %${nah?', '+(q.nah==null?'-':q.nah.toFixed(1))+' s':''}, n=${q.n}`);}
  if(!R.length)console.log(aus.slice(-800));
  console.log(schlecht?'FEHLER '+schlecht:'ALLES OK');process.exit(schlecht?1:0);});
