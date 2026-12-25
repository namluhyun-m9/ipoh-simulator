// The many people one sees from afar in the mall. Every body is a simplified copy of one of the game's own walking people:
// a few hundred triangles, eight moments of a step and one of standing, kept in a texture. All of them together are one draw call.
import * as T from 'three';
import {attribute,textureLoad,ivec2,int,float,vec3,mix,fract,floor,mod,sin,cos,varying,positionGeometry} from 'three/tsl';
import {animate} from './people.js';
const TRI=680,NV=TRI*3,W=1024,ROWS=Math.ceil(NV/W),FR=9,{min,max}=Math;
export function makeCrowd(kinds,cap){
  const H=kinds*FR*ROWS,pos=new Float32Array(W*H*4),col=new Uint8Array(W*kinds*ROWS*4),tp=new T.DataTexture(pos,W,H,T.RGBAFormat,T.FloatType),tc=new T.DataTexture(col,W,kinds*ROWS,T.RGBAFormat,T.UnsignedByteType);
  const g=new T.InstancedBufferGeometry(),id=new Float32Array(NV*3);for(let i=0;i<NV;i++)id[i*3]=i;g.setAttribute('position',new T.BufferAttribute(id,3));
  const A=new T.InstancedBufferAttribute(new Float32Array(cap*4),4),B=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('iA',A);g.setAttribute('iB',B);g.instanceCount=0;
  const a=attribute('iA','vec4'),b=attribute('iB','vec4'),v=positionGeometry.x,cx=mod(v,W),cy=floor(v.div(W)),kd=floor(b.x),row=f=>kd.mul(FR).add(f).mul(ROWS).add(cy),at=f=>textureLoad(tp,ivec2(int(cx.add(.5)),int(row(f).add(.5))));
  // b: body, moment of the step 0..8 (8 and more: standing), shirt colour turn, strength of that turn
  const f0=floor(b.y),still=b.y.greaterThan(7.999),p=mix(at(still.select(float(8),f0)),at(still.select(float(8),mod(f0.add(1),8))),still.select(float(0),fract(b.y))),c=cos(a.w),s=sin(a.w);
  const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide});m.fog=false;m.positionNode=vec3(a.x.add(p.x.mul(c)).add(p.z.mul(s)),a.y.add(p.y),a.z.sub(p.x.mul(s)).add(p.z.mul(c)));
  const q=varying(textureLoad(tc,ivec2(int(cx.add(.5)),int(kd.mul(ROWS).add(cy).add(.5))))),k=q.rgb,lum=k.r.mul(.3).add(k.g.mul(.59)).add(k.b.mul(.11)),h=varying(b.z).mul(6.2832),tint=vec3(cos(h),cos(h.sub(2.094)),cos(h.add(2.094))).mul(.3).add(.62);
  m.colorNode=mix(k.mul(k),tint.mul(lum.mul(.75).add(.22)).pow(2),q.a.mul(varying(b.w))).mul(varying(p.w)).mul(varying(fract(b.x)).mul(2.2).mul(1.05).add(.10));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.enable(1);o.name='crowd';const got=[];let n=0;const w=new T.Vector3(),n0=new T.Vector3(),n1=new T.Vector3();
  const cv=document.createElement('canvas'),px=(img,S=256)=>{cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,S,S);return x.getImageData(0,0,S,S).data};
  // P stands alone at the origin and is not yet in use
  function bake(P,kind,cloth){const body=[];P.root.position.set(0,0,0);P.root.rotation.set(0,0,0);P.root.hold=false;const pose=f=>{if(f<8){animate(P,f?0:.4,1.15);P.sp=1.15;P.now=1;P.ct=f/8*P.mv.clips[P.key].dur;animate(P,0,1.15)}else{P.sp=0;P.pose='idle';P.now=1;animate(P,0,0);P.now=1;P.ct=.1;animate(P,0,0)}P.root.updateMatrixWorld(true)};
    pose(8);P.root.traverse(x=>{if(!x.isSkinnedMesh||!x.visible||x.name=='held')return;const G=x.geometry,I=G.index.array,u=G.attributes.uv,N=G.attributes.position.count,P0=new Float32Array(N*3);for(let i=0;i<N;i++){x.getVertexPosition(i,w).applyMatrix4(x.matrixWorld);w.toArray(P0,i*3)}const map=x.material.map,img=map?.image;body.push({x,I,u,N,P0,d:img?px(img):null,flip:map?.flipY,cloth:x.material.name=='body'})});
    // join the points that share a small cell; make the cells larger until few enough triangles are left
    let tri=[],cell=.036;for(let go=0;go<14;go++,cell*=1.13){tri=[];const key=new Map();body.forEach((b,bi)=>{const map=new Int32Array(b.N);for(let i=0;i<b.N;i++){const y=b.P0[i*3+1],e=y>1.42?cell*.62:cell,k=bi+','+Math.round(b.P0[i*3]/e)+','+Math.round(y/e)+','+Math.round(b.P0[i*3+2]/e);let q=key.get(k);if(q===undefined)key.set(k,q=bi*1e6+i);map[i]=q}const seen=new Set();for(let i=0;i<b.I.length;i+=3){const p=map[b.I[i]],q=map[b.I[i+1]],r=map[b.I[i+2]];if(p==q||q==r||p==r)continue;const s=[p,q,r].sort((x,y)=>x-y).join();if(seen.has(s))continue;seen.add(s);tri.push(p,q,r)}});if(tri.length<=NV)break}
    tri.length=min(tri.length,NV);const uses=[...new Set(tri)],ix=new Map(uses.map((q,i)=>[q,i])),V=new Float32Array(uses.length*3),C=uses.map(q=>{const b=body[q/1e6|0],i=q%1e6;if(!b.d)return[120,110,100,0];const X=min(255,((b.u.getX(i)%1+1)%1*256)|0),y=(b.u.getY(i)%1+1)%1,Y=min(255,((b.flip?1-y:y)*256)|0),o=(Y*256+X)*4,r=b.d[o],g=b.d[o+1],l=b.d[o+2],skin=r>g&&g>=l*.95&&r>60&&(r-l)/r>.17&&(g-l)/(r-l+1)<.7;if(cloth!==undefined&&b.cloth&&!skin){const u=(r*.3+g*.59+l*.11)/255*.9+.45;return[(cloth>>16&255)*u,(cloth>>8&255)*u,(cloth&255)*u].map(v=>min(255,v)).concat(255)}return[r,g,l,b.cloth&&!skin&&b.P0[i*3+1]>.95?255:0]});
    for(let i=0;i<tri.length;i++)col.set(C[ix.get(tri[i])],(kind*ROWS*W+i)*4);
    for(let f=0;f<FR;f++){pose(f);uses.forEach((q,i)=>{const b=body[q/1e6|0];b.x.getVertexPosition(q%1e6,w).applyMatrix4(b.x.matrixWorld);w.toArray(V,i*3)});const base=(kind*FR+f)*ROWS*W;
      // soft shade per corner: light from above, a little from the front
      const nn=new Float32Array(uses.length*3);for(let i=0;i<tri.length;i+=3){const t=[0,1,2].map(j=>ix.get(tri[i+j])*3);n0.set(V[t[1]]-V[t[0]],V[t[1]+1]-V[t[0]+1],V[t[1]+2]-V[t[0]+2]);n1.set(V[t[2]]-V[t[0]],V[t[2]+1]-V[t[0]+1],V[t[2]+2]-V[t[0]+2]);n0.cross(n1);for(const j of t){nn[j]+=n0.x;nn[j+1]+=n0.y;nn[j+2]+=n0.z}}
      for(let i=0;i<tri.length;i++){const j=ix.get(tri[i])*3,l=Math.hypot(nn[j],nn[j+1],nn[j+2])||1,o=(base+i)*4;pos[o]=V[j];pos[o+1]=V[j+1];pos[o+2]=V[j+2];pos[o+3]=.74+.3*nn[j+1]/l+.1*nn[j+2]/l}}
    got[kind]=1;tp.needsUpdate=tc.needsUpdate=true;P.sp=0;P.fade=1;return tri.length/3}
  return{mesh:o,got,bake,cap,begin(){n=0},add(x,y,z,ry,kind,moment,hue,k){if(n>=cap||!got[kind|0])return false;const i=n++*4;A.array[i]=x;A.array[i+1]=y;A.array[i+2]=z;A.array[i+3]=ry;B.array[i]=kind;B.array[i+1]=moment;B.array[i+2]=hue;B.array[i+3]=k;return true},end(){g.instanceCount=n;o.visible=n>0;A.needsUpdate=B.needsUpdate=true;return n},dispose(){g.dispose();m.dispose();tp.dispose();tc.dispose()}}}
