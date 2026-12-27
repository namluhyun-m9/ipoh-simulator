// Lorong, the numbers and the days behind it. No page, no three: the same file runs in S/tools/phonelife/net.mjs. Everything hangs on the saved object `st` (S.more.net) and on game minutes (abs = day*1440+min).
//   views = reach of the account x what is really in the picture x how new that is for this account x the hour x light x steadiness x the day's talk
import {sky,light} from './net_see.js';
const {max,min,floor,round,log10,exp,pow,abs:mod}=Math,clamp=(v,a,b)=>max(a,min(b,v)),D=1440;
export const fresh=salt=>({v:1,salt,on:0,f:0,hon:50,posts:[],seen:{},st:{},due:[],n:0,stage:0,sday:0,known:'',paid:0,cold:null,asked:{},earn:0,town:[],buzz:0});
// fixed dice: the same save, the same thing asked = the same answer, before and after loading
export const dice=(st,k,i=0)=>{let h=2166136261^(st.salt*7919|0);for(const c of k+'|'+i)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
const gauss=(st,k)=>Math.sqrt(-2*Math.log(1-dice(st,k,1)*.9999))*Math.cos(6.283*dice(st,k,2));

// ---------- what a picture is worth ----------
const WORTH={cat:2.6,dog:2.2,bird:.7,food:1.8,stall:2,show:1.6,person:.7,me:.8,crowd:1.6,landmark:1.7,shop:.5,car:.2,hill:1.1},SHOW={lion:3.4,buskers:2.2,trishaw:1.8,mural:1.2,sweep:.9,shelter:1.1};
export function worth(tags,env){const S=sky(env),has=k=>tags.find(t=>t.k==k),is=k=>S.includes(k),v=tags.map(t=>(t.k=='show'?SHOW[t.what]||SHOW[t.id.split(':')[2]]||1.6:WORTH[t.k]??.3)*clamp(.35+t.s*1.7,.35,1)*(t.of!=null?.55+.45*t.of:1)*(t.k=='person'&&t.rec?1.4:1)*(t.k=='person'&&t.back?.7:1)).sort((a,b)=>b-a);
  let I=v.length?v[0]+(v[1]||0)*.45+v.slice(2,6).reduce((a,b)=>a+b,0)*.2:.95;const beast=has('cat')||has('dog'),c=has('cat');
  if(is('rain'))I+=.4+(beast?c?2.2:1.7:0)+(has('person')?.3:0);if(c&&/car/.test(c.on||''))I+=.9+(is('rain')?1.5:0);if(beast&&/kitten|puppy/.test(beast.n))I+=.6;
  if(is('sunset')||is('sunrise'))I+=has('landmark')||has('hill')?1.2:.5;if(is('mist'))I+=has('hill')?1:.4;if(is('haze'))I+=.25;if(is('night'))I+=.15;if(has('food')&&has('landmark'))I+=.6;if(has('crowd')&&has('show'))I+=.5;return I}
export const sub=(tags,env,kind)=>{if(kind=='word')return{k:'word',id:'word',n:'what you wrote'};const t=tags.find(t=>!/^(person|car|shop)$/.test(t.k))||tags[0];return t?{k:t.k,id:t.id,n:t.n}:{k:'wall',id:$c(["wall:",0],env.cell),n:'a wall'}};
export const hourly=h=>h<1?.8:h<6?.45:h<7.5?.9:h<11.5?.95:h<14?1.1:h<18.5?.95:h<23?1.25:1;
// how often this account has shown it lately: 1 = never
const left=(q,abs)=>q?q.n*pow(.5,(abs-q.at)/(7*D)):0;
export function fresh_(st,s,cell,abs){return pow(.62,left(st.seen['i:'+s.id],abs))*pow(.9,left(st.seen['k:'+s.k],abs))*pow(.86,left(st.seen['c:'+cell],abs))}
const showed=(st,s,cell,abs)=>{for(const k of['i:'+s.id,'k:'+s.k,'c:'+cell]){const q=st.seen[k];st.seen[k]={n:+(left(q,abs)+1).toFixed(3),at:abs}}const K=Object.keys(st.seen);if(K.length>160)for(const k of K)if(left(st.seen[k],abs)<.12)delete st.seen[k]};

// ---------- what the town talks about today: from the real day ----------
export function trends(cal={},wet=0,haze=0,top=''){const o=[],m=cal.m,d=cal.d;if(haze>.4)o.push({t:'haze',n:'The haze',k:'haze'});if(wet>.3)o.push({t:'rain',n:'Heavy rain these days',k:'rain'});if((cal.soon||cal.feast)=='cny')o.push({t:'cny',n:'Chinese New Year',k:'lion food'});else if(cal.soon||cal.feast)o.push({t:'feast',n:{raya:'Hari Raya',deepavali:'Deepavali',christmas:'Christmas',merdeka:'Merdeka',midautumn:'Mid-Autumn lanterns',vesak:'Wesak',thaipusam:'Thaipusam',ponggal:'Ponggal',chengbeng:'Cheng Beng'}[cal.soon||cal.feast]||'Festival food',k:'food landmark crowd'});
  if(m>5&&m<9||m==12)o.push({t:'durian',n:'Durian season',k:'food stall'});if(m==11)o.push({t:'exam',n:'Exam month',k:'cat dog hill'});if(d>24&&d<29)o.push({t:'pay',n:'Payday',k:'stall food shop'});if(cal.w==6)o.push({t:'sun',n:'Sunday breakfast',k:'stall food'});if(cal.w==4)o.push({t:'fri',n:'Friday night',k:'show crowd'});if(!o.length)o.push([{t:'cat',n:'Cats of Ipoh',k:'cat'},{t:'old',n:'Old doors, old walls',k:'landmark wall shop'},{t:'hill',n:'Look up at the hills',k:'hill'}][mod((d||0)+(m||0))%3]);if(top)o.push({t:'top',n:top,k:''});return o.slice(0,4)}
const trendy=(T,tags,S,s)=>T.some(t=>t.k&&t.k.split(' ').some(k=>S.includes(k)||s.k==k||tags.some(q=>q.k==k||q.id.endsWith(':'+k))))?1.4:1;

// ---------- a post ----------
// p {abs,h,kind:'pic'|'clip'|'live',tags,env,q:steady 0..1,b:brightness,cap,tone,trends}; tone: plain warm joke praise bad honest sad
export const T0=60000;
// some days nobody looks, whatever you do; only something quite special gets through
// two such days in every seven, never announced; the first three posts are seen by all the cousins
export const quiet=(st,day)=>{const w=floor(day/7),a=floor(dice(st,$c(["qa",0],w))*7),b=(a+2+floor(dice(st,$c(["qb",0],w))*4))%7;return day%7==a||day%7==b};
export function post(st,p){const id=++st.n,{tags,env}=p,s=sub(tags,env,p.kind),S=sky(env),nov=fresh_(st,s,env.cell,p.abs),I=p.kind=='word'?1.05:worth(tags,env)*(p.kind=='clip'?1.25:p.kind=='live'?1.1:1),tone={plain:1,warm:1.1,joke:1.15,praise:1.05,bad:1.25,honest:1,sad:.9}[p.tone]||1;
  let spark=I*nov*(p.q??1)*light(env,p.b)*hourly(p.h)*trendy(p.trends||[],tags,S,s)*tone;const luck=exp(.45*clamp(gauss(st,'v'+id),-2,2)),base=(130+.6*pow(st.f,.93))*(.8+.4*st.hon/100)*(st.cold?.7:1),M=1+pow(max(0,spark-1.9),1.6)*1.2*luck,cap=T0+3*st.f,q0=id>3&&quiet(st,env.day)&&spark<4.5?.22:1;let V=base*spark*.9*M;V=max(4+dice(st,$c(["mn",0],id))*3,q0*cap*(1-exp(-V/cap)));
  const o={id,at:p.abs,day:env.day,kind:p.kind,cap:String(p.cap||'').slice(0,140),tone:p.tone||'plain',tags:tags.slice(0,6).map(t=>({k:t.k,id:t.id,n:t.n,s:t.s,...(t.rec&&{rec:t.rec}),...(t.back&&{back:1}),...(t.on&&{on:t.on}),...(t.food&&{food:t.food}),...(t.num&&{num:t.num})})),sky:S,sub:s,road:env.room||env.road||'',V:round(V),L:0,g:0,tau:(3+4*log10(1+M))*60,spark:+spark.toFixed(2),nov:+nov.toFixed(3),com:[]};
  o.L=max(3,round(V*(.06+.02*min(5,spark))));o.g=round(pow(V,.7)*.68*min(2.2,spark/3)*(p.tone=='bad'?.8:1));showed(st,s,env.cell,p.abs);if(!st.on)st.on=env.day;st.posts.push(o);if(st.posts.length>40)st.posts.splice(st.posts.findIndex(q=>!q.keep),1);
  // somebody in the picture who did not ask for it
  for(const t of tags)if(t.k=='person'&&!t.back&&t.s*(t.c||1)>.2&&!t.asked){const shy=t.shy??(t.rec?0:dice(st,$c(["shy",0],id),t.id.length)<.2?80:20);if(shy>=60&&!st.due.some(d=>d.k=='down')&&env.day-(st.dnd??-9)>4&&dice(st,$c(["dn",0],id))<.75){st.dnd=env.day;st.due.push({at:p.abs+200+dice(st,$c(["dt",0],id))*900,k:'down',id,who:t.rec||'',n:t.n});break}}
  const w=tags.find(t=>t.k=='stall');if(w)known(st,o,w,p);return o}
export const seen=(o,abs)=>o.off?0:round(o.V*(1-exp(-max(0,abs-o.at)/o.tau)));
export const likes=(o,abs)=>o.off?0:o.V<1?0:min(o.L,max(min(3,o.L,floor((abs-o.at)/12)),round(o.L*seen(o,abs)/max(1,o.V))));
const heads=(o,abs)=>round(o.g*(1-exp(-max(0,abs-o.at)/o.tau)));

// ---------- a stall that everybody has seen ----------
// st.st[id]={k:'up'|'down',d0,id,n,heat,len,post,ans:''|'honest'|'help'|'quiet'|'sorry',sold,price,reg,end}
export const NEED=250;
function known(st,o,w,p){const q=st.st[w.id],live=q&&o.day-q.d0<=q.len&&!q.end;if(live&&(p.tone=='honest'||q.k=='down'&&/warm|praise|honest/.test(p.tone))){if(!q.ans){q.ans='honest';q.ad=o.day;hon(st,8)}o.keep=1;return}
  if(live)return;const bad=p.tone=='bad';if(o.V<(bad?120:NEED)&&!(bad&&o.V>60&&st.f>200))return;const heat=clamp(log10(o.V/NEED)/1.7,0,1);st.st[w.id]={k:bad?'down':'up',id:w.id,n:w.n,food:w.food||'',d0:(p.next||o.day+1)-1,heat:+heat.toFixed(2),len:4+round(heat*2+dice(st,$c(["len",0],o.id))),post:o.id,ans:'',x:p.sx,z:p.sz}}
const PEAK=[0,1,1,.9,.75,.6,.5,.4];
// how many stand there now. open = [from,to] of that stall today, or null when it is closed
export function crowd(q,day,h,open){if(!q||!open)return 0;const n=day-q.d0;if(n<1||n>q.len||q.end)return 0;let[a,b]=open;if(b<a)b+=24;if(h<a&&open[1]<open[0])h+=24;if(h<a||h>=b)return 0;if(q.k=='down')return 0;const so=soldAt(q,day,open);if(h>=so)return 0;
  let v=(8.4+6.6*q.heat)*PEAK[n];if(q.ans&&day>q.ad)v=min(6,v*.5);v=max(q.ans&&day>q.ad?2:n<3?8:3,v);const k=min(1,(h-a)*4+.35);return clamp(round(v*k*(h>so-.35?.7:1)),1,15)}
export function soldAt(q,day,[a,b]){if(b<a)b+=24;const n=day-q.d0;if(q.k=='down'||n<1||n>q.len||q.ans&&day>q.ad)return b;const t=a<9.5?max(a+1.5,11+(q.ans=='help'?.7:0)):a+(b-a)*(q.ans=='help'?.8:.62);return min(b,t)}
export const price=(q,day)=>!q?0:q.k=='up'&&!(q.ans=='honest'&&day>q.ad)&&(day-q.d0>=3)&&(!q.end||q.end=='quiet')?.5:0;
// the end of it, once: what stays of it depends on what the player did
function closeStall(q,day){if(q.end||day-q.d0<=q.len)return null;q.end=q.ans||'quiet';q.ed=day;return q.end}

// ---------- names ----------
export const hon=(st,n)=>st.hon=clamp(st.hon+n,0,100);
// said a good word for money / said how it really was
export const ad=(st,said)=>hon(st,said?12:-19);
export const fame=st=>clamp(round(26*log10(1+st.f/30)),0,100);
export const NAMES=[[250,'nobody'],[900,'known'],[2500,'invited'],[1e9,'public']];

// ---------- the way of a day: called often with the time, gives back what falls due now ----------
export function step(st,abs,day,c={}){const out=[];
  for(const o of st.posts)if(!o.off){const g=heads(o,abs);if(g!=(o.gg||0)){st.f+=g-(o.gg||0);o.gg=g}if(!o.big&&seen(o,abs)>900){o.big=1;if(!st.known||o.V>(st.kv||0)){st.known=o.id;st.kv=o.V}out.push({k:'big',id:o.id})}}
  // what follows from it, one step at a time, never two on a day
  const go=(k,o={})=>{const at=abs+30+dice(st,$c(["go",0],k))*200;st.stage++;st.sday=floor(at/D);st.due.push({at,k,...o})};if(day>st.sday){if(st.stage==0&&(st.f>250||st.known)&&day>st.on+3)go('know',{id:st.known||st.posts.at(-1)?.id});else if(st.stage==1&&st.f>420&&day>st.sday+1)go('kopi');else if(st.stage==2&&st.f>750&&day>st.sday+3)go('offer',{o:0});else if(st.stage==3&&st.f>1700&&day>st.sday+6)go('man');else if(st.stage>=4&&day>st.sday+5&&dice(st,$c(["of",0],day))<(st.hon<45?.55:.34)&&st.due.every(d=>d.k!='offer')&&(st.of||0)<3){st.of=(st.of||0)+1;go('offer',{o:st.of})}}
  // trouble: three seconds without the rest; and something old
  if(day!=st.td){st.td=day;for(const q of Object.values(st.st)){const e=closeStall(q,day);if(e)out.push({k:'end',q,e})}
    if(!st.cut&&st.f>600&&!st.cold){const o=st.posts.find(o=>o.kind!='pic'&&!o.off&&day-o.day>0&&day-o.day<7&&o.tags.some(t=>t.k=='person'||t.k=='stall'));if(o&&dice(st,$c(["cut",0],day))<.3){st.cut=o.id;st.due.push({at:abs+60+dice(st,'cu')*500,k:'cut',id:o.id})}}
    if(!st.old&&day>12){const o=st.posts.find(o=>day-o.day>8&&!o.off&&(o.tone=='bad'||o.tone=='joke'&&/^(person|crowd)$/.test(o.sub.k)));if(o&&dice(st,$c(["old",0],day))<.25){st.old=o.id;st.due.push({at:abs+60+dice(st,'ol')*500,k:'old',id:o.id})}}
    if(st.cold&&day>=st.cold.until){st.f=round(st.f+st.cold.lost*.35);hon(st,5);st.cold=null;out.push({k:'warm',how:'time'})}
    for(const id in st.st)if(st.st[id].end&&day-st.st[id].ed>21)delete st.st[id];
    if(c.w===0&&st.earn>=1){out.push({k:'pay',rm:round(st.earn)});st.earn-=round(st.earn)}}
  st.due.sort((a,b)=>a.at-b.at);while(st.due.length&&st.due[0].at<=abs)out.push(st.due.shift());return out}
// a storm: people leave and are cold for some days. back() is the way out by a deed
export function storm(st,day,id,n=.07){const lost=round(st.f*n);st.f-=lost;hon(st,-14);st.cold={until:day+5,lost,id};return lost}
export function back(st,k=1){if(!st.cold)return 0;const n=round(st.cold.lost*(k>=1?1.15:.6));st.f+=n;hon(st,k>=1?18:9);st.cold=null;return n}
export function away(st,id){const o=st.posts.find(o=>o.id==id);if(!o||o.off)return;st.f=max(0,st.f-round((o.gg||0)*.3));o.off=1}
// money from the views: about RM 4 for a thousand, only for those whom the app pays
export const income=(st,o)=>st.stage>=3?o.V*.004:0;
// ---------- put away for a while, or for good ----------
export function rest(st,day){st.rest={d:day,f:st.f,due:0};st.pend=[]}
// a day without it: a few go every day, most stay
export function restDay(st,day){if(!st.rest)return;const n=day-st.rest.d;if(n>2)st.f=round(st.f*.988);for(const q of Object.values(st.st))if(!q.end&&day-q.d0>q.len){q.end=q.ans||'quiet';q.ed=day}}
// back: what fell due meanwhile is not poured out at once, it is over
export function wake(st,day,abs){const n=day-st.rest.d,l=st.rest.f-st.f;st.due=st.due.filter(d=>d.k=='down').map(d=>({...d,at:max(d.at,abs+600)}));if(st.cold){st.f+=round(st.cold.lost*.35);hon(st,5);st.cold=null}st.rest=null;st.home=day;st.sday=day;hon(st,min(8,n));return{n,left:l}}
// closed: pictures, followers and names go. What was said stays said
export function close(st,day){const k=['salt','used','arc','pc','side','n','wall','wd','lt','qd'],o=Object.fromEntries(k.map(q=>[q,st[q]])),was={d:day,f:st.f,n:st.posts.filter(p=>!p.off).length};for(const q in st)delete st[q];Object.assign(st,fresh(o.salt));for(const q of k)if(o[q]!==undefined)st[q]=o[q];st.inbox=[];st.pend=[];st.line={};st.side??={};st.gone=was;return was}
export function anew(st,day){st.gone=null;st.home=day;st.first=1;st.n=max(4,st.n)}
