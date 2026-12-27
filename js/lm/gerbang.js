// Gerbang Malam night market, northern part: two rows of stalls under pointed canopies and the fabric roof over Jalan Dato Tahwil Azhar. The arch with the name stands at the other end: js/lm/gerbangroof.js.
// The stalls come at six and go after one in the morning; by day cars are parked along the street, as photographs of the street show it.
// Local axes: z runs along the street, +z is the end towards Jalan Sultan Iskandar where you come in. The street centre is x = CX.
import {sheet as paper} from '../lite.js';import {Kit,mat,night,T} from './kit.js';
import {when,wheels} from './hours.js';
import {texture,vec3,uv,color,mix,float,normalLocal,normalWorld,smoothstep,positionWorld,positionLocal,transformNormalToView,normalize,mx_noise_float,mx_noise_vec3,mx_fractal_noise_float,fract,abs} from 'three/tsl';
export const info={id:'gerbang',name:'Gerbang Malam',cat:'market',x:1261.75,z:176.7,ry:-.2745,hide:.1,clear:7,label:9.5,solid:[],enter:[-.8,63.5]};
export const NIGHT=[18,1.5],DAY=[2,17.5];
const CX=-.8,RX=3.15,DEEP=2.3,PITCH=3.1;
export const CARL=[3.7,3.7,4.4,4.4,4.3];
const ROWS=[[54.2,8],[23.6,12],[-18.4,13]]; // start z and number of stalls; the gaps are the side lane and a way through to the back
const POST=5.05; // roof post distance from the centre
for(const[z,n]of ROWS)for(const s of[-1,1])info.solid.push([CX+s*(RX+.2),z-n*PITCH/2+PITCH/2,DEEP+.5,n*PITCH-.2]);
// cars of the day: [z, side, kind, colour], some places empty
const CARS=[];{let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;for(const[z,n]of ROWS)for(const s of[-1,1])for(let u=z-1;u>z-n*PITCH+4;u-=5.6)if(r()<.68)CARS.push([u-1+r()*.5,s,r()*5|0,r()*8|0])}
{const n=info.solid.length;for(const[z,s,t]of CARS)info.solid.push([CX+s*3.45,z,1.75,CARL[t]]);info.hours=[[...NIGHT,0,n],[...DAY,n,info.solid.length]]}
// trestles across the street at the ends of the rows: people walk between them, cars do not
export const BAR=[-2.9,0,2.9],BZ=[57.4,-59.2];
{const n=info.solid.length;for(const z of BZ)for(const x of BAR)info.solid.push([CX+x,z,2,.4]);info.hours.push([...NIGHT,n,info.solid.length])}
// where the traders stand: [x,z, the way they look], behind the table and before the back cloth
export const traders=()=>{const o=[];let i=0;for(const[z0,n]of ROWS)for(let j=0;j<n;j++)for(const s of[-1,1]){if(i%9!=5)o.push([CX+s*(RX+.45),z0-j*PITCH,-s*Math.PI/2]);i++}return o};
// the street climbs a little towards the north end
const G=[[-85,.58],[-55,.35],[-25,.13],[5,-.02],[35,-.15],[65,-.28]];
const rise=z=>{if(z<=G[0][0])return G[0][1];for(let i=1;i<G.length;i++)if(z<=G[i][0]){const a=G[i-1],b=G[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])}return G[5][1]};
// ---- one painted sheet for everything colourful: 32 plain colours, canopy stripes, signs and goods ----
const C=['#f2efe6','#c8322b','#1f56a5','#f0b429','#2f8a4c','#e8742c','#d94f8c','#6a3f98','#1b1c20','#5b3a25','#9aa1a6','#3fb6c6','#e9d3a6','#7fb542','#26324a','#8c1f2b','#b9b2a4','#dfe6ea','#f6d94c','#c98a4b','#4a7f9e','#a8443a','#efc3cf','#3a3d42','#7a8b3c','#d8a07a','#ffffff','#5a5f66','#0f6d6a','#b03a7d','#f4a64c','#48301f'];
const [WHITE,RED,BLUE,YEL,GREEN,ORG,PINK,PURP,BLACK,BRN,GREY,TEAL,CREAM,LIME,NAVY,WINE,STONE,PALE,LEMON,TAN]=C.keys();
const STR=[[RED,WHITE],[BLUE,WHITE],[GREEN,YEL],[ORG,WHITE],[BLUE,BLUE],[RED,RED],[YEL,YEL],[TEAL,WHITE]];
const SIGNS=['BAJU','KASUT','TELEFON','BEG','MAINAN','BUAH','AIR BALANG','SATE','JAM','RM 10'],SC=[RED,BLUE,NAVY,PURP,GREEN,GREEN,ORG,WINE,BLACK,RED];
const S=1024,R={};for(let i=0;i<8;i++)R['c'+i]=[i*128+4,72,120,120];SIGNS.forEach((_,i)=>R['s'+i]=[(i%5)*204+4,204+(i/5|0)*64,196,56]);R.shirts=[0,340,512,256];R.cases=[512,340,512,256];R.caps=[0,600,512,200];R.toys=[512,600,512,200];R.crate=[0,810,200,100];R.tag=[210,812,84,50];R.box=[310,812,120,100];R.note=[440,812,150,190];
function draw(x){let q=7;const r=()=>(q=q*16807%2147483647)/2147483647,pick=()=>C[[0,1,2,3,4,5,6,8,11,14,15,17,20,22,23,28][r()*16|0]];
  x.fillStyle='#777';x.fillRect(0,0,S,S);C.forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*32,0,32,64)});
  STR.forEach(([a,b],i)=>{for(let k=0;k<8;k++){x.fillStyle=C[k%2?b:a];x.fillRect(i*128+k*16,68,16,128)}x.fillStyle='rgba(0,0,0,.07)';for(let k=0;k<5;k++)x.fillRect(i*128,80+k*24,128,2)});
  x.textAlign='center';x.textBaseline='middle';SIGNS.forEach((t,i)=>{const[a,b,w,h]=R['s'+i];x.fillStyle=C[SC[i]];x.fillRect(a-2,b-2,w+4,h+4);x.strokeStyle='#f6d94c';x.lineWidth=3;x.strokeRect(a+4,b+4,w-8,h-8);x.fillStyle=i%3==1?'#f6d94c':'#fff';x.font=$c(["bold ",0,"px Arial, sans-serif"],t.length>7?27:36);x.fillText(t,a+w/2,b+h/2+2)});
  const panel=(k,bg)=>{const[a,b,w,h]=R[k];x.fillStyle=bg;x.fillRect(a,b,w,h);return R[k]};
  {const[a,b]=panel('shirts','#4b4d52');for(let j=0;j<3;j++)for(let i=0;i<8;i++){const X=a+4+i*63.5,Y=b+6+j*83,c=pick();x.fillStyle=c;x.beginPath();x.moveTo(X+18,Y);x.lineTo(X+38,Y);x.lineTo(X+57,Y+14);x.lineTo(X+48,Y+30);x.lineTo(X+43,Y+25);x.lineTo(X+43,Y+72);x.lineTo(X+13,Y+72);x.lineTo(X+13,Y+25);x.lineTo(X+8,Y+30);x.lineTo(X,Y+14);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(X+28,Y+1,8,5,0,0,7);x.fill();x.fillStyle=pick();const m=r();if(m<.3)x.fillRect(X+18,Y+28,20,18);else if(m<.6){x.beginPath();x.arc(X+28,Y+36,10,0,7);x.fill()}else if(m<.8)for(let k=0;k<4;k++)x.fillRect(X+13,Y+28+k*11,30,4)}}
  {const[a,b,w,h]=panel('cases','#e9e9e6');x.fillStyle='#cfcfcb';for(let i=0;i<w;i+=16)x.fillRect(a+i,b,1,h);for(let j=0;j<5;j++)for(let i=0;i<16;i++){const X=a+4+i*32,Y=b+5+j*50;x.fillStyle=pick();x.fillRect(X,Y,22,42);x.fillStyle='#17181b';x.fillRect(X+3,Y+3,8,10);x.fillStyle=pick();if(r()<.6)x.fillRect(X+5,Y+20,12,12)}}
  {const[a,b]=panel('caps','#6b5842');for(let j=0;j<4;j++)for(let i=0;i<10;i++){const X=a+6+i*51,Y=b+8+j*49;x.fillStyle=pick();x.beginPath();x.arc(X+19,Y+24,17,Math.PI,0);x.fill();x.fillRect(X+2,Y+23,42,7);x.fillStyle=pick();x.fillRect(X+14,Y+12,10,8)}}
  {const[a,b]=panel('toys','#d8e4ec');for(let j=0;j<4;j++)for(let i=0;i<12;i++){const X=a+3+i*42.5,Y=b+4+j*49;x.fillStyle=pick();x.fillRect(X,Y,37,43);x.fillStyle='#f7f4ea';x.fillRect(X+5,Y+13,27,24);x.fillStyle=pick();x.beginPath();x.arc(X+18,Y+25,9,0,7);x.fill()}}
  {const[a,b,w,h]=panel('tag','#fbf3c4');x.fillStyle='#c22';x.font='bold 30px Arial, sans-serif';x.fillText('RM10',a+w/2,b+h/2+2);x.strokeStyle='#c22';x.lineWidth=2;x.strokeRect(a+2,b+2,w-4,h-4)}
  {const[a,b,w,h]=panel('box','#b58a58');x.fillStyle='#d9c08e';x.fillRect(a+w/2-9,b,18,h);x.strokeStyle='#7d5a33';x.lineWidth=2;x.strokeRect(a+1,b+1,w-2,h-2);x.fillStyle='#6b4a28';x.fillRect(a+12,b+64,28,20);x.fillRect(a+80,b+16,26,5);x.fillRect(a+80,b+26,18,5)}
  {const[a,b,w,h]=panel('note','#f3f0e6');x.fillStyle='#1f56a5';x.fillRect(a,b,w,40);x.fillStyle='#fff';x.font='bold 19px Arial, sans-serif';x.fillText('PASAR MALAM',a+w/2,b+21);x.fillStyle='#555';for(let k=0;k<9;k++)x.fillRect(a+12,b+54+k*14,k%3==2?70:w-24,5)}
  {const[a,b,w]=panel('crate','#a87d4c');x.fillStyle='#6b4a28';for(let k=0;k<4;k++)x.fillRect(a,b+22+k*26,w,5)}}
