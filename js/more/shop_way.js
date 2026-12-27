// Pintu, the part without pictures: orders and parcels, money, groceries, the fridge, the night sale, paying later, selling, tricks.
// It knows no page and no 3D, so the whole life of 1000 parcels can be played in node (S/tools/phonelife/shop.mjs). Everything due later is a record in the save.
// C = {S game save, s its shop part, now() minutes since day 0, rain(t) 0..1, home(t) is somebody at home, live(o) true: a rider is really on the way in the street, tell(who,text,ask), paid(rm,why), look()}
import {GOODS,FROM,WRONG,FOOD,DISH,RIDER,AUNTY,PICK} from './shop_list.js';import {cal} from '../calendar.js';
const {min,max,round,floor,ceil}=Math,r2=v=>round(v*100)/100,D=1440,hm=(t)=>t%D/60,day=t=>floor(t/D),at=(d,h)=>round(d*D+h*60);
export const fresh=seed=>({v:1,r:max(1,seed%2147483646|0),n:0,o:[],th:[],fr:[],msg:[],sell:[],rid:{},cart:[],last:null,pk:{no:0,yes:0},aunt:{q:0,like:0},led:{in:0,back:0,sold:0,fee:0,lost:0,rows:[]},sc:{next:0,on:null,drain:[],seen:{}},cnt:{o:0,wrong:0,done:0,ref:0},later:[],fav:0});
export const rnd=s=>(s.r=s.r*16807%2147483647)/2147483647;const pick=(s,a)=>a[floor(rnd(s)*a.length)],hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+7.3)*43758.5453;return v-floor(v)};
// ---------- money: the only door ----------
export function pay(C,rm,why,k){rm=r2(rm);if(!rm)return;const L=C.s.led;C.S.money=r2(C.S.money+rm);L[k||(rm<0?'in':'back')]=r2(L[k||(rm<0?'in':'back')]+Math.abs(rm));L.rows.unshift([C.now(),rm,why]);L.rows.length=min(L.rows.length,40);C.paid?.(rm,why)}
const tell=(C,who,t,ask)=>{C.s.msg.unshift({at:C.now(),who,t,...(ask&&{ask})});C.s.msg.length=min(C.s.msg.length,40);C.tell?.(who,t,ask)};
const log=(C,o,t,w)=>{o.log.push([w??C.now(),t]);if(o.log.length>9)o.log.splice(1,1)};
// ---------- prices ----------
// did it rain long in the last day and a half? 0, 1 or 2
const wetDays=C=>{let n=0;for(let i=1;i<36;i++)if(C.rain(C.now()-i*60)>.2)n++;return min(2,ceil(n/2))};
// season of a food: leaves cost more after rain, meat and prawns before a feast; every day a little different
export function price(C,i,market){const f=FOOD[i],d=day(C.now()),c=cal(d);let k=1+(hash(d,i.length*7+i.charCodeAt(0))-.5)*.14;if(f.leaf)k+=.11*wetDays(C);if(f.meat&&(c.soon||c.feast))k+=.25;if(i=='durian')k*=[6,7].includes(c.m)?.75:1;if(market)k*=.8;return round(f.rm*k*10)/10}
export const season=(C,i)=>{const m=FOOD[i].months;return !m||m.includes(cal(day(C.now())).m)};
export function why(C,i){const c=cal(day(C.now())),f=FOOD[i];return f.leaf&&wetDays(C)?'rain':f.meat&&(c.soon||c.feast)?'feast':''}
// the night sale: 1.1, 2.2, 11.11 and the 25th (payday), 8 pm to midnight. d: day. A few prices were quietly raised the week before
export const saleDay=d=>{const c=cal(d);return c.m==c.d||c.d==25};
export function sale(C,t=C.now()){const d=day(t),c=cal(d),h=hm(t);return saleDay(d)&&h>=20?{n:c.d==25?'Payday Night':$c([0,".",1," Night"],c.d,c.m),end:at(d+1,0)}:null}
export function rmOf(C,i,t=C.now()){const g=GOODS[i],q=sale(C,t),d=day(t);let was=g.rm;for(let k=1;k<7;k++)if(saleDay(d+k)&&hash(d+k,i.length+i.charCodeAt(1))<.3)was=round(g.rm*1.25);if(!q)return{rm:was,was:0};const cut=.1+.3*hash(d,i.charCodeAt(0)+i.length*3),fake=hash(d,i.length+i.charCodeAt(1))<.3;return{rm:fake?g.rm:max(1,round(g.rm*(1-cut)*10)/10),was:fake?round(g.rm*1.25):g.rm,fake}}
export const VOU={from:80,off:15};
export function sum(C,cart,vou){let rm=0;const by={};for(const c of cart){rm+=rmOf(C,c.i).rm*c.q;by[GOODS[c.i].from]=1}rm=r2(rm);const ship=!cart.length?0:rm>=100?0:Object.keys(by).reduce((a,k)=>a+FROM[k][1],0),off=vou&&sale(C)&&rm>=VOU.from?VOU.off:0;return{rm,ship,off,all:r2(rm+ship-off),need:sale(C)&&rm<VOU.from?r2(VOU.from-rm):0}}
// ---------- ordering ----------
const RID=Object.keys(RIDER),work=(t,h0=9,h1=18)=>{const d=day(t),h=hm(t);return h<h0?at(d,h0):h>=h1?at(d+1,h0):t};
// one parcel for each place it comes from; how: pay | cod | later. Returns {ok, o:[..]} or {no:'why not'}
export function order(C,cart,how='pay',vou=false){const s=C.s,q=sum(C,cart,vou),t=C.now();if(!cart.length)return{no:'The cart is empty.'};if(how=='cod'&&cart.some(c=>GOODS[c.i].from=='lorry'))return{no:'The lorry men want no cash. Pay the big things first.'};const first=how=='later'?r2(q.all/3):how=='cod'?0:q.all;if(how=='later'&&(q.all<30||q.all>400))return{no:'Pay later is for RM 30 to RM 400.'};if(how=='later'&&s.later.length)return{no:'Finish the first three parts first.'};if(first>C.S.money)return{no:'Not enough money.'};
  const by={};for(const c of cart)(by[GOODS[c.i].from]??=[]).push({i:c.i,q:c.q,rm:rmOf(C,c.i).rm});const keys=Object.keys(by),out=[];let left=q.all;
  keys.forEach((k,n)=>{const it=by[k],v=it.reduce((a,x)=>a+x.rm*x.q,0),rm=n==keys.length-1?r2(left):r2(q.all*v/q.rm);left=r2(left-rm);const o={id:++s.n,k:'thing',it,rm,from:k,how,at:t,st:'new',t:work(t+60+rnd(s)*150,8,21),log:[],in:0,out:0,tries:0};s.cnt.o++;
    // one in twelve goes wrong in the packing room
    for(const x of it){if(k!='lorry'&&rnd(s)<1/12){const g=GOODS[x.i],L=WRONG.map((w,j)=>[w,j]).filter(([w])=>!w.if||w.if(g)),own=L.filter(([w])=>w.if);x.w=(own.length&&rnd(s)<.75?pick(s,own):pick(s,L))[1]}}
    log(C,o,'Order placed');s.o.unshift(o);out.push(o)});
  if(how=='pay')for(const o of out){pay(C,-o.rm,$c(["Pintu, order ",0],o.id));o.in=o.rm}
  if(how=='later'){const L={id:out[0].id,rm:q.all,part:first,left:2,paid:first,fee:0,os:out.map(o=>o.id),t:0};pay(C,-first,'Pay later, part 1 of 3');split(out,first);const d=day(t)%7,w=7-d;L.t=at(day(t)+(w<2?w+7:w),10);s.later.push(L)}
  s.cart=[];return{ok:1,o:out}}
