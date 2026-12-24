// WEIL Hotel. Local axes: +z looks west to Jalan Sultan Idris Shah, +x is south, y up. A long slab tower on a seven-storey base; cars drive in under the south-west corner.
import {Kit,mat,night,T} from './kit.js';
import {color} from 'three/tsl';
export const info={id:'weil',name:'WEIL Hotel',cat:'hotel',x:1908.4,z:266.8,ry:-1.4015,hide:10,clear:58,label:60,
  solid:[[9.65,12,30.3,38],[-1.2,39.5,8.6,17],[-3.5,-27.7,41,40.6],[14.6,46.9,1.2,1.2],[23.9,46.9,1.2,1.2]],enter:[13.5,34]};
const P=8.2,PF=3.4,Q=P+PF*5,TF=3.3,R=Q+TF*8,S=Math.PI/2; // base ceiling, base storey, top of base, room storey, roof
const TW={x0:-3,x1:17,z0:-47,z1:47.4};
const C=()=>({white:mat.plaster(0xeceae4,.28),stone:mat.plaster(0xb9ac98,.3),brown:mat.flat(0x6b4a35,.6),dark:mat.flat(0x33373a,.5,.4),steel:mat.flat(0xa9adb0,.5,.5),glass:mat.flat(0x22313a,.08,.25),glassL:lit(0x22313a,1),sky:mat.flat(0x3a5766,.08,.25),skyL:lit(0x3a5766,1,.45),clothL:lit(0xcfc6b4,1,.8,0xffc07a,.95),lamp:mat.lamp(),green:mat.flat(0x35602c,.7),warm:lit(0xe9e2d2,1,.13,0xffb873,.85),pave:mat.stone(0xb5afa3),deck:mat.wood(0x8a6646),water:mat.flat(0x2f8fa6,.05,.05),cloth:mat.flat(0xd8d6cc,.6),black:mat.flat(0x2a2c2c,.8),carpet:mat.flat(0x7d3b34,.95)});
// glass or cloth lit from inside at night, whole panes at a time
const LT={};const lit=(hex,e,g=.6,warm=0xffb468,rough=.08)=>LT[hex+'|'+e+'|'+g+warm]??=(()=>{const m=new T.MeshStandardNodeMaterial({color:hex,roughness:rough,metalness:rough<.5?.25:0});m.emissiveNode=color(warm).mul(night).mul(e*g);return m})();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const SG={bg:'#2c2a28',fg:'#efe9dc',font:'600 62px Arial, sans-serif',frame:0x6b4a35};
let clearGlass;const rail=()=>clearGlass??=new T.MeshStandardMaterial({color:0xbfd8dc,roughness:.05,metalness:.1,transparent:true,opacity:.28,depthWrite:false});
// plain block letters, h tall, centred on x, facing +z
const L={W:[1.25,[[.2,.5,.16,1.03,.17],[.47,.42,.15,.86,-.2],[.78,.42,.15,.86,.2],[1.05,.5,.16,1.03,-.17]]],E:[.68,[[.09,.5,.18,1],[.38,.09,.6,.17],[.35,.5,.5,.16],[.38,.915,.6,.17]]],I:[.18,[[.09,.5,.18,1]]],L:[.62,[[.09,.5,.18,1],[.35,.09,.54,.17]]],H:[.78,[[.09,.5,.18,1],[.69,.5,.18,1],[.39,.5,.5,.16]]],O:[.86,[[.09,.5,.18,.84],[.77,.5,.18,.84],[.43,.085,.62,.17],[.43,.915,.62,.17]]],T:[.74,[[.37,.46,.18,.92],[.37,.915,.74,.17]]],' ':[.35,[]]};
function text(k,m,s,x,y,z,h,ry=0,down=false){const g=.24,w=[...s].reduce((a,c)=>a+L[c][0]+g,-g);k.at(x,y,z,ry,k=>{let u=-w*h/2;[...s].forEach((c,i)=>{const[cw,st]=L[c],ox=down?-cw*h/2:u,oy=down?-i*h*1.35:0;for(const[a,b,sw,sh,r]of st)k.add(m,new T.BoxGeometry(sw*h,sh*h,h*.12),ox+a*h,oy+b*h,0,0,0,r||0);u+=(cw+g)*h})})}
// hotel room face: white wall with deep openings, glass, a brown side panel and a sill; mirrored pairs of rooms
function rooms(k,c,x,z,ry,len,n){k.at(x,Q,z,ry,k=>{const b=len/n,o=[];for(let f=0;f<8;f++)for(let i=0;i<n;i++)o.push({x:-len/2+(i+.5)*b,y:f*TF+.55,w:b-.95,h:2.2});
  k.wall(c.white,0,0,0,len,TF*8,o,.55);
  for(const q of o){const s=Math.round((q.x+len/2)/b-.5)%2?1:-1;k.box(c.brown,q.x+s*(q.w/2-.42),q.y,-.3,.84,q.h,.3);const gw=q.w-.84,gx=q.x-s*.42,on=rnd()<.4,cl=on?c.clothL:c.cloth;k.box(on?c.glassL:c.glass,q.x,q.y-.1,-.52,q.w+.2,q.h+.2,.08);k.box(c.dark,gx+s*gw*.12,q.y,-.41,.06,q.h,.1).box(c.dark,gx,q.y,-.41,gw,.07,.1).box(c.dark,gx,q.y+q.h-.07,-.41,gw,.07,.1).box(c.dark,gx-s*(gw/2-.035),q.y,-.41,.07,q.h,.1).box(c.white,q.x,q.y-.05,.03,q.w+.12,.08,.2);const u=rnd();if(u>.22){const cw=u>.8?gw-.1:.3+u*.5;k.box(cl,gx-s*(gw/2-cw/2-.05),q.y+.07,-.452,cw,q.h-.14,.02)}if(u<.5)k.box(cl,gx+s*(gw/2-.2),q.y+.07,-.452,.36,q.h-.14,.02);for(let j=0;j<3;j++)k.box(c.dark,q.x+s*(q.w/2-.42),q.y+.18+j*.16,-.145,.6,.03,.03)}
  for(let f=0;f<=8;f++)k.box(c.white,0,f*TF-.14,.06,len,.28,.36);
  for(let i=0;i<=n;i+=2)k.box(c.white,Math.max(-len/2+.2,Math.min(len/2-.2,-len/2+i*b)),0,.1,.34,TF*8,.44)})}
