// Shared by town bus, taxi and train: a driver who follows a line of points, small solid shapes in one mesh, boards with writing, people who walk to a door, and the row of buttons while you ride.
import * as T from 'three';import {attribute,uniform} from 'three/tsl';import * as W from '../world.js';import {place} from '../vehicles.js';import {makePerson,animate,CAST_LIST,fresh} from '../people.js';
const{sin,cos,hypot,min,max,abs,atan2,atan,tan,sqrt,sign,PI}=Math;export const wrap=a=>atan2(sin(a),cos(a)),cl=(v,a,b)=>max(a,min(b,v)),pick=a=>a[Math.random()*a.length|0],D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export let A=null;export const init=a=>{A=a};
// ---------- solid shapes ----------
export const LAMP=uniform(0),GLOW=uniform(.10); // light of the room itself, for every lining and seat made here
const MAT={};
// out: a thing that stands in the open. The lamps of a bus or a coach do not light it, only its own lamps shine.
export const stuff=out=>MAT[out?1:0]??=(()=>{const m=new T.MeshStandardNodeMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide}),c=attribute('color','vec4');m.colorNode=c.rgb;m.emissiveNode=c.rgb.mul(out?LAMP.mul(.03):GLOW.add(LAMP.mul(.55))).add(c.rgb.mul(c.a.sub(1).max(0)).mul(LAMP.mul(3).add(.6)));return m})();
export class Solid{constructor(){this.p=[];this.n=[];this.c=[]}
  // glow over 0 = a lamp
  add(g,hex,m,glow=0){if(g.index)g=g.toNonIndexed();if(m)g.applyMatrix4(m);const q=new T.Color(hex),P=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<P.length;i+=3){this.p.push(P[i],P[i+1],P[i+2]);this.n.push(N[i],N[i+1],N[i+2]);this.c.push(q.r,q.g,q.b,1+glow)}return this}
  box(hex,x,y,z,w,h,d,ry=0,glow=0,rx=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),hex,new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y+h/2,z),glow)} // y = foot
  bar(hex,a,b,r=.018){const p=new T.Vector3(...a),q=new T.Vector3(...b),l=p.distanceTo(q);return this.add(new T.CylinderGeometry(r,r,l,8),hex,new T.Matrix4().compose(p.clone().add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize()),new T.Vector3(1,1,1)))}
  done(shadow,out){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,4));const o=new T.Mesh(g,stuff(out));o.castShadow=!!shadow;o.receiveShadow=true;return o}}
