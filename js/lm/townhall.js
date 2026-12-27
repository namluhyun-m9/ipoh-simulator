// Ipoh Town Hall and Old Post Office, matched to photos. Porch with gable and end pavilions towards the station (+z), post office at the back (-z).
// The ground is flat to about 0.2 m here. LIFT raises the house on its base, so the porch has steps; inside build() the ground lies near y=-.5.
const LIFT=.5;
import {Kit,mat,T,night} from './kit.js';import {lime,pane,weeds} from './old.js';import {abs,step,mix,float,vec3,smoothstep,positionLocal,normalLocal} from 'three/tsl';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const X=-.5,PI=Math.PI; // X = centre line of the town hall part
export const info={id:'townhall',name:'Ipoh Town Hall',cat:'civic',x:206.9,z:14.9,ry:-1.838,hide:10,clear:56,label:20,
  solid:[[X,5.5,36,63],[0,-38.3,43.6,24.8],[X,45.5,18.6,13.6],[X-17.3,41.2,6.2,8.4,-PI/4],[X+17.3,41.2,6.2,8.4,PI/4],[X-12.7,52,8.8,2.2],[X+12.7,52,8.8,2.2],[X-9.8,40.5,8,2],[X+9.8,40.5,8,2]],enter:[X,54.4]};
const G=6,U=11.5,TOP=12.8,F=.1,LOW=-1.3;
// deep shade of the porch, the open rooms beside it and the loggias of the post office (heights here include LIFT)
const DIM=['th',({x,y,z})=>{const a=abs(x.sub(X)).toVar(),q=(v,p,t)=>v.sub(p).div(t).clamp(0,1),I=c=>step(0,c),two=mix(q(y,2.2,4),q(y,8.6,3.4),step(6.4,y)).mul(.32).add(.68),
  porch=I(float(6.25).sub(a)).mul(I(z.sub(36.6))).mul(q(float(50).sub(z),0,9).pow(.5)).mul(.62),side=I(a.sub(6.25)).mul(I(float(17.5).sub(a))).mul(I(z.sub(36.6))).mul(q(float(40.25).sub(z),0,1.6)).mul(.5),f=float(62.5).sub(a).sub(z).mul(.7071),pav=I(a.sub(14)).mul(I(z.sub(36.6))).mul(q(f,.5,1.8)).mul(.5),
  w=abs(x),back=I(float(-46.7).sub(z)).mul(q(z,-50.05,1.6)).mul(I(float(17.6).sub(w))),flank=I(float(-26.6).sub(z)).mul(I(z.add(46.6))).mul(q(float(21.15).sub(w),0,1.6)).mul(I(w.sub(18.6)));return porch.max(side).max(pav).max(back.max(flank).mul(.5)).mul(two).mul(step(y,12.35)).oneMinus()}];
// floodlit in the evening like the station opposite: lamps at the foot of the walls and on the first floor, fading upwards; the front brighter than the long sides
const flood=(m,k)=>{if(!m.userData.lit){m.userData.lit=1;const{y,z}=positionLocal,up=float(1).sub(normalLocal.y.max(0)),out=smoothstep(8.5,-.5,y).pow(1.3).mul(.5).add(smoothstep(15.5,6.3,y).mul(step(6.3,y)).mul(.4)).add(.05);m.emissiveNode=m.colorNode.mul(vec3(1,.78,.52)).mul(out).mul(smoothstep(-32,38,z).mul(.6).add(.4)).mul(up).mul(night).mul(k)}return m};
const W=()=>flood(lime(0xf3f1ea,{age:.26,ledges:[6.4,12.9,14.15],foot:1,dim:DIM}),1),WR=()=>flood(lime(0xeae5d9,{age:.72,ledges:[6.4,12.9,14.15],foot:1.6,dim:DIM}),.8),TR=()=>flood(lime(0xf7f5ee,{age:.38,ledges:[6.45,13.35],dim:DIM}),1),WD=()=>mat.wood(0x4a3728),ST=()=>mat.stone(0x93604e),GL=()=>pane({hex:0x1b262b,tone:0xcfc9b8,share:.3,cell:3.1,storey:6,base:.8}),IR=()=>mat.flat(0x23221f,.5,.6),LEAF=()=>mat.flat(0x3d6328,.8),FLO=()=>mat.flat(0xc02a62,.7),AU=()=>mat.flat(0xb98f3a,.45,.7);
const PRE={}; // repeated parts are built once, then stamped
const pre=(k,key,x,y,z,ry,fn)=>{for(const[m,g]of PRE[key]??=(()=>{const q=new Kit();fn(q);return[...q.b].map(([m,l])=>[m,mergeGeometries(l)])})())k.add(m,g,x,y,z,ry)};
// many plain boxes [x,y,z,w,h,d] (y = foot) in one geometry
const Q=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].map(n=>{const u=n[1]?[1,0,0]:[n[2],0,-n[0]],v=n[1]?[0,0,-n[1]]:[0,1,0];return[n,[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].map(([a,b])=>n.map((c,i)=>(c+a*u[i]+b*v[i])/2))]});
const boxes=(k,m,L,back=1)=>{if(!L.length)return;const S=back?Q:Q.filter(q=>q[0][2]>=0),P=new Float32Array(L.length*S.length*18),N=new Float32Array(P.length);let i=0;for(const[x,y,z,w,h,d]of L)for(const[n,c]of S)for(const v of c){P[i]=x+v[0]*w;N[i++]=n[0];P[i]=y+h/2+v[1]*h;N[i++]=n[1];P[i]=z+v[2]*d;N[i++]=n[2]}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));k.add(m,g)};
// openings {x,y,w,h,r}: r = rise of the arch (r = w/2 is a half circle)
const arc=o=>{const r=o.r??o.w/2,R=(o.w*o.w/4+r*r)/(2*r);return{R,cy:o.y+o.h-R,sp:o.y+o.h-r,A:Math.asin(Math.min(1,o.w/2/R))}};
function wall(k,m,len,y0,y1,holes,th=.5){const v=(x,y)=>new T.Vector2(x,y),s=new T.Shape([v(-len/2,y0),v(len/2,y0),v(len/2,y1),v(-len/2,y1)]);for(const o of holes){const{R,cy,sp,A}=arc(o),p=new T.Path(),b=Math.max(y0+.001,o.y);p.moveTo(o.x-o.w/2,b);p.lineTo(o.x-o.w/2,sp);p.absarc(o.x,cy,R,PI/2+A,PI/2-A,true);p.lineTo(o.x+o.w/2,b);p.closePath();s.holes.push(p)}
  const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:6});g.translate(0,0,-th);k.add(m,g)}
