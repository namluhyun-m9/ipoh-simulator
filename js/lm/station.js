// Ipoh Railway Station, matched to photographs from 2020 to 2026: gabled porch with an octagon and dome, two pavilions under curved gables,
// four wide bays between them, slim corner turrets, three-storey open verandahs and a domed tower at each end, tall curved roofs over the platforms.
// Local axes: x along the front, +z to the square, y up. Tracks at z -41 and -46 stay free. Plan from the map outline, heights measured from the photographs.
import {Kit,mat,T,night} from './kit.js';import {lime,pane} from './old.js';import {positionLocal,normalLocal,mx_noise_float,color,smoothstep,step,mix,vec3,float,fract,fwidth,abs,atan,vec2} from 'three/tsl';
const C=-.75,F=5.5,PI=Math.PI,HALF=5.85,BACK=-15.6,ZP=15.6;  // porch centre, front plane, half width of the porch, back wall, porch front
const PL=1.35,L1=7.2,FL=8.4,L3=12.9,TOP=14.3,W=-1.1;         // plinth, first band, first floor, main cornice foot and top, column line of the covered walk
const RUNS=[[5.1,4,25.7/4],[-34.1,4,27.5/4]],PAV=[[35.6,9.6,11],[-38.9,9.6,11.4]],ENDS=[[40.4,43.5],[-47.6,-43.7]]; // arcades [x, bays, width], pavilions [centre, width, front], narrow end bays
const LOG=[[43.5,54,1],[-47.6,-57.2,-1]],TOW=[57,-60.2];      // end verandahs [inner x, outer x, side], tower centres
// Kit that writes straight into one list per material: this model has thousands of parts and must build without a visible stop
const GEO=new Map(),keep=(k,f)=>{let g=GEO.get(k);if(!g)GEO.set(k,g=f());return g}; // equal shapes are made once
const UNIT=new T.BoxGeometry(1,1,1),MX=new T.Matrix4(),EU=new T.Euler();
class Quick extends Kit{
  put(m,g,sx,sy,sz){let l=this.b.get(m);if(!l)this.b.set(m,l={n:0,p:new Float32Array(18e3),q:new Float32Array(18e3),u:new Float32Array(12e3)});const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?.array,I=g.index?.array,c=I?I.length:P.length/3,e=MX.elements;
    while((l.n+c)*3>l.p.length)for(const k of'pqu'){const a=new Float32Array(l[k].length*2);a.set(l[k]);l[k]=a}
    let i=l.n*3,j=l.n*2;for(let v=0;v<c;v++,i+=3,j+=2){const w=I?I[v]:v,t=w*3,x=P[t]*sx,y=P[t+1]*sy,z=P[t+2]*sz,a=N[t],b=N[t+1],d=N[t+2];l.p[i]=e[0]*x+e[4]*y+e[8]*z+e[12];l.p[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];l.p[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14];l.q[i]=e[0]*a+e[4]*b+e[8]*d;l.q[i+1]=e[1]*a+e[5]*b+e[9]*d;l.q[i+2]=e[2]*a+e[6]*b+e[10]*d;if(U){l.u[j]=U[w*2];l.u[j+1]=U[w*2+1]}}l.n+=c;return this}
  add(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){if(!g.attributes.normal)g.computeVertexNormals();MX.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(this.X);return this.put(m,g,1,1,1)}
  box(m,x,y,z,w,h,d,ry=0){MX.makeRotationY(ry).setPosition(x,y+h/2,z).premultiply(this.X);return this.put(m,UNIT,w,h,d)}
  cyl(m,x,y,z,r,h,r2=r,n=16){return this.add(m,keep(['c',r,h,r2,n]+'',()=>new T.CylinderGeometry(r2,r,h,n)),x,y+h/2,z)}
  // one leaf or other small shape, any size
  bit(m,g,x,y,z,ry,rx,rz,s=1){MX.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(this.X);return this.put(m,g,s,s,s)}
  tris(){let n=0;for(const l of this.b.values())n+=l.n/3;return n}
  done(shadow=true){const o=new T.Group();GEO.clear();for(const[m,l]of this.b){const g=new T.BufferGeometry();for(const[k,a,n]of[['position',l.p,3],['normal',l.q,3],['uv',l.u,2]])g.setAttribute(k,new T.BufferAttribute(a.slice(0,l.n*n),n));const q=new T.Mesh(g,m);q.castShadow=shadow;q.receiveShadow=true;o.add(q)}return o}}
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),piers=RUNS.flatMap(([a,n,b])=>range(n+1,i=>a+i*b));
const walkCols=[[-46.2,-7.2,12],[5.7,42.1,11]].flatMap(([a,b,n])=>range(n+1,i=>a+(b-a)*i/n));
export const info={id:'station',name:'Ipoh Railway Station',cat:'station',x:27.7,z:-6.9,ry:1.112,hide:41,clear:38,label:29,enter:[C,-3.5],
  solid:[[23,-10.8,41,9.6],[-25.8,-10.8,43.6,9.6],[48.7,-10,10.6,11.2],[-52.4,-10,9.6,11.2],[57,-7.8,6.2,15.6],[-60.2,-7.8,6.2,15.6],[0,-34.4,120,8.8],[0,-53,120,9],[-60,7.6,5.8,5.6],...piers.map((x,i)=>[x,F-.1,2.5,1.5]),
    ...walkCols.map(x=>[x,W,1.1,1.1]),...[-1,1].flatMap(s=>[[C+s*4.2,14.9,3.3,1.7],[C+s*5.4,12.6,1,3],[C+s*5.4,6.8,1,2.6]]),...PAV.flatMap(([x,w,z])=>[-1,1].map(s=>[x+s*(w/2-1.35),z-.6,2.7,1.5])),
    ...LOG.map(l=>[l[0]-l[2]*.3,F-.4,2,2]),[C,33.2,17,3.2,0,1.2],[C,32.4,8.6,.5],...[-1,1].flatMap(s=>[...[5.62,8.72].flatMap(e=>[[C+s*e,36.6,.26,3.7,0,1.25],[C+s*e,38.5,.6,.6,0,1.35]]),...[-4,0,4].map(z=>[C+s*(z?9.3:10.3),46.6+z,z?1.9:.9,z?3.6:4.6,0,1.2])])],
  // what you can walk up on: the four steps, the landing before the letters and the two ramps. Height above the origin of the station, or nothing; g(x,z) is the ground there
  deck(x,z,g){const u=Math.abs(x-C),a=38.4-z;if(u>8.6||a<-.3||z<34.7)return;const y0=g(C,38.4)+.02;if(u<5.5)return a<0?undefined:y0+(1-y0)/4*Math.min(4,Math.floor(a/.46)+1);if(u>5.75)return y0+(1-y0)*Math.min(1,(a+.3)/3.9)}};
const lathe=(k,m,x,y,z,p,n)=>k.add(m,keep('l'+n+p,()=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n)),x,y,z);
// white plaster, floodlit from the ground, the first floor and the parapet at night and lamp-lit inside; joints=1 draws the stone joints of the real walls
// deep shade of the arcades and verandahs, which the small occlusion of the camera cannot see: 1 at the front, about .4 at the back wall
const DIM=['st',({x,y,z})=>{const end=step(43.6,x).max(step(x,-47.7)),d=mix(float(F-.9),float(W-.35),end).sub(z).div(5).clamp(0,1).pow(.6),low=step(y,L1+.05),hi=step(FL-.1,y).mul(step(y,L3+.1)),porch=step(abs(x.sub(C)),HALF-.85).mul(step(F,z)).mul(step(z,ZP-.85)).mul(low);return d.mul(low.mul(.62).add(hi.mul(.5))).max(porch.mul(.4)).mul(step(BACK+.05,z)).oneMinus()}];
const lit=(hex,age,joints,dirty)=>{const m=lime(hex,{age,ledges:dirty?[FL,L1+.6,L3+.4,TOP+1.2]:[FL-.1,L3+.85,5.45],course:joints?.48:0,block:joints?1.25:0,from:PL,foot:joints?0:1.2,dim:DIM});if(m.userData.lit)return m;m.userData.lit=1;const{x,y,z}=positionLocal,up=float(1).sub(normalLocal.y.max(0));
  const out=smoothstep(9.5,-.5,y).pow(1.4).mul(.6).add(smoothstep(15.5,FL,y).pow(1.4).mul(step(FL,y)).mul(.5)).add(smoothstep(30,TOP,y).mul(step(TOP,y)).mul(.42)).mul(smoothstep(-6.4,-5,z)),
  inn=smoothstep(4.95,4.5,z).mul(smoothstep(-16.2,-15.9,z)).mul(step(y,L3)).mul(smoothstep(-.3,5,y.mod(FL)).mul(.7).add(.3)).mul(x.sub(5.1).mul(1.95).cos().mul(-.25).add(.75)).mul(.75);m.emissiveNode=m.colorNode.mul(vec3(1,.68,.38)).mul(out.max(inn)).mul(up).mul(night);return m};
// the domes stand in the same floodlight, strongest low down on their sides
const domed=()=>{const m=lime(0xf0e8d3,{age:.16,ledges:[27.6,20.4]});if(!m.userData.lit){m.userData.lit=1;m.emissiveNode=m.colorNode.mul(vec3(1,.72,.44)).mul(normalLocal.y.clamp(-.2,1).oneMinus().mul(.3).add(.07)).mul(night)}return m};
const M=()=>({w:lit(0xf6f4ee,.3,1),t:lit(0xf8f6f0,.3),o:domed(),h:lit(0xc9c4b6,.8,0,1),u:lit(0xb7b1a2,.95,0,1),v:mat.flat(0xb4b2a9,.95),k:mat.stone(0xc2c6c5),n:mat.stone(0x66777d),g:pane({hex:0x28343a,base:.45,storey:4.2,glow:.8}),j:mat.flat(0xeae5d3,.6),r:mat.tile(0xb9553a),q:mat.stone(0xb3aca0),s:mat.wood(0x6d4c32),
  f:mat.stone(0x9b9a92),m:mat.flat(0x9aa2a3,.6,.15),d:mat.flat(0x474c50,.6,.3),l:mat.lamp(0xffe9c4),y:mat.flat(0xf0bd2c,.55),b:mat.flat(0x1f4f8f,.55),e:mat.flat(0xb3201c,.5),c:mat.flat(0x2a8a62,.35)});
