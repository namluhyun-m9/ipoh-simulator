// Tools for the things to do inside Ipoh Parade: shapes, signs, free places on the floor, people who walk by themselves, things in the hands, lines and small games.
import * as T from 'three';import {stepY,escAt} from '../mallmove.js';
import {attribute,texture,uv,vec3,smoothstep,float} from 'three/tsl';
const {PI,sin,cos,hypot,atan2,min,max,abs,floor,round,sign,random}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
export const K={api:null,m:null,props:[],actors:[],arms:[],keys:{},timers:[]},rnd=(a,b)=>a+random()*(b-a),some=(L,n=1)=>[...L].sort(()=>random()-.5).slice(0,n);
const bag={};export const pick=(L,k)=>{if(L.length<2)return L[0];const q=bag[k??L[0]]??=[],R=L.filter(x=>!q.includes(x)),v=(R.length?R:L)[random()*(R.length||L.length)|0];q.push(v);while(q.length>L.length*.6)q.shift();return v}; // not again before more than half of the others had their turn
export const wrap=a=>atan2(sin(a),cos(a)),ease=k=>k*k*(3-2*k);
const S=()=>K.api.S;export const mem=()=>(S().more.parade_play??={});

// ---------- shapes: everything of one thing goes into three pieces (solid, lit, glass) and one soft shadow ----------
const C8=new T.Color(),lin=c=>(C8.set(c),[C8.r,C8.g,C8.b]);
class Out{constructor(){this.p=[];this.n=[];this.c=[];this.q=[];this.u=[];this.i=[]}
  mesh(m){if(!this.i.length)return null;const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('col',this.c,3);A('rm',this.q,2);A('uv',this.u,2);g.setIndex(this.i);g.computeBoundingSphere();const o=new T.Mesh(g,m);o.matrixAutoUpdate=true;return o}}
let MAT=null;const mats=()=>{if(MAT)return MAT;const at=atlas();
  const s=new T.MeshStandardNodeMaterial();s.colorNode=attribute('col','vec3');s.roughnessNode=attribute('rm','vec2').x;s.metalnessNode=attribute('rm','vec2').y;s.envMapIntensity=.9;
  const l=new T.MeshBasicNodeMaterial();l.colorNode=texture(at.t,uv()).rgb.mul(attribute('col','vec3'));
  const g=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:.06,metalness:0,side:T.DoubleSide});g.colorNode=attribute('col','vec3');g.opacityNode=attribute('rm','vec2').x;
  const d=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});d.colorNode=vec3(0);const e=uv().sub(.5).abs().mul(2);d.opacityNode=smoothstep(1,.55,e.x).mul(smoothstep(1,.55,e.y)).mul(.42);
  return MAT={s,l,g,d}};
// all signs, papers and screens on one sheet
let AT=null;const atlas=()=>AT??=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,16,16);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{c,x,t,X:20,Y:0,H:0,r:new Map()}})();
export function paint(key,w,h,f){const a=atlas();let r=a.r.get(key);if(!r){if(a.X+w+4>1024){a.X=0;a.Y+=a.H+4;a.H=0}if(a.Y+h>1024){console.warn('parade sheet full',key);return[.004,.996,.006,.994]}r={x:a.X,y:a.Y,w,h};a.X+=w+4;a.H=max(a.H,h);a.r.set(key,r);r.f=null}
  if(f&&r.f!==f){r.f=f;const x=a.x;x.save();x.beginPath();x.rect(r.x,r.y,w,h);x.clip();x.translate(r.x,r.y);f(x,w,h);x.restore();a.t.needsUpdate=true}
  return[(r.x+1)/1024,1-(r.y+h-1)/1024,(r.x+w-1)/1024,1-(r.y+1)/1024]}
