// Hand-made Ipoh landmarks: one file each in js/lm/. Loads the list, places the light version of all, and swaps in the full model nearby.
import * as T from 'three';import {vec3,positionGeometry} from 'three/tsl';import {night} from './lm/kit.js';import {lay,lift} from './floor.js';import {feet} from './lm/feet.js';import {openAll} from './lm/hours.js';import {PIERS} from './lm/piers.js';
const IDS='station townhall court mosque clock hsbc chartered straits mercantile concubine hanchin fms kongheng masjidindia smi acs convent anderson pasarbesar utc gerbang parade weil majestic angsana convention hospital stadium indera library kintacity station18 panglima stjohn stmichael kallumalai sampohtong keklok peraktong seeni riverfront towboo airport hydro littleindia pomelorow marketlane halelane gerbangroof sunwaysite cinema lostworld gununglang riverwalk drpark hospmain'.split(' ');
// a landmark that fails to load is left out, and the plain map building stays
const mods=(await Promise.all(IDS.map(i=>Promise.resolve().then(()=>import(`./lm/${i}.js`)).catch(e=>(console.warn($c(["landmark ",0],i),e.message),null))))).filter(Boolean);
const out=(i,x,z)=>{const c=Math.cos(i.ry||0),s=Math.sin(i.ry||0);return[i.x+x*c+z*s,i.z-x*s+z*c]};
// solid boxes become [x,z,w,d,angle,height] in map metres, angle measured from +x towards +z; a height is given only for low walls that the camera may look over
export const LANDMARKS=mods.map(m=>{const i=m.info;return{...i,m,labelY:i.label,label:[i.x,i.z],enter:i.enter&&out(i,...i.enter),solid:[...(i.solid||[]),...(PIERS[i.id]||[])].map(s=>[...out(i,s[0],s[1]),s[2],s[3],-(i.ry||0)-(s[4]||0),s[5]])}});
for(const l of LANDMARKS)if(/^(gerbang|gerbangroof|cinema|sampohtong|keklok|peraktong|parade)$/.test(l.id))l.own=1; // their ways in, with hours, are in js/places (the mall: js/main.js); no second plain door beside them
// steps and ramps of a landmark that people can walk up on: height in map metres, or nothing
const DECKS=LANDMARKS.filter(l=>l.deck);export const deckAt=(x,z)=>{for(const l of DECKS){if(l.floor)continue;const dx=x-l.x,dz=z-l.z;if(dx*dx+dz*dz>3600||!H)continue;const c=Math.cos(l.ry||0),s=Math.sin(l.ry||0),o=H(l.x,l.z),y=l.deck(dx*c-dz*s,dx*s+dz*c,(a,b)=>H(...out(l,a,b))-o);if(y!==undefined)return o+y}};
const inBox=(s,x,z,g)=>{const c=Math.cos(s[4]),q=Math.sin(s[4]),dx=x-s[0],dz=z-s[1];return Math.abs(dx*c+dz*q)<s[2]/2+g&&Math.abs(-dx*q+dz*c)<s[3]/2+g};
// roofs over railway tracks that the map draws as solid houses: a train would run into their walls. The platform roofs are in js/lm/station.js
const SHEDS=[[-8,-23],[-65,82],[78,-201],[5225,-6131],[5214,-6140]];
// [x,z,radius] kept free of parked motorbikes and street furniture: the neighbour's radio table of the question scene stands there
export const CLEAR=[[600.2,75.55,1.7],[603.07,76.44,1.7],[605.94,77.32,1.7],[608.8,78.2,1.7],/* yard behind Ipoh Parade and the lane to it */[1848.5,258,8],[1840,262,8],[1859.4,256.0,9],[1870.7,257.4,8],[1882.6,255.7,9],[1896.4,253.7,9]];
// true when the plain map building centred at x,z is replaced by a landmark, or must not be drawn
export const covers=(x,z,L=LANDMARKS)=>SHEDS.some(s=>Math.abs(s[0]-x)<1&&Math.abs(s[1]-z)<1)||L.some(l=>{const a=l.x-x,b=l.z-z,d=a*a+b*b;return d<l.hide*l.hide||d<4e4&&l.clear2?.(x,z)||d<67600&&l.solid.some(s=>s[2]*s[3]>30&&inBox(s,x,z,0))});
// the few landmarks that covers() can find within r of a point
export const lmNear=(x,z,r)=>LANDMARKS.filter(l=>Math.hypot(l.x-x,l.z-z)<r+Math.max(260,l.hide||0));
// near: the full model is shown inside this distance; cast: it throws its own shadow inside this one, beyond it the light model does
let scene,H;const D={near:300,cast:90};// how a new model gets its shaders ready before it is shown (js/main.js sets it to post.prepare)
export const ready={prepare:null};export const landmarkDetail=(near,cast)=>{D.near=near;D.cast=cast};
const ghost=new T.MeshBasicNodeMaterial();ghost.positionNode=vec3(0);ghost.castShadowPositionNode=positionGeometry; // folded to nothing for the camera, whole for the shadow
const put=(l,g)=>{g.position.set(l.x,H(l.x,l.z),l.z);g.rotation.y=l.ry||0;try{feet(l,g,H)}catch(e){console.warn($c(["feet ",0],l.id),e.message)}scene.add(g);return g},gone=g=>{scene.remove(g);lift(g.userData.floor);g.traverse(o=>o.geometry?.dispose())};
// the paving, steps and platforms of a full model, up to 2.6 m over the land, for js/floor.js; a few milliseconds a call
function* floors(l,g){if(l.m.walk){g.userData.floor=lay(...l.m.walk());l.floor=1;return} // a landmark that knows its own floors
  const P=[],v=[0,1,2].map(()=>new T.Vector3());g.updateMatrixWorld(true);const L=[];g.traverse(o=>{if(o.isMesh&&!o.parent.userData.hours&&!o.isInstancedMesh&&o.geometry.attributes.position&&o.material.depthWrite!==false)L.push(o)});let t0=performance.now();
  for(const o of L){const p=o.geometry.attributes.position,I=o.geometry.index?.array,e=I?I.length:p.count,M=o.matrixWorld,m=M.elements,up=m[5]>.99&&Math.abs(m[1])+Math.abs(m[9])<.02;if(o.geometry.boundingBox===null)o.geometry.computeBoundingBox();if(up&&o.geometry.boundingBox.min.y+m[13]-g.position.y>9)continue;
    for(let i=0;i+2<e;i+=3){if(i%6000==0&&performance.now()-t0>3){yield;t0=performance.now()}const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;if(up){const y=p.getY(a);if(Math.abs(y-p.getY(b))>1.5||y+m[13]-g.position.y>9)continue}
      const[A,B,C]=v;A.fromBufferAttribute(p,a).applyMatrix4(M);B.fromBufferAttribute(p,b).applyMatrix4(M);C.fromBufferAttribute(p,c).applyMatrix4(M);const ux=B.x-A.x,uy=B.y-A.y,uz=B.z-A.z,wx=C.x-A.x,wy=C.y-A.y,wz=C.z-A.z,ny=uz*wx-ux*wz;if((o.material.side==2?Math.abs(ny):ny)<=1e-4)continue;const nx=uy*wz-uz*wy,nz=ux*wy-uy*wx;if(Math.abs(ny)<.7*Math.hypot(nx,nz))continue;
      const h=H((A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3),hi=Math.max(A.y,B.y,C.y);if(hi<h-.5||Math.min(A.y,B.y,C.y)>h+2.6)continue;P.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z)}}
  if(l.near===g){const n=P.length/3,ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i;g.userData.floor=n?lay(new Float32Array(P),ix):null;l.floor=1}}
