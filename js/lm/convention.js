// Ipoh Convention Centre (west), city council office slab, council hall and annexe (east). Local +z faces Jalan Sultan Abdul Jalil.
import {Kit,mat,T,night} from './kit.js';import {positionLocal,normalLocal,color,mix,vec2,vec3,float,fract,floor,abs,sin,dot,step,select,mx_noise_float} from 'three/tsl';
export const info={id:'convention',name:'Ipoh Convention Centre',cat:'civic',x:1824.5,z:-153.4,ry:.1105,hide:64,clear:104,label:34,
  solid:[[-56,0,62,140],[32.9,31.2,13.5,72.4],[72.5,38.4,30,30],[32,-35.4,16,40.4]],enter:[-56,80]};
const PI=Math.PI,Q={},own=(k,f)=>Q[k]??=f(),W=()=>mat.plaster(0xf1f2ef,.1),C=()=>mat.plaster(0xe8e2d2,.28),DK=()=>mat.flat(0x34393c,.85),BR=()=>mat.flat(0x8f6238,.5,.3),PV=()=>mat.stone(0xb3aca0),PD=()=>mat.stone(0x7f7a72),ST=()=>mat.flat(0xaab0b3,.45,.6),RF=()=>mat.flat(0x5c6f78,.55,.3),
  GR=()=>own('gr',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.95}),n=mx_noise_float(positionLocal.mul(9)).mul(.5).add(.5),b=mx_noise_float(positionLocal.mul(.5)).mul(.5).add(.5);m.colorNode=mix(color(0x2f4a1f),color(0x6d8a3c),n.mul(.6).add(b.mul(.4)));return m}),
  LF=()=>own('lf',()=>new T.MeshStandardMaterial({color:0x4d7433,roughness:.6,side:T.DoubleSide})),
  CG=()=>own('cg',()=>new T.MeshStandardMaterial({color:0x8fb0b8,roughness:.04,metalness:.1,transparent:true,opacity:.24,depthWrite:false})),
  // rooms seen through glass keep their own light on, brighter after dark
  room=(hex,g)=>own('r'+hex,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.6});m.colorNode=color(hex);m.emissiveNode=color(hex).mul(vec3(1,.86,.66)).mul(night.mul(g).add(.1));return m}),WD=()=>room(0x9a6a40,.75),IN=()=>room(0xe9dfcc,.55),FL=()=>room(0xa79f92,.22),
  // window glass: each pane has its own blind by day and its own lamp by night. uw,vh pane size; u0,v0 where counting starts
  win=(uw,vh,u0,v0,lit=.45)=>own(['w',uw,vh,u0,v0],()=>{const m=new T.MeshStandardNodeMaterial({metalness:.25}),p=positionLocal,a=select(abs(normalLocal.x).greaterThan(abs(normalLocal.z)),p.z,p.x).sub(u0).div(uw),b=p.y.sub(v0).div(vh),h=k=>fract(sin(dot(vec2(floor(a),floor(b)),vec2(12.9898,78.233)).add(k)).mul(4375.85)),y=fract(b),bl=step(h(1).mul(1.5).add(.12),y).mul(step(.35,h(4)));
    m.colorNode=mix(mix(color(0x1b2a30),color(0x3d565f),y),color(0x9c9789).mul(h(5).mul(.4).add(.6)),bl.mul(.7));m.roughnessNode=mix(float(.07),float(.3),bl);m.emissiveNode=mix(color(0xffb767),color(0xdfe9ff),step(.72,h(2))).mul(step(h(3),float(lit))).mul(night).mul(h(6).mul(.45).add(.25)).mul(bl.mul(-.45).add(1));return m}),
  GO=()=>win(1.8306,3.6,-1.75,4.9,.3),GT=()=>win(3.5625,3.3,-84.5,25,.5),GH=()=>win(4.1,4,.4,.6,.6),GL=GH,GD=DK;
const ROWS=['IPOH CONVENTION CENTRE','MAJLIS BANDARAYA IPOH','ICC','MBI'],NOTE=['PINTU MASUK','LETAK KERETA','PUNGGAH BARANG','KAUNTER'];
// one picture holds all plain lettering and the flags
const SG=()=>mat.picture('convention-signs',2048,1536,(c)=>{c.textAlign='center';c.textBaseline='middle';ROWS.forEach((t,i)=>{let s=230;c.fillStyle=['#26323a','#1f3f6b','#26323a','#1f3f6b'][i];do c.font= $t`700 ${s-=4}px Arial, Helvetica, sans-serif`;while(c.measureText(t).width>1990);c.fillText(t,1024,i*256+136)});
  // Malaysia, Perak, plain city blue
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#c8202c';c.fillRect(0,1024+i*18.3,512,18.4)}c.fillStyle='#14286b';c.fillRect(0,1024,256,146);c.fillStyle='#f3c614';c.beginPath();c.arc(105,1097,52,0,7);c.fill();c.fillStyle='#14286b';c.beginPath();c.arc(124,1097,45,0,7);c.fill();c.fillStyle='#f3c614';c.beginPath();for(let i=0;i<28;i++){const r=i%2?20:42,a=i*PI/14;c.lineTo(160+Math.cos(a)*r,1097+Math.sin(a)*r)}c.fill();
  ['#fff','#f3c614','#141414'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(512,1024+i*85.4,512,86)});c.fillStyle='#2b5ea8';c.fillRect(1024,1024,512,256);NOTE.forEach((t,i)=>{c.fillStyle='#1d4f86';c.fillRect(i*512,1280,512,128);c.fillStyle='#fff';c.font='700 56px Arial, Helvetica, sans-serif';c.fillText(t,i*512+256,1348,470)});c.fillStyle='#f4f1e8';c.fillRect(0,1408,512,128);for(let i=0;i<4;i++){c.fillStyle=['#e8d9b0','#dfe6ea','#f0c9b8','#d6e4c8'][i];c.fillRect(14+i*126,1418,104,108);c.fillStyle='#444';for(let j=0;j<7;j++)c.fillRect(24+i*126,1430+j*13,84-(j*23%40),4)}},{alpha:1});
