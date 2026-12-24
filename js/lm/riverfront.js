// Kinta Riverfront Hotel and Suites: hotel tower, apartment tower, shared podium, and the Kinta Riverwalk across the road.
// Local axes: x along the river road, z towards the river.
import {Kit,mat,night,T} from './kit.js';
import {uv,vec2,vec3,color,mix,float,floor,fract,sin,abs,step,smoothstep,texture,cos,positionLocal,mx_noise_float} from 'three/tsl';
const EDGE=[[-72,62.8],[-57.9,62.3],[-27.9,63.4],[12.7,69.3],[47.1,76.7],[74,81.6]];
export const info={id:'riverfront',name:'Kinta Riverfront Hotel and Suites',cat:'hotel',x:662,z:-576,ry:1.1071,hide:51,clear:88,label:78,
  solid:[[-37.6,-.7,60.4,15.2],[.75,-4,16.3,22],[39.1,-4.3,60.6,22.6],[-51,-29.5,33,43],[-25.2,-22.5,18,28],[-48.6,18.9,.9,.9],[-27.6,18.9,.9,.9],[-38,22.8,14,1.2],...EDGE.slice(1).map((e,i)=>{const a=EDGE[i];return[(a[0]+e[0])/2,(a[1]+e[1])/2,Math.hypot(e[0]-a[0],e[1]-a[1]),.3,Math.atan2(a[1]-e[1],e[0]-a[0])]})],enter:[-38,11.6]};
// Kit with a faster store: thousands of small parts are written straight into one list per material,
// and plain matt colours from the kit share the palette material below, so there are few draw calls
class Fast extends Kit{
  put(m,p,n,u,c,X,sx=1,sy=1,sz=1){let q=-1;if(m.isMeshStandardMaterial&&!m.isNodeMaterial&&!m.map&&!m.transparent&&m.metalness<.55){q=COL.indexOf('#'+m.color.getHexString());if(q>=0)m=pal()}
    let l=this.b.get(m);if(!l)this.b.set(m,l={n:0,p:new Float32Array(9000),q:new Float32Array(9000),u:new Float32Array(6000)});if((l.n+c)*3>l.p.length)for(const[k,w]of[['p',3],['q',3],['u',2]]){const a=new Float32Array(Math.max(l[k].length*2,(l.n+c)*w*2));a.set(l[k]);l[k]=a}
    const e=X.elements;for(let i=0,o=l.n*3,t=l.n*2;i<c;i++,o+=3,t+=2){const x=p[3*i]*sx,y=p[3*i+1]*sy,z=p[3*i+2]*sz,a=n[3*i],b=n[3*i+1],d=n[3*i+2];for(let j=0;j<3;j++){l.p[o+j]=e[j]*x+e[4+j]*y+e[8+j]*z+e[12+j];l.q[o+j]=e[j]*a+e[4+j]*b+e[8+j]*d}l.u[t]=q<0?u?u[2*i]:0:(q+.5)/COL.length;l.u[t+1]=q<0?u?u[2*i+1]:0:.5}l.n+=c;return this}
  add(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){const q=g.index?g.toNonIndexed():g;if(!q.attributes.normal)q.computeVertexNormals();const X=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(this.X);return this.put(m,q.attributes.position.array,q.attributes.normal.array,q.attributes.uv?.array,q.attributes.position.count,X)}
  box(m,x,y,z,w,h,d,ry=0){const u=Fast.u??=new T.BoxGeometry().toNonIndexed(),a=u.attributes;return this.put(m,a.position.array,a.normal.array,a.uv.array,36,new T.Matrix4().makeRotationY(ry).setPosition(x,y+h/2,z).premultiply(this.X),w,h,d)}
  done(){const G=new T.Group();for(const[m,l]of this.b){const g=new T.BufferGeometry();for(const[k,a,w]of[['position','p',3],['normal','q',3],['uv','u',2]])g.setAttribute(k,new T.BufferAttribute(l[a].slice(0,l.n*w),w));const o=new T.Mesh(g,m);o.castShadow=!m.transparent;o.receiveShadow=true;G.add(o)}return G}}
const HX=-37.6,HW=60.4,HZ0=-8.3,HZ1=9.9,AX=39.1,AW=60.6,AZ0=-15.6,AZ1=10.9,G0=4.5,PH=15,FH=3.1;
const CREAM=()=>mat.plaster(0xeee3cb,.2),BROWN=()=>mat.plaster(0xa9694e,.14),WHITE=()=>mat.plaster(0xf7f3e9,.12);
// real ground height beside the origin, measured from the game's terrain: rows by z, columns every 20 m from x=-80
const GZ=[-10,10,22,40,58,75],GH=[[.07,.06,.04,.04,.1,.16,.21,.26,.3],[-.13,-.14,-.13,-.14,-.1,-.05,0,.05,.09],[-.23,-.23,-.23,-.23,-.22,-.17,-.12,-.08,-.04],[-.36,-.36,-.37,-.37,-.39,-.35,-.3,-.24,-.18],[-.49,-.49,-.5,-.51,-.53,-.51,-.43,-.36,-.3],[-.58,-.61,-.62,-.64,-.62,-.59,-.52,-.45,-.4]];
const gy=(x,z)=>{const a=Math.min(7.99,Math.max(0,(x+80)/20)),i=a|0,u=a-i;let j=0;while(j<4&&z>GZ[j+1])j++;const v=Math.max(0,(z-GZ[j])/(GZ[j+1]-GZ[j])),r=q=>q[i]*(1-u)+q[i+1]*u;return r(GH[j])*(1-v)+r(GH[j+1])*v};
let seed=1;const rnd=()=>{const s=Math.sin(seed++*127.1)*43758.5453;return s-Math.floor(s)};
const M={},own=(k,f)=>M[k]??=f();
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
// one material for all small plain-coloured parts: uv picks the colour
const COL=['#23272a','#c9bda6','#a5563c','#8d8a82','#5f7a3c','#5b4636','#2f8fa8','#b3261e','#e9e5da','#3f5f4a','#d8a63c','#6d5a4c','#7c7f80','#efe9da','#d8d6cc','#2a2c2c','#55585a','#cfc8b8','#2f5d63','#8a4a34','#3a3f45','#35602c','#1a1a1a','#8d9796','#9e2a22','#2f5f4a'],[DARK,PAVE,BRICK,CONC,GRASS,BARK,POOL,RED,PALE,GREEN,YEL,DECK,GREY,IVORY]=COL.keys();
const pave=()=>mat.brick(0xbfb097,0x8f8674),band=()=>mat.brick(0x94503d,0x7d7264),conc=()=>mat.stone(0xb3aea2),turf=()=>mat.stone(0x5d7a38),bark=()=>mat.stone(0x6b5643);
const pal=()=>own('pal',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.8}),t=texture(cv(COL.length*16,16,x=>COL.forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*16,0,16,16)})));m.colorNode=t.rgb;m.emissiveNode=t.rgb.mul(color(0xffc98a)).mul(night).mul(.11).mul(smoothstep(9,4,positionLocal.y));return m});
const flat=(g,u,v=.5)=>{const n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[2*i]=u;a[2*i+1]=v}g.setAttribute('uv',new T.BufferAttribute(a,2));return g};
const plain=c=>mat.flat(parseInt(COL[c].slice(1),16),.8),P=(k,c,g,...p)=>k.add(plain(c),g,...p),B=(k,c,x,y,z,w,h,d,ry=0)=>k.box(plain(c),x,y,z,w,h,d,ry);
const C=(k,c,x,y,z,r,h,r2=r,n=8)=>P(k,c,new T.CylinderGeometry(r2,r,h,n),x,y+h/2,z);
// room glass: whole part of uv = which room, fraction = place inside it. Frames, curtains and lights differ per room
const rooms=()=>own('rooms',()=>{const m=new T.MeshStandardNodeMaterial({metalness:.15}),f=fract(uv()),id=floor(uv()),h=n=>fract(sin(id.dot(vec2(12.9898,78.233)).add(n)).mul(43758.5453)),r=h(0),q=h(3.7);
  const dx=abs(f.x.sub(.5)),ln=(d,w)=>float(1).sub(smoothstep(w,w+.006,d)),fr=ln(dx,.009).max(ln(abs(dx.sub(.19)),.006)).max(ln(abs(f.y.sub(.78)),.01));
  const cur=step(mix(float(-.1),float(.34),smoothstep(.1,.75,r)),dx),fold=sin(f.x.mul(150)).mul(.12).add(.88);
  const warm=mix(color(0xffb25e),color(0xffe2b8),q);
  m.colorNode=mix(mix(color(0x24343a),color(0xb9ab90).mul(fold).mul(.62),cur.mul(.85)),color(0xe6e0d2),fr);m.roughnessNode=mix(mix(float(.08),float(.3),cur),float(.6),fr);
  m.emissiveNode=warm.mul(night).mul(step(.52,h(9.1))).mul(mix(float(.55),fold.mul(.9),cur)).mul(float(1).sub(fr.mul(.8)));return m});
