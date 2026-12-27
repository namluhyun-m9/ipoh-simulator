// Rent, bills, bank, payday, a loan: the rules, without pictures. It knows no page and no 3D, so a month of twelve lives can be played in node (S/tools/phonelife/bills.mjs).
// C = {S,s,day(),h(),money(rm,why,class),tell(who,text,answers),rel(id)}. Money is changed only through C.money. Prices and where they come from: S/r4/bills.md.
import {cal,DAYS,MONTHS} from '../calendar.js';
const {floor,ceil,round,min,max}=Math;export const r2=v=>round(v*100)/100,rm=v=>$c(["RM ",0],v%1?v.toFixed(2):v);
export const RENT=75,FOUR=290,PLAN=35,SWEEP=15,KEEP=20,FRIENDS=['wei','aisyah','devan'];
const h1=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)},rnd=s=>(s.r=s.r*48271%2147483647)/2147483647;
export const wd=d=>(d-1)%7,dn=d=>DAYS[wd(d)],date=d=>{const c=cal(d);return $t`${c.d} ${MONTHS[c.m-1]}`};
export const fresh=(seed,day)=>({v:1,r:max(1,seed%2147483646|0),day,skip:day-1,acc:0,rent:{owe:0,pre:0,on:0,seen:0,br:0,word:0,n:0,sw:0,care:0,met:0},pap:[],n:0,door:[],use:{k:0,m:0,h:0},cut:0,loan:null,lent:null,ask:0,off:-9,meet:null,poor:0,gran:-99,wage:{n:0,rm:0,fr:0,k:0},slip:null,wk:{},was:null,steven:0,view:0});
const note=(s,c,v)=>{s.wk[c]=r2((s.wk[c]||0)+v)};export const spent=(C,c,v)=>note(C.s,c,v);
export const lived=s=>s.day-s.skip,weeks=s=>s.rent.owe>0?max(1,ceil(s.rent.owe/RENT-1e-6)-(s.rent.two?1:0)):0,has=C=>C.S.money+C.s.acc;
// ---------- what a paper asks for ----------
// electricity since July 2025: energy 27.03 + capacity 4.55 + network 12.85 sen; up to 200 kWh 25 sen come off again; no fixed charge under 600 kWh. Water in Perak since May 2024: 75 sen, 40 sen back on the first ten, never less than RM 3.50
export const power=k=>r2(max(3,k*(k<=200?.1943:.1993))),water=m=>r2(max(3.5,m*.75-min(m,10)*.4));
export const FIRM={power:'Elektrik Kinta',water:'Air Kinta',phone:'Jimat Mobile',owe:'Written down'};
function paper(C,k,o={}){const s=C.s,d=s.day,p={id:++s.n,k,day:d,due:d+7+(wd(d)==6),rm:0,late:0,...o};s.pap.push(p);if(k!='owe')s.door.push({k:'pap',id:p.id});while(s.pap.length>14){const i=s.pap.findIndex(p=>p.paid);if(i<0)break;s.pap.splice(i,1)}return p}
export const open=s=>s.pap.filter(p=>!p.paid);
export function pay(C,id,from='hand',part){const s=C.s,p=s.pap.find(p=>p.id==id&&!p.paid);if(!p)return{no:'That one is paid.'};const v=r2(min(p.rm,part||p.rm));if(from=='bank'){if(s.acc<v)return{no:'Not enough in the bank.'};s.acc=r2(s.acc-v);note(s,'paper',v)}else{if(C.S.money<v)return{no:'Not enough in your pocket.'};C.money(-v,p.n||FIRM[p.k],'paper')}
  p.rm=r2(p.rm-v);if(p.rm<=0){p.paid=s.day;p.sum=v;if(p.k=='power'&&!p.steven&&s.cut&&!open(s).some(q=>q.k=='power'&&!q.steven&&q.late>1))s.back=C.now()+120;if(p.steven)s.steven=1}return{ok:1,rm:v,p}}
