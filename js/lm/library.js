// Perpustakaan Tun Razak, Jalan Panglima Bukit Gantang Wahab, matched to photographs from the road and from the lawn (2026): a tall block in square grey metal panels
// with a wall of blue glass and the name above it; in front of it a two-storey wing on a hollow curve with a red frieze of books, letters and readers, a grey
// entrance roof with slanting sides; on the road side a long stepped cascade with turquoise tiles and cypresses behind it. The drawings in the frieze are new ones in the same spirit.
// Local axes: +z = Jalan Panglima side (east), +x = north.
import {Kit,mat,T,night} from './kit.js';import {texture,color,positionLocal,normalLocal,select,abs,fract,floor,step,smoothstep,mix,float,sin,vec3} from 'three/tsl';import {fb,ns} from '../noise.js';import {slim,ball,hedge,cone} from './slimtree.js';
const SAG=4.4,HC=23,R=(HC*HC+SAG*SAG)/2/SAG,ZM=8.2,CZ=ZM+R,A=Math.asin(HC/R),NB=12,BA=2*A/NB,BW=2*R*Math.sin(BA/2); // the hollow curve: rise, half chord, radius, middle, centre; bays
const F1=3.9,F2=7.25,TP=9.15,TX=18,GX=11.2,TZ=2,TB=-11,T1=23,T2=24.4,GY=8.6,GT=21.9; // floors and top of the wing; tall block: half width, half width of the glass, front, back, tops, foot and head of the glass
const RAD=R*Math.cos(BA/2),bay=i=>(i-NB/2+.5)*BA,on=(a,n=0,t=0)=>[Math.sin(a)*(RAD-n)+Math.cos(a)*t,CZ-Math.cos(a)*(RAD-n)+Math.sin(a)*t]; // place on the curve: n metres towards the road, t along it
const CAS=[-3,50.4,-.148],cas=(x,z,w,d,h)=>{const c=Math.cos(CAS[2]),s=Math.sin(CAS[2]);return[CAS[0]+x*c+z*s,CAS[1]-x*s+z*c,w,d,CAS[2],h]};
const COLS=[[-6,16.1],[-2.1,16.1],[2.1,16.1],[6,16.1],[-6,11.6],[6,11.6]],LAMPS=[[-10.5,24.6],[10.5,24.6]];
export const info={id:'library',name:'Perpustakaan Tun Razak',cat:'civic',x:212.8,z:-392.6,ry:1.0271,hide:24,clear:27,label:27,
  solid:[[0,-4.5,2*TX,13],[0,0,2*HC+4,6],...Array.from({length:NB},(_,i)=>{const a=bay(i),mid=Math.abs(i-NB/2+.5)<2,[x,z]=on(a,-3.5-(mid?1.8:0));return[x,z,BW+.1,mid?5.4:7,-a]}),...[-1,1].map(s=>[s*(HC+1.5),5.4,3.2,16.2]),...COLS.map(([x,z])=>[x,z,.8,.8]),
    ...[2,3,8,9].map(i=>{const a=bay(i),[x,z]=on(a,1.55);return[x,z,BW,.9,-a,.6]}),cas(0,-1.1,33,8.4,3.2),[14.2,15.4,5.2,.9,0,.5]],enter:[0,10.6]};
// ---- metal panels: shallow open joints in a grid, a trace of rain below them
const M={},own=(k,f)=>M[k]??=f(),along=()=>select(abs(normalLocal.z).greaterThan(abs(normalLocal.x)),positionLocal.x,positionLocal.z);
const alu=(hex=0xbcc0c3,u=1.36,v=2.28)=>own('a'+hex+u,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.42,metalness:.35}),p=positionLocal,a=along().div(u),b=p.y.div(v),e=(q,s)=>smoothstep(float(.5).sub(float(.022).div(s)).sub(q.fwidth()),.5,fract(q).sub(.5).abs()).mul(smoothstep(.8,.2,q.fwidth())),id=fract(sin(floor(a.add(.5)).mul(12.9).add(floor(b).mul(78.2))).mul(437.5)),wall=step(abs(normalLocal.y),.5),run=fb(vec3(along().mul(1.6),p.y.mul(.1),0).xy);
  m.colorNode=color(hex).mul(id.mul(.07).add(.95)).mul(smoothstep(.55,.85,run).mul(.16).mul(wall).oneMinus()).mul(mix(float(1),float(.36),e(a.add(.5),u).max(e(b,v)).mul(wall)));return m});
