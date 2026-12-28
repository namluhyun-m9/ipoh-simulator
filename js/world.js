// World: streams real Ipoh map tiles and turns them into streets, buildings, trees and collision.
// Units are metres. x = east, z = south, y = up. Origin = Ipoh railway station.
// chunk.userData.lit (chunks = children of the city group): lit shopfronts of the shophouses, [{x,y,z,w,nx,nz,c,p}]. x,z = middle of the opening on the shop line, y = floor there,
// w = width of the opening, nx,nz = way it faces (to the street), c = [r,g,b] of its lamp, p = 1 open shop, .35 only a tube under the arcade. It comes with the detailed walls
// (near the player), so it is undefined before that; it is a new array each time a cell of the chunk is finished, so compare the array itself to see a change.
import {once as still,later,LITE,spent,dead} from './lite.js';import * as T from 'three';
import {uv,uniform,texture,attribute,array,select,If,float,int,vec2,vec3,mix,step,smoothstep,fract,floor,abs,min,max,sin,mod,cross,normalize,length,clamp,fwidth,dFdx,dFdy,positionWorld,cameraPosition,normalWorldGeometry} from 'three/tsl';
import {LANDMARKS,buildLandmarks,updateLandmarks,landmarkDetail,covers,lmNear,CLEAR} from './landmarks.js';
import {loadTrees,makeForest,plant,TRUNK} from './trees.js';
import {loadStreet,streetSteps,updateStreet,_pool as POOL} from './street.js';
import * as Gr from './ground.js';
import {paintBoard,boardCol,boardGeo,boardMat} from './boards.js';
import {loadClear,bodies,streets,doors,paved} from './clear.js';
import {loadReal,applyReal,fitReal,realFirst,realCol,look,spread,signNear,signCol,towerOf,canopy} from './real.js';
import {homeBays,homeUnit,lookBits,ordWall,wallCol,accCol,flags} from './ordinary.js';
import {level} from './langlake.js'; // the ground round the lake at Gunung Lang
import {nightFall,facadeMat,facade,Writer,lodAt,bays,CEIL,loadSurfaces,sideCol,surface,sampleSet,fb,fb2,h1,h2,paint} from './facade.js';
export {setSurface} from './facade.js';import {lay,lift,makeGround} from './floor.js';import {houseOf} from './houses.js';import {makeJoins} from './joins.js';
const blank=new T.CanvasTexture(document.createElement('canvas'));blank.colorSpace=T.SRGBColorSpace;
export const U={room:uniform(1),night:uniform(0),wet:uniform(0),time:uniform(0),ground:texture(blank),gc:uniform(new T.Vector3(0,0,4096))};
export const CLS=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','pedestrian','footway','path','steps','track','cycleway','bridleway','unknown','rail'];
const HW=[5.5,5.2,4.8,4.4,3.8,3.2,2.9,2.2,2.6,2.4,1,.7,1,1.6,1,.8,2.4,1.9];
export const SPEED=[22,20,16,15,13,11,9,5,5,0,0,0,0,0,0,0,5,0];
const TILE=2000,CH=250,GM=4096,GS=LITE?1024:2048;
export const hash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
let D,terr;
export async function loadTerrain(){terr=await fetch('data/terrain.json').then(r=>r.json());terr.h=Float32Array.from(terr.h);level(terr)}
export function H(x,z){const{r,step,n,h}=terr;let a=(x+r)/step,b=(z+r)/step;a=Math.min(n-1.001,Math.max(0,a));b=Math.min(n-1.001,Math.max(0,b));const i=a|0,j=b|0,u=a-i,v=b-j,k=j*n+i;
  return u+v<1?h[k]+(h[k+1]-h[k])*u+(h[k+n]-h[k])*v:h[k+n+1]+(h[k+n]-h[k+n+1])*(1-u)+(h[k+1]-h[k+n+1])*(1-v)}

// height of the drawn surface people, wheels and things stand on: road, pavement, kerb, five-foot way, landmark steps, or the land. y: where the walker stands now (optional)
import * as low from './low.js';low.setup(H,POOL);export {low}; // crates, planters, benches ... stand in the way of people
export const groundY=makeGround(H);

// ------- materials: TSL nodes, so they run on WebGPU and on the WebGL2 backup -------
const P=positionWorld,inv=x=>float(1).sub(x),box=(p,a,b,w)=>{const q=smoothstep(a.sub(w),a.add(w),p).mul(vec2(1).sub(smoothstep(b.sub(w),b.add(w),p)));return q.x.mul(q.y)};
// Styles 1..7 are painted by ordWall() in js/ordinary.js, near and far. The table here is for the shophouses beyond the detailed ones.
// aF=(along,height,wall length,wall height) aS=(style,seed,floor height,street front). Styles 0..7 are walls (see shape()), 8 clay tiles,
// 9 flat roof, 10 metal sheet, 11 plain colour, 12 glowing. pal() and its hashes must stay in step with facade.js.
//        style:  0 shop 1 house 2 terrace 3 flats 4 office 5 shed 6 prayer 7 school
const TAB={bay:  [5.6,   5.2,   5,        4.2,    6,       4.4,   4.4,     4.4],  win:[3,1,1,2,1,1,1,1], // bay width, windows per bay
  hw:            [.46,   1.1,   1.1,      .75,    2.85,    0,     1.05,    1.95], y0:[.72,.95,.95,.9,.95,0,.6,1.1], y1:[2.7,2.25,2.25,2.3,3.2,0,2.9,2.75],
  dw:            [2.4,   1.5,   1.5,      .75,    2.8,     1.9,   1.05,    1.95], dy:[3.05,2.3,2.3,2.3,3.1,4,2.9,2.75], tint:[1,1,1,.55,.6,.35,.2,.25]}; // ground floor opening; share of the palette colour
const PALN=[[.95,.92,.84],[.97,.95,.90],[.56,.79,.82],[.97,.80,.46],[.91,.60,.49],[.67,.84,.68],[.97,.89,.66],[.50,.67,.87],[.95,.80,.66],[.90,.89,.85],[.95,.73,.72],[.76,.87,.90]];
const buildingMat=()=>surface({roughness:.88},o=>{const F=attribute('aF','vec4').toVar(),A=attribute('aS','vec4').toVar(),u=F.x,v=F.y,s=floor(A.x.add(.5)).toVar(),/* the seed is rounded: tiny interpolation errors in it would change the hashes from pixel to pixel */sd=floor(A.y.mul(16384).add(.5)).div(16384).toVar(),fh=A.z,front=A.w,fw=max(fwidth(F.xy),vec2(.012)).toVar(),d=length(P.sub(cameraPosition)).toVar(),lod=clamp(d.sub(60).div(220),0,1).toVar(),col=attribute('color','vec3').toVar();
  const dirt=fb(vec2(u.mul(.35).add(sd.mul(9)),v.mul(.12))).mul(.5).add(fb2(vec2(u.mul(2.2),v.mul(.3)).add(sd.mul(5))).mul(.5)).toVar(),moss=fb2(vec2(u.mul(.6),v.mul(.5)).add(sd.mul(30))).toVar(),patch=fb(P.xz.mul(.7).add(P.y.mul(.9))).toVar(),rn=normalize(cross(dFdx(P),dFdy(P))).toVar(),N=normalWorldGeometry,PT=sampleSet('plaster',F.xy.add(sd.mul(17))),ord=s.greaterThan(.5).and(s.lessThan(7.5)).toVar(),olin=vec3(0).toVar(),V=P.sub(cameraPosition).toVar(),SUN=scene.userData.sky?.u.sun||uniform(new T.Vector3(.4,.8,.4));
  const RC=col.toVar();If(ord,()=>{olin.assign(ordWall(o,{F,A,V,C:col,d,fw,N,sun:SUN,night:U.night,dirt,moss,S:PT}))})
  .ElseIf(s.lessThan(7.5),()=>{const i=int(s),row=k=>array(TAB[k].map(x=>float(x))).element(i),n=max(floor(F.z.div(row('bay')).add(.35)),1),bw=F.z.div(n).toVar(),b=min(n.sub(1),floor(u.div(bw))).toVar(),fl=max(min(floor(v.div(fh)),floor(F.w.div(fh).add(.01)).sub(1)),0).toVar(),y=v.sub(fl.mul(fh)),x=u.sub(b.mul(bw)).toVar();
    const hb=fract(select(s.lessThan(.5),b.mul(.38197).add(sd.mul(5.317)),sd.mul(7.77))).toVar(),hw=h2(vec2(b.add(sd.mul(31)),fl.mul(7).add(3))).toVar(),ground=step(fl,.5).mul(step(.5,front)).toVar(),nw=mix(row('win'),1,ground),sub=bw.div(nw),lx=abs(fract(x.div(sub)).sub(.5)).mul(sub);
    const w2=min(mix(row('hw'),row('dw'),ground),sub.mul(.5).sub(.12)),win=box(vec2(lx,y),vec2(-9,mix(row('y0'),-1,ground)),vec2(w2,mix(row('y1'),row('dy'),ground)),fw).mul(step(.05,w2)).toVar(),frame=box(vec2(lx,y),vec2(-9,row('y0').sub(.12)),vec2(w2.add(.12),row('y1').add(.15)),fw).mul(inv(ground));
    col.assign(realCol(RC.x,mix(vec3(.86,.84,.79),array(PALN.map(c=>vec3(...c))).element(int(hb.mul(12))),row('tint'))));col.assign(mix(col,min(col.mul(1.15),vec3(.93)),frame));
    // shophouse windows are mostly painted shutters, everything else is glass
    const shut=step(s,.5).mul(step(hw,.62)).mul(inv(ground)).toVar(),pane=mix(vec3(.10,.125,.14),vec3(.17,.20,.22),h1(floor(x.div(1.4)).add(b.mul(7)).add(fl.mul(13)))),sh=realCol(RC.y,mix(vec3(.10,.27,.22),mix(vec3(.13,.26,.40),vec3(.40,.17,.11),step(.66,fract(hb.mul(7.3)))),step(.33,fract(hb.mul(7.3)))));
    col.assign(mix(col,mix(pane,sh.mul(.8),shut),win));const glass=win.mul(inv(shut));o.r.assign(mix(.9,.2,glass));
    col.mulAssign(inv(smoothstep(.45,.9,dirt).mul(.24)).mul(smoothstep(0,1.1,v).mul(.28).add(.72)));col.mulAssign(inv(step(abs(v.sub(fl.mul(fh)).sub(.05)),.07).mul(step(.5,fl)).mul(inv(lod)).mul(.12)));
    o.e.assign(mix(vec3(1,.66,.32),vec3(.85,.93,1),step(.62,hw)).mul(glass).mul(mix(step(.45,h2(vec2(b.mul(3.1).add(hb),fl.mul(5.7).add(sd.mul(17))))),.55,smoothstep(.35,1.6,max(fw.x,fw.y)))).mul(U.night).mul(ground.mul(.2).add(.24)))})
  .ElseIf(s.lessThan(8.5),()=>{ // clay V tiles: ridged courses, replaced tiles, moss
    const tu=normalize(cross(vec3(0,1,0),rn).add(vec3(1e-5))),cu=u.div(.21),cv=v.div(.30),l2=inv(smoothstep(.35,1,max(fw.x.div(.21),fw.y.div(.30)))).toVar(),th=mix(.5,h2(vec2(floor(cu),floor(cv))),l2);const rc=h1(sd.mul(33)).toVar();col.assign(realCol(RC.x,select(rc.lessThan(.45),vec3(.76,.42,.28),select(rc.lessThan(.68),vec3(.66,.34,.24),select(rc.lessThan(.82),vec3(.52,.36,.28),select(rc.lessThan(.92),vec3(.46,.49,.52),vec3(.42,.52,.46)))))).mul(th.mul(.34).add(.78)));col.mulAssign(step(.93,th).mul(.10).add(1));
    const old=h1(sd.mul(5));col.assign(mix(col,vec3(.24,.215,.19),smoothstep(.42,.78,dirt).mul(old.mul(.5).add(.1))));col.assign(mix(col,vec3(.27,.29,.19),smoothstep(.55,.8,moss).mul(old.mul(.4))));
    col.mulAssign(mix(.80,abs(fract(cu).sub(.5)).add(.55).mul(smoothstep(0,.18,fract(cv)).mul(.45).add(.62)),l2));o.n.assign(tu.mul(select(fract(cu).lessThan(.5),-.55,.55)).mul(l2));o.r.assign(.92)})
  .ElseIf(s.lessThan(9.5),()=>{col.assign(realCol(RC.x,vec3(.56,.55,.52)).mul(mix(vec3(.75,.7455,.75),vec3(1),dirt)))})
  .ElseIf(s.lessThan(10.5),()=>{const h=h1(sd.mul(7));col.assign(realCol(RC.x,select(h.lessThan(.6),vec3(.5,.53,.55),select(h.lessThan(.8),vec3(.25,.36,.45),vec3(.42,.2,.15)))).mul(mix(sin(u.mul(16)).mul(.5).add(.5),.5,lod).mul(.3).add(.76)));col.assign(mix(col,vec3(.42,.24,.14),smoothstep(.52,.8,dirt).mul(.65)));o.r.assign(.55);o.m.assign(.35)})
  .Else(()=>{col.mulAssign(patch.mul(.2).add(.86));const gb=step(6.5,front).toVar();/* gables of the shophouses: lime plaster, rain marks, a raked coping, brick where it fell off */col.assign(mix(col,mix(col,vec3(.90,.85,.74),.6).mul(PT.tint.mul(.25).add(.75)).mul(inv(smoothstep(.42,.75,dirt).mul(.42))),gb));col.assign(mix(col,mix(vec3(.60,.32,.23),vec3(.72,.62,.50),step(.82,fract(v.div(.08)))),gb.mul(smoothstep(.66,.68,moss.mul(.7).add(patch.mul(.3))))));o.e.assign(col.mul(U.night).mul(step(11.5,s)).mul(.9))});
  return select(ord,olin,paint(col)).mul(select(s.lessThan(7.5),nightFall(v,N.y),1)).mul(inv(U.wet.mul(.2)))});

export let treeKit=null; // the loaded trees, for open-air places with their own scene
let forest;let karst=null,last=0,px=0,pz=0;
// called once per frame with the camera: trees, hills, street life, water, and the landmark models near it. wind is 1 + 2 x rain
export function growTrees(cam,time,wind=1,rain=(wind-1)/2){const dt=Math.min(.1,Math.max(0,time-last)),near=Math.hypot(px-cam.x,pz-cam.z)<60;last=time;Gr.time.value=time;Gr.wet.value=U.wet.value;Gr.rain.value=Math.max(0,Math.min(1,rain));
  updateLandmarks(cam,U.night.value);updateStreet(dt,near?{x:px,z:pz}:cam,U.night.value);try{karst?.updateKarst(cam,time,3)}catch(e){console.warn('karst hills stopped:',e.message);karst=null}clutterShadows(near?px:cam.x,near?pz:cam.z);lodStep(cam);if((swT-=dt)<=0||swT>1){swT=.5;sweep()}return forest?.update(cam,time,wind)}
