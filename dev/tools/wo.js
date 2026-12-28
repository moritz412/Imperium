// Findet, wo etwas steht, ohne ganze Dateien zu lesen (spart Token).  node dev/tools/wo.js name [name2 …]   Definition, spätere Erweiterungen und Aufrufe je Datei
//   node dev/tools/wo.js -z name     ganze Funktion ausgeben (alle Fassungen, höchstens 6.000 Zeichen je Fassung)      node dev/tools/wo.js -t Text   Volltext mit kurzem Umfeld
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'../src');const A=process.argv.slice(2),M=A[0]&&A[0][0]==='-'?A.shift():'';
const L=[...new Set(['imperium','schlacht'].flatMap(k=>fs.readFileSync(S+'/'+k+'.teile','utf8').split('\n').filter(x=>x&&x[0]!=='#')))];
const D=L.map(f=>({f,t:fs.readFileSync(S+'/'+f,'utf8')})),zl=(t,i)=>t.slice(0,i).split('\n').length;
function block(t,i){let d=0,q=null,j=t.indexOf('{',i);if(j<0)return t.slice(i,i+300);for(;j<t.length&&j-i<6000;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c===q)q=null;continue;}if(c==='"'||c==="'"||c==='`'){q=c;continue;}if(c==='{')d++;else if(c==='}'&&--d===0)return t.slice(i,j+1);}return t.slice(i,i+6000)+' …';}
for(const n of A){const e=n.replace(/[.*+?^${}()|[\]\\$]/g,'\\$&');
  if(M==='-t'){let k=0;for(const{f,t}of D){for(let i=-1;(i=t.indexOf(n,i+1))>=0&&k<40;k++)console.log(`${f}:${zl(t,i)}  …${t.slice(Math.max(0,i-60),i+n.length+90).replace(/\n/g,' ')}…`);}if(!k)console.log(n,'nicht gefunden');continue;}
  const def=new RegExp(`(?:async )?function ${e}\\s*\\(|(?:const|let|var) ${e}\\s*=|(?:const|let|var) [^\\n;]{0,400}?,\\s*${e}\\s*=|\\b${e}\\s*=\\s*(?:async )?function`,'g'),auf=new RegExp(`\\b${e}\\b`,'g');
  console.log('== '+n);let nr=0;for(const{f,t}of D){let c=(t.match(auf)||[]).length;const Z=[...t.matchAll(def)];
    for(const m of Z){const i=m.index+m[0].search(/\S/),z=zl(t,i);nr++;console.log(`${/^\S+\s*=/.test(m[0].trim())&&!/^(const|let|var)/.test(m[0].trim())?'ERWEITERT ':nr===1?'definiert':'weitere Fassung'}  ${f}:${z}`+(M==='-z'?'\n'+block(t,i):'  '+t.slice(i,i+110).replace(/\n/g,' ')));}c-=Z.length;if(c>0&&M!=='-z')console.log(`  verwendet ${f} ${c}×`);}}