const FONT="'Red Hat Display','Noto Sans','Noto Sans CJK SC',system-ui,sans-serif";
export const words=(x,t,cx,cy,w,s,c,b=700)=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font= $t`${b} ${s}px ${FONT}`;const l=x.measureText(t).width;if(l>w)x.font= $t`${b} ${s*w/l}px ${FONT}`;x.fillText(t,cx,cy)};
export const sign_=(t,o={})=>{const{w=256,h=64,bg='#8c1d18',fg='#fff4dc',sub,edge}=o;return paint('s:'+t+w+h+bg,w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(edge){x.strokeStyle=edge;x.lineWidth=h*.05;x.strokeRect(h*.05,h*.05,w-h*.1,h-h*.1)}words(x,t,w/2,sub?h*.38:h*.53,w*.9,h*(sub?.42:.58),fg);if(sub)words(x,sub,w/2,h*.75,w*.88,h*.24,fg,500)})};
const M4=new T.Matrix4(),M5=new T.Matrix4(),E3=new T.Euler(),Q4=new T.Quaternion(),ONE=V(1,1,1),P3=V(),N3=V(),NM=new T.Matrix3();
export class Build{constructor(){this.s=new Out;this.l=new Out;this.g=new Out;this.d=new Out;this.M=new T.Matrix4;this.r=.55;this.m=0}
  mat(r,m=0){this.r=r;this.m=m;return this}
  at(x,y,z,ry,f,rx=0,rz=0,k=1){const w=this.M;this.M=w.clone().multiply(M4.compose(V(x,y,z),Q4.setFromEuler(E3.set(rx,ry,rz,'YXZ')),V(k,k,k)));f(this);this.M=w;return this}
  v(o,x,y,z,nx,ny,nz,c,u=.006,v=.994){P3.set(x,y,z).applyMatrix4(this.M);N3.set(nx,ny,nz).applyMatrix3(NM.getNormalMatrix(this.M)).normalize();o.p.push(P3.x,P3.y,P3.z);o.n.push(N3.x,N3.y,N3.z);o.c.push(...c);o.q.push(this.r,this.m);o.u.push(u,v);return o.p.length/3-1}
  face(o,a){const p=o.p,g=(i,k)=>p[i*3+k],[A,B,C]=a,ux=g(B,0)-g(A,0),uy=g(B,1)-g(A,1),uz=g(B,2)-g(A,2),vx=g(C,0)-g(A,0),vy=g(C,1)-g(A,1),vz=g(C,2)-g(A,2),nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,q=o.n,k=nx*(q[A*3]+q[C*3])+ny*(q[A*3+1]+q[C*3+1])+nz*(q[A*3+2]+q[C*3+2]);if(k<0)a=[...a].reverse();for(let i=2;i<a.length;i++)o.i.push(a[0],a[i-1],a[i])}
  // box with soft edges, y = underside
  box(c,x,y,z,w,h,d,r=.012,o=this.s){c=lin(c);const a=w/2,b=h/2,e=d/2;r=min(r,a*.6,b*.6,e*.6);y+=b;const X={},Y={},Z={},S2=[-1,1];for(const i of S2)for(const j of S2)for(const k of S2){const t=''+i+j+k;X[t]=this.v(o,x+i*a,y+j*(b-r),z+k*(e-r),i,0,0,c);Y[t]=this.v(o,x+i*(a-r),y+j*b,z+k*(e-r),0,j,0,c);Z[t]=this.v(o,x+i*(a-r),y+j*(b-r),z+k*e,0,0,k,c)}
    const f=L=>this.face(o,L);for(const i of S2){f(['-1-1','-11','11','1-1'].map(t=>X[i+t]));f(['-1,-1','-1,1','1,1','1,-1'].map(t=>{const[p,q]=t.split(',');return Y[p+i+q]}));f(['-1-1','-11','11','1-1'].map(t=>Z[t+i]));for(const j of S2){f([X[''+i+j+-1],X[''+i+j+1],Y[''+i+j+1],Y[''+i+j+-1]]);f([X[''+i+-1+j],X[''+i+1+j],Z[''+i+1+j],Z[''+i+-1+j]]);f([Y[''+-1+i+j],Y[''+1+i+j],Z[''+1+i+j],Z[''+-1+i+j]]);for(const k of S2)f([X[''+i+j+k],Y[''+i+j+k],Z[''+i+j+k]])}}return this}
  lathe(c,x,y,z,P,n=18,o=this.s){c=lin(c);for(let i=1;i<P.length;i++){const[r0,y0]=P[i-1],[r1,y1]=P[i],l=hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/l,ny=-(r1-r0)/l,R=[];for(let j=0;j<=n;j++){const a=j/n*2*PI,s=sin(a),k=cos(a);R.push([this.v(o,x+s*r0,y+y0,z+k*r0,s*nr,ny,k*nr,c),this.v(o,x+s*r1,y+y1,z+k*r1,s*nr,ny,k*nr,c)])}for(let j=0;j<n;j++){const[a,b]=R[j],[d,e]=R[j+1];if(r0>1e-4)o.i.push(a,d,b);if(r1>1e-4)o.i.push(d,e,b)}}return this}
  cyl(c,x,y,z,r,h,n=16,r1=r){return this.lathe(c,x,y,z,[[0,0],[r,0],[r1,h],[0,h]],n)}
  ball(c,x,y,z,r,sy=1,sz=1,n=12,o=this.s){c=lin(c);const m=max(5,n*.6|0),R=[];for(let i=0;i<=m;i++){const t=i/m*PI,q=[];for(let j=0;j<=n;j++){const a=j/n*2*PI,X=sin(t)*sin(a),Y=cos(t),Z=sin(t)*cos(a);q.push(this.v(o,x+X*r,y+Y*r*sy,z+Z*r*sz,X,Y/sy,Z/sz,c))}R.push(q)}for(let i=0;i<m;i++)for(let j=0;j<n;j++)this.face(o,[R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]].filter((v,k,L)=>!(i==0&&k==3)));return this}
  tube(c,P,r,n=7,o=this.s){c=lin(c);let R0=null;P=P.map(p=>V(...p));P.forEach((p,i)=>{const t=(P[i+1]||p).clone().sub(P[i-1]||p).normalize(),a=V(0,1,0).cross(t);if(a.length()<.01)a.set(1,0,0);a.normalize();const b=t.clone().cross(a),R=[];for(let j=0;j<=n;j++){const q=j/n*2*PI,d=a.clone().multiplyScalar(cos(q)).addScaledVector(b,sin(q));R.push(this.v(o,p.x+d.x*r,p.y+d.y*r,p.z+d.z*r,d.x,d.y,d.z,c))}if(R0)for(let j=0;j<n;j++)this.face(o,[R0[j],R0[j+1],R[j+1],R[j]]);R0=R});return this}
  // a lit picture facing +z, middle at y; lamp = a glowing box; pane = glass
  pic(r,x,y,z,w,h,c=0xffffff){c=lin(c);const o=this.l,a=[[-w/2,-h/2,r[0],r[1]],[w/2,-h/2,r[2],r[1]],[w/2,h/2,r[2],r[3]],[-w/2,h/2,r[0],r[3]]].map(p=>this.v(o,x+p[0],y+p[1],z,0,0,1,c,p[2],p[3]));o.i.push(a[0],a[1],a[2],a[0],a[2],a[3]);return this}
  lamp(c,x,y,z,w,h,d){return this.box(c,x,y,z,w,h,d,.004,this.l)}
  pane(c,x,y,z,w,h,op=.13){const r=this.r;this.r=op;c=lin(c);const o=this.g,a=[[-1,0],[1,0],[1,1],[-1,1]].map(p=>this.v(o,x+p[0]*w/2,y+p[1]*h,z,0,0,1,c));o.i.push(a[0],a[1],a[2],a[0],a[2],a[3]);this.r=r;return this}
  shade(x,z,w,d){const o=this.d,a=[[-1,1],[1,1],[1,-1],[-1,-1]].map(p=>this.v(o,x+p[0]*w*.62,.006,z+p[1]*d*.62,0,1,0,[0,0,0],p[0]/2+.5,p[1]/2+.5));o.i.push(a[0],a[1],a[2],a[0],a[2],a[3]);return this}
  done(){const G=new T.Group(),m=mats();for(const[k,q]of[['s',2],['l',2],['g',4],['d',1]]){const o=this[k].mesh(m[k]);if(o){if(k=='g')o.renderOrder=4;if(k=='d')o.renderOrder=1.5;if(k!='d')o.layers.enable(1);o.castShadow=o.receiveShadow=false;G.add(o)}}return G}}
