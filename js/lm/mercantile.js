// Former Mercantile Bank building (1931), Jalan Dato Maharajalela, corner of Jalan Shaik Adam. Shapes follow photos of the real building.
// +z = Jalan Dato Maharajalela, +x = Jalan Shaik Adam, -z = back lane, -x = the office tower next door.
// The map draws bank and office tower as one box, so a plain version of the tower is part of this model.
import {Kit,mat,T} from './kit.js';import {lime,pane as glass,weeds} from './old.js';import {min,step,mix} from 'three/tsl';
const W=10,D=17.8,TX=3.5,TZ=11.6,CX=7.1,CZ=14.9; // half width, half depth, inner edges of the corner towers, walls behind the open walks
const FZ=17.25,SX=9.45,F1=5.4,F2=9.3,TOP=13.2,BL=-32.7; // planes of the open floors, floor heights, main cornice, far side of the office tower
const SB=2*TZ/5,PIERS=[-1.5,-.5,.5,1.5].map(i=>i*SB); // five open bays along the side street
export const info={id:'mercantile',name:'Mercantile Bank Building',cat:'bank',x:370.8,z:-10.7,ry:-.2775,hide:14,clear:24,label:22,
  solid:[[-1.45,-1.45,17.1,32.7],[(BL-W)/2,-.6,-W-BL,34],[8.55,-14.7,2.9,6.2],[-9.1,16.4,1.8,2.8],[-4.2,17.1,1.4,1.4],[4.2,17.1,1.4,1.4],[9.1,16.9,1.8,1.8],[9.3,12.2,1.4,1.3],...PIERS.map(z=>[9.2,z,1.3,1.3])],enter:[0,20.3]};
// deep shade in the open walks of all three floors, on both streets
const DIM=['mb',({x,y,z})=>{const e=min(x.negate().add(9.9),z.negate().add(17.65)),h=mix(y.div(F1),mix(y.sub(F1).div(F2-F1),y.sub(F2).div(TOP-F2),step(F2-.1,y)),step(F1-.1,y)).clamp(0,1).mul(.36).add(.68);return e.sub(.6).div(1.9).clamp(0,1).mul(h).mul(step(y,TOP-.02)).mul(step(-W+.3,x)).mul(step(-17.3,z)).mul(.56).oneMinus()}];
const C=()=>({w:lime(0xf6f4ef,{age:.42,ledges:[4.95,F2-.36,TOP+.02,14.42,15.2],foot:1.2,dim:DIM}),t:lime(0xebe7de,{age:.9,ledges:[14.3,15.86,16.5,17.3]}),s:mat.stone(0x9d988c),g:glass({tone:0xc4b79a,share:.4,cell:1.4,storey:3.9,base:F1+.7}),q:glass({hex:0x163a32,tone:0x43a184,share:.78,cell:.78,storey:3.75,base:2.25,glow:.4}),d:mat.wood(0x5a3122),p:mat.wood(0xa47a70),i:mat.flat(0x2a2c2c,.8),v:mat.flat(0xd8d6cc,.6),k:mat.floorTile(0xb7a58a,0x7b4336,0x4c5a52),c:mat.flat(0x7d7b74,.95),l:mat.lamp(),b:mat.glass(0x2c7389,.22),a:lime(0xe9e4d8,{age:.2}),n:mat.flat(0x34542a,.85)});
const letters=()=>mat.picture('mercantile-letters',2048,512,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#857c68';c.textAlign='center';c.textBaseline='middle';
  const put=(s,cx,y,px,len)=>{c.font= $t`700 ${px}px "Futura","Century Gothic","Trebuchet MS",sans-serif`;const a=[...s].map(q=>c.measureText(q).width),gap=(len-a.reduce((p,q)=>p+q,0))/(s.length-1);let x=cx-len/2;[...s].forEach((q,i)=>{c.fillText(q,x+a[i]/2,y);x+=a[i]+gap})};
  put('THE',w/2,24,44,130);put('MERCANTILE BANK',w/2,134,180,1960);put('LIMITED',w/2,236,44,300);put('1931',w/2,392,200,600)},{alpha:1,rough:.9});
function text(k,row,x,y,z,w,h){const m=letters(),u0=row?.34:0,u1=row?.66:1,v0=row?0:.5;for(let j=0;j<3;j++){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u0+u.getX(i)*(u1-u0),v0+u.getY(i)*.5);k.add(m,g,x,y,z+.01+j*.012)}}

