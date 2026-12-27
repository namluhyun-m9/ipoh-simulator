// Ipoh central market with UTC Perak upstairs (the former Super Kinta). Local +z = Jalan Dato Onn Jaafar, -x = the market street with the loading yard.
// Fronts after the photo of the market in the Ipoh Echo, 13 April 2025: white ribbed bands with orange, green and yellow sweeps, an open parking deck behind breeze blocks, brick piers and
// low windows on the top floor, and PASAR BESAR IPOH in big dark letters along the ribbed top. A guess: which side carries the letters (the photo names no street), the blue UTC porch.
import {Kit,mat,T} from './kit.js';import {positionLocal,normalLocal,normalize,cross,dot,vec3,color,mix,cos,fract,floor,mod,step,smoothstep,fwidth,float} from 'three/tsl';
export const info={id:'utc',name:'UTC Ipoh (Pasar Besar)',cat:'market',x:998.2,z:139.4,ry:1.3085,hide:20,clear:62,label:21,
  solid:[[0,44.5,94.4,54.4],[10.45,2,73.5,31],[1.7,-42.4,91,58.6],[-6.6,77.8,9.8,2.1],[-6.6,95,9.8,2.1],[1.1,77.8,.9,.9],[1.1,95,.9,.9]],enter:[0,80]};
// outline: [mid x, mid z, turn, length, bays, name]
const P=Math.PI,E=[[0,74.9,0,100.8,14,'e'],[-50.4,44.5,-P/2,60.8,8,'s'],[-39.95,14.1,P,20.9,3,'y'],[-29.5,2.05,-P/2,24.1,3,'gate'],[-38.25,-10,0,17.5,2,'y'],[-47,-42.45,-P/2,64.9,9,'s'],[1.7,-74.9,P,97.4,13,'w'],[50.4,0,P/2,149.8,20,'n']];
const C={cream:()=>mat.plaster(0xe6e2d6,.4),white:()=>mat.plaster(0xf1ece0,.3),conc:()=>mat.concrete(0xb3afa4),blue:()=>mat.plaster(0x2c5f8d,.35),dark:()=>mat.flat(0x26241f,.95),roof:()=>mat.flat(0x87949a,.55,.25),green:()=>mat.plaster(0x3d7a5c,.35),steel:()=>mat.flat(0x8d9498,.5,.6),floor:()=>mat.floorTile(0xb9ad96,0x7d5a4a,0x4b6260),glass:()=>mat.glass(0x22333b,.6),tube:()=>mat.lamp(0xfff1d6),letter:()=>mat.flat(0x34373b,.6)};
// white metal with upright ribs, and breeze blocks: both drawn from metres along the wall
const own={},along=()=>dot(positionLocal,normalize(cross(vec3(0,1,.0001),normalize(normalLocal)))),RIB=()=>own.rib??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.55,metalness:.05}),x=along().div(.32),k=smoothstep(.7,.2,fwidth(x)),w=cos(x.mul(6.2832)).mul(.5).add(.5);m.colorNode=color(0xe9e8e2).mul(mix(float(.86),w.mul(.34).add(.68),k)).mul(smoothstep(-.4,1.2,cos(along().mul(.9)).add(cos(along().mul(2.3)))).mul(.1).add(.9));return m})();
const BREEZE=()=>own.breeze??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.9}),y=positionLocal.y.div(.24),x=along().div(.42).add(mod(floor(y),2).mul(.5)),fx=fract(x).sub(.5).abs(),fy=fract(y).sub(.5).abs(),k=smoothstep(.9,.3,fwidth(x)),h=step(fx,.34).mul(step(fy,.27));m.colorNode=mix(color(0xb9b8b2),color(0x2b2c2b),mix(float(.36),h,k));return m})();
const PAINT={o:()=>mat.flat(0xd4552a,.6),g:()=>mat.flat(0x7c9f45,.6),y:()=>mat.flat(0xdcb23a,.6)},sweep=(k,m,z,pts)=>k.add(m,new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p)))),0,0,z);
const WORD=['SAYUR SEGAR','BUAH-BUAHAN','KEDAI RUNCIT','IKAN & UDANG','KEDAI BUNGA','REMPAH & KARI','KOPI & TEH','KEDAI KAIN','DAGING SEGAR','KEDAI JAHIT','KUIH-MUIH','SANTAN KELAPA','MEDAN SELERA','TANGGA KE ATAS','PUSAT TRANSFORMASI BANDAR','PASAR AWAM'],COL=['#1f6b45','#b5382b','#1d4f86','#f0c23c','#a33a6e','#c96a1e','#5b3a26','#2b6f7a','#8f2620','#34406f','#e9e4d4','#2f7d4b','#1d4f86','#e9e4d4','#e8edf0','#1f6b45'];
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const PAL=['#b3402f','#cf7d33','#d9b64a','#7a9c4b','#34613a','#5f3d5c','#6b4a30','#efece2','#39618c','#c4808f','#e2cf9f','#9fb0b6','#23221f','#2c7f80','#8c2420','#c09a62'];
const atlas=()=>mat.picture('utc',2048,2048,(g)=>{const W=1024;g.scale(2,2);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#888';g.fillRect(0,0,W,W);g.textAlign='center';g.textBaseline='middle';
  WORD.forEach((t,i)=>{const x=i%2*512,y=(i>>1)*64;g.fillStyle=COL[i];g.fillRect(x,y,512,64);const pale=/^#[ef]/.test(COL[i]);g.strokeStyle=g.fillStyle=pale?'#1d3f6b':'#fdf6e2';g.lineWidth=3;g.strokeRect(x+5,y+5,502,54);g.font=$c(["bold ",0,"px Arial, sans-serif"],t.length>18?28:38);g.fillText(t,x+256,y+34,470)});
  PAL.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*64,512,64,64)});
  g.fillStyle='#b5281f';g.fillRect(0,576,1024,96);g.fillStyle='#f6d24a';g.fillRect(0,576,1024,7);g.fillRect(0,665,1024,7);g.fillStyle='#fffbe9';g.font='bold 48px Arial, sans-serif';g.fillText('SELAMAT DATANG KE PASAR BESAR IPOH',512,626,980);
  ['PINTU MASUK','KELUAR','TANDAS','LIF & TANGGA'].forEach((t,i)=>{g.fillStyle=i==1?'#1f7a45':'#1d4f86';g.fillRect(i*256,672,256,96);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=3;g.strokeRect(i*256+6,678,244,84);g.font='bold 32px Arial, sans-serif';g.fillText(t,i*256+128,722,228)});
  [['NOTIS','#f3efe2','#b5281f'],['JAGA KEBERSIHAN','#dcebd8','#1f6b45'],['DILARANG MEROKOK','#f7f3ea','#c8202f'],['WAKTU OPERASI','#e4ebf2','#1d4f86']].forEach(([t,b,f],i)=>{const x=i*128;g.fillStyle=b;g.fillRect(x,768,128,256);g.fillStyle=f;g.fillRect(x,768,128,46);g.fillStyle='#fff';g.font='bold 20px Arial, sans-serif';g.fillText(t,x+64,792,116);g.fillStyle='#4a4a46';for(let n=0;n<13;n++)g.fillRect(x+14,832+n*11,40+r()*60,3);if(i==2){g.strokeStyle=f;g.lineWidth=7;g.beginPath();g.arc(x+64,912,34,0,7);g.moveTo(x+40,888);g.lineTo(x+88,936);g.stroke()}g.fillStyle='rgba(90,70,40,.13)';g.fillRect(x,768+r()*180,128,40)});
  for(let i=0;i<14;i++){g.fillStyle=i%2?'#fff':'#c8202f';g.fillRect(512,768+i*18.3,256,18.4)}g.fillStyle='#17306e';g.fillRect(512,768,128,147);g.fillStyle='#f5cf2e';g.beginPath();g.arc(560,841,38,0,7);g.fill();g.fillStyle='#17306e';g.beginPath();g.arc(571,841,33,0,7);g.fill();g.fillStyle='#f5cf2e';g.beginPath();for(let i=0;i<28;i++){const a=i*P/14,q=i%2?12:27;g.lineTo(596+Math.cos(a)*q,841+Math.sin(a)*q)}g.fill();
  ['#f7f7f2','#f3c623','#1a1a1a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(768,768+i*85.4,256,86)})});
const cell=(g,x,y,w,h)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+3+u.getX(i)*(w-6))/1024,1-(y+3+(1-u.getY(i))*(h-6))/1024);return g};
const pic=(k,c,x,y,z,w,h,ry=0,rx=0)=>k.add(atlas(),cell(new T.PlaneGeometry(w,h),...c),x,y,z,ry,rx),sign=i=>[i%2*512,(i>>1)*64,512,64],board=i=>[i*256,672,256,96],note=i=>[i*128,768,128,256],BAN=[0,576,1024,96];
// small coloured things, all from one palette
const pal=(k,c,g,x,y,z,ry=0,rx=0,rz=0)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(c*64+32)/1024,1-544/1024);return k.add(atlas(),g,x,y,z,ry,rx,rz)},pbox=(k,c,x,y,z,w,h,d,ry=0,f=23)=>k.box(atlas(),x,y,z,w,h,d,ry,f,c),pcyl=(k,c,x,y,z,a,h,b=a,n=10)=>pal(k,c,new T.CylinderGeometry(b,a,h,n),x,y+h/2,z),
 ball=(k,c,x,y,z,a,fy=1,fz=1)=>k.ball(atlas(),c,x,y,z,a,fy,fz),any=a=>a[rnd()*a.length|0];