const pic=(k,u0,v0,u1,v1,x,y,z,w,h,ry=0)=>{const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,u0+(u1-u0)*a.getX(i),1-v1+(v1-v0)*a.getY(i));return k.add(SG(),g,x,y,z,ry)};
// lettering h high, as long as the words need
const sign=(k,r,x,y,z,h,ry=0,wide=1)=>pic(k,.5-wide/2,r/6,.5+wide/2,(r+1)/6,x,y,z,h*8*wide,h,ry);
const note=(k,i,x,y,z,w,ry=0)=>k.at(x,y,z,ry,q=>{q.box(ST(),0,-.03,-.05,w+.06,w/4+.06,.05);pic(q,i/4,5/6,(i+1)/4,5/6+1/12,0,w/8,.0,w,w/4)});
const flag=(k,i,x,z)=>{k.cyl(ST(),x,.12,z,.07,11,.045,10).cyl(PV(),x,.12,z,.55,.18,.55,12).cyl(PV(),x,.3,z,.4,.25,.35,12);k.lathe(mat.gold(),x,11.1,z,[[.01,0],[.09,.06],[.09,.12],[.01,.18]],8);k.box(ST(),x+.1,1.1,z,.1,.2,.04);
  const g=new T.PlaneGeometry(2.5,1.25,12,2),p=g.attributes.position,a=g.attributes.uv;for(let j=0;j<p.count;j++){const u=a.getX(j);p.setZ(j,Math.sin(u*8+i*2)*.2*u);p.setY(j,p.getY(j)-u*u*.35);a.setXY(j,(i+u)/4,1/3-(1-a.getY(j))/6)}g.computeVertexNormals();k.add(SG(),g,x+1.3,10.3,z)};
