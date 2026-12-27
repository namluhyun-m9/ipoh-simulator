// Perak Tong cave temple: red and white halls with golden glazed roofs, set in an arc against the limestone of Gunung Tasek.
// Local origin is the forecourt. The halls lie on a circle (centre 0,75) as on the real map outline; +z looks to Jalan Kuala Kangsar.
import {Kit,mat,night,T} from './kit.js';
import {positionWorld,positionLocal,normalLocal,normalWorldGeometry,texture,abs,cos,fract,fwidth,normalize,cross,dot,vec3,color,mix,smoothstep,mx_noise_float,mx_fractal_noise_float} from 'three/tsl';
const F=6,R=97,OX=2888.3,OZ=-5206.2,RY=-2.518;
// the small pavilion on the hill: js/places/caves.js opens it for whoever climbed the stair in the cave
export const lookout={at:null};
export const info={id:'peraktong',name:'Perak Tong Cave Temple',cat:'temple',x:OX,z:OZ,ry:RY,hide:46,clear:60,label:58,
  solid:[[0,-24,30,26],[-22.5,-22,20,24,.25],[22.5,-22,20,24,-.25],[0,-5.6,10.6,13],[0,-52,104,46],[-41.7,1.5,12.6,20.6],[35.5,-1,12.2,17.4],[38.5,14.2,7,6.8],[4.3,29.3,36.4,13.6],[15.8,44.6,16.6,10.6],[-6.8,44.9,16.4,10.4],
    [30.9,60,.9,.9],[23.7,60,.9,.9],[33.6,60,.9,.9],[21,60,.9,.9],[3,60,31,.5],[0,16,2.4,2.4]],enter:[0,4]};

// ground height of the game terrain near the temple, relative to the origin (80 m grid, same triangles as world.js)
const TH=[60.7,61.5,62,62,61.4,62.5,63.8,63.9,63.8,63.2,64.4,64.2,68.5,69.3,65.3,64.4,73.7,89.8,86.4,70.8,67.4,70.4,86,73.1,64.4];
const cR=Math.cos(RY),sR=Math.sin(RY);
const H0=(X,Z)=>{const a=Math.min(3.999,Math.max(0,(X-2720)/80)),b=Math.min(3.999,Math.max(0,(Z+5360)/80)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*5+i,h=TH;return u+v<1?h[k]+(h[k+1]-h[k])*u+(h[k+5]-h[k])*v:h[k+6]+(h[k+5]-h[k+6])*(1-u)+(h[k+1]-h[k+6])*(1-v)};
const HO=H0(OX,OZ),G=(x,z)=>H0(OX+x*cR+z*sR,OZ-x*sR+z*cR)-HO;
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hs=(a,b,c)=>{let n=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},sm=t=>t*t*(3-2*t);
const vn=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k),l=(a,b,t)=>a+(b-a)*t,q=c=>l(l(hs(i,j,c),hs(i+1,j,c),u),l(hs(i,j+1,c),hs(i+1,j+1,c),u),v);return l(q(k),q(k+1),w)*2-1};

const pic=()=>mat.picture('peraktong',1024,1024,(c,w)=>{
  c.fillStyle='#8f1a14';c.fillRect(0,0,w,w);c.textAlign='center';c.textBaseline='middle';const serif='"Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU",SimSun,serif';
  // name board
  const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#faf6ea');g.addColorStop(1,'#ece4d0');c.fillStyle=g;c.fillRect(0,0,1024,300);c.strokeStyle='#a5201a';c.lineWidth=16;c.strokeRect(16,16,992,268);c.lineWidth=4;c.strokeRect(36,36,952,228);
  c.fillStyle='#a5201a';c.font=$c(["900 210px ",0],serif);['霹','靂','洞'].forEach((t,i)=>c.fillText(t,212+i*300,156));
  // second line board
  c.fillStyle='#f4eedd';c.fillRect(0,304,1024,132);c.strokeStyle='#a5201a';c.lineWidth=10;c.strokeRect(8,312,1008,116);c.fillStyle='#9c1c16';c.font='700 84px Georgia,serif';c.fillText('PERAK CAVE TEMPLE',512,374,900);
  // painted beam
  const B=440;c.fillStyle='#1d5a63';c.fillRect(0,B,1024,120);for(let i=0;i<4;i++){const x=i*256;c.fillStyle='#f3ead2';c.beginPath();c.moveTo(x+30,B+60);c.lineTo(x+62,B+20);c.lineTo(x+194,B+20);c.lineTo(x+226,B+60);c.lineTo(x+194,B+100);c.lineTo(x+62,B+100);c.fill();c.strokeStyle='#d9a93a';c.lineWidth=6;c.stroke();
    c.fillStyle=i%2?'#7fa9b8':'#a9bf8c';c.beginPath();c.ellipse(x+128,B+92,56,26,0,Math.PI,0);c.fill();c.fillStyle='#c9524a';for(let j=0;j<5;j++){const a=j*1.257;c.beginPath();c.arc(x+128+Math.cos(a)*13,B+54+Math.sin(a)*13,10,0,7);c.fill()}c.fillStyle='#f2c14a';c.beginPath();c.arc(x+128,B+54,7,0,7);c.fill();
    c.fillStyle='#b8322a';c.fillRect(x+4,B+16,14,88);c.fillRect(x+238,B+16,14,88)}c.fillStyle='#d9a93a';c.fillRect(0,B,1024,8);c.fillRect(0,B+112,1024,8);
  // lattice window
  const L=580;c.fillStyle='#24302e';c.fillRect(0,L,432,432);c.strokeStyle='#b52a20';c.lineWidth=9;for(let i=0;i<=6;i++){c.beginPath();c.moveTo(i*72,L);c.lineTo(i*72,L+432);c.moveTo(0,L+i*72);c.lineTo(432,L+i*72);c.stroke()}c.strokeStyle='#d6a63c';c.lineWidth=5;for(let i=0;i<6;i++)for(let j=0;j<6;j++){c.beginPath();c.moveTo(i*72+36,L+j*72+8);c.lineTo(i*72+64,L+j*72+36);c.lineTo(i*72+36,L+j*72+64);c.lineTo(i*72+8,L+j*72+36);c.closePath();c.stroke()}
  // door leaf with studs
  c.fillStyle='#8c1a13';c.fillRect(440,L,288,432);c.strokeStyle='#d6a63c';c.lineWidth=7;c.strokeRect(452,L+12,264,408);for(let i=0;i<5;i++)for(let j=0;j<7;j++){c.fillStyle='#e0b048';c.beginPath();c.arc(488+i*48,L+48+j*56,10,0,7);c.fill()}
  // tall board with cloud scroll
  c.fillStyle='#8c1a13';c.fillRect(736,L,288,432);c.strokeStyle='#e0b048';c.lineWidth=8;c.strokeRect(750,L+14,260,404);for(let j=0;j<4;j++){c.beginPath();c.arc(850,L+75+j*94,30,.4,5.2);c.stroke();c.beginPath();c.arc(914,L+90+j*94,24,3.6,8.4);c.stroke()}},{rough:.55});
const UV={name:[0,0,1024,300],latin:[0,304,1024,436],beam:[0,440,1024,560],lat:[0,580,432,1012],door:[440,580,728,1012],scroll:[736,580,1024,1012]};

const P=()=>({white:mat.plaster(0xf4eddd,.38),red:mat.plaster(0x9f261b,.3),roof:glaze(0xa8581a,0xd9922f,1),green:glaze(0x14523d,0x2f8161,0),gold:mat.gold(),dark:mat.glass(0x15100d,.9),stone:mat.stone(0xd2ccbd),rock:rock(),leaf:leaf(),pad:mat.flat(0x4d7a35,.6),pink:mat.flat(0xe9a3bb,.6),bronze:mat.flat(0x6b5a35,.45,.7),water:mat.water(),pic:lit(),lamp:mat.lamp(0xd93a22),cream:mat.plaster(0xe2b65c,.4),pave:pave(),bark:mat.stone(0x6e5b48),floor:mat.floorTile(0xb9a27c,0x7a3f33,0x39524d),glow:mat.lamp(0xffd08a)});
const Q={};
// the shared limestone, with black water streaks, chalk-white fresh faces, rust and fine cracks on top
const rock=()=>Q.rock??=(()=>{const b=mat.rock(),m=new T.MeshStandardNodeMaterial({roughness:.95}),p=positionWorld,f=(s,v,o,q=0)=>mx_fractal_noise_float(vec3(p.x.mul(s).add(q),p.y.mul(v),p.z.mul(s)),o).mul(.5).add(.5),st=smoothstep(.5,.72,f(.75,.045,4)),wh=smoothstep(.52,.75,f(.2,.07,3,9)),cr=smoothstep(.09,0,abs(mx_noise_float(vec3(p.x.mul(1.3),p.y.mul(.32),p.z.mul(1.3))))),gr=f(2.4,1.1,3),up=smoothstep(.45,.8,normalWorldGeometry.y);
  let c=mix(b.colorNode,color(0xd9d3c3).mul(gr.mul(.6).add(.65)),wh.mul(.6));c=mix(c,color(0x2e2d29),st.mul(.72).mul(up.oneMinus()));c=c.mul(gr.mul(.75).add(.6)).mul(cr.mul(.5).oneMinus());m.colorNode=c;m.normalNode=b.normalNode;m.emissiveNode=c.mul(color(0xffb070)).mul(night).mul(smoothstep(46,4,positionLocal.y)).mul(.1);return m})();
