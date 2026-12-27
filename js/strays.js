// How a street dog or cat decides. No picture, no sound, no three.js: js/more/animals_street.js gives these minds a body, S/tools/animallife.mjs runs them for 30 days without one.
// Nothing here knows a timetable. The clock only moves the world (sun, heat, people, open stalls, moths at the lamps); needs and nature answer to that. Hours are game hours; one game minute is one second.
const{PI,sin,cos,atan2,hypot,abs,min,max,floor,exp,sqrt}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),fr=x=>x-floor(x);
// the dice of the town: another number gives another town of animals (S/tools/animallife judges many of them)
export let SALT=0;export const hs=(a,b=0,c=0)=>fr(sin(a*127.1+b*311.7+c*74.7+SALT*2.399)*43758.5453);
let LIFE=null,FISH=null,W=null,CH=null,LM=[],NL={dog:7,cat:8};export const setup=o=>{W=o.W;CH=o.chunks;LM=o.LANDMARKS||[];if(o.looks)NL=o.looks;if(o.salt!==undefined)SALT=o.salt;if(o.life)LIFE=o.life};

// ---------- the world, as an animal needs it ----------
export const sun=h=>{const a=(h-6.95)/12.15*PI,x=cos(a),y=sin(a)*1.12,l=hypot(x,y,.2);return{x:x/l,y:y/l,z:.2/l}}; // as in js/sky.js
const PEOPLE=[[0,.06],[5,.04],[6,.18],[7.5,.55],[9,.72],[12,1],[14.5,.72],[17,.82],[19.5,1],[21.5,.68],[23,.24],[24,.06]];
export const people=h=>{let i=0;while(PEOPLE[i+1][0]<h)i++;const[a,u]=PEOPLE[i],[b,v]=PEOPLE[i+1];return u+(v-u)*(h-a)/(b-a)};
// geckos and moths at the lamps, small birds settling and waking, rats: most when the light goes and when it comes
export const prey=h=>max(exp(-(((h-6.6)/.95)**2)),exp(-(((h-19.5)/1.05)**2)),h>20||h<5.6?.30:.04);
const grid=(m,n,f)=>(x,z)=>{const k=floor(x/n)*100003+floor(z/n);let r=m.get(k);if(r===undefined)m.set(k,r=f((floor(x/n)+.5)*n,(floor(z/n)+.5)*n));return r};
const busyAt=grid(new Map(),10,(x,z)=>{const s=W.nearB(x,z,14).reduce((n,b)=>n+(b.st==0?1:0)+(b.pl?.length?1:0),0),r=W.roadAt(x,z,16,r=>r.c<6);return clamp(.03+s*.10+(r?.22:0))});
export const crowd=(x,z,h)=>busyAt(x,z)*people(h);
export const covered=(x,z)=>W.nearB(x,z,.1).some(b=>b.in&&W.pip(b.p,x,z));
// well inside the crown of a tree, where the rain comes through late: asked at the point itself and 1 m around it
export const crown=(x,z)=>!!W.treeShade&&[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([u,v])=>W.treeShade(x+u,z+v,null));
// is the sun behind a house here? march toward it over the roofs
export function shaded(x,z,h,s=sun(h)){if(s.y<.04||covered(x,z)||W.treeShade?.(x,z,s))return true;const l=hypot(s.x,s.z)||.01,t=s.y/l,y=W.H(x,z),B=W.nearB(x+s.x/l*9,z+s.z/l*9,10,1);for(let d=.7;d<18;d+=.7){const X=x+s.x/l*d,Z=z+s.z/l*d;for(const b of B)if((b.top??y+6)>y+d*t&&X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&W.pip(b.p,X,Z))return true}return false}
const shadeOf=(p,h)=>{const k=floor(h*2);return(p.sh??={})[k]??=p.car||p.under?1:shaded(p.x,p.z,h)?1:0};
/** a bank a paw cannot stand on: more than 60 cm up or down on a metre */
export const steep=(x,z)=>{const d=.4,H=W.H;return Math.abs(H(x+d,z)-H(x-d,z))>.48||Math.abs(H(x,z+d)-H(x,z-d))>.48};
export const free=(x,z,r,road=1)=>{const o={x,z};if(steep(x,z)||W.isWater(x,z)||W.collide(o,r))return false;if(road){if(W.onRoads?.(x,z,0).some(([r])=>r.c<6))return false;/* a wide road may lie under a nearer narrow one */const q=W.roadAt(x,z,12,e=>e.c<9);if(q&&q.d<q.r.w*(q.r.c>6?.6:1)+(q.r.c>6?0:.15))return false}return true};
// dogs keep away from mosques and suraus, and from the doors of eating places, further from Muslim ones
const HOLY=/masjid|surau|mosque|madrasah|musolla/i,HALAL=/nasi|kandar|mamak|mydin|warung|selera|melayu|tom ?yam|satay|sate|halal|roti|ayam|ali\b|mohd|muhammad|hameed|abdul|hassan|ibrahim|kak |mak |pak /i,EAT=/cafe|coffee|kopitiam|restaurant|eatery|food|bakery/i,box=(b,x,z)=>hypot(max(b.x0-x,0,x-b.x1),max(b.z0-z,0,z-b.z1)),names=b=>[b.n||'',...(b.pl||[]).map(p=>$c([0," | ",1],p[0],p[1]))].join(' ; ');
export const dogOk=grid(new Map(),6,(x,z)=>{if(LM.some(l=>HOLY.test(l.name||'')&&hypot(l.x-x,l.z-z)<(l.hide||30)+30))return false;for(const b of W.nearB(x,z,40)){const n=names(b),d=box(b,x,z);if(HOLY.test(n)||/worship/.test(n)&&!/temple|church|tokong|kuil|gereja|sri |sree|kwan|kuan|methodist|chapel/i.test(n)||EAT.test(n)&&d<(HALAL.test(n)?25:7))return false}return true});

