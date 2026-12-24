// Hand-made Ipoh landmarks: one file each in js/lm/. Loads the list, places the light version of all, and swaps in the full model nearby.
import * as T from 'three';import {vec3,positionGeometry} from 'three/tsl';import {night} from './lm/kit.js';
const IDS='station townhall court mosque clock hsbc chartered straits mercantile concubine hanchin fms kongheng masjidindia smi acs convent anderson pasarbesar utc gerbang parade weil majestic angsana convention hospital stadium indera library kintacity station18 panglima stjohn stmichael kallumalai sampohtong keklok peraktong seeni riverfront towboo airport hydro littleindia pomelorow marketlane halelane gerbangroof sunwaysite'.split(' ');
// a landmark that fails to load is left out, and the plain map building stays
const mods=(await Promise.all(IDS.map(i=>Promise.resolve().then(()=>import(`./lm/${i}.js`)).catch(e=>(console.warn('landmark '+i,e.message),null))))).filter(Boolean);
const out=(i,x,z)=>{const c=Math.cos(i.ry||0),s=Math.sin(i.ry||0);return[i.x+x*c+z*s,i.z-x*s+z*c]};
// solid boxes become [x,z,w,d,angle,height] in map metres, angle measured from +x towards +z; a height is given only for low walls that the camera may look over
export const LANDMARKS=mods.map(m=>{const i=m.info;return{...i,m,labelY:i.label,label:[i.x,i.z],enter:i.enter&&out(i,...i.enter),solid:(i.solid||[]).map(s=>[...out(i,s[0],s[1]),s[2],s[3],-(i.ry||0)-(s[4]||0),s[5]])}});
// steps and ramps of a landmark that people can walk up on: height in map metres, or nothing
const DECKS=LANDMARKS.filter(l=>l.deck);export const deckAt=(x,z)=>{for(const l of DECKS){const dx=x-l.x,dz=z-l.z;if(dx*dx+dz*dz>3600||!H)continue;const c=Math.cos(l.ry||0),s=Math.sin(l.ry||0),o=H(l.x,l.z),y=l.deck(dx*c-dz*s,dx*s+dz*c,(a,b)=>H(...out(l,a,b))-o);if(y!==undefined)return o+y}};
const inBox=(s,x,z,g)=>{const c=Math.cos(s[4]),q=Math.sin(s[4]),dx=x-s[0],dz=z-s[1];return Math.abs(dx*c+dz*q)<s[2]/2+g&&Math.abs(-dx*q+dz*c)<s[3]/2+g};
// roofs over railway tracks that the map draws as solid houses: a train would run into their walls. The platform roofs are in js/lm/station.js
const SHEDS=[[-8,-23],[-65,82],[78,-201],[5225,-6131],[5214,-6140]];
// [x,z,radius] kept free of parked motorbikes and street furniture: the neighbour's radio table of the question scene stands there
export const CLEAR=[[600.2,75.55,1.7],[603.07,76.44,1.7],[605.94,77.32,1.7],[608.8,78.2,1.7]];
// true when the plain map building centred at x,z is replaced by a landmark, or must not be drawn
export const covers=(x,z)=>SHEDS.some(s=>Math.abs(s[0]-x)<1&&Math.abs(s[1]-z)<1)||LANDMARKS.some(l=>{const d=Math.hypot(l.x-x,l.z-z);return d<l.hide||d<200&&l.clear2?.(x,z)||d<260&&l.solid.some(s=>s[2]*s[3]>30&&inBox(s,x,z,0))});
// near: the full model is shown inside this distance; cast: it throws its own shadow inside this one, beyond it the light model does
let scene,H;const D={near:300,cast:90};// how a new model gets its shaders ready before it is shown (js/main.js sets it to post.prepare)
export const ready={prepare:null};export const landmarkDetail=(near,cast)=>{D.near=near;D.cast=cast};
const ghost=new T.MeshBasicNodeMaterial();ghost.positionNode=vec3(0);ghost.castShadowPositionNode=positionGeometry; // folded to nothing for the camera, whole for the shadow
const put=(l,g)=>{g.position.set(l.x,H(l.x,l.z),l.z);g.rotation.y=l.ry||0;scene.add(g);return g},gone=g=>{scene.remove(g);g.traverse(o=>o.geometry?.dispose())};
const meshes=(g,f)=>g.traverse(o=>o.isMesh&&f(o));
export function buildLandmarks(s,h){scene=s;H=h;for(const l of LANDMARKS)try{l.far=put(l,l.m.far(h));meshes(l.far,o=>{o.userData.m=o.material;o.castShadow=true})}catch(e){console.warn('far '+l.id,e.message)}}
function show(l,d){if(l.near)l.near.visible=!!l.up;const near=!!l.near&&!!l.up,cast=near&&d<D.cast+(l.casts?15:0);if(l.far){l.far.visible=near?!cast&&d<D.near:d<5000;if(l.ghost!==near){l.ghost=near;meshes(l.far,o=>o.material=near?ghost:o.userData.m)}}
  if(near&&l.casts!==cast){l.casts=cast;meshes(l.near,o=>{o.userData.c??=o.castShadow;o.castShadow=cast&&o.userData.c})}}
// call every frame: builds at most one full model per call and says if it did; shortcut: built on the main thread, move to a worker if it stutters on slow phones
export function updateLandmarks(p,n=0,now=0){night.value=n;let best=null,bd=D.near,busy=0;for(const l of LANDMARKS){const d=Math.hypot(l.x-p.x,l.z-p.z)-(l.clear||0)*.5;if(l.near&&d>D.near*1.35){gone(l.near);l.near=null;l.up=0;l.casts=undefined}if(l.near&&!l.up)busy=1;if(!l.near&&!l.bad&&d<bd){bd=d;best=l}show(l,d)}
  if(best&&(now||!busy||!ready.prepare)){try{const g=best.near=put(best,best.m.build(H));if(ready.prepare&&!now){best.up=0;ready.prepare(g).then(()=>{if(best.near===g)best.up=1})}else best.up=1;show(best,bd)}catch(e){best.bad=1;console.warn('near '+best.id,e.message)}}return!!best}
