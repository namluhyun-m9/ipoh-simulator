// One shift of real work, for all twelve jobs. The room, the stations and the people come from the job (work_food.js, work_care.js, work_craft.js); how it feels is here:
// walk, E, hold E; hands that hold; guests who come, sit, wait and go; a boss who talks while you work; the day passing; the pay. The contract is in S/r4/shift.md.
import * as T from 'three';
import {kit} from '../interior.js';import * as Pe from '../people.js';import {LITE,TINY} from '../lite.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,sqrt,round,floor,random}=Math,clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),wrap=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[random()*a.length|0],byId=i=>document.getElementById(i),oops=(k,e)=>console.warn('shift',k,e?.stack||e);
const JOBS={};let api=null,w=null;
export const work=(id,d)=>{JOBS[id]=d};export const now=()=>w;
// ---------- arms: a hand goes to a place in the room, the elbow follows. Hand bones: x to the fingers, y out of the palm, z to the thumb (right) or away from it (left)
const A=V(),B=V(),C=V(),D=V(),E=V(),F=V(),Q0=new T.Quaternion(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),M4=new T.Matrix4(),Z1=V(0,0,1),UP=V(0,1,0);
const aim=(b,d,to,k)=>{b.updateWorldMatrix(true,false);A.setFromMatrixPosition(b.matrixWorld);d.updateMatrix();B.setFromMatrixPosition(d.matrix).applyMatrix4(b.matrixWorld);Q0.setFromUnitVectors(B.sub(A).normalize(),C.copy(to).sub(A).normalize());b.parent.getWorldQuaternion(Q1);Q0.premultiply(Q2.copy(Q1).invert()).multiply(Q1);if(k<1)Q0.slerp(Q2.identity(),1-k);b.quaternion.premultiply(Q0)};
export function hand(P,s,g,f,n,curl=.5,k=1){if(k<.004)return;const N=P.N,u=N[`Bip01_${s}_UpperArm`],e=N[`Bip01_${s}_Forearm`],h=N[`Bip01_${s}_Hand`];if(!u||!e||!h)return;const side=s=='R'?-1:1;
  u.updateWorldMatrix(true,false);const a=D.setFromMatrixPosition(u.matrixWorld),sc=P.root.scale.y,p=e.position.length()*.01*sc,q=h.position.length()*.01*sc,to=E.copy(g).addScaledVector(f,-.088*sc).addScaledVector(n,-.03*sc),v=F.copy(to).sub(a),far=v.length(),d=clamp(far,.12,(p+q)*.992);v.divideScalar(far||1);
  // the elbow hangs down, a little out and back
  const r=P.root.rotation.y,o=V(cos(r)*side*.55-sin(r)*.35,-1,-sin(r)*side*.55-cos(r)*.35);o.addScaledVector(v,-o.dot(v)).normalize();const c=clamp((p*p-q*q+d*d)/(2*d),-p,p),el=V().copy(a).addScaledVector(v,c).addScaledVector(o,sqrt(max(0,p*p-c*c))),wr=V().copy(a).addScaledVector(v,d);
  aim(u,e,el,k);aim(e,h,wr,k);h.parent.updateWorldMatrix(true,false);
  const x=V().copy(f).normalize(),y=V().copy(n).addScaledVector(x,-n.dot(x)).normalize();M4.makeBasis(x,y,V().crossVectors(x,y));Q0.setFromRotationMatrix(M4);h.parent.getWorldQuaternion(Q1);h.quaternion.slerp(Q0.premultiply(Q1.invert()),k);
  for(const i of[1,2,3,4])for(const[m,t]of[['',1.05],['1',1.35],['2',.85]]){const b=N[`Bip01_${s}_Finger${i}${m}`];if(b)b.quaternion.slerp(Q2.setFromAxisAngle(Z1,curl*t*(1+.06*i)),k)}
  const th=N[`Bip01_${s}_Finger01`];if(th)th.quaternion.slerp(Q2.setFromAxisAngle(Z1,.1+curl*.5),k)}
// ---------- the picture around it: orders, lines, tags, payslip
const css=`#wk{position:fixed;right:22px;top:112px;display:grid;gap:9px;justify-items:end;z-index:4;pointer-events:none;width:min(230px,42vw)}#wk .sl{display:block;background:#fbf5e6;color:#2a2320;border-radius:3px 3px 9px 9px;padding:9px 13px 10px;min-width:150px;max-width:100%;font-size:15px;line-height:1.35;box-shadow:0 5px 14px rgba(20,14,24,.35);text-shadow:none;transform:rotate(.6deg);transition:opacity .3s,transform .3s}#wk .sl:nth-child(even){transform:rotate(-.7deg)}#wk .sl.out{opacity:0;transform:translateX(40px)}#wk b{display:block;font-size:13.5px;font-weight:650;color:#8a3a22}#wk s{opacity:.45}#wk i{display:block;height:3px;border-radius:2px;background:#5d8a4a;margin-top:6px;transform-origin:left}
#wsub{background:linear-gradient(155deg,rgba(40,35,52,.86),rgba(24,20,33,.9));border-radius:14px;padding:9px 16px;font-size:17px;line-height:1.35;color:#fffaf2;max-width:min(560px,90vw);width:max-content;text-shadow:none}#wsub b{color:#ffc393;font-weight:600;margin-right:8px}
.wtag{position:fixed;left:0;top:0;z-index:3;pointer-events:none;color:#fffaf2;font-size:14.5px;font-weight:550;background:rgba(30,25,42,.82);border-radius:11px;padding:4px 10px 5px;white-space:nowrap;will-change:transform}.wtag i{display:block;height:3px;border-radius:2px;margin-top:3px;background:#ffc393;transform-origin:left}
#wring{position:fixed;left:0;top:0;z-index:3;width:46px;height:46px;border-radius:50%;pointer-events:none;-webkit-mask:radial-gradient(closest-side,transparent 74%,#000 77%);mask:radial-gradient(closest-side,transparent 74%,#000 77%)}
#wpay{position:fixed;right:22px;top:112px;z-index:6;background:#fbf5e6;color:#2a2320;border-radius:4px 4px 12px 12px;padding:18px 22px 16px;width:min(290px,78vw);box-shadow:0 12px 34px rgba(20,14,24,.45);animation:wpay .5s}#wpay h3{margin:0 0 8px;font-size:18px;color:#8a3a22}#wpay p{margin:0;display:flex;justify-content:space-between;gap:14px;font-size:15.5px;line-height:1.6}#wpay p:last-of-type{border-top:1px solid #b9a98a;margin-top:6px;padding-top:6px;font-weight:650}#wpay em{display:block;font-style:normal;font-size:14.5px;line-height:1.4;margin-top:10px;color:#5a4c40}@keyframes wpay{from{opacity:0;transform:translateY(-20px)}}
.touch #wk{top:118px;right:12px}.touch #wk .sl{padding:7px 10px;font-size:14px;min-width:118px}@media(max-width:760px){#wk{right:12px;top:104px}#wsub{font-size:16px}#wpay{right:12px}}@media(prefers-reduced-motion:reduce){#wpay{animation:none}}`;
const el=(id,html,to=document.body,cls='')=>{const d=document.createElement('div');if(id)d.id=id;d.className=cls;d.innerHTML=html;to.append(d);return d};
const show=(d,x,y,z,lift=0)=>{A.set(x,y,z).project(api.cam);const on=A.z<1&&abs(A.x)<1.05&&abs(A.y)<1.1;d.style.visibility=on?'':'hidden';if(on)d.style.transform=`translate(${(A.x*.5+.5)*innerWidth|0}px,${(.5-A.y*.5)*innerHeight-lift|0}px) translate(-50%,-100%)`};
// ---------- ways round the furniture: a grid of 20 cm, straightened
function grid(R){const s=.2,nx=Math.ceil(R.W/s),nz=Math.ceil(R.D/s),g=new Uint8Array(nx*nz),o={x:0,z:0};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(i+.5)*s-R.W/2,z=(j+.5)*s-R.D/2;o.x=x;o.z=z;R.collide(o,.25);if(hypot(o.x-x,o.z-z)>.012)g[j*nx+i]=1}return{s,nx,nz,g,R}}
const free=(G,x,z)=>{const i=floor((x+G.R.W/2)/G.s),j=floor((z+G.R.D/2)/G.s);return i>=0&&j>=0&&i<G.nx&&j<G.nz&&!G.g[j*G.nx+i]};
const line=(G,a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.1);for(let i=1;i<n;i++)if(!free(G,mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)))return false;return true};
export function route(G,ax,az,bx,bz){const{s,nx,nz,g,R}=G,W=R.W,D=R.D,near=(x,z)=>{const i=clamp(floor((x+W/2)/s),0,nx-1),j=clamp(floor((z+D/2)/s),0,nz-1);if(!g[j*nx+i])return j*nx+i;let b=-1,m=1e9;for(let q=max(0,j-8);q<min(nz,j+9);q++)for(let p=max(0,i-8);p<min(nx,i+9);p++)if(!g[q*nx+p]){const d=hypot((p+.5)*s-W/2-x,(q+.5)*s-D/2-z);if(d<m){m=d;b=q*nx+p}}return b},a=near(ax,az),b=near(bx,bz);if(a<0||b<0)return[[bx,bz]];
  const at=n=>[(n%nx+.5)*s-W/2,(floor(n/nx)+.5)*s-D/2],co=new Float32Array(nx*nz).fill(1e9),fr=new Int32Array(nx*nz).fill(-1),open=[a],T1=at(b),h=n=>{const p=at(n);return hypot(p[0]-T1[0],p[1]-T1[1])},f=new Float32Array(nx*nz),done=new Uint8Array(nx*nz);co[a]=0;f[a]=h(a);
  while(open.length){let m=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[m]])m=i;const n=open[m];open[m]=open.at(-1);open.pop();if(n==b)break;if(done[n])continue;done[n]=1;const i=n%nx,j=floor(n/nx);for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){if(!p&&!q)continue;const I=i+p,J=j+q,m=J*nx+I;if(I<0||J<0||I>=nx||J>=nz||g[m]||p&&q&&(g[j*nx+I]||g[J*nx+i]))continue;const c=co[n]+(p&&q?1.414:1)*s;if(c<co[m]-1e-4){co[m]=c;fr[m]=n;f[m]=c+h(m);open.push(m)}}}
  if(fr[b]<0&&a!=b)return[[bx,bz]];const P=[];for(let n=b;n>=0;n=fr[n])P.push(at(n));P.reverse();const out=[];let i=0;while(i<P.length-1){let k=P.length-1;while(k>i+1&&!line(G,P[i],P[k]))k--;out.push(P[k]);i=k}if(free(G,bx,bz)&&out.length)out[out.length-1]=[bx,bz];return out.length?out:[T1]}