// royal palm: ringed trunk, green crownshaft, arching fronds with leaflets
const palm=(k,x,z,h=6.5,t=0)=>{const R=[];for(let i=0;i<=9;i++)R.push([.19+.07*Math.sin(i/9*3)-i*.006+(i%2)*.012,i*h/9]);k.lathe(PV(),x,.1,z,R,9);k.lathe(LF(),x,h,z,[[.17,0],[.19,.3],[.12,1.1],[.05,1.5]],8);
  const v=[],q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<13;i++){const a=i*2.4+t,L=2.7+(i%3)*.35,e=1.15-(i%4)*.42,ca=Math.cos(a),sa=Math.sin(a),P=u=>{const r=L*u*Math.cos(e*.6)+.1,y=Math.sin(e)*L*u*.9-u*u*L*.62;return[r,y]},at=(u,w,dy)=>{const[r,y]=P(u);return[ca*r-sa*w,h+1.25+y+dy,sa*r+ca*w]};
    for(let j=0;j<5;j++)q(at(j/5,-.03,0),at((j+1)/5,-.03,0),at((j+1)/5,.03,.02),at(j/5,.03,.02));for(let j=0;j<11;j++){const u=.16+j*.078,w=.85*Math.sin(Math.min(1,u*1.15)*PI*.86+.25);for(const s of[-1,1])v.push(...at(u,0,.01),...at(u+.055,0,.01),...at(Math.min(1.12,u+.17),s*w,-.32*w-.1))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();k.add(LF(),g,x,0,z)};
const rail=(k,x,y,z,w,ry=0)=>k.at(x,y,z,ry,q=>{q.box(CG(),0,.08,0,w,.9,.04).box(ST(),0,1,0,w,.06,.08)});

function icc(k){const w=W(),gl=GL(),gd=GD(),dk=DK(),br=BR(),pv=PV(),st=ST();
  // core volumes, set back so that every opening has depth
  k.box(gl,0,0,-11.75,58,6,123.5).box(dk,0,6,-11.75,58.6,9,123.5).box(w,0,15,-12.5,61,9.6,125).box(w,0,24.3,60,61,.3,20);for(const s of[-1,1])k.box(w,s*30.1,15,58,.8,9.6,16).box(IN(),s*29.2,0,58,.5,24,16.2).box(dk,s*29.6,6,58,.3,9,16.2).box(gl,s*29.6,0,58,.3,6,16.2).box(pv,0,-1.2,0,62,1.35,150);
  for(const y of[5.5,10.1,14.6])k.box(w,0,y,-4.5,62,.95,141.4);
  for(const s of[-1,1])k.at(s*31,0,-4.5,s*PI/2,q=>{const L=141;
    for(let i=0;i<=20;i++)q.box(w,-L/2+i*L/20,0,-.7,.9,15,1.2);
    // shopfront mullions, car deck fins, panel joints
    for(let i=0;i<80;i++){const x=-L/2+(i+.5)*L/80;q.box(st,x,0,-1.95,.08,5.5,.12);if(i%4<3)for(const y of[6.45,11.05])q.box(br,x+.6*(i%2),y,.05-(i%3)*.12,.14,3.6,.5)}
    for(const y of[6.45,11.05])q.box(w,0,y,-.5,L,1,.2);
    for(let i=1;i<20;i++)q.box(dk,-L/2+i*L/20,15.6,-.5,.09,8.9,.06);for(const y of[18.4,21.4])q.box(dk,0,y,-.5,L,.07,.06);
    for(let i=0;i<20;i++)if(i%5!=2){const x=-L/2+(i+.5)*L/20;q.box(gl,x,18.6,-.52,5.4,1.7,.1).box(w,x,20.3,-.2,5.8,.14,.7).box(w,x,18.42,-.3,5.8,.14,.5)}
    q.mould(w,0,24.2,-.55,L,[[.1,0],[.5,.25],[.5,.9],[.2,1]]);
    // ground level: loading bays, louvres, car park mouth, pipes, notices
    for(let i=0;i<19;i++){const x=-L/2+(i+.5)*L/20,S=s>0?[4,11]:[3,4,8,14],V=s>0?[7,15]:[1,6,10,16];if(S.includes(i)){q.shutterGate(x,.15,-1.1,5.4,4.3,0x8d9796);q.box(br,x-2.9,.1,-.15,.18,1,.18).box(br,x+2.9,.1,-.15,.18,1,.18);note(q,s<0&&i<5?2:1,x,4.75,-.42,2)}
      else if(V.includes(i)){q.box(w,x,.1,-1.5,6,5.4,.3);for(let j=0;j<22;j++)q.add(st,new T.BoxGeometry(4.6,.13,.03),x,1+j*.17,-1.28,0,.6);q.box(st,x-2.35,.85,-1.3,.08,3.9,.14).box(st,x+2.35,.85,-1.3,.08,3.9,.14)}
      else{q.box(st,x,3.1,-1.9,6,.1,.14).box(st,x,.15,-1.9,6,.3,.16);if(i%3==0)for(const d of[-.03,.03])q.box(st,x+d*20,.45,-1.88,.05,2.6,.16),q.box(mat.gold(),x+d*4,1.2,-1.78,.03,.7,.05)}
      if(i%3==1)q.downpipe(x+3.5,0,.0,14.6,0xdfe0dc);if(i%4==0)q.box(mat.lamp(),x+3.5,3.6,.02,.22,.34,.14);if(i%6==2)q.box(mat.flat(0xb3261e,.5),x-3.5,.9,-.02,.6,.75,.2)}
    q.box(dk,0,.13,.6,L,.02,.3);for(let i=0;i<70;i++)q.box(st,-L/2+(i+.5)*L/70,.14,.6,.05,.02,.3);
    for(const y of[7.45,12.05]){q.box(st,0,y+.3,-.62,L,.06,.06);for(let i=0;i<20;i+=2)q.box(mat.lamp(0xeaf2ff),-L/2+(i+.5)*L/20,y+2.4,-.85,1.3,.08,.12)}});
  // street front: a white frame round a tall glass foyer
  for(const s of[-1,1]){k.box(w,s*30.1,0,70.5,1.8,27,9);k.box(br,s*29.15,0,72,.1,23.4,5)}
  k.box(w,0,23.6,70.3,62,3.9,10.4).box(st,0,23.35,70.6,60,.25,10).box(w,0,27.5,70.3,62.6,.3,11);
  k.box(CG(),0,.2,68,58.4,23.3,.06);foyer(k);
  for(let i=0;i<=24;i++)k.box(i%4?st:w,-29+i*58/24,0,68.35,i%4?.09:.28,23.5,i%4?.22:.6);
  for(const y of[5.6,10,14.4,18.9])k.box(w,0,y,68.35,58.4,.42,.55);for(const y of[3,7.8,12.2,16.6,21.2])k.box(st,0,y,68.25,58.4,.09,.16);
  for(let i=0;i<48;i++){const x=-28.4+i*1.209,m=Math.abs(i-23.5)/23.5,y=9+5.5*Math.sin(i*.24)*.6+m*1.5;k.box(br,x,y,69.6,.13,23.3-y,.75)}
  sign(k,0,0,25.55,75.56,3.4);k.box(st,0,23.62,75.75,30,.1,.4).box(mat.lamp(),0,23.72,75.8,29.6,.05,.14);for(const x of[-28,28])k.box(mat.lamp(),x,.13,75.4,.5,.1,.5);
  // porch where cars drop guests
  k.box(w,0,6,76.2,38,.75,15).box(st,0,5.86,76.2,37.4,.14,14.4);for(const x of[-17,-6,6,17]){k.cyl(w,x,0,82,.42,6);k.cyl(st,x,0,82,.5,.5)}
  for(const x of[-13,-6.5,0,6.5,13])for(const z of[73,78])k.cyl(mat.lamp(),x,5.8,z,.28,.07,.28,10);
  note(k,0,-3,6.12,83.8,2.2);k.box(dk,0,6.75,76.2,37.2,.03,14.2);for(const x of[-18.4,18.4])k.downpipe(x*.97,0,69.4,6)
  for(let i=0;i<3;i++)k.box(pv,0,0,72.4-i*.35,56-i,.12+.13*i,7-i*.7);
  for(let i=0;i<4;i++){const x=-9+i*6;for(const d of[-1.65,-.8,0,.8,1.65])k.box(st,x+d,.4,68.75,d*d>2?.12:.06,2.9,d*d>2?.28:.08);k.box(CG(),x,.42,68.75,3.2,2.8,.03).box(w,x,3.4,68.9,3.9,.3,1.3).box(mat.lamp(),x,3.37,68.9,2.6,.04,.12).box(dk,x,.36,69.8,3.2,.05,1.2);for(const d of[-.12,.12])k.box(mat.gold(),x+d,1.1,68.82,.035,.9,.05)}
  // roof: raised hall roof, plant, deck
  k.box(RF(),0,24.6,0,61,.12,130);k.box(w,0,24.6,18,46,3.4,72).hip(RF(),0,28,18,72,46,2.2,.8,PI/2);
  for(let i=0;i<26;i++)k.box(st,(i%2?1:-1)*23.05,25,-16+i*2.7,.12,2.4,.16);
  for(let i=0;i<8;i++){const x=(i%2?1:-1)*27,z=-12+i*7.6;k.box(st,x,24.7,z,3,2.2,4.4);k.cyl(dk,x,26.9,z,1.1,.2,1.1,12)}
  k.box(GR(),0,24.7,-37,40,.5,4).box(mat.water(),0,24.75,-44,22,.2,6).box(pv,0,24.7,-44,26,.15,10);rail(k,30.6,24.8,-40,22,PI/2);rail(k,-30.6,24.8,-40,22,PI/2);
  tower(k)}
// lobby behind the clear front: polished floor, two galleries, timber wall, stairs, hanging lamps
function foyer(k){const w=W(),st=ST(),wd=WD(),it=IN(),l=mat.lamp(),dk=DK();k.box(FL(),0,.1,59,58,.08,17.6).box(it,0,23.5,59,58,.5,18).box(it,0,0,49.9,58,24,.5);
  for(let i=0;i<96;i++)if(Math.floor(i/4)%6)k.box(wd,-28.8+i*.606,.2,50.3,.34,5,.14+(i%3)*.05);for(let i=0;i<60;i++)k.box(wd,-28.5+i*.966,11.4,50.3,.5,11.6,.2);
  for(const y of[5.6,10.2]){k.box(it,0,y,53,58,.5,6);rail(k,0,y+.5,55.9,57);for(let i=0;i<7;i++){const x=-24+i*8;k.box(wd,x,y+.5,50.35,2.2,2.6,.16).box(dk,x,y+.5,50.44,.03,2.5,.02).box(mat.gold(),x-.12,y+1.4,50.5,.04,.5,.05).box(mat.gold(),x+.12,y+1.4,50.5,.04,.5,.05);k.box(l,x+4,y-.05,53.5,1.6,.05,.16)}}
  for(const x of[-21,-7,7,21])k.cyl(w,x,.1,57.6,.45,23.5,.45,20).cyl(st,x,.1,57.6,.52,.35,.52,20);
  for(const s of[-1,1]){k.add(it,new T.BoxGeometry(10.8,.35,1.5),s*19.5,3,59.8,0,0,s*.52);for(let i=0;i<18;i++)k.box(dk,s*(15.1+i*.52),.35+i*.3,59.8,.5,.12,1.3);for(const z of[59.05,60.55])k.add(st,new T.BoxGeometry(10.8,.08,.08),s*19.5,4.1,z,0,0,s*.52),k.add(CG(),new T.BoxGeometry(10.8,.9,.03),s*19.5,3.6,z,0,0,s*.52)}
  k.box(wd,0,.15,54,9,1.05,1.1).box(st,0,1.2,54.1,9.4,.07,1.4);note(k,3,0,2.6,50.6,2.6);for(const x of[-2.6,0,2.6])k.box(dk,x,1.27,54,.5,.36,.05);
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)k.cyl(l,-26+i*6.5,23.42,55+j*4.5,.22,.08,.22,10);for(let i=0;i<22;i++){const a=i*2.4,r=.5+i*.13,y=12.5+(i*37%11)*.62;k.cyl(st,Math.cos(a)*r,y+.55,62+Math.sin(a)*r*.8,.012,23.4-y-.55,.012,4);k.cyl(l,Math.cos(a)*r,y,62+Math.sin(a)*r*.8,.11,.55,.11,10)}
  for(const x of[-13,-10,10,13]){k.box(dk,x,.18,63.5,2.2,.42,.9).box(dk,x,.6,63.1,2.2,.45,.2)}for(const x of[-26,-16,16,26])k.pot(x,.18,65.4,3.2,0xe4e0d6)}
