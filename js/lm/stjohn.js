// Church of St John the Divine, Ipoh (consecrated 30 April 1912), matched to a photograph of the west front and one of 1912 from the south:
// pale brown brick with white surrounds and copings, red painted plinths and buttress sides, red Marseille tiles; nave with low aisles and a row of small windows above,
// open west porch that carries a little bell gable, a gabled chapel on the south side, lower chancel. Local axes: +z = west end (porch, turning circle), -x = north (Jalan Saint John).
import {Kit,mat,T,night} from './kit.js';import {positionLocal,normalLocal,color,mix,smoothstep,select,abs,fract,floor,step,vec3} from 'three/tsl';import {fb,ns} from '../noise.js';import {slim,ball,cone} from './slimtree.js';
const NW=3.7,AW=6.05,EV=6.5,KN=7.1,RD=10.5,A0=3.05,A1=5.05,ZF=11.5,ZB=-8.3,CW=2.95,CE=5,CR=8.4,CB=-15.8,PZ=15.8,PW=2.3,PE=3.35,PR=5.5,B=(ZF-ZB)/6; // half widths, eaves, ridges, ends; porch; bay
const Z=i=>ZB+B*i;
export const info={id:'stjohn',name:'Church of St John the Divine',cat:'church',x:317.2,z:-471.4,ry:-Math.PI/2,hide:9,clear:19,label:15,
  solid:[[0,(ZF+ZB)/2,2*AW,ZF-ZB],[0,(ZB+CB)/2,2*CW,ZB-CB],[5.1,-6.3,5.4,4.6],...[-1,1].flatMap(s=>[...[0,1,2,3,4,5,6].map(i=>[s*(AW+.3),Math.max(ZB+.3,Math.min(ZF-.3,Z(i))),.8,.6]),[s*(PW-.05),PZ-.25,.85,1.3],[s*(PW-.02),ZF+.25,.5,.6],[s*5.45,ZF+.35,.7,.8]]),[5.6,20.2,2.2,.4],[-4.1,13.9,.5,.5],[4.6,14.6,.5,.5]],enter:[0,18]};
const M={},once=(k,f)=>M[k]??=f(),P=Math.PI;
// pale brown brick, every stone a little different, some nearly red and some grey
const brick=()=>once('b',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.93}),p=positionLocal,a=select(abs(normalLocal.z).greaterThan(abs(normalLocal.x)),p.x,p.z),row=p.y.div(.079),r=floor(row),u=a.div(.225).add(r.mul(.5)),f=fract(u).sub(.5).abs(),g=fract(row).sub(.5).abs(),id=fract(floor(u).mul(.731).add(r.mul(.417)).sin().mul(437.5)),big=fb(p.xy.add(p.z.mul(.8)).mul(.5)),joint=smoothstep(.43,.475,f).max(smoothstep(.34,.43,g)).mul(smoothstep(.75,.2,row.fwidth())),wall=step(abs(normalLocal.y),.6);
  let c=mix(color(0x9b6f4d),color(0xc09a72),id);c=mix(c,color(0x9a5038),step(.82,id));c=mix(c,color(0x7d6a59),step(id,.1));c=mix(color(0xab8260),c,smoothstep(1.1,.4,row.fwidth()));m.colorNode=mix(c,color(0xc9b79c),joint.mul(wall).mul(.62)).mul(big.mul(.34).add(.83)).mul(ns(p.xy.add(p.z).mul(9)).mul(.16).add(.92));
  // lamp in the porch: it lights the brick inside, not the front
  const inn=step(ZF-.05,p.z).mul(step(p.z,PZ-.2)).mul(step(abs(p.x),PW-.1)).mul(step(p.y,PR));m.emissiveNode=m.colorNode.mul(color(0xffc98a)).mul(night).mul(inn).mul(smoothstep(4.2,.4,p.sub(vec3(0,2.9,(ZF+PZ)/2)).length())).mul(.9);return m});
