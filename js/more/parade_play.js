// Ipoh Parade, the things to do inside: loaded when you walk in, js/paradeplay/*.js. Files and rules: js/paradeplay/main.js
let M=null,api=null,ON=null;
// the end of the moving stairs: without a key pressed the feet take two steps away from it, as everybody does, so nobody behind has to push. Any key takes over
const stepOff=()=>{const P=api.P,o=P?.o,I=api.inside;if(!o)return;if(o.on)ON=o.on;else if(ON){const e=ON,s=(o.x-e.x)*e.dx+(o.z-e.z)*e.dz,u=s>e.run/2?1:-1,d=u<0&&e.k0==0?1.05:1.9;ON=null;if(o.k==(u>0?e.k1:e.k0)&&!o.car&&!P.to&&!I.lifts?.me&&Math.abs(s-(u>0?e.run:0))<.5)P.to={x:o.x+e.dx*u*d,z:o.z+e.dz*u*d,t:2.6}}};
export default{name:'parade_play',init(a){api=a},
  entered(m){if(m?.kind!='mall')return;import('../paradeplay/main.js').then(x=>{M=x;if(api.inside===m)return x.enter(api,m)}).catch(e=>console.warn('parade',e))},
  near:o=>api.inside?.kind=='mall'?M?.near(o):null,act:a=>api.inside?.kind=='mall'&&M?.act(a)||false,tick(){if(api.inside?.kind=='mall'){stepOff();M?.tick()}else ON=null},table:()=>api.inside?.kind=='mall'?M?.table():null,get working(){return!!M?.working()},left(){M?.left()}};
