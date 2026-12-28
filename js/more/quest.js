// The main story leads: there is always one mission, with a name, a reason, a next step and a mark on the road. When a mission has to wait for its day, the player may walk about freely or go straight to that day (N).
// Nobody is forced: a side story or a mark of one's own comes first when the player chose it, and "Let me walk around by myself" in the diary switches the leading off (S.quest.off).
// What the missions are: js/quest_list.js. The scenes: STORY (js/content.js) and js/road/*.js. S.quest = {off, on:id shown, i:step, st:{state of that step}, done:{id:day}, post:id whose last steps still run}
import {LIST,CH,BIG} from '../quest_list.js';import * as R from '../road.js';import {STORY,CAST} from '../content.js';import {label,cal,DAYS} from '../calendar.js';import {partner} from '../road/after.js';import {mine} from '../road/love2.js';
const {hypot,sin,cos,atan2,min,max,PI}=Math,D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
let A=null,T=0,sec=0,men=[],walker=null,busy=0,shown='',box=null,LOOKS={},hush=0,bar=null;
const S=()=>A.S,Q=()=>S().quest,r=()=>S().road,has=()=>R.has(S()),here=()=>A.inside?A.outPos:A.car||A.P.o,M=()=>A.more.MORE;
const say=f=>$r($r(String(typeof f=='function'?f(S(),has()):f??''),'replaceAll','{gran}',CAST.gran.n(S())),'replaceAll','{name}',S().name||'you');
const PL={shop:()=>A.SP.shop,home:()=>A.SP.home,clinic:()=>({x:A.SP.clinic.x+2,z:A.SP.clinic.z})},xz=p=>typeof p=='function'?xz(p(S(),has())):Array.isArray(p)?{x:p[0],z:p[1]}:PL[p]?.()||{x:p.x,z:p.z};
const node=id=>STORY[id],echo=id=>R.ALL[id];
// ---------- which mission ----------
const nodeOpen=()=>{const s=S(),n=STORY[s.node];return!!n&&!s.end&&A.abs()>=s.open&&!((n.by?.(s)||0)>s.day)};
// everything that can be played now, the most urgent first: a day that does not wait, then what has waited longest
function ready(){const s=S(),q=r();if(!q||!s.seen.a1)return s.node=='a1'?['a1']:[];const L=[];if(nodeOpen()&&LIST[s.node])L.push([s.node,Math.floor(s.open/1440)+.5]);
  for(const id in q.open){const e=echo(id);if(e&&LIST[id]&&(R.waiting(s).includes(e)))L.push([id,R.fixed(e)&&q.open[id].end<900?-1:e.must?0:q.open[id].d])}
  const a=nextAfter();if(a&&!q.open[a]&&s.day>=dayAfter(a)){if(a=='af_love')echo(a).who=partner(has());R.openIt(s,a);if(q.open[a])L.push([a,999])}
  return L.sort((a,b)=>a[1]-b[1]).map(q=>q[0])}
// the chapter after Popo, one scene a day: only after the last day of the three months
const AFTER=['af_room','af_love','af_go','af_where','af_bye'],nextAfter=()=>{const d=r()?.done;if(!d?.last||!d.gran_goes)return null;return AFTER.find(id=>!d[id]&&!(id=='af_love'&&!partner(has()))&&!(id=='af_where'&&!has()('af_far')))||null},dayAfter=a=>{const d=r().done,p=AFTER.slice(0,AFTER.indexOf(a)).reverse().find(id=>d[id]);return a=='af_where'?d.af_go[0]:(p?d[p][0]:r().over||S().day)+1};
// what comes next when nothing can be played: {id,day,min}
export function coming(){const s=S(),q=r();if(!q||!s.seen.a1)return null;const L=[];const n=STORY[s.node];if(n&&!s.end&&LIST[s.node]){const by=n.by?.(s)||0;L.push({id:s.node,day:max(by,Math.floor(s.open/1440)),min:max(s.open%1440,(n.hours?.[0]||0)*60)})}
  for(const id in LIST){const e=echo(id);if(!e||q.done[id]||q.open[id]||q.miss[id]||!e.day||q.free&&!q.done.ill)continue;let ok=true;try{ok=!e.when||!!e.when(s,has())}catch{}if(!ok)continue;const d=max(s.day+1,e.day[0]);if(R.fixed(e)&&e.day[0]<s.day)continue;L.push({id,day:d,min:(e.h?.[0]||8)*60})}
  const a=nextAfter();if(a)L.push({id:a,day:max(s.day,dayAfter(a)),min:9*60});
  return L.sort((a,b)=>a.day-b.day||a.min-b.min)[0]||null}
