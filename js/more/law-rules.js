// The rules of the road, without pictures: what the light shows, what the limit is, how a car stands, who is at fault, what a summons costs on which day.
// Imports nothing, so node can prove every rule with the real map and the real car: node _law-check.mjs
const {abs,hypot,sin,cos,max,min,sqrt,round,floor}=Math;
export const LIM=[110,90,60,60,50,50,40,30,30]; // km/h by class of road, js/world.js CLS. 110 and 90 are the national limits, 60 the one in town; the rest is a guess by what the streets are like
export const TOL=10,SURE=1.2,KEEP=5;       // km/h over before anybody writes, for how many seconds, and how long the old limit still counts after a slower road begins
const CH=250,TILE=2000;
// ---------- lights: 14 s green, 3 s amber, 19 s red, as js/street.js paints them ----------
export const phase=(ry,t)=>{const s=sin(ry)**2,c=(((t+(s>=.5?18:0))%36)+36)%36;return{k:c<14?'g':c<17?'a':'r',into:c<14?c:c<17?c-14:c-17,sure:abs(s-.5)>1e-4}};
export function town(W,lights){
  const segs=[],sigs=[],all=[],known=new Map();let A=-1e9,X=1e9,Z=1e9,T=-1e9;
  const cells=(x,z,f)=>{const a=floor(x/CH),b=floor(z/CH);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const t=W.mapTiles().get(floor((a+i+.5)*CH/TILE)+','+floor((b+j+.5)*CH/TILE)),c=t?.ch.get((a+i)+','+(b+j));if(c)for(const r of c.r)f(...r)}};
  // roads and lights close by, read again after 12 m or 1.5 s
  function look(x,z,now=0){if(hypot(x-X,z-Z)<12&&now-T<1.5&&now>=T)return;X=x;Z=z;T=now;segs.length=sigs.length=0;
    cells(x,z,(r,i0,i1)=>{if(r.c>8)return;const p=r.p;for(let i=i0;i<i1;i++){const ax=p[2*i],az=p[2*i+1],ex=p[2*i+2]-ax,ez=p[2*i+3]-az,l=hypot(ex,ez);if(l<.05)continue;const q={r,i,ax,az,dx:ex/l,dz:ez/l,l};if(dist(q,x,z)[0]<75)segs.push(q)}});
    fresh(now);for(const s of all)if(hypot(s.x-x,s.z-z)<70)sigs.push(s)}
  // every light that stands now, with the half width of its road; read once a second, each one measured once
  function fresh(now){if(now-A<1&&now>=A)return all;A=now;all.length=0;for(const[a,b,ry]of lights.list()){const id=a+','+b;let q=known.get(id);if(q===undefined){const dx=sin(ry),dz=cos(ry);let w=0,m=.9;cells(a,b,(r,i0,i1)=>{if(r.c>8)return;const p=r.p;for(let i=i0;i<i1;i++){const ex=p[2*i+2]-p[2*i],ez=p[2*i+3]-p[2*i+1],l=hypot(ex,ez);if(l<.05||abs(ex*dx+ez*dz)<.9*l)continue;const e=abs(dist({ax:p[2*i],az:p[2*i+1],dx:ex/l,dz:ez/l,l},a,b)[0]-r.w-.62);if(e<m){m=e;w=r.w}}});known.set(id,q=w?{x:a,z:b,ry,dx,dz,w}:null)}if(q)all.push(q)}return all}
  // distance from a piece of road, metres to its left as seen along it
  const dist=(s,x,z)=>{const a=x-s.ax,b=z-s.az,u=max(0,min(s.l,a*s.dx+b*s.dz));return[hypot(a-s.dx*u,b-s.dz*u),a*s.dz-b*s.dx]};
  // the limit where a car is: the fastest road it may be on, so that a side street never makes a main road slow
  const limit=(x,z,yaw)=>{const h=sin(yaw),k=cos(yaw);let m=0,n=0;for(const s of segs){const d=dist(s,x,z)[0],L=LIM[s.r.c];if(d<s.r.w+2.5&&abs(s.dx*h+s.dz*k)>.8)m=max(m,L);if(d<15)n=max(n,L)}return m||n||110};
  const roadOf=(x,z)=>{let b=null,m=30;for(const s of segs){const d=dist(s,x,z)[0]-(s.r.n?2:0);if(d<m){m=d;b=s}}return b};
  const nameAt=(x,z)=>{let b='',m=90;for(const s of segs)if(s.r.n){const d=dist(s,x,z)[0];if(d<m){m=d;b=s.r.n}}return b};
  // metres from the front of a car to a line where it has to stop now, or null
  // a car that knows its way (c.path, js/vehicles.js) sees a light behind the bend too. At amber it goes on only when it will be over the line before red, or cannot stop any more; what it has decided, it does
  const ahead=(c,s)=>{let base=-(c.s||0)-c.len/2;for(const n of c.path){if(base>52)break;const k=n.dx*s.dx+n.dz*s.dz;if(k<-.75){const t=-((n.ax-s.x)*s.dx+(n.az-s.z)*s.dz)/k,o=(n.ax+n.dx*t-s.x)*s.dz-(n.az+n.dz*t-s.z)*s.dx;if(t>=-.01&&t<=n.l+.01&&o>-.2&&o<2*s.w+1)return base+t}base+=n.l}return null};
  const halt=(c,now)=>{const h=sin(c.yaw),k=cos(c.yaw),fx=c.x+h*c.len/2,fz=c.z+k*c.len/2;let best=null;for(const s of fresh(now)){if(abs(s.x-fx)>60||abs(s.z-fz)>60)continue;let u=null;if(-(h*s.dx+k*s.dz)>=.7){const a=(fx-s.x)*s.dx+(fz-s.z)*s.dz,o=(fx-s.x)*s.dz-(fz-s.z)*s.dx;if(a>=-.4&&a<=52&&o>=-.2&&o<=2*s.w+1)u=a}if(u===null&&c.path)u=ahead(c,s);if(u===null||u<-.4)continue;
    const p=phase(s.ry,now),v=max(c.v,.1);if(c.thru===s&&(p.k=='g'||p.into>=1&&p.k=='r'))c.thru=null;if(p.k=='g')continue;if(p.k=='a'){if(c.thru===s)continue;if(u/v<2.7-p.into||v*v/12>u){c.thru=s;continue}}else if(p.into<1&&(c.thru===s||v*v/14>u))continue;if(best===null||u<best)best=max(0,u)}return best};
  return{look,fresh,cells,segs,sigs,dist,limit,halt,roadOf,nameAt,watch:()=>watcher({look,segs,sigs,dist,limit})}}