// base storeys: long ribbon windows between stone bands
function ribbon(k,c,x,z,ry,len,step=3.6,f0=0){k.at(x,P,z,ry,k=>{for(let f=f0;f<5;f++){const w=Math.max(1,Math.round(len/4.8));for(let i=0;i<w;i++){if(rnd()<.3)k.box(c.cloth,-len/2+.15+(i+.5)*(len-.3)/w,f*PF+2,-.396,(len-.3)/w-.2,1,.012);k.box(rnd()<.35?c.glassL:c.glass,-len/2+.15+(i+.5)*(len-.3)/w,f*PF,-.45,(len-.3)/w,PF,.1)}k.box(c.stone,0,f*PF,-.2,len,1.25,.5);k.box(c.white,0,f*PF+1.25,-.05,len,.1,.5).box(c.white,0,f*PF+2.95,.18,len,.06,.75).box(c.dark,0,f*PF+2.45,-.38,len-.3,.06,.08);const j=Math.round(len/1.2);for(let i=1;i<j;i++){k.box(c.dark,-len/2+i*len/j,f*PF+1.35,-.38,.06,2,.1);if(i%2)k.box(c.black,-len/2+i*len/j,f*PF,.045,.025,1.24,.014)}k.box(c.black,0,f*PF+.62,.045,len-.1,.022,.014)}k.box(c.stone,0,5*PF-.5,-.2,len,1.6,.5);k.box(c.white,0,5*PF+1.1,-.12,len,.16,.7);const n=Math.max(1,Math.round(len/step));for(let i=0;i<=n;i++)k.box(c.stone,Math.max(-len/2+.25,Math.min(len/2-.25,-len/2+i*len/n)),f0*PF,-.15,i%3?.18:.5,(5-f0)*PF,.42)})}
// car park storeys: open bays with metal slats
function park(k,c,x,z,ry,len){k.at(x,0,z,ry,k=>{k.box(c.dark,0,0,-6,len-1,Q,.1);const Y=[0,4.6,P,...[1,2,3,4].map(f=>P+f*PF)];Y.forEach((y,f)=>{k.box(c.stone,0,y-.3,-3.2,len-1,.3,5.6);const top=(Y[f+1]||Q)-.42;for(let i=0;i<len/6.8-1;i++){k.box(c.lamp,-len/2+(i+1)*6.8,top,-3,1.3,.06,.14);for(let j=0;j<2;j++)if(rnd()<.6){const m=[c.white,c.steel,c.black,c.carpet][rnd()*4|0],x=-len/2+2+i*6.8+j*2.6;k.box(m,x,y+.35,-3.3,1.75,.65,4.2).box(c.glass,x,y+1,-3.5,1.5,.5,2.2).box(m,x,y+1.48,-3.5,1.42,.06,1.9)}}});const n=Math.round(len/6.8);for(let i=0;i<=n;i++)k.box(c.stone,Math.max(-len/2+.35,Math.min(len/2-.35,-len/2+i*len/n)),0,-.3,.7,Q,.7);
  k.box(c.stone,0,0,-.25,len,1.2,.4);for(const y of[4.6,P,...[1,2,3,4].map(f=>P+f*PF)]){k.box(c.white,0,y-.35,-.15,len,1.15,.36);for(let j=0;j<3;j++)k.add(c.steel,new T.BoxGeometry(len-.5,.03,.2),0,y+1.25+j*.3,-.25,0,.6)}for(let i=0;i<4;i++)k.cyl(c.steel,-len/2+.75+i*(len-1.5)/3,0,.12,.06,Q,.06,8);k.box(c.steel,0,.15,.02,len-3,.12,.06);k.box(c.stone,0,Q-.6,-.2,len,1.7,.5);k.box(c.white,0,Q+1.1,-.12,len,.16,.7)})}
