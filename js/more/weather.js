// Weather of Ipoh in play: takes the day from js/more/wx-data.js, writes it into sky.st (js/sky.js draws it) and lets the town react.
// Calls for other features: now at next left forecast covered shelter soaked umbrella openUmbrella; events go out as weather(what, data).
import * as T from 'three';
import * as People from '../people.js';
import {climate} from './wx-data.js';
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},R=Math.random,pick=a=>a[R()*a.length|0];
let A,W,H,st,C,sv,cur=null,word='',ph='',lastT=null,lastD=0,tc=0,slow=0,flashT=6,booms=[],dry=1,roof=false,roofT=0,open=0,want=false,gone=0,inv=0,evAt=null,evT=0;

// ---------- things: umbrellas and the canvas that shops pull out ----------
function umbrellaGeo(up){const P=[],C_=[],I=[],q=(a,b,c,d,k)=>{const n=P.length/3;for(const v of[a,b,c,d]){P.push(...v);C_.push(k,k,k)}I.push(n,n+1,n+2,n,n+2,n+3)},N=8,Q=5,r=.56,at=(i,j)=>{const a=i/N*2*Math.PI,k=j/Q,s=k*r*(i%1?1:1),y=up?.70+.24*k*k:.90-.27*Math.pow(k,1.9);return[Math.cos(a)*s,y,Math.sin(a)*s]};
  for(let i=0;i<N;i++)for(let j=0;j<Q;j++)for(let h=0;h<2;h++){const a=i+h/2,b=a+.5,g=(p,m)=>{const v=at(p,m);if(p%1){v[0]*=.955;v[2]*=.955;v[1]-=.012*m/Q}return v};q(g(a,j),g(b,j),g(b,j+1),g(a,j+1),.92+.08*((i+h)%2))}
  const bar=(x0,y0,x1,y1,w,k)=>{for(const[u,v]of[[1,0],[0,1]])q([x0-u*w,y0,-v*w],[x0+u*w,y0,v*w],[x1+u*w,y1,v*w],[x1-u*w,y1,-v*w],k)};bar(0,-.10,0,.98,.006,.5);bar(0,-.12,0,.06,.013,.12);bar(0,-.12,.05,-.15,.012,.12);bar(.05,-.15,.075,-.10,.011,.12);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setIndex(I);g.computeVertexNormals();return g}
// a sheet that slopes from the beam out over the pavement: origin at the beam, 1 m wide, +z outward
function canvasGeo(){const P=[],C_=[],I=[],n=10,sec=[[0,0],[.45,-.10],[.9,-.24],[1.25,-.38],[1.27,-.62]];for(let i=0;i<n;i++)for(let s=0;s<sec.length-1;s++){const k=i%2?1:.62,b=P.length/3,[z0,y0]=sec[s],[z1,y1]=sec[s+1],e=s==sec.length-2?.05*Math.abs(Math.sin(i*2.1)):0;for(const[x,y,z]of[[i/n-.5,y0,z0],[(i+1)/n-.5,y0,z0],[(i+1)/n-.5,y1-e,z1],[i/n-.5,y1-e,z1]]){P.push(x,y,z);C_.push(k,k,k)}I.push(b,b+3,b+2,b,b+2,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setIndex(I);g.computeVertexNormals();return g}
const stuff=o=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,...o}),HUE=[0x1d1e22,0x1e2c50,0x6d1f2a,0x1f6b4c,0xc85a7a,0xd8a62c,0x2f7fae,0x1d1e22].map(c=>new T.Color(c)),CLOTH=[0x2f7a52,0x3f6f9e,0xc9762c,0xb9a884,0xa63a30].map(c=>new T.Color(c));
const UMB=16,CAN=26,mx=new T.Matrix4(),v=new T.Vector3(),q4=new T.Quaternion(),sc=new T.Vector3(),UP=new T.Vector3(0,1,0);let umb,flip,sheets,canv=[],canvAt=null,pull=0;
function build(){const add=o=>{o.frustumCulled=false;o.visible=false;o.userData.loose=1;A.scene.add(o);return o};umb=add(new T.InstancedMesh(umbrellaGeo(0),stuff({roughness:.8,envMapIntensity:.6}),UMB));for(let i=0;i<UMB;i++)umb.setColorAt(i,HUE[i%8]);umb.castShadow=true;flip=add(new T.Mesh(umbrellaGeo(1),stuff({color:HUE[2],roughness:.45})));sheets=add(new T.InstancedMesh(canvasGeo(),stuff({roughness:.8}),CAN));for(let i=0;i<CAN;i++)sheets.setColorAt(i,CLOTH[i%5])}
// where an open umbrella is: in the fist when the people code can tell, else before the right shoulder
function inHand(p,k,i,lean){p.root.updateMatrixWorld?.();if(People.grip&&p.over=='umbrella'){People.grip(p,'R',mx);v.setFromMatrixPosition(mx)}else{const y=p.root.rotation.y;v.copy(p.root.position).add(sc.set(-.17*Math.cos(y)+.24*Math.sin(y),1.16,.17*Math.sin(y)+.24*Math.cos(y)))}
  const w=st.wind*.35*lean;q4.setFromAxisAngle(sc.set(-st.wz,0,st.wx),-w+Math.sin(A.tt*2.3+i)*.02);sc.set(.08+.92*k,1,.08+.92*k);mx.compose(v,q4,sc);return mx}

