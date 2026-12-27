// What carries over the roofs: the call to prayer, temple bells, a school at break, the train. Each at its real hour and from its real place, once, then silence.
// Recordings: snd/call.m4a (a real call in Tanah Rata, 70 km from Ipoh), snd/folk.m4a (bells of two Hindu temples in Kuala Lumpur, fortune sticks in a Penang temple, school yards). Fetched when the first one is due.
// The call is never cut, never mixed with a joke and never looped: five whole phrases, and the songs keep still as long as it lasts.
import * as E from '../snd.js';
import {bells,schoolDay,own} from '../school_times.js';import {TRAINS,BACK,RAILS,along} from './transit_time.js';
const {hypot,sin,cos,tan,acos,atan,asin,abs,PI}=Math,R=PI/180,rnd=(a,b)=>a+Math.random()*(b-a);
// x,z in metres, from the open map data of the game (places.json)
const MOSQUE=[2150,-768,-2112,1175,-2493,5150,-2118,6136,-1641,-1933,-1114,-2609,-1099,-1465,-818,-6685,-967,-3105,-801,-2403,-672,1996,-906,3859,-282,-8171,-352,-7225,-363,-3700,-458,-2063,-138,3229,-156,3779,-464,6863,356,-6855,290,132,439,820,507,-4310,516,-294,826,428,606,4667,1372,-8088,1033,-2271,1122,510,1446,6977,2680,-6598,2725,-2437,2866,-1196,2583,4846,3802,-5761,3932,2398,4450,-4998,4246,2378,4002,2827,4529,-3184,4515,2128,5228,-4490,5482,1876,5440,3247,5869,-2942,5970,865,5865,1771,5744,2037,5770,2876,5534,6085,6412,1668,6451,6418,6336,6914,6587,2431,7068,-1956,7454,-1320,7799,-6532,7840,-1612,8076,-7054,8061,-6569,8175,-4054,8302,-846,8604,-4437,9307,-7864,9631,-6302,-3012,3489,-3057,6930,-653,3472,9763,-4702],HINDU=[2458,-900,-4316,6862,-3332,-3537,-3432,383,-2729,-244,-2311,3732,-1679,-5007,-1894,-982,-1753,-72,-1834,718,-853,637,-638,840,-982,554,-143,-18,-12,880,-327,1177,-295,1592,1238,-1223,1980,5554,2703,-2246,2542,-1481,3567,-1970,7542,-6000,8544,-3318,9278,-7749,9398,-6475,9195,-6213,9186,-5944,9656,-8075,-1036,1910,-809,1240,161,817,-1362,620,-772,-4587,-664,620,3124,-6655,4911,-8105,9692,-7838,-1986,-49],CHINESE=[-4597,2686,-2063,-4094,-2175,1594,-2097,4733,-1852,683,-1114,-618,-1451,377,-350,6482,317,1078,868,-3008,701,-130,661,403,1207,6077,1636,-3785,2900,-5193,2959,-152,2666,984,3973,2140,3946,5263,4299,-2084,4764,2804,4538,3442,4562,3816,4743,4307,4542,7298,5508,3761,5622,3941,6294,-5014,6962,-3820,6788,-3211,7459,-2169,7476,-1496,7502,826,7649,894,8846,-3991,9197,-5190,-2433,3714,-67,813,945,924,504,1859,715,2408,784,2266,1150,-3660,1359,-3400,1220,-1228,1192,1360,1720,1424,1580,1771,3650,2049,4021,-2073,4065,-821,4026,4208,4397,5873,4660,3736,5306,-2781,5908,-1865,5747,254,6772,-3331,7084,591],SCHOOL=[5786,-2941,1220,-3828,1641,3037,3930,-6369,4701,-3512,5032,-3660,5356,6894,6207,-4389,1340,1024,2769,-5824,-113,502,352,-3405,-3632,5264,-546,-5889,-200,-2397,-468,76,84,-6507,170,-1971,1205,-8350,1344,7181,3923,2621,4683,296,7853,-7290,-4440,2201,-4061,6498,-1962,-49,-1000,495,-587,566,-471,-590,-255,-15,145,3894,752,-1075,813,1997,897,3503,1159,-561,1778,-8107,1851,2740,2484,-1032,3650,6281,4661,2151,9320,-8177,9137,-7654,-3043,2544,-3332,6804,-2511,-966,-2815,1250,-2527,4005,-336,-1390,-86,6151,439,-402,1794,-943,1783,110,1571,829,1583,1131,2010,-823,2060,2088,4064,6610,5665,874,10728,-6422,5983,-2052,-1138,-4123,-267,4774,489,-1754,1095,7405,7518,-1177,6461,-2918,1695,6894,5732,-1990,-2919,3288,-2391,590,-1855,-1698,-1077,-1652,-1484,132,-1138,1589,-590,-3350,-735,381,-745,1440,-602,2088,-92,-2936,198,-4210,394,-1387,631,-555,951,420,878,4801,2133,4972,2606,-6558,2697,-5457,2820,-624,3435,358,3966,-1172,4024,4788,4533,-4568,4956,-4442,4587,-704,4682,-107,5093,-4677,5067,2632,5942,1436,5984,1890,5832,3273,5873,3766,6669,3049,7123,1293,7247,2924,7950,-4663,9466,-7984,3555,-6147,-1871,-2164,-609,4428,5190,-631,8569,-2758,3666,-6390,-1727,1928,-3671,1609,813,-8688];
const near=(L,x,z)=>{let b=null,d=1e9;for(let i=0;i<L.length;i+=2){const e=hypot(L[i]-x,L[i+1]-z);if(e<d){d=e;b=[L[i],L[i+1]]}}return b&&{at:b,d}};
// ---------- hours of prayer: the sun over Ipoh (4.6 N, 101.08 E, UTC+8). Dawn and night 18 degrees below the horizon as in Malaysia since 2019, afternoon when a shadow has grown by its own length. In minutes of the day
export function prayers(m,d){const n=(Date.UTC(2027,m-1,d)-Date.UTC(2027,0,1))/864e5+1,b=2*PI*(n-81)/364.6,eq=9.87*sin(2*b)-7.53*cos(b)-1.5*sin(b),dec=asin(sin(23.44*R)*sin(b)),la=4.6*R,noon=720+(120-101.08)*4-eq,H=a=>acos((sin(a)-sin(la)*sin(dec))/(cos(la)*cos(dec)))/R*4;
  return[['subuh',noon-H(-18*R)],['zohor',noon+2],['asar',noon+H(atan(1/(1+tan(abs(la-dec)))))],['maghrib',noon+H(-.95*R)+1],['isyak',noon+H(-18*R)+1]].map(([k,t])=>[k,Math.round(t)])}
