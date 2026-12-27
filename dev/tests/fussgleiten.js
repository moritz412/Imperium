// Fußgleiten in cm je Schritt, reiner Node-Lauf ohne Browser:  node fussgleiten.js [ordner neu] [git-Stand alt | ordner alt]
// Misst je Bein, wie weit der tiefste Punkt der Sohle bzw. des Hufs während der Stütze über den Boden rutscht, beim Tempo der Einheit und mit der Abspielrate des Spiels
// (Tempo / speed des Clips; seit 27.12. auch / Körpergröße). Bodenkontakt: Punkt höchstens 1,2 cm über seinem tiefsten Stand. Beispiel: node fussgleiten.js ../proto/figuren a19ee36
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const NEU=process.argv[2]||path.join(__dirname,'../proto/figuren'),ALT=process.argv[3]||'a19ee36';
const lies=(q,a)=>JSON.parse(fs.existsSync(q)?fs.readFileSync(path.join(q,'b2_'+a+'.json')):execFileSync('git',['show',q+':dev/proto/figuren/b2_'+a+'.json'],{cwd:__dirname,maxBuffer:1<<26}));
function paket(d){const u=b=>{const x=Buffer.from(b,'base64');return x.buffer.slice(x.byteOffset,x.byteOffset+x.length);};return{d,n:d.bones.length,nm:d.bones.map(b=>b.n),Q:new Int16Array(u(d.q)),H:new Float32Array(u(d.hip)),J:d.j};}
function dreh(P,f,b,x,y,z){const w=(f*P.n+b)*4,Q=P.Q,a=Q[w]/32767,e=Q[w+1]/32767,c=Q[w+2]/32767,q=Q[w+3]/32767,tx=2*(e*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-e*x);return[x+q*tx+e*tz-c*ty,y+q*ty+c*tx-a*tz,z+q*tz+a*ty-e*tx];}
function ort(P,f,b){const k=[];for(let i=b;i>=0;i=P.d.bones[i].p)k.unshift(i);let X=[P.H[f*3],P.H[f*3+1],P.H[f*3+2]];for(let m=1;m<k.length;m++){const p=k[m-1],i=k[m],v=dreh(P,f,p,...[0,1,2].map(q=>P.J[i][q]-P.J[p][q]));X=X.map((x,q)=>x+v[q]);}return X;}
function sohlen(P){   // je Bein: [Knochen, Punkt in Ruhelage] … (vorn = -y)
  if(P.nm.includes('LeftFoot'))return['Left','Right'].map(S=>{const f=P.nm.indexOf(S+'Foot'),t=P.nm.indexOf(S+'ToeBase'),x=P.J[f][0];return[[f,[x,.046,0]],[f,[x,-.162,0]],[t,[x,-.225,0]]];});
  const el=P.nm.includes('el_becken');return['hl','hr','vl','vr'].map(l=>{const f=P.nm.indexOf((el?'el_':'pf_')+l+(el?'_fuss':'_huf')),[x,y]=P.J[f],q=el?[.13,-.20]:l[0]==='h'?[.03,-.17]:[.02,-.145];return q.map(o=>[f,[x,y+o,0]]);});}
function gleiten(P,clip,v,rate,gr){   // cm je Schritt (eine Stützphase), Mittel über alle Beine
  const c=P.d.clips.find(c=>c.n===clip),L=c.len;let sum=0;const B=sohlen(P);
  for(const b of B){const pt=[];for(let f=0;f<L;f++)pt.push(b.map(([k,p])=>{const X=ort(P,c.row+f,k),w=dreh(P,c.row+f,k,...p.map((q,i)=>q-P.J[k][i]));return X.map((x,i)=>(x+w[i])*gr);}));
    const tief=pt.map(q=>Math.min(...q.map(p=>p[2]))),lo=Math.min(...tief);
    for(let f=0;f<L;f++){const g=(f+1)%L;if(tief[f]>lo+.012||tief[g]>lo+.012)continue;let i=0,m=9;b.forEach((_,k)=>{const h=pt[f][k][2]+pt[g][k][2];if(h<m){m=h;i=k;}});sum+=Math.hypot(pt[g][i][0]-pt[f][i][0],pt[g][i][1]-pt[f][i][1]-v/30/rate);}}
  return sum/B.length*100;}
const kl=(a,b,x)=>Math.max(a,Math.min(b,x)),GR=[.91,.98,1.05];
// [Name, Paket, Clip, Tempo der Einheit m/s, alte Rate(sp, speed), neue Rate(sp, speed)]
const F0=(s,r)=>kl(.55,1.6,s/r),F1=(s,r)=>kl(.5,1.9,s/r),P0=(s,r)=>kl(.5,1.7,s/r),P1=(s,r)=>kl(.4,1.75,s/r),E1=(s,r)=>kl(.4,1.8,s/r);
const L=[['Fußvolk gehen','schwert','gehen',1.35,F0,F1],['Fußvolk vorgehen','schwert','vorgehen',1.35,F0,F1],['Fußvolk laufen','schwert','laufen',3.8,F0,F1],['Fußvolk Sturm','speer','sturm',3.6,F0,F1],['Fliehende','schwert','fliehen',3.8,s=>kl(.7,1.5,s/(3.8*.9)),(s,r)=>kl(.55,1.7,s/r)],['Musketier gehen','muskete','gehen',1.35,F0,F1],
 ['Pferd Schritt','pferd','schritt',1.8,P0,P1],['Pferd Trab','pferd','trab',3.5,P0,P1],['Pferd Galopp','pferd','galopp',7,P0,P1],['Pferd Ansturm','pferd','ansturm',8,P0,P1],['Kamel Schritt','kamel','schritt',1.8,P0,P1],['Kamel Trab (Pass)','kamel','trab',3.5,P0,P1],['Kamel Galopp','kamel','galopp',7,P0,P1],
 ['Elefant gehen','elefant','gehen',1.6,s=>kl(.5,1.7,s/1.8),E1],['Elefant Ansturm','elefant','ansturm',5,s=>kl(.6,1.3,s/5.5),E1]];
const C={},hol=(q,a)=>C[q+a]||(C[q+a]=paket(lies(q,a)));let max=0;
console.log('Fußgleiten in cm je Schritt (Mittel über kleine, mittlere, große Figuren)\n'+'Gangart'.padEnd(20)+'Tempo'.padStart(8)+'vorher'.padStart(9)+'nachher'.padStart(9)+'  Schritte/s nachher');
for(const[n,a,c,v,r0,r1]of L){const A=hol(ALT,a),N=hol(NEU,a),s0=A.d.clips.find(q=>q.n===c).speed,k=N.d.clips.find(q=>q.n===c),m=f=>GR.reduce((x,g)=>x+f(g),0)/3;
  const x=m(g=>gleiten(A,c,v,r0(v,s0),g)),y=m(g=>gleiten(N,c,v,r1(v,k.speed*g),g));max=Math.max(max,y);console.log(n.padEnd(20)+(v.toFixed(1)+' m/s').padStart(8)+x.toFixed(1).padStart(9)+y.toFixed(1).padStart(9)+(2*30/k.len*r1(v,k.speed*.98)).toFixed(1).padStart(8));}
console.log((max<8?'PASS':'FAIL')+' größtes Gleiten nachher '+max.toFixed(1)+' cm (Grenze 8)');process.exit(max<8?0:1);
