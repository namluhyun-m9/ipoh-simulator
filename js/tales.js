// Side stories, scenes played on a set, and visits to the people behind the doors. main.js hands over its own helpers once (c).
import {DAYS} from './calendar.js';import * as T from 'three';
import {CAST} from './content.js';import {SETS,loadSets} from './homes.js';import {makeInterior} from './interior.js';import {makePerson,animate} from './people.js';
const FILES=[()=>import('./tales/youth.js'),()=>import('./tales/family.js'),()=>import('./tales/oldtown.js'),()=>import('./tales/work.js')];
export const TALES={};let all=null,c=null;
export const loadTales=()=>all??=Promise.all([loadSets(),...FILES.map(f=>Promise.resolve().then(f).then(m=>{for(const t of m.default){TALES[t.id]=t;for(const k in t.cast||{})CAST[k]??=who(t.cast[k])}}).catch(e=>console.warn('tales',e.message)))]);
const who=p=>({n:typeof p.n=='function'?p.n:()=>p.n,l:typeof p.l=='function'?p.l:()=>p.l}),V=a=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k;
export const init=h=>{c=h};
const st=()=>c.S().tales??={},now=()=>c.abs(),inHours=n=>{if(!n.when)return true;const h=c.hr(),[a,b]=n.when;return a<b?h>=a&&h<b:h>=a||h<b};
export const place=n=>typeof n.at=='string'?c.spot(n.at):{x:n.at[0],z:n.at[1]};
// ---------- which side stories run ----------
// a new one rings at most every few game hours, and never more than three wait at once
export function calls(){const S=c.S(),R=st();if(!S.seen.a1)return;const live=Object.values(R).filter(r=>r.node);if(live.length>2||S.nextCall>now())return;const L=Object.values(TALES).filter(t=>!R[t.id]&&(!t.if||t.if(S)));if(!L.length)return;const t=L[([...S.name+S.job].reduce((a,q)=>a*31+q.charCodeAt(0)|0,7)>>>3)%L.length]; // another life meets the stories in another order
  R[t.id]={node:t.start,open:now(),d:S.day};S.nextCall=now()+(live.length?210:90);c.Snd.good();c.toast(`Message from ${CAST[t.call[0]].n(S)}: ${t.call[1]}`)}
