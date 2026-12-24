// Han Chin Pet Soo with the shophouse row it stands in (the map has the whole block as one outline).
import {Kit,mat,T} from './kit.js';
// local x runs south along the street, z = 8 is the street face, z = -29.7 the back lane
export const info={id:'hanchin',name:'Han Chin Pet Soo',cat:'museum',x:654.1,z:113.7,ry:-1.8484,hide:15,clear:18,label:18,solid:[[8.35,-12.05,38.1,35.2],[-4.5,7.7,.6,.6],[4.5,7.7,.6,.6],[-1.65,7.7,.5,.5],[1.65,7.7,.5,.5],[-10.4,7.7,.6,.6]],enter:[0,9]};
const F=8,B=-29.7,P=2.4,W=9,PI=Math.PI;
const cream=()=>mat.plaster(0xeed8a0,.34),trim=()=>mat.plaster(0xf5ecd6,.36),white=()=>mat.plaster(0xe2dfd2,.44),blue=()=>mat.plaster(0x9db4b4,.75),pink=()=>mat.plaster(0xc99f86,.75),brown=()=>mat.wood(0x5d3c26),green=()=>mat.wood(0x38594c),grey=()=>mat.stone(0x9a958a),dark=()=>mat.flat(0x1c1815,.9),iron=()=>mat.flat(0x55585a,.6,.4),cement=()=>mat.floorTile(0xc4b08a,0x8d4335,0x39524d),tin=()=>mat.flat(0xc9a24a,.4,.6),bamboo=()=>mat.flat(0x8f7850,.9),pipe=()=>mat.flat(0xcfc8b8,.7);
// one picture holds every sign and tile: [x,y,w,h] in 1024ths
const R={name:[0,0,1024,200],eng:[0,200,1024,80],year:[0,280,300,120],hor:[300,280,724,80],street:[300,360,400,60],peacock:[0,420,170,340],flower:[170,420,170,170],floor:[340,420,512,170],board:[860,420,150,300],kopi:[340,600,500,90],shop:[340,700,500,90],plain:[170,600,160,160]};
const atlas=()=>mat.picture('hanchin',1024,1024,(c,w,h)=>{const box=(r,f)=>{c.fillStyle=f;c.fillRect(...r)},txt=(s,x,y,size,f,sp=0,fam='Georgia,"Times New Roman",serif')=>{c.fillStyle=f;c.font='bold '+size+'px '+fam;c.textAlign='center';c.textBaseline='middle';if(!sp)c.fillText(s,x,y);else[...s].forEach((q,i)=>c.fillText(q,x+(i-(s.length-1)/2)*sp,y))},cn='"Noto Serif TC","Noto Serif CJK TC","Songti TC",PMingLiU,"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif';
  box([0,0,w,h],'#f3ead2');
  c.strokeStyle='#8a2a1c';c.lineWidth=6;c.strokeRect(14,12,996,176);txt('閒真別墅',512,104,142,'#7d2417',236,cn);
  txt('HAN CHIN PET SOO',512,242,56,'#5b2a1a',56);txt('1929',150,342,92,'#7d2417',62);
  box(R.hor,'#6b2418');txt('HO YAN HOR MUSEUM',662,322,46,'#f0dfae',38);
  box(R.street,'#1f4f38');c.strokeStyle='#eee';c.lineWidth=3;c.strokeRect(306,366,388,48);txt('JALAN BIJEH TIMAH',500,391,30,'#f4f4ee',0,'Arial,sans-serif');
  // glazed tile panels: a peacock on a branch, a flower, both original drawings
  {const[x,y,W2,H2]=R.peacock;box(R.peacock,'#e9e3c8');c.strokeStyle='#2f6b52';c.lineWidth=10;c.strokeRect(x+7,y+7,W2-14,H2-14);c.save();c.translate(x+85,y+130);for(let i=-7;i<=7;i++){c.save();c.rotate(i*.085);c.fillStyle=i%2?'#1f7a5c':'#2f9270';c.beginPath();c.ellipse(0,95,9,88,0,0,7);c.fill();for(const q of[85,125,165]){c.fillStyle='#d9a63a';c.beginPath();c.arc(0,q,7,0,7);c.fill();c.fillStyle='#1c3f86';c.beginPath();c.arc(0,q,4,0,7);c.fill()}c.restore()}c.fillStyle='#1d4f9a';c.beginPath();c.ellipse(0,-8,24,38,.25,0,7);c.fill();c.lineWidth=15;c.strokeStyle='#1d4f9a';c.beginPath();c.moveTo(6,-30);c.quadraticCurveTo(-14,-60,4,-82);c.stroke();c.beginPath();c.arc(6,-84,11,0,7);c.fill();c.fillStyle='#d9a63a';c.beginPath();c.moveTo(16,-88);c.lineTo(31,-82);c.lineTo(16,-79);c.fill();c.lineWidth=2;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(4,-92);c.lineTo(4+i*7,-110);c.stroke()}c.restore();for(const[a,b]of[[34,40],[140,60],[30,300],[140,298]]){c.fillStyle='#c8506a';for(let i=0;i<5;i++){c.beginPath();c.arc(x+a+9*Math.cos(i*1.257),y+b+9*Math.sin(i*1.257),7,0,7);c.fill()}c.fillStyle='#f0d060';c.beginPath();c.arc(x+a,y+b,5,0,7);c.fill()}c.strokeStyle='#0002';c.lineWidth=2;c.beginPath();for(let i=0;i<=2;i++){c.moveTo(x+i*85,y);c.lineTo(x+i*85,y+H2)}for(let i=0;i<=4;i++){c.moveTo(x,y+i*85);c.lineTo(x+W2,y+i*85)}c.stroke()}
  {const[x,y]=R.flower;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=x+i*85,Y=y+j*85;box([X,Y,84,84],'#e6dfc2');c.strokeStyle='#2f6b52';c.lineWidth=5;c.strokeRect(X+4,Y+4,76,76);c.fillStyle='#b8455c';for(let a=0;a<8;a++){c.beginPath();c.ellipse(X+42+17*Math.cos(a*PI/4),Y+42+17*Math.sin(a*PI/4),12,6,a*PI/4,0,7);c.fill()}c.fillStyle='#2f7a55';for(const[a,b]of[[14,14],[70,14],[14,70],[70,70]]){c.beginPath();c.arc(X+a,Y+b,8,0,7);c.fill()}c.fillStyle='#e8bf48';c.beginPath();c.arc(X+42,Y+42,8,0,7);c.fill()}}
  {const[x,y,W2,H2]=R.floor,n=24,m=8;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const s=W2/n,t=H2/m;box([x+i*s,y+j*t,s,t],(i+j)%2?'#9c5140':'#c9b48c');box([x+i*s+s*.36,y+j*t+t*.36,s*.28,t*.28],'#4d5a52')}}
  box(R.board,'#7d2417');txt('MUSEUM',935,480,26,'#f0dfae');txt('閒真別墅',935,540,30,'#f0dfae',0,cn);c.fillStyle='#f0dfae';for(let i=0;i<6;i++)c.fillRect(885,590+i*18,100-(i%3)*16,5);
  box(R.kopi,'#e8dcb8');txt('KEDAI KOPI  茶室',590,646,46,'#27503f',0,'Georgia,'+cn);box(R.shop,'#2a4a5c');txt('BISKUT  餅家',590,746,50,'#f3e6bb',0,'Georgia,'+cn);
  box(R.plain,'#3a2b20')});