let M,scene,group,groundCv,gctx,tilesHave,tiles=new Map(),chunks=new Map(),far=new Map(),queue=[];
export let quality=1; // 0 phones, 1 normal, 2 strong computers
export function setQuality(q){quality=q;U.room.value=q?1:0;lmDet()}
const lmDet=()=>landmarkDetail(...quality?slim?[120,20]:[[],[300,90],[420,110]][quality]:slim?[90,20]:[125,45]);
// per quality: rings of near and far chunks, metres of detailed buildings, smallest face drawn per metre of distance, smallest face in the shadow, reach of small shadows, of kerbs, signs and pavements, share of the clutter range
const QS=[{R:2,FR:3,dr:60,k:.0032,sh:.18,ss:42,kerb:90,sign:150,walk:200,cl:.65},{R:3,FR:5,dr:115,k:.002,sh:.075,ss:44,kerb:150,sign:260,walk:320,cl:1},{R:3,FR:5,dr:130,k:.0014,sh:.05,ss:44,kerb:220,sign:400,walk:600,cl:1}],QT=QS.map(q=>({...q,FR:q.FR-1,dr:q.dr*.7,k:q.k*1.4,sign:q.sign*.7,walk:q.walk*.7,cl:q.cl*.75})),Q=()=>(slim?QT:QS)[quality];
// for a device that cannot keep up (js/ease.js): 1 a nearer view, 2 also no shadows (the maps are drawn once, empty: no shader changes)
let slim=0;export const thin=n=>{if(n!=slim){slim=n;lmDet();lodQ=-1;rest=0;swT=0}};
// ------- who throws a shadow in which shadow map (js/sky.js: quality 0 has the near one, 1 near and middle, 2 all three; WebGL wants the unused ones drawn once, empty) -------
// The near map draws layer 0 and layer 4, the middle one layer 5, the far one layer 6. The camera only sees layer 0, so a mesh that is on 4, 5 or 6 alone is a pure shadow thrower.
export const SHADOW={near:4,mid:5,far:6};
const thrower=(g,mat,...l)=>{const m=new T.Mesh(g,mat);m.castShadow=true;m.layers.mask=0;for(const i of l)m.layers.enable(i);return m};
const share=(g,idx)=>{const o=new T.BufferGeometry();for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(idx||g.index);o.boundingSphere=g.boundingSphere;return o};
const TALL=new Set(['lamp','epole','brolly','cart','shelter','psign','signal']);let swT=0,swQ=-1,lodP=new T.Vector3(1e9,0,0),lodQ=-1,streetG;
// everything that is not a map chunk, street clutter, a person or a stall (cars, big trees, landmarks) also counts in the middle map; landmarks and hills in the far one too
function sweep(){const big=new Set();for(const l of LANDMARKS){big.add(l.near);big.add(l.far)}for(const o of scene.children){if(o===group||o===streetG||o.isLight||(o.userData.range??99)<60)continue;if(o.name.startsWith('life_'))continue;const b=big.has(o)||o.name=='karst'?96:32;o.traverse(m=>{if(m.castShadow&&m.isMesh&&!m.isSkinnedMesh)m.layers.mask|=b})}
  const S=scene.userData.sky?.sun?.shadow.shadowNode?.slices;S?.forEach((c,i)=>{c.shadow.camera.layers.mask=i>quality||slim>1?1<<30:[17,32,64][i];if((i>quality||slim>1)&&swQ!==quality+slim*4)c.shadow.needsUpdate=true});swQ=quality+slim*4}
// street clutter is one mesh per kind for the whole neighbourhood; its shadow is a second mesh with only the items close by
function clutterShadows(x,z){for(const k in POOL){const P=POOL[k];P.far0??=P.far;P.far=P.far0*Q().cl;if(!P.shadow||k=='bird'||k=='birdf')continue;const g=P.mesh.geometry,A=g.attributes.iA,B=g.attributes.iB,n=g.instanceCount,r=(TALL.has(k)?quality?100:55:Q().ss)**2;P.mesh.castShadow=false;if(P.sv===A&&P.sn===A.version&&P.sq===quality)continue;P.sv=A;P.sn=A.version;P.sq=quality;
    const L=[];for(let i=0;i<n;i++)if((A.array[4*i]-x)**2+(A.array[4*i+2]-z)**2<r)L.push(i);let m=P.sh;if(!m&&!L.length)continue;
    if(!m||m.geometry.attributes.iA.count<L.length||m.src!==P.geo){m?.removeFromParent();const o=new T.InstancedBufferGeometry(),c=Math.ceil(L.length*1.4)+8;o.index=P.geo.index;for(const n in P.geo.attributes)o.setAttribute(n,P.geo.attributes[n]);for(const n of['iA','iB'])o.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(c*4),4).setUsage(T.DynamicDrawUsage));
      m=P.sh=thrower(o,P.mat,4,...(TALL.has(k)?[5]:[]));m.src=P.geo;m.frustumCulled=false;streetG.add(m)}
    const a=m.geometry.attributes;L.forEach((i,j)=>{for(let q=0;q<4;q++){a.iA.array[4*j+q]=A.array[4*i+q];a.iB.array[4*j+q]=B.array[4*i+q]}});a.iA.needsUpdate=a.iB.needsUpdate=true;m.geometry.instanceCount=L.length;m.visible=L.length>0}}
// far cells drop the faces that would be thinner than about two pixels; kerbs and shop signs end where they are a few pixels high
const land=[];
function lodStep(cam){if(lodQ===quality&&lodP.distanceToSquared(cam)<1)return;lodP.copy(cam);lodQ=quality;const q=Q();for(const l of land){const e=Math.hypot(Math.max(l.x-cam.x,0,cam.x-l.x-l.w),Math.max(l.z-cam.z,0,cam.z-l.z-l.w)),i=e<2700?0:e<7000?1:2;l.g.setDrawRange(l.lv[i][1],l.lv[i][2])}
  for(const[k,g]of chunks){const[a,b]=k.split(',').map(Number),up=Math.max(0,cam.y-H((a+.5)*CH,(b+.5)*CH)-12),e=Math.hypot(Math.max(a*CH-cam.x,0,cam.x-(a+1)*CH),Math.max(b*CH-cam.z,0,cam.z-(b+1)*CH),up);if(g.userData.kerb)g.userData.kerb.visible=e<q.kerb;if(g.userData.sm)g.userData.sm.visible=e<q.sign;if(g.userData.walk)g.userData.walk.visible=e<q.walk;for(const m of g.userData.forest?.children||[])if(!m.geometry.attributes.aBox)m.visible=e<q.walk*.7; // hedges
    
    for(const d of g.userData.det||[])if(d.m?.geometry?.userData.lod){const t=Math.hypot(Math.max(d.x0-cam.x,0,cam.x-d.x1),Math.max(d.z0-cam.z,0,cam.z-d.z1),up),G=d.m.geometry;G.setDrawRange(0,lodAt(G,t<25?0:t*q.k));/* nothing is dropped within 25 m, on phones too */d.m.children[0]?.geometry.setDrawRange(0,lodAt(G,q.sh,'shLod'))}}}
export function mergeGeo(list){let nv=0,ni=0;for(const g of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}const names=Object.keys(list[0].attributes),o=new T.BufferGeometry(),ix=new Uint32Array(ni);
  for(const n of names){const s=list[0].attributes[n].itemSize,a=new Float32Array(nv*s);let k=0;for(const g of list){a.set(g.attributes[n].array,k);k+=g.attributes[n].array.length}o.setAttribute(n,new T.BufferAttribute(a,s))}
  let k=0,b=0;for(const g of list){const c=g.attributes.position.count;if(g.index)for(const i of g.index.array)ix[k++]=i+b;else for(let i=0;i<c;i++)ix[k++]=i+b;b+=c}o.setIndex(new T.BufferAttribute(ix,1));return o}