// half ring (arch moulding) facing +z; a0..a1 in radians
const ring=(k,m,x,y,z,r,w,d,a0=0,a1=PI,n=12)=>k.add(m,keep(['r',r,w,d,a0,a1,n]+'',()=>{const s=new T.Shape();s.absarc(0,0,r+w,a0,a1,false);s.absarc(0,0,r,a1,a0,true);s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n})}),x,y,z);
const BAL=[[.09,0],[.05,.13],[.1,.32],[.05,.6],[.09,.7]];
// balustrade facing +z from xa to xb
const rail=(k,m,xa,xb,y,z,h=.95,gap=.3)=>{const L=xb-xa,x=(xa+xb)/2,n=Math.max(1,Math.round(L/gap));k.box(m.t,x,y,z,L,.12,.3).box(m.t,x,y+h-.13,z,L,.13,.34);const g=keep('b'+h,()=>new T.LatheGeometry(BAL.map(p=>new T.Vector2(p[0],p[1]/.7*(h-.25))),5));for(let i=0;i<n;i++)k.add(m.t,g,xa+(i+.5)*L/n,y+.12,z)};
const col=(k,m,x,y,z,h,r)=>{k.cyl(m.t,x,y+.3,z,r,h-.75,r*.85,14);k.box(m.t,x,y,z,r*2.7,.16,r*2.7);k.cyl(m.t,x,y+.16,z,r*1.25,.14,r*1.1,14);k.cyl(m.t,x,y+h-.5,z,r*.86,.3,r*1.3,14);k.box(m.t,x,y+h-.2,z,r*2.8,.2,r*2.8)};
// mouldings: first band, main cornice; break-forward piece over a pair of columns
const BAND=[[.05,0],[.08,.34],[.13,.38],[.13,.68],[.3,.8],[.37,.94],[.34,1.04],[.12,1.2]],CORN=[[.06,0],[.1,.4],[.16,.44],[.16,.72],[.48,.9],[.62,1.06],[.66,1.28],[.2,1.4]];
const run=(k,m,xa,xb,y,z,P,dent=1)=>{const L=xb-xa,x=(xa+xb)/2;k.mould(m.t,x,y,z,L,P);if(dent)for(let i=0,big=P===CORN,n=Math.max(1,Math.round(L/(big?.5:.36)));i<n;i++)k.box(m.t,xa+(i+.5)*L/n,y+(big?.7:.6),z+.16,big?.2:.15,big?.2:.15,big?.36:.16)};
const brk=(k,m,x,y,z,w,d,P)=>{const h=P[P.length-1][1];k.box(m.t,x,y,z+d/2,w,h,d);run(k,m,x-w/2-.05,x+w/2+.05,y,z+d,P);for(const s of[-1,1])k.mould(m.t,x+s*w/2,y,z+d/2,d+.1,P,s*PI/2)};
const parapet=(k,m,xa,xb,z,posts)=>{k.box(m.u,(xa+xb)/2,TOP,z-.12,xb-xa,.14,.5);const X=[xa,...posts,xb].filter((x,i,a)=>!i||x-a[i-1]>.6);for(const x of posts)k.box(m.h,x,TOP,z-.05,1.35,1.3,.72).box(m.h,x,TOP+1.3,z-.05,1.6,.16,.95);for(let i=1;i<X.length;i++){const a=X[i-1]+(posts.includes(X[i-1])?.68:0),b=X[i]-(posts.includes(X[i])?.68:0);if(b-a>.4)rail(k,{t:m.u},a,b,TOP+.1,z-.05,1.05,.3)}};
const vous=(k,m,x,y,z,r,n=11,len=.95)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*PI,key=i==n>>1,odd=i%2,h=len+(key?.3:odd?.1:-.12),r0=odd||key?r-.1:r+.02,mid=r0+h/2;k.add(m.t,new T.BoxGeometry((r0+h*.55)*PI/n*.965,h,odd||key?.34:.2),x+Math.cos(a)*mid,y+Math.sin(a)*mid,z+(odd?-.09:-.07)+(key?.1:0),0,0,a-PI/2)}
  for(let i=1;i<n;i++){const a=i/n*PI,L=len*(1.5+.9*Math.abs(Math.sin(2*a)));k.add(m.v,new T.BoxGeometry(.028,L,.02),x+Math.cos(a)*(r+L/2+.5),y+Math.sin(a)*(r+L/2+.5),z-.004,0,0,a-PI/2)}
  for(const s of[-1,1])for(let j=0;y-j*.96>PL+.6;j++)k.box(m.t,x+s*(r+(j%2?.42:.3)),y-.5-j*.96,z-.06,j%2?.86:.8,.92,j%2?.2:.36)};
// two round columns on a rock-faced plinth
const plinth=(k,m,x,z,w,d,h=PL)=>{k.box(m.k,x,-.8,z,w,h+.68,d).box(m.t,x,h-.12,z,w+.08,.12,d+.08);for(let r=0;r<3;r++)for(let i=0,n=Math.max(1,Math.round(w/.62));i<n;i++)k.box(m.k,x-w/2+(i+.5+(r%2?.0:0))*w/n,.05+r*.4,z+.02,w/n-.05,.35,d+.07)};
const pair=(k,m,x,z,two=1)=>{const w=two?1.62:.9,X=two?[-.4,.4]:[0];plinth(k,m,x,z+.28,w,.95);for(const d of X){col(k,m,x+d,PL,z+.38,L1-PL,.26);k.box(m.t,x+d,FL,z+.4,.66,.32,.62);col(k,m,x+d,FL+.32,z+.4,L3-FL-.32,.23)}brk(k,m,x,L1,z-.02,w,.72,BAND);brk(k,m,x,L3,z-.02,w,.72,CORN)};
// glazed sash or door: thick white bars; face at z, set back .18
const sash=(k,m,x,y,z,w,h,nx,ny,tr=0)=>{k.box(m.g,x,y,z-.26,w,h,.04);for(let i=0;i<=nx;i++)k.box(m.j,x-w/2+i*w/nx,y,z-.2,i%nx&&(nx<4||i%2)?.06:.1,h,.08);for(let i=0;i<=ny;i++)k.box(m.j,x,y+i*h/ny-(i?.05:0),z-.2,w,i%ny?.06:.1,.08);if(tr)k.box(m.j,x,y+tr,z-.19,w,.1,.11)};
const hood=(k,m,x,y,z,w,round)=>{k.box(m.t,x,y,z+.1,w+.5,.12,.32);if(round)ring(k,m.t,x,y-w*.55,z,w*.9,.14,.34,PI*.24,PI*.76,8);else{const a=.42,L=(w/2+.32)/Math.cos(a);for(const s of[-1,1])k.add(m.t,new T.BoxGeometry(L,.13,.36),x+s*(w/4+.14),y+.1+Math.sin(a)*L/2,z+.13,0,0,-s*a);k.gable(m.t,x,y+.1,z+.03,w+.4,(w/2+.2)*Math.tan(a),.1)}for(const s of[-1,1])k.box(m.t,x+s*(w/2+.12),y-.36,z+.08,.16,.38,.2)};
const globe=(k,m,x,y,z,drop=.9)=>{k.cyl(m.d,x,y,z,.012,drop,.012,4);k.add(m.l,keep('gl',()=>new T.IcosahedronGeometry(.19,1)),x,y-.17,z)};
// flat-sided prism with n faces, one face to the front
const prism=(k,m,x,y,z,r,h,r2=r,n=8)=>k.add(m,keep(['p',r,h,r2,n]+'',()=>{const g=new T.CylinderGeometry(r2/Math.cos(PI/n),r/Math.cos(PI/n),h,n).rotateY(PI/n).toNonIndexed();g.computeVertexNormals();return g}),x,y+h/2,z);
// window in three lights between small columns, with a blind arch above: porch and pavilions
function venetian(k,m,z,s=1){k.box(m.t,0,8.62,z+.06,5.9*s,.62,.2);for(const e of[-1,1])for(const q of[1.95,2.75]){const x=e*q*s;k.box(m.t,x,8.55,z+.16,.52*s,.75,.34);col(k,m,x,9.3,z+.2,2.55,.17);k.box(m.t,x,11.85,z+.14,.5*s,.42,.36);for(let i=0;i<4;i++)k.box(m.t,x,8.5-i*.2,z+.06,.36,.2,.44-i*.1)}
  sash(k,m,0,9.3,z+.12,3.1*s,2.5,8,5);for(const e of[-1,1])sash(k,m,e*2.35*s,9.3,z+.12,.5*s,2.5,2,5);k.box(m.t,0,11.85,z+.06,3.5*s,.3,.2).box(m.t,0,12.2,z+.1,6.1*s,.14,.42);ring(k,m.t,0,11.75,z-.02,2*s,.34,.2,PI*.14,PI*.86,16);k.box(m.t,0,9.16,z+.14,3.5*s,.15,.4)}
