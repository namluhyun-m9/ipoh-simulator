// Sultan Azlan Shah Airport terminal, Ipoh. The entrance follows press pictures of April 2025, after the enlargement: grey metal panels, a tall green-glazed hall under a gable,
// the name in metal letters over the doors, a flat porch on square clad piers, dark and beige floor tiles in star patterns. Local +z = landside kerb (Jalan Lapangan Terbang runs under the porch), -z = apron.
import {once as still} from '../lite.js';import {Kit as Base,mat,T,night} from './kit.js';import {color,texture,positionWorld,positionLocal,vec3,mix,smoothstep,mx_noise_float,mx_fractal_noise_float} from 'three/tsl';
export const info={id:'airport',name:'Sultan Azlan Shah Airport',cat:'station',x:2791.7,z:2992.1,ry:.8509,hide:46,clear:58,label:25,
  solid:[[0,-8.5,97.6,37],[-16.2,-30.4,18.3,7.6],[-11,21,1.2,1.2],[11,21,1.2,1.2],[-11,35.6,1.2,1.2],[11,35.6,1.2,1.2],[7.3,11.2,1.1,.9],[0,39.9,13,2.6],[-27,39.5,4.2,1.6]],enter:[0,14],pave:[[0,16,98,10],[0,25.5,24,9]]};
// same Kit, but every part is written straight into one growing buffer per material, which keeps build() quick
const U=new T.BoxGeometry(1,1,1).toNonIndexed(),UP=U.attributes.position.array,UN=U.attributes.normal.array,UU=U.attributes.uv.array,CY=new Map(),mx=new T.Matrix4(),eu=new T.Euler();
class Buf{constructor(){this.c=512;this.i=0;this.p=new Float32Array(1536);this.n=new Float32Array(1536);this.u=new Float32Array(1024)}
  room(v){if(this.i+v<=this.c)return;while(this.c<this.i+v)this.c*=2;for(const[k,s]of[['p',3],['n',3],['u',2]]){const a=new Float32Array(this.c*s);a.set(this[k]);this[k]=a}}
  put(x,y,z,a,b,c,s,t){const i=this.i++,j=i*3;this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;this.n[j]=a;this.n[j+1]=b;this.n[j+2]=c;this.u[i*2]=s;this.u[i*2+1]=t}}