// ---------- roofs ----------
const covered=(x,z)=>W.nearB(x,z,1,1).some(b=>b.p&&W.pip(b.p,x,z));
// nearest dry spot: under a five-foot way, or an open roof. j: 0..1, so that people do not all stand in one place
function shelter(x,z,r=16,j=.5){let best=null,m=r;for(const b of W.nearB(x,z,r,1)){if(b.R?.open&&b.p){let X=0,Z=0;const n=b.p.length/2;for(let i=0;i<n;i++){X+=b.p[2*i]/n;Z+=b.p[2*i+1]/n}const d=Math.hypot(X-x,Z-z);if(d<m){m=d;best={x:X+(j-.5)*2,z:Z+(j*7%1-.5)*2,nx:0,nz:1}}continue}
    if(!b.in||!b.E)continue;for(const e of b.E){if(!(e.D>1.3)||e.L<2.4)continue;const u=cl((x-e.x)*e.nz-(z-e.z)*e.nx+(j-.5)*4,.7,e.L-.7),k=Math.min(e.D*.5,.6+j*.7),X=e.x+u*e.nz-e.nx*k,Z=e.z-u*e.nx-e.nz*k,d=Math.hypot(X-x,Z-z);if(d<m){m=d;best={x:X,z:Z,nx:e.nx,nz:e.nz}}}}return best}
// edges of roofs that water runs off; the edge between two houses stays dry
function edges(b){if(b._ev)return b._ev;const L=b._ev=[];if(!b.E||b.R?.open||!(b.top>0))return L;for(const e of b.E){if(e.L<.8)continue;const mxx=e.x+e.L/2*e.nz+e.nx*.7,mz=e.z-e.L/2*e.nx+e.nz*.7;if(W.nearB(mxx,mz,.5,1).some(o=>o!==b&&o.p&&W.pip(o.p,mxx,mz)&&(o.top||0)>b.top-1.5))continue;const n=Math.max(1,Math.round(e.L/.95));for(let i=0;i<n;i++){const u=(i+.5+(((i*7+L.length)*.618)%1-.5)*.7)*e.L/n;L.push([e.x+u*e.nz,b.top+.05,e.z-u*e.nx,0,e.nx,e.nz,.55+.45*((i*.377+e.x*.13)%1+1)%1])}}return L}
function eaves(c){const L=[];for(const b of W.nearB(c.x,c.z,40)){for(const p of edges(b)){const d=Math.hypot(p[0]-c.x,p[2]-c.z);if(d<40&&(c.x-p[0])*p[4]+(c.z-p[2])*p[5]>-1){p.d=d;L.push(p)}}}L.sort((a,b)=>a.d-b.d);L.length=Math.min(L.length,W.quality?300:90);for(const p of L)if(!p[3])p[3]=Math.max(.5,p[1]-H(p[0]+p[4]*.4,p[2]+p[5]*.4)-.05);A.sky.setEaves(L)}

