// Trees and plants of Ipoh. Geometry and textures are baked in tex/trees/.
// loadTrees() gives the parts, makeForest() places them and swaps near and far per tree.
import {unpack,pictures} from './unpack.js';import {pic,LITE,TINY} from './lite.js';import {today} from './calendar.js';import * as T from 'three';
import{Fn,mix,uniform,attribute,texture,uv,vec2,vec3,vec4,float,bool,select,varying,varyingProperty,referenceAttribute,modelWorldMatrix,cameraWorldMatrix,cameraViewMatrix,cameraPosition,positionGeometry,positionLocal,positionPrevious,positionViewDirection,normalView,normalViewGeometry,diffuseColor,screenCoordinate,interleavedGradientNoise,specularF90}from'three/tsl';
const DIR='tex/trees/',RANGE={oilpalm:45,grass:32,hedge:45,shrub:45,bougainvillea:50,frangipani:55,banana:55,bougorange:50,bougwhite:50,ixora:45,ipoh:110},R0=80, // metres of full detail
  NEAR=TINY?.6:LITE?.8:1; // weak devices take the far picture sooner: it has two triangles
// Tecoma (Tabebuia rosea), the 'sakura' of Ipoh: Jalan Raja Ashman Shah (the old Jalan Hospital) and the field at Jalan Yeoh Ah Khoon and Jalan Carlos. Pink after the dry weeks, a green street tree for the rest of the year
// sources: emily2u.com/ipoh-cherry-blossoms and /sakura-season-ipoh-malaysia (streets, March and July); the exact days are a guess
const TECOMA=/^Jalan (Raja Ashman Shah|Yeoh Ah Khoon|Carlos)$/i;
export const blooms=({m,d})=>m==2&&d>21||m==3||m==4&&d<11||m==7&&d<21;
// the far pictures were 1.1 to 4 times as bright as the plants they stand for (S/tools/trees_match.js, mean of 9, 13 and 17:30): leaves near get this factor, the picture is divided by it
const LIFT={rain:1.38,rain2:1.57,angsana:1.6,angsana2:1.45,coconut:1.62,coconut2:1.49,oilpalm:1.41,royalpalm:1.4,banana:1.18,frangipani:1.23,bougainvillea:1.06,ipoh:1.09,ipohyoung:1.52,rainold:1.22,bougorange:1.07,bougwhite:1.06};
// shared by every plant material; the range comes from the mesh, so all kinds share a few materials
const G={t:uniform(0),w:uniform(1),cam:uniform(new T.Vector3()),on:uniform(0),r:uniform(R0).onObjectUpdate(({object})=>object.userData.range??R0),bloom:uniform(0),
  own:uniform(1).onObjectUpdate(({object})=>object.userData.own1??1)};
const IM=referenceAttribute('instanceMatrix','mat4'),instM=b=>b.object.isInstancedMesh?IM:null, // one node: each new one would take 4 of the 16 vertex inputs
  worldM=b=>{const m=instM(b);return m?modelWorldMatrix.mul(m):modelWorldMatrix},gone=vec3(0,-1e4,0);
// no two trees of a street have quite the same green: some older and yellower, some darker. Hedge pieces stay alike
const ownGreen=xz=>{const h=xz.mul(vec2(.1271,.3117)).dot(vec2(1,1)).sin().mul(437.58).fract();return mix(vec3(.80,.88,.92),vec3(1.26,1.12,.92),h)};
const fadeAt=r=>Fn((_,b)=>worldM(b).element(3).xz.distance(G.cam.xz).sub(r).add(8).div(8).saturate().mul(G.on))(); // 0 near .. 1 far
const ign=interleavedGradientNoise(screenCoordinate.xy),farMask=f=>G.on.lessThan(.5).or(ign.lessThan(f));
// alpha that keeps its coverage in the small mip levels
const cover=(a,p)=>{const q=p.mul(1024),x=q.dFdx(),y=q.dFdy();return a.mul(x.dot(x).max(y.dot(y)).max(1).log2().mul(.065).add(1))};
// sun through the leaf, brightest when looking toward the sun
class LeafLight extends T.PhysicalLightingModel{direct(d,b){super.direct(d,b);const L=d.lightDirection,k=normalView.dot(L).mul(-.65).add(.35).saturate().mul(.55).add(L.negate().dot(positionViewDirection).saturate().pow(4).mul(.9));
  d.reflectedLight.directDiffuse.addAssign(d.lightColor.mul(diffuseColor.rgb).mul(vec3(1.15,1.2,.55)).mul(k.mul(1/Math.PI)))}}
