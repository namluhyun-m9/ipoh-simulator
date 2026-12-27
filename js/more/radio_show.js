// The evening programme of Radio Hujung: what is said next, and why. No drawing and no sound here, so all of it can be played in node (_radio-check.mjs).
// next(R,c) -> {k,L:[lines],commit()} or null for silence. R = S.more.radio. commit() runs only when the item was heard to its end: what nobody heard is told another evening.
import * as X from './radio_lines.js';
export const FROM=17.5,TO=22.5;
const {floor,round,max,min,abs}=Math,frac=v=>v-floor(v),rnd=n=>frac(Math.sin(n*127.1+3.7)*43758.5453);
const fill=(t,o)=>$r(t,'replace',/{(\w+)}/g,(m,k)=>o[k]??m),all=(L,o)=>L.map(l=>fill(l,o)),cap=t=>t[0].toUpperCase()+t.slice(1);
const clock=m=>{m=round(m/10)*10;const h=floor(m/60)%24,q=m%60;return(h%12||12)+(q?'.'+String(q).padStart(2,'0'):'')+(h<12?' in the morning':h<17?' in the afternoon':' tonight')};
// a long sentence of somebody else is cut into dial lengths
export const lines=(t,n=80)=>{const L=[];let l='';for(const w of t.split(' ')){if(($c([0," ",1],l,w)).length>n){L.push(l);l=w}else l=l?$c([0," ",1],l,w):w}return l?[...L,l]:L};
// what the cat on the market scale weighs; the needle in the street reads this too
export const kilo=d=>round((d<25?5.2+d*.042+(rnd(d)-.5)*.16:min(5.2,4.6+(d-25)*.02)+(rnd(d)-.5)*.1)*10)/10;
export const when=(f,day,m)=>{if(f.day==day)return f.min<720?'this morning':f.min<1020?'this afternoon':'this evening';return f.day==day-1?f.min>=1020?'last night':'yesterday':'the other day'};
// one line out of a box: none comes twice before the box is empty
function bag(R,k,n,ok=()=>1){let L=(R.bag[k]??=[]).filter(i=>i<n&&ok(i));if(!L.length){R.bag[k]=[...Array(n).keys()].filter(i=>i!=R.end?.[k]);L=R.bag[k].filter(ok);if(!L.length)return null}return L}
// c.H = js/heard.js, when there is a player: what he has heard on any evening does not come again in these three months, then there is music instead
const was=(c,v)=>!!c.H&&(Array.isArray(v)?v.flat(3):[v]).some(l=>typeof l=='string'&&l[0]!='~'&&c.H.age(l)<150);
const draw=(R,k,A,c,ok=()=>1)=>{const L=bag(R,k,A.length,i=>ok(i)&&!was(c,A[i]));if(!L)return null;const i=L[floor(c.rnd()*L.length)];return{i,v:A[i],did(){R.bag[k]=R.bag[k].filter(j=>j!=i);(R.end??={})[k]=i}}};
const fit=(it,c)=>typeof it[0]!='object'||it[0].includes(c.cal.m),text=it=>typeof it[0]=='object'?it.slice(1):it;
// ---------- weather: it knows what weather.js knows; say = what she promises, for the test ----------
const sky=(c,k,o)=>{const[A,B]=X.SKY[k],L=A.filter(v=>!was(c,typeof v=='string'?fill(v,o):all(v,o))),v=L.length?L[floor(c.rnd()*L.length)]:B[floor(c.rnd()*B.length)];return typeof v=='string'?[fill(v,o)]:all(v,o)};
function weather(c){const w=c.wx;if(!w?.now)return null;const n=w.now(),l=w.left(),x=w.next(),r=v=>max(5,v<25?round(v/5)*5:round(v/10)*10),hot=()=>sky(c,n.t>=31?'hot':n.haze>.25?'haze':'cool',{t:n.t,a:round(n.api)});
  if(n.rain>.04&&l>0)return l<6?{L:sky(c,'ending',{}),say:{left:l}}:{L:sky(c,'rain',{m:r(l)}),say:{left:r(l)}};
  if(x&&x.in<=120)return{L:sky(c,'soon',{m:r(x.in)}),say:{in:r(x.in)}};
  if(x&&c.min+x.in<1440)return{L:[...sky(c,'later',{c:clock(c.min+x.in)}),...hot()],say:{in:x.in}};
  return{L:[...sky(c,'none',{}),...hot()],say:{none:1}}}
