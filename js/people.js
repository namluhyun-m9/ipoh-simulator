// People: photoreal rigged characters (Microsoft Rocketbox, MIT) moved by motion-capture clips from people/moves.bin.
import {unpack as inflate,model} from './unpack.js';import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {clone} from 'three/addons/utils/SkeletonUtils.js';import {plan,shape,ageMap,pause,perm,combed} from './folk.js';import {unpack,headMat,cardMat,clothMat,wearOf,extras,count,print} from './skin.js';export {fresh} from './folk.js';import {PHONE,move} from './body.js';import {plant} from './feet.js';
import {texture,materialColor,vec2,vec3,vec4,max,min,step,smoothstep,mix,sqrt,dot,cross,float,floor,fract,sin,uniform,uv,positionGeometry,normalGeometry,normalLocal,color} from 'three/tsl';
// id = gender_community+number, with 'o' in the number for elders
const RAW=[
 ['f_c1','tee'],['f_c2','dress'],['f_c3','tee'],['f_c4','chef'],['f_c5','clinic'],['f_c6','office'],
 ['f_co','office'],['f_c7','tee'],['f_m1','kurung'],['f_mo','kurung'],['f_i1','office'],['f_i2','clinic'],
 ['f_i3','tee'],['f_io','office'],['m_c1','jacket'],['m_c2','tee'],['m_c3','shirt'],['m_co','shirt'],
 ['m_c4','stripe'],['m_co2','shirt'],['m_m1','jacket'],['m_m2','kurung'],['m_m3','suit'],['m_m4','work'],
 ['m_mo','shirt'],['m_i1','jacket'],['m_i2','shirt'],['m_i3','shirt'],['m_io','clinic'],['m_i4','shirt']];
const MID=new Set(['f_c3','f_c4','f_c6','f_i2','m_c2','m_c3','m_m2','m_m3','m_i2','m_i3']);
export const CAST_LIST=RAW.map(([id,outfit])=>({id,g:id[0],e:id[2],a:id[3]=='o'?'o':MID.has(id)?'m':'y',outfit}));
const UNI=new Set(['f_c4','f_c5','f_i2','m_io','m_m4']); // work clothes, and the yellow safety vest of m_m4: only when asked for by id or outfit
export function castFor(l){if(l.id&&CAST_LIST.some(c=>c.id==l.id))return l.id;const near={y:'ymo',m:'myo',o:'omy'}[l.a]||'ymo',office=['office','suit','shirt','polo'].includes(l.outfit);let best=null,m=1e9;
  for(const c of CAST_LIST){if(c.g!=l.g)continue;const s=(c.e==l.e?0:40)+near.indexOf(c.a)*9+(c.outfit==l.outfit?0:office&&['office','suit','shirt'].includes(c.outfit)?1:3)+(UNI.has(c.id)&&c.outfit!=l.outfit?12:0)+(((l.variant??0)*7+(l.hair??0)*3+c.id.charCodeAt(3))%5)*.9;if(s<m){m=s;best=c.id}}return best}