// smooth white courses with thin dark joints, cut round the openings, and the wedge stones of each arch
const TH=.62;function courses(k,m,len,holes,y0,y1,skip=[]){const n=Math.round((y1-y0)/.6),c=(y1-y0)/n,O=[];for(let i=0;i<n;i++){const a=y0+i*c,mid=a+c/2,cut=skip.map(([x,w])=>[x-w/2,x+w/2]);for(const o of holes){if(mid<o.y)continue;const{R,cy,sp,A}=arc(o);let h=0;if(mid<sp)h=o.w/2;else{const q=(R+TH)**2-(mid-cy)**2;if(q>0)h=A>1.5?Math.sqrt(q):Math.min(Math.sqrt(q),(mid-cy)*Math.tan(A)+.05)}if(h>.04)cut.push([o.x-h,o.x+h])}
    cut.sort((p,q)=>p[0]-q[0]);let l=-len/2-.1;for(const[p,q]of[...cut,[len/2+.1,99]]){if(p-l>.06)O.push([(l+p)/2,a+.03,.05,p-l,c-.055,.1]);l=Math.max(l,q)}}boxes(k,m,O,0);
  for(const o of holes){const{R,cy,A}=arc(o),N=Math.max(5,Math.round(2*A*(R+.3)/.78)|1),w=2*A*(R+TH/2)/N-.035;for(let i=0;i<N;i++){const a=((i+.5)/N*2-1)*A,q=R+TH/2;k.add(m,new T.BoxGeometry(w,TH-.03,i==N>>1?.16:.1),o.x+Math.sin(a)*q,cy+Math.cos(a)*q,.05,0,0,-a)}}}
// white small-pane window filling an opening
const win=(k,o,z=-.3,g=.41)=>{const r=o.r??o.w/2;pre(k,'w'+[o.w,o.h,r,g],o.x,o.y,z,0,q=>{const{R,cy,sp,A}=arc({...o,y:0}),w=o.w/2,L=[],top=x=>cy+Math.sqrt(Math.max(0,R*R-x*x)),n=Math.max(4,Math.round(o.w/g)),c=o.w>2?Math.round(n/3):n/2;
    q.box(GL(),0,0,-.05,o.w,o.h,.03);for(let i=1;i<n;i++){const x=-w+i*o.w/n,b=o.w>2?(i==c||i==n-c):Math.abs(i-n/2)<.1;L.push([x,0,0,b?.09:.035,top(x),b?.1:.06])}
    for(let y=g*1.25;y<o.h-.15;y+=g*1.25){const h=y<sp?w:Math.sqrt(Math.max(0,R*R-(y-cy)**2));L.push([0,y-.017,0,2*h,.035,.06])}L.push([0,sp-.05,.01,o.w,.1,.12],[0,0,.01,o.w,.1,.12],[-w+.05,0,.01,.1,sp,.12],[w-.05,0,.01,.1,sp,.12]);boxes(q,TR(),L,0);
    const N=6;for(let i=0;i<N;i++){const a=((i+.5)/N*2-1)*A;q.add(TR(),new T.BoxGeometry(2*A*R/N+.02,.1,.12),Math.sin(a)*(R-.05),cy+Math.cos(a)*(R-.05),.01,0,0,-a)}q.box(TR(),0,-.16,.36,o.w+.4,.16,.34)})};
// round column without flutes
const col=(k,x,y,z,h,r=.31)=>pre(k,'c'+[h,r],x,y,z,0,q=>{q.box(TR(),0,0,0,r*2.6,.16,r*2.6);q.lathe(TR(),0,0,0,[[r*1.28,.16],[r*1.28,.27],[r*1.08,.36],[r,.48],[r*.98,h*.4],[r*.85,h-.52],[r*.98,h-.47],[r*.85,h-.4],[r*.86,h-.28],[r*1.18,h-.15]],12);q.box(TR(),0,h-.15,0,r*2.6,.15,r*2.6)});
const pillar=(k,x,y,z,h,w=.74)=>pre(k,'q'+[h,w],x,y,z,0,q=>boxes(q,TR(),[[0,0,0,w+.14,.18,w+.14],[0,.18,0,w+.06,.16,w+.06],[0,.34,0,w,h-.7,w],[0,h-.5,0,w+.08,.07,w+.08],[0,h-.36,0,w+.1,.16,w+.1],[0,h-.2,0,w+.2,.2,w+.2]]));
// coursed pier standing p in front of the wall
const pier=(k,m,x,w,p,y0,y1)=>pre(k,'p'+[m.id,w,p,y0,y1],x,0,0,0,q=>{const n=Math.round((y1-y0)/.6),c=(y1-y0)/n,L=[[0,y0,p/2,w-.08,y1-y0,p]];for(let i=0;i<n;i++)L.push([0,y0+i*c+.03,p/2+.05,w+.06,c-.055,p+.1]);boxes(q,m,L)});
// pierced parapet of crossed bars
const lattice=(k,x,y,z,len,h=.86)=>pre(k,'l'+[len.toFixed(2),h],x,y,z,0,q=>{const n=Math.max(1,Math.round(len/1)),w=len/n,b=h-.26,a=Math.atan2(b,w),l=Math.hypot(w,b);boxes(q,TR(),[[0,0,0,len,.13,.26],[0,h-.13,0,len,.13,.3]]);for(let i=0;i<n;i++)for(const s of[-1,1])q.add(TR(),new T.BoxGeometry(l,.1,.12),-len/2+(i+.5)*w,.13+b/2,0,0,0,s*a)});
const CORN=[[.1,0],[.1,.3],[.17,.33],[.17,.74],[.26,.8],[.26,.94],[.6,1.02],[.68,1.2],[.68,1.3]],BAND=[[.12,-.1],[.12,.06],[.26,.14],[.26,.3],[.12,.36]];
const teeth=(k,len,y,z)=>pre(k,'t'+len.toFixed(2),0,y,z,0,q=>{const n=Math.round(len/.6);boxes(q,TR(),Array.from({length:n},(_,i)=>[-len/2+(i+.5)*len/n,0,0,.22,.14,.26]),0)});
// band, entablature, pierced parapet. br = [[x,w,out]] places where they step forward over columns
function top(k,len,br=[],par=1){const m=TR();k.mould(m,0,G,0,len+.2,BAND);k.mould(m,0,U,0,len+.3,CORN);teeth(k,len,U+.8,.4);for(const[x,w,p]of br){k.box(m,x,U,p/2,w,1,p);k.mould(m,x,U,p,w,CORN);k.box(m,x,G-.1,p/2,w+.1,.46,p+.24);if(par)k.box(m,x,TOP,.08,w*.8,1.04,.7);if(par)k.box(m,x,TOP+1.04,.08,w*.8+.14,.12,.84)}
  if(par){const e=[[-len/2,0],...br.map(b=>[b[0],b[1]*.8]),[len/2,0]].sort((a,b)=>a[0]-b[0]);for(let i=1;i<e.length;i++){const a=e[i-1][0]+e[i-1][1]/2,b=e[i][0]-e[i][1]/2;if(b-a>.5)lattice(k,(a+b)/2,TOP,.05,b-a,.94)}}}