let AT,ME,PO; // sheet, roof fabric, light pools on the road
function mats(){if(AT)return;const t=paper(S,S,draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const P=positionWorld,L=positionLocal,dirt=mx_fractal_noise_float(P.mul(vec3(1.7,.8,1.7)),3).mul(.5).add(.5),fine=mx_noise_float(P.mul(23)).mul(.5).add(.5),c0=texture(t).rgb,grey=c0.dot(vec3(.3,.6,.1));
  // cloth, plastic and card: sun-bleached, dusty near the road, soft creases
  AT=new T.MeshStandardNodeMaterial();AT.map0=t;const cc=mix(c0,vec3(grey),.14).mul(mix(1.04,.62,smoothstep(.5,.85,dirt))).mul(fine.mul(.16).add(.88)),col=mix(cc,vec3(.13,.115,.09),smoothstep(.55,0,L.y).mul(.5));AT.colorNode=col;AT.roughnessNode=dirt.mul(.35).add(.5);
  AT.normalNode=transformNormalToView(normalize(normalLocal.add(mx_noise_vec3(L.mul(vec3(3.1,1.3,3.1))).mul(.16))));
  // after dark the stall lamps, hung at about 2 m, light the goods more than the feet of the tables
  AT.emissiveNode=col.mul(vec3(1,.8,.55)).mul(night).mul(normalWorld.y.mul(.3).add(.5)).mul(smoothstep(-.3,1.9,L.y).mul(.95).add(.05)).mul(mx_noise_float(P.mul(.8)).mul(.4).add(.95));
  // roof fabric: seams every 1.7 m, rain stains running to the edges
  ME=new T.MeshStandardNodeMaterial({roughness:.62,side:T.DoubleSide});const u=uv(),seam=smoothstep(.03,.012,abs(fract(u.x.mul(6)).sub(.5))),edge=smoothstep(.22,.5,abs(u.x.sub(.5))),st=smoothstep(.45,.8,mx_fractal_noise_float(vec3(P.x.mul(.5),P.y.mul(.3),P.z.mul(2.6)),4).mul(.5).add(.5)).mul(edge.mul(.8).add(.25));
  const mc=mix(vec3(.80,.80,.76),vec3(.42,.39,.32),st).mul(float(1).sub(seam.mul(.22)));ME.colorNode=mc;ME.emissiveNode=mc.mul(vec3(1,.8,.55).mul(night.mul(.16)).add(vec3(.12)));
  PO=new T.MeshBasicNodeMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});PO.colorNode=vec3(1,.66,.36);PO.opacityNode=smoothstep(1,.25,u.x.mul(2).sub(1).abs()).mul(night).mul(mx_noise_float(P.mul(.5)).mul(.05).add(.13));}