// glazed ceramic: rounded courses up the slope, colour change from tile to tile, dirt in the valleys
const glaze=(a,b,rows)=>Q['g'+a]??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.34}),p=positionWorld,n=normalize(normalLocal),t=normalize(cross(vec3(0,1,.0001),n)),u=cross(n,t),y=dot(positionLocal,u).div(.27),x=dot(positionLocal,t).div(.21),k=smoothstep(.9,.25,fwidth(y)),v=mx_noise_float(vec3(x.floor().mul(3.1),y.floor().mul(5.7),2)).mul(.5).add(.5),o=mx_fractal_noise_float(p.mul(.55),3).mul(.5).add(.5);
  let c=mix(color(a),color(b),rows?mix(.5,v,k):v.mul(.4).add(.3));if(rows)c=c.mul(mix(.86,smoothstep(0,.2,fract(y)).mul(.6).add(.48),k));m.colorNode=mix(c,color(0x4b3f2a),smoothstep(.5,.85,o).mul(.55));m.roughnessNode=smoothstep(.45,.85,o).mul(.45).add(.3);return m})();
const lit=()=>Q.pic??=(()=>{const t=pic().map,m=new T.MeshStandardNodeMaterial({map:t,roughness:.55});m.emissiveNode=texture(t).rgb.add(vec3(.16,.07,.015)).mul(vec3(1,.72,.42)).mul(night).mul(.75);return m})();
// leaf cards, painted here: left a leafy crown, right a hanging curtain of creeper
const leaf=()=>mat.picture('ptleaf',1024,512,(c,w,h)=>{let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647,L=(x,y,l,a,f)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.3,l,0);c.quadraticCurveTo(l*.5,l*.3,0,0);c.fill();c.strokeStyle='rgba(20,34,10,.35)';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.stroke();c.restore()},g=t=> $t`hsl(${78+R()*34},${34+R()*22}%,${9+t*24+R()*9}%)`;
  const B=[];for(let i=0;i<13;i++){const a=i*2.4,d=Math.sqrt(i/13)*150;B.push([256+Math.cos(a)*d,262+Math.sin(a)*d*.95,48+R()*34])}for(let e=0;e<3;e++)for(const b of B)for(let i=0;i<95;i++){const a=R()*6.28,d=Math.sqrt(R())*b[2]*1.1,x=b[0]+Math.cos(a)*d,y=b[1]+Math.sin(a)*d;L(x,y,15+R()*17,a+(R()-.5)*2,g(Math.max(0,Math.min(1,e*.28+(1-y/h)*.55-.1))))}
  for(let i=0;i<34;i++){const x=532+R()*470,n=.35+R()*.63,k=(R()-.5)*50;for(let y=0;y<h*n;y+=7){const u=x+k*(y/h)**2+Math.sin(y*.03+i)*7;for(let j=0;j<2;j++)L(u,y,11+R()*13,1.57+(j?1:-1)*(.5+R()*.8),g(.25+R()*.5))}}},{alpha:1,rough:.8});
const pave=()=>mat.picture('ptpave',512,512,(c,w)=>{let q=5;const R=()=>(q=(q*16807)%2147483647)/2147483647;c.fillStyle='#6d665b';c.fillRect(0,0,w,w);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const l=54+R()*13,h=(i+j)%2?14:32;c.fillStyle= $t`hsl(${h},${13+R()*8}%,${l}%)`;c.fillRect(i*64+1.5,j*64+1.5,61,61)}for(let i=0;i<9000;i++){c.fillStyle= $t`rgba(${R()<.5?'40,36,28':'225,215,195'},${R()*.13})`;const z=1+R()*4;c.fillRect(R()*w,R()*w,z,z)}for(let i=0;i<26;i++){const x=R()*w,y=R()*w,r=20+R()*70,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(45,48,34,.22)');g.addColorStop(1,'rgba(45,48,34,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}},{repeat:1,rough:.85});

const geo=(p,n)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const geoUV=p=>{const g=geo(p),u=[];for(let i=0;i<p.length;i+=3)u.push(p[i]/3.2,p[i+2]/3.2);g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g};
const quad=(o,a,b,c,d)=>o.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);
const face=(k,M,key,x,y,z,w,h,rep=1,ry=0)=>{const u=UV[key];for(let i=0;i<rep;i++){const g=new T.PlaneGeometry(w/rep,h),q=g.attributes.uv;for(let j=0;j<4;j++)q.setXY(j,(u[0]+3+(u[2]-u[0]-6)*q.getX(j))/1024,1-(u[3]-3-(u[3]-u[1]-6)*q.getY(j))/1024);k.at(x,y,z,ry,t=>t.add(M.pic,g,-w/2+w/rep*(i+.5),h/2,0))}};
const tube=(k,m,pts,r,n=8,s=5)=>k.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,s));

const DC=[0,1,2,3,4,5].map(i=>[Math.cos(i*1.0472)*.13,Math.sin(i*1.0472)*.13]);
// bracket arm: front, two sides and underside only
const half=(o,x,y,z,w,h,d)=>{const a=x-w/2,b=x+w/2,c=y+h,e=z+d;quad(o,[a,y,e],[b,y,e],[b,c,e],[a,c,e]);quad(o,[b,y,e],[b,y,z],[b,c,z],[b,c,e]);quad(o,[a,y,z],[a,y,e],[a,c,e],[a,c,z]);quad(o,[a,y,z],[b,y,z],[b,y,e],[a,y,e])};
// Chinese glazed roof: half sizes a,b at the eaves and a2,b2 at the top, h high, tile ribs, lifted corners. b2=0 gives a ridge.
function roof(k,M,y,a,b,a2,b2,h,{lift=.9,wa=a-1.3,wb=b-1.3,pitch=.54,dragon=0,top=1,back=1,V=3}={}){
  const yv=v=>h*(.42*v+.58*v*v),cl=(x,A,v)=>lift*Math.abs(x/A)**6*(1-v)**2;
  for(let s=0;s<4;s++){if(s==2&&!back)continue;const A=s%2?b:a,B=s%2?a:b,A2=s%2?b2:a2,B2=s%2?a2:b2,N=Math.max(4,Math.round(2*A/pitch))*2,o=[],e=[],so=[],dk=[],pt=(i,j)=>{const x=-A+2*A*i/N,vm=A-A2<.01?1:Math.min(1,(A-Math.abs(x))/(A-A2)),v=vm*j/V;return[x,yv(v)+cl(x,A,v)+(i%2?.1:0),B+(B2-B)*v+cl(x,A,v)*.35]};
    for(let i=0;i<N;i++){for(let j=0;j<V;j++)quad(o,pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1));const p=pt(i,0),q=pt(i+1,0);if(i%2)dk.push([p[0],p[1]-.03,p[2]+.02]);quad(e,[p[0],p[1]-.26,p[2]-.06],[q[0],q[1]-.26,q[2]-.06],q,p)}
    const W=s%2?wb:wa,D=s%2?wa:wb,pe=t=>{const x=-A+2*A*t,c=cl(x,A,0);return[x,c-.24,B+c*.35-.06]},pw=t=>[-W+2*W*t,-.5,D];for(let i=0;i<12;i++)quad(so,pw(i/12),pw((i+1)/12),pe((i+1)/12),pe(i/12));
    k.at(0,y,0,s*Math.PI/2,q=>{q.add(M.roof,geo(o)).add(M.green,geo(e)).add(M.red,geo(so));{const v=[];for(const d of dk)for(let i=1;i<5;i++)for(const e of[0,i,i+1])v.push(d[0]+DC[e][0],d[1]+DC[e][1],d[2]);q.add(M.green,geo(v))}const n=Math.round(2*W/1.4);{const v=[[],[]];for(let i=0;i<=n;i++){const x=-W+2*W*i/n;half(v[i%2],x,-.62,D,.26,.22,.45);half(v[1-i%2],x,-.4,D,.42,.16,.86)}q.add(M.cream,geo(v[0])).add(M.green,geo(v[1]))}
      // hip rib with a curled end
      const hp=[];for(let v=1;v>=0;v-=.25)hp.push([A+(A2-A)*v+(1-v)**2*lift*.35,yv(v)+lift*(1-v)**2+.14,B+(B2-B)*v+(1-v)**2*lift*.35]);const l=hp[4];hp.push([l[0]+.35,l[1]+.45,l[2]+.35]);tube(q,M.green,hp,.13,7,4);q.add(M.gold,new T.SphereGeometry(.16,6,5),l[0]+.35,l[1]+.5,l[2]+.35)})}
  if(top&&b2==0){const r=a2+.25,s=new T.Shape();s.moveTo(-r,-.2);s.lineTo(r,-.2);s.lineTo(r+.35,1);s.quadraticCurveTo(r*.75,.45,0,.45);s.quadraticCurveTo(-r*.75,.45,-r-.35,1);const g=new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:false,curveSegments:8});g.translate(0,0,-.18);k.add(M.green,g,0,y+h,0);k.box(M.cream,0,y+h+.02,0,2*r-.2,.2,.42);
    if(dragon)k.at(0,y+h+.45,0,0,q=>{const d=dragon;for(const m of[-1,1]){tube(q,M.gold,[[m*(r-.2),.5,0],[m*r*.82,.95*d,0],[m*r*.66,.25,0],[m*r*.48,.9*d,.05],[m*r*.32,.35,0],[m*r*.24,1.15*d,0]],.23*d,18,6);q.add(M.gold,new T.ConeGeometry(.3*d,.75*d,6),m*r*.18,1.2*d,0,0,0,m*1.45);for(const t of[.34,.5,.66,.82])q.add(M.gold,new T.ConeGeometry(.1*d,.4*d,4),m*r*t,1.1*d,0)}q.add(M.lamp,new T.SphereGeometry(.34*d,12,8),0,1*d,0);for(let i=0;i<6;i++)q.add(M.gold,new T.ConeGeometry(.09*d,.42*d,4),Math.sin(i*1.047)*.5*d,1*d+Math.cos(i*1.047)*.5*d,0,0,0,-i*1.047)})}}