// a part belongs to the parcels that are not paid yet, each by what it still costs
const owes=o=>r2(o.rm-(o.off||0)-o.in+o.out),split=(os,rm)=>{os=os.filter(o=>owes(o)>0);let l=rm;const all=os.reduce((a,o)=>a+owes(o),0);os.forEach((o,i)=>{const v=i==os.length-1?l:min(owes(o),r2(rm*owes(o)/all));l=r2(l-v);o.in=r2(o.in+v)})};
export function cancel(C,o){if(o.st!='new')return false;o.st='void';log(C,o,'Cancelled');refund(C,o,o.rm,$c(["Cancelled order ",0],o.id));end(C,o);return true}
// money back: first against the parts that are still to be paid, the rest in the hand
function refund(C,o,rm,why){rm=r2(min(rm,o.rm-o.out-(o.off||0)));const L=C.s.later.find(l=>l.os.includes(o.id));if(L){const owed=r2(L.rm-L.paid),c=min(owed,rm);L.rm=r2(L.rm-c);o.off=r2((o.off||0)+c);rm=r2(rm-c);const x=-owes(o);if(x>0&&c>0){const m=min(x,c);o.in=r2(o.in-m);split(L.os.map(i=>C.s.o.find(q=>q.id==i)).filter(q=>q&&q!==o),m)}if(L.rm<=L.paid+.001)C.s.later.splice(C.s.later.indexOf(L),1);else L.part=r2((L.rm-L.paid)/L.left)}const g=min(rm,r2(o.in-o.out));if(g>0){o.out=r2(o.out+g);pay(C,g,why)}}
function end(C,o){o.t=null;o.end=C.now();const dead=C.s.o.filter(x=>x.end&&!C.s.th.some(h=>h.o==x.id));for(const x of dead.slice(30))C.s.o.splice(C.s.o.indexOf(x),1)}
// ---------- groceries ----------
// list [{i,q}]. The money is taken at the order; what was not there comes back when it is packed
export function groc(C,list){list=list.filter(x=>x.q>0&&season(C,x.i));const s=C.s,t=C.now(),it=list.map(x=>({i:x.i,q:x.q,rm:price(C,x.i)})),rm=r2(it.reduce((a,x)=>a+x.rm*x.q,0)+5);if(!it.length)return{no:'The list is empty.'};if(rm>C.S.money)return{no:'Not enough money.'};if(s.o.some(o=>o.k=='food'&&!o.end&&['new','ask'].includes(o.st)))return{no:$c([0," is still packing the last one."],PICK.n)};
  const o={id:++s.n,k:'food',it,rm,from:'ipoh',how:'pay',at:t,st:'new',t:work(t+7+rnd(s)*9,8,20.3),log:[],in:rm,out:0,tries:0};s.cnt.o++;pay(C,-rm,PICK.at);log(C,o,$c(["List sent to ",0],PICK.n));s.o.unshift(o);s.last=list.map(x=>({i:x.i,q:x.q}));return{ok:1,o}}
