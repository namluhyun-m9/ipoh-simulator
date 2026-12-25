// A live evening: how many watch hangs on what the lens really shows, people of the street gather round, the viewers ask for things and the camera knows whether they got them.
import * as Cam from './net_cam.js';import * as St from './net_street.js';import {worth,hourly,trends} from './net_sim.js';import {HANDLES,OTHERS} from './net_voice.js';import {LITE} from '../lite.js';
const {max,min,round,random,floor,abs,PI,hypot}=Math,pick=a=>a[floor(random()*a.length)],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),has=(B,k)=>B.tags.some(t=>t.k==k);
// what they ask: [text, may be asked now?, is it done?]. Done is read from the picture, not from a button
export const ASKS=[
 ['sky','Is it raining there? Show the sky.',B=>!B.env?.room,B=>B.p1>.55],
 ['roof','Show the ceiling. I want to see the fan.',B=>!!B.env?.room,B=>B.p1>.5],
 ['shoes','Show your shoes. Be honest.',()=>true,B=>B.p1<-.75],
 ['back','What’s behind you? Turn round. Slowly.',()=>true,(B,L)=>abs(wrap(B.y1-L.ask.y))>2.3],
 ['cat','Is there a cat? There is always a cat.',B=>!has(B,'cat')&&!B.env?.room,B=>has(B,'cat')||has(B,'dog')],
 ['food','What are they selling there? Closer.',B=>!B.env?.room&&St.queues().length+B.near>0,B=>B.tags.some(t=>/stall|food/.test(t.k)&&t.s>.3)],
 ['still','Hold it still for ten seconds. I’m getting seasick.',()=>true,(B,L,dt)=>(L.still=B.turn<.12&&(B.sp||0)<.3?(L.still||0)+dt:0)>8],
 ['lm','I left in 1998. Show me something old.',B=>!B.env?.room&&!has(B,'landmark'),B=>has(B,'landmark')],
 ['age','Ask him how old he is!',(B,L)=>!!L.close,(B,L)=>L.asked],
 ['wave','Is that person real? Make them wave.',(B,L)=>L.crew.length>0,(B,L)=>L.waved]];
const AGE={y:['Twenty-six. Why, you’re from the bank?','Old enough. Young enough. Next question.'],m:['Forty-something. The something is private.','My knee is sixty, the rest is forty-four.'],o:['Seventy-three. In the mirror. Inside, seventeen.','Eighty next year. Tell them I still climb the stairs.']};
const HECK=[['Eh! Get a real job!',['“This is my break. What’s yours?”','“Come here and say it to everybody.”','(film the wall until he’s bored)']],['Who wants to look at your face? Nobody!',['“Two people. One is my gran.”','“Then look at theirs.”','(say nothing)']],['Always the phone, the phone, the phone!',['“You’re right. Two more minutes.”','“You want to say hello to them?”','(turn away)']]];
let L=null;export const on=()=>L;
export function go(N){const A=N.A,st=N.st,h=A.hr();const M=A.more.MORE,b0=M.phone?.battery?.()??[38,46,58,71][floor(random()*4)];
  L={v:0,peak:0,hearts:0,rm:0,crew:[],t:0,bat:b0,next:7,ask:null,done:{},n:0,talk:2,want:0,hk:18+random()*40,good:0};M.deeds?.hold?.(240);
  const B=Cam.start(A,{live:1,head:B=>`<b>${B.on?'LIVE':'READY'}</b><span>${round(L?.v||0)} watching</span><span>${max(0,round(L?.bat||0))}%</span>`,begin:B=>{B.say('Lorong','You are live. Say something.');const f=st.f;L.v=f>40?2:1},tick:(dt,B)=>B.on&&tick(N,B,dt),done:r=>{const q=L;for(const p of q.crew)St.giveBack(p);L=null;if(!r)return;N.liveDone(r,q)}});if(!B){L=null;A.toast('Not from here.');return null}return B}
