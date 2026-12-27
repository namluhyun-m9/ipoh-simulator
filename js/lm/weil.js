// WEIL Hotel, after photos of 13 December 2026 (guest pictures on ca.trip.com) and older ones taken from the car park across the street. Local axes: +z looks west to Jalan Sultan Idris Shah, +x is south, y up.
// Street end: a tall grey blade with the name and a dark blue strip of glass; orange brick with a pale line at every floor beside it; silver slats with creepers in front of the car park storeys;
// a lower brick wing set far back on the south side; a wide flat canopy with white panels over the drive, big white letters on the lawn. Not in any photo, so a guess: the whole east end and the roof behind the pool.
import {Kit,mat,night,T} from './kit.js';
import {color} from 'three/tsl';
export const info={id:'weil',name:'WEIL Hotel',cat:'hotel',x:1908.4,z:266.8,ry:-1.4015,hide:10,clear:58,label:60,
  solid:[[9.65,12,30.3,38],[-1.2,39.5,8.6,17],[-3.5,-27.7,41,40.6],[14.6,46.9,1.2,1.2],[23.9,46.9,1.2,1.2],[19.3,53.4,10.4,1.6,0,1.2]],enter:[13.5,34]};
const P=8.2,PF=3.4,Q=P+PF*5,TF=3.3,R=Q+TF*8,S=Math.PI/2; // canopy top, base storey, top of base, room storey, roof
const T0=-5.5,T1=11,TZ=33.6,WX=24.8,WZ=8.4,WF=6,BX=4,BZ=38.4,TOP=R+2.4; // tower from T0 to T1 with its street wall at TZ; wing as far as WX, street wall at WZ, WF floors; blade from T0 to BX, front at BZ
const C=()=>({brick:mat.brick(0xbd5a2e,0xb98a68),grey:mat.plaster(0x77766f,.3),panel:mat.flat(0xe6e8e8,.35,.1),maroon:lit(0x4a2c28,.55,.27,0xffc490,.55),navy:mat.flat(0x263349,.12,.45),gold:mat.flat(0xe0b32c,.7),ivy:mat.flat(0x3c5c2b,.9),letter:lit(0xf4f4f0,1,.75,0xfff4e0,.6),white:mat.plaster(0xeceae4,.28),stone:mat.plaster(0xc6bda9,.25),dark:mat.flat(0x33373a,.5,.4),steel:mat.flat(0xa9adb0,.5,.5),glass:mat.flat(0x22313a,.08,.25),glassL:lit(0x22313a,1),sky:mat.flat(0x3a5766,.08,.25),skyL:lit(0x3a5766,1,.45),clothL:lit(0xcfc6b4,1,.8,0xffc07a,.95),lamp:mat.lamp(),green:mat.flat(0x35602c,.7),warm:lit(0xe9e2d2,1,.38,0xffb873,.85),pave:mat.stone(0xb5afa3),deck:mat.wood(0x8a6646),water:mat.flat(0x2f8fa6,.05,.05),black:mat.flat(0x2a2c2c,.8)});
// glass or cloth lit from inside at night, whole panes at a time
const LT={};const lit=(hex,e,g=.6,warm=0xffb468,rough=.08)=>LT[hex+'|'+e+'|'+g+warm]??=(()=>{const m=new T.MeshStandardNodeMaterial({color:hex,roughness:rough,metalness:rough<.5?.25:0});m.emissiveNode=color(warm).mul(night).mul(e*g);return m})();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const SG={bg:'#2c2a28',fg:'#efe9dc',font:'600 62px Arial, sans-serif',frame:0x6b4a35};
let clearGlass;const rail=()=>clearGlass??=new T.MeshStandardMaterial({color:0xbfd8dc,roughness:.05,metalness:.1,transparent:true,opacity:.28,depthWrite:false});
// plain block letters, h tall, centred on x, facing +z
const L={W:[1.25,[[.2,.5,.16,1.03,.17],[.47,.42,.15,.86,-.2],[.78,.42,.15,.86,.2],[1.05,.5,.16,1.03,-.17]]],E:[.68,[[.09,.5,.18,1],[.38,.09,.6,.17],[.35,.5,.5,.16],[.38,.915,.6,.17]]],I:[.18,[[.09,.5,.18,1]]],L:[.62,[[.09,.5,.18,1],[.35,.09,.54,.17]]],H:[.78,[[.09,.5,.18,1],[.69,.5,.18,1],[.39,.5,.5,.16]]],O:[.86,[[.09,.5,.18,.84],[.77,.5,.18,.84],[.43,.085,.62,.17],[.43,.915,.62,.17]]],T:[.74,[[.37,.46,.18,.92],[.37,.915,.74,.17]]],' ':[.35,[]]};
function text(k,m,s,x,y,z,h,ry=0,down=false){const g=.24,w=[...s].reduce((a,c)=>a+L[c][0]+g,-g);k.at(x,y,z,ry,k=>{let u=-w*h/2;[...s].forEach((c,i)=>{const[cw,st]=L[c],ox=down?-cw*h/2:u,oy=down?-i*h*1.35:0;for(const[a,b,sw,sh,r]of st)k.add(m,new T.BoxGeometry(sw*h,sh*h,h*.12),ox+a*h,oy+b*h,0,0,0,r||0);u+=(cw+g)*h})})}
// brick hotel wall: n windows on each of f floors, dark frames, blinds, a pale line at every floor
function rooms(k,c,x,y,z,ry,len,n,f=8,w=2.45){k.at(x,y,z,ry,k=>{const b=len/n,o=[];for(let j=0;j<f;j++)for(let i=0;i<n;i++)o.push({x:-len/2+(i+.5)*b,y:j*TF+.75,w,h:1.95});
  k.wall(c.brick,0,0,0,len,TF*f,o,.4);
  for(const q of o){const on=rnd()<.42,u=rnd();k.box(on?c.glassL:c.glass,q.x,q.y-.05,-.4,q.w+.1,q.h+.1,.06);for(const s of[-1,1])k.box(c.dark,q.x+s*(q.w/2-.04),q.y,-.31,.08,q.h,.1);k.box(c.dark,q.x,q.y,-.31,q.w,.08,.1).box(c.dark,q.x,q.y+q.h-.08,-.31,q.w,.08,.1).box(c.dark,q.x+q.w*(u<.5?.18:-.18),q.y,-.32,.06,q.h,.07);
    if(u>.35){const h=u>.8?q.h-.1:.35+u*.6;k.box(on?c.clothL:c.panel,q.x,q.y+q.h-.06-h,-.362,q.w-.18,h,.012)}k.box(c.white,q.x,q.y-.07,-.1,q.w+.06,.07,.36)}
  for(let j=0;j<=f;j++)k.box(c.white,0,j*TF-.05,.02,len+.04,.1,.1)})}