const lantern=(k,M,x,y,z,s=1)=>{k.add(M.lamp,new T.SphereGeometry(.34*s,9,6).scale(1,.82,1),x,y,z).cyl(M.gold,x,y+.24*s,z,.15*s,.1*s,.15*s,8).cyl(M.gold,x,y-.36*s,z,.15*s,.1*s,.15*s,8).cyl(M.red,x,y-.75*s,z,.05*s,.4*s,.05*s,5).cyl(M.gold,x,y+.3*s,z,.012,.55*s,.012,4)};
const tubeY=(k,m,x,y,z,r,h,r2=r,n=10)=>k.add(m,new T.CylinderGeometry(r2,r,h,n,1,true),x,y+h/2,z),col=(k,M,x,y,z,h,r=.27)=>{const n=r>.22?12:8;k.lathe(M.stone,x,y,z,[[r*1.6,0],[r*1.5,.16],[r*1.3,.3],[r*1.02,.44]],n);tubeY(k,M.red,x,y+.4,z,r,h-.4,r*.94,n);tubeY(k,M.gold,x,y+h-.42,z,r*1.07,.1,r*1.07,n)};
// framed lattice window or door standing proud of the wall, picture set back
const lat=(k,M,x,y,z,w,h,o={})=>k.at(x,y,z,o.ry||0,q=>{face(q,M,o.key||'lat',0,0,.02,w,h);for(const s of[-1,1])q.box(M.red,s*(w/2+.06),-.06,.09,.13,h+.12,.2);q.box(M.red,0,h,.09,w+.25,.14,.22);if(!o.key)q.box(M.stone,0,-.16,.13,w+.42,.12,.34);const n=o.n??Math.max(2,Math.round(w/.9));for(let i=1;i<n;i++)q.box(M.red,-w/2+i*w/n,0,.05,.07,h,.07);if(!o.key)q.box(M.red,0,h*.7,.05,w,.07,.07)})
// balustrade from p to q (each [x,y,z])
const rail=(k,M,p,q,step=1.7)=>{const L=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.max(1,Math.round(L/step)),ry=Math.atan2(-(q[2]-p[2]),q[0]-p[0]),dy=q[1]-p[1],sl=Math.atan2(dy,L),at=t=>[p[0]+(q[0]-p[0])*t,p[1]+dy*t,p[2]+(q[2]-p[2])*t];
  for(let i=0;i<=n;i++){const a=at(i/n);k.box(M.stone,a[0],a[1],a[2],.2,1.05,.2,ry).add(M.stone,new T.OctahedronGeometry(.17),a[0],a[1]+1.17,a[2]);if(i<n){const c=at((i+.5)/n),l=L/n/Math.cos(sl);k.at(c[0],c[1],c[2],ry,u=>{u.add(M.stone,new T.BoxGeometry(l,.12,.16),0,.9,0,0,0,sl).add(M.stone,new T.BoxGeometry(l,.38,.09),0,.33,0,0,0,sl);for(const s of[-.25,.25])u.box(M.red,s*l,.5+s*l*dy/L,0,.1,.36,.1)})}}};
const at=(k,a,r,fn)=>k.at(r*Math.sin(a),F,75-r*Math.cos(a),-a,fn);
const beam=(k,M,w,y,z,d=.4)=>{k.box(M.red,0,y,z,w,.72,d);face(k,M,'beam',0,y+.06,z+d/2+.012,w,.6,Math.max(1,Math.round(w/5)))};
const bays=(w,n)=>Array.from({length:n+1},(_,i)=>-w/2+w*i/n);

