// Gunung Lang park: the old mining lake below the limestone, with jetty, ticket hut, gate, landing, boardwalk, lookout tower, picnic place and waterfall.
// Built from public pictures; sizes measured on them. The shore comes from the map (js/langlake.js). People, boats and animals are in js/more/lang.js.
import {T,Kit,mat} from './kit.js';import {SHORE,C,BED,WATER,out,exact} from '../langlake.js';
import {Fn,uniform,texture,vec2,vec3,vec4,float,mix,smoothstep,step,abs,min,max,pow,exp,sin,cos,dot,normalize,reflect,length,sqrt,select,fract,floor,output,positionWorld,normalWorld,cameraPosition,uv,color} from 'three/tsl';
import {time,rain,waterInAlpha} from '../ground.js';import {noise3,fractal3} from '../noise.js';
const {PI,sin:sn,cos:cs,hypot,floor:fl,abs:ab}=Math,G0=60; // G0: the ground round the lake
export const info={id:'gununglang',name:'Gunung Lang Recreational Park',cat:'park',x:C[0],z:C[1],ry:0,hide:0,clear:260,label:22,
  clear2:(x,z)=>[[1897.1,-3294.3],[1921.7,-3268.1],[1815.8,-3061.7],[1836.1,-3015.4]].some(b=>hypot(b[0]-x,b[1]-z)<2),
  keep:(x,z)=>keep(x,z),pass:(x,z)=>pass(x,z)};
// ---------- where things stand, in map metres. A frame: x along the shore, z out to the lake ----------
export const frame=(x,z,ry)=>({x,z,ry,to:(a,b)=>[x+a*cs(ry)+b*sn(ry),z-a*sn(ry)+b*cs(ry)],from:(X,Z)=>{X-=x;Z-=z;return[X*cs(ry)-Z*sn(ry),X*sn(ry)+Z*cs(ry)]}});
export const J=frame(1899.9,-3277.9,-1.0026),L=frame(1808,-3060,-PI/2),TW=frame(1744,-2957.5,0),WF=frame(1722.5,-3267,.707),SHED=frame(...J.to(-22.5,-22),J.ry+PI/2);
export const DY=60.64; // floor of the jetties
export const WALK=(()=>{const c=new T.CatmullRomCurve3([[1803,-3055.4],[1803.6,-3043],[1808,-3035],[1809.6,-3024],[1806.5,-3012.5],[1799.5,-3006.4],[1788,-3004.4],[1776,-3003],[1765,-2997],[1752,-2987.5],[1739,-2975],[1730.5,-2972.4],[1722,-2979.5],[1711,-2994.5],[1701,-3009],[1692,-3013.4],[1681.5,-3013.6]].map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal');return c.getSpacedPoints(112).map(p=>[p.x,p.z])})(),WY=60.78,SPUR=[[1741,-2977],[1742.4,-2967.8]],OFF=[[1681.5,-3013.6],[1678.5,-3004.5]];
export const PICNIC=[[1832.5,-3052,1],[1837,-3031,1],[1828.6,-3042.5,0],[1834.6,-3041.5,0],[1829.5,-3023,0]]; // x, z, with a roof
const R=(f,a,b,w,d,y0,y1=y0)=>({f,a,b,w,d,y0,y1,x:f.to(a,b)[0],z:f.to(a,b)[1],r:hypot(w,d)/2});
const ST=3.1,FL=[0,1,2,3].map(i=>G0+i*ST),strip=(s,i,up)=>R(TW,s*2.55,0,1.1,5.2,up>0?FL[i]:FL[i+1],up>0?FL[i+1]:FL[i]);
// floors to walk on: a box in a frame, its height at -z and at +z
const FLOORS=[R(J,0,3.4,30,9.2,DY),R(J,0,16,2.6,16.4,DY),R(J,0,-4.4,5.2,6.8,G0+.06,DY),
  R(L,0,2.5,11,9,DY),R(L,0,11,2.6,9,DY),R(L,0,-5.2,3.4,6.6,G0+.06,DY),
  R(TW,0,0,4,7.2,FL[1]),R(TW,0,0,4,7.2,FL[2]),R(TW,0,0,4,7.2,FL[3]),strip(-1,0,-1),strip(1,1,1),strip(-1,2,-1),
  R(TW,-2.55,-3.1,1.1,1,FL[1]),R(TW,2.55,-3.1,1.1,1,FL[1]),R(TW,2.55,3.1,1.1,1,FL[2]),R(TW,-2.55,3.1,1.1,1,FL[2]),R(TW,-2.55,-3.1,1.1,1,FL[3])];
const segs=(l,y0,y1=y0)=>l.slice(1).map((p,i)=>{const a=l[i],n=l.length-1;return{a,b:p,y0:y0+(y1-y0)*i/n,y1:y0+(y1-y0)*(i+1)/n}}),WAYS=[...segs(WALK,WY),...segs(SPUR,WY,G0+.12),...segs(OFF,WY,G0+.5)];
const wayAt=(x,z)=>{let y;for(const s of WAYS){const[a,b]=s.a,u=s.b[0]-a,v=s.b[1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(ab(x-a-u*t)<.98&&hypot(x-a-u*t,z-b-v*t)<.98)y=Math.max(y??0,s.y0+(s.y1-s.y0)*t)}return y};
// the bank: a low earth rim that hides where the flat lake meets the coarse ground
const RIM=[[-2.4,-1.1],[-.5,-.12],[0,.06],[.9,.38],[2.3,.52],[4.4,.46],[7.4,-.12]].map(([d,h])=>[d,WATER+h]),rimAt=d=>{for(let i=1;i<RIM.length;i++)if(d<=RIM[i][0]){const[a,h]=RIM[i-1],[b,k]=RIM[i];return h+(k-h)*(d-a)/(b-a)}};
// every floor above a point, low to high
export function floorsAt(x,z){const o=[];for(const f of FLOORS){if(ab(f.x-x)>f.r||ab(f.z-z)>f.r)continue;const[a,b]=f.f.from(x,z),u=a-f.a,v=b-f.b;if(ab(u)<=f.w/2+.02&&ab(v)<=f.d/2+.02)o.push(f.y0+(f.y1-f.y0)*(v/f.d+.5))}
  if(z>-3070&&z<-2955){const w=wayAt(x,z);if(w)o.push(w)}return o.sort((a,b)=>a-b)}
// where the jetties stand over the water
export const pass=(x,z)=>x>1660&&x<1912&&z>-3300&&z<-2940&&floorsAt(x,z).length>0;
// everything to walk on, as triangles in map metres, for js/floor.js
export function walk(){const P=[],I=[],quad=(a,b,c,d)=>{const n=P.length/3;P.push(...a,...b,...c,...d);I.push(n,n+1,n+2,n,n+2,n+3)};
  for(const f of FLOORS){const p=(u,v)=>{const[x,z]=f.f.to(f.a+u*f.w/2,f.b+v*f.d/2);return[x,v<0?f.y0:f.y1,z]};quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))}
  for(const s of WAYS){const[a,b]=s.a,[c,d]=s.b,l=hypot(c-a,d-b)||1,u=(c-a)/l,v=(d-b)/l,e=.25;const A=(t)=>[a+v*.94*t-u*e,s.y0,b-u*.94*t-v*e],B=t=>[c+v*.94*t+u*e,s.y1,d-u*.94*t+v*e];quad(A(-1),B(-1),B(1),A(1))}
  const g=bankGeo(),n=P.length/3,p=g.attributes.position.array,w=RIM.length;for(let i=0;i<p.length;i+=3)P.push(p[i]+C[0],p[i+1]+BED,p[i+2]+C[1]);for(const i of g.index.array)I.push(n+i);
  // every triangle faces up
  for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],ux=P[b]-P[a],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vz=P[c+2]-P[a+2];if(uz*vx-ux*vz<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
  return[new Float32Array(P),new Uint32Array(I)]}
// no trees or bushes here
const inR=(f,a0,a1,b0,b1,x,z)=>{const[a,b]=f.from(x,z);return a>a0&&a<a1&&b>b0&&b<b1};
function keep(x,z){if(x<1660||x>1945||z<-3330||z>-2945)return false;return inR(J,-29,30,-37,30,x,z)||inR(L,-9,9,-14,18,x,z)||hypot(x-TW.x,z-TW.z)<8||hypot(x-WF.x,z-WF.z)<16||PICNIC.some(p=>hypot(p[0]-x,p[1]-z)<4)||z>-3060&&WAYS.some(s=>hypot(s.a[0]-x,s.a[1]-z)<3.4)}
const S=(f,a,b,w,d,h)=>{const[x,z]=f.to(a,b);return[x-C[0],z-C[1],w,d,f.ry,h]};
info.solid=[S(J,-8,-7.5,3.4,2.8,3),S(J,10.5,-8,4.4,3,3),S(J,-3.2,-28,.7,.7),S(J,3.2,-28,.7,.7),S(SHED,0,0,6.2,4.8,3.4),
  ...[-14.4,-8.6,-2.9,2.9,8.6,14.4].flatMap(a=>[S(J,a,-.6,.3,.3),S(J,a,7.5,.3,.3)]),...[-5,5].flatMap(a=>[S(L,a,-1.4,.3,.3),S(L,a,6.4,.3,.3)]),
  ...PICNIC.flatMap(([x,z,top])=>{const f=frame(x,z,.4);return[S(f,0,0,1.9,.85,1),...(top?[-1,1].flatMap(i=>[-1,1].map(j=>S(f,i*2.1,j*2.1,.22,.22))):[])]}),S(frame(1826.2,-3031,0),0,0,1.2,.7,1.1),
  ...[-1,1].flatMap(i=>[-1,1].map(j=>S(TW,i*1.95,j*3.5,.22,.22)))];
// ---------- the lake ----------
const VS=(a,b,c)=>new T.Vector3(a,b,c),PA=C[0],PB=-3185; // the picture for the mirror is taken from here
export const lake={sun:uniform(VS(.4,.8,.4)),sunC:uniform(VS(1,.95,.85)),zen:uniform(VS(.2,.3,.5)),hz:uniform(VS(.5,.6,.65)),on:uniform(0),w0:uniform(new T.Vector4(0,0,0,0)),w1:uniform(new T.Vector4(0,0,0,0)),fish:uniform(new T.Vector4(0,0,0,0)),mist:uniform(0),at:[PA,WATER+1.5,PB]};
// four pictures side by side. The shader is written for this very target: some drivers turn such pictures over, and that is settled when the shader is built
const PW=(globalThis.__run?.lv??2)<2?160:256;export const atlas=new T.RenderTarget(PW*4,PW,{type:T.HalfFloatType,depthBuffer:false}),pano=texture(atlas.texture);
let NT=null,ST_=null,mats={};
// ripples as slopes: waves that repeat after one tile, so the picture has no seams
function ripples(){if(NT)return NT;const n=128,d=new Uint8Array(n*n*4),w=[];let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<22;i++){const k=1+fl(r()*r()*9),a=r()*6.283,x=Math.round(cs(a)*k),y=Math.round(sn(a)*k);if(x||y)w.push([x*2*PI/n,y*2*PI/n,r()*6.283,1/hypot(x,y)**.6])}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let u=0,v=0;for(const[a,b,p,m]of w){const c=cs(a*i+b*j+p)*m,l=hypot(a,b);u+=c*a/l;v+=c*b/l}const o=(j*n+i)*4;d[o]=128+Math.max(-127,Math.min(127,u*28));d[o+1]=128+Math.max(-127,Math.min(127,v*28));d[o+2]=0;d[o+3]=255}
  NT=new T.DataTexture(d,n,n);NT.wrapS=NT.wrapT=T.RepeatWrapping;NT.magFilter=T.LinearFilter;NT.minFilter=T.LinearMipmapLinearFilter;NT.generateMipmaps=true;NT.needsUpdate=true;return NT}