// one picture sheet for all lettering, posters, clock face and flags: name -> [x,y,w,h] in pixels
const W1='#1c3a5e',SIGNS=[['hotel','MAJESTIC STATION HOTEL IPOH','#f6f3ea','#23364a',1000,72],['plat','PLATFORM  1 · 2 · 3',W1,'#fff',560,76],['tix','TIKET · TICKETS',W1,'#fff',440,60],['kaunter','KAUNTER TIKET · TICKET COUNTER',W1,'#fff',1000,76],['ipoh','IPOH',W1,'#fff',360,76],['teksi','TEKSI · TAXI','#f2c230','#1b1b1b',300,96]];
const UVS={};{let x=4,y=4,h=0;for(const q of SIGNS){if(x+q[4]>1020){x=4;y+=h+4;h=0}UVS[q[0]]=[x,y,q[4],q[5]];x+=q[4]+4;h=Math.max(h,q[5])}y+=h+4;for(let i=0;i<4;i++)UVS[$c(["po",0],i)]=[4+i*200,y,192,264];UVS.pk=[812,y,200,100];UVS.clock=[4,y+270,256,256];UVS.my=[270,y+270,420,210]}
const sheet=()=>mat.picture('st_sheet',1024,1024,c=>{const on=(k,f)=>{const[x,y,w,h]=UVS[k];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore()};
  for(const[k,t,bg,ink]of SIGNS)on(k,(a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=ink;let s=b*.72;do c.font=k=='hotel'? $t`700 ${s}px Georgia,serif`: $t`700 ${s}px Arial,sans-serif`;while(c.measureText(t).width>a*.94&&--s>10);c.textAlign='center';c.textBaseline='middle';c.fillText(t,a/2,b*.54)});
  for(let i=0;i<4;i++)on($c(["po",0],i),(a,b)=>{const q=[['#e9d9b0','#1f5a56','#c2562c'],['#d7e4e6','#23415f','#d9a93a'],['#f0e6d2','#6b2f24','#3f6b3a'],['#f4efe2','#23364a','#a33a2a']][i];c.fillStyle=q[0];c.fillRect(0,0,a,b);if(i==3){c.fillStyle=q[1];c.fillRect(0,0,a,34);c.fillStyle='#fff';c.font='700 14px Arial';c.fillText('JADUAL · TIMETABLE',14,23);for(let r=0;r<11;r++){c.fillStyle=r%2?'#e2dccb':'#f8f4ea';c.fillRect(6,40+r*20,a-12,19);c.fillStyle='#333';c.fillRect(12,46+r*20,50+r*17%40,6);c.fillRect(110,46+r*20,24,6);c.fillRect(150,46+r*20,24,6)}}
    else{c.fillStyle=q[2];c.beginPath();c.arc(a*.68,70,34,0,7);c.fill();c.fillStyle=q[1];c.beginPath();c.moveTo(0,190);for(let j=1;j<=8;j++)c.quadraticCurveTo(j*24-12,90+(j*53)%60,j*24,150+(j*37)%40);c.lineTo(a,b);c.lineTo(0,b);c.fill();c.fillStyle=q[0];c.font='700 40px Georgia';c.textAlign='center';c.fillText(['IPOH','PERAK','KINTA'][i],a/2,238)}});
  on('clock',a=>{c.fillStyle='#fbf7ea';c.fillRect(0,0,a,a);c.translate(128,128);c.fillStyle='#1d1f22';for(let i=0;i<60;i++){c.fillRect(i%5?-1:-4,-118,i%5?2:8,i%5?8:22);c.rotate(PI/30)}c.rotate(.9);c.fillRect(-5,-68,10,82);c.rotate(2.6);c.fillRect(-3,-102,6,120)});
  on('pk',(w,h)=>['#ffffff','#f7c600','#111111'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*h/3,w,h/3+1)}));
  on('my',w=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#cc1022';c.fillRect(0,i*15,w,15)}c.fillStyle='#10216b';c.fillRect(0,0,210,120);c.fillStyle='#ffcc00';c.beginPath();c.arc(82,60,46,0,7);c.fill();c.fillStyle='#10216b';c.beginPath();c.arc(97,60,39,0,7);c.fill();c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const r=i%2?17:38,t=i*PI/14;c.lineTo(132+Math.sin(t)*r,60-Math.cos(t)*r)}c.fill()})});
// put a piece of the sheet on a flat shape with 0..1 uv
const art=(k,key,g,x,y,z)=>{const[a,b,w,h]=UVS[key],u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(a+1+u.getX(i)*(w-2))/1024,1-(b+1+(1-u.getY(i))*(h-2))/1024);return k.add(sheet(),g,x,y,z)};
const sign=(k,key,x,y,z,w,h)=>art(k,key,new T.PlaneGeometry(w,h),x,y,z);


function arcade(k,m,[a,n,b]){const L=n*b,x=a+L/2,r=1.98,sp=3.6,H=range(n,i=>-L/2+(i+.5)*b),posts=range(n-1,i=>a+(i+1)*b);
  k.wall(m.w,x,0,F,L,L1,H.map(x=>({x,y:0,w:2*r,h:sp+r,arch:1})),.85);k.wall(m.w,x,FL-.05,F,L,L3-FL+.1,H.map(x=>({x,y:.05,w:3.9,h:3.95})),.7);run(k,m,a,a+L,L1,F,BAND);run(k,m,a,a+L,L3,F,CORN);k.box(m.t,x,L1,F-.45,L,1.2,.9).box(m.t,x,L3,F-.4,L,1.4,.8);
  parapet(k,m,a,a+L,F+.1,posts);for(const p of posts)pair(k,m,p,F);pair(k,m,a+1.12,F);pair(k,m,a+L-1.12,F);
  for(const c of H){const X=x+c;vous(k,m,X,sp,F,r);for(const s of[-1,1]){k.box(m.k,X+s*(r+.42),-.8,F-.4,.86,PL+.8,.96);for(let j=0;j<4;j++)k.box(m.t,X+s*2.3,FL+.2+j*.96,F+.04,.66,.46,.12)}
    k.box(m.t,X,12.3,F-.3,4,.3,.7);rail(k,m,X-1.95,X+1.95,FL,F-.3,1.02,.29);for(const s of[-1,1]){const u=X+s*b/4;if(s>0){sash(k,m,u,FL+.05,2.12,1.7,3.3,4,5,2.35);k.box(m.t,u,FL+3.4,1.85,2.1,.16,.2)}else{sash(k,m,u,FL+.95,2.12,1.7,2.4,4,5);k.box(m.t,u,FL+3.4,1.85,2.1,.16,.2)}}globe(k,m,X,11.9,3.6)}}

// one face of the porch or of a pavilion, pen on the face; w = width, aw, ah = arch
function groups(k,m,w,up=5.2){const h=w/2;for(const s of[-1,1]){const x=s*(h-.38);plinth(k,m,s*(h-.82),.2,1.72,.95);k.box(m.t,x,PL,.12,.8,L1-PL,.62).box(m.t,x,PL,.12,.96,.4,.78).box(m.t,x,L1-.35,.12,.96,.35,.78);col(k,m,s*(h-1.22),PL,.3,L1-PL,.29);
    k.box(m.t,x,FL,.12,.72,up,.58).box(m.t,x,FL,.12,.9,.36,.74).box(m.t,x,FL+up-.32,.12,.88,.32,.72);col(k,m,s*(h-1.18),FL,.3,up,.25);brk(k,m,s*(h-.8),L1,-.06,1.72,.72,BAND)}}

function porch(k,m){const zc=(F+ZP)/2,dz=ZP-F,ET=13.6;
  k.at(C,0,ZP,0,q=>{q.wall(m.w,0,0,0,2*HALF,ET,[{x:0,y:0,w:4.9,h:6.3,arch:1},{x:0,y:9.3,w:3.1,h:2.5},...[-2.35,2.35].map(x=>({x,y:9.3,w:.5,h:2.5}))],.9);vous(q,m,0,3.85,0,2.45,13,1.35);groups(q,m,2*HALF);venetian(q,m,0);
    // gable: wall, raking cornice with brackets, short returns on the column pairs
    q.gable(m.w,0,ET+1.05,-.45,2*HALF+.4,3.35,.9);q.box(m.w,0,ET,-.45,2*HALF,1.06,.9);for(const s of[-1,1]){brk(q,m,s*(HALF-.8),ET,-.06,1.72,.72,CORN.map(p=>[p[0],p[1]*1.02]));const t=Math.atan2(3.75,HALF+1),L=(HALF+1)/Math.cos(t);
      for(const[e,f,g,o]of[[0,.3,1.05,0],[.3,.24,1.45,0],[.54,.12,1.6,0]])q.add(m.t,new T.BoxGeometry(L+e*.4,f,g),s*((HALF+1)/2+Math.sin(t)*(e-.1)),ET+1.32+3.75/2+(e+f/2-.1)*Math.cos(t),g/2-.55,0,0,-s*t);
      for(let i=0;i<14;i++){const u=(i+.6)/14*(HALF+.8);q.add(m.t,new T.BoxGeometry(.2,.26,.55),s*u,ET+5.0-u*Math.tan(t),.72,0,0,-s*t)}
      q.add(m.h,new T.BoxGeometry(L+.2,.12,4.2),s*((HALF+1)/2+.3),ET+1.32+3.75/2+.62,-1.55,0,0,-s*t);q.box(m.h,s*(HALF-.75),TOP+.8,-2.9,1.5,1.7,1.5).box(m.h,s*(HALF-.75),TOP+2.5,-2.9,1.75,.2,1.75)}});
  for(const s of[-1,1])k.at(C+s*HALF,0,zc,s*PI/2,q=>{q.wall(m.w,0,0,0,dz,TOP,[{x:0,y:0,w:4,h:5.75,arch:1},{x:0,y:9.3,w:2.7,h:2.5}],.9);vous(q,m,0,3.75,0,2,11);groups(q,m,dz,L3-FL);run(q,m,-dz/2,dz/2,L1,0,BAND);run(q,m,-dz/2,dz/2,L3,0,CORN);for(const e of[-1,1])brk(q,m,e*(dz/2-.8),L3,-.06,1.72,.72,CORN);
      sash(q,m,0,9.3,.08,2.7,2.5,6,5);for(const e of[-1.75,1.75]){q.box(m.t,e,8.55,.12,.5,.75,.3);col(q,m,e,9.3,.16,2.55,.17)}q.box(m.t,0,11.85,.08,4.2,.42,.34).box(m.t,0,9.16,.12,3,.15,.36);parapet(q,m,-dz/2+1,dz/2-.6,0,[-dz/2+1.4,dz/2-3.2])});
  k.wall(m.w,C,0,F,2*HALF,L1,[{x:0,y:0,w:4.9,h:6.3,arch:1}],.8);vous(k,m,C,3.85,F,2.45,13,1.1);k.box(m.w,C,FL,F-.3,2*HALF,TOP-FL,.6);k.box(m.t,C,L1,zc,2*HALF-.4,1.1,dz-.6).box(m.h,C,TOP,zc,2*HALF-.3,.5,dz-.4);
  for(const x of[-2.9,0,2.9])k.box(m.t,C+x,L1-.4,zc,.4,.4,dz-1);for(const z of[-3,0,3])k.box(m.t,C,L1-.4,zc+z,2*HALF-1.4,.4,.4);globe(k,m,C,5.8,zc,1.2);
  // octagon with a coved, bracketed cornice, then the dome
  const Z=9.5,Y=14.7;prism(k,m.w,C,Y,Z,5.1,5.8);prism(k,m.t,C,Y+5.1,Z,5.17,.28,5.35);prism(k,m.t,C,Y+5.38,Z,5.12,1.2,6.05);prism(k,m.t,C,Y+6.58,Z,6.4,.34);prism(k,m.h,C,Y+6.92,Z,6.43,.14,6.25);
  for(let f=0;f<8;f++)k.at(C,0,Z,f*PI/4,q=>{for(let i=0;i<6;i++)for(let j=0;j<3;j++)q.box(m.t,(i-2.5)*(.76+j*.045),Y+5.42+j*.38,5.22+j*.31,.17,.4,.42)});
  lathe(k,m.o,C,Y+7.1,Z,[[4.85,-.1],[4.85,.45],[4.62,.6],[4.5,.8]],48);lathe(k,m.o,C,Y+7.9,Z,range(19,i=>{const a=i/18*PI/2;return[Math.max(.01,4.5*Math.cos(a)),5*Math.sin(a)]}),56);k.cyl(m.d,C,Y+12.85,Z,.03,.7,.015,6)}

