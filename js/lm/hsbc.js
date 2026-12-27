// Hongkong and Shanghai Bank, Ipoh Old Town (opened 1931), built from photos. Long front = Jalan Sultan Yusuf (local +z), short front = Jalan Tun Sambanthan (local +x), round corner between.
// Arcaded base with mezzanine, two floors behind giant columns, attic under a tiled eave, four roof blocks and a ringed lantern with a dark cone.
import {Kit,mat,T} from './kit.js';import {lime,pane,inside,weeds} from './old.js';import {float,step,vec2} from 'three/tsl';
const PAINT='white'; // 'pink' = pink and white (photos of about 2009 to 2012), 'white' = white all over (photos of 2019 and 2020)
const L=-17.1,R=17.1,F=8.75,B=-8.75,CR=6,CX=R-CR,CZ=F-CR,Q=Math.PI/4,D=Math.PI/180; // outline; centre and radius of the round corner
const G=7.9,E=14.5,A=16.3,S=19.2,W=2.42,U=i=>.35+i*W; // floor of the columns, entablature, attic, eave; bay width and column lines from the corner
export const info={id:'hsbc',name:'HSBC Ipoh (Hongkong and Shanghai Bank Building)',cat:'bank',x:466.5,z:-26,ry:1.2822,hide:8,clear:18,label:33,
  solid:[[(L+CX)/2,0,CX-L,F-B],[(CX+R)/2,(CZ+B)/2,CR,CZ-B],[CX+1.5,CZ+1.5,8.4,4.24,Q],[CX+2.12,CZ+2.12,5,6,Q]],enter:[CX+5.5,CZ+5.5]};
// deep shade behind the arches and in the round corner loggia
const DIM=['hs',q=>{const o=float(CR).sub(q.xz.sub(vec2(CX,CZ)).length()).toVar(),e=inside(q,[[L,B,CX,F],[CX,B,R,CZ]]).max(o).toVar(),low=step(q.y,7.1),log=step(CX,q.x).mul(step(CZ,q.z)).mul(step(G-.1,q.y)).mul(step(q.y,E+.05));return e.sub(.5).div(2.2).clamp(0,1).mul(q.y.div(7).clamp(0,1).mul(.3).add(.7)).mul(low).mul(.62).max(o.sub(.9).div(3).clamp(0,1).mul(log).mul(.42)).oneMinus()}];
const mt=()=>{const p=PAINT=='pink';return{w:lime(0xf6f5f1,{age:.2,ledges:[7.25,E+1.35,S-.1,25.1],foot:.7,dim:DIM}),p:lime(p?0xdb9b95:0xe4e1d9,{age:.24,ledges:[E-.02,S-.15],dim:DIM}),j:mat.flat(p?0xaea49d:0xb3b1ac,.95),g:pane({hex:0x24302a,share:0,cell:W,storey:3.83,base:G+.3}),f:mat.flat(0xd9dacd,.6),n:mat.flat(0x1c1e1e,.6),c:mat.flat(p?0xbccb7c:0xd2d0c0,.85),t:mat.tile(0x51463c),l:mat.lamp(0xffd9a0),h:mat.glass(0x55606a,1),v:pane({hex:0x1f2a28,share:0,glow:1,cell:9,storey:9}),o:mat.floorTile(0xcfc6b4,0x8a5a4c,0x55524c),s:mat.steel(),k:mat.stone(0xa5a39d)}};
// the wall line seen from the street, left to right: long front from uL, round corner, short front to uS. [x,z,nx,nz]
const line=(uL,uS,n=18)=>{const q=[[[CX-uL,F,0,1],[CX,F,0,1]]];for(let i=0;i<n;i++)q.push([i,i+1].map(j=>{const a=j/n*Math.PI/2,x=Math.sin(a),z=Math.cos(a);return[CX+CR*x,CZ+CR*z,x,z]}));q.push([[R,CZ,1,0],[R,CZ-uS,1,0]]);return q};
// push a moulding profile [[out,up],...] (bottom to top) along that line, ends closed
function sweep(k,m,y,prof,uL,uS,n){const p=[],q=[],V=(e,o,u,no,nu)=>{p.push(e[0]+e[2]*o,y+u,e[1]+e[3]*o);q.push(e[2]*no,nu,e[3]*no)};
  for(const[a,b]of line(uL,uS,n))for(let i=0;i<prof.length-1;i++){const[o,u]=prof[i],[O,X]=prof[i+1],l=Math.hypot(O-o,X-u)||1,no=(X-u)/l,nu=(o-O)/l;V(a,o,u,no,nu);V(b,o,u,no,nu);V(b,O,X,no,nu);V(a,o,u,no,nu);V(b,O,X,no,nu);V(a,O,X,no,nu)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));k.add(m,g);
  const h=new T.ShapeGeometry(new T.Shape(prof.map(e=>new T.Vector2(e[0],e[1])))),v=h.clone();v.index.array.reverse();for(let i=0;i<v.attributes.normal.count;i++)v.attributes.normal.setZ(i,-1);
  k.add(m,h,CX-uL,y,F,-Math.PI/2);k.add(m,v,R,y,CZ-uS)}