export async function init(sc){scene=sc;group=new T.Group();group.name='town';scene.add(group);tilesHave=new Set((await fetch('data/tiles.json').then(r=>r.json())).map(t=>t.join()));
  groundCv=document.createElement('canvas');groundCv.width=groundCv.height=GS;gctx=groundCv.getContext('2d',{willReadFrequently:true});const gt=U.ground.value=new T.CanvasTexture(groundCv);gt.colorSpace=T.SRGBColorSpace;gt.premultiplyAlpha=false;gt.anisotropy=4;gt.flipY=true;gt.userData.fits=1;
  // everything is fetched side by side; the hills are optional, the city runs without them
  const files=Promise.all([loadTrees(),loadStreet(),import('./karst.js').catch(e=>(console.warn('no karst hills:',e.message),null)),Gr.loadGround(128,'g0'),loadSurfaces(),loadReal(plain),loadClear()]);files.catch(()=>{});
  // a light device puts up the landmarks at the start while those files are still coming: they need only the land
  if(first){buildLandmarks(scene,H,first);for(let i=0;i<40&&updateLandmarks(first,0,1,LITE?45:120);i++)await new Promise(r=>setTimeout(r,0))}const[tr,st,k]=await files;treeKit=tr;forest=Object.assign(makeForest(scene,tr),{crown:k=>tr.kinds[k]?.radius||0});scene.add(st);streetG=st;
  try{k?.buildKarst(scene,H);karst=k}catch(e){console.warn('no karst hills:',e.message)}M={b:buildingMat(),f:facadeMat(),r:Gr.roadMat(),w:Gr.walkMat(),k:Gr.kerbMat()};
  const tm=Gr.groundMat({ground:U.ground,gc:U.gc}),n=terr.n,P=50,ix=[],lv=[];
  // one index for all pieces of ground: every step, then every second, then every fifth. The coarse ones have a skirt that hides the gap to a finer neighbour
  for(const s of[1,2,5]){const at=ix.length;for(let j=0;j<P;j+=s)for(let i=0;i<P;i+=s){const k=j*(P+1)+i,d=s*(P+1);ix.push(k,k+d,k+s,k+s,k+d,k+d+s)}
    if(s>1)for(let e=0;e<4;e++)for(let i=0;i<P;i+=s){const v=q=>[q,P*(P+1)+q,q*(P+1),q*(P+1)+P][e],a=v(i),b=v(i+s),c=(P+1)**2+e*(P+1)+i,d=c+s;ix.push(a,b,c,b,d,c,a,c,b,b,c,d)}lv.push([s,at,ix.length-at])}const IX=new T.Uint16BufferAttribute(ix,1);
  for(let a=0;a<n-1;a+=P)for(let b=0;b<n-1;b+=P){const g=new T.BufferGeometry(),p=[],no=[];for(let j=0;j<=P;j++)for(let i=0;i<=P;i++){const x=(a+i)*terr.step-terr.r,z=(b+j)*terr.step-terr.r;p.push(x,terr.h[Math.min(n-1,b+j)*n+Math.min(n-1,a+i)],z);const e=40;const v=new T.Vector3(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize();no.push(v.x,v.y,v.z)}
    for(let e=0;e<4;e++)for(let i=0;i<=P;i++){const k=3*[i,P*(P+1)+i,i*(P+1),i*(P+1)+P][e];p.push(p[k],p[k+1]-180,p[k+2]);no.push(no[k],no[k+1],no[k+2])}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(IX);const m=new T.Mesh(g,tm);m.receiveShadow=true;m.renderOrder=7;/* front to back: buildings, road (5), pavement (6), ground (7), so what lies under something is never painted */scene.add(spent(m));land.push({g,lv,x:a*terr.step-terr.r,z:b*terr.step-terr.r,w:P*terr.step})}
  if(!first)buildLandmarks(scene,H)}

const undelta=(a)=>{const o=new Float32Array(a.length);let x=0,z=0;for(let i=0;i<a.length;i+=2){x+=a[i];z+=a[i+1];o[i]=x/10;o[i+1]=z/10}return o};
const vkey=(x,z)=>Math.round(x*2)*100003+Math.round(z*2);
export const graph=new Map(); // vertex -> [[road,index],...]
// Chains and makers from the map data become a plain word for their trade, and phone numbers go, because the game may be sold.
// First match wins. shortcut: a word list, so new chains in newer map data must be added
const BRANDS=[[/\b(7[- ]?eleven|7-11|family ?mart|\d* ?speedmart|my ?news|kk (super)?mart|circle k|cu)\b/,'KEDAI SERBANEKA'],[/\b(shell|petronas|petron|caltex|bhp(etrol)?|esso)\b/,'STESEN MINYAK'],
  [/maybank|\b(cimb|rhb|ambank|affin|bsn|ocbc|uob|hsbc|citibank|agro ?bank|eon bank)\b|(public|hong leong|alliance|standard chartered|united overseas|al rajhi|kuwait|kenanga\w*) .*bank|hong leong (m|islamic)|bank (islam|rakyat|muamalat|simpanan|negara|pertanian|pembangunan|kerjasama)/,'BANK'],
  [/western union|\b(aia|axa|allianz|prudential|great eastern|etiqa|zurich|tokio marine|manulife|aeon credit|ria money|merchantrade|public mutual|cimb-principal)\b/,'KHIDMAT KEWANGAN'],
  [/pizza hut|domino'?s|us pizza/,'RESTORAN PIZZA'],[/kfc|\b(marry ?brown|texas chicken|kenny rogers|nando'?s|chicken rice shop|4fingers|kyochon|popeyes)\b/,'RESTORAN AYAM'],[/mcdonald|burger king|\ba&w\b|\bsubway\b|carl's jr|\bwendy's/,'MAKANAN SEGERA'],
  [/mcdonald|mccaf|starbucks|\bzus\b|old ?town (white )?coffee|coffee bean|gigi coffee|bask bear|luckin|papparich|secret recipe|dome cafe|\bkenangan\b|\boriental kopi/,'KAFE'],[/tealive|chatime|mixue|gong ?cha|daboba|tiger sugar|coolblog|llao ?llao|baskin|inside scoop|dairy queen|boost juice|\bkoi the|sharetea|xing fu tang|each a cup/,'MINUMAN & AISKRIM'],
  [/dunkin|big apple (donut|gunung)|krispy|auntie anne|rotiboy|breadtalk|gardenia/,'KEDAI ROTI'],[/empire sushi|sushi (king|mentai|zanmai)|haidilao|seoul garden|manhattan fish|absolute thai|sukiya|kuhot|\btai thong/,'RESTORAN'],
  [/watsons?\b|guardian( |$)(?!angel)|big pharmacy|caring pharm|\balpro|eu yan sang|\baa pharmacy|be pharmacy|wellings/,'FARMASI'],[/focus point|owndays|\bmog\b/,'KEDAI CERMIN MATA'],
  [/\b(aeon|jusco|tesco|lotus'?s|giant (hypermarket|superstore|malaysia|tambun|foodcourt|kota)|mydin|econsave|the store|parkson|jaya grocer|billion|nsk|village grocer)\b/,'PASAR RAYA'],
  [/mr\.? ?d\.?i\.?y|\bdiy\b/,'KEDAI PERKAKAS'],[/eco[- ]?shop|daiso|\bkaison\b/,'KEDAI SERBAGUNA'],[/senheng|\bsenq\b|harvey norman|\bcourts (ipoh|mammoth|mega|mutiara)|^courts$|coway|cuckoo|sk magic|puricare|panasonic|\b(lg (electronics|brandshop|subscribe)|sony|sharp|haier|midea|daikin|acson|toshiba|hitachi|philips|samsung)\b/,'KEDAI ELEKTRIK'],
  [/huawei|\b(oppo|vivo|realme|xiaomi|celcom(digi)?|digi|maxis|u ?mobile|unifi|hotlink|yes 4g|vivomobileint|apple (store|idevice)|honor|telekom malaysia|tm ?point|switch)\b/,'TELEFON BIMBIT'],[/\b(asus|acer|lenovo|dell|canon|epson)\b/,'KEDAI KOMPUTER'],
  [/\b(toyota|honda|nissan|proton|perodua|mazda|bmw|mercedes|volkswagen|hyundai|kia (motors|ipoh|service)|mitsubishi|isuzu|ford|volvo|byd|chery|lexus|subaru|peugeot|renault|audi|porsche|hino|jaecoo|omoda|gwm|mini cooper|autoria|fuso|geely|zeekr|tesla|wuling|bmw|scania|haval|citroen)\b/,'KEDAI KERETA'],[/\b(yamaha|suzuki|kawasaki|modenas|ducati|triumph|harley|vespa|sym|benelli|motoexpert)\b/,'KEDAI MOTOSIKAL'],
  [/michelin|bridgestone|goodyear|continental tyre|dunlop|pirelli|hankook|yokohama|\btoyo ti|castrol/,'KEDAI TAYAR'],[/nippon paint|dulux|jotun|\bkansai/,'KEDAI CAT'],[/^bata\b|\b(nike|adidas|puma|skechers|uniqlo|h&m|padini|al-ikhsan|poney|cotton on|brands outlet|voir|bonia|levi'?s|crocs|sports direct|jd sports|decathlon|fly flot|torpedo)\b/,'KEDAI KASUT & PAKAIAN'],
  [/\bpoh kong|\btomei\b|habib(@| jewel)|pandora|wah chan/,'KEDAI EMAS'],[/\b(dhl|fedex|j&t|ninja ?van|pos ?laju|city-?link|gd ?ex|shopee\w*|lazada|flash express|collectco|pos malaysia|spx)\b/,'POS & KURIER'],[/sports ?toto|\bmagnum ?4d|^magnum$|da ?ma ?cai/,'KEDAI NOMBOR EKOR'],
  [/golden screen|\b(gsc|tgv|mbo|lfs)\b/,'PAWAGAM'],[/\b(marriott|ibis|hilton|hyatt|oyo|sheraton|novotel|best western)\b/,'HOTEL'],[/\bkumon\b/,'PUSAT TUISYEN'],[/anytime fitness|celebrity fitness/,'GIMNASIUM'],[/clean ?pro|dobi queen/,'DOBI LAYAN DIRI'],[/popular book|\bmph\b/,'KEDAI BUKU'],[/\btnb\b|tenaga nasional|\b(wisma tm|tm (node|ipoh|pasir|data))\b/,'PEJABAT'],[/\bbosch\b|makita|\bstihl\b/,'KEDAI PERKAKAS'],[/heineken|carlsberg|\btiger beer/,'PEJABAT'],[/clinique|sephora|\bsasa\b|body shop/,'KEDAI KOSMETIK']];
export const plain=n=>{if(!n)return n;const t=n.toLowerCase().replace(/’/g,"'");if(!/masjid|surau|temple|church|basketball|sekolah|^taman |^jalan |\bnear\b|behind|hj\.mydin|mydin ali/.test(t))for(const[r,w]of BRANDS)if(r.test(t))return w;return/\d{7}|\d{2,3}[- ]\d{3}/.test(n)?$r(n,'replace',/[\s,:()-]*(?<!\d)\+?6?0\d{1,2}[- ]?\d{3,4}[- ]?\d{3,4}(?!\d)[\s)]*/g,' ').trim():n};
async function loadTile(k){tiles.set(k,null);const j=await fetch(`data/t_${k.replace(',','_')}.json`).then(r=>r.json()).catch(()=>null);if(!j){tiles.delete(k);return}
  const[tu,tv]=k.split(',').map(Number),t={b:[],r:[],a:j.a.map(a=>({k:a[0],p:undelta(a[1])})),p:j.p.map(p=>({x:p[0]/10,z:p[1]/10,n:plain(p[2]),c:p[3]})),ch:new Map()};
  const cell=(x,z)=>{const q=Math.floor(x/CH)+','+Math.floor(z/CH);let c=t.ch.get(q);if(!c)t.ch.set(q,c={b:[],r:[],p:[],f:[]});return c};
  const lms=lmNear((tu+.5)*TILE,(tv+.5)*TILE,TILE),nap=()=>new Promise(r=>setTimeout(r));let t0=performance.now(); // a few ms at a time: a whole map tile in one go stops a phone for a third of a second
  for(const b of j.b){if(performance.now()-t0>7){await nap();t0=performance.now()}const p=undelta(b[4]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,A=0;const n=p.length/2;for(let i=0;i<n;i++){const x=p[2*i],z=p[2*i+1],q=(i+1)%n;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);A+=x*p[2*q+1]-p[2*q]*z}
    const o={k:b[0],fl:b[1],h:b[2]/10,n:plain(b[3]),p,pl:(b[5]||[]).map(q=>[plain(q[0]),...q.slice(1)]),x0,x1,z0,z1,A:Math.abs(A/2),cx:(x0+x1)/2,cz:(z0+z1)/2};if(A<0){const r=new Float32Array(p.length);for(let i=0;i<n;i++){r[2*i]=p[2*(n-1-i)];r[2*i+1]=p[2*(n-1-i)+1]}o.p=r}applyReal(o);
    if(covers(o.cx,o.cz,lms)||o.R?.skip)continue;for(const o1 of bodies(o)){const o=o1;o.seed=hash(o.cx,o.cz);t.b.push(o);cell(o.cx,o.cz).b.push(o);if(o.R?.up){const w=towerOf(o);t.b.push(w);cell(w.cx,w.cz).b.push(w)}}}
  for(const r of streets(j.r,k)){if(performance.now()-t0>7){await nap();t0=performance.now()}const p=undelta(r[3]);if(r[1]&2)continue;const o={c:r[0],f:r[1],n:r[2],p,w:HW[r[0]]*((r[1]&4)&&r[0]<5?.86:1)};t.r.push(o);if(r[0]<17)for(let i=0;i<p.length;i+=2){const q=vkey(p[i],p[i+1]);let l=graph.get(q);if(!l)graph.set(q,l=[]);l.push([o,i/2])}
    let last='',cur;for(let i=0;i<p.length/2-1;i++){const c=Math.floor((p[2*i]+p[2*i+2])/2/CH)+','+Math.floor((p[2*i+1]+p[2*i+3])/2/CH);if(c!=last){const[a,b]=c.split(',');cur=cell(a*CH+1,b*CH+1);cur.r.push([o,i,i+1]);last=c}else cur.r[cur.r.length-1][2]=i+1}}
  for(const p of t.p)cell(p.x,p.z).p.push(p);tiles.set(k,t);stamp++;dirtyGround=true}
let dirtyGround=true,gcx=1e9,gcz=1e9;
const AC=['#5b6a4e','#6f8c43','#5f9a52','#7d8f58','#33521f','#5c7a35','#a09a8a','#8f8c86'];
function* paintGround(x,z){let nq=0;gcx=Math.round(x/200)*200;gcz=Math.round(z/200)*200;const c=gctx,S=GS/GM;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.fillStyle='#6d7a48';c.fillRect(0,0,GS,GS);c.setTransform(S,0,0,S,GS/2-gcx*S,GS/2-gcz*S);c.lineJoin='round';
  const poly=p=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()},V=[...tiles.values()].filter(Boolean),R=GM/2+100;
  c.fillStyle='#77736a';c.beginPath();c.ellipse(1000,120,820,640,0,0,7);c.fill();
  for(const t of V)for(const a of t.a)if(a.k){c.fillStyle=AC[a.k];poly(a.p);c.fill();if(++nq%60==0)yield}
  c.fillStyle='#85817a';c.strokeStyle='#85817a';for(const t of V)for(const b of t.b)if(Math.abs(b.cx-gcx)<R&&Math.abs(b.cz-gcz)<R){c.lineWidth=b.k==4||b.k==5||b.k==6?14:b.k==0||b.k==1?4:7;poly(b.p);c.stroke();c.fill();if(++nq%150==0)yield}
  for(const[x,z,L]of paved())if(Math.abs(x-gcx)<R+200&&Math.abs(z-gcz)<R+200)for(const p of L){c.lineWidth=16;poly(p);c.stroke();c.fill()}
  // old town is paved from the road to the shopfronts
  c.lineCap='round';for(const t of V)for(const r of t.r)if(r.c<11&&oldTown(r.p[0],r.p[1])){c.lineWidth=r.w*2+13;c.beginPath();c.moveTo(r.p[0],r.p[1]);for(let i=2;i<r.p.length;i+=2)c.lineTo(r.p[i],r.p[i+1]);c.stroke();if(++nq%100==0)yield}
  for(const t of V)for(const r of t.r)if(r.c<17&&Math.abs(r.p[0]-gcx)<R+500&&Math.abs(r.p[1]-gcz)<R+500){c.strokeStyle=r.c==13?'#7a6a50':'#4a4a4b';c.lineWidth=r.w*2;c.beginPath();c.moveTo(r.p[0],r.p[1]);for(let i=2;i<r.p.length;i+=2)c.lineTo(r.p[i],r.p[i+1]);c.stroke();if(++nq%100==0)yield}
  c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.5)';for(const t of V)for(const a of t.a)if(!a.k){poly(a.p);c.fill()}
  c.globalCompositeOperation='source-over';U.gc.value.set(gcx,gcz,GM);U.ground.value.needsUpdate=true}
export const mapTiles=()=>tiles;
// the squares of the map on the way to a far goal: asks for those that are not here yet and says how many are still missing
export function reach(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/500)||1,S=new Set();for(let i=0;i<=n;i++)for(const a of[-600,600])for(const b of[-600,600]){const k=Math.floor((x0+(x1-x0)*i/n+a)/TILE)+','+Math.floor((z0+(z1-z0)*i/n+b)/TILE);if(tilesHave.has(k)&&!tiles.get(k))S.add(k)}for(const k of S)if(!tiles.has(k))loadTile(k);return S.size}

// ------- geometry builders -------
class Buf{constructor(){this.p=[];this.n=[];this.a=[];this.b=[];this.c=[];this.i=[]}
  quad(A,B,C,D2,n,fa,s,c=[1,1,1]){const{p,n:N,b,c:K}=this,k=p.length/3,[x,y,z]=n,[e,f,g,h]=s,[r,q,t]=c;p.push(A[0],A[1],A[2],B[0],B[1],B[2],C[0],C[1],C[2],D2[0],D2[1],D2[2]);N.push(x,y,z,x,y,z,x,y,z,x,y,z);b.push(e,f,g,h,e,f,g,h,e,f,g,h,e,f,g,h);K.push(r,q,t,r,q,t,r,q,t,r,q,t);for(let i=0;i<16;i++)this.a.push(fa[i]);this.i.push(k,k+1,k+2,k,k+2,k+3)}
  box(x,y,z,w,h,d,ang,c,st=11){const cs=Math.cos(ang),sn=Math.sin(ang),P=(a,b,e)=>[x+a*cs-e*sn,y+b,z+a*sn+e*cs],s=[st,.5,3,0],f=[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1];w/=2;d/=2;
    this.quad(P(-w,0,d),P(w,0,d),P(w,h,d),P(-w,h,d),[-sn,0,cs],f,s,c);this.quad(P(w,0,-d),P(-w,0,-d),P(-w,h,-d),P(w,h,-d),[sn,0,-cs],f,s,c);this.quad(P(w,0,d),P(w,0,-d),P(w,h,-d),P(w,h,d),[cs,0,sn],f,s,c);this.quad(P(-w,0,-d),P(-w,0,d),P(-w,h,d),P(-w,h,-d),[-cs,0,-sn],f,s,c);this.quad(P(-w,h,d),P(w,h,d),P(w,h,-d),P(-w,h,-d),[0,1,0],f,s,c);this.quad(P(-w,0,-d),P(w,0,-d),P(w,0,d),P(-w,0,d),[0,-1,0],f,s,c)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('aF',new T.Float32BufferAttribute(this.a,4));g.setAttribute('aS',new T.Float32BufferAttribute(this.b,4));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(new T.Uint32BufferAttribute(this.i,1));return g}}
export {Buf};
const oldTown=(x,z)=>x>330&&x<1750&&z>-520&&z<760;
function shape(b){if(b.st!==undefined)return;if(b.on){shape(b.on);b.up=b.on.H}const c=b.k,cen=oldTown(b.cx,b.cz),s=b.seed,pl=b.pl.length;let st,fl=b.fl;
  if(c==4||(!c&&b.A>1500&&!cen)){st=5;b.H=b.h||6+s*4}
  else if(c==7||c==11)st=7;else if(c==8)st=6;else if(c==9)st=3;else if(c==10)st=4;
  else if(cen&&b.A<2600&&!(fl>4))st=0;
  else if(c==5||c==6||pl>1&&b.A>260)st=b.A>1300||fl>4?4:0;else if(pl&&b.A>120)st=b.A>1300?4:0;else st=c==2?1:c==1||c==3||b.A<420?1:b.A>900?3:2;
  if(b.A<22&&!pl)st=9;if(b.R?.st>=0)st=b.R.st;if((st==1||st==2)&&!b.R){const p=b.p,n=p.length/2;let m=1;for(let i=0;i<n;i++){const j=(i+1)%n;m=Math.max(m,Math.hypot(p[2*j]-p[2*i],p[2*j+1]-p[2*i+1]))}const h=b.hs=houseOf(b,m);st=h.U>1?2:1;fl=h.nf;b.rz=h.up}
  b.st=st;b.fh=b.hs?[3.1,3.05,3.1,2.9,2.9,3.6,3.3,3.1,2.75][b.hs.look]:[3.7,3.1,3.1,3,3.7,6,4.4,3.5,3,3][st];
  if(!fl)fl=st==0?(cen?(s<.75?2:3):(s<.5?2:3)):st==1?(c==2||s<.5?2:1):st==2?2:st==3?(b.A>1600?5+(s*9|0):4+(s*2|0)):st==4?(b.A>5000?4:3+(s*3|0)):st==6?1:st==7?(b.A>700?3:2):1;
  b.H=b.h||(st==5?b.H||7:st==9?2.6:fl*b.fh+(st==0?.7:.25));b.nf=fl;if(b.R)fitReal(b)}
const segD=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v+1e-9)));return Math.hypot(x-a-u*t,z-b-v*t)};
function nearRoad(roads,x,z,max){let m=max;for(const[r,i0,i1]of roads){if(r.c>12&&r.c!=16)continue;for(let i=i0;i<i1;i++){const p=r.p;if(Math.abs(p[2*i]-x)>200)continue;const d=segD(x,z,p[2*i],p[2*i+1],p[2*i+2],p[2*i+3])-r.w;if(d<m)m=d}}return m}
function building(B,b,roads){shape(b);const p=b.p,n=p.length/2;let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const h=H(p[2*i],p[2*i+1]);lo=Math.min(lo,h);hi=Math.max(hi,h)}if(b.R?.open)return canopy(B,b,hi+.02,T.ShapeUtils.triangulateShape);const y0=hi+.02+(b.up||0)+(b.rz||0),top=y0+b.H,st=b.st==9?5:b.st==2?2:b.st;if(!b.E){b.y=y0;b.top=top}
  const fr=[];let best=-1,bd=1e9;
  for(let i=0;i<n;i++){const q=(i+1)%n,a=p[2*i],c=p[2*i+1],d=p[2*q],e=p[2*q+1],L=Math.hypot(d-a,e-c);let f=0;if(L>2.2){const nx=(e-c)/L,nz=-(d-a)/L,m=nearRoad(roads,(a+d)/2+nx*2.5,(c+e)/2+nz*2.5,30);f=m<11?1:0;const sc=m-Math.min(L,12)*.6;if(m<30&&sc<bd){bd=sc;best=i}}fr.push(f)}
  if(best<0){let m=0;for(let i=0;i<n;i++){const q=(i+1)%n,L=Math.hypot(p[2*q]-p[2*i],p[2*q+1]-p[2*i+1]);if(L>m){m=L;best=i}}}fr[best]=1;if(!b.E)b.front=best;let fN;if(st){const i=best,q=(i+1)%n,L=Math.hypot(p[2*q]-p[2*i],p[2*q+1]-p[2*i+1])||1;fN={nx:(p[2*q+1]-p[2*i+1])/L,nz:-(p[2*q]-p[2*i])/L}}
  for(let i=0;i<n;i++){const q=(i+1)%n,a=p[2*i],c=p[2*i+1],d=p[2*q],e=p[2*q+1],L=Math.hypot(d-a,e-c);if(L<.05)continue;const nx=(e-c)/L,nz=-(d-a)/L,dn=b.rz?-.25:lo-y0-.6,s=[st,b.hs?b.hs.u[0].seed:b.seed,b.fh,st?flags(st,i,fr[i],nx,nz,fN,L)+lookBits(b.hs?.u[0]):fr[i]];
    B.quad([d,y0+dn,e],[a,y0+dn,c],[a,top,c],[d,top,e],[nx,0,nz],[L,dn,L,b.H,0,dn,L,b.H,0,b.H,L,b.H,L,b.H,L,b.H],s,b.R?.cc||b.hs?.u[0].cc);
}
  roof(B,b,y0,top,false)}