const missing=(C,x)=>{const f=FOOD[x.i],h=hm(C.now());return rnd(C.s)<.05+(f.leaf?.10:0)+(h>17?.10:0)+(C.rain(C.now())>.2&&f.leaf?.12:0)};
function pickList(C,o){const s=C.s,gone=o.it.filter(x=>missing(C,x)),ask=gone.find(x=>FOOD[x.i].alt&&!o.it.some(y=>y.i==FOOD[x.i].alt));for(const x of gone)if(x!==ask)x.no=1;log(C,o,$c([0," is in the shop with your list"],PICK.n));
  if(!ask)return pack(C,o);ask.ask=1;o.st='ask';o.t=C.now()+35;const nm=i=>({n:FOOD[i].n.split(',')[0]}),a=nm(ask.i),b=nm(FOOD[ask.i].alt);tell(C,PICK.n,s.pk.no>1? $t`No ${low(a.n)} again. ${b.n}, can? You never answer, but I ask.`:pick(s,[ $t`No ${low(a.n)}. ${b.n} can?`, $t`${a.n} finished already. Got ${low(b.n)}, quite nice. Can?`, $t`Hello, your ${low(a.n)} looks tired. I take ${low(b.n)}?`]),{k:'pick',id:o.id,a:[['yes','Can.'],['no','No, leave it out.'],['best','You choose. You know better.']]})}
const low=n=>/^(Ikan|Tofu)/.test(n)?n:n[0].toLowerCase()+n.slice(1);
export function answer(C,id,a){const o=C.s.o.find(o=>o.id==id);if(!o||o.st!='ask')return false;const s=C.s,x=o.it.find(x=>x.ask),alt=FOOD[x.i].alt;if(a=='silent'){s.pk.no++;a=rnd(s)<.7?'yes':'no';tell(C,PICK.n,a=='yes'? $t`You are busy, so I decide. ${FOOD[alt].n}.`:`No answer, so I left it out. Money comes back.`)}else{s.pk.yes++;s.pk.no=0;if(a=='best'){s.pk.like=(s.pk.like||0)+1;a='yes'}tell(C,PICK.n,a=='yes'?pick(s,['Okay. I pick the good one, from the back.','Good. Same price.']):'Okay, out. Money comes back.')}
  delete x.ask;if(a=='yes'){x.was=x.i;x.i=alt;x.rm=min(x.rm,price(C,alt))}else x.no=1;const cost=r2(o.it.reduce((q,y)=>q+(y.no?0:y.rm*y.q),0)+5);pack(C,o,cost);return true}
function pack(C,o,cost=r2(o.it.reduce((q,y)=>q+(y.no?0:y.rm*y.q),0)+5)){const none=o.it.every(x=>x.no),back=none?o.rm:r2(o.rm-cost);o.it=o.it.filter(x=>!x.no);if(back>0){refund(C,o,back,$c([0,", not in the shop"],PICK.at))}if(none){o.st='void';log(C,o,'Nothing on the list was there');tell(C,PICK.n,'Nothing left of your list today. All the money comes back. Come and see Pasar Besar, honest.');return end(C,o)}
  o.st='out';o.rider=pick(C.s,RID);o.t=late(C,o,C.now()+20+rnd(C.s)*40);log(C,o,$c(["Packed. ",0," has the bags"],RIDER[o.rider].n))}
