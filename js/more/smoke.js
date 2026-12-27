// The player and a packet of cigarettes: every player character is a grown-up, may start, may leave it, may stop. The pose itself is `smoke` in js/more/poses.js.
// Malaysian rules (S/r6/facts.md, 6): never in an eating place or the mall, three metres from the last table; packets are not shown, one asks for them.
// Nothing is won by it: no mood, no friends, a little less breath. First somebody asks nicely; a paper of RM 50 only if one goes on beside a table, once a day at most.
// More.each('smoked',{n,where}) after each one, More.each('stopped',{n}) when the packet is gone. ask(person): buying one at a counter with a shut cabinet (A.inside.shut.on)
import {MORE} from '../more.js';
const{hypot,random,min}=Math,pick=l=>l[random()*l.length|0],PACK=/^cigarettes/i,RM=18.2,FINE=50;
let A=null,L=null,sv=null,run=null,still=0,tk=0,ask1=0;
const NO=['“Outside, please. The fan brings it to everybody.”','“Not in here, boss. The sign is older than you.”','“Outside can. Inside, my wife can smell it from upstairs.”'],
 NEAR=['“Three metres from the tables, please. The yellow line.”','“People are eating here. Over there, can?”','“A bit further, boss. If the council comes, it’s my licence.”'],
 GATE='“Not at this gate, please. Down the road.”',KID=['“Not beside the small one, please.”','“Sorry ah, she coughs easily.” They cross to the other side.'],
 COUGH=['Somebody coughs, and does not mean the dust.','A woman moves her bag to the other shoulder and changes the side of the walkway.','The bench beside you is suddenly free.','A man waves the air away from his newspaper.'],
 MATE=['“You still do that? Then I stand on this side.”','“One day you will run for a bus and think of me.”','“Give me two minutes, I wait over there.”'],
 POPO=['“You smell like the bus station. Wash hands, then eat.”','“Your grandfather also said: only one.” She opens the window.','She says nothing. She hangs your jacket outside.'],
 SELL=['“Which one? Now all look the same.” The shutter goes up one hand wide, and down again.','He looks at you a little longer than at other people. Then he feels behind the shutter without looking.'],
 AGAIN=n=> $t`“Eh. You told me you stopped. ${n<2?'Yesterday.':$c([0," days ago."],n)}”`,
 DAYS={1:'A day without. You have patted the empty pocket nine times.',3:'Three days without. Your hands do not know where to go.',10:'Ten days. The stairs seem to have fewer steps.',30:'A month. You found the old lighter and lit a candle with it.'};
const say=(t,p)=>{const e=A.$('heard');if(e){e.classList.remove('on');void e.offsetWidth;e.innerHTML=(p? $t`<b>${A.esc(p)}</b> `:'')+A.esc(t);e.classList.toggle('own',!p);e.classList.add('on')}};
const crowd=(m=4)=>{const o=A.P.o,D=p=>hypot(p.root.position.x-o.x,p.root.position.z-o.z);return[...(A.inside?A.inside.people:A.peds)||[]].filter(p=>p&&p!==A.P&&p.root&&p.root.visible!==false&&D(p)<m).sort((a,b)=>D(a)-D(b))};
const packet=()=>A.more.has?.(PACK),look=(p,t)=>{A.lookAt(p,t);setTimeout(()=>A.lookAt(p,null),4200)};
// why not here: food within three metres (a cart, tables put out, the door of an eating place), or the gate of a school, hospital or house of prayer
function where(){const o=A.P.o;if(MORE.eat?.seated?.())return'food';const T=MORE.eat?.lab?.TB;if(T&&hypot(T.x-o.x,T.z-o.z)<3.3)return'food';
  try{for(const s of A.life?.spots||[]){const q=s.pos();if(hypot(q.x-o.x,q.z-o.z)<3&&/hawker|satay|roti|dim sum|tea|tau fu|kuih|stall/.test(s.role))return'food'}
    const d=A.W.doorNear?.(o.x,o.z,3),n=d?$j([d.n,...(d.pl||[]).flat()],' '):'';if(/restoran|restaurant|cafe|kopitiam|kedai (kopi|makan)|food|coffee/i.test(n))return'food';if(d?.k==7||/school|sekolah|hospital|klinik|clinic|temple|tokong|kuil|masjid|surau|church|gereja/i.test(n))return'gate'}catch{}return null}
export function light(){const i=packet();if(!i||run)return!!run;if(A.car)return false;const h=L.me();if(h.act||h.R)return false;
  if(A.inside){const w=crowd(9).find(p=>p.staff||p.duty||p.pose=='work');if(w){look(w,A.P);say(pick(NO))}else A.toast('Not in here. Outside.');return true}
  const e=where(),k=crowd(3.2).find(p=>p.plan?.child);if(k){say(pick(KID));return true}if(e=='gate'){say(GATE);return true}
  if(e&&sv.near!==A.S.day){sv.near=A.S.day;const w=crowd(5)[0];if(w){look(w,A.P);A.more.act?.(w,'talk',{seconds:2.6,with:A.P})}say(pick(NEAR));return true}
  i.stk??=20;const p=A.more.act(A.P,'smoke',{});if(!p)return false;run={e,t:0,p};p.then(()=>{const r=run;run=null;if(!r||r.t<6)return;sv.n=(sv.n||0)+1;sv.at=A.abs();A.apply({energy:-1});MORE_(['smoked',{n:sv.n,where:e||'street'}]);if(/^(5|15|40)$/.test(sv.n)&&packet())ask1=2.5});
  if(--i.stk<=0){sv.had=0;A.more.lose(i);A.toast('That was the last one in the packet.')}A.save();return true}
