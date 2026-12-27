// The gate of the water park in Tambun, facing the road in the west, after public photographs: a long temple front in brown weathered blocks with a stepped tower and a
// great stair over the middle, a dark portico between square piers, a terracotta forecourt with pink flowers in bowls, and the three big seated cats everybody is photographed with.
// Behind it, over the stream, the two teal slides, the tube tower and thatched roofs one sees from outside. Inside: js/sets/p_lostworld.js.
// The lettering is our own, not the sign of the park.
import {Kit,mat,T,night} from './kit.js';import {positionLocal,positionWorld,normalLocal,normalWorld,color,vec3,float,select,floor,fract,mix,smoothstep,min,max,fwidth,mod} from 'three/tsl';import {noise3,fractal3} from '../noise.js';
const FZ=-8; // front of the building; the forecourt lies between it and the road
export const info={id:'lostworld',name:'Lost World of Tambun',cat:'park',x:9057.5,z:-3146,ry:-Math.PI/2,hide:22,clear:36,label:16,
  solid:[[-13.9,FZ-4,10.8,8],[13.9,FZ-4,10.8,8],[0,FZ-6.4,17,3.6],[-2.7,FZ-.7,1.5,1.5],[2.7,FZ-.7,1.5,1.5],[-7.9,FZ-.7,1.5,1.5],[7.9,FZ-.7,1.5,1.5],[-25,FZ-1.5,12,1.6],[25,FZ-1.5,12,1.6],
    [-12.6,-.9,.7,12.2,0,1.2],[12.6,-.9,.7,12.2,0,1.2],[-6.4,3.4,1.5,2.1],[0,3.4,1.5,2.1],[6.4,3.4,1.5,2.1]],enter:[0,5.4],own:1}; // own: the way in is the ticket (js/places/lostworld.js), enter is only where the map and rides lead
const tube=(k,m,p,r)=>k.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),p.length*6,r,8));
const back=k=>{const teal=mat.flat(0x1fa196,.3),blue=mat.flat(0x1d6fc4,.3),yel=mat.flat(0xf0b41e,.35),leg=mat.flat(0xe9e4d6,.6),th=mat.flat(0xa9834a,.95),wd=mat.wood(0x7a5230),red=mat.flat(0xa8432c,.85);
  k.at(17,0,-42,0,k=>{k.box(mat.flat(0x4c6b30,.98),0,-1,-6,14,10,8);for(const s of[-1.4,1.4])tube(k,teal,[[s,9.6,-3],[s,7,2],[s,5,6],[s,2.6,11],[s,1,15]],.6);for(const s of[-3.4,3.4])for(const z of[-8,-3.4])k.cyl(wd,s,9,z,.13,3);k.hip(red,0,12,-5.7,8,6,2.4,.5)});
  k.at(-17,0,-40,0,k=>{for(const x of[-4,4])for(const z of[-2.5,2.5])k.cyl(wd,x,0,z,.18,11.6);k.box(wd,0,8.8,0,9,.3,6).hip(th,0,11.5,0,9,6,2.6,.7);const P=[[3,9.6,3],[8,8.6,5],[10,7.6,0],[6,6.6,-3],[3,5.6,2],[7,4.4,6],[11,3,5]];tube(k,blue,P,.85);tube(k,yel,P.slice(2,4),.87);for(const q of P.slice(1,6))k.cyl(leg,q[0],0,q[2],.1,q[1]-.7)})};