// rain makes riders late
function late(C,o,t){const r=C.rain(t);if(r>.12&&!o.wet){o.wet=1;const w=round(15+45*r*rnd(C.s)+10*r);o.late=w;return t+w}return t}
// ---------- the way of a parcel ----------
export function next(C,o){const s=C.s,t=C.now();
  if(o.k=='food'&&o.st=='new')return pickList(C,o);if(o.st=='ask')return answer(C,o.id,'silent');
  if(o.k=='trick'&&o.st=='new'){o.st='out';o.rider=pick(s,RID);o.t=late(C,o,t+30);return}
  if(o.st=='new'){const g=o.it[0];log(C,o,$c(["Packed by ",0],GOODS[g.i]?.by||'the seller'));if(o.from=='lorry'&&C.lorry){const no=C.lorry(o);o.st='done';o.end=t;return log(C,o,$c(["On the lorry, No. ",0,". Two men and one question: where, boss?"],no))}o.st='way';const d=day(t),h=hm(t);if(o.from=='ipoh'||o.from=='lorry')o.t=h<14?t+60:at(d+1,7.5);else if(o.from=='kl')o.t=at(d+1+(rnd(s)<.25),5+rnd(s)*2);else o.t=at(d+4+floor(rnd(s)*2),5+rnd(s)*2);return}
  if(o.st=='way'){if(o.from!='ipoh'&&o.from!='lorry'&&!o.lost&&rnd(s)<.03){o.lost=1;log(C,o,pick(s,['Arrived in Kuching. Nobody knows why','Arrived in Johor Bahru. It wanted to see the sea']));o.t=t+2*D;return}log(C,o,'Arrived at the Ipoh hub');o.st='hub';const d=day(t),h=hm(t);o.t=h<14?max(t+45,at(d,9)):at(d+1,9);return}
  if(o.st=='hub'){o.st='out';o.rider??=pick(s,RID);const d=day(t);let q=max(t+25,at(d,10)+rnd(s)*7*60);if(hm(q)>18.5||day(q)>d)q=at(d,18)+rnd(s)*25;if(q<=t)q=t+20;o.t=late(C,o,q);log(C,o,$c(["On the motorcycle with ",0],RIDER[o.rider].n));C.look?.(o);return}
  if(o.st=='out'){const r=C.rain(t);if(r>.12&&!o.wet){o.t=late(C,o,t);return}if(C.live?.(o)){o.st='door';o.t=t+45;return}return arrive(C,o,C.home(t)?'hand':'gone')}
  if(o.st=='door')return arrive(C,o,C.home(t)?'hand':'gone'); // nobody finished the scene in the street: closed page, or the player went away
  if(o.st=='pot'){o.st='aunty';o.t=null;log(C,o,$c([0," took it in"],AUNTY.n));tell(C,AUNTY.n,'Your box is outside two days already. I took it in. It rattles.');return}
  if(o.st=='back'){// the rider fetches a parcel that goes home
    log(C,o,$c(["Collected by ",0],RIDER[o.rider].n));o.st='ret';o.t=t+D+rnd(s)*D;return}
  if(o.st=='ret'){const rm=o.ret.rm;refund(C,o,rm,$c(["Sent back, order ",0],o.id));log(C,o,'Money back');tell(C,'Pintu',`Your parcel is back with the shop. Refund done.`);s.cnt.ref++;delete o.ret;o.st='done';return end(C,o)}
  o.t=null}
// what happens at the door. how: hand | gone (nobody opens) | pot | aunty | refuse
export function arrive(C,o,how){const s=C.s,t=C.now(),R=RIDER[o.rider],m=s.rid[o.rider]??={n:0,kind:0};if(!['out','door'].includes(o.st))return null;m.n++;
  if(o.how=='cod'&&o.k!='trick'||o.k=='trick'){if(how=='hand'&&C.S.money<o.rm)how='gone';
    if(o.k=='trick'){if(how=='refuse'||how=='gone'){o.st='void';log(C,o,how=='gone'?'Nobody home. Back to the sender':'Refused at the door');end(C,o);return'void'}if(how=='hand'&&!o.live){o.st='void';log(C,o,'Refused at the door');end(C,o);return'void'}}
    else if(how!='hand'){o.tries++;if(o.tries>=3||how=='refuse'){o.st='void';log(C,o,'Not paid. Back to the shop');tell(C,'Pintu', $t`Order ${o.id} went back to the shop. You pay nothing.`);end(C,o);return'void'}o.st='out';o.t=late(C,Object.assign(o,{wet:0}),at(day(t)+1,10+rnd(s)*7));log(C,o,$c(["Nobody paid. ",0," comes again tomorrow"],R.n));return'again'}
    else{pay(C,-o.rm,o.k=='trick'?'Cash to the rider':'Pintu, cash at the door',o.k=='trick'?'lost':'in');o.in=o.rm}}
  if(how=='gone')how=o.k=='food'||rnd(s)<.45?'aunty':'pot';
  if(how=='hand'){o.st='here';o.t=null;o.got=t;log(C,o,$c(["In your hands, from ",0],R.n))}
  else if(how=='pot'){o.st='pot';o.t=t+2*D;o.damp=C.rain(t)>.15?1:0;log(C,o,$c(["Behind the flower pot",0],o.damp?'. It rains':''));tell(C,R.n,pick(s,['Nobody home. I put it behind the flower pot. See picture.','Behind the flower pot, ya. Next to the snail.']),{k:'photo',id:o.id})}
  else{o.st='aunty';o.t=null;log(C,o,$c([0," next door has it"],AUNTY.n));tell(C,AUNTY.n,o.k=='food'?pick(s,['Your groceries came. I put your milk in my fridge. I moved my sambal for you.','Your food is with me. The cold things are cold. The bread I did not squeeze.']):pick(s,['The parcel boy gave me your box. Quite heavy. What is it?','I have your parcel. I did not shake it. Only a little.']),{k:'photo',id:o.id})}
  if(o.k!='food'&&o.wet&&how!='hand')o.damp=1;return o.st}