// painted steel with chips, dust and a little rust near the ground
const PT={};const paint=(hex,rust=.35)=>PT[hex]??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.5,metalness:.15}),P=positionWorld,n=mx_fractal_noise_float(P.mul(vec3(4,1.4,4)),3).mul(.5).add(.5),f=smoothstep(3,.1,positionLocal.y).mul(.13);m.colorNode=mix(color(hex).mul(n.mul(.5).add(.72)),mix(vec3(.26,.11,.05),vec3(.42,.2,.09),mx_noise_float(P.mul(30))),smoothstep(float(.8).sub(f),float(.86).sub(f),n).mul(rust));m.roughnessNode=n.mul(.4).add(.35);m.emissiveNode=color(hex).mul(vec3(1,.75,.5)).mul(night).mul(smoothstep(.5,5.5,positionLocal.y).mul(.16));return m})();
const uvTo=(g,x,y,w,h)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+u.getX(i)*w)/S,1-(y+(1-u.getY(i))*h)/S);return g};
const tint=(g,c)=>uvTo(g,c*32+16,32,0,0),pic=(g,k)=>uvTo(g,...R[k]);
// box without its underside; goods also leave out the back, which nobody sees
let noBack=false;const open=g=>{const a=[...g.index.array];g.setIndex([...a.slice(0,18),...a.slice(24,noBack?30:36)]);return g};
const bx=(k,c,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>k.add(AT,tint(open(new T.BoxGeometry(w,h,d)),c),x,y+h/2,z,ry,rx,rz);
const lid=(g,n)=>(g.setIndex([...g.index.array].slice(0,n*9)),g); // no underside
// cloth hanging in folds, w wide and h high, bottom edge at y
const drape=(k,c,x,y,z,w,h,n=16,ry=0,amp=.03)=>{const g=new T.PlaneGeometry(w,h,n,1),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(i%(n+1)*1.75)*amp*(a.getY(i)<0?1.5:.35));g.computeVertexNormals();k.add(AT,tint(g,c),x,y+h/2,z,ry)};
// flat outline seen from both sides
const card=(k,c,pts,x,y,z,ry=0,rx=0)=>{const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))));for(const f of[0,Math.PI])k.at(x,y,z,ry+f,q=>q.add(AT,tint(g.clone(),c),0,0,0,0,f?-rx:rx))};
const TEE=[[-.1,.68],[.1,.68],[.3,.56],[.24,.42],[.19,.46],[.2,0],[-.2,0],[-.19,.46],[-.24,.42],[-.3,.56]];
const SHOE=[[-.14,.025],[.145,.025],[.13,.07],[.02,.135],[-.135,.14]];
const shoe=(k,c,x,y,z)=>{const g=new T.ExtrudeGeometry(new T.Shape(SHOE.map(p=>new T.Vector2(...p))),{depth:.09,bevelEnabled:false});k.add(AT,tint(g,c),x+.045,y,z,-Math.PI/2);bx(k,WHITE,x,y-.005,z,.1,.032,.3)};
const stool=(k,c,x,y,z)=>{bx(k,c,x,y+.4,z,.3,.045,.3);for(const a of[-1,1])for(const b of[-1,1])bx(k,c,x+a*.12,y,z+b*.12,.045,.41,.045,0,b*.07,-a*.07)};
const tag=(k,x,y,z,ry=0)=>face(k,'tag',x,y,z,.17,.1,ry,-.25);
const cy=(k,c,x,y,z,r,h,r2=r,n=8)=>k.add(AT,tint(lid(new T.CylinderGeometry(r2,r,h,n),n),c),x,y+h/2,z);
const ball=(k,c,x,y,z,r)=>k.add(AT,tint(new T.SphereGeometry(r,r<.05?4:7,r<.05?3:5),c),x,y,z);
const face=(k,p,x,y,z,w,h,ry=0,rx=0)=>k.add(AT,pic(new T.PlaneGeometry(w,h),p),x,y,z,ry,rx);
// fabric sheet from (z0,y0) to (z1,y1) with a little sag, seen from both sides
function sheet(k,p,w,z0,y0,z1,y1,sag=.05){for(const f of[0,1]){const g=new T.PlaneGeometry(w,1,1,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const t=.5-a.getY(i);a.setXYZ(i,a.getX(i),y0+(y1-y0)*t-sag*Math.sin(t*Math.PI)-f*.02,z0+(z1-z0)*t)}if(f==(z1>z0?1:0))g.index.array.reverse();g.computeVertexNormals();k.add(AT,pic(g,p))}}
const rnd=s=>()=>(s=s*48271%2147483647)/2147483647;
const BRIGHT=[RED,BLUE,YEL,GREEN,ORG,PINK,PURP,TEAL,WHITE,NAVY,BLACK,LIME];
const W=2.8;
function table(k,cloth,h=.78,d=1.15,z=.45){bx(k,cloth,0,.1,z-.05,W-.16,h-.14,d-.16);drape(k,cloth,0,.07,z+d/2-.02,W-.08,h-.06,20);for(const s of[-1,1])drape(k,cloth,s*(W/2-.03),.07,z,d-.06,h-.06,6,s*Math.PI/2);bx(k,WHITE,0,h-.03,z,W-.04,.035,d);for(const x of[-1.2,1.2])for(const q of[0,.9])bx(k,GREY,x,0,q,.04,.1,.04)}
const bag=(k,c,x,y,z,s=1,ry=0)=>k.at(x,y,z,ry,q=>{const g=open(new T.BoxGeometry(.32*s,.27*s,.14*s,1,1,1)),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*.78);a.setZ(i,a.getZ(i)*.5)}g.computeVertexNormals();q.add(AT,tint(g,c),0,.135*s,0);const d=c==BLACK?BRN:BLACK;bx(q,d,0,.17*s,.047*s,.25*s,.05*s,.02);for(const e of[-1,1])bx(q,d,e*.07*s,.26*s,0,.018,.2*s,.018,0,0,e*.3);bx(q,d,0,.45*s,0,.1*s,.018,.018)});
const fan=(k,x,y,z)=>{k.add(AT,tint(new T.TorusGeometry(.17,.014,3,12),GREY),x,y,z);for(let i=0;i<3;i++)k.add(AT,tint(open(new T.BoxGeometry(.34,.008,.008)),GREY),x,y,z+.04,0,0,i*1.05);for(let i=0;i<3;i++)k.add(AT,tint(new T.BoxGeometry(.3,.05,.008),TEAL),x,y,z-.01,0,0,i*2.09/2);bx(k,GREY,x,y-.06,z-.12,.1,.1,.16);bx(k,GREY,x,y-.02,z-.3,.03,.03,.3)};
const GOODS=[
  (k,r)=>{face(k,'shirts',0,1.62,-.98,W-.1,1.45);bx(k,GREY,0,1.76,.5,W-.1,.03,.03);for(const s of[-1,1]){bx(k,GREY,s*(W/2-.1),.04,.5,.035,1.74,.035);bx(k,GREY,s*(W/2-.1),0,.5,.05,.04,.8)}
    for(let i=0;i<17;i++){const c=BRIGHT[r()*12|0],x=-1.22+i*.152,a=1.05+r()*.3;card(k,c,TEE,x,1.02-r()*.02,.5,a);k.at(x,1.68,.5,a,q=>{bx(q,WHITE,0,0,0,.24,.018,.02);bx(q,GREY,0,.01,0,.012,.09,.012)})}
    for(const x of[-.9,.95]){k.at(x,0,.98,.2,q=>{cy(q,BLACK,0,0,0,.14,.03,.14,10);cy(q,GREY,0,.03,0,.015,.75,.015,5);const c=BRIGHT[r()*12|0];q.add(AT,tint(new T.CylinderGeometry(.19,.14,.5,10),c),0,1.02,0);cy(q,CREAM,0,1.27,0,.05,.09,.05,7);for(const s of[-1,1])q.add(AT,tint(new T.CylinderGeometry(.065,.075,.22,7),c),s*.21,1.17,0,0,0,s*.6)})}
    table(k,BLUE,.52,.7,-.35);for(let i=0;i<7;i++)for(let j=0;j<4;j++)bx(k,BRIGHT[r()*12|0],-1.1+i*.36,.53+j*.045,-.35+r()*.03,.3,.04,.44,r()*.1);tag(k,.1,1.88,.53);tag(k,-.7,1.88,.53)}, // clothes
  (k,r)=>{table(k,BLUE);for(let j=0;j<3;j++){if(j<2)bx(k,CREAM,0,.785,.15+j*.32,W-.2,(2-j)*.13,.3);for(let i=0;i<6;i++){const c=BRIGHT[r()*12|0];for(const s of[-1,1])shoe(k,c,-1.14+i*.455+s*.062,.79+(2-j)*.13,.15+j*.32)}}
    for(let j=0;j<3;j++){bx(k,CREAM,0,1.15+j*.42,-.85,W-.2,.025,.32);for(let i=0;i<8;i++)if((i+j)%5){k.add(AT,pic(new T.BoxGeometry(.29,.13,.26),'box'),-1.15+i*.33,1.245+j*.42,-.87);if(r()<.5)bx(k,BRIGHT[r()*12|0],-1.15+i*.33,1.31+j*.42,-.87,.29,.035,.27)}else for(const s of[-1,1])shoe(k,BRIGHT[r()*12|0],-1.15+i*.33+s*.06,1.18+j*.42,-.82)}for(const s of[-1,0,1])bx(k,GREY,s*(W/2-.12),0,-.98,.035,2.05,.035);for(let i=0;i<4;i++)tag(k,-1+i*.65,.86,1.0)}, // shoes
  (k,r)=>{table(k,NAVY);face(k,'cases',0,1.62,-.98,W-.1,1.45);for(let j=0;j<4;j++)for(let i=0;i<13;i++)if(r()<.75)bx(k,BRIGHT[r()*12|0],-1.24+i*.206,1.02+j*.33,-.94,.095,.18,.03);face(k,'cases',0,1.02,.32,W-.3,.62,0,-.9);bx(k,BLACK,0,.78,.02,W-.3,.44,.06);for(let i=0;i<14;i++){bx(k,BRIGHT[r()*12|0],-1.25+i*.19,.79,.84,.09,.018,.17,r()*.3-.15);if(i%3==0)bx(k,WHITE,-1.25+i*.19,.79,.66,.12,.05+r()*.07,.08)}
    for(let i=0;i<9;i++){const x=-1.2+i*.3;bx(k,GREY,x,1.92,.96,.01,.14,.01);k.add(AT,tint(new T.TorusGeometry(.055,.011,4,10),BRIGHT[i%12]),x,1.86,.96);bx(k,BRIGHT[(i*5)%12],x,1.68,.96,.02,.13,.02)}bx(k,GREY,0,2.05,.96,W-.2,.02,.02);tag(k,-.4,1.36,.12);tag(k,.7,1.36,.12)}, // phone cases and cables
  (k,r)=>{table(k,WINE);for(const[y,z]of[[2.06,.8],[1.75,-.84],[2.28,-.88]])bx(k,GREY,0,y,z,W,.025,.025);for(const[n,y,z,s]of[[5,1.6,.8,.95],[6,1.2,-.84,1.15],[6,1.74,-.88,1.15]])for(let i=0;i<n;i++)bag(k,BRIGHT[r()*12|0],-1.2+i*2.4/(n-1),y,z,s,r()*.7-.35);for(let j=0;j<2;j++)for(let i=0;i<6;i++)bag(k,BRIGHT[r()*12|0],-1.15+i*.46,.79,.2+j*.42,.85+r()*.2,r()*.5-.25);tag(k,-.8,.86,1);tag(k,.4,.86,1)}, // bags
  (k,r)=>{table(k,GREEN);face(k,'toys',0,1.55,-.98,W-.1,1.4);for(let j=0;j<3;j++){bx(k,WHITE,0,.98+j*.42,-.88,W-.2,.02,.24);for(let i=0;i<8;i++)bx(k,BRIGHT[r()*8|0],-1.15+i*.33,1+j*.42,-.86,.2+r()*.08,.2+r()*.12,.14)}
    for(let i=0;i<8;i++){const c=BRIGHT[r()*8|0],x=-1.2+i*.34;if(i%3==0){const f=[TAN,CREAM,PINK][i/3|0];if(i==3)continue;ball(k,f,x,.92,.62,.13);ball(k,f,x,1.11,.64,.095);ball(k,WHITE,x,1.09,.73,.04);for(const s of[-1,1]){ball(k,f,x+s*.075,1.19,.62,.036);bx(k,f,x+s*.07,.79,.74,.08,.07,.1);bx(k,BLACK,x+s*.035,1.12,.728,.014,.016,.014)}}else if(i%3==1){k.at(x,.83,.68,.3,q=>{bx(q,c,0,0,0,.17,.06,.36);bx(q,PALE,0,.06,-.02,.14,.055,.18);bx(q,c,0,.115,-.02,.13,.012,.15);for(const a of[-1,1])for(const b of[-1,1])q.add(AT,tint(new T.CylinderGeometry(.035,.035,.03,6),BLACK),a*.085,0,b*.11,0,0,Math.PI/2)})}else ball(k,c,x,.92,.72,.12);bx(k,BRIGHT[r()*8|0],x,.79,.15,.26,.25+r()*.16,.18,r()*.2)}for(let i=0;i<4;i++){const x=1.05+Math.cos(i*2.4)*.2,z=.95+Math.sin(i*2.4)*.15;ball(k,BRIGHT[i],x,1.85+i*.07,z,.145);bx(k,WHITE,x*.5+.53,1,z*.5+.45,.008,.8,.008,0,(z-.95)*.6,-(x-1.05)*.6)}}, // toys
  (k,r)=>{table(k,LIME,.62);for(let i=0;i<3;i++){const x=-1.02+i*.68,c=[ORG,RED,LIME,LEMON,PINK,PURP][(r()*6)|0];k.at(x,.68,.5,0,q=>{for(const[a,b,w,d]of[[0,.46,.62,.03],[0,-.46,.62,.03],[-.3,0,.03,.92],[.3,0,.03,.92]])q.add(AT,pic(new T.BoxGeometry(w,.2,d),'crate'),a,.1+(-b)*.16,b,0,a?.16:0);for(let a=0;a<4;a++)for(let b=0;b<5;b++)q.add(AT,tint(new T.IcosahedronGeometry(.085,0),c),-.21+a*.14+r()*.02,.17+.035*((a+b)%2)-.031*(b-2),-.35+b*.175,r()*3,r());bx(q,GREY,0,.2,.47,.012,.26,.012);face(q,'tag',0,.5,.48,.2,.12)});}
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)k.add(AT,pic(new T.BoxGeometry(.58,.32,.46),i%2?'crate':'box'),-1+i*.67,.2+j*.34,-.72,(i*7+j)%3*.04);for(let i=0;i<3;i++)for(let j=0;j<5;j++)bx(k,j%3?LEMON:LIME,-.8+i*.8+(j-2)*.045,1.46,.85,.038,.18,.038,0,.3,(j-2)*.12);for(let i=0;i<3;i++)bx(k,GREY,-.8+i*.8,1.62,.8,.008,.5,.008);bx(k,GREY,1.05,.95,-.2,.28,.06,.28);bx(k,WHITE,1.05,.86,-.2,.24,.09,.22);bx(k,PALE,1.05,1.01,-.2,.32,.015,.32);for(let i=0;i<5;i++)ball(k,i%2?GREEN:24,.88+i%2*.3,.8,.12+i*.18,.14)}, // fruit
  (k,r)=>{table(k,ORG);for(let i=0;i<6;i++){const x=-1.15+i*.44,c=[ORG,LIME,PINK,LEMON,WINE,TAN][i];k.add(AT,tint(new T.LatheGeometry([[.001,0],[.14,0],[.165,.08],[.17,.3],[.13,.38],[.13,.41]].map(p=>new T.Vector2(...p)),9),c),x,.79,.62);cy(k,WHITE,x,1.2,.62,.14,.045,.14,10);cy(k,RED,x,1.245,.62,.03,.03,.02,6);bx(k,PALE,x,.86,.785,.03,.04,.05);bx(k,BLUE,x,.89,.81,.05,.02,.02);bx(k,WHITE,x,.98,.785,.17,.1,.008)}
    for(let i=0;i<9;i++){const h=.16+(i%3)*.12;cy(k,i%2?WHITE:PALE,-1.2+i*.14,.79,.15,.04,h,.055,7);if(i>5)for(let a=0;a<3;a++)bx(k,[RED,YEL,GREEN][a],-1.2+i*.14+(a-1)*.02,.8+h,.15,.008,.14,.008,0,(a-1)*.1)}bx(k,BLUE,.6,0,-.65,1,.6,.6);bx(k,WHITE,.6,.6,-.65,1.04,.08,.64);bx(k,GREY,.6,.3,-.34,.2,.03,.03);bx(k,RED,-.75,0,-.65,.62,.5,.5);bx(k,WHITE,-.75,.5,-.65,.66,.06,.54);for(let i=0;i<6;i++)for(let j=0;j<2;j++)cy(k,[TEAL,ORG,LIME][(i+j)%3],.7+i*.1,.79,.05+j*.12,.032,.2,.03,6)}, // drinks
  (k,r)=>{bx(k,PALE,0,.12,.5,W-.1,.66,.95);for(let i=0;i<4;i++){bx(k,GREY,-1.02+i*.68,.2,.985,.6,.5,.015);bx(k,STONE,-1.02+i*.68,.62,1,.2,.025,.03)}bx(k,PALE,0,.78,.5,W-.04,.04,1.02);for(const x of[-1.25,1.25])for(const z of[.1,.9])k.add(AT,tint(new T.CylinderGeometry(.07,.07,.05,10),BLACK),x,.07,z,0,0,Math.PI/2);
    bx(k,BLACK,-.75,.82,.6,1.15,.15,.4);k.box(mat.lamp(0xff5a1a),-.75,.95,.6,1.05,.025,.3);for(let i=0;i<11;i++){const x=-1.22+i*.094;bx(k,CREAM,x,1.0,.76,.008,.008,.5);for(let j=0;j<3;j++)bx(k,j%2?TAN:BRN,x,.985,.5+j*.08,.04,.035,.06,r())}for(let i=0;i<10;i++)bx(k,CREAM,-.12,.83+i*.012,.8,.008,.008,.3,r()*.5);
    for(const[x,c]of[[.2,GREY],[.66,PALE],[1.12,GREY]]){cy(k,c,x,.83,.3,.19,.28,.19,11);cy(k,PALE,x,1.11,.3,.2,.025,.19,11);cy(k,PALE,x,1.135,.3,.18,.035,.05,11);ball(k,BLACK,x,1.19,.3,.03);for(const e of[-1,1])bx(k,BLACK,x+e*.21,.99,.3,.05,.03,.08)}for(let i=0;i<5;i++){cy(k,WHITE,.08+i*.27,.82,.8,.08,.075,.12,7);cy(k,[RED,LEMON,LIME,CREAM,ORG][i],.08+i*.27,.875,.8,.1,.012,.108,7)}
    k.add(mat.glass(0xbfd0d2,.1),new T.BoxGeometry(1.35,.34,.012),.62,1.15,1.0,0,-.12);bx(k,GREY,.62,1.31,.98,1.38,.02,.03);bx(k,WHITE,-.1,0,-.75,W-.5,.7,.5);cy(k,GREEN,-1.05,.7,-.75,.15,.42,.15,10);cy(k,GREEN,-1.05,1.12,-.75,.06,.08,.06,8);for(let i=0;i<5;i++)cy(k,WHITE,.2,.7+i*.035,-.75,.1,.03,.12,10);cy(k,YEL,.8,.7,-.75,.2,.26,.23,12);k.box(mat.steel(),.4,2.0,.1,1.7,.03,.5)} // satay and hot food
];
// each kind of goods is laid out in two ways, once, and then reused
const DONE={};const goods=(g,v)=>DONE[g*2+v]??=(()=>{const q=new Kit();noBack=true;GOODS[g](q,rnd(77+g*131+v*977));noBack=false;return q.done().children.map(o=>[o.material,o.geometry])})();
const ORDER=[0,2,4,6,1,3,7,0,5,2,3,0,2,1,7,6,2,0,1,5,3];
// a trader who is not open tonight: goods under a tied tarpaulin, poles folded beside it
function covered(k,i,r){const c=[BLUE,24,STONE,GREEN,BLUE][r()*5|0],g=new T.BoxGeometry(W-.3,1.05,1.7,9,3,6),a=g.attributes.position;for(let q=0;q<a.count;q++){const x=a.getX(q),y=a.getY(q),z=a.getZ(q),up=(y+.525)/1.05;a.setXYZ(q,x*(1.06-.14*up)+.03*Math.sin(z*7+y*5),y+(up>.9?.16*Math.sin(x*2.3+i)*Math.cos(z*2.1)-.05*Math.abs(x):0),z*(1.05-.14*up)+.035*Math.sin(x*8+y*4))}g.computeVertexNormals();k.add(AT,tint(g,c),0,.56,-.1);
  for(const x of[-.75,.1,.85]){bx(k,CREAM,x,.1,.77,.02,1,.012,0,-.12);bx(k,CREAM,x,.1,-.97,.02,1,.012,0,.12)}for(let j=0;j<4;j++)bx(k,GREY,.3+j*.06,.02+j%2*.05,.98,1.9,.045,.045,.02*j);for(const x of[-1.1,1.1])for(const z of[.75,-.95])k.add(AT,pic(new T.BoxGeometry(.3,.16,.2),'box'),x,.09,z,r());stool(k,RED,-1.1,.02,-.95+1.95)}
