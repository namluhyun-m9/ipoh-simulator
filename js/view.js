// What a room shows beyond its door: the real street before that door, with its time, weather and light.
// The street is drawn from where the player's own eye would be behind the real wall, cut off at the edge of the walkway, so everything near and far stands where it is.
// Strong computers draw it again whenever the eye moves and the door is in sight (only then). Phones and slow computers keep one picture (512 wide on phones),
// laid by direction from that eye on the ground and a far wall, and draw a new one a few times a second while the eye moves, a sharper one once it rests, none while nothing changes.
import * as T from 'three';
import {texture,uniform,positionWorld,materialColor,vec2,vec3,vec4,fract,floor,sin,smoothstep,step,time,mix} from 'three/tsl';
import {bays} from './facade.js';import {LITE} from './lite.js';
const EYE=1.6,OUT=2.6,uR=uniform(0),uE=uniform(new T.Vector3()),uS=uniform(new T.Vector4()),E=new T.Vector3(),e0=new T.Vector3(),v=new T.Vector3(),has=(a,b)=>a[0]<=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]>=b[3],area=r=>(r[1]-r[0])*(r[3]-r[2]);
let rt=null,src=null,quad=null,last=null,eye=null;
// live.on: a new picture for every step of the eye. Goes off for good when the computer cannot hold 37 pictures a second with it
export const live={on:!LITE,ms:16,n:0,shots:0,gap:300};
// a camera that looks straight out of the house; r = what it sees one metre away [left, right, down, up]
class Eye extends T.PerspectiveCamera{updateProjectionMatrix(){const r=this.r,n=this.near;if(!r)return super.updateProjectionMatrix();this.projectionMatrix.makePerspective(r[0]*n,r[1]*n,r[3]*n,r[2]*n,n,this.far,this.coordinateSystem,this.reversedDepth);this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}}
// the front wall next to a player who stands at a door: middle of the bay (shophouses) or the point of the wall before him, with the way it faces
export function place(W,x,z){let m=7,r=null;for(const b of W.nearB(x,z,7,1))for(const e of b.E||[]){if(!e.f||e.L<1.5)continue;const X=x-e.x,Z=z-e.z,u=Math.max(0,Math.min(e.L,X*e.nz-Z*e.nx)),w=X*e.nx+Z*e.nz,d=Math.hypot(X-u*e.nz,Z+u*e.nx)+(e.f==2||b.st?0:1.5);if(w<-3||d>=m)continue;m=d;const n=bays(e.L),q=b.st==0&&e.f==2?(Math.min(n-1,Math.floor(u/e.L*n))+.5)*e.L/n:u,o=b.st==0?.15:2.4;
    r={x:e.x+q*e.nz+o*e.nx,z:e.z-q*e.nx+o*e.nz,nx:e.nx,nz:e.nz,old:b.st==0}}
  if(!r)return null;if(!r.old){const q=W.roadAt(r.x,r.z,12,r=>r.c>0&&r.c<9||r.c==16);if(q){const b=Math.max(0,Math.min(2.25,q.r.w-.1-q.d));r.x-=b*r.nx;r.z-=b*r.nz}} // a road close by: the picture begins before it, or it cuts the cars open
  const a=W.roadAt(r.x,r.z,30);r.y=W.H(r.x,r.z)+EYE+.12;r.d=Math.max(9,Math.min(26,a?a.d*2:14));return r}
const state=c=>[c.hour,c.st.night,c.st.rain];
// c: {R, scene, cam, post, hide [objects that are not in the picture], st sky.st, hour}. p: place(). Where the room stands, kept until dress()
export function take(c,p){last={p,c,k:state(c),t:0,e:new T.Vector3(),r:null};return true}
function shoot(c,e,r,z0){const{R,scene,cam:pc,post,hide}=c,p=last.p,s=p.nx,k=p.nz,A=post.aspect||R.domElement.width/R.domElement.height,big=live.on,dz=e.z-z0,w=LITE?512:big?Math.min(1920,R.domElement.width):1280,h=LITE?384:big?Math.round(w/A):720;
  eye??=new Eye();eye.r=r;eye.fov=2*Math.atan((r[3]-r[2])/2)*180/Math.PI;eye.near=-dz;eye.far=pc.far;eye.layers.mask=pc.layers.mask;eye.updateProjectionMatrix();eye.position.set(p.x+e.x*k+dz*s,p.y-EYE+e.y,p.z-e.x*s+dz*k);eye.rotation.set(0,Math.atan2(s,k)+Math.PI,0);eye.updateMatrixWorld();
  const H=hide.filter(o=>o?.visible),a=R.getRenderTarget(),m=R.getMRT();for(const o of H)o.visible=false;if(rt.width!=w||rt.height!=h)rt.setSize(w,h);
  try{const t=post.snap(scene,eye);R.setMRT(null);R.setRenderTarget(rt);if(!t)R.render(scene,eye);else{if(src!==t){src=t;quad?.material.dispose();const m=new T.MeshBasicNodeMaterial({depthTest:false,depthWrite:false});m.colorNode=vec4(texture(t).rgb,1);quad=new T.QuadMesh(m)}quad.render(R)}}
  finally{R.setRenderTarget(a);R.setMRT(m);for(const o of H)o.visible=true}
  uE.value.copy(e);uS.value.set(r[0],r[2],r[1]-r[0],r[3]-r[2]);last.e.copy(e);last.r=r;last.k=state(c);last.t=performance.now();live.shots++}
