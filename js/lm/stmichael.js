// Church of St Michael, Ipoh. Local axes: +z = front door, facing the forecourt. O shifts the plan so that the origin lies between church and fountain.
import {Kit,mat,T,night} from './kit.js';
import {MeshStandardNodeMaterial} from 'three';import {texture,color} from 'three/tsl';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const O=-6,FZ=30.7+O;
export const info={id:'stmichael',name:'Church of St Michael',cat:'church',x:1684.1,z:252.6,ry:1.2582,hide:28,clear:31,label:21,
  solid:[[0,8.85+O,13.1,18.7],[-5,19.1+O,3.4,3.3],[5,19.1+O,3.4,3.3],[0,-5.75+O,30.9,10.5],[-.75,-15.8+O,15.5,9.6],[-1.3,FZ,5.6,5.6]],enter:[0,17]};
const wallM=()=>mat.plaster(0xe3cda3,.28),trimM=()=>mat.plaster(0x74492f,.25),paleM=()=>mat.plaster(0xeedfbf,.2),roofM=()=>mat.tile(0x6e3c2b),stoneM=()=>mat.stone(0xb4aa98),darkM=()=>mat.wood(0x4a2c19),ironM=()=>mat.flat(0x23211f,.55,.6),leafM=()=>mat.flat(0x3c6230,.8);
let SG,IN;
// leaded coloured glass: dark and deep from outside by day, lit from inside at night
function stained(){if(SG)return SG;const W=256,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),P=['#2b5599','#8d2634','#d09a35','#357a5e','#54377c','#a9bfc4','#3a83ad','#c4622c'];let s=7;const R=()=>(s=s*16807%2147483647)/2147483647,ink='#0d0f12';
  g.fillStyle=ink;g.fillRect(0,0,W,H);const dia=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(x,y-b);g.lineTo(x+a,y);g.lineTo(x,y+b);g.lineTo(x-a,y);g.fill()};
  for(let y=-1;y<34;y++)for(let x=-1;x<11;x++){const X=x*26+(y&1)*13,Y=y*20;dia(X,Y,11.6,18,P[[5,5,5,6,2,3][R()*6|0]]);g.fillStyle='rgba(0,0,0,'+R()*.4+')';g.fillRect(X-12,Y-18,24,36)}
  for(let y=0;y<32;y++)for(const x of[0,W-20]){g.fillStyle=ink;g.fillRect(x,y*20,20,20);g.fillStyle=P[(y*3+(x?1:0))%2?1:0];g.fillRect(x+2,y*20+1.5,16,17)}
  for(const[y,q]of[[120,0],[320,1],[520,0]]){g.fillStyle=ink;g.beginPath();g.arc(128,y,88,0,7);g.fill();for(let i=0;i<16;i++){g.fillStyle=P[i%2?0:q?3:1];g.beginPath();g.arc(128,y,84,i*Math.PI/8+.02,(i+1)*Math.PI/8-.02);g.arc(128,y,64,(i+1)*Math.PI/8-.03,i*Math.PI/8+.03,true);g.fill()}
    for(let i=0;i<8;i++){const a=i*Math.PI/4;g.save();g.translate(128,y);g.rotate(a);g.fillStyle=P[i%2?2:q?4:7];g.beginPath();g.moveTo(16,0);g.quadraticCurveTo(38,-24,60,0);g.quadraticCurveTo(38,24,16,0);g.fill();g.restore()}g.fillStyle=ink;g.beginPath();g.arc(128,y,19,0,7);g.fill();g.fillStyle='#ecd9a0';g.fillRect(124,y-14,8,28);g.fillRect(116,y-7,24,8)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;SG=new MeshStandardNodeMaterial({roughness:.22,metalness:.1,side:T.DoubleSide});const m=texture(t).rgb;SG.colorNode=m.mul(.42);SG.emissiveNode=m.mul(color(0xffd9a0)).mul(night.mul(1.5).add(.035));return SG}
// inside surfaces that catch the lamps after dark
function inner(){if(IN)return IN;IN=new MeshStandardNodeMaterial({roughness:.9,side:T.DoubleSide});IN.colorNode=color(0xe9dcc0);IN.emissiveNode=color(0xffb868).mul(night.mul(.24).add(.02));return IN}
// repeated parts are made once per build and stamped where needed
let C=new Map();const stamp=(k,key,x,y,z,ry,fn)=>{let l=C.get(key);if(!l){const q=new Kit();fn(q);C.set(key,l=[...q.b].map(([m,g])=>[m,mergeGeometries(g)]))}for(const[m,g]of l)k.add(m,g,x,y,z,ry)};
const V=(x,y)=>new T.Vector2(x,y);
// the same pointed outline that Kit.wall cuts with arch:'point'
function pt(S,x,y,w,h){const p=new S(),a=x-w/2,b=x+w/2;p.moveTo(a,y);p.lineTo(a,y+h*.62);p.quadraticCurveTo(a,y+h*.88,x,y+h);p.quadraticCurveTo(b,y+h*.88,b,y+h*.62);p.lineTo(b,y);p.closePath();return p}
const ext=(s,d,n=8)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});
function uvFit(g){g.computeBoundingBox();const b=g.boundingBox,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y));return g}
const pane=s=>uvFit(new T.ShapeGeometry(s,8));
const hole=(x,y,w,h)=>({x,y,w,h,arch:'point'});
// pointed window seen from +z; the wall face lies at z
function lancet(k,x,y,z,w,h,o={}){stamp(k,'l'+w+','+h+(o.louvre||''),x,y,z,0,q=>lancet1(q,0,0,0,w,h,o))}
function lancet1(k,x,y,z,w,h,o){const tr=trimM(),pa=paleM(),t=.17,s=pt(T.Shape,0,-.02,w+2*t,h+t*1.5);s.holes.push(pt(T.Path,0,0,w,h));k.add(tr,ext(s,.12),x,y,z);
  const f=pt(T.Shape,0,0,w,h);f.holes.push(pt(T.Path,0,.07,w-.16,h-.17));k.add(pa,ext(f,.1),x,y,z-.24);
  if(o.louvre){k.add(darkM(),pane(pt(T.Shape,0,0,w,h)),x,y,z-.3);for(let i=1;i<h*.86/.22;i++)k.add(pa,new T.BoxGeometry(w*(i*.22>h*.66?1-(i*.22/h-.6)*1.9:1),.04,.2),x,y+i*.22,z-.17,0,.55)}
  else{k.add(stained(),pane(pt(T.Shape,0,0,w,h)),x,y,z-.2);if(w>.85)k.box(pa,x,y,z-.17,.07,h*.93,.07);k.box(pa,x,y+h*.6,z-.17,w,.06,.06).box(pa,x,y+h*.3,z-.17,w,.04,.05)}
  k.box(tr,x,y-.16,z+.06,w+.5,.16,.3).box(pa,x,y-.24,z+.03,w+.36,.08,.16);{const r=new T.Shape(),b=h*.62,g=(a,c)=>[w/2+a,h+c,b+(h+c-b)*.68],[A,B,C]=g(t*1.65,t*2.7),[D,E,F]=g(t*1.02,t*1.55);r.moveTo(-A,b);r.quadraticCurveTo(-A,C,0,B);r.quadraticCurveTo(A,C,A,b);r.lineTo(D,b);r.quadraticCurveTo(D,F,0,E);r.quadraticCurveTo(-D,F,-D,b);r.closePath();k.add(pa,ext(r,.17),x,y,z);for(const q of[-1,1])k.box(tr,x+q*(w/2+t*1.55),y+h*.6-.13,z+.09,.2,.15,.2)}}