// ---------- where they live: homes of one piece of the city, always the same ones ----------
export const MARKET=[960,85];const CELL=50;
export const nature=(s,k)=>{const f=i=>hs(s,i*7.3,k=='cat'?3:5);return{bold:f(1),lively:f(2),friendly:f(3),greedy:f(4),noisy:f(5),role:f(6)}}; // role: guard..stray for a dog, lounger..hunter for a cat
export function*homesOf(ch){const out=[],I=Object.fromEntries(ch.items),n=ch.C/CELL|0,mine=(x,z)=>x>=ch.ox&&x<ch.ox+ch.C&&z>=ch.oz&&z<ch.oz+ch.C;
  const items=(k,x,z,r)=>{const A=I[k],o=[];if(A)for(let e=0;e<A.length;e+=8){const d=hypot(A[e]-x,A[e+2]-z);if(d<r)o.push([A[e],A[e+2],A[e+3],d])}return o.sort((p,q)=>p[3]-q[3])},apart=(L,x,z,m)=>!L.some(q=>hypot(q.x-x,q.z-z)<m);
  const walls=(X,Z,R,s,N,ok,L)=>{const B=W.nearB(X,Z,R).filter(b=>b.st!==undefined&&b.p);for(let t=0,c=0;t<30&&c<N&&B.length;t++){const b=B[floor(hs(s,t,1)*B.length)],p=b.in&&hs(s,t,2)<.5?b.in:b.p,m=p.length/2,e=floor(hs(s,t,3)*m),f=(e+1)%m,dx=p[2*f]-p[2*e],dz=p[2*f+1]-p[2*e+1],l=hypot(dx,dz);if(l<1.6)continue;const u=.12+.76*hs(s,t,4),x0=p[2*e]+dx*u,z0=p[2*e+1]+dz*u;
      for(const q of[1,-1]){const x=x0-dz/l*q*.42,z=z0+dx/l*q*.42;if(hypot(x-X,z-Z)>R||!mine(x,z)||W.pip(b.in||b.p,x,z)||!free(x,z,.28)||!apart(L,x,z,2.5)||ok&&!ok(x,z))continue;L.push({x,z,k:b.in||b.pl?.length||b.st<3?'shop':'wall',ry:atan2(dx,dz)+(hs(s,t)<.5?PI:0),cov:covered(x,z)?1:0});c++;break}}};
  const kerb=(X,Z,R,s,N,on,L)=>{for(let t=0,c=0;t<60&&c<N;t++){const q=hs(s,t,7)*2*PI,r=R*sqrt(hs(s,t,8)),e=W.roadAt(X+sin(q)*r,Z+cos(q)*r,14,r=>r.c>3&&r.c<9);if(!e||on&&(e.r.c<6||e.r.w<1.9))continue;const p=e.r.p,i=e.i,dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1],l=hypot(dx,dz)||1,u=clamp(((X+sin(q)*r-p[2*i])*dx+(Z+cos(q)*r-p[2*i+1])*dz)/l,0,l),w=(on?e.r.w-.75:e.r.w+.75)*(hs(s,t,9)<.5?1:-1),x=p[2*i]+dx/l*u+dz/l*w,z=p[2*i+1]+dz/l*u-dx/l*w;
      if(hypot(x-X,z-Z)>R||!mine(x,z)||!free(x,z,.3,!on)||on&&W.onRoads?.(x,z,-.3).some(([r])=>r.c<6)||!dogOk(x,z)||!apart(L,x,z,3)||!on&&W.doorNear?.(x,z,1.1))continue;L.push({x,z,k:on?'road':'side',ry:atan2(dx,dz),cov:covered(x,z)?1:0,rc:e.r.c});c++}};
  // where one of them can be: rest, food, hunting; with what it is good for
  const dogArea=function*(X,Z,s,R=55){const L=[];kerb(X,Z,R*.55,s,4,0,L);yield;kerb(X,Z,R,s+.3,2,0,L);yield;kerb(X,Z,R*.6,s+.6,4,1,L);yield;walls(X,Z,R*.6,s+.1,2,dogOk,L);if(!L.length)return null;for(let t=0;t<120&&!L.some(p=>p.sun0);t++){yield;const q=hs(s,t,41)*2*PI,l=R*.62*sqrt(hs(s,t,42)),x=X+sin(q)*l,z=Z+cos(q)*l;if(mine(x,z)&&free(x,z,.3)&&dogOk(x,z)&&shaded(x,z,12.6)&&shaded(x,z,14)&&apart(L,x,z,2))L.push({x,z,k:covered(x,z)?'shop':(W.nearB(x,z,2).some(b=>b.st<3||b.pl?.length)?'shop':W.roadAt(x,z,9,r=>r.c<9)?.d<6?'side':'wall'),cov:covered(x,z)?1:0,ry:q,sun0:1})}for(const p of L){yield;p.c=hypot(p.x-X,p.z-Z)/R;p.view=W.nearB(p.x,p.z,7).length?0:1;p.t='rest'}
      let c=0;for(const k of['bags','bin'])for(const[x,z]of items(k,X,Z,R)){if(c>=4)break;yield;if(!dogOk(x,z)||!apart(L.filter(p=>p.t=='food'),x,z,9))continue;L.push({x:x+.55,z:z+.35,t:'food',k:'bin',c:hypot(x-X,z-Z)/R,q:k=='bags'?.55:.4});c++}return L};
  const catArea=function*(X,Z,s,zone,R=26){const L=[],way=(x,z)=>{for(let t=0;t<8;t++){let n=0;for(let l=.45;l<1.9;l+=.45){const o={x:x+sin(t*.785)*l,z:z+cos(t*.785)*l};if(W.collide(o,.13))break;n++}if(n==4)return true}return false},put=(x,z,k,o)=>{if(hypot(x-X,z-Z)<R&&apart(L,x,z,1.6)&&way(x,z))L.push({x,z,t:'rest',k,c:hypot(x-X,z-Z)/R,cov:covered(x,z)?1:0,...o})};
      for(const[x,z,ry]of items('table',X,Z,R).slice(0,3)){yield;if(!(W.roadAt(x,z,9,e=>e.c<7)?.d<2))put(x+.08,z,'table',{under:1,ry:ry+hs(x,z)*6})}for(const[x,z,ry]of items('kapcai',X,Z,R).slice(0,2)){yield;put(x,z,'seat',{bike:[x,z,ry],ry:ry+(hs(x,z)<.5?PI:0)})}yield;
      const B=W.nearB(X,Z,R).filter(b=>b.cols?.length);for(let t=0,c=0;t<14&&c<3&&B.length;t++){yield;const b=B[floor(hs(s,t,11)*B.length)],q=b.cols[floor(hs(s,t,12)*b.cols.length)];for(let v=0;v<6;v++){const an=v*1.047+hs(s,t)*6,x=q[0]+sin(an)*(q[2]+.26),z=q[1]+cos(an)*(q[2]+.26);if(hypot(x-X,z-Z)<R&&W.pip(b.p,x,z)&&free(x,z,.16)&&apart(L,x,z,1.6)){put(x,z,'tile',{ry:an+1.57});c++;break}}}
      {const w=[];yield;walls(X,Z,R,s+.2,2,null,w);for(const p of w){yield;put(p.x,p.z,'step',{ry:p.ry})}}yield;if(!L.length)return null;
      const F=[];if(FISH&&hypot(X-FISH.x,Z-FISH.z)<48){const a=hs(s,31)*6.28;F.push({x:FISH.x+sin(a)*3.4,z:FISH.z+cos(a)*3.4,k:'fish',q:1})}for(const b of W.nearB(X,Z,R))if(EAT.test(names(b))&&F.length<2){const f=W.frontOf(b,1.3);if(free(f[0],f[1],.2,0))F.push({x:f[0],z:f[1],k:'scraps',q:.75})}for(const[x,z]of items('bin',X,Z,R).slice(0,2))F.push({x:x+.5,z:z+.3,k:'bin',q:.4});for(const f of F)L.push({t:'food',c:min(1.4,hypot(f.x-X,f.z-Z)/R),...f});
      let c=0;for(const k of['lamp','epole'])for(const[x,z]of items(k,X,Z,R)){if(c>=3)break;yield;const q=hs(x,z)*6.28,x1=x+sin(q)*1.1,z1=z+cos(q)*1.1;if(!free(x1,z1,.2))continue;L.push({x:x1,z:z1,t:'hunt',k:'lamp',at:[x,z],c:hypot(x-X,z-Z)/R});c++}return L};
  // everybody knows one dry place: under a five-foot way, a porch, a roof on posts, the nearest there is
  // in the rain everybody needs a dry floor: a roof over the pavement, a table, a hut. A dog has friends, so it knows up to three. Where the houses have no arcade (the estates) the thick crown of a street tree must do, close to the trunk
  const dry=function*(L,X,Z,ok){const n0=()=>L.reduce((n,p)=>n+(p.t=='rest'&&(p.cov||p.under)?1:0),0),need=ok?3:1,R=ok?55:26;if(n0()>=need)return L;
    const put=(x,z,o)=>L.push({x,z,t:'rest',cov:1,view:0,c:min(1.4,hypot(x-X,z-Z)/R),dry:1,...o});
    for(let t=0,m=ok?330:150;t<m;t++){if(!(t%6))yield;const q=t*2.4,l=2+3.1*sqrt(t),x=X+sin(q)*l,z=Z+cos(q)*l;if(mine(x,z)&&covered(x,z)&&free(x,z,.26)&&(!ok||ok(x,z)&&apart(L,x,z,1.3))){put(x,z,{k:ok?'shop':'step',ry:q});if(n0()>=need)return L}}
    for(const k of['shelter','cart','table','bench'])for(const[x,z,ry]of items(k,X,Z,ok?60:38).slice(0,4)){yield;for(const[u,v]of[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]])if(mine(x+u,z+v)&&free(x+u,z+v,ok?.2:.13)&&(!ok||ok(x+u,z+v)&&apart(L,x+u,z+v,.9))){put(x+u,z+v,{k:'table',under:1,ry,cov:0});if(n0()>=need)return L;break}}
    if(ok)for(let t=0;t<330&&n0()<need;t++){if(!(t%6))yield;const q=t*2.4+1,l=2+3.1*sqrt(t),x=X+sin(q)*l,z=Z+cos(q)*l;if(mine(x,z)&&crown(x,z)&&free(x,z,.3)&&ok(x,z)&&apart(L,x,z,1.3))put(x,z,{k:'side',tree:1,ry:q})}
    return L};
  // in town most of them live at the street front, where the shops and the leftovers are; the others in the back lanes
  const street=(x,z,on)=>{const e=on&&W.roadAt(x,z,34,r=>r.c>3&&r.c<9);if(!e)return[x,z];const p=e.r.p,i=e.i,dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1],l=hypot(dx,dz)||1,u=clamp(((x-p[2*i])*dx+(z-p[2*i+1])*dz)/l,0,l),q=((x-p[2*i])*dz-(z-p[2*i+1])*dx>0?1:-1)*(e.r.w+1.6),X=p[2*i]+dx/l*u+dz/l*q,Z=p[2*i+1]+dz/l*u-dx/l*q;return mine(X,Z)?[X,Z]:[x,z]};
  // the coat that is furthest from its like. Homes keep 10 m from the edge of this piece of the city, so an unseen neighbour is never nearer than 20 m
  const inner=(x,z)=>x>ch.ox+10.1&&x<ch.ox+ch.C-10.1&&z>ch.oz+10.1&&z<ch.oz+ch.C-10.1,coat=(k,x,z,r)=>{const N=NL[k];let b=0,v=-1;for(let t=0;t<N;t++){const l=(floor(r*N)+t)%N,d=min(70,...out.filter(o=>o.k==k&&o.look==l).map(o=>hypot(o.x-x,o.z-z)));if(d>v+.01){v=d;b=l}}return b};
  // where life.js will put the fish stall
  if(!FISH&&LIFE&&hypot(max(ch.ox-MARKET[0],0,MARKET[0]-ch.ox-ch.C),max(ch.oz-MARKET[1],0,MARKET[1]-ch.oz-ch.C))<60)FISH=yield*LIFE.find('market',...MARKET);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const X=ch.ox+(i+.5)*CELL,Z=ch.oz+(j+.5)*CELL,ci=Math.round(ch.ox/CELL)+i,cj=Math.round(ch.oz/CELL)+j,h=k=>hs(ci,cj,k);yield;const B=W.nearB(X,Z,CELL/2).filter(b=>b.st!==undefined);if(!B.length)continue;
    const c=(...s)=>B.filter(b=>s.includes(b.st)).length,zone=hypot(X-MARKET[0],Z-MARKET[1])<62?'market':c(0)>2||c(0)&&!c(1,2)?'town':c(1,2)>2?'estate':c(3)?'flats':'edge',want=[];
    if(zone=='market')want.push('cat',h(1)<.7?'cat':0);else if(zone=='town'){if(h(1)>.08)want.push(h(2)<.72?'cat':'dog');if(h(1)>.58)want.push(h(3)<.6?'cat':'dog')}else if(zone=='estate'){if(h(1)<.40)want.push('gate');if(h(2)<.36)want.push('cat');if(h(3)<.24)want.push('dog')}else if(zone=='flats'){if(h(1)<.5)want.push('cat');if(h(2)<.25)want.push('dog')}else if(h(1)<.22)want.push(h(2)<.5?'dog':'cat');
    let kk=0;for(const w of want){if(!w)continue;kk++;yield;const id=ci+'_'+cj+'_'+kk,s=ci*3.17+cj*1.73+kk*.37;let H=null;
      if(w=='gate'){for(let t=0;t<5&&!H;t++){const b=B[floor(hs(ci,cj+t,20)*B.length)];if(!(b.st==1||b.st==2)||!(b.yd>3.2)||!inner(b.cx,b.cz)||out.some(o=>o.b===b))continue;const e=b.E[b.front],P=(u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz],U=e.L<9?e.L/2:3.4+floor(hs(ci,t,21)*max(1,floor(e.L/7)))*7;if(U+1.2>e.L&&e.L>=9)continue;const[x,z]=P(U,.8),y=P(U,b.yd-1);if(!dogOk(x,z)||W.pip(b.p,...y)||W.nearB(...y,.2).some(o=>o!==b&&W.pip(o.p,...y))||W.roadAt(...y,9,r=>r.c<9)?.d<2)continue;const r=min(1.6,e.L/2-.7);
          H={k:'dog',x,z,b,gate:{e,U,W:b.yd,r},collar:1,P:[[0,.8,1],[-r*.8,1.1,1],[r*.6,min(b.yd-1.1,3),1],[r*.7,b.yd-.9,0]].map(([u,v,cov],i)=>{const[x,z]=P(U+u,v);return{x,z,t:'rest',k:'yard',cov,c:.2*i,view:v>2?1:0,ry:atan2(e.nx,e.nz)+(hs(t,i)-.5)*2}})}}if(!H)continue}
      else for(let t=0;t<4&&!H;t++){yield;const[x0,z0]=street(ch.ox+i*CELL+5+h(10+kk+t*7)*(CELL-10),ch.oz+j*CELL+5+h(20+kk+t*7)*(CELL-10),zone=='town'&&h(60+kk)<.8);if(w=='cat'){const P0=yield*catArea(x0,z0,s+t*.13,zone),P=P0&&(yield*dry(P0,x0,z0)),q=P?P.findIndex(p=>p.t=='rest'&&inner(p.x,p.z)):-1;if(q<0)continue;P.unshift(...P.splice(q,1));if(zone=='town'&&out.filter(o=>hypot(o.x-P[0].x,o.z-P[0].z)<35).length>2)break;H={k:'cat',x:P[0].x,z:P[0].z,P}}else{if(!inner(x0,z0)||!dogOk(x0,z0))continue;const P=yield*dogArea(x0,z0,s+t*.13);if(P)yield*dry(P,x0,z0,dogOk);if(P)H={k:'dog',x:x0,z:z0,P}}}if(!H)continue;
      // it looks at the neighbours before it chooses its coat
      const look=coat(H.k,H.x,H.z,h(50+kk));
      const o={...H,id,s,look,size:.92+h(70+kk)*.16,zone,nat:nature(s,H.k),nm:h(80+kk)<(H.gate?.9:.5)?h(81+kk):null};if(H.gate)o.nat.role=.9;out.push(o);
      if(H.k=='dog'&&!H.gate&&h(90+kk)<(zone=='town'?.25:.5)){const m=h(91)<.4?2:1;for(let t=0;t<m;t++)out.push({k:'dog',x:H.x,z:H.z,P:H.P,id:id+'p'+t,s:s+.11*(t+1),look:coat('dog',H.x,H.z,h(95+t)),size:.9+h(92+t)*.15,lead:id,zone,nat:nature(s+.11*(t+1),'dog'),nm:h(94+t)<.35?h(95+t):null})}}}
  // one corner in each piece of the city where somebody stops in the evening with rice and kibble
  const dogs=out.filter(o=>o.k=='dog'&&!o.gate);if(dogs.length){let b=dogs[0],m=-1;for(const d of dogs){if(!d.P.some(p=>p.k=='side'))continue;const c=out.filter(o=>!o.gate&&hypot(o.x-d.x,o.z-d.z)<(o.k=='dog'?90:40)).length;if(c>m){m=c;b=d}}const p=b.P.find(p=>p.k=='side');if(!p)return out;const f={x:p.x,z:p.z,ry:p.ry,h:18.4+1.6*hs(ch.ox,ch.oz,5)};for(const o of out)if(!o.gate&&hypot(o.x-f.x,o.z-f.z)<(o.k=='dog'?110:45))o.feed=f;out.feed=f}
  return out}
