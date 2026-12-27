// What is heard where: weather, nature, streets, rooms, doors, motors and shoes. The sounds themselves are in js/snd.js.
// A set says its own sounds in `snd:{room,amb,now}` (S/r4/sounds.md); a room without that gets those of its kind (KIND).
import * as E from '../snd.js';
import {LITE} from '../lite.js';
import * as Far from './sounds_far.js';
import * as Near from './sounds_near.js';
const {min,max,abs,hypot,random,cos,sin,sign}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0];
let deepNow=false,A,St={old:0,big:0,built:0,tin:9e9,shops:[],road:99},slow=0,far=0,T=0,now=[],car=null,v0=0,load=0,honk=0,brk=0,room=null,due={};
// beds that belong to the sky or the street: they live on when the player goes in, only muffled
const sky={};function bed(k,v,o={}){let h=sky[k];if(v<.004&&(!h||h.dead))return;if(!h||h.dead){h=sky[k]=E.amb(o.n||k,{v:0,out:o.out??true,at:o.at,far:o.far});h.sky=1}if(o.at)h.move(...o.at);h.set(v,o.tc||.8)}
const stop=k=>{sky[k]?.end(.8);delete sky[k]};

// ---------- rooms ----------
const FLOOR={fkopi:'tile',fterr:'tile',ftile:'tile',fvinyl:'tile',fwood:'wood',fcement:'pave',fsoil:'soil',fgrass:'grass',carpet:'carpet'};
const KIND={cafe:{amb:[['fan',0,0,.75],['fan',2,-3,.35]]},home:{amb:[['fan',0,0,.7]]},office:{amb:[['office',0,0,.8]]},bank:{amb:[['office',0,0,.6],['crowd_small',0,0,.4]]},clinic:{amb:[['aircon']],now:[['page',22,-2,-2,.5],['monitor',19,2,-3,.6]]},shop:{amb:[['fan',0,0,.6]],now:[['bag',24,0,-2,.4]]},lobby:{amb:[['aircon']],now:[['lift',50,0,-3,.7]]},classroom:{amb:[['crowd_class',0,1,.6],['fan',0,0,.6]]},workshop:{amb:[['workshop',0,-1,.8]]},factory:{amb:[['factory',0,-1,.8]]},studio:{amb:[['aircon']]},gym:{amb:[['gym',0,0,1]]},coffee:{amb:[['aircon',0,-2,.7]],now:[['blender',50,0,-3,.4]]},bar:{amb:[['crowd_bar',0,0,.6]]},worship:{amb:[['fan',0,0,.4]]},market:{amb:[['crowd_market',0,0,.8]]},mall:{room:'hall',amb:[['crowd_mall',undefined,undefined,.8],['aircon']]},restaurant:{amb:[['fry',0,-4,.35],['fan',0,0,.5]]},cave:{room:'cave',amb:[['cave']]}};
const PLACE=[[/bowl/,{room:'hall',amb:[['bowling',0,-6,.7]]}],[/arcade/,{room:'hall',amb:[['arcade',0,-2,.8]]}],[/\bp_ktv|karaoke/,{room:'dry',amb:[['ktv'],['aircon']]}],[/\bp_cinema|\bcinema\b/,{room:'big',amb:[['cinema'],['aircon']]}],[/cave|tokong/,{room:'cave',amb:[['cave']]}],[/badminton|shd_court/,{room:'hall',now:[['shuttle',3,2,-3,.7],['cheer',50,0,-4,.4]]}]];
// a cinema, a cave and a court are entered as kind 'home' too: only a set for a house is a home
const HOUSE=/^(terrace|small|semi|flat|big|low|hut|shop)$/,kd=r=>r.room=='coffee'?'coffee':r.kind!='home'?r.kind:r.b?.place||r.set&&!r.set.for?.some(f=>HOUSE.test(f))?(r.set?.for||[]).find(f=>f.startsWith('k:'))?.slice(2)||'place':'home';
const kindOf=r=>r.set?.snd?r.set.snd:(PLACE.find(([q])=>q.test($j([r.b?.place,r.b?.lm,r.b?.set?.id],' ')))||[])[1]||KIND[kd(r)]||{};
const openAir=r=>r?.set?.snd?.room=='open'||r?.set?.shell?.roof=='none';
const roomOf=(r,k)=>k.room||(openAir(r)?'open':kd(r)=='home'?'dry':((r.W||6)*(r.D||8)>170||(r.H||3)>5?'hall':/tile|terr|kopi|cement/.test(r.set?.shell?.floor||'')||/cafe|coffee|clinic|shop/.test(kd(r))?'tile':'room'));
function door(r,out){const k=kd(r),p=r.b?.place||'',v=out?.8:.6;if(openAir(r)||/worship|cafe|cave|market/.test(k)||/cave/.test(p))return;const n=k=='mall'||/cinema|bowl|arcade/.test(p)?'door_slide':/home/.test(k)?(out?'door_wood':'door_shut'):/shop|office|bank|clinic|coffee|restaurant|lobby|gym|bar/.test(k)?'door_glass':out?'door_wood':'door_shut';E.fx(n,{v});if(k=='coffee'||k=='shop'&&random()<.4)E.fx('bell_shop',{v:.6,wait:.15})}
function entered(r){if(!r)return;E.quietAll(h=>!h.sky);for(const k of['river','market'])stop(k);E.ears(A.P?.o.x||0,A.P?.o.z||0,A.yaw,true);let k=kindOf(r);if(kd(r)=='worship'&&!r.set?.snd&&Far.temple(r.name||r.b?.n||'')=='chinese')k={amb:[['temple_room',0,-2,.6],['fan',0,0,.3]],now:[['sticks',50,1.2,-2,.3]]};room=r;E.echo(roomOf(r,k));for(const[n,x,z,v]of k.amb||[])E.amb(n,{v:(v??(typeof x=='number'&&z===undefined?x:1)),at:z===undefined?undefined:[x,z],out:false});now=(k.now||[]).map(([n,e,x,z,v])=>({n,e,at:z===undefined?undefined:[x,z],v:v??1,t:T+rnd(.2,1)*e}));door(r,0);E.passing([])}
function left(){if(room)door(room,1);E.quietAll(h=>!h.sky);now=[];room=null;E.echo('open')}

