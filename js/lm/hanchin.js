// Han Chin Pet Soo with the shophouse row it stands in (the map has the whole block as one outline).
// One shoplot wide, as in photos of 2010 and 2020: a wide arch over red steps, a round bay above it under a ribbed half dome, a curved gable, green tile strips on the piers.
import {Kit,mat,T} from './kit.js';
// local x runs south along the street, z = 8 is the street face, z = -29.7 the back lane
export const info={id:'hanchin',name:'Han Chin Pet Soo',cat:'museum',x:654.1,z:113.7,ry:-1.8484,hide:15,clear:18,label:18,solid:[[8.35,-12.05,38.1,35.2],[0,7.1,7.4,3.1],[-10.4,7.7,.6,.6]],enter:[0,9.2]};
const F=8,B=-29.7,P=2.4,W=7.4,PI=Math.PI;
const cream=()=>mat.plaster(0xf2e8c6,.4),trim=()=>mat.plaster(0xf5efdc,.38),white=()=>mat.plaster(0xe2dfd2,.44),blue=()=>mat.plaster(0x9db4b4,.75),pink=()=>mat.plaster(0xd9bd94,.7),orange=()=>mat.plaster(0xc77f4e,.5),red=()=>mat.plaster(0x96423a,.5),paint=()=>mat.flat(0xf0eee4,.6),brown=()=>mat.wood(0x5d3c26),green=()=>mat.wood(0x38594c),grey=()=>mat.stone(0x9a958a),dark=()=>mat.flat(0x1c1815,.9),iron=()=>mat.flat(0x55585a,.6,.4),cement=()=>mat.floorTile(0xc4b08a,0x8d4335,0x39524d),tin=()=>mat.flat(0xc9a24a,.4,.6),bamboo=()=>mat.flat(0x8f7850,.9),pipe=()=>mat.flat(0xcfc8b8,.7);
// one picture holds every sign and tile: [x,y,w,h] in 1024ths
const R={name:[0,0,1024,200],eng:[0,200,1024,80],year:[0,280,300,120],hor:[300,280,724,80],street:[300,360,400,60],peacock:[0,420,170,340],flower:[170,420,170,170],floor:[340,420,512,170],board:[860,420,150,300],kopi:[340,600,500,90],shop:[340,700,500,90],plain:[170,600,160,160]};
const atlas=()=>mat.picture('hanchin',1024,1024,(c,w,h)=>{const box=(r,f)=>{c.fillStyle=f;c.fillRect(...r)},txt=(s,x,y,size,f,sp=0,fam='Georgia,"Times New Roman",serif')=>{c.fillStyle=f;c.font=$c(["bold ",0,"px ",1],size,fam);c.textAlign='center';c.textBaseline='middle';if(!sp)c.fillText(s,x,y);else[...s].forEach((q,i)=>c.fillText(q,x+(i-(s.length-1)/2)*sp,y))},cn='"Noto Serif TC","Noto Serif CJK TC","Songti TC",PMingLiU,"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif';
  box([0,0,w,h],'#f3ead2');
  c.strokeStyle='#8a2a1c';c.lineWidth=6;c.strokeRect(14,12,996,176);txt('閒真別墅',512,104,142,'#7d2417',236,cn);
  txt('HAN CHIN PET SOO',512,242,56,'#5b2a1a',56);txt('1929',150,342,92,'#7d2417',62);
  box(R.hor,'#6b2418');txt('HO YAN HOR MUSEUM',662,322,46,'#f0dfae',38);
  box(R.street,'#1f4f38');c.strokeStyle='#eee';c.lineWidth=3;c.strokeRect(306,366,388,48);txt('JALAN BIJEH TIMAH',500,391,30,'#f4f4ee',0,'Arial,sans-serif');
  // glazed tiles: a green peacock with its tail spread, seen from the front; original drawing
  {const[x,y,W2,H2]=R.peacock;box(R.peacock,'#e6dcae');for(const q of[85,255]){c.save();c.translate(x+85,y+q);c.fillStyle='#1d5a3c';c.beginPath();c.ellipse(0,0,72,76,0,0,7);c.fill();for(let r=1;r<4;r++)for(let i=0,n=6+r*5;i<n;i++){const a=i*2*PI/n+r;c.fillStyle='#3d8a55';c.beginPath();c.arc(Math.cos(a)*r*20,Math.sin(a)*r*21,6,0,7);c.fill();c.fillStyle='#17402f';c.beginPath();c.arc(Math.cos(a)*r*20,Math.sin(a)*r*21,2.6,0,7);c.fill()}c.fillStyle='#24557d';c.beginPath();c.ellipse(0,16,11,24,0,0,7);c.fill();c.beginPath();c.arc(0,-14,7,0,7);c.fill();c.restore()}c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=2;c.strokeRect(x+1,y+1,W2-2,H2/2-2);c.strokeRect(x+1,y+H2/2,W2-2,H2/2-2);c.beginPath();c.moveTo(x+85,y);c.lineTo(x+85,y+H2);for(const q of[85,255]){c.moveTo(x,y+q);c.lineTo(x+W2,y+q)}c.stroke()}
  {const[x,y]=R.flower;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=x+i*85,Y=y+j*85;box([X,Y,84,84],'#e6dfc2');c.strokeStyle='#2f6b52';c.lineWidth=5;c.strokeRect(X+4,Y+4,76,76);c.fillStyle='#b8455c';for(let a=0;a<8;a++){c.beginPath();c.ellipse(X+42+17*Math.cos(a*PI/4),Y+42+17*Math.sin(a*PI/4),12,6,a*PI/4,0,7);c.fill()}c.fillStyle='#2f7a55';for(const[a,b]of[[14,14],[70,14],[14,70],[70,70]]){c.beginPath();c.arc(X+a,Y+b,8,0,7);c.fill()}c.fillStyle='#e8bf48';c.beginPath();c.arc(X+42,Y+42,8,0,7);c.fill()}}
  // cement floor tiles: pale eight-sided stars with a green cross on brown
  {const[x,y,W2]=R.floor,s=W2/12;for(let i=0;i<12;i++)for(let j=0;j<4;j++){const X=x+(i+.5)*s,Y=y+(j+.5)*s;box([X-s/2,Y-s/2,s+1,s+1],'#5a4131');c.fillStyle='#b06a3c';for(const[a,b]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]){c.beginPath();c.moveTo(X+a*s,Y+b*s);c.lineTo(X+a*s*.4,Y+b*s);c.lineTo(X+a*s,Y+b*s*.4);c.fill()}c.fillStyle='#dccfa6';c.beginPath();for(let a=0;a<8;a++)c.lineTo(X+Math.cos((a+.5)*PI/4)*s*.46,Y+Math.sin((a+.5)*PI/4)*s*.46);c.fill();c.fillStyle='#66804c';for(let a=0;a<4;a++){const u=Math.cos(a*PI/2),v=Math.sin(a*PI/2);c.beginPath();c.moveTo(X+u*s*.42-v*s*.13,Y+v*s*.42+u*s*.13);c.lineTo(X+u*s*.42+v*s*.13,Y+v*s*.42-u*s*.13);c.lineTo(X,Y);c.fill()}c.fillStyle='#3b2a20';c.fillRect(X-5,Y-5,10,10);c.fillStyle='#d79a4a';c.fillRect(X-2.5,Y-2.5,5,5)}}
  box(R.board,'#7d2417');txt('MUSEUM',935,480,26,'#f0dfae');txt('閒真別墅',935,540,30,'#f0dfae',0,cn);c.fillStyle='#f0dfae';for(let i=0;i<6;i++)c.fillRect(885,590+i*18,100-(i%3)*16,5);
  box(R.kopi,'#e8dcb8');txt('KEDAI KOPI  茶室',590,646,46,'#27503f',0,$c(["Georgia,",0],cn));box(R.shop,'#2a4a5c');txt('BISKUT  餅家',590,746,50,'#f3e6bb',0,$c(["Georgia,",0],cn));
  box(R.plain,'#c98f2e');c.strokeStyle='#e6dcae';c.lineWidth=5;for(let i=0;i<6;i++)for(let j=0;j<5;j++){c.beginPath();for(let a=0;a<6;a++)c.lineTo(R.plain[0]+i*32+(j%2)*16+Math.sin(a*PI/3)*18,R.plain[1]+8+j*36+Math.cos(a*PI/3)*18);c.closePath();c.stroke()}});