// ------- near buildings: footprint clear of the carriageway, five-foot way line, wall list -------
// Segments of the loaded streets in 32 m cells, so distance queries stay cheap.
function segGrid(roads){const G=new Map();for(const[r,i0,i1]of roads){if(r.c>12&&r.c!=16)continue;const p=r.p;for(let i=i0;i<i1;i++){const s=[p[2*i],p[2*i+1],p[2*i+2],p[2*i+3],r];const a1=Math.floor((Math.max(s[0],s[2])+30)/32),b1=Math.floor((Math.max(s[1],s[3])+30)/32);for(let a=Math.floor((Math.min(s[0],s[2])-30)/32);a<=a1;a++)for(let b=Math.floor((Math.min(s[1],s[3])-30)/32);b<=b1;b++){const k=a*8192+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(s)}}}
  return(x,z,max=30,ok)=>{let m=max;for(const s of G.get(Math.floor(x/32)*8192+Math.floor(z/32))||[]){if(ok&&!ok(s[4]))continue;const d=segD(x,z,s[0],s[1],s[2],s[3])-s[4].w;if(d<m)m=d}return m}}
const isMain=r=>r.c<7||r.c==8||r.c==9||r.c==10||r.c==16,isLane=r=>r.c<10||r.c==16;
// moves every edge i of a clockwise footprint inwards by d[i]; null when the result folds over
function inset(p,d){const n=p.length/2,A=[],E=[],J=[],t=[];for(let i=0;i<n;i++){const q=(i+1)%n,x=p[2*q]-p[2*i],z=p[2*q+1]-p[2*i+1],l=Math.hypot(x,z);t.push([x/l,z/l,l])}
  for(let i=0;i<n;i++){const j=(i+n-1)%n,a=t[j],b=t[i],X=p[2*i],Z=p[2*i+1],P=[X-a[1]*d[j],Z+a[0]*d[j]],Q=[X-b[1]*d[i],Z+b[0]*d[i]],c=a[0]*b[1]-a[1]*b[0];if(Math.abs(c)<.3){if(Math.abs(d[i]-d[j])<.3){E[j]=A[i]=[(P[0]+Q[0])/2,(P[1]+Q[1])/2]}else{E[j]=P;A[i]=Q;J.push([...P,...Q])}}else{const s=((Q[0]-P[0])*b[1]-(Q[1]-P[1])*b[0])/c;E[j]=A[i]=[P[0]+a[0]*s,P[1]+a[1]*s]}}
  const o=[];let S=0;for(let i=0;i<n;i++){if((E[i][0]-A[i][0])*t[i][0]+(E[i][1]-A[i][1])*t[i][1]<Math.min(.2,t[i][2]*.5))return null;o.push(...A[i]);if(E[i]!==A[(i+1)%n])o.push(...E[i])}for(let i=0,m=o.length/2;i<m;i++){const q=(i+1)%m;S+=o[2*i]*o[2*q+1]-o[2*q]*o[2*i+1]}
  return S/2>b0(p)*.45?{A,E,J,poly:Float32Array.from(o)}:null}
const b0=p=>{let S=0;for(let i=0,m=p.length/2;i<m;i++){const q=(i+1)%m;S+=p[2*i]*p[2*q+1]-p[2*q]*p[2*i+1]}return S/2};
const bbox=b=>{b.x0=b.z0=1e9;b.x1=b.z1=-1e9;for(let i=0;i<b.p.length;i+=2){b.x0=Math.min(b.x0,b.p[i]);b.x1=Math.max(b.x1,b.p[i]);b.z0=Math.min(b.z0,b.p[i+1]);b.z1=Math.max(b.z1,b.p[i+1])}};
// clear ground before every home of a row (b.yu, metres of yard), before the whole front (b.gap, b.yd), and strips of garden beside the end homes on a street corner (b.sy = [at the start of the front, at its end]). 1.1 m before the lane stay free
function yards(b,e,near){const U=b.hs?.U>1?Math.max(1,homeBays(b.st,e.L)>>1):1,D=[],ok=e.L>4.4&&e.L<(b.hs?.U>1?150:60),lane=(u,w,m)=>near(e.x+u*e.nz+w*e.nx,e.z-u*e.nx+w*e.nz,m,isLane);let all=7;
  for(let k=0;k<U;k++){let m=7;const a=k/U*e.L,l=e.L/U,n=Math.max(2,Math.ceil(l/2));for(let i=0;i<=n;i++)m=Math.min(m,lane(a+l*i/n,0,7));all=Math.min(all,m);m=Math.min(5.6,m-1.1);D.push(ok&&m>1.7?m:0)}
  b.gap=all;{const m=Math.min(5.6,all-1.1);if(m>3.2&&ok)b.yd=m}
  // neighbours of a row fence on one line: a run of nearly the same depths takes the smallest
  for(let i=0;i<U;){let j=i,lo=D[i],hi=D[i];while(j+1<U&&D[j+1]&&lo&&Math.max(hi,D[j+1])-Math.min(lo,D[j+1])<1){j++;lo=Math.min(lo,D[j]);hi=Math.max(hi,D[j])}for(let k=i;k<=j;k++)D[k]=lo;i=j+1}b.yu=D;
  // link houses that stand right on the street have their car porch under the upper floor
  if(b.hs&&!b.hs.small&&ok&&all>.2)for(let k=0;k<U;k++){const u=b.hs.u[k];if(u&&!D[k]&&b.nf>1&&!b.rz&&!u.wood&&(u.lk<3||u.lk==6||u.lk==7)&&(U>1||b.st==1))u.ip=1}
  b.sy=[0,0];if(!b.hs||b.hs.small||!ok)return;const n=b.E.length,f=b.E.indexOf(e);[[(f+1)%n,0,-1,D[0]],[(f+n-1)%n,e.L,1,D[U-1]]].forEach(([i,u0,s,d],j)=>{const q=b.E[i];if(!q.f||q.L<4||Math.abs(q.nx*e.nx+q.nz*e.nz)>.2||s*(q.nx*e.nz-q.nz*e.nx)<.9)return;let m=2.4+b.seed;for(let w=-q.L;w<=d+.1;w+=1.5)m=Math.min(m,lane(u0,w,6)-1.1);m=Math.min(m,lane(u0,d,6)-1.1);for(let t=0;t<3&&m>.8&&lane(u0+s*m,d,6)<1.05;t++)m-=.5;if(m>.8&&lane(u0+s*m,d,6)>=1)b.sy[j]=m})}
function prep(b,near){if(b.E)return;shape(b);{const o=[];for(let i=0,p=b.p,n=p.length/2;i<n;i++){const q=(i+1)%n;if(Math.hypot(p[2*q]-p[2*i],p[2*q+1]-p[2*i+1])>.08)o.push(p[2*i],p[2*i+1])}if(o.length>5)b.p=Float32Array.from(o)}
  let p=b.p;const n=p.length/2,edge=i=>{const q=(i+1)%n,a=p[2*i],c=p[2*i+1],d=p[2*q],e=p[2*q+1],L=Math.hypot(d-a,e-c)||1e-6;return{a,c,x:d,z:e,L,nx:(e-c)/L,nz:-(d-a)/L}};
  // Mapped walls often stand on the drawn carriageway. Pull those walls back so 0.55 m stays clear (at most 1.6 m).
  {const d=[];let any=false;for(let i=0;i<n;i++){const e=edge(i);let s=0;if(e.L>2.2)for(const t of[.08,.5,.92]){const x=e.a+(e.x-e.a)*t,z=e.c+(e.z-e.c)*t,m=near(x,z,4,isLane);if(m<.55&&m>-1.4&&near(x+e.nx*.5,z+e.nz*.5,4,isLane)<m)s=Math.max(s,.55-m)}s=Math.min(1.6,s);if(s>.03)any=true;d.push(s)}const r=any&&inset(p,d);if(r&&!r.J.length)b.p=p=r.poly;else if(r&&r.poly.length)b.p=p=r.poly}
  const m2=p.length/2,E=[];let lo=1e9,hi=-1e9,best=-1,bd=1e9;for(let i=0;i<m2;i++){const h=H(p[2*i],p[2*i+1]);lo=Math.min(lo,h);hi=Math.max(hi,h);const q=(i+1)%m2,a=p[2*i],c=p[2*i+1],x=p[2*q],z=p[2*q+1],L=Math.hypot(x-a,z-c)||1e-6,e={a,c,x,z,L,nx:(z-c)/L,nz:-(x-a)/L,f:0,D:0,il:0,ir:L,m:30};E.push(e);
    if(L>2.2){const X=(a+x)/2+e.nx*2.5,Z=(c+z)/2+e.nz*2.5,m=near(X,Z);e.m=near(X,Z,30,isMain);e.f=m<11?1:0;const sc=Math.min(e.m,m+5)-Math.min(L,12)*.6;if(Math.min(e.m,m)<30&&sc<bd){bd=sc;best=i}}}
  if(best<0){let m=0;E.forEach((e,i)=>{if(e.L>m){m=e.L;best=i}})}E[best].f=1;b.front=best;b.y=hi+.02+(b.up||0)+(b.rz||0);b.top=b.y+b.H;b.lo=lo-b.y-.6;b.E=E;b.yd=0;if(b.st==1||b.st==2){const e=E[best];yards(b,e,near)}if(b.st<4&&b.st)for(const e of E)if(e.L>2.2){e.cl=3;for(let k=0,n=Math.ceil(e.L/2.5);k<=n;k++)e.cl=Math.min(e.cl,near(e.x+k/n*e.L*e.nz,e.z-k/n*e.L*e.nx,3,isLane))}/* clear ground beside every wall */b.J=[];b.in=null;b.cols=[];bbox(b);
  if(b.st==0){for(let i=0;i<m2;i++){const e=E[i];if(e.L>=3.2&&(i==best||e.m<6&&e.L>=4))e.f=2}const only=()=>E.forEach((e,i)=>{if(i!=best&&e.f==2)e.f=1});
    let r=null,D=0;for(const[w,o]of[[2.1,0],[2.1,1],[1.6,1]]){if(o)only();r=E[best].f==2&&b.H>=3.6?inset(p,E.map(e=>e.f==2?w:0)):null;if(r){D=w;break}}
    if(r){b.in=r.poly;b.J=r.J;E.forEach((e,i)=>{const pr=q=>-((q[0]-e.x)*(e.x-e.a)+(q[1]-e.z)*(e.z-e.c))/e.L;e.il=pr(r.E[i]);e.ir=pr(r.A[i])})}
    for(const e of E)if(e.f==2){e.D=r?D:.3;if(r){const nb=bays(e.L);for(let k=0;k<=nb;k++){const u=Math.min(e.L-.21,Math.max(.21,k*e.L/nb));b.cols.push([e.x+u*e.nz-.21*e.nx,e.z-u*e.nx-.21*e.nz,.23])}}
      // clear depth behind the front, for the shop rooms
      const X=e.x+e.L/2*e.nz,Z=e.z-e.L/2*e.nx;e.depth=99;for(const o of E){if(o===e)continue;const den=-e.nx*o.nx-e.nz*o.nz;if(den<=.05)continue;const t=((o.x-X)*o.nx+(o.z-Z)*o.nz)/den;if(t>.1)e.depth=Math.min(e.depth,t)}}}}
// the walls of a home: one piece for every unit of a row, so that each family has its own paint and windows. A house on posts ends above the ground, with the dark under the floor set back
function homeWall(B,b,e,w){const y=b.y,h=b.H,L=e.L,l=b.rz?-.25:b.lo,n=homeBays(b.st,L),bw=L/n,P=(u,v,q)=>[e.x+u*e.nz+q*e.nx,y+v,e.z-u*e.nx+q*e.nz],N=[e.nx,0,e.nz],st=n>2&&(w%4==1||w%4==2)&&b.hs.U>1?2:n;
  for(let k=0;k<n;k+=st){const a=k*bw,q=Math.min(L,(k+st)*bw),U=homeUnit(b,e,(a+q)/2);B.quad(P(a,l,0),P(q,l,0),P(q,h,0),P(a,h,0),N,[L-a,l,L,h,L-q,l,L,h,L-q,h,L,h,L-a,h,L,h],[b.st,U.seed,b.fh,w+lookBits(U,e===b.E[b.front])],U.cc)}
  if(b.rz&&L>1.4)B.quad(P(.5,b.lo,-.6),P(L-.5,b.lo,-.6),P(L-.5,-.25,-.6),P(.5,-.25,-.6),N,[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],[11,.5,3,0],[.20,.18,.16])}
// light version of a near building, drawn until (and beyond) the detailed walls
function buildingLite(B,b,near,blds){prep(b,near);if(b.R?.g)slots(b,near);if(b.R?.open){canopy(B,b,b.y,T.ShapeUtils.triangulateShape,near);b.ir=[B.i.length,B.i.length];return}const y=b.y,st=b.st==9?5:b.st;let i0=B.i.length;const nb=st?blds.filter(o=>o!==b&&o.x0<b.x1+1&&o.x1>b.x0-1&&o.z0<b.z1+1&&o.z1>b.z0-1):[];nb.forEach(shape);
  if(st){const fN=b.E[b.front],cov1=(e,t)=>{const x=e.x+t*e.L*e.nz+.7*e.nx,z=e.z-t*e.L*e.nx+.7*e.nz;for(const o of nb)if(o!==b.on&&o.H>b.H-2&&x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1&&pip(o.p,x,z))return true;return false};b.E.forEach((e,i)=>{if(e.L<.05)return;const hid=nb.length>0&&cov1(e,.5)&&cov1(e,.12)&&cov1(e,.88),L=e.L,nx=e.nx,nz=e.nz,h=b.H,l=b.lo,k=B.p.length/3,w=e.w=flags(st,i,e.f,nx,nz,fN,L,hid);if(b.hs){homeWall(B,b,e,w);return}B.p.push(e.x,y+l,e.z,e.a,y+l,e.c,e.a,y+h,e.c,e.x,y+h,e.z);B.n.push(nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz);B.a.push(L,l,L,h,0,l,L,h,0,h,L,h,L,h,L,h);for(let j=0;j<4;j++){B.b.push(st,b.seed,b.fh,w);B.c.push(...b.R?.cc||[1,1,1])}B.i.push(k,k+1,k+2,k,k+2,k+3)});i0=B.i.length}
  for(const e of b.E){if(e.L<.05)continue;const s=[st,b.seed,b.fh,e.f?1:0],n=[e.nx,0,e.nz],P=(u,v,w)=>[e.x+u*e.nz+w*e.nx,y+v,e.z-u*e.nx+w*e.nz],L=e.L,W=(a,q,c,d,w,cc=b.R?.cc)=>B.quad(P(a,c,w),P(q,c,w),P(q,d,w),P(a,d,w),n,[L-a,c,L,b.H,L-q,c,L,b.H,L-q,d,L,b.H,L-a,d,L,b.H],s,cc);
    if(b.in){if(b.bl&&e.D){const n=bays(L),i=b.E.indexOf(e);for(let k=0;k<n;k++)W(k*L/n,(k+1)*L/n,CEIL,b.H,0,look(b,i,n-1-k)?.cc)}else W(0,L,e.D||e.il>.05||e.ir<L-.05?CEIL:b.lo,b.H,0);if(e.D||e.il>.05||e.ir<L-.05)W(Math.max(0,e.il),Math.min(L,e.ir),b.lo,CEIL,-e.D);
      if(e.D){const an=Math.atan2(e.z-e.c,e.x-e.a);B.quad(P(e.il,CEIL,-e.D),P(e.ir,CEIL,-e.D),P(L,CEIL,0),P(0,CEIL,0),[0,-1,0],[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],[11,.5,3,0],[.42,.40,.36]);const nb=bays(L);for(let k=0;k<=nb;k++){const q=P(Math.min(L-.21,Math.max(.21,k*L/nb)),b.lo,-.21);B.box(q[0],q[1],q[2],.42,CEIL-b.lo,.42,an,[.76,.73,.66])}}}
    else if(!st)W(0,L,b.lo,b.H,0);
    if(e.f&&L>3){const an=Math.atan2(e.z-e.c,e.x-e.a),q=(u,v,w)=>P(L/2+u,v,w);if(b.hs&&(b.st!=1||b.hs.u[0].po>4||b.rz||!(b.yu?.[0]>1.8)))continue;if(b.st==1&&L>4&&e===b.E[b.front]){const w=Math.min(L-.2,6.2),c=wallCol(b);B.box(...q(0,2.85,2),w,.3,4,an,c);const f1=[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],face=(a,d,y0,y1,z)=>B.quad(q(a,y0,z),q(d,y0,z),q(d,y1,z),q(a,y1,z),n,f1,[11,.5,3,0],c);for(const t of[-1,1])face(t*w*.46-.13,t*w*.46+.13,-.5,2.85,3.8);if(b.hs?b.hs.u[0].fe<5:b.yd)face(-L/2,L/2,-.3,1,b.yu?.[0]||b.yd)}else if(b.st==4&&e===b.E[b.front])B.box(...q(0,3.55,.75),L,.18,1.5,an,[.90,.89,.86])}}
  b.ir=[i0,B.i.length];roof(B,b,y,b.top,true)}
