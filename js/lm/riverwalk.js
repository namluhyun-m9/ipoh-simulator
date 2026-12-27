// Kinta Riverwalk, both banks between the hotel and the second foot bridge, after photos of 2016 to 2026: steep grass banks with a walk on top,
// the arched bridge of crossing coloured tubes, the great steel arch with a hung deck, trees made of lights (some have given up), low yellow kiosk rows with more shutters than shops.
// Local axes are map axes. The river of the map is flat with the land, so the banks rise over it: seen from the walk the water lies deep, as it does there.
// 1.08 m and no more: js/floor.js sets somebody who appears in the middle of a wide floor up to 1.12 m high on top of it, not under it.
import {Set,C,G,T,night,line,rng} from './setkit.js';import {mat} from './kit.js';import {fb,fb2} from '../noise.js';
import {attribute,uv,uniform,vec2,vec3,float,texture,positionWorld,cameraPosition,normalWorld,time,mix,smoothstep,dot,normalize,floor,clamp,array,int,sin,fract,step,exp,max} from 'three/tsl';
const X=830,Z=-690,rel=p=>p.map(([x,z])=>[x-X,z-Z]),{sin:S,cos:K,PI,hypot,atan2,min,max:mx,round}=Math;
// the two edges of the water, walked from south to north
const WP=rel([[771,-609.5],[776.9,-617.5],[887.5,-771.1],[913,-804.3]]),EP=rel([[730,-516.5],[745.2,-539.9],[802,-612.9],[945.2,-808.3],[960,-827]]),WL=line(WP),EL=line(EP);
const TOP=1.08,GAP=12,ease=t=>{t=mx(0,min(1,t));return t*t*(3-2*t)};
// one bank: s along it, d metres from the water towards the land
const bank=(l,sg)=>({l,sg,len:l.len,xz:(s,d)=>l.at(mx(0,min(l.len,s)),sg*d),f:s=>ease(s/11)*ease((l.len-s)/11)}),W=bank(WL,-1),E=bank(EL,1);
// where a line across the river leaves the walk on each side
const cut=(a,b)=>{const q=[];for(const B of[W,E]){let best=1e9,r;for(let s=0;s<B.len;s+=.25){const[x,z]=B.xz(s,3.7),dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),o=Math.abs((x-a[0])*dz-(z-a[1])*dx)/l;if(o<best){best=o;r=[x,z,s]}}q.push(r)}return q};
const B1=cut(...rel([[770.2,-641.5],[816.4,-605.4]])),B2=cut(...rel([[881.1,-773.1],[921.8,-742.2]]));
// kiosk rows of the map: middle, length, depth, bays; they look at the river
const RK=atan2(.787,.617),ROWS=[[782.1,-669.2,38.5,8.4,10],[806.3,-700.3,33,7.6,9],[822.4,-721.8,17.5,7.4,5],[841.2,-749.2,36.5,7.8,10]].map(([x,z,...r])=>[x-X,z-Z,...r]);
// colour of each tree of lights: 0 white 1 red 2 yellow 3 green 4 blue 5 violet, -1 dead, +10 a bad contact
const LEDW=[4,1,2,-1,3,14,5,1,-1,3,4,0,-1,2,5,3],LEDE=[5,2,-1,3,3,4,-1,5,1,12,3,-1,4,0,3,-1,5,2,1,-1,4,3,2],HUE=[[.85,.93,1],[1,.13,.02],[1,.5,.03],[.03,1,.2],[.05,.12,1],[.5,.07,1]];
const trees=(B,A)=>A.map((c,i)=>({c,s:7+i*GAP,p:B.xz(7+i*GAP,8.5)})).filter(t=>t.s<B.len-4&&![B1,B2].some(b=>b.some(q=>hypot(q[0]-t.p[0],q[1]-t.p[1])<6.2)));
const TW=trees(W,LEDW),TE=trees(E,LEDE);
const seg=(a,b,w,off=0)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);return[(a[0]+b[0])/2-dz/l*off,(a[1]+b[1])/2+dx/l*off,l,w,-atan2(dz,dx)]};
const clear=(B,d)=>{const o=[];for(let s=0;s<B.len;s+=24)o.push(seg(B.xz(s,d),B.xz(s+24,d),-.9));return o}; // too thin to touch anybody, but no tree is planted there
const HEART=W.xz(100,14.6),NS=mx(...B2.map(q=>q[2]))-24,ND=14.2,NAME=E.xz(NS,ND); // the big letters
export const info={id:'riverwalk',name:'Kinta Riverwalk',cat:'park',x:X,z:Z,ry:0,hide:0,clear:170,label:9,
  solid:[...ROWS.map(([x,z,l,d])=>[x,z,l,d,RK]),...[B1,B2].flatMap(([a,b])=>[-1.42,1.42].map(o=>seg(a,b,.16,o))),...[...TW,...TE].map(t=>[...t.p,.3,.3,0]),[...NAME,15.6,.9,RK],...[-9,0,9].flatMap(a=>[14,18].map(d=>[...E.xz(NS+a,d),-.9,-.9,0])),...[2,5,9,12].flatMap(d=>[...clear(W,d),...clear(E,d)]),...clear(W,16),...clear(W,19)]};
