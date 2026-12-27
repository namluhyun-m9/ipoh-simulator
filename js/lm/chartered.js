// Chartered Bank building, Ipoh (1924), modelled after a street photo: arcaded five-foot way, long sign band, tall upper order with loggia,
// notched street corner, deep eaves, hipped roof. +z = Jalan Dato Maharajalela, -x = side street, +x = party wall.
import {Kit,mat,night,T} from './kit.js';import {lime,pane as glass,weeds} from './old.js';import {color,texture,min,step} from 'three/tsl';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const W=12,D=18,N=.9,Z0=.15,S=4.3,Q=6.6,A=11.5,V=12.65,O=1.25,I=3.2; // half width, half depth, corner notch, floor, sign, sill of upper order, architrave, eaves, overhang, arcade depth
const FX=[-8.9,-4.4,0,4.4,8.9],SX=[10.3,6.15,2.05,-2.05,-6.15,-10.3],WX=[-10.8,-7.7,-4.6,-1.55,1.55,4.6,7.7,10.8],CF=.45,CS=.45; // bay centres along the front and the side; frames are shifted by the notch
const FL=2*W-N,SL=2*D-N;
export const info={id:'chartered',name:'Chartered Bank Building',cat:'bank',x:404.3,z:-1.9,ry:-.2828,hide:8,clear:20,label:17,
  solid:[[I/2,-I/2,24-I,36-I],[-10.6,16.6,1.9,2.6],...[-6.65,-2.2,2.2,6.65].map(x=>[x+CF,17.5,1.7,1.1]),[11.6,17.5,1,1.1],...[-4.4,0,4.4].map(x=>[x+CF,17.7,2.8,.3]),...[12.8,8.2,4.1,0,-4.1,-8.2,-12.8].map(x=>[-11.5,x-CS,1.1,1.1]),[-11.5,-17.3,1.1,1.4]],enter:[-8.45,19.8]};