const led=()=>own('led',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.5}),c=cos(vec3(0,.33,.67).add(uv().x).mul(6.2832)).mul(.5).add(.5);m.colorNode=c.mul(.5).add(.35);m.emissiveNode=c.pow(2.2).add(.05).mul(night.mul(2.6).add(.03));return m});
const leafM=()=>own('leaf',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.75,alphaTest:.4,side:T.DoubleSide}),t=texture(cv(1024,512,x=>{
  for(let i=0;i<900;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*232*(.72+.28*Math.sin(a*5+1)),l=11+rnd()*10,g=95+rnd()*95|0;x.save();x.translate(256+Math.cos(a)*d,256+Math.sin(a)*d);x.rotate(rnd()*6.28);x.fillStyle=`rgb(${g*.62|0},${g},${g*.34|0})`;x.beginPath();x.ellipse(0,0,l,l*.38,0,0,7);x.fill();x.restore()}
  x.strokeStyle='#8a8a4a';x.lineWidth=7;x.beginPath();x.moveTo(516,256);x.lineTo(1015,256);x.stroke();
  for(let i=0;i<38;i++){const u=530+i*12.4,l=215*Math.sin(Math.PI*(.14+.83*i/38));for(const s of[-1,1]){const g=115+rnd()*60|0;x.strokeStyle=`rgb(${g*.62|0},${g},${g*.36|0})`;x.lineWidth=6;x.beginPath();x.moveTo(u,256);x.quadraticCurveTo(u+l*.22,256+s*l*.55,u+l*.42,256+s*l);x.stroke()}}}));
  // floodlit crowns on the riverwalk, one colour per tree
  const n=floor(positionLocal.x.add(200).div(13)),c=cos(vec3(0,.33,.67).add(n.mul(.29)).mul(6.2832)).mul(.5).add(.5).pow(1.5).add(.04);m.colorNode=t;m.emissiveNode=t.g.mul(c).mul(night).mul(step(48,positionLocal.z)).mul(mix(float(1.15),float(.12),smoothstep(2.6,6.6,positionLocal.y.add(mx_noise_float(positionLocal.mul(.9)).mul(1.3))))).mul(.9).mul(smoothstep(.2,2.4,positionLocal.y).mul(.8).add(.2));return m});
const SHOPS=[['COFFEE HOUSE','#5a2f1d','#f6e6c4'],['CENDOL','#1f6b46','#fff4d0'],['MINI MART','#b3261e','#ffffff'],['STEAK HOUSE','#2a2522','#f0c36a'],['DIM SUM','#8c1c1c','#ffe08a'],['SALON','#e9e1d2','#5a3a4c'],['BAKERY','#d99a3a','#3a2314'],['TO LET','#efe9da','#a3201d'],['SATAY','#c2571a','#fff0c0'],['AIR KELAPA','#2c7a4b','#f4ffe0'],['NASI LEMAK','#1f4f86','#ffffff'],['PARKING','#1c4a8a','#ffffff']];
const signs=()=>own('signs',()=>{const t=cv(1024,1152,x=>{x.textAlign='center';x.textBaseline='middle';const big=(s,y,h,c,f='Georgia,serif')=>{x.font=`bold ${h}px ${f}`;x.fillStyle=c;x.fillText(s,512,y,1000)};
  big('KINTA RIVERFRONT',70,100,'#fff3d6');big('HOTEL & SUITES',190,84,'#fff3d6');x.fillStyle='#17343c';x.fillRect(0,256,1024,128);big('KINTA RIVERWALK',322,96,'#ffe9b0','Arial,sans-serif');
  SHOPS.forEach(([s,b,f],i)=>{const u=i%2*512,v=384+(i>>1)*128;x.fillStyle=b;x.fillRect(u,v,512,128);x.fillStyle=f;x.font='bold 66px Arial,sans-serif';x.fillText(s,u+256,v+68,480)})}),m=new T.MeshStandardNodeMaterial({roughness:.6,alphaTest:.5}),s=texture(t);m.colorNode=s;m.emissiveNode=s.rgb.mul(night).mul(1.1);return m});
