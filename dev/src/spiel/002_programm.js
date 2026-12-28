// Reisemodus: Spieldateien in IndexedDB. fetch() liefert vorhandene Dateien zuerst von dort (auch ohne Netz).
window.OFF=(function(){
  const DBN='imperium-off',ST='f';let dbp=null;
  function db(){return dbp||(dbp=new Promise((res,rej)=>{try{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>{try{r.result.createObjectStore(ST);}catch(e){}};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}}));}
  function get(k){return db().then(d=>new Promise(res=>{try{const q=d.transaction(ST).objectStore(ST).get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);}catch(e){res(null);}})).catch(()=>null);}
  function put(k,v){return db().then(d=>new Promise((res,rej)=>{try{const tx=d.transaction(ST,'readwrite');tx.objectStore(ST).put(v,k);tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('abort'));}catch(e){rej(e);}}));}
  function clear(){return db().then(d=>new Promise(res=>{try{const tx=d.transaction(ST,'readwrite');tx.objectStore(ST).clear();tx.oncomplete=()=>res(true);tx.onerror=()=>res(false);}catch(e){res(false);}})).catch(()=>false);}
  let meta=null;try{meta=JSON.parse(localStorage.getItem('imperium.off')||'null');}catch(e){}
  function setMeta(m){meta=m;try{if(m)localStorage.setItem('imperium.off',JSON.stringify(m));else localStorage.removeItem('imperium.off');}catch(e){}}
  const on=()=>!!(meta&&meta.files&&Object.keys(meta.files).length);
  const has=p=>!!(meta&&meta.files&&meta.files[p]);
  const nf=window.fetch?window.fetch.bind(window):null;
  const RX=/^(?:\.\/)?((?:img|audio|models|saves|snd)\/[^?#]+)/;
  function pathOf(u){let s=typeof u==='string'?u:(u&&u.url)||'';try{if(/^https?:/.test(s)){const L=new URL(s);if(L.origin!==location.origin)return null;s=L.pathname.replace(/^\/+/,'');const b=location.pathname.replace(/[^/]*$/,'').replace(/^\/+/,'');if(b&&s.indexOf(b)===0)s=s.slice(b.length);}}catch(e){}const m=RX.exec(s);return m?decodeURIComponent(m[1]):null;}
  const TYPES={json:'application/json',webp:'image/webp',mp3:'audio/mpeg'};
  if(nf)window.fetch=function(u,o){try{if(on()){const p=pathOf(u);if(p&&has(p))return get(p).then(r=>{const ct={'Content-Type':(r&&r.t)||TYPES[p.split('.').pop()]||'application/octet-stream'};if(r&&r.a&&r.a.byteLength){OFF.hits=(OFF.hits||0)+1;return new Response(r.a,{status:200,headers:ct});}if(r&&r.b&&r.b.arrayBuffer)return r.b.arrayBuffer().then(ab=>{if(!ab||!ab.byteLength)throw 0;OFF.hits=(OFF.hits||0)+1;return new Response(ab,{status:200,headers:ct});}).catch(()=>nf(u,o));return nf(u,o);}).catch(()=>nf(u,o));}}catch(e){}return nf(u,o);};
  // Einzelbilder (Lade-/Startbild, Spritesheets) als Blob-URL bereitstellen
  const U={};let uReady=Promise.resolve();
  if(on()){uReady=Promise.all(Object.keys(meta.files).filter(p=>/^img\/[^/]+\.webp$/.test(p)).map(p=>get(p).then(r=>{try{if(r&&r.a&&r.a.byteLength)U[p.slice(4,-5)]=URL.createObjectURL(new Blob([r.a],{type:'image/webp'}));else if(r&&r.b)U[p.slice(4,-5)]=URL.createObjectURL(r.b);}catch(e){}}))).then(()=>{
    // Stylesheets und schon gesetzte Hintergründe umschreiben
    const fix=v=>typeof v==='string'?v.replace(/img\/([A-Za-z0-9_\-]+)\.webp/g,(a,n)=>U[n]||a):v;
    try{for(const sh of document.styleSheets){let R;try{R=sh.cssRules;}catch(e){continue;}for(const r of R||[]){const st=r.style;if(!st)continue;for(const k of['background','background-image','mask-image','-webkit-mask-image','border-image']){const v=st.getPropertyValue(k);if(v&&v.indexOf('img/')>=0)st.setProperty(k,fix(v),st.getPropertyPriority(k));}}}}catch(e){}
    try{document.querySelectorAll('[style*="img/"]').forEach(el=>{const s=el.getAttribute('style'),t=fix(s);if(t!==s)el.setAttribute('style',t);});document.querySelectorAll('img[src*="img/"]').forEach(el=>{const s=el.getAttribute('src'),t=fix(s);if(t!==s)el.setAttribute('src',t);});}catch(e){}
  });}
  return{db,get,put,clear,meta:()=>meta,setMeta,on,has,U,uReady,nf,pathOf};
})();

