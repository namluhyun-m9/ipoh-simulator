// Shopping in Ipoh Parade by hand (js/mallshop.js); loaded when the player goes into the mall for the first time.
let api=null,s=null,m=null;
export default {name:'parade_shop',init(a){api=a},
  entered(room){if(room?.kind!='mall')return;(m??=import('../mallshop.js')).then(q=>{s??=q.makeShop(api);if(api.inside===room)s.entered(room)}).catch(e=>{m=null;console.warn('parade shop',e)})},
  left(){s?.left()},tick(dt){s?.tick(dt)},near(o){return api.more.MORE.parade_play?.working?null:s?.near(o)||null},key(c){return s?.key(c)||false},act(a){return s?.act(a)||false},get shop(){return s}};
