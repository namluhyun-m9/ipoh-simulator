// What the player has already heard, kept in the save: no sentence comes back within ten days, and never from the same person.
// A line counts as heard when one of its sentences (four words or more) was heard. Pure, so node can count with it.
const WAIT=10,FULL=500;
const code=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0).toString(36).padStart(7,'0').slice(-5)};
export const parts=t=>String(t).toLowerCase().split(/(?<=[.!?…。？！]["”’)]*)\s*/u).map(s=>s.replace(/[’'"“”]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()).filter(s=>s.split(' ').length>3||/[\u3400-\u9fff]{4}/.test(s)),codes=t=>parts(t).map(code);
export class Heard{
  // get(): {g:{code:day}} from the save; day(): today
  constructor(get,day){this.get=get;this.day=day}
  // m: the memory of one person ({h:'codes one after another'}), may be left out
  fresh(t,m){const g=this.get().g??={},d=this.day(),own=m?.h||'';return codes(t).every(c=>{if(c in g&&d-g[c]<WAIT)return false;for(let i=0;i<own.length;i+=5)if(own.startsWith(c,i))return false;return true})}
  mark(t,m){const o=this.get(),g=o.g??={},d=this.day();if(o.d!==d){o.d=d;for(const k in g)if(d-g[k]>=WAIT||g[k]>d)delete g[k]}for(const c of codes(t)){g[c]=d;if(m)m.h=((m.h||'')+c).slice(-5*FULL)}return t}
  // the first fresh one of a list in random order, marked; '' when all are used up: then rather silence
  pick(L,{m,text=x=>x,rnd=Math.random}={}){const a=[...L];while(a.length){const x=a.splice(rnd()*a.length|0,1)[0];if(this.fresh(text(x),m)){this.mark(text(x),m);return x}}return null}
  // the same as a Set of overheard lines, for main.js
  set(){const H=this,t=l=>l.text??String(l);return{has:l=>!H.fresh(t(l)),add:l=>{H.mark(t(l))},H}}
}
