// What the player has already heard, for the whole life, kept in the save: a line that was never heard goes first, then a short word ("Can."), then the one heard longest ago, never within three weeks and never twice from the same person.
// A line counts as heard when one of its sentences (four words or more) was heard. Pure, so node can count with it. In the save: S.heard={v:2,w:{day:'codes one after another'}}, about 15 kB for three months.
const WAIT=21,FULL=700;
const code=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0).toString(36).padStart(7,'0').slice(-5)};
// its long sentences; a line made only of short ones ("Wah. So fast. Like a bus.") counts as a whole from five words on
export const parts=t=>{const L=cut(t),l=L.filter(long),a=$j(L,' ');return l.length?l:a.split(' ').length>4?[a]:[]};
const cut=t=>String(t).toLowerCase().split(/(?<=[.!?…。？！]["”’)]*)\s*/u).map(s=>$r(s.replace(/[’'"“”]/g,''),'replace',/[^\p{L}\p{N}]+/gu,' ').trim()).filter(Boolean),long=s=>s.split(' ').length>3||/[\u3400-\u9fff]{4}/.test(s),codes=t=>parts(t).map(code);
const MAPS=new WeakMap;
export class Heard{
  // get(): S.heard from the save; day(): today
  constructor(get,day){this.get=get;this.day=day;this.last=[]}
  // code -> the last day it was heard; made once from the save, then kept beside it
  map(){const o=this.get();let M=MAPS.get(o);if(!M){M=new Map;for(const c in o.g||{})M.set(c,o.g[c]);for(const d in o.w||{})for(let i=0,s=o.w[d];i<s.length;i+=5)M.set(s.slice(i,i+5),Math.max(+d,M.get(s.slice(i,i+5))??-1e9));if(o.g){o.w??={};for(const c in o.g)o.w[o.g[c]]=(o.w[o.g[c]]||'')+c;delete o.g;delete o.d}o.v=2;o.w??={};MAPS.set(o,M)}return M}
  own(t,m){const h=m?.h;if(!h)return false;return codes(t).some(c=>{for(let i=0;i<h.length;i+=5)if(h.startsWith(c,i))return true;return false})}
  // days since one of its sentences was heard; Infinity = never
  age(t){const M=this.map(),d=this.day();let a=Infinity;for(const c of codes(t)){const q=M.get(c);if(q!==undefined&&q<=d)a=Math.min(a,d-q)}return a}
  never(t,m){return this.age(t)==Infinity&&!this.own(t,m)}
  fresh(t,m){return this.age(t)>=WAIT&&!this.own(t,m)}
  mark(t,m){const o=this.get(),M=this.map(),d=this.day(),C=codes(t);if(!C.length){this.last.push(String(t));if(this.last.length>14)this.last.shift()}for(const c of C){if(M.get(c)!==d){M.set(c,d);o.w[d]=(o.w[d]||'')+c}if(m)m.h=((m.h||'')+c).slice(-5*FULL)}return t}
  // one of a list, marked; null when all of it was heard too lately: then rather silence. wait: days before a line may come again (at least 21; Infinity = never again).
  // any: somebody has to answer, so when nothing else is left the one heard longest ago
  pick(L,{m,text=x=>x,rnd=Math.random,wait=WAIT,any}={}){const a=[...L];for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}let s=null,old=null,v=-1,all=null,w=-1;
    for(const x of a){const t=text(x);if(!parts(t).length){if(this.last.includes(String(t)))s??={x,t,late:1};else if(!s||s.late)s={x,t};continue}const g=this.age(t),o=this.own(t,m);if(g==Infinity&&!o){this.mark(t,m);return x}if(!o&&g>=Math.max(WAIT,wait)&&g>v){v=g;old={x,t}}if(g>w){w=g;all={x,t}}}
    const q=s&&!s.late?s:old||s||(any?all:null);if(!q)return null;this.mark(q.t,m);return q.x}
  // the same as a Set of overheard lines, for main.js
  set(){const H=this,t=l=>l.text??String(l);return{has:l=>!H.fresh(t(l)),add:l=>{H.mark(t(l))},H}}
}