const whole=(c,V)=>{E.set(0,EYE,V.Z-3.2);shoot(c,E,seen(V,E,null,1.6,.6),V.z0)};
export function dress(room){try{put(room)}catch(e){console.warn('view',e.message)}}
function put(room){const out=room.scene.userData.out;if(!last||!out)return;const p=last.p,Z=room.D/2,z0=Z+OUT;rt??=new T.RenderTarget(LITE?512:1280,LITE?384:720,{type:T.HalfFloatType,generateMipmaps:false});uR.value=last.k[2];
  // the wall's openings as one rectangle, seen from the room: left, right, bottom, top
  const f=room.scene.userData.front||[[0,0,room.W-.7,3.25]],O=[Math.min(...f.map(q=>-q[0]-q[2]/2))-.1,Math.max(...f.map(q=>-q[0]+q[2]/2))+.1,Math.min(...f.map(q=>q[1])),Math.max(...f.map(q=>q[1]+q[3]))+.1];
  // each point of the ground and of the far wall takes the colour that lies in its direction from the eye that saw the picture
  const m=new T.MeshBasicNodeMaterial(),g=positionWorld.sub(uE).toVar(),t=vec2(g.x.negate(),g.y).div(g.z.max(.05)).toVar(),q=t.sub(uS.xy).div(uS.zw).toVar(),v=t.mul(vec2(80,2.1)).toVar(),r=fract(sin(floor(v.x).mul(12.9898)).mul(43758.5453)).toVar(),
    drop=smoothstep(.90,.99,fract(v.y.add(r.mul(7)).add(time.mul(r.add(1.7))))).mul(step(.55,r)).mul(smoothstep(.5,.2,fract(v.x).sub(.5).abs())).mul(uR).mul(.16).toVar(),c=texture(rt.texture,vec2(q.x,q.y.oneMinus())).rgb.mul(1.12).toVar();m.colorNode=mix(c,c.mul(1.3).add(.10),drop);
  const w=(p.d+6)*5,h=(p.d+8)*2.4,V=[],I=[0,1,2,0,2,3,4,5,6,4,6,7],G=new T.BufferGeometry(),y0=-.12,za=z0+.02,z1=z0+p.d;V.push(w/2,y0,z1,-w/2,y0,z1,-w/2,h,z1,w/2,h,z1,-w/2,y0,za,-w/2,y0,z1,w/2,y0,z1,w/2,y0,za);G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setAttribute('normal',new T.Float32BufferAttribute(V.map((_,i)=>i<12?(i%3==2?-1:0):(i%3==1?1:0)),3));G.setAttribute('uv',new T.Float32BufferAttribute(new Array(16).fill(0),2));G.setIndex(I);m.side=T.DoubleSide;
  out.geometry.dispose();out.geometry=G;out.material=m;out.position.set(0,0,0);out.rotation.set(0,0,0);out.frustumCulled=false;out.renderOrder=9;
  // the painted outlook of the side windows ends where the street begins: it stood 20 m out into the street and showed through the glass front as a green board
  for(const q of room.scene.children)if(q!==out&&q.isMesh&&q.material.isMeshBasicMaterial&&Math.abs(q.position.x)>room.W/2+6&&q.geometry.parameters?.width==54){const k=Math.sign(q.position.x),{position:P,uv:U}=q.geometry.attributes;for(let i=0;i<P.count;i++){const x=Math.min(P.getX(i)*k,z0)*k;U.setX(i,x/54+.5);P.setX(i,x)}P.needsUpdate=U.needsUpdate=true}
  // the barred side windows of a row house look into a light well, not on a street
  const s=room.scene.children.find(o=>o!==out&&o.isMesh&&o.material.isMeshBasicMaterial&&Math.abs(o.position.x)>room.W/2+6);let sm;if(p.old&&s&&room.kind=='cafe'){sm=new T.MeshBasicNodeMaterial();const y=positionWorld.y,z2=positionWorld.z,n=fract(sin(floor(z2.mul(1.4)).mul(12.99)).mul(4375.5));sm.colorNode=materialColor.mul(vec3(.36,.345,.29)).mul(smoothstep(-1.5,4.5,y).mul(.65).add(.3)).mul(n.mul(.05).add(.95));sm.color.copy(s.material.color);s.material=sm;s.position.x=Math.sign(s.position.x)*(room.W/2+1.5);s.scale.x=(room.D-1)/54}
  const off=room.dispose;room.dispose=()=>{off();m.dispose();sm?.dispose()};const o={p,O,Z,z0};whole(last.c,o);last.c=null;room.view=o} // the first one before the room photographs itself for its soft light
