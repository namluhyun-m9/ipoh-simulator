import {cal} from '../calendar.js';
// The weather of Ipoh, worked out from real records: nothing in here is drawn. Same saved game + same day = same weather, whatever the player does.
// WX: official 30-year rain, ten years of hourly airport reports (sources in the notes of round 4). month: 0 = January.
export const WX={ // index 0 = January; hours are clock hours 0..23, Malaysia time
 // per cent chance that a thunderstorm with rain STARTS in that hour (airport reports 2015-2024, smoothed over 3 hours)
 storm:[
  [.1,0,.1,.2,.1,0,0,0,0,0,0,0,0,.1,.5,2.2,4.5,6.1,7.8,7.7,4.8,2.1,1,.4],
  [.5,.3,.2,.2,.2,.1,.1,.2,.1,0,0,0,0,.1,.5,1.8,3.8,6.1,6.7,4.9,3,1.8,.8,.6],
  [.4,.7,.8,.4,.2,.2,.2,.2,.1,.1,.2,.1,.1,.3,1.3,4.1,6.8,7.7,7.3,5.4,3.6,2,1,.6],
  [1.3,1,.9,.9,.5,.3,.6,.8,.5,.4,.4,.2,.1,.8,3.3,7.4,10.5,11,9.2,6.7,4.8,3.6,2.4,1.6],
  [1.6,1.2,1,1,1.1,1.4,1.1,.7,.6,.3,.2,.1,.4,1.4,2.5,4.4,7,8.8,8.3,6.4,4.6,3.1,1.9,1.7],
  [.1,.2,.5,.3,.5,.9,.7,.2,0,0,0,0,.2,.6,1.2,2.2,3.6,4.9,5.1,4.1,3.3,2.7,1.5,.5],
  [.5,.2,.2,.2,.4,.5,.6,.9,.7,.3,.2,.2,.2,.2,1,2.2,3.5,4.6,4.7,3.8,2.4,1.2,.8,.7],
  [.5,.1,0,.1,.3,.5,.5,.5,.5,.5,.3,.2,.2,.3,.9,2.7,5.6,6.9,6,4.7,3.5,2.2,1.3,1],
  [.5,.6,.3,.1,.1,.2,.4,.6,.6,.5,.5,.3,.3,1.2,2.9,4.8,5.9,6.2,5.6,3.9,2.1,1.3,.8,.3],
  [.7,.4,.3,.5,.3,.2,.2,.2,.1,0,.1,.2,.4,1.7,3.7,6.4,9.1,9.5,7.5,5,3.6,2.4,1.1,.7],
  [.8,.7,.8,.4,.3,.3,.1,0,0,.1,.3,.3,.2,1.3,4.4,7.9,9.4,9.5,8.8,6.9,4.6,2.8,1.6,1.1],
  [.2,.1,0,.1,.2,.2,.1,0,0,0,0,0,0,.4,1.9,4.1,6,7.3,7.8,7.3,5.1,2.9,1.6,.6],],
 // per cent chance that rain without thunder STARTS in that hour
 shower:[
  [2.1,2,1.9,1.5,1.3,1.5,1.3,1,1.1,.9,.6,.6,.6,1,1.4,1.9,2.7,3.6,3.4,2.4,2.2,2.1,2.1,2.3],
  [.6,.9,1.4,1.4,1,.6,.5,.4,.4,.4,.3,.1,0,.4,1.2,1.7,1.9,2.4,2.5,2.5,2.7,2.3,1.3,.8],
  [1,1.1,.9,.6,.4,.6,1.3,1.5,.9,.6,.6,.4,.4,.4,.2,1.2,2.8,2.6,1.2,.8,1.5,1.5,1,.9],
  [1.8,1.9,1.3,.9,1.1,1.1,1,.8,.7,.6,.4,.3,.3,.4,.9,.9,.8,1.3,1.4,1.6,1.8,1.5,1.2,1.3],
  [1.2,.8,1,1.3,1.2,1.1,.9,.6,.6,.6,.5,.6,.5,.2,.6,1.2,1.1,1,1,1.4,1.8,2.5,2.9,2.1],
  [1.8,1.8,1.7,1.7,1.8,1.5,1.5,1.5,1.1,.7,.5,.5,1,1.4,1.9,2.5,2.2,1.5,1.3,1.5,2.2,2.2,1.8,1.9],
  [1.5,1.3,1.2,1.4,1.2,.9,1.1,1.3,1.2,1.1,.8,.6,.5,.6,.9,1.1,1.2,1.7,2,1.7,1.5,1.9,2.4,2],
  [1.2,1.5,1.6,1.1,1,1.4,1.5,1.3,1.3,1.1,1,1,.6,.7,1,1.5,1.9,2,2.5,2.6,2.3,2.3,1.8,1.4],
  [2,1.7,1.7,1.5,1.8,2.3,2.4,3.1,3.1,1.7,.7,.8,1.2,1.9,2.2,2.4,3,3.1,2.6,2.6,3.2,3.6,3.2,2.6],
  [2.1,1.9,1.9,2.3,2,1.5,1.9,1.9,1.9,2,1.1,.5,1.1,2.2,2.4,2.4,2.7,2.4,1.9,2.2,2.8,3.3,3.8,3.1],
  [3.9,3.2,2.3,1.5,1.4,1.8,2.2,1.9,1.8,1.8,1.5,1.6,1.8,2.4,2.9,2.5,2.5,3.2,3.5,3.7,3.8,3.9,4.4,4.6],
  [3.3,2.3,1.4,1.4,1.7,1.9,1.9,1.4,1,1.3,1.5,1.5,1.5,1.3,1.5,2.3,3.9,4.9,4.3,3.9,4.4,3.6,2.7,3.1],],
 // storm strength shares in per cent [light, middle, heavy]: tuned so that a simulated month gives the official rain total
 strength:[[49,35,16],[35,26,39],[43,32,25],[40,29,31],[47,34,19],[39,29,32],[38,27,35],[44,32,24],[35,25,40],[34,24,42],[41,29,30],[34,24,42]],
 // minutes: hard part [from,to], then drizzle [from,to]; peak rain mm per hour [from,to]
 kind:{light:{hard:[10,25],tail:[10,60],mm:[4,10]},middle:{hard:[20,40],tail:[20,120],mm:[15,30]},heavy:{hard:[25,55],tail:[40,180],mm:[40,80]},shower:{hard:[10,30],tail:[0,90],mm:[1,5]}},
 tailMm:[.4,1.5], tailLong:[1,.8,.7,.9,1,1.1,1,1.1,1,1.2,1.3,1.1], // tail length factor per month
 // air temperature through a day WITHOUT rain, deg C, hour 0..23
 temp:[
  [25.7,25.5,25.2,24.9,24.7,24.5,24.3,24.2,24.2,25.5,27.0,28.7,30.2,31.5,32.3,32.4,32.2,31.7,30.8,29.4,28.2,27.5,27.1,26.6],
  [25.9,25.6,25.4,25.1,24.9,24.6,24.4,24.2,24.2,25.6,27.4,29.2,30.9,32.2,33.0,33.2,33.1,32.6,31.5,30.0,28.6,27.8,27.3,26.8],
  [26.3,26.1,25.9,25.7,25.4,25.2,25.0,24.7,25.0,26.5,28.3,30.0,31.6,32.8,33.5,33.7,33.6,32.7,31.6,30.1,28.9,28.3,27.8,27.4],
  [26.5,26.3,26.2,25.9,25.7,25.5,25.3,25.1,25.6,27.1,28.8,30.5,32.0,32.9,33.5,33.5,33.2,32.1,31.0,29.8,28.8,28.2,27.9,27.5],
  [26.6,26.4,26.2,25.9,25.8,25.6,25.5,25.3,25.8,27.3,29.0,30.5,31.7,32.4,32.8,32.9,32.6,32.1,31.2,30.1,29.0,28.4,28.0,27.6],
  [26.5,26.2,26.0,25.7,25.6,25.4,25.2,24.9,25.4,26.9,28.5,30.1,31.2,32.1,32.5,32.8,32.6,32.2,31.5,30.3,29.0,28.4,27.9,27.5],
  [26.6,26.3,26.0,25.8,25.5,25.3,25.1,24.9,25.2,26.7,28.5,30.1,31.3,32.1,32.6,32.8,32.7,32.2,31.5,30.5,29.2,28.4,27.8,27.4],
  [26.2,26.0,25.8,25.5,25.3,25.1,24.8,24.7,25.0,26.4,28.1,29.8,31.1,32.0,32.5,32.8,32.7,32.2,31.5,30.2,28.9,28.2,27.6,27.2],
  [25.9,25.6,25.3,25.0,24.9,24.7,24.5,24.3,24.7,26.2,27.9,29.6,31.0,31.8,32.4,32.5,32.2,31.5,30.7,29.6,28.5,27.9,27.5,27.0],
  [25.8,25.6,25.3,25.1,24.9,24.7,24.6,24.4,25.0,26.4,28.2,29.8,31.2,32.0,32.4,32.4,31.9,31.3,30.2,28.9,28.1,27.5,27.1,26.8],
  [25.2,25.2,25.1,24.9,24.6,24.5,24.3,24.2,24.6,26.0,27.5,29.1,30.4,31.2,31.5,31.4,31.0,30.2,29.5,28.3,27.4,27.0,26.7,26.3],
  [25.3,25.2,24.9,24.8,24.6,24.5,24.3,24.1,24.3,25.6,27.1,28.7,30.1,31.2,31.8,31.8,31.6,30.9,29.9,28.7,27.8,27.1,26.7,26.3],],
 // chance (0..1) of low cloud or mist round the hills at 07:00: [dry evening before, rain the evening before]
 mist:[[.22,.57],[.10,.47],[.10,.39],[.28,.56],[.27,.65],[.21,.52],[.17,.47],[.13,.62],[.20,.63],[.24,.63],[.48,.79],[.34,.65]],
 // mist through the morning, factor for hour 3..11 (1 = value at 07:00)
 mistHour:[.95,.95,.97,1,1.05,.92,.58,.23,.09],
 // haze days per month: ordinary year, haze year. One year in four is a haze year (2015, 2019, 2026)
 hazeDays:[[.3,0],[0,0],[.1,0],[.1,.3],[.1,1],[.8,1.3],[.3,.3],[1,3.3],[.2,14.3],[.6,10.7],[.3,0],[0,0]], hazeYear:.25,
 // mean wind in knots per hour 0..23 (1 knot = 0.51 m/s)
 wind:[2.2,2.4,2.5,2.7,2.7,2.8,2.9,2.8,3.1,4.1,4.1,3.3,3.3,3.9,4.4,4.8,4.9,4.7,4.3,3.5,2.7,2.2,2.1,2],
 // minutes after midnight on the 15th: [first light, sunrise, sunset, last light]
 sun:[[426,448,1161,1183],[430,451,1169,1190],[422,443,1168,1189],[408,429,1162,1183],[400,422,1162,1183],[402,424,1167,1190],[408,431,1172,1195],[411,432,1169,1190],[406,427,1155,1176],[400,421,1142,1163],[401,423,1138,1160],[413,435,1147,1169]],
 mm:[132,150,170,259,211,152,157,158,216,297,275,251], rainDays:[9,10,12,14,14,10,10,12,15,18,18,15]
};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const rnd=(...a)=>{let h=2166136261;for(const v of a){h=Math.imul(h^(v*1009|0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15}return(h>>>0)/4294967296};
// value of a line through [minute,value] points, eased between them
const line=(L,u)=>{if(u<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(u<L[i][0]){const a=L[i-1],b=L[i];return mix(a[1],b[1],sm(a[0],b[0],u))}return L.at(-1)[1]};
const wob=(t,s)=>Math.sin(t*.9+s*6)*.5+Math.sin(t*.37+s*17)*.5; // slow and uneven, -1..1
const SEASON=['driest weeks','dry and clear','hottest weeks','storm weeks','storms and warm nights','dry season','dry season','haze may come','haze and showers','the wet months begin','rain on most evenings','wet evenings, cool days'];
// where storms come from: the mountains in the east most days, sometimes the Straits. [x,z] on the map, east is +x, south is +z
const WAYS=[[1,0],[.92,-.39],[.96,.28],[.8,-.6],[-.7,.71],[-.9,.44]];
const PK={light:.36,middle:.68,heavy:1,shower:.24},DK={light:.66,middle:.85,heavy:1,shower:.55};

// seed = a number kept in the save. Days start at 1, minutes at midnight; months from js/calendar.js, 0 = January
export function climate(seed){const sd=seed|0,E={},C={},Mo={},month=d=>Mo[d]??=cal(Math.max(1,d)).m-1;
  // most players see the first days only: day 1 is clear with a great sunset, the late afternoon of day 2 or 3 brings a full storm, the morning after it the hills stand in cloud
  const BIG=rnd(sd,77)<.65?2:3;
  function roll(d,boost){const m=month(d),L=[];let free=-1;const add=(kind,t,o={})=>{const r=(k,a)=>mix(a[0],a[1],rnd(sd,d,t,k)),big=kind=='middle'||kind=='heavy';
      // longer than in life, because an hour of the town is a minute of play: strong rain is there to be enjoyed
      const hard=kind=='shower'?r(3,[30,70]):big?r(3,[62,kind=='heavy'?118:95]):r(3,[40,70]),tail=kind=='shower'?r(4,[8,40]):r(4,[14,55])*WX.tailLong[m],w=WAYS[rnd(sd,d,t,5)*WAYS.length|0];
      const e={t,kind,hard,tail,pk:PK[kind]*mix(.88,1,rnd(sd,d,t,6)),dk:DK[kind],id:rnd(sd,d,t,7),in:w,out:[Math.abs(w[0]),w[1]*.4],mm:r(8,WX.kind[kind].mm),...o};L.push(e);free=t+(e.miss?90:hard+tail+25);return e};
    for(let h=0;h<24;h++){const t=Math.round(h*60+rnd(sd,d,h,1)*59);if(t<free)continue;const s=WX.storm[m][h]/100*boost,w=WX.shower[m][h]/100*boost,q=rnd(sd,d,h,2);
      if(q<s){let k=rnd(sd,d,h,9)*100;const p=WX.strength[m];add(k<p[0]?'light':k<p[0]+p[1]?'middle':'heavy',t)}else if(q<s*1.19)add('middle',t,{miss:1});else if(q>1-w)add('shower',t)}
    return{L,add}}
  // three dry days in a row in the storm months: the next one is twice as likely to bring rain
  function events(d){if(E[d])return E[d];if(d<1)return E[d]=[];const m=month(d);let b=1;if([3,4,8,9,10,11].includes(m)&&d>4&&![1,2,3].some(k=>roll(d-k,1).L.some(e=>!e.miss)))b=2;const r=roll(d,b),cut=(a,z)=>{for(let i=r.L.length;i--;)if(r.L[i].t>a&&r.L[i].t<z)r.L.splice(i,1)};
    if(d==1)cut(300,1441);if(d==2)cut(-1,BIG==2?1441:420);if(d==BIG){cut(480,1441);r.add('heavy',Math.round(mix(985,1035,rnd(sd,d,71))),{hard:mix(78,100,rnd(sd,d,72)),tail:22})}if(d==BIG+1)cut(300,660);return E[d]=r.L}
  // haze comes in spells of four days, much worse in one year out of four; a strong rain washes it out
  function haze(d){const m=month(d),y=Math.floor((d+34)/70),bad=rnd(sd,y,55)<WX.hazeYear?1:0,b=Math.floor((d+1)/4);if(d<5||rnd(sd,b,56)>WX.hazeDays[m][bad]/30*1.15)return 0;return mix(.35,1,rnd(sd,d,57))*(bad?1:.7)*(events(d-1).some(e=>e.pk>.6&&!e.miss)?.45:1)}
  // everything one event does at u minutes after its first drop
  function one(e,u){const H=e.hard,X=H+e.tail,p=e.pk,k=e.dk,sh=e.kind=='shower';if(u<-210||u>X+430)return null;
    if(e.miss)return{rain:0,wind:line([[-25,1],[-8,4],[25,3],[70,1]],u),light:line([[-70,1],[0,.62],[40,.66],[110,1]],u),roll:line([[-150,0],[-60,.2],[0,.5],[40,.46],[120,0]],u),far:line([[-60,9000],[0,2600],[40,3000],[110,9000]],u),bolt:line([[-40,0],[-20,1],[40,1],[80,0]],u),bd:line([[-30,9000],[10,4200],[80,9000]],u),cum:line([[-200,0],[-90,.6],[-30,1],[80,.7],[170,0]],u),cool:sm(-10,30,u)*1.5,dens:.0026,F:e.in};
    if(sh)return{rain:p*line([[-1,0],[0,.12],[7,.3],[13,1],[H-5,1],[H,.4],[X-3,.3],[X,0]],u)*(1+.22*wob(u*.13,e.id)),wind:line([[-10,1],[0,3],[H,2],[X,1]],u),light:1-(1-line([[-50,1],[-12,.3],[H,.3],[X+25,1]],u))*k,roll:line([[-70,0],[-14,.72],[0,1],[H,1],[X+45,0]],u),far:line([[-40,9000],[-10,1500],[4,-200],[H,-200],[X+10,5000]],u),bolt:0,bd:9e3,cum:line([[-120,0],[-40,.5],[X,.5],[X+90,0]],u),cool:sm(-5,25,u)*2.5*(1-sm(X,X+200,u)),dens:.0014,F:e.in};
    return{rain:p*Math.max(line([[-1,0],[0,.04],[5,.09],[9,.2],[13,.8],[17,1],[H-7,1],[H-1,.34],[H+4,.13],[H+5,0]],u)*(1+.13*wob(u*.21,e.id)),line([[H-2,0],[H+3,.13],[X-6,.10],[X,0]],u)*(1+.45*wob(u*.1,e.id+3))/Math.max(p,.5)),
      wind:k*line([[-40,1.5],[-22,.4],[-14,.6],[-11,6],[-4,11],[2,9],[13,8],[28,4],[H,2.5],[X,1]],u),light:1-(1-line([[-75,1],[-45,.82],[-30,.6],[-12,.37],[0,.25],[14,.17],[H-9,.18],[H+4,.36],[H+22,.62],[X,.74],[X+45,1]],u))*k,
      roll:line([[-150,0],[-80,.14],[-48,.32],[-22,.56],[-7,.84],[4,1],[H-10,1],[H+8,.8],[H+30,.56],[X+20,.36],[X+110,0]],u),far:line([[-50,9000],[-24,3600],[-8,1300],[2,420],[12,-200],[H-8,-200],[H,300],[H+9,1600],[H+45,6000],[X+60,9000]],u),
      bolt:k*line([[-42,0],[-32,.9],[-8,2],[8,4],[H-12,3.4],[H,1.4],[H+30,.7],[H+75,0]],u),bd:line([[-32,9000],[-8,4600],[8,1900],[22,750],[H-14,1300],[H,3500],[H+30,9000]],u),
      cum:line([[-205,0],[-100,.62],[-50,1],[H,1],[X+40,.5],[X+130,.2],[X+185,0]],u),cool:mix(3.2,6.8,sm(.3,1,p))*sm(-12,34,u)*(e.t<780?1-sm(X+20,X+200,u):1-sm(X+60,X+420,u)),dens:mix(.0011,.0038,sm(.3,1,p)),F:u<H*.5?e.in:e.out}}
  // the sum over yesterday, today and tomorrow
  function raw(d,t){const o={rain:0,wind:0,light:1,roll:0,far:9000,bolt:0,bd:9000,cum:0,cool:0,dens:.001,F:WAYS[0],e:null,u:0};
    for(const k of[-1,0,1])for(const e of events(d+k)){const u=t-k*1440-e.t,r=one(e,u);if(!r)continue;if(r.roll>=o.roll){o.F=r.F;o.dens=r.dens;o.e=e;o.u=u}for(const q of['rain','wind','roll','bolt','cum','cool'])o[q]=Math.max(o[q],r[q]);for(const q of['light','far','bd'])o[q]=Math.min(o[q],r[q])}return o}
  // ground: wet within a few minutes, dry again two to three hours later, sooner under a high sun
  function ground(d){if(C[d])return C[d];const A=new Float32Array(1441),n=300;let w=0;for(let t=-n;t<=1440;t++){const r=raw(d,t),h=((t+1440)%1440)/60,s=Math.max(0,Math.sin((h-6.9)/12.2*Math.PI))*r.light;w=r.rain>.02?w+(Math.min(1,.25+r.rain*1.7)-w)*.13*(r.rain>w*.4||w<.3?1:.3):Math.max(0,w-1/mix(215,118,s));if(t>=0)A[t]=w}for(const k in C)if(Math.abs(k-d)>1)delete C[k];return C[d]=A}
  function at(t,d){while(t>=1440){t-=1440;d++}while(t<0){t+=1440;d--}const h=t/60,m=month(d),r=raw(d,t),i=h|0,T=WX.temp[m],hz=haze(d)*line([[0,1],[600,1],[960,.72],[1440,.9]],t)*(1-.8*cl(r.cool/6)),wetEve=events(d-1).some(e=>!e.miss&&e.t+e.hard>960)||events(d).some(e=>!e.miss&&e.t<330),
      mh=line(WX.mistHour.map((v,k)=>[180+60*k,v]).concat([[720,0]]),t)*(h>2&&h<12?1:0),p=WX.mist[m][wetEve?1:0],q=rnd(sd,d,61),mist=mh*(d==BIG+1?1:q<p?mix(.65,1,rnd(sd,d,62)):.12),day=rnd(sd,d,63),fair=line([[540,0],[690,.5],[900,1],[1110,.8],[1200,0]],t)*(d==1?.34:mix(.18,.62,day)),W=A=>mix(A[i],A[(i+1)%24],h-i);
    r.cum=Math.max(r.cum,fair*(1-hz));r.haze=hz;r.mist=Math.max(mist,r.e&&!r.e.miss&&r.u>r.e.hard&&t>400&&t<1150?.55*sm(r.e.hard,r.e.hard+15,r.u)*(1-sm(r.e.hard+r.e.tail+20,r.e.hard+r.e.tail+90,r.u)):0);r.mistOf=mist;
    r.wind=Math.max(r.wind,W(WX.wind)*.51*(1-.6*cl(r.roll*1.6)));{const T0=W(T)+mix(-1,1.1,rnd(sd,d,64));r.t=Math.max(T0-r.cool,Math.min(T0,24.2+rnd(sd,d,67)))}r.api=Math.round(mix(36,58,rnd(sd,d,65))+hz*135);r.wet=ground(d)[t|0];r.month=m;r.season=SEASON[m];
    // a bow needs rain in the east and a low sun in the west (or the other way round in the morning)
    const e=r.e,el=Math.sin((h-6.95)/12.15*Math.PI);r.bow=e&&!e.miss&&r.u>e.hard-2&&el>.05&&el<.66&&e.id<(h>12?.62:.4)?sm(e.hard-2,e.hard+7,r.u)*(1-sm(e.hard+18,e.hard+34,r.u))*(h>12||e.out[0]<0?1:0):0;
    r.glow=line([[1040,0],[1085,1],[1180,1],[1215,0]],t)*(d==1||events(d).some(e=>!e.miss&&e.t+e.hard+e.tail<1165&&e.t>780)?1:mix(.05,.6,rnd(sd,d,66)))*(1-hz);r.day=d;r.min=t;return r}
  const word=(r,h)=>{const n=h<6.6||h>=19.5;if(r.rain>.5&&r.bolt>.4)return'Thunderstorm';if(r.rain>.34)return'Heavy rain';if(r.rain>.17)return'Rain';if(r.rain>.03)return'Drizzle';if(r.e&&!r.e.miss&&r.u>r.e.hard&&r.roll>.3)return'Clearing up';if(r.roll>.5&&r.bolt>.4)return'Dark sky, thunder';if(r.roll>.35)return'Cloudy';if(r.haze>.25)return'Haze';if(n)return r.mist>.4?'Low cloud on the hills':'Clear night';if(r.mist>.4)return'Mist on the hills';if(r.t>32)return'Hot and sunny';return r.cum>.45?'Sun and cloud':'Sunny'};
  function phase(r){const e=r.e,h=r.min/60;if(r.rain>.03){if(r.rain>.62)return'wall';if(e&&r.u<13&&!0)return'gust';return r.rain<.17?'drizzle':'rain'}if(e&&!e.miss&&r.u<0&&e.kind!='shower'){if(r.u>-14)return'gust';if(r.u>-50)return'build'}if(e&&e.miss&&r.roll>.3)return'build';if(r.wet>.25)return'after';if(r.haze>.25)return'haze';if(h<6.6||h>=19.6)return'night';if(r.mistOf>.4)return'mist';return r.roll>.3?'cloudy':r.t>32?'hot':r.cum>.45?'cloudy':'clear'}
  // next rain from this minute on, within a day; and how long the present one still goes
  function next(t,d){for(let k=0;k<2;k++)for(const e of events(d+k)){const s=e.t+k*1440;if(!e.miss&&s>t&&s-t<1440)return{in:Math.round(s-t),len:Math.round(e.hard+e.tail),heavy:e.pk,e}}return null}
  const left=(t,d)=>{for(const k of[-1,0])for(const e of events(d+k)){const u=t-k*1440-e.t;if(!e.miss&&u>=-1&&u<e.hard+e.tail)return Math.round(e.hard+e.tail-u)}return 0};
  // the forecast on the phone: one day in four it is wrong. It moves the rain, forgets it, or promises one that never comes
  function forecast(t,d,n=12){const out=[],bad=q=>{const w=rnd(sd,q,81);return w<.25?[.6,1,2][rnd(sd,q,82)*3|0]:0};for(let i=0;i<n;i++){const T0=Math.floor(t/60)*60+i*60,q=d+Math.floor(T0/1440),h=(T0/60)%24|0,mode=i?bad(q):0,sh=mode==.6?(rnd(sd,q,83)<.5?-1:1)*mix(120,230,rnd(sd,q,84)):0;let b=null;for(const m of[8,28,48]){const r=at(T0%1440+m+sh,q);if(mode==1){r.rain=0;r.bolt=0;r.roll*=.4}if(mode==2&&Math.abs(h-16)<2&&!events(q).some(e=>!e.miss&&e.t>720)){r.rain=.7;r.bolt=2;r.roll=1}if(!b||r.rain>b.rain)b=r}b.t=at(T0%1440+30,q).t;out.push({h,rain:+cl(b.rain).toFixed(2),t:Math.round(b.t),n:word(b,h)})}return out}
  return{month,events,at,word,phase,next,left,forecast,haze}}
