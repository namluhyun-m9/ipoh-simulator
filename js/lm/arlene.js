// The other houses on the street block of the Straits Trading Building, from street photos of 2020:
// a long brick block with two bands of steel windows, and Arlene House (Kapitan Chung Thye Phin Building, 1905) on the corner of Jalan Sultan Yusuf.
// Same local axes as straits.js. Used by straits.js only.
import {mat,T} from './kit.js';import {slats} from './old.js';
const HP=Math.PI/2,ZF=16.35,X0=-58.1,X1=-41.1,X2=-19.1,RC=2.4,DP=3; // west end of the block, end of Arlene House, end of the brick block, round corner, depth of the arcade
let A,W,GL,CO; // cream wall, white mouldings, window glass and pale concrete: the paints of straits.js, handed over by paints()
export const paints=(a,w,g)=>{A=a;W=CO=w;GL=g};
const TC=()=>mat.plaster(0xb58f70,.3),BR=()=>mat.plaster(0x7c5341,.4),SH=()=>slats(0x4a3127),IR=()=>mat.flat(0x2a2c2c,.8),RF=()=>mat.tile(0x5b4038),WD=()=>mat.wood(0x4a3a2a),FL=()=>mat.floorTile(0xc9bfa6,0x6d5a4c,0x39524d),SB=()=>mat.stone(0xa9a496),LP=()=>mat.lamp(0xffd9a0),BK=()=>mat.brick(0x8a4b36,0x9d8a78);
const half=(r,n=12)=>new T.CircleGeometry(r,n,0,Math.PI);
const ring=(k,m,x,y,z,r,t,d=.1)=>{const s=new T.Shape();s.absarc(0,0,r+t,0,Math.PI,false);s.absarc(0,0,r,Math.PI,0,true);k.add(m,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9}),x,y,z)};
const LINES=[['KAPITAN CHUNG THYE PHIN BUILDING',.6],['ARLENE HOUSE',.8],['RESTORAN',.8]];
const text=(k,i,x,y,z,w,h)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+.96-u.getY(j)*.92)/3);k.add(mat.picture('arlene',1024,384,(c,a)=>LINES.forEach(([s,f],n)=>{c.fillStyle=n==2?'#f1efe8':'#ece3cf';c.fillRect(0,n*128,a,128);c.fillStyle='#3a2a22';c.font= $t`bold ${128*f|0}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,a/2,n*128+68,a*.96)})),g,x,y,z)};
// rusticated pier: brown blocks between pale edges
const pier=(k,x,w=.72)=>{const a=A(),b=BR();k.box(a,x,0,-.24,w,2.75,.52).box(SB(),x,0,-.24,w+.1,.32,.62).box(W(),x,2.75,-.24,w+.18,.16,.66);for(let i=0;i<6;i++)k.box(b,x,.36+i*.4,.03,w-.1,.36,.08)};
// tall round-headed window with drawn louvres, a slim window each side
const mid=(k,u,y)=>{const a=A(),w=W(),s=SH(),r=.62,t=y+2.95-r;
  for(const e of[-1,1])k.box(s,e*1.18,y+.15,-.1,.36,2.05,.04).box(w,e*1.18,y+.05,.03,.52,.1,.16).box(w,e*1.18,y+2.2,.03,.52,.12,.16);
  k.box(s,0,y,-.12,2*r,2.95-r,.04).add(s,half(r),0,t,-.1).box(WD(),0,y,-.09,.05,2.95-r,.04).box(WD(),0,t-.03,-.08,2*r,.07,.05);ring(k,w,0,t,.0,r,.15,.1);for(const e of[-1,1])k.box(w,e*(r+.07),y,.05,.14,2.95-r,.1).box(w,e*(r+.07),t-.12,.06,.24,.12,.16);k.box(w,0,t+r+.05,.07,.22,.34,.18)};
const slots=(k,u,y,h=.72)=>{k.box(W(),0,y,.06,u-.5,.1,.16).box(A(),0,y+.1,.03,u-.5,h-.2,.08).box(W(),0,y+h-.12,.06,u-.5,.12,.18);for(let i=0,n=Math.round((u-.9)/.27);i<n;i++)k.box(BR(),-(u-.9)/2+(i+.5)*(u-.9)/n,y+.17,.075,.1,h-.36,.02)};
const win=u=>[{x:0,y:1.45,w:1.24,h:2.95,arch:1},{x:-1.18,y:1.6,w:.36,h:2.05},{x:1.18,y:1.6,w:.36,h:2.05}];
// one bay, u wide, wall face at z=0; door 1 = the wall behind the arcade has a door
function bay(k,u,i){const a=A(),w=W(),r=1.18,sp=2.9;
  k.wall(a,0,2.9,0,u,1.7,[{x:0,y:0,w:2*r,h:r,arch:1}],.5);ring(k,w,0,sp,0,r,.2,.09);k.box(w,0,sp+r-.02,.05,.24,.4,.16);
  for(const e of[-1,1]){const s=new T.Shape();s.moveTo(e*(u/2-.2),1.12);s.lineTo(e*.62,1.42);s.absarc(0,0,r+.3,e>0?1.17:Math.PI-1.17,e>0?.36:Math.PI-.36,e>0);s.lineTo(e*(u/2-.2),.52);s.closePath();const p=s.getPoints(8);if(T.ShapeUtils.area(p)<0)p.reverse();k.add(TC(),new T.ExtrudeGeometry(new T.Shape(p),{depth:.03,bevelEnabled:false}),0,sp,0)}
  k.wall(a,0,4.6,0,u,4.7,win(u),.3);slots(k,u,4.98);mid(k,u,6.05);k.box(TC(),0,9.02-.0,.02,u-.7,.16,.04);
  // top floor: brown shutters between posts, behind a low balustrade
  k.box(a,0,9.3,-.32,u,3.4,.06);slots(k,u,9.62,.66);k.box(SH(),0,10.3,-.2,u-.5,1.62,.05);for(let j=0;j<=4;j++)k.box(j%4?WD():w,(j-2)*(u-.5)/4,10.28,-.14,j%4?.09:.16,1.7,.14);k.box(w,0,11.95,-.1,u,.2,.3);
  for(const e of[-1,1])k.box(a,e*(u/2-.13),4.6,.04,.26,8,.12);
  // back wall of the arcade
  k.box(a,0,.15,-DP,u,4.3,.12);if(i%2)k.box(WD(),0,.15,-DP+.09,1.7,2.9,.06).box(W(),0,3.05,-DP+.1,2,.14,.12).box(IR(),0,.2,-DP+.13,.03,2.8,.03);else k.box(GL(),0,1,-DP+.07,1.7,2,.04).box(W(),0,.88,-DP+.1,2,.12,.16).box(IR(),0,1,-DP+.11,.05,2,.05).box(IR(),0,2.3,-DP+.11,1.7,.05,.05);if(i%2==0)k.box(LP(),0,4.38,-1.5,.5,.07,.14)}
// long eave on raking struts
function eave(k,len,n){const w=WD();k.add(RF(),new T.BoxGeometry(len,.09,1.95),0,12.62,.72,0,.3).add(w,new T.BoxGeometry(len,.03,1.9),0,12.54,.72,0,.3).box(w,0,12.22,1.62,len,.16,.05);for(let i=0;i<=n;i++){const x=(i/n-.5)*(len-.2);k.add(w,new T.BoxGeometry(.09,1.6,.09),x,11.85,.62,0,.92).box(w,x,11.2,.06,.13,1.2,.12)}}
function bands(k,len){const w=W();k.mould(w,0,4.6,0,len,[[.08,0],[.14,.1],[.26,.18],[.28,.34]]).mould(w,0,9.25,0,len,[[.08,0],[.14,.1],[.3,.2],[.32,.36]]).box(w,0,2.72,-.02,.01,.01,.01)}
function entrance(k,u){const a=A(),w=W(),b=BR();k.wall(a,0,0,.12,u,4.6,[{x:0,y:.001,w:2,h:3.9,arch:1}],.6);ring(k,w,0,2.9,.12,1,.24,.12);for(const e of[-1,1]){k.box(w,e*1.12,0,.16,.24,2.9,.14);for(let i=0;i<30;i++)k.box(i%2?b:w,e*(u/2-.3),.3+i*.42,.2,i%2?.6:.5,.4,.2)}
  k.box(a,0,4.6,-.1,u,8.1,.44);k.box(w,0,4.62,.2,u-1.1,.12,.16);text(k,0,0,4.98,.15,u-1.3,.36);k.box(w,0,5.2,.2,u-1.1,.1,.2);text(k,1,0,5.52,.17,1.5,.26);{const s=new T.Shape();s.absellipse(0,0,1.15,.5,0,Math.PI,false,0);s.absellipse(0,0,.95,.36,Math.PI,0,true,0);k.add(w,new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:8}),0,5.42,.1)}
  for(const y of[6.3,9.95]){k.box(SH(),0,y,.14,1.1,y>9?1.75:2.2,.05).box(WD(),0,y,.17,.05,y>9?1.75:2.2,.04).box(w,0,y-.14,.2,1.6,.14,.24).box(w,0,y+(y>9?1.75:2.2),.18,1.5,.16,.2);for(const e of[-1,1])k.box(w,e*.64,y,.15,.16,y>9?1.75:2.2,.12).box(b,e*1.02,y,.14,.34,y>9?1.75:2.2,.06)}
  // curved gable over the eaves
  const s=new T.Shape();s.moveTo(-u/2,0);s.lineTo(-u/2,.55);s.quadraticCurveTo(-u/2+.55,.6,-1.15,1.25);s.absarc(0,1.25,1.15,Math.PI,0,true);s.quadraticCurveTo(u/2-.55,.6,u/2,.55);s.lineTo(u/2,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:false,curveSegments:10});k.add(w,g,0,12.7,-.2);const g2=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:10});g2.scale(.8,.78,1);k.add(TC(),g2,0,12.85,.15);k.add(w,new T.TorusGeometry(.42,.08,6,18),0,13.85,.2);
  k.mould(w,0,12.55,.12,u+.3,[[.1,0],[.2,.1],[.3,.2],[.32,.34]]);for(const x of[-u/2+.2,0,u/2-.2])k.lathe(w,x,x?13.25:15.08,-.02,[[.15,0],[.1,.08],[.2,.26],[.16,.42],[.05,.55],[.001,.75]],9);
  k.box(a,0,.15,-DP,u,4.3,.12).box(WD(),0,.15,-DP+.1,2.2,3.1,.08);for(const e of[-1,1])for(const y of[.4,1.9])k.box(BR(),e*.54,y,-DP+.16,.75,1.2,.04);k.box(LP(),0,4.38,-1.2,.6,.07,.2)}
// quarter round corner under its own round eave
function corner(k){const a=A(),w=W(),q=(m,r,y,h,r2=r)=>k.add(m,new T.CylinderGeometry(r2,r,h,16,1,false,-HP,HP),0,y+h/2,0);q(a,RC-.02,0,12.7);q(SB(),RC+.06,0,.34);for(const[y,r]of[[2.76,.08],[4.62,.18],[4.8,.28],[9.27,.2],[9.46,.32]])q(w,RC+r,y,.16);
  for(const t of[-HP+.06,-.06])k.at(Math.sin(t)*RC,0,Math.cos(t)*RC,t,e=>{for(let i=0;i<6;i++)e.box(BR(),0,.36+i*.4,.0,.5,.36,.1)});
  k.at(-Math.sin(Math.PI/4)*RC,0,Math.cos(Math.PI/4)*RC,-Math.PI/4,e=>{e.box(WD(),0,.15,.0,1.7,2.75,.08).add(GL(),half(.85),0,2.9,.045);ring(e,w,0,2.9,.0,.85,.18,.12);for(const s of[-1,1])e.box(w,s*.93,.15,.04,.17,2.75,.12);e.at(0,0,.02,0,f=>mid(f,2.6,6.05));slots(e,1.9,4.98);slots(e,1.9,9.62,.66);e.box(SH(),0,10.3,.0,1.7,1.62,.06);for(const x of[-.85,0,.85])e.box(WD(),x,10.28,.04,.09,1.7,.1)});
  q(RF(),RC+1.75,12.3,.1);q(WD(),RC+1.72,12.18,.12);k.add(RF(),new T.CylinderGeometry(.1,RC+1.7,1.15,16,1,true,-HP,HP),0,12.95,0);for(let i=0;i<5;i++){const t=-HP+(i+.5)*HP/5;k.at(Math.sin(t)*RC,0,Math.cos(t)*RC,t,e=>e.add(WD(),new T.BoxGeometry(.09,1.6,.09),0,11.75,.6,0,.92))}}
export function arlene(k){const a=A(),cz=ZF-RC,L=cz+ZF,C=3.9,u=(L-C)/8,n4=(X1-X0-RC)/4,s5=(X1-X0)/5;
  // Jalan Sultan Yusuf
  k.at(X0,0,(cz-ZF)/2,-HP,q=>{for(let i=0;i<9;i++){const x=i<4?-L/2+(i+.5)*u:i>4?L/2-(8.5-i)*u:0;if(i==4)q.at(0,0,0,0,e=>entrance(e,C));else q.at(x,0,0,0,e=>bay(e,u,i))}for(let i=0;i<=4;i++)for(const e of[-1,1])pier(q,e*(C/2+i*u+(i?i==4?-.36:0:.36)));for(const e of[-1,1])q.at(e*(L/2-2*u),0,0,0,f=>{bands(f,4*u);eave(f,4*u+(e>0?.0:.8),12)})});
  // Jalan Dato Maharajalela, and the back
  k.at((X0+RC+X1)/2,0,ZF,0,q=>{const l=4*n4;for(let i=0;i<4;i++)q.at(-l/2+(i+.5)*n4,0,0,0,e=>bay(e,n4,i+1));for(let i=0;i<=4;i++)pier(q,-l/2+i*n4+(i==4?-.36:i?0:.3));bands(q,l);eave(q,l,12)});
  k.at((X0+X1)/2,0,-ZF,Math.PI,q=>{const l=5*s5;for(let i=0;i<5;i++)q.at(-l/2+(i+.5)*s5,0,0,0,e=>bay(e,s5,i));for(let i=0;i<=5;i++)pier(q,-l/2+i*s5+(i==5?-.36:i?0:.36));bands(q,l);eave(q,l+1,14)});
  k.at(X0+RC,0,cz,0,corner);
  // floors, ceilings, core and roof
  const cx=(X0+X1)/2,w=X1-X0;k.box(SB(),cx+.1,0,-1.1,w-.2,.12,2*ZF-2.5).box(FL(),cx+RC/2,0,ZF-DP/2,w-RC,.15,DP).box(FL(),X0+DP/2,0,-RC/2,DP,.15,2*ZF-RC).box(FL(),cx,0,-ZF+DP/2,w,.15,DP).box(SB(),cx+RC/2,0,ZF+.3,w-RC,.14,.6).box(SB(),X0-.3,0,-RC/2,.6,.14,2*ZF-RC);
  k.box(W(),cx+RC/2,4.45,ZF-DP/2-.1,w-RC,.14,DP-.3).box(W(),X0+DP/2+.1,4.45,-RC/2,DP-.3,.14,2*ZF-RC-1).box(W(),cx,4.45,-ZF+DP/2+.1,w,.14,DP-.3);
  k.box(a,(X0+DP+X1)/2,0,0,w-DP,12.4,2*(ZF-DP)).box(a,X1+.02,4.6,0,.1,8.2,2*ZF-1);k.at(cx,12.85,0,HP,q=>{q.hip(RF(),0,0,0,2*ZF-.7,w-.7,3.6,.3);q.box(RF(),0,3.6,0,2*ZF-w,.16,.34)})}
export function brickBlock(k){const w=X2-X1,cx=(X1+X2)/2,b=BK(),c=CO(),i0=IR(),g=GL(),H=14.2;
  k.box(b,cx,4.1,0,w,H-4.1,2*ZF-.3).box(c,cx,H,0,w+.1,.22,2*ZF).box(SB(),cx,0,0,w-.1,4.1,2*ZF-6).box(SB(),cx,0,0,w,.14,2*ZF+.5).box(c,cx,3.7,0,w,.42,2*ZF+.1).box(b,cx+5,H,-3,5,2.4,6).box(c,cx+5,H+2.4,-3,5.3,.16,6.3);
  for(const s of[1,-1])k.at(cx,0,s*ZF,s>0?0:Math.PI,q=>{for(let i=0;i<=5;i++)q.box(c,-w/2+.3+i*(w-.6)/5,0,-.35,.5,3.8,.6);
    // two bands of steel windows inside deep pale hoods
    for(const y of[5.3,9.7]){const h=2.5,l=w-1.6;q.box(c,0,y-.2,.28,l,.2,.85).box(c,0,y+h,.28,l,.2,.85);for(const e of[-1,1])q.box(c,e*(l/2-.1),y-.2,.28,.2,h+.4,.85);q.box(g,0,y,-.1,l-.3,h,.05);const n=26;for(let i=0;i<=n;i++)q.box(i0,(i/n-.5)*(l-.4),y,-.05,i%4?.045:.11,h,.07);for(const v of[0,.62,1.3,1.95,h-.06])q.box(i0,0,y+v,-.05,l-.4,.055,.06);if(s<0)for(const x of[-7,-1,6])q.aircon(x,y-1.05,.15)}
    if(s>0){for(const[x,y]of[[-8.5,8.35],[3.2,8.35],[7.4,8.35],[-3,4.2]])q.aircon(x,y,.02);
      // three small half-timbered gables with red tiles over the pavement
      const tm=WD(),wt=c,rt=mat.tile(0x7d4636),gw=4.3;for(const x of[-7.6,-2.6,2.4]){q.at(x,3.15,0,0,e=>{e.gable(wt,0,.5,1.65,gw-.3,1.5,.1).box(wt,0,.05,1.68,gw-.3,.45,.08);for(const v of[.02,.46])e.box(tm,0,v,1.74,gw-.3,.1,.08);for(let j=-2;j<=2;j++)e.box(tm,j*.8,.05,1.74,.09,j?1.95-Math.abs(j)*.6:1.95,.07);
          const a=Math.atan2(1.62,gw/2),l=Math.hypot(1.62,gw/2)+.2;for(const u of[-1,1])e.add(rt,new T.BoxGeometry(l,.09,2.2),u*gw/4,1.33,.85,0,0,-u*a).add(tm,new T.BoxGeometry(l,.16,.06),u*gw/4,1.27,1.94,0,0,-u*a);for(const u of[-1,1])e.box(tm,u*(gw/2-.25),-3.15,1.7,.13,3.3,.13)})}
      q.box(wt,7.6,3.1,.5,5.2,1.1,.12);text(q,2,7.6,3.65,.57,4.6,.7);
      for(const x of[-1.6,1.4])q.add(mat.flat(0xd8d6cc,.6),new T.CylinderGeometry(.03,.04,3,6),x,9.4,1.3,0,.75)}
    // dim shops behind the pillars
    for(let i=0;i<5;i++){const x=-w/2+.3+(i+.5)*(w-.6)/5;if(s>0&&i%2==0)q.box(g,x,.6,-2.94,3.2,2.5,.05).box(WD(),x,.14,-2.93,3.4,.46,.1).box(WD(),x,.14,-2.9,.08,3,.06).box(LP(),x,3.6,-1.5,1.2,.06,.14);else q.shutterGate(x,.14,-2.92,3.3,2.9,0x8d9796)}});
  k.box(BK(),X1+.0,4.1,0,.2,H-4,2*ZF-1).box(mat.flat(0xd8d6cc,.6),cx-6,H+.2,5,1.6,1.3,1.6).box(mat.flat(0xd8d6cc,.6),cx-3,H+.2,5,1.4,1.1,1.4)}
// light models
export function farBlock(k){const a=mat.flat(0xe6dcc5,.9),d=mat.flat(0x55585a,.6,.4),r=mat.flat(0x5b4038,.9),b=mat.flat(0x8a4b36,.9),c=a,g=d,cx=(X0+X1)/2,w=X1-X0,mx=(X1+X2)/2,mw=X2-X1;
  const pl=(q,m,x,y,w,h,z=.05)=>q.add(m,new T.PlaneGeometry(w,h),x,y,z);
  k.box(a,cx,0,0,w,12.6,2*ZF);k.at(cx,12.4,0,HP,q=>q.hip(r,0,0,0,2*ZF+2,w+2,3.9,.5));
  k.at(X0,0,-RC/2,-HP,q=>{pl(q,a,0,13.4,3.6,2.6,.3);for(const e of[-1,1]){pl(q,d,e*8.8,2.1,13,2.9);pl(q,d,e*8.8,11.1,13,1.6);for(let i=0;i<4;i++)pl(q,d,e*(3.6+i*3.38),7.5,1.2,2.9)}});
  for(const s of[1,-1])k.at(0,0,s*ZF,s>0?0:Math.PI,q=>{if(s>0){pl(q,d,X0+10,11.1,13.6,1.6);pl(q,d,X0+10,2.1,13.6,2.9);pl(q,d,mx,1.9,mw-1,3.4);for(let i=0;i<4;i++)pl(q,d,X0+4.75+i*3.5,7.5,1.2,2.9)}for(const y of[6.5,10.9]){if(s>0)pl(q,c,mx,y,mw-1.6,2.9,.03);pl(q,g,s*mx,y,mw-2,2.4,.07)}});
  k.box(b,mx,0,0,mw,14.2,2*ZF-.1)}
