// Why the small animals are where they are. No three.js, no page: S/tools/animallife*.mjs runs months of it in seconds, the game runs the same code.
// Time is in game minutes since day 1, 00:00. Nothing here is a timetable: light, heat, rain, food and company are given, the rest follows.
// KNOWN (S/r4/animal_life.md, part 2): flies by day only, most 1-8 h after sunrise, fewer in the heat, none in heavy rain; ants busiest 2-4 h after sunset, less in heat, liquid sweet food best;
// mynahs alone or in pairs by day, one loud roost at sunset, gone before sunrise, 28% of the day looking round and 12% moving. All other numbers are guesses.
const {sin,cos,abs,min,max,hypot,floor,PI,exp,sqrt}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,fr=x=>x-floor(x),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const hs=(a,b=0)=>fr(sin(a*127.1+b*311.7+.3)*43758.5453);
export const SUN={up:7.2,down:19.2}; // Ipoh in December
/** 0 dark .. 1 full day; it is .5 when the sun touches the horizon */
export const light=h=>cl(.5+min(h-SUN.up,SUN.down-h)*1.25);
export const heat=(h,rain=0)=>cl(sin((h-8.2)/11.6*PI))*(1-.7*rain); // 0 cool .. 1 the hottest hour, about 14:00
/** a place's air: {h, rain 0..1, wet 0..1, indoor, cold (air-conditioned), fan 0..1} */
export const AIR=(h,rain=0,o={})=>({h,rain,wet:rain,indoor:0,cold:0,fan:0,...o});

// ---------- the larder: everything edible that lies about ----------
// ant, fly, bird, crow, roach: how much each wants it. g: grams of one 'helping'
export const FOOD={kopi:{ant:1,fly:.22,g:1.5},sweet:{ant:1,fly:.25,g:3},sugar:{ant:.9,fly:.1,g:4},kaya:{ant:1,fly:.3,g:3},kuih:{ant:.8,fly:.25,bird:.8,g:6},crumb:{ant:.45,fly:.08,bird:1,roach:.4,g:3},rice:{ant:.3,fly:.2,bird:1,crow:.7,roach:.6,g:20},plate:{ant:.35,fly:.35,bird:.7,roach:.7,g:15},
 meat:{ant:.25,fly:1,crow:.6,roach:.5,g:4000},fish:{ant:.3,fly:1.1,crow:.8,roach:.5,g:4000},fruit:{ant:.6,fly:.75,bird:.5,roach:.4,g:1500},dish:{ant:.3,fly:.8,bird:.5,crow:.6,roach:.6,g:60},cup:{ant:.7,fly:.2,g:12},bin:{ant:.12,fly:.6,crow:.8,roach:1,g:3000}};
export class Larder{constructor(){this.L=[];this.id=0}
  // kind of FOOD, amount in helpings, o: {room, cover 0..1, h height, keep: it belongs to the place and is not eaten up}
  drop(x,y,z,kind,amount=1,t=0,o={}){const f=FOOD[kind];if(!f||amount<=0)return null;const same=this.L.find(q=>!q.gone&&q.kind==kind&&q.room==o.room&&hypot(q.x-x,q.z-z)<.12&&abs(q.y-y)<.1);if(same){same.g+=f.g*amount;return same}const q={id:++this.id,x,y,z,kind,f,g:f.g*amount,g0:f.g*amount,t,cover:0,...o};this.L.push(q);if(this.L.length>160)this.L.splice(this.L.findIndex(q=>!q.keep),1);return q}
  // wipe the table, sweep the floor: what lay there is gone, the ants that came for it do not know it yet
  wipe(x,z,r=.6,room){let n=0;for(const q of this.L)if(!q.keep&&!q.gone&&q.room==room&&hypot(q.x-x,q.z-z)<r){q.g=0;q.gone=1;q.wiped=1;n++}return n}
  tick(t){this.L=this.L.filter(q=>!q.gone||q.ants?.st>0)}}