class LeafMaterial extends T.MeshStandardNodeMaterial{static get type(){return'PlantLeafMaterial'}setupLightingModel(){return new LeafLight()}
  setupSpecular(){super.setupSpecular();specularF90.assign(.12)}} // leaves in a clump never all mirror a low sun
// wind; the shadow pass uses the same movement but no cross-fade
const sway=inv=>Fn((_,b)=>{const o=worldM(b).element(3),ph=o.x.mul(.07).add(o.z.mul(.05)),gs=G.t.mul(.37).add(ph).sin().mul(.4).add(.6),y=positionGeometry.y,p=positionGeometry.mul(1.7).add(ph.mul(20)),t=G.t;
  const d=vec3(.8,0,.6).mul(y.mul(y).mul(.0007).mul(gs.add(t.mul(1.3).add(ph.mul(9)).sin().mul(.5)))).add(vec3(t.mul(2.9).add(p.x).add(p.y).sin(),t.mul(3.7).add(p.z).sin().mul(.8),t.mul(3.3).add(p.y).add(p.z).sin()).mul(attribute('aTint','vec4').w.mul(.055).mul(gs))).mul(G.w).toVar();
  if(b.needsPreviousData?.())positionPrevious.addAssign(d);
  const q=positionLocal.add(d);if(b.material.isShadowPassMaterial)return q;const f=fadeAt(G.r);return select(inv?G.on.greaterThan(.5).and(f.lessThanEqual(0)):f.greaterThanEqual(1),gone,q)})();
function plantMat(o,map,leaf,inv){const m=new(leaf?LeafMaterial:T.MeshStandardNodeMaterial)(o),c=texture(map,uv()),f=varying(fadeAt(G.r)),tint=varying(Fn((_,b)=>{const a=attribute('aTint','vec4').rgb.mul(2);return leaf?a.mul(mix(vec3(1),ownGreen(worldM(b).element(3).xz),G.own)):map.name=='bark'?a.mul(1.75):a})());
  m.colorNode=leaf?vec4(c.rgb.mul(tint),cover(c.a,uv())):c.rgb.mul(tint);if(leaf)m.normalNode=normalViewGeometry;m.positionNode=m.castShadowPositionNode=sway(inv);m.maskNode=inv?farMask(f):ign.greaterThanEqual(f);m.maskShadowNode=bool(true);return m}