const gl=new GLTFLoader(),bodies={};let moves;
const loadMoves=()=>moves??=fetch('people/moves.bin').then(inflate).then(b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const c of Object.values(h.clips))c.q=new Int16Array(b,4+n+c.o,c.n*h.bones.length*4);h.bones=h.bones.map(x=>x.replace(/ /g,'_'));return h});
const JAW=[0,0,1],LIDS=['Bip01_REyeBlinkTop','Bip01_LEyeBlinkTop'];
const HUES=[0,.09,.42,.58,.86];
// node copy of a loaded material whose colour passes through f
const recolour=(m,f)=>{const c=new T.MeshStandardNodeMaterial();T.MeshStandardMaterial.prototype.copy.call(c,m);const k=materialColor;c.colorNode=vec4(f(k.rgb),m.alphaTest?k.a:1);return c};
const span=k=>{const mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),d=mx.sub(mn).add(1e-4);return{mx,d,sat:d.div(mx.add(1e-4)),hue:k.g.sub(k.b).div(d)}};
// turns the clothes to another colour and leaves skin alone
// a coat in another colour: the picture body_k knows what is top (red), trousers (blue), and what is skin or shoe (neither), so hands, trousers and shoes keep theirs
const WHOLE=new Set(['m_m2','f_c2','f_c6','f_co','f_io']);
const footOf=id=>{const u=uv().x.sub(.5).abs(),v=uv().y;return(id[0]=='m'?max(step(.855,v).mul(step(u,.3)),step(.725,v).mul(step(v,.855)).mul(step(.195,u)).mul(step(u,.265))):step(v,.285)).mul(step(positionGeometry.y,.2))};
const wardrobe=(b,m,hue)=>recolour(m,c=>{const t=texture(b.maps.body_k,uv()),q=WHOLE.has(b.id)?max(t.r,t.b):t.r,k=sqrt(c),a=vec3(.57735),cs=Math.cos(hue*6.2832),sn=Math.sin(hue*6.2832),r=max(k.mul(cs).add(cross(a,k).mul(sn)).add(a.mul(dot(a,k)).mul(1-cs)),0);return mix(c,r.mul(r),smoothstep(.35,.65,q))});
// two small faults of the scans: a stray lock across a forehead of which only a dotted edge was drawn, and the inside of a polo collar that lay outside the picture of the shirt (a black spot)
function flaw(id,q){if(id=='f_i3'&&q.opacity){const g=q.opacity.geometry,u=g.attributes.uv,p=g.attributes.position,X=g.index.array,o=[],on=i=>u.getX(i)>.6&&u.getX(i)<.98&&u.getY(i)>.78&&u.getY(i)<.85&&p.getZ(i)>.045&&p.getY(i)<1.70;for(let i=0;i<X.length;i+=3)if(!(on(X[i])&&on(X[i+1])&&on(X[i+2])))o.push(X[i],X[i+1],X[i+2]);g.setIndex(o)}
  // the eyes of these two lie elsewhere in their picture and were painted as skin; two points beside an eye of f_i2 turned with the eyeball
  if(id=='m_i1'||id=='m_i2'||id=='f_i2'){const g=q.head.geometry.attributes,u=g.uv,B=q.head.skeleton.bones.map(b=>/_[LR]Eye$/.test(b.name)),hd=q.head.skeleton.bones.findIndex(b=>/_Head$/.test(b.name));for(let i=0;i<u.count;i++)for(let k=0;k<4;k++)if(g.skinWeight.getComponent(i,k)>.75&&B[g.skinIndex.getComponent(i,k)]){if(id!='f_i2')u.setXY(i,u.getX(i)+.0745,u.getY(i)+.216);else if(u.getY(i)<.6)g.skinIndex.setComponent(i,k,hd);break}}
  if(id=='m_c4'){const u=q.body.geometry.attributes.uv;for(let i=0;i<u.count;i++){const x=u.getX(i),y=u.getY(i);if(x>.355&&x<.39&&y>.855&&y<.9)u.setXY(i,.484+(x-.37)*.2,.505+(y-.872)*.4)}}}
export function loadBody(id){return bodies[id]??=model(gl,`people/${id}.glb`).then(g=>{const b=unpack(g,id),q=b.parts;flaw(id,q);
  if(id=='f_c3')perm(q.head.geometry).then(pause).then(ageMap).catch(()=>{}); // the grandmothers' curls and lines are made ahead, in small steps
  if(q.opacity){const G=q.opacity.geometry;if(id.startsWith('f_m')){const p=G.attributes.position,I=G.index.array;G.setIndex([...I].filter((v,k)=>p.getY(I[k-k%3])>1.5))} /* the fringe of the headscarf: ragged grey strips; a plain hem is left */else combed(G,q.head.geometry)}return b})}
