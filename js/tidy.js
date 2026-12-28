// three.js keeps a record of every mesh it ever drew (one per picture and per shadow map) in a list that only a "dispose" of the mesh or its material shortens.
// Materials are shared by the whole town here, so every street, passer-by and room that was taken away stayed in memory, with all its corners. This lets them go.
// A record goes when its thing was not drawn for WAIT seconds and stands in no scene any more, or in a room that was closed (scene.userData.gone). A phone waits less: whoever drives through town would carry four streets along.
// Corners, bones and drawn pictures (a ticket, a blackboard) whose owner forgot them go too, once no record has used them for REST seconds. Only the copy on the graphics card is let go: a thing that is drawn again brings its own back.
import {LITE,redraws} from './lite.js';
const WAIT=LITE?8:20,REST=LITE?30:120,PINS=new WeakSet(),raw=a=>a.isInterleavedBufferAttribute?a.data:a;
export function tidy(R){const O=R._objects,L=O?._renderObjects,get=O?.get;if(!L||!get||!R._pipelines||!R._nodes){console.warn('tidy: three.js changed inside');return()=>0}
  // for its statistics three.js also notes for which scene each picture and buffer was made first: that held every room ever entered. Nobody reads it
  const Q=R.info?.resources;if(Q?.add){const add=Q.add;for(const d of Q)d.creator=null;Q.add=function(d){d.creator=null;return add.call(this,d)}}
  let now=0,it=null,n=0;O.get=function(a,b,c,d,e,f,g,h){const r=get.call(this,a,b,c,d,e,f,g,h);r.seen=now;return r};
  const dead=r=>{let o=r.object;if(o.isQuadMesh)return false;if(r.scene?.userData?.gone)return true;/* the player goes on, but his record from a closed room holds that room */while(o.parent)o=o.parent;return!o.isScene||!!o.userData.gone};
  // the shader of the last one of a kind stays: the next passer-by would wait for it again. Those of a closed room are bound to its own lamps: no other room can take them over
  const pin=q=>{if(q&&!PINS.has(q)){PINS.add(q);q.usedTimes++}};
  const G=R._geometries,X=R._textures,all=!!(G?._tracked&&G.attributes&&X?._destroyTexture);
  const pics=function*(r){for(const g of r._bindings||[])for(const b of g.bindings)if(b.isSampledTexture&&b.texture)yield b.texture};
  const loose=new Set(),sheets=new Map(),idle=new WeakMap();let used=new Set();
  const drop=r=>{const p=R._pipelines.get(r).pipeline;if(p){pin(p);pin(p.vertexProgram);pin(p.fragmentProgram)}const s=R._nodes.get(r).nodeBuilderState;if(s){if(!r.scene?.userData.gone)pin(s);/* a kept shader remembers the last mesh it drew, and that one its whole room; three.js sets it anew before each use */for(const l of[s.updateNodes,s.updateBeforeNodes,s.updateAfterNodes])for(const q of l||[])if(q.reference&&q.object===null)q.reference=null}
    if(all){const own=new Set(Object.values(r.geometry.attributes));for(const a of r.attributes||[])if(!own.has(a))loose.add(raw(a));for(const t of pics(r))if(t.isCanvasTexture)sheets.set(t,now)}
    r.dispose();let t=r.object;while(t.parent)t=t.parent;if(!t.isScene||t.userData.gone)r.object.skeleton?.dispose()/* not the bones of the player, who walked out of the closed room */};
  // after a round: what no record uses. Before anything goes, every record is asked once more, in one go
  const free=()=>{const g0=[],t0=[];for(const w of G._tracked){const g=w.deref();if(!g)continue;if(used.has(g)){idle.delete(g);continue}const t=idle.get(g);if(t==null)idle.set(g,now);else if(now-t>REST&&g0.length<60)g0.push(g)}
    for(const[t,a]of sheets)if(now-a>REST){sheets.delete(t);if(X.has(t)&&redraws(t))t0.push(t)}
    if(!g0.length&&!t0.length&&!loose.size)return;
    // cg, ca, ct: what may go. A record that uses one of them takes it off the list
    const cg=new Set(g0),ca=new Set(loose),ct=new Set(t0),all4=g=>[...Object.values(g.attributes).map(raw),...g.index?[g.index]:[]],keep=new Set();for(const g of g0)for(const a of all4(g))ca.add(a);
    for(const r of L){const g=r.geometry;cg.delete(g);if(ca.size){if(g.index&&ca.has(g.index))keep.add(g.index);for(const k in g.attributes){const a=raw(g.attributes[k]);if(ca.has(a))keep.add(a)}if(r.attributes)for(const a of r.attributes){const b=raw(a);if(ca.has(b))keep.add(b)}}if(ct.size)for(const t of pics(r))ct.delete(t)}
    for(const g of g0)idle.delete(g);for(const g of cg)if(!all4(g).some(a=>keep.has(a)))G.get(g).onDispose?.();
    for(const a of loose)if(!keep.has(a))G.attributes.delete(a);loose.clear();for(const t of ct)X._destroyTexture(t)};
  // call every frame with the time in seconds: at most ms milliseconds a call, one round of the list about every 5 s
  let next=5;const tick=(t,ms=1)=>{now=t;if(!it){if(t<next)return 0;it=L.values();n=0;used=new Set()}const t0=performance.now();for(let i=1;;i++){const q=it.next();if(q.done){it=null;next=t+5;if(all)free();return tick.last=n}const r=q.value;if(now-(r.seen??(r.seen=now))>WAIT&&dead(r)){drop(r);n++}else used.add(r.geometry);if(!(i%16)&&performance.now()-t0>ms)return 0}};
  return tick}