const meshes=(g,f)=>g.traverse(o=>o.isMesh&&f(o));
const late=[];let beat=0;const light=l=>{try{l.far=put(l,l.m.far(H));meshes(l.far,o=>{o.userData.m=o.material;o.castShadow=true})}catch(e){console.warn($c(["far ",0],l.id),e.message)}};
// from: {x,z} where a light device starts. What stands more than 900 m from there gets its light version after the first step, one every few pictures, nearest first
export function buildLandmarks(s,h,from){scene=s;H=h;const d=l=>Math.hypot(l.x-from.x,l.z-from.z);for(const l of LANDMARKS)if(from&&d(l)>900)late.push(l);else light(l);if(from)late.sort((a,b)=>d(b)-d(a))}
function show(l,d){if(l.near)l.near.visible=!!l.up;const near=!!l.near&&!!l.up,cast=near&&d<D.cast+(l.casts?15:0);if(l.far){l.far.visible=near?!cast&&d<D.near:d<5000;if(l.ghost!==near){l.ghost=near;meshes(l.far,o=>o.material=near?ghost:o.userData.m)}}
  if(near&&l.casts!==cast){l.casts=cast;meshes(l.near,o=>{o.userData.c??=o.castShadow;o.castShadow=cast&&o.userData.c})}}
// a landmark with more() keeps its full model in a file of its own: fetched from 700 m on, or a while after the start. 2: ready, 1: on its way, 0: not asked
let begun=0;const due=(l,d)=>{if(l.m.build||l.full)return 2;const t=performance.now();if(t>(l.ask||0)&&(d<700||begun&&t>begun+2e4)){l.ask=1e12;l.m.more().then(m=>l.full=m,e=>{l.ask=performance.now()+2e4;console.warn($c(["later ",0],l.id),e.message)})}return l.ask>1e11?1:0};
// call every frame: builds at most one full model per call and says if it did; shortcut: built on the main thread, move to a worker if it stutters on slow phones
export function updateLandmarks(p,n=0,now=0,lim=1e9){night.value=n;if(late.length&&lim>1e8&&(now||!(++beat%6)))light(late.pop());if(!now)begun||=performance.now();let best=null,bd=Math.min(D.near,lim),busy=0,laid=0,owe=0;for(const l of LANDMARKS){const d=Math.hypot(l.x-p.x,l.z-p.z)-(l.clear||0)*.5;if(l.near&&d>D.near*1.35){gone(l.near);l.near=null;l.up=l.floor=0;l.fj=null;l.casts=undefined}if(l.near&&!l.up)busy=1;if(l.fj&&!laid){if(!now)laid=1;do{if(l.fj.next().done){l.fj=null;break}}while(now)}if(!l.near&&!l.bad){const q=due(l,d);if(q>1&&d<bd){bd=d;best=l}else if(q==1&&d<Math.min(D.near,lim))owe=1}show(l,d)}
  if(best&&(now||!busy||!ready.prepare)){try{const g=best.near=put(best,(best.full||best.m).build(H));best.floor=0;best.fj=floors(best,g);if(now){while(!best.fj.next().done);best.fj=null}if(ready.prepare&&!now){best.up=0;const shut=openAll(g);ready.prepare(g).then(()=>{shut();if(best.near===g)best.up=1})}else best.up=1;show(best,bd)}catch(e){best.bad=1;console.warn($c(["near ",0],best.id),e.message)}}return!!best||!!now&&!!owe}