export const feederAt=(f,day,h)=>{const t=f.h+(hs(day,f.x)-.5)*.7;return hs(day,f.z)>.12&&h>=t&&h<t+.55?t:0}; // comes on about seven evenings of eight, never at exactly the same minute

// ---------- one mind ----------
// env: {day,h,t,rain,thunder,life}; life = how much is going on (people, light)
export const envOf=(day,h,air)=>({day,h,t:air.t,rain:air.rain,thunder:air.thunder||0,sun:sun(h),life:.92*people(h)+.08*(h>6.9&&h<19.1?1:0)});
export const newMind=h=>({hunger:.4*hs(h.s,1)+.2,tired:hs(h.s,2)*.6,heat:0,wet:0,fear:0,bored:0,dirt:hs(h.s,3),k:'lie',k0:'rest',p:h.P[0],x:h.P[0].x,z:h.P[0].z,until:0,ate:{},used:{},T:0});
const ACTIVE={walk:1,patrol:1,food:1,eat:1,hunt:1,wait:1,meet:1};export const active=m=>!!(m.go||ACTIVE[m.k]),resting=m=>!m.go&&/^(sleep|lie|sit)$/.test(m.k);
// how hot it is to lie or walk there: 0 fine, 1 too hot. Sun counts, tiles and cement in the shade cool
const hot=(p,e,top=1)=>clamp((e.t+(shadeOf(p,e.h)?(p.k=='tile'||p.k=='yard'&&p.cov?-2.6:p.cov||p.under?-1.6:-.6):e.sun.y>0?6*e.sun.y:0)-29.5)/6.5,0,top);
const avail=(f,h,e,m)=>{let q=f.q;if(f.k=='fish')q=e.h>5.8&&e.h<10.3?1:0;else if(f.k=='scraps')q*=people(e.h)>.5?1:.15;else if(f.k=='bin')q*=.35+.65*people((e.h+22.5)%24);const l=m.ate[f.x];return l!==undefined&&m.T-l<4.5?q*(m.T-l)/9:q};
/** needs after dt hours at the present place and act. stir: how long the street has been awake; a dog gets up when it stays loud, not at the first bicycle */
export function needs(h,m,e,dt){m.stir=(m.stir??e.life)+(e.life-(m.stir??e.life))*min(1,dt/.8);const on=active(m),dog=h.k=='dog',n=h.nat,p=m.p;m.T+=dt;m.hunger=clamp(m.hunger+dt*(.075+.03*n.greedy));m.tired=clamp(m.tired+dt*(on?(dog?.125:.21)*(1.25-.5*n.lively):m.k=='sleep'?-.2:-.085));m.bored=clamp(m.bored+(on?-dt*.5:m.k=='sleep'?0:dt*(.16+.16*n.lively)));m.dirt=clamp(m.dirt+dt*.56);m.fear=max(0,m.fear-dt*2.2);
  const w=m.go||!p?hot({x:m.x,z:m.z,sh:{[floor(e.h*2)]:0}},e):hot(p,e);m.heat+=(w-m.heat)*min(1,dt*2.4);const dryHere=!m.go&&(p?.cov||p?.under);m.wet=clamp(m.wet+(e.rain>.1&&!dryHere?dt*9*e.rain:-dt*1.1))}
