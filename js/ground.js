// Ground surfaces: asphalt, pavement with covered drains, kerbs, grass and earth, river. Node materials for the
// geometry that world.js builds. All share two textures: tex/ground/g.webp, unpacked into one array of 8 layers, and one small noise.
// A layer holds slope x, slope z, height and brightness, so a surface costs one texture read. The last layer is wear.
// Everything in them is made for this game or CC0 (Poly Haven concrete).
import {LITE} from './lite.js';import * as T from 'three';
import {Fn,If,Loop,uniformArray,uniform,texture,attribute,property,output,select,float,int,vec2,vec3,vec4,mix,step,smoothstep,fract,floor,abs,min,max,sin,exp,sign,dot,cross,normalize,length,clamp,inverseSqrt,reflect,fwidth,dFdx,dFdy,positionWorld,cameraPosition,cameraViewMatrix,normalViewGeometry,normalWorldGeometry,positionView,materialColor} from 'three/tsl';

/** wet 0 dry .. 1 after rain; rain 0..1 drops falling now (rings in the puddles); time in seconds */
export const wet=uniform(0),rain=uniform(0),time=uniform(0);
/** open roofs near by (petrol stations, market halls): the floor below stays dry. at: middle x,z and half sizes; to: way of the first side x,z; n: how many of the four count. js/more/weather.js sets them */
export const roofs={at:uniformArray([0,1,2,3].map(()=>new T.Vector4(0,0,-9,-9)),'vec4'),to:uniformArray([0,1,2,3].map(()=>new T.Vector4(1,0,0,0)),'vec4'),n:uniform(0,'int')};
// how wet a place is: rain is blown in for nearly a metre
const wetAt=xz=>{const k=wet.toVar();If(roofs.n.greaterThan(0).and(wet.greaterThan(.01)),()=>{Loop({start:int(0),end:roofs.n,type:'int',condition:'<'},({i})=>{const b=roofs.at.element(i),t=roofs.to.element(i),q=xz.sub(b.xy).toVar();k.mulAssign(smoothstep(-.9,.2,max(abs(dot(q,t.xy)).sub(b.z),abs(q.x.mul(t.y).sub(q.y.mul(t.x))).sub(b.w))))})});return k};
/** For the mirror in js/post.js: every ground surface writes 1 - w * waterInAlpha into the alpha of its pixel. w: 0 dry or not ground, up to .25 a damp film
 *  (roads, pavement, kerb tops, yards), .25 to 1 standing water, 1 the river. post.js sets 64, so that light added on top cannot hide it; 0 when drawing straight to the screen. */
export const waterInAlpha=uniform(0);
const ASPHALT=0,GRASS=1,SOIL=2,CONC=3,PAVER=4,GRAVEL=5,WATER=6,WEAR=7;

// ---------- textures ----------
const arr=(n,s=1,data=new Uint8Array(4*n).fill(128))=>{const t=new T.DataArrayTexture(data,s,s,n);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=s>1?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=s>1;t.anisotropy=4;t.needsUpdate=true;if(LITE&&s>1)t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};/* 8 MB, and the graphics card has them */return t};
const GT=texture(arr(8));
// four channels of soft noise with features of 1/8, 1/16 and 1/32 of the picture (blue: 1/64)
const noise=(()=>{const n=256,d=new Uint8Array(n*n*4),h=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},G=(c,s)=>{const g=Float32Array.from({length:c*c},(_,i)=>h(i,s));return(x,y)=>{const a=x/n*c,b=y/n*c,i=a|0,j=b|0,e=(i+1)%c,f=(j+1)%c;let u=a-i,v=b-j;u*=u*(3-2*u);v*=v*(3-2*v);return(g[j*c+i]*(1-u)+g[j*c+e]*u)*(1-v)+(g[f*c+i]*(1-u)+g[f*c+e]*u)*v}},o=[8,16,32,8,16,32,64,8,16,64].map((c,i)=>G(c,i+21));
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++){d[k++]=255*(o[0](x,y)*.5+o[1](x,y)*.3+o[2](x,y)*.2);d[k++]=255*(o[3](x,y)*.5+o[4](x,y)*.3+o[5](x,y)*.2);d[k++]=255*o[6](x,y);d[k++]=255*(o[7](x,y)*.45+o[8](x,y)*.3+o[9](x,y)*.25)}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=1;t.needsUpdate=true;return t})();
/** Call once and await before the first frame. size 512 saves three quarters of the memory on phones. Every device starts with g0, a picture of 64 kB, and calls it again for the full one (1.3 or 2.8 MB); gap: ms of rest between two pieces of work */
let big=null;/* the full picture may be asked for before it is put to use */export const askGround=()=>big??=new T.ImageLoader().loadAsync(new URL('../tex/ground/g.webp',import.meta.url).href).then(async i=>{await i.decode?.().catch(()=>{});return i},e=>{big=null;throw e});
export async function loadGround(size=1024,file='g',gap=0){const im=await(file=='g'?askGround():new T.ImageLoader().loadAsync(new URL('../tex/ground/g0.webp',import.meta.url).href));if(file=='g')big=null;const c=document.createElement('canvas'),Z=size*size,m=size-1;c.width=c.height=size;
  // grey squares, 4 in a row: heights of layers 0..6, alligator cracks, brightness of layers 0..5, long cracks, stains, puddle relief
  const x=c.getContext('2d',{willReadFrequently:true}),S=im.width/4,cell=i=>{x.drawImage(im,i%4*S,(i>>2)*S,S,S,0,0,size,size);return x.getImageData(0,0,size,size).data},N=new Uint8Array(Z*32),GAIN=[5.6,4.6,8,2.2,6,14.8,48];
  for(let i=0;i<7;i++){if(gap)await new Promise(r=>setTimeout(r,gap));const d=cell(i),o=i*Z*4,g=GAIN[i]*size/1024/510;let h=new Float32Array(Z);for(let k=0;k<Z;k++)h[k]=d[4*k];
    if(i==WATER)for(let n=0;n<3;n++){const b=new Float32Array(Z);for(let y=0,k=0;y<size;y++){const u=(y-1&m)*size,v=(y+1&m)*size;for(let x=0;x<size;x++,k++)b[k]=(h[k]+h[u+x]+h[v+x]+h[y*size+(x-1&m)]+h[y*size+(x+1&m)])/5}h=b}
    const a=i<6?cell(8+i):null; // the canvas is used again: h is already a copy
    for(let y=0,k=0;y<size;y++){const u=(y-1&m)*size,v=(y+1&m)*size,w=y*size;if(gap&&y%160==159)await new Promise(r=>setTimeout(r,gap));for(let x=0;x<size;x++,k++){const p=(h[w+(x-1&m)]-h[w+(x+1&m)])*g,b=(h[u+x]-h[v+x])*g,l=127.5/Math.sqrt(1+p*p+b*b),q=o+4*k;N[q]=127.5+p*l;N[q+1]=127.5+b*l;N[q+2]=h[k];N[q+3]=a?a[4*k]:255}}}
  [7,14,15,16].forEach((i,j)=>{const d=cell(i);for(let k=0;k<Z;k++)N[7*Z*4+4*k+j]=d[4*k]});
  const old=GT.value;GT.value=arr(8,size,N);old.dispose()}

