// Light things in the street are real bodies (Jolt Physics, js/jolt.js): a car or a runner knocks them over, they roll, pile up and lie where they come to rest.
// Until something is touched it stays a picture in js/street.js and costs nothing. The engine (0.9 MB) is fetched long after the start, on weak devices only when it is wanted;
// until it is there, and where it cannot run, things simply tip over as before (tip in js/street.js).
import * as T from 'three';import * as W from '../world.js';import {itemsAt,loose} from '../street.js';import {LITE,TINY} from '../lite.js';
const {hypot,min,max,abs,sin,cos}=Math;let A=null,F=null,state=0,slow=0,t0=0,noise=0;const MAX=LITE?14:40,L=[],spare={},people=new Map();
// kilograms, sound, its speed, grip
const KIND={chair:[2.6,'stool',1.1],stool:[1.2,'stool',1.3],stack:[7,'stool',.8],cone:[1.8,'stamp',.8,.8],crate:[1.7,'stamp',1.2],carton:[5,'stamp',.6],bin:[12,'can',.45],bags:[5,'bag',.7,.9],bicycle:[13,'can',.7],brolly:[9,'can',.8],potA:[8,'plate',.6],potB:[11,'plate',.5],gas:[24,'can',.35,.4],board:[7,'stool',.7],wetsign:[1.4,'stamp',1.3]};
const reach=k=>KIND[k]?k=='bicycle'?.45:.16:0;
async function load(){if(state)return;state=1;try{if(typeof WebAssembly!='object')throw Error('no WebAssembly');const[P,E,b]=await Promise.all([import('../jolt.js'),import('../../lib/jolt/jolt.js'),fetch('data/jolt.bin').then(r=>{if(!r.ok)throw Error('jolt.bin '+r.status);return r.arrayBuffer()})]);
    const f=await P.makePhysics(E.default,b,{ground:(x,z)=>W.groundY(x,z),walls:(a,b,c,d)=>W.walls(a,b,c,d,L.map(l=>[l.x0,l.z0]))});const p=me(),b0=f.thing('try',new Float32Array([-.1,0,-.1,.1,0,-.1,0,0,.1,0,.3,0]),1,{x:p.x,y:W.groundY(p.x,p.z)+.5,z:p.z},[0,0,0,1],1);f.push(b0,1,1,0,1,1,1);for(let i=0;i<30;i++)f.step(1/60);f.remove(b0);/* once for nothing: the first throw would stutter */F=f;state=2}catch(e){state=3;console.warn('physics',e.message)}} // 3: it stays as it was before
// ---------- a picture becomes a body and back ----------
const M=new T.Matrix4(),M2=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),v=new T.Vector3(),one=new T.Vector3(1,1,1),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),shapes={};
function picture(k){const s=spare[k]?.pop();if(s)return s;const P=loose.model(k),g=new T.InstancedBufferGeometry();g.index=P.geo.index;for(const n in P.geo.attributes)g.setAttribute(n,P.geo.attributes[n]);for(const n of['iA','iB'])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(4),4));g.instanceCount=1;const m=new T.Mesh(g,P.mat);m.name=$c(["loose ",0],k);m.castShadow=P.shadow;m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;return m}
function take([k,l,i,c]){if(L.length>=MAX&&!room())return 0;const[kg,snd,rate,fr]=KIND[k],a=Array.from(l.subarray(i,i+8)),w=a[7],s=w>0?w:1,lean=w<0&&w>-5?w:0;q.setFromAxisAngle(Y,a[3]).multiply(q2.setFromAxisAngle(Z,lean));
  const pos=shapes[k]??=loose.model(k).geo.attributes.position.array,b=F.thing(k,pos,s,{x:a[0],y:a[1],z:a[2]},[q.x,q.y,q.z,q.w],kg*s**2,{fr:fr||.5}),m=picture(k);for(const n of['iA','iB']){const t=m.geometry.attributes[n];t.array.set(n=='iA'?a.slice(0,4):a.slice(4));t.needsUpdate=true}
  // the shader puts the model at its old place: the matrix leads from there to where it is now
  const from=new T.Matrix4().compose(v.set(a[0],a[1],a[2]),q,one).invert();l[i+7]=0;loose.again();const o={k,l,i,c,b,m,from,snd,rate,kg,w,x0:a[0],z0:a[2],off:W.unpost(a[0],a[2],reach(k)),t:A.tt};L.push(o);draw(o);A.scene.add(m);return kg}