function pavilion(k,m,[x,w,zf]){const d=zf-F,h=w/2,R=5.75,Yc=16.85-R,t0=Math.asin((TOP-Yc)/R);
  k.at(x,0,zf,0,q=>{q.wall(m.w,0,0,0,w,TOP,[{x:0,y:0,w:4.2,h:5.8,arch:1},{x:0,y:9.3,w:2.67,h:2.5},...[-2.02,2.02].map(x=>({x,y:9.3,w:.43,h:2.5}))],.8);vous(q,m,0,3.7,0,2.1,11,1.05);groups(q,m,w,L3-FL);venetian(q,m,0,.86);for(const s of[-1,1])brk(q,m,s*(h-.8),L3,-.06,1.72,.72,CORN);
    // curved gable with a deep bracketed hood
    q.add(m.w,keep('seg',()=>{const s=new T.Shape();s.absarc(0,Yc,R-.1,t0,PI-t0,false);s.closePath();return new T.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:20})}),0,0,-.6);
    for(const[r,e,g,o]of[[-.12,.3,1.1,-.6],[.18,.22,1.75,-.75],[.4,.12,2,-.85]])ring(q,m.t,0,Yc,o,R+r,e,g,t0-.03,PI-t0+.03,20);ring(q,m.h,0,Yc,-3.4,R+.42,.12,3.4,t0,PI-t0,14);for(let i=0;i<17;i++){const a=t0+.05+(PI-2*t0-.1)*i/16;q.add(m.t,new T.BoxGeometry(.2,.26,.55),Math.cos(a)*(R-.02),Yc+Math.sin(a)*(R-.02),.7,0,0,a-PI/2)}
    for(const s of[-1,1])q.box(m.h,s*(h+.02),TOP,-1.5,1.2,1.35,1.4).box(m.h,s*(h+.02),TOP+1.35,-1.5,1.4,.16,1.6)});
  for(const s of[-1,1])k.at(x+s*h,0,F+d/2,s*PI/2,q=>{q.wall(m.w,0,0,0,d,TOP,[{x:s*.35,y:0,w:2.6,h:4.95,arch:1},{x:s*.35,y:9.3,w:2.1,h:2.5}],.7);vous(q,m,s*.35,3.65,0,1.3,9,.8);run(q,m,-d/2,d/2,L1,0,BAND);run(q,m,-d/2,d/2,L3,0,CORN);sash(q,m,s*.35,9.3,.08,2.1,2.5,4,5);q.box(m.t,s*.35,9.14,.1,2.6,.16,.34);q.box(m.t,s*.35,11.85,.08,2.7,.3,.3);
      const e=-s*(d/2-.38);plinth(q,m,e+s*.0,.2,.84,.9);q.box(m.t,e,PL,.1,.76,L1-PL,.5).box(m.t,e,FL,.1,.7,L3-FL,.46);parapet(q,m,-d/2,d/2,0,[])});
  k.wall(m.w,x,0,F,w,L1,[{x:0,y:0,w:4.2,h:5.8,arch:1}],.8);k.box(m.t,x,L1,F+d/2,w-.6,1.1,d-.4).box(m.w,x,FL,F-.3,w,TOP-FL,.6);for(const u of[-2.4,0,2.4])k.box(m.t,x+u,L1-.35,F+d/2,.35,.35,d-.9);globe(k,m,x,5.9,F+d/2,1.1);
  k.box(m.t,x,TOP,F+d/2-1,w-.4,.1,d+1.6);k.hip(m.r,x,TOP+.08,F+.4,w-1.6,d+3.6,2.1,.1)}

const cool=(k,m,x,y,z,ry)=>k.at(x,y,z,ry,q=>q.box(m.j,0,0,.24,.82,.56,.32).box(m.d,-.12,.08,.41,.42,.4,.02).box(m.d,-.3,-.06,.16,.04,.06,.5).box(m.d,.3,-.06,.16,.04,.06,.5));
// slim eight-sided corner turret with an open lantern
function turret(k,m,x,z,y0=0){if(!y0){prism(k,m.k,x,-.8,z,1.06,PL+.8);prism(k,m.w,x,PL,z,.92,TOP-PL)}for(const[y,h]of[[L1,1.2],[L3,1.4]]){prism(k,m.t,x,y,z,.98,h*.6);prism(k,m.t,x,y+h*.6,z,1.02,h*.25,1.32);prism(k,m.t,x,y+h*.85,z,1.34,h*.15)}
  prism(k,m.w,x,TOP,z,.76,1.75);prism(k,m.t,x,TOP+1.75,z,.8,.16,.98);prism(k,m.t,x,TOP+1.91,z,.98,.12);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;k.cyl(m.t,x+Math.sin(a)*.62,TOP+2.03,z+Math.cos(a)*.62,.075,1.05,.065,6)}k.cyl(m.d,x,TOP+2.03,z,.2,1,.2,6);
  prism(k,m.t,x,TOP+3.05,z,.74,.14,.95);prism(k,m.t,x,TOP+3.19,z,.95,.1);lathe(k,m.o,x,TOP+3.29,z,range(8,i=>[Math.max(.01,.72*Math.cos(i/7*PI/2)),.78*Math.sin(i/7*PI/2)]),16);k.cyl(m.d,x,TOP+4.05,z,.015,.35,.01,4)}

// narrow bay beside a pavilion, the turret, and the return wall with its open floors
function corner(k,m,[xa,xb],s){const w=xb-xa,x=(xa+xb)/2-s*.35,X=s>0?xb:xa;k.wall(m.w,(xa+xb)/2,0,F,w,TOP,[{x:-s*.35,y:0,w:1.9,h:4.9,arch:1},{x:-s*.35,y:9.3,w:1.7,h:2.5}],.8);vous(k,m,x,3.95,F,.95,7,.6);run(k,m,xa,xb,L1,F,BAND);run(k,m,xa,xb,L3,F,CORN);sash(k,m,x,9.3,F+.08,1.7,2.5,4,5);k.box(m.t,x,9.14,F+.1,2.2,.16,.34).box(m.t,x,11.85,F+.08,2.3,.3,.3);parapet(k,m,xa,xb,F,[]);
  turret(k,m,X-s*.1,F-.35);turret(k,m,X+s*.15,W-.1);
  k.at(X,0,0,s*PI/2,q=>{const a=-s*(F-1.3),b=-s*(W+.9),lo=Math.min(a,b),hi=Math.max(a,b),c=(a+b)/2,L=hi-lo;q.box(m.t,c,4.9,-.3,L+1.4,.55,.55);rail(q,m,lo,hi,5.45,-.25,.95,.28);q.box(m.w,c,L1,-.3,L+1.6,1.2,.6);run(q,m,lo-.6,hi+.6,L1,0,BAND);rail(q,m,lo,hi,FL,-.25,1.02,.28);q.box(m.w,c,L3-.35,-.3,L+1.6,TOP-L3+.35,.6);run(q,m,lo-.6,hi+.6,L3,0,CORN);parapet(q,m,lo-.3,hi+.3,0,[]);
    for(const u of[lo+.16,hi-.16]){col(q,m,u,.3,-.3,4.62,.24);col(q,m,u,FL,-.3,L3-FL-.35,.2);q.box(m.t,u,5.45,-.3,.34,L1-5.45,.4)}})}