// white parapet of squared key pattern between posts, as on every floor of the middle building
function fret(k,M,w,y,z,h){const n=Math.round(w/1.5)*2,p=w/n,b=.085,m=M.white;k.box(m,0,y,z,w,b,.12).box(m,0,y+h,z,w+.1,b*1.3,.2);for(let i=0;i<=n;i+=2)k.box(m,-w/2+i*p,y,z,.13,h,.16);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*p,s=i%2?-1:1,q=p*.5;for(const[a,c,u,v]of[[-.62,.16,b,.68],[0,.16,1.24*q,b],[.62,.16,b,.42],[.12,.5,1.0*q,b],[-.36,.5,b,.3],[.1,.78,1.5*q,b]])k.box(m,x+s*a*q,y+c*h,z,u,v==b?b:v*h,.09)}}
function centre(k,M){at(k,0,R,q=>{
  // ground floor: deep porch, five bays, open middle door
  const X=[-9.4,-5.8,-2.5,2.5,5.8,9.4];q.wall(M.white,0,0,0,19.6,5.6,[{x:0,y:0,w:4,h:4.5,arch:1},{x:-4.2,y:1.2,w:2.2,h:2.2},{x:4.2,y:1.2,w:2.2,h:2.2},{x:-7.6,y:.8,w:2.4,h:2.4,arch:1},{x:7.6,y:.8,w:2.4,h:2.4,arch:1}],.5);
  q.box(M.white,-9.55,0,-5,.5,5.6,9.6).box(M.white,9.55,0,-5,.5,5.6,9.6).box(M.floor,0,-.02,-3.5,18.6,.06,13).box(M.rock,0,0,-8.6,18.6,5.5,.6).box(M.red,0,5.2,-4,18.6,.2,9).box(M.rock,-4.4,0,-4.6,.6,5.3,7.6).box(M.rock,4.4,0,-4.6,.6,5.3,7.6);
  for(const s of[-1,1]){face(q,M,'lat',s*4.2,1.2,-.3,2.2,2.2);face(q,M,'lat',s*7.6,.8,-.3,2.4,2.4);for(const x of[4.2,7.6])q.box(M.stone,s*x,x>5?.66:1.06,.08,2.7,.14,.36);q.at(s*1.95,0,-.55,s*1.15,t=>face(t,M,'door',-s*.9,0,0,1.8,4.1));q.box(M.red,s*2.12,0,.05,.26,4,.2);lantern(q,M,s*1.35,4.5,1.6,1.1);lantern(q,M,s*4.2,4.35,2.1);lantern(q,M,s*7.6,4.35,2.1);face(q,M,'scroll',s*2.72,1,.02,.75,3)}
  for(const x of X){col(q,M,x,0,2.6,5);col(q,M,x,0,.35,5,.2)}beam(q,M,19.4,4.9,2.6);for(const x of X)q.box(M.red,x,4.9,1.4,.25,.5,2.4);
  // seated golden Buddha at the end of the entrance hall, with altar, candles and lamps
  q.box(M.red,0,0,-6.4,4.6,1.1,2).box(M.gold,0,1.1,-6.4,4.7,.08,2.1).box(M.red,0,0,-4.4,2.8,1,.8).box(M.gold,0,1,-4.4,2.9,.07,.9).add(M.glow,new T.RingGeometry(.86,.98,32),0,3.75,-7.3).add(M.gold,new T.TorusGeometry(.8,.05,6,30),0,3.75,-7.34);q.add(M.red,new T.CircleGeometry(.85,28),0,3.75,-7.36);
  q.at(0,1.18,-6.6,0,t=>{t.lathe(M.gold,0,0,0,[[.95,0],[1.12,.12],[.8,.24],[1.08,.4],[.9,.44]],18);const S=(r,x,y,z,a,b,c,rz=0)=>t.add(M.gold,new T.SphereGeometry(r,14,10).scale(a,b,c),x,y,z,0,0,rz);S(.5,0,.62,.1,1.9,.42,1.25);S(.46,0,1.15,-.05,1.05,1.35,.72);for(const m of[-1,1]){S(.16,m*.5,1.2,0,.9,2.6,.9,m*.22);S(.13,m*.28,.82,.36,2.2,.8,.9,-m*.2)}t.cyl(M.gold,0,1.7,-.02,.13,.2,.12,10);S(.27,0,2.05,0,.92,1.12,.95);S(.13,0,2.36,-.03,1,.8,1);for(const m of[-1,1])S(.06,m*.25,1.98,0,.5,1.9,.8)});
  for(const s of[-1,1]){for(const m of[.35,.8,1.2])q.cyl(M.red,s*m,1.07,-4.3,.035,.34,.035,6).add(M.glow,new T.SphereGeometry(.045,6,5).scale(1,1.7,1),s*m,1.48,-4.3);col(q,M,s*3.4,0,-3,5.2,.22);col(q,M,s*3.4,0,-6,5.2,.22);q.pot(s*2.9,0,-1.6,1.1);q.box(M.glow,s*2.6,5.12,-3.6,.5,.08,.5)}q.lathe(M.bronze,0,1.07,-4.4,[[.12,0],[.24,.1],[.26,.24],[.2,.27]],12);
  q.at(0,5.9,-2.7,0,t=>roof(t,M,.15,11.5,7.3,8.5,4.3,2.1,{wa:10,wb:5.6,back:0}));
  // first floor: gallery with balustrade
  q.at(0,7.3,-3,0,t=>{t.box(M.white,0,0,-.4,15.4,4.6,7.4);for(const x of bays(14.6,5)){col(t,M,x,.3,4.2,3.7,.2);}t.box(M.red,0,.3,4.2,15,.2,.5);for(const x of[-5.84,-2.92,2.92,5.84])lat(t,M,x,1,3.31,1.8,2.4);t.mould(M.cream,0,4.35,3.3,15.4,[[.03,0],[.1,.1],[.2,.2]]);
    lat(t,M,-.62,.4,3.31,1.1,2.9,{key:'door',n:1});lat(t,M,.62,.4,3.31,1.1,2.9,{key:'door',n:1});beam(t,M,15,3.95,4.2,.36);
    fret(t,M,14.7,.5,4.45,.95);
    t.at(0,4.9,0,0,u=>roof(u,M,.1,9.2,6,6,2.8,1.9,{wa:7.7,wb:4.4,back:0}))});
  // name board under the middle roof
  q.at(0,5.6,4.95,0,t=>{t.add(M.gold,new T.BoxGeometry(6.4,2.2,.2),0,1.3,0,0,.16);t.add(M.pic,(()=>{const g=new T.PlaneGeometry(6.1,1.9),u=g.attributes.uv;for(let j=0;j<4;j++)u.setXY(j,u.getX(j),u.getY(j)*.293+.707);return g})(),0,1.3,.125,0,.16)});
  // top tower with the dragon ridge
  q.at(0,14,-3,0,t=>{t.box(M.white,0,-.4,0,9.6,4.8,5);for(const x of bays(9.2,3))col(t,M,x,.2,2.9,3.3,.18);for(const x of[-3.07,0,3.07])lat(t,M,x,.95,2.5,1.8,2.1);beam(t,M,9.6,3.35,2.9,.34);fret(t,M,9.4,.3,3.15,.85);t.at(0,4.3,0,0,u=>roof(u,M,.1,6.6,4.4,3.7,0,2.9,{wa:4.9,wb:2.9,lift:1.2,dragon:1.15}))});
})}
function flank(k,M,s){at(k,s*.198,R,q=>{const w=15.6,X=[-5.2,0,5.2];
  q.wall(M.white,0,0,1.4,w,5.2,X.map(x=>({x,y:.02,w:3.5,h:4.1,arch:1})),.55);q.box(M.white,0,0,-5,w,9.8,9.6);
  for(const x of X){const g=new T.TorusGeometry(1.86,.11,5,16,Math.PI);q.add(M.red,g,x,2.37,1.42);for(const m of[-1,1])q.box(M.red,x+m*1.86,0,1.42,.22,2.4,.22);lat(q,M,x,x?.95:.06,-.2,x?2.3:2.1,x?2.2:3.2,x?{}:{key:'door',n:2});q.box(M.floor,x,-.01,.5,3.5,.05,1.8);if(x)q.pot(x-1.1,0,.75,1);lantern(q,M,x,3.55,1.1,.9)}
  for(const x of bays(w-.5,3))q.box(M.red,x,0,1.5,.42,5.2,.32);q.mould(M.cream,0,5,1.4,w+.2,[[.06,0],[.12,.12],[.34,.24],[.38,.42]]);q.box(M.white,0,5,.4,w,.42,2.6);
  for(const x of bays(w-.8,6)){col(q,M,x,5.4,1.25,3.9,.18)}for(const x of bays(w-.8,12))q.box(M.white,x,5.45,1.5,.12,.95,.12);q.box(M.white,0,6.35,1.5,w-.4,.14,.2).box(M.green,0,5.65,1.5,w-.8,.5,.07);
  for(const x of bays(w-.8,6).slice(0,6)){const c=x+(w-.8)/12;lat(q,M,c,6.15,-.2,1.6,2.3)}q.dentils(M.cream,0,4.86,1.42,w,0,.13);for(const m of[-1,1]){q.downpipe(m*(w/2-.12),0,1.62,9.4,0xb9b2a4);q.box(M.white,m*(w/2+.1),-.02,-3.6,.24,.5,7.8)}beam(q,M,w-.4,8.9,1.25,.34);
  q.at(0,9.9,-2.2,0,t=>roof(t,M,.1,9.3,5.4,6.3,0,3.3,{wa:7.5,wb:3.8,lift:1,dragon:.75,back:0}))});
  // link wall with a moon gate
  at(k,s*.292,R,q=>{q.wall(M.white,0,0,.6,3.6,4.2,[{x:0,y:.3,w:2.2,h:2.2,arch:1}],.4);q.box(M.dark,0,0,-.4,3.4,4,.1).box(M.white,0,4.2,.4,3.7,.25,.9);q.add(M.red,new T.TorusGeometry(1.2,.1,5,20),0,1.4,.6).box(M.roof,0,4.45,.4,3.8,.22,1.2).box(M.green,0,4.67,.4,3.8,.2,.4)});
  // bell tower
  at(k,s*.345,R-1.2,q=>{q.box(M.white,0,-1,-.2,7,5.6,7);for(const[i,y,b,h]of[[0,0,3.4,4.6],[1,5.7,2.7,3.8],[2,10.5,2,3.2]])q.at(0,y,-.2,0,t=>{if(i)t.box(M.white,0,-.3,0,b*2,.6,b*2).box(M.dark,0,.3,0,b*1.5,h-.4,b*1.5);for(let r=0;r<4;r++)t.at(0,0,0,r*Math.PI/2,u=>{for(const x of i?[-b,-b/3,b/3]:[-b])col(u,M,x+.15,0,b-(i?.15:-.1),h,i?.17:.24);if(i){u.box(M.white,0,1,b,b*2,.12,.14).box(M.green,0,.42,b,b*2-.3,.45,.06)}else if(r!=2){lat(u,M,0,1,3.3,2.4,2.4);u.mould(M.cream,0,3.75,3.3,6.8,[[.04,0],[.12,.12],[.18,.2]]);u.box(M.red,0,0,3.34,6.9,.5,.1)}beam(u,M,b*2+.3,h-.5,b,.3)});
      if(i==1)t.lathe(M.gold,0,1.5,0,[[.75,0],[.62,.25],[.52,.9],[.4,1.25],[.001,1.35]],16);const v=b+1.75,n=i<2?[2.7,2][i]+.1:0;t.at(0,h+.3,0,0,u=>roof(u,M,.1,v,v,n,n,i<2?1.35:2.4,{wa:b+.3,wb:b+.3,lift:.85,top:0}))});q.lathe(M.gold,0,16.3,-.2,[[.34,0],[.2,.2],[.42,.5],[.3,.85],[.1,1.05],[.16,1.3],[.001,1.9]],10)})}
