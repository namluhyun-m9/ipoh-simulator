// Tun Razak Library, Jalan Panglima Bukit Gantang Wahab: two-storey 1970s wing, taller 1990s block, curved entrance, painted book murals.
// Local axes: +z = Jalan Panglima side (east), +x = north. Mural artwork is original.
import {Kit,mat,T,night} from './kit.js';import {texture,color} from 'three/tsl';
export const info={id:'library',name:'Perpustakaan Tun Razak',cat:'civic',x:212.8,z:-392.6,ry:1.0271,hide:24,clear:27,label:27,
  solid:[[0,0,42,22.3],[-4.5,11.9,11,1.6],[11.8,14.6,14.4,1.3],[-17,14.6,6.4,1.3]],enter:[-4.5,16]};
const S=2048,R={big:[0,0,1100,860],shaft:[1120,0,400,1600],end:[1540,0,400,1600],strip:[0,880,1100,250],sign:[0,1150,1100,110],my:[0,1280,280,140],pk:[300,1280,280,140],board:[600,1280,280,180],top:[0,1480,1100,90],shelf:[0,1590,1100,440]};
const C=['#c8452f','#e7a22b','#1f7f8c','#2d5aa0','#6d3f86','#3f8f4e','#d96a35','#f0e6cf'];
function art(c){
  const sh=(on)=>{c.shadowColor=on?'rgba(20,20,40,.45)':'transparent';c.shadowBlur=on?14:0;c.shadowOffsetX=on?10:0;c.shadowOffsetY=on?10:0};
  const clip=(r,f)=>{c.save();c.beginPath();c.rect(...r);c.clip();c.translate(r[0],r[1]);f(r[2],r[3]);c.restore()};
  const sky=(w,h,a,b)=>{const g=c.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)};
  // circuit lines: the "smart city" part of the painting
  const wires=(w,h,n)=>{c.lineWidth=4;c.strokeStyle=c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<n;i++){const x=(i*137)%w,y=(i*211)%h,a=50+(i*53)%120,s=i%2?1:-1;c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y);c.lineTo(x+a+40,y+s*40);c.lineTo(x+a+40,y+s*(90+a/2));c.stroke();c.beginPath();c.arc(x,y,8,0,7);c.arc(x+a+40,y+s*(90+a/2),8,0,7);c.fill()}};
  // closed book lying down, seen a little from above, so it looks solid
  const lying=(x,y,w,h,col,r=0)=>{c.save();c.translate(x,y);c.rotate(r);const d=h*.55;sh(1);c.fillStyle=col;c.fillRect(0,0,w,h);sh(0);c.beginPath();c.moveTo(0,0);c.lineTo(d,-d);c.lineTo(w+d,-d);c.lineTo(w,0);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.fill();c.fillStyle='#efe7d2';c.beginPath();c.moveTo(w,h*.1);c.lineTo(w+d,-d+h*.1);c.lineTo(w+d,h*.9-d);c.lineTo(w,h*.9);c.fill();c.strokeStyle='rgba(120,100,70,.5)';c.lineWidth=1.5;for(let i=2;i<9;i++){c.beginPath();c.moveTo(w,h*i/10);c.lineTo(w+d,h*i/10-d);c.stroke()}const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.38)');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,236,190,.85)';c.fillRect(w*.1,0,w*.03,h);c.fillRect(w*.87,0,w*.03,h);c.fillRect(w*.25,h*.4,w*.5,h*.16);c.restore()};
  // spine of a standing book
  const spine=(x,y,w,h,col)=>{const g=c.createLinearGradient(x,0,x+w,0);c.fillStyle=col;c.fillRect(x,y,w,h);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.35,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='rgba(255,236,190,.85)';c.fillRect(x,y+h*.1,w,h*.025);c.fillRect(x,y+h*.86,w,h*.025);c.fillRect(x+w*.38,y+h*.3,w*.24,h*.36)};
  const open=(x,y,w)=>{const h=w*.36;sh(1);c.fillStyle='#8e2f28';c.beginPath();c.moveTo(x-w*.54,y-h*.1);c.lineTo(x,y+h*.16);c.lineTo(x+w*.54,y-h*.1);c.lineTo(x+w*.54,y+h*.95);c.lineTo(x,y+h*1.2);c.lineTo(x-w*.54,y+h*.95);c.fill();sh(0);for(const s of[-1,1]){const g=c.createLinearGradient(x,0,x+s*w/2,0);g.addColorStop(0,'#c9bb98');g.addColorStop(.25,'#fbf6e8');g.addColorStop(1,'#e9dfc6');c.fillStyle=g;c.beginPath();c.moveTo(x,y+h*.1);c.quadraticCurveTo(x+s*w*.2,y-h*.32,x+s*w*.5,y-h*.12);c.lineTo(x+s*w*.5,y+h*.85);c.quadraticCurveTo(x+s*w*.2,y+h*.68,x,y+h*1.1);c.fill();c.strokeStyle='rgba(90,80,70,.55)';c.lineWidth=Math.max(2,w*.007);for(let i=1;i<7;i++){c.beginPath();c.moveTo(x+s*w*.07,y+h*(.02+i*.125));c.quadraticCurveTo(x+s*w*.22,y+h*(-.2+i*.125),x+s*w*.44,y+h*(-.06+i*.125));c.stroke()}}};
  const tablet=(x,y,w,h,r)=>{c.save();c.translate(x,y);c.rotate(r);sh(1);c.fillStyle='#20242c';c.beginPath();c.roundRect(-w/2,-h/2,w,h,w*.08);c.fill();sh(0);const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#8fe0ee');g.addColorStop(1,'#2563b8');c.fillStyle=g;c.fillRect(-w*.43,-h*.42,w*.86,h*.8);for(let i=0;i<12;i++){c.fillStyle=C[i%7];c.beginPath();c.roundRect(-w*.35+(i%3)*w*.26,-h*.34+(i/3|0)*h*.18,w*.18,h*.13,w*.03);c.fill()}c.restore()};
  const wifi=(x,y,r)=>{c.strokeStyle='#fff';c.lineWidth=r*.13;for(let i=1;i<4;i++){c.beginPath();c.arc(x,y,r*i/3,-2.4,-.74);c.stroke()}c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.1,0,7);c.fill()};
  c.fillStyle='#ece6d8';c.fillRect(0,0,S,S);
  clip(R.big,(w,h)=>{sky(w,h,'#35a3b4','#1d3f7a');wires(w,h,16);let x=30;for(let i=0;x<w-60;i++){const b=52+(i*29)%44;spine(x,60+(i*47)%70-40,b,h*.4-60-((i*47)%70-40),C[(i*3)%7]);x+=b+3}c.fillStyle='#7a4a2a';c.fillRect(0,h*.4,w,24);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,h*.4+24,w,14);
    lying(90,h-90,430,82,C[3]);lying(130,h-176,380,78,C[1],-.02);lying(70,h-262,400,80,C[0],.02);lying(120,h-344,330,74,C[5]);tablet(330,h-440,190,230,-.25);open(760,h-300,560);tablet(960,h-330,130,210,.25);wifi(700,h-340,90)});
  clip(R.shaft,(w,h)=>{sky(w,h,'#f0b43a','#d8502f');wires(w,h,18);let y=h-70;for(let i=0;y>560;i++){const b=62+(i*31)%34;lying(28+(i*41)%46,y-b+20,240+(i*37)%50,b,C[(i*5+2)%7],((i%3)-1)*.02);y-=b+2}open(w/2,370,330);tablet(w/2+20,215,150,210,.14);wifi(w/2-90,170,80)});
  clip(R.end,(w,h)=>{sky(w,h,'#2b8f8a','#26336e');wires(w,h,18);for(let r=0;r<5;r++){let x=22;const y0=40+r*312;for(let i=0;x<w-50;i++){const b=38+((i+r)*23)%32,q=((i+r*2)*37)%60;if((i+r)%5==3){x+=26;continue}spine(x,y0+q,b,270-q,C[(i*3+r)%7]);x+=b+3}c.fillStyle='#8a5732';c.fillRect(0,y0+270,w,20)}tablet(w*.55,h*.52,210,320,-.12)});
  clip(R.strip,(w,h)=>{sky(w,h,'#f3c14b','#e0683a');let x=20;for(let i=0;x<w-40;i++){if(i%9==6){open(x+105,95,190);x+=225;continue}const b=30+(i*17)%30,q=20+(i*29)%60;spine(x,q,b,h-24-q,C[(i*3+1)%7]);x+=b+3}c.fillStyle='#7a4a2a';c.fillRect(0,h-24,w,24)});
  const text=(r,t,bg,fg,px)=>clip(r,(w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='bold '+px+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+4,w-50)});
  text(R.sign,'PERPUSTAKAAN TUN RAZAK','#f3eee2','#1f3563',76);text(R.top,'PERPUSTAKAAN TUN RAZAK','#ece6d8','#8c2c24',72);
  clip(R.shelf,(w,h)=>{c.fillStyle='#3a281b';c.fillRect(0,0,w,h);const D=['#7c3b30','#2f4d6b','#8a7443','#44604a','#5b4560','#b9a98a','#9a5a34','#d6cdb8','#2b2f36','#6d8791'];for(let q=0;q<5;q++)for(let x=6,i=q*7;x<w-14;i++){if(i%47==20){x+=16;c.fillStyle='#7a5636';c.fillRect(x-14,q*88,10,88);continue}const b=7+(i*13)%11,u=52+(i*19)%24;c.fillStyle=D[(i*7+q*3)%10];c.fillRect(x,q*88+80-u,b,u);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+b-2,q*88+80-u,2,u);c.fillStyle='rgba(255,240,205,.55)';c.fillRect(x+2,q*88+80-u*.8,b-4,3);c.fillRect(x+2,q*88+74,b-4,4);x+=b+(i%11==3?9:1)}c.fillStyle='#8a6440';for(let q=0;q<5;q++)c.fillRect(0,q*88+80,w,8)});
  clip(R.my,(w,h)=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#c9202c';c.fillRect(0,i*h/14,w,h/14+1)}c.fillStyle='#15206b';c.fillRect(0,0,w/2,h*8/14);c.fillStyle='#f6cf2a';c.beginPath();c.arc(58,40,29,0,7);c.fill();c.fillStyle='#15206b';c.beginPath();c.arc(68,40,25,0,7);c.fill();c.fillStyle='#f6cf2a';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,q=i%2?10:23;c.lineTo(94+Math.cos(a)*q,40+Math.sin(a)*q)}c.fill()});
  clip(R.pk,(w,h)=>{['#fff','#f3c21f','#16161a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*h/3,w,h/3+1)})});
  clip(R.board,(w,h)=>{c.fillStyle='#2b5f4a';c.fillRect(0,0,w,h);for(let i=0;i<10;i++){c.fillStyle=['#fff','#f7e9a8','#cfe4f2','#f4c9b8'][i%4];c.fillRect(14+(i%5)*52,16+(i/5|0)*82,42,64);c.fillStyle='rgba(40,40,40,.5)';for(let j=0;j<5;j++)c.fillRect(19+(i%5)*52,26+(i/5|0)*82+j*9,30,3)}});
  // five years of sun and rain on the paint
  for(const[x,y,w,h]of[R.big,R.shaft,R.end,R.strip])clip([x,y,w,h],()=>{c.fillStyle='rgba(226,214,190,.13)';c.fillRect(0,0,w,h);for(let i=0;i<w/5;i++){const a=(i*97.3)%w,l=h*(.05+.3*((i*0.618)%1)**2);const g=c.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(50,45,38,.32)');g.addColorStop(1,'rgba(50,45,38,0)');c.fillStyle=g;c.fillRect(a,0,2+(i%4)*2,l)}for(let i=0;i<w*h/160;i++){c.fillStyle=i%2?'rgba(255,250,235,.12)':'rgba(30,25,20,.12)';c.fillRect((i*73.7)%w,(i*41.3+(i*i)%97)%h,2+i%3,2+i%2)}});
}
let PM,CL,LF,RM;const DP=0xd9d2bf;
// pale room walls and ceilings that look lit in the evening
const room=()=>{if(RM)return RM;RM=new T.MeshStandardNodeMaterial({color:0xe6dcc6,roughness:.85});RM.emissiveNode=color(0xffc98a).mul(night).mul(.42);return RM};
// same picture, softly flood-lit after dark
const pic=()=>{if(PM)return PM;const t=mat.picture('tunrazaklib',S,S,art).map;PM=new T.MeshStandardNodeMaterial({map:t,roughness:.85});PM.emissiveNode=texture(t).rgb.mul(night).mul(.32);return PM};
const clear=()=>CL??=new T.MeshStandardMaterial({color:0x7f979b,roughness:.05,metalness:.1,transparent:true,opacity:.24,depthWrite:false});
const leaf=()=>LF??=[0x3c6a2b,0x5c8a3a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}));
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
// window with roller blinds at different heights, and bars where thieves could climb in
const win=(k,x,y,z,w,h,{ry=0,bars=3,bar=0,hood=0}={})=>k.at(x,y,z,ry,q=>{const t=mat.plaster(0xf6f2e8,.3),st=mat.flat(0x55585a,.6,.4);q.window(0,0,0,w,h,{frame:t,glass:mat.glass(0x24363f,.6),bars});
  for(let i=0;i<bars;i++){const u=rnd();if(u<.62){const l=h*(.2+.75*rnd());q.box(mat.flat(0xd9d2bf,.7),-w/2+(i+.5)*w/bars,h-l,-.137,w/bars-.05,l,.008)}}
  q.box(t,0,h+.02,.02,w+.24,.09,.12);if(hood)q.box(t,0,h+.2,.3,w+.5,.1,.7).box(t,0,h+.12,.6,w+.5,.09,.08);
  if(bar){for(let i=0,n=Math.round(w/.14);i<=n;i++)q.box(st,-w/2+i*w/n,0,.07,.016,h,.016);for(const v of[.04,.33,.66,.96])q.box(st,0,h*v,.07,w,.022,.022)}});
const hedge=(k,x,y,z,l,h,d)=>{const L=leaf(),n=Math.round(l*270);k.box(L[0],x,y,z,l-.3,h*.75,d*.55);for(let i=0;i<n;i++){const b=.045+rnd()*.03,q=.08+rnd()*.06,g=new T.PlaneGeometry(1,1),a=rnd()*Math.PI*2,u=rnd(),e=rnd()*Math.PI/2;g.attributes.position.array.set([0,q,0,b,0,.012,-b,0,.012,0,-q,0]);k.add(L[u<.35?1:0],g,x+(rnd()-.5)*l,y+h*(.12+.8*Math.sin(e))+rnd()*.1,z+(rnd()<.5?-1:1)*Math.cos(e)*d*.42+(rnd()-.5)*.12,a,-.9+rnd()*1.2)}};
// pierced concrete blocks
const breeze=(k,m,x,y,z,w,h,ry=0,c=.3)=>k.at(x,y,z,ry,q=>{const a=Math.round(w/c),b=Math.round(h/c);q.box(mat.flat(0x2a2c2c,.8),0,0,-.2,w,h,.03);for(let i=0;i<=a;i++)q.box(m,-w/2+i*w/a,0,0,.045,h,.2);for(let j=0;j<=b;j++)q.box(m,0,j*h/b-.022,0,w,.045,.2);for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(const s of[1,-1])q.add(m,new T.BoxGeometry(c*1.25,.03,.14),-w/2+(i+.5)*w/a,(j+.5)*h/b,0,0,0,s*Math.PI/4)});
const uv=(g,r)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,(r[0]+3+a.getX(i)*(r[2]-6))/S,1-(r[1]+3+(1-a.getY(i))*(r[3]-6))/S);return g};
const paint=(k,r,x,y,z,w,h,ry=0,g=new T.PlaneGeometry(w,h))=>k.add(pic(),uv(g,r),x,y+h/2,z,ry);
// curved entrance: circle radius Q, centre z ZC, half angle A
const EX=-4.5,FZ=11.15,Q=10.9,ZC=3.25,A=.759;
const ring=(k,m,r,th,y,h,a=A,n=28,off=0)=>{const s=new T.Shape(),p=-Math.PI/2+off;s.absarc(0,0,r,p-a,p+a,false);if(th)s.absarc(0,0,r-th,p+a,p-a,true);else s.closePath();const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:n});g.rotateX(-Math.PI/2);k.add(m,g,EX,y,ZC)};
const signArc=(k,r,y,h,a)=>k.add(pic(),uv(new T.CylinderGeometry(r,r,h,24,1,true,-a,2*a),R.sign),EX,y+h/2,ZC);
const W=()=>mat.plaster(0xece4d2,.34),W2=()=>mat.plaster(0xf6f2e8,.3),G=()=>mat.plaster(0xb7b2a6,.6);
export function build(){const k=new Kit(),w=W(),t=W2(),g=G(),glass=mat.glass(0x24363f,.6),dark=mat.flat(0x2a2c2c,.8),st=mat.flat(0x8d9796,.5,.5),pave=mat.stone(0xa9a294),teal=mat.flat(0x1f7f8c,.3),yel=mat.flat(0xe3a531,.8),P=8.4,F=3.7,TOP=P+4*F,cream=mat.flat(0xd9d2bf,.7),in_=room(),wood=mat.wood(0x7a5636),floor=mat.flat(0x9b8f7b,.35);sd=7;
  // ---- two-storey wing, whole front and south side
  
  // left front: x -21..-12
  const L=[-19.1,-16.5,-13.9];
  k.wall(w,-16.5,0,FZ,9,P,L.flatMap(x=>[{x:x+16.5,y:.9,w:2,h:2.4}]),.4);for(const x of L)win(k,x,.9,FZ,2,2.4,{bar:1});
  paint(k,R.strip,-16.5,4.7,FZ+.04,8.4,2.9);
  // right front: x 3..21, covered walk below, long windows above
  const N=[4.5,7.5,10.5,13.5,16.5,19.5];
  k.wall(w,12,3.9,FZ,18,P-3.9,N.map(x=>({x:x-12,y:1.05,w:2.4,h:2.3})),.4);for(const x of N){win(k,x,4.95,FZ,2.4,2.3);k.box(clear(),x,.5,8.2,2.7,2.7,.03);for(const s of[-1.35,0,1.35])k.box(dark,x+s,.5,8.26,.07,2.7,.08);k.box(dark,x,2.35,8.26,2.7,.07,.08);k.box(w,x,3.2,8.2,3,.7,.3);k.box(w,x,.12,8.2,3,.4,.3)}
  for(let i=0;i<=6;i++){k.box(t,3.2+i*2.95,.12,FZ-.3,.5,3.8,.6);k.box(t,3+i*3+(i?-.1:.1),4,FZ+.18,.28,4.6,.36)}
  k.box(g,12,3.72,9.6,18,.18,3);for(const x of N)k.box(mat.lamp(),x,3.66,9.7,1.2,.06,.2);
  // sun-shade ledges
  k.box(t,12,7.42,FZ+.45,18.4,.14,.95).box(t,-16.5,3.45,FZ+.35,9.2,.14,.75);
  // south, back and north walls of the low part
  const SZ=[-8.6,-5.2,-1.8,1.6,5,8.4];
  k.at(-21,0,0,-Math.PI/2,q=>{q.wall(w,0,0,0,22.3,P,SZ.flatMap(x=>[{x,y:.9,w:2.4,h:2.3},{x,y:5,w:2.4,h:2.2}]),.4);for(const x of SZ){win(q,x,.9,0,2.4,2.3,{bar:1});win(q,x,5,0,2.4,2.2)}for(let i=0;i<7;i++)q.box(t,Math.max(-11,Math.min(11,-10.3+i*3.4)),0,.15,.28,P,.3);q.box(t,0,7.35,.4,22.5,.13,.8).box(t,0,3.45,.4,22.5,.13,.8)});
  const BZ=[-19,-16,-13,-10,-7,-4,-1,2,5,8,11,14,17,19.7];
  k.at(0,0,-FZ,Math.PI,q=>{q.wall(w,0,0,0,42,P,BZ.flatMap(x=>[{x,y:1.2,w:1.7,h:1.8},{x,y:5.2,w:1.7,h:1.8}]),.4);for(const x of BZ)for(const y of[1.2,5.2])win(q,x,y,0,1.7,1.8,{bars:2,bar:y<2,hood:1})});
  k.at(21,0,0,Math.PI/2,q=>{q.wall(w,0,0,0,22.3,P,[-7,-3.5,0,3.5,7].map(x=>({x,y:5,w:2,h:2})),.4);for(const x of[-7,-3.5,0,3.5,7])win(q,x,5,0,2,2,{hood:1});q.box(teal,5.5,.1,.02,1.2,2.2,.08).box(t,5.5,2.5,.5,2,.12,1)});
  k.box(g,-12,P-.25,0,17.6,.25,21.9).box(g,12,P-.25,9,17.9,.25,4).box(dark,-12,0,0,17,.12,21).box(pave,12,0,9.6,18,.13,3.2);
  // parapet of the low part
  const cap=[[.02,0],[.16,.06],[.16,.3],[.02,.34]];
  k.box(w,-16.5,P,FZ-.15,9,.75,.3).box(w,12,P,FZ-.15,18,.75,.3).box(w,-20.85,P,0,.3,.75,22.3).box(w,-12,P,-FZ+.15,18,.75,.3);
  k.mould(t,-16.5,P+.45,FZ,9.2,cap).mould(t,12,P+.45,FZ,18.2,cap).mould(t,-21,P+.45,0,22.6,cap,-Math.PI/2);
  // ---- upper four floors: x -3..21, z -11.15..7
  const uz=7,U=[4.5,7.5,10.5,13.5,16.5,19.5],hs=[0,1,2,3];
  k.wall(w,12,P,uz,18,TOP-P,U.flatMap(x=>hs.map(f=>({x:x-12,y:f*F+1,w:2.5,h:1.95}))),.4);
  for(const f of hs){const y=P+f*F;for(const x of U){win(k,x,y+1,uz,2.5,1.95);if(rnd()<.8){k.aircon(x+(rnd()<.5?.7:-.6),y+.26,uz);k.cyl(cream,x+.1,y+.1,uz+.05,.025,.75,.025,6)}}k.box(t,12,y+3.05,uz+.45,18.3,.14,.95);k.box(g,12,y+.02,uz+.06,18,.16,.14)}
  for(let i=0;i<=6;i++)k.box(t,3.15+i*2.95,P,uz+.4,.26,TOP-P,.82);
  // back
  k.at(9,P,-FZ,Math.PI,q=>{const X=[-10.5,-7.5,-4.5,-1.5,1.5,4.5,7.5,10.5];q.wall(w,0,0,0,24,TOP-P,X.flatMap(x=>hs.map(f=>({x,y:f*F+1,w:1.9,h:1.8}))),.4);for(const f of hs){for(const x of X){win(q,x,f*F+1,0,1.9,1.8,{bars:2});if(rnd()<.7)q.aircon(x-.4,f*F+.22,0)}q.box(t,0,f*F+3,.35,24.2,.12,.7)}});
  // south gable: the big painting
  k.box(w,-2.8,P,-2.08,.4,TOP-P,18.1);paint(k,R.big,-3.04,P+.55,-2.08,17.3,13.6,-Math.PI/2);
  for(const s of[-1,1])k.box(t,-3.05,P+.35,-2.08+s*8.85,.12,14,.18);k.box(t,-3.05,P+14.2,-2.08,.12,.18,17.8).box(t,-3.05,P+.35,-2.08,.12,.18,17.8);
  // north gable: windows and a tall painted strip
  k.at(21,P,-2.08,Math.PI/2,q=>{const X=[-6.6,6.6];q.wall(w,0,0,0,18.15,TOP-P,X.flatMap(x=>hs.map(f=>({x,y:f*F+1,w:2.6,h:1.9}))),.4);for(const f of hs)for(const x of X){win(q,x,f*F+1,0,2.6,1.9);if(rnd()<.6)q.aircon(x+.6,f*F+.25,0);q.box(t,x,f*F+3,.35,3.2,.12,.7)}paint(q,R.end,0,.4,.05,7,14)});
  // lift and stair shaft, painted top to bottom
  k.box(w,0,P-.2,7,6,18.2,4.4);paint(k,R.shaft,0,P+.3,9.25,4.45,16.9);for(const s of[-1,1]){k.box(t,s*2.62,P,9.3,.5,18,.3);for(let i=0;i<5;i++)win(k,s*3.17,P+1.2+i*3.4,8.3,.9,1.9,{ry:s*Math.PI/2,bars:1})}
  k.box(t,0,P+18,7,6.6,.35,5);
  // roof
  k.box(g,9,TOP-.2,-2.08,23.6,.2,17.8);k.box(w,12,TOP,uz-.15,18,1.2,.3).box(w,9,TOP,-FZ+.15,24,1.2,.3).box(w,20.85,TOP,-2.08,.3,1.2,18).box(w,-2.85,TOP,-2.08,.3,1.2,18);
  k.mould(t,12,TOP+.9,uz,18.4,cap).mould(t,9,TOP+.9,-FZ,24.4,cap,Math.PI).mould(t,21,TOP+.9,-2.08,18.4,cap,Math.PI/2).mould(t,-3,TOP+.9,-2.08,18.4,cap,-Math.PI/2);
  paint(k,R.top,12,TOP+.12,uz+.03,9.2,.75);
  k.box(w,15,TOP,-6,6,2.6,5).box(t,15,TOP+2.6,-6,6.5,.2,5.5);for(let i=0;i<3;i++)k.cyl(st,5+i*2.4,TOP+.3,-6,1,1.9,1,14).box(g,5+i*2.4,TOP,-6,2.2,.3,2.2);
  for(let i=0;i<3;i++)k.cyl(st,5+i*2.4,TOP+2.2,-6,1.02,.12,.3,14).cyl(cream,6.1+i*2.4,TOP+.05,-5,.04,2,.04,6);k.box(cream,8,TOP+.1,-4.9,9,.08,.08).box(teal,12.4,TOP,-3.46,.9,2.1,.06);k.rail(st,15,TOP+2.8,-3.35,6.2,.9);for(let i=0;i<4;i++)k.box(cream,8+i*2.1,TOP,2.6,1.5,1.3,.9).cyl(dark,8+i*2.1,TOP+1.3,2.6,.36,.06,.36,14);k.cyl(st,18.6,TOP+2.8,-7.6,.05,4.2,.03,6).cyl(st,-1.6,P+18.3,6,.05,3.4,.02,6);for(let i=0;i<4;i++)k.box(st,-15+i*2.4,P,-3,1.5,1.1,.8);
  // ---- curved entrance
  ring(k,pave,Q+2.2,0,0,.14,.9);ring(k,pave,Q+1.75,0,.14,.14,.86);ring(k,pave,Q+1.3,0,.28,.14,.82);
  for(const s of[-1,1])ring(k,yel,Q-2.45,.25,.42,3.6,.17,8,s*.6);ring(k,clear(),Q-2.52,.03,.5,2.8,.43);
  for(let i=-4;i<=4;i++){const a=i*.105;k.at(EX+Math.sin(a)*(Q-2.46),.42,ZC+Math.cos(a)*(Q-2.46),a,q=>q.box(dark,0,0,0,.09,2.95,.12))}ring(k,dark,Q-2.42,.12,3.3,.12,.43);ring(k,teal,Q-2.4,.1,3.42,.5);
  for(const a of[-.62,-.31,.31,.62])k.at(EX+Math.sin(a)*(Q-.45),.42,ZC+Math.cos(a)*(Q-.45),a,q=>q.cyl(t,0,0,0,.33,3.6,.33,20).cyl(teal,0,0,0,.36,.9,.36,20).cyl(t,0,3.35,0,.36,.25,.5,20));
  ring(k,t,Q+.9,0,3.95,.4,.8);ring(k,teal,Q+.96,.1,4.0,.22,.8);for(const a of[-.5,-.17,.17,.5])k.at(EX+Math.sin(a)*(Q-1.3),3.88,ZC+Math.cos(a)*(Q-1.3),a,q=>q.box(mat.lamp(),0,0,0,1.1,.08,.25));
  ring(k,w,Q,.35,4.35,.65);ring(k,glass,Q-.2,.08,5,2.3);for(let i=-7;i<=7;i++){const a=i*A/7.15;k.at(EX+Math.sin(a)*(Q-.12),5,ZC+Math.cos(a)*(Q-.12),a,q=>q.box(t,0,0,0,i%7?.09:.4,2.3,.24))}ring(k,t,Q-.08,.12,6.45,.08);for(const[i,h]of[[-6,1.1],[-5,1.6],[-2,.7],[1,1.3],[2,1.3],[5,.9]])ring(k,cream,Q-.185,.01,7.3-h,h,A/15.5,4,i*A/7.15+A/14.3);for(const[r0,y]of[[2.2,.13],[1.75,.27],[1.3,.41]])ring(k,mat.flat(0xe3a531,.8),Q+r0-.03,.06,y,.016,.86);
  ring(k,w,Q,.35,7.3,2.5);ring(k,t,Q+.14,.5,7.24,.16);ring(k,t,Q+.16,.55,9.72,.22);signArc(k,Q+.03,7.75,1.35,.62);ring(k,g,Q-.2,0,P-.1,.12);
  for(const s of[-1,1])k.box(w,EX+s*7.42,0,FZ-.4,.5,9.9,1.2);k.box(w,EX,P,FZ-.5,14.4,.9,.25);
  // ---- forecourt
  k.box(dark,0,0,14,42,.075,5.9);const pv2=mat.stone(0x8f877a);for(let i=0;i<60;i++)for(let j=0;j<8;j++)k.box((i*7+j*5)%9<2?pv2:pave,-20.65+i*.7,.02,11.5+j*.72,.685,.085,.705);k.box(g,0,0,17.02,42.2,.16,.16);
  // covered drains with gratings round the building, downpipes into them
  const drain=(x,z,l,ry)=>k.at(x,0,z,ry,q=>{q.box(g,0,0,.55,l,.1,1.1);q.box(dark,0,.085,.62,l-.4,.025,.42);for(let i=0,n=Math.round(l/.22);i<n;i++)q.box(st,-l/2+.3+i*(l-.6)/(n-1),.1,.62,.03,.025,.42)});
  drain(0,-FZ,44,Math.PI);drain(-21,0,22.3,-Math.PI/2);drain(21,0,22.3,Math.PI/2);
  for(const x of[-17.5,-8.5,.5,6.5,15.5])k.downpipe(x,.1,-FZ-.1,x>-3?TOP:P,DP);for(const z of[-10.6,10.4])k.downpipe(-21.12,.1,z,P,DP);k.downpipe(21.12,.1,6.4,P,DP).downpipe(21.12,.1,-10.9,TOP,DP).downpipe(-20.75,.1,FZ+.1,P,DP).downpipe(3.3,P,uz+.1,TOP-P,DP);
  // reading room behind the covered walk
  k.box(floor,12,.05,6.4,18,.1,3.8).box(in_,12,3.75,6.4,18,.1,3.8).box(in_,12,.1,4.5,18,3.7,.15).box(in_,3,.1,6.4,.15,3.7,3.6);
  for(let i=0;i<5;i++){k.box(wood,4.9+i*3.5,.12,4.78,3.2,2.75,.4);paint(k,R.shelf,4.9+i*3.5,.35,5,3,2.4)}
  for(let i=0;i<5;i++){const x=5+i*3.4;k.box(wood,x,.82,6.9,1.7,.05,.85);for(const a of[-.75,.75])for(const b of[-.35,.35])k.box(dark,x+a,.12,6.9+b,.05,.72,.05);for(const a of[-.42,.42])for(const b of[-.72,.72]){k.box(teal,x+a,.55,6.9+b,.42,.05,.42).box(teal,x+a,.6,6.9+b*1.27,.42,.42,.04);for(const c of[-.17,.17])k.box(dark,x+a+c,.12,6.9+b,.035,.44,.35)}k.box(cream,x+.2,.87,6.85,.3,.03,.22).box(mat.lamp(),x,3.66,6.5,1.3,.07,.22)}
  // lobby: counter, shelves, notice wall
  k.box(floor,EX,.3,6.6,11,.12,7).box(in_,EX,3.8,6.6,12.5,.1,6).box(in_,EX,.4,3.9,12.6,3.5,.15).box(in_,EX-6.2,.4,6.5,.15,3.5,5.2).box(in_,EX+6.2,.4,6.5,.15,3.5,5.2);
  for(const a of[-4.2,4.2]){k.box(wood,EX+a,.42,4.2,3.3,2.75,.4);paint(k,R.shelf,EX+a,.65,4.42,3.1,2.4)}
  k.box(wood,EX,.42,6.6,3.6,1.05,.7).box(cream,EX,1.47,6.6,3.8,.06,.9).box(teal,EX,.6,6.97,3.4,.65,.03).box(dark,EX-.8,1.55,6.6,.5,.36,.04).box(dark,EX+.9,1.55,6.6,.5,.36,.04);paint(k,R.top,EX,2.75,4,4.2,.4);paint(k,R.board,EX,1.5,4,1.8,1.1);
  for(const a of[-3.4,0,3.4])k.box(mat.lamp(),EX+a,3.74,7,1.3,.07,.25);for(const a of[-.03,.03])k.at(EX+Math.sin(a)*(Q-2.36),1.2,ZC+Math.cos(a)*(Q-2.36),a,q=>q.box(st,0,0,0,.03,.9,.05));
  // north side at ground level: pierced block screen, roller gate, meter box
  k.at(21,0,0,Math.PI/2,q=>{breeze(q,g,-7.4,.9,.02,4.8,2.4);breeze(q,g,-1.8,.9,.02,4.8,2.4);for(const x of[-7.4,-1.8])q.box(t,x,3.35,.15,5.1,.12,.4).box(t,x,.78,.1,5.1,.12,.3);q.shutterGate(2.6,.1,.05,2.4,2.7);q.box(st,8.2,1.1,.14,.7,.9,.25).box(dark,8.2,1.5,.28,.4,.25,.02).cyl(st,8.2,2,.12,.03,2.5,.03,6);q.box(t,0,3.75,.1,22.4,.2,.22)});
  k.at(0,0,-FZ,Math.PI,q=>{q.box(t,0,3.95,.08,42.2,.18,.18);for(const x of[-14.5,3.5]){q.box(teal,x,.1,.03,1,2.15,.08).box(t,x,2.3,.5,1.8,.12,1).box(st,x+.35,1.1,.09,.05,.2,.05).box(mat.lamp(),x,2.55,.1,.3,.14,.14)}for(let i=0;i<6;i++)q.aircon(-9.5+i*3,3.25,0)});
  // slim painted grooves break up the plain faces
  for(let i=1;i<5;i++)k.box(g,-3.03,P+14.2*i/5,-10.98,.03,.03,.3);k.box(g,-16.5,4.12,FZ+.03,9.1,.12,.08).box(g,-20.99,4.15,0,.06,.12,22.3);
  // light brackets above the paintings and the sign
  for(const z of[-8,-4,0,4])k.box(st,-3.5,P+14.35,z,.8,.04,.04).box(dark,-3.95,P+14.2,z,.2,.18,.32).box(mat.lamp(),-3.92,P+14.17,z,.14,.03,.26);for(const x of[-19,-16.5,-14])k.box(st,x,7.9,FZ+.35,.04,.04,.7).box(dark,x,7.76,FZ+.7,.32,.16,.2).box(mat.lamp(),x,7.73,FZ+.68,.26,.03,.14);
  // benches, bins, plants, lamp posts, camera
  for(const x of[6.5,14.5]){for(let i=0;i<4;i++)k.box(wood,x,.52,11.62+i*.12,1.7,.04,.1);for(const s of[-.7,.7])k.box(g,x+s,.1,11.8,.12,.42,.42)}
  for(const[x,m]of[[9.6,teal],[10.15,yel],[10.7,dark]])k.cyl(m,x,.1,11.75,.22,.8,.25,14).cyl(dark,x,.9,11.75,.27,.07,.2,14);
  for(const a of[-.74,-.46,.46,.74])k.pot(EX+Math.sin(a)*(Q+.2),.42,ZC+Math.cos(a)*(Q+.2),1.25,0x1f7f8c);
  for(const x of[-13.2,3.6,20.4]){k.cyl(dark,x,.1,16.2,.12,.35,.08,10).cyl(dark,x,.4,16.2,.045,3.6,.035,8).box(dark,x,4,16.2,.36,.05,.36).lathe(mat.lamp(),x,4.05,16.2,[[.1,0],[.17,.12],[.17,.3],[.1,.42]],12).cyl(dark,x,4.46,16.2,.22,.1,.03,12)}
  k.box(cream,2.7,4.6,FZ+.25,.12,.12,.35).cyl(cream,20.6,7,FZ+.3,.09,.15,.09,8);
  for(const[x,l]of[[11.8,14.4],[-17,6.4]]){k.box(g,x,.1,14.6,l,.55,1.3).box(t,x,.62,14.6,l+.12,.09,1.42);k.box(wood,x,.66,14.6,l-.2,.07,1.1);hedge(k,x,.7,14.6,l-.2,.72,1.15)}
  // ramp and rails
  k.add(pave,new T.BoxGeometry(4.6,.12,1.4),5.8,.2,12.8,0,0,-.075);for(const z of[12.15,13.45]){k.add(st,new T.CylinderGeometry(.03,.03,4.7,6),5.8,1.15,z,0,0,Math.PI/2-.075);for(let i=0;i<4;i++)k.cyl(st,3.8+i*1.35,.1,z,.025,1.1,.025,6)}
  for(const a of[-.22,.22])for(const r of[Q+.8,Q+1.5,Q+2.2])k.cyl(st,EX+Math.sin(a)*r,.1,ZC+Math.cos(a)*r,.025,1.2-(r-Q)*.12,.025,6);
  // flags
  for(const[i,r]of[R.my,R.pk].entries()){const x=-20.2+i*2.6,z=16.2;k.cyl(g,x,0,z,.3,.3,.3,12).cyl(st,x,.3,z,.06,8.4,.035,10).add(yel,new T.SphereGeometry(.09,8,6),x,8.75,z);for(const s of[0,1]){const f=new T.PlaneGeometry(1.8,.95,10,1),p=f.attributes.position;for(let j=0;j<p.count;j++){const u=p.getX(j)/1.8+.5;p.setZ(j,(s?-1:1)*Math.sin(u*6)*.12*u);p.setY(j,p.getY(j)-u*.18)}f.computeVertexNormals();uv(f,s?[r[0]+r[2],r[1],-r[2],r[3]]:r);k.add(pic(),f,x+.95,8.05,z,s?Math.PI:0)}}
  // notice board, book-return box, bollards, bicycle stands
  k.box(dark,-12.9,.1,13.6,.08,2.3,.08).box(dark,-10.9,.1,13.6,.08,2.3,.08).box(dark,-11.9,1,13.6,2.1,1.4,.1).box(t,-11.9,2.4,13.65,2.4,.08,.5);paint(k,R.board,-11.9,1.08,13.67,1.95,1.24);
  k.box(teal,-9.2,.1,13.4,.8,1.25,.7).box(yel,-9.2,1.35,13.4,.86,.08,.76).box(dark,-9.2,1.02,13.76,.5,.1,.02);
  for(let i=0;i<9;i++)k.cyl(yel,-14.5+i*2.5,0,16.75,.09,.8,.09,10);for(let i=0;i<5;i++)k.add(st,new T.TorusGeometry(.38,.025,6,12,Math.PI),12+i*.8,.55,16,Math.PI/2).cyl(st,12+i*.8,.1,15.62,.025,.45,.025,6).cyl(st,12+i*.8,.1,16.38,.025,.45,.025,6);
  const O=k.done();for(const m of O.children)if(m.material===CL)m.castShadow=false;return O}