// car park storeys behind silver slats: open floors with rails and tube lights, slats in fields, creepers in the gaps between them
function screen(k,c,x,z,ry,len,y0,y1,gap=.3){k.at(x,0,z,ry,k=>{const f0=Math.round((y0-P)/PF),f1=Math.round((y1-P)/PF);k.box(c.black,0,y0,-5.5,len-.6,y1-y0,.1);
  for(let f=f0;f<f1;f++){const y=P+f*PF;k.box(c.stone,0,y-.12,-2.9,len-.2,.3,5.4).box(c.white,0,y+.18,-.42,len,.85,.14).box(c.steel,0,y+1.35,-.42,len,.05,.05);for(let i=0;i<len/6.5-.5;i++)k.box(c.lamp,-len/2+3+i*6.5,y+PF-.5,-2.6,1.3,.06,.14)}
  k.box(c.white,0,y1-.15,-.2,len+.1,.4,.7);let u=-len/2,m=0;while(u<len/2-.3){const slat=m%2==0,w=Math.min(len/2-u,slat?3+rnd()*2.4:1.5+rnd()*1.1);
    if(slat){const n=Math.round(w/.17);for(let i=0;i<n;i++)k.box(c.steel,u+(i+.5)*w/n,y0+.1,0,.07,y1-y0,.13);for(let f=f0;f<=f1;f++)k.box(c.steel,u+w/2,Math.min(y1-.05,P+f*PF+.5),-.12,w,.08,.08)}
    else for(let y=y0;y<y1-.3;y+=.42)for(let j=0;j<3;j++)if(rnd()>gap){const r=.28+rnd()*.2;k.add(rnd()<.6?c.ivy:c.green,new T.TetrahedronGeometry(r,0),u+(j+.5)*w/3+(rnd()-.5)*.3,y+rnd()*.3,-.16+rnd()*.14,rnd()*6,rnd()*3)}
    u+=w+.05;m++}
  for(let i=0,n=Math.max(1,Math.round(len/7));i<=n;i++)k.box(c.stone,Math.max(-len/2+.3,Math.min(len/2-.3,-len/2+i*len/n)),y0,-.75,.6,y1-y0,.6)})}
