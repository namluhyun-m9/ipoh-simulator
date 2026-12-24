// What a room shows beyond its door: a picture of the real street, taken from the place of that door, with its time, weather and light.
// One picture for all rooms (512 wide on phones and at quality 0, else 1280), taken on entering and again when the hour, the light or the rain has changed.
import * as T from 'three';
import {texture,uniform,positionWorld,materialColor,vec2,vec3,vec4,float,fract,floor,sin,smoothstep,step,time,mix} from 'three/tsl';
import {bays} from './facade.js';import {LITE} from './lite.js';
const TH=1.19,uV=uniform(.6),C=new T.Vector3(),uC=uniform(C),uR=uniform(0),EYE=1.6;let rt=null,cam=null,last=null,src=null,quad=null;
// the front wall next to a player who stands at a door: middle of the bay (shophouses) or the point of the wall before him, with the way it faces
export function place(W,x,z){let m=7,r=null;for(const b of W.nearB(x,z,7,1))for(const e of b.E||[]){if(!e.f||e.L<1.5)continue;const X=x-e.x,Z=z-e.z,u=Math.max(0,Math.min(e.L,X*e.nz-Z*e.nx)),w=X*e.nx+Z*e.nz,d=Math.hypot(X-u*e.nz,Z+u*e.nx)+(e.f==2||b.st?0:1.5);if(w<-3||d>=m)continue;m=d;const n=bays(e.L),q=b.st==0&&e.f==2?(Math.min(n-1,Math.floor(u/e.L*n))+.5)*e.L/n:u,o=b.st==0?.15:2.4;
    r={x:e.x+q*e.nz+o*e.nx,z:e.z-q*e.nx+o*e.nz,nx:e.nx,nz:e.nz,old:b.st==0}}
  if(!r)return null;const a=W.roadAt(r.x,r.z,30);r.y=W.H(r.x,r.z)+EYE+.12;r.d=Math.max(9,Math.min(26,a?a.d*2:14));return r}
const live=c=>[c.hour,c.st.night,c.st.rain];
function shoot(c,p){const{R,scene,cam:pc,post,hide}=c,A=post.aspect||pc.aspect,w=post.aspect&&!LITE?1280:512,h=Math.round(Math.min(w,w/A));cam??=new T.PerspectiveCamera();cam.aspect=A;uV.value=TH/A;cam.fov=2*Math.atan(TH/A)*180/Math.PI;cam.near=pc.near;cam.far=pc.far;cam.updateProjectionMatrix();cam.layers.mask=pc.layers.mask;cam.position.set(p.x,p.y,p.z);cam.lookAt(p.x+p.nx,p.y,p.z+p.nz);cam.updateMatrixWorld();
  const H=hide.filter(o=>o?.visible);for(const o of H)o.visible=false;
  try{const t=post.snap(scene,cam);
    if(t){if(!rt?.isRenderTarget||rt.height!=h){rt?.dispose();rt=new T.RenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false})}if(src!==t){src=t;quad?.material.dispose();const m=new T.MeshBasicNodeMaterial({depthTest:false,depthWrite:false});m.colorNode=vec4(texture(t).rgb,1);quad=new T.QuadMesh(m)}const a=R.getRenderTarget(),m=R.getMRT();R.setMRT(null);R.setRenderTarget(rt);quad.render(R);R.setRenderTarget(a);R.setMRT(m)}
    else{const e=R.toneMappingExposure;R.toneMappingExposure=.75;R.render(scene,cam);R.toneMappingExposure=e;if(!rt?.isCanvasTexture||rt.image.height!=h){rt?.dispose();const k=document.createElement('canvas');k.width=w;k.height=h;rt=new T.CanvasTexture(k);rt.colorSpace=T.SRGBColorSpace;rt.generateMipmaps=false;rt.minFilter=T.LinearFilter}rt.image.getContext('2d').drawImage(R.domElement,0,0,w,h);rt.needsUpdate=true}
    const t2=rt.isRenderTarget?rt.texture:rt;t2.wrapS=t2.wrapT=T.MirroredRepeatWrapping}finally{for(const o of H)o.visible=true}last={p,k:live(c)}}