// how often somebody opens the hand for nothing, and how many people of the town lend before the town talks about it (js/more/phone.js, js/more/talk_mind.js)
export const HAND={days:14,debts:2};
// one day of the calendar that goes by: the more there is, the more goes. RM 42 a day beside rent and papers is what the EPF guide counts for one person in Ipoh; with little you live on RM 11
export const passed=(m,pay,help)=>max(min(m,40),round(m+pay-(help?3:11+31*max(0,min(1,(m-100)/1400)))));
// ---------- a new day ----------
// the days the player lets go by: he comes, gets his envelope and goes, the papers are paid on the way, as long as there is money. If not, every date waits
function move(s,x){const q=s.rent;for(const p of s.pap)if(!p.paid)p.due+=x;if(q.on)q.on+=x;if(q.word)q.word+=x;if(s.loan)s.loan.day+=x;if(s.lent)s.lent.on+=x;s.off+=x;s.gran+=x}
function pass(C,d,j){const s=C.s,q=s.rent;s.day=d;s.skip+=j;move(s,j);if(s.cut)s.cut=s.back=0;s.wage.n=s.wage.rm=0;if(wd(d)==0){s.was=s.wk;s.wk={};if(q.pre>0)q.pre--;else if(C.S.money>=RENT+60)C.money(-RENT,'Uncle Quah, rent','rent')}for(const p of open(s))if(p.k!='owe'&&!p.steven&&C.S.money>=p.rm+60){pay(C,p.id);s.door=s.door.filter(x=>x.id!=p.id)}}
// somebody else pays and writes it to the rent: nobody sits in the dark for want of money
const quah=(C,p,t)=>{const s=C.s;s.rent.owe=r2(s.rent.owe+p.rm);if(!s.rent.on)s.rent.on=s.day+1;p.paid=s.day;p.sum=0;s.cut=s.back=0;s.door=s.door.filter(x=>x.id!=p.id);C.tell('Uncle Quah',t)};
export function newDay(C){const s=C.s,d=C.day(),j=d-s.day;if(j<=0)return;if(C.film?.())return pass(C,d,j);const S=C.S,q=s.rent;
  // days that go by in a story cost nothing: every date moves along
  if(j>1){const x=j-1;s.skip+=x;move(s,x);s.wage.n=s.wage.rm=0}
  s.day=d;const L=lived(s),w=wd(d);s.use.k+=s.cut?0:.9+(s.use.h?1.1:0);s.use.m+=s.use.h?.17:.04;s.use.h=0;
  // rent: Monday, by the week
  if(w==0&&L>1&&j==1){if(q.pre>0)q.pre--;else if(q.two==1)q.two=2;else if(q.owe<RENT*4){q.owe=r2(q.owe+RENT*(q.two?2:1));if(q.two)q.two=1}else q.care=1;if(q.owe>0){if(q.word>d)q.word=0;q.on=d}}
  if(q.owe<=0){q.on=q.word=0;q.care=0}else if(q.on&&q.on<d&&q.seen<q.on){s.door=s.door.filter(o=>o.k!='note');s.door.push({k:'note',d:q.on,w:weeks(s)});q.seen=q.on;q.on=d+3}
  else if(!q.on)q.on=d;
  // papers, every 28 days: the first one is not yours
  if(L==3)paper(C,'power',{rm:power(231),kwh:231,steven:1,due:d+9});const m=(L-1)%28;
  // one word a week, on Sunday, for everything that comes: the rent of tomorrow and the papers of the next days
  if(w==6&&L>2){const P=open(s).filter(p=>p.k!='owe'&&!p.steven&&p.due>=d&&p.due<=d+7).map(p=> $t`${{power:'the light',phone:'the phone',water:'the water'}[p.k]}, ${rm(p.rm)}, until ${dn(p.due)}`),t=!q.pre&&q.two!=1&&!q.care;q.said=(q.said||0)+1;if(t||P.length)C.tell('Uncle Quah',(t?['Tomorrow is Monday. I only say it so that we both know.','Monday tomorrow. I bring the receipt book, you bring the rest.','It is Sunday. After Sunday comes what comes.'][q.said%3]:'Tomorrow I don’t come. Sleep.')+(P.length? $t` Also ${P.join('; ')}.`:''))}
  if(m==4){const o=open(s).find(p=>p.k=='phone');if(o){o.rm=min(PLAN*2,o.rm+PLAN);o.due=d+7+(w==6)}else paper(C,'phone',{rm:PLAN})};if(m==9){const k=round(s.use.k);s.use.k=0;paper(C,'power',{rm:power(k),kwh:k})}if(m==16){const k=max(1,round(s.use.m));s.use.m=0;paper(C,'water',{rm:water(k),m3:k})}
  for(const p of open(s)){const x=d-p.due;if(p.k=='owe')continue;if(p.steven){if(x==1)C.tell('Elektrik Kinta', $t`Dear STEVEN TAN. ${rm(p.rm)} is still open. We miss you.`);continue}
    if(p.k=='power'){if(x==1){p.late=1;s.door.push({k:'pink',id:p.id})}else if(x>=5){if(!s.cut&&has(C)>=p.rm+40){p.late=2;s.cut=1;s.back=0;C.tell(FIRM.power, $t`Your light is off tonight. It comes back about two hours after ${rm(p.rm)} does.`)}else quah(C,p,s.cut? $t`I paid your light, ${rm(p.rm)}. Candles cost more, and they fall over. It is on your paper.`: $t`I paid your light, ${rm(p.rm)}. No hurry. It is on your paper.`)}}
    else if(p.k=='phone'){if(x==6)C.tell(FIRM.phone, $t`${rm(p.rm)} is still open. We cut nobody off. We only sigh.`)}
    else if(x==1||x==14)C.tell(FIRM.water,x==1? $t`${rm(p.rm)} is still open.`: $t`We have now spent RM 4.20 in stamps to ask you for ${rm(p.rm)}.`)}
  // a friend's money
  const l=s.loan;if(l&&!l.meet){const x=d-l.day,F=SAY[l.id];if(x==8&&l.st<1){l.st=1;C.tell(l.id,F.quiet)}else if(x==11&&l.st<2){l.st=2;C.rel(l.id,-2)}else if(x==15&&l.st<3){l.st=3;C.rel(l.id,-3);C.tell(l.id,F.ask)}else if(x==23&&l.st<4){l.st=4;C.rel(l.id,-4);C.tell(l.id,F.end)}}
  const e=s.lent;if(e&&d>=e.on){if(!e.st&&rnd(s)<.4){e.st=1;e.on=d+2;C.tell('devan','Boss is paying on Sunday, he says. He said it with his hand on his heart, so maybe Monday.')}else{s.lent=null;s.door.push({k:'env',rm:e.rm-10,food:1});C.tell('devan', $t`I hung ${rm(e.rm-10)} on your door, and ten ringgit of nasi lemak. Correct change, bro.`)}}
  // nobody in this town goes hungry quietly
  s.poor=has(C)<12?s.poor+1:0;if(s.poor&&d-s.gran>8){s.gran=d;s.door.push({k:'tif'});C.tell('gran','I hung something on your door. Eat before the ants do.')}
  else if(d-s.gran==3&&s.tif){s.tif=0;C.tell('gran','The rice. Did it taste of anything?',[{t:'“Of paper.”',r:'It was old rice. Eat.'},{t:'“Of sambal.”',r:'Good. Then you did not look properly.'},{t:'“I’ll pay you back.”',r:'With what? Come on Sunday and wash the cups.',fx:{gran:3}}])}
  offer(C);
  if(!s.lent&&!s.loan&&S.money>260&&L>6&&d-s.ask>23&&C.friend('devan')>=8){s.ask=d;s.askRm=60;const f=d+((4-w+7)%7||7);C.tell('devan', $t`Bro. RM 60 until ${dn(f)}? The van needs a thing. Don’t ask which thing, I also don’t know.`,[{t:'“Come and get it. RM 60.”',k:'lend',r:'You are a pillar of this community.'},{t:'“This week I can’t.”',r:'Respect. Then I ask the van to wait.'}])}
  if(w==0){s.was=s.wk;s.wk={}}
}
// ---------- rent ----------
export const HOURS=[[6.3,9.7],[18.2,21.6]];export const calls=C=>{const q=C.s.rent,h=C.h();return q.owe>0&&q.on>0&&q.on<=C.s.day&&q.seen<C.s.day&&HOURS.some(([a,b])=>h>=a&&h<b)};
export function rent(C,v){const s=C.s,q=s.rent;v=r2(min(v,q.owe,C.S.money));if(v<=0)return{no:'Nothing to give.'};C.money(-v,'Uncle Quah, rent','rent');q.owe=r2(q.owe-v);q.n++;q.word=0;q.seen=s.day;if(q.owe<=0){q.on=0;q.ok=q.br?0:(q.ok||0)+1;if(q.ok==3&&!q.two)q.two=1,q.told=1;q.br=0;q.care=0}else q.on=s.day+4;return{ok:1,rm:v,left:q.owe,no:0,n:q.n}}
export const canFour=C=>C.s.rent.owe<=RENT*(C.s.rent.two?2:1)&&C.S.money>=FOUR&&!C.s.rent.pre;
export function four(C){const q=C.s.rent;if(!canFour(C))return{no:'Not now.'};const had=q.owe/RENT;C.money(-FOUR,'Uncle Quah, four weeks','rent');q.pre=4-ceil(had-1e-6);q.owe=0;if(q.two)q.two=2;q.on=q.word=q.br=0;q.seen=C.s.day;q.n++;return{ok:1,rm:FOUR,left:0,n:q.n}}
// a day is named; when it passes without money he remembers it
export function promise(C,n){const s=C.s,q=s.rent,old=q.word&&q.word<=s.day;if(old){q.br++;q.two=q.ok=0}q.seen=s.day;const d=s.day+(n||((4-wd(s.day)+7)%7||7));q.word=q.on=d;return{br:q.br,on:d}}
export const canSweep=C=>C.s.rent.owe>0&&C.s.rent.sw!=C.s.day;
export function sweep(C){const q=C.s.rent;if(!canSweep(C))return 0;q.sw=C.s.day;const v=min(q.owe,q.care?KEEP:SWEEP);q.owe=r2(q.owe-v);if(q.owe<=0){q.on=q.word=q.br=q.care=0}return v}
// ---------- work and the bank ----------
export function shift(C,v){const g=C.s.wage;g.n++;g.rm=r2(g.rm+v);note(C.s,'earn',v)}
// Friday from five o'clock: what the boss pays for coming every day goes to the bank, with a slip
export function friday(C,boss){const s=C.s,g=s.wage;if(wd(s.day)!=4||C.h()<17||g.fr==s.day)return null;g.fr=s.day;if(!g.n)return null;const v=g.n*6+(g.n>=5?20:0);s.acc=r2(s.acc+v);note(s,'earn',v);const l=s.slip={day:s.day,n:g.n,rm:g.rm,add:v,seen:0};g.n=g.rm=0;if(g.k!==1)g.k=1,C.tell(boss||'boss', $t`${l.n} ${l.n==1?'day':'days'} this week, on time. ${rm(v)} for coming is in the bank.${l.n>=5?' Five days is twenty more. Don’t tell the lazy ones.':''}`);return l}
export const take=(C,v,o={})=>{const s=C.s;if(!(v>0)||v%10||v>1500)return{no:'This machine gives only notes, up to RM 1,500.'};if(o.fifty&&v%50)return{no:'Only RM 50 notes today.'};if(v>s.acc)return{no:'Not enough in the bank.'};s.acc=r2(s.acc-v);C.money(v,'Cash machine','bank');return{ok:1,rm:v}};
export const put=(C,v)=>{const s=C.s;if(!(v>0)||v%10||v>C.S.money)return{no:'Notes only.'};C.money(-v,'Into the bank','bank');s.acc=r2(s.acc+v);return{ok:1,rm:v}};
// what the clinic or the police asked for and was not there is written down, not taken
export function below(C,who){const v=r2(-C.S.money);if(!(v>0))return 0;C.money(v,who,'owe');const s=C.s,p=open(s).find(p=>p.k=='owe'&&p.n==who);if(p)p.rm=r2(p.rm+v);else paper(C,'owe',{rm:v,n:who});return v}
// both pockets empty: gran puts a plate down at every meal and asks nothing
const meal=C=>floor(C.now()/270);export const fed=C=>C.S.money<8&&C.s.fed!=meal(C);export const feed=C=>{if(!fed(C))return 0;C.s.fed=meal(C);return 1};
// ---------- friends ----------
export const SAY={
 wei:{offer:'You didn’t order today. You only looked at the board. I can do {rm}. Don’t make a face, I can hear it.',yes:'Stay where you are. I’m coming.',give:['“This is not me lending. The café is lending. The café has no feelings, so pay the café.”','“When?”','“When you forget it, I’ll remember. That’s the system.”'],quiet:'You walked past on the other side of the road today. Is there something wrong with my side?',ask:'Eh. The money. I don’t like writing this, so I’m writing it once.',end:'Okay. Keep it. I’ll put it under coffee that nobody drank.',back:['“You’re early.”','“I’m a week late.”','“For you that’s early.”'],good:'He puts it into his shirt pocket without counting. Then he counts the pocket.'},
 aisyah:{offer:'Not asking about anything. But if somebody needed {rm} until payday, I have it in an envelope already.',yes:'Two minutes. Don’t walk away, I know how you walk.',give:['“Don’t count it here. Count it when I’m round the corner.”','“Aisyah.”','“It’s an envelope. People give each other envelopes.”'],quiet:'Not asking about anything. Only asking how you are.',ask:'I need it on Friday, for the car. Sorry to ask. I looked for another way to write this.',end:'It’s okay. I’ve moved some things around. Take care of yourself.',back:['“I knew. I mean, I didn’t know. But I knew.”','“Count it.”','“I’m not going to count it.”'],good:'She counts it at the corner. You can see her elbows.'},
 devan:{offer:'Bro I have {rm} and no self-control. Better you keep it for me. Give it back when you have some.',yes:'Coming!! Look sad, so it feels right.',give:['“This is my speaker money. So when you eat, chew in rhythm.”','“I’ll give you your table back.”','“I know. If not, I’ll write a song about you. With your full name.”'],quiet:'Haha so today I saw a speaker. Just saw it. Haha.',ask:'Bro. Say something. Even say no.',end:'It’s fine. I’ve finished the song. It’s not a love song.',back:['“Wait. What’s this? Oh. OH.”','“It’s yours.”','“Then today I’m rich. I’m buying the drinks, and tomorrow you can lend me some.”'],good:'He holds the notes up to the light, one by one, like X-rays.'}};