export function far(){const k=new Kit(),w=W(),t=W2(),glass=mat.glass(0x24363f,.6),P=8.4,F=3.7,TOP=P+4*F;
  k.box(w,0,0,-.2,42,P+.7,21.9).box(w,9,P,-2.08,24,TOP-P+1.2,18.1).box(w,0,P,7,6,18.3,4.4);
  for(let f=0;f<4;f++)k.box(glass,12,P+f*F+1,7,17.6,1.95,.1).box(glass,9,P+f*F+1,-FZ,22,1.8,.1).box(t,12,P+f*F+3.05,7.45,18.3,.14,.95);
  k.box(glass,12,4.95,FZ-.3,17.5,2.3,.2).box(glass,12,.5,FZ-.3,17.5,2.8,.2).box(glass,-21,5,0,.1,2.2,20).box(glass,-21,.9,0,.1,2.3,20);
  ring(k,w,Q,0,3.95,5.95,A,5);ring(k,glass,Q-1,0,.3,3.6,.7,3);signArc(k,Q+.12,7.75,1.35,.62);
  paint(k,R.strip,-16.5,4.7,FZ+.04,8.4,2.9);paint(k,R.big,-3.04,P+.55,-2.08,17.3,13.6,-Math.PI/2);paint(k,R.shaft,0,P+.3,9.25,4.45,16.9);paint(k,R.end,21.05,P+.4,-2.08,7,14,Math.PI/2);
  return k.done(false)}
