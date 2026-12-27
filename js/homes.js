// Homes behind the ordinary doors, and staged places for scenes. Every file in js/sets gives a list of sets: {id, n, for:[door types], shell, build(k), fam, visits}.
// A door keeps its home for good. A door you open for the first time gets a home you have not seen yet, as long as there is one.
// The files are fetched after the city is up, and import nothing themselves, so the packed copy can hold them too.
const FILES=[()=>import('./sets/terrace.js'),()=>import('./sets/kampung.js'),()=>import('./sets/shophouse.js'),()=>import('./sets/flats.js'),()=>import('./sets/bungalow.js'),()=>import('./sets/young.js'),()=>import('./sets/sheds.js'),()=>import('./sets/festive.js'),()=>import('./sets/night.js'),()=>import('./sets/oldipoh.js'),()=>import('./sets/worklife.js'),()=>import('./sets/chapters.js'),
 ()=>import('./sets/eat.js'),()=>import('./sets/cafes.js'),()=>import('./sets/offices.js'),()=>import('./sets/shops.js'),()=>import('./sets/trades.js'),()=>import('./sets/homes_a.js'),()=>import('./sets/homes_b.js'),()=>import('./sets/s_railway.js'),()=>import('./sets/s_badminton.js'),()=>import('./sets/s_pomelo.js'),()=>import('./sets/s_reunion.js'),()=>import('./sets/s_tin.js'),()=>import('./sets/s_hungryghost.js'),()=>import('./sets/p_cinema.js'),()=>import('./sets/p_bowling.js'),()=>import('./sets/p_ktv.js'),()=>import('./sets/p_arcade.js'),()=>import('./sets/p_lostworld.js'),()=>import('./sets/p_lang.js'),()=>import('./sets/p_caves.js'),()=>import('./sets/p_night.js'),()=>import('./sets/p_parks.js'),()=>import('./sets/p_sport.js'),()=>import('./sets/p_sights.js'),()=>import('./sets/furniture.js'),()=>import('./sets/hill.js'),
 ()=>import('./sets/homes_my.js'),
 ()=>import('./sets/ourshop.js'),
 ()=>import('./sets/garages.js'),
 ()=>import('./sets/parlours.js'),
 ()=>import('./sets/shops2.js'),
 ()=>import('./sets/shops3.js'),
 ()=>import('./sets/petshop.js'),()=>import('./sets/station_hall.js'),
 ()=>import('./sets/homes_in.js'),
 ()=>import('./sets/homes_cn.js'),
 ()=>import('./sets/public.js'),()=>import('./sets/law.js'),()=>import('./sets/malls.js'),
 ()=>import('./sets/faith.js'),()=>import('./sets/service.js'),
 ()=>import('./sets/homes_mix.js'),()=>import('./sets/after.js')];
export const SETS={};let all=null;const KITS=[]; // a file with `export const kit=1` gets the restaurant helpers of js/dine.js in its k
export const loadSets=()=>all??=Promise.all([(()=>import('./art.js').then(m=>m.ready()).then(()=>({default:[]}))),...FILES].map(f=>Promise.resolve().then(f).then(m=>{for(const s of m.default)SETS[s.id]=s;if(m.kit)for(const s of m.default){s.eats=1;KITS.push(s)}}).catch(e=>console.warn('sets',e.message)))).then(async()=>{if(KITS.length){const d=await import('./dine.js');for(const s of KITS){s.kit=k=>{k.first=s.first;s.first=undefined;/* set by homeAt for this one visit */k.kin=id=>{const l=s.fam[id].l;return(typeof l=='function'?l():l).e};d.default(k)};if(typeof s.mats=='function')s.mats=s.mats(d.default.paint)}}}).catch(e=>console.warn('dine',e.message)).then(async()=>{const P=SETS.cin_lobby?.posters;if(!P)return;const m=await import('./art.js');m.FILM.forEach((id,i)=>{const o=P[id];P[id]=(c,w,h)=>m.poster(c,i,w,h)||o(c,w,h)})}).catch(e=>console.warn('art',e.message))
 .then(()=>import('./shrine.js')).then(({shrine})=>{for(const s of Object.values(SETS)){const f=s.kit;s.kit=k=>{f?.(k);k.shrine=shrine(k)}}}).catch(e=>console.warn('shrine',e.message))
 .then(()=>import('./athome.js')).then(m=>m.dressed(SETS)).catch(e=>console.warn('athome',e.message)); // the altars of the Chinese homes
