// Sammelt alle Sprecherzeilen (Schlüssel → Text, Rolle, Quelle) aus dem laufenden Spiel und gleicht sie mit den Clips in audio/x_*.json ab.
// Aufruf (Server aus der Repo-Wurzel, Port 8772): cd dev/tests; node -r ./cloud.js ../tools/sprecher_liste.js → dev/pc/sprecher/zeilen.json und offen.json
const path=require('path'),fs=require('fs'),D=path.join(__dirname,'..'),{chromium}=require(path.join(D,'tests/node_modules/playwright'));
const PORT=process.env.PORT||8772,A=path.join(D,'../audio'),clips=new Map();
for(const f of fs.readdirSync(A))if(/^x_.*\.json$/.test(f)){let j;try{j=JSON.parse(fs.readFileSync(path.join(A,f),'utf8'));}catch(e){continue;}const o=j.clips||j;for(const k of Object.keys(o)){const s=JSON.stringify(o[k]);if(s.length>400||/data:audio/.test(s.slice(0,60)))clips.set(k,f.replace('.json',''));}}
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(300000);await p.route(/fonts\.g/,r=>r.abort());await p.route(/\/imperium\.html$/,r=>r.fulfill({body:fs.readFileSync(path.join(D,'imperium.html')),contentType:'text/html; charset=utf-8'}));
await p.goto(`http://localhost:${PORT}/imperium.html`);await p.waitForFunction(()=>typeof SCEN!=='undefined'&&typeof STORY!=='undefined'&&document.getElementById('loading').hidden,null,{polling:1000});
const Z=await p.evaluate(()=>{const o=[],w=(id,text,q)=>{if(id&&text)o.push({id,text:String(text).replace(/<[^>]+>/g,'').trim(),quelle:q});};
 const kap=(sid,C,q)=>{if(!C||!C.steps)return;const t=x=>x&&(x.vo||x.txt)||'';w(sid+'_intro',t(C)+' '+t(C.steps[0]),q);C.steps.forEach((st,i)=>{if(st.ki===0){if(st.vkey)w(st.vkey,t(st),q);}else w(sid+'_k'+(st.ki||i+1),t(st),q);});if(C.end)w(sid+'_ende',t(C.end),q);};
 for(const k in SCEN){const s=SCEN[k];kap(k,s.steps?s:(s.story||s.ch||s.st||Object.values(s).find(x=>x&&x.steps)),'SCEN.'+k);}
 for(const pid in STORY)for(const e in STORY[pid])kap(stPack(pid,e),STORY[pid][e],`STORY.${pid}.${e}`);
 for(const k in GEN_VO)w('gen_'+k,GEN_VO[k],'GEN_VO');for(const k in SCEN)w('chronik_'+k,chronTxt(k),'CHRON_TXT');for(const k in VK_KINO)(VK_KINO[k].keys||[]).forEach((x,i)=>i||w(x,VK_KINO[k].text,'VK_KINO.'+k));return o;});await b.close();
for(const f of fs.readdirSync(path.join(D,'pc')))if(/tts\.json$/.test(f))for(const s of JSON.parse(fs.readFileSync(path.join(D,'pc',f),'utf8')).saetze||[])Z.push({id:s.id,text:s.text,quelle:'dev/pc/'+f});
const M=new Map();for(const z of Z)if(!M.has(z.id)||/^dev\/pc/.test(z.quelle)&&!M.get(z.id).text)M.set(z.id,z);
const L=[...M.values()].map(z=>{const r=z.id.match(/^rat_([a-z]+)_/),n=z.text.split(/\s+/).length;return{id:z.id,rolle:r?(r[1]==='gov'?'statthalter':r[1]):'erzaehler',paket:clips.get(z.id)||null,woerter:n,text:z.text,quelle:z.quelle};});
const ohne=[...clips.keys()].filter(k=>!M.has(k)).map(k=>({id:k,paket:clips.get(k)})),neu=L.filter(z=>!z.paket&&!/_k1$/.test(z.id)).map(z=>z.id),lang=L.filter(z=>z.woerter>(/_intro$/.test(z.id)?45:z.rolle==='erzaehler'?30:12)).length;
const O=path.join(D,'pc/sprecher');fs.writeFileSync(O+'/zeilen.json',JSON.stringify(L,null,1));fs.writeFileSync(O+'/offen.json',JSON.stringify({clipOhneText:ohne,textOhneClip:neu},null,1));
console.log(JSON.stringify({clips:clips.size,zeilen:L.length,mitClip:L.length-neu.length,clipOhneText:ohne.length,textOhneClip:neu.length,ueberRichtlaenge:lang}));console.log('ohne Text:',JSON.stringify(ohne.reduce((a,x)=>(a[x.paket]=(a[x.paket]||0)+1,a),{})).slice(0,500));console.log('ohne Clip:',neu.slice(0,40).join(' '));})();