// one two-storey front facing +z: lo / up openings, glass = 1 lower, 2 upper, 3 both
function face(k,len,lo,up,{m=W(),glass=1,br=[],par=1,base=1,y0=LOW,sk=[]}={}){wall(k,m,len,y0,G,lo);wall(k,m,len,G,TOP,up);courses(k,m,len,lo,.3,G-.1,sk);courses(k,m,len,up,G+.36,U,sk);if(base)k.box(m,0,y0,.1,len+.2,.3-y0,.26);
  if(glass&1)for(const o of lo)win(k,o);for(const o of up)if(glass&2)win(k,o);else lattice(k,o.x,G+.36,-.2,o.w);top(k,len,br,par)}
// roof gable: chevron(s) with blocks under the eaves
const chev=(w,h,t)=>new T.Shape([[-w/2,0],[0,h],[w/2,0],[w/2-t*1.6,0],[0,h-t],[-w/2+t*1.6,0]].map(p=>new T.Vector2(...p)));
function gable(k,w,h,y,m=W()){const t=TR(),e=(s,d,z)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,z);k.add(t,g,0,y,0)};k.gable(m,0,y-.02,-.2,w-1,h-.45,.4);e(chev(w,h,.3),1.7,-.75);e(chev(w-.5,h-.24,.22),1.2,-.55);const a=Math.atan2(h,w/2),n=Math.round(w/1.15);for(const s of[-1,1])for(let i=0;i<n;i++){const u=(i+.7)/n;k.add(t,new T.BoxGeometry(.2,.17,.62),s*w/2*(1-u),y+h*u-.52/Math.cos(a)+.08,.42,0,0,-s*a)}
  for(const s of[-1,1])k.add(mat.flat(0x6d6a63,.95),new T.BoxGeometry(Math.hypot(w/2,h),.05,1.6),s*w/4,y+h/2+.04,.1,0,0,-s*a)}
const attic=(k,x,z,w,d,h=1.1,ry=0)=>k.at(x,TOP,z,ry,()=>{boxes(k,W(),[[0,0,0,w,h,d]]);boxes(k,TR(),[[0,h-.3,0,w+.12,.1,d+.12],[0,h,0,w+.26,.16,d+.26]])});
// scroll seen from the front, used under gables and on arch heads
const scroll=(k,x,y,z,w,h,d)=>pre(k,'s'+[w,h,d],x,y,z,0,q=>{const m=TR();boxes(q,m,[[0,h*.12,d/2,w*.86,h*.8,d*.7],[0,h*.9,d/2,w*1.15,h*.12,d*1.15],[-w*.22,h*.2,d*.86,w*.12,h*.6,d*.1],[w*.22,h*.2,d*.86,w*.12,h*.6,d*.1]]);q.add(m,new T.CylinderGeometry(d*.42,d*.42,w,12),0,h*.76,d*.62,0,0,PI/2);q.add(m,new T.CylinderGeometry(d*.3,d*.3,w*.9,12),0,h*.14,d*.42,0,0,PI/2)});
// end pavilion, front at z=0: fan window below, open room above, little gable
function pavilion(k,s){const L=5.6,D=6.3,h=U-G-.36,lo={x:0,y:1.15,w:3.1,h:3.4,r:1},up={x:0,y:G+.36,w:2.75,h:4.35,r:.85};
  face(k,L,[lo],[up],{par:0,br:[[-2.15,1.5,.5],[2.15,1.5,.5]],sk:[]});
  for(const q of[-1,1]){pier(k,W(),q*2.15,1.45,.4,LOW,G-.1);pillar(k,q*2.52,G+.36,.24,h);col(k,q*1.72,G+.36,.26,h);
    k.at(q*L/2,0,-D/2,q*PI/2,()=>{const a={x:-q*.55,y:1.15,w:2.7,h:3.4,r:.9},b={x:-q*.55,y:G+.36,w:2.75,h:4.35,r:.85};face(k,D,[a],[b],{br:[[q*2,1.45,.4],[-q*2.75,.8,.4]]});pier(k,W(),q*2,1.45,.32,LOW,G-.1);pier(k,W(),-q*2.75,.8,.32,LOW,G-.1);col(k,q*1.65,G+.36,.2,h);col(k,q*2.38,G+.36,.2,h);pillar(k,-q*2.78,G+.36,.2,h,.6)})}
  boxes(k,TR(),[[0,G-.1,-D/2-.4,L-.8,.35,D],[0,U-.05,-D/2-.4,L-.8,.2,D+.4]]);k.box(mat.flat(0x8d8a82,.95),0,TOP-.1,-D/2,L,.12,D);
  gable(k,L+1.7,2,TOP-.02);attic(k,0,-3.4,3.7,3.6,1.7);lampIn(k,0,U-.05,-3)}