// car park storeys: open bays with metal slats
function park(k,c,x,z,ry,len){k.at(x,0,z,ry,k=>{k.box(c.dark,0,0,-6,len-1,Q,.1);const Y=[0,4.6,P,...[1,2,3,4].map(f=>P+f*PF)];Y.forEach((y,f)=>{k.box(c.stone,0,y-.3,-3.2,len-1,.3,5.6);const top=(Y[f+1]||Q)-.42;for(let i=0;i<len/6.8-1;i++){k.box(c.lamp,-len/2+(i+1)*6.8,top,-3,1.3,.06,.14);for(let j=0;j<2;j++)if(rnd()<.6){const m=[c.white,c.steel,c.black,c.maroon][rnd()*4|0],x=-len/2+2+i*6.8+j*2.6;k.box(m,x,y+.35,-3.3,1.75,.65,4.2).box(c.glass,x,y+1,-3.5,1.5,.5,2.2).box(m,x,y+1.48,-3.5,1.42,.06,1.9)}}});const n=Math.round(len/6.8);for(let i=0;i<=n;i++)k.box(c.stone,Math.max(-len/2+.35,Math.min(len/2-.35,-len/2+i*len/n)),0,-.3,.7,Q,.7);
  k.box(c.stone,0,0,-.25,len,1.2,.4);for(const y of[4.6,P,...[1,2,3,4].map(f=>P+f*PF)]){k.box(c.white,0,y-.35,-.15,len,1.15,.36);for(let j=0;j<3;j++)k.add(c.steel,new T.BoxGeometry(len-.5,.03,.2),0,y+1.25+j*.3,-.25,0,.6)}for(let i=0;i<4;i++)k.cyl(c.steel,-len/2+.75+i*(len-1.5)/3,0,.12,.06,Q,.06,8);k.box(c.steel,0,.15,.02,len-3,.12,.06);k.box(c.stone,0,Q-.6,-.2,len,1.7,.5);k.box(c.white,0,Q+1.1,-.12,len,.16,.7)})}