class Kit extends Base{
  list(m,v){let l=(this.q??=new Map()).get(m);if(!l)this.q.set(m,l=new Buf());l.room(v);return l}
  box(m,x,y,z,w,h,d,ry=0){const l=this.list(m,36),e=this.X.elements,a=Math.cos(ry),b=Math.sin(ry),c=e[0]*a-e[8]*b,s=e[0]*b+e[8]*a,X=e[0]*x+e[8]*z+e[12],Z=e[2]*x+e[10]*z+e[14],Y=y+h/2+e[13];
    for(let i=0,j=0;i<108;i+=3,j+=2){const u=UP[i]*w,v=UP[i+2]*d;l.put(c*u+s*v+X,UP[i+1]*h+Y+(e[1]||e[9]?e[1]*(x+a*u+b*v)+e[9]*(z+a*v-b*u):0),c*v-s*u+Z,c*UN[i]+s*UN[i+2],UN[i+1],c*UN[i+2]-s*UN[i],UU[j],UU[j+1])}return this}
  add(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position.array,N=g.attributes.normal.array,V=g.attributes.uv?.array,I=g.index?.array,n=I?I.length:P.length/3,l=this.list(m,n),e=mx.makeRotationFromEuler(eu.set(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(this.X).elements;
    for(let k=0;k<n;k++){const v=I?I[k]:k,j=v*3,a=P[j],b=P[j+1],c=P[j+2],f=N[j],o=N[j+1],q=N[j+2];l.put(e[0]*a+e[4]*b+e[8]*c+e[12],e[1]*a+e[5]*b+e[9]*c+e[13],e[2]*a+e[6]*b+e[10]*c+e[14],e[0]*f+e[4]*o+e[8]*q,e[1]*f+e[5]*o+e[9]*q,e[2]*f+e[6]*o+e[10]*q,V?V[v*2]:0,V?V[v*2+1]:0)}return this}
  cyl(m,x,y,z,r,h,r2=r,n=16){const k=r+'|'+h+'|'+r2+'|'+n;let g=CY.get(k);if(!g)CY.set(k,g=new T.CylinderGeometry(r2,r,h,n));return this.add(m,g,x,y+h/2,z)}
  aircon(x,y,z,ry=0){return this.at(x,y,z,ry,k=>{k.box(frame(),0,0,.2,.8,.56,.3).cylX(dark(),-.12,.28,.36,.2,.02).box(frame(),-.12,.27,.375,.4,.02,.01).box(frame(),-.12,.08,.375,.02,.4,.01).box(dark(),.3,.1,.352,.12,.36,.01);for(const u of[-.3,.3])k.box(steel(),u,-.06,.1,.04,.05,.4)})}
  cylX(m,x,y,z,r,t){return this.add(m,new T.CylinderGeometry(r,r,t,14),x,y,z,0,Math.PI/2)}
  downpipe(x,y,z,h){this.cyl(frame(),x,y,z,.05,h,.05,8);for(let i=.6;i<h;i+=1.8)this.box(steel(),x,y+i,z,.16,.05,.13);return this}
  done(sh=true){const G=new T.Group();for(const[m,l]of this.q){const g=new T.BufferGeometry();for(const[n,a,c]of[['position',l.p,3],['normal',l.n,3],['uv',l.u,2]])g.setAttribute(n,new T.BufferAttribute(a.slice(0,l.i*c),c));const o=new T.Mesh(g,m);o.castShadow=sh&&m!==own.pane;o.receiveShadow=true;G.add(o)}this.q=null;return G}}
const own={},make=(k,f)=>own[k]??=f(),std=o=>new T.MeshStandardNodeMaterial(o);
const white=()=>mat.plaster(0xeeece4,.2),grey=()=>mat.plaster(0xb4b8b8,.2),blue=()=>mat.flat(0x1f4f86,.5),frame=()=>mat.flat(0xdfe3e4,.45,.2),glass=()=>mat.glass(0x24414e,.5),steel=()=>mat.steel(),pave=()=>mat.stone(0xa9a59b),dark=()=>mat.flat(0x34393c,.8),yellow=()=>mat.flat(0xe2b01c,.7),red=()=>mat.flat(0xb8332a,.6),
  lamp=()=>mat.lamp(0xfff0d0),brick=()=>mat.brick(0x8d6f62,0x7d766c),
  // folded metal roof: rain runs, dust and faded sheets
  roof=()=>make('roof',()=>{const m=std({roughness:.5,metalness:.25}),p=positionWorld,n=mx_fractal_noise_float(p.mul(vec3(.35,.35,.35)),4).mul(.5).add(.5),f=mx_noise_float(p.mul(vec3(2.2,2.2,2.2))).mul(.5).add(.5);m.colorNode=mix(color(0xb9c1c6),color(0x868b88),smoothstep(.45,.85,n).mul(.65)).mul(f.mul(.14).add(.9));m.roughnessNode=n.mul(.35).add(.35);return m}),
  // see-through tinted glass
  pane=()=>make('pane',()=>std({color:0x3f8272,roughness:.05,metalness:.3,transparent:true,opacity:.4,depthWrite:false})),
  // aluminium panels of the walls, white boards of the porch ceiling
  alu=()=>mat.flat(0xa6acae,.42,.35),slat=()=>make('slat',()=>{const m=std({roughness:.6}),g=positionLocal.z.div(.28).fract();const c=color(0xe9ebe8).mul(smoothstep(.0,.06,g).mul(smoothstep(1,.94,g)).mul(.6).add(.4));m.colorNode=c;m.emissiveNode=c.mul(color(0xffe2b8)).mul(night.mul(.3));return m}),
  // rooms behind the glass: they light up at night
  room=(hex,rough=.8,g=.34)=>make($c(["room",0],hex),()=>{const m=std({color:hex,roughness:rough});m.emissiveNode=color(hex).mul(color(0xffd9a6)).mul(night.mul(g).add(.035));return m}),
  leaf=()=>make('leaf',()=>{const m=std({roughness:.8,side:T.DoubleSide}),n=mx_noise_float(positionWorld.mul(5)).mul(.5).add(.5);m.colorNode=mix(color(0x23451c),color(0x6a8f3a),n);return m});
const F=15,B=-27.4,D=F-B,EY=5,RISE=2.7; // wing roof: front edge, back edge, eave height, rise
const HX=14,HY=7.7,HR=3.5;                  // tall middle hall: half width, eave, rise
const PX=12.2,PZ=36.6;       // porch
const lampRed=()=>mat.lamp(0xff3a24);
const arcY=(x,w,h)=>{const R=(w*w/4+h*h)/(2*h);return Math.sqrt(Math.max(0,R*R-x*x))-R+h};
// curved roof sheet (t>0) or filled segment (t=0) in the xy plane, pushed len along z, centred
const arc=(w,h,t,len,n=28)=>{const p=[];for(let i=0;i<=n;i++){const x=-w/2+w*i/n;p.push(new T.Vector2(x,arcY(x,w,h)+t))}if(t)for(let i=n;i>=0;i--){const x=-w/2+w*i/n;p.push(new T.Vector2(x,arcY(x,w,h)))}
  const g=new T.ExtrudeGeometry(new T.Shape(p),{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);return g};
const HG=4.6,HW=2*HX+1.4,gabY=x=>HG*(1-Math.abs(x)/(HW/2)); // gable of the hall: rise, width
const gab=(w,h,t,len)=>{const p=t?[[-w/2,0],[0,h],[w/2,0],[w/2,t],[0,h+t],[-w/2,t]]:[[-w/2,0],[w/2,0],[0,h]],g=new T.ExtrudeGeometry(new T.Shape((t?[...p.slice(0,3),...p.slice(3)].reverse():p).map(q=>new T.Vector2(...q))),{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);return g};
const wingY=z=>EY+arcY(z-(F+B)/2,D,RISE);
// one picture holds every sign, screen, poster and both flags; cell = [x,y,w,h] in pixels
const AW=1024,AH=1152,CELL={front:[0,0,1024,72],lt:[140,1092,450,56],ipoh:[0,80,512,128],dep:[512,80,256,56],arr:[768,80,256,56],taxi:[512,144,256,56],park:[768,144,256,56],totem:[0,216,256,360],my:[272,216,300,150],pk:[592,216,300,150],fids:[272,376,400,200],chk:[688,376,320,52],info:[688,436,320,52],cafe:[688,496,320,72],
  gate:[0,592,250,52],toilet:[258,592,250,52],surau:[516,592,250,52],tick:[774,592,250,52],p0:[0,656,190,270],p1:[200,656,190,270],p2:[400,656,190,270],note:[600,656,190,270],vend:[800,656,150,300],atm:[0,936,130,210],nosm:[140,936,150,150],exit:[300,936,190,64],zone:[300,1010,280,70],stop:[600,936,190,190],tower:[800,970,220,60]};
const art=()=>make('art',()=>{const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;const c=cv.getContext('2d');c.fillStyle='#1f4f86';c.fillRect(0,0,AW,AH);c.textAlign='center';c.textBaseline='middle';
  const t=(k,s,f,col='#fff',dy=0,dx=0)=>{const[x,y,W,H]=CELL[k];c.font=f;c.fillStyle=col;c.fillText(s,x+W/2+dx,y+H/2+dy,W-16)},bg=(k,col)=>{c.fillStyle=col;c.fillRect(...CELL[k])},B=n=>$c(["bold ",0,"px Arial"],n),K='#1a1a1a',Y='#f2c21a';
  for(const[k,q,z]of[['front','SULTAN AZLAN SHAH',74],['lt','LAPANGAN TERBANG',46]]){bg(k,'#a6acae');t(k,q,B(z),'#5d6466',5,3);t(k,q,B(z),'#f4f6f5',2)}t('ipoh','IPOH',B(118),'#fff',6);
  for(const[k,a,b=Y,f=K]of[['dep','Berlepas  Departure'],['arr','Ketibaan  Arrival'],['taxi','Teksi  Taxi'],['park','Tempat Letak Kereta','#1d5f3a','#fff'],['gate','Pintu  Gate  1'],['toilet','Tandas  Toilet'],['surau','Surau  Prayer Room'],['tick','Kaunter  Counter'],['chk','Daftar Masuk  Check-in'],['info','Pertanyaan  Information'],['cafe','KAFE  CAFE','#5a3420','#f6e6c4'],['exit','KELUAR  EXIT','#0b7a3b','#fff'],['tower','MENARA KAWALAN','#f1f2ef','#1b437a']]){bg(k,b);t(k,a,B(26),f)}
  bg('zone','#f1f2ef');t('zone','Zon Turun Naik Penumpang',B(20),'#b3261e',-14);t('zone','Drop-off and pick-up only','18px Arial',K,16);
  t('totem','LAPANGAN TERBANG',B(25),'#fff',-146);t('totem','SULTAN',B(42),'#fff',-100);t('totem','AZLAN SHAH',B(38),'#fff',-54);t('totem','IPOH',B(66),Y,30);c.fillStyle=Y;c.fillRect(30,480,196,4);t('totem','Terminal  ↑',B(28),'#fff',124);
  {const[x,y,W,H]=CELL.my;for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#c8102e';c.fillRect(x,y+i*H/14,W,H/14+1)}c.fillStyle='#010066';c.fillRect(x,y,W/2,H*8/14);c.fillStyle='#fc0';c.beginPath();c.arc(x+W*.19,y+H*.286,H*.21,0,7);c.fill();c.fillStyle='#010066';c.beginPath();c.arc(x+W*.225,y+H*.286,H*.18,0,7);c.fill();c.fillStyle='#fc0';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=H*(i%2?.075:.16);c.lineTo(x+W*.32+Math.sin(a)*r,y+H*.286-Math.cos(a)*r)}c.fill()}
  {const[x,y,W,H]=CELL.pk;['#fff','#fc0','#111'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(x,y+i*H/3,W,H/3+1)})}
  {const[x,y,W,H]=CELL.fids;c.fillStyle='#08131f';c.fillRect(x,y,W,H);c.fillStyle='#174a7c';c.fillRect(x,y,W,36);t('fids','PELEPASAN   DEPARTURES',B(20),'#fff',-82);['Destinasi  /  Destination','Singapura  /  Singapore','Kaunter dibuka  /  Counter open','Sila daftar masuk awal','Please check in early'].forEach((q,i)=>t('fids',q,$c([0,"18px Arial"],i?'':'bold '),i==1?Y:'#cfe3f2',-42+i*28))}
  // posters: limestone hills, old arches, a bowl of noodles (all drawn here)
  const P=(k,a,b,draw,cap)=>{const[x,y,W,H]=CELL[k],g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,W,H);draw(x,y,W,H);c.fillStyle='#f7f3e6';c.fillRect(x,y+H-50,W,50);t(k,cap,B(20),K,H/2-25);c.strokeStyle='#ddd';c.lineWidth=5;c.strokeRect(x+3,y+3,W-6,H-6)};
  P('p0','#8fc3e4','#f2e2bd',(x,y,W,H)=>{for(let j=0;j<3;j++){c.fillStyle=['#8fa6a0','#5d7f66','#315a38'][j];c.beginPath();c.moveTo(x,y+H);for(let i=0;i<=20;i++)c.lineTo(x+W*i/20,y+H*(.35+j*.17)-Math.abs(Math.sin(i*.9+j*2))*42);c.lineTo(x+W,y+H);c.fill()}},'Bukit Batu Kapur');
  P('p1','#f2c98a','#d98c5a',(x,y,W,H)=>{c.fillStyle='#f5ecd6';c.fillRect(x+12,y+70,W-24,H);c.fillStyle='#6b4430';for(let i=0;i<4;i++){c.beginPath();c.arc(x+36+i*40,y+130,14,Math.PI,0);c.rect(x+22+i*40,y+130,28,80);c.fill()}},'Bandar Lama Ipoh');
  P('p2','#24504a','#123028',(x,y,W,H)=>{c.fillStyle='#f4efe2';c.beginPath();c.ellipse(x+W/2,y+118,72,60,0,0,7);c.fill();c.strokeStyle='#e8c98c';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.arc(x+W/2-20+i*5,y+118,14+i*4,i,i+3);c.stroke()}c.fillStyle='#4f8a3c';for(let i=0;i<9;i++)c.fillRect(x+60+(i*31)%70,y+90+(i*17)%50,9,5)},'Rasa Ipoh');
  {const[x,y,W,H]=CELL.note;c.fillStyle='#e9e6da';c.fillRect(x,y,W,H);for(let i=0;i<6;i++){const u=x+12+i%2*88,v=y+12+(i>>1)*84;c.fillStyle=['#fff','#fdf3c0','#d8e8f5'][i%3];c.fillRect(u,v,78,74);c.fillStyle='#555';for(let j=0;j<7;j++)c.fillRect(u+7,v+10+j*8,40+(j*23)%24,2)}}
  {const[x,y,W,H]=CELL.vend;c.fillStyle='#b8332a';c.fillRect(x,y,W,H);c.fillStyle='#e8f1f4';c.fillRect(x+10,y+16,W-46,H-90);for(let i=0;i<30;i++){c.fillStyle=['#c33','#e8a21a','#2d7d46','#2a5da8','#7a3a8a'][(i*7)%5];c.fillRect(x+15+i%5*18,y+24+(i/5|0)*33,11,24)}c.fillStyle='#222';c.fillRect(x+W-28,y+60,18,60);c.fillRect(x+14,y+H-52,W-56,30)}
  {const[x,y,W,H]=CELL.atm;c.fillStyle='#23577e';c.fillRect(x,y,W,H);c.fillStyle='#0d1c28';c.fillRect(x+18,y+46,W-36,58);c.fillStyle='#9fb4c0';c.fillRect(x+24,y+122,W-48,40);c.fillStyle='#fff';c.font=B(30);c.fillText('ATM',x+W/2,y+24)}
  {const[x,y,W,H]=CELL.nosm;c.fillStyle='#fff';c.fillRect(x,y,W,H);c.fillStyle='#222';c.fillRect(x+40,y+70,70,12);c.strokeStyle='#c8102e';c.lineWidth=13;c.beginPath();c.arc(x+W/2,y+H/2,54,0,7);c.moveTo(x+38,y+38);c.lineTo(x+W-38,y+H-38);c.stroke()}
  {const[x,y,W,H]=CELL.stop;c.fillStyle='#e9ecee';c.fillRect(x,y,W,H);c.fillStyle='#1f55a8';c.beginPath();c.arc(x+W/2,y+H/2,86,0,7);c.fill();c.strokeStyle='#c8102e';c.lineWidth=16;c.beginPath();c.arc(x+W/2,y+H/2,78,0,7);c.moveTo(x+42,y+42);c.lineTo(x+W-42,y+H-42);c.moveTo(x+W-42,y+42);c.lineTo(x+42,y+H-42);c.stroke()}
  const tx=still(new T.CanvasTexture(cv));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=std({roughness:.55});m.colorNode=texture(tx);const q=texture(tx).rgb,grey=smoothstep(.05,.12,q.r.sub(q.b).abs()).oneMinus();m.emissiveNode=q.mul(smoothstep(.5,.8,q.g).max(grey.oneMinus())).mul(night.mul(.55).add(.03));return m}); // of the metal letters only the letters shine, not the grey panel behind them
const uvCell=(g,cell)=>{const[a,b,W,H]=CELL[cell],u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(a+1+u.getX(i)*(W-2))/AW,1-(b+1+(1-u.getY(i))*(H-2))/AH);return g};
const sign=(k,cell,x,y,z,w,h,ry=0)=>k.add(art(),uvCell(new T.PlaneGeometry(w,h),cell),x,y,z,ry);
const flag=(k,cell,x,y,z,w,h)=>{for(const s of[1,-1]){const g=uvCell(new T.PlaneGeometry(w,h,14,4),cell),p=g.attributes.position;if(s<0){g.index.array.reverse()}for(let i=0;i<p.count;i++){const t=p.getX(i)/w+.5;p.setZ(i,Math.sin(t*7.5+p.getY(i)*.8)*.17*t);p.setY(i,p.getY(i)-t*t*.22)}g.computeVertexNormals();k.add(art(),g,x+w/2,y,z)}};
// leafy shrub made of many small leaves, with optional red flowers
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const shrub=(k,x,y,z,r,n=60,fl=0)=>{const M=k.X.elements,L=k.list(leaf(),n*3),R=fl?k.list(red(),fl*6):null;for(let i=0;i<n+fl;i++){const a=rnd()*6.283,b=Math.acos(rnd()*1.25-.25),q=r*(.7+.35*rnd()),t=i<n?.09+.09*rnd():.05,X=x+Math.sin(b)*Math.cos(a)*q,Y=y+Math.max(.02,Math.cos(b)*q*.9),Z=z+Math.sin(b)*Math.sin(a)*q,dx=Math.cos(a+rnd()*2-1),dy=.35+rnd()*.7,dz=Math.sin(a+rnd()*2-1),ex=-dz*.42*t,ey=(rnd()*.3-.15)*t,ez=dx*.42*t;
    let nx=ey*dz-ez*dy,ny=ez*dx-ex*dz,nz=ex*dy-ey*dx;const h=Math.hypot(nx,ny,nz)||1;nx/=h;ny/=h;nz/=h;const w=(l,f,s)=>{const px=X+f*ex+s*dx*t*2,pz=Z+f*ez+s*dz*t*2;l.put(M[0]*px+M[8]*pz+M[12],Y+f*ey+s*dy*t*2+M[13],M[2]*px+M[10]*pz+M[14],M[0]*o*nx+M[8]*o*nz,o*ny,M[2]*o*nx+M[10]*o*nz,0,0)};let o=1;
    if(i<n){w(L,-1,0);w(L,1,0);w(L,0,1)}else{w(R,-1,0);w(R,1,0);w(R,0,1);o=-1;w(R,1,0);w(R,-1,0);w(R,0,1)}}};
// linked airport seats, facing +z
const seats=(k,x,y,z,n,ry=0,m=blue())=>k.at(x,y,z,ry,q=>{q.box(steel(),0,.33,0,n*.6,.07,.09);for(const e of[-1,1]){q.box(steel(),e*(n*.3-.3),0,0,.06,.34,.06);q.box(steel(),e*(n*.3-.3),0,0,.07,.04,.6)}for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.6;q.add(m,new T.BoxGeometry(.52,.05,.46),u,.44,.02,0,-.06);q.add(m,new T.BoxGeometry(.52,.46,.04),u,.7,-.24,0,-.2);q.box(steel(),u+.29,.42,0,.035,.22,.36)}});
const desk=(k,x,y,z,w,ry=0)=>k.at(x,y,z,ry,q=>{q.box(room(0xe9e3d6),0,0,0,w,1,.65).box(blue(),0,.12,.34,w-.1,.5,.02).box(dark(),0,1,.03,w+.08,.06,.78).box(dark(),w*.22,1.06,-.05,.5,.36,.05).box(dark(),w*.22,.98,-.05,.06,.12,.06)});
const ROD={},rod=(k,m,a,b,r=.07,n=6)=>{const g=(ROD[n]??=new T.CylinderGeometry(1,1,1,n,1,true).toNonIndexed()),P=g.attributes.position.array,N=g.attributes.normal.array,e=k.X.elements,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d),y=d.map(v=>v/L),h=Math.hypot(y[0],y[2]),x=h<1e-4?[1,0,0]:[y[2]/h,0,-y[0]/h],z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=k.list(m,P.length/3),o=[0,0,0],q=[0,0,0];
  for(let i=0;i<P.length;i+=3){for(let j=0;j<3;j++){o[j]=(a[j]+b[j])/2+(P[i]*x[j]+P[i+2]*z[j])*r+P[i+1]*d[j];q[j]=N[i]*x[j]+N[i+2]*z[j]}l.put(e[0]*o[0]+e[8]*o[2]+e[12],o[1]+e[13],e[2]*o[0]+e[10]*o[2]+e[14],e[0]*q[0]+e[8]*q[2],q[1],e[2]*q[0]+e[10]*q[2],0,0)}return k};