const GOODS=[[3,4,4,5,1,0],[1,0,2,3,14,2],[8,7,2,0,13],[11,11,9],[9,0,2,7,5],[1,14,15,2,6],[],[0,8,13,9,2],[14,0,9],[8,5,2,7],[9,3,2,7,15],[7,6,15]];
const stool=(k,c,x,z)=>{pcyl(k,c,x,.17,z,.17,.42,.13,8);pcyl(k,c,x,.59,z,.15,.04,.15,10)},crate=(k,c,x,y,z,ry=0)=>k.at(x,y,z,ry,k=>{pbox(k,12,0,.02,0,.55,.2,.37,0,4);for(const q of[-1,1]){pbox(k,c,0,0,q*.2,.6,.15,.025,0,52);pbox(k,c,0,.2,q*.2,.6,.14,.025,0,52);pbox(k,c,q*.29,0,0,.025,.34,.4,0,7)}});
;
// quick boxes and fruit: written straight into one buffer per material; f picks the faces that can be seen (1 right 2 left 4 top 8 under 16 front 32 back)
const FACE=[[1,0,0,1,-1,1,1,-1,-1,1,1,-1,1,1,1],[-1,0,0,-1,-1,-1,-1,-1,1,-1,1,1,-1,1,-1],[0,1,0,-1,1,1,1,1,1,1,1,-1,-1,1,-1],[0,-1,0,-1,-1,-1,1,-1,-1,1,-1,1,-1,-1,1],[0,0,1,-1,-1,1,1,-1,1,1,1,1,-1,1,1],[0,0,-1,1,-1,-1,-1,-1,-1,-1,1,-1,1,1,-1]],TRI=[0,1,2,0,2,3];
const ICO=(()=>{const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position.array,o=[];for(let i=0;i<p.length;i+=9)if(p[i+1]+p[i+4]+p[i+7]>-.4)o.push(...p.slice(i,i+9));return o})();
class Quick extends Kit{q=new Map();
  buf(m){let b=this.q.get(m);if(!b)this.q.set(m,b={p:new Float32Array(9e3),n:new Float32Array(9e3),u:new Float32Array(6e3),i:0});if(b.i+200>b.p.length/3)for(const a of['p','n','u']){const o=b[a];(b[a]=new Float32Array(o.length*2)).set(o)}return b}
  put(b,x,y,z,a,c,e,u,v){const i=b.i*3,j=b.i++*2;b.p[i]=x;b.p[i+1]=y;b.p[i+2]=z;b.n[i]=a;b.n[i+1]=c;b.n[i+2]=e;b.u[j]=u;b.u[j+1]=v}
  box(m,x,y,z,w,h,d,ry=0,f=this.slim&&m==C.steel()?31:63,c=-1){const b=this.buf(m),X=this.X.elements,C=Math.cos(ry),S=Math.sin(ry),U=c<0?0:(c*64+32)/1024,V=c<0?0:1-544/1024;w/=2;h/=2;d/=2;y+=h;for(let i=0;i<6;i++){if(!(f>>i&1))continue;const F=FACE[i],a=F[0]*C+F[2]*S,e=-F[0]*S+F[2]*C,nx=X[0]*a+X[8]*e,nz=X[2]*a+X[10]*e;for(const t of TRI){const j=3+t*3,u=F[j]*w,v=F[j+2]*d,A=x+u*C+v*S,B=y+F[j+1]*h,E=z-u*S+v*C;this.put(b,X[0]*A+X[8]*E+X[12],B+X[13],X[2]*A+X[10]*E+X[14],nx,F[1],nz,U,V)}}return this}
  ball(m,c,x,y,z,r,fy,fz){const b=this.buf(m),X=this.X.elements,a=rnd()*6.28,C=Math.cos(a),S=Math.sin(a),U=(c*64+32)/1024,V=1-544/1024;for(let i=0;i<ICO.length;i+=3){const u=ICO[i]*r,h=ICO[i+1]*r*fy,v=ICO[i+2]*r*fz,A=u*C+v*S,E=-u*S+v*C,nx=ICO[i]*C+ICO[i+2]/fz*S,ny=ICO[i+1]/fy,nz=-ICO[i]*S+ICO[i+2]/fz*C,l=Math.hypot(nx,ny,nz);this.put(b,X[0]*(x+A)+X[8]*(z+E)+X[12],y+h+X[13],X[2]*(x+A)+X[10]*(z+E)+X[14],(X[0]*nx+X[8]*nz)/l,ny/l,(X[2]*nx+X[10]*nz)/l,U,V)}return this}
  done(s){this.X=new T.Matrix4();for(const[m,b]of this.q){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(b.p.slice(0,b.i*3),3));g.setAttribute('normal',new T.BufferAttribute(b.n.slice(0,b.i*3),3));g.setAttribute('uv',new T.BufferAttribute(b.u.slice(0,b.i*2),2));let l=this.b.get(m);if(!l)this.b.set(m,l=[]);l.push(g)}return super.done(s)}}
