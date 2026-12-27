// The queue of Klinik Sekejap (the name means "just a moment"). Everybody has a number and a body: they sit, are called, go in, collect, pay and leave, in the order of the numbers. So do you.
// The same metres as js/sets/hl_clinic.js. Times are real seconds, which are minutes of the game.
import * as T from 'three';import {kit} from '../interior.js';
const PI=Math.PI,R=Math.random,pick=a=>a[R()*a.length|0],hyp=Math.hypot;
export const SEATS=[.95,2.35].flatMap(z=>[-.42,-1.04,-1.66,-2.28].map(x=>[x,z])),STOOL=[1.5,-2.95],WIN=[-.25,-.5],BOX=[2.45,4.35],DOOR=[1.5,5.05];
const IN=[[1.85,-.5],[1.85,-1.7],[1.5,-2.4]],OUT=[[1.5,-2.4],[1.85,-1.7],[1.85,-.5],WIN],HOME=[[.95,-.3],[1.15,3.4],DOOR];
// ---------- who is next: numbers only, so that node can check it is fair (_health-check.mjs)
export class Queue{
  constructor(first,ahead,rnd=R){this.rnd=rnd;this.last=first-1;this.wait=[];this.cur=0;this.free=2;this.log=[];for(let i=0;i<ahead;i++)this.issue('p'+i)}
  issue(who){const q={n:++this.last,who,at:this.t||0};this.wait.push(q);return q}
  // returns the one who is called now, or null. busy: somebody is with the doctor or on the way in
  tick(dt,busy){this.t=(this.t||0)+dt;if(busy){this.free=1.6;return null}if((this.free-=dt)>0||!this.wait.length)return null;const q=this.wait.shift();this.cur=q.n;q.called=this.t;this.log.push(q);return q}
  // did not come: two others go first, then the number is called again
  miss(q){q.missed=(q.missed||0)+1;this.wait.splice(Math.min(2,this.wait.length),0,q)}
  before(q){return this.wait.indexOf(q)}}
// how many sit there already: mornings and the hour after work are full
export const crowd=(h,r=R())=>Math.max(1,(h<11?4:h<14?2:h<17?2:h<19.5?4:3)-(r<.4?1:0));

let A,H,B,Q=null,room=null,ppl=[],me=null,doc,reg,ubat,led,docT=0,inside=null,newT=0,chatT=0,done=0,seat=null,paper=null,bagT=0,drip=0;
export function init(a,h,b){A=a;H=h;B=b}
const S=()=>A.S,h=()=>H.h,yati=t=>H.says('Staff Yati',t),near=(o,p,r)=>hyp(o.x-p[0],o.z-p[1])<r;
function lamp(){const c=led.c,x=c.getContext('2d');x.fillStyle='#140c0c';x.fillRect(0,0,256,96);x.fillStyle='#ff4a2e';x.textAlign='center';x.textBaseline='middle';x.font='800 84px "Courier New",monospace';x.fillText(String(Q.cur||Q.wait[0]?.n-1||0).padStart(3,'0'),128,52);led.t.needsUpdate=true}
export function entered(r){if(r.b?.place!='sekejap')return;room=r;ppl=[];me=null;inside=null;seat=null;done=0;docT=0;newT=20;chatT=16;doc=reg=ubat=null;
  const c=document.createElement('canvas');c.width=256;c.height=96;const t=new T.CanvasTexture(c),m=new T.Mesh(new T.PlaneGeometry(.62,.23),new T.MeshBasicMaterial({map:t}));m.position.set(-1.18,2.72,-1.02);r.scene.add(m);led={c,t,m};
  const n=crowd(A.hr());Q=new Queue(11+Math.floor((A.hr()-9)*5.5)+(R()*4|0),0);for(let i=0;i<n;i++)come(i,true);lamp()}