// ---- cast plaster ornament
const blob=(k,m,x,y,z,sx,sy,sz,rz=0,n=1)=>k.add(m,new T.IcosahedronGeometry(1,n).scale(sx,sy,sz),x,y,z,0,0,rz);
function flutes(k,m,x,y,z,len,h,d=.05){const n=Math.round(len/.2);for(let i=0;i<n;i++)k.box(m,x-len/2+(i+.5)*len/n,y,z+d/2,.11,h,d)}
// scroll bracket carrying a hood, side profile drawn once
const scroll=(()=>{let g;return()=>{if(g)return g;const s=new T.Shape();s.moveTo(0,0);s.lineTo(.8,0);s.lineTo(.8,-.28);s.quadraticCurveTo(.74,-.46,.52,-.44);s.quadraticCurveTo(.3,-.46,.3,-.78);s.quadraticCurveTo(.36,-1.08,.16,-1.12);s.lineTo(0,-1.12);g=new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:false,curveSegments:5});g.rotateY(-Math.PI/2);g.translate(.17,0,0);return g}})();
// console with a hanging cone of fruit
function cone(k,m,x,y,z,s=1){k.box(m,x,y-.2*s,z+.16*s,.44*s,.2*s,.36*s);k.add(m,new T.CylinderGeometry(.15*s,.15*s,.46*s,10),x,y-.32*s,z+.2*s,0,0,Math.PI/2);for(let r=0;r<6;r++){const q=(.2-.022*r)*s*(r>3?.8:1);for(let i=-1;i<=1;i++)blob(k,m,x+i*q*.72+(r%2?.03:-.03)*s,y-(.5+r*.15)*s,z+(.16+(i?0:.07))*s,q*.55,.11*s,q*.5,0,0)}blob(k,m,x,y-1.42*s,z+.12*s,.05*s,.12*s,.05*s,0,0)}
function swag(k,m,x0,x1,y,z,drop){const n=9;for(let i=0;i<=n;i++){const t=i/n*2-1,e=1-t*t,r=.09+.06*e;blob(k,m,x0+(x1-x0)*i/n,y-drop*e+(i%2?.03:-.03),z+.06+r*.3,r*1.15,r,r,0,1)}}
function torch(k,m,x,y,z){for(const s of[-1,0,1])k.box(m,x+s*.09,y,z+.08,.07,.62,.12);k.box(m,x,y+.6,z+.08,.36,.07,.2);for(let i=-2;i<=2;i++)blob(k,m,x+i*.075,y+.82-Math.abs(i)*.03,z+.09,.055,.2,.08,-i*.28,0);blob(k,m,x,y+.68,z+.1,.17,.09,.12)}
// oval shield with scrolls, crown and garlands, standing above the tower hoods
function shield(k,m,x,y,z){blob(k,m,x,y+.85,z+.1,.42,.52,.14,0,2);k.add(m,new T.TorusGeometry(.52,.11,7,22).scale(.95,1.12,1),x,y+.85,z+.12);
  for(let i=0;i<16;i++){const a=i/16*6.283;blob(k,m,x+Math.cos(a)*.63,y+.85+Math.sin(a)*.72,z+.12,.2,.1,.15,a+.9,1)}
  for(const s of[-1,1]){k.add(m,new T.TorusGeometry(.17,.06,5,14),x+s*.62,y+.32,z+.12).add(m,new T.TorusGeometry(.13,.05,5,12),x+s*.5,y+1.42,z+.12);blob(k,m,x+s*.74,y+.75,z+.12,.13,.45,.15,s*.15);for(let j=0;j<3;j++)blob(k,m,x+s*(.86-j*.05),y+.3+j*.36,z+.14,.07,.17,.1,-s*.7,0);swag(k,m,x+s*.85,x+s*1.72,y+.62,z,.3);torch(k,m,x+s*1.86,y+.02,z)}
  for(let i=-3;i<=3;i++)blob(k,m,x+i*.1,y+1.68-Math.abs(i)*.05,z+.1,.07,.24,.09,-i*.3,0);blob(k,m,x,y+1.98,z+.1,.12,.12,.1);k.box(m,x,y,z+.1,1.5,.1,.2)}
// spreading leaves round the year, on the balcony
function crest(k,m,x,y,z){for(let i=-6;i<=6;i++){const a=i*.235,l=.78-Math.abs(i)*.018;blob(k,m,x+Math.sin(a)*l*.72,y+.42+Math.cos(a)*l*.72,z+.07,.085,.33,.07,-a);if(i)blob(k,m,x+i*.17,y+.1-Math.abs(i)*.012,z+.1,.07,.26,.07,-i*.2,0)}
  for(const s of[-1,1])for(let j=0;j<4;j++)blob(k,m,x+s*(1.12+j*.2),y+.22-(j%2)*.05,z+.06,.13,.05,.05,s*(j%2?.5:-.5),0);k.add(m,new T.TorusGeometry(.36,.06,6,20).scale(1.15,.9,1),x,y+.62,z+.12);blob(k,m,x,y+.62,z+.06,.38,.3,.08,0,2);blob(k,m,x,y+1.3,z+.12,.12,.15,.1);blob(k,m,x,y+.08,z+.12,.17,.2,.1);text(k,1,x,y+.62,z+.14,.62,.32)}
function urn(k,m,x,y,z){k.box(m,x,y,z,.62,.14,.62);k.lathe(m,x,y+.14,z,[[.16,0],[.2,.05],[.1,.14],[.14,.2],[.36,.34],[.42,.46],[.4,.52],[.2,.56]],12);for(let i=0;i<9;i++){const a=i*.698;blob(k,m,x+Math.cos(a)*.3,y+.72,z+Math.sin(a)*.3,.15,.12,.15,0,0)}blob(k,m,x,y+.86,z,.26,.16,.26)}
function wallLamp(k,c,x,y,z){k.box(c.i,x,y+.05,z+.04,.09,.3,.06).box(c.i,x,y+.3,z+.12,.04,.04,.22).box(c.l,x,y+.02,z+.2,.12,.22,.12).box(c.i,x,y+.24,z+.2,.2,.05,.2).box(c.i,x,y-.02,z+.2,.15,.04,.15).box(c.i,x,y+.29,z+.2,.09,.08,.09)}

