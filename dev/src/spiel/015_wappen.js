/* ===================== WAPPEN (Heraldik aus Pfaden, für Oberfläche und Fahnen) ===================== */
const HER=(()=>{
  const C=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  const E=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
  const R=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
  const P=pts=>'M'+pts.map(p=>p.join(' ')).join('L')+'Z';
  const MI=pts=>pts.map(([x,y])=>[100-x,y]);
  const rot=(deg,cx=50,cy=50)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,cx-cx*c+cy*s,cy-cx*s-cy*c];};
  const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
  const el=(d,c='M',o={})=>Object.assign({d,c},o);
  const wingL=[[50,34],[38,28],[24,20],[8,22],[16,30],[6,36],[18,40],[8,48],[22,50],[16,58],[30,58],[40,52],[46,48]];
  const eagleBody=[el(P(wingL)),el(P(MI(wingL))),el(P([[44,36],[56,36],[60,62],[50,76],[40,62]])),el(P([[42,70],[58,70],[64,88],[50,82],[36,88]])),el(R(41,74,4,9)),el(R(55,74,4,9))];
  const sword=[el(P([[47,8],[53,8],[55,64],[50,72],[45,64]])),el(R(34,64,32,6)),el(R(47,70,6,16)),el(C(50,90,5))];
  const key=[el(C(50,20,12)+C(50,20,6),'M',{ev:1}),el(R(46,31,8,52)),el(R(54,64,11,6)),el(R(54,75,11,6))];
  const crown=[el(P([[16,72],[20,32],[35,52],[50,24],[65,52],[80,32],[84,72]])),el(R(16,72,68,10)),el(C(20,29,4)),el(C(50,21,4)),el(C(80,29,4))];
  const torc=(()=>{const pts=[],a0=118,a1=422,ro=34,ri=24;for(let a=a0;a<=a1;a+=8){const r=a*Math.PI/180;pts.push([50+Math.cos(r)*ro,52+Math.sin(r)*ro]);}for(let a=a1;a>=a0;a-=8){const r=a*Math.PI/180;pts.push([50+Math.cos(r)*ri,52+Math.sin(r)*ri]);}const e=(a)=>{const r=a*Math.PI/180;return C(50+Math.cos(r)*29,52+Math.sin(r)*29,8);};return[el(P(pts.map(p=>p.map(v=>Math.round(v*10)/10)))),el(e(a0)),el(e(a1))];})();
  const G={
    eagle:[...eagleBody,el(C(50,28,8)),el(P([[55,26],[65,30],[55,33]])),el(C(52,26,1.6),'K')],
    dbleagle:[...eagleBody,el(C(41,26,7)),el(C(59,26,7)),el(P([[35,24],[26,28],[35,31]])),el(P([[65,24],[74,28],[65,31]]))],
    sun:[el(C(50,50,13)),...Array.from({length:16},(_,k)=>{const a=k*22.5,ro=k%2?34:42;return el(P([[50,50-17],[50+4,50-17],[50,50-ro],[50-4,50-17]]),'M',{m:rot(a)});})],
    star:[el(P(Array.from({length:16},(_,k)=>{const a=(k*22.5-90)*Math.PI/180,r=k%2?17:40;return[Math.round((50+Math.cos(a)*r)*10)/10,Math.round((50+Math.sin(a)*r)*10)/10];})))],
    crescent:[el('M64 18A34 34 0 1 0 64 82A27 27 0 1 1 64 18Z')],
    cross:[el(R(40,10,20,80)+'M14 34h72v20h-72Z')],
    tower:[el(P([[28,92],[28,40],[22,40],[22,22],[32,22],[32,30],[44,30],[44,22],[56,22],[56,30],[68,30],[68,22],[78,22],[78,40],[72,40],[72,92]])),el('M44 92V74a6 6 0 0 1 12 0V92Z','K'),el(R(47,46,6,10),'K')],
    crown,
    crowns:[...crown.map(e=>Object.assign({},e,{m:[0.46,0,0,0.46,4,2]})),...crown.map(e=>Object.assign({},e,{m:[0.46,0,0,0.46,50,2]})),...crown.map(e=>Object.assign({},e,{m:[0.46,0,0,0.46,27,44]}))],
    triskeles:[...[0,120,240].map(a=>el(P([[46,50],[44,16],[54,12],[74,16],[74,23],[56,23],[55,50]]),'M',{m:rot(a)})),el(C(50,50,9))],
    tanit:[el(P([[50,46],[24,92],[76,92]])),el(R(20,42,60,7)),el(R(20,30,6,14)),el(R(74,30,6,14)),el(C(50,28,11))],
    owl:[el(E(50,60,24,30)),el(P([[30,38],[32,20],[43,32]])),el(P([[70,38],[68,20],[57,32]])),el(C(41,46,9),'K'),el(C(59,46,9),'K'),el(C(41,46,3.5)),el(C(59,46,3.5)),el(P([[46,55],[54,55],[50,63]]),'K')],
    bull:[el(P([[34,34],[66,34],[62,62],[56,80],[44,80],[38,62]])),el(P([[34,36],[18,30],[10,12],[24,24],[38,30]])),el(P(MI([[34,36],[18,30],[10,12],[24,24],[38,30]]))),el(C(43,47,3),'K'),el(C(57,47,3),'K'),el(C(45,72,2.4),'K'),el(C(55,72,2.4),'K')],
    tree:[el(R(45,58,10,32)),el(C(50,34,20)),el(C(31,50,14)),el(C(69,50,14)),el(C(50,54,14))],
    horseshoe:[el('M28 16H42V54A8 8 0 0 0 58 54V16H72V54A22 22 0 0 1 28 54Z'),...[[35,26],[35,40],[65,26],[65,40]].map(([x,y])=>el(C(x,y,2.3),'K'))],
    sword,
    swords:[...sword.map(e=>Object.assign({},e,{m:rot(-34)})),...sword.map(e=>Object.assign({},e,{m:rot(34)}))],
    torc,
    ankh:[el(E(50,29,15,19)+E(50,29,7,11),'M',{ev:1}),el(R(24,48,52,9)),el(P([[45,57],[55,57],[58,92],[42,92]]))],
    anchor:[el(C(50,17,9)+C(50,17,4.5),'M',{ev:1}),el(R(32,30,36,7)),el(R(46,25,8,58)),el('M18 60L28 56Q32 80 50 82Q68 80 72 56L82 60L76 46L70 58Q66 74 50 74Q34 74 30 58L24 46Z')],
    keys:[...key.map(e=>Object.assign({},e,{m:rot(-32)})),...key.map(e=>Object.assign({},e,{m:rot(32)}))],
    lily:[el('M50 10Q63 32 55 56H45Q37 32 50 10Z'),el('M44 58Q20 60 16 40Q20 30 30 34Q24 44 44 50Z'),el('M56 58Q80 60 84 40Q80 30 70 34Q76 44 56 50Z'),el(R(32,56,36,7)),el('M44 63H56L60 82L50 76L40 82Z')],
    ship:[el(P([[10,60],[90,60],[78,80],[22,80]])),el(R(48,14,4,46)),el(P([[54,18],[84,40],[54,56]])),el(P([[46,22],[22,42],[46,54]]))],
    axe:[el(R(47,8,6,84)),el('M53 20Q84 12 88 40Q84 66 53 60Z'),el('M47 20Q16 12 12 40Q16 66 47 60Z')],
    wheel:[el(C(50,50,34)+C(50,50,26),'M',{ev:1}),el(C(50,50,8)),...[0,60,120].map(a=>el(R(47.5,24,5,52),'M',{m:rot(a)}))],
  };
  const GEN=['star','tower','crown','sun','wheel','axe','tree','crescent','swords','horseshoe','ship','lily','anchor','keys','bull','owl','torc','eagle','cross','ankh'];
  const DIVS=['plain','perpale','perfess','bend','chief','bordure','quarterly','chevron','plain','plain'];
  const SPEC={
    rom:{ch:'eagle',div:'plain',m:'g'},samniten:{ch:'bull',div:'chief',m:'s'},syrakus:{ch:'triskeles',div:'plain',m:'g'},karthago:{ch:'tanit',div:'bordure',m:'g'},
    massilia:{ch:'cross',div:'plain',m:'s',field:'#efe8d8',chf:'#2f5fb5'},arverner:{ch:'torc',div:'perpale',m:'g'},epirus:{ch:'tree',div:'plain',m:'g'},
    makedonien:{ch:'sun',div:'plain',m:'g'},athen:{ch:'owl',div:'plain',m:'s'},odrysen:{ch:'horseshoe',div:'perfess',m:'s'},keltiberer:{ch:'swords',div:'plain',m:'s'},
    etrusker:{ch:'wheel',div:'plain',m:'g'},tarent:{ch:'ship',div:'plain',m:'s'},sparta:{ch:'star',div:'chevron',m:'g'},ptolemaeer:{ch:'ankh',div:'plain',m:'s',field:'#c49a34',chf:'#1d1610'},
    seleukiden:{ch:'anchor',div:'plain',m:'g'},pergamon:{ch:'star',div:'bordure',m:'s'},bithynien:{ch:'crescent',div:'plain',m:'s'},pontus:{ch:'star',div:'perfess',m:'g'},
    illyrer:{ch:'ship',div:'perpale',m:'s'},dakier:{ch:'axe',div:'plain',m:'s'},numider:{ch:'horseshoe',div:'plain',m:'g'},lusitaner:{ch:'swords',div:'bend',m:'g'},belger:{ch:'axe',div:'chief',m:'g'},boier:{ch:'torc',div:'plain',m:'s'},
    gallier:{ch:'torc',div:'plain',m:'g'},germanen:{ch:'axe',div:'plain',m:'s'},briten:{ch:'wheel',div:'perpale',m:'s'},westgoten:{ch:'cross',div:'bordure',m:'g'},kiewer_rus:{ch:'crown',div:'plain',m:'g'},wikinger:{ch:'ship',div:'plain',m:'g'},
    osmanen:{ch:'crescent',div:'plain',m:'s',field:'#b32a2a'},polen:{ch:'eagle',div:'plain',m:'s',field:'#c0303f'},
    westrom:{ch:'eagle',div:'bordure',m:'g'},ostrom:{ch:'dbleagle',div:'plain',m:'g'},byzanz:{ch:'dbleagle',div:'plain',m:'g'},rhomaeer:{ch:'dbleagle',div:'bordure',m:'g'},hellenen:{ch:'owl',div:'bordure',m:'s'},
    mauren:{ch:'crescent',div:'perfess',m:'g'},franken:{ch:'lily',div:'plain',m:'g'},kirchenstaat:{ch:'keys',div:'plain',m:'g',field:'#b8302c'},langobarden:{ch:'cross',div:'perpale',m:'s'},
    bulgaren:{ch:'crown',div:'perfess',m:'s'},cordoba:{ch:'star',div:'plain',m:'g'},almohaden:{ch:'crescent',div:'bordure',m:'g'},frankreich:{ch:'lily',div:'plain',m:'g',field:'#2a4ea8'},
    hrr:{ch:'eagle',div:'plain',m:'g',field:'#d9b13e',chf:'#1d1610'},sachsen:{ch:'crown',div:'pales',m:'g'},angelsachsen:{ch:'cross',div:'plain',m:'g'},asturien:{ch:'cross',div:'plain',m:'g'},
    italien_staaten:{ch:'cross',div:'quarterly',m:'s'},serbien:{ch:'dbleagle',div:'plain',m:'s'},granada:{ch:'tower',div:'plain',m:'g'},marokko:{ch:'star',div:'plain',m:'g',field:'#a8282a',chf:'#2f7a3a'},
    frankreich_nz:{ch:'lily',div:'plain',m:'g',field:'#2a4ea8'},habsburg:{ch:'dbleagle',div:'plain',m:'g',field:'#e0bb44',chf:'#1d1610'},brandenburg:{ch:'eagle',div:'plain',m:'s',field:'#efe8d8',chf:'#b8302c'},
    england:{ch:'cross',div:'plain',m:'s',field:'#efe8d8',chf:'#b8302c'},kastilien:{ch:'tower',div:'plain',m:'g',field:'#b8302c'},moskau_gf:{ch:'crown',div:'plain',m:'g'},schweden:{ch:'crowns',div:'plain',m:'g',field:'#2a62b0'},
    italien:{ch:'star',div:'perpale',m:'s'},griechenland:{ch:'cross',div:'plain',m:'s',field:'#2f6fc0'},serbien_f:{ch:'cross',div:'perfess',m:'s'},frankreich_kaiser:{ch:'eagle',div:'plain',m:'g',field:'#22388f'},
    oesterreich:{ch:'dbleagle',div:'plain',m:'g',field:'#e7c95a',chf:'#1d1610'},preussen:{ch:'eagle',div:'plain',m:'s',field:'#efe8d8',chf:'#1d1610'},grossbritannien:{ch:'cross',div:'bordure',m:'g',field:'#b8302c'},
    spanien:{ch:'tower',div:'quarterly',m:'g',field:'#b8302c'},russland:{ch:'dbleagle',div:'plain',m:'g',field:'#d9b13e',chf:'#1d1610'},
    ostgoten:{ch:'eagle',div:'perfess',m:'g'},vandalen:{ch:'ship',div:'chevron',m:'g'},sizilien_kgr:{ch:'triskeles',div:'bordure',m:'g'},neapel:{ch:'lily',div:'bordure',m:'g'},venedig:{ch:'ship',div:'plain',m:'g',field:'#b8302c'},
    tunis:{ch:'crescent',div:'chief',m:'s'},fatimiden:{ch:'sun',div:'plain',m:'s'},mamluken:{ch:'crescent',div:'plain',m:'g'},aegypten:{ch:'crescent',div:'plain',m:'s',field:'#b8302c'},
    sassaniden:{ch:'sun',div:'bordure',m:'g'},abbasiden:{ch:'star',div:'plain',m:'g'},safawiden:{ch:'sun',div:'perfess',m:'g'},perser:{ch:'sun',div:'plain',m:'g'},armenien_r:{ch:'crown',div:'bordure',m:'g'},
    seldschuken:{ch:'horseshoe',div:'bordure',m:'g'},georgien_kgr:{ch:'cross',div:'quarterly',m:'s',field:'#efe8d8',chf:'#b8302c'},gepiden:{ch:'axe',div:'perpale',m:'g'},walachei:{ch:'eagle',div:'perfess',m:'g'},
    rumaenien:{ch:'eagle',div:'pales',m:'g'},hunnen:{ch:'horseshoe',div:'chevron',m:'g'},ungarn:{ch:'cross',div:'pales',m:'s'},burgunder:{ch:'bull',div:'plain',m:'g'},burgund_hz:{ch:'lily',div:'bend',m:'g'},
    niederlande:{ch:'crown',div:'plain',m:'g'},aragon:{ch:'crown',div:'pales',m:'g',field:'#b8302c'},sueben:{ch:'swords',div:'chief',m:'g'},portugal:{ch:'tower',div:'bordure',m:'g'},
    iren:{ch:'tree',div:'bordure',m:'g'},irland_l:{ch:'tree',div:'plain',m:'g'},alemannen:{ch:'swords',div:'perfess',m:'g'},rheinbund:{ch:'crown',div:'quarterly',m:'g'},thueringer:{ch:'tree',div:'perpale',m:'g'},
    skandinavier:{ch:'axe',div:'bordure',m:'g'},daenemark:{ch:'cross',div:'plain',m:'s',field:'#c42a2a'},balten:{ch:'tree',div:'perfess',m:'s'},litauen_gf:{ch:'sword',div:'plain',m:'s',field:'#b8302c'},
    wenden:{ch:'wheel',div:'perfess',m:'s'},polanen:{ch:'eagle',div:'plain',m:'s'},alanen:{ch:'horseshoe',div:'perpale',m:'g'},chasaren:{ch:'sun',div:'chevron',m:'g'},krimkhanat:{ch:'keys',div:'perfess',m:'g'},
    araber:{ch:'crescent',div:'plain',m:'s',field:'#2f7a3a'},aksum:{ch:'cross',div:'bordure',m:'g'},ghana:{ch:'sun',div:'plain',m:'g'},mali:{ch:'tree',div:'bordure',m:'g'},songhai:{ch:'horseshoe',div:'plain',m:'g'},
    azteken:{ch:'eagle',div:'plain',m:'g',field:'#2a8a7a'},inka:{ch:'sun',div:'plain',m:'g',field:'#a83a2a'},maya:{ch:'star',div:'chevron',m:'g'},tarasken:{ch:'owl',div:'plain',m:'g',field:'#8a4a6a'},muisca:{ch:'sun',div:'bordure',m:'g',field:'#7a5a1a'},mapuche:{ch:'star',div:'plain',m:'s',field:'#2a4a7a'},irokesen_v:{ch:'tree',div:'plain',m:'s',field:'#5a2a1a'},komantschen:{ch:'horseshoe',div:'plain',m:'g',field:'#8a4a1a'},mogulreich:{ch:'sun',div:'bordure',m:'g',field:'#2f6a3a'},
    vijayanagara:{ch:'tower',div:'plain',m:'g'},usa:{ch:'star',div:'pales',m:'s',field:'#2f4f8f'},marathen:{ch:'swords',div:'plain',m:'g',field:'#d0702a'},aethiopien:{ch:'crown',div:'plain',m:'g'},
    neuspanien_v:{ch:'tower',div:'quarterly',m:'g',field:'#b8302c'},neufrankreich:{ch:'lily',div:'plain',m:'g',field:'#2a4ea8'},virginia_c:{ch:'cross',div:'plain',m:'s',field:'#efe8d8',chf:'#b8302c'},
    brasilien_v:{ch:'tower',div:'bordure',m:'g'},mexiko:{ch:'eagle',div:'pales',m:'g'},
    qin:{ch:'tower',div:'plain',m:'g',field:'#2e2a28'},chu:{ch:'sun',div:'plain',m:'g',field:'#b8402a'},qi:{ch:'ship',div:'plain',m:'g'},zhao:{ch:'horseshoe',div:'plain',m:'s'},
    xiongnu:{ch:'horseshoe',div:'bordure',m:'g'},gojoseon:{ch:'tree',div:'plain',m:'g'},aulac:{ch:'tower',div:'chevron',m:'g'},funan:{ch:'ship',div:'bordure',m:'g'},
    nwei:{ch:'horseshoe',div:'chief',m:'g'},jin_s:{ch:'crown',div:'plain',m:'g'},rouran:{ch:'horseshoe',div:'perpale',m:'s'},goguryeo:{ch:'sun',div:'plain',m:'g',field:'#2a4a8a'},
    baekje:{ch:'tower',div:'bordure',m:'g'},silla:{ch:'crown',div:'plain',m:'g',field:'#1e3a6a'},yamato:{ch:'sun',div:'plain',m:'s',field:'#efe8d8',chf:'#b8302c'},
    heian:{ch:'wheel',div:'plain',m:'g'},srivijaya:{ch:'ship',div:'plain',m:'g',field:'#c87a2a'},song:{ch:'tower',div:'plain',m:'g',field:'#c84a3a'},liao:{ch:'sun',div:'perfess',m:'s'},
    xixia:{ch:'bull',div:'plain',m:'s'},goryeo:{ch:'crown',div:'bordure',m:'s',field:'#3a6ac8'},khmer:{ch:'tower',div:'plain',m:'g',field:'#4a8a5a'},daiviet:{ch:'star',div:'plain',m:'g',field:'#c8302a'},
    pagan:{ch:'tower',div:'chief',m:'g'},ming:{ch:'sun',div:'bordure',m:'g',field:'#c8302a'},joseon:{ch:'star',div:'plain',m:'s',field:'#2a5aa8'},shogunat:{ch:'wheel',div:'plain',m:'g',field:'#1d1610'},
    ayutthaya:{ch:'crown',div:'plain',m:'s',field:'#b8302c'},taungoo:{ch:'owl',div:'plain',m:'g'},malakka_s:{ch:'crescent',div:'plain',m:'g',field:'#2a8a5a'},nyuan:{ch:'horseshoe',div:'chevron',m:'s'},
    jurchen:{ch:'eagle',div:'plain',m:'g',field:'#4a5a8a'},qing:{ch:'sun',div:'plain',m:'s',field:'#e8c53a'},
    imagawa:{ch:'tree',div:'plain',m:'g',field:'#4a3a6a'},asakura:{ch:'wheel',div:'bordure',m:'s',field:'#2a5a5a'},miyoshi:{ch:'crowns',div:'plain',m:'g',field:'#6a2a2a'},takeda:{ch:'keys',div:'plain',m:'g',field:'#8a1a1a'},chosokabe:{ch:'star',div:'chief',m:'s',field:'#3a5a2a'},
    kereit:{ch:'cross',div:'plain',m:'g',field:'#2a4a6a'},merkit:{ch:'tree',div:'chief',m:'s'},tataren:{ch:'crescent',div:'perfess',m:'g'},naiman:{ch:'owl',div:'plain',m:'s',field:'#3a3a5a'},ongud:{ch:'tower',div:'bordure',m:'g'},jin_j:{ch:'sun',div:'plain',m:'g',field:'#a8822a'},
    mixteken:{ch:'sun',div:'chevron',m:'g',field:'#6a3a1a'},totonaken:{ch:'tree',div:'plain',m:'g',field:'#2a6a4a'},kiche:{ch:'owl',div:'bordure',m:'g',field:'#1a5a5a'},inka_n:{ch:'sun',div:'plain',m:'g',field:'#7a4a1a'},huascar:{ch:'sun',div:'bordure',m:'g',field:'#8a2a1a'},
    frei:{ch:'tree',div:'plain',m:'s'},
  };
  const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
  function spec(pid){if(SPEC[pid])return SPEC[pid];const h=hs(pid||'x');return{ch:GEN[h%GEN.length],div:DIVS[(h>>5)%DIVS.length],m:(h>>9)&1?'g':'s'};}
  const MET={g:'#e3bd5a',s:'#ece6d6'},DARK='#1d1610';
  function divShapes(div,w,h){
    switch(div){
      case'perpale':return[R(w/2,0,w/2,h)];case'perfess':return[R(0,h/2,w,h/2)];case'chief':return[R(0,0,w,h*0.28)];
      case'bend':return[P([[0,0],[w*0.26,0],[w,h*0.74],[w,h],[w*0.74,h],[0,h*0.26]])];
      case'bordure':{const b=w*0.1;return[R(0,0,w,h)+R(b,b,w-2*b,h-2*b)];}
      case'quarterly':return[R(w/2,0,w/2,h/2),R(0,h/2,w/2,h/2)];
      case'chevron':return[P([[0,h*0.72],[w/2,h*0.34],[w,h*0.72],[w,h*0.94],[w/2,h*0.56],[0,h*0.94]])];
      case'pales':return[R(w*0.2,0,w*0.2,h),R(w*0.6,0,w*0.2,h)];
    }return[];
  }
  function colors(pid,base){const sp=spec(pid),field=sp.field||base||'#888',met=MET[sp.m]||MET.g,div=sp.div||'plain';
    const strong=div==='perpale'||div==='perfess'||div==='quarterly'||div==='bend'||div==='pales';
    const chf=sp.chf||(strong?DARK:met),chs=sp.chf?(sp.chf===DARK?met:DARK):(strong?met:DARK);
    return{sp,field,met,div,chf,chs};}
  const fillOf=(c,K)=>c==='K'?K.chs:c==='F'?K.field:K.chf;
  const cache={};
  function svg(pid,base){
    const key=pid+'|'+base;if(cache[key])return cache[key];
    const K=colors(pid,base),shield='M5 5H95V58C95 88 74 106 50 116C26 106 5 88 5 58Z';
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><defs><clipPath id="c"><path d="${shield}"/></clipPath><linearGradient id="l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs><g clip-path="url(#c)"><rect width="100" height="120" fill="${K.field}"/>`;
    for(const d of divShapes(K.div,100,120))s+=`<path d="${d}" fill="${K.met}" fill-rule="evenodd"/>`;
    s+=`<g transform="translate(15 21) scale(0.7)">`;
    for(const e of G[K.sp.ch]||G.star)s+=`<path d="${e.d}" fill="${fillOf(e.c,K)}"${e.ev?' fill-rule="evenodd"':''}${e.c==='K'?'':` stroke="${K.chs}" stroke-width="3" stroke-linejoin="round"`}${e.m?` transform="matrix(${e.m.map(v=>Math.round(v*1000)/1000).join(' ')})"`:''}/>`;
    s+=`</g><rect width="100" height="120" fill="url(#l)"/></g><path d="${shield}" fill="none" stroke="#c99a48" stroke-width="5"/><path d="${shield}" fill="none" stroke="#5a3d17" stroke-width="1.2"/></svg>`;
    return cache[key]=s;
  }
  function url(pid,base){return`url('data:image/svg+xml,${encodeURIComponent(svg(pid,base)).replace(/'/g,'%27')}')`;}
  function paint(ctx,pid,base,w,h){
    const K=colors(pid,base);ctx.save();ctx.fillStyle=K.field;ctx.fillRect(0,0,w,h);ctx.fillStyle=K.met;
    for(const d of divShapes(K.div,w,h))ctx.fill(new Path2D(d),'evenodd');
    const sc=Math.min(w,h)*0.0078,ox=(w-100*sc)/2,oy=(h-100*sc)/2;ctx.translate(ox,oy);ctx.scale(sc,sc);ctx.lineJoin='round';ctx.lineWidth=3.2;
    for(const e of G[K.sp.ch]||G.star){ctx.save();if(e.m)ctx.transform(...e.m);const p=new Path2D(e.d);ctx.fillStyle=fillOf(e.c,K);ctx.fill(p,e.ev?'evenodd':'nonzero');if(e.c!=='K'){ctx.strokeStyle=K.chs;ctx.stroke(p);}ctx.restore();}
    ctx.restore();
    const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,0.18)');g.addColorStop(0.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,0.25)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }
  return{svg,url,paint,spec};
})();
function facPid(f){return S&&S.fac[f]&&S.fac[f].people||SLOT_PEOPLE[f]||f;}
function cst(f){const c=FACTIONS[f]?FACTIONS[f].color:'#888';return`--c:${c};--hb:${HER.url(facPid(f),c)}`;}
function cstP(pid){const c=PEOPLE[pid]?PEOPLE[pid].color:'#888';return`--c:${c};--hb:${HER.url(pid,c)}`;}
// Grundnamen (ohne eigene Volksnamen): eindeutig, nicht gleich den Namen besonderer Einheiten; Epoche 4 mit richtigen Rollen
const EPOCH_UNIT_NAMES=[null,
  {spear:'Speerträger',sword:'Kettenhemdkrieger',missile:'Bogenschützen',cav:'Panzerreiter',art:'Katapulte'},// v200: art fehlte (Anzeige „undefined“)
  {spear:'Lanzenknechte',sword:'Schwertknechte',missile:'Fußschützen',cav:'Lehnsreiter',art:'Bliden'},
  {spear:'Spießknechte',sword:'Degenfechter',missile:'Musketiere',cav:'Pistolenreiter',art:'Kanonen'},
  {spear:'Füsiliere',sword:'Sturminfanterie',missile:'Linieninfanterie',cav:'Linienkavallerie',art:'Feldartillerie'}];