// weathered blocks in courses: every stone its own brown, dark rain runs, moss on top
let ST=null;const stone=()=>ST??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.94}),p=positionLocal,a=normalLocal.abs(),s=select(a.x.greaterThan(a.z),p.z,p.x),row=p.y.div(.42),r=floor(row),q=s.div(.92).add(mod(r,2).mul(.5)).add(r.mul(.13)),fx=fract(q),fy=fract(row),
    k=smoothstep(.55,.12,max(fwidth(q),fwidth(row))),jn=max(smoothstep(.035,.012,min(fx,fx.oneMinus())),smoothstep(.07,.025,min(fy,fy.oneMinus()))).mul(k).mul(a.y.oneMinus()),v=noise3(vec3(floor(q).mul(7.3),r.mul(3.1),1)).mul(.5).add(.5),w=positionWorld,f=fractal3(vec3(w.x.mul(1.1),w.y.mul(.22),w.z.mul(1.1)),3).mul(.5).add(.5),g=noise3(w.mul(5)).mul(.5).add(.5);
  let c=mix(color(0x74492b),color(0xa97345),v.mul(k).add(k.oneMinus().mul(.5))).mul(g.mul(.35).add(.82));c=mix(c,color(0x33271d),smoothstep(.5,.78,f).mul(.62));c=mix(c,color(0x4b4a2a),smoothstep(.5,.9,normalWorld.y).mul(f).mul(.8));const o=m.colorNode=c.mul(jn.mul(-.55).add(1));
  // at night: lamps at the foot of the front, one every 3.6 m, their light fans out and dies upwards
  const u=p.x.div(3.6).fract().sub(.5).mul(3.6),h=p.y.max(.2),fan=smoothstep(h.mul(.32).add(.7),0,u.abs()),up=smoothstep(11,.5,h);m.emissiveNode=o.mul(color(0xffb060)).mul(fan.mul(.8).add(.12).mul(up).mul(up)).mul(normalLocal.z.max(0)).mul(night).mul(1.5);return m})();
const C={dark:()=>mat.flat(0x1c1511,.95),floor:()=>mat.stone(0xb06a4c),paver:()=>mat.brick(0xa06455,0x8d7468),rail:()=>mat.plaster(0x82452f,.35),bronze:()=>mat.flat(0x6a4537,.42,.25),leaf:()=>mat.flat(0x46762c,.9),leaf2:()=>mat.flat(0x6f9a3c,.9),pink:()=>mat.flat(0xd2418c,.85),lamp:()=>mat.lamp(0xffc070)};
const BALL=new T.SphereGeometry(1,14,10),ball=(k,m,x,y,z,a,b,c,rx=0,rz=0)=>k.add(m,BALL.clone().scale(a,b,c),x,y,z,0,rx,rz);
// a big cat, sitting: round haunches, straight front legs, collar line, tail round the feet
const cat=(k,x,z)=>k.at(x,.12,z,0,k=>{const m=C.bronze();k.box(m,0,0,0,1.3,.1,1.9);
  k.lathe(m,0,.1,-.12,[[.02,0],[.56,.02],[.6,.35],[.5,.8],[.42,1.2],[.37,1.5],[.3,1.72],[.02,1.8]],18);for(const s of[-1,1]){ball(k,m,s*.36,.42,-.2,.32,.42,.55);ball(k,m,s*.42,.17,.3,.17,.1,.3);k.cyl(m,s*.17,.1,.42,.13,1.25,.17,10);ball(k,m,s*.17,.18,.56,.15,.11,.24);
    k.add(m,new T.ConeGeometry(.15,.36,4),s*.2,2.42,.0,Math.PI/4+s*.2,0,-s*.16)}
  ball(k,m,0,1.35,.14,.36,.42,.3);k.cyl(m,0,1.66,.0,.33,.05,.33,18);ball(k,m,0,2.02,.08,.35,.34,.36);ball(k,m,0,1.93,.38,.17,.13,.13);ball(k,m,0,1.98,.5,.05,.035,.035);for(const s of[-1,1])ball(k,C.dark(),s*.14,2.1,.385,.055,.035,.03);
  k.add(m,new T.TubeGeometry(new T.CatmullRomCurve3([[.1,.18,-.75],[-.45,.17,-.6],[-.68,.17,-.1],[-.62,.17,.45]].map(p=>new T.Vector3(...p))),12,.085,7),0,0,0)});
