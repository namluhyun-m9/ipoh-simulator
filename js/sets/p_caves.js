// The four caves one can go into: only their data. Building them needs js/places/caves_rooms.js (rock, light, statues), which load() fetches when the player
// comes near or goes in: main.js waits for load() of a set before it builds the room. This file imports nothing, like every file in js/sets.
const FREE={lo:[.5,.5,.5],hi:[.5,.5,.5],sc:0xffffff,sun:0,sky:0,pile:0}; // no light of its own: js/cavekit.js does all of it
let M=null;const load=async()=>{M??=(await import('../places/caves_rooms.js')).ROOMS_};
const cave=o=>({for:[],...o,load,build(k){if(!M)throw Error($c([0,": wait for load() first"],o.id));M[o.id].build(k)},fit(R,L){M[o.id].fit(R,L)}});

export default [
 cave({id:'cave_small',n:'Limestone cave',kind:'cave',snd:{room:'cave',amb:[['cave']],now:[]},shell:{W:24,D:40,H:12,air:FREE,floor:'fsoil',high:1,exit:0,start:[2.9,16.2,0],probe:[-1,1.5,5]}}),
 cave({id:'cave_perak',n:'Perak Tong cave temple',kind:'worship',snd:{room:'cave',amb:[['crowd_small',0,8,.25]],now:[['drip',9,-14,6]]},shell:{W:46,D:72,H:20,air:FREE,floor:'fsoil',high:1,exit:0,start:[0,31.6,0],probe:[0,3,6]}}),
 cave({id:'cave_samp',n:'Sam Poh Tong cave temple',kind:'worship',snd:{room:'cave',amb:[['birds_day',0,-17,.5],['fountain',-2,-15,.35]],now:[['drip',7,-1,2]]},shell:{W:46,D:68,H:17,air:FREE,floor:'fsoil',high:1,exit:0,start:[0,30.4,0],probe:[0,2.4,15]}}),
 cave({id:'cave_kek',n:'Kek Lok Tong cave temple',kind:'worship',snd:{room:'cave',amb:[['birds_day',0,-20,.8]],now:[['drip',10,6,26]]},shell:{W:58,D:102,H:18,air:FREE,floor:'fsoil',high:1,exit:0,start:[0,46.5,0],probe:[0,4,26]}})];