// folding canopy: plain colour, pointed top with hollow slopes, straight skirt
const TOPS=[WINE,NAVY,RED,BLUE,WINE,YEL,GREEN,NAVY];
function gazebo(k,c,h){const P=[],a=W/2+.12,b=1.32,R=[[0,h+.86],[.4,h+.4],[1,h+.02],[1.004,h-.22]],V=(q,e,j)=>{const[r,y]=R[j],u=[[1,1],[1,-1],[-1,-1],[-1,1]][(q+e)%4];return[u[0]*a*r,y,u[1]*b*r]};
  for(let q=0;q<4;q++)for(let j=0;j<3;j++){const A=V(q,0,j),B=V(q,1,j),D=V(q,0,j+1),E=V(q,1,j+1);if(j)P.push(A,D,B,B,D,E,A,B,D,B,E,D);else P.push(A,D,E,A,E,D)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length*2),2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let e=0;e<3;e++){const t=p[i+3+e];p[i+3+e]=p[i+6+e];p[i+6+e]=t}g.computeVertexNormals()}k.add(AT,tint(g,c));const q=g.clone(),p=q.attributes.position.array,m=q.attributes.normal.array;for(let i=0;i<p.length;i+=9)for(let e=0;e<3;e++){const t=p[i+3+e];p[i+3+e]=p[i+6+e];p[i+6+e]=t}for(let i=0;i<m.length;i++)m[i]*=-1;k.add(AT,q)}
