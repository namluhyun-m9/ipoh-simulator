// Church of St John the Divine, Ipoh: small red brick Gothic parish church, red Marseille tiles, nave with aisles, west porch, bell tower, chancel and vestry.
// Local axes: +z = west end (porch, turning circle), -x = north (Jalan Saint John).
import {Kit,mat,T,night} from './kit.js';
import {positionLocal,normalLocal,color,mix,smoothstep,select,fract,floor,abs,hash,min,vec3,mx_noise_float,mx_fractal_noise_float} from 'three/tsl';
export const info={id:'stjohn',name:'Church of St John the Divine',cat:'church',x:317.2,z:-471.4,ry:-Math.PI/2,hide:9,clear:19,label:17,
  solid:[[0,1.8,12.1,22],[1.4,-12.5,8.8,6.6],[-4.95,11.1,4.6,4.6],[-2.1,14.4,.5,2.9],[2.1,14.4,.5,2.9],[5.6,20.2,2.2,.4]],enter:[0,18]};
const M={},once=(k,f)=>M[k]??=f(),P=Math.PI;
const across=()=>select(abs(normalLocal.z).greaterThan(abs(normalLocal.x)),positionLocal.x,positionLocal.z);
// kit brick with soot, rain streaks and a damp foot laid over it
const brick=()=>once('b',()=>{const m=mat.brick(0x96503a,0x9c8d7a),p=positionLocal,big=mx_fractal_noise_float(vec3(p.x.mul(.55),p.y.mul(.22),p.z.mul(.55)),4).mul(.5).add(.5),fine=mx_noise_float(vec3(p.x.mul(5),p.y.mul(.35),p.z.mul(5))).mul(.5).add(.5);
  const soot=smoothstep(.45,.85,big.mul(.75).add(fine.mul(.35))),foot=smoothstep(1.3,0,p.y.add(big.mul(.8)).sub(.3));m.colorNode=m.colorNode.mul(mix(vec3(1),vec3(.45,.43,.4),soot.mul(.75))).mul(mix(vec3(1),vec3(.52,.56,.45),foot)).mul(big.mul(.35).add(.86));return m});
// limewashed inside walls, lit warmly at night by the hanging lamps
const inner=()=>once('i',()=>{const m=new T.MeshStandardNodeMaterial({color:0xe9e1cc,roughness:.9,side:T.DoubleSide});m.emissiveNode=color(0xffb870).mul(night).mul(.42);return m});
const tile=()=>mat.tile(0xa24a2b),band=()=>mat.stone(0x7c3a29);
// leaded coloured glass: dim by day, glowing by night
const stained=()=>once('g',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.18,metalness:.1,side:T.DoubleSide}),p=positionLocal,a=across(),d1=a.add(p.y.mul(.62)).div(.21),d2=a.sub(p.y.mul(.62)).div(.21),lead=min(abs(fract(d1).sub(.5)),abs(fract(d2).sub(.5))),
  h=hash(floor(d1.add(.5)).mul(37).add(floor(d2.add(.5)).mul(11)).add(5000)),c=mix(mix(color(0x2c5a86),color(0x3d7a5a),smoothstep(.3,.36,h)),mix(color(0xb98a34),color(0x8e2f2b),smoothstep(.82,.86,h)),smoothstep(.6,.64,h)),q=mix(color(0x0c0c0e),c,smoothstep(.03,.08,lead));
  m.colorNode=q.mul(.3).add(.012);m.emissiveNode=q.mul(color(0xffd8a0)).mul(night).mul(1.15);return m});
const cream=()=>mat.plaster(0xe2d8c2,.7),wood=()=>mat.wood(0x4a2c1a),dark=()=>mat.flat(0x2b2623,.6),pipe=0x2b2623,
  board=()=>mat.picture('stjohn_board',768,384,(c,w,h)=>{c.fillStyle='#4b1d18';c.fillRect(0,0,w,h);c.strokeStyle='#d8b566';c.lineWidth=7;c.strokeRect(18,18,w-36,h-36);c.fillStyle='#f0dfb4';c.textAlign='center';c.font='bold 62px Georgia,serif';c.fillText('CHURCH OF',w/2,112);c.fillText('ST JOHN THE DIVINE',w/2,192,w-90);c.font='44px Georgia,serif';c.fillText('Anglican Church',w/2,268);c.fillText('Ipoh',w/2,326)});
