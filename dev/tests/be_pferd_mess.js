// node -r ./cloud.js maengel_mess.js <pferde|tor|plaenk> – Messungen zu drei Mängeln (29.12.): Pferde ineinander, Schützen auf der Stelle am Holztor, Plänkler laufen in eigene Linien
const {chromium}=require('playwright');const PORT=process.env.PORT||8772,WAS=process.argv[2]||'pferde';
let schlecht=0;const ok=(n,c,i='')=>{if(!c)schlecht++;console.log((c?'PASS ':'FAIL ')+n+'  '+JSON.stringify(i));};
const u=(s,volk,kultur,rolle,epoche,x,z,o)=>Object.assign({s,volk,kultur,rolle,epoche,x,z},o);
const R=(s,x,z,o)=>u(s,'rom','latein','cav',0,x,z,o),S_=(s,x,z)=>u(s,'rom','latein','sword',0,x,z);
(async()=>{const b=await chromium.launch(),err=[];
const seite=async q=>{const p=await b.newPage({viewport:{width:1194,height:834}});p.setDefaultTimeout(600000);p.on('pageerror',e=>err.push(e.message));await p.route(/fonts\.g/,r=>r.abort());
  await p.goto(`http://localhost:${PORT}/dev/proto/schlacht_spiel.html?g=${q}`);await p.waitForFunction(()=>window.SCHLACHT&&SCHLACHT.phase==='aufstellung',null,{timeout:400000});
  await p.evaluate(()=>{window.saat=s=>{let z=s*7919+17;Math.random=()=>{z=z+0x6D2B79F5>>>0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};});return p;};
const lade=(p,E,saat)=>p.evaluate(async([E,s])=>{saat(s);const S=SCHLACHT;if(S.phase!=='aufstellung')S.neu();await S.gefecht({id:'m'+s,n:'T',seiten:['A','B'],text:'',umgebung:'keine',einheiten:E});},[E,saat]);
if(WAS==='pferde'){
  const F={ // Reiter greifen Fußvolk von vier Seiten an · Reiter im Kessel · Reiter gegen Reiter
    umstellt:[R(0,-40,0),R(0,40,0),R(0,0,-40),R(0,0,40),S_(1,0,0),S_(1,170,140)],
    kessel:[R(0,0,0),R(0,170,-140),S_(1,0,18),S_(1,0,-18),S_(1,19,0),S_(1,-19,0)],
    reiter:[R(0,-10,-30),R(0,10,-30),R(1,-10,30),R(1,10,30)]};
  for(const art of(process.env.VAR||'alt,neu').split(',')){const p=await seite('niedrig&gel=plain&acker=0&wald=0'+(art==='alt'?'&pferde=alt':art==='neu'?'':'&'+art.replace(/;/g,'&')));
    for(const[n,E]of Object.entries(F)){const T={pp:0,pm:0,n:0,zit:0,zn:0,mitte:[],rest:[],feind:[]};
      for(let s=1;s<=4;s++){await lade(p,E,s);const r=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S.pause(true);
          const feind=S.units.map(v=>v.side);for(const v of S.units){const g=S.units.find(w=>w.side!==v.side&&Math.hypot(w.cx-v.cx,w.cz-v.cz)<90);if(g&&(v.def.reit||feind.includes(1)))S.angriff(v.i,g.i);}
          const seg=m=>{const sn=Math.sin(m.r)*.75,cs=Math.cos(m.r)*.75;return[m.x-sn,m.z-cs,m.x+sn,m.z+cs];};
          const ps=(px,pz,a)=>{const dx=a[2]-a[0],dz=a[3]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t);};
          const ss=(a,b)=>{const c=(o,p,q)=>(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]),A=[a[0],a[1]],B=[a[2],a[3]],C=[b[0],b[1]],D=[b[2],b[3]];if(c(A,B,C)*c(A,B,D)<0&&c(C,D,A)*c(C,D,B)<0)return 0;return Math.min(ps(a[0],a[1],b),ps(a[2],a[3],b),ps(b[0],b[1],a),ps(b[2],b[3],a));};
          const R={pp:0,pm:0,n:0,zit:0,zn:0};let alt={};
          for(let k=1;k<=900&&S.phase==='schlacht';k++){S.rechne(.05,1/20);S._gf();
            const zz=k%10===0,probe=k>=200&&(k%40===0),zitt=k>=200&&k%40<12;if(!probe&&!zitt)continue;
            const P=[],M=[];for(const v of S.units)for(const i of v.occ){if(i<0)continue;const m=S.bildMann(i);if(m.st>1)continue;m.i=i;m.r2=m.r;(m.reit?P:M).push(m);}
            if(zitt){for(const m of P){const a=alt[m.i];if(a&&a.d){const dx=m.x-a.x,dz=m.z-a.z;if(Math.hypot(dx,dz)>.015&&Math.hypot(a.dx,a.dz)>.015){R.zn++;if(dx*a.dx+dz*a.dz<0)R.zit++;}}alt[m.i]={x:m.x,z:m.z,dx:a?m.x-a.x:0,dz:a?m.z-a.z:0,d:1};}}else alt={};
            if(!probe)continue;const G=P.map(seg);
            P.forEach((m,a)=>{R.n++;if(P.some((o,b)=>b!==a&&Math.hypot(o.x-m.x,o.z-m.z)<2.2&&ss(G[a],G[b])<.55))R.pp++;if(M.some(o=>Math.hypot(o.x-m.x,o.z-m.z)<1.6&&ps(o.x,o.z,G[a])<.48))R.pm++;});}
          R.rest=S.units.map(v=>v.strength);return R;});
        T.pp+=r.pp;T.pm+=r.pm;T.n+=r.n;T.zit+=r.zit;T.zn+=r.zn;T.rest.push(r.rest);}
      const q=a=>+(100*a).toFixed(1);console.log('PFERDE '+art+' '+n+' Paare überlappend: Pferd-Pferd '+q(T.pp/T.n)+' %, Pferd-Mann '+q(T.pm/T.n)+' %, Richtungswechsel '+q(T.zit/Math.max(1,T.zn))+' % ('+T.zn+'), Rest '+JSON.stringify(T.rest));}
    await p.close();}
}else if(WAS==='tor'){
  const S0=[u(0,'rom','latein','sword',0,0,-70),u(0,'makedonien','griechisch','missile',0,30,-70,{variante:'bogen'}),u(1,'makedonien','griechisch','missile',0,-20,40,{variante:'bogen'}),u(1,'makedonien','griechisch','missile',0,20,40,{variante:'bogen'}),u(1,'rom','latein','sword',0,0,60),u(0,'makedonien','griechisch','missile',0,-30,-70,{variante:'bogen'}),u(0,'rom','latein','sword',0,50,-70)];
  const p=await seite('niedrig&gel=plain&klima=gemaessigt&mauer=2,2,stein,0,sturm&ring=3&saat=5');
  for(const[fp,saatN]of[[true,6],[true,2],[false,6],[false,3]]){await lade(p,S0,saatN);
    const r=await p.evaluate(([fp,s])=>{const S=SCHLACHT;saat(s);S.kiSeiten(false,false);S.units.forEach(v=>S.haltung(v.i,'halten'));S.start();S.pause(true);for(const i of[2,3])for(const id of[...S.units[i].occ])if(id>=0)S.stirb(id);
      const q=S._wa.L.find(q=>!q.k),dx0=q.x-S._ri.cx,dz0=(q.z||0)-S._ri.cz,l=Math.hypot(dx0,dz0);const aussen=m=>[q.x+dx0/l*m,(q.z||0)+dz0/l*m];
      for(const i of[1,5]){if(fp)S.faehigkeit(i,'feuerpfeil');const a=aussen(45);S.versetzen(i,a[0]+(i-3)*5,a[1]);S._stB(i,q);S.versetzen(i,S.units[i].destX,S.units[i].destZ);}
      const alt={},L=[];for(let k=1;k<=60&&!q.offen;k++){S.rechne(1,1/20);S._gf();if(k%2)continue;let steh=0,lauf=0,n=0,bsp=[],ohne=0;
        for(const i of[1,5]){const v=S.units[i];for(const id of v.occ){if(id<0)continue;const m=S._mann(id),b=S.bildMann(id);if(b.st>1)continue;n++;const a=alt[id];alt[id]={x:m.x,z:m.z,mun:m.mun};if(!a)continue;
            const weg=Math.hypot(m.x-a.x,m.z-a.z),geht=/geh|lauf|sturm|g_vor|g_seit|vorgehen/.test(b.clip||'');if(a.mun===m.mun)ohne++;
            if(geht&&weg<.4){lauf++;if(bsp.length<3)bsp.push({id,i,clip:b.clip,weg:+weg.toFixed(2),mov:m.mov,st:m.st,zuTor:+Math.hypot(m.x-q.x,m.z-(q.z||0)).toFixed(1),zuPlatz:+Math.hypot(m.x-m.tx,m.z-m.tz).toFixed(2),platzTor:+Math.hypot(m.tx-q.x,m.tz-(q.z||0)).toFixed(1),mun:m.mun,v:+Math.hypot(m.vx,m.vz).toFixed(2)});}}}
        L.push({k,n,stelle:lauf,ohne,dest:[1,5].map(i=>S.units[i].hasDest?1:0),st:[1,5].map(i=>S.units[i].state),bsp:k%20===0?bsp:undefined});}
      const D=[];for(const i of[1,5]){const v=S.units[i];for(const id of v.occ){if(id<0||D.length>5)continue;const m=S._mann(id),a=alt[id];if(!a||!m.mov||Math.hypot(m.x-a.x,m.z-a.z)>.3)continue;
          const N=[];for(const w of S.units)for(const j of w.occ)if(j>=0&&j!==id){const o=S._mann(j),d=Math.hypot(o.x-m.x,o.z-m.z);if(d<1)N.push({j,u:o.u,d:+d.toFixed(2),mov:o.mov,st:o.st,pz:+Math.hypot(o.tx-m.tx,o.tz-m.tz).toFixed(2)});}
          D.push({id,x:+m.x.toFixed(2),z:+m.z.toFixed(2),tx:+m.tx.toFixed(2),tz:+m.tz.toFixed(2),slot:m.slot,br:v.br,abx:v.abx,abz:v.abz,fk:+(v.fk||0).toFixed(2),N});}}
      return{L,D,offen:q.offen};},[fp,saatN]);for(const d of r.D)console.log('TORD '+JSON.stringify(d));
    const rel=r.L.filter(x=>x.k>=10);console.log('TOR feuer='+fp+' saat='+saatN+' auf der Stelle im Mittel '+(rel.reduce((a,x)=>a+x.stelle,0)/rel.length).toFixed(1)+' von '+rel[0].n+', Spitze '+Math.max(...rel.map(x=>x.stelle))+', ohne Schuss in 2 s '+(rel.reduce((a,x)=>a+x.ohne,0)/rel.length).toFixed(1));
    for(const x of r.L)if(x.bsp)console.log('TOR  t='+x.k+' '+JSON.stringify(x));}
}else{
  const p=await seite('niedrig&gel=plain&acker=0&wald=0');
  const P=(x,z)=>u(0,'makedonien','griechisch','missile',0,x,z,{variante:'pelta'});
  const F={davor:[P(0,0),S_(0,0,-16),u(1,'rom','latein','sword',0,0,45)],breit:[P(0,0),S_(0,-18,-18),S_(0,18,-18),S_(0,0,-22),u(1,'rom','latein','sword',0,0,45)],schraeg:[P(8,0),S_(0,-8,-15),u(1,'rom','latein','sword',0,30,40)]};
  for(const[n,E]of Object.entries(F))for(let s=1;s<=3;s++){await lade(p,E,s);
    const r=await p.evaluate(()=>{const S=SCHLACHT;S.kiSeiten(false,true);S.units[0].plaenk=true;S.units.forEach(v=>{if(v.side===0)S.haltung(v.i,v.i?'halten':'frei');});S.start();S.pause(true);const gegner=S.units.length-1;S.angriff(gegner,0);
      let max=0,sum=0,n=0,weich=0;for(let k=0;k<120;k++){S.rechne(.5,1/20);const a=S.units[0];if(a.rueck)weich++;if(a.state==='flieht'||a.strength<=0)break;
        const eig=[];for(const v of S.units)if(v.side===0&&v.i)for(const id of v.occ)if(id>=0){const m=S._mann(id);if(m.st<=1)eig.push(m);}
        let z=0,t=0;for(const id of a.occ)if(id>=0){const m=S._mann(id);if(m.st>1)continue;t++;if(eig.some(o=>Math.hypot(o.x-m.x,o.z-m.z)<1.1))z++;}
        const q=t?z/t:0;max=Math.max(max,q);sum+=q;n++;}
      return{max:+(max*100).toFixed(0),mittel:+(sum/n*100).toFixed(1),weich};});
    console.log('PLAENK '+n+' saat '+s+' Männer in eigenen Reihen: Mittel '+r.mittel+' %, Spitze '+r.max+' %, Ausweichschritte '+r.weich);}
}
ok('keine Seitenfehler',!err.length,err.slice(0,4));await b.close();process.exit(schlecht?1:0);})().catch(e=>{console.log('ABBRUCH',(e.stack||e.message).slice(0,600));process.exit(1);});