const cur=()=>{const q=Q();if(!q)return null;if(q.post&&LIST[q.post])return q.post;return ready()[0]||null};
const steps=(id,post)=>{const m=LIST[id];let L=m?.[post?'post':'pre']||[];if(typeof L=='function')L=L(S(),has());return L};
// the step now: {id,m,post,s:step or null when the scene itself is next,i,n}
function now(){const q=Q(),id=cur();if(!id)return null;const post=q.post==id,m=LIST[id],pre=steps(id),L=post?steps(id,1):pre;if(q.on!=id||q.p!=(post?1:0)){q.on=id;q.p=post?1:0;q.i=0;q.st={}}const i=min(q.i,L.length),extra=!post,all=pre.length+1+(post?L.length:steps(id,1).length);if(post&&i>=L.length){q.post=null;finish(id);return now()}
  return{id,m,post,s:L[i]||null,i,k:(post?pre.length+1:0)+i+1,n:all,extra}}
// ---------- finished ----------
function finish(id){const q=Q();if(q.done[id])return;q.done[id]=S().day;q.on=null;const m=LIST[id];const soft=/^(ill|who|gran_goes|last|af_room)$/.test(id);banner(soft?'done soft':'done',m,say(m.did));if(!soft)A.Snd.good?.();A.save()}
function lived(id){const q=Q();if(q.done[id]||q.post==id)return;const L=steps(id,1);if(L.length&&!q.off){q.post=id;q.on=null;A.save()}else{q.post=null;finish(id)}}
function check(){const s=S(),q=Q(),p=r();if(!p)return;for(const id in LIST){if(q.done[id]||q.post==id)continue;if(node(id)?s.seen?.[id]&&s.node!=id:p.done?.[id])return lived(id)}}
const next=()=>{const q=Q();q.i++;q.st={};clear();A.Snd.good?.();A.save()};
// ---------- the banner: begin and end of a mission ----------
const mark=m=>BIG[Object.keys(LIST).find(k=>LIST[k]==m)]? $t`<i class="turn">${A.esc('Turning point')}</i>`:'';
// are these the answers of a scene that decides something later? (js/main.js, ask)
const turn=cs=>{const L=Object.keys(BIG).filter(k=>BIG[k]>1).flatMap(k=>(node(k)||echo(k))?.c||[]);return cs.some(c=>L.includes(c.c||c))};
function banner(kind,m,line){const done=kind.startsWith('done');if(Q()?.off&&!done)return;box.className=kind;box.innerHTML= $t`${done?'':mark(m)}<small>${A.esc(kind=='done'?'Mission complete':done?'': $t`Main story · ${CH[m.ch]}`)}</small><b>${A.esc(say(m.t))}</b><p>${A.esc(line)}</p>`;box.hidden=false;void box.offsetWidth;box.classList.add('on');hush=T+(done?5.2:6.5)}
// ---------- the mark and the line ----------
const FREE=(tx,ch='')=>{const o=here();return{x:o.x,z:o.z,ch,tx,k:'free',free:1}};
const when=c=>{const s=S(),t=A.clock12(c.min);return c.day==s.day?t:c.day==s.day+1? $t`tomorrow, ${t}`:`${label(c.day)}`};
function sceneGoal(id,m){const s=S(),n=node(id),h=A.hr(),t=say(m.t);if(n){const p=typeof n.at=='string'?A.SP[n.at]||A.Tales.place(n):{x:n.at[0],z:n.at[1]};return{x:p.x,z:p.z,ch:t,tx:say(n.go)}}
  const e=echo(id),at=R.atOf(s,e),o=here();if(!R.inHours(e,h))return{...FREE( $t`From ${A.clock12(e.h[0]*60)}.`,t),wait:e.h[0]};if(at=='phone')return{...FREE($c([0," ",1],M().road.askOf(e),A.touch?'Tap here to read it.':'Press N to read it.'),t)};
  if(at=='eat'){const p=A.eatPlace();return{x:p.x,z:p.z,ch:t,tx: $t`Have a meal at ${p.n}, or anywhere you like.`,k:'eat'}}const p=M().road.spotOf(e);return p?{x:p.x,z:p.z,ch:t,tx:say(e.do)||M().road.askOf(e)}:null}
