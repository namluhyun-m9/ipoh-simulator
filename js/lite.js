// Phones: half-size pictures (tex_s/), small drawn sheets, WebGL 2. A phone tab is closed by the system long before a computer tab is.
// Imported first by main.js, because some modules start loading as soon as they are read. ?lite=1 and ?lite=0 force it.
import {DefaultLoadingManager} from 'three';
const q=new URLSearchParams(location.search).get('lite');
export const LITE=q?q!='0':matchMedia('(pointer:coarse)').matches;
// 'ipoh-open' stands while the game is on screen. Still there at the next start = the system closed the page: start lighter
const K='ipoh-open',mark=()=>{try{document.hidden?localStorage.removeItem(K):localStorage.setItem(K,'1')}catch{}};
export const TINY=LITE&&(q=='tiny'||(()=>{try{return localStorage.getItem(K)=='1'||localStorage.getItem('ipoh-tiny')=='1'}catch{return false}})());
if(LITE){if(TINY)try{localStorage.setItem('ipoh-tiny','1')}catch{}mark();document.addEventListener('visibilitychange',mark);addEventListener('pagehide',()=>{try{localStorage.removeItem(K)}catch{}})}
const SMALL=new Set('concrete_c concrete_n goods/c goods/m goods/n ground/g inside/boards inside/boards_n inside/cement inside/cement_n inside/green inside/kopi inside/kopi_n inside/street inside/terrazzo inside/wall inside/wall_n inside/wood inside/wood_n mall/food mall/tech mall/wear plaster_c plaster_n shop/goods shop/relief sky/dawn sky/day sky/dusk sky/gold sky/rain street/kit0_c street/kit0_m street/kit0_n street/kit1_c street/kit1_m street/kit1_n trees/far trees/far_n trees/frond trees/leaf'.split(' '));
export const pic=u=>LITE?u.replace(/(^|\/)tex\/([\w/]+)\.webp$/,(a,b,n)=>SMALL.has(n)?b+'tex_s/'+n+'.webp':a):u;
if(LITE)DefaultLoadingManager.setURLModifier(pic);

// Drawn sheets (signs, posters) and people's skins go to the graphics card at half size. The big drawing stays with whoever drew it: when they draw again, the small one follows.
export function half(R){const X=R._textures,up=X?.updateTexture,big=new WeakMap();if(!up)return console.warn('lite: no texture hook');
  X.updateTexture=function(t,...r){const s=t.source;if(s&&!t.isRenderTargetTexture&&!t.isDepthTexture&&!t.isDataTexture&&!t.isDataArrayTexture){let b=big.get(s);const i=s.data;
      if(!b&&i&&i.width*i.height>=4e5&&(i instanceof HTMLCanvasElement||i instanceof ImageBitmap&&/_(body|head)$/.test(t.name))){const c=document.createElement('canvas');c.width=Math.max(1,i.width>>1);c.height=Math.max(1,i.height>>1);b={i,c,x:c.getContext('2d'),v:-1};big.set(s,b);s.data=c}
      if(b&&b.v!=s.version){b.v=s.version;b.x.clearRect(0,0,b.c.width,b.c.height);b.x.imageSmoothingQuality='high';b.x.drawImage(b.i,0,0,b.c.width,b.c.height);if(b.i instanceof ImageBitmap&&b.i.close){b.i.close();b.v=1/0;b.done=1}}
      if(b?.done)b.v=s.version}
    return up.call(this,t,...r)}}