const SB=[1590,-3330,400];function shoreMap(){if(ST_)return ST_;const n=100,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=Math.max(0,Math.min(255,128+out(SB[0]+(i+.5)*4,SB[1]+(j+.5)*4)*4));d.set([v,v,v,255],(j*n+i)*4)}ST_=new T.DataTexture(d,n,n);ST_.magFilter=ST_.minFilter=T.LinearFilter;ST_.needsUpdate=true;return ST_}
export const shoreDist=p=>shoreD(p);
const shoreD=p=>texture(shoreMap(),p.sub(vec2(SB[0],SB[1])).div(SB[2])).r.mul(255).sub(128).div(4);
const h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453));
// what the four pictures round the lake show in direction d, seen from p: the ray goes on to the shore first, so the cliffs stand where they are
const seen=(p,d)=>{const q=p.xz.sub(vec2(PA,PB)).toVar(),a=max(dot(d.xz,d.xz),1e-4).toVar(),b=dot(q,d.xz).toVar(),R=max(length(q).add(60),130),c=dot(q,q).sub(R.mul(R)),t=b.negate().add(sqrt(max(b.mul(b).sub(a.mul(c)),0))).div(a).clamp(0,900),h=vec3(q.x.add(d.x.mul(t)),d.y.mul(t),q.y.add(d.z.mul(t))).toVar(),
    ax=abs(h.x).greaterThan(abs(h.z)),m=max(max(abs(h.x),abs(h.z)),1).toVar(),face=select(ax,select(h.x.greaterThan(0),float(1),float(3)),select(h.z.greaterThan(0),float(0),float(2))).toVar(),
    u=select(ax,select(h.x.greaterThan(0),h.z,h.z.negate()),select(h.z.greaterThan(0),h.x.negate(),h.x)).div(m).mul(.5).add(.5).clamp(.004,.996),v=h.y.div(m).add(.1).div(2.1).clamp(.01,.99).toVar(),
    s=pano.sample(vec2(u.add(face).div(4),v.oneMinus())).level(0).rgb.toVar(),sky=mix(lake.hz,lake.zen,smoothstep(0,.6,d.y));
  // before the picture is there: hills all round as a dark green band
  const hill=mix(lake.hz.mul(vec3(.20,.25,.16)),sky,smoothstep(.34,.42,d.y.add(noise3(vec3(d.x.mul(5),d.z.mul(5),1)).mul(.12))));return mix(hill,mix(s.min(vec3(6)),lake.zen,smoothstep(.9,.99,v)),lake.on)};