const sign=(k,x,y,z,w,h,[u,v,U,V],ry=0)=>{const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,(u+a.getX(i)*U)/1024,1-(v+(1-a.getY(i))*V)/1152);return k.add(signs(),g,x,y,z,ry)};
// what one sees through the shop windows: four painted back walls
const rooms2=()=>own('inside',()=>{const t=cv(1024,512,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},hue=()=>`hsl(${rnd()*360|0} ${45+rnd()*35|0}% ${35+rnd()*30|0}%)`;
  for(let c=0;c<4;c++){const u=c%2*512,v=(c>>1)*256;x.save();x.beginPath();x.rect(u,v,512,256);x.clip();x.translate(u,v);R(['#d9cbb0','#cfd4d2','#caa77c','#d8c9cf'][c],0,0,512,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(30,20,10,.45)');
    if(c==0){for(let i=0;i<4;i++){R('#3a2a20',20+i*125,28,108,62);for(let j=0;j<5;j++)R('#d8c9a0',28+i*125,38+j*10,50+rnd()*40,3)}for(let i=0;i<32;i++)for(let j=0;j<5;j++)R((i+j)%2?'#6e9a8c':'#e8e2d0',i*16,150+j*16,15,15);R('#5b3a24',0,136,512,10);for(let i=0;i<20;i++)R(hue(),12+i*25,116,10,20)}
    if(c==1)for(let j=0;j<5;j++){R('#8b9092',0,48+j*42,512,5);for(let i=0;i<46;i++){const h=16+rnd()*18;R(hue(),i*11.1,48+j*42-h,9.5,h)}}
    if(c==2){for(let i=0;i<13;i++)R(i%2?'#7a4d2c':'#8a5a35',i*40,0,39,256);for(let i=0;i<3;i++){R('#d8b25e',60+i*150,50,96,74);R(['#7e3126','#2f5a4e','#3b4a6b'][i],66+i*150,56,84,62)}R('#4a2c1a',0,170,512,86)}
    if(c==3)for(let i=0;i<4;i++){R('#f7f3ec',22+i*124,40,90,130);R('#8fa6ad',28+i*124,46,78,118);R('#b9cbd0',34+i*124,46,16,118);R('#6b4a56',18+i*124,178,98,12)}
    x.fillStyle=g;x.fillRect(0,0,512,256);x.restore()}}),m=new T.MeshStandardNodeMaterial({roughness:.8}),q=texture(t);m.colorNode=q;m.emissiveNode=q.rgb.mul(color(0xffe0b0)).mul(night.mul(.85).add(.16));return m});
const pane=()=>own('pane',()=>new T.MeshStandardMaterial({color:0x9fb4b4,transparent:true,opacity:.2,roughness:.04,metalness:.3,depthWrite:false}));
// soft pools of lamp light on the ground, only at night
const pool=()=>own('pool',()=>{const m=new T.MeshBasicNodeMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),d=uv().sub(.5).length().mul(2);m.colorNode=color(0xffb869).mul(smoothstep(1,0,d).pow(1.6)).mul(night).mul(.34);return m});
const glow=(k,x,y,z,w,d=w,ry=0)=>k.add(pool(),new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),x,y,z,ry);
let faceNo=0;
// a facade w wide facing +z, built in depth: glass behind, piers and sill walls in front.
// t: c window, B projecting brown bay, b balcony, T brown core with a tall glass strip, p open car park
function face(k,x,y,z,ry,w,t,n,fh,{wall=CREAM(),sill=.95,head=.35,pier=1.05,ledge=1,ac=0}={}){const N=t.length,bw=w/N,H=n*fh,X=i=>-w/2+(i+.5)*bw,id=(++faceNo)*37;
  k.at(x,y,z,ry,k=>{const g=new T.PlaneGeometry(w-.3,H),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,a.getX(i)*N+id,a.getY(i)*n+id);k.add(rooms(),g,0,H/2,-.42);
    for(let f=0;f<n;f++){k.box(wall,0,f*fh,-.24,w-.02,sill,.44);k.box(wall,0,(f+1)*fh-head,-.24,w-.02,head,.44)}
    for(let i=0;i<=N;i++)k.box(wall,Math.max(-w/2+pier/4,Math.min(w/2-pier/4,-w/2+i*bw)),0,-.22,i%N?pier:pier/2,H,.44);
    for(let i=0;i<N;i++){const c=t[i],x=X(i);
      if(c=='c'&&ledge)for(let f=0;f<n;f++)k.box(WHITE(),x,f*fh+sill-.04,.05,bw-pier+.2,.09,.22);
      if(c=='c'&&ac)for(let f=0;f<n;f++)if(rnd()<ac)k.aircon(x+(rnd()<.5?-.45:.45),f*fh+.2,0);
      if(c=='B'){const s=.32,low=ledge;for(const e of[-1,1])k.box(BROWN(),x+e*(bw/2-s/2-.1),-.5,.42,s,H+1.9,.9);k.box(BROWN(),x,H+1,.42,bw-.2,.4,.9);for(let f=0;f<n;f++){k.box(BROWN(),x,f*fh,.3,bw-.8,sill,.62);if(low)k.box(WHITE(),x,f*fh+sill,.36,bw-.8,.08,.6)}}
      if(c=='T'){for(const e of[-1,1])k.box(BROWN(),x+e*(bw/2-.55),0,.12,1.1,H+1.4,.5);for(let f=0;f<n;f++)k.box(BROWN(),x,(f+1)*fh-.5,.02,bw-1,.5,.4)}
      if(c=='b'&&t[i-1]!='b'){let e=i;while(t[e+1]=='b')e++;const L=(e-i+1)*bw-.5,m=(X(i)+X(e))/2;for(let f=0;f<n;f++){k.box(WHITE(),m,f*fh-.12,.6,L,.18,1.3);k.box(wall,m,f*fh+.06,1.17,L,.62,.12);for(const h of[.8,.97])k.box(mat.steel(),m,f*fh+h,1.17,L,.045,.045);for(let u=0;u<=e-i;u++){const X0=X(i+u),y0=f*fh+.06,q=rnd();if(q<.24){k.box(mat.steel(),X0,y0+1.75,.8,1.9,.03,.03);for(let j=0;j<4;j++)B(k,[RED,PALE,POOL,YEL,GREY,GREEN,IVORY][rnd()*7|0],X0-.7+j*.46,y0+.95+rnd()*.25,.8,.36,.75,.03)}else if(q<.42)for(let j=0;j<2;j++){B(k,BRICK,X0-.6+j*.7,y0+.62,1.17,.26,.2,.2);P(k,GREEN,new T.IcosahedronGeometry(.24,0),X0-.6+j*.7,y0+1,1.17,j)}else if(q<.68)k.aircon(X0+.9,y0+.05,.1)};for(const s of[-1,1])k.box(wall,m+s*(L/2-.06),f*fh+.06,.6,.12,.62,1.1)}
        for(const s of e>i?[-1,0,1]:[-1,1])k.box(BROWN(),m+s*(L/2-.1),-.12,.62,.22,H+.12,1.22)}}
    });return k}