// ---------- the eye on one car: call it every step while somebody drives; it returns what was done wrong in this step ----------
export function watcher(t){let m=null;const zero=c=>({x:c.x,z:c.z,lim:0,hold:0,ov:0,pk:0,wr:0,wd:0,sd:0,sm:0,u:new Map(),red:null,push:0});
  const see=(c,dt,now,o={})=>{const E=[];if(!m||hypot(c.x-m.x,c.z-m.z)>abs(c.v)*dt*2+3)m=zero(c);t.look(c.x,c.z,now);const go=hypot(c.x-m.x,c.z-m.z);m.x=c.x;m.z=c.z;const h=sin(c.yaw),k=cos(c.yaw),v=c.v,kmh=v*3.6;m.push=o.pushed?3:max(0,m.push-dt);
    // speed: over the limit by more than TOL for SURE seconds. The slower limit counts only after KEEP seconds on the slower road
    const L=t.limit(c.x,c.z,c.yaw);if(L>=m.lim||!m.lim){m.lim=L;m.hold=0}else if((m.hold+=dt)>KEEP){m.lim=L;m.hold=0}see.lim=m.lim;
    if(kmh>m.lim+TOL){m.ov+=dt;if(kmh>m.pk){m.pk=kmh;m.pl=m.lim}}else m.ov=m.pk=0;see.over=m.ov>SURE?{k:'speed',kmh:round(m.pk),now:round(kmh),lim:m.pl}:null;
    // red light: the front goes over the line while it is red, and the car goes on. Whoever stops with the wheels on the line is left alone, so is a car that was pushed
    const fx=c.x+h*c.len/2,fz=c.z+k*c.len/2;for(const s of t.sigs){const id=s.x+','+s.z,u=(fx-s.x)*s.dx+(fz-s.z)*s.dz,was=m.u.get(id);m.u.set(id,u);if(was===undefined||was<=0||u>0||was-u>9||v<1||-(h*s.dx+k*s.dz)<.6)continue;const q=(fx-s.x)*s.dz-(fz-s.z)*s.dx;if(q<-.3||q>2*s.w+1.2)continue;const p=phase(s.ry,now);if(p.k=='r'&&p.into>.4&&p.sure&&m.push<=0)m.red={s,into:p.into,kmh:round(kmh),lim:m.lim,age:0}}
    if(m.red){const r=m.red;r.age+=dt;const u=(c.x-r.s.x)*r.s.dx+(c.z-r.s.z)*r.s.dz;if(v<4.5)r.slow=1;if(m.push>0||r.age>5||r.slow&&phase(r.s.ry,now).k=='g')m.red=null; /* waited with the nose over the line and left at green: fine */ else if(u<-3.2){m.red=null;see.lastRed=now;E.push({k:'red',into:round(r.into*10)/10,kmh:r.kmh,lim:r.lim,sig:r.s})}}
    // wrong way: 2.5 s and 22 m against a one-way street, with no other road under the wheels that may be driven this way
    let ok=0,bad=0,side=0;if(v>3)for(const s of t.segs){const[d,o]=t.dist(s,c.x,c.z),a=s.dx*h+s.dz*k;if(d>s.r.w+2||s.r.c>7)continue;if(abs(a)<.85){if(d<s.r.w+1)ok=1;continue}if(s.r.f&4){if(a>0)ok=1;else if(d<s.r.w-.2)bad=1}else{ok=1;const q=a>0?o:-o;if(s.r.c<5&&d<s.r.w&&q<-.3*s.r.w)side=1;else if(q>-.1*s.r.w)side=-1}}
    if(bad&&!ok&&!o.led){m.wr+=dt;m.wd+=go;if(m.wr>2.5&&m.wd>22){m.wr=m.wd=0;see.lastWrong=now;E.push({k:'wrong',kmh:round(kmh),lim:m.lim})}}else m.wr=m.wd=0;
    // the right half of a two-way road for 7 s and 80 m
    if(side>0&&!o.led&&!o.pass){m.sd+=dt;m.sm+=go;if(m.sd>7&&m.sm>80){m.sd=m.sm=0;see.lastWrong=now;E.push({k:'wrong',half:1,kmh:round(kmh),lim:m.lim})}}else if(side<0||!v)m.sd=m.sm=0;
    see.side=side>0||bad&&!ok;return E};
  see.reset=()=>{m=null;see.over=null};see.lastRed=see.lastWrong=-1e9;return see}
