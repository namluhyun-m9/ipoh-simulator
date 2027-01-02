// The camera: ambient occlusion, wet reflections, bloom, depth of field, tone mapping, grade, edges, grain and letterbox.
// Reads the time of day from scene.userData.sky.look (js/sky.js). Quality 0 draws straight to the screen for phones.
import {LITE,half,flow} from './lite.js';import * as T from 'three';
import {Fn,If,Loop,Break,texture,select,length,pass,rtt,uniform,uv,screenCoordinate,float,vec2,vec3,vec4,mat3,mix,smoothstep,step,clamp,min,max,abs,pow,exp,log2,dot,cross,normalize,reflect,fract,floor,sin,dFdx,dFdy,getViewPosition,interleavedGradientNoise} from 'three/tsl';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {dof} from 'three/addons/tsl/display/DepthOfFieldNode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import * as G from './ground.js';

// WebGPU, or WebGL2 where WebGPU is missing or the address has ?gl. Returns the ready renderer.
export async function makeRenderer(at=document.body){
  const canvas=at instanceof HTMLCanvasElement?at:null,R=new T.WebGPURenderer({canvas:canvas||undefined,antialias:false,powerPreference:'high-performance',forceWebGL:(Q=>Q.has('gl')||LITE&&!Q.has('gpu'))(new URLSearchParams(location.search))});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.CustomToneMapping;R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight,!canvas);if(!canvas)at.append(R.domElement);await R.init();R.library.addToneMapping((c,e)=>agx0(c.mul(e)),T.CustomToneMapping);if(LITE)half(R);return R}

const lum=c=>dot(c,vec3(.299,.587,.114));
const h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453)),ns=Fn(([p])=>{const i=floor(p).toVar(),f0=fract(p),f=f0.mul(f0).mul(float(3).sub(f0.mul(2))).toVar();return mix(mix(h2(i),h2(i.add(vec2(1,0))),f.x),mix(h2(i.add(vec2(0,1))),h2(i.add(vec2(1,1))),f.x),f.y)});
// mat3() reads plain numbers row by row, m3() takes them column by column. AgX (Troy Sobotka) with a little more punch, because it keeps the colour of a low sun
const m3=(a,b,c,d,e,f,g,h,i)=>mat3(a,d,g,b,e,h,c,f,i),agxOf=(pw,gain,sat)=>Fn(([c0])=>{const A=m3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859),B=m3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405),I=m3(.6274,.0691,.0164,.3293,.9195,.088,.0433,.0113,.8956),O=m3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
  const c=clamp(log2(max(A.mul(I.mul(c0)),1e-10)).add(12.47393).div(16.5),0,1).toVar(),x2=c.mul(c).toVar(),x4=x2.mul(x2).toVar();c.assign(x4.mul(x2).mul(15.5).sub(x4.mul(c).mul(40.14)).add(x4.mul(31.96)).sub(x2.mul(c).mul(6.868)).add(x2.mul(.4298)).add(c.mul(.1191)).sub(.00232));
  c.assign(pow(max(c,0),vec3(1.28)));const l=dot(c,vec3(.2126,.7152,.0722)).toVar();c.assign(c.sub(l).mul(sat).add(l));return clamp(O.mul(pow(max(B.mul(c),0),vec3(pw)).mul(gain)),0,1)}),agx=agxOf(2.2,1,1.32),
  // quality 0 has no grading pass: the same film with its contrast and colour folded in, so that shade and faces look alike on a phone and on a big computer
  agx0=agxOf(2.42,1.2,1.44); // fitted: differs from the graded picture by 0.3 %