// place for the plant box and cooler on a flat roof: the middle, or in a bent building (where the middle can lie outside the walls) the nearest place that is fully on the roof; null = no room
function roofSpot(p,ax,az,u0,u1,v0,v1){const cu=(u0+u1)/2,cv=(v0+v1)/2,on=(u,v)=>{for(const a of[-1.9,.8,3.6])for(const b of[-1.6,0,1.6])if(!pip(p,(u+a)*ax-(v+b)*az,(u+a)*az+(v+b)*ax))return false;return true};if(on(cu,cv))return[cu,cv];
  let best=null,m=1e9;for(let i=1;i<16;i++)for(let j=1;j<12;j++){const u=u0+(u1-u0)*i/16,v=v0+(v1-v0)*j/12,d=Math.hypot(u-cu,v-cv);if(d<m&&on(u,v)){m=d;best=[u,v]}}return best}
const fr=x=>x-Math.floor(x);
// the roof of a row in pieces [from, to, colour, material]: some families had their part laid new. Neighbours with the same roof share a piece
function rowRuns(b,sx,sz,u0,u1,st){const p=b.p,n=p.length/2,i=b.front,j=(i+1)%n,X=p[2*j],Z=p[2*j+1],dx=p[2*i]-X,dz=p[2*i+1]-Z,L=Math.hypot(dx,dz)||1,N=Math.max(1,homeBays(b.st,L)>>1),c=(dx*sx+dz*sz)/L;if(N<2||Math.abs(c)<.9)return[[u0,u1,b.hs.cr,st]];
  const o=[],s0=X*sx+Z*sz;for(let k=0;k<N;k++){const u=b.hs.u[k%b.hs.u.length],m=u.rm?10:u.rcr?8:st,cr=u.rcr||b.hs.cr,l=o[o.length-1],e=s0+(k+1)*L/N*c;if(l&&l[3]==m&&l[2][0]==cr[0])l[1]=e;else o.push([s0+k*L/N*c,e,cr,m])}
  if(c<0)for(const r of o)r.splice(0,2,r[1],r[0]);o.sort((a,b)=>a[0]-b[0]);o[0][0]=u0;o[o.length-1][1]=u1;return o}
function roof(B,b,y0,top,detail){const hs=b.hs,rk=b.R?.roof??hs?.rk,rc=b.R?.rc||hs?.cr||[1,1,1],p=b.p,n=p.length/2,pts=[];for(let i=0;i<n;i++)pts.push(new T.Vector2(p[2*i],p[2*i+1]));let L=0,ax=1,az=0;for(let i=0;i<n;i++){const q=(i+1)%n,l=Math.hypot(p[2*q]-p[2*i],p[2*q+1]-p[2*i+1]);if(l>L){L=l;ax=(p[2*q]-p[2*i])/l;az=(p[2*q+1]-p[2*i+1])/l}}
  const row=detail&&b.st==0;if(row){const e=b.E[b.front];ax=(e.x-e.a)/e.L;az=(e.z-e.c)/e.L}
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<n;i++){const u=p[2*i]*ax+p[2*i+1]*az,v=-p[2*i]*az+p[2*i+1]*ax;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  let W=v1-v0,LL=u1-u0;const fill=b.A/(W*LL),pit=(rk!=null?rk!=1:b.st<=2||b.st==5||b.st==7||b.st==6||b.st==9)&&fill>.8&&W<46;const flat=(st)=>{let tr;try{tr=T.ShapeUtils.triangulateShape(pts,[])}catch{return}const k=B.p.length/3;for(const v of pts){B.p.push(v.x,top,v.y);B.n.push(0,1,0);B.a.push(v.x,v.y,1,1);B.b.push(st,b.seed,3,0);B.c.push(...hs&&rk!=1?[1,1,1]:rc)}for(const[a,c,d]of tr){const X=pts[a],Y=pts[c],Z=pts[d];(Y.x-X.x)*(Z.y-X.y)-(Y.y-X.y)*(Z.x-X.x)<0?B.i.push(k+a,k+c,k+d):B.i.push(k+a,k+d,k+c)}};
  if(!pit){flat(9);if(detail&&b.A>60){for(let i=0;i<n;i++)if(!(b.E[i].f==2)){const q=(i+1)%n,a=p[2*i],c=p[2*i+1],d=p[2*q],e=p[2*q+1],l=Math.hypot(d-a,e-c);if(l>1)B.box((a+d)/2,top,(c+e)/2,l,.8,.18,Math.atan2(e-c,d-a),b.st?wallCol(b)||[.66,.64,.6]:[.66,.64,.6])}if(b.A>120&&b.st!=5&&!hs){const at=roofSpot(p,ax,az,u0,u1,v0,v1);if(at){const[cu,cv]=at;B.box(cu*ax-cv*az,top,cu*az+cv*ax,3.2,2.2,2.6,Math.atan2(az,ax),[.6,.59,.56]);B.box(cu*ax-cv*az+2.6*ax,top+.2,cu*az+cv*ax+2.6*az,1.4,1.7,1.4,Math.atan2(az,ax),[.18,.2,.22])}}}return}
  let sx=ax,sz=az;if(W>LL&&!row){[W,LL]=[LL,W];const t=[u0,u1];u0=v0;u1=v1;v0=-t[1];v1=-t[0];sx=-az;sz=ax}
  const st=(rk!=null?rk==2:b.st==5||b.st==9||b.st==7&&b.seed<.4)?10:8,ov=row?0:hs?hs.ov:b.st==1||b.st==2||b.st==7?.8:.55,nr=row?Math.max(1,Math.round(W/11)):1,rise=W/nr/2*(b.st==5?.22:b.st==9?.25:hs?hs.rise:.5),hip=(hs?hs.hip:(b.st==1||b.st==2)&&b.k!=2)?Math.min(W/2,LL*.45):0,P=(u,v,y)=>[u*sx-v*sz,y,u*sz+v*sx];u0-=ov;u1+=ov;v0-=ov;v1+=ov;const V0=v0,dv=(v1-v0)/nr;for(let g=0;g<nr;g++){v0=V0+g*dv;v1=v0+dv;const vm=(v0+v1)/2,hw=(v1-v0)/2,yr=top+rise,ye=top-(row?-.02:.1)-rise*ov/hw*.5,sl=Math.hypot(hw,rise),ny=hw/sl,nh=(b.rf={sx,sz,u0,u1,v0,v1,ye,yr,hip},rise/sl),s=[st,b.seed,3,0],N=(a,c)=>[a*sx-c*sz,ny,a*sz+c*sx].map((q,i)=>i==1?ny:q*nh);
  if(hs?.U>1&&!hip&&!row)for(const[a,q,c,k]of rowRuns(b,sx,sz,u0,u1,st)){const s=[k,b.seed*.7+.3*fr(a*.37),3,0];B.quad(P(a,v1,ye),P(q,v1,ye),P(q,vm,yr),P(a,vm,yr),N(0,1),[a,0,1,1,q,0,1,1,q,sl,1,1,a,sl,1,1],s,c);B.quad(P(q,v0,ye),P(a,v0,ye),P(a,vm,yr),P(q,vm,yr),N(0,-1),[q,0,1,1,a,0,1,1,a,sl,1,1,q,sl,1,1],s,c)}
  else{B.quad(P(u0,v1,ye),P(u1,v1,ye),P(u1-hip,vm,yr),P(u0+hip,vm,yr),N(0,1),[u0,0,1,1,u1,0,1,1,u1-hip,sl,1,1,u0+hip,sl,1,1],s,rc);B.quad(P(u1,v0,ye),P(u0,v0,ye),P(u0+hip,vm,yr),P(u1-hip,vm,yr),N(0,-1),[u1,0,1,1,u0,0,1,1,u0+hip,sl,1,1,u1-hip,sl,1,1],s,rc)}
  if(hip){B.quad(P(u1,v1,ye),P(u1,v0,ye),P(u1-hip,vm,yr),P(u1-hip,vm,yr),N(1,0),[v1,0,1,1,v0,0,1,1,vm,sl,1,1,vm,sl,1,1],s,rc);B.quad(P(u0,v0,ye),P(u0,v1,ye),P(u0+hip,vm,yr),P(u0+hip,vm,yr),N(-1,0),[v0,0,1,1,v1,0,1,1,vm,sl,1,1,vm,sl,1,1],s,rc)}
  else for(const[u,d]of[[u1-ov,1],[u0+ov,-1]]){const A=P(u,d>0?v1:v0,ye),C=P(u,d>0?v0:v1,ye),R=P(u,vm,yr);B.quad(A,C,R,R,[d*sx,0,d*sz],row?[-hw,0,1,1,hw,0,1,1,0,rise,1,1,0,rise,1,1]:[0,0,1,1,1,0,1,1,1,1,1,1,1,1,1,1],[11,b.seed,3,row?7:0],row?sideCol(b):b.st?wallCol(b):[.72,.68,.6])}}
  flat(9)}
function ribbon(O,r,i0,i1,w,lift,jset,near){const p=r.p;let acc=0;const P=[];for(let i=i0;i<=i1;i++)P.push([p[2*i],p[2*i+1],i]);
  const pts=[];for(let i=0;i<P.length;i++){pts.push([P[i][0],P[i][1],P[i][2]]);if(i<P.length-1){const d=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),n=Math.floor(d/9);for(let k=1;k<=n;k++){const t=k/(n+1);pts.push([P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t,-1])}}}
  const nx=[],nz=[],tan=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return[x/l,z/l]},N=pts.length;if(N<2)return;
  const prev=i0>0?[p[2*i0-2],p[2*i0-1]]:null,next=i1<p.length/2-1?[p[2*i1+2],p[2*i1+3]]:null;
  const J=pts.map(q=>{let d=99;for(const j of jset)if(Math.abs(j[0]-q[0])<20&&Math.abs(j[1]-q[1])<20)d=Math.min(d,Math.hypot(j[0]-q[0],j[1]-q[1]));return d});
  for(let i=0;i<N;i++){const a=i?tan(pts[i-1],pts[i]):prev?tan(prev,pts[0]):tan(pts[0],pts[1]),b=i<N-1?tan(pts[i],pts[i+1]):next?tan(pts[i],next):a;let x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z);if(l<.2){x=b[0];z=b[1];l=1}x/=l;z/=l;const m=Math.min(1.7,1/Math.max(.4,x*b[0]+z*b[1]));nx.push(-z*m);nz.push(x*m)}
  const k=O.p.length/3;for(let i=0;i<N;i++){if(i)acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);for(const s of[-1,1]){const x=pts[i][0]+nx[i]*s*w,z=pts[i][1]+nz[i]*s*w;O.p.push(x,H(x,z)+lift,z);O.n.push(0,1,0);O.r.push(s*w,acc,r.w,r.c);O.q.push(J[i],r.f&4?1:0)}if(i){const a=k+2*i-2;O.i.push(a,a+1,a+2,a+1,a+3,a+2)}}
  if(near&&r.c>0&&r.c<7){const ok=o=>o!==r&&o.c<12,at=(i,s,d,h)=>{const m=Math.hypot(nx[i],nz[i]),x=pts[i][0]+nx[i]*s*(w+d/m),z=pts[i][1]+nz[i]*s*(w+d/m);return[x,H(x,z)+lift+h,z]};let ac=0;for(let i=1;i<N;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]),a0=ac;ac+=l;if(l<.3||J[i]<w+4||J[i-1]<w+4)continue;for(const s of[-1,1]){const a=s>0?i:i-1,b=s>0?i-1:i,X=at(a,s,.1,0),Y=at(b,s,.1,0);if(near(X[0],X[2],1,ok)<.3||near(Y[0],Y[2],1,ok)<.3||near((X[0]+Y[0])/2,(X[2]+Y[2])/2,1,ok)<.3)continue;
    const n=[-nx[i]*s,0,-nz[i]*s],ln=Math.hypot(n[0],n[2]);n[0]/=ln;n[2]/=ln;F.at(0,0,0,0,1,hash(r.p[0],s)*255).s(KERB,[.62,.61,.57],1,0,r.c<4?1:0);const t=[ac,0,a0,0,a0,.1,ac,.1],u=s>0?t:[a0,0,ac,0,ac,.1,a0,.1];F.q(at(a,s,.0,-.04),at(b,s,.0,-.04),at(b,s,.03,.075),at(a,s,.03,.075),n,u);F.q(at(a,s,.03,.075),at(b,s,.03,.075),at(b,s,.17,.08),at(a,s,.17,.08),[0,1,0],u);F.ao=.75;F.q(at(b,s,.17,-.12),at(a,s,.17,-.12),at(a,s,.17,.08),at(b,s,.17,.08),[-n[0],0,-n[2]],u)}}}
  // round caps so junction corners are filled
  for(const e of[0,N-1]){if(r.c>9&&r.c!=16)break;const c=O.p.length/3,[x,z]=pts[e];O.p.push(x,H(x,z)+lift,z);O.n.push(0,1,0);O.r.push(w*.3,0,r.w,r.c<9||r.c==16?7:r.c);O.q.push(0,1);for(let i=0;i<=10;i++){const a=i/10*Math.PI*2,X=x+Math.cos(a)*w,Z=z+Math.sin(a)*w;O.p.push(X,H(X,Z)+lift-.004,Z);O.n.push(0,1,0);O.r.push(w>r.w+.5?w:w*.6,0,r.w,r.c<9||r.c==16?7:r.c);O.q.push(0,1);if(i)O.i.push(c,c+i+1,c+i)}}}