// the walk over the bridges, for people: js/world.js asks it before it calls something water
const LOOK=[E.xz(147.4,-.6),E.xz(152.6,-.6)];
const over=([a,b],x,z)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),u=((x-a[0])*dx+(z-a[1])*dz)/l,v=((z-a[1])*dx-(x-a[0])*dz)/l;return u>-1&&u<l+1&&Math.abs(v)<1.4};
info.pass=(x,z)=>over(B1,x-X,z-Z)||over(B2,x-X,z-Z)||over(LOOK,x-X,z-Z);
export const M={},own=(k,f)=>M[k]??=(m=>(m.name=k,m))(f());
const grass=()=>own('rwgrass',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.95}),p=positionWorld,a=fb(p.xz.mul(.24)),b=fb2(p.xz.mul(1.9).add(p.y)),c=fb2(p.xz.mul(vec2(9,7)).add(p.y.mul(5)));
  m.colorNode=mix(mix(vec3(.075,.125,.025),vec3(.17,.2,.055),a),vec3(.24,.2,.095),smoothstep(.58,.78,b).mul(.55)).mul(c.mul(.9).add(.5)).mul(attribute('uv').y);m.userData.flat=0x71833f;return m});
// a crown of small lamps: cards full of dots, coloured by the vertex
const dots=()=>own('rwled',()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),R=rng(5);for(let i=0;i<62;i++){const u=6+R()*116,v=6+R()*116,r=1.5+R()*1.5;x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.arc(u,v,r*2.4,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(u,v,r,0,7);x.fill()}
  const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),t=attribute('tint','vec4'),q=texture(new T.CanvasTexture(c),uv()),bad=step(.5,t.w).mul(step(.38,fract(sin(floor(time.mul(7)).mul(12.9)).mul(43758.5))));
  m.colorNode=mix(vec3(.42),t.xyz.mul(1.35).mul(bad.oneMinus()).add(.01),night);m.opacityNode=q.a.mul(mix(.38,1,night));m.userData.led=1;return m});