let hallM,paneM;
const hall=()=>{if(!hallM){hallM=new T.MeshStandardNodeMaterial({color:0xe6e2d6,roughness:.9});hallM.emissiveNode=color(0xffb870).mul(night.mul(.42).add(.035))}return hallM};
const pane=()=>paneM??=new T.MeshStandardMaterial({color:0x6d8480,roughness:.05,metalness:.1,transparent:true,opacity:.42,depthWrite:false});
// deep shade in the five-foot way, the open loggia and the second-floor openings of the side street
const DIM=['ch',({x,y,z})=>{const e=min(x.add(W),z.negate().add(D)).toVar(),h=y.div(4.9).clamp(0,1);return e.sub(.8).div(2.2).clamp(0,1).mul(h.mul(.35).add(.68)).mul(step(y,4.94)).mul(.62).max(z.negate().add(D).sub(.9).div(1.9).clamp(0,1).mul(step(-6.1,x)).mul(step(x,6.95)).mul(step(Q-.1,y)).mul(step(y,A+.02)).mul(step(12,z)).mul(.5)).oneMinus()}];
const C=()=>({w:lime(0xf1efe8,{age:.3,ledges:[A-.05,V-.2],dim:DIM}),t:lime(0xf7f6f1,{age:.4,ledges:[Q-.24,A-.05,V-.02],dim:DIM}),e:lime(0xebe9e2,{age:.32,ledges:[S-.02,Q-.3],foot:1,dim:DIM}),o:lime(0xe6e2d6,{age:.68,ledges:[4.95,Q+2.6,V-.05],foot:1.4}),s:mat.stone(0x9c978b),g:glass({tone:0xd3c9b2,share:.42,cell:1.5,storey:3,base:Q+.1,glow:.45}),p:pane(),r:mat.tile(0x54443a),i:mat.flat(0x2a2c2c,.8),d:mat.wood(0x4a2f1e),f:mat.flat(0xeeebe2,.7),c:mat.flat(0x55585a,.6,.4),l:mat.lamp(),h:hall()});
// long band in plain green and blue, as in the photos of 2020, with small plain lettering at one end
const lit={},band=(key,...a)=>{if(!lit[key]){const t=art(key,...a).map,q=lit[key]=new T.MeshStandardNodeMaterial({map:t,roughness:.45});q.emissiveNode=texture(t).mul(night).mul(.55)}return lit[key]};
const art=(key,w,parts,tx,al)=>mat.picture($c(["ch-band-",0],key),2048,104,(c,a,b)=>{for(const[p,q,f]of parts){c.fillStyle=f;c.fillRect(p*a,0,(q-p)*a+1,b)}c.fillStyle='rgba(0,0,0,.10)';for(let i=1;i<w/1.9;i++)c.fillRect(i*1.9/w*a,0,2,b);c.fillStyle='#f4f6f4';c.font='600 46px Arial,sans-serif';c.textAlign=al;c.textBaseline='middle';c.fillText('Chartered Bank',tx*a,b*.55)},{rough:.45});
const unit=fn=>{const q=new Kit();fn(q);const l=[...q.b].map(([m,g])=>[m,mergeGeometries(g)]);return(k,x=0,y=0,z=0,ry=0)=>{for(const[m,g]of l)k.add(m,g,x,y,z,ry)}};
function bar(k,m,a,b,r=.02,n=6){const P=new T.Vector3(...a),d=new T.Vector3(...b).sub(P),g=new T.CylinderGeometry(r,r,d.length(),n).toNonIndexed();g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));return k.add(m,g,P.x+d.x/2,P.y+d.y/2,P.z+d.z/2)}
// slab over the whole notched plan, pushed out by e on the streets, b at the back, r on the party side
function plan(k,m,e,y,h,b=e,r=Math.min(e,.12)){const s=new T.Shape([[W+r,-D-e],[W+r,D+b],[-W-e,D+b],[-W-e,N-D-e],[N-W-e,N-D-e],[N-W-e,-D-e]].map(p=>new T.Vector2(...p)));return k.add(m,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0)}
// horizontal grooved courses between openings
function courses(k,m,len,holes,y0,top){for(let y=y0;y<top-.1;y+=.42){let a=-len/2;const run=(a,b)=>{if(b-a>.12)k.box(m.e,(a+b)/2,y,.0,b-a,Math.min(.37,top-y),.12)};
  for(const o of holes){const s=o.y+o.h-o.w/2,R=o.w/2+.02,Y=y-.03,q=o.arch?(Y<s?R:Math.sqrt(Math.max(0,R*R-(Y-s)**2))):y+.1<o.y+o.h?R:0;if(q){run(a,o.x-q);a=o.x+q}}run(a,len/2)}}