const rgeo=(O,q)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(O.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(O.n,3));g.setAttribute('aR',new T.Float32BufferAttribute(O.r,4));if(q)g.setAttribute('aQ',new T.Float32BufferAttribute(O.q,2));g.setIndex(O.p.length/3>65535?new T.Uint32BufferAttribute(O.i,1):new T.Uint16BufferAttribute(O.i,1));return g};
const cellOf=(q)=>{const[a,b]=q.split(',').map(Number),t=tiles.get(Math.floor((a*CH+1)/TILE)+','+Math.floor((b*CH+1)/TILE));return t===undefined||t===null?t:t.ch.get(q)||{b:[],r:[],p:[]}};
const around=(q,f)=>{const[a,b]=q.split(',').map(Number),o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cellOf((a+i)+','+(b+j));if(c)o.push(...c[f])}return o};
// what stands or runs close by, kept per square of 16 m, so that the questions of a whole crowd stay cheap
const circles=(u,x,z)=>{const L=u.trees;if(u.cn!==L.length){u.cn=L.length;const m=u.ci=new Map();for(const t of L){const q=t[2]+.6;for(let a=Math.floor((t[0]-q)/8);a<=Math.floor((t[0]+q)/8);a++)for(let b=Math.floor((t[1]-q)/8);b<=Math.floor((t[1]+q)/8);b++){const k=a*65536+b,l=m.get(k);l?l.push(t):m.set(k,[t])}}}return u.ci.get(Math.floor(x/8)*65536+Math.floor(z/8))||[]};
const NB=new Map(),NR=new Map(),NL=new Map(),sq=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16);let stamp=0,now0=-1;const fresh16=()=>{if(now0!==stamp||NB.size+NR.size>6000){now0=stamp;NB.clear();NR.clear();NL.clear()}},
  close=(x,z)=>{fresh16();const k=sq(x,z);let l=NB.get(k);if(!l){const a=Math.floor(x/16)*16,c=Math.floor(z/16)*16;NB.set(k,l=around(cellK(x,z),'b').filter(b=>b.x1>a-9&&b.x0<a+25&&b.z1>c-9&&b.z0<c+25))}return l},
  closeLm=(x,z)=>{fresh16();const k=sq(x,z);let l=NL.get(k);if(!l){const a=Math.floor(x/16)*16+8,c=Math.floor(z/16)*16+8;NL.set(k,l=LANDMARKS.filter(l=>l.solid?.some(s=>Math.hypot(s[0]-a,s[1]-c)<Math.hypot(s[2],s[3])/2+16)))}return l},
  closeR=(x,z)=>{fresh16();const k=sq(x,z);let l=NR.get(k);if(!l){const a=Math.floor(x/16)*16+8,c=Math.floor(z/16)*16+8;l=[];for(const[r,i0,i1]of around(cellK(x,z),'r'))for(let i=i0;i<i1;i++)if(segD(a,c,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3])<28)l.push([r,i,i+1]);NR.set(k,l)}return l};
// apart from signs(), so that it holds on to the names only
const lazyBoards=(L,w,h,K)=>later(w,h,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.scale(K,K);L.forEach(([t,s],i)=>paintBoard(x,i%2*512,(i>>1)*64,t,s));return c},1);
function* signs(list,g){const N=Math.min(120,list.length);if(!N)return;const c=document.createElement('canvas');const K=LITE?.5:1;const cw=1024*K,ch=Math.ceil(N/2)*64*K,all=c=>{c.width=cw;c.height=ch;const x=c.getContext('2d');x.scale(K,K);return x},x=LITE?null:all(c),P=[],Nn=[],UV=[],I=[],Bc={a:[],b:[],c:[],d:[]}; /* a light device gets its boards in half size, and paints them when they are first seen */
  for(let i=0;i<N;i++){const s=list[i];if(i%6==5)yield;const u=i%2*512,v=(i>>1)*64;const hb=hash(s.x,s.z);if(x)paintBoard(x,u,v,s.t,hb);boardCol(Bc,hb,s.g);
    const w=s.w/2,h=w/8*2,cx=Math.cos(s.a),sx=Math.sin(s.a),b=P.length/3;for(const[e,f2]of[[-w,0],[w,0],[w,h],[-w,h]])P.push(s.x+cx*e,s.y+f2,s.z+sx*e);for(let j=0;j<4;j++)Nn.push(s.nx,0,s.nz);const H2=ch/K;UV.push(u/1024,1-(v+64)/H2,(u+512)/1024,1-(v+64)/H2,(u+512)/1024,1-v/H2,u/1024,1-v/H2);I.push(b,b+1,b+2,b,b+2,b+3)}
  const t=LITE?lazyBoards(list.slice(0,N).map(s=>[s.t,hash(s.x,s.z)]),cw,ch,K):still(new T.CanvasTexture(c),1);t.anisotropy=4;const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));G.setIndex(I);boardGeo(G,Bc);
  const m=boardMat(t,ch/K,U.night);g.add(g.userData.sm=new T.Mesh(G,m));g.userData.sign=m;g.userData.tex=t}
const KERB=16,F=new Writer(),DC=50;
export const perf={near:[],det:[],slice:0};
// which bay carries which shop name: [edge, next corner, edge length, bays, bay, name]
function slots(b,near){if(b.SP)return b.SP;const names=b.pl.map(p=>p[0]);if(b.n&&!names.includes(b.n))names.unshift(b.n);const n=b.p.length/2,i=b.front,W2=[];for(let k=0;k<n;k++){const j=(i+k)%n,q2=(j+1)%n,L=Math.hypot(b.p[2*q2]-b.p[2*j],b.p[2*q2+1]-b.p[2*j+1]);if(k==0||(b.st==0?b.E[j].f==2:L>7&&near((b.p[2*q2]+b.p[2*j])/2,(b.p[2*q2+1]+b.p[2*j+1])/2,12)<12))W2.push([j,q2,L])}
    const SL=[];for(const[j,q2,L]of W2){const m=b.st==0?bays(L):Math.max(1,Math.floor(L/5.6));for(let e=0;e<m;e++)SL.push([j,q2,L,m,e])}
    if(b.st==0&&b.R?.g)return b.SP=spread(b,SL,names);const cnt=Math.min(SL.length,names.length),o=[];for(let k=0;k<cnt;k++)o.push([...SL[Math.floor(k*SL.length/cnt)],names[k]]);return b.SP=o}
function* buildNear(q){const c=cellOf(q),g=new T.Group(),[ca,cb]=q.split(',').map(Number);if(!c)return g;const roads=around(q,'r'),blds=around(q,'b'),B=new Buf(),near=segGrid(roads);yield;
  {let k=0;const X=ca*CH,Z=cb*CH,bl=blds.filter(b=>b.x1>X-60&&b.x0<X+CH+60&&b.z1>Z-60&&b.z0<Z+CH+60);for(const b of c.b){buildingLite(B,b,near,bl);if(++k%4==0)yield}}const det=new Map();for(const ps of[0,1])for(const b of c.b)if((b.st>4?1:0)==ps){const ci=Math.floor(b.cx/DC),cj=Math.floor(b.cz/DC);let k=ci+','+cj;if(ps&&!det.has(k)){let m=20;for(const q of det.keys()){const[i,j]=q.split(','),e=(i-ci)**2+(j-cj)**2;if(e<m){m=e;k=q}}}let d=det.get(k); // sheds and schools join a neighbouring cell, so they cost no extra draw calls
  if(!d)det.set(k,d={far:ps?.55:1,b:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,m:null,g});d.b.push(b);d.x0=Math.min(d.x0,b.x0);d.x1=Math.max(d.x1,b.x1);d.z0=Math.min(d.z0,b.z0);d.z1=Math.max(d.z1,b.z1)}
  // cells with one or two houses join a close one that is as empty: each cell costs two draw calls
  const D=[...det.values()],few=d=>d.b.length<5&&d.b.every(b=>b.st);for(let i=0;i<D.length;i++){const a=D[i];if(a.b.length>2||!few(a))continue;let m=78,o=null;for(const e of D)if(e!==a&&few(e)&&e.b.length+a.b.length<6){const w=Math.max(a.x1,e.x1)-Math.min(a.x0,e.x0),h=Math.max(a.z1,e.z1)-Math.min(a.z0,e.z0),t=Math.max(w,h);if(t<m){m=t;o=e}}
    if(o){o.b.push(...a.b);o.x0=Math.min(o.x0,a.x0);o.x1=Math.max(o.x1,a.x1);o.z0=Math.min(o.z0,a.z0);o.z1=Math.max(o.z1,a.z1);o.far=Math.max(o.far,a.far);D.splice(i--,1)}}
  g.userData.det=D;g.userData.blds=blds;yield;doors(B,ca*CH,cb*CH,CH,H);if(B.i.length){const m=new T.Mesh(B.geo(),M.b);m.castShadow=m.receiveShadow=true;g.add(m);g.userData.walls=m;m.geometry.index.setUsage(T.DynamicDrawUsage);/* lite() below writes in it */g.add(thrower(share(m.geometry,m.geometry.index.clone()),M.b,5,6))}yield;F.n=0;F.fl=[];F.fm=1e9;
  const js=[],seen=new Set();for(const[r,i0,i1]of c.r)for(let i=i0;i<=i1;i++){const k=vkey(r.p[2*i],r.p[2*i+1]);if(seen.has(k))continue;seen.add(k);const l=graph.get(k);if(l){let ends=0;for(const[o,j]of l)ends+=o.c<8?(j==0||j==o.p.length/2-1?1:2):0;if(ends>2)js.push([r.p[2*i],r.p[2*i+1]])}}
  const R={p:[],n:[],r:[],q:[],i:[]},W={p:[],n:[],r:[],q:[],i:[]};let nx1=6000;for(const[r,a,b]of c.r){ribbon(R,r,a,b,r.w,.10+(17-r.c)*.0035,js,near);if(R.p.length>nx1){nx1=R.p.length+6000;yield}if(r.c<9&&r.c!=0)ribbon(W,r,a,b,r.w+(r.c<5?2.1:r.c<7?1.3:.5),.055,js)}
  if(W.i.length){const m=new T.Mesh(rgeo(W),M.w);m.receiveShadow=true;m.renderOrder=6;g.add(g.userData.walk=m);yield;m.userData.floor=lay(m.geometry.attributes.position.array,m.geometry.index.array)}if(R.i.length){const m=new T.Mesh(rgeo(R,1),M.r);m.receiveShadow=true;m.renderOrder=5;g.add(m);yield;m.userData.floor=lay(m.geometry.attributes.position.array,m.geometry.index.array)}
  if(F.n){const fl=F.floors(),m=new T.Mesh(F.geo(),M.k);m.receiveShadow=true;g.add(g.userData.kerb=m);m.userData.floor=lay(m.geometry.attributes.position.array,fl)}yield;
  // occupancy grid for trees
  const G=126,occ=new Uint8Array(G*G),ox=ca*CH,oz=cb*CH,mark=(x,z,r,v)=>{const a=Math.max(0,Math.floor((x-r-ox)/2)),b=Math.min(G-1,Math.ceil((x+r-ox)/2)),d=Math.max(0,Math.floor((z-r-oz)/2)),e=Math.min(G-1,Math.ceil((z+r-oz)/2));for(let j=d;j<=e;j++)for(let i=a;i<=b;i++)occ[j*G+i]=v};
  for(const b of blds){if(b.x1<ox-4||b.x0>ox+CH+4||b.z1<oz-4||b.z0>oz+CH+4)continue;for(let x=b.x0-2;x<=b.x1+2;x+=2)for(let z=b.z0-2;z<=b.z1+2;z+=2)mark(x,z,1,1)}yield;
  for(const[r,i0,i1]of roads)for(let i=i0;i<i1;i++){const p=r.p,a=p[2*i],b=p[2*i+1],d=p[2*i+2]-a,e=p[2*i+3]-b,l=Math.hypot(d,e);for(let s=0;s<=l;s+=3)mark(a+d*s/l,b+e*s/l,r.w+(r.c<7?1.6:.6),2)}
  const lms=LANDMARKS.filter(l=>Math.hypot(l.x-ox-CH/2,l.z-oz-CH/2)<440);for(const l of lms){if(l.hide)mark(l.x,l.z,(l.clear||l.hide)+4,2);
    for(const[x,z,w,d,a]of l.solid){const c=Math.cos(a),q=Math.sin(a);for(let u=-w/2;u<=w/2+1;u+=2)for(let v=-d/2;v<=d/2+1;v+=2)mark(x+u*c-v*q,z+u*q+v*c,2,2)}}
  const tl=tiles.get(Math.floor((ox+1)/TILE)+','+Math.floor((oz+1)/TILE)),ar=(tl?.a||[]).filter(a=>a.k&&a.k<7);const inA=(x,z)=>{for(const a of ar)if(pip(a.p,x,z))return a.k;return-1};
  const built2=(x,z)=>blds.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2); // a street that runs out of this square plants its trees there too: the grid ends, the houses do not
  yield;const free=(x,z,r)=>{for(let k=0;k<(r?9:1);k++){const u=Math.floor((x-ox+(k?Math.cos(k*.785)*r:0))/2),v=Math.floor((z-oz+(k?Math.sin(k*.785)*r:0))/2);if(u>=0&&v>=0&&u<G&&v<G){if(occ[v*G+u])return false}else if(built2(x,z))return false}return true};
  const TL=(yield*plant({x:ox,z:oz,size:CH,free,area:inA,H,water:(x,z)=>waterAt(tl,x,z)||lms.some(l=>l.keep?.(x,z)),dens:c.b.length,roads:c.r,parks:ar,quality,built:(x,z)=>lms.some(l=>l.hide&&Math.hypot(l.x-x,l.z-z)<(l.clear||l.hide)+4)})).filter(t=>{const a=roadAt(t[1],t[3],8,r=>r.c<9||r.c==16);return!a||a.d>a.r.w+.3}); // nothing grows on the road
  g.userData.trees=TL.filter(t=>TRUNK[t[0]]).map(t=>[t[1],t[3],TRUNK[t[0]]*t[5]]);g.userData.crowns=TL.map(t=>[t[1],t[3],forest.crown(t[0])*t[5]*.8]).filter(t=>t[2]>1.3);
  g.add(g.userData.forest=forest.add(TL));
  // houses, roads and trees stand now. Signs and street things follow in a second go, when the player is close: at 80 km/h the trees used to wait for the bollards
  g.userData.rest=function*(){yield;// shop signs go on the wall nearest the mapped business
  const S=[];for(const b of realFirst(c.b)){if(b.pl.length==0&&!b.n)continue;for(const[j,q2,L,m,e,nm]of slots(b,near)){const a=b.p[2*j],z=b.p[2*j+1],d=(b.p[2*q2]-a)/L,f=(b.p[2*q2+1]-z)/L,t=(e+.5)*L/m,nx=f,nz=-d,off=b.st==0?.185:b.st==4?1.48:.16;if(b.st==0&&S.length<120){(b.sg??=new Map()).set(j+':'+e,Math.min(4.9,L/m*.9));(b.sn??=new Map()).set(j+':'+e,nm)}S.push({t:nm,g:signCol(b,nm),x:a+d*t+nx*off,z:z+f*t+nz*off,y:b.y+(b.R?.open?4.85:b.st==0?3.01:b.st==4?3.75:2.65),a:Math.atan2(-f,-d),nx,nz,w:Math.min(4.9,L/m*.9)})}}
  yield*signs(S,g);yield;
  {let k=0;for(const b of blds)if(!b.E&&b.x1>ox-60&&b.x0<ox+CH+60&&b.z1>oz-60&&b.z0<oz+CH+60){prep(b,near);if(++k%40==0)yield}} // as far as a cable of this square may run
  const st=yield*streetSteps({ox,oz,size:CH,roads,buildings:blds,own:c.b,H,near,signsAt:S,avoid:g.userData.trees.concat(CLEAR),blocked:lms.length?(x,z)=>covers(x,z,lms):null,water:(x,z)=>waterAt(tl,x,z)});g.userData.items=st.userData.items;
  const so={trees:g.userData.trees,ox,oz,size:CH,roads,buildings:blds,H,near,pts:around(q,'p'),avoid:g.userData.trees.concat(CLEAR),blocked:lms.length?(x,z)=>covers(x,z,lms):null,water:(x,z)=>waterAt(tl,x,z)};if(Sg)yield*Sg.signSteps(st,so);else sgQ.push([st,so]);return st};return g}