// ---------- how a car stands when the driver walks away ----------
// 'kerb' fine; 'yard' off the road; 'double' beside another parked car; 'road' in a lane; 'corner' in or close to a junction or at the lights
export function parked(t,W,c,others=[]){t.look(c.x,c.z,1e6+(parked.n=(parked.n||0)+2));let b=null,m=9;for(const s of t.segs){const[d,o]=t.dist(s,c.x,c.z);if(s.r.c<8&&d-s.r.w<m){m=d-s.r.w;b=[s,d,o]}}if(!b||m>-.35)return{k:'yard'};const[s,d]=b,r=s.r,gap=r.w-d-c.wid/2,/* neatly at the kerb of any road that passes here */soft=t.segs.some(q=>{const g=q.r.w-t.dist(q,c.x,c.z)[0]-c.wid/2;return q.r.c<8&&g<.75&&g>-1})?1:0,A={gap:round(gap*100)/100,r,soft};
  if(!soft)for(const q of t.sigs)if(hypot(q.x-c.x,q.z-c.z)<q.w+7&&abs((c.x-q.x)*q.dx+(c.z-q.z)*q.dz)<6)return{k:'corner',...A};
  for(const i of[s.i,s.i+1]){const x=r.p[2*i],z=r.p[2*i+1],L=W.nextRoads(r,i).filter(([q])=>q.c<8),arms=L.reduce((a,[q,j])=>a+(j>0)+(j<q.p.length/2-1),0);if(arms>2&&hypot(x-c.x,z-c.z)<max(...L.map(([q])=>q.w))+c.len/2+1.5)return{k:'corner',...A}}
  if(gap<1.25)return{k:'kerb',...A};
  for(const o of others){if(!o||o===c||!o.len||abs(o.v)>.3||hypot(o.x-c.x,o.z-c.z)>6)continue;if(r.w-t.dist(s,o.x,o.z)[0]-o.wid/2<1.2&&t.dist(s,o.x,o.z)[1]*b[2]>0)return{k:'double',...A}}
  return{k:'road',...A}}
