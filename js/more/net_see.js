// What a camera of the game really has in its picture. No page, no three here: plain numbers in, tags out, so that it also runs without a browser.
// look(items,cam,env,clear) -> tags [{k,id,n,s:share of the picture height 0..1.5,c:how near the middle 0..1,d:metres,..}], biggest first. S/tools/phonelife/net.mjs proves it.
//  item {k,id,n,x,y,z,h:height m,r:half width m,big:1 (a building: its own walls do not hide it),..}; y is the foot. cam {p:[x,y,z],r,u,b: the three axes of the camera (b = backwards),t:tan of half the picture height,a:width/height}
// stuff(api) collects the items around the player, frame(api,rect) does both for the picture on the screen. phone.cam may call frame() too: {tags,env}.
const {hypot,max,min,abs,floor,atan2,sin,cos}=Math,clamp=(v,a,b)=>max(a,min(b,v));
export const FOOD={kopitiam:'white coffee',kuetiau:'char kuey teow',dimsum:'dim sum',taufufah:'tau fu fah',satay:'satay',roti:'roti canai',icecream:'ice cream',bazaar:'bazaar food',market:'the fish stall',garland:'flower garlands'};
export const SHOW={chess:'the chess players',taichi:'the tai chi group',trishaw:'the trishaw uncle',lion:'the lion dance',mural:'people at the mural',buskers:'the buskers',joss:'joss sticks',sweep:'somebody sweeping',shelter:'people waiting for the rain to stop'};
// the picture of a camera: axes out of its matrix (elements of matrixWorld), the piece of the screen that is kept as rect [x0,y0,x1,y1] in 0..1
export const eye=(e,fov,asp,q=[0,0,1,1])=>({p:[e[12],e[13],e[14]],r:[e[0],e[1],e[2]],u:[e[4],e[5],e[6]],b:[e[8],e[9],e[10]],t:Math.tan(fov*Math.PI/360),a:asp,q});
export const aim=(x,y,z,yaw,pitch=0,fov=50,a=.75)=>{const s=sin(yaw),c=cos(yaw),k=cos(pitch),q=sin(pitch);return{p:[x,y,z],r:[-c,0,s],u:[-s*q,k,-c*q],b:[-s*k,-q,-c*k],t:Math.tan(fov*Math.PI/360),a,q:[0,0,1,1]}}; // yaw as people turn: looks to +sin, +cos
const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
// place in the kept picture: x,y -1..1, w = depth in metres
export function put(cam,x,y,z){const dx=x-cam.p[0],dy=y-cam.p[1],dz=z-cam.p[2],w=-dot(cam.b,dx,dy,dz);if(w<.15)return{w};let X=dot(cam.r,dx,dy,dz)/(w*cam.t*cam.a),Y=dot(cam.u,dx,dy,dz)/(w*cam.t);const[a,b,c,d]=cam.q;X=((X+1)/2-a)/(c-a)*2-1;Y=1-((1-(Y+1)/2)-b)/(d-b)*2;return{x:X,y:Y,w,k:1/(d-b)}}
const LEAST={cat:.045,dog:.06,bird:.03,food:.03,person:.13,me:.1,stall:.13,show:.13,car:.2,landmark:.1,shop:.3,hill:0};
export function look(items,cam,env={},clear=()=>true){const out=[];
  for(const i of items){const h=i.h||1,m=put(cam,i.x,i.y+h*.55,i.z);if(!(m.w>.15))continue;const s=h/(2*m.w*cam.t)*m.k,rx=(i.r||.3)/(m.w*cam.t*cam.a)*m.k;if(s<(LEAST[i.k]??.12))continue;
    // how much of it is inside the edges
    const inx=clamp((min(1,m.x+rx)-max(-1,m.x-rx))/(2*rx||1),0,1),iny=clamp((min(1,m.y+s)-max(-1,m.y-s))/(2*s||1),0,1);if(inx<.4||iny<(i.big?.2:.3))continue;
    const pts=i.big?[[0,.75],[-.6,.5],[.6,.5]]:[[0,.6],[0,.92]],o=cam.p;let ok=0;for(const[u,v]of pts)if(clear(o,[i.x+cam.r[0]*u*(i.r||0),i.y+h*v,i.z+cam.r[2]*u*(i.r||0)],i.big?(i.r||0)+2:.25,i))ok++;if(!ok)continue;
    out.push({k:i.k,id:i.id,n:i.n,s:+min(1.5,s).toFixed(3),c:+clamp(1.15-hypot(m.x,m.y)*.55,.35,1).toFixed(2),d:+m.w.toFixed(1),...(i.a&&{a:i.a}),...(i.on&&{on:i.on}),...(i.rec&&{rec:i.rec}),...(i.st&&{st:i.st}),...(i.food&&{food:i.food}),...(i.ry!==undefined&&{back:cos(atan2(o[0]-i.x,o[2]-i.z)-i.ry)<-.2?1:0}),...(i.ref&&{ref:i.ref})})}
  out.sort((a,b)=>b.s*b.c-a.s*a.c);const ppl=out.filter(t=>t.k=='person');if(ppl.length>=6)out.push({k:'crowd',id:'crowd',n:$c([0," people"],ppl.length),s:.5,c:1,d:ppl[0].d,num:ppl.length});
  return out}