function waterMat(){if(mats.w)return mats.w;const m=mats.w=new T.MeshBasicNodeMaterial({lights:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),N=ripples();
  m.colorNode=Fn(()=>{const P=positionWorld,p=P.xz.toVar(),V=P.sub(cameraPosition).toVar(),d=length(V).toVar(),t=time,sh=shoreD(p).toVar(),s=(q,k)=>texture(N,q).xy.mul(2).sub(1).mul(k);
    // small ripples near, long ones far; calm water with patches of wind
    const wind=noise3(vec3(p.mul(.018),t.mul(.03))).mul(.5).add(.5).toVar(),n=s(p.div(3.7).add(vec2(t.mul(.05),t.mul(.02))),.45).add(s(vec2(p.y,p.x.negate()).div(1.9).sub(vec2(t.mul(.09),t.mul(.03))),.35)).add(s(p.div(17).sub(t.mul(.011)),.6)).mul(wind.mul(.75).add(.25)).mul(mix(.085,.03,smoothstep(6,110,d))).toVar(),foam=float(0).toVar();
    // the way of a boat: churned middle, two arms of waves
    for(const w of[lake.w0,lake.w1]){const f=vec2(sin(w.z),cos(w.z)).toVar(),r=p.sub(w.xy).toVar(),b=dot(r,f).negate().toVar(),sd=r.x.mul(f.y).sub(r.y.mul(f.x)).toVar(),as=abs(sd),k=smoothstep(.2,3.2,abs(w.w)).mul(step(-3.4,b)).mul(exp(max(b,0).mul(-.022))).toVar(),arm=b.add(3.4).mul(.33).add(.7).toVar(),in_=smoothstep(arm.add(1.6),arm.sub(.4),as);
      const wv=sin(as.mul(2.6).sub(b.mul(1.1)).add(t.mul(3))).mul(in_).mul(k).mul(.16).mul(smoothstep(70,20,d).mul(.8).add(.2));n.addAssign(vec2(f.y,f.x.negate()).mul(sd.sign()).mul(wv));
      const br=noise3(vec3(p.mul(1.5),t.mul(.8))).mul(.5).add(.5).toVar();foam.addAssign(k.mul(smoothstep(.36,.75,br.add(smoothstep(b.mul(.045).add(1.1),0,as).mul(.42)).sub(b.mul(.012)))).mul(smoothstep(b.mul(.06).add(1.6),.3,as)).mul(step(1.5,b)).mul(.6)).addAssign(k.mul(smoothstep(.55,0,abs(as.sub(arm)))).mul(smoothstep(.35,.7,br)).mul(exp(max(b,0).mul(-.06))).mul(.5))}
    // rings where fish come up, and rain
    {const r=p.sub(lake.fish.xy).toVar(),l=max(length(r),.01).toVar();n.addAssign(r.div(l).mul(sin(l.mul(9).sub(t.mul(7)))).mul(exp(l.mul(-.9))).mul(lake.fish.z).mul(.35));foam.addAssign(smoothstep(.62,.8,noise3(vec3(p.mul(6),t.mul(3))).mul(.5).add(.5)).mul(exp(l.mul(l).mul(-.5))).mul(lake.fish.z).mul(.7))}
    const ring=(q,o)=>{const c=floor(q).toVar(),a=h2(c.add(o)).toVar(),e=fract(t.mul(1.35).add(a.mul(7))).toVar(),v=fract(q).sub(.5).toVar(),l=max(length(v),.001).toVar(),g=l.sub(e.mul(.34));return v.div(l).mul(sin(g.mul(90)).mul(exp(g.mul(g).mul(-800))).mul(e.oneMinus()))};n.addAssign(ring(p.mul(2.7),0).add(ring(p.mul(4.3).add(.4),9)).mul(rain).mul(smoothstep(34,8,d)).mul(.4));
    const nn=normalize(vec3(n.x,1,n.y)).toVar(),e=V.div(d).toVar(),r=reflect(e,nn).toVar();r.y.assign(max(abs(r.y),.012));const r1=normalize(r).toVar(),c1=max(dot(e.negate(),nn),0).toVar(),fr=pow(c1.oneMinus(),5).mul(.92).add(.03).clamp(0,.86).toVar();
    const amb=lake.zen.mul(.55).add(lake.hz.mul(.45)).add(lake.sunC.mul(max(lake.sun.y,0)).mul(.16)).toVar(),cloudy=fractal3(vec3(p.mul(.03),t.mul(.01)),2).mul(.5).add(.5),deep=mix(vec3(.066,.112,.070),vec3(.118,.152,.080),cloudy),bed=mix(deep,vec3(.200,.160,.090),smoothstep(-5,-.2,sh)).toVar();
    const c=mix(bed.mul(amb).mul(1.5),seen(P,r1),fr).toVar(),h=normalize(lake.sun.sub(e)),gl=pow(max(dot(normalize(vec3(n.x.mul(1.6),1,n.y.mul(1.6))),h),0),420).mul(smoothstep(0,.08,lake.sun.y));c.addAssign(lake.sunC.mul(gl).mul(3));
    foam.addAssign(smoothstep(-.55,-.1,sh.add(noise3(vec3(p.mul(1.4),t.mul(.35))).mul(.4))).mul(.22));c.assign(mix(c,amb.mul(.85),foam.clamp(0,.9)));return vec4(c,1)})();
  // 2 tells js/post.js: water that brings its own mirror picture, add only what stands close by
  m.outputNode=vec4(output.rgb,output.a.sub(waterInAlpha.mul(2)));return m}
export const waters=new Set();let geoW=null;function water(){geoW??=(()=>{const n=SHORE.length,s=new T.Shape(SHORE.map((p,i)=>{const a=SHORE[(i+n-1)%n],b=SHORE[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]);return new T.Vector2(p[0]-C[0]+(b[1]-a[1])/l*-1.3*TURN,-(p[1]-C[1]+(b[0]-a[0])/l*1.3*TURN))})),g=new T.ShapeGeometry(s);g.rotateX(-PI/2);return g})();
  const m=new T.Mesh(geoW,waterMat());m.position.y=WATER-BED;m.renderOrder=4;m.name='lake';waters.add(m);return m}
const TURN=(()=>{let a=0;for(let i=0;i<SHORE.length;i++){const p=SHORE[i],q=SHORE[(i+1)%SHORE.length];a+=p[0]*q[1]-q[0]*p[1]}return a>0?-1:1})(); // which way round the shore runs
function bankMat(){if(mats.b)return mats.b;const m=mats.b=new T.MeshStandardNodeMaterial({roughness:.95}),p=positionWorld,n=fractal3(vec3(p.xz.mul(.35),1),3).mul(.5).add(.5),f=noise3(vec3(p.xz.mul(6),2)).mul(.5).add(.5),y=p.y.sub(WATER).add(n.sub(.5).mul(.22));let c=mix(color(0x33291b),color(0x7d6a4a),smoothstep(-.02,.2,y));c=mix(c,mix(color(0x4d6b2a),color(0x7f9147),n.mul(.6).add(f.mul(.4))),smoothstep(.16,.3,y));m.colorNode=c.mul(f.mul(.35).add(.8));m.roughnessNode=mix(float(.35),float(.96),smoothstep(0,.16,y));return m}
// the rim follows the shore, corners rounded
let geoB=null;const bankGeo=()=>geoB??=bankGeo_();
function bankGeo_(){const o=[],n=SHORE.length,q=[];for(let i=0;i<n;i++){const a=SHORE[i],b=SHORE[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(l/4));for(let j=0;j<k;j++)q.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}const m=q.length,ix=[];
  for(let i=0;i<m;i++){const a=q[(i+m-2)%m],b=q[(i+2)%m],l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*-TURN,nz=(b[0]-a[0])/l*TURN;for(const[d]of RIM){let k=d,x,z;for(let t=0;t<5;t++){x=q[i][0]+nx*k;z=q[i][1]+nz*k;const e=exact(x,z);if(ab(e-d)<.12)break;k+=(d-e)*.6;if(ab(k)>14)break}const e=exact(x,z);o.push(x-C[0],rimAt(Math.max(-2.4,Math.min(7.4,e)))-BED,z-C[1])}}
  const w=RIM.length;for(let i=0;i<m;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=((i+1)%m)*w+j;TURN>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o,3));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;let up=0;for(let i=0;i<N.count;i++)up+=N.getY(i);if(up<0){g.index.array.reverse();g.computeVertexNormals()}return g}
function bank(){const M=new T.Mesh(bankGeo(),bankMat());M.receiveShadow=true;return M}
// ---------- many small boxes in one go: planks, posts, rails ----------
class Bits{constructor(){this.p=[];this.n=[]}
  // box from its middle: size w,h,d, turned by ry, then tipped along z by rx
  box(x,y,z,w,h,d,ry=0,rx=0){const c=cs(ry),s=sn(ry),e=cs(rx),f=sn(rx),V=(a,b,g)=>{const y1=b*e-g*f,z1=b*f+g*e;return[a*c+z1*s,y1,-a*s+z1*c]};
    for(const[n,u,v]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]]){const N=V(...n),q=(a,b)=>{const t=V((n[0]+u[0]*a+v[0]*b)*w/2,(n[1]+u[1]*a+v[1]*b)*h/2,(n[2]+u[2]*a+v[2]*b)*d/2);this.p.push(x+t[0],y+t[1],z+t[2]);this.n.push(...N)};q(-1,-1);q(1,-1);q(1,1);q(-1,-1);q(1,1);q(-1,1)}return this}
  // beam between two points
  beam(a,b,t){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=hypot(dx,dz);return this.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,t,t,hypot(h,dy),Math.atan2(dx,dz),-Math.atan2(dy,h))}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));return g}}