export function left(){room=null;Q=null;ppl=[];me=null;inside=null;led=null;seat=null}
async function come(i,sits){const q=Q.issue('p'),r=room,s=SEATS.map((_,k)=>k).filter(k=>k!=seat&&!ppl.some(p=>p.s==k)),k=sits?s[(i*3+1)%s.length]:pick(s);if(k===undefined)return;const o={q,s:k,p:null,st:'seat',path:[],t:0,sick:R()<.45,cT:4+R()*25};ppl.push(o);let l;for(let n=0;n<14;n++){l={...r.crowd(3+i*2+n+(R()*9|0))};if(l.id!='f_co'&&!ppl.some(p=>p.id==l.id))break}o.id=l.id;const p=await r.put(l,sits?SEATS[k][0]:DOOR[0],sits?SEATS[k][1]:DOOR[1],PI,sits?'sit':'idle');if(room!==r)return;o.p=p;p.seat=.42;if(!sits){o.st='come';const[x,z]=SEATS[k];o.path=[[1.15,3.5],[1.0,z-.6],[x,z-.6],[x,z]]}}
// walk along the points; true when there
export function walk(o,dt,sp=.95){const p=o.p,g=o.path[0];if(!g){p.spd=0;return true}const x=g[0]-p.root.position.x,z=g[1]-p.root.position.z,d=hyp(x,z),v=sp*dt,m=A.P?.o;p.pose='idle';/* nobody walks through you: they wait a moment first */if(m&&hyp(m.x-p.root.position.x,m.z-p.root.position.z)<.5&&(m.x-p.root.position.x)*x+(m.z-p.root.position.z)*z>0&&(o.hold=(o.hold||0)+dt)<7){p.spd=0;return false}if(d<=v){p.root.position.x=g[0];p.root.position.z=g[1];o.path.shift()}else{p.root.position.x+=x/d*v;p.root.position.z+=z/d*v;const a=Math.atan2(x,z)-p.root.rotation.y;p.root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*8)}p.spd=sp;return false}
export const sitAt=(o,r=PI)=>{o.p.spd=0;o.p.root.rotation.y=r;o.p.pose='sit'};
// people arrive after the room does
const staff=()=>{const per=i=>room?.acts.find(a=>a.id==i)?.person;doc??=per('doc');reg??=per('reg');ubat??=per('ubat');return doc&&reg&&ubat};
export function tick(dt){if(!room||!Q||A.mode!='play'||!staff())return;const o=A.P.o;
  const c=Q.tick(dt,!!inside||me?.st=='called');if(c){lamp();H.sound('ding');if(c===me?.q){me.st='called';me.t=0;yati( $t`${me.q.missed?'Again. ':''}Number ${c.n}. Through the green door, dear.`)}else{const w=ppl.find(q=>q.q===c);if(w?.p){inside=w;w.st='in';w.path=[[w.p.root.position.x,w.p.root.position.z-.6],[.95,w.p.root.position.z-.6],...IN,STOOL]}}}
  if(me?.st=='called'&&!A.busy&&(me.t+=dt)>38){me.st='wait';Q.miss(me.q);yati( $t`Number ${me.q.n}? No? ${me.q.n} went for kopi. Next.`)}
  for(const w of[...ppl]){if(!w.p)continue;if(w.st=='come'){if(walk(w,dt)){w.st='seat';sitAt(w)}}else if(w.st=='in'){if(walk(w,dt)){w.st='doc';w.t=9+R()*7;sitAt(w);doc.pose='sit';doc.speak=true;doc.eye=w.p}}
    else if(w.st=='doc'){if((w.t-=dt)<0){doc.speak=false;doc.eye=null;w.st='out';w.path=OUT.map(a=>[...a]);inside=null}}else if(w.st=='out'){if(walk(w,dt)){w.p.spd=0;w.p.pose='idle';w.p.root.rotation.y=PI;w.st='pay';w.t=5;w.p.eye=ubat;ubat.eye=w.p;A.gesture(ubat,'give');A.gesture(w.p,'take')}}
    else if(w.st=='pay'){if((w.t-=dt)<0){w.p.eye=null;ubat.eye=null;w.st='home';w.path=HOME.map(a=>[...a])}}else if(w.st=='home'&&walk(w,dt)){room.people.splice(room.people.indexOf(w.p),1);room.scene.remove(w.p.root);ppl.splice(ppl.indexOf(w),1);continue}
    if(w.sick&&w.st=='seat'&&(w.cT-=dt)<0){w.cT=16+R()*26;H.do(w.p,'cough');if(!h().ill)h().expo=Math.min(1,h().expo+.05)}}
  if((newT-=dt)<0){newT=26+R()*30;if(Q.wait.length<3&&A.hr()<20.6)come(R()*8|0,false)}
  if(seat!=null&&(A.P.pose!='sit'||hyp(o.x-SEATS[seat][0],o.z-SEATS[seat][1])>.25)){seat=null;back?.();back=null}
  if(me?.st=='wait'&&(chatT-=dt)<0){chatT=26+R()*16;const w=ppl.filter(w=>w.st=='seat'&&w.p&&hyp(w.p.root.position.x-o.x,w.p.root.position.z-o.z)<2.2)[0];if(w){A.lookAt(w.p,A.P);const g=w.p.g=='f'?'The woman beside you':'The man beside you';H.says(g,w.told?pick(['The red lamp is the only one here who works.','I come for my knee. I stay for the aircon.','She asks what you ate. Don’t lie. She knows.']):w.q.n>me.q.n? $t`You are ${me.q.n}? Lucky. I am ${w.q.n}.`: $t`${me.q.n}? I am ${w.q.n}. We grow old here together.`);w.told=1}}
  if(bagT>0&&room)bagT-=dt}