// blue sun glass in a pale grid; in the evening the reading floors show through
const GU=GX*2/16,GV=(GT-GY)/11;
const curtain=()=>own('cw',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.09,metalness:.45}),p=positionLocal,a=p.x.add(GX).div(GU),b=p.y.sub(GY).div(GV),id=fract(sin(floor(a).mul(41.3).add(floor(b).mul(17.7))).mul(951.1)).toVar(),fl=floor(p.y.sub(GY).div(GV*2.75)),bay4=floor(a.div(3)),lit=step(.34,fract(sin(fl.mul(9.7).add(bay4.mul(3.1)).add(2)).mul(77.7))),sk=fb(p.xy.mul(.09));
  m.colorNode=mix(color(0x1f5f7c),color(0x4d9dbb),sk.mul(.75).add(p.y.sub(GY).div(GT-GY).mul(.3))).mul(id.mul(.2).add(.86));m.emissiveNode=mix(color(0xffd9a0),color(0xe4f0ff),step(.5,fract(fl.mul(.37)))).mul(night).mul(lit).mul(id.mul(.25).add(.38)).mul(fract(b.div(2.75)).mul(.5).add(.6));return m});
const wall=()=>mat.plaster(0xbfc5cd,.22),pale=()=>mat.plaster(0xd3d7dc,.16),frame=()=>mat.flat(0xdfe3e6,.45,.3),dark=()=>mat.flat(0x2a2e33,.6),steel=()=>mat.flat(0x9aa0a4,.4,.7),win=()=>own('win',()=>{const m=new T.MeshStandardNodeMaterial({color:0x1f4a60,roughness:.12,metalness:.3}),p=positionLocal,id=fract(sin(floor(p.x.div(BW)).mul(23.7).add(step(F1,p.y).mul(5.3))).mul(311.7));m.emissiveNode=color(0xffdca8).mul(night).mul(step(.25,id).mul(.42).add(.05)).mul(id.mul(.4).add(.7));return m}),lamp=()=>mat.lamp(0xfff0d6);
// ---- one sheet: name, three drawings of the frieze, spines of books, flags, notices
const CELL={name:[0,0,1536,150],f0:[0,160,256,250],f1:[256,160,256,250],f2:[512,160,256,250],books:[768,160,768,250],my:[0,420,220,120],pk:[230,420,220,120],ci:[460,420,220,120],note:[700,420,300,180],crest:[1010,420,150,170],leaf:[0,560,680,80],door:[0,650,1000,90]};
const S=1536,H=768;const sheet=()=>mat.picture('perpustakaantr',S,H,(c,w,h)=>{c.clearRect(0,0,w,h);const F=(q,x,y,a,b)=>{c.fillStyle=q;c.fillRect(x,y,a,b)},P=(q,...p)=>{c.fillStyle=q;c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](...a));c.fill()},at=(id,f)=>{const[x,y,a,b]=CELL[id];c.save();c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);f(a,b);c.restore()},RD='#8f3039';
  c.textAlign='center';c.textBaseline='middle';at('name',(a,b)=>{c.fillStyle='#34383d';c.font='bold 104px Arial, Helvetica, sans-serif';c.fillText('PERPUSTAKAAN TUN RAZAK',a/2,b/2+4,a-30)});at('door',(a,b)=>{c.fillStyle='#e6e9ec';c.font='bold 58px Arial, Helvetica, sans-serif';c.fillText('PERPUSTAKAAN TUN RAZAK',a/2,b/2+3,a-30)});
  const field=(a,b)=>{F('#d8d2c5',0,0,a,b);for(let i=0;i<60;i++){const x=(i*61.7)%a,l=12+(i*37)%90;c.fillStyle=$c(["rgba(86,80,72,",0,")"],.05+(i%5)*.02);c.fillRect(x,0,2+i%4*2,l)}c.strokeStyle='#96343d';c.lineWidth=26;c.strokeRect(0,0,a,b);c.strokeStyle='rgba(40,10,14,.35)';c.lineWidth=3;c.strokeRect(14,14,a-28,b-28)};
  // letter A, a pencil across a set square
  at('f0',(a,b)=>{field(a,b);c.strokeStyle=RD;c.lineWidth=11;c.beginPath();c.moveTo(38,122);c.lineTo(70,40);c.lineTo(102,122);c.moveTo(50,94);c.lineTo(90,94);c.stroke();P(RD,[122,205],[222,205],[222,100]);P('#d8d2c5',[176,188],[205,188],[205,156]);c.save();c.translate(136,132);c.rotate(-.72);F(RD,-92,-12,158,24);P(RD,[66,-12],[96,0],[66,12]);F('#d8d2c5',52,-12,5,24);c.restore()});
  // open book with a tassel
  at('f1',(a,b)=>{field(a,b);P(RD,[36,86],[60,66],[118,84],[126,98],[134,84],[192,66],[204,86],[204,188],[136,204],[126,212],[116,204],[36,188]);c.strokeStyle='#d8d2c5';c.lineWidth=5;c.beginPath();c.moveTo(126,100);c.lineTo(126,204);c.stroke();for(let i=0;i<3;i++){c.beginPath();c.moveTo(54,108+i*24);c.lineTo(108,120+i*24);c.moveTo(144,120+i*24);c.lineTo(188,108+i*24);c.stroke()}c.strokeStyle=RD;c.lineWidth=8;c.beginPath();c.moveTo(186,60);c.quadraticCurveTo(222,40,222,92);c.stroke();P(RD,[212,92],[232,92],[236,136],[208,136])});
  // a reader at a table with a stack of books
  at('f2',(a,b)=>{field(a,b);c.fillStyle=RD;c.beginPath();c.arc(84,68,21,0,7);c.fill();P(RD,[64,94],[104,94],[118,124],[156,128],[156,142],[108,142],[104,164],[62,164]);F(RD,50,164,66,11);F(RD,54,175,9,36);F(RD,104,175,9,36);F(RD,40,100,10,75);F(RD,132,146,92,11);F(RD,212,157,10,54);F(RD,140,157,8,54);for(let i=0;i<4;i++)F(RD,166+(i%2)*6,132-i*17,44,13);P(RD,[122,126],[146,104],[158,112],[142,134])});
  at('books',(a,b)=>{F('#3b2a20',0,0,a,b);let x=8;const C=['#c8452f','#e7a22b','#1f7f8c','#2d5aa0','#6d3f86','#3f8f4e','#d96a35','#d8b24a'];for(let i=0;x<a-20;i++){const q=44+(i*29)%38,t=14+(i*47)%60;const g=c.createLinearGradient(x,0,x+q,0);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(.35,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(0,0,0,.38)');F(C[(i*3)%8],x,t,q,b-t-10);c.fillStyle=g;c.fillRect(x,t,q,b-t-10);F('rgba(255,236,190,.85)',x,t+22,q,5);F('rgba(255,236,190,.85)',x,b-46,q,5);F('rgba(255,236,190,.7)',x+q*.36,t+50,q*.28,70);x+=q+3}});
  at('my',(a,b)=>{for(let i=0;i<14;i++)F(i%2?'#fff':'#c9202c',0,i*b/14,a,b/14+1);F('#15206b',0,0,a/2,b*8/14);c.fillStyle='#f6cf2a';c.beginPath();c.arc(44,34,24,0,7);c.fill();c.fillStyle='#15206b';c.beginPath();c.arc(52,34,20,0,7);c.fill();c.fillStyle='#f6cf2a';c.beginPath();for(let i=0;i<28;i++){const e=i*Math.PI/14,q=i%2?8:18;c.lineTo(76+Math.cos(e)*q,34+Math.sin(e)*q)}c.fill()});
  at('pk',(a,b)=>['#fff','#f3c21f','#16161a'].forEach((q,i)=>F(q,0,i*b/3,a,b/3+1)));at('ci',(a,b)=>{F('#2a5fa8',0,0,a,b);F('#f3c21f',0,b*.42,a,b*.16)});
  at('note',(a,b)=>{F('#2b5f4a',0,0,a,b);for(let i=0;i<10;i++){F(['#fff','#f7e9a8','#cfe4f2','#f4c9b8'][i%4],14+(i%5)*56,16+(i/5|0)*82,45,64);for(let j=0;j<5;j++)F('rgba(40,40,40,.5)',19+(i%5)*56,26+(i/5|0)*82+j*9,32,3)}});
  // shield with a crescent, plain grey as cast metal
  at('crest',(a,b)=>{c.fillStyle='#6b7075';c.beginPath();c.arc(75,34,24,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(75,25,21,0,7);c.fill();c.globalCompositeOperation='source-over';P('#6b7075',[50,62],[100,62],[98,112],[75,138],[52,112]);P('#6b7075',[14,70],[42,58],[44,120],[22,138]);P('#6b7075',[136,70],[108,58],[106,120],[128,138]);F('#6b7075',22,144,106,12);F('#c5c9cc',56,82,38,4)});
  // scroll work under the upper windows, one continuous line of leaves
  at('leaf',(a,b)=>{F('#8b9199',0,0,a,b);c.strokeStyle='#dfe3e8';c.lineWidth=3.5;for(let i=0;i<9;i++){const x=20+i*76;c.beginPath();c.arc(x+18,42,20,.6,5.4);c.arc(x+22,42,10,5,.4,true);c.stroke();c.beginPath();c.ellipse(x+50,26+(i%2)*28,17,8,i%2?.5:-.5,0,7);c.stroke()}});
},{alpha:1});
const art=()=>own('art',()=>{const t=sheet().map,m=new T.MeshStandardNodeMaterial({map:t,roughness:.75,alphaTest:.5,side:T.FrontSide});m.emissiveNode=texture(t).rgb.mul(night).mul(.09);return m}),cloth=()=>own('cl',()=>new T.MeshStandardMaterial({map:sheet().map,roughness:.8,side:T.DoubleSide}));
const uv=(g,id)=>{const u=g.attributes.uv,[x,y,w,h]=CELL[id];for(let i=0;i<u.count;i++)u.setXY(i,(x+1+u.getX(i)*(w-2))/S,1-(y+1+(1-u.getY(i))*(h-2))/H);return g},pic=(k,id,x,y,z,w,h,ry=0)=>k.add(art(),uv(new T.PlaneGeometry(w,h),id),x,y+h/2,z,ry);
// slab that follows the curve: from n0 to n1 metres in front of it
const arcSlab=(k,m,y,h,n0,n1,a0=-A,a1=A)=>{const p=[],n=Math.max(1,Math.round((a1-a0)/BA));for(let i=0;i<=n;i++)p.push(at2(a0+(a1-a0)*i/n,n0));for(let i=n;i>=0;i--)p.push(at2(a0+(a1-a0)*i/n,n1));const s=new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1]))),g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);k.add(m,g,0,y,0)},at2=(a,n)=>{const r=R-n;return[Math.sin(a)*r,CZ-Math.cos(a)*r]};
const flag=(k,id,x,y,z,w,h,i=0,ry=0)=>{const g=new T.PlaneGeometry(w,h,8,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const u=p.getX(j)/w+.5;p.setZ(j,Math.sin(u*5.5+i)*.1*w*u);p.setY(j,p.getY(j)-u*u*h*.42)}g.computeVertexNormals();k.at(x,y,z,ry,q=>q.add(cloth(),uv(g,id),w/2,-h/2))};
const body=(k,m,lo)=>{ // everything both versions share: wing, end piers, tall block
  arcSlab(k,m.wall,0,TP-.1,-1.05,-5.8,-A,-2*BA);arcSlab(k,m.wall,0,TP-.1,-1.05,-5.8,2*BA,A);arcSlab(k,m.wall,F1+.06,TP-.16-F1,-1.05,-5.8,-2*BA,2*BA);arcSlab(k,m.wall,0,F1+.06,-3.7,-5.8,-2*BA,2*BA);k.box(m.wall,0,0,0,2*HC+2,TP-.1,6);for(const s of[-1,1])k.box(m.alu,s*(HC+1.5),0,4.7,3.1,TP+.25,17.6);
  for(const s of[-1,1])k.box(m.alu,s*(TX+GX)/2,0,(TZ+TB)/2,TX-GX,T1,TZ-TB);k.box(m.alu,0,0,(TZ+TB)/2+.2,2*GX,T2,TZ-TB+.4)};