export const cold=(C,o)=>o.st!='pot';
// take it from the pot, from Aunty or from the rider: it is inside now
export function fetch(C,o){if(!['pot','aunty','here'].includes(o.st))return false;if(o.st!='here'){o.got=C.now();log(C,o,'Why you’re coming home')}o.st='here';o.t=null;return true}
// open a parcel: the things in it are now yours. Returns what lies on the table: [{i,w?}]
export function open(C,o){if(o.st!='here')return[];const s=C.s,L=[];if(o.k=='trick'){o.st='done';end(C,o);return[{i:'trick',o:o.id}]}
  if(o.k=='food'){const warm=max(.25,1-max(0,C.now()-(o.got??C.now())-60)/900);for(const x of o.it)L.push(...stock(C,x.i,x.q,x.rm,FOOD[x.i].cold?warm:1));o.st='done';s.cnt.done++;end(C,o);return L}
  for(const x of o.it)for(let q=0;q<x.q;q++){const h={id:++s.n,i:x.i,o:o.id,rm:x.rm,d:C.now(),...(x.w!=null&&{w:x.w})};s.th.push(h);L.push(h);if(x.w!=null)s.cnt.wrong++}
  if(o.gift)for(const h of L)h.gift=o.gift;o.st='done';s.cnt.done++;o.opened=C.now();end(C,o);return L}
