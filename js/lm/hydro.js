// Perak Hydro building (1930s), now the power company's office, on the corner of Jalan Dato Maharajalela.
// +z = Jalan Dato Maharajalela, -x = the long arcaded side, the cut corner between them carries the bowed balconies, +x = party wall.
import {Kit,mat,T} from './kit.js';
const X1=9.85,XL=-9.8,ZF=17.7,ZB=-17.7,XA=-2.8,ZC=11.85; // party wall, long side, front, back, the two ends of the cut corner
const BL=Math.hypot(XA-XL,ZF-ZC),BR=Math.atan2(-(ZF-ZC),XA-XL),BX=(XA+XL)/2,BZ=(ZF+ZC)/2; // cut corner: length, turn, middle
const RB=2.875,ZO=-1.725,AH=Math.asin(2.3/RB); // bowed balcony: radius, centre, half angle
const TOP=4.85,F1=5.5,F2=9.6,FR=12.75,CO=13.5,RF=14.2,CH=.46; // band, floors, frieze, cornice, roof; course height
const bev=(x,z)=>[BX+x*Math.cos(BR)+z*Math.sin(BR),BZ-x*Math.sin(BR)+z*Math.cos(BR)];
export const info={id:'hydro',name:'Perak Hydro Building',cat:'civic',x:329.8,z:-22.4,ry:-.2818,hide:8,clear:19,label:21,
  solid:[[.025,-2.95,19.65,29.5],[3.525,14.8,12.65,5.8],[...bev(0,-2.35),BL,4.7,BR],[...bev(2.75,1),1,.6,BR]],enter:[3.07,19.6]};
const C=()=>({w:mat.plaster(0xf0efe9,.26),j:mat.flat(0x26282c,.85),k:mat.plaster(0x44474e,.12),s:mat.stone(0xa5a19a),g:mat.glass(0x2a3438,.5),f:mat.flat(0x23262a,.5,.2),v:mat.flat(0xdcdbd4,.55),i:mat.flat(0x2a2c2c,.8),t:mat.floorTile(0x9a9c98,0x74797b,0x5c666c),b:mat.flat(0x37506b,.6),d:mat.wood(0x4a3122),l:mat.lamp(0xffe2b4),r:mat.flat(0x8f979a,.5,.5),a:mat.plaster(0xd9d6cb,.7),br:mat.flat(0x9c8450,.45,.6)});

// ---- outline and mouldings that follow it, with proper mitred corners ----
const bow=n=>Array.from({length:n+1},(_,i)=>{const a=AH*(1-2*i/n);return bev(RB*Math.sin(a),ZO+RB*Math.cos(a))});
const street=n=>[[X1,ZF],[XA,ZF],...bow(n),[XL,ZC],[XL,ZB],[X1,ZB]];
const norm=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l]};
function offset(P,o){return P.map((p,i)=>{const a=i?norm(P[i-1],p):norm(p,P[1]),b=i<P.length-1?norm(p,P[i+1]):a,q=o/(1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*q,p[1]+(a[1]+b[1])*q]})}
function sweep(k,m,P,y,prof,caps=true){const V=[],N=[],rows=prof.map(p=>offset(P,p[0]));
  const tri=(a,b,c,n)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],d=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];V.push(...a,...(d<0?[...c,...b]:[...b,...c]));N.push(...n,...n,...n)};
  const pt=(j,i)=>[rows[j][i][0],prof[j][1],rows[j][i][1]];
  for(let j=0;j<prof.length-1;j++){const a=prof[j+1][0]-prof[j][0],u=prof[j+1][1]-prof[j][1],l=Math.hypot(a,u);if(l<1e-6)continue;for(let i=0;i<P.length-1;i++){const s=norm(P[i],P[i+1]),n=[s[0]*u/l,-a/l,s[1]*u/l];tri(pt(j,i),pt(j,i+1),pt(j+1,i+1),n);tri(pt(j,i),pt(j+1,i+1),pt(j+1,i),n)}}
  if(caps)for(const i of[0,P.length-1]){const q=i?P.length-2:1,l=Math.hypot(P[i][0]-P[q][0],P[i][1]-P[q][1]),n=[(P[i][0]-P[q][0])/l,0,(P[i][1]-P[q][1])/l];for(const f of T.ShapeUtils.triangulateShape(prof.map(p=>new T.Vector2(p[0],p[1])),[]))tri(pt(f[0],i),pt(f[1],i),pt(f[2],i),n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return k.add(m,g,0,y,0)}
const poly=(k,m,P,y,h)=>{const g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1]))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return k.add(m,g,0,y,0)};
const FRONT=(k,fn)=>k.at((X1+XA)/2,0,ZF,0,fn),CORNER=(k,fn)=>k.at(BX,0,BZ,BR,fn),SIDE=(k,fn)=>k.at(XL,0,(ZC+ZB)/2,-Math.PI/2,fn),BACK=(k,fn)=>k.at((X1+XL)/2,0,ZB-.03,Math.PI,fn);
const HF=(X1-XA)/2,HS=(ZC-ZB)/2,PF=[-3.925,-.425,3.075],ED=HS-4.5,PS=2*ED/6; // half lengths; arch centres; colonnade of six bays