function rose(k,x,y,z,r){const pa=paleM();const ring=(a,b)=>{const s=new T.Shape();s.absarc(0,0,a,0,Math.PI*2);const h=new T.Path();h.absarc(0,0,b,0,Math.PI*2,true);s.holes.push(h);return s};k.add(trimM(),ext(ring(r+.24,r),.16,20),x,y,z).add(pa,ext(ring(r,r-.12),.12,20),x,y,z-.2).add(pa,ext(ring(r*.36,r*.26),.1,10),x,y,z-.2);
  k.add(stained(),uvFit(new T.CircleGeometry(r,32)),x,y,z-.24);if(r>.7)for(let i=0;i<8;i++){const a=i*Math.PI/4;k.add(pa,ext(ring(r*.17,r*.12),.08,8),x+Math.cos(a+Math.PI/8)*r*.74,y+Math.sin(a+Math.PI/8)*r*.74,z-.18).add(pa,new T.BoxGeometry(r*.66,.07,.1),x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66,z-.15,0,0,a)}}
function cross(k,m,x,y,z,h=1.2){const t=h*.11;k.box(m,x,y,z,t,h,t).box(m,x,y+h*.6,z,h*.62,t,t).cyl(m,x,y-.12,z,t*1.5,.14,t,8)}
// tiled roof with overlapping courses; ridge along z from z0 to z1, half span a, eaves at y, rise r
function roof(k,x,y,z0,z1,a,r,over=.55){const L=Math.hypot(a,r),t=Math.atan2(r,a),len=z1-z0,n=Math.ceil((L+over)/.62),c=(L+over)/n,m=roofM();
  for(const s of[-1,1])for(let i=0;i<n;i++){const d=(i+.5)*c;k.add(m,new T.BoxGeometry(c+.1,.09,len),x+s*Math.cos(t)*d,y+r-Math.sin(t)*d+.1,(z0+z1)/2,0,0,-s*(t-.07))}
  k.add(m,new T.CylinderGeometry(.17,.17,len,8),x,y+r+.14,(z0+z1)/2,0,Math.PI/2);for(const s of[-1,1])k.box(paleM(),x+s*(a+.02),y-.1,(z0+z1)/2,.8,.12,len-.1).box(trimM(),x+s*(a-.2),y-.05,(z0+z1)/2,.3,.24,len-.6).add(trimM(),new T.BoxGeometry(.1,.24,len),x+s*Math.cos(t)*(L+over),y+r-Math.sin(t)*(L+over),(z0+z1)/2)}
// gabled end wall facing +z with holes, sloping coping on top
function gableWall(k,x,z,w,e,r,holes,rounds=[],up=.45){const s=new T.Shape([V(-w/2,0),V(w/2,0),V(w/2,e),V(0,e+r+up),V(-w/2,e)]);for(const o of holes)s.holes.push(pt(T.Path,o.x,Math.max(.01,o.y),o.w,o.h));for(const c of rounds){const p=new T.Path();p.absarc(c[0],c[1],c[2],0,Math.PI*2,true);s.holes.push(p)}
  const R=r+up,L=Math.hypot(w/2,R),t=Math.atan2(R,w/2);k.add(wallM(),ext(s,.4),x,0,z-.4);for(const q of[-1,1])k.add(trimM(),new T.BoxGeometry(L+.2,.2,.62),x+q*w/4,e+R/2+.08,z-.2,0,0,-q*t).add(paleM(),new T.BoxGeometry(L-.1,.12,.12),x+q*w/4,e+R/2-.22,z+.04,0,0,-q*t)}