function pier(k,m,x,w){k.box(m.e,x,0,-.45,w+.16,.2,1.14).box(m.e,x,.2,-.45,w+.12,.9,1.1).box(m.e,x,1.1,-.45,w+.2,.09,1.18)}
function pilaster(k,m,w=.85){const b=(y,ww,h,d)=>k.box(m.t,0,y,.02,ww,h,d);b(Q,w+.22,.16,.5);b(Q+.16,w+.12,.14,.4);b(Q+.3,w,A-Q-.85,.3);b(A-.62,w+.08,.06,.36);b(A-.56,w,.26,.3);b(A-.3,w+.12,.1,.4);b(A-.2,w+.24,.2,.52)}
function column(k,m){const h=A-Q,r=.31;k.box(m.t,0,0,0,.84,.16,.84).lathe(m.t,0,.16,0,[[.39,0],[.41,.05],[.38,.11],[.33,.13],[r,.2],[r*1.01,h*.35],[r*.86,h-.62],[r*.98,h-.6],[r*.98,h-.55],[r*.86,h-.53],[r*.86,h-.42],[r*1.12,h-.33]],24).box(m.t,0,h-.18,0,.82,.18,.82)}
// tall french window under a hood on scrolled brackets
function hooded(k,m){const y=Q+.08;k.box(m.g,0,y+.8,-.2,1.3,2.1,.04).box(m.f,0,y,-.14,1.3,.8,.1);for(const s of[-1,1])k.box(m.t,s*.33,y+.14,-.07,.5,.5,.04).box(m.f,s*.65,y,-.12,.08,2.9,.16).box(m.f,s*.33,y+.8,-.15,.045,1.45,.06);
  k.box(m.f,0,y,-.12,.11,2.25,.16);for(const q of[.8,1.28,1.76,2.24])k.box(m.f,0,y+q,-.14,1.3,q>2?.1:.05,.1);k.box(m.f,0,y+2.86,-.12,1.36,.08,.16);
  for(let i=-3;i<=3;i++)for(const s of[-1,1])k.add(m.f,new T.BoxGeometry(.025,.72,.03),i*.19,y+2.58,-.16,0,0,s*.5);
  for(const s of[-1,1]){k.box(m.t,s*.86,y-.08,.03,.3,3.1,.16).box(m.t,s*1.06,y-.08,.02,.14,2.95,.1).box(m.t,s*.9,y-.08,.04,.42,.5,.2);const c=new T.Shape([[0,0],[.1,.02],[.16,.18],[.14,.4],[.3,.62],[.62,.78],[.74,.98],[0,.98]].map(p=>new T.Vector2(...p)));k.add(m.t,new T.ExtrudeGeometry(c,{depth:.2,bevelEnabled:false}),s*1.0+.1,y+2.55,.02,-Math.PI/2);k.add(m.t,new T.CylinderGeometry(.13,.13,.26,12),s,y+3.32,.55,0,0,Math.PI/2).add(m.t,new T.CylinderGeometry(.09,.09,.24,10),s,y+2.68,.1,0,0,Math.PI/2)}
  k.box(m.t,0,y+3.53,.4,2.6,.12,.86).box(m.t,0,y+3.65,.44,2.8,.1,.98).box(m.t,0,y+3.75,.48,2.95,.12,1.1).box(m.s,0,y+3.87,.44,2.8,.04,.98)}
// carved air vent in the frieze: slanted slots, or a square lattice
const slots=unitOf=>unitOf(k=>{const m=C();for(let i=0;i<4;i++)k.add(m.i,new T.BoxGeometry(.1,.46,.04),-.33+i*.22,0,0,0,0,-.42)});
const lattice=()=>unit(k=>{const m=C();k.box(m.i,0,-.2,-.01,1,.4,.04);for(let i=0;i<=6;i++)k.box(m.t,-.5+i/6,-.2,.02,.05,.4,.04);for(let i=0;i<=2;i++)k.box(m.t,0,-.22+i*.2,.02,1.05,.05,.04)});