// hipped roof with boards below, so that it is not hollow from underneath
const roof=(k,m,x,y,z,w,d,h,o=.6)=>k.hip(m,x,y,z,w,d,h,o).add(mat.flat(0xcdbf9f,.9),new T.PlaneGeometry(w+2*o-.04,d+2*o-.04).rotateX(PI/2),x,y+.015,z);
const RED=0x6e2418,PLANK=0x8a7862,TILE=0x7e3f2c;
const plankMat=()=>mats.p??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.88}),p=positionWorld,g=fractal3(vec3(p.x.mul(1.2),p.y.mul(6),p.z.mul(1.2)),2).mul(.5).add(.5),f=noise3(p.mul(vec3(9,2,9))).mul(.5).add(.5);m.colorNode=color(PLANK).mul(g.mul(.55).add(.6)).mul(f.mul(.25).add(.85));return m})();
// a jetty: floor of planks on posts, long tiled roof, pier. s: half length of the roof
function jetty(k,f,{len,dep,z0,pier,gaps,lite}){const b=new Bits(),r=new Bits(),y=DY-BED;k.at(f.x-C[0],0,f.z-C[1],f.ry,k=>{const h=len/2,z1=z0+dep;
    if(lite){k.box(plankMat(),0,y-.12,z0+dep/2,len,.12,dep).box(plankMat(),0,y-.12,z1+pier/2,2.6,.12,pier)}
    else{for(let z=z0+.08;z<z1;z+=.17)b.box(0,y-.025,z,len,.05,.155);for(let z=z1+.08;z<z1+pier;z+=.17)b.box(0,y-.025,z,2.6,.05,.155);b.box(0,y-.17,z1,len,.24,.1);b.box(0,y-.17,z0+dep/2,len,.2,.1);for(const s of[-1,1]){b.box(s*h,y-.17,z0+dep/2,.1,.24,dep);b.box(s*1.25,y-.17,z1+pier/2,.1,.22,pier)}
      for(let x=-h+.3;x<=h;x+=(len-.6)/6)for(const z of[z0+dep*.5,z1-.3])b.box(x,y-1.6,z,.2,2.9,.2);for(let z=z1+3;z<=z1+pier;z+=3.1)for(const s of[-1.2,1.2])b.box(s,y-1.1,z,.18,3.2,.18);
      // rail along the water, open where the boats lie
      const run=(x0,z,x1,z2)=>{const n=Math.max(1,Math.round(hypot(x1-x0,z2-z)/1.5));for(let i=0;i<=n;i++)r.box(x0+(x1-x0)*i/n,y+.5,z+(z2-z)*i/n,.075,1,.075);for(const q of[.98,.55])r.beam([x0,y+q,z],[x1,y+q,z2],q>.9?.09:.055)};
      let x=-h;for(const[a,c]of[...gaps,[h,h]]){if(a-x>.5)run(x,z1-.08,a,z1-.08);x=c}for(const s of[-1,1])run(s*(h-.05),z0+2.2,s*(h-.05),z1-.08);
      if(b.p.length)k.add(plankMat(),b.geo());k.add(mat.wood(RED),r.geo())}
    const w=mat.wood(RED),n=Math.round(len/5.8),e=3.05;for(let i=0;i<=n;i++)for(const z of[z0+.6,z1-.7]){const x=-h+.6+(len-1.2)*i/n;k.box(w,x,y,z,.2,e,.2);if(!lite)for(const s of[-1,1])k.add(w,new T.BoxGeometry(.07,.9,.07),x+s*.32,y+e-.38,z,0,0,s*-.78)}
    k.box(mat.flat(0x9cc4d4,.7),0,y+e,z1-.7,len-.6,.24,.16).box(mat.flat(0x9cc4d4,.7),0,y+e,z0+.6,len-.6,.24,.16);if(!lite)for(let i=0;i<=n;i++)k.box(w,-h+.6+(len-1.2)*i/n,y+e,z0+dep/2,.12,.2,dep-1.2);
    roof(k,mat.tile(TILE),0,y+e+.2,z0+dep/2,len-.4,dep-.6,2.5,.9);if(!lite){const c=mat.flat(0x5a2a1c,.7);k.box(c,0,y+e+2.6,z0+dep/2,len-dep-.2,.14,.24);
      for(let i=0;i<n;i++){const x=-h+.6+(len-1.2)*(i+.5)/n;k.box(mat.lamp(0xffd9a0),x,y+e-.12,z0+dep/2,.5,.07,.12);if(ab(x)>2.2){k.box(plankMat(),x,y+.42,z0+.95,1.9,.06,.42);for(const s of[-.8,.8])k.box(w,x+s,y,z0+.95,.08,.42,.36);k.box(w,x,y+.62,z0+.76,1.9,.3,.05)}}}})}
const sheetTin=()=>mat.flat(0x8f8a82,.55,.35);
function gate(k){k.at(J.to(0,-28)[0]-C[0],G0-BED,J.to(0,-28)[1]-C[1],J.ry,k=>{const g=mat.wood(0xa8742e),d=mat.wood(0x6b3d1c),t=mat.tile(0x4a2c22);for(const s of[-1,1]){k.box(mat.concrete(0xb5b0a4),s*3.2,0,0,.8,.55,.8).box(d,s*3.2,.55,0,.34,3.7,.34).box(d,s*4.6,.0,0,.24,3.2,.24);
      for(let i=0;i<5;i++)k.box(g,s*3.9,.9+i*.42,0,1.2,.07,.07);for(let i=-2;i<3;i++)k.box(g,s*3.9+i*.24,.7,0,.06,2.2,.05);roof(k,t,s*4,3.2,0,1.9,1.4,.8,.35)}
    k.box(d,0,3.9,0,7.6,.26,.3).box(d,0,4.75,0,7,.2,.26);for(let i=-13;i<14;i++)k.add(g,new T.BoxGeometry(.05,.86,.05),i*.24,4.46,0,0,0,i%2?.45:-.45);roof(k,t,0,4.95,0,7,1.6,1,.55);k.box(d,0,5.7,0,3,.3,.4);roof(k,t,0,5.95,0,2.9,1.1,.95,.4);
    k.sign('TAMAN REKREASI GUNUNG LANG',0,3.12,.02,5.2,.62,{bg:'#4a2a14',fg:'#f0d9a0',ry:PI,font:'bold 62px Georgia,serif'}).sign('SELAMAT DATANG',0,3.12,-.0,5.2,.62,{bg:'#4a2a14',fg:'#f0d9a0',font:'bold 70px Georgia,serif'})})}
function hut(k,f,x,z,w,d,title,open){k.at(f.to(x,z)[0]-C[0],G0-BED,f.to(x,z)[1]-C[1],f.ry+open,k=>{const p=mat.plaster(0xe9dfc4,.35),b=mat.wood(RED);k.box(mat.concrete(),0,0,0,w+.3,.12,d+.3).box(p,0,.1,d/2-.06,w,1,.12).box(p,0,.1,-d/2+.06,w,2.5,.12);for(const s of[-1,1])k.box(p,s*(w/2-.06),.1,0,.12,2.5,d);
    k.box(b,0,1.1,d/2+.1,w+.2,.07,.62);for(const s of[-1,1])k.box(b,s*(w/2-.08),1.1,d/2-.06,.16,1.5,.16);k.box(b,0,2.45,d/2-.06,w,.18,.16);roof(k,mat.tile(TILE),0,2.6,0,w,d,1.2,.7);k.sign(title,0,2.02,d/2+.06,w*.86,.4,{bg:'#1f4a3a',fg:'#fff3d0',font:'bold 78px Georgia,serif'});k.box(mat.lamp(),0,2.5,d/2+.3,.3,.08,.14);
    // on the counter and behind it
    k.box(mat.flat(0x2d3a40,.5),w*.2,1.17,d/2+.02,.3,.2,.22).box(mat.flat(0xc9483a,.6),-w*.25,1.17,d/2+.05,.22,.14,.22);k.box(mat.wood(),0,1.2,-d/2+.3,w*.8,.04,.3).box(mat.wood(),0,1.7,-d/2+.3,w*.8,.04,.3);goods(k,w,d,/GERAI/.test(title))})}