function lobby(k,c,x,z,ry,len,h=P-.6,solid=0,see=0){k.at(x,0,z,ry,k=>{if(see)k.box(rail(),0,.35,-.4,len,h-.35,.03);else for(let i=0,n=Math.max(1,Math.round(len/2.6));i<n;i++)k.box(i%5<3?c.skyL:c.sky,-len/2+(i+.5)*len/n,.35,-.4,len/n,h-.35,.1);k.box(c.stone,0,0,-.2,len,see?.12:.4,.5);const n=Math.max(1,Math.round(len/2.6));for(let i=0;i<=n;i++)k.box(c.dark,-len/2+i*len/n,.3,-.28,.1,h-.3,.22);if(solid)for(let i=0;i<n;i++){const X=-len/2+(i+.5)*len/n,b=len/n;if(i%solid==1){k.box(c.stone,X,.3,-.15,b,h-.3,.42);for(let j=1;j<6;j++)k.box(c.black,X,j*1.2,.055,b-.04,.025,.014);k.box(c.dark,X,2.5,.13,.16,.5,.14).box(c.lamp,X,2.46,.13,.12,.04,.1).box(c.lamp,X,3,.13,.12,.04,.1)}else{k.box(c.dark,X+b*.22,.3,-.3,.05,2.6,.1);if(i%3==0)k.box(c.panel,X,3,-.345,b-.1,2.4,.02)}}for(const y of[2.9,5.4])k.box(c.dark,0,y,-.28,len,.1,.2);k.box(c.stone,0,h,-.2,len,P-h,.5)})}
export function build(){seed=7;const k=new Kit(),c=C(),fl=(m,x0,x1,z0,z1,y,h)=>k.box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0);
  // --- canopy over the drive: dark red-brown underside with sunk lines of light, a high edge of white panels
  fl(c.maroon,-6.2,25.6,30.6,49.4,6.75,.5);fl(c.stone,-5.9,25.3,30.9,49.1,7.25,.75);for(const z of[34.5,39,43.6])fl(c.lamp,-3.5,23,z+.1,z+.24,6.71,.05);for(let i=0;i<5;i++)for(const z of[36.8,41.4,46.4])k.box(c.lamp,1+i*5,6.7,z,.5,.06,.5);
  const edge=(x,z,ry,len)=>k.at(x,6.7,z,ry,q=>{const n=Math.round(len/2.1);q.box(c.dark,0,.05,-.12,len,1.5,.14);for(let i=0;i<n;i++)q.box(c.panel,-len/2+(i+.5)*len/n,0,0,len/n-.035,1.6,.1);q.box(c.maroon,0,-.06,0,len,.07,.16)});edge(9.7,49.5,0,32);edge(25.7,40,S,19);edge(-6.3,42.6,-S,13.8);
  lobby(k,c,24.8,5.2,S,23.6,P-.6,3);lobby(k,c,24.8,24,S,14,P-.6,0,1);lobby(k,c,-5.5,11.8,-S,38.4,P-.6,2);lobby(k,c,-5.5,39.45,-S,16.9,6.7,0,1);lobby(k,c,20.95,-6.6,Math.PI,7.7,P-.6,2);lobby(k,c,6.85,31.2,0,6.9,P-1.5,0,1);lobby(k,c,20.75,31.2,0,8.1,P-1.5,0,1);k.box(rail(),13.5,4.45,30.8,6.4,P-5.95,.03).box(c.stone,13.5,P-1.5,31,6.4,1.5,.5).box(c.dark,13.5,5.4,30.92,6.4,.1,.2).box(c.dark,13.5,4.45,30.92,.1,P-5.95,.2);lobby(k,c,3.2,39.5,S,16.8,6.7,0,1);lobby(k,c,-1.15,47.9,0,8.7,6.7,0,1);
  // inside the tall lobby and the street cafe, seen through the glass
  fl(c.pave,3.2,24.3,17,31,0,.14);fl(c.pave,-5,3.1,31,47.5,0,.14);fl(c.warm,3.2,24.3,17,31,P-.7,.2);fl(c.warm,-5,3.1,31,47.5,P-.7,.2);k.box(c.warm,13.7,0,17,21.4,P-.6,.3).box(c.warm,3.3,0,24,.3,P-.6,14).box(c.warm,-1.1,0,31.1,8.2,P-.6,.2);for(let i=0;i<4;i++)k.box(c.deck,3.5,1.2,19+i*3.2,.08,3.6,1.9).box(c.panel,3.56,1.35,19+i*3.2,.05,3.3,1.6);
  k.box(c.deck,13.7,.14,17.4,11,6.2,.4);for(let i=0;i<13;i++)k.box(c.lamp,8.7+i*.84,.6,17.63,.05,5.2,.04);k.box(c.deck,13.7,.14,20.4,7.4,1.05,.8).box(c.white,13.7,1.19,20.4,7.7,.08,1).box(c.lamp,13.7,.3,20.83,7,.05,.04);k.box(c.maroon,13.7,.14,26,9,.03,5);
  for(const[x,z,ry]of[[9.8,25,S],[17.6,25,-S],[9.8,27.4,S],[17.6,27.4,-S],[21.5,24,-S],[6,24,S]])k.at(x,.14,z,ry,q=>q.box(c.panel,0,.25,0,1.9,.25,.8).box(c.panel,0,.45,-.36,1.9,.45,.16).box(c.panel,-.92,.3,0,.14,.4,.8).box(c.panel,.92,.3,0,.14,.4,.8).box(c.black,0,0,0,1.7,.25,.6));for(const x of[12.6,14.9])k.cyl(c.deck,x,.17,26.2,.5,.42,.5,14);
  for(let i=0;i<9;i++)k.cyl(c.lamp,10.5+(i%3)*3.2,4.6+(i*7%4)*.45,22.5+(i/3|0)*2.8,.16,.7,.16,10).cyl(c.black,10.5+(i%3)*3.2,5.3+(i*7%4)*.45,22.5+(i/3|0)*2.8,.012,2.2,.012,4);
  for(let i=0;i<4;i++)for(const x of[-3.1,.9]){const z=34+i*3.6;k.cyl(c.dark,x,.14,z,.05,.72,.05,6).cyl(c.deck,x,.86,z,.45,.05,.45,14).cyl(c.lamp,x,3,z,.2,.25,.08,10).cyl(c.black,x,3.2,z,.01,4.3,.01,4);for(const d of[-1,1])k.box(c.panel,x,.55,z+d*.8,.46,.07,.46).box(c.deck,x,.62,z+d*1.02,.46,.5,.05).box(c.dark,x,.14,z+d*.8,.36,.41,.36)}k.box(c.deck,-1.1,.14,32.4,6,1.1,.7).box(c.stone,-1.1,1.24,32.4,6.2,.06,.85);
  for(const x of[14.6,23.9]){k.box(c.stone,x,0,46.9,1.15,6.75,1.15).box(c.dark,x,0,46.9,1.25,.35,1.25);k.add(c.black,new T.TorusGeometry(.28,.07,6,14),x,2.6,47.52)}
  // way in: doors, canopy, warm light, steps
  fl(c.pave,3.4,24.6,31,33.4,0,.15);k.box(c.deck,10.5,.15,31.35,.5,4.3,.7).box(c.deck,16.5,.15,31.35,.5,4.3,.7).box(c.deck,13.5,3.5,31.35,6.4,.95,.7).box(c.lamp,13.5,3.6,31.62,5.2,.3,.1);for(const x of[11.5,12.2,14.8,15.5])k.box(rail(),x,.2,31.4,1.35,3.2,.03);for(const x of[10.8,12.85,14.15,16.2])k.box(c.steel,x,.15,31.45,.06,3.3,.06);k.box(c.black,13.5,.15,32.5,5,.02,1.6);k.box(c.dark,13.5,4.45,32.1,8.4,.16,2);
  text(k,c.letter,'WEIL',13.5,4.7,32.9,.7);for(const x of[7.6,19.4])k.box(c.stone,x,.15,32.6,1.1,.7,1.1).add(c.green,new T.IcosahedronGeometry(.75,1),x,1.45,32.6);
  // --- car park storeys of the base, slats and creepers; the south part one storey lower
  fl(c.black,T0+.6,T1-.6,-6,TZ-6,P,Q-P-.2);fl(c.black,T1-1,WX-6,-6,24,P,PF*4-.3);
  screen(k,c,(BX+T1)/2,TZ,0,T1-BX,P,Q,.12);screen(k,c,T1,TZ-3.6,S,7.2,P,Q,.12);screen(k,c,(T1+WX)/2,30,0,WX-T1,P,P+4*PF);screen(k,c,WX,11.7,S,36.6,P,P+4*PF);screen(k,c,20.95,-6.6,Math.PI,7.7,P,P+4*PF);
  fl(c.white,T1+.1,WX-.1,-6.4,29.8,P+4*PF-.1,.25);fl(c.pave,T1,WX-.3,-6.4,29.7,P+4*PF+.1,.06);fl(c.stone,T0+.1,T1-.1,-7,TZ-.1,Q-.3,.35);
  // north side: white wall with dark windows on top, slats and creepers below
  screen(k,c,T0,12.5,-S,38.2,P,P+3*PF);k.at(T0,P+3*PF,12.5,-S,q=>{const o=[];for(let i=0;i<9;i++)o.push({x:-16.4+i*4.1,y:.9,w:1.5,h:4.3});q.wall(c.white,0,0,0,38.2,2*PF,o,.35);for(const h of o){q.box(rnd()<.35?c.glassL:c.glass,h.x,h.y-.05,-.34,1.6,4.4,.06);q.box(c.dark,h.x,h.y,-.26,.07,h.h,.08).box(c.dark,h.x,h.y+2,-.26,1.5,.07,.08)}q.box(c.white,0,2*PF-.25,.1,38.4,.35,.6)});
  // --- grey blade with the name, its glass strip, small vents and the few low windows
  const bw=BX-T0,bx=(BX+T0)/2;fl(c.grey,T0,BX-3.5,26,BZ,P-.7,TOP-P+.7);fl(c.grey,BX-1.5,BX,26,BZ,P-.7,TOP-P+.7);fl(c.grey,BX-3.5,BX-1.5,26,BZ-.35,P-.7,TOP-P+.7);fl(c.grey,BX-3.5,BX-1.5,BZ-.36,BZ,TOP-3,3);
  for(let y=P,f=0;y<TOP-3.2;y+=1.65,f++)for(let j=0;j<2;j++)k.box(rnd()<.18?c.skyL:c.navy,BX-3+j,y,BZ-.3,.96,Math.min(1.61,TOP-3-y),.1);
  for(let f=0;f<11;f++)k.box(c.black,BX-4.6,P+5+f*TF,BZ+.005,.26,.26,.02);for(let f=0;f<3;f++)k.box(c.dark,BX-4.6,P+2.2+f*PF,BZ,.62,1.7,.05).box(c.glassL,BX-4.6,P+2.26+f*PF,BZ+.02,.5,1.56,.03);
  text(k,c.letter,'WEIL',bx-1.5,TOP-3,BZ+.14,2.1);k.box(c.gold,bx-2.6,TOP-3.45,BZ+.08,3.6,.16,.12);text(k,c.letter,'HOTEL',bx+.95,TOP-3.75,BZ+.1,.52);
  k.box(rail(),bx,TOP,BZ-.15,bw,1.1,.04).box(c.steel,bx,TOP+1.1,BZ-.15,bw,.06,.07);for(let i=0;i<=5;i++)k.box(c.steel,T0+.05+i*(bw-.1)/5,TOP,BZ-.15,.05,1.1,.05);
  // violet line of light along the roof edge, as in a night photo
  {const v=mat.lamp(0x8468ff);k.box(v,bx,TOP-.12,BZ+.04,bw,.1,.06).box(v,(BX+T1)/2,R+.3,TZ+.03,T1-BX,.1,.06).box(v,T1+.05,R+.3,-6.7,.06,.1,80.4)}
  // --- brick street wall beside the blade: blank, with three tall windows on its lowest floor
  k.at((BX+T1)/2,Q,TZ,0,q=>{const w=T1-BX,o=[-2.1,0,2.1].map(x=>({x,y:.55,w:1.15,h:2.35}));q.wall(c.brick,0,0,0,w,TF*8,o,.4);for(const h of o)q.box(c.glass,h.x,.5,-.4,1.25,2.45,.06).box(c.dark,h.x,.55,-.3,.07,2.35,.08).box(c.dark,h.x,1.4,-.3,1.15,.06,.08);for(let j=0;j<=8;j++)q.box(c.white,0,j*TF-.05,.02,w+.04,.1,.1)});
  fl(c.black,T0+.6,T1-.6,-46,TZ-.6,Q,TF*8-.4);
  rooms(k,c,T1,Q,(WZ+TZ)/2,S,TZ-WZ,6);rooms(k,c,T1,Q+WF*TF,-18.8,S,54.4,14,8-WF);rooms(k,c,T1,Q,-26.3,S,39.4,10,WF);rooms(k,c,T0,Q,-6.7,-S,80.6,20);rooms(k,c,(T0+T1)/2,Q,-47,Math.PI,T1-T0,4);
  // --- lower wing on the south side, four windows wide to the street
  fl(c.black,T1-.5,WX-.6,-6,WZ-.6,P+4*PF,PF+WF*TF-.3);rooms(k,c,(T1+WX)/2+.5,Q,WZ,0,WX-T1-1,4,WF);k.box(c.dark,T1+.5,Q,WZ-.6,1,WF*TF,.3);rooms(k,c,WX,Q,.9,S,15,4,WF);rooms(k,c,(T1+WX)/2,Q,-6.6,Math.PI,WX-T1,4,WF);
  k.box(c.white,(T1+WX)/2,P+4*PF,WZ-.2,WX-T1,PF,.4).box(c.white,WX-.2,P+4*PF,.9,.4,PF,15).box(c.white,(T1+WX)/2,P+4*PF,-6.4,WX-T1,PF,.4);
  {const y=Q+WF*TF;fl(c.pave,T1+.2,WX-.2,-6.4,WZ-.2,y-.3,.35);k.box(c.white,(T1+WX)/2,y,WZ-.1,WX-T1,.9,.25).box(c.white,WX-.1,y,.9,.25,.9,15);for(let i=0;i<22;i++)k.add(i%3?c.ivy:c.green,new T.IcosahedronGeometry(.55+rnd()*.45,0),T1+4+(i%11)*.95,y+1.1+rnd()*.5,WZ-.9-(i>10?1:0)-rnd()*.4,i);k.box(c.panel,T1+2.2,y,1,3.6,2.6,9).box(c.glass,T1+2.2,y+.7,5.52,3.2,1.5,.05)}
  // rear car park block of the base, touching the mall
  park(k,c,17,-27.5,S,40.9);park(k,c,-24,-27.7,-S,40.5);park(k,c,-3.5,-48,Math.PI,41);park(k,c,-14.8,-7.5,0,18.4);fl(c.pave,-23.8,16.8,-47.8,-7.6,Q-.3,.35);
  // white top storey with three dark windows, seen from the street beside the blade
  k.at(-14.8,Q-.2,-8.2,0,q=>{const o=[-4.6,-1.5,1.6].map(x=>({x,y:1.1,w:1.5,h:2.5}));q.wall(c.white,0,0,0,18.4,4.6,o,.35);for(const h of o)q.box(c.glass,h.x,1.05,-.34,1.6,2.6,.06).box(c.dark,h.x,1.1,-.26,.07,2.5,.08);q.box(c.white,0,4.5,-5,18.8,.3,11);q.box(c.white,-9.1,0,-5.2,.3,4.6,10.4);q.box(c.steel,-5.4,-3.4,.6,6.6,2.6,.5)});for(let j=0;j<8;j++)k.box(c.dark,-20.2,Q-3.3+j*.3,-7.32,6.4,.05,.03);
  // covered walk into the mall corner
  k.box(c.white,-14.6,3.7,-5.2,18.2,.25,3.2);for(let i=0;i<5;i++)k.cyl(c.steel,-22.6+i*4.1,0,-3.9,.1,3.7,.1,8);
  // --- roof: deck, pool on the north edge looking at the hills, timber-roofed bar, plant rooms, dark steel frame over the brick wall
  fl(c.pave,T0+.2,T1-.2,-46.8,TZ,R-.35,.35);const tx=(T0+T1)/2;k.box(c.white,T1-.1,R,-6.7,.3,.5,80.4).box(c.white,T0+.1,R,-22,.3,1.4,50).box(c.white,tx,R,-46.9,T1-T0,1.4,.3).box(c.white,(BX+T1)/2,R,TZ-.1,T1-BX,.5,.3);
  k.box(rail(),T1-.1,R+.5,-6.7,.04,1,80);k.box(c.steel,T1-.1,R+1.5,-6.7,.07,.06,80.4);k.box(rail(),(BX+T1)/2,R+.5,TZ-.1,T1-BX,1,.04).box(c.steel,(BX+T1)/2,R+1.5,TZ-.1,T1-BX,.06,.07);
  fl(c.deck,T0+.4,T1-.4,-2,25.8,R,.25);fl(c.white,T0+.1,.6,4,25,R,1.05);fl(c.water,T0+.14,.2,4.3,24.7,R+1.02,.08);fl(c.deck,.6,3,4,25,R,.62);for(let i=0;i<5;i++)k.box(c.white,2.1,R+.95,6.5+i*3.8,1.8,.12,.65).add(c.white,new T.BoxGeometry(.8,.1,.65),3.1,R+1.25,6.5+i*3.8,0,0,.7);
  for(const x of[BX+.4,T1-.4])for(const z of[27.2,TZ-.5])k.box(c.dark,x,R,z,.22,4.2,.22);for(const z of[27.2,TZ-.5])k.box(c.dark,(BX+T1)/2,R+4.2,z,T1-BX-.4,.28,.22);for(let i=0;i<9;i++)k.box(c.dark,BX+.4+i*(T1-BX-.8)/8,R+4.1,(26.7+TZ)/2,.1,.2,TZ-27);k.box(c.deck,(BX+T1)/2,R+2.9,29.8,5.4,.14,4.4).box(c.deck,(BX+T1)/2,R+.25,28.2,4.6,1.05,.7).box(c.lamp,(BX+T1)/2,R+2.8,29.8,4.4,.06,.12);
  k.box(c.deck,6.6,R+3.1,12,7.4,.2,16);for(const x of[3.4,9.8])for(let i=0;i<4;i++)k.box(c.dark,x,R+.25,4.6+i*4.9,.14,2.9,.14);k.box(c.glass,8.6,R+.25,12,3,2.8,14);for(let i=0;i<4;i++)k.cyl(c.lamp,4.8,R+2.5,5.6+i*4.2,.14,.35,.14,8);
  for(const[z,d,h,w]of[[-9,9,4.6,12],[-30,22,3.6,13]]){k.box(c.white,tx,R,z,w,h,d);k.box(c.stone,tx,R+h,z,w+.4,.22,d+.4);for(let j=0;j<6;j++)k.box(c.dark,tx,R+.6+j*.4,z,w+.1,.13,d*.8)}for(let i=0;i<4;i++)k.cyl(c.steel,tx-3+(i%2)*6,R+3.8,-35+(i>>1)*9,1.5,1.4,1.5,14);for(let i=0;i<3;i++)k.cyl(c.steel,3+i*2,R+4.8,-7,.035,2.5+i,.02,5);k.box(c.lamp,7,R+9.4,-7,.12,.16,.12);
  // --- forecourt: lawn island with a clipped hedge, four flags, white letters taller than a man; grey and black pavers on the drive
  fl(c.pave,-5.5,4.4,49,55,0,.15);fl(c.pave,13.8,24.8,42.6,48.6,0,.15);fl(c.stone,13.9,25,48.6,55,0,.16);fl(c.green,14.1,24.8,48.8,54.8,.16,.03);
  for(const[x,z,w,d,h]of[[-1,53.8,8,1.2,.9],[19.4,52.4,10.4,1.3,1.1],[14.7,50.8,1.1,3,1.1]]){k.box(c.ivy,x,.15,z,w,h,d);for(let i=0,n=Math.round(w*d*5);i<n;i++)k.add(i%4?c.ivy:c.green,new T.IcosahedronGeometry(.22,0),x-w/2+rnd()*w,.15+h*(.55+rnd()*.45),z-d/2+rnd()*d,i)}
  k.box(c.black,18.9,.16,53.75,7.4,.22,.8);text(k,c.letter,'WEIL',18.9,.38,53.75,1.85);for(const x of[16.6,21.2])k.box(c.black,x,.17,54.55,.5,.3,.3).box(c.lamp,x,.3,54.4,.4,.14,.04);
  [c.dark,c.brick,c.gold,c.dark].forEach((m,i)=>{const x=18+i*1.9,z=50.6;k.cyl(c.steel,x,.16,z,.06,7.6,.04,8);k.box(m,x+.55,5.9,z,1.05,1.5,.03);if(i==1)for(let j=0;j<4;j++)k.box(c.white,x+.55,6+j*.36,z,1.055,.15,.035);k.add(c.steel,new T.SphereGeometry(.09,8,6),x,7.8,z)});
  for(let i=0;i<16;i++)k.box(i%2?c.black:c.pave,9,.012,43.4+i*.72,9,.012,.7);for(let i=0;i<4;i++)k.cyl(c.dark,14.4+i*2.6,.15,43,.09,.85,.09,8);
  // rear block: loading bay, plant doors, air conditioners, notices
  k.box(c.stone,17.02,0,-17,.24,4.4,12.4);for(const z of[-14,-20])k.shutterGate(17.2,.05,z,4.2,3.6,0xa9adb0,S);k.box(c.stone,17.9,0,-17,1.6,.9,11).box(c.white,18,4.1,-17,2,.22,12);for(let i=0;i<5;i++)k.aircon(17.05,4.9+(i%2)*3.6,-28-i*3.6,S);
  k.box(c.dark,17.12,.1,-27,.12,2.3,1.9).box(c.steel,17.2,1.1,-27.3,.06,.14,.05).box(c.lamp,17.3,2.6,-27,.2,.1,.5);for(let i=0;i<4;i++)k.box([c.green,c.dark][i%2],18.2,.12,-32-i*1.1,.75,1.05,.8).box(c.black,18.2,1.17,-32-i*1.1,.82,.08,.86);
  // arrival court: luggage cart, bellman's desk, bins, bollard lamps, plants, painted arrows, drain covers
  k.at(18.3,.15,32.5,.2,q=>{q.box(c.maroon,0,.22,0,1.1,.06,.6);for(const x of[-.5,.5])for(const z of[-.25,.25])q.cyl(c.steel,x,.0,z,.07,.14,.07,8).cyl(c.steel,x,.25,z,.02,1.4,.02,6);q.box(c.steel,0,1.63,.25,1.04,.04,.04).box(c.steel,0,1.63,-.25,1.04,.04,.04).box(c.black,-.2,.28,0,.45,.65,.28).box(c.deck,.28,.28,0,.4,.5,.26)});
  k.box(c.deck,8.6,.15,32.2,.9,1.1,.5).box(c.stone,8.6,1.25,32.2,1,.05,.6);for(const[x,z]of[[10,32.7],[17.1,32.7],[22.6,32.4],[4.6,32.4],[23.6,43.6],[-4.6,49.9],[2.8,49.9]])k.pot(x,.15,z,1.5,0x3a3836);k.cyl(c.dark,21.2,.15,32.4,.2,.8,.2,12).cyl(c.steel,21.2,.95,32.4,.21,.04,.21,12);
  for(let i=0;i<4;i++)k.cyl(c.lamp,14.4+i*2.6,1,43,.075,.08,.075,8);for(let i=0;i<9;i++)k.box(i%2?c.black:c.white,13.72,.02,43.6+i*1.2,.1,.135,1.2);
  // pavement along the south side: benches, planters, lamps, drain
  fl(c.pave,24.8,26.9,-6.6,31,0,.12);k.box(c.black,26.75,.12,12.2,.22,.012,37);for(let i=0;i<4;i++){const z=-2+i*8.6;k.box(c.stone,26,.12,z,.9,.5,2.6).box(c.green,26,.62,z,.75,.5,2.4);k.box(c.deck,25.9,.5,z+4.2,.5,.07,1.7).box(c.dark,25.9,.12,z+3.6,.4,.38,.08).box(c.dark,25.9,.12,z+4.8,.4,.38,.08)}
  k.box(c.white,25.6,3.1,1,1.8,.16,5.4).box(c.lamp,25.4,3.04,1,.8,.05,4.6);k.sign('TEA LOUNGE',26.4,3.3,1,3.6,.5,{...SG,ry:S});
  k.sign('CAR PARK',25.03,5.9,-4.6,2.6,.55,{...SG,bg:'#1d4f8a',fg:'#ffffff',ry:S});k.sign('MAX HEIGHT 3.5 m',5.2,5.6,49.66,3.4,.4,{...SG,bg:'#e4c22e',fg:'#1b1b1b'});for(const x of[3.8,6.6])k.box(c.steel,x,6,49.62,.04,.8,.04);
  return k.done()}