// parking floors: spandrels, columns and lit ceilings in front of a dark inside; service rooms on the ground
function park(k,x,z,ry,w,y0,y1){k.at(x,0,z,ry,k=>{const n=Math.round((y1-y0)/3.5),fh=(y1-y0)/n,N=Math.max(1,Math.round(w/5)),b=w/N,W=CREAM(),S=conc();
  for(let f=0;f<=n;f++){k.box(f==n?WHITE():W,0,y0+f*fh-.35,-.12,w,f==n?1.3:1.35,.3);if(f)k.box(BROWN(),0,y0+f*fh-.42,-.05,w,.1,.34)}
  for(let i=0;i<=N;i++){k.box(W,-w/2+i*b,-.8,-.2,.5,y1+.8,.56);if(i%3==1)k.downpipe(-w/2+i*b+.34,-.4,.14,y1-.2)}
  for(let f=0;f<n;f++){for(const q of[1.35,1.75,2.15])k.box(BROWN(),0,y0+f*fh+q,-.2,w,.12,.08);for(let i=0;i<N;i++)k.box(mat.lamp(),-w/2+(i+.5)*b,y0+f*fh+2.95,-.5,1.3,.06,.12)}
  for(let i=0;i<N;i++){const X=-w/2+(i+.5)*b,y=.05,t=rnd(),W2=b-.5;k.box(S,X,-.9,-.42,W2,G0+.9,.3);k.box(BROWN(),X,-.9,-.2,W2,1.5,.2);
    if(t<.26){k.shutterGate(X,y,-.2,Math.min(3.2,W2-.4),2.9);k.box(mat.lamp(),X,y+3.35,-.05,.5,.12,.2)}
    else if(t<.5){B(k,GREY,X-.8,y,-.2,1.05,2.2,.12);B(k,DARK,X-.45,y+1,-.12,.05,.16,.06);k.box(WHITE(),X-.8,y+2.2,-.18,1.3,.12,.2);k.box(mat.lamp(),X-.8,y+2.55,-.1,.3,.16,.16);for(let j=0;j<7;j++)B(k,GREY,X+.9,y+1.5+j*.14,-.2,1.2,.05,.14);B(k,DARK,X+.9,y+1.45,-.26,1.2,1.05,.06)}
    else if(t<.8){B(k,DARK,X,y+1.3,-.26,W2-1,1.7,.06);for(let j=0;j<11;j++)B(k,GREY,X,y+1.34+j*.15,-.2,W2-1,.05,.14);k.box(WHITE(),X,y+1.2,-.12,W2-.8,.1,.3)}
    else{k.window(X,y+1.2,-.2,1.8,1.4,{glass:rooms(),frame:WHITE()});k.aircon(X+1.6,y+2.3,-.22);B(k,GREEN,X-1.5,y,.35,.6,1,.65);B(k,DARK,X-1.5,y+1,.35,.66,.08,.7)}}})}