const lampIn=(k,x,y,z)=>pre(k,'li',x,y,z,0,q=>{q.cyl(IR(),0,-.9,0,.02,.9,.02,5);q.add(mat.lamp(),new T.SphereGeometry(.2,10,7),0,-1,0)});
// carved round window in the main gable: pierced six-leaf tracery
function rose(k,x,y,z,r){const t=(R,a,b,c)=>k.add(TR(),new T.TorusGeometry(R,c,6,16),x+a,y+b,z+.05);k.add(mat.flat(0x8f8d86,.9),new T.CylinderGeometry(r,r,.04,24),x,y,z,0,PI/2);k.add(TR(),new T.TorusGeometry(r,.11,8,28),x,y,z+.06);t(r*.3,0,0,.07);for(let i=0;i<6;i++){const a=i*PI/3+PI/6;t(r*.3,Math.cos(a)*r*.6,Math.sin(a)*r*.6,.07)}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])k.box(TR(),x+a*r*1.08,y+b*r*1.08-.13,z+.05,.26,.26,.2)}
function porch(k){const L=13.6,D=9.8,h=U-G-.36,m=W(),lo=[-3.8,0,3.8].map((x,i)=>({x,y:F,w:i==1?3.5:2.15,h:i==1?4.9:4.75,r:i==1?1.1:.75})),up=lo.map((o,i)=>({...o,y:G+.36,w:i==1?3.7:2.25,h:i==1?4.3:4.2,r:i==1?1:.7}));
  face(k,L,lo,up,{glass:0,par:0,base:0,br:[[-5.85,2,.5],[-2.35,.9,.5],[2.35,.9,.5],[5.85,2,.5]]});
  for(const s of[-1,1]){pier(k,m,s*5.85,1.95,.42,LOW,G-.1);pier(k,m,s*2.35,.92,.42,LOW,G-.1);k.box(m,s*2.35,LOW,.25,1.1,.55-LOW,.75);k.box(m,s*5.85,LOW,.25,2.15,.55-LOW,.75);pillar(k,s*6.4,G+.36,.25,h,.8);col(k,s*5.42,G+.36,.27,h,.33);col(k,s*2.35,G+.36,.27,h,.33);
    k.at(s*L/2,0,-D/2,s*PI/2,()=>{const a={x:0,y:F,w:4.3,h:4.9,r:1.3},b={x:0,y:G+.36,w:4.4,h:4.3,r:1.15};face(k,D,[a],[b],{glass:0,base:0,br:[[-s*4.3,1.1,.4],[s*3.7,1.6,.4]]});pier(k,m,-s*4.05,1.6,.32,LOW,G-.1);pier(k,m,s*3.7,1.6,.32,LOW,G-.1);pillar(k,-s*4.45,G+.36,.2,h,.7);col(k,s*3.3,G+.36,.2,h);col(k,s*4.1,G+.36,.2,h)});
    // low side blocks with a rolled top
    k.at(s*8,0,-1.6,0,()=>{boxes(k,m,[[0,LOW,0,2.4,4.5-LOW,2],[0,LOW,0,2.6,.6-LOW,2.2]]);boxes(k,TR(),[[0,3.95,0,2.62,.1,2.22],[0,4.5,0,2.9,.2,2.5],[0,1.2,1.02,1.5,.09,.08],[0,3.5,1.02,1.5,.09,.08],[-.72,1.2,1.02,.09,2.39,.08],[.72,1.2,1.02,.09,2.39,.08],[0,1.35,.98,1.3,2.1,.08]]);
      const v=new T.Shape();v.moveTo(-1.2,0);v.lineTo(1.2,0);v.lineTo(1.2,.35);v.bezierCurveTo(.5,.35,-.3,.55,-1.2,1.35);v.closePath();const g=new T.ExtrudeGeometry(v,{depth:1.7,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.85);k.add(m,g,0,4.7,0,s<0?PI:0);k.add(TR(),new T.CylinderGeometry(.36,.36,1.9,16),s*.85,5.02,0,0,PI/2);for(const f of[.96,-.96])k.add(TR(),new T.TorusGeometry(.24,.05,6,14),s*.85,5.02,f)})}
  lo.forEach((o,i)=>scroll(k,o.x,o.y+o.h+.02,.05,.62,G-.2-o.y-o.h,.42));
  gable(k,L+2.2,4.05,TOP-.05);rose(k,0,TOP+1.55,.03,1.05);for(const s of[-1,1]){scroll(k,s*2.35,TOP+.02,0,.78,1.95,.7);attic(k,s*5.6,-2.4,2.6,2.6,1.5)}
  // letters on the frieze and the year over the middle arch
  k.add(mat.picture('thletters',2048,144,(c,w,H)=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,w,H);c.fillStyle='#141517';c.textAlign='center';c.textBaseline='middle';const p=w/9.8;c.font='900 112px Georgia,"Times New Roman",serif';for(const[t,x]of[['DEWAN',-3.9],['BANDARAN',0],['IPOH',3.9]])c.fillText(t,w/2+x*p,H*.54,x?1.75*p:3.35*p)}),new T.PlaneGeometry(9.8,.69),0,U+.37,.2);
  k.add(mat.picture('thyear',256,96,(c,w,H)=>{c.clearRect(0,0,w,H);c.fillStyle=c.strokeStyle='#141517';c.lineWidth=4;c.textAlign='center';c.textBaseline='middle';c.font='900 80px Georgia,serif';c.fillText('1914',w/2,H*.54);c.strokeText('1914',w/2,H*.54)},{alpha:1}),new T.PlaneGeometry(1.25,.47),0,U-.32,.18);
  // floors, ceilings, beams, lamps, steps
  const ft=ST();boxes(k,TR(),[[0,G-.35,-D/2-1.9,L-.9,.4,D+3.2],[0,U-.05,-D/2-1.9,L-.9,.2,D+3.2],...[-2.35,2.35].map(x=>[x,G-.75,-D/2,.5,.42,D-.6]),...[-2.35,2.35].map(x=>[x,U-.4,-D/2,.45,.37,D-.6]),[0,G-.75,-5,L-1,.42,.5],[0,U-.4,-5,L-1,.37,.45]]);
  k.box(ft,0,LOW,-D/2-1.75,L-.4,F-LOW,D+3.9);k.box(ft,0,G+.04,-D/2-1.9,L-1,.04,D+3);for(const x of[-3.8,0,3.8]){lampIn(k,x,U-.05,-6);lampIn(k,x,G-.35,-3)}for(const x of[-2.35,2.35])col(k,x,G+.08,-7.6,U-G-.13,.27);
  for(let i=0;i<6;i++)boxes(k,ST(),[[0,LOW,.95+i*.17,15.4,F-LOW-i*.15,.7+i*.34],[0,F-.05-i*.15,1.3+i*.34,15.44,.055,.06]])}