// ---------- walls between the ear and a sound ----------
function wall(x,z){const r=A.inside,o=A.P?.o;if(!o)return 0;const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz);if(d<1.2)return 0;let n=0;
  if(r){if(r.kind=='mall')return 0;for(const w of r.solid||[]){if(!(w[5]>1.9)||w[3]>.4)continue;const c=cos(w[4]),s=sin(w[4]),a=o.x-w[0],b=o.z-w[1],v=a*s+b*c,V=v+dx*s+dz*c;if(v*V>=0)continue;const t=v/(v-V),u=(a+dx*t)*c-(b+dz*t)*s;if(abs(u)<w[2]/2)n++}return min(.9,n*.5)}
  for(let i=1;i<5;i++){const q=i/5,X=o.x+dx*q,Z=o.z+dz*q;if(A.W.nearB(X,Z,0).some(b=>b.p&&A.W.pip(b.p,X,Z)))n++}return min(.85,n*.35)}

// ---------- outside: which town noise belongs here ----------
const BIKE=/bike|kapcai|scooter|moto/;
function look(){const W=A.W,o=A.P.o,h=A.hr(),x=o.x,z=o.z,B=W.nearB(x,z,70,1),old=hypot(x-505,z-90)<420,r=W.roadAt(x,z,90),big=r?(r.r.c<5?1:r.r.c<6?.7:.4)*cl(1.15-r.d/90):0;St={old,big,built:min(1,B.length/14),tin:9e9,market:null,water:null,shops:[],road:r?.d??99};
  for(const b of B){const c=[(b.x0+b.x1)/2,(b.z0+b.z1)/2];if(b.R?.roof==2)St.tin=min(St.tin,max(0,hypot(max(b.x0-x,0,x-b.x1),max(b.z0-z,0,z-b.z1))));const p=$j((b.pl||[]).map(p=>$c([0," ",1],p[0],p[1]||'')),' ');if(/night market|pasar malam/i.test(p)?h>=19||h<.5:/\bmarket\b|\bpasar\b/i.test(p)&&!/super|mini|mart\b|lane|artisan|night|waffle/i.test(p)&&h>=5.5&&h<13.5&&!Near.MARKET(...c,9))St.market=[cl(x,b.x0,b.x1),cl(z,b.z0,b.z1)];if(b.in&&b.E&&St.shops.length<20)St.shops.push(b)}
  if(W.isWater)out:for(const d of[6,16,30])for(let a=0;a<6.2;a+=.785)if(W.isWater(x+cos(a)*d,z+sin(a)*d)){St.water=[x+cos(a)*d,z+sin(a)*d];break out}}
// front of a shop, for its shutter
function front(b){const e=b.E[b.front]||b.E[0];return[e.x+e.L/2*e.nz,e.z-e.L/2*e.nx]}