const pic=(k,r,x,y,z,w,h,ry=0,rx=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,[a,b,c,d]=R[r];for(let i=0;i<4;i++)u.setXY(i,(a+2+u.getX(i)*(c-4))/1024,1-(b+2+(1-u.getY(i))*(d-4))/1024);return k.add(atlas(),g,x,y,z,ry,rx)};
// closed louvred leaf pair filling an opening
const louvre=(k,m,x,y,z,w,h)=>{for(const s of[-1,1]){const c=x+s*w/4,l=w/2-.02;for(const e of[-1,1])k.box(m,c+e*(l/2-.035),y,z,.07,h,.06);for(const q of[0,h*.48,h-.09])k.box(m,c,y+q,z,l,.09,.06);k.box(m,c,y,z-.04,l,h,.01);const n=Math.floor(h/.16);for(let i=1;i<n;i++)k.add(m,new T.BoxGeometry(l-.12,.025,.07),c,y+i*h/n,z,0,.6)}};
// half-round fanlight over a window
const fan=(k,f,x,y,z,r)=>{const g=new T.CircleGeometry(r,14,0,PI);k.add(mat.glass(),g,x,y,z-.14);for(let i=1;i<4;i++){const a=i*PI/4;k.add(f,new T.BoxGeometry(r,.05,.06),x+Math.cos(a)*r/2,y+Math.sin(a)*r/2,z-.1,0,0,a)}k.box(f,x,y-.04,z-.09,2*r,.09,.12);k.add(f,new T.TorusGeometry(r*.4,.028,4,10,PI),x,y,z-.1)};
const archTrim=(k,m,x,y,z,r,t=.14)=>{const s=new T.Shape();s.absarc(0,0,r+t,0,PI,false);s.absarc(0,0,r,PI,0,true);k.add(m,new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:10}),x,y,z);k.box(m,x,y+r-.06,z,.2,.36,.2)};
const balusters=(k,m,x,y,z,w,h=.75)=>{k.box(m,x,y,z,w,.08,.18);k.box(m,x,y+h-.09,z,w,.09,.2);const n=Math.max(2,Math.round(w/.2));for(let i=0;i<n;i++)k.cyl(m,x-w/2+(i+.5)*w/n,y+.08,z,.035,h-.17,.06,6)};
// a real room behind the doors: tiled floor, back wall with a doorway, timber ceiling, warm lamp
const room=(k,m,x,w,d=5.2,h=3.9)=>{const z=F-P;k.box(cement(),x,.12,z-d/2,w-.3,.09,d);k.wall(m,x,.2,z-d,w-.3,h-.2,[{x:w*.2,y:0,w:1,h:2.2}],.15);k.box(dark(),x+w*.2,.2,z-d-.6,1.6,2.4,.05);k.box(brown(),x+w*.2,2.42,z-d+.03,1.2,.1,.1);for(let i=0;i<6;i++)k.box(brown(),x,h-.2,z-.5-i*d/6,w-.3,.16,.09);k.cyl(dark(),x,h-.75,z-1.8,.012,.6,.012,5);k.lathe(mat.lamp(),x,h-1.02,z-1.8,[[.001,0],[.13,.06],[.17,.16],[.1,.27],[.05,.3]],12)};
// timber joists over the five-foot way, drain with slab covers and kerb along the street
const way=(k,x,w,y)=>{for(let i=0,n=Math.round(w/.5);i<n;i++)k.box(brown(),x-w/2+(i+.5)*w/n,y,F-P/2-.1,.08,.16,P-.3);k.box(dark(),x,.01,F+.42,w,.03,.3);for(let i=0,n=Math.round(w/.95);i<n;i++)if(i%4!=2)k.box(grey(),x-w/2+(i+.5)*w/n,.03,F+.42,.86,.06,.34);else for(let j=0;j<7;j++)k.box(iron(),x-w/2+(i+.5)*w/n-.36+j*.12,.04,F+.42,.03,.04,.34);k.box(grey(),x,0,F+.66,w,.1,.13)};
const gutter=(k,x,y,z,w)=>k.add(iron(),new T.CylinderGeometry(.09,.09,w,8,1,false,PI/2,PI),x,y,z,0,0,PI/2);
// iron bars with a diamond row, in front of a ground floor window
const grille=(k,x,y,z,w,h)=>{k.box(iron(),x,y,z,w,.03,.03).box(iron(),x,y+h-.03,z,w,.03,.03).box(iron(),x,y+h*.7,z,w,.025,.03);const n=Math.round(w/.13);for(let i=0;i<=n;i++)k.box(iron(),x-w/2+i*w/n,y,z,.018,h,.018);for(let i=0;i<n-1;i+=2)k.add(iron(),new T.TorusGeometry(.085,.009,4,8),x-w/2+(i+1)*w/n,y+h*.7+.12,z)};
// strap hinges and a pull ring
const straps=(k,x,y,z,w,h)=>{for(const s of[-1,1])for(const q of[.16,.84])k.box(iron(),x+s*(w/2-.13),y+h*q,z,.24,.03,.015)};
const chair=(k,x,z,a)=>k.at(x,.2,z,a,q=>{q.cyl(brown(),0,.44,0,.19,.035,.19,14);for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])q.add(brown(),new T.CylinderGeometry(.018,.018,.46,6),i*.14,.22,j*.14,0,j*.08,-i*.08);q.add(brown(),new T.TorusGeometry(.17,.016,5,14,PI),0,.66,-.17);for(const i of[-1,1])q.box(brown(),i*.17,.44,-.17,.025,.24,.025);q.add(brown(),new T.TorusGeometry(.14,.01,4,14),0,.2,0,0,PI/2)});
const table=(k,x,z)=>{k.cyl(trim(),x,.92,z,.4,.035,.4,20);k.cyl(brown(),x,.88,z,.36,.05,.36,16);for(let i=0;i<4;i++){const a=i*PI/2+.78;k.add(brown(),new T.CylinderGeometry(.025,.03,.72,6),x+Math.cos(a)*.24,.54,z+Math.sin(a)*.24)}k.cyl(trim(),x+.12,.955,z+.05,.035,.06,.04,10);k.cyl(trim(),x+.12,.95,z+.05,.075,.012,.075,12)};
const blind=(k,x,y,z,w,h)=>{for(let i=0,n=Math.round(h/.05);i<n;i++)k.box(bamboo(),x,y-i*.05,z+Math.sin(i*.9)*.004,w,.035,.012);k.add(bamboo(),new T.CylinderGeometry(.07,.07,w,8),x,y-h,z,0,0,PI/2);for(const s of[-1,1])k.box(brown(),x+s*w*.32,y-h,z+.012,.02,h,.006)};
// one bay of depth: side walls, floors, two tiled roofs with an air well between
function shell(k,m,x,w,h,ground,back=h){const a=x-w/2+.12,b=x+w/2-.12;
  for(const q of[a,b]){k.box(m,q,0,(F-P-7.4)/2,.24,h,F-P+7.4);k.box(m,q,ground,F-P/2,.24,h-ground,P);k.box(m,q,0,(B-11)/2,.24,back-1,-11-B);k.box(m,q,0,-9.2,.24,4,3.6)}
  k.box(m,x,ground,-7.3,w,h-ground,.24).box(m,x,0,-7.3,w,ground,.24).box(m,x,0,-11.1,w,back-1,.24).box(m,x,0,B+.12,w,back-1,.24);
  k.box(dark(),x,ground-.02,(F-7.4)/2,w-.3,.06,F+7);
  const d1=F+7.2,d2=-11-B;k.at(x,h-.05,F-.3-d1/2,PI/2,q=>q.gable(mat.tile(),0,0,0,d1,2.7,w-.3));k.at(x,back-1.05,(B-11)/2,PI/2,q=>q.gable(mat.tile(),0,0,0,d2+.5,2.6,w-.3));
  // stepped fire walls standing just above the tiles
  for(const q of[a,b])for(const[zc,d,y,r]of[[F-.3-d1/2,d1,h,2.7],[(B-11)/2,d2,back-1,2.6]])k.at(q,y-.1,zc,PI/2,o=>o.gable(m,0,0,0,d,r+.4,.26));
  k.add(mat.tile(),new T.CylinderGeometry(.13,.13,w-.5,8),x,h+2.66,F-.3-d1/2,0,0,PI/2);k.add(mat.tile(),new T.CylinderGeometry(.13,.13,w-.5,8),x,back+1.56,(B-11)/2,0,0,PI/2);
  gutter(k,x,h-.04,-7.52,w-.4);gutter(k,x,back-1.05,B-.12,w-.2);gutter(k,x,back-1.05,-10.9,w-.4);
  k.box(dark(),x+(w>7?0:-.2),.1,B-.03,1.05,2.2,.04);k.box(trim(),x+(w>7?0:-.2),2.3,B-.06,1.3,.14,.16);k.at(x+(w>7?0:-.2),.1,B-.05,PI,q=>{for(let i=0;i<6;i++)q.box(green(),-.41+i*.165,0,0,.15,2.15,.05);for(const y of[.4,1.6])q.box(green(),0,y,.04,.95,.1,.03)});
  k.box(grey(),x,0,B-.5,w,.1,.9);k.aircon(x+w/2-1,2.75,B,PI);k.box(iron(),x-w/2+.8,1.3,B-.09,.45,.6,.18);for(let i=0;i<4;i++)k.box(dark(),x,back-2.3+i*.13,B-.015,.7,.07,.03);
  k.mould(trim(),x,3.5,B,w,[[.05,0],[.08,.08],[.08,.14]],PI);
  for(let y=1.2;y<back-2.8;y+=3.9)for(const s of w>7?(y<2?[-2.6,2.6]:[-2.6,0,2.6]):y<2?[1.5]:[-1.3,1.3])k.at(x+s,y+(y<2?.2:0),B-.02,PI,q=>{q.box(trim(),0,-.1,0,1.4,.1,.2);louvre(q,green(),0,0,.04,1.2,1.5)});
  k.cyl(grey(),x+w/2-.35,0,B-.1,.06,back-1.4,.06,8)}