function road(R,c){if(c.jam)return{L:[ $t`${c.jam.n} is full. ${c.jam.c} cars, and nobody is going anywhere.`,'If you’re one of them: hello.']};const we=c.cal.w>4,d=draw(R,'road',X.ROAD,c,i=>{const k=X.ROAD[i][0];return!k||(k=='r'?c.rain>.12:k=='w'?we:k=='d'?!we&&c.min<1140:c.min>1230)});return d&&{L:d.v.slice(1),did:d.did}}
function cat(R,c){const d=c.day,w=kilo(d),was=kilo(d-1),dd=round((w-was)*10)/10,o={w:w.toFixed(1),d:abs(dd).toFixed(1)},V=R.cat??={};if(V.seen){return{L:all(X.CAT.seen,o),did(){V.seen=0;V.n=(V.n||0)+1}}}
  if(!V.n&&d<25)return{L:all(X.CAT.first,o),did(){V.n=1}};if(d>=25&&!V.born)return{L:all(X.CAT.born,o),did(){V.born=1;V.n=1}};
  const k=d>=25&&c.rnd()<.5?'kit':dd>0?'up':dd<0?'down':'same',q=draw(R,$c(["cat_",0],k),X.CAT[k],c);return q&&{L:all(q.v,o),did(){q.did();V.n++}}}
// one part of a long story an evening, the next one only when the last was heard
function away(R,c){const C=R.ch??={},ids=Object.keys(X.CHAIN),go=ids.filter((k,i)=>{const q=C[k];return q?q.n<X.CHAIN[k].length&&c.day-q.day>=(q.n==3?2:1):!i||C[ids[i-1]]?.n>2});if(go.length&&R.chd!=c.day&&c.rnd()<.7){const k=go[floor(c.rnd()*go.length)],n=C[k]?.n||0;return{L:X.CHAIN[k][n],ch:k+n,did(){C[k]={n:n+1,day:c.day};R.chd=c.day}}}
  const d=draw(R,'away',X.AWAY,c,i=>fit(X.AWAY[i],c));return d&&{L:text(d.v),did:d.did}}
function lost(R,c){const P=R.lo??={};for(const i in P)if(P[i].n<X.LOST[i].length&&c.day-P[i].day>=2)return{L:X.LOST[i][P[i].n],did(){P[i]={n:P[i].n+1,day:c.day}}};const d=draw(R,'lost',X.LOST,c);return d&&{L:d.v[0],did(){d.did();if(d.v.length>1)P[d.i]={n:1,day:c.day}}}}
// ---------- the player, seen by somebody ----------
export function fact(R,k,o,day,m){const F=R.did??=[];if(F.some(f=>f.k==k)||(R.told??={})[k]>day-3)return false;F.push({k,day,min:round(m),...o});if(F.length>5)F.shift();return true}
function did(R,c){R.did=(R.did||[]).filter(f=>c.day-f.day<4&&(f.k!='late'||f.day==c.day));const f=R.did.find(f=>f.day<c.day||c.min-f.min>25);if(f)return{L:all(X.DID[f.k],{...f,when:f.k=='late'? $t`At ${['midnight','one','two','three','four'][floor(f.min/60)]||'four'} this morning`:when(f,c.day,c.min)}),fact:f.k,did(){R.did=R.did.filter(q=>q!==f);R.told[f.k]=c.day}};
  const g=c.gossip?.();return g?.t?{L:[...X.TALKED,...lines($c(["It says: ",0,1],g.t,/[.!?]$/.test(g.t)?'':'.'))]}:null}