// a board with writing; draw(ctx,w,h) again by .redraw(f). glow: how much it shines by itself (1 = a screen)
export function board(w,h,px,draw,glow=.12){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:glow}),o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.redraw=f=>{x.save();f(x,c.width,c.height);x.restore();t.needsUpdate=true};o.redraw(draw);o.free=()=>{t.dispose();m.dispose();o.geometry.dispose()};return o}
export const fit=(x,t,w,px,f='700')=>{do x.font= $t`${f} ${px}px Arial,sans-serif`;while(x.measureText(t).width>w&&--px>8)};
export const free=g=>g.traverse(o=>{if(o.free)o.free();else if(o.isMesh&&(o.material===MAT[0]||o.material===MAT[1]))o.geometry.dispose()});
// ---------- words over the picture, as the people around you say them ----------
export function hear(who,t){const e=document.getElementById('heard');if(!e)return;e.classList.remove('on','own');void e.offsetWidth;e.innerHTML=(who? $t`<b>${A.esc(who)}</b> `:'')+A.esc(t);e.classList.add('on')}
let deck={};export const line=(id,L)=>{let d=deck[id];if(!d?.length){d=deck[id]=[...L].sort(()=>Math.random()-.5);if(d.length>1&&d.at(-1)===deck['_'+id])d.unshift(d.pop())}return deck['_'+id]=d.pop()}; // every line once before one comes again
// where the player has to be, never his own parked car on the way there
export const goal=()=>{let g=A.goalNow?.();if(g?.k=='car')g=A.goalMain?.();return g&&g.x!=null&&!g.free?g:null};
// ---------- people ----------
const LOOK=CAST_LIST.filter(c=>!['chef','clinic','work'].includes(c.outfit)),TUD=[0xd9c7b8,0x35424d,0xc9a7a0,0xe9e2d5,0x6d8f8a],CL=[0x3f7a7c,0x7c4a63,0x5a6f9a,0xa86b4a,0x59764a];
export const anyone=()=>makePerson(fresh({...pick(LOOK),wear:1,cloth:pick(CL),tud:pick(TUD)}));
export async function standing(look,x,z,yaw,pose='wait'){const p=A.afoot(await(look?makePerson(look):anyone()));p.o={x,z};p.pose=pose;p.root.rotation.y=yaw;A.scene.add(p.root);A.settleOn(p);return p}
export const gone=p=>p?.root.parent?.remove(p.root);
// one step of a walk to x,z: true when there
export function walk(p,x,z,dt,v=1.25){const dx=x-p.o.x,dz=z-p.o.z,d=hypot(dx,dz);if(d<.12){animate(p,dt,0);return true}if(p.pose!='idle')p.pose='idle';const a=atan2(dx,dz);p.root.rotation.y+=wrap(a-p.root.rotation.y)*min(1,dt*8);const s=min(v*dt,d);p.o.x+=dx/d*s;p.o.z+=dz/d*s;A.settleOn(p,dt);animate(p,dt,v);return false}
// sits or walks inside a vehicle: place in its own metres
export function put(p,room,x,y,z,yaw,pose){if(p.root.parent!==room)room.add(p.root);p.root.position.set(x,y,z);p.root.rotation.set(0,yaw,0);if(pose){if(pose=='sit'&&p.pose!='sit')p.now=1;p.pose=pose}p.feet=pose=='sit'?0:p.feet}
// ---------- the driver ----------
// L = {p:[[x,z]..],at:[metres],all}; loop: the end is the start again. Keeps left, eases off for corners and for whoever is in front, comes to the kerb for a stop
export class Go{constructor(c,L,s,o={}){Object.assign(this,{c,L,top:11.5,ease:1.6},o);this.w=[];c.sh.rider.visible=true;this.jump(s);if(!c.g.parent)A.scene.add(c.g);this.stop=null;this.still=0}
  n(){return this.L.p.length-1}
  a(i){const p=this.L.p;return atan2(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])}
  // half width of the road and the usual place in the lane
  road(i){let g=this.w[i];if(g)return g;const[a,b]=this.L.p[i],[x,z]=this.L.p[i+1],r=W.roadAt((a+x)/2,(b+z)/2,14),w=r?r.r.w:3.4;if(!r)return{w,o:1.6};const k=this.c.wid/2;return this.w[i]={w,o:cl((r.r.f&4?.3:.5)*w,min(k+.12,w*.5),max(.3,w-k-.1))}}
  off(i,s){const g=this.road(i),e=this.stop==null?this.was==null?0:cl(1-(s-this.was-4)/22,0,1):cl(1-(this.stop-s-9)/26,0,1);return g.o+(max(g.o,g.w-this.c.wid/2-.28)-g.o)*e*e*(3-2*e)}
  wrap(s){return this.loop?((s%this.L.all)+this.L.all)%this.L.all:cl(s,0,this.L.all-.5)}
  jump(s){s=this.wrap(s);const L=this.L;let i=0;while(i<this.n()-1&&L.at[i+1]<=s)i++;this.i=i;this.s=s;const h=this.a(i),k=s-L.at[i],o=this.off(i,s),c=this.c;c.yaw=h;c.x=L.p[i][0]+sin(h)*k+cos(h)*o;c.z=L.p[i][1]+cos(h)*k-sin(h)*o;c.steer=0;c.wr=0;this.still=0;place(c)}
  // metres still to go to a place on the line
  left(to){let d=to-this.s;if(this.loop){if(d<-this.L.all/2)d+=this.L.all;if(d>this.L.all*.98)d-=this.L.all}return d}
  find(){const L=this.L,c=this.c;for(let k=0;k<9;k++){const[a,b]=L.p[this.i],h=this.a(this.i),l=L.at[this.i+1]-L.at[this.i],s=(c.x-a)*sin(h)+(c.z-b)*cos(h);if(s>l-.6){if(this.i<this.n()-1){this.i++;continue}if(this.loop){this.i=0;continue}}this.s=L.at[this.i]+cl(s,0,l);return}}
  step(dt,foot){this.find();const c=this.c,[acc,,brk,,wb,lock]=c.dyn,L=this.L,N=this.n(),s=this.s,end=this.stop!=null?this.left(this.stop):this.loop?1e9:L.all-s;let want=min(this.top,sqrt(max(0,end-.25)*2*this.ease)),j=this.i,d=L.at[j+1]-s;
    while(d<48){const k=j+1<N?j+1:this.loop?0:-1;if(k<0)break;const t=abs(wrap(this.a(k)-this.a(j)));if(t>.28)want=min(want,sqrt((t>1.2?3:t>.7?4.2:6.4)**2*(c.len>6?.7:1)+4*max(0,d-c.len*.25)));j=k;d+=L.at[j+1]-L.at[j]}
    const fx=sin(c.yaw),fz=cos(c.yaw);for(const o of[...(A.traffic?.c||[]),A.myCar,A.car,foot&&A.P.o]){if(!o||o===c)continue;const dx=o.x-c.x,dz=o.z-c.z,f=dx*fx+dz*fz,g=f-(c.len+(o.len||.5))/2;if(f<0||g>8+c.v*1.7||abs(dx*fz-dz*fx)>(c.wid+(o.wid||.5))/2+.25)continue;const ov=o.v?o.v*max(0,cos(o.yaw-c.yaw)):0;want=min(want,g<1.5?0:sqrt(ov*ov+4*max(0,g-1.8)))}
    this.stuck=want<.3&&end>3?(this.stuck||0)+dt:0;if(this.stuck>7)want=2.2; // somebody parked in the lane: past them, slowly
    if(end<.7){want=0;if(c.v<.12)c.v=0}this.block=want<.3&&end>=.8&&end<5&&c.v<.08?(this.block||0)+dt:0; /* you stand at the kerb just in front of him: that is near enough, he opens there */if(this.block>1)c.v=0;this.still=c.v==0&&(end<.8||this.block>1)?this.still+dt:0;c.v=this.block>1?0:max(0,c.v+cl((want-c.v)*2.2,-brk*.7,min(acc,2.4))*dt);
    let ah=s+max(wb*1.02,2.6+c.v*.6),k=this.i;while(ah>L.at[k+1]){if(k<N-1)k++;else if(this.loop){ah-=L.all;k=0}else break}const h=this.a(k),u=min(ah,L.all+7)-L.at[k],o=this.off(k,ah<s?ah+L.all:ah),tx=L.p[k][0]+sin(h)*u+cos(h)*o-c.x,tz=L.p[k][1]+cos(h)*u-sin(h)*o-c.z,er=wrap(atan2(tx,tz)-c.yaw),tight=abs(er)>1.5,lk=tight?1.2:lock,to=tight?sign(er)*lk:cl(atan(2*wb*sin(er)/max(2,hypot(tx,tz))),-lk,lk);if(tight&&c.v>2.6)c.v=max(2.6,c.v-.8*dt);this.lost=abs(er)>2?(this.lost||0)+dt:0;
    if(c.v>.04){c.steer+=(to-c.steer)*min(1,dt*6);c.wr=c.v/wb*tan(c.steer);c.yaw+=c.wr*dt;c.x+=sin(c.yaw)*c.v*dt;c.z+=cos(c.yaw)*c.v*dt}else c.wr=0;
    if(this.lost>6&&end>6)this.jump(s+2);const n=A.sky.st.night>.12,sd=this.stop!=null&&end<24?1:abs(c.steer)>.2?sign(c.steer):0;c.sh.v.tint.w=(n?1:0)+(want<c.v-.4||c.v<.1?2:0)+(performance.now()/690%1<.55?sd>0?4:sd<0?8:0:0);place(c,dt)}
  go(){if(this.stop!=null){this.was=this.stop;this.stop=null}this.still=0}
  free(){A.scene.remove(this.c.g)}}