// what you see through the open club door: screen, round table, stools, wall frames
function clubRoom(k,z){const br=brown(),Z=z-3.4;k.box(br,0,.2,Z,2.5,.12,.12).box(br,0,2.35,Z,2.5,.14,.12).box(br,0,1.1,Z,2.5,.08,.08);for(let i=0;i<=5;i++)k.box(br,-1.25+i*.5,.2,Z,.07,2.2,.09);for(let i=0;i<5;i++){k.box(tin(),-1+i*.5,.32,Z,.4,.78,.03);for(let j=0;j<4;j++)k.box(br,-1+i*.5,1.4+j*.24,Z,.46,.03,.03).box(br,-1.12+i*.5+(j%2)*.24,1.18,Z,.03,1.17,.03)}
  table(k,-2.5,z-2);chair(k,-3.2,z-2,PI/2);chair(k,-1.85,z-2,-PI/2);table(k,2.5,z-2);chair(k,3.2,z-2,-PI/2);chair(k,1.85,z-2,PI/2);for(const x of[-3.2,-2.1])k.box(br,x,1.7,z-5.14,.7,.9,.05).box(trim(),x,1.78,z-5.12,.56,.74,.05)}
function hanchin(k){const c=cream(),t=trim(),br=brown(),g=4.4,h1=4.3,h2=4.1,top=g+h1+h2;
  shell(k,c,0,W,top,g,11);
  // street wall, first floor with round heads, second floor square
  const S=2.96,A=[[-S,1.2],[-.98,.8],[0,.8],[.98,.8],[S,1.2]];
  const H1=A.map(([x,w])=>({x,y:.55,w,h:2.55+w/2,arch:1})),H2=A.map(([x,w])=>({x,y:.6,w,h:2.35}));
  k.wall(c,0,g,F,W,h1,H1,.32).wall(c,0,g+h1,F,W,h2,H2,.32);
  k.box(dark(),0,g+.05,F-1.5,W-.4,h1+h2-.2,.05);
  for(const[x,w]of A){const big=w>1,r=w/2,y=g+.55,y2=g+h1+.6;
    if(big){k.window(x,y,F,w,2.55,{shutter:br,frame:t});k.window(x,y2,F,w,2.35,{shutter:br,frame:t})}
    else{if(x){louvre(k,br,x,y,F-.08,w,2.55);louvre(k,br,x,y2,F-.08,w,2.35)}else{k.window(x,y,F,w,2.55,{frame:t});k.window(x,y2,F,w,2.35,{frame:t})}}
    fan(k,t,x,y+2.55,F,r);archTrim(k,t,x,y+2.55,F,r,big?.15:.1);
    k.box(t,x,y2-.12,F+.08,w+.24,.12,.26);k.box(t,x,y2+2.35,F+.03,w+.24,.16,.12);if(big){k.mould(t,x,y2+2.5,F,w+.5,[[.06,0],[.1,.08],[.24,.16],[.26,.24]]);for(const s of[-1,1])k.box(t,x+s*(r+.05),y2+2.24,F+.09,.12,.28,.18)}
    balusters(k,t,x,y,F-.02,w-.02,.7);balusters(k,t,x,y2,F-.02,w-.02,.65)}
  // recessed panels under the side windows
  for(const x of[-S,S]){k.box(t,x,g+.14,F,1.7,.06,.08);k.box(t,x,g+.42,F,1.7,.06,.08);k.box(t,x,g+h1+.12,F,1.7,.05,.07);k.box(t,x,g+h1+.38,F,1.7,.05,.07)}
  // giant pilasters
  for(const x of[-4.24,-1.68,1.68,4.24]){const w=Math.abs(x)>3?.5:.42;k.box(t,x,g,F+.09,w,top-g,.18);k.box(c,x,g+.6,F+.19,w-.18,h1-1.3,.04);k.box(c,x,g+h1+.6,F+.19,w-.18,h2-1.3,.04);
    for(const y of[g+h1-.42,top-.42]){k.box(t,x,y,F+.12,w+.12,.1,.28);k.box(t,x,y+.22,F+.13,w+.2,.14,.32);for(const s of[-1,1])k.add(t,new T.CylinderGeometry(.09,.09,.1,10),x+s*w*.42,y+.14,F+.26,0,PI/2)}k.box(t,x,g,F+.12,w+.12,.32,.28)}
  k.mould(t,0,g-.2,F,W+.1,[[.1,0],[.16,.1],[.22,.22],[.34,.3],[.36,.42]]).mould(t,0,g+h1-.05,F,W+.1,[[.2,0],[.26,.1],[.4,.18],[.42,.28]]);
  k.mould(t,0,top-.06,F,W+.3,[[.2,0],[.24,.14],[.42,.26],[.55,.32],[.62,.5],[.66,.58]]);for(let i=0;i<26;i++)k.box(t,-4.35+i*8.7/25,top-.02,F+.3,.14,.16,.24);
  // arcade: beam on four square piers dressed with peacock and flower tiles
  k.dentils(t,0,g-.32,F,W-.3,0,.1);k.wall(c,0,3.1,F,W,g-3.1,[{x:-2.95,y:0,w:2.1,h:.5},{x:0,y:0,w:2.86,h:.62},{x:2.95,y:0,w:2.1,h:.5}],.45);
  for(const[x,w]of[[-4.24,.52],[-1.67,.46],[1.67,.46],[4.24,.52]]){k.box(c,x,.2,F-.23,w,3.2,.46);k.box(grey(),x,.2,F-.23,w+.1,.3,.56);k.box(t,x,3.0,F-.23,w+.14,.16,.6);k.box(t,x,2.5,F-.23,w+.06,.06,.52);k.box(t,x,.55,F-.23,w+.05,.05,.51);
    const p=w-.06;for(const[dx,dz,ry,q]of[[0,.234,0,p],[-w/2-.004,0,-PI/2,.42],[w/2+.004,0,PI/2,.42],[0,-.234,PI,p]]){pic(k,'peacock',x+dx,1.72,F-.23+dz,q,q*2,ry);pic(k,'flower',x+dx,.86,F-.23+dz,q*.9,q*.9,ry)}}
  for(const x of[-2.95,0,2.95])for(const s of[-1,1])k.add(t,new T.BoxGeometry(.09,.5,.24),x+s*(x?.86:1.26),3.41,F-.2,0,0,s*.78);
  // five-foot way and the shop front behind it
  k.box(grey(),0,0,F-P/2+.1,W,.2,P+.2);k.box(grey(),0,0,F+.4,3,.1,.5);k.box(cement(),0,.12,F-P/2+.02,W-.2,.09,P-.12);way(k,0,W,g-.22);
  const z=F-P;k.wall(c,0,.2,z,W,g-.2,[{x:0,y:0,w:2.3,h:3.3},{x:-2.95,y:.8,w:1.7,h:2.3},{x:2.95,y:.8,w:1.7,h:2.3}],.3);room(k,c,0,W,5.2,g-.1);for(const s of[-1,1]){k.box(trim(),s*2.95,.8,z-.32,1.9,.1,.1);k.box(dark(),s*2.95,1,z-.3,1.7,1.3,.03)}clubRoom(k,z);
  k.box(br,0,3.5,z+.02,2.6,.16,.2);for(const s of[-1,1]){k.box(br,s*1.2,.2,z+.02,.16,3.35,.2);k.at(s*1.12,.2,z,s*-1.25,q=>{q.box(br,-s*.5,0,0,1,3.2,.06);for(const y of[.2,1.3,2.35])q.box(dark(),-s*.5,y,.035,.74,.75,.02)});
    k.at(s*.56,.75,z+.02,0,q=>{q.box(br,0,0,0,1.04,.1,.06).box(br,0,1.3,0,1.04,.1,.06).box(br,0,.55,0,1.04,.08,.06);for(let i=0;i<7;i++)q.box(br,-.45+i*.15,0,0,.045,1.36,.045)});
    louvre(k,br,s*2.95,1,z-.1,1.7,1.35);straps(k,s*2.95,1,z-.055,1.7,1.35);k.box(mat.glass(),s*2.95,2.42,z-.12,1.7,.68,.04);grille(k,s*2.95,.92,z+.03,1.7,2.16);k.box(cement(),s*2.95,.2,z+.012,2.9,.5,.02);pic(k,'flower',s*1.62,.5,z+.03,.45,.45);k.pot(s*1.72,.2,z+.36,1.05);k.box(brown(),s*2.95,.62,z+.45,1.5,.06,.34);for(const e of[-1,1])k.box(brown(),s*2.95+e*.62,.2,z+.45,.07,.42,.3);k.box(t,s*2.95,.88,z+.05,2,.12,.2);k.box(t,s*2.95,3.1,z+.03,1.95,.14,.12)}
  pic(k,'board',1.68,1.75,z+.03,.6,1.2);k.box(br,0,3.72,z+.05,2.5,.52,.08);pic(k,'name',0,3.98,z+.1,2.4,.46);
  for(const x of[-2.95,2.95]){k.cyl(dark(),x,3.75,F-1.15,.015,.6,.015,5);k.add(mat.lamp(),new T.SphereGeometry(.17,12,8),x,3.66,F-1.15)}
  // parapet: name panel between piers, curved gable with the year, small dome behind it
  const y=top+.5;k.wall(c,0,y,F+.05,W,1.15,[-S,S].map(x=>({x,y:.24,w:1.9,h:.7})),.3);for(const x of[-S,S])balusters(k,t,x,y+.2,F-.1,1.9,.76);
  k.mould(t,0,y+1.08,F+.05,W+.1,[[.06,0],[.12,.08],[.2,.14],[.2,.24]]);k.box(t,0,y+1.1,F-.12,W,.22,.36);
  for(const x of[-4.24,-1.72,1.72,4.24]){k.box(c,x,y,F-.02,.52,1.45,.52);k.box(t,x,y+1.45,F-.02,.7,.14,.7);k.lathe(t,x,y+1.59,F-.02,[[.2,0],[.1,.1],[.12,.16],[.25,.34],[.26,.46],[.16,.62],[.05,.72],[.001,.9]],12)}
  pic(k,'name',0,y+.62,F+.07,2.86,.62);
  {const s=new T.Shape();s.moveTo(-1.72,0);s.lineTo(-1.72,.45);s.quadraticCurveTo(-1.25,.5,-1.2,.95);s.absarc(0,.95,1.2,PI,0,true);s.quadraticCurveTo(1.25,.5,1.72,.45);s.lineTo(1.72,0);const mk=(m,z,d,q,yy)=>{const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14});e.scale(q,q,1);k.add(m,e,0,yy,z)};mk(t,F-.26,.34,1,y+1.32);mk(c,F+.08,.04,.86,y+1.37);pic(k,'year',0,y+2.2,F+.13,1.25,.5);archTrim(k,t,0,y+2.27,F+.08,1.12,.16)}
  const dz=F-2;k.box(c,0,top,dz,3.4,2.3,3.2);k.box(t,0,top+2.3,dz,3.7,.18,3.5);k.cyl(c,0,top+2.48,dz,1.45,1.25,1.45,24);k.cyl(t,0,top+3.65,dz,1.62,.18,1.68,24);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;k.box(t,Math.sin(a)*1.45,top+2.48,dz+Math.cos(a)*1.45,.2,1.2,.16,a);const b=a+PI/8;k.box(mat.glass(),Math.sin(b)*1.42,top+2.7,dz+Math.cos(b)*1.42,.5,.7,.08,b)}
  k.dome(c,0,top+3.83,dz,1.5,1.55,0,24);for(let i=0;i<8;i++)k.add(t,new T.TorusGeometry(1.52,.045,4,10,PI/2),0,top+3.84,dz,i*PI/4);k.lathe(t,0,top+5.33,dz,[[.34,0],[.3,.1],[.14,.16],[.12,.4],[.24,.52],[.2,.7],[.05,.85],[.03,1.35],[.001,1.4]],12);
  // gutters, pipes, hinges, floodlights, lightning rod
  for(const s of[-1,1]){k.cyl(pipe(),s*4.44,.2,F+.24,.045,top-.5,.045,8);for(let i=1;i<7;i++)k.box(pipe(),s*4.44,i*1.8,F+.22,.14,.05,.12);k.at(s*1.68,g+.42,F+.36,0,q=>{q.box(iron(),0,0,-.06,.05,.05,.2).box(iron(),0,.05,.04,.22,.13,.12);q.add(mat.lamp(),new T.PlaneGeometry(.18,.1),0,.185,.04,0,-PI/2)})}
  for(const[x,w]of A)for(const y of[g+.55,g+h1+.6])if(w>1)for(const s of[-1,1])for(const q of[.3,2])k.box(iron(),x+s*w/2,y+q,F+.03,.12,.03,.03);
  for(const x of[-S,S])for(const y of[g+.2,g+h1+.17])k.box(c,x,y,F+.02,1.55,.2,.03);
  k.cyl(iron(),0,top+6.6,dz,.012,1.3,.006,5);k.dentils(t,0,top+3.52,dz+1.4,1.6,0,.08);
  // tall party wall over the lower neighbours
  k.at(W/2,0,0,PI/2,q=>{for(const z of[4.2,-5]){q.box(dark(),-z,10.35,.005,1,1.5,.02).box(t,-z,10.23,.07,1.3,.12,.24).box(t,-z,11.85,.06,1.3,.12,.22);louvre(q,br,-z,10.35,.06,1,1.5)}
    q.mould(t,.85,top-.35,0,12.9,[[.05,0],[.1,.08],[.1,.2]]);for(const z of[1.2,-2.6]){for(let i=0;i<5;i++)q.box(dark(),-z,top+.35+i*.12,.01,.7,.06,.03);q.box(t,-z,top+.98,.05,.9,.08,.12)}q.cyl(pipe(),5,8.6,.1,.055,top-9,.055,8);for(let i=0;i<3;i++)q.box(pipe(),5,9+i*1.3,.08,.16,.05,.14);
    for(const z of[-13,-20.2,-27.4]){q.box(dark(),-z,8,.005,.95,1.1,.02).box(t,-z,7.88,.07,1.25,.12,.24).box(t,-z,9.1,.06,1.25,.12,.22);louvre(q,br,-z,8,.06,.95,1.1)}});
  for(const s of[-1,1])for(let i=0;i<2;i++)k.pot(s*(3.6-i*.9),y+.02,F-.5,.6);
  k.box(br,1.35,3.05,F+.03,.05,.05,.05);
  return top}