// ---------- a crash: whose fault, and why. h = car.knock from js/vehicles.js, i = what is known of me: {still: seconds I stood, red, wrong (seconds since), at: how I was parked} ----------
export function fault(h,i={},t){const s=sin(h.yaw),k=cos(h.yaw),S=sin(h.oyaw),K=cos(h.oyaw),same=s*S+k*K,dx=h.ox-h.x,dz=h.oz-h.z,f=dx*s+dz*k,l=dx*k-dz*s,F=-(dx*S+dz*K),mine=(w,n)=>({who:'me',why:w,n}),his=(w,n)=>({who:'him',why:w,n}),o=h.o,me=abs(h.v),he=abs(h.ov||0);
  if(me<.5&&(i.still??1)>.6)return i.at&&/road|corner|double/.test(i.at)?mine('stood','Your car stood where no car may stand.'):his('stood','You were standing still.');
  if((i.red??99)<5)return mine('red','You came through a red light.');
  if(h.v<-.2)return f<0?mine('back','You were driving backwards.'):his('front','He drove into your front.');
  if(!o.path&&he<.3||he<.3&&me>1&&f>0)return same>.5&&o.path?mine('rear','You ran into the back of the car in front.'):mine('still','The other car was standing still.');
  if((i.wrong??99)<3)return mine('wrong','You were on the wrong side of the road.');
  if(same>.6){if(f>(o.len||4)*.42)return mine('rear','You ran into the back of the car in front.');if(f<-(o.len||4)*.42)return his('rear','He ran into the back of your car.');return abs(i.turn||0)>.04&&(i.turn>0)==(l>0)?mine('lane','You moved over into his lane.'):his('lane','He moved over into your lane.')}
  if(same<-.6){const r=t?.segs.map(q=>[q,...t.dist(q,h.x,h.z)]).filter(q=>abs(q[0].dx*s+q[0].dz*k)>.8&&!(q[0].r.f&4)).sort((a,b)=>a[1]-b[1])[0];if(!r)return{who:'both',why:'head',n:'Both cars say the other one was in the middle.'};const q=(r[0].dx*s+r[0].dz*k>0?1:-1)*r[2];return q<-.15?mine('head','You were over the middle of the road.'):his('head','He was over the middle of the road.')}
  // crossing: the smaller road waits; on equal roads the one who comes from the left waits (Malaysia: give way to the right)
  const cls=(x,z,a,b)=>{let c=9;for(const q of t?.segs||[])if(abs(q.dx*a+q.dz*b)>.8&&t.dist(q,x,z)[0]<q.r.w+3)c=min(c,q.r.c);return c},a=cls(h.x-s*6,h.z-k*6,s,k),b=cls(h.ox-S*6,h.oz-K*6,S,K);
  if(a!=b&&a<9&&b<9)return a>b?mine('give','You came out of the smaller road.'):his('give','He came out of the smaller road.');
  return l<0?mine('right','He came from your right. He goes first.'):his('right','You came from his right. You go first.')}