export const shape=f=>{const b=new Build();f(b);return b.done()};
export const free=o=>{o.removeFromParent();o.traverse(q=>q.geometry?.dispose())};

// ---------- where there is room on the floor ----------
const G_=.35;let cell=[];
const hole=(k,x,z)=>k>0&&k<5&&K.m.camRoom({x,y:K.m.LV[k]+.6,z},{x:0,y:-1,z:0},1.2)>=1.15;
export const open=(k,x,z,r=.3)=>{const c=cell[k]??=new Map(),i=round(x/G_),j=round(z/G_),q=i*10000+j+(r>.4?.5:0);let v=c.get(q);if(v===undefined){const m=K.m,was=m.o,o={x:i*G_,z:j*G_,k,h:m.LV[k]};m.collide(o,r);m.o=was;v=!o.on&&!escAt(m.ESC,k,o.x,o.z,.1)&&o.k==k&&hypot(o.x-i*G_,o.z-j*G_)<.02&&!hole(k,o.x,o.z);c.set(q,v)}return v};
const wayD=(k,x,z)=>{const p=K.m.ways[k]?.p||[];let d=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=b[0]-a[0],w=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*w)/(u*u+w*w||1)));d=min(d,hypot(x-a[0]-u*t,z-a[1]-w*t))}return d};
// a free rectangle w x d with room in front (the front looks along +z of the answer). wall: rather with the back to something
// hint: [x,z,ry] found before; taken at once when it is still free (the search takes up to 200 ms)
const fits=(k,x,z,r,w,d,front)=>{const s=sin(r),c=cos(r);for(let a=-w/2;a<=w/2+.01;a+=min(G_,w/2))for(let b=-d/2;b<=d/2+front;b+=G_)if(!open(k,x+a*c+b*s,z-a*s+b*c))return false;return true};
export function spot(k,p,w,d,{R=9,front=1.1,wall=true,way=.75,ok,hint}={}){if(hint&&fits(k,...hint,w,d,front))return{x:hint[0],z:hint[1],ry:hint[2],k,back:1};const A=(K.m.allActs[k]||[]).filter(a=>hypot(a.x-p.x,a.z-p.z)<R+4&&a.type!='sit');let best=null,bs=1e9;
  for(let i=-floor(R/G_);i<=R/G_;i++)for(let j=-floor(R/G_);j<=R/G_;j++){const x=(round(p.x/G_)+i)*G_,z=(round(p.z/G_)+j)*G_,q=hypot(x-p.x,z-p.z);if(q>R||q>bs+3||!open(k,x,z)||ok&&!ok(x,z))continue;if(wayD(k,x,z)<way+min(w,d)/2)continue;if(A.some(a=>hypot(a.x-x,a.z-z)<max(w,d)/2+.8))continue;
    for(const r of[0,PI/2,PI,-PI/2]){const s=sin(r),c=cos(r),W=(a,b)=>[x+a*c+b*s,z-a*s+b*c];let good=true;for(let a=-w/2;good&&a<=w/2+.01;a+=min(G_,w/2))for(let b=-d/2;b<=d/2+front;b+=G_){const[X,Z]=W(a,b);if(!open(k,X,Z)){good=false;break}}if(!good)continue;let back=0;if(wall)for(const a of[-w/3,0,w/3]){const[X,Z]=W(a,-d/2-.42);if(!open(k,X,Z)&&!hole(k,X,Z))back++}const[fx,fz]=W(0,d/2+front),sc=q-back*1.6+(wayD(k,fx,fz)>wayD(k,x,z)?2.5:0);if(sc<bs){bs=sc;best={x,z,ry:r,k,back}}}}
  return best}