// plain neighbours: same height rules as the real row, three or two storeys
function shop(k,m,sh,x,w,floors,sign,o={}){const t=trim(),g=4,f=3.8,top=g+f*(floors-1),n=o.n||3,z=F-P,step=(w-.9)/n;shell(k,m,x,w,top,g,Math.max(8,top-.6));
  const H=[...Array(n)].map((_,i)=>({x:(i-(n-1)/2)*step,y:.75,w:o.ww||1,h:2.2}));k.box(dark(),x,g+.05,F-1.2,w-.4,top-g-.1,.05);
  for(let q=0;q<floors-1;q++){const y=g+q*f;k.wall(m,x,y,F,w,f,H,.3);k.mould(t,x,y-.12,F,w,[[.08,0],[.14,.1],[.22,.16],[.22,.26]]);for(const[i,e]of H.entries()){if((i+q+(o.s||0))%3==1)k.window(x+e.x,y+.75,F,e.w,2.2,{frame:t});else louvre(k,sh,x+e.x,y+.75,F-.07,e.w,2.2);k.box(t,x+e.x,y+.63,F+.06,e.w+.24,.12,.24);k.box(t,x+e.x,y+2.95,F+.05,e.w+.24,.14,.2);k.box(t,x+e.x,y+3.2,F+.02,e.w*.7,.1,.06)}}
  for(const s of[-1,1]){k.box(m,x+s*(w/2-.24),.2,F-.24,.48,g-.2,.48);k.box(t,x+s*(w/2-.24),3,F-.24,.58,.14,.58);k.box(t,x+s*(w/2-.22),g,F+.06,.36,top-g,.12)}
  k.wall(m,x,3.1,F,w,.95,[{x:0,y:0,w:w-1,h:.35}],.4);if(sign){k.box(dark(),x,3.38,F+.03,w-1,.6,.08);pic(k,sign,x,3.68,F+.08,w-1.1,sign=='hor'?.52:.55)}
  k.mould(t,x,top-.05,F,w,[[.14,0],[.2,.12],[.4,.22],[.42,.34]]);k.box(m,x,top+.25,F-.15,w,.85,.3);k.box(t,x,top+1.1,F-.15,w+.02,.12,.42);if(o.ped){const e=new T.ExtrudeGeometry(new T.Shape([[-1.9,0],[-1.9,.22],[-1.35,.26],...[...Array(13)].map((_,i)=>{const a=PI-i*PI/12;return[Math.cos(a)*1.2,.3+Math.sin(a)*.62]}),[1.35,.26],[1.9,.22],[1.9,0]].map(p=>new T.Vector2(...p))),{depth:.3,bevelEnabled:false});k.add(t,e,x,top+1.2,F-.3);const f=e.clone();f.scale(.8,.76,.2);k.add(m,f,x,top+1.27,F-.02);for(const s of[-1,1])k.lathe(t,x+s*(w/2-.25),top+1.22,F-.15,[[.13,0],[.07,.07],[.17,.24],[.12,.42],[.001,.6]],10)}
  k.box(grey(),x,0,F-P/2+.1,w,.2,P+.2);k.box(cement(),x,.12,F-P/2+.02,w-.96,.09,P-.12);way(k,x,w,g-.22);k.box(m,x,3.2,z-.1,w,.8,.2);room(k,o.in||trim(),x,w,5,g-.1);k.dentils(t,x,top-.2,F,w-.2,0,.1);for(let i=0;i<4;i++)for(const s of[-1.4,0,1.4])k.box(dark(),x+s,3.34+i*.1,z+.005,.7,.05,.02);
  // folding timber doors, or a rolled-up shop front
  if(o.open){for(const s of[-1,1])k.box(m,x+s*(w/2-.4),.2,z-.1,.6,3,.2);k.box(mat.lamp(),x,2.98,z-.7,1.4,.05,.08);k.box(iron(),x,3.02,z-.12,w-1.3,.22,.24);for(const s of[-1,1])k.box(iron(),x+s*(w/2-.74),.2,z-.06,.07,2.9,.1);goods(k,o.open,x,w,z,sh)}else{for(const s of[-1,1])k.box(m,x+s*(w/2-.4),.2,z-.1,.6,3,.2);const q=Math.round((w-1.4)/.7),d=(w-1.4)/q;for(let i=0;i<q;i++){const c=x-(w-1.4)/2+(i+.5)*d;if(q>4&&(i==2||i==3)){k.at(x-(w-1.4)/2+(i==2?2:4)*d,.2,z-.05,i==2?1.35:-1.35,e=>e.box(sh,i==2?d/2:-d/2,0,0,d-.03,3,.06));continue}k.box(sh,c,.2,z-.08,d-.03,3,.06);for(const y of[.4,1.35,2.3])k.box(t,c,y,z-.045,d-.2,.03,.02).box(sh,c,y+.1,z-.04,d-.2,.55,.03)}}
  if(o.blind)for(const s of o.blind)blind(k,x+s,3.02,F-.42,(w-1.2)/2-.1,o.bh||1.2);
  if(o.ac)k.aircon(x+o.ac,g+.02,F+.18);k.cyl(pipe(),x+w/2-.08,.2,F+.17,.045,top-.3,.045,8);for(let i=1;i*1.8<top;i++)k.box(pipe(),x+w/2-.08,i*1.8,F+.14,.14,.05,.12);
  k.box(iron(),x-w/2+.62,1.5,z+.09,.34,.5,.16);k.box(dark(),x-w/2+.62,1.78,z+.175,.2,.13,.01);k.cyl(iron(),x-w/2+.62,2,z+.06,.015,1.2,.015,6);
  // ferns that root in old cornices
  if(o.fern)for(const[a,b]of o.fern)for(let i=0;i<9;i++)k.add(mat.flat(0x35602c,.7),new T.ConeGeometry(.035,.5,4),x+a+Math.sin(i*2.4)*.16,b+.12,F+.2+Math.cos(i*2.4)*.1,i*2.4,.7+(i%3)*.25);
  return top}