// three open floors between the turret and the tower
function loggia(k,m,[p,q0,s]){const xa=Math.min(p,q0),xb=Math.max(p,q0),L=xb-xa,x=(xa+xb)/2,n=4,b=L/n,H=range(n,i=>-L/2+(i+.5)*b),zi=-4.4;
  k.wall(m.w,x,5.4,W,L,L1-5.3,H.map(u=>({x:u,y:.04,w:b-.75,h:1.62})),.4);k.box(m.t,x,4.9,W-.2,L,.5,.55);k.box(m.w,x,L1,W-.25,L,1.2,.5);run(k,m,xa,xb,L1,W,BAND);k.box(m.w,x,L3-.35,W-.25,L,TOP-L3+.35,.5);run(k,m,xa,xb,L3,W,CORN);parapet(k,m,xa,xb,W+.1,range(n-1,i=>xa+(i+1)*b));
  for(let i=0;i<=n;i++){const u=Math.max(xa+.25,Math.min(xb-.25,xa+i*b));col(k,m,u,.45,W-.2,4.45,.23);k.box(m.n,u,-.6,W-.2,.75,1.05,.75);if(s<0&&i&&i<n){k.cyl(m.b,u,2,W-.2,.235,.6,.232,14).cyl(m.y,u,2.75,W-.2,.232,.6,.228,14)}k.box(m.t,u,5.4,W+.04,.42,1.8,.12);col(k,m,u,FL,W-.25,L3-FL-.35,.19)}
  for(const c of H){const u=x+c;rail(k,m,u-b/2+.38,u+b/2-.38,5.42,W-.2,.88,.27);ring(k,m.t,u,4.9,W-.02,b/2-.02,.16,.1,PI*.3,PI*.7,8);rail(k,m,u-b/2+.2,u+b/2-.2,FL,W-.25,1,.28);sash(k,m,u,.45,zi+.3,1.5,3,4,6,2);hood(k,m,u,3.65,zi,1.6);sash(k,m,u,FL+.6,zi+.3,1.5,2.7,4,5);k.box(m.t,u,FL+3.4,zi+.06,1.9,.16,.2);sash(k,m,u,5.5,zi+.3,1.3,1.5,4,2);if(c>-b)globe(k,m,u+b/2,L3-1.4,W-1.6)}
  k.box(m.w,x,-.9,(zi+BACK)/2,L,TOP+.9,zi-BACK).box(m.k,x,-.9,zi+.02,L,1.35,.12);k.box(m.n,x,-.9,(W+zi)/2,L,1.05,W-zi+.6);for(const y of[4.95,L1+.1,L3])k.box(m.t,x,y,(W+zi)/2,L,.3,W-zi);for(let i=1;i<n;i++)for(const y of[4.7,L3-.3])k.box(m.t,xa+i*b,y,(W+zi)/2,.3,.35,W-zi)
  // back windows
  k.at(x,0,BACK,PI,q=>{for(const u of[-L/3,0,L/3])for(const y of[1.2,5.4,9.4]){sash(q,m,u,y,.3,1.3,y<5?2.2:2,4,4);q.box(m.t,u,y-.15,.1,1.7,.14,.3)}run(q,m,-L/2,L/2,L1,0,BAND,0);run(q,m,-L/2,L/2,L3,0,CORN,0)})}

function tower(k,m,x){const w=5.9,z=-3.2,E=15.5,s=x>0?1:-1;k.box(m.k,x,-.9,z,w+.24,1.7,w+.24).box(m.t,x,.8,z,w+.3,.16,w+.3).box(m.w,x,.8,z,w,E-.7,w);
  for(let f=0;f<4;f++)k.at(x,0,z,f*PI/2,q=>{for(const e of[-1,1])for(let j=0;j<15;j++)q.box(m.t,e*(w/2-.52+(j%2?.0:.08)),1.05+j*.96,w/2+.03,1.05-(j%2?0:.16),.84,.14);if(f==2)return;
    if(f!=(s>0?3:1)){sash(q,m,0,1.7,w/2+.3,1.15,2.1,4,5);hood(q,m,0,4,w/2,1.25);q.box(m.t,0,1.55,w/2+.08,1.6,.15,.3);sash(q,m,0,6.2,w/2+.3,1,1.05,4,3);q.box(m.t,0,6.05,w/2+.06,1.4,.14,.24).box(m.t,0,7.3,w/2+.05,1.3,.12,.18)}
    sash(q,m,0,9.7,w/2+.3,1.1,2.1,4,5);hood(q,m,0,12,w/2,1.2,1);q.box(m.t,0,9.52,w/2+.1,1.7,.18,.34);for(const y of[8.4,14.9])q.box(m.t,0,y,w/2+.03,w+.16,.14,.14);q.box(m.t,0,14.5,w/2+.02,.5,.2,.1)});
  // wide bracketed cornice, low dome, rod
  const flat=(y,a,h,c=a,mm=m.t)=>prism(k,mm,x,y,z,a,h,c,4);flat(E,3.05,.25);flat(E+.25,3.05,.75,3.75);flat(E+1,4.0,.34);flat(E+1.34,4.02,.12,3.85,m.h);for(let f=0;f<4;f++)k.at(x,0,z,f*PI/2,q=>{for(let i=0;i<10;i++)q.box(m.t,(i-4.5)*.68,E+.42,3.35,.17,.6,.75)});
  lathe(k,m.o,x,E+1.42,z,[[2.7,0],[2.7,.3],[2.5,.38]],32);lathe(k,m.o,x,E+1.78,z,range(13,i=>[Math.max(.01,2.5*Math.cos(i/12*PI/2)),2.6*Math.sin(i/12*PI/2)]),36);k.cyl(m.d,x,E+4.35,z,.025,2.1,.015,5);
  k.box(m.w,x,-.9,(z-w/2+BACK)/2,w-.3,9.3,z-w/2-BACK);k.hip(m.r,x,8.4,(z-w/2+BACK)/2,w-.3,z-w/2-BACK,1.6,.35);k.at(x+s*(w/2-.15),0,-10.8,s*PI/2,q=>{for(const u of[-2.6,0,2.6]){sash(q,m,u,1.3,.3,1.3,2.2,4,5);sash(q,m,u,5.4,.3,1.3,1.8,4,4);q.box(m.t,u,1.14,.08,1.7,.15,.28).box(m.t,u,5.24,.08,1.7,.15,.28)}q.box(m.t,0,4.6,.05,9,.2,.16).box(m.k,0,-.8,.03,9.3,1.5,.1)});for(const z of[-9.4,-12.1])cool(k,m,x+s*(w/2-.15),4,z,s*PI/2)}

// covered drive and walk: plinthed columns, a low upper wall with small windows, panelled doors under small pediments
const BAYS=[[-46,-7.4,12],[5.2,41.8,11]].flatMap(([a,b,n])=>range(n,i=>a+(b-a)*(i+.5)/n));
function walk(k,m){for(const[xa,xb]of[[-47.6,-6.6],[5.1,43.5]]){const x=(xa+xb)/2,L=xb-xa;k.box(m.t,x,4.9,W,L,.6,.62);k.mould(m.t,x,5.3,W+.31,L,[[.05,0],[.2,.14],[.08,.24]]);k.wall(m.w,x,5.5,W+.22,L,L1-5.5,BAYS.filter(u=>u>xa&&u<xb).map(u=>({x:u-x,y:.45,w:1,h:.85})),.42)}
  for(const u of BAYS){sash(k,m,u,5.95,W+.16,1,.85,4,2);k.box(m.t,u,5.8,W+.3,1.4,.13,.24);globe(k,m,u,4,-3.6,.85)}
  for(const u of walkCols){k.box(m.n,u,-.4,W,1.15,PL+.4,1.15).box(m.t,u,PL,W,1.2,.12,1.2);for(let r=0;r<3;r++)k.box(m.n,u,.14+r*.4,W,1.21,.34,1.21);k.box(m.t,u-.28,PL+.12,W,.42,3.5,.5);col(k,m,u+.25,PL+.12,W+.12,3.45,.2);k.box(m.t,u,5.5,W+.3,.36,L1-5.5,.2);
    k.box(m.t,u,L1-.42,2.2,.42,.42,6.4).box(m.t,u,4.95,-3.5,.34,.34,4.8).box(m.t,u,PL,-5.94,.42,4,.14).box(m.n,u,.05,-5.94,.55,PL,.2)}
  for(let i=0;i<22;i++){const u=-46.5+i*4.2;if(Math.abs(u-C)>5)k.box(m.d,u,5.18,-3.5,.1,.1,4.7)}}
function rooms(k,m){for(const[xa,xb]of[[-47.6,-4],[2.5,43.5]]){const B=BAYS.filter(x=>x>xa&&x<xb),mid=(xa+xb)/2;
    k.wall(m.w,mid,0,-6,xb-xa,5.35,B.map((x,i)=>i%2?{x:x-mid,y:PL,w:1.8,h:2.45}:{x:x-mid,y:.1,w:1.8,h:3.7}),.35);k.box(m.n,mid,.08,-5.99,xb-xa,.01,.02);run(k,m,xa,xb,4.72,-6,[[.04,0],[.1,.12],[.2,.28],[.05,.34]],0);
    for(let i=0;i<B.length;i++){const x=B[i];hood(k,m,x,3.98,-6,1.95);for(const s of[-1,1]){k.box(m.t,x+s*1,i%2?PL:.1,-5.95,.18,i%2?2.5:3.75,.1);const u=x+s*1.42;k.box(m.n,u,.08,-5.96,.66,PL-.1,.1)}
      if(i%2){k.box(m.n,x,.08,-5.96,2.2,PL-.1,.1);sash(k,m,x,PL,-6,1.8,2.45,5,5,1.6);k.box(m.t,x,PL-.06,-5.9,2.3,.14,.24)}
      else{sash(k,m,x,2.45,-6,1.8,1.35,6,3);k.box(m.j,x,2.36,-6.16,1.8,.12,.14);for(const s of[-1,1]){const open=i%6==2;k.at(x+s*.88,.1,-6.2,open?s*1.2:0,q=>{const c=-s*.43;q.box(m.j,c,0,0,.84,2.26,.05).box(m.j,c,.16,.03,.6,.72,.03).box(m.g,c,1.05,.012,.56,1.05,.05);for(const e of[-.14,.14])q.box(m.j,c+e,1.05,.03,.04,1.05,.03);q.box(m.j,c,1.55,.03,.56,.04,.03).cyl(m.d,c-s*.35,1,.05,.025,.14,.025,6)})}
        k.box(m.s,x,.1,-7.75,1.7,1.05,.5).box(m.f,x,1.15,-7.72,1.85,.05,.62);k.box(m.s,x,1.7,-8.33,2.4,1.7,.1);for(let j=0;j<8;j++)k.box(j%3?m.e:m.b,x-.95+j*.27,1.89+j%3*.5,-8.22,.17,.26+.04*(j%2),.14);globe(k,m,x,4.2,-7.2,.7)}
      if(i%4==1)POSTER(i>>1,x+1.64,1.62,-5.96,k,m);if(i%4==3)bench(k,m,x,.09,-5.3)}
    for(let i=1;i<B.length;i++)k.box(m.w,(B[i]+B[i-1])/2,0,-7.4,.2,5.3,2);k.box(m.w,xa+.12,0,-7.2,.24,5.3,2.5).box(m.w,xb-.12,0,-7.2,.24,5.3,2.5).box(m.q,mid,-.5,-7.3,xb-xa,.592,2.3)}
  // red pillar box, notice of the hotel, drinks machine
  k.cyl(m.d,-9.3,.05,-2.7,.3,.16,.3,16).cyl(m.e,-9.3,.2,-2.7,.25,1.15,.25,18).cyl(m.e,-9.3,1.35,-2.7,.31,.1,.31,18).box(m.d,-9.3,1.12,-2.46,.26,.05,.03);lathe(k,m.e,-9.3,1.45,-2.7,[[.3,0],[.22,.1],[.01,.15]],16);k.box(m.t,-9.3,.75,-2.45,.2,.16,.02);
  k.box(m.d,24.4,3.55,W+.62,5.7,.52,.06);sign(k,'hotel',24.4,3.81,W+.66,5.6,.42);k.box(m.m,-19.2,.09,-5.45,1,1.9,.8).box(m.l,-19.2,.9,-5.03,.84,.95,.03).box(m.b,-19.2,.3,-5.03,.84,.5,.03);for(let j=0;j<12;j++)k.cyl(j%3?m.e:m.y,-19.53+j%6*.13,1.02+(j>5?.4:0),-5,.035,.2,.035,6);
  for(const x of[-13,8,33])k.pot(x,.09,-4.9,1.4,0x7a3f33)}
