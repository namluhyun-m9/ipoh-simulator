// Stadium Indera Mulia, the city council's indoor stadium. Local x = long side, +z = car park side (Jalan Ghazali Jawi).
import {Kit,mat,night,T} from './kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {positionLocal as P,color,texture,uv,step,smoothstep,float,vec3,floor,mix,mx_noise_float,mx_fractal_noise_float} from 'three/tsl';
const X=[...Array(15)].map((_,i)=>-42+i*6),BAY=[...Array(14)].map((_,i)=>-39+i*6),C=25.4,EV=12.5,RISE=4.6,R=(C*C+RISE*RISE)/2/RISE;
export const info={id:'indera',name:'Stadium Indera Mulia',cat:'stadium',x:3185,z:-1432.5,ry:3.1203,hide:20,clear:46,label:22,
  solid:[[0,0,78.6,39.4],[-40.8,0,2.6,30],[40.8,0,2.6,30],...X.flatMap(x=>[[x,22.7,.7,1.4],[x,-22.7,.7,1.4]]),...[-11.4,-3.8,3.8,11.4].map(x=>[x,30.2,.8,.8]),[-28,28.6,18,1.6],[28,28.6,18,1.6],[-26,-26.6,11,2.6],[26,-26.6,11,2.6]],enter:[0,27]};
const arc=z=>EV-(R-RISE)+Math.sqrt(R*R-z*z);
// ---- materials: kit ones, plus a few of our own kept once
const O={},own=(k,f)=>O[k]??=f(),warm=color(0xffb870);
const W=()=>mat.plaster(0xdfdcd1,.32),G=()=>mat.stone(0xa8a79f),B=()=>mat.flat(0x2a5689,.5,.2),D=()=>mat.flat(0x343a40,.55,.3),S=()=>mat.stone(0xb4aea2),ST=()=>mat.steel(),L=()=>mat.lamp(0xfff0d2),YE=()=>mat.flat(0xd8a81e,.6),RE=()=>mat.flat(0xb3261e,.5);
// plaster washed by lamps after dark: frames from below, walkway from its ceiling
const FR=()=>own('fr',()=>{const m=mat.plaster(0xdfdcd0,.33);m.emissiveNode=warm.mul(night).mul(smoothstep(6.5,.6,P.y).pow(2).mul(.55).add(step(24.9,P.z).mul(step(P.x.abs(),12.7)).mul(step(6.6,P.y)).mul(smoothstep(12.5,6.4,P.y)).mul(.6)).add(step(23.3,P.z).mul(step(P.y,4.75)).mul(step(4.6,P.y)).mul(.2)));return m});
const WL=()=>own('wl',()=>{const m=mat.plaster(0xe8e5da,.3);m.emissiveNode=warm.mul(night).mul(smoothstep(-1,4.6,P.y).mul(.42));return m});
const IN=()=>own('in',()=>{const m=mat.plaster(0xe6dfcd,.05);m.emissiveNode=color(0xffdcae).mul(night.mul(.5).add(.1));return m});
const CL=()=>own('cl',()=>new T.MeshStandardMaterial({color:0x8fa9b0,roughness:.04,metalness:.3,transparent:true,opacity:.22,depthWrite:false}));
const RF=()=>own('rf',()=>{const m=new T.MeshStandardNodeMaterial({metalness:.3}),q=floor(P.x.add(42.5).div(1.7)),v=mx_noise_float(vec3(q.mul(3.7),1,2)).mul(.5).add(.5),s=mx_fractal_noise_float(vec3(P.x.mul(1.6),P.z.mul(.12),3),3).mul(.5).add(.5),e=smoothstep(17,25.4,P.z.abs());m.colorNode=mix(color(0x5a82a6).mul(v.mul(.3).add(.82)),color(0x6d6a60),smoothstep(.55,.95,s.add(e.mul(.16))).mul(.42));m.roughnessNode=s.mul(.3).add(.38);return m});
const LEAF=()=>own('leaf',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.75,side:T.DoubleSide}),n=mx_noise_float(P.mul(3.1)).mul(.5).add(.5);m.colorNode=mix(color(0x24421b),color(0x6c8f3c),n).mul(smoothstep(.3,1.5,P.y).mul(.7).add(.4));return m});
// ---- one sheet holds every sign, flag, poster and notice
const TX=['PINTU MASUK','KELUAR','PINTU A','PINTU B','PINTU C','PINTU D','TANDAS','SURAU','PEJABAT','KAUNTER TIKET','DILARANG MEROKOK','TEMPAT DUDUK','GELANGGANG','BILIK PERSALINAN','BILIK PAM','LALUAN OKU'];
const CELL={name:[0,0,2048,200],sub:[0,200,1024,64],my:[1030,204,256,128],pk:[1296,204,256,128],ci:[1562,204,256,128],n0:[1030,500,400,270],n1:[1440,500,400,270],plan:[1030,780,240,240],ban:[1280,780,768,100],p0:[0,500,250,360],p1:[256,500,250,360],p2:[512,500,250,360],p3:[768,500,250,360],pol:[1850,500,190,270]};
TX.forEach((t,i)=>CELL[t]=[i%8*256,350+(i>>3)*70,252,64]);
const paint=c=>{const F=(t,x,y,f,s,w)=>{c.font=f;c.fillStyle=s;c.fillText(t,x,y,w)},box=(s,x,y,w,h)=>{c.fillStyle=s;c.fillRect(x,y,w,h)};c.textAlign='center';c.textBaseline='middle';
  F('STADIUM INDERA MULIA',1024,108,'bold 176px Arial, sans-serif','#1c4577',2030);F('MAJLIS BANDARAYA IPOH',512,234,'bold 58px Arial, sans-serif','#1c4577',1010);
  for(let i=0;i<14;i++)box(i%2?'#f4f2ee':'#c1121f',1030,204+i*128/14,256,10);box('#10206b',1030,204,128,73);c.fillStyle='#ffcc00';c.beginPath();c.arc(1078,241,26,0,7);c.fill();c.fillStyle='#10206b';c.beginPath();c.arc(1087,241,22,0,7);c.fill();c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?9:20;c.lineTo(1114+r*Math.sin(a),241-r*Math.cos(a))}c.fill();
  box('#f4f2ee',1296,204,256,43);box('#f0be00',1296,247,256,43);box('#151515',1296,290,256,42);box('#24539a',1562,204,256,128);
  TX.forEach((t,i)=>{const[x,y,w,h]=CELL[t],no=i==10;box(no?'#f3f1ea':'#1d4a80',x,y,w,h);c.strokeStyle=no?'#b3261e':'#e8eef4';c.lineWidth=3;c.strokeRect(x+5,y+5,w-10,h-10);F(t,x+w/2,y+h/2+2,'bold 34px Arial, sans-serif',no?'#b3261e':'#fff',w-28)});
  // notice boards: green felt with papers
  for(const n of[0,1]){const[x,y,w,h]=CELL['n'+n];box('#8a8f92',x,y,w,h);box(n?'#28563f':'#2d4a6e',x+8,y+8,w-16,h-16);for(let i=0;i<11;i++){const a=x+22+i%6*61+(i*7+n*5)%9,b=y+24+(i>5)*118+(i*11)%14,t=52,u=i%4==1?62:88;box(['#f5f3ea','#f1e7b9','#dfe9f3','#f5f3ea','#efd3cd'][(i+n)%5],a,b,t,u);box('#b3261e',a+t/2-3,b+2,6,5);for(let j=0;j<u/9-2;j++)box('#555b60',a+6,b+13+j*8,j?t-12-(j*13)%17:t-20,j?2:4)}}
  {const[x,y,w,h]=CELL.plan;box('#f3f1ea',x,y,w,h);F('PELAN LANTAI',x+w/2,y+20,'bold 20px Arial','#1d4a80');['#2a5689','#d8a81e','#b3261e'].forEach((s,i)=>{c.strokeStyle=s;c.lineWidth=11;c.strokeRect(x+24+i*15,y+46+i*15,w-48-i*30,h-80-i*30)});box('#3f8a62',x+80,y+102,w-160,h-192);F('A',x+w/2,y+50,'bold 16px Arial','#fff');F('B',x+w/2,y+h-33,'bold 16px Arial','#fff')}
  {const[x,y,w,h]=CELL.ban;box('#b9281f',x,y,w,h);box('#e6b422',x,y+h-14,w,14);F('BADMINTON  •  FUTSAL  •  SEPAK TAKRAW  •  BOLA JARING',x+w/2,y+44,'bold 30px Arial','#fff',w-40)}
  [['BADMINTON','#1f5fa0','#f2c230'],['FUTSAL','#1f7a4c','#f4f1e6'],['SEPAK TAKRAW','#c0471f','#f7d98a'],['BOLA JARING','#6a2f77','#f1b7cf']].forEach(([t,a,b],i)=>{const[x,y,w,h]=CELL['p'+i];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,'#14202c');c.fillStyle=g;c.fillRect(x,y,w,h);c.strokeStyle=b;c.globalAlpha=.35;c.lineWidth=5;for(let j=0;j<7;j++){c.beginPath();c.moveTo(x-40+j*50,y+h);c.lineTo(x+90+j*30,y+150);c.stroke()}c.globalAlpha=1;c.lineWidth=4;const X0=x+w/2,Y0=y+160;
    if(!i){c.fillStyle='#fff';c.beginPath();c.moveTo(X0-8,Y0+50);c.lineTo(X0-52,Y0-50);c.lineTo(X0+52,Y0-50);c.lineTo(X0+8,Y0+50);c.fill();c.strokeStyle=a;for(let j=-2;j<3;j++){c.beginPath();c.moveTo(X0+j*3,Y0+44);c.lineTo(X0+j*21,Y0-50);c.stroke()}c.fillStyle=b;c.beginPath();c.arc(X0,Y0+56,17,0,7);c.fill()}else{c.fillStyle=b;c.beginPath();c.arc(X0,Y0,58,0,7);c.fill();c.strokeStyle='#22303a';for(let j=0;j<6;j++){c.beginPath();c.ellipse(X0,Y0,58,12+j*7,j*Math.PI/6*(i>1?1:2),0,7);c.stroke()}}
    F(t,X0,y+54,'bold 38px Arial','#fff',w-24);F('STADIUM INDERA MULIA',X0,y+h-34,'bold 17px Arial','#fff',w-24);c.restore()});
  {const[x,y,w,h]=CELL.pol;box('#f3f1ea',x,y,w,h);box('#1d4a80',x,y,w,38);F('PERATURAN',x+w/2,y+20,'bold 22px Arial','#fff');for(let i=0;i<9;i++){box('#b3261e',x+14,y+56+i*22,8,8);box('#4a5055',x+30,y+57+i*22,w-50-(i*17)%46,5)}}};
