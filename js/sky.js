// Sky, sun, moon, weather, sky light, shadows and haze (WebGPU, or WebGL2 as backup).
// Nothing here touches a material. The scene carries it, so every lit material gets the same light:
//  - scene.fogNode: haze that thins with height and glows toward the sun
//  - Cascades: three nested shadow maps for one sun
//  - City: a light that darkens what is under a roof (top-down height map) and lights the street at night (top-down map of
//    street lamps, lit shop fronts and arcade tubes). js/post.js reads the same map for the glow in the air
// Interiors are their own scenes, so they keep their own light.
import {back} from './lite.js';import * as T from 'three';import {glowLight,spots} from './streetlight.js';
import {tops,deepK} from './ground.js';
import {Fn,If,Loop,uniform,texture,uv,float,vec2,vec3,vec4,mix,smoothstep,step,clamp,min,max,abs,pow,exp,dot,length,normalize,fract,floor,sin,cos,atan,asin,select,output,attribute,varying,varyingProperty,positionGeometry,renderGroup,shadow,lightShadowMatrix,positionWorld,positionWorldDirection,normalWorld,cameraPosition,cameraViewMatrix,diffuseContribution,fwidth} from 'three/tsl';

const un=v=>uniform(v).setGroup(renderGroup),uV=(x=0,y=0,z=0)=>un(new T.Vector3(x,y,z)),uC=()=>un(new T.Color());
const SIZE=256,HR=512,mapRT=o=>new T.RenderTarget(HR,HR,{type:T.HalfFloatType,depthBuffer:false,...o});

// Sky photos: upper half of real skies (Poly Haven, CC0), sun height in degrees and where the sun is across the picture.
// Stored as (light/8)^(1/2.4) with a mean of 1, so they follow the brightness of KEY.
const PHOTO={day:[49.2,.5977],dawn:[7,.6055],gold:[18.3,.6211],dusk:[12.7,.5898],rain:[23.9,.5898]};
// full from, full to, photo, side of the sky the sun is on. In between, one fades into the next
const PLAN=[[0,6.7,'dusk',0],[7.1,8.2,'dawn',0],[9,12.3,'day',0],[13.7,16.8,'day',1],[17.6,19.4,'gold',1],[20.1,24,'dusk',1]];
// sun height, zenith, horizon away from the sun, horizon toward the sun (linear light)
const KEY=[[-.52,[.0105,.0170,.035],[.044,.044,.054],[.056,.050,.052]],[-.36,[.017,.031,.072],[.058,.066,.096],[.082,.074,.086]],[-.25,[.040,.075,.160],[.100,.125,.185],[.150,.132,.150]],[-.14,[.062,.112,.222],[.155,.190,.272],[.290,.220,.215]],[-.06,[.078,.136,.262],[.205,.235,.315],[.50,.32,.26]],[.03,[.090,.152,.30],[.27,.27,.34],[1.20,.59,.27]],[.14,[.125,.215,.41],[.50,.45,.50],[1.30,.66,.28]],[.32,[.145,.265,.49],[.55,.57,.60],[1.10,.80,.50]],[1,[.112,.276,.51],[.52,.665,.765],[.81,.825,.79]]].map(k=>[k[0],...k.slice(1).map(c=>new T.Color(...c))]);
const key=(y,i,o)=>{let k=0;while(k<KEY.length-2&&y>KEY[k+1][0])k++;return o.lerpColors(KEY[k][i],KEY[k+1][i],T.MathUtils.clamp((y-KEY[k][0])/(KEY[k+1][0]-KEY[k][0]),0,1))};

// ---------- one sun, nested shadow maps (three at quality 2, two at 1, one at 0): near ones are sharp, far ones are redrawn less often ----------
class Slice extends T.Object3D{constructor(){super();this.target=new T.Object3D();this.castShadow=true;this.shadow=new T.DirectionalLight().shadow;this.shadow.autoUpdate=false}}
class Cascades extends T.ShadowBaseNode{static get type(){return'Cascades'}
  constructor(light,slices){super(light);this.slices=slices;this.maps=slices.map(s=>shadow(s,s.shadow));this.last=un(2)}
  updateBefore(){} // each map updates itself when its needsUpdate is set
  setup(){const e=this.slices.map(s=>lightShadowMatrix(s).mul(vec4(positionWorld,1)).xy.sub(.5).abs());
    return Fn(b=>{this.setupShadowPosition(b);const w=e.map(c=>smoothstep(.42,.485,max(c.x,c.y)).oneMinus().toVar()),s=float(1).toVar();
      If(this.last.greaterThan(.5),()=>{If(this.last.greaterThan(1.5).and(w[0].lessThan(1)).and(w[1].lessThan(1)).and(w[2].greaterThan(0)),()=>{s.assign(mix(1,this.maps[2],w[2]))});
        If(w[0].lessThan(1).and(w[1].greaterThan(0)),()=>{s.assign(mix(s,this.maps[1],w[1]))})});
      If(w[0].greaterThan(0),()=>{s.assign(mix(s,this.maps[0],w[0]))});return s})()}}

// ---------- roofs and street lamps, seen from above ----------
const city={map:un(new T.Vector4(0,0,1/SIZE,0)),on:un(0),lit:un(0),bounce:uV(),lamp:uV(),vis:mapRT(),lamps:mapRT()};
const skyVis=Fn(([p,n])=>{const u=p.xz.add(n.xz.mul(1.3)).sub(city.map.xy).mul(city.map.z).add(.5),q=texture(city.vis.texture,u),y=clamp(p.y.add(max(n.y,0).mul(.3)).sub(city.map.w).div(40),-1,1).add(.014).toVar();
  // share of the roofs nearby that are lower than this spot, from their mean and spread (Chebyshev)
  const ch=m=>{const v=max(m.y.sub(m.x.mul(m.x)),1.6e-4),d=max(m.x.sub(y),0);return clamp(v.div(v.add(d.mul(d))).sub(.1).div(.9),0,1)};
  return mix(vec2(1),vec2(ch(q.xy),ch(q.zw)),smoothstep(.42,.49,max(abs(u.x.sub(.5)),abs(u.y.sub(.5)))).oneMinus().mul(city.on))});
class City extends T.Light{constructor(){super(0xffffff,1);this.type='City'}}
City.registerNode(class extends T.AnalyticLightNode{static get type(){return'CityNode'}
  setup(b){const{reflectedLight,ambientOcclusion}=b.context,v=skyVis(positionWorld,normalWorld).toVar(),s=v.x.mul(v.y.mul(.6).add(.4)).toVar();
    // Water is so smooth that three.js takes its whole mirror away where s falls under a quarter: beside trees and pavilions an olive wedge lay on the lake. The bank is darkened by js/ground.js
    ambientOcclusion.mulAssign(b.material.userData.deep?mix(s,s.mul(.35).add(.65),deepK):s);
    // covered spots still get light that bounced off the street
    reflectedLight.directDiffuse.addAssign(diffuseContribution.mul(city.bounce).mul(s.oneMinus()));
    const lp=texture(city.lamps.texture,positionWorld.xz.sub(city.map.xy).mul(city.map.z).add(.5)).toVar(),w=max(lp.r,1e-4).toVar(),to=vec3(lp.g.div(w),lp.a.div(w).sub(positionWorld.y.sub(city.map.w)),lp.b.div(w)).toVar();
    // street lamps (high) shine down, and not under a roof; shop light comes from the side
    const hi=smoothstep(3,6,lp.a.div(w)).toVar();
    // lit streets and shop fronts throw light back up, so faces turned away from the lamp still read; a little of it always stays near the player
    reflectedLight.directDiffuse.addAssign(diffuseContribution.mul(city.lamp).mul(city.lit).mul(min(lp.r,1.5).mul(.036).add(smoothstep(90,20,length(positionWorld.sub(cameraPosition))).mul(max(normalWorld.y,0).mul(.030).add(.008)))));
    b.lightsNode.setupDirectLight(b,this,{lightDirection:normalize(cameraViewMatrix.mul(vec4(to,0)).xyz),lightColor:city.lamp.mul(lp.r).mul(mix(1,v.x.mul(.75).add(.25).mul(clamp(to.y.div(length(to)).mul(1.5),0,1)),hi)).mul(smoothstep(-1.2,.8,to.y)).mul(city.lit)})}});

