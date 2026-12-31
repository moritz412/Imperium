/* Französische Burg mit Donjon nach Loches (31.12., Maße: dev/docs/bauplaene/burgen_europa.md, Abschnitt 3): rechteckiger Wohnturm, 37 m hoch, mit Strebepfeilern und Vorbau,
   enge Mantelmauer (Chemise) um den Turm, außen ein Ring mit runden, schiefergedeckten Flankentürmen auf dem Fels. Beide Höfe liegen gleich hoch */
ART.donjon=({P,R,j,stufe,YA})=>{
  const YH=39.2,voll=stufe===2,GX=voll?42:2;
  const innen=j([[-62,-21],[-14,-23],[-9,0],[-14,23],[-62,21]],.5),aussen=j([[-74,-18],[-50,-37],[8,-37],[30,-25],[33,-1],[31,33],[12,42],[-45,39],[-74,20]],.7);
  const ringe=[{id:'kern',name:'Donjonhof',boden:YH,pts:innen,wand:[7,2.2,'schild']}];
  if(voll)ringe.unshift({id:'aussen',name:'Unterer Hof',boden:YH,pts:aussen,wand:[7.4,2.4,'mauer']});
  const tore=[{id:'tor2',name:'Tor der Mantelmauer',ring:'kern',kante:2,z0:10,b:9,t:6,boden:YH,hoch:12.5,dach:'zinnen',zugbruecke:!voll}];
  if(voll)tore.unshift({id:'tor1',name:'Torbau',ring:'aussen',kante:4,z0:12,b:9,t:6,boden:YH,hoch:12.5,dach:'zinnen',zugbruecke:true});
  const sturm=voll?[{ring:'aussen',kante:3,z0:-15,damm:1,steil:.65},{ring:'kern',kante:1,z0:-11,steil:.6}]:[{ring:'kern',kante:1,z0:-11,damm:1,steil:.6}];
  const tuerme=[{id:'bergfried',name:'Donjon',form:'donjon',x:-49,z:0,b:14,t:25,boden:YH,hoehe:+(36.5+R(-1,1)).toFixed(1),eingang:4},
    {id:'vorbau',name:'Vorbau',form:'eck',x:-37.6,z:-7.6,b:8.8,t:9.8,boden:YH,hoehe:+(24.5+R(-.6,.6)).toFixed(1),dach:'zinnen'}];
  const rund=(id,p,r,h)=>tuerme.push({id,name:'Flankenturm',form:'rund',x:+p[0].toFixed(2),z:+p[1].toFixed(2),r,boden:YH,hoehe:+(h+R(-.5,.7)).toFixed(1),dach:'kegel'});
  if(voll){rund('at_no',aussen[3],4.6,14.5);rund('at_so',aussen[5],4.6,14.5);rund('at_n',aussen[2],4,13);rund('at_s',aussen[6],4,13);rund('at_nw',aussen[1],4.2,13);rund('at_sw',aussen[7],4.2,13);rund('at_w1',aussen[0],3.8,12);rund('at_w2',aussen[8],3.8,12);
    const T=q=>[lerp(aussen[4][0],aussen[5][0],(q-aussen[4][1])/(aussen[5][1]-aussen[4][1]))+.6,q];rund('to_n',T(4),3.5,14);rund('to_s',T(20),3.5,14);}
  const bauten=[{id:'brunnen',name:'Brunnen',art:'brunnen',x:-26,z:13,b:2.6,t:2.6,boden:YH}];
  if(voll)bauten.push({id:'saal',name:'Saalbau',art:'palas',x:-12,z:-30.2,b:24,t:8,ry:0,boden:YH,traufe:6.5},{id:'stall',name:'Stall',art:'stall',x:-2,z:36.4,b:15,t:5.5,ry:Math.PI,boden:YH,traufe:3},{id:'kapelle',name:'Kapelle',art:'kapelle',x:-29,z:32,b:10,t:6.5,ry:Math.PI,boden:YH,traufe:5.6});
  const hoefe=[{id:'kernhof',name:'Donjonhof',ring:'kern',boden:YH,umriss:innen}];if(voll)hoefe.push({id:'zwinger',name:'Unterer Hof',ring:'aussen',boden:YH,umriss:aussen});
  const turm={n:'Donjon',kurz:'Donjon',im:'im Donjon',der:'Der Donjon',den:'den Donjon'},kern={post:[[-18,3],[-20,-12]],hinten:[-31,14],mitte:[-22,0]};
  const fuehrung=voll?{name:['Unterer Hof','Donjonhof'],den:['den unteren Hof','den Donjonhof'],nom:['Der untere Hof','Der Donjonhof'],post:[[[19,8],[19,-12]],kern.post],hinten:[[0,25],kern.hinten],mitte:[[11,0],kern.mitte],warte:[null,[[18,13],[18,-13]]],turm}
    :{name:['Donjonhof'],den:['den Donjonhof'],nom:['Der Donjonhof'],post:[kern.post],hinten:[kern.hinten],mitte:[kern.mitte],warte:[null],turm};
  const fl=voll?tuerme.filter(t=>t.id==='at_no'||t.id==='to_n'):[];
  return{GX,ringe,tore,sturm,rampen:[],tuerme,bauten,hoefe,fuehrung,kasten:[-90,GX+13,-58,62],boden:felsBoden(P,voll?[[innen,YH],[aussen,YH]]:[[innen,YH]],GX,YA),
    /* Flankenfeuer: die beiden runden Türme neben der Sturmstelle beschießen den Mauerfuß und den unteren Hof */
    kniff:voll?{art:'flanke',hof:0,takt:10,reich:28,tuerme:fl.map(t=>[t.x,t.z,t.hoehe])}:null,
    treppen:voll?[['kern',0,.12],['kern',3,.12],['aussen',2,.3],['aussen',5,.3]]:[['kern',0,.12],['kern',3,.12]]};};