// ---------- papers ----------
// The papers look and count like the real ones, the money is made small on purpose: a game to relax in. Really red, speed, belt and phone cost RM 300 each (sources in the report of the helper).
// One event costs at most CAP, whatever happens in it: papers, clamp, truck and repair together. rm = the full price, pt = demerit points as published for red and speed, the rest is a guess
export const CAP=80,TOWFEE=30,CLAMPFEE=20,OFF={red:{n:'Failing to obey a red light',my:'Tidak mematuhi isyarat lampu merah',rm:60,pt:4},speed:{n:'Driving over the speed limit',my:'Memandu melebihi had laju',rm:40,pt:2},belt:{n:'Not wearing a seat belt',my:'Tidak memakai tali pinggang keledar',rm:20,pt:3},phone:{n:'Using a phone while driving',my:'Menggunakan telefon bimbit semasa memandu',rm:40,pt:3},
  wrong:{n:'Driving against the traffic',my:'Memandu melawan arus',rm:40,pt:4},fail:{n:'Not stopping when told to',my:'Gagal berhenti apabila diarahkan',rm:30,pt:0},crash:{n:'Repair of the other car',my:'Memandu tanpa berhati-hati',rm:60,pt:0},report:{n:'Not reporting an accident within 24 hours',my:'Gagal melaporkan kemalangan',rm:20,pt:0},bribe:{n:'Offering money to an officer',my:'Menawarkan wang kepada pegawai',rm:30,pt:0},
  block:{n:'Leaving a car in the way',my:'Menghalang lalu lintas',rm:30,pt:0,mbi:1},pay:{n:'Parking fee not paid',my:'Tidak membayar bayaran letak kereta',rm:10,pt:0,mbi:1}};
export const price=(k,o={})=>o.rm??(k=='speed'?o.kmh-o.lim>40?80:o.kmh-o.lim>25?60:40:OFF[k].rm);
export const event=()=>({left:CAP}),cap=(ev,rm)=>{const v=max(0,min(rm,ev.left));ev.left-=v;return v};
// what a repair costs follows the blow, h in m/s: nothing under 35 km/h, RM 60 at 45, RM 80 from 60 on (as in js/driving.js)
export const repair=h=>h<=9.7?0:min(CAP,round((40+(h-9.7)*7)/10)*10);
export const points=(k,o={})=>k=='speed'?o.kmh-o.lim>40?4:o.kmh-o.lim>25?3:2:OFF[k].pt;
// days = whole calendar days since it was written: half for 15 days, a third off until day 30, the whole sum until day 60, then a letter from the court, but never more money
export const rate=(t,days)=>{const f=t.rm*(t.cut??1),r=v=>round(v*100)/100;return days<=15?{rm:r(f*.5),off:50,left:15-days,st:'half'}:days<=30?{rm:r(f*.67),off:33,left:30-days,st:'third'}:days<=60?{rm:r(f),off:0,left:60-days,st:'full'}:{rm:r(f),off:0,left:0,st:'court'}};
// what the counter answers when you do not agree. Nothing is left to luck: it follows from what was measured
export const contest=(t,why,clean)=>why=='plate'?t.err?{st:'off',n:'plate'}:{n:'plateok'}:why=='light'&&t.k=='red'?t.into<1?{cut:.5,n:'edge'}:{n:'photo'}:why=='meter'&&t.k=='speed'?t.kmh-t.lim<=15?{cut:.5,n:'edge'}:{n:'photo'}:why=='first'?clean&&!['fail','bribe','crash'].includes(t.k)&&!(t.k=='speed'&&t.kmh-t.lim>40)?{st:'off',n:'first'}:{n:clean?'serious':'again'}:{n:'photo'};
// paid parking: council bays of the old and new town, Monday to Saturday, 8 in the morning to 6 in the evening (hours are a guess), 60 sen an hour, a quarter of an hour free
export const ZONE={h:[8,18],rm:.6,free:15,in:(x,z)=>x>330&&x<2050&&z>-620&&z<760};
export const paying=(x,z,min,w)=>ZONE.in(x,z)&&w<6&&min>=ZONE.h[0]*60&&min<ZONE.h[1]*60;
// what happened to a car left at abs. minute `from`, seen at `now`: the warden needs 30 to 55 minutes to come round, the truck an hour more; a corner is towed at once
export function round_(k,from,now,o){const n=o.r*25,out=[];let come=from+30+n;if(k=='yard'||o.mine)return out;const h=m=>((m%1440)+1440)%1440/60,awake=m=>h(m)>=7&&h(m)<22;while(!awake(come))come+=30;
  if(k!='kerb'){if(k=='corner'){if(now>=come)out.push([o.soft?'block':'tow',come])}else{if(now>=come)out.push(['clamp',come]);if(now>=come+60)out.push(['tow',come+60])}return out}
  for(let t=come;t<=now&&t<from+4320;t+=60)if(o.fee(t)&&!(o.paid>=t)&&t-from>ZONE.free){out.push(['pay',t]);break}return out}