function stepGoal(q){const s=q.s,st=Q().st,t=say(q.m.t),o=here(),g=(p,tx)=>({x:p.x,z:p.z,ch:t,tx});
  if(s.k=='do'){const P=points(s),n=P.length,d=(st.d||[]).length,L=P.filter((p,i)=>!(st.d||[]).includes(i)).sort((a,b)=>D(a,o)-D(b,o));return g(L[0]||o,n>1? $t`${say(s.tx)} (${d} of ${n})`:say(s.tx))}
  if(s.k=='go')return g(xz(s.at),say(s.tx));if(s.k=='eat'){const p=A.eatPlace();return{...g(p,say(s.tx)),k:'eat'}}
  if(s.k=='shift'){const j=A.job(),p=A.SP[j.spot];return S().worked>=S().day||A.hr()>=j.h[1]-2?{...FREE( $t`${say(s.tx)}: tomorrow from ${j.h[0]}:00.`,t),wait:j.h[0]}:{...g(p, $t`${say(s.tx)}: ${j.t}, at ${j.at}.`),k:'work'}}
  if(s.k=='find'){const L=order(s),i=min(st.n||0,L.length-1);return g(xz(s.at[L[i]]), $t`${say(s.tx)}: ${s.n[L[i]]}.`)}
  if(s.k=='walk')return walker&&D(walker.o,o)>30&&!walker.in?g(walker.o,'Wait for her. She walks slowly.'):g(xz(s.to),say(s.tx))}
const order=s=>{const st=Q().st;if(!st.o){const o=here();st.o=s.at.map((p,i)=>i).sort((a,b)=>D(xz(s.at[a]),o)-D(xz(s.at[b]),o));st.need=1+(Math.random()*2|0)}return st.o};
export function goal(){const q=Q();if(!q||q.off||!r()&&S().node!='a1')return null;if(S().follow)return null;const n=now();if(!n){const c=coming();if(!c)return null;return FREE( $t`Next: ${say(LIST[c.id].t)}, ${when(c)}. ${A.touch?'Tap here':'Press N'} to go straight there, or look around.`,'Free time')}
  let g=n.s?stepGoal(n):sceneGoal(n.id,n.m);if(!g)return null;if(g.wait!=null)g.tx=$c([0,1],g.tx, $t` ${A.touch?'Tap here':'Press N'} to wait.`);g.k??='quest';g.main=1;g.step=n.n>1? $t`step ${n.k} of ${n.n}`:'';return g}