// small stepped arches that climb under the gable coping
function corbels(k,x,z,w,e,r){const p=paleM(),n=Math.floor(w/2/.42);for(const q of[-1,1])for(let i=1;i<n;i++){const X=i*.42,y=e+r*(1-X/(w/2))-.36;k.box(p,x+q*X,y-.24,z+.05,.2,.34,.13).box(trimM(),x+q*X,y-.31,z+.05,.13,.08,.1)}}
function buttress(k,x,z,h,d=.75){stamp(k,'b'+h+','+d,x,0,z,0,q=>{const w=wallM(),t=trimM(),slope=(y,a,b,r)=>{const g=ext(new T.Shape([V(0,0),V(a,0),V(0,r)]),b);g.translate(0,0,-b/2);q.add(t,g,0,y,0,-Math.PI/2)};q.box(trimM(),0,0,d/2,.72,.7,d+.12).box(w,0,.7,d/2,.6,h*.55-.7,d).box(w,0,h*.55,d*.3,.6,h*.33,d*.6);slope(h*.55,d+.06,.66,.55);slope(h*.88,d*.6+.05,.66,.6)})}
function band(k,m,x,y,z,w,d,h=.18,o=.1){k.box(m,x,y,z,w+2*o,h,d+2*o)}
function tower(k,x){stamp(k,'t',x,0,0,0,q=>tower1(q,0))}
function tower1(k,x){const w=wallM(),t=trimM(),p=paleM(),W=3.2,z=19;
  for(let i=0;i<4;i++)k.at(x,0,z,i*Math.PI/2,q=>{const front=i==0,H=[...(front?[hole(0,1.6,.9,2.9)]:[]),hole(0,6.7,.7,2.4),hole(0,10.6,1.05,2.3)];
    q.wall(w,0,0,W/2,W,13.6,H,.35);if(front)lancet(q,0,1.6,W/2,.9,2.9);lancet(q,0,6.7,W/2,.7,2.4);lancet(q,0,10.6,W/2,1.05,2.3,{louvre:1});
    for(const s of[-1,1])q.box(w,s*(W/2-.18),.8,W/2+.05,.5,12.8,.14);
    q.mould(p,0,13.3,W/2,W+.5,[[.08,0],[.12,.12],[.28,.24],[.32,.38]]);for(const s of[-1.12,0,1.12])q.box(w,s,13.95,W/2,.56,.5,.24).box(t,s,14.45,W/2+.01,.66,.1,.36);
    for(const c of[-1,1])for(const[y,h]of[[.82,4.8],[5.95,3.8],[10.05,2.9]])q.quoins(p,c*(W/2-.24),y,W/2+.1,h,.5);q.mould(p,0,.8,W/2,W+.2,[[.14,0],[.12,.08],[.02,.16]]);if(!front)q.box(ironM(),0,.95,W/2+.02,.5,.3,.05);for(let j=0;j<4;j++)q.box(p,-.36+j*.24,5.45,W/2+.03,.13,.16,.08);
    for(let j=-3;j<=3;j++)q.box(p,j*.42,13.06,W/2+.06,.17,.26,.14)});
  k.box(t,x,0,z,W+.24,.8,W+.24);for(const y of[5.7,9.8])band(k,t,x,y,z,W,W,.2,.16);k.box(w,x,13.5,z,W,.45,W);
  for(const a of[-1,1])for(const b of[-1,1]){k.box(w,x+a*1.48,13.7,z+b*1.48,.5,1.25,.5).box(t,x+a*1.48,14.95,z+b*1.48,.62,.1,.62);k.add(p,new T.ConeGeometry(.33,1.15,4).rotateY(Math.PI/4),x+a*1.48,15.6,z+b*1.48).add(t,new T.SphereGeometry(.11,8,6),x+a*1.48,16.2,z+b*1.48)}
  // eight-sided spire with ribs
  k.cyl(w,x,13.9,z,1.22,.75,1.22,8).cyl(t,x,14.6,z,1.38,.12,1.38,8);k.add(roofM(),new T.ConeGeometry(1.3,4.4,8),x,16.9,z);for(let i=1;i<9;i++)k.cyl(roofM(),x,14.7+i*.46,z,1.36-i*.136,.05,1.3-i*.136,8);k.add(p,new T.SphereGeometry(.15,10,8),x,19.1,z);cross(k,p,x,19.25,z,1.15);k.cyl(ironM(),x+1.66,.1,z-1.2,.018,13.6,.018,5)}