// foxtail palm: grey trunk, drooping plumes
const palm=(k,x,z,h,t)=>{k.cyl(mat.stone(0x9b958a),x,0,z,.17,h,.12,9).cyl(C.leaf2(),x,h,z,.13,.7,.08,8);const v=[];for(let i=0;i<11;i++){const a=i*2.4+t,L=2.1+(i%3)*.3,e=.95-(i%4)*.3,ca=Math.cos(a),sa=Math.sin(a),P=(u,w,d)=>{const r=L*u,y=h+.6+Math.sin(e)*L*u-u*u*L*.85+d;return[x+ca*r-sa*w,y,z+sa*r+ca*w]};
    for(let j=0;j<10;j++){const u=.12+j*.09,w=.5*Math.sin(Math.min(1,u*1.05)*Math.PI*.8+.35);for(const s of[-1,1]){v.push(...P(u,0,.02),...P(u+.085,0,.02),...P(u+.12,s*w,-.3*w));v.push(...P(u,0,.02),...P(u+.12,s*w*.75,.28*w),...P(u+.085,0,.02))}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const b=g.clone(),q=b.attributes.position.array;for(let i=0;i<q.length;i+=9)for(let j=0;j<3;j++){const w=q[i+3+j];q[i+3+j]=q[i+6+j];q[i+6+j]=w}b.computeVertexNormals();k.add(C.leaf(),g).add(C.leaf(),b)};
// loose leaves round a point, some of them flowers
const tuft=(k,x,y,z,r,n,fl=0,s=1)=>{const L=[],F=[];for(let i=0;i<n;i++){const a=i*2.4+s,e=(i*7%n)/n*1.5-.15,q=r*(.55+.45*((i*5%7)/6)),X=x+Math.cos(a)*Math.cos(e)*q,Y=y+Math.sin(e)*q,Z=z+Math.sin(a)*Math.cos(e)*q,t=r*.34,b=a+i,c=Math.cos(b)*t,d=Math.sin(b)*t,o=i<fl?F:L,p=[X-c,Y,Z-d,X+c,Y+.2*t,Z+d,X+d*.5,Y+t*1.1,Z-c*.5];o.push(...p,p[3],p[4],p[5],p[0],p[1],p[2],p[6],p[7],p[8])}
  for(const[o,m]of[[L,C.leaf()],[F,C.pink()]])if(o.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.computeVertexNormals();k.add(m,g)}};
const body=(k,full)=>{const c=stone(),e=(x,y,z,w,h,d)=>k.box(c,x,y,z,w,h,d),z=FZ;
  // long front with the portico cut into the middle
  for(const s of[-1,1]){e(s*13.9,-.4,z-4,10.8,7.6,8);e(s*13.9,7.2,z-3.8,11.3,.35,8.6);e(s*14,7.5,z-3.6,5.4,1.9,5);e(s*14,9.4,z-3.6,5.9,.3,5.5);for(const q of[-2,0,2])e(s*14+q,9.7,z-1.6,1.1,.55,.7);
    e(s*21.3,-.4,z-1.8,4.2,5.6,2.6);e(s*26,-.4,z-1.5,9,3.6,1.4);e(s*26,3.2,z-1.5,9.2,.25,1.7);e(s*31,-.4,z-1.5,1.6,4.4,2)}
  e(0,4.7,z-3.7,17.2,2.5,7.4);e(0,7.2,z-3.6,17.6,.35,8);e(0,6.3,z+.05,17.4,.22,.35);
  for(const x of[-7.9,-2.7,2.7,7.9]){e(x,0,z-.7,1.5,4.7,1.5);e(x,0,z-.7,1.8,.5,1.8);e(x,4.2,z-.7,1.85,.3,1.85)}
  // stepped tower over it, the stair up the middle between two blocks
  for(const s of[-1,1]){e(s*5.2,7.5,z-4.4,6.4,3.1,6.2);e(s*5.2,10.6,z-4.4,6.7,.28,6.5);e(s*3.6,10.8,z-5.2,3.4,1.5,4.6);e(s*3.6,12.3,z-5.2,3.6,.22,4.8);e(s*6.4,10.8,z-5,2,.9,3.6);e(s*2.8,12.5,z-5.8,1.9,1.4,3.4);e(s*2.8,13.9,z-5.8,2.1,.2,3.6);e(s*2.35,7.5,z-1.5,.8,3.4,1)}
  e(0,7.5,z-6,4,6.2,3);const n=full?22:6;for(let i=0;i<n;i++)e(0,7.5,z-1.5-i*3.4/n,3.9,(i+1)*5.7/n,3.4/n+.02);
  k.box(C.dark(),0,0,z-6.4,17,4.7,3.6)};
// the land climbs by one metre in twenty from the road to the gate: the forecourt lies on that slope, the building stands at its upper end
const UP=.52,slope=(k,f)=>{const o=k.X;k.X=o.clone().multiply(new T.Matrix4().makeRotationX(.05).setPosition(0,.12,0));f(k);k.X=o};
const front=k=>{const z=FZ,c=stone(),D=C.dark(),l=C.lamp(),L=mat.flat(0xb9b0a0,.7);
  // blind arches on the corner blocks, cut stones round the portico
  for(const s of[-1,1]){k.add(D,new T.CircleGeometry(.75,16,0,Math.PI),s*14,8.2,z-1.08);k.box(D,s*14,7.75,z-1.1,1.5,.45,.04);for(const x of[10.2,13.9,17.6])k.box(c,s*x,0,z+.12,1.1,6.4,.5).box(c,s*x,6.4,z+.15,1.35,.3,.7);for(const x of[12,15.8]){k.box(D,s*x,1.2,z+.02,1.6,2.9,.06);k.box(c,s*x,1,z+.15,2,.2,.4);for(let i=0;i<4;i++)k.box(c,s*x-.6+i*.4,1.2,z+.06,.1,2.9,.1)}
    tuft(k,s*14,1.2,z+.9,.8,90,10,s);for(let i=0;i<5;i++)tuft(k,s*(10.6+i*1.7),7.75,z+.1,.42,34,i%2?16:2,i);for(let i=0;i<4;i++)tuft(k,s*(4+i*1.4),10.95,z-1.6,.4,30,i==1?12:0,i+s);tuft(k,s*2.7,12.6,z-3.3,.4,30,0,s)}
  // inside the portico: ticket windows, price boards, turnstiles, lamps
  k.box(C.floor(),0,0,z-2.6,17,.13,6);for(const x of[-5.3,0,5.3]){k.box(mat.wood(0x6b4327),x,.1,z-4.25,4.2,1.05,.7).box(mat.wood(0x8a5a36),x,1.15,z-4.2,4.4,.07,.9);k.box(mat.glass(0x3a4a48,.9),x,1.25,z-4.56,4,1.5,.05);k.box(mat.wood(0x5a3823),x,2.85,z-4.4,4.4,.85,.3);for(const q of[-1.3,0,1.3])k.box(l,x+q,4.45,z-2.6,.5,.06,.5);k.box(L,x-1.4,1.26,z-4.5,.05,1.5,.08).box(L,x+1.4,1.26,z-4.5,.05,1.5,.08)}
  k.sign('TIKET  TICKETS',0,2.9,z-4.2,3.3,.51,{bg:'#4a2c1a',fg:'#f6e6c4',font:'700 74px Arial, sans-serif'});k.sign('MASUK  ENTRANCE',5.3,2.9,z-4.2,3.3,.51,{bg:'#4a2c1a',fg:'#f6e6c4',font:'700 70px Arial, sans-serif'});k.sign('KELUAR  EXIT',-5.3,2.9,z-4.2,3.3,.51,{bg:'#4a2c1a',fg:'#f6e6c4',font:'700 74px Arial, sans-serif'});
  for(const x of[-7.9,-2.7,2.7,7.9]){k.box(D,x,2.55,z+.12,.12,.5,.16).box(l,x,2.65,z+.24,.24,.34,.2)}
  // the name: our own letters, water blue with a pale edge, over a line of small ones
  const nm=mat.picture('lwname',1024,420,(q,w,h)=>{q.clearRect(0,0,w,h);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';const t=(s,f,y,o,g0,g1,W)=>{q.font=f;q.strokeStyle='#173c66';q.lineWidth=o+12;q.strokeText(s,w/2,y,W);q.strokeStyle='#f4f8fa';q.lineWidth=o;q.strokeText(s,w/2,y,W);const g=q.createLinearGradient(0,y-80,0,y+80);g.addColorStop(0,g0);g.addColorStop(1,g1);q.fillStyle=g;q.fillText(s,w/2,y,W)};t('LOST WORLD','900 170px Georgia, serif',112,20,'#63c2ea','#1d62b4',960);t('OF TAMBUN','900 96px Georgia, serif',254,14,'#63c2ea','#1d62b4',620);q.font='700 44px Arial, sans-serif';q.fillStyle='#f7efd8';q.fillText('THEME PARK  ·  HOT SPRINGS',w/2,370,900)},{alpha:1});
  for(const[x,w]of[[0,6.9]])k.add(nm,new T.PlaneGeometry(w,w*.41),x,6.35,z+.42);for(const x of[-3,-1,1,3])k.box(D,x,4.95,z+.75,.16,.12,.3).box(l,x,5.03,z+.8,.12,.03,.18);
  };
const court=k=>{const D=C.dark(),l=C.lamp(),z=FZ;
  // forecourt: terracotta slab with joints, a strip of old pavers by the road, rails with square bars, bowls of bougainvillea
  k.box(C.floor(),0,-.5,-1.3,26.6,.62,13.4);k.box(C.paver(),0,-.5,5.9,26.6,.6,1);for(let i=0;i<4;i++)k.box(D,0,.12,-6+i*3.2,26.4,.004,.035);for(const x of[-8,-2.7,2.7,8])k.box(D,x,.12,-1.3,.035,.004,13.2);
  const r=C.rail();for(const s of[-1,1]){k.box(r,s*12.6,.1,-.9,.42,.3,12).box(r,s*12.6,.85,-.9,.5,.2,12);for(let i=0;i<30;i++)if(i%6!=5)k.box(r,s*12.6,.35,-6.6+i*.4,.2,.55,.17);
    for(let i=0;i<5;i++){const y=1.25,q=-6.5+i*2.8;k.box(r,s*12.6,.1,q,.72,y,.72).box(r,s*12.6,y,q,.86,.14,.86);ball(k,C.bronze(),s*12.6,1.62,q,.2,.28,.22);k.lathe(C.bronze(),s*12.6,1.85,q,[[.1,0],[.42,.2],[.56,.34],[.5,.34],[.1,.26]],14);tuft(k,s*12.6,2.2,q,.62,70,34,i)}
    for(let i=0;i<8;i++)tuft(k,s*14.4,.5,-6.6+i*1.5,.85,46,i%3?0:12,i+s);k.box(mat.flat(0x4c6b30,.98),s*15.4,-.5,-1,4.6,.6,12)}
  for(const[x,q,h]of[[-15.4,-5.6,4.2],[-16.6,-2.4,3.6],[-15.2,.8,4],[15.4,-5.4,4.1],[16.6,-2.2,3.7],[15.2,1,4]])palm(k,x,q,h,x+q);for(const x of[-9.6,9.6])k.pot(x,.12,z+1,1.7,0x8a4a34);
  for(const x of[-6.4,0,6.4]){cat(k,x,3.4);k.box(D,x+.9,.12,4.4,.18,.2,.18).box(l,x+.9,.32,4.4,.13,.05,.13)}};
export function build(){const k=new Kit();k.at(0,UP,0,0,k=>{body(k,1);front(k)});slope(k,court);back(k);return k.done()}
export function far(){const k=new Kit();k.at(0,UP,0,0,k=>body(k,0));slope(k,k=>{for(const s of[-1,1])k.box(C.rail(),s*12.6,.1,-.9,.45,1,12);k.box(C.floor(),0,-.5,-.8,26.6,.62,14.4);for(const x of[-6.4,0,6.4])k.cyl(C.bronze(),x,.1,3.3,.6,1.6,.35,8).cyl(C.bronze(),x,1.7,3.4,.3,.75,.3,8)});back(k);return k.done(false)}