function context(){const st=A.sky.st,W=A.more.MORE.weather,r=A.inside,h=A.hr(),o=A.P.o,rain=cl(st.rain||0),wind=cl(st.wind||0),nt=cl(st.night||0),open=!r||openAir(r),cov=!r&&!!W?.covered?.(o.x,o.z),c=!r&&!!A.car,bike=c&&BIKE.test(A.car.k||''),shell=r?.set?.shell||{},deep=r&&(r.kind=='mall'||/cave|p_cinema|p_ktv|arcade|bowl/.test([r.b?.place,r.b?.set?.id].join())),tin=/zinc|metal|tin/.test(shell.roof||'')||r?.kind=='workshop'||r?.kind=='factory';deepNow=!!deep||r?.b?.place=='lostworld';
  // the street through the wall, a window, or the glass of the car
  E.street(...(open?(c&&!bike?[.42,1500]:[1,16000]):deep?[.05,320]:tin?[.5,1700]:[.30,850]));if(!r)E.echo(cov?'five':'open');
  const R=rain**.7;
  bed('rain_road',open?R*(c&&!bike?.7:cov?.6:.8)*(.35+.65*cl(rain*2)):deep?0:R*.8);bed('rain_soft',open?.45*cl(rain*4)*(1-.7*rain):0);
  bed('rain_tin',!r?cov?R*.55:!c&&St.tin<14?R*.35*(1-St.tin/14):0:0);bed('roof',r&&!open?(tin?R*.95:r.kind=='mall'?R*.10:0):0,{n:'rain_tin',out:false});bed('rain_window',r&&!open&&!deep&&!tin?R*.5:0,{out:false});bed('rain_car',c&&!bike?R*.7:0,{out:false,tc:.3});
  bed('rain_umbrella',open&&!cov&&W?.umbrella?.()&&!c?R*.9:0,{out:false,tc:.25});
  const calm=rain>.5?.35:1;bed('wind',cl((wind-.10)*1.25)*(cov?.6:1),{tc:1.5});bed('leaves_wind',cl((wind-.05)*1.5)*(St.old?.45:1)*(1-.5*rain),{tc:1.5});
  // nature by the clock: birds before and after sunrise, insects from dusk, frogs when the ground is wet
  const dawn=cl(1-abs(h-6.7)/1.3),day=h>7.3&&h<19?1:0,wild=1-.6*St.built*(St.old?1:.5);
  bed('birds_dawn',dawn*.75*wild*calm,{tc:2});bed('birds_day',day*(h>17.8?.9:.55)*wild*(1-rain),{tc:2});bed('cicadas',cl(1-abs(h-19.15)/.6)*wild*calm*(St.old?.35:.8),{tc:3});bed('insects',cl((nt-.3)*1.6)*(.30+.55*wild)*(1-.6*rain)*(1-.65*dawn),{tc:2});bed('frogs',cl((nt-.3)*1.6)*cl((st.wet||0)*1.2+(St.water?.35:0))*wild*.7*(1-.5*rain),{tc:2});
  const busy=(h<5.5?.25:h<7?.6:h>22.5?.45:1);bed('city',busy*(.25+.5*St.big+.25*(St.old?1:0))*(c?.4:.8),{tc:1.5});
  if(!r){if(St.market)bed('market',.9*calm,{n:'crowd_market',at:St.market,far:20});else if(sky.market)stop('market');if(St.water)bed('river',.8,{at:St.water,far:9});else if(sky.river)stop('river')}
  // what the shoes stand on
  const kind=r&&kd(r),P=A.P,id=P?.plan?.body||P?.id||'',home=r&&(kind=='home'||kind=='worship'&&!deep),shoe=home?'bare':/f_c6|f_i1|f_i3/.test(id)?'heel':/m_i2|m_i3|m_i4|f_io|m_co/.test(id)?'lth':/f_m1|f_c1|m_c4/.test(id)?'slip':'snk';
  const on=r?r.set?.snd?.on||(kind=='mall'?'tile':/p_cinema|p_ktv/.test(r.b?.place||'')?'carpet':FLOOR[shell.floor]||(kind=='home'||kind=='cafe'||kind=='shop'||kind=='office'?'tile':kind=='farm'?'soil':'pave')):cov?'tile':St.road>13&&!St.old&&St.built<.5?'grass':'pave';
  E.ground({on,shoe,wet:open&&!cov?cl(st.wet||0):0,v:1})}