// guest suites above the north end
function tower(k){const w=W(),gd=GT(),gl=GT(),cg=CG(),br=BR(),st=ST(),n=15,h=3.3,y0=25,B=16,bw=57/B,H=n*h;
  k.at(0,y0,-64,0,q=>{q.box(gd,0,0,0,56,H,17.5).box(w,0,0,0,62,.5,22);
    for(const s of[-1,1]){q.box(w,s*29.7,0,0,2.4,H+2.6,21.6);q.box(gl,s*30.95,1,0,.1,H-1,3);for(let f=1;f<n;f++)q.box(w,s*31,f*h,0,.3,.35,3.2);for(const z of[-1.7,1.7])q.box(br,s*31.05,.6,z,.4,H+1,.3);
      // balconies on both long sides
      q.at(0,0,s*8.7,s>0?0:PI,p=>{for(let f=1;f<=n;f++)p.box(w,0,f*h-.28,.95,57,.3,2.3);
        for(let i=0;i<=B;i++)p.box(w,-28.5+i*bw,0,i%4?.55:1,i%4?.2:.45,H,i%4?1.4:2.4);
        for(let f=0;f<n;f++)for(let i=0;i<B;i++){const x=-28.5+(i+.5)*bw,y=f*h;p.box(w,x+bw*.33,y,.16,bw*.3,h-.3,.2);p.box(st,x-bw*.2,y,.1,.07,h-.3,.08);if((i+2*Math.floor(f/3))%5==0)p.box(br,x+bw*.05,y,1.9,bw*.5,h-.28,.12);p.box(st,x+bw*.13,y,.1,.06,h-.3,.08).box(st,x-bw*.05,y+2.45,.1,bw*.5,.06,.08);if((i*5+f*3)%7==0)p.box(st,x-bw*.3,y,.5,.75,.55,.4);if((i*3+f)%4==0)p.box(BR(),x,y,1.3,.45,.45,.45).box(BR(),x,y+.45,1.08,.45,.45,.05);p.box(cg,x,y+.05,2.02,bw-.3,.95,.05).box(st,x,y+1,2.02,bw-.3,.06,.09)}})}
    q.box(w,0,H,0,60,1.3,20.6).box(RF(),0,H+1.3,0,57,.1,18).box(w,-6,H+1.3,0,26,5,11).box(DK(),-6,H+2,5.55,24,1.6,.1);sign(q,2,-6,H+5,5.72,2.6,0,.25);sign(q,2,-6,H+5,-5.6,2.6,PI,.25);
    q.box(w,16,H+1.3,0,12,3,9);for(const x of[22,25])q.cyl(st,x,H+1.3,-2,1.3,2.4,1.3,14);
    q.box(w,0,H+7.2,0,34,.35,15);for(const x of[-15.5,15.5])for(const z of[-6.6,6.6])q.box(w,x,H+1.2,z,.45,6,.45)});
  // north lobby doors
  k.box(gl,0,.15,-75.2,30,5.2,.2).box(w,0,5.5,-77.2,34,.45,5);for(let i=0;i<=12;i++)k.box(st,-15+i*2.5,.15,-75.4,.1,5.2,.2);for(const x of[-15,15])k.cyl(w,x,0,-79,.25,5.5);
  for(let i=0;i<10;i++)k.box(br,-27+i*6,6.4,-75.35,.35,17.6,.7)}