const ribs=(k,w,h,len,step,t,ry,x,y,z)=>{const n=Math.round(len/step),g=arc(w,h,t,.07,16);for(let i=0;i<=n;i++){const o=-len/2+len*i/n;ry?k.add(roof(),g,x+o,y,z,ry):k.add(roof(),g,x,y,z+o)}};
// glazing: panes behind a grid of mullions, facing +z
const curtain=(k,x,y,z,w,h,nx,ny,ry=0)=>k.at(x,y,z,ry,q=>{q.box(pane(),0,0,-.12,w,h,.03);for(let i=0;i<=nx;i++)q.box(frame(),-w/2+w*i/nx,0,0,.09,h,.2);for(let j=0;j<=ny;j++)q.box(frame(),0,(h-.09)*j/ny,0,w,.09,.16)});

function wing(k,s){const L=48.8-HX,cx=s*(HX+L/2),n=7,bw=L/n,W=alu(),X=i=>s*(HX+bw*(i+.5));
  // roof sheet, blue edge, seams, gutter
  k.add(roof(),arc(D,RISE,.22,L+.7),s*(HX+L/2+.35),EY,(F+B)/2,Math.PI/2);ribs(k,D,RISE,L+.6,1.16,.29,Math.PI/2,s*(HX+L/2+.35),EY,(F+B)/2);
  for(const z of[F,B]){if(z>0)k.add(frame(),new T.CylinderGeometry(.4,.4,L+.7,16),s*(HX+L/2+.35),EY-.1,z-.05,0,0,Math.PI/2);else k.box(frame(),s*(HX+L/2+.35),EY-.38,z,L+.7,.62,.16);k.box(frame(),s*(HX+L/2+.35),EY+.24,z+(z>0?.08:-.08),L+.7,.09,.26)}
  k.box(room(0xe9e3d6),cx,EY-.34,(F+10)/2,L,.08,F-10); // soffit, lit at night
  // front wall
  const fh=wingY(10)-.02;k.wall(W,cx,0,10,L,fh,[...Array(n)].map((_,i)=>({x:X(i)-cx,y:i==2?.05:.75,w:3.9,h:i==2?3.45:2.75})),.45);
  for(let i=0;i<n;i++){if(i==2){curtain(k,X(i),.05,9.72,3.9,3.45,4,2);k.box(steel(),X(i),1,9.86,.05,1.1,.05)}else{curtain(k,X(i),.75,9.75,3.9,2.75,3,2);k.box(grey(),X(i),.62,10.08,4.2,.13,.36)}
    k.box(grey(),s*(HX+bw*(i+1))-(i==n-1?s*.3:0),0,10.05,.5,EY-.3,.34)}
  k.box(grey(),cx,0,10.03,L,.5,.14);
  // kerb-side posts with little brackets
  for(let i=0;i<=n;i++){const x=s*(HX+bw*i)-(i==n?s*.3:-s*.5);k.box(grey(),x,0,14,.62,.7,.62);k.cyl(frame(),x,.7,14,.15,EY-1.05,.15,14);for(const d of[-1,1])rod(k,frame(),[x,3.4,14],[x+d*1.1,EY-.36,14],.055)}
  for(let i=0;i<n;i++)k.box(lamp(),X(i),EY-.4,12.4,1.5,.07,.24);
  // gable end
  const ex=s*48.45;k.at(ex,0,0,s*Math.PI/2,q=>{const O=s>0?-1:1,cz=-8;q.wall(W,O*cz,0,.35,36,EY,[-15,-9.5,-4,4,9.5,15].map(z=>({x:z,y:1,w:3,h:2.2})).concat([{x:0,y:.05,w:1.8,h:2.5}]),.4);for(const z of[-15,-9.5,-4,4,9.5,15]){curtain(q,O*cz+z,1,.12,3,2.2,3,1);q.box(grey(),O*cz+z,.88,.42,3.3,.12,.3)}q.box(dark(),O*cz,.05,.1,1.8,2.5,.08);q.box(grey(),O*cz,2.75,.95,2.6,.14,1.4);
    q.add(W,arc(D-1,RISE-.05,0,.36),O*(F+B)/2,EY-.02,.17);q.box(grey(),O*(F+B)/2,EY-.12,.4,D-1.6,.24,.2);
    for(let j=0;j<7;j++)q.add(dark(),new T.BoxGeometry(5.2-j*.28,.06,.16),O*(F+B)/2,EY+.55+j*.2,.42,0,.5)});
  // apron side
  const bh=wingY(-26)-.02;k.wall(W,cx,0,-26,L,bh,[...Array(n)].map((_,i)=>({x:-(X(i)-cx),y:i%3==1?.05:.75,w:3.9,h:i%3==1?3.45:2.75})),.45,Math.PI);
  for(let i=0;i<n;i++){const d=i%3==1;curtain(k,X(i),d?.05:.75,-25.74,3.9,d?3.45:2.75,d?4:3,2,Math.PI);k.box(grey(),X(i),d?3.62:.62,-26.12,4.3,.13,d?1.3:.36)}
  // roof plant
  for(let i=0;i<3;i++){const x=s*(23+i*8.5),z=-15,y=wingY(z)+.1;k.box(grey(),x,y,z,3,1.15,1.8);k.box(dark(),x,y+.25,z+.92,2.6,.65,.04);k.cyl(dark(),x-.7,y+1.15,z,.5,.1,.5,12);k.cyl(dark(),x+.7,y+1.15,z,.5,.1,.5,12)}
  for(let i=0;i<5;i++){const x=s*(18+i*7),z=1.5,y=wingY(z)+.16;k.cyl(steel(),x,y,z,.28,.55,.28,12);k.lathe(steel(),x,y+.5,z,[[.3,0],[.42,.14],[.38,.34],[.05,.5]],14)} // whirling roof vents
  for(let i=0;i<3;i++){const x=s*(20+i*10);k.box(steel(),x,wingY(-11)+.2,-11,.12,.1,5)}k.box(steel(),s*(HX+L/2),wingY(-12.6)+.32,-12.6,L-4,.05,.5); // cable tray and walkway
  // gutters with pipes
  for(const[z,o]of[[F+.2,-.62],[B-.2,.62]]){k.box(steel(),s*(HX+L/2+.35),EY-.02,z,L+.6,.16,.2);for(let i=1;i<=n;i+=2){const x=s*(HX+bw*i)-(i==n?s*.3:0);if(z>0){k.box(frame(),x+.22,EY-.42,14.55,.09,.09,1.1);k.cyl(frame(),x+.22,.14,14,.05,EY-.5,.05,8)}else{k.cyl(frame(),x+.42,.05,-26.12,.055,EY-.35,.055,8);k.box(frame(),x+.42,EY-.4,-26.7,.1,.1,1.2);for(const y of[1.2,2.8,4.1])k.box(steel(),x+.42,y,-26.1,.18,.05,.14)}}}
  // front wall: panel joints, louvres over the glass, tubes of light, notices
  for(const y of[3.72,4.3,4.88])k.box(dark(),cx,y,10.004,L,.022,.012);for(let i=0;i<n*3;i++)k.box(dark(),s*(HX+(i+.5)*L/n/3),3.74,10.004,.02,1.9,.012);
  for(let i=0;i<n;i++){for(let j=0;j<5;j++)k.add(frame(),new T.BoxGeometry(3.9,.02,.2),X(i),3.52+j*.075-(i==2?-.06:0),10.12,0,.6);const x=s*(HX+bw*(i+1))-(i==n-1?s*.3:0);
    k.box(steel(),x,2.45,10.3,.16,.3,.14);k.box(lamp(),x,2.5,10.38,.12,.2,.03);if(i==1||i==4){k.box(dark(),x-1.35*0,3.2,10.34,.1,.1,.28);k.cyl(dark(),x,3.13,10.5,.05,.12,.05,8)}
    if(i==0||i==5)sign(k,'nosm',x,1.75,10.235,.34,.34)}
  k.box(steel(),X(2),3.62,10.7,4.3,.1,1.5);for(const e of[-2,2])rod(k,steel(),[X(2)+e,3.7,11.4],[X(2)+e,4.5,10.05],.025);sign(k,s<0?'toilet':'tick',X(2),4.02,11.49,2.6,.5);k.box(dark(),X(2),3.74,11.45,2.7,.56,.05);
  // rooms behind the glass
  const R1=room(0xe9e3d6),z2=3.2;k.box(room(0xcfcbc0,.18,.2),cx,.02,6.4,L,.05,6.6);k.box(R1,cx,0,z2,L,4.4,.12);k.box(room(0xe9e3d6),cx,4.05,6.4,L,.08,6.5);for(let i=1;i<n;i++)k.box(R1,s*(HX+bw*i),0,5.4,.12,4.1,4.4*(i==3||i==5));
  for(let i=0;i<n;i++){for(const z of[4.8,7.6])k.box(lamp(),X(i),4,z,1.2,.05,.3);k.box(dark(),X(i),0,z2+.08,L/n-.2,.12,.03);
    if(s<0&&i<3){for(const e of[-1.3,1.2]){k.cyl(steel(),X(i)+e,.05,7.3,.04,.72,.04,8);k.cyl(dark(),X(i)+e,.05,7.3,.26,.03,.26,14);k.cyl(room(0x7a5a40,.55),X(i)+e,.77,7.3,.42,.04,.42,18);for(const a of[.4,2.6,4.7])k.at(X(i)+e+Math.sin(a)*.72,.05,7.3+Math.cos(a)*.72,a+Math.PI,q=>{q.box(red(),0,.44,0,.4,.05,.4);q.box(red(),0,.52,-.19,.4,.4,.04);for(const u of[-.17,.17])for(const v of[-.17,.17])q.box(steel(),u,0,v,.03,.45,.03)})}
      sign(k,'p'+i,X(i)+1.2,2.2,z2+.075,1,1.42)}
    else{desk(k,X(i)-.4,.05,5.5,2.6);seats(k,X(i),.05,8.2,4,Math.PI);sign(k,['note','p1','p0','fids','note','p2','p0'][i],X(i)-1.1,2.3,z2+.075,i==3?2:1,i==3?1:1.42);sign(k,s<0?'surau':'tick',X(i)+1,3.1,z2+.075,1.5,.31);k.box(room(0x7a5a40,.55),X(i)+1,.05,z2+.08,.95,2.1,.06)}
    if(i%2)k.box(room(0xe9e3d6),X(i)+1.2,2.65,9.5,1.35,.85,.02)} // half-drawn blind
  if(s<0){k.box(room(0x7a5a40,.55),X(1),.05,4.3,3.6,1.05,.7);k.box(dark(),X(1),1.1,4.3,3.7,.05,.8);sign(k,'cafe',X(1)-.6,2.95,z2+.08,2.2,.5);k.box(dark(),X(0),3.7,10.58,2.7,.56,.05);sign(k,'cafe',X(0),3.98,10.62,2.6,.52)}
  k.box(room(0xcfcbc0,.18,.2),cx,.02,-22.4,L,.05,6.6);k.box(R1,cx,0,-19.2,L,4.4,.12);k.box(room(0xe9e3d6),cx,4.05,-22.4,L,.08,6.5);for(let i=0;i<n;i++){k.box(lamp(),X(i),4,-22.5,1.2,.05,.3);seats(k,X(i),.05,-23.6,5,i%2?Math.PI:0);sign(k,'p'+i%3,X(i),2.3,-19.28,1,1.42,Math.PI)}
  // side wall: units, pipes, meters, lamp and drain; airside wall units
  k.at(s*49,0,0,s*Math.PI/2,q=>{const O=s>0?-1:1;for(const z of[-17.2,-12.2,-6.7,6.7,12.2]){q.aircon(O*-8+z,3.55,-.23);q.cyl(frame(),O*-8+z+.5,.3,-.2,.025,3.3,.025,6)}q.box(steel(),O*-8+2.2,1.1,-.12,.7,.9,.25);q.box(steel(),O*-8+2.9,1.25,-.12,.5,.65,.22);q.cyl(steel(),O*-8+2.3,2,-.15,.03,3,.03,6);sign(q,'note',O*-8-1.7,1.65,-.21,.5,.7);q.box(dark(),O*-8,2.95,.0,.3,.14,.3);q.box(lamp(),O*-8,2.9,.02,.24,.05,.22);
    for(const y of[3.3,EY-.45])q.box(grey(),O*-8,y,-.22,35.6,.1,.07);q.box(grey(),O*-8,0,-.2,35.6,.45,.08);q.box(pave(),O*-8,0,.35,36,.06,1);for(let i=0;i<34;i++)q.box(dark(),O*-8-17+i,.05,.55,.8,.02,.28);q.cyl(red(),O*-8-3.2,.5,-.05,.09,.45,.09,10);q.cyl(yellow(),O*-8+15,.06,.7,.08,.9,.08,8)});
  for(let i=0;i<n;i++)if(i%3!=1){k.aircon(X(i)-1.1,4.05-.35,-26.05,Math.PI);k.aircon(X(i)+.5,4.05-.35,-26.05,Math.PI)}else sign(k,'gate',X(i),4,-26.8,2.2,.45,Math.PI)}