// ---------- ants ----------
/** what the hour, the heat and the rain leave of an ant's day: 1 = busiest, two to four hours after sunset */
export const antDay=a=>{const d=(a.h-SUN.down+24)%24,ev=ss(0,2,d)*(1-ss(4.5,9,d));return max(0,(.6+.4*ev)*(a.indoor?1:1-(a.shade?.35:.95)*heat(a.h,a.rain))*(a.indoor?1:(1-ss(.12,.45,a.rain))*(1-.95*(a.soon||0)))*(a.cold?.35:1))};
/** nests near a place, in cracks at the foot of walls. the same every day. home: rooms give their own */
export function nestsNear(x,z,r=9,room){const L=[],c=6,s=room?hs(room.length||room,3)*99:0;for(let a=floor((x-r)/c);a<=floor((x+r)/c);a++)for(let b=floor((z-r)/c);b<=floor((z+r)/c);b++){const k=a*57.3+b*131.7+s;if(hs(k,1)>.62)continue;const q=[(a+hs(k,2))*c,(b+hs(k,3))*c];if(hypot(q[0]-x,q[1]-z)<r)L.push({x:q[0],z:q[1],id:k,size:.6+hs(k,4)*.8,kind:hs(k,5)<.4?'crazy':hs(k,5)<.7?'bighead':'ghost'})}return L}
// one crumb and the ants that know it. st 0 nobody knows, 1 a scout has it, 2 the line, 3 it is finished, 4 wiped: they search in circles
export function antStep(q,a,dt,R,mem){const s=q.ants??={st:0,n:0,P:0,t:0,first:null},w=q.f.ant*(1-(q.cover||0)*.95),day=antDay(a);s.t+=dt;
  if(s.st==0){if(!w||q.g<=0||!day)return s;s.nests??=nestsNear(q.x,q.z,9,q.room);let r=0,best=null,m=0;for(const n of s.nests){const d=hypot(n.x-q.x,n.z-q.z)+abs(q.h||0),p=n.size*exp(-d/4.5)*(mem?.[n.id]?.[floor(q.x)+','+floor(q.z)]?3:1);r+=p;if(p>m){m=p;best=n}}
    if(best&&R()<1-exp(-.11*r*day*w*sqrt(cl(q.g/2,.05,4))*dt)){s.st=1;s.t=0;s.n=1;s.nest=best;s.d=max(.4,hypot(best.x-q.x,best.z-q.z)+abs(q.h||0));s.first??=0;s.found=1}else s.wait=(s.wait||0)+dt}
  // it drinks a little, walks home at two and a half centimetres a second and lays the first scent
  else if(s.st==1){if(q.gone){s.st=4;s.t=0;return s}if(s.t>1.5+s.d/.025/60){s.st=2;s.t=0;s.P=.12;s.n=2}}
  else if(s.st==2){if(q.gone){s.st=4;s.t=0;return s}const cap=(14+190*(1-exp(-q.g*w/2.6)))*s.nest.size**.4*day/.8;s.P+=(s.P*.28*w*cl(q.g/.4)-.03*s.P*s.P)*dt*(day>.05?1:0)-s.P*.05*dt*(1-cl(day*4));const N=min(190,cap)*(1-exp(-s.P*.9));s.n+=(N-s.n)*(1-exp(-dt/2.5));s.max=max(s.max||0,s.n);if(!q.keep)q.g-=s.n*.00015*dt;if(mem){(mem[s.nest.id]??={})[floor(q.x)+','+floor(q.z)]=1}
    if(q.g<=0){q.gone=1;s.st=3;s.t=0}else if(!a.indoor&&(a.rain>.45||(a.soon||0)>.6)){s.st=5;s.t=0}} // they go in before it falls
  else if(s.st==3){s.n*=exp(-dt/5);if(s.n<.6){s.n=0;s.st=0}}
  else if(s.st==4){if(s.t>5)s.n*=exp(-dt/4);if(s.n<.6||s.t>24){s.n=0;s.st=0}}
  // rain outside: the line breaks off; the nest carries its eggs up the wall until it is dry
  else if(s.st==5){s.n*=exp(-dt/(a.rain>.3?1.5:3));if(a.rain<.1&&!(a.soon>.1)&&s.t>15){s.n=0;s.st=0}}
  return s}