// ---------- how the hands move while they work, against the thing worked on: r, l = [right, up, ahead]; tilt of the tool; b = how far the back bends
const POSE={
  chop:t=>{const q=(t*2.3)%1,h=q<.62?sin(q/.62*PI/2):max(0,1-(q-.62)/.16);return{r:[.05,.03+.13*h,-.02],tilt:[-.45*h,0,0],l:[-.13,.035,0],lf:.75,b:.5}},
  cleave:t=>{const q=(t*1.25)%1,h=q<.7?ease(q/.7):max(0,1-(q-.7)/.1);return{r:[.04,.03+.3*h,-.02],tilt:[-.9*h,0,0],l:[-.17,.04,.02],lf:.6,b:.4}},
  pour:(t,k,on)=>({r:[.12,.15+.08*min(1,k*2),-.02],tilt:[0,0,1.02*on],l:[-.09,.045,-.01],lf:.55,b:.12}),
  stir:t=>({r:[cos(t*6.5)*.05+.03,.12,sin(t*6.5)*.05],tilt:[sin(t*6.5)*.12,0,-.2+cos(t*6.5)*.1],l:[-.17,.03,-.05],lf:.5,b:.25}),
  wipe:t=>({r:[cos(t*5)*.15+.05,.02,sin(t*5)*.10],flat:1,l:[-.2,.02,-.12],lflat:1,b:.75}),
  scrub:t=>({r:[.05,.025,sin(t*11)*.1],flat:1,l:[-.16,.02,-.08],lflat:1,b:.7}),
  knead:t=>({r:[.08,.04+.02*sin(t*5),.07*sin(t*5)],flat:1,l:[-.08,.04-.02*sin(t*5),-.07*sin(t*5)],lflat:1,b:.8}),
  fold:t=>({r:[.035+.012*sin(t*8),.035+.012*sin(t*8+1),.01*cos(t*8)],pinch:1,l:[-.04,.03,0],lpinch:1,b:.85}),
  reach:()=>({r:[.03,.03,-.02],b:.4}),both:()=>({r:[.13,.04,-.02],l:[-.13,.04,-.02],b:.4}),
  write:t=>({r:[.03+.04*sin(t*1.7),.03,.006*sin(t*19)],tilt:[.5,0,-.3],pinch:1,l:[-.12,.012,-.02],lflat:1,b:.9}),
  count:t=>({r:[.05+.05*sin(t*7),.07+.02*cos(t*7),0],pinch:1,l:[-.05,.05,-.02],lpinch:1,b:.7}),
  lift:(t,k)=>({r:[.2,.04+.25*k,-.03],l:[-.2,.04+.25*k,-.03],b:.3}),
  screw:t=>({r:[.05*sin(t*5),.05*cos(t*5),-.06],tilt:[0,0,.5*sin(t*5)],l:[-.12,-.02,-.05],b:.3}),
  press:t=>({r:[.02,.04+.03*max(0,sin(t*8)),0],flat:1,b:.2}),
  sweep:t=>({r:[.12+.16*sin(t*3.2),0,-.36],tilt:[-.32,0,.3*sin(t*3.2)],l:[0,0,0],b:.35,pole:1}),
  hammer:t=>{const q=(t*1.8)%1,h=q<.7?ease(q/.7):max(0,1-(q-.7)/.12);return{r:[.05,.05+.24*h,-.04],tilt:[-.9*h,0,0],l:[-.13,.03,0],b:.35}},
  brush:t=>({r:[.05*sin(t*1.3),.10*sin(t*4.4),-.05],tilt:[-1.2,0,0],b:.1}),
  dip:(t,k,on)=>({r:[.03+.012*sin(t*9),-.035+.012*sin(t*4)+.3*(1-on),-.03],tilt:[.2,0,0],l:[-.29,.03,-.14],b:.2}),
  crank:t=>({r:[.1,.1+.12*sin(t*5),.12*cos(t*5)-.05],l:[-.2,.05,-.1],b:.3})};