// coffee shop tables and counter, or biscuit shelves
function goods(k,kind,x,w,z,sh){const br=brown(),t=trim();if(kind=='kopi'){k.box(br,x-1.1,.2,z-3.6,2.2,1,.55).box(t,x-1.1,1.2,z-3.6,2.3,.05,.65);for(let i=0;i<4;i++)k.cyl(tin(),x-1.9+i*.42,1.25,z-3.6,.1,.3+.08*(i%2),.08,12);
    for(const[a,b]of[[-1.3,-1.3],[1.3,-1.4],[1.2,1.15]]){table(k,x+a,z+b);chair(k,x+a-.62,z+b,PI/2);chair(k,x+a+.62,z+b,-PI/2)}for(const y of[1.7,2.1])k.box(br,x-1.1,y,z-4.85,2.2,.04,.25);for(let i=0;i<14;i++)k.cyl(i%3?t:tin(),x-2.05+(i%7)*.32,i<7?1.74:2.14,z-4.83,.06,.2,.05,8)}
  else{k.box(sh,x,.2,z-1,w-2.4,.85,.6).box(mat.glass(),x,1.05,z-1,w-2.5,.35,.5).box(t,x,1.4,z-1,w-2.4,.04,.6);for(const s of[-1,1])for(let j=0;j<4;j++){k.box(br,x+s*(w/2-.42),.5+j*.6,z-2.9,.35,.04,2.6);for(let i=0;i<7;i++)k.box((i+j)%3?tin():t,x+s*(w/2-.42),.54+j*.6,z-1.85-i*.35,.24,.3,.24)}for(let i=0;i<4;i++)k.cyl(tin(),x-1.5+i*.45,.2,z+.4,.17,.55,.17,14).cyl(t,x-1.5+i*.45,.75,z+.4,.175,.05,.175,14)}}