// a meal somebody left (js/more/eat.js list()): f.sweet and f.meat 0..1, f.left 0..1, f.covered. -> kind, how much an ant or a fly cares, grams
export const meal=f=>{const s=f.sweet||0,m=f.meat||0,cup=f.kind=='drink',l=max(0,f.left||0),stain=!l&&f.dirty;return{kind:cup?'cup':'dish',ant:cl(.95*s+.22*m+.04),fly:cl(.28*s+.95*m+.05,0,1.1)*(cup?.6:1),bird:cup?0:.5,g:(cup?12:60)*(l||(stain?.03:0)),cover:f.covered?1:0}};
/** a nest at the foot of a wall while water stands: how many climb the wall with white eggs */
export const flood=(wet,rain)=>rain>.3&&wet>.55?floor(26*ss(.55,.95,wet)):0;

// ---------- flies ----------
export const flyDay=a=>{const u=a.h-SUN.up,d=light(a.h);return a.cold?0:(d<.3?0:ss(-.2,1.2,u)*(1-.55*ss(8,11.2,u))*(1-ss(11.7,12.2,u))*(1-.45*ss(.8,.98,heat(a.h,a.rain))))*(a.indoor?1:1-ss(.15,.5,a.rain))};
export const flyWant=(q,a)=>q.gone?0:16*q.f.fly*sqrt(cl(q.g/q.f.g,0,2))*flyDay(a)*(1-(q.cover||0))*(1-.92*(q.fan??a.fan??0));
export function flyStep(q,a,dt){const w=flyWant(q,a);q.flies??=0;q.flies+=(w-q.flies)*(1-exp(-dt/(w>q.flies?3.5:1.2)));if(q.flies<.35&&w<.35)q.flies=0;return q.flies}

// ---------- lamps, moths and the cicak ----------
/** L={lit 0..1, m moths, g: gecko or null}; swarm = flying ants rise in the evening after rain */
export function lampStep(L,a,dt,R,swarm=0){const night=1-light(a.h),on=L.lit&&night>.55&&!a.cold;L.m??=0;L.al??=0;const w=on?(5+hs(L.seed||0,2)*7)*(1-.85*ss(.2,.7,a.rain))*(a.indoor?.35:1):0,wa=on?swarm*46*(a.indoor?.25:1):0;L.m+=(w-L.m)*(1-exp(-dt/(on?9:1.2)));L.al+=(wa-L.al)*(1-exp(-dt/(on?6:1.5)));
  const G=L.geckos??=[...Array(1+(hs(L.seed||0,7)<.4?1:0)).keys()].map(i=>({seed:(L.seed||0)*3.1+i,hunger:.4+hs(L.seed||0,8+i)*.5,here:0,bold:hs(L.seed||0,11+i)}));const prey=L.m+L.al*.4;
  for(const g of G){g.hunger=min(1,g.hunger+dt*.0011);if(!g.here){if(on&&prey>1.5&&R()<1-exp(-dt*.16*(.3+g.hunger)*(.6+g.bold)))g.here=1}else if(prey>1&&on){if(R()<1-exp(-dt*.05*min(1,prey/6)*(.2+g.hunger))){g.ate=(g.ate||0)+1;g.hunger=max(0,g.hunger-.09);if(L.m>1)L.m--;g.caught=1}if(g.hunger<.06&&R()<dt*.05)g.here=0}else if(R()<1-exp(-dt*.35))g.here=0}return L}