// ---------- things
const CACHE={};const thing=(n,f,o={})=>{const g=(CACHE[n]??=(()=>{const g=new T.Group();const L=kit(k=>f(k));if(L.length)g.add(...L);return g})()).clone();g.name=n;return Object.assign(g,{n,grip:o.grip||'cup',size:o.size||[.1,.1,.1],handle:o.handle,label:o.label||n,data:{...o.data}})};
// where a carried thing hangs against the breast bone, [right, up, ahead], and which hands hold it where
const GRIP={tray:{o:[0,-.27,.36],two:1,under:1},box:{o:[0,-.36,.36],two:1},stack:{o:[0,-.40,.33],two:1},cup:{o:[.17,-.20,.34]},plate:{o:[.16,-.17,.36],under:1},plates:{o:[0,-.20,.36],two:1,under:1},pot:{o:[.23,-.36,.28]},tool:{o:[.22,-.33,.26]},cloth:{o:[.22,-.36,.22]},bag:{o:[.27,-.66,.05],hang:1},basket:{o:[.27,-.62,.06],hang:1},pole:{o:[.22,-1.28,.30],pole:1},cart:{o:[0,0,.86],cart:1,two:1},stool:{o:[0,-.62,.34],two:1}};
const OLD={pour:'pour',spoon:'spoon',coins:'spoon',plate:'cup',cup:'cup',bowl:'cup',tray:'cup'},PIN={};
class Shift{
  constructor(d,j){const S=api.S,M=S.more.shift??={};Object.assign(this,{d,j,api,T,t:0,p:0,to:0,n:S.shifts,k:clamp(S.shifts/10,0,1),level:min(4,floor(S.shifts/2)),spots:[],guests:[],timers:[],marks:[],tips:0,lineQ:[],hand:null,phase:'work',lines:{},slips:{},pins:[],hintOn:S.shifts<3,bend:0,sway:V(),rp:V()});M.mem??={};this.mem=M.mem[j.id]??={};
    this.min0=S.min;this.min1=max(j.h[1]*60,this.min0+30);this.part=clamp((this.min1-this.min0)/((j.h[1]-j.h[0])*60),.15,1);this.len=(d.len||270)*clamp(.3+this.part*.8,.45,1);M.open={day:S.day,min:this.min0};
    for(const s of['R','L'])this[s]={p:V(),f:V(0,0,1),n:V(0,-1,0),to:V(),f1:V(),n1:V(),k:0,c:.4,c1:.4};this.ui=el('wk','');this.sub=el('wsub','');this.sub.hidden=true;byId('low').prepend(this.sub);this.ring=el('wring','');this.ring.hidden=true;this.here(api.inside)}
  get S(){return api.S}get P(){return api.P}get Snd(){return api.Snd}
  // the room of the job, or null in the street; everything new is put where the player is
  here(R){const r0=this.root;this.room=R||null;this.place_=R?'in':'out';this.scene=R?R.scene:api.scene;this.root=R?this.rootIn=new T.Group():this.rootOut??=new T.Group();if(!this.root.parent)this.scene.add(this.root);if(this.pins.length)for(const m of this.pins)this.root.add(m);if(this.hand)this.root.add(this.hand);this.moving=null;this.cur=null;this.doing=null;if(this.shot){this.shot=null;api.shot(null)}
    if(R){this.G=grid(R);const ba=R.acts.find(a=>a.t=='boss'),b=ba?.person;if(ba){/* on duty the boss speaks to you, E stays with the work */this.bossAct=ba;R.acts.splice(R.acts.indexOf(ba),1)}if(b){b.o??={x:b.root.position.x,z:b.root.position.z};this.boss=b}}for(const g of[...this.guests])if(g.in!=this.place_&&(g.in=='in'||g.staff))g.gone()}
  fy(x,z){return this.room?0:api.W.groundY?.(x,z)??api.H(x,z)+.1}
  after(s,f){const q={t:this.t+s,f};this.timers.push(q);return q}
  every(s,f){const q={t:this.t+s,f,s};this.timers.push(q);return q}
  progress(k){this.to=clamp(k,0,1)}
  fx(n,v=1){if(api.Snd.fx)api.Snd.fx(n,{v});else if(OLD[n])api.Snd.hit?.(OLD[n],.35*v)}
  // ---- places to work
  spot(o){const s={r:.8,k:0,off:false,in:this.place_,...o,gone:()=>{const i=this.spots.indexOf(s);if(i>=0)this.spots.splice(i,1);if(this.cur===s)this.cur=null;if(this.doing===s)this.doing=null}};s.at??=[s.x,1,s.z];this.spots.push(s);return s}
  Y(s){return s.at[1]+(this.room?0:this.fy(s.at[0],s.at[2]))}
  labelOf(s){if(s.off||s.in!=this.place_||!!s.car!=!!api.car||s.when&&!s.when(this))return null;return(typeof s.label=='function'?s.label(this,s):s.label)||null}
  find(){const o=api.car||this.P.o,r=api.car?api.car.yaw:this.P.root.rotation.y;let b=null,m=1e9;for(const s of this.spots){const d=hypot(s.x-o.x,s.z-o.z);if(d>s.r)continue;const l=this.labelOf(s);if(!l)continue;const ax=s.at[0]-o.x,az=s.at[2]-o.z,al=hypot(ax,az)||1,f=(ax*sin(r)+az*cos(r))/al,q=d-.32*f-(s===this.cur?.16:0)-(this.next?.s===s?.22:0)-(s.first?5:0);if(q<m){m=q;b=s;s.txt=l}}return b}
  press(){if(this.doing){this.stop();return true}const s=this.cur=this.find();if(!s){if(this.moving)this.late=[null,this.t+.6];return!!this.moving}if(this.moving){this.late=[s,this.t+.5];return true}this.begin(s);return true}
  begin(s){const o=this.P.o;if(s.hold&&s.k>=1)s.k=0;s.run=0;this.from={x:o.x,z:o.z,r:this.P.root.rotation.y,t:0};this.latch=false;this.held=0;this.sndT=0;this.tap=.16;this.doing=s;s.start?.(this,s)}
  stop(){const s=this.doing;if(!s)return;this.doing=null;if(s.band&&s.k>.03&&s.k<1){const[a,b]=s.band,k=s.k;this.finish(s,k<a?clamp(1-(a-k)/a*1.1,.2,.95):k>b?.6:1)}s.end?.(this,s)}
  finish(s,q=1){this.doing=null;this.nt=0;const k=s.k;s.k=0;if(s.once)s.gone();try{s.do?.(this,s,q,k)}catch(e){oops(this.j.id+' '+(s.id||s.txt),e)}}
  // ---- things
  hang(t){if(t.parent&&t.parent!==this.root)this.root.attach(t);else this.root.add(t)}
  thing(n,f,o){return thing(n,f,o)}
  place(t,x,y,z,r=0){this.root.add(t);t.position.set(x,y+this.fy(x,z),z);t.rotation.set(0,r,0);t.free=true;t.visible=true;return t}
  take(t){if(this.hand===t)return t;if(this.hand)this.drop(this.hand);const was=t.parent;this.hang(t);t.visible=true;if(!was){this.pose(t);if(!t.free)t.position.y-=.12}t.free=false;this.hand=t;this.moving={t,k:0,a:t.position.clone(),q:t.quaternion.clone(),up:1};this.fx(t.data.snd||'cup',.7);return t}
  give(){const t=this.hand;this.hand=null;this.moving=null;return t}
  put(t,x,y,z,r=0,then){t??=this.hand;if(!t)return null;if(this.hand===t)this.hand=null;this.hang(t);t.free=true;t.visible=true;this.moving={t,k:0,a:t.position.clone(),q:t.quaternion.clone(),b:V(x,y+this.fy(x,z),z),r,then};this.after(.25,()=>this.fx(t.data.snd||'cup'));return t}
  drop(t){t??=this.hand;if(!t)return;if(this.hand===t)this.hand=null;if(this.moving?.t===t)this.moving=null;t.removeFromParent()}
  // ---- people
  async guest(o={}){const g=new Guest(this,o);this.guests.push(g);await g.load();return g}
  looks(){const L=(this.room?.cast||[]).filter(c=>!c.busy);return L.length?JSON.parse(pick(L).I):pick(this.d.cast||[{g:'m',e:'c',a:'m',outfit:'shirt'}])}
  walker(p){if(p.who){if(!this.guests.includes(p.who))this.guests.push(p.who);return p.who}const g=new Guest(this,{},p);this.guests.push(g);return p.who=g}
  walk(p,x,z,sp=1.15){return this.walker(p).go(x,z,sp)}
  // ---- words
  say(who,t,secs){return new Promise(r=>{this.lineQ.push({who,t,secs:secs||clamp(1.1+t.length*.052,2,6.5),r});if(this.lineQ.length>4)this.lineQ.splice(1,1)[0].r()})}
  nameOf(who){return who=='boss'?this.j.boss:who=='me'?this.S.name||'You':typeof who=='string'?who:who?.name||'A customer'}
  person(who){return who=='boss'?this.boss:who=='me'?this.P:who?.p||null}
  task(t,at,o={}){this.goal=t?{t,at,out:o.out??!this.room}:null}
  slip(id,o){let s=this.slips[id];if(!o){if(s){delete this.slips[id];s.d.classList.add('out');setTimeout(()=>s.d.remove(),320)}return}if(!s)s=this.slips[id]={d:el('','',this.ui,'sl')};const h=`<b>${esc(o.t)}</b>${(o.i||[]).map(([a,b])=>b?`<s>${esc(a)}</s>`:esc(a)).join('<br>')}${o.left!=null?'<i></i>':''}`;if(h!=s.h){s.h=h;s.d.innerHTML=h}s.o=o;if(o.left!=null){const i=s.d.lastChild;i.style.transform=`scaleX(${clamp(o.left,0,1).toFixed(3)})`;i.style.background=o.left>.5?'#5d8a4a':o.left>.22?'#d08a2a':'#c2402a'}}
  mark(q,why){this.marks.push([clamp(q,0,1),why||'']);if(why)api.toast(why)}
  get score(){return this.marks.length?this.marks.reduce((a,m)=>a+m[0],0)/this.marks.length:.5}
  tip(v,g){v=round(v*10)/10;if(v<=0)return;this.tips+=v;this.fx('coins');api.toast(`${g?.name||'They'} left you ${api.rm(v)}.`)}
  // an answer is a place in the room
  choose(who,text,opts,o={}){return new Promise(r=>{this.say(who,text,o.long||5.5);const made=[];let tm=null;const end=c=>{for(const s of made)s.gone();if(tm)tm.f=null;this.asking=null;(this.mem.d??=[]).push([this.S.day,o.id||'',c?.id||c?.t||'']);if(this.mem.d.length>30)this.mem.d.shift();if(c){if(c.fx)api.apply(c.fx);c.do?.(this,c);if(c.r)this.say(c.by||who,c.r)}r(c||null)};
    for(const c of opts)made.push(this.spot({x:c.x,z:c.z,at:c.at||[c.x,1.2,c.z],r:c.rad||.95,stand:c.stand,label:c.t,first:1,ask:1,when:c.when,do:()=>end(c)}));this.asking=text;tm=this.after(o.secs||40,()=>{o.none?.(this);end(null)})})}
  end(){if(this.phase=='work')this.phase='late'}
  // ---- every frame
  tick(dt){dt=min(dt,.25);const S=this.S;this.t+=dt;if(this.phase=='work')this.p=this.d.len===0?this.p+clamp(this.to-this.p,0,dt*.09):min(1,this.p+dt/this.len);if(this.phase!='out')S.min=min(1439,max(this.min0,this.min0+(this.min1-this.min0)*this.p));for(const k of['energy','hunger'])S.need[k]=max(S.need[k],5);
    for(const q of[...this.timers])if(this.t>=q.t){if(q.s)q.t+=q.s;else this.timers.splice(this.timers.indexOf(q),1);try{q.f?.(q)}catch(e){oops('timer',e)}}
    this.act(dt);if(this.d.next&&this.phase!='pay'&&this.phase!='out'&&!((this.nt=(this.nt||0)-dt)>0)){this.nt=.25;try{const q=this.next=this.d.next(this);if(q)this.task(q.t,q.at||(q.s?[q.s.x,q.s.z]:null),{out:q.out});else if(this.goal)this.task('Keep an eye on the door.')}catch(e){oops('next',e)}}for(const g of[...this.guests])g.tick(dt);this.talk(dt);try{this.d.tick?.(this,dt)}catch(e){if(!this.told){this.told=1;oops(this.j.id,e)}}this.overlay();
    if(this.phase=='work'&&this.d.len!==0&&this.p>=1||this.phase=='late'){this.phase='closing';this.closeT=this.t}
    if(this.phase=='closing'&&!this.doing&&(!this.d.busy?.(this)&&!this.asking||this.t-this.closeT>30)){this.p=1;this.phase='pay';for(const id in this.slips)this.slip(id);try{this.d.close?.(this)}catch(e){oops('close',e)}this.payday()}}
  act(dt){const P=this.P,o=P.o,keys=api.keys;if(!this.doing)this.cur=this.find();if(this.late&&!this.moving){const l=this.late[0]||this.find();if(this.t<this.late[1]&&!this.doing&&l&&(!l.hold||keys.KeyE)&&this.spots.includes(l)&&this.labelOf(l))this.begin(l);this.late=null}
    let s=this.doing;if(s&&s.car){if(s.hold){s.k+=dt/s.hold;if(!keys.KeyE)this.stop();else if(s.k>=1)this.finish(s)}else this.finish(s);return}
    if(s){const f=this.from;f.t+=dt;const mv=f.lx!==undefined?hypot(o.x-f.lx,o.z-f.lz):0;if(!s.roam&&mv>.03&&f.t>.25||s.roam&&hypot(o.x-s.x,o.z-s.z)>s.r+.25){this.stop();s=null}
      else{if(!s.roam){const k=ease(min(1,f.t/.22)),d=hypot(s.x-f.x,s.z-f.z),lim=s.stand===0?0:min(1,.5/(d||1));o.x=mix(f.x,mix(f.x,s.x,lim),k);o.z=mix(f.z,mix(f.z,s.z,lim),k);this.room?.collide(o,.28);P.root.rotation.y=f.r+wrap(atan2(s.at[0]-o.x,s.at[2]-o.z)-f.r)*k;P.root.position.x=o.x;P.root.position.z=o.z}
        f.lx=o.x;f.lz=o.z;if(!s.hold){this.tap-=dt;if(this.tap<=0)this.finish(s)}
        else{this.held+=dt;if(!keys.KeyE&&!this.latch){if(this.held<.26&&!s.nolatch)this.latch=true;else{this.stop();s=null}}
          if(s&&f.t>.2){s.run+=dt;s.k+=s.roam?(dt*.3+mv*1.1)/s.hold:dt/s.hold;s.during?.(this,s,min(1,s.k),dt);if(s.snd&&(this.sndT-=dt)<0){this.sndT=s.snd[1]||.5;this.fx(s.snd[0],.7)}if(s.k>=1){s.k=1;this.finish(s,s.band?.3:1)}}}}}
    if(!api.car){this.hands(dt,this.doing);this.view(dt)}}
  // where a carried thing is: level, before the breast, swinging a little against starts and turns
  pose(t,dt=0){const P=this.P,g=GRIP[t.grip]||GRIP.cup,b=P.N.Bip01_Spine2||P.N.Bip01_Neck;P.root.updateWorldMatrix(true,false);b.updateWorldMatrix(true,false);B.setFromMatrixPosition(b.matrixWorld);const r=P.root.rotation.y,sc=P.root.scale.y,f0=P.fy||0,y0=f0+1.27*sc,h=g.cart?f0:y0+clamp(B.y-y0,-.5,.05)*.55,[x,y,z]=g.o,fx=sin(r),fz=cos(r),bx=g.cart?P.o.x:mix(P.o.x,B.x,.5),bz=g.cart?P.o.z:mix(P.o.z,B.z,.5);t.position.set(bx-fz*x+fx*z,h+y*(g.cart?1:sc),bz+fx*x+fz*z);if(g.pole)t.position.y=max(t.position.y,f0+.02);
    if(dt){C.copy(P.root.position).sub(this.rp).divideScalar(dt);if(C.length()>8)C.set(0,0,0);this.sway.lerp(C,1-Math.exp(-dt*4));const ax=(C.x-this.sway.x)*.06,az=(C.z-this.sway.z)*.06,k=g.cart?0:1;t.rotation.set(-clamp(az*fz+ax*fx,-.16,.16)*k,r,clamp(ax*fz-az*fx,-.16,.16)*k,'YXZ')}else t.rotation.set(0,r,0);this.rp.copy(P.root.position)}
  // where a hand holds it. Written with x = the player's right; the thing's own x runs to the left
  gripOf(t,side){const g=GRIP[t.grip]||GRIP.cup,s=side=='R'?1:-1,[sw,sh,sd]=t.size,H=this[side],p=(x,y,z)=>H.to.set(-x,y,z).applyQuaternion(t.quaternion).add(t.position),f=(x,y,z)=>H.f1.set(-x,y,z),n=(x,y,z)=>H.n1.set(-x,y,z);
    if(g.two){if(g.cart){p(s*sw*.4,t.size[3]||.93,-sd/2-.03);f(0,-.35,1);n(0,-1,-.3);H.c1=.8}else if(g.under){p(s*sw*.36,-.012,-sd*.1);f(-s*.45,0,.9);n(0,1,0);H.c1=.12}else{p(s*sw/2,sh*.42,-sd*.05);f(0,-.25,1);n(-s,0,0);H.c1=.2}}
    else if(side=='L')return false;else{const h=t.handle;if(g.hang){p(0,sh,0);f(0,-1,.25);n(-1,0,0);H.c1=1}else if(g.under){p(.01,-.008,-.01);f(-.3,0,1);n(0,1,0);H.c1=.12}else if(g.pole){p(0,1.05,0);f(-.35,0,1);n(-1,0,-.3);H.c1=1}else if(h){p(-h[0],h[1],h[2]);f(-.35,-.15,1);n(-1,0,-.35);H.c1=.95}else{p(sw*.5,sh*.5,-.01);f(-.3,0,1);n(-1,0,-.3);H.c1=.6}}
    const yaw=Q2.setFromAxisAngle(UP,this.P.root.rotation.y);H.f1.applyQuaternion(yaw).normalize();H.n1.applyQuaternion(yaw).normalize();return true}
  hands(dt,s){const P=this.P,m=this.moving,R=this.R,L=this.L,r=P.root.rotation.y,fx=sin(r),fz=cos(r);let kr=0,kl=0,quick=18;
    if(m){m.k+=dt/(m.up?.42:.36);const t=m.t;if(m.up){this.pose(t);const e=ease(clamp((m.k-.32)/.68,0,1));A.copy(t.position);Q2.copy(t.quaternion);t.position.lerpVectors(m.a,A,e);t.position.y+=sin(e*PI)*.05;t.quaternion.slerpQuaternions(m.q,Q2,e)}else{const e=ease(clamp(m.k/.7,0,1));t.position.lerpVectors(m.a,m.b,e);t.position.y+=sin(e*PI)*.05;t.quaternion.slerpQuaternions(m.q,Q2.setFromAxisAngle(UP,m.r),e)}
      const h2=this.hand&&this.hand!==t&&this.hand;if(h2)this.pose(h2,dt);if(this.gripOf(t,'R'))kr=m.up?1:1-clamp((m.k-.72)/.28,0,1)*.6;if(h2?this.gripOf(h2,'L'):this.gripOf(t,'L'))kl=h2?1:kr;quick=24;if(m.k>=1){this.moving=null;this.nt=0;try{m.then?.(t)}catch(e){oops('put',e)}}}
    else if(this.hand&&!(s?.pose&&s.useHand&&s.run>0)){const t=this.hand;this.pose(t,dt);if(GRIP[t.grip]?.cart)this.cart(t);if(this.gripOf(t,'R'))kr=1;if(this.gripOf(t,'L'))kl=1;quick=60}
    // at work the tool leads and the hands follow
    let bend=0;const tool=s&&(s.tool||s.useHand&&this.hand)||null;if(s&&(s.pose||!s.hold)){const at=s.at,y=this.Y(s),on=min(1,s.run/.35),f=(POSE[s.pose]||POSE.reach)(this.t,s.k,on),ax=s.roam?mix(at[0],P.o.x,s.lean??.45):at[0],az=s.roam?mix(at[2],P.o.z,s.lean??.45):at[2],W=(H,q)=>H.to.set(ax-fz*q[0]+fx*q[2],y+q[1],az+fx*q[0]+fz*q[2]),dir=(v,x,y,z)=>v.set(-fz*x+fx*z,y,fx*x+fz*z).normalize();
      if((tool||!kr)&&f.r){W(R,f.r);kr=1;quick=26;if(tool){this.root.add(tool);tool.visible=true;tool.free=true;const l=f.tilt||[0,0,0],h=tool.handle||[0,.1,0];if(tool.far!=null)R.to.set(R.to.x-fz*tool.far,R.to.y,R.to.z+fx*tool.far);tool.position.copy(R.to);tool.rotation.set(l[0],r,-l[2],'YXZ');if(tool.home&&s.run<.4){const e=ease(min(1,s.run/.4));tool.position.lerpVectors(A.set(...tool.home),R.to,e);Q2.setFromAxisAngle(UP,tool.home[3]||0);tool.quaternion.slerpQuaternions(Q2,Q0.copy(tool.quaternion),e);R.to.copy(tool.position)}if(tool.grip!='cloth')R.to.add(A.set(f.pole?0:-h[0],f.pole?1.05:h[1],f.pole?0:h[2]).applyQuaternion(tool.quaternion));if(s.stream)this.stream(s,tool,at,y)}
        if(f.flat&&!tool||tool?.grip=='cloth'){dir(R.f1,-.15,-.12,1);R.n1.set(0,-1,0);R.c1=.1;R.to.y+=.025}else if(f.pinch){dir(R.f1,-.45,-.6,.75);dir(R.n1,-.7,-.5,-.1);R.c1=.55}else if(tool){dir(R.f1,-.35,-.25,1);dir(R.n1,-1,-.1,-.3);R.c1=.95}else{dir(R.f1,-.15,-.35,1);dir(R.n1,-.6,-.7,0);R.c1=.3}}
      if(f.l&&!kl){W(L,f.l);kl=1;if(tool&&f.pole)L.to.copy(tool.position).add(A.set(0,.75,0).applyQuaternion(tool.quaternion));if(f.lflat){dir(L.f1,.2,-.12,1);L.n1.set(0,-1,0);L.c1=.08}else if(f.lpinch){dir(L.f1,.45,-.6,.75);dir(L.n1,.7,-.5,-.1);L.c1=.55}else{dir(L.f1,.35,-.3,1);dir(L.n1,1,-.25,0);L.c1=f.lf??.5}}
      bend=(f.b||0)*clamp((1.25-at[1])*1.1,.08,.75)}
    if(this.jet&&!(s?.stream&&s.run>.4))this.jet.visible=false;{const o=this.toolOn;if(o&&o!==tool&&o!==this.hand){if(o.home)(this.back??=[]).push({t:o,k:0,a:o.position.clone(),q:o.quaternion.clone()});else if(!o.stay)o.visible=false}this.toolOn=tool}if(this.back)for(const b of[...this.back]){b.k=min(1,b.k+dt/.3);if(b.t===tool)b.k=1;else{const e=ease(b.k);b.t.position.lerpVectors(b.a,A.set(...b.t.home),e);b.t.quaternion.slerpQuaternions(b.q,Q2.setFromAxisAngle(UP,b.t.home[3]||0),e)}if(b.k>=1)this.back.splice(this.back.indexOf(b),1)}
    this.bend=mix(this.bend,bend,1-Math.exp(-dt*6));if(this.bend>.01){const b=P.N.Bip01_Spine;if(b){b.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(Q1);Q0.setFromAxisAngle(A.set(fz,0,-fx),this.bend);Q0.premultiply(Q2.copy(Q1).invert()).multiply(Q1);b.quaternion.premultiply(Q0)}}
    this.lastP??=P.root.position.clone();for(const[side,H,k]of[['R',R,kr],['L',L,kl]]){if(k&&H.k<.02){H.p.copy(H.to);H.f.copy(H.f1);H.n.copy(H.n1)}else if(H.k>=.02)H.p.add(A.copy(P.root.position).sub(this.lastP));if(k){const e=1-Math.exp(-dt*quick),g=1-Math.exp(-dt*16);H.p.lerp(H.to,e);H.f.lerp(H.f1,g);H.n.lerp(H.n1,g);H.c=mix(H.c,H.c1,g)}H.k+=(k-H.k)*(1-Math.exp(-dt*(k?13:8)));if(H.k>.01)hand(P,side,H.p,H.f,H.n,H.c,ease(H.k))}
    this.lastP.copy(P.root.position)}
  // what runs out of a pot: s.stream = {c:colour, from:[right, up, ahead] on the tool, y: height of the surface above at}
  stream(s,tool,at,y){const q=s.stream;if(s.run<.4)return;if(!this.jet){this.jet=new T.Mesh(new T.CylinderGeometry(.0038,.0026,1,8).translate(0,-.5,0),new T.MeshStandardMaterial({roughness:.15}))}const j=this.jet;if(j.parent!==this.root)this.root.add(j);j.visible=true;j.material.color.set(q.c);A.set(-q.from[0],q.from[1],q.from[2]).applyQuaternion(tool.quaternion).add(tool.position);B.set(at[0],y+(q.y?.()??.03),at[2]);j.position.copy(A);const l=A.distanceTo(B);j.scale.set(1,l,1);j.quaternion.setFromUnitVectors(UP,A.sub(B).divideScalar(l||1))}
  cart(t){if(!this.room)return;const c={x:t.position.x,z:t.position.z};this.room.collide(c,.34);const dx=c.x-t.position.x,dz=c.z-t.position.z;if(abs(dx)+abs(dz)>.001){const P=this.P;P.o.x+=dx;P.o.z+=dz;P.root.position.x+=dx;P.root.position.z+=dz;t.position.x+=dx;t.position.z+=dz}}
  // the picture comes close while the hands work, and goes back to where the player had it
  view(dt){const old=this.shot;if(old?.out&&old.k<=0){this.shot=null;api.shot(null)}const s=this.doing,on=s&&s.hold&&!s.roam&&s.cam!==false&&s.run>.12,c=api.cam,R=this.room;
    if(on&&!this.shot){const q=this.shot={s,back:{p:c.position.clone(),q:c.quaternion.clone(),f:c.fov},k:0,t:0,dur:1,focus:2,fn:(k,t,d)=>{const s=q.s;q.k=clamp(q.k+(q.out?-d/.4:d/.6),0,1);const e=ease(q.k);if(!q.p){const r=atan2(s.at[0]-this.P.o.x,s.at[2]-this.P.o.z),fx=sin(r),fz=cos(r),v=s.view||[-.52,.64,.16],y=this.Y(s);q.p=V(s.at[0]-fz*v[0]+fx*v[2],y+v[1],s.at[2]+fx*v[0]+fz*v[2]);if(R)q.p.set(clamp(q.p.x,-R.W/2+.2,R.W/2-.2),min(q.p.y,R.H-.25),clamp(q.p.z,-R.D/2+.2,R.D/2-.2));c.position.copy(q.p);c.lookAt(s.at[0]+fx*(v[3]||0),y+.07,s.at[2]+fz*(v[3]||0));q.q=c.quaternion.clone()}
        c.position.lerpVectors(q.back.p,q.p,e);c.quaternion.slerpQuaternions(q.back.q,q.q,e);api.lens(mix(q.back.f,api.fovFor(44),e));q.focus=mix(3,1,e);}};api.shot(q)}
    else if(this.shot&&(!on||this.shot.s!==s)){const q=this.shot;q.out=true;const L=this.from;if(!s&&L&&hypot(this.P.o.x-(L.lx??0),this.P.o.z-(L.lz??0))>.12){this.shot=null;api.shot(null)}}}
  // arrows over the places that can be used, the ring at the hands, names over heads
  overlay(){const L=[];if(!api.car)for(const s of this.spots){if(s===this.doing||L.length>7)continue;if((s.mark?s.mark(this):this.d.next&&!s.ask&&!s.hint?this.next?.s===s:this.hintOn||s.ask||s.hint)&&this.labelOf(s))L.push(s)}while(this.pins.length<L.length){const m=new T.Mesh(PIN.g??=new T.ConeGeometry(.045,.09,4).rotateX(PI),PIN.m??=new T.MeshBasicMaterial({color:0xffc36a,transparent:true,opacity:.92,fog:false}));m.renderOrder=5;this.root.add(m);this.pins.push(m)}
    this.pins.forEach((m,i)=>{const s=L[i];m.visible=!!s;if(s){m.position.set(s.at[0],this.Y(s)+(s.high??.34)+.025*sin(this.t*3+i),s.at[2]);m.rotation.y=this.t*1.4;m.scale.setScalar(s===this.cur?1.35:1)}});
    const s=this.doing,on=s?.hold&&s.k>0;this.ring.hidden=!on;if(on){const a=s.k*360,g=s.band,ok=g&&s.k>=g[0]&&s.k<=g[1];this.ring.style.background=g?`conic-gradient(${ok?'#8fd06a':'#ffc393'} ${a}deg,transparent 0),conic-gradient(rgba(20,16,30,.45) ${g[0]*360}deg,rgba(143,208,106,.75) 0 ${g[1]*360}deg,rgba(20,16,30,.45) 0)`:`conic-gradient(#ffc393 ${a}deg,rgba(20,16,30,.45) 0)`;show(this.ring,s.at[0],this.Y(s)+.2,s.at[2])}
    for(const id in this.slips){const o=this.slips[id].o;if(o.of){const l=o.of();if(l!=null)this.slip(id,{...o,left:l})}}}
  talk(dt){const q=this.lineQ,l=q[0];if(!l){if(!this.sub.hidden)this.sub.hidden=true;return}
    if(!l.on){l.on=1;l.left=l.secs;this.sub.innerHTML=`<b>${esc(this.nameOf(l.who))}</b>${esc(l.t)}`;this.sub.hidden=false;const p=this.person(l.who),g=p?.who;l.p=p;if(p&&p!==this.P){Pe.lookAt?.(p,this.P);if(p.pose!='sit'&&!g?.walking){l.pose=p.pose;p.pose='talk';if(!g?.seat&&!g?.fixed)this.walker(p).face(this.P.o.x,this.P.o.z)}}}
    l.left-=dt;if(l.left<=0||q.length>2&&l.left<l.secs-1.6){q.shift();const p=l.p;if(p&&p!==this.P&&p.pose=='talk')p.pose=l.pose=='talk'?'idle':l.pose||'idle';l.r()}}
  hush(){for(const l of this.lineQ.splice(0)){const p=l.p;if(p&&p!==this.P&&p.pose=='talk')p.pose=l.pose=='talk'?'idle':l.pose||'idle';l.r()}}
  // ---- the end of the day
  payday(){const j=this.j,sc=this.sc=this.score,b=this.room&&this.boss,L=this.lines,said=sc>.8?pick(L.good||['Tomorrow also like this, okay?']):sc>.5?pick(L.ok||['Not bad. Not bad.']):pick(L.bad||['Everybody has a day like this. Not two.']);this.spots.length=0;this.cur=this.next=null;if(this.hand)this.drop(this.hand);for(const g of[...this.guests])if(!g.staff&&g.in==this.place_)g.leave();
    if(!b)return this.pay(said);this.hush();this.say('boss',`${this.S.name||'Eh'}, finish already. Come, your pay.`,4);this.task(`Get your pay from ${j.boss}.`,[0,0]);
    const s=this.spot({x:0,z:0,at:[0,1.15,0],r:1.5,stand:0,first:1,hint:1,high:.75,label:'Take your pay',do:()=>{s.gone();this.pay(said)}}),up=()=>{const o=b.root.position,P=this.P.o,d=atan2(P.x-o.x,P.z-o.z);s.x=o.x+sin(d)*.85;s.z=o.z+cos(d)*.85;s.at=[o.x,1.15,o.z];if(this.goal)this.goal.at=[o.x,o.z]};up();const tm=this.every(.2,()=>{if(this.paid)tm.f=null;else up()});
    this.after(9,()=>{if(!this.paid){const P=this.P.o,o=b.root.position,d=atan2(o.x-P.x,o.z-P.z);this.walk(b,P.x+sin(d)*.9,P.z+cos(d)*.9,1.3)}});this.after(24,()=>{if(!this.paid){s.gone();this.pay(said)}})}
  pay(said,early){if(this.paid)return;this.paid=1;const S=this.S,j=this.j,sc=this.sc??this.score,part=this.part*(early?clamp(this.p,0,1):1),tips=round(this.tips*10)/10,b0=round(j.pay*(.65+.5*sc)*(1+max(0,S.rep-50)/250)*part);api.done(sc,true,part);this.phase='out';if(S.more.shift)delete S.more.shift.open;this.task(null);byId('wpay')?.remove();
    S.money+=tips;const d=el('wpay',`<h3>${esc(j.t)}, day ${S.day}</h3><p><span>${part<.99?`Hours done, ${max(1,round(part*(j.h[1]-j.h[0])))} of ${j.h[1]-j.h[0]}`:'Shift'}</span><span>${api.rm(b0)}</span></p>${tips?`<p><span>Tips</span><span>${api.rm(tips)}</span></p>`:''}<p><span>In your hand</span><span>${api.rm(b0+tips)}</span></p><em>${esc(said?'“'+said+'”':early?'You left early.':'')}</em>`);setTimeout(()=>d.remove(),11000);if(said&&this.room){this.hush();this.say('boss',said,4)};if(this.boss&&this.room)Pe.gesture?.(this.boss,'give',{at:this.P.root.position});this.last={base:b0,tips,sc,part};this.after(7,()=>this.close());api.save()}
  close(){if(this.shut)return;this.shut=1;if(this.room&&this.bossAct&&!this.room.acts.includes(this.bossAct))this.room.acts.push(this.bossAct);if(this.shot){this.shot=null;api.shot(null)}for(const d of[this.ui,this.sub,this.ring])d.remove();for(const g of[...this.guests]){g.tag(null);if(g.staff){if(g.p){g.p.spd=0;g.p.who=null}}else g.gone()}if(this.hand)this.drop(this.hand);this.rootOut?.removeFromParent();for(const s of this.pins)s.visible=false;for(const l of this.lineQ)l.r();this.lineQ=[];if(this.S.more.shift)delete this.S.more.shift.open;try{this.d.over?.(this)}catch(e){oops('over',e)}if(w===this)w=null}}