// everything inside the tall hall, seen through the glass
function inside(k){const w=room(0xe9e3d6),fl=room(0xcfcbc0,.18,.2);k.box(fl,0,.02,-8,27,.05,36);k.box(w,0,0,-7,27.2,HY+1.6,.25);k.box(blue(),0,3.5,-6.85,27,.55,.06);k.add(w,gab(2*HX+.6,HG-.14,.03,36.6),0,HY-.05,-8.3);for(const s of[-1,1])k.box(w,s*(HX-.43),0,-8.2,.05,HY,35.4);
  for(let i=0;i<=26;i++)k.box(dark(),-13+i,.072,1.5,.012,.003,16.5);for(let i=0;i<=8;i++)k.box(dark(),0,.072,-6.5+i*2,26.4,.003,.012);
  // check-in line with belt, screens and queue ropes
  for(let i=0;i<6;i++){const x=1.6+i*1.95;desk(k,x,.07,-3.4,1.7);k.box(steel(),x,2.35,-3.7,.05,1.2,.05);sign(k,'fids',x,2.55,-3.62,1.1,.55);k.box(dark(),x,2.25,-3.66,1.18,.62,.05)}k.box(dark(),6.4,.07,-5.2,11.6,.4,.9);k.box(steel(),6.4,.45,-4.72,11.6,.07,.05);k.box(dark(),6.4,3.3,-3.4,6.2,.62,.08);sign(k,'chk',6.4,3.61,-3.35,5.6,.56);
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){k.cyl(steel(),2+i*1.7,.07,-.6+j*1.5,.03,.95,.03,8);k.cyl(dark(),2+i*1.7,.07,-.6+j*1.5,.16,.03,.16,12);if(i<5)k.box(red(),2.85+i*1.7,.9,-.6+j*1.5,1.7,.05,.012)}
  desk(k,-4,.07,-2.6,3);k.box(dark(),-4,2.9,-2.7,3.4,.6,.08);sign(k,'info',-4,3.2,-2.65,3.2,.52);for(const e of[-1.5,1.5])k.cyl(steel(),-4+e,3.5,-2.7,.02,HY-2.8,.02,6);
  for(const x of[1.2,11.6])k.cyl(steel(),x>5?9.3:3.5,3.9,-3.4,.02,HY-3,.02,6);
  sign(k,'fids',-4.4,4.9,-6.8,4,2);k.box(dark(),-4.4,3.85,-6.86,4.15,2.1,.06);sign(k,'p0',-10.8,2.05,-6.8,1.5,2.1);sign(k,'p1',-8.8,2.05,-6.8,1.5,2.1);sign(k,'p2',-12.7,2.05,-6.8,1.3,1.85);k.box(room(0x7a5a40,.55),-1.2,.05,-6.85,1.8,2.3,.08);sign(k,'exit',-1.2,2.65,-6.8,1.1,.36);
  sign(k,'vend',-13.1,1.2,2.6,1,2,Math.PI/2);k.box(red(),-13.45,.07,2.6,.68,2.15,1.06);sign(k,'atm',-13.1,1.05,.9,.75,1.35,Math.PI/2);k.box(room(0xe9e3d6),-13.4,.07,.9,.58,1.9,.95);
  for(const[x,z]of[[-9.5,5.5],[-9.5,3.4],[-9.5,1.3],[9.8,6],[9.8,4]])seats(k,x,.07,z,6);k.pot(-12.9,.07,8.8,1.5,0xcfc7b6).pot(12.9,.07,8.8,1.5,0xcfc7b6).pot(-6.6,.07,-6.2,1.3,0xcfc7b6);
  for(const z of[-12,-15,-18,-21])for(const x of[-9,-3,3,9])seats(k,x,.07,z,7,z<-16?Math.PI:0);k.box(dark(),7,.07,-10,3,1,.8);sign(k,'fids',0,4.6,-7.2,4,2,Math.PI);k.box(dark(),0,3.55,-7.15,4.15,2.1,.06);sign(k,'gate',-9,3,-7.2,3,.6,Math.PI);
  // hanging lights and light trusses
  for(const x of[-9,-3,3,9])for(const z of[7,1,-4,-11,-17,-23]){k.cyl(steel(),x,6.4,z,.012,2.6,.012,4);k.lathe(steel(),x,6.1,z,[[.3,0],[.26,.12],[.08,.3],[.03,.34]],14);k.cyl(lamp(),x,6.08,z,.27,.03,.27,14)}
  const W2=2*HX+1.4;for(const z of[8,3,-2,-11,-16,-21]){let p=null;for(let i=0;i<=14;i++){const x=-13.6+27.2*i/14,t=[x,HY+arcY(x,W2,HR)-.08,z];if(p){rod(k,frame(),p,t,.06,5);rod(k,frame(),i%2?[x,HY,z]:[p[0],HY,z],i%2?p:t,.03,4)}p=t}k.box(frame(),0,HY-.05,z,27.2,.1,.1)}}

