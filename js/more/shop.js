// Pintu, "door": shopping as people do it now. A parcel is a thing with a way: packed, on the road, a rider with a name at your real door, tape, bubble wrap, and then it stands in your room.
// This file ties the parts together. shop_way.js: the life of an order without pictures. shop_door.js: riders, neighbour, buyer. shop_open.js: unpacking. shop_room.js: your things at home. shop_cook.js: fridge and stove. shop_ui.js: the app. shop_things.js, shop_pic.js: models and their pictures.
import * as W from './shop_way.js';import {GOODS,FOOD,RIDER,PICK,AUNTY} from './shop_list.js';
let A=null,s=null,U=null,DO=null,H=null,OP=null,CK=null,PC=null,SC=null,last=0,buzz=0;
const D=1440,ph=()=>A.more.MORE.phone,rec=()=>{const r=s.rain??={};return r};
// ---------- rain: what fell is remembered for two days ----------
const rainAt=t=>{const n=A.abs();if(Math.abs(t-n)<30)return A.sky.st.rain;const r=s.rain?.[Math.floor(t/60)];if(r!=null)return r;const w=A.more.MORE.weather?.at?.(t);return typeof w=='number'?w:w?.rain||0};
const homeNow=()=>{const h=A.SP.home,o=A.inside?A.outPos:A.P?.o;return A.inside?.name=='Your home'||!!o&&!A.inside&&Math.hypot(o.x-h.x,o.z-h.z)<45};
let slept=0;const C=()=>({S:A.S,s,now:()=>A.abs(),rain:rainAt,home:t=>homeNow()||t<slept,live,look:()=>{},
  tell,...(A.more.MORE.furniture?.s?{lorry}:{}),paid:(rm,why)=>ph()?.paid?.(-rm,why),who:x=>{x.who=null}});
function live(o){const late=A.abs()-(o.t??o.meet);if(o.meet)return false;return late<22&&homeNow()&&!!DO?.canCome()&&DO.begin(o)}
// ---------- a big thing: the furniture men bring it (js/more/furniture.js), tomorrow evening, never on a Sunday ----------
function lorry(o){const F=A.more.MORE.furniture;let d=A.S.day+1;if(d%7==0)d++;const it=o.it.flatMap(x=>Array.from({length:x.q},()=>({i:GOODS[x.i].m.slice(3),v:0,rm:GOODS[x.i].rm}))),b=F.bring({it,from:'Pintu',day:d,win:[19,21,'7 to 9, after work']});tell('Pintu', $t`${$j(o.it.map(x=>GOODS[x.i].n.split(',')[0]),' and ')}: on the lorry ${d==A.S.day+1?'tomorrow':'on Monday'}, 7 to 9 in the evening. Somebody has to be at home. Two men are not enough for a closed door.`);return b.no}
// ---------- messages: in the phone when it is there, always in the app too ----------
const done=new Set;function tell(who,t,ask){const p=ph();
  // one question in three hours may ring; the others wait in the app. The picker stands in the shop now, so she may always ask
  if(ask?.a&&ask.k!='pick'){if(A.abs()-(s.bz??-999)<180){p?.refresh?.('shop');return}s.bz=A.abs()}
  const q=ask?.a?ask.a.slice(0,4).map(([k,x])=>({t:x,f: $t`pt_${ask.k}_${ask.id}_${k}`,do:()=>{done.add( $t`pt_${ask.k}_${ask.id}_${k}`);answer(ask,k);return undefined}})):undefined;
  if(ask?.k=='photo'){const o=s.o.find(o=>o.id==ask.id);if(o&&PC&&o.st=='pot')return PC.pot(o,A.S.name,u=>{const id=ph()?.photo?.(u,{cap:$c(["Behind the flower pot, says ",0],RIDER[o.rider].n),at:A.clock12(A.S.min)});p?.msg?p.msg(who,t,undefined,{img:id?String(id):undefined}):A.toast($c([0,": ",1],who,t))})}
  if(ask?.k=='voice'&&p?.ring&&!A.busy&&A.mode=='play'){p.ring(who,{missed:'You missed a call from a number you do not know. Good.',run:async c=>{await c.say('This is the court. There is a case against you. Do not tell anybody.');await c.say('Move your money to a safe account in ten minutes.');const[,i]=await c.ask(ask.a.map(a=>a[1]));answer(ask,ask.a[i]?.[0]||'no');c.end()}});return}
  if(p?.msg)p.msg(who,t,q);else A.toast( $t`${who}: ${t}`);ph()?.refresh?.('shop')}
