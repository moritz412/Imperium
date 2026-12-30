// Grafikprogramme übersetzen in jedem Wetter (30.12.: Nebel ergab „g--0.025“, Boden und Truppen fehlten).
// node -r ./cloud.js shader_t.js [html]   Bilder /tmp/bild_shader_<g>_<wetter>.png   Umgebung: G=hoch W=nebel,klar Q="&hdr=0" (einfacher Lichtweg, auf den „Hoch“ mitten im Kampf zurückfällt)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const FILE=process.argv[2]||path.join(__dirname,'../proto/schlacht_spiel.html'),PORT=process.env.PORT||8772;let fail=0;
(async()=>{const b=await chromium.launch();for(const g of(process.env.G||'hoch,mittel,niedrig').split(','))for(const w of(process.env.W||'nebel,klar,regen,schnee,hitze').split(',')){
  const p=await b.newPage({viewport:{width:900,height:620}}),err=[];p.setDefaultTimeout(300000);p.on('pageerror',e=>err.push(e.message.slice(0,200)));p.on('console',m=>{if(/shader|WebGLProgram/i.test(m.text())&&m.type()==='error')err.push(m.text().slice(0,330));});
  await p.route(/schlacht_spiel\.html/,r=>r.fulfill({body:fs.readFileSync(FILE),contentType:'text/html; charset=utf-8'}));
  try{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${g}${w==='klar'?'':'&wetter='+w}${process.env.Q||""}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.waitForTimeout(4000);await p.screenshot({path:`/tmp/bild_shader_${g}_${w}.png`,timeout:120000});}catch(e){err.push('ABBRUCH '+e.message.slice(0,150));}
  if(err.length)fail++;console.log((err.length?'FAIL ':'PASS ')+g+' '+w+(err.length?`  ${err.length}× `+err[0]:''));await p.close();}
await b.close();process.exit(fail?1:0);})();
