// The small .webp travels, the phone packs it for its own graphics card: a face of 0.1 MB instead of 0.6 MB, a quarter of the memory of an unpacked one. Two helpers (js/packwork.js) work beside the game and go home when nothing is left to do.
const root=new URL('../',import.meta.url).href,WORK=[],ASK=new Map();let id=0,dead=false,rest=0;
const hire=()=>{const w=new Worker(new URL('./packwork.js',import.meta.url),{type:'module'});w.n=0;w.onmessage=({data:o})=>{w.n--;const q=ASK.get(o.id);ASK.delete(o.id);o.no?q?.[1](Error(o.no)):q?.[0](o);next()};
  w.onerror=e=>{e.preventDefault?.();dead=true;for(const[,no]of ASK.values())no(Error('no helper'));ASK.clear();QUE.length=0};WORK.push(w);return w};
const QUE=[],MOST=(globalThis.navigator?.hardwareConcurrency||2)>3?2:1;
function next(){clearTimeout(rest);if(!ASK.size){rest=setTimeout(()=>{for(const w of WORK)w.terminate();WORK.length=0},15e3);return}while(QUE.length){let w=WORK.find(w=>w.n<1);if(!w){if(WORK.length>=MOST)return;w=hire()}w.n++;w.postMessage(QUE.shift())}}
/** from: a Blob, or the path of a .webp. B: side of a block (4, 6, 8; larger is smaller and coarser). holes: 1 grey, 2 colour. -> {out: ArrayBuffer, L: [[width, height, from, bytes]..]} */
export const pack=(from,B,{holes=0,turn=false}={})=>new Promise((ok,no)=>{if(dead||!globalThis.Worker||!globalThis.OffscreenCanvas)return no(Error('no helper'));const q={id:++id,B,holes,turn,lib:$c([0,"data/astc.wasm"],root)};typeof from=='string'?q.url=root+from:q.blob=from;ASK.set(id,[ok,no]);QUE.push(q);try{next()}catch(e){dead=true;ASK.delete(q.id);no(e)}});