function hall(k){const W=alu(),z0=14.2,z1=-27.7,L=z0-z1,cz=(z0+z1)/2,w=2*HX+1.4;
  k.add(roof(),gab(w,HG,.26,L),0,HY,cz);{const g=gab(w,HG,.33,.07);for(let i=0;i<=36;i++)k.add(roof(),g,0,HY,z1+.1+i*(L-.2)/36)}for(const z of[z0,z1])k.add(frame(),gab(w+.1,HG,.5,.2),0,HY-.14,z);
  for(const s of[-1,1]){k.box(W,s*(HX-.2),0,cz-.6,.4,HY,L-6);k.box(frame(),s*w/2,HY-.3,cz,.14,.55,L);k.box(glass(),s*(HX+.02),HY-1.25,cz-1,.06,.75,L-9);for(let i=0;i<16;i++)k.box(frame(),s*(HX+.05),HY-1.25,z1+4+i*2.05,.12,.75,.12)}
  // both ends: glass between white piers, arched top light following the roof
  for(const[z,ry]of[[10.4,0],[-26.6,Math.PI]])k.at(0,0,z,ry,q=>{const front=!ry;
    for(const x of[-13.6,13.6])q.box(W,x,0,0,1.2,HY,.9);for(const x of[-8.4,8.4])q.box(W,x,0,.1,.7,HY+gabY(8.4)-.05,.7);
    curtain(q,-10.9,0,0,4.4,HY,4,5);curtain(q,10.9,0,0,4.4,HY,4,5);curtain(q,0,3.3,0,16.1,HY-3.3,12,3);
    q.add(pane(),gab(w-1.6,HG-.24,0,.03),0,HY,-.12);for(let i=-9;i<=9;i++){const x=i*1.34;q.box(frame(),x,HY,0,.09,Math.max(.05,gabY(x)-.3),.2)}q.box(grey(),0,HY-.12,.06,27,.3,.36);for(const y of[1.25,2.4])q.box(frame(),0,HY+y,0,w*(1-y/HG)-1.2,.08,.16);
    // door line
    q.box(front?alu():grey(),0,3.05,.25,16.1,front?1.45:.3,.7);if(front)for(const x of[-5.4,0,5.4])q.box(dark(),x,3.06,.604,.02,1.43,.004);for(const x of[-4.6,4.6]){curtain(q,x,0,-.05,3.4,3.05,2,1);q.box(dark(),x-.12,1,.12,.05,.5,.05);q.box(dark(),x+.12,1,.12,.05,.5,.05)}for(const x of[-7.2,-1.45,1.45,7.2])curtain(q,x,0,-.05,Math.abs(x)>5?1.75:2.6,3.05,Math.abs(x)>5?1:2,2);
    if(front){sign(q,'front',0,3.52,.612,9.6,.675);sign(q,'lt',0,4.13,.612,4.5,.56);sign(q,'arr',-4.6,2.86,.12,1.9,.36);sign(q,'dep',4.6,2.86,.12,1.9,.36);for(const x of[-6.6,6.6])q.box(dark(),x,4.55,.5,.4,.3,.3).box(lamp(),x,4.5,.55,.3,.05,.2);q.box(red(),7.3,0,.75,.98,2.05,.85);sign(q,'vend',7.3,1.12,1.18,.94,1.9)}});
  for(const s of[-1,1]){for(let i=1;i<7;i++)k.box(dark(),s*13.6,i*1.1,10.86,1.2,.02,.012);k.box(steel(),s*13.6,3.6,10.95,.3,.5,.18);k.box(lamp(),s*13.6,3.65,11.05,.22,.38,.03);k.cyl(frame(),s*14.35,EY+.2,11,.06,HY-EY-.2,.06,8);k.box(dark(),s*8.4,3.7,10.85,.12,.12,.4)}
  for(let i=0;i<4;i++){const z=-3-i*5;k.box(grey(),0,HY+HG+.05,z,1.6,.5,1.6);k.box(steel(),0,HY+HG+.55,z,1.8,.1,1.8)}for(const z of[11,-27])k.cyl(steel(),0,HY+HG+.2,z,.025,1.3,.01,6);
  k.box(blue(),0,HY-1.75,-27.05,12,1.65,.16);sign(k,'ipoh',0,HY-.93,-27.16,6.2,1.55,Math.PI)}