// ---- one street face of a tower, drawn facing +z, centred on x=0
function towerFace(k,c,w,lobby){const hw=1.62,y0=5.95,y1=14.25,gw=3.9;
  // ground floor: deep square opening with stepped sides
  k.wall(c.w,0,0,0,w,5.3,[{x:0,y:.02,w:2*hw,h:3.95}],1.15);
  for(const s of[-1,1]){k.box(c.w,s*(hw-.16),0,-.62,.34,3.95,.5).box(c.w,s*(hw+.32),0,.05,.42,4.25,.12).box(c.w,s*(hw+.32),0,.07,.54,.5,.2).box(c.w,s*(hw+.32),4.12,.07,.52,.13,.18);cone(k,c.w,s*(hw+.3),4.95,.06,.95);swag(k,c.w,s*1.05,s*1.55,4.66,.02,.08)}
  k.box(c.w,0,3.72,-.6,2*hw,.26,.6).box(c.w,0,4.12,.05,2*hw+1.1,.12,.14).box(c.w,0,3.86,.08,1.9,.98,.22).box(c.w,0,3.8,.1,2,.08,.28);
  // hood over the opening, stained, with a stepped top
  k.box(c.w,0,4.95,.22,5.15,.12,.5).box(c.t,0,5.07,.36,5.35,.16,.9).box(c.t,0,5.23,.42,5.5,.12,1.06).box(c.t,0,5.35,.12,4.7,.2,.42).box(c.t,0,5.55,.06,4.4,.16,.24);
  // five tall window strips between fins
  k.wall(c.w,0,5.3,0,w,9.95,[{x:0,y:y0-5.3,w:gw,h:y1-y0}],.45);
  const n=5,p=gw/n,rows=[[6.05,8.45],[9.75,11.95],[13.1,14.2]];
  for(let i=0;i<=n;i++)k.box(c.w,-gw/2+i*p+(i?i==n?-.06:0:.06),y0,-.16,i%n?.2:.12,y1-y0,.34);k.box(c.w,0,y0-.06,.03,gw+.1,.12,.2);
  for(let i=0;i<n;i++){const x=(i-2)*p,u=p-.2;for(const[a,b]of rows){const h=b-a;k.box(c.q,x,a,-.36,u,h,.03);for(const s of[-1,1])k.box(c.d,x+s*(u/2-.025),a,-.32,.05,h,.06);k.box(c.d,x,a,-.32,u,.06,.06).box(c.d,x,b-.05,-.32,u,.05,.06);if(h>1.5)k.box(c.d,x,a+h*.66,-.32,u,.06,.06);k.box(c.w,x,a-.1,-.24,u,.1,.24)}
    for(const[a,b]of[[8.45,9.65],[11.95,13]]){k.box(c.w,x,a,-.33,u,b-a,.14);k.box(c.w,x,b-.18,-.22,u,.18,.12);for(let j=0;j<4;j++)k.box(c.w,x+(j-1.5)*u/4,b-.17,-.15,.08,.14,.04);k.box(c.t,x,a+.14,-.255,u*.72,b-a-.46,.03)}}
  for(const s of[-1,1]){k.box(c.w,s*(gw/2+.17),y0-.1,.03,.2,y1-y0+.35,.08);k.add(c.w,scroll(),s*2.12,14.55,0);k.box(c.w,s*2.12,14.42,.42,.44,.13,.86);for(const e of[-.1,.1])k.box(c.w,s*2.12+e,13.9,.3,.07,.5,.1)}
  // hood on scroll brackets
  k.box(c.w,0,14.55,.45,4.95,.1,.95).box(c.w,0,14.65,.5,5.1,.17,1.08).box(c.t,0,14.82,.53,5.2,.08,1.14);shield(k,c.t,0,14.9,.52);k.box(c.t,0,14.9,.22,4.4,.35,.5);
  if(lobby)k.box(c.l,0,3.7,-1.6,.5,.04,.5)}
// battered corners: street faces lean in as they rise
function battered(k,x0,x1,z0,z1,fn){const q=new Kit(),t=.026;fn(q);for(const[m,l]of q.b){let r=k.b.get(m);if(!r)k.b.set(m,r=[]);for(const g of l){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)-t*y*(x1-x0?Math.max(0,(p.getX(i)-x0)/(x1-x0)):0)*Math.sign(x1-x0));p.setZ(i,p.getZ(i)-t*y*Math.max(0,(p.getZ(i)-z0)/(z1-z0))*Math.sign(z1-z0))}r.push(g)}}}
// fluted crown and stepped attic over a tower, between x0..x1 and z0..z1
function crown(k,c,x0,x1,z0,z1){const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,ring=(y,h,o,m)=>k.box(m,x,y,z,w+2*o,h,d+2*o);ring(15.2,.1,.08,c.w);ring(15.3,.36,.16,c.w);ring(15.66,.09,.3,c.t);ring(15.75,.12,.34,c.t);ring(15.87,.62,-.45,c.t);ring(16.49,.09,-.38,c.t);ring(16.58,.42,-1.05,c.t);
  for(const[a,b,l,r]of[[x,z1,w,0],[x,z0,w,Math.PI],[x1,z,d,Math.PI/2],[x0,z,d,-Math.PI/2]])k.at(a,0,b,r,k=>{flutes(k,c.w,0,15.32,.16,l+.2,.32,.06);for(const s of[-1,1])flutes(k,c.t,s*(l/2-1),15.92,-.45,1,.5,.05)})}

function towers(k,c){const f=(q,x,z,w,r,l)=>q.at(x,0,z,r,k=>towerFace(k,c,w,l));
  battered(k,TX,W,TZ,D,q=>{const x=(TX+W)/2,z=(TZ+D)/2;f(q,x,D,W-TX,0,1);f(q,W,z,D-TZ,Math.PI/2);q.box(c.w,TX+.15,4.6,z,.3,10.6,D-TZ).box(c.w,x,4.6,TZ+.15,W-TX,10.6,.3);
    for(const[a,b]of[[TX+.6,TZ+.55],[TX+.6,D-.6]])q.box(c.w,a,0,b,1.2,4.8,1.1);q.box(c.w,x,4.25,z,W-TX-.3,.35,D-TZ-.3);crown(q,c,TX,W,TZ,D);pole(q,c,W-.9,17,D-.9,3.6)});
  battered(k,-TX,-W,TZ,D,q=>{const x=-(TX+W)/2,z=(TZ+D)/2;f(q,x,D,W-TX,0,1);q.box(c.w,-TX-.15,4.6,z,.3,10.6,D-TZ).box(c.w,-W+.15,0,z,.3,15.2,D-TZ).box(c.w,x,4.25,z,W-TX-.3,.35,D-TZ-.3).box(c.w,x,5,TZ+.1,W-TX,10.2,.2);crown(q,c,-W,-TX,TZ,D);pole(q,c,-W+.9,17,D-.9,3.6)});
  battered(k,CX-3,W,-TZ,-D,q=>{const x=(CX-3+W)/2,z=-(TZ+D)/2,w=W-CX+3;f(q,W,z,D-TZ,Math.PI/2);q.box(c.w,x,4.6,-TZ-.15,w,10.6,.3).box(c.w,x,4.25,z,w-.3,.35,D-TZ-.3).box(c.w,CX-3+.15,TOP,z,.3,2,D-TZ);
    q.at(x,0,-D,Math.PI,k=>{k.wall(c.w,0,0,0,w,15.2,[6.3,10,13.2].map((y,i)=>({x:0,y,w:1.1,h:i>1?.9:1.7})),.4);[6.3,10,13.2].forEach((y,i)=>pane(k,c,0,y,0,1.1,i>1?.9:1.7));k.downpipe(-1.9,.1,.1,14.6,0xe4e1d8);k.box(c.s,0,0,.03,w-.3,.45,.1).box(c.w,0,F1-.35,.05,w-.3,.25,.12).box(c.w,0,F2-.35,.05,w-.4,.25,.12);for(const[y,h]of[[6.3,1.7],[10,1.7],[1.7,1.3]])k.box(c.w,0,y+h+.12,.2,1.5,.09,.45);k.box(c.g,0,1.7,.02,1.1,1.3,.03);for(let u=-3;u<=3;u++)k.box(c.i,u*.17,1.7,.06,.022,1.3,.022);for(const u of[-1,1])k.box(c.w,u*.6,1.6,.05,.12,1.5,.12);k.box(c.w,0,1.56,.1,1.4,.1,.22)});q.box(c.w,W-.6,0,-TZ-.55,1.2,4.8,1.1);crown(q,c,CX-3,W,-D,-TZ);pole(q,c,W-.9,17,-D+.9,3.6)})}