const POSTER=(i,x,y,z,k,m)=>{k.box(m.s,x,y,z,.98,1.34,.05);art(k,$c(["po",0],i%4),new T.PlaneGeometry(.86,1.2),x,y+.67,z+.03)};
function bench(k,m,x,y,z,w=2.1){for(let i=0;i<4;i++)k.box(m.s,x,y+.43,z-.2+i*.13,w,.035,.1);for(let i=0;i<3;i++)k.box(m.s,x,y+.58+i*.14,z-.3-i*.025,w,.1,.03);for(const s of[-1,0,1]){k.box(m.d,x+s*(w/2-.15),y,z-.22,.05,.95,.05).box(m.d,x+s*(w/2-.15),y,z+.2,.05,.43,.05).box(m.d,x+s*(w/2-.15),y+.4,z,.05,.04,.46);if(s)k.box(m.d,x+s*(w/2-.15),y+.62,z,.05,.04,.44)}}
const bin=(k,m,x,y,z)=>k.cyl(m.c,x,y,z,.21,.75,.24,12).cyl(m.d,x,y+.75,z,.26,.05,.26,12).cyl(m.d,x,y+.8,z,.24,.12,.1,12);
const clock=(k,m,x,y,z,r,ry)=>k.at(x,y,z,ry,q=>{art(q,'clock',new T.CircleGeometry(r,28),0,0,.05);ring(q,m.d,0,0,-.05,r,.06,.12,0,PI*2-.001,28)});
// ticket hall: white square columns, half-round fanlight to the platform, blue and yellow counter
function hall(k,m){for(const s of[-1,1]){const x=C+s*3.1;k.at(x,0,-10.6,-s*PI/2,q=>{q.box(m.n,0,.08,.16,8.8,.9,.06).mould(m.t,0,4.6,.13,8.8,[[.04,0],[.12,.14],[.24,.3],[.05,.36]]);
      if(s<0){for(const u of[-2.7,0,2.7]){q.box(m.b,u,.1,.3,2.5,1,.5).box(m.t,u,1.1,.36,2.6,.05,.72).box(m.g,u,1.2,.18,2.4,1.4,.04).box(m.l,u,2.5,.3,1.6,.05,.08)}for(const e of[-4.05,-1.35,1.35,4.05])q.box(m.y,e,.1,.3,.26,2.75,.56);q.box(m.y,0,2.75,.26,8.4,.1,.6).box(m.b,0,2.85,.26,8.4,.6,.5);sign(q,'kaunter',0,3.15,.52,5.6,.46)}
      else{for(const u of[-2.6,0,2.6]){q.box(m.b,u,1.2,.16,2,1.6,.06);POSTER(3,u-.45,1.3,.2,q,m);POSTER(u?1:0,u+.5,1.3,.2,q,m)}bench(q,m,-1.6,.09,.62,2.3);bench(q,m,1.6,.09,.62,2.3)}for(const u of[-4.1,4.1])q.box(m.t,u,.08,.2,.45,4.55,.16)})}
  for(const z of[-8.4,-10.6,-12.8]){k.box(m.t,C,4.95,z,6.4,.4,.35);for(const s of[-1,1])k.cyl(m.l,C+s*1.6,5.2,z-1.1,.16,.06,.16,12)}
  for(const s of[-1,1])k.pot(C+s*2.75,.09,-7,1.25,0x7a3f33)}

// great curved roof on round concrete columns with steel trusses; few wide panel joints, so it stays calm from the air
function canopy(k,m,za,zb,y,rise,zp){const w=za-zb,R=(w*w/4+rise*rise)/(2*rise),t=Math.asin(w/2/R),zc=(za+zb)/2,s=new T.Shape(),n=11,at=(z,e=0)=>y+rise-R+Math.sqrt(Math.max(0,(R-e)**2-(z-zc)**2));s.absarc(0,rise-R,R+.16,PI/2-t,PI/2+t,false);s.absarc(0,rise-R,R,PI/2+t,PI/2-t,true);
  k.add(m.m,new T.ExtrudeGeometry(s,{depth:119,bevelEnabled:false,curveSegments:16}).translate(0,0,-59.5),0,y,zc,PI/2);for(const z of[za,zb])k.box(m.d,0,y-.12,z,119,.3,.2);
  for(let i=0;i<n;i++){const x=-55+i*11;k.at(x,0,zc,PI/2,q=>{ring(q,m.m,0,y+rise-R,-.35,R+.15,.1,.7,PI/2-t,PI/2+t,10);for(const e of[.12,.85])ring(q,m.t,0,y+rise-R,-.06,R-e-.1,.12,.12,PI/2-t*(e>.5?.86:1),PI/2+t*(e>.5?.86:1),12);for(let j=0;j<12;j++){const a=PI/2+t*.86*(j-5.5)/6,r=R-.55;q.add(m.t,new T.BoxGeometry(.07,.86,.07),Math.cos(a)*r,y+rise-R+Math.sin(a)*r,0,0,0,a-PI/2+(j%2?.75:-.75))}});
    for(const z of zp){k.cyl(m.k,x,-.8,z,.42,at(z)+.6,.42,16);k.cyl(m.d,x,at(z)-.55,z,.5,.2,.5,16)}
    // white masts with stays rise above the ridge of the old roof
    if(za>-30){k.cyl(m.t,x,at(zp[1])-.3,zp[1],.2,19.2-at(zp[1]),.05,8);for(const u of[-4.4,4.4]){const h=17.6-at(zp[1]+u),l=Math.hypot(h,4.4);k.add(m.t,new T.CylinderGeometry(.03,.03,l,4),x,at(zp[1]+u)+h/2,zp[1]+u/2,0,-Math.sign(u)*Math.atan2(4.4,h))}}}
  for(let i=1;i<7;i++){const z=zc-w/2+i*w/7;k.box(m.t,0,at(z)-.16,z,119,.1,.1)}}

// garden and forecourt
// ---- the square: star of slate and sandstone in brown pebble paving, own drawing of the floor that lies there. All hedges and trees are in js/trees.js
const ZS=46.6,RS=9.1,atPlace=(x,z)=>[info.x+x*Math.cos(info.ry)+z*Math.sin(info.ry),info.z-x*Math.sin(info.ry)+z*Math.cos(info.ry)];
let STAR;const star=()=>STAR??=(()=>{const m=new T.MeshStandardNodeMaterial(),p=positionLocal.xz.sub(vec2(C,ZS)).toVar(),r=p.length().toVar(),a=atan(p.x,p.y).toVar(),w=fwidth(p.x).max(fwidth(p.y)).max(.004).toVar(),far=smoothstep(.05,.012,w).toVar(),S=PI/4;
  const ray=(R,I,t)=>{const f=fract(a.add(t).div(S).add(.5)).sub(.5).mul(S).toVar(),x=r.mul(f.cos()),y=r.mul(f.abs().sin()),ex=I*Math.cos(S/2)-R,ey=I*Math.sin(S/2);return[y.mul(ex).sub(x.sub(R).mul(ey)).div(Math.hypot(ex,ey)).toVar(),step(0,f)]},on=(v,e)=>smoothstep(float(e).sub(w),float(e).add(w),v),band=(v,e,g)=>on(v,e).sub(on(v,g));
  const grit=mx_noise_float(vec3(p.mul(34),1)).mul(far),wear=mx_noise_float(vec3(p.mul(.55),4)).mul(.5).add(.5).toVar(),slate=color(0x3d434d),sand=color(0xc8b183),clay=color(0x9c6a4b);
  // measured from a photo of the square: slate points with a pale heart, sandstone points between them, a grey pebble star and yellow letters in the middle that read from the square
  let c=color(0x82695a).mul(grit.mul(.6).add(1));const put=(k,q)=>{c=mix(c,q,k)},peb=q=>q.mul(grit.mul(.4).add(1)),[A]=ray(8.4,3.9,0),[A2]=ray(6.6,2.7,0),[B]=ray(8.4,4.4,S/2),[D]=ray(3.9,2.1,S/2);
  put(on(B,0),sand);put(on(A,0),slate);put(on(A2,0),peb(color(0xc9b194)));put(on(D,-.03),clay);put(on(D,.03),peb(color(0x7b7973)));put(on(r,8.45),peb(color(0xb9a892)));put(on(r,8.75),peb(color(0x82695a)));
  const q=vec2(p.x,p.y.negate()).toVar(),bx=(x,y,w,h)=>q.x.sub(x).abs().sub(w/2).max(q.y.sub(y).abs().sub(h/2)),oval=(x,y,w,h)=>vec2(q.x.sub(x).div(w),q.y.sub(y).div(h)).length().sub(1).mul(Math.min(w,h)),
    ink=bx(-1.68,0,.32,1.2).min(bx(-1.06,0,.32,1.2)).min(oval(-.82,.27,.42,.33).max(oval(-.82,.27,.17,.11).negate()).max(float(-1.06).sub(q.x))).min(oval(.02,0,.66,.5)).min(bx(1.1,0,.32,1.2)).min(bx(1.74,0,.32,1.2)).min(bx(1.42,0,.4,.3)).toVar(),eye=oval(.02,0,.3,.29).toVar();
  put(on(ink.negate(),-.05),clay);put(on(ink.negate(),0),mix(color(0xe3a52c),color(0xb98f4e),wear.mul(.6)));put(on(eye.negate(),-.03),clay);put(on(eye.negate(),0),peb(color(0xb9b6ac)));
  const cut=fract(r.div(.82)).sub(.5).abs().sub(.485).mul(.82),seam=smoothstep(-.004,.004,cut).mul(far).mul(step(r,8.45)),leg=fract(a.div(PI/24)).sub(.5).abs().sub(.5).mul(r.mul(PI/24)).negate(),s2=smoothstep(.012,.004,leg).mul(far).mul(step(8.45,r));put(seam.max(s2).mul(.55),color(0x2f2b27));
  m.colorNode=c.mul(wear.mul(.34).add(.74)).mul(grit.mul(.12).add(1));m.roughnessNode=wear.mul(.28).add(.40);return m})();