/** what now? every option gets need x how well it serves - way - danger; the best wins, the present one has a little credit. ctx: {others:[minds of pack], feeder, corner:{x,z,h,n}, warm:[places], danger(x,z)} */
export function choose(h,m,e,ctx={}){const dog=h.k=='dog',n=h.nat,R=[],out=!h.gate,way=p=>hypot(p.x-m.x,p.z-m.z)*(dog?.0035:.007),stale=p=>m.used?.[p.x]===undefined||m.p===p?0:.22*exp((m.used[p.x]-m.T)/9),air=hot({x:m.x,z:m.z,sh:{[floor(e.h*2)]:0}},e),wet=e.rain>.12?1:0,add=(k,p,u,dur)=>R.push([u+(m.p===p&&!m.go&&m.k0==k?(k=='rest'?.10+.32*m.tired/* the tired one stays lying, the rested one is easy to tempt */:.12):0)+(hs(h.s+m.T*9.7,R.length,e.day)-.5)*.12,k,p,dur]);
  const hidden=m.fear>.45;for(const p of ctx.extra?[...h.P,...ctx.extra]:h.P){if(p.t!='rest'||m.p!==p&&ctx.taken?.(p))continue;const b=crowd(p.x,p.z,e.h),D=hot(p,e,1.8);let u=.42+.80*m.tired-1.45*D-.30*p.c-(p.bad||0)*.25-way(p)-stale(p)-(hidden?b*.8:b*.22*(1.3-n.bold))+(wet?(p.cov||p.under?.55:-.9):0)+(hidden&&(p.cov||p.under)?.7:0);if(dog){u+=(p.dry&&!wet?-.2:0)+p.view*.07+(p.k=='road'?.066+.10*n.bold-.22*b:p.k=='side'?.08:p.k=='shop'?.03:0)}else u+=.28*clamp((29.5-e.t)/4)*(e.sun.y>.1&&!wet?1-shadeOf(p,e.h):0)+(p.k=='tile'||p.k=='step'&&p.cov?.20*clamp((e.t-29)/3)-.05:p.k=='seat'?.08+.15*clamp((29-e.t)/3):p.k=='table'?.17*people(e.h):p.k=='undercar'?-.12:0);add('rest',p,u,.5)}
  for(const p of ctx.warm||[])add('rest',p,.74+.5*m.tired+.42*clamp((30-e.t)/5+.35)*p.warm-(p.bad||0)*.3-way(p)-(wet?1:0),1);
  if(out){const go=(wet?-1:0)-(hidden?1.6:0),lv=.55+.75*n.lively;
    if(ctx.stay);else if(dog)add('patrol',null,(1.62*(m.stir??e.life)*lv-.44)+.30*m.bored-.45*air-.75*m.heat-.62*m.tired+go,.5);else add('patrol',null,.14+.42*(1-people(e.h))*lv+.42*prey(e.h)+.32*m.bored-.8*air-.55*m.tired+go,.35);
    for(const p of h.P)if(p.t=='food')add('food',p,1.25*m.hunger*avail(p,h,e,m)*(.75+.5*n.greedy)+(p.k=='fish'?.45*avail(p,h,e,m):0)-way(p)-.7*air-.35*crowd(p.x,p.z,e.h)*(1-n.bold)-(p.bad||0)*.3+go*.6-wet*.6,.25);else if(p.t=='hunt')add('hunt',p,.04+.92*prey(e.h)*(.55+.75*n.role)+.2*m.hunger-.35*m.tired-.85*air-way(p)+go,.4);
    if(ctx.feeder)add('feeder',ctx.feeder,1.35+.4*m.hunger-way(ctx.feeder)-.2*wet,.4);if(ctx.corner){const c=ctx.corner,q=exp(-(((e.h-c.h)/.9)**2))*clamp((c.n-1)/2);if(q>.05)add('wait',c,.55+1.0*q*(.5+.7*m.hunger)-way(c)*.7+go*.5,.5)}}
  R.sort((a,b)=>b[0]-a[0]);return{u:R[0][0],k:R[0][1],p:R[0][2],dur:R[0][3],all:R}}