const pole=(k,c,x,y,z,h)=>k.cyl(c.t,x,y,z,.13,.3,.1,8).cyl(c.v,x,y+.25,z,.05,h,.03,8).cyl(c.v,x,y+.25+h,z,.08,.06,.08,8);

// brown framed window or door set back in a wall; kind: 0 window, 1 double shutters, 2 glazed door
function pane(k,c,x,y,z,w,h,kind=0){k.box(kind==1?c.p:c.g,x,y,z-.26,w,h,.04);for(const s of[-1,1])k.box(c.d,x+s*(w/2-.04),y,z-.2,.08,h,.12);k.box(c.d,x,y+h-.08,z-.2,w,.08,.12).box(c.d,x,y,z-.21,.07,h,.09);
  if(kind==1)for(const s of[-1,1])for(let i=0;i<Math.floor(h/.13)-1;i++)k.add(c.p,new T.BoxGeometry(w/2-.16,.09,.03),x+s*w/4,y+.12+i*.13,z-.22,0,.4);else{k.box(c.d,x,y+h*.7,z-.21,w,.06,.09);if(kind==2)k.box(c.d,x,y,z-.21,w,.5,.07);else k.box(c.d,x,y,z-.2,w,.07,.12).box(c.w,x,y-.1,z+.04,w+.24,.1,.24)}}
// pierced balustrade: crossed bars with a ring in each square
function lattice(k,m,x,y,z,len,h=.98){k.box(m,x,y,z,len,.16,.24).box(m,x,y+h-.15,z,len,.15,.32);const n=Math.round(len/.62),p=len/n,q=h-.31,a=Math.atan2(q,p),l=Math.hypot(q,p);for(let i=0;i<n;i++){const u=x-len/2+(i+.5)*p,v=y+.16+q/2;for(const s of[-1,1])k.add(m,new T.BoxGeometry(l,.07,.1),u,v,z,0,0,s*a);k.add(m,new T.TorusGeometry(.17,.035,4,12),u,v,z+.01);if(i)k.box(m,u-p/2,y+.16,z,.07,q,.12)}}
// solid rail with groups of small slots
function slotRail(k,m,x,y,z,len,h=1){const n=3,o=[];for(let g=0;g<n;g++)for(let a=0;a<3;a++)for(let b=0;b<2;b++)o.push({x:(g-1)*len/n+(a-1)*.34,y:.3+b*.2,w:.25,h:.1});k.wall(m,x,y,z+.1,len,h,o,.2);k.box(m,x,y+h,z,len,.1,.34).box(m,x,y+.14,z+.1,len,.05,.06)}

