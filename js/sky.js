// Sky, sun, moon, weather, sky light, shadows and haze (WebGPU, or WebGL2 as backup).
// Nothing here touches a material. The scene carries it, so every lit material gets the same light:
//  - scene.fogNode: haze that thins with height and glows toward the sun
//  - Cascades: three nested shadow maps for one sun
//  - City: a light that darkens what is under a roof (top-down height map) and lights the street at night (top-down map of
//    street lamps, lit shop fronts and arcade tubes). js/post.js reads the same map for the glow in the air
// Interiors are their own scenes, so they keep their own light.
import * as T from 'three';
import {Fn,If,Loop,uniform,texture,uv,float,vec2,vec3,vec4,mix,smoothstep,step,clamp,min,max,abs,pow,exp,dot,length,normalize,fract,floor,sin,cos,atan,asin,select,output,attribute,varying,varyingProperty,positionGeometry,renderGroup,shadow,lightShadowMatrix,positionWorld,positionWorldDirection,normalWorld,cameraPosition,cameraViewMatrix,diffuseContribution} from 'three/tsl';

const un=v=>uniform(v).setGroup(renderGroup),uV=(x=0,y=0,z=0)=>un(new T.Vector3(x,y,z)),uC=()=>un(new T.Color());
const SIZE=256,HR=512,mapRT=o=>new T.RenderTarget(HR,HR,{type:T.HalfFloatType,depthBuffer:false,...o});

// Sky photos: upper half of real skies (Poly Haven, CC0), sun height in degrees and where the sun is across the picture.
// Stored as (light/8)^(1/2.4) with a mean of 1, so they follow the brightness of KEY.
const PHOTO={day:[49.2,.5977],dawn:[7,.6055],gold:[18.3,.6211],dusk:[12.7,.5898],rain:[23.9,.5898]};
// full from, full to, photo, side of the sky the sun is on. In between, one fades into the next
const PLAN=[[0,6.7,'dusk',0],[7.1,8.2,'dawn',0],[9,12.3,'day',0],[13.7,16.8,'day',1],[17.6,18.8,'gold',1],[19.25,24,'dusk',1]];
// sun height, zenith, horizon away from the sun, horizon toward the sun (linear light)
const KEY=[[-.52,[.0105,.0170,.035],[.044,.044,.054],[.056,.050,.052]],[-.36,[.017,.031,.072],[.058,.066,.096],[.082,.074,.086]],[-.25,[.040,.075,.160],[.100,.125,.185],[.150,.132,.150]],[-.14,[.062,.112,.222],[.155,.190,.272],[.290,.220,.215]],[-.06,[.078,.136,.262],[.205,.235,.315],[.50,.32,.26]],[.03,[.090,.152,.30],[.27,.27,.34],[1.20,.59,.27]],[.14,[.125,.215,.41],[.50,.45,.50],[1.30,.66,.28]],[.32,[.145,.265,.49],[.55,.57,.60],[1.10,.80,.50]],[1,[.135,.275,.53],[.58,.68,.78],[.80,.84,.86]]].map(k=>[k[0],...k.slice(1).map(c=>new T.Color(...c))]);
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
  setup(b){const{reflectedLight,ambientOcclusion}=b.context,v=skyVis(positionWorld,normalWorld).toVar(),s=v.x.mul(v.y.mul(.6).add(.4)).toVar();ambientOcclusion.mulAssign(s);
    // covered spots still get light that bounced off the street
    reflectedLight.directDiffuse.addAssign(diffuseContribution.mul(city.bounce).mul(s.oneMinus()));
    const lp=texture(city.lamps.texture,positionWorld.xz.sub(city.map.xy).mul(city.map.z).add(.5)).toVar(),w=max(lp.r,1e-4).toVar(),to=vec3(lp.g.div(w),lp.a.div(w).sub(positionWorld.y.sub(city.map.w)),lp.b.div(w)).toVar();
    // street lamps (high) shine down, and not under a roof; shop light comes from the side
    const hi=smoothstep(3,6,lp.a.div(w)).toVar();
    // lit streets and shop fronts throw light back up, so faces turned away from the lamp still read; a little of it always stays near the player
    reflectedLight.directDiffuse.addAssign(diffuseContribution.mul(city.lamp).mul(city.lit).mul(min(lp.r,1.5).mul(.036).add(smoothstep(90,20,length(positionWorld.sub(cameraPosition))).mul(max(normalWorld.y,0).mul(.030).add(.008)))));
    b.lightsNode.setupDirectLight(b,this,{lightDirection:normalize(cameraViewMatrix.mul(vec4(to,0)).xyz),lightColor:city.lamp.mul(lp.r).mul(mix(1,v.x.mul(.75).add(.25).mul(clamp(to.y.div(length(to)).mul(1.5),0,1)),hi)).mul(smoothstep(-1.2,.8,to.y)).mul(city.lit)})}});

