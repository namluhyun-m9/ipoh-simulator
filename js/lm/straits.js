// Straits Trading Building (1907), now a bank: Italian Renaissance block with a campanile corner tower, and the shop row that shares its street block.
// Local axes: +z = north, the front on Jalan Dato Maharajalela; +x = west, the tower corner; the shop row runs away to -x.
import {Kit,mat,T} from './kit.js';import {lime,pane,weeds} from './old.js';import {min,step,abs,mix,float} from 'three/tsl';
export const info={id:'straits',name:'Straits Trading Building',cat:'bank',x:393.4,z:47.55,ry:2.857,hide:25,clear:24,label:24,
  solid:[[.85,-1.35,22.9,29.9],[-32.85,0,44.5,26.7],...[-10.4,-5.6,-.6,4.4].map(x=>[x,16,.9,.9]),...[-10.35,-5.6,.15,5.9].map(z=>[14.65,z,.9,.9]),[14.55,-15.9,1,1],[9.95,15.8,1.2,1.2],[14.4,15.8,1.3,1.3],[14.4,11.3,1.2,1.2]],enter:[-3.1,17.8]};
const HP=Math.PI/2,ZF=16.35,XW=15,TW=5.6,VD=2.75,XE=-10.6,RX0=-58.1,RX1=-10.6,
 // deep shade in the three open veranda floors, and under the five-foot way of the shop row
 DIM=['sr',({x,y,z})=>{const own=step(XE,x),h=mix(y.div(4.8),mix(y.sub(5.2).div(4.4),y.sub(10).div(3.6),step(9.9,y)),step(5,y)).clamp(0,1).mul(.38).add(.66),e=min(float(XW).sub(x),float(ZF).sub(z)),r=min(x.sub(RX0),float(ZF).sub(abs(z)));
  return e.sub(.5).div(2.1).clamp(0,1).mul(own).mul(step(y,13.7)).mul(h).mul(.58).max(r.sub(.45).div(2.4).clamp(0,1).mul(own.oneMinus()).mul(step(y,3.92)).mul(h).mul(.6)).oneMinus()}],
 CREAM=()=>lime(0xeee7d2,{age:.24,ledges:[4.72,9.7,13.1],foot:.8,dim:DIM}),WHITE=()=>lime(0xf6f5f0,{age:.42,ledges:[4.7,9.66,13.68,18.85],foot:.7,dim:DIM}),GL=()=>pane({tone:0xcfc6b0,share:.36,cell:2.2,storey:4.85,base:.95,glow:.55}),RED=()=>mat.flat(0x8f1f1f,.55),BAL=()=>mat.flat(0x23332c,.5),GREY=()=>mat.stone(0xa9a496),ROOF=()=>mat.tile(0x7d4636),DARK=()=>mat.wood(0x4a3a2a),
 ROW=[()=>lime(0xe8cf96,{age:.62,ledges:[3.95,8.1,12.4],foot:1,dim:DIM}),()=>lime(0xc9d6cc,{age:.62,ledges:[3.95,8.1,12.4],foot:1,dim:DIM}),()=>lime(0xefe8da,{age:.5,ledges:[3.95,8.1,12.4],foot:1,dim:DIM})];