// ---------- small sounds at random times ----------
const each=(k,a,b)=>{due[k]??=T+rnd(.2,1)*b;if(T<due[k])return false;due[k]=T+rnd(a,b);return true},round=(d0,d1)=>{const a=rnd(0,6.283),d=rnd(d0,d1),o=A.P.o;return[o.x+cos(a)*d,o.z+sin(a)*d]};
function small(){const h=A.hr(),st=A.sky.st,r=A.inside;
  for(const e of now)if(T>e.t){e.t=T+e.e*rnd(.4,1.7);E.fx(e.n,{at:e.at||round(2,4),v:e.v})}
  if(r&&!openAir(r))return;
  if(!r){const m=h>7.3&&h<10.3,n=h>17.8&&h<22;if((m||n)&&St.shops.length&&each('shut',16,55))E.fx(n?'shutter_down':'shutter_up',{at:front(pick(St.shops)),v:.8});if((st.wet||0)>.4&&st.rain<.1&&each('drip',1.2,4)&&A.more.MORE.weather?.covered?.(A.P.o.x,A.P.o.z))E.fx('drip',{at:round(1.2,3),v:.8})
    // under the five-foot way: what the open shops are doing, one small sound now and then, from their doors
    if(h>9&&h<18&&St.shops.length&&each('shopdo',13,42)&&A.more.MORE.weather?.covered?.(A.P.o.x,A.P.o.z)){const o=A.P.o,f=St.shops.map(front).map(p=>[hypot(p[0]-o.x,p[1]-o.z),p]).filter(q=>q[0]<16);if(f.length)E.fx(pick(['broom','paper','box','coin','sewing','scissors','stool','pot','drawer','tape','page','bag'].filter(n=>E.has(n)||n=='stool')),{at:pick(f)[1],v:.45,own:1})}
    // an upstairs window on a free evening: mahjong tiles are washed
    if((A.S.cal?.w>4||A.S.cal?.w==4)&&h>20&&h<23.5&&St.built>.2&&each('mahjong',45,130))E.fx('tiles',{at:round(12,24),v:.55,far:8,lp:2600})
    if((h>21||h<6)&&!St.old&&each('dog',50,170))E.fx('dog',{at:round(35,70),v:.6});if(h>6.5&&h<19&&st.rain<.2&&each('koel',60,190))E.fx('koel',{at:round(22,50),v:.8});if((h>19||h<6)&&St.built>.3&&each('gecko',35,120))E.fx('gecko',{at:round(3,8),v:.6});if(h>6.5&&h<20&&each('uncle',70,220))E.fx('bell_bike',{at:round(12,25),v:.6})}}

// ---------- motors ----------
let pt=0;const last=new Map;
function motors(dt){const c=A.inside?null:A.car;if(c!==car){if(car&&!A.inside){E.drive(null);if(!BIKE.test(car.k||''))E.fx('door_car',{v:.7,wait:.1,out:true})}if(c&&!BIKE.test(c.k||''))E.fx('door_car',{v:.7,out:false});if(c)E.fx('car_start',{v:BIKE.test(c.k||'')?.4:.6,wait:.45,out:false,rate:BIKE.test(c.k||'')?1.5:1});car=c;v0=c?abs(c.v):0;load=0;T0=T}
  if(car&&T-T0>.9){const v=abs(car.v||0),a=(v-v0)/max(dt,.004);v0=v;load+=(cl(a/3.2+(v>1?.12:0))-load)*min(1,dt*5);if(a<-7.5&&v>4&&T>brk){brk=T+3;E.fx('brake',{out:false,v:cl(v/14)*(1-.6*(A.sky.st.wet||0))})}E.drive({v,bike:BIKE.test(car.k||''),load,wet:A.sky.st.wet||0})}
  if((pt-=dt)>0)return;pt=.1;if(A.inside)return;const o=A.P.o,L=[];for(const q of A.traffic?.c||[]){const d=hypot(q.x-o.x,q.z-o.z);if(d<60&&q.kind!='bicycle'&&q.g?.visible!==false){if(abs(q.v)>.8)L.push([d,q]);
      // stopped behind somebody who stands on the road: first patience, then the horn
      if(d<8&&!A.car&&abs(q.v)<.5&&(o.x-q.x)*sin(q.yaw)+(o.z-q.z)*cos(q.yaw)>d*.8){q.wait_=(q.wait_||0)+.1;if(q.wait_>2.2&&T>honk){honk=T+rnd(5,9);q.wait_=0;E.fx(BIKE.test(q.k||'')?'horn_bike':'horn',{at:[q.x,q.z],v:.6})}}else if(q.wait_)q.wait_=0}}
  L.sort((a,b)=>a[0]-b[0]);E.passing(L.slice(0,LITE?2:3).map(([,q])=>({c:q,x:q.x,z:q.z,v:abs(q.v),bike:BIKE.test(q.k||''),big:/bus|lorry|foodtruck/.test(q.kind||'')})),A.sky.st.wet||0)}