function feast(R,c){const k=c.cal.feast||c.cal.soon||c.cal.after,p=c.cal.feast?'day':c.cal.soon?'soon':'after',L=X.FEAST[k]?.[p];return L&&!was(c,L)?{L}:null}
const quiz=(R,c)=>{if(R.quiz&&c.day-R.quiz.day<4||!c.sound)return null;const d=draw(R,'quiz',X.QUIZ,c);return d&&{L:(R.quiz&&c.H?['Tonight’s sound.','~p1','~hit','What was it?']:X.QUIZOUT).map(l=>l=='~hit'?$c(["~hit:",0],d.v[0]):l),did(){d.did();R.quiz={i:d.i,day:c.day}}}};
const blue=(R,c)=>{if(R.blue||c.day-(R.blD??-9)<6)return null;const n=R.bl||0;if(!X.BLUE[n])return null;return{L:X.BLUE[n],did(){R.bl=n+1;R.blD=c.day}}};
// ---------- things that came up in the basket ----------
export function post(R,now,k,o={}){(R.q??=[]).push({at:now,k,...o})}
function due(R,c){const Q=R.q||[],i=Q.findIndex(q=>q.at<=c.abs&&(q.k!='lady'||R.blue=='out'));if(i<0)return null;const q=Q[i],drop=()=>{R.q=R.q.filter(x=>x!==q)},later=(d,k,o)=>post(R,(c.day+d)*1440+1050,k,o);
  if(q.k=='note')return{L:['A note has come up in the basket.',...lines( $t`It’s to ${q.to}. It says: “${q.tx}”`),X.HAND[q.h%X.HAND.length]],did(){drop();if(q.w=='gran')later(1,'granback',{to:q.to});else if(q.w=='wei')later(1,'weiback',{to:q.to});else if(q.w=='far')later(2,'farback',{to:q.to,tx:q.tx});else later(1,'anyback')}};
  if(q.k=='farback')return{L:[ $t`The note to ${q.to}. It has been answered.`,...X.FARBACK[q.tx]],did:drop};
  if(q.k=='granback'||q.k=='weiback')return{L:all(q.k=='granback'?X.GRANBACK:X.WEIBACK,q),fx:q.k,did:drop};
  if(q.k=='anyback')return{L:X.ANYBACK,did:drop};if(q.k=='coffee')return{L:X.COFFEE,did:drop};if(q.k=='ring')return{L:X.RING[q.h%2],did:drop};
  if(q.k=='gone')return{L:X.BLUEGONE,did(){drop();later(2,'lady',{n:0})}};
  if(q.k=='lady')return{L:X.BLUELADY[q.n],did(){drop();if(q.n<2)later(2,'lady',{n:q.n+1});else R.ask=1}};
  if(q.k=='blueend')return{L:X.BLUEEND[q.v],did:drop};
  if(q.k=='answer'){const z=X.QUIZ[q.i],ok=q.a==z[1];return{L:[ok? $t`One note has it right. It was: ${z[1][0].toLowerCase()+z[1].slice(1)}.`: $t`One note says: ${q.a[0].toLowerCase()+q.a.slice(1)}. It wasn’t. We like it better.`,ok?'There’s a prize in the basket. It’s a keropok. It was already open.': $t`It was: ${z[1][0].toLowerCase()+z[1].slice(1)}.`],did(){drop();R.quiz.done=1;if(ok)R.prize=1}}}
  drop();return null}