export function build(){const k=new Kit(),m=C();
  const pil=unit(k=>pilaster(k,m)),hood=unit(k=>hooded(k,m)),col=unit(k=>column(k,m)),ac=unit(k=>k.aircon(0,0,0)),sl=slots(unit),la=lattice(),
    vent=unit(k=>{k.box(m.f,0,0,.03,.6,.42,.05).box(m.i,0,.05,.05,.5,.32,.03);for(let i=0;i<4;i++)k.add(m.f,new T.BoxGeometry(.5,.03,.05),0,.09+i*.08,.07,0,.5)}),
    lampU=unit(k=>k.cyl(m.f,0,-.05,0,.2,.05,.2,14).add(m.l,new T.SphereGeometry(.17,12,6,0,6.284,Math.PI/2,Math.PI/2),0,-.05,0)),
    shop=unit(k=>{k.box(m.p,0,.9,-.14,2,2.5,.02);for(const x of[-1,-.34,.34,1])k.box(m.f,x,.9,-.12,.07,2.5,.1);for(const y of[.9,2.65,3.35])k.box(m.f,0,y,-.12,2.06,.07,.1);k.box(m.t,0,.78,.05,2.3,.12,.3).box(m.t,0,3.42,.03,2.3,.16,.14);for(let i=0;i<13;i++)k.box(m.i,-.93+i*.155,.95,-.04,.02,2.4,.02);for(const y of[1.3,2.1,2.9])k.box(m.i,0,y,-.04,1.96,.03,.025)}),
    win=unit(k=>{k.window(0,Q+.1,-.08,1.15,2.15,{frame:m.f,glass:m.g,bars:2});for(const q of[.55,1.0])k.box(m.f,0,Q+.1+q,-.18,1.15,.04,.06);for(const s of[-1,1])k.box(m.t,s*.68,Q-.02,.03,.18,2.4,.12);k.box(m.t,0,Q+2.28,.05,1.7,.14,.2)});
  // floors and solid bands that run round the notched corner
  plan(k,m.s,.35,0,Z0-.02,0);plan(k,m.w,0,4.95,Q-4.95-.02);for(let y=5.5;y<6.2;y+=.42)plan(k,m.e,.05,y,.37,0,.02);
  plan(k,m.t,.1,Q-.26,.08,.05);plan(k,m.t,.16,Q-.18,.16,.05);
  plan(k,m.t,.06,A,.2);plan(k,m.t,.1,A+.2,.14);plan(k,m.t,.16,A+.34,.07);plan(k,m.w,.03,A+.41,.6,.03,.03);plan(k,m.t,.14,V-.16,.16);
  plan(k,m.t,O-.1,V,.14,.7,.12);plan(k,m.t,O,V+.14,.12,.8,.14);plan(k,m.f,O+.12,V+.26,.2,.9,.16);plan(k,m.r,O+.18,V+.47,.15,.93,.17); // soffit, fascia, gutter
  k.at(CF,0,D,0,k=>{ // main front
    const H=FX.map(x=>({x,y:0,w:2.7,h:4.12,arch:1}));k.wall(m.e,0,0,-.04,FL,4.96,H,.86);courses(k,m,FL,H,1.2,4.95);
    for(const x of[-6.65,-2.2,2.2,6.65])pier(k,m,x,1.75);pier(k,m,-10.9,1.3);pier(k,m,10.9,1.3);
    for(const x of FX){k.add(m.e,new T.TorusGeometry(1.38,.06,5,20,Math.PI),x,2.77,.03);lampU(k,x,4.9,-2)}
    for(const x of[-4.4,0,4.4]){k.box(m.e,x,0,-.35,2.7,.62,.3).box(m.t,x,.62,-.35,2.74,.08,.4).rail(m.i,x,.7,-.35,2.7,.45,0,.15);for(const q of x?[-.8,.1,.9]:[-.9,.9])k.pot(x+q,Z0,-.95,.95,0x7d4a34)}
    k.wall(m.w,0,Q-.03,0,FL,A-Q+.05,[{x:0,y:.03,w:12.7,h:A-Q-.01},...[-8.9,8.9].map(x=>({x,y:.1,w:1.3,h:2.95}))],N);
    for(const s of[-1,1]){hood(k,s*8.9);pil(k,s*11.05);pil(k,s*6.78);la(k,s*8.9,A+.7,.05);k.box(m.t,s*6.1,Q,-.45,.5,A-Q,.8)}
    // loggia: tall plain wall behind paired columns
    k.wall(m.w,0,Q-.03,-2.9,12.9,A-Q+.05,[-4.23,0,4.23].map(x=>({x,y:.08,w:1.5,h:2.8})),.3).box(m.t,0,A-.02,-1.6,12.9,.06,2.9);for(const s of[-1,1])k.box(m.w,s*6.42,Q,-1.7,.16,A-Q,2.6);
    for(const x of[-4.23,0,4.23]){k.window(x,Q+.05,-2.9,1.5,2.8,{frame:m.f,glass:m.g,bars:4});k.box(m.f,x,Q+.05,-3.02,1.44,.75,.06);for(const q of[1.25,2.25])k.box(m.f,x,Q+q,-3,1.5,.05,.06);k.box(m.t,x,Q+2.87,-2.86,1.9,.14,.18);sl(k,x,A+.7,.05);lampU(k,x,A-.02,-1.5);vent(k,x,Q+3.7,-2.9)}
    for(const s of[-1,1])for(const e of[-.44,.44])col(k,s*2.12+e,Q,-.46);
    k.box(m.t,0,Q-.02,-.45,12.7,.1,.86);for(const x of[-5.5,-1.1,1.15,5.4])ac(k,x,Q+.12,-1.3);for(const x of[-2.95,3.1])k.pot(x,Q+.06,-1,.7,0x7d4a34);bar(k,m.f,[-5.9,Q+.3,-2.86],[-5.9,A-.1,-2.86],.03);
    k.box(m.c,0,S,.17,FL-.1,1.18,.32).add(band('f',FL-.1,[[0,.32,'#4a9a3e'],[.32,.48,'#2f7fae'],[.48,1,'#1f5f95']],.985,'right'),new T.PlaneGeometry(FL-.18,1.1),0,S+.59,.335);
    k.sign('ATM',-6.65,2.2,.1,.7,.3,{bg:'#4a3a2c',fg:'#f4f6f4',frame:0x55585a});vent(k,2.2,3.3,.06);k.box(m.f,6.65,2.1,.1,.5,.7,.03);for(let i=0;i<6;i++)k.box(m.c,6.65,2.2+i*.09,.118,.36-i%3*.06,.018,.006);
    k.downpipe(11.3,.2,.16,S-.2,0xe2d6c0);k.downpipe(11.36,Q,.16,V-Q,0xf1eee4)});
  k.at(-W,0,-CS,-Math.PI/2,k=>{ // side street; +x is towards the corner
    const H=[...SX.map(x=>({x,y:0,w:3.05,h:4.28})),{x:14.85,y:0,w:2.5,h:4.12,arch:1},{x:-14.85,y:0,w:2.5,h:4.12,arch:1}].sort((a,b)=>a.x-b.x);k.wall(m.e,0,0,-.04,SL,4.96,H,.86);courses(k,m,SL,H,1.2,4.95);
    for(const x of[-8.2,-4.1,0,4.1,8.2])pier(k,m,x,1.05);for(const s of[-1,1]){pier(k,m,s*12.7,1.75);pier(k,m,s*16.83,1.45);k.add(m.e,new T.TorusGeometry(1.28,.06,5,20,Math.PI),s*14.85,2.87,.03)}
    SX.forEach((x,i)=>{k.box(m.e,x,0,-.35,3.05,.62,.3).box(m.t,x,.62,-.35,3.08,.08,.4).rail(m.i,x,.7,-.35,3.05,.45,0,.15);for(const q of i<2?[-1.1,-.4,.3,1]:[i%2?-.9:.8])k.pot(x+q,Z0,-1,i<2?1.5:1,0x7d4a34);lampU(k,x,4.9,-2)});
    // first floor windows, long balcony above them, shaded second floor openings
    k.wall(m.w,0,Q-.03,0,SL,A-Q+.05,[...[-14.85,14.85].map(x=>({x,y:.1,w:1.3,h:2.95})),...WX.flatMap(x=>[{x,y:.13,w:1.15,h:2.15},{x,y:2.8,w:2.1,h:2.0}])],.5);
    WX.forEach((x,i)=>{win(k,x);k.box(m.g,x,Q+2.8,-.42,2.1,1.95,.04);for(const q of[-1.03,-.35,.35,1.03])k.box(m.f,x+q,Q+2.8,-.38,.07,1.95,.08);k.box(m.f,x,Q+4.1,-.38,2.1,.06,.08);if(i%3!=1){ac(k,x+(i%2?.95:-.2),Q-.62-i%2*.05,.04);bar(k,m.f,[x+.75,Q-.4,.08],[x+.75,Q+2.4,.08],.02)}if(i%3==0)k.box(m.h,x,Q+1.5,-.235,1.05,.7,.012)});
    k.box(m.t,0,9.1,.55,24.6,.16,1.14).box(m.t,0,9.26,1.02,24.5,1.22,.14).box(m.t,0,10.48,1.02,24.66,.12,.26).box(m.t,0,9.2,1.08,24.62,.14,.16);for(const s of[-1,1])k.box(m.t,s*12.2,9.26,.52,.14,1.22,1).box(m.t,s*12.2,10.48,.52,.26,.12,1.1);for(let i=0;i<9;i++)k.box(m.t,-12+i*3,8.82,.35,.2,.3,.7);
    for(const s of[-1,1]){hood(k,s*14.85);pil(k,s*17);pil(k,s*12.72);la(k,s*14.85,A+.7,.05);ac(k,s*14.85,Q-.62,.06)}for(const x of WX)sl(k,x,A+.7,.05);
    k.box(m.c,0,S,.17,SL-.1,1.18,.32).add(band('s',SL-.1,[[0,.14,'#4a9a3e'],[.14,.965,'#1f5f95'],[.965,1,'#d9dedb']],.95,'right'),new T.PlaneGeometry(SL-.18,1.1),0,S+.59,.335);
    for(const x of[-12.72,4.1]){k.downpipe(x+.3,.2,.2,S-.2,0xe2d6c0);k.downpipe(x+(x<0?-.75:.5),Q,.16,2.3,0xf1eee4)}});
  k.box(m.e,N-W-.08,0,D-N-.08,.1,4.95,.1); // notch
  // five-foot way: inner walls, windows, glazed entrance, ceiling
  plan(k,m.h,-.06,4.9,.06);
  k.at(I/2,0,D-I,0,k=>{const X=[-5.55,-1.15,3.25,7.75];k.wall(m.w,0,0,0,24-I,4.92,X.map(x=>x<-5?{x,y:Z0,w:2.6,h:3.2}:{x,y:.9,w:2,h:2.5}),.3);for(const x of X)if(x>-5)shop(k,x);
    k.box(m.p,-5.55,Z0,-.14,2.6,3.2,.02);for(const q of[-1.3,-.65,0,.65,1.3])k.box(m.c,-5.55+q,Z0,-.12,.06,3.2,.1);for(const y of[Z0,2.45,3.3])k.box(m.c,-5.55,y,-.12,2.6,.07,.1);for(const s of[-1,1])k.box(m.c,-5.55+s*.12,1.1,-.04,.03,.7,.04);k.box(m.i,-5.55,Z0,.8,2,.02,1.1).box(m.e,0,Z0,.03,24-I,.5,.1);
    k.box(m.f,-3.35,1.4,.06,.75,1.05,.05).box(m.c,-3.35,1.5,.09,.6,.8,.01)});
  k.at(I-W,0,-I/2,-Math.PI/2,k=>{const X=SX.map(x=>x+I/2-CS);k.wall(m.w,0,0,0,36-I,4.92,X.map(x=>({x,y:.9,w:2,h:2.5})),.3);for(const x of X)shop(k,x);k.box(m.e,0,Z0,.03,36-I,.5,.1)});
  k.at(0,0,-D,Math.PI,k=>{ // back lane (no photo: plain service side)
    const X=[-9,-4.5,0,4.5,9],g={frame:m.f,glass:m.g,bars:3};k.wall(m.o,0,0,0,23.98,V,X.flatMap(x=>[{x,y:x==4.5?.15:1.6,w:x==4.5?1.6:1.4,h:x==4.5?2.6:1.9},{x,y:6.3,w:1.4,h:1.9},{x,y:9.7,w:1.4,h:1.5}]),.4);
    const lo=unit(k=>{k.window(0,1.6,-.08,1.4,1.9,g);for(let j=0;j<9;j++)k.box(m.i,-.64+j*.16,1.6,.03,.02,1.9,.02);k.box(m.i,0,2.2,.03,1.4,.03,.03).box(m.i,0,2.9,.03,1.4,.03,.03)}),up=unit(k=>k.window(0,6.3,-.08,1.4,1.9,g).window(0,9.7,-.08,1.4,1.5,g).box(m.t,0,8.25,.18,1.9,.1,.5).box(m.t,0,11.25,.18,1.9,.1,.5));
    X.forEach((x,i)=>{if(x==4.5){k.box(m.d,x,.15,-.22,1.6,2.6,.08);for(let j=0;j<11;j++)k.box(m.c,x-.75+j*.15,.2,-.08,.02,2.5,.02);k.box(m.c,x,1.3,-.08,1.6,.05,.03).box(m.s,x,0,.3,2,.15,.6).box(m.w,x,2.95,.45,2.4,.12,.9)}else lo(k,x);up(k,x);if(x<9){ac(k,x+1.6,6.2,.02);bar(k,m.f,[x+1.25,6.3,.08],[x+1.25,.5,.08],.022)}vent(k,x,4.1)});
    for(const x of[-11.3,-2.3,11.3])k.downpipe(x,.3,.14,V-.3,0xe2dfd4);k.box(m.c,2.3,1.2,.14,.7,1,.24).box(m.c,1.4,1.4,.1,.4,.55,.16);bar(k,m.c,[2.3,2.2,.12],[2.3,4.6,.12],.03);k.wire([-12,4.75,.25],[12,4.65,.25],.12);for(const x of[6.6,7.35])k.box(m.i,x,.12,.62,.6,.95,.65)});
  k.at(W,0,0,Math.PI/2,k=>{ // party wall towards the lower shophouses
    k.box(m.o,0,0,-.2,35.96,V,.4);for(const y of[4.95,Q+2.6])k.box(m.w,0,y,.03,35.9,.26,.2).box(m.t,0,y+.26,.05,35.9,.06,.28);for(let i=0;i<9;i++){const x=-17.5+i*4.375;k.box(m.w,x,.1,.02,.7,V-.2,.18);if(i<8)for(const y of[3.7,7.9,11.2])vent(k,x+2.19,y,.02)}
    for(const x of[-12,1.2,12.4])k.downpipe(x,.3,.16,V-.4,0xe2dfd4);for(const x of[-6.2,6.9])ac(k,x,7,.04)});
  // banking hall behind the arcade windows
  const q=(x,y,z,w,h,d)=>k.box(m.h,x,y,z,w,h,d),cx=1.5;k.box(m.s,cx,Z0-.02,-1.6,20.4,.05,32);q(cx,4.7,-1.6,20.4,.08,32);q(11.5,Z0,-1.6,.06,4.6,32);q(cx,Z0,-4,20.2,4.6,.2);q(cx,Z0,-17.4,20.2,4.6,.05);k.box(m.d,-4,Z0,-3.86,1.3,2.4,.08).box(m.d,3,Z0,-3.86,1.3,2.4,.08);
  for(const x of[-3,5])for(const z of[1,8]){q(x,Z0,z,.6,4.6,.6);k.box(m.d,x,Z0,z,.68,1,.68)}k.box(m.d,7.4,Z0,5,.7,1.1,14);for(const z of[3,6])k.box(m.c,-1,Z0+.4,z,.6,.08,2.2).box(m.c,-1.3,Z0+.48,z,.08,.45,2.2);for(const x of[-5,1.5,8])for(const z of[-14,-8,0,5,10])lampU(k,x,4.68,z);
  // eaves blocks, following the notch
  for(let i=0;i<20;i++)k.box(m.t,-10.6+i*1.17,V-.12,D+.62,.34,.13,.7);for(let i=0;i<30;i++)k.box(m.t,-W-.62,V-.12,16.6-i*1.17,.7,.13,.34);
  roof(k,m);for(const a of[-.55,-.2,.2])k.pot(N-W-O+.1+a*.5,V+.12,D-N+O-.3-a,.55,0x7d4a34); // weeds rooted in the gutter at the corner
  k.box(m.i,0,.1,D+.62,23,.01,.2).box(m.i,-W-.62,.1,0,.2,.01,35);
  for(const[x,y,z,n]of[[-11.2,Q+.06,17.3,1],[6.9,Q+.02,18.3,2],[-12.25,9.42,12.9,3],[-12.2,A+.43,-9,5],[11.4,V+.5,19.4,4]])weeds(k,x,y,z,1.3,n);
  const o=k.done();for(const c of o.children)if(c.material==m.p){c.castShadow=false;c.renderOrder=1}return o}

