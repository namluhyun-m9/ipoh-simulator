// Kong Heng block, Old Town. Local axes: +z = Jalan Bandar Timah, +x = Jalan Panglima.
// Hostel with the kopitiam at x -16..-5; lane; glass and brick cafe hall; shophouse row on the corner; steel shops round a courtyard with trees.
import {Kit,mat,night,T} from './kit.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {texture,color,vec3,mix,smoothstep,positionWorld,mx_fractal_noise_float,mx_noise_float} from 'three/tsl';
export const info={id:'kongheng',name:'Kong Heng Square',cat:'cafe',x:509,z:83.7,ry:1.309,hide:14,clear:20,label:15,
  solid:[[-10.5,2.6,11,20.4],[2.15,4.8,5.9,21.4],[13.5,7.4,16.4,11.6],[17.2,-13.4,8.6,20],[-10.5,-9.2,9,2.6],[-2.4,-11,.9,.9],[4.6,-16.6,1,1],[-9.6,-17.6,.9,.9],[-10.4,-23.4,11.5,.5],[5.2,-23.4,15.1,.5],[-16.25,-15.4,.5,15.4]],enter:[-10.5,17]};
const P=Math.PI,H2=P/2,C=()=>mat.plaster(0xe9e1cc,.8),W=()=>mat.plaster(0xf4efe4,.2),SH=()=>mat.wood(0x4d6a5b),WD=()=>mat.wood(0x6a4a30),ST=()=>mat.flat(0x54402f,.72,.45),CO=()=>mat.stone(0xa39d90),GV=()=>mat.flat(0x9da3a4,.5,.55),LA=()=>mat.lamp(0xffd39a),TI=()=>mat.tile(0x8a4b36);
// walls and ceilings that catch the lamplight at night
let LW;const LIT=()=>{if(!LW){const p=mat.plaster(0xe6ddc4,.6);LW=new T.MeshStandardNodeMaterial();LW.colorNode=p.colorNode;LW.roughnessNode=p.roughnessNode;LW.normalNode=p.normalNode;LW.emissiveNode=p.colorNode.mul(vec3(1,.7,.4)).mul(night).mul(.42)}return LW};
let CG;const clear=()=>{if(!CG){CG=new T.MeshStandardNodeMaterial({color:0xa9c4c2,roughness:.04,metalness:.1,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false});CG.emissiveNode=color(0xffa552).mul(night).mul(smoothstep(-.35,.6,mx_noise_float(positionWorld.mul(vec3(.45,.7,.45)))).mul(.42).add(.06))}return CG};
const rng=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61))^s>>>14)>>>0;
const R=s=>{const f=rng(s);return()=>f()/4294967296};
// old brick with plaster left on in patches
let BR;const brick=()=>{if(!BR){const b=mat.brick(0x8b5641),q=mat.plaster(0xd8ccb2,.8),n=smoothstep(.55,.6,mx_fractal_noise_float(positionWorld.mul(.62).add(3),4).mul(.5).add(.5));BR=new T.MeshStandardNodeMaterial({roughness:.93});BR.colorNode=mix(b.colorNode,q.colorNode,n);BR.normalNode=mix(b.normalNode,q.normalNode,n).normalize()}return BR},FT=()=>mat.floorTile(0xc2ad86,0x7d4134,0x3d5750),BK=()=>mat.stone(0x75624c),DK=()=>mat.flat(0x55585a,.6,.4);
const SW=['#a8322a','#2f6d7c','#e2b03c','#f1ede2','#3c4a3a','#1f2224','#7f8c86','#c86f3a','#d8cbb0','#5d7f56','#8f3b52','#456a8e','#b9b4a8','#6d2f24','#e7dfc9','#33383a'];
let AT;const atlas=()=>{if(!AT){const t=texture(pic().map);AT=new T.MeshStandardNodeMaterial({roughness:.72});AT.colorNode=t.rgb;AT.emissiveNode=t.rgb.mul(vec3(1,.78,.5)).mul(night).mul(.32)}return AT};
const pic=()=>mat.picture('khsigns',1024,1024,(c,w)=>{const t=(s,x,y,z,f,b,mw)=>{c.fillStyle=f;c.font= $t`${b||700} ${z}px "Noto Sans SC","Microsoft YaHei","PingFang SC",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,mw)},box=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(x,y,a,b)};
  box(0,0,w,160,'#efe6cc');c.strokeStyle='#9c2a22';c.lineWidth=8;c.strokeRect(8,8,w-16,144);t('茶餐室',300,84,104,'#a5241d',900,470);t('KEDAI KOPI',760,64,64,'#a5241d',800,420);t('MI  KUETIAU  SATE',760,122,34,'#2b4a3b',700,400);
  box(0,160,w,128,'#46372b');t('KONG HENG SQUARE',512,226,76,'#efe9dc',700,940);
  box(0,288,512,128,'#22211f');t('CAFE',256,354,84,'#f3efe6',800);box(512,288,512,128,'#e9e2d0');t('ARTISAN MARKET',768,354,52,'#33383a',700,470);
  box(0,416,512,128,'#8d877b');t('HOSTEL',256,482,64,'#24221f',700,480);box(512,416,512,128,'#8e2c23');t('KOPI  TEH  AIS KEPAL',768,482,42,'#f6e7bd',700,480);
  const m=[['#f3ecd8','#8f2a22','KOPI O'],['#264c43','#f1e6c6','MI & KUETIAU'],['#e4b548','#54231c','ROTI BAKAR'],['#efe9dd','#2f5b6b','KARAMEL']];m.forEach(([b,f,s],i)=>{box(i*256,544,256,256,b);c.strokeStyle=f;c.lineWidth=6;c.strokeRect(i*256+12,556,232,232);t(s,i*256+128,600,32,f,800,210);c.fillStyle=f;for(let j=0;j<6;j++)c.fillRect(i*256+44,640+j*22,110+(j*37)%60,6)});
  for(let y=0;y<4;y++)for(let x=0;x<32;x++)box(x*32,800+y*32,32,32,(x+y)%2?'#e9e2d0':'#9c4b38');
  SW.forEach((f,i)=>box(i*64,928,64,96,f))},{rough:.75});
const uv=(g,u0,v0,u1,v1)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,u0+a.getX(i)*(u1-u0),v0+a.getY(i)*(v1-v0));return g};
const sw=(g,i)=>uv(g,(i+.5)/16,.047,(i+.5)/16,.047);
const S={main:[0,0,1024,160],sq:[0,160,1024,128],plan:[0,288,512,128],art:[512,288,512,128],sek:[0,416,512,128],kopi:[512,416,512,128],m0:[0,544,256,256],m1:[256,544,256,256],m2:[512,544,256,256],m3:[768,544,256,256]};
const sign=(k,n,x,y,z,w,ry=0,back=1)=>{const[a,b,c,d]=S[n],h=w*d/c,e=2;k.at(x,y,z,ry,q=>{if(back)q.box(ST(),0,-.04,-.05,w+.08,h+.08,.08);q.add(atlas(),uv(new T.PlaneGeometry(w,h),(a+e)/1024,1-(b+d-e)/1024,(a+c-e)/1024,1-(b+e)/1024),0,h/2,0)})};
const cb=(k,i,x,y,z,w,h,d,ry=0)=>k.add(atlas(),sw(new T.BoxGeometry(w,h,d),i),x,y+h/2,z,ry);
const cc=(k,i,x,y,z,r,h,r2=r,n=10)=>k.add(atlas(),sw(new T.CylinderGeometry(r2,r,h,n),i),x,y+h/2,z);
const bw=(k,x,y,z,l,h,o=[],th=.3,ry=0)=>k.wall(brick(),x,y,z,l,h,o,th,ry);
// steel framed glazing, facing +z
const glaze=(k,x,y,z,w,h,nx,ny,ry=0,t=.07)=>k.at(x,y,z,ry,q=>{q.box(clear(),0,0,0,w,h,.012);for(let i=0;i<=nx;i++)q.box(ST(),-w/2+i*w/nx,0,0,t,h,.1);for(let j=0;j<=ny;j++)q.box(ST(),0,Math.min(h-t,j*h/ny),0,w,t,.09)});
// tiled or metal roof, ridge along x; ribs give the tile lines
const roof=(k,m,x,y,z,len,span,h,over=.5,rib=.36,ry=0)=>k.at(x,y,z,ry,q=>{const a=Math.atan2(h,span/2),b=span/2+over,L=b/Math.cos(a),t=Math.tan(a);for(const s of[-1,1]){q.add(m,new T.BoxGeometry(len+.3,.12,L),0,h-b/2*t+.06,s*b/2,0,s*a);if(rib)for(let i=0,n=Math.floor(len/rib);i<=n;i++)q.add(m,new T.BoxGeometry(.11,.09,L),-len/2+i*len/n,h-b/2*t+.15,s*b/2,0,s*a)}q.box(m,0,h+.04,0,len+.35,.2,.34)});
const bar=(k,m,a,b,t=.08)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length();k.add(m,new T.BoxGeometry(t,t,l).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.normalize())),(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2)};
const limb=(k,m,a,b,r,r2,n=7)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length();k.add(m,new T.CylinderGeometry(r2,r,l,n,1,true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())),(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2)};
const tableOld=(k,x,z,s=4,c=0,y=.1)=>{k.cyl(W(),x,y+.72,z,.42,.05,.42,14).cyl(WD(),x,y,z,.16,.72,.06,7);for(let i=0;i<s;i++){const a=i*6.283/s+.5;cc(k,c,x+Math.cos(a)*.68,y,z+Math.sin(a)*.68,.13,.44,.16,8)}};
const table=(k,x,z,s,c,y=.1)=>put(k,$c(["tb",0,1],s,c),x,y,z,0,q=>{tableOld(q,0,0,s,c,0);top(q,0,0,.77)});
const pot=(k,x,z,h=1,y=.1,r=.24)=>{k.cyl(CO(),x,y,z,r*.75,.42,r,9);leaves(k,x,y+.4+h*.45,z,h*.55,h*.6,h*.55,14,h*.55,x*7+z)};
const leafTex=()=>mat.picture('khleaf',256,256,(c)=>{const r=R(5);for(let i=0;i<120;i++){const a=r()*6.283,d=Math.sqrt(r())*96,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,l=30+(i/120)*22;c.save();c.translate(x,y);c.rotate(a+r()*1.6-.8);c.fillStyle= $t`hsl(${70+r()*24},${38+r()*18}%,${l*.72}%)`;c.beginPath();c.ellipse(0,0,19+r()*7,7+r()*3,0,0,7);c.fill();c.strokeStyle='rgba(225,235,170,.22)';c.beginPath();c.moveTo(-17,0);c.lineTo(17,0);c.stroke();c.restore()}},{alpha:1,rough:.7});
// leaf cards over an ellipsoid; normals point away from the middle so the crown shades as one round mass
function leaves(k,x,y,z,rx,ry,rz,n,size,seed){const r=R((seed*9973|0)+11),p=[],nn=[],t=[],Q=new T.Quaternion(),v=new T.Vector3(),Z=new T.Vector3(0,0,1),d=new T.Vector3(),e=new T.Vector3();for(let i=0;i<n;i++){const c=r()*2-1,a=r()*6.283,s=Math.sqrt(1-c*c);d.set(s*Math.cos(a),c,s*Math.sin(a));const q=.6+.4*Math.sqrt(r());e.copy(d).add(v.set(r()-.5,r()*.7-.1,r()-.5).multiplyScalar(1.3)).normalize();Q.setFromUnitVectors(Z,e);const h=size*(.75+r()*.5)/2,w=r()*6.283;for(const[g,u]of[[0,0],[1,0],[2,0],[0,0],[2,0],[3,0]].map(o=>[o[0],0])){const A=w+g*H2;v.set(Math.cos(A)*h*1.414,Math.sin(A)*h*1.414,0).applyQuaternion(Q);p.push(d.x*rx*q+v.x,d.y*ry*q+v.y,d.z*rz*q+v.z);nn.push(d.x,d.y*.8+.35,d.z);t.push(g==0||g==3?0:1,g<2?0:1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));k.add(leafTex(),g,x,y,z)}
const TREES=[[-2.4,-11,14.5,1],[4.6,-16.6,16,2],[-9.6,-17.6,13,3]];
function tree(k,x,z,h,s){const r=R(s*131),b=BK(),f=h*.36;for(let i=0;i<5;i++){const a=i*1.257;limb(k,b,[x+Math.cos(a)*.62,0,z+Math.sin(a)*.62],[x+Math.cos(a)*.1,1.3,z+Math.sin(a)*.1],.12,.22,5)}limb(k,b,[x,0,z],[x+.25,f,z+.1],.42,.3,10);for(let i=0;i<7;i++){const a=i*.9+r(),q=h*(.17+r()*.15),y=h*(.6+r()*.24),m=[x+.25+Math.cos(a)*q*.45,f+(y-f)*.55,z+.1+Math.sin(a)*q*.45],e=[x+Math.cos(a)*q,y,z+Math.sin(a)*q];limb(k,b,[x+.25,f-.2,z+.1],m,.2,.13);limb(k,b,m,e,.13,.05,5);leaves(k,e[0],e[1]+.5,e[2],h*.17,h*.115,h*.17,240,1,s*17+i)}leaves(k,x+.2,h*.86,z,h*.2,h*.12,h*.2,280,1,s*17+9)}
const vent=(k,m,x,y,z)=>{for(let i=-1;i<2;i++)for(let j=0;j<2;j++)k.box(m,x+i*.2,y+j*.2,z,.12,.12,.03)};

// timber window: deep reveal, glazing bars, iron bars, sill on brackets, raised surround, framed louvre shutters at their own angles
// parts used many times are built once, then stamped
const PRE={},put=(k,key,x,y,z,ry,f)=>{let l=PRE[key];if(!l){const q=new Kit();f(q);l=PRE[key]=[...q.b].map(([m,g])=>[m,mergeGeometries(g)])}for(const[m,g]of l)k.add(m,g,x,y,z,ry)};
const OP=[.22,.3,.16,.95,.26,.2,3.02,.34,.24,1.3,.18];let wi=0;
function win(k,x,y,z,w,h,{sh=SH(),bars=1,hood=0,curtain}={}){const n=wi++,f=W(),D=DK();k.at(x,y,z,0,o=>{put(o,'w'+[w,h,bars,hood],0,0,0,0,q=>{q.box(mat.glass(),0,0,-.29,w,h,.03);for(const a of[-1,1])q.box(f,a*(w/2-.03),0,-.21,.07,h,.13).box(f,a*(w/2+.075),-.02,.02,.12,h+.12,.07).box(f,a*(w/2+.02),-.26,.07,.09,.18,.13);q.box(f,0,h-.07,-.21,w,.07,.13).box(f,0,h*.7,-.21,w,.07,.11).box(f,0,0,-.21,w,.07,.13).box(f,0,0,-.21,.07,h,.11).box(f,0,h+.01,.03,w+.3,.11,.1).box(f,0,-.1,.03,w+.42,.09,.32);
  for(const a of[-.25,.25])q.box(f,a*w,0,-.22,.028,h,.05);for(const b of[.23,.46])q.box(f,0,h*b,-.22,w,.028,.05);
  if(bars)for(let i=1;i<6;i++)q.box(D,-w/2+i*w/6,.05,-.1,.016,h*.66,.016);if(bars)q.box(D,0,h*.33,-.1,w,.03,.012);if(hood)q.mould(f,0,h+.12,.02,w+.5,[[.04,0],[.09,.07],[.18,.12],[.18,.17]])});
  if(curtain??n%3==1)o.box(mat.plaster(0xe9e1cc,.8),(n%2?-1:1)*w*.27,.05,-.262,w*.4,h*.64,.02);
  if(sh)for(const a of[-1,1]){put(o,'s'+[w,h,a,sh.color.getHex()],a*w/2,0,.055,-a*OP[(n*3+(a>0?1:0))%OP.length],p=>{const L=w/2,c=a*L/2;for(const e of[-1,1])p.box(sh,c+e*(L/2-.035),0,0,.07,h,.05);for(const[b,t]of[[0,.1],[h*.42,.08],[h-.08,.08]])p.box(sh,c,b,0,L-.1,t,.045);const m=Math.floor(h/.115);for(let i=1;i<m;i++)p.add(sh,new T.BoxGeometry(L-.13,.012,.062),c,i*h/m+.03,0,0,.65);for(const b of[.2,h-.3])p.box(D,a*.05,b,.03,.13,.04,.012)})}})}
// small street things
const meter=(o,x,y,z)=>put(o,'meter',x,y,z,0,k=>{x=y=z=0;k.box(GV(),x,y,z+.07,.34,.46,.14).box(mat.glass(),x,y+.24,z+.145,.16,.12,.01).box(DK(),x,y+.46,z+.04,.04,1.6,.04)});
const wallLamp=(o,x,y,z)=>put(o,'wl',x,y,z,0,k=>{x=y=z=0;k.box(DK(),x,y,z+.04,.1,.16,.06);bar(k,DK(),[x,y+.1,z+.05],[x,y+.24,z+.36],.025);k.cyl(DK(),x,y+.1,z+.36,.15,.12,.05,10).add(LA(),new T.IcosahedronGeometry(.06,1),x,y+.1,z+.36)});
const notice=(k,x,y,z,n=3)=>{for(let i=0;i<n;i++)cb(k,[3,8,2,14,3][(i*3+n)%5],x+i*.27,y+(i%2)*.12,z+.008,.21,.29,.01)};
const bin=(k,x,z,i)=>{cb(k,i,x,.12,z,.5,.85,.52);cb(k,i,x,.97,z,.56,.07,.6);k.cyl(DK(),x-.2,.02,z-.24,.09,.18,.09,8)};
const crate=(k,x,y,z,i,a=0)=>put(k,$c(["cr",0],i),x,y,z,a,q=>{for(const b of[-.17,.17]){cb(q,i,0,0,b,.44,.26,.025);cb(q,i,b*1.25,0,0,.025,.26,.36)}cb(q,i,0,0,0,.42,.03,.34);for(let j=0;j<6;j++)cc(q,j%2?9:7,-.14+(j%3)*.14,.03,j<3?-.08:.08,.045,.3,.03,6)});
const ac=(o,x,y,z)=>put(o,'ac',x,y,z,0,k=>{x=y=z=0;k.aircon(x,y,z);k.box(W(),x+.5,y+.2,z+.05,.07,1.7,.07);for(let i=0;i<5;i++)k.box(DK(),x-.12,y+.12+i*.08,z+.375,.36,.012,.012)});
const chair=(k,x,z,a,y=.14)=>put(k,'ch',x,y,z,a,q=>{q.box(WD(),0,.44,0,.4,.04,.4);for(const b of[-.17,.17])q.box(ST(),b,0,.17,.03,.44,.03).box(ST(),b,0,-.18,.03,.86,.03);q.box(WD(),0,.68,-.18,.38,.2,.03)});
const drain=(k,x,y,z,l)=>{k.box(DK(),x,y,z,l,.03,.3);for(let i=0,n=l/.16|0;i<n;i++)k.box(CO(),x-l/2+(i+.5)*l/n,y+.03,z,.05,.012,.26)};
const top=(k,x,z,y=.88)=>{cc(k,13,x+.12,y,z,.04,.13,.04,6);cc(k,2,x-.14,y,z+.1,.05,.09,.06,8);cc(k,3,x-.05,y,z-.16,.06,.07,.075,8);for(let i=0;i<3;i++)k.box(WD(),x+.1+i*.018,y+.05,z,.007,.2,.007)};

const YE=()=>mat.plaster(0xd3a047,.95),GR=()=>mat.plaster(0xb9ab8c,.9),MB=()=>mat.flat(0x7f9a78,.7);
function hostel(k){wi=0;const c=YE(),w=GR(),x0=-16.2,x1=-4.8,cx=-10.5,zf=15.3,zb=-7.4,zm=3.95,F=[4.3,8.1,11.7],bays=[-3.6,0,3.6],wx=bays.flatMap(b=>[b-.86,b+.86]);
  k.box(CO(),cx,0,zm+.15,11.4,.16,23);k.box(CO(),cx,0,zf+.25,11.4,.08,.6);
  // five-foot way: square pillars with caps
  for(const x of[-5.4,-1.8,1.8,5.4]){k.box(c,cx+x,.1,zf-.3,.58,3.5,.58).box(w,cx+x,.1,zf-.3,.7,.35,.7).box(w,cx+x,3.1,zf-.3,.72,.14,.72).box(w,cx+x,3.24,zf-.3,.66,.1,.66)}
  k.box(c,cx,3.5,zf-.3,11.4,.8,.6);k.box(c,cx,4.1,zf-1.6,11.2,.2,2.8);
  for(const b of bays)k.box(w,cx+b,3.42,zf-.08,2.9,.09,.1);
  // upper front: tall shuttered windows under hoods, over them a low storey of small arched ones with green grilles, blocks up the corners, then tiled eaves on rafters
  k.wall(c,cx,4.3,zf,11.4,7.4,[...wx.map(x=>({x,y:.85,w:.86,h:2.15})),...wx.map(x=>({x,y:4.75,w:.92,h:1.5,arch:1}))],.36);
  for(const[i,x]of wx.entries()){win(k,cx+x,5.15,zf,.86,2.15,{hood:1});k.box(w,cx+x,4.52,zf+.03,1.15,.38,.05).box(c,cx+x,4.58,zf+.05,1,.26,.04).box(w,cx+x,7.27,zf+.1,.16,.26,.12);
    k.box(mat.glass(),cx+x,9.05,zf-.3,.92,1.5,.03);const g=MB();for(const y of[9.05,9.42,9.79,10.1])k.box(g,cx+x,y,zf-.16,.92,.035,.035);for(let j=0;j<6;j++)k.box(g,cx+x-.4+j*.16,9.05,zf-.16,.025,1.46-(j==0||j==5?.32:j==1||j==4?.1:0),.025);
    for(let j=0;j<=8;j++){const a=j*P/8;k.add(w,new T.BoxGeometry(.2,.13,.09),cx+x+Math.cos(a)*.53,10.09+Math.sin(a)*.53,zf+.03,0,0,a)}for(const e of[-1,1])k.box(w,cx+x+e*.53,9.05,zf+.03,.13,1.04,.07).box(w,cx+x+e*.36,8.72,zf+.07,.09,.18,.13);k.box(w,cx+x,8.9,zf+.05,1.3,.12,.24).box(w,cx+x,10.56,zf+.06,.17,.26,.1);
    if(i%2==0)k.box(DK(),cx+x+.86,10.9,zf+.01,.5,.09,.03)}
  for(const e of[-1,1])for(let j=0;j<19;j++)k.box(j%2?w:c,cx+e*(5.7-(j%2?.24:.17)),4.34+j*.385,zf+.035,j%2?.48:.34,.36,.08);
  for(const x of[-1.8,1.8])k.box(w,cx+x,4.3,zf+.03,.3,7.2,.07);
  k.mould(w,cx,4.15,zf,11.7,[[.05,0],[.12,.1],[.26,.2],[.28,.32]]).mould(w,cx,8,zf,11.6,[[.04,0],[.1,.1],[.2,.18],[.2,.26]]).box(w,cx,11.42,zf+.03,11.4,.26,.1);
  for(let i=0;i<20;i++)k.box(WD(),cx-5.6+i*.59,11.38,zf+.42,.08,.13,1);k.box(WD(),cx,11.24,zf+.93,11.7,.2,.05).box(GV(),cx,11.27,zf+1.02,11.8,.13,.13);
  for(const e of[-1,1])k.cyl(GV(),cx+e*5.3,.2,zf+.12,.055,11.1,.055,7);
  // what hangs over the pavement: green roller blinds half let down, a blue lean-to over the stalls, a long board
  for(const[x,h]of[[-3.6,1.15],[0,.6],[3.6,1.5]]){cb(k,9,cx+x,3.42-h,zf+.03,2.95,h,.025);for(let j=1;j<h/.3;j++)cb(k,4,cx+x,3.42-j*.3,zf+.05,2.95,.02,.012);k.box(WD(),cx+x,3.38-h,zf+.03,3,.05,.05)}
  for(const x of[-3.6,3.6]){const g=sw(new T.BoxGeometry(3.3,.03,1.5),11);k.add(atlas(),g,cx+x,3.05,zf+.72,0,.3);cb(k,11,cx+x,2.63,zf+1.44,3.3,.2,.02);for(const e of[-1,1])bar(k,DK(),[cx+x+e*1.6,2.75,zf+1.42],[cx+x+e*1.6,3.25,zf+.04],.03)}
  // sides: plain old plaster with fewer openings
  const sz=[10.6,7,3.4,-.2,-4.6];for(const s of[-1,1])k.at(s<0?x0:x1,0,zm,s*H2,q=>{const L=z=>s*-(z-zm),o=[];o.push({x:L(14),y:.1,w:1.7,h:3.3,arch:1});for(const z of sz)for(const y of[5.2,9])o.push({x:L(z),y,w:1,h:1.9});if(s>0)for(const z of[9,4.6])o.push({x:L(z),y:.1,w:1.5,h:2.6});q.wall(c,0,0,0,22.7,11.7,o,.34);
    for(const z of sz)for(const y of[5.2,9]){win(q,L(z),y,0,1,1.9,{sh:s>0||z>3||y>8?SH():null});q.box(CO(),L(z),y+2,.09,1.5,.09,.5)}q.box(w,0,4.15,.02,22.7,.16,.12).box(w,0,11.55,.04,22.7,.2,.2);
    // rain pipes
    for(const z of[12.4,1.6])q.cyl(GV(),L(z),.2,.1,.055,11.4,.055,6)});
  k.box(CO(),cx,11.5,-3,11.2,.24,8.6);k.wall(c,cx,0,zb,11.4,11.7,[{x:-3.6,y:.1,w:2,h:2.7},{x:2.2,y:.1,w:4,h:3},{x:-3.6,y:4.4,w:1.1,h:2.3},{x:2,y:5,w:4,h:2},{x:-3.6,y:8.2,w:1.1,h:2.3},{x:2,y:8.8,w:4,h:2}],.3,P);
  k.at(cx,0,zb,P,q=>{glaze(q,2.2,.1,-.15,4,3,4,2);glaze(q,2,5,-.15,4,2,4,2);glaze(q,2,8.8,-.15,4,2,4,2);for(const y of[4.4,8.2])q.box(SH(),-3.6,y,-.14,1.1,2.3,.06);q.box(mat.glass(),2,5,-.6,4.2,2.2,.04).box(mat.glass(),2,8.8,-.6,4.2,2.2,.04)});
  // main roof with party gables
  roof(k,TI(),cx,11.72,8,11.3,14.6,3.1,.75,.3);for(const s of[-1,1])k.gable(c,cx+s*5.55,11.7,8,14,3.2,.3,H2);
  // kopitiam inside
  k.box(LIT(),cx,.1,1.2,11,4,.2).box(LIT(),cx,3.96,7,10.7,.1,12.6);k.box(LIT(),cx-5.33,.17,5.2,.06,3.8,7.8);for(const s of[-1,1])k.box(LIT(),cx+s*4.6,.1,zf-2.75,1.9,4,.2);k.box(LIT(),cx,3,zf-2.75,7.3,1.1,.2);for(const x of[-3.6,-1.2,1.2,3.6])k.box(WD(),cx+x,.1,zf-2.75,.14,2.9,.26);
  for(let i=0;i<4;i++)k.box(SH(),cx-3.5+(i%2)*.3+(i>1?6.7:0),.15,zf-2.55+(i%2)*.2,.05,2.8,.6);
  for(const x of[-3.6,0,3.6])for(const z of[10.6,8,5.2])table(k,cx+x+(z==8?.7:0),z,4,0,.16);for(const x of[-3.7,3.5])table(k,cx+x,zf-1.55,3,0,.16);
  // hawker stalls in the front: glass case, tiled skirt
  for(const[x,i]of[[-1.5,1],[1.3,10]]){k.box(GV(),cx+x,.16,zf-2.3,1.9,.85,.7);cb(k,i,cx+x,.2,zf-1.92,1.86,.7,.05);glaze(k,cx+x,1,zf-2,1.7,.7,2,1,0,.04);k.box(GV(),cx+x,1.7,zf-2.25,1.9,.05,.75).cyl(GV(),cx+x-.5,1.02,zf-2.35,.2,.34,.2,10)}
  sign(k,'m0',cx-3.6,1.6,zf-2.58,.9);sign(k,'m1',cx+4.6,1.5,zf-2.58,1.1);sign(k,'m2',cx-4.7,1.5,zf-2.58,1.1);
  for(const x of[-3.6,0,3.6]){k.box(LA(),cx+x,3.75,zf-1.5,1.2,.06,.08);for(const z of[10,5.5]){k.box(LA(),cx+x,3.9,z,1.2,.06,.08).cyl(WD(),cx+x,3.5,z-1.4,.025,.5,.025,5);for(let a=0;a<3;a++)k.box(GV(),cx+x,3.48,z-1.4,1.3,.02,.13,a*1.047)}}
  sign(k,'main',cx,3.36,zf+.13,6.6);
  // guest rooms on the rear roof: glass boxes in raw steel under a thin metal roof
  for(const[x,z]of[[-13.4,-3.6],[-7.9,-3.6]]){k.at(x,11.74,z,0,q=>{for(const a of[-2,2])for(const b of[-2.6,2.6])q.box(ST(),a,0,b,.12,3.3,.12);glaze(q,0,0,2.6,4,2.7,4,2);glaze(q,0,0,-2.6,4,2.7,4,2);glaze(q,-2,0,0,5.2,2.7,5,2,H2);glaze(q,2,0,0,5.2,2.7,5,2,H2);q.add(GV(),new T.BoxGeometry(4.9,.07,6.6),0,3.3,0,0,.07);for(let i=0;i<13;i++)q.add(GV(),new T.BoxGeometry(.06,.05,6.6),-2.35+i*.39,3.36,0,0,.07);q.box(WD(),0,0,0,3.8,.08,5).box(W(),-.6,.1,-1,1.7,.5,2).box(LA(),.9,2.4,0,.2,.2,.2);q.box(W(),1.85,.1,-1.6,.03,2.5,1.4)})}
  for(const y of[12.3,12.75])k.box(ST(),cx,y,zb+.1,11.2,.05,.05);for(let i=0;i<8;i++)k.box(ST(),cx-5.55+i*1.585,11.7,zb+.1,.05,1.1,.05);
  // open steel stair up the courtyard face
  const zs=zb-1,step=(xa,xb,ya,yb,z)=>{const n=16;for(let i=0;i<n;i++)k.box(ST(),xa+(xb-xa)*(i+.5)/n,ya+(yb-ya)*(i+1)/n-.05,z,Math.abs(xb-xa)/n+.05,.05,1.15);for(const s of[-.6,.6]){bar(k,ST(),[xa,ya,z+s],[xb,yb,z+s],.16);bar(k,ST(),[xa,ya+1,z+s],[xb,yb+1,z+s],.05);for(let i=0;i<=5;i++)k.box(ST(),xa+(xb-xa)*i/5,ya+(yb-ya)*i/5,z+s,.04,1,.04)}};
  step(-5.6,-13,.1,4.3,zs-1.3);step(-13,-6.4,4.3,8.1,zs-.02);step(-6.4,-13,8.1,11.7,zs-1.3);for(const[x,y]of[[-14.2,4.3],[-5.4,8.1],[-14.2,11.7]]){k.box(ST(),x,y-.1,zs-.7,2.3,.1,2.6);for(const s of[-1.1,1.1])k.box(ST(),x+s,0,zs-1.9,.12,y,.12);k.box(ST(),x,y+1,zs-2,2.3,.05,.05);for(let i=0;i<4;i++)k.box(ST(),x-1.1+i*.73,y,zs-2,.04,1,.04)}
  sign(k,'sek',-5.4,2.6,zb-.02,0.01)}

// tall glass and brick hall beside the lane
function hall(k){const x0=-.9,x1=5.2,cx=2.15,zf=15.6,zb=-6,zm=4.8,E=6.6,s=ST();k.box(CO(),cx,0,zm,6.1,.14,21.8);
  bw(k,x0,0,zm,21.6,3.6,[8.6,4.9,1.2,-2.5,-6.2].map(x=>({x,y:.12,w:2.9,h:3})),.3,-H2);k.at(x0,0,zm,-H2,q=>{for(const x of[8.6,4.9,1.2,-2.5,-6.2]){glaze(q,x,.12,-.15,2.9,3,3,2);q.box(s,x,3.05,.06,3.1,.18,.3)}glaze(q,0,3.6,-.15,21.6,E-3.6,18,2)});
  bw(k,x1-.02,0,zm,21.6,E+.4,[],.3,-H2);bw(k,cx,0,zb,6.1,E,[{x:0,y:.12,w:4.4,h:3.2},{x:0,y:3.7,w:4.4,h:2.3}],.3,P);k.at(cx,0,zb,P,q=>{glaze(q,0,.12,-.15,4.4,3.2,4,2);glaze(q,0,3.7,-.15,4.4,2.3,4,2)});
  for(const x of[x0+.35,x1-.35])bw(k,x,0,zf,.7,E,[],.6);glaze(k,cx,.12,zf-.3,4.7,E-.1,5,4,0,.09);k.box(s,cx,3.05,zf-.12,4.8,.3,.36);k.box(s,cx,2.95,zf+.55,5.2,.08,1.4);for(const a of[-2.5,2.5])bar(k,s,[cx+a,4.6,zf],[cx+a,3,zf+1.2],.05);
  // gable end glass
  for(const z of[zf-.3,zb+.15]){const g=new T.ShapeGeometry(new T.Shape([new T.Vector2(-3.05,0),new T.Vector2(3.05,0),new T.Vector2(0,2.1)]));k.add(clear(),g,cx,E,z);for(const a of[-2,-1,0,1,2])k.box(s,cx+a,E,z,.07,2.1*(1-Math.abs(a)/3.05),.09);bar(k,s,[cx-3.05,E,z],[cx,E+2.1,z],.16);bar(k,s,[cx+3.05,E,z],[cx,E+2.1,z],.16);k.box(s,cx,E-.1,z,6.1,.18,.14)}
  // portal frames, roof with a glass strip along the ridge
  for(let i=0;i<7;i++){const z=zb+.4+i*3.45;for(const x of[x0+.45,x1-.5])k.box(s,x,.1,z,.16,E,.2);bar(k,s,[x0+.1,E,z],[cx,E+2.05,z],.14);bar(k,s,[x1-.1,E,z],[cx,E+2.05,z],.14);k.box(s,cx,E-.05,z,6,.07,.07);k.box(s,cx,E,z,.06,2,.06)}
  roof(k,GV(),cx,E+.12,zm,22.2,6.1,2.1,.55,.42,H2);
  k.box(WD(),4.2,.14,3,.8,1.1,6).box(CO(),4.15,1.24,3,.95,.06,6.1);for(let j=0;j<3;j++)k.box(WD(),4.75,1.7+j*.55,3,.3,.05,5.6);const r=R(9);for(let i=0;i<34;i++)cc(k,[2,9,3,7,1][i%5],4.75,1.75+(i%3)*.55,.4+i*.155,.05,.18+r()*.14,.035,5);
  for(let i=0;i<5;i++)for(const x of[.9])table(k,x+.2,12.8-i*3.7,4,i%2?5:7,.14);for(let i=0;i<6;i++){k.cyl(s,cx-.4,4,13-i*3.2,.012,2.6,.012,4).cyl(s,cx-.4,3.75,13-i*3.2,.26,.26,.05,9);k.add(LA(),new T.IcosahedronGeometry(.11,1),cx-.4,3.72,13-i*3.2)}
  sign(k,'plan',cx,3.42,zf+.05,2.6)}

// two-storey corner row; every shop has its own window rhythm
function row(k){const u=5.53,zf=15.6,D=13.6,zm=zf-D/2,c=C(),w=W();for(let n=0;n<3;n++){const x=5.2+u*(n+.5),m=n==1?w:c,e=n==1?c:w,f=4.1,t=8;
    k.box(CO(),x,0,zm+.1,u,.15,D+.3);k.box(m,x,3.45,zf-.25,u,.7,.5).box(c,x,f-.1,zf-1.4,u,.15,2.5);
    const nw=n==1?2:3,X=nw==3?[-1.65,0,1.65]:[-1.2,1.2],ww=nw==3?.82:1.15;k.wall(m,x,f,zf,u,t-f+.1,X.map(q=>({x:q,y:.75,w:ww,h:2.15,arch:n==1?0:n==2&&q==0?0:0})),.34);for(const q of X){win(k,x+q,f+.75,zf,ww,2.15,{sh:n==1?WD():SH(),hood:n!=1});k.box(e,x+q,f+.26,zf+.03,ww+.3,.36,.05).box(m,x+q,f+.32,zf+.05,ww+.14,.24,.04);vent(k,CO(),x+q,f+3.12,zf+.01);}
    k.mould(e,x,3.95,zf,u-.04,[[.04,0],[.12,.1],[.22,.2],[.22,.28]]).mould(e,x,7.85,zf,u-.04,[[.05,0],[.14,.12],[.32,.24],[.36,.36]]);
    if(n==1){k.box(m,x,8.2,zf-.16,u,.5,.3).box(m,x,8.7,zf-.16,2.6,.7,.3).box(e,x,9.4,zf-.14,2.9,.13,.44).box(e,x-2,8.7,zf-.14,1.5,.1,.4).box(e,x+2,8.7,zf-.14,1.5,.1,.4).box(e,x,8.75,zf+.01,1.9,.45,.05)}else{k.box(m,x,8.2,zf-.16,u,.8,.3).box(e,x,9,zf-.14,u,.12,.42);for(const q of[-1.7,0,1.7])k.box(e,x+q,8.35,zf+.01,1.3,.45,.04)}
    // shop front set back under the five-foot way
    const zi=zf-2.5;k.box(LIT(),x,3,zi,u,1.1,.2).box(LIT(),x,3.96,zf-1.4,u-.1,.05,2.3);if(n==1){for(let i=0;i<8;i++)k.box(WD(),x-2.2+i*.62,.15,zi+(i%2)*.09,.58,2.85,.06);for(let i=0;i<8;i++)k.box(SH(),x-2.2+i*.62,1.7,zi+.06+(i%2)*.09,.4,1,.03)}else{glaze(k,x,.15,zi,u-.4,2.85,n?5:4,2);k.box(WD(),x,.15,zi-2.8,u-.6,2.8,.1);for(let i=0;i<3;i++)k.box(WD(),x-1.6+i*1.6,.15,zi-1.2,1.1,.8,.6);for(let i=0;i<9;i++)cb(k,[1,2,7,9,10,3][i%6],x-1.9+i*.47,.95,zi-1.2,.24,.2+(i%3)*.12,.3);k.box(LA(),x,2.95,zi-1.4,2.4,.05,.12)}
    roof(k,TI(),x,8.1,zm-.1,u-.1,D-.4,2.7,.15,0);k.gable(m,x-u/2+(n?0:.12),8.1,zm-.1,D-.4,2.95,.24,H2);k.box(LA(),x,3.9,zf-1.2,1,.06,.08)}
  for(let n=0;n<4;n++){const x=5.2+u*n+(n==0?.25:n==3?-.28:0);k.box(c,x,.1,zf-.25,.54,3.4,.5).box(w,x,.1,zf-.25,.64,.32,.6).box(w,x,3.12,zf-.25,.66,.14,.62);k.box(c,x,4.1,zf+.05,.36,3.8,.12)}
  k.gable(c,21.68,8.1,zm-.1,D-.4,2.95,.24,H2);
  // Jalan Panglima side
  k.at(21.79,0,zm,H2,q=>{const L=z=>-(z-zm),o=[{x:L(14.2),y:.1,w:1.7,h:3.2,arch:1}],A=[11,8,5],B=[12.4,9.4,6.4,3.6];for(const z of A)o.push({x:L(z),y:.12,w:1.7,h:3,arch:1});for(const z of B)o.push({x:L(z),y:4.85,w:1,h:2.1});q.wall(c,0,0,0,D,8.1,o,.34);for(const z of A){glaze(q,L(z),.12,-.2,1.7,2.95,2,2);q.box(W(),L(z),3.2,.05,.24,.34,.14)}for(const z of B){win(q,L(z),4.85,0,1,2.1,{hood:1});q.box(w,L(z),7.08,.05,1.3,.09,.16)}q.mould(w,0,3.95,0,D,[[.04,0],[.12,.1],[.22,.2],[.22,.28]]).mould(w,0,7.9,0,D+.3,[[.05,0],[.12,.1],[.24,.2],[.24,.3]]);q.cyl(GV(),L(2.6),.1,.1,.055,7.8,.055,6)});
  bw(k,13.5,0,zf-D,16.4,8.1,[-5.5,0,5.5].flatMap(x=>[{x,y:.1,w:2.4,h:2.8},{x,y:4.7,w:1.2,h:1.9}]),.3,P);k.at(13.5,0,zf-D,P,q=>{for(const x of[-5.5,0,5.5]){glaze(q,x,.1,-.15,2.4,2.8,3,2);win(q,x,4.7,0,1.2,1.9)}});
  // cloth awnings on the front
  for(const[n,i]of[[0,4],[2,13]]){const x=5.2+u*(n+.5);k.add(atlas(),sw(new T.BoxGeometry(u-1,.04,1.25),i),x,3.2,zf+.5,0,.42);cb(k,i,x,2.8,zf+1.06,u-1,.2,.03)}
  sign(k,'kopi',5.2+u*.5,3.5,zf+.06,2.4);sign(k,'art',5.2+u*2.5,3.5,zf+.06,2.4)}

// raw steel and glass shops between brick party walls, facing both Jalan Panglima and the courtyard
function shops(k){const s=ST(),x0=13,x1=21.6,cx=17.3,w=8.6,L=[-3.4,-10,-16.6,-23.2];for(const z of L)bw(k,cx,0,z+.15,w+.5,z==-10?7.8:7.3,[],.3);
  for(let n=0;n<3;n++){const z=(L[n]+L[n+1])/2,d=6.3,lo=n==1;k.box(CO(),cx,0,z,w,.15,d);k.box(s,cx,3.35,z,w-.2,.22,d);for(const[x,a]of[[x1-.5,H2],[x0+.4,-H2]]){glaze(k,x,.15,z,d,3.1,5,2,a,.08);glaze(k,x,3.6,z,d,lo?3.3:2.9,lo?8:5,lo?1:2,a,.08);for(const q of[-.05,3.3,lo?6.85:6.4])k.box(s,x,q+.05,z,.26,.26,d);for(const e of[-3.05,3.05])k.box(s,x,.1,z+e,.2,lo?6.9:6.4,.16)}
    const y=lo?7.1:6.65;k.add(GV(),new T.BoxGeometry(w+1,.08,d+.1),cx,y+.15,z,0,0,.05);for(let i=0;i<15;i++)k.add(GV(),new T.BoxGeometry(w+1,.05,.07),cx,y+.21,z-3+i*.43,0,0,.05);
    k.box(WD(),cx,.15,z-2.7,w-1.6,2.6,.35);for(let i=0;i<16;i++)cb(k,[7,2,9,1,3,11][(i*5+n)%6],cx-3+i*.4,.6+(i%4)*.55,z-2.42,.24,.3,.14);k.box(WD(),cx+1,.15,z+.6,2.4,.75,1);for(let i=0;i<5;i++)cb(k,[10,3,2,8,1][i],cx+.2+i*.4,.9,z+.6,.2,.22,.3);k.box(WD(),cx,3.57,z+1.6,1.4,.75,.8).box(W(),cx-2,3.57,z-1.8,2.6,2.1,.08);
    for(const a of[-2.4,0,2.4]){k.cyl(s,cx+a,2.6,z,.012,.8,.012,4);k.add(LA(),new T.IcosahedronGeometry(.13,1),cx+a,2.55,z);k.box(LA(),cx+a,6,z,.8,.05,.08)}
    // creepers hung from the steel
    for(let i=0;i<3;i++)leaves(k,x0+.2,(lo?6.6:6.2)-i*.7,z-2.4+i*1.1,.35,.8,.8,26,.55,n*9+i+3)}
  k.box(s,x1-.1,2.95,-6.7,1.5,.08,5.6);sign(k,'art',21.42,3.42,-13.3,1.9,H2);
  // gate from Jalan Panglima into the courtyard
  for(const z of[1.6,-2.9])k.box(s,21.4,0,z,.2,3.7,.2);k.box(s,21.4,3.45,-.65,.24,.25,4.7);sign(k,'sq',21.56,3.05,-.65,3.6,H2)}

function court(k){const s=ST();k.box(CO(),4,0,-14.8,18.2,.1,17.2).box(CO(),-10.5,0,-15.5,11.4,.1,16).box(CO(),-2.85,0,4.8,3.9,.1,22).box(CO(),13.4,0,-.8,16.2,.1,5.2);
  // brick bands in the paving
  for(let i=0;i<6;i++)cb(k,13,-1,.1,-9.4-i*2.6,24,.012,.22);for(let i=0;i<8;i++)cb(k,13,-2.85,.1,14.6-i*2.7,3.7,.012,.22);
  // old wall left standing at the back, with vines
  bw(k,-1.7,0,-23.2,29,4.6,[-11,-6.4,-1.8,2.8,7.4].map(x=>x==-1.8?{x,y:0,w:2.2,h:3.3,arch:1}:{x,y:1,w:1.5,h:2.4,arch:1}),.4);for(let i=0;i<13;i++)leaves(k,-15+i*2.2,4.2-(i%3)*.5,-23,1.2,.8+(i%3)*.35,.35,30,.6,i+40);
  bw(k,-16.1,0,-15.4,15.4,3,[],.3,H2);
  for(const[x,z,h,q]of TREES){tree(k,x,z,h,q);for(let i=0;i<4;i++)k.at(x,0,z,i*H2,p=>p.box(CO(),0,.1,1.35,3,.42,.32).box(WD(),0,.52,1.35,3,.05,.4));leaves(k,x,.55,z,1,.25,1,40,.5,q+70)}
  // tables under parasols
  for(const[x,z,c]of[[.6,-9.4,0],[8.6,-10.6,2],[9.4,-19.4,1],[-6,-14.4,7],[0,-20.6,0]]){table(k,x,z,4,c==0?2:5,.1);k.cyl(WD(),x,.8,z,.03,1.7,.03,5);k.add(atlas(),sw(new T.ConeGeometry(1.45,.55,8),c==0?14:c==2?3:14),x,2.6,z)}
  // small carts
  for(const[x,z,i,a]of[[9.8,-14.8,13,.3],[-6.2,-20.4,1,-.4]])k.at(x,.1,z,a,q=>{cb(q,i,0,.5,0,1.8,.55,.8);q.box(WD(),0,1.05,0,1.95,.06,.95);for(const b of[-.85,.85])q.box(s,b,1.1,-.35,.05,1.25,.05).box(s,b,1.1,.35,.05,1.25,.05);cb(q,i==1?14:2,0,2.35,0,2.2,.06,1.2);for(const b of[-.6,.6])q.add(s,new T.TorusGeometry(.32,.03,5,14),b,.33,.44);q.box(LA(),0,2.25,0,.9,.05,.06)});
  // lane arch and lights on wires
  for(const x of[-4.62,-1.08])k.box(s,x,0,15.2,.16,4.1,.16);k.box(s,-2.85,3.95,15.2,3.7,.16,.2);sign(k,'sq',-2.85,3.45,15.3,3.3);
  const wire=(a,b,n)=>{let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*P)*.55,a[2]+(b[2]-a[2])*t];bar(k,s,p,q,.018);if(i<n)k.add(LA(),new T.OctahedronGeometry(.075,1),q[0],q[1]-.1,q[2]);p=q}};
  for(let i=0;i<5;i++)wire([-4.8,4.4,12.5-i*3.9],[-.95,4.5,10.6-i*3.9],6);wire([-5,5,-8],[13,5.4,-7],12);wire([-2.4,5.2,-11],[13,5.4,-16],11);wire([-9.6,5,-17.6],[4.6,5.4,-16.6],10);wire([4.6,5.4,-16.6],[13,5.2,-22],8);
  for(const[x,z,h]of[[-4.35,12.8,1.1],[-4.35,8,1.4],[-4.35,2.6,1],[-4.4,-2,1.5],[-1.3,14.4,.9],[-1.35,-5.2,1.2],[5.6,.8,1.4],[11,1,1.1],[12.4,-7.4,1.2],[12.4,-13.6,1.4],[12.4,-20.4,1.2],[-15.4,-13,1.6],[-15.4,-19,1.4],[-16,16,.9],[-5.2,16.05,.9],[.2,16.2,1],[4.4,16.2,1]])pot(k,x,z,h);
  // bicycle by the lane mouth
  k.at(-1.45,.1,11.6,H2,q=>{for(const a of[-.52,.52])q.add(s,new T.TorusGeometry(.33,.02,5,16),a,.34,0);bar(q,s,[-.52,.34,0],[-.15,.85,0],.03);bar(q,s,[-.1,.3,0],[-.2,.95,0],.03);bar(q,s,[-.1,.3,0],[.38,.8,0],.03);bar(q,s,[-.17,.8,0],[.38,.85,0],.03);bar(q,s,[.52,.34,0],[.36,1.02,0],.03);q.box(WD(),-.21,.95,0,.24,.05,.13).box(s,.36,1.02,0,.03,.03,.5)})}
// the used, lived-in layer
function wear(k){const c=C(),w=W(),D=DK(),cx=-10.5,zf=15.3,s=ST();
  // floors, kerbs, drains, steps
  k.box(FT(),cx,.16,zf-1.35,11.2,.012,2.9).box(FT(),cx,.16,6.8,10.7,.012,11.4).box(FT(),13.5,.15,14.3,16.4,.012,2.6).box(mat.brick(0x8a5f4c),4,.1,-14.8,18,.01,17).box(mat.brick(0x8a5f4c),-10.5,.1,-15.6,11.2,.01,15.6).box(mat.brick(0x8a5f4c),-2.85,.1,4.8,3.8,.01,21.8);
  drain(k,cx,.0,zf+.75,11.3);drain(k,10.4,0,16.1,22.6);k.at(22.3,0,-3.6,H2,q=>drain(q,0,0,0,38));for(const x of[-14.1,-6.9])k.box(CO(),x,0,zf+.8,1.8,.09,.7);
  // cornice blocks
  k.dentils(w,cx,7.86,zf+.02,11.2,0,.1).dentils(w,13.5,7.7,15.62,16.4,0,.11);k.at(21.79,0,8.8,H2,q=>q.dentils(w,0,7.74,.02,13.4,0,.11));
  // capitals and plinth lines of the pillars, brackets under the beam
  for(const x of[-5.4,-1.8,1.8,5.4]){k.box(w,cx+x,.5,zf-.3,.64,.05,.64).box(w,cx+x,2.8,zf-.3,.63,.05,.63).box(c,cx+x,1,zf+.0,.3,1.5,.03);for(const e of[-1,1])if(Math.abs(x+e)<5.6)k.at(cx+x+e*.29,3.18,zf-.3,0,q=>{q.add(w,new T.CylinderGeometry(.26,.03,.32,4),e*.1,.16,0,.785)})}
  // hostel lane side and far side: pipes, meters, coolers, lamps, notices
  k.at(-4.8,0,3.95,H2,q=>{const L=z=>-(z-3.95);for(const[z,y]of[[8.8,4.35],[5.3,8.05],[1.2,4.4],[-2.5,8.1],[-3,4.4]])ac(q,L(z),y+.05,0);meter(q,L(11.6),1.3,0);meter(q,L(11.1),1.3,0);for(const z of[10.4,6.8,2.6,-1])wallLamp(q,L(z),3.1,0);notice(q,L(11.9),2.1,0,4);notice(q,L(3),1.4,0,3);for(const z of[9,4.6]){glaze(q,L(z),.1,-.2,1.5,2.6,2,3,0,.05);q.box(w,L(z),2.72,.03,1.8,.1,.12).box(CO(),L(z),.0,.25,1.7,.14,.5)}q.box(c,0,.1,.03,22.4,.55,.06).box(D,0,3.75,.05,20,.035,.035).box(D,0,3.68,.05,20,.02,.02);q.at(L(2.5),.1,0,0,p=>{p.box(WD(),0,0,.03,1,2.2,.05);for(const y of[.2,1.2])p.box(SH(),0,y,.06,.7,.8,.02);p.box(D,.38,1,.09,.03,.14,.05)});for(let i=0;i<7;i++)leaves(q,L(-1.4)-i*.45,1.6+i*.75,.14,.55,.65,.16,34,.42,i+90)});
  k.at(-16.2,0,3.95,-H2,q=>{for(const[x,y]of[[4.6,4.4],[1.4,8.1],[-3,4.4],[-6.6,8.1]])ac(q,x,y,0);meter(q,8.2,1.3,0);meter(q,7.6,1.3,0);q.box(c,0,.1,.03,22.4,.55,.06).box(D,0,3.7,.05,20,.03,.03);for(const x of[5.6,.6,-4.2]){q.box(w,x,1.05,.04,1.7,1.25,.1).box(mat.glass(),x,1.13,.075,1.5,1.08,.05);for(let i=0;i<9;i++)q.box(D,x-.72+i*.18,1.13,.12,.018,1.08,.018);q.box(CO(),x,2.36,.22,2,.07,.44)}q.at(-7.6,.1,0,0,p=>{p.box(w,0,0,.03,1.2,2.4,.08).box(WD(),0,0,.07,1,2.25,.05);for(const y of[.25,1.25])p.box(SH(),0,y,.1,.7,.8,.02)});notice(q,2.6,1.5,0,4);wallLamp(q,3.6,3.1,0);wallLamp(q,-5.6,3.1,0);for(const a of[-9.2,10.4])q.cyl(D,a,.1,.12,.05,11.3,.05,7);bin(q,-10,.5,4);bin(q,-9.3,.5,9)});
  // front wires, hanging signs, flag brackets
  for(const y of[4.02,7.7])k.box(D,cx,y,zf+.2,11.2,.022,.022);k.box(D,13.5,7.62,15.86,16.3,.022,.022);k.wire([-4.9,7.75,15.5],[5.4,7.1,15.8],.5).wire([-4.9,4.05,15.5],[5.4,3.95,15.9],.35).wire([-4.9,7.9,15.5],[5.4,7.4,15.8],.7);
  for(const[x,n,y]of[[5.2,'m1',2.5],[16.26,'m2',2.5]])k.at(x+.0,y,16.2,H2,q=>{q.box(s,0,.98,0,.9,.04,.04);sign(q,n,0,.1,.05,.8);sign(q,n,0,.1,-.05,.8,P)});
  // coffee shop: crates, gas, clock, tile dado, calendar, pots on the stalls
  for(const[x,z,i]of[[-15.3,12.2,0],[-15.3,11.7,1],[-15.2,11.2,0]])for(let y=0;y<3;y++)crate(k,x,.17+y*.28,z,(i+y)%2?1:0,y*.06);for(const x of[-5.7,-6.05])cc(k,x<-6?9:1,x,.17,12.1,.15,.55,.15,12),k.cyl(GV(),x,.72,12.1,.05,.12,.08,8);
  cb(k,14,cx,.17,1.32,10.6,1.35,.03);for(let i=0;i<36;i++)k.box(CO(),cx-5.25+i*.3,.17,1.34,.008,1.35,.004);for(let j=1;j<5;j++)k.box(CO(),cx,.17+j*.28,1.34,10.6,.008,.004);cb(k,1,cx,1.52,1.34,10.6,.06,.04);k.box(GV(),cx+2.5,.17,1.8,3.2,.95,.7).box(WD(),cx-2.2,.17,1.75,2.6,2.2,.5);for(let i=0;i<22;i++)cc(k,[3,2,9,1,7,14][i%6],cx-3.35+(i%11)*.23,i<11?.95:1.62,2.02,.06,.24,.05,7);for(let i=0;i<8;i++)k.cyl(GV(),cx+1.2+i*.36,1.13,1.75,.1,.2+(i%3)*.07,.1,9);
  k.add(w,new T.CylinderGeometry(.24,.24,.05,18),cx,3,1.36,0,H2).box(D,cx,3,1.4,.02,.17,.01).box(D,cx+.06,2.99,1.4,.12,.02,.01);sign(k,'m3',cx+3.9,2,1.36,1);sign(k,'m1',cx-4.4,2.1,1.36,1);notice(k,cx+1,2,1.31,5);
  for(const x of[-12,-9.2]){for(let i=0;i<5;i++)cc(k,[3,14,3,8,3][i],x-.6+i*.28,1.06,zf-1.95,.09,.06,.1,9);for(let i=0;i<4;i++)k.box(D,x-.6+i*.4,1.5,zf-2.1,.02,.18,.02);k.box(LA(),x,1.66,zf-2.2,1.2,.03,.05)}
  // folded steel gates in each shop bay of the row, step, meters, lamps
  for(let n=0;n<3;n++){const x=5.2+5.53*(n+.5);k.box(GV(),x,3.02,13.32,5,.3,.34);for(const a of[-1,1]){for(let i=0;i<7;i++)k.box(GV(),x+a*(2.15+i*.05),.16,13.3+(i%2)*.05,.018,2.85,.05)}meter(k,x-2.42,1.4,13.1);k.box(CO(),x,.15,13.35,4.6,.07,.5);if(n!=1){for(let i=0;i<2;i++)k.box(s,x+(i?.12:-.12),1,13.18,.03,.5,.05)}cb(k,[1,7,9][n],x+2.25,.16,14.4,.36,.5,.36);notice(k,x+1.55,1.5,13.13,2)}
  for(const x of[8.2,19.2]){for(let i=0;i<3;i++)crate(k,x+i*.5,.17,14.9,[2,1,0][i],.1*i);crate(k,x+.2,.45,14.9,9)}
  k.at(21.79,0,8.8,H2,q=>{ac(q,1.4,4.3,0);ac(q,-1.6,4.3,0);ac(q,4.6,5.2,0);meter(q,5.7,1.3,0);for(const x of[-3.7,-.7,2.3])wallLamp(q,x,3.2,0);notice(q,5,1.6,0,2);q.box(w,0,.1,.03,13.4,.5,.06).box(D,0,3.8,.05,13.2,.03,.03)});for(const z of[10.2,7])pot(k,22.25,z,1);
  // hall: gutters, bolt plates, bracing, inside life, menu board on the pavement
  for(const x of[-1.5,5.75])k.box(GV(),x,6.28,4.8,.16,.13,21.9);for(const z of[14.8,4.6,-5.6])k.cyl(GV(),-1.28,.1,z,.05,6.2,.05,8);for(let i=0;i<6;i++){const z=-5.6+i*3.45;bar(k,s,[2.15,7.9,z],[4.6,6.7,z+3.45],.025);bar(k,s,[2.15,7.9,z],[-.4,6.7,z+3.45],.025);wallLampSide(k,-1.05,3.3,z+1.6)}
  for(let i=0;i<5;i++){for(const a of[-.75,.75])chair(k,1.1+a,12.8-i*3.7,a>0?-H2:H2);}for(let i=0;i<6;i++)k.cyl(s,3.55,.14,5.4-i*.95,.17,.68,.17,9);k.add(GV(),new T.CylinderGeometry(.24,.24,19,12),3.9,5.5,4.8,0,H2);for(let i=0;i<4;i++)leaves(k,.1,5.1,12-i*4.6,.45,.65,.45,34,.5,i+120);
  k.box(D,1.95,1.1,15.42,.03,.7,.07).box(D,2.35,1.1,15.42,.03,.7,.07);for(const a of[-1,1])k.box(D,3.9,.14,16.35+a*.16,.62,.95,.03);sign(k,'m1',3.9,.28,16.54,.58);sign(k,'m1',3.9,.28,16.16,.58,P);
  // steel shops: awnings, planters, lamps, coolers on the roof, bolts, party wall copings
  for(let n=0;n<3;n++){const z=-6.7-n*6.6;for(const[x,a]of[[21.35,H2],[13.1,-H2]])k.at(x,0,z,a,q=>{if(n!=0||a<0){q.add(GV(),new T.BoxGeometry(5.8,.05,1.3),0,3.42,.62,0,.12);for(const e of[-2.6,0,2.6])bar(q,s,[e,4.4,.05],[e,3.38,1.15],.03)}for(const e of[-2.85,2.85])wallLamp(q,e,2.6,.02);q.box(D,-.09,1,.09,.03,.6,.05).box(D,.09,1,.09,.03,.6,.05).box(CO(),0,0,.4,5.8,.1,.7);for(const e of[-2.2,2.2]){q.box(s,e,.1,.55,1.2,.4,.36);leaves(q,e,.75,.55,.6,.35,.22,44,.4,n*5+e+130+a)}});for(const e of[-1.3,1])k.box(GV(),17.3+e*2,n==1?7.4:6.95,z,1.1,.7,.9).cyl(D,17.3+e*2,n==1?8.1:7.65,z,.36,.05,.36,12)}
  for(const z of[-3.25,-9.85,-16.45,-23.05])k.box(CO(),17.3,z==-9.85?7.8:7.3,z-.1,9.3,.09,.42);for(const z of[-3.3,-9.9,-16.5])k.cyl(GV(),21.75,.1,z,.05,6.6,.05,8);
  k.at(17.3,0,-23.37,P,q=>{for(const x of[-2.6,0,2.6]){q.box(s,x,4,.02,1.3,1.5,.08).box(mat.glass(),x,4.06,.05,1.16,1.36,.04).box(s,x,4.06,.08,.04,1.36,.02).box(s,x,.8,.02,1.3,1.6,.08).box(mat.glass(),x,.86,.05,1.16,1.46,.04)}ac(q,1.2,3,0);ac(q,-1.4,3,0);for(const x of[-3.9,3.9])q.cyl(GV(),x,.1,.1,.055,7,.055,7)});
  // back wall: coping, buttresses, lamps, a second face with patches and pipes for the lane behind
  k.box(CO(),-1.7,4.6,-23.4,29.2,.1,.6).box(CO(),-16.25,3,-15.4,.5,.08,15.4);for(const i of[0,1,3,4,5])bw(k,-13.8+i*4.6,0,-22.95,.5,3.6,[],.25);for(const x of[-10.4,-1.2,8])wallLamp(k,x,3.2,-23.2);for(const i of[0,1,3,4]){const x=-12.7+i*4.6;for(let j=0;j<7;j++)k.box(D,x-.6+j*.2,1.02,-23.4,.02,2.2,.02)}k.at(-1.7,0,-23.6,P,q=>{q.box(D,0,3.8,.05,28,.035,.035);notice(q,-3,1.5,0,4);meter(q,4,1.4,0);bin(q,9,.5,4);bin(q,9.7,.5,9)});k.at(-16.4,0,-15.4,-H2,q=>{for(let i=0;i<5;i++)q.box(brick(),-6+i*3,0,.1,.45,2.7,.2);notice(q,1,1.4,.01,4);for(let i=0;i<4;i++)leaves(q,-5+i*3.2,2.7,.1,1.1,.7,.25,40,.5,i+150)});
  // rear of the hostel: coolers, pipes, gas, washing line
  k.at(cx,0,-7.4,P,q=>{for(const y of[4.35,8.05])ac(q,-1.2,y,0);q.cyl(D,-5.3,.1,.1,.055,11.4,.055,7).cyl(D,-5.1,.1,.1,.04,8,.04,7);wallLamp(q,-1.2,2.7,0);wallLamp(q,5,2.7,0)});
  // loose leaves, stools and bikes in the court
  const r=R(33);for(let i=0;i<70;i++){const g=new T.PlaneGeometry(.12,.06);g.rotateX(-H2);k.add(atlas(),sw(g,[2,7,9][i%3]),-14+r()*26,.125,-22.5+r()*13,r()*6)}for(let i=0;i<9;i++)cc(k,i%2?0:1,-12.6+(i%5)*.5,.1,-13+(i/5|0)*.5,.15,.45,.13,9)}
const wallLampSide=(k,x,y,z)=>k.at(x,y,z,-H2,q=>wallLamp(q,0,0,0));
export function build(){const k=new Kit();hostel(k);hall(k);row(k);shops(k);court(k);wear(k);return k.done()}
export function far(){const k=new Kit(),pl=(m,x,y,z,w,h)=>k.add(m,new T.PlaneGeometry(w,h),x,y+h/2,z),c=C(),g=mat.glass(),l=mat.flat(0x4c6a34,.9);k.box(YE(),-10.5,0,3.95,11.4,11.7,22.7).gable(TI(),-10.5,11.6,8,16,3.3,11.6,H2);pl(g,-10.5,.2,15.37,10.2,3.1);for(const y of[5.15,8.95])for(const x of[-3.6,0,3.6])pl(y>8?g:SH(),-10.5+x,y,15.37,2.9,y>8?1.5:2.1);for(const x of[-13.4,-7.9])k.box(g,x,11.7,-3.6,4,3.2,5.2);
  k.box(brick(),2.15,0,4.8,6.1,6.6,21.6).gable(GV(),2.15,6.6,4.8,6.9,2.2,22).box(g,2.15,.2,15.6,4.6,6.3,.1).box(c,13.5,0,8.8,16.6,8.3,13.6).box(c,13.5,8.3,15.4,16.6,.8,.3).gable(TI(),13.5,8.1,8.7,13.4,2.8,16.6,H2);pl(g,13.5,.2,15.66,15.6,3);for(let i=0;i<3;i++)pl(SH(),7.97+i*5.53,4.85,15.66,4.6,2.1);
  k.box(g,17.3,0,-13.3,8.6,7,20).box(GV(),17.3,7,-13.3,9.6,.15,20);for(const[x,z,h]of TREES){const s=new T.SphereGeometry(1,8,5);s.scale(h*.36,h*.24,h*.36);k.add(l,s,x,h*.76,z).box(WD(),x,0,z,.6,h*.6,.6)}return k.done(false)}