// the same kind of stall with few pieces, for the long rows
export function lite(k,i,r){mats();const n=i*7%5,c=TOPS[(i>>1)*3%TOPS.length],h=2.2+r()*.2,w=W/2;gazebo(k,c,h);for(const x of[-w,w])for(const z of[-1.05,1.05])bx(k,GREY,x,0,z,.045,h,.045);
  if(n<4){face(k,['shirts','cases','caps','toys'][n],0,.95,-1,W-.1,1.2);face(k,['shirts','cases','caps','toys'][n],0,.95,-1.03,W-.1,1.2,Math.PI)}else bx(k,CREAM,0,.9,-1,W-.1,.9,.03);
  const t=[BLUE,WINE,GREEN,NAVY,ORG][r()*5|0];bx(k,t,0,.06,.45,W-.12,.7,1.1);bx(k,WHITE,0,.76,.45,W-.04,.03,1.16);
  if(n==0){bx(k,GREY,0,1.78,.95,W-.1,.03,.03);for(let j=0;j<9;j++)card(k,BRIGHT[r()*12|0],TEE,-1.15+j*.29,1.06,.95,.9+r()*.4);for(let j=0;j<10;j++)bx(k,BRIGHT[r()*12|0],-1.1+j%5*.55,.79+(j>4?.06:0),.3+r()*.3,.4,.06,.5,r()*.2)}
  else if(n==4){for(let j=0;j<4;j++){const x=-1.05+j*.7;cy(k,j%2?GREY:PALE,x,.79,.35,.22,.26,.22,9);cy(k,[RED,LEMON,LIME,ORG][j],x,1.05,.35,.2,.02,.2,9);cy(k,WHITE,x,.79,.82,.12,.05,.15,8)}bx(k,PALE,0,1.0,1.0,W-.3,.34,.015)}
  else{face(k,n==1?'cases':n==2?'caps':'toys',0,.93,.5,W-.2,1.05,0,-1.25);for(let j=0;j<8;j++)bx(k,BRIGHT[r()*12|0],-1.15+j*.33,.79,.05+r()*.1,.24,.16+r()*.22,.2,r()*.3)}
  if(r()<.5)for(let j=0;j<3;j++)k.add(AT,pic(new T.BoxGeometry(.5,.34,.4),j%2?'crate':'box'),-.9+j*.6,.18,-.7,r()*.3);if(r()<.6)stool(k,[RED,BLUE,GREEN][i%3],.6*(r()-.5),0,-.4);
  if(r()<.25)drape(k,c,(r()<.5?-1:1)*(w+.03),.1,0,2.2,h-.2,8,Math.PI/2,.04);k.box(mat.lamp(0xfff1d2),0,h-.12,.4,1.2,.05,.06);k.add(mat.lamp(0xfff1d2),new T.OctahedronGeometry(.075,0),i%2?.95:-.95,h-.22,.9)}