// what a clip saw: every tag with the best size it had, and in how much of the clip it was
export function join(list){const m=new Map();for(const L of list)for(const t of L){const k=t.k+t.id,o=m.get(k);if(!o)m.set(k,{...t,of:1});else{o.of++;if(t.s*t.c>o.s*o.c)Object.assign(o,{...t,of:o.of})}}return[...m.values()].map(t=>({...t,of:+(t.of/list.length).toFixed(2)})).filter(t=>t.of>=.15||list.length<3).sort((a,b)=>b.s*b.c*b.of-a.s*a.c*a.of)}
// the sky and the hour, in words the town uses
export function sky(env){const o=[];if(env.room)return o;if(env.rain>.25)o.push('rain');if(env.haze>.4)o.push('haze');if(env.mist>.4)o.push('mist');const h=env.h;if(!(env.rain>.25)&&!(env.over>.75)&&(h>18.6&&h<19.35||h>6.9&&h<7.6))o.push(h>12?'sunset':'sunrise');else if(env.night>.6)o.push('night');return o}
// light 0..1. bright = mean of the picture itself (0..1) when somebody measured it
export const light=(env,b)=>{let v=env.room?.85:env.night>.6?.6:.95;const k=sky(env);if(k[0]=='sunset'||k[0]=='sunrise')v=1.25;if(env.rain>.25)v*=.92;if(b!=null)v*=b<.05?.3:b<.1?.65:b>.88?.55:1;return clamp(v,.15,1.25)};
// 1 = a hand on a table, .2 = running. turn = how fast the picture swings (rad/s), walk = m/s
export const steady=(turn,walk)=>clamp(1.08-turn*.55-max(0,walk-1.2)*.22,.2,1);