// raised gold letters and the green name, on a clear ground
const gold=()=>mat.picture('hanchin-gold',1024,256,c=>{c.clearRect(0,0,1024,256);c.textAlign='center';c.textBaseline='middle';const put=(s,x,y,w,f,size)=>{c.font=size;c.fillStyle='#6d5320';c.fillText(s,x+2,y+3,w);c.fillStyle=f;c.fillText(s,x,y,w)};[...'HANCHINPETSOO'].forEach((s,i)=>put(s,i*78+39,44,74,'#cfa63c','bold 72px Georgia,"Times New Roman",serif'));[...'墅別真閒'].forEach((s,i)=>put(s,i*160+80,170,156,'#cfa63c','900 142px "Noto Serif TC","Noto Serif CJK TC","Songti TC",PMingLiU,"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif'));c.fillStyle='#1f7a4a';c.font='bold 62px Georgia,serif';c.fillText('Han Chin',830,140,340);c.fillText('Pet Soo',830,214,300)},{alpha:1});
const letter=(k,i,cn,x,y,z,s,ry=0,rz=0)=>{const g=new T.PlaneGeometry(s,s),u=g.attributes.uv,[a,b,c]=cn?[i*160,90,160]:[i*78,4,78];for(let j=0;j<4;j++)u.setXY(j,(a+u.getX(j)*c)/1024,1-(b+(1-u.getY(j))*c)/256);return k.add(gold(),g,x,y,z,ry,0,rz)};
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
// shape bounded above by a flat arc of half width a and crown rise r, springing at y0
const arcR=(a,r)=>(a*a+r*r)/2/r;
const under=(p,a,y0,y1,r)=>{const R=arcR(a,r),q=Math.asin(a/R);p.moveTo(-a,y0);p.lineTo(-a,y1);p.absarc(0,y1+r-R,R,PI/2+q,PI/2-q,true);p.lineTo(a,y0);p.lineTo(-a,y0);return p};
const arcStrip=(k,m,a,y1,r,w,d,z,n=18)=>{const R=arcR(a,r),q=Math.asin(a/R),c=y1+r-R;for(let i=0;i<n;i++){const b=-q+(i+.5)*2*q/n;k.add(m,new T.BoxGeometry(2*(R+w/2)*Math.sin(q/n)+.01,w,d),Math.sin(b)*(R+w/2),c+Math.cos(b)*(R+w/2),z,0,0,-b)}};
const crossed=(k,m,x,y,z,w,h,n=3)=>{const a=Math.atan2(h,w/n),l=Math.hypot(h,w/n);for(let i=0;i<n;i++)for(const s of[-1,1])k.add(m,new T.BoxGeometry(l,.07,.06),x-w/2+(i+.5)*w/n,y+h/2,z,0,0,s*a);k.box(m,x,y-.04,z,w,.08,.08).box(m,x,y+h-.04,z,w,.08,.08)};
function hanchin(k){const c=cream(),t=trim(),br=brown(),wh=paint(),rd=red(),fl=.72,g=5,top=10.3,a=2.95,PX=3.32,PW=.76;
  shell(k,c,0,W,top,g,9.8);
  // ---- street wall below: one wide flat arch between two piers
  {const s=new T.Shape([[-W/2,0],[W/2,0],[W/2,g],[-W/2,g]].map(p=>new T.Vector2(...p)));s.holes.push(under(new T.Path(),a,.001,3.2,1.35));k.add(c,new T.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false,curveSegments:18}),0,0,F-.45);
    // joints of the arch stones run out like rays; a keystone carries the bay
    const R=arcR(a,1.35),cy=4.55-R;for(let i=-8;i<=8;i++){if(!i)continue;const b=i*.094,e=Math.min((4.9-cy)/Math.cos(b),2.93/Math.max(.01,Math.abs(Math.sin(b)))),l=e-R;if(l>.12)k.add(iron(),new T.BoxGeometry(.022,l,.012),Math.sin(b)*(R+l/2),cy+Math.cos(b)*(R+l/2),F+.002,0,0,-b)}
    k.box(t,0,4.42,F+.02,.5,.5,.5).box(t,0,4.3,F+.06,.34,.14,.42).box(t,0,4.86,F+.2,.62,.14,.9)}
  for(const s of[-1,1]){const x=s*PX;k.box(t,x,0,F-.18,PW,g,.62).box(rd,x,0,F-.16,PW+.12,.62,.76).box(t,x,.62,F-.17,PW+.06,.1,.7);
    // strips of tiles on the street side and inside the arch
    for(const[dx,z,ry,w]of[[0,F+.134,0,.42],[-s*(PW/2+.004),F-.18,-s*PI/2,.36]]){const u=dx?.36:.42,X=x+dx;let y=1.05;for(const p of['peacock','flower','peacock','flower'])if(p=='flower'){pic(k,p,X,y+u/2,z,u,u,ry);y+=u}else{pic(k,p,X,y+u,z,u,u*2,ry);y+=2*u}
      k.at(X,0,z,ry,q=>q.box(c,-u/2-.03,1.02,.012,.05,y-.98,.03).box(c,u/2+.03,1.02,.012,.05,y-.98,.03).box(c,0,.98,.012,u+.11,.05,.03).box(c,0,y,.012,u+.11,.05,.03))}
    // upper order with sunk panels, cap and pointed finial
    k.box(t,x,g,F+.06,PW-.06,top-g,.24).box(c,x,g+1.75,F+.185,PW-.3,top-g-2.4,.02);const v=new T.CylinderGeometry(.24,.001,.42,3);v.scale(1,1,.16);k.add(c,v,x,g+1.05,F+.19);
    k.box(t,x,top-.15,F+.05,PW+.14,.12,.42).box(t,x,top-.03,F+.05,PW+.26,.14,.54);k.box(t,x,top+.11,F-.05,.62,1.05,.62).box(t,x,top+1.16,F-.05,.78,.12,.78);k.add(t,new T.CylinderGeometry(.03,.42,.78,4),x,top+1.67,F-.05,PI/4)}
  // band between the storeys
  k.mould(t,0,g-.1,F,W+.06,[[.1,0],[.16,.1],[.26,.2],[.28,.36]]);
  // ---- upper wall with a dark opening behind the bay
  k.wall(c,0,g,F,2*a,top-g,[{x:0,y:1.2,w:2.3,h:2.1}],.32);k.box(dark(),0,g+.05,F-1.6,W-.6,top-g-.3,.05);
  for(const s of[-1,1]){const x=s*2.2;// panel, small vent, round-headed relief with dots
    k.box(t,x,g+.5,F,1.05,.05,.06).box(t,x,g+1.15,F,1.05,.05,.06);const v=new T.CylinderGeometry(.24,.001,.36,3);v.scale(1.2,1,.16);k.add(t,v,x,g+.86,F+.03);k.box(t,x,g+1.3,F+.02,1.2,.09,.12);
    k.box(t,x,g+3.05,F+.02,1.2,.08,.12);k.box(dark(),x,g+2.45,F+.006,.62,.42,.02);for(let i=0;i<4;i++)k.box(t,x,g+2.48+i*.1,F+.02,.62,.035,.04);
    const r=new T.Shape();under(r,.5,0,.1,.32);k.add(t,new T.ExtrudeGeometry(r,{depth:.05,bevelEnabled:false}),x,g+3.16,F);for(const[u,y]of[[-.3,.14],[-.1,.14],[.1,.14],[.3,.14],[-.15,.28],[.15,.28]])k.add(dark(),new T.CircleGeometry(.038,8),x+u,g+3.16+y,F+.056);
    k.cyl(pipe(),s*2.86,.7,F+.2,.05,top-1.1,.05,8);for(let i=1;i<6;i++)k.box(pipe(),s*2.86,i*1.75,F+.17,.15,.05,.14)}
  k.mould(t,0,top-.32,F,2*a,[[.06,0],[.1,.1],[.2,.18],[.22,.3]]);
  // ---- the round bay
  const Q=1.5,O=.72,hd=(m,y,h,r,r2=r,open=false)=>{const e=new T.CylinderGeometry(r2,r,h,26,1,open,-PI/2,PI);e.scale(1,1,O);k.add(m,e,0,y+h/2,F)},on=(b,r,fn)=>k.at(Math.sin(b)*r,0,F+Math.cos(b)*r*O,Math.atan2(Math.sin(b)*O,Math.cos(b)),fn);
  hd(t,g-.34,.34,.55,1.2);hd(t,g,.16,1.62);hd(t,g+.16,.1,1.55);hd(c,g+.26,.92,Q-.08);hd(t,g+1.18,.12,1.6);
  hd(mat.glass(),g+1.3,1.85,Q-.12,Q-.12,true);hd(t,g+3.15,.1,1.56);hd(c,g+3.25,.42,Q);hd(t,g+3.67,.08,1.55);hd(c,g+3.75,1.1,Q);hd(t,g+4.85,.1,1.58);hd(t,g+4.95,.12,1.74);hd(t,g+5.07,.1,1.82);
  const N=5,st=PI/N;for(let i=0;i<=N;i++){const b=-PI/2+i*st;on(b,Q-.04,q=>q.box(t,0,g+1.3,0,.17,1.85,.17).box(t,0,g+.26,.02,.17,.92,.12).box(t,0,g+3.75,-.02,.07,1.1,.12))}
  for(let i=0;i<N;i++){const b=-PI/2+(i+.5)*st,w=i%4?.74:.62;on(b,Q-.12,q=>{q.box(wh,0,g+1.3,.05,w,.07,.06).box(wh,0,g+3.08,.05,w,.07,.06).box(wh,0,g+1.3,.05,.06,1.85,.06);for(const s of[-1,1]){q.box(wh,s*w*.47,g+1.3,.05,.05,1.85,.06);for(let j=0;j<4;j++)q.box(wh,s*w/4,g+1.7+j*.36,.05,w/2,.025,.035)}});
    on(b,Q-.02,q=>{crossed(q,t,0,g+.38,-.02,w,.62,2);for(const u of[-.2,0,.2])q.add(dark(),new T.CircleGeometry(.04,8),u,g+3.46,.03)})}
  // four gold characters, read from right to left as on the house, each in its panel
  for(let i=0;i<4;i++)on((i-1.5)*.46,Q,q=>letter(q,i,1,0,g+4.3,.045,.74));
  // ribbed half dome
  {const e=new T.SphereGeometry(1.42,24,6,0,PI,0,PI/2);e.scale(1,.7,O);k.add(t,e,0,g+5.17,F);for(let i=0;i<=12;i++){const r=new T.TorusGeometry(1.4,.12,5,7,PI/2);r.rotateY(-PI*(.02+.96*i/12));r.scale(1,.7,O);k.add(t,r,0,g+5.17,F)}k.lathe(t,0,g+6.1,F+.1,[[.24,0],[.26,.06],[.14,.14],[.18,.26],[.08,.38],[.001,.44]],12)}
  // ---- parapet and curved gable with the gold name
  k.box(c,0,top,F-.16,2*a,.62,.32);for(const s of[-1,1])k.box(t,s*2.62,top+.62,F-.16,.66,.1,.46);
  {const s=new T.Shape();under(s,2.35,0,.62,1.35);k.add(c,new T.ExtrudeGeometry(s,{depth:.32,bevelEnabled:false,curveSegments:20}),0,top,F-.31);arcStrip(k,t,2.35,top+.62,1.35,.12,.5,F-.15);
    const R=arcR(2.35,1.35),cy=top+1.97-R,L=[2,3,4,5,6,7,8,9],P=[-.8,-.655,-.51,-.365,.365,.51,.655,.8];/* CHIN / PET on the curve, the rest on the level parts */
    [[3,-.8],[4,-.63],[5,-.47],[6,-.33],[7,.4],[8,.58],[9,.76]].forEach(([i,b])=>letter(k,i,0,Math.sin(b)*(R-.26),cy+Math.cos(b)*(R-.26),F+.03,.34,0,-b));
    [[0,-2.82],[1,-2.52],[2,-2.22]].forEach(([i,x])=>letter(k,i,0,x,top+.34,F+.03,.32));[[10,2.2],[11,2.5],[12,2.8]].forEach(([i,x])=>letter(k,i,0,x,top+.34,F+.03,.32));
    k.cyl(iron(),0,top+2,F-.16,.03,2.6,.02,6)}
  // ---- raised five-foot way behind the arch, red steps with rails
  const z=F-P;k.box(rd,0,0,F-P/2+.1,W-.1,fl-.02,P);{const f=new T.PlaneGeometry(1,1),u=f.attributes.uv,[A,B2,C2,D2]=R.floor;for(let i=0;i<4;i++)u.setXY(i,(A+2+u.getX(i)*(C2-4))/1024,1-(B2+2+(1-u.getY(i))*(D2-4))/1024);f.scale(W-.3,P,1);k.add(atlas(),f,0,fl+.002,F-P/2+.08,0,-PI/2)}
  for(let i=0;i<4;i++)k.box(rd,0,0,F+.02+(4-i)*.13,4.9,(i+1)*.144,(4-i)*.26).box(iron(),0,(i+1)*.144,F+.02+(4-i)*.26-.03,4.9,.006,.03);
  for(const x of[-1,1]){const p=[[F+.95,.95],[F+.05,1.55]];for(const[Z,h]of p)k.cyl(rd,x*1.1,Z>F+.5?0:.5,Z,.025,Z>F+.5?h:h-.5,.025,8);k.add(rd,new T.CylinderGeometry(.03,.03,1.09,8),x*1.1,1.25,F+.5,0,-.983)}
  for(const s of[-1,1])k.pot(s*2.75,0,F+.55,1.35,s>0?0x2f5d63:0x2f5d63).pot(s*2.55,fl,z+.55,1.1,0x2f5d63);way(k,-3.1,1.15,g-.2);way(k,3.1,1.15,g-.2);
  // back wall of the way: timber arch, white grille doors between two latticed windows, tiled panels below
  {const s=new T.Shape([[-W/2+.1,0],[W/2-.1,0],[W/2-.1,4.2],[-W/2+.1,4.2]].map(p=>new T.Vector2(...p)));s.holes.push(under(new T.Path(),2.2,.001,2.85,.62));k.add(c,new T.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false,curveSegments:14}),0,fl-.02,z-.25);
    k.at(0,fl,z-.1,0,q=>{arcStrip(q,br,2.1,2.82,.62,.12,.16,0,14);for(const x of[-2.16,-.82,.82,2.16])q.box(br,x,0,0,.12,2.85,.16);q.box(br,0,2.62,0,4.3,.13,.16);
      for(const e of[-1,1]){q.box(c,e*1.49,0,-.05,1.24,1.02,.2).box(br,e*1.49,1.02,.02,1.3,.1,.2).box(rd,e*1.49,0,.07,1.3,.18,.08);q.box(mat.glass(),e*1.49,1.12,-.07,1.24,1.5,.03);for(const u of[-.31,.31])q.at(e*1.49+u,1.14,0,0,v=>{for(const w of[-.28,0,.28])v.box(wh,w,0,0,.03,1.46,.03);for(const y of[0,.72,1.43])v.box(wh,0,y,0,.56,.035,.03);for(let j=0;j<2;j++)for(const w of[-1,1])v.add(wh,new T.BoxGeometry(.75,.025,.025),0,.38+j*.7,0,0,0,w*1.18)});
        // tiles under the window: honey yellow with a green medallion
        q.box(cement(),e*1.49,.3,.056,.86,.62,.02);pic(q,'plain',e*1.49,.61,.07,.8,.56);{const g2=new T.PlaneGeometry(.24,.28),u=g2.attributes.uv,[A,B2,C2]=R.peacock;for(let i=0;i<4;i++)u.setXY(i,(A+8+u.getX(i)*(C2-16))/1024,1-(B2+6+(1-u.getY(i))*(C2-12))/1024);q.add(atlas(),g2,e*1.49,.61,.078)}
        // half of the folding grille door
        q.at(e*.39,.12,.02,0,v=>{for(const w of[-.36,0,.36])v.box(wh,w,0,0,.035,2.46,.035);for(const y of[0,.95,1.2,2.42])v.box(wh,0,y,0,.72,.045,.035);for(let j=0;j<13;j++)for(const w of[-1,1])if(j!=5&&j!=6)v.add(wh,new T.BoxGeometry(.76,.018,.015),0,.13+j*.19,0,0,0,w*.27)})}
      q.box(rd,0,0,0,1.6,.12,.2);
      // lattice in the fanlight
      for(let i=-6;i<=6;i++){const x=i*.3,h=.62*Math.sqrt(Math.max(0,1-(x/2.15)**2));if(i%3)q.box(br,x,2.72,0,.035,h,.05);else q.box(br,x,2.72,0,.06,h,.07)}q.box(br,0,2.95,0,3.3,.035,.05).box(mat.glass(),0,2.72,-.08,3.4,.45,.02)})}
  k.at(0,fl-.2,0,0,q=>{room(q,c,0,W,5.2,4);clubRoom(q,z)});
  // the name in green on a cane blind hung in the arch
  k.at(0,0,F-.5,0,q=>{blind(q,0,4.28,-.03,3.6,.62);q.box(brown(),0,4.26,-.05,3.7,.05,.05);const g2=new T.PlaneGeometry(1.7,.3),g3=g2.clone();for(const[e,b,v0,w]of[[g2,105,72,1],[g3,178,72,1]]){const u=e.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(660+u.getX(i)*340)/1024,1-(b+(1-u.getY(i))*v0)/256)}q.add(gold(),g2,-.82,3.97,.03).add(gold(),g3,.82,3.97,.03)});
  // lamps: in the way, over the bay, on the band
  for(const x of[-1.9,1.9])k.cyl(dark(),x,3.95,z+1.3,.015,.5,.015,5).add(mat.lamp(),new T.SphereGeometry(.17,12,8),x,3.9,z+1.3);
  for(const s of[-1,1])k.at(s*2.3,g+.3,F+.32,0,q=>q.box(iron(),0,0,-.06,.05,.05,.2).box(iron(),0,.05,.04,.22,.13,.12).add(mat.lamp(),new T.PlaneGeometry(.18,.1),0,.185,.04,0,-PI/2));
  // windows high on the long side walls, above the neighbours
  return top}