export const left=(C,o)=>o.opened==null?0:max(0,ceil((o.opened+7*D-C.now())/D));
// send a thing back: it goes into a box, the rider fetches it tomorrow, the money comes two days later
export function sendBack(C,h){const s=C.s,o=s.o.find(o=>o.id==h.o);if(!o||h.gift||!left(C,o)||o.ret||!s.th.includes(h)||h.sell)return false;const all=o.it.reduce((a,x)=>a+x.rm*x.q,0),part=r2(h.rm/all*(o.rm-0));s.th.splice(s.th.indexOf(h),1);const own=h.w!=null&&o.it.length==1&&o.it[0].q==1;o.ret={i:h.i,w:h.w,rm:own?o.rm:min(part,h.rm)};o.st='back';o.rider??=pick(s,RID);o.end=null;o.t=at(day(C.now())+1,10+rnd(s)*6);log(C,o,$c(["Going back. ",0," fetches it tomorrow"],RIDER[o.rider].n));return true}
export function bin(C,h){const i=C.s.th.indexOf(h);if(i<0||h.sell)return false;C.s.th.splice(i,1);return true}
// ---------- the fridge ----------
export function stock(C,i,q,rm=0,k=1){const f=FOOD[i],t=C.now(),L=[];for(let n=0;n<q;n++){const e={id:++C.s.n,i,k:f.k||1,d:t,x:t+round(f.d*D*(typeof k=='number'?k:1))};C.s.fr.push(e);L.push(e)}return L}
// 0 fresh .. 1 at the date .. more: too old
export const age=(C,e)=>(C.now()-e.d)/(e.x-e.d);
export const state=(C,e)=>{const a=age(C,e);return a<.6?'fresh':a<1?'soon':a<1.5?'old':'gone'};
export const smell=C=>C.s.fr.some(e=>e.i=='durian')?'durian':C.s.fr.some(e=>FOOD[e.i].cold&&state(C,e)=='gone')?'bad':'';
export function use(C,e,n=1){e.k-=n;if(e.k<=0){const i=C.s.fr.indexOf(e);if(i>=0)C.s.fr.splice(i,1)}}
export const toss=(C,e)=>{const i=C.s.fr.indexOf(e);if(i>=0)C.s.fr.splice(i,1)};
const best=(C,k)=>k.split('|').flatMap(i=>C.s.fr.filter(e=>e.i==i)).sort((a,b)=>age(C,b)-age(C,a)).find(e=>state(C,e)!='gone');
export function dishes(C){return Object.entries(DISH).map(([id,d])=>{const have=d.need.map(k=>best(C,k)),no=d.need.filter((k,i)=>!have[i]);return{id,d,no,have:have.filter(Boolean),plus:d.plus.map(k=>best(C,k)).filter(Boolean)}}).sort((a,b)=>a.no.length-b.no.length)}
// takes the food out of the fridge; q = how well it was done 0..1. Returns the plate
export function cook(C,q,score){const all=[...q.have,...q.plus.slice(0,2)],old=all.filter(e=>state(C,e)=='old').length;for(const e of all)use(C,e);const k=.65+.35*score+.05*min(2,q.plus.length),fx=q.d.fx.map(v=>round(v*k));if(old)fx[2]-=4*old;return{id:q.id,n:q.d.n,with:q.plus.slice(0,2).map(e=>e.i),q:score,old,fx:{hunger:fx[0],energy:fx[1],mood:fx[2]},d:C.now()}}
// ---------- pay later ----------
function part(C,L){const s=C.s,t=C.now(),n=4-L.left,rm=L.left==1?r2(L.rm-L.paid):L.part,O=L.os.map(i=>s.o.find(o=>o.id==i)).filter(Boolean);
  if(C.S.money<rm){if(L.fee<20){L.fee+=5;L.due=r2((L.due||0)+5)}tell(C,'Pintu Later',L.fee<6? $t`Part ${n} of 3, ${rmT(rm)}, did not go through. A small fee of RM 5 is added. No worries!`:L.fee<20? $t`Second reminder. ${rmT(rm)} and RM ${L.due} in fees. We did say friendly.`: $t`${rmT(rm)} and RM ${L.due} in fees. We will write every day now.`);L.t=t+D;return}
  pay(C,-rm, $t`Pay later, part ${n} of 3`);L.paid=r2(L.paid+rm);if(O.length)split(O,rm);if(L.due&&C.S.money>=L.due){pay(C,-L.due,'Pay later, late fees','fee');L.due=0}L.left--;if(L.left<=0){s.later.splice(s.later.indexOf(L),1);tell(C,'Pintu Later','All three parts are paid. You are a star. Your limit is now RM 800!')}else{tell(C,'Pintu Later', $t`Part ${n} of 3 is paid, ${rmT(rm)}. Rent is tomorrow, we know. Good luck!`);L.t=t+7*D}}
export const rmT=v=>$c(["RM ",0],v%1?v.toFixed(2):v);
// ---------- selling ----------
const BUY=[{k:'student',n:.62,step:.04,say:['Hi, {rm} can? I am a student.','I cycle there. Can less a bit?'],p:.8},{k:'fair',n:.85,step:.05,say:['Interested. {rm}, I come today.','Is it as in the picture? {rm} okay?'],p:.95},{k:'low',n:.35,step:.12,say:['last price','{rm} last price','bro {rm}, now, cash'],p:.6},{k:'ask',n:.7,step:0,say:['Hi. Is it still there?'],p:0}];
const ASKS=['What colour is it?','Is the colour the same in the evening?','How heavy?','Did anybody famous use it?','Do you have it in green?','What is the box size, if there was a box?','Is it made of wood? My mother asks.','Can you send me a picture from below?','And from the side?','What is your sign?','Does it fit in a small car?','Okay. And what is it?','Would you deliver to Penang?','I will think about it.'];
export function sell(C,h,ask,img){if(h.sell||!C.s.th.includes(h))return null;const x={id:++C.s.n,th:h.id,i:h.i,w:h.w,ask,at:C.now(),st:'on',t:C.now()+15+rnd(C.s)*60,b:null,n:0};h.sell=x.id;C.s.sell.push(x);return x}
export function unsell(C,x){const h=C.s.th.find(h=>h.id==x.th);if(h)delete h.sell;C.s.sell.splice(C.s.sell.indexOf(x),1)}
const worth=x=>{const g=GOODS[x.i],w=WRONG[x.w];return w?({mini:.35,big:.9}[w.k]??.2)*g.rm:g.rm*.6};
function bid(C,x){const s=C.s,t=C.now();if(x.st=='meet'){const h=C.live?.(x);if(h){x.t=t+30;return}x.miss=(x.miss||0)+1;x.st='on';x.b=null;x.t=t+90;tell(C,x.who||'Buyer','I waited at the petrol station. I bought a bun and went home.');return}
  if(x.st=='talk'){x.st='on';x.b=null;x.t=t+60+rnd(s)*200;return}
  if(hm(t)>22||hm(t)<8){x.t=at(day(t)+(hm(t)>22?1:0),8.5)+rnd(s)*90;return}
  const B=x.n>4&&x.ask<worth(x)*1.6?BUY[1]:pick(s,BUY),v=worth(x),top=r2(min(x.ask,v*(B.n+.35+rnd(s)*.3)));x.n++;x.st='talk';x.b={k:B.k,top,now:max(1,round(min(x.ask,top)*(B.k=='low'?.45:.72))),r:0,q:0};x.t=t+240;C.who?.(x);tell(C,x.who||'Buyer',$r(pick(s,B.say),'replace','{rm}',rmT(x.b.now)),askSell(x))}