// A day of the game lasts 24 minutes, so all five would sound a third of the time: heard are sunset (all five phrases), dawn and Friday noon (the last three)
const HEARD={maghrib:['azan',98],subuh:['azan_three',52],zohor:['azan_three',52]};
// the bells of a school day (js/school_times.js), and how long the yard is loud before and after each
export const BELLS=day=>[[18,0],[0,20],[3,0],[0,22]].map((q,i)=>[bells(day)[i][0],...q]);
let A,day=-1,done={},T=0,call=null,yard=null,beat=0,zinc=0;
const once=(k,t,m,w)=>{if(m<t||m>=t+w||done[k])return false;done[k]=1;return true};
export const calling=()=>!!call;
export function init(a){A=a}
// deep: a place where nothing comes in from outside. Four times a second
export function tick(dt,{deep,hush}={}){T+=dt;const S=A.S,o=A.P.o,m=S.min%1440,c=S.cal||{m:1,d:7,w:3},r=A.inside,x=r?A.outPos?.x??home.x:o.x,z=r?A.outPos?.z??home.z:o.z;if(!r)home={x:o.x,z:o.z};
  if(S.day!=day){day=S.day;done={}}
  // ---- the call
  if(call){A.Snd.hush?.(1);if(deep||!call.h||T>call.t+call.l||(m-call.m+1440)%1440>125){call.h?.end(1.2);call=null;A.Snd.hush?.(0)}}
  else if(!deep)for(const[k,t]of prayers(c.m,c.d)){if(!HEARD[k]||k=='zohor'&&c.w!=4)continue;if(m>t-15&&m<t)E.need('call');if(m>=t&&m<t+4&&!done[k]){const q=near(MOSQUE,x,z);if(q.d>2300){done[k]=1;break}
    // one place, one direction. It stands high on a minaret: houses do not stop it, distance and wind make it soft
    const h=E.fx(HEARD[k][0],{at:r?seen(q.at,x,z):q.at,own:1,out:true,late:1,keep:1,flat:1,far:r?undefined:FARAWAY,v:LOUD*(r?1/(1+(q.d/FARAWAY)**1.5):1)});if(h){done[k]=1;call={h,t:T,m,l:HEARD[k][1]};A.Snd.hush?.(1)}else if(m>t+3)done[k]=1;break}}
  if(deep||hush)return;
  if((beat-=dt)>0)return;beat=1;
  // ---- temples: bells of the evening and the morning prayer, once each; the sticks of fortune beside a Chinese temple while it is open
  const dir=(p,d)=>r?seen(p,x,z):p;
  for(const[k,t]of[['h1',396],['h2',1122]])if(m>t-6&&m<t+22&&!done[k]){const q=near(HINDU,x,z);if(q.d<650){E.need('folk');if(!call&&once(k,t,m,22)&&!E.fx('bells_eve',{at:dir(q.at),own:1,out:true,late:1,far:170,v:.42}))done[k]=0}}
  if(!r&&m>480&&m<1020&&T>stick){stick=T+rnd(9,14);const q=near(CHINESE,x,z);if(q.d<45){stick=T+rnd(70,150);E.fx('sticks',{at:q.at,out:true,far:9,v:.30,own:1})}}
  // ---- schools, Monday to Friday
  const wd=schoolDay(day),q=wd&&!r?near(SCHOOL,x,z):null;let loud=0;if(q&&q.d<420){for(const[t,a,b]of BELLS(day)){if(m>t-a-8&&m<t+b)E.need('folk');if(m>=t-a&&m<t+b)loud=1;if(m>=t&&m<t+3&&!done['b'+t]){done['b'+t]=1;if(!own.near)E.fx('bell_school',{at:q.at,own:1,out:true,far:90,v:.55})}}}
  if(loud&&(!yard||yard.dead)){yard=E.amb('schoolyard',{at:q.at,v:0,out:true,far:60});yard.sky=1}if(yard){if(loud)yard.move(...q.at);yard.set(loud?.8:0,3);if(!loud&&(yard.t0??=T)<T-20){yard.end(2);yard=null}else if(loud)yard.t0=undefined}
  // ---- the train sounds its horn when it comes in and when it goes: by the timetable, from the station, but not every one: a minute of the game is a second
  for(const[L,p]of[[TRAINS,'go'],[BACK,'in']])for(const t of L)if(m>=t&&m<t+3&&!done[p+t]&&T>horn&&!call){done[p+t]=1;horn=T+rnd(170,320);const a=along(RAILS,p=='go'?760:540),d=hypot(a.x-x,a.z-z);if(d>90&&d<1500)E.fx('train',{at:dir([a.x,a.z]),own:1,out:true,far:260,late:1,v:.42*(r?1/(1+(d/260)**1.5):1)})}}
let home={x:505,z:90},stick=0,horn=20;const FARAWAY=650,LOUD=.36;
// in a room positions are those of the room: only the direction is kept, and the loudness is already worked out
const seen=(p,x,z)=>{const d=hypot(p[0]-x,p[1]-z)||1,o=A.P.o;return[o.x+(p[0]-x)/d*.9,o.z+(p[1]-z)/d*.9]};
export const temple=n=>/arulmigu|mariamman|subramani|vinayagar|kovil|muni?eswar|murugan|sivan|kaliamman|a?alayam|pilaiyar|kallum|hindu/i.test(n)?'hindu':/masjid|mosque|surau/i.test(n)?'mosque':/church|gereja|cathedral|chapel/i.test(n)?'church':/temple|tokong|buddh|[\u4e00-\u9fff]/i.test(n)?'chinese':'';