export const limit=(C,id)=>{const v=C.friend(id);return v<8?0:floor(min(150,20+v*2)/10)*10};
function best(C){return FRIENDS.map(i=>[C.friend(i),i]).sort((a,b)=>b[0]-a[0])[0]}
export function offer(C,now){const s=C.s,d=s.day;if(s.loan||s.meet||!now&&(has(C)>=30||d-s.off<6))return 0;const[v,id]=best(C),n=limit(C,id);if(!n)return 0;s.off=d;C.tell(id,$r(SAY[id].offer,'replace','{rm}',rm(n)),[{t: $t`“Yes. ${rm(n)}. Thank you.”`,k:'yes',id,rm:n,r:SAY[id].yes},{t:'“I’m fine. Really.”',r:'Okay. I didn’t write anything, then.',fx:{mood:-2}}]);return n}
export function agree(C,id,n){const s=C.s;if(s.loan||s.meet)return 0;s.meet={k:'lend',id,rm:n,at:C.now()+12};return 1}
export function borrow(C,m=C.s.meet){const s=C.s;if(!m||m.k!='lend'||s.loan)return 0;s.meet=null;s.loan={id:m.id,rm:m.rm,day:s.day,st:0};C.money(m.rm,$c([0,", lent"],NAME[m.id]),'loan');return m.rm}
export function callBack(C){const s=C.s,l=s.loan;if(!l||s.meet||C.S.money<l.rm)return 0;s.meet={k:'back',id:l.id,rm:l.rm,at:C.now()+12};return 1}
export function giveBack(C){const s=C.s,l=s.loan;s.meet=null;if(!l||C.S.money<l.rm)return 0;C.money(-l.rm,$c([0,", back"],NAME[l.id]),'loan');C.rel(l.id,l.st>1?[0,0,7,9,12][l.st]:6);s.loan=null;return l.rm}
export function lend(C){const s=C.s,v=s.askRm||60;if(s.lent||C.S.money<v)return 0;C.money(-v,'Devan, lent','loan');s.lent={id:'devan',rm:v,on:s.day+((4-wd(s.day)+7)%7||7),st:0};C.rel('devan',5);return v}
// Devan comes for it himself
export const come=C=>{const s=C.s;if(s.meet||s.lent)return 0;s.meet={k:'lendto',id:'devan',rm:s.askRm||60,at:C.now()+15};return 1};
export const NAME={wei:'Wei Han',aisyah:'Aisyah',devan:'Devan'};
// a friend who cannot find you leaves the envelope on the door
export function late(C){const m=C.s.meet;if(!m||C.now()<m.at+200)return;if(m.k=='lend'){C.s.meet=null;C.s.loan={id:m.id,rm:m.rm,day:C.s.day,st:0};C.s.door.push({k:'env',rm:m.rm,loan:m.id});C.tell(m.id,'I couldn’t find you. It’s in your door, under the paper. The other paper.')}else{C.s.meet=null;if(m.k=='lendto')C.tell('devan','I waited, bro. The van also waited. Never mind, we are used to it.')}}
// ---------- things at the door; what comes out of them ----------
export function fetch(C){const s=C.s,L=s.door,o=[];s.door=[];for(const x of L){if(x.k=='env'){C.money(x.rm,x.loan?$c([0,", lent"],NAME[x.loan]):'Devan, back','loan');o.push(x)}else if(x.k=='tif'){s.tif=1;C.money(50,'Under the rice','gift');o.push(x)}else if(x.k=='pap'||x.k=='pink'){const p=s.pap.find(p=>p.id==x.id);if(p&&!p.paid)o.push({...x,p})}else o.push(x)}return o}
// "this is not my name": he pays Steven's last month himself, or takes it off the rent
export function steven(C){const s=C.s,p=s.pap.find(p=>p.steven);if(!p||s.steven>1)return 0;if(p.paid){s.steven=2;const v=p.sum,o=min(v,s.rent.owe);s.rent.owe=r2(s.rent.owe-o);if(s.rent.owe<=0)s.rent.on=0;if(v>o)C.money(r2(v-o),'Uncle Quah, for Steven','rent');return v}p.paid=s.day;p.sum=0;s.steven=2;return-1}
// the hours of the clock: light that comes back, Friday, friends who wait
export function clock(C,boss){const s=C.s;if(s.back&&C.now()>=s.back){s.back=0;s.cut=0;C.tell(FIRM.power,'Your light is back. So is the fridge. Please smell the milk first.')}late(C);return friday(C,boss)}
// ---------- the queue at the cash machine: how many people stand there. k: which machine ----------
export const payday=d=>{const c=cal(d);return c.d>=25||c.d==1||c.w==4};
export function queue(d,h,k=0,rain=0){const c=cal(d),p=Math.floor(h*2),a=h<6.5||h>=23.5?0:h<9?.9:h<12?1.3:h<14.5?2.1:h<17?1.5:h<20.5?2.9:1.2,m=(c.d>=25||c.d==1?1.8:1)*(c.w==4?1.55:c.w==5?1.25:c.w==6?.8:1)*(c.soon?1.6:1)*(1-.45*min(1,rain*1.5));return max(0,min(9,round(a*m*(.55+.9*h1(d*9+k*31,p)))))}
export function machine(d,h,k=0){const q=h1(d*5.1+k*17,77),pd=payday(d);return{two:q>.22,fifty:pd&&h>=18&&h1(d,k+5)<.45,out:pd&&h>=21&&h1(d*3,k+8)<.35}}
// what a month costs at the speed of the last whole week
export const month=w=>w&&w.earn+w.food+w.rent>0?{in:round((w.earn||0)*52/12),out:round(((w.food||0)+(w.rent||0)+(w.other||0))*52/12+(w.paper||0))}:null;