export function near_(o){if(!room||!Q)return null;if(!me&&!done&&near(o,BOX,.95))return['E','Take a number',take,{first:1}];if(!me)return null;if(me.st=='called')return near(o,STOOL,1.15)?['E','Sit down with the doctor',see,{first:1}]:null;if(me.st=='pay')return near(o,WIN,.85)&&!ppl.some(w=>w.st=='pay')?['E','Collect and pay',pay,{first:1}]:null;
  if(me.st=='wait'){if(seat!=null)return Q.before(me.q)>0?['E','Close your eyes until your number',doze,{first:1}]:null;const k=SEATS.findIndex((s,i)=>hyp(s[0]-o.x,s[1]-.45-o.z)<.5&&!ppl.some(p=>p.s==i&&p.st!='home'&&p.st!='pay'&&p.st!='out'));if(k>=0)return['E','Sit and wait',()=>sit(k),{first:1}]}return null}
export{near_ as near};
async function take(){A.busy=true;const p=A.P;p.root.rotation.y=Math.atan2(2.72-p.o.x,4.55-p.o.z);H.sound('ding');await A.gesture(p,'take',{at:{x:2.68,y:1.0,z:4.5}});A.busy=false;if(!Q)return;me={q:Q.issue('me'),st:'wait',t:0};const n=Q.before(me.q);A.toast( $t`${me.q.n}. The red lamp says ${Q.cur||Q.wait[0].n-1}.${n>2?' You sit down mentally.':''}`);A.more.MORE.deeds?.hold?.(240)}
// a row of chairs is solid for the feet; while somebody sits in it, it isn't
export const into=(r,x,z)=>{const i=r.solid.findIndex(s=>Math.abs(s[0]-x)<s[2]/2&&Math.abs(s[1]-z)<s[3]/2+.1&&s[2]>1.4);if(i<0)return()=>{};const q=r.solid.splice(i,1)[0];return()=>{r.solid.push(q)}};
let back=null;
function sit(k){const p=A.P,[x,z]=SEATS[k];back?.();back=into(room,x,z);seat=k;p.o.x=x;p.o.z=z;p.vx=p.vz=0;p.root.rotation.y=PI;p.pose='sit';p.seat=.42;A.setView(.5,.14,2.8);chatT=Math.min(chatT,6)}
async function doze(){A.busy=true;H.do(A.P,'yawn');await A.wait(1200);await A.fade(async()=>{const n=Q.before(me.q);A.pass(n*14);for(let i=0;i<n;i++){const q=Q.wait.shift();Q.cur=q.n;const w=ppl.find(w=>w.q===q);if(w?.p){room.people.splice(room.people.indexOf(w.p),1);room.scene.remove(w.p.root);ppl.splice(ppl.indexOf(w),1)}}if(inside?.p){room.people.splice(room.people.indexOf(inside.p),1);room.scene.remove(inside.p.root);ppl.splice(ppl.indexOf(inside),1);inside=null;doc.speak=false}Q.free=2.5;lamp()});A.busy=false;A.toast('Somebody has put a magazine on your lap, open, so that you look like a reader.')}