// flat porch over the drop-off road: deep fascia, clad piers and beams with dark joints, white boarded ceiling with round lights
const PB=6.55,PT=7.95;
function pier(k,x,z,h){const S=alu(),D=dark();k.box(S,x,0,z,1.15,h,1.15);k.box(D,x,0,z,1.19,.16,1.19);for(let y=1.1;y<h-.2;y+=1.1)k.box(D,x,y,z,1.158,.022,1.158);k.box(yellow(),x,.55,z,1.17,.14,1.17)}
function porch(k){const S=alu(),D=dark(),z0=PZ,z1=12.4,L=z0-z1,cz=(z0+z1)/2,w=2*PX+1;
  k.box(roof(),0,PT-.5,cz,w-.8,.3,L-.6);k.box(slat(),0,PB+.32,cz,w-.9,.05,L-.5);
  for(const s of[-1,1]){k.box(S,s*(w/2-.2),PB,cz,.4,PT-PB,L);k.box(S,s*11,PB-.25,cz,1.15,.62,L-.4);for(let i=1;i<10;i++)k.box(D,s*(w/2+.002),PB,z1+i*L/10,.012,PT-PB,.03);k.box(D,s*(w/2+.002),PB+.68,cz,.012,.025,L);for(const z of[21,35.6])pier(k,s*11,z,PB-.2)}
  for(const z of[z0-.2,z1+.2]){k.box(S,0,PB,z,w,PT-PB,.4)}for(let i=1;i<9;i++)k.box(D,-w/2+i*w/9,PB,z0+.002,.03,PT-PB,.012);k.box(D,0,PB+.68,z0+.002,w,.025,.012);k.box(frame(),0,PT,cz,w+.1,.1,L+.1);
  for(const z of[21,28.3,35.6])k.box(S,0,PB-.12,z,21,.5,.7);
  // light open beams between the big ones
  for(const z of[17,24.7,32]){for(const y of[PB-.28,PB+.2])k.box(frame(),0,y,z,21,.08,.09);let a=null;for(let i=0;i<=20;i++){const p=[-10.5+i*1.05,i%2?PB-.24:PB+.24,z];if(a)rod(k,frame(),a,p,.03,5);a=p}}
  for(const x of[-7.5,-2.5,2.5,7.5])for(const z of[14.4,19,22.8,26.6,30,33.8])k.cyl(lamp(),x,PB+.27,z,.17,.06,.17,14);
  for(const s of[-1,1]){sign(k,'zone',s*11,1.95,21.585,.95,.24);sign(k,'stop',s*11,2.75,36.185,.6,.6);k.box(steel(),s*11.6,2.5,21,.12,.34,.22);k.box(lamp(),s*11.67,2.55,21,.04,.24,.16);k.cyl(red(),s*11,1.05,20.3,.1,.5,.1,12);k.cyl(steel(),s*11.75,.1,35.6,.05,PB,.05,8)}
  // floor in front of the doors: dark tiles, beige frames and stars
  lean(k,.02,.018,k=>k.add(mat.picture('ap-tiles',1024,460,(c,W,H)=>{c.fillStyle='#3a3c3e';c.fillRect(0,0,W,H);const B='#c9bda6',K='#3a3c3e',sq=(x,y,r,f,t=0)=>{c.save();c.translate(x,y);c.rotate(t);c.fillStyle=f;c.fillRect(-r,-r,2*r,2*r);c.restore()};c.fillStyle=B;c.fillRect(0,0,W,120);c.fillRect(0,140,W,16);c.fillStyle=K;c.fillRect(330,18,364,8);for(const x of[170,512,854]){sq(x,300,92,B,Math.PI/4);sq(x,300,92,B);sq(x,300,72,K);sq(x,300,52,B,Math.PI/4);sq(x,300,52,B);sq(x,300,26,K);sq(x,62,40,K);sq(x,62,28,B);sq(x,62,14,K)}c.strokeStyle='rgba(205,200,190,.32)';c.lineWidth=1.5;for(let x=0;x<=W;x+=25.6){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y+=25.6){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}},{rough:.38}),new T.PlaneGeometry(20,9).rotateX(-Math.PI/2),0,.156,15.7))}

