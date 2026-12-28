
/* ====================================================================================================
   STADTPLAN  („Deine Stadt wird echt“, 28.12.2026; Konzept dev/docs/konzept_stadt_echt.md)
   Eine kleine, feste Beschreibung einer Stadt. Gleiche Beschreibung = gleiche Stadt. Heute aus Beispielständen (?besuch=rom&stand=klein|gross),
   in Etappe 2 aus dem Spielstand (ausViertel liest P.vo so, wie die Kampagne es speichert). Ohne OPT.stadtplan ändert sich am Schlachtkern nichts.
   ==================================================================================================== */
/* Zwischenspeicher über Kern-Instanzen (zweiter Besuch): Antwort-Text der Zivil-/Umgebungspakete (~3 MB, je Zugriff frisch gelesen)
   und die teuer gerechneten Bodenkacheln (~3 MB). Truppenfiguren der Schlacht bleiben bewusst draußen. */
const BESUCH_SP=new Map();
const holFest=async url=>{let t=BESUCH_SP.get(url);if(t===undefined){const r=await fetch(url);if(!r.ok)return r;t=await r.text();BESUCH_SP.set(url,t);}return new Response(t);};
const STADTPLAN=(()=>{
/* groesse 1..3 -> Mauerring wie beim Sturm (grad = Festungsgrad der Form, gross = Ausdehnung des Felds) */
const MASS={1:{grad:2,gross:0},2:{grad:3,gross:1},3:{grad:4,gross:2}};
const BEISPIEL={rom:{
  klein:{v:1,ort:'Roma',saat:11,kultur:'rom',epoche:0,groesse:1,festung:{stufe:1,art:'stein'},
    viertel:{markt:{w:null,s:1},handwerk:{w:null,s:0},heer:{w:null,s:1},geist:{w:null,s:1}},wahrzeichen:[],schaeden:{},stimmung:'ruhe',jahreszeit:'sommer',wetter:'klar'},
  gross:{v:1,ort:'Roma',saat:11,kultur:'rom',epoche:0,groesse:3,festung:{stufe:3,art:'stein'},
    viertel:{markt:{w:'volk',s:3},handwerk:{w:'waffen',s:2},heer:{w:'fuss',s:3},geist:{w:'glaube',s:3}},wahrzeichen:['amphi','aquae'],schaeden:{},stimmung:'ruhe',jahreszeit:'sommer',wetter:'klar'}}};
const JAHR=['fruehling','sommer','herbst','winter'];
const beispiel=(ort,stand)=>{const o=BEISPIEL[ort]||BEISPIEL.rom;return JSON.parse(JSON.stringify(o[stand]||o.klein));};
/* Viertel der Kampagne (P.vo = {viertel:{w,s,e,m}}) in die Form des Plans bringen */
const ausViertel=(plan,vo)=>{for(const q of['markt','handwerk','heer','geist']){const a=vo&&vo[q];plan.viertel[q]=a?{w:a.w||null,s:a.s|0}:{w:null,s:0};}return plan;};
/* Geländebeschreibung des Schlachtkerns: dieselbe Mauer und dieselben Gassen wie beim Sturm auf diese Stadt */
function gelaende(p){const m=MASS[p.groesse]||MASS[2],f=p.festung||{stufe:2,art:'stein'};
  return{typ:'plain',klima:'mittelmeer',saat:p.saat|0,name:p.ort,jahr:JAHR.indexOf(p.jahreszeit)<0?1:JAHR.indexOf(p.jahreszeit),wetter:p.wetter==='klar'?undefined:p.wetter,
    mauer:{plan:true,ring:1,grad:m.grad,gross:m.gross,seite:1,stufe:Math.max(1,f.stufe),offen:!f.stufe,schaden:f.stufe&&p.schaeden&&p.schaeden.mauer||0,sturm:true,ep:p.epoche|0,art:f.art,form:p.saat|0}};}
/* Testseite: ?besuch=rom&stand=klein|gross -> Plan, Gelände, Besuch */
function opt(O,such){const q=new URLSearchParams(such),b=q.get('besuch');if(!b)return O;const p=beispiel(b,q.get('stand'));
  /* fester Blick für Standbilder: ?blick=markt&stufe=3&richtung=a&ohne=1 – immer auf dem großen Stand, nur dieses Viertel ändert sich */
  const bl=q.get('blick');if(bl&&p.viertel[bl]){const P=q.get('stand')?p:beispiel(b,'gross'),R={markt:['fern','volk'],handwerk:['gueter','waffen'],heer:['fuss','reiter'],geist:['glaube','wissen']}[bl];
    const st=q.get('stufe'),ri=q.get('richtung');P.viertel[bl]={w:ri==='0'?null:ri?R[ri==='b'?1:0]:P.viertel[bl].w,s:st==null?P.viertel[bl].s:+st};Object.assign(p,P);}
  if(q.get('wetter'))p.wetter=q.get('wetter');
  if(q.get('mauer')==='0'){p.festung={stufe:0,art:'stein'};if(bl)p.wahrzeichen=[];}   // Standbilder der offenen Stadt: ohne die Wahrzeichen der grossen
  if(q.get('stimmung'))p.stimmung=q.get('stimmung');if(q.get('geruest'))for(const v of q.get('geruest').split(','))if(p.viertel[v])p.viertel[v].bau=true;
  return Object.assign(O,{stadtplan:p,besuch:true,gelaende:gelaende(p),wetter:p.wetter==='klar'?undefined:p.wetter});}
return{beispiel,ausViertel,gelaende,opt,JAHR};})();