// block letters made from strokes
const F={U:[0,1,0,0,0,0,1,0,1,0,1,1],T:[0,1,1,1,.5,1,.5,0],C:[1,1,0,1,0,1,0,0,0,0,1,0],P:[0,0,0,1,0,1,1,1,1,1,1,.45,1,.45,0,.45],E:[0,0,0,1,0,1,1,1,0,.5,.8,.5,0,0,1,0],A:[0,0,.5,1,.5,1,1,0,.2,.34,.8,.34],K:[0,0,0,1,0,.42,1,1,.32,.6,1,0],S:[1,1,0,1,0,1,0,.52,0,.52,1,.52,1,.52,1,0,1,0,0,0],B:[0,0,0,1,0,1,.85,1,.85,1,.85,.52,0,.52,1,.52,1,.52,1,0,1,0,0,0],I:[.5,0,.5,1],O:[0,0,0,1,0,1,1,1,1,1,1,0,1,0,0,0],H:[0,0,0,1,1,0,1,1,0,.5,1,.5]};F.R=[...F.P,.4,.45,1,0];
const text=(k,m,s,x,y,z,h,sp=1)=>{const w=h*.58,t=h*.17,adv=c=>sp*h*(c=='I'?.42:c==' '?.5:.86);let q=x-[...s].reduce((n,c)=>n+adv(c),0)/2;[...s].forEach(c=>{const f=F[c],X=q+adv(c)/2-w/2;q+=adv(c);if(!f)return;for(let j=0;j<f.length;j+=4){const a=f[j]*w,b=f[j+1]*h,d=f[j+2]*w-a,e=f[j+3]*h-b;k.add(m,new T.BoxGeometry(Math.hypot(d,e)+t,t,.22),X+a+d/2,y+b+e/2,z,0,0,Math.atan2(e,d))}})};
const core=(k,m,i,y,h,hall=-29.5)=>{for(const[a,b,c,d]of[[-50.4,50.4,14.1,74.9],[hall,50.4,-10-2*i,14.1+2*i],[-47,50.4,-74.9,-10]])k.box(m,(a+b)/2,y,(c+d)/2,b-a-2*i,h,d-c-2*i)};
const rail=(k,m,x0,y0,x1,y1,z,step=.24)=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),n=Math.round((x1-x0)/step);for(const[h,t]of[[1.1,.08],[.14,.05]])k.add(m,new T.BoxGeometry(L,t,.06),(x0+x1)/2,(y0+y1)/2+h,z,0,0,a);for(let i=0;i<=n;i++)k.box(m,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n+.1,z,.03,1,.03,0,51)};

function louvres(k,x,y,z,w,h){const m=C.white();for(let i=0;i<=Math.round(w/.3);i++)k.box(m,x-w/2+i*w/Math.round(w/.3),y,z,.05,h,.18,0,19);for(let i=0;i<=Math.round(h/.3);i++)k.box(m,x,y+i*h/Math.round(h/.3)-.025,z,w,.05,.18,0,28)}
function upper(k,x,w,kind,i){const white=C.white(),gl=C.glass(),st=C.steel(),W=w-.55;
  // open parking deck: dark inside, tube lights, two fields of breeze blocks with a plain post between them
  k.box(white,x+w/2,6.35,-.5,.55,2.4,.9);for(const s of[-1,1])k.box(BREEZE(),x+s*W*.255,6.35,-.22,W*.41,1.05,.12,0,20);k.box(white,x,6.35,-.24,W*.13,1.05,.2,0,23);k.box(white,x,7.4,-.24,W,.07,.2,0,20);
  k.box(C.tube(),x-W*.2,8.45,-3.2,1.3,.05,.08).box(C.tube(),x+W*.25,8.45,-4.6,1.3,.05,.08);if(rnd()<.55){const X=x+(rnd()-.5)*W*.5;pbox(k,any([7,11,12,0,8,14]),X,6.9,-3.4,1.7,.55,3.6);pbox(k,12,X,7.4,-3.6,1.5,.42,1.9)}
  // top floor: brick piers, white posts, a cream panel over a low strip of windows
  k.box(white,x+w/2,10.75,-.35,.5,2.4,.7);const p=W*.17;for(const s of[-1,1]){k.box(BRICK(),x+s*(W/2-p/2),10.75,-.38,p,2.35,.3,0,19);k.box(white,x+s*(W/2-p-.05),10.75,-.33,.12,2.35,.4,0,19)}
  const q=W-2*p-.2;k.box(C.cream(),x,11.95,-.42,q,1.15,.3,0,24);k.box(gl,x,10.75,-.5,q,1.2,.06,0,16);for(let j=0;j<=4;j++)k.box(st,x-q/2+j*q/4,10.75,-.45,.06,1.2,.1,0,19);k.box(st,x,11.9,-.42,q,.07,.14,0,28);for(let j=0;j<4;j++)if(rnd()<.35)k.box(white,x-q/2+(j+.5)*q/4,11.95-(rnd()<.5?.5:.95),-.465,q/4-.08,rnd()<.5?.5:.95,.01,0,16);
  if(i%2)k.downpipe(x+w/2-.4,5.2,.1,10);if(rnd()<(kind=='e'?.35:.6)){const X=x+(rnd()-.5)*q*.6;k.aircon(X,12.1,-.28);k.cyl(white,X+.36,10.9,-.2,.018,1.3,.018,5)}
  if(i%2==0){k.box(st,x+w/2,5.95,.12,.1,.3,.3);k.box(C.tube(),x+w/2,5.72,.28,.3,.2,.3)}}