const POD=[[-7.5,-8.3],[-67.8,-8.3],[-67.1,-50.1],[-34.8,-51.7],[-33.5,-42.3],[-16.5,-31.5],[-15.4,-15.4],[8.8,-15.5],[8.8,-8.3]];
const poly=(P,h,s=1,cx=-40,cz=-28)=>new T.ExtrudeGeometry(new T.Shape(P.map(([x,z])=>new T.Vector2(cx+(x-cx)*s,-(cz+(z-cz)*s)))),{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2);
function palm(k,x,y,z,h=6){k.cyl(bark(),x,y,z,.2,h,.13,9);const n=13;for(let i=0;i<n;i++){const a=i*6.283/n+rnd(),L=2.7+rnd()*.5,g=new T.PlaneGeometry(L,1.5,4,1).rotateX(-Math.PI/2),p=g.attributes.position,q=g.attributes.uv,up=.5+rnd()*.5;for(let j=0;j<p.count;j++){const t=p.getX(j)/L+.5;p.setXYZ(j,t*L*.93,t*L*up*.5-t*t*1.9*(1.2-up*.3)-Math.abs(p.getZ(j))*.35,p.getZ(j));q.setX(j,.5+q.getX(j)*.5)}g.computeVertexNormals();k.add(leafM(),g,x,y+h-.05,z,a)}}
// street tree with leaf cards and little coloured lamps round trunk and crown
function ledTree(k,x,z,hue){const y=gy(x,z),h=3+rnd()*.6,R=2.6+rnd()*.5;k.add(bark(),new T.CylinderGeometry(.13,.2,h+.4,9),x,y+h/2,z);for(let i=0;i<4;i++){const a=i*1.57+rnd();k.add(bark(),new T.CylinderGeometry(.04,.1,2.4,5).translate(0,1.2,0),x,y+h,z,a,.65)}
  const q=[],cy=y+h+1.7;for(let i=0;i<100;i++){const a=rnd()*6.283,v=rnd()*1.7-.7,r=Math.cbrt(.25+rnd()*.75),c=Math.sqrt(Math.max(0,1-v*v)),d=[Math.cos(a)*c,v,Math.sin(a)*c],s=1.5+rnd()*.9,g=new T.PlaneGeometry(s,s);g.attributes.uv.array.forEach((e,i,A)=>{if(i%2==0)A[i]=e*.5});g.rotateX(rnd()*3-1.5).rotateY(rnd()*6.28);const n=g.attributes.normal;for(let j=0;j<4;j++)n.setXYZ(j,d[0]*.8,d[1]*.6+.6,d[2]*.8);k.add(leafM(),g,x+d[0]*R*r,cy+d[1]*R*.8*r,z+d[2]*R*r)}
  const dot=(X,Y,Z,s)=>k.add(led(),flat(new T.TetrahedronGeometry(s),hue+rnd()*.08),X,Y,Z);
  for(let i=0;i<34;i++){const a=i*.8;dot(x+Math.cos(a)*.21,y+.25+i*h/34,z+Math.sin(a)*.2,.022)}
  for(let i=0;i<75;i++){const a=rnd()*6.283,v=rnd()*1.75-.8,c=Math.sqrt(Math.max(0,1-v*v))*R*1.02;dot(x+Math.cos(a)*c,cy+v*R*.84,z+Math.sin(a)*c,.032)}}
// points every st metres along the river edge: [x, z, turn]
function along(st){const o=[];let c=0;for(let i=0;i<EDGE.length-1;i++){const[a,b]=EDGE[i],[d,e]=EDGE[i+1],L=Math.hypot(d-a,e-b);for(;c<=L;c+=st)o.push([a+(d-a)*c/L,b+(e-b)*c/L,Math.atan2(-(e-b),d-a)]);c-=L}return o}
const off=([x,z,r],o)=>[x+Math.sin(r)*o,z+Math.cos(r)*o];
function strip(k,c,pts,a,b,dy,drop=0){const p=[];for(let i=0;i<pts.length-1;i++){const v=[off(pts[i],a),off(pts[i+1],a),off(pts[i+1],b),off(pts[i],b)].map(([x,z],j)=>[x,gy(x,z)+dy-(j<2?0:drop),z]);for(const j of[0,3,2,0,2,1])p.push(...v[j])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return typeof c=='number'?P(k,c,g):k.add(c,g)}
function riverwalk(k){const S=mat.steel(),Q=along(4),R=along(2);
  strip(k,pave(),Q,-7,-.4,.07);strip(k,band(),Q,-1.5,-1,.085);strip(k,band(),Q,-6.6,-6.1,.085);strip(k,turf(),Q,-9.4,-7,.06);strip(k,conc(),Q,-.4,.35,.1);strip(k,conc(),Q,.35,.7,.1,1.6);
  for(let i=0;i<Q.length;i+=2){const[x,z]=off(Q[i],-3.8);k.box(band(),x,gy(x,z)-.1,z,.3,.185,4.6,Q[i][2])}
  // railing on the river side
  R.forEach((q,i)=>{const[x,z]=off(q,-.05),y=gy(x,z)+.1,n=R[i+1];C(k,DARK,x,y,z,.045,1.12,.045,6);if(!n)return;const[u,w]=off(n,-.05),L=Math.hypot(u-x,w-z),r=Math.atan2(-(w-z),u-x),m=[(x+u)/2,(z+w)/2];k.box(S,m[0],y+1.08,m[1],L,.07,.09,r);for(const h of[.2,.42,.64,.86])k.box(S,m[0],y+h,m[1],L,.03,.03,r)});
  along(13).forEach((q,i)=>{const[x,z]=off(q,-8.2);ledTree(k,x,z,[.78,.33,.6,.08,.9,.5][i%6])});
  along(13).forEach((q,i)=>{const c=[q[0]+6.4,q[1]+6.4*-Math.tan(q[2]),q[2]];if(c[0]>73)return;const[x,z]=off(c,-6.8),y=gy(x,z);C(k,DARK,x,y,z,.16,.5,.11);C(k,DARK,x,y+.5,z,.06,4,.05);{const p=off(c,-4.4);glow(k,p[0],gy(...p)+.13,p[1],10,5.2,q[2]);glow(k,x,y+.11,z-.7,6,4.4,q[2])}k.at(x,y+4.4,z,q[2],k=>{for(const s of[-1,1]){B(k,DARK,0,.02,s*.4,.05,.06,.8);C(k,DARK,0,-.02,s*.78,.17,.08,.1);k.add(mat.lamp(),new T.SphereGeometry(.2,8,6),0,-.2,s*.78)}});
    if(i%2==0)k.at(...((p=>[p[0],gy(...p),p[1]])(off(c,-5.6))),q[2],k=>{for(const s of[-.8,.8])B(k,CONC,s,0,0,.14,.42,.42);for(const d of[-.17,0,.17])B(k,DECK,0,.42,d,2,.05,.14);for(const h of[.62,.8])B(k,DECK,0,h,-.27,2,.12,.04)})});
  along(13).forEach((q,i,A)=>{const n=A[i+1];if(!n)return;const[x,z]=off(q,-8.2),[u,w]=off(n,-8.2);k.wire([x,gy(x,z)+3.7,z],[u,gy(u,w)+3.7,w],.7,9)});
  R.forEach((q,i)=>{if(i%16==9){const[x,z]=off(q,-.22),y=gy(x,z);k.at(x,y,z,q[2]+Math.PI,k=>{B(k,DARK,0,0,0,.07,1.7,.07);P(k,RED,new T.TorusGeometry(.32,.075,7,18),0,1.3,.1);for(let j=0;j<4;j++)P(k,PALE,new T.BoxGeometry(.18,.17,.17),Math.cos(j*1.571+.785)*.32,1.3+Math.sin(j*1.571+.785)*.32,.1,0,0,j*1.571+.785)})}
    if(i%14==4){const[x,z]=off(q,-6.4),y=gy(x,z);C(k,GREEN,x,y,z,.25,.8,.29,12);C(k,DARK,x,y+.8,z,.31,.1,.16,12)}
    if(i%2){const[x,z]=off(q,-9),y=gy(x,z),g=new T.IcosahedronGeometry(1,1).scale(.8+rnd()*.3,.42,.45);g.attributes.uv.array.forEach((e,i,A)=>{if(i%2==0)A[i]=e*.5});k.add(leafM(),g,x,y+.22,z,q[2]);P(k,GRASS,new T.IcosahedronGeometry(1,0).scale(.75,.35,.38),x,y+.2,z,q[2])}});
  // evening food stalls on the grass side
  [[2,8,RED],[3,9,GREEN],[4,10,POOL],[8,8,YEL]].forEach(([i,c,col])=>{const a=along(13)[i],q=off([a[0]+3.4,a[1]-3.4*Math.tan(a[2]),0],0),[x,z]=off([q[0],q[1],a[2]],-9.1);k.at(x,gy(x,z)+.05,z,a[2],k=>{
    for(const u of[-1.4,1.4])for(const v of[-1.4,1.4])B(k,PALE,u,-.1,v,.05,2.4,.05);P(k,col,new T.ConeGeometry(2.25,.95,4,1,true).rotateY(Math.PI/4),0,2.75,0);for(const[u,v,r]of[[0,1.58,0],[0,-1.58,Math.PI],[1.58,0,Math.PI/2],[-1.58,0,-Math.PI/2]])P(k,col,new T.BoxGeometry(3.18,.24,.02),u,2.2,v,r);
    k.box(mat.steel(),0,0,.95,2.6,.88,.7);k.box(mat.steel(),0,.88,.72,2.6,.45,.04);sign(k,0,.5,1.312,2.5,.62,[c%2*512+4,388+(c>>1)*128,504,120]);for(let j=0;j<5;j++)C(k,[YEL,RED,GREEN,PALE,BRICK][j],-1+j*.45,.88,1.02,.13,.2,.16,9);B(k,DARK,.9,.88,.95,.6,.16,.5);B(k,GREY,-.7,0,-.9,1.4,.75,.6);B(k,RED,.9,0,-.9,.5,.4,.4);
    k.add(mat.lamp(),new T.SphereGeometry(.09,8,6),0,2.1,.2);glow(k,0,.12,3,5,4);glow(k,0,.93,.95,3,.9);
    for(const u of[-1.3,1.5]){C(k,PALE,u,0,3.3,.03,.7,.03,6);C(k,PALE,u,.7,3.3,.48,.04,.48,14);C(k,DARK,u,0,3.3,.25,.04,.25,10);for(let j=0;j<3;j++){const t=j*2.09+u;C(k,[RED,POOL][j%2],u+Math.cos(t)*.78,.02,3.3+Math.sin(t)*.78,.19,.44,.14,9)}}})});
  // name board at the hotel end
  const e=off([-46,62.7,0],-8.4);k.at(e[0],gy(...e),e[1],Math.PI,k=>{B(k,CONC,0,-.2,0,5.4,.7,.7);sign(k,0,1.05,.13,4.8,.6*1.6,[0,256,1024,128]);sign(k,0,1.05,-.13,4.8,.96,[0,256,1024,128],Math.PI);B(k,DARK,0,.5,0,4.9,1.1,.24)})}
function crown(k,x,y,zf,zb,w,name){const d=zf-zb,cz=(zf+zb)/2,W=CREAM(),br=BROWN(),wh=WHITE();B(k,CONC,x,y-.25,cz,w-.4,.3,d-.4);
  for(const[X,Z,L,r]of[[x,zf,w,0],[x,zb,w,Math.PI],[x+w/2,cz,d,Math.PI/2],[x-w/2,cz,d,-Math.PI/2]]){k.at(X,y,Z,r,k=>{k.box(W,0,0,-.13,L,1.25,.26);k.mould(wh,0,-.35,0,L+.5,[[.1,0],[.25,.15],[.25,.5],[.08,.55]]);k.box(wh,0,1.25,-.12,L+.1,.14,.44)})}
  // middle block with lift rooms, a thin roof above it
  const cw=name?25:13;k.box(W,x,y,cz,cw,5.2,d*.62);k.box(br,x,y,zf-.55,cw+1,5.6,.9);k.box(br,x,y,zb+.55,cw+1,5.6,.9);k.box(wh,x,y+5.6,cz,cw+3,.35,d+1.6);
  for(const s of[-1,1]){k.box(W,x+s*(cw/2+4),y,cz-1,5,2.8,6);k.box(wh,x+s*(cw/2+4),y+2.8,cz-1,5.6,.2,6.6);C(k,PALE,x+s*(w/2-6),y+.3,cz,1.5,2.4,1.5,14);C(k,PALE,x+s*(w/2-9.6),y+.3,cz,1.5,2.4,1.5,14)}
  for(let i=0;i<7;i++){const X=x-w/2+3+i*(w-6)/6,Z=zb+2.2;if(Math.abs(X-x)<cw/2+1.5)continue;B(k,GREY,X,y+.1,Z,1.6,1.3,1.2);C(k,DARK,X,y+1.4,Z,.5,.12,.5,12);k.lathe(mat.flat(0xd8d6cc,.6),X+1.6,y+1.35,zf-1.4,[[0,.0],[.3,.06],[.5,.22],[.55,.34]],12);C(k,GREY,X+1.6,y,zf-1.4,.04,1.4,.04,5)}
  for(const s of[-1,1])k.rail(mat.steel(),x,y+5.95,cz+s*(d/2+.5),cw+2.6,1,0,.6);
  C(k,GREY,x+3,y+5.9,cz,.05,4.5,.03,5);k.add(led(),flat(new T.SphereGeometry(.16,8,6),.01),x+3,y+10.4,cz);k.box(mat.lamp(),x,y+5.5,zf+.35,cw+2,.08,.1);
  if(name){sign(k,x,y+3.75,zf-.08,22,2.6,[0,8,1024,122]);sign(k,x,y+1.65,zf-.08,13,1.65,[0,134,1024,120])}}
export function build(){seed=1;faceNo=0;const k=new Fast(),W=CREAM(),wh=WHITE(),br=BROWN(),S=mat.steel(),pi=Math.PI;
  const hTop=PH+15*FH,aTop=PH+16*FH;
  // hotel tower
  face(k,HX,PH,HZ1,0,HW,'cBccBccTccBccBc',15,FH);face(k,HX,PH,HZ0,pi,HW,'cBccBccTccBccBc',15,FH,{ledge:0});face(k,HX+HW/2,PH,.8,pi/2,18.2,'cTTc',15,FH);face(k,HX-HW/2,PH,.8,-pi/2,18.2,'cTTc',15,FH);crown(k,HX,hTop,HZ1,HZ0,HW,1);
  // apartment tower
  face(k,AX,PH,AZ1,0,AW,'cbbcbbcTcbbcbbc',16,FH,{ac:.16});face(k,AX,PH,AZ0,pi,AW,'cbbcbbcTcbbcbbc',16,FH,{ledge:0,ac:.4});for(const s of[-1,1])face(k,AX+s*AW/2,PH,-2.35,s*pi/2,26.5,'cbTTbc',16,FH);crown(k,AX,aTop,AZ1,AZ0,AW,0);
  // four-storey podium: hotel rooms and shops in front, parking behind
  const low={wall:mat.plaster(0xdccba9,.28),sill:.8,head:.5,pier:.8};face(k,HX,G0,HZ1+.12,0,HW,'ccccccccccccccc',3,3.5,low);face(k,.75,G0,10,0,16.2,'cccc',3,3.5,low);face(k,AX,G0,AZ1+.12,0,AW,'ccccccccccccccc',3,3.5,low);face(k,HX-HW/2-.1,G0,.8,-pi/2,18.4,'cccc',3,3.5,low);
  for(const[x,z,w]of[[HX,HZ1,HW],[.75,9.9,16.2],[AX,AZ1,AW]]){k.mould(wh,x,PH-.5,z+.12,w+.5,[[.12,0],[.35,.2],[.35,.55],[.1,.65]]);k.mould(wh,x,G0-.25,z+.12,w+.4,[[.1,0],[.22,.1],[.22,.4],[.06,.45]])}
  for(const f of[1,2])for(const[x,z,w]of[[HX,HZ1,HW],[.75,9.9,16.2],[AX,AZ1,AW]])k.box(wh,x,G0+f*3.5-.12,z+.14,w,.16,.22);
  P(k,DARK,poly(POD,PH-.9,.985),0,-.5,0);P(k,CONC,poly(POD,.35),0,PH-.35,0);B(k,CONC,.7,PH-.35,.8,16.4,.35,18.3);k.box(W,.7,PH,9.8,16.2,1.1,.25);
  POD.slice(0,8).forEach((p,i)=>{if(!i||i>6)return;const q=POD[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);park(k,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(-(q[1]-p[1]),q[0]-p[0])+pi,L,G0,PH)});
  park(k,AX,AZ0,pi,AW,G0,PH);park(k,AX+AW/2,-2.35,pi/2,26.5,G0,PH);B(k,DARK,AX,-.6,-6.2,AW-1.2,PH+.2,18);
  // ground floor: covered walkway with columns, shops behind it
  const bays=[];for(const[x,w,n,z]of[[HX,HW,15,HZ1],[.75,16.2,4,10],[AX,AW,15,AZ1]])for(let i=0;i<n;i++)bays.push([x-w/2+(i+.5)*w/n,w/n,z]);
  B(k,PALE,.75,G0-.1,7,137,.12,8);B(k,DARK,.75,-.6,3.6,137,G0+.6,.1);
  const pic=(c,x,y,w,h)=>{const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,(c%2+a.getX(i))/2,1-((c>>1)+1-a.getY(i))/2);k.add(rooms2(),g,x,y+h/2,3.95)};
  bays.forEach(([x,b,z],i)=>{const y=gy(x,8)+.09,lob=x>-51&&x<-25,s=(i*5+(i>>3))%8;k.box(W,x-b/2,-.7,z-.3,.62,G0+.7,.62);k.box(br,x-b/2,-.7,z-.3,.74,1.3,.74);k.box(wh,x-b/2,G0-.45,z-.3,.78,.3,.78);if(i%2)k.box(mat.lamp(),x-b/2,2.5,z+.08,.16,.4,.14);
    k.add(mat.lamp(),new T.CylinderGeometry(.13,.13,.05,10),x,G0-.13,9.2);glow(k,x,y+.03,9.6,5.4);
    if(lob){pic(2,x,y,b,3.3);for(const h of[0,2.75,4.25])k.box(S,x,y+h,6.86,b,.07,.1);k.box(S,x-b/2,-.4,6.86,.1,5,.12);if(Math.abs(x+38)>2.5)k.box(S,x,-.4,6.86,.05,5,.08);k.add(mat.lamp(),new T.SphereGeometry(.24,10,7),x,3.3,5.3);B(k,YEL,x,3.5,5.3,.03,1,.03)}
    else{k.box(W,x-b/2,-.6,5.4,.22,5,3.2);B(k,DARK,x,y+3.05,6.95,b-.3,.95,.3);sign(k,x,y+3.52,7.13,b-.4,.86,[s%2*512+4,388+(s>>1)*128,504,120]);k.box(mat.lamp(),x,y+3.98,7.35,b-1,.05,.08);
      if(s==7){k.shutterGate(x,y,6.9,b-.5,2.75);return}
      pic([0,0,1,2,2,3,0][s],x,y,b,3.05);k.box(mat.lamp(),x,3.05,5.4,1.6,.05,.25);
      for(const X of[-b/2+.35,-.62,.62,b/2-.35])k.box(S,x+X,-.4,6.9,.06,3.5,.1);k.box(S,x,y+2.4,6.9,b,.07,.1);B(k,[BRICK,GREEN,GREY][i%3],x-1.2,y,6.9,b/2-.95,.55,.12);B(k,[BRICK,GREEN,GREY][i%3],x+1.2,y,6.9,b/2-.95,.55,.12);for(const q of[-.1,.1])B(k,YEL,x+q,y+.95,7,.03,.35,.05);
      if(s==2)for(const q of[-1.1,1.1])for(let l=0;l<3;l++){B(k,PALE,x+q,y+.1+l*.5,5.2,1.1,.05,.8);for(let j=0;j<5;j++)B(k,[RED,YEL,POOL,GREEN,BRICK][(j+l)%5],x+q-.42+j*.21,y+.15+l*.5,5.3,.17,.24,.4)}
      else for(const q of[-1,1]){C(k,BARK,x+q,y,5.4,.05,.72,.05,6);C(k,s>4?PALE:DECK,x+q,y+.72,5.4,.42,.05,.42,12);for(const u of[-.6,.6]){B(k,BARK,x+q,y+.42,5.4+u,.4,.05,.4);B(k,BARK,x+q,y+.46,5.4+u*1.32,.4,.45,.04);for(const v of[-.16,.16])B(k,DARK,x+q+v,y,5.4+u,.04,.42,.36)}}
      if(i%4==1)k.awning(mat.flat([0x9e2a22,0x2f5f4a][i>>2&1],.8),x,G0-.5,z+.05,b-.6,1.4,.45);if(i%5==2)k.pot(x-b/2+.75,y,7.6,1.3);
      if(i%6==3){for(const q of[-.22,.22])P(k,BARK,new T.BoxGeometry(.65,1.15,.04),x+.9,y+.55,9.1+q,0,q*-.9);sign(k,x+.9,y+.78,9.35,.5,.24,[s%2*512+4,388+(s>>1)*128,504,120])}}});
  k.add(pane(),new T.PlaneGeometry(136,4.6),.75,1.9,6.92);
  // lobby: panelled wall, desk, sofas
  B(k,DECK,-38,3.3,4,25,1.2,.12);k.box(mat.lamp(),-38,3.2,4.1,24,.08,.08);B(k,BARK,-38,-.2,5,6,1.2,.8);B(k,PALE,-38,1,5,6.3,.07,1);B(k,YEL,-38,.25,5.42,5.6,.05,.03);for(const x of[-48,-45,-31,-28]){B(k,BRICK,x,0,5.4,1.9,.42,.8);B(k,BRICK,x,.42,5.08,1.9,.5,.2);for(const e of[-.9,.9])B(k,BRICK,x+e,.3,5.4,.2,.38,.8)}
  const run=(x0,x1)=>Array.from({length:Math.ceil((x1-x0)/6)+1},(_,i)=>[x0+(x1-x0)*i/Math.ceil((x1-x0)/6),0,0]);
  strip(k,mat.floorTile(0xb7ab96,0x9c8f7a,0x6f675c),run(-67.8,69.4),3.8,12.4,.09);strip(k,conc(),run(-67.8,69.4),12.4,12.7,.09);strip(k,conc(),run(-67.8,69.4),12.7,12.72,.09,.4);
  // drop-off canopy over the hotel drive, and the smaller one of the apartments
  for(const[x,w,z0,z1,h,big]of[[-38.1,25.2,10,20.2,5,1],[47.1,9.2,11,19.8,4.4,0]]){const cz=(z0+z1)/2,d=z1-z0;k.box(wh,x,h,cz,w,.3,d);k.box(br,x,h+.3,cz,w-.5,.75,d-.5);k.box(wh,x,h+1.05,cz,w+.3,.18,d+.3);for(let i=0;i<(big?12:4);i++)k.add(mat.lamp(),new T.CylinderGeometry(.11,.11,.05,10),x-w/2+(i+.5)*w/(big?12:4),h-.02,z1-.6);for(const s of[-1,1]){const X=x+s*(big?10.5:3.8);k.at(X,-.4,z1-1.3,0,k=>{k.box(W,0,0,0,.85,h+.4,.85);k.box(br,0,0,0,1,1.3,1);k.box(wh,0,h-.1,0,1.15,.35,1.15)})}for(let i=0;i<(big?5:2);i++)k.box(mat.lamp(),x+(i-(big?2:.5))*4.4,h-.05,cz+1,1.5,.06,1.5)}
  for(const x of[-46.5,-38,-29.5])glow(k,x,gy(x,15)+.12,15.5,11,9);glow(k,47,gy(47,15)+.12,15.5,11,9);
  sign(k,-38.1,5.68,19.97,9.5,.7,[0,8,1024,122]);
  // lobby doors
  for(const x of[-39.6,-35.6])B(k,BARK,x,-.4,6.98,.3,3.4,.36);B(k,BARK,-37.6,2.7,6.98,4.3,.3,.36);B(k,GREY,-37.6,-.4,6.95,.05,3.2,.08);for(const x of[-37.85,-37.35])B(k,YEL,x,.7,7.05,.05,1.2,.06);
  for(const x of[-41.6,-33.6])k.pot(x,gy(x,10)+.09,8,2.1,0x3a3f45);
  // side wall of the hotel at street level
  k.at(HX-HW/2,0,-.7,-pi/2,k=>{const H=[-5.4,-1.8,1.8,5.4];k.wall(W,0,-.7,.1,15.4,G0+.8,H.map(x=>({x,y:1.7,w:2.2,h:2})),.3);k.box(br,0,-.7,.16,15.4,1.4,.16);for(const x of H)k.window(x,1,-.02,2.2,2,{glass:rooms(),frame:wh});for(const x of[-3.6,3.6])k.box(mat.lamp(),x,2.7,.2,.16,.4,.14);k.downpipe(7.2,-.4,.2,G0+.2);B(k,GREEN,-7,0,.6,.6,1,.7)});
  // warm wash of light up the brown bays
  for(const i of[1,4,10,13]){const x=HX-HW/2+(i+.5)*HW/15;k.add(pool(),new T.PlaneGeometry(5,40),x,PH+6,HZ1+.95)}
  for(let x=-66;x<69;x+=2.6)if(Math.abs(x+38)>5&&Math.abs(x-47)>5)C(k,DARK,x,gy(x,12)+.08,12.1,.07,.75,.07,8);
  for(const x of[-61,-18,14,30,62]){const y=gy(x,11.4)+.09;C(k,GREEN,x,y,11.4,.26,.85,.3,12);C(k,DARK,x,y+.85,11.4,.32,.08,.2,12);k.pot(x+1.4,y,11.4,1.6,0x8a4a34)}
  for(const x of[-46,-30])for(let j=0;j<3;j++)k.pot(x+j*.8,gy(x,8)+.09,7.7,1.4,0x3a3f45);
  B(k,CONC,.75,-.16,12.95,137,.1,.42);for(let x=-66;x<69;x+=4)B(k,DARK,x,-.07,12.95,.9,.02,.26);
  // garden strip by the road: name wall, flagpoles, palms
  const Y=gy(-38,23);k.box(conc(),-38,Y-.4,23,30,.62,4.6);k.box(turf(),-38,Y+.2,23,29.4,.06,4);k.box(br,-38,Y,22.8,13,2.3,.6);k.box(wh,-38,Y+2.3,22.8,13.4,.16,.9);sign(k,-38,Y+1.6,23.12,11,.95,[0,8,1024,122]);sign(k,-38,Y+.75,23.12,6.4,.62,[0,134,1024,120]);
  for(let i=0;i<4;i++){const x=-29+i*1.7;C(k,PALE,x,Y,23.4,.06,9,.035,7);const g=new T.PlaneGeometry(1.7,.95,5,1),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,Math.sin(p.getX(j)*4+i)*.12);P(k,[YEL,RED,PALE,POOL][i],g,x+.9,Y+8.3,23.4);P(k,[YEL,RED,PALE,POOL][i],g.clone().rotateY(pi),x+.9,Y+8.3,23.39)}
  for(const x of[-51,-47.6,-24.3])palm(k,x,Y+.2,23+(x%2)*.4,5.5+rnd()*1.5);for(let i=0;i<16;i++){const x=-51.5+i*1.8;const g=new T.IcosahedronGeometry(1,1).scale(.95,.5,.6);g.attributes.uv.array.forEach((e,i,A)=>{if(i%2==0)A[i]=e*.5});k.add(leafM(),g,x,Y+.32,24.6);P(k,GRASS,new T.IcosahedronGeometry(1,0).scale(.85,.42,.5),x,Y+.3,24.6)}
  for(const x of[-43,-38,-33])k.box(mat.lamp(),x,Y+.22,25,.35,.12,.12);
  // pool terrace on the podium roof
  k.box(band(),-51,PH,-30,28,.12,34);for(let i=0;i<4;i++){const X=-4+i*3.2;B(k,GREY,X,PH+.1,-5,2.4,1.9,4);for(const q of[-1,1])C(k,DARK,X,PH+2,-5+q,.75,.16,.75,14)}for(const x of[-60,-55,-50]){C(k,BARK,x-1,PH,-43,.05,2.3,.05,6);P(k,IVORY,new T.ConeGeometry(1.5,.6,8),x-1,PH+2.5,-43)};B(k,PALE,-52,PH+.1,-30,11,.22,22);B(k,POOL,-52,PH+.12,-30,10,.24,21);B(k,POOL,-44,PH+.1,-22,4,.24,4);for(let i=0;i<7;i++)B(k,PALE,-43.5,PH+.3,-39+i*2.1,1.9,.12,.7);for(const[x,z]of[[-62,-44],[-62,-30],[-62,-16],[-42,-44],[-41,-26]])palm(k,x,PH,z,4.5);
  riverwalk(k);return k.done()}