// ---------- shader kit ----------
/** the map of heights seen from above that js/sky.js keeps: map = its picture, at = (centre x, centre z, 1/size, height of the zero). Under a station, a mall porch or a five-foot way the ground stays dry */
export const tops={map:texture(new T.RenderTarget(1,1,{type:T.HalfFloatType}).texture),at:uniform(new T.Vector4(0,0,0,0))};
const P=positionWorld,inv=x=>float(1).sub(x),sat=x=>clamp(x,0,1),nz=p=>texture(noise,p.div(8)).toVar(),nz0=p=>texture(noise,p.div(8)).level(0),h1=n=>fract(sin(float(n).mul(127.1)).mul(43758.5453)),h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453)),lum=c=>dot(c,vec3(.3,.55,.15));
// the wet share at this pixel. A roof is an even surface over the head: 1.2 m to all sides it lies at nearly the same height. The crown of a tree does not, and lets the rain through
const wetHere=property('float','gWet'),shelter=()=>{const k=float(1).toVar(),u=P.xz.sub(tops.at.xy).mul(tops.at.z).add(.5).toVar(),H=q=>tops.map.sample(q).level(0).r.mul(40),e=tops.at.z.mul(1.2).toVar();
  If(wet.greaterThan(.02).and(tops.at.z.greaterThan(0)).and(u.x.min(u.y).greaterThan(.01)).and(u.x.max(u.y).lessThan(.99)),()=>{const h=H(u).toVar();If(h.greaterThan(P.y.sub(tops.at.w).add(2.1)),()=>{const f=q=>smoothstep(1,.6,abs(H(u.add(q)).sub(h)));k.assign(inv(f(vec2(e,0)).mul(f(vec2(e.negate(),0))).mul(f(vec2(0,e))).mul(f(vec2(0,e.negate())))))})});return k};
// Deep water (o.k 1): js/post.js mirrors what stands round it. The blurred sky of the environment would lie over that picture like milk, so it goes as far as the mirror reaches
// Where there is no such picture (light devices, far off) the low part of the sky is darkened to the trees on the bank: without them water looks like a sheet of tin
export const deepK=property('float','gK');const deepN=property('vec3','gN');class Clear extends T.LightingNode{setup(b){const up=reflect(normalize(P.sub(cameraPosition)),normalize(normalWorldGeometry.add(deepN))).y,bank=mix(vec3(.26,.32,.21),vec3(1),smoothstep(.05,.30,up)),there=step(1,waterInAlpha).mul(smoothstep(-115,-72,positionView.z));
  b.context.radiance.mulAssign(mix(vec3(1),mix(bank,vec3(.08),there),deepK))}}
const surface=(opts,fn,deep)=>{const m=new T.MeshStandardNodeMaterial(opts),o={r:property('float','gR'),m:property('float','gM'),n:property('vec3','gN'),w:property('float','gW'),k:deepK};if(deep){m.setupLightMap=()=>new Clear();m.userData.deep=true} // userData.deep: js/sky.js
  m.colorNode=Fn(()=>{wetHere.assign(wetAt(P.xz).mul(shelter()));o.r.assign(.9);o.m.assign(0);o.n.assign(vec3(0));o.w.assign(0);if(deep)o.k.assign(0);return vec4(max(fn(o),vec3(0)),1)})();m.roughnessNode=o.r;m.metalnessNode=o.m;m.normalNode=normalize(normalViewGeometry.add(cameraViewMatrix.mul(vec4(o.n,0)).xyz));m.outputNode=vec4(output.rgb,output.a.sub(o.w.mul(waterInAlpha)));return m};
// one read of a layer: n slope, h height, s brightness (stored as a root, so dark parts stay fine)
const layer=(L,uv)=>{const t=GT.sample(uv).depth(int(L)).toVar();return{n:t.xy.mul(2).sub(1),h:t.z,s:t.w.mul(t.w)}};
const wear=uv=>GT.sample(uv).depth(int(WEAR));
// the pattern is pushed about by slow noise, so its squares never line up
const drift=(p,m)=>p.add(m.ga.mul(1.7));
// directions in the ground plane (x,z) in which u grows, for slopes that are drawn in road coordinates
const along=(p,u)=>{const a=dFdx(p),b=dFdy(p),q=vec2(dFdx(u).mul(b.y).sub(dFdy(u).mul(a.y)),dFdy(u).mul(a.x).sub(dFdx(u).mul(b.x))).mul(sign(a.x.mul(b.y).sub(a.y.mul(b.x))));return q.mul(inverseSqrt(max(dot(q,q),1e-12))).toVar()};
// the same on any surface, as world vectors
const frame=u=>{const N=normalWorldGeometry,a=dFdx(P),b=dFdy(P),ua=dFdx(u),ub=dFdy(u),s=sign(dot(cross(a,b),N)),A=cross(b,N),B=cross(N,a),t=A.mul(ua.x).add(B.mul(ub.x)).mul(s),q=A.mul(ua.y).add(B.mul(ub.y)).mul(s),k=inverseSqrt(max(max(dot(t,t),dot(q,q)),1e-12));return[t.mul(k).toVar(),q.mul(k).toVar()]};
// painted or cut line of half width h at distance d, as the share of the pixel (width w) that it covers: never flickers
const line=(d,h,w)=>sat(float(h).sub(d).div(w).add(.5)).mul(min(1,float(h).mul(2).div(w)));
// Height of standing water before local dips, about 0..1: wide basins from the noise, their winding shore from the wear layer. m = noise at p/10, w = wear at p/6.4
const low=(m,w)=>m.r.mul(.80).add(w.a.mul(.20)),flood=(l,soft,w=wetHere)=>smoothstep(0,soft,l.sub(mix(.88,.592,w))).mul(smoothstep(.02,.2,w));
/** where rain water stands (0..1) at world position (x,z): js/post.js can use it for its mirror pass */
export const puddle=xz=>flood(low(nz0(xz.mul(.1)),wear(xz.div(6.4)).level(0)),.014,wetAt(xz).toVar());
// rings of falling drops, as a slope
const rings=p=>{const one=(q,o)=>{const c=floor(q).toVar(),r=h2(c.add(o)).toVar(),t=fract(time.mul(1.35).add(r.mul(7))).toVar(),v=fract(q).sub(vec2(h1(r.mul(91)),h1(r.mul(57))).mul(.4).add(.3)).toVar(),d=max(length(v),.001).toVar(),e=d.sub(t.mul(.3));return v.div(d).mul(sin(e.mul(95)).mul(exp(e.mul(e).mul(-900))).mul(inv(t)).mul(step(d,.3)))};return one(p.mul(3.1),0).add(one(p.mul(4.7).add(.37),9)).mul(rain).toVar()};
// Water on a surface. Damp: darker, with a tight sheen on the grain, more in the hollows. Standing (pud): flat and mirror-smooth.
const soak=(o,a,pud,d,p,h,{dark=.5,film=.34,flat=.2,mirror=1}={})=>{const wt=wetHere,damp=wt.mul(inv(pud)).toVar();
  o.r.assign(mix(o.r,min(o.r,h.mul(.20).sub(.08).add(film)),damp.mul(.92)));o.n.mulAssign(inv(damp.mul(flat)));
  If(pud.greaterThan(.004),()=>{const s=vec2(0).toVar();If(d.lessThan(24),()=>{const w=nz0(p.mul(1.7).add(time.mul(.35)));s.assign(w.rg.sub(.5).mul(rain.mul(.05).add(.008)));If(rain.greaterThan(.02),()=>{s.addAssign(rings(p).mul(.35).mul(inv(smoothstep(6,24,d))))})});
    o.n.assign(mix(o.n,vec3(s.x,0,s.y),pud));o.r.assign(mix(o.r,clamp(d.div(400),.04,.14),pud));o.m.mulAssign(inv(pud))});
  o.w.assign(max(wt.mul(mirror),pud).mul(.25).add(pud.mul(.75)));return a.mul(mix(1,dark,wt)).mul(mix(vec3(1),vec3(.60,.58,.53),pud))};