const BRICK=()=>mat.brick(0x9c4a33,0xb39a86);
// what each open stall sells
function stall(k,x,w,t,m=7){const back=-3.2,g=GOODS[t],W=w-1.4,tube=C.tube(),n=Math.floor(W/.95);
  for(const y of[1.45,2.25]){k.box(C.steel(),x,y,-5.72,W,.04,.42);for(let q=-W/2+.25;q<W/2-.2;q+=.24+rnd()*.17)pbox(k,rnd()*16|0,x+q,y+.04,-5.72,.16+rnd()*.16,.15+rnd()*.32,.26,0,16+4)}
  for(const q of[-1,1]){k.box(tube,x+q*W/4,3.35,-4.3,1.2,.05,.08);k.box(C.steel(),x+q*W/4,3.4,-4.3,1.3,.04,.12)}
  k.box(C.steel(),x,3.62,back+.12,W+.4,.04,.04);
  if(t==6){ // coffee shop
    k.box(C.white(),x,.15,-4.3,W*.6,1,.6);k.box(C.steel(),x,1.15,-4.3,W*.63,.05,.68);for(let i=0;i<5;i++)pcyl(k,any([7,2,14]),x-1.2+i*.5,1.2,-4.3,.05,.13);pcyl(k,11,x+1.4,1.2,-4.3,.16,.4,.16,12);
    for(const q of[-1,1]){const X=x+q*w*.24;k.cyl(C.dark(),X,.17,-1.7,.26,.04).cyl(C.dark(),X,.2,-1.7,.035,.72);k.cyl(C.white(),X,.9,-1.7,.42,.04,.42,20);for(let a=0;a<4;a++)stool(k,q>0?0:8,X+Math.cos(a*1.57+.5)*.68,-1.7+Math.sin(a*1.57+.5)*.68);pcyl(k,7,X+.1,.94,-1.6,.045,.08);pcyl(k,14,X-.12,.94,-1.8,.03,.17)}return}
  if(t==7||t==9){ // cloth and tailoring
    for(let i=0;i<n*2;i++){const X=x-W/2+(i+.5)*W/(n*2);pbox(k,any(g),X,1.75+rnd()*.3,back+.1+(i%2)*.06,.46,1.6,.05,rnd()*.24-.12,55);if(i%2)pcyl(k,any(g),X,.95,back-.4,.07,.75,.07,8)}k.box(C.white(),x,.15,back-.45,W,.78,.7);for(let i=0;i<6;i++)pbox(k,any(g),x-W/2+.5+i*W/6,.93,back-.5,.6,.1+rnd()*.18,.4);return}
  // market bench with tilted trays
  k.box(C.conc(),x,.15,back-.35,W,.72,1);k.box(C.white(),x,.2,back+.165,W-.1,.55,.03);
  for(let row=0;row<2;row++)for(let i=0;i<n;i++){const X=x-W/2+(i+.5)*W/n,Y=.9+row*.24,Z=back-.08-row*.5,c=any(g);pbox(k,t==3||t==8?7:any([6,8,15,3]),X,Y,Z,W/n-.08,.1,.44);
    if(t==10||t==11){for(let j=0;j<4;j++)pbox(k,any(g),X-.24+(j%2)*.34,Y+.1,Z-.1+(j>>1)*.2,.26,.06+rnd()*.07,.15)}
    else if(t==3){for(let j=0;j<5;j++)ball(k,c,X-.24+j*.12,Y+.14,Z+rnd()*.06,.15,.36,.36)}
    else if(t==4){pcyl(k,8,X,Y+.05,Z,.12,.24,.15,9);for(let j=0;j<7;j++)ball(k,j<2?4:c,X+(rnd()-.5)*.34,Y+.42+rnd()*.16,Z+(rnd()-.5)*.26,.075)}
    else for(let j=0;j<m;j++)ball(k,c,X-.29+(j%3)*.27+(j>2?.13:0)+rnd()*.04,Y+.15+(j>2?.05:0)+rnd()*.03,Z+(j>2?-.1:.09),.12,.8)}
  if(t==1||t==0)for(let i=0;i<4;i++){const X=x-W/2+.7+i*W/4;k.cyl(C.dark(),X,3.1,back+.12,.008,.5,.008,4);for(let j=0;j<5;j++)ball(k,t?2:4,X+(rnd()-.5)*.16,2.72+j*.08,back+.12,.09,1.2)}
  if(t==8)for(let i=0;i<5;i++){const X=x-W/2+.6+i*W/5;k.cyl(C.steel(),X,3.3,back+.12,.008,.32,.008,4);ball(k,i%2?14:0,X,3.08,back+.12,.13,2,.7)}
  pcyl(k,11,x+W/2-.3,1.05,back+.05,.11,.05,.11);pbox(k,8,x+W/2-.3,1.1,back-.05,.2,.22,.1)}
