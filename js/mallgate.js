// The way to Ipoh Parade's inside for js/main.js. js/mall.js and what it needs (shops, crowd, lifts, light: 300 kB) are fetched when the player comes within 700 m, not before the title.
let M=null,job=null,again=0;
export const bringMall=()=>job??=import('./mall.js').then(m=>M=m).catch(e=>{job=null;again=performance.now()+8e3;throw e});
// every moment of a walk outside; d: metres to the closest door. The mall itself fetches its pictures from 190 m and builds from 95 m on
export function mallNear(d,o){if(M)M.mallNear(d,o);else if(d<700&&!job&&performance.now()>again)bringMall().catch(e=>console.warn('mall',e.message))}
export const openMall=o=>M.openMall(o); // after bringMall()