const MET=()=>mat.flat(0x2a2c2c,.8),PALE=()=>mat.flat(0xd8d6cc,.6),GLOW=()=>mat.lamp(0xffd9a0),FT=()=>mat.floorTile(0xc9bfa6,0x6d5a4c,0x39524d);
// iron window grille with small scrolls
function grille(k,x,y,w,h,z=-.12){const m=MET(),n=Math.round(w/.17);for(let i=0;i<=n;i++)k.box(m,x-w/2+i*w/n,y,z,.025,h,.025);for(const v of[.08,h*.5,h-.08])k.box(m,x,y+v,z,w,.035,.035);for(let i=0;i<n;i++)k.add(m,new T.TorusGeometry(.06,.011,3,8),x-w/2+(i+.5)*w/n,y+h*.5+.09,z)}
function pend(k,x,y,z,l=.5){const m=MET();k.box(m,x,y-l,z,.025,l,.025).cyl(m,x,y-l-.06,z,.17,.1,.04,8).cyl(GLOW(),x,y-l-.34,z,.15,.28,.19,8)}
// boxes are written straight into one array per material, much faster to build than thousands of small geometries
const F=[[1,0,0,[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[-1,0,0,[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[0,1,0,[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[0,-1,0,[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],[0,0,1,[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[0,0,-1,[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],ORD=[3,4,5,3,5,6];
class Fast extends Kit{constructor(){super();this.q=new Map()}
  box(m,x,y,z,w,h,d,ry=0){if(ry)return super.box(m,x,y,z,w,h,d,ry);let l=this.q.get(m);if(!l)this.q.set(m,l={p:[],n:[]});const e=this.X.elements;y+=h/2;w/=2;h/=2;d/=2;for(const f of F){const a=e[0]*f[0]+e[4]*f[1]+e[8]*f[2],b=e[1]*f[0]+e[5]*f[1]+e[9]*f[2],c=e[2]*f[0]+e[6]*f[1]+e[10]*f[2];for(const o of ORD){const v=f[o],X=x+v[0]*w,Y=y+v[1]*h,Z=z+v[2]*d;l.p.push(e[0]*X+e[4]*Y+e[8]*Z+e[12],e[1]*X+e[5]*Y+e[9]*Z+e[13],e[2]*X+e[6]*Y+e[10]*Z+e[14]);l.n.push(a,b,c)}}return this}
  done(s){this.X=new T.Matrix4();for(const[m,l]of this.q){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));this.add(m,g)}return super.done(s)}}
const rings={};
// curved half-oval band, and a wall with one oval-headed opening running down to its foot
function oval(k,m,x,y,z,rx,ry,t,d){const K='o'+[rx,ry,t,d],g=rings[K]??=(()=>{const s=new T.Shape();s.absellipse(0,0,rx+t,ry+t,0,Math.PI,false,0);s.absellipse(0,0,rx,ry,Math.PI,0,true,0);s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12})})();k.add(m,g,x,y,z)}
function ovalWall(k,m,x,y,z,len,h,w,spring,rise,th=.45){const s=new T.Shape(),a=len/2,b=w/2;s.moveTo(-a,0);s.lineTo(-b,0);s.lineTo(-b,spring);s.absellipse(0,spring,b,rise,Math.PI,0,true,0);s.lineTo(b,0);s.lineTo(a,0);s.lineTo(a,h);s.lineTo(-a,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:14});g.translate(0,0,-th);k.add(m,g,x,y,z)}
// flat lintel whose ends curve down to the capitals
function lintel(k,m,x,y,z,w,h,th=.4){const s=new T.Shape(),a=w/2;s.moveTo(-a,0);s.quadraticCurveTo(-a+.12,.3,-a+.42,.32);s.lineTo(-a+.5,.42);s.lineTo(a-.5,.42);s.lineTo(a-.42,.32);s.quadraticCurveTo(a-.12,.3,a,0);s.lineTo(a,h);s.lineTo(-a,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false,curveSegments:5});g.translate(0,0,-th);k.add(m,g,x,y,z)}
// pilaster capital with two rows of leaves
function cap(k,x,y,z,w=.42){const W=WHITE();k.box(W,x,y,z,w+.06,.08,.5).box(W,x,y+.08,z,w,.3,.44).box(W,x,y+.38,z,w+.24,.1,.66);const g=new T.ConeGeometry(.075,.22,4);for(const e of[-1,0,1]){k.add(W,g,x+e*w*.36,y+.2,z+.25,0,.35);k.add(W,g,x+e*w*.42,y+.33,z+.28,0,2.6)}}
const TOP=[[.1,0],[.16,.14],[.34,.22],[.4,.4],[.4,.46]],BASE=[[.1,0],[.14,.1],[.34,.2],[.4,.3],[.4,.42]],BUD=[[.16,0],[.2,.05],[.12,.12],[.2,.24],[.21,.36],[.14,.46],[.16,.5],[.08,.6],[.02,.66]];
// machicolated corbel row between piers
function corbels(k,x,y,z,len,h=.55){const W=WHITE(),n=Math.max(3,Math.round(len/.46));for(let i=0;i<n;i++){const X=x-len/2+(i+.5)*len/n;k.box(W,X,y+h*.45,z+.1,.2,h*.55,.36).box(W,X,y,z+.02,.16,h*.5,.2)}k.box(W,x,y+h,z+.1,len,.08,.42)}
function finial(k,x,y,z){const W=WHITE();k.box(W,x,y,z,.62,1.35,.55).box(W,x,y+1.35,z,.74,.1,.67).lathe(W,x,y+1.45,z,BUD,10)}
// full-height white pier on a bay line
function pier(k,x,f=1){const W=WHITE(),z=-.2;k.box(GREY(),x,0,z,.92,.3,1.02).box(W,x,.3,z,.84,.45,.94).box(W,x,.75,z,.7,3.2,.8).box(W,x,4.72,z+.05,.86,.62,1).box(W,x,5.34,z+.03,.8,.75,.9).box(W,x,6.09,z+.03,.88,.1,.98).box(W,x,6.19,z,.66,3.5,.76).box(W,x,9.66,z+.04,.82,.42,.96).box(W,x,10.08,z,.64,3.4,.74).box(W,x,13.42,z+.06,.84,.72,1.02);if(f)finial(k,x,14.14,-.12)}
// one veranda bay of three open floors, b wide; its back wall stands VD behind
function bay(k,b,o={}){const W=WHITE(),C=CREAM(),c=b-.68,p=c/2-.2,ow=c-.2,r=ow/2;
  // ground: capitals carry a curved lintel, red fascia above
  for(const e of[-1,1]){k.box(C,e*p,0,-.22,.4,2.95,.5).box(W,e*p,0,-.22,.5,.5,.6);cap(k,e*p,2.95,-.22,.4);k.box(C,e*p,5.3,-.22,.4,3.05,.5);cap(k,e*p,8.3,-.22,.4)}
  lintel(k,C,0,3.43,-.02,c,1.4);lintel(k,C,0,8.78,-.02,c,.95);lintel(k,W,0,8.72,.02,c-.1,.12,.5);
  // first floor: dark bottle balusters between white rails
  const n=Math.round((c-.8)/.27),g=new T.LatheGeometry([[.05,0],[.09,.14],[.045,.36],[.075,.52]].map(q=>new T.Vector2(q[0],q[1])),6);k.box(W,0,5.3,-.12,c,.14,.34).box(W,0,5.96,-.12,c,.16,.4);for(let i=0;i<n;i++)k.add(BAL(),g,-(c-.8)/2+(i+.5)*(c-.8)/n,5.44,-.12);
  // second floor: wide moulded arch, light iron rail with a scroll panel
  ovalWall(k,C,0,10,-.02,c,3.5,ow,1.75,Math.min(1.25,r),.45);oval(k,W,0,11.75,-.02,r-.02,Math.min(1.25,r)-.02,.16,.12);oval(k,W,0,11.75,-.02,r+.14,Math.min(1.25,r)+.14,.09,.2);for(const e of[-1,1])k.box(W,e*(r+.06),10.05,.03,.2,1.7,.12).box(W,e*(r+.03),11.68,.03,.34,.12,.24);
  const I=PALE();k.box(I,0,10.92,-.25,ow,.06,.07).box(I,0,10.14,-.25,ow,.04,.04);for(let i=0,m=Math.round(ow/.15);i<=m;i++){const x=-r+i*ow/m;if(Math.abs(x)>.42)k.box(I,x,10.14,-.25,.022,.8,.022)}for(const e of[-1,1]){k.box(I,e*.42,10.14,-.25,.04,.8,.04);for(const v of[10.36,10.74])k.add(I,new T.TorusGeometry(.15,.017,3,12),e*.19,v,-.25)}k.add(I,new T.TorusGeometry(.09,.017,3,10),0,10.55,-.25);
  corbels(k,0,13.12,-.02,c);
  // parapet that sweeps up to the posts
  const pp=(m,d,lo,z)=>{const s=new T.Shape(),a=c/2+.05;s.moveTo(-a,lo);s.lineTo(-a,1.15);s.lineTo(-a+.2,1.15);s.quadraticCurveTo(-a+.3,.78,-a+.75,.72);s.lineTo(a-.75,.72);s.quadraticCurveTo(a-.3,.78,a-.2,1.15);s.lineTo(a,1.15);if(lo){s.lineTo(a,1.02);s.lineTo(a-.14,1.02);s.quadraticCurveTo(a-.25,.66,a-.72,.6);s.lineTo(-a+.72,.6);s.quadraticCurveTo(-a+.25,.66,-a+.14,1.02);s.lineTo(-a,1.02)}else s.lineTo(a,0);s.closePath();k.add(m,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:5}),0,14.1,z)};pp(C,.26,0,-.3);pp(W,.42,1.15,-.38);
  if(o.noback)return;
  // back wall of the verandas
  const z=-VD,F=PALE(),i=o.i||0;for(const[y,h,w]of[[6,2.3,1.35],[10.75,2,1.3]]){k.box(GL(),0,y,z+.03,w,h-.2,.05);const ry=y<8?.28:w/2,sp=y+h-ry;k.add(GL(),new T.CircleGeometry(1,14,0,Math.PI).scale(w/2,ry,1),0,sp,z+.062);oval(k,W,0,sp,z,w/2,ry,.13,.12);for(const e of[-1,1])k.box(W,e*(w/2+.06),y,z+.05,.14,sp-y,.12).box(F,e*(w/2-.04),y,z+.08,.08,sp-y,.05);
    k.box(W,0,y-.12,z+.1,w+.5,.12,.26).box(F,0,sp-.05,z+.08,w,.08,.06).box(F,0,y,z+.08,.08,sp-y,.06);for(const e of[-1,1])k.box(F,e*w/4,y,z+.075,.04,h-ry*.5,.04);for(let j=1;j<4;j++)k.box(F,0,y+j*(sp-y)/4,z+.075,w,.035,.04);
    if(y>8)for(let j=1;j<6;j++)if(j!=3)k.add(F,new T.BoxGeometry(w/2,.03,.04),Math.cos(j*Math.PI/6)*w/4,sp+Math.sin(j*Math.PI/6)*w/4,z+.08,0,0,j*Math.PI/6)}
  pend(k,0,4.7,-1.4,.4);pend(k,0,9.6,-1.4,.4);pend(k,0,13.4,-1.4,.4)}
// tower elevation: broad white corner piers, soft panels between them
function towerFace(k,low){const C=CREAM(),W=WHITE(),pw=1.2,ow=TW-2*pw,a=TW/2,p=ow/2-.2;
  if(low){for(const e of[-1,1]){const x=e*(a-pw/2);k.box(GREY(),x,0,-pw/2,pw+.16,.35,pw+.16).box(W,x,.35,-pw/2,pw+.08,.5,pw+.08).box(W,x,.85,-pw/2,pw,13,pw).box(W,x,9.68,-pw/2,pw+.16,.12,pw+.16);
      for(const y of[0,5.3])k.box(C,e*p,y,-.35,.4,y?3.05:2.95,.5);cap(k,e*p,2.95,-.35,.4);cap(k,e*p,8.3,-.35,.4);k.box(W,e*p,0,-.35,.5,.5,.6)}
    for(const y of[3.43,8.78]){lintel(k,C,0,y,-.12,ow,y<5?1.4:.95);k.box(W,0,y+.12,-.05,.42,.8,.36).box(C,0,y+.24,.1,.2,.5,.1).box(W,0,y+.02,-.05,.3,.12,.3)}
    k.box(W,0,5.3,-.2,ow,.86,.24).box(W,0,6.1,-.18,ow,.12,.38).box(C,0,5.45,-.09,ow-.5,.5,.05);
    // paired arches on a middle column
    const q=ow/4;k.wall(C,0,10.05,-.12,ow,3.4,[-1,1].map(e=>({x:e*(q-.02),y:.85,w:1.12,h:2.1,arch:1})),.4);k.box(W,0,10.8,-.1,ow,.12,.5);for(const e of[-1,1]){oval(k,W,e*(q-.02),12.44,-.12,.56,.56,.16,.12);k.box(W,e*(q-.02),10.2,-.12,1.15,.5,.08)}for(const x of[-ow/2+.12,0,ow/2-.12])k.box(C,x,10.92,-.1,.26,1.2,.4),cap(k,x,12.0,-.1,.24);
    for(const y of[5.2,10]){k.box(C,0,y,-1.95,TW-3.3,4.4,.2).box(GL(),0,y+1.5,-1.83,.75,.8,.04).box(W,0,y+1.38,-1.78,1,.1,.16).box(W,0,y+2.3,-1.8,.95,.08,.12);for(const e of[-1,0,1])k.box(PALE(),e*.37,y+1.5,-1.8,.05,.8,.05);k.box(PALE(),0,y+1.88,-1.8,.75,.05,.05);pend(k,.7,y+3.4,-1.2,.3)}}
  else k.box(W,0,13.4,-.3,TW,.6,.5);
  // upper stage
  k.box(C,0,13.9,-.45,TW-.3,5.3,.5);for(const e of[-1,1])k.box(W,e*(a-pw/2),13.8,-pw/2,pw,5.5,pw);
  const n=5;k.box(W,0,14,-.14,ow,1.5,.12);for(let i=0;i<n-1;i++)oval(k,W,-ow/2+(i+1)*ow/n,14.85,-.1,.2,.2,.09,.14);for(let i=0;i<n;i++){const x=-ow/2+(i+.5)*ow/n;k.box(W,x,14.2,-.02,.13,.62,.16).box(W,x,14.75,.0,.24,.1,.24).box(W,x,14.1,-.02,.2,.1,.2)}k.box(W,0,15.28,.0,ow,.18,.28);
  // round window
  k.add(W,new T.TorusGeometry(.98,.13,6,28),0,17,-.18);k.add(W,new T.TorusGeometry(.82,.08,5,28),0,17,-.14);k.add(GL(),new T.CircleGeometry(.84,28),0,17,-.17);for(let i=-2;i<=2;i++){const h=2*Math.sqrt(.7-(i*.3)**2);k.box(PALE(),i*.3,17-h/2,-.15,.035,h,.03).box(PALE(),0,16.98+i*.3,-.15,h,.035,.03)}
  corbels(k,0,18.3,-.16,ow,.5);
  k.mould(W,0,4.72,0,TW+.4,[[.12,0],[.2,.12],[.3,.3],[.44,.4],[.44,.58]]);k.mould(W,0,9.68,0,TW+.3,BASE);if(low)k.mould(W,0,13.42,0,TW+.12,[[.04,0],[.1,.1],[.1,.2]]);k.mould(W,0,15.42,0,TW+.3,[[.05,0],[.1,.08],[.18,.14],[.18,.24]]);k.mould(W,0,18.85,0,TW+.9,[[.06,0],[.14,.16],[.18,.32],[.42,.5],[.48,.8],[.62,.92],[.62,1.05]]);
  if(low){k.box(RED(),0,3.92,.1,TW+.36,.78,.2).box(PALE(),0,3.88,.1,TW+.4,.05,.24);sign(k,8,0,4.31,.205,2.3,.5);sign(k,7,0,13.36,.04,3.1,.66);for(const e of[-1,1])k.box(PALE(),e*(a-.6),14.05,.18,.32,.2,.24).box(GLOW(),e*(a-.6),14.26,.18,.24,.02,.18).box(MET(),e*(a-.6),13.95,.1,.05,.12,.3)}}
// pair of shallow-arched lights under a hood that follows both arches, sill at y
function hood(k,x,y,s=1){const W=WHITE(),G=mat.stone(0xc9c8c2),w=1.25*s;k.box(G,x,y,-.02,2*w+.3,1.35,.08);k.box(GL(),x,y+.1,.0,2*w+.05,1.2,.07);for(const e of[-1,1]){k.add(G,new T.CircleGeometry(1,14,0,Math.PI).scale(w/2+.1,.62,1),x+e*w/2,y+1.3,.03);k.add(GL(),new T.CircleGeometry(1,14,0,Math.PI).scale(w/2-.06,.42,1),x+e*w/2,y+1.3,.045);oval(k,W,x+e*w/2,y+1.3,0,w/2,.52,.2,.24);oval(k,W,x+e*w/2,y+1.3,0,w/2+.18,.7,.14,.36);k.box(W,x+e*(w+.17),y-.05,.13,.32,1.36,.32).box(W,x+e*(w+.17),y-.12,.17,.42,.14,.4)}
  k.box(W,x,y+1.28,.12,.24,.3,.24).box(W,x,y-.2,.16,2*w+1,.16,.44).box(W,x,y-.32,.1,2*w+.75,.14,.3).box(PALE(),x,y+1.27,.05,2*w,.07,.05);for(let i=0;i<=3;i++)k.box(PALE(),x-w+.03+i*(2*w-.06)/3,y+.08,.05,.07,1.22,.06);
  for(let i=0;i<3;i++){const X=x-w+(i+.5)*2*w/3,o=[.7,.25,.5][(i+(x*3|0)&3)%3];k.at(X,y+1.2,.08,0,q=>{const g=new T.BoxGeometry(2*w/3-.12,.62,.04);g.translate(0,-.31,0);q.add(PALE(),g,0,0,0,0,-o);const h=new T.BoxGeometry(2*w/3-.24,.48,.05);h.translate(0,-.31,0);q.add(GL(),h,0,0,.004,0,-o)})}}
const names=['KEDAI BUKU','RESTORAN','KEDAI JAHIT','PEJABAT','KOPITIAM','KEDAI GUNTING','PERCETAKAN','STRAITS TRADING','STRAITS TRADING',''],cols=['#24513f','#8e2f24','#274769','#5b4326','#7a5a16','#3b3f45','#5b2440','#f6f4ee','#8f1f1f','#fff'];
const signs=()=>mat.picture('straitsSigns',512,1280,(c)=>{names.forEach((n,i)=>{c.fillStyle=cols[i];c.fillRect(0,i*128,512,128);c.fillStyle=i==7?'#8f1f1f':'#f3e8c8';if(i<7){c.strokeStyle='#e0c88a';c.lineWidth=5;c.strokeRect(10,i*128+10,492,108)}c.textAlign='center';c.textBaseline='middle';c.font=i>6?'bold 88px Arial,sans-serif':'bold 66px Georgia,serif';c.fillText(n,256,i*128+68,460)})});
const sign=(k,i,x,y,z,w,h)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+.94)/10+u.getY(j)*.088);k.add(signs(),g,x,y,z)};
// one two-storey shop, u wide, facing +z at z=0, five-foot way 3 m deep
// national and Perak state flags, drawn plainly
const flags=()=>mat.picture('straitsFlags',256,256,c=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#c8102e';c.fillRect(0,i*128/14,256,128/14+.5)}c.fillStyle='#10226b';c.fillRect(0,0,128,128*8/14);c.fillStyle='#fc0';c.beginPath();c.arc(46,37,26,0,7);c.fill();c.fillStyle='#10226b';c.beginPath();c.arc(56,37,22,0,7);c.fill();c.fillStyle='#fc0';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?8:18;c.lineTo(80+Math.sin(a)*r,37-Math.cos(a)*r)}c.fill();['#fff','#f7c600','#161616'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,128+i*128/3,256,43)})});
const shelf=()=>mat.picture('straitsShelf',512,256,c=>{c.fillStyle='#3a291c';c.fillRect(0,0,512,256);let q=7;const R=()=>(q=q*16807%2147483647)/2147483647,P=['#a5402f','#d8b25a','#3f6a63','#e6dcc2','#5a7391','#7b4a2c','#c9775a','#8d9a5a'];for(let y=0;y<4;y++){c.fillStyle='#21160f';c.fillRect(0,y*64,512,58);for(let x=6;x<506;){const w=6+R()*20,h=22+R()*28;c.fillStyle=P[R()*8|0];c.fillRect(x,y*64+58-h,w-1.5,h);c.fillStyle='rgba(255,245,220,.45)';c.fillRect(x+2,y*64+58-h*.7,w-5,h*.18);x+=w+(R()<.12?14:0)}c.fillStyle='#6b4a30';c.fillRect(0,y*64+58,512,6)}});
// one shop, u wide, facing +z at z=0, five-foot way 3 m deep; tall = a third storey, as on the white corner block
function shop(k,u,i,plain,end=0,tall=0){const C=tall?ROW[2]():ROW[i%3](),W=WHITE(),G=GREY(),S=mat.wood([0x2f5a4a,0x5b4030][i%2]),H=[-1,1].map(e=>({x:e*u*.23,y:.95,w:1.15,h:2.25,arch:tall}));
  const floor=(up)=>{k.wall(C,0,4,0,u,4.9,H,.4);for(const h of H){k.box(GL(),h.x,4.95,-.3,1.15,2.25,.04).box(W,h.x,4.83,.05,1.5,.12,.3).box(W,h.x,4.95,-.24,.06,2.25,.08).box(W,h.x,6.6,-.24,1.15,.06,.08).box(W,h.x,5.75,-.24,1.15,.04,.06);
      if(tall){oval(k,W,h.x,6.62,0,.575,.575,.14,.12);k.box(W,h.x,7.1,.02,.2,.3,.22)}else k.mould(W,h.x,7.3,0,1.55,[[.06,0],[.2,.12],[.24,.22]]);
      if(!tall)for(const e of[-1,1])if(plain)k.box(S,h.x+e*.29,4.95,-.08,.55,2.25,.06);else k.at(h.x+e*.6,4.95,.03,e*-.45,q=>{q.box(S,e*.28,0,0,.55,2.25,.05);for(let j=0;j<7;j++)q.box(S,e*.28,.2+j*.28,.03,.42,.09,.05)})}
    for(const e of[-1,1])k.box(W,e*(u/2-.2),4.3,.04,.36,4.1,.12);k.box(W,0,7.62,.02,.62,.42,.06);for(let j=0;j<4;j++)k.box(MET(),0,7.68+j*.09,.05,.5,.035,.03);if((i+up)%2)k.aircon(0,plain?5.6:4.95,.02)};
  floor(0);if(tall)k.at(0,4.3,0,0,()=>floor(1));
  k.box(C,0,3.45,-.2,u,.56,.4);for(const e of[-1,1])k.box(C,e*(u/2-.24),0,-.25,.48,3.5,.5).box(G,e*(u/2-.24),0,-.25,.56,.4,.58).box(W,e*(u/2-.24),3.1,-.25,.6,.14,.6);
  k.mould(W,0,3.95,0,u,[[.05,0],[.16,.1],[.18,.22]]);if(tall)k.mould(W,0,8.3,0,u,[[.06,0],[.16,.1],[.2,.22]]);
  k.at(0,tall?4.3:0,0,0,()=>{k.mould(W,0,8.3,0,u,[[.08,0],[.3,.16],[.42,.3],[.42,.42]]);k.dentils(W,0,8.12,.02,u-.5,0,.1);k.box(MET(),0,8.72,.45,u,.13,.14);k.box(C,0,8.9,-.18,u,.75,.3).box(W,0,9.65,-.18,u,.12,.42);
    if(!tall&&i%3==0)k.add(C,new T.CylinderGeometry(1.3,1.3,.3,18,1,false,-HP,Math.PI).rotateX(-HP),0,9.65,-.18);if(!tall&&i%3==2)k.gable(C,0,9.7,-.18,3.4,.95,.3);for(const e of[-1,1])k.box(W,e*(u/2-.22),8.9,-.18,.44,1.2,.46)});
  sign(k,i%7,0,3.73,.09,u*.62,.5);k.box(DARK(),0,3.44,.03,u*.62+.12,.58,.1);k.box(MET(),u/2-.52,.2,.03,.09,tall?12.4:8.1,.09);
  // walkway and shopfront
  const f=i%3,bw=end?u-3:u,bx=end*1.5,o=bw*.76,K=DARK();k.box(FT(),0,.14,-1.55,u,.015,3);k.box(G,0,0,.2,u,.12,.5).box(MET(),0,0,.62,u,.04,.3);
  k.at(bx,0,-3,0,q=>{q.wall(C,0,0,0,bw,3.95,[{x:0,y:.15,w:o,h:2.75}],.3).box(W,0,3,.02,o+.3,.12,.12).box(G,0,.14,.02,bw,.4,.06);
    for(let j=0;j<5;j++)q.box(MET(),-o/2+(j+.5)*o/5,3.3,.01,o/5-.2,.28,.03);
    if(f==0){q.shutterGate(0,.15,-.08,o,2.7).box(PALE(),o*.2,1.4,.02,.32,.42,.01).box(PALE(),-o*.15,1.7,.02,.5,.2,.01)}
    else{const g=new T.PlaneGeometry(o+1,2.7),a=Math.max(1.6,o*.5);q.add(shelf(),g,0,1.5,-2.5).add(shelf(),new T.PlaneGeometry(2.2,2.7),-o/2-.3,1.5,-1.4,HP).add(shelf(),new T.PlaneGeometry(2.2,2.7),o/2+.3,1.5,-1.4,-HP).box(W,0,3,-1.4,o+1,.1,2.6).box(FT(),0,0,-1.4,o+1,.15,2.6).box(GLOW(),0,2.9,-1.3,1.1,.07,.12);
      if(f==1){q.box(K,o*.22,.15,-1.2,a*.7,.95,.5).box(W,o*.22,1.1,-1.2,a*.76,.05,.6).box(K,-o*.28,.15,-.5,.9,.75,.6).add(shelf(),new T.PlaneGeometry(.84,.68),-o*.28,.52,-.19);for(const e of[-1,1])for(let j=0;j<2;j++)q.box(K,e*(o/2-.18-j*.1),.15,-.12+j*.12,.36,2.7,.05)}
      else{for(let j=0;j<4;j++)if(j!=1&&j!=2)q.at(-o/2+(j+.5)*o/4,.15,-.1,0,t=>{t.box(K,0,0,0,o/4-.04,2.7,.06).box(GL(),0,1.1,.03,o/4-.3,1.35,.03);t.box(K,0,.15,.03,o/4-.3,.7,.05).box(K,0,1.75,.05,o/4-.3,.04,.03)});
        for(const e of[-1,1]){const x=e*o*.24;q.cyl(W,x,.86,.95,.42,.05,.42,14).cyl(K,x,.15,.95,.07,.7,.05,8).cyl(K,x,.15,.95,.25,.04,.2,8);for(const w of[0,2.1,4.2]){const sx=x+Math.cos(w)*.68,sz=.95+Math.sin(w)*.62;q.cyl(K,sx,.55,sz,.17,.05,.17,10).cyl(K,sx,.15,sz,.13,.4,.05,6)}}}}});
  pend(k,0,3.9,-1.5,.35);if(!plain&&f!=1)k.pot(u*.34,.15,-2.6,.85);if(f==1&&!plain)k.awning(mat.wood([0x2f5a4a,0x5b4030][i%2]),0,3.4,0,u-1,1.2,.45);
  k.box(W,0,3.9,-1.6,u,.1,3.1)}
export function build(){const k=new Fast(),C=CREAM(),W=WHITE(),G=GREY(),R=ROOF();
  // front: four veranda bays, then the tower on the street corner
  const fb=(XW-TW-XE)/4,wing=(q,len,xs)=>{q.mould(W,0,4.72,0,len,[[.12,0],[.2,.12],[.3,.3],[.44,.4],[.44,.58]]);q.dentils(W,0,4.75,.1,len,0,.14);q.mould(W,0,9.68,0,len,BASE);q.mould(W,0,13.7,0,len,TOP);q.box(RED(),0,3.92,.27,len,.78,.14).box(PALE(),0,3.88,.27,len,.05,.18)};
  k.at((XE+XW-TW)/2,0,ZF,0,q=>{const len=4*fb;wing(q,len);for(let i=0;i<4;i++){pier(q,-len/2+i*fb+(i?0:.36));q.at(-len/2+(i+.5)*fb,0,0,0,t=>bay(t,fb,{i}))}sign(q,8,-len/2+.6*fb,4.31,.345,2.3,.5);sign(q,8,-len/2+2.5*fb,4.31,.345,2.3,.5);
    // two flags on slanting poles
    for(const[j,x]of[[0,-.5*fb],[1,.45*fb]])q.at(x,6.1,.1,0,t=>{t.add(PALE(),new T.CylinderGeometry(.03,.03,2.6,6),0,1.1,.7,0,.6);const g=new T.PlaneGeometry(1.5,.8,6,1),p=g.attributes.position,u=g.attributes.uv;for(let v=0;v<p.count;v++){const X=p.getX(v)+.75;p.setXYZ(v,Math.sin(X*3+j)*.12,1.75-X*.92+p.getY(v)*.25,1.35+p.getY(v)*.62);u.setY(v,u.getY(v)*.5+(j?0:.5))}g.computeVertexNormals();const h=g.clone();h.index.array.reverse();t.add(flags(),g).add(flags(),h)})});
  // west wing on the lane: four wide bays and one narrow end bay
  const wl=32.7-TW,nb=4.1,wb=(wl-nb)/4;
  k.at(XW,0,-ZF+wl/2,HP,q=>{wing(q,wl);for(let i=0;i<4;i++){q.at(-wl/2+(i+.5)*wb,0,0,0,t=>bay(t,wb,{i:i+1}));pier(q,-wl/2+(i+1)*wb)}q.at(wl/2-nb/2-.2,0,0,0,t=>bay(t,nb-.4,{i:2}));sign(q,8,-wl/2+1.5*wb,4.31,.345,2.3,.5);sign(q,8,wl/2-1.5*wb,4.31,.345,2.3,.5)});
  // south end: the veranda turns the corner for one tall narrow bay, with paired piers and spikes
  k.at(XW-1.5,0,-ZF,Math.PI,q=>{q.at(-.05,0,0,0,t=>bay(t,2.9,{noback:1}));wing(q,3);q.box(W,-1.12,0,-.45,.76,14.1,.9);pier(q,-1.12);pier(q,1.5)});
  k.box(RED(),XW-.13,3.92,-ZF+.13,.95,.78,.95);
  // tower
  k.at(XW-TW/2,0,ZF-TW/2,0,q=>{for(const[a,l]of[[0,1],[HP,1],[Math.PI,0],[-HP,0]])q.at(Math.sin(a)*TW/2,0,Math.cos(a)*TW/2,a,t=>towerFace(t,l));q.box(W,0,13.5,0,TW-1,.3,TW-1);
    q.box(W,0,19.84,0,TW+1.7,.12,TW+1.7).hip(R,0,19.98,0,TW+.6,TW+.6,1.75,.75);for(const e of[0,1,2,3])q.at(0,0,0,e*HP,t=>{const a=TW/2+1.05;for(let i=0;i<34;i++)t.add(R,new T.CylinderGeometry(.06,.06,.26,5),-a+(i+.5)*2*a/34,20.02,a-.05,0,HP);const L2=Math.hypot(a,a,1.75),g=new T.CylinderGeometry(.09,.09,L2,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-a,1.75,-a).normalize()));t.add(R,g,a/2,20.88,a/2)});q.cyl(MET(),1,21,1,.03,2.2,.015,6)});
  // floors and ceilings of the verandas
  for(const[y,h]of[[4.8,.4],[9.7,.35],[13.6,.3]]){k.box(W,(XE+XW)/2,y,ZF-VD/2-.1,XW-XE-.6,h,VD+.1).box(W,XW-VD/2-.1,y,-VD/2,VD+.1,h,32.7-VD-.6)}
  k.box(FT(),(XE+XW)/2,0,ZF-VD/2,XW-XE,.16,VD+.2).box(FT(),XW-VD/2,0,-VD/2,VD+.2,.16,32.7-VD);k.box(G,(XE+XW)/2,0,ZF+.3,XW-XE+.4,.15,.5).box(G,XW+.3,0,0,.5,.15,33.4).box(MET(),(XE+XW)/2,.01,ZF+.75,XW-XE,.04,.28).box(MET(),XW+.75,.01,0,.28,.04,32.7);
  for(let i=0;i<40;i++)k.box(i%2?MET():W,XE+(i+.5)*(XW-XE+1.4)/40,0,ZF+1.15,(XW-XE+1.4)/40,.2,.28);
  // hall walls behind the verandas, with a lit entrance
  const zi=ZF-VD,xi=XW-VD,dx=XE+1.5*fb;
  k.wall(C,(XE+xi)/2,0,zi,xi-XE,14,[0,1,2,3].map(i=>({x:XE+(i+.5)*fb-(XE+xi)/2,y:i==1?.001:.95,w:i==1?2.4:1.9,h:i==1?3.5:2.5,arch:1})).filter(o=>o.x+1<(xi-XE)/2),.3).at(xi,0,(zi-ZF)/2,HP,q=>q.wall(C,0,0,0,zi+ZF,14,[0,1,2,3].map(i=>({x:(zi-ZF)/2-(ZF-TW-(i+.5)*wb),y:.95,w:1.9,h:2.5,arch:1})),.3));k.box(C,XE+.18,0,ZF-VD/2,.36,14,VD);
  const wd=DARK(),win=(q,w,y,h)=>{const s=y+h-w/2;q.box(GL(),0,y,-.1,w,h-w/2,.05).add(GL(),new T.CircleGeometry(w/2,16,0,Math.PI),0,s,-.07);oval(q,W,0,s,0,w/2,w/2,.15,.1);q.box(W,0,y-.12,.08,w+.4,.12,.24).box(wd,0,y,-.04,.09,h-.1,.07).box(wd,0,s,-.04,w,.09,.07).box(wd,0,y+.75,-.04,w,.05,.05);for(const e of[-1,1])q.box(wd,e*w/4,y,-.045,.045,h-w*.3,.05).box(wd,e*(w/2-.04),y,-.04,.09,h-w/2,.07);for(let j=1;j<6;j++)q.add(wd,new T.BoxGeometry(w/2,.035,.05),Math.cos(j*Math.PI/6)*w/4,s+Math.sin(j*Math.PI/6)*w/4,-.045,0,0,j*Math.PI/6);grille(q,0,y,w-.12,h-w/2-.05,.03)};
  for(const i of[0,2,3])k.at(XE+(i+.5)*fb,0,zi,0,q=>win(q,1.9,.95,2.5));for(let i=0;i<4;i++)k.at(xi,0,ZF-TW-(i+.5)*wb,HP,q=>win(q,1.9,.95,2.5));
  k.at(dx,0,zi,0,q=>{for(const e of[-1,1])q.at(e*1.2,0,-.2,e*1.25,t=>{t.box(wd,-e*.56,.16,0,1.12,2.2,.07);for(const v of[.32,1.3])t.box(wd,-e*.56,v,0,.78,v<1?.8:.9,.12);t.box(PALE(),-e*.98,1.15,.08,.05,.3,.06)});q.box(wd,0,2.34,-.2,2.4,.12,.16);oval(q,W,0,2.3,0,1.2,1.2,.16,.1);for(let j=1;j<8;j++)q.add(wd,new T.BoxGeometry(1.15,.04,.06),Math.cos(j*Math.PI/8)*.58,2.35+Math.sin(j*Math.PI/8)*.58,-.2,0,0,j*Math.PI/8);
    q.box(FT(),0,0,-2.8,6.4,.15,5).box(W,0,4,-2.8,6.4,.1,5).box(C,0,0,-5.3,6.4,4,.2).box(C,-3.2,0,-2.8,.2,4,5).box(C,3.2,0,-2.8,.2,4,5).box(wd,0,.15,-3.9,4.8,1.1,.6).box(W,0,1.25,-3.9,5,.07,.8);for(let j=-2;j<=2;j++)q.box(wd,j*1.05,1.32,-4.1,.06,1,.06);q.box(wd,0,2.3,-4.1,4.8,.08,.1).box(PALE(),0,2.5,-5.17,2.6,.9,.04);for(const e of[-1,1])q.box(GLOW(),e*1.4,3.92,-2.6,.9,.08,.3);
    q.box(G,0,.0,VD+.75,3,.1,.7)});
  // cash machines, notice frames, cameras, plants
  for(const x of[-.6,.25])k.box(mat.flat(0x55585a,.6,.4),x-.1,.16,zi+.2,.7,1.75,.42).box(GLOW(),x-.1,1.2,zi+.42,.36,.26,.02).box(MET(),x-.1,1,zi+.46,.42,.06,.12).box(PALE(),x-.1,1.6,zi+.42,.6,.18,.02);
  for(const x of[-5.3,4.6])k.box(wd,x,1.3,zi+.04,.7,.95,.06).box(PALE(),x,1.36,zi+.08,.6,.83,.02);k.pot(dx-1.9,.16,zi+.5,1).pot(dx+1.9,.16,zi+.5,1);for(const z of[4,-9])k.box(PALE(),xi+.1,4.3,z,.35,.12,.12);
  // south wall on the back lane: bare white wall, tall piers, hooded double windows, small stair lights
  const x0=XW-3,sw=x0-XE,sb=sw/3;k.at((x0+XE)/2,0,-ZF,Math.PI,q=>{q.box(W,0,0,-.2,sw,14.1,.4).box(G,0,0,.02,sw,.55,.1).box(G,0,0,.5,sw,.06,.9).box(W,0,14.1,-.2,sw,.75,.3).box(W,0,14.85,-.2,sw,.12,.46).box(W,0,13.95,.02,sw,.14,.14);
    for(let i=0;i<3;i++){const c=-sw/2+(i+.5)*sb;if(i)q.box(W,-sw/2+i*sb,0,.1,.8,14.1,.5),finial(q,-sw/2+i*sb,14.14,-.1);
      for(const y of[6.3,10.7]){hood(q,c+.7,y,y>9?1:1.12);q.box(GL(),c-2.45,y+.75,-.0,1.05,.5,.06).box(W,c-2.45,y+.6,.1,1.45,.12,.3).box(W,c-2.45,y+1.25,.04,1.25,.08,.12);for(const e of[-1,0,1])q.box(PALE(),c-2.45+e*.5,y+.75,.02,.05,.5,.05)}
      if(i==1){q.box(mat.wood(0x5b4030),c+.7,.06,.02,1.7,2.6,.08);for(const e of[-1,1])for(const v of[.3,1.4])q.box(mat.wood(0x5b4030),c+.7+e*.42,v,.05,.6,.95,.06);q.box(W,c+.7,2.7,.5,2.3,.12,1.1).box(G,c+.7,0,.4,2,.12,.8);pend(q,c+2.1,2.9,.2,.1)}else{hood(q,c+.7,1.75,1.12);grille(q,c+.7,1.8,2.4,1.25,.32)}
      q.box(G,c-2.45,2.3,.02,.6,.4,.05).box(PALE(),c-1.35,.1,.1,.1,13.7,.1);for(const v of[2.4,5.6,9.2,12.6])q.box(MET(),c-1.35,v,.08,.2,.06,.16);if(i)q.aircon(c+2.75,i%2?10.2:5.6,.02);q.box(MET(),c+2.9,.9,.1,.5,.7,.2)}
    q.box(MET(),-sw/2+.3,.2,.07,.04,13.4,.04);for(const x of[2.9,3.8])q.cyl(mat.wood(0x2f5a4a),x,.06,.7,.27,.95,.31,12).cyl(MET(),x,1,.7,.33,.07,.33,12);q.wire([-sw/2,4.9,.35],[sw/2,4.7,.35],.18,0,0x2a2c2c)});
  // wall above the neighbours, roof behind the parapet, tank and cooling units
  k.box(W,XE+.2,0,-VD/2,.4,14.6,32.7-VD).box(G,XE+.2,14.6,-VD/2,.5,.1,32.7-VD);k.box(G,.7,13.9,-1.4,22.4,.16,29.4);k.at(.6,14.06,-3.5,HP,q=>q.hip(R,0,0,0,23,17.5,2.1,.2));for(const z of[-3,-1.6])k.box(PALE(),-9,14.06,z,.8,1,.9).cyl(MET(),-9,15.06,z,.3,.05,.3,12);
  // shop row on the same block
  const N=7,u=(RX1-RX0)/N,E=5,v=32.7/E,cx=(RX0+RX1)/2;
  // the last two houses at the Jalan Sultan Yusuf corner are a storey higher
  const TX=RX0+2*u,tw=TX-RX0,lw=RX1-TX,lx=(RX1+TX)/2,tx=(RX0+TX)/2;
  for(let i=0;i<N;i++){k.at(RX1-(i+.5)*u,0,ZF,0,q=>shop(q,u,i,0,i==N-1?1:0,i>N-3));k.at(RX1-(i+.5)*u,0,-ZF,Math.PI,q=>shop(q,u,i+2,1,i==N-1?-1:0,i>N-3))}
  for(let i=0;i<E;i++)k.at(RX0,0,ZF-(i+.5)*v,-HP,q=>shop(q,v,i+(i>2?4:3),0,i==0?-1:i==E-1?1:0,1));
  k.box(G,cx,0,0,RX1-RX0+.3,.14,33).box(ROW[2](),lx,4,0,lw,4.6,31.9).box(G,lx,8.7,0,lw,.12,31.8).box(ROW[2](),tx+.2,4,0,tw-.4,9,31.9).box(G,tx+.1,13,0,tw-.6,.12,31.8);
  for(let i=0;i<4;i++)k.window(TX+.02,9.6,-11+i*7.2,1.1,1.8,{frame:W,ry:HP});k.box(MET(),TX+.05,8.8,1,.1,4.2,.1);
  for(const s of[1,-1]){k.hip(R,lx,8.85,s*8.2,lw-1,13.8,3.1,.25);k.box(R,lx,11.95,s*8.2,lw-14,.16,.34);for(let i=1;i<N-2;i++)k.box(ROW[2](),RX1-i*u,8.7,s*15.3,.28,1.15,1.3)}k.at(tx,13.15,0,HP,q=>{q.hip(R,0,0,0,29,tw-3,2.6,.3);q.box(R,0,2.6,0,29-tw+3,.16,.34)});
  for(const[x,z]of[[-20,0],[-35,.3]])k.cyl(PALE(),x,8.8,z,.7,1.4,.65,14);k.wire([RX0-.2,7.9,ZF+.5],[-36,7.8,ZF+.5],.2,0,0x2a2c2c).wire([-36,7.8,ZF+.5],[RX1,8,ZF+.5],.25,0,0x2a2c2c);
  for(const[x,y,z,n]of[[-9.9,5.3,16.5,1],[3.1,10.12,16.55,2],[14.9,13.75,-12,3],[-24.5,8.75,16.6,5],[-45.1,13.05,16.6,4],[-30.4,3.98,16.55,6]])weeds(k,x,y,z,1.5,n);
  return k.done()}