// Far trees: one card turned to the camera (or to the sun in the shadow pass) with baked colour and normals.
// aBox = half width, half height, half height of the high view, atlas slot + 100 x range
// shortcut: 2 side views and 1 high view per tree, add views if close fly-overs show a jump
function cardMat(o,map,nrm){const m=new LeafMaterial(o),box=attribute('aBox','vec4'),vUv=varyingProperty('vec2','vCardUv'),vX=varyingProperty('vec3','vCardX'),vY=varyingProperty('vec3','vCardY'),vZ=varyingProperty('vec3','vCardZ'),vP=varyingProperty('float','vCardP'),vO=varyingProperty('vec3','vCardO'),vM=varyingProperty('float','vCardM'),fd=fadeAt(box.w.mul(.01).floor());
  m.positionNode=m.castShadowPositionNode=Fn((_,b)=>{const w=worldM(b).toVar(),e=b.material.isShadowPassMaterial?cameraWorldMatrix.mul(vec4(0,0,1,0)).xyz:cameraPosition.sub(w.element(3).xyz).sub(vec3(0,box.y,0)).normalize();
    const v=vec3(w.element(0).xyz.dot(e),w.element(1).xyz.dot(e),w.element(2).xyz.dot(e)).normalize().toVar(),hi=v.y.greaterThan(.36),sx=v.x.abs().greaterThan(v.z.abs()),fl=select(hi,float(1),select(select(sx,v.x,v.z).lessThan(0),float(-1),float(1))).toVar();
    const cz=vec3(v.x,select(hi,v.y,float(0)),v.z.add(1e-4)).normalize().toVar(),cx=vec3(0,1,0).cross(cz).normalize().toVar(),cy=cz.cross(cx).toVar(),p=positionGeometry,s=box.w.mod(100).floor();
    vUv.assign(vec2(s.mod(2).mul(3).add(select(hi,float(2),select(sx,float(1),float(0)))),s.mul(.5).floor()).add(.5).add(vec2(p.x.mul(fl),p.y.negate()).mul(.488)).mul(vec2(170/1024,170/1530)));
    vP.assign(box.x.lessThan(0).select(G.bloom,0));vO.assign(ownGreen(w.element(3).xz));vM.assign(box.w.fract());const view=a=>cameraViewMatrix.mul(vec4(w.mul(vec4(a,0)).xyz,0)).xyz;vX.assign(view(cx).mul(fl));vY.assign(view(cy));vZ.assign(view(cz));
    const l=vec3(0,box.y,0).add(cx.mul(p.x.mul(box.x.abs()))).add(cy.mul(p.y.mul(select(hi,box.z,box.y)))),i=instM(b),q=(i?i.mul(vec4(l,1)).xyz:l).toVar();if(b.needsPreviousData?.())positionPrevious.assign(q);
    return select(G.on.greaterThan(.5).and(fd.lessThanEqual(0)),gone,q)})();
  const c=texture(map,vUv),n=texture(nrm,vUv).xyz.mul(2).sub(1);const leafy=c.g.sub(c.b.mul(1.25)).mul(30).saturate(),lum=c.g.mul(.9).add(.2),pink=vec3(1,.5,.72).mul(lum);
  m.colorNode=vec4(mix(c.rgb.mul(mix(vec3(1),vO,leafy)).mul(vM),pink,leafy.mul(vP)),cover(c.a,vUv));m.normalNode=vX.mul(n.x).add(vY.mul(n.y)).add(vZ.mul(n.z)).normalize();m.maskNode=farMask(varying(fd));m.maskShadowNode=bool(true);return m}