export const open=()=>Object.entries(st()).filter(([id,r])=>r.node&&TALES[id]).map(([id,r])=>{const n=TALES[id].nodes[r.node];return{id,r,t:TALES[id],n,ready:now()>=r.open&&inHours(n)&&(!n.dow||n.dow.includes(c.S().cal.w))&&(!n.if||!!n.if(c.S())),p:place(n)}});
export const goals=()=>open().filter(o=>o.ready).map(o=>({x:o.p.x,z:o.p.z,ch:o.t.n,tx:o.n.go,k:'tale',id:o.id}));
export const when=o=>o.n.dow&&!o.n.dow.includes(c.S().cal.w)?'on '+DAYS[o.n.dow[0]]:o.n.if&&!o.n.if(c.S())?'later':now()<o.r.open?'from '+c.clock12(o.r.open):o.n.when?'between '+c.clock12(o.n.when[0]*60)+' and '+c.clock12(o.n.when[1]*60):'now';
export const near=(o,r=3.6)=>open().filter(q=>q.ready&&Math.hypot(q.p.x-o.x,q.p.z-o.z)<r).sort((a,b)=>(b.id==c.S().follow)-(a.id==c.S().follow)||Math.hypot(a.p.x-o.x,a.p.z-o.z)-Math.hypot(b.p.x-o.x,b.p.z-o.z))[0];
export const label=(o)=>o.n.do||(o.n.who?'Talk to '+CAST[o.n.who].n(c.S()):'Look around');
// the person who waits on the street for you
let man=null,mk='';export async function wait(o){const q=o&&open().find(q=>q.ready&&q.n.who&&Math.hypot(q.p.x-o.x,q.p.z-o.z)<90),k=q?q.id+q.r.node:'';if(k==mk)return;mk=k;if(man){c.scene.remove(man.root);man=null}if(!q)return;const p=c.afoot(await makePerson(CAST[q.n.who].l(c.S()),false));if(k!=mk)return;p.o={x:q.p.x,z:q.p.z};c.settleOn(p);c.scene.add(p.root);man=p}
export const tick=dt=>{if(man)animate(man,dt,0)};
// ---------- one scene ----------
export async function play(q){const S=c.S(),P=c.P(),n=q.n;c.busy(true);c.open_();const set=n.in&&(SETS[n.in]||null),nm=k=>k=='me'?S.name||'You':CAST[k].n(S);let R=null,A={},shot=null,sv=null;c.toast(q.t.n+': '+n.t);
  const line=async([w,t,o={}])=>{act(o);const p=w=='*'?null:w=='me'?P:A[w]||(man&&w==n.who?man:null);if(o.cam||!R)view(o.cam);else if(R&&p&&w!='*')view(null);if(p&&p!==P&&(R||man)){if(last!==p){c.pair(p,!!R);last=p}}const said=c.say(w=='*'?'':nm(w),t,w=='*',p);for(const k in o.pose||{}){const p=k=='me'?P:A[k];if(p)p.pose=o.pose[k]}await said};let last=null;
  // people move while a line is on the screen: pose, walk to a place, or look another way
  const act=o=>{for(const k in o.pose||{}){const p=k=='me'?P:A[k];if(p)p.pose=o.pose[k]}for(const k in o.walk||{}){const p=k=='me'?P:A[k];if(p)p.way=o.walk[k]}if(o.snd)c.Snd.hit(o.snd,.4);o.run&&R?.api&&o.run(R.api,S)};
  const view=k=>{const v=k&&n.cam?.[k];if(!v){if(shot){shot=null;c.shot(null)}return}const a=V(v[0]),b=V(v[3]||v[0]),l=V(v[1]),m=V(v[4]||v[1]),d=v[5]||(v[3]?14:1);shot={t:0,dur:d,focus:a.distanceTo(l),fn:k=>{c.cam.position.lerpVectors(a,b,k);const q=l.clone().lerp(m,k);c.cam.lookAt(q);c.lens(c.fovFor(v[2]||42));shot&&(shot.focus=c.cam.position.distanceTo(q))}};c.shot(shot)};
  try{if(set){sv={o:{...P.o},r:P.root.rotation.y,up:P.root.parent};await c.fade(async()=>{const vp=set.shell.air||set.shell.high?null:await c.street();R=makeInterior('home',set.n,.31,1,{...set,scene:true});c.room(R);if(vp)c.dress(R);R.api={room:R,A,P,T,Snd:c.Snd,btn:hold,film:f=>{shot={t:0,dur:1e4,focus:4,fn:()=>{const[a,b,v]=f();c.cam.position.set(...a);const q=V(b);c.cam.lookAt(q);c.lens(c.fovFor(v||42));if(shot)shot.focus=c.cam.position.distanceTo(q)}};c.shot(shot)}};
        const put=async(k,[x,z,r=0,pose='idle'])=>{const p=k=='me'?P:await makePerson(CAST[k].l(S));p.o={x,z};p.root.position.set(x,0,z);p.root.rotation.y=r;p.pose=pose;if(p!==P){R.people.push(p);A[k]=p}R.scene.add(p.root)};
        await Promise.all(Object.entries({me:[0,R.D/2-1.4,Math.PI],...n.stage}).map(([k,v])=>put(k,v)));await Promise.race([R.ready,new Promise(r=>setTimeout(r,3500))]);await R.prepare?.(c.R,c.post);if(n.cam)view(n.first||Object.keys(n.cam)[0])});
      const up=R.update;R.update=(dt,k)=>{for(const p of[P,...Object.values(A)])if(p.way){const[x,z,r]=p.way,dx=x-p.root.position.x,dz=z-p.root.position.z,d=Math.hypot(dx,dz);if(d<.05){p.root.rotation.y=r??p.root.rotation.y;p.way=null;p.spd=0}else{const s=Math.min(d,1.05*dt);p.root.position.x+=dx/d*s;p.root.position.z+=dz/d*s;p.root.rotation.y=Math.atan2(dx,dz);p.spd=1.05}if(p===P){P.o.x=p.root.position.x;P.o.z=p.root.position.z}}up(dt,k)}}
    else if(man)c.pair(man,false);
    for(const l of n.l(S))await line(l);
    let how=null;if(n.game){how=await n.game({...(R?.api||{}),S,P,say:line,view,btn:hold});if(n.after)for(const l of n.after(S,how))await line(l)}
    const C=n.c?.length?await c.ask(n.c.filter(a=>!a.if||a.if(S,how))):{};if(C.f)S.flags[C.f]=1;if(C.t)S.log.push([S.day,q.t.n+': '+n.t,C.t]);c.apply(C.fx);if(C.r)await c.say('',C.r,true);if(C.l)for(const l of C.l(S))await line(l);
    const go=C.go||n.go2;if(go=='END'||!go){q.r.node='';q.r.end=C.f||n.end;c.Snd.good();const e=q.t.ends[q.r.end];setTimeout(()=>c.card(q.t.n,e,Object.values(st()).filter(r=>r.end).length,Object.keys(TALES).length),700)}else{const m=q.t.nodes[go];q.r.node=go;q.r.open=now()+(m.wait||0)*60;c.Snd.good();c.toast('Done. '+q.t.n+' goes on '+(now()<q.r.open||m.when?when({r:q.r,n:m}):'now')+'. It’s in your phone.')}
  }catch(e){console.warn('scene',q.id,e)}
  finally{shot=null;c.shot(null);if(R){await c.fade(async()=>{c.room(null);sv.up.add(P.root);P.o=sv.o;P.way=null;P.spd=0;P.pose='idle';c.settleOn(P);P.root.rotation.y=sv.r;R.dispose()})}$('choices').replaceChildren();mk='-';c.close_();c.busy(false);c.save()}}