// ---------- places to do something ----------
function points(s){const st=Q().st;st.p??=s.at.map(p=>{const q=xz(p),f=free(q);return[+f.x.toFixed(1),+f.z.toFixed(1)]});return st.p.map(p=>({x:p[0],z:p[1]}))}
function free(q){for(let k=0;k<460;k++){const a=k*2.4,d=k<1?0:.35*Math.sqrt(k)*1.6,o={x:q.x+sin(a)*d,z:q.z+cos(a)*d},x=o.x,z=o.z;if(A.W.collide(o,.45)||hypot(o.x-x,o.z-z)>.02||A.W.isWater?.(x,z))continue;const e=A.W.roadAt(x,z,14,e=>e.c>0&&e.c<9);if(e&&e.d<e.r.w+.35)continue;return{x,z}}return q}
const look=k=>LOOKS[k]||(CAST[k]?{n:CAST[k].n(S()),l:CAST[k].l(S())}:null),nameOf=k=>look(k)?.n||'';
async function person(k,p){const l=look(k);if(!l)return null;const b=A.afoot(await A.makePerson({...l.l},false));b.o={x:p.x,z:p.z};b.pose='wait';b.k=k;A.settleOn(b);const o=here();b.root.rotation.y=atan2(o.x-p.x,o.z-p.z);A.scene.add(b.root);A.extras.push(b);return b}
const drop=b=>{b.root.removeFromParent();const i=A.extras.indexOf(b);if(i>=0)A.extras.splice(i,1)};
function clear(){for(const b of men)if(b)setTimeout(()=>drop(b),b.said?9000:0);men=[]}
let making=0;
const same=(a,b)=>!!b&&a.id==b.id&&a.i==b.i&&!a.post==!b.post; // a list made by a function is another one each time
async function staff(q){const s=q.s;if(!s||s.k!='do'||!s.who||making)return;const P=points(s),o=here(),d=Q().st.d||[];for(let i=0;i<P.length;i++)if(!d.includes(i)&&!men[i]&&D(P[i],o)<85){making=1;try{const b=await person(s.who[i],P[i]);if(same(q,now()))men[i]=b;else if(b)drop(b)}catch(e){console.warn('quest',e.message);men[i]=null}finally{making=0}return}}
function voice(who,t){const e=A.$('heard');if(!e)return;e.classList.remove('on','own');void e.offsetWidth;e.innerHTML=(who? $t`<b>${A.esc(who)}</b> `:'')+A.esc(t);e.classList.add('on')}
async function act(s,i){if(busy||A.busy)return;busy=1;A.busy=true;const P=A.P,b=men[i],p=points(s)[i],t=b?b.root.position:p;try{P.root.rotation.y=atan2(t.x-P.o.x,t.z-P.o.z);if(b){A.lookAt(b,P);b.root.rotation.y=atan2(P.o.x-b.o.x,P.o.z-b.o.z)}
    if(s.give&&b){A.more.own(s.give);await Promise.race([A.more.give(b,s.give),A.wait(3500)])}else if(s.pose){const was=P.pose;P.pose=s.pose;await A.wait((s.sec||2)*1000);P.pose=was}else await Promise.race([Promise.all([A.gesture(P,b?'give':'place',{seconds:s.sec||1.7}),b&&A.gesture(b,'take',{seconds:s.sec||1.7})]),A.wait((s.sec||1.7)*1000+500)])}catch(e){console.warn('quest',e.message)}
  A.busy=false;busy=0;const st=Q().st;(st.d??=[]).push(i);A.Snd.ui?.();if(b){b.said=1;b.speak=true;setTimeout(()=>{b.speak=false},2600);voice(nameOf(s.who[i]),say(s.say?.[i]))}A.pass(6);if(st.d.length>=s.at.length)next();else A.save()}