function square(k,m,H){const o=H?H(info.x,info.z):0,g=H?(x,z)=>H(...atPlace(x,z))-o:(x,z)=>.30+(z-32)*.0082,GR=mat.stone(0xa9adac),BR=mat.stone(0x8a6f58),P=[],I=[],n=56,q=[0,1.5,3,4.5,6,7.5,RS,RS+.55]; // the rim slopes into the ground, so there is no step
  for(const[j,r]of q.entries())for(let i=0;i<n;i++){const t=i/n*PI*2,x=C+Math.sin(t)*r,z=ZS+Math.cos(t)*r;P.push(x,g(x,z)+(j==7?-.06:.085),z);if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}}
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(P,3));f.setIndex(I);f.computeVertexNormals();k.add(star(),f);
  // four broad steps up to the letters, pebble ramps and low granite walls beside them
  const y0=g(C,38.4)+.02,rise=(1-y0)/4;for(let i=0;i<4;i++)k.box(GR,C,-.4,(38.4-i*.46+34.8)/2,11-i*.001,.4+y0+rise*(i+1),38.4-i*.46-34.8);for(let i=0;i<4;i++)k.box(m.k,C,y0+rise*(i+1)-.05,38.4-i*.46+.012,11.06,.055,.05);
  for(const s of[-1,1]){const x=C+s*7.1,L=Math.hypot(3.9,1-y0),t=Math.atan2(1-y0,3.9);k.add(BR,new T.BoxGeometry(3,.4,L),x,(1+y0)/2-.2,36.75,0,t);for(const e of[5.62,8.72]){k.box(GR,C+s*e,-.4,36.55,.26,1.52,3.7);k.cyl(GR,C+s*e,-.4,38.5,.3,1.62,.3,14).cyl(m.k,C+s*e,1.2,38.5,.35,.07,.35,14)}
    // curved seats round the star, a drum at each end, glazed pots
    const R=10.3,b=[],e=[],N=14;for(let i=0;i<=N;i++){const a=(i/N-.5)*1.24,cx=Math.cos(a),sz=Math.sin(a)*s;for(const[r,h]of[[R-.24,-.3],[R-.24,.46],[R-.29,.46],[R-.29,.54],[R+.29,.54],[R+.29,.46],[R+.24,.46],[R+.24,-.3]]){const x=C+s*cx*r,z=ZS+sz*r;b.push(x,g(x,z)+h,z)}if(i)for(let v=0;v<7;v++){const p=(i-1)*8+v;e.push(p,p+1,p+8,p+1,p+9,p+8)}}
    const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(b,3));w.setIndex(e);const W=w.toNonIndexed();W.computeVertexNormals();k.add(GR,W);for(const a of[-.67,.67]){const x=C+s*Math.cos(a)*R,z=ZS+Math.sin(a)*R,h=g(x,z);k.cyl(GR,x,h-.3,z,.42,1.02,.42,18).cyl(m.k,x,h+.72,z,.47,.08,.47,18);lathe(k,m.c,x,h+.8,z,[[.13,0],[.24,.12],[.29,.34],[.25,.46],[.29,.5],[.25,.5],[.2,.42],[.001,.4]],18)}}
  // raised bed with the big letters that read from the station side: in a photo from the square (refs/station/r001.jpg) they stand reversed behind the plants, so the title picture looks over them
  k.box(m.k,C,-.5,31.5,17,1.5,.3).box(m.k,C,-.5,34.9,17,1.5,.3).box(m.k,C-8.4,-.5,33.2,.3,1.5,3.6).box(m.k,C+8.4,-.5,33.2,.3,1.5,3.6);k.box(m.s,C,-.4,33.2,16.6,1.32,3.3);k.box(m.d,C,-.4,32.4,8.4,1.92,.4);
  k.at(C,1.52,32.4,PI,q=>{const z=0,b=(x,y,w,h)=>q.box(m.t,x,y,z,w,h,.42);b(-3.1,0,.5,2.15);b(-2.1,0,.5,2.1);ring(q,m.t,-1.85,1.5,-.21,.2,.4,.42,-PI/2,PI/2,10);b(.05,.62,.46,.86);b(1.05,.62,.46,.86);ring(q,m.t,.55,1.46,-.21,.27,.46,.42,0,PI,12);ring(q,m.t,.55,.64,-.21,.27,.46,.42,PI,PI*2,12);b(2.05,0,.5,2.1);b(3.25,0,.5,2.1);b(2.65,.83,.8,.44)});
  // three short flagstaffs left of the porch, two slim light poles
  for(const[i,x]of[[0,-15.4],[1,-13.9],[2,-12.4]]){const z=8.6;k.cyl(m.f,x,-.3,z,.24,.5,.2,10).cyl(m.t,x,.2,z,.045,6.3,.03,8);const f=new T.PlaneGeometry(1.5,.8,10,3),q=f.attributes.position;for(let i=0;i<q.count;i++){const t=q.getX(i)/1.5+.5;q.setZ(i,Math.sin(t*6+x)*.1*t);q.setY(i,q.getY(i)-t*t*.42);q.setX(i,t*1.18)}f.computeVertexNormals();const b=f.clone();b.index.array.reverse();for(let i=0;i<b.attributes.normal.array.length;i++)b.attributes.normal.array[i]*=-1;if(i)for(const g of[f,b])art(k,i<2?'my':'pk',g,x,5.95,z);else k.add(m.b,f,x,5.95,z).add(m.b,b,x,5.95,z)}
  for(const x of[-20.4,18.6]){k.cyl(m.t,x,-.2,9.4,.09,6.8,.06,8).cyl(m.f,x,-.3,9.4,.2,.5,.2,10);k.box(m.t,x,6.5,9.8,.08,.07,.95).box(m.l,x,6.42,10.2,.22,.08,.5)}
  for(const s of[-1,1]){k.pot(C+s*2.9,.1,16.05,1.3,0x7a3f33);for(const x of[4.4,5.6])k.cyl(m.d,C+s*x,-.2,16.5,.07,1,.07,10).cyl(m.y,C+s*x,.62,16.5,.075,.1,.075,10)}for(const x of[-9.4,8])bin(k,m,x,.05,6.9);
  k.cyl(m.d,30,-.2,13.6,.04,2.7,.04,8);for(const r of[0,PI])k.at(30,2.2,13.6,r,q=>sign(q,'teksi',0,0,.03,1.3,.42))}