export function far(){const k=new Kit(),W=CREAM(),br=BROWN(),wh=WHITE(),g=mat.flat(0x7d8078,.4),t=(x,z0,z1,w,h,cw)=>{const d=z1-z0,z=(z0+z1)/2;k.box(W,x,PH,z,w,h-PH+1.2,d);for(let i=0;i<5;i++)k.box(g,x,PH+(h-PH)*(i+.35)/5,z,w-2,(h-PH)/11,d+.2);for(const s of[-.37,-.17,0,.17,.37])k.box(br,x+w*s,PH,z,2,h-PH+1.8,d+.9);k.box(br,x,h,z,cw,5.6,d-.4);k.box(wh,x,h+5.6,z,cw+2,.35,d+1.6)};
  t(HX,HZ0,HZ1,HW,PH+15*FH,26);t(AX,AZ0,AZ1,AW,PH+16*FH,14);k.box(mat.plaster(0xdccba9,.28),.75,-.6,-2.2,137.2,PH+.6,24.5);k.box(W,-51,-.6,-30,33,PH+.6,43);k.box(W,-25.5,-.6,-22,18,PH+.6,27);k.box(wh,-38.1,5,15,25.2,1.2,10.2);k.box(g,.75,.3,10.2,136,3.6,2);return k.done(false)}