const arch=(C,x,y,w,h)=>{const a=x-w/2,b=x+w/2,s=y+h-w*.866,p=new C();p.moveTo(a,y);p.lineTo(a,s);p.absarc(b,s,w,P,P*2/3,true);p.absarc(a,s,w,P/3,0,true);p.lineTo(b,y);p.closePath();return p};
const ex=(s,d,n=5)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});
const poly=v=>new T.Shape(v.map(p=>new T.Vector2(p[0],p[1])));
// flat wall facing +z cut from an outline, holes [x,sill,w,h] are pointed arches
const panel=(k,m,v,H=[],th=.4,z=0)=>{const s=poly(v);for(const o of H)s.holes.push(arch(T.Path,...o));return k.add(m,ex(s,th),0,0,z-th)};
const ring=(k,m,[x,y,w,h],t,d,z,sill=1)=>{const s=arch(T.Shape,x,y,w+2*t,h+t*1.6);s.holes.push(arch(T.Path,x,y+.001,w,h));k.add(m,ex(s,d),0,0,z);if(sill){k.box(m,x,y-.13,z+d/2,w+2*t+.16,.12,d+.14);k.add(m,new T.BoxGeometry(w,.05,.3),x,y+.03,z-.06,0,.45)}};
// brick voussoirs following the pointed head, just outside a surround of width t
const vous=(k,[x,y,w,h],t,z)=>{const s=y+h-w*.866,W=w+2*t,n=Math.max(4,Math.round(W*1.047/.105)),top=s+t*.1;for(const q of[-1,1])for(let i=0;i<n;i++){const a=(i+.5)/n*P/3,r=W+.115;k.add(band(),new T.BoxGeometry(.21,W*1.047/n*.82,.07),x+q*(Math.cos(a)*r-W/2),top+Math.sin(a)*r,z+.012+(i%2)*.008,0,0,q*a)}k.box(band(),x,top+(W+.03)*.866,z+.02,.11,.26,.08)};
const glaze=(k,o,z=0,t=.13)=>{const[x,y,w,h]=o;k.add(stained(),new T.ShapeGeometry(arch(T.Shape,x,y,w,h),5),0,0,z-.25);ring(k,cream(),o,t,.12,z-.05);if(w>.45)vous(k,o,t,z);for(let i=1;y+i*.62<y+h-w*.6;i++)k.box(dark(),x,y+i*.62,z-.22,w,.03,.03);if(w>.6&&w<.64){k.add(dark(),new T.BoxGeometry(w-.06,.03,.05),x,y+.66,z-.12);k.add(stained(),new T.BoxGeometry(w-.1,.5,.03),x,y+.4,z-.16,0,.32)}for(const e of[-.17,.17])k.box(dark(),x+e*w,y,z-.215,.018,h-w*.5,.018)};
const wedge=(k,m,x,y,z,w,h,d)=>{const g=ex(poly([[0,0],[d,0],[0,h]]),w);g.rotateY(-P/2);g.translate(w/2,0,0);k.add(m,g,x,y,z)};
// two-stage buttress standing out towards +z
const butt=(k,h,w=.55,d=.75)=>{const a=h*.55;k.box(brick(),0,0,d/2,w,a,d);wedge(k,cream(),0,a,d*.55,w+.06,.42,d*.45+.05);k.box(brick(),0,a,d*.275,w,h-a-.45,d*.55);wedge(k,cream(),0,h-.45,0,w+.06,.5,d*.55+.05);k.box(cream(),0,.55,d/2,w+.08,.1,d+.08)};
const roof=(k,a,ye,yr,z0,z1,o=.45,t=.16)=>{const s=(yr-ye)/a,e=ye-s*o;k.add(tile(),ex(poly([[-a-o,e],[-a-o,e+t],[0,yr+t*1.5],[a+o,e+t],[a+o,e],[0,yr]]),z1-z0),0,0,z0);const g=new T.CylinderGeometry(.13,.13,z1-z0,8);g.rotateX(P/2);k.add(tile(),g,0,yr+t*1.5,(z0+z1)/2);
  for(const q of[-1,1])k.box(wood(),q*(a+o-.03),e-.06,(z0+z1)/2,.06,.2,z1-z0)};
