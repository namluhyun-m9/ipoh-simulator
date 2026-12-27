// Hale Lane (大奶巷) at Jalan Bandar Timah: asphalt from wall to wall with a wavy orange line, five black bollards, big red lanterns, a carved
// timber sign, drain slabs and pipes along the yellow wall. Goes on as a narrow passage behind the low building.
import {Set,C,G,L,thin,line,rng,lanePaint,noTree,T} from './setkit.js';import {backs} from './lanewall.js';import {mat} from './kit.js';
const X=516,Z=8,S=line([[546.4-X,17.2-Z],[484.6-X,-.4-Z]]),RY=Math.atan2(-S.at(1)[3],S.at(1)[2]); // walking west: right wall (north) near .85, left wall (south) at -4.7; beyond 38 m the lane is only 2.3 m wide
const BOL=[-4.05,-2.95,-1.85,-.75,.35];
const LW=s=>s<2?null:s<20?-4.72-(s-2)*.01:s<32.2?-4.9:s>40.4&&s<54.6?-1.08-(s-40.4)*.006:null,RW=s=>s<1.6?null:s<18.6?.85-(s-1.5)*.0118:s<20.4?null:s<38?1.47-(s-20.4)*.0085:s<62?1.33+(s-38.4)*.014:null;
export const info={id:'halelane',name:'Hale Lane',cat:'market',x:X,z:Z,ry:0,hide:.1,clear:28,label:7,solid:[...BOL.map(o=>{const p=S.at(2.6,o);return[p[0],p[1],.24,.24,0]}),...noTree([-5,-3,-1,1,3].flatMap(o=>[S.at(.4,o),S.at(-1.6,o),S.at(-3.4,o)]))],
  clear2:(x,z)=>{const p=S.at(0),dx=x-X-p[0],dz=z-Z-p[1],s=dx*p[2]+dz*p[3],o=dz*p[2]-dx*p[3];return s>.8&&s<60&&o>(s<38?-4.8:-1.2)&&o<1||s>-4&&s<=3&&o>-5&&o<3}};