// ---------- somebody who comes in
class Guest{
  constructor(w,o,p){Object.assign(this,{w,o1:o,p:p||null,name:o.name||'A customer',left:1,in:w.place_,room:w.room});if(p){this.staff=1;p.o??={x:p.root.position.x,z:p.root.position.z};this.o=p.o}else this.o={x:0,z:0}}
  get door(){const R=this.room;return this.o1.from||R&&(this.w.d.door||[-(R.set?.shell?.front?.[0]?.[0]||0),R.D/2+1.6])||[this.w.P.o.x+9,this.w.P.o.z+9]}
  async load(){const w=this.w,R=this.room,o=this.o1,L=R?R.cast??=[]:w.outCast??=[],I=JSON.stringify(o.look||w.looks());let c=L.find(c=>c.I==I&&!c.busy);if(!c){c={I};c.job=api.makePerson(JSON.parse(I)).then(p=>{c.p=p});L.push(c)}c.busy=true;if(!c.p)await c.job;this.c=c;if(w.shut)return this;const p=this.p=c.p,f=this.door;if(!R)api.afoot?.(p);p.who=this;p.o=this.o;this.o.x=f[0];this.o.z=f[1];p.root.position.set(f[0],w.fy(f[0],f[1]),f[1]);p.root.rotation.y=o.r??PI;p.pose=o.pose||'idle';p.over=null;p.spd=0;p.root.visible=true;(R?R.scene:api.scene).add(p.root);if(R&&!R.people.includes(p))R.people.push(p);return this}
  set pose(v){if(this.p)this.p.pose=v}get pose(){return this.p?.pose}
  say(t,s){return this.w.say(this,t,s)}
  face(x,z){this.turn=atan2(x-this.o.x,z-this.o.z)}
  tag(t){if(!t){this.tagD?.remove();this.tagD=null;return}this.tagD??=el('','',document.body,'wtag');this.tagD.innerHTML=esc(t)+(this.waiting?'<i></i>':'')}
  go(x,z,sp){const w=this.w,o=this.o,G=this.room&&w.G;if(!this.p)return Promise.resolve();if(this.p.pose=='sit'){this.p.pose='idle';this.up=.55}this.seat=null;this.turn=null;if(!G)this.path=[[x,z]];else{const e=w.room.D/2-.75,out=v=>v>w.room.D/2-.3;this.path=out(o.z)?[[o.x,e],...route(G,o.x,e,x,z)]:out(z)?[...route(G,o.x,o.z,x,e),[x,z]]:route(G,o.x,o.z,x,z)}this.sp=sp||this.o1.speed||(this.o1.look?.a=='o'?.85:1.15);this.walking=true;this.held=0;this.res?.();return new Promise(r=>this.res=r)}
  async sit(x,z,r){await this.go(x,z);if(!this.p||this.out)return this;this.slide={x:this.o.x,z:this.o.z,X:x,Z:z,k:0,r0:this.p.root.rotation.y,r};this.seat=[x,z,r];await new Promise(q=>this.slideR=q);return this}
  wait(secs,o={}){this.waiting={n:secs,t:0,...o};if(this.tagD&&!this.tagD.querySelector('i'))this.tagD.append(document.createElement('i'));return this}
  fine(){const q=this.waiting,l=q?clamp(1-q.t/q.n,0,1):1,p=this.p;this.waiting=null;this.left=l;this.tag(null);if(p){if(p.pose=='wave')p.pose=this.seat?'sit':'idle';p.over=null}return l}
  async leave(){if(this.out||!this.p)return;this.waiting=null;this.tag(null);this.p.over=null;this.out=true;const f=this.door;await this.go(f[0]+(random()-.5)*.3,f[1]+.5);this.gone()}
  gone(){const p=this.p,R=this.room,G=this.w.guests,j=G.indexOf(this);if(j>=0)G.splice(j,1);this.tag(null);this.res?.();this.slideR?.();if(!p)return;p.spd=0;p.who=null;if(!this.staff){p.root.removeFromParent();const i=R?R.people.indexOf(p):-1;if(i>=0)R.people.splice(i,1);if(this.c)this.c.busy=false}this.p=null}
  tick(dt){const p=this.p,o=this.o,w=this.w;if(!p||this.in!=w.place_)return;const root=p.root;
    if(this.up>0){this.up-=dt;p.spd=0}
    else if(this.slide){const s=this.slide;s.k=min(1,s.k+dt/.7);const e=ease(s.k);o.x=mix(s.x,s.X,e);o.z=mix(s.z,s.Z,e);root.rotation.y=s.r0+wrap(s.r-s.r0)*min(1,e*1.5);p.spd=s.k<.5&&hypot(s.X-s.x,s.Z-s.z)>.1?.6:0;if(s.k>.45&&p.pose!='sit'){p.pose='sit';p.spd=0}if(s.k>=1){this.slide=null;this.slideR?.()}}
    else if(this.walking){let q=this.path[0];while(q&&hypot(q[0]-o.x,q[1]-o.z)<(this.path.length>1?.16:.05)){this.path.shift();q=this.path[0]}
      if(!q){this.walking=false;p.spd=0;const r=this.res;this.res=null;r?.()}
      else{const dx=q[0]-o.x,dz=q[1]-o.z,d=hypot(dx,dz),P=w.P.o,px=P.x-o.x,pz=P.z-o.z,pd=hypot(px,pz),ahead=pd<.75&&(px*dx+pz*dz)/(pd*d||1)>.45;// nobody walks through the player: they stop, then go round
        if(p.pose!='idle'&&p.pose!='talk')p.pose='idle';let sp=this.sp;if(ahead&&this.held<1.6){this.held+=dt;sp=0}else if(pd>1)this.held=0;const tr=wrap(atan2(dx,dz)-root.rotation.y);root.rotation.y+=tr*min(1,dt*8);sp*=max(.25,1-abs(tr)*.55);p.spd=mix(p.spd||0,sp,min(1,dt*7));const m=min(d,p.spd*dt);o.x+=dx/d*m;o.z+=dz/d*m;if(pd<.42&&pd>.01&&w.room){o.x-=px/pd*(.42-pd);o.z-=pz/pd*(.42-pd)}if(!w.room)api.W.collide(o,.3)}}
    else{p.spd=0;if(this.turn!=null&&p.pose!='sit'){const t=wrap(this.turn-root.rotation.y);root.rotation.y+=t*min(1,dt*6);if(abs(t)<.02)this.turn=null}}
    root.position.set(o.x,w.fy(o.x,o.z),o.z);if(!w.room)Pe.animate(p,dt,p.spd||0);
    const q=this.waiting;if(q){q.t+=dt;const l=1-q.t/q.n;this.left=clamp(l,0,1);if(this.tagD){const i=this.tagD.querySelector('i');if(i){i.style.transform=`scaleX(${this.left.toFixed(3)})`;i.style.background=l>.5?'#8fd06a':l>.22?'#ffc393':'#ff8a6a'}}if(!q.w&&l<(q.wave??.5)){q.w=1;if(q.call)this.say(q.call);if(!this.seat)p.pose='wave'}if(q.w&&this.seat){const v=w.t%6<2.2?'hail':null;if(p.over!==v)p.over=v}if(l<=0){this.fine();q.up?.()}}
    if(this.p&&p.over=='hail'){B.setFromMatrixPosition(p.N.Bip01_Neck.matrixWorld);const r=root.rotation.y;hand(p,'R',V(B.x-cos(r)*.26+sin(r)*.12,B.y+.42+.03*sin(w.t*9),B.z+sin(r)*.26+cos(r)*.12),V(-cos(r)*.25*sin(w.t*9),1,sin(r)*.25*sin(w.t*9)),V(sin(r),0,cos(r)),.08,.95)}
    if(this.tagD){B.setFromMatrixPosition(p.N.Bip01_Head.matrixWorld);show(this.tagD,B.x,B.y+.3,B.z);this.tagD.style.opacity=hypot(B.x-w.P.o.x,B.z-w.P.o.z)>9?.55:1}}}