function ground(k,x,w,kind,i){const cream=C.cream(),white=C.white(),st=C.steel(),tube=C.tube(),r=rnd(),back=-3.2,t=(i*5+kind.charCodeAt(0))%12;
  k.box(cream,x+w/2,.15,-.42,.62,4.6,.62);k.box(C.conc(),x+w/2,.15,-.42,.68,.5,.68);k.box(white,x+w/2,4,-.42,.74,.1,.74);k.box(cream,x+w/2,4.1,-1.9,.4,.6,2.6);k.box(cream,x,4.35,-.35,w,.45,.3);
  // five-foot way: fluorescent tube, cable tray, drain with gratings, bracket sign
  k.box(tube,x,4.5,-1.8,1.3,.05,.07);k.box(st,x,4.55,-1.8,1.4,.05,.14);k.box(st,x,4.62,-2.75,w,.05,.16);
  k.box(C.dark(),x,.005,.42,w-.4,.012,.3);for(let j=0;j<7;j++)k.box(st,x-w/2+.5+j*(w-1)/6,.012,.42,.05,.02,.3,0,4);
  k.box(cream,x+w/2,.15,-4.5,.3,4.7,2.8);k.box(cream,x,3.75,back-.15,w,1.2,.3);k.mould(white,x,3.72,back,w-.3,[[.03,0],[.07,.06],[.07,.12]]);
  k.box(st,x,3.92,back+.03,Math.min(w-1.2,5.7)+.1,.78,.06);pic(k,sign(t),x,4.31,back+.07,Math.min(w-1.3,5.6),.68);
  if(rnd()<.6){k.box(st,x+w/2-1.3,4.3,-1.2,.05,.4,.05);k.box(st,x+w/2-1.3,3.72,-1.2,.09,.62,1.5);for(const s of[-1,1])pic(k,sign(t),x+w/2-1.3+s*.05,4.03,-1.2,1.44,.54,s*P/2)}
  const p=rnd();if(p<.4)pic(k,note(p*10|0),x+w/2,1.95,-.1,.34,.66);
  const open=kind=='y'?.4:kind=='n'||kind=='w'?.3:.52;
  if(r<open){stall(k,x,w,t,kind=='n'||kind=='w'?4:5);if(t!=6)for(let j=0;j<4;j++)if(rnd()<.62){const X=x-w/2+1.2+j*1.4+rnd()*.3,c=any([8,0,3,2,13]),m=1+(rnd()*3|0);for(let q=0;q<m;q++)crate(k,c,X,.16+q*.35,back+.62,rnd()*.24-.12);const g=GOODS[t];for(let q=0;q<5;q++)ball(k,any(g),X-.2+q*.1,.16+m*.35-.03,back+.56+(q%2)*.12,.09)}}
  else if(r<open+(kind=='e'?.18:.4)){k.box(cream,x,.15,-4.6,w-.3,4.7,2.6);k.box(cream,x-w/2+.35,.15,back-.05,.5,3.6,.2).box(cream,x+w/2-.35,.15,back-.05,.5,3.6,.2);
    if(kind!='e'&&rnd()<.3){const m=C.green();for(const s of[-1,1]){k.box(m,x-1.2+s*.5,.17,back-.04,.96,2.5,.08);k.box(st,x-1.2+s*.1,1.1,back+.02,.04,.25,.06);louvres(k,x-1.2+s*.5,.5,back+.02,.7,.45)}louvres(k,x+1.6,1.4,back+.02,2,1.5);k.box(st,x-2.9,1.2,back-.0,.7,1.1,.3);for(let q=0;q<3;q++)k.cyl(st,x-3.1+q*.2,2.3,back+.05,.025,1.4,.025,6)}
    else{{const m=mat.flat(rnd()<.6?0x7f8b90:0x4d7391,.5,.5),W=w-1.15;for(let q=0;q<27;q++)k.at(x,0,back+.04,0,k=>{k.box(m,0,.16+q*.122,q%2*.02,W,.118,.03,0,20)});for(const s of[-1,1])k.box(m,x+s*W/2,.16,back+.06,.07,3.3,.09);k.box(m,x,3.46,back+.06,W+.14,.28,.2)};if(rnd()<.5)pic(k,note(rnd()*4|0),x+(rnd()-.5)*3,1.7,back+.11,.4,.72);if(rnd()<.5)for(let q=0;q<3;q++)pbox(k,7,x-w/2+1.4,.16+q*.38,back+.45,.72,.36,.48,rnd()*.2)}}
  else{const W=w-.9;k.box(C.glass(),x,.75,back-.22,W,3,.05);k.box(white,x,.15,back-.2,w-.4,.6,.3);for(let j=0;j<5;j++)k.box(st,x-W/2+j*W/4,.15,back-.14,.07,3.6,.12);k.box(st,x,2.8,back-.14,W,.06,.12);k.box(st,x+W/8,.2,back-.12,W/4-.1,.55,.06);k.box(st,x+W/8+.5,1,back-.02,.04,.7,.05);pic(k,note(rnd()*4|0),x-W/2+.45,2,back-.18,.5,.95);pic(k,note(rnd()*4|0),x-W/2+W/2+W/4+.5,2,back-.18,.5,.95);if(rnd()<.7)k.pot(x-W/2+.2,.16,back+.35,1.1)}
  if(rnd()<.35)pcyl(k,any([4,8]),x+w/2-.75,.16,-.45,.2,.75,.25,12);
  if(kind!='e'&&rnd()<.5){const m=any([C.blue(),C.green(),white]);k.awning(m,x,4.55,1.5,w-.7,1.5,.7);for(const s of[-1,1])k.add(st,new T.CylinderGeometry(.02,.02,1.65,5),x+s*(w/2-.4),4.1,2.25,0,1.13)}
  if(i%3==1){k.box(st,x,4.98,1.35,.05,.3,.3);k.add(st,new T.BoxGeometry(.4,.28,.12),x,5.2,1.62,0,.5);k.add(tube,new T.BoxGeometry(.34,.22,.02),x,5.17,1.69,0,.5)}}
function side(k,[x,z,ry,L,n,kind]){k.at(x,0,z,ry,k=>{const w=L/n,cream=C.cream(),white=C.white(),mid=kind=='e'?[6,7]:kind=='gate'?[0,1,2]:[];
  // three ribbed bands; the top one leans out and carries the letters
  const R=RIB();k.box(R,0,5,-.6,L,1.35,1.2).box(R,0,8.7,-.55,L,2.05,1.3).box(R,0,13.1,-.45,L,2.7,1.5);k.box(white,0,15.8,-.45,L,.14,1.62).box(white,0,13.04,-.42,L,.08,1.52).box(white,0,6.3,-.45,L,.1,1.15).box(white,0,10.7,-.45,L,.09,1.3).box(white,0,8.66,-.45,L,.08,1.28);
  k.box(BRICK(),-L/2+.3,10.75,-.38,.6,2.35,.3).box(white,-L/2+.3,6.35,-.5,.6,2.4,.9);
  // painted sweeps, one set every six bays or so
  if(kind!='y'&&kind!='gate')for(let i=0,m=Math.max(1,Math.round(L/46));i<m;i++){const a=-L/2+i*L/m,q=L/m;sweep(k,PAINT.o(),.112,[[a+.4,9.35],[a+q*.18,9.05],[a+q*.55,8.75],[a+q*.92,8.75],[a+q*.55,9.45],[a+.4,10.05]]);sweep(k,PAINT.g(),.118,[[a+q*.42,8.76],[a+q*.92,8.76],[a+q*.62,9.12]]);
    sweep(k,PAINT.y(),.012,[[a+.4,5.72],[a+q*.7,5.55],[a+.4,5.95]]);sweep(k,PAINT.o(),.012,[[a+.4,6.05],[a+q*.4,6.02],[a+.4,6.15]]);sweep(k,PAINT.o(),.012,[[a+q*.62,5.06],[a+q*.86,6.22],[a+q*.98,5.6],[a+q*.98,5.06]]);sweep(k,PAINT.g(),.018,[[a+q*.66,5.06],[a+q*.98,5.75],[a+q*.98,5.06]])}
  if(kind!='y'){k.box(C.conc(),0,4.78,.55,L-(kind=='gate'?1:0),.2,1.9);k.box(white,0,4.72,1.47,L,.34,.08)}
  k.add(C.floor(),new T.PlaneGeometry(L-.2,6.1),0,.156,-2.95,0,-P/2);k.box(C.conc(),0,.03,.08,L,.125,.16);
  k.box(cream,L/2>40?-L/2+.4:-L/2,.15,-.42,.62,4.6,.62);
  for(let i=0;i<n;i++){const X=-L/2+(i+.5)*w;if(!mid.includes(i)){upper(k,X,w,kind,i);ground(k,X,w,kind,i)}}})}