export async function loadTrees(){
  const tex=(n,srgb,wrap)=>{const t=new T.Texture();pictures.push(fetch(pic(DIR+n+'.webp')).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{t.image=i;t.needsUpdate=true}).catch(e=>console.warn('tree picture',n,e.message)));t.name=n;t.flipY=false;t.anisotropy=wrap?8:4;if(srgb)t.colorSpace=T.SRGBColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
  const[ab,leaf,frond,bark,barkN,stem,far,farN]=await Promise.all([fetch(DIR+'trees.bin').then(unpack),tex('leaf',1),tex('frond',1),tex('bark',1,1),tex('bark_n',0,1),tex('stem',1,1),tex('far',1),tex('far_n')]);
  const hl=new DataView(ab).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,hl))),base=4+hl;
  const leafO={alphaTest:.42,side:T.DoubleSide,roughness:.7,envMapIntensity:.7},frondM=plantMat({...leafO,roughness:.6},frond,1);
  const mats={leaf:plantMat(leafO,leaf,1),frond:frondM,grass:frondM,bark:plantMat({normalMap:barkN,normalScale:new T.Vector2(1.1,-1.1),roughness:.95},bark),stem:plantMat({roughness:.85},stem)},core=plantMat(leafO,leaf,1,true),card=cardMat({...leafO,roughness:.8},far,farN);
  const kinds={};let slot=0;
  for(const[name,k]of Object.entries(meta)){const r=Math.round((RANGE[name]||R0)*NEAR),near=[],farP=[],bs=new T.Sphere(new T.Vector3(0,k.h/2,0),Math.hypot(k.h/2,k.r)+.5);
    for(const[m,o,nv,ni,...bb]of k.parts){let p=base+o;const g=new T.BufferGeometry(),q=new Uint16Array(ab.slice(p,p+=nv*6)),P=new Float32Array(nv*3);for(let i=0;i<P.length;i++)P[i]=bb[i%3]+q[i]/65535*(bb[3+i%3]-bb[i%3]);
      const uv=new Float32Array(nv*2),n=new Int8Array(ab.slice(p,p+=nv*4)),u=new Int16Array(ab.slice(p,p+=nv*4));for(let i=0;i<u.length;i++)uv[i]=u[i]/2047;
      g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(n,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2));const ti=new Uint8Array(ab.slice(p,p+=nv*4)),up=m=='leaf'||m=='frond'?LIFT[name]||1:1;if(up>1)for(let i=0;i<ti.length;i++)if(i%4<3)ti[i]=Math.min(255,ti[i]*up);g.setAttribute('aTint',new T.BufferAttribute(ti,4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(ab.slice(p,p+=ni*2)),1));g.boundingSphere=bs;near.push({geo:g,mat:mats[m]})}
    // a hedge is long, not round, so its far version is the solid core of the near one
    if(name=='hedge'||name=='ixora'){const g=near[0].geo.clone(),a=g.attributes.position,c=g.attributes.aTint;g.setIndex([...near[0].geo.index.array.slice(0,30)]);for(let i=0;i<20;i++){a.setXYZ(i,a.getX(i),a.getY(i)*1.1,a.getZ(i)*1.25);name=='ixora'?c.setXYZW(i,1,.62,.6,0):c.setXYZW(i,.86,.80,.8,0)}g.boundingSphere=bs;farP.push({geo:g,mat:core})}
    else if(name!='grass'){const g=new T.BufferGeometry(),hh=k.h/2*.643+k.r*.766,box=[];for(let i=0;i<4;i++)box.push(k.r,k.h/2,hh,slot+100*r+Math.min(.98,1/(LIFT[name]||1)));slot++;
      g.setAttribute('position',new T.Float32BufferAttribute([-1,1,0,1,1,0,1,-1,0,-1,-1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new T.Float32BufferAttribute(8,2));g.setAttribute('aBox',new T.Float32BufferAttribute(box,4));g.setIndex([0,3,1,1,3,2]);g.boundingSphere=bs;farP.push({geo:g,mat:card,box:box.slice(0,4)})}
    kinds[name]={near,far:farP,height:k.h,radius:k.r,range:r}}
  { // the same tree in flower: leaf cards take the pale blossom of the atlas in pink, one in seven stays a leaf.
    const g0=kinds.angsana2,near=g0.near.map(p=>{if(p.mat!=mats.leaf)return p;const g=p.geo.clone(),u=g.attributes.uv,a=g.attributes.aTint;for(let i=0;i<u.count;i+=4){if(i/4%7==3)continue;let x0=9,x1=-9,y0=9,y1=-9,l=0;for(let j=i;j<i+4;j++){x0=Math.min(x0,u.getX(j));x1=Math.max(x1,u.getX(j));y0=Math.min(y0,u.getY(j));y1=Math.max(y1,u.getY(j))}
        for(let j=i;j<i+4;j++){u.setXY(j,.004+.242*(u.getX(j)-x0)/(x1-x0),.803+.194*(u.getY(j)-y0)/(y1-y0));const q=Math.min(1,.45+.55*a.getY(j)/.4);a.setXYZW(j,.86*q,.36*q,.55*q,a.getW(j))}}return{geo:g,mat:p.mat}}),
      far=g0.far.map(p=>{const box=p.box.slice();box[0]*=-1;return{...p,box}});kinds.tecoma={...g0,near,far}}
  return{kinds,tick(time,wind=1,cam){G.t.value=time;G.w.value=wind;if(cam)G.cam.value.copy(cam)}}}

