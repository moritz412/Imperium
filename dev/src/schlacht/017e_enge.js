/* ====================================================================================================
   Enge (31.12.2026, Moritz: „Kommen Truppen auch in den engen Gängen gut klar und finden da dann andere Schlachten statt.“)
   Nur im Sturm auf Stadt und Burg. Regeln und Messwerte: dev/docs/enge.md. Schalter: ?enge=alt zeigt den Stand davor.
   ==================================================================================================== */
const ENGE_AN=!!WA&&new URLSearchParams(location.search).get('enge')!=='alt';
const ENGE_MESS={get f(){return{sX,sZ,sWY,sR,sSt,sFoe,sAct,sUnit,sSide,sSlot,sRt,NA};},h:H,wd:(x,z)=>wandD(z,x),wh:(x,z)=>wandHoehe(x,z),lt:(x,z)=>leiterT(x,z),q:(q,d,l)=>[qx(q,d,l),qz(q,d,l)],qf:q=>qf(q),frei:(q,u)=>wehrFrei(q,u),auf:(u,q)=>wehrAuf(u,q,true),ab:u=>wehrAb(u),push:(x,z,p,u)=>wandPush(x,z,p,BU?BU.v(u):false)?[_hx,_hz]:null,breit:(u,x,z,nx,nz)=>{let b=0;for(const s of[-1,1])for(let k=.25;k<=ENG_BREITE;k+=.25){if(wandPush(x+nx*s*k,z+nz*s*k,0,BU?BU.v(u):false))break;b+=.25;}return b;}};   // nur für Tests