export const near_=(k,x,z,R=4)=>{if(open(k,x,z))return{x,z};let b=null,m=1e9;for(let i=-R/G_|0;i<=R/G_;i++)for(let j=-R/G_|0;j<=R/G_;j++){const X=x+i*G_,Z=z+j*G_,d=hypot(X-x,Z-z);if(d<m&&open(k,X,Z)){m=d;b={x:X,z:Z}}}return b||{x,z}};
const line=(k,a,b)=>{const l=hypot(b.x-a.x,b.z-a.z);for(let s=.2;s<l;s+=.22)if(!open(k,a.x+(b.x-a.x)*s/l,a.z+(b.z-a.z)*s/l))return false;return true};
// the way round shops, plants and holes
export function route(k,a,b){a=near_(k,a.x,a.z);const e=near_(k,b.x,b.z);if(line(k,a,e))return[e,b];const g=.7,I=v=>round(v/g),s=[I(a.x),I(a.z)],t=[I(e.x),I(e.z)],key=(i,j)=>i*10000+j,H=[],cost=new Map([[key(...s),0]]),from=new Map();const push=n=>{H.push(n);let i=H.length-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(H[c+1]&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
  push([0,...s]);let n=0,end=null;while(H.length&&++n<9000){const[,i,j]=pop();if(abs(i-t[0])<2&&abs(j-t[1])<2){end=[i,j];break}const c=cost.get(key(i,j));for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const x=i+u,y=j+v;if(!open(k,x*g,y*g)||!open(k,(i+u/2)*g,(j+v/2)*g))continue;const d=c+hypot(u,v)*(wayD(k,x*g,y*g)<1.4?1:1.25),q=key(x,y);if(d<(cost.get(q)??1e9)){cost.set(q,d);from.set(q,[i,j]);push([d+hypot(x-t[0],y-t[1]),x,y])}}}
  if(!end)return[e,b];const P=[e];for(let q=end;q;q=from.get(key(...q)))P.unshift({x:q[0]*g,z:q[1]*g});P[0]=a;const O=[a];for(let i=0;i<P.length-1;){let j=min(P.length-1,i+14);while(j>i+1&&!line(k,P[i],P[j]))j--;O.push(P[j]);i=j}O.shift();O.push(b);return O}

// puts a thing on a floor; boxes = [[x,z,w,d,tall]] in its own frame
export function place(p,f,boxes=[]){const g=shape(f),m=K.m,k=p.k,s=sin(p.ry),c=cos(p.ry);g.position.set(p.x,m.LV[k]+(p.y||0),p.z);g.rotation.y=p.ry;m.scene.add(g);let undo;if(boxes.length){undo=m.addSolid(k,boxes.map(([x,z,w,d,t=0])=>[p.x+x*c+z*s,p.z-x*s+z*c,w,d,p.ry,t]));cell[k]=null}const pr={g,k,x:p.x,z:p.z};K.props.push(pr);g.visible=false;if(!K.warm){K.warm=1;try{K.api.post.warm?.(m.scene,[g])}catch{}}
  return{...p,g,clear(){free(g);undo?.();cell[k]=null;const i=K.props.indexOf(pr);if(i>=0)K.props.splice(i,1)},to:(x,z,y=0)=>V(p.x+x*c+z*s,m.LV[k]+y,p.z-x*s+z*c)}}
export const act=(k,x,z,r,label,run,o={})=>{const a={k,x,z,r,type:'pp',label,run,...o};K.m.allActs[k].push(a);return a};
export const unact=a=>{const L=K.m?.allActs[a.k],i=L?L.indexOf(a):-1;if(i>=0)L.splice(i,1)};

// ---------- arms: the hand goes to a point and comes back ----------
const A=V(),B=V(),D=V(),Q=new T.Quaternion(),R=new T.Quaternion();
const turn=(b,d,to)=>{b.getWorldPosition(A);d.getWorldPosition(B);Q.setFromUnitVectors(B.sub(A).normalize(),D.copy(to).sub(A).normalize());b.parent.getWorldQuaternion(R);b.quaternion.premultiply(R.clone().invert().multiply(Q).multiply(R));b.updateMatrixWorld(true)};
export function reach(P,s,g){const[u,f,h]=['UpperArm','Forearm','Hand'].map(n=>P.N[ $t`Bip01_${s}_${n}`]);if(!u||!f||!h)return;const a=u.getWorldPosition(V()),e=f.getWorldPosition(V()),w=h.getWorldPosition(V()),p=a.distanceTo(e),q=e.distanceTo(w),v=g.clone().sub(a),d=max(.12,min(v.length(),(p+q)*.985));v.normalize();const x=(p*p-q*q+d*d)/(2*d),y=Math.sqrt(max(0,p*p-x*x)),o=local(P,s=='L'?.5:-.5,-1.1,-.35,true).addScaledVector(v,-1*0);o.addScaledVector(v,-o.dot(v)).normalize();turn(u,f,a.clone().addScaledVector(v,x).addScaledVector(o,y));turn(f,h,a.addScaledVector(v,d))}
export const local=(P,x,y,z,dir)=>{const r=P.root.rotation.y,s=sin(r),c=cos(r),o=P.root.position;return dir?V(x*c+z*s,y,-x*s+z*c):V(o.x+x*c+z*s,o.y+y,o.z-x*s+z*c)};
// f()=>world point or null; the weight comes and goes by itself
export const arm=(P,s,f)=>{const o=K.arms.find(a=>a.P==P&&a.s==s);if(o){o.f=f;o.off=0;return o}const a={P,s,f,w:0};K.arms.push(a);return a};
export const unarm=(P,s)=>{for(const a of K.arms)if(a.P==P&&(!s||a.s==s))a.off=1};
function armsTick(dt){for(let i=K.arms.length-1;i>=0;i--){const a=K.arms[i],g=a.off?a.g:a.f();a.w=max(0,min(1,a.w+(a.off||!g?-dt*3.5:dt*4)));if(g)a.g=g;if(a.off&&!a.w){K.arms.splice(i,1);continue}if(!a.g||!a.w||!a.P.root.visible)continue;const h=a.P.N[`Bip01_${a.s}_Hand`];if(!h)continue;reach(a.P,a.s,h.getWorldPosition(V()).lerp(a.g,ease(a.w)))}}

// ---------- things carried. The hands file (js/more/hands.js) does it when it is there; if not, both arms are bent here ----------
const load=new Map();
export function carry(P,o,{both,w=.34,y=1.0,z=.36,x}={}){drop(P);const me=P==K.api.P,h=K.api.more?.hold;if(me&&h){const it=h(o,both?'both':'R',{temp:1,style:both?'both':undefined});if(it){load.set(P,{o,hands:1});return}}
  P.over=both?'carry':'bagHand';P.wide=w;const L={o,both,w,y,z,x:x??(both?0:-.2),t:0};load.set(P,L);K.m.scene.add(o);
  if(both)for(const s of['L','R'])arm(P,s,()=>local(P,(s=='L'?1:-1)*(w/2+.01),L.y+.02+L.b,L.z));else arm(P,'R',()=>local(P,L.x-.02,L.y+.03+L.b,L.z-.03));L.b=0}
export const carried=P=>load.get(P)?.o||null;
export function drop(P,keep){const L=load.get(P);if(!L)return null;load.delete(P);if(L.hands)K.api.more.drop?.('R',{gone:1});else{unarm(P);P.over=null}if(!keep)L.o.removeFromParent();return L.o}
function loadTick(dt){for(const[P,L]of load){if(L.hands)continue;L.t+=dt*min(3,P.sp||0)*4.6;L.b=sin(L.t)*.008*min(1,P.sp||0);const p=local(P,L.x,L.y+L.b,L.z);L.o.position.copy(p);L.o.rotation.set(L.tip||0,P.root.rotation.y,sin(L.t*.5)*.012*min(1,P.sp||0));L.o.visible=P.root.visible}}

// ---------- people of our own ----------
export async function person(look,o){const P=await K.api.makePerson(look),m=K.m;if(!m)return null;P.root.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=false;q.layers.enable(1)}});await m.ripe?.(P);P.own=1;P.k=o.k;P.n=o.n;P.pose=o.pose||'idle';
  const a={P,k:o.k,x:o.x,z:o.z,h:m.LV[o.k],v:0,path:[],home:{x:o.x,z:o.z,ry:o.ry||0},n:o.n};P.root.position.set(o.x,a.h,o.z);P.root.rotation.y=o.ry||0;P.act={x:o.x,z:o.z,r:o.run?o.r||1.8:0,k:o.k,type:'pp',label:o.label||'Say hello',person:P,run:o.run&&(()=>o.run(a))};
  a.go=(x,z,v=1.15)=>new Promise(ok=>{a.done?.(false);a.path=route(a.k,a,{x,z});a.pace=v;a.done=ok});
  a.face=(x,z)=>{a.ry=atan2(x-a.x,z-a.z)};a.stop=()=>{a.path=[];a.done?.(false);a.done=null};
  a.put=(k,x,z,ry)=>{a.k=P.k=P.act.k=k;a.x=x;a.z=z;a.h=m.LV[k];if(ry!=null){a.ry=null;P.root.rotation.y=ry}P.root.position.set(x,a.h,z)};
  a.gone=()=>{a.stop();a.dead=1;drop(P);const i=K.actors.indexOf(a),j=m.people.indexOf(P);if(i>=0)K.actors.splice(i,1);if(j>=0)m.people.splice(j,1);P.root.removeFromParent()};
  a.act=(label,run,r=1.8)=>{P.act.label=label;P.act.run=run&&(()=>run(a));P.act.r=run?r:0};
  m.scene.add(P.root);m.people.push(P);K.actors.push(a);return a}