function bridge(k){const st=C.steel(),blue=C.blue(),conc=C.conc(),y=5.55,z0=75.5,z1=96.2,L=z1-z0,zm=(z0+z1)/2;
  k.box(conc,0,y-.45,zm,3.1,.45,L);for(const s of[-1,1])k.box(blue,s*1.6,y-.6,zm,.14,.8,L);
  for(const z of[77.8,95]){k.box(conc,1.1,0,z,.7,y-.9,.7);k.box(conc,0,y-.9,z,3,.45,.9)}
  k.at(0,0,zm,-P/2,q=>{rail(q,st,-L/2,y,L/2,y,1.5);const a=[];for(const[s,u]of[[-1,77.8],[1,95]])a.push(u-zm);rail(q,st,-L/2,y,a[0]-1.05,y,-1.5);rail(q,st,a[0]+1.05,y,a[1]-1.05,y,-1.5);
    for(let i=0;i<=7;i++)for(const s of[-1,1])q.box(st,-L/2+.2+i*(L-.4)/7,y,s*1.5,.09,2.5,.09)});
  // curved sheet roof
  const p=[],q=[];for(let i=0;i<=10;i++){const t=-1+i/5;p.push(new T.Vector2(t*1.95,.62*(1-t*t)));q.unshift(new T.Vector2(t*1.95,.62*(1-t*t)+.07))}
  const g=new T.ExtrudeGeometry(new T.Shape([...p,...q]),{depth:L,bevelEnabled:false});k.add(blue,g,0,y+2.45,z0);for(let i=0;i<=7;i++)k.box(st,0,y+2.42,z0+.2+i*(L-.4)/7,3.1,.08,.09);
  for(let i=0;i<4;i++)k.box(C.tube(),0,y+2.75,z0+3+i*5,.12,.07,1.2);
  for(let i=0;i<14;i++)k.box(st,0,y+2.6,z0+.7+i*1.45,2.9,.05,.05);
  for(const s of[-1,1]){k.box(C.white(),s*1.69,y-.5,zm,.03,.1,L);for(let i=0;i<9;i++)k.box(conc,s*1.3,y-.62,z0+1+i*2.3,.12,.2,.5);k.box(st,s*1.25,y-.72,zm,.08,.08,L)}k.add(C.floor(),new T.PlaneGeometry(3,L),0,y+.012,zm,0,-P/2);
  for(const z of[77.8,95])for(let i=0;i<4;i++)pbox(k,i%2?12:2,1.1,.25+i*.3,z,.74,.3,.74);
  k.at(1.72,0,zm,P/2,q=>{q.box(st,0,y+.05,.02,7.2,.95,.05);pic(q,BAN,0,y+.52,.06,7,.86)});k.at(-1.72,0,zm,-P/2,q=>{q.box(st,0,y+.05,.02,7.2,.95,.05);pic(q,BAN,0,y+.52,.06,7,.86)});
  // stairs down to both pavements
  for(const z of[77.8,95]){const n=32,r=y/n,run=.29,x0=-2.4;k.box(conc,-2,y-.3,z,.9,.3,2);for(let i=0;i<n;i++)k.box(conc,x0-(i+.5)*run,Math.max(0,y-(i+1)*r-.28),z,run+.01,Math.min(.28+r*.05,y-(i+1)*r+.01),2),pbox(k,2,x0-(i+1)*run+.03,y-(i+1)*r+.004,z,.05,.012,1.9);
    const x1=x0-n*run;for(const s of[-1,1]){const S=z+s*1.04;k.add(blue,new T.BoxGeometry(Math.hypot(n*run,y),.42,.1),(x0+x1)/2,y/2-.1,S,0,0,Math.atan2(y,n*run));rail(k,st,x1,.05,x0,y,S);rail(k,st,x0,y,-1.55,y,S)}k.box(conc,-6.6,0,z,.5,y*.55-.25,.5)}}
function entrance(k){const w=C.white(),b=C.blue(),gl=C.glass(),st=C.steel();k.at(0,0,74.9,0,k=>{
  for(const s of[-1,1]){k.box(w,s*7.5,0,-.4,1.5,18.6,3.4);k.box(b,s*7.5,.6,1.33,.5,17.2,.12)}
  k.box(b,0,13.6,.1,13.5,4.2,2.2);k.box(w,0,17.8,.05,16.9,.8,3.6);k.box(w,0,13.2,.1,13.5,.45,2.6);text(k,C.tube(),'UTC IPOH',0,15.1,1.3,1.8);pic(k,sign(14),0,14.15,1.22,6.4,.62);
  k.box(gl,0,5.5,-.9,13.5,7.8,.1);for(let i=0;i<=8;i++)k.box(st,-6.7+i*1.675,5.5,-.8,.1,7.8,.22);for(const y of[7.9,10.2,12.4])k.box(st,0,y,-.8,13.5,.1,.2);k.box(w,0,8.45,-.7,13.5,.5,.5);
  k.box(w,0,4.6,.9,13.5,.7,3.6);k.box(b,0,4.75,2.72,13.5,.4,.08);for(let i=0;i<5;i++)k.box(C.tube(),-5+i*2.5,4.54,.9,.9,.07,.3);
  for(const q of[-1,1]){k.box(gl,q*4.2,.2,-3.3,5,3.5,.06);k.box(gl,q*1.6,.2,-4,.06,2.4,1.35)}for(let i=0;i<=8;i++)if(i!=4)k.box(st,-6.7+i*1.675,.2,-3.22,.09,3.5,.16);k.box(st,0,2.65,-3.22,13.5,.1,.16);for(let i=0;i<8;i++)if(i<3||i>4)k.box(st,-5.86+i*1.675+(i%2?-.6:.6),1,-3.1,.05,.7,.05);
  // lobby seen through the open middle doors
  k.box(b,0,.2,-5.85,3.4,3.5,.1);pic(k,board(0),0,3.15,-3.1,1.9,.7);k.box(w,0,.2,-5.2,2.4,1.05,.5);k.box(st,0,1.25,-5.2,2.5,.05,.6);for(let i=0;i<3;i++)pic(k,note(i),-1+i,2.1,-5.78,.6,1.1);k.box(C.tube(),0,3.6,-4.6,2.4,.05,.3);k.box(C.dark(),0,.2,-2.5,2.8,.03,1.3);k.add(C.floor(),new T.PlaneGeometry(13.4,4.4),0,.215,-3.7,0,-P/2);
  k.box(st,0,.2,-.2,.05,.95,2.4);for(const X of[-5.6,5.6]){k.pot(X,.2,-2.5,1.4);k.box(st,X*.82,.2,-2.6,.05,1,.9)}
  for(const s of[-1,1]){for(let i=0;i<9;i++)k.box(w,s*7.5,1.7+i*1.9,1.32,1.54,.05,.05);k.box(st,s*5,18.6,2.2,.06,.06,1.6);k.add(C.tube(),new T.BoxGeometry(.6,.12,.3),s*5,18.55,3,0,.6);k.box(st,s*2.2,18.6,2.2,.06,.06,1.6);k.add(C.tube(),new T.BoxGeometry(.6,.12,.3),s*2.2,18.55,3,0,.6)}k.mould(w,0,17.4,1.2,13.5,[[.05,0],[.2,.12],[.34,.3],[.5,.4]]);k.box(w,0,3.7,-3.2,13.5,1,.3);pic(k,sign(12),-3.6,4.15,-3.03,3.8,.5);pic(k,sign(15),3.6,4.15,-3.03,3.8,.5);
  for(let i=0;i<2;i++)k.box(C.conc(),0,0,.35-i*.4,13.5,.1+i*.1,1.6);
  for(const x of[-3.4,3.4])k.box(w,x,.1,1.9,.45,4.5,.45);
  // flagpoles
  [[10.4,2],[12.2,3],[14,2]].forEach(([x,c])=>{k.cyl(w,x,0,2.7,.3,.35);k.cyl(st,x,.3,2.7,.055,10.6,.035,8);k.add(mat.gold(),new T.SphereGeometry(.09,8,6),x,11,2.7);for(const r of[0,P])pic(k,[c*256,768,256,256],x+.95,10.2,2.7+(r?-.01:.01),1.8,1,r)})})}
