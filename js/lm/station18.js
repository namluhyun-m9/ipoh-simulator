// Station 18 Mall, Pengkalan, Ipoh, on its true map outline, matched to photos of its present look: three shop floors, a parking level and roof parking;
// timber fins under a band of folded triangles round the curved front, gridded entrance under a high slab roof, striped panels, green walls, sign cube on the roof, north ramp. +z = east (car park), +x = north.
import {once as still} from '../lite.js';import {Kit,mat,night,T} from './kit.js';import {texture,color,positionLocal,smoothstep} from 'three/tsl';
const OX=-290,OZ=5692,RY=1.5165,C=Math.cos(RY),S=Math.sin(RY),L=(x,z)=>[(x-OX)*C-(z-OZ)*S,(x-OX)*S+(z-OZ)*C];
const FRONT=[[-274.1,5696.4],[-266.8,5719.2],[-255.3,5743],[-237.6,5755.2],[-221.1,5758.5],[-215,5761.4],[-212.4,5768.1]];
const REST=[[-213.6,5821.1],[-264.5,5865.4],[-305.3,5862.2],[-333,5808.3],[-323.1,5803.2],[-368,5715.3],[-360.7,5648.6],[-370.7,5642],[-380.6,5639.8],[-379.1,5560.2],[-368.2,5551.1],[-266.6,5558.3]];
const Y1=5.4,Y2=15.1,Y3=18.7,Y4=20.1;
export const info={id:'station18',name:'Station 18 Mall',cat:'mall',x:OX,z:OZ,ry:RY,hide:134,clear:172,label:35,
  solid:[[87,-38,96,106],[18,-30,43,91],[-15,-28,24,96],[-38,-20,24,90],[-56,-6,12,102],[-67,13,10,128],[-85,20,26,126],[-111,28,27,111],[-137,24,25,96],[-160,17,22,58],[-23.7,29,27,13],[59,19,12,6],[139.6,-41,6.4,110],[126,26,13.5,7.5],[13,31.6,38,1.8]],enter:[-23.7,40]};
// ---- signs and posters: one picture, 4 x 4 cells
let _art;const art=()=>{if(_art)return _art;const c=document.createElement('canvas');c.width=1024;c.height=2048;const g=c.getContext('2d');
  const cell=(i,f)=>{g.save();g.translate(i%4*256,(i>>2)*256);g.beginPath();g.rect(0,0,256,256);g.clip();f();g.restore()},F=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},Ci=(q,x,y,r)=>{g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const tx=(s,x,y,z,q,a='center')=>{g.fillStyle=q;g.font=$c(["700 ",0,"px Arial,Helvetica,sans-serif"],z);g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y)};
  cell(0,()=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#e8b98a');l.addColorStop(1,'#a4552f');F(l,0,0,256,256);for(let i=0;i<9;i++)Ci($c(["rgba(255,255,255,",0,")"],.12+i%3*.1),30+i*67%230,40+i*91%200,14+i*17%42);tx('SALE',128,128,74,'#fff')});
  cell(1,()=>{F('#f4b63d',0,0,256,256);for(let i=0;i<4;i++)Ci(['#e9552d','#f7e3a1','#6f9d3c','#e98a2d'][i],60+i*46,96+i%2*30,34);tx('FOOD HALL',128,206,36,'#5a2a12')});
  cell(2,()=>{F('#2d7f9d',0,0,256,256);for(let i=0;i<5;i++){g.fillStyle=['#9ed3d9','#58a9b9','#cfe9e4','#3f94a9','#e9f4ee'][i];g.beginPath();g.moveTo(0,256);g.quadraticCurveTo(128,40+i*40,256,150+i*24);g.lineTo(256,256);g.fill()}tx('NEW SEASON',128,42,32,'#fff')});
  cell(3,()=>{F('#6b4a94',0,0,256,256);for(let i=0;i<14;i++){g.fillStyle=['#f2c84b','#e4588d','#7fd0c6'][i%3];g.save();g.translate(24+i*73%220,30+i*47%130);g.rotate(i);g.fillRect(-9,-9,18,18);g.restore()}tx('PLAY',128,206,60,'#fff')});
  // shop fascias, 8 strips in cells 4..7
  ['BOOKS|#1f4d78','PHARMACY|#1f7a4d','CAFE|#3d2a20','FASHION|#262628','OPTICAL|#9c2f2a','SUSHI|#b4442b','PHONES|#31578f','BAKERY|#a8702a'].forEach((q,i)=>{const[s,h]=q.split('|');g.save();g.translate(i%2*512,256+(i>>1)*64);F(h,0,0,512,64);tx(s,256,34,40,'#fff');g.restore()});
  // wide name strips at the bottom
  g.save();g.translate(0,512);F('#f3f1ec',0,0,1024,128);tx('STATION 18',512,66,92,'#55504a');g.restore();
  g.save();g.translate(0,640);F('#3b454f',0,0,1024,128);tx('MAIN ENTRANCE',512,66,72,'#fff');g.restore();
  // big plain wall boards
  [['CINEMA','#f2f0ea','#c2352c'],['HOT POT','#c4211f','#fff'],['FACTORY OUTLET','#c4211f','#fff'],['CONCEPT STORE','#23262b','#e9e6df'],['PUSAT BELI-BELAH','#f3f2ee','#2a2c30'],['PARKING','#f3f1ec','#3b454f']].forEach(([t,b,f],i)=>{g.save();g.translate(i%2*512,1024+(i>>1)*176);F(b,0,0,512,176);tx(t,256,92,t.length>13?46:t.length>9?54:92,f);g.restore()});
  [['HOME','#4a6378'],['BEAUTY','#c39a83'],['FASHION','#4f6f5c'],['TENPIN','#4a4f57']].forEach(([t,b],i)=>{g.save();g.translate(i*256,1552);F('#f3f1ec',0,0,256,256);F(b,12,12,232,232);Ci('rgba(255,255,255,.16)',128,100,70);tx(t,128,150,46,'#fff');g.restore()});
  g.save();g.translate(512,768);F('#1f4d8f',0,0,256,256);tx('P',128,136,200,'#fff');g.restore();
  g.save();g.translate(768,768);F('#f1c232',0,0,256,256);F('#222',0,96,256,64);tx('MAX 2.1m',128,130,44,'#f1c232');g.restore();
  const t=still(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardNodeMaterial({roughness:.55}),n=texture(t);m.colorNode=n;m.emissiveNode=n.rgb.mul(night).mul(.75);return _art=m};
// eight shop interiors, seen through the display windows
let _in;const inner=()=>{if(_in)return _in;const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');let z=11;const r=()=>(z=z*16807%2147483647)/2147483647,F=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},K=['#d8c7a4','#b5533c','#3f6f8f','#e3b04b','#5c7f4f','#efe9dc','#7a4a63','#2f3a44','#d98a6a','#8fb3b8'],pk=()=>K[r()*10|0];
  for(let i=0;i<8;i++){g.save();g.translate(i%4*256,(i>>2)*256);g.beginPath();g.rect(0,0,256,256);g.clip();const wall=['#e6d9bf','#eef0ea','#7a5236','#d9d2c8','#f0eee8','#a8683f','#dfe5e8','#ecd9b4'][i],l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,wall);l.addColorStop(1,'#8d806c');F(l,0,0,256,256);F('#4a443c',0,0,256,20);for(let j=0;j<7;j++){F('#fff6dc',14+j*36,12,20,7);const q=g.createRadialGradient(24+j*36,20,2,24+j*36,46,50);q.addColorStop(0,'rgba(255,244,214,.55)');q.addColorStop(1,'rgba(255,244,214,0)');F(q,j*36-26,20,100,90)}
    if(i<2||i==4)for(let y=52;y<230;y+=30){for(let x=8;x<246;){const w=i%4?6+r()*10:3+r()*5,h=i%4?12+r()*9:17+r()*8;F(pk(),x,y+26-h,w,h);F('rgba(255,255,255,.35)',x+w*.2,y+29-h,w*.5,h*.25);x+=w+1}F('#5b4a38',0,y+26,256,4);F('rgba(0,0,0,.3)',0,y+30,256,4)}
    else if(i==2||i==5){F('#33251b',12,46,232,62);for(let k=0;k<4;k++){F(['#f3e3bb','#efe0c8'][k&1],18+k*57,52,50,50);for(let t=0;t<5;t++)F('#6a4a30',23+k*57,60+t*8,18+r()*20,2);F(pk(),44+k*57,82,18,15)}for(let k=0;k<16;k++)F(pk(),20+k*14,128,8,14);F('#4a3222',0,142,256,8);F('#8a5e3a',0,150,256,60);for(let k=0;k<256;k+=16)F('rgba(0,0,0,.22)',k,150,2,60);F('#d9e4e2',70,118,60,28);F('#b98a55',76,128,48,10)}
    else for(let q=0;q<2;q++){const y=54+q*88;F('#8b8d8e',8,y,240,3);for(let x=12;x<240;){const w=6+r()*5,h=48+r()*20;g.fillStyle=pk();g.beginPath();g.moveTo(x+w/2,y+3);g.lineTo(x+w,y+12);g.lineTo(x+w-1,y+h);g.lineTo(x,y+h);g.lineTo(x,y+12);g.fill();F('rgba(0,0,0,.18)',x+w-2,y+12,2,h-12);x+=w+1}}
    F('#b9ab93',0,232,256,24);F('rgba(0,0,0,.25)',0,230,256,5);g.restore()}
  const t=still(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardNodeMaterial({roughness:.8}),n=texture(t);m.colorNode=n;m.emissiveNode=n.rgb.mul(night.mul(.85).add(.22));return _in=m};
let _cl;const clear=()=>{if(!_cl){_cl=new T.MeshStandardNodeMaterial({color:0x8fa9ad,transparent:true,opacity:.24,roughness:.04,metalness:.2,depthWrite:false});_cl.emissiveNode=color(0xffd9a4).mul(night).mul(.95)}return _cl};
// white wall washed by floodlights from below at night
let _fl;const flood=()=>{if(!_fl){_fl=mat.plaster(0xf5f3ef,.05);_fl.emissiveNode=color(0xffeed6).mul(night).mul(smoothstep(30,2,positionLocal.y)).mul(.3)}return _fl};
let _mg;const mag=()=>{if(!_mg){_mg=new T.MeshStandardNodeMaterial({color:0x46525e,roughness:.5});_mg.emissiveNode=color(0x5b6b7b).mul(night).mul(.45)}return _mg};
const pic=(k,u,v,w,h,x,y,z,W,H,ry=0,m=art(),TW=1024,TH=2048)=>{const g=new T.PlaneGeometry(W,H),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,(u+a.getX(i)*w)/TW,1-(v+(1-a.getY(i))*h)/TH);k.add(m,g,x,y+H/2,z,ry)};
const room=(k,i,x,y,z,W,H,ry=0)=>pic(k,i%4*256+2,(i>>2)*256+2,252,252,x,y,z,W,H,ry,inner(),1024,512);
const board=(k,i,...r)=>pic(k,i%2*512+2,1026+(i>>1)*176,508,172,...r),square=(k,i,...r)=>pic(k,i*256+2,1554,252,252,...r);
const poster=(k,i,...r)=>pic(k,i*256+2,2,252,252,...r),fascia=(k,i,...r)=>pic(k,i%2*512+2,257+(i>>1)*64,508,62,...r);
// Kit with a quick box: writes corners straight into one array per material and leaves out faces nobody sees
const FN=[[0,0,1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,-1]],FU=[[1,0,0],[0,0,-1],[0,0,1],[1,0,0],[1,0,0],[-1,0,0]],FV=[[0,1,0],[0,1,0],[0,1,0],[0,0,-1],[0,0,1],[0,1,0]],QC=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],FC=FN.map((n,f)=>QC.map(([a,b])=>[0,1,2].map(i=>n[i]+FU[f][i]*a+FV[f][i]*b)));
class Quick extends Kit{constructor(){super();this.q=new Map();this.back=true}
  box(m,x,y,z,w,h,d,ry=0,only=0){let l=this.q.get(m);if(!l)this.q.set(m,l={p:[],n:[],u:[]});const e=this.X.elements,c=ry?Math.cos(ry):1,s=ry?Math.sin(ry):0,W=w/2,H=h/2,D=d/2,{p,n,u}=l;y+=H;
    const ax=e[0]*c-e[8]*s,ay=e[1]*c-e[9]*s,az=e[2]*c-e[10]*s,bx=e[4],by=e[5],bz=e[6],cx=e[0]*s+e[8]*c,cy=e[1]*s+e[9]*c,cz=e[2]*s+e[10]*c,ox=e[0]*x+e[4]*y+e[8]*z+e[12],oy=e[1]*x+e[5]*y+e[9]*z+e[13],oz=e[2]*x+e[6]*y+e[10]*z+e[14];
    for(let f=0,F=only||(this.back?6:5);f<F;f++){if(f==4&&y-H<.02)continue;const N=FN[f],nx=ax*N[0]+bx*N[1]+cx*N[2],ny=ay*N[0]+by*N[1]+cy*N[2],nz=az*N[0]+bz*N[1]+cz*N[2];
      for(let i=0;i<6;i++){const v=FC[f][i],a=v[0]*W,b=v[1]*H,q=v[2]*D;p.push(ox+ax*a+bx*b+cx*q,oy+ay*a+by*b+cy*q,oz+az*a+bz*b+cz*q);n.push(nx,ny,nz);u.push(i==1||i==2||i==4?1:0,i==2||i>3?1:0)}}return this}
  done(q){for(const[m,l]of this.q){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(l.u,2));let b=this.b.get(m);if(!b)this.b.set(m,b=[]);b.push(g)}return super.done(q)}}
