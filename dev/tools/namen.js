// doppelte oberste Namen über alle Skriptblöcke
const t=require('fs').readFileSync(process.argv[2],'utf8');const s=[...t.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n');try{new (require('vm').Script)(s);console.log('Namen ok');}catch(e){console.log(e.stack.split('\n').slice(0,2).join(' ').slice(0,300));}