// ---------- sound of thunder, unless another feature brings a better one ----------
let hiss=null;const noise=X=>{if(hiss?.X!==X){const b=X.createBuffer(1,X.sampleRate*2,X.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=R()*2-1;hiss={X,b}}return hiss.b};
function boom(d){const s=window.__snd?.();if(!s?.A||s.A.state!='running'||!s.m)return;const X=s.A,n=1-Math.min(1,d/6500),t=X.currentTime+.02,ins=!!A.inside,g=X.createGain(),f=X.createBiquadFilter(),b=X.createBufferSource(),len=3.2+(1-n)*4;b.buffer=noise(X);b.loop=true;b.playbackRate.value=.55;f.type='lowpass';f.frequency.setValueAtTime(ins?190:180+1050*n*n,t);f.frequency.exponentialRampToValueAtTime(70,t+len);const V=(.34+.62*n*n)*(ins?.75:1);g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(V*(n>.6?1:.4),t+(n>.6?.05:.7));let q=t+(n>.6?.3:1);while(q<t+len-.5){g.gain.linearRampToValueAtTime(V*(.25+R()*.6)*(1-(q-t)/len),q);q+=.18+R()*.5}g.gain.linearRampToValueAtTime(1e-4,t+len);b.connect(f).connect(g).connect(s.m);b.start(t,R()*2);b.stop(t+len+.1);
  if(n>.72&&!ins){const c=X.createBufferSource(),h=X.createBiquadFilter(),k=X.createGain();c.buffer=noise(X);h.type='highpass';h.frequency.value=900;k.gain.setValueAtTime(.5*n,t);k.gain.exponentialRampToValueAtTime(1e-3,t+.35);c.connect(h).connect(k).connect(s.m);c.start(t,R());c.stop(t+.4)}}
function lightning(){const F=Math.atan2(cur.F[1],cur.F[0]),d=Math.max(350,cur.bd*(.7+R()*.8)),a=d<1500?R()*6.28:F+(R()-.5)*1.5,x=Math.cos(a),z=Math.sin(a),wait=d/343;if(!A.inside)A.sky.strike(A.cam.position,d,x,z,d<6500&&R()<.7,cl(1.25-d/7000,.3,1),A.calm);const o={d,x,z,wait};A.more.each('weather','flash',o);const M=Object.values(A.more.MORE).find(m=>m.name!='weather'&&m.thunder);if(M)M.thunder(o);else booms.push([A.tt+wait,d])}

// ---------- the player ----------
const owns=()=>!!(sv.umb||A.more.has?.(/umbrella/i)),out=()=>!A.inside&&!A.car&&!A.ride;
function openUmbrella(on){want=!!on&&owns();if(want){if(A.more.held?.('R'))A.more.drop?.('R');try{A.Snd.fx('umbrella')}catch{}}return want}
const LINES=[['An uncle beside you','“Ten minutes.” He has said so for twenty minutes.'],['A woman with two bags','“My washing is outside. It is cleaner than when I hung it up.”'],['A delivery rider','“If I stop, the food is late. If I go, the food is soup.”'],['An auntie','“You see the hill? No? Then it is not finished.”'],['A schoolboy','He is under a roof and wet anyway. He looks very pleased with this.'],['A man with a newspaper','He holds it over his head, reads the wet page, and turns it.']];
async function waitOut(){const n=C.left(A.S.min,A.S.day);if(!n)return;A.busy=true;try{await A.fade(async()=>{A.pass(Math.min(150,n+2));A.apply({social:4,mood:2,energy:3})});const l=pick(LINES);A.toast(`${l[0]}. ${l[1]}`)}finally{A.busy=false}}
const skin=new WeakMap();let shown=0;
function wetLook(){const k=Math.round(sv.soak*20)/20,r=A.P?.root;if(!r||k==shown&&skin.has(r))return;if(!k&&!skin.has(r))return;let L=skin.get(r);if(!L){L=[];r.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.color){const m=o.material=o.material.clone();L.push([m,m.color.clone(),m.roughness??1])}});skin.set(r,L)}shown=k;for(const[m,c,g]of L){m.color.copy(c).multiplyScalar(1-.34*k);m.roughness=g*(1-.5*k)}}
let mine=false; // only an umbrella opened here is closed here: other features lift the arm the same way
function player(dt){const S=A.S,P=A.P;if(!P)return;const on=out();if((roofT-=dt)<0){roofT=.25;roof=on&&covered(P.o.x,P.o.z)}
  if(want&&(!owns()||A.car||A.ride||A.more.held?.('R')))want=false;const vis=want&&on&&!roof;open+=cl((vis?1:0)-open,-dt*3,dt*2.2);if(vis&&!P.over){P.over='umbrella';mine=true}else if(!vis&&mine){if(P.over=='umbrella')P.over=null;mine=false}
  const rain=st.rain,hit=on&&!roof&&rain>.03;if(hit)sv.soak=cl(sv.soak+dt*rain/(open>.5?260:24));else sv.soak=cl(sv.soak-dt/(A.inside?80:150));
  if(sv.soak>.55&&!sv.told){sv.told=1;A.apply({mood:-4,energy:-3});A.toast(owns()?'You are soaked through. Your umbrella is dry.':'You are soaked through. A shop with toys or household things sells umbrellas.')}else if(sv.soak<.1)sv.told=0;
  if(open>.9&&!roof&&st.wind*14>8.2&&inv<=0&&R()<dt*.045){inv=2.6;A.toast('The wind turns your umbrella inside out. You turn it back and pretend nothing happened.');A.apply({mood:-1});if(R()<.2){setTimeout(()=>{if(!want)return;want=false;const it=A.more.has?.(/umbrella/i);if(it)A.more.lose?.(it);else sv.umb=0;A.toast('One rib is broken. This umbrella has retired.')},3200)}}inv-=dt;wetLook()}