function lobby(k,c,x,z,ry,len,h=P-.6,solid=0,see=0){k.at(x,0,z,ry,k=>{if(see)k.box(rail(),0,.35,-.4,len,h-.35,.03);else for(let i=0,n=Math.max(1,Math.round(len/2.6));i<n;i++)k.box(i%5<3?c.skyL:c.sky,-len/2+(i+.5)*len/n,.35,-.4,len/n,h-.35,.1);k.box(c.stone,0,0,-.2,len,see?.12:.4,.5);const n=Math.max(1,Math.round(len/2.6));for(let i=0;i<=n;i++)k.box(c.dark,-len/2+i*len/n,.3,-.28,.1,h-.3,.22);if(solid)for(let i=0;i<n;i++){const X=-len/2+(i+.5)*len/n,b=len/n;if(i%solid==1){k.box(c.stone,X,.3,-.15,b,h-.3,.42);for(let j=1;j<6;j++)k.box(c.black,X,j*1.2,.055,b-.04,.025,.014);k.box(c.dark,X,2.5,.13,.16,.5,.14).box(c.lamp,X,2.46,.13,.12,.04,.1).box(c.lamp,X,3,.13,.12,.04,.1)}else{k.box(c.dark,X+b*.22,.3,-.3,.05,2.6,.1);if(i%3==0)k.box(c.cloth,X,3,-.345,b-.1,2.4,.02)}}for(const y of[2.9,5.4])k.box(c.dark,0,y,-.28,len,.1,.2);k.box(c.stone,0,h,-.2,len,P-h,.5)})}
export function build(){seed=7;const k=new Kit(),c=C(),fl=(m,x0,x1,z0,z1,y,h)=>k.box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0);
  // --- base: street wing, with the drive cut through its south-west corner
  fl(c.warm,-5.3,24.6,31.2,47.8,P-.5,.5);for(let i=0;i<4;i++)for(let j=0;j<3;j++)k.box(c.lamp,6.5+i*5.2,P-.56,34.5+j*5,1.5,.08,.35); // lit ceiling over the drive
  ribbon(k,c,24.8,20.65,S,54.5);ribbon(k,c,-5.5,20.25,-S,55.3);ribbon(k,c,20.95,47.9,0,7.7,3.8);ribbon(k,c,-4.25,47.9,0,2.5,2.5);ribbon(k,c,20.95,-6.6,Math.PI,7.7,3.8);
  fl(c.pave,17,24.4,-6.2,47.5,Q-.3,.35);fl(c.pave,-5.2,-3,-7,47.5,Q-.3,.35);
  lobby(k,c,24.8,5.2,S,23.6,P-.6,3);lobby(k,c,24.8,24,S,14,P-.6,0,1);lobby(k,c,-5.5,11.8,-S,38.4,P-.6,2);lobby(k,c,-5.5,39.45,-S,16.9,P-.6,0,1);lobby(k,c,20.95,-6.6,Math.PI,7.7,P-.6,2);lobby(k,c,6.85,31.2,0,6.9,P-.6,0,1);lobby(k,c,20.75,31.2,0,8.1,P-.6,0,1);k.box(rail(),13.5,4.45,30.8,6.4,P-5.05,.03).box(c.stone,13.5,P-.6,31,6.4,.6,.5).box(c.dark,13.5,5.4,30.92,6.4,.1,.2).box(c.dark,13.5,4.45,30.92,.1,P-5.05,.2);lobby(k,c,3.2,39.5,S,16.8,P-.6,0,1);lobby(k,c,-1.15,47.9,0,8.7,P-.6,0,1);
  // inside the tall lobby and the street cafe, seen through the glass
  fl(c.pave,3.2,24.3,17,31,0,.14);fl(c.pave,-5,3.1,31,47.5,0,.14);fl(c.warm,3.2,24.3,17,31,P-.7,.2);fl(c.warm,-5,3.1,31,47.5,P-.7,.2);k.box(c.warm,13.7,0,17,21.4,P-.6,.3).box(c.warm,3.3,0,24,.3,P-.6,14).box(c.warm,-1.1,0,31.1,8.2,P-.6,.2);for(let i=0;i<4;i++)k.box(c.brown,3.5,1.2,19+i*3.2,.08,3.6,1.9).box(c.cloth,3.56,1.35,19+i*3.2,.05,3.3,1.6);
  k.box(c.brown,13.7,.14,17.4,11,6.2,.4);for(let i=0;i<13;i++)k.box(c.lamp,8.7+i*.84,.6,17.63,.05,5.2,.04);k.box(c.brown,13.7,.14,20.4,7.4,1.05,.8).box(c.white,13.7,1.19,20.4,7.7,.08,1).box(c.lamp,13.7,.3,20.83,7,.05,.04);k.box(c.carpet,13.7,.14,26,9,.03,5);
  for(const[x,z,ry]of[[9.8,25,S],[17.6,25,-S],[9.8,27.4,S],[17.6,27.4,-S],[21.5,24,-S],[6,24,S]])k.at(x,.14,z,ry,q=>q.box(c.cloth,0,.25,0,1.9,.25,.8).box(c.cloth,0,.45,-.36,1.9,.45,.16).box(c.cloth,-.92,.3,0,.14,.4,.8).box(c.cloth,.92,.3,0,.14,.4,.8).box(c.black,0,0,0,1.7,.25,.6));for(const x of[12.6,14.9])k.cyl(c.brown,x,.17,26.2,.5,.42,.5,14);
  for(let i=0;i<9;i++)k.cyl(c.lamp,10.5+(i%3)*3.2,4.6+(i*7%4)*.45,22.5+(i/3|0)*2.8,.16,.7,.16,10).cyl(c.black,10.5+(i%3)*3.2,5.3+(i*7%4)*.45,22.5+(i/3|0)*2.8,.012,2.2,.012,4);
  for(let i=0;i<4;i++)for(const x of[-3.1,.9]){const z=34+i*3.6;k.cyl(c.dark,x,.14,z,.05,.72,.05,6).cyl(c.brown,x,.86,z,.45,.05,.45,14).cyl(c.lamp,x,3,z,.2,.25,.08,10).cyl(c.black,x,3.2,z,.01,4.3,.01,4);for(const d of[-1,1])k.box(c.cloth,x,.55,z+d*.8,.46,.07,.46).box(c.brown,x,.62,z+d*1.02,.46,.5,.05).box(c.dark,x,.14,z+d*.8,.36,.41,.36)}k.box(c.brown,-1.1,.14,32.4,6,1.1,.7).box(c.stone,-1.1,1.24,32.4,6.2,.06,.85);
  for(const x of[14.6,23.9])k.box(c.stone,x,0,46.9,1.15,P,1.15).box(c.dark,x,0,46.9,1.25,.35,1.25);
  // way in: doors, canopy, warm light, steps
  fl(c.pave,3.4,24.6,31,33.4,0,.15);k.box(c.brown,10.5,.15,31.35,.5,4.3,.7).box(c.brown,16.5,.15,31.35,.5,4.3,.7).box(c.brown,13.5,3.5,31.35,6.4,.95,.7).box(c.lamp,13.5,3.6,31.62,5.2,.3,.1);for(const x of[11.5,12.2,14.8,15.5])k.box(rail(),x,.2,31.4,1.35,3.2,.03);for(const x of[10.8,12.85,14.15,16.2])k.box(c.steel,x,.15,31.45,.06,3.3,.06);k.box(c.black,13.5,.15,32.5,5,.02,1.6);k.box(c.white,13.5,4.45,32.3,8.4,.28,2.4);
  text(k,c.lamp,'WEIL',13.5,4.85,32.9,.9);for(const x of[7.6,19.4])k.box(c.stone,x,.15,32.6,1.1,.7,1.1).add(c.green,new T.IcosahedronGeometry(.75,1),x,1.45,32.6);
  // brow band over the drive mouth on both open sides
  k.box(c.white,14,P-.75,48.15,21.6,.95,.7);k.box(c.white,25.05,P-.75,39.6,.7,.95,17.2);text(k,c.lamp,'WEIL HOTEL',19.5,P-.55,48.56,.55);
  // --- base: rear car park block touching the mall
  park(k,c,17,-27.5,S,40.9);park(k,c,-24,-27.7,-S,40.5);park(k,c,-3.5,-48,Math.PI,41);park(k,c,-14.8,-7.5,0,18.4);
  fl(c.pave,-23.8,16.8,-47.8,-7.6,Q-.3,.35);
  for(let i=0;i<5;i++)k.box(c.stone,-19,Q,-43+i*7.4,.5,2.6,.5).box(c.stone,-8,Q,-43+i*7.4,.5,2.6,.5);k.box(c.white,-13.5,Q+2.6,-28.2,12.6,.3,32);
  // covered walk into the mall corner
  k.box(c.white,-14.6,3.7,-5.2,18.2,.25,3.2);for(let i=0;i<5;i++)k.cyl(c.steel,-22.6+i*4.1,0,-3.9,.1,3.7,.1,8);
  // --- tower
  const tl=TW.z1-TW.z0,tz=(TW.z0+TW.z1)/2,tx=(TW.x0+TW.x1)/2,tw=TW.x1-TW.x0;
  rooms(k,c,TW.x1,tz-1,S,tl-2,24);rooms(k,c,TW.x0,tz-1,-S,tl-2,24);rooms(k,c,tx,TW.z0,Math.PI,tw,4);
  fl(c.pave,TW.x0+.3,TW.x1-.3,TW.z0+.3,TW.z1-.5,R-.35,.35);
  // street end: tall glass sheet from the base to the roof inside a white frame
  k.at(tx,0,TW.z1,0,k=>{const H=R+2.6,y=P;k.box(c.dark,0,y,-.4,tw-3,H-y-1.8,.4);for(let f=0;f<14;f++)for(let i=0;i<10;i++){const Y=f<5?P+f*PF:Q+(f-5)*TF,t=Math.min(H-1.85,f<4?Y+PF:f<13?Y+(f==4?PF:TF):H);if(t>Y)k.box(rnd()<.36?c.skyL:c.sky,-tw/2+1.5+(i+.5)*(tw-3)/10,Y,-.12,(tw-3)/10,t-Y,.05)}for(const s of[-1,1])k.box(c.white,s*(tw/2-.75),y,.1,1.5,H-y,2.6);k.box(c.white,0,H-1.9,.1,tw,1.9,2.6);
    for(let i=1;i<10;i++)k.box(c.steel,-tw/2+1.5+i*(tw-3)/10,y,-.02,.09,H-y-1.9,.22);
    for(let f=0;f<14;f++){const Y=f<5?P+f*PF:Q+(f-5)*TF;if(Y<H-3)k.box(c.dark,0,Y,-.06,tw-3,.55,.14)}
    k.box(c.brown,-tw/2+4.1,y+.4,.35,2.7,H-y-2.3,1.1);text(k,c.lamp,'WEIL',-tw/2+4.1,R-3,1,1.9,0,true);text(k,c.dark,'WEIL HOTEL',1.6,H-1.55,1.46,1.2)});
  text(k,c.dark,'WEIL HOTEL',TW.x1+.45,R+.25,30,1.7,S);
  // --- roof: parapet, pool on the north edge looking at the hills, bar, plant rooms
  k.box(c.white,TW.x1-.1,R,tz-1,.4,2.2,tl-2);k.box(c.white,TW.x0+.1,R,-15.8,.4,1.4,61);k.box(c.white,tx,R,TW.z0+.1,tw,1.4,.4);
  k.box(rail(),TW.x0+.05,R,40.9,.06,1.3,10.8);k.box(c.steel,TW.x0+.05,R+1.3,40.9,.09,.07,10.8);
  fl(c.deck,-2.6,16.4,2,46,R,.3);fl(c.white,-2.95,2.6,15,35.4,R,1.05);fl(c.water,-2.9,2.2,15.4,35,R+1.02,.08);fl(c.deck,2.6,5.4,15,35.4,R,.62);
  for(let i=0;i<6;i++)k.box(c.white,4.3,R+.95,17+i*3.2,1.9,.12,.65).add(c.white,new T.BoxGeometry(.8,.1,.65),5.3,R+1.25,17+i*3.2,0,0,.7);
  k.box(c.glass,10,R+.3,7,11,3.1,8).box(c.white,9,R+3.4,8.8,15.4,.35,13.6).box(c.brown,9,R+3.75,8.8,14.6,.15,12.8);for(const x of[2.2,9,15.8])k.cyl(c.steel,x,R+.3,15,.1,3.1,.1,8);k.box(c.lamp,9,R+3.3,13.4,11,.08,.25);
  for(let i=0;i<4;i++){const x=9+(i%2)*4.4,z=22+i*4.6;k.cyl(c.steel,x,R+.3,z,.05,2.5,.05,6);k.add(c.white,new T.ConeGeometry(1.7,.6,8),x,R+2.9,z);k.cyl(c.brown,x,R+.3,z,.5,.75,.5,10)}
  for(let i=0;i<5;i++)k.box(c.green,15.7,R+.3,19+i*5,.8,1.1,3.6);
  const box=(z,d,h,w=13)=>{k.box(c.white,tx,R,z,w,h,d);k.box(c.stone,tx,R+h,z,w+.5,.25,d+.5)};box(-4,9,5.4);box(-27,24,3.8,14);for(let j=0;j<7;j++)k.box(c.dark,tx,R+.6+j*.4,-27,14.2,.14,20);
  for(let i=0;i<4;i++)k.cyl(c.steel,tx-3+(i%2)*6,R+4,-33+(i>>1)*10,1.6,1.5,1.6,14).cyl(c.dark,tx-3+(i%2)*6,R+5.5,-33+(i>>1)*10,1.3,.08,1.3,14);k.cyl(c.steel,tx+4,R+5.6,-4,.09,6,.04,6);
  // terrace planting on the base roof
  for(let i=0;i<9;i++)k.box(c.stone,22.6,Q,-2+i*5.6,1.5,.7,3.6).box(c.green,22.6,Q+.7,-2+i*5.6,1.3,.8,3.4);
  // --- forecourt: kerbs, hedges, flagpoles, name stone (the drive itself is left open)
  fl(c.pave,-5.5,4.4,48.2,55,0,.15);fl(c.pave,13.8,24.8,42.6,55,0,.15);
  for(const[x,z,w,d]of[[-1,53.6,8,1.4],[19.3,53.6,9.6,1.4]])k.box(c.stone,x,.15,z,w,.5,d).box(c.green,x,.65,z,w-.3,.6,d-.3);
  k.box(c.brown,19.3,.65,54.5,5.6,1.7,.35);text(k,c.lamp,'WEIL HOTEL',19.3,1.2,54.73,.6);
  for(let i=0;i<3;i++){k.cyl(c.steel,-3.6+i*2.4,.15,51.4,.07,9,.045,8);k.add(c.steel,new T.SphereGeometry(.11,8,6),-3.6+i*2.4,9.2,51.4)}
  for(let i=0;i<5;i++)k.cyl(c.dark,14.4+i*2.4,.15,43,.09,.85,.09,8);
  // curtains drawn here and there behind the tall street glass
  for(let f=0;f<13;f++)for(let i=0;i<10;i++)if(rnd()<.3){const Y=f<5?P+f*PF:Q+(f-5)*TF;k.box(c.cloth,TW.x0+3+(i+.5)*1.7-1.5,Y+.6,TW.z1-.095,1.55,rnd()<.5?2.6:1.3,.012)}
  // roof small parts: railings, bulbs over the bar deck, vents, pipes, window-cleaning arms, masts
  k.rail(c.steel,2.75,R+1.05,25.2,20.4,.9,S,.3);for(const[a,b]of[[17,38],[38,17],[27,27]])k.wire([2.8,R+3.2,a],[16.6,R+3.2,b],.5,14,0x2a2c2c);for(const x of[2.8,16.6])for(const z of[17,27,38])k.cyl(c.steel,x,R,z,.05,3.3,.05,6);
  for(const z of[38.6,43])k.at(9,R+.3,z,0,q=>{for(const s of[-1,1])q.box(c.cloth,s*3.2,.2,0,2.2,.28,.85).box(c.cloth,s*3.2,.4,-.38,2.2,.45,.14).box(c.brown,s*3.2,0,0,2,.2,.7);q.cyl(c.brown,0,0,0,.55,.42,.55,14).cyl(c.lamp,0,.42,0,.1,.22,.1,8)});for(const z of[37.5,40.8,44.6])k.pot(3.6,R+.3,z,1.8,0x3a3836).pot(14.6,R+.3,z,1.8,0x3a3836);
  for(let i=0;i<8;i++){const z=-43+i*11;for(const s of[-1,1]){const x=s>0?16:-2;if(s<0&&z>13)continue;k.box(c.steel,x,R,z,.35,1.9,.35).add(c.steel,new T.BoxGeometry(3,.14,.14),x+s*.9,R+2.6,z,0,0,s*.45)}}
  for(let i=0;i<6;i++){k.cyl(c.steel,-1.4+i*.6,R,-10,.12,1.2,.12,8).cyl(c.steel,-1.4+i*.6,R+1.2,-10,.24,.2,.08,8)}for(let i=0;i<4;i++)k.aircon(2+i*3.2,R+.2,-15,0).box(c.stone,2+i*3.2,R,-14.8,1,.15,.7);
  for(let i=0;i<3;i++)k.cyl(c.steel,3+i*2,R+5.6,-1,.035,2.5+i,.02,5);k.box(c.lamp,tx+4,R+11.5,-4,.12,.16,.12);
  // rear block: loading bay, plant doors, air conditioners, notices
  k.box(c.stone,17.02,0,-17,.24,4.4,12.4);for(const z of[-14,-20])k.shutterGate(17.2,.05,z,4.2,3.6,0xa9adb0,S);k.box(c.stone,17.9,0,-17,1.6,.9,11).box(c.white,18,4.1,-17,2,.22,12);for(let i=0;i<5;i++)k.aircon(17.05,4.9+(i%2)*3.6,-28-i*3.6,S);
  k.box(c.dark,17.12,.1,-27,.12,2.3,1.9).box(c.steel,17.2,1.1,-27.3,.06,.14,.05).box(c.lamp,17.3,2.6,-27,.2,.1,.5);for(let i=0;i<4;i++)k.box([c.green,c.dark][i%2],18.2,.12,-32-i*1.1,.75,1.05,.8).box(c.black,18.2,1.17,-32-i*1.1,.82,.08,.86);
  // arrival court: luggage cart, bellman's desk, bins, bollard lamps, plants, painted arrows, drain covers
  k.at(18.3,.15,32.5,.2,q=>{q.box(c.carpet,0,.22,0,1.1,.06,.6);for(const x of[-.5,.5])for(const z of[-.25,.25])q.cyl(c.steel,x,.0,z,.07,.14,.07,8).cyl(c.steel,x,.25,z,.02,1.4,.02,6);q.box(c.steel,0,1.63,.25,1.04,.04,.04).box(c.steel,0,1.63,-.25,1.04,.04,.04).box(c.black,-.2,.28,0,.45,.65,.28).box(c.brown,.28,.28,0,.4,.5,.26)});
  k.box(c.brown,8.6,.15,32.2,.9,1.1,.5).box(c.stone,8.6,1.25,32.2,1,.05,.6);for(const[x,z]of[[10,32.7],[17.1,32.7],[22.6,32.4],[4.6,32.4],[15.4,54],[23.6,43.6],[-4.6,49.2],[2.8,49.2]])k.pot(x,.15,z,1.5,0x3a3836);k.cyl(c.dark,21.2,.15,32.4,.2,.8,.2,12).cyl(c.steel,21.2,.95,32.4,.21,.04,.21,12);
  for(let i=0;i<5;i++)k.cyl(c.lamp,14.4+i*2.4,1,43,.075,.08,.075,8);for(let i=0;i<9;i++)k.box(i%2?c.black:c.white,13.72,.02,43.6+i*1.2,.1,.135,1.2);k.box(c.black,9,.015,48.3,8,.02,.35);
  // pavement along the south side: benches, planters, lamps, drain
  fl(c.pave,24.8,26.9,-6.6,31,0,.12);k.box(c.black,26.75,.12,12.2,.22,.012,37);for(let i=0;i<4;i++){const z=-2+i*8.6;k.box(c.stone,26,.12,z,.9,.5,2.6).box(c.green,26,.62,z,.75,.5,2.4);k.box(c.brown,25.9,.5,z+4.2,.5,.07,1.7).box(c.dark,25.9,.12,z+3.6,.4,.38,.08).box(c.dark,25.9,.12,z+4.8,.4,.38,.08)}
  k.box(c.white,25.6,3.1,1,1.8,.16,5.4).box(c.lamp,25.4,3.04,1,.8,.05,4.6);k.sign('TEA LOUNGE',26.4,3.3,1,3.6,.5,{...SG,ry:S});
  k.sign('CAR PARK',25.03,5.9,-4.6,2.6,.55,{...SG,bg:'#1d4f8a',fg:'#ffffff',ry:S});k.sign('LOBBY',4.4,P-1.9,48.0,2,.45,SG);k.sign('MAX HEIGHT 3.5 m',9.2,5.4,48.45,4,.42,{...SG,bg:'#e4c22e',fg:'#1b1b1b'});
  for(const x of[7.6,10.8])k.box(c.steel,x,5.8,48.45,.04,1.7,.04);
  return k.done()}