let T0=0;
// steps of people who walk close by; in a room the waiter and the aunties too, on the floor of the room
const ground_=()=>{const f=E.state().foot.on;return f=='carpet'||f=='wood'||f=='soil'?f:f=='pave'?'pave':'tile'};
function others(dt){if(A.car)return;const o=A.P.o;let n=0;for(const P of A.inside?A.inside.people||[]:A.peds||[]){const p=P.o?P:P.root?.position?(P.snd_??={id:P.id||P.plan?.body||'',root:P.root,get o(){return this.root.position}}):null;if(!p)continue;const d=hypot(p.o.x-o.x,p.o.z-o.z);if(d>6||n>2)continue;const q=last.get(p)||{x:p.o.x,z:p.o.z,s:random()};q.s+=hypot(p.o.x-q.x,p.o.z-q.z);q.x=p.o.x;q.z=p.o.z;last.set(p,q);n++;if(q.s>.68){q.s=0;E.walk({at:[q.x,q.z],on:A.inside?ground_():E.state().foot.on=='grass'?'grass':'pave',shoe:(p.id||'').includes('m')?'slip':'snk',wet:A.inside?0:A.sky.st.wet||0,v:.55})}}if(last.size>40)last.clear()}

export default {name:'sounds',
  init(a){A=a;Far.init(a);Near.init(a);const L=['@tv','stir','shutter_up','shutter_down','crash','brake','door_glass','step_splash','wings','chicken'],go=()=>{const n=L.shift();if(n){E.warm(n);setTimeout(go,200)}};setTimeout(go,400);self.__small=LITE;E.walls((x,z)=>{try{return wall(x,z)}catch{return 0}})},
  tick(dt){if(!A.P||!A.Snd.on)return;T+=dt;if((far-=dt)<0){far=2;if(!A.inside)look();E.need('steps')}if((slow-=dt)<0){slow=.25;context();small();Near.tick(.25,{open:!A.inside,car:!!A.car&&!BIKE.test(A.car.k||''),rain:cl(A.sky.st.rain||0)});Far.tick(.25,{deep:deepNow,hush:A.inside&&openAir(A.inside)})}motors(dt);others(dt)},
  entered,left,
  // money, then what it buys: the till or a card, then paper, plate, cup or bag
  bought(it){if(!it||it.stolen)return;const n=(it.n||'').toLowerCase(),rm=it.rm??it[1]??0;if(rm>0)E.fx(rm<8?'coin':rm<60?'notes':'card',{v:.8});if(rm>=8)E.fx('till',{wait:.5,v:.7});const w=.8;if(/kopi|coffee|tea|teh|milo|juice|drink|cendol|soya/.test(n))E.fx(it.later?'bag':'cup',{wait:w});else if(/ticket|paper|book|card|magazine/.test(n))E.fx('paper',{wait:w});else if(/beer|water|bottle/.test(n))E.fx('bottle',{wait:w});else E.fx(it.kind=='food'&&!it.later?'plate':'bag',{wait:w})},
  // o: {d metres, x,z the way to it, wait seconds}. The clip is fetched during the wait
  thunder({d=3000,x=1,z=0,wait=0}){if(!A)return;const near=d<1500,k=cl(1-d/9000,.12,1);E.need('town');setTimeout(()=>{if(!A.Snd.on||document.hidden)return;const o=A.P?.o||{x:0,z:0},at=[o.x+x*40,o.z+z*40],q={at,own:1,out:true};if(near){E.fx('thunder_near',{...q,v:.55+.45*k});E.fx('thunder_far',{...q,wait:1.1,v:.6,rate:.9})}else E.fx('thunder_far',{...q,v:.25+.75*k*k,lp:300+2600*k*k,rate:rnd(.8,1)})},wait*1e3)},
  // for tests: what is heard now
  now:()=>({...E.state(),St:{...St,shops:St.shops?.length},room:room?.kind,sky:Object.fromEntries(Object.entries(sky).map(([k,h])=>[k,+h.v.toFixed(2)]).filter(q=>q[1]>0)),now:now.length})};