// ---- outline tools
const smooth=n=>new T.CatmullRomCurve3(FRONT.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal').getSpacedPoints(n).map(p=>[p.x,p.z]);
const inset=(p,d)=>p.map((b,i)=>{const n=p.length,a=p[(i+n-1)%n],c=p[(i+1)%n],N=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return[z/l,-x/l]},u=N(a,b),v=N(b,c),q=d/Math.max(.35,1+u[0]*v[0]+u[1]*v[1]);return[b[0]-(u[0]+v[0])*q*sg,b[1]-(u[1]+v[1])*q*sg]});
let sg=1;const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
const slab=(k,m,p,y,h)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1]))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);k.add(m,g,0,y,0)};
const face=(k,a,b,fn)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);k.at((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(z*sg,-x*sg),q=>fn(q,l))};
// block letters, plain
const word=(k,m,s,x,y,z,h,d=.35)=>{const t=h*.19,W={A:.86,E:.68,O:.96,N:.82,M:1,L:.64,I:.24,P:.7,H:.8,S:.68,T:.72,1:.36,8:.7,' ':.42},P=(a)=>new T.Shape(a.map(q=>new T.Vector2(q[0],q[1])));let w=0;for(const c of s)w+=W[c]*h+h*.17;x-=(w-h*.17)/2;
  for(const c of s){const q=W[c]*h,ex=(...ss)=>ss.forEach(o=>k.add(m,new T.ExtrudeGeometry(o,{depth:d,bevelEnabled:false,curveSegments:10}),x,y,z)),R=(a,b,e,f)=>P([[a,b],[a+e,b],[a+e,b+f],[a,b+f]]);
    if(c=='E')ex(R(0,0,t,h),R(t,0,q-t,t),R(t,h-t,q-t,t),R(t,h/2-t/2,q*.88-t,t));if(c=='L')ex(R(0,0,t,h),R(t,0,q-t,t));
    if(c=='A')ex(P([[0,0],[t*1.1,0],[q/2,h*.78],[q-t*1.1,0],[q,0],[q/2+t*.6,h],[q/2-t*.6,h]]),R(q*.24,h*.2,q*.52,t*.85));
    if(c=='N')ex(R(0,0,t,h),R(q-t,0,t,h),P([[t,h],[t,h-t*1.5],[q-t,0],[q-t,t*1.5]]));
    if(c=='M')ex(R(0,0,t,h),R(q-t,0,t,h),P([[t,h],[t,h-t*1.6],[q/2,h*.18],[q-t,h-t*1.6],[q-t,h],[q/2,h*.18+t*1.6]]));
    if(c=='I'||c=='1')ex(R(q/2-t/2,0,t,h));if(c=='1')ex(R(q/2-t*1.3,h-t*1.5,t*.8,t));if(c=='H')ex(R(0,0,t,h),R(q-t,0,t,h),R(t,h/2-t/2,q-2*t,t));if(c=='T')ex(R(q/2-t/2,0,t,h-t),R(0,h-t,q,t));
    if(c=='P')ex(R(0,0,t,h),R(t,h-t,q-t,t),R(t,h*.4,q-t,t),R(q-t,h*.4+t,t,h*.6-2*t));if(c=='S'||c=='8'){ex(R(0,0,q,t),R(0,h-t,q,t),R(0,h/2-t/2,q,t),R(0,h/2+t/2,t,h/2-t*1.5),R(q-t,t,t,h/2-t*1.5));if(c=='8')ex(R(q-t,h/2+t/2,t,h/2-t*1.5),R(0,t,t,h/2-t*1.5))}
    if(c=='O'){const o=new T.Shape();o.absellipse(q/2,h/2,q/2,h/2,0,6.2831);const i=new T.Path();i.absellipse(q/2,h/2,q/2-t,h/2-t,0,6.2831);o.holes.push(i);ex(o)}x+=q+h*.17}};