// steps of the player, for those who walk with him: also up the moving stairs
// a friend on the moving stairs stands on a step and is carried, and walks clear of it at the end, also when you stop there
const onEsc=(m,a)=>{for(const e of m.ESC){const dx=a.x-e.x,dz=a.z-e.z,s=dx*e.dx+dz*e.dz,t=dx*e.dz-dz*e.dx;if(abs(t)<.62&&s>.1&&s<e.run-.1&&abs(m.LV[e.k0]+stepY(e,s,m.clock)-a.h)<.9)return[e,s,t]}return null};
function ride(a,dt,me,d){const m=K.m;if(a.off_){const q=a.off_,l=hypot(q.x-a.x,q.z-a.z);if(l<.1||(q.t-=dt)<0||d>9){a.off_=null;return false}const s=min(l,1.15*dt);a.x+=(q.x-a.x)/l*s;a.z+=(q.z-a.z)/l*s;a.h=m.LV[a.k];a.rv=1.15;a.ry=atan2(q.x-a.x,q.z-a.z);return true}
  const E=onEsc(m,a);if(!E||d>9)return false;let[e,s,t]=E;const u=e.up,ahead=((me.x-a.x)*e.dx+(me.z-a.z)*e.dz)*u;if(ahead<-.6&&me.on===e)return false;a.rv=ahead>4.5?3.4:ahead>2.4?.8:0;s+=(.62+a.rv)*u*dt;t+=max(-.3*dt,min(.3*dt,((a.with||1)>1?.16:-.1)-t));const end=u>0?s>=e.run-.1:s<=.1;a.x=e.x+e.dx*s+e.dz*t;a.z=e.z+e.dz*s-e.dx*t;a.k=a.P.k=a.P.act.k=s>e.run/2?e.k1:e.k0;a.h=m.LV[e.k0]+stepY(e,s,m.clock);a.ry=atan2(e.dx*u,e.dz*u);if(a.P.pose!='idle')a.P.pose='idle';
  if(end){const r=((a.with||1)>1?1.35:.95)+.1;a.k=a.P.k=a.P.act.k=u>0?e.k1:e.k0;a.h=m.LV[a.k];a.off_={x:a.x+e.dx*u*r+e.dz*((a.with||1)>1?.35:0),z:a.z+e.dz*u*r-e.dx*((a.with||1)>1?.35:0),t:3}}return true}
