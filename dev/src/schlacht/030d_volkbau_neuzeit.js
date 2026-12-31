/* ====================================================================================================
   Frankreich und England in Früher Neuzeit (ep 3) und zur Zeit Napoleons (ep 4), 31.12.
   Häuser auf denselben Grundflächen wie HAUSNZ (NZL), große Bauten auf denen der Wahrzeichen (NZG). Werkzeug und Mittelalter: 030c.
   Frankreich: Kalkstein mit hohen Fenstern und steilem Schiefer, später Mansarden über Putzfassaden. England: Backstein mit Schornsteingruppen, später georgianische Reihenhäuser.
   ==================================================================================================== */
const VOLKNZ=(()=>{
/* Kegelstumpf eines Daches: Rechteck w0×d0 in Höhe y0 zu w1×d1 in y1 */
function stumpf(w0,d0,y0,w1,d1,y1,col){const{K}=VOLKBAU.werkzeug(),{q4,mal}=K,e=(w,d,y)=>[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]],a=e(w0,d0,y0),b=e(w1,d1,y1);
  for(let i=0;i<4;i++){const j=(i+1)%4,l=Math.hypot(a[j][0]-a[i][0],a[j][2]-a[i][2]),h=Math.hypot(b[i][0]-a[i][0],b[i][1]-a[i][1],b[i][2]-a[i][2]);q4('ziegel',a[i],a[j],b[j],b[i],[[0,0],[l/2.1,0],[l/2.1,h/1.14],[0,h/1.14]],mal(col,[1,.94,.9,.96][i]),[.88,.88,1.04,1.04]);}}
/* Französisches Stadthaus mit Mansarde: Putz über Steinsockel, hohe Fenster mit Läden, Gaubenreihe */
function mansarde(w,d,o){const P=VOLKBAU.werkzeug(),{K,W1,STEIN,HELL,EISEN,f,seiten,sockel,tuer,fen,reihe,walm,kamin,gaube}=P,{kasten,mal}=K,det=K.DET,ge=o.ge,eg=3.1,og=2.8,H=eg+og*ge;sockel(w,d,.4);
  seiten(w,d,(i,L)=>{f('stein',0,0,L,eg,0,mal(STEIN,1.04),[.75,.75,1,1]);f('putz',0,eg,L,H,0,W1,[.95,.95,.8,.8]);kasten('stein',-.06,eg-.1,0,L+.06,eg+.14,.12,HELL,'h');kasten('stein',-.1,H-.14,0,L+.1,H+.12,.26,HELL,'h');
    if(det<2){for(const e of[0,L])for(let y=eg+.2;y<H-.4;y+=.6)kasten('stein',e?e-.42:-.03,y,0,e?e+.03:.42,y+.44,.04,HELL,'h');}
    for(let g=0;g<ge;g++)if(i!==2||det<2)reihe(L,eg+og*g+.4,.85,1.85,1.75,'schiebe',o.laden);
    if(i===0){const n=Math.max(1,Math.floor((L-.7)/1.75)),gw=L/n;tuer(gw*.5-.6,1.2,2.6,o.tuer,HELL);for(let k=1;k<n;k++)fen(gw*(k+.5)-.5,.75,1.0,1.7,'bogen');
      if(o.balkon&&det<2){kasten('stein',.5,eg+.14,0,L-.5,eg+.3,.55,HELL,'h');for(let x=.55;x<L-.45;x+=det?.9:.28)kasten('holz',x,eg+.3,.47,x+.05,eg+1.15,.52,EISEN,'u');kasten('holz',.52,eg+1.12,.46,L-.52,eg+1.2,.54,EISEN);}}
    else if(i!==2)reihe(L,.95,.8,1.3,2.4,'schiebe');});
  const dc=o.dach,mh=2.25;stumpf(w+.34,d+.34,H+.1,w-1.3,d-1.3,H+mh,dc);walm(w-1.3,d-1.3,H+mh,1.1,mal(dc,1.12),'ziegel',.1);if(det<2)stumpf(w-1.14,d-1.14,H+mh-.06,w-1.3,d-1.3,H+mh+.08,mal(dc,.6));
  if(det<2)for(const s of[1,-1]){const n=Math.max(1,Math.floor((w-1.4)/1.8));for(let k=0;k<n;k++){const x=-(w-1.4)/2+(k+.5)*(w-1.4)/n;K.wo(0,0,0,s>0?0:Math.PI,()=>gaube(x,H+.3,d/2-.02,.95,1.3,dc,'stein',HELL));}}
  for(const s of[-1,1])kamin(s*(w/2-.55),-d*.14,H,H+mh+1.7,3,mal(STEIN,.96),'stein');}
/* Georgianisches Reihenhaus: glatte Backstein- oder Putzfront, weißer Sockel, Schiebefenster im strengen Raster, Attika, flaches Schieferdach */
function georgian(w,d,o){const P=VOLKBAU.werkzeug(),{K,W1,HELL,WEISS,EISEN,BACK,f,seiten,sockel,tuer,reihe,walm,kamin}=P,{kasten,mal,q4}=K,det=K.DET,ge=o.ge,eg=3.1,og=2.75,H=eg+og*ge,stuck=!!o.stuck,m=stuck?'putz':'ziegel',c=stuck?W1:o.col||BACK;sockel(w,d,.3);
  seiten(w,d,(i,L)=>{f('putz',0,0,L,eg,0,[1.1,1.1,1.06],[.8,.8,1,1]);f(m,0,eg,L,H+.75,0,c,[1,1,.94,.94]);kasten('stein',-.05,eg-.08,0,L+.05,eg+.1,.1,HELL,'h');kasten('stein',-.08,H-.05,0,L+.08,H+.14,.16,HELL,'h');kasten('stein',-.05,H+.7,-.25,L+.05,H+.86,.08,HELL,'u');
    const n=Math.max(1,Math.floor((L-.5)/1.55));for(let g=0;g<ge;g++)if(i!==2||det<2)reihe(L,eg+og*g+(g===0?.45:.55),.88,g===0?1.75:g===ge-1&&ge>1?1.2:1.6,1.55,'schiebe');
    if(i===0){const gw=L/n;tuer(gw*.5-.55,1.1,2.35,o.tuer,WEISS);if(det<2){const cx=gw*.5,R=.55;for(let k=0;k<6;k++){const a=Math.PI*k/6,b=Math.PI*(k+1)/6,p=w_=>[cx-Math.cos(w_)*R,2.55+Math.sin(w_)*R*.75,.05];q4('glas',[cx,2.55,.05],[cx,2.55,.05],p(b),p(a),[[0,0],[0,0],[1,1],[0,1]],[.7,.75,.8]);q4('putz',p(a),p(b),[cx-Math.cos(b)*(R+.14),2.55+Math.sin(b)*(R+.14)*.78,.06],[cx-Math.cos(a)*(R+.14),2.55+Math.sin(a)*(R+.14)*.78,.06],[[0,0],[.2,0],[.2,.1],[0,.1]],[1.2,1.2,1.15]);}}
      for(let k=1;k<n;k++)P.fen(gw*(k+.5)-.46,.8,.92,1.65,'schiebe');
      if(det<2){for(let x=.1;x<L-.05;x+=det?.7:.24)if(x>gw)kasten('holz',x,-.1,.75,x+.045,1.0,.795,EISEN,'u');kasten('holz',gw,.92,.74,L-.05,.99,.81,EISEN);}}
    else if(i!==2)reihe(L,.8,.85,1.5,2.2,'schiebe');});
  walm(w-.3,d-.3,H+.3,1.5,o.dach,'ziegel',0);for(const s of[-1,1])kamin(s*(w/2-.34),-d*.1,H,H+2.6,o.zuege||4,o.col||BACK,'ziegel');}
/* Backsteinhaus der Tudor- und Stuartzeit: Giebel zur Gasse, Steingewände, hohe Schornsteingruppen */
function tudor(w,d,o){const P=VOLKBAU.werkzeug(),{K,HELL,BACK,STEIN,f,seiten,sockel,tuer,fen,reihe,dach,giebel,kamin}=P,{wo,kasten,mal}=K,det=K.DET,ge=o.ge,eg=2.9,og=2.6,H=eg+og*ge,c=o.col||BACK;sockel(w,d,.4);
  seiten(w,d,(i,L)=>{f('ziegel',0,0,L,H,0,c,[.75,.75,1,1]);if(det<2){for(let g=0;g<ge;g++)kasten('stein',-.05,eg+og*g-.1,0,L+.05,eg+og*g+.08,.1,HELL,'h');for(const e of[0,L])for(let y=.1,n=0;y<H-.3;y+=.55,n++){const b=n%2?.5:.3;kasten('stein',e?e-b:-.04,y,0,e?e+.04:b,y+.42,.05,HELL,'h');}}
    for(let g=0;g<ge;g++)if(i!==2||det<2)reihe(L,eg+og*g+.6,i===0?1.25:.9,1.35,i===0?1.9:2.3,'kreuz');
    if(i===0){tuer(L*.14,1.1,2.3,P.HOLZ.en,HELL);fen(L*.55,.9,Math.min(1.7,L*.34),1.45,'kreuz');}else if(i!==2)reihe(L,1.0,.8,1.2,2.8,'kreuz');});
  const st=o.steil||1.25;let Hh=dach(w,d,H,st,o.dach,false,false,.12);giebel(w,d,H,Hh,'ziegel',c,false,0,(L,h)=>{if(det<2){P.f('glas',L/2-.45,h*.18,L/2+.45,h*.18+.9,.02,[.5,.55,.6]);kasten('stein',L/2-.55,h*.18-.12,0,L/2+.55,h*.18,.1,HELL,'h');kasten('stein',L/2-.55,h*.18+.9,0,L/2+.55,h*.18+1.04,.1,HELL,'h');
      for(let k=0;k<7;k++){const a=k/7,y=h*a,x=L/2*a;for(const X of[x,L-x-.34])kasten('stein',X,y-.04,-.1,X+.34,y+h/7+.1,.07,mal(HELL,.95),'h');}}});
  for(const s of[-1,1])kamin(s*(w/2-.15),-d*(s>0?.18:.3),0,H+Hh+1.0,s>0?3:2,mal(c,.94),'ziegel');}
/* ---- Große Bauten: Grundfläche wie das Wahrzeichen, Mauer oder Zaun am Rand, damit nichts Unsichtbares sperrt ---- */
function hofmauer(w,d,m,c,h,tor=4){const{K,HELL}=VOLKBAU.werkzeug(),{kasten,mal}=K;const s=(x0,z0,x1,z1)=>{kasten(m,x0,-.4,z0,x1,h,z1,c,'u');kasten('stein',x0-.06,h,z0-.06,x1+.06,h+.14,z1+.06,HELL,'u');};
  s(-w/2,-d/2,w/2,-d/2+.4);s(-w/2,-d/2+.4,-w/2+.4,d/2);s(w/2-.4,-d/2+.4,w/2,d/2);s(-w/2+.4,d/2-.4,-tor/2,d/2);s(tor/2,d/2-.4,w/2-.4,d/2);
  for(const x of[-tor/2,tor/2]){kasten('stein',x-.4,-.4,d/2-.6,x+.4,h+1.1,d/2+.2,HELL,'u');if(K.DET<2)kasten('stein',x-.25,h+1.1,d/2-.45,x+.25,h+1.5,d/2+.05,mal(HELL,.95),'u');}}
/* Kirche mit Kirchhof 25 × 42: Kathedrale bzw. englische Kirche aus 030c, größer */
function kirchhof(volk){const{K,STEIN,BACK}=VOLKBAU.werkzeug(),{wo,rein,kasten,mal}=K;hofmauer(25,42,'stein',mal(STEIN,.85),1.3,6);
  rein(new THREE.Matrix4().makeScale(1.32,1.25,1.22),()=>(volk==='fr'?VOLKBAU.kathedrale:VOLKBAU.englischeKirche)());
  if(K.DET<2)for(let i=0;i<16;i++){const s=i<8?-1:1,x=s*(10.4+(i%3)*.5),zz=-16+(i%8)*3.6;kasten('stein',x-.25,-.1,zz-.08,x+.25,.6+(i%4)*.1,zz+.08,mal(STEIN,.75),'u');}}
/* Palais 34 × 22: Ehrenhof mit zwei Flügeln, Mittelbau mit Giebel. fr Stein und Mansarde, en Backstein mit Steingliederung */
function palais(volk,ep){const P=VOLKBAU.werkzeug(),{K,STEIN,HELL,SCHIEFER,BACK,tri,f}=P,{wo,kasten,mal}=K,fr=volk==='fr';
  hofmauer(34,22,fr?'stein':'ziegel',fr?mal(STEIN,.95):BACK,1.9,5);
  const haupt=(w,d,ge)=>fr?mansarde(w,d,{ge,dach:SCHIEFER[0],tuer:P.HOLZ.fr,balkon:ge>1}):ep===3?tudor(w,d,{ge,dach:P.ZIEGEL[3],steil:1.0}):georgian(w,d,{ge,dach:SCHIEFER[1],tuer:P.HOLZ.en});
  wo(0,0,-5.5,0,()=>haupt(19,9,2));for(const s of[-1,1])wo(s*12.8,0,-1,0,()=>haupt(6.4,17,1));
  wo(0,0,-.95,0,()=>{for(const x of[-3,-1,1,3]){kasten('stein',x-.24,0,-.1,x+.24,5.7,.45,HELL,'u');kasten('stein',x-.34,5.5,-.2,x+.34,5.8,.55,HELL);}kasten('stein',-3.6,5.8,-.3,3.6,6.4,.6,HELL);tri('stein',[-3.6,6.4,.55],[3.6,6.4,.55],[0,8.4,.55],HELL);});}
/* Gasthof 12 × 17: Vorderhaus, Hofdurchfahrt, Stall hinten */
function gasthof(volk,ep){const P=VOLKBAU.werkzeug(),{K,SCHIEFER,ZIEGEL,STEIN,BACK,HOLZ}=P,{wo,kasten,mal}=K;hofmauer(12,17,volk==='fr'?'stein':'ziegel',volk==='fr'?mal(STEIN,.9):BACK,2.2,3.4);
  wo(0,0,-4.5,0,()=>volk==='fr'?VOLKBAU.steinhaus(11,7.6,{ge:1,dach:SCHIEFER[2],steil:1.5,laden:P.EISEN}):ep===3?VOLKBAU.fachhaus('en',11,7.4,{ge:1,dach:ZIEGEL[0],quer:true,steil:1.15,vor:.3,vier:1,kamine:2}):georgian(11,7.6,{ge:1,stuck:1,dach:SCHIEFER[0],tuer:HOLZ.en}));
  wo(-3.6,0,3,0,()=>VOLKBAU.fachhaus(volk,4,8,{ge:0,dach:ZIEGEL[1],steil:1.0,kamine:0}));
  wo(3.2,2.6,8.6,0,()=>{kasten('holz',-.05,0,0,.05,1.6,.1,HOLZ[volk],'u');kasten('holz',-.9,.9,0,0,1.0,.1,HOLZ[volk]);kasten('holz',-.9,0,.02,-.2,.85,.08,[.55,.2,.14]);});}
/* ---- Muster: [w, d, Klasse nach Höhe, bauen] ---- */
function muster(volk,ep){const P=VOLKBAU.werkzeug(),{SCHIEFER:S,ZIEGEL:Z,STROH,BACK,BACK2,STEIN,HOLZ,EISEN,STEINDACH}=P,{lin,mal}=VOLKBAU.werkzeug().K,
    fh=(w,d,o)=>()=>VOLKBAU.fachhaus(volk,w,d,o),sh=(w,d,o)=>()=>VOLKBAU.steinhaus(w,d,o),ma=(w,d,o)=>()=>mansarde(w,d,o),ge=(w,d,o)=>()=>georgian(w,d,o),tu=(w,d,o)=>()=>tudor(w,d,o),
    gruen=lin('#46604a'),grau=lin('#8b929a'),blau=lin('#4a6076'),rot=lin('#6e2f28'),schwarz=lin('#20231f');
  if(volk==='fr'&&ep===3)return[
    [5.0,5.4,0,()=>VOLKBAU.fachhaus('fr',5,5.4,{ge:0,eg:2.5,dach:S[1],quer:true,steil:1.45})],
    [5.2,6.4,1,sh(5.2,6.4,{ge:1,dach:S[0],steil:1.6,hoch:1.85,ab:1.6})],[7.0,6.6,1,sh(7,6.6,{ge:1,dach:Z[0],steil:1.55,walm:1,hoch:1.85,ab:1.7,col:[.98,.90,.72]})],[5.2,6.4,1,fh(5.2,6.4,{ge:1,dach:Z[1],steil:1.7,vor:.28,stein:1})],
    [5.4,6.6,2,sh(5.4,6.6,{ge:2,dach:S[3],steil:1.65,hoch:1.95,ab:1.6,laden:gruen})],[7.2,6.8,2,sh(7.2,6.8,{ge:2,dach:S[0],steil:1.5,hoch:1.95,ab:1.7})],[6.4,6.8,2,sh(6.4,6.8,{ge:2,dach:S[1],steil:1.6,walm:1,hoch:1.9,col:[1.02,.95,.80]})],[5.0,6.4,2,fh(5,6.4,{ge:2,dach:S[2],steil:1.8,vor:.24,stein:1})]];
  if(volk==='fr')return[
    [5.0,5.4,0,sh(5,5.4,{ge:0,dach:S[1],steil:1.1,hoch:1.1,laden:gruen})],
    [5.2,6.4,1,ma(5.2,6.4,{ge:1,dach:S[0],tuer:HOLZ.fr,laden:grau})],[6.8,6.6,1,ma(6.8,6.6,{ge:1,dach:Z[2],tuer:gruen,laden:null})],[5.8,6.4,1,sh(5.8,6.4,{ge:1,dach:Z[2],steil:1.45,hoch:1.85,ab:1.6,laden:blau})],
    [5.4,6.6,2,ma(5.4,6.6,{ge:2,dach:S[3],tuer:blau,laden:gruen})],[7.0,6.8,2,ma(7,6.8,{ge:2,dach:S[0],tuer:HOLZ.fr,balkon:1,laden:null})],[6.4,6.8,2,ma(6.4,6.8,{ge:2,dach:S[1],tuer:rot,laden:grau})],[8.0,6.8,2,ma(8,6.8,{ge:2,dach:S[2],tuer:gruen,balkon:1,laden:blau})]];
  if(ep===3)return[
    [5.2,5.0,0,()=>VOLKBAU.fachhaus('en',5.2,5,{ge:0,eg:2.3,dach:STROH,stroh:1,quer:true,steil:1.25})],
    [5.2,6.4,1,tu(5.2,6.4,{ge:1,dach:Z[0],steil:1.3})],[6.8,6.6,1,tu(6.8,6.6,{ge:1,dach:Z[2],steil:1.05,col:[.84,.52,.44]})],[5.2,6.4,1,fh(5.2,6.4,{ge:1,dach:Z[1],steil:1.3,vor:.34,vier:1,kamine:2})],
    [5.6,6.6,2,tu(5.6,6.6,{ge:2,dach:Z[3],steil:1.25})],[7.4,6.8,2,tu(7.4,6.8,{ge:2,dach:Z[0],steil:.95,col:[1.0,.68,.52]})],[6.6,6.8,2,sh(6.6,6.8,{ge:2,m:'ziegel',col:BACK,dach:Z[2],steil:1.1,hoch:1.45,zuege:4})],[5.4,6.6,2,fh(5.4,6.6,{ge:2,dach:Z[1],steil:1.35,vor:.3,vier:1,kamine:2})]];
  return[
    [5.2,5.0,0,()=>VOLKBAU.fachhaus('en',5.2,5,{ge:0,eg:2.3,dach:STROH,stroh:1,quer:true,steil:1.2})],
    [5.2,6.4,1,ge(5.2,6.4,{ge:1,dach:S[0],tuer:schwarz})],[6.8,6.6,1,ge(6.8,6.6,{ge:1,dach:S[1],tuer:rot,col:[1.0,.72,.54]})],[6.0,6.4,1,ge(6,6.4,{ge:1,stuck:1,dach:S[3],tuer:gruen})],
    [5.4,6.6,2,ge(5.4,6.6,{ge:2,dach:S[2],tuer:blau})],[7.2,6.8,2,ge(7.2,6.8,{ge:2,dach:S[0],tuer:schwarz,col:[.84,.54,.46]})],[6.6,6.8,2,ge(6.6,6.8,{ge:2,stuck:1,dach:S[1],tuer:schwarz})],[8.0,6.8,2,ge(8,6.8,{ge:2,dach:S[3],tuer:rot,col:[1.05,.80,.58]})]];}
function grosse(volk,ep){VOLKBAU.werkzeug();
  return{kirche:[25,42,()=>kirchhof(volk)],palais:[34,22,()=>palais(volk,ep)],speicher:[10.6,14.2,()=>VOLKBAU.markthalle(volk)],wirtshaus:[12,17,()=>gasthof(volk,ep)],
    kapelle:[9,15,()=>{const{K,STEIN}=VOLKBAU.werkzeug();hofmauer(9,15,'stein',K.mal(STEIN,.85),1.0,3);VOLKBAU.kapelle(volk);}]};}
/* Stadt der Neuzeit: NZL (Häuser) und NZG (Wahrzeichen) in dieselbe Liste wie beim Mittelalter */
function neuzeit(NZL,NZG,Z,volk,ep){const L=NZL.map((h,i)=>({x:h.x,y:h.y,z:h.z,ry:h.ry,b:h.b,t:h.t,h:h.h,r:.75,c:h.brand?[.12,.11,.10]:VOLKBAU.putz(volk,(i*5+3)%8)}));
  for(const g of NZG)L.push({kirche:1,art:g.art,x:g.x,y:g.y,z:g.z,ry:g.ry,b:g.w,t:g.d,h:20,r:.8,yk:Math.max(.8,Math.min(1.25,Math.min(g.w/({kirche:25,palais:34,kapelle:9,speicher:10.6,wirtshaus:12})[g.art],g.d/({kirche:42,palais:22,kapelle:15,speicher:14.2,wirtshaus:17})[g.art]))),c:[1,1,1]});
  return VOLKBAU.stadt(L,Z,volk,ep);}
return{muster,grosse,neuzeit,mansarde,georgian,tudor,stumpf};})();