// plain neighbours: same height rules as the real row, three or two storeys
function shop(k,m,sh,x,w,floors,sign,o={}){const t=trim(),g=4,f=3.8,top=g+f*(floors-1),n=o.n||3,z=F-P,step=(w-.9)/n;shell(k,m,x,w,top,g,Math.max(8,top-.6));
  const E=o.eave,H=[...Array(n)].map((_,i)=>({x:(i-(n-1)/2)*step,y:.75,w:o.ww||1,h:E?2.35:2.2,arch:E?1:0}));k.box(dark(),x,g+.05,F-1.2,w-.4,top-g-.1,.05);
  for(let q=0;q<floors-1;q++){const y=g+q*f;k.wall(m,x,y,F,w,f,H,.3);k.mould(t,x,y-.12,F,w,[[.08,0],[.14,.1],[.22,.16],[.22,.26]]);if(E)for(const e of H){const r=e.w/2,s=y+.75+2.35-r,X=x+e.x;archTrim(k,E,X,s,F-.02,r,.13);k.box(E,X,y+.63,F+.06,e.w+.4,.12,.22);if(o.lv){louvre(k,sh,X,y+.75,F-.12,e.w,2.35-r);const g=new T.CircleGeometry(r,14,0,PI);k.add(sh,g,X,s,F-.16);for(let i=1;i<4;i++)k.box(paint(),X,s+i*.11,F-.15,2*r*Math.sqrt(1-(i*.11/r)**2)-.04,.03,.03);for(const u of[-1,1])k.box(dark(),X+u*e.w/4,y+1.35,F-.075,e.w*.24,.95,.02)}else{for(const u of[-.5,0,.5])k.box(dark(),X+u*r,y+.75,F-.14,.035,2.35-r+(u?r*.8:r*.95),.04);for(let i=1;i<5;i++)k.box(dark(),X,y+.75+i*.4,F-.14,e.w,.035,.04)}}else for(const[i,e]of H.entries()){if((i+q+(o.s||0))%3==1)k.window(x+e.x,y+.75,F,e.w,2.2,{frame:t});else louvre(k,sh,x+e.x,y+.75,F-.07,e.w,2.2);k.box(t,x+e.x,y+.63,F+.06,e.w+.24,.12,.24);k.box(t,x+e.x,y+2.95,F+.05,e.w+.24,.14,.2);k.box(t,x+e.x,y+3.2,F+.02,e.w*.7,.1,.06)}}
  for(const s of[-1,1]){k.box(m,x+s*(w/2-.24),.2,F-.24,.48,g-.2,.48);k.box(t,x+s*(w/2-.24),3,F-.24,.58,.14,.58);k.box(t,x+s*(w/2-.22),g,F+.06,.36,top-g,.12)}
  k.wall(m,x,3.1,F,w,.95,[{x:0,y:0,w:w-1,h:.35}],.4);if(sign){k.box(dark(),x,3.38,F+.03,w-1,.6,.08);pic(k,sign,x,3.68,F+.08,w-1.1,sign=='hor'?.52:.55)}
  if(E){k.add(mat.tile(),new T.BoxGeometry(w-.06,.1,1.75),x,top-.1,F+.35,0,.342);k.box(o.fas||brown(),x,top-.62,F+1.14,w-.04,.26,.05);k.box(brown(),x,top-.32,F+.5,w-.1,.03,1.2);k.box(E,x,top-.75,F+.04,w,.1,.12);for(const s of[-1,1])k.box(E,x+s*(w/2-.22),g+.2,F+.13,.2,top-g-1,.04);gutter(k,x,top-.4,F+1.25,w)}else{k.mould(t,x,top-.05,F,w,[[.14,0],[.2,.12],[.4,.22],[.42,.34]]);k.box(m,x,top+.25,F-.15,w,.85,.3);k.box(t,x,top+1.1,F-.15,w+.02,.12,.42);if(o.ped){const e=new T.ExtrudeGeometry(new T.Shape([[-1.9,0],[-1.9,.22],[-1.35,.26],...[...Array(13)].map((_,i)=>{const a=PI-i*PI/12;return[Math.cos(a)*1.2,.3+Math.sin(a)*.62]}),[1.35,.26],[1.9,.22],[1.9,0]].map(p=>new T.Vector2(...p))),{depth:.3,bevelEnabled:false});k.add(t,e,x,top+1.2,F-.3);const f=e.clone();f.scale(.8,.76,.2);k.add(m,f,x,top+1.27,F-.02);for(const s of[-1,1])k.lathe(t,x+s*(w/2-.25),top+1.22,F-.15,[[.13,0],[.07,.07],[.17,.24],[.12,.42],[.001,.6]],10)}}
  k.box(grey(),x,0,F-P/2+.1,w,.2,P+.2);k.box(cement(),x,.12,F-P/2+.02,w-.96,.09,P-.12);way(k,x,w,g-.22);k.box(m,x,3.2,z-.1,w,.8,.2);room(k,o.in||trim(),x,w,5,g-.1);if(!E)k.dentils(t,x,top-.2,F,w-.2,0,.1);for(let i=0;i<4;i++)for(const s of[-1.4,0,1.4])k.box(dark(),x+s,3.34+i*.1,z+.005,.7,.05,.02);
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
  const hy=white(),gn=green();shop(k,hy,paint(),-7.2,7,2,'hor',{eave:paint(),lv:1,fas:paint(),ww:1.15,in:cream()});
  shop(k,pink(),gn,6.96,6.52,2,null,{s:1,eave:orange(),ww:1.1,ac:-1.2});shop(k,hy,gn,13.08,5.72,2,'kopi',{s:2,open:'kopi',eave:trim(),blind:[-1.2,1.2],bh:.75,fern:[[-1,4.1]]});shop(k,pink(),gn,18.8,5.72,2,'shop',{open:'biskut',eave:orange(),blind:[-1.2],bh:.6});shop(k,hy,brown(),24.52,5.76,2,null,{s:1,ped:1,ac:-1.6,fern:[[2.2,7.9]]});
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
  side(-10.7,-PI/2,1,[4.7],7.8,gn);side(27.4,PI/2,-1,[4.7],7.8,brown());
  // service wires along the row
  k.wire([-10.6,7,F+.2],[-3.7,7.05,F+.25],.12);k.wire([3.7,6.95,F+.25],[16,6.9,F+.2],.2);k.wire([16,6.9,F+.2],[27.3,7,F+.2],.2);k.wire([-10.72,7.5,7.8],[-10.8,7.2,-9.2],.3);
  pic(k,'street',-10.73,3.2,6.8,1.5,.23,-PI/2);
  return k.done()}
