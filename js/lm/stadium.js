// Perak Stadium. Local axes: x along the pitch, +z the covered grandstand and main entrance (west side on the map), y up.
import {Kit,mat,night,T} from './kit.js';import {texture,color,positionLocal,smoothstep} from 'three/tsl';
const PI=Math.PI,G=3/56, // G: half angle of the gangway cut at the scoreboard end
// bowl outline from the real map shape: c E straight side, S and N curved ends; t position along it, s 0 trackside to 1 back row
P=(c,t,s)=>c=='E'?[t,-(56+28.5*s)]:[(c=='S'?1:-1)*(49+(42+27*s)*Math.sin(t)),(56+28.5*s)*Math.cos(t)],
// open terraces: end, from, to, blocks, facets per block, rows
SEC=[['E',49,-49,8,1,30],['S',.05,.62,3,2,11],['S',.62,PI/2-.24,3,3,30],['S',PI/2-.24,PI/2-G,1,2,15],['S',PI/2+G,PI/2+.24,1,2,15],['S',PI/2+.24,PI,6,3,30],['N',PI,.62,10,3,30],['N',.62,.05,3,2,11]],
Y0=1.3,UP=.4,top=R=>Y0+UP*(R-1);
const solid=[[0,69.5,98,28]];
for(const[c,a,b,n,,R]of SEC){const m=c=='E'?1:n;for(let i=0;i<m;i++){const t=a+(b-a)*i/m,u=a+(b-a)*(i+1)/m,p=P(c,t,R/30),q=P(c,u,R/30),o=P(c,(t+u)/2,0),e=[(p[0]+q[0])/2,(p[1]+q[1])/2];
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,D=Math.abs((o[0]-e[0])*-dz+(o[1]-e[1])*dx),s=(o[0]-e[0])*-dz+(o[1]-e[1])*dx>0?1:-1;solid.push([e[0]-dz*s*D/2,e[1]+dx*s*D/2,l,D,Math.atan2(-dz,dx)].map(v=>+v.toFixed(2)))}}
const TOW=[[102,64.5],[-102,64.5],[102,-64.5],[-102,-64.5]];for(const[x,z]of TOW)solid.push([x,z,5,5]);
export const info={id:'stadium',name:'Perak Stadium',cat:'stadium',x:3366,z:-1345.5,ry:-1.5892,hide:76,clear:119,label:27,solid,enter:[0,91]};

// ---- colours and pictures
const YEL=0xf0b81c,BLK=0x1c1c1e,conc=()=>mat.stone(0xbdb8ab),white=()=>mat.plaster(0xeeebe2,.42),yel=()=>mat.flat(YEL,.75),dark=()=>mat.flat(0x2a2c2c,.8),steel=()=>mat.flat(0xc9cdce,.5,.4),roofM=()=>mat.plaster(0xd3d8d6,.45),pave=()=>mat.stone(0x9a968b),lampW=()=>mat.lamp(0xfff1d8);
// floodlit at night: the pictured surfaces shine faintly with their own colours
const lit=(m,k)=>{m.emissiveNode??=texture(m.map).rgb.mul(color(0xeaf0ff)).mul(night).mul(k);return m};
let boardM;const boardFace=()=>boardM??=(()=>{const m=new T.MeshStandardNodeMaterial({color:0xeeebe2,roughness:.8});m.emissiveNode=color(0xffe2b4).mul(night).mul(smoothstep(12.8,17.6,positionLocal.y).mul(.6).add(.12));return m})();
// one strip atlas, 8 bands of 1/8: 0 yellow seats, 1 black seats, 2 white seats, 3 railing, 4 mesh and nets, 5 seat pans yellow, 6 black, 7 white
const strip=()=>lit(mat.picture('stadiumstrip',1024,1024,(g,w)=>{let r=11;const R=()=>(r=(r*16807)%2147483647)/2147483647,H=128;
  const S=(y,c)=>{for(let i=0;i<8;i++){const x=i*H,f=R();g.fillStyle=c;g.beginPath();g.roundRect(x+7,y+5,114,120,[30,30,6,6]);g.fill();g.fillStyle= $t`rgba(${f<.5?'0,0,0':'255,255,255'},${.05+R()*.13})`;g.fill();const q=g.createLinearGradient(0,y,0,y+H);q.addColorStop(0,'rgba(255,255,255,.28)');q.addColorStop(.25,'rgba(255,255,255,0)');q.addColorStop(.7,'rgba(0,0,0,.05)');q.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=q;g.fill();g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.roundRect(x+42,y+24,44,11,5);g.fill();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=3;g.beginPath();g.roundRect(x+22,y+46,84,64,14);g.stroke();g.fillStyle='rgba(60,45,25,.16)';for(let k=0;k<9;k++)g.fillRect(x+12+R()*100,y+40+R()*60,2+R()*5,8+R()*22)}},
  N=(y,c,d)=>{g.fillStyle=d;g.fillRect(0,y+2,w,124);for(let i=0;i<8;i++){g.fillStyle=c;g.beginPath();g.roundRect(i*H+7,y+4,114,120,16);g.fill();const q=g.createLinearGradient(i*H,0,i*H+H,0);q.addColorStop(.05,'rgba(0,0,0,.35)');q.addColorStop(.3,'rgba(255,255,255,.12)');q.addColorStop(.7,'rgba(255,255,255,.12)');q.addColorStop(.95,'rgba(0,0,0,.35)');g.fillStyle=q;g.fill()}};
  S(0,'#e9b01d');S(128,'#2b2b2f');S(256,'#e6e3da');g.fillStyle='#dcdcd6';for(const y of[388,434,484])g.fillRect(0,y,w,12);for(let i=0;i<8;i++)g.fillRect(i*H,384,13,128);
  g.strokeStyle='#e6e6e2';g.lineWidth=8;for(let i=-128;i<w;i+=32)for(const k of[1,-1]){g.beginPath();g.moveTo(i+(k<0?128:0),512);g.lineTo(i+(k<0?0:128),640);g.stroke()}
  N(640,'#d9a41a','#4a4030');N(768,'#28282c','#111');N(896,'#dcd9cf','#5f5d57')},{alpha:1,repeat:1,rough:.55}),.16);