/** flying ants: the first still evening hours after a wet afternoon */
export const swarm=(h,rain,wet)=>rain<.12&&wet>.18?ss(SUN.down-.1,SUN.down+.5,h)*(1-ss(SUN.down+2,SUN.down+3.2,h))*ss(.18,.5,wet):0;

// ---------- other small ones: a number 0..1 how much the place suits them now ----------
export const suits={butterfly:(a,flowers)=>flowers*ss(.6,1,light(a.h))*(1-ss(.05,.2,a.rain))*(1-.4*heat(a.h)),dragonfly:(a,water)=>water*ss(.7,1,light(a.h))*(1-ss(.05,.25,a.rain)),
 mosquito:(a,drain)=>drain*max(0,1-abs(a.h-SUN.down-.2)/1.1)*(1-ss(.3,.7,a.rain)),roach:(a,food)=>food*(1-ss(0,.25,light(a.h)))*(1-ss(.3,.8,a.rain)*.6),
 snail:a=>ss(.3,.6,a.wet)*(1-ss(.35,.9,light(a.h))*.75*(1-ss(.2,.5,a.rain))),toad:(a,drain)=>drain*ss(.25,.6,a.wet)*(1-ss(.05,.4,light(a.h)))};

// ---------- birds: needs, nature, places ----------
/** b bold, l lively, s sociable, g greedy, n noisy: 0..1, for life */
export const nature=seed=>({b:hs(seed,11),l:hs(seed,12),s:hs(seed,13),g:hs(seed,14),n:hs(seed,15)});
/** how near you may come (metres), by kind and nature. Same bird, same answer, with a little mood of the day */
export const KEEP={mynah:4.2,pigeon:2.2,sparrow:3,crow:6.5,dove:4.6,swallow:5};
export const keeps=(kind,N,o={})=>KEEP[kind]*(1.45-.9*N.b)*(1+(o.speed>3?.7:o.speed>1.8?.3:0))*(1+.5*(o.fright||0))*(o.crouch?.7:1)*(1-.3*(o.fed||0))+(o.mood||0);
// what the kind lives from: food it takes, whether it wants a crowd at night, wires or trees
export const BIRD={mynah:{food:['grass','bird','crow'],crowd:1,pair:1,own:.9},sparrow:{food:['bird','grass'],crowd:.5,pair:0,own:.1},pigeon:{food:['bird'],crowd:.7,pair:0,own:0},crow:{food:['crow','bird'],crowd:.8,pair:0,own:.3},dove:{food:['grass','bird'],crowd:.1,pair:1,own:.8}};
const sum=n=>{let s=0;for(const k in n)s+=n[k];return s};
export class Mind{constructor(kind,seed,x,z,mate=null){this.kind=kind;this.k=BIRD[kind];this.seed=seed;this.N=nature(seed);this.home=[x,z];this.x=x;this.z=z;this.mate=mate;this.need={hunger:.3+hs(seed,1)*.4,tired:.2,heat:0,wet:0,fear:0};this.at=null;this.t=0;this.fr={};}
  /** places: [{id,x,z,grass,food (Larder entry), shade, shelter, roost, high, n:{kind:count}, danger}] */
  score(p,a){const n=this.need,N=this.N,k=this.k,li=light(a.h),dark=1-li,d=hypot(p.x-this.x,p.z-this.z),far=hypot(p.x-this.home[0],p.z-this.home[1]);let food=0;for(const f of k.food)food=max(food,f=='grass'?(p.grass||0)*.62*(1-.5*dark):p.food&&!p.food.gone?(p.food.f[f]||0)*min(1,.45+sqrt(p.food.g/p.food.f.g)*.55):0);
    const same=(p.n?.[this.kind]||0)-(this.at===p?1:0),mate=this.mate&&this.mate.at===p?1:0,strange=max(0,same-mate);
    let s=(n.hunger*(1+.4*N.g))*food*2.1*max(.04,ss(.04,.22,li))+n.heat*(p.shade||0)*1.1+n.wet*(p.shelter||0)*1.8+(this.at===p?.22+(1-N.l)*.22:0)-.6*(1-exp(-d/95))-max(0,far-60)/90*li-(p.danger||0)*(1.5-N.b)-(p.high?0:.12*li*max(0,sum(p.n)-(this.at===p?1:0)-4))-n.fear*(p.high?0:1.4)-(this.fr[p.id]||0)*.8;
    s+=(p.high?.75:0)*li*(1-n.hunger)*(1-n.hunger);                               // fed: up on a ledge or a wire, to rest and look
    s+=k.pair*mate*.55*li-k.own*min(3,strange)*.55*li*(1-n.tired*dark);                 // by day a pair keeps others off
    s-=li*(p.roost||0)*.7;                                                              // awake, a roost is only a tree without food
    s+=dark*(.08+1.5*n.tired)*((p.roost||0)*2.6+k.crowd*min(1,same/8)*2.4+(p.high?.6:-1.2));  // when it gets dark: high up, and not alone
    return s}
  tick(dt,a,places,R){const n=this.need,li=light(a.h),p=this.at;let food=0;if(p&&li>.2)for(const f of this.k.food)food=max(food,f=='grass'?(p.grass||0)*.62:p.food&&!p.food.gone?p.food.f[f]||0:0);
    n.hunger=cl(n.hunger+dt*(li>.2?.0045:.0012)-dt*food*.017*(1-(a.rain>.5?.7:0)));n.tired=cl(n.tired+dt*(li>.35?.0011:p?.roost||p?.high?-.0016:0));n.heat=heat(a.h,a.rain)**2;n.wet=p?.shelter?a.rain*.5:a.rain;n.fear=max(0,n.fear-dt*.12);for(const k in this.fr){this.fr[k]-=dt*.004;if(this.fr[k]<=0)delete this.fr[k]}
    if(food&&p.food&&!p.food.keep){p.food.g-=dt*.05*(this.kind=='sparrow'?.4:1);if(p.food.g<=0)p.food.gone=1}
    this.t-=dt;if(this.t>0&&n.fear<.4)return null;this.t=1+R()*(5-3*this.N.l);let best=p,m=p?this.score(p,a):-9;for(const q of places)if(q!==p){const s=this.score(q,a)+(R()-.5)*.08;if(s>m+.12){m=s;best=q}}
    if(best===p)return null;if(p?.n)p.n[this.kind]--;(best.n??={})[this.kind]=(best.n[this.kind]||0)+1;this.at=best;this.x=best.x;this.z=best.z;return best}
  scare(k=1,place=this.at){this.need.fear=cl(this.need.fear+k*(1.1-.6*this.N.b));this.t=0;if(place)this.fr[place.id]=cl((this.fr[place.id]||0)+.5*k)}
  leave(){if(this.at?.n)this.at.n[this.kind]--;this.at=null}}
/** what a bird on the ground does next: [act, seconds]. Looking round 28% and moving 12% of the time, the rest eating, standing, preening */
export function next(kind,o,R){const eat=o.food?.42+.2*o.hunger:.06,look=.28,move=.12,W=[['look',look,1.4],['move',move,.9],['eat',eat,1.5],['preen',o.wet?.22:.09,3.5],['rest',max(.05,1-look-move-eat-.09),2.2]];let s=0;for(const w of W)s+=w[1]/w[2];let r=R()*s;for(const w of W)if((r-=w[1]/w[2])<0)return[w[0],w[2]*(.5+R())];return['look',1]}
/** barn swallows (visitors from September to April) hunt while there is light and air to fly in, then line up on the wires. Each has its own idea of 'too dark' */
export const onWire=(i,a)=>{const own=.10+.52*hs(i,21);return light(a.h)<own||a.rain>.35+.4*hs(i,22)};
export const season=month=>month>=9||month<=4?1:.15;