export function far(){const k=new Kit(),d=dark(),t=trim(),l=F+7.3,zf=(F-7.3)/2,zb=(B-11)/2,lb=-11-B,pl=(m,x,y,w,h)=>k.add(m,new T.PlaneGeometry(w,h),x,y+h/2,F+.03);
  const front=(m,x,w,h)=>k.box(m,x,0,zf,w,h+1.1,l),back=(m,x,w,h)=>k.box(m,x,0,zb,w,h,lb),roof=(x,w,h,hb)=>k.at(x,h+1.12,zf-.3,PI/2,q=>q.gable(mat.tile(),0,0,0,l-.6,1.7,w)).at(x,hb,zb,PI/2,q=>q.gable(mat.tile(),0,0,0,lb,2.6,w));
  front(cream(),0,W,9.6);back(cream(),0,W,8.6);roof(0,W,9.7,8.6);
  const low=[[-7.2,7,white()],[6.96,6.52,pink()],[13.08,5.72,white()],[18.8,5.72,pink()],[24.52,5.76,white()]];for(const[x,w,m]of low)front(m,x,w,6.6);
  for(const[x,w]of[[-7.2,7],[15.55,23.7]]){back(white(),x,w,7);k.at(x,7.7,zf,PI/2,q=>q.gable(mat.tile(),0,0,0,l+1.2,2.8,w)).at(x,7,zb,PI/2,q=>q.gable(mat.tile(),0,0,0,lb,2.6,w));pl(d,x,.2,w-1,2.9)}
  for(const[x,w]of low)for(const e of[-1,0,1])pl(x==24.52?brown():d,x+e*w*.29,4.75,1,2.2);
  const a=new T.CircleGeometry(2.95,14,0,PI);a.scale(1,.46,1);k.add(d,a,0,3.2,F+.04);pl(d,0,.7,5.9,2.5);k.box(red(),0,0,F+.2,5.9,.7,1);k.box(t,0,4.95,F+.05,W,.3,.4);for(const s of[-1,1])k.box(t,s*3.32,0,F,.76,11.4,.3);
  const o=new T.CylinderGeometry(1.5,1.5,5,10,1,false,-PI/2,PI);o.scale(1,1,.72);k.add(cream(),o,0,7.6,F);const w=new T.CylinderGeometry(1.53,1.53,1.8,10,1,true,-PI/2,PI);w.scale(1,1,.72);k.add(d,w,0,7.4,F);const h=new T.SphereGeometry(1.5,10,3,0,PI,0,PI/2);h.scale(1,.7,.72);k.add(t,h,0,10.4,F);
  const c=new T.CircleGeometry(2.3,14,0,PI);c.scale(1,.62,1);k.add(cream(),c,0,11,F-.1);const c2=c.clone().rotateY(PI);k.add(cream(),c2,0,11,F-.12);
  return k.done(false)}
