/* ====================================================================================================
   Unterminieren und Graben füllen (31.12., freigegeben 30.12.). GEL.mauer.mine=1: kurz nach Beginn stürzt ein Mauerstück neben dem Haupttor ein
   (die vorhandene Bresche aus Stadt- und Burgkampf). Vor der Frühen Neuzeit brennen die Stützen, danach zündet Pulver.
   GEL.mauer.fuell (0..1): Der Damm vor dem Haupttor ist breiter (MDAMM in 010), Reisigbündel liegen obenauf; vor der Burg ist der Halsgraben teils gefüllt.
   ==================================================================================================== */
const MINE={q:null,t:0,st:2,netz:null};
function sappeNeu(){   // beim Aufstellen (auch beim Neustart derselben Schlacht)
  const m=GEL.mauer;MINE.q=null;MINE.t=0;MINE.st=2;
  const f=Math.max(0,Math.min(1,+m.fuell||0));
  if(f&&BU&&BRE&&BRE.gr.length){const g=BRE.gr[0];g.f=Math.max(g.f,.8*f);}
  if(f&&!BU&&WA.fest.graben&&WA.fest.graben!=='pfahl'&&!MINE.netz){const B=TRM.neu(),q0=torL(),rn=mulberry(517),n=Math.round(20+70*f);TRM.saat(5);
    for(let i=0;i<n;i++){const s=(rn()-.5)*2*(MDAMM-.6),d=-13.6+(i%6)*1.15+rn()*.4,p=RI?RI.pos(s,d):[s,wandZ(d)],a=RI?qf(wandAbschnitt(p[0],p[1])):0;
      TRM.faschine(B,p[0],H(p[0],p[1])+.2+rn()*.25,p[1],-Math.sin(a+(rn()-.5)*.5),0,Math.cos(a+(rn()-.5)*.5),1.9,.3);}
    if(q0){MINE.netz=TRM.netz(B);MINE.netz.frustumCulled=false;scene.add(MINE.netz);}}
  if(!m.mine)return;
  const K=BU?WA.L.filter(q=>q.wehr&&q.br&&!q.br.offen&&q.ring===0):WA.L.filter(q=>q.k&&!q.bas&&!q.offen&&!q.innen);if(!K.length)return;
  const ab=q=>Math.abs(Math.abs(RI?q.s:q.x)-28);   // neben dem Haupttor
  MINE.q=BU?K[GSAAT%K.length]:K.sort((a,b)=>ab(a)-ab(b))[0];MINE.st=0;
}
function minenTakt(dt){
  if(MINE.st>1||!MINE.q)return;const q=MINE.q,pulver=GEL.mauer.ep>=3,ab=pulver?5:8;MINE.t+=dt;
  if(MINE.st===0&&MINE.t>1.5){MINE.st=1;hinweis(angr()===0?(pulver?'Die Pulvermine ist gezündet. Wartet auf die Bresche.':'Unter der Mauer brennen die Stützen. Wartet auf die Bresche.'):(pulver?'Eine Lunte brennt unter der Mauer!':'Unter der Mauer brennen die Stützen!'));}
  if(MINE.st===1&&Math.random()<dt*3)staub(q.x+(Math.random()-.5)*5,q.z+(Math.random()-.5)*3,2,pulver?1.4:1.7,.45);
  if(MINE.t<ab)return;MINE.st=2;if(q.offen)return;
  wandOffen(q);ereignis('mauer_sturz',q.x,q.z);staub(q.x,q.z,pulver?60:40,pulver?4.6:3.6,.8);erde(q.x,pulver?2.5:1,q.z,pulver?70:36,pulver?1.5:1);
  const R=pulver?7:5;let n=0;for(let j=0;j<NA&&n<14;j++){if(sSt[j]>S_FLIEH)continue;const dx=sX[j]-q.x,dz=sZ[j]-q.z;if(dx*dx+dz*dz<R*R&&Math.random()<.6){sHP[j]=0;sterbeDir(j,-dx,-dz,null,1);n++;}}
  hinweis(angr()===0?'Die Mauer ist eingestürzt. Durch die Bresche!':'Die Mauer ist eingestürzt! Haltet die Bresche.');
}
