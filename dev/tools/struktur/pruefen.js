// Strukturwächter: misst die Ordnung im Code und lässt sie nicht schlechter werden.  node dev/tools/struktur/pruefen.js [--stand] [--lang]
//   ohne Schalter: Vergleich mit struktur_stand.json, Ende 1, wenn etwas über die Grenze steigt. --stand: heutigen Wert als neue Grenze merken (nur nach unten, --erzwingen auch nach oben, mit Grund im Commit). --lang: Einzelheiten
const fs=require('fs'),path=require('path'),z=require('zlib'),D=path.join(__dirname,'../..'),S=D+'/src',ST=__dirname+'/struktur_stand.json',W=process.argv.slice(2);
const les=k=>fs.readFileSync(S+'/'+k+'.teile','utf8').split('\n').filter(x=>x&&x[0]!=='#'),L=[...new Set([...les('imperium'),...les('schlacht')])],T=L.map(f=>({f,t:fs.readFileSync(S+'/'+f,'utf8')}));
const js=T.filter(x=>/\.js$/.test(x.f)&&!/daten_|fremd/.test(x.f)),alles=les('imperium').map(f=>fs.readFileSync(S+'/'+f,'utf8')).join(''),J=js.map(x=>x.t).join('\n');
const def={};for(const x of js)for(const m of x.t.matchAll(/(?:^|[;}\s])function ([\w$]+)\s*\(/g))(def[m[1]]=def[m[1]]||[]).push(x.f);
const erw={};for(const x of js)for(const m of x.t.matchAll(/(?:^|[;{}\s])([\w$]+)\s*=\s*(?:async )?function\s*\(/g))if(def[m[1]])(erw[m[1]]=erw[m[1]]||[]).push(x.f);
const wort={};for(const m of alles.matchAll(/[A-Za-z_$][\w$]*/g))wort[m[0]]=(wort[m[0]]||0)+1;
const tot=Object.keys(def).filter(k=>wort[k]===1),spiel=x=>/^spiel\//.test(x);
const dop=Object.entries(def).filter(([k,F])=>F.filter(spiel).length>1&&new Set(F.filter(spiel)).size>1);
const gross=js.filter(x=>x.t.length>90000).sort((a,b)=>b.t.length-a.t.length),lang=js.reduce((n,x)=>n+x.t.split('\n').filter(l=>l.length>500).length,0);
const M={spiel_mb:+(Buffer.byteLength(alles)/1e6).toFixed(2),spiel_gepackt_mb:+(z.gzipSync(alles).length/1e6).toFixed(2),teile_ueber_90kb:gross.length,groesster_teil_kb:Math.round((gross[0]||{t:''}).t.length/1000),zeilen_ueber_500:lang,erweiterungen:Object.values(erw).reduce((n,x)=>n+x.length,0),laengste_kette:Math.max(0,...Object.values(erw).map(x=>x.length)),unbenutzte_funktionen:tot.length};
const SPIEL={spiel_mb:.15,spiel_gepackt_mb:.06,zeilen_ueber_500:10};   // so viel darf eine Version wachsen, ohne dass es auffällt
let alt={};try{alt=JSON.parse(fs.readFileSync(ST,'utf8'));}catch(e){}
let rot=0;for(const k in M){const a=alt[k],g=a==null?null:a+(SPIEL[k]||0),s=a==null?'neu':M[k]>g+1e-9?'SCHLECHTER':M[k]<a?'besser':'gleich';if(s==='SCHLECHTER')rot++;console.log(`${s.padEnd(10)} ${k.padEnd(22)} ${M[k]}${a==null?'':'   Grenze '+a}`);}
if(W.includes('--lang')){console.log('\nGrößte Teile:',gross.slice(0,12).map(x=>`${x.f} ${Math.round(x.t.length/1000)} KB`).join(', '));console.log('\nLängste Ketten:',Object.entries(erw).sort((a,b)=>b[1].length-a[1].length).slice(0,15).map(([k,v])=>`${k} ${v.length}`).join(', '));console.log('\nIn mehreren Teilen definiert (prüfen, kann lokal sein):',dop.slice(0,30).map(x=>x[0]).join(', '));console.log('\nUnbenutzt (nur an ihrer Definition genannt):',tot.map(k=>k+' '+def[k][0]).join(', '));}
if(W.includes('--stand')){const n={};for(const k in M)n[k]=alt[k]==null||W.includes('--erzwingen')?M[k]:Math.min(alt[k],M[k]);fs.writeFileSync(ST,JSON.stringify(n,null,1)+'\n');console.log('Stand gemerkt');}
console.log(rot?`STRUKTUR ${rot} Werte schlechter`:'STRUKTUR ok');process.exit(rot&&!W.includes('--stand')?1:0);