// ---- ground floor: white blocks with dark joints that bend and fan round each arch ----
function rustic(k,c,cx,x0,x1,r,spring,n){const g=.028,D=.72,H=TOP-spring,st=Math.PI/2/(n+.5),blk=p=>k.add(c.w,new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:D,bevelEnabled:false}),cx,spring,-D);
  k.wall(c.j,(x0+x1)/2,0,-.05,x1-x0,TOP,[{x:cx-(x0+x1)/2,y:0,w:2*r+.1,h:spring+r+.05,arch:1}],D-.1);
  for(const s of[-1,1]){const E=s>0?x1-cx:cx-x0,f=p=>blk(s>0?p:p.map(q=>[-q[0],q[1]]).reverse());
    for(let y=spring;y>.26;y-=CH){const b=Math.max(.02,y-CH);f([[r,b-spring+g],[E,b-spring+g],[E,y-spring-g],[r,y-spring-g]])}
    for(let j=0;j<n;j++){const a=j*st+(j?g/r:0),b=(j+1)*st-g/r,Y0=j*CH+g,Y1=j==n-1?H:(j+1)*CH-g,q=[];for(let i=4;i>=0;i--){const t=a+(b-a)*i/4;q.push([r*Math.cos(t),Math.max(j?-1:g,r*Math.sin(t))])}
      if(j)q.push([Y0/Math.tan(a),Y0]);q.push([E,Y0],[E,Y1],[Y1/Math.tan(b),Y1]);f(q)}}
  const t=n*st+g/r,q=[];for(let i=0;i<=4;i++){const u=t+(Math.PI-2*t)*i/4;q.push([r*Math.cos(u),r*Math.sin(u)])}q.reverse();q.push([H/Math.tan(t),H],[-H/Math.tan(t),H]);k.at(0,0,.07,0,()=>blk(q));
  for(const[a,b]of[[x0,cx-r],[cx+r,x1]])k.box(c.w,(a+b)/2,-.3,-.33,b-a+.06,.5,.86);
}
// upper pier in the same banded stonework
function pier(k,c,x,w,z=-.1,d=.6,y1=FR){k.box(c.j,x,F1,z-d/2-.02,w-.09,y1-F1,d-.05);const n=Math.round((y1-F1)/CH),h=(y1-F1)/n;for(let i=0;i<n;i++)k.box(c.w,x,F1+i*h+.028,z-d/2,w,h-.056,d)}
const column=(k,c,x,z,y0=F1,y1=FR,r=.28)=>{const h=y1-y0,p=[[r*1.32,.2],[r*1.32,.28],[r*1.15,.33],[r*1.08,.42],[r,.46]];for(let i=1;i<=6;i++)p.push([r*(1-.14*(i/6)**1.7),.46+(h-.95)*i/6]);p.push([r*.98,h-.46],[r*.98,h-.4],[r*.86,h-.38],[r*.86,h-.26],[r*1.12,h-.17],[r*1.2,h-.14]);k.lathe(c.w,x,y0,z,p,18).box(c.w,x,y0,z,r*2.8,.2,r*2.8).box(c.w,x,y1-.14,z,r*2.7,.14,r*2.7)};
// dark lattice railing of crossed bars
function lattice(k,m,x,y,z,w,h=.92){k.box(m,x,y,z,w,.12,.13).box(m,x,y+h-.11,z,w,.11,.17);const n=Math.max(1,Math.round(w/.86)),q=w/n,hh=h-.23,a=Math.atan2(q,hh),l=Math.hypot(q,hh);for(let i=0;i<=n;i++)k.box(m,x-w/2+Math.min(w-.04,Math.max(.04,i*q)),y+.1,z,.08,hh+.04,.1);for(let i=0;i<n;i++)for(const s of[-1,1])k.add(m,new T.BoxGeometry(.07,l-.05,.06),x-w/2+(i+.5)*q,y+.12+hh/2,z+s*.012,0,0,s*a)}
// painted steel window set back in its opening; z = face of the wall
function win(k,c,x,y,z,w,h,cols=3,rows=4,m=c.v,sill=true,back=.24){k.box(c.g,x,y,z-back,w,h,.03);for(const s of[-1,1])k.box(m,x+s*(w/2-.035),y,z-back+.04,.07,h,.08);k.box(m,x,y,z-back+.04,w,.07,.08).box(m,x,y+h-.07,z-back+.04,w,.07,.08);
  for(let i=1;i<cols;i++)k.box(m,x-w/2+i*w/cols,y,z-back+.035,.045,h,.05);for(let i=1;i<rows;i++)k.box(m,x,y+i*h/rows,z-back+.035,w,i==rows-1?.08:.035,.05);if(sill)k.box(c.w,x,y-.12,z+.04,w+.26,.12,.24);
  const q=Math.abs(Math.sin(x*12.9+y*7.7+w*31))*10%1;if(q>.3)k.box(c.v,x,y+h*(q>.65?.5:.72),z-back+.018,w-.1,h*(q>.65?.48:.26),.006);
  if(q<.45){const sw=w/cols,sh=h/rows;k.at(x-w/2+(q<.2?.5:cols-.5)*sw,y+(rows-1)*sh,z-back+.05,0,k=>{k.add(m,new T.BoxGeometry(sw,sh,.03),0,sh*.46,.14,0,-.45)})}}
