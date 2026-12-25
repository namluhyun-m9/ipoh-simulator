// Homes behind the ordinary doors, and staged places for scenes. Every file in js/sets gives a list of sets: {id, n, for:[door types], shell, build(k), fam, visits}.
// A door keeps its home for good. A door you open for the first time gets a home you have not seen yet, as long as there is one.
// The files are fetched after the city is up, and import nothing themselves, so the packed copy can hold them too.
const FILES=[()=>import('./sets/terrace.js'),()=>import('./sets/kampung.js'),()=>import('./sets/shophouse.js'),()=>import('./sets/flats.js'),()=>import('./sets/bungalow.js'),()=>import('./sets/young.js'),()=>import('./sets/sheds.js'),()=>import('./sets/festive.js'),()=>import('./sets/night.js'),()=>import('./sets/oldipoh.js'),()=>import('./sets/worklife.js'),()=>import('./sets/chapters.js'),
 ()=>import('./sets/eat.js'),()=>import('./sets/cafes.js'),()=>import('./sets/offices.js'),()=>import('./sets/shops.js'),()=>import('./sets/trades.js'),()=>import('./sets/homes_a.js'),()=>import('./sets/homes_b.js'),()=>import('./sets/s_railway.js'),()=>import('./sets/s_badminton.js'),()=>import('./sets/s_pomelo.js'),()=>import('./sets/s_reunion.js'),()=>import('./sets/s_tin.js'),()=>import('./sets/s_hungryghost.js'),()=>import('./sets/p_cinema.js'),()=>import('./sets/p_bowling.js'),()=>import('./sets/p_ktv.js'),()=>import('./sets/p_arcade.js'),()=>import('./sets/p_lostworld.js'),()=>import('./sets/p_lang.js'),()=>import('./sets/p_caves.js'),()=>import('./sets/p_night.js'),()=>import('./sets/p_parks.js'),()=>import('./sets/p_sport.js'),()=>import('./sets/p_sights.js')];
export const SETS={};let all=null;
export const loadSets=()=>all??=Promise.all(FILES.map(f=>Promise.resolve().then(f).then(m=>{for(const s of m.default)SETS[s.id]=s}).catch(e=>console.warn('sets',e.message))));
// what kind of building the door belongs to: d is a building of world.js
export const typeOf=d=>d.st==9?'hut':d.st==5?'shed':d.st==0?'shop':d.st==3||d.st==4?'flat':d.st==2?'low':d.st==1?(d.A<75?'small':d.A<190?'terrace':d.A<310?'semi':'big'):d.k==7?null:'semi';
const NEXT={small:['small','terrace'],terrace:['terrace','small','semi'],semi:['semi','terrace','big'],big:['big','semi'],low:['flat','terrace'],flat:['flat'],shop:['shop'],shed:['shed'],hut:['hut']};
export const homes=()=>Object.values(SETS).filter(s=>s.for?.some(f=>!f.startsWith('k:')));
const pool=t=>Object.values(SETS).filter(s=>s.for?.length).filter(s=>(NEXT[t]||[t]).some(q=>s.for.includes(q)));
// H is kept in the save: {d:{door:home}, l:[homes in the order you saw them]}
// a named place takes a set made for its kind of room, for:['k:restaurant']; without one it keeps its old room
export const hasKind=k=>Object.values(SETS).some(s=>s.for?.includes('k:'+k));
export function homeAt(d,H,hash,kind){const t=kind&&kind!='home'?'k:'+kind:typeOf(d);if(!t)return null;const k=Math.round(d.cx)+','+Math.round(d.cz)+(kind&&kind!='home'?kind[0]+(d.pi||0):'');let s=SETS[H.d[k]];if(!s){const P=pool(t);if(!P.length)return null;const fresh=P.filter(s=>!H.l.includes(s.id)),old=H.l.filter(i=>P.some(s=>s.id==i)),own=fresh.filter(s=>s.for.includes(t)),L=own.length?own:fresh.length?fresh:old.slice(0,Math.max(1,old.length>>1)).map(i=>SETS[i]);s=L[Math.floor(hash(d.cx*.37,d.cz*.53)*L.length)];
    H.d[k]=s.id;const q=Object.keys(H.d);if(q.length>600)delete H.d[q[0]]}
  H.l=H.l.filter(i=>i!=s.id);H.l.push(s.id);return s}