// lit entrance hall seen through the middle door
function foyer(k){const c=lime(0xe9dfc6,{age:.05,dim:DIM}),m=TR(),z=-6.5;k.box(ST(),0,F-.02,z/2-.2,12,.04,6.2);k.box(c,0,0,z,12,5.5,.2);for(const s of[-1,1]){k.box(c,s*5.6,0,z/2-.3,.2,5.5,5.8);col(k,s*1.7,F,-3.2,5,.24)}k.box(c,0,5.2,z/2,12,.2,6.6);for(let i=0;i<9;i++)k.box(WD(),0,F,z+.2+(8-i)*.28,2.4,.17*(i+1),.28);lampIn(k,0,4.9,-2);lampIn(k,0,5.1,-4.6)}
const door=(k,x,y,w,h)=>pre(k,'d'+[w,h],x,y,-.28,0,q=>{for(const s of[-1,1]){q.box(WD(),s*w/4,0,0,w/2-.02,h,.06);for(let i=0;i<3;i++){q.box(WD(),s*w/4,.15+i*h/3,.04,w/2-.22,h/3-.25,.04)}q.cyl(AU(),s*.1,h*.45,.07,.02,.22,.02,6)}});
// square tower bay on the long sides, front at z=0
function tower(k,m,w=5.6,p=.9){const y1=TOP+.7,lo={x:0,y:1.3,w:2.5,h:3.6},up={x:0,y:G+.75,w:3,h:4.7},t=TR();wall(k,m,w,LOW,G,[lo]);wall(k,m,w,G,y1,[up],1);courses(k,m,w,[lo],.3,G-.1);courses(k,m,w,[up],G+.36,y1);k.box(m,0,LOW,.1,w+.3,.3-LOW,.3);win(k,lo);win(k,{x:0,y:G+.8,w:2.96,h:4.6},-.95,.42);k.mould(t,0,G,0,w+.2,BAND);
  for(const s of[-1,1])k.at(s*w/2,0,-p/2-1,s*PI/2,()=>{const d=p+2;wall(k,m,d,LOW,y1,[],.3);courses(k,m,d,[],.3,G-.1);courses(k,m,d,[],G+.36,y1);k.mould(t,0,G,0,d+.1,BAND);eave(k,d+.1,y1)});eave(k,w,y1);
  k.box(m,0,y1,-1.6,w+1,.55,5);k.box(m,0,y1+.55,-1.6,w-1.2,.9,3);k.box(t,0,y1+1.45,-1.6,w-.9,.16,3.3);k.box(m,0,y1+1.61,-1.6,w-2.4,.35,2);for(const s of[-1,1])k.box(m,s*(w/2-.1),y1+.55,-.2,.8,.45,.9)}
const eave=(k,len,y)=>{k.mould(TR(),0,y,0,len+1.4,[[.12,-.3],[.12,0],[.2,.06],[.2,.3],[.78,.36],[.86,.55],[.86,.62]]);teeth(k,len+.8,y+.14,.44)};
const bush=(k,x,y,z,n,fl=1)=>pre(k,'b'+n+fl,x,y,z,0,q=>{const r=[.5,.72,1][n],N=[150,240,330][n],P=[[],[]],Z=[[],[]],o=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3(),V=new T.Vector3();let R=n*77+5;const rnd=()=>(R=(R*16807)%2147483647)/2147483647,
    lump=(a,b,c)=>r*(1+.16*Math.sin(a*5+n*2+b*3)*Math.cos(c*4+n)+.1*Math.sin(b*7+a*4)+.06*Math.sin(c*11+a*9)),core=new T.IcosahedronGeometry(1,2),cp=core.attributes.position;
  for(let i=0;i<cp.count;i++){V.fromBufferAttribute(cp,i).normalize();const f=lump(V.x,V.y,V.z)*.93;cp.setXYZ(i,V.x*f,r*.8+V.y*f*.85,V.z*f)}core.deleteAttribute('normal');core.computeVertexNormals();q.add(mat.flat(0x2f4f20,.95),core);
  for(let i=0;i<N;i++){const a=i*2.39996,h=1-1.75*(i+.5)/N,w=Math.sqrt(1-h*h);V.set(Math.cos(a)*w,h,Math.sin(a)*w);const e=lump(V.x,V.y,V.z)*(.95+rnd()*.08);o.set(V.x*e,r*.8+V.y*e*.85,V.z*e);d.copy(V);d.x+=(rnd()-.5)*.9;d.y+=rnd()*.7;d.z+=(rnd()-.5)*.9;d.normalize();u.set(-d.z,rnd()-.5,d.x).normalize();v.crossVectors(d,u);const f=fl&&rnd()<.3&&h>-.2?1:0,l=(f?.055:.075)+rnd()*.045,A=o.clone().addScaledVector(u,-l),B=o.clone().addScaledVector(v,-l*.6),C=o.clone().addScaledVector(u,l),E=o.clone().addScaledVector(v,l*.6);P[f].push(A,B,C,A,C,E);for(let j=0;j<6;j++)Z[f].push(d.x,d.y,d.z)}
  P.forEach((L,i)=>{if(!L.length)return;const g=new T.BufferGeometry().setFromPoints(L);g.setAttribute('normal',new T.Float32BufferAttribute(Z[i],3));q.add(i?FLO():LEAF(),g)})});
