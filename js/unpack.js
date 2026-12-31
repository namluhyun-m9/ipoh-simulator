// Files of numbers (people/moves.bin, tex/trees/trees.bin) travel as differences to the number before, high and low bytes apart: half the size after gzip, and not one bit is lost.
// tools/packnum.mjs writes them: gzip of [length of the list, the list as JSON, the bytes]. An entry of the list is [kind, count, stride]: 0 plain bytes, 1 bytes, 2 numbers of 16 bits.
// pictures that are still on their way: the city is built without them, and js/main.js waits for them before the first shader
export const pictures=[];
export async function unpack(r){if(!r.ok)throw Error($c([0," ",1],r.url,r.status));const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=new DataView(b.buffer).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),out=new Uint8Array(L.reduce((s,[k,c])=>s+(k==2?2*c:c),0));let p=4+n,o=0;
  for(const[k,c,st]of L){if(!k){out.set(b.subarray(p,p+c),o);p+=c;o+=c}else if(k==1){for(let j=0;j<st;j++)for(let i=o+j,l=0;i<o+c;i+=st)out[i]=l=l+b[p++]&255;o+=c}
    else{for(let j=0;j<st;j++)for(let i=o+2*j,l=0,e=o+2*c;i<e;i+=2*st,p++){const z=b[p]<<8|b[p+c];l=l+(z>>>1^-(z&1));out[i]=l;out[i+1]=l>>8}p+=c;o+=2*c}}
  return out.buffer}
/** a model file. In a release it lies there as gzip under its own name (tools/squeeze.cjs), because the server sends .glb as it is */
export async function model(loader,u){const r=await fetch(u);if(!r.ok)throw Error($c([0," ",1],u,r.status));let b=await r.arrayBuffer();const h=new Uint8Array(b,0,2);if(h[0]==31&&h[1]==139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return loader.parseAsync(b,u.replace(/[^/]*$/,''))}