// ---------- with the doctor. What she says comes from what you really did
const cap=t=>t[0].toUpperCase()+t.slice(1);
async function see(){const s=S(),b=h(),l=B.level(b),p=A.P,n='Dr Soo',L=b.eats.slice(-3).map(q=>q[0].toLowerCase()),abs=A.abs(),ill=b.ill,wet=b.wet>0&&abs-b.wet<2.5*1440,again=b.past.length||b.doc;me.st='in';A.busy=true;
  await A.fade(async()=>{p.o.x=STOOL[0];p.o.z=STOOL[1];p.pose='sit';p.seat=.43;p.now=1;p.root.position.set(p.o.x,0,p.o.z);p.root.rotation.y=PI;doc.eye=p;p.eye=doc});
  A.open_();A.face(doc,1);const say=t=>A.say(n,t,false,doc),you=t=>A.say(s.name||'You',t,false,p);await say(again?'You again. Same stool. Sit.':'Sit. The stool turns. Everybody turns it once, go on.');let mc=0;
  if(l>.12||ill){H.do(p,'cough');await A.wait(1500);await say('Mm. That I heard from here. I thought it was a motorcycle.');A.gesture(doc,'give',{seconds:2.6});await say('Say ah.');await you('Ah.');await say('Longer. Your ancestors can’t hear you.');
    if(wet){await say('You were in the rain.');await you('How do you know?');await say('Everybody I see today was in the rain.')}if(b.debt>4){await say('And when did you last sleep? Not lie down. Sleep.');b.flags.dsleep=s.day}
    if(L.length>1)await say( $t`What did you eat? ${cap($j([...new Set(L)],', '))}? ${L.some(x=>B.kind(x).soup)?'The soup was the clever part.':'Your grandmother knows this?'}`)}
  else if(b.tum)await say('I don’t need to touch the stomach. I can hear it from here.');
  else{await say('What is wrong with you?');await say(b.debt>5?'Nothing. You are tired. It is not a disease, but it queues like one.':'Nothing. You have the pulse of a cow. A good cow.')}
  const sick=l>.12||ill||b.tum,c=await A.ask(sick?[{t:'“Can I have a paper for work?”',m:'practical',k:'mc'},{t:'“I have to work tomorrow.”',m:'bold',k:'no'},...(H.down()?[]:[{t:'“My grandmother sits by my bed.”',m:'warm',k:'gran'}])]:[{t:'“I only wanted to sit in the aircon.”',m:'playful',k:'air'},{t:'“Can you listen again? To be sure.”',m:'quiet',k:'sure'}]);
  if(c.k=='mc'||c.k=='gran'){mc=l>.6||!ill?2:1;if(!ill)mc=1}if(c.k=='mc')await say( $t`${mc==1?'One day':'Two days'}. To lie down. Not to do your shopping.`);
  if(c.k=='gran'){await say('Then she sits there anyway, whatever I say. Tell her one metre. She won’t listen. She didn’t in 1988.');b.far=1;await say( $t`Here. ${mc==1?'One day':'Two days'} for your boss.`)}if(c.k=='no')await say('Everybody has to work tomorrow. That is why this room is full.');
  if(c.k=='air')await say('Ten ringgit. The cinema is more expensive, and there they also cough.');if(c.k=='sure'){A.gesture(doc,'give',{seconds:2.6});await say('…')
    ;await say('It says you should call somebody. The heart always says that. Ten ringgit.')}
  A.close_();doc.eye=null;p.eye=null;b.doc=s.day;if(mc)b.mc={a:s.day,b:s.day+mc-1};me.st='pay';me.fee=sick?45:10;me.med=!!sick;me.mc=mc;await A.fade(async()=>{p.pose='idle';p.now=1;p.o.x=1.85;p.o.z=-1.9;p.root.rotation.y=0;A.setView(PI,.14,2.6)});A.busy=false;H.says('Selvi','At the medicine window, please.')}