const waterAt=(t,x,z)=>{if(!t)return false;for(const a of t.a)if(!a.k&&pip(a.p,x,z))return true;return false};
export function isWater(x,z){return waterAt(tiles.get(Math.floor(x/TILE)+','+Math.floor(z/TILE)),x,z)&&!LANDMARKS.some(l=>l.pass?.(x,z))} // pass: a jetty over the water
export function pip(p,x,z){let c=false;for(let i=0,n=p.length/2,j=n-1;i<n;j=i++){const a=p[2*i],b=p[2*i+1],d=p[2*j],e=p[2*j+1];if(b>z!=e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
const spentChunk=g=>{const f=g.userData.forest;for(const c of g.children)if(c!==f)spent(c);if(!g.children.length&&g.geometry)spent(g)}; // the trees are shared by all squares
function* buildFar(q){const[a,b]=q.split(',').map(Number),B=new Buf();let nx1=4000;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const c=cellOf((2*a+i)+','+(2*b+j));if(c)for(const o of c.b)if(o.A>40){building(B,o,c.r);if(B.i.length>nx1){nx1=B.i.length+4000;yield}}}
  if(!B.i.length)return new T.Group();const m=new T.Mesh(B.geo(),M.b);m.receiveShadow=false;return m}
const free=o=>{group.remove(o);dead(o);o.traverse(m=>lift(m.userData.floor));const f=o.userData.forest;if(f){forest.drop(f);o.remove(f)}o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else m.geometry?.dispose()});o.userData.sign?.dispose();o.userData.tex?.dispose()};
// first: the page still loads, a light device. Only the map within half a kilometre and the landmarks at hand are waited for (js/main.js ends it with the first step)
let first=false;// js/signs.js comes when the title stands; squares built before that get their signs then
let Sg=null,sgL=null;const sgQ=[],signsOn=()=>sgL??=import('./signs.js').then(m=>{m.init(scene,U.night);Sg=m;m.late(sgQ)}).catch(e=>console.warn('no road signs:',e.message));
export const setFirst=v=>{first=v;return v?null:signsOn()},askGround=()=>Gr.askGround().catch(()=>{}),fineGround=()=>Gr.loadGround(LITE?512:1024,'g',LITE?40:4).catch(e=>console.warn('ground',e.message));
export let ready=0,around400=99; // around400: what is still missing within some 400 m
function* buildDet(d){const ctx={corner:(b,i,k,n)=>{const m=b.E.length;return k==0&&b.E[(i+1)%m].D>1||k==n-1&&b.E[(i+m-1)%m].D>1},inside:null,lit:[]};F.n=0;F.fl=[];F.fm=.9;for(const b of d.b){if(b.R?.open)continue;const nb=d.g.userData.blds.filter(o=>o!==b&&o.x0<b.x1+1&&o.x1>b.x0-1&&o.z0<b.z1+1&&o.z1>b.z0-1);ctx.inside=(x,z)=>nb.some(o=>(o.top??1e9)>b.top-4&&pip(o.p,x,z));ctx.near=b.st&&b.st<3?d.g.userData.blds.filter(o=>o!==b&&o.x0<b.x1+9&&o.x1>b.x0-9&&o.z0<b.z1+9&&o.z1>b.z0-9):nb;ctx.pip=pip;yield*facade(F,b,ctx)}
  d.lit=ctx.lit;d.g.userData.lit=d.g.userData.det.flatMap(q=>q.lit||[]);
  if(!F.n)return new T.Group();const fl=F.floors(),m=new T.Mesh(F.geo(true),M.f);m.userData.floor=lay(m.geometry.attributes.position.array,fl);m.receiveShadow=true;m.geometry.computeBoundingSphere();if(d.far==1)m.add(thrower(share(m.geometry,m.geometry.userData.sh),M.f,4));return m}
// swaps the painted walls of a cell out of the chunk mesh (index ranges set to zero) or back in
function lite(d,on){const w=d.g.userData.walls,ix=w.geometry.index;d.sv??=d.b.map(b=>ix.array.slice(b.ir[0],b.ir[1]));d.b.forEach((b,i)=>{if(on)ix.array.set(d.sv[i],b.ir[0]);else ix.array.fill(0,b.ir[0],b.ir[1]);if(b.ir[1]>b.ir[0])ix.addUpdateRange(b.ir[0],b.ir[1]-b.ir[0])});ix.needsUpdate=true}
let job=null,ground=null;
// where the player is heading, metres a second, smoothed. A jump (taxi, door, story) is not driving
let vx=0,vz=0,vt=0,lx0=0,lz0=0;
function heading(x,z){const t=performance.now(),d=(t-vt)/1000;if(d<.03)return;const a=(x-lx0)/d,b=(z-lz0)/d,k=Math.min(1,d*2.5);vt=t;lx0=x;lz0=z;if(d>1||Math.hypot(a,b)>90){vx=vz=0;return}vx+=(a-vx)*k;vz+=(b-vz)*k}
// the map tiles this square reads
const has=(x0,z0,x1,z1)=>{for(let i=Math.floor(x0/TILE);i<=Math.floor(x1/TILE);i++)for(let j=Math.floor(z0/TILE);j<=Math.floor(z1/TILE);j++){const k=i+','+j;if(tilesHave.has(k)&&!tiles.get(k))return false}return true};
let lastT=0,owe=0,rest=0,rx=1e9,rz=0,rq=-1; // nothing to do: look again only every few frames
export function update(x,z,budget=9){px=x;pz=z;heading(x,z);if(rest>0&&budget<20&&!job&&!ground&&rq==quality&&!dirtyGround&&Math.abs(x-rx)+Math.abs(z-rz)<6){rest--;low.tick(x,z,chunks,LANDMARKS,quality?1.2:.8);return 0}const{R,FR,dr}=Q(),ca=Math.floor(x/CH),cb=Math.floor(z/CH),fa=Math.floor(x/(2*CH)),fb=Math.floor(z/(2*CH)),v=Math.hypot(vx,vz),fast=v>7,sx=vx*6,sz=vz*6,sl=sx*sx+sz*sz,t9=performance.now(),gap=t9-lastT;let miss=0;lastT=t9;if((fast||owe)&&budget<9)budget=Math.max(budget,Math.min(12,gap*.14)); // slow pictures: a seventh of the time goes to what is still missing
  // squared distance, in chunks, from the way the player will go in the next 6 seconds; what lies behind counts double
  const ahead=(X,Z)=>{const a=X-x,b=Z-z;if(!fast)return(a*a+b*b)/CH/CH;const u=a*sx+b*sz,t=Math.max(0,Math.min(1,u/sl)),e=a-sx*t,f=b-sz*t;return(e*e+f*f)/CH/CH*(u<0?4:1)+t*.3};
  const tr=first?450:(FR+1)*2*CH,ts=[];for(let i=Math.floor((x-tr)/TILE);i<=Math.floor((x+tr)/TILE);i++)for(let j=Math.floor((z-tr)/TILE);j<=Math.floor((z+tr)/TILE);j++){const k=i+','+j;if(!tilesHave.has(k))continue;if(!tiles.has(k))ts.push([ahead(Math.max(i*TILE,Math.min(x+sx,(i+1)*TILE)),Math.max(j*TILE,Math.min(z+sz,(j+1)*TILE))),k]);if(!tiles.get(k))miss++}
  if(ts.length)for(const[,k]of ts.sort((a,b)=>a[0]-b[0]))loadTile(k);
  for(const[k,t]of tiles){const[i,j]=k.split(',').map(Number);if(t&&(Math.abs((i+.5)*TILE-x)>7000||Math.abs((j+.5)*TILE-z)>7000)){tiles.delete(k);for(const r of t.r)for(let e=0;e<r.p.length;e+=2)graph.delete(vkey(r.p[e],r.p[e+1]))}}
  if(!miss&&(dirtyGround||Math.hypot(x-gcx,z-gcz)>500)){dirtyGround=false;gcx=Math.round(x/200)*200;gcz=Math.round(z/200)*200;ground=paintGround(x,z)}
  // behind a loading screen or a fade (large budget) the landmark models close by are built too, one a call, so they do not stall the walk
  const t0=performance.now(),want=[];for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const k=(ca+i)+','+(cb+j);if(!chunks.has(k)&&Math.hypot(i,j)<R+.6)want.push([ahead((ca+i+.5)*CH,(cb+j+.5)*CH),k,0])}
  for(let i=-FR;i<=FR;i++)for(let j=-FR;j<=FR;j++){const k=(fa+i)+','+(fb+j);if(!far.has(k)&&Math.hypot(i,j)<FR+.5)want.push([6+4*ahead((fa+i+.5)*2*CH,(fb+j+.5)*2*CH)/4,k,1])}
  // driving: the fronts along the road get their gates, porches and windows for the next 6 seconds of the way, however short the reach of the device is
  const way=d=>{if(!fast)return 0;const a=(d.x0+d.x1)/2-x,b=(d.z0+d.z1)/2-z,h=Math.max(d.x1-d.x0,d.z1-d.z0)/2,u=(a*vx+b*vz)/v,c=Math.abs(a*vz-b*vx)/v;return u>-h&&u<v*6+h&&c<h+24?1+Math.max(0,u)/v:0};
  let det=0;for(const[k,g]of chunks){let wy=9;for(const d of g.userData.det||[]){const w=d.way=way(d);if(w&&!d.m&&w<wy)wy=w}if(g.userData.rest){const[i,j]=k.split(','),e=ahead((+i+.5)*CH,(+j+.5)*CH);if(!fast||e<1.3||wy<9){det++;want.push([wy<9?wy/10:1.5+e*3,g,3])}}
    for(const d of g.userData.det||[]){const e=Math.hypot(Math.max(d.x0-x,0,x-d.x1),Math.max(d.z0-z,0,z-d.z1));if(!d.m&&(d.way||e<dr*d.far)&&!g.userData.rest){det++;want.push([d.way?d.way/10:2.1+e/1000,d,2])}else if(d.m&&!d.way&&e>dr*d.far+30){d.g.remove(d.m);lift(d.m.userData.floor);dead(d.m);d.m.traverse(o=>o.geometry?.dispose());d.m=null;lite(d,true)}}}
  const nMiss=want.filter(w=>!w[2]).length+det;
  // driving: houses, roads and trees of the next kilometre on the way come before anything at the sides
  if(fast)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const k=(ca+i)+','+(cb+j),a=(ca+i+.5)*CH-x,b=(cb+j+.5)*CH-z,l=Math.hypot(a,b);if(l>950||chunks.has(k)||Math.hypot(i,j)<R+.6||(a*vx+b*vz)/l/v<.86)continue;want.push([3+l/300,k,0])}
  want.sort((a,b)=>a[0]-b[0]);
  // the 1 px read makes the browser rasterise what it has queued now, instead of in one 200 ms block later. On the road the houses go first
  if(ground&&!job&&!(fast&&want[0]?.[0]<1.5)){const t=performance.now();do{const r=ground.next();gctx.getImageData(0,0,1,1);if(r.done){ground=null;break}}while(performance.now()-t<budget*.5)}
  const more=budget>20&&!miss&&!ground&&updateLandmarks({x,z},U.night.value,1,first?LITE?45:120:1e9)?1:0;
  // one job at a time, advanced in small steps until the frame budget is used. A map tile that is still on its way holds up only the squares that need it
  while(performance.now()-t0<budget){if(!job){const n=want.findIndex(w=>{if(w[2]>1)return true;const[i,j]=w[1].split(',').map(Number),s=w[2]?2*CH:CH,m=w[2]?0:CH+20;return!miss||has(i*s-m,j*s-m,(i+1)*s+m-.1,(j+1)*s+m-.1)});if(n<0)break;const w=want.splice(n,1)[0];job={k:w[1],f:w[2],far:w[0]>=2.7,ms:0,it:w[2]==3?w[1].userData.rest():w[2]==2?buildDet(w[1]):w[2]?buildFar(w[1]):buildNear(w[1])}}
    const a=performance.now(),r=job.it.next(),dt=performance.now()-a;job.ms+=dt;if(dt>perf.slice)perf.slice=dt;if(!r.done)continue;const{k,f,ms}=job;job=null;
    if(f==3){const st=r.value;if([...chunks.values()].includes(k)){k.userData.rest=null;k.add(spent(st));k.userData.trees.push(...st.userData.solid);swT=0}else free(st)}
    else if(f==2){if([...chunks.values()].includes(k.g)&&!k.m){k.m=r.value;k.g.add(spent(k.m));lodQ=-1;lite(k,false);perf.det.push(ms)}else{lift(r.value.userData.floor);r.value.traverse(o=>o.geometry?.dispose())}}else{const m=f?far:chunks;if(m.has(k))free(r.value);else{group.add(r.value);spentChunk(r.value);m.set(k,r.value);if(!f)perf.near.push(ms)}}
    const i=want.findIndex(w=>w[1]===k&&w[2]==f);if(i>=0)want.splice(i,1)}
  if(!miss&&!job&&!ground&&!want.length&&!dirtyGround){rest=6;rx=x;rz=z;rq=quality}
  for(const[k,o]of chunks){const[i,j]=k.split(',').map(Number);if(Math.hypot(i-ca,j-cb)>R+(fast?2.4:1.7)){free(o);chunks.delete(k)}}
  for(const[k,o]of far){const[i,j]=k.split(',').map(Number);if(Math.hypot(i-fa,j-fb)>FR+1.5){free(o);far.delete(k);continue}let all=true;for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(!chunks.has((2*i+a)+','+(2*j+b)))all=false;o.visible=!all}
  low.tick(x,z,chunks,LANDMARKS,budget>20?8:quality?1.2:.8,budget>20||first?4:1e9);
  owe=want.length;around400=miss||ground?99:want.filter(w=>w[0]<2.7).length+(job&&!job.far?1:0)+more;ready=miss?0:1-want.filter(w=>w[2]!=2).length/110;return miss?99:nMiss+(ground?1:0)+more}