const white=()=>mat.plaster(0xf0eee6,.22),red=()=>mat.plaster(0x9c3c3c,.15),pink=()=>mat.plaster(0xc4807a,.2),tile=()=>mat.tile(0x99472c),dark=()=>mat.flat(0x23211f,.6),iron=()=>mat.flat(0x1c1d1e,.5,.4),pane=()=>once('p',()=>{const m=new T.MeshStandardNodeMaterial({color:0x20292c,roughness:.15,metalness:.2});m.emissiveNode=color(0xffc27a).mul(night).mul(positionLocal.y.mul(-.05).add(.55));return m});
const board=()=>mat.picture('stjohn_board',768,384,(c,w,h)=>{c.fillStyle='#4b1d18';c.fillRect(0,0,w,h);c.strokeStyle='#d8b566';c.lineWidth=7;c.strokeRect(18,18,w-36,h-36);c.fillStyle='#f0dfb4';c.textAlign='center';c.font='bold 62px Georgia,serif';c.fillText('CHURCH OF',w/2,112);c.fillText('ST JOHN THE DIVINE',w/2,192,w-90);c.font='44px Georgia,serif';c.fillText('Anglican Church',w/2,268);c.fillText('Ipoh',w/2,326)});
// outlines: pointed head [x centre, foot, width, height], round head
const point=(C,x,y,w,h)=>{const a=x-w/2,b=x+w/2,s=y+h-w*.866,p=new C();p.moveTo(a,y);p.lineTo(a,s);p.absarc(b,s,w,P,P*2/3,true);p.absarc(a,s,w,P/3,0,true);p.lineTo(b,y);p.closePath();return p};
const round=(C,x,y,w,h)=>{const r=w/2,p=new C();p.moveTo(x-r,y);p.lineTo(x-r,y+h-r);p.absarc(x,y+h-r,r,P,0,true);p.lineTo(x+r,y);p.closePath();return p};
const poly=v=>new T.Shape(v.map(p=>new T.Vector2(p[0],p[1]))),ex=(s,d,n=7)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});
const panel=(k,m,v,H=[],th=.4,z=0,O=point)=>{const s=poly(v);for(const o of H)s.holes.push(O(T.Path,...o));return k.add(m,ex(s,th),0,0,z-th)};
const ring=(k,m,[x,y,w,h],t,d,z,O=point)=>{const s=O(T.Shape,x,y,w+2*t,h+t*(O==point?1.6:1));s.holes.push(O(T.Path,x,y+.001,w,h));return k.add(m,ex(s,d),0,0,z)};
const roof=(k,a,ye,yr,z0,z1,o=.4,t=.14)=>{const s=(yr-ye)/a,e=ye-s*o;k.add(tile(),ex(poly([[-a-o,e],[-a-o,e+t],[0,yr+t*1.5],[a+o,e+t],[a+o,e],[0,yr]]),z1-z0),0,0,z0);const g=new T.CylinderGeometry(.12,.12,z1-z0,8);g.rotateX(P/2);k.add(tile(),g,0,yr+t*1.5,(z0+z1)/2);for(const q of[-1,1])k.box(red(),q*(a+o-.02),e-.05,(z0+z1)/2,.1,.2,z1-z0)};
// white coping on a gable with square ends; a = half width, y = its foot, top = apex
const coping=(k,a,y,top,z,d=.5,t=.3)=>{k.add(white(),ex(poly([[-a-.1,y],[-a-.1,y+t],[0,top+t*1.35],[a+.1,y+t],[a+.1,y],[0,top]]),d),0,0,z-d/2);for(const q of[-1,1])k.box(white(),q*(a+.02),y-.62,z,.62,.72,d+.12).box(white(),q*(a+.02),y+.1,z,.72,.12,d+.22).box(pink(),q*(a+.02),y+.22,z,.56,.07,d+.06)};
const cross=(k,x,y,z,s=1)=>{const m=white();k.box(m,x,y,z,.42*s,.26*s,.42*s).box(m,x,y+.24*s,z,.13*s,1.25*s,.13*s).box(m,x,y+.92*s,z,.74*s,.13*s,.13*s)};
// buttress towards +z: white face between red sides, red foot, sloping pink cap, and a second stage above the eaves of the aisle
const wedge=(k,m,x,y,z,w,h,d)=>{const g=ex(poly([[0,0],[d,0],[0,h]]),w);g.rotateY(-P/2);g.translate(w/2,0,0);k.add(m,g,x,y,z)};
const butt=(k,h,up=0,w=.52,d=.72)=>{const R=red(),V=white();k.box(R,0,0,d/2,w+.12,.8,d+.12).box(R,0,.8,d/2,w,h-.8,d).box(V,0,.8,d/2+.02,w-.16,h-.8,d);wedge(k,pink(),0,h,0,w+.06,.5,d+.06);if(up){k.box(V,0,h-.2,.12,w-.1,up,.42);wedge(k,pink(),0,h+up-.2,-.09,w,.34,.46)}};
// two leaved lights with a white surround and sill; bars across
const light=(k,o,t=.12,z=0,sill=1)=>{const[x,y,w,h]=o;k.add(pane(),new T.ShapeGeometry(point(T.Shape,...o),6),0,0,z-.2);ring(k,white(),o,t,.1,z-.03);if(sill)k.box(white(),x,y-.14,z+.03,w+2*t+.14,.14,.2);k.box(dark(),x,y,z-.17,.03,h-w*.3,.03);for(let i=1;y+i*.32<y+h-w*.6;i++)k.box(dark(),x,y+i*.32,z-.17,w,.018,.02)};
// brick arch over a surround
const hood=(k,[x,y,w,h],t,z)=>ring(k,mat.flat(0x9a5038,.95),[x,y+h-w*.866-.05,w+2*t,w*.866+t*1.6+.05],.13,.05,z);
export function build(){const k=new Kit(),b=brick(),w=white(),r=red(),d=dark(),stone=mat.stone(0x9a9284),gable=(a,ye,yr)=>[[-a,0],[a,0],[a,ye],[0,yr],[-a,ye]];
  // ---- west front of the nave
  const SL=[0,5.75,.42,1.75],DO=[0,.16,1.9,3];panel(k,b,gable(NW,KN,RD),[SL,DO],.42,ZF);light(k,SL,.17,ZF);k.box(w,0,SL[1]+SL[3]+.12,ZF+.04,.16,.34,.14);for(const s of[-1,1])k.box(w,s*.4,SL[1]+.95,ZF+.02,.16,.18,.1).box(w,s*.4,SL[1]-.02,ZF+.03,.2,.22,.14);hood(k,SL,.17,ZF-.01);
  const slope=y=>(RD-y)/(RD-KN)*NW;for(const[y,h]of[[8.02,.2],[8.72,.14]]){const a=slope(y)-.04;for(const s of[-1,1]){const x0=y>8.5?.72:0;k.box(w,s*(a+x0)/2,y,ZF+.02,a-x0,h,.09)}}
  {const o=new T.RingGeometry(.44,.7,30);k.add(w,new T.ExtrudeGeometry(Object.assign(new T.Shape().absarc(0,0,.7,0,2*P),{holes:[new T.Path().absarc(0,0,.44,0,2*P,true)]}),{depth:.14,bevelEnabled:false,curveSegments:20}),0,9.02,ZF-.02);o.dispose();k.add(d,new T.CircleGeometry(.45,24),0,9.02,ZF+.012);for(let i=-3;i<4;i++)k.box(w,0,9.0+i*.115,ZF+.03,2*Math.sqrt(Math.max(.02,.19-(i*.115)**2)),.045,.05)}
  coping(k,NW,KN,RD,ZF-.16);cross(k,0,RD+.42,ZF-.16,.95);
  // west doors in the porch: white glazed leaves under a fan light, iron gate folded back
  ring(k,w,DO,.2,.14,ZF-.05);k.add(pane(),new T.ShapeGeometry(point(T.Shape,...DO),8),0,0,ZF-.25);k.box(w,0,2.05,ZF-.2,1.9,.1,.1);for(const x of[-.92,-.48,-.03,.03,.48,.92])k.box(w,x,.16,ZF-.2,.07,1.95,.07);for(const s of[-1,1])for(const y of[.16,.8,1.4])k.box(w,s*.48,y,ZF-.2,.86,y<.2?.3:.05,.06);
  for(let i=1;i<8;i++){const a=i*P/8;k.add(w,new T.BoxGeometry(.03,.78,.04),Math.cos(a)*.42,2.12+Math.sin(a)*.42,ZF-.2,0,0,a-P/2)}for(const s of[-1,1])k.at(s*1.12,.16,ZF+.1,-s*1.25,q=>{for(let i=0;i<8;i++)q.cyl(iron(),-s*(.05+i*.12),0,0,.011,1.55+Math.sin(i/7*P)*.25,.011,5);q.box(iron(),-s*.47,.1,0,.95,.03,.03).box(iron(),-s*.47,1.4,0,.95,.03,.03)});
  // ---- aisles: white bays with a pointed arch between buttresses that rise through the eaves
  for(const s of[-1,1]){const L=ZF-ZB,mid=(ZF+ZB)/2;
    k.at(s*AW,0,mid,s*P/2,q=>{const X=z=>-s*(z-mid),H=[0,1,2,3,4,5].map(i=>[X(Z(i+.5)),.42,1.62,2.2]);panel(q,w,[[-L/2,0],[L/2,0],[L/2,A0],[-L/2,A0]],H,.34);panel(q,b,[[-L/2,0],[L/2,0],[L/2,A0],[-L/2,A0]],H.map(o=>[o[0],1.05,.92,1.42]),.12,-.42);H.forEach(o=>{const i=[o[0],1.05,.92,1.42];light(q,i,.13,-.4)});
      for(let i=0;i<6;i++){const a=X(Z(i))+(i?.32:.4)*(-s),e=X(Z(i+1))-(.32)*(-s);q.box(r,(a+e)/2,0,.03,Math.abs(e-a),.62,.09)}
      q.box(r,0,A0-.16,.36,L+.1,.17,.08);for(let i=0;i<=6;i++)q.at(X(Math.max(ZB+.3,Math.min(ZF-.3,Z(i)))),0,0,0,t=>butt(t,A0-.25,.95));
      for(const i of[1,3,5])q.downpipe(X(Z(i))+.42,.1,.1,A0-.2,0x8e3838);if(s<0)for(const i of[1.5,4.5]){q.aircon(X(Z(i))+.15,.12,.12)}
      for(let i=0;i<34;i++)q.box(mat.wood(0x4a2c1a),-L/2+.3+i*(L-.6)/33,A0-.14,.2,.07,.1,.34)});
    {const x0=AW+.36,sl=(A1-A0)/(AW-NW),g=ex(poly([[s*x0,A0-sl*.36],[s*x0,A0-sl*.36+.16],[s*NW,A1+.16],[s*NW,A1]]),L-.45);k.add(tile(),g,0,0,ZB+.1);k.box(w,s*(NW+.05),A1+.08,mid,.12,.16,L-.3)}
    // west end of the aisle with its raked coping
    panel(k,b,[[s*NW*.9,0],[s*AW,0],[s*AW,A0+.1],[s*NW*.9,A1+.25]],[],.4,ZF-.01);k.add(w,ex(poly([[s*NW,A1+.12],[s*NW,A1+.42],[s*(AW+.22),A0+.42],[s*(AW+.22),A0+.12]]),.5),0,0,ZF-.4);k.box(r,s*(NW+AW)/2,0,ZF+.02,AW-NW,.62,.08);k.at(s*(AW-.32),0,ZF,0,q=>butt(q,A0-.25,.95,.6,.7));
    panel(k,b,[[s*NW*.9,0],[s*AW,0],[s*AW,A0],[s*NW*.9,A1+.2]],[],.4,ZB+.4);
    // the row of small windows above the aisle: pairs between white piers
    k.at(s*NW,0,mid,s*P/2,q=>{const H=[];for(let i=0;i<6;i++)for(const e of[-.42,.42])H.push([-s*(Z(i+.5)-mid)+e,A1+.42,.36,.8]);panel(q,b,[[-L/2,A1-.3],[L/2,A1-.3],[L/2,EV],[-L/2,EV]],H,.32);H.forEach(o=>light(q,o,.08,0,0));for(let i=0;i<6;i++){const x=-s*(Z(i+.5)-mid);q.box(w,x,A1+.32,.03,1.75,.1,.16)}for(let i=0;i<=6;i++)q.box(w,-s*(Z(i)-mid)*.994,A1,.06,.42,EV-A1-.1,.2);q.box(r,0,EV-.3,.42,L-.4,.13,.13);for(const i of[1,3,5])q.cyl(r,-s*(Z(i)-mid)+.3,A1+.1,.14,.045,EV-A1-.3,.045,7);for(let i=0;i<34;i++)q.box(mat.wood(0x4a2c1a),-L/2+.35+i*(L-.7)/33,EV-.17,.2,.07,.1,.4)})}
  roof(k,NW,EV,RD-.35,ZB+.2,ZF-.4);
  // ---- east end of the nave, chancel with three tall lights, chapel gable on the south side
  k.at(0,0,ZB,P,q=>panel(q,b,gable(NW,KN,RD),[],.4));coping(k,NW,KN,RD,ZB+.2);cross(k,0,RD+.42,ZB+.2,.85);
  for(const s of[-1,1])k.at(s*CW,0,(CB+ZB)/2,s*P/2,q=>{const L=ZB-CB,H=s<0?[[-1.9,1.8,.6,2],[1.9,1.8,.6,2]]:[[1.9,1.8,.6,2]];panel(q,b,[[-L/2,0],[L/2,0],[L/2,CE],[-L/2,CE]],H,.4);H.forEach(o=>light(q,o,.13));q.box(r,0,0,.03,L,.62,.1).box(w,0,CE-.26,.03,L,.14,.12).box(r,0,CE-.42,.36,L,.12,.12);if(s<0)q.at(0,0,0,0,t=>butt(t,3.4));q.at(s*(L/2-.3),0,0,0,t=>butt(t,3.4))});
  k.at(0,0,CB,P,q=>{const E=[[-1,2.1,.62,2.5],[0,2.1,.74,3.3],[1,2.1,.62,2.5]];panel(q,b,gable(CW,CE+.35,CR),E,.42);E.forEach(o=>light(q,o,.14));q.box(r,0,0,.03,2*CW,.62,.1).box(w,0,1.82,.03,3.4,.12,.16);for(const s of[-1,1])q.at(s*(CW-.28),0,0,0,t=>butt(t,3.6))});coping(k,CW,CE+.35,CR,CB+.2);cross(k,0,CR+.42,CB+.2,.8);roof(k,CW,CE,CR-.3,CB+.3,ZB,.35);
  k.at(AW+1.7,0,-6.3,P/2,q=>{const E=[[-.5,1.3,.36,1.75],[0,1.3,.42,2.15],[.5,1.3,.36,1.75]];panel(q,b,gable(2.1,3.3,5.4),E,.4);E.forEach(o=>light(q,o,.1));q.box(r,0,0,.03,4.2,.62,.1);coping(q,2.1,3.3,5.4,-.16,.46,.24);for(const s of[-1,1]){q.at(s*1.85,0,0,0,t=>butt(t,2.7));q.box(b,s*2,0,-2.2,.3,3.2,4)}roof(q,2.1,3.2,5.1,-4.6,-.3,.25)});
  // ---- west porch: pointed arch in front, wide round arches at the sides, tiled roof, bell gable
  {const O=[0,.05,1.95,3.05],S=[0,.05,2.55,2.75],z=PZ,mid=(ZF+z)/2,L=z-ZF;panel(k,b,gable(PW,PE+.1,PR),[O],.46,z);ring(k,w,O,.2,.16,z-.06);ring(k,w,[0,.05,1.95,3.05],.001,.4,z-.44);hood(k,O,.2,z);for(const s of[-1,1])k.box(w,s*1.18,1.5,z+.04,.36,.16,.16);
   {const y=3.85,a=(PR-y)/(PR-PE-.1)*PW-.06;k.box(w,0,y,z+.02,2*a,.18,.1)}coping(k,PW,PE+.1,PR,z-.2,.62,.26);
   for(const s of[-1,1]){k.at(s*(PW-.3),0,z-.06,0,q=>butt(q,PE-.45,0,.74,.5));k.at(s*(PW-.02),0,z-.42,s*P/2,q=>butt(q,PE-.45,0,.74,.4));
     k.at(s*PW,0,mid,s*P/2,q=>{panel(q,b,[[-L/2,0],[L/2,0],[L/2,PE],[-L/2,PE]],[S],.4,0,round);ring(q,w,S,.2,.16,-.06,round);ring(q,w,S,.001,.34,-.4,round);q.box(r,0,PE-.2,.05,L,.2,.14);for(const e of[-1,1])q.box(r,e*(L/2-.2),0,.06,.36,PE-.2,.16).box(r,e*(L/2-.2),0,.08,.5,.8,.24)});
     k.box(w,s*(PW*.5+.12),0,ZF+.03,.01,.01,.01);k.at(0,0,ZF+.04,0,q=>q.add(w,ex(poly([[s*(PW+.35),PE-.15],[s*(PW+.35),PE+.1],[0,PR+.12],[0,PR-.14]]),.07),0,0,0))}
   roof(k,PW,PE,PR-.25,ZF,z-.42,.32,.12);k.box(mat.stone(0xa0978a),0,0,mid+.1,2*PW-.2,.06,L+.2).box(mat.floorTile(0xb9a27c,0x7a3f33,0x39524d),0,.05,mid-.2,2*PW-1.2,.04,L-.8);
   for(let i=0;i<4;i++)k.box(mat.wood(0x5a3a24),0,PE-.1,ZF+.7+i*1.0,2*PW-.4,.13,.1);k.box(mat.lamp(),0,2.95,mid,.26,.3,.26).box(iron(),0,3.25,mid,.32,.05,.32).cyl(iron(),0,3.25,mid,.012,.3,.012,5);
   // bell gable astride the porch gable
   const y=PR-.75,h=2.15;for(const s of[-1,1])k.box(b,s*.36,y,z-.32,.24,h,.56);k.box(b,0,y,z-.32,.5,.75,.56);{const o=[0,.75,.48,1.1];k.at(0,y,z-.04,0,q=>{panel(q,b,[[-.48,.6],[.48,.6],[.48,h],[-.48,h]],[o],.56,0,round);ring(q,w,o,.09,.05,.0,round)});k.at(0,y,z-.6,P,q=>ring(q,w,o,.09,.05,0,round))}
   k.box(w,0,y+h,z-.32,1.22,.14,.76);k.add(b,ex(poly([[-.44,0],[.44,0],[0,.62]]),.5),0,y+h+.14,z-.57);k.add(w,ex(poly([[-.66,0],[-.66,.18],[0,1],[.66,.18],[.66,0],[0,.74]]),.72),0,y+h+.1,z-.68);cross(k,0,y+h+.98,z-.32,.42);
   k.lathe(mat.flat(0x4a4133,.35,.8),0,y+1.02,z-.32,[[.2,0],[.17,.05],[.13,.2],[.1,.32],[.02,.38]],14).box(iron(),0,y+1.42,z-.32,.52,.05,.06).cyl(iron(),0,y+.95,z-.32,.018,.12,.018,6)}
  // ---- the ground in front: tarred turning place, planting, board
  k.box(mat.stone(0x77736b),0,0,19.4,7.6,.035,7).box(stone,0,0,PZ+.5,2*PW+.8,.05,1.2);
  slim(k,-4.1,0,13.9,8.4,.95,{seed:3,n:950});slim(k,4.6,0,14.6,7.6,.85,{seed:8,n:800});
  // variegated crotons in rows edged with whitewashed stones
  for(let i=0;i<9;i++)ball(k,3.55+(i%5)*.8,0,17.1+(i>4)*.85+(i%2)*.2,.42+(i*7%4)*.05,{seed:i+20,n:170,a:[0x6b2b1f,0x3a5a24,0x8a3d1c][i%3],b:[0xd08a2c,0xc9b03a,0xc7552a][i%3]});for(let i=0;i<6;i++)ball(k,-3.4-(i%3)*.55,0,ZF+.75+(i>2)*.5,.32,{seed:i+40,n:120,a:0x5a2a26,b:0xa04a3a});
  for(let i=0;i<16;i++)k.add(w,new T.IcosahedronGeometry(.11+(i*5%3)*.02,0),3.1+i*.28,.05,16.45,i,i*2);for(const s of[-1,1])for(const z of[13.1,ZF+.55])k.pot(s*(PW-.72),.06,z,1.05,0x9a5a3c);
  k.at(5.6,0,20.2,0,q=>{q.box(b,0,0,0,2.5,.45,.45).box(w,0,.45,0,2.6,.08,.55);for(const s of[-1,1])q.box(mat.wood(0x4a2c1a),s*1.08,.5,0,.12,1.65,.12);q.box(mat.wood(0x4a2c1a),0,.8,0,2.1,1.12,.08);q.add(board(),new T.PlaneGeometry(2,1),0,1.36,.05);q.gable(tile(),0,2.12,0,.7,.3,2.7,P/2)});
  for(const s of[-1,1])k.cyl(iron(),s*3.9,0,22.4,.05,2.9,.04,8).cyl(iron(),s*3.9,0,22.4,.12,.3,.07,8).box(mat.lamp(),s*3.9,2.9,22.4,.24,.34,.24).add(iron(),new T.ConeGeometry(.24,.22,4),s*3.9,3.35,22.4,P/4);
  for(const s of[-1,1])k.box(stone,s*(AW+1.3),0,1.6,.55,.04,20).box(d,s*(AW+1.3),.035,1.6,.3,.012,20);
  return k.done()}