const trail=[];function trailTick(o){const l=trail.at(-1),d=l?hypot(o.x-l.x,o.z-l.z)+abs((o.h||0)-l.h):9;if(d>4)trail.length=0;if(d>.3){trail.push({x:o.x,z:o.z,h:o.h||0,k:o.k??1,on:!!o.on});if(trail.length>60)trail.shift()}}
function actorsTick(dt){const me=K.api.P.o,m=K.m;for(const a of K.actors){const P=a.P,ro=P.root,d=hypot(a.x-me.x,a.z-me.z);let v=0,tx=null;
    if(a.with&&ride(a,dt,me,d))v=a.rv;
    else if(a.with){const T_=trail;if(!T_.length||hypot(a.x-T_[0].x,a.z-T_[0].z)>6&&d>7||a.k!=me.k&&d>9){const p=near_(me.k,me.x-sin(ro.rotation.y)*.9,me.z-cos(ro.rotation.y)*.9,3);a.put(me.k,p.x,p.z);a.ti=0}
      // the next step of the trail that is still ahead of him, stop one long pace before the player
      let i=0,b=1e9;T_.forEach((q,j)=>{const e=hypot(q.x-a.x,q.z-a.z)+abs(q.h-a.h);if(e<b){b=e;i=j}});const gap=(T_.length-1-i)*.3+hypot(me.x-T_.at(-1).x,me.z-T_.at(-1).z),q=T_[min(T_.length-1,i+2)];a.far=gap;if(gap>.35+a.with*.9&&d>1.0){tx=q;v=min(a.fast||2.9,.7+(gap-1.1)*1.15);if(q.on||a.h!=m.LV[q.k])v=max(v,1)}else if(d<2.5&&!P.stop)a.ry=atan2(me.x-a.x,me.z-a.z)}
    else if(a.path.length&&!(P.stop>0)){const q=a.path[0];if(hypot(q.x-a.x,q.z-a.z)<.16){a.path.shift();if(!a.path.length){const f=a.done;a.done=null;f?.(true)}}tx=a.path[0]||null;v=tx?(d<.85&&(tx.x-a.x)*(me.x-a.x)+(tx.z-a.z)*(me.z-a.z)>0?.35:a.pace):0}
    if(P.stop>0&&P.stop<9)P.stop=max(0,P.stop-dt);
    if(tx){const l=hypot(tx.x-a.x,tx.z-a.z)||1,s=min(l,v*dt);a.x+=(tx.x-a.x)/l*s;a.z+=(tx.z-a.z)/l*s;const r=atan2(tx.x-a.x,tx.z-a.z);ro.rotation.y+=wrap(r-ro.rotation.y)*min(1,dt*7);if(a.with){a.h+=max(-dt*2.2,min(dt*2.2,tx.h-a.h));a.k=P.k=P.act.k=tx.k}a.ry=null;if(P.pose!='idle'&&P.pose!='phone')P.pose='idle'}
    else if(a.ry!=null)ro.rotation.y+=wrap(a.ry-ro.rotation.y)*min(1,dt*6);
    a.v+=(v-a.v)*min(1,dt*8);ro.position.set(a.x,a.h+(a.up||0),a.z);P.act.x=a.x;P.act.z=a.z;const seen=(a.k==me.k&&d<50||abs(a.k-me.k)<2&&d<24)&&!a.hide;ro.visible=seen;if(seen){a.lag=(a.lag||0)+dt;if(d<14||(a.tn=(a.tn||0)+1)%3==0){ro.hold=false;K.api.animate(P,min(.2,a.lag),a.v);a.lag=0}else ro.hold=true}else a.lag=0}}