const HOOD=[[.1,0],[.1,.12],[.35,.2],[.35,.3],[.95,.38],[.95,.62],[1.05,.68],[1.05,.82]];
function centre(k,c){const w=2*TX,z=FZ;
  // square columns, beam, name panel with a low gable
  for(const s of[-1,1])k.box(c.w,s*(TX-.45),.15,z-.45,.85,4.2,.85).box(c.w,s*(TX-.45),.15,z-.45,1,.4,1).box(c.w,s*(TX-.45),4.05,z-.45,.95,.1,.95).box(c.w,s*(TX-.45),4.2,z-.45,1,.15,1);
  k.box(c.w,0,4.35,z-.45,w,.72,.9).box(c.w,0,4.78,z+.06,w,.1,.16).box(c.w,0,4.95,z+.08,w,.17,.24).box(c.w,0,F1-.35,(z+CZ)/2,w,.3,z-CZ);
  k.box(c.w,0,5.12,z-.25,w-.1,1.18,.45).box(c.w,0,5.18,z+.0,w-1.9,.92,.06);for(const s of[-1,1]){k.box(c.w,s*(w/2-.4),5.12,z+.06,.34,1.1,.18);cone(k,c.w,s*(w/2-.4),6.28,z+.1,.72)}
  k.box(c.w,0,6.28,z-.15,w,.12,.72);k.add(c.t,gableTop(w+.1,.3,.78),0,6.4,z-.54);for(const s of[-1,1])k.box(c.w,s*(w/2-1.2),5.24,z+.04,.05,.82,.05);k.box(c.w,0,6.06,z+.04,w-2.35,.05,.05).box(c.w,0,5.22,z+.04,w-2.35,.05,.05);text(k,0,0,5.66,z+.045,4.3,.86);
  // open floors: back walls, slabs, balcony with crest
  for(const[y,h]of[[F1,F2-F1],[F2,TOP-F2]]){k.wall(c.w,0,y,CZ,w,h,[{x:-1.95,y:.75,w:1.25,h:1.75},{x:0,y:.05,w:1.3,h:2.45},{x:1.95,y:.75,w:1.25,h:1.75}],.35);pane(k,c,-1.95,y+.75,CZ,1.25,1.75);pane(k,c,1.95,y+.75,CZ,1.25,1.75);pane(k,c,0,y+.05,CZ,1.3,2.45,1);for(const s of[-1,1])wallLamp(k,c,s*1,y+2.35,CZ);k.box(c.k,0,y,(z+CZ)/2,w,.04,z-CZ-.3)}
  k.box(c.w,0,F2-.3,(z+CZ)/2,w,.3,z-CZ).box(c.w,0,F2-.3,z-.1,w,1.32,.3).box(c.w,0,F2+1.02,z-.08,w,.13,.46).box(c.w,0,F2-.32,z+.06,w,.12,.2).box(c.w,0,F2+.0,z+.06,w,.06,.1);
  for(const s of[-1,1]){for(const u of[-.68,.68])k.box(c.w,s*2.35+u,F2+.28,z+.07,.05,.52,.05);k.box(c.w,s*2.35,F2+.28,z+.07,1.4,.05,.05).box(c.w,s*2.35,F2+.78,z+.07,1.4,.05,.05)}crest(k,c.w,0,F2-.18,z+.06);
  // main cornice, recess with blocks, attic with flagpole
  k.box(c.w,0,TOP-.35,(z+CZ)/2,w,.5,z-CZ).box(c.w,0,TOP-.62,z-.2,w,.34,.35);k.mould(c.w,0,TOP,z-.1,w+1.1,HOOD).box(c.t,0,TOP+.8,z+.3,w+1.2,.06,1.3);
  k.box(c.w,0,TOP+.1,z-1.5,w,1.6,.4);for(const s of[-1,1])k.box(c.w,s*1,TOP+.8,z-1.1,.5,1,.5);k.box(c.w,0,14.85,z-.95,w,.3,1.1);k.box(c.w,0,15.15,z-.9,w,.36,1.2);flutes(k,c.w,0,15.17,z-.3,w-.1,.32,.05);k.box(c.t,0,15.51,z-.86,w,.1,1.36).box(c.t,0,15.6,z-1,w-.6,1.2,.8).box(c.w,0,16.8,z-1,w-.5,.22,.9);flutes(k,c.t,0,16.82,z-.55,w-.6,.18,.04);k.add(c.t,gableTop(w-.4,.35,.96),0,17.02,z-1.48);for(let i=-1;i<=1;i++)k.box(c.t,i*1.5,15.85,z-.59,1.2,.3,.03);pole(k,c,0,17.35,z-1,4);
  // ground-floor wall: doors to the banking hall, louvred gate, shop window
  k.wall(c.w,0,0,CZ,w,F1,[{x:-1.9,y:.16,w:1.7,h:3},{x:1.35,y:.95,w:3,h:2.5}],.35);for(let i=0;i<17;i++)k.add(c.v,new T.BoxGeometry(1.7,.09,.05),-1.9,.3+i*.17,CZ-.08,0,.5);k.box(c.i,-1.9,.16,CZ-.24,1.7,3,.04).box(c.v,-1.9,.16,CZ-.06,.07,3,.08);
  k.box(c.g,1.35,.95,CZ-.24,3,2.5,.04);for(const x of[-.1,.85,1.85,2.8])k.box(c.d,x,.95,CZ-.18,.07,2.5,.1);k.box(c.d,1.35,2.85,CZ-.18,3,.07,.1).box(c.w,1.35,.83,CZ+.06,3.25,.12,.26).box(c.l,0,4.98,16,1.2,.06,.2)}
function gableTop(w,h,d){const g=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(w/2,.1),new T.Vector2(0,h),new T.Vector2(-w/2,.1)]),{depth:d,bevelEnabled:false});return g}