function statue(k,x,z){const s=stoneM(),h=mat.stone(0xe6e0d2),V3=(a,b,c)=>new T.Vector3(a,b,c);
  const tube=(pts,r0,r1,n=26,m=8)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V3(...p))),g=new T.TubeGeometry(c,n,1,m),p=g.attributes.position;for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),r=r0+(r1-r0)*i/n;for(let j=0;j<=m;j++){const q=i*(m+1)+j;p.setXYZ(q,o.x+(p.getX(q)-o.x)*r,o.y+(p.getY(q)-o.y)*r,o.z+(p.getZ(q)-o.z)*r)}}g.computeVertexNormals();return g};
  const cloth=(pts,folds,amt,n=54)=>{const g=new T.LatheGeometry(pts.map(p=>V(p[0],p[1])),n),p=g.attributes.position,y1=pts[pts.length-1][1];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+amt*(1-p.getY(i)/y1)*(Math.sin(a*folds)+.5*Math.sin(a*folds*1.7+p.getY(i)*3));p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f*.82)}g.computeVertexNormals();return g};
  k.at(x,0,z,0,q=>{q.lathe(s,0,0,0,[[2.86,0],[2.86,.1],[2.72,.16],[2.6,.24],[2.6,.56],[2.74,.62],[2.84,.7],[2.84,.8],[2.76,.86],[2.42,.86],[2.38,.8],[2.38,.3],[.01,.3]],8);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;q.at(Math.sin(a)*2.41,0,Math.cos(a)*2.41,a,b=>b.box(paleM(),0,.29,0,1.2,.24,.05).box(s,0,.33,.02,1.05,.16,.05))}
    q.add(mat.water(),new T.CircleGeometry(2.4,8).rotateX(-Math.PI/2),0,.68,0);for(let i=0;i<6;i++){const a=i*Math.PI/3;q.add(mat.flat(0xd8d6cc,.6),tube([[Math.cos(a)*1.02,1.5,Math.sin(a)*1.02],[Math.cos(a)*1.4,1.62,Math.sin(a)*1.4],[Math.cos(a)*1.72,1.25,Math.sin(a)*1.72],[Math.cos(a)*1.9,.68,Math.sin(a)*1.9]],.012,.026,10,5)).add(s,new T.SphereGeometry(.09,8,6),Math.cos(a)*.95,1.48,Math.sin(a)*.95)}
    q.lathe(s,0,.3,0,[[1.15,0],[1.15,.5],[1.05,.56],[.95,.6],[.84,.72],[.8,1.4],[.9,1.48],[1.02,1.56],[1.05,1.68],[.98,1.76],[.01,1.76]],8);
    // rough rock, the defeated dragon and the archangel above it
    const rock=new T.IcosahedronGeometry(.78,3),rp=rock.attributes.position;for(let i=0;i<rp.count;i++){const X=rp.getX(i),Y=rp.getY(i),Z=rp.getZ(i),f=1+.12*Math.sin(X*7+Z*5)+.09*Math.sin(Y*11+X*4);rp.setXYZ(i,X*f,Y*f*.42,Z*f*.9)}rock.computeVertexNormals();q.add(s,rock,0,2.2,0);
    const g=mat.stone(0x7d8274);q.add(g,tube([[-.2,2.45,-.55],[.65,2.42,-.35],[.8,2.45,.25],[.25,2.55,.55],[-.45,2.5,.5],[-.85,2.3,.2],[-1.05,2.35,-.25],[-.8,2.6,-.45]],.21,.02,40,10));q.add(g,tube([[-.2,2.45,-.55],[-.5,2.55,-.35],[-.62,2.5,.2],[-.45,2.62,.72]],.19,.1,16,10));q.add(g,new T.SphereGeometry(.15,12,8).scale(1,.75,1.5),-.42,2.66,.82,-.2,.25).add(g,new T.ConeGeometry(.085,.3,8),-.4,2.68,1.06,-.2,1.6).add(g,new T.ConeGeometry(.06,.24,8),-.38,2.58,1.02,-.2,1.9);for(const c of[-1,1])q.add(g,new T.ConeGeometry(.03,.2,6),-.42+c*.08,2.8,.7,0,-.8);
    for(let i=0;i<12;i++){const a=-.5+i*.24;q.add(g,new T.ConeGeometry(.04,.13,4),.74*Math.cos(a)+.05,2.68-Math.abs(i-6)*.012,.55*Math.sin(a))}
    q.at(0,2.5,0,.12,a=>{for(const c of[-1,1]){a.add(h,tube([[c*.13,.75,0],[c*.17,.42,c>0?.14:.04],[c*.16,.05,c>0?.04:-.02]],.1,.06,8,8)).add(h,new T.SphereGeometry(.075,8,6).scale(1,.7,1.8),c*.16,.05,c>0?.11:.05)}
      a.add(h,cloth([[.35,.42],[.33,.5],[.27,.7],[.215,.92],[.2,1]],11,.16));for(let i=0;i<14;i++){const b=i*Math.PI/7;a.add(h,new T.BoxGeometry(.085,.3,.025),Math.sin(b)*.25,.82,Math.cos(b)*.215,b,-.22)}
      a.add(h,new T.TorusGeometry(.2,.03,6,20).scale(1,.85,1.4),0,.98,0,0,Math.PI/2);a.add(h,new T.LatheGeometry([[.195,.98],[.2,1.1],[.25,1.28],[.265,1.4],[.2,1.5],[.09,1.55],[.07,1.64]].map(p=>V(...p)),20).scale(1,1,.76));for(const c of[-1,1])a.add(h,new T.SphereGeometry(.1,10,8),c*.095,1.36,.12).add(h,new T.SphereGeometry(.105,10,8),c*.26,1.44,0);
      a.add(h,new T.SphereGeometry(.115,16,12).scale(.9,1.15,1),0,1.76,.02).add(h,new T.ConeGeometry(.02,.05,6),0,1.75,.14,0,Math.PI/2);for(let i=0;i<16;i++){const b=i*2.4,c=.45+.5*(i/16);a.add(h,new T.SphereGeometry(.05,6,5),Math.sin(b)*.1*c-.0,1.82+.07*(1-c),-.03+Math.cos(b)*.1*c)}
      a.add(h,tube([[-.26,1.44,0],[-.46,1.5,.08],[-.4,1.78,.2]],.07,.045,10,8)).add(h,new T.SphereGeometry(.055,8,6),-.4,1.81,.21).add(h,tube([[.26,1.44,0],[.44,1.22,.1],[.28,1.1,.32]],.07,.045,10,8)).add(h,new T.SphereGeometry(.055,8,6),.26,1.1,.34);
      a.add(ironM(),tube([[-.52,2.35,.12],[-.4,1.81,.21],[-.42,.35,.7]],.02,.02,8,6)).add(ironM(),new T.ConeGeometry(.045,.26,4),-.42,.24,.73,0,2.85);a.add(h,new T.CylinderGeometry(.26,.26,.035,20),.3,1.08,.4,.2,Math.PI/2).box(h,.31,.92,.42,.035,.32,.03,.2).box(h,.31,1.08,.42,.24,.035,.03,.2);
      a.add(h,tube([[-.2,1.47,-.14],[.1,1.2,-.24],[.3,.8,-.34],[.42,.4,-.3]],.13,.07,12,8)).add(h,tube([[.18,1.47,-.14],[0,1.1,-.24],[-.18,.7,-.36],[-.2,.3,-.36]],.13,.09,12,8));
      // feathers in three layers
      for(const c of[-1,1])a.at(c*.1,1.4,-.17,c*.35,w=>{w.add(h,tube([[0,0,0],[c*.3,.38,-.05],[c*.52,.62,-.06],[c*.72,.6,-.04]],.07,.04,12,8));for(const[n,l,o,zz]of[[11,1,0,-.06],[10,.62,.02,-.02],[8,.34,.04,.02]])for(let i=0;i<n;i++){const t=i/(n-1),L=l*(.62+.55*t),an=c*(.12+t*.42),X=c*(.06+t*.66),Y=t<.72?t*.86:.62-(t-.72)*.1;w.add(h,new T.SphereGeometry(1,7,5).scale(.062,L/2,.02),X+Math.sin(an)*L/2,Y-Math.cos(an)*L/2+o,zz-.02*(i%2),0,0,an)}})})})}