// repeat fn along the wall line, about every d metres
function along(k,d,uL,uS,fn){const run=(len,put)=>{const n=Math.round(len/d);for(let i=0;i<n;i++)put((i+.5)/n*len,i)};run(uL,u=>k.at(CX-u,0,F,0,fn));run(CR*Math.PI/2,u=>k.at(CX,0,CZ,u/CR,q=>q.at(0,0,CR,0,fn)));run(uS,u=>k.at(R,0,CZ-u,Math.PI/2,fn))}
// piece of a ring, angle 0 = +z
function arc(k,m,a0,a1,r0,r1,y,h,n=8){const s=new T.Shape(),c=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)];for(let i=0;i<=n;i++){const[x,z]=c(r1,a0+(a1-a0)*i/n);i?s.lineTo(x,z):s.moveTo(x,z)}
  if(r0<.01)s.lineTo(0,0);else for(let i=n;i>=0;i--)s.lineTo(...c(r0,a0+(a1-a0)*i/n));const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);k.add(m,g,0,y,0)}
const poly=(k,m,pts,z,d)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:d,bevelEnabled:false});k.add(m,g,0,0,z)};
// steel window: glass, half drawn blind, grid of bars
let wn=0;function win(k,M,x,y,z,w,h,nx=4,ny=5,fr=M.f){const v=(wn++*.618034)%1;k.box(M.g,x,y,z-.1,w,h,.05);if(fr==M.f&&v>.22)k.box(M.c,x,y+h*(1-v*.95),z-.068,w-.08,h*v*.95,.012);
  for(const s of[-1,1])k.box(fr,x+s*(w/2-.03),y,z,.06,h,.12);k.box(fr,x,y+h-.06,z,w,.06,.12).box(fr,x,y,z,w,.06,.12);for(let i=1;i<nx;i++)k.box(fr,x-w/2+i*w/nx,y,z-.02,i*2==nx?.055:.03,h,.06);for(let i=1;i<ny;i++)k.box(fr,x,y+i*h/ny,z-.02,w,.03,.06)}
const lg={};
// leafy capital: round for columns, square for pilasters
function capital(k,M,x,y,z,r,c,sq){const leaf=(q,w,l,o,u)=>{const g=lg[w+'_'+l]??=[new T.BoxGeometry(w,l,.05).toNonIndexed(),new T.BoxGeometry(w*.8,.07,.13).toNonIndexed()];q.add(M.w,g[0],0,u+l/2,o,0,.12);q.add(M.w,g[1],0,u+l,o+.07,0,.5)};
  if(sq)k.box(M.w,x,y,z,r*1.8,c*.88,r*1.8);else k.lathe(M.w,x,y,z,[[r*.86,0],[r*.88,c*.5],[r*1.05,c*.76],[r*1.25,c*.88]],16);
  for(const[o,u,l]of[[0,.02,c*.36],[.5,.04,c*.6]])if(sq)for(let f=0;f<4;f++)k.at(x,y,z,f*Math.PI/2,q=>{for(const e of o?[-.5,.5]:[-1,0,1])q.at(e*r*.62,0,0,0,g=>leaf(g,r*.5,l,r*.93,u))});else for(let i=0;i<8;i++)k.at(x,y,z,(i+o)*Q,q=>leaf(q,r*.5,l,r*.93,u));
  for(let i=0;i<4;i++)k.at(x,y+c*.77,z,Q+i*Math.PI/2,q=>q.add(M.w,new T.CylinderGeometry(r*.25,r*.25,.12,10),0,0,r*1.36,0,0,Math.PI/2));k.box(M.w,x,y+c*.87,z,r*2.6,c*.13,r*2.6)}
const foot=[[1.36,0],[1.42,.07],[1.34,.15],[1.12,.19],[1.12,.24],[1.24,.3],[1.14,.37],[1,.42]];
function column(k,M,x,y,z,h,r){const c=r*2.4,b=.42,H=h-.16-c,N=20,g=new T.CylinderGeometry(1,1,1,N*3,5,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,a=Math.round(Math.atan2(p.getX(i),p.getZ(i))/(Math.PI*2)*N*3),q=r*(1-.15*t**1.7)*(((a%3)+3)%3==1?.89:1),l=Math.hypot(p.getX(i),p.getZ(i));p.setXYZ(i,p.getX(i)/l*q,t*(H-b),p.getZ(i)/l*q)}g.computeVertexNormals();
  k.box(M.w,x,y,z,r*2.9,.16,r*2.9).lathe(M.w,x,y+.16,z,foot.map(e=>[e[0]*r,e[1]]),20).add(M.w,g,x,y+.16+b,z);capital(k,M,x,y+h-c,z,r,c)}