export function far(){const k=new Kit(),b=mat.flat(0xa8805d,.95),w=mat.flat(0xe9e6dc,.9),r=mat.flat(0x98403c,.9),t=mat.flat(0x93482e,.85),g=mat.glass(),mid=(ZF+ZB)/2,L=ZF-ZB,rf=(a,ye,h,z0,z1)=>k.gable(t,0,ye,(z0+z1)/2,2*a,h,z1-z0);
  k.box(b,0,0,mid,2*NW,EV,L).box(w,0,0,mid,2*AW,A0,L-.1).box(b,0,0,(ZB+CB)/2,2*CW,CE,ZB-CB).box(b,5,0,-6.3,5.4,3.3,4.2);k.gable(b,0,EV,ZF-.2,2*NW+.1,RD-EV,.4);rf(NW+.4,EV-.4,RD-EV,ZB,ZF-.4);rf(CW+.35,CE-.4,CR-CE+.1,CB+.3,ZB);rf(PW+.3,PE-.3,PR-PE,ZF,PZ-.4);
  for(const s of[-1,1]){k.add(t,ex(poly([[s*3.6,A0-.3],[s*(AW+.36),A0-.3],[s*3.6,A1+.16]]),L-.4),0,0,ZB+.1);for(let i=0;i<=6;i++)k.box(r,s*(AW+.36),0,Math.max(ZB+.3,Math.min(ZF-.3,Z(i))),.72,A0+.5,.5);for(let i=0;i<6;i++)k.box(g,s*(AW+.01),1,Z(i+.5),.05,1.5,.95).box(g,s*(NW+.01),A1+.4,Z(i+.5),.05,.8,1.2);k.box(r,s*(PW-.1),0,PZ-.3,.75,PE-.3,.8).box(b,s*(PW-.2),2.6,(ZF+PZ)/2,.3,PE-2.6,PZ-ZF)}
  coping(k,NW,KN,RD,ZF-.16);k.gable(b,0,PE-.1,PZ-.25,2*PW,PR-PE+.1,.4);coping(k,PW,PE+.1,PR,PZ-.2,.62,.26);k.box(b,0,PR-.7,PZ-.2,.95,2.2,.56).box(w,0,PR+1.4,PZ-.2,1.2,.6,.7).box(g,0,5.8,ZF+.02,.45,1.7,.05).box(w,0,8.02,ZF+.02,5.2,.2,.08);cone(k,-4.1,0,13.9,8.4,.95);cone(k,4.6,0,14.6,7.6,.85);
  return k.done(false)}