// clipped hedge made of small leaves over a dark core
function hedge(k,x,y,z,w,h,d,n=650){stamp(k,'h'+w,x,y,z,0,q=>hedge1(q,0,0,0,w,h,d,n))}
function hedge1(k,x,y,z,w,h,d,n){const g=leafM(),L=[];let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;k.box(mat.flat(0x1b1c1a,.95),x,y,z,w-.14,h-.1,d-.14);for(let i=0;i<n;i++){const f=R()*3|0,q=new T.PlaneGeometry(.075,.14);let X=(R()-.5)*w,Y=R()*h,Z=(R()-.5)*d,ry=R()*6.3,rx=-R()*1.2;if(f==0){Y=h-R()*.08;rx=-.7-R()*.8}else if(f==1){const c=R()<.5?-1:1;Z=c*d/2-c*R()*.07;ry=(c>0?0:Math.PI)+(R()-.5)}else{const c=R()<.5?-1:1;X=c*w/2-c*R()*.07;ry=c*Math.PI/2+(R()-.5)}L.push(q.rotateX(rx).rotateY(ry).translate(x+X,y+Y,z+Z))}k.add(g,mergeGeometries(L))}
// concrete apron with a covered drain, along +x, wall face at z
function apron(k,x,z,len){k.box(stoneM(),x,0,z+.42,len,.07,.84);k.box(mat.flat(0x1b1c1a,.95),x,0,z+1,len,.035,.32).box(stoneM(),x,0,z+1.22,len,.08,.12);for(let i=0,n=Math.floor(len/.16);i<n;i++)k.box(ironM(),x-len/2+(i+.5)*len/n,.04,z+1,.035,.035,.32)}
function gutter(k,x,y,z,len,pipes){const m=paleM();k.mould(m,x,y,z,len,[[0,0],[.13,.01],[.16,.14],[.13,.14],[.1,.04],[.01,.04]]);for(const p of pipes){k.cyl(m,p,.25,z-.38,.055,y-.55,.055,8);k.add(m,new T.CylinderGeometry(.05,.05,.55,8),p,y-.13,z-.19,0,.75);for(let i=1;i<y-1;i+=1.7)k.box(m,p,i,z-.42,.17,.05,.12);k.add(m,new T.CylinderGeometry(.055,.055,.28,8),p,.22,z-.3,0,.8)}}
function wallLamp(k,x,y,z){const i=ironM();k.box(i,x,y+.1,z+.03,.12,.3,.05).box(i,x,y+.36,z+.14,.04,.04,.26).cyl(i,x,y+.3,z+.24,.13,.1,.03,6).cyl(mat.lamp(),x,y+.04,z+.24,.06,.26,.1,6).cyl(i,x,y,z+.24,.05,.04,.07,6)}
const inscription=()=>mat.picture('stm_arch',1024,192,(g,w,h)=>{g.fillStyle='#ead9b4';g.fillRect(0,0,w,h);g.strokeStyle='#71472f';g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#7a2a1c';g.font='700 128px "Noto Serif CJK TC","Noto Serif TC","Songti TC","PMingLiU",serif';g.textAlign='center';g.textBaseline='middle';[...'原真有萬'].forEach((c,i)=>g.fillText(c,w*(.17+i*.22),h*.52))});
const board=()=>mat.picture('stm_sign',1024,320,(g,w,h)=>{g.fillStyle='#5b3522';g.fillRect(0,0,w,h);g.strokeStyle='#e8d8b0';g.lineWidth=6;g.strokeRect(16,16,w-32,h-32);g.fillStyle='#f4e9cb';g.textAlign='center';g.textBaseline='middle';g.font='600 82px Georgia,serif';g.fillText('Church of St Michael',w/2,112,w-90);g.font='600 66px "Noto Serif CJK SC","Noto Serif SC","Songti SC",serif';g.fillText('怡保圣米高天主教堂',w/2,220,w-120)});
const notice=()=>mat.picture('stm_note',512,320,(g,w,h)=>{g.fillStyle='#3f5a49';g.fillRect(0,0,w,h);const P=['#f5f0e2','#efe3b8','#dfe8ee','#f3dcd3'];for(let i=0;i<8;i++){const x=22+(i%4)*121,y=20+(i>>2)*148;g.fillStyle=P[i*3%4];g.fillRect(x,y,105,130);g.fillStyle='#6b3a26';g.fillRect(x+12,y+12,81,9);g.fillStyle='#8b8a86';for(let j=0;j<8;j++)g.fillRect(x+12,y+32+j*11,81-((i*7+j*13)%38),3)}});
function sign(k,m,x,y,z,w,h,ry=0){k.add(m,new T.PlaneGeometry(w,h),x,y,z,ry)}
export function build(){const k=new Kit(),w=wallM(),t=trimM(),p=paleM(),s=stoneM(),d=darkM();k.at(0,0,O,0,k=>{
  // nave: side walls with pointed windows between buttresses
  const E=6.6,NZ=[1.6,5.2,8.8,12.4,16];
  for(const q of[-1,1])k.at(q*6.5,0,9,q*Math.PI/2,a=>{const X=NZ.map(z=>-q*(z-9));a.wall(w,0,0,0,19,E,X.map(x=>hole(x,1.7,1.15,3.7)),.4);for(const x of X)lancet(a,x,1.7,0,1.15,3.7);
    a.box(t,0,0,.02,19,.8,.16).mould(p,0,E-.45,0,19,[[.05,0],[.1,.12],[.24,.26],[.28,.42]]);for(const z of[3.4,7,10.6,14.2])buttress(a,-q*(z-9),0,E-.5);
    for(let i=0;i<42;i++)a.box(p,-9.2+i*.448,E-.72,.05,.16,.28,.1);
    a.mould(p,0,.8,0,19,[[.12,0],[.1,.08],[.02,.15]]).box(t,0,1.36,.03,19,.1,.1);for(const x of X)for(const c of[-.3,0,.3])a.box(ironM(),x+c,.98,.012,.2,.2,.04);gutter(a,0,E-.18,.62,18.6,[3.4,10.6].map(z=>-q*(z-9)+.48));apron(a,0,0,18.6);for(const z of[3.4,10.6])wallLamp(a,-q*(z-9),3.7,.78)});
  roof(k,0,E,-11,18,6.5,6.3);
  // front gable with rose window, seen above the porch between the two towers
  gableWall(k,0,18.4,13,7.2,6.7,[hole(0,.2,2.6,4.6)],[[0,9.1,1.45]],.5);rose(k,0,9.1,18.4,1.45);corbels(k,0,18.4,13,7.2,7.2);for(const q of[-1,1])lancet(k,q*2.35,8.1,18.42,.5,1.5);lancet(k,0,11.35,18.42,.42,1.25);band(k,t,0,7.05,18.25,6.6,.3,.18,.05);
  k.box(t,0,14.2,18.2,.75,.5,.75).box(p,0,14.7,18.2,.55,.35,.55);cross(k,p,0,15.05,18.2,1.9);
  // doors stand open: glass above the beam, two panelled leaves folded inwards, and the nave behind them
  {const f=new T.Shape(),y0=2.95;f.moveTo(-1.3,y0);f.quadraticCurveTo(-1.3,4.05,0,4.6);f.quadraticCurveTo(1.3,4.05,1.3,y0);f.closePath();k.add(stained(),uvFit(new T.ShapeGeometry(f,10)),0,.2,18.12);k.box(p,0,3.02,18.14,2.6,.16,.22);for(const x of[-.65,0,.65])k.box(p,x,3.1,18.16,.07,x?1.18:1.66,.08);
    for(const q of[-1,1])k.at(q*1.26,.2,18.08,q*1.2,l=>{const X=-q*.62;l.box(d,X,0,-.05,1.22,2.8,.07);for(const c of[-1,1]){for(const[y,h]of[[.14,.8],[1.06,.5],[1.68,.98]])for(const x of[-.28,.28])l.box(d,X+x,y,-.05+c*.045,.44,h,.03).box(trimM(),X+x,y+.08,-.05+c*.06,.3,h-.16,.02);for(const y of[.5,1.4,2.3])l.box(ironM(),X+q*.18,y,-.05+c*.07,.82,.06,.02);l.add(mat.gold(),new T.TorusGeometry(.06,.014,6,14),X-q*.5,1.12,-.05+c*.09)}})}
  k.box(mat.floorTile(0xc8b48c,0x7c4031,0x51604f),0,.02,3.7,12.2,.19,29.3);const I=inner();
  for(let i=0;i<13;i++)for(const q of[-1,1])stamp(k,'pew',q*3.35,0,1+i*1.12,0,k=>{const z=0,x=0;k.box(d,x,.62,z,4.1,.06,.42).add(d,new T.BoxGeometry(4.1,.55,.05),x,.98,z-.23+.46,0,.12).box(d,x,.36,z-.36,4.1,.06,.16);for(const c of[-2.05,0,2.05])k.box(d,x+c,.2,z,.07,1.05,.5)})
  for(const z of[-.8,3.4,7,10.6,14.2]){k.box(d,0,6.2,z,12.4,.26,.22).box(d,0,6.4,z,.2,5.9,.18);for(const q of[-1,1])k.add(d,new T.BoxGeometry(9,.2,.18),q*3.2,9.3,z,0,0,-q*.77).add(d,new T.BoxGeometry(2.4,.16,.16),q*5.4,5.4,z,0,0,q*.8);if(z>0){k.cyl(ironM(),0,4.6,z,.015,1.7,.015,5).add(ironM(),new T.TorusGeometry(.5,.025,6,20),0,4.5,z,0,Math.PI/2);for(let j=0;j<6;j++){const a=j*Math.PI/3;k.cyl(mat.lamp(),Math.cos(a)*.5,4.5,z+Math.sin(a)*.5,.045,.2,.03,6)}}}
  {const a=new T.Shape([V(-6.4,0),V(6.4,0),V(6.4,6.3),V(0,12.2),V(-6.4,6.3)]);a.holes.push(pt(T.Path,0,.2,6.4,6.4));k.add(I,ext(a,.3),0,.2,-11.2);const r=pt(T.Shape,0,.2,6.9,6.75);r.holes.push(pt(T.Path,0,.22,6.4,6.4));k.add(t,ext(r,.12),0,.2,-10.9)}
  {const g=new T.Shape([V(-6.5,5),V(6.5,5),V(6.5,6.5),V(0,13),V(-6.5,6.5)]);k.add(w,ext(g,.3),0,0,-11.55);k.at(0,0,-11.55,Math.PI,a=>{rose(a,0,11.1,.26,.5);for(const q of[-1,1])a.add(t,new T.BoxGeometry(9.2,.2,.5),q*3.25,9.95,-.1,0,0,-q*Math.atan2(6.5,6.5))})}
  k.box(I,0,.2,-15.8,7,5.2,.2).box(s,0,.2,-13.4,6.4,.18,5).box(s,0,.38,-14,5,.18,3.6).box(p,0,.56,-13.6,2.6,1,.9).box(s,0,1.56,-13.6,2.9,.1,1.05).box(d,0,1.2,-15.5,3.4,2.6,.3).box(d,0,3.8,-15.5,1.4,1,.3);cross(k,mat.gold(),0,2.5,-15.25,1.7);for(const x of[-1,-.6,.6,1])k.cyl(p,x,1.66,-13.6,.035,.34,.035,8).cyl(mat.lamp(),x,2,-13.6,.02,.09,.005,6);for(const x of[-2.3,2.3])k.cyl(mat.lamp(),x,3.6,-14.9,.14,.3,.1,8);
  {const a=pt(T.Shape,0,0,3.2,5.05);a.holes.push(pt(T.Path,0,.02,2.6,4.6));k.add(t,ext(a,.16),0,.2,18.4)}
  // porch between the towers
  const PH=6.1;{const a=new T.Shape([V(-3.45,0),V(3.45,0),V(3.45,PH),V(1.9,PH),V(0,PH+1.55),V(-1.9,PH),V(-3.45,PH)]);a.holes.push(pt(T.Path,0,.01,3.7,4.55));k.add(w,ext(a,.45),0,.2,19.95);
    const b=pt(T.Shape,0,0,4.25,4.95);b.holes.push(pt(T.Path,0,.02,3.7,4.55));k.add(t,ext(b,.16),0,.2,20.4);const c=pt(T.Shape,0,0,3.7,4.55);c.holes.push(pt(T.Path,0,.02,3.42,4.36));k.add(p,ext(c,.3),0,.2,19.98)}
  for(const q of[-1,1]){k.box(t,q*2.7,PH+.2,20.18,1.55,.16,.6);k.add(t,new T.BoxGeometry(2.55,.16,.6),q*.95,PH+1.06,20.18,0,0,-q*Math.atan2(1.55,1.9));for(const x of[2.1,2.7,3.25])k.box(w,q*x,PH+.36,20.18,.3,.32,.32).box(t,q*x,PH+.68,20.18,.38,.07,.4);
    k.cyl(p,q*2.02,.2,20.5,.13,2.75,.12,12).cyl(t,q*2.02,.2,20.5,.21,.3,.17,12).cyl(t,q*2.02,2.9,20.5,.13,.28,.23,12);wallLamp(k,q*2.72,3,20.4);k.box(t,q*2.7,.2,20.43,1.5,.6,.1).box(p,q*2.72,1.3,20.42,.9,1.2,.05).box(t,q*2.72,1.38,20.44,.74,1.04,.05).box(p,q*2.72,1.5,20.48,.09,.8,.04).box(p,q*2.72,1.95,20.48,.44,.09,.04);k.add(p,new T.BoxGeometry(2.35,.08,.1),q*.98,PH+.72,20.43,0,0,-q*Math.atan2(1.55,1.9))}
  cross(k,p,0,PH+1.75,20.18,1);k.box(w,0,PH-.15,19.2,6.9,.25,1.7);sign(k,inscription(),0,5.72,20.412,3.5,.66);
  k.box(s,0,0,19.6,6.9,.2,2.6);for(let i=0;i<3;i++)k.box(s,0,0,20.95+i*.38,7-i*0+.3,.18-i*.055,.4+.02*i);
  for(const q of[-1,1]){k.at(q*3.05,0,21.35,0,a=>{a.cyl(ironM(),0,.1,-.5,.025,1,.025,6).cyl(ironM(),0,0,.55,.025,.95,.025,6);a.add(ironM(),new T.CylinderGeometry(.025,.025,1.1,6),0,1.02,.02,0,Math.PI/2+.14)})}
  k.cyl(mat.lamp(),0,4.75,19.3,.16,.22,.12,8).cyl(ironM(),0,4.95,19.3,.02,.9,.02,5);
  tower(k,-5);tower(k,5);
  // the two wings
  for(const q of[-1,1]){k.at(q*15.4,0,-5.75,q*Math.PI/2,a=>{gableWall(a,0,0,10.5,6,5,[hole(-2.5,1.7,1.2,3.6),hole(0,.15,1.9,4.2),hole(2.5,1.7,1.2,3.6)],[[0,7.6,.95]]);for(const x of[-2.5,2.5])lancet(a,x,1.7,0,1.2,3.6);rose(a,0,7.6,0,.95);
      a.add(d,pane(pt(T.Shape,0,0,1.9,4.2)),0,.15,-.25);for(const x of[-1,1])for(const y of[.5,1.7])a.box(darkM(),x*.46,y,-.22,.64,1,.06);a.box(p,0,2.95,-.2,1.9,.1,.14);const f=pt(T.Shape,0,0,2.35,4.55);f.holes.push(pt(T.Path,0,.02,1.9,4.2));a.add(t,ext(f,.15),0,.15,0);
      a.box(s,0,0,.75,3.2,.15,1.5).box(t,-3.2,0,.02,4.1,.8,.16).box(t,3.2,0,.02,4.1,.8,.16);cross(a,p,0,11.7,-.2,1.2);corbels(a,0,0,10.5,6,5.4);for(const x of[-3.2,3.2])a.mould(p,x,.8,0,4.1,[[.12,0],[.1,.08],[.02,.15]]);for(const x of[-1.45,1.45])wallLamp(a,x,2.7,0);for(const x of[-3.4,3.4])apron(a,x,0,3.7);a.quoins(p,-4.55,.95,.04,4.8,.5).quoins(p,4.55,.95,.04,4.8,.5);for(const x of[-4.95,4.95])buttress(a,x,0,5.9);band(a,t,0,5.95,-.1,3.6,.2,.14,.03)});
    for(const f of[-1,1])k.at(q*10.95,0,-5.75+f*5.25,f>0?0:Math.PI,a=>{const X=[-2.6,0,2.6];a.wall(w,0,0,0,8.9,6,X.map(x=>hole(x,1.7,1.05,3.4)),.4);for(const x of X)lancet(a,x,1.7,0,1.05,3.4);a.box(t,0,0,.02,8.9,.8,.16).mould(p,0,5.55,0,8.9,[[.05,0],[.1,.12],[.24,.26],[.28,.42]]);for(const x of[-1.3,1.3])buttress(a,x,0,5.5,.6);for(let i=0;i<20;i++)a.box(p,-4.25+i*.448,5.28,.05,.16,.28,.1);a.mould(p,0,.8,0,8.9,[[.12,0],[.1,.08],[.02,.15]]).box(t,0,1.36,.03,8.9,.1,.1);for(const x of X)for(const c of[-.3,0,.3])a.box(ironM(),x+c,.98,.012,.2,.2,.04);gutter(a,0,5.85,.6,8.6,[q*f*2.05]);apron(a,q*f*.3,0,7.6)})}
  k.at(0,0,-5.75,Math.PI/2,a=>roof(a,0,6,-15.1,15.1,5.25,5));
  // sanctuary end and sacristy, a hipped roof behind the wings
  k.at(-.75,0,-15.8,0,a=>{const wi=(x)=>({x,y:1.7,w:1,h:3,arch:'point'});a.at(0,0,-4.8,Math.PI,b=>{b.wall(w,0,0,0,15.5,5.4,[-5.6,-2.8,2.8,5.6].map(wi),.4);for(const x of[-5.6,-2.8,2.8,5.6])lancet(b,x,1.7,0,1,3);b.box(t,0,0,.02,15.5,.8,.16).mould(p,0,5,0,15.6,[[.05,0],[.1,.12],[.24,.26],[.28,.42]]);for(const x of[-4.2,-1.4,1.4,4.2])buttress(b,x,0,5,.6);b.mould(p,0,.8,0,15.5,[[.12,0],[.1,.08],[.02,.15]]);b.box(d,0,.3,.04,1.15,2.3,.1);for(const y of[.45,1.5])for(const x of[-.27,.27])b.box(t,x,y,.1,.4,.85,.03);b.box(ironM(),.4,1.3,.11,.05,.16,.05).box(p,-.68,.3,.05,.16,2.4,.18).box(p,.68,.3,.05,.16,2.4,.18).box(p,0,2.65,.05,1.52,.18,.2).box(t,0,2.95,.5,2,.1,1).box(s,0,0,.6,1.8,.28,1.2).box(s,0,0,1.35,1.8,.14,.4);wallLamp(b,1.05,2.1,0);gutter(b,0,5.3,.62,16,[-4.7,4.7]);apron(b,-4.6,0,6.2);apron(b,4.6,0,6.2);b.aircon(-7,.5,.02).aircon(7,.5,.02).box(mat.flat(0xd8d6cc,.6),1.95,.75,.15,.4,.5,.2).cyl(p,1.9,1.25,.05,.025,3.8,.025,6)});
    for(const q of[-1,1])a.at(q*7.75,0,0,q*Math.PI/2,b=>{b.wall(w,0,0,0,9.6,5.4,[-2,2].map(wi),.4);for(const x of[-2,2])lancet(b,x,1.7,0,1,3);b.box(t,0,0,.02,9.6,.8,.16).mould(p,0,5,0,9.6,[[.05,0],[.1,.12],[.24,.26],[.28,.42]]).mould(p,0,.8,0,9.6,[[.12,0],[.1,.08],[.02,.15]]);buttress(b,0,0,5,.6);gutter(b,0,5.3,.62,10,[3.6]);apron(b,0,0,9.4)});
    a.at(0,0,1.5,Math.PI/2,b=>b.box(p,0,5.3,0,13.6,.1,16.5).hip(roofM(),0,5.4,0,12.6,15.5,4.6,.55))});
  cross(k,p,0,12.95,-5.75,1.3);
  // forecourt, planters, name board, St Michael fountain
  k.box(s,0,0,23.7,9,.05,4.6);k.cyl(s,-1.3,0,30.7,3.9,.06,3.9,24);statue(k,-1.3,30.7);
  for(const x of[-5.4,5.4]){k.box(p,x,0,22,2.6,.5,.8).box(t,x,.5,22,2.7,.08,.9);hedge(k,x,.56,22,2.4,.42,.62);k.pot(x*.72,.05,22.6,1.25,0x7a4a30)}
  for(let i=0;i<9;i++)k.box(s,0,.05,21.8+i*.5,8.8,.012,.46);
  // notice board, bench and bin beside the steps
  k.at(-8,0,23.6,.5,a=>{for(const x of[-.95,.95])a.box(d,x,0,0,.09,2.1,.09);a.box(d,0,.85,0,1.9,1.2,.07).box(roofM(),0,2.1,0,2.2,.07,.42);sign(a,notice(),0,1.45,.045,1.75,1.08)});
  k.at(8.3,0,23.6,-.5,a=>{for(const x of[-.75,.75])a.box(s,x,0,0,.12,.42,.42);for(let i=0;i<4;i++)a.box(d,0,.42,-.18+i*.12,1.9,.05,.1);for(let i=0;i<3;i++)a.box(d,0,.6+i*.13,-.27,1.9,.1,.04);for(const x of[-.75,.75])a.box(ironM(),x,.42,-.3,.05,.56,.04);a.cyl(leafM(),1.5,0,0,.2,.75,.23,14).cyl(ironM(),1.5,.75,0,.25,.06,.2,14)});
  k.at(6.3,0,29.2,-.12,a=>{a.box(w,0,0,0,4.6,.4,.6).box(w,0,.4,0,4.3,1.45,.32).box(t,0,1.85,0,4.5,.12,.46);sign(a,board(),0,1.13,.17,4,1.25);sign(a,board(),0,1.13,-.17,4,1.25,Math.PI);for(const x of[-1.4,1.4])a.box(ironM(),x,1.97,.3,.3,.06,.14).box(mat.lamp(),x,1.94,.3,.26,.03,.1);hedge(a,0,0,.55,4.2,.3,.45,700)})});
  C=new Map();return k.done()}
export function far(){const k=new Kit(),w=wallM(),t=trimM(),r=roofM();k.at(0,0,O,0,k=>{k.box(w,0,0,3.7,13,6.6,29.4).gable(r,0,6.6,3.5,14,6.4,29).gable(w,0,6.6,18.2,13,7.6,.5).box(w,0,0,19.3,6.9,6.3,2.4).box(w,0,0,-5.75,30.8,6,10.5);k.gable(r,0,6,-5.75,11.6,5.1,30.6,Math.PI/2);
  for(const q of[-1,1]){k.gable(w,q*15.2,6,-5.75,10.5,5.3,.5,Math.PI/2).box(w,q*5,0,19,3.2,14.2,3.2).box(t,q*5,9.8,19,3.5,.2,3.5).box(t,q*5,5.7,19,3.5,.2,3.5);k.add(r,new T.ConeGeometry(1.3,5,6),q*5,16.6,19)}
  k.box(w,-.75,0,-15.8,15.5,5.4,9.6);k.at(-.75,0,-14.3,Math.PI/2,b=>b.hip(r,0,5.4,0,12.6,15.5,4.6,.55));const g=stained(),W=(x,y,z,w,h,ry=0)=>k.add(g,new T.PlaneGeometry(w,h),x,y+h/2,z,ry);for(const q of[-1,1]){for(const z of[1.6,5.2,8.8,12.4,16])W(q*6.53,1.7,z,1.15,3.5,q*Math.PI/2);for(const[y,w,h]of[[1.6,.9,2.7],[6.7,.7,2.2],[10.6,1,2.1]])W(q*5,y,20.63,w,h);for(const x of[2.6,0,-2.6])W(q*10.95+x,1.7,-.47,1.05,3.2)}k.add(g,new T.CircleGeometry(1.45,12),0,9.1,18.5);k.box(t,0,.2,20.52,3.7,4,.02).cyl(stoneM(),-1.3,0,30.7,2.8,.8,2.8,8).cyl(stoneM(),-1.3,.8,30.7,.4,3.6,.25,5)});return k.done(false)}
