// The gate of the water park in Tambun, facing the road in the west: three tall openings in brick-red stone with plants on top, a wall in ochre blocks,
// and behind it, over the stream, the two teal slides, the tube tower and thatched roofs one sees from outside. Inside: js/sets/p_lostworld.js.
import {Kit,mat,T} from './kit.js';
export const info={id:'lostworld',name:'Lost World of Tambun',cat:'park',x:9057.5,z:-3146,ry:-Math.PI/2,hide:22,clear:34,label:14,
  solid:[[-14,0,5,5],[-5.2,0,3,5],[5.2,0,3,5],[14,0,5,5],[0,-3.2,34,.4],[-26,-.4,20,1.2],[26,-.4,20,1.2]],enter:[0,6],own:1}; // own: the way in is the ticket (js/places/lostworld.js), enter is only where the map and rides lead
const tube=(k,m,p,r)=>k.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),p.length*6,r,8));
const back=k=>{const teal=mat.flat(0x1fa196,.3),blue=mat.flat(0x1d6fc4,.3),yel=mat.flat(0xf0b41e,.35),leg=mat.flat(0xe9e4d6,.6),th=mat.flat(0xa9834a,.95),wd=mat.wood(0x7a5230),red=mat.flat(0xa8432c,.85);
  k.at(17,0,-42,0,k=>{k.box(mat.flat(0x4c6b30,.98),0,-1,-6,14,10,8);for(const s of[-1.4,1.4])tube(k,teal,[[s,9.6,-3],[s,7,2],[s,5,6],[s,2.6,11],[s,1,15]],.6);for(const s of[-3.4,3.4])for(const z of[-8,-3.4])k.cyl(wd,s,9,z,.13,3);k.hip(red,0,12,-5.7,8,6,2.4,.5)});
  k.at(-17,0,-40,0,k=>{for(const x of[-4,4])for(const z of[-2.5,2.5])k.cyl(wd,x,0,z,.18,11.6);k.box(wd,0,8.8,0,9,.3,6).hip(th,0,11.5,0,9,6,2.6,.7);const P=[[3,9.6,3],[8,8.6,5],[10,7.6,0],[6,6.6,-3],[3,5.6,2],[7,4.4,6],[11,3,5]];tube(k,blue,P,.85);tube(k,yel,P.slice(2,4),.87);for(const q of P.slice(1,6))k.cyl(leg,q[0],0,q[2],.1,q[1]-.7)})};
const gate=k=>{const c=mat.plaster(0x9c5a3e,.35),d=mat.flat(0x86492f,.9),o=mat.plaster(0xc9a067,.4),g=mat.flat(0x4c7a2e,.95),g2=mat.flat(0xc2467a,.95);
  for(const[x,w]of[[-14,5],[-5.2,3],[5.2,3],[14,5]]){k.box(c,x,-.4,0,w,8.6,5);for(let i=0;i<7;i++)k.box(d,x,.6+i*1.1,0,w+.1,.07,5.1)}k.box(c,0,6.2,0,31,2.6,4.4).box(d,0,8.6,0,33,.5,5.8).box(c,0,9,0,14,2.6,3.6);
  for(let i=0;i<30;i++){const x=-15.4+i*1.06,r=.5+.3*((i*7%5)/5);if(Math.abs(x)<7.4&&i%2)continue;k.add(i%5==2?g2:g,new T.IcosahedronGeometry(r,1),x,9.35,i%2?1.9:-1.9)}
  for(const s of[-1,1])for(let i=0;i<7;i++)k.box(o,s*(18+i*2.9),-.4,-.4,2.9,2.9+.7*((i*3%4)/4),1)};
export function build(){const k=new Kit();gate(k);back(k);k.sign('TAMBUN LOST WORLD',0,9.35,1.95,12.4,1.7,{bg:'#1f5fa8',fg:'#ffd84a',font:'900 84px Arial, sans-serif',frame:0x173f70});k.sign('ENTRANCE  MASUK',0,6.75,2.3,4.6,.7,{bg:'#7a3a26',fg:'#f6e6c4',font:'700 76px Arial, sans-serif'});
  const w=mat.wood(0x6e4a2a),l=mat.lamp(0xffc070);for(const x of[-9.6,-1.9,1.9,9.6])k.cyl(w,x,0,3.6,.07,3).box(l,x,2.7,3.6,.28,.4,.28);k.box(mat.flat(0x3a2418,.7),0,0,-3.2,33,6.2,.2);for(const x of[-9.4,0,9.4])k.box(mat.glass(),x,.1,-3.05,5,5.6,.1);
  for(const s of[-1,1])for(const x of[8.8,19.5])k.pot(s*x,0,3.4,1.7,0x8a4a34);return k.done()}
export function far(){const k=new Kit();gate(k);back(k);return k.done(false)}