// ---------- the town ----------
function walkers(dt){const c=A.P?.o;if(!c)return;const raining=st.rain>.06||st.rain>.03&&ph=='gust';let n=1;for(const p of A.peds){if(p.dry||p.dead)continue;const near=Math.hypot(p.o.x-c.x,p.o.z-c.z)<70;
    if(raining&&!p.wx&&near&&p.pose!='talk'&&(p.wxT=(p.wxT??R()*3)-dt)<0){if(covered(p.o.x,p.o.z))p.wx={k:'in',t:0};else if(R()<.42)p.wx={k:'umb',o:0,hue:n};else{const j=R(),s=shelter(p.o.x,p.o.z,24,j);p.wx=s?{k:'run',s,t:0}:{k:'umb',o:0}}}
    const w=p.wx;if(!w)continue;
    if(!raining){if((w.t2=(w.t2??1+R()*5)-dt)<0&&!(w.o>0)){p.wx=null;p.wxT=undefined;if(p.over=='umbrella')p.over=null;if(w.k!='umb')p.stop=R()*2;continue}}
    if(w.k=='umb'){w.o=cl((w.o||0)+(raining||w.t2>0?dt*2:-dt*2));if(!p.over)p.over='umbrella';if(w.o<=0&&p.over=='umbrella')p.over=null;continue}
    if(!raining||p.pose=='talk'||p.stop>50)continue;
    if(w.k=='run'){const x=w.s.x-p.o.x,z=w.s.z-p.o.z,d=Math.hypot(x,z);w.t+=dt;if(d<.35||w.t>14&&covered(p.o.x,p.o.z)||w.t>22){w.k=w.t>22?'umb':'in';w.t=0;p.jt=0}else{const v_=Math.min(3.1,d*2.5+.6);p.jt=.12;p.jx=x/d*v_;p.jz=z/d*v_;const a=Math.atan2(x,z)-p.root.rotation.y;p.root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7)}continue}
    // under the roof: stand, look out at the street, wait
    p.stop=Math.max(p.stop||0,1);if(!w.pose){w.pose=pick(['wait','look','phone','look','text']);p.pose=w.pose}else if(p.pose=='idle')p.pose=w.pose;if(w.s){const a=Math.atan2(w.s.nx,w.s.nz)+(w.a??=(R()-.5)*.8)-p.root.rotation.y;p.root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*3)}}}
function drawUmb(){let n=0;if(inv>0&&open>.5){flip.matrixAutoUpdate=false;flip.matrix.copy(inHand(A.P,open,0,1));flip.visible=true}else flip.visible=false;if(open>.02&&!flip.visible){umb.setMatrixAt(0,inHand(A.P,open,0,1));umb.setColorAt(0,HUE[2]);n=1}
  if(!A.inside)for(const p of A.peds){const o=p.wx?.o;if(!(o>.02)||n>=UMB)continue;p.wx.c??=pick(HUE);umb.setColorAt(n,p.wx.c);umb.setMatrixAt(n++,inHand(p,o,n,.7))}umb.count=n;umb.visible=n>0;if(n){umb.instanceMatrix.needsUpdate=true;umb.instanceColor.needsUpdate=true}}