// ---------- heaps of cloud: single clouds out of the photo of the day sky, set round the town again in other sizes, some as towers ----------
// where they are in that photo: left, right (0..1 across), bottom, top (0..1 up)
const CLOUDS=[[.191,.276,.235,.43],[.355,.43,.22,.42],[.462,.503,.14,.265],[.762,.895,.14,.32],[.962,.996,.21,.305],[.255,.294,.09,.262]];
// px: that photo as bytes, w x h. Sheet, azimuth across and root of the elevation up: r how solid (thick in the middle), g light on it, b when it comes (the ones near 1 first)
export function puffSheet(px,w,h,W,H,done,ms=5){const{min,max,sqrt,round,PI,exp,cos,hypot}=Math,ss=(a,b,v)=>{v=min(1,max(0,(v-a)/(b-a)));return v*v*(3-2*v)},D=new Uint8Array(W*H*4);let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;
  function*make(){const cut=[];for(const[a,b,c,d]of CLOUDS){const x0=round(a*w),y0=round((1-d)*h),n=round((b-a)*w),m=round((d-c)*h),M=new Float32Array(n*m),L=new Float32Array(n*m),Q=new Float32Array(n*m),l=[],
        blur=(A,r)=>{for(const[st,N,sk,O]of[[1,n,n,m],[n,m,1,n],[1,n,n,m],[n,m,1,n]]){const B=new Float32Array(n*m);for(let q=0;q<O;q++){let t=0;for(let i=-r;i<N;i++){const f=i+r,g=i-r-1;if(f<N)t+=A[q*sk+f*st];if(g>=0)t-=A[q*sk+g*st];if(i>=0)B[q*sk+i*st]=t/(min(N-1,i+r)-max(0,i-r)+1)}}A=B}return A};
      // the photo keeps colour only in squares of 8 dots: smoothed, and the light puts the fine edge back
      for(let i=0;i<n*m;i++){const k=((y0+(i/n|0))*w+x0+i%n)*4;Q[i]=px[k]/max(px[k+2],3);L[i]=px[k+1]/255}const S=blur(Q,round(w/410)),U=blur(L,round(w/410));yield;
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=j*n+i,g=L[o],q=S[o]+(g-U[o])*1.4,v=1-(y0+j+.5)/h,z=.70+.22*exp(-9*v),e=min(i,n-1-i,j,m-1-j)/(w/200);M[o]=ss(z+.05,z+.20,q)*min(1,e);if(M[o]>.5)l.push(g)}
      // thick in the middle: the mask blurred, twice each way
      const A=blur(M,max(2,round(min(n,m)*.14)));yield;
      l.sort((a,b)=>a-b);const lo=l[l.length*.06|0]||0,hi=l[l.length*.96|0]||1;for(let i=0;i<n*m;i++){M[i]*=.42+.58*min(1,A[i]*1.25);L[i]=min(1,max(0,(L[i]-lo)/(hi-lo+.01)))}cut.push({n,m,M,L,e:(c+d)/2*90,W:(b-a)*360*cos((c+d)/2*PI/2),H:(d-c)*90})}
    // cloud, degrees round, base and width in degrees, how much taller than in the photo, when. Towers first, then what still finds room: no two on the same piece of sky
    const T=[],B=[],put=(k,e,z,t,o)=>{for(let q=0;q<60;q++){const a=R()*360,E=e(R()),c=cut[k],hh=c.H*z/c.W*t,w2=z/cos((E+hh/2)*PI/180)+1;if(B.some(b=>{const x=((a-b[0]+540)%360)-180;return x<b[1]&&x>-w2&&E<b[3]&&E+hh>b[2]}))continue;B.push([a,w2,E,E+hh+.5]);T.push([k,a,E,z,t,o]);return}};
    for(let i=0;i<5;i++)put([1,0,3,1,0][i],r=>3+r*3,34+R()*14,1.3+R()*.35,.50+R()*.3);for(let i=0;i<14;i++)put([0,1,3,0,1,3,2][i%7],r=>5+r*18,13+R()*13,1+R()*.3,.42+R()*.5);for(let i=0;i<34;i++)put([2,4,5,0,3,1,4][i%7],r=>2.2+r*r*14,5+R()*8,1+R()*.3,.42+R()*.52);
    for(const[k,a,e,z,t,o]of T){const c=cut[k],f=z/c.W,hh=c.H*f*t,mir=R()<.5,X0=(a/360*W)|0,wd=z/cos((e+hh/2)*PI/180)/360*W,j0=max(0,(sqrt(e/90)*(H-1))|0),j1=min(H-2,sqrt((e+hh)/90)*(H-1)+1|0);
      for(let j=j0;j<=j1;j++){const y=1-((j/(H-1))**2*90-e)/hh;if(y<0||y>=1)continue;const sy=min(c.m-1.001,y*c.m),iy=sy|0,fy=min(iy+1,c.m-1),ty=sy-iy;
        for(let i=0;i<wd;i++){let x=(i+.5)/wd;if(mir)x=1-x;const sx=min(c.n-1.001,x*c.n),ix=sx|0,fx=min(ix+1,c.n-1),tx=sx-ix,at=q=>(q[iy*c.n+ix]*(1-tx)+q[iy*c.n+fx]*tx)*(1-ty)+(q[fy*c.n+ix]*(1-tx)+q[fy*c.n+fx]*tx)*ty,m=at(c.M),q=4*(j*W+(X0+i)%W);
          // the empty room round a cloud takes its number as well, so that its edge stays its own
          if(m<.02){if(!D[q])D[q+2]=max(D[q+2],o*255);continue}const g=min(1,m*3),l=at(c.L)*255;if(m*255>D[q])D[q]=m*255;D[q+1]+=(l-D[q+1])*g;D[q+2]=o*255}}yield}}
  const g=make(),go=()=>{const t=performance.now();do{if(g.next().done)return done(D)}while(performance.now()-t<ms);setTimeout(go,12)};go()}