const CONCR=C(0xa29b8e,.9),STEEL=G(0xa8adae,.4,.35),IRON=C(0x24272a,.55,.1),WHITE=C(0xe9e8e1,.55,.75),BARK=C(0x8d8478,.9,.12);
let FP=[],FI=[],FO=[],HY=0; // floors for people; FO: 1 for each triangle that nobody can be under, js/floor.js
export const fresh=H=>{FP=[];FI=[];FO=[];HY=H?H(X,Z):0};
export const flr=(q,over)=>{const n=FP.length/3;FO.push(over|0,over|0);for(const[x,y,z]of q)FP.push(x+X,y+HY,z+Z);const[a,b,c]=q,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0;FI.push(...up?[n,n+1,n+2,n,n+2,n+3]:[n,n+2,n+1,n,n+3,n+2])};
// strip of a bank between two lines [d,y]; y counts from the land and sinks at the ends of the walk
function ribbon(k,m,B,a,b,{s0=0,s1=B.len,st=6,foot=0,sh=1}={}){const n=Math.ceil((s1-s0)/st),p=[],u=[],ix=[];let q=null;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,f=B.f(s),v=[a,b].map(([d,y])=>{const[x,z]=B.xz(s,d);return[x,k.y(x,z)+(y>.1?.06+(y-.06)*f:y),z]});p.push(...v[0],...v[1]);u.push(s,a[2]??sh,s,b[2]??sh);if(i){const c=(i-1)*2;ix.push(...(B.sg>0?[c,c+1,c+2,c+1,c+3,c+2]:[c,c+2,c+1,c+1,c+2,c+3]));if(foot)flr([q[0],q[1],v[1],v[0]])}q=v}k.raw(m,p,null,ix,u)}
export const on=(k,B,s,d,y,fn)=>{const[x,z,dx,dz]=B.xz(s,d);k.at(x,k.y(x,z)+(y>.1?.06+(y-.06)*B.f(s):y),z,atan2(-dz,dx),fn)}; // +x north along the bank, +z east
// cards full of lamps at the ends of the branches, collected in o; js/lm/riverfront.js uses them too
export const lamps=(o,tips,n,R)=>{const c=n<0?[.012,.012,.014,0]:[...HUE[n%10],n>9?1:0];for(const q of tips)for(let j=0;j<2;j++){const g=new T.PlaneGeometry(1.25,1.25);g.rotateX(R()*3).rotateY(R()*6.3).translate(q[0]+(R()-.5)*.5,q[1]+(R()-.3)*.5,q[2]+(R()-.5)*.5);o.p.push(...g.attributes.position.array);o.u.push(...g.attributes.uv.array);for(let i=0;i<4;i++)o.t.push(...c);const n=o.p.length/3-4;o.i.push(n,n+2,n+1,n+2,n+3,n+1)}};
export const crowns=o=>{const g=new T.BufferGeometry();for(const[n,a,s]of[['position',o.p,3],['uv',o.u,2],['tint',o.t,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(o.i);return new T.Mesh(g,dots())};
export const frame=(k,[a,b],fn)=>{const L=hypot(b[0]-a[0],b[1]-a[1]);k.at(a[0],k.y(a[0],a[1]),a[1],atan2(a[1]-b[1],b[0]-a[0]),q=>fn(q,L,(x,y,z)=>{const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;return[a[0]+u*x-v*z,k.y(a[0],a[1])+y,a[1]+v*x+u*z]}))};
// the arch: a flat lower beam, a round upper one, and a mikado of coloured tubes between them
export const arch=(x,L)=>TOP+.02+2.55*(1-(2*x/L-1)**2);
// the great arch: height of the lower rib over the land, x metres from the west end; it starts BX0 in from each end, on the slopes
export const BX0=2.7,archB=(x,L)=>{const t=(x-L/2)/(L/2-BX0);return -.35+(TOP+8.1)*(1-t*t)};
export function banks(k,st){const g=grass(),pv=mat.stone(0x9d968a),as=mat.stone(0x77746e);for(const B of[W,E]){const o={st,foot:st<9};ribbon(k,g,B,[-1.5,-.4,.45],[.4,.25,.75],o);ribbon(k,g,B,[.4,.25,.75],[3.75,TOP,1],o);ribbon(k,B==W?pv:as,B,[3.7,TOP],[7.6,TOP],o);ribbon(k,g,B,[7.6,TOP,1],[12,.03,.95],o)}ribbon(k,pv,W,[11.9,.09],[21.6,.09],{st,foot:st<9,s0:34,s1:W.len-6})}
// the full model is a file of its own, fetched when somebody comes near: js/landmarks.js
export const more=()=>import('./riverwalk_near.js');
export const walk=()=>[new Float32Array(FP),new Uint32Array(FI),FO];
export function far(H){const k=new Set(info,H);banks(k,18);frame(k,B1,(q,L)=>{const p=[];for(let i=0;i<=8;i++)p.push([i*L/8,arch(i*L/8,L),0]);for(const s of[-1,1]){q.at(0,0,s*1.36,0,v=>v.tube(WHITE,p,.12,4));q.box(WHITE,L/2,TOP-.42,s*1.36,L,.2,.16);for(let i=0;i<14;i++){const x=1+i*(L-2)/14,e=x+(i%2?2.5:-2.5);if(e>.5&&e<L-.5)q.tube(C([0x7fb6cf,0xc4714b,0xa79bc9][i%3]),[[x,TOP-.3,s*1.36],[e,arch(e,L),s*1.36]],.07,3)}}});
  frame(k,B2,(q,L)=>{const c=C(0xd3dbc9,.55,.62);q.box(C(0x35363a),L/2,TOP-.4,0,L,.5,2.6);for(const s of[-1,1]){const A=[];for(let i=0;i<=12;i++){const x=BX0+(L-2*BX0)*i/12;A.push([x,archB(x,L)+.6,s*1.72])}q.tube(c,A,.3,4);q.box(c,L/2,TOP+1,s*1.34,L,.12,.08);for(const[x,h]of A)if(h>TOP+1)q.box(c,x,TOP,s*1.72,.07,h-TOP,.07)}});
  {const[x,z]=E.xz(NS,ND);k.at(x,k.y(x,z),z,RK,q=>{q.box(C(0x1b1c1f,.6),0,0,0,15.6,.4,.9);q.box(C(0xeef1f6,.6,.7),0,.4,0,14.4,1.3,.2)})}
  for(const[x,z,l,d]of ROWS)k.at(x,k.y(x,z),z,RK,q=>{q.box(C(0xd9a448),0,0,-.8,l,2.8,d-1.6);for(const s of[-1,1])q.quad(C(0x6f2a25,.75),...(s>0?[[-l/2,2.8,d/2+.4],[l/2,2.8,d/2+.4],[l/2,3.75,0],[-l/2,3.75,0]]:[[l/2,2.8,-d/2-.4],[-l/2,2.8,-d/2-.4],[-l/2,3.75,0],[l/2,3.75,0]]))});return k.end({shadow:false})}
export {X,Z,TOP,GAP,W,E,NS,ND,B1,B2,RK,ROWS,HUE,TW,TE,CONCR,STEEL,IRON,WHITE,BARK}; // for riverwalk_near.js