function answer(k,a){const c=C(),b=k.k=='pick'?W.answer(c,k.id,a):k.k=='sell'?W.haggle(c,k.id,a):k.k=='stop'?W.stopCard(c):W.trickAnswer(c,a);A.save();ph()?.refresh?.('shop');if(k.k=='sell'){const x=s.sell.find(x=>x.id==k.id);if(x?.st=='meet'&&DO){const p=DO.station();ph()?.note?.( $t`Petrol station: ${GOODS[x.i].n.split(',')[0]}, ${A.clock12(x.meet%D)}`,{x:p.x,z:p.z,done:()=>!s.sell.includes(x)})}}return b}
// a quick answer that was given after the page was loaded again comes back as a flag
function flags(){const F=A.S.flags;if(!F)return;for(const k in F)if(F[k]&&k.startsWith('pt_')){const[,q,id,a]=k.split('_');delete F[k];if(!done.delete(k))answer({k:q,id:+id},a)}}
const G={C,on:null,nav:p=>{const q=ph();if(q?.go&&q.box)q.go('x-shop',p);else U?.nav2(p)},lost:h=>H?.remove(h),
  open:(o,b)=>o.k=='food'?OP.unbag(o,b):OP.open(o,b),fridge:()=>CK.fridge(),want:i=>{U.want(i);A.toast( $t`${FOOD[i].n}: on the list for ${PICK.n}.`)},answer,
  opened(o,keep){for(const h of keep)if(h.gift&&!h.said)h.said=1;if(!keep.length)return;first(o)},
  film:(h,wr,u)=>A.more.MORE.net?.deed?.(wr?'wrongparcel':'unpack',{img:u,x:wr? $t`I ordered ${GOODS[h.i].n.split(',')[0].toLowerCase()}. This came.`:GOODS[h.i].n}),meal:(p,u)=>A.more.MORE.net?.deed?.('cooked',{img:u,x:p.n}),
  met(o,r,m){if(m.kind==1&&m.day==A.S.day)A.S.log?.unshift?.([A.S.day,r.n,'A cold drink at the door. He will know your house now.'.replace('He',r.l.g=='f'?'She':'He')])},
  // the box for the grandmother goes with a rider and comes to words later
  sendPack(){s.pack.t=A.abs()+70},
  pasar(){const m=A.W.findPlace?.(988,84,p=>/market/i.test(p[1]||''),400)||{x:988.2,z:83.6};const p=ph();if(p?.note){p.note('Pasar Besar: greens, fish, eggs. Bring a bag.',{x:988.2,z:83.6});A.toast('It is in your notes, with the way.')}else A.toast('Pasar Besar, New Town. The best things are gone by eleven.')},
  meet(){const p=DO.station();const q=ph();if(q?.note)q.note('Petrol station: your buyer',{x:p.x,z:p.z});else A.toast('The petrol station north of your home, by the main road.')}};
// after your very first parcel somebody else tries it too
function first(o){if(s.firstDone)return;s.firstDone=1;s.gran=A.abs()+D*1.4+300}
const granny=()=>{if(!s.gran||A.abs()<s.gran)return;s.gran=0;const n=A.CAST.gran?.n(A.S)||'Your grandmother';W.gift(C(),'towels',n);ph()?.msg?.('gran','The boy next door showed me how to press “Buy”. I bought you something. How do I stop it now?')};
const pack=()=>{const p=s.pack;if(!p?.t||A.abs()<p.t)return;s.pack=null;const q=p.q,x=p.old?'I ate it. I was a nurse’s sister, I know what old chicken is. Next time look at the date.':q>.9? $t`Your ${p.n.toLowerCase()}. I looked for a mistake for ten minutes. There is none. I am a little upset.`:q>.6?`Good. Next time, more fire and less thinking. I finished the box.`:'I ate all of it. Because you made it. Not because of the salt.';if(ph()?.msg)ph().msg('gran',x);else A.toast(x);A.apply({gran:p.old?1:q>.6?4:2,mood:4})};
// ---------- the old market: cheaper, fresher, and she knows you ----------
const MK={x:988.2,z:83.6},open=()=>{const h=A.hr();return h>5.5&&h<13};
async function stall(){const c=C(),h=A.hr(),L=['kangkung','sayur','tauge','tomato','egg','tofu','fish','prawn','chicken','chilli','banana','orange','pomelo','durian'].filter(i=>W.season(c,i)),n=s.mk=(s.mk||0)+1,hi=n<2?'“First time? Then I choose for you.”':n<5?'“You again. Today take the kangkung, not the tomatoes.”':'“I kept the good ones under the table for you.”';let took=0;
  const show=()=>{A.panel('pasar', $t`<h2>Pasar Besar</h2><p>${A.esc(hi)}</p><div class="opts food">${L.map((i,k)=>{const f=FOOD[i],rm=W.price(c,i,1);return $t`<button id="pm${k}" ${A.S.money<rm?'disabled':''}><span>${A.esc(f.n)}<small>${A.esc(f.u)}, fresh from this morning${h>11?', nearly the last':''}</small></span><em>${W.rmT(rm)}</em></button>`}).join('')}</div>`,{left:1});L.forEach((i,k)=>{const b=A.$($c(["pm",0],k));if(b)b.onclick=()=>{const rm=W.price(c,i,1);if(A.S.money<rm)return;W.pay(c,-rm,'Pasar Besar');W.stock(c,i,1,rm,1.25);took++;A.Snd.hit('coin',.3);if(n>4&&took==1){W.stock(c,'chilli',1,0);A.toast('A handful of chillies, free. “Don’t tell the others.”')}else A.toast($c([0,", in your bag."],FOOD[i].n));const y=A.$('panel').scrollTop;show();A.$('panel').scrollTop=y}})};show()}