// post with three smoked globes on scrolled arms
const globes=(k,x,y,z,ry=0)=>pre(k,'g3',x,y,z,ry,q=>{const t=TR(),g=AU();q.lathe(t,0,0,0,[[.34,0],[.34,.18],[.24,.26],[.2,.6],[.26,.75],[.16,.95],[.11,1.1],[.085,3.1],[.12,3.2],[.07,3.35],[.06,3.95],[.13,4.05]],12);for(const h of[.26,.95,2,3.15])q.cyl(g,0,h,0,[.25,.18,.115,.135][[.26,.95,2,3.15].indexOf(h)],.06,undefined,12);
  const globe=(a,h)=>{q.lathe(mat.lamp(0xcfc4ae),a,h,0,[[.09,0],[.2,.1],[.25,.26],[.24,.42],[.2,.5]],14);q.lathe(IR(),a,h,0,[[.27,.48],[.26,.54],[.13,.64],[.04,.68],[.05,.76],[.001,.84]],12);q.cyl(IR(),a,h-.06,0,.1,.08,.12,10)};globe(0,4.12);for(const s of[-1,1]){globe(s*.62,3.62);q.add(t,new T.TorusGeometry(.2,.035,6,12,PI*1.5),s*.3,3.38,0,s<0?PI:0);q.add(t,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,3.2,0),new T.Vector3(s*.5,3.1,0),new T.Vector3(s*.62,3.58,0)),8,.04,6))}});