// ---------- out of the running game ----------
const cat=a=>/kitten/.test(a)?'a kitten':/cat/.test(a)?'a cat':/pupp/.test(a)?'a puppy':'a dog';
export function stuff(A){const L=[],o=A.car||A.P.o,M=A.more.MORE,G=A.inside,near=(x,z,m)=>hypot(x-o.x,z-o.z)<m,seen=new Set(),who=(p,x)=>{if(!p?.root||p.root.visible===false||seen.has(p))return;seen.add(p);const q=p.root.position,r=p.rec||x?.rec;if(p===A.P||!near(p.o?.x??q.x,p.o?.z??q.z,60))return;const sit=p.pose=='sit';L.push({k:'person',id:r?.id||p.nid||(p.nid='x'+(p.root.id||L.length)),n:r?.n||p.name||'somebody',rec:r?.id,x:p.o&&!G?p.o.x:q.x,y:q.y,z:p.o&&!G?p.o.z:q.z,h:sit?1.25:1.68,r:.25,ry:p.root.rotation.y,ref:p,...x})};
  const dish=()=>{for(const f of M.eat?.list?.()||[])if(!f.gone&&f.left>.15&&(f.in||null)===(G||null)&&(G||near(f.x,f.z,12)))L.push({k:'food',id:'f:'+f.n,n:String(f.n||'a plate of food').toLowerCase(),food:f.n,x:f.x,y:f.y,z:f.z,h:.12,r:.13})};dish();
  if(G){for(const p of G.people||[])who(p);for(const p of G.mall?.people||[])who(p);const f=M.talk?.friend?.()?.p;if(f)who(f);for(const e of M.pet?.beasts?.()||[])L.push({k:/cat|kit/.test(e.kind)?'cat':'dog',id:'pet',n:e.name||cat(e.kind),x:e.x,y:e.y||0,z:e.z,h:.32,r:.22});return L}
  for(const p of A.peds)who(p);{const c=A.castNow?.();if(c)who(c)}for(const p of M.people_day?.bodies?.()||[]){who(p);if(p.s?.busy&&/cook|sell|work/.test(p.s.do)&&p.q&&!p.path){const s=stallOf(p.rec.id);if(s)L.push({k:'stall',id:'p:'+p.rec.id,n:s.n,food:s.f,x:p.o.x,y:p.root.position.y,z:p.o.z,h:1.5,r:.8,st:1})}}
  for(const e of A.extras)if(e?.root&&!e.kindless)who(e);
  // the street scenes of life.js: their people sit inside a group of their own
  if(A.life?.on)for(const[i,s]of A.life.on){if(!s.ok||!near(s.x,s.z,60))continue;const y=s.scene?.group?.position.y??A.H(s.x,s.z);if(FOOD[s.kind])L.push({k:'stall',id:'l:'+i+':'+s.kind,n:$c(["the ",0,1],FOOD[s.kind].replace(/^the /,''),/stall/.test(FOOD[s.kind])?'':' stall'),food:FOOD[s.kind],x:s.x,y,z:s.z,h:1.5,r:1.2,st:1});else if(SHOW[s.kind])L.push({k:'show',id:'l:'+i+':'+s.kind,n:SHOW[s.kind],what:s.kind,x:s.x,y,z:s.z,h:1.6,r:1.3})}
  const cars=[A.myCar,...(A.traffic?.c||[])].filter(Boolean),beast=(k,id,n,x,y,z,act)=>{const up=y-A.W.groundY(x,z)>.45,c=cars.find(c=>hypot(c.x-x,c.z-z)<2.6);L.push({k,id,n,a:act||'sit',on:up?c?'a car':'something high':c&&hypot(c.x-x,c.z-z)<1.6?'under a car':'',x,y,z,h:k=='dog'?.55:k=='bird'?.16:.32,r:k=='dog'?.35:.2})};
  const S=M.strays?.beasts?.();if(S)for(const b of S)near(b.x,b.z,40)&&beast(/cat|kit/.test(b.kind)?'cat':'dog','b:'+(b.id||floor(b.x)+','+floor(b.z)),b.name||cat(b.kind),b.x,b.y??A.H(b.x,b.z),b.z,b.act);else for(const c of globalThis.__acts?.cats||[])near(c.x,c.z,40)&&beast('cat','c:'+c.k,'a cat',c.x,c.y,c.z);
  const po=A.pets?.o,pb=A.S.pets?.own;if(po&&pb)beast(pb.kind,'pet',pb.name||cat(pb.kind),po.x,A.W.groundY(po.x,po.z),po.z);let nb=0;for(const b of M.critters?.birds?.()||[])if(nb++<8&&near(b.x,b.z,14))beast('bird',$c(["bird:",0],b.kind),$c(["a ",0],b.kind||'bird'),b.x,b.y,b.z);
  for(const c of cars)if(near(c.x,c.z,30)&&c!==A.car)L.push({k:'car',id:'car',n:c===A.myCar?'your red car':'a car',x:c.x,y:A.H(c.x,c.z),z:c.z,h:1.4,r:1.6});
  for(const l of LM)if(near(l.x,l.z,700))L.push({k:'landmark',id:'m:'+l.id,n:l.name,x:l.x,y:A.H(l.x,l.z),z:l.z,h:l.labelY||12,r:min(22,(l.hide||10)*.7),big:1});
  const f=A.cam.matrixWorld.elements;for(const b of A.W.nearB(A.cam.position.x-f[8]*16,A.cam.position.z-f[10]*16,20).slice(0,14))if(b.pl?.length)L.push({k:'shop',id:'s:'+floor(b.cx)+','+floor(b.cz),n:b.pl[0][0],cat:b.pl[0][1],x:b.cx,y:A.H(b.cx,b.cz),z:b.cz,h:5,r:3.5,big:1});
  return L}