export function far(){const k=new Kit(),c=C(),W=lit(0x22313a,1,.15);
  k.box(c.stone,9.65,P,20.5,30.3,Q-P+1.1,54.8).box(c.sky,9.65,0,12,30.1,P,38).box(c.sky,-1.2,0,39.5,8.6,P,16.6).box(c.stone,-3.5,0,-27.7,41,Q+1.1,40.6);for(const x of[14.6,23.9])k.box(c.stone,x,0,46.9,1.15,P,1.15);
  for(let f=0;f<5;f++)k.box(W,9.65,P+f*PF+1.35,20.5,30.5,1.9,55);
  k.box(c.white,7,Q,.2,19.6,R-Q+1.6,93.8);for(let f=0;f<8;f++)k.box(W,7,Q+f*TF+.6,-.8,20,2.1,91);
  for(const f of[1,3,5])k.box(c.dark,-3.5,f*4,-27.7,41.2,2,40.8);k.box(W,7,P,47.9,17,R-P+.7,.5);for(const s of[-1,1])k.box(c.white,7+s*9.25,P,47.8,1.5,R+2.6-P,2.6);k.box(c.white,7,R+.7,47.5,20,1.9,2.6).box(c.brown,1.1,P,48.2,2.7,R-P,1);
  k.box(c.white,7,R,-4,13,5.4,9).box(c.white,7,R,-27,14,3.8,24).box(c.white,9,R+3.4,8.8,15.4,.4,13.6).box(c.water,-.3,R+1,25,5,.7,20);return k.done(false)}
