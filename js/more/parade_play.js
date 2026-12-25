// Ipoh Parade, the things to do inside: loaded when you walk in, js/paradeplay/*.js. Files and rules: js/paradeplay/main.js
let M=null,api=null;
export default{name:'parade_play',init(a){api=a},
  entered(m){if(m?.kind!='mall')return;import('../paradeplay/main.js').then(x=>{M=x;if(api.inside===m)return x.enter(api,m)}).catch(e=>console.warn('parade',e))},
  near:o=>api.inside?.kind=='mall'?M?.near(o):null,act:a=>api.inside?.kind=='mall'&&M?.act(a)||false,tick(){if(api.inside?.kind=='mall')M?.tick()},table:()=>api.inside?.kind=='mall'?M?.table():null,get working(){return!!M?.working()},left(){M?.left()}};