function council(k){const c=C(),gl=GO(),gd=GD(),dk=DK(),st=ST(),pv=PV(),L=72.4,n=10,h=3.6,g=5,top=g+n*h,X=L/2-3.2;
  k.at(32.85,0,31.2,PI/2,q=>{q.box(pv,0,-1.2,0,L,1.35,13.5).box(IN(),0,.1,0,L-12,g-.1,3.4).box(CG(),0,.1,4.3,L-10,g-.1,.05).box(CG(),0,.1,-4.3,L-10,g-.1,.05).box(FL(),0,.14,0,L-7,.03,12.6).box(c,0,g-.35,0,L-6.4,.36,13);for(let i=0;i<20;i++)for(const z of[-5.3,-2.9,2.9,5.3])q.box(mat.lamp(0xf4f0e4),-30.4+i*3.2,g-.39,z,1.2,.05,.2);for(let i=0;i<14;i++)for(const s of[-1,1]){const x=-28+i*4.3;q.box(WD(),x,.17,s*1.72,1.7,2.3,.1).box(DK(),x,.17,s*1.79,.03,2.2,.02);q.box(IN(),x+2.1,2.6,s*1.76,1.6,.9,.06);if(i%4==1)note(q,3,x+2.1,2.75,s*1.86,1.4,s>0?0:PI),q.box(WD(),x+2.1,.17,s*2.6,3.4,1.05,.6)}q.box(gl,0,g,0,L-2,n*h,11.6);
    for(const s of[-1,1]){for(let i=0;i<=11;i++){const x=-X+i*2*X/11;q.box(c,x,.1,s*6,.75,g,.75)}
      for(let i=0;i<34;i++)q.box(st,-30.6+i*1.855,.1,s*4.33,.07,g-.2,.1);q.box(st,0,2.6,s*4.33,L-10,.08,.1);for(const x of[-9,9])q.box(st,x,.17,s*4.4,2.2,.06,.3),q.box(mat.gold(),x-.1,1.1,s*4.42,.04,.8,.06),q.box(mat.gold(),x+.1,1.1,s*4.42,.04,.8,.06);
      q.box(c,s*(L/2-1.6),0,0,3.2,top+1.4,13.5);for(let f=0;f<n;f++)q.box(c,s*(L/2+.12),g+f*h+.75,-3.9,.3,.12,1.7).box(gl,s*(L/2+.02),g+f*h+.9,-3.9,.06,1.6,1.3).box(st,s*(L/2+.05),g+f*h+.9,-3.9,.06,1.6,.07).box(c,s*(L/2+.12),g+f*h+2.5,-3.9,.3,.12,1.7);q.at(s*L/2,0,5.9,s*PI/2,p=>p.downpipe(0,0,.08,top,0xd6cfbf));for(let f=1;f<n;f++)q.box(dk,s*(L/2+.01),g+f*h,0,.05,.07,13.3)}
    for(const s of[-1,1])q.at(0,0,s*5.8,s>0?0:PI,p=>{for(let f=0;f<n;f++){const y=g+f*h;p.box(c,0,y-.35,.2,2*X,1.45,.55);p.box(c,0,y+1.06,.35,2*X,.1,.75);p.box(c,0,y+h-.72,.48,2*X,.14,1);p.box(st,0,y+2.25,.02,2*X,.06,.1).box(st,0,y+1.16,.02,2*X,.08,.12);for(let i=0;i<36;i++)p.box(st,-X+(i+.5)*2*X/36,y+1.16,.02,.05,1.75,.1)}for(const x of[-X+.35,X-.35,-7.2,7.2])p.downpipe(x,0,1.0,top,0xd6cfbf);
      p.box(c,0,top-.4,.2,2*X+.2,1.8,1.4);
      for(let i=0;i<=36;i++){const x=-X+i*2*X/36;p.box(c,x,g,i%3?.2:.5,i%3?.12:.34,n*h,i%3?.35:1.05)}
      for(let f=0;f<n;f++)for(let i=0;i<36;i++)if((i*7+f*5+(s>0?0:3))%13==0)p.aircon(-X+(i+.5)*2*X/36,g+f*h+.05,.42)});
    // glazed middle on the square side, lift and stair shafts on the car park side
    q.box(gl,0,g,6.75,12,n*h+.3,.7);for(let i=0;i<=8;i++)q.box(i%8?st:c,-6+i*1.5,g,7.05,i%8?.1:.7,n*h+1.4,i%8?.2:1);for(let f=0;f<=n;f++){q.box(c,0,g+f*h-.2,7.05,12,.3,.3);q.box(st,0,g+f*h+1.5,7.05,12,.07,.2)}
    for(const x of[-13,13]){q.box(c,x,0,-7.4,5.6,top+3,2.8);for(let f=0;f<n;f++)q.box(gl,x,g+f*h+1,-8.82,1,1.5,.06).box(c,x,g+f*h+.88,-8.9,1.3,.12,.3).box(c,x,g+f*h+2.5,-8.95,1.3,.1,.4).box(st,x,g+f*h+1,-8.86,.05,1.5,.05)}
    q.box(RF(),0,top+.6,0,L-6,.1,10).box(c,0,top+.6,-1,30,4.6,9).box(dk,0,top+3.4,3.55,26,1,.08).box(c,0,top+5.2,-1,31,.35,10);
    for(const x of[-24,-20.5,21,24.5]){q.box(st,x,top+.6,-1,2.6,2.6,3.4)}q.cyl(st,-11,top+5.5,-2,.09,9,.03,6);for(const y of[7.5,9.5])q.box(st,-11,top+y,-2,1.6,.05,.05);q.lathe(st,9,top+5.6,-2,[[.05,0],[.5,.12],[1,.5],[.95,.5],[.05,.15]],14);
    sign(q,1,0,top+.45,6.75+.98,1.75,0,1)});
  // end wall towards the street
  sign(k,3,34,top-2.2,67.46,4.6,0,.25);
  // foot of the street end: stair door, raised frame, notices, lamps, planting
  k.at(32.85,0,67.4,0,q=>{for(const x of[-6.4,-1.9,6.4])q.box(c,x,.1,.12,.7,4.7,.28);q.box(c,0,4.5,.2,13.5,.55,.5).box(c,2.25,.1,.1,7.6,.8,.24);for(let i=0;i<5;i++)for(let j=0;j<4;j++)q.box(c,-.75+i*1.5,1.05+j*.85,.06,1.36,.72,.14);
    q.box(DK(),-4.15,.15,.06,1.9,2.5,.1).box(st,-4.15,.15,.12,.05,2.5,.05).box(st,-4.7,1.1,.14,.5,.06,.06).box(st,-3.6,1.1,.14,.5,.06,.06).box(c,-4.15,2.75,.5,2.6,.14,1.1).box(pv,-4.15,0,.6,2.4,.16,1.2);note(q,3,-4.15,3.15,.16,1.6);for(const x of[-5.7,-2.6,2.25])q.box(mat.lamp(),x,x>0?5.1:2.9,.25,.22,.36,.18);
    q.box(GR(),2.4,0,1.3,8,.7,.9).box(pv,2.4,0,1.3,8.5,.4,1.4)});
  // front porch of the office block
  k.box(c,42,4.1,14,5.6,.6,11).box(c,42,0,8.9,4.6,4.1,.35).box(c,42,0,19.1,4.6,4.1,.35);
  // bridge over the drive to the hall
  k.box(c,48.1,5.2,38.9,17.2,.5,9.8).box(CG(),48.1,5.7,38.9,17,3,9.2).box(FL(),48.1,5.7,38.9,17,.05,9).box(mat.lamp(0xf4f0e4),48.1,8.5,38.9,14,.05,.3).box(c,48.1,8.6,38.9,17.2,.6,10.4);for(let i=0;i<=8;i++)for(const s of[-1,1])k.box(c,40.2+i*2,5.6,38.9+s*4.65,.18,3.1,.3);for(const x of[44.2,54])for(const z of[35,42.8])k.box(c,x,0,z,.6,5.3,.6);
  hall(k);annexe(k)}