function draw(o){const b=o.b;o.m.matrix.compose(v.set(b.x,b.y,b.z),q.set(...b.q),one).multiply(o.from);o.m.matrixWorldNeedsUpdate=true}
// back: it stands again where the owner of the shop had put it. Without: its street is gone
function away(o,back){const i=L.indexOf(o);if(i>=0)L.splice(i,1);F.remove(o.b);A.scene.remove(o.m);(spare[o.k]??=[]).push(o.m);if(!back)return;o.l[o.i+7]=o.w;for(const p of o.off.o)p.down=0;W.repost(o.off,o.x0,o.z0);loose.again()}
const from=(o,p)=>min(hypot(o.b.x-p.x,o.b.z-p.z),hypot(o.x0-p.x,o.z0-p.z)),me=()=>A.car||A.P.o;
function room(){const p=me();let b=null,m=30;for(const o of L){const d=from(o,p);if(!o.b.on&&d>m){m=d;b=o}}if(b)away(b,1);return!!b}
// ---------- something is touched ----------
// js/vehicles.js asks through tip(): kilograms that were in the way, or 0
function hit(x,z){if(state<2){if(!TINY)load();return 0}if(state>2||A.inside)return 0;let kg=0;for(const t of itemsAt(x,z,reach))kg+=take(t);return kg}
// what flies knocks over what still stands
function chain(){for(const o of[...L])if(o.b.on&&hypot(o.b.vx,o.b.vz)>.7)for(const t of itemsAt(o.b.x,o.b.z,k=>KIND[k]?o.b.R+.5:0))take(t)}
function movers(){const c=A.car,P=A.P,close=(x,z,d)=>L.some(o=>abs(o.b.x-x)<d&&abs(o.b.z-z)<d),car=c=>{const l=c.len/2,w=c.wid/2;return c.k=='bike'?[[.2,.42,l-.08,0,.62,0]]:l>2.6||/van|bus|lorry|truck/.test(c.kind||'')?[[w-.04,.85,l-.03,0,1.15,0]]:[[w-.04,.29,l-.03,0,.5,0],[w-.16,.3,l*.52,0,1.06,-l*.08]]};
  const go=c=>{const g=c.g;if(g&&close(c.x,c.z,c.len/2+5))F.mover(c,c.jolt??=car(c),g.position,[g.quaternion.x,g.quaternion.y,g.quaternion.z,g.quaternion.w])};if(c)go(c);else if(P.root.visible)F.mover('me',{r:.24,h:1.6},{x:P.o.x,y:P.root.position.y+.06,z:P.o.z},[0,0,0,1]);
  for(const o of A.traffic?.c||[])go(o);if(A.myCar&&A.myCar!==c&&A.myCar.g.parent)go(A.myCar);let n=0;for(const p of A.peds||[]){if(n>5)break;const o=p.o;if(p.root&&close(o.x,o.z,1.6)){n++;F.mover(p,{r:.2,h:1.5},{x:o.x,y:p.root.position.y+.06,z:o.z},[0,0,0,1])}}}
// a runner takes light things with them: walking, people go round
function runner(){const P=A.P;if(A.car||!(P.sp>2.6)||P.o.on)return;const a=P.root.rotation.y,x=P.o.x+sin(a)*.5,z=P.o.z+cos(a)*.5,l=itemsAt(x,z,k=>KIND[k]&&KIND[k][0]<14?.42:0);if(!l.length)return;if(state<2){if(!TINY)load();return}for(const t of l){const kg=take(t),o=L.at(-1);if(kg){const s=P.sp*min(.8,2.2/(1+kg*.25));F.push(o.b,sin(a)*s,.9,cos(a)*s,cos(a)*2,0,-sin(a)*2)}}}
function sounds(dt){noise-=dt;for(const o of L){const h=o.b.hit;if(h<1.1||noise>0||A.tt-(o.said||0)<.16)continue;o.said=A.tt;noise=.045;A.Snd.fx(o.snd,{at:[o.b.x,o.b.z],v:min(1,.18+h*.11),rate:o.rate*(.92+Math.random()*.16),far:9})}}
export default{name:'knock',
  init(a){A=a;t0=a.tt;loose.hit=hit},
  street(dt){if(state==0&&!LITE&&A.tt-t0>25)load();if(state==1||state==3)return;runner();if(state<2||!L.length)return;
    if((slow-=dt)<0){slow=1;const p=me();for(const o of[...L])if(!loose.stands(o.c))away(o,0);else if(o.b.lost||from(o,p)>95)away(o,1);F.tidy();if(!L.length)return}
    movers();F.step(dt);chain();for(const o of L)if(o.b.on||!o.lay){draw(o);o.lay=!o.b.on}sounds(dt)},
  newDay(){for(const o of[...L])if(from(o,me())>25)away(o,1)}, // the shops put their things straight in the morning
  test:{get F(){return F},L,load,hit,get state(){return state},get up(){return !!A}}};
