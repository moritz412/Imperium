/* ---- Speicherbuch (30.12.): schätzt den Grafikspeicher für das Spielprotokoll. Zählt nur beim Anlegen, Hochladen und Löschen, nicht beim Zeichnen.
   Gerechnet (Breite × Höhe × Bytes je Bildpunkt, ein Drittel dazu mit Verkleinerungen), nicht vom Gerät gemessen: Safari verrät den echten Wert nicht. Prüfwerkzeug: dev/tests/speicher_mess.js ---- */
const GBUCH=(()=>{const S={b:0,z:0,p:0},M=new Map(),MB=1048576;let gl=null,un=0,ub=0,max=0;
  const BY={0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x81A5:2,0x81A6:4,0x88F0:5,0x8229:1,0x8D48:1},FM={0x1909:1,0x1906:1,0x1903:1,0x190A:2,0x84F9:5},
    bp=(i,f,t)=>BY[i]||(t===0x1406?16:t===0x140B?8:FM[f]||4),schirm=()=>{if(!gl)return 0;const a=gl.getContextAttributes();return gl.drawingBufferWidth*gl.drawingBufferHeight*(a&&a.antialias?40:a&&!a.depth?4:9);},
    summe=()=>S.b+S.z+S.p+schirm(),
    setz=(o,art,k,b,n)=>{if(!o)return;let e=M.get(o);if(!e)M.set(o,e={art,b:0,l:{},mip:0,n:''});if(n)e.n=n;if(e.art!==art){S[e.art]-=e.b;e.b=0;e.art=art;}e.l[k]=b;rechne(e);},
    rechne=e=>{let s=0;for(const k in e.l)if(!e.mip||k[0]==='0')s+=e.l[k];if(e.mip)s*=4/3;S[e.art]+=s-e.b;e.b=s;const v=summe();if(v>max)max=v;};
  function an(g){gl=g;const w=(n,f)=>{const o=g[n];if(typeof o!=='function')return;g[n]=function(...a){try{f(a);}catch(e){}return o.apply(g,a);};},
      bind=t=>g.getParameter(t===0x0DE1?0x8069:t===0x8C1A?0x8C1D:0x8514),ziel=t=>t>=0x8515&&t<=0x851A?0x8513:t;
    w('texImage2D',a=>{const lang=a.length>=9,q=a[5],W=lang?a[3]:q.naturalWidth||q.width,H=lang?a[4]:q.naturalHeight||q.height,b=W*H*(lang?bp(a[2],a[6],a[7]):bp(a[2],a[3],a[4])),leer=lang&&a[8]==null;
      setz(bind(ziel(a[0])),leer?'z':'b',a[1]+'_'+a[0],b,a[1]?'':W+'×'+H);if(!leer){un++;ub+=b;}});
    w('texImage3D',a=>{const b=a[3]*a[4]*a[5]*4;setz(bind(a[0]),'b',a[1]+'_',b,a[1]?'':a[3]+'×'+a[4]+'×'+a[5]);un++;ub+=b;});
    w('generateMipmap',a=>{const e=M.get(bind(a[0]));if(e&&!e.mip){e.mip=1;rechne(e);}});
    w('renderbufferStorage',a=>setz(g.getParameter(0x8CA7),'z','0',a[2]*a[3]*bp(a[1]),a[2]+'×'+a[3]));
    w('renderbufferStorageMultisample',a=>setz(g.getParameter(0x8CA7),'z','0',a[1]*a[3]*a[4]*bp(a[2]),a[3]+'×'+a[4]+' '+a[1]+'-fach'));
    w('bufferData',a=>{const b=typeof a[1]==='number'?a[1]:a[1]?a[1].byteLength:0;setz(g.getParameter(a[0]===0x8893?0x8895:0x8894),'p','0',b,'Netze');un++;ub+=b;});
    w('bufferSubData',a=>{un++;ub+=a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2].byteLength;});
    for(const n of['deleteTexture','deleteRenderbuffer','deleteBuffer'])w(n,a=>{const e=M.get(a[0]);if(e){S[e.art]-=e.b;M.delete(a[0]);}});}
  const r=x=>Math.round(x/MB);
  return{an,
    zeile(){if(!gl)return'';const t=`Speicher ${r(summe())} (${r(S.b)}/${r(S.z)}/${r(S.p)}/${r(schirm())}), bis ${r(max)}, +${un}× ${r(ub)} MB`;un=0;ub=0;max=summe();return t;},
    groesste(k=3){const G={};for(const e of M.values()){const n=({b:'Bilder ',z:'Ziele ',p:''})[e.art]+e.n;(G[n]||(G[n]={n:0,b:0})).n++;G[n].b+=e.b;}return Object.entries(G).sort((a,b)=>b[1].b-a[1].b).slice(0,k).map(([n,e])=>`${r(e.b)} MB ${n}${e.n>1?' ('+e.n+'×)':''}`).join(', ');},
    get mb(){return r(summe());}};})();
try{GBUCH.an(renderer.getContext());}catch(e){}