// ---------- plugged into the game
const fetchCast=(R,d)=>{R.cast=[];let ch=Promise.resolve();for(const l of(d.cast||[]).slice(0,TINY?3:LITE?4:9)){const c={I:JSON.stringify(l),p:null};R.cast.push(c);c.job=ch=ch.then(()=>api.makePerson(l)).then(p=>{c.p=p}).catch(e=>oops('cast',e))}};
function clockIn(){const j=api.job(),d=JOBS[j?.id],R=api.inside;if(!d||!R||R.b?.job!==j)return false;if(w)return true;try{api.more.drop?.()}catch{}try{api.more.deeds?.hold?.(400)}catch{}w=new Shift(d,j);R.acts=R.acts.filter(a=>a.t!='work');const Z=R.acts.find(a=>a.t=='exit'),zx=Z?.x||0,zz=Z?.z??R.D/2-.6;
  if(!d.out)w.spot({id:'exit',x:zx,z:zz,at:[zx,1.4,zz+.6],r:.95,hold:1.1,cam:false,nolatch:1,mark:()=>false,label:w=>w.phase=='work'?'Hold: leave early, paid for the hours done':null,do:()=>{const q=w;q.pay('',true);q.close();api.leave()}});
  w.fx('stamp');Promise.resolve().then(()=>d.begin(w)).catch(e=>oops(j.id,e));return true}
