// Three games for three kinds of device: 2 full, 1 light (half-size pictures from tex_s/, small drawn sheets, WebGL 2), 0 tiny (light, without shadows, with fewer pixels and people).
// Imported first by main.js, because some modules start loading as soon as they are read. ?lite=0, ?lite=1 and ?lite=tiny force one.
// index.html keeps the marks of the last start and shows the page that says what went wrong; both work when this file cannot be read.
import {DefaultLoadingManager,CanvasTexture,Mesh,BufferGeometry} from 'three';
// ---------- what the device says about itself ----------
export function signs(){const N=navigator,m=q=>matchMedia(q).matches,s={ua:N.userAgent||'',touch:N.maxTouchPoints||0,coarse:m('(pointer:coarse)'),mem:N.deviceMemory||0,cores:N.hardwareConcurrency||0,w:globalThis.screen?Math.min(screen.width,screen.height):0,dpr:devicePixelRatio||1,gpu:'',tex:0,gl:null};
  try{const g=document.createElement('canvas').getContext('webgl2');s.gl=!!g;if(g){const e=g.getExtension('WEBGL_debug_renderer_info');s.gpu=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');s.tex=g.getParameter(g.MAX_TEXTURE_SIZE)||0;s.astc=!!g.getExtension('WEBGL_compressed_texture_astc');g.getExtension('WEBGL_lose_context')?.loseContext()}}catch{}return s}
// an iPad calls itself a Mac; a Mac has no touch screen
export const isPad=s=>/iPad/.test(s.ua)||/Macintosh/.test(s.ua)&&s.touch>1;
const SOFT=/swiftshader|llvmpipe|softpipe|basic render|software/i,OLD=/mali-(4|t\d|g31|g5[12])|adreno\D*([2-5]\d\d|60\d|61[0-8])\b|powervr|vivante|videocore|intel\D*(hd graphics (family|[2-5]\d{3})|gma|hd graphics\b(?! \d)|bay ?trail|cherry)/i,
  WEAK=/intel(?!.*\barc\b)(?!.*iris\W*(\(r\) )?xe)|radeon(\(tm\)|\(r\))? *(hd|r[2-7]\b|graphics)|vega *[3-8]\b|geforce *(gt|[2-9]\d\dm?|mx *1\d\d|9[1-4]\dm?x?)\b|quadro *(k|nvs|m)\d|mali|adreno|apple a\d/i;
// -> [level, why]
export function judge(s){const phone=/iPhone|iPod|Android/.test(s.ua),pad=isPad(s),hand=phone||pad||s.coarse;let l=2,y='strong';const at=(n,w)=>{if(n<l){l=n;y=w}};
  if(hand)at(1,'touch');if(WEAK.test(s.gpu))at(1,'weak gpu');if(s.mem&&s.mem<=4)at(1,'memory');if(s.cores&&s.cores<=4)at(1,'cores');if(s.tex&&s.tex<8192)at(1,'textures');
  if(SOFT.test(s.gpu))at(0,'no gpu');if(OLD.test(s.gpu))at(0,'old gpu');if(s.mem&&s.mem<=2)at(0,'memory');if(s.cores&&s.cores<=2&&(s.mem&&s.mem<=4||hand||WEAK.test(s.gpu)))at(0,'cores');
  if(/iPhone|iPod/.test(s.ua)&&(s.w<375||s.w==375&&s.dpr<3||s.w==414&&s.dpr<3))at(0,'small phone'); // 8, SE, XR: 2 or 3 GB, a page may use far less
  if(/Android/.test(s.ua)&&s.cores&&s.cores<=4)at(0,'cores');return[l,y]}
// ---------- the choice ----------
const Q=new URLSearchParams(location.search),q=Q.get('lite'),sg=signs(),run=globalThis.__run||{cap:2};
// a test browser gets what it always got, unless it asks for ?auto
let want=null;try{want=localStorage.getItem('ipoh-want')}catch{}
const [own,why]=q?[q=='tiny'?0:q!='0'?1:2,'asked']:want!=null&&want in[0,1,2]?[+want,'chosen']:(navigator.webdriver||!globalThis.screen)&&!Q.has('auto')?[sg.coarse?1:2,'test']:judge(sg);
export const LEVEL=q?own:Math.min(own,run.cap),LITE=LEVEL<2,TINY=LEVEL<1,ASTC=!!sg.astc,SLIM=LEVEL==1&&!!run.slim,PAD=isPad(sg),NATIVE=sg.coarse||PAD;
export let TOUCH=NATIVE;export const hands=v=>{TOUCH=v}; // a computer with a touch screen changes over when it is touched (js/comfort.js)
run.lv=LEVEL;run.why=LEVEL<own?'last start: '+run.capWhy:why;run.s=sg;run.start?.(); // closed too often: the page asks first (run.hold, js/main.js). No await in this file: many files import it, and files that import each other in a circle would then wait for each other for ever in a packed copy and in some Safaris
// ---------- the picture engine stopped, or never started ----------
let lost=false;
// Comes back by itself, one level lighter, in the saved game. A page in the background loses the engine without any fault: same level again.
export function engineLost(save){if(lost)return;lost=true;try{save?.()}catch{}const go=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',go);
    if(run.lighter)run.lighter(was?'':'the picture engine stopped',1);else location.reload()},was=document.hidden;document.addEventListener('visibilitychange',go);setTimeout(go,400)}
// true once, right after such a return: go straight back into the game
export const cameBack=()=>{try{const b=sessionStorage.getItem('ipoh-back');sessionStorage.removeItem('ipoh-back');return b=='1'}catch{return false}};
const SMALL=new Set('art/wall art/food art/film art/ads art/lobby art/lake art/town art/dawn art/city art/mine art/stars art/fields art/eve art/feed art/kin art/row art/tv art/beach art/post art/palms art/smash art/road art/hoard art/bill art/scene art/ad art/view art/mural art/neon art/heads art/ward art/studio concrete_c concrete_n goods/c goods/m goods/n ground/g inside/boards inside/boards_n inside/cement inside/cement_n inside/green inside/kopi inside/kopi_n inside/street inside/terrazzo inside/wall inside/wall_n inside/wood inside/wood_n mall/food mall/tech mall/wear plaster_c plaster_n shop/goods shop/relief street/kit0_c street/kit0_m street/kit0_n street/kit1_c street/kit1_m street/kit1_n trees/far trees/far_n trees/frond trees/leaf'.split(' '));
export const pic=u=>LITE?u.replace(/(^|\/)tex\/([\w/]+)\.webp$/,(a,b,n)=>SMALL.has(n)?b+'tex_s/'+n+'.webp':a):u;
if(LITE)DefaultLoadingManager.setURLModifier(pic);

// Drawn sheets (signs, posters) and people's skins go to the graphics card at half size. The big drawing stays with whoever drew it: when they draw again, the small one follows.
// Safari before 17 hands over <img> where others hand over an ImageBitmap: without the first, no skin was ever halved on an iPhone
const pics=i=>i instanceof ImageBitmap||i instanceof HTMLImageElement;
// A drawn sheet that never changes. Safari on a phone or tablet holds 384 MB of drawing sheets in all, then it hands out no more and the game stops; the landmarks and signs alone came close.
// So the light games draw it when it is first seen, and let go of it as soon as the graphics card has it. sheet(w,h,draw(ctx,w,h)) makes the picture; once(t) is for one that is drawn already (fits: drawn small, not to be halved)
const DONE=new WeakMap(),SHEETS=new Set();let lazy=false,beat=0;const paper=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const later=(w,h,make,fits)=>{if(!lazy)return new CanvasTexture(make());const t=new CanvasTexture({width:w,height:h});DONE.set(t.source,{f:make,fits});SHEETS.add(new WeakRef(t));return t}; // make() gives the canvas
export const sheet=(w,h,draw)=>later(w,h,()=>{const c=paper(w,h);draw(c.getContext('2d'),w,h);return c});
export const once=(t,fits)=>{if(lazy)DONE.set(t.source,{c:t.source.data,fits});return t};
function show(X,up,t,o,r){const q=X.get(t),s=t.source;if(q.initialized===true&&q.version===t.version)return up.call(X,t,...r);const w=s.data.width,h=s.data.height;let c=o.c||o.f?.();o.c=null;if(!c){console.warn('lite: a sheet that is gone',t.name,w,h);c=paper(4,4)}
  if(!o.fits&&w*h>=4e5){const b=paper(Math.max(1,w>>1),Math.max(1,h>>1)),x=b.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,b.width,b.height);c.width=c.height=0;c=b}
  s.data=c;try{return up.call(X,t,...r)}finally{s.data={width:w,height:h};c.width=c.height=0}}
// A picture that came from a file goes too, once the graphics card has it: only its size stays (userData.stays: somebody reads it later). Clothes and faces leave a small one behind: js/figures.js and js/mallcrowd.js take the colours of far people from it
// Sheets nobody has looked at for a minute leave the graphics card, and are drawn again when somebody does. Without this every shop sign, notice and poster on the way stayed for good, and a long walk ended the page.
function sweep(X){const get=X.get;X.get=function(k){const d=get.call(this,k);if(k.isTexture)d.seen=beat;return d};
  setInterval(()=>{if(document.hidden)return;beat++;for(const r of SHEETS){const t=r.deref();if(!t)SHEETS.delete(r);else if(X.has(t)){const d=get.call(X,t);if(d.initialized&&beat-d.seen>5){t.dispose();t.needsUpdate=true}}}},1e4)}
/** a picture made of numbers: they go once the graphics card has them */
export const sent=t=>{if(LITE)t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
/** the same, and the card gets it at once: whoever makes several big ones, one after the other, never has two of them in memory */
let RN=null;export const now=t=>{const d=t.image.data;sent(t);if(RN)try{RN.initTexture(t);if(!t.image.data)gone(d)}catch(e){console.warn('lite: now',e.message)}return t};
/** numbers nobody needs any more go back at once: until the browser tidies up by itself a phone counts them all */
export const gone=a=>{a?.buffer?.transfer?.(0)};
const HAD=new WeakSet();
// may the graphics card forget this picture? Not one that nobody can draw again: it would come back empty (js/tidy.js)
export const redraws=t=>{const o=DONE.get(t.source);return o?!!(o.f||o.c):!HAD.has(t.source)};
const leave=t=>{const s=t.source,i=s.data;if(!pics(i)||t.userData.stays)return;let mini;if(/_(body_[ck]|(head|opacity)_c)$/.test(t.name)){mini=paper(128,128);mini.getContext('2d').drawImage(i,0,0,128,128)}s.data={width:i.width,height:i.height,mini};HAD.add(s);i.close?.()};
export function half(R){const X=R._textures,up=X?.updateTexture,big=new WeakMap();if(!up)return console.warn('lite: no texture hook');lazy=true;shapes(R.backend);texts(R);flows(R);sweep(X);RN=R;
  X.updateTexture=function(t,...r){const s=t.source,o=s&&DONE.get(s);if(o)return show(this,up,t,o,r);if(s&&HAD.has(s)){const q=this.get(t);if(q.initialized===true){q.version=t.version;return q.generation}console.warn('lite: a picture that is gone',t.name);return up.call(this,t,...r)}if(s&&!t.isRenderTargetTexture&&!t.isDepthTexture&&!t.isDataTexture&&!t.isDataArrayTexture){let b=big.get(s);const i=s.data;
      if(!b&&i&&!t.userData.fits&&i.width*i.height>=4e5&&(i instanceof HTMLCanvasElement||pics(i)&&(TINY&&i.width*i.height>=1e6||/_(body|head)$/.test(t.name)))){const c=document.createElement('canvas');c.width=Math.max(1,i.width>>1);c.height=Math.max(1,i.height>>1);b={i,c,x:c.getContext('2d'),v:-1};big.set(s,b);s.data=c}
      if(b&&b.v!=s.version){b.v=s.version;b.x.clearRect(0,0,b.c.width,b.c.height);b.x.imageSmoothingQuality='high';b.x.drawImage(b.i,0,0,b.c.width,b.c.height);if(pics(b.i)){b.i.close?.();b.i=null;b.done=1}}
      if(b?.done)b.v=s.version}
    const v=up.call(this,t,...r);if(s&&this.get(t).version===t.version)leave(t);return v}}
// ---------- no stops while you walk ----------
// A thing of a new kind needs a program of its own on the graphics card. Made on the spot, the whole picture stands still until it is ready: most of the jerks on a phone. While the game runs (flow.cam is the camera of the game, js/post.js)
// the card makes it on the side and the thing appears when it is done; and no more than MS of each picture go into writing new programs. With a dark screen (a door, the title) everything is made at once, as before.
export const flow={cam:null,used:0};const MS=4;
function flows(R){const B=R.backend,mk=B.createRenderPipeline,done=B._completeCompile,draw=R._renderObjectDirect,KNOWN=new WeakMap(),SENT=new WeakMap(),put=B.updateBinding;let free=0;if(!B.gl||!draw||!mk||!done)return;
  // three.js sends every list that is marked 'may change' again with every picture, changed or not: 0.8 MB a picture in a street of parked motorcycles, lamps and houses. A list goes up when its version says so. Not for lists of copies that never said anything (version 0): three.js makes some of its own and counts on this
  const list=B.updateAttribute,LAST=new WeakMap();B.updateAttribute=function(a){const v=a.version;if((v>0||!a.isInstancedBufferAttribute)&&!a.isInterleavedBufferAttribute&&LAST.get(a)===v)return;LAST.set(a,v);return list.call(this,a)};
  // small lists of numbers go to the card with every thing that is drawn, a hundred times a picture, changed or not: only the changed ones now
  B.updateBinding=function(b){const a=b.buffer;if(!b.isUniformsGroup&&a?.length<=256&&!b.updateRanges?.length){const g=this.get(b).bufferGPU,o=SENT.get(b);if(o&&o.g===g){let i=a.length;while(i--&&o.a[i]===a[i]);if(i<0)return;o.a.set(a)}else SENT.set(b,{g,a:a.slice()})}return put.call(this,b)};
  B.createRenderPipeline=function(e,p){if(p||!flow.cam||e.camera!==flow.cam||e.object.isQuadMesh)return mk.call(this,e,p);
    const g=this.gl,r=e.pipeline,n=g.createProgram(),v=this.get(r.vertexProgram).shaderGPU,f=this.get(r.fragmentProgram).shaderGPU,ask=this.parallel?.COMPLETION_STATUS_KHR;g.attachShader(n,f);g.attachShader(n,v);g.linkProgram(n);this.set(r,{programGPU:n,fragmentShader:f,vertexShader:v});
    let k=12;const look=()=>{if(this.get(r).programGPU!==n)return;if(performance.now()>free&&(ask?g.getProgramParameter(n,ask):--k<0)){done.call(this,e,r);free=performance.now()+9}else requestAnimationFrame(look)};requestAnimationFrame(look)}; // a browser that cannot be asked gets twelve pictures of time. Gone in the meantime: nothing to do
  R._renderObjectDirect=function(o,m,s,c,l,g,x,i){if(c!==flow.cam||o.isQuadMesh||KNOWN.get(o)===m)return draw.call(this,o,m,s,c,l,g,x,i);
    if(this._objects.get(o,m,s,c,l,this._currentRenderContext,x,i)._nodeBuilderState){KNOWN.set(o,m);return draw.call(this,o,m,s,c,l,g,x,i)} // drawn before, with everything it needs
    if(flow.used>MS)return;const t=performance.now();draw.call(this,o,m,s,c,l,g,x,i);flow.used+=performance.now()-t;KNOWN.set(o,m)}}
// ---------- the shader texts ----------
// Two hundred programs, 35 kB of text each, and three.js keeps every text as a name for its program: 25 MB. A short name does the same. The compiled shaders stay for good, because their text cannot be had again.
const short=t=>{if(!t||t.length<200)return t;let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)+c|0}return`#${t.length}:${a>>>0}:${b>>>0}`};
function texts(R){const P=R._pipelines,B=R.backend;if(!P?.programs||!B.gl)return;P._releaseProgram=()=>{};
  for(const k of['vertex','fragment']){const M=P.programs[k],get=M.get,set=M.set;M.get=function(t){return get.call(this,short(t))};M.set=function(t,v){return set.call(this,short(t),v)}}
  const mk=B.createProgram,ask=P.getForRender;B.createProgram=function(p){mk.call(this,p);p.code=short(p.code)};
  P.getForRender=function(o,...r){const v=ask.call(this,o,...r),s=o._nodeBuilderState;if(s&&s.fragmentShader.length>200){s.vertexShader=short(s.vertexShader);s.fragmentShader=short(s.fragmentShader)}return v}}
