/* Querformat auf Handys: Android/Chrome sperrt nach dem ersten Antippen per Vollbild + orientation.lock; sonst Hinweis „Bitte Gerät drehen“. iOS kann nicht sperren. */
(function(){try{
  var mq=function(q){try{return matchMedia(q).matches;}catch(e){return false;}};
  var touch=(navigator.maxTouchPoints||0)>0||mq('(pointer:coarse)');
  var inFrame=(function(){try{return window.self!==window.top;}catch(e){return true;}})();
  var standalone=mq('(display-mode: standalone)')||mq('(display-mode: fullscreen)')||navigator.standalone===true;
  var de=document.documentElement;
  var fsOk=!!(document.fullscreenEnabled&&de.requestFullscreen);
  var lockOk=!!(screen.orientation&&screen.orientation.lock);
  function small(){return Math.min(screen.width||innerWidth,screen.height||innerHeight)<700;}
  function portrait(){return innerHeight>innerWidth*1.05;}
  var el=null,btn=null;
  function lockLand(){
    if(!lockOk)return Promise.reject();
    if(standalone||document.fullscreenElement)return screen.orientation.lock('landscape');
    if(!fsOk||inFrame)return Promise.reject();
    return de.requestFullscreen({navigationUI:'hide'}).then(function(){return screen.orientation.lock('landscape');});
  }
  function build(){
    if(el)return;el=document.createElement('div');el.id='rotHint';el.setAttribute('role','dialog');el.setAttribute('aria-live','polite');
    el.innerHTML='<div class="rotPh" aria-hidden="true"></div><div class="rotAr" aria-hidden="true"></div><h2>Bitte Gerät drehen</h2><p>Imperium der Epochen ist für das Querformat gemacht. Halte dein Gerät quer, dann geht es direkt weiter.</p><button type="button" id="rotFs" hidden>Vollbild im Querformat</button>';
    document.body.appendChild(el);btn=el.querySelector('#rotFs');
    if(lockOk&&(standalone||(fsOk&&!inFrame)))btn.hidden=false;
    btn.addEventListener('click',function(ev){ev.stopPropagation();lockLand().catch(function(){btn.hidden=true;var p=el.querySelector('p');if(p)p.textContent='Dein Browser kann das Querformat nicht selbst einstellen. Bitte drehe das Gerät, dann geht es direkt weiter.';});});
  }
  function upd(){
    if(!document.body)return;
    var need=touch&&small()&&portrait();
    if(need)build();
    document.body.classList.toggle('rotNeed',need);
  }
  window.ROT={upd:upd,lock:lockLand,state:function(){return{touch:touch,small:small(),portrait:portrait(),need:!!(document.body&&document.body.classList.contains('rotNeed')),fsOk:fsOk,lockOk:lockOk,inFrame:inFrame,standalone:standalone,btn:!!(btn&&!btn.hidden)};}};
  addEventListener('resize',upd);addEventListener('orientationchange',function(){setTimeout(upd,120);});
  try{screen.orientation&&screen.orientation.addEventListener&&screen.orientation.addEventListener('change',function(){setTimeout(upd,60);});}catch(e){}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',upd);else upd();
  /* Android/Chrome: beim ersten Antippen auf dem Handy Vollbild + Querformat sperren (nur außerhalb des Artifact-Rahmens oder als installierte App) */
  if(touch&&small()&&lockOk&&(standalone||(fsOk&&!inFrame))&&!/iPhone|iPad|iPod/.test(navigator.userAgent)){
    var once=function(){document.removeEventListener('pointerup',once,true);document.removeEventListener('touchend',once,true);
      if(!small())return;lockLand().then(function(){setTimeout(upd,150);}).catch(function(){});};
    document.addEventListener('pointerup',once,true);document.addEventListener('touchend',once,true);
  }
}catch(e){}})();