// window behind a square grid of bars, as in the corner arch
function grille(k,c,x,y,z,w,h){k.box(c.g,x,y,z-.2,w,h,.03);for(const s of[-1,1])k.box(c.f,x+s*(w/2+.02),y-.06,z-.02,.12,h+.12,.22);k.box(c.f,x,y+h-.02,z-.02,w+.1,.12,.22).box(c.f,x,y-.08,z-.02,w+.1,.12,.22).box(c.f,x,y,z-.1,.1,h,.08);const n=Math.round(w/.24),q=Math.round(h/.24);for(let i=1;i<n;i++)k.box(c.br,x-w/2+i*w/n,y,z-.04,.016,h,.016);for(let i=1;i<q;i++)k.box(c.br,x,y+i*h/q,z-.03,w,.016,.016)}
function door(k,c,x,y,z,w,h,m=c.f){k.box(c.g,x,y+.05,z-.2,w,h-.05,.03);for(const s of[-1,0,1])k.box(m,x+s*(w/2-.05),y,z-.15,s?.1:.13,h,.09);k.box(m,x,y+h-.1,z-.15,w,.1,.09).box(m,x,y,z-.15,w,.24,.07).box(m,x,y+h*.76,z-.15,w,.08,.09).box(m,x,y+1,z-.15,w,.07,.07);for(const s of[-1,1])k.box(c.br,x+s*.12,y+.95,z-.08,.03,.4,.04)}
const bulk=(k,c,x,y,z)=>k.cyl(c.f,x,y-.07,z,.17,.07,.17,14).cyl(c.l,x,y-.13,z,.11,.07,.14,14);
const pipe=(k,c,x,z,y0,y1)=>{k.cyl(c.w,x,y0,z,.055,y1-y0,.055,8);for(let y=y0+.5;y<y1;y+=1.7)k.box(c.w,x,y,z-.02,.17,.05,.15)};
const hopper=(k,c,x,y,z)=>k.add(c.w,new T.CylinderGeometry(.15,.07,.26,4),x,y,z,Math.PI/4);

// wreath with ribbon on the corner stonework
function wreath(k,c,x,y,z){k.add(c.k,new T.TorusGeometry(.36,.06,7,26),x,y,z+.05);for(let i=0;i<26;i++){const a=i/26*Math.PI*2;for(const s of[-1,1])k.add(c.k,new T.ConeGeometry(.045,.15,5),x+Math.cos(a)*(.36+s*.045),y+Math.sin(a)*(.36+s*.045),z+.1,0,0,a+s*.5)}
  for(const a of[0,.5,1,1.5])k.at(x+Math.cos(a*Math.PI)*.36,y+Math.sin(a*Math.PI)*.36,z+.09,0,q=>q.add(c.k,new T.BoxGeometry(.2,.1,.12),0,0,0,0,0,a*Math.PI));
  for(const s of[-1,1]){k.add(c.k,new T.BoxGeometry(.34,.1,.07),x+s*.26,y+.47,z+.05,0,0,s*.12).add(c.k,new T.BoxGeometry(.2,.08,.06),x+s*.48,y+.52,z+.04,0,0,s*.3).add(c.k,new T.BoxGeometry(.09,.36,.06),x+s*.06,y-.56,z+.05,0,0,s*.14)}}