// how it rests: curled asleep, head down, head up, sitting. Shade and few people make it let go
export function posture(h,m,e){const p=m.p,b=p?crowd(p.x,p.z,e.h):.3,s=p?shadeOf(p,e.h):1,q=clamp((.10+.62*m.tired+.26*s+(h.k=='cat'?.16:.06))*(1-.85*b)*(p?.k=='road'?.6:1)*(m.wet>.3?.2:1)*(1-m.fear)*(1-.35*(e.h>17&&e.h<21.5?1:0))),r=hs(h.s,m.T*3.3,9);if(m.dirt>.55&&hs(h.s,m.T*5.1,4)<.6)return'groom';return r<q?'sleep':r<q+(1-q)*(h.k=='cat'?.45:.72)?'lie':'sit'}
/** one step of the whole mind for something that has no body now: far away, or in the test. speed in metres per hour of the clock (1 m/s = 60) */
export function live(h,m,e,dt,ctx){needs(h,m,e,dt);if(m.go){const g=m.go,l=hypot(g.x-m.x,g.z-m.z),s=m.v*dt;if(l<=s){m.x=g.x;m.z=g.z;m.go=null;arrive(h,m,e)}else{m.x+=(g.x-m.x)/l*s;m.z+=(g.z-m.z)/l*s}return}
  if(m.T>=(m.pt||0)&&(resting(m)||m.k=='groom')){m.k=posture(h,m,e);m.pt=m.T+(m.k=='groom'?.075+.05*hs(m.T,1):m.k=='sleep'?.5+.7*hs(m.T,2):.12+.3*hs(m.T,3));if(m.k=='groom')m.dirt=0}
  if(m.T>=m.until||tooHot(m,e)||m.fear>.6&&!m.hid||e.rain>.12&&m.wet>.05&&m.p&&!m.p.cov&&!m.p.under&&!m.wr)start(h,m,e,choose(h,m,e,ctx?.(h,m)))}