function tower(k){const W=white(),G=grey(),x=-16.2,z=-30.2;
  // two-storey control block
  k.box(W,x,0,z,17.4,7.6,6.9).box(W,x,7.6,-33.6,17.6,.7,.25).box(W,x-8.7,7.6,z,.25,.7,7).box(W,x+8.7,7.6,z,.25,.7,7).box(blue(),x,7.05,z,17.7,.4,7.2);
  for(const s of[-1,1])k.at(x+s*8.72,0,z,s*Math.PI/2,q=>{for(const y of[1,4.5])for(const u of[-1.9,.9]){if(s>0&&u>0&&y<2)continue;q.box(G,u,y-.14,.04,1.9,.12,.34);q.box(G,u,y+1.75,.04,1.9,.12,.34);for(const e of[-.9,.9])q.box(G,u+e,y,.04,.12,1.75,.3);q.box(glass(),u,y,-.02,1.7,1.75,.12);q.box(frame(),u,y,.06,.06,1.75,.06);q.box(frame(),u,y+1.1,.06,1.7,.05,.06)}q.box(G,0,3.55,.04,6.9,.14,.12);q.box(G,0,0,.04,6.9,.4,.12);q.aircon(2.5,5,0);q.aircon(2.5,1.6,0);q.downpipe(-3.2,0,.08,7)});
  k.box(G,x,3.55,-33.68,17.4,.14,.12).box(G,x,0,-33.68,17.4,.4,.12);k.downpipe(x-8.4,0,-33.74,7).downpipe(x+8.4,0,-33.74,7);sign(k,'tower',x,3.12,-34.6,2.3,.6,Math.PI);for(const u of[-5.1,1.75,5.1])k.aircon(x+u,2.85,-33.64,Math.PI);
  // roof of the block: units, tank, dish, cable tray
  for(const[u,v]of[[-6.5,-1.5],[-6.5,1],[6.5,1]]){k.box(G,x+u,7.6,z+v,2,1.1,1.2);k.box(dark(),x+u,7.8,z+v-.62,1.7,.65,.04);k.cyl(dark(),x+u,8.7,z+v,.42,.08,.42,14)}k.cyl(white(),x+6,7.6,z-1.7,.95,1.7,.95,20).cyl(blue(),x+6,9.3,z-1.7,1,.12,.3,20);k.box(steel(),x-3.6,7.7,z,3,.12,.4);
  k.cyl(steel(),x+3.6,7.6,z-2.2,.05,1.3,.05,8);k.lathe(frame(),x+3.6,8.8,z-2.2,[[.04,0],[.35,.1],[.6,.32],[.58,.35],[.3,.13],[.02,.05]],18);
  k.at(x,0,-33.65,Math.PI,q=>{for(const y of[1,4.5])for(let i=0;i<5;i++){const u=-6.8+i*3.4;if(y==1&&i==2){q.box(dark(),u,0,0,1.6,2.4,.1);q.box(G,u,2.6,.5,2.6,.14,1.1);continue}q.box(G,u,y-.14,.04,2.7,.12,.34);q.box(G,u,y+1.75,.04,2.7,.12,.34);for(const e of[-1.3,1.3])q.box(G,u+e,y,.04,.12,1.75,.3);q.box(glass(),u,y,-.02,2.5,1.75,.12);q.box(frame(),u,y,.06,.07,1.75,.06)}});
  // shaft
  k.at(x,0,z,0,q=>{const h=17.4;q.box(W,0,7.6,0,4.6,h-7.6,4.6);for(const a of[0,1,2,3])q.at(0,0,0,a*Math.PI/2,r=>{for(const e of[-2.1,2.1])r.box(G,e,7.6,2.3,.55,h-7.6,.3);r.box(glass(),0,9,2.3,1.1,h-10.4,.08);for(let j=0;j<6;j++)r.box(G,0,9+j*1.4,2.34,1.3,.12,.18)});
    const ring=(m,y,r1,r2,H)=>q.add(m,new T.CylinderGeometry(r2,r1,H,8),0,y+H/2,0,Math.PI/8),oct=(r,y,fn)=>{for(let i=0;i<8;i++)q.at(0,y,0,i*Math.PI/4,p=>fn(p,r*Math.cos(Math.PI/8),2*r*Math.sin(Math.PI/8)))};
    ring(W,16.6,3.1,5,1.4);ring(W,18,5,5,.35);ring(blue(),18.35,5.04,5.04,.22);ring(W,18.4,3.7,3.7,1.35); // gallery
    oct(4.85,18.57,(p,r,l)=>{for(const y of[.45,.8,1.1])p.box(steel(),0,y,r,l,.05,.05);for(const e of[-.5,-.17,.17])p.box(steel(),e*l,0,r,.05,1.1,.05)});
    ring(dark(),19.7,3.5,3.5,.1);ring(room(0xe9e3d6),22.12,4.1,4.15,.1);q.cyl(grey(),0,19.8,0,1.15,.95,1.15,16);for(let i=0;i<8;i++)q.at(0,19.8,0,i*Math.PI/4,p=>{p.box(grey(),0,0,2.75,1.9,.72,.7);p.add(dark(),new T.BoxGeometry(.6,.42,.05),0,1,2.75,0,-.3)});for(const x of[-1,1])q.box(lamp(),x,22.05,0,.3,.05,1.4);ring(pane(),19.75,3.62,4.3,2.5);oct(3.7,19.75,(p,r,l)=>{const a=[-l/2,0,r],b=[-l/2*1.18,2.5,r*1.18];rod(p,frame(),a,b,.08);p.box(frame(),0,-.06,r,l,.14,.16);rod(p,frame(),[0,0,r],[0,2.5,r*1.18],.04)});
    ring(W,22.25,4.75,5,.5);ring(blue(),22.4,5.02,5.02,.2);ring(roof(),22.75,5,2.1,.6);
    for(const e of[-.22,.22])q.box(steel(),e+1.5,7.6,2.52,.04,11,.04);for(let y=7.9;y<18.4;y+=.32)q.box(steel(),1.5,y,2.52,.44,.03,.03);for(const e of[-1.05,1.05])for(let y=8.6;y<16;y+=1.4)q.box(dark(),0,y,e*0+2.302,3.7,.018,.01);for(let i=0;i<8;i++)q.at(0,17.05,0,i*Math.PI/4,p=>p.box(lamp(),0,.62,4.75,.3,.14,.1));q.box(steel(),2.4,23,-1.8,.5,.45,.4);q.cyl(frame(),-2.2,23,1.8,.28,.35,.12,14);q.cyl(steel(),0,23.3,0,.09,4.6,.05,8);q.cyl(steel(),1.3,23.2,.6,.035,2.6,.035,5);q.cyl(steel(),-1.2,23.2,-.8,.035,3.1,.035,5);for(const y of[25,26.2])q.box(steel(),0,y,0,1.5,.05,.05);q.cyl(lampRed(),0,27.9,0,.14,.26,.14,10)})}

// the land climbs from the doors to the road, 1.25 m in 100, and 0.3 m in 100 to the east: what lies in front of the terminal climbs with it
const lean=(k,y,sz,f)=>{const o=k.X;k.X=o.clone().multiply(new T.Matrix4().set(1,0,0,0, .00275,1,sz,y-10.4*sz, 0,0,1,0, 0,0,0,1));f(k);k.X=o},LAND=.0975;
function ground(k){const P=pave();lean(k,.02,.018,forecourt);
  // the drop-off lane under the porch, with a crossing to the doors
  lean(k,LAND,.0125,k=>{k.box(mat.stone(0x6e7072),0,-.3,25.6,26,.37,9);for(let i=0;i<7;i++)k.box(frame(),-2.7+i*.9,.07,25.6,.45,.006,6);for(const s of[-1,1])k.box(yellow(),s*8,.07,21.75,9,.006,.12).box(yellow(),s*8,.07,22,9,.006,.12)});
  k.box(P,0,0,-28.6,97,.08,5.4);
  // apron side: baggage carts, cones, steps
  for(let i=0;i<3;i++)k.at(8+i*3.1,.08,-30.6,0,q=>{q.box(blue(),0,.42,0,2.5,.1,1.3);for(const u of[-1.15,1.15])for(const v of[-.6,.6])q.box(steel(),u,.5,v,.05,1.3,.05);q.box(blue(),0,1.8,0,2.6,.06,1.4);for(const u of[-.85,.85])for(const v of[-.6,.6])q.add(dark(),new T.CylinderGeometry(.2,.2,.12,12),u,.2,v,0,Math.PI/2);q.box(steel(),1.6,.3,0,.7,.05,.05);if(i<2)for(let j=0;j<5;j++)q.box([dark(),red(),blue(),yellow()][j%4],-.9+j*.44,.52,(j%2-.5)*.4,.36,.4+.1*(j%3),.55)});
  for(let i=0;i<9;i++){const x=-4+i*3.2+(i>3?6:0);k.cyl(red(),x,.1,-31.6,.16,.6,.03,10);k.box(dark(),x,.08,-31.6,.4,.04,.4);k.cyl(frame(),x,.38,-31.6,.095,.12,.07,10)}
  // airside fence and gate at each end
  for(const s of[-1,1]){const L=s<0?17:9,x0=s*49;for(let i=0;i<=L/2.5;i++)k.cyl(steel(),x0+s*i*2.5,0,9,.04,2.5,.04,6);for(const y of[.1,.6,1.1,1.6,2.1,2.45])k.box(steel(),x0+s*L/2,y,9,L,.03,.03);for(let i=0;i<L*3;i++)k.box(steel(),x0+s*(i+.5)/3,.1,9,.018,2.35,.018)}
  // apron path marking, steps of light on the apron
  k.box(yellow(),0,.08,-31,30,.02,.14);for(const x of[-44,-33,28,42]){k.cyl(steel(),x,0,-30.6,.11,10,.07,10);k.box(steel(),x,9.9,-30.6,1.8,.1,.1);for(const e of[-.6,.6])k.add(dark(),new T.BoxGeometry(.7,.45,.22),x+e,10.1,-30.75,0,.5),k.add(lamp(),new T.BoxGeometry(.6,.36,.03),x+e,10.03,-30.88,0,.5)}}
