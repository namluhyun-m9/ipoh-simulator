// Gunung Lang, the lake park: only looks how far away the player is. Boats, people and animals (js/more/lang_park.js) are fetched on the way there.
let A=null,park=null,busy=0,no=0;
const me={name:'lang',init(a){A=a},
  tick(dt){if(park)return park.tick(dt);const o=A.car||A.P?.o;if(!o||A.inside||busy||no>3||Math.hypot(o.x-1780,o.z+3150)>420)return;busy=1;import('./lang_park.js').then(m=>{park=m.park;park.init(A)}).catch(e=>{no++;console.warn('lang',e.message)}).finally(()=>{busy=0})},
  near:o=>park?.near(o)||null,camera:()=>park?.camera(),key:c=>park?.key(c),get z(){return park?.z},get park(){return park}};
export default me;