// walks a way inside a vehicle: way [[x,y,z],..] in its own metres; true when done
export function inside(p,room,way,dt,v=.95){if(p.root.parent!==room)room.add(p.root);p.feet=0;const q=p.root.position,w=way[0];if(!w){animate(p,dt,0);return true}if(p.pose!='idle')p.pose='idle';const dx=w[0]-q.x,dz=w[2]-q.z,d=hypot(dx,dz);if(d<.07){q.set(...w);way.shift();return!way.length}p.root.rotation.x=p.root.rotation.z=0;p.root.rotation.y+=wrap(atan2(dx,dz)-p.root.rotation.y)*min(1,dt*9);const s=min(v*dt,d);q.x+=dx/d*s;q.z+=dz/d*s;q.y+=(w[1]-q.y)*min(1,s/d*1.6);animate(p,dt,v);return false}
// from the metres of a vehicle back to the street, without a jump
export function outside(p,room){const v=p.root.getWorldPosition(new T.Vector3()),y=new T.Euler().setFromQuaternion(p.root.getWorldQuaternion(new T.Quaternion()),'YXZ').y;A.scene.add(p.root);p.root.position.copy(v);p.root.rotation.set(0,y,0);p.o??={};p.o.x=v.x;p.o.z=v.z;p.lx=undefined;p.feet=undefined}
// a way over the real streets from one place to another, cut where you want to get out. It turns round at the end of the street if it has to
export function way(x,z,to,keep=0){const ends=(x,z)=>{const o=[[x,z]];for(const m of[6,4]){const r=W.roadAt(x,z,220,r=>r.c<=m&&!(r.f&2));if(r)for(const i of[r.i,r.i+1])o.push([r.r.p[2*i],r.r.p[2*i+1]])}return o};let L=null;const S0=ends(x,z),E0=ends(to.x,to.z);for(let n=0;n<S0.length+E0.length&&!(L?.length>1);n++)for(let i=0;i<=n;i++){const a=S0[i],b=E0[n-i];if(!a||!b)continue;L=W.route(a[0],a[1],b[0],b[1]);if(L?.length>1)break}if(!(L?.length>1))return null;L=L.map(p=>[p[0],p[1]]);let b=1e9,bi=0,bk=0;for(let i=0;i<L.length-1;i++){const[ax,az]=L[i],u=L[i+1][0]-ax,v=L[i+1][1]-az,k=cl(((to.x-ax)*u+(to.z-az)*v)/(u*u+v*v||1),0,1),d=hypot(to.x-ax-u*k,to.z-az-v*k);if(d<b-.5){b=d;bi=i;bk=k}}if(!keep){const p=L[bi],q=L[bi+1];L=L.slice(0,bi+1);L.push([p[0]+(q[0]-p[0])*bk,p[1]+(q[1]-p[1])*bk])}const o=[L[0]];for(const p of L)if(hypot(p[0]-o.at(-1)[0],p[1]-o.at(-1)[1])>.8)o.push(p);if(o.length<2)return null;const at=[0];for(let i=1;i<o.length;i++)at.push(at[i-1]+hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));return{p:o,at,all:at.at(-1)}}
// place in the metres of a car as place on the map
export const world=(c,x,z)=>({x:c.x+cos(c.yaw)*x+sin(c.yaw)*z,z:c.z-sin(c.yaw)*x+cos(c.yaw)*z});
// keep the walker out of it
export function solid(c){const o=A.P?.o;if(!o||A.inside||A.car||A.busy)return;const s=sin(c.yaw),k=cos(c.yaw),dx=o.x-c.x,dz=o.z-c.z;let u=dx*k-dz*s,v=dx*s+dz*k;const a=c.wid/2+.28-abs(u),b=c.len/2+.28-abs(v);if(a>0&&b>0){if(a<b)u+=sign(u||1)*a;else v+=sign(v||1)*b;o.x=c.x+u*k+v*s;o.z=c.z-u*s+v*k}}
// ---------- things that live on every frame ----------
export const live=(o,tick)=>{const e={o,tick:dt=>{for(let i=0,n=Math.ceil(dt/.05)||1;i<n;i++)tick(dt/n)}};A.extras.push(e);return e};
export const drop=e=>{const i=A.extras.indexOf(e);if(i>=0)A.extras.splice(i,1)},keep=e=>{if(!A.extras.includes(e))A.extras.push(e)}; // a film clears the list
// ---------- the row of buttons while you ride: keys [code, label, f, key on the cap] ----------
export function bar(rows){const b=document.createElement('div');b.id='trbar';b.setAttribute('aria-live','polite');b.innerHTML='<style>#trbar{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:8;width:min(720px,calc(100vw - 20px));display:grid;gap:9px;justify-items:center;text-align:center;font-size:17px;text-shadow:0 1px 6px #000}#trbar b{color:var(--gold);font-weight:500}#trbar div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#trbar button{background:var(--glass);border:1px solid var(--line);border-radius:12px;color:inherit;font:inherit;font-size:15.5px;padding:10px 14px;min-height:44px}body:has(#trbar) :is(#spot,#bar,#touch){visibility:hidden}body:has(#trbar) #heard{bottom:122px}.touch #trbar button{font-size:14.5px;padding:9px 11px}body.touch:has(#trbar) #heard{bottom:184px}</style><p></p><div></div>';document.body.append(b);
  const p=b.children[1],d=b.children[2];let cur=[];const set=R=>{const k=R.map(r=>r[1]).join('|');cur=R;if(set.k==k)return;set.k=k;d.innerHTML=R.map((r,i)=> $t`<button data-i="${i}">${A.esc(r[1])} <kbd>${r[3]}</kbd></button>`).join('')};set(rows);d.onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i!=null)cur[i]?.[2]()};
  const K=e=>{if(A.mode!='play'||/INPUT|TEXTAREA/.test(e.target.tagName))return;const r=cur.find(r=>r[0]==e.code);if(r){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)r[2]()}};addEventListener('keydown',K,true);return{set,tell:t=>{if(p.textContent!=t)p.textContent=t},end(){removeEventListener('keydown',K,true);b.remove()}}}
export const wait=s=>new Promise(r=>setTimeout(r,s*1e3));
// the clock follows the timetable while you ride: call to(minute since day 0)
export const clockTo=t=>{const d=t-A.abs();if(d>.4&&A.mode=='play')A.pass(d)};
// no rain where you sit
export const roof=(x,y,z,r=1.45)=>{const s=A.sky.st;s.cx=x;s.cy=y;s.cz=z;s.cr=r;s.own=1};