export function trestle(k){mats();for(const s of[-1,1])for(const a of[-1,1])bx(k,GREY,s*.82,0,a*.13,.05,1.02,.04,0,-a*.24);for(const y of[.52,.84])for(let j=0;j<5;j++)bx(k,j%2?WHITE:RED,-.8+j*.4,y,0,.4,.17,.04);k.box(mat.lamp(0xff9a3a),0,1.02,0,.1,.09,.1)}
// a car left at the kerb for the day, about 250 triangles; z along the car
const PROF=[[[-1.85,.3],[-1.85,.82],[-1.72,.98],[-1.42,1.46],[-1.1,1.52],[.25,1.5],[.95,.98],[1.7,.84],[1.85,.62],[1.85,.3]],[[-2.2,.3],[-2.2,.9],[-2.05,.98],[-1.5,1.02],[-.95,1.42],[.2,1.45],[.95,.96],[1.95,.82],[2.2,.6],[2.2,.3]],[[-2.15,.3],[-2.15,1.75],[-2,1.88],[.95,1.86],[1.55,1.1],[2.05,.92],[2.15,.6],[2.15,.3]]],PAINT=[WHITE,WHITE,GREY,BLACK,28,WINE,PALE,BLUE];
let CR;export function parked(k,t,col){mats();CR??=new T.MeshStandardNodeMaterial({map:AT.map0,roughness:.32,metalness:.15});const v=t<2?0:t<4?1:2,P=PROF[v],c=PAINT[col],w=1.6,n=P.length;
  for(const s of[-1,1])k.add(CR,tint(new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(-s*p[0],p[1])))),c),s*w/2,0,0,s*Math.PI/2);
  const quad=(a,b,d,e,x,o,col)=>{const l=Math.hypot(d-a,e-b),y=(d-a)/l*o,z=-(e-b)/l*o,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-x,b+y,a+z,x,e+y,d+z,x,b+y,a+z,-x,b+y,a+z,-x,e+y,d+z,x,e+y,d+z],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.computeVertexNormals();k.add(CR,tint(g,col))};
  for(let i=0;i+1<n;i++){const[a,b]=P[i],[d,e]=P[i+1],m=(u,v,t)=>u+(v-u)*t;quad(a,b,d,e,w/2,0,c);if(b>.9&&e>.9&&Math.abs(e-b)>.3)quad(m(a,d,.08),m(b,e,.08),m(a,d,.92),m(b,e,.92),w/2-.11,.012,BLACK)}
  for(const s of[-1,1])k.at(s*(w/2+.006),0,0,s*Math.PI/2,q=>{const y=v==2?1.12:1.0,H=v==2?.55:.36,W=v==2?[[.62,.7],[-.35,1],[-1.45,1]]:v?[[.02,.62],[-.62,.6]]:[[.03,.66],[-.72,.74]];for(const[z,l]of W)q.add(CR,tint(new T.PlaneGeometry(l,H),BLACK),-s*z,y+H/2,0);
    for(const z of[P[0][0]+.75,-P[0][0]-.8]){q.add(CR,tint(new T.CylinderGeometry(.31,.31,.2,12),BLACK),-s*z,.31,-.08,0,Math.PI/2);q.add(CR,tint(new T.CircleGeometry(.19,8),GREY),-s*z,.31,.03)}});
  for(const s of[-1,1]){bx(k,PALE,s*.62,.62,-P[0][0]-.05,.3,.14,.08);bx(k,RED,s*.68,.72,P[0][0]+.02,.2,.2,.06);bx(k,c,s*.9,.95,.62,.16,.12,.08)}bx(k,BLACK,0,.44,P[0][0],.5,.11,.03);bx(k,BLACK,0,.4,-P[0][0],.5,.11,.03);bx(k,BLACK,0,.18,0,w-.1,.14,-P[0][0]*2-.3)}
