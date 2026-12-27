// Real physics for loose things: Jolt Physics by Jorrit Rouwe (MIT), the engine behind big console games, in its web version (lib/jolt).
// This file knows nothing about the game and imports nothing, so node can test it: ground(x,z) and walls(x0,z0,x1,z1) are handed in.
// The world is only as big as it must be: a square of ground with its walls is made when something rolls there and thrown away when nothing is left.
const N=32,CELL=.35,TILE=(N-1)*CELL,{floor,min,max,hypot,abs}=Math,STILL=0,THING=1,MOVER=2;
export const STEP=1/60;
/** init: the default export of lib/jolt/jolt.js; wasm: the bytes of data/jolt.bin (named .bin because the page packer knows that ending) */
export async function makePhysics(init,wasm,{ground,walls}){const J=await new Promise((ok,no)=>init({instantiateWasm:(im,f)=>{WebAssembly.instantiate(wasm,im).then(r=>f(r.instance)).catch(no)}}).then(ok,no)),s=new J.JoltSettings();s.mMaxBodies=1500;s.mMaxBodyPairs=4096;s.mMaxContactConstraints=2048;s.mMaxWorkerThreads=1;
  // things meet everything, cars and people only things
  const pair=new J.ObjectLayerPairFilterTable(3);pair.EnableCollision(STILL,THING);pair.EnableCollision(THING,THING);pair.EnableCollision(MOVER,THING);const a=new J.BroadPhaseLayer(0),b=new J.BroadPhaseLayer(1),bp=new J.BroadPhaseLayerInterfaceTable(3,2);bp.MapObjectToBroadPhaseLayer(STILL,a);bp.MapObjectToBroadPhaseLayer(THING,b);bp.MapObjectToBroadPhaseLayer(MOVER,b);
  s.mObjectLayerPairFilter=pair;s.mBroadPhaseLayerInterface=bp;s.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,pair,3);
  const jolt=new J.JoltInterface(s);J.destroy(s);const ps=jolt.GetPhysicsSystem().GetPhysicsSettings();ps.mPenetrationSlop=.005;ps.mPointVelocitySleepThreshold=.05;jolt.GetPhysicsSystem().SetPhysicsSettings(ps);const B=jolt.GetPhysicsSystem().GetBodyInterface(),v=new J.Vec3(0,0,0),v2=new J.Vec3(0,0,0),r=new J.RVec3(0,0,0),q=new J.Quat(0,0,0,1),V=(o,x,y,z)=>{o.Set(x,y,z);return o},Q=(x,y,z,w)=>{q.Set(x,y,z,w);return q};
  const tiles=new Map(),bodies=new Set(),movers=new Map(),hulls=new Map();let left=0;
  const shapeOf=(set,keep)=>{const R=set.Create(),sh=R.IsValid()?R.Get():null;if(sh)sh.AddRef();R.Clear?.();J.destroy(set);if(!sh)throw Error('jolt shape');return sh};
  const add=(shape,x,y,z,Q_,kind,layer,tune)=>{const c=new J.BodyCreationSettings(shape,V(r,x,y,z),Q_,kind,layer);tune?.(c);const o=B.CreateBody(c);J.destroy(c);B.AddBody(o.GetID(),kind==J.EMotionType_Static||layer==THING?J.EActivation_DontActivate:J.EActivation_Activate);return o};
  const kill=o=>{const id=o.GetID();B.RemoveBody(id);B.DestroyBody(id)};
  // one square of ground: 1024 heights 35 cm apart, so a kerb stays a kerb, and the walls and posts on it
  function tile(i,j){const k=i+','+j;let t=tiles.get(k);if(t){t.use=0;return t}const x0=i*TILE,z0=j*TILE,h=new J.HeightFieldShapeSettings(),y0=ground(x0+TILE/2,z0+TILE/2);h.mSampleCount=N;h.mBlockSize=2;V(v,0,0,0);h.mOffset=v;V(v,CELL,1,CELL);h.mScale=v;h.mHeightSamples.resize(N*N);const f=new Float32Array(J.HEAPF32.buffer,J.getPointer(h.mHeightSamples.data()),N*N);
    const H=Float32Array.from({length:N*N},(_,n)=>ground(x0+n%N*CELL,z0+(n/N|0)*CELL)-y0);new Float32Array(J.HEAPF32.buffer,f.byteOffset,N*N).set(H);const sh=shapeOf(h);t={use:0,l:[add(sh,x0,y0,z0,Q(0,0,0,1),J.EMotionType_Static,STILL,c=>{c.mFriction=.75;c.mRestitution=.12;c.mEnhancedInternalEdgeRemoval=true})]};sh.Release();
    for(const w of walls(x0,z0,x0+TILE,z0+TILE)){const g=w.r!==undefined?new J.CylinderShapeSettings(w.h/2,max(.04,w.r),.02):new J.BoxShapeSettings(V(v,max(.03,w.a/2),w.h/2,max(.03,w.b/2)),.02),u=shapeOf(g),n=Math.sin((w.ry||0)/2),m=Math.cos((w.ry||0)/2);t.l.push(add(u,w.x,w.y+w.h/2,w.z,Q(0,n,0,m),J.EMotionType_Static,STILL,c=>{c.mFriction=.5;c.mRestitution=.15}));u.Release()}
    tiles.set(k,t);return t}
  const under=(x,z)=>tile(floor(x/TILE),floor(z/TILE));
  // the round hull of a model: its outermost points in 46 directions. k: name to keep it under
  const DIR=(()=>{const o=[];for(const y of[-1,-.72,-.3,0,.3,.72,1]){const c=Math.sqrt(1-y*y),n=c?y?8:14:1;for(let i=0;i<n;i++){const a=i/n*6.2832+(y>0?.2:0);o.push([Math.cos(a)*c,y,Math.sin(a)*c])}}return o})();
  function hull(k,pos,scale=1){const key=k+scale.toFixed(2);let h=hulls.get(key);if(h)return h;const set=new J.ConvexHullShapeSettings(),used=new Set(),P=new J.ArrayVec3();for(const d of DIR){let b=-1e9,n=0;for(let i=0;i<pos.length;i+=3){const e=pos[i]*d[0]+pos[i+1]*d[1]+pos[i+2]*d[2];if(e>b+1e-6){b=e;n=i}}used.add(n)}let lo=1e9,R=0;for(const n of used){P.push_back(V(v,pos[n]*scale,pos[n+1]*scale,pos[n+2]*scale));lo=min(lo,pos[n+1]*scale);R=max(R,hypot(pos[n],pos[n+1],pos[n+2])*scale)}set.mPoints=P;set.mMaxConvexRadius=.012;set.mHullTolerance=.004;J.destroy(P);h={s:shapeOf(set),lo,R};hulls.set(key,h);return h}
  const api={J,
    /** a loose thing: model points, where it stands {x,y,z}, turn q [x,y,z,w], mass in kg. It sleeps until something touches it. */
    thing(name,pos,scale,p,t,kg,{fr=.55,re=.18,av=.35}={}){const h=hull(name,pos,scale);under(p.x,p.z);const o=add(h.s,p.x,p.y,p.z,Q(...t),J.EMotionType_Dynamic,THING,c=>{c.mFriction=fr;c.mRestitution=re;c.mAngularDamping=av;c.mLinearDamping=.08;c.mMaxLinearVelocity=22;c.mMaxAngularVelocity=22;c.mMotionQuality=J.EMotionQuality_LinearCast;c.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;c.mMassPropertiesOverride.mMass=kg});
      const b={o,kg,R:h.R,x:p.x,y:p.y,z:p.z,q:[...t],vx:0,vy:0,vz:0,hit:0,on:false,long:0,av};bodies.add(b);return b},
    wake(b){B.ActivateBody(b.o.GetID())},
    push(b,x,y,z,sx=0,sy=0,sz=0){B.ActivateBody(b.o.GetID());B.AddLinearAndAngularVelocity(b.o.GetID(),V(v,x,y,z),V(v2,sx,sy,sz))},
    remove(b){if(bodies.delete(b))kill(b.o)},
    /** a car or a person: boxes [half x, half y, half z, x, y, z] or one upright cylinder {r,h}. Call every frame with the new place; drop() when it is gone. */
    mover(id,parts,p,t){let m=movers.get(id);if(!m){let sh;if(parts.r)sh=shapeOf(new J.CylinderShapeSettings(parts.h/2,parts.r,.02));else{const c=new J.StaticCompoundShapeSettings();for(const[a,b,d,x,y,z]of parts){V(v,a,b,d);const g=new J.BoxShapeSettings(v,.04);c.AddShape(V(v2,x,y,z),Q(0,0,0,1),g,0)}sh=shapeOf(c)}const y=p.y+(parts.r?parts.h/2:0);m={o:add(sh,p.x,y,p.z,Q(...t),J.EMotionType_Kinematic,MOVER,c=>{c.mFriction=.25;c.mRestitution=.05}),up:parts.r?parts.h/2:0,x:p.x,z:p.z};sh.Release();movers.set(id,m)}m.to=[p.x,p.y+m.up,p.z,...t];m.seen=1},
    drop(id){const m=movers.get(id);if(m){kill(m.o);movers.delete(id)}},
    /** dt seconds of real time. Afterwards every body carries x y z q, on (it moves) and hit (how hard it struck something just now, m/s) */
    step(dt){for(const b of bodies)b.hit=0;left=min(left+dt,.25);const n=floor(left/STEP+1e-6);if(!n)return 0;left-=n*STEP;
      for(const[id,m]of movers){if(!m.seen){api.drop(id);continue}m.seen=0;const[x,y,z,...t]=m.to,far=hypot(x-m.x,z-m.z)>n*STEP*45+.3;m.x=x;m.z=z;const i=m.o.GetID();if(far){B.SetPositionAndRotation(i,V(r,x,y,z),Q(...t),J.EActivation_Activate);B.SetLinearAndAngularVelocity(i,V(v,0,0,0),V(v2,0,0,0))}else B.MoveKinematic(i,V(r,x,y,z),Q(...t),n*STEP)}
      let more=1;/* the square ahead is made one a frame, before anything gets there */for(const b of bodies)if(b.on){under(b.x,b.z);const x=b.x+b.vx*.2+Math.sign(b.vx)*b.R,z=b.z+b.vz*.2+Math.sign(b.vz)*b.R;if(more&&!tiles.has(floor(x/TILE)+','+floor(z/TILE))){more=0;under(x,z)}}
      for(let i=0;i<n;i++){jolt.Step(STEP,1);for(const b of bodies){b.on=b.o.IsActive();if(!b.on){if(b.long>4)b.o.GetMotionProperties().SetAngularDamping(b.av);b.long=0;continue}if((b.long+=STEP)>4&&b.long-STEP<=4)b.o.GetMotionProperties().SetAngularDamping(3);/* round things do not roll for ever */const w=b.o.GetLinearVelocity(),x=w.GetX(),y=w.GetY(),z=w.GetZ(),d=hypot(x-b.vx,y-b.vy+9.81*STEP,z-b.vz);if(d>b.hit)b.hit=d;b.vx=x;b.vy=y;b.vz=z}}
      for(const b of bodies){if(!b.on){b.vx=b.vy=b.vz=0;continue}const p=b.o.GetPosition();b.x=p.GetX();b.y=p.GetY();b.z=p.GetZ();const t=b.o.GetRotation();b.q=[t.GetX(),t.GetY(),t.GetZ(),t.GetW()];
        const g=ground(b.x,b.z);if(!(b.y>g-3)||!(b.y<g+30)){b.lost=1}} // through the floor or over the hills: whoever owns it puts it away
      return n},
    /** throw away the squares that nobody needs. keep: extra places [x,z] */
    tidy(keep=[]){for(const t of tiles.values())t.use++;for(const b of bodies)under(b.x,b.z);for(const[x,z]of keep)under(x,z);for(const[k,t]of tiles)if(t.use>3){for(const o of t.l)kill(o);tiles.delete(k)}},
    ready:(x,z)=>under(x,z),bodies,count:()=>({things:bodies.size,awake:[...bodies].filter(b=>b.on).length,movers:movers.size,tiles:tiles.size,MB:+(J.HEAPU8.length/1048576).toFixed(1)})};return api}