export function build(){const k=new Kit();hanchin(k);
  const hy=white(),gn=green();shop(k,hy,gn,-7.6,6.2,3,'hor',{ped:1,in:cream()});
  shop(k,blue(),gn,7.36,5.72,2,'kopi',{s:1,open:'kopi',blind:[-1.2,1.2],bh:.75,ac:1.9,fern:[[-2.2,7.9]]});shop(k,pink(),brown(),13.08,5.72,2,null,{s:2,blind:[1.2],bh:1.3,fern:[[1.4,7.9],[-1,4.1]]});shop(k,hy,gn,18.8,5.72,2,'shop',{open:'biskut',blind:[-1.2],bh:.6});shop(k,blue(),brown(),24.52,5.76,2,null,{s:1,ped:1,ac:-1.6,fern:[[2.2,7.9]]});
  // side windows on the open north and south ends, street name plate on the corner
  const side=(X,ry,sg,rows,h,sh)=>{const f=fn=>k.at(X,0,0,ry,fn);// in here x runs along the side wall
    f(q=>{const u=z=>sg*z;for(const y of rows)for(const z of[3.6,.2,-3.6,-14.5,-18.2,-22,-25.8]){if(z<-10&&y>6)continue;const w=z<-10?.95:1.1,wh=z<-10?1.3:1.8;q.box(dark(),u(z),y,.005,w,wh,.02).box(trim(),u(z),y-.12,.07,w+.3,.12,.24).box(trim(),u(z),y+wh,.06,w+.3,.12,.22);for(const s of[-1,1])q.box(trim(),u(z)+s*(w/2+.05),y,.03,.1,wh,.1);if((z*7|0)%3)louvre(q,sh,u(z),y,.06,w,wh);else{louvre(q,sh,u(z)-w/4,y,.06,w/2,wh);q.at(u(z)+w/2,y,.08,-.9*1,e=>{e.box(sh,-w/4,0,0,w/2,wh,.045);for(let i=1;i<12;i++)e.box(sh,-w/4,i*wh/12,.03,w/2-.12,.03,.02)});q.box(mat.glass(),u(z)+w/4,y,.03,w/2,wh,.02)}}
      for(const z of[2,-4.4,-16.4,-24]){for(let i=0;i<4;i++)q.box(dark(),u(z),2.5+i*.13,.01,.8,.07,.03);q.box(trim(),u(z),2.4,.05,1,.08,.12)}
      q.mould(trim(),u(-.85),3.9,0,13,[[.06,0],[.1,.08],[.1,.18]]);q.mould(trim(),u(-20.2),3.9,0,18.6,[[.06,0],[.1,.08],[.1,.18]]);if(h>9)q.mould(trim(),u(-.85),7.7,0,13,[[.06,0],[.1,.08],[.1,.18]]);
      q.box(grey(),u(-12),0,.07,35,.42,.14).box(grey(),u(-12),0,.45,35,.07,.7);
      for(const z of[-6.9,-11.4,-20.1,-29.3]){const H=z<-10?(h>9?9.4:6.6):h-.2;q.cyl(pipe(),u(z),0,.1,.055,H,.055,8);for(let i=1;i*1.8<H;i++)q.box(pipe(),u(z),i*1.8,.08,.16,.05,.14)}
      for(const[z,y]of[[1.9,5],[-16.3,4.6],[-23.9,2.95]]){q.aircon(u(z),y,0);q.box(pipe(),u(z)-.5,.4,.05,.05,y,.05)}
      q.box(dark(),u(-13.2),.42,.02,1,2.1,.04).box(trim(),u(-13.2),2.52,.05,1.3,.13,.16);for(let i=0;i<6;i++)q.box(sh,u(-13.2)-.41+i*.165,.42,.05,.15,2.05,.04);
      for(let i=0;i<3;i++)q.box(iron(),u(-9.2)+(i-1)*.55,1.4,.11,.42,.6,.2);q.cyl(iron(),u(-9.2),2,.08,.02,1.9,.02,6)})};
  side(-10.7,-PI/2,1,[4.7,8.5],11.6,gn);side(27.4,PI/2,-1,[4.7],7.8,brown());
  // service wires along the row
  k.wire([-10.6,7.55,F+.12],[4.5,7.6,F+.3],.18);k.wire([4.5,7.45,F+.3],[16,7.3,F+.1],.25);k.wire([16,7.3,F+.1],[27.3,7.4,F+.1],.22);k.wire([-10.72,7.5,7.8],[-10.8,7.2,-9.2],.3);
  pic(k,'street',-10.73,3.2,6.8,1.5,.23,-PI/2);
  return k.done()}
