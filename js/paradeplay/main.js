// Ipoh Parade: puts the things to do into the mall once, and the people of one visit each time you come in.
import {K,tick as kit,fresh,wire,mem,note,hush,unarm,drop,el} from './kit.js';
import * as Food from './food.js';import * as Fun from './fun.js';import * as Court from './court.js';import * as Folk from './folk.js';import * as Work from './work.js';import * as Life from './life.js';
const P=[Food,Fun,Court,Folk,Work,Life];export {K,Food,Fun,Court,Folk,Work};
const loop={tick:dt=>{kit(dt)}};let had=null,money=null;K.visits=[];K.each=[];
const watch=()=>{const s=K.api.S,m=mem();if(money!=null&&s.money<money){const d=s.day;if(m.sp?.d!=d)m.sp={d,v:0};m.sp.v+=money-s.money}money=s.money};
export async function enter(api,m){K.api=api;K.m=m;wire();fresh();await m.ready;if(api.inside!==m)return;money=null;if(!api.extras.includes(loop))api.extras.push(loop);K.live=1;
  if(had!==m){had=m;m.pp=0;K.visits=[];K.props=[];K.each=[...P.map(p=>p.tick).filter(Boolean),watch]}
  while(m.pp<P.length){try{P[m.pp++].setup?.()}catch(e){console.warn('parade setup',e)}await new Promise(r=>setTimeout(r,30));if(api.inside!==m||!K.live)return}
  for(const f of K.visits)try{Promise.resolve(f()).catch(e=>console.warn('parade visit',e))}catch(e){console.warn('parade visit',e)}}
export function near(o){if(!K.live||K.g||K.api.busy)return null;return Work.nearRow(o)||Food.nearRow(o)||Court.nearRow(o)||Folk.nearRow(o)}
export function act(a){if(!K.live)return false;if(a.type=='pp'){if(a.run&&!K.api.busy)Promise.resolve(a.run()).catch(e=>{console.warn('parade act',e);K.api.busy=false});return true}
  const k=a.unit?.kind;if(k=='foodcourt'&&/^(buy|food)$/.test(a.type)){Food.order(a).catch(e=>console.warn('order',e));return true}
  if(a.type=='work')return Work.ask_(a);if(a.type=='talk'&&a.person&&!a.unit?.stall&&a.role&&a.role!='staff')return Folk.chat(a);return Court.mine(a)}
export const table=()=>K.live?Food.table():null,working=()=>!!Work.busy();
export function tick(){if(K.live&&!K.api.extras.includes(loop))K.api.extras.push(loop)}
export function left(){if(!K.live)return;K.live=0;Work.quit();if(K.g)K.g.end(null);K.o?.end(null);Food.left_();hush();note();for(const a of[...K.actors])a.gone();Life.leave();Court.leave();Folk.leave();unarm(K.api.P);drop(K.api.P);K.arms.length=0;K.timers.length=0;const e=el('ppline');e.classList.remove('on');const i=K.api.extras.indexOf(loop);if(i>=0)K.api.extras.splice(i,1)}