const coping=(k,a,ye,yr,z,d=.55,t=.2)=>{const s=(yr-ye)/a,e=.3;k.add(cream(),ex(poly([[-a-e,ye-s*e],[-a-e,ye-s*e+t],[0,yr+t*1.5],[a+e,ye-s*e+t],[a+e,ye-s*e],[0,yr]]),d),0,0,z-d/2);for(const q of[-1,1])k.box(cream(),q*(a+.12),ye-s*e-.32,z,.5,.42,d)};
const cross=(k,x,y,z,s=1,m=cream())=>k.box(m,x,y,z,.3*s,.22*s,.3*s).box(m,x,y+.2*s,z,.13*s,1.15*s,.13*s).box(m,x,y+.86*s,z,.72*s,.13*s,.13*s);
const NW=3.3,AW=6.05,EV=7,RD=11,A0=3.7,A1=5.5,ZF=12.8,ZB=-9.2,TX=-4.95,TZ=11.1,TS=2,TH=13.2,CW=2.8,CE=5.4,CR=8.8,CB=-15.8;
export function build(){const k=new Kit(),b=brick(),c=cream(),w=wood();
  const front=(a,ye,yr)=>[[-a,0],[a,0],[a,ye],[0,yr],[-a,ye]];
  // west front of the nave: door inside the porch, three stepped lancets, slit in the gable
  const W3=[[-1.25,5.35,.78,2.6],[0,5.35,.95,3.35],[1.25,5.35,.78,2.6]];
  panel(k,b,front(NW,EV+.25,RD+.3),[[0,.3,2,3.1],...W3,[0,9.55,.3,.85]],.45,ZF);W3.forEach(o=>glaze(k,o,ZF));ring(k,c,[0,9.55,.3,.85],.1,.1,ZF-.03);k.box(dark(),0,9.5,ZF-.3,.4,1,.05);
  coping(k,NW,EV+.25,RD+.3,ZF-.2);cross(k,0,RD+.75,ZF-.2,1.05);
  // west doors stand open: oak leaves with iron straps, folded back into the church
  for(const s of[-1,1])k.at(s*1,0,ZF-.45,s*-1.32,q=>{const g=poly([[0,0],[-s*.98,0],[-s*.98,2.95],[-s*.6,2.55],[-s*.2,1.9],[0,1.3]]);q.add(w,ex(g,.07),0,.3,-.035);for(const y of[.75,1.45])for(const f of[-.05,.05])q.box(dark(),-s*.45,y,f,.8,.07,.02);for(let i=1;i<6;i++)for(const f of[-.04,.04])q.box(dark(),-s*i*.16,.3,f,.014,1.3,.012);q.cyl(mat.gold(),-s*.86,1.25,.07,.03,.12)});
  ring(k,c,[0,.3,2,3.1],.14,.12,ZF-.05,0);
  // inside, seen through the open doors: tiled aisle, pews, arcade, chancel arch, altar and hanging lamps
  {const p=inner();k.box(mat.floorTile(0xb9a27c,0x7a3f33,0x39524d),0,.16,(CB+ZF)/2,2*AW-.9,.14,ZF-CB-.9);
   for(let i=0;i<13;i++)for(const s of[-1,1]){const z=ZB+3+i*1.25;k.box(w,s*1.95,.72,z,2,.06,.42).box(w,s*1.95,.72,z+.24,2,.55,.05);for(const e of[-.98,.98])k.box(w,s*1.95+e,.3,z,.07,.95,.55)}
   for(const s of[-1,1]){for(let i=1;i<5;i++)k.cyl(p,s*NW*.95,.3,ZB+4.4*i,.24,3,.22,14).box(p,s*NW*.95,.3,ZB+4.4*i,.62,.3,.62).box(p,s*NW*.95,3.25,ZB+4.4*i,.62,.2,.62);k.at(s*(NW-.36),0,(ZF+ZB)/2,-s*P/2,q=>{const L=ZF-ZB,H=[0,1,2,3,4].map(i=>[-L/2+4.4*(i+.5),2.6,3.7,2.95-.05]);const v=poly([[-L/2,3.4],[L/2,3.4],[L/2,EV],[-L/2,EV]]);H.forEach(o=>{const n=new T.Path();n.moveTo(o[0]-1.85,3.401);n.quadraticCurveTo(o[0]-1.7,4.7,o[0],5.2);n.quadraticCurveTo(o[0]+1.7,4.7,o[0]+1.85,3.401);n.closePath();v.holes.push(n)});for(let i=0;i<5;i++)for(const d of[-.55,0,.55])v.holes.push(arch(T.Path,H[i][0]+d,A1+.42,.38,.86));q.add(p,new T.ShapeGeometry(v,6))})}
   panel(k,p,front(NW-.05,EV,RD-.2),[[0,.3,4.2,6.2]],.3,ZB+.45);k.box(mat.stone(0x9a9284),0,.3,-12.3,5,.18,6).box(cream(),0,.48,-14.6,2.2,.95,.8).box(mat.flat(0x7a1f22,.9),0,.9,-14.19,.9,.54,.02);cross(k,0,1.43,-14.7,.6,mat.gold());for(const s of[-1,1])k.cyl(mat.gold(),s*.8,1.43,-14.6,.03,.3).cyl(mat.lamp(),s*.8,1.73,-14.6,.02,.1);
   for(let i=0;i<5;i++){const z=ZB+4.4*(i+.5);k.box(w,0,EV,z,2*NW-.4,.2,.18).box(w,0,EV,z,.14,3.6,.14).box(w,0,EV+2.1,z,2.5,.14,.12);for(const s of[-1,1])k.box(dark(),s*1.95,4.6,z,.02,2.5,.02).add(mat.lamp(),new T.SphereGeometry(.17,10,8),s*1.95,4.5,z)}}
  // floor and plinth
  k.box(mat.stone(0x9a9284),0,0,1.8,2*AW+.5,.16,22.3).box(mat.stone(0x9a9284),0,0,CB/2+ZB/2,2*CW+.5,.16,6.9);
  for(const s of[-1,1]){const n=s<0?4:5,z1=s<0?TZ-TS:ZF,len=z1-ZB,mid=(z1+ZB)/2;
    k.at(s*AW,0,mid,s*P/2,q=>{const X=z=>-s*(z-mid),H=[];for(let i=0;i<n;i++){const z=ZB+4.4*(i+.5),x=X(Math.min(z,z1-1.9));if(s>0&&i==3)H.push([x,.3,1.3,2.5]);else H.push([x-.5,1.22,.62,1.62],[x+.5,1.22,.62,1.62])}
      panel(q,b,[[-len/2,0],[len/2,0],[len/2,A0],[-len/2,A0]],H,.4);H.forEach(o=>{if(o[2]>1){q.add(w,ex(arch(T.Shape,...o),.07),0,0,-.3);ring(q,c,o,.13,.12,-.05,0);vous(q,o,.13,0);for(let i=-3;i<4;i++)q.box(dark(),o[0]+i*.18,.3,-.228,.014,2.45-Math.abs(i)*.3,.008);for(const y of[.75,1.7])for(const e of[-1,1])q.box(dark(),o[0]+e*.33,y,-.225,.55,.07,.02);q.cyl(mat.gold(),o[0]+.1,1.25,-.2,.03,.1);q.box(mat.stone(0x9a9284),o[0],0,.5,2,.16,1)}else glaze(q,o)});
      q.box(c,0,.55,.03,len,.1,.1).box(c,0,1.08,.02,len,.08,.08).box(c,0,A0-.28,.04,len,.14,.12);
      for(let i=0;i<=n;i++){const z=ZB+4.4*i;if(z<z1-.4)q.at(X(Math.max(z,ZB+.3)),0,0,0,r=>butt(r,A0-.55))}
      for(let i=0;i<len/.6;i++)q.box(w,-len/2+.3+i*.6,A0-.22,.22,.08,.12,.45);
      for(const i of s>0?[1,3,5]:[1,3]){const x=X(ZB+4.4*i)+.48;q.downpipe(x,.12,.12,A0-.45,pipe);q.box(dark(),x,A0-.42,.14,.24,.24,.2).add(dark(),new T.BoxGeometry(.07,.07,.45),x,A0-.16,.32,0,.3).box(mat.stone(0x7d776b),x,0,.3,.4,.14,.4)}
      q.dentils(band(),0,A0-.46,0,len,0,.12);q.mould(dark(),0,A0-.3,.48,len,[[0,0],[.1,0],[.14,.06],[.14,.13],[.11,.13],[.1,.05]]);
      for(let i=0;i<n;i++)for(const e of[-1.35,1.35])q.box(dark(),X(ZB+4.4*(i+.5))+e*.9,.28,-.02,.24,.16,.03);
      q.mould(b,0,0,0,len,[[.1,0],[.1,.5],[.02,.58]])});
    // aisle roof
    {const x0=AW+.5,sl=(A1-A0)/(AW-NW),g=ex(poly([[s*x0,A0-sl*.5+.02],[s*x0,A0-sl*.5+.2],[s*NW,A1+.18],[s*NW,A1]].slice()),len+(s>0?-.3:0));k.add(tile(),g,0,0,ZB+.1);k.box(c,s*(NW+.06),A1+.1,mid,.14,.12,len)}
    // clerestory
    k.at(s*NW,0,(ZF+ZB)/2,s*P/2,q=>{const L=ZF-ZB,H=[];for(let i=0;i<5;i++){const x=-s*(ZB+4.4*(i+.5)-(ZF+ZB)/2);if(s<0&&i==4)continue;for(const d of[-.55,0,.55])H.push([x+d,A1+.42,.38,.86])}
      panel(q,b,[[-L/2,A1-.4],[L/2,A1-.4],[L/2,EV],[-L/2,EV]],H,.35);q.dentils(band(),0,EV-.36,0,L,0,.12);q.mould(dark(),0,EV-.42,.45,L,[[0,0],[.1,0],[.14,.06],[.14,.13],[.11,.13],[.1,.05]]);for(const x of[-6.6,2.2,10.6]){q.cyl(dark(),x,A1+.1,.12,.045,1.35,.045,8).add(dark(),new T.BoxGeometry(.07,.07,.4),x,EV-.33,.3,0,.35)}H.forEach(o=>glaze(q,o,0,.07));q.box(c,0,EV-.2,.03,L,.16,.12);for(let i=0;i<36;i++)q.box(w,-L/2+.35+i*.61,EV-.18,.2,.08,.12,.42)});
    // aisle east end
    k.at(0,0,ZB,P,q=>panel(q,b,[[s*NW*.8,0],[s*AW,0],[s*AW,A0],[s*NW*.8,A1+.44]],[],.4))}
  roof(k,NW,EV,RD,ZB+.2,ZF-.4);for(const s of[-1,1])k.add(w,ex(poly([[s*NW,EV-.02],[0,RD-.02],[0,RD-.1],[s*NW,EV-.1]]),ZF-ZB-.6),0,0,ZB+.2).add(w,ex(poly([[s*AW,A0-.06],[s*NW,A1-.02],[s*NW,A1-.1],[s*AW,A0-.14]]),(s<0?18:21.4)),0,0,ZB+.2);
  // south aisle west end
  panel(k,b,[[NW-.2,0],[AW,0],[AW,A0+.25],[NW-.2,A1+.35]],[[4.65,1.35,.75,2.2]],.4,ZF);glaze(k,[4.65,1.35,.75,2.2],ZF);
  {const sl=(A1-A0)/(AW-NW);k.add(c,ex(poly([[NW,A1+.22],[NW,A1+.44],[AW+.25,A0+.32-sl*.25],[AW+.25,A0+.1-sl*.25]]),.5),0,0,ZF-.43)}k.box(c,4.7,.55,ZF+.03,2.7,.1,.1);
  k.at(AW-.3,0,ZF,0,q=>butt(q,A0-.3));k.at(NW,0,ZF,0,q=>butt(q,6.6,.6,.8));
  // nave east gable above the chancel
  k.at(0,0,ZB,P,q=>{panel(q,b,front(NW,EV+.25,RD+.3),[[0,.3,4.2,6.2],[0,9.45,.3,.85]],.4);q.box(dark(),0,9.4,-.3,.4,1,.05)});coping(k,NW,EV+.25,RD+.3,ZB+.2);cross(k,0,RD+.75,ZB+.2,.8);
  // chancel with the big east window
  for(const s of[-1,1])k.at(s*CW,0,(CB+ZB)/2,s*P/2,q=>{const L=ZB-CB,H=s<0?[[-1.6,1.9,.7,2.5],[1.6,1.9,.7,2.5]]:[];panel(q,b,[[-L/2,0],[L/2,0],[L/2,CE],[-L/2,CE]],H,.4);H.forEach(o=>glaze(q,o));q.dentils(band(),0,CE-.42,0,L,0,.12);q.mould(dark(),0,CE-.5,.4,L,[[0,0],[.1,0],[.14,.06],[.14,.13],[.11,.13],[.1,.05]]);q.mould(b,0,0,0,L,[[.1,0],[.1,.5],[.02,.58]]);if(s<0)q.downpipe(2.9,.1,.1,CE-.5,pipe);q.box(c,0,CE-.25,.04,L,.14,.12).box(c,0,.55,.03,L,.1,.1);if(s<0){q.at(0,0,0,0,r=>butt(r,4.9));q.at(-L/2+.3,0,0,0,r=>butt(r,4.9))}});
  k.at(0,0,CB,P,q=>{const E=[[-1.15,2.3,.75,3],[0,2.3,.95,3.9],[1.15,2.3,.75,3]];panel(q,b,front(CW,CE+.25,CR+.3),E,.45);E.forEach(o=>glaze(q,o));q.box(c,0,.55,.03,5.6,.1,.1).box(c,0,1.9,.03,5.6,.12,.1);for(const s of[-1,1])q.at(s*(CW-.28),0,0,0,r=>butt(r,5.2))});coping(k,CW,CE+.25,CR+.3,CB+.2);cross(k,0,CR+.75,CB+.2,.8);roof(k,CW,CE,CR,CB+.3,ZB,.4);
  // vestry on the south side of the chancel
  k.at(CW+1.5,0,ZB-2.2,0,q=>{q.at(1.5,0,0,P/2,r=>{panel(r,b,[[-2.2,0],[2.2,0],[2.2,2.9],[-2.2,2.9]],[[-.9,1.1,.65,1.5],[.9,1.1,.65,1.5]]);glaze(r,[-.9,1.1,.65,1.5]);glaze(r,[.9,1.1,.65,1.5]);r.box(c,0,2.7,.04,4.4,.12,.1)});q.at(0,0,-2.2,P,r=>{panel(r,b,[[-1.5,0],[1.5,0],[1.5,4.4],[-1.5,2.9]],[[0,.2,1,2.3]]);r.add(w,ex(arch(T.Shape,0,.2,1,2.3),.07),0,0,-.3);ring(r,c,[0,.2,1,2.3],.12,.1,-.04,0);r.box(mat.stone(0x9a9284),0,0,.45,1.6,.16,.9).aircon(1.05,1.75,0).box(mat.lamp(),-.85,2.1,.12,.16,.24,.16).box(dark(),-.85,2.34,.1,.22,.05,.22).downpipe(-1.35,0,.1,2.7,pipe).box(dark(),.95,1.0,.06,.38,.5,.14)});q.add(tile(),ex(poly([[1.95,2.7],[1.95,2.88],[-1.5,4.62],[-1.5,4.44]]),4.8),0,0,-2.5)});
  // bell tower at the north-west corner
  k.at(TX,0,TZ,0,t=>{for(let i=0;i<4;i++)t.at(Math.sin(i*P/2)*TS,0,Math.cos(i*P/2)*TS,i*P/2,q=>{const out=i==0||i==3,bel=[[-.72,9.1,.86,2.5],[.72,9.1,.86,2.5]],low=out?[[0,1.5,.8,2.4],[0,5.9,.5,1.7]]:i==2?[[0,6.4,.5,1.5]]:[];
      panel(q,b,[[-TS,0],[TS,0],[TS,TH-.6],[-TS,TH-.6]],[...bel,...low],.42);low.forEach(o=>glaze(q,o));for(const o of bel){ring(q,c,o,.12,.12,-.05);for(let j=0;j<10;j++){const y=o[1]+.12+j*.24,hw=y>o[1]+1.75?Math.max(.12,.43*(1-(y-o[1]-1.75)/.85)):.43;q.add(w,new T.BoxGeometry(hw*2,.03,.24),o[0],y,-.2,0,.7)}q.box(dark(),o[0],o[1],-.36,.86,2.3,.03)}
      q.mould(b,0,0,0,4.16,[[.14,0],[.14,.55],[.02,.7]]);q.box(c,0,.62,.05,4.1,.1,.14);q.dentils(band(),0,TH-1.1,0,3.9,0,.15);for(const x of[-1.45,1.45])q.box(band(),x,9,.02,.5,3.1,.06);for(const y of[8.86,11.98])q.box(band(),0,y,.02,3.4,.12,.06);if(i==3)q.box(mat.flat(0x2f4a3a,.6),1.2,0,.05,.05,TH-.7,.02);if(i==0){q.box(c,-1.25,1.75,.04,.62,.42,.08);q.box(mat.stone(0x9a9284),-1.25,1.8,.05,.52,.32,.08)}q.mould(c,0,5.1,0,4.2,[[.04,0],[.12,.08],[.12,.18],[.02,.28]]);q.mould(c,0,8.45,0,4.2,[[.04,0],[.12,.08],[.12,.18],[.02,.28]]);q.mould(c,0,TH-.9,0,4.36,[[.02,0],[.18,.16],[.18,.32]]);
      // battlements
      q.box(b,0,TH-.6,-.1,4.2,.5,.36);for(let j=0;j<4;j++){const x=-1.8+j*1.2;q.box(b,x,TH-.1,-.1,.62,.6,.36);q.box(c,x,TH+.5,-.1,.72,.1,.48);if(j<3)q.box(c,x+.6,TH-.1,-.1,.6,.07,.46)}});
    // angle buttresses on the outside corners
    for(const[x,z,r]of[[-1.7,TS,0],[1.7,TS,0],[-TS,-1.7,-P/2],[-TS,1.7,-P/2]])t.at(x,0,z,r,q=>{butt(q,5.3,.6,.7);q.box(b,0,4.6,.15,.55,3.6,.3);wedge(q,c,0,8.2,0,.6,.45,.32)});
    t.hip(tile(),0,TH-.35,0,3.4,3.4,2,.05);t.at(0,TH+1.55,0,0,q=>{q.cyl(dark(),0,0,0,.05,1.5,.03,8);q.box(mat.gold(),0,.95,0,.62,.09,.07).box(mat.gold(),0,.5,0,.09,.95,.07)})});
  // west porch: open pointed arch, side openings, tiled gable
  {const a=2.2,z=15.8,ye=3.05,yr=5.1,O=[0,.16,2.5,3.35];panel(k,b,front(a,ye+.2,yr+.25),[O],.5,z);ring(k,c,O,.2,.14,z-.06,0);ring(k,b,[0,.16,2.18,3.02],.16,.2,z-.42,0);coping(k,a,ye+.2,yr+.25,z-.22,.6);cross(k,0,yr+.65,z-.22,.75);k.box(c,-1.75,.55,z+.03,.9,.1,.1).box(c,1.75,.55,z+.03,.9,.1,.1);
   for(const s of[-1,1]){k.at(s*a,0,14.3,s*P/2,q=>{const o=[[-.45,1.25,.55,1.35],[.45,1.25,.55,1.35]];panel(q,b,[[-1.5,0],[1.5,0],[1.5,ye],[-1.5,ye]],o,.35);o.forEach(p=>ring(q,c,p,.1,.1,-.04))});k.at(s*1.92,0,z,0,q=>butt(q,2.9,.5,.55));k.box(w,s*1.6,.5,14.2,.4,.08,2.1).box(w,s*1.6,.16,13.4,.35,.34,.08).box(w,s*1.6,.16,15,.35,.34,.08)}
   roof(k,a,ye,yr,ZF,z-.4,.35,.14);vous(k,O,.2,z);k.box(mat.floorTile(0xb9a27c,0x7a3f33,0x39524d),0,0,14.3,3.9,.17,3.3);for(const s of[-1,1]){k.box(mat.lamp(),s*1.72,2.15,z+.16,.17,.28,.17).box(dark(),s*1.72,2.43,z+.14,.24,.05,.26).box(dark(),s*1.72,2.1,z+.14,.2,.05,.2);k.pot(s*2.25,0,17.2,1.15,0x8a5a3c);for(let i=0;i<5;i++)k.add(w,new T.BoxGeometry(.08,.14,3.05),s*(.45+i*.42),yr-.12-(.45+i*.42)*(yr-ye)/a,14.2)}k.box(mat.flat(0x2f4a3a,.6),1.45,1.35,ZF+.03,.62,.85,.05);for(const[x,y,w1,h1]of[[1.3,1.8,.2,.28],[1.56,1.78,.22,.3],[1.33,1.42,.24,.3],[1.6,1.44,.16,.24]])k.box(mat.flat(0xd8d6cc,.6),x,y,ZF+.06,w1,h1,.01);for(const x of[-1.55,1.55])for(const zz of[16.05,16.95])k.cyl(dark(),x,.05,zz,.022,.95,.022,8);for(const x of[-1.55,1.55])k.box(dark(),x,.98,16.5,.045,.045,1);k.box(mat.stone(0x9a9284),0,0,16.45,3.6,.09,1.3);
   k.cyl(dark(),0,3.6,14.4,.015,1,.015,6).box(mat.lamp(),0,3.25,14.4,.24,.36,.24).box(dark(),0,3.61,14.4,.32,.06,.32)}
  // setting: path to the turning circle, drain, clipped hedges, lamps, notice board
  const pave=mat.stone(0x9a9284),hedge=mat.flat(0x263d1b,1),leaf=mat.flat(0x35602c,.7);k.box(pave,0,0,19.6,3.4,.05,6.2);for(const s of[-1,1])k.box(c,s*1.76,0,19.6,.14,.12,6.2);
  k.box(mat.stone(0x7d776b),AW+1.05,0,1.8,.7,.05,22).box(mat.stone(0x7d776b),-AW-1.05,0,-.1,.7,.05,18);
  for(const s of[-1,1]){const g=new T.BoxGeometry(.75,.75,5.2,3,3,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=Math.sin(x*31+z*7.3)*Math.cos(y*19+z*13.7)*.05;p.setXYZ(i,x*(1+n),y+n*(y>0),z)}g.computeVertexNormals();k.add(hedge,g,s*2.35,.38,19.6);const R=i=>{const v=Math.sin(i*127.1+s*31.7)*43758.55;return v-Math.floor(v)};for(let i=0;i<1300;i++){const f=R(i),z=17+R(i+.3)*5.2,q=new T.CircleGeometry(.045+R(i+.7)*.035,4);k.add(i%3?leaf:hedge,q,s*2.35+(f<.45?(R(i+.1)-.5)*.76:f<.73?.39:-.39),f<.45?.77:.04+R(i+.1)*.74,z,(f<.45?0:f<.73?1:-1)*P/2+R(i+.5)-.5,f<.45?-1.2+R(i+.9)*.6:-.5*R(i+.9))}
   k.cyl(dark(),s*2.35,0,22.7,.05,2.7,.04,8).cyl(dark(),s*2.35,0,22.7,.12,.3,.07,8).box(mat.lamp(),s*2.35,2.7,22.7,.24,.34,.24).add(dark(),new T.ConeGeometry(.24,.22,4),s*2.35,3.15,22.7,P/4)}
  for(let i=0;i<9;i++){const g=(x,z)=>{k.box(dark(),x,.05,z,.5,.012,.6);for(let j=0;j<4;j++)k.box(mat.flat(0x55585a,.6,.4),x-.18+j*.12,.06,z,.05,.012,.55)};g(AW+1.05,ZB+1+i*2.5);if(i<7)g(-AW-1.05,ZB+1+i*2.5)}
  for(const[x,z,r]of[[-9,17.5,.6],[8.6,15.5,-.6],[8.6,-3,-P/2],[-8.6,-3,P/2]])k.at(x,0,z,r+P,q=>q.box(mat.stone(0x9a9284),0,0,0,.4,.12,.3).box(dark(),0,.12,0,.06,.16,.06).add(dark(),new T.BoxGeometry(.36,.24,.14),0,.36,0,0,-.7).add(mat.lamp(),new T.BoxGeometry(.3,.18,.02),0,.41,.07,0,-.7));
  for(const[x,z]of[[7.9,1.8],[7.9,-2.6]])k.at(x,0,z,P/2,q=>{for(const s of[-1,1])q.box(mat.stone(0x9a9284),s*.65,0,0,.12,.42,.42);for(let i=0;i<4;i++)q.box(w,0,.42,-.17+i*.115,1.7,.045,.09);for(let i=0;i<2;i++)q.box(w,0,.62+i*.17,-.23,1.7,.11,.04);for(const s of[-1,1])q.box(dark(),s*.65,.42,-.26,.05,.46,.03)});
  k.cyl(mat.flat(0x2f4a3a,.6),3.1,0,16.9,.2,.72,.22,14).cyl(dark(),3.1,.72,16.9,.23,.05,.2,14);
  k.at(5.6,0,20.2,0,q=>{q.box(b,0,0,0,2.5,.45,.45).box(c,0,.45,0,2.6,.08,.55);for(const s of[-1,1])q.box(w,s*1.08,.5,0,.12,1.65,.12);q.box(w,0,.8,0,2.1,1.12,.08);q.add(board(),new T.PlaneGeometry(2,1),0,1.36,.05);q.gable(tile(),0,2.12,0,.7,.3,2.7,P/2)});
  return k.done()}