// the clothes as they were photographed, for people who are not put together
const photo=b=>b.photo??=(()=>{const m=new T.MeshStandardMaterial({name:'body',map:b.maps.body_c,normalMap:b.maps.body_n,roughness:.8,metalness:0,envMapIntensity:.9});m.normalScale.set(.8,.8);return m})();
// clothes painted over the photo texture in the bind pose (metres, y up, z forward): top and bottom colours, little flowers, an apron. Skin and folds stay.
// o: {top,bot,dots,apron,flat 0..1 hides the old print, suit 1 = brown jacket and skirt model, waist, arm: sleeve end, leg: hem height, open: bare shoulders}
const DR={},hue3=h=>uniform(new T.Color(h));export function dress(P,o){if(P.plan&&typeof o=='object')return attire(P.root,P.plan,o);if(typeof o=='number')o={top:0xe9ebec,bot:o,flat:.8};const id=P.id+JSON.stringify(o);P.root.traverse(q=>{if(!q.isMesh||q.material.name!='body')return;q.material=DR[id]??=(()=>{const n=new T.MeshStandardNodeMaterial();T.MeshStandardMaterial.prototype.copy.call(n,q.material);n.name='body';const m=materialColor.rgb,k=sqrt(m),mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),d=mx.sub(mn).add(1e-4),sat=d.div(mx.add(1e-4)),h=k.g.sub(k.b).div(d),K=q.userData.from?.maps.body_k,kt=K&&texture(K,uv()),x=positionGeometry.x.abs(),y=positionGeometry.y,z=normalGeometry.z;
  let sk=step(k.g,k.r).mul(step(k.b.mul(.95),k.g)).mul(smoothstep(.12,.17,sat)).mul(smoothstep(.2,.26,mx)).mul(step(.02,h)).mul(step(h,.68));sk=o.suit?smoothstep(.43,.5,mx).mul(max(step(.46,x),step(y,.56))):sk.mul(max(step(o.arm||.2,x),max(step(y,o.leg??0),step(o.open?1.2:9,y))));
  // the picture for dyeing knows the hands and the hem of the top better than the colours of the photo do
  if(kt)sk=smoothstep(.35,.65,max(kt.r,kt.b)).oneMinus().mul(max(step(Math.min(o.arm||.2,P.id[0]=='m'?.55:.50),x),max(step(y,Math.max(o.leg??0,.2)),step(o.open?1.2:9,y))));const part=kt&&o.waist==null&&!WHOLE.has(P.id)?smoothstep(.35,.65,kt.r):smoothstep(-.004,.004,y.sub(o.waist??.98));
  const l=mix(sqrt(dot(m,vec3(.3,.59,.11))),float(.42),o.flat||0),f=l.mul(1.5).add(o.suit?.55:.38);let top=o.top!=null?hue3(o.top).mul(f):m,bot=o.bot!=null?hue3(o.bot).mul(f):m;
  if(o.dots!=null){const F=(k,R)=>{const P=positionGeometry,A=normalGeometry.abs(),g=mix(mix(P.zy,P.xy,step(A.x,A.z)),P.xz,step(max(A.x,A.z),A.y)).mul(k),c=fract(g.add(vec2(floor(g.y).mul(.5),0))).sub(.5),e=c.length();return smoothstep(R,R-.07,e.sub(sin(c.y.atan(c.x).mul(5)).mul(.045)))},dt=hue3(o.dots).mul(f);top=mix(top,dt,F(26,.26).mul(.62));top=mix(top,dt.mul(.8).add(top.mul(.2)),F(61,.2).mul(.45))}
  let col=mix(bot,top,part);col=mix(col,m,max(sk,step(y,.085)));
  if(o.apron!=null){const w=mix(.165,.105,smoothstep(1.0,1.3,y)),body=smoothstep(.0,.004,w.sub(x)).mul(smoothstep(0,.004,y.sub(.79))).mul(smoothstep(0,.004,float(1.31).sub(y))).mul(step(.12,z)),strap=smoothstep(.011,.008,x.sub(.095).abs()).mul(step(1.3,y)).mul(step(y,1.5)),tie=smoothstep(.012,.009,y.sub(1.01).abs()).mul(step(x,.22)),pk=smoothstep(.0035,.002,max(x.sub(.09).abs().mul(step(.88,y)).add(step(y,.88)),float(0)).min(y.sub(.98).abs().add(step(.09,x)))).mul(step(.88,y)).mul(step(y,.984));col=mix(col,hue3(o.apron).mul(l.mul(.55).add(.62)).mul(pk.mul(-.45).add(1)),max(body,max(strap,tie)))}
  n.colorNode=vec4(col,1);return n})()})}
// work clothes over everything, all in one colour; what comes back takes them off again
export function overall(P,c){const M=[],p=P.plan,o=p&&{...p.o};P.root.traverse(m=>{if(m.isMesh&&(m.userData.part||m.material?.name=='body'))M.push([m,m.material,m.userData.wear])});if(p){Object.assign(p.o,{dots:null,print:null,scale:1});attire(P.root,p,{top:c,bot:c,kind:9})}else dress(P,{top:c,bot:c,flat:.85});
  return()=>{if(p){for(const k in p.o)delete p.o[k];Object.assign(p.o,o)}for(const[m,q,w]of M){m.material=q;if(w!==undefined)m.userData.wear=w}}}
// Passers-by and elders are put together by js/folk.js: a head, a body, hair, a build. js/skin.js makes the skin, the hair and the cloth
// (re)paints a planned person; o may bring other colours, as the staged scenes do
function attire(root,p,o){if(o)for(const k of['top','bot','dots','apron','kind'])if(o[k]!=null)p.o[k]=o[k];if(o&&o.kind==null&&o.top!=null)p.o.kind=o.dots!=null?0:9;const[b,h]=p.from,w=wearOf(p,h,p.o);
  root.traverse(m=>{const k=m.userData.part;if(!m.isMesh||!k)return;m.userData.wear=w;m.material=k=='body'?clothMat(b,p):k=='head'?headMat(h,p):cardMat(h,p)})}
