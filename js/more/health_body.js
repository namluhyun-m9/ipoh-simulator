// What a body keeps count of: sleep, heat, breath, food, coughs, legs. Rules only, no page and no three.js, so that node can live thirty days with it (_health-check.mjs).
// Time is game minutes (one second of play), abs = day*1440+minute. Nothing here is ever shown as a number.
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
export const fresh=()=>({v:1,fit:.18,walk:0,run:0,m:0,days:[],debt:0,lay:0,heat:0,air:1,chill:0,expo:0,wet:-1,eats:[],ill:null,past:[],free:0,tum:null,gasp:[],mc:null,owe:0,gran:null,flags:{}});
// ---- every frame. env: t degrees, sun 0..1, go 0 stand 1 walk 2 run, m metres moved, soak 0..1, ac a cooled room, haze 0..1
export function step(h,min,e){const go=e.go||0;
  h.heat=cl(h.heat+min*((Math.max(0,e.t-28.5)/4.5*(.25+.75*e.sun)*(go==2?2:go?1:.4))/170-(e.ac?.02:e.t<28.5||e.sun<.15?.011:.0012)-(e.soak>.3?.02:0)));
  if(go==2)h.run+=min;else if(go)h.walk+=min;h.m+=e.m||0;
  if(e.soak>.4){h.chill=cl(h.chill+min*e.soak*(e.ac?.0062:.0042));h.wet=e.abs}
  h.air=cl(h.air+(go==2?-min/(30+80*h.fit)*(1+.5*h.heat+.7*level(h)):min/(16-8*h.fit)));
  if(h.ill&&(h.ill.u+=min/LEN[h.ill.k]*rate(h,e))>=1)heal(h,e.abs);
  if(h.tum&&e.abs>h.tum.until)h.tum=null}
// ---- being ill. u runs from 0 to 1; how fast depends on what is done about it
const LEN={cold:5900,throat:2600};
const rate=(h,e)=>(h.ill.med?1.3:1)*(1+Math.min(.45,.15*h.ill.fed))*(e.work?.55:e.bed?1.8:e.go==2?.7:1)*(e.soak>.5?.5:1);
export const level=h=>h.ill?h.ill.s*sm(0,.14,h.ill.u)*(1-sm(.5,1,h.ill.u)):0;
export function heal(h,abs){h.past.push([h.ill.k,h.ill.day,Math.round(abs/1440*10)/10]);if(h.past.length>12)h.past.shift();h.ill=null;h.free=abs+12*1440}
export function fall(h,k,abs,s=.8){h.ill={k,u:0,s,day:Math.floor(abs/1440),fed:0,med:0,seen:0};h.chill=h.expo=0}
// once a day, when the night is over: did the rain, the short nights or the man beside you in the queue win?
export const odds=h=>cl((.004+.4*h.chill+.006*Math.max(0,h.debt-5)+.15*h.expo)*(1-.35*h.fit),0,.6);
export function morning(h,abs,R,haze=0){let k=null;if(!h.ill&&abs>h.free){if(R()<odds(h))k='cold';else if(R()<haze*.16)k='throat';if(k)fall(h,k,abs,k=='cold'?.65+.35*R():.45)}h.chill*=.35;h.expo*=.3;return k}
// ---- sleep. late: minutes since the last coffee or tea. A short night can be paid back, not in one go
export function sleep(h,hours,abs,late=1e9){const lost=late<330?1.5*(1-late/330)+.3:0,eff=Math.max(0,hours-lost);h.debt=cl(h.debt+8-eff,0,14);h.lay=lost>.5?Math.round(lost*60):0;h.heat=0;h.air=1;
  if(h.ill){h.ill.u+=Math.min(9,hours)*60/LEN[h.ill.k]*.9;if(hours>=7.5)h.ill.fed+=.5}
  return{eff,energy:Math.round(cl(36+64*Math.min(1,eff/7.4)-Math.min(10,h.debt)*2.3,22,100))}}