// Grundnamen je Kulturkreis und Epoche (Index 1–4); fehlende Rollen fallen auf die europäischen Grundnamen zurück
const UNIT_CUL_NAMES={
  spaetrom:[null,{spear:'Limitanei',sword:'Comitatenses',missile:'Sagittarii',cav:'Catafractarii',art:'Onager'},{spear:'Stadtmiliz',sword:'Scholares',missile:'Bogenmiliz',cav:'Caballarii'},{spear:'Pikeniere der Legion',sword:'Rondartschiere',missile:'Musketiere',cav:'Gendarmen',art:'Kanonen'}],
  germ:[null,{spear:'Speerkrieger',sword:'Stammeskrieger',missile:'Bogenschützen',cav:'Gefolgschaftsreiter',art:'Katapulte'}],
  byz:[null,{spear:'Skutatoi',sword:'Comitatenses',missile:'Toxotai',cav:'Kataphraktarioi',art:'Onager'},{spear:'Skutatoi',sword:'Thematen-Fußvolk',missile:'Toxotai',cav:'Thematische Reiter'},{spear:'Pikeniere',sword:'Paramonai',missile:'Musketiere',cav:'Stradioten',art:'Kanonen'}],
  osman:[null,null,null,{spear:'Azaps',sword:'Yaya-Fußkämpfer',missile:'Tüfek-Schützen',cav:'Timarioten',art:'Kanonen'},{spear:'Nizam-Infanterie',sword:'Säbelfechter',missile:'Tüfek-Schützen',cav:'Timarioten',art:'Topçu-Batterien'}],
  italien:[null,null,null,{spear:'Pikeniere',sword:'Rondartschiere',missile:'Musketiere',cav:'Gendarmen',art:'Kanonen'}],
  orient:[null,{spear:'Speerkämpfer',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Wüstenreiter'},{spear:'Stadtmiliz',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Faris-Reiter'},
    {spear:'Lanzenträger',sword:'Säbelfechter',missile:'Musketenschützen',cav:'Reiterei',art:'Kanonen'},{spear:'Nizam-Infanterie',sword:'Säbelfechter',missile:'Musketenschützen',cav:'Reiterei',art:'Feldartillerie'}],
  pers:[null,{spear:'Paighan-Fußvolk',sword:'Dailamiten',missile:'Kamandaran',cav:'Asawaran'},{spear:'Speerkämpfer',sword:'Dailamiten',missile:'Bogenschützen',cav:'Ghulam-Reiter'},
    {spear:'Lanzenträger',sword:'Ghulam-Fußvolk',missile:'Tufangchi',cav:'Qizilbasch-Reiter',art:'Kanonen'},{spear:'Sarbaz-Infanterie',sword:'Säbelfechter',missile:'Tufangchi',cav:'Qizilbasch-Reiter',art:'Feldartillerie'}],
  afrika:[null,{spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Bogenschützen',cav:'Reiterkrieger'},{spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Bogenschützen',cav:'Lanzenreiter'},
    {spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Bogenschützen',cav:'Lanzenreiter',art:'Kanonen'},{spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Musketenschützen',cav:'Lanzenreiter',art:'Kanonen'}],
  indien:[null,{spear:'Patti-Fußvolk',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Ashvarohi-Reiter'},{spear:'Paik-Fußvolk',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Ashvarohi-Reiter'},
    {spear:'Speerträger',sword:'Schwertkämpfer',missile:'Barqandaz',cav:'Reiterei',art:'Kanonen'},{spear:'Speerträger',sword:'Schwertkämpfer',missile:'Barqandaz',cav:'Reiterei',art:'Feldartillerie'}],
  steppe:[null,{spear:'Lanzenkrieger',sword:'Säbelkrieger',missile:'Bogenschützen',cav:'Steppenreiter'},{spear:'Lanzenkrieger',sword:'Säbelkrieger',missile:'Bogenschützen',cav:'Steppenreiter'},
    {spear:'Lanzenkrieger',sword:'Säbelkrieger',missile:'Bogenschützen',cav:'Steppenreiter',art:'Kanonen'},{spear:'Lanzenkrieger',sword:'Säbelkrieger',missile:'Schützen',cav:'Steppenreiter',art:'Kanonen'}]};
