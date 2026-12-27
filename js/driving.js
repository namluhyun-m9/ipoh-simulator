// The player at the wheel: small helps, what a knock means, a way out when the car is stuck. The car itself and the other drivers are in js/vehicles.js.
import * as W from './world.js';import {drive,bump,place,overlap} from './vehicles.js';
const {sin,cos,atan2,hypot,abs,min,max,sqrt,sign,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>atan2(sin(a),cos(a));
const DRIVE=r=>r.c>0&&r.c<9||r.c==16;let jam=0,lost=0,free=9,wait=0,late=-999,crash=-999,m=null; // m: the other driver who got out
const across=(o,a)=>o.len?abs(sin(o.yaw-a))*o.len/2+abs(cos(o.yaw-a))*o.wid/2:.3;

// ---------- helps ----------
// where the lane goes from here: a point ahead on the left half, and how soon the road itself bends
function lane(c,far){const a=W.roadAt(c.x,c.z,8,DRIVE);if(!a)return null;let{r,i}=a,p=r.p,ang=atan2(p[2*i+2]-p[2*i],p[2*i+3]-p[2*i+1]),d=r.f&4||cos(ang-c.yaw)>0?1:-1;if(d<0)ang+=PI;if(abs(wrap(ang-c.yaw))>.65)return null;
  const dx=sin(ang),dz=cos(ang),x=p[2*i],z=p[2*i+1],o=(c.x-x)*dz-(c.z-z)*dx,w=r.w,one=r.f&4,mid=w*(one?.25:.5),lo=one?-w+c.wid/2+.2:c.wid/2+.1,hi=max(lo,w-c.wid/2-.2),off=free>3?mid:clamp(o,min(lo,mid),hi);
  let j=d>0?i+1:i,X=c.x-dz*o,Z=c.z+dx*o,L=0,h=ang,bend=99,bw=0,arms=99,out=null;for(let n=0;n<14;n++){const x1=p[2*j],z1=p[2*j+1],l=hypot(x1-X,z1-Z);if(l>.01){const h1=atan2(x1-X,z1-Z);if(n&&bend>90&&abs(wrap(h1-ang))>.4){bend=L;bw=abs(wrap(h1-ang))}h=h1;if(!out&&L+l>=far){const t=far-L;out={x:X+sin(h)*t+cos(h)*off,z:Z+cos(h)*t-sin(h)*off}}}
    L+=l;X=x1;Z=z1;if(out&&L>24)return{...out,bend,bw,arms};if(arms>90&&L<24&&W.nextRoads(r,j).some(([q])=>q!==r&&q.c<8&&(q.n!==r.n||!q.n)))arms=L;if(j+d>=0&&j+d<p.length/2){j+=d;continue}let best=null,m=.5,cnt=0;for(const[q,k]of W.nextRoads(r,j)){if(!DRIVE(q))continue;for(const s of q.f&4?[1]:[1,-1]){const e=k+s;if(e<0||e>=q.p.length/2||q===r&&s==-d)continue;cnt++;const t=abs(wrap(atan2(q.p[2*e]-X,q.p[2*e+1]-Z)-h));if(t<m||cnt==1&&t<1.7){m=t;best=[q,e,s]}}}if(!best||cnt>1&&m>=.5)break;[r,j,d]=best;p=r.p}
  return{x:X+cos(h)*off,z:Z-sin(h)*off,...out,bend,bw,arms,end:L}}
// a turn: whoever holds the key near a corner wants the street that leaves on that side. trn: that street; the car slows down, takes the corner in the right lane and looks down the new street by itself.
// The other key or the brake ends it. A key still held after the turn does nothing for 1.8 s (people let go late); then the wheel does exactly what the hand does
let trn=null,press=0,after=0;
function corner(c,side){const a=W.roadAt(c.x,c.z,8,DRIVE);if(!a)return null;let{r,i}=a,p=r.p,h=atan2(p[2*i+2]-p[2*i],p[2*i+3]-p[2*i+1]),d=cos(h-c.yaw)>0?1:-1;if(d<0)h+=PI;if(abs(wrap(h-c.yaw))>.8)return null;const reach=5+c.v*.95,ux=sin(c.yaw),uz=cos(c.yaw);let j=d>0?i:i+1,best=null,bs=99;
  for(let n=0;n<9;n++){const X=p[2*j],Z=p[2*j+1],L=(X-c.x)*ux+(Z-c.z)*uz;if(L>reach)break;const on=[];for(const[q,k]of W.nextRoads(r,j))if(DRIVE(q))for(const s of q.f&4?[1]:[1,-1]){const e=k+s;if(e<0||e>=q.p.length/2||q===r&&s==-d)continue;let u=e,l=hypot(q.p[2*u]-X,q.p[2*u+1]-Z);while(l<7&&u+s>=0&&u+s<q.p.length/2){u+=s;l=hypot(q.p[2*u]-X,q.p[2*u+1]-Z)}if(l<3)continue;const h1=atan2(q.p[2*u]-X,q.p[2*u+1]-Z),t=wrap(h1-c.yaw);on.push([q,e,s]);
      if(L>-5&&t*side>.55&&abs(t)<2.5){const m=max(0,L)+(q.c>7?7:0)+abs(abs(t)-1.4)*3;if(m<bs){bs=m;const o=q.f&4?q.w*.25:q.w*.5,X1=X+cos(h1)*o,Z1=Z-sin(h1)*o,D=ux*cos(h1)-uz*sin(h1)||1e-6,g=((X1-c.x)*cos(h1)-(Z1-c.z)*sin(h1))/D;/* where my line meets the lane of the new street */best={x:c.x+ux*g,z:c.z+uz*g,h:h1,a:abs(t),side,t:0,w:q.w}}}}
    if(j+d>=0&&j+d<p.length/2){j+=d;continue}const f=on.map(q=>[abs(wrap(atan2(q[0].p[2*q[1]]-X,q[0].p[2*q[1]+1]-Z)-h)),q]).sort((a,b)=>a[0]-b[0])[0];if(!f||f[0]>.6)break;[r,j,d]=f[1];p=r.p}
  return best&&hypot(best.x-c.x,best.z-c.z)<reach+9?best:null}
function turning(c,fw,st,dt){press=abs(st)>.3?press+dt:0;const v=c.v;if(after>0){after=abs(st)>.1?after-dt:0;if(after>0&&st*(turning.s||0)>0)st=0}
  if(!trn&&press>.1&&!(after>0)&&!turning.spent&&v>1.2&&v<13.5&&fw>=0){trn=corner(c,sign(st));if(!trn&&press>.5)turning.spent=1}if(!press)turning.spent=0;
  const q=trn;if(!q)return[st,99];q.t+=dt;q.k=(q.k||0)+(press?dt:0);if(!press&&q.k<.25){trn=null;return[0,99]}/* a short tap is a small correction, not a turn */const y=wrap(q.h-c.yaw),X=q.x-c.x,Z=q.z-c.z,d=X*sin(c.yaw)+Z*cos(c.yaw),A=-(X*sin(q.h)+Z*cos(q.h));
  if(fw<0||st*q.side<-.1||q.t>6||v<-.1){trn=null;turning.spent=1;return[st,99]}if(abs(y)<.16||y*q.side<0){trn=null;turning.s=q.side;after=1.8;turning.spent=1;free=9;return[0,99]}
  // look at a point that slides round the corner; the slower, the nearer
  const la=2.5+v*.36,l=hypot(X,Z),f=A>0||l<la?max(A,0)+max(2.2,la-(A>0?0:l*.8)):0,tx=q.x+sin(q.h)*f,tz=q.z+cos(q.h)*f,e=wrap(atan2(tx-c.x,tz-c.z)-c.yaw),vt=q.a>1.9?4.2:q.a>1.05?(q.w<3?4.6:5.3):7.5;
  return[clamp(e*2.1,-1,1),sqrt(vt*vt+9*max(0,(A>0?0:d)-3.5))]}
// way: a point ahead on the way the player follows, or null. Your own keys always win.
function helped(c,fw,st,fast,way,list,people,on,dt){const s=sin(c.yaw),k=cos(c.yaw),v=c.v;free=abs(st)>.12?0:free+dt*(c.rub||v<0?20:1);/* after a bump: to the middle of the lane, not along the wall */let cap=99,brake=0;if(on){const q=turning(c,fw,st,dt);st=q[0];cap=q[1];if(trn)free=0}else trn=null;
  if(on&&!trn&&fw>0&&v>1){let e=null;if(way){const r=W.roadAt(way.x,way.z,6),q=r&&!(r.r.f&4)?r.r.w*.42:0;e=wrap(atan2(way.x+k*q-c.x,way.z-s*q-c.z)-c.yaw);if(abs(e)>1.7)e=null;else cap=min(cap,sqrt((way.tw>1.9?16:way.tw>1.1?36:81)+7*max(0,(way.tl??1e9)-7)),abs(e)>.9?4.5:abs(e)>.45?7:99)}
    else{const l=lane(c,5+v*.75);if(l){if(l.arms<24)cap=min(cap,sqrt(76+6*max(0,l.arms-7)));if(l.end)cap=min(cap,sqrt(30+6*max(0,l.end-7)));e=wrap(atan2(l.x-c.x,l.z-c.z)-c.yaw);if(abs(e)>1.2)e=null;if(l.bend<60)cap=min(cap,sqrt((l.bw>1?36:81)+6*max(0,l.bend-5)))}}
    if(e!==null&&!st)st=clamp(e*1.7,-.7,.7)*clamp((free-.2)*2.5,0,1)}
  // your foot comes off by itself behind a car and for people; Shift means you want it otherwise
  if(fw>=0&&v>-.2&&!fast){const w=v>1?(c.w||0)/v:0;for(const o of [...list,...people]){const dx=o.x-c.x,dz=o.z-c.z,f=dx*s+dz*k;if(f<.5||f>11+v*2)continue;const sd=dx*k-dz*s-.5*w*f*f;if(abs(sd)>c.wid/2+across(o,c.yaw)+(o.len?.22:.12))continue;const g=f-c.len/2-(o.len?abs(cos(o.yaw-c.yaw))*o.len/2+abs(sin(o.yaw-c.yaw))*o.wid/2:.4),ov=max(0,(o.v||0)*cos((o.yaw??0)-c.yaw));cap=min(cap,sqrt(ov*ov+7*max(0,g-1.3)))}}
  wait=cap<.6&&v<.6?wait+dt:max(0,wait-dt/2);if(wait>1.5||wait>.4&&abs(st)>.5)cap=max(cap,1.6); // it never holds you back for good
  if(v>cap+.2){fw=max(-1,(cap-v)*.45);if(v>cap+1.3)brake=1;if(cap<.6&&v<.8){fw=0;brake=1}}else if(v>cap-.3)fw=min(fw,.15);return[fw,st,brake]}

// ---------- one step ----------
// a thumb never pushes quite straight: the first fifth of the round stick counts as straight on (keys are always whole)
const thumb=v=>sign(v)*max(0,(min(1,abs(v))-.2)/.8)**1.3;
const wet=(x,z)=>{if(!W.isWater(x,z))return false;const r=W.roadAt(x,z,14,()=>1);return!r||r.d>r.r.w+1}; // water that no road or bridge goes over
export function step(A,c,dt,fw,sd,way,list,hear){fw=thumb(fw);sd=thumb(sd);const tr=A.traffic,K=A.keys,fast=!!(K.ShiftLeft||K.ShiftRight),d0=fw;if(tr)tr.honk??=(o,d)=>{const v=.05*(1-d/45);A.Snd.tone(o.k=='bike'?620:o.len>5?250:415,.22,v,'square');A.Snd.tone(o.k=='bike'?700:o.len>5?310:520,.22,v*.7,'square')};
  const[th,st,br]=helped(c,fw,-sd,fast,way,list,(A.peds||[]).map(p=>p.o),!A.S.free,dt),x=c.x,z=c.z,hit=drive(c,th,st,K.Space||br,dt,fast);if(c.tipped)A.Snd.tone(180,.12,.09,'triangle');if(hit>.8)blow(A,c,hit,null,hear);
  if(!(c.free>A.tt)){const h=bump(c,list);if(h>.8)blow(A,c,h,c.knock?.o,hear)}
  // the bank of a river or a lake holds a car: the end that goes first may not leave the land
  if(c.v){const f=sign(c.v)*(c.len/2+.25);if(wet(c.x+sin(c.yaw)*f,c.z+cos(c.yaw)*f)&&!wet(x,z)){if(abs(c.v)>3)A.Snd.tone(90,.16,.12,'triangle');c.x=x;c.z=z;c.v*=-.2}}
  jam=abs(d0)>.3&&hypot(c.x-x,c.z-z)<.7*dt&&!br?jam+dt:abs(c.v)>2.5?0:max(0,jam-dt);lost=c.off&&abs(c.v)<1.2?lost+dt:0;if(m)other(A,c,dt,hear)}
export const stuck=()=>jam>1.4||lost>2.5;

// ---------- a knock ----------
// h: speed of the blow in m/s. Under 15 km/h a sound and nothing else; up to 35 a scratch and sometimes a word; above that the panel beater, and he is paid once in four minutes.
function blow(A,c,h,o,hear){if(A.tt-(c.thud??-9)>.35){c.thud=A.tt;A.Snd.tone(60+h,.16+min(.2,h*.02),min(.24,.05+h*.018),h>4.2?'square':'triangle')}if(c.sh?.body&&c.sp?.p&&!o)c.sp.p.v+=min(.5,h*.05);
  if(h<4.2)return;if(h>9.7){if(A.tt-crash<240)return;crash=late=A.tt;if(o&&A.more?.any('crash',c,h))return;const rm=min(80,Math.round((40+(h-9.7)*7)/10)*10),pay=A.S.money<rm+20?0:rm;A.apply({...(pay>0&&{money:-pay}),mood:-3});return A.toast(pay?'The panel beater in Silibin says hello.':'The panel beater looks at your wallet and puts his pen away. “Next time.”')}
  if(!o?.path||A.tt-late<70)return;late=A.tt;const q=Math.random();if(q<.45)A.toast(o.k=='bike'?'The rider checks his mirror, then lifts a thumb. Nothing broken.':'The other driver lifts one hand from the wheel. A scratch, nothing more.');else if(q<.75&&A.makePerson)out(A,c,o,h)}
// the other driver gets out, looks at the bumper, says something. You may answer or drive on.
const LOOK=[{g:'m',e:'i',a:'m',outfit:'shirt'},{g:'f',e:'m',a:'m',outfit:'kurung'},{g:'m',e:'c',a:'o',outfit:'polo'},{g:'f',e:'c',a:'y',outfit:'office'}],HI=['“Aiyo. You looked at the hills or at the road?”','“It’s only the bumper. That’s what a bumper is for.”','“My wife will say it was me anyway.”','“Slowly, slowly. Nobody’s waiting for you, right?”'],BYE=['“Okay lah. Drive slowly.”','“No harm. Go, go, the people behind are hungry.”','“Sorry is enough. Keep left, ya.”'];
async function out(A,c,o,h){if(m)return;const n=Math.random()*4|0,me=m={o,h,t:0,st:0,n};const p=await A.makePerson(LOOK[n]).catch(()=>null);if(!p||m!==me){if(m===me)m=null;return}A.afoot?.(p);const side=-(o.wid/2+.5);p.o={x:o.x+cos(o.yaw)*side,z:o.z-sin(o.yaw)*side};p.root.rotation.y=o.yaw;p.pose='idle';p.tick=(dt,tt)=>A.animate(p,dt,me.sp||0);A.settleOn(p);A.scene.add(p.root);A.extras.push(p);me.p=p}
function gone(A){if(m?.p){A.scene.remove(m.p.root);const i=A.extras.indexOf(m.p);if(i>=0)A.extras.splice(i,1)}m=null}
function other(A,c,dt,hear){const q=m,p=q.p;if(!p)return;q.t+=dt;q.o.v=0;q.o.shock=1;const f=q.goal??=(()=>{const s=(c.x-q.o.x)*sin(q.o.yaw)+(c.z-q.o.z)*cos(q.o.yaw)>0?1:-1,a=-(q.o.wid/2+.55),b=s*(q.o.len/2-.3);return[q.o.x+cos(q.o.yaw)*a+sin(q.o.yaw)*b,q.o.z-sin(q.o.yaw)*a+cos(q.o.yaw)*b]})(),back=q.st>2,tx=back?q.o.x-cos(q.o.yaw)*(q.o.wid/2+.5):f[0],tz=back?q.o.z+sin(q.o.yaw)*(q.o.wid/2+.5):f[1],dx=tx-p.o.x,dz=tz-p.o.z,d=hypot(dx,dz);
  if(d>.15){q.sp=min(1.4,.4+d*2);p.o.x+=dx/d*q.sp*dt;p.o.z+=dz/d*q.sp*dt;p.root.rotation.y+=wrap(atan2(dx,dz)-p.root.rotation.y)*min(1,dt*8)}else{q.sp=0;if(back)return gone(A);p.root.rotation.y+=wrap(atan2(c.x-p.o.x,c.z-p.o.z)-p.root.rotation.y)*min(1,dt*6);if(!q.st){q.st=1;q.t=0;p.pose='talk';hear?.('The other driver',HI[q.n])}}A.settleOn(p,dt);
  if(q.st&&q.st<3&&q.t>14||hypot(c.x-q.o.x,c.z-q.o.z)>18||q.t>40){if(hypot(c.x-q.o.x,c.z-q.o.z)>70)return gone(A);q.st=3;p.pose='idle'}}
// what the player can do about it, for the list of keys on the screen
export function near(A,hear){const q=m;if(!q?.p||q.st<1||q.st>2)return null;if(q.st==2)return['E', $t`Give RM ${q.rm} for the polish`,()=>{q.st=3;q.p.pose='idle';if(A.S.money>=q.rm){A.apply({money:-q.rm,mood:2});hear('The other driver','“Very kind. It was half rust already.”')}}];
  return['E','Say sorry',()=>{A.apply({mood:2});if(Math.random()<.3&&A.S.money>120){q.st=2;q.t=0;q.rm=10*(1+(Math.random()*3|0));hear('The other driver', $t`“Never mind. RM ${q.rm} for the polish, if you like. If not, also can.”`)}else{q.st=3;q.p.pose='idle';hear('The other driver',BYE[Math.random()*3|0])}}]}

// ---------- back onto the road ----------
// the nearest free piece of lane, looking the way the car looks, nobody within a car's length
export function back(A,c,list){c.v=0;c.steer=c.st=c.w=0;c.rub=0;jam=lost=0;c.free=A.tt+3;const a=W.roadAt(c.x,c.z,120,DRIVE);if(!a)return;const p=a.r.p,one=a.r.f&4;let best=null,bs=1e9;for(let i=max(0,a.i-3);i<min(p.length/2-1,a.i+4);i++){const ux=p[2*i+2]-p[2*i],uz=p[2*i+3]-p[2*i+1],l=hypot(ux,uz);if(l<.5)continue;const h0=atan2(ux,uz);for(let s=min(2,l/2);s<l;s+=2.5)for(const d of one?[1]:[1,-1]){const yaw=d>0?h0:h0+PI,o=a.r.w*(one?.2:.48),x=p[2*i]+ux/l*s+cos(yaw)*o,z=p[2*i+1]+uz/l*s-sin(yaw)*o,t={x,z,yaw,len:c.len+3,wid:c.wid+.3};let q=hypot(x-c.x,z-c.z)+abs(wrap(yaw-c.yaw))*3;if(q>=bs)continue;for(const f of[-1.3,0,1.3]){const w={x:x+sin(yaw)*f,z:z+cos(yaw)*f};if(W.collide(w,c.wid*.5))q+=60}if(list.some(o=>overlap(t,o)))q+=40;if(q<bs){bs=q;best=t}}}
  if(!best)return;c.x=best.x;c.z=best.z;c.yaw=wrap(best.yaw);place(c)}

// ---------- the camera ----------
// It hangs behind the car. When a wall, a post or a trunk would stand between it and the car it swings to the side or rises, and comes back when the view is free.
const vw={a:0,u:0,ta:0,tu:0,n:0},SWING=[0,.22,-.22,.45,-.45,.75,-.75,1.1,-1.1],RISE=[0,.22,.5];
export function view(t,dir,dist,room,dt,v=0){const wide=abs(v)<5?.6:.2;const y0=atan2(dir.x,dir.z),p0=Math.asin(clamp(dir.y,-1,1)),aim=(a,u)=>{const p=min(1.25,p0+u),q=cos(p);return{x:sin(y0+a)*q,y:sin(p),z:cos(y0+a)*q}};
  if(!(vw.n++%3)){const P=W.posts(t.x,t.z,dist+2),price=(a,u)=>{const d=aim(a,u),m=min(dist,room(t,d,dist)),q=hypot(d.x,d.z)||.01;let n=0;for(const[x,z,r]of P){const X=x-t.x,Z=z-t.z,f=(X*d.x+Z*d.z)/q,far=m*q;if(f<.8||f>far+.35)continue;if(t.y+d.y*f/q>H0(t)+6)continue;if(abs(X*d.z-Z*d.x)/q<min(r,.5)+max(.3+wide*(1-f/far),far-f<1.3?.55:0))n=max(n,.6+f/far)}return abs(a)*.7+u*.9+(1-m/dist)*3+n*1.6-(abs(a-vw.ta)<.01&&abs(u-vw.tu)<.01?.12:0)};
    let best=price(0,0);if(best<.12){vw.ta=vw.tu=0;vw.s=0}else if(!((vw.s=(vw.s||0)+1)%4-1)){let A=0,U=0;for(const u of RISE)for(const a of SWING){if(!a&&!u||abs(a)*.7+u*.9>=best)continue;const c=price(a,u);if(c<best){best=c;A=a;U=u}}vw.ta=A;vw.tu=U}}
  const k=1-Math.exp(-dt*3.5);vw.a+=(vw.ta-vw.a)*k;vw.u+=(vw.tu-vw.u)*k;if(abs(vw.a)+abs(vw.u)>.004){const d=aim(vw.a,vw.u);dir.x=d.x;dir.y=d.y;dir.z=d.z}}
const H0=t=>W.H(t.x,t.z);