export function far(){const k=new Kit(),d=dark(),t=trim(),l=F+7.3,zf=(F-7.3)/2,zb=(B-11)/2,lb=-11-B,pl=(m,x,y,w,h)=>k.add(m,new T.PlaneGeometry(w,h),x,y+h/2,F+.03);
  const front=(m,x,w,h)=>k.box(m,x,0,zf,w,h+1.1,l),back=(m,x,w,h)=>k.box(m,x,0,zb,w,h,lb),roof=(x,w,h,hb)=>k.at(x,h+1.12,zf-.3,PI/2,q=>q.gable(mat.tile(),0,0,0,l-.6,1.7,w)).at(x,hb,zb,PI/2,q=>q.gable(mat.tile(),0,0,0,lb,2.6,w));
  front(cream(),0,W,12.3);back(cream(),0,W,10);roof(0,W,12.3,10);front(white(),-7.6,6.2,11.6);back(white(),-7.6,6.2,10);roof(-7.6,6.2,11.6,10);
  for(const[i,m]of[blue(),pink(),white(),blue()].entries())front(m,7.36+i*5.72,5.72,7.8);back(blue(),15.94,22.9,7);roof(15.94,22.9,7.8,7);
  for(const[x,h,m]of[[-10.72,12.72,white()],[27.42,8.92,blue()]])k.at(x,h,zf-.3,PI/2,q=>q.gable(m,0,0,0,l-.6,1.72,.06));
  pl(d,-7.6,.2,5.2,3);pl(d,0,.2,7.9,3.2);pl(d,15.9,.2,22,2.9);
  for(const y of[5,9.3])for(const x of[-2.96,0,2.96])pl(brown(),x,y,x?2.2:2.6,2.6);for(const y of[4.75,8.55])pl(green(),-7.6,y,4.6,2.2);for(let i=0;i<4;i++)pl(i%2?brown():green(),7.36+i*5.72,4.75,4.3,2.2);
  k.box(t,0,12.8,F+.1,W,.5,.6);k.box(cream(),0,13.4,F-.1,3,2.4,.3);k.box(cream(),0,13.3,F-2,2.9,3.3,2.9);
  k.lathe(cream(),0,16.6,F-2,[[1.5,0],[1.2,.9],[.6,1.45],[.001,2.9]],8);
  return k.done(false)}