// One pool of full-detail plants around the camera, and one far card per tree in each map chunk.
// add(items) -> group to put in the chunk; item = [kind,x,y,z,turn,scale,heightScale?]. drop(group) when the chunk goes.
export function makeForest(scene,trees){const K=trees.kinds,sets=new Set(),pool={},o=new T.Object3D(),at=new T.Vector3(1e9,0,0);let dirty=true,was=0;G.on.value=1;
  const mesh=(p,n,shadow,range,own=1)=>{const m=new T.InstancedMesh(p.geo,p.mat,n);m.userData.range=range;m.userData.own1=own;m.castShadow=shadow;return m};
  const put=(m,i,t)=>{o.position.set(t[1],t[2],t[3]);o.rotation.y=t[4];o.scale.set(t[5],t[6]??t[5],t[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
  return{add(items){const g=new T.Group(),by={};for(const t of items)(by[t[0]]??=[]).push(t);g.userData.plants=by;
    const add=(p,l)=>{const m=mesh(p,l.length,false,K[l[0][0]].range);m.receiveShadow=false;if(!p.box)m.userData.own1=0;l.forEach((t,i)=>put(m,i,t));m.computeBoundingSphere();g.add(m);return m},cards=[];let c;
    for(const k in by)for(const p of K[k].far)if(p.box){c=p;cards.push(...by[k])}else add(p,by[k]);
    if(c){const q=new T.BufferGeometry(),box=new Float32Array(cards.length*4),h=Math.max(...cards.map(t=>K[t[0]].height))/2;for(const n of['position','normal','uv'])q.setAttribute(n,c.geo.attributes[n]);q.setIndex(c.geo.index);cards.forEach((t,i)=>box.set(K[t[0]].far[0].box,i*4)); // every round plant of the chunk in one draw
      q.setAttribute('aBox',new T.InstancedBufferAttribute(box,4));q.boundingSphere=new T.Sphere(new T.Vector3(0,h,0),Math.hypot(h,14)+1);add({...c,geo:q},cards).userData.own=true}sets.add(g);dirty=true;return g},
    drop(g){sets.delete(g);for(const m of g.children){if(m.userData.own)m.geometry.dispose();m.dispose()};dirty=true},
    update(cam,time,wind=1){trees.tick(time,wind,cam);const pink=blooms(today)?1:0;if(pink!=G.bloom.value||pink!=was){G.bloom.value=was=pink;dirty=true}if(!dirty&&at.distanceToSquared(cam)<4)return;at.copy(cam);dirty=false;const L={};
      for(const g of sets)for(const k in g.userData.plants){const r=(K[k].range+2)**2,n=k=='tecoma'&&!pink?'angsana2':k;for(const t of g.userData.plants[k]){const d=(t[1]-cam.x)**2+(t[3]-cam.z)**2;if(d<r)(L[n]??=[]).push(t);}}
      for(const k in{...pool,...L}){const l=L[k]||[];let P=pool[k];if(!P||P[0].instanceMatrix.count<l.length){P?.forEach(m=>{scene.remove(m);m.dispose()});P=pool[k]=K[k].near.map(p=>{const m=mesh(p,Math.ceil(l.length*1.5)+4,k!='grass',K[k].range,/hedge|ixora/.test(k)?0:1);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m})}
        for(const m of P){m.count=l.length;m.visible=l.length>0;l.forEach((t,i)=>put(m,i,t));m.instanceMatrix.needsUpdate=true}}}}}

// What grows where. Returns forest items for one map chunk.
// o={x,z,size, free(x,z,r) no wall or road within r, area(x,z) map kind (1 park, 2 pitch, 3 cemetery, 4 forest, 5 plantation, 6 quarry, -1 none), H, water(x,z), dens buildings in the chunk, roads [[road,i0,i1]], parks [{k,p}], quality}
// The city's namesake (Antiaris toxicaria): the young tree planted in 2018 in the garden between the railway station and the town hall.
// The tall buttressed form ('ipoh') grows only in forest at the foot of the hills.
export const IPOH_TREE={x:79.3,z:30.9};
// planting of the station square: [kind, metres along the station front, metres out from it, turn, scale, height scale, height above the station floor]. Bed and pots are in js/lm/station.js
const SQ={x:27.7,z:-6.9,ry:1.112},SQUARE=[...[-6.8,-4.1,-1.4,1.3,4,6.7].flatMap((x,i)=>[['hedge',x-.7,33.35,0,1,.42,.88],[i%2?'ixora':'hedge',x-.7,34.25,PI1(i),1,.36,.88]]),...[-1,1].flatMap(s=>[...[0,1,2,3,4].map(i=>['hedge',-.75+s*(4.6+i*2.35),26.6,i*3.1416,.95,.62]),['ixora',-.75+s*3.9,28.4,1.571,.8,.7],['frangipani',-.75+s*23,40,s,1.35],['frangipani',-.75+s*17.5,32.6,2+s,1.15],['shrub',-.75+s*11.6,34,s*2,.62],
  ...[-.67,.67].map(a=>['bougainvillea',-.75+s*Math.cos(a)*10.3,46.6+Math.sin(a)*10.3,a*4+s,.36,.36,1.55])]),...[6,7.7,9.3].flatMap((z,i)=>[-61.3,-58.8].map((x,j)=>[j==i%2?'ixora':'hedge',x,z,0,.98,.7]))];
function PI1(i){return i*3.1416}
const inSquare=(x,z)=>{const c=Math.cos(SQ.ry),s=Math.sin(SQ.ry),u=x-SQ.x,v=z-SQ.z,a=u*c-v*s+.75,b=u*s+v*c;return b>24&&b<72&&Math.abs(a)<(b>58?8:15)}; // paving, steps and the view of the dome stay open
const PADANG=[329.2,-141.9,472.3,-100.5,501.4,-199.8,358.3,-241.1]; // old rain trees stand around the field
export const TRUNK={ipoh:1.5,ipohyoung:1.75,rainold:1.15,bougorange:.9,bougwhite:.9,ixora:.6,rain:.8,rain2:.75,angsana:.4,angsana2:.35,tecoma:.3,coconut:.28,coconut2:.28,oilpalm:.55,royalpalm:.32,banana:.6,frangipani:.2,bougainvillea:.9,shrub:.7,hedge:.6}; // collision radius
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},pick=(l,h)=>l[Math.floor(h*l.length)%l.length];
const BIG={ipoh:6,ipohyoung:4,rainold:6.5,rain:5,rain2:4.5,angsana:3.6,angsana2:3,tecoma:3,coconut:1.5,coconut2:1.5,royalpalm:1.5,oilpalm:3};
const WILD=['angsana','angsana2','angsana','rain2','coconut','angsana','banana','angsana2'],PARK=['rain','rain2','angsana','rain','royalpalm','frangipani','angsana2','rain2'],GRAVE=['frangipani','frangipani','rain2','shrub'],
  TOWN=['angsana2','bougainvillea','frangipani','shrub','angsana2','royalpalm','shrub'],KAMPUNG=['angsana2','banana','coconut2','frangipani','bougainvillea','coconut','angsana','shrub','banana','rain2'],SMALL=['shrub','bougainvillea','frangipani','banana'];
// A generator, so the caller can spread the work: const items=yield*plant(o)
export function*plant(o){const I=[],{x:ox,z:oz,size:C,area,H}=o,inC=(x,z)=>x>=ox&&x<ox+C&&z>=oz&&z<oz+C,free=(x,z,r)=>!inSquare(x,z)&&o.free(x,z,r),boug=h=>h<.55?'bougainvillea':h<.8?'bougorange':'bougwhite',
  put=(k,x,z,h,s=1)=>I.push([k=='bougainvillea'?boug(hs(x*.37,z)):k,x,H(x,z)-(k=='ipoh'?.5:.05),z,h*6.283,s*(.85+.3*hs(h*91,x))]);
  if(inC(IPOH_TREE.x,IPOH_TREE.z))I.push(['ipohyoung',IPOH_TREE.x,H(IPOH_TREE.x,IPOH_TREE.z)-.03,IPOH_TREE.z,1.2,1]);
  for(const[k,a,b,t,s,h=s,y]of SQUARE){const c=Math.cos(SQ.ry),q=Math.sin(SQ.ry),x=SQ.x+a*c+b*q,z=SQ.z-a*q+b*c;if(inC(x,z))I.push([k,x,y===undefined?H(x,z)-.03:H(SQ.x,SQ.z)+y,z,t+SQ.ry,s,h])}
  for(let i=0;i<4;i++){const p=PADANG,j=(i+1)%4,a=p[2*i],b=p[2*i+1],d=p[2*j]-a,e=p[2*j+1]-b,l=Math.hypot(d,e),n=Math.round(l/19);for(let k=0;k<n;k++)for(const w of[3,-3]){const s=(k+.5)*l/n,x=a+d*s/l+e/l*w,z=b+e*s/l-d/l*w;if(!inC(x,z)||!free(x,z,1.5))continue;put('rainold',x,z,hs(x,z),.9);break}}
  const lawn=(x,z)=>Math.hypot(x-78,z-19)<27; // open lawn: only low flowering shrubs near the ipoh tree
  const old=I.slice(),apart=(x,z)=>old.every(t=>Math.hypot(t[1]-x,t[3]-z)>10);
  for(const[r,i0,i1]of o.roads){if(r.c<1||r.c>6)continue;const h=hs(r.p[0],r.p[1]),tec=TECOMA.test(r.n||'');if(!tec&&r.c>4&&h>.55)continue; // street trees, one species a street
    const kind=tec?'tecoma':h<.12?'royalpalm':r.c<5?(h<.5?'rain':'angsana'):(h<.3?'angsana':'angsana2'),gap=kind=='rain'?17:kind=='royalpalm'?9:tec?10:12;let acc=0;
    for(let i=i0;i<i1;i++){const p=r.p,a=p[2*i],b=p[2*i+1],d=p[2*i+2]-a,e=p[2*i+3]-b,l=Math.hypot(d,e);for(let s=(gap-acc%gap)%gap;s<l;s+=gap)for(const sd of[-1,1]){const w=r.w+2.9,x=a+d*s/l-e/l*sd*w,z=b+e*s/l+d/l*sd*w,q=hs(x,z);if(q>.86||!free(x,z,.5)||o.built?.(x,z)||o.water(x,z)||!apart(x,z)||lawn(x,z))continue;put(kind=='rain'&&(q<.4||!free(x,z,3))?'rain2':kind,x,z,q,kind[0]=='r'&&kind!='royalpalm'?.85:.95)}acc+=l}}
  // bougainvillea along the middle of dual roads: two one-way roads side by side, running opposite ways
  // measured here because free() works in 2 m steps, too coarse for a median
  const clear=(x,z)=>o.roads.every(([r,j0,j1])=>{for(let j=j0;j<j1;j++){const u=r.p[2*j],v=r.p[2*j+1],f=r.p[2*j+2]-u,g=r.p[2*j+3]-v,t=Math.max(0,Math.min(1,((x-u)*f+(z-v)*g)/(f*f+g*g||1)));if(Math.hypot(u+f*t-x,v+g*t-z)<r.w+(r.c>6?.8:2))return false}return true});
  const dual=o.roads.filter(([r])=>r.c<5&&r.f&4);for(const[r,i0,i1]of dual){yield;let acc=0;for(let i=i0;i<i1;i++){const p=r.p,a=p[2*i],b=p[2*i+1],l=Math.hypot(p[2*i+2]-a,p[2*i+3]-b)||1,d=(p[2*i+2]-a)/l,e=(p[2*i+3]-b)/l;for(let s=(3-acc%3)%3;s<l;s+=3){const x=a+d*s,z=b+e*s;let m=1e9,X,Z;
    for(const[q,j0,j1]of dual)if(q!=r)for(let j=j0;j<j1;j++){const u=q.p[2*j],v=q.p[2*j+1],f=q.p[2*j+2]-u,g=q.p[2*j+3]-v,L=Math.hypot(f,g)||1;if((f*d+g*e)/L>-.9)continue;const t=Math.max(0,Math.min(1,((x-u)*f+(z-v)*g)/L/L)),D=Math.hypot(u+f*t-x,v+g*t-z),gap=D-r.w-q.w;if(gap>4.2&&gap<14&&D<m){m=D;const k=(r.w+gap/2)/D;X=x+(u+f*t-x)*k;Z=z+(v+g*t-z)*k}}
    if(m<1e9&&inC(X,Z)&&!o.water(X,Z)&&clear(X,Z)&&I.every(t=>Math.hypot(t[1]-X,t[3]-Z)>2.3))I.push([boug(hs(Math.floor((acc+s)/40),r.p[0])),X,H(X,Z)-.05,Z,hs(X,Z)*6.283,.7+.2*hs(Z,X)])}acc+=l}}
  const n=o.quality?460:170;for(let i=0;i<n;i++){if(i%60==59)yield;const x=ox+hs(i+ox*.0292,oz*.004)*C,z=oz+hs(i*1.7+oz*.0124,ox*.004+.5)*C;if(!free(x,z,0))continue;const k=area(x,z),y=H(x,z),hill=y>85&&o.dens<8;let pr=hill||k==4?1:k==1?.38:k==2||k==5?0:k==3?.3:k==6?.05:o.dens>60?.32:o.dens>15?.55:.6;const h=hs(x,z);if(hs(i,ox+oz)>pr||o.water(x,z))continue;
    let m=pick(hill||k==4?WILD:k==1?PARK:k==3?GRAVE:o.dens>60?TOWN:o.dens>8?KAMPUNG:WILD,h);if(y>52&&y<130&&(k==4||o.dens<8)&&hs(h,z)<.04)m='ipoh';if(BIG[m]&&!free(x,z,BIG[m]))m=pick(SMALL,h*7%1);if(lawn(x,z)){if(h>.45)continue;m='bougainvillea'}if(!hill&&k!=4&&I.some(t=>Math.hypot(t[1]-x,t[3]-z)<1.3*((BIG[t[0]]||1)+(BIG[m]||1))))continue;put(m,x,z,hs(z,x))} // crowns stay apart except in forest
  if(o.parks.some(a=>a.k==5))for(let i=0;i<C/8;i++,yield)for(let j=0;j<C/9;j++){const x=ox+i*8+4,z=oz+j*9+(i%2)*4.5;if(area(x,z)==5&&free(x,z,2.5)&&!o.water(x,z))put('oilpalm',x+hs(x,z)*.8,z,hs(z,x))} // oil palms stand in staggered rows
  for(const a of o.parks){if(a.k!=1||a.p.length>400||hs(a.p[0],a.p[1])>.4)continue;const p=a.p,m=p.length/2;for(let i=0;i<m;i++){const q=(i+1)%m,x0=p[2*i],z0=p[2*i+1],d=p[2*q]-x0,e=p[2*q+1]-z0,l=Math.hypot(d,e);for(let s=1;s<l-1;s+=2){const x=x0+d*s/l,z=z0+e*s/l;if(inC(x,z)&&free(x,z,1))I.push([hs(p[1],p[0])<.45?'ixora':'hedge',x,H(x,z)-.05,z,Math.atan2(-e,d),1])}}}
  if(o.quality)for(let i=0;i<260;i++){if(i%30==29)yield;const x=ox+hs(i,ox*.013+oz)*C,z=oz+hs(i+.5,oz*.017+ox)*C,k=area(x,z);if(k==2||k==6||!free(x,z,1))continue;for(let j=0;j<6;j++){const a=j*2.4+i,q=Math.sqrt(j+hs(i,j))*1.15,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(inC(X,Z)&&free(X,Z,0)&&!o.water(X,Z))put('grass',X,Z,hs(X,Z),.6+.45*hs(Z,X))}}
  return I}