// hipped roof with the street corner cut out to match the notch
function roof(k,m,caps=1){const y=V+.62,e=O+.2,b=.95,r=.18,t=.56,x0=-W-e,x1=W+r,z0=-D-b,z1=D+e,R=(x1-x0)/2,xm=(x0+x1)/2,Y=y+R*t,za=z1-R,zb=z0+R,nx=x0+N,nz=z1-N,h=y+N*t,F=[xm,Y,za],K=[xm,Y,zb],Hh=[nx,h,nz],a=[nx,y,z1],c=[x0,y,nz],
  tri=[a,[x1,y,z1],F, a,F,Hh, c,Hh,F, c,F,K, c,K,[x0,y,z0], [x0,y,z0],K,[x1,y,z0], [x1,y,z1],[x1,y,z0],K, [x1,y,z1],K,F],mk=l=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.flat(),3));g.computeVertexNormals();return g};
  k.add(m.r,mk(tri)).add(m.t,mk([a,Hh,[nx,y,nz],c,[nx,y,nz],Hh]));if(!caps)return;
  bar(k,m.r,F,K,.13,8);for(const[p,q]of[[Hh,F],[[x1,y,z1],F],[[x0,y,z0],K],[[x1,y,z0],K]])bar(k,m.r,p,q,.11,8)}