// shops with a five-foot way pull out a canvas before the rain
function canvases(dt,c){const wantC=(st.rain>.04||ph=='gust'||ph=='build'&&st.dim>.55)&&A.hr()>7&&A.hr()<22;pull=cl(pull+(wantC?dt/3.5:st.wet<.5?-dt/5:0));sheets.visible=pull>0;if(!pull){canvAt=null;return}
  if(!canvAt||Math.hypot(c.x-canvAt.x,c.z-canvAt.z)>8){canvAt={x:c.x,z:c.z};canv=[];for(const b of W.nearB(c.x,c.z,46)){if(!b.in||!b.E)continue;for(const e of b.E){if(e.f!=1||e.L<3)continue;const n=Math.max(1,Math.floor(e.L/5.6+.35)),w=e.L/n;for(let i=0;i<n;i++){const u=(i+.5)*w,x=e.x+u*e.nz,z=e.z-u*e.nx,h=Math.abs(Math.sin(x*12.9+z*78.2)*4375.5)%1;if(h<.42)canv.push({x:x+e.nx*.04,z:z+e.nz*.04,y:b.y+2.86,r:Math.atan2(e.nx,e.nz),w:Math.min(w-.7,4.6),h:h/.42})}}}canv.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));canv.length=Math.min(canv.length,CAN);canv.forEach((s,i)=>sheets.setColorAt(i,CLOTH[s.h*49%5|0]));sheets.instanceColor.needsUpdate=true}
  canv.forEach((s,i)=>{const k=sm(0,1,pull*1.5-s.h*.5)*sm(46,38,Math.hypot(s.x-c.x,s.z-c.z)),fl=1+Math.sin(A.tt*(5+s.h*3)+i)*.10*st.wind;mx.compose(v.set(s.x,s.y,s.z),q4.setFromAxisAngle(UP,s.r),sc.set(s.w,.25+.75*k*fl,Math.max(.02,k)));sheets.setMatrixAt(i,mx)});sheets.count=canv.length;sheets.instanceMatrix.needsUpdate=true}
function traffic(){const k=1-.32*sm(.1,.8,st.rain);for(const c of A.traffic?.c||[]){c.cruiseDry??=c.cruise;c.cruise=c.cruiseDry*k}}

// ---------- every frame ----------
function set(dt){const S=A.S,t=S.min+S.day*1440,jump=lastT===null?1e9:Math.abs(t-lastT);lastT=t;tc-=dt;if(tc<0||jump>3||!cur){tc=.1;cur=C.at(S.min,S.day);const p=C.phase(cur);word=C.word(cur,S.min/60);if(p!=ph){const was=ph;ph=p;event(p,was)}}
  const c=cur,k=jump>40||!st.own?1:1-Math.exp(-dt*(jump>3?3:1.5));st.own=1;const to=(n,v_)=>{st[n]+=(v_-st[n])*k};
  const len=Math.hypot(c.F[0],c.F[1])||1,fx=c.F[0]/len,fz=c.F[1]/len,kf=st.roll<.04?1:k*.25;st.fx+=(fx-st.fx)*kf;st.fz+=(fz-st.fz)*kf;
  const dim=cl((.80-c.light)/.62);to('rain',cl(c.rain));to('wet',c.wet);to('wind',cl(c.wind/14));to('roll',c.roll);to('over',sm(.3,1,c.roll));to('light',c.light);to('dim',dim);to('cum',c.cum);to('haze',c.haze);to('mist',c.mistOf);to('band',cl(c.mist*1.05));to('bow',c.bow);to('glow',c.glow);to('dens',c.dens);
  if(c.roll<.01&&!(c.rain>0))st.dens=0; // no curtain at all: the graphics chip skips it
  st.far=jump>40?c.far:st.far+(c.far-st.far)*k;st.wx=-st.fx;st.wz=-st.fz;st.rainTo=st.rain;to('drip',c.rain>.03?cl(.3+c.rain*1.2):.42*sm(.35,.72,c.wet));const sun=Math.max(0,Math.sin((S.min/60-6.95)/12.15*Math.PI));to('steam',sm(.12,.4,c.wet)*(1-sm(.02,.14,c.rain))*sm(.15,.6,sun)*sm(.45,.9,c.light))}
const FIRST={build:'It gets dark over the hills. Rain is on its way.',gust:'Cold wind from the hills: a few big drops, then a lot of small ones.',haze:'The hills have gone and the air smells of smoke. Haze.'};
function event(p,was){const w={build:'build',gust:'gust',rain:'rain',drizzle:'rain',wall:'wall',after:'end'}[p];if(w&&!(w=='rain'&&was=='wall'))A.more.each('weather',w,{});else if(was=='after')A.more.each('weather','dry',{});if(FIRST[p]&&!sv['f_'+p]&&A.mode=='play'){sv['f_'+p]=1;A.toast(FIRST[p])}if(p=='wall'&&!sv.post){sv.post=1;A.more.MORE.phone?.post?.({kind:'rain'})}if(p=='after')sv.post=0}
const now=()=>{const c=cur||C.at(A.S.min,A.S.day);return pack(c)},pack=c=>({n:C.word(c,c.min/60),t:Math.round(c.t),rain:cl(c.rain),wet:c.wet,wind:c.wind,light:c.light,storm:c.roll,thunder:cl(c.bolt/4),haze:c.haze,api:c.api,mist:c.mist,month:c.month,season:c.season,phase:C.phase(c)});
const hour=h=>`${h%12||12} ${h<12?'am':'pm'}`;