function pilaster(k,M,x,y,z,h,r){const c=r*2.4;k.box(M.w,x,y,z,r*2.9,.16,r*2.9).box(M.w,x,y+.16,z,r*2.6,.16,r*2.6).box(M.w,x,y+.32,z,r*2.3,.1,r*2.3).box(M.w,x,y+.42,z,r*2,h-c-.42,r*2);capital(k,M,x,y+h-c,z,r,c,1)}
const Y=[...Array(14)].map((_,i)=>.7+i*.4643); // course lines of the base, .7 to 7.2
// base of one straight front. s = direction away from the corner. holes: {x,w,a,b} or {x,w,s spring} for arches
function base(k,M,s,len,H){H.sort((a,b)=>a.x-b.x);const x0=Math.min(0,s*len),x1=Math.max(0,s*len),hw=(o,y,m)=>o.arch?(y<o.arch?o.w/2:Math.sqrt(Math.max(0,o.w*o.w/4-(y-o.arch)**2))):m>o.a&&m<o.b?o.w/2:0;
  const layer=(m,y0,y1,z,d)=>{const mid=(y0+y1)/2,n=8,O=H.filter(o=>o.arch?y0<o.arch+o.w/2:mid>o.a&&mid<o.b);let e=[[x0,y0],[x0,y1]];const put=r=>poly(k,m,[...r,...e.slice().reverse()].map(p=>[p[0],p[1]]),z-d,d);
    for(const o of O){const top=o.arch?Math.min(y1,o.arch+o.w/2):y1,l=[],r=[],c=o.arch&&y1>o.arch;for(let i=0;i<=(c?n:1);i++){const y=y0+(top-y0)*i/(c?n:1),h=hw(o,y,mid);l.push([o.x-h,y]);r.push([o.x+h,y])}if(top<y1){l.push([o.x,y1]);r.push([o.x,y1])}put(l);e=r}put([[x1,y0],[x1,y1]])};
  // courses standing out from a darker joint wall
  const cuts=[0,.7,2.6,4.15,4.55,5.6,6.4,7.25];for(let i=0;i<cuts.length-1;i++)layer(M.j,cuts[i],cuts[i+1],-.07,.1),layer(M.w,cuts[i],cuts[i+1],-.17,.65);layer(M.w,0,.7,.1,.6);layer(M.p,0,.42,.13,.3);
  for(let i=0;i<13;i++)layer(M.w,Y[i]+.035,Y[i+1],0,.12);
  // impost band on the piers
  const O=H.filter(o=>o.arch||o.imp);let a=x0;for(const o of[...O,{x:x1,w:0}]){const b=o.x-o.w/2,c=(a+b)/2,w=b-a;if(w>.1){k.box(M.p,c,4.1,-.3,w+.12,.14,.86).box(M.p,c,4.24,-.3,w+.22,.2,.96).box(M.p,c,4.44,-.3,w+.36,.11,1.1)}a=o.x+o.w/2}
  for(const o of H)if(o.arch){const r=o.w/2,n=13;for(let i=0;i<n;i++){if(i==6)continue;const a0=Math.PI*(i+.03)/n,a1=Math.PI*(i+.97)/n,R1=r+(i%2?.95:.62),P=[];for(const[e,q]of[[a0,r],[(a0+a1)/2,r],[a1,r],[a1,R1],[a0,R1]])P.push([o.x+q*Math.cos(e),Math.min(7.18,o.arch+q*Math.sin(e))]);poly(k,M.w,P,-.3,.35)}
    poly(k,M.p,[[o.x-.17,o.arch+r-.06],[o.x+.17,o.arch+r-.06],[o.x+.3,7.2],[o.x-.3,7.2]],-.3,.42)}
  else if(o.mezz){k.box(M.w,o.x,o.b,-.1,o.w+.5,.28,.34);for(const e of[-1,1])k.add(M.w,new T.BoxGeometry(.3,.62,.3),o.x+e*(o.w/2+.32),o.b+.22,-.1,0,0,e*-.5)}}
// the floors above, one straight front: n bays, col = which lines have round columns
function upper(k,M,s,n,len,col){const x=u=>s*u,b=[...Array(n)].map((_,i)=>x(U(i+.5))),z=-.62,l0=U(n)+.36,q=(m,u0,u1,y,h,z1,d)=>k.box(m,x((u0+u1)/2),y,z1-d/2,u1-u0,h,d);
  const mid=x(U(n)/2+.15),ln=U(n)+.7;
  k.at(mid,G,0,0,w=>w.wall(M.p,0,0,z,ln,E-G,b.flatMap(c=>[{x:c-mid,y:.32,w:1.16,h:2.3},{x:c-mid,y:4.15,w:1.16,h:1.95}]),.3));
  for(const c of b){win(k,M,c,G+.32,z-.2,1.16,2.3,4,6);win(k,M,c,G+4.15,z-.2,1.16,1.95,4,5);k.box(M.w,c,G+2.82,z+.04,1.22,1.14,.1).box(M.w,c,G+2.98,z+.1,.96,.82,.05).box(M.p,c,G+3.9,z+.06,1.36,.12,.2).box(M.p,c,G+.16,z+.06,1.36,.14,.2);
    k.at(c,G+.06,.12,0,e=>{e.box(M.n,0,0,0,.34,.1,.16);e.add(M.n,new T.BoxGeometry(.4,.26,.14),0,.22,.02,0,-.5);e.add(M.l,new T.PlaneGeometry(.32,.18),0,.27,-.07,Math.PI,.5)})}
  for(let i=0;i<=n;i++)col.includes(i)?column(k,M,x(U(i)),G,-.42,E-G,.38):pilaster(k,M,x(U(i)),G,-.42,E-G,.36);
  // attic: pink wall, white window surrounds
  k.at(mid,A,0,0,w=>w.wall(M.p,0,0,-.42,ln,S-A,b.map(c=>({x:c-mid,y:.55,w:1.2,h:1.5})),.3));
  for(const c of b){win(k,M,c,A+.55,-.6,1.2,1.5,4,4);for(const e of[-1,1])k.box(M.w,c+e*.79,A+.2,-.37,.38,2.2,.14);k.box(M.w,c,A+2.05,-.37,1.96,.38,.14).box(M.w,c,A+.2,-.37,1.96,.35,.14).box(M.w,c,A+.5,-.33,1.36,.08,.22)}
  // plain end bay with narrow stair windows
  if(len-l0>.3){const w=len-l0,c=x(l0+w/2),T1=S+.6;const wide=w>2;k.at(c,G,0,0,e=>e.wall(M.w,0,0,0,w,T1-G,wide?[.9,4.4,8.6].map(y=>({x:0,y,w:.62,h:y>8?1.2:1.9})):[],.5));if(wide)for(const y of[.9,4.4,8.6])win(k,M,c,G+y,-.25,.62,y>8?1.2:1.9,2,5);k.box(M.w,x(l0),G,-.45,.12,T1-G,.9)}}