// eight-sided council hall, three floors
function hall(k){const c=C(),gl=GH(),dk=DK(),br=BR(),st=ST(),pv=PV(),a=15.6,s=2*a*Math.tan(PI/8),H=12.6,oct=(m,y,r,h,r2=r)=>k.add(m,new T.CylinderGeometry(r2/Math.cos(PI/8),r/Math.cos(PI/8),h,8,1).rotateY(PI/8),72.5,y+h/2,38.4);
  oct(pv,-1.2,a+1.6,1.6);oct(pv,.4,a+.9,.2);oct(IN(),.6,a-4.6,7.6);oct(FL(),.6,a-.6,.03);oct(c,8.2,a-.6,.35);oct(gl,8.5,a-1.2,3);oct(c,H,a+1.5,.35,a+1.7);oct(c,H+.35,a+1.8,1.7);oct(c,H+2.05,a+2.05,.3);oct(RF(),H+2.3,a+1.4,4.6,3.6);oct(gl,H+6.8,3.1,1.5);oct(c,H+8.3,3.9,.25);oct(RF(),H+8.5,3.8,1.7,.1);
  k.cyl(st,72.5,H+10,38.4,.07,3.2,.03,6);for(let i=0;i<48;i++)k.at(72.5,0,38.4,i*PI/24,q=>{q.add(st,new T.BoxGeometry(.09,.09,13.4),0,H+4.78,9.7,0,Math.atan2(4.55,a-2.4))});
  for(let i=0;i<8;i++)k.at(72.5,0,38.4,i*PI/4,q=>{const door=i==2,X=[-4.1,0,4.1];q.wall(c,0,.6,a,s,H-.5,X.flatMap(x=>door?[{x,y:.01,w:3,h:7.6,arch:1},{x,y:8.7,w:2.4,h:2.4}]:[{x,y:1,w:2.7,h:2.5},{x,y:4.7,w:2.7,h:6.4,arch:1}]),.55);
    for(const x of X){q.box(door?CG():gl,x,.65,a-.62,3,door?8:11.4,.05);if(door)q.box(gl,x,9.2,a-.62,2.6,2.6,.05);q.box(st,x-1.3,1.2,a-.6,.08,10.4,.12).box(st,x+1.3,1.2,a-.6,.08,10.4,.12);for(const d of[-.5,.5])q.box(st,x+d,1.2,a-.6,.07,10.6,.1);for(const y of[2.3,5.8,7.6,9.6])q.box(st,x,y,a-.6,2.9,.07,.1);if(!door)q.box(c,x,1.45,a+.12,3.1,.14,.4).box(c,x,5.15,a+.12,3.1,.16,.45);}
    q.box(c,s/2,.6,a-.1,.95,H-.4,.95,PI/8);for(const x of[-2.05,2.05])q.box(c,x,.6,a+.15,.55,H-.4,.4);q.box(c,0,4.25,a+.05,s,.35,.35);
    // steps and porch towards the square
    for(let i=0;i<5;i++)q.box(mat.lamp(),-4+i*2,8.12,a-2.6,.5,.06,.5);if(i%2)q.downpipe(s/2-.5,.6,a+.12,H,0xd6cfbf);if(!door)q.box(mat.lamp(),2.05,3.4,a+.42,.24,.42,.16),q.box(DK(),2.05,3.8,a+.42,.3,.06,.24);
    if(door){for(let j=0;j<9;j++)q.box(WD(),-4.4+j*1.1,.65,a-4.5,.8,5.4,.12);q.box(WD(),0,.65,a-3.4,4,1.1,.7);for(const x of X)q.box(mat.gold(),x-.12,1.6,a-.5,.04,1.1,.06).box(mat.gold(),x+.12,1.6,a-.5,.04,1.1,.06);for(const x of[-4.9,4.9])q.pot(x,.6,a+1.2,1.7,0x6b4a35);for(let j=0;j<4;j++)q.box(pv,0,0,a+1.6-j*.0,11-j*.7,.15*(j+1),9-j*.8);q.box(c,0,5.2,a+3.4,13,.8,6.4).box(br,0,5.05,a+3.4,12.4,.15,5.8);for(const x of[-5.6,-2,2,5.6])q.column(c,x,.6,a+5.6,4.6,.34);sign(q,1,0,5.6,a+6.64,.95);for(const x of[-2.05,2.05])q.cyl(mat.lamp(),x,4.95,a+3,.25,.1,.25,10)}})}
