// How a meal looks while it is eaten: steam over what comes hot, and the mouthful on the chopsticks, the spoon or in the fingers. Used by js/more/eat.js and hands.js.
import * as T from 'three';
import {instancedBufferAttribute,vec2,vec3,time,fract,sin,cos,uv,smoothstep} from 'three/tsl';
import {HOT} from './dishes.js';
let mat=null;const MAX=22,rnd=i=>{const v=Math.sin(i*78.233+4.1)*43758.5453;return v-Math.floor(v)};
// thin wisps that rise from the middle of the plate, bend and thin out. One material for all dishes; the number of wisps says how hot
const wisp=()=>{if(mat)return mat;const a=new Float32Array(MAX*4);for(let i=0;i<MAX;i++){const w=i*2.4,q=.05*Math.sqrt(rnd(i+9));a.set([Math.sin(w)*q,.022,Math.cos(w)*q,(i*.618)%1],i*4)}
  const b=instancedBufferAttribute(new T.InstancedBufferAttribute(a,4)),t=fract(b.w.add(time.mul(.36))),m=new T.SpriteNodeMaterial({transparent:true,depthWrite:false});
  const bend=sin(t.mul(5).add(b.w.mul(37)).add(time.mul(.5))).mul(t).mul(.028);
  m.positionNode=b.xyz.mul(vec3(t.mul(-.35).add(1),1,t.mul(-.35).add(1))).add(vec3(bend,t.mul(.17),cos(t.mul(4).add(b.w.mul(51))).mul(t).mul(.018)));m.scaleNode=vec2(t.mul(.045).add(.026),t.mul(.075).add(.05));
  m.colorNode=vec3(.96,.97,1);m.opacityNode=smoothstep(.5,.02,uv().sub(.5).length()).mul(t.mul(3.1416).sin()).mul(t.mul(-.45).add(1)).mul(.13);return mat=m};
// s: what js/more/things.js knows of the dish; left; min: minutes of the game since it came
export function steam(s,left=1,min=0){const h=(HOT[s?.o?.f]||0)*left**.5*Math.max(0,1-min/28);const n=Math.round(h*18);if(n<2)return null;const o=new T.Sprite(wisp());o.count=Math.min(MAX,n);o.renderOrder=4;o.userData.held=1;o.raycast=()=>{};return o}
// noodles are drawn into the mouth from below, everything else goes in whole
export function swallow(mo,t){const k=Math.max(0,Math.min(1,(t-1.04)/.26));mo.scale.set(1-.35*k,1-.8*k,1-.35*k);return t>1.3}
// the mouthful rides on the spoon or the chopsticks themselves, or just before the fingers. The hand runs a little behind the place it is sent to, so that place would leave the food in the air. q: how the body stands
const tv=new T.Vector3(),m4=new T.Matrix4();
export const tip=(P,d)=>tv.set(8.6,2.9,0).applyMatrix4(P.N.Bip01_R_Hand.matrixWorld).addScaledVector(d,.062);
export function ride(mo,ut,len,q){if(mo.parent!==ut.g)ut.g.add(mo);mo.position.set(0,0,-len);mo.quaternion.setFromRotationMatrix(m4.extractRotation(ut.g.matrixWorld)).invert().multiply(q)}
