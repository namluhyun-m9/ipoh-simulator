// Stadium Indera Mulia, the city council's indoor stadium (1997), as it looks since the works for the 2018 games, matched to visitors' photographs of 2018 to 2021:
// a white box on a set-back ground floor, four rows of hollow-cut concrete pyramids in white, grey, black and gold, a small window in most of them, gold letters
// in two scripts under a flat edge, a low gable roof behind, raking struts in the state colours, and on the short side to the east a deep grey entrance roof over the drive.
// Local x = long side, -x = east with the entrance roof (Perak Stadium is across the road), +z = the car park towards Jalan Ghazali Jawi.
import {Kit,mat,night,T} from './kit.js';import {texture,color} from 'three/tsl';import {ball,hedge} from './slimtree.js';
const W=84.5,D=50.9,G=4.1,B0=5.55,RH=2.4,P0=B0+4*RH,TOP=17.8,IN=2.3; // size on the map; underside, foot of the pyramids, their top, top edge; how far the ground floor stands back
const NL=48,NS=29,CX=-W/2,CF=CX-18.6,CW=11.4,CU=6.3,CT=8.3; // pyramids on the long and short sides; entrance roof: front, width, under and upper edge
const COL=[-45.6,-54.7,-59.4].flatMap(x=>[-4.6,4.6].map(z=>[x,z])),BED=[[-45.7,13.5,2.4,9.5],[-45.7,-13.5,2.4,9.5],[-57.6,9.6,8,2],[-57.6,-9.6,8,2]];
const RAKE=[...[-21,-16.5,-12,12,16.5,21].map(z=>['x',-1,z]),...[-34,-28,-22,22,28,34].flatMap(x=>[['z',1,x],['z',-1,x]])];
export const info={id:'indera',name:'Stadium Indera Mulia',cat:'stadium',x:3185,z:-1432.5,ry:3.1203,hide:20,clear:46,label:22,
  solid:[[0,0,W-2*IN,D-2*IN],...COL.map(([x,z])=>[x,z,1.05,1.05]),...BED.map(b=>[...b,0,.55]),...[-6,6].flatMap(x=>[25.85,31.15].flatMap(z=>[[1.7+x,z,.4,.4],[1.7+x,-z,.4,.4]]))],enter:[-43.6,0]};
// ---- colour of every pyramid: 0 white, 1 gold, 2 grey, 3 black. The short side is read from photographs, blind ones in capitals; the long side is a free mix of the same colours
const SHORT=['wwwgwwgwyGKGKWYWGGwgwgwwwyww','wkwwywwgwGYWYGKWYWgwwwwkwgww','wwwwwgwwwKGKGGKGYWwwgwwwwwww','wwwwwwwwgWWWWWGWKGwwwkwwwwww'].map(s=>s.padEnd(NS,'w').slice(0,NS));
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},KEY={w:0,g:1,y:2,k:3};
const cell=(long,side,i,j)=>{if(!long){const c=SHORT[j][side<0?i:NS-1-i]||'w';return[KEY[c.toLowerCase()],c==c.toUpperCase()]}const m=1-Math.abs(i-NL/2)/(NL/2),h=hs(i*1.7+side*9,j*3.1);return[h<.62-m*.26?0:h<.84-m*.05?1:h<.91?2:3,false]};
const HEX=[0xf1f1ed,0xd6a231,0x8d9296,0x2b3037],PM=HEX.map((h,i)=>()=>mat.plaster(h,i?.08:.13));
// each cell is a four-sided block that stands out by .55 m with a flat face, wider at the foot of the slope below
const FACE=[[.2,.8,.36,.84],[.27,.73,.3,.72]];// flat face of a blind one and of one with a window: x0,x1,y0,y1 in parts of the cell
const block=(P,x,y,u,h,f,o)=>{const[a,b,c,d]=f,X0=x,X1=x+u,Y0=y,Y1=y+h,x0=x+a*u,x1=x+b*u,y0=y+c*h,y1=y+d*h,q=(A,B,C,E)=>P.push(...A,...B,...C,...A,...C,...E);
  q([x0,y0,o],[x1,y0,o],[x1,y1,o],[x0,y1,o]);q([X0,Y0,0],[X1,Y0,0],[x1,y0,o],[x0,y0,o]);q([x0,y1,o],[x1,y1,o],[X1,Y1,0],[X0,Y1,0]);q([X0,Y0,0],[x0,y0,o],[x0,y1,o],[X0,Y1,0]);q([x1,y0,o],[X1,Y0,0],[X1,Y1,0],[x1,y1,o])};