// ---------- road ----------
/** aR = (metres from the centre line, metres along, half width, class), aQ = (distance to a junction, one way) */
export const roadMat=(lift=2)=>surface({polygonOffset:true,polygonOffsetFactor:-lift,polygonOffsetUnits:-lift},o=>{
  const R=attribute('aR','vec4').toVar(),Q=attribute('aQ','vec2').toVar(),x=R.x,l=R.y,w=R.z,c=R.w,p=P.xz.toVar(),ux=abs(x).toVar(),d=length(P.sub(cameraPosition)).toVar(),fx=max(fwidth(x),.002).toVar(),fl=max(fwidth(l),.002).toVar(),ma=max(fx,fl).toVar();
  const walk=step(8.5,c).mul(step(c,12.5)).toVar(),dirt=step(12.5,c).mul(step(c,15.5)).toVar(),rail=step(16.5,c).toVar(),tar=inv(max(max(walk,dirt),rail)).toVar(),isTar=tar.greaterThan(.5);
  // every texture read, up front: wide noise, small noise, noise drawn out along the road, wear, and the surface itself in two sizes
  const m=nz(p.mul(.1)),n=nz(p.mul(.37)),nl=nz(vec2(x.mul(1.3).add(w.mul(3)),l.mul(.06))),W=wear(p.div(6.4)).toVar(),dp=drift(p,m),ex=along(p,x),el=along(p,l),isWalk=walk.greaterThan(.5);
  const L=select(isTar,ASPHALT,select(rail.greaterThan(.5),GRAVEL,select(isWalk,PAVER,SOIL))),S=layer(L,select(isWalk,vec2(x,l),dp).div(select(dirt.greaterThan(.5),2.4,1.6))),S2=layer(L,vec2(dp.y,dp.x.negate()).div(5.3));
  const a=vec3(0).toVar(),h=S.h.toVar(),sl=S.n.toVar(),dip=float(0).toVar(),lane=abs(ux.sub(select(w.greaterThan(3),w.mul(.5),0))).toVar(),tk=abs(lane.sub(.78)).div(.36),rut=exp(tk.mul(tk).negate()).toVar(),edge=w.sub(ux).toVar();
  If(isTar,()=>{const far=smoothstep(4,22,d).toVar(),junc=smoothstep(2,9,Q.x).toVar(),track=rut.mul(junc).mul(step(2.3,w)).mul(nl.r.mul(.9).add(.45)).toVar();
    // bitumen and stones: bleached grey where old, blue-black where young. The wide copy keeps a grain where the fine one melts away
    const age=smoothstep(.34,.64,m.g.mul(.7).add(n.g.mul(.3))).toVar(),s=S.s.mul(.62).add(.11).add(S2.s.sub(.287).mul(far.mul(.45).add(.12))).toVar();
    a.assign(mix(vec3(.225,.226,.230),vec3(.50,.488,.462),age).mul(s).mul(n.r.mul(.34).add(W.a.mul(.22)).add(.72)));sl.addAssign(S2.n.yx.mul(vec2(-1,1)).mul(far.mul(.35).add(.18)));
    a.mulAssign(inv(track.mul(.17)));o.r.assign(float(.93).sub(track.mul(.13)).sub(smoothstep(.62,.72,S.s).mul(.5)));sl.mulAssign(inv(track.mul(.35)));dip.addAssign(track.mul(.055));
    // repaired pieces: square cuts and a long strip where a cable was laid, with a poured seam
    const pc=floor(l.div(14)).toVar(),hp=h2(vec2(pc,floor(w.mul(10).add(.5)))).toVar(),hq=h1(hp.mul(17)).toVar(),wob=n.b.sub(.5).mul(.03).toVar(),ph=vec2(h1(hp.mul(3)).mul(.8).add(.4),h1(hp.mul(5)).mul(3.4).add(.8)),pe=abs(vec2(x.sub(hq.sub(.5).mul(w).mul(1.35)),fract(l.div(14)).sub(.5).mul(14))).sub(ph),pd=max(pe.x,pe.y).add(wob).toVar(),pon=step(.52,hp).mul(step(9,Q.x)).toVar();
    const sc=h1(floor(l.div(61)).add(floor(w.mul(7)).mul(3))).toVar(),sd=abs(x.sub(w.mul(.62).mul(sign(sc.sub(.75))))).sub(.32).add(wob).toVar(),son=step(.5,sc).mul(step(3,w)).mul(junc).toVar(),ins=max(sat(pd.div(fx).negate().add(.5)).mul(pon),sat(sd.div(fx).negate().add(.5)).mul(son)).toVar(),seam=max(line(abs(pd),.016,ma).mul(pon),line(abs(sd),.013,fx).mul(son)).toVar();
    const fresh=mix(.21,.40,step(.6,fract(hp.mul(7.7).add(sc)))).toVar();a.assign(mix(a,vec3(1,.995,.985).mul(fresh).mul(s.mul(.8).add(.06)).mul(W.a.mul(.3).add(.85)),ins.mul(.9)));dip.addAssign(ins.mul(hq.sub(.35)).mul(.05));
    // cracks: alligator skin where the road is tired, long ones elsewhere, some sealed with black tar. The texture holds the distance to the crack, so the edges stay sharp
    const tired=smoothstep(.46,.60,n.g.mul(.40).add(m.a.mul(.62))).mul(track.mul(.5).add(.6)).mul(inv(ins)).toVar(),lc=inv(W.g).mul(.10).toVar(),old=smoothstep(.29,.38,m.b.mul(.4).add(m.g.mul(.6))).mul(inv(ins)).toVar(),shut=smoothstep(.50,.53,m.r.mul(.6).add(m.a.mul(.4))).toVar();
    const ck=max(line(inv(W.r).mul(.03),tired.mul(.0055),ma),line(lc,h.mul(-.004).add(.008),ma).mul(old).mul(inv(shut))).toVar();
    a.mulAssign(inv(ck.mul(.80)));h.subAssign(ck.mul(.5));o.r.assign(mix(o.r,.98,ck));a.mulAssign(inv(smoothstep(.55,1,W.r).mul(tired).mul(.16)));
    seam.assign(max(seam,line(lc,n.b.mul(.018).add(.026),ma).mul(shut).mul(old)));a.assign(mix(a,vec3(.021,.021,.023),seam.mul(.92)));o.r.assign(mix(o.r,.55,seam));sl.mulAssign(inv(seam.mul(.72)));
    // oil: a dripped line down the middle of the lane, heavier near junctions; pale dust in the hollows, more of it along the kerb
    const drip=exp(lane.mul(lane).mul(-7)).mul(inv(smoothstep(4,40,Q.x)).mul(.6).add(.5)),oil=max(smoothstep(.25,.85,W.b).mul(smoothstep(.45,.62,nl.g).mul(.8).add(drip.mul(.5))),drip.mul(smoothstep(.42,.75,nl.g)).mul(.55)).toVar();a.mulAssign(inv(oil.mul(.52)));o.r.subAssign(oil.mul(.25));
    const kd=smoothstep(.75,.05,edge.add(W.a.sub(.5).mul(.55))).mul(junc),dust=max(smoothstep(.52,.75,n.a.mul(.5).add(m.b.mul(.25)).add(W.a.mul(.25))).mul(.22).mul(inv(track)),kd.mul(n.r.mul(.6).add(.35))).toVar();a.assign(mix(a,vec3(.205,.180,.145).mul(S2.s.mul(.5).add(.75)),dust.mul(smoothstep(.95,.35,h).mul(.75).add(.25))));dip.addAssign(smoothstep(1.2,.1,edge).mul(.07));
    // lane paint, white and yellow, as a skin with an edge, worn off by wheels and by the stones under it
    const one=Q.y.greaterThan(.5),dash=max(ux.sub(.06),abs(fract(l.div(9)).sub(.2)).mul(9).sub(1.8)),solid=abs(ux.sub(.13)).sub(.05),town=step(.5,h2(floor(vec2(p.x.add(p.y.mul(.3)),p.y.sub(p.x.mul(.3))).div(230)))).mul(step(1.5,c)).mul(step(c,5.5)).toVar();
    const cen=select(c.lessThan(3.5),select(one,dash,solid),select(c.lessThan(5.5),dash,9)),ew=min(cen,select(c.lessThan(4.5),abs(edge.sub(.38)).sub(.055).add(town.mul(9)),9)).toVar(),ey=min(abs(edge.sub(.30)).sub(.05),abs(edge.sub(.50)).sub(.05)).add(inv(town).mul(9)).toVar(),near=min(ew,ey).toVar();
    If(near.lessThan(ma.add(.03)),()=>{const chip=W.a.mul(.42).add(n.a.mul(.30)).add(n.b.mul(.18)).sub(h.mul(.16)).sub(track.mul(.08)).sub(ins.mul(.10)).sub(.17).toVar(),on=smoothstep(7,9,Q.x).mul(step(c,6.5)).mul(inv(ck)).mul(inv(seam)).toVar(),keep=smoothstep(-.03,.03,chip).mul(on).toVar(),q=sat(near.div(fx).negate().add(.5)).mul(min(1,float(.1).div(fx))).mul(keep).toVar();
      const rim=line(abs(near.sub(.004)),.006,fx).mul(on).mul(smoothstep(-.02,.05,chip)).mul(.5);a.mulAssign(inv(rim));
      a.assign(mix(a,mix(vec3(.60,.355,.045),vec3(.62,.61,.57),step(ew,ey)).mul(n.r.mul(.3).add(.70)).mul(h.mul(.22).add(.86)).mul(inv(track.mul(.18))).mul(smoothstep(0,.10,chip).mul(.14).add(.86)),q.mul(.95)));o.r.assign(mix(o.r,.62,q));sl.mulAssign(inv(q.mul(.5)));h.assign(mix(h,h.mul(.6).add(.45),q))});
    // manholes and kerb gullies
    const mh=h1(floor(l.div(31)).mul(1.7).add(floor(w.mul(7)))).toVar(),mp=vec2(x.sub(mh.sub(.5).mul(w).mul(1.1)),fract(l.div(31)).sub(.5).mul(31).add(mh.mul(6))).toVar(),mr=length(mp).toVar(),gp=vec2(edge.sub(.24),fract(l.div(23)).sub(.5).mul(23)).toVar(),iron=float(0).toVar(),fine=inv(smoothstep(.012,.045,ma)).toVar();
    If(mr.lessThan(.47).and(mh.greaterThan(.5)).and(w.greaterThan(2.5)),()=>{const disc=r=>sat(float(r).sub(mr).div(ma).add(.5)),lid=disc(.31).toVar(),gv=vec2(mp.x.add(mp.y),mp.x.sub(mp.y)).mul(11).toVar(),g=abs(fract(gv).sub(.5)).toVar(),stud=smoothstep(.22,.30,max(g.x,g.y)).toVar(),rg=smoothstep(.02,.0,abs(mr.sub(.26))).toVar();
      a.assign(mix(a,vec3(.21,.20,.185).mul(S2.s.mul(.7).add(.75)),disc(.42).mul(.92)));a.assign(mix(a,vec3(.095,.080,.068).mul(mix(.8,stud.mul(.6).add(.45),fine)).mul(n.b.mul(.5).add(.75)),lid));a.mulAssign(inv(line(abs(mr.sub(.315)),.009,ma).mul(.9)));a.mulAssign(inv(line(abs(mr.sub(.42)),.005,ma).mul(.6)));
      const b=vec2(sign(fract(gv.x).sub(.5)).mul(step(g.y,g.x)),sign(fract(gv.y).sub(.5)).mul(step(g.x,g.y))).mul(smoothstep(.18,.24,max(g.x,g.y))).mul(smoothstep(.34,.28,max(g.x,g.y))).toVar(),k=vec2(b.x.add(b.y),b.x.sub(b.y)).mul(.5).mul(fine).add(mp.div(mr.max(.01)).mul(rg.mul(.25)));sl.assign(mix(sl.mul(inv(disc(.42).mul(.5))),ex.mul(k.x).add(el.mul(k.y)),lid));iron.assign(lid);h.assign(mix(h,.35,lid))});
    If(abs(gp.x).lessThan(.21).and(abs(gp.y).lessThan(.31)).and(c.lessThan(6.95)).and(Q.x.greaterThan(8)),()=>{const bar=smoothstep(.30,.44,abs(fract(gp.y.mul(14)).sub(.5)).mul(2)),ins=step(abs(gp.x),.155).mul(step(abs(gp.y),.26));a.assign(mix(vec3(.115,.095,.080).mul(n.b.mul(.6).add(.7)),vec3(.005),mix(.55,inv(bar),fine).mul(ins)));a.mulAssign(inv(max(line(abs(abs(gp.x).sub(.20)),.008,fx),line(abs(abs(gp.y).sub(.30)),.008,fl)).mul(.85)));iron.assign(.7);sl.mulAssign(.3);dip.subAssign(.5)});
    o.r.assign(mix(o.r,.46,iron));o.m.assign(iron.mul(.55))
  }).Else(()=>{o.r.assign(.94);
    // paved lanes, laterite tracks, railway
    const T0=mix(vec3(1.02,.92,.82),vec3(1.14,.62,.46),step(.55,h2(floor(p.div(140)))));a.assign(mix(vec3(.019,.037,.037),vec3(.498,.485,.472),S.s).mul(T0).mul(n.r.mul(.5).add(.72)).mul(W.a.mul(.3).add(.85)).mul(inv(smoothstep(.3,.9,W.b).mul(.35))));
    const weed=dirt.mul(max(exp(lane.mul(lane).mul(-14)),smoothstep(.35,0,edge))).mul(smoothstep(.42,.6,W.a.mul(.6).add(n.g.mul(.4)))).toVar();a.assign(mix(a,mix(vec3(.145,.034,.003),vec3(.54,.265,.134),S.s).mul(mix(vec3(.62,.72,.80),vec3(.9),m.g)).mul(n.r.mul(.5).add(.72)).mul(inv(rut.mul(.18))),dirt));a.assign(mix(a,vec3(.085,.10,.030).mul(S2.s.add(.5)),weed.mul(.8)));dip.addAssign(rut.mul(.09).mul(dirt));
    const slp=sat(abs(fract(l.div(.62)).sub(.5)).mul(-.62).add(.125).div(fl).add(.5)).mul(step(ux,1.02)).mul(rail).toVar(),rl=line(abs(ux.sub(.5)),.036,fx).mul(rail).toVar(),rust=smoothstep(1,.35,ux).mul(rail);
    a.assign(mix(a,mix(vec3(.002,0,0),vec3(.48,.455,.424),S.s).mul(n.r.mul(.4).add(.8)),rail));a.assign(mix(a,a.mul(vec3(1.15,.86,.68)),rust.mul(.6)));a.assign(mix(a,vec3(.26,.25,.235).mul(n.b.mul(.5).add(.7)),slp.mul(.92)));a.assign(mix(a,vec3(.33,.31,.29),rl));sl.mulAssign(inv(max(slp.mul(.8),rl)));o.m.assign(rl.mul(.9));o.r.assign(mix(o.r,.28,rl));dip.subAssign(rail);
    sl.assign(mix(sl,ex.mul(sl.x).add(el.mul(sl.y)),walk))});
  o.n.assign(vec3(sl.x,0,sl.y));
  const pud=flood(low(m,W).add(dip).sub(h.sub(.55).mul(.03)),d.mul(.0012).add(.010)).toVar();return soak(o,a,pud,d,p,h,{dark:mix(.48,.6,walk),film:.32})});