// [minutes between two of a kind, weight, once an evening]
const PLAN={weather:[100,1.5],did:[75,1.45],away:[60,1.3],cat:[60,1.35,1],lost:[60,1.1],blue:[60,1.3,1],feast:[60,1.6,1],road:[80,1],quiz:[60,1,1],ads:[95,1.05],tune:[70,1.15],small:[45,1.05]};
const MAKE={weather:(R,c)=>weather(c),did,away,cat,lost,blue,feast,road,quiz,ads:(R,c)=>{const d=draw(R,'ads',X.ADS,c);return d&&{L:d.v,did:d.did}},small:(R,c)=>{const d=draw(R,'small',X.SMALL,c);return d&&{L:d.v,did:d.did}},tune:(R,c)=>c.music?{L:[],tune:floor(c.rnd()*1e9)}:null};
export const fresh=R=>{R.bag??={};R.last??={};return R};
export function next(R,c){fresh(R);for(const k in R.last)if(R.last[k]>c.abs)delete R.last[k];const h=c.min/60;if(h<FROM||h>=TO+(R.eve==c.day&&!R.once?.close?.4:0))return null;const done=(k,it)=>{const f=it.did;R.last[k]=c.abs;R.was=k;return{k,...it,commit(){f?.();for(const l of it.L||[])if(l[0]!='~')c.H?.mark(l)}}};
  if(R.eve!=c.day){R.eve=c.day;R.once={};const d=R.met?draw(R,'open',X.OPEN,c):{v:X.OPEN[0],did(){R.met=1;R.end={...R.end,open:0};R.bag.open=X.OPEN.map((q,i)=>i).slice(1)}};return done('open',{L:!d||h>18.6&&R.met?['~ding','Radio Hujung, 108.5.']:d.v,did:d?.did})}
  if(h>=TO-.4)return R.once.close?null:(R.once.close=1,(d=>done('close',{L:d?d.v:['Good night, Ipoh.','~k'],did:d?.did}))(draw(R,'close',X.CLOSE,c)));
  const q=due(R,c);if(q)return done(q.fx?'back':'note',q);
  const x=c.wx?.next?.();if(!R.blue&&R.bl>1&&!R.once.out&&(c.rain>.12||x&&x.in<45)&&h<TO-.6){R.once.out=1;return done('blueout',{L:was(c,X.BLUEOUT)?['Rain. The basket is down.','The blue one, Dollah.','~k']:c.rain>.12?X.BLUEOUT:['It’s going to rain, and somebody down there will be wet.',...X.BLUEOUT.slice(1)],did(){R.down='umb'}})}
  const L=Object.keys(PLAN).filter(k=>k!=R.was&&!(PLAN[k][2]&&R.once[k])&&c.abs-(R.last[k]??-1e9)>=PLAN[k][0]).map(k=>[k,PLAN[k][1]*min(2,(c.abs-(R.last[k]??-1e9))/PLAN[k][0]/1.5)+c.rnd()*.9]).sort((a,b)=>b[1]-a[1]);
  for(const[k]of L){const it=MAKE[k](R,c);if(it){R.once[k]=1;return done(k,it)}}const it=c.H&&(c.abs-(R.last.tune??-1e9)>=12)&&MAKE.tune(R,c);return it?done('tune',it):null} // nothing new to say: a tune
// ---------- music of the station: six slow bars, made new every time from five notes of a scale. A bar, its answer, the bar again, home. ----------
// [{t,f,d,v}] seconds, hertz, seconds, loudness 0..1
export function tune(seed){let s=seed>>>0||1;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},SC=[0,2,4,7,9],root=174.6*2**(floor(r()*6)/12),hz=n=>root*2**((SC[(n%5+5)%5]+12*floor(n/5))/12),beat=.66+r()*.14,four=r()<.5?3:4,N=[],RH=(four==3?[[0,1.5,2],[0,2],[0,1,2],[.5,1.5]]:[[0,1.5,2,3],[0,2,3],[0,1,2.5],[.5,2]]);
  const cell=()=>{const R=RH[floor(r()*4)];let n=3+floor(r()*4);return R.map(t=>{n+=[-2,-1,-1,0,1,1,2][floor(r()*7)];n=max(1,min(8,n));return[t,n]})},A=cell(),B=cell(),C=[...A.slice(0,-1),[A.at(-1)[0],A.at(-1)[1]+(r()<.5?1:-1)]],BASS=[[-5,-3],[-1,-4],[-5,-2],[-3,-1]][floor(r()*4)];
  const bar=[A,B,A,C,B,[[0,r()<.5?5:0]]];let t=.15;bar.forEach((b,i)=>{const q=beat*(i==5?1.25:i==4?1.08:1);for(const[a,n]of b)N.push({t:t+a*q+(r()-.5)*.02,f:hz(n),d:i==5?3.2:1.5,v:(.62+r()*.2)*(a?.85:1)});const c=i==5?-5:i%2?BASS[1]:BASS[0];N.push({t:t+.01,f:hz(c),d:2.2,v:.42});if(i<5)N.push({t:t+q*(four==3?1:2),f:hz(c+2),d:1.4,v:.26});t+=q*four});return N.sort((a,b)=>a.t-b.t)}
// how well the car hears us: 1 beside the mast, down to 0 behind a hill. H = height of the land
export const MAST={x:454,z:300};let my=null;
export function signal(H,x,z){my??=H(MAST.x,MAST.z)+24;const dx=x-MAST.x,dz=z-MAST.z,d=Math.hypot(dx,dz),y=H(x,z)+1.6;let bad=0;for(let i=1,n=min(60,8+floor(d/90));i<n;i++){const k=i/n,g=H(MAST.x+dx*k,MAST.z+dz*k)-(my+(y-my)*k);if(g>bad)bad=g}return max(0,min(1,1.08-d/16000-bad/45))}