export default{name:'weather',
  init(a){A=a;W=a.W;H=(x,z)=>(W.groundY||a.H)(x,z);st=a.sky.st;sv=a.S.more.weather??={};sv.s??=R()*1e9|0;sv.soak??=0;C=this.clim=climate(sv.s);build();a.sky.puffs(!W.quality);
    setTimeout(()=>{if(a.inside)return;a.sky.prepareRain(a.post);for(const o of[umb,sheets])a.post.prepare?.(o)},7000);
    for(const k of['toys','hardware','grocery','clothes'])if(a.WARES?.[k]&&!a.WARES[k].some(x=>/umbrella/i.test(x[0])))a.WARES[k].push(['Folding umbrella',12,0,0,3,'','Opens with a bang. The man says it also closes.','varies',2,{social:0}])},
  tick(dt){if(!C)return;set(dt);
    if(cur.bolt>.05&&(flashT-=dt*cur.bolt/60*1.0)<0){flashT=.35-Math.log(1-R()*.9)*.75;lightning()}for(let i=booms.length;i--;)if(A.tt>booms[i][0]){const[[,d]]=booms.splice(i,1);boom(d)}
    player(dt);if(!A.inside){walkers(dt);const c=A.car||A.P.o;canvases(dt,c);if(st.drip>.01&&(evT-=dt)<0&&(!evAt||Math.hypot(c.x-evAt.x,c.z-evAt.z)>5)){evT=.4;evAt={x:c.x,z:c.z};eaves(c)}}drawUmb();
    // no drop falls through the umbrella or into the car
    const p=A.car||A.P.o;st.cr=A.car?1.15:open>.5?.52:0;st.cx=p.x;st.cz=p.z;st.cy=H(p.x,p.z)+(A.car?1.5:1.95);
    if((slow-=dt)<0){slow=1;traffic()}},
  near(o){if(A.busy||!out())return null;const wet=st.rain>.05||ph=='gust';if(owns()&&wet&&!want&&!roof)return[A.touch?'E':'U','Open the umbrella',()=>openUmbrella(true)];if(want&&!wet&&!roof)return[A.touch?'E':'U','Close the umbrella',()=>openUmbrella(false)];if(roof&&st.rain>.1&&C.left(A.S.min,A.S.day)>3)return[A.touch?'E':'U','Wait here until the rain stops',waitOut];return null},
  key(c){if(c!='KeyU'||!out())return false;const r=this.near(A.P.o);if(r)r[2]();else if(owns())openUmbrella(!want);else A.toast('You have no umbrella. Shops for household things and toys sell them.');return true},
  bought(it){if(/umbrella/i.test(it?.n||'')&&!it.wx){it.wx=1;sv.umb=1;A.toast(A.touch?'An umbrella. When it rains, the hand button opens it.':'An umbrella. Press U to open it.')}},
  phone(){if(A.more.MORE.phone?.app||A.more.MORE.phone?.open)return'';const L=[];for(const f of this.forecast())if(L.at(-1)?.n==f.n){L.at(-1).b=f.h}else L.push({...f,b:f.h});return`<div class="list"><div><b>Weather</b><span>${now().n}, ${now().t}°</span><p>${L.slice(0,6).map(f=>`${f.b==f.h?hour(f.h):hour(f.h)+' to '+hour(f.b)}: ${f.n.toLowerCase()}`).join('. ')}. The forecast is right three days out of four.</p></div></div>`},
  now,at:(m,d=A.S.day)=>pack(C.at(m,d)),word:()=>word,next(){const n=C.next(A.S.min,A.S.day);return n&&{in:n.in,len:n.len,heavy:n.heavy}},left:()=>C.left(A.S.min,A.S.day),forecast:n=>C.forecast(A.S.min,A.S.day,n),covered:(x,z)=>covered(x,z),shelter:(x,z,r)=>shelter(x,z,r),soaked:()=>sv?.soak||0,umbrella:()=>want&&open>.5,openUmbrella};
