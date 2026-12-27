// The saved life. Everything that is written into the browser for good goes through here. Plain functions, no picture, so _save-check.mjs can live with it.
// ipoh-simulator-1  the life now · ipoh-simulator-1b  the evening before, if the first one cannot be read · ipoh-simulator-old  up to three other lives that were put aside, with the most days first
// ipoh-play  the window that plays now: only that one writes
export const KEY='ipoh-simulator-1',BACK='ipoh-simulator-1b',OLD='ipoh-simulator-old',SNAP='ipoh-simulator-road',PICS='ipoh-phone-photos',TAB='ipoh-play';
export const get=k=>{try{return localStorage.getItem(k)}catch{return null}},del=k=>{try{localStorage.removeItem(k)}catch{}};
const read=(k,d=null)=>{try{return JSON.parse(get(k))??d}catch{return d}},raw=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}},obj=o=>!!o&&typeof o=='object'&&!Array.isArray(o),num=Number.isFinite;
// ---------- the browser is full: one thing less, the one that is missed least. false = nothing left to give ----------
function room(k){if(get(SNAP)){del(SNAP);return true}
  const P=read(PICS,[]),L=read(OLD,[]),pics=()=>raw(PICS,JSON.stringify(P));if(Array.isArray(P)&&P.length){const i=P.findLastIndex?.(p=>p?.fr)??-1;if(i>=0){delete P[i].fr;return pics()}if(P.length>8){P.pop();return pics()}}
  if(k!=OLD&&L.length){L.pop();return L.length?raw(OLD,JSON.stringify(L)):(del(OLD),true)}if(k==KEY&&P.length){P.pop();return pics()}if(k==KEY&&get(BACK)){del(BACK);return true}return false}
export function put(k,v){for(let i=0;i<90;i++){if(raw(k,v))return true;if(!room(k))break}return false}
// ---------- mending: every part of a save has the shape the game expects, whatever was in the browser. d = a new life ----------
function shape(d,s){if(typeof d=='number')return num(s)?s:d;if(typeof d=='string')return typeof s=='string'?s:d;if(typeof d=='boolean')return typeof s=='boolean'?s:d;if(Array.isArray(d))return Array.isArray(s)?s:d;if(!obj(d))return s===undefined?d:s;
  const o={...d};if(obj(s))for(const k in s)if(k in d)o[k]=shape(d[k],s[k]);else if(s[k]!=null)o[k]=s[k];return o}
const lim=(o,a,b)=>{for(const k in o)if(num(o[k]))o[k]=Math.max(a,Math.min(b,o[k]));else delete o[k]},only=(o,f)=>{for(const k in o)if(!f(o[k]))delete o[k]};
// know: {job(id), node(id)} what this version of the game knows. null = this is no life
export function mend(s,d,know){try{return mend1(s,d,know)}catch(e){console.warn('save: cannot be mended',e.message);return null}}
function mend1(s,d,know={}){if(!obj(s)||s.v!=1||!s.job)return null;const S=shape(d,s);if(know.job&&!know.job(S.job))S.job=know.job('kopi')?'kopi':s.job;
  lim(S.need,0,100);lim(S.tr,0,100);lim(S.rel,-50,100);S.day=Math.max(1,Math.floor(S.day));S.min=Math.max(0,Math.min(1439.9,S.min));S.rep=Math.max(0,Math.min(100,S.rep));if(Math.abs(S.x)>3e4||Math.abs(S.z)>3e4)S.x=S.z=0;
  const L=S.look,D=d.look;if(!/^[mf]$/.test(L.g))L.g=D.g;if(!/^[cmi]$/.test(L.e))L.e=D.e;if(!/^[ymo]$/.test(L.a))L.a=D.a;if(!S.name.trim())S.name='Sam';
  if(!(Array.isArray(S.car)&&S.car.length==3&&S.car.every(num)))S.car=null;if(!S.node&&!S.end&&!S.road||S.node&&know.node&&!know.node(S.node))S.node=S.seen.a1&&S.road?'':'a1';S.log=S.log.filter(l=>Array.isArray(l)&&l.length>1);
  for(const k of['road','tales','heard','more','homes','on','pets','calm'])if(k in S&&!obj(S[k]))delete S[k];
  if(S.tales)only(S.tales,obj);if(S.more)only(S.more,v=>v!=null);const th=S.more?.phone?.th;for(const k in obj(th)?th:{}){const t=th[k];if(!obj(t)){delete th[k];continue}t.m=Array.isArray(t.m)?t.m.filter(obj):[];for(const m of t.m)if(m.i?.length>200)delete m.i} // a whole picture in a message: older versions wrote it into the save, 60 kB each
  if(S.homes){if(!obj(S.homes.d))S.homes.d={};if(!Array.isArray(S.homes.l))S.homes.l=[]}if(S.heard){if('w'in S.heard&&!obj(S.heard.w))delete S.heard.w;if('g'in S.heard&&!obj(S.heard.g))delete S.heard.g;if(S.heard.w)only(S.heard.w,v=>typeof v=='string')}
  const r=S.road;if(r){for(const k of['s','by','n','done','open','miss','from'])if(!obj(r[k]))r[k]={};for(const k of['due','plan','path'])r[k]=Array.isArray(r[k])?r[k].filter(obj):[];only(r.open,obj);only(r.done,Array.isArray);only(r.from,Array.isArray);if(!num(r.last))r.last=S.day}return S}