function podium(k,M){const a=.36,r0=86.6,r1=104,sh=(p,q,x)=>{const s=new T.Shape();s.absarc(0,0,q,Math.PI/2-x,Math.PI/2+x,false);s.absarc(0,0,p,Math.PI/2+x,Math.PI/2-x,true);return s},ex=(m,p,q,x,y,h)=>{const g=new T.ExtrudeGeometry(sh(p,q,x),{depth:h,bevelEnabled:false,curveSegments:18});g.rotateX(-Math.PI/2);k.add(m,g,0,y,75)};
  ex(M.white,r0,r1,a,-4,F+3.7);ex(M.stone,r0-.22,r1,a,F-.3,.3);ex(M.red,r0-.1,r0+.2,a,F-.75,.3);
  const N=22,p=i=>{const t=-a+2*a*i/N;return[(r0+.15)*Math.sin(t),F,75-(r0+.15)*Math.cos(t)]};
  for(let i=0;i<N;i++){const u=p(i),v=p(i+1),m=[(u[0]+v[0])/2,(u[2]+v[2])/2],t=-a+2*a*(i+.5)/N;if(Math.abs(m[0])<5.4)continue;rail(k,M,u,v,1.5);k.at(m[0],0,m[1],-t,q=>{const y=G(m[0],m[1]),h=F-1-y;q.box(M.red,-1.35,y-1,.14,.3,h+1.1,.24);if(h>1.2)q.box(M.cream,.15,y+.5,.16,2.1,h-.7,.06).box(M.white,.15,y+.66,.2,1.8,h-1.02,.06);q.box(M.stone,0,y-1,.2,2.9,1.3,.3)})}
  // end faces of the terrace: store windows, a service door, pilasters
  for(const s of[-1,1])k.at((r0+8.6)*Math.sin(s*a),0,75-(r0+8.6)*Math.cos(a),-s*a+s*Math.PI/2,q=>{const y=s<0?1:4.2;if(s<0){for(const x of[-6.2,-1.2,3.4])lat(q,M,x,3,0,1.5,1.5);lat(q,M,6.4,y-.3,0,1.1,2.3,{key:'door',n:1});q.aircon(1.2,3.2,.02).downpipe(4.9,-1,.1,6.6,0xb9b2a4)}for(let x=-8.4;x<8.6;x+=2.8)q.box(M.red,x,-3,.05,.3,F+2.3,.16);q.box(M.red,0,F-.75,.02,17,.3,.14)});
  // grand stair, two flights with a landing, carved slab in the middle
  const n=36,d=.31;let z=-11.7+n*d+1.6;const st=[];for(let i=0;i<n;i++){if(i==n/2)z-=1.6;z-=d;const y=(i+1)*F/n;k.box(M.stone,0,y-F/n-(i<3?1:.1),z+(i==n/2-1?-.8:0)+d/2,9.4,F/n+(i<3?1:.1),i==n/2-1?d+1.6:d+.05);if(!i||i==n/2-1||i==n/2||i==n-1)st.push([y,z+d/2])}
  const[b0,b1,b2,b3]=st;for(const s of[-1,1]){const side=new T.Shape();[[-b0[1]-.7,-1.5],[-b0[1]-.7,.35],[-b1[1],F/2+.2],[-b2[1],F/2+.25],[-b3[1],F+.02],[-b3[1]+.6,F+.02],[-b3[1]+.6,-1.5]].forEach((q,i)=>i?side.lineTo(...q):side.moveTo(...q));const g=new T.ExtrudeGeometry(side,{depth:.6,bevelEnabled:false});g.rotateY(Math.PI/2);k.add(M.white,g,s*4.9-.3,0,0);
    rail(k,M,[s*4.9,.3,b0[1]+.4],[s*4.9,F/2+.2,b1[1]],1.4);rail(k,M,[s*4.9,F/2+.22,b1[1]-.1],[s*4.9,F/2+.25,b2[1]],1.4);rail(k,M,[s*4.9,F/2+.25,b2[1]],[s*4.9,F+.02,b3[1]],1.4)}
  for(const[p,q]of[[b0,b1],[b2,b3]]){const L=Math.hypot(q[1]-p[1],q[0]-p[0]);k.add(M.stone,new T.BoxGeometry(1.9,.24,L+.2),0,(p[0]+q[0])/2+.04,(p[1]+q[1])/2,0,Math.atan2(q[0]-p[0],p[1]-q[1]));for(const m of[-1,1])k.add(M.stone,new T.BoxGeometry(.16,.34,L+.2),m*.9,(p[0]+q[0])/2+.06,(p[1]+q[1])/2,0,Math.atan2(q[0]-p[0],p[1]-q[1]));for(let i=0;i<5;i++){const t=(i+.5)/5;k.add(M.stone,new T.TorusGeometry(.4,.07,5,12,4.6),(i%2-.5)*.5,p[0]+(q[0]-p[0])*t+.17,p[1]+(q[1]-p[1])*t,0,Math.atan2(q[0]-p[0],p[1]-q[1])-Math.PI/2)}}
  for(const s of[-1,1])lion(k,M,s*6.6,G(s*6.6,1.2),1.2,s);
}
// stone guardian lion on a plinth
const lion=(k,M,x,y,z,s)=>k.at(x,y,z,-s*.12,q=>{const S=(r,a,b,c,sx=1,sy=1,sz=1)=>q.add(M.stone,new T.SphereGeometry(r,10,7).scale(sx,sy,sz),a,b,c);q.box(M.stone,0,-1.2,0,1.5,1.45,2).box(M.red,0,.25,0,1.3,.5,1.8).box(M.stone,0,.75,0,1.45,.2,1.95);S(.5,0,1.35,-.4,1,.95,1.1);S(.45,0,1.75,.1,1,1.35,.85);S(.42,0,2.55,.35,1.1,1,1);S(.52,0,2.5,.12,1.1,1.1,.7);S(.22,0,2.42,.72,1.3,.8,1);for(const m of[-1,1]){q.cyl(M.stone,m*.27,.95,.55,.15,1,.15,7);S(.18,m*.27,1.02,.7,1,.6,1.3);S(.1,m*.36,2.9,.2)}S(.24,s*.3,1.1,.8);S(.2,0,1.8,-.9,.8,1.8,.8);S(.13,0,2.52,.82,1.3,.8,.8);for(const m of[-1,1])S(.07,m*.17,2.68,.72);for(let i=0;i<22;i++){const a=i/11*Math.PI,b=i<11?0:1;if(!b&&Math.cos(a)<-.8)continue;q.add(M.stone,new T.IcosahedronGeometry(.17,0),Math.sin(a)*(.52+b*.05),2.48+Math.cos(a)*(.5-b*.02),.3-b*.28)}});

