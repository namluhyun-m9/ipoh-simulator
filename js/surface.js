// One picture file, one picture on the graphics card, however many materials ask for it (the plaster used to lie there four times).
// A light device whose graphics card can read ASTC packs it itself (js/packer.js): whole size, a quarter of the memory of the half-size one in tex_s/. Else, or if that fails: the webp.
import {Texture,CompressedTexture,CompressedArrayTexture,ImageLoader,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,SRGBColorSpace,RGBA_ASTC_4x4_Format,RGBA_ASTC_6x6_Format,RGBA_ASTC_8x8_Format} from 'three';
import {LITE,ASTC} from './lite.js';import {pack} from './packer.js';
const PACKED=new Set('plaster_c plaster_n concrete_c concrete_n shop/relief shop/goods street/kit0_c street/kit0_m street/kit0_n street/kit1_c street/kit1_m street/kit1_n'.split(' ')),MADE={};
const root=new URL('../',import.meta.url).href;
// side of a block: the hair needs the finest, clothes bear the coarsest
const side=n=>/opacity_c$/.test(n)?4:/^people\/.*_(body_[ckn]|head_n)$/.test(n)||/^animals\/.*_[^f]$/.test(n)?8:6;
const FORM={4:RGBA_ASTC_4x4_Format,6:RGBA_ASTC_6x6_Format,8:RGBA_ASTC_8x8_Format};
async function packed(t,n,blob){let B,L,b;
  if(n=='shop/relief'){const r=await fetch(root+'tex_a/shop/relief.gz');if(!r.ok)throw Error(r.status);b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const v=new DataView(b);if(v.getUint32(0)!=0x49504131)throw Error('no picture'); // the one picture that is smaller when it comes packed
    B=v.getUint32(4,true);const k=v.getUint32(8,true);let o=12+8*k;L=[];for(let i=0;i<k;i++){const w=v.getUint32(12+8*i,true),h=v.getUint32(16+8*i,true),l=Math.ceil(w/B)*Math.ceil(h/B)*16;L.push([w,h,o,l]);o+=l}}
  else{B=side(n);const o=await pack(blob||(/^animals/.test(n)?n:'tex/'+n)+'.webp',B,{holes:/opacity_c$/.test(n)?1:n=='shop/goods'?2:0,turn:!/^(people|street|mall)\//.test(n)});b=o.out;L=o.L}
  t.format=FORM[B];t.mipmaps=L.map(([width,height,o,l])=>({width,height,data:new Uint8Array(b,o,l)}));
  t.image={width:t.mipmaps[0].width,height:t.mipmaps[0].height};t.onUpdate=()=>{for(const m of t.mipmaps)m.data=null;t.onUpdate=null}}
/** clothes and faces of people, coats of animals: the packed picture for a light device, or null. mini() makes the small one that far people take their colours from */
export async function worn(n,mini=()=>null,dir='people/',blob){if(!LITE||!ASTC)return null;try{const t=new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format),[m]=await Promise.all([mini(),packed(t,dir+n,blob)]);t.image.mini=m;return t}catch(e){console.warn('packed',n,e.message);return null}}
// pictures of one size as one stack. A: per picture its levels [{width,height,data}]
const pile=(A,format)=>{const m=A[0].map(({width,height,data},i)=>{const d=new Uint8Array(data.length*A.length);A.forEach((l,j)=>d.set(l[i].data,j*data.length));return{width,height,data:d}}),
  t=new CompressedArrayTexture(m,m[0].width,m[0].height,A.length,format);t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{for(const q of m)q.data=null;t.onUpdate=null};return t};
/** several packed pictures of one size as one stack (the goods of the mall), or null */
export async function pages(L){if(!LITE||!ASTC)return null;try{const A=await Promise.all(L.map(async n=>{const t=new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format);await packed(t,n);return t}));return pile(A.map(t=>t.mipmaps),A[0].format)}catch(e){console.warn('packed',L[0],e.message);return null}}
/** the same for n drawn square pictures, one after the other in d (the patterns of the mall): a quarter of the memory, as fine as ASTC goes */
export async function drawn(d,n){if(!LITE||!ASTC)return null;try{const k=d.length/n;return pile((await Promise.all(Array.from({length:n},(_,i)=>pack(d.subarray(i*k,i*k+k),4,{holes:2})))).map(({out,L})=>L.map(([width,height,o,l])=>({width,height,data:new Uint8Array(out,o,l)}))),RGBA_ASTC_4x4_Format)}catch(e){console.warn('packed',e.message);return null}}
/** n: 'plaster_c' for tex/plaster_c.webp. turn: false for pictures of glb models. -> {t: the texture, at once, still empty; ready: a promise of it, null when there is no such picture} */
export function surface(n,srgb,turn=true){const key=n+(srgb?'*':'')+(turn?'':'-');return MADE[key]??=(()=>{const zip=LITE&&ASTC&&PACKED.has(n),t=zip?new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format):new Texture();t.name=n;t.wrapS=t.wrapT=RepeatWrapping;t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=turn&&!zip;if(srgb)t.colorSpace=SRGBColorSpace;
  const plain=()=>new ImageLoader().loadAsync(`${root}tex/${n}.webp`).then(i=>{t.image=i}),
    // a failed pack: the same object becomes an ordinary picture
    back=()=>{t.isCompressedTexture=false;t.mipmaps=[];t.format=1023;t.generateMipmaps=true;t.flipY=turn;return plain()};
  return{t,ready:(zip?packed(t,n).catch(e=>{console.warn('packed',n,e.message);return back()}):plain()).then(()=>{t.needsUpdate=true;return t},e=>{console.warn('picture',n,e?.message||'');return null})}})()}