function roof(k){const r=C.roof(),w=C.white(),c=C.conc(),d=C.dark();core(k,c,1.1,14.2,.35);
  // three long low metal roofs with raised vents, tanks, stair heads
  for(const[x,z,L,D]of[[0,44.5,84,42],[10,2,60,22],[1.7,-43,82,44]]){k.box(C.cream(),x,14.5,z,L,1.3,D);const g=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-D/2-.8,0),new T.Vector2(D/2+.8,0),new T.Vector2(0,D*.1)]),{depth:L+1.6,bevelEnabled:false});g.translate(0,0,-L/2-.8);k.add(r,g,x,15.8,z,P/2);
    for(let i=0;i<=L/2;i++)for(const s of[-1,1])k.add(r,new T.BoxGeometry(.07,.09,Math.hypot(D/2+.8,D*.1)),x-L/2+i*2,15.83+D*.05,z+s*(D/4+.4),0,s*Math.atan2(D*.1,D/2+.8));
    k.box(d,x,15.8+D*.1-.35,z,L*.7,.9,2.2);k.add(r,new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-1.9,0),new T.Vector2(1.9,0),new T.Vector2(0,.6)]),{depth:L*.72,bevelEnabled:false}).translate(0,0,-L*.36),x,16.35+D*.1,z,P/2)}
  for(const[x,z,L,D]of[[0,44.5,84,42],[10,2,60,22],[1.7,-43,82,44]])for(let i=0;i<8;i++)for(const s of[-1,1]){const X=x-L*.44+i*L*.126,Z=z+s*D*.33,Y=15.8+D*.1*.38;k.cyl(C.steel(),X,Y-.1,Z,.28,.5,.28,10);k.lathe(C.steel(),X,Y+.4,Z,[[.3,0],[.44,.15],[.42,.35],[.2,.5],[.01,.55]],12)}
  for(const s of[-1,1])k.box(C.steel(),0,15.6,44.5+s*21.9,85.6,.2,.24).box(C.steel(),1.7,15.6,-43+s*22.9,83.6,.2,.24);
  for(const[x,z]of[[-46,60],[47,30],[47,-50],[-20,72.5],[24,72.5]]){k.cyl(C.steel(),x,14.5,z,.03,3.6,.03,6);for(let i=0;i<5;i++)k.box(C.steel(),x,16.6+i*.3,z,1.2-i*.18,.025,.025);k.add(C.white(),new T.SphereGeometry(.5,12,5,0,P*2,0,.9).scale(1,.6,1),x+1.6,15.7,z,.4,-.9)}
  for(const[x,z]of[[44,20],[44,-15],[-24,18],[-41,-70]]){k.box(C.cream(),x,14.5,z,5,4,6);k.box(w,x,18.5,z,5.6,.25,6.6);k.box(d,x-2.52,14.6,z,.06,2.2,1);for(const s of[-1,1])k.cyl(C.blue(),x,18.75,z+s*1.6,1.15,1.7,1.05,14)}
  for(let i=0;i<14;i++){const x=-44+i*6.6;k.box(C.steel(),x,14.55,70,1.6,1.3,1.1);k.add(d,new T.CircleGeometry(.45,12),x,15.86,70,0,-P/2)}}