// ---------- somebody who comes along ----------
async function follow(s){if(walker||making)return;making=1;try{const p=A.P,y=p.root.rotation.y,o={x:p.o.x-cos(y)*.9,z:p.o.z+sin(y)*.9};A.W.collide(o,.3);walker=await person(s.who,o);if(walker){walker.pose='idle';walker.vel=0;walker.t=0;walker.n=0;if(s.who=='gran')M().gran?.stick?.(walker)}}finally{making=0}}
const byeWalker=()=>{if(!walker)return;M().gran?.unstick?.(walker);drop(walker);walker=null};
function lead(s,dt){const w=walker,p=A.P;if(!w)return void follow(s);const c=A.car;w.t+=dt;if(c){if(!w.in&&hypot(c.x-w.o.x,c.z-w.o.z)<14){w.in=1;w.root.visible=false}}else if(w.in&&!A.inside){w.in=0;w.root.visible=true;const y=p.root.rotation.y;w.o={x:p.o.x-cos(y)*.9,z:p.o.z+sin(y)*.9};A.W.collide(w.o,.3)}
  if(w.in){w.o.x=c?.x??w.o.x;w.o.z=c?.z??w.o.z}else if(!A.inside&&!A.busy){const y=p.root.rotation.y;let x=p.o.x-cos(y)*.8,z=p.o.z+sin(y)*.8;const d=hypot(x-w.o.x,z-w.o.z),v=d<.35?0:min(1.35,.5+d*.35);w.vel+=(v-w.vel)*min(1,dt*4);if(d>.05){const a=atan2(x-w.o.x,z-w.o.z);w.o.x+=sin(a)*w.vel*dt;w.o.z+=cos(a)*w.vel*dt;w.root.rotation.y+=atan2(sin(a-w.root.rotation.y),cos(a-w.root.rotation.y))*min(1,dt*5)}A.W.collide(w.o,.28);A.settleOn(w,dt);if(d<9&&!p.fast)p.pace=min(p.pace||1,d<4?.55:.4)}
  if(!A.busy&&s.say&&w.t>6+w.n*13&&w.n<s.say.length)voice(nameOf(s.who),say(s.say[w.n++]));
  if(D(w.o,xz(s.to))<11&&(!c||c.v<1.5)){byeWalker();next()}}
async function hurryHome(s){if(busy||A.busy)return;busy=1;A.busy=true;try{await A.fade(async()=>{const p=xz(s.to),f=free({x:p.x+1.5,z:p.z+1.5});A.P.o.x=f.x;A.P.o.z=f.z;await A.settle?.(f.x,f.z);A.settleOn(A.P);if(walker)walker.o={x:f.x+.8,z:f.z};A.pass(25)})}finally{A.busy=false;busy=0}}
// ---------- N: go to the next thing, or wait for the hour ----------
async function skip(){if(A.busy||A.car||A.ride||A.mode!='play')return false;const n=now(),s=S();if(n){const e=!n.s&&!n.post&&!node(n.id)&&echo(n.id);if(e&&R.atOf(s,e)=='phone'&&R.inHours(e,A.hr())&&!A.inside){M().road.open(n.id);return true}const g=goal();if(g?.wait==null)return false;const h=g.wait,m=A.hr()<h?h*60-s.min:1440-s.min+h*60;A.busy=true;try{await A.fade(async()=>{A.pass(m+2);Object.assign(s.need,{energy:max(s.need.energy,70),hunger:max(s.need.hunger,45)})})}finally{A.busy=false}A.toast( $t`${DAYS[cal(s.day).w]}, ${A.clock12(s.min)}`);A.save();return true}
  const c=coming();if(!c)return false;if(c.day>s.day){await M().road.days(c.day-s.day);if(s.day>=c.day&&s.min<c.min&&!now())s.min=c.min;A.save();return true}
  const m=c.min-s.min;if(m>0){A.busy=true;try{await A.fade(async()=>A.pass(m+1))}finally{A.busy=false}}A.save();return true}
// ---------- who you like: the player decides, and can always go and see that person ----------
export const LOVE={kahmun:{n:'Kah Mun',x:'She sells phones in the mall. Loud, funny and always hungry.',at:'She’s at her phone counter in the mall.',from:5,ids:'lv_screen lv_coupon lv_hor lv_hormiss lv_supper lv_drive lv_sgp lv_lang lv_jeal lv_mother lv_kmq lv_km_end'},
 kugan:{n:'Kugan',x:'He works in Kuala Lumpur and comes home on Fridays. Calm, and terrible at badminton.',at:'He’s in Kuala Lumpur during the week. Try again from Friday to Sunday.',from:2,ids:'lv_wrong lv_wrong2 lv_court1 lv_station lv_marry lv_river lv_offer lv_kgq lv_kg_end'},
 kelvin:{n:'Kelvin',x:'He runs a small game shop in the mall. Shy at first, then you can’t stop him.',at:'He’s in his shop in the mall.',from:8,ids:'lv_quest lv_quest2 lv_kv_din lv_kvm lv_kv_late lv_kvq'},
 joan:{n:'Joan',x:'She walks along the river every evening with earphones that aren’t plugged in.',at:'She walks by the river in the late afternoon.',from:6,ids:'lv_j1 lv_j2 lv_j3 lv_j4 lv_j5 lv_j6'}};