export function far(){const k=new Kit(),b=mat.flat(0x7c4536,.9),c=mat.flat(0xd2c7ad,.9),t=mat.flat(0x93482e,.85),g=mat.glass(),rf=(a,ye,h,z0,z1)=>k.gable(t,0,ye,(z0+z1)/2,2*a,h,z1-z0);
  k.box(b,0,0,1.8,2*NW,EV,22).box(b,0,0,1.8,2*AW,A0,21.9).box(b,0,0,-12.5,2*CW,CE,6.6).box(b,0,0,14.3,4.4,3.05,3).box(b,4.3,0,-11.4,3,2.9,4.4).box(b,TX,0,TZ,4,TH,4);
  k.gable(b,0,EV,ZF-.15,2*NW,RD-EV+.25,.3).gable(b,0,3.05,15.6,4.5,2.25,.4);rf(NW+.45,EV-.5,4.6,ZB,ZF-.4);rf(CW+.4,CE-.45,3.9,CB+.3,ZB);rf(2.55,2.75,2.45,ZF,15.4);
  const lean=s=>{k.add(t,ex(poly(s>0?[[3.2,A0-.3],[AW+.5,A0-.3],[3.2,A1+.15]]:[[-3.2,A0-.3],[-3.2,A1+.15],[-AW-.5,A0-.3]]),s>0?21.8:18.2),0,0,ZB)};lean(1);lean(-1);
  coping(k,NW,EV+.25,RD+.3,ZF-.1,.3);k.hip(t,TX,TH,TZ,3.6,3.6,1.7,0);for(const y of[5.1,8.45,TH-.7])k.box(c,TX,y,TZ,4.25,.25,4.25);
  for(const x of[-1.25,0,1.25])k.box(g,x,5.35,ZF,.8,x?2.3:3,.06);k.box(g,0,.1,15.8,2.3,2.9,.06);for(const x of[-.72,.72])k.box(g,TX+x,9.1,TZ+2,.8,2.2,.06).box(g,TX-2,9.1,TZ+x,.06,2.2,.8);
  return k.done(false)}
