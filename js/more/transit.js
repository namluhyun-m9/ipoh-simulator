// The town bus, the taxi stand, the train. Only the watch is here; each part loads when you come near one.
let A=null,bus=null,taxi=null,rail=null,k=null,going=null,t=0;
const RANKS=[[77.2,41],[120,495],[1838,241],[1790,-470]],STN=[70,20],FAR=[5316,-6261],D=(a,o)=>Math.hypot(a[0]-o.x,a[1]-o.z);
const load=async()=>{k=await import('./transit_kit.js');k.init(A);bus=await import('./transit_bus.js')},get=(f,s)=>{f().then(s,e=>console.warn('transit',e.message))};let asked={},held=0;
const ok=()=>!A.inside&&!A.more.any('onduty');
export default {name:'transit',init(a){A=a},
  tick(dt){if(!A.P||A.inside){bus?.leave();return}const o=A.car||A.P.o;if(!bus){t+=dt;if(t>2)going??=load().catch(e=>console.warn('transit',e.message));return}
    if(ok()||A.busy)bus.tick(dt,o);if((held-=dt)<0&&(bus.state().ride||taxi?.state().ride||rail?.state().ride)){held=30;A.more.MORE.deeds?.hold?.(60)}
    if(!asked.taxi&&RANKS.some(r=>D(r,o)<160)){asked.taxi=1;get(()=>import('./transit_taxi.js'),m=>taxi=m)}if(!asked.rail&&(D(STN,o)<260||D(FAR,o)<600)){asked.rail=1;get(()=>import('./transit_train.js'),m=>rail=m)}
    taxi?.tick(dt,o);rail?.tick(dt,o)},
  near(o){if(!bus||A.ride)return null;if(A.inside)return rail?.near(o)||null;if(!ok())return null;return bus.near(o)||taxi?.near(o)||rail?.near(o)||null},
  places:()=>k?bus.points().concat(RANKS.map(([x,z],i)=>({n:$c(["Taxi stand, ",0],['Railway Station','Medan Kidd','Ipoh Parade','General Hospital'][i]),k:'Taxi',x,z}))):[],
  byBus:(o,to)=>bus?.byBus(o,to)||null, // for the phone
  act(a){return rail?.act?.(a)},entered(r){rail?.entered?.(r)},left(){bus?.leave();rail?.left?.()},state:()=>({bus,taxi,rail,k})};
