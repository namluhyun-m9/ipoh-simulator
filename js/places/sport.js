// Badminton you can play: a real shuttle (it stops in the air, falls like a leaf), three opponents, first to seven.
// The hall is js/sets/p_sport.js. The two side courts are played by the same rules, by four other people.
import * as T from 'three';import {MORE} from '../more.js';import {aim,arm,crouch,hand,dir,along,lerp,sm,mix3,pad,own} from './parkkit.js';import {animate,makePerson} from '../people.js';
const {hypot,min,max,abs,sin,cos,atan2,PI,sign}=Math,clamp=(v,a,b)=>min(b,max(a,v)),rnd=(a,b)=>a+Math.random()*(b-a);
export const G=9.81,K=.218,HW=2.59,HL=6.7,NET=1.524,SHORT=1.98; // K: drag so that a falling shuttle never goes above 6.7 m/s
// ---------- flight ----------
export const step=(s,dt)=>{const v=hypot(s.vx,s.vy,s.vz),n=max(1,Math.ceil(v*dt/.35));const h=dt/n;for(let i=0;i<n;i++){const q=hypot(s.vx,s.vy,s.vz)*K*h;s.vx-=s.vx*min(.9,q);s.vz-=s.vz*min(.9,q);s.vy-=G*h+s.vy*min(.9,q);s.x+=s.vx*h;s.y+=s.vy*h;s.z+=s.vz*h}};
// how far a shot goes from height y until the floor, and its height where the net stands (net metres ahead)
function fly(y,v,a,net){let vx=cos(a)*v,vy=sin(a)*v,x=0,h=0;const dt=.012;for(let i=0;i<500&&y>.03;i++){const q=min(.9,hypot(vx,vy)*K*dt);vx-=vx*q;vy-=G*dt+vy*q;const x1=x+vx*dt;if(x<net&&x1>=net)h=y;x=x1;y+=vy*dt}return[x,h]}
// the shot from p to a point of the floor: raises the angle until it clears the net, then finds the speed. Where steeper does not carry that far (from the back line), it goes flatter
export function solve(p,tx,tz,a,over=.12){const d=hypot(tx-p.x,tz-p.z),net=p.z*tz<0?d*abs(p.z)/(abs(p.z)+abs(tz)):0;for(let t=0;t<24;t++){const b=t<14?a+t*.09:a-(t-13)*.09;if(b>1.35||t>=14&&b<-.1)continue;if(fly(p.y,95,b,net)[0]<d*.96){if(t<14)t=13;continue}
    let lo=1,hi=95;for(let i=0;i<13;i++){const m=(lo+hi)/2;fly(p.y,m,b,net)[0]<d?lo=m:hi=m}const[,h]=fly(p.y,hi,b,net);if(!net||h>NET+over){const c=cos(b)*hi/d;return{vx:(tx-p.x)*c,vy:sin(b)*hi,vz:(tz-p.z)*c}}}
  // too far for any arm: as far as it goes, and over the net
  const c=cos(.75)*60/d;return{vx:(tx-p.x)*c,vy:sin(.75)*60,vz:(tz-p.z)*c}}