const soup=P=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
// ---- letters: one sheet, gold for the walls, black for the entrance roof
let LT,DK;const sheet=()=>mat.picture('inderatxt',2048,512,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';const put=(t,y,s,f,q)=>{c.font=f;c.fillStyle='rgba(70,58,34,.95)';c.fillText(t,w/2+3,y+4,w-60);c.fillStyle=q;c.fillText(t,w/2,y,w-60)};
  put('STADIUM  INDERA  MULIA',92,0,'bold 150px Arial, Helvetica, sans-serif','#b79a5c');c.direction='rtl';put('ستاديوم  ايندرا  موليا',262,0,'bold 128px "Noto Naskh Arabic","Geeza Pro","Traditional Arabic","Times New Roman",serif','#b79a5c');c.direction='ltr';put('STADIUM  INDERA  MULIA',428,0,'bold 150px Arial, Helvetica, sans-serif','#23262b')},{alpha:1});
const letters=()=>LT??=(()=>{const t=sheet().map,m=new T.MeshStandardNodeMaterial({map:t,roughness:.45,metalness:.25,alphaTest:.45,transparent:false});m.emissiveNode=texture(t).rgb.mul(color(0xffdca0)).mul(night).mul(.75);return m})();
const word=(k,row,x,y,z,w,h,ry=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,[a,b]=[[0,180],[180,346],[346,512]][row];for(let i=0;i<4;i++)u.setY(i,1-(b+(a-b)*u.getY(i))/512);return k.add(letters(),g,x,y,z,ry)};
const flagPic=()=>mat.picture('inderaflag',96,96,(c,w,h)=>['#f6f4ee','#f0be00','#17171a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*32,w,32)}));
let FM;const flagMat=()=>FM??=new T.MeshStandardMaterial({map:flagPic().map,roughness:.8,side:T.DoubleSide});
const white=()=>PM[0](),grey=()=>mat.flat(0x9aa2a9,.42,.35),seam=()=>mat.flat(0x5c6369,.7),dark=()=>mat.flat(0x23282d,.55,.2),sheetm=()=>mat.flat(0xb4bbc0,.5,.4),glass=()=>mat.glass(0x18222a,.6),cream=()=>mat.stone(0xd8c49c);
const SIDES=[[true,1,0,D/2,0,W,NL],[true,-1,0,-D/2,Math.PI,W,NL],[false,-1,-W/2,0,-Math.PI/2,D,NS],[false,1,W/2,0,Math.PI/2,D,NS]];
// low gable roof behind the edge, ridge along the long side
const ROOF=[[-20,TOP-1.2],[-20,TOP-.75],[0,TOP+2.35],[20,TOP-.75],[20,TOP-1.2],[0,TOP+1.9]];
const roof=(k,m)=>{const s=new T.Shape(ROOF.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(s,{depth:W-9,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-(W-9)/2,0,0);k.add(m,g)};
const gables=k=>{const p=[];for(const s of[-1,1]){const x=s*(W/2-6.2),a=[x,TOP-1,-19],b=[x,TOP-1,19],c=[x,TOP+1.95,0];p.push(...a,...(s<0?b:c),...(s<0?c:b))}k.add(mat.flat(0x5d6a72,.8),soup(p))};
export function build(){const k=new Kit(),w=white(),g=grey(),sm=seam(),d=dark(),gl=glass(),lamp=mat.lamp(0xfff0d2);
  // set-back ground floor
  k.box(w,0,0,0,W-2*IN,G,D-2*IN).box(mat.stone(0xa8a79f),0,0,0,W+1.6,.12,D+1.6);
  // upper box: lower band, wall behind the pyramids, plain edge with the letters
  k.box(w,0,G,0,W,B0-G,D).box(w,0,B0,0,W-.04,4*RH,D-.04).box(w,0,P0,0,W,TOP-P0-.45,D).box(mat.stone(0xb9b7ae),0,TOP-.6,0,W-.6,.1,D-.6);
  for(const s of[-1,1])k.box(w,0,P0,s*(D/2-.15),W,TOP-P0,.3).box(w,s*(W/2-.15),P0,0,.3,TOP-P0,D);
  k.box(mat.flat(0xd9dcda,.8),0,G-.03,0,W-.3,.05,D-.3);
  for(const[long,side,x,z,ry,len,n]of SIDES)k.at(x,0,z,ry,q=>{const P=[[],[],[],[]],u=len/n,win=[],lou=[];
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){const[c,blind]=cell(long,side,i,j),X=-len/2+i*u,Y=P0-(j+1)*RH;block(P[c],X+.03,Y+.03,u-.06,RH-.06,FACE[blind?0:1],.55);if(!blind){win.push([X+u/2,Y+RH*.335]);if(hs(i+side,j+5)<.22)lou.push([X+u/2,Y+RH*.335])}}
    P.forEach((p,i)=>p.length&&q.add(PM[i](),soup(p)));
    for(const[a,b]of win){q.box(d,a,b,.5,.66,.84,.08).box(gl,a,b+.05,.525,.54,.74,.05)}for(const[a,b]of lou)for(let i=0;i<5;i++)q.box(sm,a,b+.1+i*.14,.58,.54,.06,.02);
    // thin open joints between the cast pieces
    for(let j=1;j<4;j++)q.box(sm,0,P0-j*RH-.012,.0,len,.024,.012);q.box(sm,0,P0-.02,.004,len,.03,.012).box(sm,0,B0-.02,.004,len,.03,.012);
    const a=long?16.5:13.6,h=long?1.75:1.5;word(q,0,-len*.235,P0+1.36,.07,a,h);word(q,1,len*.235,P0+1.36,.07,a*.86,h*1.02);
    // ground floor: high narrow windows in groups, doors in the middle of the long sides
    const zi=-IN+.03;for(const e of[-1,1])for(let i=0;i<(long?5:2);i++){const c=e*((long?12.5:10.5)+i*5.8);if(Math.abs(c)>len/2-5)continue;for(let m=-1;m<2;m++)q.box(sm,c+m*.95,.72,zi,.5,2.5,.06).box(gl,c+m*.95,.8,zi+.03,.38,2.34,.05);if(i==1)q.box(mat.lamp(),c+2.9,3.1,zi+.05,.5,.16,.1)}
    if(long){q.box(d,1.7*-Math.sign(z),.12,zi,7.6,2.9,.06);for(let i=0;i<6;i++)q.box(gl,1.7*-Math.sign(z)-3.1+i*1.24,.16,zi+.04,1.12,2.75,.04).box(g,1.7*-Math.sign(z)-3.1+i*1.24+.44,1,zi+.08,.03,.8,.05)}});
  // raking struts under the overhang: gold, black, red
  RAKE.forEach(([ax,s,t],i)=>{for(const[e,c]of[[-1,[0xd6a231,0x23272c,0xb02a22][i%3]],[1,[0x23272c,0xb02a22,0xd6a231][i%3]]]){const a=new T.Vector3(ax=='x'?s*(W/2-1.95):t,.1,ax=='x'?t:s*(D/2-1.95)),b=new T.Vector3(ax=='x'?s*(W/2-.5):t+e*1.7,G,ax=='x'?t+e*1.7:s*(D/2-.5)),v=b.clone().sub(a),q=new T.CylinderGeometry(.09,.09,v.length(),8);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));k.add(mat.flat(c,.5),q,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}});
  // small barrel roofs over the doors of the long sides
  for(const s of[-1,1])k.at(1.7,0,s*(D/2-1.2),s>0?0:Math.PI,q=>{const c=new T.CylinderGeometry(6.6,6.6,6,20,1,true,-1.2,2.4);c.rotateX(-Math.PI/2);c.scale(1,.42,1);const m=sheetm();q.add(m,c,0,1.5,4.3);const c2=c.clone();c2.index.array.reverse();const nn=c2.attributes.normal;for(let i=0;i<nn.array.length;i++)nn.array[i]*=-1;q.add(sm,c2,0,1.48,4.3);for(const x of[-6,6]){q.cyl(d,x,0,6.9,.11,2.6,.11,10).cyl(d,x,0,1.6,.11,2.6,.11,10).box(d,x,2.5,4.3,.16,.16,6)}for(let i=0;i<4;i++){const t=new T.TorusGeometry(6.6,.05,5,18,2.4);t.rotateZ(Math.PI/2-1.2);t.scale(1,.42,1);q.add(d,t,0,1.5,1.5+i*1.86)}});
  // entrance roof over the drive
  {const L=CX-CF+1,cx=(CF+CX+1)/2;k.box(g,cx,CU,0,L,CT-CU,CW).box(mat.flat(0xe4e6e4,.7),cx,CU-.05,0,L-.3,.06,CW-.3).box(sheetm(),cx,CT-.02,0,L-.5,.05,CW-.5);
   for(let i=1;i<13;i++){const x=CF+i*L/13;for(const s of[-1,1])k.box(sm,x,CU,s*(CW/2+.004),.03,CT-CU,.012)}for(let i=1;i<9;i++)k.box(sm,CF-.004,CU,-CW/2+i*CW/9,.012,CT-CU,.03);for(const s of[-1,1])k.box(sm,cx,(CU+CT)/2,s*(CW/2+.004),L,.025,.012);k.box(sm,CF-.004,(CU+CT)/2,0,.012,.025,CW);
   k.at(CF-.06,0,0,-Math.PI/2,q=>word(q,2,0,(CU+CT)/2,.0,8.6,.95));
   for(const[x,z]of COL){const s=Math.sign(z);k.box(cream(),x,0,z-s*.24,.95,CU,.48).box(d,x,0,z+s*.24,.95,CU,.48);for(let i=1;i<4;i++)k.box(sm,x,i*1.6,z-s*.24,.965,.02,.49)}
   for(const x of[-46.5,-51.5,-56.5])for(const z of[-3,0,3])k.box(lamp,x,CU-.09,z,.6,.05,.6);
   k.box(mat.stone(0x9b5a49),-52,0,0,19,.05,CW+1.5);// red paving under the roof and across the drive
   // glazed front with the main doors
   k.at(-W/2+IN,0,0,-Math.PI/2,q=>{q.box(d,0,.12,.03,15,3.85,.06);for(let i=0;i<10;i++){const x=-6.6+i*1.466;q.box(gl,x,.2,.07,1.34,2.35,.04).box(gl,x,2.65,.07,1.34,1.2,.04);if(i>1&&i<8)q.box(g,x+(i%2?-.5:.5),.95,.13,.04,.9,.05)}q.box(mat.stone(0xc9c4b8),0,0,1.1,15,.14,2.2)})}
  // flags of Perak along the drive, clipped bushes in the beds
  for(const s of[-1,1])for(let i=0;i<7;i++){const x=[-44.4,-46.3,-54.4,-56,-57.6,-59.2,-60.8][i],z=s*(i>1?9.6:7.2),h=7.4;k.cyl(g,x,0,z,.04,h,.025,6);const f=new T.PlaneGeometry(1.7,.9,8,1),p=f.attributes.position;for(let j=0;j<p.count;j++){const u=p.getX(j)/1.7+.5;p.setZ(j,Math.sin(u*5+i)*.13*u);p.setY(j,p.getY(j)-u*u*.42)}f.computeVertexNormals();k.add(flagMat(),f,x-.87,h-.62,z)}
  BED.forEach(([x,z,a,b],i)=>{k.box(mat.stone(0xc6bfae),x,0,z,a,.45,b).box(mat.flat(0x4a3a2a,1),x,.42,z,a-.24,.05,b-.24);hedge(k,x,.45,z,Math.max(a,b)-.5,.55,Math.min(a,b)*.42,{ry:a>b?0:Math.PI/2,seed:i+3});if(b>a)for(const e of[-3,3])ball(k,x,.45,z+e,1.15,{stem:1.1,seed:i*2+e,n:420})});
  // roof, tank room, floodlit night
  roof(k,sheetm());gables(k);k.cyl(d,W/2-.6,TOP,D/2-.6,.04,2.6,.02,6);
  for(const x of[-30,-10,10,30])for(const s of[-1,1])k.box(d,x,G-.16,s*(D/2-1.1),.5,.12,.3).box(lamp,x,G-.18,s*(D/2-1.1),.42,.04,.22);
  return k.done()}
// from far: the pyramids are painted, with the same colours in the same places
const facePic=(long,side)=>mat.picture($c(["inderaf",0,1],long,side),long?1536:928,256,(c,w,h)=>{const n=long?NL:NS,u=w/n,r=h/4,rgb=i=>['241,241,237','214,162,49','141,146,150','43,48,55'][i],T4=(s,...p)=>{c.fillStyle=s;c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](...a));c.fill()};
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){const[q,b]=cell(long,side,i,j),x=i*u,y=j*r,f=FACE[b?0:1],a=[x+f[0]*u,y+(1-f[3])*r],z=[x+f[1]*u,y+(1-f[2])*r];c.fillStyle= $t`rgb(${rgb(q)})`;c.fillRect(x,y,u+1,r+1);T4('rgba(20,24,30,.42)',[x,y+r],[x+u,y+r],z,[a[0],z[1]]);T4('rgba(20,24,30,.2)',[x+u,y],[x+u,y+r],z,[z[0],a[1]]);T4('rgba(20,24,30,.08)',[x,y],[x,y+r],[a[0],z[1]],a);if(!b){c.fillStyle='#20272d';c.fillRect(x+u*.34,y+r*.34,u*.32,r*.3)}}});
export function far(){const k=new Kit(),w=mat.flat(0xeeeeea,.9),g=mat.flat(0x9aa2a9,.6);k.box(mat.flat(0xc9cbc8,.9),0,0,0,W-2*IN,G,D-2*IN).box(w,0,G,0,W,TOP-G,D);
  for(const[long,side,x,z,ry,len]of SIDES)k.at(x,0,z,ry,q=>{q.add(facePic(long,side),new T.PlaneGeometry(len,4*RH),0,B0+2*RH,.3);const a=long?16.5:13.6;word(q,0,-len*.235,P0+1.36,.1,a,1.6)});
  const m=mat.flat(0xb4bbc0,.7);roof(k,m);gables(k);k.box(g,(CF+CX)/2,CU,0,CX-CF,CT-CU,CW);for(const[x,z]of COL)k.box(mat.flat(0x4a4640,.9),x,0,z,.95,CU,.95);
  return k.done(false)}
