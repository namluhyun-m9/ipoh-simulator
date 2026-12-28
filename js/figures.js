// People seen from afar: every body of the street crowd also exists as a simple copy, a few hundred triangles with the same clothes, hair and size,
// eight moments of a step, one of standing and one of sitting, kept in a texture. All copies together are one draw call, lit and shaded like the rest of the street.
// Also the small things that street people carry (umbrella, bag, newspaper ...), one draw call per kind.
import * as T from 'three';
import {attribute,textureLoad,ivec2,int,float,vec3,mix,fract,floor,mod,sin,cos,varying,positionGeometry,normalLocal,Fn} from 'three/tsl';
import {animate} from './people.js';import {tintOf} from './skin.js';
const W=1024,FR=10,{min,max,hypot,PI}=Math;
const px8={};function pixels(img,S=128){if(!img)return null;const k=img.__px??=Object.keys(px8).length+1;return px8[k]??=(()=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img.mini||img,0,0,S,S);return x.getImageData(0,0,S,S).data})()}
const lin=v=>v<=0?0:v**2.2,C=new T.Color(),rgb=h=>{C.set(h);return[C.r,C.g,C.b]};// linear 0..1
const pause=()=>new Promise(r=>setTimeout(r,0));
export class Figures{
  constructor(kinds,cap,tri=640){const NV=this.NV=tri*3,ROWS=this.ROWS=Math.ceil(NV/W),H=kinds*FR*ROWS;this.kinds=kinds;this.cap=cap;this.got=[];this.n=0;
    this.pos=new Float32Array(W*H*4);this.col=new Uint8Array(W*kinds*ROWS*4);const tp=this.tp=new T.DataTexture(this.pos,W,H,T.RGBAFormat,T.FloatType),tc=this.tc=new T.DataTexture(this.col,W,kinds*ROWS,T.RGBAFormat,T.UnsignedByteType);tp.needsUpdate=tc.needsUpdate=true;
    const g=this.g=new T.InstancedBufferGeometry(),id=new Float32Array(NV*3);for(let i=0;i<NV;i++)id[i*3]=i;g.setAttribute('position',new T.BufferAttribute(id,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(NV*3).fill(.577),3));
    const A=this.A=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage),B=this.B=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('iA',A);g.setAttribute('iB',B);g.instanceCount=0;
    // iA: place and direction. iB: body, moment (0..8 of a step, 8 standing, 9 sitting), size, 0
    const m=new T.MeshStandardNodeMaterial({roughness:.86,side:T.DoubleSide});
    m.positionNode=Fn(()=>{const a=attribute('iA','vec4'),b=attribute('iB','vec4'),v=positionGeometry.x,cx=mod(v,W),cy=floor(v.div(W)),at=f=>textureLoad(tp,ivec2(int(cx.add(.5)),int(floor(b.x).mul(FR).add(f).mul(ROWS).add(cy).add(.5)))),f0=floor(b.y),still=b.y.greaterThan(7.999),
      p0=at(f0).toVar(),p=mix(p0.xyz,at(still.select(f0,mod(f0.add(1),8))).xyz,still.select(float(0),fract(b.y))).mul(b.z),c=cos(a.w),s=sin(a.w),rot=q=>vec3(q.x.mul(c).add(q.z.mul(s)),q.y,q.z.mul(c).sub(q.x.mul(s))),n=vec3(mod(p0.w,256),mod(floor(p0.w.div(256)),256),floor(p0.w.div(65536))).div(127.5).sub(1);
      normalLocal.assign(rot(n));return rot(p).add(a.xyz)})();
    m.colorNode=(()=>{const b=attribute('iB','vec4'),v=positionGeometry.x,q=varying(textureLoad(tc,ivec2(int(mod(v,W).add(.5)),int(floor(b.x).mul(ROWS).add(floor(v.div(W))).add(.5)))).rgb);return q.mul(q)})();
    const o=this.mesh=new T.Mesh(g,m);o.frustumCulled=false;o.name='life_far';o.visible=false;o.castShadow=true}
  // P: a person made just now, not yet in use, standing anywhere
  async bake(P,kind){const{NV,ROWS}=this,pl=P.plan||{},o=pl.o||{},body=[],par=P.root.parent;const rp=P.root.position.clone(),rq=P.root.quaternion.clone();P.root.position.set(0,0,0);P.root.rotation.set(0,0,0);P.root.hold=false;const w=new T.Vector3();
    P.root.traverse(x=>{if(!x.isSkinnedMesh||!x.visible)return;const G=x.geometry,I=G.index.array,n=G.attributes.position.count,map=x.userData.src?.map||x.material.map;body.push({x,I,u:G.attributes.uv,n,A:G.attributes.position,name:x.userData.part||x.material.name,d:pixels(map?.image),tint:map?null:tintOf(x,pixels),flip:map?.flipY})});
    const hair=pl.hair!=null?rgb(pl.hair):null,skin=(pl.hand||[.5,.23,.12]).map(v=>v*(pl.tone||1)),top=o.top!=null?rgb(o.top):null,bot=o.bot?rgb(o.bot):null,tud=pl.tud!=null?rgb(pl.tud):null,shoe=o.shoe?rgb(o.shoe):null;
    const paint=(b,i)=>{const X=b.A.getX(i),x=Math.abs(X),y=b.A.getY(i);if(b.tint)return b.tint(b.u.getX(i),b.u.getY(i),y).slice(0,3).map(v=>lin(v/255));let t=[.2,.15,.12];if(b.d){const U=min(127,((b.u.getX(i)%1+1)%1*128)|0),v=(b.u.getY(i)%1+1)%1,V=min(127,((b.flip?1-v:v)*128)|0),q=(V*128+U)*4;t=[lin(b.d[q]/255),lin(b.d[q+1]/255),lin(b.d[q+2]/255)]}
      const l=Math.sqrt(t[0]*.3+t[1]*.59+t[2]*.11);if(b.name=='body'){if(!top)return t;if(x>(o.arm??.2))return skin;if(y<.085)return o.sandal?skin:shoe||t;if(y<(o.leg||0))return skin;const f=(l+(.42-l)*(o.flat||0))*1.05+.46;return y<(o.waist||0)?bot&&!o.jean?bot.map(v=>v*f):t:top.map(v=>v*f)}
      const mx=max(...t),mn=min(...t),sat=1-Math.sqrt(mn/(mx+1e-4));if(tud&&!(x<.062&&b.A.getZ(i)>.045&&y>1.50))return tud.map(v=>v*(.55+l*.5));if(b.name=='opacity')return hair?hair.map(v=>v*.8):[.018,.014,.012];if(l<.33&&(y>1.5))return hair?hair.map(v=>v*(.5+l)):t;return sat>.1?skin.map(v=>v*(.6+l*.75)):t};
    // points that share a small cell become one; the cells grow until few enough triangles are left
    let tri=[],cell=.034;for(let go=0;go<16;go++,cell*=1.12){tri=[];const key=new Map();for(let bi=0;bi<body.length;bi++){const b=body[bi],A=b.A.array,st=b.A.itemSize==3&&!b.A.isInterleavedBufferAttribute?3:0,map=new Int32Array(b.n);if(b.name=='opacity'&&(pl.tud||cell>.05))continue;for(let i=0;i<b.n;i++){const x=st?A[i*3]:b.A.getX(i),y=st?A[i*3+1]:b.A.getY(i),z=st?A[i*3+2]:b.A.getZ(i),e=y>1.42?cell*.66:cell,k=((bi*64+Math.round(x/e)+32)*128+Math.round(y/e))*128+Math.round(z/e)+64;let q=key.get(k);if(q===undefined)key.set(k,q=bi*1e6+i);map[i]=q}
        for(let i=0;i<b.I.length;i+=3){const p=map[b.I[i]],q=map[b.I[i+1]],r=map[b.I[i+2]];if(p!=q&&q!=r&&p!=r)tri.push(p,q,r)}}
      const seen=new Set(),out=[];for(let i=0;i<tri.length;i+=3){const s=[tri[i],tri[i+1],tri[i+2]].sort((a,b)=>a-b).join();if(!seen.has(s)){seen.add(s);out.push(tri[i],tri[i+1],tri[i+2])}}tri=out;await pause();if(tri.length<=NV)break}
    tri.length=min(tri.length,NV);const uses=[...new Set(tri)],ix=new Map(uses.map((q,i)=>[q,i])),N=uses.length,V=new Float32Array(N*3),L=Int32Array.from(tri,q=>ix.get(q));
    const cs=uses.map(q=>paint(body[q/1e6|0],q%1e6).map(v=>Math.round(255*Math.sqrt(min(1,max(0,v))))));const c0=kind*ROWS*W*4;this.col.fill(0,c0,c0+ROWS*W*4);for(let i=0;i<L.length;i++){const c=cs[L[i]];this.col.set([c[0],c[1],c[2],255],c0+i*4)}
    const pose=f=>{P.pose=f==9?'sit':'idle';const s=f<8?1.15:0;P.key=null;P.fade=1;P.sp=s;animate(P,0,s);P.fade=1;P.sp=s;if(f<8)P.ct=f/8*P.mv.clips[P.key].dur;else P.ct=.1;animate(P,0,s);P.root.updateMatrixWorld(true)};
    for(let f=0;f<FR;f++){pose(f);const k=1/P.root.scale.y;uses.forEach((q,i)=>{const b=body[q/1e6|0];b.x.getVertexPosition(q%1e6,w).applyMatrix4(b.x.matrixWorld);V[i*3]=w.x*k;V[i*3+1]=w.y*k;V[i*3+2]=w.z*k});
      const nn=new Float32Array(N*3);for(let i=0;i<L.length;i+=3){const a=L[i]*3,b=L[i+1]*3,c=L[i+2]*3,x1=V[b]-V[a],y1=V[b+1]-V[a+1],z1=V[b+2]-V[a+2],x2=V[c]-V[a],y2=V[c+1]-V[a+1],z2=V[c+2]-V[a+2],X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;for(const j of[a,b,c]){nn[j]+=X;nn[j+1]+=Y;nn[j+2]+=Z}}
      const base=(kind*FR+f)*ROWS*W*4,q8=v=>Math.round((v+1)*127.5);this.pos.fill(0,base,base+ROWS*W*4);for(let i=0;i<L.length;i++){const j=L[i]*3,l=hypot(nn[j],nn[j+1],nn[j+2])||1,a=base+i*4;this.pos[a]=V[j];this.pos[a+1]=V[j+1];this.pos[a+2]=V[j+2];this.pos[a+3]=q8(nn[j]/l)+q8(nn[j+1]/l)*256+q8(nn[j+2]/l)*65536}
      if(f%3==2)await pause()}
    this.tp.needsUpdate=this.tc.needsUpdate=true;this.got[kind]={h:P.root.scale.y,tris:L.length/3};P.root.position.copy(rp);P.root.quaternion.copy(rq);P.pose='idle';P.sp=0;P.key=null;P.fade=1;animate(P,0,0);return L.length/3}
  begin(){this.n=0}
  add(x,y,z,ry,kind,moment){const g=this.got[kind];if(!g||this.n>=this.cap)return false;const i=this.n++*4,A=this.A.array,B=this.B.array;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=ry;B[i]=kind;B[i+1]=moment;B[i+2]=g.h;B[i+3]=0;return true}
  end(){const n=this.g.instanceCount=this.n;this.mesh.visible=n>0;if(n)for(const a of[this.A,this.B]){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}return n}
}
// ---------- things in hands: metres, the grip at the origin, y up ----------
const col=(g,h)=>{const q=(g.index?g.toNonIndexed():g),n=q.attributes.position.count,a=new Float32Array(n*3),c=new T.Color(h);for(let i=0;i<n;i++)c.toArray(a,i*3);q.setAttribute('color',new T.BufferAttribute(a,3));q.deleteAttribute('uv');return q};
const join=L=>{const n=L.reduce((a,g)=>a+g.attributes.position.count,0),o=new T.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(n*3);let i=0;for(const g of L){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o};
const cyl=(r,h,x,y,z,c,r2=r,n=8)=>col(new T.CylinderGeometry(r2,r,h,n).translate(x,y,z),c),ball=(r,x,y,z,c,sx=1,sy=1,sz=1,d=9)=>col(new T.SphereGeometry(r,d,d-2).scale(sx,sy,sz).translate(x,y,z),c),box=(w,h,d,x,y,z,c)=>col(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
const sack=(w,h,d,c)=>{const g=new T.SphereGeometry(1,12,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=y>.35?1-(y-.35)*1.15:1;p.setXYZ(i,p.getX(i)*w/2*max(.12,t)*(1+Math.sin(i*2.3)*.05),y*h/2,p.getZ(i)*d/2*max(.12,t))}g.computeVertexNormals();return col(g.translate(0,-h/2-.05,0),c)};
export const THINGS={ // [geometry, tinted by the owner's colour 0/1]
  umbrella:()=>{const L=[cyl(.006,.86,0,.33,0,0x9a9da0),cyl(.013,.10,0,-.02,0,0x2a2a2a)];const N=8,R=.52,P=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r],v=[];for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,m=(a+b)/2;for(const[r0,y0,r1,y1]of[[0,.78,.30,.72],[.30,.72,R,.57]]){const A=P(a,r0,y0),B=P(b,r0,y0),D=P(a,r1,y1),E=P(b,r1,y1),M=P(m,r1*.95,y1+.012);v.push(...A,...M,...D,...A,...B,...M,...B,...E,...M)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();L.push(col(g,0xffffff));return join(L)},
  bag:()=>join([sack(.27,.32,.17,0xffffff),col(new T.TorusGeometry(.045,.006,4,12).translate(0,-.035,0),0xf4f4f4),ball(.05,.05,-.14,.02,0x4f7f35,1,.8,1,7),ball(.04,-.06,-.13,0,0xc8452a,1,1,1,7)]),
  kopi:()=>join([col(new T.SphereGeometry(.043,10,8).scale(1,1.35,1).translate(0,-.14,0),0x7a4a26),col(new T.ConeGeometry(.03,.07,8).translate(0,-.075,0),0xe9e4da),cyl(.0035,.13,.012,-.04,0,0xd84a5a),cyl(.0025,.09,0,-.02,0,0xb8242a)]),
  paper:()=>join([box(.045,.30,.10,0,0,.02,0xdad5c6),box(.047,.05,.101,0,.08,.02,0x8f8a80)]),
  tote:()=>join([box(.34,.32,.09,0,-.42,0,0xffffff),col(new T.TorusGeometry(.10,.008,4,14,PI).scale(1,2.3,1).translate(0,-.26,.03),0xffffff),col(new T.TorusGeometry(.10,.008,4,14,PI).scale(1,2.3,1).translate(0,-.26,-.03),0xffffff)]),
  box:()=>join([box(.20,.085,.20,0,-.20,0,0xf0ede6),box(.20,.085,.20,0,-.10,0,0xf0ede6),col(new T.TorusGeometry(.05,.005,4,12).scale(1.5,1,1).translate(0,-.03,0),0xe04848)]),
  towel:()=>join([col(new T.TorusGeometry(.095,.028,6,16,PI*1.5).rotateX(PI/2).rotateY(PI*.75).scale(1,.9,1),0xffffff),box(.055,.24,.02,.085,-.11,.075,0xffffff),box(.055,.20,.02,-.085,-.09,.075,0xffffff)]),
  case:()=>join([box(.36,.52,.22,0,-.62,-.02,0xffffff),box(.015,.42,.015,.11,-.18,-.02,0x9a9da0),box(.015,.42,.015,-.11,-.18,-.02,0x9a9da0),box(.24,.02,.02,0,.02,-.02,0x222222)])};
const M4=new T.Matrix4(),C4=new T.Color();let TM;
export class Things{constructor(cap=24){this.cap=cap;this.root=new T.Group();this.root.name='life_things';this.m={}}
  begin(){for(const k in this.m)this.m[k].count=0}
  add(kind,m,hex=0xffffff){let o=this.m[kind];if(!o){const g=THINGS[kind]?.();if(!g)return;TM??=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide});o=this.m[kind]=new T.InstancedMesh(g,TM,this.cap);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,C4.setHex(0xffffff));o.count=0;o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;this.root.add(o)}if(o.count>=this.cap)return;o.setMatrixAt(o.count,m);o.setColorAt(o.count++,C4.setHex(hex))}
  end(){for(const k in this.m){const o=this.m[k];o.visible=o.count>0;if(o.count){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}}}