function annexe(k){const c=C(),gd=GH(),dk=DK(),st=ST();k.box(PV(),32,-1.2,-35.4,16,1.35,40.4).box(gd,32,.1,-35.4,14.6,11.4,39).box(c,32,11.5,-35.4,16,.5,40.4);
  for(const s of[-1,1]){k.at(32+s*8,0,-35.4,s*PI/2,q=>{const H=[];for(let i=0;i<11;i++)for(let f=0;f<3;f++)H.push({x:-18+i*3.6,y:.9+f*3.8,w:2.7,h:1.9});q.wall(c,0,0,0,40.4,12.4,H,.4);for(let f=0;f<3;f++){q.box(c,0,2.95+f*3.8,.4,39.6,.12,.9);for(let i=0;i<11;i++){const x=-18+i*3.6,y=.9+f*3.8;q.box(st,x-.45,y,-.3,.06,1.9,.08).box(st,x+.45,y,-.3,.06,1.9,.08).box(st,x,y+1.35,-.3,2.7,.06,.08).box(st,x,y,-.28,2.7,.08,.12).box(c,x,y-.12,.1,3,.12,.4);if((i*5+f*3)%7==0)q.aircon(x+1.2,y-.75,.02)}}});k.at(32,0,-35.4+s*20.2,s>0?0:PI,q=>{for(let f=0;f<3;f++)for(const x of[-4.5,0,4.5])q.window(x,.95+f*3.8,.22,2.2,1.8,{frame:st,glass:gd,bars:3}),q.box(c,x,2.9+f*3.8,.35,2.6,.1,.7);q.downpipe(7,0,.1,12)});k.box(c,32,0,-35.4+s*20,15.6,12.4,.4)}
  k.hip(RF(),32,12.2,-35.4,40.4,16,3,.9,PI/2)}

function grounds(k){const pv=PV(),gr=GR(),c=C(),st=ST(),w=W();
  k.box(pv,-56,-1.2,80.5,62,1.3,11.5);k.box(pv,79,-1.2,46,50,1.3,68);
  // lawns, hedges and palms round the hall
  for(const[x,z,a,b]of[[60,68,10,18],[80,68,20,18],[98,68,8,18],[63,15.5,14,4],[90,15.5,20,4]])k.box(gr,x,.05,z,a,.12,b).box(pv,x,.05,z,a+.5,.08,b+.5);
  for(const z of[30,46.8])k.box(gr,97.5,.1,z,1.4,.8,9);for(const x of[60,80,98])k.box(gr,x,.1,76.2,x==80?19:x==60?9:7,.75,.9);
  for(const[i,p]of[[58,63],[62,72],[73,63],[80,72],[87,63],[98,63],[98,72],[58,15.5],[67,15.5],[83,15.5],[92,15.5],[99,15.5]].entries())palm(k,p[0],p[1],5.6+(i*37%10)*.16,i);
  for(const[i,x]of[-84,-78,-34,-28].entries())palm(k,x,81.5,6.4+(i%2)*.5,i*.7),k.box(gr,x,.05,81.5,3.4,.55,3.4),k.box(w,x,.05,81.5,3.8,.42,3.8);
  for(const[i,z]of[34.4,38.4,42.4].entries())flag(k,[1,0,2][i],101,z);
  // paving bands, kerbs, bollards, benches, bins, notice board, drains
  for(let i=0;i<16;i++)k.box(PD(),-85+i*3.9,.1,80.5,.35,.012,11.4);for(let i=0;i<13;i++)k.box(PD(),56+i*4,.1,46,.3,.012,67.9);for(let i=0;i<14;i++)k.box(PD(),79,.1,14+i*5,49.8,.01,.3);
  for(let i=0;i<31;i++)k.box(i%2?DK():w,-86+i*2,-.1,86.4,2,.27,.22);for(let i=0;i<34;i++)k.box(i%2?DK():w,103.9,-.1,13+i*2,.22,.27,2);
  for(let i=0;i<9;i++)k.cyl(st,-72+i*4,.1,85.6,.09,.85,.09,10).cyl(mat.flat(0xb3261e,.5),-72+i*4,.75,85.6,.095,.1,.095,10);
  for(const[x,z,a]of[[69.4,62,PI/2],[69.4,72,PI/2],[91.2,62,PI/2],[91.2,72,PI/2],[78,57,0],[-80,77,0],[-32,77,0]])k.at(x,.1,z,a,q=>{for(let i=0;i<4;i++)q.box(BR(),0,.42,-.24+i*.16,1.9,.05,.13);for(let i=0;i<3;i++)q.add(BR(),new T.BoxGeometry(1.9,.1,.04),0,.6+i*.15,-.33-i*.03,0,-.2);for(const d of[-.75,.75])q.box(DK(),d,0,0,.07,.42,.55).box(DK(),d,.42,-.36,.07,.55,.05);q.lathe(st,1.6,0,0,[[.2,0],[.24,.75],[.26,.78],[.2,.82],[.05,.86]],12)});
  k.at(94,.1,21.5,0,q=>{for(const d of[-1.6,1.6])q.box(DK(),d,0,0,.09,2.2,.09);q.box(BR(),0,.85,0,3.3,1.15,.08).box(DK(),0,2.1,.05,3.6,.08,.5);pic(q,0,11/12,.25,1,0,1.42,.05,3.1,.95)});
  for(let i=0;i<40;i++)k.box(st,55.2,.1,14+i*1.6,.28,.02,.7);
  // covered parking between the two buildings
  for(let i=0;i<=18;i++){const z=-16.5+i*4.97;k.box(st,7.7,0,z,.16,2.7,.16);k.add(st,new T.BoxGeometry(11,.14,.12),7.7,2.75,z);if(i<18){k.box(w,7.7,.0,z,10.4,.025,.12);k.box(st,7.7,2.62,z+2.5,.12,.12,4.9);for(const d of[-2.6,2.6]){k.box(w,7.7+d,0,z+1.25,.12,.025,2.5);k.add(st,new T.BoxGeometry(.05,.05,3),7.7+d*.6,2.35,z,0,0,0);k.box(PV(),7.7+Math.sign(d)*.9,0,z+2.5,.16,.12,1.7)}if(i%2)k.box(mat.lamp(0xeaf2ff),7.7,2.55,z+2.5,.1,.07,1.2)}}note(k,1,7.7,2.2,73.4,1.6);k.box(st,2.0,2.65,28.2,.16,.12,90.4).box(st,13.4,2.65,28.2,.16,.12,90.4)
  for(const s of[-1,1])k.add(RF(),new T.BoxGeometry(5.9,.09,90.4),7.7+s*2.85,3.05,28.2,0,0,s*.09);
  // name wall by the road, guard house and barrier
  k.box(c,68,-.8,97,18,2.9,.6).box(pv,68,-.8,97,19,1.1,1.4).box(gr,68,0,98.2,18,.5,1);sign(k,1,68,1.35,97.33,1.75);
  k.box(c,10,0,80,2.6,2.7,2.6).box(GD(),10,1,80,2.66,1.1,2.1).box(GD(),10,1,80,2.1,1.1,2.66).box(w,10,2.7,80,3.8,.2,3.8);k.box(w,7.6,0,80,.3,1.1,.3).box(w,4.6,.95,80,6,.09,.06);
  for(const[x,z]of[[56,60],[93,30],[93,47],[70,79],[-86,85],[-26,85]]){k.cyl(DK(),x,.1,z,.06,4.2,.05,6);k.cyl(mat.lamp(),x,4.3,z,.2,.4,.26,8)}}