export function far(){const k=new Kit(),m=C();plan(k,m.w,0,4.95,V-4.95);k.box(m.e,I/2,0,-I/2,24-I,4.95,36-I);plan(k,m.t,.12,Q-.2,.2);plan(k,m.t,O,V,.42,.8,.14);roof(k,m,0);
  for(const x of[-10.9,-6.65,-2.2,2.2,6.65,10.9])k.box(m.e,x+CF,0,D-.45,1.7,4.95,.86);for(const x of[-16.8,-12.7,-8.2,-4.1,0,4.1,8.2,12.7,16.6])k.box(m.e,-W+.45,0,x-CS,.86,4.95,1.2);
  k.box(m.c,CF,S,D+.17,FL,1.18,.32).box(m.c,-W-.17,S,-CS,.32,1.18,SL);k.add(band('f',FL-.1,[[0,.32,'#4a9a3e'],[.32,.48,'#2f7fae'],[.48,1,'#1f5f95']],.985,'right'),new T.PlaneGeometry(FL-.1,1.1),CF,S+.59,D+.34).add(band('s',SL-.1,[[0,.14,'#4a9a3e'],[.14,.965,'#1f5f95'],[.965,1,'#d9dedb']],.95,'right'),new T.PlaneGeometry(SL-.1,1.1),-W-.34,S+.59,-CS,-Math.PI/2);
  const q=(x,y,z,w,h,ry=0)=>k.add(m.g,new T.PlaneGeometry(w,h),x,y+h/2,z,ry);k.add(mat.flat(0x9c8a6c),new T.PlaneGeometry(12.7,A-Q),CF,(A+Q)/2,D+.02);for(const x of[-4.23,0,4.23])q(x+CF,Q+.1,D+.04,1.4,2.7);for(const x of[-6.6,-2.12,2.12,6.6])k.box(m.t,x+CF,Q,D+.1,x*x<9?1.3:.85,A-Q,.2);for(const x of[-8.9,8.9])q(x+CF,Q+.8,D+.03,1.3,2.1);
  k.box(m.t,-W-.5,9.1,-CS,1,1.45,24.6);for(const x of WX)q(-W-.03,Q+.1,x-CS,1.15,2.1,-Math.PI/2);for(const x of[-14.85,14.85])q(-W-.03,Q+.8,x-CS,1.3,2.1,-Math.PI/2);return k.done(false)}
