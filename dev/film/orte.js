/* Ein Ort für alle vier Zeiten: dieselbe Saat, derselbe Mauerring, derselbe Hügel, derselbe Fluss. Nur Epoche der Stadt, Wetter und Licht wechseln.
   Stadt ab z = 10 (Haupttor bei x = 0), Feld davor bis z = -176, Fluss bei z = -118, die Stadt steigt nach hinten den Hügel hinauf. */
window.ORT=(()=>{
  const sst=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
  const huegel=(x,z)=>22*sst(-8,150,z)*(1-.75*sst(60,230,Math.abs(x-8)))+14*sst(70,160,z)*(1-sst(20,120,Math.abs(x+35)));
  const SAAT=14;
  const rad=Math.PI/180;
  /* az: 0 = Sonne hinter der Stadt (+z), 180 = hinter den Angreifern, 90 = +x. el: Höhe in Grad. */
  const sonne=(az,el)=>[Math.sin(az*rad)*Math.cos(el*rad),Math.sin(el*rad),Math.cos(az*rad)*Math.cos(el*rad)];
  function opt(S){
    const filmSaat=f=>{const e=Math.random;let z=977+(S.saat||0);Math.random=()=>{z=z*16807%2147483647;return z/2147483647;};try{return f();}finally{Math.random=e;}};   // Aufbau mit fester Saat
    return{filmSaat,standalone:false,extern:true,regie:false,fps:false,ton:false,assets:'../proto/',tempo:'zuegig',limit:100000,filmMaxu:96,
      filmSonne:sonne(S.sonne[0],S.sonne[1]),filmHimmel:S.himmel,filmHuegel:huegel,filmFluss:true,filmFlamme:S.flamme,filmOffen:!!S.freiX,filmFrei:f=>!(Math.abs(f.x)<(S.freiX||95)&&f.z<22&&f.z>-150),wetter:S.wetter,
      gelaende:{typ:'plain',...(S.freiX?{acker:0}:{}),klima:'mittelmeer',saat:SAAT,wetter:S.wetter,fluss:{z:-118,fords:[-70,0,70]},
        mauer:{plan:false,ring:1,grad:3,gross:1,seite:1,stufe:2,schaden:S.schaden||0,sturm:true,ep:S.ep,art:'stein',form:SAAT}}};
  }
  return{opt,sonne,huegel,SAAT};
})();