// long open side on Jalan Shaik Adam, drawn facing +z then turned; x runs from the front tower to the back tower
function side(k,c){const L=2*TZ,dp=SX-CX,B=[-2,-1,0,1,2].map(i=>i*SB);k.at(SX,0,0,Math.PI/2,k=>{
  k.box(c.w,0,4.3,-.45,L,.75,.9).box(c.w,0,4.7,.05,L,.1,.14).box(c.w,0,4.98,.1,L,.14,.3).box(c.w,0,F1-.35,-dp/2,L,.35,dp).box(c.w,0,F1-.3,0,L,.32,.36);
  for(const x of PIERS){k.box(c.w,x,0,-.1,.78,5.6,1.1).box(c.w,x,0,-.4,1.5,4.3,.62).box(c.w,x,0,-.1,.92,.5,1.24).box(c.w,x,0,-.4,1.62,.36,.76).box(c.w,x,4.16,-.4,1.6,.14,.74).box(c.w,x,4.75,.0,.9,.14,1.24);for(const s of[-1,1])k.box(c.w,x+s*.2,.6,.48,.09,3.7,.05);
    k.box(c.w,x,F1,0,.8,1.05,.62).box(c.w,x,F1+1.05,0,.96,.12,.78);urn(k,c.w,x,F1+1.17,0);k.box(c.w,x,F2-.02,-.28,.42,TOP-F2,.42).box(c.w,x,TOP-.75,-.28,.56,.14,.56)}
  for(const x of B){const i=B.indexOf(x);lattice(k,c.w,x,F1,0,SB-.8);slotRail(k,c.w,x,F2+.02,-.02,SB);k.box(c.w,x,F2-.42,-dp/2,.3,.16,dp).box(c.w,x,TOP-.5,-dp/2,.3,.18,dp);
    // planters between the piers, except where people walk in
    if(i!=1&&i!=3){k.box(c.w,x,0,-.4,SB-1.5,.62,.55).box(c.w,x,.62,-.4,SB-1.4,.08,.65);for(let j=0;j<190;j++){const a=j*2.4,h=.68+((j*37)%23)/23*.42;k.add(c.n,new T.TetrahedronGeometry(.045+(j%4)*.012).scale(1,.4,1.9),x+((j*53)%89/89-.5)*(SB-1.7),h,-.4+((j*31)%17/17-.5)*.5,a,a*.7)}}
    k.box(c.l,x,F1-.41,-1.2,.5,.05,.5).box(c.l,x,F2-.36,-1.2,.36,.05,.36).box(c.l,x,TOP-.42,-1.2,.36,.05,.36)}
  k.box(c.w,0,F2-.35,-dp/2,L,.35,dp).box(c.w,0,F2-.36,.0,L,.4,.34).box(c.w,0,F2-.2,.12,L,.08,.14);
  k.box(c.k,0,F1,-dp/2,L,.03,dp-.3).box(c.k,0,F2,-dp/2,L,.03,dp-.3).box(c.w,0,TOP-.35,-dp/2,L,.5,dp).box(c.w,0,TOP-.6,-.25,L,.3,.4);
  k.mould(c.w,0,TOP,-.1,L+.1,HOOD).box(c.t,0,TOP+.8,.3,L+.1,.06,1.32);k.box(c.w,0,TOP+.1,-1.3,L,1,.4).mould(c.w,0,TOP+1,-1.15,L,[[.05,0],[.3,.08],[.55,.16],[.55,.36]]).box(c.v,0,TOP+1.34,-.85,L,.12,.6);
  for(const s of[-1,1])k.downpipe(s*(L/2-.12),F2+1.2,.12,TOP-F2-1.3,0xe4e1d8).downpipe(s*(L/2-.12),F1+1.1,.12,F2-F1-1.6,0xe4e1d8);
  // walls behind the walks: windows and doors in every bay
  for(const[y,h]of[[F1,F2-F1],[F2,TOP-F2]]){k.wall(c.w,0,y,-dp,L,h,B.flatMap(x=>[{x:x-1.35,y:.75,w:1.2,h:1.75},{x:x+.1,y:.05,w:1.1,h:2.45},{x:x+1.5,y:.75,w:1.2,h:1.75}]),.35);for(const x of B){pane(k,c,x-1.35,y+.75,-dp,1.2,1.75);pane(k,c,x+1.5,y+.75,-dp,1.2,1.75);pane(k,c,x+.1,y+.05,-dp,1.1,2.45,(x|0)%2?1:2);wallLamp(k,c,x-.6,y+2.3,-dp)}}
  k.aircon(-3.1,F2+.1,-dp,0).aircon(6.6,F1+.1,-dp,0)});
  // ground-floor wall and floor of the walk
  k.at(CX,0,0,Math.PI/2,k=>{const L2=CZ+TZ,o=(TZ-CZ)/2,H=B.flatMap((x,i)=>i%2?[{x:x-o,y:.16,w:1.9,h:3.1}]:[{x:x-o,y:1,w:2.4,h:2.2}]);k.wall(c.w,o,0,0,L2,F1,H,.35);B.forEach((x,i)=>{if(i%2){pane(k,c,x-.48,.16,0,.94,3.1,2);pane(k,c,x+.48,.16,0,.94,3.1,2);k.box(c.w,x,3.26,.05,2.4,.16,.2)}else{pane(k,c,x-.6,1,0,1.2,2.2);pane(k,c,x+.6,1,0,1.2,2.2);for(let j=0;j<=12;j++)k.box(c.i,x-1.15+j*.19,1,-.08,.02,2.2,.02);k.box(c.i,x,2,-.08,2.4,.03,.03)}});k.box(c.s,o,0,.02,L2,.3,.06)});
  // recessed way in under the back tower
  k.at(CX+.3,0,-(TZ+D)/2,Math.PI/2,k=>{k.wall(c.w,0,0,0,5.9,4.4,[{x:.35,y:.16,w:2.4,h:3},{x:-1.7,y:.16,w:.8,h:2.3}],.3);k.shutterGate(.35,.16,-.12,2.4,2.75,0x8b7d70);k.box(c.d,-1.7,.16,-.2,.8,2.3,.06).box(c.i,-1.45,1.2,-.14,.05,.14,.05)})}

