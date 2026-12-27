// The big outpatient hall of the hospital (js/sets/public.js gives its places in set.hall): what goes on in it. One ringgit, a paper number, a board that counts. Loaded in the hall only.
// Without a number of your own the hall still moves: heads, numbers, people going to a window. Now and then somebody sleeps through his number, and you may touch his shoulder, or not.
import {walk,pouch,carry,into} from './health_clinic.js';
const R=Math.random,PI=Math.PI,pick=a=>a[R()*a.length|0],d2=(o,x,z)=>Math.hypot(o.x-x,o.z-z);
let A,H,B,G=null; // G: this visit
export function init(a,h,b){A=a;H=h;B=b}
const zai=t=>H.says('Kak Zai, counter 2',t),why=()=>{const h=H.h;return!!h.ill||!!h.tum||h.debt>6};
export function left(){if(G?.board)G.board.held=0;G=null}
export function entered(r){G=null;const h=r.set?.hall;if(!h)return;const board=r.scene.userData.board;G={r,h,board,sit:null,go:[],me:null,t:12+R()*6,nap:null,seat:-1,n:board?.n||4021,w:1.5};if(board)board.held=1}
// the people arrive after the room does
function crowd(g){const r=g.r,own=new Set(r.acts.filter(a=>a.person&&a.id).map(a=>a.person)),fam=i=>r.acts.find(a=>a.id==i)?.person;g.reg=fam('reg');g.phar=fam('phar');
  const sit=g.sit=r.people.filter(p=>p!==A.P&&!own.has(p)&&/sit|phone/.test(p.pose)&&g.h.seats.some(s=>d2(p.root.position,s[0],s[1])<.3));
  if(sit.length>2&&(H.h.flags.nap??-9)<A.S.day-6&&R()<.6){const p=sit.splice(R()*sit.length|0,1)[0];p.pose='sit';g.nap={p,st:0,n:g.n+1+(R()*2|0),t:0,a:H.do(p,'nod')};H.h.flags.nap=A.S.day}}
// from a chair out to the nearer gap between the rows, along it to the front, then on
const front=(o,to)=>{const x=o.x,z=o.z,g=Math.abs(x+4.8)<Math.abs(x+1.15)?-4.8:-1.15;return[[x,z-.52],[g,z-.52],[g,-2.35],...to]};
const COUNTER=[[-3.65,-2.9]],AWAY=[[-1.15,-2.5],[3.6,-3.3],[3.6,-9.7]];
function send(p){G.go.push({p,st:'to',path:front(p.root.position,COUNTER)})}
export function tick(dt){const g=G;if(!g||A.inside!==g.r||A.mode!='play')return;const o=A.P.o;if(!g.sit){if((g.w-=dt)<0)crowd(g);return}
  // the board
  if((g.t-=dt)<0&&g.board&&!(g.nap?.st==1)&&!(g.me?.st=='called')){g.n=g.n>=4999?4001:g.n+1;g.board.show(g.n,2);if(!A.car)H.sound('ding');g.t=13+R()*7;
    if(g.me?.st=='wait'&&g.n==g.me.n){g.me.st='called';g.me.t=0;zai( $t`${g.n}. Counter two, sayang.`)}
    else if(g.nap&&!g.nap.st&&g.n==g.nap.n){g.nap.st=1;g.nap.t=0;zai( $t`${g.n}? … ${g.n}.`);for(const q of g.sit.slice(0,3)){A.lookAt(q,g.nap.p);setTimeout(()=>A.lookAt(q,null),3500)}}
    else{const i=g.sit.findIndex(p=>/sit|phone/.test(p.pose));if(i>=0&&g.go.length<2)send(g.sit.splice(i,1)[0])}}
  // nobody touched him: the woman beside him does it. No harm done
  if(g.nap?.st==1&&(g.nap.t+=dt)>26)wake(0);
  if(g.me?.st=='called'&&!A.busy&&(g.me.t+=dt)>45){g.me.n=g.n+2;g.me.st='wait';zai( $t`Not here? Then ${g.me.n}. I write it by hand. It counts the same.`)}
  for(const w of[...g.go]){if(w.st=='to'){if(walk(w,dt)){w.st='at';w.t=6+R()*3;w.p.root.rotation.y=PI;w.p.spd=0;w.p.eye=g.reg}}else if(w.st=='at'){if((w.t-=dt)<0){w.p.eye=null;w.st='off';w.path=AWAY.map(a=>[...a])}}else if(walk(w,dt)){g.r.scene.remove(w.p.root);g.r.people.splice(g.r.people.indexOf(w.p),1);g.go.splice(g.go.indexOf(w),1)}}
  if(g.seat>=0&&(A.P.pose!='sit'||d2(o,...g.h.seats[g.seat])>.25)){g.seat=-1;g.back?.();g.back=null}}
