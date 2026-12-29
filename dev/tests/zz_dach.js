const {chromium}=require('playwright');const fs=require('fs');
let s=fs.readFileSync(__dirname+'/feuerpfeil_t.js','utf8');
// nur der Dächer-Fall, zehn Saaten
const a=s.indexOf("// Dächer"),b=s.indexOf("// Holztor mit zwei"),kopf=s.slice(0,s.indexOf("if(MODUS==='mess')"));
let block=s.slice(a,b).replace('H.neu(8)','H.neu(z)').replace('evaluate(()=>{','evaluate(z=>{').replace('fz:S.units[1].fZ};});','fz:S.units[1].fZ};},z);').replace("ok('Dächer in der Stadt fangen Feuer',r.dach>0,r);","console.log('DACH',z,JSON.stringify(r));");
fs.writeFileSync(__dirname+'/zz_dach_lauf.js',kopf+"if(process.env.HTML){const np=b.newPage.bind(b);b.newPage=async x=>{const p=await np(x);await p.route(/schlacht_spiel\\.html/,r=>r.fulfill({path:process.env.HTML,contentType:'text/html'}));return p;};}\nconst p=await seite(STURM,S0);let r;for(const z of[8,1,2,3,4,5,6,7,9,10]){\n"+block+"}await b.close();})();");
require('./zz_dach_lauf.js');
