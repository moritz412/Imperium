// Ausgabe-Ziel: 'artifact' (claude.ai) oder 'pwa' (eigenständige Web-App, GitHub Pages). Eine Quelldatei, zwei Ausgaben.
window.IMP_ENV=(function(){try{var q=new URLSearchParams(location.search).get('pwa');if(q==='1')return'pwa';if(q==='0')return'artifact';}catch(e){}
  try{if(window.claude&&window.claude.use)return'artifact';}catch(e){}
  if(window.__IMP_TARGET==='pwa')return'pwa';
  try{if(/(^|\.)github\.io$/i.test(location.hostname))return'pwa';}catch(e){}
  return'artifact';})();
