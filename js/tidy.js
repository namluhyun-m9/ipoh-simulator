// three.js keeps a record of every mesh it ever drew (one per picture and per shadow map) in a list that only a "dispose" of the mesh or its material shortens.
// Materials are shared by the whole town here, so every street, passer-by and room that was taken away stayed in memory, with all its corners. This lets them go.
// A record goes when its thing was not drawn for WAIT seconds and stands in no scene any more, or in a room that was closed (scene.userData.gone).
const WAIT=20,PINS=new WeakSet();
export function tidy(R){const O=R._objects,L=O?._renderObjects,get=O?.get;if(!L||!get||!R._pipelines||!R._nodes){console.warn('tidy: three.js changed inside');return()=>0}
  let now=0,it=null,n=0;O.get=function(a,b,c,d,e,f,g,h){const r=get.call(this,a,b,c,d,e,f,g,h);r.seen=now;return r};
  const dead=r=>{let o=r.object;if(o.isQuadMesh)return false;while(o.parent)o=o.parent;return!o.isScene||!!o.userData.gone};
  // the shader of the last one of a kind stays: the next passer-by would wait for it again
  const pin=q=>{if(q&&!PINS.has(q)){PINS.add(q);q.usedTimes++}};
  const drop=r=>{const p=R._pipelines.get(r).pipeline;if(p){pin(p);pin(p.vertexProgram);pin(p.fragmentProgram)}const s=R._nodes.get(r).nodeBuilderState;if(s)pin(s);r.dispose()};
  // call every frame with the time in seconds: at most ms milliseconds a call, one round of the list about every 5 s
  let next=5;const tick=(t,ms=1)=>{now=t;if(!it){if(t<next)return 0;it=L.values();n=0}const t0=performance.now();for(let i=1;;i++){const q=it.next();if(q.done){it=null;next=t+5;return tick.last=n}const r=q.value;if(now-(r.seen??(r.seen=now))>WAIT&&dead(r)){drop(r);n++}if(!(i%16)&&performance.now()-t0>ms)return 0}};
  return tick}
