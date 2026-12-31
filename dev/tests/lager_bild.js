// Bilder der Feldlager und Schanzen. node -r ./cloud.js lager_bild.js   -> /tmp/bild_<typ>_{a,b,c}.png (Spielhöhe, nah, Ecke)
// TYPEN=castrum,… (dazu "stuecke" = alle neun Schanzen, "hang" = im Hügelland), VOR=vor setzt ein Kürzel vor den Namen.
const {chromium}=require('playwright');const PORT=process.argv[2]||process.env.PORT||'8772';
const TYPEN=(process.env.TYPEN||'castrum,wagenburg,hussiten,palisade,jurten,schanze,redoute,asien,stuecke,hang').split(',').filter(Boolean),VOR=process.env.VOR||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(400000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|404/.test(m.text()))errs.push(m.text().slice(0,300));});
 const lade=async q=>{await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=mittel&klima=gemaessigt${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{polling:500});await p.waitForTimeout(2000);
   await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});};
 const bild=async(n,k)=>{await p.evaluate(k=>SCHLACHT.kamera(...k),k);await p.waitForTimeout(3000);await p.screenshot({path:`/tmp/bild_${VOR}${n}.png`,timeout:150000});};
 const stellen=()=>p.evaluate(()=>{const S=SCHLACHT;for(const u of S.units)S.versetzen(u.i,180-u.i*4,u.side?60:-130);['graben','pfaehle','verhau','wagen','korb','reiter','schanze','flesche','redoute'].forEach((a,i)=>S._fwPlatz(a,-48+(i%5)*24,i<5?-18:-42,0));});
 for(const t of TYPEN){
  if(t==='stuecke'||t==='hang'){
   await lade(t==='hang'?'&gel=rough&saat=4&fw=0':'&gel=plain&saat=5&fw=0');await stellen();
   await bild(t+'_a',[0,.75,86,0,-30]);await bild(t+'_b',[.6,.48,36,20,-40]);await bild(t+'_c',[-.9,.4,30,-50,-18]);continue;}
  const art=t.replace('nebel_','');await lade(`&gel=plain&saat=5&lager=1,,${art==='hussiten'?'wagenburg':art}${art!==t?'&wetter=nebel':''}`);
  if(t==='hussiten')await p.evaluate(()=>{const S=SCHLACHT;for(const u of S._figuren.U)if(u.side===1&&u.ein)u.ein.epoche=2;S.feldwerk.bild.neu();});
  const L=await p.evaluate(()=>SCHLACHT.feldwerk.lage);
  await bild(t+'_a',[0,.72,118,0,(L.z0+L.z1)/2]);
  await bild(t+'_b',[.7,.5,46,18,L.z0+24]);
  await bild(t+'_c',[-.75,.42,32,L.x0+10,L.z0+6]);
  console.log(t,JSON.stringify(await p.evaluate(()=>SCHLACHT.feldwerk.bild.stand())));}
 console.log('Fehler',errs.length,errs.slice(0,5));await b.close();})();