export function build(H){const k=new Quick(),m=M();
  // floors: drive, raised walk with a pale kerb, hall, platforms
  k.box(m.f,-2,-.9,2.1,91.2,.94,7.8).box(m.q,-2,-.9,-4.2,91,.99,5.4).box(m.t,-2,-.9,-1.5,91,1,.12).box(m.q,C,-.9,-12,6.6,.989,7.3).box(m.q,0,-1.2,-23,120,1.28,14.8).box(m.f,C,-.8,(F+ZP)/2,11.4,.95,9.8);
  for(const[a,b]of[[-30,-38.8],[-48.6,-57.4]]){k.box(m.q,0,-1.4,(a+b)/2,120,2,a-b);const e=a>-40?b:a,s=a>-40?1:-1;k.box(m.t,0,.55,e+s*.12,120,.08,.3).box(m.d,0,.575,e+s*.7,120,.03,.3).box(m.y,0,.58,e+s*1.05,120,.03,.34).box(m.d,0,.575,e+s*1.4,120,.03,.3)}for(let i=0;i<2;i++)k.box(m.f,C,0,-29.85+i*.33,8,.4-i*.18,.36);
  for(const r of RUNS)arcade(k,m,r);porch(k,m);for(const p of PAV)pavilion(k,m,p);corner(k,m,ENDS[0],1);corner(k,m,ENDS[1],-1);for(const l of LOG)loggia(k,m,l);for(const x of TOW)tower(k,m,x);
  // body behind: ground floor rooms, hall, first floor
  const b=(xa,xb,y,h,za,zb,q=m.w)=>k.box(q,(xa+xb)/2,y,(za+zb)/2,xb-xa,h,za-zb);
  b(2.5,43.5,-.9,6.2,-8.4,BACK+.3);b(-47.6,-4,-.9,6.2,-8.4,BACK+.3);b(-47.5,43.4,5.3,.2,W,BACK+.3,m.t);b(-47.4,43.3,L1,1.15,F-.7,W,m.t);b(-47.4,43.3,5.5,L1-4.4,W-.2,BACK+.3);b(-47.6,43.5,FL,TOP-FL,1.8,BACK+.3);b(-47.5,43.4,L3-.02,.4,F-.6,1.8,m.t);walk(k,m);rooms(k,m);hall(k,m);square(k,m,H);
  k.at(C,0,-6,0,q=>{q.wall(m.w,0,0,.12,6.6,5.3,[{x:0,y:0,w:4.6,h:4.7,arch:1}],.5);ring(q,m.t,0,2.4,.1,2.3,.3,.14)});k.box(m.d,C,4.35,-5.55,3.9,.62,.1);sign(k,'plat',C,4.66,-5.49,3.8,.52);for(const x of[-9.8,9.2]){k.box(m.d,x,3.95,-5.55,3.2,.5,.1);sign(k,'tix',x,4.2,-5.49,3.1,.42)}
  // half-round fanlight to the platform
  k.at(C,0,BACK+.1,0,q=>{q.box(m.j,0,2.35,0,4.6,.12,.12);for(let i=1;i<8;i++)q.add(m.j,new T.BoxGeometry(.05,1.6,.06),Math.cos(i*PI/8)*1.5,2.4+Math.sin(i*PI/8)*1.5,0,0,0,i*PI/8-PI/2);ring(q,m.j,0,2.4,-.04,.65,.08,.08,0,PI,10);ring(q,m.j,0,2.4,-.04,1.45,.06,.08,0,PI,12)});
  // platform side
  k.at(0,0,BACK,PI,q=>{const n=14,L=91.1,x0=-43.5,X=range(n,i=>x0+(i+.5)*L/n),away=x=>Math.abs(x-.75)>4.4;q.wall(m.w,2.05,0,0,L,TOP,[{x:.75-2.05,y:0,w:4.6,h:4.7,arch:1},...X.flatMap(u=>{const x=u-2.05;return[{x,y:FL+.9,w:1.7,h:2.5},...(away(u)?[{x,y:.15,w:2.4,h:4.3,arch:1}]:[])]})],.3);
    for(const[i,x]of X.entries()){sash(q,m,x,FL+.9,.06,1.7,2.5,4,5);q.box(m.t,x,FL+.75,.06,2.2,.15,.3);if(away(x)){sash(q,m,x,.15,.02,2.4,3.1,6,6,2.3);q.add(m.g,new T.CircleGeometry(1.18,14,0,PI),x,3.25,-.24);for(let j=1;j<6;j++)q.add(m.j,new T.BoxGeometry(.05,1.1,.06),x+Math.cos(j*PI/6)*.6,3.25+Math.sin(j*PI/6)*.6,-.2,0,0,j*PI/6-PI/2);ring(q,m.t,x,3.25,-.02,1.2,.32,.14);q.box(m.t,x,4.45,.1,.4,.6,.28)}q.box(m.n,x0+i*L/n,0,.08,.8,PL,.2).box(m.t,x0+i*L/n,PL,.05,.55,L3-PL,.16)}
    run(q,m,x0,x0+L,L1,0,BAND,0);run(q,m,x0,x0+L,L3,0,CORN,0);q.box(m.h,x0+L/2,TOP,-.15,L,1.05,.3).box(m.h,x0+L/2,TOP+1.05,-.12,L,.14,.5)});
  // long tiled roof behind the parapet
  k.hip(m.r,-2,TOP+.02,-5.3,86,18.4,4.4,.1);b(-47.4,43.3,TOP-.08,.12,F-.5,BACK+.4,m.f);
  const seen=x=>Math.abs(x-C)<4.6;for(let i=0;i<14;i++){const x=43.5-i*6.507-.5;k.cyl(m.t,x,0,BACK-.24,.055,L3,.055,7);for(let j=1;j<6;j++)k.box(m.t,x,j*2.2,BACK-.2,.17,.06,.16);if(!seen(x-2.7)&&i%4==1)cool(k,m,x-.9,5.3,BACK,PI)}
  for(const x of[-22.4,20.6,21.7]){k.box(m.b,x,.08,-16.35,1,1.95,.8).box(m.l,x-.14,.8,-16.78,.6,1.05,.04);for(let j=0;j<4;j++)for(let i=0;i<4;i++)k.cyl(i+j&1?m.y:m.e,x-.35+i*.14,.86+j*.24,-16.83,.035,.13,.035,6)}
  for(let i=0;i<9;i++){const x=-44+i*11;if(!seen(x))bench(k,m,x,.08,-20.2);if(i%3==0){bin(k,m,x+2.4,.08,-24.4);bin(k,m,x+2.4,.6,-51.6)}}for(const z of[-23,-35])for(const r of[0,PI])clock(k,m,C,4.5,z+(r?-.06:.06),.42,r);for(const z of[-23,-35])k.box(m.d,C,4.9,z,.05,3.4,.05);
  // platforms: two roofs with open sky over the tracks, louvred bridge, green stair hoods, signs, overhead wires
  canopy(k,m,-17,-39.4,7.6,2.6,[-22.4,-33]);canopy(k,m,-47.4,-60,7.4,1.7,[-53.6]);
  for(const x of[-58,43]){k.box(m.f,x,5.7,-44.2,3.2,.45,21.5).box(m.g,x,6.2,-44.2,2.8,2.3,21.2).box(m.m,x,8.5,-44.2,3.5,.16,21.8);for(let i=0;i<9;i++)k.box(m.m,x,6.2+i*.2,-44.2,3.16,.09,21.4);for(const z of[-34.2,-54])k.box(m.f,x,.5,z,2.6,5.4,1);
    for(const[z0,d]of[[-34,1],[-54,1]]){const s=x<0?1:-1,L=9.6,t=Math.atan2(5.4,8);k.add(m.m,new T.BoxGeometry(L,.35,1.9),x+s*5.6,3.2,z0,0,0,s>0?-t:t);for(const e of[-.95,.95])k.add(m.c,new T.BoxGeometry(L,1.5,.05),x+s*5.6,4.35,z0+e,0,0,s>0?-t:t);k.add(m.c,new T.BoxGeometry(L,.07,2.1),x+s*5.6+s*.45,5.2,z0,0,0,s>0?-t:t);k.box(m.c,x+s*10.6,2.9,z0,1.8,.08,2.1)}}
  for(let i=0;i<9;i++){const x=-44+i*11;for(const z of[-31.2,-52])bench(k,m,x,.6,z);if(i%3==1)for(const z of[-36.6,-51]){k.box(m.d,x+4,3.5,z,2.6,.6,.12);for(const r of[0,PI])k.at(x+4,3.8,z,r,q=>sign(q,'ipoh',0,0,.07,2.5,.52));for(const s of[-1,1])k.box(m.d,x+4+s*1.1,4.1,z,.05,3.6,.05)}for(const z of[-28,-36.4,-53.6])k.box(m.l,x+2,6.4,z,1.5,.07,.12).box(m.d,x+2,6.47,z,1.6,.05,.2)}
  for(let i=0;i<5;i++){const x=-48+i*24;k.box(m.d,x,-.9,-43.5,.24,8.3,.24).box(m.d,x,6.3,-43.5,.12,.12,6)}for(const z of[-41,-46])k.box(m.d,0,5.95,z,120,.025,.025).box(m.d,0,6.75,z,120,.03,.03);
  // war memorial on its round steps in the small garden to the right of the square
  k.at(60,.3,64,0,q=>{for(let i=0;i<4;i++)q.cyl(m.f,0,-1+i*.24,0,5.4-i*.8,1.24,5.4-i*.8,32);const s=mat.stone(0x8d8474);q.box(s,0,.95,0,2.8,.5,2.8).box(s,0,1.45,0,2.1,2.4,2.1).box(s,0,3.85,0,2.4,.25,2.4).box(s,0,4.1,0,1.5,1.6,1.5).box(s,0,5.7,0,1.8,.2,1.8);for(let i=0;i<4;i++)q.at(0,0,0,i*PI/2,r=>r.box(m.d,0,2,1.06,1.1,1.2,.05))});
  return k.done()}

export function far(){const k=new Quick(),m=M(),D=(x,y,z,r,n)=>lathe(k,m.o,x,y,z,[[r,0],[r*.78,r*.66],[.03,r]],n),P=(x,y,z,w,h)=>k.add(m.g,new T.PlaneGeometry(w,h),x,y+h/2,z);
  k.box(m.w,-2,0,-5,91,TOP+1,21).hip(m.r,-2,TOP+1,-5.3,86,18.4,3.4,.1).box(m.w,C,0,10.5,11.7,TOP+.5,10.1).gable(m.w,C,TOP+.4,15,12.6,3.7,1.4);prism(k,m.w,C,TOP,9.5,5.1,6.8);prism(k,m.t,C,TOP+6,9.5,5.4,1.3,6.4);D(C,22,9.5,4.5,12);
  for(const[x,w,z]of PAV){k.box(m.w,x,0,(z+F)/2,w,TOP,z-F);k.gable(m.w,x,TOP,z-1.5,w+1,3,2.8);P(x,0,z+.05,4.2,5.4);}
  for(const[p,q]of LOG)k.box(m.w,(p+q)/2,0,-8.4,Math.abs(q-p),TOP+1,14.6);for(const[p,q]of LOG)for(const y of[0,FL+1])P((p+q)/2,y,W+.05,Math.abs(q-p)-.8,y?3.2:4.8);for(const x of TOW){k.box(m.w,x,0,-3.2,5.9,16,5.9).box(m.t,x,16,-3.2,7.9,.9,7.9);D(x,17,-3.2,2.6,7)}
  for(const[a,n,b]of RUNS)for(let i=0;i<n;i++){P(a+(i+.5)*b,0,F+.05,3.9,5.3);P(a+(i+.5)*b,FL+1,F+.05,3.9,2.9)}P(C,0,ZP+.05,4.9,6);P(C,9.3,ZP+.05,5,2.5);
  k.box(m.m,0,8.6,-28.2,119,.9,20).box(m.m,0,8.2,-53.7,119,.8,11);return k.done(false)}