const AT=()=>own('at',()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;paint(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardNodeMaterial({map:t,roughness:.6,alphaTest:.5,side:T.DoubleSide});m.emissiveNode=texture(t).rgb.mul(night).mul(mix(float(.12),float(.5),step(uv().y,.68)));return m});
const plane=(id,w,h,a=1,b=1)=>{const g=new T.PlaneGeometry(w,h,a,b),u=g.attributes.uv,[x,y,cw,ch]=CELL[id];for(let i=0;i<u.count;i++)u.setXY(i,(x+1+u.getX(i)*(cw-2))/2048,1-(y+1+(1-u.getY(i))*(ch-2))/1024);return g};
const pic=(k,id,x,y,z,w,h,ry=0)=>k.add(AT(),plane(id,w,h),x,y+h/2,z,ry);
const plate=(k,id,x,y,z,w=1.5,h=.36)=>{k.box(D(),x,y-.02,z-.03,w+.05,h+.04,.05);return pic(k,id,x,y,z+.005,w,h)};
// ---- helpers
const prof=(k,m,p,x,t,bev=0,holes=[])=>{const s=new T.Shape(p.map(q=>new T.Vector2(q[0],q[1])));for(const h of holes)s.holes.push(new T.Path([[h[0]-h[2]/2,h[1]],[h[0]-h[2]/2,h[1]+h[3]],[h[0]+h[2]/2,h[1]+h[3]],[h[0]+h[2]/2,h[1]]].map(q=>new T.Vector2(q[0],q[1]))));const g=new T.ExtrudeGeometry(s,{depth:t-2*bev,bevelEnabled:!!bev,bevelSize:bev,bevelOffset:-bev,bevelThickness:bev,bevelSegments:1});g.rotateY(-Math.PI/2);g.translate(t/2-bev,0,0);k.add(m,g,x)};
// build once, stamp many: at = [[x,y,z,ry]...]
const stamp=(k,at,fn)=>{const s=new Kit();fn(s);for(const[m,l]of s.b){const g=l.length>1?mergeGeometries(l):l[0];for(const[x,y=0,z=0,r=0]of at)k.add(m,g,x,y,z,r)}};
const bar=(k,m,a,b,t=.05,h=t)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),n=d.length();k.add(m,new T.BoxGeometry(t,h,n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(d.x,d.z),-Math.asin(d.y/n))};
const tube=(k,m,p,r=.025)=>{for(let i=1;i<p.length;i++){const a=new T.Vector3(...p[i-1]),b=new T.Vector3(...p[i]),d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length()+r,7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));k.add(m,g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}};
const rail=(k,a,b,mid=[.35,.65])=>{const up=(p,h)=>[p[0],p[1]+h,p[2]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.2));tube(k,ST(),[up(a,1),up(b,1)],.028);for(const h of mid)tube(k,ST(),[up(a,h),up(b,h)],.014);for(let i=0;i<=n;i++){const p=a.map((v,j)=>v+(b[j]-v)*i/n);k.cyl(ST(),p[0],p[1],p[2],.022,1,.022,6).cyl(ST(),p[0],p[1],p[2],.055,.015,.055,8)}};
const strip=(n,len,off,ends)=>{const p=[],q=[],id=[];for(let i=0;i<=n;i++){const z=-C+2*C*i/n,y=arc(z)+off,c=Math.sqrt(1-z*z/R/R);for(const s of[-1,1]){p.push(s*len/2,y,z);q.push(0,c,z/R)}if(i<n){const a=i*2;id.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(id);return g};
const roof=(k,n,len)=>{k.add(RF(),strip(n,len,0));const p=[];for(let i=0;i<=n;i++){const z=-C+2*C*i/n;p.push([z,arc(z)-.03])}for(let i=n;i>=0;i--){const z=-C+2*C*i/n;p.push([z,arc(z)-.45])}prof(k,RF(),p,0,len-.05)};
const ac=k=>{k.box(W(),0,0,.22,.84,.58,.32).cyl(ST(),.3,-.5,.12,.018,.6,.018,5);k.add(D(),new T.CylinderGeometry(.22,.22,.02,16),-.12,.29,.385,0,Math.PI/2);for(let i=0;i<5;i++)k.box(ST(),-.12,.11+i*.09,.4,.42,.012,.01);for(const s of[-.3,.3])k.box(D(),s,-.06,.16,.04,.05,.42)};
const extinguisher=(k,x,z)=>k.box(RE(),x,1.15,z+.05,.62,.8,.16).box(CL(),x,1.22,z+.14,.5,.6,.01).cyl(RE(),x+.62,1.1,z+.12,.075,.45,.075,10).cyl(D(),x+.62,1.55,z+.12,.03,.1,.02,8);
const lampWall=k=>k.box(D(),0,0,.05,.16,.26,.1).box(L(),0,.03,.12,.12,.18,.06).box(D(),0,.24,.1,.2,.03,.2);
// ---- pieces of the long sides, drawn round x=0
const upper=t=>q=>{const w=W(),b=B(),d=D();
  q.wall(w,0,4.6,22.6,5.5,7.6,[{x:0,y:.7,w:4.7,h:1.7},{x:0,y:2.85,w:4.7,h:1.95},{x:0,y:5.35,w:4.7,h:1.45}],.34);
  for(const[y,h,o]of[[5.3,1.7,0],[9.95,1.45,1]]){q.box(mat.glass(),0,y,22.27,4.7,h,.03);
    for(let i=0;i<4;i++){const x=-1.7625+i*1.175,open=(i+t*2+o)%5==1,bl=[.25,0,.55,.8,.35,0,1][(i*2+t*3+o)%7];if(bl)q.box(mat.flat(0xb9b5a8,.9),x,y+h*(1-bl),22.31,1.08,h*bl,.015);
      for(const s of[-.54,.54])q.box(d,x+s,y,22.36,.05,h,.07);q.box(d,x,y+h*.6,22.36,1.1,.05,.07);
      if(open){const H=h*.36,g=new T.BoxGeometry(1.02,H,.03);q.add(CL(),g,x,y+h*.8,22.5,0,-.45);for(const s of[-.5,.5])q.add(d,new T.BoxGeometry(.04,H,.045),x+s,y+h*.8,22.5,0,-.45);q.add(d,new T.BoxGeometry(1.04,.04,.045),x,y+h*.8-H*.45,22.58,0,-.45)}}
    q.box(CL(),0,y,22.4,4.7,h,.01).box(d,0,y,22.36,4.7,.05,.08).box(d,0,y+h-.05,22.36,4.7,.05,.08).box(w,0,y-.1,22.66,4.94,.1,.36).box(w,0,y-.14,22.8,4.94,.05,.05)}
  // open vent band between the windows
  q.box(d,0,7.45,22.28,4.7,1.95,.04);for(let i=0;i<15;i++)q.box(w,-2.2+i*.3145,7.45,22.5,.09,1.95,.3);for(let i=1;i<4;i++)q.box(w,0,7.45+i*.49,22.42,4.7,.05,.14);
  q.box(b,0,7.2,22.68,5.44,.16,.2).box(b,0,9.5,22.68,5.44,.16,.2).box(w,0,11.55,22.7,5.44,.12,.24);
  for(const s of[-2.55,2.55])q.box(d,s,4.7,22.605,.02,7.3,.01)};
const doors=(op=0)=>q=>{const b=B(),st=ST();q.wall(WL(),0,.5,19.5,6,3.8,[{x:0,y:.04,w:4.8,h:2.96}],.3);
  for(let j=0;j<=4;j++)q.box(b,-2.4+j*1.2+(j?j>3?-.04:0:.04),.54,19.32,.08,2.96,.12);q.box(b,0,2.7,19.32,4.8,.08,.12).box(b,0,3.42,19.32,4.8,.08,.12).box(CL(),0,2.78,19.32,4.7,.64,.012);
  for(let j=0;j<4;j++){const h=j%2?1:-1,x0=-1.8+j*1.2+h*.56,a=op&&(j==1||j==2)?h*1.15:0;q.at(x0,0,19.32,a,e=>{const m=-h*.56;e.box(CL(),m,.8,0,1.04,1.9,.012).box(b,m,.56,0,1.1,.26,.05).box(b,m,2.62,0,1.1,.08,.05).box(b,m-h*.52,.56,0,.06,2.1,.05).box(b,m+h*.52,.56,0,.06,2.1,.05);for(const s of[-.06,.06])e.box(st,m-h*.46,1.25,s,.03,.75,.03);e.box(st,m,1.6,-.05,.86,.04,.03);for(const y of[.75,2.4])e.cyl(st,0,y,.02,.02,.12,.02,6)})}
  q.box(b,-2.7,.5,19.53,.6,.5,.04).box(b,2.7,.5,19.53,.6,.5,.04).box(D(),0,.54,20.4,4,.015,1.2).box(b,0,3.56,19.55,5,.07,.12)};
const windows=t=>q=>{const w=W(),d=D(),b=B();q.wall(WL(),0,.5,19.5,6,3.8,[-1.4,1.4].map(x=>({x,y:1.15,w:2,h:1.55})),.3);
  for(const x of[-1.4,1.4]){q.box(CL(),x,1.65,19.28,2,1.55,.012);for(const s of[-.97,0,.97])q.box(d,x+s,1.65,19.3,.06,1.55,.08);for(const y of[1.65,2.72,3.14])q.box(d,x,y,19.3,2,.06,.08);if(t%2)q.box(mat.flat(0xb9b5a8,.9),x,2.4,19.2,1.9,.8,.02);q.box(w,x,1.55,19.58,2.2,.1,.24);
    for(let i=0;i<9;i++)q.box(w,x-.88+i*.22,1.65,19.4,.018,1.55,.018);for(const y of[2,2.9])q.box(w,x,y,19.4,2,.018,.022)}
  q.box(b,0,.5,19.53,6,.5,.04)};
const tickets=q=>{const b=B(),d=D();q.wall(WL(),0,.5,19.5,6,3.8,[-1.4,1.4].map(x=>({x,y:.95,w:1.7,h:1.2})),.3);
  for(const x of[-1.4,1.4]){q.box(CL(),x,1.7,19.3,1.7,.95,.012).box(b,x,1.45,19.55,1.95,.07,.6).box(b,x-.82,1.45,19.36,.06,1.2,.12).box(b,x+.82,1.45,19.36,.06,1.2,.12).box(b,x,2.6,19.36,1.7,.06,.12);for(let i=0;i<8;i++)q.cyl(ST(),x-.7+i*.2,1.52,19.42,.011,1.1,.011,5);for(const s of[-.7,.7])q.add(b,new T.BoxGeometry(.05,.4,.05),x+s,1.3,19.68,0,.7);q.box(L(),x,2.9,19.6,.9,.06,.12);plate(q,'KAUNTER TIKET',x,3.08,19.56,1.6,.4)}
  q.box(b,0,.5,19.53,6,.5,.04);for(const x of[-2.6,0,2.6]){q.cyl(ST(),x,.5,21.4,.028,.95,.028,8).cyl(ST(),x,.5,21.4,.16,.03,.16,12)}tube(q,RE(),[[-2.6,1.4,21.4],[-1.3,1.12,21.4],[0,1.4,21.4],[1.3,1.12,21.4],[2.6,1.4,21.4]],.02)};
const rooms=q=>{const b=B(),d=D();q.wall(WL(),0,.5,19.5,6,3.8,[{x:-1.5,y:.04,w:1.1,h:2.2},{x:1.2,y:1.9,w:2.4,h:.7}],.3);q.box(b,-1.5,.54,19.3,1.02,2.12,.06).box(b,-1.5,1.5,19.35,.7,.6,.03);for(let i=0;i<5;i++)q.box(d,-1.5,.75+i*.09,19.34,.6,.03,.02);q.cyl(ST(),-1.12,1.45,19.36,.03,.1,.03,8);
  q.box(d,1.2,2.4,19.24,2.4,.7,.03);for(let i=0;i<7;i++)q.add(CL(),new T.BoxGeometry(2.36,.012,.14),1.2,2.45+i*.1,19.34,0,.6);for(const s of[-1.2,0,1.2])q.box(d,1.2+s,2.4,19.34,.05,.7,.14);q.box(b,.95,.5,19.53,3.8,.5,.04).box(b,-2.55,.5,19.53,.9,.5,.04)};
const shutter=q=>{const st=ST();q.wall(WL(),0,.5,19.5,6,3.8,[{x:0,y:.04,w:4.6,h:3.2}],.3);for(let j=0;j<29;j++)q.add(st,new T.BoxGeometry(4.6,.1,.035),0,.6+j*.11,19.28,0,.2);for(const s of[-2.3,2.3])q.box(D(),s,.54,19.42,.1,3.2,.16);q.box(D(),0,3.72,19.6,4.9,.36,.3).box(YE(),-2.75,.5,19.6,.14,1,.14).box(YE(),2.75,.5,19.6,.14,1,.14).box(st,2.7,1.7,19.56,.25,.35,.12)};

export function build(){const k=new Kit(),w=W(),g=G(),b=B(),d=D(),s=S(),st=ST(),lamp=L();
  k.box(s,0,0,0,85,.5,49.4).box(s,0,.5,0,79,.04,40.4);
  const at=(...i)=>i.map(j=>[BAY[j]]);
  for(const f of[0,1])k.at(0,0,0,f*Math.PI,q=>{
    // leaning frames with splayed heads, each on a pad with an uplight
    stamp(q,X.map(x=>[x]),r=>{prof(r,FR(),[[22.1,.5],[23.2,.5],[23.5,4.3],[25.25,10.9],[25.25,12.1],[22.2,12.1]],0,.55,.05);r.box(g,0,.5,22.7,.8,.3,1.55).box(d,0,.5,23.75,.26,.1,.2).box(lamp,0,.6,23.75,.2,.02,.14);r.box(d,0,4.29,22.9,.57,.02,1.3)});
    stamp(q,X.filter((_,i)=>i%2).map(x=>[x+.45]),r=>{r.box(st,0,11.25,22.82,.32,.34,.26).cyl(st,0,.62,22.78,.065,10.7,.065,8);for(let y=1.4;y<11;y+=1.9)r.box(st,0,y,22.73,.2,.05,.16);tube(r,st,[[0,.68,22.78],[0,.56,23.1]],.065)});
    // upper storey over an open walkway
    q.box(g,0,4.25,17,79,.35,11.4).box(FR(),0,4.02,22.52,84,.68,.34).box(b,0,4.0,22.7,84,.07,.05);
    for(let t=0;t<3;t++)stamp(q,BAY.filter((x,i)=>i%3==t&&(f||Math.abs(x)>12)).map(x=>[x]),upper(t));
    for(const e of[-1,1])q.box(w,e*40.6,4.25,21.95,2.9,7.9,.5);
    // ground floor behind the walkway
    if(!f){stamp(q,at(5,8,2,11),doors());stamp(q,at(6,7),doors(1));stamp(q,at(4,9),tickets);stamp(q,at(1,10),windows(1));stamp(q,at(3,12),windows(0));stamp(q,at(0,13),rooms);
      ['PINTU A','PINTU MASUK','PINTU MASUK','PINTU B'].forEach((t,i)=>plate(q,t,-9+i*6,3.72,19.62,2.1,.5));plate(q,'PINTU C',BAY[2],3.72,19.62,1.8,.44);plate(q,'PINTU D',BAY[11],3.72,19.62,1.8,.44);plate(q,'TANDAS',BAY[0]-1.5,2.95,19.56,1.1,.28);plate(q,'SURAU',BAY[13]-1.5,2.95,19.56,1.1,.28);plate(q,'PEJABAT',BAY[10],3.4,19.56,1.5,.36)}
    else{stamp(q,at(6,7),shutter);stamp(q,at(3,10),doors());stamp(q,at(1,4,9,12),windows(1));stamp(q,at(2,5,8,11),windows(0));stamp(q,at(0,13),rooms);plate(q,'BILIK PERSALINAN',BAY[3],3.72,19.62,2.1,.42);plate(q,'KELUAR',BAY[10],3.72,19.62,1.6,.4);plate(q,'BILIK PAM',BAY[0]-1.5,2.95,19.56,1.1,.28);plate(q,'TANDAS',BAY[13]-1.5,2.95,19.56,1.1,.28)}
    // walkway: pilasters, ceiling joints and lights, floor joints, hose reels, notices, bins
    stamp(q,X.slice(1,-1).map(x=>[x]),r=>{r.box(WL(),0,.5,19.55,.5,3.75,.16).box(b,0,.5,19.64,.54,.52,.03).box(g,0,4.1,21,.4,.15,3);r.box(d,0,.542,21,.012,.004,3.6)});
    stamp(q,BAY.map(x=>[x]),r=>{r.box(d,0,4.19,21,1.36,.06,.3).box(lamp,0,4.17,21,1.26,.03,.2);for(const x of[-1.5,1.5])r.box(d,x,4.243,21,.015,.01,3);for(const x of[-2,0,2])r.box(d,x,.542,21,.012,.004,3.6);r.box(d,0,.542,22.2,6,.004,.012).box(d,0,.542,20.8,6,.004,.012)});
    tube(q,mat.flat(0xb9b5a8,.9),[[-39,3.98,19.54],[39,3.98,19.54]],.022);
    stamp(q,(f?[-30.4,30.4,-12.4]:[-18.4,17.6,-30.4]).map(x=>[x]),r=>{extinguisher(r,-.3,19.62)});
    stamp(q,(f?[-6.4,21.5]:[-15.4,14.6,-27,27]).map(x=>[x]),r=>{r.cyl(st,0,.5,20.1,.2,.75,.23,14).cyl(d,0,1.25,20.1,.25,.05,.25,14).cyl(b,0,.8,20.1,.225,.14,.23,14)});
    stamp(q,(f?[-18,18]:[-33,33,-21,20.6]).map(x=>[x]),r=>{r.box(s,0,.86,20.2,1.9,.09,.46);for(const x of[-.7,.7])r.box(g,x,.5,20.2,.14,.37,.4)});
    // eaves: boxed soffit with joints, fascia in lengths, gutter on brackets
    q.box(b,0,11.75,25.3,85.2,.95,.2).box(w,0,11.65,23.9,85,.12,2.8).box(st,0,12.6,25.53,85.2,.16,.3).box(b,0,11.7,25.36,85.24,.09,.18).box(b,0,12.48,25.38,85.24,.09,.18);
    stamp(q,[...Array(28)].map((_,i)=>[-40.5+i*3]),r=>{r.box(d,0,11.642,23.95,.015,.01,2.5).box(d,-1.5,11.8,25.402,.012,.68,.005).box(st,0,12.5,25.5,.05,.28,.36);r.cyl(d,0,11.62,24,.13,.04,.13,10).cyl(lamp,0,11.61,24,.1,.02,.1,10)});
    // open drain with grating along the plinth
    q.box(d,0,.01,24.95,85,.012,.42);stamp(q,[...Array(120)].map((_,i)=>[-42.1+i*.7]),r=>r.box(st,0,.015,24.95,.07,.03,.4));
    // rooms behind the glass
    q.box(IN(),0,.5,14.4,79,3.75,.2).box(IN(),0,4.2,16.9,79,.05,4.9).box(s,0,.54,16.9,78.4,.01,4.8);
    for(const x of X.filter(x=>Math.abs(x)>13&&Math.abs(x)<40))q.box(IN(),x,.5,16.9,.12,3.75,4.6);
    stamp(q,BAY.map(x=>[x]),r=>{r.box(lamp,0,4.14,17,1.4,.05,.5);r.box(b,-1.6,.54,14.55,1.6,2.2,.06).box(CL(),-1.6,1.9,14.6,1,.5,.02).box(st,-1.6,1.5,14.62,.04,.5,.05);r.box(d,1.5,1.4,14.52,2.1,1.5,.05);pic(r,'n1',1.5,1.45,14.56,2,1.35)});
  });
  // lobby and a look through to the court
  k.box(b,0,.54,16.4,4.4,1.05,.7).box(s,0,1.59,16.4,4.6,.06,.85);for(const x of[-9,-3,3,9])plate(k,'GELANGGANG',x-1.6,2.95,14.6,1.6,.4);
  for(const x of[-9,9]){k.box(d,x+2.4,.54,15,1.5,2,.5).box(CL(),x+2.4,1.1,15.28,1.4,1.3,.02);for(let i=0;i<5;i++)k.lathe(mat.gold(),x+1.85+i*.27,1.35,15.1,[[.05,0],[.015,.05],[.015,.12],[.06,.2],[.07,.32],[.0,.3]],10)}
  // short ends
  const gx=[...Array(8)].map((_,i)=>-17.5+i*5);
  for(const e of[-1,1]){const p=[[-22.6,.5],[22.6,.5]],H=[];for(let i=24;i>=0;i--){const z=-22.6+45.2*i/24;p.push([z,arc(z)-.42])}
    for(const c of gx){H.push([c,8.4,2.8,arc(Math.abs(c)+1.4)-1.7-8.4]);if(Math.abs(c)<4)H.push([c,4.62,2.2,2.45]);else if(Math.abs(c)>14)H.push([c,1.7,2.4,1.5]);else H.push([c,1.4,1.6,1])}for(const c of[-.0])H.push([c,.52,1.5,2.3]);
    prof(k,w,p,e*39.2,.4,0,H);
    k.at(e*39.4,0,0,e*Math.PI/2,q=>{
      for(let i=0;i<9;i++){const z=-20+i*5;q.box(w,z,2.9*(i==4),.12,.6,arc(z)-.5-2.9*(i==4),.36).box(g,z,.5,.16,.7,i==4?.01:.35,.44)}
      for(const c of gx){const h=arc(Math.abs(c)+1.4)-1.7-8.4,t=8.4+h;q.box(mat.glass(),c,8.4,-.37,2.8,h,.03);for(const j of[-1.38,-.7,0,.7,1.38])q.box(d,c+j,8.4,-.3,.06,h,.08);for(let y=8.55;y<t-.05;y+=.36)q.add(w,new T.BoxGeometry(2.78,.035,.3),c,y,-.1,0,.6);q.box(w,c,8.28,.08,3.1,.12,.3).box(w,c,t,.06,3.1,.1,.2);
        if(Math.abs(c)<4){q.box(b,c,4.62,-.25,2.2,2.45,.06).box(d,c,4.62,-.21,.03,2.45,.03);for(const j of[-.55,.55])q.box(CL(),c+j,5.7,-.21,.5,.9,.02).box(mat.glass(),c+j,5.7,-.216,.5,.9,.01);for(const j of[-.14,.14])q.box(st,c+j,5.35,-.17,.03,.5,.05);plate(q,'KELUAR',c,7.12,.06,1.1,.24)}
        else if(Math.abs(c)>14){q.box(mat.glass(),c,1.7,-.3,2.4,1.5,.03);for(const j of[-1.17,-.4,.4,1.17])q.box(d,c+j,1.7,-.24,.06,1.5,.08);q.box(d,c,2.7,-.24,2.4,.05,.08).box(w,c,1.6,.05,2.6,.1,.24);for(let i=0;i<10;i++)q.box(w,c-1.1+i*.244,1.7,-.06,.018,1.5,.018);q.box(w,c,3.22,.2,2.8,.09,.5)}
        else{q.box(d,c,1.4,-.32,1.6,1,.03);for(let i=0;i<8;i++)q.add(w,new T.BoxGeometry(1.6,.03,.16),c,1.5+i*.125,-.16,0,.6);q.box(w,c,1.3,.04,1.8,.1,.2)}
        for(const y of[5.35,8.0])q.box(d,c,y,.003,4.4,.018,.006)}
      q.box(b,0,.52,-.24,1.5,2.3,.06).box(st,.55,1.45,-.18,.05,.3,.05);plate(q,e>0?'PINTU D':'PINTU C',0,2.95,.36,1.2,.3);
      q.box(b,0,7.72,.16,44.6,.18,.34).box(b,0,.5,.012,44.8,.5,.02).box(w,0,8,.14,44.6,.06,.3);
      // cooling units with pipes, wall lamps, camera, downpipes, power box
      for(const[x,y]of[[-15,4.3],[-16.4,4.3],[15.2,4.3],[-20.9,5.6],[20.9,5.6]])q.at(x,y,0,0,ac);
      tube(q,mat.flat(0xb9b5a8,.9),[[-15,4.3,.06],[-15,3.75,.06],[-19,3.75,.06],[-19,.6,.06]],.035);tube(q,mat.flat(0xb9b5a8,.9),[[15.3,4.3,.06],[15.3,3.6,.06],[21.6,3.6,.06],[21.6,.6,.06]],.035);
      for(const x of[-20,-10,10,20])q.at(x,3.7,.3,0,lampWall);for(const x of[-1.5,1.5])q.at(x,6.7,.02,0,lampWall);
      for(const x of[-12.4,12.4]){q.cyl(st,x,.5,.08,.06,10.4+(arc(x)-EV)-.7,.06,8);for(let y=1.5;y<12;y+=2)q.box(st,x,y,.05,.2,.05,.1)}
      q.box(st,21.3,1.4,.14,.8,1.2,.26).box(YE(),21.3,2.1,.275,.22,.2,.01).box(d,-22,6.4,.2,.12,.12,.34).box(w,-22,6.36,.45,.16,.16,.3);
      // landing and two straight flights of stairs
      q.box(w,0,4.2,1.45,10.4,.38,2.3).box(b,0,4.18,2.56,10.44,.1,.12).box(w,0,7.5,1.3,10.6,.14,2.5).box(b,0,7.46,2.5,10.7,.22,.12).box(lamp,0,7.44,1.3,1.2,.05,.2);for(const z of[-4.9,4.9])q.box(w,z,.5,2.3,.4,3.72,.4).box(g,z,.5,2.3,.5,.25,.5).cyl(st,z,4.58,2.35,.05,2.95,.05,8);
      for(const a of[-1,1]){for(let i=0;i<24;i++){const t=(i+1)*4.08/24,x=a*(5.2+(23.5-i)*.36);q.box(g,x,.5+t-.17,1.45,.38,.17,2.06).box(YE(),x+a*.16,.5+t+.001,1.45,.05,.006,2.04)}
        for(const z of[.35,2.52]){prof2(q,w,a,z)}rail(q,[a*5.2,4.58,2.5],[a*13.9,.55,2.5]);tube(q,st,[[a*5.2,5.5,.42],[a*13.9,1.45,.42]],.025)}
      rail(q,[-5.2,4.58,2.52],[5.2,4.58,2.52],[.18,.34,.5,.66,.82]);
      q.box(s,0,.0,2.4,44,.02,1.2);
    })}
  // big low curved roof: seams, laps, screws, ridge vent, spinning vents, access ladder
  roof(k,36,85.4);{const n=24,p=[],z=i=>-C+2*C*i/n;for(let i=0;i<n;i++){const a=z(i),c=z(i+1),A=arc(a),Z=arc(c),v=[[-.06,A,a],[-.03,A+.1,a],[.03,A+.1,a],[.06,A,a],[-.06,Z,c],[-.03,Z+.1,c],[.03,Z+.1,c],[.06,Z,c]];for(const[l,m]of[[0,1],[1,2],[2,3]])p.push(...v[l],...v[l+4],...v[m],...v[m],...v[l+4],...v[m+4])}const rib=new T.BufferGeometry();rib.setAttribute('position',new T.Float32BufferAttribute(p,3));rib.computeVertexNormals();for(let x=-42.5;x<=42.51;x+=1.7)k.add(RF(),rib,x);
    const mid=strip(24,.5,.02);for(let x=-41.65;x<42;x+=1.7)k.add(RF(),mid,x);
    for(const a of[-17,-8.5,8.5,17])k.add(d,new T.BoxGeometry(85.3,.02,.05),0,arc(a)+.012,a,0,Math.asin(a/R))}
  k.box(RF(),0,arc(0)-.1,0,78,.62,2).box(RF(),0,arc(0)+.52,0,78.4,.08,2.7).box(d,0,arc(0)-.05,0,77.6,.42,2.1);
  stamp(k,[-36,-28,-20,-12,-4,4,12,20,28,36].flatMap(x=>[[x,0,-7],[x,0,7]]),r=>{const y=arc(7);r.cyl(st,0,y-.05,0,.34,.45,.3,12);for(let i=0;i<10;i++)r.add(st,new T.BoxGeometry(.03,.55,.24),Math.sin(i*.6283)*.4,y+.68,Math.cos(i*.6283)*.4,i*.6283+.7);r.cyl(st,0,y+.93,0,.42,.1,.12,12)});
  for(const e of[-1,1]){for(let i=0;i<30;i++){const a=-C+2*C*i/30,c=a+2*C/30,A=arc(a),Z=arc(c);bar(k,b,[e*42.75,A-.3,a],[e*42.75,Z-.3,c],.2,.86);bar(k,st,[e*42.75,A+.15,a],[e*42.75,Z+.15,c],.32,.05);if(i%2)bar(k,w,[e*41.1,A-.5,a],[e*41.1,Z-.5,c],3,.06);else bar(k,w,[e*41.1,A-.5,a],[e*41.1,Z-.5,c],3,.06)}for(let i=-4;i<=4;i++)k.box(g,e*41,arc(i*5)-.95,i*5,3.2,.42,.24);k.cyl(st,e*42.4,arc(0),0,.02,1.6,.008,6)}
  for(const s of[-.24,.24])tube(k,st,[[-41+s,3,-25.75],[-41+s,13.4,-25.75]],.025);for(let i=0;i<34;i++)k.box(st,-41,3.1+i*.3,-25.75,.48,.025,.025);for(const y of[4,7,10])k.box(st,-41,y,-25.4,.5,.04,.7);
  // entrance: name wall, canopy with panelled ceiling, steps, ramp
  k.box(w,0,4.6,22.3,18,7.6,.4).box(FR(),0,6.7,24.1,24.6,4.6,2.2).box(b,0,6.55,24.2,25,.18,2.4).box(b,0,11.25,24.2,25,.18,2.4);
  for(const x of[-12.2,12.2])k.box(w,x,6.73,25.24,.34,4.5,.12);for(const y of[6.75,10.95])k.box(w,0,y,25.24,24.7,.28,.12);
  for(const[x,y,z]of[[0,8,2.2]])for(let i=0;i<6;i++)k.add(AT(),plane('name',22.2,2.17),0,9.35,25.215+i*.022);for(let i=0;i<3;i++)k.add(AT(),plane('sub',9.6,.6),0,7.72,25.215+i*.018);
  stamp(k,[-9.5,-5.7,-1.9,1.9,5.7,9.5].map(x=>[x]),r=>{r.box(d,0,5.65,26.7,.34,.08,.3).add(d,new T.BoxGeometry(.36,.22,.2),0,5.88,26.65,0,-.6).add(lamp,new T.BoxGeometry(.28,.02,.14),0,5.98,26.57,0,-.6)});
  for(const e of[-1,1])k.at(e*12.3,0,24.1,e*Math.PI/2,q=>{for(let i=0;i<9;i++)q.box(w,0,7.1+i*.42,.04,1.7,.05,.1)});
  k.box(w,0,4.75,27.4,27,.9,8.4).box(b,0,4.72,27.4,27.12,.2,8.52).box(b,0,5.5,27.4,27.12,.2,8.52).box(st,0,5.68,27.4,27.16,.03,8.56).box(FR(),0,4.68,27.4,26.4,.08,7.8);
  for(let x=-11.4;x<12;x+=3.8)k.box(d,x+1.9,4.672,27.4,.02,.01,7.7);for(const z of[25.4,28.6])k.box(d,0,4.672,z+1.6,26.3,.01,.02);
  for(const x of[-10,-3.4,3.4,10]){k.box(st,x,4.95,31.75,.09,.09,.4)}
  stamp(k,[-11.4,-3.8,3.8,11.4].map(x=>[x,0,30.2]),r=>{r.cyl(FR(),0,0,0,.36,4.4,.36,28).cyl(g,0,0,0,.48,.55,.48,28).cyl(b,0,.55,0,.49,.06,.42,28).cyl(FR(),0,4.3,0,.37,.4,.72,28).cyl(b,0,4.26,0,.4,.06,.4,28).cyl(d,0,2.2,0,.364,.012,.364,28)});
  stamp(k,[-9.5,-5.7,-1.9,1.9,5.7,9.5].flatMap(x=>[[x,0,25.6],[x,0,28.6]]),r=>r.cyl(st,0,4.65,0,.19,.04,.19,16).cyl(lamp,0,4.64,0,.15,.02,.15,16));
  for(let i=0;i<3;i++){k.box(s,0,0,25.35+i*.19,24,.5-(i+1)*.125,.7+i*.38).box(YE(),0,.5-(i+1)*.125,25.67+i*.38,24,.006,.05)}k.box(YE(),0,.541,24.62,24,.006,.05);
  for(const x of[-12.1,-6,0,6,12.1])rail(k,[x,.5,24.6],[x,.02,26.6],[.5]);
  prof(k,s,[[24.7,0],[30.4,0],[24.7,.5]],15.4,1.8);for(const x of[14.5,16.3])rail(k,[x,.5,24.7],[x,.02,30.2],[.35,.65]);for(let i=0;i<8;i++)k.box(YE(),14.8+i*.17,.02,30.7,.12,.025,.5);plate(k,'LALUAN OKU',15.4,1.75,30.95,1,.3);k.cyl(st,15.4,0,30.9,.03,1.8,.03,8);
  // notices, posters and pots under the canopy
  stamp(k,[[-17.4,0,19.95,0],[17.4,0,19.95,0]],r=>{for(const s of[-1,1])r.box(st,s*1.05,.5,0,.05,2,.05);r.box(st,0,1.05,0,2.15,1.4,.07);pic(r,'n0',0,1.09,.045,2.05,1.32)});
  [-24,-12,12,24].forEach((x,i)=>{k.box(st,x+(i<2?.8:-.8),1.15,19.68,.94,1.32,.04);pic(k,'p'+i,x+(i<2?.8:-.8),1.18,19.71,.88,1.26)});
  for(const x of[-6,6]){k.box(st,x,1.2,19.66,.5,.72,.03);pic(k,'pol',x,1.21,19.69,.48,.68)}pic(k,'plan',0,1.4,19.7,.48,.48);plate(k,'DILARANG MEROKOK',0,2.3,19.7,.48,.14);
  for(const x of[-21,21]){pic(k,'ban',x,8.1,22.86,5.3,.72);for(const e of[-2.64,2.64])k.box(st,x+e,8.05,22.84,.05,.82,.05)}
  for(const x of[-12.9,12.9,-8,8])k.pot(x>0?x+.0:x,.54,x*x>100?24.2:20.3,1.25);
  // forecourt: brick paving, painted kerb, drain, planters with clipped hedge
  k.box(mat.brick(0x8d7a6c,0x6b655b),0,0,28.55,84,.03,7);
  for(let i=0;i<84;i++)k.box(i%2?d:w,-41.5+i,0,32.15,.99,.16,.22);
  k.box(d,0,.031,31.6,84,.006,.36);stamp(k,[...Array(120)].map((_,i)=>[-41.6+i*.7]),r=>r.box(st,0,.034,31.6,.06,.02,.36));
  stamp(k,[[-28],[28]],r=>{r.box(w,0,0,28.6,18,.55,1.6).box(b,0,.55,29.35,18.1,.07,.2).box(b,0,.55,27.85,18.1,.07,.2).box(b,-8.95,.55,28.6,.2,.07,1.7).box(b,8.95,.55,28.6,.2,.07,1.7).box(mat.flat(0x4a3a2a,.95),0,.5,28.6,17.8,.06,1.4);
    r.box(mat.flat(0x1d3216,.95),0,.5,28.6,17.2,.66,.84);const L=LEAF(),LP=[[0,-.1],[.045,0],[0,.1],[0,-.1],[0,.1],[-.045,0]];let e=7;const rnd=()=>(e=e*16807%2147483647)/2147483647,v=[],N=[],o=new T.Object3D(),pt=new T.Vector3();for(let i=0;i<5200;i++){const f=rnd(),u=(rnd()-.5)*17.4,z=(rnd()-.5)*1.06,y=rnd();let n;if(f<.45){o.position.set(u,1.17+rnd()*.12+Math.sin(u*2.3)*.03,28.6+z);n=[0,1,z*.5]}else if(f<.95){const s=f<.7?1:-1;o.position.set(u,.56+y*.68,28.6+s*(.45+rnd()*.1));n=[0,.45,s]}else{const s=f<.975?1:-1;o.position.set(s*(8.6+rnd()*.1),.56+y*.68,28.6+z);n=[s,.4,0]}o.rotation.set(rnd()*3,rnd()*6.3,rnd()*3);o.updateMatrix();for(let j=0;j<6;j++){pt.set(LP[j][0],LP[j][1],0).multiplyScalar(.8+(i%5)*.15).applyMatrix4(o.matrix);v.push(pt.x,pt.y,pt.z);N.push(...n)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));r.add(L,G)});
  // flags, lamp posts, bollards, bicycle stand
  const F=(x,id)=>{k.cyl(g,x,.5,28.6,.22,.3,.2,14).cyl(st,x,.6,28.6,.07,11,.04,12).lathe(mat.gold(),x,11.6,28.6,[[0,0],[.1,.05],[.12,.12],[.08,.2],[0,.24]],10);const q=plane(id,2.4,1.2,16,3),p=q.attributes.position;for(let j=0;j<p.count;j++){const t=(p.getX(j)+1.2)/2.4;p.setZ(j,Math.sin(t*7+p.getY(j))*.17*t);p.setY(j,p.getY(j)-t*t*.32)}q.computeVertexNormals();k.add(AT(),q,x+1.27,10.7,28.6);tube(k,w,[[x+.1,1.5,28.64],[x+.08,11.3,28.62]],.008);k.box(st,x+.09,1.5,28.6,.05,.18,.04)};
  F(-24,'pk');F(-28,'my');F(-32,'ci');
  for(const x of[-40.5,40.5]){k.cyl(g,x,0,30.8,.24,.35,.2,12).cyl(st,x,.3,30.8,.09,7.5,.06,10);for(const e of[-1,1]){tube(k,st,[[x,7.5,30.8],[x+e*.5,7.9,30.8],[x+e*1.4,8,30.8]],.035);k.box(d,x+e*1.6,7.95,30.8,.75,.1,.28).box(lamp,x+e*1.6,7.93,30.8,.6,.03,.2)}}
  stamp(k,[...Array(9)].map((_,i)=>[-16+i*4+(i==4?.8:0),0,31.2]),r=>r.cyl(g,0,0,0,.13,.85,.12,14).cyl(YE(),0,.62,0,.128,.12,.126,14).add(g,new T.SphereGeometry(.12,12,6),0,.85,0));
  for(let i=0;i<6;i++)tube(k,st,[[18.6+i*.55,0,26.2],[18.6+i*.55,.8,26.2],[18.6+i*.55,.8,27],[18.6+i*.55,0,27]],.025);
  // back: loading step, cooling plant with ducts going up into the hall, wheeled bins
  k.box(s,0,0,-24.9,14,.5,1.6).box(YE(),0,.42,-25.71,14,.08,.02).box(s,0,.02,-27,84,.02,4);
  stamp(k,[[-26],[26]],r=>{r.box(g,0,0,-26.6,11,.16,2.6);for(const x of[-3.2,.4]){r.box(st,x,.26,-26.6,3.1,1.75,1.8).box(d,x,.16,-26.6,2.8,.1,1.6);for(let i=0;i<13;i++)r.box(d,x,.45+i*.1,-27.52,2.8,.035,.03);for(const e of[-.75,.75]){r.cyl(d,x+e,2.01,-26.6,.6,.18,.6,18).cyl(st,x+e,2.19,-26.6,.62,.03,.62,18);for(let i=0;i<4;i++)r.box(d,x+e,2.22,-26.6,1.1,.015,.03,i*.785)}}
    r.box(st,4,.16,-26.6,1.6,1.9,1.9);for(const x of[-1.6,3]){r.box(st,x,2.2,-24.6,.9,7,.7).box(st,x,8.5,-23.7,.9,.8,2).box(st,x,1.5,-25.4,.9,.8,1.6);for(let y=2.6;y<9;y+=1.2)r.box(d,x,y,-24.6,.98,.05,.78)}
    for(const z of[-27.75])for(let x=-5.4;x<=5.41;x+=1.8)r.cyl(st,x,.1,z,.03,1.6,.03,6);r.box(st,0,1.65,-27.75,10.8,.04,.04).box(st,0,.3,-27.75,10.8,.04,.04);for(let i=0;i<36;i++)r.box(st,-5.3+i*.303,.3,-27.75,.018,1.36,.018)});
  stamp(k,[[-13],[-12.1],[-11.2],[12]].map(p=>[p[0],0,-25.8]),r=>{const m=mat.flat(0x2f6b3f,.6);r.add(m,new T.CylinderGeometry(.42,.34,.95,4,1).rotateY(Math.PI/4),0,.6,0).box(d,0,1.08,0,.66,.07,.7);for(const x of[-.24,.24])r.add(d,new T.CylinderGeometry(.1,.1,.06,12),x,.1,.26,0,0,Math.PI/2)});
  return k.done()}
// sloping stair beam between the ground and the landing
function prof2(q,m,a,z){const s=new T.Shape([[5.2,4.0],[5.2,4.62],[13.95,.62],[13.95,.02],[13.2,.02]].map(p=>new T.Vector2(p[0]*a,p[1]))),g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false});q.add(m,g,0,0,z-.08)}
export function far(){const k=new Kit(),w=W();roof(k,10,85.4);k.box(w,0,4.05,0,78.8,8.1,45.2).box(w,0,0,0,78.8,4.05,39).box(B(),0,11.75,0,85.2,.9,50.8);
  k.box(mat.glass(),0,5.3,0,78,1.7,45.4).box(mat.glass(),0,9.95,0,78,1.45,45.4).box(mat.glass(),0,1.5,0,72,1.7,39.1);
  for(const e of[-1,1]){const p=[[-22.6,12],[22.6,12]];for(let i=6;i>=0;i--){const z=-22.6+45.2*i/6;p.push([z,arc(z)-.4])}prof(k,w,p,e*39.2,.4)}
  for(const x of X.filter((_,i)=>i%3==0))for(const z of[-23.7,23.7])k.box(w,x,0,z,.6,12,2);
  k.box(w,0,6.7,24.1,24.6,4.6,2.2).box(w,0,4.75,27.4,27,.9,8.4).add(AT(),plane('name',22.2,2.17),0,9.35,25.22);return k.done(false)}
