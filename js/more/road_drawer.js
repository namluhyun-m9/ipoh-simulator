// Going back (js/more/road.js): the whole life as it was before every scene. One entry for each, in the browser's large store, because sixty of them are bigger than all the room that the saved game and the photos share.
// Without that store they are kept in memory, the last twelve, until the page is closed.
import {SNAP,get,del} from '../keep.js';
let db=null,life='';const ids=new Set(),mem=new Map(),key=id=>life+'|'+id;
const open=()=>db??=new Promise(r=>{try{const q=indexedDB.open('ipoh-road',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}});
// f(store) gives a request; the answer comes when all of it is written. undefined = it did not work
const run=async(m,f)=>{const d=await open();if(!d)return;return new Promise(r=>{try{const t=d.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>r(q?.result??null);t.onerror=t.onabort=()=>r()}catch{r()}})};
export const has=id=>ids.has(id);
export async function put(id,t){ids.add(id);mem.set(id,t);if(await run('readwrite',s=>s.put(t,key(id)))!==undefined)mem.delete(id);else while(mem.size>12){const k=mem.keys().next().value;mem.delete(k);ids.delete(k)}}
export const take=async id=>mem.get(id)||await run('readonly',s=>s.get(key(id)))||null;
export async function drop(f){const L=[...ids].filter(f);for(const id of L){ids.delete(id);mem.delete(id)}if(L.length)await run('readwrite',s=>{for(const id of L)s.delete(key(id))})}
// l: this life; others: lives that are put aside, their entries stay too
export async function init(l,others=[]){life=l;ids.clear();mem.clear();const K=await run('readonly',s=>s.getAllKeys())||[],dead=[];for(const k of K){const[a,id]=String(k).split('|');if(a==l)ids.add(id);else if(!others.includes(a))dead.push(k)}if(dead.length)await run('readwrite',s=>{for(const k of dead)s.delete(k)});
  // until 26 December all of them stood in the small store and filled it
  const o=get(SNAP);if(o){let d=null;try{d=JSON.parse(o)}catch{}if(d?.life==l)for(const id in d.s||{})if(!ids.has(id))await put(id,d.s[id]);if(!mem.size)del(SNAP)}}
