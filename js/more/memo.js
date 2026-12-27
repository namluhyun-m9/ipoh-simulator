// What the player did today and yesterday, so that people can talk about it: ate, bought, wore, worked, drove, walked, stayed up, got wet, whom he sat with. It also gives js/calm.js its clock, brings the words of js/more/town_talk.js into the street,
// lets the neighbours remember what they have told you, and passes on the hints of the main story (js/more/hints.js). S.more.memo = {d,now,y,nb:{neighbour:{h}}}
import {CHAT,now} from '../culture.js';import {calm} from '../calm.js';import * as TT from './town_talk.js';import {hint} from './hints.js';
let A=null,t=0,far=0,wheel=0,late=0,last=null,own=0;const S=()=>A.S,m=()=>{const M=S().more.memo??={};if(M.d!==S().day){M.y=M.d===S().day-1?M.now||{}:{};M.now={};M.d=S().day;far=wheel=0}return M};
export const day=()=>{const M=m();return{now:M.now,y:M.y}};
const ctx=()=>({S:S(),h:A.hr(),rain:A.sky.st.rain,cal:S().cal||{},me:day(),night:A.hr()>19.3||A.hr()<6.5});
const ate=()=>{const b=A.inside?.b,q=$c([0," "],b?.n||'')+(A.inside?.kind||'');return b?.fam||b?.n=='Your home'?'home':/kopi|kedai/i.test(q)?'kopi':/mamak|nasi kandar/i.test(q)?'mamak':/cafe|café/i.test(q)?'cafe':/rest/i.test(q)?'rest':'stall'};
export default{name:'memo',
 init(api){A=api;calm.bind(()=>S().calm??={},{now:()=>A.abs(),day:()=>S().day,held:()=>!!(A.car||A.ride||A.busy||A.more.any('onduty'))});if(!own){own=1;CHAT.push(...TT.STREET);Object.defineProperties(now,{S:{get:S},H:{get:()=>A.said.H}});const n=TT.STREET.length;/* the stories in pieces, when the game already runs */import('./yarns_town.js').then(()=>CHAT.push(...TT.STREET.slice(n))).catch(e=>console.warn('yarns',e.message));import('./yarns_phone.js').catch(e=>console.warn('yarns',e.message))}now.me=day()},
 bought(it){if(!A||it.stolen)return;const M=m();if(it.fx?.hunger||it.x?.[2])M.now.ate=ate();else M.now.bought=String(it.n||'').toLowerCase()||'something'},
 act(a){if(a.t=='cook'&&A)m().now.ate='home';return false},
 newDay(){if(!A)return;const M=m();now.me=day();if(late)M.y.late=1;late=0},
 tick(dt){if(!A||A.mode!='play')return;const o=A.inside?null:A.car||A.P.o;if(o&&last){const d=Math.hypot(o.x-last.x,o.z-last.z);if(d<40)A.car?wheel+=d:far+=d}last=o&&{x:o.x,z:o.z};if((t-=dt)>0)return;t=5;const M=m(),n=M.now,s=S();
  if(wheel>1200)n.drove=1;if(far>900)n.walked=1;if(s.worked==s.day)n.worked=1;if(A.hr()>.2&&A.hr()<4&&s.need.energy>5)late=1;if((A.more.MORE.weather?.soaked?.()||0)>.6)n.wet=1;n.wear=s.look?.outfit;const w=A.more.MORE.friends?.FM?.cur?.g?.[0];if(w)n.with=w.id;now.me=day();
  if(!A.busy&&!A.car){const q=hint({S:s,abs:A.abs(),h:A.hr(),H:A.said.H});if(q)A.more.MORE.phone?.msg(q.who,q.t,null,{re:1})}},
 // ---------- for the others ----------
 day,ctx,hush:()=>calm.hush(), // hush: "Not yet" to the main story
 table:()=>TT.table(A.said.H,ctx()),boss:j=>TT.boss(A.said.H,{...ctx(),j}),
 again(k,L){const M=m(),q=(M.nb??={})[k]??={};return A.said.H.pick(L,{m:q,wait:200})||A.said.H.pick(TT.neigh(ctx()),{m:q,wait:60})||'Have you eaten?'}};