// ---------- the shapes ----------
// A house is a long list of numbers. three.js sends it to the graphics card and keeps its own copy for good: 150 MB in town, a third of all a phone gives to a page. spent(o) says that o is finished:
// its numbers leave the memory as soon as the card has them. Who wants to read them later calls back(geometry) first: they come from the card, and go again a little later.
const WANT=new WeakSet(),OUT=new WeakSet(),DEAD=new WeakSet(),AGAIN=new Set();let BK=null,wait=0;
const list=g=>g.index?[...Object.values(g.attributes),g.index]:Object.values(g.attributes),plain=a=>a.isBufferAttribute&&!a.isInterleavedBufferAttribute&&!a.isInstancedBufferAttribute&&!a.isStorageBufferAttribute&&a.usage===35044&&a.array.length>150;
const drop=a=>{if(!OUT.has(a)&&BK.has(a)&&BK.get(a).bufferGPU){OUT.add(a);a.array=new a.array.constructor(0)}};
const fetch_=a=>{const g=BK.gl,q=BK.get(a);if(!q.bufferGPU)return;const n=new a.array.constructor(a.count*a.itemSize),v=g.getParameter(g.COPY_READ_BUFFER_BINDING);g.bindBuffer(g.COPY_READ_BUFFER,q.bufferGPU);g.getBufferSubData(g.COPY_READ_BUFFER,0,n);g.bindBuffer(g.COPY_READ_BUFFER,v);a.array=n;OUT.delete(a)};
function shapes(B){const U=B?.attributeUtils;if(!U||!B.gl)return;BK=B;const mk=U.createAttribute,rm=U.destroyAttribute;
  U.createAttribute=function(a,k){if(OUT.has(a))console.warn('lite: a shape that is gone',a.name,a.count);mk.call(this,a,k);if(WANT.has(a))drop(a)};
  U.destroyAttribute=function(a){if(OUT.has(a)&&!DEAD.has(a))fetch_(a);rm.call(this,a)}; // it may be drawn again: another shape can share the same numbers
  for(const k of['computeBoundingSphere','computeBoundingBox']){const f=BufferGeometry.prototype[k];BufferGeometry.prototype[k]=function(){if(OUT.has(this.attributes.position))back(this);return f.call(this)}}
  const ray=Mesh.prototype.raycast;Mesh.prototype.raycast=function(r,l){const g=this.geometry;if(OUT.has(g.attributes.position)){const s=g.boundingSphere;if(s&&!r.ray.intersectsSphere(s.clone().applyMatrix4(this.matrixWorld)))return;back(g)}return ray.call(this,r,l)}}
