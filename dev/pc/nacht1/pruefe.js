// Prüft nacht1/items.json und nacht2/items.json: Schlüssel, Doppelte, Saaten, Format, Prompt-Länge, verbotene Wörter.
// Aufruf aus der Repo-Wurzel: node dev/pc/nacht1/pruefe.js   (Ende mit Code 1 bei Fehlern)
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../../..');
const HTML=fs.readFileSync(path.join(R,'dev/imperium.html'),'utf8');
// vorhandene Bilder: alle Paketschlüssel in img/*.json mit Pixelgröße aus dem WebP-Kopf, dazu img/*.webp
function groesse(b){const t=b.toString('ascii',12,16);
  if(t==='VP8 ')return[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
  if(t==='VP8L'){const n=b.readUInt32LE(21);return[(n&0x3fff)+1,((n>>14)&0x3fff)+1];}
  if(t==='VP8X')return[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];return null;}
const DA=new Map();
for(const f of fs.readdirSync(path.join(R,'img'))){
  if(f.endsWith('.webp'))DA.set(f.slice(0,-5),groesse(fs.readFileSync(path.join(R,'img',f))));
  else if(f.endsWith('.json'))for(const[k,v]of Object.entries(JSON.parse(fs.readFileSync(path.join(R,'img',f),'utf8'))))
    if(typeof v==='string'&&v.startsWith('data:image/webp'))DA.set(k,groesse(Buffer.from(v.slice(v.indexOf(',')+1),'base64')));}
// neue Schlüssel: nur diese Muster sind erlaubt (Einbau braucht IMGLIB bzw. Code, siehe liste.md)
const SYS=(HTML.match(/const SYS_KEYS=\[([^\]]*)\]/)||[,''])[1];
const RUHM=new Set([...HTML.matchAll(/\{id:'([a-z]+)',n:'[^']*',art:'(?:feld|halten|sturm|burg)'/g)].map(x=>x[1]));
const DOCK=fs.readFileSync(path.join(R,'dev/docs/bilder_krise.md'),'utf8');
function neu(k){let x;
  if((x=k.match(/^(fam_[a-z]+)_a1$/)))return SYS.includes(`"${x[1]}"`);
  if(/^start_[6-9]$/.test(k)||/^hof_szene_a[1-4]$/.test(k))return true;
  if((x=k.match(/^ev_([a-z]+)_(china|indien)_a1$/)))return DA.has(`ev_${x[1]}_a1`);
  if((x=k.match(/^((?:kr|ke)_[a-z_]+)_[amnx]1$/)))return DOCK.includes('`'+x[1]+'`');
  if((x=k.match(/^ruhm_([a-z]+)_x1$/)))return RUHM.has(x[1]);
  return/^amb_(wahl|bauen|werke|haefen|grenze|wertung)_[amn]1$/.test(k);}
// verbotene Wörter: immer (Marken, andere Spiele, belastete Zeichen, lebende Personen, Zerstörung heiliger Stätten, Blut)
const NIE=/\b(swastika|nazi|hakenkreuz|confederate|ss runes|total war|rome ii|assassin'?s|playmobil|lego|disney|coca.?cola|trump|putin|pope francis|blood|gore|corpses?|beheading|severed|ruined (temple|mosque|church)|burning (temple|mosque|church)|child soldier)\b/i;
// nur in Antike-Motiven (_a1/_a2, hof_szene, start_6, Antike-Schlachten): späteres Zeug
const SPAET=/\b(church|cathedral|gothic|baroque|renaissance|timber[- ]framed|half[- ]timbered|domes?|minarets?|mosque|cross(es)?|crown(s|ed)?(?! princes?)|ermine|cannons?|muskets?|gunpowder|airplane|flags?|glass windows?|monks?|castle|battlements)\b/i;
// Negationen im Motiv erzeugen bei FLUX oft genau das Genannte
const NEG=/\b(no|without|not)\b/i;
let fehler=0,warn=0;const F=(f,t)=>{fehler++;console.log('FEHLER',f,t);},W=(f,t)=>{warn++;console.log('Hinweis',f,t);};
const namen=new Set(),saat=new Set(),prompts=new Map(),stamm={};let n=0;
for(const job of['nacht1','nacht2']){const L=JSON.parse(fs.readFileSync(path.join(__dirname,'..',job,'items.json'),'utf8'));console.log(job+':',L.length,'Bilder');
  for(const x of L){n++;const id=`${job}/${x.f}`,m=x.f&&x.f.match(/^(.+)_([ab])$/);
    if(!m||!x.p||!x.r||!x.g||!Number.isInteger(x.seed)){F(id,'Felder f,p,r,g,seed unvollständig');continue;}
    const k=m[1];(stamm[k]=stamm[k]||[]).push(m[2]+':'+job);
    if(namen.has(x.f))F(id,'Name doppelt');namen.add(x.f);
    if(saat.has(x.seed))W(id,'Saat '+x.seed+' doppelt');saat.add(x.seed);
    if(!['16:9','3:4','1:1'].includes(x.r))F(id,'Format '+x.r);
    if(!DA.has(k)&&!neu(k))F(id,'Schlüssel unbekannt');
    const g=DA.get(k);if(g){const q=g[0]/g[1],r=q>1.4?'16:9':q<.9?'3:4':'1:1';if(r!==x.r)F(id,`Format ${x.r}, vorhandenes Bild ist ${g[0]}x${g[1]}`);}
    const motiv=x.p.split(' Oil painting in the style')[0],w=x.p.split(/\s+/).length;
    if(w>150||x.p.length>1000)F(id,`Prompt zu lang (${w} Wörter, ${x.p.length} Zeichen)`);if(motiv.split(/\s+/).length<8)F(id,'Motiv zu kurz');
    if(!/no text, no lettering/.test(x.p))F(id,'Stilsatz fehlt');
    let v;if((v=motiv.match(NIE)))F(id,'verbotenes Wort: '+v[0]);
    if((/_a[12]$/.test(k)||/^(hof_szene|start_6|ruhm_(gaugamela|handan|syrakus))/.test(k))&&(v=motiv.match(SPAET)))F(id,'in der Antike verboten: '+v[0]);
    if((v=motiv.match(NEG)))F(id,'Verneinung im Motiv: '+v[0]);
    const alt=prompts.get(x.p);if(alt&&alt!==k)F(id,'gleicher Prompt wie '+alt);prompts.set(x.p,k);}}
for(const[k,v]of Object.entries(stamm))if(v.length!==2||v[0][0]===v[1][0]||v[0].slice(2)!==v[1].slice(2))F(k,'nicht genau zwei Saaten im selben Auftrag: '+v.join(' '));
console.log(`${n} Bilder, ${Object.keys(stamm).length} Motive, ${fehler} Fehler, ${warn} Hinweise`);process.exit(fehler?1:0);
