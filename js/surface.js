// One picture file, one picture on the graphics card, however many materials ask for it (the plaster used to lie there four times).
// A light device whose graphics card can read ASTC gets it from tex_a/: packed, whole size, a quarter of the memory of the half-size one in tex_s/. Made by tools/astc.py. Else, or if that fails: the webp.
import {Texture,CompressedTexture,CompressedArrayTexture,ImageLoader,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,SRGBColorSpace,RGBA_ASTC_6x6_Format,RGBA_ASTC_8x8_Format} from 'three';
import {LITE,ASTC} from './lite.js';
const PACKED=new Set('plaster_c plaster_n concrete_c concrete_n shop/relief shop/goods street/kit0_c street/kit0_m street/kit0_n street/kit1_c street/kit1_m street/kit1_n'.split(' ')),MADE={};
const root=new URL('../',import.meta.url).href;
async function packed(t,n){const r=await fetch( $t`${root}tex_a/${n}.astc`);if(!r.ok)throw Error(r.status);const b=await r.arrayBuffer(),v=new DataView(b);if(v.getUint32(0)!=0x49504131)throw Error('no picture');
  const s=v.getUint32(4,true),k=v.getUint32(8,true);let o=12+8*k;t.format=s==6?RGBA_ASTC_6x6_Format:RGBA_ASTC_8x8_Format;t.mipmaps=[];for(let i=0;i<k;i++){const width=v.getUint32(12+8*i,true),height=v.getUint32(16+8*i,true),l=Math.ceil(width/s)*Math.ceil(height/s)*16;t.mipmaps.push({width,height,data:new Uint8Array(b,o,l)});o+=l}
  t.image={width:t.mipmaps[0].width,height:t.mipmaps[0].height};t.onUpdate=()=>{for(const m of t.mipmaps)m.data=null;t.onUpdate=null}}
/** clothes and faces of people, coats of animals: the packed picture for a light device, or null. mini() makes the small one that far people take their colours from */
export async function worn(n,mini=()=>null,dir='people/'){if(!LITE||!ASTC)return null;try{const t=new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format),[m]=await Promise.all([mini(),packed(t,dir+n)]);t.image.mini=m;return t}catch(e){console.warn('packed',n,e.message);return null}}
/** several packed pictures of one size as one stack (the goods of the mall), or null */
export async function pages(L){if(!LITE||!ASTC)return null;try{const A=await Promise.all(L.map(async n=>{const t=new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format);await packed(t,n);return t})),f=A[0],m=f.mipmaps.map(({width,height,data},i)=>{const d=new Uint8Array(data.length*L.length);A.forEach((t,j)=>d.set(t.mipmaps[i].data,j*data.length));return{width,height,data:d}}),
  t=new CompressedArrayTexture(m,m[0].width,m[0].height,L.length,f.format);t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{for(const q of m)q.data=null;t.onUpdate=null};return t}catch(e){console.warn('packed',L[0],e.message);return null}}
/** n: 'plaster_c' for tex/plaster_c.webp. turn: false for pictures of glb models. -> {t: the texture, at once, still empty; ready: a promise of it, null when there is no such picture} */
export function surface(n,srgb,turn=true){const key=n+(srgb?'*':'')+(turn?'':'-');return MADE[key]??=(()=>{const zip=LITE&&ASTC&&PACKED.has(n),t=zip?new CompressedTexture([],1,1,RGBA_ASTC_8x8_Format):new Texture();t.name=n;t.wrapS=t.wrapT=RepeatWrapping;t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=turn&&!zip;if(srgb)t.colorSpace=SRGBColorSpace;
  const plain=()=>new ImageLoader().loadAsync(`${root}tex/${n}.webp`).then(i=>{t.image=i}),
    // a failed pack: the same object becomes an ordinary picture
    back=()=>{t.isCompressedTexture=false;t.mipmaps=[];t.format=1023;t.generateMipmaps=true;t.flipY=turn;return plain()};
  return{t,ready:(zip?packed(t,n).catch(e=>{console.warn('packed',n,e.message);return back()}):plain()).then(()=>{t.needsUpdate=true;return t},e=>{console.warn('picture',n,e?.message||'');return null})}})()}