export function build(){seed=71;const k=new Quick(),cream=C.cream();
  core(k,C.dark(),5.6,6.3,2.4);core(k,C.conc(),.7,6.15,.18);core(k,cream,1.2,8.7,5.7);core(k,cream,1.2,5,1.2);core(k,cream,6,.1,4.95,-20);core(k,C.conc(),0,0,.15);
  k.slim=1;for(const e of E)side(k,e);k.slim=0;entrance(k);bridge(k);roof(k);
  // market gate at the back of the loading yard, open to the hall behind
  k.at(-29.5,0,2.05,-P/2,k=>{const w=C.white(),b=C.blue(),st=C.steel(),tube=C.tube();for(let i=0;i<4;i++)upper(k,-9.04+i*6.02,6.02,'s',i);k.box(b,0,8.75,.14,21,1.9,.1);text(k,w,'PASAR BESAR',0,9.15,.25,1.1);for(let i=0;i<4;i++){k.box(st,-7.5+i*5,10.9,1,.05,.05,1.2);k.add(tube,new T.BoxGeometry(.4,.1,.2),-7.5+i*5,10.88,1.6,0,.5)}
    k.add(C.floor(),new T.PlaneGeometry(35.5,12),0,.157,-9,0,-P/2);
    for(let i=0;i<=4;i++){const X=-11.5+i*5.75;for(const z of[-.42,-6.5,-12.5]){k.box(cream,X,.15,z,.6,4.8,.6);k.box(b,X,.15,z,.66,1.15,.66)}k.box(cream,X,4.35,-7,.35,.6,14)}
    for(let i=0;i<4;i++){const x=-8.6+i*5.75;k.box(st,x,4.05,-.3,4.6,.66,.08);pic(k,sign([0,3,1,8][i]),x,4.38,-.24,4.5,.6);if(i%3==0)k.at(x,0,1.2,0,k=>stall(k,0,5.2,[0,3,1,8][i]));k.box(st,x,3.75,-.35,5.1,.35,.35)}
    // rows of stalls further inside, under tube lights and hanging boards
    for(let r=0;r<2;r++)for(let i=0;i<6;i++){const X=-14.5+i*5.8,Z=-8.4-r*3.2;k.box(w,X,.15,Z,4.2,.85,1);for(let j=0;j<5;j++){pbox(k,any([6,8,7]),X-1.65+j*.82,1,Z+.15,.7,.1,.6);const c=rnd()*8|0;for(let q=0;q<5;q++)ball(k,c,X-1.87+j*.82+q*.11,1.17,Z+.2+(q%2)*.12,.09)}k.box(tube,X,3.3,Z+.4,1.3,.05,.08);pic(k,sign(rnd()*12|0),X,3.35+r*.75,Z+.6,3,.4);for(const s of[-1,1])k.box(st,X+s*2.1,.15,Z,.05,3.8,.05)}
    pic(k,board(0),-14.8,3,.12,1.7,.64);pic(k,board(2),14.6,3,.12,1.7,.64)});
  // big market sign and banner on the street side
  k.at(-50.4,0,44.5,-P/2,k=>{text(k,C.letter(),'PASAR BESAR IPOH',0,13.4,.42,2.05,1.85);for(const s of[-1,0,1]){k.box(C.steel(),s*18,13,1,.05,.05,1.5);k.add(C.tube(),new T.BoxGeometry(.9,.1,.22),s*18,13.02,1.75,0,-.6)}});k.at(0,0,74.9,0,k=>text(k,C.letter(),'PASAR BESAR IPOH',-29.4,13.5,.42,1.9,1.2));
  k.at(50.4,0,20,P/2,k=>{pic(k,BAN,0,9.7,.14,12,.95);pic(k,board(0),-3.5,3.3,1.53,1.6,.6)});
  // yard: lean-to, crates, foam boxes, baskets, hand trolleys, bins, painted bays, wall ducts
  k.at(-39,0,-6.4,0,k=>{const st=C.steel();for(let i=0;i<40;i++)k.add(C.roof(),new T.BoxGeometry(.3,.035,4.6),-7.8+i*.4,3.75+(i%2)*.03,0,0,.1);for(let i=0;i<4;i++){k.box(st,-7.5+i*5,0,2,.1,3.5,.1);k.add(st,new T.BoxGeometry(.06,.1,4.5),-7.5+i*5,3.66,0,0,.1);k.box(C.tube(),-5+i*3.6,3.5,-.4,1.2,.05,.08)}
    for(let i=0;i<15;i++){const X=-7+i*.95,h=1+(rnd()*4|0),c=any([0,8,3,2,13]);if(i%5==3)for(let q=0;q<h;q++)pbox(k,7,X,q*.38,-.9,.72,.36,.48,rnd()*.2);else for(let q=0;q<h;q++)crate(k,c,X,q*.35,-1+rnd()*.3,rnd()*.2)}
    for(const X of[-4,2.5]){pbox(k,8,X,.22,1.1,.7,.06,1.15);for(const s of[-1,1]){k.cyl(st,X+s*.3,.26,.58,.02,.85,.02,6);for(const q of[-1,1])pal(k,12,new T.CylinderGeometry(.09,.09,.05,10),X+s*.28,.1,1.1+q*.42,0,0,P/2)}k.box(st,X,1.08,.58,.62,.04,.04);for(let q=0;q<3;q++)pbox(k,15,X+(rnd()-.5)*.1,.28+q*.3,1.15,.55,.3,.6)}});
  for(let i=0;i<5;i++){const X=-34+i*.9;k.box(C.green(),X,.12,11.6,.62,.95,.7);k.add(i%2?C.green():C.dark(),new T.BoxGeometry(.68,.07,.78),X,1.12,11.6,0,.08);k.box(C.dark(),X,1.02,11.2,.5,.04,.05);for(const s of[-1,1])pal(k,12,new T.CylinderGeometry(.1,.1,.06,10),X+s*.27,.1,11.9,0,0,P/2)}
  for(let i=0;i<6;i++)pbox(k,2,-48+i*2.9,.003,8,.1,.012,4.6);pbox(k,2,-40.7,.003,5.7,14.6,.012,.1);
  k.at(-39.95,0,14.1,P,k=>{const st=C.steel();for(const X of[-3.6,3.4]){k.box(st,X,4.9,.3,.55,11.2,.5);for(let i=0;i<6;i++)k.box(st,X,5.4+i*1.9,.3,.63,.08,.58);k.box(st,X,16,.55,.6,.5,1)}});
  // plants, bollards and a notice board by the entrance, dishes and gutters elsewhere
  for(const X of[-14,-11.8,9.2,16.2,18.6])k.pot(X,.16,75.4,1.25,X%2?0x2f5d63:0x2f5d63);
  k.at(19.5,0,76.1,0,k=>{for(const s of[-1,1])k.box(C.steel(),s*1.15,0,0,.09,2.3,.09);k.box(C.steel(),0,.85,0,2.3,1.45,.07);for(let i=0;i<4;i++)pic(k,note(i),-.81+i*.54,1.57,.045,.47,1.1);k.add(C.blue(),new T.BoxGeometry(2.7,.06,.6),0,2.36,.08,0,.2)});
  return k.done()}
export function far(){const k=new Kit(),c=C.cream(),b=C.blue(),g=C.glass(),d=C.dark();core(k,d,2.6,0,5);const w=RIB();core(k,w,0,4.8,1.5);core(k,w,0,8.7,2);core(k,w,0,13.1,2.8);core(k,d,3,6.3,2.4);core(k,mat.flat(0x9d8478,.9),.5,10.7,2.4);core(k,BREEZE(),.2,6.3,1.1);k.at(0,0,75,0,q=>{sweep(q,PAINT.o(),.1,[[-50,9.3],[-25,8.75],[-4,8.75],[-25,9.45],[-50,10]]);sweep(q,PAINT.g(),.12,[[-29,8.76],[-4,8.76],[-19,9.1]]);sweep(q,PAINT.o(),.1,[[8,9.3],[20,8.75],[46,8.75],[28,9.45],[8,10]])});k.at(-50.4,0,44.5,-P/2,q=>{sweep(q,PAINT.o(),.1,[[-30,9.3],[0,8.75],[26,8.75],[4,9.45],[-30,10]]);for(let i=0;i<16;i++)if(i!=5&&i!=11)q.add(C.letter(),new T.PlaneGeometry(1.2,1.9),-22.4+i*2.95,14.45,.12)});k.at(50.4,0,0,P/2,q=>{sweep(q,PAINT.o(),.1,[[-70,9.3],[-30,8.75],[50,8.75],[-20,9.45],[-70,10]])});
  for(const x of[-7.5,7.5])k.box(C.white(),x,0,74.5,1.5,18.6,3.4);k.box(b,0,13.5,75,13.5,4.5,2.2);k.box(C.white(),0,17.8,75,16.9,.8,3.6);
  for(const[x,z,L,D]of[[0,44.5,84,42],[10,2,60,22],[1.7,-43,82,44]])k.gable(C.roof(),x,15.4,z,D+1.6,D*.1+.4,L,P/2);
  k.box(b,0,5,85.8,3.2,.9,21).box(b,0,8.1,85.8,3.9,.4,21);for(const z of[77.8,95]){k.box(C.conc(),1.1,0,z,.7,5,.7);k.add(b,new T.BoxGeometry(10.8,.4,2),-7,2.7,z,0,0,Math.atan2(5.55,9.3))}
  return k.done(false)}