function wake(me){const q=G.nap,p=q.p;q.st=2;if(q.a)q.a.stop=1;const go=()=>{if(G?.nap===q)send(p)};if(!me)return go();
  A.gesture(A.P,'give',{seconds:1.3,at:{x:p.root.position.x,y:1.1,z:p.root.position.z}});A.lookAt(p,A.P);setTimeout(()=>{H.says(p.g=='f'||p.look?.g=='f'?'The woman on the blue chair':'The man on the blue chair',pick(['I wasn’t sleeping. I was resting my eyes, since six o’clock. … That’s me? That’s me!','What number? … Eh! Forty minutes I waited for that number, and then it comes when I’m busy.','Thank you, thank you. My wife said: don’t close your eyes. Don’t tell my wife.']));A.apply({social:5,mood:3});setTimeout(go,1500)},900)}
export function near(o){const g=G;if(!g?.sit||A.inside!==g.r)return null;const n=g.nap,m=g.me,at=(p,r=.95)=>d2(o,p[0],p[1])<r;
  if(n?.st==1&&d2(o,n.p.root.position.x,n.p.root.position.z)<1.35)return['E','Touch his shoulder. It’s his number'.replace(/his/g,(n.p.look?.g||n.p.g)=='f'?'her':'his').replace(/^Touch her/,'Touch her'),()=>wake(1),{first:1}];
  if(!m)return why()&&!g.done&&at(g.h.machine)?['E',$c(["Take a number, because of ",0],H.h.ill?'the cough':H.h.tum?'the stomach':'the nights'),take,{first:1}]:null;
  if(m.st=='called')return at([-3.65,-3.2],1.2)?['E','Show your IC, one ringgit',counter,{first:1}]:null;
  if(m.st=='room')return at(g.h.rooms[m.k],1.15)?['E',$c(["Knock at room ",0],m.k+1),doctor,{first:1}]:null;
  if(m.st=='slip')return at(g.h.pharmacy[0],1.15)?['E','Give the green slip',medicine,{first:1}]:null;
  if(m.st=='wait'&&g.seat<0){const k=g.h.seats.findIndex(s=>d2(o,s[0],s[1]-.45)<.45&&!g.r.people.some(p=>p!==A.P&&d2(p.root.position,s[0],s[1])<.35));if(k>=0)return['E','Sit and wait',()=>sit(k),{first:1}]}
  if(m.st=='wait'&&g.seat>=0&&!(n&&n.st<2&&n.n<m.n))return['E','Close your eyes until your number',doze,{first:1}];return null}