const askSell=x=>({k:'sell',id:x.id,a:x.b.k=='ask'?[['ans','Answer him.'],['end','I have to go.']]:[['ok', $t`${rmT(x.b.now)}, okay.`],['up', $t`${rmT(max(x.b.now+1,round((x.b.now+x.ask)/2)))}, and it is yours.`],['firm', $t`${rmT(x.ask)}. Last price.`],['end','No, thank you.']]});
export function haggle(C,id,a){const s=C.s,x=s.sell.find(x=>x.id==id);if(!x||x.st!='talk')return false;const b=x.b,who=x.who||'Buyer',ans=(t,k)=>tell(C,who,t,k&&askSell(x));if(a=='end'){x.st='on';x.b=null;x.t=C.now()+60+rnd(s)*200;ans('Ok');return true}
  if(b.k=='ask'){ans(ASKS[min(b.q++,ASKS.length-1)],b.q<ASKS.length);if(b.q>=ASKS.length){x.st='on';x.b=null;x.t=C.now()+90}return true}
  const deal=rm=>{x.st='meet';x.rm=rm;const t=C.now(),h=hm(t);x.meet=h<18.5?t+50:at(day(t)+1,10.5);x.t=x.meet+75;ans( $t`Deal. ${rmT(rm)}. Petrol station near your place, ${h<18.5?'in an hour':'tomorrow, half past ten'}?`)};
  if(a=='ok')deal(b.now);else{const w=a=='firm'?x.ask:max(b.now+1,round((b.now+x.ask)/2));b.r++;if(w<=b.top||a=='firm'&&rnd(s)<.12)deal(w);else if(b.r>2){x.st='on';x.b=null;x.t=C.now()+60+rnd(s)*150;ans(pick(s,['Too much. My cousin has one.','Then never mind. Good luck, ya.','Seen.']))}else{b.now=max(b.now,round(b.now+(b.top-b.now)*.55));ans(pick(s,[ $t`Aiyo. ${rmT(b.now)}?`, $t`${rmT(b.now)}, and I bring my own bag.`, $t`My budget is ${rmT(b.now)}. Really.`]),1)}}return true}
export function sold(C,x){const h=C.s.th.find(h=>h.id==x.th);if(!h||x.st!='meet')return false;C.s.th.splice(C.s.th.indexOf(h),1);C.s.sell.splice(C.s.sell.indexOf(x),1);pay(C,x.rm,$c(["Sold: ",0],GOODS[h.i].n.split(',')[0]),'sold');return true}
// ---------- tricks: people who want your money ----------
function trick(C){const s=C.s,q=s.sc,t=C.now();if(!q.next){q.next=at(day(t)+3,11+rnd(s)*6);return}if(t<q.next||q.on)return;const L=['link','cod','voice'].filter(k=>!q.seen[k]);const k=(L.length?L:['link','cod','voice'])[floor(rnd(s)*(L.length||3))];q.seen[k]=(q.seen[k]||0)+1;q.next=at(day(t)+4+floor(rnd(s)*4),10+rnd(s)*8);
  if(k=='cod'){const nm=wrongName(C.S.name||'Friend');s.o.unshift({id:++s.n,k:'trick',it:[],rm:pick(s,[39,45,59]),from:'far',how:'cod',at:t,st:'new',t:work(t+20,10,17),log:[[t,$c(["Cash on delivery, for ",0],nm)]],nm,in:0,out:0,tries:0});return}
  q.on={k,at:t};if(k=='link')tell(C,'P0S PARCEL',`Dear customer, your parcel is HOLD. Pay RM 2.50 in 30 minutes or it is destroyed: pintu-parcel.pay-fast.tp`,{k:'link',id:0,a:[['pay','Open the link and pay RM 2.50'],['no','Delete it'],['ask','Look at my orders first']]});else tell(C,'Unknown number','A voice on the phone: “This is the court. There is a case against you. Do not tell anybody. Move your money to a safe account in ten minutes.”',{k:'voice',id:0,a:[['pay','Move the money, RM 150'],['no','Hang up'],['ask','“Which court? What is my name?”']]})}