// ---------- paint that other files lay on the road (crossings, bays, arrows) ----------
/** opts as for MeshStandardMaterial. The paint leaves the alpha of the picture alone, where the ground has written its water: so a puddle runs over a painted line and mirrors there too. In rain it gets darker and smooth like the road under it */
export const paintMat=opts=>{const m=new T.MeshStandardNodeMaterial({...opts,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),w=property('float','pW');
  m.colorNode=Fn(()=>{w.assign(0);If(wet.greaterThan(.01),()=>{w.assign(wetAt(P.xz).mul(shelter()));w.addAssign(flood(low(nz0(P.xz.mul(.1)),wear(P.xz.div(6.4)).level(0)),.03,w))});return vec4(materialColor.rgb.mul(mix(1,.58,min(w,1))).mul(mix(1,.72,max(w.sub(1),0))),materialColor.a)})();m.roughnessNode=mix(float(opts.roughness??.8),.3,min(w,1));return m};

// ---------- pavement ----------
/** same aR as the road; metres out from the carriageway: kerb zone, covered drain (slabs, some gratings), then paving */
export const walkMat=()=>surface({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1},o=>{
  const R=attribute('aR','vec4').toVar(),l=R.y,ax=abs(R.x).sub(R.z).toVar(),p=P.xz.toVar(),d=length(P.sub(cameraPosition)).toVar(),fx=max(fwidth(R.x),.002).toVar(),fl=max(fwidth(l),.002).toVar(),ma=max(fx,fl).toVar(),m=nz(p.mul(.1)),n=nz(p.mul(.45)),W=wear(p.div(6.4)).toVar(),ex=along(p,ax),el=along(p,l);
  const zone=floor(vec2(p.x.add(p.y.mul(.21)),p.y.sub(p.x.mul(.21))).div(95)).toVar(),kind=h2(zone).toVar(),brick=step(.38,kind).toVar(),drain=step(.24,ax).mul(step(ax,.80)).mul(step(R.w,6.5)).toVar(),pv=brick.mul(step(.80,ax)).toVar(),cast=inv(brick).mul(step(.8,ax)).toVar();
  const S=layer(select(pv.greaterThan(.5),PAVER,CONC),vec2(ax,l).div(select(pv.greaterThan(.5),1.6,2.4)).add(select(pv.greaterThan(.5),vec2(0),m.ga.mul(.6)))),h=S.h.toVar(),sl=S.n.mul(mix(.8,1,pv)).toVar();
  // interlocking bricks in red, charcoal and buff areas, faded by sun and feet; or cast concrete
  const tone=select(kind.greaterThan(.78),vec3(.95,.88,.77),select(kind.greaterThan(.56),vec3(1.22,.60,.43),vec3(1.0,.70,.55))),a=mix(mix(vec3(.138,.124,.105),vec3(.519,.523,.503),S.s),mix(vec3(.019,.037,.037),vec3(.498,.485,.472),S.s).mul(mix(tone,vec3(lum(tone)).mul(1.10),m.g.mul(.55))),pv).toVar();
  // squares of .6 m: joints with depth, sunk or tilted corners, some corners broken off
  const sq=vec2(ax.sub(.8),l).div(.6).toVar(),si=floor(sq),sh=h2(si.add(3)).toVar(),e2=fract(sq).sub(.5).toVar(),jd=float(.5).sub(abs(e2)).mul(.6).toVar(),ch=n.b.sub(.45).max(0).mul(.018).add(smoothstep(.72,.95,fract(sh.mul(19).add(step(0,e2.x).mul(.37)).add(step(0,e2.y).mul(.61)))).mul(sat(float(.075).sub(jd.x.add(jd.y)).mul(4)))).toVar(),j=min(jd.x,jd.y).sub(ch).toVar(),jt=line(j,.004,ma).mul(cast).toVar(),bev=smoothstep(.022,.004,j).mul(cast).toVar();
  a.mulAssign(mix(1,sh.mul(.30).add(.80),cast));a.mulAssign(inv(jt.mul(.80)));a.mulAssign(inv(bev.mul(.22)));h.subAssign(bev.mul(.55));
  const near=inv(smoothstep(6,22,d)).toVar();sl.addAssign(sign(e2).mul(step(jd,jd.yx)).mul(bev.mul(.6)).add(vec2(fract(sh.mul(7)),fract(sh.mul(13))).sub(.5).mul(.035).mul(cast)).mul(near));
  // drain: precast slabs with lifting holes, every seventh or so an iron grating; a missing corner here and there
  const s=l.div(.6),q=fract(s).toVar(),hs=h1(floor(s).mul(1.3).add(floor(R.z.mul(9)))).toVar(),gt=step(.86,hs).mul(drain).toVar(),ends=min(q,inv(q)).mul(.6).toVar(),side=min(abs(ax.sub(.24)),abs(ax.sub(.80))).toVar(),chip=n.b.sub(.45).max(0).mul(.022).add(smoothstep(.55,.95,fract(hs.mul(23).add(step(.5,q).mul(.4)).add(step(.52,ax).mul(.7)))).mul(sat(float(.09).sub(ends.add(side)).mul(5)))).toVar(),jn=min(ends,side).sub(chip).toVar(),gap=line(jn,.009,ma).mul(drain).toVar();
  a.assign(mix(a,a.mul(hs.mul(.42).add(.72)),drain));
  If(drain.greaterThan(.5),()=>{const hole=line(length(vec2(max(abs(ax.sub(.52)).sub(.045),0),abs(q.sub(.5)).mul(.6).sub(.17))),.022,ma).mul(inv(gt)),fine=inv(smoothstep(.010,.04,fx)),bar=smoothstep(.36,.5,abs(fract(ax.mul(22)).sub(.5)).mul(2)),grate=mix(vec3(.105,.080,.062).mul(n.b.mul(.6).add(.7)),vec3(.004),mix(.62,bar,fine).mul(step(.035,ends)).mul(inv(line(abs(ends.sub(.15)),.012,fl))));
    a.assign(mix(a,grate,gt));const lip=smoothstep(.030,.006,jn).mul(inv(gt)).toVar();a.mulAssign(inv(lip.mul(.25)));a.assign(mix(a,vec3(.010,.010,.009),max(gap,hole).mul(.95)));o.m.assign(gt.mul(.5));
    sl.addAssign(vec2(sign(ax.sub(.52)).mul(step(side,ends)),sign(q.sub(.5)).mul(step(ends,side))).mul(lip).mul(.7).add(vec2(fract(hs.mul(7)),fract(hs.mul(13))).sub(.5).mul(.05).mul(inv(gt))).mul(near));h.subAssign(lip.mul(.5))});
  // dirt: water marks near the drain, moss in the shade of the edge, chewing gum and drips, cracks
  const grime=smoothstep(.42,.70,n.g.mul(.45).add(m.a.mul(.30)).add(W.a.mul(.27))).toVar();a.assign(mix(a,a.mul(vec3(.52,.50,.44)),grime.mul(.65)));a.mulAssign(inv(smoothstep(.3,.9,W.b).mul(.45)));
  const bad=smoothstep(.50,.60,m.g).mul(inv(pv)).mul(inv(gt)).toVar(),ck=line(inv(W.g).mul(.10),h.mul(-.003).add(.006),ma).mul(bad).toVar();a.mulAssign(inv(ck.mul(.78)));
  const moss=smoothstep(.55,.72,n.r.mul(.45).add(W.a.mul(.35)).add(smoothstep(.2,0,abs(ax.sub(.82))).mul(.16)).add(bev.mul(.14)).add(float(.5).sub(h).mul(.40))).mul(inv(gt)).toVar();a.assign(mix(a,vec3(.055,.068,.022).mul(S.s.add(.6)),moss.mul(.55)));
  a.assign(mix(a,mix(vec3(.138,.124,.105),vec3(.519,.523,.503),S.s).mul(.55),step(ax,.24).mul(.8)));
  o.r.assign(mix(.92,.55,gt).sub(inv(grime).mul(.10)));const v=ex.mul(sl.x).add(el.mul(sl.y)).mul(inv(gt.mul(.8)));o.n.assign(vec3(v.x,0,v.y));
  const pud=flood(low(m,W).sub(.03).sub(h.sub(.5).mul(.07)).add(jt.mul(.03)),d.mul(.0012).add(.010)).mul(inv(max(gt,gap))).toVar();return soak(o,a,pud,d,p,h,{dark:.55,film:.36})});

// ---------- kerb ----------
/** for the kerb strips that world.js writes with Writer: aU = (metres along, 0 at the front foot or front edge .. .1), aK.w > 0 = painted, aC.a = occlusion */
export const kerbMat=()=>surface({},o=>{
  const K=attribute('aK','vec4').mul(255).toVar(),U=attribute('aU','vec2').toVar(),ao=attribute('aC','vec4').a,u=U.x,p=P.xz,d=length(P.sub(cameraPosition)).toVar(),top=step(.5,normalWorldGeometry.y).toVar(),y=U.y.mul(mix(1.15,1.4,top)).toVar(),q=vec2(u.add(K.y.mul(3.1)),y.add(top.mul(.2))).toVar(),fu=max(fwidth(u),.002).toVar(),n=nz(q.mul(vec2(1.1,3))),n3=nz(vec2(u.mul(.35),y.mul(6).add(K.y))),S=layer(CONC,q.div(1.5)),W=wear(q.div(vec2(3.2,1.6))).toVar(),[eu,ev]=frame(U);
  const a=mix(vec3(.138,.124,.105),vec3(.519,.523,.503),S.s).mul(n.r.mul(.5).add(.72)).toVar(),e=mix(float(.115).sub(y),y,top).toVar(),blk=floor(u),hb=h1(blk.add(K.y)).toVar(),je=min(fract(u),inv(fract(u))).toVar();
  // corners broken off at the joints
  const br=smoothstep(.6,.95,fract(hb.mul(17).add(step(.5,fract(u)).mul(.37)))).mul(sat(float(.07).sub(je.add(e.max(0).mul(1.3))).mul(9))).toVar(),jw=je.sub(br.mul(.05)).toVar();
  // paint lasts on the face, goes first on the front edge, where tyres rub, and at the joints
  const lost=smoothstep(.030,.0,e).mul(.30).add(smoothstep(.03,.0,je).mul(.12)).add(W.a.mul(.42)).add(n.a.mul(.26)).add(n.g.mul(.30)).add(hb.mul(.10)).add(S.h.mul(-.12)).add(br).toVar(),on=step(.5,K.w).mul(smoothstep(.69,.64,lost)).toVar(),fw=max(fwidth(u),.001),t=fract(u.mul(.5)),wh=sat(abs(t.sub(.5)).sub(.25).mul(-2).div(fw).add(.5)),white=mix(.5,wh,sat(inv(fw.mul(.8))));
  a.mulAssign(inv(br.mul(.35)));a.assign(mix(a,mix(vec3(.030,.030,.031),vec3(.64,.63,.58),white).mul(n.b.mul(.25).add(.84)),on.mul(.94)));a.mulAssign(inv(line(abs(lost.sub(.665)),.006,.02).mul(step(.5,K.w)).mul(.35)));o.r.assign(mix(.93,.58,on));
  // rubber streaks along the face, splash dirt at the foot, moss in the joints
  a.assign(mix(a,vec3(.035,.034,.034),smoothstep(.55,.72,n3.g).mul(inv(top)).mul(.6)));a.assign(mix(a,vec3(.12,.098,.072),smoothstep(.05,.0,y.add(W.a.sub(.5).mul(.03))).mul(inv(top)).mul(.75)));a.mulAssign(inv(smoothstep(.40,.7,n.g).mul(.38)));
  a.assign(mix(a,vec3(.024,.026,.016),line(jw.sub(n.b.sub(.45).max(0).mul(.012)),.005,fu).mul(.9)));
  const sl=S.n;o.n.assign(eu.mul(sl.x.add(sign(fract(u).sub(.5)).mul(smoothstep(.02,.004,jw)).mul(.6))).add(ev.mul(sl.y)).add(vec3(0,1,0).mul(smoothstep(.022,0,e).mul(.7).mul(inv(top)))));return soak(o,a.mul(ao.mul(.5).add(.5)),float(0).toVar(),d,p,S.h,{dark:.62,film:.36,mirror:top})});

// ---------- grass, earth, concrete yards, hills and the river ----------
// ---- the Kinta: middle of the water every 100 m from z -1200 to 1800, from the map (js/data tiles). x, slope dx/dz, metres run so far: ripples, silt and foam follow the bends downstream (south)
const KX=[1362,1208,1099,1003,925,848,776,707,656,619,629,667,690,747,799,786,751,704,494,342,273,242,222,184,116,53,-12,-74,-137,-203,-280],KS=(()=>{let r=0;return KX.map((x,i)=>{const a=KX[Math.max(0,i-1)],b=KX[Math.min(30,i+1)];if(i)r+=Math.hypot(100,x-KX[i-1]);return new T.Vector4(x,(b-a)/(i&&i<30?200:100),r,0)})})(),kinta=uniformArray(KS,'vec4');
// where a point lies in its river: q = (metres from the middle, metres downstream), F = way of the flow. Other rivers: straight south
const inRiver=p=>{const u=clamp(p.y.add(1200).div(100),0,29.999).toVar(),i=int(floor(u)).toVar(),f=fract(u).toVar(),A=kinta.element(i).toVar(),B=kinta.element(i.add(1)).toVar(),D=B.x.sub(A.x),g=inv(f),
    x=mix(A.x,B.x,f).add(f.mul(g).mul(A.y.mul(100).sub(D).mul(g).sub(B.y.mul(100).sub(D).mul(f)))),t=mix(A.y,B.y,f).toVar(),c=inverseSqrt(t.mul(t).add(1)).toVar(),a=p.x.sub(x).mul(c).toVar(),on=step(abs(a),70).mul(step(abs(p.y.sub(300)),1500)).toVar();
  return{q:mix(p,vec2(a,mix(A.z,B.z,f)),on).toVar(),F:mix(vec2(0,1),vec2(t.mul(c),c),on).toVar()}};
// one ring here and there in a grid of cells: a fish that comes up, a fruit that falls. sp = lives a second, share = how many cells have one
const plop=(p,sp,share)=>{const c=floor(p).toVar(),r=h2(c.add(4)).toVar(),k=time.mul(sp).add(r.mul(7)).toVar(),t=fract(k).toVar(),v=fract(p).sub(.5).toVar(),d=max(length(v),.001).toVar(),e=d.sub(t.mul(.3)).toVar();return v.div(d).mul(sin(e.mul(95)).mul(exp(e.mul(e).mul(-900))).mul(inv(t)).mul(step(h1(floor(k).mul(.37).add(r.mul(91))),share)))};
// rain on open water: small rings near by, larger ones between them; further off only the rough skin of the water tells it
const drops=(o,n,p,d)=>If(rain.greaterThan(.02),()=>{If(d.lessThan(46),()=>{n.addAssign(rings(p).mul(.55).add(rings(p.mul(.42).add(.7)).mul(.5)).mul(smoothstep(46,12,d)))});o.r.addAssign(rain.mul(.13))});
// the reads give their own mip steps, so that they may stand inside If
const wave=(q,dx,dy,k,L,v)=>GT.sample(q.sub(vec2(0,time.mul(v))).div(L)).depth(int(WATER)).grad(dx.div(L),dy.div(L)).xy.mul(2).sub(1).mul(k);
// Brown water of the Kinta: colour and slope. shore 0 in the middle .. 1 at the bank. Dry days: olive brown; after rain: milky brown with silt, and more of it swims by
const river=(o,p,dx,dy,d,shore)=>{const far=smoothstep(25,320,d).toVar(),{q,F}=inRiver(p),N=vec2(F.y,F.x.negate()),g=v=>vec2(dot(v,N),dot(v,F)).toVar(),gx=g(dx),gy=g(dy),t=time;
  // lanes of silt drawn out along the flow, smooth water between ruffled water, slow boils
  const lane=nz0(vec2(q.x.div(1.7),q.y.sub(t.mul(.42)).div(13))).toVar(),big=nz0(vec2(q.x.div(6),q.y.sub(t.mul(.3)).div(22)).add(lane.r.mul(.35))).toVar(),ruf=smoothstep(.38,.62,big.g).mul(.8).add(.35).mul(inv(shore.mul(.6))).toVar();
  const w=wave(q,gx,gy,.5,5.3,.36).add(wave(q.yx.mul(vec2(-1,1)).add(vec2(t.mul(.62),0)),gx.yx.mul(vec2(-1,1)),gy.yx.mul(vec2(-1,1)),.42,1.9,.05).yx.mul(vec2(1,-1))).add(wave(q,gx,gy,.25,31,.22)).mul(ruf).mul(mix(.17,.05,far)).toVar(),n=N.mul(w.x).add(F.mul(w.y)).toVar();
  o.r.assign(mix(.05,.19,far));drops(o,n,p,d);o.k.assign(1);o.n.assign(vec3(n.x,1,n.y).sub(normalWorldGeometry));
  const c=mix(mix(vec3(.070,.064,.030),vec3(.122,.094,.046),big.r),vec3(.165,.112,.060),shore).toVar();c.assign(mix(c,vec3(.225,.142,.074),wet.mul(.62)));c.mulAssign(smoothstep(.3,.72,lane.g).mul(mix(.42,.60,wet)).add(.74));
  // foam in thin broken threads, more of it by the bank and after rain
  If(d.lessThan(70),()=>{const s=nz0(vec2(q.x,q.y.sub(t.mul(.42))).mul(vec2(5.2,2.6))).toVar(),th=smoothstep(.045,.0,abs(lane.r.sub(.52))).mul(smoothstep(.45,.7,big.b)).add(smoothstep(.35,.7,shore).mul(smoothstep(1,.8,shore)).mul(.5)).toVar();c.assign(mix(c,vec3(.40,.35,.26),th.mul(smoothstep(.50,.68,s.r)).mul(wet.mul(.3).add(.38)).mul(smoothstep(70,30,d))))});
  return c};
// Water that stands: the lake and the pond of the park, basins. Smooth as glass, with patches where the air touches it, a fish now and then, a few leaves
const still=(o,p,dx,dy,d,a,b,life)=>{const t=time,far=smoothstep(20,200,d),air=nz0(p.div(11).add(vec2(t.mul(.03),t.mul(.018)))).toVar(),k=smoothstep(.46,.66,air.r).mul(.85).add(.13).toVar(),n=wave(p,dx,dy,.5,4.1,.10).add(wave(p.yx,dx.yx,dy.yx,.5,1.7,-.07).yx).mul(k).mul(mix(.105,.04,far)).toVar();
  if(life)If(d.lessThan(60),()=>{n.addAssign(plop(p.div(6.5),.21,.07).mul(.16).mul(smoothstep(60,30,d)))});
  o.r.assign(mix(.045,.14,far));drops(o,n,p,d);o.k.assign(1);o.w.assign(1.25);o.n.assign(vec3(n.x,1,n.y).sub(normalWorldGeometry));const c=mix(a,b,smoothstep(.3,.72,air.g)).mul(mix(1,1.18,wet)).toVar();
  if(life)If(d.lessThan(26),()=>{const g=p.div(1.3).toVar(),i=floor(g).toVar(),r=h2(i.add(17)).toVar(),e=fract(g).sub(vec2(h1(r.mul(31)),h1(r.mul(77))).mul(.8).add(.1)).mul(1.3).toVar(),w=r.mul(40),u=vec2(e.x.mul(sin(w)).add(e.y.mul(sin(w.add(1.571)))),e.x.mul(sin(w.add(1.571))).sub(e.y.mul(sin(w)))),l=smoothstep(1,.75,length(u.div(vec2(.055,.022)))).mul(step(r,.16)).mul(smoothstep(26,14,d)).toVar();c.assign(mix(c,mix(vec3(.30,.19,.05),vec3(.13,.16,.04),h1(r.mul(53))),l));o.r.assign(mix(o.r,.7,l))});
  return c};
const WM={},KIND={lake:[[.034,.050,.016],[.078,.092,.032],1],pond:[[.038,.052,.032],[.066,.080,.046],0]};
/** A level sheet of water that has its own mesh. river: pools and canals; lake: the green water of the park; pond: basins and lotus ponds */
export const waterMat=(kind='river')=>WM[kind]??=surface({},o=>{o.w.assign(1.25);const p=P.xz.toVar(),dx=dFdx(p).toVar(),dy=dFdy(p).toVar(),d=length(P.sub(cameraPosition)).toVar(),K=KIND[kind];return K?still(o,p,dx,dy,d,vec3(...K[0]),vec3(...K[1]),K[2]):river(o,p,dx,dy,d,float(0))},1);
/** Terrain. ground = texture node of the painted map (alpha .5 = river), gc = uniform (centre x, centre z, size in metres) */
export const groundMat=({ground,gc})=>surface({},o=>{
  const p=P.xz.toVar(),dx=dFdx(p).toVar(),dy=dFdy(p).toVar(),ma=max(length(dx),length(dy)).toVar(),N=normalWorldGeometry,d=length(P.sub(cameraPosition)).toVar(),guv=p.sub(gc.xy).div(gc.z).add(.5).toVar(),in1=inv(smoothstep(.47,.5,max(abs(guv.x.sub(.5)),abs(guv.y.sub(.5))))).toVar(),n0=nz(p.mul(.021)),m=nz(p.mul(.1)),n2=nz(p.mul(.7)),W=wear(p.div(6.4)).toVar();
  const wig=vec2(n2.r,n2.g).sub(.5).mul(2.4).div(gc.z),q=ground.sample(vec2(guv.x.add(wig.x),inv(guv.y.add(wig.y)))).toVar(),kind=mix(vec3(.155,.195,.065),q.rgb,in1).toVar(),gr0=smoothstep(.0,.055,kind.g.sub(kind.r.mul(.86)).sub(.012)).toVar(),
    // open town ground is painted a darker grey than the yards round buildings: mostly rough grass there, with worn concrete between
    open=smoothstep(.222,.198,kind.r).mul(smoothstep(.12,.165,kind.r)).mul(inv(gr0)).mul(smoothstep(.40,.46,n0.r.mul(.45).add(m.g.mul(.40)).add(n2.a.mul(.15)))).toVar(),gr=max(gr0,open).toVar(),rim=gr.mul(inv(gr)).mul(4).toVar(),yard=inv(gr).toVar();
  const dp=drift(p,m),G=layer(GRASS,dp.div(2)),dirt=m.a.add(n2.a.sub(.5).mul(.24)).add(W.a.sub(.5).mul(.14)).toVar(),soilOn=max(gr,smoothstep(.66,.75,dirt)),B=layer(select(soilOn.greaterThan(.35),SOIL,CONC),dp.div(2.4)),gc0=mix(vec3(0,.0112,-.0109),vec3(.547,.6356,.227),G.s),soil=mix(vec3(.145,.034,.003),vec3(.54,.265,.134),B.s),conc=mix(vec3(.138,.124,.105),vec3(.519,.523,.503),B.s);
  // lawn: lush, plain and sun-burnt areas, each 10 to 50 m wide, with small tufts of their own shade
  const dry=smoothstep(.46,.70,n0.r.mul(.62).add(m.g.mul(.42))).toVar(),lush=smoothstep(.50,.72,n0.g.mul(.6).add(m.r.mul(.45))).toVar(),tuft=n2.g.mul(.5).add(W.a.mul(.28)).add(.62),g=gc0.mul(mix(mix(vec3(.86,.72,.98),vec3(.55,.60,.80),lush),vec3(1.42,1.00,1.75),dry.mul(.85))).mul(tuft).mul(mix(vec3(1),mix(clamp(kind.div(vec3(.155,.195,.065)),.35,1.6),vec3(1),open),.55)).toVar();
  // bare red earth where feet and wheels go, thin grass at its edge
  const bare=smoothstep(.0,.13,m.b.mul(.10).add(m.g.mul(.42)).add(n2.r.mul(.30)).add(dry.mul(.05)).add(rim.mul(.20)).sub(G.h.sub(.5).mul(.20)).sub(.535)).mul(gr).toVar(),ea=soil.mul(mix(vec3(.80,.86,.95),vec3(.95),n0.a)).mul(n2.g.mul(.45).add(.74)).toVar(),/* in town dust and grit lie on it: no orange rings round the grass */earth=mix(ea,vec3(1.16,1.0,.80).mul(lum(ea)),max(open,rim).min(1).mul(.68));
  const b=mix(g,earth,bare).toVar(),pale=clamp(kind.div(vec3(.24,.225,.20)),.4,1.5).mul(.86),/* earth trodden over old concrete: thin at its edge, dust round it */con=select(soilOn.greaterThan(.35),mix(vec3(.30,.26,.20).mul(pale),soil.mul(vec3(.55,.88,1.25)),smoothstep(.35,.95,soilOn).mul(.8)),conc.mul(pale).mul(mix(vec3(1),vec3(.90,.80,.66),smoothstep(.56,.69,dirt)))).mul(n2.r.mul(.4).add(.76)).mul(inv(smoothstep(.5,.75,m.r.mul(.5).add(W.a.mul(.5))).mul(.35))).toVar();con.mulAssign(inv(line(inv(W.g).mul(.10),.007,ma).mul(smoothstep(.5,.62,n0.g)).mul(.7)));con.mulAssign(inv(smoothstep(.3,.9,W.b).mul(.35)));b.assign(mix(b,con,yard));
  const h=mix(mix(G.h,B.h,bare),B.h,yard).toVar(),sl=mix(mix(G.n.mul(.9),B.n.mul(.7),bare),B.n.mul(.8),yard).toVar();o.r.assign(mix(.86,.95,max(bare,yard)));
  // hills: jungle, and bare limestone where it is steep
  const st=inv(N.y).toVar(),wild=float(0).toVar();
  If(P.y.greaterThan(38),()=>{const z=(q,k)=>texture(noise,q.div(8)).grad(dx.mul(k/8),dy.mul(k/8)),jg=z(p.mul(.30),.3).toVar(),jb=z(p.mul(.075).add(2),.075).toVar(),crown=jg.r.mul(.55).add(jg.a.mul(.6)).toVar(),jung=mix(vec3(.022,.052,.014),vec3(.088,.135,.040),smoothstep(.28,.85,crown)).mul(jb.g.mul(.9).add(.55)).toVar(),hill=max(smoothstep(.04,.13,st).mul(smoothstep(52,80,P.y)),smoothstep(95,130,P.y)).toVar(),rk=z(vec2(P.x.add(P.z).mul(.11),P.y.mul(.028)),.11),rk2=z(vec2(P.x.sub(P.z).mul(.5),P.y.mul(.21)),.5).toVar(),rs=smoothstep(.10,.25,st.add(jg.g.sub(.5).mul(.12))).mul(smoothstep(40,60,P.y)).toVar();
    const rock=mix(vec3(.12,.118,.105),vec3(.50,.475,.42),smoothstep(.28,.68,rk.r.mul(.7).add(rk2.g.mul(.35)))).toVar();rock.assign(mix(rock,vec3(.42,.23,.12),smoothstep(.56,.78,jb.r).mul(.5)));rock.mulAssign(rk2.r.mul(.6).add(.7));
    b.assign(mix(b,jung,hill));b.assign(mix(b,mix(rock,jung,smoothstep(.45,.60,jb.a.mul(.6).add(crown.mul(.4))).mul(.65)),rs));wild.assign(max(hill,rs));sl.mulAssign(inv(wild));sl.addAssign(vec2(jg.r.sub(.5),jg.g.sub(.5)).mul(hill).mul(1.1));o.r.assign(mix(o.r,.93,wild))});
  o.n.assign(vec3(sl.x,0,sl.y));
  const pud=flood(low(m,W).add(bare.mul(.05)).sub(gr.mul(inv(bare)).mul(.16)).sub(h.sub(.5).mul(.06)).sub(wild).sub(st.mul(4)),d.mul(.0012).add(.012)).toVar(),hard=max(bare,yard);b.assign(soak(o,b,pud,d,p,h,{dark:mix(.62,.48,hard),film:mix(.62,.38,hard),mirror:yard.mul(inv(wild))}));
  // river, with a strip of wet mud on the bank
  const wa=inv(q.a).mul(2).mul(in1).toVar();If(wa.greaterThan(.01),()=>{const deep=smoothstep(.42,.52,wa.add(W.a.sub(.5).mul(.10))).toVar(),bank=smoothstep(.02,.42,wa).toVar();b.assign(mix(b,vec3(.10,.062,.034).mul(n2.r.mul(.6).add(.7)),bank.mul(.8)));o.r.assign(mix(o.r,.55,bank.mul(.7)));
    If(deep.greaterThan(.001),()=>{const w={r:float(0).toVar(),n:vec3(0).toVar(),k:float(0).toVar()},wc=river(w,p,dx,dy,d,smoothstep(.98,.5,wa)).toVar();/* the pond and the lake of Taman D.R. lie on this map too: green */wc.assign(mix(wc,vec3(.060,.076,.026).mul(n2.g.mul(.4).add(.8)),step(925,p.x).mul(step(p.x,1262)).mul(step(-762,p.y)).mul(step(p.y,-540))));o.r.assign(mix(o.r,w.r,deep));o.n.assign(mix(o.n,w.n,deep));o.w.assign(mix(o.w,1.25,deep));o.k.assign(deep);b.assign(mix(b,wc,deep))})});return b},1);