// two stalls seen from far
export const canopy=(k,i,turned=0)=>k.at(0,0,0,turned?Math.PI/2:0,q=>{mats();const c=TOPS[i%8];bx(q,c,0,2.1,0,DEEP+.3,.25,PITCH*2-.1);q.add(AT,tint(new T.ConeGeometry(1.7,.8,4,1,true),c),0,2.72,0,Math.PI/4);bx(q,BLUE,0,0,0,DEEP-.7,.8,PITCH*2-.3)});
function stall(k,i,r){const g=ORDER[i%ORDER.length],st=mat.steel(),h=2.25+r()*.2,lw=W/2;
  for(const x of[-lw,lw]){bx(k,GREY,x,0,1.02,.05,h,.05);bx(k,GREY,x,0,-1.02,.05,h-.1,.05)}
  bx(k,GREY,0,h-.04,1.02,W,.04,.04);bx(k,GREY,0,h-.14,-1.02,W,.04,.04);
  gazebo(k,TOPS[(i>>1)*5%TOPS.length],h);if(r()<.3)drape(k,TOPS[(i>>1)*5%TOPS.length],(r()<.5?-1:1)*(W/2+.03),.1,0,2.2,h-.2,10,Math.PI/2,.04);
  face(k,'s'+(r()<.22?9:g),0,h-.32,1.31,1.25,.34);face(k,'s'+g,0,h-.32,1.27,1.25,.34,Math.PI);
  // back cloth in folds, and what traders leave behind the stall
  const bc=[BLUE,STONE,WINE,GREY,NAVY,24,CREAM][r()*7|0];drape(k,bc,0,.12,-1.06,W,h-.3,16,Math.PI,.035);drape(k,bc,0,.12,-1.03,W,h-.3,6,0,.01);bx(k,GREY,0,h-.2,-1.06,W+.1,.03,.03);
  k.at(0,0,-1.36,Math.PI,q=>{const a=r()*3|0;if(a<2)for(let j=0;j<1+a+(r()*2|0);j++)q.add(AT,pic(new T.BoxGeometry(.52,.36,.4),'box'),-.8+r()*.06,.19+j*.36,0,r()*.2-.1);if(a>0)for(let j=0;j<2+(r()*2|0);j++)bx(q,[RED,BLUE,GREEN][i%3],.1,j*.24,0,.56,.22,.38,r()*.08);if(r()<.6)stool(q,[RED,BLUE,GREEN][r()*3|0],.95,0,.02);if(g>5){cy(q,GREY,.6,0,.02,.15,.5,.15,12);cy(q,GREY,.6,.5,.02,.15,.07,.07,12);cy(q,BLACK,.6,.57,.02,.04,.06,.04,6)}if(r()<.35){cy(q,GREEN,-.25,0,.05,.17,.55,.21,12);cy(q,BLACK,-.25,.55,.05,.22,.03,.22,12)}});
  if(r()<.4)fan(k,(r()<.5?-1:1)*1.1,h-.5,.95);if(r()<.6)for(let j=0;j<4;j++)card(k,[RED,WHITE,PINK][j%3],[[-.09,0],[.09,0],[.1,.2],[.03,.33],[-.03,.33],[-.1,.2]],lw-.08-j*.035,h-.62-j*.01,1.06,.25+j*.1);
  bx(k,WHITE,-lw+.06,1.2,-.98,.1,.16,.05);
  for(const[m,o]of goods(g,r()*2|0))k.add(m,o);k.box(mat.lamp(0xfff1d2),0,h-.16,.45,1.2,.05,.06);if(i%2)k.add(mat.lamp(0xffc26a),new T.IcosahedronGeometry(.07,0),-.9,h-.3,.8);k.box(st,0,h-.11,.45,1.25,.03,.09);for(const x of[-.5,.5])k.box(st,x,h-.1,.45,.012,.35,.012);
  if(i%2)stool(k,[RED,BLUE,GREEN][i%3],(r()-.5)*1.2,0,-.3)}