const wrongName=n=>n.length>3?n.slice(0,2)+n[3]+n[2]+n.slice(4):n+'a';
export function trickAnswer(C,a){const q=C.s.sc,e=q.on,t=C.now();if(!e)return false;const s=C.s;q.on=null;
  if(a=='pay'){if(e.k=='link'){const v=min(2.5,C.S.money);if(v>0){pay(C,-v,'pay-fast.tp','lost')}q.got=v;q.drain=[60,90,120].map((rm,i)=>({at:t+40+i*70,rm}));tell(C,'P0S PARCEL','Thank you dear. Parcel is coming soon. Soon.')}else{const v=r2(min(150,max(0,C.S.money)));pay(C,-v,'“Safe account”','lost');q.got=v;q.late=t+120;tell(C,'Unknown number','“Good. Tell nobody.” The line goes quiet. Somebody in the back was laughing.')}q.can=1}
  else if(a=='ask'){tell(C,e.k=='link'?'Pintu':'Unknown number',e.k=='link'?(s.o.some(o=>!o.end)?'Your orders are all moving. None is on hold.':'You have no parcel on the way. So what is on hold?'):'“Your name is... Customer.” Then a click.')}
  else tell(C,e.k=='link'?'Pintu':'Unknown number',e.k=='link'?'Deleted. No parcel of yours was hurt.':'You hang up. They do not call again. A real court writes a letter.');return true}
// the card is stopped; what they already have comes back in part, if you were quick
export function stopCard(C){const q=C.s.sc;if(!q.can)return null;const n=q.drain.length,quick=q.late?C.now()<q.late:n==3;q.drain=[];q.can=0;const back=r2((q.got||0)*(quick?1:.4));q.back={at:C.now()+2*D,rm:back};q.got=0;q.late=0;tell(C,'Your bank',quick? $t`Card stopped, in time. ${rmT(back)} comes back in two days.`: $t`Card stopped. We try to get something back. ${rmT(back)}, in two days.`);return back}
// a trick parcel was paid at the door: the app can still ask for the money
export function report(C,o){if(o.k!='trick'||!o.in||o.rep||C.now()>o.at+4*D)return false;o.rep=1;C.s.sc.back2={at:C.now()+D,rm:o.rm};tell(C,'Pintu','Thank you. We did not send this. We stop the sender and pay you back tomorrow.');return true}
// ---------- gifts ----------
export function gift(C,i,from,by='ipoh'){const s=C.s,t=C.now(),o={id:++s.n,k:'thing',it:[{i,q:1,rm:GOODS[i].rm}],rm:0,from:by,how:'pay',at:t,st:'hub',t:t+10,log:[[t,$c(["From ",0],from)]],in:0,out:0,tries:0,gift:from};s.cnt.o++;s.o.unshift(o);return o}
// ---------- the clock ----------
const list=C=>{const s=C.s,L=[];for(const o of s.o)if(o.t!=null)L.push([o.t,()=>next(C,o)]);for(const l of s.later)L.push([l.t,()=>part(C,l)]);for(const x of s.sell)if(x.t!=null)L.push([x.t,()=>bid(C,x)]);const q=s.sc;for(const d of q.drain)L.push([d.at,()=>{q.drain.splice(q.drain.indexOf(d),1);const v=r2(min(d.rm,max(0,C.S.money)));if(v){pay(C,-v,'pay-fast.tp','lost');q.got=r2((q.got||0)+v)}tell(C,'Your bank', $t`${rmT(v)} was paid to pay-fast.tp. Was this you?`,{k:'stop',id:0,a:[['stop','No! Stop the card.']]})}]);
  for(const k of['back','back2'])if(q[k])L.push([q[k].at,()=>{const b=q[k];q[k]=null;if(b.rm){pay(C,b.rm,k=='back'?'Your bank, money back':'Pintu, money back','back')}}]);if(q.on)L.push([q.on.at+600,()=>{q.on=null}]);return L};
// runs everything that is due, in the order of time; the clock of C stands at the moment of each event
export function step(C,to){let n=0;const now0=C.now;try{for(;n<4000;n++){const L=list(C);let b=null;for(const e of L)if(e[0]<=to&&(!b||e[0]<b[0]))b=e;if(!b)break;const at=b[0];C.now=()=>at;b[1]()}}finally{C.now=now0}if(C.tricks!==false)trick(C);return n}
// how many ringgit are missing: 0 when every sen can be explained
export const books=(s,start,money)=>r2(start-s.led.in-s.led.fee-s.led.lost+s.led.back+s.led.sold-money);