const chips=(B,t,o)=>{const e=B.e.querySelector('.ask');e.replaceChildren();if(!t)return;const d=document.createElement('div');d.textContent=t;e.append(d);(o||[]).forEach(([n,f],i)=>{const b=document.createElement('button');b.textContent=(L.touch?'':(i+1)+'  ')+n;b.onclick=f;e.append(b)});L.keys=(o||[]).map(q=>q[1])};
export const key=c=>{const i=/^Digit([1-4])$/.exec(c)?.[1];if(L&&i&&L.keys?.[i-1]){L.keys[i-1]();return true}return false};
function tick(N,B,dt){const A=N.A,st=N.st,h=A.hr(),P=A.P;L.t+=dt;L.touch=A.touch;B.sp=P.sp||0;B.near=[...(A.life?.on?.values?.()||[])].filter(s=>s.ok&&hypot(s.x-P.o.x,s.z-P.o.z)<30).length;
  // the battery of the phone, and the end that nobody chose
  L.bat-=dt*.42;if(L.bat<8&&!L.low){L.low=1;B.say('Lorong','Battery 8%.')}if(L.bat<=0){B.say('Lorong','…');L.dead=1;return Cam.stop(A)}
  // who watches: the followers who are awake, and what is in the picture now
  const I=B.env?worth(B.tags,B.env):.9;L.good+=(I-L.good)*min(1,dt*.25);const eve=h>=18.5||h<1?1.3:h<7?.5:.8,goal=(3+.05*Math.pow(st.f,.92))*eve*(.4+L.good*.55)*(1+L.n*.18)*(1+L.crew.length*.06)*(B.turn>1.2?.8:1)*(st.cold?.7:1);L.v+=(goal-L.v)*min(1,dt*.09);L.peak=max(L.peak,L.v);L.hearts+=dt*L.v*.05;
  // people of the street come and stand there, more in the evening
  const most=min(LITE?3:6,1+floor(L.t/9)+(h>=18&&h<23?1:0));if(L.t>L.want&&L.crew.length<most&&L.t>5&&!A.inside){L.want=L.t+(h>=18&&h<23?4:11);const p=St.borrow({far:30});if(p){L.crew.push(p);p.arr=0}}
  if(L.crew.length){if(!L.ring||L.rt<L.t||L.ring.length<L.crew.length){L.rt=L.t+6;L.ring=St.ring(max(4,L.crew.length),B.y1)}L.crew.forEach((p,i)=>{const s=L.ring[i];if(s){if(!p.to||hypot(p.to[0]-s[0],p.to[1]-s[1])>1.6)p.to=s;p.hurry=1.5}p.fy=Math.atan2(P.o.x-p.o.x,P.o.z-p.o.z);const d=St.D(p.o,P.o);if(d<4.8&&!p.arr){p.arr=1;p.pose=pick(['look','photo','idle','text']);if(i==0)St.hear('',pick(['Is it live? Now? Is my hair okay?','What are they giving away?','Eh, somebody is filming. Stand here.']))}})}
  L.close=[...L.crew,...A.peds].filter(p=>St.D(p.o,P.o)<4.2&&St.seen(p.o.x,p.o.z))[0]||null;
  // the talk beside the picture
  L.talk-=dt;if(L.talk<0&&!(L.v<.7)){L.talk=max(1.1,5.5-L.v*.03)+random()*2;const t=B.tags[0],k=!t?'w':/cat|dog/.test(t.k)?'c':/stall|food/.test(t.k)?'f':/landmark|hill/.test(t.k)?'l':t.k=='person'||t.k=='crowd'?'p':'w',own=L.t<6?['first','hello from the third floor','is this live live?']:L.crew.length>2&&random()<.25?['who are all these people','there’s a man eating behind you. don’t look','say hi to the one on the left']:st.cold&&random()<.3?OTHERS.cold:B.turn>1.3&&random()<.4?['slower','I need a bucket','did you drop it']:OTHERS[k];const had=L.had??=[],w=[own,OTHERS.a||OTHERS.l].map(l=>l.filter(x=>!had.includes(x))).find(l=>l.length);if(w){const x=pick(w);had.push(x);if(had.length>24)had.shift();B.say(random()<.25&&N.friend()||pick(HANDLES),x)}}
  // what they ask for
  if(!L.ask&&!L.hx&&L.t>L.next){const o=ASKS.filter(a=>!L.done[a[0]]&&a[2](B,L));if(o.length){const a=L.want0&&o.find(x=>x[0]==L.want0)||pick(o);L.ask={id:a[0],a,y:B.y1,t:L.t,who:pick(HANDLES)};L.asked=L.waved=0;L.still=0;const f=[];if(a[0]=='age')f.push(['Ask',()=>{const p=L.close;if(!p)return A.toast('Nobody is near enough.');p.pose='talk';p.speak=true;St.hear(p.rec?.n||'He',pick(AGE[p.rec?.l?.a||p.who?.a||'m']));A.lookAt?.(p,P);setTimeout(()=>{p.speak=false;p.pose='idle'},2600);if(L)L.asked=1}]);if(a[0]=='wave')f.push(['Wave at them',()=>{A.more.MORE.acts?.react?.('wave',[P.o.x,P.o.z]);for(const p of L.crew)if(St.D(p.o,P.o)<6)A.gesture?.(p,'wave',{seconds:1.6});if(L)L.waved=1}]);chips(B,L.ask.who+': '+a[1],f);B.say(L.ask.who,a[1]);(L.had??=[]).push(a[1])}else L.next=L.t+5}
  if(L.ask){if(L.ask.a[3](B,L,dt)){L.done[L.ask.id]=1;L.n++;const r=random()<.6?[.3,.5,1,2][floor(random()*4)]:0;L.rm+=r;L.v*=1.12;B.say(L.ask.who,pick(['thank you!!','THEY DID IT','okay now I miss home','ha. I knew it']));if(r)B.say(L.ask.who,`sent a rose, RM ${r.toFixed(2)}`);chips(B,'');L.ask=null;L.next=L.t+9+random()*7}else if(L.t-L.ask.t>26){B.say(L.ask.who,'okay never mind');L.v*=.93;chips(B,'');L.ask=null;L.next=L.t+8}}
  // one who has an opinion
  if(!L.hx&&!L.hd&&L.t>L.hk&&L.crew.length>1&&!L.ask){const p=L.crew.at(-1);if(St.D(p.o,P.o)<9){L.hd=L.hx=1;const[k,o]=pick(HECK);St.hear('A man at the back',k);p.pose='talk';const end=(i)=>{L.hx=0;chips(B,'');p.pose='idle';if(i==0){L.v*=1.15;N.S_.hon(st,1);B.say(pick(HANDLES),'HAHA. okay I stay for that');St.hear('',pick(['He laughs. He didn’t want to.','“Fine,” he says. “It’s a good answer.”']))}else if(i==1){L.v*=1.3;if(random()<.5){N.S_.hon(st,2);St.hear('The man at the back','Hello? Is it on? Hello to my wife.');p.over='photo';setTimeout(()=>{p.over=null},2500)}else{St.hear('','He walks off. Somebody claps, not clear for whom.');L.crew.splice(L.crew.indexOf(p),1);St.giveBack(p)}}else{L.v*=.92;L.crew.splice(L.crew.indexOf(p),1);St.giveBack(p)}};chips(B,'“'+k+'”',o.map((t,i)=>[t,()=>end(i)]));L.ht=L.t}}
  if(L.hx&&L.t-L.ht>14){L.hx=0;chips(B,'')}}
export {L as state};