export default {name:'shift',
  init(a){api=a;if(!byId('wcss')){const s=document.createElement('style');s.id='wcss';s.textContent=css;document.head.append(s)}const S=a.S,m=S.more.shift;if(m?.open){/* the page was closed in the middle of a shift: it is still that morning */if(m.open.day==S.day&&S.worked<S.day)S.min=min(S.min,m.open.min);delete m.open}},
  // hooks of main.js: the room of the job, who stands in it, the start, the goal, no events while at work
  workset:j=>JOBS[j.id]?.set||null,
  staff(R,j){const d=JOBS[j.id];if(!d)return false;const b=d.boss||[1.6,R.D/2-3.4,-.4],c=d.clock||[-1.6,R.D/2-3.2];R.put({id:j.bi,g:j.bl[0],e:j.bl[1],a:j.bl[2],outfit:d.bossOutfit||(j.bl[0]=='m'?'shirt':j.bl[1]=='m'?'kurung':'office'),hair:1},b[0],b[1],b[2],b[3]||'idle',{t:'boss',label:'Talk to '+j.boss},true);if(w)R.isJob=1;else if(api.S.worked<api.S.day)R.acts.push({x:c[0],z:c[1],r:1.3,t:'work',label:'Clock in',person:null});fetchCast(R,d);return true},
  work:()=>clockIn(),
  onduty:()=>!!w&&w.phase!='out',
  goal(where){const g=w?.goal;if(!g)return null;const o=api.P.o,A=(x,z,tx,i)=>({x,z,ch:w.j.t,tx,k:'shift',...(i?{in:1}:{})});if(where=='in')return w.room&&!g.out?A(g.at?.[0]??o.x,g.at?.[1]??o.z,g.t,1):null;if(g.out)return A(g.at?.[0]??o.x,g.at?.[1]??o.z,g.t);if(api.inside)return null;const s=api.SP[w.j.spot];return A(s.x,s.z,'Go back in to work.')},
  near(){if(!w)return null;const s=w.doing||w.cur;if(!s)return null;return['E',w.doing&&s.hold?(s.band?'Let go when it is right':'Working'):(s.hold&&!/^hold/i.test(s.txt||'')?'Hold: ':'')+(s.txt||''),()=>{},{first:1}]},
  key(c){return!!w&&c=='KeyE'&&w.press()},
  act(a){if(w&&w.phase!='out'&&(a.t=='boss'||a.t=='food'||a.t=='exit'&&w.phase=='work'&&!w.d.out)){if(a.t=='boss')w.say('boss',pick(w.lines.nag||['Talk later. Work first.']));return true}return false},
  entered(R){if(w&&R!==w.room&&R?.b?.job===w.j){w.here(R);try{w.d.back?.(w)}catch(e){oops('back',e)}}},
  tick(dt){if(!w)return;const R=api.inside;if(w.room&&R!==w.room){if(w.d.out)w.here(null);else{const q=w;q.pay('',true);q.close();return}}if(!w.room&&R)return;/* somewhere else indoors: the shift waits */w.tick(dt)},
  // slept, or let the days go by, in the middle of a walk outside: that shift ends with the hours done, and the new day is still free for work
  newDay(){const q=w;if(!q)return;if(q.phase!='out'){q.pay('',true);api.S.worked=api.S.day-1}q.close()},
  left(){if(!w||w.d.out&&w.phase=='work')return;const q=w;if(q.phase!='out')q.pay('',q.phase=='work');q.close()}};
export {Shift,grid};
