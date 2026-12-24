// Shared noise: one small texture for every surface, so no shader has to compute noise per pixel.
import * as T from 'three';import {texture,vec2,vec3} from 'three/tsl';
// One tiling noise texture instead of noise code: r,g = three octaves over 8 cells, b = one octave over 64 cells. Mipmaps calm it with distance.
const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4),grid=(c,s)=>{const g=new Float32Array(c*c);for(let i=0;i<c*c;i++){const v=Math.sin(i*127.1+s*311.7)*43758.5453;g[i]=v-Math.floor(v)}return(x,y)=>{const a=x/n*c,b=y/n*c,i=a|0,j=b|0,e=(i+1)%c,f=(j+1)%c;let u=a-i,v=b-j;u*=u*(3-2*u);v*=v*(3-2*v);return(g[j*c+i]*(1-u)+g[j*c+e]*u)*(1-v)+(g[f*c+i]*(1-u)+g[f*c+e]*u)*v}},o=[grid(8,1),grid(16,2),grid(32,3),grid(8,4),grid(16,5),grid(32,6),grid(64,7)];
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){d[k]=255*(o[0](x,y)*.5+o[1](x,y)*.3+o[2](x,y)*.2);d[k+1]=255*(o[3](x,y)*.5+o[4](x,y)*.3+o[5](x,y)*.2);d[k+2]=255*o[6](x,y);d[k+3]=255}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=1;t.needsUpdate=true;return t})();
// Samples must stay outside If blocks (WebGPU rule), so callers store them with toVar() first.
export const fb=p=>texture(noiseTex,p.div(8)).r,fb2=p=>texture(noiseTex,p.div(8)).g,ns=p=>texture(noiseTex,p.div(64)).b;
// drop-in for the slow three-dimensional noise functions, about -1 to 1. shortcut: smears on walls at exactly 45 degrees, add a second sample if one shows
const flat=p=>{const q=vec3(p);return vec2(q.x.add(q.z),q.y.add(q.x.sub(q.z).mul(.13)))};
export const noise3=p=>fb2(flat(p)).mul(2).sub(1),fractal3=p=>fb(flat(p)).mul(2.2).sub(1.1);
