// People further away with fewer triangles. The same body, the same picture, the same bones: only the list of triangles is shorter, so they walk and talk as before and nothing pops.
// Corners that share a small cell go to one corner that is there already. A cell is about three pixels wide at the distance where the shape is used.
import * as T from 'three';import {TINY,LITE} from '../lite.js';
const made=new WeakMap(),{max,hypot,round}=Math;
export function coarse(g,cell){let k=made.get(g);if(!k)made.set(g,k={});if(k[cell])return k[cell];const P=g.attributes.position,I=g.index.array,n=P.count,up=new Int32Array(n).fill(-1),root=i=>{while(up[i]>=0)i=up[i];return i};
  g.boundingBox||g.computeBoundingBox();const X=new Float32Array(n*3);for(let i=0;i<n;i++){X[i*3]=P.getX(i);X[i*3+1]=P.getY(i);X[i*3+2]=P.getZ(i)}
  // pieces that hang together, so that a corner never jumps to another part of the picture
  for(let i=0;i<I.length;i+=3)for(const[a,b]of[[I[i],I[i+1]],[I[i+1],I[i+2]]]){const p=root(a),q=root(b);if(p!=q){if(up[p]<up[q]){up[p]+=up[q];up[q]=p}else{up[q]+=up[p];up[p]=q}}}
  const at=new Map(),same=new Map(),K=(i,c)=>round(X[i*3]/c)+','+round(X[i*3+1]/c)+','+round(X[i*3+2]/c),used=new Uint8Array(n);for(const i of I)used[i]=1;
  for(let i=0;i<n;i++)if(used[i]){const s=K(i,cell/200);same.set(s,(same.get(s)||0)+1)}
  // the corner of a cell on which most pieces meet: seams stay closed there
  for(let i=0;i<n;i++)if(used[i]){const c=K(i,cell),w=same.get(K(i,cell/200)),b=at.get(c);if(!b||w>b.w)at.set(c,{i,w})}
  const pick=new Map(),to=new Int32Array(n);for(let i=0;i<n;i++)if(used[i]){const c=K(i,cell),a=at.get(c).i,s=c+'|'+root(i),d=hypot(X[i*3]-X[a*3],X[i*3+1]-X[a*3+1],X[i*3+2]-X[a*3+2]),b=pick.get(s);if(!b||d<b.d)pick.set(s,{i,d})}
  for(let i=0;i<n;i++)if(used[i])to[i]=pick.get(K(i,cell)+'|'+root(i)).i;
  const O=[],seen=new Set();for(let i=0;i<I.length;i+=3){const a=to[I[i]],b=to[I[i+1]],c=to[I[i+2]];if(a==b||b==c||a==c)continue;const s=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(s))continue;seen.add(s);O.push(a,b,c)}
  const o=new T.BufferGeometry();for(const q in g.attributes)o.setAttribute(q,g.attributes[q]);o.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(O):new Uint16Array(O),1));o.boundingBox=g.boundingBox;o.boundingSphere=g.boundingSphere;o.userData=g.userData;made.set(o,k);return k[cell]=o}
const CELL=TINY?[0,.034,.075]:[0,.028,.052];let turn=0;const now=()=>performance.now();
// lv: 0 as made, .5 the whole face and clothes 7 mm looser (a crowd on a phone, from 1.9 m), 1 for a few metres, 2 for across the street. New shapes are worked out for at most 5 ms per call, so no picture waits
function dress(p,lv){if(p.thin===lv)return true;let ok=true;p.root.traverse(m=>{if(!m.isSkinnedMesh)return;const part=m.material.name;if(part=='opacity'){if(lv==2&&m.visible){m.visible=false;m.userData.off=1}else if(lv<2&&m.userData.off){m.visible=true;m.userData.off=0}return}if(part!='body'&&part!='head')return;const full=m.userData.full??=m.geometry;if(m.geometry!==full&&!Object.values(made.get(full)||{}).includes(m.geometry)){m.userData.full=m.geometry;return} // somebody gave this person other clothes
    if(!lv||lv==.5&&part=='head'){m.geometry=full;return}const c=(lv==.5?.014:CELL[lv])*(part=='head'?.62:1)*(m.userData.unit??=unit(m)),has=made.get(full)?.[c];if(!has&&now()>turn){ok=false;return}m.geometry=coarse(full,c)});p.thin=ok?lv:-1;return ok} // half done counts as neither, or a cut to a close picture would leave the rough body on
const unit=m=>{const g=m.geometry,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),s=max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);return s>20?100:s>5?10:1};
const D=new T.Vector3(),F=new T.Vector3();
// lim: {full, mid: how many people at most; a, b: up to how many metres}
// how close things look through this lens: 1 for the usual one, less for a long lens
export const lens=cam=>cam.isPerspectiveCamera?Math.tan(cam.fov*Math.PI/360)/.5317:1;
const LIM=TINY?{full:2,mid:2,a:3.4,b:7}:{full:4,mid:9,a:4.8,b:9.5};
const FULL_HOUSE={full:3,mid:6,a:3.4,b:8};
export function thin(people,cam,lim=LIM){const near=lens(cam);turn=now()+(LITE?3:5);cam.getWorldDirection(F);const L=[];for(const p of people){if(!p?.root||!p.root.visible)continue;D.copy(p.root.position).sub(cam.position);D.y=0;const d=D.length()*near,out=D.dot(F)<D.length()*.42-.35;L.push([d+(out?6:0),p])}
  // whoever is close and in the picture keeps the whole face, also the third and fourth in a talk (a grandmother without eyes was seen on 26 Dec); somebody outside the picture takes nobody's place
  const many=LITE&&!TINY&&lim===LIM&&L.length>8;if(many)lim=FULL_HOUSE;L.sort((a,b)=>a[0]-b[0]);L.forEach(([d,p],i)=>dress(p,i<lim.full&&d<lim.a||d<3.3&&i<lim.full+(many?4:3)?many&&d>1.9?.5:0:i<lim.mid&&d<lim.b?1:2));return now()<turn}