const MORE_=([k,o])=>A.more.each?.(k,o);
function watch(dt){const r=run;if(!r)return;r.t+=dt;if(r.t>4&&!r.seen){r.seen=1;const f=MORE.talk?.friend?.()?.p;if(f){look(f,A.P);say(pick(MATE));return}
    const c=crowd(3.4).filter(p=>!p.talking);if(c.length){look(c[0],A.P);for(const p of c)if(p.stop>0&&p.stop<90)p.stop=.05;/* who only stood there walks on */say(pick(COUGH))}}
  if(r.t>5&&crowd(2.2).some(p=>p.plan?.child)&&!r.kid){r.kid=1;say(pick(KID))}
  if(r.e=='food'&&r.t>9&&!r.law){r.law=1;const w=crowd(8)[0];if(w)look(w,A.P);r.p.stop();if(sv.fine===A.S.day||A.S.money<FINE)return say(pick(NEAR));sv.fine=A.S.day;A.apply({money:-FINE,mood:-4});A.more.own?.($c(["Receipt, council, RM ",0],FINE));say('“Within three metres of a table. Fifty, because you pay today. Sign here. And here.”','Council officer')}}
// after the 5th, 15th and 40th: a moment to think, not a task
function think(){A.panel('smoke', $t`<h2>The packet in your pocket</h2><p>${sv.n<9?'You only wanted to try. It has already got its own pocket.':'You know which shops have it without looking for the sign.'}</p><div class="opts"><button id="sk">Keep it</button><button id="st">Leave it on the next bin</button></div>`);A.$('sk').onclick=()=>A.closePanel();A.$('st').onclick=()=>{A.closePanel();const i=packet();if(i)A.more.lose(i);A.toast('Somebody else will find it, or the rain will.');A.save()}}
// at a counter: one asks by voice, nothing is shown
export async function ask(p){if(A.busy)return;const days=sv.stop!=null?A.S.day-sv.stop:0,again=days>0;A.busy=true;A.open_();if(p)A.face(p,1);let c;try{await A.say('Behind the counter',again?AGAIN(days):pick(SELL),again?false:true,p);c=await A.ask([{t:$c(["One packet, ",0],A.rm(RM)),y:1},{t:again?'“Right. I did.”':'“No, leave it.”'}]);if(c?.y&&A.S.money<RM){c=null;await A.say('Behind the counter','“Eat first.”',false,p)}}finally{A.close_();A.busy=false}
  if(!c?.y)return;MORE_(['bought',{n:'Cigarettes, one pack',rm:RM,kind:'counter',fx:{}}]);A.apply({money:-RM});A.save()}
const gutter=()=>{const o=A.P.o,r=A.W.roadAt?.(o.x,o.z,9);return r&&r.d<(r.r.w||3)+2.4};
export default{name:'smoke',light,ask,lab:{where,watch,think,get run(){return run},get sv(){return sv}},
  init(a){A=a;L=a.more.hands||MORE.hands?.lab;sv=a.S.more.smoke??={};a.more.smoke=light},
  tick(dt){L??=A.more.hands;watch(dt);still=(A.P.sp||0)>.3?0:still+dt;if(ask1&&!run&&(ask1-=dt)<=0){ask1=0;if(A.mode=='play'&&!A.busy)think()}
    if((tk-=dt)<0){tk=1;const i=packet();if(sv.had&&!i){sv.stop=A.S.day;MORE_(['stopped',{n:sv.n||0}])}else if(i&&sv.stop!=null)sv.stop=null;sv.had=i?1:0}},
  newDay(){const t=sv?.stop!=null&&sv.n>2&&DAYS[A.S.day-sv.stop];if(t)setTimeout(()=>A.toast(t),6000)},
  entered(I){I=I||A.inside;if(I?.b?.fam&&sv?.at&&A.abs()-sv.at<150&&sv.popo!==A.S.day){sv.popo=A.S.day;setTimeout(()=>{if(A.inside===I)say(pick(POPO),A.CAST?.gran?.n?.(A.S)||'Popo')},4500)}},
  key(c){if(c!='KeyG'||!run)return false;run.p.stop();return true},
  near(o){if(A.car||A.inside||run||MORE.eat?.seated?.())return null;const h=L.me();if(h.R?.it.m=='butt'&&!h.act&&!L.nearBin(1.9)&&gutter())return['E','Down the drain with the end',()=>{A.more.lose(h.R.it);A.toast('The drain takes it. In November it gives everything back.');A.save()},{first:1}];/* before a message or a chat: it is in the hand */
    return h.R||h.act||h.pz||still<1.5||!packet()?null:['G','Smoke a cigarette',light]}};