const RENT={};export function rentShoes(P,c1,c2){const L=[],id=P.plan?.body||P.id;P.root.traverse(o=>{if(!o.isMesh||!(o.userData.part=='body'||o.material?.name=='body'))return;const m=o.material,k=[m.uuid,c1,c2].join();
  const n=RENT[k]??=(()=>{const n=new T.MeshStandardNodeMaterial();T.MeshStandardMaterial.prototype.copy.call(n,m);n.name=m.name;for(const q of['positionNode','normalNode','roughnessNode','aoNode'])if(m[q])n[q]=m[q];if(m.userData.L)n.setupLightingModel=m.setupLightingModel;const c=m.colorNode?m.colorNode.rgb:materialColor.rgb,y=positionGeometry.y,z=positionGeometry.z,on=(id=='f_i2'?step(y,.085):footOf(id)).max(step(1.5,uv().x).mul(step(y,.10))),A=new T.Color(c1),B=new T.Color(c2),
    l=(m.userData.L?m.userData.L.mul(.9).clamp(0,1):smoothstep(.02,.75,sqrt(dot(materialColor.rgb,vec3(.33))))).mul(.75).add(.42),seam=smoothstep(.007,.005,z.sub(.035).add(y.sub(.05).mul(.5)).abs()),two=mix(vec3(B.r,B.g,B.b),vec3(A.r,A.g,A.b),step(0,z.sub(.035).add(y.sub(.05).mul(.5)))),q=mix(mix(two,vec3(.8,.78,.72),seam).mul(l),vec3(.62,.55,.42),step(y,.02));n.colorNode=vec4(mix(c,q,on),1);return n})();
  L.push([o,m,n]);o.material=n});return()=>{for(const[o,m,n]of L)if(o.material===n)o.material=m}}
// ---------- a phone or a cup in the right hand. The bones are not drawn, so the thing hangs beside them and copies the place of the hand
const HELD={phone:'phone',text:'phone',drink:'cup',sip:'cup',photo:'phone',read:'phone',ear:'phone'},THINGS={};const thing=n=>THINGS[n]??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.16});
  if(n=='phone'){const[X,Y,Z]=PHONE.at,ca=Math.cos(PHONE.a),sa=Math.sin(PHONE.a),px=positionGeometry.x.sub(X),pz=positionGeometry.z.sub(Z);const g=new T.BoxGeometry(14.6,.85,7.1).rotateY(-PHONE.a).translate(X,Y,Z);m.colorNode=color(0x101214);m.emissiveNode=vec3(.42,.55,.75).mul(.55).mul(step(.9,normalLocal.y)).mul(step(px.mul(ca).add(pz.mul(sa)).abs(),6.8)).mul(step(pz.mul(ca).sub(px.mul(sa)).abs(),3.2));return[g,m]}
  const g=new T.LatheGeometry([[.01,-4.4],[2.7,-4.4],[3.5,4.2],[3.25,4.2],[3.1,3],[.01,3]].map(p=>new T.Vector2(...p)),18).rotateX(Math.PI/2).translate(9.4,4.55,0);m.colorNode=mix(color(0xf0ebe0),color(0x6b4224),smoothstep(3.02,2.98,positionGeometry.z).mul(step(.7,normalLocal.z)));return[g,m]})();