Object.assign(UNIT_CUL_NAMES,{
  china:[null,{spear:'Speerträger',sword:'Dao-Kämpfer',missile:'Armbrustschützen',cav:'Panzerreiter'},{spear:'Speerträger',sword:'Dao-Kämpfer',missile:'Armbrustschützen',cav:'Panzerreiter'},
    {spear:'Langspeer-Infanterie',sword:'Dao-Kämpfer',missile:'Luntenschlossschützen',cav:'Reiterei',art:'Fo-lang-ji-Kanonen'},{spear:'Grünes Banner',sword:'Schwertkämpfer',missile:'Musketenschützen',cav:'Bannerreiter',art:'Kanonen'}],
  japan:[null,{spear:'Hoko-Speerträger',sword:'Tachi-Krieger',missile:'Bogenschützen',cav:'Berittene Krieger'},{spear:'Naginata-Kämpfer',sword:'Bushi',missile:'Bogenschützen',cav:'Berittene Bogenschützen'},
    {spear:'Ashigaru-Yari',sword:'Samurai',missile:'Ashigaru-Teppō',cav:'Berittene Samurai',art:'Kanonen'},{spear:'Ashigaru-Yari',sword:'Samurai',missile:'Teppō-Schützen',cav:'Berittene Samurai',art:'Kanonen'}],
  korea:[null,{spear:'Speerträger',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Panzerreiter'},{spear:'Speerträger',sword:'Schwertkämpfer',missile:'Bogenschützen',cav:'Byeolmuban-Reiter'},
    {spear:'Speerträger',sword:'Schwertkämpfer',missile:'Joseon-Bogenschützen',cav:'Reiterei',art:'Cheonja-Kanonen'},{spear:'Speerträger',sword:'Schwertkämpfer',missile:'Musketenschützen',cav:'Reiterei',art:'Kanonen'}],
  sea:[null,{spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Bogenschützen',cav:'Kriegselefanten'},{spear:'Speerkrieger',sword:'Schwertkrieger',missile:'Armbrustschützen',cav:'Kriegselefanten'},
    {spear:'Speerkrieger',sword:'Kris-Kämpfer',missile:'Musketenschützen',cav:'Kriegselefanten',art:'Lantaka-Geschütze'},{spear:'Speerkrieger',sword:'Kris-Kämpfer',missile:'Musketenschützen',cav:'Kriegselefanten',art:'Kanonen'}]});
function unitCulGroup(f,e){let c='';try{c=facCul(f);}catch(er){}if(e>=3&&facPid(f)==='osmanen')return'osman';if(e===3&&nzFrei()&&c==='latein')return/^(rom|westrom)$/.test(facPid(f))?'spaetrom':'italien';if(c==='griechisch')return e<=2||e===3&&nzFrei()?'byz':null;if(e===2&&spFrei()&&/^(rom|westrom)$/.test(facPid(f)))return'spaetrom';if(e===1){if(c==='latein')return'spaetrom';if(['germanisch','keltisch','britisch','iberisch','thrakisch'].includes(c))return'germ';}if(['arabisch','semitisch','aegyptisch','berber','kaukasisch'].includes(c))return'orient';if(c==='punisch')return e>=2?'orient':null;if(c==='persisch')return'pers';if(c==='afrikanisch'||c==='habescha')return'afrika';if(c==='indisch')return'indien';if(c==='steppe')return'steppe';if(c==='chinesisch')return'china';if(c==='japanisch')return'japan';if(c==='koreanisch')return'korea';if(c==='suedostasiatisch')return'sea';return null;}
const zaGen=e=>e===4?'Napoleons':EPOCHS[e].gen;   // „das Zeitalter Napoleons“ statt „das Zeitalter des Napoleonischen Zeitalters“
const EPOCHS=[
  {name:'Antike',gen:'der Antike',year:-300,ypt:20,look:{sea:'#2a5062',bg:'#16262e',tint:'#c9a86a',ta:0},lead:{type:'triangle',lp:2800},bpm:76},
  {name:'Völkerwanderung',gen:'der Völkerwanderung',year:400,ypt:14,look:{sea:'#2a4654',bg:'#131d24',tint:'#7d8a8e',ta:0.12},lead:{type:'sine',lp:2000},bpm:70,
    spawns:[{slot:'germanen',provs:["cherusker", "chatten", "semnonen"],army:['sword','sword','spear','missile','cav']},{slot:'briten',provs:["briganten", "corieltauver"],army:['sword','spear','missile','cav']},{slot:'iberer',provs:["carpetaner", "vaccaeer", "vettonen"],army:['sword','spear','missile','cav']},{slot:'araber',provs:["hedschas","yathrib","nadschd"],army:['sword','spear','missile','cav','cav']},{slot:'aksum',provs:["aksum","adulis","beja"],army:['spear','sword','missile','cav']}]},
  {name:'Mittelalter',gen:'des Mittelalters',year:900,ypt:17,look:{sea:'#233f4c',bg:'#11191f',tint:'#4e6a3a',ta:0.14},lead:{type:'square',lp:1300},bpm:66,
    spawns:[{slot:'slawen',provs:["neurer", "sewerien", "budiner"],army:['spear','sword','missile','cav']},{slot:'nord',provs:["viken", "svear", "gautar"],army:['sword','sword','spear','missile']},{slot:'ghana',provs:["ghana","audaghost","takrur"],army:['spear','sword','missile','cav']},{slot:'seldsch',provs:["chorasan","parthien","choresm"],army:['sword','missile','cav','cav','cav']},{slot:'swahili',provs:["kilwa","sansibar","mombasa"],army:['spear','sword','missile','missile']},{slot:'zimbabwe',provs:["zimbabwe","mapungubwe","butua"],army:['spear','spear','sword','missile']},{slot:'buganda',provs:["buganda","kitara"],army:['spear','spear','sword','missile']}]},
  {name:'Frühe Neuzeit',gen:'der Frühen Neuzeit',year:1500,ypt:8,look:{sea:'#3b5860',bg:'#1b2427',tint:'#b89c6e',ta:0.16},lead:{type:'sawtooth',lp:2200},bpm:84,
    spawns:[{slot:'osmanen',provs:["bithynien", "phrygien", "mysien", "lydien"],army:['sword','missile','cav','cav','art']},{slot:'polen',provs:["veneter_w", "kotiner", "lugier"],army:['spear','missile','cav','cav']},{slot:'azteken',provs:["tenochtitlan","veracruz","oaxaca"],army:['spear','spear','sword','sword','missile']},{slot:'inka',provs:["cusco","collao","lima","cajamarca"],army:['spear','spear','sword','missile','missile']},{slot:'maya',provs:["yucatan","guatemala"],army:['spear','spear','sword','missile']},{slot:'tarasken',provs:["michoacan","zacatecas"],army:['spear','sword','missile','missile']},{slot:'muisca',provs:["kolumbien"],army:['spear','spear','sword','missile']},{slot:'mapuche',provs:["araukanien","santiago"],army:['spear','spear','sword','missile']},{slot:'haudeno',provs:["irokesen","huronen"],army:['spear','sword','missile','missile']},{slot:'mogul',provs:["delhi","punjab","kabul"],army:['sword','missile','cav','cav','art']},{slot:'vijaya',provs:["vijayanagara","madurai","koromandel"],army:['spear','sword','missile','cav']}]},
  {name:'Napoleonisches Zeitalter',gen:'des Napoleonischen Zeitalters',year:1790,ypt:1,look:{sea:'#2c425c',bg:'#141b27',tint:'#8494a8',ta:0.14},lead:{type:'sawtooth',lp:1500},bpm:100,
    spawns:[{slot:'usa',provs:["neuengland","newyork","pennsylvanien","virginia"],army:['spear','spear','missile','missile','cav','art']},{slot:'marathen',provs:["dekkan","konkan","gondwana"],army:['spear','missile','cav','cav','cav']},{slot:'komantschen',provs:["texas","neumexiko"],army:['cav','cav','cav','missile','spear']}]},
];
// Epochendauer: frühestens 30 Runden (mit Zeitalterwende), spätestens 45. Die Jahre je Runde (EPOCHS.ypt) sind so gewählt, dass die Jahresgrenze (yearCapHit) etwa in Runde 35–36 greift und der Wechsel spätestens ~3 Runden danach kommt.
const EPOCH_MIN=30,EPOCH_MAX=45,EPOCH_TECHS=11,EPOCH_SHIELD=6;
const OAS_SPAWNS={
 1:[{slot:'nwei',provs:['shanxi','henan','zhili'],army:['cav','cav','missile','spear','sword']},{slot:'jin_s',provs:['jiangnan','zhejiang','hubei'],army:['spear','spear','missile','sword','cav']},
    {slot:'rouran',provs:['orchon','onon','selenge'],army:['cav','cav','cav','missile']},{slot:'goguryeo',provs:['pjongan','liaodong','hamgyong'],army:['spear','missile','cav','cav']},
    {slot:'baekje',provs:['gongju','jeolla'],army:['spear','sword','missile']},{slot:'silla',provs:['gyeongju'],army:['spear','sword','missile']},
    {slot:'yamato',provs:['kinai','chugoku'],army:['sword','spear','missile']},{slot:'srivijaya',provs:['srivijaya','sunda'],army:['spear','sword','missile']}],
 2:[{slot:'song',provs:['henan','jiangnan','zhejiang','shandong'],army:['spear','spear','missile','missile','sword','cav']},{slot:'liao',provs:['shangdu','zhili','hulunbuir'],army:['cav','cav','cav','missile','spear']},
    {slot:'xixia',provs:['hexi','amdo'],army:['cav','cav','spear','missile']},{slot:'goryeo',provs:['hanseong','pjongan','gyeongju'],army:['spear','missile','cav','sword']},
    {slot:'heian',provs:['kinai','owari','chugoku'],army:['sword','missile','cav']},{slot:'khmer',provs:['angkor','champa'],army:['spear','sword','missile','cav']},
    {slot:'daiviet',provs:['daiviet'],army:['spear','missile','sword']},{slot:'pagan',provs:['pagan','pegu'],army:['spear','missile','cav']}],
 3:[{slot:'ming',provs:['zhili','jiangnan','henan','zhejiang','lingnan'],army:['spear','spear','missile','missile','sword','cav','art']},{slot:'joseon',provs:['hanseong','gongju','gyeongju'],army:['spear','missile','missile','cav']},
    {slot:'shogunat',provs:['kanto'],army:['spear','missile','sword','cav']},{slot:'ayutthaya',provs:['ayutthaya','sukhothai'],army:['spear','sword','missile','cav']},
    {slot:'taungoo',provs:['pegu','pagan'],army:['spear','missile','cav','sword']},{slot:'malakka_s',provs:['malakka'],army:['spear','sword','missile']},
    {slot:'nyuan',provs:['orchon','khovd','dsungarei'],army:['cav','cav','cav','missile']},{slot:'jurchen',provs:['mandschurei'],army:['cav','cav','spear','missile']}]};
for(const e in OAS_SPAWNS)EPOCHS[e].spawns.push(...OAS_SPAWNS[e]);
const OAS_EVENTS=[{id:'kurultai',ep:2,year:1206,slot:'mongol_o',provs:['onon','orchon','selenge'],army:['cav','cav','cav','cav','cav','missile','missile','sword','cav'],
  log:'Kurultai am Onon: Temüdschin wird zum Dschingis Khan ausgerufen. Die Mongolen vereinen die Steppe.'}];
// Reichseinigung Japans (ab 1590): Das stärkste japanische KI-Reich unterwirft die übrigen japanischen KI-Häuser auf den Inseln und wird zum Tokugawa-Shogunat.
// Menschliche Spieler werden nie einverleibt; ist ein Mensch auf den Inseln vertreten, gibt es nur den Namenswechsel.
const JP_REGS=new Set(['jp_west','jp_mitte','jp_ost']);
function jpUnify(){if(!S||S.jpU||ep()<3||S.year<1590||!addonOn('as')||scenRule('noJpUnify'))return;S.jpU=1;
  const jp=PROV_DEF.map((d,i)=>JP_REGS.has(d.reg)&&isAct(i)?i:-1).filter(i=>i>=0),JS=new Set(jp),cnt={};
  for(const i of jp){const o=S.prov[i].owner;if(o&&o!=='frei'&&o!=='horde'&&facCul(o)==='japanisch')cnt[o]=(cnt[o]||0)+1;}
  const own=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);if(!own.length)return;const big=own[0];if(isHumanP(big))return;
  const hum=own.some(isHumanP),gone=[];
  if(!hum)for(const o of own.slice(1)){if(JP_COURT.has(S.fac[o].people))continue; // der Kaiserhof bleibt als Ehrenhof
    S.armies=S.armies.filter(a=>!(a.f===o&&JS.has(a.p)));for(const i of jp)if(S.prov[i].owner===o){transferProv(o,big,i);}gone.push(FACTIONS[o].name);}
  const old=FACTIONS[big].name;if(S.fac[big].people!=='tokugawa'&&!PLAYABLE.some(x=>x!==big&&alive(x)&&S.fac[x].people==='tokugawa')){S.fac[big].people='tokugawa';applyPeople(big);S.fac[big].was=old;}
  if(!S.shogun||!alive(S.shogun)||!isHumanP(S.shogun)){if(S.shogun&&S.fac[S.shogun])S.fac[S.shogun].shogun=null;S.shogun=big;S.fac[big].shogun=S.turn;}
  if(jp.some(i=>S.known&&S.known[i])||gone.length)addLog(gone.length?`Japan ist geeint: ${old} unterwirft ${gone.join(', ')}. Von Edo aus herrscht nun das ${FACTIONS[big].name}.`:`In Japan herrscht nun das ${FACTIONS[big].name}.`,true,'info');}
// Ernennung zum Shōgun: ein japanisches Reich ab Epoche 2 mit genug Provinzen auf den Inseln, wenn der Tennō-Hof schwächer ist.
// Der Hof (Yamato/Heian) bleibt als Ehrenhof bestehen; es gibt immer nur einen Shōgun.
const JP_COURT=new Set(['heian','yamato']);
function jpProvs(f){return provsOf(f).filter(i=>JP_REGS.has(PROV_DEF[i].reg));}
function shoCourt(){return PLAYABLE.find(x=>alive(x)&&JP_COURT.has(S.fac[x].people))||null;}
function shoSync(){if(S.shogun&&alive(S.shogun)&&S.fac[S.shogun].shogun)return;S.shogun=null;const x=PLAYABLE.find(y=>alive(y)&&['shogunat','tokugawa'].includes(S.fac[y].people));if(x){S.shogun=x;S.fac[x].shogun=S.fac[x].shogun||S.turn;}}
function shoCan(f){if(!S||!f||ep()<2||!addonOn('as')||!alive(f)||S.shogun===f)return false;const F=S.fac[f];if(facCul(f)!=='japanisch'||JP_COURT.has(F.people)||F.people==='emishi')return false;
  // KI erst ab der Zeit der Kriegerhäuser (Minamoto, 1192); der Spieler darf ab Epoche 2
  if(!isHumanP(f)&&S.year<1180)return false;
  const n=jpProvs(f).length;
  // Ein Mensch kann einen schwächeren KI-Shōgun ablösen (wie die Ashikaga die Kamakura); KI-Reiche nur, wenn das Amt frei ist
  if(S.shogun&&alive(S.shogun)&&(!isHumanP(f)||isHumanP(S.shogun)||jpProvs(S.shogun).length>=n))return false;
  const tot=PROV_DEF.filter((d,i)=>JP_REGS.has(d.reg)&&isAct(i)).length;if(n<Math.max(3,Math.ceil(tot*0.3)))return false;const c=shoCourt();return!(c&&c!==f&&jpProvs(c).length>=n);}
function shoAppoint(f){const F=S.fac[f],prev=S.shogun;if(prev&&prev!==f&&S.fac[prev]){S.fac[prev].shogun=null;if(alive(prev))try{relAdd(f,prev,-20,'Shōgun-Amt verloren');}catch(e){}}S.shogun=f;F.shogun=S.turn;addMod(f,'order',1,15,'Ernennung zum Shōgun');
  for(const pi of provsOf(f)){const P=S.prov[pi];P.dl=Math.min(100,(P.dl==null?60:P.dl)+15);}
  const c=shoCourt();if(c&&c!==f){try{relAdd(f,c,15,'Ernennung durch den Tennō');}catch(e){}const d=dip(f,c);if(d.st==='war'){d.st='peace';d.warT=null;}}
  if(f===S.player){addLog(`Der Tennō ernennt dich zum Shōgun. Du führst nun das Schwert des Reiches; der Kaiserhof bleibt als Ehrenhof in Kyōto. Ordnung +1 für 15 Runden, die Daimyō sind treuer, Sankin-kōtai kostet weniger.`,true,'good');try{chronAdd('hist','Ernennung zum Shōgun');}catch(e){}}
  else if(jpProvs(f).some(i=>S.known&&S.known[i]))addLog(`Der Tennō ernennt den Herrn von ${FACTIONS[f].name} zum Shōgun.`,true,'info');}
function shoTick(){if(!S||ep()<2||!addonOn('as')||scenRule('noJpUnify'))return;shoSync();if(S.shogun)return;
  for(const f of PLAYABLE){if(isHumanP(f)||!shoCan(f))continue;if(Math.random()<0.04){shoAppoint(f);return;}}}
function shoEvents(f){const F=S.fac[f];if(!F||scenRule('noJpUnify')||!shoCan(f)||(F.shoAsk!=null&&S.turn-F.shoAsk<25))return[];F.shoAsk=S.turn;const gift=Math.round(80*EPOCH_COST[ep()]);
  return[{E:{id:'shogun',img:'hist_kroenung',eb:'Kaiserhof',title:()=>'Der Tennō ruft',text:()=>`Deine Krieger halten große Teile der Inseln, der Hof in Kyōto ist schwach. Gesandte des Tennō bieten dir das Amt des Shōgun an: Oberbefehl über alle Krieger des Reiches und die Aufsicht über die Daimyō. Der Kaiser bliebe als Ehrenhof bestehen.`,
    opts:[{label:'Die Ernennung annehmen',desc:()=>`Geschenke an den Hof ${gift} Gold · Titel Shōgun, Ordnung +1 (15 R.), Daimyō-Treue +15 und dauerhaft höher, Sankin-kōtai 30 % billiger`,cost:()=>gift,fx:ff=>{shoAppoint(ff);return null;}},
      {label:'Ablehnen',desc:()=>'Der Hof bietet es später vielleicht erneut an',fx:ff=>null}]},ctx:{}}];}
function oasEvents(){if(!S||scenNoEpoch())return;S.oasEv=S.oasEv||{};try{jpUnify();}catch(e){console.warn('jpUnify',e);}try{shoTick();}catch(e){console.warn('Shogun',e);}
  for(const ev of OAS_EVENTS){if(S.oasEv[ev.id]||ep()!==ev.ep||S.year<ev.year)continue;S.oasEv[ev.id]=1;if(S.addons&&S.addons.as===false)continue;
    const F=S.fac[ev.slot];if(!F||F.alive)continue;const ps=ev.provs.map(id=>PI[id]).filter(i=>i!=null&&isAct(i)&&!isHumanP(S.prov[i].owner));if(!ps.length)continue;
    const prev=new Set(ps.map(i=>S.prov[i].owner).filter(o=>o!=='frei'));S.armies=S.armies.filter(a=>!ps.includes(a.p)||isHumanP(a.f));
    for(const k in S.dip){const[a,b]=k.split('|');if(a===ev.slot||b===ev.slot)delete S.dip[k];}for(const x in S.fac){const M=S.fac[x].met;if(M)delete M[ev.slot];}
    Object.assign(F,{gold:450*EPOCH_COST[ep()],alive:true,born:true,was:null,people:SLOT_PEOPLE[ev.slot],res:null,saved:{},taxRate:'normal'});if(!F.tech)F.tech={};grantOldTechs(F,ep());applyPeople(ev.slot);
    ps.forEach((pi,k)=>{const P=S.prov[pi];P[OWN()]=ev.slot;P.unrest=0;P.build=null;P.b.barracks=Math.max(1,P.b.barracks);createArmy(ev.slot,pi,k===0?ev.army:ev.army.slice(0,4),1);});
    for(const o of prev)if(alive(o)&&!atWar(ev.slot,o)){dip(ev.slot,o).st='war';dip(ev.slot,o).warT=0;}
    addLog(ev.log,true,'warn');}}
