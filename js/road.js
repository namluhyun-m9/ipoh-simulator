// The road: the three months, 4 January to 5 April 2027, as many small things that echo. Rules only, no picture, so that a node test can live whole lives (_road-lives.mjs).
// js/more/road.js shows it in the game, js/road/graph.js draws "Your road".
//
// AN ECHO (js/road/*.js, each file: export default [ ... ], plain data, imports nothing; add the file to FILES below):
// {id:'waiter', t:'How he spoke to the waiter',   t = its name on the graph, at most 5 words
//  day:[34,60], at:'cafe', h:[11,15],             all optional. day:[12,12] = a fixed date. at: 'cafe'|'kopi'|'home'|'work'|'mall'|'phone'|'street'|'eat'|[x,z]
//  when:(S,has)=>has('shop_ask')&&!has('shop_no'),
//  who:'wei', in:'<set id>',                      who: a key of CAST (js/content.js), or an id of js/more/persons.js, or cast:{key:{n,l}} in the echo itself
//  l:(S,has)=>[['wei','...'],['me','...'],['*','...']],
//  c:[{t:'“Say thank you to her.”', s:'saw_waiter', fx:{mood:-2,wei:-4}, r:'...', next:'waiter2', in:3, need:['social',55]}, ...]}
// has(seed) = the day it was planted, or 0; has(a,b) = one of them. It also knows: every flag of the main story and the side stories (has('promise'), has('ykaya_mine'), has('E_saturday')),
//   every echo that was played, by its id; 'miss_<id>' when somebody waited and you did not come; 'true', 'careless', 'trickster' (the hidden roll of the friend with the shop); 'goes' (she dies in this life).
// Names that end in _n are habits; has() gives how often: eat_<kopi|cafe|mall|stall>_n (outside; kopi = any other kopitiam), eat_home_n (with her, at home or in her shop), eat_alone_n, with_<who>_n, sat_gran_n, late_n, walked_n, drove_n, gave_n, worked_n, passed_n (days let go by).
// big:1 = one of the great moments: it comes on its first day, whatever else waits, and the film of the days stops for it. must:1 = big, and it waits until it was heard.
// {gran} in a line becomes the name your family has for her, {name} yours, {kit} the friend with the shop.
// next: that echo comes "in" days later (3 when not said). An echo that is only ever a next, without day and without when, never comes by itself.
// soft:1 = a small thing of an ordinary day with her (js/road/gran2.js): it opens beside everything else, one at a time, never stops the film of the days and is not asked after when it was missed.
// waits:1 = with in: the person stands in the street until you come. An answer may say do:'walk|hand|kiss|hug|ear' (two people outside) or do:'cheek' (staged, side by side): js/more/tender.js. In a staged scene also act:(api,S)=>.. and cam:'name'.
// More, all optional: lane:'gran|shop|work|love|friend|you' (else from who and at) · stay: days it waits (4), or a function of S (until Sunday, say) · ask: the quiet line in the corner ("Kar Yan asked: lunch, Saturday") · stage, cam: for in, as in js/tales.js · s may be a list · r may be a function of (S,has) · c.when:(S,has)=>
// again:2 = not lived in time, it comes back (at most so often) as soon as its when is true again, and only then it is missed. soon:1 = it need not rest after another one of its lane: two on one weekend.
import {cal,LAST} from './calendar.js';
const FILES=[()=>import('./road/moments.js'),()=>import('./road/first.js'),()=>import('./road/gran.js'),()=>import('./road/love2.js'),()=>import('./road/love.js'),()=>import('./road/town.js'),()=>import('./road/net.js'),()=>import('./road/shop.js'),()=>import('./road/street.js'),()=>import('./road/work.js'),()=>import('./road/after.js')];
FILES.push(()=>import('./road/gran2.js')); // ordinary days with her
const {max}=Math;export {LAST};export const act=d=>d<34?1:d<71?2:3,ACTS=['','Why you’re coming home','Ordinary days','What stays with you'],LANES=['gran','shop','work','love','friend','you'],LANE_N={gran:'Grandmother',shop:'The shop',work:'Work',love:'Love',friend:'Friends',you:'You'};
// the great moments that carry the main story: they wait until they were played (js/quest_list.js leads to them), up to the day she falls ill for good
export const MAIN=new Set('call cup job table stove idea waiter paper shut kl name lost ill who gran_goes last'.split(' ')),END=86;const waits=e=>MAIN.has(e.id)&&!e.must;
export const ALL={},ENDS=[],ONLY=new Set(),SEEDS=new Set(),big=e=>e.big||e.must;let all=null;
export const add=L=>{for(const e of(L||[]).filter(e=>e.part).reverse())ENDS.unshift(e);for(const e of L||[])if(!e.part){if(ALL[e.id])console.warn('road: two echoes are called',e.id);ALL[e.id]=e}};
export const link=()=>{ONLY.clear();for(const e of Object.values(ALL))for(const c of e.c||[])for(const s of[].concat(c.s||[]))SEEDS.add(s);for(const e of Object.values(ALL))for(const c of e.c||[])if(c.next&&ALL[c.next]&&!ALL[c.next].day&&!ALL[c.next].when)ONLY.add(c.next)};
export const loadRoad=()=>all??=Promise.all(FILES.map(f=>Promise.resolve().then(f).catch(e=>console.warn('road',e.message)))).then(L=>{for(const m of L)if(m){add(m.default);add(m.ends)}link()}); // in the order of the list: the ends of a later file go before those of moments.js
// ---------- what is remembered ----------
export function init(S,rnd=Math.random){if(S.road)return S.road;const x=rnd();return S.road={v:1,s:{},by:{},n:{},done:{},open:{},due:[],plan:[],miss:{},path:[],from:{},last:S.day,friend:x<.4?'true':x<.7?'careless':'trickster',goes:1,...(S.day>60&&{free:1})}} // free: an old life that is already past the road, no dates and no end for it
let asked=null; // seeds that answered yes while an echo was being weighed or told: they are the lines on the graph
const ALSO={deal:'negotiate',sell:'card',trick:'trickster'};export const has=S=>(...K)=>{for(const k of K){const v=has1(S,k);if(v)return v}return 0};
function has1(S,k){const r=S.road,f=SEEDS.has(k)?'':S.flags[ALSO[k]||k]?ALSO[k]||k:'',v=k.endsWith('_n')?r.n[k]||0:r.s[k]||r.done[k]?.[0]||(k.startsWith('miss_')&&r.miss[k.slice(5)])||(r.friend==(ALSO[k]||k)||k=='goes'&&r.goes?1:0)||(f?r.fd?.[f]||1:0)||(S.end==k?33:0);if(v&&asked)asked.add(k);return v}
export const habit=(S,k,n=1)=>{const r=S.road;if(r)r.n[k]=(r.n[k]||0)+n};
export const lane=e=>e.lane||(e.who=='gran'||e.who=='aisyah'||e.who=='pakdin'?'gran':e.who=='carmen'?'shop':e.at=='work'?'work':e.who&&e.who!='me'?'friend':'you');
const safe=(f,d,...a)=>{try{return f(...a)}catch(e){if(!safe.t)console.warn('road',e.message);safe.t=1;return d}};
// once she is gone nobody hears her voice again; and a life that goes on after the three months has no illness and no last days
const hers=e=>e.hers??=!e.must&&(lane(e)=='gran'||/\['gran'/.test(e.l+''))?1:0;
// the operation of the main story (d3, d2): three days nobody meets her at home or in the shop, and for sixteen days not in the street (as js/more/health.js, down)
const knee=(S,e)=>{const d=S.on?.d2??S.on?.d3;return!!d&&!e.must&&S.day<d+16&&(e.at=='street'?/\['gran'/.test(e.l+''):S.day<d+3&&e.at!='phone'&&hers(e))};
const fits=(S,e)=>!(S.road.done.gran_goes&&hers(e))&&!(e.id=='lost'&&S.road.done.ill)&&!knee(S,e)&&!(S.road.free&&(e.must||e.day?.[0]>78&&!S.road.done.ill)),want=(S,e)=>fits(S,e)&&(!e.when||!!safe(e.when,0,S,has(S))),inDay=(r,e,d)=>!e.day||d>=e.day[0]&&(r.free?e.day[0]!=e.day[1]:d<=(waits(e)?END-1:e.day[1]));
export const fixed=e=>e.day&&e.day[0]==e.day[1];
const canCome=(S,e)=>{const r=S.road;return!r.done[e.id]&&!r.open[e.id]&&!r.miss[e.id]&&!ONLY.has(e.id)&&inDay(r,e,S.day)&&want(S,e)};
const away=S=>!!S.flags.left&&S.node=='e4'; // in Singapore
function show(S,e,why){const r=S.road,d=S.day,sf=typeof e.stay=='function',stay=sf?e.stay(S):e.stay??(fixed(e)?1:e.at=='phone'?3:4);r.open[e.id]={d,end:e.must?999:waits(e)&&!r.free?END-1:sf||r.free||fixed(e)?d+stay-1:Math.max(d+1,Math.min(d+stay-1,e.day?.[1]??LAST)),why};r.last=d;return e}
// where an echo without a place happens: with her, wherever she lies, once she is ill; before that at home; anybody else on the street
export const atOf=(S,e)=>{if(e.at)return e.at;const h=has(S);return lane(e)=='gran'?h('hosp')?'clinic':h('home')?'home':'kopi':'street'};
// what somebody says when you did not come: the echoes that ask for miss_<id> follow at once, not by chance
const after={},missed=id=>after[id]??=Object.values(ALL).filter(e=>e.when&&new RegExp( $t`miss_${id}\\b`).test(e.when+'')).map(e=>e.id);
// in the first week at most two people want something, the one of the main story included (r.main)
const real=k=>k&&k!='me',crowd=S=>new Set([S.road.main,...Object.keys(S.road.open).map(id=>ALL[id]?.who)].filter(real)),full=(S,e)=>S.day<8&&real(e.who)&&!e.must&&(W=>W.size>1&&!W.has(e.who))(crowd(S));
// a branch of the main story where nobody came for ten days, in the second half of the time: the evening before Carmen comes happens all the same, so every life has its answer
const late=(S,d)=>!S.end&&d>50&&d<73&&/^[bcdek]\d/.test(S.node||'')&&!S.flags.left&&d*1440-(S.open||0)>10*1440;
// ---------- a new morning ----------
// pass: the days are being let go by, so fewer things begin. Gives what opened today and what was missed
export function newDay(S,{pass=0,rnd=Math.random}={}){const r=S.road;if(!r)return{open:[],miss:[]};const d=S.day,out=[],miss=[];
  r.plan=r.plan.filter(p=>{if(p.day>=d||p.done)return p.day>=d-1;miss.push({who:p.who,t:p.t});return false});
  for(const id in r.open)if(r.open[id].end<d||!ALL[id]){const e=ALL[id];delete r.open[id];if(!e)continue;if(e.again&&((r.ag??={})[id]||0)<e.again){r.ag[id]=(r.ag[id]||0)+1;r.due.push({id,day:d});continue}r.miss[id]=d;r.path.push({id,d,miss:1});for(const m of missed(id))if(!r.done[m]&&!r.due.some(q=>q.id==m))r.due.push({id:m,day:d,by:id});if(e.who&&e.who!='me'&&!e.soft)miss.push({who:e.who,t:e.t,id})}
  if(away(S))return{open:out,miss};if(late(S,d))S.node='g1';if(d>72&&!S.end&&S.node&&S.node!='a1'){S.node=''}
  // at most two new things on one day and three small ones waiting at once; a great moment counts as one. Never two of one lane in a row, if there is anything else
  const L=Object.values(ALL).filter(e=>!e.soft&&canCome(S,e)),small=()=>Object.keys(r.open).filter(id=>ALL[id]&&!big(ALL[id])&&!ALL[id].soft).length,room=()=>out.length<2&&small()<3,near=()=>[...r.path.filter(q=>!ALL[q.id]?.soft).slice(-1).map(q=>q.id),r.new].map(id=>ALL[id]&&lane(ALL[id])),put=(e,why)=>{out.push(show(S,e,why));r.new=e.id};
  for(const e of L)if((fixed(e)||big(e))&&!full(S,e))put(e,'date');
  r.due=r.due.filter(q=>ALL[q.id]&&!r.done[q.id]&&!r.open[q.id]&&d-max(q.day,ALL[q.id].day?.[0]||0)<=21);
  for(const pas of[0,1])for(const q of[...r.due].sort((a,b)=>a.day-b.day)){const e=ALL[q.id];if(e.soft||r.open[q.id]||q.day>d||!room()||full(S,e)||!want(S,e)||e.day&&d<e.day[0]||!pas&&near().includes(lane(e))||pas&&out.length)continue;r.due.splice(r.due.indexOf(q),1);delete r.miss[q.id];if(q.by)(r.from[q.id]??=[]).push(q.by);put(e,'next')}
  const later=new Set(r.due.map(q=>q.id)),all=L.filter(e=>!fixed(e)&&!big(e)&&!full(S,e)&&!r.open[e.id]&&!later.has(e.id)&&!(atOf(S,e)=='work'&&(!S.shifts||r.nojob))),other=all.filter(e=>!near().includes(lane(e))),free=other.length?other:out.length?[]:all,dry=d-r.last,idle=!Object.keys(r.open).some(id=>!ALL[id]?.soft),p=pass?(dry>=4?1:.15):dry>=2?1:idle?.7:.35;
  if(free.length&&room()&&rnd()<p){const n={};for(const q of r.path)if(ALL[q.id])n[lane(ALL[q.id])]=(n[lane(ALL[q.id])]||0)+1;const w=free.map(e=>{const end=e.day?.[1]??LAST;return(e.when?2.5:1)*(end-d<5?4:end-d<12?2:1)/(1+(n[lane(e)]||0)*.12)}),t=w.reduce((a,b)=>a+b,0);let x=rnd()*t,i=0;while((x-=w[i])>0&&i<w.length-1)i++;put(free[i],'day')}
  if(!pass)softly(S,out,rnd);return{open:out,miss}}
// the small things of an ordinary day with her: every third day at the most, one at a time; what follows from an earlier one comes first
function softly(S,out,rnd){const r=S.road,d=S.day;if(d-(r.soft||0)<3||Object.keys(r.open).some(id=>ALL[id]?.soft))return;const due=id=>r.due.find(q=>q.id==id),L=Object.values(ALL).filter(e=>e.soft&&!full(S,e)&&canCome(S,e)&&!(due(e.id)?.day>d)),D=L.filter(e=>due(e.id)),K=D.length?D:L;if(!K.length||rnd()>.65)return;
  const w=K.map(e=>{const n=(e.day?.[1]??LAST)-d;return n<5?4:n<12?2:1});let x=rnd()*w.reduce((a,b)=>a+b,0),i=0;while((x-=w[i])>0&&i<w.length-1)i++;const e=K[i],q=due(e.id),l=r.last;if(q){r.due.splice(r.due.indexOf(q),1);if(q.by)(r.from[e.id]??=[]).push(q.by)}out.push(show(S,e,'soft'));r.last=l;r.soft=d}

// ---------- what waits, when and where ----------
export const inHours=(e,h)=>!e.h||(e.h[0]<e.h[1]?h>=e.h[0]&&h<e.h[1]:h>=e.h[0]||h<e.h[1]);
// a small one rests when two scenes were already lived today, or when the last one was of the same lane, less than five days ago (two, if nothing else waits)
const rests=(S,e,alone)=>{if(big(e)||e.soft)return false;const L=S.road.path.filter(p=>!p.miss&&ALL[p.id]&&!ALL[p.id].soft),l=L.at(-1);return L.filter(p=>p.d==S.day).length>1||!!l&&!fixed(e)&&lane(ALL[l.id])==lane(e)&&S.day-l.d<(e.soon?1:alone?2:5)};
export const waiting=(S,h)=>{if(away(S))return[];const L=Object.keys(S.road?.open||{}).map(id=>ALL[id]).filter(e=>e&&fits(S,e)),A=L.filter(e=>!e.soft&&!rests(S,e));const Q=(A.length?A:L.filter(e=>!e.soft&&!rests(S,e,1))).concat(L.filter(e=>e.soft)),W=new Set([S.road.main].filter(real));return(S.day>7?Q:Q.sort((a,b)=>big(b)-big(a)).filter(e=>!real(e.who)||W.has(e.who)||W.size<2&&W.add(e.who))).filter(e=>h==null||inHours(e,h))};
export const lines=(S,e)=>{asked=new Set;const L=e.l(S,has(S));S.road.ask={[e.id]:[...asked]};asked=null;return L};
export const fx=(S,c)=>typeof c.fx=='function'?safe(c.fx,{},S,has(S)):c.fx; // money that has to add up may be reckoned: fx:(S,has)=>({money:..})
export const answers=(S,e)=>{const L=(e.c||[]).filter(c=>(!c.when||safe(c.when,0,S,has(S)))&&(!c.need||S.tr[c.need[0]]>=c.need[1]));return L.length?L:[{t:'(Say nothing.)',m:'quiet'}]};
// an answer: seeds, what comes later, and a step on the road. The money and the moods in c.fx are the game's own business (api.apply)
export function choose(S,e,c){const r=S.road,i=(e.c||[]).indexOf(c),d=S.day,H=new Set(r.ask?.[e.id]||[]);if(e.when){asked=H;safe(e.when,0,S,has(S));asked=null}delete r.ask;
  delete r.open[e.id];r.done[e.id]=[d,i];if(!e.soft)r.last=d;for(const k of H){const b=r.by[k]||(r.done[k]?k:r.fb?.[ALSO[k]||k]||(S.end==k?'m_f1':null));if(b&&b!=e.id&&!(r.from[e.id]??=[]).includes(b))r.from[e.id].push(b)}
  for(const s of[].concat(c.s||[])){r.s[s]=d;r.by[s]=e.id}if(c.next)r.due.push({id:c.next,day:d+(c.in??3),by:e.id});if(e.who&&e.who!='me')habit(S,$c(["with_",0,"_n"],e.who));r.path.push({id:e.id,d,i});return typeof c.r=='function'?c.r(S,has(S)):c.r||''}
// The built scenes of act I and the side stories are nodes on the road too: m_a3, t_family. Their flags get the day and the scene they come from. story = STORY, tales = the ends that were reached
export function flags(S,story={}){const r=S.road;if(!r)return;r.fd??={};r.fb??={};r.main=S.end?'':story[S.node]?.who||'';const was=r.node,own=k=>[was,S.node].find(n=>n&&story[n]?.c?.some?.(c=>c.f==k));
  for(const k in S.flags)if(S.flags[k]&&!r.fd[k]){r.fd[k]=S.day;const n=own(k);if(n)r.fb[k]='m_'+n}
  if(was&&was!=S.node&&S.seen?.[was]&&!r.path.some(p=>p.id=='m_'+was)){const l=(S.log||[]).at(-1);r.path.push({id:'m_'+was,d:S.day,t:story[was]?.t||'',w:l?.[2]||''});r.last=S.day}r.node=S.node;
  for(const k in S.tales||{})if(S.tales[k].end&&!r.path.some(p=>p.id=='t_'+k)){r.path.push({id:'t_'+k,d:S.day,t:'',w:''});r.last=S.day}}
// a scene that only a mission opens (js/more/quest.js): it stays until it was played
export const openIt=(S,id)=>{if(ALL[id]&&!S.road.open[id]&&!S.road.done[id])S.road.open[id]={d:S.day,end:9999,why:'quest'}};
export const plan=(S,p)=>{S.road.plan.push({day:S.day,...p});return true};
// does somebody need you, or did you promise something, on this morning? then the film of the days stops
// where the grandmother is, for everything that wants to show her: shop (on her feet, behind the counter), away (three nights for the knee), up (upstairs: the knee, or a cough), hosp / home / above (the last weeks), back (she got up again, and sits), gone
export const granAt=S=>{const h=has(S),d=S.on?.d3,k=S.on?.d2;if(S.road){if(h('gran_goes'))return'gone';if(h('gran_stays'))return'back';if(h('hosp','home','above'))return h('hosp')?'hosp':h('home')?'home':'above';if(h('ill'))return'above'}
  if(d&&(k?S.day<k+3:S.node=='d2'))return'away';if(d&&S.day<d+16||/^d[34]$/.test(S.node||'')||S.more?.health?.gran?.st=='ill')return'up';return'shop'};
export const stop=(S,now)=>S.road.plan.find(p=>p.day==S.day&&!p.done)||now.open.find(big)||now.open.find(e=>e.who&&e.who!='me'&&!e.soft)||waiting(S).find(e=>e.must)||null;
export const ending=S=>{const h=has(S);return LANES.map(k=>{const L=ENDS.filter(e=>e.part==k),e=L.find(e=>e.when&&safe(e.when,0,S,h))||L.find(e=>!e.when);return e?{part:k,id:e.id,w:e.w,t:e.t,x:typeof e.x=='function'?e.x(S,h):e.x}:null}).filter(Boolean)};
export const calOf=cal;