/** lying in the sun until it is enough: get up now, not when the half hour is over */
export const tooHot=(m,e)=>m.heat>.6&&m.p&&!m.p.cov&&!m.p.under&&m.k!='food'&&m.T>(m.hx||0)&&hot(m.p,e)>.6?(m.hx=m.T+.6,true):false;
export function start(h,m,e,c){left(m,c);m.hid=m.fear>.6;m.wr=e.rain>.12;if(e.rain<.05)m.wr=0;const same=c.p&&c.p===m.p;m.k0=c.k;m.why=c.k;m.until=m.T+c.dur*(.6+.8*hs(m.T,h.s,8));
  if(c.k=='patrol'){const r=h.k=='dog'?32+20*h.nat.lively:10+9*h.nat.lively,a=hs(m.T,h.s,2)*2*PI,q=r*sqrt(hs(m.T,h.s,3));m.p=null;m.go={x:h.x+sin(a)*q,z:h.z+cos(a)*q};m.v=(h.k=='dog'?1.5:.8)*60*.8;m.k='walk';return}
  if(same&&!m.go){if(c.k=='rest'&&!resting(m)&&m.k!='groom'){m.k='lie';m.pt=m.T+.1}return}m.p=c.p;m.go={x:c.p.x,z:c.p.z};m.v=(h.k=='dog'?1.5:.8)*60;m.k='walk'}