const NAME=(k,z)=>{pic(k,'name',1.2,GT+.62,z,13.6,1.34);pic(k,'crest',-7.2,GT+.5,z,1.35,1.55)};
export function build(){const k=new Kit(),w=wall(),t=pale(),f=frame(),d=dark(),st=steel(),gl=win(),al=alu(),L=lamp(),red=mat.plaster(0x8f3039,.3),stone=mat.stone(0xa9a69c);
  body(k,{wall:w,alu:al});
  // ---- glass wall of the tall block
  const z=TZ+.42;k.add(curtain(),new T.PlaneGeometry(2*GX-.5,GT-GY),0,(GT+GY)/2,z+.02);
  for(let i=0;i<=16;i++)k.box(f,-GX+.25+i*(2*GX-.5)/16,GY,z+.05,.06,GT-GY,.09);for(let j=0;j<=11;j++)k.box(f,0,GY+j*GV-.03,z+.045,2*GX-.5,.055,.07);
  // opening lights with a heavier frame, scattered as on the real wall
  for(const[i,j]of[[1,9],[4,8],[8,7],[11,8],[14,9],[2,6],[6,5],[10,4],[13,6],[5,2],[12,2],[0,4],[9,10],[15,3]]){const x=-GX+.25+(i+.5)*(2*GX-.5)/16,y=GY+j*GV;for(const s of[-1,1])k.box(f,x+s*.62,y+.03,z+.08,.08,GV-.06,.08);for(const e of[.03,GV-.11])k.box(f,x,y+e,z+.08,1.3,.08,.08)}
  k.box(al,0,GT,z+.05,2*GX,T2-GT,.3);NAME(k,z+.215);for(const s of[-1,1])k.box(d,s*GX,GY,z-.18,.06,T1-GY,.4).box(mat.flat(0x8f959a,.5,.4),s*(TX+GX)/2,T1-.08,(TZ+TB)/2,TX-GX+.1,.12,TZ-TB+.1);k.box(mat.flat(0x8f959a,.5,.4),0,T2-.08,(TZ+TB)/2+.2,2*GX+.1,.12,TZ-TB+.5);
  // sides and back: strips of windows, one on each floor (not photographed; kept plain)
  k.at(0,0,TB,Math.PI,q=>{for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=-14.4+i*4.1,y=2+j*4.1;q.box(gl,x,y,.03,3,1.7,.08);for(const e of[-1.5,-.5,.5,1.5])q.box(f,x+e,y,.06,.06,1.7,.1);q.box(f,x,y-.04,.07,3.1,.08,.14)}q.box(mat.flat(0x54606a,.6),-16.4,.05,.05,1.2,2.2,.08);for(const x of[-17.6,17.6])q.downpipe(x,0,.08,T1-1,0xa8adb0)});
  for(const s of[-1,1])k.at(s*TX,0,-4.5,s*Math.PI/2,q=>{for(let j=2;j<5;j++)for(const x of[-3.4,1]){q.box(gl,x,2+j*4.1,.03,2.6,1.7,.08);for(const e of[-1.3,0,1.3])q.box(f,x+e,2+j*4.1,.06,.06,1.7,.1)}});
  k.box(w,-6,T2,-6,7,2.4,4.5).box(t,-6,T2+2.4,-6,7.4,.16,4.9);for(let i=0;i<3;i++)k.box(st,4+i*3,T2,-6,1.8,1.3,1.4).cyl(d,4+i*3,T2+1.3,-6,.5,.08,.5,14);k.cyl(st,-3,T2+2.5,-5,.04,4,.02,6);
  // ---- curved wing, bay by bay
  for(let i=0;i<NB;i++){const a=bay(i),[x,zz]=on(a),mid=Math.abs(i-NB/2+.5)<2;k.at(x,0,zz,-a,q=>{const b=BW,pw=b-.95;
    // upper windows stand back between deep fins
    q.box(gl,0,4.95,-1.0,b-.3,2.3,.08);for(let e=0;e<4;e++)q.box(f,-(b-.5)/2+e*(b-.5)/3,4.95,-.95,.07,2.3,.12);q.box(f,0,5.72,-.95,b-.5,.06,.12).box(f,0,4.92,-.95,b-.5,.08,.16);
    q.box(t,0,F1,-.45,b,.34,1.55).box(w,0,F1+.34,-.62,b,.68,.75);pic(q,'leaf',0,F1+.4,-.235,b-.7,.52);q.box(w,0,F2-.02,-.5,b+.06,.12,1.1);
    // frieze: two panels to a bay
    q.box(red,0,F2+.1,-.35,b+.05,TP-F2-.1,.86);for(const e of[-1,1])pic(q,'f'+((2*i+(e>0?1:0))%3),e*b/4,F2+.12,.09,b/2,TP-F2-.2);q.box(red,0,TP-.06,-.35,b+.08,.14,1.02);
    if(i%2)q.cyl(st,b/2,TP,-.3,.02,1.7,.015,5);
    if(!mid){q.box(gl,0,.62,-.95,pw+.3,3.1,.08);for(let e=0;e<4;e++)q.box(f,-pw/2+e*pw/3,.62,-.9,.07,3.1,.12);q.box(f,0,2.3,-.9,pw,.07,.12).box(f,0,.6,-.9,pw,.08,.14).box(w,0,0,-.75,b,.62,.7);
      for(const e of[-1,1])if((i+e)%4==0)q.box(mat.flat(0xc9bfa6,.9),e*pw/3,1.4+(i%3)*.4,-1.02,pw/3-.1,2.3-(i%3)*.4,.02)}
    else{q.box(d,0,.05,-3.55,b+.2,3.8,.1);q.box(L,0,F1-.1,-1.4,1.4,.06,.3)}})}
  for(let i=0;i<=NB;i++){const a=-A+i*BA,[x,zz]=at2(a,0),mid=Math.abs(i-NB/2)<2;k.at(x,0,zz,-a,q=>{q.box(t,0,F1+.3,-.5,.26,F2-F1-.3,1.12);if(i&&i<NB)for(const e of[-1,1])q.box(t,e*.13,F1-.3,.28,.12,.36,.3);if(!mid)for(const e of[-1,1])q.box(t,e*.24,0,-.45,.4,F1,1.05);else q.box(t,0,0,-.45,.62,F1,.8)})}
  k.box(mat.flat(0xb9bdc0,.8),0,TP-.14,3.4,2*HC,.06,5);
  // ---- entrance: slanting grey canopy on square pillars, doors far back, painted books beside them
  {const lo=[-7.3,7.3,16.9],hi=[-8.6,8.6,18.1],y0=4.15,y1=5.95,g=mat.flat(0x7c848d,.62,.1),pb=9.4,q4=(A,B,C,D)=>[...A,...B,...C,...A,...C,...D],p=[...q4([lo[0],y0,lo[2]],[lo[1],y0,lo[2]],[hi[1],y1,hi[2]],[hi[0],y1,hi[2]]),...q4([lo[1],y0,lo[2]],[lo[1],y0,pb-.4],[hi[1],y1,pb-.2],[hi[1],y1,hi[2]]),...q4([lo[0],y0,pb-.4],[lo[0],y0,lo[2]],[hi[0],y1,hi[2]],[hi[0],y1,pb-.2]),...q4([hi[0],y1,hi[2]],[hi[1],y1,hi[2]],[hi[1],y1,pb-.6],[hi[0],y1,pb-.6])],G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.computeVertexNormals();k.add(g,G);
   k.box(mat.flat(0xc3bba8,.85),0,y0,(lo[2]+8.2)/2,lo[1]*2-.02,.06,lo[2]-8.2);for(const x of[-4.6,0,4.6])for(const zz of[10.4,14])k.box(L,x,y0-.03,zz,1.2,.05,.34);for(let i=0;i<9;i++)k.box(mat.flat(0xc9ced4,.7),-6.4+i*1.6,y0+.5+(i*5%4)*.25,17.33+(i*5%4)*.17,.16,.1,.02,.0);
   for(const[x,zz]of COLS)k.box(t,x,0,zz,.72,y0,.72).box(w,x,0,zz,.78,.25,.78);
   k.box(stone,0,0,13.3,15.6,.12,8.4).box(mat.stone(0x8f8a80),0,.1,9.4,14.2,.06,3.2);
   const dz=5.38;for(let i=0;i<8;i++){const x=-4.55+i*1.3;k.box(gl,x,.2,dz,1.22,2.5,.05).box(gl,x,2.75,dz,1.22,1,.05).box(f,x-.65,.16,dz+.03,.07,3.65,.1);if(i>1&&i<6)k.box(st,x+(i%2?-.42:.42),.95,dz+.1,.04,1,.05)}k.box(f,5.85,.16,dz+.03,.07,3.65,.1).box(f,.65,2.68,dz+.03,10.4,.08,.12);pic(k,'door',0,3.0,dz+.12,5.2,.47);
   for(const s of[-1,1])k.at(s*7.0,0,7.1,-s*1.2,q=>{q.box(w,0,0,-.1,2.6,F1,.16);pic(q,'books',0,.25,.0,2.4,3.1)});k.box(d,-3.4,1.1,8.95,.0,.0,.0);
   pic(k,'note',-3.6,1.25,dz+.13,1.5,.9)}
  // ---- in front: brick beds along the wing, clipped bushes, flags, the blue walk, benches
  for(const i of[2,3,8,9]){const a=bay(i),[x,zz]=on(a,1.55);k.at(x,0,zz,-a,q=>{q.box(mat.brick(0xc9a878,0xe0d6c2),0,0,0,BW,.5,.9).box(mat.flat(0x4a3a2a,1),0,.45,0,BW-.2,.07,.7);for(const e of[-1.2,0,1.2])ball(q,e,.42,0,.5,{seed:i*7+e*3+9,n:210})})}
  for(const i of[0,1,10,11]){const a=bay(i),[x,zz]=on(a,1.1);hedge(k,x,0,zz,BW,.55,.7,{ry:-a,seed:i+2})}
  k.box(mat.brick(0xc9a878,0xe0d6c2),14.2,0,15.4,5.2,.42,.9);['pk','my','ci'].forEach((id,i)=>{const x=12.6+i*1.6;k.cyl(st,x,.4,15.4,.055,8.6,.035,8);flag(k,id,x+.05,8.8,15.4,1.75,.95,i*2,.25)});for(let i=0;i<NB;i+=2){const[x,zz]=at2(-A+(i+1)*BA,-.3);flag(k,'my',x,TP+1.65,zz,.8,.45,i,.4)}
  k.box(mat.flat(0x4d94bd,.8),-15.5,0,16.2,16,.045,1.1);k.box(stone,-15.5,0,17.1,16,.06,.5);
  for(const x of[-10.4,10.6])k.at(x,0,20.6+(x>0?3.4:4.2),.2,q=>{q.box(t,0,.42,0,1.9,.1,.5);for(const s of[-1,1])q.box(t,s*.82,0,0,.14,.44,.48)});
  for(const[x,zz]of LAMPS){k.cyl(st,x,0,zz,.06,4.2,.045,8).box(d,x,4.2,zz,.4,.08,.4).box(L,x,4.1,zz,.32,.1,.32)}
  // ---- cascade by the road: stepped slope between turquoise cheeks, long pool at its foot, cypresses behind the top wall
  k.at(...[CAS[0],0,CAS[1],CAS[2]],q=>{const tq=tiles(0x4fb7bd,0xd8efe9),tb=tiles(0x2f6fb5,0x9cc4e6),cap=mat.plaster(0x62c3c9,.35),n=11,W=32,h=.2;
    for(let i=0;i<n;i++)q.box(wet(),0,0,.7-i*.36,W,(i+1)*h,.38);q.box(tb,0,0,2.75,W+1,.42,.32).box(water(),0,.05,1.75,W-.1,.2,1.75).box(tb,0,0,1.75,W,.08,1.8);
    q.box(tq,0,0,-3.55,W+.6,n*h+.72,.36).box(mat.plaster(0xdcc48a,.4),0,n*h-.03,-3.34,W,.14,.1).box(cap,0,n*h+.72,-3.55,W+.7,.1,.5);for(const s of[-1,1]){const g=new T.ExtrudeGeometry(new T.Shape([[3,0],[3,.62],[1.9,.62],[-3.4,n*h+.82],[-3.7,n*h+.82],[-3.7,0]].map(p=>new T.Vector2(-p[0],p[1]))),{depth:.5,bevelEnabled:false});g.rotateY(Math.PI/2);q.add(cap,g,s*(W/2+.3)-.25,0,0);q.box(cap,s*(W/2+.55),0,2.6,1.1,.8,.9)}
    // bank behind the wall, planted; on level ground it hides the wall from the lawn
    const b=new T.ExtrudeGeometry(new T.Shape([[3.7,0],[3.7,2.3],[5.4,1.7],[8.6,0]].map(p=>new T.Vector2(p[0],p[1]))),{depth:W,bevelEnabled:false});b.rotateY(Math.PI/2);q.add(grass(),b,-W/2,0,0);
    [[-14.6,8.2,1.0],[-12.9,9.4,1.1],[-11.3,7.6,.95],[-6.9,8.4,1.05],[-5.3,9.6,1.15],[-3.8,8.6,1],[3.4,8.8,1.05],[4.9,9.9,1.15],[6.4,8.3,1],[11.2,8.1,1],[12.8,9.5,1.15],[14.4,8.7,1.05]].forEach(([x,hh,r],i)=>slim(q,x,1.55,-5-(i%3)*.35,hh*.82,r,{kind:'cypress',seed:i+5,n:560}));for(let i=0;i<8;i++)ball(q,-9.2+i*2.6+(i>3?.8:0),1.6,-4.9,.55+(i%3)*.1,{seed:i+60,n:170,a:0x2f5a22,b:0x7f9c3c})});
  return k.done()}