const SH=[512,768],R=[[4,4,460,100],[4,112,280,500],[4,620,460,100]],draw=(c,w,h)=>{c.clearRect(0,0,w,h);lanePaint(c,R,'SINCE 1894','大奶巷','HALE LANE')};
const rnd=rng(5),D0=C(0x1d2a22,.7);
export function build(H){const k=new Set(info,H),P=(s,o,h)=>{const p=S.at(s,o);return[p[0],k.y(p[0],p[1])+h,p[1]]},LIFT=.165; // just above the footpath ribbon of the map
  // asphalt, in strips that follow the ground
  const as=mat.concrete(0x7b7972),sheet=(s0,s1,o0,o1,e=LIFT)=>{const n=Math.ceil((s1-s0)/3),p=[],q=[],ix=[];for(let i=0;i<=n;i++)for(const o of[o0,(o0+o1)/2,o1]){p.push(...P(s0+(s1-s0)*i/n,o,e+(LIFT-e)*i/n));q.push(0,1,0)}for(let i=0;i<n;i++)for(const e of[0,1]){const b=i*3+e;ix.push(b,b+1,b+3,b+1,b+4,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(ix);k.add(as,g)};sheet(.5,1.6,-4.6,.8,.06);sheet(1.6,38,-4.25,.45);sheet(18.6,38,.45,1.3);sheet(38,59,-1.05,1.3);
  // the orange line
  const or=thin(C(0xd9793f,.8,.25)),n=150,p=[],q=[],ix=[];for(let i=0;i<=n;i++){const s=3.4+i*.36,am=.42*Math.min(1,(s+2)/9)*(s>36?.5:1),ph=s*2.35,mid=s<36?-1.15+.55*Math.min(1,s/36):-.1-.5*0,o=mid+Math.sin(ph)*am,w=.13+.05*Math.sin(ph*.5+1);for(const e of[-1,1]){p.push(...P(s+e*-Math.cos(ph)*w*.55,o+e*w,LIFT+.006));q.push(0,1,0)}if(i){const b=2*i-2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}k.raw(or,p,q,ix);
  // drain slabs with gaps, a step against the shop on the right
  for(let i=0;i<40;i++){const s=1.8+i*.92,a=P(s,-4.46,.03),g=C([0x8f8c84,0x7d7a72,0x9a968c][rnd()*3|0],.95,.1);k.box(g,a[0],a[1],a[2],.86,.15,.44,RY,(rnd()-.5)*.02);if(i<18){const b=P(s,.63,.03);k.box(g,b[0],b[1],b[2],.88,.17,.36,RY)}}
  for(const o of BOL){const b=P(2.6,o,.05);k.at(...b,RY,v=>{const B=C(0x15161a,.38,.1);v.lathe(B,0,0,0,[[.12,0],[.12,.07],[.095,.1],[.085,.14],[.085,.66],[.1,.68],[.1,.72],[.08,.74],[.08,.8],[.1,.82],[.1,.86],[.07,.93],[0,.96]],12);for(let i=0;i<8;i++){const a=i*Math.PI/4;v.box(B,Math.cos(a)*.085,.15,Math.sin(a)*.085,.02,.5,.02,-a)}})}
  // lanterns: rows of three large ones, small ones between
  const WI=C(0x1d1d1e,.7);for(let r=0;r<5;r++){const s=6.5+r*7,h=4.75;k.wire(WI,P(s,-4.65,h+.15),P(s,.8,h),.22,.008,6);for(const[i,o]of[-3.7,-1.9,-.2].entries())k.paperLantern(...P(s,o,h-.1-(i==1?.1:0)),.33,.72,14);k.wire(WI,P(s+3.5,-4.65,h),P(s+3.5,.8,h+.1),.25,.007,6);for(let i=0;i<5;i++){const o=-4.1+i*1.02,t=(o+4.65)/5.45,q=P(s+3.5,o,h+.1*t-t*(1-t));i%2?k.paperLantern(...q,.12,.85,8):k.ball(L(0xffd9a0,3),q[0],q[1]-.06,q[2],.05,1)}}
  for(let i=0;i<3;i++){const s=42+i*6;k.wire(WI,P(s,-1,4.4),P(s,1.25,4.4),.08,.007,3);k.paperLantern(...P(s,.1,4.32),.2,.75,10)}
  // yellow pipes on the left wall
  const yl=C(0xd6bd55,.55,.2);for(const[s,r]of[[3.4,.055],[3.62,.04],[9.8,.05],[18.5,.055],[18.75,.035]]){k.tube(yl,[P(s,LW(s)+.1,.1),P(s,LW(s)+.1,2.4),P(s,LW(s)+.1,5.6)],r,7);for(const h of[.5,2,3.5,5]){const b=P(s,LW(s)+.08,h);k.box(yl,b[0],b[1],b[2],r*2.8,.06,.12,RY)}}
  k.tube(yl,[P(3.4,-4.58,.62),P(6,-4.58,.58),P(9.8,-4.58,.52)],.045,6);
  k.laneSign(R,SH,...P(4.6,.78,2.55),RY+Math.PI/2,1);
  // the two backs of the lane, as they are: coolers, meters, iron doors, pipes; a green arched door in a white wall in the narrow part
  backs(k,S,LW,-1,8.9,31.8,21,{lift:.165});backs(k,S,RW,1,20.8,37.6,23,{lift:.165});backs(k,S,RW,1,46,61.6,24,{lift:.165});
  {const s=42.6,p=S.at(s,RW(s)),w=C(0xefece2,.85),g=C(0x2f6b4c,.5);k.at(p[0],k.y(p[0],p[1])+LIFT,p[1],Math.atan2(p[3],-p[2]),q=>{q.box(w,0,-.1,.02,3.2,3.3,.05).box(g,0,0,.06,1.3,2.1,.05);for(let i=0;i<=10;i++){const a=i*Math.PI/10;q.box(g,Math.cos(a)*.3,2.1,.06,.12,Math.sin(a)*.62+.02,.05);q.box(w,Math.cos(a)*.74,2.04+Math.sin(a)*.74,.07,.2,.13,.09,0,a-Math.PI/2)}for(const e of[-1,1])q.box(w,e*.74,0,.07,.15,2.1,.09);for(const e of[-.32,.32])for(const y of[.18,1.1])q.box(C(0x3f8461,.45),e,y,.092,.46,.74,.02);q.box(D0,0,0,.09,.02,2.1,.02).box(G(0xc9a24a,.3),.12,1.05,.12,.04,.14,.05).box(C(0x9a968c,.95),0,-.12,.24,1.7,.16,.42);q.box(C(0xf4f1e8,.6),0,3.02,.34,1.5,.03,.66,0,0,.3)})}
  return k.end({sheet:['halelane',...SH,draw]})}
export function far(H){const k=new Set(info,H);for(let r=0;r<5;r++){const p=S.at(6.5+r*7,-1.9);k.box(C(0xb3201f),p[0],k.y(p[0],p[1])+4.1,p[1],3.6,.4,.4,RY+Math.PI/2)}return k.end({shadow:false})}