export const back=(g,...more)=>{if(!BK)return;for(const a of[g.attributes.position,g.index,...more.map(n=>g.attributes[n])])if(a&&OUT.has(a)){fetch_(a);AGAIN.add(a)}if(AGAIN.size&&!wait)wait=setTimeout(()=>{wait=0;for(const a of AGAIN)if(WANT.has(a)&&!DEAD.has(a))drop(a);AGAIN.clear()},3000)};
const all=(o,f)=>o.traverse(m=>{if(m.geometry&&!m.isSkinnedMesh&&!m.geometry.isInstancedBufferGeometry)f(m.geometry)});
export const spent=o=>{if(BK)all(o,g=>{if(!g.boundingSphere)g.computeBoundingSphere();for(const a of list(g))if(!WANT.has(a)&&plain(a)){WANT.add(a);drop(a)}});return o};
// the first n numbers of a writer's sheet. Where the card gets them at once (lean) they need no copy of their own
export const part=(A,n)=>BK&&n>150?A.subarray(0,n):A.slice(0,n);
// all but the corners themselves and their order: for shapes that somebody still measures (the mall)
export const lean=g=>{if(BK)for(const k in g.attributes){const a=g.attributes[k];if(k!='position'&&!WANT.has(a)&&plain(a)){WANT.add(a);RN._attributes.update(a,1);drop(a)}}}; // 1: corners. Sent at once, also what nobody has seen yet
export const dead=o=>{if(BK)all(o,g=>{for(const a of list(g))DEAD.add(a)})}; // just before its shapes are thrown away for good