const $=i=>document.getElementById(i);
// one button for hand work in a scene: label, step(dt, held, t) every frame, done() ends it. Mouse, finger or Space; "Skip" always works. Returns false when skipped
function hold(label,step,done,note=''){return new Promise(r=>{let on=false,skip=false,l=performance.now(),t=0;$('who').textContent='';if(note)$('line').textContent=note;$('next').hidden=true;const b=document.createElement('button'),s=document.createElement('button');b.innerHTML='<kbd>Space</kbd><span></span>';b.lastChild.textContent=label;s.innerHTML='<span>Skip</span>';s.onclick=()=>{skip=true};const d=e=>{e.preventDefault();on=true},u=()=>{on=false},K=e=>{if(!/^(Space|Enter)$/.test(e.code)||document.activeElement===s)return;e.preventDefault();e.stopImmediatePropagation();on=e.type=='keydown'};
  b.style.touchAction='none';b.addEventListener('pointerdown',d);addEventListener('pointerup',u);addEventListener('pointercancel',u);addEventListener('blur',u);addEventListener('keydown',K,true);addEventListener('keyup',K,true);$('choices').replaceChildren(b,s);
  const f=n=>{const dt=Math.min(.1,(n-l)/1000);l=n;t+=dt;if(!skip&&!done(t))step(dt,on,t);if(skip||done(t)){removeEventListener('pointerup',u);removeEventListener('pointercancel',u);removeEventListener('blur',u);removeEventListener('keydown',K,true);removeEventListener('keyup',K,true);$('choices').replaceChildren();return r(!skip)}requestAnimationFrame(f)};requestAnimationFrame(f)})}
// ---------- visits: the people who live behind a door ----------
export async function visit(a){const S=c.S(),s=a.set,k=a.id,f=s.fam[k],v=s.visits?.[k]||{},key='v_'+s.id+'_'+k,met=S.flags[key],nm=q=>q=='me'?S.name||'You':s.fam[q]?.n||CAST[q].n(S),man=q=>q=='me'?c.P():q==k?a.person:c.room_().acts.find(x=>x.id==q)?.person||null;c.busy(true);c.open_();const was=a.person.pose;c.pair(a.person,/sit|work/.test(was));
  try{if(met||!v.l){const L=[].concat(v.again||f.again||'…');await c.say(f.n,L[(S.seen[key]=(S.seen[key]||0)+1)%L.length],false,a.person);c.apply({social:4})}
    else{for(const[w,t]of v.l(S))await c.say(w=='*'?'':nm(w),t,w=='*',w=='*'?null:man(w));S.flags[key]=1;if(v.c){const C=await c.ask(v.c.filter(q=>!q.if||q.if(S)));if(C.f)S.flags[C.f]=1;c.apply(C.fx);S.log.push([S.day,s.n,C.t]);if(C.r)await c.say('',C.r,true)}else c.apply({social:9,mood:5})}}
  finally{a.person.pose=was;c.close_();c.pass(8);c.busy(false);c.save()}}
export async function look(a){c.busy(true);c.open_();try{for(const t of[].concat(a.txt))await c.say('',typeof t=='function'?t(c.S()):t,true);const k='l_'+a.key,S=c.S();if(a.fx&&!S.seen[k])c.apply(a.fx);S.seen[k]=1;if(a.min)c.pass(a.min)}finally{c.close_();c.busy(false)}}