const loveNow=k=>LOVE[k].ids.split(' ').find(id=>{const q=r();return q.open[id]}),loveNext=k=>{const s=S(),q=r(),h=has();if(s.day<LOVE[k].from)return null;const due=q.due?.find(d=>LOVE[k].ids.split(' ').includes(d.id));if(due)return due.id;return LOVE[k].ids.split(' ').find(id=>{const e=echo(id);if(!e||q.done[id]||q.open[id]||!e.day&&!e.when)return false;if(e.day&&(s.day<e.day[0]-2||s.day>max(e.day[1],80)))return false;try{return!e.when||!!e.when(s,h)}catch{return false}})||null};
function loveBox(){const q=r(),e=A.esc;if(!q||!S().seen.a1||S().day<2)return'';const h=has(),me=mine(h),L=Object.entries(LOVE).map(([k,p])=>{const met=p.ids.split(' ').some(id=>q.done[id]),on=loveNow(k),nx=on||loveNext(k),st=me==p.n?'You two are together, or nearly.':met?'You know each other.':'You haven’t met yet.';return $t`<div class="lv"><b>${e(p.n)}</b><small>${e(st)}</small><p>${e(p.x)}</p>${nx? $t`<button data-love="${k}">${e(met?'Spend time together':'Meet this person')}</button>`: $t`<p class="dim">${e(S().day<p.from?'You’ll meet in a few days.':met?'Nothing planned. Try again tomorrow.':p.at)}</p>`}</div>`}).join('');
 return $t`<details class="mlove"><summary>${e('Who do you like?')}</summary><p>${e('You decide who you spend your time with: one of these four, or nobody. It’s your life.')}</p>${L}</details>`}
function see(k){const s=S(),q=r();let id=loveNow(k);if(!id){id=loveNext(k);if(!id)return;R.openIt(s,id);if(q.due)q.due=q.due.filter(d=>d.id!=id);const w=q.open[id];if(w)w.end=max(s.day+4,s.day+(echo(id).stay||0))}s.follow='e:'+id;A.save();A.closePanel();A.Snd.good?.();A.toast( $t`The mark shows you the way to ${LOVE[k].n}.`)}
// ---------- the page in the diary ----------
export function page(){const q=Q(),e=A.esc,n=now(),c=!n&&coming(),g=n&&!q.off?goal():null;let h='';
  if(n)h+= $t`<div class="mnow">${mark(n.m)}<small>${e($c(["Main story · ",0],CH[n.m.ch]))}</small><h3>${e(say(n.m.t))}</h3><p>${e(say(n.m.why))}</p><ol>${list(n).map(l=> $t`<li class="${l[1]}">${e(l[0])}</li>`).join('')}</ol></div>`;
  else if(c)h+= $t`<div class="mnow">${mark(LIST[c.id])}<small>${e('Next in the main story')}</small><h3>${e(say(LIST[c.id].t))}</h3><p>${e(when(c)[0].toUpperCase()+when(c).slice(1))}. ${e('Until then you’re free: work, meet friends, look around.')}</p><button class="go" id="qskip">${e('Go straight to that day')}</button></div>`;
  h+= $t`<div class="row"><button id="qoff" aria-pressed="${q.off?'true':'false'}">${e(q.off?'Lead me through the story again':'Let me walk around by myself')}</button></div>`;
  const D_=Object.keys(q.done).filter(k=>LIST[k]);h+=loveBox();if(D_.length)h+= $t`<details class="mdone"><summary>${e( $t`Finished: ${D_.length}`)}</summary>${D_.reverse().map(k=> $t`<p><b>${e(say(LIST[k].t))}</b> ${e(say(LIST[k].did))}</p>`).join('')}</details>`;return h}