// karst wall of Gunung Tasek, bent along the same arc: deep vertical flutes, bulges that hang over ledges, a ragged crown
const crest=x=>38+30*Math.exp(-(((x+15)/21)**2))+17*Math.exp(-(((x-25)/14)**2))-16*sm(Math.min(1,Math.max(0,(Math.abs(x)-40)/24)));
function cliff(k,M,nu,nt,full){const E=[];let W=0,px=0,pr=0;for(let i=0;i<=900;i++){const f=i/900*Math.PI*2,c=Math.cos(f),s=Math.sin(f),x=Math.sign(c)*Math.abs(c)**.55*61,r=127-Math.sign(s)*Math.abs(s)**.55*25;if(i)W+=Math.hypot(x-px,r-pr)*(r<127?1:.24);E.push([W,x,r,x/61,(127-r)/25]);px=x;pr=r}
  const U=[];for(let i=0,j=0;i<nu;i++){const w=W*i/nu;while(E[j+1][0]<w)j++;const t=(w-E[j][0])/(E[j+1][0]-E[j][0]||1);U.push([1,2,3,4].map(q=>E[j][q]+(E[j+1][q]-E[j][q])*t))}
  const g=[],p=[],ix=[];for(let j=0;j<=nt;j++){g.push([]);const t=j/nt,dome=Math.max(0,(t-.8)/.2),sc=t<.8?1-.09*t:.928*Math.max(0,Math.cos(dome*Math.PI/2))**.8,hy=t<.8?t/.8*.88:.88+.12*Math.sin(dome*Math.PI/2);
    for(const[x0,r0,ca,sa]of U){let y=hy*(crest(x0)+5)-5,x=x0*sc,r=127+(r0-127)*sc;
      if(full){const e=1-Math.max(0,(t-.9)/.1),wp=vn(x0*.07,y*.05,r0*.07+4),u=x0+r0*.7+wp*5,v=x0*.4-r0,big=vn(u*.075,y*.03,v*.075),c1=Math.max(0,1-Math.abs(vn(u*.17,y*.022,v*.17+7))/.2),c2=Math.abs(vn(u*.62,y*.05,v*.4+2)),c3=vn(u*1.7,y*.22,v*1.2),st=y/13+1.1*vn(x0*.05,2.5,r0*.05)+.12*c3,fr=st-Math.floor(st),amp=.55+.75*hs(Math.floor(st),Math.floor((x0+61)/17),3),bul=(sm(Math.min(1,fr/.82))*(fr>.82?1-sm((fr-.82)/.18):1))*3.4*amp;
        let d=e*(big*3.6-c1*2.6-c2*1.5+c3*.5+bul-.6);if(Math.abs(x0)<11&&y<F+13&&sa>0)d=Math.min(d,-6.5);else if(y<F+9&&sa>0)d=Math.min(d,.8);x+=ca*d*.7;r-=sa*d;y+=e*(c3*.35+vn(u*.2,9,v*.2)*2.2*t+(fr>.82?-.9*amp:0))+(1-e)*vn(x*.3,r*.3,1)*2}
      const th=x/112,q=[r*Math.sin(th),y,75-r*Math.cos(th)];g[j].push(q);p.push(...q)}}
  for(let j=0;j<nt;j++)for(let i=0;i<nu;i++){const l=(i+1)%nu,a=j*nu;ix.push(a+i,a+nu+i,a+nu+l,a+i,a+nu+l,a+l)}const o=geo(p);o.setIndex(ix);o.computeVertexNormals();g.n=o.attributes.normal;k.add(M.rock,o);return g}
// leaf cards: n planes crossing at c, size s; the right half of the picture is hanging creeper
const LC={p:[],n:[],u:[]},card=(c,X,Y,N,h)=>{const a=h?.52:.01,b=h?.99:.49,V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[c.map((v,q)=>v+X[q]*i+Y[q]*j),[i<0?a:b,j<0?.01:.99]]);for(const i of[0,1,2,0,2,3]){LC.p.push(...V[i][0]);LC.u.push(...V[i][1]);LC.n.push(...N)}};
const bush=(c,s,n=4)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,t=(rnd()-.5)*1.1,w=s*(.8+rnd()*.5),C=Math.cos(a),S=Math.sin(a);card([c[0]+(rnd()-.5)*s*.5,c[1]+s*.35+(rnd()-.5)*s*.4,c[2]+(rnd()-.5)*s*.5],[C*w,0,S*w],[-S*Math.sin(t)*w,Math.cos(t)*w,C*Math.sin(t)*w],[C*.3-S*.25,.85,S*.3+C*.25+.2])}};
const vine=(c,o,w,l)=>{const a=Math.atan2(o[0],o[2])+(rnd()-.5)*.7,C=Math.cos(a),S=Math.sin(a);card([c[0]+S*.55,c[1]-l/2+.3,c[2]+C*.55],[C*w/2,0,-S*w/2],[S*.3,l/2,C*.3],[S*.6,.55,C*.6],1)};
function green(k,M,g,nt){const nu=g[0].length,nr=g.n,A=(j,i)=>{const q=j*nu+i;return[nr.getX(q),nr.getY(q),nr.getZ(q)]};let tr=0,vi=0;for(let q=0;q<26000;q++){const j=5+(rnd()*(nt-5)|0),i=rnd()*nu|0,a=g[j][i],n=A(j,i);if(a[1]<13&&n[2]>0||a[1]<4||Math.hypot(a[0]-TOP[0],a[2]-TOP[2])<5.5||Math.abs(a[0]-TOP[0])<9&&a[2]>TOP[2]&&a[1]>TOP[1]-3.5)continue;
    if(j>nt*.8){if(n[1]>.25&&tr<225){tr++;bush([a[0],a[1]+.5,a[2]],1.7+rnd()*1.9,5)}}
    else if(n[1]>.42&&rnd()<.22)bush(a,.7+rnd()*1.2,4);else if(n[1]>.12&&rnd()<.03)bush(a,.5+rnd()*.6,3);
    else if(n[1]<-.12&&n[2]>0&&rnd()<.12&&a[1]>19){if(rnd()<.55){const h=1.2+rnd()*3.6;for(let m=0;m<2;m++)k.add(M.rock,new T.ConeGeometry(.16+rnd()*.38,h*(.5+rnd()*.6),5,1,true),a[0]+(rnd()-.5)*1.6,a[1]-h*.25,a[2]+(rnd()-.5)*.8,0,Math.PI)}else if(vn(a[0]*.11,a[1]*.09,5)>.12&&vi<90){vi++;vine([a[0],a[1]+1,a[2]],n,1.2+rnd()*1.6,2.5+rnd()*5)}}
    else if(j>nt*.62&&rnd()<.02&&n[2]>-.2&&vn(a[0]*.1,2,8)>.2&&vi<150){vi++;vine(a,n,1.4+rnd()*1.8,3+rnd()*6)}}}
// the place of the small pavilion: the point of the upper edge with the freest look over the front, not under a higher rock
let TOP=[0,0,0];function crown(g){let b=null,m=-1e9;const L=[];for(let j=36;j<47;j++)for(const q of g[j])L.push(q);for(const q of L){if(q[2]<-62||Math.abs(q[0])>40)continue;let hi=q[1],back=0;for(const o of L){const d=Math.hypot(o[0]-q[0],o[2]-q[2]);if(d<3.6)hi=Math.max(hi,o[1]);else if(o[2]>q[2]-1&&d<30)back=Math.max(back,o[1]-q[1])}const v=hi-3*(hi-q[1])-2.5*back+.12*q[2];if(v>m){m=v;b=[q[0],hi+.1,q[2]]}}return b}
function pond(k,M,x,z,w,d,gaps=[]){let hi=-99,lo=99;for(const a of[-1,1])for(const b of[-1,1]){const g=G(x+a*w/2,z+b*d/2);hi=Math.max(hi,g);lo=Math.min(lo,g)}const y=hi+.25,b=lo-.6;
  for(const s of[-1,1])k.box(M.stone,x,b,z+s*(d/2-.25),w,y-b,.5).box(M.stone,x+s*(w/2-.25),b,z,.5,y-b,d-1);k.box(M.water,x,y-.6,z,w-.9,.3,d-.9);
  const e=(p,q)=>rail(k,M,p,q,2.1),X=w/2-.25,Z=d/2-.25,c=[[x-X,y,z-Z],[x+X,y,z-Z],[x+X,y,z+Z],[x-X,y,z+Z]];for(let i=0;i<4;i++)e(c[i],c[(i+1)%4]);
  for(let i=0;i<w*d/9;i++){const a=x+(rnd()-.5)*(w-2.4),q=z+(rnd()-.5)*(d-2.4),r=.28+rnd()*.35;if(gaps.some(t=>Math.hypot(a-t[0],q-t[1])<4.4))continue;const l=y-.27+rnd()*.05;k.add(M.pad,new T.CircleGeometry(r,8,0,5.7).rotateX(-Math.PI/2),a,l,q,rnd()*6);if(i%4==0){for(let m=0;m<5;m++)k.add(M.pink,new T.ConeGeometry(.09,.32,4),a+Math.cos(m*1.257)*.11,l+.32,q+Math.sin(m*1.257)*.11,0,Math.sin(m*1.257)*.5,-Math.cos(m*1.257)*.5);k.cyl(M.pad,a,l,q,.02,.2,.02,3)}}return y}