export function far(){const k=new Kit(),C=CREAM(),W=WHITE(),R=ROOF(),g=GL(),bx=(XE+XW)/2,bw=XW-XE,tx=RX0+6.8,lx=(RX1+RX0+13.6)/2,lw=RX1-RX0-13.6;
  k.box(W,bx,0,0,bw,14.8,32.7).box(W,bx,4.75,0,bw+.8,.5,33.5).box(W,bx,9.7,0,bw+.6,.35,33.3).box(W,bx,13.7,0,bw+.8,.45,33.5).box(RED(),bx,3.92,0,bw+.7,.78,33.4);
  k.at(XW-TW/2,0,ZF-TW/2,0,q=>{q.box(W,0,14.8,0,TW,4.6,TW).box(W,0,19.2,0,TW+1.3,.75,TW+1.3).hip(R,0,19.95,0,TW+.6,TW+.6,1.75,.75);q.add(g,new T.CircleGeometry(.9,12),0,17,TW/2+.03).add(g,new T.CircleGeometry(.9,12),TW/2+.03,17,0,HP)});
  const D=mat.flat(0x55585a,.6,.4),V=mat.flat(0x858783,.95),pl=(m,x,y,w,h,side)=>k.add(m,new T.PlaneGeometry(w,h),side?XW+.06:x,y+h/2,side?x:ZF+.06,side?HP:0),fb=(XW-TW-XE)/4,wb=5.75;
  for(let i=0;i<5;i++){const x=i<4?XE+(i+.5)*fb:XW-TW/2,z=ZF-TW-(i+.5)*wb+(i>3?.8:0),w=i<4?fb-1.4:2.6,v=i<4?wb-1.4:2.6;for(const[y,h]of[[.1,3.6],[6.1,2.9],[10.9,1.9]]){pl(V,x,y,w,h);pl(V,z,y,v,h,1)}k.box(W,x+fb/2,14.8,ZF-.3,.5,1.2,.5).box(W,XW-.3,14.8,z-wb/2+(i>3?.9:0),.5,1.2,.5)}
  k.box(ROW[2](),lx,0,0,lw,9.6,32.7).box(ROW[2](),tx,0,0,13.6,13.8,32.7).box(D,(RX0+RX1)/2,.1,0,RX1-RX0-.6,3.3,32.85).box(D,RX0,.1,0,.1,3.3,32).box(g,(RX0+RX1)/2,5.2,0,RX1-RX0-2,1.6,32.8);
  k.hip(R,lx,9.6,8.2,lw-1,13.8,2.4,.2).hip(R,lx,9.6,-8.2,lw-1,13.8,2.4,.2).at(tx,13.8,0,HP,q=>q.hip(R,0,0,0,29,10.6,2,.3));return k.done(false)}
