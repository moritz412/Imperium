// Wer hält eine beendete Schlacht fest? Kürzester Weg von der Wurzel zu jedem Objekt mit Feld __marke<i> im Speicherabbild (speicher_mess.js, HALTER=1).
module.exports=async p=>{await p.evaluate(()=>{window.__f=null;},0);await p.evaluate(()=>(window.__w||[]).forEach((w,i)=>{const a=w.deref();if(a)a['__marke'+i]={i};}));
 const c=await p.context().newCDPSession(p),T=[];c.on('HeapProfiler.addHeapSnapshotChunk',x=>T.push(x.chunk));await c.send('HeapProfiler.collectGarbage');await c.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});
 const H=JSON.parse(T.join('')),M=H.snapshot.meta,N=H.nodes,E=H.edges,S=H.strings,nf=M.node_fields.length,ef=M.edge_fields.length,nT=M.node_types[0],eT=M.edge_types[0],n=N.length/nf,first=new Int32Array(n+1);
 for(let i=0,e=0;i<n;i++){first[i]=e;e+=N[i*nf+4]*ef;first[i+1]=e;}
 const vor=new Int32Array(n).fill(-1),kante=new Int32Array(n),Q=[0];vor[0]=0;for(let h=0;h<Q.length;h++){const i=Q[h];for(let e=first[i];e<first[i+1];e+=ef){const t=eT[E[e]],z=E[e+2]/nf;if(t==='weak'||vor[z]>=0)continue;vor[z]=i;kante[z]=e;Q.push(z);}}
 const name=i=>nT[N[i*nf]]+':'+S[N[i*nf+1]].slice(0,60),kn=e=>{const t=eT[E[e]];return t==='element'||t==='hidden'?'['+E[e+1]+']':S[E[e+1]].slice(0,40);};
 for(let i=0;i<n;i++)for(let e=first[i];e<first[i+1];e+=ef){if(eT[E[e]]!=='property'||!/^__marke/.test(S[E[e+1]]))continue;const W=[];for(let x=i;x;x=vor[x])W.unshift('.'+kn(kante[x])+' → '+name(x));console.log('HALTER',S[E[e+1]],vor[i]<0?'nur schwach':W.slice(0,40).join('\n   '));}};