const P={cream:()=>mat.plaster(0xe9e1d0,.22),old:()=>mat.plaster(0xddd3bf,.42),white:()=>mat.plaster(0xf5f3ee,.08),yellow:()=>mat.flat(0xd9b02c,.7),red:()=>mat.flat(0x8f1d22,.3,.3),blue:()=>mat.flat(0x2b4a72,.3,.3),clear,flood,floor:()=>mat.flat(0xcbbfa8,.25),tan:()=>mat.plaster(0xb79f80,.3),dark:()=>mat.flat(0x2c2e30,.7),deck:()=>mat.stone(0x8b8a86),letter:()=>mat.lamp(0xefe6d4),steel:()=>mat.flat(0xc9cccd,.45,.4),leaf:()=>mat.flat(0x3f6a2c,.95),lamp:()=>mat.lamp(),glass:()=>mat.glass(0x26383f,.7),timber:()=>mat.flat(0x7f4d34,.75),slate:()=>mat.flat(0x5a6674,.6),lime:()=>mat.flat(0x7fb51f,.7),mag};
export function build(){const k=new Quick(),{cream,old,white,yellow,red,blue,clear,flood,floor,tan,dark,deck,letter,steel,leaf,lamp,glass,timber,slate,lime,mag}=Object.fromEntries(Object.entries(P).map(([a,f])=>[a,f()]));
  const curve=smooth(20).map(p=>L(...p)),rest=REST.map(p=>L(...p)),pts=[...curve,...rest];sg=area(pts)>0?1:-1;const N=pts.length;
  // masses: shops, set-back parking level, roof deck
  slab(k,cream,inset(pts,3.1),0,Y1);slab(k,cream,inset(pts,.7),Y1,Y2-Y1);slab(k,dark,inset(pts,3),Y2,Y3-Y2);slab(k,deck,inset(pts,.15),Y3,.45);
  let n=0;
  const line=(q,x,y,z,w,h)=>q.box(tan,x,y,z,w,h,.03,0,1);
  const lampW=(q,x,y)=>q.box(dark,x,y,.42,.16,.3,.2).box(lamp,x,y+.04,.53,.11,.22,.03);
  const upper=(q,x,w,kind,i,W=cream)=>{const H=4.85; // one storey of the service sides
    if(kind=='glass'){const a=w-1.3,h=3.5;q.box(W,x,Y1,-.35,w,.95,.7).box(W,x,Y1+.95+h,-.35,w,H-.95-h,.7);for(const s of[-1,1])q.box(W,x+s*(w/2-.325),Y1+.95,-.35,.65,h,.7).box(tan,x+s*(a/2+.09),Y1+.77,.05,.18,h+.36,.14);q.box(tan,x,Y1+.95+h,.05,a,.18,.14).box(tan,x,Y1+.78,.1,a+.5,.17,.4);q.box(glass,x,Y1+.95,-.3,a,h,.08);const n=Math.max(2,Math.round(a/1.7));for(let j=0;j<=n;j++)q.box(dark,x-a/2+j*a/n,Y1+.95,-.22,.07,h,.12);for(const y of[.95,2.15,4.38])q.box(dark,x,Y1+y,-.22,a,.07,.12);for(let j=0;j<n;j++)if((i*3+j)%4==1)q.box(old,x-a/2+(j+.5)*a/n,Y1+2.2,-.25,a/n-.1,2.15,.02)}
    else{q.box(W,x,Y1,-.35,w,H,.7);
    if(kind=='poster'){q.box(dark,x,Y1+.45,.1,w-1.3,4.4,.24);poster(q,i%4,x,Y1+.6,.24,w-1.6,4.1);for(const s of[-1,1])q.box(steel,x+s*(w/2-.68),Y1+.42,.15,.1,4.46,.3);q.box(steel,x,Y1+4.82,.15,w-1.2,.1,.3).box(steel,x,Y1+.36,.15,w-1.2,.1,.3);for(const s of[-.3,0,.3])q.box(steel,x+s*w,Y1+4.95,.5,.06,.06,.9).box(dark,x+s*w,Y1+4.9,.95,.44,.12,.22).box(lamp,x+s*w,Y1+4.86,.92,.36,.05,.16)}
    else if(kind=='fins'){q.box(tan,x,Y1+.25,.03,w-.5,H-.35,.08);for(let j=0,n=Math.round(w/.75);j<n;j++)q.box(W,x-w/2+(j+.5)*w/n,Y1+.2,.2,.16,H-.3,.44,0,3);q.box(tan,x,Y1+.12,.2,w-.3,.14,.5).box(tan,x,Y1+H-.24,.2,w-.3,.14,.5)}
    else{for(const y of[1.3,2.6,3.9])line(q,x,Y1+y,.005,w,.035);for(const t of[-.25,0,.25])line(q,x+t*w,Y1,.005,.035,H);if(i%3==1){q.box(dark,x,Y1+2,.02,1.8,1,.05);for(let j=0;j<6;j++)q.add(steel,new T.BoxGeometry(1.8,.14,.03),x,Y1+2.1+j*.16,.07,0,.6);q.box(steel,x,Y1+3,.1,2,.08,.2)}}}
    line(q,x-w/2,Y1,.006,.05,H)};
  const dummy=(q,x,z,m,ry=0)=>q.at(x,.17,z,ry,o=>{o.cyl(steel,0,0,0,.18,.03,.18,8).cyl(steel,0,0,0,.02,.8,.02,4).lathe(m,0,.72,0,[[.24,0],[.17,.3],[.13,.42],[.2,.62],[.19,.72],[.05,.79]],7).lathe(white,0,1.5,0,[[.04,0],[.05,.07],[.1,.15],[.1,.26],[.03,.33]],6);for(const s of[-1,1])o.add(m,new T.CylinderGeometry(.045,.035,.58,6),s*.25,1.18,0,0,0,s*.12)});
  const goods=[red,blue,yellow,white,tan,steel,letter,leaf];
  const shop=(q,x,w,i)=>{i=(i%8+8)%8;const a=w-1.2,cafe=i==2||i==5||i==7;
    for(const s of[-1,1])q.box(tan,x+s*(w/2-.3),0,-.3,.6,Y1,.8).box(deck,x+s*(w/2-.3),0,-.26,.66,.35,.86).box(cream,x+s*(w/2-.1),.1,-1.8,.2,Y1-.1,2.5);line(q,x-w/2+.3,2.2,.1,.6,.04);line(q,x-w/2+.3,3.9,.1,.6,.04);
    q.box(cream,x,4.5,-.35,w,Y1-4.5,.7).box(floor,x,.02,-1.6,w,.14,3).box(white,x,4.35,-1.8,w,.1,2.4);room(q,[0,1,2,3,4,5,4,5][i],x,.16,-3.05,w-.4,4.2);
    // glazing with a pair of doors
    q.box(clear,x,.2,-.45,a,3.35,.03);const n=Math.max(4,2*Math.round(a/3)),b=a/n;for(let j=0;j<=n;j++)q.box(dark,x-a/2+j*b,.16,-.45,.07,3.45,.12);q.box(dark,x,3.55,-.45,a,.1,.14).box(dark,x,2.55,-.45,a,.07,.1).box(dark,x,.14,-.45,a,.1,.12);
    for(const s of[-1,1])q.box(steel,x+s*.13,.95,-.35,.035,.75,.05).box(white,x+s*b*.55,1.35,-.42,b*.5,.12,.01).box(steel,x+s*b/2,.2,-.41,b-.1,.22,.02);q.box(dark,x,.155,.2,1.9,.03,1);
    q.box(dark,x,3.62,-.28,a,.94,.5);fascia(q,i,x,3.7,-.02,a-.16,.78);q.box(steel,x,3.6,.02,a,.06,.1).box(steel,x,4.52,.02,a,.06,.1);
    q.box(lamp,x-a*.27,4.28,-1.5,1.1,.06,.3).box(lamp,x+a*.27,4.28,-1.5,1.1,.06,.3);
    // what stands in the window
    if(cafe)for(const s of[-1,1]){const X=x+s*a*.32;q.cyl(dark,X,.16,-1.4,.03,.72,.03,6).cyl(tan,X,.86,-1.4,.36,.04,.36,12).cyl(dark,X,.16,-1.4,.22,.03,.22,10);for(const t of[-1,1])q.box(dark,X+t*.62,.55,-1.4,.4,.05,.4).box(dark,X+t*.8,.6,-1.4,.04,.45,.4).box(dark,X+t*.62,.16,-1.4,.3,.4,.04);q.cyl(dark,X,3,-1.4,.01,1.3,.01,4).lathe(lamp,X,2.8,-1.4,[[.16,0],[.12,.12],[.03,.2]],9)}
    else if(i%4==3){dummy(q,x-a*.34,-1.2,goods[i%5],.3);dummy(q,x-a*.22,-1.6,goods[(i+2)%5],-.2);dummy(q,x+a*.3,-1.2,goods[(i+3)%5],-.4);q.box(white,x+a*.38,.16,-1.6,.6,.5,.6)}
    else for(const s of[-1,1]){const X=x+s*a*.31,W=a*.26;for(let y=0;y<3;y++){q.box(white,X,.35+y*.5,-1.45,W,.04,.55);for(let j=0,m=Math.floor(W/.32);j<m;j++)q.box(goods[(i+j*3+y)%8],X-W/2+.18+j*.32,.39+y*.5,-1.35+(j%2)*.06,.23,.17+((j*5+y*3+i)%4)*.05,.13,0,4)}q.box(steel,X-W/2,.16,-1.45,.04,1.5,.55).box(steel,X+W/2,.16,-1.45,.04,1.5,.55)}};
  const ground=(q,x,w,kind,i)=>{if(kind=='shop')return shop(q,x,w,i);
    if(kind=='dock'){q.box(old,x,4.2,-.35,w,Y1-4.2,.7).box(old,x-w/2+.6,0,-.35,1.2,4.2,.7).box(old,x+w/2-.6,0,-.35,1.2,4.2,.7);q.box(steel,x,.95,-.45,w-2.5,3.2,.05);for(let j=0;j<16;j++)q.box(steel,x,.97+j*.2,-.41,w-2.5,.16,.05,0,5);q.box(deck,x,0,.4,w-1.6,.95,2.2).box(steel,x,4.4,1.1,w-.8,.14,3).box(dark,x,4.3,2.55,w-.8,.3,.08);for(const s of[-1,1])q.box(dark,x+s*(w/2-1.4),.2,1.55,.25,.7,.14).box(yellow,x+s*(w/2-.5),0,2.2,.24,1.1,.24).box(dark,x+s*(w/2-.5),.45,2.2,.26,.25,.26).add(steel,new T.BoxGeometry(.07,.07,2.9),x+s*(w/2-.7),4.95,1.1,0,.34);q.box(yellow,x,.9,1.46,w-1.7,.08,.08);for(let j=0;j<3;j++)q.box(deck,x+w/2-1,0,1.75+j*.28,1.1,.72-j*.24,.28);lampW(q,x-w/2+.5,3.4);q.box(tan,x+1.2,.95,.6,1.1,.75,.9).box(tan,x+.2,.95,.7,.7,.5,.6);return}
    q.box(old,x,0,-.35,w,Y1,.7).box(tan,x,0,-.3,w,.9,.78);line(q,x,2.4,.005,w,.035);line(q,x,3.9,.005,w,.035);line(q,x-w/2,.9,.006,.05,Y1-.9);
    q.box(steel,x,4.72,.1,w,.07,.07).box(dark,x,4.9,.08,w,.04,.04);q.box(deck,x,0,.95,w,.1,1.2);for(let j=0;j<Math.floor(w/1.1);j++)q.box(dark,x-w/2+.6+j*1.1,.09,1.25,.9,.02,.24);
    if(kind=='vent'){if(i%2){q.box(dark,x,2.5,.01,w*.46,1.5,.06);for(let j=0;j<9;j++)q.add(steel,new T.BoxGeometry(w*.46,.15,.03),x,2.58+j*.165,.08,0,.6);q.box(steel,x,2.42,.08,w*.5,.08,.2).box(steel,x,4,.08,w*.5,.08,.2)}
      else{q.box(steel,x-1.4,1.6,.45,.75,Y2-1.2,.7);for(let y=2;y<Y2;y+=2.4)q.box(steel,x-1.4,y,.45,.83,.07,.78);q.box(steel,x-1.4,.95,.9,.75,.7,1.6).box(deck,x-1.4,0,1,1.3,.95,1.7);for(let j=0;j<3;j++){const X=x+.6+j*1.1,y=1.5+(j%2)*.9;q.box(white,X,y,.25,.8,.56,.32).box(steel,X,y-.06,.2,.7,.06,.4).add(dark,new T.CylinderGeometry(.2,.2,.03,12),X-.12,y+.28,.41,0,Math.PI/2)}}}
    else{q.box(dark,x,.15,.06,1.9,2.3,.05).box(steel,x-.46,.18,.1,.84,2.2,.05).box(steel,x+.46,.18,.1,.84,2.2,.05).box(tan,x,2.42,.12,2.1,.12,.22);q.box(dark,x-.12,1.1,.15,.05,.3,.05).box(dark,x+.12,1.1,.15,.05,.3,.05).box(leaf,x,2.6,.1,.7,.24,.08).box(deck,x,0,.75,2.4,.15,1.3);lampW(q,x+1.7,2.9);
      for(const s of[-1,1])if(w>8){q.box(glass,x+s*w*.34,3,.0,1.5,.75,.08).box(tan,x+s*w*.34,2.9,.1,1.8,.1,.26).box(tan,x+s*w*.34,3.75,.08,1.7,.1,.2).box(dark,x+s*w*.34,3,.06,.05,.75,.06)}q.box(steel,x-2.4,.9,.18,.7,1.1,.26)}};
  const foot=(q,l)=>{q.box(deck,0,0,1.9,l,.15,3);for(let j=0,m=Math.round(l/1.5);j<m;j++)q.box(j%2?dark:yellow,-l/2+(j+.5)*l/m,0,3.45,l/m,.17,.16)};
  // parking level with sun slats, then parapet
  const park=(q,l,nb,slats)=>{const w=l/nb;q.mould(cream,0,Y4-.42,-.1,l,[[.02,0],[.1,.06],[.16,.2],[.16,.3]]);q.box(cream,0,Y2,-.3,l,.9,.75).box(cream,0,Y3-.35,-.3,l,Y4-Y3+.35,.42).box(tan,0,Y4,-.3,l+.1,.12,.62).box(tan,0,Y2-.12,0,l,.2,.55);
    for(let i=0;i<nb;i++){const x=-l/2+(i+.5)*w;q.box(cream,x-w/2+.25,Y2+.9,-.35,.5,Y3-Y2-1.1,.6);if(slats)for(let j=0;j<5;j++)q.add(steel,new T.BoxGeometry(w-.5,.26,.05),x+.25,Y2+1.2+j*.44,-.1,0,.55);if(i%2==0)q.box(lamp,x,Y3-.12,-1.7,1.3,.07,.16);if(!slats){q.box(steel,x,Y2+1.35,-.15,w-.5,.05,.05).box(steel,x,Y2+1.7,-.15,w-.5,.05,.05)}q.box(yellow,x-w/2+.25,Y2+.9,-.75,.52,.9,.25)}};
  const awning=(q,l)=>{q.box(white,0,4.95,1.2,l,.24,2.6).box(steel,0,4.88,2.52,l,.4,.08);const m=Math.max(1,Math.round(l/3));for(let j=0;j<m;j++)q.box(lamp,-l/2+(j+.5)*l/m,4.92,1.4,.34,.06,.34)};
  const trolley=(q,x,z,ry=0)=>q.at(x,.15,z,ry,o=>{for(const s of[-1,1]){o.box(steel,s*.25,.95,0,.02,.02,.85).box(steel,s*.24,.55,.03,.02,.02,.75).box(steel,s*.24,.15,.05,.03,.03,.8).box(steel,s*.24,.15,-.38,.025,.85,.025).box(steel,s*.25,.55,.4,.02,.42,.02).box(dark,s*.24,0,.4,.04,.13,.13).box(dark,s*.24,0,-.3,.04,.13,.13);for(const t of[.66,.77,.86])o.box(steel,s*.25,t,.02,.012,.012,.8)}o.box(steel,0,.55,.02,.48,.015,.76).box(steel,0,.95,.42,.5,.02,.02).box(steel,0,.75,.42,.5,.012,.012).box(letter,0,1,-.46,.54,.045,.045)});
  let seed=11;const R=()=>(seed=seed*16807%2147483647)/2147483647,TOP=18.8;
  // charcoal parapet band over every public front
  const band=(q,x,l)=>q.box(dark,x,TOP,-.2,l,Y4-TOP,.8).box(steel,x,Y4,-.2,l,.07,.9).box(cream,x,Y3,-.75,l,1.35,.3);
  // striped panels with a strip of parking openings
  const stripes=(q,x0,x1,bot=dark)=>{const l=x1-x0,x=(x0+x1)/2,O=16.05,o=1.25;q.box(flood,x,Y1,-.35,l,O-Y1,.7).box(flood,x,O+o,-.35,l,TOP-O-o,.7).box(bot,x,Y1-.2,.05,l,.95,.18);band(q,x,l);
    for(let y of[8.6,11.2,13.8])line(q,x,y,.004,l,.03);for(let c=x0;c<x1-.5;c+=4.8)q.box(flood,Math.min(c+.45,x1-.45),O,-.4,.9,o,.6);q.box(steel,x,O+.42,-.45,l,.06,.06).box(steel,x,O+.8,-.45,l,.06,.06);for(let c=x0+2.8;c<x1;c+=9.6)q.box(lamp,c,Y3-.12,-2,1.3,.07,.16);
    const C=[slate,slate,timber,tan,slate,steel,dark];for(let c=x0+.5;c<x1-1.2;){const w=.45+R()*.75,m=C[R()*7|0],t=R();q.box(m,c+w/2,Y1+.75,.045,w,(t<.3?TOP:O)-Y1-.75,.09,0,3);if(t>=.3&&t<.7)q.box(m,c+w/2,O+o,.045,w,TOP-O-o,.09,0,3);line(q,c+w+.6,Y1+.75,.004,.03,O-Y1-.75);c+=w+.5+R()*R()*3.4}};
  // folded triangles: corners of the grid stand out in turn, so light falls differently on each face
  const TM=[flood,flood,flood,steel,steel,tan,tan,timber];
  const fold=(q,x0,x1,y0,y1,rows)=>{const n=2*Math.max(1,Math.round((x1-x0)/5.4)),w=(x1-x0)/n,h=(y1-y0)/rows,P=(i,j)=>[x0+i*w,y0+j*h,.06+((i+j)%2?.34:0)];q.box(flood,(x0+x1)/2,y0,-.35,x1-x0,y1-y0,.7);
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);for(const t of(i+j)%2?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.flat(),3));q.add(TM[R()*8|0],g)}}};
  const fins=(q,x0,x1,y0,y1)=>{const l=x1-x0,n=Math.round(l/.46);q.box(cream,(x0+x1)/2,y0,-.35,l,y1-y0,.7).box(white,(x0+x1)/2,y1,.1,l,.26,.75).box(white,(x0+x1)/2,y0-.1,.1,l,.24,.7);for(const y of[y0+2.2,y0+4.4])q.box(steel,(x0+x1)/2,y,.06,l,.07,.1);for(let i=0;i<n;i++)q.box(timber,x0+(i+.5)*l/n,y0+.1,.24,.17,y1-y0-.1,.3,0,3)};
  const front=(q,x0,x1)=>{fins(q,x0,x1,Y1+.1,12.4);fold(q,x0,x1,12.66,TOP,2);band(q,(x0+x1)/2,x1-x0)};
  // brown wall under a white grid, as over both doors
  const grid=(q,w,y0,y1,z)=>{q.box(timber,0,y0,z-.2,w,y1-y0,.4);const n=Math.round(w/.98),m=Math.round((y1-y0)/1.02);for(let i=0;i<=n;i++)q.box(flood,-w/2+i*w/n,y0,z+.09,.09,y1-y0,.18,0,3);for(let j=0;j<=m;j++)q.box(flood,0,y0+j*(y1-y0)/m-.04,z+.08,w,.09,.14)};
  // planted wall: three metal troughs, thick with leaves
  const lg=mat.flat(0x35602c,.7),tuft=new T.OctahedronGeometry(1,0),green=(q,x,y,w,h)=>{q.box(steel,x,y-.1,.35,w+.2,.12,.8).box(steel,x,y+h,.35,w+.2,.1,.8).box(lg,x,y,.25,w,h,.5);for(let j=0;j<3;j++)q.box(dark,x,y+j*h/3,.8,w,.1,.12);const n=Math.round(w*h/.4);for(let i=0;i<n;i++){const a=.3+R()*.34;q.add(i%3?lg:leaf,tuft.clone().scale(a*1.2,a,.42),x-w/2+(i*.618%1)*w,y+(i+.5)/n*h,.6+R()*.18,0,0,R()*3)}};
  const J=curve.length;
  k.back=false;for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N],mx=(a[0]+b[0])/2;face(k,a,b,(q,l)=>{const e=i-J+1; // e below 0 = curved front, then the straight sides in turn
    if(e<0){const hid=mx>-36&&mx<-12;if(!hid){shop(q,0,l,i);awning(q,l);foot(q,l)}front(q,-l/2,l/2);return}
    const back=e>=3&&e<=10,pub=!back&&e!=11,nb=Math.max(1,Math.round(l/(pub?8.6:9.4))),w=l/nb;
    for(let j=0;j<nb;j++){const x=-l/2+(j+.5)*w,f=j%4;if(e==12&&x>-14&&x<1)continue;
      ground(q,x,w,l<14?'wall':e==12?(j>8&&f%2?'wall':'shop'):pub?(e==2&&j>2?'vent':'shop'):e==5&&f<3||e==9&&f==1?'dock':f==1||f==3?'vent':'wall',j+e);
      if(back){upper(q,x,w,l<14?'wall':f==2?'fins':f==0&&e%2?'glass':'wall',j+e,old);q.at(0,4.85,0,0,()=>upper(q,x,w,l<14?'wall':f==3?'fins':f==1&&e%2?'glass':'wall',j+e+1,old))}}
    if(back)park(q,l,nb,e%2);
    if(pub){if(e!=12)awning(q,l);foot(q,l)}
    if(e==0||e==1||e==2)stripes(q,-l/2,l/2);
    if(e==0){green(q,8,9,20,4.6);square(q,3,-14,9,.2,5,5)}if(e==1)for(let j=0;j<3;j++)square(q,j,-14+j*14,8.4,.2,5.4,5.4);
    if(e==11){stripes(q,-l/2,-l/2+31);const x0=-l/2+31,L2=l-31;q.box(flood,x0+L2/2,Y1,-.35,L2,10.65,.7).box(flood,x0+L2/2,17.3,-.35,L2,Y4-17.3,.7).box(tan,x0+L2/2,Y4,-.3,L2,.1,.8);for(let j=0;j*7<L2;j++)q.box(flood,x0+Math.min(L2-1.2,j*7+1.2),16.05,-.4,2.4,1.25,.6);for(const y of[8.6,11.2,13.8])line(q,x0+L2/2,y,.004,L2,.03);for(let c=x0;c<l/2;c+=4.7)line(q,c,Y1,.004,.03,10.6);
      green(q,x0+13,10,20,4.8);for(let j=0;j<4;j++){const x=x0+30+j*9;if(x>l/2-2)break;q.box(glass,x,12.4,.02,1.1,1.5,.06).box(tan,x,12.25,.12,1.4,.12,.26).box(tan,x,13.9,.1,1.4,.1,.22)}}
    if(e==12){const E=l/2;stripes(q,1,E);
      for(let j=0;j<4;j++){const x=E-7.4-(j%2?0:11.2),y=j<2?16.9:12.1;q.box(dark,x,y-.08,.2,11.1,3.76,.24);board(q,j,x,y,.34,10.9,3.6);for(const t of[-3.4,0,3.4])q.box(steel,x+t,y-.5,.75,.06,.06,1).box(dark,x+t,y-.55,1.25,.42,.14,.22).box(lamp,x+t,y-.41,1.25,.34,.04,.16)}
      green(q,E-48,10.2,33,4.9);
      // doors of the department store under the gridded wall
      q.at(-6.5,0,0,0,o=>{o.box(white,0,Y1-.4,-1.8,13.4,16.6,5.6).box(dark,-6.5,0,.8,.6,21.9,.8).box(dark,6.5,0,.8,.6,21.9,.8).box(white,0,20.6,.75,12.4,1.4,.8);grid(o,12.4,Y1,20.6,1.05);word(o,letter,'STATION 18',0,9.4,1.3,1.25,.25);
        for(const s of[-1,1])o.box(tan,s*6.4,0,-1.2,1,Y1,4);o.box(floor,0,.02,-1.2,12,.14,4).box(clear,0,.16,-.4,11.8,5,.03);for(let j=0;j<=6;j++)o.box(steel,-5.9+j*1.967,.16,-.36,.09,5,.14);for(const y of[2.7,4.6])o.box(steel,0,y,-.36,11.8,.1,.12);for(const t of[-1,1])o.box(steel,t*.2,.95,-.22,.05,.9,.06);room(o,4,-3,.16,-3.02,6,5);room(o,3,3,.16,-3.02,6,5);dummy(o,-4.2,-1.5,red,.2);dummy(o,4.2,-1.5,blue,-.2);dummy(o,2.6,-1.8,tan,0);for(const t of[-3,0,3])o.box(lamp,t,5,-1.6,1.4,.06,.3);
        o.box(white,0,4.9,5.4,13.6,.35,8.4).box(steel,0,4.84,9.6,13.6,.46,.1).box(deck,0,0,5.4,14,.14,9.4);for(const s of[-1,1])for(const z of[4,8.6])o.cyl(steel,s*5.6,.1,z,.16,4.85,.16,10).box(deck,s*5.6,.1,z,.6,.5,.6);for(let j=0;j<6;j++)o.box(lamp,-4+j%3*4,4.86,j<3?4:7.4,.5,.05,.5);for(let j=0;j<7;j++)o.box(white,-3+j,.012,12.2,.5,.012,3.6);for(let j=0;j<7;j++)trolley(o,-5.6+j*.27,2.6,Math.PI/2);for(let j=0;j<2;j++)o.box([blue,yellow][j],4+j*1.05,.14,1.9,.95,2.1,.6).box(glass,4+j*1.05,1.25,2.21,.5,.36,.03).box(steel,4+j*1.05,1,2.28,.6,.08,.18)});
      // stair tower in its charcoal frame, with a lime box on the roof behind
      q.at(-22.2,0,0,0,o=>{o.box(flood,0,Y1,-1.6,18.2,16.2,4.6).box(dark,0,21.6,-1.6,18.6,.9,5);for(const s of[-1,1])o.box(dark,s*8.9,Y1,-1.55,.9,16.4,4.9);for(const[x,w,m]of[[-6,.9,slate],[-3.6,1.5,tan],[2.4,.7,timber],[5.2,1.6,slate],[7,.6,steel]])o.box(m,x,Y1,.72,w,16.2,.1);for(const y of[8.6,11.2,13.8,16.4,19])line(o,0,y,.703,17,.03);for(let j=0;j<6;j++)o.box(dark,-.6,6.3+j*2.5,.74,1.4,1.5,.1).box(glass,-.6,6.38+j*2.5,.8,1.24,1.34,.05).add(steel,new T.BoxGeometry(1.2,.04,.5),-.6,7.1+j*2.5,1,0,.5);o.box(dark,0,Y1-.2,.72,18.2,.8,.12)});
      q.back=true;q.box(lime,-14,Y3+.4,-9.5,12,4.3,9).box(dark,-14,Y3+2.6,-4.96,5,.9,.1);q.back=false;
      const F0=-31.4;fold(q,F0-9.4,F0,Y1+.4,TOP,5);band(q,F0-4.7,9.4);q.box(white,F0-9.4,Y1,.1,.3,TOP-Y1,.7);front(q,-E,F0-9.5);
      q.box(dark,F0-18.4,17.1,.1,17,Y4-17.1+.1,.75);word(q,letter,'STATION 18',F0-18.4,17.7,.48,1.75,.3);for(let j=0;j<3;j++){q.box(steel,F0-13-j*7.2,7.2,.42,4.9,4.9,.14);square(q,j,F0-13-j*7.2,7.3,.5,4.7,4.7)}
      q.at(-E+20,0,0,0,()=>awning(q,40))}
    if((back||e==11)&&l>8){const m=Math.max(1,Math.round(l/14));for(let j=0;j<m;j++){const x=-l/2+Math.round((j+.5)*l/m/w)*w+(e==5?.35:0);if(x>l/2-.5)continue;q.cyl(steel,x,.1,.3,.09,Y2+.4,.09,7).box(steel,x,Y2+.35,.25,.4,.35,.35);for(let y=1.5;y<Y2;y+=2.4)q.box(steel,x,y,.2,.28,.06,.3)}}n++})}k.back=true;
  // ---- department store front: white tower block and long porch
  // covered walk beside the car park road, on its mapped place
  k.at(94.5,0,24.2,0,q=>{q.box(steel,0,3.05,0,35,.14,4.9).box(white,0,3.19,0,35.2,.08,5.1).box(deck,0,0,0,35,.12,4.7);for(let i=0;i<8;i++)for(const s of[-1,1])q.box(steel,-16.4+i*4.7,.1,s*1.9,.12,3,.12);for(let i=0;i<8;i++)q.box(steel,-16.4+i*4.7,2.9,0,.1,.14,4.6).box(lamp,-14+i*4.7,3,0,1,.05,.14);for(let i=0;i<3;i++)q.box(tan,-10+i*10,.5,-1.6,2.6,.08,.5).box(dark,-11+i*10,.12,-1.6,.08,.4,.4).box(dark,-9+i*10,.12,-1.6,.08,.4,.4)});
  // ---- main entrance: gridded wall under a high slab roof on two tall columns, long wave canopy in front
  const en=L(-256,5717.6),tube=(m,r,h,n=14)=>new T.CylinderGeometry(r,r,h,n);k.at(en[0],0,en[1],0,q=>{const W=24;
    q.box(white,0,5.2,-7,W+1.6,15.4,13.6);for(const s of[-1,1])q.box(white,s*(W/2+.4),0,-6.9,.8,20.6,14.2).box(dark,s*(W/2+1),5.4,-5,.6,15.2,8);
    grid(q,W-1,Y1,18.5,.3);q.box(flood,0,18.5,.2,W,2.2,.7);board(q,4,-5.4,18.75,.57,9.4,1.5);
    q.at(0,0,.45,0,()=>green(q,0,6.6,W-1.4,3.6));for(const x of[-7.5,-5.2,5.2,7.5])q.box(white,x,5.6,.55,1,1,.3).box(white,x,10.3,.55,1,2.2,.3);
    word(q,letter,'STATION 18',0,13.2,.6,2,.3);for(let i=0;i<4;i++)q.box(lamp,-9+i*6,20.75,1.2,.5,.08,.5);
    // roof slab, tilted up to the front
    q.add(white,new T.BoxGeometry(35,.35,14.5),0,21.75,1.5,0,-.05).add(steel,new T.BoxGeometry(35.6,.75,15),0,22.3,1.5,0,-.05);for(let i=0;i<13;i++)q.add(dark,new T.BoxGeometry(.04,.77,15.04),-17+i*2.83,22.3,1.5,0,-.05);for(let i=0;i<8;i++)q.box(lamp,-14+i*4,21.68,4.6,.4,.06,.4);
    for(const s of[-1,1]){const x=s*13.8,z=6;q.cyl(white,x,0,z,.62,18.4,.62,18).cyl(deck,x,0,z,.85,.7,.85,18);for(let y=2.3;y<18;y+=2.3)q.cyl(steel,x,y,z,.635,.05,.635,18);for(const t of[-1,1])q.add(white,tube(0,.17,3.9,8),x+t*.95,20,z,0,0,-t*.5)}
    // ground floor: glass, doors and the hall behind
    q.box(floor,0,.03,-4,W,.13,9).box(clear,0,.15,-.6,W-.4,5.1,.04);for(let i=0;i<=10;i++)q.box(steel,-11.8+i*2.36,.15,-.5,.1,5.1,.26);for(const y of[2.8,4.7])q.box(steel,0,y,-.52,W-.4,.1,.2);for(let i=-1;i<2;i++){const x=i*2.36;q.box(dark,x,.15,-.55,.06,2.6,.1);for(const s of[-1,1])q.box(steel,x+s*.22,.95,-.42,.05,.9,.07).box(white,x+s*.6,1.45,-.57,.7,.14,.01)}q.box(dark,0,.16,.7,7.4,.03,1.9);
    for(let i=0;i<4;i++)room(q,[3,2,7,1][i],-9+i*6,.16,-8.3,5.9,5);for(const s of[-1,1])q.box(tan,s*3.2,.16,-5.4,2.4,1.05,.8).box(white,s*3.2,1.21,-5.4,2.6,.05,1);for(let i=0;i<5;i++)q.box(lamp,-9+i*4.5,5.1,-3.4,1.4,.06,.4).cyl(white,-9+i*4.5,.16,-6.6,.3,5,.3,12);
    for(const s of[-1,1])q.pot(s*9.6,.16,1.6,1.8,0x8a8478).pot(s*6.6,.16,1.2,1.4,0x8a8478).cyl(steel,s*5,.16,1.2,.24,.85,.24,14).cyl(dark,s*5,1,1.2,.25,.08,.2,14);
    q.box(deck,0,0,3.4,30,.15,6);for(let j=0;j<20;j++)for(const s of[-1,1])q.box(j%2?dark:yellow,s*(5+(j+.5)*.5),0,6.4,.5,.17,.16);
    // wave canopy: one long curve from the doors out over the drop-off lane
    const Yc=z=>4.55+2.1*Math.sin(Math.PI*Math.min(1,Math.max(0,(z-1)/27)))**1.3-(z>28?(z-28)*.012:0),S0=[];for(let i=0;i<=26;i++)S0.push([1+i*45/26,Yc(1+i*45/26)]);
    const sh=new T.Shape([...S0.map(p=>new T.Vector2(-p[0],p[1])),...S0.slice().reverse().map(p=>new T.Vector2(-p[0],p[1]+.62))]),cg=new T.ExtrudeGeometry(sh,{depth:10.4,bevelEnabled:false});cg.rotateY(Math.PI/2);cg.translate(-5.2,0,0);q.add(white,cg);
    for(let i=1;i<S0.length-1;i+=1)for(const s of[-1,1])q.box(steel,s*5.215,S0[i][1]+.02,S0[i][0],.02,.58,.05);
    for(const z of[3.2,19,31,43])for(const s of[-1,1]){const h=Yc(z)+.1;q.add(white,tube(0,.17,h*1.06,10),s*3.6,h/2,z,0,0,s*-.3).box(deck,s*2.7,0,z,.7,.35,.7)}
    for(let i=0;i<10;i++)for(const s of[-1,1]){const z=4+i*4.4;q.cyl(dark,s*2.2,Yc(z)-.3,z,.2,.3,.1,10).cyl(lamp,s*2.2,Yc(z)-.33,z,.17,.04,.17,10)}
    q.box(deck,0,0,29.6,10,.15,34);for(let i=0;i<4;i++)for(const s of[-1,1])q.box(tan,s*3.9,.5,17+i*8.4,.5,.08,2.4).box(dark,s*3.9,.15,16.1+i*8.4,.4,.36,.08).box(dark,s*3.9,.15,17.9+i*8.4,.4,.36,.08);for(let j=0;j<7;j++)q.box(white,-3+j,.012,8.6,.5,.012,3.6)});
  // ---- hedges behind low stone walls, palms, sails on leaning poles and green leaf figures over the play corner
  const palm=(x,z,h=4.6,y=0)=>k.at(x,y,z,x*7%6,q=>{q.cyl(tan,0,0,0,.17,h*.72,.1,8).cyl(leaf,0,h*.72,0,.1,h*.16,.07,8);for(let i=0;i<9;i++){const g=new T.PlaneGeometry(.75,2.5,2,4),p=g.attributes.position;for(let j=0;j<p.count;j++){const t=p.getY(j)/2.5+.5,a=p.getX(j);p.setXYZ(j,a*Math.sin(.35+t*2.6),t*1.5-t*t*1.55-Math.abs(a)*.45,t*2.1)}g.computeVertexNormals();const b=g.clone();b.index.array.reverse();b.computeVertexNormals();q.add(i%2?lg:leaf,g,0,h*.86,0,i*.698).add(i%2?lg:leaf,b,0,h*.86,0,i*.698)}});
  const hedge=(x,z,l,ry=0)=>k.at(x,0,z,ry,q=>{q.box(tan,0,0,0,l,.62,1.7).box(tan,0,.6,0,l+.1,.08,1.85).box(leaf,0,.6,0,l-.3,.75,1.25);for(let i=0,m=Math.round(l/.62);i<m;i++)q.add(i%3?lg:leaf,tuft.clone().scale(.48,.34,.6),-l/2+.4+i*(l-.8)/m,1.22+(i*7%5)*.04,(i%2-.5)*.5,i)});
  hedge(13,31.6,37);hedge(-44,46,7,.75);hedge(114,18.6,9);for(let i=0;i<7;i++)palm(-4+i*5.8,i%2?29.2:28.4,4.4+i%3*.5);palm(-41,40,4.8);palm(-47,46.5,4.4);palm(-52,51,5);
  const sail=(x,z,w,d)=>k.at(x,0,z,0,q=>{const H=[5.6,3.4,5.2,3.2],P=[[-w,-d],[w,-d],[w,d],[-w,d]],n=8,v=[],at=(u,t)=>{const y=(H[0]*(1-u)+H[1]*u)*(1-t)+(H[3]*(1-u)+H[2]*u)*t,b=.86-.5*(u*(1-u)+t*(1-t))*0;const X=(-w+2*w*u)*(1-.35*4*t*(1-t)*Math.abs(2*u-1)*.6),Z=(-d+2*d*t)*(1-.35*4*u*(1-u)*Math.abs(2*t-1)*.6);return[X,y,Z]};
    const M=new Map();for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=at(i/n,j/n),b=at((i+1)/n,j/n),c=at((i+1)/n,(j+1)/n),e=at(i/n,(j+1)/n),m=(i==1||i==5)&&(j==2||j==5)?red:(i==3||i==6)&&(j==2||j==5)?leaf:cream;let l=M.get(m);if(!l)M.set(m,l=[]);l.push(...a,...e,...c,...a,...c,...b,...a,...c,...e,...a,...b,...c)}for(const[m,l]of M){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l,3));q.add(m,g)}
    P.forEach((p,i)=>{const h=H[i]+.5,s=Math.sign(p[0]),t=Math.sign(p[1]);q.add(white,tube(0,.16,h*1.05,12),p[0]+s*.5,h/2,p[1]+t*.25,0,t*-.06,s*.13).cyl(deck,p[0]+s*.9,0,p[1]+t*.4,.4,.2,.4,12)})});
  sail(5,24.6,6,3.2);sail(21,24.6,6.4,3.2);
  for(let i=0;i<6;i++){const x=1+i*4.9,h=2.4+i%3*.7,z=22.6+i%2*2.6;k.cyl(dark,x,0,z,.05,h,.04,6);const g=new T.SphereGeometry(.62,10,6).scale(1,.13,1.35);k.add(leaf,g,x,h+.1,z+.3,i*1.1,.75)}k.box(floor,13,0,24.6,36,.13,9);for(let i=0;i<4;i++)k.box([yellow,red,blue,leaf][i],3+i*6.4,.13,24.4,1.5,.5,1.1).cyl([red,blue,leaf,yellow][i],4.3+i*6.4,.13,25.2,.42,.8,.42,14);
  // ---- car park shelters: long low curved metal roofs on central posts, between the mapped lanes
  const shel=(x,z,l,w=10.4,cars=1)=>k.at(x,0,z,0,q=>{const o=[],m=8;for(let i=0;i<=m;i++){const u=i/m*2-1;o.push([u*w/2,3.35-u*u*.75])}const g=new T.ExtrudeGeometry(new T.Shape([...o.map(p=>new T.Vector2(...p)),...o.slice().reverse().map(p=>new T.Vector2(p[0],p[1]+.07))]),{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);q.add(slate,g);for(const s of[-1,1])q.box(dark,s*w/2,2.45,0,.14,.2,l);
    const n=Math.round(l/5.2);for(let i=0;i<=n;i++){const Z=-l/2+.3+i*(l-.6)/n;q.box(steel,0,0,Z,.18,3.2,.18).box(steel,0,2.62,Z,w-.4,.09,.09);for(const s of[-1,1]){q.add(steel,new T.BoxGeometry(2.5,.07,.07),s*1.15,2.15,Z,0,0,s*.72);for(let j=1;j<4;j++)q.box(steel,s*j*1.2,2.66,Z,.05,.6-j*.12,.05)}q.box(yellow,0,0,Z,.3,.9,.3)}
    for(let i=0;i<=l/2.6;i++)for(const s of[-1,1])q.box(white,s*2.6,.012,-l/2+i*2.6,4.9,.012,.11,0,4);if(cars)for(let i=0;i<l/2.6-1;i++)for(const s of[-1,1])if(R()<.3)q.at(s*2.7,.02,-l/2+1.3+i*2.6,s*Math.PI/2,()=>auto(car[R()*7|0],0,0,1,0));for(let i=0;i<l/7.8;i++)q.box(lamp,0,3.05,-l/2+4+i*7.8,.2,.07,1.2)});
  // ---- ramp up the north side to the parking floor
  {const z0=14,z1=-86,h=Y2+.3,len=z0-z1,a=Math.atan2(h,len),m=Math.hypot(h,len),x=139.6;k.add(deck,new T.BoxGeometry(6.2,.5,m),x,h/2-.2,(z0+z1)/2,0,a);for(const s of[-1,1])k.add(cream,new T.BoxGeometry(.24,1.5,m),x+s*3.1,h/2+.35,(z0+z1)/2,0,a).add(steel,new T.BoxGeometry(.06,.06,m),x+s*3.1,h/2+1.7,(z0+z1)/2,0,a);k.add(yellow,new T.BoxGeometry(.12,.52,m),x,h/2-.195,(z0+z1)/2,0,a);
    for(let i=1;i<40;i++){const t=i/40;k.box(steel,x+3.1,h*t+1,z0-len*t,.05,.75,.05)}for(let i=1;i<12;i++){const t=i/12;k.box(cream,x,0,z0-len*t,i<4?5.8:.9,h*t-.35,i<4?len/12:.9);if(i>3)k.box(cream,x,h*t-1,z0-len*t,6,.6,.8)}
    k.box(deck,133.4,Y2-.1,-92,18.6,.5,12).box(cream,133.4,Y2+.3,-98,18.8,1.2,.25).box(cream,142.7,Y2+.3,-92,.25,1.2,12.2).box(steel,133.4,Y2+1.9,-98,18.8,.06,.06).box(cream,141.8,0,-97,.9,Y2,.9).box(cream,133,0,-97.2,.9,Y2,.9).box(cream,141.8,0,-87.4,.9,Y2,.9);
    k.at(x,0,z0-3.5,0,q=>{q.box(steel,-3.3,0,0,.16,4.6,.16).box(steel,3.3,0,0,.16,4.6,.16).box(steel,0,4.5,0,6.8,.16,.16);pic(q,770,770,252,252,0,3.1,.1,1.5,1.5)});
    k.at(145,0,20,.5,q=>{q.box(white,0,0,0,2.4,4.6,.4).box(letter,0,4.6,0,2.4,.15,.42);for(const t of[0,Math.PI]){board(q,5,0,1.4,t?-.21:.21,2.2,.8,t);pic(q,514,770,252,252,0,2.5,t?-.21:.21,1.7,1.7,t)}})}
  // small shop pavilion by the north-east corner
  k.at(126,0,26,0,q=>{q.box(white,0,0,-.3,13,3.6,6.6).box(dark,0,3.6,0,14,.4,8);for(let i=0;i<3;i++){q.box(glass,-4.2+i*4.2,.4,3.02,3.6,2.4,.08).box(dark,-4.2+i*4.2,.4,3.08,.07,2.4,.06);fascia(q,i*2,-4.2+i*4.2,2.95,3.09,3.6,.5)}q.box(deck,0,0,3.9,13.6,.12,1.8)});
  // ---- sign cube on its louvred base over the north-east corner
  k.at(125.5,Y3+.4,7,0,q=>{q.box(steel,0,0,0,9.6,4.6,9.6);for(let i=0;i<12;i++)q.box(slate,0,.15+i*.37,0,9.75,.12,9.75);q.box(mag,0,4.6,0,10.8,9,10.8).box(dark,0,4.45,0,11,.18,11);for(const[r,d]of[[0,5.4],[Math.PI/2,5.4]])q.at(0,0,0,r,o=>{word(o,letter,'STATION',0,9.9,d,1.5,.22);word(o,letter,'18',0,6,d,2.9,.22);o.box(dark,0,3.1,7.2,13.6,.14,.5).box(dark,0,3.1,6.2,13.6,.12,.14);for(let i=0;i<7;i++)o.add(dark,new T.BoxGeometry(.12,.12,3),-6+i*2,2.75,6,0,-.25).box(dark,-6+i*2,3.2,7.4,.34,.3,.3).box(lamp,-6+i*2,3.5,7.3,.26,.04,.22)})});
  // ---- outdoor tables along the south wing
  const under=new T.ConeGeometry(1.48,.55,8,1,true);under.index.array.reverse();face(k,pts[J-1],pts[J],(q,l)=>{q.box(deck,0,0,3.4,l,.14,6.4);for(let i=0;i<16;i++)if(i%4)q.rail(dark,-l/2+7+i*2.7,.14,7.2,2.5,.9,0,.16);for(let i=0;i<8;i++){const x=-l/2+7.5+i*5.4;q.cyl(steel,x,.1,4.6,.05,2.5,.05,6).cyl(steel,x,.8,4.6,.5,.05,.5,10);q.add(i%2?leaf:cream,new T.ConeGeometry(1.5,.55,8),x,2.75,4.6);q.add(dark,under,x,2.7,4.6);for(const s of[-1,1])q.box(dark,x+s*.85,.14,4.6,.42,.45,.42).box(dark,x+s*1.05,.55,4.6,.06,.5,.42)}for(let i=0;i<5;i++)q.box(tan,-l/2+10+i*8,0,6.4,3.4,.55,.8).box(leaf,-l/2+10+i*8,.5,6.4,3.1,.5,.6)});
  // ---- roof parking: painted bays, cars, lift lobbies, lamps, cooling plant
  const top=Y3+.45,inn=inset(pts,5),inside=(x,z)=>{let c=0;for(let i=0,j=inn.length-1;i<inn.length;j=i++){const a=inn[i],b=inn[j];if(a[1]>z!=b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const cores=[[52,-36],[-20,-36],[-112,22]],plant=x=>x>86,car=[white,dark,steel,red,white,blue,steel];let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const Sh=(p,w)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(a=>new T.Vector2(...a))),{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);return g},bod=Sh([[-2.1,.28],[2.1,.28],[2.15,.62],[1.9,.86],[1,.95],[-1.75,1],[-2.12,.9]],1.7),cab=Sh([[-1.7,.98],[1.05,.93],[.35,1.4],[-1.2,1.42]],1.46),rf=Sh([[-1.22,1.4],[.36,1.38],[.28,1.45],[-1.1,1.47]],1.36),wh=new T.CylinderGeometry(.31,.31,1.76,8).rotateZ(Math.PI/2);
  const auto=(m,x,z,s,y=top)=>k.at(x,y,z,s>0?0:Math.PI,o=>{o.add(m,bod).add(dark,cab).add(m,rf);for(const b of[-1.32,1.3])o.add(dark,wh,0,.31,b);for(const a of[-1,1]){o.box(lamp,a*.62,.66,-2.1,.34,.13,.08).box(red,a*.66,.7,2.1,.3,.14,.06).box(m,a*.86,.98,-.75,.16,.1,.1)}o.box(white,0,.5,2.12,.5,.12,.03)});
  for(let r=0;r<9;r++){const z=-78+r*16.4;for(let x=-168;x<130;x+=2.6){const ok=z=>inside(x,z)&&inside(x+2.6,z)&&!cores.some(c=>Math.abs(x+1.3-c[0])<9&&Math.abs(z-c[1])<8)&&!(x>76&&z<-22);for(const s of[-1,1])if(ok(z+s*4.8)&&ok(z)){const g=new T.PlaneGeometry(.12,4.6);g.rotateX(-Math.PI/2);k.add(white,g,x,top+.02,z+s*2.4);if(rnd()<.045){const m=car[rnd()*7|0],q=z+s*2.5;auto(m,x+1.3,q,s)}}}
    for(let x=-156+r%2*14;x<125;x+=38)if(inside(x,z)&&!(x>76&&z<-22)&&!cores.some(c=>Math.hypot(x-c[0],z-c[1])<12))k.cyl(steel,x,top,z,.09,6.2,.06,6).box(steel,x,top+6.1,z,.12,.1,3.4).box(lamp,x,top+6,z-1.5,.3,.1,.7).box(lamp,x,top+6,z+1.5,.3,.1,.7)}
  for(const[x,z]of cores)k.at(x,top,z,0,q=>{q.box(white,0,0,0,12,4.2,8).box(tan,0,4.2,0,13.4,.35,9.6).box(glass,0,.1,4.02,6,2.9,.1).box(dark,0,.1,4.08,.08,2.9,.08).box(white,0,3.1,5.4,8,.2,3).box(deck,3,4.55,-1,4,1.4,3);q.box(steel,-3.4,4.55,0,1.6,1.1,1.6);pic(q,512,768,256,256,-4.6,1.2,4.03,1.7,1.7)});
  k.at(106,top,-50,0,q=>{for(const[x,z,w,d]of[[0,-24.5,36,.2],[0,20,36,.2],[-18,-2,.2,45]])q.box(steel,x,0,z,w,2.6,d);for(let i=0;i<4;i++)q.box(steel,-10+i*7,0,-14,5,3,5).cyl(dark,-10+i*7,3,-14,1.7,.5,1.7,14).box(tan,-10+i*7,0,2,5.4,1.7,3.2).box(steel,-10+i*7,.5,-6,1,1,11);for(const s of[-1,1])q.cyl(steel,s*7,0,12,2.2,3.2,2.2,16)});
  shel(15.8,65,46);shel(34.6,65,46);shel(52.6,65,46);
  face(k,pts[J+4],pts[J+5],(q,l)=>{const w=l/Math.round(l/9.4),x=-l/2+w*1.5;q.at(x,0,6.6,0,o=>{o.box(white,0,1,0,2.4,2.5,5.6).box(dark,0,.65,.8,2.1,.35,7.4).box(blue,0,.8,4,2.3,1.9,1.9).box(glass,0,1.75,4.96,2,.75,.04).box(steel,0,.6,5,2.3,.35,.1);for(const s of[-1,1])o.box(lamp,s*.85,.95,4.97,.35,.2,.04).box(glass,s*1.16,1.75,4.2,.03,.7,1).cyl(steel,s*.6,1.05,-2.82,.02,2.3,.02,5);for(const s of[-1,1])for(const z of[-1.6,3.7])o.add(dark,new T.CylinderGeometry(.46,.46,.35,14).rotateZ(Math.PI/2),s*1,.46,z)});for(let i=0;i<3;i++)q.box(leaf,-l/2+w*4.6+i*1.5,.15,2.2,1.2,1.1,.9).add(dark,new T.BoxGeometry(1.26,.08,1),-l/2+w*4.6+i*1.5,1.3,2.2,0,.1)});
  const o=k.done();for(const m of o.children)if(m.material==_cl)m.castShadow=false;return o}
export function far(){const k=new Kit(),f=[0,1,2,3,4,6].map(i=>FRONT[i]),p=[...f,...REST.filter((q,i)=>i!=4&&i!=6&&i!=7)].map(q=>L(...q)),b=(m,x,y,z,a,h,d)=>k.box(m,x,y,z,a,h,d),M=Object.fromEntries(Object.entries(P).map(([a,f])=>[a,f()]));sg=area(p)>0?1:-1;
  slab(k,M.dark,inset(p,.5),0,Y1);slab(k,M.white,p,Y1,18.8-Y1);slab(k,M.dark,p,18.8,Y4-18.8);const g=new T.ShapeGeometry(new T.Shape(inset(p,.5).map(q=>new T.Vector2(q[0],-q[1]))));g.rotateX(-Math.PI/2);k.add(M.deck,g,0,Y4+.03,0);
  const e=L(-256,5717.6),x=e[0],z=e[1];b(M.white,x,5,z-7,25,16,14);b(M.timber,x,5.4,z+.1,23,13,.4);b(M.white,x,21.6,z+1.5,35.5,1,15);b(M.white,x,5,z+24,10,.7,45);for(const s of[-1,1])b(M.white,x+s*13.8,0,z+6,1.2,21.6,1.2);
  b(M.timber,59,5.4,14.5,12.4,16.4,6);b(M.lime,51.5,19,6,12,4.4,9);b(M.leaf,102,10.2,16.3,33,4.9,.8);b(M.timber,15,5.5,16.2,37,7,.4);b(M.mag,125.5,23.7,7,10.8,9,10.8);b(M.steel,125.5,20,7,9.6,3.7,9.6);
  k.add(M.deck,new T.BoxGeometry(6.2,1.6,101),139.6,7.8,-36,0,.152);return k.done(false)}