async function take(){A.busy=true;H.sound('ding');await A.gesture(A.P,'take',{at:{x:-4.4,y:1.1,z:2.8}});A.busy=false;if(!G)return;G.me={st:'wait',n:G.n+3+(R()*2|0),k:0};A.toast( $t`${G.me.n}. The board says ${G.n}. In here that is almost now.`)}
function sit(k){const p=A.P,[x,z,r]=G.h.seats[k];G.back?.();G.back=into(G.r,x,z);G.seat=k;p.o.x=x;p.o.z=z;p.vx=p.vz=0;p.root.rotation.y=r;p.pose='sit';p.seat=.42;A.setView(.45,.14,3)}
async function doze(){A.busy=true;H.do(A.P,'yawn');await A.wait(1100);await A.fade(async()=>{const g=G,n=g.me.n-g.n;A.pass(n*8);g.n=g.me.n;g.board?.show(g.n,2);g.me.st='called';g.me.t=0;g.t=15});A.busy=false;zai( $t`${G.n}. Counter two. Somebody wake that one up, please.`)}
async function counter(){A.busy=true;const p=A.P;p.root.rotation.y=PI;p.eye=G.reg;if(G.reg)G.reg.eye=p;await A.gesture(p,'give',{seconds:1.4});A.apply({money:A.S.money<1?0:-1});G.me.k=R()*3|0;G.me.st='room';G.t=9;A.busy=false;p.eye=null;zai( $t`${pick(['Good, you brought it. Half of them bring the bus card.','You have your grandmother’s chin. Don’t ask me how I know.','One ringgit. For that you get a doctor, a chair and me.'])} Room ${G.me.k+1}, round the corner on the right. Knock.`)}
// her room is full, so she comes out to the bench under the window. What she says comes from what you did
async function doctor(){const g=G,S=A.S,b=H.h,p=A.P,abs=A.abs(),L=B.level(b),n='Dr Nadia',ate=b.eats.slice(-1)[0]?.[0],wet=b.wet>0&&abs-b.wet<2.5*1440,again=(b.flags.nadia||0)>0;let d;A.busy=true;H.sound('ding');
  await A.fade(async()=>{d=await g.r.put({id:'f_m2',g:'f',e:'m',a:'y',outfit:'clinic',tud:0x8aa4b8},4.62,-9.02,-PI/2-.35,'sit');d.seat=.42;d.now=1;p.o.x=4.62;p.o.z=-9.58;p.pose='sit';p.seat=.42;p.now=1;p.root.position.set(p.o.x,0,p.o.z);p.root.rotation.y=-PI/2+.35;d.eye=p;p.eye=d});
  A.open_();A.face(d,1);const say=t=>A.say(n,t,false,d);await say(again?'You! Sit, sit. My room still has the printer in it.':'Sorry, we sit out here. My room has two students and a printer in it, and the printer is winning.');
  if(b.ill){H.do(p,'cough');await A.wait(1500);await say(L>.6?'Okay. That one I felt in the bench.':'That’s a small one. Small ones are the ones that stay for dinner.');if(wet)await say('And you walked home in the rain, because it was only five minutes. It’s always five minutes.')}
  else if(b.tum)await say(ate? $t`${ate}. You don’t have to tell me where. I know where. I eat there too.`:'What did you eat? No, tell me slowly, I’m hungry.');
  else await say('You’re not ill. You’re tired in the way that people get when they say “after this week”.');
  const c=await A.ask([{t:'“When did you last sleep?”',m:'warm',k:'you'},{t:'“Is it bad?”',m:'quiet',k:'bad'},...(A.job()&&b.ill?[{t:'“Can I have a paper for work?”',m:'practical',k:'mc'}]:[])]);
  if(c.k=='you'){await say('Me? … Tuesday. There was a chair.');await A.say('','She laughs, and leans her head against the wall for as long as it takes a trolley to go by.',true);await say('Nobody on this bench has ever asked me that. Okay. Back to you.')}
  if(c.k=='bad')await say(b.ill?'No. It’s ordinary. Ordinary is the nicest word in this building.':'No. It’s boring. I wish you a boring month.');if(c.k=='mc'){b.mc={a:S.day,b:S.day+(L>.6?1:0)};await say( $t`${L>.6?'Two days':'Today'}. If your boss asks, it’s signed. If he asks who signed it, nobody can read that either.`)}
  await say('Green slip, green line, green chairs. We are not subtle.');A.close_();b.flags.nadia=S.day;d.eye=null;await A.fade(async()=>{g.r.scene.remove(d.root);g.r.people.splice(g.r.people.indexOf(d),1);p.eye=null;p.pose='idle';p.now=1;p.o.x=3.6;p.o.z=-8.9;p.root.rotation.y=0;A.setView(PI,.14,2.8)});A.pass(8);if(c.k=='you')A.apply({mood:6,social:6});g.me.st='slip';A.busy=false}
async function medicine(){const b=H.h,p=A.P,g=G;A.busy=true;p.root.rotation.y=PI;A.setView(-.5,.14,2.6);p.eye=g.phar;if(g.phar){g.phar.root.rotation.y=0;g.phar.eye=p}await A.gesture(p,'give',{seconds:1.2});await A.wait(700);if(g.phar)A.gesture(g.phar,'give',{seconds:1.8});await A.gesture(p,'take',{seconds:1.8});const m=pouch();if(!A.more.hold?.(m,'L',{name:'Medicine'}))carry(m);if(b.ill)b.ill.med=1;if(b.tum)b.tum.until=Math.min(b.tum.until,A.abs()+70);if(!b.ill&&!b.tum)b.debt=Math.max(0,b.debt-1);p.eye=null;if(g.phar)g.phar.eye=null;g.me=null;g.done=1;A.busy=false;A.save();H.says('Miss Loh, pharmacy','It’s all on the bag. I drew the sun, and that one is the moon. It looks like a banana. It’s the moon.')}