// the pocket of white plastic with three small bags in it
export const pouch=()=>{const g=new T.Group();g.add(...kit(k=>{k.bx('gloss',0xf4f4ee,0,-.2,0,.17,.2,.035,0,.012);k.bx('gloss',0x2f5b46,0,-.09,.0185,.12,.035,.002);[0xe8c84a,0xf6f4ea,0xe89ab0].forEach((c,i)=>k.bx('gloss',c,-.045+i*.045,-.055,.005,.04,.07,.012,.1*i,.004))}));return g};
async function pay(){const s=S(),b=h(),p=A.P,fee=me.fee,q=me;A.busy=true;p.root.rotation.y=PI;A.setView(.5,.14,2.4);p.eye=ubat;ubat.eye=p;A.gesture(ubat,'give',{seconds:1.8});await A.gesture(p,'take',{seconds:1.8});
  if(q.med){const g=pouch();if(!A.more.hold?.(g,'L',{name:'Medicine'}))carry(g);if(b.ill)b.ill.med=1;if(b.tum)b.tum.until=Math.min(b.tum.until,A.abs()+70)}
  const poor=s.money<fee;if(poor){H.says('Selvi', $t`${A.rm(fee)}. No? Then no. I write “paid” and the doctor pretends to read it.`)}else{A.apply({money:-fee});H.says('Selvi',q.med?'Yellow, white, pink. It’s all on the packet, in her writing. Good luck.':'Ten. Here is a sweet. Everybody gets the sweet.')}
  if(q.mc)setTimeout(()=>A.toast( $t`In your pocket: one paper with a stamp on it. It says you are at home ${q.mc==1?'today':'today and tomorrow'}.`),2600);A.busy=false;p.eye=ubat.eye=null;me=null;done=1;A.save()}
// without the hands feature the pocket hangs from the left hand until the next door
export function carry(g){A.scene.add(g);const e={t:0,tick(dt){e.t+=dt;const p=A.P,to=A.inside?A.inside.scene:A.scene;if(e.t>75||A.car||p.pose=='sleep'){g.removeFromParent();const i=A.extras.indexOf(e);if(i>=0)A.extras.splice(i,1);return}if(g.parent!==to)to.add(g);const b=p.N.Bip01_L_Hand;if(b){b.updateWorldMatrix(true,false);b.getWorldPosition(g.position);g.position.y-=.06;g.rotation.y=p.root.rotation.y+1.3}}};A.extras.push(e)}

// ---------- after a collapse: on the green couch, a drip, and Staff Yati who has seen everything
export async function wake(tired){const s=S(),p=A.P,b={x:2.68,z:-4.35,h:.63};for(let i=0;i<60&&room&&!staff();i++)await A.wait(100);if(!room||!reg)return;A.busy=true;const g=H.BOWL(),st=new T.Group();st.add(...kit(k=>{k.cy('steel',0xc9cdd0,0,0,0,.012,1.95,.012,8);k.la('steel',0xc9cdd0,0,0,0,[[.17,0],[.17,.02],[.02,.04],[0,.04]],16);k.la('glass',0xdfeef2,0,1.62,.07,[[0,0],[.05,.02],[.055,.2],[0,.22]],14)}));
  await A.fade(async()=>{H.empty();H.lie(b);st.position.set(b.x-.46,0,b.z-.62);room.scene.add(st,g);reg.root.position.set(2.72,0,-2.95);reg.root.rotation.y=PI;reg.eye=p;H.bowlOf.p=reg;H.bowlOf.g=g;A.shot({t:0,dur:12,focus:2,last:1,fn:k=>{A.cam.position.set(1.12,1.75-.06*k,-2.5-.2*k);A.cam.lookAt(2.5,.92,-3.95);A.lens(A.fovFor(52))}});A.pass(100);A.apply({energy:60-s.need.energy,hunger:20-s.need.hunger})});
  await A.wait(1400);A.open_();await A.say('Staff Yati',tired?'You fell asleep standing up, dear. In front of our own door. That saves time.':'When did you last eat? Not drink. Eat.');await A.say('','There is a drip, and a fan, and a drawing of a cat. Somewhere behind the wall a red lamp goes ding.',true);await A.say('Staff Yati','Porridge. Then you may talk.');const c=await A.ask([{t:'Eat it.',m:'quiet',k:1},{t:'“How did I get here?”',m:'practical',k:2}]);if(c.k==2)await A.say('Staff Yati','Two men from the tyre shop carried you. One of them cried a little. Eat.');A.close_();A.busy=true;A.apply({hunger:35,mood:4,money:s.money>100?-20:0});if(s.money<=100)H.says('Staff Yati','We don’t send bills to people with no lunch.');
  await A.fade(async()=>{A.shot(null);H.bowlOf.p=null;room.scene.remove(g,st);reg.root.position.set(-2.1,0,-2.25);reg.root.rotation.y=0;reg.eye=null;p.pose='idle';p.now=1;p.o.x=1.85;p.o.z=-2.1;p.root.position.set(p.o.x,0,p.o.z);p.root.rotation.y=0;A.setView(PI,.14,2.6)});A.busy=false;done=1;A.save()}
