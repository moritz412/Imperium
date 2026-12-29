/* Filmausgabe: lädt den gebauten Schlachtkern (dev/proto/schlacht_spiel.html) und ändert ihn NUR IM SPEICHER für den Dreh.
   Keine Kern-Datei wird angefasst. Jeder Eingriff steht hier; ändert sich die Stelle im Kern, bricht das Laden mit Meldung ab.
   Neue Grafik (Häuser, Licht, Menschen) kommt damit ohne Umbau in den Film. */
window.FILMKERN=async function(dateien){
  const holen=async u=>{let r;for(let k=0;;k++)try{r=await fetch(u,{cache:'no-store'});break;}catch(e){if(k>4)throw e;await new Promise(w=>setTimeout(w,800));}if(!r.ok)throw new Error('fehlt: '+u);return r.text();};
  const [html,...teile]=await Promise.all([holen('../proto/schlacht_spiel.html'),...dateien.map(holen)]);
  const zw=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);if(i<0||j<0)throw new Error('Kern nicht gefunden: '+a);return html.slice(i+a.length,j);};
  let kern=zw('</scr'+'ipt>\n<script>','//ESCH-KERN-END');
  const ersetze=(a,b)=>{if(!kern.includes(a))throw new Error('Film-Eingriff greift nicht mehr: '+a);kern=kern.replace(a,()=>b);};
  ersetze('const MAXU=28;','const MAXU=OPT.filmMaxu||28;');                       // mehr Einheiten: große Heere
  ersetze('const PN=1440,SN=640,','const PN=5000,SN=1600,');                          // mehr Staub und Rauch
  ersetze('Math.min(N,96)','N');                                                 // nahe Figurenstufe ohne Deckel
  ersetze('let FOG_N=55,FOG_F=1350,DECK=0;','if(OPT.filmSonne)SD.set(...OPT.filmSonne).normalize();let FOG_N=55,FOG_F=1350,DECK=0;');   // Sonnenstand je Einstellung (vor Dunst, Sonnenkarte, Himmelslicht)
  ersetze('let PROBE=null,STIM=STIMMUNG;','if(OPT.filmHimmel){const F=OPT.filmHimmel,z=(c,v)=>v&&c.copy(disp(...v));z(HOR,F.hor);z(ZEN,F.zen);z(SUNC,F.schein);if(F.dunst){FOG_N=F.dunst[0];FOG_F=F.dunst[1];}if(F.decke!=null)DECK=F.decke;}let PROBE=null,STIM=STIMMUNG;');
  ersetze('// Dunst höchstens so dicht wie an den Bergen dahinter','if(OPT.filmHimmel&&OPT.filmHimmel.sonne){sun.color.set(OPT.filmHimmel.sonne[0]);sun.intensity=OPT.filmHimmel.sonne[1];}\n// Dunst höchstens so dicht wie an den Bergen dahinter');
  ersetze('h+=(.6-h)*w;}   // Stadtgrund eben','h+=(.6-h)*w;if(OPT.filmHuegel)h+=OPT.filmHuegel(x,z);}   // Stadtgrund eben (Film: Stadt steigt den Hügel hinauf)');
  ersetze('&&!(GEL.mauer&&GEL.mauer.sturm)?(function(F)','&&(OPT.filmFluss||!(GEL.mauer&&GEL.mauer.sturm))?(function(F)');   // Fluss vor der Stadt
  ersetze('if(GROSSE&&!LTYP)umlandBau(','if(OPT.filmFrei)VORST=VORST.filter(OPT.filmFrei);if(GROSSE&&!LTYP)umlandBau(');          // keine Höfe und Zäune auf dem Schlachtfeld
  ersetze('STADTBAU.malen(VORST,','if(OPT.filmFrei)VORST=VORST.filter(OPT.filmFrei);STADTBAU.malen(VORST,');
  ersetze('.2,3.6,(q*.618)%1)','.2*(OPT.filmFlamme||1),3.6*(OPT.filmFlamme||1),(q*.618)%1)');       // Feuerpfeile im Bild auch auf große Entfernung sichtbar
  ersetze('function einheitenAnlegen(){','function einheitenAnlegen(){if(OPT.filmSaat&&!einheitenAnlegen.f){einheitenAnlegen.f=1;try{return OPT.filmSaat(einheitenAnlegen);}finally{einheitenAnlegen.f=0;}}');   // feste Saat schon beim Anlegen der Figuren (alle Aufrufe)
  ersetze('umweltBauen(g);balken(.9)','OPT.filmSaat?OPT.filmSaat(()=>umweltBauen(g)):umweltBauen(g);balken(.9)');
  ersetze("if(phase==='aufstellung'){schritt(Math.min(dt,.05));}","if(phase==='aufstellung'){if(!OPT.filmSaat)schritt(Math.min(dt,.05));}");   // beim Laden nichts in Echtzeit vorrechnen
  ersetze('hoch(){if(R.alles){','hoch(){if(R.alles||OPT.filmSaat){');               // Teilchen immer ganz hochladen: übersprungene Bilder (Teilstücke) verlören sie sonst
  ersetze("if(pid==='naffat'){pak='M3_naphtha';genau=true;}","if(e.filmPak){pak=e.filmPak;genau=true;}if(pid==='naffat'){pak='M3_naphtha';genau=true;}");   // Film: Figur je Trupp waehlbar
  ersetze('float roughnessFactor=clamp(tr.g,.12,1.0);','float roughnessFactor=clamp(tr.b>.35?tr.g:max(tr.g,.88),.12,1.0);');   // Film: Stoff und Haut matt, nur Metall glaenzt (sonst sah Kleidung wie Leder aus)
  ersetze('const schanzen=()=>{','const schanzen=()=>{if(OPT.filmFrei&&OPT.filmOffen)return;');   // offene Feldschlacht: keine Laufgraeben und Schanzkoerbe
  /* Nahaufnahmen: Texturen eine Stufe schaerfer (die Proben glaetten), Fleckenrauschen im Stoff zurueck, Webstruktur deutlicher */
  ersetze('vec3 tn=texture2D(tN,vU2).rgb;vec3 tr=texture2D(tR,vU2).rgb;vec3 bc=pow(texture2D(tA,vU2).rgb,vec3(2.2));','vec3 tn=texture2D(tN,vU2,-1.3).rgb;vec3 tr=texture2D(tR,vU2,-1.0).rgb;vec3 bc=pow(texture2D(tA,vU2,-1.3).rgb,vec3(2.2));');
  ersetze('bc*=1.0+(gFalt/gStoff-.5)*.34*gStoff;','bc*=1.0+(gFalt/gStoff-.5)*.12*gStoff;');
  ersetze('((w.b-.5)*.46+(lb-.5)*mix(.22,.62,lein))','((w.b-.5)*.85+(lb-.5)*mix(.5,1.0,lein))');
  ersetze('vec2 g=(vec2(.5)-w.rg)*k*.55;','vec2 g=(vec2(.5)-w.rg)*k*.95;');
  const marke='/* Test-Schnittstelle (Testseite';
  ersetze(marke,teile.join('\n')+'\n'+marke);
  const stil=document.createElement('style');stil.textContent=zw('<style>','</style>');document.head.appendChild(stil);
  document.body.insertAdjacentHTML('afterbegin',zw('<body>','<script src="https://cdnjs'));
  const s=document.createElement('script');s.textContent=kern;document.body.appendChild(s);
};