function rest(k,c){
  // floors, steps, back walls of the open corner and the left tower
  k.box(c.s,0,0,16.4,2*W-.1,.13,2.9).box(c.s,8.5,0,-1,2.9,.13,33.4).box(c.k,0,.13,(CZ+D)/2-.1,2*W-.5,.03,D-CZ-.3).box(c.k,8.45,.13,-1.3,2.5,.03,32.6);
  k.wall(c.w,-(TX+W)/2,0,CZ,W-TX,5,[{x:.1,y:1.1,w:2.3,h:2.3}],.35);pane(k,c,-(TX+W)/2-.48,1.1,CZ,1.15,2.3);pane(k,c,-(TX+W)/2+.68,1.1,CZ,1.15,2.3);
  k.wall(c.w,(TX+CX)/2,0,CZ,CX-TX,5,[{x:0,y:.16,w:1.7,h:3}],.35);pane(k,c,(TX+CX)/2,.16,CZ,1.7,3,2);k.box(c.w,(TX+CX)/2,3.2,CZ+.06,2.2,.16,.24);wallLamp(k,c,TX+.45,2.3,CZ);
  k.box(c.w,CX-.17,4.6,TZ-.1,.3,.8,.2).box(c.c,-1.6,5.05,-1.5,16.6,.1,31).box(c.c,-1.6,F2-.1,-1.5,16.6,.1,31);
  // back wall on the lane: plain, with service pipes
  const x=(CX-3-W)/2,w=CX-3+W;k.at(x,0,-D+.3,Math.PI,k=>{const X=[-5,-1.7,1.7,5],Y=[[1.6,1.5],[F1+.9,1.75],[F2+.9,1.75]];k.wall(c.w,0,0,0,w,TOP+1,X.flatMap((q,i)=>Y.map(([y,h],j)=>i==1&&!j?{x:q,y:.05,w:1.3,h:2.5}:{x:q,y,w:1.3,h})),.35);X.forEach((q,i)=>Y.forEach(([y,h],j)=>{if(i==1&&!j){k.box(c.d,q,.05,-.2,1.3,2.5,.06).box(c.w,q,2.75,.3,1.9,.1,.7);return}pane(k,c,q,y,0,1.3,h);k.box(c.w,q,y+h+.12,.2,1.7,.09,.45);if(!j)for(let u=-3;u<=3;u++)k.box(c.i,q+u*.19,y,-.05,.022,h,.022)}));
    for(const y of[F1-.35,F2-.35])k.box(c.w,0,y,.05,w,.25,.12);k.box(c.t,0,TOP+1,-.1,w+.1,.18,.6).box(c.s,0,0,.02,w,.45,.08);for(const q of[-6.7,-3.3,3.4])k.downpipe(q,.1,.1,TOP-.2+(q>0?-3:0),0xe4e1d8);for(const[q,y]of[[-3.9,F1+.2],[.6,F1+.2],[.1,F2+.25],[3.6,F2+.25],[2.9,2.6]])k.aircon(q,y,.02);k.box(c.v,6.3,1.3,.1,.42,.6,.2).box(c.v,6.3,1.9,.05,.05,2.6,.05);k.box(c.l,-1.7,2.65,.4,.4,.07,.14)});
  // roof
  k.box(c.c,-1.5,TOP+.3,-1.3,16.9,.12,31.6).box(c.w,-W+.2,0,-1.5,.4,TOP+1,32).box(c.t,-W+.2,TOP+1,-1.5,.56,.16,32);k.box(c.w,-3.5,TOP+.4,-3,5,2.6,6).box(c.t,-3.5,TOP+3,-3,5.6,.16,6.6).box(c.d,-3.5,TOP+.42,.02,.95,2.1,.06);k.cyl(c.s,2.6,TOP+.9,-5,1,1.7,1,18).cyl(c.s,2.6,TOP+.9,-7.6,1,1.7,1,18).box(c.i,2.6,TOP+.42,-6.3,2,.5,4.6);
  for(let i=0;i<4;i++)k.box(c.v,1.4+i*1.4,TOP+.55,3,.95,.9,.5).add(c.i,new T.CylinderGeometry(.32,.32,.04,14),1.4+i*1.4,TOP+1,3.27,0,Math.PI/2);
  // floodlights on the hoods, cable along the side
  for(const q of[-6.75,6.75])for(const u of[-1.2,0,1.2])k.box(c.i,q+u,5.72,D+.35,.05,.14,.05).add(c.i,new T.BoxGeometry(.3,.2,.12),q+u,5.92,D+.35,0,-.7).add(c.l,new T.BoxGeometry(.24,.02,.14),q+u,5.99,D+.27,0,-.7);
  k.wire([SX+.45,F1-.45,TZ],[SX+.45,F1-.45,-TZ],.02,0,0x2a2c2c)}