// ---------- the plugin ----------
const ready=()=>H&&DO&&OP&&CK&&U;
// asked for as soon as this file is here (the title still stands): the features after this one, the phone too, wait for it
const parts=Promise.all(['scene','ui','pic','room','door','open','cook'].map(n=>import(`./shop_${n}.js`)));parts.catch(()=>{});
export default {name:'shop',G,
  async init(a){A=a;const M=A.S.more;a.more.MORE.shop2={name:'shop2',near:()=>ready()?H.near2():null};/* the second row: move it */s=M.shop?.v?M.shop:(M.shop=W.fresh(Math.floor(Math.random()*1e9)+7));for(const o of s.o)if(o.st=='door'){o.st='out'}for(const o of s.o)delete o.live;last=A.abs();
    const[sc,ui,pc,room,door,op,ck]=await parts;SC=sc;sc.init(a,G);for(const m of[ui,pc,room,door,op,ck])m.init(a,G);U=ui;PC=pc;H=room;DO=door;OP=op;CK=ck;const e=document.createElement('style');e.textContent=ui.CSS;document.head.append(e);for(const k in ui.ACT)ph()?.act?.($c(["pt_",0],k),(...q)=>{const el=q.pop();ui.ACT[k](...q);ph().refresh('shop')});globalThis.__shop=this;if(A.inside?.name=='Your home')H.room(A.inside)},
  tick(dt){if(!ready())return;const n=A.abs();if(n-last>200)slept=n;last=n;const k=Math.floor(n/60);if(s.rk!=k||A.sky.st.rain>(s.rain?.[k]||0)){const r=rec();r[k]=Math.max(r[k]||0,+A.sky.st.rain.toFixed(2));if(s.rk!=k){s.rk=k;for(const q in r)if(q<k-50)delete r[q]}}
    if(!A.busy&&A.mode=='play'&&!A.more.any('onduty')){W.step(C(),n);flags();granny();pack()}else if(n-(this.t2||0)>30){this.t2=n;const c=C();c.live=()=>false;W.step(c,n)}
    H.tick(dt);DO.tick(dt);if(s.sick&&n>s.sick){s.sick=0;A.apply({mood:-8,energy:-20});A.toast('Your stomach has read the date on that chicken.')}
    this.b2=(this.b2||0)+dt;if(this.b2>3){this.b2=0;const L=s.o.filter(o=>o.st=='here').length+(H.R?.box.size||0);if(L!=this.L){this.L=L;H.boxes()}}},
  near(o){if(!ready())return null;const r=DO.near(o)||H.near(o);if(r)return r;if(!A.inside&&!A.car&&open()&&Math.hypot(o.x-MK.x,o.z-MK.z)<7)return['E','Buy fresh things at Pasar Besar',stall,{first:1}];return null},
  key(c){if(c=='KeyX'&&ready()){const r=H.near2();if(r){r[2]();return true}}return false},
  act(a){if(a.t=='cook'&&a.by!='ricecooker'&&ready()&&H.R&&H.stove()){CK.cookAct();return true}return false},
  built(i){if(!ready())return;H.room(i);if(!H.R)return;const m=W.smell(C());if(m&&s.smd!=A.S.day){s.smd=A.S.day;setTimeout(()=>{A.toast(m=='durian'?'The whole room smells of durian before you have found the light.':'Something in the fridge wants to talk to you.');A.apply({mood:m=='durian'?2:-3})},1800)}},left(){H?.left()},
  app:{n:'Pintu',icon:'M5 21V4l9-2v19M14 5h5v16M3 21h18M11 12v1.500',html:(...a)=>U?U.html(...a).replace(/data-a="(?!go:|back)/g,'data-a="pt_'):'',live:4,badge:()=>U&&s?U.badge():0},
  phone:()=>ph()?.go?'':`<div class="row"><button id="pintu">Pintu: shop, groceries, parcels</button></div>`,wire(){const b=A.$('pintu');if(b)b.onclick=()=>U?.panel('')},
  // for a friend who comes to visit and opens the fridge, as friends do: what he says, or ''
  fridgeLine(){if(!s)return'';const m=W.smell(C()),n=s.fr.length;return m=='durian'?'You have a durian in there and you did not call me?':m=='bad'?'I closed your fridge again. Slowly. We do not have to talk about it.':!n?'Your fridge is a lamp with a door. Come, we go and eat.':n>9?'So much food! Who else lives here?': $t`${FOOD[s.fr[0].i].n.split(',')[0]}, very grown up. I only looked.`},
  C,W,get door(){return DO},get home(){return H},get ui(){return U},get s(){return s}};