export function makePost(R,scene,camera){
  const root=scene,dflt={night:0,gold:0,rain:0,exposure:1,contrast:1,sat:1,warm:0,bloom:.08,vig:.25},dir=new T.Vector3(),size=new T.Vector2();
  const U={};for(const k of['expo','contrast','sat','warm','night','gold','wet','rain','time','vig','bars','grain','amt','air','sharp','zn','zd','zf'])U[k]=uniform(0);U.toe=uniform(1);U.sunP=uniform(new T.Vector2());U.ray=uniform(0);U.rayC=uniform(new T.Color());U.mb=uniform(0);U.was=uniform(new T.Matrix4());U.own=uniform(new T.Vector4());U.box=uniform(new T.Vector3());U.foc=uniform(4);U.asp=uniform(1.7);U.bl=uniform(.1);U.aoK=uniform(1);U.far=uniform(1);U.hz=uniform(new T.Color());U.zen=uniform(new T.Color());
  const cam={p:uniform(camera.projectionMatrix),i:uniform(camera.projectionMatrixInverse),w:uniform(camera.matrixWorld),v:uniform(camera.matrixWorldInverse)};
  let q=2,sp=null,aoN=null,litN=null,play=null,film=null,cineOn=false,ck=0,foc=4,fk=4,time=0,old=[];

  // Scene x occlusion, then water on the ground that mirrors what is on screen, then light in the air round the lamps.
  // Where water is: ground.js writes it into the picture's alpha as 1 - WA x w (w to .25 = damp film, .25 to 1 = standing water). Everything else leaves alpha
  // near 1, so only ground mirrors. 64 is large enough that added light pools (+1 each) do not matter; the picture must stay half float. Without that switch in ground.js: level surfaces and puddle().
  const WA=64,exact=!!G.waterInAlpha,zOf=d=>U.zn.div(d.mul(U.zd).sub(U.zf)); // depth to view z, without a matrix
  function lit(C,D,city){return Fn(()=>{const p=uv(),c=C.sample(p).toVar(),wa=clamp(c.a.oneMinus().div(WA),0,1).toVar(),own=c.a.oneMinus().greaterThan(WA*1.5).toVar(),/* river and lake write 1.25: waves of their own, and as much mirror as real water has */open=smoothstep(1.05,1.2,c.a.oneMinus().div(WA)).mul(select(own,0,1)).toVar(),z=D.sample(p).r.toVar(),v=getViewPosition(p,z,cam.i).toVar(),texel=vec2(1).div(vec2(D.size(0))).toVar();
    // smooth the half size occlusion over 9 taps that lie at the same depth
    const A=aoN.getTextureNode(),s=float(0).toVar(),w=float(0).toVar(),dk=float(-6).div(max(v.z.negate().mul(.05),.2)).toVar();for(const x of[-2,0,2])for(const y of[-2,0,2]){const o=p.add(texel.mul(vec2(x,y))),k=exp(abs(zOf(D.sample(o).r).sub(v.z)).mul(dk));s.addAssign(A.sample(o).r.mul(k));w.addAssign(k)}
    const a=mix(1,s.div(max(w,1e-3)),smoothstep(260,90,v.z.negate()).mul(U.aoK)).toVar(),l=lum(c.rgb).toVar();c.assign(vec4(c.rgb.mul(mix(vec3(a),vec3(1),smoothstep(.8,3,l))),1));
    const up=exact?float(1):cam.w.mul(vec4(normalize(cross(dFdx(v),dFdy(v))),0)).y.abs(),down=cam.w.mul(vec4(v,0)).y.lessThan(-.05),there=exact?wa.greaterThan(.012):U.wet.greaterThan(.03).and(up.greaterThan(.985));
    If(there.and(v.z.greaterThan(-120)).and(down),()=>{const wp=cam.w.mul(vec4(v,1)).xyz.toVar(),pud=(exact?clamp(wa.sub(.25).div(.75),0,1):G.puddle(wp.xz).mul(U.wet)).toVar(),damp=exact?clamp(wa.mul(4),0,1):U.wet,j=interleavedGradientNoise(screenCoordinate.xy).toVar();
      // standing water ripples a little, more under rain; the damp road is a flat mirror whose picture is drawn out upright below
      const rp=vec2(ns(wp.xz.mul(5).add(U.time.mul(1.7))).sub(.5),ns(wp.zx.mul(5).sub(U.time.mul(1.7))).sub(.5)).mul(U.rain.mul(.013).add(.002)).mul(smoothstep(-22,-2,v.z).mul(.85).add(.15)).mul(pud).toVar();
      If(open.greaterThan(.01),()=>{const t=U.time,a=vec2(ns(wp.xz.mul(3.1).add(t.mul(.9))),ns(wp.zx.mul(3.1).add(vec2(40,t.mul(-.7))))).sub(.5),b=vec2(ns(wp.zx.mul(9).add(t.mul(2.2))),ns(wp.xz.mul(9).add(vec2(t.mul(-2.6),20)))).sub(.5),calm=ns(wp.xz.mul(.35).add(t.mul(.1))).mul(1.1).add(.25);rp.addAssign(a.mul(.055).add(b.mul(.05).mul(smoothstep(-45,-8,v.z))).mul(calm).add(b.mul(U.rain.mul(.10))).mul(smoothstep(-110,-12,v.z).mul(.7).add(.3)).mul(open))});
      const nn=cam.v.mul(vec4(normalize(vec3(rp.x,1,rp.y)),0)).xyz.toVar(),e=normalize(v).toVar(),r=reflect(e,nn).toVar(),fr=pow(max(dot(e.negate(),nn),0).oneMinus().clamp(0,1),5).toVar(),gr=mix(1,ns(vec2(wp.x.mul(.8).add(wp.z.mul(.6)),wp.z.mul(.8).sub(wp.x.mul(.6))).mul(131)).mul(.9).add(.5),smoothstep(-9,-2,v.z)).toVar(),K=damp.mul(mix(fr.mul(.66).add(.06).mul(gr),mix(fr.mul(.74).add(.20),fr.mul(.90).add(.045),open),pud)).mul(smoothstep(-120,-70,v.z)).toVar();
      const st=float(.22).toVar(),h=v.add(nn.mul(.02)).toVar(),hit=float(0).toVar(),b=vec2(p).toVar(),at=q=>{const k=cam.p.mul(vec4(q,1)).toVar();return vec2(k.x.div(k.w).mul(.5).add(.5),k.y.div(k.w).mul(-.5).add(.5))};
      Loop(21,()=>{h.addAssign(r.mul(st));If(h.z.greaterThan(-.2),()=>{Break()});b.assign(at(h));If(min(b.x,b.y).lessThan(0).or(max(b.x,b.y).greaterThan(1)),()=>{hit.assign(-1);Break()});
        const d=zOf(D.sample(b).r).sub(h.z).toVar();If(d.greaterThan(0).and(d.lessThan(st.mul(1.5).add(.35))),()=>{hit.assign(1);Break()});st.mulAssign(1.22)});
      // halve the last step a few times: the edge of what is mirrored becomes exact
      If(hit.greaterThan(.5),()=>{for(let i=0;i<4;i++){st.mulAssign(.5);b.assign(at(h));h.addAssign(r.mul(select(zOf(D.sample(b).r).greaterThan(h.z),st.negate(),st)))}b.assign(at(h))});
      // nothing found on the way: the sky on the screen if the ray points at it, else the sky as it is told to us, darker near the houses
      const rw=cam.w.mul(vec4(r,0)).xyz.toVar(),sky=mix(U.hz,U.zen,smoothstep(0,.55,rw.y)).mul(mix(.45,.9,smoothstep(.08,.5,rw.y))).toVar(),far=at(r.mul(9000)).toVar(),ed=t=>smoothstep(0,mix(.06,.2,open),min(min(t.x,t.x.oneMinus()),min(t.y,t.y.oneMinus()))),
        ok=select(hit.greaterThan(.5),ed(b),select(r.z.lessThan(-.05),ed(far).mul(step(.99999,D.sample(far).r)),0)).toVar(),m=select(hit.greaterThan(.5),b,far).toVar(),pic=C.sample(m).rgb.toVar();
      If(pud.lessThan(.97),()=>{const q=vec3(0).toVar(),sp=clamp(abs(m.y.sub(p.y)).mul(.30).add(.005),.007,.085).toVar();for(const[k,g,x]of[[-1,.06,.4],[-.71,.11,-1],[-.43,.15,.8],[-.14,.18,-.3],[.14,.18,.3],[.43,.15,-.8],[.71,.11,1],[1,.06,-.4]])q.addAssign(min(C.sample(vec2(m.x.add(sp.mul(x*.16)),m.y.add(sp.mul(float(k).add(j.sub(.5).mul(.28)))))).rgb,vec3(2)).mul(g));pic.assign(mix(q,pic,pud))});
      // a lake that brings its own mirror picture (js/lm/gununglang.js) gets only the things that stand close by
      c.assign(vec4(select(own,mix(c.rgb,min(pic,vec3(6)),K.mul(ok).mul(step(.5,hit))),mix(c.rgb.mul(pud.mul(open.oneMinus()).mul(-.35).add(1)),mix(sky,min(pic,vec3(6)),ok),K)),1))});
    // light in the air: a few looks at the lamp map on the way to what we see
    if(city)If(U.air.greaterThan(0),()=>{const ray=cam.w.mul(vec4(v,0)).xyz.toVar(),L=length(ray).toVar(),R_=min(L,75).toVar(),o=cam.w.mul(vec4(0,0,0,1)).xyz.toVar(),g=float(0).toVar();ray.divAssign(max(L,.01));
      for(const[t,k]of[[.04,.09],[.15,.14],[.33,.22],[.58,.28],[.86,.27]]){const q=o.add(ray.mul(R_.mul(t))).toVar(),lp=texture(city.lamps.texture,q.xz.sub(city.map.xy).mul(city.map.z).add(.5)).level(0).toVar(),hy=lp.a.div(max(lp.r,1e-4)).add(city.map.w).sub(q.y);g.addAssign(min(lp.r.mul(lp.r),1.2).mul(exp(abs(hy).mul(-.30))).mul(k))}
      c.addAssign(vec4(mix(city.lamp,vec3(city.lamp.y),.35).mul(g.mul(R_).mul(U.air)),0))});
    return c})()}
  // the sun through leaves and between houses: how much open sky lies on the way from a point to the sun. A quarter of the size, soft anyway
  const rays=D=>rtt(Fn(()=>{const s=float(0).toVar();If(U.ray.greaterThan(.002),()=>{const p=uv(),d=U.sunP.sub(p).toVar(),l=length(d.mul(vec2(U.asp,1))).toVar(),j=interleavedGradientNoise(screenCoordinate.xy).toVar(),q=d.mul(min(float(.62).div(max(l,.01)),1)).div(22).toVar(),w=float(1).toVar();
    Loop(22,({i})=>{const a=p.add(q.mul(float(i).add(j))).toVar();s.addAssign(select(min(min(a.x,a.x.oneMinus()),min(a.y,a.y.oneMinus())).lessThan(0),.35,step(.99999,D.sample(a).r)).mul(w));w.mulAssign(.965)});
    s.assign(pow(s.div(15.6),1.9).mul(1.5).mul(exp(l.mul(-1.9))))});return vec4(s,s,s,1)})(),null,null,{type:T.HalfFloatType,resolutionScale:.25});
  // what flies past at speed smears along its way, as on film. The own car (U.own: x, y, z, yaw; U.box: half its size) moves with the camera and stays sharp
  const smear=(src,D)=>Fn(()=>{const p=uv(),c=src.sample(p).rgb.toVar();If(U.mb.greaterThan(.01),()=>{
    const wp=q=>cam.w.mul(vec4(getViewPosition(q,D.sample(q).r,cam.i),1)).xyz,cs=vec2(sin(U.own.w),sin(U.own.w.add(Math.PI/2))),mine=w=>{const d=w.sub(U.own.xyz);return abs(d.x.mul(cs.y).sub(d.z.mul(cs.x))).lessThan(U.box.x).and(abs(d.y).lessThan(U.box.y)).and(abs(d.x.mul(cs.x).add(d.z.mul(cs.y))).lessThan(U.box.z))},w0=wp(p).toVar();
    If(mine(w0).not(),()=>{const k=U.was.mul(vec4(w0,1)).toVar(),v=p.sub(vec2(k.x.div(k.w).mul(.5).add(.5),k.y.div(k.w).mul(-.5).add(.5))).mul(U.mb).toVar(),l=length(v).toVar();v.mulAssign(min(1,float(.035).div(max(l,1e-5))).mul(step(.01,k.w)));
      const n=float(1).toVar(),j=interleavedGradientNoise(screenCoordinate.xy).sub(.5).toVar();Loop(8,({i})=>{const a=p.add(v.mul(float(i).add(.5).add(j).div(8).sub(.5))).toVar(),ok=select(mine(wp(a)),0,1).toVar();c.addAssign(min(src.sample(a).rgb,vec3(12)).mul(ok));n.addAssign(ok)});c.divAssign(n)})});return c})();
  // air shows light only where there is much of it: far things get the beams, whoever stands close does not
  const deep=D=>{const d=D.sample(uv()).r;return exp(zOf(d).div(26)).oneMinus().mul(mix(1,.22,step(.99999,d)))};
  const grade=(src,bl,D,ra,cine)=>Fn(()=>{const c=(cine?src.rgb:smear(src,D)).add(bl.rgb).add(U.rayC.mul(ra.r.mul(U.ray).mul(deep(D)))).mul(U.expo).mul(vec3(U.warm.mul(.07).add(1),1,U.warm.mul(-.09).add(1))).toVar();c.assign(agx(c.mul(1.25)));
    c.assign(mix(c.mul(12.92),pow(max(c,1e-5),vec3(1/2.4)).mul(1.055).sub(.055),step(.0031308,c)));c.assign(mix(c.sub(.46).mul(U.contrast).add(.46),pow(max(c,1e-4).div(.46),vec3(U.contrast)).mul(.46),step(c,vec3(.46)).mul(U.toe)))/* more contrast bends the dark tones, it does not cut them off: faces and houses in the shade stay readable */;const l=lum(c).toVar();c.assign(c.sub(l).mul(U.sat).add(l));
    c.addAssign(l.oneMinus().mul(l.oneMinus()).mul(mix(vec3(-.006,.002,.01),vec3(-.008,0,.018),U.night)).add(l.mul(l).mul(mix(vec3(.01,.004,-.008),vec3(.022,.006,-.018),U.gold))));return vec4(clamp(c,0,1),1)})();
  // lens and film: vignette, grain, letterbox
  const lens=(src,G)=>Fn(()=>{const o=src.rgb.toVar(),p=uv(),t=vec2(1).div(vec2(G.size(0))),N4=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>G.sample(p.add(t.mul(vec2(x,y)))).rgb.toVar()),me=G.sample(p).rgb.toVar(),ls=N4.map(lum),hi=max(max(ls[0],ls[1]),max(ls[2],ls[3])),lo=min(min(ls[0],ls[1]),min(ls[2],ls[3]));
    // sharpen fine detail, leave strong edges to the smoothing
    o.assign(clamp(o.add(me.sub(N4[0].add(N4[1]).add(N4[2]).add(N4[3]).mul(.25)).mul(U.sharp).mul(smoothstep(.34,.10,hi.sub(lo)))),0,1));const k=p.sub(.5).mul(vec2(mix(1,U.asp,.35),1)),l=lum(o).toVar(),n=fract(sin(dot(screenCoordinate.xy.add(fract(U.time.mul(7.13)).mul(917)),vec2(12.9898,78.233))).mul(43758.5453)).sub(.5);
    o.mulAssign(smoothstep(.18,1.05,dot(k,k).mul(1.9)).mul(U.vig).oneMinus());o.addAssign(n.mul(U.grain).mul(l.mul(-.6).add(1)));return vec4(o.mul(smoothstep(U.bars.sub(.0005),U.bars.add(.0005),min(p.y,p.y.oneMinus()))),1)})();
  function chain(cine){const D=sp.getTextureNode('depth');litN??=rtt(lit(sp.getTextureNode(),D,root.userData.sky?.city));const z=sp.getViewZNode(),src=cine?dof(litN,z,U.foc,U.far,U.amt):litN,b=bloom(src,U.bl,.6,1.1);if(q<2)b.setResolutionScale(.25);
    const ra=rays(D),g=rtt(grade(src,b,D,ra,cine),null,null,{type:T.UnsignedByteType}),p=new T.RenderPipeline(R,lens(fxaa(g),g));p.outputColorTransform=false;old.push(p,b,g,ra);if(cine)old.push(src);return p}
  function build(){for(const o of old)o.dispose();old=[];litN=play=film=null;if(!q)return;sp=pass(P.scene,camera,{samples:q>1?4:0});aoN=ao(sp.getTextureNode('depth'),null,camera);aoN.resolutionScale=.5;aoN.samples.value=q>1?18:9;aoN.thickness.value=2.5;old.push(sp,aoN);play=chain(false)}
  let away=null;const sp0=new T.Vector3(),eye0=new T.Vector3(),vp=new T.Matrix4(),vp0=new T.Matrix4();const P={scene,camera,u:U,aoIn:[.75,1.3],setSize(){},move:null /* {x,y,z,yaw,l,w,h,v}: what the camera travels with, for the smear at speed */,calm:false,rays:1, // targets follow the renderer's size by themselves
    setQuality(n){n=Math.max(0,Math.min(2,n|0));if(n!==q){q=n;build()}root.userData.sky?.setQuality?.(n)},
    get quality(){return q},
    // Builds the shaders of something new in small slices between frames, before it is shown. Resolves when it can be drawn without a pause.
    // the same for things of another scene: they are really drawn, into the target of the scene pass (or rt), by a camera that looks away. l = children of that scene, all others stay out
    warm(sc,l,rt){if(!rt&&(!q||!sp))return;const K=sc.children.filter(o=>!o.isLight),was=K.map(o=>o.visible),cull=[];for(const o of K)o.visible=false;for(const o of l){o.visible=true;o.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;cull.push(m)}})}
      if(!away){away=new T.PerspectiveCamera(40,1,.1,1);away.position.set(0,-900,0);away.rotation.x=-1.5;away.updateMatrixWorld()}away.layers.set(rt?1:0);const a=R.getRenderTarget(),b=R.getMRT(),h=sc.onBeforeRender,d=R._callDepth;sc.onBeforeRender=()=>{};
      try{R.setRenderTarget(rt||sp.renderTarget);R.setMRT(rt?null:sp._mrt);if(!rt)R._callDepth=1;R.render(sc,away)}finally{R._callDepth=d;R.setRenderTarget(a);R.setMRT(b);sc.onBeforeRender=h;K.forEach((o,i)=>o.visible=was[i]);for(const m of cull)m.frustumCulled=true}},
    // a picture of sc from camera c in the scene pass's own target, so no shader is built anew; valid until the next frame. null at quality 0
    snap(sc,c){if(!q||!sp)return null;const a=R.getRenderTarget(),b=R.getMRT(),d=R._callDepth;try{R.setRenderTarget(sp.renderTarget);R.setMRT(sp._mrt);R._callDepth=1;R.render(sc,c)}finally{R._callDepth=d;R.setRenderTarget(a);R.setMRT(b)}return sp.renderTarget.texture},get aspect(){return q&&sp?sp.renderTarget.width/sp.renderTarget.height:0},
    prepare(o){const cull=[],vis=o.visible;o.visible=true;o.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;cull.push(m)}});const rt=R.getRenderTarget(),mr=R.getMRT();let p;
      try{if(q&&sp){R.setRenderTarget(sp.renderTarget);R.setMRT(sp._mrt)}p=R.compileAsync(o,camera,root)}catch(e){p=Promise.resolve()}finally{R.setRenderTarget(rt);R.setMRT(mr);o.visible=vis;for(const m of cull)m.frustumCulled=true}return p.catch(e=>console.warn('prepare',e.message))},cine(on){cineOn=!!on},focus(d){foc=Math.max(.4,d)},
    // Builds the shaders of the opening view without freezing the page; p(0..1) reports progress. Shaders do not depend on
    // the picture size, so it draws small. The lens goes first: the graphics chip builds it while we prepare the city.
    async compile(p=()=>{}){const go=(s,c)=>T.WebGPURenderer.prototype.compileAsync.call(R,s,c,null,e=>p(.75*e.loaded/e.total)),pr=R.getPixelRatio();R.setPixelRatio(pr*.15);
      try{if(q){if(!play)build();sp.scene=new T.Scene();play.render();sp.scene=P.scene;R.compileAsync=go;await sp.compileAsync(R)}else await go(P.scene,P.camera);
        P.render(.016);await R.backend.device?.queue.onSubmittedWorkDone()}finally{delete R.compileAsync;R.setPixelRatio(pr)}p(1)},
    render(dt=.016){time=(time+dt)%1000;ck+=((cineOn?1:0)-ck)*Math.min(1,dt*4);if(ck<.002)ck=0;fk+=(foc-fk)*Math.min(1,dt*5);R.getDrawingBufferSize(size);
      const sky=root.userData.sky,k=sky?.look||dflt,inside=P.scene!==root,cam2=P.camera,W=size.x,H=size.y,bars=ck*Math.max(0,(1-W/H/2.35)/2);
      if(G.waterInAlpha)G.waterInAlpha.value=q?64:0;
      if(!q){R.toneMappingExposure=k.exposure*1.25;flow.cam=P.flow?cam2:null;flow.used=0;try{R.render(P.scene,cam2)}finally{flow.cam=null}return} // shortcut: no letterbox at quality 0, draw it in CSS if phones need it
      if(!play)build();sp.scene=P.scene;cam2.updateMatrixWorld();const f=sky&&!inside?Math.max(0,cam2.getWorldDirection(dir).dot(sky.u.sun.value)):0;
      U.expo.value=k.exposure*(1-.5*Math.sqrt(k.gold)*f*f); // the eye closes a little when facing a low sun
      for(const n of['contrast','sat','warm','night','gold'])U[n].value=k[n];if(inside)U.night.value=U.gold.value=0;U.wet.value=inside?0:sky?.st.wet||0;U.rain.value=k.rain;U.time.value=time;U.vig.value=k.vig+.12*ck;U.bars.value=bars;U.grain.value=.014+.010*k.night;U.asp.value=W/H;U.bl.value=k.bloom*.8;U.sharp.value=.55;U.toe.value=globalThis.__toe??1;U.zn.value=cam2.near*cam2.far;U.zd.value=cam2.far-cam2.near;U.zf.value=cam2.far;
      {// sun beams: strongest with a low sun in the picture, a little in the haze of day, none behind clouds or indoors
        const s=sky&&!inside?sky.u.sun.value:null,day=s?Math.min(1,Math.max(0,s.y*14+.4))*(1-(k.night||0))*(1-Math.min(1,(k.rain||0)*2)):0;U.ray.value=0;if(day>.01){sp0.copy(cam2.position).addScaledVector(s,500).project(cam2);if(f>.15&&sp0.z<1){const x=sp0.x*.5+.5,y=-sp0.y*.5+.5,o=Math.hypot(Math.max(0,Math.abs(x-.5)-.5),Math.max(0,Math.abs(y-.5)-.5));U.sunP.value.set(x,y);U.ray.value=P.rays*day*(.30+.75*Math.min(1,k.gold||0))*Math.max(0,1-o*1.6)*(1-.7*(sky.u.cloud?.value??0));U.rayC.value.copy(sky.u.disc.value).multiplyScalar(.62)}}
        // smear: as long as a shutter of 1/50 s is open, from 6 m/s on
        vp.multiplyMatrices(cam2.projectionMatrix,cam2.matrixWorldInverse);const m=P.move,j=eye0.distanceTo(cam2.position);U.mb.value=m&&!inside&&!P.calm&&!cineOn&&j<6&&dt>0?Math.min(1,Math.max(0,(Math.abs(m.v)-6)/9))*Math.min(1,.02/dt):0;if(U.mb.value){U.own.value.set(m.x,m.y+m.h/2,m.z,m.yaw);U.box.value.set(m.w/2+.18,m.h/2+.35,m.l/2+.2)}U.was.value.copy(vp0);vp0.copy(vp);eye0.copy(cam2.position)}
      if(P.scene.userData.dark){U.hz.value.setRGB(.012,.014,.028);U.zen.value.setRGB(.004,.006,.015)} /* a street at night built as a room: its puddles show its own sky, not the one over the town */
      else if(sky){U.hz.value.copy(sky.u.hzA.value).lerp(sky.u.hzS.value,.3);U.zen.value.copy(sky.u.zen.value)}U.air.value=inside||!sky?.city?.lit.value?0:.0007+.0008*k.rain+.0002*U.wet.value;
      aoN.radius.value=inside?P.aoIn[0]:1.3;aoN.scale.value=inside?P.aoIn[1]:1.35;U.foc.value=fk;U.far.value=Math.max(.8,fk*fk*.45);U.amt.value=ck*2.2*H/720;
      if(ck)(film??=chain(true)).render();else play.render()}};
  if(globalThis.__test)globalThis.__post=P;return P}