// ---------- one game: two players, side +1 stands at +z ----------
// A player: {side,x,z,spd,reach,err,think, want(m)} ; hit(shot) happens when the shuttle is within reach
export class Match{
  constructor(a,b,to=7,on=()=>{}){this.p=[a,b];this.to=to;this.on=on;this.sc=[0,0];this.srv=Math.random()<.5?0:1;this.rest(1.2)}
  rest(t){this.phase='rest';this.t=t;this.last=-1;this.rally=0;for(const[i,q]of this.p.entries())q.go=null;this.home()}
  home(){const s=this.srv,e=this.sc[s]%2==0?1:-1;this.p.forEach((q,i)=>{q.hx=q.side*e*(.95);q.hz=q.side*(i==s?2.7:3.7)});const q=this.p[s];this.s={x:q.x,y:1.1,z:q.z,vx:0,vy:0,vz:0,held:1}}
  point(i,why){if(this.phase!='rally')return;this.sc[i]++;this.srv=i;const w=this.sc[i]>=this.to;this.phase=w?'over':'dead';this.t=1.7;this.on('point',i,why,this.rally);if(w)this.on('over',i)}
  shoot(i,kind,aimX,q=1){const p=this.p[i],s=this.s,o=-p.side,e=(p.err||.2)*(2-q)+(s.y<.7?.12:0);let tx=aimX*2.05+rnd(-e,e)*1.6,tz,a;const hi=s.y>2.15;
    if(kind=='serve'){tx=-p.side*sign(p.hx*p.side||1)*rnd(.5,2.0);tz=o*rnd(5.4,6.2);a=.95}
    else if(kind=='smash'&&hi){tz=o*rnd(4.4,6.0);a=-.26}else if(kind=='drop'){tz=o*(1.0+rnd(.2,1.3)+e);a=hi?.05:.75}
    else if(kind=='drive'){tz=o*rnd(4.6,6.1);a=.12}else{tz=o*(5.75+rnd(-e,e)*2.4);a=hi?.62:.92}
    const v=solve(s,tx,tz,a,kind=='smash'?.02:.1);const m=1+rnd(-1,1)*e*.12;Object.assign(s,{vx:v.vx*m,vy:v.vy*m,vz:v.vz*m,held:0});if(Math.random()<e*.12&&kind!='serve'){s.vy*=.72;s.vz*=.8}
    this.last=i;this.rally++;this.phase='rally';p.sw={t:0,k:s.y>1.9?'over':s.y<.85?'low':'side',x:s.x-p.x};this.land=this.where();const r=this.p[1-i];r.go=null;r.wait=r.think*rnd(.7,1.3);this.on('hit',i,hypot(s.vx,s.vy,s.vz),kind)}
  // where it lands, and the places on the way that can be reached: [x,y,z,time]
  where(){const s={...this.s},o=[];let t=0;for(;t<5&&s.y>.03;t+=.03){step(s,.03);o.push([s.x,s.y,s.z,t+.03])}this.way=o;return{x:s.x,z:s.z,t}}
  // best place for player i to take it: high if there is time
  plan(i){const p=this.p[i];let b=null,m=1e9;for(const[x,y,z,t]of this.way){if(z*p.side<.35||y>2.75||y<.25)continue;const d=max(0,hypot(x-p.x,z+p.side*.35-p.z)-.35),need=d/p.spd,late=need-t;const c=max(0,late)*9+(late>0?2:0)+abs(y-(p.tall||2.3))*.5+t*.15;if(c<m){m=c;b={x:x-(p.off||.35)*-p.side*0,z:z+p.side*.35,t,y,late}}}return b}
  reach(i,far=0){const p=this.p[i],s=this.s;return s.z*p.side>.02&&s.y<2.95&&s.y>.12&&hypot(s.x-p.x,s.z-p.z)<(p.reach||1.35)+far}
  tick(dt){const s=this.s;if(this.phase=='rest'||this.phase=='dead'||this.phase=='over'){this.t-=dt;if(this.phase=='dead'&&this.t<0)this.rest(1.1);
      if(this.phase!='rest'){if(!s.held&&s.y>.03){step(s,dt);if(s.y<.03){s.y=.03;s.vx=s.vy=s.vz=0}}}else{const q=this.p[this.srv];s.x=q.x;s.z=q.z;s.y=1.05;for(const[i,q]of this.p.entries())if(!q.me)this.walk(q,q.hx,q.hz,dt);if(this.t<0&&!q.me&&this.p.every(r=>r.me||hypot(r.x-r.hx,r.z-r.hz)<.4)&&!this.hold)this.shoot(this.srv,'serve',0)}
      return}
    const z0=s.z,y0=s.y;step(s,dt);if(z0*s.z<0){const k=abs(z0)/(abs(z0)+abs(s.z)),y=lerp(y0,s.y,k),x=s.x;if(y<NET&&abs(x)<3.05){s.z=z0*.02+sign(z0)*.06;s.vz*=-.08;s.vx*=.2;s.vy=min(0,s.vy)*.3;this.net=1;this.land=null;this.on('net')}}
    if(s.y<=.03){s.y=.03;const inn=abs(s.x)<=HW+.03&&abs(s.z)<=HL+.03,sd=s.z>0?1:-1,l=this.last,own=this.p[l].side==sd;const w=own?1-l:inn?l:1-l;this.net=0;s.vx=s.vy=s.vz=0;this.point(w,own?'net':inn?'in':'out');return}
    this.p.forEach((q,i)=>{if(q.me)return;if(this.last==i||this.net){this.walk(q,0,q.side*3.6,dt,.75);return}if((q.wait-=dt)>0)return;q.go=this.plan(i);if(q.go)this.walk(q,q.go.x,q.go.z,dt);
      // take it now if it is about to be too low, or it is where the plan wanted it
      if(this.reach(i)&&s.vz*q.side>0&&(q.go&&q.go.t<.05||s.y<(q.go?.y??1))){if(this.land&&(abs(this.land.x)>HW+.25||abs(this.land.z)>HL+.2)&&Math.random()<(q.judge??.7)){q.wait=9;return}if(Math.random()<(q.miss??.05)){q.wait=9;q.sw={t:0,k:s.y>1.9?'over':'side',x:s.x-q.x};return}
        const o=this.p[1-i],ax=o.x>0?-rnd(.3,1):rnd(.3,1),r=Math.random();const kind=s.y>2.15?(abs(s.z)<4.6?(r<q.atk?'smash':r<.75?'clear':'drop'):r<.62?'clear':r<.82?'drop':'smash'):s.y>1.2?(r<.35?'drive':r<.6?'drop':'clear'):r<.68?'clear':'drop';this.shoot(i,kind,ax)}})}
  walk(q,x,z,dt,k=1){const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),v=min(q.spd*k,d*6);q.vx=q.vz=0;if(d<.03)return;q.vx=dx/d*v;q.vz=dz/d*v;q.x+=q.vx*dt;q.z+=q.vz*dt}
}
// ---------- what one sees ----------
let kitM=null;const gear=()=>kitM??={dark:new T.MeshStandardMaterial({color:0x22252a,roughness:.7}),str:new T.MeshStandardMaterial({color:0xf0f2e2,roughness:.6,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}),fea:new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide,emissive:0x8a8a80,emissiveIntensity:.35}),cork:new T.MeshStandardMaterial({color:0xe9dcc0,roughness:.7})};
// grip in the hand at the origin, head at +y, strings face +z
function racket(c){const m=gear(),g=new T.Group(),f=new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.5}),a=(q,M)=>{const o=new T.Mesh(q,M);o.castShadow=true;g.add(o);return o};a(new T.CylinderGeometry(.0145,.0155,.19,8).translate(0,.03,0),m.dark);a(new T.CylinderGeometry(.004,.005,.25,6).translate(0,.24,0),f);a(new T.TorusGeometry(.115,.006,6,26).scale(.86,1.12,1).translate(0,.49,0),f);const s=a(new T.CircleGeometry(.112,22).scale(.86,1.12,1).translate(0,.49,0),m.str);s.castShadow=false;return g}
function shuttle(){const m=gear(),g=new T.Group(),p=[],n=16;for(let i=0;i<n;i++){const a=i/n*2*PI,b=a+.31,A=[sin(a)*.011,.012,cos(a)*.011],B=[sin(b)*.011,.012,cos(b)*.011],C=[sin(b)*.034,.075,cos(b)*.034],D=[sin(a)*.034,.075,cos(a)*.034];p.push(...A,...B,...C,...A,...C,...D)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.computeVertexNormals();const f=new T.Mesh(q,m.fea),c=new T.Mesh(new T.SphereGeometry(.0135,10,8),m.cork);f.castShadow=c.castShadow=true;g.add(f,c);g.scale.setScalar(1.55);return g}
const RD={rest:[[-.35,-.7,.45],[-.1,.35,1],[.1,.75,.7]]};
// arms and racket of a player for one picture; q.sw = the stroke that is on
function body(q,P,dt,face){const dx=q.vx||0,dz=q.vz||0,v=hypot(dx,dz),wy=face<0?PI:0;let y=wy;if(v>.5){const a=atan2(dx,dz),e=atan2(sin(a-wy),cos(a-wy)),back=abs(e)>2;y=wy+(back?atan2(sin(e+PI),cos(e+PI)):e)*.6;q.back=back}else q.back=false;
  q.ry??=wy;q.ry+=atan2(sin(y-q.ry),cos(y-q.ry))*min(1,dt*10);P.root.rotation.y=q.ry;const c0=P.ct;animate(P,dt,v>.25?v:0);if(q.back&&P.sp>.2){const D=P.mv.clips[P.key]?.dur||1;P.ct=(c0-(P.ct-c0)+D)%D}
  const still=1-min(1,(P.sp||0)/.8);if(still>.05)crouch(P,.10*still,.16);
  // the stroke: from ready, back, through the shuttle, and down the other side
  let up=RD.rest[0],fo=RD.rest[1],rk=RD.rest[2],w=q.sw;if(w){w.t+=dt;const L=.42,t=w.t/L,s=clamp(w.x*(-face),-1,1)*-1;if(t>1.5)q.sw=null;else{const S=w.k=='over'?[[[-.75,.55,-.35],[-.35,.5,-.8],[0,.2,-1]],[[-.3,1,.25],[-.08,1,.35],[0,.95,.5]],[[.1,-.1,1],[.45,-.5,.8],[.6,-.8,.35]]]:w.k=='low'?[[[-.7,-.75,-.3],[-.6,-.5,-.6],[-.7,.1,-.8]],[[-.35,-.75,.6],[-.15,-.35,1],[-.2,-.5,1]],[[.1,.1,1],[.3,.7,.7],[.2,1,.1]]]:[[[-.9,-.1,-.3],[-.8,.35,-.5],[-.4,.5,-.9]],[[-.75,-.05,.65],[-.45,.1,1],[-.55,.3,1]],[[.2,-.1,1],[.8,.1,.7],[1,.2,.3]]];
      const side=s<-.35&&w.k!='over'?-1:1,Z=(a,b,k)=>a.map((v,i)=>{const m=mix3(v,b[i],k);if(side<0)m[0]=m[0]*-.8+.1;return m}),k=t<.0?0:t;[up,fo,rk]=k<.28?Z(S[1],S[1],0):k<.7?Z(S[1],S[2],sm((k-.28)/.42)):Z(S[2],RD.rest,sm((k-.7)/.8))}}
  else if(q.load){const L=[[-.72,.5,-.3],[-.35,.6,-.7],[0,.45,-.9]],k=sm(q.load);up=mix3(up,L[0],k);fo=mix3(fo,L[1],k);rk=mix3(rk,L[2],k)}
  arm(P,'R',up,fo);arm(P,'L',[.4,-.6,.35+(q.load||0)*.5],[.05,.1+(q.load||0)*.9,1]);
  if(q.rk){P.root.updateMatrixWorld(true);const h=hand(P,'R',V1,.05);along(q.rk,h,dir(P,rk,V2),dir(P,[rk[0]*-.2,-rk[2]*.6+.1,1-abs(rk[2])*.5],V3))}}
const V1=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),UP=new T.Vector3(0,1,0);
function setShuttle(o,s,cx,cz,P,held){if(held&&P){hand(P,'L',o.position,.1);o.quaternion.setFromUnitVectors(UP,V2.set(0,1,0));return}o.position.set(cx+s.x,max(.03,s.y),cz+s.z);const v=hypot(s.vx,s.vy,s.vz);if(v>.3)o.quaternion.setFromUnitVectors(UP,V2.set(-s.vx/v,-s.vy/v,-s.vz/v));else if(s.y<.05)o.quaternion.setFromUnitVectors(UP,V2.set(1,.35,0).normalize())}
// ---------- people you can play ----------
const FOES=[{id:'wing',n:'Uncle Wing',t:'Seventy-one. Stands still. The shuttle comes to him.',l:{g:'m',e:'c',a:'o',outfit:'shirt'},spd:2.3,think:.42,err:.34,miss:.12,judge:.35,atk:.12,win:'Good. Next time I use my other knee.',lose:'Not bad. I had a big breakfast.'},
  {id:'lan',n:'Swee Lan',t:'Second on the Sunday ladder. Smiles when she drops it short.',l:{g:'f',e:'c',a:'y',outfit:'tee'},spd:3.3,think:.28,err:.24,miss:.07,judge:.6,atk:.35,win:'You run well. Now learn where to run.',lose:'All right. You buy, I choose the shop.'},
  {id:'azlan',n:'Cikgu Azlan',t:'Teaches sport on weekdays. First on the ladder since anyone can remember.',l:{g:'m',e:'m',a:'m',outfit:'tee'},spd:4.1,think:.2,err:.15,miss:.035,judge:.85,atk:.6,win:'Your feet were late. Your feet are always late. Again?',lose:'Again. Now. I am serious.'}];