const list=n=>{const pre=steps(n.id),post=steps(n.id,1),L=[...pre.map(s=>say(s.tx)),(()=>{const g=node(n.id)?say(node(n.id).go):M().road.askOf(echo(n.id));return g})(),...(n.post?post:[]).map(s=>say(s.tx))];return L.map((t,i)=>[t,i+1<n.k?'ok':i+1==n.k?'on':''])};
export function wire(redraw){const o=A.$('qoff'),k=A.$('qskip');if(o)o.onclick=()=>{A.Snd.ui();Q().off=Q().off?0:1;S().follow=null;shown='';A.save();redraw()};if(k)k.onclick=()=>{A.closePanel();skip()};for(const b of document.querySelectorAll('[data-love]'))b.onclick=()=>see(b.dataset.love)}
const css=`.turn{display:inline-block;margin:0 0 6px;padding:2px 12px;border-radius:99px;background:var(--gold);color:#241c12;font:600 14px/1.6 var(--ui)}#mission{position:fixed;left:50%;top:15%;transform:translate(-50%,-14px);z-index:9;width:min(560px,86vw);text-align:center;pointer-events:none;opacity:0;transition:opacity .5s,transform .6s cubic-bezier(.2,.8,.2,1);padding:16px 34px 20px;border-radius:18px;background:rgba(24,20,18,.84);box-shadow:0 12px 40px rgba(0,0,0,.35);zoom:var(--z,1)}#mission.on{opacity:1;transform:translate(-50%,0)}#mission small{display:block;color:var(--gold);font:500 14px/1.5 var(--ui)}#mission b{display:block;font:500 30px/1.22 var(--ui);color:var(--cream);margin:2px 0 6px;text-wrap:balance}#mission p{margin:0;font:400 17px/1.45 var(--ui);color:#f3ecdf;text-wrap:pretty}#mission.done:not(.soft) b::before{content:'';display:inline-block;width:.62em;height:.34em;border:solid var(--gold);border-width:0 0 3px 3px;transform:rotate(-45deg) translate(2px,-5px);margin-right:.5em}
.touch #mission{top:22%;padding:12px 18px}.touch #mission b{font-size:22px}.touch #mission p{font-size:15px}#mission small:empty{display:none}@media(max-width:960px){body:not(.touch) #mission{top:max(15%,106px)}}@media(max-height:480px){.touch #mission{top:8%}}body:is(.talking,.dayfilm,.ncam) #mission,body:has(#talk:not([hidden])) #mission{opacity:0}body:has(#mission.on) #tip,.touch:has(#mission.on) #phban{visibility:hidden}body:not(.touch):has(#mission.on) #phban{top:auto;bottom:92px}
#goal.main #goalch::before{content:'';display:inline-block;width:8px;height:8px;margin:0 8px 1px 1px;background:var(--gold);transform:rotate(45deg)}
.mnow .turn{display:table}.mnow{border:1px solid var(--line);border-radius:14px;padding:14px 18px 16px;margin:0 0 14px}.mnow small{color:var(--gold);font-size:14px}.mnow h3{margin:2px 0 4px;font:500 23px/1.25 var(--ui);color:var(--cream)}.mnow p{margin:0 0 8px}.mnow ol{margin:0;padding-left:1.4em;line-height:1.7}.mnow li{color:#cfc5d8}.mnow li.on{color:var(--cream);font-weight:600}.mnow li.ok{text-decoration:line-through;opacity:.7}.mdone p{margin:6px 0}.mdone,.mlove{margin:0 0 14px}.mlove summary,.mdone summary{cursor:pointer;padding:10px 0;font-size:17px}.lv{border-top:1px solid var(--line);padding:10px 0 12px;display:grid;gap:2px}.lv p{margin:0}.lv button{justify-self:start;margin-top:6px}.lv .dim{opacity:.75}@media(prefers-reduced-motion:reduce){#mission{transition:opacity .2s}}`;
export default{name:'quest',
 async init(api){A=api;const st=document.createElement('style');st.textContent=css;document.head.append(st);box=document.createElement('div');box.id='mission';box.setAttribute('role','status');box.hidden=true;document.body.append(box);const s=S();const old=!s.quest;s.quest??={done:{},i:0,st:{}};
  if(old)for(const id in LIST)if(node(id)?s.seen?.[id]&&s.node!=id:s.road?.done?.[id])s.quest.done[id]=s.day; // a life that began before there were missions
  if(s.road&&!s.road.done?.gran_stays)s.road.goes=1;if(s.road&&echo('af_love'))echo('af_love').who=partner(has())||'kahmun';
  await import('./persons.js').then(m=>{for(const p of m.PERSONS)LOOKS[p.id]={n:p.n,l:p.l}}).catch(()=>{});
  A.$('goal')?.addEventListener?.('click',()=>{const g=goal();if(A.mode=='play'&&!A.busy&&g&&(g.wait!=null||g.free&&g.ch=='Free time'))skip()});
  if(typeof window!='undefined'&&window.__g)window.__g.quest={goal,now,ready,coming,skip,page,act:i=>act(now().s,i),get men(){return men},get walker(){return walker},next,LIST}},
 turn,freeGoal(){return S().quest?goal():null},page,wire,skip,coming,busyNow:()=>!!now(),
 due(){return!!ready().length},
 near(o){if(!Q()||busy||A.inside)return null;const n=now(),s=n?.s;if(!n||Q().off)return null;if(!s){const e=!n.post&&echo(n.id);return e&&!node(n.id)&&!A.car&&R.atOf(S(),e)=='phone'&&R.inHours(e,A.hr())?['E','Read the message',()=>M().road.open(n.id),{last:1}]:null}if(s.k=='do'&&!A.car){const P=points(s),d=Q().st.d||[];for(let i=0;i<P.length;i++)if(!d.includes(i)&&D(P[i],o)<2.6&&!(s.who&&men[i]===undefined))return['E',Array.isArray(s.v)?s.v[i]:s.v,()=>act(s,i),{first:2}]}
  if(s.k=='walk'&&walker&&!A.car&&walker.t>20&&D(walker.o,o)<4&&D(o,xz(s.to))>60)return['E','Take her arm and go home',()=>hurryHome(s)];return null},
 key(c){if(c!='KeyN'||A.mode!='play'||A.busy)return false;const g=goal();if(!g||g.wait==null&&!(g.free&&!now()))return false;skip();return true},
 bought(it){if(it?.stolen||!Q())return;const n=now();if(n?.s?.k=='eat'&&(it.fx?.hunger||it.x?.[2]))next()},
 tick(dt){if(!A||!Q()||A.mode!='play')return;T+=dt;if(!box.hidden&&T>hush){box.classList.remove('on');if(T>hush+.8)box.hidden=true}if(A.busy)return;const q=Q(),n0=q.off?null:now(),s=n0?.s;if(walker&&s?.k!='walk')byeWalker();if(s?.k=='walk'){lead(s,min(dt,.1))}
  if((sec-=dt)>0)return;sec=.5;check();const n=now();if(!n||q.off)return;const id=n.id+(n.post?'+':'');if(shown!=id&&box.hidden&&!A.inside&&(r()||n.id=='a1')){const first=shown!==n.id;shown=id;if(!n.post&&first&&!(q.seen??={})[n.id]){q.seen[n.id]=1;banner('new',n.m,say(n.m.why))}}
  const st=q.st;if(!n.s)return;const o=here();if(n.s.k=='go'&&D(o,xz(n.s.at))<(n.s.r||10))next();else if(n.s.k=='shift'){st.b??=S().shifts;if(S().shifts>st.b)next()}
  else if(n.s.k=='find'){const L=order(n.s),i=min(st.n||0,L.length-1),p=xz(n.s.at[L[i]]);if(D(o,p)<13){if(i>=min(st.need,L.length-1)){const w=r().open[n.id],f=free(p);if(w)w.at=[f.x,f.z];next();voice('',say('You see her. She’s standing there with her small purse.'))}else{st.n=i+1;voice('Somebody',say(n.s.wrong[i%n.s.wrong.length]));A.save()}}}
  else staff(n)}};