// ---------- reading ----------
let seen=null;
// {S, old:1 when it is the evening before} or null
export function load(d,know){seen=get(KEY);for(const k of[KEY,BACK]){const S=mend(read(k),d(),know);if(S)return{S,old:k==BACK}}return null}
// has another window lived on since load()? Then what it wrote counts
export const newer=(d,know)=>get(KEY)!==seen&&load(d,know)?.S||null;
// ---------- writing ----------
let me=null,off=false,day=null,good=new Map(),told=0;const on={};export const tell=o=>Object.assign(on,o); // {full() nothing can be saved, away() another window plays}
// a number that went wrong (not a number) gets its last good value back, instead of staying wrong for the whole life
function heal(S){for(const[n,o]of[['',S],['need.',S.need],['tr.',S.tr],['rel.',S.rel]])for(const k in o)if(typeof o[k]=='number'){if(num(o[k]))good.set(n+k,o[k]);else{console.warn('save: not a number',n+k);o[k]=good.get(n+k)??0}}}
const text=S=>{try{return JSON.stringify(S)}catch(e){console.warn('save',e.message);const more={};for(const k in S.more)try{JSON.stringify(S.more[k]);more[k]=S.more[k]}catch{console.warn('save: cannot be written',k)}return JSON.stringify({...S,more})}};
export function write(S){if(off)return false;const o=get(TAB);if(me&&o&&o!=me){gone();return false}heal(S);let t;try{t=text(S)}catch{return false}
  if(day!==S.day){const was=day!=null&&get(KEY);if(was)raw(BACK,was);day=S.day}
  if(put(KEY,t)){told=0;return true}if(!told){told=1;on.full?.()}return false}
// ---------- one window at a time ----------
const gone=()=>{if(off)return;off=true;on.away?.()};
export function claim(){me??=Math.random().toString(36).slice(2);off=false;if(!raw(TAB,me))me=null} // no room even for that: then it writes without asking who else is there
globalThis.addEventListener?.('storage',e=>{if(me&&e.key==TAB&&e.newValue&&e.newValue!=me)gone()});
export const shut=()=>{off=true}; // after this nothing is written any more: the page is about to load again
export const again=()=>{shut();try{sessionStorage.setItem('ipoh-back','1')}catch{}location.reload()}; // and straight back into the life (cameBack in js/lite.js)
// ---------- other lives ----------
export const lives=()=>{const L=read(OLD,[]);return Array.isArray(L)?L.filter(s=>obj(s)&&s.v==1&&s.job&&s.name):[]};
const same=(a,b)=>a.road?.life&&a.road.life==b.road?.life;
const life=()=>[KEY,BACK].map(k=>read(k)).find(s=>obj(s)&&s.v==1&&s.job)||null;
function shelve(L=lives()){const s=life();if(s&&(s.day>1||s.seen?.a1)){L=L.filter(o=>!same(o,s));L.push(s)}L.sort((a,b)=>b.day-a.day);L.length=Math.min(L.length,3);if(L.length)return put(OLD,JSON.stringify(L));del(OLD);return true}
// a new life begins, or this one is left: the one until now goes to the others
export function aside(){const ok=shelve();if(ok){del(KEY);del(BACK)}day=null;good=new Map();return ok}
// this life and another one change places
export function change(i){const was=get(OLD),L=lives(),s=L.splice(i,1)[0];if(!s||!shelve(L))return false;if(!put(KEY,JSON.stringify(s))){raw(OLD,was);return false}del(BACK);again();return true}
// going back to an earlier day (js/more/road.js)
export function swap(S){off=true;del(BACK);return put(KEY,JSON.stringify(S))}