/** a place just used is dirty and warm from the body: it takes another of its places for some hours */
export const left=(m,c)=>{if(m.k0=='rest'&&m.p&&c.p!==m.p)(m.used??={})[m.p.x]=m.T};
export function arrive(h,m,e){const k=m.k0;m.p?.t;if(k=='rest'){m.k='lie';m.pt=m.T+.03}else if(k=='food'){m.k='food';m.until=m.T+.12+.2*hs(m.T,4);const q=avail(m.p,h,e,m);m.ate[m.p.x]=m.T;m.hunger=max(0,m.hunger-.75*q);m.got=q;if(m.p.k=='fish')m.until=m.T+1.1+.5*hs(m.T,7)}else if(k=='feeder'){m.k='eat';m.hunger=max(0,m.hunger-.8);m.until=m.T+.35}else m.k=k=='patrol'?'patrol':k}

// ---------- what it does about you ----------
export const wary=(h,tr=0)=>clamp(1-(.62*h.nat.bold+.38*h.nat.friendly)*1.05-tr*.011+(h.fright||0)*.5);
/** metres at which it moves off. o: {run, stare (you walk straight at it), crouch, trust, day, perch} The same animal keeps nearly the same distance every day */
export const keep=(h,o={})=>(.35+3.9*wary(h,o.trust)**1.25)*(.9+.2*hs(h.s,o.day||0,6))*(o.stare?1.25:1)*(o.crouch?.38:1)*(o.perch?.62:1)+(o.run?1.8:0);
export const patience=h=>4+9*h.nat.friendly+(h.k=='cat'?0:6); // seconds of petting before it has had enough
/** the fastest a car may still go with an animal gap metres ahead of the bumper: full braking on a dry road, 8.5 m/s2, half a metre left */
export const safe=(gap,a=8.5)=>sqrt(2*a*max(0,gap-.5));