// same as Kit, but straight boxes are written out directly: this model has thousands
const F6=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].map(n=>{const[x,y,z]=n,u=y?[1,0,0]:[z,0,-x],v=y?[0,0,-y]:[0,1,0];return[n,[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].map(([a,b])=>[x+u[0]*a+v[0]*b,y+u[1]*a+v[1]*b,z+u[2]*a+v[2]*b])]});
class Fast extends Kit{constructor(){super();this.q=new Map()}
  box(m,x,y,z,w,h,d,ry=0){let b=this.q.get(m);if(!b)this.q.set(m,b=[[],[]]);const[P,N]=b,e=this.X.elements,c=Math.cos(ry),s=Math.sin(ry),cc=e[0]*c-e[8]*s,ss=e[8]*c+e[0]*s,X=e[0]*x+e[8]*z+e[12],Y=y+h/2+e[13],Z=e[2]*x+e[10]*z+e[14];for(const[n,v]of F6)for(const p of v){const a=p[0]*w/2,o=p[2]*d/2;P.push(X+a*cc+o*ss,Y+p[1]*h/2,Z-a*ss+o*cc);N.push(n[0]*cc+n[2]*ss,n[1],n[2]*cc-n[0]*ss)}return this}
  done(sh){for(const[m,[P,N]]of this.q){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));let l=this.b.get(m);if(!l)this.b.set(m,l=[]);l.push(g)}return super.done(sh)}}
// join small parts into materials that are in use already, to keep draw calls low
const fold=k=>{const F=(h,r=.8,m=0)=>mat.flat(h,r,m);for(const[a,b]of[[F(0xd8d6cc,.6),W()],[F(0x2a2c2c,.8),DK()],[F(0x55585a,.6,.4),ST()],[F(0xd6cfbf,.7),C()],[F(0xdfe0dc,.7),W()],[F(0xcfc8b8,.7),W()],[F(0x8d9796,.5,.5),ST()],[F(0x35602c,.7),LF()],[F(0xe4e0d6,.3),W()],[F(0x6b4a35,.3),BR()],[mat.water(),RF()],[mat.lamp(0xf4f0e4),mat.lamp(0xeaf2ff)]]){if(a===b)continue;const l=k.b.get(a),q=k.q.get(a);if(l){k.b.set(b,(k.b.get(b)||[]).concat(l));k.b.delete(a)}if(q){const t=k.q.get(b);if(t)for(const i of[0,1])for(const v of q[i])t[i].push(v);else k.q.set(b,q);k.q.delete(a)}}return k};
export function build(){const k=new Fast();k.at(-56,0,0,0,icc);council(k);grounds(k);const g=fold(k).done();for(const o of g.children)if(o.material===CG()){o.castShadow=false;o.renderOrder=5}return g}
export function far(){const k=new Kit(),w=W(),c=C(),gl=GL(),gd=GO(),L=72.4;
  k.at(-56,0,0,0,q=>{q.box(gd,0,0,-4,60,15,139).box(w,0,7.8,-4.5,62,1.6,141.4).box(w,0,14.6,-4.5,62,10.4,141.4).box(gl,0,0,67,58,24,2.4).box(w,-30.1,0,70.5,1.8,27,9).box(w,30.1,0,70.5,1.8,27,9).box(w,0,23.6,70.3,62,4,10.4).box(w,0,6,76.2,38,.75,15).hip(RF(),0,25,18,72,46,4.6,.8,PI/2);
    q.box(GT(),0,25,-64,56,49.5,19);for(const s of[-1,1])q.box(w,s*29.7,25,-64,2.4,52,21.6);q.box(w,0,74.5,-64,60,1.3,20.6);for(let i=1;i<=3;i++)q.box(w,0,25+i*12.4,-64,57,1.6,22)});
  k.box(gd,32.85,0,31.2,11.6,41,L-2).box(c,32.85,0,66,13.5,42.4,3.2).box(c,32.85,0,-3.4,13.5,42.4,3.2).box(c,31.8,41.4,31.2,9,4.8,30);for(let f=0;f<=4;f++)k.box(c,32.85,4.3+f*9,31.2,13,f<4?3.6:1.6,66);
  const o=(m,y,r,h,r2=r)=>k.add(m,new T.CylinderGeometry(r2*1.0824,r*1.0824,h,8,1).rotateY(PI/8),72.5,y+h/2,38.4);o(c,0,15.6,12.6);o(RF(),12.6,17.4,6.8,3.4);
  k.box(c,32,0,-35.4,16,12.4,40.4).hip(RF(),32,12.2,-35.4,40.4,16,3,.9,PI/2);k.box(RF(),7.7,2.9,28.2,11.4,.2,90.4);return k.done(false)}