// ---------- lines that do not stop the player ----------
const css=`#ppline{position:fixed;left:50%;bottom:168px;transform:translateX(-50%);z-index:11;width:min(600px,88vw);text-align:center;font-size:18px;line-height:1.4;color:var(--cream);text-shadow:0 1px 3px #000,0 0 14px rgba(0,0,0,.7);pointer-events:none;opacity:0;transition:opacity .2s}#ppline.on{opacity:1}#ppline b{color:var(--gold);font-weight:600;margin-right:8px}
#ppgame{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:13;display:grid;gap:10px;justify-items:center;width:min(760px,94vw);color:var(--cream)}#ppgame[hidden]{display:none}body.ppg :is(#corner,#bar,#low,#comp,#mark,#hand,#sack,#plate){visibility:hidden!important}#ppgame p{margin:0;font-size:17px;text-shadow:0 1px 4px #000;text-align:center}#ppgame .r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#ppgame button{font:500 16px var(--ui);color:var(--cream);background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:9px 16px 9px 10px;min-height:44px;touch-action:none}#ppgame button:active,#ppgame button.on{background:rgba(255,195,147,.34)}#ppgame button:disabled{opacity:.4}
#ppoffer{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:12;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:min(760px,94vw)}#ppoffer[hidden]{display:none}body.ppo #low{visibility:hidden}#ppoffer button{font:500 16px var(--ui);color:var(--cream);background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:8px 15px 8px 9px;min-height:44px}@media(max-width:700px){#ppoffer{bottom:170px}}#ppbar{width:220px;height:10px;border-radius:6px;background:rgba(20,17,28,.6);overflow:hidden;position:relative}#ppbar i{position:absolute;left:0;top:0;bottom:0;background:var(--gold)}#ppbar u{position:absolute;top:0;bottom:0;background:rgba(160,230,150,.55)}#ppnum{position:fixed;right:22px;top:210px;z-index:9;background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:9px 14px;color:var(--cream);font-size:15px;line-height:1.35;max-width:250px}#ppnum b{color:var(--gold);font-size:20px;display:block}#ppflash{position:fixed;inset:0;background:#fff;z-index:20;pointer-events:none;opacity:0}#ppcard{position:fixed;right:5vw;top:50%;z-index:14;transform:translateY(-50%) rotate(2deg);border-radius:4px;box-shadow:0 18px 40px rgba(0,0,0,.5);max-height:74vh;animation:rise .6s both}@media(max-width:700px){#ppline{bottom:230px;font-size:16px}#ppnum{top:auto;bottom:300px;right:10px}}`;
const el=(id,tag='div')=>{let e=document.getElementById(id);if(!e){if(!K.css){K.css=1;const s=document.createElement('style');s.textContent=css;document.head.append(s)}e=document.createElement(tag);e.id=id;document.body.append(e)}return e};export{el};
let said=[],now=null;export const line_=(who,t,sec,P)=>new Promise(r=>said.push({who,t,s:sec||max(1.9,min(6,.9+t.length*.052)),P,r}));
export const say=(a,t,sec)=>line_(a.n,t,sec,a.P||a);export const hush=()=>{for(const l of said)l.r();said=[];if(now)now.s=0};
function linesTick(dt){const e=now||said.length?el('ppline'):null;if(now){now.s-=dt;if(now.s<=0){if(now.P&&now.P.pose=='talk')now.P.pose=now.was;const r=now.r;now=null;e.classList.remove('on');r()}}
  if(!now&&said.length&&K.api.mode=='play'){now=said.shift();e.innerHTML= $t`${now.who? $t`<b>${K.api.esc(now.who)}</b>`:''}${K.api.esc(now.t)}`;e.classList.add('on');const P=now.P;if(P&&P!=K.api.P){now.was=P.pose=='talk'?'idle':P.pose;if(P.pose!='sit')P.pose='talk'}K.api.Snd.hit?.('talk',.16,0,3)}}
// a paper slip at the side: your number, what the customer asked for. Never an order to the player
export const note=(h,t)=>{const e=el('ppnum');e.hidden=!h;if(h)e.innerHTML= $t`<b>${K.api.esc(h)}</b>${K.api.esc(t||'')}`};
export const fx=(n,o)=>{const s=K.api.Snd;if(s.fx){s.fx(n,o);return}const h={tray:'plate',plate:'plate',bowl:'plate',cup:'cup',spoon:'spoon',chopsticks:'spoon',coin:'coin',till:'till',slurp:'pour',sip:'cup'}[n];if(h)s.hit?.(h,(o?.v??1)*.25);else if(/ding|win|bell/.test(n))s.tone?.(1180,.5,.07,'sine');else if(/buttons|claw|token/.test(n))s.tone?.(420,.08,.04,'square');else if(/beep/.test(n))s.tone?.(880,.14,.06,'square');else if(n=='camera')s.tone?.(1900,.05,.08,'square')};
export const after=(s,f)=>{const t={s,f};K.timers.push(t);return t};export const sleep=s=>new Promise(r=>after(s,()=>r()));

// ---------- a talk that stops the player, only for decisions ----------
export async function scene(P,f){const a=K.api;if(a.busy||K.g)return;a.busy=true;hush();a.open_();if(P){P.stop=99;a.face(P,P.pose=='sit'||P.keep)}try{await f()}catch(e){console.warn('parade',e)}finally{if(P){P.stop=1.2;if(P.pose=='talk'||P.pose=='listen')P.pose='idle'}a.close_();a.busy=false}}
export const tell=(P,t)=>K.api.say(P.n||'Staff',t,false,P),me=t=>K.api.say(S().name||'You',t,false,K.api.P),nar=t=>K.api.say('',t,true),ask=async L=>{const r=await K.api.ask(L.map(([t,v,o])=>({t,v,m:'practical',...o})));if(r.fx)K.api.apply(r.fx);return r.v};
export const pay=v=>{if(S().money<v)return false;K.api.apply({money:-v});return true};