const arc=(k,m,r0,r1,y,h,a=AH,n=24)=>{const s=new T.Shape();s.absarc(0,0,r1,Math.PI/2-a,Math.PI/2+a,false);s.absarc(0,0,r0,Math.PI/2+a,Math.PI/2-a,true);const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:n});g.rotateX(-Math.PI/2);g.scale(1,1,-1);const q=g.index?g.toNonIndexed():g,p=q.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++){const t=p[i+3+j];p[i+3+j]=p[i+6+j];p[i+6+j]=t}q.computeVertexNormals();return k.add(m,q,0,y,ZO)};
const onArc=(k,a,r,fn)=>k.at(Math.sin(a)*r,0,ZO+Math.cos(a)*r,a,fn);
const signPic=()=>mat.picture('hydro-sign',2048,220,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#2b3a55';c.textAlign='center';c.textBaseline='middle';c.font='italic 900 168px "Arial Black","Helvetica Neue",Arial,sans-serif';c.fillText('PERAK HYDRO',w/2,h*.54,w*.94)},{alpha:1,rough:.5});
const plaque=()=>mat.picture('hydro-plaque',512,512,(c,w,h)=>{c.fillStyle='#17181a';c.fillRect(0,0,w,h);c.strokeStyle='#b99a55';c.lineWidth=4;c.strokeRect(16,16,w-32,h-32);c.fillStyle='#d3b56c';c.textAlign='center';c.font='bold 40px Georgia,serif';c.fillText('BANGUNAN PERAK HYDRO',w/2,96,w*.86);c.fillText('PERAK HYDRO BUILDING',w/2,300,w*.86);c.fillStyle='#8d7a4c';for(const y0 of[130,334])for(let i=0;i<5;i++)c.fillRect(56,y0+i*26,i==4?230:400-(i*37)%50,7)},{rough:.35});
const disc=()=>mat.picture('hydro-disc',256,256,(c,w)=>{c.fillStyle='#17181a';c.fillRect(0,0,w,w);c.strokeStyle='#c7a65a';c.lineWidth=6;for(const r of[118,84]){c.beginPath();c.arc(128,128,r,0,7);c.stroke()}c.fillStyle='#d3b56c';c.textAlign='center';c.font='bold 40px Georgia,serif';c.fillText('IPOH',128,124);c.font='bold 21px Georgia,serif';c.fillText('HERITAGE',128,150);c.fillText('TRAIL',128,174)},{rough:.35});

const BAND=[[-.2,0],[.06,0],[.1,.1],[.2,.16],[.2,.32],[.3,.4],[.34,.52],[.34,.62],[-.2,.65]],COR=[[-.3,0],[-.04,0],[.02,.1],[.02,.24],[-.3,.24]],CAP=[[-.3,.24],[.42,.24],[.46,.32],[.6,.42],[.62,.6],[.56,.68],[-.3,.7]];

function corner(k,c){CORNER(k,k=>{const H=BL/2;
  rustic(k,c,0,-H,H,1.4,2.55,5);for(const s of[-1,1]){wreath(k,c,s*3.12,4.06,0);
    pier(k,c,s*(H-.88),1.68);k.box(c.w,s*2.65,F1,-.5,.7,FR-F1,.5);column(k,c,s*2.32,-.16,F1+.1,FR,.3);pipe(k,c,s*2.02,.1,.3,TOP-.1);pipe(k,c,s*2.82,-.17,F1+.1,FR+.6);hopper(k,c,s*2.82,FR-.05,-.14);k.box(c.w,s*2.35,F1,-1.4,.2,FR-F1,2.1)}
  // console under the balcony
  k.box(c.w,0,TOP-.1,.22,.44,.12,.5).box(c.w,0,TOP-.32,.18,.38,.22,.36).box(c.w,0,TOP-.72,.12,.34,.4,.22).box(c.w,0,TOP-.86,.12,.4,.14,.26);for(const[y,z,r]of[[-.17,.36,.13],[-.66,.22,.08]])k.add(c.w,new T.CylinderGeometry(r,r,.42,14),0,TOP+y,z,0,0,Math.PI/2);
  // first floor balcony: balusters between white blocks, dark rail
  const r=RB-.12,y=F1;arc(k,c.k,r-.16,r+.14,y,.12);arc(k,c.k,r-.18,r+.2,y+.86,.1);arc(k,c.k,r-.13,r+.15,y+.8,.07);
  for(const a of[-1,0,1])onArc(k,a*(AH-.13),r,q=>q.box(c.w,0,y+.1,0,.62,.74,.27).box(c.k,0,y+.1,.02,.66,.07,.28));for(const s of[-1,1])for(let i=0;i<8;i++)onArc(k,s*(.19+i*.066),r,q=>q.lathe(c.k,0,y+.12,0,[[.075,0],[.05,.07],[.095,.24],[.1,.32],[.045,.52],[.07,.62],[.07,.7]],9));
  // second floor slab and lattice, both bowed
  arc(k,c.w,.3,RB,F2-.42,.4);arc(k,c.w,RB-.3,RB+.08,F2-.1,.12);arc(k,c.k,r-.1,r+.1,F2,.12);arc(k,c.k,r-.12,r+.14,F2+.84,.11);const n=5,w=2*AH*r/n;for(let i=0;i<=n;i++)onArc(k,-AH+.02+i*(2*AH-.04)/n,r,q=>q.box(c.k,0,F2+.1,0,.09,.76,.11));
  for(let i=0;i<n;i++)onArc(k,-AH+(i+.5)*2*AH/n,r-.02,q=>{for(const s of[-1,1])q.add(c.k,new T.BoxGeometry(.075,Math.hypot(w,.72)-.06,.07),0,F2+.48,s*.012,0,0,s*Math.atan2(w,.72))});
  // curved name board on brackets
  const R=RB+.34,A=.98;arc(k,c.v,R-.05,R,F2-.36,.72,A);const S=signPic();for(let i=0;i<3;i++)k.add(S,new T.CylinderGeometry(R+.012+i*.014,R+.012+i*.014,.7,36,1,true,-A*.98,A*1.96),0,F2,ZO);for(const y0 of[F2-.38,F2+.35])arc(k,c.f,R-.06,R+.03,y0,.035,A);
  for(const a of[-.9,-.55,0,.55,.9])onArc(k,a,R-.18,q=>q.box(c.f,0,F2-.25,0,.05,.05,.4).box(c.f,0,F2+.25,0,.05,.05,.4));for(const a of[-.6,-.2,.2,.6])onArc(k,a,R+.2,q=>q.add(c.f,new T.BoxGeometry(.03,.03,.5),0,F2+.45,-.12,0,-.3).add(c.f,new T.BoxGeometry(.22,.09,.12),0,F2+.53,.1,0,.6).box(c.l,0,F2+.46,.08,.16,.02,.07));
  // rooms behind the balconies
  for(const[y,h]of[[F1,F2-.42-F1],[F2,FR-F2+.3]]){k.wall(c.w,0,y,-2.2,4.7,h,[{x:0,y:0,w:2.5,h:2.75}],.3);door(k,c,0,y,-2.2,2.5,2.75);k.box(c.v,0,y+2.75,-2.16,2.7,.12,.1).box(c.k,0,y,-2.17,4.6,.16,.05);bulk(k,c,0,y+h-.02,-.7)}
  k.aircon(-1.75,F1+2.5,-2.19);
  // heritage marker beside the arch
  k.box(c.s,2.75,-.05,1,1.02,1.12,.62).box(c.s,2.75,1.07,1,.9,.05,.5).box(c.i,2.75,1.1,.98,.86,.94,.07).add(plaque(),new T.PlaneGeometry(.8,.88),2.75,1.57,1.018).add(disc(),new T.CircleGeometry(.4,32),2.75,.55,1.316);
  k.box(c.v,-2.35,1.55,.04,.5,.66,.06).box(c.f,-2.35,1.51,.03,.58,.74,.05);
})}
// two upper storeys of a colonnade: windows straight behind the columns, or a deep gallery
function colonnade(k,c,x0,x1,cols,bays,bw,deep){const L=x1-x0,cx=(x0+x1)/2,z=deep?-1.95:-.72;
  k.box(c.w,cx,F1,-.42,L,.82,.24).box(c.w,cx,F1+.78,-.4,L,.1,.34).box(c.w,cx,F2-.46,-.45,L,.46,.3).box(c.k,cx,F2-.05,-.42,L,.08,.36).box(c.w,cx,F2-.5,(z-.55)/2,L,.2,-z-.5);
  for(const x of cols)column(k,c,x,-.38);
  const H=[];bays.forEach((x,i)=>{lattice(k,c.k,x,F2+.02,-.42,bw);const d=deep&&i%3==1;
    if(deep){H.push(d?{x,y:0,w:1.35,h:2.6,d}:{x,y:.95,w:1.7,h:1.75},(d?{x,y:F2-F1,w:1.35,h:2.5,d}:{x,y:F2-F1+.9,w:1.7,h:1.65}));for(const y of[F2-.5,FR+.05])if(i%2==0)bulk(k,c,x,y,-1.1)}
    else H.push({x,y:.86,w:bw-.16,h:2.55},{x,y:F2-F1+.9,w:bw-.16,h:2.1})});
  k.wall(c.w,cx,F1,z,L,FR-F1+.1,H.map(h=>({...h,x:h.x-cx})),.3);for(const h of H)h.d?door(k,c,h.x,F1+h.y,z,h.w,h.h):win(k,c,h.x,F1+h.y,z,h.w,h.h,deep?3:4,3,c.v,deep);
  if(deep)for(const y of[F1,F2])k.box(c.k,cx,y,z+.02,L,.15,.05)}
// window bay between two banded piers at a corner
function pavilion(k,c,x,w,small){const z=-.34;k.wall(c.w,x,F1,z,w+.1,FR-F1,[small?{x:0,y:1.35,w:.8,h:1.15}:{x:0,y:.75,w:w-.5,h:2.6},{x:0,y:F2-F1,w:w-.24,h:2.85}],.3);
  if(small)win(k,c,x,F1+1.35,z,.8,1.15,2,2);else win(k,c,x,F1+.75,z,w-.5,2.6,2,4);k.box(c.w,x,F2-.4,z+.06,w,.36,.14);lattice(k,c.k,x,F2+.02,z+.02,w-.04);win(k,c,x,F2,z,w-.24,2.85,2,4,c.v,false,.5);k.box(c.w,x,F1,z+.05,w,.3,.12)}

function front(k,c){FRONT(k,k=>{const e=[-HF,-2.175,1.325,HF];PF.forEach((x,i)=>rustic(k,c,x,e[i],e[i+1],1.05,3.01,4));
  pier(k,c,-HF+.76,1.45);pavilion(k,c,-3.925,1.95);pier(k,c,-2.4,1.15);colonnade(k,c,-1.85,4.45,[1.325],[-.27,2.89],2.55,false);pier(k,c,HF-.95,1.86);
  pipe(k,c,-2.175,.08,.3,TOP);pipe(k,c,-1.72,-.05,F1+.1,FR);hopper(k,c,-1.72,FR-.12,-.02);pipe(k,c,HF-.16,.09,.3,TOP);pipe(k,c,HF-.16,-.02,F1+.1,FR);
  for(const x of PF)k.box(c.s,x,-.2,.12,2.3,.36,.55); // step into each arch
  k.box(c.v,4.75,1.45,.06,.5,.34,.05);k.box(c.f,PF[1]-1.38,1.45,-2.03,.62,.86,.05).box(c.v,PF[1]-1.38,1.49,-2.01,.54,.78,.05);for(let i=0;i<4;i++)k.box(i%2?c.b:c.a,PF[1]-1.52+i%2*.27,1.55+(i>>1)*.36,-1.98,.2,.28,.012);k.box(c.f,PF[1],.24,-1.6,1.5,.02,.8)})}
function side(k,c){SIDE(k,k=>{const e=[-HS,-ED],B=[];for(let i=0;i<6;i++){const x=-ED+(i+.5)*PS;B.push(x);rustic(k,c,x,x-PS/2,x+PS/2,1.05,3.01,4)}
  for(const s of[-1,1]){const x=s*(HS-2.3);rustic(k,c,x,s>0?ED:-HS,s>0?HS:-ED,1.05,3.01,4);pier(k,c,s*(HS-.68),1.29);pavilion(k,c,x,2,s>0);pier(k,c,s*(ED+.6),1.2);k.box(c.w,s*(ED+.1),F1,-1,.2,FR-F1,1.9);pipe(k,c,s*(ED+.02),.08,.3,TOP);pipe(k,c,s*(ED-.12),-.02,F1+.1,FR);hopper(k,c,s*(ED-.12),FR-.12,.02)}
  const P=[];for(let i=1;i<6;i++)for(const s of[-1,1])P.push(-ED+i*PS+s*.36);colonnade(k,c,-ED,ED,P,B,PS-1.2,true);pipe(k,c,-ED+3*PS,.08,.3,TOP);
  // drain along the foot of the wall
  k.box(c.i,0,.005,.42,2*HS-1,.02,.3);for(const s of[-1,1])k.box(c.s,0,-.1,.42+s*.2,2*HS-1,.18,.1);for(let i=0;i<150;i++)k.box(c.i,-HS+.6+i*.19,.04,.42,.05,.04,.3)})}
// covered way behind the arches
function arcade(k,c){const P=[[X1,ZF],[XA,ZF],[XL,ZC],[XL,ZB]],I=offset(P,-2.05),U=offset(P,-.02);poly(k,c.s,[...U,[X1,ZB+.02]],-.3,.52);poly(k,c.t,[...offset(P,-.72),[X1,ZB+.4]],.22,.025);
  const run=(F,i,shift,open)=>{const L=Math.hypot(I[i+1][0]-I[i][0],I[i+1][1]-I[i][1]);F(k,k=>{k.wall(c.w,shift,.22,-2.05,L+.1,TOP+.2,open.map(o=>({x:o.x-shift,y:o.y,w:o.w,h:o.h})),.3);k.box(c.b,shift,.24,-2.03,L,.16,.05);for(const o of open)o.d?door(k,c,o.x,.22+o.y,-2.05,o.w,o.h,o.d==2?c.d:c.f):grille(k,c,o.x,.22+o.y,-2.05,o.w,o.h);for(const o of open){bulk(k,c,o.x,TOP+.3,-1.3);k.box(c.f,o.x,3.42,-2.02,.34,.2,.07).box(c.l,o.x,3.45,-1.97,.27,.14,.07)}})};
  const m=2.05*Math.tan(-BR/2),q=2.05*Math.tan((Math.PI/2+BR)/2);
  run(FRONT,0,m/2,[{x:PF[0]+.2,y:.9,w:1.6,h:2.1},{x:PF[1],y:0,w:1.9,h:2.9,d:1},{x:PF[2],y:.9,w:1.9,h:2.1}]);run(CORNER,1,(q-m)/2,[{x:0,y:.95,w:2.25,h:2.3}]);
  const o=[];for(let i=0;i<6;i++)o.push(i==2?{x:-ED+(i+.5)*PS,y:0,w:1.5,h:2.7,d:2}:{x:-ED+(i+.5)*PS,y:.9,w:1.7,h:2.1});run(SIDE,2,-q/2,[...o,{x:-HS+2.3,y:.9,w:1.5,h:2.1},{x:HS-2.3,y:.9,w:1.5,h:2.1}]);
  poly(k,c.w,[...offset(P,-.3),[X1,ZB+.3]],TOP+.3,.3);poly(k,c.w,[...offset(P,-.75),[X1,ZB+.3]],FR,.2);
  k.at(XL+1,0,ZB+.2,0,k=>k.box(c.w,.2,.2,0,2.3,TOP,.3));k.box(c.w,X1-.12,.2,ZF-1.1,.24,TOP,2)}
function backwall(k,c){BACK(k,k=>{const L=X1-XL,X=[-7.6,-4.2,-.8,2.6,6],H=[];for(const x of X)for(const y of[1.3,6.4,10.4])if(!(x==2.6&&y<2))H.push({x,y,w:1.4,h:y<2?1.7:2});H.push({x:2.6,y:.12,w:1.3,h:2.5});
  k.wall(c.a,0,0,0,L,RF,H,.35);for(const h of H)h.y<1?door(k,c,h.x,h.y,0,h.w,h.h,c.d):win(k,c,h.x,h.y,0,h.w,h.h,3,h.y<2?3:4);for(const x of X)if(x!=2.6)k.at(x,1.3,.03,0,k=>k.rail(c.f,0,0,0,1.4,1.7,0,.14));
  k.box(c.w,2.6,2.85,.45,2,.1,.9).box(c.s,2.6,-.1,.5,1.7,.22,.9);
  for(const x of[-9,-2.5,4.3,8.9])k.downpipe(x,0,.09,RF-.2,0xd9d6cb);k.box(c.a,0,9.3,.05,L,.12,.12).box(c.a,0,5.2,.05,L,.14,.14);
  for(const[x,y]of[[-5.9,6.3],[-5.9,10.4],[.9,6.3],[.9,7.2],[4.8,10.4],[7.6,6.4],[7.6,10.3]]){k.aircon(x,y,.02);k.box(c.v,x+.5,y-1.8,.05,.05,2.1,.05)}
  k.box(c.v,-9.35,1.2,.12,.5,.7,.24).box(c.v,-9.35,1.9,.06,.04,2.6,.04);bulk(k,c,2.6,2.85,.4);
  k.box(c.i,0,.005,.35,L-1,.02,.3).box(c.s,0,-.1,.55,L-1,.18,.1)});
  // party wall, plain but for old vents and a patched line
  k.box(c.a,X1-.15,-.3,0,.34,RF+.3,ZF-ZB-.2);for(const z of[-12,-5,2,9])for(const y of[10.6,12.4])k.box(c.i,X1+.012,y,z,.03,.4,.6),[0,1,2,3].forEach(i=>k.box(c.a,X1+.02,y+.04+i*.1,z,.03,.045,.62))}
function roof(k,c){const S=street(20),L=S.length;sweep(k,c.w,S,FR,[[-.55,0],[-.1,0],[-.1,.12],[-.05,.16],[-.05,CO-FR],[-.55,CO-FR],[-.55,0]]);sweep(k,c.w,S,CO,COR);sweep(k,c.k,S,CO,CAP);poly(k,c.a,offset(S,-.2),RF-.35,.3);
  const blocks=(F,h)=>F(k,k=>{for(let i=0,n=Math.floor(2*h/.52);i<n;i++)k.box(c.w,-h+(i+.5)*2*h/n,CO+.06,.12,.2,.17,.34)});blocks(FRONT,HF-.05);blocks(SIDE,HS-.05);CORNER(k,k=>{for(const s of[-1,1])for(const x of[2.75,3.3,3.85,4.35])k.box(c.w,s*x,CO+.06,.12,.2,.17,.34);for(let i=-5;i<=5;i++)onArc(k,i*.155,RB,k=>k.box(c.w,0,CO+.06,.12,.2,.17,.34))});
  // tall blank parapet round the corner, low lattice parapet along the colonnades
  const fx=(X1+XA)/2-1.95,sz=(ZC+ZB)/2+ED+.05,A=[[fx,ZF],...S.slice(1,L-2),[XL,sz]];sweep(k,c.a,A,RF,[[-.4,-.05],[-.04,-.05],[-.04,.22],[-.1,.28],[-.1,1.42],[-.4,1.42]]);sweep(k,c.w,A,RF+1.4,[[-.46,0],[-.02,0],[.04,.08],[.04,.18],[-.46,.2],[-.46,0]]);
  sweep(k,c.a,S.slice(2,L-3),RF+1.55,[[-.4,0],[-.08,0],[-.08,.42],[-.4,.42],[-.4,0]]);sweep(k,c.w,S.slice(2,L-3),RF+1.95,[[-.46,0],[0,0],[.05,.07],[.05,.15],[-.46,.17],[-.46,0]]);
  const low=(k,a,b,n)=>{const w=(b-a)/n;k.box(c.w,(a+b)/2,RF-.05,-.24,b-a,.2,.3).box(c.w,(a+b)/2,RF+.86,-.24,b-a,.12,.38);for(let i=0;i<=n;i++)k.box(c.w,Math.min(b-.25,Math.max(a+.25,a+i*w)),RF,-.24,.6,.92,.32);for(let i=0;i<n;i++)lattice(k,c.k,a+(i+.5)*w,RF+.12,-.24,w-.55,.76)};
  FRONT(k,k=>low(k,-1.95,HF,2));SIDE(k,k=>{low(k,-HS+.1,ED+.05,7)});BACK(k,k=>k.box(c.a,0,RF-.05,-.2,X1-XL,.95,.25).box(c.w,0,RF+.88,-.2,X1-XL,.1,.36));k.box(c.a,X1-.15,RF-.1,0,.3,1.05,ZF-ZB-.3);
  // plain raised panels on the tall parapet beside the drum
  SIDE(k,k=>k.box(c.w,HS-2.3,RF+.4,-.08,1.5,.85,.08).box(c.a,HS-2.3,RF+.5,-.05,1.26,.65,.06));FRONT(k,k=>k.box(c.w,-HF+2.4,RF+.4,-.08,1.5,.85,.08).box(c.a,-HF+2.4,RF+.5,-.05,1.26,.65,.06));
  // light glazed storey under a thin metal roof, set back behind the parapet
  const Q=[[X1-.1,ZF],[XA,ZF],[XL,ZC],[XL,ZB],[X1-.1,ZB]],G=offset(Q,-1.7);sweep(k,c.w,Q,RF-.05,[[-1.8,0],[-1.6,0],[-1.6,1.1],[-1.8,1.1]]);sweep(k,c.g,Q,RF+1.05,[[-1.74,0],[-1.74,1.75]],false);sweep(k,c.v,Q,RF+2.72,[[-1.8,0],[-1.6,0],[-1.6,.16],[-1.8,.16],[-1.8,0]]);sweep(k,c.v,Q,RF+1.85,[[-1.74,0],[-1.66,0],[-1.66,.06],[-1.74,.06]]);
  for(let i=0;i<4;i++){const[p,q]=[G[i],G[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/1.05),ry=Math.atan2(...norm(p,q));for(let j=0;j<=n;j++)k.box(c.v,p[0]+(q[0]-p[0])*j/n,RF+1.05,p[1]+(q[1]-p[1])*j/n,j%3?.06:.14,1.7,.12,ry)}
  sweep(k,c.r,Q,RF+2.86,[[-1.7,-.02],[-.85,-.02],[-.85,.12],[-6.5,.86]]);poly(k,c.r,offset(Q,-6.4),RF+3.4,.3);
  // water tank, cowls and raking flagpoles over the drum
  k.box(c.v,4.5,RF+3.65,-9,2.2,1.3,1.8).box(c.v,4.5,RF+4.95,-9,2.3,.08,1.9);for(const z of[-4,2,7])k.cyl(c.r,2,RF+3.6,z,.2,.5,.2,12).cyl(c.r,2,RF+4.1,z,.32,.12,.1,12);
  CORNER(k,k=>{for(const a of[-.5,0,.5])k.add(c.v,new T.CylinderGeometry(.022,.035,3.2,7),Math.sin(a)*2.9,RF+3.2,ZO+Math.cos(a)*2.95,a,.28)})}
export function build(){const k=new Kit(),c=C(),S=street(20);arcade(k,c);front(k,c);side(k,c);corner(k,c);backwall(k,c);
  sweep(k,c.k,S.slice(0,-1),TOP,BAND);sweep(k,c.w,S.slice(0,-1),TOP-.12,[[-.2,0],[.03,0],[.03,.14],[-.2,.14]]);CORNER(k,k=>{arc(k,c.w,.3,RB,TOP+.1,.3)});roof(k,c);
  return k.done()}
export function far(){const k=new Kit(),c=C(),S=street(5),p=(x,y,z,w,h)=>k.add(c.g,new T.PlaneGeometry(w,h),x,y+h/2,z+.03);const Q=[[X1,ZF],[XA,ZF],[XL,ZC],[XL,ZB],[X1,ZB]];poly(k,c.w,Q,0,TOP);poly(k,c.w,S,TOP,RF-TOP);
  for(const[y,h]of[[TOP,.65],[CO+.24,.46]])sweep(k,c.k,S,y,[[0,0],[.35,0],[.35,h],[0,h]],false);sweep(k,c.a,S,RF,[[-.1,0],[-.1,1.2]],false);
  FRONT(k,k=>{for(const x of PF){p(x,0,0,2.1,3.9);p(x,F1+.8,0,1.9,2.4);p(x,F2,0,1.9,2.9)}});CORNER(k,k=>p(0,0,0,2.8,3.9));SIDE(k,k=>{for(let i=0;i<6;i++){const x=-ED+(i+.5)*PS;p(x,0,0,2.1,3.9);p(x,F1+.8,0,2.2,2.7);p(x,F2,0,2.2,3)}});
  CORNER(k,k=>{for(const y of[F1+.95,F2+.95])k.add(c.g,new T.CylinderGeometry(RB+.02,RB+.02,2.2,5,1,true,-AH*.9,AH*1.8),0,y+1.1,ZO)});poly(k,c.g,offset(Q,-1.7),RF,2.88);poly(k,c.r,offset(Q,-.9),RF+2.86,.4);return k.done(false)}