const hold=P=>{const n=P.bare?null:HELD[P.over||P.pose],h=P.N.Bip01_R_Hand;P.held0=P.over||P.pose;if(P.item)P.item.visible=false;P.item=null;if(!n||!h)return;const k=P.items??={};let o=k[n];if(!o){o=k[n]=new T.Mesh(...thing(n));o.name='held';o.matrixAutoUpdate=false;o.updateMatrixWorld=o.updateWorldMatrix=()=>{o.matrixWorld.copy(h.matrixWorld)};P.root.add(o)}o.visible=true;P.item=o};
// look: {id} for a chosen person, or {g,e,a,outfit,variant} for the closest match
// o.hold=true: nothing in o moved this frame, so the hundred bones below it keep their place
export const holdable=o=>{const f=o.updateMatrixWorld;o.updateMatrixWorld=function(x){if(!o.hold)f.call(o,x)};return o};
export async function makePerson(look){const id=castFor(look),pl=plan(look,id),[b,mv,hb,ex]=await Promise.all([loadBody(pl?pl.body:id).then(b=>b.need(pl?['body_k','body_n']:look.hue||!look.id||look.wear?.top!=null||id=='f_mo'?['body_c','body_n','body_k']:['body_c','body_n'])),loadMoves(),loadBody(pl?pl.head:id).then(b=>b.need(['head_c','head_n','opacity_c'])),pl&&extras(),pl?.o.print!=null&&print(pl.o.print).catch(()=>{})]),root=new T.Group(),s=clone(b.scene),hue=pl?0:look.hue??(look.id?0:HUES[(look.variant??0)%5]);root.add(s);holdable(root);if(pl)await pause();
  const nm=o=>o.skeleton.bones.map(b=>b.name),pt=hb.parts,M={};s.traverse(o=>{if(o.isSkinnedMesh)M[o.material.name]=o});
  if(pl){pl.from=[b,hb];for(const k of['body','head','opacity']){const q=k=='body'?b.parts.body:pt[k];let o=M[k];if(!q){if(o)o.visible=false;continue}
      if(!o){o=new T.SkinnedMesh(q.geometry,q.material);const w=M.body;o.name=k;o.position.copy(w.position);o.quaternion.copy(w.quaternion);o.scale.copy(w.scale);o.castShadow=o.receiveShadow=true;w.parent.add(o);o.bind(w.skeleton,w.bindMatrix)}
      o.geometry=await shape(pl,k,q.geometry,nm(q),nm(o),{...ex,scalp:pt.head.geometry});if(!o.geometry.index.count)o.visible=false;o.userData.part=k;o.userData.from=k=='body'?b:hb;const was=count();k=='body'?clothMat(b,pl):k=='head'?headMat(hb,pl):cardMat(hb,pl);if(count()!=was)await pause()}
    attire(root,pl,look.wear?.top!=null?look.wear:null)}else{const w=wearOf({key:look.variant??0},hb),none={},m=photo(b);
  for(const k in M){const o=M[k];o.userData.wear=w;o.userData.from=k=='body'?b:hb;o.material=k=='head'?headMat(hb,none):k=='opacity'?cardMat(hb,none):hue&&id!='m_m4'?b.hues[hue]??=wardrobe(b,m,hue):m}
  if(look.wear?.top!=null)dress({id,root},look.wear);else if(id=='f_mo'){const c=look.cloth??0x3f6f7c;dress({id,root},{top:c,bot:c,dots:0xf0e4cc,arm:.51,flat:.45})}}
  /* three measures the ball round a body once, standing: a head that crouched or lay down was judged out of the picture and not drawn. One ball that holds every pose */s.traverse(o=>{if(o.isSkinnedMesh)o.boundingSphere=new T.Sphere(new T.Vector3(),135)});
  const N={};s.traverse(o=>{if(o.name.startsWith('Bip01'))N[o.name]=o});const bones=mv.bones.map(n=>N[n]),hipY=N.Bip01.position.y,P={root,plan:pl,look:{...look,id},id,g:id[0],bones,N,mv,t:Math.random()*9,sp:0,pose:'idle',hip0:hipY,scale:hipY/(id[0]=='m'?REF.m:REF.f),v:Math.random()*8|0,fade:1,from:new Float32Array(bones.length*4),fromP:new T.Vector3(),ct:Math.random()*5,blink:Math.random()*4,face:{}};
  for(const b of N.Bip01.children)if(b.isBone)b.visible=false;/* bones draw nothing, so the renderer skips them; the body meshes hang beside them */
  if(N.Bip01_MJaw)P.face.Bip01_MJaw=N.Bip01_MJaw.quaternion.clone();P.lid={};for(const n of LIDS)if(N[n])P.lid[n]=N[n].position.x;
  const h=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);root.scale.setScalar((id[0]=='m'?1:.97)+((Math.abs(h)%9)-4)*.009-(id.includes('o')?.03:0));if(pl){const k=pl.h,w=look.wear||look.fit?k*pl.w:k,a=root.scale.x;root.scale.set(a*w,a*k,a*w);N.Bip01_Head.scale.set(...pl.face)}animate(P,0);return P}
const REF={m:.888,f:.91};
// The movement itself is in js/body.js: poses, arms, eyes, feet. Names of the poses: see ARMS and CLIP there.
export {gesture,lookAt,grip,ARMS,clasp,PEN,PHONE} from './body.js';
export function animate(P,dt,speed=0){const n=P.over||P.pose;if(n!==P.held0&&!P.empty)hold(P);move(P,dt,speed);if(P.pose!='sleep'&&P.feet!==0)plant(P,dt)}