let api=null,room=null,side=[],game=null;const C=[-9.4,0,9.4],CZ=-1.7;
const mem=()=>api.S.more.sport??={w:{},n:0,won:0};
function enterHall(r){room=r;side=[];const L=r.people.filter(p=>p.look?.role=='player');for(const c of[0,2]){const two=[1,-1].map(s=>L.find(p=>p.look.court==c&&p.look.side==s));if(two.some(p=>!p))continue;const g=new T.Group();r.scene.add(g);const q=two.map((P,i)=>{const s=[1,-1][i],o={side:s,x:0,z:s*3.6,spd:3.2,think:.26,err:.2,miss:.05,judge:.6,atk:.3,P,rk:racket([0xc23a30,0x2f6fb0,0xe2b23a,0x3b8a5a][c+i])};g.add(o.rk);P.spd=0;P.feet=0;return o}),o={c,q,g,sh:shuttle(),far:0};g.add(o.sh);
    o.m=new Match(q[0],q[1],11,(e,i,v)=>{if(e=='hit'&&api.P&&!game)api.Snd.fx?.('shuttle',{at:[C[c]+q[i].x,CZ+q[i].z],v:.5});if(e=='over')o.again=5});side.push(o)}}
function tickSides(dt){const low=api.W.quality==0;side.forEach((o,k)=>{const off=low&&(k==1||game);o.g.visible=!off;for(const q of o.q){if(q.P.root.visible==off)q.P.root.visible=!off}if(off)return;if(o.again){if((o.again-=dt)<=0){o.again=0;o.m.sc=[0,0];o.m.rest(1.5)}}else o.m.tick(dt);draw(o,C[o.c],dt)})}
function draw(o,cx,dt){for(const q of o.q){q.P.root.position.set(cx+q.x,0,CZ+q.z);if(q.P!==api.P&&q.P.animated!==0)q.P.spd=0;body(q,q.P,dt,-q.side);q.vx=q.vz=0}const s=o.m.s,h=o.m.phase=='rest';setShuttle(o.sh,s,cx,CZ,o.q[o.m.srv].P,h)}
function menu(){const m=mem();api.panel('court', $t`<h2>Who do you want to play?</h2><p>First to seven. A court and a racket for half an hour is RM 12, the shuttles are shared.</p><div class="opts">${FOES.map((f,i)=> $t`<button id="fo${i}" ${api.S.money<12?'disabled':''}>${f.n}<em>${f.t}${m.w[f.id]? $t` You have beaten this one ${m.w[f.id]==1?'once':$c([0," times"],m.w[f.id])}.`:''}</em></button>`).join('')}</div>`);FOES.forEach((f,i)=>api.$($c(["fo",0],i)).onclick=()=>{api.closePanel();play(f)})}
async function play(f){if(game||!room)return;if(api.S.need.energy<12)return api.toast('You are too tired to run. Eat something first.');const r=room,P=api.P;api.busy=true;let foe=null;
  try{await api.fade(async()=>{foe=await makePerson({...f.l,v:3});await Promise.race([api.post?.prepare?.(foe.root),api.wait(6000)]);if(room!==r)throw 0;r.scene.add(foe.root)})}catch(e){api.busy=false;return}
  api.apply({money:-12});const back={x:0,z:CZ+6.9},g=new T.Group();r.scene.add(g);
  const me={me:1,side:1,x:0,z:3.4,spd:api.touch?3.9:4.2,reach:1.55,err:.13,P,rk:racket(0xffb27a)},yo={...f,side:-1,x:0,z:-3.6,P:foe,rk:racket(0x2f6fb0)},sh=shuttle();g.add(me.rk,yo.rk,sh);
  const ring=new T.Mesh(new T.RingGeometry(.2,.27,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffc393,transparent:true,opacity:.8,depthWrite:false}));ring.position.y=.02;ring.visible=false;g.add(ring);
  P.feet=foe.feet=0;const seen=own(P);let over=false,hitAt=0,slow=1;const G0=game={me,yo,sh,ring,seen};
  const m=G0.m=new Match(me,yo,7,(e,i,v,k)=>{if(e=='hit'){api.Snd.fx?.('shuttle',{v:clamp(v/40,.4,1)});if(!api.Snd.fx)api.Snd.hit?.('cup');G0.shake=v>38?.2:0;if(i==1)G0.tip=1}else if(e=='net')ui.msg('The net');else if(e=='point'){ui.top( $t`${m.sc[0]} : ${m.sc[1]}`);ui.msg(v=='out'?(i==0?'Out. Your point':$c(["Out. Point to ",0],f.n)):v=='net'?(i==0?'Into the net. Your point':'Into the net'):i==0?(k>9?'What a rally. Your point':'Your point'):$c(["Point to ",0],f.n));if(i==0)api.Snd.fx?.('clap',{v:.5})}else if(e=='over')over=true});m.srv=0;m.rest(.8);
  const quit=()=>{G0.quit=1},hit=b=>{if(b=='q')return quit();if(m.phase=='rest'){if(m.srv==0&&m.t<.5)m.shoot(0,'serve',0);return}if(m.phase!='rally'||m.last==0||G0.cool>0)return;
    if(!m.reach(0)){G0.cool=.38;const s=m.s;me.sw={t:0,k:s.y>1.9?'over':'side',x:s.x-me.x};return}
    const s=m.s,d=hypot(s.x-me.x,s.z-me.z),good=clamp(1.25-d*.45-(s.y<.6?.25:0),.35,1),ax=ui.x||(yo.x>0?-.55:.55)*.6;const kind=b=='drop'?'drop':s.y>2.05&&(ui.y>.3||s.z<3.4)?'smash':ui.y>.4&&s.y>1.1?'drive':'clear';m.shoot(0,kind,clamp(ax,-1,1),good);if(kind=='smash')ui.msg('Smash',.8)};
  const ui=pad(api,{title:$c(["You against ",0],f.n),buttons:[['drop','Drop','Q',0,['KeyQ','ShiftLeft','KeyK']],['hit','Hit','Space',1,['Space','KeyE','KeyJ','Enter']]],hit,quit});ui.top('0 : 0');ui.msg(api.touch?'Tap Hit to serve. The stick aims the shot.':'Space to serve. The keys you hold aim the shot.',5);
  const cam=api.cam,L=new T.Vector3(),at=new T.Vector3(0,3.2,CZ+10);cam.position.copy(at);
  api.shot({t:0,dur:1e6,focus:9,fn:(k,t,dt)=>{const n=innerWidth<innerHeight;at.set(me.x*.42,n?3.9:3.05,CZ+min(12,max(6.6,me.z+(n?4.8:4.4))));cam.position.lerp(at,min(1,dt*4));if(G0.shake>0){G0.shake-=dt;cam.position.y+=sin(t*90)*.012}L.set(me.x*.22+m.s.x*.1,n?1.0:1.15,CZ-2.4);cam.lookAt(L);api.lens(api.fovFor(n?50:52))}});
  let tips=0;G0.tick=dt=>{G0.cool=max(0,(G0.cool||0)-dt);const inp=hypot(ui.x,ui.y);let vx=0,vz=0;
    if(m.phase=='rest'){const dx=me.hx-me.x,dz=me.hz-me.z,d=hypot(dx,dz);if(d>.05){vx=dx/d*min(3,d*6);vz=dz/d*min(3,d*6)}}
    else if(inp>.12){const l=max(1,inp);vx=ui.x/l*me.spd;vz=-ui.y/l*me.spd}
    // a little help: without a direction the feet go to the shuttle, slower than your own hands would do it
    if(m.phase=='rally'&&m.last==1&&!m.net){const p=m.plan(0);if(p&&inp<=.12){const dx=p.x-me.x,dz=p.z-me.z,d=hypot(dx,dz),v=min(me.spd*(api.touch?.86:.7),d*6);if(d>.08){vx=dx/d*v;vz=dz/d*v}}
      const l=m.land;ring.visible=!!p;if(p){ring.position.x=p.x;ring.position.z=CZ+p.z-.35;const k=clamp(p.t,0,1.4);ring.scale.setScalar(1+k*2.2);const w=m.reach(0);ring.material.color.set(w?0xffe08a:0xffffff);ring.material.opacity=w?.95:.5}if(l&&(abs(l.x)>HW+.12||abs(l.z)>HL+.12)&&!G0.out){G0.out=1;ui.msg('Leave it, it is going out',1.2)}}else{ring.visible=false;if(m.last!=1)G0.out=0}
    me.load=m.phase=='rally'&&m.last==1?min(1,(me.load||0)+dt*4):max(0,(me.load||0)-dt*5);yo.load=m.phase=='rally'&&m.last==0?min(1,(yo.load||0)+dt*4):0;
    me.x=clamp(me.x+vx*dt,-3.3,3.3);me.z=clamp(me.z+vz*dt,.55,7.6);me.vx=vx;me.vz=vz;const ovx=vx,ovz=vz;m.tick(dt);me.vx=ovx;me.vz=ovz;
    seen.show();draw({q:[me,yo],m,sh},0,dt);if(m.phase=='rally'&&hypot(vx,vz)>1)api.S.need.energy=max(3,api.S.need.energy-dt*.07);
    if(m.phase=='rest'&&m.srv==0&&(G0.lazy=(G0.lazy||0)+dt)>9){G0.lazy=0;ui.msg('“Serve, lah.”',1.4);if(m.t<.5)m.shoot(0,'serve',0)}else if(m.phase!='rest')G0.lazy=0;
    if((over&&m.t<0)||G0.quit||(G0.all=(G0.all||0)+dt)>540)stop()};
  function stop(){if(game!==G0)return;game=null;const w=m.sc[0]>=7,l=m.sc[1]>=7;ui.end();seen.free();delete P.feet;api.fade(async()=>{r.scene.remove(g,foe.root);api.shot(null);P.o.x=back.x;P.o.z=back.z;P.pose='idle';api.setView(0,.2)}).then(()=>{api.busy=false;const M=mem();M.n++;if(w){M.won++;M.w[f.id]=(M.w[f.id]||0)+1}api.pass(30);if(w||l){api.apply({mood:w?12:6,social:9,energy:-6,hunger:-5});api.toast( $t`${m.sc[0]} : ${m.sc[1]}. ${f.n}: “${w?f.lose:f.win}”`);if(w)api.Snd.crowd?.(true)}else api.toast('You leave the court. The next pair is already on it.');api.save()})}
}
MORE.sport={name:'sport',_:{get game(){return game}},init(a){api=a},entered(r){room=null;side=[];game=null;if(r?.b?.place=='hall'){const go=()=>{if(api.inside===r)enterHall(r)};r.ready?r.ready.then(go):go()}},left(){room=null;side=[]},
  tick(dt){dt=min(dt,.05);if(!room||api.inside!==room)return;tickSides(dt);game?.tick(dt)},act(a){if(a.t!='court')return false;menu();return true},
  phone(){const m=api.S.more.sport;return m?.n? $t`<h3>Badminton</h3><p>${m.n} ${m.n==1?'game':'games'}, ${m.won} won.${m.w.azlan?' You have beaten Cikgu Azlan. People know.':''}</p>`:''}};
export default [{id:'hall',n:'Badminton hall',at:[[3202,-1000],[3233,-1027.5]],r:7,hours:[9,24],shut:'The badminton hall opens at 9 am.',set:'sport_hall',go:'Enter the badminton hall',seed:.31}];