export function night(v,wet){U.night.value=v;U.wet.value=wet}
// ------- queries -------
const cellK=(x,z)=>Math.floor(x/CH)+','+Math.floor(z/CH);
export const nearB=(x,z,r=0,all)=>around(cellK(x,z),'b').filter(b=>(all||!b.R?.open)&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r);
// is a tree crown overhead or between here and a high sun (s = direction to the sun)
export function treeShade(x,z,s){const g=chunks.get(cellK(x,z));for(const t of g?.userData.crowns||[]){const h=t[2]*1.1+1.5,k=s&&s.y>.15?h/s.y:0,dx=x+(s?.x||0)*k-t[0],dz=z+(s?.z||0)*k-t[1];if(dx*dx+dz*dz<t[2]*t[2])return true}return false}
// thin: a list that takes the posts and small things instead of being stopped by them (vehicles)
export function collide(o,r,thin){let hit=false;for(const b of close(o.x,o.z)){if(b.fence&&o.x>b.x0-7&&o.x<b.x1+7&&o.z>b.z0-7&&o.z<b.z1+7)for(const[a,c,d,e]of b.fence){const u=d-a,v=e-c,t=Math.max(0,Math.min(1,((o.x-a)*u+(o.z-c)*v)/(u*u+v*v))),x=o.x-a-u*t,z=o.z-c-v*t,m=Math.hypot(x,z),k=r+.08;if(m<k&&m>1e-4){o.x+=x/m*(k-m);o.z+=z/m*(k-m);hit=true}}
    if(!(o.x>b.x0-r-.1&&o.x<b.x1+r+.1&&o.z>b.z0-r-.1&&o.z<b.z1+r+.1))continue;if(b.R?.open){for(const c of b.posts||[]){const dx=o.x-c[0],dz=o.z-c[1],d=Math.hypot(dx,dz),m=r+c[2];if(d<m&&d>1e-4){o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);hit=true}}continue}const car=r>.76,/* a car stays out of the five-foot way: for it the wall stands where the pillars stand */p=!car&&b.in||b.p,n=p.length/2;if(b.in&&!car)for(const c of b.cols){const dx=o.x-c[0],dz=o.z-c[1],d=Math.hypot(dx,dz),m=r+c[2];if(d<m&&d>1e-4){o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);hit=true}}let m=1e9,mx,mz,ins=pip(p,o.x,o.z);for(let i=0;i<n;i++){const j=(i+1)%n,a=p[2*i],c=p[2*i+1],u=p[2*j]-a,v=p[2*j+1]-c,t=Math.max(0,Math.min(1,((o.x-a)*u+(o.z-c)*v)/(u*u+v*v+1e-9))),x=a+u*t,z=c+v*t,d=Math.hypot(o.x-x,o.z-z);if(d<m){m=d;mx=x;mz=z}}
    if(ins||m<r){hit=true;const d=m||.001,k=(ins?-(m+r):r-m)/d;o.x+=(o.x-mx)*k;o.z+=(o.z-mz)*k}}
  for(const l of closeLm(o.x,o.z))for(const s of l.solid){const c=Math.cos(s[4]),q=Math.sin(s[4]),dx=o.x-s[0],dz=o.z-s[1];let u=dx*c+dz*q,v=-dx*q+dz*c;const a=s[2]/2+r-Math.abs(u),b=s[3]/2+r-Math.abs(v);if(a>0&&b>0){hit=true;if(a<b)u+=Math.sign(u||1)*a;else v+=Math.sign(v||1)*b;o.x=s[0]+u*c-v*q;o.z=s[1]+u*q+v*c}}
  if(karst?.inKarst(o.x,o.z,r)&&!LANDMARKS.some(l=>Math.hypot(l.x-o.x,l.z-o.z)<(l.hide||40)+15))for(let d=.4;d<12;d*=1.6){let ok=false;for(let i=0;i<12&&!ok;i++){const x=o.x+Math.cos(i*.5236)*d,z=o.z+Math.sin(i*.5236)*d;if(!karst.inKarst(x,z,r)){o.x=x;o.z=z;ok=hit=true}}if(ok)break}
  const g=chunks.get(cellK(o.x,o.z));if(g?.userData.trees)for(const t of r>.55?g.userData.trees:circles(g.userData,o.x,o.z)){const dx=o.x-t[0],dz=o.z-t[1],d=Math.hypot(dx,dz),m=r+t[2];if(d<m&&d>1e-4){if(thin&&t[2]<.35){thin.push(t);continue}o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);hit=true}}
  if(r<.5&&low.hit(o,r-.04))hit=true;return hit}
// what stands fast in a square, for loose things that roll there (js/jolt.js): walls and fences {x,z,y,ry,a,b,h}, posts and trunks {x,z,y,r,h}. Without: posts at places of light things, [x,z]
export function walls(x0,z0,x1,z1,free=[]){const o=[],X=(x0+x1)/2,Z=(z0+z1)/2,line=(a,c,d,e,y,h,w=.16)=>{const u=d-a,v=e-c,l=Math.hypot(u,v);if(l<.05||Math.max(a,d)<x0-.3||Math.min(a,d)>x1+.3||Math.max(c,e)<z0-.3||Math.min(c,e)>z1+.3)return;let t0=0,t1=1;/* only the part in the square, or a long wall would be made many times */const cut=(p,q)=>{if(Math.abs(p)<1e-6)return;const t=q/p;if(p>0)t1=Math.min(t1,t);else t0=Math.max(t0,t)};cut(-u,a-x0+.3);cut(u,x1+.3-a);cut(-v,c-z0+.3);cut(v,z1+.3-c);if(t1-t0<=0)return;o.push({x:a+u*(t0+t1)/2,z:c+v*(t0+t1)/2,y,ry:Math.atan2(-v,u),a:l*(t1-t0)+.02,b:w,h})},post=(x,z,r,h)=>{if(x>x0&&x<x1&&z>z0&&z<z1)o.push({x,z,y:H(x,z)-.3,r,h})};
  const seen=new Set();for(const b of[...close(X,Z),...close(x0,z0),...close(x1,z1),...close(x0,z1),...close(x1,z0)]){if(seen.has(b))continue;seen.add(b);for(const f of b.fence||[])line(f[0],f[1],f[2],f[3],H((f[0]+f[2])/2,(f[1]+f[3])/2)-.6,2.6);if(b.R?.open){for(const c of b.posts||[])post(c[0],c[1],c[2],7);continue}const p=b.in||b.p,n=p.length/2;if(b.in)for(const c of b.cols)post(c[0],c[1],c[2],7);for(let i=0;i<n;i++){const j=(i+1)%n;line(p[2*i],p[2*i+1],p[2*j],p[2*j+1],(b.y??H(p[0],p[1]))-1.5,7)}}
  for(const l of new Set([...closeLm(X,Z),...closeLm(x0,z0),...closeLm(x1,z1)]))for(const s of l.solid)if(Math.hypot(s[0]-X,s[1]-Z)<Math.hypot(s[2],s[3])/2+(x1-x0)*.75)o.push({x:s[0],z:s[1],y:H(s[0],s[1])-1.5,ry:-s[4],a:s[2],b:s[3],h:7});
  const got=new Set();for(const[a,b]of[[X,Z],[x0,z0],[x1,z0],[x0,z1],[x1,z1]]){const g=chunks.get(cellK(a,b));if(!g||got.has(g))continue;got.add(g);for(const t of g.userData.trees||[])if(t[0]>x0&&t[0]<x1&&t[1]>z0&&t[1]<z1&&!free.some(f=>Math.hypot(f[0]-t[0],f[1]-t[1])<.2))post(t[0],t[1],t[2],7)}return o}
// a light thing was knocked away from x,z: nobody bumps into its old place any more. Returns what put() needs to set it back
export function unpost(x,z,r=.16){const g=chunks.get(cellK(x,z)),L=g?.userData.trees,o=[];if(L)for(let i=L.length;i--;)if(L[i][2]<.45&&Math.hypot(L[i][0]-x,L[i][1]-z)<r)o.push(...L.splice(i,1));if(g)g.userData.cn=-1;low.clear(x,z,r+.3);return{g,o}}
export function repost({g,o},x,z){if(g&&[...chunks.values()].includes(g)){g.userData.trees.push(...o);g.userData.cn=-1;low.again(cellK(x,z))}}
// street furniture of one kind near x,z, nearest first: [{x,z,ry}]
export const things=(k,x,z,m=40)=>{const o=[];for(const g of chunks.values())for(const[n,a]of g.userData?.items||[])if(n==k)for(let i=0;i<a.length;i+=8){const d=Math.hypot(a[i]-x,a[i+2]-z);if(d<m)o.push({x:a[i],z:a[i+2],ry:a[i+3],d})}return o.sort((a,b)=>a.d-b.d)};
// posts and trunks round a place, [x,z,radius], for the camera
export function posts(x,z,m,out=[]){for(const a of[-1,0,1])for(const b of[-1,0,1]){if((a||b)&&Math.floor((x+a*m)/CH)==Math.floor(x/CH)&&Math.floor((z+b*m)/CH)==Math.floor(z/CH))continue;const g=chunks.get(cellK(x+a*m,z+b*m));if(!g||out.includes(g))continue;out.push(g)}return out.flatMap(g=>(g.userData.trees||[]).filter(t=>Math.abs(t[0]-x)<m&&Math.abs(t[1]-z)<m))}
export const postsAt=(x,z)=>chunks.get(cellK(x,z))?.userData.trees; // the list itself: who puts up a post adds [x,z,radius] (js/more/waysigns.js)
export function doorNear(x,z,max=3.4){let best=null,m=max;for(const b of nearB(x,z,max,1)){if(b.st===undefined)continue;const p=b.p,n=p.length/2;if(b.in&&pip(p,x,z)){m=0;best=b;break}for(let i=0;i<n;i++){const j=(i+1)%n,d=segD(x,z,p[2*i],p[2*i+1],p[2*j],p[2*j+1]);if(d<m){m=d;best=b}}}
  for(const l of LANDMARKS)if(l.enter&&!l.own&&Math.hypot(l.enter[0]-x,l.enter[1]-z)<7)return{lm:l,n:l.name,pl:[[l.name,l.cat]],seed:hash(l.x),cx:l.enter[0],cz:l.enter[1],st:6,A:900};if(!best)return null;
  {const i=signNear(best,x,z);if(i>=0)return{...best,pi:i}}if(best.pl.length>1){const names=best.pl,n=best.p.length/2,i=best.front,j=(i+1)%n,a=best.p[2*i],c=best.p[2*i+1],u=best.p[2*j]-a,v=best.p[2*j+1]-c,L=Math.hypot(u,v),t=((x-a)*u+(z-c)*v)/(L*L);return{...best,pi:Math.max(0,Math.min(names.length-1,Math.floor(t*Math.min(names.length,best.st==0?bays(L):Math.max(1,Math.floor(L/5.6))))))}}return{...best,pi:0,un:unitOf(best,x,z)}}
// which house of a row stands behind a place in the street
const unitOf=(b,x,z)=>{const f=b.hs?.U>1&&b.E?.[b.front];if(!f)return 0;const n=homeBays(b.st,f.L)>>1,t=((x-f.x)*f.nz-(z-f.z)*f.nx)/f.L;return Math.max(0,Math.min(n-1,Math.floor(t*n)))};
export function roadAt(x,z,max=60,ok=r=>r.c<9){let best=null,m=max;for(const[r,i0,i1]of m<=16?closeR(x,z):around(cellK(x,z),'r')){if(!ok(r))continue;for(let i=i0;i<i1;i++){const d=segD(x,z,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3]);if(d<m){m=d;best={r,i,d}}}}return best}
// every carriageway that x,z lies on, e metres inside its edge: [[road,piece],...]. The nearest road is not enough: a wide road may lie under a nearer narrow one
export function onRoads(x,z,e=.1){const o=[];for(const[r,i0,i1]of closeR(x,z)){if(r.c>7)continue;for(let i=i0;i<i1;i++)if(segD(x,z,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3])<r.w-e){o.push([r,i]);break}}return o}
export const nextRoads=(r,i)=>graph.get(vkey(r.p[2*i],r.p[2*i+1]))||[];
export function findPlace(x,z,test,max=6000){let best=null,m=max;for(const t of tiles.values())if(t)for(const b of t.b)for(const p of b.pl)if(test(p,b)){const d=Math.hypot(b.cx-x,b.cz-z);if(d<m){m=d;best={b,name:p[0],cat:p[1],x:b.cx,z:b.cz}}}return best}
export function frontOf(b,out=3){const n=b.p.length/2;let i=b.front;if(i===undefined){let m=1e9;for(let k=0;k<n;k++){const j=(k+1)%n,x=(b.p[2*k]+b.p[2*j])/2,z=(b.p[2*k+1]+b.p[2*j+1])/2,r=roadAt(x,z,80),d=(r?r.d:80);if(d<m){m=d;i=k}}}const j=(i+1)%n,a=b.p[2*i],c=b.p[2*i+1],d=b.p[2*j],e=b.p[2*j+1],L=Math.hypot(d-a,e-c);return[(a+d)/2+(e-c)/L*out,(c+e)/2-(d-a)/L*out]}
// shortest drive between two points over the loaded street graph
export const toll={f:null}; // (road) => how much longer it counts for the way on the map: a street with a market on it is driven round
const joins=makeJoins({tiles,around,cellK,graph,vkey,TILE});export const links=joins.links,freshLinks=joins.fresh;
export function route(x0,z0,x1,z1){joins.fresh();const near=(x,z)=>{let b=null,m=1e9;for(const t of tiles.values())if(t)for(const r of t.r){if(r.c>8&&r.c!=16)continue;for(let i=0;i<r.p.length;i+=2){const d=(r.p[i]-x)**2+(r.p[i+1]-z)**2;if(d<m){m=d;b=[r.p[i],r.p[i+1]]}}}return b},s=near(x0,z0),e=near(x1,z1);if(!s||!e)return[];
  const G=new Map([[vkey(...s),0]]),F=new Map(),pos=new Map([[vkey(...s),s]]),ek=vkey(...e),done=new Set(),hp=[[0,vkey(...s)]];const push=v=>{hp.push(v);let i=hp.length-1;while(i&&hp[(i-1)>>1][0]>hp[i][0]){[hp[i],hp[(i-1)>>1]]=[hp[(i-1)>>1],hp[i]];i=(i-1)>>1}},pop=()=>{const a=hp[0],b=hp.pop();if(hp.length){hp[0]=b;let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=hp[i][0])break;[hp[c],hp[i]]=[hp[i],hp[c]];i=c}}return a};
  const far=2.4*Math.hypot(e[0]-s[0],e[1]-s[1])+1500;/* no legal way within that: do not search the whole town for one */let it=0;while(hp.length&&it++<90000){const[f,k]=pop();if(k==ek||f>far)break;if(done.has(k))continue;done.add(k);for(const[r,i]of graph.get(k)||[]){if(r.c>8&&r.c!=16)continue;for(const d of[-1,1]){const j=i+d;if(j<0||j>=r.p.length/2||d<0&&r.f&4)continue;const x=r.p[2*j],z=r.p[2*j+1],q=vkey(x,z),g=G.get(k)+Math.hypot(x-r.p[2*i],z-r.p[2*i+1])*(r.c>6?1.7:r.c<5?.8:1)*(toll.f?.(r)||1);if(g<(G.get(q)??1e12)){G.set(q,g);F.set(q,k);pos.set(q,[x,z]);push([g+.8*Math.hypot(x-e[0],z-e[1]),q])}}}
    const at=graph.get(k)?.[0];if(at)for(const[r,i,s]of links(at[0],at[1])){if(r.c>8&&r.c!=16||s.c>8&&s.c!=16)continue;const x=r.p[2*i],z=r.p[2*i+1],q=vkey(x,z),h=pos.get(k),g=G.get(k)+Math.hypot(x-h[0],z-h[1])*(s.c>6?1.7:s.c<5?.8:1)*(toll.f?.(s)||1);if(g<(G.get(q)??1e12)){G.set(q,g);F.set(q,k);pos.set(q,[x,z]);push([g+.8*Math.hypot(x-e[0],z-e[1]),q])}}}
  const o=[];let k=ek;if(!G.has(ek))return[];while(k!==undefined){o.push(pos.get(k));k=F.get(k)}return o.reverse()}
// lit and unlit shopfronts of the loaded blocks: [{x,y,z,w,nx,nz,p}] (js/more/fun.js hangs its shutters there)
export const shopFronts=()=>{const o=[];for(const g of chunks.values())if(g.userData?.lit)o.push(...g.userData.lit);return o};
export const chunkGroups=()=>[...chunks.values()]; // for tests