let LM=[],STALL={};export const stalls=s=>STALL=s;const stallOf=id=>STALL[id];export const marks=l=>LM=l;
// a line from the lens to a thing: houses, columns and landmarks in between hide it. The last `end` metres do not count
export const sight=A=>(a,b,end)=>{const W=A.W,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz);if(A.inside)return true;let q=.4,bs=null,at=-99;while(q<l-end){if(q-at>9){at=q;const k=(q+5)/l;bs=W.nearB(a[0]+dx*k,a[2]+dz*k,7)}const k=q/l,x=a[0]+dx*k,y=a[1]+dy*k,z=a[2]+dz*k;for(const w of bs)if(x>w.x0-.2&&x<w.x1+.2&&z>w.z0-.2&&z<w.z1+.2&&(w.top??99)>y&&W.pip(w.in||w.p,x,z))return false;if(y<A.H(x,z)-.6)return false;q+=q<20?.4:1.1}return true};
export function world(A){const s=A.sky.st,w=A.more.MORE.weather?.now?.()||{},o=A.inside&&A.outPos||A.car||A.P.o,rd=A.W.roadAt(o.x,o.z,60,r=>r.n)?.r.n||'';return{h:A.hr(),day:A.S.day,abs:A.abs(),rain:s.rain||0,wet:s.wet||0,over:s.over||0,haze:s.haze??w.haze??0,mist:s.mist??w.mist??0,night:s.night||0,room:A.inside?(A.inside.b?.n||A.inside.name||'a room'):'',road:rd,x:o.x,z:o.z,cell:floor(o.x/24)+','+floor(o.z/24)}}
export function frame(A,q=[0,0,1,1]){const c=A.cam;c.updateMatrixWorld();const cam=eye(c.matrixWorld.elements,c.fov,c.aspect,q),env=world(A),tags=look(stuff(A),cam,env,sight(A));
  // the thing in the hand, when it is held up before the lens
  const it=A.more.held?.('R');if(it&&it.up)tags.unshift({k:'food',id:'f:'+it.n,n:it.n.toLowerCase(),s:.5,c:.9,d:.5});
  if(!env.room){const f=[-cam.b[0],-cam.b[1],-cam.b[2]];if(f[1]>.02||!tags.length){const l=hypot(f[0],f[2])||1;let far=0;for(const d of[1500,2500,3500,4500])far=max(far,(A.H(cam.p[0]+f[0]/l*d,cam.p[2]+f[2]/l*d)-cam.p[1])/d);if(far>.05&&sight(A)(cam.p,[cam.p[0]+f[0]/l*70,cam.p[1]+far*70,cam.p[2]+f[2]/l*70],1))tags.push({k:'hill',id:'hill',n:'the hills',s:.3,c:1,d:3000})}}
  return{tags,env,cam}}