// six-sided two-tier pavilion with a pointed roof
function hexa(k,M,x,y,z,r,h,two=1){k.at(x,y,z,0,q=>{q.cyl(M.stone,0,-1.6,0,r*1.2,2,r*1.2,6);const tier=(y0,r0,h0,r1,hr,pt)=>{for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;col(q,M,Math.sin(a)*r0,y0,Math.cos(a)*r0,h0,.17);q.at(0,y0,0,i*Math.PI/3,t=>{const ap=r0*.866;beam(t,M,r0,h0-.5,ap,.22);if(i%3)t.box(M.white,0,.75,ap,r0-.3,.1,.14).box(M.green,0,.25,ap,r0-.3,.42,.06);
      const o=[],e=[],s=[],W=r1*.5,N=10,f=(u,v)=>{const w=pt?.02:r0*.36,x=W+(w-W)*v,c=Math.abs(u)**4*.7*(1-v)**2;return[u*x,hr*(.4*v+.6*v*v)+c+(Math.round((u+1)*N/2)%2?.07:0),(r1*.866)+((pt?.02:r0*.62)-r1*.866)*v+c*.3]};for(let a2=0;a2<N;a2++){const u=-1+2*a2/N,v=u+2/N;for(let j=0;j<4;j++)quad(o,f(u,j/4),f(v,j/4),f(v,j/4+.25),f(u,j/4+.25));const p=f(u,0),w=f(v,0);quad(e,[p[0],p[1]-.2,p[2]],[w[0],w[1]-.2,w[2]],w,p);quad(s,[u*r0*.45,-.1,ap],[v*r0*.45,-.1,ap],[w[0],w[1]-.18,w[2]],[p[0],p[1]-.18,p[2]])}
      t.at(0,h0+.2,0,0,b=>b.add(M.roof,geo(o)).add(M.green,geo(e)).add(M.red,geo(s)));const c=v=>{const a=f(1,v);return[a[0],a[1]+h0+.28,a[2]]},l=c(0);tube(t,M.green,[c(1),c(.66),c(.33),l,[l[0]+.18,l[1]+.4,l[2]+.3]],.09,7,4)})}};
  tier(.4,r,h,r*1.55,two?.9:2.1,!two);if(two)tier(.4+h+.7,r*.66,h*.6,r*1.15,1.9,1);const T0=two?.4+h+.7+h*.6+1.9:.4+h+2.1;q.lathe(M.gold,0,T0+.1,0,[[.2,0],[.3,.3],[.1,.55],[.16,.8],[.001,1.3]],8);lantern(q,M,0,h-.35,0,1)})}
function wing(k,M,x,z,w,d,y,ry){const n=Math.round(w/3.6),X=bays(w-.4,n);k.at(x,y,z,ry,q=>{q.box(M.stone,0,-4,0,w+.2,4.22,d).box(M.floor,0,.2,d/2-.95,w,.04,1.8).box(M.stone,0,-.14,d/2+.3,2.6,.16,.7).box(M.stone,0,-.3,d/2+.6,3,.16,.8).box(M.stone,0,-.5,d/2+.9,3.4,.2,.8).box(M.white,0,.2,-1,w,7.4,d-2);for(const c of X){col(q,M,c,.2,d/2-.35,6.6,.22)}beam(q,M,w,6.5,d/2-.35,.34);q.box(M.white,0,3.6,d/2-1.2,w,.35,2.2).box(M.red,0,3.55,d/2-.12,w,.14,.1).box(M.white,0,4.75,d/2-.2,w-.4,.12,.16).box(M.green,0,4.1,d/2-.2,w-.4,.45,.06);
    for(let i=0;i<n;i++){const c=(X[i]+X[i+1])/2,m=i==n>>1;lat(q,M,c,m?.25:1.05,d/2-2,m?1.9:1.8,m?2.9:1.8,m?{key:'door',n:2}:{});lat(q,M,c,4.5,d/2-2,1.8,1.7);if(!m)lantern(q,M,c,3,d/2-.6,.8)}
    for(const s of[-1,1])q.at(s*w/2,0,-1,s*Math.PI/2,t=>{const D=d-2,m=D>7?3:1;for(let i=0;i<m;i++)for(const u of[1.2,4.7])lat(t,M,(i-(m-1)/2)*D/m,u,0,Math.min(1.7,D*.3),1.7);t.mould(M.cream,0,3.75,0,D+.2,[[.04,0],[.13,.13],[.17,.3]]);t.mould(M.cream,0,7.1,0,D+.2,[[.04,0],[.14,.14],[.22,.32]]);t.box(M.red,0,.2,.03,D+.1,.55,.1).downpipe(-D/2+.3,0,.1,7.3,0xb9b2a4);if(m>1)t.aircon(D/6,4.1,.02).aircon(-D/6-.3,.75,.02);t.box(M.stone,0,-.3,.55,D,.36,.5)});
    q.at(0,0,1-d/2,Math.PI,t=>{t.at(0,0,0,0,b=>{const m=Math.max(1,Math.round(w/4.2));for(let i=0;i<m;i++)for(const u of[1.2,4.7])lat(b,M,(i-(m-1)/2)*w/m,u,1,1.6,1.7);b.mould(M.cream,0,3.75,1,w+.2,[[.04,0],[.13,.13],[.17,.3]]);b.mould(M.cream,0,7.1,1,w+.2,[[.04,0],[.14,.14],[.22,.32]]);b.box(M.red,0,.2,1.03,w+.1,.55,.1);if(m>1)for(const c of[-w/4,w/4])b.aircon(c,4,1.02).downpipe(c+1,0,1.1,7.2,0xb9b2a4)})});q.at(0,7.7,0,0,t=>roof(t,M,.1,w/2+1.4,d/2+1.3,Math.max(.8,w/2-d/2+1.6),0,3.2,{lift:.9,wa:w/2,wb:d/2,V:2,pitch:.66}))})}
// three-bay gateway over the entrance drive
function gateway(k,M){const x=27.3,z=60,y=G(x,z);k.at(x,y,z,.085,q=>{const P=[-6.3,-3.6,3.6,6.3];for(const p of P){const b=Math.abs(p)<4,h=b?7.2:5.2;q.box(M.stone,p,-1,0,1,1.9,1.1).box(M.stone,p,.9,0,.85,.16,.95).box(M.red,p,1,0,.55,h-1,.6);q.box(M.gold,p,1.2,0,.6,.1,.65);if(b)for(const s of[-1,1])face(q,M,'scroll',p,1.7,s*.312,.46,3,1,s<0?Math.PI:0)}
  q.box(M.white,0,5.1,0,7.2,2.2,.42).box(M.red,0,5,0,7.2,.22,.5);for(const s of[-1,1]){const r=s<0?Math.PI:0;face(q,M,'name',0,5.75,s*.24,4.6,1.35,1,r);face(q,M,'latin',0,5.25,s*.24,3.4,.44,1,r);for(const m of[-1,1]){face(q,M,'beam',m*2.95,5.4,s*.24,1.2,1.5,1,r);face(q,M,'beam',m*4.95,4.1,s*.2,2.6,.6,1,r)}}
  for(const m of[-1,1]){q.box(M.white,m*4.95,3.7,0,2.6,1.4,.34).box(M.red,m*4.95,3.55,0,2.6,.18,.42);q.at(m*5.3,5.2,0,0,t=>roof(t,M,.1,2.2,1.2,1.5,0,1.1,{lift:.5,wa:1.6,wb:.4,pitch:.48}));lantern(q,M,m*2.6,4.3,.1,1)}
  q.at(0,7.4,0,0,t=>roof(t,M,.1,5.2,1.7,3.8,0,1.7,{lift:.8,wa:4.1,wb:.5,pitch:.5,dragon:.6}))});
  // low wall to the exit drive
  const a=20.4,b=-13;for(let i=0;i<10;i++){const u=a+(b-a)*i/10,v=a+(b-a)*(i+1)/10,m=(u+v)/2,g=G(m,60);k.box(M.white,m,g-.8,60,u-v,1.9,.3).box(M.roof,m,g+1.1,60,u-v,.16,.6).box(M.green,m,g+1.26,60,u-v,.12,.2).box(M.red,u,g-.8,60,.45,2.3,.45)}
  for(const c of[-14,-24.6]){const g=G(c,60);k.box(M.white,c,g-1,60,1.1,4,1.1).box(M.red,c,g+2.2,60,1.16,.3,1.16);k.at(c,g+3,60,0,q=>q.cyl(M.green,0,0,0,.95,.14,.95,4).hip(M.roof,0,.1,0,1.1,1.1,.7,.25)).add(M.lamp,new T.SphereGeometry(.2,8,6),c,g+4,60)}}
