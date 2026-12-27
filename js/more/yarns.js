// Small stories told in pieces, some of them days apart ("the cat came back"). Rules only; the words: yarns_town.js (the town, her table, the boss), yarns_talk.js (people about themselves), yarns_phone.js (friends).
// Nothing is kept in the save: a piece may come when the piece before it was heard (js/heard.js knows on which day) and the days between are over. A story about oneself goes on only with the one who began it.
// T(list,id,who,when,text): one line is one piece; "3>" in front = at least three days after the piece before, otherwise "And then?" is enough.
// who: 'ages.gender.look.work', each may be empty, for example 'om.f' or '...ward' (work = id of the first topic). when(c): c={S,h,rain,cal,me:{now,y},z: kind of street,st: its name,day}
export const TOWN=[],OWN=[],GRAN=[],BOSS=[],FRIEND={},SAY={},WHERE=[];
export const T=(L,id,who,when,text)=>{const[a,g,e,w]=(who||'').split('.');L.push({id,a,g,e,w,when:when||0,L:text.trim().split('\n').map(l=>{const m=/^\s*(?:(\d+)>)?\s*(.+?)\s*$/.exec(l);return{gap:+(m[1]||0),t:m[2]}})})};
// may this person tell it? p={a,g,e,w}
export const fits=(y,p)=>(!y.a||y.a.includes(p.a))&&(!y.g||y.g==p.g)&&(!y.e||y.e.includes(p.e))&&(!y.w||y.w==p.w);
const ok=(y,c)=>{try{return!y.when||!!y.when(c)}catch{return false}};
// the piece that can be told now: its number, or -1. m = memory of the person when only he may go on
export function due(y,H,c,m){let i=0;while(i<y.L.length&&H.age(y.L[i].t)!=Infinity)i++;if(i==y.L.length)return-1;if(!i)return ok(y,c)&&H.never(y.L[0].t,m)?0:-1;const b=y.L[i-1].t;return H.age(b)>=y.L[i].gap&&(!m||H.own(b,m))?i:-1}
// one piece, marked as heard: what is already running first, then something new, and new ones that belong to this hour, rain, street or deed before the others. {m,only: go on, but begin nothing}
export function next(L,H,c,{m,only,rnd=Math.random}={}){const go=[],now=[],any=[];for(const y of L){const i=due(y,H,c,m);if(i>0)go.push([y,i]);else if(!i&&!only)(y.when?now:any).push([y,0])}
  const A=go.length&&(only||rnd()<.75||!now.length&&!any.length)?go:now.length&&(rnd()<.6||!any.length)?now:any.length?any:go,q=A[rnd()*A.length|0];if(!q)return null;const t=q[0].L[q[1]].t;H.mark(t,m);return{y:q[0],i:q[1],t}}
// is there more of it today?
export const more=(y,H,c,m)=>{const i=y?due(y,H,c,m):-1;return i>0&&!y.L[i].gap};
// the town's stories as lines for the street (js/culture.js CHAT); n.H = what was heard
export const street=zones=>TOWN.flatMap(y=>{const Z=(y.w||zones).split(' ');return y.L.flatMap((p,i)=>Z.map(at=>({at,text:p.t,lang:'en',who:'someone',by:{},en:'',free:1,if:n=>!!n.H&&due(y,n.H,n)==i})))});
// ---------- when ----------
export const Y=c=>c.me?.y||{},N=c=>c.me?.now||{},am=c=>c.h<11,noon=c=>c.h>=11&&c.h<15,eve=c=>c.h>=17&&c.h<21,late=c=>c.h>=21||c.h<5,wet=c=>c.rain>.12,dry=c=>!(c.rain>.05),day=(...d)=>c=>d.includes(c.cal?.w),from=(a,b=999)=>c=>c.S.day>=a&&c.S.day<=b,feast=(...k)=>c=>k.includes(c.cal?.feast)||k.includes(c.cal?.soon)||k.includes(c.cal?.after),
 // the fasting month of 2027: 8 February to 9 March
 fast=c=>c.cal?.m==2&&c.cal.d>=8||c.cal?.m==3&&c.cal.d<=9,all=(...f)=>c=>f.every(q=>q(c)),st=(...n)=>c=>n.some(k=>(c.st||'').includes(k)),zone=(...z)=>c=>z.includes(c.z),job=(...j)=>c=>j.includes((c.j||{}).id||c.S?.job);
