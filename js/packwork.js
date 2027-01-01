// The other processor: turns a small .webp into ASTC, the form that a phone's graphics card reads (tools/astc.c). Asked by js/packer.js.
import {readLight} from './lightread.js';
let X;const wasm=u=>X??=fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()}).then(b=>WebAssembly.instantiate(b,{})).then(m=>m.instance.exports);
onmessage=async({data:{id,url,blob,raw,B,holes,turn,lib,light}})=>{try{if(light){const r=await readLight(url,light);return postMessage({id,...r},[r.ul.buffer,r.u1.buffer,r.u2.buffer])}const X=await wasm(lib);let w,h,px;if(raw){px=raw;w=h=Math.sqrt(px.length/4)}else{if(!blob){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);blob=await r.blob()}
  const i=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});w=i.width;h=i.height;const g=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);i.close();px=g.getImageData(0,0,w,h).data;g.canvas.width=g.canvas.height=0}
  const L=[];let n=0;for(let W=w,H=h;;W=Math.max(1,W>>1),H=Math.max(1,H>>1)){const l=Math.ceil(W/B)*Math.ceil(H/B)*16;L.push([W,H,n,l]);n+=l;if(W==1&&H==1)break}
  X.clear();const a=X.take(w*h*4),o=X.take(n);if(!a||!o)throw Error('no room');new Uint8Array(X.memory.buffer).set(px,a);if(holes)X.bleed(a,w,h);if(turn)X.turn(a,w,h);
  for(const[W,H,at]of L){X.pack(a,W,H,B,holes,o+at);X.half(a,W,H,a)}
  const out=X.memory.buffer.slice(o,o+n);postMessage({id,out,L},[out])}catch(e){postMessage({id,no:e?.message||String(e)})}};