// tall white street lamp with a Perak-coloured banner
const banner=(k,x,y,z,s)=>k.at(x,y,z,0,()=>{const t=TR();k.cyl(t,0,0,0,.11,1.1,.09,10);k.cyl(t,0,1.1,0,.07,6.6,.05,10);for(const h of[.5,1.1,5.6])k.cyl(AU(),0,h,0,.12,.08,.12,10);k.add(t,new T.TorusGeometry(.5,.04,6,14,PI),-s*.5,7.7,0);k.lathe(IR(),-s,7.25,0,[[.34,0],[.3,.14],[.08,.34],[.04,.48]],14);k.lathe(mat.lamp(0xcfc4ae),-s,7.05,0,[[.02,0],[.2,.05],[.3,.2]],14);const m=mat.picture('thpk',96,256,(c,w,h)=>['#f2f0e8','#eebf1d','#15151a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(i*w/3,0,w/3+1,h)}));for(const f of[0,PI])k.add(m,new T.PlaneGeometry(.75,2.1),s*.5,4.3,0,f);for(const h of[3.25,5.36])k.cyl(IR(),s*.45,h,0,.015,.01,.015,4),k.box(IR(),s*.45,h,0,.9,.025,.025)});
// clay ridge and hip caps
function caps(k,x,y,z,w,d,h,over,ry){const m=mat.stone(0x7a4232);w+=2*over;d+=2*over;const a=w/2,b=d/2,q=a-b;k.at(x,y,z,ry,()=>{k.add(m,new T.CylinderGeometry(.17,.17,2*q,8),0,h+.03,0,0,0,PI/2);for(const i of[-1,1])for(const j of[-1,1])k.add(m,new T.TubeGeometry(new T.LineCurve3(new T.Vector3(i*a,.03,j*b),new T.Vector3(i*q,h+.03,0)),1,.16,7))})}
const pipe=(k,x,y,z,h)=>pre(k,$c(["pp",0],h),x,y,z,0,q=>{q.cyl(TR(),0,0,0,.055,h,.055,8);q.box(TR(),0,h-.3,0,.26,.3,.2);for(let i=.6;i<h;i+=1.8)q.box(TR(),0,i,0,.18,.06,.16)});
export function build(){const k=new Kit();k.X.setPosition(0,LIFT,0);const w=W(),wr=WR(),t=TR(),fl=mat.flat(0x8d8a82,.95),h=U-G-.36;
  k.at(X,0,0,0,()=>{
    k.at(0,0,50.5,0,()=>porch(k));
    for(const s of[-1,1]){k.at(s*19.3,0,43.2,s*PI/4,()=>pavilion(k,s));
      k.at(s*9.85,0,40.7,0,()=>{face(k,6.1,[{x:0,y:1.15,w:2.7,h:3.4,r:.9}],[{x:0,y:G+.36,w:2.75,h:4.35,r:.85}],{br:[[-2.3,1.4,.4],[2.3,1.4,.4]]});for(const q of[-1,1]){pier(k,w,q*2.3,1.45,.32,LOW,G-.1);col(k,q*1.95,G+.36,.2,h);col(k,q*2.68,G+.36,.2,h)}});
      boxes(k,t,[[s*11.8,G-.1,38.6,10.4,.35,4],[s*11.8,U-.05,38.6,10.4,.2,4]]);k.box(w,s*6.7,LOW,38.7,.3,G-LOW,4);k.box(fl,s*11.8,TOP-.1,38.6,10.4,.12,4);lampIn(k,s*9.8,U-.05,38.6);
      // hall side: tall blank panels between columns, slits for air low down
      k.at(s*17.1,0,24,s*PI/2,()=>{const n=6,b=26/n,P=[...Array(n+1)].map((_,i)=>-13+i*b);face(k,26,[],[],{br:P.slice(1,-1).map(x=>[x,.95,.45])});for(const x of P.slice(1,-1)){pier(k,w,x,.95,.42,LOW,G-.1);col(k,x,G+.36,.24,h,.33)}
        for(let i=0;i<n;i++){const x=P[i]+b/2;boxes(k,t,[[x-b/2+.75,.9,.14,.12,4.5,.14],[x+b/2-.75,.9,.14,.12,4.5,.14],[x,5.35,.14,b-1.4,.14,.16]]);boxes(k,IR(),[.95,1.55,2.15,2.75].map(y=>[x,y-.02,.1,b-1.8,.09,.04]));pre(k,'hv',x,U-1.35,.1,0,q=>{q.box(IR(),0,0,0,1.5,.7,.03);for(let j=0;j<6;j++)q.add(TR(),new T.BoxGeometry(1.5,.03,.1),0,.08+j*.115,.03,0,.6);boxes(q,TR(),[[0,-.1,.03,1.7,.1,.14],[0,.7,.03,1.7,.1,.14],[-.8,0,.03,.1,.7,.14],[.8,0,.03,.1,.7,.14]])})}});
      k.at(s*18,0,8.2,s*PI/2,()=>tower(k,w));k.at(s*18,0,-23.2,s*PI/2,()=>tower(k,wr));
      // lower office part between the towers: eight narrow arched windows, one door
      k.at(s*17.1,0,-7.5,s*PI/2,()=>{const B=[...Array(8)].map((_,i)=>(i-3.5)*3.15),d=s>0?5:2;face(k,25.8,B.map((x,i)=>i==d?{x,y:.2,w:1.9,h:4.6}:{x,y:1.15,w:1.55,h:3.7}),B.map(x=>({x,y:G+.95,w:1.5,h:3.6})),{glass:3,br:[-12.6,-6.3,0,6.3,12.6].map(x=>[x,.7,.12])});for(const x of[-6.3,0,6.3])pipe(k,x,.2,.24,U);boxes(k,ST(),[[B[d],LOW,.7,2.8,.05-LOW,1.2],[B[d],LOW,1.3,3.2,-.12-LOW,1],[B[d],LOW,1.65,3.6,-.29-LOW,1]])});
      globes(k,s*17.1,-.62,52.4);globes(k,s*24.2,-.62,38,PI/2);globes(k,s*24.2,-.52,4,PI/2);banner(k,s*14.6,-.62,54.3,s);
      // white flower walls beside the steps
      boxes(k,w,[[s*12.35,LOW,53,8.6,.45-LOW,.35],[s*12.35,LOW,51.3,8.6,.3-LOW,.3],[s*16.6,LOW,52.1,.35,.45-LOW,2],[s*8.1,LOW,52.1,.35,.45-LOW,2]]);boxes(k,t,[[s*12.35,.45,53,8.9,.12,.52],[s*12.35,-.45,53.19,8.7,.06,.05],[s*12.35,0,53.19,8.7,.06,.05]]);for(const x of[8.1,16.6]){k.box(w,s*x,LOW,53,.8,.75-LOW,.8);k.box(t,s*x,.75,53,1,.1,1);k.add(t,new T.ConeGeometry(.62,.32,4),s*x,1.01,53,PI/4)}k.box(mat.flat(0x3a2c20,.95),s*12.35,LOW,52.1,8.2,.32-LOW,1.5);
      [[9.2,0],[10.3,1],[11.6,0],[12.8,2],[14.3,1],[15.6,0]].forEach(([x,n],i)=>bush(k,s*x,.3,52.1+(i%2?.12:-.1),n,i!=3||s<0?1:1));
      for(const[z,n]of[[32,1],[28,2],[3,2],[-2,1],[-13,2]])bush(k,s*(19.6+(z&1)*.5),-.5,z,n,z%2);
      // iron rail and gate posts at the drive
      k.box(IR(),s*24,-.9,43.6,.22,2,.22);k.rail(IR(),s*27,-.75,43.6,5.8,1.35,0,.16);k.box(w,s*29.8,-1.2,43.6,.5,2.2,.5)}
    // wall at the back of the porch and loggia
    k.at(0,0,36.7,0,()=>{const a=[-3.8,0,3.8].map(x=>({x,y:F,w:2.1,h:4.1,r:.8})),b=[-14.2,-9.9,-3.8,0,3.8,9.9,14.2].map(x=>({x,y:G+.1,w:1.7,h:3.6}));wall(k,w,34.2,LOW,G,a);wall(k,w,34.2,G,TOP,b);for(const o of a)if(o.x){win(k,{...o,y:o.y+2.7,h:1.4});door(k,o.x,o.y,2.1,2.7)}for(const o of b){win(k,{...o,y:o.y+2.2,h:1.4});door(k,o.x,o.y,1.7,2.2)}
      for(const o of[...a,...b])boxes(k,t,[[o.x-o.w/2-.13,o.y,.04,.2,o.h-(o.r??o.w/2),.12],[o.x+o.w/2+.13,o.y,.04,.2,o.h-(o.r??o.w/2),.12]]);foyer(k)});
    k.box(IR(),19.2,1.6,46.3,1.1,.8,.05,PI/4);
    // kerb in black and white with red brick outside it
    for(let i=0;i<44;i++)k.box(i%2?IR():t,(i-21.5)*.9,-1.2,55.2,.88,.72,.28);k.box(ST(),0,-1.3,53.9,39.6,.72,2.4);k.box(mat.brick(0x6e4c42,0x6b5f56),0,-1.3,56.2,39.6,.66,1.8);
    // ferns in the corners of the ledges
    for(const[x,y,z,n]of[[-6.9,G+.4,50.7,1],[6.7,G+.4,50.75,2],[-12.6,G+.4,41,3],[13.1,TOP+.02,41.2,5],[-8.2,TOP+.06,50.9,6],[17.7,G+.4,30.2,4]])weeds(k,x,y,z,1.35,n);
    // roofs
    const r=mat.tile(0x7d4030);k.box(fl,0,TOP-.12,5.3,33.6,.12,63);k.hip(r,0,TOP-.05,9,52,24,4.2,.3,PI/2);caps(k,0,TOP-.05,9,52,24,4.2,.3,PI/2)});
  // post office at the back: arches between columns, cut corners with a little gable
  const bays=(k,len,n,door)=>{const b=len/n,B=[...Array(n)].map((_,i)=>(i-(n-1)/2)*b);face(k,len,B.map((x,i)=>i==door?{x,y:.15,w:2.7,h:4.7,r:1}:{x,y:1.1,w:2.4,h:3.4,r:.8}),B.map(x=>({x,y:G+.36,w:2.9,h:4.3,r:.9})),{m:wr,br:[...Array(n-1)].map((_,i)=>[B[i]+b/2,.95,.4])});for(let i=0;i<n-1;i++){pier(k,wr,B[i]+b/2,.95,.36,LOW,G-.1);col(k,B[i]+b/2,G+.36,.22,h,.32)}
    k.at(0,0,-2.6,0,()=>{const o=B.map(x=>({x,y:G+.8,w:1.8,h:3.4}));wall(k,wr,len,G,U,o,.3);for(const q of o)win(k,q,-.15,.6)});boxes(k,t,[[0,G-.1,-1.5,len,.35,2.4],[0,U-.05,-1.5,len,.2,2.4]])};
  k.at(0,0,-50.5,PI,()=>{bays(k,35.4,7,3);boxes(k,ST(),[[0,LOW,.9,4.4,.05-LOW,1.4],[0,LOW,1.4,4.8,-.12-LOW,1.2],[0,LOW,1.75,5.2,-.29-LOW,1.2]]);attic(k,0,-1.2,5,1.6,1.7);boxes(k,wr,[[0,TOP+1.7,-1.2,3,.5,1.2]])});
  for(const s of[-1,1]){k.at(s*21.6,0,-36.4,s*PI/2,()=>bays(k,20.4,4,-1));k.at(s*19.4,0,-26.2,0,()=>face(k,4.5,[{x:s*.4,y:1.15,w:1.55,h:3.7}],[{x:s*.4,y:G+.95,w:1.5,h:3.6}],{m:wr,glass:3}));
    k.at(s*19.75,0,-48.65,s*PI*.75,()=>{face(k,5.7,[{x:0,y:.15,w:2.7,h:4.7,r:1}],[{x:0,y:G+.36,w:2.75,h:4.35,r:.85}],{m:wr,par:0,br:[[-2.15,1.5,.5],[2.15,1.5,.5]]});for(const q of[-1,1]){pier(k,wr,q*2.15,1.45,.4,LOW,G-.1);col(k,q*2.5,G+.36,.26,h);col(k,q*1.72,G+.36,.26,h)}gable(k,7.2,2,TOP-.02,wr);attic(k,0,-2,4,2,1.6);k.at(0,0,-3,0,()=>{const o={x:0,y:G+.4,w:2,h:3.7};wall(k,wr,7,G,U,[o],.3);win(k,o,-.15,.6)});boxes(k,t,[[0,G-.1,-1.6,5.4,.35,2.8],[0,U-.05,-1.6,5.4,.2,2.8]]);boxes(k,ST(),[[0,LOW,.9,3.6,.05-LOW,1.2],[0,LOW,1.25,4,-.12-LOW,1.2],[0,LOW,1.6,4.4,-.29-LOW,1.2]])})}
  k.box(fl,0,TOP-.12,-37,42.6,.12,21);k.box(fl,0,TOP-.12,-48.6,35.6,.12,3.4);const r=mat.tile(0x7d4030);k.hip(r,0,TOP-.05,-37.5,34,17,3.4,.3);caps(k,0,TOP-.05,-37.5,34,17,3.4,.3,0);
  return k.done()}
export function far(){const k=new Kit();k.X.setPosition(0,LIFT,0);const w=W(),r=mat.tile(0x7d4030),g=GL(),q=(x,y,a,b)=>k.add(g,new T.PlaneGeometry(a,b),x,y,.08);
  k.box(w,X,LOW,5.3,34.2,TOP+.8-LOW,63).box(w,0,LOW,-37.5,43.4,TOP+.8-LOW,22.6).box(w,0,LOW,-49.4,36,TOP+.8-LOW,2.4);
  for(const s of[-1,1]){k.at(X+s*19.3,0,43.2,s*PI/4,()=>{k.box(w,0,LOW,-3.2,5.7,TOP-LOW,6.4).gable(w,0,TOP,-1,7.3,2,3.4);q(0,2.8,3,3.3);q(0,8.5,2.7,4.1)});k.at(X+s*9.85,0,40.7,0,()=>{k.box(w,0,LOW,-2.5,6.2,TOP+.8-LOW,5);q(0,2.8,2.7,3.3);q(0,8.5,2.7,4.1)});
    for(const z of[8.2,-23.2])k.at(X+s*18,0,z,s*PI/2,()=>{k.box(w,0,LOW,-1.5,5.6,TOP+1.5-LOW,3).box(w,0,TOP+1,-1.6,4.4,1.5,3);q(0,3.1,2.4,3.5);q(0,9.1,2.8,4.5)});
    k.at(X+s*17.1,0,-7.5,s*PI/2,()=>{for(let i=0;i<8;i++){q((i-3.5)*3.15,3,1.5,3.6);q((i-3.5)*3.15,8.7,1.5,3.5)}});k.at(s*21.7,0,-36.4,s*PI/2,()=>{for(let i=0;i<4;i++){q((i-1.5)*5.1,2.8,2.4,3.3);q((i-1.5)*5.1,8.5,2.8,4.1)}})}
  k.at(0,0,-50.6,PI,()=>{for(let i=0;i<7;i++){q((i-3)*5.05,2.8,2.4,3.3);q((i-3)*5.05,8.5,2.8,4.1)}});
  k.at(X,0,50.5,0,()=>{k.box(w,0,LOW,-5,13.7,TOP-LOW,10).gable(w,0,TOP,-1,15.6,4,4);for(const[x,a]of[[-3.8,2.2],[0,3.5],[3.8,2.2]]){q(x,2.5,a,4.8);q(x,8.5,a,4.1)}for(const s of[-1,1])k.at(s*6.85,0,-4.9,s*PI/2,()=>{q(0,2.5,4.3,4.8);q(0,8.5,4.4,4.2)})});
  k.hip(r,X,TOP-.05,9,52,24,4.2,.3,PI/2);return k.done(false)}
