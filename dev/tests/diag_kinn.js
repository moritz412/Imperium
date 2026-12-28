const {chromium}=require('playwright'),fs=require('fs');const PORT=process.env.PORT||8772;
const V={a_normal:[],b_nurfarbe:[["diffuseColor.rgb=bc;gGlut","diffuseColor.rgb=pow(texture2D(tA,vU2).rgb,vec3(2.2));gGlut"]],c_ohnenormal:[["if(lt>1e-20&&lb>1e-20)normal=","if(false)normal="],["if(gRel>0.0){vec3 r1","if(false){vec3 r1"],["if(gStoff>.01){float hx","if(false){float hx"]],
 d_ohneschatten:[["m.castShadow=st<1","m.castShadow=false"]],e_ohnestoppel:[["o.mensch&&!o.glatt?","false?"]],f_ohnegesicht:[["rp.y+=kw*","rp.y+=0.*kw*"],["rp.z+=kw*","rp.z+=0.*kw*"]]};
(async()=>{const b=await chromium.launch();for(const n in V){const p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:2});p.setDefaultTimeout(600000);
 await p.route(/schlacht_spiel\.html/,r=>{let h=fs.readFileSync(__dirname+'/../proto/schlacht_spiel.html','utf8');for(const[x,y]of V[n]){console.log(n,'Treffer',h.split(x).length-1);h=h.split(x).join(y);}r.fulfill({body:h,contentType:'text/html; charset=utf-8'});});
 p.on('pageerror',e=>console.log('FEHLER',e.message));await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?besuch=rom&stand=gross&g=hoch`);
 await p.waitForFunction(()=>window.STADTBESUCH&&document.getElementById('lade').style.display==='none',null,{polling:1000});
 await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n<9?requestAnimationFrame(f):r();requestAnimationFrame(f);}));
 await p.screenshot({path:`/tmp/bild_kinn_${n}.png`,clip:{x:0,y:440,width:400,height:200},timeout:180000});await p.screenshot({path:`/tmp/bild_kinnr_${n}.png`,clip:{x:640,y:470,width:320,height:200},timeout:180000});console.log('Bild',n);await p.close();}
 await b.close();})();