// what kind of building the door belongs to: d is a building of world.js
export const typeOf=d=>d.hs&&d.st<3?(d.hs.U>2?'terrace':d.hs.U==2?'semi':d.A<75?'small':d.A<190||d.rz?'terrace':d.A<310?'semi':'big'):d.st==9?'hut':d.st==5?'shed':d.st==0?'shop':d.st==3||d.st==4?'flat':d.st==2?'low':d.st==1?(d.A<75?'small':d.A<190?'terrace':d.A<310?'semi':'big'):d.k==7?null:'semi';
const NEXT={small:['small','terrace'],terrace:['terrace','small','semi'],semi:['semi','terrace','big'],big:['big','semi'],low:['flat','terrace'],flat:['flat'],shop:['shop'],shed:['shed'],hut:['hut']};
export const homes=()=>Object.values(SETS).filter(s=>s.for?.some(f=>!f.startsWith('k:')));
// a set with nm:/words/ is only for places with such a name, and goes before the sets for every name
const named=(L,n)=>{const F=L.filter(s=>!s.nm||s.nm.test(n)),N=F.filter(s=>s.nm);return N.length?N:F};
const pool=t=>Object.values(SETS).filter(s=>s.for?.length).filter(s=>(NEXT[t]||[t]).some(q=>s.for.includes(q)));
// the family inside is the family the front of the house shows (js/houses.js): 0 Chinese, 1 Indian, 2 Malay. Sets without a family fit everybody
const fits=(s,e)=>{const f=s.e||Object.values(s.fam||{})[0]?.l?.e;/* e: the family's people, for a home where nobody is in */return e===undefined||!f||'cim'[e]==f};
// H is kept in the save: {d:{door:home}, l:[homes in the order you saw them]}
// a named place takes a set made for its kind of room, for:['k:restaurant']; without one it keeps its old room
export const hasKind=(k,n)=>Object.values(SETS).some(s=>s.for?.includes('k:'+k)||n&&s.door?.test(n)); // n: a place whose name has its own room
export function homeAt(d,H,hash,kind){const t=kind&&kind!='home'?'k:'+kind:typeOf(d);if(!t)return null;const k=Math.round(d.cx)+','+Math.round(d.cz)+(kind&&kind!='home'?kind[0]+(d.pi||0):d.un?'u'+d.un:'');let s=SETS[H.d[k]];const own=kind&&kind!='home'&&d.pl?.[d.pi||0]?.[0];if(own&&!s?.door?.test(own)&&Object.values(SETS).some(q=>q.door?.test(own)))s=null;/* a hall made for this very place takes over from the room an older game kept here */if(!s){let P=pool(t).filter(s=>!s.only);{const nm=kind&&kind!='home'&&d.pl?.[d.pi||0]?.[0]||'',A=Object.values(SETS),D=A.filter(s=>s.door?.test(nm)),L=D.length?D:pool(t).filter(s=>s.like?.test(nm));P=L.length?L:named(P,((d.pl?.[d.pi||0]?.[0]||d.n||'')+(kind=='worship'?$c([" ",0],d.pl?.[d.pi||0]?.[1]||''):'')).toLowerCase())} // door: the name of one well-known shop, like: words that tell the sort of shop, only: nowhere else
    if(!P.length)return null;if(d.hs&&t[1]!=':'){const e=d.hs.u[(d.un||0)%d.hs.u.length].e,q=P.filter(s=>fits(s,e));if(q.length)P=q}const fresh=P.filter(s=>!H.l.includes(s.id)),old=H.l.filter(i=>P.some(s=>s.id==i)),own=fresh.filter(s=>s.for.includes(t)),L=own.length?own:fresh.length?fresh:old.slice(0,Math.max(1,old.length>>1)).map(i=>SETS[i]);s=L[Math.floor(hash(d.cx*.37,d.cz*.53)*L.length)];
    H.d[k]=s.id;const q=Object.keys(H.d);if(q.length>600){delete H.d[q[0]];if(H.v)delete H.v[q[0]]}}
  if(s.eats&&s.skins){H.v??={};s.look=H.v[k]??=own&&s.door?.test(own)?0:Object.keys(H.v).filter(q=>H.d[q]==s.id).length%s.skins.length} // eating places of one sort take their looks in turn, and keep them
  s.first=Object.keys(H.d).find(q=>H.d[q]==s.id)==k||!!own&&!!s.door?.test(own); // the named person of an eating place works in the first shop you found of its sort (js/dine.js boss)
  H.l=H.l.filter(i=>i!=s.id);H.l.push(s.id);return s}