export function makeSky(scene,renderer){
  let R=renderer,quality=2;scene.onBeforeRender=r=>{R??=r};
  const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true;const F=v=>un(v),pic=()=>texture(blank);
  city.lit.value=0;const u={sun:uV(0,1,0),moon:uV(0,1,0),day:F(1),gold:F(0),cloud:F(.45),time:F(0),rain:F(0),zen:uC(),hzA:uC(),hzS:uC(),disc:uC(),ground:uC(),gain:F(1),photo:F(0),mixAB:F(0),raw:F(0),dusk:F(0),iA:pic(),iB:pic(),iR:pic(),pA:uV(),pB:uV(),pR:uV()};
  const haze={d:F(0),k:F(1/420),y:F(40),far:F(.00004),mist:F(0)};
  let env=null,envAt=null,envWait=0;const tex={},ld=new T.TextureLoader();
  for(const k in PHOTO)ld.load(new URL(`../tex/sky/${k}.webp`,import.meta.url).href,x=>{x.wrapS=T.RepeatWrapping;x.generateMipmaps=false;x.minFilter=T.LinearFilter;tex[k]=x;envAt=null;envWait=0});
  const h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453)),toSun=v=>pow(dot(v,u.sun).mul(.5).add(.5),5);
  // p: turn, bend. The bend slides the photo up or down so its sun sits where the real one is
  const photo=(t,v,p)=>{const e=asin(clamp(v.y,0,1)).div(Math.PI/2),q=t.sample(vec2(atan(v.z,v.x).div(2*Math.PI).add(p.x),select(u.raw.greaterThan(.5),e.mul(.5).add(.5),clamp(pow(e,p.y),.002,.998)))).level(0).rgb;return select(u.raw.greaterThan(.5),q,pow(q,vec3(2.4)).mul(8))};
  const skyNode=forEnv=>Fn(()=>{const v=positionWorldDirection.toVar(),y=max(v.y,0).toVar(),mu=dot(v,u.sun).toVar(),mp=max(mu,0),half=mu.mul(.5).add(.5).toVar(),hz=mix(u.hzA,u.hzS,pow(half,5)).toVar();
    const c=mix(hz,mix(u.zen,hz,u.gold.mul(.25).mul(half.mul(half))),pow(y.oneMinus(),3.4).oneMinus()).toVar(),g=select(u.raw.greaterThan(.5),float(1),u.gain);
    const q=mix(photo(u.iA,v,u.pA),photo(u.iB,v,u.pB),u.mixAB).mul(g).toVar();q.assign(mix(q,q.mul(u.hzS).div(dot(u.hzS,vec3(.3,.5,.2))),u.gold.mul(.9).min(.8).mul(pow(half,3))));q.assign(mix(q,c.mul(clamp(dot(q,vec3(.3,.55,.15)).div(max(u.gain,.001)),.45,1.9)),u.dusk));c.assign(mix(c,q,u.photo));
    const cover=max(u.rain,smoothstep(.9,1.6,dot(q,vec3(.333)).div(max(u.gain,.001))).mul(.5).mul(u.photo)),ov=photo(u.iR,v,u.pR).toVar();
    c.assign(mix(c.mul(mix(1,ov.g.mul(.55).add(.5),u.photo.oneMinus().mul(.8))),mix(mix(ov.mul(u.gain),c.mul(clamp(ov.g,.5,1.7)),u.dusk),c,u.raw),u.rain));c.assign(mix(c,hz,exp(y.mul(-13)).mul(.9)));
    c.addAssign(u.disc.mul(pow(mp,60).mul(.035).add(pow(mp,700).mul(.16))).mul(u.rain.oneMinus()));
    if(forEnv)return vec4(mix(min(c,vec3(6)),u.ground,smoothstep(.03,-.06,v.y)),1);
    const clear=u.day.oneMinus().mul(pow(u.rain.oneMinus(),6)).mul(step(0,v.y)),sp=floor(v.xz.div(v.y.add(.35)).mul(230)),m=dot(v,u.moon);
    c.addAssign(vec3(.5,.55,.68).mul(step(.9982,h2(sp))).mul(h2(sp.add(3))).mul(smoothstep(.05,.4,y)).mul(u.gold.oneMinus()).mul(clear));
    c.addAssign(vec3(1.5,1.45,1.3).mul(smoothstep(.99985,.9999,m)).add(pow(max(m,0),900).mul(.05)).mul(clear));
    c.addAssign(u.disc.mul(smoothstep(.9999,.99995,mu)).mul(7).mul(cover.oneMinus()).mul(step(0,v.y)));return vec4(c,1)})();
  scene.background=null;const domeN=scene.backgroundNode=skyNode(false),envScene=new T.Scene();envScene.backgroundNode=skyNode(true);

  const layer=(d,dy,k)=>{const a=dy.mul(k).toVar();return d.mul(exp(clamp(cameraPosition.y.sub(haze.y).mul(k),-1,30).negate())).mul(select(abs(a).lessThan(.001),float(1),exp(max(a,-20).negate()).oneMinus().div(a)))};
  scene.fogNode=Fn(b=>{const r=positionWorld.sub(cameraPosition).toVar(),d=length(r).toVar(),od=haze.d.mul(layer(d,r.y,haze.k)).add(haze.mist.mul(layer(d,r.y,float(.024)))),tr=exp(od.negate().sub(haze.far.mul(d).mul(vec3(.55,1,1.9)))).toVar();
    // glows that add light must not add haze as well
    if(b.material.blending===T.AdditiveBlending)return vec4(output.rgb.mul(tr),output.a);
    return vec4(mix(mix(u.hzA,u.hzS,toSun(r.div(max(d,.001)))),output.rgb,tr),output.a)})();

  const slices=[0,1,2].map(()=>new Slice()),sun=new T.DirectionalLight(0xffffff,3),CAS=[[[55,20]],[[26,10],[150,95]],[[24,9],[92,60],[380,230]]];sun.castShadow=true;const cas=sun.shadow.shadowNode=new Cascades(sun,slices);scene.add(sun,sun.target,new City());
  let drawn=false; // once a shadow map is in use it never shrinks: WebGL keeps the old texture bound and draws wrongly
  const setShadows=()=>{cas.last.value=quality;slices.forEach((s,i)=>{const r=(CAS[quality][i]||[1])[0],c=s.shadow.camera,m=quality==2?2048:quality?[2048,1024,16][i]:[1024,16,16][i];s.r=r;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=i==2?1500:700;c.updateProjectionMatrix();s.shadow.normalBias=r*2/m*1.3;s.shadow.bias=-.00012;s.shadow.radius=1.4;const M=drawn?Math.max(m,s.shadow.mapSize.x):m;s.shadow.mapSize.set(M,M);s.key=null})};setShadows();
  const hemi=new T.HemisphereLight(0xffffff,0x80765f,.1);scene.add(hemi);
  // rain: thin upright streaks at three depths. The graphics chip moves them; those near a lamp or a lit shop shine
  const DROPS=1500,rainU={at:uV(),c:uC(),a:F(0)};const rain=(()=>{const g=new T.InstancedBufferGeometry(),p=new T.PlaneGeometry(1,1),A=new Float32Array(DROPS*4);g.index=p.index;for(const k of['position','uv','normal'])g.setAttribute(k,p.attributes[k]);for(let i=0;i<A.length;i++)A[i]=Math.random();g.setAttribute('iR',new T.InstancedBufferAttribute(A,4));g.instanceCount=DROPS;
    const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),R=attribute('iR','vec4'),lay=floor(R.w.mul(3)),cell=select(lay.lessThan(.5),float(9),select(lay.lessThan(1.5),float(24),float(54))),HT=float(18),q=positionGeometry,sh=varyingProperty('vec4','vRain');
    m.positionNode=Fn(()=>{const c=rainU.at,w=vec2(fract(R.x.sub(c.x.div(cell))).sub(.5).mul(cell),fract(R.y.sub(c.z.div(cell))).sub(.5).mul(cell)).toVar(),y=fract(R.z.sub(u.time.mul(R.w.mul(.12).add(.50))).sub(c.y.div(HT))).mul(HT).sub(6).toVar(),d=length(vec3(w.x,y,w.y)).toVar(),len=fract(R.w.mul(37)).mul(.35).add(.40),px=d.mul(.0013),wd=max(px,.005).toVar(),
      lp=texture(city.lamps.texture,w.add(c.xz).sub(city.map.xy).mul(city.map.z).add(.5)).level(0).toVar(),hy=lp.a.div(max(lp.r,1e-4)).add(city.map.w).sub(y.add(c.y)),k=lp.r.mul(exp(abs(hy).mul(-.28))).mul(city.lit);
      sh.assign(vec4(rainU.c.add(city.lamp.mul(k.mul(.45))),smoothstep(.7,2.2,d).mul(smoothstep(46,14,d)).mul(min(1,float(.006).div(wd)).mul(.5).add(.5)).mul(rainU.a)));
      const s=normalize(vec3(w.y.negate(),0,w.x));return c.add(vec3(w.x,y,w.y)).add(s.mul(q.x.mul(wd))).add(vec3(.05,1,.02).mul(q.y.mul(len)))})();
    m.colorNode=Fn(()=>{const e=uv();return vec4(sh.rgb,sh.a.mul(e.y.mul(e.y.oneMinus()).mul(4)).mul(abs(e.x.sub(.5)).mul(2).oneMinus().mul(.6).add(.4)))})();
    const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=9;return o})();scene.add(rain);
  const st={night:0,rain:0,wet:0,rainTo:0,gold:0,indoor:false,hour:12};

  // ---------- offscreen work ----------
  let pm=null;function bakeEnv(dt){envWait-=dt;const S=u.sun.value,n=[S.x,S.y,S.z,st.rain*.6,u.mixAB.value*.25,u.photo.value*.2];if(env&&(envWait>0||envAt&&Math.hypot(...n.map((v,i)=>v-envAt[i]))<.022))return;
    pm??=new T.PMREMGenerator(R);env=pm.fromScene(envScene,0,.1,10,{size:128,renderTarget:env});scene.environment=env.texture;envAt=n;envWait=1.5}
  const top=new T.OrthographicCamera(-SIZE/2,SIZE/2,SIZE/2,-SIZE/2,1,600);top.up.set(0,0,-1);const hRT=new T.RenderTarget(HR,HR,{type:T.HalfFloatType});
  const hM=new T.NodeMaterial();hM.side=T.DoubleSide;hM.fog=false;hM.lights=false;hM.fragmentNode=vec4(clamp(positionWorld.y.sub(city.map.w).div(40),-1,1),0,0,1);
  // how much sky each spot sees: mean and spread of the roof heights near it, narrow and wide
  const bM=new T.NodeMaterial();bM.fragmentNode=Fn(()=>{const s=vec4(0).toVar(),a=float(0).toVar(),t=texture(hRT.texture),p=uv();Loop(44,({i})=>{const r=float(i).add(.5).div(44).sqrt().toVar(),g=float(i).mul(2.39996),d=vec2(cos(g),sin(g)).mul(r).toVar(),n=t.sample(p.add(d.mul(2.6/SIZE))).level(0).r.toVar(),w=t.sample(p.add(d.mul(13/SIZE))).level(0).r.toVar(),k=float(1.2).sub(r).toVar();s.addAssign(vec4(n,n.mul(n),w,w.mul(w)).mul(k));a.addAssign(k)});return s.div(a)})();
  const bQ=new T.QuadMesh(bM);
  // each lamp adds: strength, strength x way to the light (x,z), strength x height. iL = (x,y,z,strength), iN = (way out of the opening x,z, reach)
  // A lamp or tube shines all round (no way out); a shop front is 3 m wide and shines only forward
  const LMAX=1400,LR=26,lM=new T.NodeMaterial();Object.assign(lM,{transparent:true,depthTest:false,depthWrite:false,fog:false,lights:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor});
  const lg=new T.InstancedBufferGeometry(),iL=new T.InstancedBufferAttribute(new Float32Array(LMAX*4),4),iN=new T.InstancedBufferAttribute(new Float32Array(LMAX*3),3);{const g=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);lg.index=g.index;lg.setAttribute('position',g.attributes.position);lg.setAttribute('normal',g.attributes.normal);lg.setAttribute('uv',g.attributes.uv);lg.setAttribute('iL',iL);lg.setAttribute('iN',iN)}
  {const L=attribute('iL','vec4'),N=attribute('iN','vec3');lM.positionNode=positionGeometry.mul(N.z).add(L.xyz);
  lM.fragmentNode=Fn(()=>{const l=varying(L).toVar(),n=varying(N).toVar(),q=uv().mul(2).sub(1).toVar(),d=length(q).toVar(),o=vec2(q.x,q.y.negate()).mul(n.z).toVar(),f=max(d.mul(d).oneMinus(),0).toVar(),shop=step(.5,abs(n.x).add(abs(n.y))).toVar(),
    a=dot(o,n.xy).toVar(),t=vec2(n.y.negate(),n.x).toVar(),b=dot(o,t).toVar(),b1=b.sub(clamp(b,-1.5,1.5)).toVar(),to=mix(o.negate(),n.xy.mul(max(a,.3)).add(t.mul(b1)).negate(),shop).toVar(),k=mix(30,12,shop).mul(step(9,n.z)).add(step(n.z,9).mul(9)).toVar(),p=k.div(dot(to,to).add(k)),
    w=p.mul(p).mul(f).mul(f).mul(l.w).mul(mix(1,smoothstep(-.9,.5,a).mul(clamp(a.div(length(vec2(a,b1)).add(.3)).add(.35),0,1)),shop)).toVar();return vec4(w,to.x.mul(w),to.y.mul(w),l.y.sub(city.map.w).mul(w))})()}
  const splat=new T.Mesh(lg,lM),ls=new T.Scene();splat.frustumCulled=false;ls.add(splat);
  const big=new WeakMap(),isStatic=o=>{if(!o.isMesh&&!o.isGroup)return false;if(big.has(o))return true;let b=false;o.traverse(m=>{if(b||!m.isMesh||m.isSkinnedMesh)return;if(m.isInstancedMesh)b=true;else{if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();b=m.geometry.boundingSphere.radius*m.scale.x>12}});if(b)big.set(o,1);return b};
  const M4=new T.Matrix4(),v3=new T.Vector3(),cc=new T.Color();let mapN=-1,lampN=-1,mapT=0,mapAt=null;
  // lamps: InstancedMesh with userData.lamp (or the old lamp head material), or street.js' pool of light pools named "glow"
  function eachLamp(f){scene.traverse(o=>{if(o.isInstancedMesh&&(o.userData.lamp||o.material.emissive?.getHex()==0xffc98a)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const h=o.geometry.boundingBox.getCenter(new T.Vector3());for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);f(v3.copy(h).applyMatrix4(M4).applyMatrix4(o.matrixWorld))}}
    else if(o.name=='glow'&&o.geometry.attributes.iA){const A=o.geometry.attributes.iA,B=o.geometry.attributes.iB;for(let i=0;i<Math.min(o.geometry.instanceCount,A.count);i++)if(B.getW(i)>10)f(v3.set(A.getX(i),A.getY(i)+8,A.getZ(i)))}})}
  // Lit shops: the wall meshes near the player (js/facade.js) mark their tube lamps with kind 10. Two faces in a row are the lamp of an open shop
  // (the first one looks out to the street), three the tube of a five-foot way. Read once per mesh. Shops further off are known by their sign boards.
  const EM=10;function shopsOf(m){const g=m.geometry,u=g.userData;if(u.lit)return u.lit;const L=u.lit=[],K=g.attributes.aK.array,P=g.attributes.position.array,N=g.attributes.normal.array,n=g.attributes.position.count/4;
    for(let i=0;i<n;i++){if(K[16*i]!=EM)continue;let j=i;while(j<n&&K[16*j]==EM&&j-i<3)j++;const c=j-i;if(c>1){let x=0,y=0,z=0;for(let v=4*i;v<4*j;v++){x+=P[3*v];y+=P[3*v+1];z+=P[3*v+2]}const q=4*c,a=N[16*i]/127,b=N[16*i+2]/127;x/=q;y/=q;z/=q;L.push(c==2?[x+a*1.5,y-1.1,z+b*1.5,1.3,a,b,15]:[x,y-.1,z,.3,0,0,8])}i=j-1}return L}
  function signsOf(g){const u=g.userData;if(u.lit)return u.lit;const L=u.lit=[],P=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<P.length;i+=12)L.push([(P[i]+P[i+6])/2+N[i]*.3,P[i+1]-1,(P[i+2]+P[i+8])/2+N[i+2]*.3,.5,N[i],N[i+2],14]);return L}
  function eachShop(f){const seen=new Set(),key=(x,z)=>Math.round(x/4)+','+Math.round(z/4),S=[];scene.traverse(o=>{if(o.userData.sm)S.push(o.userData.sm.geometry);if(!o.isMesh||o.isInstancedMesh)return;const a=o.geometry.attributes;if(a.aK&&a.aC&&a.aU&&o.geometry.boundingSphere&&o.receiveShadow&&a.aK.array instanceof Uint8Array)for(const l of shopsOf(o)){f(l);if(l[4]||l[5])for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)seen.add(key(l[0]+4*i,l[2]+4*j))}});for(const g of S)for(const l of signsOf(g))if(!seen.has(key(l[0],l[2])))f(l)}
  function bakeMaps(f,dt){mapT-=dt;let n=0,g=0;for(const o of scene.children){n+=1+o.children.length;for(const c of o.children){g+=c.children.length;if(c.name=='glow')g+=c.geometry.instanceCount}}const mv=mapAt?Math.hypot(f.x-mapAt.x,f.z-mapAt.z):1e9;if(mapT>0&&mv<60)return;if(mv<26&&n==mapN){if(g!=lampN){lampN=g;mapT=1.2;bakeLamps()}return}mapN=n;lampN=g;mapT=1.2;mapAt={x:f.x,z:f.z};
    const px=SIZE/HR,cx=Math.round(f.x/px)*px,cz=Math.round(f.z/px)*px,by=f.y;top.position.set(cx,by+300,cz);top.lookAt(cx,by,cz);top.updateMatrixWorld();city.map.value.set(cx,cz,1/SIZE,by);
    const hid=[];for(const o of scene.children)if(o.visible&&!o.isLight&&!isStatic(o)){o.visible=false;hid.push(o)}
    const rt=R.getRenderTarget(),ca=R.getClearAlpha(),tm=R.toneMapping;R.getClearColor(cc);R.toneMapping=T.NoToneMapping;scene.overrideMaterial=hM;scene.backgroundNode=null;R.setClearColor(0,1);R.setRenderTarget(hRT);R.render(scene,top);scene.overrideMaterial=null;scene.backgroundNode=domeN;for(const o of hid)o.visible=true;
    R.setRenderTarget(city.vis);bQ.render(R);R.setRenderTarget(rt);R.setClearColor(cc,ca);R.toneMapping=tm;city.on.value=1;bakeLamps()}
  function bakeLamps(){const{x:cx,y:cz}=city.map.value,rt=R.getRenderTarget(),ca=R.getClearAlpha(),tm=R.toneMapping;R.getClearColor(cc);R.toneMapping=T.NoToneMapping;let k=0;const put=(x,y,z,w,a,b,r)=>{if(k<LMAX&&Math.abs(x-cx)<SIZE/2+r&&Math.abs(z-cz)<SIZE/2+r){iL.setXYZW(k,x,y,z,w);iN.setXYZ(k++,a,b,r)}};eachLamp(p=>put(p.x,p.y,p.z,1,0,0,LR));eachShop(l=>put(...l));lg.instanceCount=k;splat.visible=k>0;iL.needsUpdate=iN.needsUpdate=true;
    R.setClearColor(0,0);R.setRenderTarget(city.lamps);R.render(ls,top);R.setRenderTarget(rt);R.setClearColor(cc,ca);R.toneMapping=tm}

  const c1=new T.Color(),c2=new T.Color(),S=u.sun.value,l=new T.Vector3(),lq=new T.Vector3(9,0,0),X=new T.Vector3(),Y=new T.Vector3(),P=new T.Vector3(),look={exposure:1,contrast:1,sat:1,warm:0,bloom:.1,vig:.3,night:0,gold:0,rain:0};let frame=0,own=null,ownAz=0;
  const sky={rain,st,sun,hemi,u,look,city,haze,
    // hook for another sky photo (equirect, linear light). sunDirection = where its sun is. null goes back to the built-in skies
    setSkyImage(texture,sunDirection){own=texture;envAt=null;envWait=0;if(texture){texture.wrapS=T.RepeatWrapping;ownAz=sunDirection?Math.atan2(sunDirection.z,sunDirection.x):0}},
    setQuality(q){if(q===quality)return;quality=q;setShadows()},
    update(hour,dt,cam,focus,indoor=false){
    st.hour=hour;st.indoor=indoor;frame++;drawn=frame>1;const a=(hour-6.95)/12.15*Math.PI,el=Math.sin(a)*1.12;S.set(Math.cos(a),el,.20).normalize();u.moon.value.set(-S.x,Math.abs(S.y)+.3,.4).normalize();
    const day=T.MathUtils.smoothstep(S.y,-.09,.17),gold=Math.exp(-Math.pow((S.y-.055)/(S.y>.055?.29:.12),2));st.night=1-T.MathUtils.smoothstep(S.y,-.04,.13);st.gold=gold;
    st.rain+=(st.rainTo-st.rain)*Math.min(1,dt*.25);st.wet+=((st.rain>.15?1:0)-st.wet)*Math.min(1,dt*(st.rain>.15?.12:.02));const rn=st.rain;u.day.value=day;u.gold.value=gold*(1-rn);u.rain.value=rn;u.time.value+=dt;u.dusk.value=1-T.MathUtils.smoothstep(S.y,-.07,.05);
    // sunlight through the haze: the lower the sun, the longer the path and the redder the light
    const up=S.y>-.03,am=1/(Math.max(S.y,0)+.13),k=T.MathUtils.smoothstep(S.y,-.03,.10);l.copy(up?S:u.moon.value);
    if(up)sun.color.setRGB(Math.exp(-.055*am),Math.exp(-.135*am),Math.exp(-.30*am));else sun.color.setRGB(.55,.70,1);sun.intensity=up?6.2*k*(1-.93*rn):.10*(1-rn)*T.MathUtils.smoothstep(-S.y,.03,.16);
    u.disc.value.copy(sun.color).multiplyScalar(up?2.2*k+.25:.15*day);
    // sky and haze colours
    const Z=key(S.y,1,u.zen.value),A=key(S.y,2,u.hzA.value),B=key(S.y,3,u.hzS.value),gd=Math.max(day*.9+.018,1.75*(A.r*.21+A.g*.72+A.b*.07)*(1-day)),rg=(r,g,b)=>c1.setRGB(r*(.86+.14*day),g,b*(1.22-.22*day)).multiplyScalar(gd);Z.lerp(rg(.24,.27,.30),rn*.93);A.lerp(rg(.36,.39,.42),rn*.93);B.lerp(rg(.40,.42,.44),rn*.93);
    // which photo, turned and bent to put its sun on ours. Around noon the sun swings fast, so the turn waits for the fade
    const az=h=>Math.atan2(.2,Math.cos((h-6.95)/12.15*Math.PI)),fit=(k,s,o)=>{const[e,x]=PHOTO[k],h=s?Math.max(hour,14):Math.min(hour,12);o.set(x-az(h)/(2*Math.PI),T.MathUtils.clamp(Math.log(e/90)/Math.log(T.MathUtils.clamp(Math.asin(S.y)*180/Math.PI,2,88)/90),.62,1.5),0)};
    let i=PLAN.length-1;while(i>0&&hour<PLAN[i-1][1])i--;let a1=PLAN[i],b1=a1,m=0;if(i>0&&hour<a1[0]){a1=PLAN[i-1];m=(hour-a1[1])/(b1[0]-a1[1])}
    const have=tex[a1[2]]&&tex[b1[2]];if(own){u.iA.value=u.iB.value=own;u.pA.value.set((ownAz-Math.atan2(S.z,S.x))/(2*Math.PI)+.5,1,0);u.pB.value.copy(u.pA.value);u.raw.value=1;u.photo.value=1}else{u.raw.value=0;u.photo.value=have?.45+.55*T.MathUtils.smoothstep(S.y,-.45,-.20):0;if(have){u.iA.value=tex[a1[2]];u.iB.value=tex[b1[2]];fit(a1[2],a1[3],u.pA.value);fit(b1[2],b1[3],u.pB.value)}}
    u.mixAB.value=T.MathUtils.smoothstep(m,0,1);u.iR.value=tex.rain||blank;fit('rain',hour>13,u.pR.value);c1.copy(Z).multiplyScalar(.5).add(c2.copy(A).multiplyScalar(.35)).add(c2.copy(B).multiplyScalar(.15));u.gain.value=c1.r*.2126+c1.g*.7152+c1.b*.0722;
    const sunE=sun.intensity/Math.PI*Math.max(l.y,0);u.ground.value.copy(sun.color).multiplyScalar(sunE*.55).add(c1.copy(Z).lerp(A,.5)).multiply(c2.setRGB(.24,.215,.17));
    const blue=Math.exp(-Math.pow((S.y+.13)/.12,2)),am6=Math.exp(-Math.pow((hour-7.1)/1.1,2));haze.d.value=.00011+.0010*rn+.00006*gold+.00010*st.night+.00030*blue;haze.k.value=1/(420+300*rn);haze.y.value=focus.y;haze.far.value=.00004*(1-rn);haze.mist.value=.0009*blue+.0008*am6+.00022*gold+.0002*st.night;
    // light that reaches covered spots after bouncing off the street
    c1.copy(sun.color).multiplyScalar(sunE*.18).add(c2.copy(Z).lerp(A,.6).multiplyScalar(.30));city.bounce.value.set((c1.r+.022*st.night)*1.04,c1.g+.017*st.night,(c1.b+.012*st.night)*.92);
    const lk=6.4*T.MathUtils.smoothstep(st.night,.02,.7);city.lit.value=lk>0?1:0;city.lamp.value.set(lk,lk*.69,lk*.41);
    hemi.color.setRGB(.75,.80,.95);hemi.groundColor.setRGB(.55,.45,.34).multiplyScalar(1-.6*st.night);hemi.intensity=.03+.27*st.night;scene.environmentIntensity=1-.26*st.night; // walls in a street see little sky once the lamps rule
   
    Object.assign(look,{night:st.night,gold,rain:rn,exposure:indoor?.9:1.46-.38*T.MathUtils.smoothstep(S.y,.34,.6)+.50*gold+.36*st.night+.18*rn,contrast:1.14+.08*st.night,sat:1.09-.06*rn+.07*gold,warm:indoor?.15:1.3*Math.sqrt(gold)*(1-rn)-.22*rn-.10*st.night,bloom:indoor?.05:.07+.05*gold+.20*st.night,vig:.18+.10*st.night});
    // shadows: only turn the sun in small steps and move in whole texels, so edges do not crawl
    if(lq.angleTo(l)>.0018){lq.copy(l);slices.forEach(s=>s.key=null)}
    sun.position.copy(sun.target.position).addScaledVector(lq,100);
    if(!indoor){X.set(0,1,0).cross(lq).normalize();Y.copy(lq).cross(X).normalize();let dx=focus.x-cam.x,dz=focus.z-cam.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
    slices.forEach((s,i)=>{if(i>quality)return;const t=2*s.r/s.shadow.mapSize.x,off=CAS[quality][i][1],sn=i?t*(i==2?64:16):t;P.set(focus.x+dx*off,focus.y,focus.z+dz*off);const px=Math.round(P.dot(X)/sn)*sn,py=Math.round(P.dot(Y)/sn)*sn,pz=Math.round(P.dot(lq)/20)*20,kk=px+'_'+py+'_'+pz;
      if((i==0?frame%2==0:s.key!==kk||(i==1?frame%10==1:frame%60==7))||frame<4||dt<.002){s.key=kk;s.target.position.set(0,0,0).addScaledVector(X,px).addScaledVector(Y,py).addScaledVector(lq,pz);s.position.copy(s.target.position).addScaledVector(lq,i==2?900:420);s.updateMatrixWorld();s.target.updateMatrixWorld();s.shadow.needsUpdate=true}});
    if(R){bakeEnv(dt);bakeMaps(focus,dt)}}
    rain.visible=rn>.04&&!indoor;if(rain.visible){rainU.at.value.copy(cam);rainU.c.value.copy(A).lerp(Z,.3).multiplyScalar(1.6).addScalar(.02);rainU.a.value=Math.min(1,rn*4)*.9}}};
  scene.userData.sky=sky;return sky}