// what stands on the two shelves: cans, bottles, cup noodles, bread and hanging packets in the kiosk; rolls of tickets, folders and life jackets in the ticket hut
const LAB=['SARSI','KUNDUR','OREN','LAICI','KRISEN','SOYA'],LC=['#5a2418','#5f8f3a','#e07a1e','#d8506a','#d9a81e','#e9dfc0'],PK=[['KEROPOK','#d8412f'],['KACANG','#2f7a4a'],['MURUKU','#e0a21e'],['UBI PEDAS','#8a2a5a'],['UDANG','#e8683a'],['BISKUT','#2f5f9a']];
const canPic=()=>mat.picture('glcan',768,128,(c,W,H)=>{for(let i=0;i<6;i++){const x=i*128;c.fillStyle=LC[i];c.fillRect(x,0,128,H);c.fillStyle='rgba(255,255,255,.88)';c.beginPath();c.ellipse(x+64,H*.52,54,24,-.12,0,7);c.fill();c.fillStyle=i==5?'#5a3a1a':LC[i];c.font='800 25px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(LAB[i],x+64,H*.53,58);c.fillStyle='#c9ccce';c.fillRect(x,0,128,7);c.fillRect(x,H-7,128,7)}});
const packPic=()=>mat.picture('glpack',768,176,(c,W,H)=>{PK.forEach(([n,b],i)=>{const x=i*128;c.fillStyle=b;c.fillRect(x,0,128,H);c.fillStyle='rgba(255,255,255,.22)';for(let j=0;j<16;j++){c.fillRect(x+j*8,0,3,9);c.fillRect(x+j*8,H-9,3,9)}c.fillStyle='#ffe9a8';c.beginPath();c.ellipse(x+64,H*.66,42,32,0,0,7);c.fill();for(let j=0;j<9;j++){c.fillStyle=['#d98a2a','#e8a640','#c97a22'][j%3];c.beginPath();c.ellipse(x+40+j*13%52,H*.6+j*17%30,13,8,j,0,7);c.fill()}c.fillStyle='#fff';c.font='900 25px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+64,H*.25,114)})});
const cell=(g,i,n)=>{const u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setX(q,(i+Math.min(.98,Math.max(.02,u.getX(q))))/n);return g};
const PET=[[0,0],[.03,0],[.033,.012],[.033,.12],[.028,.15],[.013,.175],[.013,.195],[0,.195]];
function goods(k,w,d,shop){const z=-d/2+.3,x0=-w*.37,L=w*.74,r=i=>ab(sn(i*12.9898)*43758.5)%1;
  if(!shop){for(let i=0;i<14;i++){const h=.2+.05*r(i);k.box(mat.flat([0x2f5f8a,0x8a2f2a,0x3a6a4a,0x5a5a62][fl(r(i+3)*4)],.7),x0+i*.052,1.24,z,.042,h,.2)}for(let i=0;i<5;i++)k.cyl(mat.flat([0xe8b94a,0xe8e2d0,0xe07a5a][i%3],.8),x0+L*.62+i*.13,1.24,z+.02,.05,.06,.05,14);
    for(let i=0;i<7;i++){const x=x0+.08+i*L/6.4;k.box(mat.flat(i%3==1?0xe0b02a:0xe2571e,.85),x,1.76,z-.03,.3,.42,.09);k.box(mat.flat(0xd8dcd8,.5),x,1.9,z+.018,.3,.035,.004);k.box(mat.flat(0x22262a,.6),x,1.76,z+.018,.02,.42,.004)}return}
  const can=canPic(),pk=packPic(),lid=mat.flat(0xc4c8ca,.35,.7);
  for(let i=0;i<fl(L*.55/.076);i++)for(let b=0;b<2;b++){const x=x0+.04+i*.076,q=fl(i/3)%6;k.add(can,cell(new T.CylinderGeometry(.033,.033,.118,14,1,true),q,6),x,1.299+b*.119,z+.04,PI+(r(i+b*9)-.5)*.5);k.cyl(lid,x,1.357+b*.119,z+.04,.031,.003,.031,14)}
  for(let i=0;i<fl(L*.4/.085);i++){const x=x0+L*.6+i*.085,q=[0x5a1f12,0xc9d8dc,0xe07a1e,0x6a9a3a][fl(i/3)%4];k.lathe(mat.flat(q,.18),x,1.24,z+.05,PET,12);k.cyl(mat.flat([0xb8281c,0x2a5a9a,0xe8e4da][fl(i/3)%3],.5),x,1.43,z+.05,.015,.02,.015,10)}
  for(let i=0;i<fl(L*.3/.11);i++)for(let b=0;b<2;b++)k.cyl(mat.flat([0xc8372a,0xe0a21e][i%2],.6),x0+.05+i*.11,1.74+b*.105,z+.03,.036,.1,.048,14);
  for(let i=0;i<4;i++){const x=x0+L*.42+i*.19;k.box(mat.flat(0xd8a868,.75),x,1.745,z+.02,.15,.12,.22);k.box(mat.flat(0xf3ead6,.35),x,1.75,z+.133,.12,.1,.004)}
  for(let b=0;b<2;b++)for(let i=0;i<fl((w-.5)/.17);i++){if(b&&ab(-w/2+.33+i*.17)<.95)continue;/* the face behind the counter stays free */const g=cell(new T.PlaneGeometry(.145,.2,3,3),(i+b*2)%6,6),p=g.attributes.position;for(let q=0;q<p.count;q++)p.setZ(q,.022*(1-(p.getX(q)/.0725)**2)*(1-(p.getY(q)/.1)**2));g.computeVertexNormals();k.add(pk,g,-w/2+.33+i*.17,2.12-b*.2+.012*r(i+b*7),d/2-.5+b*.015,(r(i*3+b)-.5)*.35)}
  k.box(mat.flat(0x5a4636,.7),0,2.235,d/2-.5,w-.3,.015,.015)}
// text board on two posts
function board(k,f,x,z,ry,lines,w=1.7,h=1.05){k.at(f.to(x,z)[0]-C[0],G0-BED,f.to(x,z)[1]-C[1],f.ry+ry,k=>{for(const s of[-1,1])k.box(mat.wood(0x5a3a24),s*w*.42,0,0,.1,1.05+h,.1);k.box(mat.wood(0x5a3a24),0,.95,0,w+.12,h+.12,.06);k.add(mat.picture($c(["gl",0],lines[0]),512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle='#24523f';c.fillRect(0,0,W,H);c.fillStyle='#f6edd2';c.textAlign='center';c.textBaseline='middle';const n=lines.length;lines.forEach((t,i)=>{c.font=$c([0,"px Georgia,serif"],(i?'':'bold ')+Math.round(H/(n+1.2)*(i?.62:.78)));c.fillText(t,W/2,H*(i+.85)/(n+.7),W*.9)})}),new T.PlaneGeometry(w,h),0,1.01+h/2,.035)})}
function pads(k){ // concrete ways on the ground
  const c=mat.concrete(0xb3ab9a);k.at(J.x-C[0],0,J.z-C[1],J.ry,k=>{const y=G0-BED;k.box(c,0,y,-21.6,4.6,.07,28);k.box(c,-8,y,-10.6,9,.06,4).box(c,9.5,y,-11.2,10,.06,4);k.box(c,-13.5,y,-22,18,.06,2);const g=new T.BoxGeometry(5.2,.12,6.85),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.06+(p.getZ(i)>0?DY-BED-.005:y+.055));g.computeVertexNormals();k.add(c,g,0,0,-4.4)});
  k.at(L.x-C[0],0,L.z-C[1],L.ry,k=>{const y=G0-BED,g=new T.BoxGeometry(3.4,.12,6.65),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.06+(p.getZ(i)>0?DY-BED-.005:y+.055));g.computeVertexNormals();k.add(c,g,0,0,-5.2);k.box(c,0,y,-11.5,2,.07,6)})}
function boardwalk(k,lite){const b=new Bits(),r=new Bits(),at=(l,y0,y1)=>{let L0=0;const D=[0];for(let i=1;i<l.length;i++)D.push(L0+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));let i=1;const step=lite?4:.17;let nx=0;
    for(let s=step/2;s<L0;s+=step){while(D[i]<s)i++;const t=(s-D[i-1])/(D[i]-D[i-1]),x=l[i-1][0]+(l[i][0]-l[i-1][0])*t-C[0],z=l[i-1][1]+(l[i][1]-l[i-1][1])*t-C[1],an=i=>{i=Math.max(1,Math.min(l.length-1,i));return Math.atan2(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])},a0=an(i),a1=an(t<.5?i-1:i+1),a=a0+Math.atan2(sn(a1-a0),cs(a1-a0))*ab(t-.5),y=y0+(y1-y0)*s/L0-BED;b.box(x,y-.025,z,1.86,.05,step*.93,a);
      if(!lite&&s>=nx){nx+=2;for(const e of[-1,1]){const X=x+cs(a)*e*.93,Z=z-sn(a)*e*.93;r.box(X,y-.75,Z,.12,3.5,.12,a);const q=(at.o??={})[e];if(q&&s>1){r.beam([q[0],q[1]+.96,q[2]],[X,y+.96,Z],.075);r.beam([q[0],q[1]+.52,q[2]],[X,y+.52,Z],.05)}at.o[e]=[X,y,Z]}}}at.o=null};
  at(WALK,WY,WY);at(SPUR,WY,G0+.12);at(OFF,WY,G0+.5);k.add(plankMat(),b.geo());if(!lite)k.add(mat.wood(0x6d5c48),r.geo())}
function tower(k,lite){k.at(TW.x-C[0],G0-BED,TW.z-C[1],0,k=>{const w=mat.wood(0x5f4630),b=new Bits(),r=new Bits();for(const i of[-1,1])for(const j of[-1,1])k.box(w,i*1.95,-.3,j*3.5,.24,ST*3+3.2,.24);roof(k,mat.tile(TILE),0,ST*3+2.75,0,4.1,7.3,1.9,.7);
    for(let n=1;n<4;n++){const y=n*ST;if(lite)b.box(0,y-.06,0,4,.12,7.2);else for(let z=-3.52;z<3.6;z+=.17)b.box(0,y-.025,z,4,.05,.155);k.box(w,0,y-.24,-3.5,4,.19,.12).box(w,0,y-.24,3.5,4,.19,.12).box(w,0,y-.24,0,4,.19,.12)}
    if(!lite){const tab=(s,z,n)=>{for(let q=-.4;q<.5;q+=.17)b.box(s*2.55,n*ST-.025,z+q,1.1,.05,.155);r.box(s*3.05,n*ST-1.6,z+(z>0?.4:-.4),.12,3.2,.12)};
      // treads and two side beams for every flight: s side, from the height i at z0 to i+1
      const fly=(s,i,d)=>{const N=16,z0=-d*2.6;for(let t=0;t<N;t++)b.box(s*2.55,i*ST+(t+1)*ST/N-.03-ST/N/2,z0+d*(t+.5)*5.2/N,1.02,.05,.31);for(const e of[-1,1]){const x=s*2.55+e*.53;r.beam([x,i*ST-.12,z0],[x,(i+1)*ST-.12,-z0],.11);if(e==s){r.beam([x,i*ST+.95,z0],[x,(i+1)*ST+.95,-z0],.07);for(let t=0;t<5;t++)r.box(x,i*ST+t/4*ST+.42,z0+d*t/4*5.2,.06,1.05,.06)}}};fly(-1,0,-1);fly(1,1,1);fly(-1,2,-1);
      tab(-1,-3.1,1);tab(1,-3.1,1);tab(1,3.1,2);tab(-1,3.1,2);tab(-1,-3.1,3);
      const rail=(n,x0,z0,x1,z1)=>{const y=n*ST,l=hypot(x1-x0,z1-z0),m=Math.max(1,Math.round(l/1.3));for(let i=0;i<=m;i++)r.box(x0+(x1-x0)*i/m,y+.5,z0+(z1-z0)*i/m,.06,1,.06);for(const h of[1,.55])r.beam([x0,y+h,z0],[x1,y+h,z1],h>.9?.08:.05)};
      for(const n of[1,2,3])for(const z of[-3.58,3.58])rail(n,-2,z,2,z);rail(1,-2,-2.6,-2,3.58);rail(1,2,-2.6,2,3.58);rail(1,-3.1,-3.58,-2,-3.58);rail(1,2,-3.58,3.1,-3.58);rail(2,2,-3.58,2,2.6);rail(2,-2,-3.58,-2,2.6);rail(2,2,3.58,3.1,3.58);rail(2,-3.1,3.58,-2,3.58);rail(3,2,-3.58,2,3.58);rail(3,-2,-2.6,-2,3.58);rail(3,-3.1,-3.58,-2,-3.58);
      k.box(plankMat(),1.4,ST*3+.42,1.2,.4,.05,2).box(w,1.4,ST*3,.4,.3,.42,.08).box(w,1.4,ST*3,2,.3,.42,.08);k.add(w,r.geo())}k.add(plankMat(),b.geo())})}
function picnic(k,lite){for(const[x,z,top]of PICNIC)k.at(x-C[0],G0-BED,z-C[1],.4,k=>{const c=mat.concrete(0xb9b2a2),w=plankMat();if(top){k.box(c,0,0,0,5,.09,5);for(const i of[-1,1])for(const j of[-1,1])k.box(mat.wood(RED),i*2.1,0,j*2.1,.18,2.5,.18);roof(k,mat.tile(TILE),0,2.5,0,4.6,4.6,1.7,.6)}if(lite)return;
      k.box(w,0,.72,0,1.9,.06,.8);for(const s of[-1,1]){k.box(w,0,.43,s*.78,1.9,.06,.32);k.box(c,s*.65,0,0,.16,.72,.5).box(c,s*.65,.32,0,.12,.1,1.7);k.box(c,s*.65,0,.78,.12,.42,.2).box(c,s*.65,0,-.78,.12,.42,.2)}});if(lite)return;
  k.at(1826.2-C[0],G0-BED,-3031-C[1],0,k=>{const b=mat.brick();k.box(b,0,0,-.28,1.2,.75,.12).box(b,-.54,0,0,.12,.75,.66).box(b,.54,0,0,.12,.75,.66);for(let i=-5;i<6;i++)k.box(mat.steel(),i*.09,.68,0,.02,.02,.6);k.box(mat.flat(0x1c1a18,1),0,0,0,1,.12,.5)});
  for(const[x,z]of[[1831,-3037],[1826,-3047.5],[1833,-3024.5]])k.at(x-C[0],G0-BED,z-C[1],.3,k=>{k.cyl(mat.flat(0x2f6b45,.6),0,.08,0,.24,.72,.27,14).cyl(mat.flat(0x24523a,.6),0,.8,0,.29,.06,.29,14).cyl(mat.flat(0x24523a,.6),0,.86,0,.1,.05,.06,10)})}
const oldShed=(k,lite)=>k.at(SHED.x-C[0],G0-BED,SHED.z-C[1],SHED.ry,k=>{const w=mat.wood(0x6b5a48),d=mat.wood(0x4a3a2c),t=mat.flat(0x7c5a44,.75,.25);k.box(mat.concrete(0x8f897c),0,0,0,6.2,.14,4.8);for(const z of[-2.3,2.3])for(let i=0;i<30;i++){const x=-2.95+i*.2;if(z>0&&ab(x)<.75)continue;k.box(i%3?w:d,x,.12,z,.19,2.35+((i*7)%5)*.02,.05)}for(const x of[-3,3])for(let i=0;i<23;i++)k.box(i%4?w:d,x,.12,-2.2+i*.2,.05,2.4+(1-ab(-2.2+i*.2)/2.4)*.95,.19);
    k.box(d,.45,.14,2.36,.82,2.05,.06).box(mat.steel(),.12,1.05,2.41,.04,.16,.04).box(d,-.4,.14,2.36,.82,2.05,.06).box(d,0,2.2,2.34,1.8,.14,.12);for(const s of[-1,1])k.add(t,new T.BoxGeometry(6.9,.05,2.95),0,3.02,s*1.3,0,s*.4);if(lite)return;k.box(w,-2.2,.14,2.75,.9,.45,.4).add(mat.flat(0xb8452e,.7),new T.TorusGeometry(.27,.07,8,18),2.1,1.6,2.4);
    k.add(mat.wood(0x7a4a2c),new T.BoxGeometry(.05,1.7,.14),2.62,1,2.42,0,0,.12).add(mat.wood(0x7a4a2c),new T.BoxGeometry(.05,1.7,.14),2.4,1,2.42,0,0,-.1)});
// ---------- the made waterfall: a buttress of rock before the cliff, water over three ledges ----------
const rn=(a,b=0,c=0)=>{const s=sn(a*127.1+b*311.7+c*74.7)*43758.5453;return s-fl(s)},sm=t=>t*t*(3-2*t),nz=(x,y,o=0)=>{const i=fl(x),j=fl(y),u=sm(x-i),v=sm(y-j),h=(a,b)=>rn(a,b,o)*2-1;return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
const FH=25,front=(x,y)=>{const t=y/FH,ledge=1.5*(sm(Math.max(0,Math.min(1,(9-y)/1.2)))+sm(Math.max(0,Math.min(1,(17.5-y)/1.2)))),e=Math.max(0,ab(x)-6-3*(1-t));return-3.4-t*3.2+ledge+nz(x*.35,y*.22,1)*1.5+nz(x*.9,y*.6,2)*.7-e*e*.10-Math.exp(-x*x/5)*.9};
function fallRock(k,lite){const nu=lite?12:44,nv=lite?10:46,p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const x=(i/nu-.5)*30,y=-1.5+j/nv*(FH+1.5+nz(x*.2,3,4)*3),e=j==nv?6:0;p.push(x*(1-.12*j/nv),y,front(x,Math.max(0,y))-e)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();k.at(WF.x-C[0],WATER-BED,WF.z-C[1],WF.ry,k=>{k.add(mat.rock(),g);if(!lite)for(let i=0;i<15;i++){const a=i/14*PI,s=.6+rn(i,3)*1.1,q=new T.IcosahedronGeometry(s,2),P=q.attributes.position;for(let n=0;n<P.count;n++){const X=P.getX(n),Y=P.getY(n),Z=P.getZ(n),f=1+nz(X*1.4+i*7,Y*1.4+Z*1.3,5)*.28;P.setXYZ(n,X*f*1.2,Y*f*.75,Z*f)}q.computeVertexNormals();k.add(mat.rock(),q,cs(a)*(5.5+rn(i)*1.5),.05,-1.4+sn(a)*(2.6+rn(i,1)*1.2),rn(i,2)*6)}})}
function fall(){const g=new T.Group(),m=mats.f??=(()=>{const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),u=uv(),t=time,s=noise3(vec3(u.x.mul(26),u.y.mul(5).add(t.mul(2.1)),t.mul(.15))).mul(.5).add(.5),b=noise3(vec3(u.x.mul(9),u.y.mul(2.2).add(t.mul(1.5)),3)).mul(.5).add(.5),amb=lake.zen.mul(.55).add(lake.hz.mul(.55)).add(lake.sunC.mul(max(lake.sun.y,0)).mul(.22)),ed=smoothstep(0,.22,u.x.add(b.mul(.12)).sub(.06)).mul(smoothstep(1,.78,u.x.sub(b.mul(.12)).add(.06)));m.colorNode=amb.mul(mix(vec3(.62,.74,.76),vec3(1.05),s));m.opacityNode=ed.mul(smoothstep(.22,.72,s.mul(.6).add(b.mul(.5)))).mul(.92);return m})();
  const strip=(x0,w0,w1,y1,y0,o)=>{const n=26,p=[],q=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,y=y1+(y0-y1)*t,w=w0+(w1-w0)*t;for(let j=0;j<=4;j++){const x=x0+(j/4-.5)*w;p.push(x,y,Math.max(front(x,y),front(x*.8,y))+o+.25+Math.sqrt(t)*.5);q.push(j/4,(y1-y0)*(1-t)/8)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;ix.push(a,a+5,a+1,a+1,a+5,a+6)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setIndex(ix);G.computeVertexNormals();const M=new T.Mesh(G,m);M.renderOrder=12;g.add(M)};
  strip(0,1.5,2.6,FH-.4,17,.15);strip(-.6,1.6,2.4,17.6,8.6,.15);strip(1.3,1,1.7,17.6,8.6,.2);strip(-1.2,2.2,3.2,9.2,-.1,.2);strip(1.7,1.6,2.4,9.2,-.1,.25);
  // spray at the foot
  const f=mats.s??=(()=>{const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),u=uv(),c=u.sub(.5).length(),n=fractal3(vec3(u.mul(4).add(vec2(0,time.mul(-.7))),time.mul(.3)),2).mul(.5).add(.5);m.colorNode=lake.zen.mul(.5).add(lake.hz.mul(.6)).add(lake.sunC.mul(max(lake.sun.y,0)).mul(.18));m.opacityNode=smoothstep(.5,.12,c).mul(smoothstep(.25,.8,n)).mul(.6);return m})();
  for(const[x,y,z,w,h,r]of[[0,1.3,.4,8,3.6,0],[-1.5,.9,1.4,6,2.4,.5],[1.8,.9,1.2,6,2.4,-.5]]){const M=new T.Mesh(new T.PlaneGeometry(w,h),f);M.position.set(x,y,z);M.rotation.y=r;M.renderOrder=13;g.add(M)}const M=new T.Mesh(new T.PlaneGeometry(9,6).rotateX(-PI/2),f);M.position.set(0,.06,.6);M.renderOrder=11;g.add(M);
  g.position.set(WF.x-C[0],WATER-BED,WF.z-C[1]);g.rotation.y=WF.ry;return g}
// lotus by the boardwalk, reeds at the shore
function lotus(k){const g=[],lf=mat.flat(0x4f7a3a,.6),lf2=mat.flat(0x6b8f45,.6),pk=mat.flat(0xe79ab0,.6),y=WATER-BED;const leaf=r=>{const g=new T.CircleGeometry(r,9,.25,5.9);g.rotateX(-PI/2);return g};let n=0;for(let i=0;i<900&&n<230;i++){const x=1722+rn(i,1)*88,z=-3012+rn(i,2)*44,d=out(x,z);if(d>-1.3||d<-13)continue;if(wayAt(x,z)||[[.9,0],[-.9,0],[0,.9],[0,-.9]].some(o=>wayAt(x+o[0],z+o[1])))continue;if(nz(x*.12,z*.12,7)<-.05)continue;n++;k.add(n%3?lf:lf2,leaf(.22+rn(i,3)*.3),x-C[0],y+.035+rn(i,4)*.03,z-C[1],rn(i,5)*6);
    if(n%8==0)k.at(x-C[0],y,z-C[1],rn(i)*6,k=>{k.cyl(lf,0,-.2,0,.012,.55,.012,5);for(let q=0;q<7;q++)k.add(pk,new T.SphereGeometry(.09,5,4).scale(.45,1,.3),cs(q*.9)*.055,.42,sn(q*.9)*.055,-q*.9+PI/2,.45)})}
  const b=new Bits();for(let i=0;i<620;i++){const s=SHORE[fl(rn(i,8)*SHORE.length)],x=s[0]+(rn(i,9)-.5)*7,z=s[1]+(rn(i,10)-.5)*7,d=exact(x,z);if(d<-1.6||d>.7||x<1700&&z<-3015||keep(x,z)&&hypot(x-1744,z+2975)>16)continue;const h=.7+rn(i,11)*1.1;for(let q=0;q<3;q++)b.box(x-C[0]+(q-1)*.09,rimAt(Math.max(-2.4,d))-BED+h/2,z-C[1]+rn(i,q)*.2,.035,h,.012,rn(i,q+3)*3,(rn(i,q+5)-.5)*.4)}k.add(mat.flat(0x6f8a3c,.8),b.geo())}
// one part each, so that no picture has to wait for all of them
const PARTS=[(k,l)=>{k.object(water()).object(bank());pads(k)},(k,l)=>jetty(k,J,{len:30,dep:9.2,z0:-1.2,pier:16.2,lite:l,gaps:[[-1.3,1.3],[6.6,14]]}),(k,l)=>{gate(k);hut(k,J,-8,-7.5,3.4,2.8,'TIKET / TICKETS',PI);hut(k,J,10.5,-8,4.4,3,'GERAI TASIK',PI);oldShed(k,l)},
  (k,l)=>{fallRock(k,l);k.object(fall())},(k,l)=>jetty(k,L,{len:11,dep:9,z0:-2,pier:8.5,lite:l,gaps:[[-1.3,1.3]]}),boardwalk,tower,picnic,(k,l)=>{if(l)return;
  board(k,J,-12.6,-11.2,PI,['BOAT RIDE','Adults RM 3','Over 60 RM 1.50','Pedal boat RM 15','8 am to 6 pm']);board(k,J,5.2,-15,PI-.5,['GUNUNG LANG','Lake of an old tin mine','Limestone about 400 million years old']);board(k,frame(1826.5,-3056,0),0,0,-PI/2,['MONKEYS LIVE HERE','Do not feed them','Hold on to your snacks'],1.5,.8);board(k,frame(1739.5,-2954,0),0,0,2.4,['LOOKOUT TOWER','Three floors, mind your step'],1.3,.6)},(k,l)=>{if(!l)lotus(k)}];
const one=(f,l)=>{const k=new Kit();f(k,l);return k.done(!l)};
// H is given in the game; the first parts are what one sees from the gate, the others follow a moment later
export function build(H){const g=new T.Group(),n=H?3:PARTS.length;for(let i=0;i<n;i++)g.add(one(PARTS[i],false));let i=n;const next=()=>{if(i>=PARTS.length||i>n&&!g.parent)return;const o=one(PARTS[i++],false);if(g.userData.cast===false)o.traverse(m=>{m.castShadow=false});g.add(o);setTimeout(next,90)};if(i<PARTS.length)setTimeout(next,200);return g}
export function far(){const k=new Kit();for(const f of PARTS)f(k,true);return k.done(false)}
// ---------- boats: their floor is .16 over the water, nose to +z ----------
function hull(L,W,H,nose,m){const st=9,sc=7,p=[],ix=[];for(let i=0;i<=st;i++){const t=i/st,z=-L/2+L*t,w=W/2*(t<nose?1:Math.sqrt(Math.max(.0004,1-((t-nose)/(1-nose))**2.2))),lift=t<.55?0:(t-.55)**2*.9;for(let j=0;j<=sc;j++){const a=(j/sc-.5)*PI;p.push(sn(a)*w*(1-.12*(1-ab(sn(a)))),-.28+lift+(H+.28)*(1-cs(a))**.75,z)}}for(let i=0;i<st;i++)for(let j=0;j<sc;j++){const a=i*(sc+1)+j;ix.push(a,a+1,a+sc+1,a+1,a+sc+2,a+sc+1);ix.push(a,a+sc+1,a+1,a+1,a+sc+1,a+sc+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const q=g.toNonIndexed();q.computeVertexNormals();return q}
export const BOAT={L:6.8,seats:[[-.55,.95],[.55,.95],[-.55,0],[.55,0],[-.55,-.95],[.55,-.95]],drive:[0,-2.35],y:.16,h:.42};
export function motorBoat(){const k=new Kit(),w=mat.flat(0xf0efe8,.35),b=mat.flat(0x2f6fa0,.45),o=mat.flat(0xe8641c,.7);k.add(w,hull(6.8,2.15,.62,.6));k.box(mat.flat(0xb9b4a4,.8),0,.08,-1.05,1.48,.08,4.5);for(const s of[-1,1]){k.box(b,s*1.06,.42,-1.4,.05,.12,3.9);k.box(w,s*1.04,.6,-1.3,.12,.05,4.1)}k.box(w,0,.16,-3.32,2,.5,.12).box(w,0,.5,2.1,1.5,.06,1);
  for(const z of[.95,0,-.95]){k.box(w,0,.16,z,1.56,.4,.34).box(b,0,.55,z,1.84,.06,.4)}k.box(w,0,.16,-2.35,.7,.4,.4).box(b,0,.55,-2.35,.7,.06,.42);const p=mat.steel();for(const s of[-1,1])for(const z of[1.7,-.4,-2.9])k.cyl(p,s*1,.6,z,.022,1.5,.022,6);const top=new Kit();top.box(w,0,2.1,-.6,2.3,.06,5.2).box(b,0,2.05,2,2.3,.12,.04).box(b,0,2.05,-3.2,2.3,.12,.04);
  for(const[x,z]of[[-.8,1.5],[.8,1.5],[-.8,-1.75],[.8,-1.75]])top.box(o,x,1.72,z,.34,.34,.12);k.box(mat.flat(0x23282b,.4),0,.55,-3.6,.34,.5,.42).box(mat.flat(0x23282b,.4),0,-.2,-3.62,.12,.8,.16).add(p,new T.CylinderGeometry(.018,.018,.8,6),.1,.8,-3.05,0,1.35);k.add(o,new T.TorusGeometry(.26,.07,8,16),0,1.3,-3.16);const g=k.done();g.userData.top=top.done();g.add(g.userData.top);return g} // the roof is its own piece: it goes away while the camera looks down on a passenger
export const PEDAL={L:2.7,seats:[[-.38,-.35],[.38,-.35]],y:.05,h:.36};
export function pedalBoat(hex=0xd6452f){const k=new Kit(),a=mat.flat(hex,.4),w=mat.flat(0xf3efe2,.45);for(const s of[-1,1])k.at(s*.62,0,0,0,k=>k.add(a,hull(2.7,.52,.34,.55)));k.box(w,0,-.03,-.05,1.05,.08,2.1).box(a,0,.3,1.02,1.3,.1,.4);for(const s of[-1,1]){k.box(w,s*.38,.05,-.35,.5,.45,.42).add(w,new T.BoxGeometry(.5,.55,.08),s*.38,.78,-.62,0,-.18);k.cyl(mat.steel(),s*.38,.24,.42,.02,.1,.02,6)}
  k.box(a,0,.12,-1.05,1.1,.5,.5);k.cyl(mat.steel(),0,.12,.2,.02,.55,.02,6);k.box(mat.flat(0x222222,.6),0,.66,.16,.05,.03,.3);for(const s of[-1,1])for(const z of[.75,-.95])k.cyl(mat.steel(),s*.78,.3,z,.017,1.4,.017,6);const g=new T.CylinderGeometry(1.5,1.5,2,12,1,true,-.58,1.16);g.rotateX(-PI/2);k.add(a,g,0,.3,-.1);const q=g.clone();q.index.array.reverse();k.add(w,q,0,.28,-.1);return k.done()}