function forecourt(k){const P=pave();k.box(P,0,-.3,15.6,97.6,.43,11);k.box(brick(),0,.13,15.4,97.4,.012,10.4);k.box(P,0,.13,10.9,97.4,.016,1);for(let i=0;i<98;i++)k.box(i%2?dark():frame(),-48.5+i,0,21.15,.99,.16,.22);for(let i=0;i<13;i++){k.box(steel(),-48+i*8,.0,21.5,.8,.012,.42);for(let j=0;j<7;j++)k.box(dark(),-48.33+i*8+j*.11,.012,21.5,.05,.004,.34)};k.box(P,0,.13,21,3.2,.02,.35);
  // tactile strip, bollards, trolleys, benches, planters
  const Y=yellow();k.box(Y,0,.14,20.3,22,.02,.3);for(let i=-7;i<=7;i++)if(Math.abs(i)!=7||1)k.cyl(Y,i*1.36,.14,20.8,.08,.85,.08,8);
  for(const s of[-1,1]){for(let i=0;i<3;i++){const x=s*(20+i*10);k.box(grey(),x,.14,18.6,6,.55,1.7);k.box(dark(),x,.66,18.6,5.6,.06,1.3);for(let j=0;j<9;j++){shrub(k,x-2.45+j*.61,.68,18.45+.3*((j*5)%2),.44+.1*((j*7)%3),105,j%2*7)}}
    for(let i=0;i<4;i++){const x=s*(17+i*9);k.at(x,.14,11.1,0,q=>{q.box(steel(),0,.42,0,2.4,.06,.5);q.box(steel(),0,.55,-.27,2.4,.42,.05);for(const e of[-1,1])q.box(dark(),e,0,0,.07,.42,.45)})}}
  for(let i=0;i<9;i++)k.at(9.6,.14,12.6+i*.36,0,q=>{q.box(steel(),0,.22,0,.6,.05,.9);q.box(steel(),0,.55,.1,.56,.04,.5);for(const e of[-.28,.28])q.box(steel(),e,.1,-.38,.04,.95,.04);q.box(blue(),0,1.02,-.4,.62,.07,.07)});
  // taxi and car park signs
  for(const[c,x,z]of[['taxi',-17,20],['park',17,20]]){k.cyl(steel(),x-.9,.14,z,.05,2.9,.05,8).cyl(steel(),x+.9,.14,z,.05,2.9,.05,8).box(dark(),x,2.45,z,2.4,.6,.08);sign(k,c,x,2.75,z+.05,2.3,.52);sign(k,c,x,2.75,z-.05,2.3,.52,Math.PI)}
  // flag island and name pylon beyond the porch road
  k.box(grey(),0,0,39.9,13,.3,2.6).box(leaf(),0,.3,39.9,12.5,.05,2.1);for(const[i,c]of[[-1,'pk'],[0,'my'],[1,'pk']]){const x=i*4.4,h=i?9.4:10.6;k.cyl(white(),x,.3,39.9,.32,.3,.24,12).cyl(steel(),x,.5,39.9,.075,h,.045,10);k.add(yellow(),new T.SphereGeometry(.11,10,8),x,h+.55,39.9);flag(k,c,x+.06,h-.25,39.9,2.1,1.1);k.cyl(steel(),x+.13,1.2,39.9,.008,h-1.2,.008,4)}for(let i=0;i<46;i++)shrub(k,-6+rnd()*12,.33,39+rnd()*1.8,.12+.1*rnd(),16,0);for(let i=0;i<20;i++)for(const v of[38.85,40.95])shrub(k,-5.9+i*.62,.33,v,.22,34,2);for(const x of[-2.2,2.2]){k.box(dark(),x,.35,39.3,.3,.24,.2);k.add(lamp(),new T.BoxGeometry(.24,.16,.03),x,.5,39.42,0,-.5)}
  k.box(grey(),-27,0,39.5,4.2,.5,1.6).box(blue(),-27,.5,39.5,3.3,4.8,.5);k.box(frame(),-28.75,.5,39.5,.22,5.1,.62);sign(k,'totem',-27,2.95,39.77,3.2,4.5);sign(k,'totem',-27,2.95,39.23,3.2,4.5,Math.PI);
  // kerb life: bins, ATM, drinks machine, phone booth, notice board, pots, lamps
  for(const s of[-1,1]){for(let i=0;i<3;i++){const x=s*13.3+i*.55-.55,m=[blue(),yellow(),red()][i];k.box(m,x,.14,12.2,.46,.85,.46);k.box(dark(),x,.99,12.2,.5,.12,.5);k.box(dark(),x,.75,12.44,.26,.12,.02)}
    k.pot(s*9.6,.14,11.6,1.6,0xcfc7b6).pot(s*1.5*8,.14,11.5,1.3,0xcfc7b6).pot(s*47.6,.14,11,1.5,0xcfc7b6);
    for(const x of[s*15.2,s*30,s*46]){k.cyl(steel(),x,.14,20.4,.07,4.6,.05,10);k.cyl(dark(),x,.14,20.4,.14,.35,.1,10);k.box(steel(),x,4.65,20.75,.1,.07,.8);k.box(lamp(),x,4.6,21,.2,.05,.45);k.box(dark(),x,4.66,21,.26,.07,.52)}
    k.cyl(steel(),s*26,.14,20.2,.035,2.5,.035,8);sign(k,'stop',s*26,2.35,20.25,.55,.55);k.box(dark(),s*26,2.07,20.225,.56,.56,.02)}
  k.box(steel(),-24.6,.14,10.5,1,2.1,.8);sign(k,'atm',-24.6,1.22,10.91,.9,1.85);k.box(red(),24.6,.14,10.55,1,2.1,.85);sign(k,'vend',24.6,1.2,10.985,.96,2);k.box(frame(),34.4,.9,10.3,1.1,1.5,.08);sign(k,'note',34.4,1.65,10.345,1,1.4);
  for(const x of[-19.5,-30,31]){k.at(x,.14,16.2,0,q=>seats(q,0,0,0,4,Math.PI,steel()))}
  k.cyl(red(),-36,0,20.6,.12,.62,.1,12).cyl(red(),-36,.62,20.6,.13,.1,.05,12).box(red(),-36,.36,20.6,.4,.1,.1); // hydrant
  // low hedge and ground lamps by the pylon
  for(let i=0;i<9;i++)shrub(k,-28.9+i*.5,.5,40.1+.1*(i%2),.26,60,4);for(let i=0;i<9;i++)shrub(k,-28.9+i*.5,.5,38.9,.24,50,4);}

export function build(){sd=7;const k=new Kit();wing(k,-1);wing(k,1);hall(k);inside(k);porch(k);tower(k);ground(k);return k.done()}
export function far(){const k=new Kit(),W=white(),A=alu();k.box(A,0,0,-8,97,5.4,36);for(const s of[-1,1])k.add(roof(),arc(D,RISE,0,35.5,7),s*31.6,EY,(F+B)/2,Math.PI/2);k.box(glass(),0,.7,10.05,90,2.8,.1);k.box(frame(),0,EY-.38,F,98,.7,.5);
  k.box(A,0,0,-8,28,HY,37);k.box(glass(),0,4.5,10.55,16,HY-4.5,.1).box(glass(),0,0,10.55,26,3,.1);k.add(roof(),gab(HW,HG,.26,41.9),0,HY,-6.75).add(glass(),gab(HW-1.6,HG-.24,0,.1),0,HY,10.5);
  k.box(A,0,PB,(PZ+12.4)/2,2*PX+1,PT-PB,PZ-12.4);for(const x of[-11,11])for(const z of[21,35.6])k.box(A,x,0,z,1.15,PB,1.15);
  k.box(W,-16.2,0,-30.2,17.4,8.3,6.9).box(W,-16.2,8.3,-30.2,4.7,9,4.7);const c=(m,y,a,b,h)=>k.add(m,new T.CylinderGeometry(b,a,h,8),-16.2,y+h/2,-30.2,Math.PI/8);c(W,16.6,3.1,5,1.9);c(glass(),19.2,3.6,4.3,3);c(W,22.25,4.8,3.4,.9);return k.done(false)}