export function makeSky(scene,renderer){
  let R=renderer,quality=2;scene.onBeforeRender=r=>{R??=r};
  const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;const F=v=>un(v),pic=()=>texture(blank);
  city.lit.value=0;const u={sun:uV(0,1,0),moon:uV(0,1,0),day:F(1),gold:F(0),cloud:F(.45),time:F(0),rain:F(0),zen:uC(),hzA:uC(),hzS:uC(),disc:uC(),ground:uC(),gain:F(1),photo:F(0),mixAB:F(0),raw:F(0),dusk:F(0),iA:pic(),iB:pic(),iR:pic(),pA:uV(),pB:uV(),pR:uV(),
    // weather (js/more/weather.js): the way the storm comes from, how much of the sky its cloud has taken, metres to its rain and how thick that is, its colours; heaps of cloud; a flash and where; the bow; low cloud on the hills
    front:uV(1,0,0),roll:F(0),far:F(9000),wall:F(0),deck:uC(),fall:uC(),cum:F(0),puff:pic(),flash:F(0),fdir:uV(1,.2,0),bow:F(0),band:F(0),bandC:uC(),hills:F(40)};
  const haze={d:F(0),k:F(1/420),y:F(40),far:F(.00004),mist:F(0)};
  let env=null,envAt=null,envWait=0,puffWait=false,cutting=false;const tex={},ld=new T.TextureLoader();
  for(const k in PHOTO)ld.load(new URL(`../tex/sky/${k}.webp`,import.meta.url).href,x=>{x.wrapS=T.RepeatWrapping;x.generateMipmaps=false;x.minFilter=T.LinearFilter;tex[k]=x;x.userData.stays=k=='day';/* puffs() cuts its clouds out of it */envAt=null;envWait=0;if(k=='day'&&puffWait)sky.puffs()});
  const h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453)),toSun=v=>pow(dot(v,u.sun).mul(.5).add(.5),5);
  // p: turn, height of our sun and how far its place in the photo is from that (both 0..1 of the way up). Only the sky about the sun moves; the clouds along the horizon keep their shape
  const photo=(t,v,p)=>{const e=asin(clamp(v.y,0,1)).div(Math.PI/2),q=t.sample(vec2(atan(v.z,v.x).div(2*Math.PI).add(p.x),select(u.raw.greaterThan(.5),e.mul(.5).add(.5),clamp(e.add(p.z.mul(smoothstep(0,p.y,e)).mul(smoothstep(1,p.y,e))),.002,.998)))).level(0).rgb;return select(u.raw.greaterThan(.5),q,pow(q,vec3(2.4)).mul(8))};
  // Rain that is somewhere else: a grey curtain from the cloud to the ground, front.xz the way to it. Below 0 metres it stands all round us. len = how far this ray goes
  const curtain=(v,len)=>max(min(len,float(750).div(max(v.y,.02))).sub(max(u.far,0).div(max(dot(v.xz,u.front.xz),.05))),0).mul(u.wall);
  const skyNode=forEnv=>Fn(()=>{const v=positionWorldDirection.toVar(),y=max(v.y,0).toVar(),mu=dot(v,u.sun).toVar(),mp=max(mu,0),half=mu.mul(.5).add(.5).toVar(),hz=mix(u.hzA,u.hzS,pow(half,5)).toVar();
    const c=mix(hz,mix(u.zen,hz,u.gold.mul(.25).mul(half.mul(half))),pow(y.oneMinus(),3.4).oneMinus()).toVar(),g=select(u.raw.greaterThan(.5),float(1),u.gain);
    const q=mix(photo(u.iA,v,u.pA),photo(u.iB,v,u.pB),u.mixAB).mul(g).toVar();q.assign(mix(q,q.mul(u.hzS).div(dot(u.hzS,vec3(.3,.5,.2))),u.gold.mul(.9).min(.8).mul(pow(half,3))));q.assign(mix(q,c.mul(clamp(dot(q,vec3(.3,.55,.15)).div(max(u.gain,.001)),.45,1.9)),u.dusk));
    // clouds with the sun behind us are the white ones; in the photo they are grey
    q.mulAssign(smoothstep(.7,1.5,dot(q,vec3(.333)).div(max(u.gain,.001))).mul(half.oneMinus()).mul(u.day).mul(.55).add(1));c.assign(mix(c,q,u.photo));
    const toF=dot(v,vec3(u.front.x.mul(.95),.12,u.front.z.mul(.95))).toVar(),cv=smoothstep(-.34,.34,u.roll.mul(2.7).sub(1.36).add(toF)).toVar(),ov=photo(u.iR,v,u.pR).toVar(),az=atan(v.z,v.x).div(2*Math.PI).toVar();
    // heaps of cloud: one sheet of photographed clouds. Each has its number and grows out of its middle when the level sinks below that; at dusk they are lit from under the horizon
    const heap=float(0).toVar();If(u.cum.add(u.dusk).greaterThan(.01),()=>{const el=asin(clamp(v.y,0,1)).div(Math.PI/2).toVar(),pf=u.puff.sample(vec2(az.add(u.time.mul(.00022)),el.sqrt().max(.004).min(.996))).level(0).toVar(),lv=mix(1.02,.38,clamp(u.cum.add(u.dusk.mul(.10)).mul(toF.mul(.30).add(.78)),0,1)),gr=clamp(pf.b.sub(lv).div(.16),0,1).toVar();
      heap.assign(smoothstep(gr.oneMinus(),float(1.55).sub(gr),pf.r).mul(gr.mul(4).min(1)).mul(u.dusk.mul(.75).oneMinus()));const lit=hz.mul(u.dusk.mul(half).mul(.75).add(.5)).add(u.disc.mul(half.mul(.06).add(.38))),hc=mix(mix(u.hzA,u.zen,.5).mul(u.day.mul(.17).add(.55)),lit,pf.g).toVar();
      hc.addAssign(u.disc.mul(smoothstep(.75,.25,pf.r).mul(pow(half,10)).mul(.30)));hc.assign(mix(hc,hz,exp(el.mul(-22)).mul(.55)));c.assign(mix(c,hc.mul(mix(1,.72,cv)),heap.mul(.97)))});
    const cover=max(max(cv,heap),smoothstep(.9,1.6,dot(q,vec3(.333)).div(max(u.gain,.001))).mul(.5).mul(u.photo)).toVar();
    // the storm's own cloud: the rainy sky photo in the colour of the storm, blue-black along its edge
    const edge=cv.mul(cv.oneMinus()).mul(4);c.assign(mix(c.mul(mix(1,ov.g.mul(.55).add(.5),u.photo.oneMinus().mul(.8).mul(cv))),mix(u.deck.mul(clamp(ov.g,.42,1.75)).mul(mix(vec3(1),vec3(.62,.68,.78),edge)),c,u.raw),cv));c.assign(mix(c,hz,exp(y.mul(-13)).mul(.9)));
    c.addAssign(u.disc.mul(pow(mp,60).mul(.035).add(pow(mp,700).mul(.16))).mul(cv.oneMinus()));
    // lightning lights the cloud from inside
    If(u.flash.greaterThan(.003),()=>{const fl=dot(v,u.fdir).mul(.5).add(.5);c.addAssign(vec3(.62,.70,1).mul(u.flash).mul(pow(fl,26).mul(2.2).add(pow(fl,5).mul(.35)).add(.05)).mul(clamp(ov.g,.4,1.8)).mul(max(cv,.25)))});
    // the falling rain far off, in slanting threads
    If(u.wall.greaterThan(1e-6),()=>{const cu=exp(curtain(v,float(9000)).negate()),th=sin(az.mul(410).add(v.y.mul(9))).mul(sin(az.mul(171).sub(v.y.mul(5)))).mul(.025).add(1);c.assign(mix(u.fall.mul(th),c,mix(cu,float(1),smoothstep(.12,.5,v.y).mul(u.roll.oneMinus()).mul(.4))))});
    // the bow stands opposite the sun, 42 degrees round that point, red outside; the second one at 51, the other way round
    If(u.bow.greaterThan(.002).and(mu.lessThan(-.4)),()=>{const g=asin(clamp(mu.negate(),-1,1)).mul(-180/Math.PI).add(90).toVar(),bow=(a,w)=>{const t=g.sub(a).div(w);return vec3(smoothstep(.45,.80,t).mul(smoothstep(1.12,.88,t)).add(smoothstep(.0,.08,t).mul(smoothstep(.22,.1,t)).mul(.35)),smoothstep(.25,.55,t).mul(smoothstep(.86,.6,t)),smoothstep(-.05,.16,t).mul(smoothstep(.55,.3,t)))};
      c.addAssign(bow(40.2,2.6).add(bow(53.8,-3.4).mul(.28)).add(vec3(.10).mul(smoothstep(40.6,37,g))).mul(u.bow).mul(max(u.hzS.g,.12)).mul(.55).mul(smoothstep(0,.05,v.y)).mul(cv.mul(.6).add(.4)))});
    if(forEnv)return vec4(mix(min(c,vec3(6)),u.ground,smoothstep(.03,-.06,v.y)),1);
    const clear=u.day.oneMinus().mul(pow(cover.oneMinus(),4)).mul(step(0,v.y)),sp=floor(v.xz.div(v.y.add(.35)).mul(230)),m=dot(v,u.moon);
    c.addAssign(vec3(.5,.55,.68).mul(step(.9982,h2(sp))).mul(h2(sp.add(3))).mul(smoothstep(.05,.4,y)).mul(u.gold.oneMinus()).mul(clear));
    c.addAssign(vec3(1.5,1.45,1.3).mul(smoothstep(.99985,.9999,m)).add(pow(max(m,0),900).mul(.05)).mul(clear));
    c.addAssign(u.disc.mul(smoothstep(.9999,.99995,mu)).mul(7).mul(cover.oneMinus()).mul(step(0,v.y)));return vec4(c,1)})();
  scene.background=null;const domeN=scene.backgroundNode=skyNode(false),envScene=new T.Scene();envScene.backgroundNode=skyNode(true);

  const layer=(d,dy,k)=>{const a=dy.mul(k).toVar();return d.mul(exp(clamp(cameraPosition.y.sub(haze.y).mul(k),-1,30).negate())).mul(select(abs(a).lessThan(.001),float(1),exp(max(a,-20).negate()).oneMinus().div(a)))};
  scene.fogNode=Fn(b=>{const r=positionWorld.sub(cameraPosition).toVar(),d=length(r).toVar(),od=haze.d.mul(layer(d,r.y,haze.k)).add(haze.mist.mul(layer(d,r.y,float(.024)))),ry=r.div(max(d,.001)).toVar(),cu=float(0).toVar(),bk=float(0).toVar(),
    tr=vec3(1).toVar();If(u.wall.greaterThan(1e-6),()=>{cu.assign(curtain(ry,d))});tr.assign(exp(od.negate().sub(cu).sub(haze.far.mul(d).mul(vec3(.55,1,1.9)))));
    // a flat bank of low cloud along the foot and the flanks of the hills; the streets stay clear
    If(d.greaterThan(260).and(u.band.greaterThan(.01)),()=>{const w=positionWorld,h=w.y.sub(u.hills).toVar();bk.assign(smoothstep(260,900,d).mul(u.band).mul(smoothstep(4,34,h)).mul(smoothstep(sin(w.x.mul(.0051)).add(sin(w.z.mul(.0067).add(w.x.mul(.0023)))).mul(20).add(82),float(24),h)).mul(sin(w.x.mul(.021).add(w.y.mul(.05))).mul(sin(w.z.mul(.017).add(w.y.mul(.03)))).mul(.30).add(.72)))});
    // glows that add light must not add haze as well
    if(b.material.blending===T.AdditiveBlending)return vec4(output.rgb.mul(tr),output.a);
    return vec4(mix(mix(mix(u.hzA,u.hzS,toSun(ry)),u.fall,cu.div(cu.add(od).add(1e-5))),mix(output.rgb,u.bandC,bk),tr),output.a)})();

  const slices=[0,1,2].map(()=>new Slice()),sun=new T.DirectionalLight(0xffffff,3),CAS=[[[55,20]],[[26,10],[150,95]],[[24,9],[92,60],[380,230]]];sun.castShadow=true;const cas=sun.shadow.shadowNode=new Cascades(sun,slices);scene.add(sun,sun.target,new City());
  let drawn=false; // once a shadow map is in use it never shrinks: WebGL keeps the old texture bound and draws wrongly
  const setShadows=()=>{cas.last.value=quality;slices.forEach((s,i)=>{const r=(CAS[quality][i]||[1])[0],c=s.shadow.camera,m=quality==2?2048:quality?[2048,1024,16][i]:[1024,16,16][i];s.r=r;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=i==2?1500:700;c.updateProjectionMatrix();s.shadow.normalBias=r*2/m*1.3;s.shadow.bias=-.00012;s.shadow.radius=1.4;const M=drawn?Math.max(m,s.shadow.mapSize.x):m;s.shadow.mapSize.set(M,M);s.key=null})};setShadows();
  const hemi=new T.HemisphereLight(0xffffff,0x80765f,.1);scene.add(hemi);
  // ---------- falling water. Everything here is moved by the graphics chip and knows the roofs from the map of heights below: no drop falls under one ----------
  const hRT=new T.RenderTarget(HR,HR,{type:T.HalfFloatType});tops.map.value=hRT.texture;const roofAt=p=>texture(hRT.texture,p.sub(city.map.xy).mul(city.map.z).add(.5)).level(0).r.mul(40).add(city.map.w);
  const DROPS=2600,rainU={at:uV(),c:uC(),a:F(0),w:uV(),drip:F(0),steam:F(0),veil:F(0),dry:un(new T.Vector4(0,0,0,-1))},rain=new T.Group();rain.name='rain';rain.userData.loose=1;rain.visible=false;scene.add(rain);
  const quad=new T.PlaneGeometry(1,1),many=(n,k,A)=>{const g=new T.InstancedBufferGeometry();g.index=quad.index;for(const q of['position','uv','normal'])g.setAttribute(q,quad.attributes[q]);if(!A){A=new Float32Array(n*4);for(let i=0;i<A.length;i++)A[i]=Math.random()}g.setAttribute(k,new T.InstancedBufferAttribute(A,4));g.instanceCount=n;return g},
    wetM=()=>new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),put=(g,m,o=9)=>{const e=new T.Mesh(g,m);e.frustumCulled=false;e.renderOrder=o;rain.add(e);return e},
    // light on water in the air: the sky, and any lamp or lit shop close by
    shine=(xz,y)=>{const lp=texture(city.lamps.texture,xz.sub(city.map.xy).mul(city.map.z).add(.5)).level(0).toVar(),hy=lp.a.div(max(lp.r,1e-4)).add(city.map.w).sub(y);return rainU.c.add(city.lamp.mul(lp.r.mul(exp(abs(hy).mul(-.28))).mul(city.lit).mul(.45))).add(vec3(.5,.56,.75).mul(u.flash))},
    // 0 under the umbrella or in the car of the player: dry = x, height, z, radius
    inDry=(P,Y)=>step(rainU.dry.w,length(P.sub(rainU.dry.xz))).add(step(rainU.dry.y,Y)).min(1),
    // a spot in a square of cell metres round the camera: a (0..1) stays where it is in the world while the camera moves
    round=(a,c,cell)=>fract(a.sub(c.div(cell))).sub(.5).mul(cell),toss=(id,a,m)=>fract(sin(id.mul(m).add(a.mul(78.2))).mul(4375.5));
  // streaks at three depths, leaning with the wind
  const drops=(()=>{const m=wetM(),R=attribute('iR','vec4'),lay=floor(R.w.mul(3)),cell=select(lay.lessThan(.5),float(9),select(lay.lessThan(1.5),float(24),float(54))),HT=float(18),q=positionGeometry,sh=varyingProperty('vec4','vRain');
    m.positionNode=Fn(()=>{const c=rainU.at,lean=rainU.w.xz,y=fract(R.z.sub(u.time.mul(R.w.mul(.12).add(.50))).sub(c.y.div(HT))).mul(HT).sub(6).toVar(),w=vec2(round(R.x,c.x,cell),round(R.y,c.z,cell)).sub(lean.mul(y)).toVar(),d=length(vec3(w.x,y,w.y)).toVar(),len=fract(R.w.mul(37)).mul(.35).add(.40).toVar(),wd=max(d.mul(.0013),.005).toVar(),P=w.add(c.xz).toVar(),Y=y.add(c.y).toVar();
      sh.assign(vec4(shine(P,Y),smoothstep(.7,2.2,d).mul(smoothstep(46,14,d)).mul(min(1,float(.006).div(wd)).mul(.5).add(.5)).mul(rainU.a).mul(step(roofAt(P),Y.sub(len.mul(.5)))).mul(inDry(P,Y))));
      const s=normalize(vec3(w.y.negate(),0,w.x));return c.add(vec3(w.x,y,w.y)).add(s.mul(q.x.mul(wd))).add(vec3(lean.x.negate(),1,lean.y.negate()).mul(q.y.mul(len)))})();
    m.colorNode=Fn(()=>{const e=uv();return vec4(sh.rgb,sh.a.mul(e.y.mul(e.y.oneMinus()).mul(4)).mul(abs(e.x.sub(.5)).mul(2).oneMinus().mul(.6).add(.4)))})();return put(many(DROPS,'iR'),m)})();
  // heavy rain: three round curtains of many thin threads, 9, 4.5 and 20 m away; every pixel looks up the roof above it, so they end where a roof begins (a corner every 2 to 5 m let rain in under eaves and platforms)
  const veil=(()=>{const g=new T.BufferGeometry(),P=[],I=[],N=40,Y=[-5,-2.5,-1,.5,2,4,7,11,16];[9,4.5,20].forEach((r,k)=>{const o=P.length/3;for(const y of Y)for(let i=0;i<=N;i++)P.push(i/N,y*(k>1?1.3:1),k);for(let j=0;j<Y.length-1;j++)for(let i=0;i<N;i++){const a=o+j*(N+1)+i;I.push(a,a+1,a+N+2,a,a+N+2,a+N+1)}});g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    const m=wetM(),q=positionGeometry,sh=varyingProperty('vec4','vVl'),A=varying(vec3(q.x,q.y,q.z)),at=varyingProperty('vec3','vVp'),lean=rainU.w;m.positionNode=Fn(()=>{const r=select(q.z.lessThan(.5),float(9),select(q.z.lessThan(1.5),float(4.5),float(20))).toVar(),a=q.x.mul(2*Math.PI),p=vec3(cos(a).mul(r).sub(lean.x.mul(q.y)),q.y,sin(a).mul(r).sub(lean.z.mul(q.y))).add(rainU.at).toVar();at.assign(p);sh.assign(vec4(shine(p.xz,p.y),inDry(p.xz,p.y)));return p})();
    m.colorNode=Fn(()=>{const n=select(A.z.lessThan(.5),float(150),select(A.z.lessThan(1.5),float(83),float(230))),thread=(n,sp,h,o)=>{const x=A.x.mul(n),c=floor(x),k=fract(sin(c.mul(12.99).add(o)).mul(4375.5)).toVar(),w=fwidth(x).toVar(),t=fract(A.y.div(h).add(u.time.mul(sp.div(h)).mul(k.mul(.25).add(.9))).add(k.mul(17))),e=max(w,.05);return smoothstep(e,0,abs(fract(x).sub(.5).sub(k.sub(.5).mul(.6)))).mul(min(1,float(.09).div(e))).mul(smoothstep(0,.05,t)).mul(smoothstep(k.mul(.35).add(.18),.05,t)).mul(smoothstep(.8,.6,w))};
      const f=thread(n,float(9.5),float(5.5),1).add(thread(n.mul(1.73),float(10.5),float(4.1),7).mul(.8));return vec4(sh.rgb.mul(1.12),clamp(f,0,1).mul(sh.a).mul(step(roofAt(at.xz),at.y)).mul(rainU.veil).mul(smoothstep(-4.9,-3.4,A.y)))})();const e=put(g,m,9);return e})();
  // where they land: a small crown for a fifth of a second, on the road and on roofs, never on the line between the two
  const crowns=(()=>{const m=wetM(),R=attribute('iR','vec4'),q=positionGeometry,sh=varyingProperty('vec4','vSpl');
    m.positionNode=Fn(()=>{const c=rainU.at,k=u.time.mul(R.w.mul(1.4).add(3.2)).add(R.z.mul(17)).toVar(),id=floor(k).toVar(),t=fract(k).toVar(),cell=select(R.w.lessThan(.45),float(9),float(26)),w=vec2(round(toss(id,R.x,12.99),c.x,cell),round(toss(id,R.y,39.35),c.z,cell)).toVar(),P=w.add(c.xz).toVar(),y=roofAt(P).toVar(),flat=step(abs(roofAt(P.add(vec2(.7,.7))).sub(y)),.3).mul(step(abs(roofAt(P.sub(vec2(.7,.7))).sub(y)),.3)),d=length(vec3(w.x,y.sub(c.y),w.y)).toVar(),z=t.mul(.7).add(.3).mul(R.y.mul(.07).add(.07)).mul(max(1,d.mul(.07))).toVar();
      sh.assign(vec4(shine(P,y),flat.mul(t.oneMinus()).mul(smoothstep(.8,2,d)).mul(smoothstep(21,8,d)).mul(rainU.a).mul(.75).mul(inDry(P,y))));const s=normalize(vec3(w.y.negate(),0,w.x));return vec3(P.x,y.add(.035),P.y).add(s.mul(q.x.mul(z).mul(1.5))).add(vec3(0,q.y.add(.5).mul(z),0))})();
    m.colorNode=Fn(()=>{const e=uv(),x=e.x.sub(.5).mul(2),y=e.y,l=abs(y.sub(x.mul(x).mul(.85))),r=smoothstep(.16,.02,l).mul(smoothstep(1,.7,abs(x))).mul(.7).add(smoothstep(.09,.01,abs(abs(x).sub(y.mul(.62).add(.12)))).mul(smoothstep(.95,.5,y))).add(smoothstep(.07,.01,abs(x.sub(y.mul(.12)))).mul(smoothstep(.62,.2,y)));return vec4(sh.rgb,sh.a.mul(clamp(r,0,1)))})();return put(many(700,'iR'),m)})();
  // water running off the edge of roofs near by: iE = x, top, z, how much; iR = metres down, way out x,z, chance
  const EDGE=320,gE=new Float32Array(EDGE*4),gR=new Float32Array(EDGE*4),eaves=(()=>{const g=many(EDGE,'iE',gE);g.setAttribute('iR',new T.InstancedBufferAttribute(gR,4));g.instanceCount=0;const m=wetM(),E=attribute('iE','vec4'),R=attribute('iR','vec4'),q=positionGeometry,sh=varyingProperty('vec4','vEav');
    m.positionNode=Fn(()=>{const run=smoothstep(R.w,R.w.add(.25),rainU.drip).toVar(),f=fract(u.time.div(mix(float(1.6),float(.62),rainU.drip)).add(R.w.mul(31))).toVar(),drop=f.mul(f).mul(R.x).toVar(),len=mix(float(.10),min(R.x.mul(.42),1.9),run.mul(rainU.drip)).mul(f.mul(.8).add(.25)),y=E.y.sub(drop).toVar(),P=E.xz.add(R.yz.mul(f.mul(.25).add(.12))).sub(rainU.w.xz.mul(drop).mul(.4)).toVar(),D=vec3(P.x,y,P.y).sub(rainU.at).toVar(),d=length(D).toVar(),wd=max(d.mul(.0012),run.mul(.012).add(.006));
      sh.assign(vec4(shine(P,y),step(R.w.mul(.9),rainU.drip.mul(E.w)).mul(smoothstep(46,26,d)).mul(smoothstep(.6,1.6,d)).mul(run.mul(.28).add(.42)).mul(smoothstep(0,.06,f)).mul(smoothstep(1,.94,f))));const s=normalize(vec3(D.z.negate(),1e-4,D.x));return vec3(P.x,y,P.y).add(s.mul(q.x.mul(wd))).add(vec3(0,q.y.mul(len),0))})();
    m.colorNode=Fn(()=>{const e=uv();return vec4(sh.rgb.mul(1.15),sh.a.mul(e.y.mul(e.y.oneMinus()).mul(4)).mul(abs(e.x.sub(.5)).mul(2).oneMinus().mul(.6).add(.4)))})();return put(g,m)})();
  // steam from a hot road after a storm: a few low, thin wisps
  const steam=(()=>{const m=wetM(),R=attribute('iR','vec4'),q=positionGeometry,sh=varyingProperty('vec4','vStm');
    m.positionNode=Fn(()=>{const c=rainU.at,k=u.time.mul(.11).add(R.z.mul(9)).toVar(),id=floor(k).toVar(),t=fract(k).toVar(),w=vec2(round(toss(id,R.x,12.99),c.x,float(34)).add(sin(t.mul(3).add(R.w.mul(9))).mul(.4)),round(toss(id,R.y,39.35),c.z,float(34))).toVar(),P=w.add(c.xz).toVar(),y=roofAt(P).toVar(),d=length(vec3(w.x,y.sub(c.y),w.y)).toVar(),z=t.mul(1.3).add(1.1).mul(R.w.mul(.6).add(.8)).toVar();
      sh.assign(vec4(rainU.c.mul(1.15).add(u.disc.mul(.10)),sin(t.mul(3.1416)).mul(smoothstep(3,7,d)).mul(smoothstep(17,11,d)).mul(step(y,c.y.add(.6))).mul(rainU.steam).mul(.28)));const s=normalize(vec3(w.y.negate(),1e-4,w.x));return vec3(P.x,y.add(t.mul(.5)).sub(.12),P.y).add(s.mul(q.x.mul(z).mul(1.7))).add(vec3(0,q.y.add(.5).mul(z).mul(.75),0))})();
    m.colorNode=Fn(()=>{const e=uv(),x=e.x.sub(.5).mul(2),n=sin(e.x.mul(9).add(u.time.mul(.5)).add(sin(e.y.mul(7).sub(u.time.mul(.9))).mul(1.4))).mul(.3).add(.7);return vec4(sh.rgb,sh.a.mul(smoothstep(1,.1,abs(x))).mul(smoothstep(0,.28,e.y)).mul(smoothstep(1,.35,e.y)).mul(n))})();return put(many(26,'iR'),m,8)})();
  // a stroke of lightning: a bent band with a few branches, drawn anew every time
  const boltA=F(0),bolt=(()=>{const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending});m.colorNode=vec4(vec3(1.7,1.9,2.6).mul(boltA),boltA);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*4*110),3));const I=[];for(let i=0;i<110;i++)I.push(4*i,4*i+1,4*i+2,4*i+1,4*i+3,4*i+2);g.setIndex(I);g.boundingSphere=new T.Sphere(new T.Vector3(),1);g.setDrawRange(0,0);const e=put(g,m,3);e.visible=false;return e})(),hit={t:9,a:0,seen:0,calm:0};
  const st={night:0,rain:0,wet:0,rainTo:0,gold:0,indoor:false,hour:12,own:0,over:0,roll:0,fx:1,fz:0,far:9000,dens:0,light:1,dim:0,cum:.3,wind:.15,wx:-1,wz:0,haze:0,mist:.5,band:0,bow:0,glow:.3,drip:0,steam:0,flash:0},FILM={dens:0,far:9000,haze:0,band:0,bow:0,glow:.3,drip:0,steam:0,cum:.3,wind:.15};

  // ---------- offscreen work ----------
  let pm=null;function bakeEnv(dt){envWait-=dt;const S=u.sun.value,n=[S.x,S.y,S.z,u.rain.value*.6,u.roll.value*.3,st.dim*.25,st.haze*.2,u.mixAB.value*.25,u.photo.value*.2];if(env&&(envWait>0||envAt&&Math.hypot(...n.map((v,i)=>v-envAt[i]))<.022))return;
    pm??=new T.PMREMGenerator(R);env=pm.fromScene(envScene,0,.1,10,{size:128,renderTarget:env});scene.environment=env.texture;envAt=n;envWait=1.5}
  const top=new T.OrthographicCamera(-SIZE/2,SIZE/2,SIZE/2,-SIZE/2,1,600);top.up.set(0,0,-1);
  const hM=new T.NodeMaterial();hM.side=T.DoubleSide;hM.fog=false;hM.lights=false;hM.fragmentNode=vec4(clamp(positionWorld.y.sub(city.map.w).div(40),-1,1),0,0,1);
  // how much sky each spot sees: mean and spread of the roof heights near it, narrow and wide
  const bM=new T.NodeMaterial();bM.fragmentNode=Fn(()=>{const s=vec4(0).toVar(),a=float(0).toVar(),t=texture(hRT.texture),p=uv();Loop(44,({i})=>{const r=float(i).add(.5).div(44).sqrt().toVar(),g=float(i).mul(2.39996),d=vec2(cos(g),sin(g)).mul(r).toVar(),n=t.sample(p.add(d.mul(2.6/SIZE))).level(0).r.toVar(),w=t.sample(p.add(d.mul(13/SIZE))).level(0).r.toVar(),k=float(1.2).sub(r).toVar();s.addAssign(vec4(n,n.mul(n),w,w.mul(w)).mul(k));a.addAssign(k)});return s.div(a)})();
  const bQ=new T.QuadMesh(bM);
  // each lamp adds: strength, strength x way to the light (x,z), strength x height. iL = (x,y,z,strength), iN = (way out of the opening x,z, reach)
  // A lamp or tube shines all round (no way out); a shop front is 3 m wide and shines only forward
  const LMAX=1800,LR=38,lM=new T.NodeMaterial();Object.assign(lM,{transparent:true,depthTest:false,depthWrite:false,fog:false,lights:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor});
  const lg=new T.InstancedBufferGeometry(),iL=new T.InstancedBufferAttribute(new Float32Array(LMAX*4),4),iN=new T.InstancedBufferAttribute(new Float32Array(LMAX*3),3);{const g=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);lg.index=g.index;lg.setAttribute('position',g.attributes.position);lg.setAttribute('normal',g.attributes.normal);lg.setAttribute('uv',g.attributes.uv);lg.setAttribute('iL',iL);lg.setAttribute('iN',iN)}
  {const L=attribute('iL','vec4'),N=attribute('iN','vec3');lM.positionNode=positionGeometry.mul(N.z).add(L.xyz);
  lM.fragmentNode=Fn(()=>{const l=varying(L).toVar(),n=varying(N).toVar(),q=uv().mul(2).sub(1).toVar(),d=length(q).toVar(),o=vec2(q.x,q.y.negate()).mul(n.z).toVar(),f=max(d.mul(d).oneMinus(),0).toVar(),shop=step(.5,abs(n.x).add(abs(n.y))).toVar(),
    a=dot(o,n.xy).toVar(),t=vec2(n.y.negate(),n.x).toVar(),b=dot(o,t).toVar(),b1=b.sub(clamp(b,-1.5,1.5)).toVar(),to=mix(o.negate(),n.xy.mul(max(a,.3)).add(t.mul(b1)).negate(),shop).toVar(),k=mix(select(n.z.greaterThan(20),float(100),float(30)),12,shop).mul(step(9,n.z)).add(step(n.z,9).mul(9)).toVar(),p=k.div(dot(to,to).add(k)),
    w=p.mul(p).mul(f).mul(f).mul(l.w).mul(mix(1,smoothstep(-.9,.5,a).mul(clamp(a.div(length(vec2(a,b1)).add(.3)).add(.35),0,1)),shop)).toVar();return vec4(w,to.x.mul(w),to.y.mul(w),l.y.sub(city.map.w).mul(w))})()}
  const splat=new T.Mesh(lg,lM),ls=new T.Scene();splat.frustumCulled=false;ls.add(splat);
  const big=new WeakMap(),isStatic=o=>{if(!o.isMesh&&!o.isGroup)return false;if(o.userData.loose)return false;if(big.has(o)||o.name.startsWith('life_'))return true;let b=false;o.traverse(m=>{if(b||!m.isMesh||m.isSkinnedMesh)return;if(m.isInstancedMesh)b=true;else{if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();b=m.geometry.boundingSphere.radius*m.scale.x>12}});if(b)big.set(o,1);return b};
  const M4=new T.Matrix4(),v3=new T.Vector3(),cc=new T.Color();let mapN=-1,lampN=-1,mapT=0,mapAt=null,mapV=0;
  // lamps: InstancedMesh with userData.lamp (or the old lamp head material), or street.js' pool of light pools named "glow"
  function eachLamp(f){scene.traverse(o=>{if(o.isInstancedMesh&&(o.userData.lamp||o.material.emissive?.getHex()==0xffc98a)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const h=o.geometry.boundingBox.getCenter(new T.Vector3());for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);f(v3.copy(h).applyMatrix4(M4).applyMatrix4(o.matrixWorld))}}
    else if(o.name=='glow'&&o.geometry.attributes.iA){const A=o.geometry.attributes.iA,B=o.geometry.attributes.iB;for(let i=0;i<Math.min(o.geometry.instanceCount,A.count);i++){const q=glowLight(B.getW(i));if(q)f(v3.set(A.getX(i),A.getY(i)+q[0],A.getZ(i)),q[1],q[2])}}
    else if(o.isMesh&&!o.isInstancedMesh&&o.material.userData?.lamp)for(const q of spots(o.geometry))f(v3.set(q[0],q[1],q[2]).applyMatrix4(o.matrixWorld),q[3],13)})}
  // tubes under small roofs: every bus shelter of the streets (js/street.js), and whatever lists its own in userData.tube = [[x,y,z]] in the world
  function eachTube(f){scene.traverse(o=>{if(o.userData.tube&&o.visible)for(const l of o.userData.tube)f(...l);else if(o.name=='shelter'&&o.geometry.attributes.iA){const A=o.geometry.attributes.iA;for(let i=0;i<Math.min(o.geometry.instanceCount,A.count);i++)f(A.getX(i),A.getY(i)+2.35,A.getZ(i))}})}
  // Lit shops: the wall meshes near the player (js/facade.js) mark their tube lamps with kind 10. Two faces in a row are the lamp of an open shop
  // (the first one looks out to the street), three the tube of a five-foot way. Read once per mesh. Shops further off are known by their sign boards.
  const EM=10;function shopsOf(m){const g=m.geometry,u=g.userData;if(u.lit)return u.lit;back(g,'aK','normal');const L=u.lit=[],K=g.attributes.aK.array,P=g.attributes.position.array,N=g.attributes.normal.array,n=g.attributes.position.count/4;
    for(let i=0;i<n;i++){if(K[16*i]!=EM)continue;let j=i;while(j<n&&K[16*j]==EM&&j-i<3)j++;const c=j-i;if(c>1){let x=0,y=0,z=0;for(let v=4*i;v<4*j;v++){x+=P[3*v];y+=P[3*v+1];z+=P[3*v+2]}const q=4*c,a=N[16*i]/127,b=N[16*i+2]/127;x/=q;y/=q;z/=q;L.push(c==2?[x+a*1.5,y-1.1,z+b*1.5,1.3,a,b,15]:[x,y-.1,z,.3,0,0,8])}i=j-1}return L}
  function signsOf(g){const u=g.userData;if(u.lit)return u.lit;const L=u.lit=[],P=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<P.length;i+=12)L.push([(P[i]+P[i+6])/2+N[i]*.3,P[i+1]-1,(P[i+2]+P[i+8])/2+N[i+2]*.3,.5,N[i],N[i+2],14]);return L}
  function eachShop(f){const seen=new Set(),key=(x,z)=>Math.round(x/4)+','+Math.round(z/4),S=[];scene.traverse(o=>{if(o.userData.sm)S.push(o.userData.sm.geometry);if(!o.isMesh||o.isInstancedMesh)return;const a=o.geometry.attributes;if(a.aK&&a.aC&&a.aU&&o.geometry.boundingSphere&&o.receiveShadow&&a.aK.array instanceof Uint8Array)for(const l of shopsOf(o)){f(l);if(l[4]||l[5])for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)seen.add(key(l[0]+4*i,l[2]+4*j))}});for(const g of S)for(const l of signsOf(g))if(!seen.has(key(l[0],l[2])))f(l)}
  function bakeMaps(f,dt){mapT-=dt;let n=0,g=0;for(const o of scene.children){n+=1+o.children.length;for(const c of o.children){g+=c.children.length;if(c.name=='glow')g+=c.geometry.instanceCount}}const mv=mapAt?Math.hypot(f.x-mapAt.x,f.z-mapAt.z):1e9;if(mapT>0&&mv<60)return;if(mv<26&&n==mapN){if(g!=lampN){lampN=g;mapT=1.2;bakeLamps()}return}mapN=n;lampN=g;mapT=1.2;mapAt={x:f.x,z:f.z};
    const px=SIZE/HR,cx=Math.round(f.x/px)*px,cz=Math.round(f.z/px)*px,by=f.y;top.position.set(cx,by+300,cz);top.lookAt(cx,by,cz);top.updateMatrixWorld();city.map.value.set(cx,cz,1/SIZE,by);
    const hid=[];for(const o of scene.children)if(o.visible&&!o.isLight&&!isStatic(o)){o.visible=false;hid.push(o)}
    const rt=R.getRenderTarget(),ca=R.getClearAlpha(),tm=R.toneMapping;R.getClearColor(cc);R.toneMapping=T.NoToneMapping;scene.overrideMaterial=hM;scene.backgroundNode=null;R.setClearColor(0,1);R.setRenderTarget(hRT);R.render(scene,top);scene.overrideMaterial=null;scene.backgroundNode=domeN;for(const o of hid)o.visible=true;
    R.setRenderTarget(city.vis);bQ.render(R);R.setRenderTarget(rt);R.setClearColor(cc,ca);R.toneMapping=tm;city.on.value=1;tops.at.value.copy(city.map.value);mapV++;bakeLamps()}
  // how much lamp light is around the eye: between many lamps the pupil closes (a night market is not a white room)
  let nLit=0,lit=0,litTo=0;const lampsAt=p=>{let s=0;for(let i=0;i<nLit;i++){const dx=iL.getX(i)-p.x,dz=iL.getZ(i)-p.z,d=dx*dx+dz*dz;if(d<1200)s+=iL.getW(i)*Math.exp(-d/160)}return s};
  function bakeLamps(){const{x:cx,y:cz}=city.map.value,rt=R.getRenderTarget(),ca=R.getClearAlpha(),tm=R.toneMapping;R.getClearColor(cc);R.toneMapping=T.NoToneMapping;let k=0;const put=(x,y,z,w,a,b,r)=>{if(k<LMAX&&Math.abs(x-cx)<SIZE/2+r&&Math.abs(z-cz)<SIZE/2+r){iL.setXYZW(k,x,y,z,w);iN.setXYZ(k++,a,b,r)}};eachLamp((p,w=.75,r=LR)=>put(p.x,p.y,p.z,w,0,0,r));eachShop(l=>put(...l));eachTube((x,y,z)=>put(x,y,z,.85,0,0,8.5));lg.instanceCount=k;splat.visible=k>0;nLit=k;iL.needsUpdate=iN.needsUpdate=true;
    R.setClearColor(0,0);R.setRenderTarget(city.lamps);R.render(ls,top);R.setRenderTarget(rt);R.setClearColor(cc,ca);R.toneMapping=tm}

  const c1=new T.Color(),c2=new T.Color(),S=u.sun.value,l=new T.Vector3(),lq=new T.Vector3(9,0,0),X=new T.Vector3(),Y=new T.Vector3(),P=new T.Vector3(),look={exposure:1,contrast:1,sat:1,warm:0,bloom:.1,vig:.3,night:0,gold:0,rain:0};let frame=0,own=null,ownAz=0;
  const sky={rain,st,sun,hemi,u,look,city,haze,
    // everything that lights the street at night: f(x,y,z,strength,way out x,z,reach). For _night-check.mjs
    eachLight(f){eachLamp((p,w=.75,r=LR)=>f(p.x,p.y,p.z,w,0,0,r));eachShop(l=>f(...l));eachTube((x,y,z)=>f(x,y,z,.85,0,0,8.5))},
    // hook for another sky photo (equirect, linear light). sunDirection = where its sun is. null goes back to the built-in skies
    setSkyImage(texture,sunDirection){own=texture;envAt=null;envWait=0;if(texture){texture.wrapS=T.RepeatWrapping;ownAz=sunDirection?Math.atan2(sunDirection.z,sunDirection.x):0}},
    setQuality(q){if(q===quality)return;quality=q;setShadows()},
    update(hour,dt,cam,focus,indoor=false){
    st.hour=hour;st.indoor=indoor;frame++;drawn=frame>1;const a=(hour-6.95)/12.15*Math.PI,el=Math.sin(a)*1.12;S.set(Math.cos(a),el,.20).normalize();u.moon.value.set(-S.x,Math.abs(S.y)+.3,.4).normalize();
    const day=T.MathUtils.smoothstep(S.y,-.09,.17),gold=Math.exp(-Math.pow((S.y-.055)/(S.y>.055?.29:.12),2));st.night=1-T.MathUtils.smoothstep(S.y,-.04,.13);st.gold=gold;
    
    // js/more/weather.js writes the weather into st and sets own; films and questions have only rainTo and wet
    if(!st.own){st.rain+=(st.rainTo-st.rain)*Math.min(1,dt*.25);st.wet+=((st.rain>.15?1:0)-st.wet)*Math.min(1,dt*(st.rain>.15?.12:.02));Object.assign(st,FILM);st.over=st.rain;st.roll=Math.min(1,st.rain*1.6);st.dim=st.rain*.35;st.light=1-.93*st.rain}const rn=st.over,hz=st.haze,dk=1-.44*st.dim;
    // a flash: two soft pulses at most, one slow one in calm mode
    hit.t+=dt;{const t=hit.t,p=(a,w)=>Math.exp(-(((t-a)/w)**2));st.flash=t>1.4?0:hit.a*(hit.calm?.5*p(.3,.22):p(.04,.055)+.6*p(.22,.10)+.12*p(.45,.2));boltA.value=hit.seen&&!hit.calm?Math.min(1,st.flash/Math.max(hit.a,.01)*1.2):0;if(bolt.visible&&t>.6)bolt.visible=false}u.flash.value=st.flash;u.day.value=day;u.gold.value=gold*(1-rn);u.rain.value=rn;u.time.value+=dt;u.dusk.value=1-T.MathUtils.smoothstep(S.y,-.07,.05);
    // sunlight through the haze: the lower the sun, the longer the path and the redder the light
    const up=S.y>-.03,am=1/(Math.max(S.y,0)+.13),k=T.MathUtils.smoothstep(S.y,-.03,.10);l.copy(up?S:u.moon.value);
    if(up)sun.color.setRGB(Math.exp(-.055*am),Math.exp(-.122*am),Math.exp(-.265*am));else sun.color.setRGB(.55,.70,1);sun.intensity=up?5.85*k*Math.min(1-.93*rn,T.MathUtils.smoothstep(st.light,.22,.92))*(1-.62*hz):.10*(1-rn)*T.MathUtils.smoothstep(-S.y,.03,.16);if(up&&hz){sun.color.g*=1-.25*hz;sun.color.b*=1-.5*hz}
    u.disc.value.copy(sun.color).multiplyScalar(up?2.2*k+.25:.15*day);
    // sky and haze colours
    const Z=key(S.y,1,u.zen.value),A=key(S.y,2,u.hzA.value),B=key(S.y,3,u.hzS.value),gd=Math.max(day*.9+.018,1.75*(A.r*.21+A.g*.72+A.b*.07)*(1-day)),rg=(r,g,b)=>c1.setRGB(r*(.86+.14*day),g,b*(1.22-.22*day)).multiplyScalar(gd);
    // after rain the evening burns: orange low down, pink above it, violet overhead. Haze: a milky brown sky without blue
    if(st.glow>0&&gold>.02){const g=st.glow*gold;B.lerp(c1.copy(B).multiply(c2.setRGB(1.35,.86,.62)),g);A.lerp(c1.copy(A).multiply(c2.setRGB(1.22,.86,.98)),g);Z.lerp(c1.copy(Z).multiply(c2.setRGB(1.22,.88,1.1)),g)}
    if(hz>0){Z.lerp(rg(.44,.42,.36),hz*.8);A.lerp(rg(.62,.55,.44),hz*.85);B.lerp(rg(.74,.60,.42),hz*.75)}
    Z.lerp(rg(.24,.27,.30),rn*.93);A.lerp(rg(.36,.39,.42),rn*.93);B.lerp(rg(.40,.42,.44),rn*.93);Z.multiplyScalar(dk);A.multiplyScalar(dk);B.multiplyScalar(dk);
    u.deck.value.copy(rg(.255,.285,.325)).multiplyScalar(dk*(1-.18*st.dim));u.fall.value.copy(rg(.315,.35,.38)).multiplyScalar(dk*.95);u.bandC.value.copy(A).lerp(B,.45).multiplyScalar(1.2).addScalar(.02*day);
    u.front.value.set(st.fx,0,st.fz);u.roll.value=st.roll;u.far.value=st.far;u.wall.value=st.dens;u.cum.value=st.cum;u.band.value=st.band;u.hills.value=focus.y;u.bow.value=st.bow*day*(1-T.MathUtils.smoothstep(st.haze,.1,.4));
    // which photo, turned and bent to put its sun on ours. Around noon the sun swings fast, so the turn waits for the fade
    const az=h=>Math.atan2(.2,Math.cos((h-6.95)/12.15*Math.PI)),fit=(k,s,o)=>{const[e,x]=PHOTO[k],h=s?Math.max(hour,14):Math.min(hour,12),sl=T.MathUtils.clamp(Math.asin(S.y)*180/Math.PI,2,88)/90;o.set(x-az(h)/(2*Math.PI),sl,Math.min(.5*(1-sl),Math.max(-.5*sl,e/90-sl)))};
    let i=PLAN.length-1;while(i>0&&hour<PLAN[i-1][1])i--;let a1=PLAN[i],b1=a1,m=0;if(i>0&&hour<a1[0]){a1=PLAN[i-1];m=(hour-a1[1])/(b1[0]-a1[1])}
    const have=tex[a1[2]]&&tex[b1[2]];if(own){u.iA.value=u.iB.value=own;u.pA.value.set((ownAz-Math.atan2(S.z,S.x))/(2*Math.PI)+.5,.5,0);u.pB.value.copy(u.pA.value);u.raw.value=1;u.photo.value=1}else{u.raw.value=0;u.photo.value=have?(.45+.55*T.MathUtils.smoothstep(S.y,-.45,-.20))*(1-.85*hz):0;if(have){u.iA.value=tex[a1[2]];u.iB.value=tex[b1[2]];fit(a1[2],a1[3],u.pA.value);fit(b1[2],b1[3],u.pB.value)}}
    u.mixAB.value=T.MathUtils.smoothstep(m,0,1);u.iR.value=tex.rain||blank;fit('rain',hour>13,u.pR.value);c1.copy(Z).multiplyScalar(.5).add(c2.copy(A).multiplyScalar(.35)).add(c2.copy(B).multiplyScalar(.15));u.gain.value=c1.r*.2126+c1.g*.7152+c1.b*.0722;
    const sunE=sun.intensity/Math.PI*Math.max(l.y,0);u.ground.value.copy(sun.color).multiplyScalar(sunE*.55).add(c1.copy(Z).lerp(A,.5)).multiply(c2.setRGB(.24,.215,.17));
    const blue=Math.exp(-Math.pow((S.y+.13)/.12,2)),am6=Math.exp(-Math.pow((hour-7.1)/1.1,2));haze.d.value=.00016+.0004*rn+.0006*st.rain+.0011*hz+.00006*gold+.00010*st.night+.00030*blue;haze.k.value=1/(420+300*rn);haze.y.value=focus.y;haze.far.value=.00004*(1-rn)*(1+3*hz);haze.mist.value=(.0009*blue+.0008*am6)*(st.own?.35+.75*st.mist:1)+.00022*gold+.0002*st.night;
    // light that reaches covered spots after bouncing off the street
    c1.copy(sun.color).multiplyScalar(sunE*.18).add(c2.copy(Z).lerp(A,.6).multiplyScalar(.30));city.bounce.value.set((c1.r+.022*st.night)*1.04,c1.g+.017*st.night,(c1.b+.012*st.night)*.92);
    const lk=6.4*T.MathUtils.smoothstep(Math.max(st.night,st.dim*.24*day),.02,.7);city.lit.value=lk>0?1:0;city.lamp.value.set(lk,lk*.735,lk*.515);
    hemi.color.setRGB(.75,.80,.95);hemi.groundColor.setRGB(.55,.45,.34).multiplyScalar(1-.6*st.night);hemi.intensity=.03+.325*st.night+st.flash*(.5+1.1*st.night);scene.environmentIntensity=1-.26*st.night; // walls in a street see little sky once the lamps rule
   
    if(!indoor&&st.night>.02){if(frame%20==1)litTo=lampsAt(focus||cam.position);if(!sky.lit)lit=litTo;lit+=(litTo-lit)*Math.min(1,dt*.9);sky.lit=lit}Object.assign(look,{night:st.night,gold,rain:st.rain,exposure:indoor?.9:1.46-.38*T.MathUtils.smoothstep(S.y,.34,.6)+.50*gold+(.36-.73*T.MathUtils.smoothstep(lit,4.6,7))*st.night+.10*rn+.22*st.dim*day,contrast:1.14+.08*st.night,sat:1.09-.06*rn+.07*gold+.05*st.glow*gold-.12*hz,warm:indoor?.15:.74*Math.sqrt(gold)*(1-rn)-.22*rn-.10*st.night,bloom:indoor?.05:.07+.05*gold+.20*st.night,vig:.18+.10*st.night});
    // shadows: only turn the sun in small steps and move in whole texels, so edges do not crawl
    if(lq.angleTo(l)>.0018){lq.copy(l);slices.forEach(s=>s.key=null)}
    sun.position.copy(sun.target.position).addScaledVector(lq,100);
    if(!indoor){X.set(0,1,0).cross(lq).normalize();Y.copy(lq).cross(X).normalize();let dx=focus.x-cam.x,dz=focus.z-cam.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
    slices.forEach((s,i)=>{if(i>quality)return;const t=2*s.r/s.shadow.mapSize.x,off=CAS[quality][i][1],sn=i?t*(i==2?64:16):t;P.set(focus.x+dx*off,focus.y,focus.z+dz*off);const px=Math.round(P.dot(X)/sn)*sn,py=Math.round(P.dot(Y)/sn)*sn,pz=Math.round(P.dot(lq)/20)*20,kk=px+'_'+py+'_'+pz;
      if((i==0?frame%2==0:s.key!==kk||(i==1?frame%10==1:frame%60==7))||frame<4||dt<.002){s.key=kk;s.target.position.set(0,0,0).addScaledVector(X,px).addScaledVector(Y,py).addScaledVector(lq,pz);s.position.copy(s.target.position).addScaledVector(lq,i==2?900:420);s.updateMatrixWorld();s.target.updateMatrixWorld();s.shadow.needsUpdate=true}});
    // three.js looks only at the sun's own map size to see that a shadow map was made anew; without this, things that stand still keep the deleted one
    sun.shadow.mapSize.width=slices.reduce((n,x)=>n+(x.shadow.map?.width||0),1);
    if(R&&!sky.hold){bakeEnv(dt);bakeMaps(focus,dt)}}
    const R0=st.rain;rain.visible=!indoor&&(R0>.012||st.drip>.01||st.steam>.01||bolt.visible);if(rain.visible){const q=quality,w=st.wind*.55;rainU.at.value.copy(cam);rainU.c.value.copy(A).lerp(Z,.3).multiplyScalar(1.6).addScalar(.02);rainU.a.value=Math.min(1,R0*5)*.9;rainU.w.value.set(st.wx*w,0,st.wz*w);rainU.dry.value.set(st.cx||0,st.cy||0,st.cz||0,st.own&&st.cr||-1);
      drops.visible=crowns.visible=R0>.012;drops.geometry.instanceCount=[1100,2000,DROPS][q]*Math.min(1,.05+R0*.95)|0;crowns.geometry.instanceCount=[180,420,700][q]*Math.min(1,.06+R0)|0;
      rainU.veil.value=T.MathUtils.smoothstep(R0,.22,.9)*.62;veil.visible=rainU.veil.value>.01;veil.geometry.setDrawRange(0,q?Infinity:40*8*6);rainU.drip.value=st.drip;eaves.visible=st.drip>.01&&eaves.geometry.instanceCount>0;rainU.steam.value=st.steam;steam.visible=st.steam>.01;steam.geometry.instanceCount=q?26:10}},
    // edges of roofs that water runs off: [x, top, z, metres down, way out x, z, how much]
    setEaves(L){const n=Math.min(EDGE,L.length);for(let i=0;i<n;i++){const e=L[i];gE.set([e[0],e[1],e[2],e[6]??1],4*i);gR.set([e[3],e[4],e[5],(i*.61803)%1],4*i)}eaves.geometry.instanceCount=n;eaves.geometry.attributes.iE.needsUpdate=eaves.geometry.attributes.iR.needsUpdate=true},
    // lightning d metres away, the way there x,z. seen: with its stroke; otherwise only the glow in the cloud
    strike(at,d,x,z,seen,a=1,calm=false){u.fdir.value.set(x,Math.min(.5,700/d),z).normalize();Object.assign(hit,{t:0,a,seen,calm});if(!seen||calm){bolt.visible=false;return}const P=bolt.geometry.attributes.position,X=at.x+x*d,Z=at.z+z*d,sx=-z,sz=x,top=Math.min(1100,d*.55+250);let n=0;const seg=(a,b,w)=>{if(n>=110)return;for(const[k,p]of[[0,a],[1,b]])for(const s of[-1,1])P.setXYZ(4*n+2*k+(s>0?1:0),X+sx*(p[0]+s*w),at.y+p[1],Z+sz*(p[0]+s*w));n++},
      walk=(p,h1,w,sp,dep)=>{let dr=(Math.random()-.5)*sp;while(p[1]>h1){const dy=top/26*(.5+Math.random());dr=(dr+(Math.random()-.5)*sp*1.1)*.82;const q=[p[0]+dr*dy+(Math.random()-.5)*dy*.7,Math.max(h1,p[1]-dy)];seg(p,q,w);if(dep&&Math.random()<.13&&p[1]>top*.2)walk(q,Math.max(h1,q[1]-top*(.15+Math.random()*.3)),w*.45,sp*2.2,0);p=q;w*=.985}};
      walk([(Math.random()-.5)*d*.12,top],-30,d*.0016+.3,.5,1);bolt.geometry.setDrawRange(0,6*n);P.needsUpdate=true;bolt.visible=true},
    // the map of roof heights round the player as numbers (js/more/weather.js): the middle 128 m, one half-float every 50 cm; mapV goes up with every new map, remap() asks for one
    get mapV(){return mapV},remap(){mapN=-1},
    async heights(){const n=256,o=(HR-n)/2,m=city.map.value,h={n,v:mapV,x:m.x,z:m.y,y:m.w,step:SIZE/HR},a=await R.readRenderTargetPixelsAsync(hRT,o,o,n,n),Y=h.Y=new Uint16Array(n*n);if(!(a instanceof Uint16Array))throw Error('no half floats');for(let i=0;i<Y.length;i++)Y[i]=a[4*i];return h},
    // rain, crowns, steam and lightning get their programs early, so that the first storm does not stutter
    prepareRain(post){const L=rain.children.map(o=>[o,o.visible]);for(const[o]of L)o.visible=true;const p=post.prepare?.(rain);for(const[o,v]of L)o.visible=v;return p},
    // heaps of cloud, cut out of the photo of the day sky once, in small slices, as soon as that is there
    puffs(){if(u.puff.value!==blank||cutting)return;const im=tex.day?.image;if(!im?.width){puffWait=true;return}puffWait=false;cutting=true;const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const px=g.getImageData(0,0,w,h).data;cv.width=cv.height=0;
      puffSheet(px,w,h,w,h,D=>{const x=new T.DataTexture(D,w,h);x.wrapS=T.RepeatWrapping;x.magFilter=x.minFilter=T.LinearFilter;x.needsUpdate=true;u.puff.value=x;envAt=null})}};
  scene.userData.sky=sky;return sky}