// ---------- a small game that takes keys and camera. keys: [[code,label,fn,{hold}]] ----------
export function game({text,keys=[],tick,view,quit,fov=46}){const a=K.api;if(K.g)return Promise.resolve();a.busy=true;document.exitPointerLock?.();const e=el('ppgame');e.hidden=false;document.body.classList.add('ppg');return new Promise(ok=>{const g=K.g={keys,down:{},t:0,view:view||null,set(t){g.p.textContent=t},label(c,t,off){const b=g.b[c];if(b){b.lastChild.textContent=t;b.disabled=!!off}},bar(k,z){let b=g.bar_;if(k==null){b?.remove();g.bar_=null;return}if(!b){b=g.bar_=document.createElement('div');b.id='ppbar';b.innerHTML='<u></u><i></i>';e.prepend(b)}b.lastChild.style.width=k*100+'%';if(z){b.firstChild.style.left=z[0]*100+'%';b.firstChild.style.width=(z[1]-z[0])*100+'%'}},
      press(c){const q=g.keys.find(q=>q[0]==c);if(q&&!g.b[c]?.disabled){g.down[c]=1;q[2]?.()}},up(c){g.down[c]=0},swap(L){g.keys=L;draw()},choose(L){return new Promise(r=>{const was=g.keys;g.wait_=r;g.swap(L.map(([t,v],i)=>[$c(["Digit",0],i+1),t,()=>{g.wait_=null;g.swap(was);r(v)}]))})},end(v){if(K.g!=g)return;const w_=g.wait_;g.wait_=null;w_?.(null);K.g=null;e.hidden=true;e.innerHTML='';document.body.classList.remove('ppg');if(view)a.shot(null);a.lens(a.fovFor(56));a.P.pose='idle';a.busy=false;ok(v)},tick};
    const draw=()=>{const tx=g.p?.textContent;g.bar_=null;e.innerHTML='<p></p><div class="r"></div>';g.p=e.firstChild;g.p.textContent=tx??text??'';g.b={};for(const[c,l]of[...g.keys,...(quit?[['Escape',typeof quit=='string'?quit:'Leave']]:[])]){const b=document.createElement('button'),n=c.replace(/^Key|^Digit/,'').replace('Escape','Esc').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓');b.innerHTML= $t`<kbd>${n}</kbd><span></span>`;b.lastChild.textContent=l;b.onpointerdown=ev=>{ev.preventDefault();c=='Escape'?g.quit():g.press(c)};b.onpointerup=b.onpointerleave=()=>g.up(c);g.b[c]=b;e.lastChild.append(b)}};
    g.quit=()=>{if(quit)g.stop?g.stop():g.end(null)};draw();
    if(view){const p=V(),l=V(),q=V(),r=V();let first=1;a.shot({t:0,dur:1e9,focus:2,fn(_,t,dt){const c=a.cam;g.view(p,l,t);if(first){first=0;q.copy(p);r.copy(l)}else{const e=min(1,(dt||.016)*4.5);q.lerp(p,e);r.lerp(l,e)}c.position.copy(q);c.lookAt(r);a.lens(a.fovFor(g.fov||fov))}})}})}
// an answer one may give while eating or walking; nothing stops. Without an answer it goes away
export const offer=(L,sec=14)=>new Promise(ok=>{K.o?.end(null);const e=el('ppoffer');e.hidden=false;document.body.classList.add('ppo');e.innerHTML='';const o=K.o={t:sec,end(v){if(K.o!==o)return;K.o=null;e.hidden=true;document.body.classList.remove('ppo');e.innerHTML='';ok(v)},press:c=>{const q=L[+c.slice(5)-1];if(q)o.end(q[1])},n:L.length};L.forEach(([t,v],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML= $t`<kbd>${i+1}</kbd><span></span>`;b.lastChild.textContent=t;b.onpointerdown=ev=>{ev.preventDefault();ev.stopPropagation();o.end(v)};e.append(b)})});
export const wire=()=>{if(K.wired)return;K.wired=1;const on=e=>{const g=K.g;if(K.o&&!g&&!K.api.busy&&/^Digit[1-9]$/.test(e.code)&&+e.code[5]<=K.o.n&&!/INPUT|TEXTAREA/.test(e.target?.tagName)){e.preventDefault();e.stopImmediatePropagation();if(e.type=='keydown'&&!e.repeat)K.o.press(e.code);return}if(!g||/INPUT|TEXTAREA/.test(e.target?.tagName))return;if(e.type=='keydown'){if(e.code=='Escape'){e.preventDefault();g.quit()}else if(!e.repeat){const c={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'}[e.code];g.press(g.keys.some(q=>q[0]==e.code)||!c?e.code:c)}if(/Arrow|Space/.test(e.code))e.preventDefault()}else{g.up(e.code);const c={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'}[e.code];if(c)g.up(c)}e.stopImmediatePropagation()};addEventListener('keydown',on,true);addEventListener('keyup',on,true)};
export const flash=()=>{const e=el('ppflash');e.style.transition='none';e.style.opacity=.95;requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transition='opacity .5s';e.style.opacity=0}))};

// the player on a chair or behind a table while a game runs
export const sit=(x,z,ry,h)=>{const P=K.api.P;P.o.x=x;P.o.z=z;P.root.position.set(x,h??P.o.h??0,z);P.root.rotation.y=ry;P.pose='sit'},stand=(x,z)=>{const P=K.api.P,p=near_(P.o.k,x??P.o.x,z??P.o.z,3);P.o.x=p.x;P.o.z=p.z;P.root.position.set(p.x,P.o.h||0,p.z);P.pose='idle'};
export const dist=(x,z,k)=>{const o=K.api.P.o;return k!=null&&k!=(o.k??1)?99:hypot(o.x-x,o.z-z)};

let n=0;export function tick(dt){const m=K.m,o=K.api.P?.o;if(!m||!o||K.api.inside!==m)return;dt=min(dt,.12);
  for(let i=K.timers.length-1;i>=0;i--){const t=K.timers[i];if((t.s-=dt)<=0){K.timers.splice(i,1);try{t.f()}catch(e){console.warn('parade',e)}}}
  if(++n%12==1)for(const p of K.props){const d=hypot(p.x-o.x,p.z-o.z),k=abs(p.k-(o.k??1));p.g.visible=k==0&&d<46||k==1&&d<20}
  trailTick(o);actorsTick(dt);loadTick(dt);armsTick(dt);linesTick(dt);if(K.o&&!K.api.busy&&(K.o.t-=dt)<0)K.o.end(null);if(K.g){K.g.t+=dt;try{K.g?.tick?.(dt,K.g)}catch(e){console.warn('parade game',e);K.g?.end(null)}}
  for(const f of K.each||[])try{f(dt)}catch(e){if(!f.told){f.told=1;console.warn('parade tick',e)}}}
export const fresh=()=>{cell=[];trail.length=0};
export {T,V,PI,sin,cos,hypot,atan2,min,max,abs,floor,round,random,sign};