// what the eye e can see of the street one metre away: through the openings, and on the screen if a camera is given
function seen(V,e,cam,lim,more=0){const d=Math.max(.3,V.Z-e.z),k=more/d,r=[(e.x-V.O[1])/d-k,(e.x-V.O[0])/d+k,Math.max((V.O[2]-e.y)/d,(-.16-e.y)/(V.z0-e.z))-k*.3,(V.O[3]-e.y)/d+k*.4];if(e.z>V.Z-.3){r[0]=-lim;r[1]=lim;r[2]=(-.16-e.y)/(V.z0-e.z);r[3]=lim}
  if(cam){let a=99,b=-99,c=99,f=-99;for(let i=0;i<16;i++){const q=i%4/2-1,s=i>>2;v.set(s==0?q:s==1?1:s==2?-q:-1,s==0?-1:s==1?q:s==2?1:-q,.5).unproject(cam).sub(cam.position).normalize();const x=v.z>.05?-v.x/v.z:-Math.sign(v.x)*99,y=v.y/Math.max(.05,v.z);a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);f=Math.max(f,y)}r[0]=Math.max(r[0],a);r[1]=Math.min(r[1],b);r[2]=Math.max(r[2],c);r[3]=Math.min(r[3],f)}
  r[0]=Math.max(r[0],-lim);r[1]=Math.min(r[1],lim);r[2]=Math.max(r[2],-lim);r[3]=Math.min(r[3],lim);return r[1]-r[0]>.002&&r[3]-r[2]>.002?r:null}
// every frame inside, after the camera has moved
export function tick(c,room){const V=room.view;if(!V||!last)return;const p=V.p,now=performance.now(),dt=Math.min(200,now-(V.now||now));V.now=now;uR.value=c.st.rain;c.cam.updateMatrixWorld();E.copy(c.cam.position);E.z=Math.min(E.z,V.z0-.3);
  let must=!last.r;if(p.left&&(!p.left()||(p.n=(p.n||0)+1)>4000)){p.left=null;must=true}const k=state(c),o=last.k,on=live.on,z=on?.2:1;must||=Math.abs(k[0]-o[0])>.75*z||Math.abs(k[1]-o[1])>.12*z||Math.abs(k[2]-o[2])>.35*z;
  const go=E.distanceTo(last.e),v0=E.distanceTo(e0)/Math.max(.001,dt/1e3),s=seen(V,E,c.cam,on?3:1.6),was=V.on;e0.copy(E);V.on=!!s;
  try{if(on){if(!s){V.ran=0;if(must)whole(c,V);return}const x=(s[1]-s[0])*.05,y=(s[3]-s[2])*.05,r=[s[0]-x,s[1]+x,s[2]-y,s[3]+y];
      if(must||go>.003||!has(last.r,s)||area(last.r)>1.6*area(r)){shoot(c,E,r,V.z0);if(V.ran){live.ms+=(dt-live.ms)*.06;if(++live.n>30&&live.ms>27)live.on=false}V.ran=1}else V.ran=0}
    // else at most every 120 ms, and only as often as costs an eighth of the time: the whole opening while eye or view move, and once they rest a sharp one of what is on the screen
    else{const t=now-last.t;if(V.shot){V.dear=Math.max(V.dear||0,dt-(V.dt||dt));if(--V.shot==0){live.gap=Math.max(120,Math.min(900,live.gap*.6+V.dear*8*.4));V.dear=0}}else V.dt=(V.dt||dt)*.9+dt*.1;
      const S=V.s;V.s=s;V.rest=s&&S&&v0<.05&&s.reduce((a,x,i)=>a+Math.abs(x-S[i]),0)<.01?(V.rest||0)+1:0;if(!s&&!must)return;const n0=live.shots;
      if(!must&&V.rest>2){const x=(s[1]-s[0])*.08,y=(s[3]-s[2])*.08,r=[s[0]-x,s[1]+x,s[2]-y,s[3]+y];if(t>live.gap&&(go>.03||!has(last.r,s)||area(last.r)>1.5*area(r)))shoot(c,E,r,V.z0)}
      else if(must||t>120&&(!has(last.r,s)||go>.2&&!was)||t>live.gap&&go>.25)shoot(c,E,seen(V,E,null,1.6,.6),V.z0);
      if(live.shots>n0)V.shot=2}}
  catch(e){console.warn('view',e.message);room.view=null}}