// the open terraces look pale grey-white, with a yellow block and dark letters across from the grandstand (newspaper photograph of March 2026)
let paleM;const pale=()=>paleM??=(()=>{const m=strip().clone();m.color=new T.Color(0xe2e6e4);m.emissiveNode=texture(m.map).rgb.mul(night).mul(.14);return m})();
const words=()=>lit(mat.picture('stadiumwords',1024,512,(g,w,h)=>{g.fillStyle='#e6b22a';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,40,10,.22)';for(let x=0;x<w;x+=22)g.fillRect(x,0,3,h);g.fillStyle='#22211f';g.textAlign='center';g.textBaseline='middle';g.font='bold 128px Arial,Helvetica,sans-serif';for(const[t,x,y]of[['STADIUM',256,104],['PERAK',768,104],['THE BOS',256,262],['GAURUS',768,262]])g.fillText(t,x,y,450)/* a stair runs up the middle, stair mouths open below */},{rough:.6}),.3);
const field=()=>lit(mat.picture('stadiumfield',2048,1408,(g,w,h)=>{const m=w/112,X=x=>(x+56)*m,Z=z=>h/2+z*m;for(let i=0;i<18;i++){g.fillStyle=i%2?'#4d7d33':'#5b8f3c';g.fillRect(X(-54+i*6),0,6*m+1,h)}g.fillStyle='#548637';g.fillRect(0,0,X(-52.5),h);g.fillRect(X(52.5),0,w,h);
  let r=7;const q=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<26000;i++){g.fillStyle=q()<.5?'rgba(30,60,18,.13)':'rgba(170,185,90,.11)';g.fillRect(q()*w,q()*h,2+q()*5,2+q()*5)}
  for(const s of[-1,1]){const f=g.createRadialGradient(X(s*50),Z(0),4,X(s*50),Z(0),9*m);f.addColorStop(0,'rgba(150,130,80,.45)');f.addColorStop(1,'rgba(150,130,80,0)');g.fillStyle=f;g.fillRect(X(s*50)-9*m,Z(0)-9*m,18*m,18*m)}
  g.strokeStyle='#f4f6ee';g.fillStyle='#f4f6ee';g.lineWidth=2.7;const B=(x,z,a,b)=>g.strokeRect(X(x),Z(z),a*m,b*m);B(-52.5,-34,105,68);g.beginPath();g.moveTo(X(0),Z(-34));g.lineTo(X(0),Z(34));g.stroke();const C=(x,z,R,a=0,b=2*PI)=>{g.beginPath();g.arc(X(x),Z(z),R*m,a,b);g.stroke()};C(0,0,9.15);
  for(const s of[-1,1]){B(s>0?36:-52.5,-20.16,16.5,40.32);B(s>0?47:-52.5,-9.16,5.5,18.32);const a=Math.acos(5.5/9.15);C(s*41.5,0,9.15,(s>0?PI:0)-a,(s>0?PI:0)+a);for(const x of[0,41.5]){g.beginPath();g.arc(X(s*x),Z(0),4,0,7);g.fill()}for(const z of[-34,34])C(s*52.5,z,1,z<0?(s>0?PI/2:0):(s>0?PI:-PI/2),z<0?(s>0?PI:PI/2):(s>0?PI*1.5:0))}}),.4);
const track=()=>lit(mat.picture('stadiumtrack',256,512,(g,w,h)=>{g.fillStyle='#a8472f';g.fillRect(0,0,w,h);let r=5;const q=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<9000;i++){g.fillStyle=q()<.5?'rgba(70,20,12,.2)':'rgba(215,120,90,.16)';g.fillRect(q()*w,q()*h,2,2)}g.fillStyle='#f3efe6';for(let i=0;i<9;i++)g.fillRect(0,5+i*(h-14)/8,w,4)},{repeat:1,rough:.9}),.3);
// signs: title 0..160, scoreboard 160..672, gate numbers 672..864, bands 864..1024
const signs=()=>lit(mat.picture('stadiumsigns',1024,1024,(g,w)=>{const F=(s,z,x,y,c,W)=>{g.font= $t`bold ${z}px Arial,Helvetica,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,W)};
  g.fillStyle='#f2efe6';g.fillRect(0,0,w,160);g.fillStyle='#f0b81c';g.fillRect(0,132,w,16);g.fillStyle='#1c1c1e';g.fillRect(0,148,w,12);F('STADIUM PERAK',112,512,70,'#17171a',960);
  g.fillStyle='#0c0e10';g.fillRect(0,160,w,512);g.strokeStyle='#f0b81c';g.lineWidth=10;g.strokeRect(12,172,1000,488);F('STADIUM PERAK',88,512,240,'#ffd34a');F('IPOH',52,512,318,'#e8e8e0');F('PERAK',84,250,430,'#fff');F('PELAWAT',84,770,430,'#fff',400);F('0',150,250,565,'#ffb52e');F('0',150,770,565,'#ffb52e');F('00:00',84,512,565,'#ff6a3a');
  for(let i=0;i<12;i++){const x=(i%6)*170,y=672+(i/6|0)*96;g.fillStyle='#f0b81c';g.fillRect(x,y,168,94);F('PINTU',30,x+84,y+20,'#17171a');F(''+(i+1),56,x+84,y+62,'#17171a')}
  g.fillStyle='#17171a';g.fillRect(0,864,w,60);for(let i=0;i<3;i++){F('PERAK',46,110+i*350,896,'#f0b81c');F('IPOH',46,280+i*350,896,'#f4f1e8')}
  ['TANDAS','KAUNTER TIKET','PINTU UTAMA','DILARANG MEROKOK'].forEach((t,i)=>{g.fillStyle=i==3?'#a92a20':'#1f4a3a';g.fillRect(i*256,924,256,40);F(t,25,i*256+128,945,'#f6f4ec',236)});g.fillStyle='#e9b01d';g.fillRect(0,964,w,60);F('SELAMAT DATANG KE STADIUM PERAK',44,512,996,'#17171a',980)}),.5);

// ---- surfaces with their own texture positions
class Mesh{constructor(){this.p=[];this.u=[]}
  // corners run anticlockwise seen from the front
  q(a,b,c,d,u0=0,v0=0,u1=1,v1=1){this.p.push(...a,...b,...c,...a,...c,...d);this.u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);return this}
  to(k,m){if(!this.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();k.add(m,g)}}
// same Kit, but plain boxes are written straight into one list per material: thousands of bars build quickly
const FACE=[[5,6,4,5,7,6],[0,3,1,0,2,3],[1,7,5,1,3,7],[4,2,0,4,6,2],[6,3,2,6,7,3],[0,5,4,0,1,5]],NRM=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
class Fast extends Kit{fast=new Map();
  box(m,x,y,z,w,h,d,ry=0){let l=this.fast.get(m);if(!l)this.fast.set(m,l={p:[],n:[]});const e=this.X.elements,c=Math.cos(ry),s=Math.sin(ry),X=[],Y=[],Z=[];
    for(let i=0;i<8;i++){const a=(i&1?w:-w)/2,b=y+(i&2?h:0),f=(i&4?d:-d)/2,u=x+a*c+f*s,v=z-a*s+f*c;X.push(e[0]*u+e[4]*b+e[8]*v+e[12]);Y.push(e[1]*u+e[5]*b+e[9]*v+e[13]);Z.push(e[2]*u+e[6]*b+e[10]*v+e[14])}
    for(let j=0;j<6;j++){const[a,b,f]=NRM[j],u=a*c+f*s,v=-a*s+f*c,nx=e[0]*u+e[4]*b+e[8]*v,ny=e[5]*b,nz=e[2]*u+e[6]*b+e[10]*v;for(const i of FACE[j]){l.p.push(X[i],Y[i],Z[i]);l.n.push(nx,ny,nz)}}return this}
  done(shadow){for(const[m,l]of this.fast){const g=new T.BufferGeometry(),n=l.p.length/3;g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));let b=this.b.get(m);if(!b)this.b.set(m,b=[]);b.push(g)}return super.done(shadow)}}
const at=(p,y)=>[p[0],y,p[1]],band=i=>[1-(i+.985)/8,1-(i+.015)/8];
// straight bar between two points, w wide, h deep, measured down from the line
const bar=(k,m,a,b,w,h,h2=h)=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,V=(p,s,y)=>[p[0]+nx*s,p[1]-y,p[2]+nz*s],M=new Mesh();M.q(V(a,1,h),V(b,1,h2),V(b,1,0),V(a,1,0)).q(V(b,-1,h2),V(a,-1,h),V(a,-1,0),V(b,-1,0)).q(V(a,1,0),V(b,1,0),V(b,-1,0),V(a,-1,0)).q(V(a,-1,h),V(b,-1,h2),V(b,1,h2),V(a,1,h)).q(V(b,1,h2),V(b,-1,h2),V(b,-1,0),V(b,1,0)).q(V(a,-1,h),V(a,1,h),V(a,1,0),V(a,-1,0));M.to(k,m)};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function terraces(k){const C=new Mesh(),W=new Mesh(),Y=new Mesh(),D=new Mesh(),S=new Mesh(),SG=new Mesh(),PV=new Mesh(),GS=new Mesh(),WD=new Mesh(),YP=new Mesh();let gate=0;
  for(const[c,a,b,n,f,R]of SEC){const yT=top(R),sR=R/30,F=n*f,full=R==30;
    for(let i=0;i<F;i++){const t0=a+(b-a)*i/F,t1=a+(b-a)*(i+1)/F,A=s=>P(c,t0,s),B=s=>P(c,t1,s),first=i%f==0,last=i%f==f-1,L0=len(A(0),B(0));
      for(let r=0;r<R;r++){const s0=r/30,s1=(r+1)/30,y=Y0+UP*r,a0=A(s0),b0=B(s0),a1=A(s1),b1=B(s1);
        C.q(at(a0,y),at(a1,y),at(b1,y),at(b0,y));(r?C:W).q(at(b0,r?y-UP:-1),at(a0,r?y-UP:-1),at(a0,y),at(b0,y));
        if(r<1||r==R-1)continue;
        // seats: a back and a pan for each row, with a stair gap between blocks
        const l=len(a0,b0),g=.65/l,ta=first?g:0,tb=last?1-g:1,m=lerp(a0,a1,.62),n1=lerp(b0,b1,.62),h=lerp(a0,a1,.2),h1=lerp(b0,b1,.2),p=lerp(m,n1,ta),q=lerp(m,n1,tb),e=lerp(h,h1,ta),d=lerp(h,h1,tb),co=2,nn=Math.round(l*(tb-ta)/.52)/8,[v0,v1]=band(co);
        const mid=c=='E'&&(i==3||i==4)&&r>13&&r<29,BP=mid?YP:GS,[w0,w1]=band(mid?5:7),U=x=>(x+12.25)/24.5;if(mid)WD.q(at(q,y+.34),at(p,y+.34),at(p,y+.82),at(q,y+.82),U(q[0]),(r-14)/15,U(p[0]),(r-13)/15);else GS.q(at(q,y+.34),at(p,y+.34),at(p,y+.82),at(q,y+.82),0,v0,nn,v1);BP.q(at(e,y+.4),at(p,y+.38),at(q,y+.38),at(d,y+.4),0,w0,0,w1);BP.u.splice(-12,12,0,w0,0,w1,nn,w1,0,w0,nn,w1,nn,w0);
        // half steps on the stair
        if(first&&r<R-1){const g2=1.1/l,x0=lerp(a1,b1,0),x1=lerp(a1,b1,g2),z0=lerp(x0,lerp(a0,b0,0),.45),z1=lerp(x1,lerp(a0,b0,g2),.45);W.q(at(z0,y+.2),at(x0,y+.2),at(x1,y+.2),at(z1,y+.2));Y.q(at(z1,y),at(z0,y),at(z0,y+.2),at(z1,y+.2))}}
      if(first&&full){const n=[],sx=g=>{const s=g/30,p=A(s),q=B(s),t=.55/len(p,q);return lerp(p,q,t)};bar(k,steel(),at(sx(1.5),Y0+.4+.95),at(sx(R-1),yT+.95),.05,.05);for(let r=2;r<R;r+=3){const p=sx(r-.4);k.box(steel(),p[0],Y0+UP*(r-1),p[1],.04,1,.04)}}
      // apron and covered drain round the outside
      if(full){const z=s=>[A(s),B(s)],[a1,b1]=z(1),[a2,b2]=z(1.05),[a3,b3]=z(1.064),[a4,b4]=z(1.13),[ai,bi]=z(sR-.2);PV.q(at(ai,.06),at(a2,.05),at(b2,.05),at(bi,.06)).q(at(a3,.05),at(a4,.03),at(b4,.03),at(b3,.05));D.q(at(a2,.035),at(a3,.035),at(b3,.035),at(b2,.035));const L=len(a2,b2),m=Math.round(L/1.2);for(let j=0;j<m;j++){const p=lerp(a2,b2,j/m),q=lerp(a3,b3,j/m),p2=lerp(a2,b2,(j+.72)/m),q2=lerp(a3,b3,(j+.72)/m);PV.q(at(p,.052),at(q,.052),at(q2,.052),at(p2,.052))}}
      // trackside rail and back wall
      const [r0,r1]=band(3),nr=L0/12;S.q(at(B(.004),Y0),at(A(.004),Y0),at(A(.004),Y0+1),at(B(.004),Y0+1),0,r0,nr,r1);
      const o0=A(sR),o1=B(sR),i0=A(sR-.012),i1=B(sR-.012),yb=yT+1.25;
      W.q(at(i1,yT),at(i0,yT),at(i0,yb),at(i1,yb)).q(at(i0,yb),at(o0,yb),at(o1,yb),at(i1,yb)).q(at(o0,yT+.35),at(o1,yT+.35),at(o1,yb),at(o0,yb));Y.q(at(o0,yT-.25),at(o1,yT-.25),at(o1,yT+.35),at(o0,yT+.35));W.q(at(o0,yT-1.1),at(o1,yT-1.1),at(o1,yT-.25),at(o0,yT-.25));
      // underside and the set-back wall below it
      const sw=sR-(full?.17:.1),w0=A(sw),w1=B(sw),yw=yT-UP*30*(sR-sw)-.5;C.q(at(w0,yw),at(w1,yw),at(o1,yT-1.1),at(o0,yT-1.1));const n0=i/f|0,wall=(M,e0,e1,y0,y1,o=0)=>{const g0=lerp(w0,w1,e0),g1=lerp(w0,w1,e1);M.q([g0[0]+nx*o,y0,g0[1]+nz*o],[g1[0]+nx*o,y0,g1[1]+nz*o],[g1[0]+nx*o,y1,g1[1]+nz*o],[g0[0]+nx*o,y1,g0[1]+nz*o])},wl=len(w0,w1),nx=-(w1[1]-w0[1])/wl,nz=(w1[0]-w0[0])/wl,mid=lerp(w0,w1,.5),ry=Math.atan2(nx,nz),isG=full&&n0%2==0&&i%f==(f>>1)&&gate<12;
      if(isG){const h=2.15/wl;wall(W,0,.5-h,-1,yw);wall(W,.5+h,1,-1,yw);wall(W,.5-h,.5+h,3,yw)}else wall(W,0,1,-1,yw);
      if(full){wall(Y,0,isG?.5-2.15/wl:1,0,.55,.01);if(isG)wall(Y,.5+2.15/wl,1,0,.55,.01);
        k.at(mid[0],0,mid[1],ry,q=>{const W=white();q.box(W,0,3.35,.06,wl,.22,.16);q.box(W,0,yw-.25,.06,wl,.25,.14);
          // louvred vents high in the wall
          const nv=Math.max(1,Math.floor(wl/3.1)),vw=wl/nv;for(let v=0;v<nv;v++){const x=-wl/2+(v+.5)*vw,h=1.5,y=4.6;q.box(dark(),x,y,-.02,vw-.9,h,.08);for(const e of[-1,1])q.box(W,x+e*(vw-.9)/2,y-.05,.08,.12,h+.1,.24);q.box(W,x,y+h,.08,vw-.7,.12,.28);q.box(W,x,y-.14,.12,vw-.6,.12,.34);for(let j=0;j<6;j++)q.add(steel(),new T.BoxGeometry(vw-1,.03,.16),x,y+.16+j*.24,.08,0,.6)}
          if(isG)gateway(q,gate);else{const z=(i*7)%5;if(z==0){q.box(steel(),1.2,1.2,.12,.7,1,.22);q.box(dark(),1.2,2.2,.1,.08,yw-2.5,.06);q.box(yel(),1.2,1.65,.24,.22,.2,.01)}if(z==1){q.box(mat.flat(0x3c5a4c,.7),0,0,.06,1,2.15,.08);for(const e of[-.55,.55])q.box(W,e,0,.08,.1,2.25,.14);q.box(W,0,2.15,.08,1.2,.1,.14);q.box(steel(),.36,1,.13,.05,.14,.06)}if(z==2)q.box(steel(),-1,1.1,.09,1.6,1.1,.08).box(pave(),-1,1.17,.135,1.46,.96,.01);if(z==4||z==1&&wl>9)q.window(z==1?-3.4:0,1.1,.16,1.9,1.3,{frame:W,bars:3});if(z==4||z==1&&wl>9){for(let j=0;j<8;j++)q.box(steel(),(z==1?-3.4:0)-.84+j*.24,1.1,.2,.025,1.3,.025);q.box(W,z==1?-3.4:0,2.55,.35,2.4,.1,.7)}if(z==3){q.shutterGate(-1,0,.06,2.2,2.3,0x9aa09c);q.box(W,-1,2.62,.5,2.8,.1,1)}if(z==3)q.cyl(mat.flat(0x3c5a4c,.7),.8,.05,.5,.27,.85,.32,12)}
          q.box(lampW(),0,yw-.9,1.6,1.3,.08,.14);q.box(steel(),0,yw-.82,1.6,1.34,.05,.2)});
        if(isG){const o=lerp(o0,o1,.5),j=gate++,V=(u,y)=>[o[0]+nx*.14+nz*u,y,o[1]+nz*.14-nx*u],x=(j%6)*170/1024,yy=1-(672+(j/6|0)*96)/1024;SG.q(V(-1.5,yT-1.15),V(1.5,yT-1.15),V(1.5,yT+.55),V(-1.5,yT+.55),x+.002,yy-92/1024,x+166/1024,yy-.002);k.box(dark(),o[0]+nx*.05,yT-1.2,o[1]+nz*.05,3.1,1.8,.14,ry)}
        else if(i%7==3){const x=(i%2)*.25,V=(u,y)=>[mid[0]+nx*.1+nz*u,y,mid[1]+nz*.1-nx*u];SG.q(V(-1,2.5),V(1,2.5),V(1,2.82),V(-1,2.82),x,1-963/1024,x+.25,1-925/1024)}}
      const cols=c=='E'?[.25,.75]:[0];for(const e of cols){const tt=t0+(t1-t0)*e,q=P(c,tt,sR-.008),w=P(c,tt,sw),z=P(c,tt,1),y=P(c,tt,0),ry=Math.atan2(z[0]-y[0],z[1]-y[1]);k.box(white(),q[0],-1,q[1],.6,yT,.75,ry);k.box(yel(),q[0],0,q[1],.66,.9,.81,ry);k.box(white(),q[0],yT-1.5,q[1],.8,.42,.95,ry);if(full&&(i+(e>.5?1:0))%2==0){const v=P(c,tt,1.0135);k.downpipe(v[0],0,v[1],yT-1)}bar(k,white(),at(w,yw+.1),at(q,yT-1),.45,1)}
    }
    // stair mouths in the terrace, on alternate blocks
    for(let i=0;i<n;i++){const tm=a+(b-a)*(i+.5)/n,z=P(c,tm,1),y=P(c,tm,0),ry=Math.atan2(z[0]-y[0],z[1]-y[1]);
      if(full&&i%2==1||c=='E'&&i%2==0&&i){const r=11,v=P(c,tm,r/30),y0=Y0+UP*(r-1);k.at(v[0],y0,v[1],ry+PI,q=>{for(const x of[-1.6,1.6])q.box(white(),x,0,-2.6,.3,2.75,5.8);q.box(white(),0,2.45,-2.6,3.5,.3,5.8);q.box(dark(),0,0,-.5,2.9,2.45,.1);q.box(yel(),0,2.75,.2,3.5,.12,.12)})}}
    // closed ends of each run
    for(const[t,s]of[[a,1],[b,-1]]){const p=P(c,t,0),q=P(c,t,sR);const m=yT+.4-Y0,V=(v,y)=>at(P(c,t,sR*v),y);bar(k,white(),V(0,Y0+.12),V(1,yT+.55),.4,.3);bar(k,yel(),V(.01,.55),V(1,.55),.14,.55);if(R>11){bar(k,yel(),V(.6,Y0+m*.6-.5),V(1,yT-.1),.14,.4);for(const v of[.3,.53,.76,.985]){const w=P(c,t,sR*v),y=P(c,t,sR);k.box(white(),w[0],-1,w[1],.34,Y0+m*v+.95,.34,Math.atan2(y[0]-w[0],y[1]-w[1])||0)}}for(const o of[0,1]){const e=o?[q,p]:[p,q],h=o?[yT+.4,Y0]:[Y0,yT+.4];W.q(at(e[0],-1),at(e[1],-1),at(e[1],h[1]),at(e[0],h[0]))}}
  }
  C.to(k,conc());PV.to(k,pave());W.to(k,white());Y.to(k,yel());D.to(k,dark());S.to(k,strip());GS.to(k,pale());WD.to(k,words());YP.to(k,strip());k.box(roofM(),0,17,-83.4,37,.22,6.4);k.box(white(),0,16.78,-80.3,37,.5,.16);for(let i=0;i<8;i++)k.box(steel(),-17.5+i*5,13,-84.3,.16,4,.16);SG.to(k,signs())}

// gate: folding bars half open, a lit passage and the first steps up to the seats
function gateway(q,n){const W=white();for(const x of[-2.2,2.2])q.box(W,x,0,-2,.16,3.1,4.4);q.box(conc(),0,2.95,-2,4.5,.14,4.4);q.box(conc(),0,-.02,-2,4.4,.09,4.4);for(let i=0;i<9;i++)q.box(conc(),0,.06,-1.5-i*.3,4.2,.17*(i+1),.32);for(let i=0;i<9;i++)q.box(yel(),0,.06+.17*(i+1),-1.36-i*.3,4.2,.012,.05);q.box(W,0,0,-4.3,4.4,3,.1);q.box(lampW(),0,2.84,-1.4,1.3,.1,.16);q.box(steel(),0,.9,-2.8,.05,1.6,.05);
  for(const x of[-2.25,2.25])q.box(yel(),x,0,.12,.2,3.05,.26);q.box(yel(),0,2.95,.12,4.7,.22,.26);const L=n%3?1.1:2.05;for(const s of[-1,1])for(let i=0;i<=8;i++)q.box(steel(),s*(2.1-i*L/8),.06,.04,.035,2.85,.035);for(const s of[-1,1])for(const y of[.3,1.5,2.7])q.box(steel(),s*(2.1-L/2),y,.04,L,.05,.05);
  // queue barriers in front
  for(const x of[-1.1,0,1.1]){q.box(steel(),x,1,2.6,.05,.05,2.6);q.box(steel(),x,.5,2.6,.04,.04,2.6);for(const z of[1.35,2.6,3.85])q.box(steel(),x,0,z,.05,1.05,.05)}}

function ground(k){const G1=new Mesh(),R=new Mesh(),C=new Mesh(),N=56;
  // paved floor out to the front rows, then infield, track and pitch
  const ring=(hx,rx,rz,i)=>{const e=i/N*2*PI,s=Math.sin(e),c=Math.cos(e);return[(c>=0?1:-1)*hx+rx*c,rz*s]};
  const O=i=>ring(49,42.5,56.5,i),T1=i=>ring(42.2,46.3,46.3,i),T0=i=>ring(42.2,36.5,36.5,i);
  let d=0;for(let j=0;j<N;j++){const f=j,g=j+1,Q=(M,y,a,b,F)=>M.q(at(b[0],y),at(b[1],y),at(a[1],y),at(a[0],y),...F);
    // the straights are the long steps between the two half rings
    const seg=(o,o1,t,t1,i,i1,u)=>{C.q(at(o,.03),at(t,.05),at(t1,.05),at(o1,.03));const l=len(i,i1)/8;R.q(at(t1,.06),at(t,.06),at(i,.06),at(i1,.06),0,0,l,1);G1.q(at(i,.05),at([i[0]*.98,0],.05),at([i1[0]*.98,0],.05),at(i1,.05),.004,.02,.02,.05)};
    const q=(h,e)=>{const s=Math.sin(e),c=Math.cos(e);return[[h*49+42.5*c,56.5*s],[h*42.2+46.3*c,46.3*s],[h*42.2+36.5*c,36.5*s]]};
    const h=j<N/2?1:-1,e0=-PI/2+(j%(N/2))/(N/2)*PI+(h<0?PI:0),e1=e0+PI/(N/2),a=q(h,e0),b=q(h,e1);seg(a[0],b[0],a[1],b[1],a[2],b[2])}
  for(const s of[1,-1]){const a=[[-s*49,s*56.5],[-s*42.2,s*46.3],[-s*42.2,s*36.5]],b=[[s*49,s*56.5],[s*42.2,s*46.3],[s*42.2,s*36.5]];C.q(at(b[0],.03),at(b[1],.05),at(a[1],.05),at(a[0],.03));R.q(at(a[1],.06),at(b[1],.06),at(b[2],.06),at(a[2],.06),0,0,10.5,1);G1.q(at(b[2],.05),at([s*42.2,0],.05),at([-s*42.2,0],.05),at(a[2],.05),.004,.02,.02,.05)}
  // pitch sits inside the track; its corners stop at the kerb
  const w=54,z=35.2;G1.q([-w,.075,z],[w,.075,z],[w,.075,-z],[-w,.075,-z],(56-w)/112,.5-z/77,(56+w)/112,.5+z/77);
  // gangway floor under the scoreboard and paving inside the entrance side
  C.q([90,.04,3.2],[116,.04,3.2],[116,.04,-3.2],[90,.04,-3.2]);
  // track again over the pitch corners
  C.to(k,pave());R.to(k,track());G1.to(k,field())}

function goals(k){const net=(a,b,c,d,u)=>{for(let i=0;i<6;i++){const L=(p,q,t)=>p.map((v,j)=>v+(q[j]-v)*t);N0.q(L(a,d,i/6),L(b,c,i/6),L(b,c,(i+1)/6),L(a,d,(i+1)/6),0,v0,u,v1)}},N0=new Mesh(),M=N0,[v0,v1]=band(4),w=white();for(const s of[-1,1]){const x=s*52.6,b=x+s*2;for(const z of[-3.72,3.72]){k.box(w,x,0,z,.12,2.5,.12);bar(k,steel(),[x,2.5,z],[b,2.1,z],.05,.05);k.box(steel(),b,0,z,.06,2.1,.06);net([x,0,z],[b,0,z],[b,2.1,z],[x,2.44,z],.7)}k.box(w,x,2.42,0,.12,.12,7.56);net([b,0,-3.7],[b,0,3.7],[b,2.1,3.7],[b,2.1,-3.7],2.6);net([x,2.45,-3.7],[x,2.45,3.7],[b,2.1,3.7],[b,2.1,-3.7],2.6);for(const z of[-34,34]){k.cyl(w,s*52.5,0,z,.03,1.5,.03,5);k.box(yel(),s*52.3,1.15,z,.4,.3,.02)}}
  // team shelters, grandstand side
  for(const s of[-1,1])k.at(s*13,.05,49.3,PI,q=>{q.box(mat.glass(),0,.3,-1,9,1.7,.06);q.box(yel(),0,2,-.2,9.3,.1,1.9);for(const x of[-4.6,0,4.6])q.box(steel(),x,0,-.3,.08,2,1.5);q.box(dark(),0,0,-.5,8.8,.5,.5)});
  // boards round the pitch, plain colours and place names only
  const B=new Mesh(),bd=(x,z,ry,l,v)=>k.at(x,.05,z,ry,q=>{q.box(steel(),0,.02,0,l,.92,.05);for(let e=0;e<=l;e+=1.5)q.box(white(),e-l/2,.02,-.04,.06,.92,.05);for(const y of[.04,.86])q.box(white(),0,y,-.04,l,.06,.05);for(const e of[-l/3,l/3])q.box(steel(),e,0,-.25,.05,.8,.5);const M=new Mesh();M.q([-l/2,.05,.035],[l/2,.05,.035],[l/2,.92,.035],[-l/2,.92,.035],0,v?1-1023/1024:1-923/1024,1,v?1-965/1024:1-865/1024);M.to(q,signs())});
  for(let i=0;i<8;i++)bd(-43.7+i*12.5,-36,0,12,i%2);for(const s of[-1,1])for(const z of[-24,-11,11,24])bd(s*(Math.abs(z)>20?55.5:56),z,-s*PI/2,12,z>0);
  // long-jump sand, landing mats and stacked hurdles in the ends
  for(const z of[-1]){k.box(white(),66,.03,z*20,9.4,.06,3.2);k.box(mat.flat(0xd9d2bf,.9),66,.05,z*20,9,.06,2.8)}k.box(mat.flat(0x2c4f86,.7),-67,.06,8,5,.7,6);k.box(mat.flat(0x2c4f86,.7),-67,.76,8,4.9,.06,5.9);for(const z of[4.6,11.4]){k.box(steel(),-64.2,.06,z,.06,2.4,.06);k.box(steel(),-64.2,.06,z,.6,.05,.6)}
  for(let i=0;i<12;i++)k.at(62+i*.28,.06,24,PI/2,q=>{q.box(white(),0,.85,0,1.2,.09,.03);for(const e of[-.52,.52]){q.box(steel(),e,0,0,.04,.9,.04);q.box(steel(),e,0,.3,.04,.04,.65)}});
  M.to(k,strip())}

// block letters built from bars on a 4 by 6 grid
const ABC={S:[[4,5.4,4,6],[0,6,4,6],[0,3,0,6],[0,3,4,3],[4,0,4,3],[0,0,4,0],[0,0,0,.6]],T:[[0,6,4,6],[2,0,2,6]],A:[[0,0,1.7,6],[4,0,2.3,6],[1.6,6,2.4,6],[.8,2,3.2,2]],D:[[0,0,0,6],[0,6,3,6],[0,0,3,0],[4,1,4,5],[3,6,4,5],[3,0,4,1]],I:[[1,0,1,6]],U:[[0,.8,0,6],[4,.8,4,6],[.8,0,3.2,0],[0,.8,.8,0],[3.2,0,4,.8]],M:[[0,0,0,6],[4.6,0,4.6,6],[0,6,2.3,2.6],[4.6,6,2.3,2.6]],P:[[0,0,0,6],[0,6,4,6],[4,3,4,6],[0,3,4,3]],E:[[0,0,0,6],[0,6,3.8,6],[0,3,3.2,3],[0,0,3.8,0]],R:[[0,0,0,6],[0,6,4,6],[4,3,4,6],[0,3,4,3],[1.8,3,4,0]],K:[[0,0,0,6],[0,2.6,4,6],[1.3,3.5,4,0]]};
function letters(k,m,text,x,y,z,h,th=.18){const u=h/6,W=[...text].map(c=>c==' '?3:c=='I'?3.4:c=='M'?6.2:5.6),tot=W.reduce((a,b)=>a+b,0)*u;let e=x-tot/2+.7*u;[...text].forEach((c,i)=>{for(const[a,b,p,q]of ABC[c]||[]){const l=Math.hypot(p-a,q-b)*u+.85*u;k.add(m,new T.BoxGeometry(l,.85*u,th),e+(a+p)/2*u,y+(b+q)/2*u,z,0,0,Math.atan2(q-b,p-a))}e+=W[i]*u})}

function grandstand(k){const w=white(),c=conc(),C=new Mesh(),S=new Mesh(),Y=new Mesh(),SG=new Mesh(),RW=22,TR=.92,RS=.46,z0=57,y0=1.8,zT=z0+RW*TR,yT=y0+RS*(RW-1);
  for(let r=0;r<RW;r++){const z=z0+r*TR,y=y0+RS*r;C.q([-48.6,y,z+TR],[48.6,y,z+TR],[48.6,y,z],[-48.6,y,z]);C.q([48.6,r?y-RS:0,z],[-48.6,r?y-RS:0,z],[-48.6,y,z],[48.6,y,z]);
    if(r&&r<RW-1)for(let i=0;i<7;i++){const a=-48.6+i*13.886+.7,b=a+12.5;if(r>13&&i>1&&i<5)continue;const co=i==3?2:r>17?1:0,[v0,v1]=band(co),[w0,w1]=band(5+co);S.q([b,y+.34,z+.6],[a,y+.34,z+.6],[a,y+.84,z+.6],[b,y+.84,z+.6],0,v0,3,v1);S.q([a,y+.38,z+.6],[b,y+.38,z+.6],[b,y+.4,z+.16],[a,y+.4,z+.16],0,w0,3,w1)}
    if(r<RW-1)for(let i=0;i<8;i++)k.box(w,Math.max(-48,Math.min(48,-48.6+i*13.886)),y,z+TR-.23,1.1,.23,.46)}
  {const[v0,v1]=band(3);S.q([48.6,y0,z0+.05],[-48.6,y0,z0+.05],[-48.6,y0+1,z0+.05],[48.6,y0+1,z0+.05],0,v0,8,v1)}
  k.box(yel(),0,y0-.55,z0-.06,97.2,.3,.1);k.box(c,0,yT-.4,(zT+83)/2,97.2,.4,83-zT);
  // stair mouths up to the seats
  for(const x of[-41.7,-27.8,27.8,41.7])k.at(x,y0+RS*6,z0+7*TR,PI,q=>{for(const e of[-1.5,1.5])q.box(w,e,0,-2.6,.28,2.75,5.6);q.box(w,0,2.5,-2.6,3.28,.28,5.6);q.box(dark(),0,0,-.5,2.8,2.5,.1)});
  // guest boxes in the middle of the upper rows
  k.box(w,0,y0+RS*13,z0+17.6*TR,41,.35,8*TR);k.box(mat.glass(),0,y0+RS*13+1.2,z0+13.9*TR,40.4,2.5,.1);k.box(w,0,y0+RS*13+.3,z0+13.8*TR,41,.95,.2);k.box(w,0,y0+RS*13+3.7,z0+17.4*TR,42,.5,8.6*TR);k.box(yel(),0,y0+RS*13+3.75,z0+13.05*TR,42,.36,.1);for(let i=0;i<=10;i++)k.box(w,-20.4+i*4.08,y0+RS*13,z0+13.75*TR,.28,3.8,.3);
  // closed ends, following the slope of the seats
  for(const s of[-1,1]){const g=new T.ExtrudeGeometry(new T.Shape([[57,-1],[83,-1],[83,12.6],[zT-.5,12.6],[57,y0+.9]].map(p=>new T.Vector2(...p))),{depth:.5,bevelEnabled:false});g.rotateY(-PI/2);g.translate(s*48.95+.25,0,0);k.add(w,g);for(const[y,h]of[[1.2,2.2],[5,2],[8.8,1.8]])for(const z of[73,77.5])k.at(s*49.25,y,z,s*PI/2,q=>q.window(0,0,.2,2.6,h,{frame:w,bars:3}));for(const y of[4,7.9])k.box(yel(),s*49.24,y,78,.08,.35,10);for(const[y,z]of[[4.5,70.6],[8.3,75.2],[4.5,75.2]])k.aircon(s*49.2,y,z,s*PI/2);k.downpipe(s*49.3,0,82,12.4);k.downpipe(s*49.3,0,71.6,8);k.box(yel(),s*49.24,0,70,.08,.6,25)}
  // street front: fourteen bays, three floors
  const X=[...Array(14)].map((_,i)=>-45.5+i*7),mid=x=>Math.abs(x)<14;
  k.wall(w,0,-1,83,98,13.6,X.flatMap(x=>[{x,y:1.001,w:mid(x)?5.4:3.2,h:mid(x)?3.3:2.8},{x,y:5.9,w:5.2,h:1.9},{x,y:9.7,w:5.2,h:1.8}]),.45);
  // lobby seen through the glass
  k.box(mat.floorTile(0xc9bfa6,0x6b5a45,0x9a8a68),0,.02,79.6,27.6,.05,6);k.box(w,0,0,76.7,27.6,4,.15);k.box(w,0,3.7,79.6,27.6,.12,6);for(const x of[-13.9,13.9])k.box(w,x,0,79.6,.15,3.8,6);k.box(mat.wood(0x6b4426),0,.05,78.4,7,1.1,.8);k.box(w,0,1.13,78.4,7.2,.06,.95);k.box(yel(),0,2.5,76.8,8,.7,.04);letters(k,dark(),'PERAK',0,2.62,76.84,.42,.04);for(const x of[-9.5,-4.5,4.5,9.5]){k.box(lampW(),x,3.6,79.6,1.4,.08,.5);k.box(mat.wood(0x6b4426),x*1.15,.05,77,1.1,2.15,.08)}k.pot(-5,.05,78.3,1.2,0x5a4a38).pot(5,.05,78.3,1.2,0x5a4a38);
  X.forEach((x,ix)=>{const c4=mid(x),W=c4?5.4:3.2,H=c4?3.3:2.8;if(c4){for(let i=0;i<=4;i++)k.box(steel(),x-W/2+i*W/4,0,82.75,.07,H,.09);k.box(steel(),x,2.35,82.75,W,.08,.09);k.box(mat.glass(),x-W*3/8,.05,82.72,W/4-.08,2.3,.02).box(mat.glass(),x+W*3/8,.05,82.72,W/4-.08,2.3,.02).box(mat.glass(),x,2.45,82.72,W,.82,.02);for(const e of[-.12,.12])k.box(steel(),x+e,.95,82.85,.03,.5,.05)}
      else{if(ix%3==1){k.box(mat.wood(0x6b4426),x,0,82.62,1.9,2.3,.08);for(const e of[-1.6,1.6])k.box(mat.glass(),x+e*.8,0,82.6,.62,2.8,.05);k.box(mat.glass(),x,2.32,82.6,2,.48,.05);k.box(steel(),x+.1,1,82.7,.04,.4,.05)}else k.shutterGate(x,0,82.7,3.1,2.55,0x9aa09c);k.box(w,x,3.05,83.5,4.4,.14,1.2);k.box(yel(),x,3.08,84.12,4.4,.1,.03);k.box(lampW(),x,2.92,83.4,.7,.06,.16);const V=(ix*.25)%1,M=new Mesh();M.q([x-1.1,3.32,83.03],[x+1.1,3.32,83.03],[x+1.1,3.66,83.03],[x-1.1,3.66,83.03],V,1-963/1024,V+.25,1-925/1024);M.to(k,signs())}
    for(const[y,h]of[[4.9,1.9],[8.7,1.8]]){k.box(mat.glass(),x,y,82.62,5.2,h,.06);if((ix*5+(y>6?2:0))%7<3)k.aircon(x+1.6-(ix%2)*3,y-.95,82.98);if((ix*3+(y>6?1:0))%4==0)k.box(mat.flat(0xd9d2bf,.9),x-1.3,y+.1,82.55,2.4,h-.2,.02);for(let i=0;i<5;i++)k.box(w,x-2.6+i*1.3,y,82.7,.08,h,.1);k.box(w,x,y+h-.55,82.7,5.2,.07,.1);k.box(w,x,y+h+.08,83.35,5.6,.12,.8);k.box(w,x,y-.14,83.1,5.5,.12,.3)}});
  for(let i=0;i<=14;i++){const x=-49+i*7;k.box(w,x,-1,83.35,.55,18.6,1);k.box(yel(),x,.0,83.88,.3,12.6,.08)}
  k.box(w,0,4.1,83.12,98,.45,.24);k.box(w,0,7.95,83.12,98,.4,.24);k.mould(w,0,12.1,83,98,[[.1,0],[.55,.12],[.6,.5],[.75,.55],[.75,.75]]);
  for(const x of[-49,-28,-14,14,28,49])k.downpipe(x+.42,0,83.12,12.4);for(const x of[-38,-31,-24,24,31,38]){k.box(w,x,0,84.9,3.6,.55,1.1);k.box(mat.wood(0x6b4426),x,.5,84.9,3.4,.08,.9);for(let i=0;i<4;i++)k.pot(x-1.2+i*.8,.2,84.9,.95+(i%2)*.25,0x5a4a38)}
  // porch with wide steps
  k.box(c,0,0,86.4,31,.15,6.6);k.box(c,0,.15,85.9,29,.15,5.6);for(let i=0;i<6;i++)k.box(w,-13+i*5.2,.3,87.9,.5,3.9,.5);k.box(w,0,4.2,86.2,29.6,.5,6);k.box(yel(),0,4.3,89.24,29.6,.3,.08);k.box(pave(),0,4.72,86.2,28.6,.05,5.2);for(let i=0;i<5;i++)k.box(lampW(),-10.4+i*5.2,4.14,86.3,1.2,.07,.3);letters(k,dark(),'STADIUM PERAK',0,4.32,89.3,.3,.03);for(const x of[-14,14])k.rail(steel(),x,.15,86,4.8,1,PI/2,.16);
  // name board
  k.box(boardFace(),0,13.1,83.9,34.6,4.35,.06);  k.box(w,0,13,83.7,35,4.6,.4);letters(k,dark(),'STADIUM PERAK',0,14.2,84.02,2.4);k.box(yel(),0,13.25,83.92,35,.3,.08);k.box(w,0,17.5,83.75,35.4,.18,.7);for(let i=0;i<9;i++){k.box(steel(),-16+i*4,17.75,84.4,.05,.05,1.3);k.box(lampW(),-16+i*4,17.62,85,.5,.12,.2)}for(const x of[-14,-7,0,7,14])bar(k,steel(),[x,16.6,83.4],[x,12.8,79],.14,.14);
  // open gallery behind the top row, under the roof
  {const[v0,v1]=band(3);S.q([-48.6,yT+.9,82.8],[48.6,yT+.9,82.8],[48.6,yT+1.9,82.8],[-48.6,yT+1.9,82.8],0,v0,8,v1)}
  // cantilever roof of folded concrete plates: valleys over the fifteen frames, crests between them, so that the front edge runs in a zigzag
  const zf=53,zb=86.5,yr=z=>18.2+(zb-z)*.1;for(let i=0;i<15;i++){const x=-49+i*7;k.box(w,x,yT-.4,79.2,.6,yr(79.2)-yT,.8);bar(k,w,[x,yr(79.2)-.15,79.2],[x,yr(zf+3)-.15,zf+3],.4,2,.3);bar(k,w,[x,yr(79.2)-.15,79.2],[x,yr(zb)-.15,zb-.3],.4,2,.6);bar(k,w,[x,yr(79)-4.6,79],[x,yr(71)-1.2,71],.3,.35)}
  {const M=new Mesh(),n=28,F=j=>[-49+j*3.5,j&1?yr(zf)+1.75:yr(zf)-.35,j&1?zf+1.9:zf-1.5],B=j=>[-49+j*3.5,j&1?yr(zb)+1.05:yr(zb)-.05,zb],d=(p,h)=>[p[0],p[1]-h,p[2]];
    for(let j=0;j<n;j++){const a=F(j),b=F(j+1),c1=B(j+1),e=B(j);M.q(a,e,c1,b).q(d(a,.2),d(b,.2),d(c1,.2),d(e,.2)).q(d(b,.42),d(a,.42),a,b).q(d(a,.42),d(b,.42),d(b,.2),d(a,.2)).q([e[0],yr(zb)-.5,zb],[c1[0],yr(zb)-.5,zb],c1,e)}M.to(k,roofM());for(const s of[-1,1])bar(k,w,[s*49.1,yr(zb)+.05,zb],[s*49.1,yr(zf)-.25,zf-1.5],.18,.5)}
  k.box(w,0,yr(zb)-1,zb+.08,98.6,.6,.16);k.box(yel(),0,yr(zb)-.85,zb+.18,98.6,.3,.06);
  for(const x of[-49,-21,21,49])k.box(w,x,12.5,84.2,.14,5.6,.14);for(let i=0;i<8;i++){const x=-42+i*12;k.box(dark(),x,yr(57)-1.5,57,.5,.7,.45);k.box(steel(),x,yr(57)-.8,57,.05,.9,.05)}
  // players' way out, with a ribbed canopy towards the track
  k.box(dark(),0,0,56.9,3.4,1.75,.1);for(let i=0;i<7;i++){const g=new T.TorusGeometry(1.5,.05,5,10,PI);k.add(steel(),g,0,.9,56.6-i*.8)}{const g=new T.CylinderGeometry(1.52,1.52,4.8,14,1,true,PI/2,PI);g.rotateX(PI/2);k.add(yel(),g,0,.9,54.2);const i=new T.CylinderGeometry(1.5,1.5,4.8,14,1,true,PI/2,PI);i.rotateX(PI/2);i.index.array.reverse();i.computeVertexNormals();k.add(white(),i,0,.9,54.2)}for(const x of[-1.5,1.5])k.box(white(),x,0,54.2,.08,.95,4.8);
  for(let i=0;i<14;i++)k.box(lampW(),X[i],yr(66)-.75,66,1.6,.14,.4);
  // state colours on three poles beside the porch
  for(const x of[19,22,25]){k.cyl(steel(),x,0,87.6,.07,11,.045,8);k.cyl(c,x,0,87.6,.4,.3,.4,10);for(const[i,m]of[[0,dark()],[1,yel()],[2,w]])k.box(m,x+1.3,9+i*.55,87.6,2.4,.55,.04)}
  C.to(k,c);S.to(k,strip());SG.to(k,signs())}

function board(k){const w=white();for(const z of[-5.5,5.5])for(const x of[107.2,109.4])k.box(w,x,-1,z,.55,18,.55);for(const y of[8.4,17.2])k.box(w,108.3,y,0,2.8,.35,15.4);k.box(dark(),108.3,8.7,0,2.2,8.5,15);const M=new Mesh(),x=107.15;M.q([x,9,-7.1],[x,9,7.1],[x,16.9,7.1],[x,16.9,-7.1],0,1-671/1024,1,1-161/1024);
  M.q([109.45,12.2,5],[109.45,12.2,-5],[109.45,13.9,-5],[109.45,13.9,5],0,1-159/1024,1,1);M.to(k,signs());for(const z of[-3.4,3.4])k.box(yel(),114.2,0,z,.5,3.4,.5);k.box(yel(),114.2,3.1,0,.5,.4,7.2)}

function tower(k,x,z,lite){const s=steel(),H=40,R=y=>2.3-1.5*y/H;k.at(x,0,z,Math.atan2(-x,-z),q=>{
  if(lite){for(const a of[-1,1])q.box(s,a*1,0,0,.3,H,.3);q.box(s,0,H-1,0,9.6,7,.4);q.box(mat.lamp(0xf4f6ff),0,H-.6,.3,9,6.2,.1);return}
  for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const A=[a*R(0),0,b*R(0)],B=[a*R(H),H,b*R(H)],n=new T.Vector3(B[0]-A[0],H,B[2]-A[2]),l=n.length(),g=new T.CylinderGeometry(.12,.17,l,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n.normalize()));q.add(s,g,(A[0]+B[0])/2,H/2,(A[2]+B[2])/2);q.box(conc(),A[0],-1,A[2],1.1,1.4,1.1)}
  const N=9;for(let i=0;i<N;i++){const y=i*H/N,v=(i+1)*H/N,r=R(y),e=R(v);for(let j=0;j<4;j++)q.at(0,0,0,j*PI/2,f=>{const L=2*e,d=[r+e,v-y],l=Math.hypot(...d),t=Math.atan2(d[1],d[0]);f.box(s,0,v-.06,e,L,.12,.1);for(const o of[1,-1]){const g=new T.BoxGeometry(l,.08,.08);g.rotateZ(o*t);f.add(s,g,0,(y+v)/2,(r+e)/2)}})}
  for(const x of[-.22,.22])bar(q,s,[x,.3,-R(0)-.1],[x,H,-R(H)-.1],.05,.05);for(let i=1;i<66;i++)q.box(s,0,i*.6,-R(i*.6)-.1,.44,.03,.03);q.box(mat.flat(0x3c5a4c,.7),1.2,0,-3,1.1,1.7,.6);q.box(pave(),1.2,-.5,-3,1.4,.55,.9);for(const y of[13.3,26.6]){q.box(s,0,y,0,2*R(y)+.5,.08,2*R(y)+.5)}for(const a of[-1.7,1.7]){q.box(s,a,H+1,0,.04,.04,3.4);q.box(s,0,H+1,a,3.4,.04,.04)}
  // lamp head, leaning towards the pitch
  q.box(s,0,H,0,3.4,.14,3.4);const rx=.3;const add=(m,g,a,b,c)=>{g.translate(a,b,c);g.rotateX(rx);q.add(m,g,0,H+.4,.5)};
  for(let i=0;i<6;i++){add(s,new T.BoxGeometry(9.8,.14,.2),0,i*1.15+.4,0);for(let j=0;j<8;j++){add(s,new T.CylinderGeometry(.44,.26,.42,10,1,true).rotateX(PI/2),-4.4+j*1.257,i*1.15+.5,.35);add(mat.lamp(0xf4f6ff),new T.CircleGeometry(.41,10),-4.4+j*1.257,i*1.15+.5,.53);add(s,new T.CircleGeometry(.3,8).rotateY(PI),-4.4+j*1.257,i*1.15+.5,.12)}}
  for(const a of[-4.9,-1.7,1.7,4.9])add(s,new T.BoxGeometry(.16,6.6,.2),a,3.2,-.1);for(const a of[-1.2,1.2])q.box(s,a,H,-.9,.16,6,.16);})}

// lean the whole model with the land, which rises about 60 cm from west to east
const lean=k=>{k.X.set(1,0,0,0,.00175,1,-.0031,0,0,0,1,0,0,0,0,1);return k};
export function build(){const k=lean(new Fast());ground(k);terraces(k);grandstand(k);goals(k);board(k);for(const[x,z]of TOW)tower(k,x,z);return k.done()}
export function far(){const k=lean(new Kit()),C=new Mesh(),W=new Mesh(),S=new Mesh();
  for(const[c,a,b,n,,R]of SEC){const F=c=='E'?1:n>5?4:n>2?2:1,yT=top(R)+1.2,s=R/30;for(let i=0;i<F;i++){const t=a+(b-a)*i/F,u=a+(b-a)*(i+1)/F,p=P(c,t,0),q=P(c,u,0),o=P(c,t,s),e=P(c,u,s);S.q(at(p,Y0),at(o,yT),at(e,yT),at(q,Y0));W.q(at(o,-1),at(e,-1),at(e,yT),at(o,yT));W.q(at(q,-1),at(p,-1),at(p,Y0),at(q,Y0))}}
  C.q([-88,.05,46],[88,.05,46],[88,.05,-46],[-88,.05,-46]);C.to(k,mat.flat(0xa8472f,.9));new Mesh().q([-62,.12,35],[62,.12,35],[62,.12,-35],[-62,.12,-35]).to(k,mat.flat(0x548637,.95));S.to(k,mat.flat(0xc9ccc6,.85));W.to(k,white());k.box(roofM(),0,17,-83.4,37,.22,6.4);{const A=new Mesh();A.q([-12,7.2,-68.8],[12,7.2,-68.8],[12,13,-83.2],[-12,13,-83.2]);A.to(k,words())}
  k.box(white(),0,-1,75,98,13.6,16);new Mesh().q([-49,1,57],[-49,11.6,77],[49,11.6,77],[49,1,57]).to(k,mat.flat(0xc9a032,.85));bar(k,roofM(),[0,18.6,86.5],[0,22.2,52.5],98,.9);for(const y of[5,8.8])k.box(dark(),0,y,75.05,96,1.8,16);for(const x of[-47,47])k.box(white(),x,11,79,1,8,1);k.box(white(),0,13,83.7,35,4.6,.4);k.box(dark(),108.3,8.7,0,2.2,8.5,15);for(const[x,z]of TOW)tower(k,x,z,1);return k.done(false)}