// plain modern office tower next door: pale cladding and blue glass, no name on it
function office(k,c,lite){const H=31,h2=20.5,x1=-W-.05,xm=-W-13.2,x0=BL+.05,z=16.9,zb=-17.6,hw=x1-xm,lw=xm-x0;
  k.box(c.w,(x1+xm)/2,5.2,(z+zb)/2-.4,hw,H-5.2,z-zb-.8).box(c.w,(xm+x0)/2,5.2,(z+zb)/2-.4,lw,h2-5.2,z-zb-.8).box(c.w,(x1+x0)/2,0,(z+zb)/2-1.6,x1-x0,5.2,z-zb-3.2);
  if(lite){k.add(c.b,new T.PlaneGeometry(8.4,23.5),xm+5.2,17.6,z+.05).add(c.b,new T.PlaneGeometry(7.4,13),xm-5,13.2,z+.05);return}
  // cladding panels with open joints
  for(const[a,b,t]of[[xm+9.4,x1,H],[xm,xm+1,H]]){for(let y=5.4;y<t-.2;y+=1.55)for(let i=0,n=b-a>2?2:1;i<n;i++)k.box(c.a,a+(i+.5)*(b-a)/n,y,z-.3,(b-a)/n-.03,1.51,.55)}
  for(let i=0;i<8;i++)for(const y of[29.4,30.2])k.box(c.a,xm+1+(i+.5)*1.05,y,z-.3,1.02,.77,.55);
  for(let y=5.4;y<h2;y+=1.55){k.box(c.a,x0+.5,y,z-.3,.97,1.51,.55);k.box(c.a,xm-.45,y,z-.3,.87,1.51,.55)}for(let i=0;i<7;i++)k.box(c.a,x0+1+(i+.5)*1.16,19.7,z-.3,1.13,1.3,.55);
  const wall=(a,b,y0,y1)=>{const n=Math.round((b-a)/1.2),r=Math.round((y1-y0)/1.3);k.box(c.b,(a+b)/2,y0,z-.33,b-a,y1-y0,.3);for(let i=0;i<=n;i++)k.box(c.i,a+i*(b-a)/n,y0,z-.15,.06,y1-y0,.09);for(let j=0;j<=r;j++)k.box(c.i,(a+b)/2,y0+j*(y1-y0)/r,z-.15,b-a,.05,.07)};wall(xm+1,xm+9.4,6.2,29.35);wall(x0+1,xm-.9,6.2,19.7);
  // street level: pale fascia, columns, glass set back
  k.box(c.v,(x1+x0)/2,4.6,z-.1,x1-x0,1.55,.9).box(c.a,(x1+x0)/2,6.12,z-.1,x1-x0,.12,1).box(c.v,(x1+x0)/2,4.55,z-1.8,x1-x0,.1,3).box(c.s,(x1+x0)/2,0,z-1.5,x1-x0,.3,3.2).box(c.s,(x1+x0)/2,0,z+.25,x1-x0,.15,.5);
  k.box(c.b,(x1+x0)/2,.3,z-3.12,x1-x0-.6,4.2,.06);for(let i=0;i<=16;i++)k.box(c.v,x0+.3+i*(x1-x0-.6)/16,.3,z-3.05,.09,4.2,.12);k.box(c.v,(x1+x0)/2,2.9,z-3.05,x1-x0-.6,.09,.1);for(let i=0;i<5;i++)k.box(c.a,x0+.5+i*(x1-x0-1)/4,.3,z-.5,.75,4.3,.75);for(let i=0;i<4;i++)k.box(c.l,x0+3+i*5.6,4.5,z-1.7,1.2,.05,.3);
  k.rail(c.v,x1-3.2,.3,z-.1,5,.95).rail(c.v,x0+4,.3,z-.1,6,.95);
  // side wall over the bank: joints, a few vents; back and roof gear
  for(let y=16;y<H;y+=3.1)k.box(c.a,x1,y,(z+zb)/2-.4,.05,.05,z-zb-.9);for(let i=1;i<6;i++)k.box(c.a,x1,16,z-.8-i*5.6,.05,H-16,.05);for(const y of[18,21.1,24.2,27.3])for(const q of[-9,-11.6])k.box(c.g,x1,y,q,.08,1.3,1.6).box(c.a,x1+.02,y-.1,q,.2,.1,1.8);
  k.at((x1+x0)/2,0,zb,Math.PI,k=>{for(let y=3;y<19;y+=3.3)for(let i=-3;i<=3;i++)k.box(c.g,i*3.1,y,0,1.7,1.5,.08).box(c.v,i*3.1,y,.05,.05,1.5,.05).box(c.w,i*3.1,y-.12,.08,1.9,.12,.2);for(let y=22;y<30;y+=3.3)for(let i=-3;i<=-1;i++)k.box(c.g,i*3.1-.6,y,0,1.7,1.5,.08).box(c.w,i*3.1-.6,y-.12,.08,1.9,.12,.2);k.box(c.s,0,0,.04,x1-x0,.6,.1);for(const q of[-10.8,-1.2,6])k.downpipe(q,.1,.1,19);for(const[q,y]of[[-7.8,6],[-4.6,9.3],[1.6,6],[4.7,12.6],[7.8,9.3]])k.aircon(q,y,.02);k.shutterGate(9.8,.05,.05,2.6,2.7,0x8b7d70)});
  k.box(c.w,xm+6,H,-9,7,3.6,8).box(c.a,xm+6,H+3.6,-9,7.4,.2,8.4).box(c.w,(x1+xm)/2,H,z-.55,hw,.9,.5).box(c.w,x1-.2,H,(z+zb)/2,.4,.9,z-zb-1).box(c.w,xm+.2,H,(z+zb)/2,.4,.9,z-zb-1);for(const u of[-1.6,0,1.6])k.cyl(c.v,xm+5.2+u,H+.9,z-1,.05,3.4+u*.4,.03,6);
  k.box(c.w,(xm+x0)/2,h2,z-.55,lw,.8,.5).box(c.w,x0+.2,h2,(z+zb)/2,.4,.8,z-zb-1);for(let i=0;i<3;i++)k.box(c.v,x0+3+i*2,h2+.1,2,1.4,1.3,1.4).cyl(c.i,x0+3+i*2,h2+1.4,2,.5,.06,.5,14)}

export function build(){const k=new Kit(),c=C();towers(k,c);centre(k,c);side(k,c);rest(k,c);office(k,c);for(const[x,y,z,s,n]of[[4.4,15.05,18.4,1.8,1],[8.9,15.8,17.9,1.6,2],[9.95,15.8,13,1.6,3],[-8.4,14.95,18.3,1.6,4],[-2.4,TOP+.86,18.3,1.5,5],[10.5,TOP+.86,3.2,1.5,6],[10.4,TOP+.86,-7.4,1.7,7],[5.1,5.58,18.5,1.3,8],[10.3,5.58,15.9,1.3,9]])weeds(k,x,y,z,s,n);return k.done()}
export function far(){const k=new Kit(),c=C(),P=(x,y,z,w,h,r=0,m=c.q)=>k.add(m,new T.PlaneGeometry(w,h),x,y+h/2,z,r);
  k.box(c.w,-1.45,0,-1.45,17,TOP+1,32.6).box(c.w,0,4.4,16,2*TX,1.9,2.4).box(c.w,0,F2-.3,16,2*TX,1.3,2.4).box(c.w,0,TOP,16.4,8,.8,3.6).box(c.t,0,14.9,16.3,2*TX,2.3,1.2);
  for(const[x,z,w,d]of[[6.65,14.6,6.3,5.8],[-6.65,14.6,6.3,5.8],[6.95,-14.6,5.7,5.9]])k.box(c.w,x,4.2,z,w,11.1,d).box(c.w,x,15.3,z,w+.5,.55,d+.5).box(c.t,x,15.85,z,w-.9,1,d-.9);
  for(const[x,z]of[[9,16.9],[4.3,17],[-4.3,17],[-9,16.9],[9.2,12.2],[9.2,-12.2],...PIERS.map(z=>[9.1,z])])k.box(c.w,x,0,z,1.4,4.4,1.3);
  k.box(c.w,8.3,4.4,0,2.5,2,2*TZ).box(c.w,8.3,F2-.3,0,2.5,1.3,2*TZ).box(c.w,8.8,TOP,0,3.4,.8,2*TZ);
  for(const y of[6,9.7])for(const x of[-6.65,6.65])P(x,y,17.56,3.4,2.4);for(const z of[14.6,-14.6])for(const y of[6,9.7])P(9.86,y,z,3.4,2.4,Math.PI/2);office(k,c,1);return k.done(false)}