export function far(){const k=new Kit(),c=C(),W=lit(0x22313a,1,.15),fl=(m,x0,x1,z0,z1,y,h)=>k.box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0);
  fl(c.sky,-5.4,24.6,-6.4,31,0,P);fl(c.maroon,-6.2,25.6,30.6,49.4,6.72,1);k.box(c.panel,9.7,6.7,49.5,32,1.6,.1).box(c.panel,25.7,6.7,40,.1,1.6,19);
  fl(c.steel,T0+.1,T1,-6.6,TZ,P,Q-P);fl(c.steel,T1,WX,-6.6,30,P,4*PF);k.box(c.stone,-3.5,0,-27.7,41,Q+1.1,40.6);for(const f of[1.5,4.5])k.box(c.dark,-3.5,f*4,-27.7,41.2,2,40.8);fl(c.white,-24,-5.6,-18,-8,Q,4.5);
  fl(c.brick,T0,T1,-47,TZ,Q,TF*8);fl(c.brick,T1,WX,-6.6,WZ,P+4*PF,PF+WF*TF);for(let f=0;f<8;f++){fl(W,T0-.05,T1+.05,-45.6,f?TZ-1:TZ-1,Q+f*TF+.8,1.7);if(f%2)k.box(c.white,(BX+T1)/2,Q+f*TF-.05,TZ+.02,T1-BX,.12,.06)}for(let f=1;f<WF;f++)k.box(W,18.4,Q+f*TF+.8,.9,12.9,1.7,15.1);
  fl(c.grey,T0,BX,26,BZ,P-.7,TOP-P+.7);k.box(c.navy,BX-2.5,P,BZ,2,TOP-P-3,.08);k.box(c.letter,-2.2,TOP-3,BZ+.05,6,1.9,.05);
  fl(c.white,-1,7,-40,-5,R,3.6);fl(c.deck,3,10,4,20,R+3,.2);return k.done(false)}