// fabric roof: one vault for each bay, open strips between so air and light come in
const RISE=t=>4.35+1.55*Math.sin(t*Math.PI)**.8;
function vault(k,z,len,seg){const g=new T.PlaneGeometry(1,len,seg,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const t=a.getX(i)+.5,q=a.getY(i)/len*2;a.setXYZ(i,CX+(t-.5)*POST*2.16,RISE(t)-.14*(1-q*q)+.06,-a.getY(i)+z)}g.computeVertexNormals();k.add(ME,g)}
function hoop(k,m,z){const P=[];for(let i=0;i<=8;i++){const t=i/8;P.push(new T.Vector3(CX+(t-.5)*POST*2,RISE(t),0))}const c=new T.CatmullRomCurve3(P);k.add(m,new T.TubeGeometry(c,9,.07,5),0,0,z);k.box(m,CX,4.45,z,POST*2,.07,.07);for(const x of[-2.5,0,2.5])k.box(m,CX+x,4.45,z,.05,RISE(.5+x/POST/2)-4.45,.05);
  for(const s of[-1,1]){k.cyl(m,CX+s*POST,0,z,.085,4.4,.085,8);k.box(m,CX+s*POST,0,z,.34,.04,.34);k.box(mat.stone(),CX+s*POST,-.25,z,.5,.26,.5);for(const a of[-1,1])for(const b of[-1,1])k.box(mat.steel(),CX+s*POST+a*.12,.04,z+b*.12,.032,.04,.032);k.cyl(m,CX+s*POST,.9,z,.1,.05,.1,8);k.box(paint(0xe2a62c,.3),CX+s*POST,.95,z,.18,.32,.18);k.cyl(mat.flat(0xc9cbc6,.6),CX+s*(POST+.13),.15,z,.045,4.2,.045,7);k.add(m,new T.BoxGeometry(.05,1.2,.05),CX+s*(POST-.4),4,z,0,0,-s*.8)}}
const BAYS=[];for(const[z,n]of ROWS){const a=z+PITCH/2-(n==8?6.4:0),b=z-n*PITCH+PITCH/2,c=Math.round((a-b)/6.2);for(let i=0;i<c;i++)BAYS.push([a+(b-a)*(i+.5)/c,(a-b)/c,i==c-1])}
export function build(){mats();const k=new Kit(),NK=new Kit(),DK=new Kit(),wh=paint(0xe0e2de),L=mat.lamp(0xffc26a);let i=0;
  for(const[z0,n]of ROWS)for(let j=0;j<n;j++)for(const s of[-1,1]){const z=z0-j*PITCH,r=rnd(911+i*7919);NK.at(CX+s*RX,rise(z)+.04,z,-s*Math.PI/2,q=>(i%9==5?covered:j%2?lite:stall)(q,i+(s>0?3:0),r));i++}
  for(const z of BZ)for(const x of BAR)NK.at(CX+x,rise(z)+.03,z,0,trestle);
  for(const[z,s,t,c]of CARS)DK.at(CX+s*3.45,rise(z)+.03,z,c%3?Math.PI:0,q=>parked(q,t,c));
  for(const[z,len,last]of BAYS)k.at(0,rise(z),0,0,q=>{vault(q,z,len-.5,12);hoop(q,wh,z+len/2-.2);if(last)hoop(q,wh,z-len/2+.2);for(const s of[-1,1]){q.box(wh,CX+s*POST,4.3,z,.07,.1,len);q.box(mat.flat(0xc9cbc6,.6),CX+s*(POST+.36),4.1,z,.16,.03,len).box(mat.flat(0xc9cbc6,.6),CX+s*(POST+.43),4.1,z,.02,.14,len).box(mat.flat(0xc9cbc6,.6),CX+s*(POST+.28),4.1,z,.02,.14,len);q.wire([CX+s*2.6,RISE(.5+s*.25)-.1,z-len/2+.1],[CX+s*2.6,RISE(.5+s*.25)-.1,z+len/2-.1],.12);for(const e of[-1,1])q.add(mat.steel(),new T.BoxGeometry(.018,.018,Math.hypot(len-.6,2.6)),CX+s*(POST-3),5,z,e*Math.atan2(2.6,len-.6))}for(const x of[-2.5,2.5])q.box(wh,CX+x,RISE(.5+x/POST/2)-.12,z,.06,.08,len);q.box(mat.lamp(0xfff1d2),CX,4.36,z+len/2-.2,1.5,.06,.1)});
for(const[z0,n]of ROWS){const L=n*PITCH,c=z0-L/2+PITCH/2,g=new T.PlaneGeometry(10.5,L,1,n),a=g.attributes.position;for(let q=0;q<a.count;q++){const y=a.getY(q);a.setXYZ(q,a.getX(q)+CX,rise(c-y)+.05,c-y)}NK.add(PO,g)}
  // bulbs hanging in zigzag over the walkway
  for(const[z0,n]of ROWS)for(let j=0;j<n;j++){const z=z0-j*PITCH,f=j%2?1:-1;NK.at(CX,rise(z),z,0,q=>{for(let b=0;b<6;b++){const t=b/5,y=3.25-.32*Math.sin(t*Math.PI);q.add(L,new T.SphereGeometry(.06,5,3),f*(t-.5)*3.8,y,(.5-t)*PITCH);if(b<5){const u=(b+.5)/5;q.add(mat.flat(0x222222),new T.BoxGeometry(.96,.012,.012),f*(u-.5)*3.8,3.305-.32*Math.sin(u*Math.PI),(.5-u)*PITCH,f*Math.atan2(PITCH/3.8,1),0,f*Math.atan(.32*(Math.sin(t*Math.PI)-Math.sin((t+.2)*Math.PI))/.98))}}})}
  const g=k.done();g.add(when(NK.done(),...NIGHT),wheels(when(DK.done(),...DAY)));return g}
export function far(){mats();const k=new Kit(),NK=new Kit(),wh=paint(0xe0e2de);
  ROWS.forEach(([z,m],a)=>{const L=m*PITCH,c=z-L/2+PITCH/2;for(let j=0;j<m;j+=2)for(const s of[-1,1]){const y=z-(j+.5)*PITCH;NK.at(CX+s*RX,rise(y),y,0,q=>canopy(q,j+(s>0?3:0)))}
    k.at(0,rise(c),0,0,q=>{const l=a?L:L-6.4,v=a?c:c-3.2;vault(q,v,l,5);if(a<2)for(const s of[-1,1])q.box(wh,CX+s*POST,0,v+l/2,.15,4.3,.15)})});const g=k.done(false);g.add(when(NK.done(false),...NIGHT));return g}
