// New features plug in here, one file each in js/more, so that main.js stays small. A feature exports any of these:
// init(api) once · tick(dt) every frame of play, outside and inside · near(o)=>[key,label,fn,{first}]|null what the player can do here (first: before everything else)
// key(code)=>true if it used the key · act(a)=>true if it did this action of a room · chat(p)=>true if it held this conversation (a promise is fine)
// work(job)=>true if it runs this shift itself; end it with await api.done(score 0..1,true)=>pay
// order({n,rm,kind,..}) before it is handed over: set it.held=1 to serve it yourself (js/more/eat.js)
// entered(room) · left() · bought({n,rm,kind,...}) · newDay() · phone()=>html · wire() after the phone is drawn · street(dt) only outside
// Its own save data: api.S.more[<name>]. A place to go into is a file in js/places: {id,n,at:[x,z] or [[x,z],..],r,hours:[from,to],shut:'text',set:'id of a set',go:'Enter the cinema'}
const FILES=[()=>import('./more/hands.js'),
 ()=>import('./more/cinema.js'),
 ()=>import('./more/bag.js'),()=>import('./more/eat.js'),()=>import('./more/poses.js'),()=>import('./more/talk.js'),()=>import('./more/acts.js'),()=>import('./more/deeds.js'),()=>import('./more/weather.js'),()=>import('./more/shift.js'),()=>import('./more/road.js'),()=>import('./more/work_food.js'),()=>import('./more/work_care.js'),()=>import('./more/work_craft.js'),()=>import('./more/people_day.js'),()=>import('./more/parade_play.js'),()=>import('./more/parade_shop.js'),()=>import('./more/fun.js'),()=>import('./more/sounds.js'),()=>import('./more/critters.js'),()=>import('./more/smoke.js'),()=>import('./more/law.js'),()=>import('./more/bills.js'),()=>import('./more/health.js'),()=>import('./more/radio.js'),()=>import('./more/festive.js'),()=>import('./more/transit.js'),()=>import('./more/flea.js'),()=>import('./more/mamak.js'),()=>import('./more/firstday.js'),()=>import('./more/net.js'),()=>import('./more/shop.js'),()=>import('./more/friends.js'),()=>import('./more/phone.js'),()=>import('./more/animals_street.js'),()=>import('./more/furniture.js'),
 ()=>import('./more/pet.js')];
const PLACES=[()=>import('./places/cinema.js'),()=>import('./places/bowling.js'),()=>import('./places/ktv.js'),()=>import('./places/arcade.js'),()=>import('./places/lostworld.js'),()=>import('./places/lang.js'),()=>import('./places/caves.js'),()=>import('./places/night.js'),()=>import('./places/parks.js'),()=>import('./places/sport.js'),()=>import('./places/sights.js'),()=>import('./places/furniture.js')];
import {SETS} from './homes.js';
export const MORE={},SPOTS=[];let all=null,api=null;const told={};
const up=new Set(); // features whose init has run: until then nobody calls them
const safe=(m,k,a)=>{if(k!='init'&&!up.has(m))return;try{return m[k]?.(...a)}catch(e){if(!told[m.name+k]){told[m.name+k]=1;console.warn('more',m.name,k,e.stack||e)}}};
export const bring=()=>Promise.all([...PLACES,...FILES].map(f=>f().catch(()=>0))); // only the files, while the title stands
export const start=a=>all??=(async()=>{api=a;const get=async(L,f)=>{for(const m of await Promise.all(L.map(i=>Promise.resolve().then(i).catch(e=>console.warn('more',e.message)))))m&&f(m)}; // in the order of the list, not of the network: any() asks the first feature first
  await get(PLACES,m=>{for(const p of m.default||[])SPOTS.push(p)});await get(FILES,m=>{const f=m.default;if(f?.name)MORE[f.name]=f});a.S.more??={};for(const f of Object.values(MORE))try{await safe(f,'init',[a]);up.add(f)}catch(e){console.warn('more',f.name,'init',e.stack||e)}
  for(const f of Object.values(MORE))if(!f.init)up.add(f)})(); // a helper that a feature added in its own init (furn2, shop2) counts too
export const each=(k,...a)=>{for(const m of Object.values(MORE))safe(m,k,a)};
export const any=(k,...a)=>{for(const m of Object.values(MORE)){const r=safe(m,k,a);if(r)return r}return null};
export const rows=o=>Object.values(MORE).map(m=>safe(m,'near',[o])).filter(Boolean);
const open=(p,h)=>!p.hours||(p.hours[0]<p.hours[1]?h>=p.hours[0]&&h<p.hours[1]:h>=p.hours[0]||h<p.hours[1]);
export function door(o){for(const p of SPOTS)for(const a of Array.isArray(p.at[0])?p.at:[p.at])if(Math.hypot(a[0]-o.x,a[1]-o.z)<(p.r||4.5))return['E',p.go||'Enter '+p.n,()=>open(p,api.hr())?api.enter({n:p.n,seed:p.seed||.5,set:SETS[p.set],place:p.id},'home'):api.toast(p.shut||`${p.n} opens at ${api.clock12(p.hours[0]*60)}.`)];return null}
