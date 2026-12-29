// Gemeinsames für blickfeld_mess.js und blickfeld_t.js: Szenen, Kameras, feststehendes Bild (gleiche Saat, gleicher Zeitpunkt)
const PORT=process.env.PORT||8772;
const SZENEN={
  feld:{q:'gel=plain&klima=gemaessigt&saat=5',gefecht:'gross',sim:45},
  sturm:{q:'gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&orte=1&saat=5',sim:60},
  burg:{q:'burg=2&saat=5',sim:45},
};
/* volle Heere: je Seite 10 Einheiten zu 60 Mann (1200 Plätze) */
function GROSS_GEFECHT(){
  const E=[],reihe=(s,L,z)=>L.forEach(([rolle,variante,x,dz,volk,kultur])=>E.push(Object.assign({s,rolle,x,z:(s?1:-1)*(z+(dz||0)),volk,kultur,epoche:0},variante?{variante}:{})));
  reihe(0,[['sword',0,45],['sword',0,15],['sword',0,-15],['sword',0,-45],['spear',0,30,14],['spear',0,-30,14],['missile',0,0,-20],['cav',0,72,6],['cav',0,-72,6],['cav',0,0,26]].map(([r,v,x,d])=>[r,v,x,d,'rom','latein']),52);
  reihe(1,[['sword',0,45,0,'karthago','keltisch'],['spear','libyer',15,0,'karthago','punisch'],['sword','scutar',-15,0,'karthago','iberisch'],['sword',0,-45,0,'karthago','keltisch'],['spear','libyer',30,14,'karthago','punisch'],['spear','libyer',-30,14,'karthago','punisch'],['missile','balear',0,-20,'karthago','iberisch'],['cav','elef',72,6,'karthago','punisch'],['cav','numid',-72,6,'karthago','punisch'],['cav',0,0,26,'karthago','keltisch']],52);
  return{id:'blickgross',n:'Große Feldschlacht',seiten:['Rom','Karthago'],text:'',einheiten:E};
}
/* Zufall vor dem Laden festlegen, damit zwei Seiten dasselbe Bild liefern; rAF anhalten: gezeichnet wird nur von Hand */
function VORAB(){let a=12345;window.__zufall=()=>{a=12345;};Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
async function lade(b,name,stufe,seite='schlacht_spiel.html',W=1194,HOEHE=834){
  const S=SZENEN[name],p=await b.newPage({viewport:{width:W,height:HOEHE}});p.setDefaultTimeout(900000);const err=[];p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.addInitScript(VORAB);
  await p.goto(`http://localhost:${PORT}/dev/proto/${seite}?g=${stufe}&${S.q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:900000});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});await p.waitForTimeout(1500);
  if(S.gefecht)await p.evaluate(g=>SCHLACHT.gefecht(g),GROSS_GEFECHT());
  await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});
  await p.evaluate(sim=>{const S=SCHLACHT;S.kiSeiten(true,true);S.start();for(let t=0;t<sim;t++)S.rechne(1,1/20);S.pause(true);window.__T=1e7;S.schleife(__T);S.schleife(__T);},S.sim);
  p.fehler=err;return p;
}
/* vier Messkameras rund um das Geschehen; [az, el, Abstand, x, z] */
const kameras=p=>p.evaluate(()=>{const F=SCHLACHT._figuren;let x=0,z=0,n=0;for(let i=0;i<F.NA;i++){if(F.sSt[i]>2||F.U[F.sUnit[i]].vers)continue;if(F.sSt[i]===2){x+=F.sX[i]*6;z+=F.sZ[i]*6;n+=6;}else{x+=F.sX[i];z+=F.sZ[i];n++;}}x/=n||1;z/=n||1;
  return{uebersicht:[.0,.95,230,0,0],spiel:[.5,.62,75,x,z],nah:[1.2,.3,18,x,z],rand:[-1.5708,.36,60,190,0]};});
/* Kamera setzen, feststehendes Bild zeichnen (zweimal: Wasserspiegel nur jedes zweite Bild) */
const stelle=(p,k)=>p.evaluate(k=>{const S=SCHLACHT;S.kamera(...k);S.lodUpdate(true);for(let i=0;i<4;i++)S.schleife(__T);},k);
module.exports={SZENEN,GROSS_GEFECHT,lade,kameras,stelle,PORT};