function court(k,M){const o=[],n=20,m=9,f=(i,j)=>{const x=-20.5+41*i/n,z=3+18.6*j/m;return[x,G(x,z)+.13,z]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(o,f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j));k.add(M.pave,geoUV(o));const rim=(x,z,w,d,c)=>{for(let i=0;i<c;i++){const X=w>d?x-w/2+w*(i+.5)/c:x,Z=w>d?z:z-d/2+d*(i+.5)/c;k.box(M.stone,X,G(X,Z)-.4,Z,w>d?w/c+.02:w,.62,w>d?d:d/c+.02)}};rim(-20.5,12.3,.3,18.6,8);rim(20.5,12.3,.3,18.6,8);for(const s of[-1,1])rim(s*13,3,15,.3,6);rim(0,21.6,41,.3,16);
  // bronze joss urn under its own small roof
  k.at(0,G(0,16)+.1,16,0,q=>{q.box(M.stone,0,-.3,0,2.2,.6,2.2);q.lathe(M.bronze,0,.75,0,[[.3,0],[.75,.2],[.85,.6],[.7,.85],[.9,.95],[.9,1.05],[.7,1.05]],16);for(let i=0;i<3;i++)q.cyl(M.bronze,Math.sin(i*2.09)*.5,.3,Math.cos(i*2.09)*.5,.1,.6,.13,6);for(let i=0;i<4;i++)q.cyl(M.bronze,i&1?.72:-.72,1.75,i&2?.72:-.72,.07,1.3,.07,6);q.at(0,3.15,0,0,t=>roof(t,M,.1,1.4,1.4,.15,.15,.95,{lift:.4,wa:.8,wb:.8,top:0,pitch:.3}));q.lathe(M.gold,0,4.15,0,[[.14,0],[.2,.2],[.001,.6]],8);for(let i=0;i<9;i++)q.cyl(M.red,(rnd()-.5)*.8,1.7,(rnd()-.5)*.8,.018,.6,.018,3)});
  // potted shrubs, clipped trees and stone lamps
  const pot=(x,z,s)=>{const y=G(x,z)+.1;k.lathe(M.cream,x,y,z,[[.2*s,0],[.34*s,.12*s],[.42*s,.5*s],[.5*s,.56*s],[.42*s,.6*s]],10);bush([x,y+.75*s,z],.55*s,5)};for(const s of[-1,1]){for(const x of[7.5,10.5,13.5,16.5,19])pot(s*x,3.9,1.1);for(const z of[8,12,16,20])pot(s*19.6,z,1)}
  for(const s of[-1,1])for(const[x,z]of[[9.5,12],[15,17]]){const y=G(s*x,z);k.cyl(M.stone,s*x,y-.2,z,1.3,.65,1.3,12).cyl(M.bark,s*x,y,z,.11,1.9,.07,6);for(const[a,b,c,r]of[[0,2.3,0,1.05],[.7,1.7,.2,.6],[-.6,1.9,-.3,.6],[.1,2.9,0,.7]])bush([s*x+a,y+b-.3,z+c],r*.95,7)}
  for(const s of[-1,1])for(const z of[7,21]){const x=s*5.6,y=G(x,z);k.box(M.stone,x,y-.3,z,.7,.6,.7).cyl(M.stone,x,y+.3,z,.16,1.2,.14,6).box(M.stone,x,y+1.5,z,.62,.12,.62).box(M.lamp,x,y+1.62,z,.4,.4,.4).add(M.stone,new T.ConeGeometry(.6,.42,4),x,y+2.22,z,Math.PI/4)}
  // notice boards, benches, floodlights, bins
  for(const s of[-1,1]){let x=s*17.2,z=6.2,y=G(x,z)+.1;k.at(x,y,z,-s*.5,q=>{for(const m of[-1,1])q.box(M.red,m*1.15,0,0,.1,2.3,.1);q.box(M.red,0,.85,0,2.4,1.3,.1).box(M.roof,0,2.3,0,2.8,.1,.7).box(M.green,0,2.4,0,2.8,.12,.16);for(let i=0;i<6;i++)q.box(i%3?M.white:M.cream,-.85+(i%3)*.82,.95+(i>2)*.6,.055,.6,.48,.012)});
    for(const zz of[10,14.5]){x=s*17.6;y=G(x,zz)+.1;k.box(M.stone,x,y+.4,zz,.5,.1,1.7).box(M.stone,x,y,zz-.6,.4,.4,.16).box(M.stone,x,y,zz+.6,.4,.4,.16)}
    for(const xx of[8.2,12.4]){y=G(s*xx,2.4);k.box(M.bronze,s*xx,y+.15,1.6,.34,.26,.2,0).box(M.glow,s*xx,y+.2,1.49,.26,.16,.02).box(M.bronze,s*xx,y-.2,1.6,.05,.4,.05)}
    x=s*6.6;y=G(x,5);k.cyl(M.pad,x,y,5.1,.22,.8,.26,10).cyl(M.bronze,x,y+.8,5.1,.28,.06,.2,10)}
  // path between the ponds
  const w=[];for(let i=0;i<9;i++){const z0=36.2+i*3/9,z1=z0+3/9+.01,e=(x,z)=>[x,G(x,z)+.14,z];for(let j=0;j<12;j++){const a=-15+j*38/12,b=a+38/12;quad(w,e(a,z1),e(b,z1),e(b,z0),e(a,z0))}}k.add(M.pave,geoUV(w))}

export function build(){seed=11;const k=new Kit(),M=P();LC.p=[];LC.n=[];LC.u=[];
  const g=cliff(k,M,192,47,1);TOP=crown(g);green(k,M,g,47);podium(k,M);centre(k,M);for(const s of[-1,1])flank(k,M,s);
  wing(k,M,-41.7,1.5,20.6,12.4,-.7,Math.PI/2);wing(k,M,35.5,-1,17.2,12,3,-Math.PI/2);wing(k,M,38.5,14.2,6.6,6.6,-.1,-Math.PI/2);
  court(k,M);const y=pond(k,M,4.3,29.3,36,13.4,[[4.3,29.3]]);pond(k,M,15.8,44.6,16.2,10.4);pond(k,M,-6.8,44.9,16,10.2);hexa(k,M,4.3,y,29.3,2.5,3.6);
  // the round base goes down into the rock, the floor lies over the highest stone below it
  hexa(k,M,TOP[0],TOP[1],TOP[2],2.5,3.8,0);k.cyl(M.stone,TOP[0],TOP[1]-9,TOP[2],3.4,7.6,3,6);lookout.at=[TOP[0],TOP[1]+.4,TOP[2]];gateway(k,M);
  {const o=geo(LC.p,LC.n);o.setAttribute('uv',new T.Float32BufferAttribute(LC.u,2));k.add(M.leaf,o)}return k.done()}
export function far(){const k=new Kit(),M=P();cliff(k,M,19,5,0);const b=(a,r,w,h,d)=>at(k,a,r,q=>q.box(M.white,0,-6,-d/2,w,h+6,d));
  b(0,R-2,19,6,9);b(0,R-1,15,11.5,8);b(0,R,9.6,18,6);at(k,0,R,q=>q.hip(M.roof,0,5.6,-2.7,20,12,3).hip(M.roof,0,12,-3,15.4,9,2.6).hip(M.roof,0,18.2,-3,9.6,5.4,3.2,1.5));
  for(const s of[-1,1]){b(s*.198,R-1.4,15.6,9.6,8);b(s*.345,R-3.5,6.6,15.4,6.6);at(k,s*.198,R,q=>q.hip(M.roof,0,9.9,-2.2,15.6,8,3.4,1.4));at(k,s*.345,R,q=>q.hip(M.roof,0,14,-.2,4,4,2.8,1.5))}
  k.box(M.white,0,-2,-17,64,8,10).box(M.stone,0,-1,-5.6,10,4.5,12);for(const[x,z,w,d,y,h]of[[-41.7,1.5,12.4,20.6,-.7,7.6],[35.5,-1,12,17.2,3,7.6]])k.box(M.white,x,y-3,z,w,h+3,d).hip(M.roof,x,y+h,z,d,w,3.2,1.3,Math.PI/2);
  k.box(M.water,4.3,-2,29.3,36,.6+1.2,13.4).box(M.red,27.3,G(27.3,60)-1,60,13,6.4,.5).hip(M.roof,27.3,G(27.3,60)+7,60,8,1,1.6,1,.085);return k.done(false)}
/*DEV*/if(globalThis.location?.search.includes('terr')){Kit.prototype.done=(d=>function(s){if(s===false)return d.call(this,s);const o=[],n=40,f=(i,j)=>{const x=-80+i*4,z=-85+j*4;return[x,G(x,z),z]};for(let i=0;i<n;i++)for(let j=0;j<n+2;j++)quad(o,f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j));this.add(mat.stone(0x7d8a55),geo(o));const g=d.call(this);g.position.y=6;const w=new T.Group();w.add(g);return w})(Kit.prototype.done)}