// square roof block with a pink toothed cornice
function block(k,M,x,z,w,d,h){k.at(x,S,z,0,q=>{q.box(M.w,0,0,0,w,h-.75,d).box(M.p,0,h-.95,0,w+.14,.1,d+.14).box(M.p,0,h-.78,0,w+.34,.13,d+.34).box(M.w,0,h-.65,0,w+.08,.6,d+.08).box(M.w,0,h-.05,0,w+.24,.1,d+.24);
  for(let f=0;f<4;f++)q.at(0,0,0,f*Math.PI/2,e=>{const a=f%2?d:w,o=(f%2?w:d)/2,n=Math.round(a/.5);for(let i=0;i<=n;i++)e.box(M.p,-a/2+i*a/n,h-1.12,o+.06,.17,.34,.14);e.box(M.n,0,.75,o+.01,.42,.55,.04).box(M.w,0,.68,o+.05,.62,.07,.14);for(const s of[-1,1])e.box(M.w,s*.26,.75,o+.03,.1,.6,.08)})})}
const pic=(key,w,h,s,px,fg,bg,vert)=>mat.picture($c(["hsbc",0],key),w,h,c=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font=$c(["600 ",0,"px Georgia, \"Times New Roman\", serif"],px);c.textAlign='center';c.textBaseline='middle';if(vert){c.translate(w/2,h/2);c.rotate(-Math.PI/2);c.fillText(s,0,0)}else c.fillText(s,w/2,h*.54)});
const flags=()=>[mat.picture('hsbcf1',96,64,(c,w,h)=>{['#f4f4f0','#f0c21c','#15161a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*h/3,w,h/3+1)})}),
  mat.picture('hsbcf2',224,112,(c,w,h)=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#f5f5f2':'#c8202c';c.fillRect(0,i*h/14,w,h/14+1)}c.fillStyle='#1b2a66';c.fillRect(0,0,w/2,h*8/14);c.fillStyle='#f3c61e';c.beginPath();c.arc(42,32,23,0,7);c.fill();c.fillStyle='#1b2a66';c.beginPath();c.arc(50,32,20,0,7);c.fill();c.fillStyle='#f3c61e';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?7:17;c.lineTo(72+r*Math.sin(a),32-r*Math.cos(a))}c.fill()})];
function flag(k,m,x,y,z,ry){const g=new T.PlaneGeometry(1.5,.85,10,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)/1.5+.5;p.setXYZ(i,t*.95,p.getY(i)-t*t*.62,Math.sin(t*7+p.getY(i))*.13*t)}g.computeVertexNormals();const b=g.clone();b.index.array.reverse();const n=b.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));k.add(m,g,x,y,z,ry);k.add(m,b,x,y,z,ry)}
function corner(k,M){const P=[[-45,-39.5],[-20.5,-9.5],[9.5,20.5],[39.5,45]].map(a=>a.map(v=>v*D));
  // four square piers, three openings with small mezzanine openings over them
  for(const[a,b]of P){arc(k,M.j,a,b,5.8,CR-.07,0,7.25,4);arc(k,M.w,a,b,4.95,5.82,0,7.25,4);arc(k,M.w,a,b,4.9,CR+.1,0,.7,4);arc(k,M.p,a,b,4.88,CR+.13,0,.42,4);for(let i=0;i<13;i++)if(i<7||i>8)arc(k,M.w,a,b,4.92,CR,Y[i]+.035,Y[1]-Y[0]-.035,4);
    arc(k,M.p,a-.012,b+.012,4.86,CR+.1,4.1,.14,4);arc(k,M.p,a-.02,b+.02,4.8,CR+.16,4.24,.2,4);arc(k,M.p,a-.03,b+.03,4.74,CR+.24,4.44,.11,4)}
  arc(k,M.w,-Q,Q,5.2,CR,4.55,1.1,18);arc(k,M.j,-Q,Q,5.2,CR-.07,6.4,.85,18);arc(k,M.w,-Q,Q,5.1,CR,6.74,.46,18);
  for(const t of[-30,0,30])k.at(0,0,0,t*D,q=>{arc(q,M.w,-.2,.2,5.1,CR+.05,6.4,.3,5);for(const e of[-1,1])arc(q,M.w,e*.285-.075,e*.285+.075,5.1,CR+.05,6.4,.5,2)});
  // loggia: floor, scooped pink walls, windows in the middle, four supports
  arc(k,M.w,-Q,Q,0,CR-.1,G-.35,.36,18);const z0=1.9,w0=.98,X=CR*Math.sin(Q)-.35,Z=CR*Math.cos(Q)-.35,pos=[],n=12;
  for(const s of[-1,1]){const c=i=>{const t=i/n*Math.PI/2;return[s*(w0+(X-w0)*Math.sin(t)),Z-(Z-z0)*Math.cos(t)]};for(let i=0;i<n;i++){const a=c(i),b=c(i+1),[l,r]=s>0?[a,b]:[b,a];pos.push(l[0],G,l[1],r[0],G,r[1],r[0],E,r[1],l[0],G,l[1],r[0],E,r[1],l[0],E,l[1])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));k.add(M.p,g);
  k.wall(M.p,0,G,z0,w0*2+.02,E-G,[{x:0,y:.32,w:1.3,h:2.3},{x:0,y:4.15,w:1.3,h:1.95}],.3);win(k,M,0,G+.32,z0-.2,1.3,2.3,4,6);win(k,M,0,G+4.15,z0-.2,1.3,1.95,4,5);k.box(M.w,0,G+2.82,z0+.04,1.36,1.14,.1).box(M.w,0,G+2.98,z0+.1,1.08,.82,.05);
  for(const t of[-15,15])k.at(0,0,0,t*D,q=>column(q,M,0,G,CR-.55,E-G,.42));for(const t of[-1,1])k.at(0,0,0,t*(Q-.035),q=>pilaster(q,M,0,G,CR-.5,E-G,.47));
  k.cyl(M.n,0,E-1.3,3.4,.015,1.3,.015,5).cyl(M.l,0,E-1.75,3.4,.17,.42,.22,8).cyl(M.n,0,E-1.33,3.4,.27,.12,.05,8);
  const f=flags();for(const[i,t]of[-24,3,25].entries())k.at(0,0,0,t*D,q=>{q.add(M.s,new T.CylinderGeometry(.03,.045,4.6,8),0,G+2.25,CR-.05,0,.1).add(M.s,new T.SphereGeometry(.07,8,6),0,G+4.55,CR+.18);if(i<2)flag(q,f[i],.02,G+3.95,CR+.14,-.5)});
  // round wall of the entablature and attic, with three windows
  arc(k,M.w,-Q,Q,0,CR-.1,E,A-E,18);arc(k,M.p,-Q,Q,3,CR-.44,A,S-A,18);
  for(const t of[-30,0,30])k.at(0,0,0,t*D,q=>{q.box(M.w,0,A+.2,CR-.5,1.98,2.23,.2);win(q,M,0,A+.55,CR-.27,1.2,1.5,4,4);for(const e of[-1,1])q.box(M.w,e*.79,A+.2,CR-.4,.38,2.2,.2);q.box(M.w,0,A+2.05,CR-.4,1.96,.38,.2).box(M.w,0,A+.2,CR-.4,1.96,.35,.2).box(M.w,0,A+.5,CR-.3,1.36,.08,.22)});
  // lantern: drum, core with openings, twelve columns, ring, dark cone and spire
  const d=22.7,e=25.1;k.lathe(M.w,0,S,0,[[2.62,0],[2.62,2.2],[2.5,2.3],[2.5,3.1],[2.62,3.16],[2.7,3.3],[2.7,3.5],[0,3.5]],40);
  k.cyl(M.p,0,d,0,1.45,e-d,1.45,24);for(let i=0;i<6;i++)k.at(0,d,0,i*Math.PI/3,q=>{const h=new T.Shape();h.moveTo(-.4,.1);h.lineTo(.4,.1);h.lineTo(.4,1.35);h.absarc(0,1.35,.4,0,Math.PI,false);const p=new T.ExtrudeGeometry(h,{depth:.1,bevelEnabled:false,curveSegments:8});q.add(M.n,p,0,0,1.38)});
  for(let i=0;i<12;i++)k.at(0,0,0,(i+.5)*Math.PI/6,q=>q.column(M.w,0,d,2.32,e-d,.15));
  k.lathe(M.w,0,e,0,[[0,0],[2.05,0],[2.52,0],[2.52,.32],[2.6,.36],[2.6,.6],[2.72,.68],[2.86,.8],[2.9,.98],[2.8,1.06],[2,1.1]],40);for(let i=0;i<12;i++)k.at(0,0,0,(i+.5)*Math.PI/6,q=>q.lathe(M.w,0,e+1.04,2.66,[[.1,0],[.1,.06],[.06,.1],[.09,.17],[.01,.27]],8));
  {const g=new T.CylinderGeometry(.22,2.74,2.6,20,1,true).toNonIndexed();g.deleteAttribute('normal');g.computeVertexNormals();k.add(M.t,g,0,e+2.33,0)}k.lathe(M.n,0,e+3.58,0,[[.34,0],[.3,.1],[.12,.2],[.1,.3],[.05,.4]],12).cyl(M.k,0,e+3.9,0,.05,2.9,.02,8).add(M.k,new T.SphereGeometry(.09,10,8),0,e+6.85,0)}
export function build(){wn=0;const k=new Kit(),M=mt(),LL=CX-L,LS=CZ-B,EL=U(10)+.55,ES=LS;
  const rect=(i,s,o={})=>[{x:s*U(i),w:1.3,a:.7,b:4.1,imp:1},{x:s*U(i),w:1.3,a:5.55,b:6.45,mezz:1}],arch=(i,s)=>({x:s*U(i),w:3.4,arch:4.55});
  const cut=H=>H.flat();
  k.at(CX,0,F,0,q=>{base(q,M,-1,LL,cut([rect(.5,-1),rect(9.5,-1),[2,4,6,8].map(i=>arch(i,-1)),[{x:-(LL-1.7),w:.8,a:5.55,b:6.45,mezz:1}]]));upper(q,M,-1,10,LL,[2,3,4,5,6,7,8]);win(q,M,-(LL-1.7),5.55,-.4,.8,.9,2,2,M.n)});
  k.at(R,0,CZ,Math.PI/2,q=>{base(q,M,1,LS,cut([rect(.5,1),rect(3.5,1),[arch(2,1)]]));upper(q,M,1,4,LS,[2])});
  k.at(CX,0,CZ,Q,q=>corner(q,M));
  // arcade: raised tiled floor, ceiling, inner wall with arched windows, lit hall doors at the corner
  const N=2.7,fl=(m,y,h,o)=>{k.box(m,(L+CX)/2,y,(B+F)/2-o/2,LL-.1,h,F-B-o).box(m,(CX+R)/2-o/2,y,(CZ+B)/2,CR-o,h,LS-.1);k.at(CX,0,CZ,Q,q=>arc(q,m,-Q,Q,0,CR-o,y,h,14))};fl(M.o,.42,.06,.12);fl(M.w,0,.42,.14);fl(M.w,6.95,.3,.2);
  const inner=(q,s,len,X,R0)=>{q.at(s*len/2,.48,-N,0,e=>e.wall(M.w,0,0,0,len,6.5,[...X.map(x=>({x:s*x-s*len/2,y:.75,w:2.3,h:4.6,arch:1})),...R0.map(x=>({x:s*x-s*len/2,y:.02,w:1.2,h:2.9}))],.3));
    for(const x of X){const c=s*x;q.box(M.v,c,1.2,-N-.24,2.34,4.62,.05);for(const e of[-.75,-.25,.25,.75])q.box(M.n,c+e*1.1,1.2,-N-.17,.06,4.6,.08);for(const y of[1.2,2.2,3.2,4.25])q.box(M.n,c,y,-N-.17,2.3,.07,.08);q.box(M.w,c,1.1,-N+.06,2.6,.14,.24);q.add(M.w,new T.TorusGeometry(1.22,.07,6,20,Math.PI),c,4.68,-N+.02);q.box(M.w,c-1.22,1.2,-N+.02,.13,3.5,.12).box(M.w,c+1.22,1.2,-N+.02,.13,3.5,.12);q.cyl(M.n,c,6,-1.5,.015,.95,.015,5).cyl(M.l,c,5.55,-1.5,.17,.4,.21,10).cyl(M.n,c,5.95,-1.5,.25,.09,.05,10)}
    for(const x of R0){q.box(M.h,s*x,.5,-N-.2,1.2,2.9,.05).box(M.n,s*x,2.7,-N-.14,1.2,.08,.08).box(M.n,s*x,.5,-N-.14,.07,2.9,.08);for(const e of[-1,1])q.box(M.n,s*x+e*.57,.5,-N-.14,.07,2.9,.08);q.cyl(M.l,s*x,6.72,-1.6,.16,.2,.16,12)}};
  k.at(CX,0,F,0,q=>{inner(q,-1,LL,[2,4,6,8].map(U),[U(.5),U(9.5)]);q.rail(M.s,-U(8),.45,-.35,3.4,.95,0,.6).rail(M.s,-U(6),.45,-.35,3.4,.95,0,.6);for(const i of[4,.5,9.5])for(let j=0;j<2;j++)q.box(M.k,-U(i),0,.1+(1-j)*.16,i==4?3:1.25,.16*(j+1),.36+(1-j)*.3)});
  k.at(R,0,CZ,Math.PI/2,q=>{inner(q,1,LS,[U(2)],[U(.5),U(3.5)]);for(let j=0;j<2;j++)q.box(M.k,U(2),0,.1+(1-j)*.16,3.2,.16*(j+1),.36+(1-j)*.3)});
  k.at(CX,0,CZ,Q,q=>{const r=CR-N,w=2*r*Math.tan(15*D);for(const t of[-30,0,30])q.at(0,.48,0,t*D,e=>{e.wall(M.w,0,0,r,w+.02,6.5,[{x:0,y:t?.6:.02,w:t?1.2:1.5,h:t?3:3.4}],.3);if(t)win(e,M,0,.6,r-.18,1.2,3,2,3,M.n);else{e.box(M.h,0,0,r-.22,1.5,3.4,.05);for(const x of[-.72,0,.72])e.box(M.n,x,0,r-.16,.07,3.4,.08);e.box(M.n,0,2.5,r-.16,1.5,.09,.09).box(M.n,0,0,r-.16,1.5,.2,.06);for(const s of[-1,1])e.box(M.s,s*.12,.9,r-.1,.03,.8,.04)}});
    q.cyl(M.l,0,6.72,4.4,.24,.2,.24,14).cyl(M.l,-2.2,6.72,3.8,.2,.2,.2,12).cyl(M.l,2.2,6.72,3.8,.2,.2,.2,12);for(let i=0;i<3;i++)arc(q,M.k,-.16,.16,5,CR+.75-i*.3,0,.14*(i+1),6);for(const s of[-1,1])q.at(0,0,0,s*30*D,e=>e.rail(M.s,0,.45,5.7,1.9,.95,0,.6));
    // heritage trail stone: granite block with a dark plate
    q.at(2.3,0,7.5,.25,e=>{e.box(M.k,0,0,0,.95,.95,.55).box(M.n,0,.95,0,.72,.85,.1);for(let i=0;i<7;i++)e.box(mat.flat(0xb9954a,.5,.4),0,1.08+i*.08,.055,i==6?.3:.55-(i%3)*.05,.018,.006)})});
  // mouldings round both fronts
  sweep(k,M.p,7.2,[[-.3,0],[.03,0],[.03,.3],[.1,.34],[.14,.5],[.26,.56],[.3,.62],[.3,.7],[-.95,.71]],LL,LS);
  const e0=[[-.95,0],[.02,0],[.02,.24],[.07,.26],[.07,.5],[.14,.56],[.14,.6],[.02,.63],[.02,1.02],[.1,1.06],[.1,1.2],[.18,1.24],[.18,1.36],[.72,1.38],[.74,1.52],[.84,1.62],[.86,1.7],[.8,1.73],[-.7,1.82]];sweep(k,M.w,E,e0,EL,ES);
  const g1=new T.BoxGeometry(.12,.13,.12).toNonIndexed(),g2=new T.BoxGeometry(.2,.13,.52).toNonIndexed(),g3=new T.ConeGeometry(.1,.17,5).toNonIndexed();along(k,.24,EL,ES,q=>q.add(M.w,g1,0,E+1.145,.15));along(k,.62,EL,ES,q=>q.add(M.w,g2,0,E+1.315,.42));along(k,.42,EL,ES,q=>q.add(M.w,g3,0,E+1.79,.76));along(k,W,EL-.35,ES-.35,q=>q.add(M.w,new T.CylinderGeometry(.14,.14,.06,14),0,E+.82,.03,0,Math.PI/2));
  // wide flat eave with vent grids and gutter, then the low tiled roof
  const eL=EL+.25;sweep(k,M.w,S-.12,[[-.5,-.1],[-.36,-.1],[-.3,.04],[.98,.06],[1.0,.02],[1.1,.04],[1.16,.12],[1.16,.24],[1.08,.25],[-.4,.27]],eL,ES);along(k,W,eL-.35,ES-.35,q=>{for(let i=0;i<7;i++)q.box(M.n,-.45+i*.15,S-.085,.35,.07,.03,.32)});
  sweep(k,M.t,S+.14,[[1.1,0],[-3.3,1.75]],eL,ES,24);k.at(0,0,0,0,q=>{const y=S+1.62;q.box(M.k,(CX-eL+CX)/2,y,(B+F-3.2)/2,eL,.24,F-B-3.2).box(M.k,(CX+R-3.2)/2,y,(CZ+B)/2,CR-3.2,.24,LS)});k.box(M.w,(L+CX-eL)/2,S,(B+F)/2-.3,CX-eL-L,1.95,F-B-.6).box(M.w,CX-eL+.1,S-.3,(B+F)/2-1.7,.2,2.1,F-B-3.4);
  for(const u of[U(1),U(5),U(8.95)])k.at(CX-u,0,F,0,q=>{q.add(M.w,new T.CylinderGeometry(.05,.05,1.5,8),0,S-.3,.33,0,1.2).cyl(M.w,0,A+.05,-.3,.05,S-A-.55,.05,8)});k.at(R,0,CZ-U(3),Math.PI/2,q=>q.add(M.w,new T.CylinderGeometry(.05,.05,1.5,8),0,S-.3,.33,0,1.2).cyl(M.w,0,A+.05,-.3,.05,S-A-.55,.05,8));
  block(k,M,CX-U(.55),F-2.35,3.7,3.7,2.95);block(k,M,R-2.35,CZ-U(.55),3.7,3.7,2.95);block(k,M,L+2.35,F-2.6,4.7,5.2,3.3);block(k,M,R-2.6,B+2,5.2,4,3.2);
  // plain lettering only: round fascia, roof sign, hanging blades
  const fa=pic('a',2048,128,'HONGKONG BANK BUILDING 1931',104,'#17181a','#efece4'),w0=U(1)-.2;
  k.at(CX,0,CZ,Q,q=>{arc(q,M.w,-Q,Q,5.9,CR+.36,4.6,1.12,18);q.add(fa,new T.CylinderGeometry(CR+.375,CR+.375,1,24,1,true,-Q,Q*2),0,5.16,0)});k.box(M.w,CX-w0/2,4.6,F+.18,w0,1.12,.36);k.box(M.w,R+.18,4.6,CZ-w0/2,.36,1.12,w0);
  k.at(R,S+2.72,B+2,Math.PI/2,q=>q.add(pic('b',512,128,'1931',118,'#17181a','#f1eee6'),new T.PlaneGeometry(2.6,.58),0,.05,.06));
  const bl=pic('c',96,256,'BANK',62,'#17181a','#f4f2ec',1),blade=(q,x)=>{q.box(M.s,x,6.55,.55,.04,.04,1).box(M.s,x,4.75,.55,.04,.04,1);for(const s of[-1,1])q.add(bl,new T.PlaneGeometry(.68,1.7),x+s*.012,5.67,.62,s*Math.PI/2)};k.at(CX,0,F,0,q=>[3,5,7].forEach(i=>blade(q,-U(i))));k.at(R,0,CZ,Math.PI/2,q=>blade(q,U(3)+.1));
  // side lane wall and back wall
  const cs=0xe3e0d8,sideWall=(q,len,X,bk)=>{for(const x of X)for(const[y,h]of[[1.4,1.8],[5.2,1.5],[G+.9,2],[G+4.4,1.9],[A+.6,1.4]]){win(q,M,x,y,.08,1.15,h,4,4);q.box(M.w,x,y-.12,.1,1.45,.12,.26).box(M.w,x,y+h,.1,1.45,.14,.3);for(const s of[-1,1])q.box(M.w,x+s*.63,y,.08,.1,h,.16)}q.box(M.p,0,7.2,.04,len,.7,.24).box(M.p,0,0,.05,len,.42,.2).box(M.p,0,4.1,.03,len,.45,.16).box(M.w,0,E,.02,len,.35,.12).box(M.w,0,A-.2,.05,len,.22,.2)};
  k.at(L-.02,0,0,-Math.PI/2,q=>{q.box(M.w,0,0,-.2,F-B-.6,S+1.95,.4);sideWall(q,F-B,[-6.2,-2.6,1,4.6]);for(const x of[-4.4,2.8])q.downpipe(x,0,.2,S,cs);for(const[x,y]of[[-5.1,G+.3],[2.1,G+3.7],[-1.5,A-.75],[5.7,5]])q.aircon(x+.55,y,.05);q.box(M.n,7.1,0,.06,1.05,2.3,.1).box(M.w,7.1,2.3,.2,1.5,.12,.6);q.box(M.k,-.6,1.2,.14,.55,.75,.22);q.cyl(M.l,7.1,2.55,.3,.1,.2,.1,8)});
  k.at(0,0,B+.02,Math.PI,q=>{q.box(M.w,0,0,-.2,R-L-.2,S+2.2,.4).box(M.w,0,S+2.2,-.2,R-L-.1,.1,.56);sideWall(q,R-L,[-14,-8.5,-3,2.5,8,13.5]);for(const x of[-11.2,-.2,10.8])q.downpipe(x,0,.2,S,cs);for(const x of[-6.9,4.1])q.aircon(x,G+3.7,.05)});
  k.rail(M.s,-6,S+1.86,-3.4,6,1,0,.3);for(let i=0;i<3;i++)k.at(-8+i*2.3,S+1.98,-1,0,q=>{q.box(M.f,0,0,0,1.4,1.1,1).cyl(M.n,0,1.1,0,.42,.05,.42,12);for(let j=0;j<5;j++)q.box(M.n,0,.18+j*.17,.51,1.2,.03,.02)});k.cyl(M.k,L+2.4,S+3.3,F-2.6,.03,3,.015,6);
  return k.done()}
export function far(){const k=new Kit(),M=mt(),EL=U(10)+.55,cx=CX-EL/2,mz=(CZ+B)/2,LS=CZ-B;
  const body=(m,y,h,o,lo=o)=>{k.box(m,cx,y,(B+F+o)/2,EL,h,F-B+o).box(m,(CX+R+o)/2,y,mz,CR+o,h,LS);k.at(CX,y+h/2,CZ,0,q=>q.add(m,new T.CylinderGeometry(CR+o,CR+lo,h,4,1,true,0,Math.PI/2)))};
  body(M.w,0,7.2,0);body(M.p,7.2,E-7.2,-.35);body(M.w,E,A-E,.3,-.4);body(M.p,A,S-A,-.4);body(M.w,S-.1,.25,1.1,-.45);k.box(M.w,(L+CX-EL)/2,0,0,CX-EL-L,S+.4,F-B);
  const f=(n,p)=>{for(let i=0;i<=n;i++)p(q=>q.add(M.w,new T.PlaneGeometry(.8,E-G),0,(E+G)/2,-.1),U(i));for(let i=0;i<n;i++)p(q=>q.add(M.g,new T.PlaneGeometry(1.2,1.5),0,A+1.3,-.38).add(M.g,new T.PlaneGeometry(1.1,5.4),0,G+3.2,-.33),U(i+.5));for(let i=2;i<n;i+=2)p(q=>q.add(M.g,new T.PlaneGeometry(3.1,5.2),0,3.2,.02),U(i))};
  f(10,(fn,u)=>k.at(CX-u,0,F,0,fn));f(4,(fn,u)=>k.at(R,0,CZ-u,Math.PI/2,fn));k.at(CX,0,CZ,Q,q=>{for(const t of[-15,15])q.at(0,0,0,t*D,e=>e.add(M.w,new T.PlaneGeometry(.85,E-G),0,(E+G)/2,CR-.3));q.add(M.g,new T.PlaneGeometry(1.6,3.6),0,2.2,CR+.02);for(const t of[-30,0,30])q.at(0,0,0,t*D,e=>e.add(M.g,new T.PlaneGeometry(1.2,1.5),0,A+1.3,CR-.35))});
  k.add(M.t,new T.BoxGeometry(EL,1.4,F-B-3),cx,S+.8,-1.2);for(const[m,y,h,a,b]of[[M.w,S,3.5,2.6,2.6],[M.p,22.7,2.4,1.6,1.6],[M.w,25.1,1.1,1.55,2.85],[M.t,26.1,2.7,2.74,.1]])k.add(m,new T.CylinderGeometry(b,a,h,6,1,true),CX,y+h/2,CZ);
  for(const[x,z,h]of[[CX-U(.55),F-2.35,2.95],[R-2.35,CZ-U(.55),2.95],[L+2.35,F-2.6,3.3],[R-2.6,B+2,3.2]])k.box(M.w,x,S,z,3.9,h,3.8);return k.done(false)}