const tiles=(a,b)=>own('t'+a,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.35}),p=positionLocal,u=along().div(.15),v=p.y.div(.15),e=q=>smoothstep(.4,.47,fract(q).sub(.5).abs()),n=ns(p.xy.add(p.z).mul(4)),k=smoothstep(.9,.25,u.fwidth()),soil=smoothstep(.5,.8,fb(vec3(along().mul(1.2),p.y.mul(.3),0).xy));m.colorNode=mix(color(a).mul(n.mul(.4).add(.72)),color(b).mul(.7),e(u).max(e(v)).mul(k).mul(.6)).mul(soil.mul(.45).oneMinus());return m});
const wet=()=>own('wet',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.55}),p=positionLocal,n=fb(p.xz.mul(.9)),q=ns(p.xy.mul(2.4)),run=fb(vec3(p.x.mul(2.2),p.z.mul(.12),0).xy);m.colorNode=mix(mix(color(0x4a4540),color(0x8d7a63),n),color(0x9a6a4a),smoothstep(.62,.85,q).mul(.6)).mul(smoothstep(.4,.75,run).mul(.4).oneMinus());m.roughnessNode=smoothstep(.45,.6,run).mul(-.35).add(.62);return m});
const water=()=>own('wa',()=>new T.MeshStandardMaterial({color:0x3a4a30,roughness:.05,metalness:.15})),grass=()=>own('gr',()=>{const m=new T.MeshStandardNodeMaterial({roughness:1}),p=positionLocal;m.colorNode=mix(color(0x3f5d22),color(0x7a9340),ns(p.xz.mul(3.1)).mul(.6).add(fb(p.xz.mul(.6)).mul(.4)));return m});
export function far(){const k=new Kit(),w=mat.flat(0xb7bdc4,.9),al=mat.flat(0xb6babd,.6,.2),gl=mat.glass(0x1f4a60,.5);body(k,{wall:w,alu:al});k.add(curtain(),new T.PlaneGeometry(2*GX-.5,GT-GY),0,(GT+GY)/2,TZ+.46);NAME(k,TZ+.5);
  for(let i=0;i<NB;i+=1){const a=bay(i),[x,z]=on(a);k.at(x,0,z,-a,q=>{q.add(gl,new T.PlaneGeometry(BW-.4,2.2),0,6,-.9).add(gl,new T.PlaneGeometry(BW-1,3),0,2.1,-.9);q.box(mat.flat(0x8f3039,.9),0,F2,-.4,BW+.05,TP-F2,.9);for(const e of[-1,1])pic(q,'f'+((2*i+(e>0?1:0))%3),e*BW/4,F2+.12,.07,BW/2,TP-F2-.2)})}
  k.box(mat.flat(0x7c848d,.8),0,4.15,13.6,16,1.7,8.6);for(const[x,z]of COLS)k.box(w,x,0,z,.72,4.2,.72);
  k.at(CAS[0],0,CAS[1],CAS[2],q=>{const g=new T.ExtrudeGeometry(new T.Shape([[-1,0],[-1,.2],[3.3,2.2],[3.3,2.9],[3.7,2.9],[3.7,2.3],[8.6,0]].map(p=>new T.Vector2(p[0],p[1]))),{depth:32,bevelEnabled:false});g.rotateY(Math.PI/2);q.add(mat.flat(0x6b6252,.9),g,-16,0,0).box(mat.flat(0x4fb7bd,.6),0,2.15,-3.5,32.6,.8,.42);for(const x of[-14,-11.8,-6.3,-4.2,3.8,5.8,11.8,13.8])cone(q,x,1.5,-5.1,7.4,1.1,1)});
  return k.done(false)}