// how long the body would sleep if nobody called it
export const need=h=>8+Math.min(3,h.debt*.45)+(h.ill?1.2:0);
// ---- food and drink
export const kind=n=>{n=n.toLowerCase();return{spicy:/curry|laksa|tom ?yam|sambal|kari|kandar|pedas|chil|cili|rendang/.test(n),durian:/durian/.test(n),cold:/\bice|iced|cendol|\bais|peng|juice|coconut|sugar ?cane|water|soya|barley|lime|cincau|smooth/.test(n),soup:/porridge|congee|bubur|soup|\bsup\b|broth|wantan|wonton|kway teow th/.test(n),wake:/kopi|coffee|teh|tea\b|espresso|latte|cappu|flat white|mocha/.test(n),drink:/kopi|coffee|teh|tea\b|latte|cappu|juice|water|soya|barley|lime|cincau|milo|smooth|coconut/.test(n)}};
export function ate(h,n,abs,R,hunger=50){const k=kind(n),r=(m,f)=>h.eats.filter(q=>abs-q[1]<m&&(!f||f(kind(q[0])))).length;
  if(k.cold)h.heat=cl(h.heat-.45);else h.heat=cl(h.heat-(k.drink?.15:.05));if(h.ill&&(k.soup||k.drink&&!k.cold)&&h.ill.fed<3)h.ill.fed+=k.soup?1:.4;
  const p=.006+(k.spicy&&hunger<18?.13:0)+(k.spicy&&r(300,q=>q.spicy)?.12:0)+(!k.drink&&r(240,q=>!q.drink)>=3?.3:0)+(k.durian&&r(1440,q=>q.durian)>=1?.25:0)+(k.durian&&r(300,q=>q.wake)?.05:0);
  h.eats.push([n,abs]);if(h.eats.length>16)h.eats.shift();
  if(!h.tum&&abs>(h.tf||0)&&R()<p){h.tf=abs+14*1440;const at=abs+80+R()*120;h.tum={at,until:at+300+R()*240,next:at,n:0}}return{k,p,times:h.eats.filter(q=>q[0]==n&&abs-q[1]<5*1440).length}}
export const lastCup=(h,abs)=>{const q=h.eats.filter(q=>kind(q[0]).wake).at(-1);return q?abs-q[1]:1e9};
// a stranger sits you down in the shade: once in ten days at most, on the other hot days you only wipe your forehead
export const faint=(h,abs)=>{if(h.heat<1)return false;if(abs<(h.df||0)){h.heat=.9;return false}h.df=abs+10*1440;return true};
// days that pass without you (the film of the calendar): the body looks after itself
export function away(h,days,abs){h.debt=Math.max(0,h.debt-2*days);h.heat=0;h.air=1;h.tum=null;h.chill=h.expo=0;if(h.ill&&(h.ill.u+=days*1440/LEN[h.ill.k]*1.4)>=1)heal(h,abs)}
// ---- legs: the end of a day. Three hours of walking a day are enough; a good month shows, a bad week does not take it away
export function dusk(h){const t=1-Math.exp(-(h.walk+2.2*h.run)/95);h.fit=cl(h.fit+(t-h.fit)*(t>h.fit?1/13:1/36));h.days.push(Math.round(h.m));if(h.days.length>35)h.days.shift();h.walk=h.run=h.m=0}
// what the legs do with it: k for walking, r for running
export function pace(h,energy=60){const l=level(h),k=(1+.12*h.fit)*(1-.2*l)*(1-.12*sm(.7,1,h.heat));return{k,r:k*(1-.22*(1-sm(0,.3,h.air)))*(energy<8?.8:1)}}
// ---- signs: what somebody who looks at you would see, strongest first, or ''
export function sign(h,abs,awake=0){const l=level(h);if(h.heat>.55)return'hot';if(h.tum&&abs>h.tum.at)return'belly';if(l>.12)return h.ill.k=='throat'||l<.75?'cough':'ill';if(h.debt>5||awake>17.5*60)return'tired';return''}