// c: {R, scene, cam, post, hide [objects that are not in the picture], st sky.st, hour}. Take the picture before the room is built, then dress() the room
export function take(c,p){try{shoot(c,p);return true}catch(e){console.warn('view',e.message);last=null;return false}}
export function dress(room){try{put(room)}catch(e){console.warn('view',e.message)}}
function put(room){const out=room.scene.userData.out;if(!last||!out)return;const p=last.p,low=!rt.isRenderTarget,Z=room.D/2;C.set(0,EYE,Z+2.6);uC.value=C;
  const m=new T.MeshBasicNodeMaterial(),g=positionWorld.sub(uC).toVar(),z=g.z.max(.25),q=vec2(float(.5).sub(g.x.div(z).div(2*TH)),g.y.div(z).div(uV.mul(2)).mul(low?1:-1).add(.5)).toVar(),v=vec2(q.x.mul(190),q.y.mul(5)),r=fract(sin(floor(v.x).mul(12.9898)).mul(43758.5453)).toVar(),
    drop=smoothstep(.90,.99,fract(v.y.add(r.mul(7)).add(time.mul(low?r.add(1.7):r.add(1.7).negate())))).mul(step(.55,r)).mul(smoothstep(.5,.2,fract(v.x).sub(.5).abs())).mul(uR).mul(.16).toVar(),c0=texture(low?rt:rt.texture,q).rgb,c=low?c0.div(c0.mul(-.80).add(1.03)).mul(.75).pow(.85).mul(1.11):c0.mul(1.12);m.colorNode=mix(c,c.mul(1.3).add(.10),drop);uR.value=last.k[2];
  const w=p.d*TH*3.4,h=p.d*1.6,V=[],I=[0,1,2,0,2,3,4,5,6,4,6,7],G=new T.BufferGeometry(),y0=-.12,z0=Z+2.62,z1=Z+2.6+p.d;V.push(w/2,y0,z1,-w/2,y0,z1,-w/2,h,z1,w/2,h,z1,-w/2,y0,z0,-w/2,y0,z1,w/2,y0,z1,w/2,y0,z0);G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setAttribute('normal',new T.Float32BufferAttribute(V.map((_,i)=>i<12?(i%3==2?-1:0):(i%3==1?1:0)),3));G.setAttribute('uv',new T.Float32BufferAttribute(new Array(16).fill(0),2));G.setIndex(I);m.side=T.DoubleSide;
  out.geometry.dispose();out.geometry=G;out.material=m;out.position.set(0,0,0);out.rotation.set(0,0,0);out.frustumCulled=false;out.renderOrder=9;
  // the barred side windows of a row house look into a light well, not on a street
  const s=room.scene.children.find(o=>o!==out&&o.isMesh&&o.material.isMeshBasicMaterial&&Math.abs(o.position.x)>room.W/2+6);let sm;if(p.old&&s&&room.kind=='cafe'){sm=new T.MeshBasicNodeMaterial();const y=positionWorld.y,z2=positionWorld.z,n=fract(sin(floor(z2.mul(1.4)).mul(12.99)).mul(4375.5));sm.colorNode=materialColor.mul(vec3(.36,.345,.29)).mul(smoothstep(-1.5,4.5,y).mul(.65).add(.3)).mul(n.mul(.05).add(.95));sm.color.copy(s.material.color);s.material=sm;s.position.x=Math.sign(s.position.x)*(room.W/2+1.5);s.scale.x=(room.D-1)/54}
  const off=room.dispose;room.dispose=()=>{off();m.dispose();sm?.dispose()};room.view=p}
// every frame inside: a new picture only when the world outside looks different
export function tick(c,room){if(!room.view||!last)return;uR.value=c.st.rain;const v=room.view;if(v.left){if(v.left()&&(v.n=(v.n||0)+1)<4000)return;v.left=null;take(c,v);return}const k=live(c),o=last.k;if(Math.abs(k[0]-o[0])>.75||Math.abs(k[1]-o[1])>.12||Math.abs(k[2]-o[2])>.35)take(c,room.view)}
