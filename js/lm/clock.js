// Birch Memorial Clock Tower, Ipoh (opened 1909), as it stands today: white plaster with charcoal mouldings, four pointed pylons joined by low walls,
// paved square, and the long white food-court arcade behind and beside it. Matched to recent photographs; sizes worked out from them and the map outline.
// Local axes: +z is the door side, towards Jalan Dato Sagor and the state mosque. The arcade stands on -z and -x.
import {once as still} from '../lite.js';import {Kit,mat,T,night} from './kit.js';import {lime,weeds} from './old.js';
import {texture,color,float,positionLocal,normalLocal,smoothstep,exp} from 'three/tsl';
const Q=Math.PI/2,WHITE=0xf6f5f0,DARK=0x3d3f44,GROOVE=0x85868a;
// the two food-court ranges: x, z of the middle of the front, turn, length, bays, depth
const REAR=[-11.03,-18.76,.0294,91.2,10,11.3],WING=[-28.5,-2.4,1.686,31,3,14];
const from=([x,z,r],a,b,w,d)=>[x+a*Math.cos(r)+b*Math.sin(r),z-a*Math.sin(r)+b*Math.cos(r),w,d,r];
const posts=R=>Array.from({length:R[4]+1},(_,i)=>from(R,-R[3]/2+i*R[3]/R[4],-.35,.9,.9));
const SEATS=[-11.5,-8.8,-6.1,-3.4,-.7,2,4.7].map(z=>[-17.5,z]);
export const info={id:'clock',name:'Birch Memorial Clock Tower',cat:'monument',x:326.6,z:60.5,ry:-.305,hide:31.5,clear:28,label:28.5,
  solid:[[0,0,14.6,14.6],from(REAR,0,-8.2,REAR[3],6.2),from(WING,0,-10,WING[3],8),...posts(REAR),...posts(WING),[20.6,4.5,1.3,22],[20.6,-15.6,1.3,4],...SEATS.map(([x,z])=>[x,z,.7,.7])]};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
let fm;const frieze=()=>fm??=(()=>{const t=texture(friezePic().map),m=new T.MeshStandardNodeMaterial({roughness:.35});m.colorNode=t;m.emissiveNode=t.rgb.mul(color(0xffd09a)).mul(night).mul(.45);return m})();
const friezePic=()=>mat.picture('clockfrieze',2048,1536,(q,W,H)=>{const r=rng(77),h=H/4,robe=['#6e4028','#8a6233','#4a5570','#cdbd9f','#5f2f2a','#55624c','#8a5a42','#d8ccb2','#2f3a52','#3b2f2a'],skin=['#c99a72','#a9774f','#d9b48e','#8b5e3e'],hair=['#33251c','#5b432f','#8a8074','#e6dcc4','#7a3526'];
  for(let s=0;s<4;s++){q.save();q.translate(0,s*h);q.beginPath();q.rect(0,0,W,h);q.clip();const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bda69b');g.addColorStop(.8,'#a99086');g.addColorStop(.83,'#93705a');g.addColorStop(1,'#7d5c48');q.fillStyle=g;q.fillRect(0,0,W,h);
    // faint distant columns and trees
    q.globalAlpha=.12;q.fillStyle='#6b4a3c';for(let i=0;i<16;i++)q.fillRect(i*132+20,60,34,h*.68);q.globalAlpha=1;
    for(const row of[0,1])for(let i=0;i<(row?9:8);i++){const x=(i+(row?.5:1))*W/9+(r()-.5)*70,sit=row&&r()<.2,S=(row?1:.9)*(.9+r()*.16)*(sit?.8:1),y=h-(row?14:44),c=robe[r()*10|0],d=robe[r()*10|0],lean=(r()-.5)*14,k=skin[r()*4|0];
      q.save();q.translate(x,y);q.scale(S*(sit?1.9:1.5)*(r()>.5?1:-1),S);if(!row)q.globalAlpha=.8;else{q.fillStyle='rgba(15,10,6,.4)';q.beginPath();q.ellipse(8,0,70,9,0,0,7);q.fill()}
      // robe
      q.fillStyle=c;q.beginPath();q.moveTo(-50,0);q.bezierCurveTo(-46,-90,-52,-190,-34,-236);q.quadraticCurveTo(lean,-262,34,-236);q.bezierCurveTo(54,-180,44,-90,54,0);q.closePath();q.fill();
      // folds
      q.lineCap='round';for(let f=0;f<6;f++){q.globalAlpha=.25;q.strokeStyle=f%2?'#1b120c':'#fff3d6';q.lineWidth=5;q.beginPath();q.moveTo(-34+f*13+lean*.5,-205+r()*50);q.quadraticCurveTo(-40+f*16,-90,-42+f*17,-6);q.stroke()}{const G=q.createLinearGradient(-52,0,54,0);G.addColorStop(0,'rgba(255,240,205,.28)');G.addColorStop(.45,'rgba(0,0,0,0)');G.addColorStop(1,'rgba(20,10,5,.55)');q.globalAlpha=1;q.fillStyle=G;q.beginPath();q.moveTo(-50,0);q.bezierCurveTo(-46,-90,-52,-190,-34,-236);q.quadraticCurveTo(lean,-262,34,-236);q.bezierCurveTo(54,-180,44,-90,54,0);q.closePath();q.fill()}q.globalAlpha=row?1:.8;
      // sash or cloak
      q.fillStyle=d;q.beginPath();if(r()>.5){q.moveTo(-36,-232);q.quadraticCurveTo(10,-190,48,-120);q.lineTo(48,-86);q.quadraticCurveTo(-10,-150,-42,-196)}else{q.moveTo(-36,-236);q.quadraticCurveTo(-74,-120,-60,-8);q.lineTo(-30,-8);q.quadraticCurveTo(-34,-130,-12,-240)}q.closePath();q.fill();
      // arm and what it holds
      q.strokeStyle=c;q.lineWidth=22;q.beginPath();q.moveTo(26,-214);q.quadraticCurveTo(52,-160,20,-136);q.stroke();q.fillStyle=k;q.beginPath();q.arc(14,-136,10,0,7);q.fill();const t=r();if(t<.3){q.strokeStyle='#4a3016';q.lineWidth=6;q.beginPath();q.moveTo(12,-278);q.lineTo(16,-2);q.stroke()}else if(t<.55){q.fillStyle='#efe3c2';q.fillRect(-14,-158,34,22)}else if(t<.7){q.fillStyle='#b98a3a';q.beginPath();q.ellipse(4,-150,16,20,0,0,7);q.fill()}
      // head: plain oval, hair or cloth, no features
      q.translate(lean,-262);q.scale(.86,1.12);q.translate(-lean,262);q.fillStyle=k;q.fillRect(lean-9,-266,18,26);q.beginPath();q.ellipse(lean,-286,20,26,0,0,7);q.fill();q.fillStyle=hair[r()*5|0];q.beginPath();if(r()>.45)q.ellipse(lean-3,-298,24,20,-.1,Math.PI*.95,Math.PI*2.05);else{q.moveTo(lean-24,-250);q.quadraticCurveTo(lean-34,-318,lean,-316);q.quadraticCurveTo(lean+30,-314,lean+20,-286);q.quadraticCurveTo(lean-2,-306,lean-10,-250)}q.closePath();q.fill();q.restore()}
    // tile joints
    q.globalAlpha=.2;q.strokeStyle='#120c08';q.lineWidth=2;for(let x=0;x<=W;x+=128){q.beginPath();q.moveTo(x,0);q.lineTo(x,h);q.stroke()}for(let y=0;y<=h;y+=128){q.beginPath();q.moveTo(0,y);q.lineTo(W,y);q.stroke()}q.globalAlpha=1;q.strokeStyle='#8a6a58';q.lineWidth=8;q.strokeRect(8,8,W-16,h-16);q.restore()}},{rough:.35});
const strip=(k,i,y,z,w,h)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let j=0;j<4;j++)u.setY(j,(3-i+u.getY(j))/4);k.add(frieze(),g,0,y+h/2,z)};

const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// cloth: a tube of rings [y, half width, half depth, z shift] pushed in and out by folds f(angle,y) in metres
const cloth=(rings,f,n=60,m=36)=>{const v=[],ix=[],Y0=rings[0][0],Y1=rings[rings.length-1][0];for(let j=0;j<=m;j++){const y=Y0+(Y1-Y0)*j/m;let i=0;while(i<rings.length-2&&rings[i+1][0]<y)i++;const A=rings[i],C=rings[i+1],t=ss(0,1,(y-A[0])/(C[0]-A[0])),L=q=>A[q]+(C[q]-A[q])*t;for(let u=0;u<=n;u++){const a=u/n*Math.PI*2,d=f(a>Math.PI?a-2*Math.PI:a,y);v.push(Math.sin(a)*(L(1)+d),y,Math.cos(a)*(L(2)+d)+L(3))}}
  for(let j=0;j<m;j++)for(let u=0;u<n;u++){const o=j*(n+1)+u;ix.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
const ridge=x=>1-Math.abs(Math.sin(x)); // sharp folds with round valleys
const limb=(k,m,a,b,r,r2=r*.8)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r2,r,d.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));p.add(q).multiplyScalar(.5);k.add(m,g,p.x,p.y,p.z);return k.add(m,new T.SphereGeometry(r2,8,6),...b)};

// ---- small tools ----
const sq=(k,m,pts,y=0)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0]*Math.SQRT2,p[1])),4).rotateY(Math.PI/4).toNonIndexed();g.computeVertexNormals();return k.add(m,g,0,y,0)};
const sides=(k,f)=>{for(let i=0;i<4;i++)k.at(0,0,0,i*Q,q=>f(q,i))};
// plaster washed by the small floodlights on the ledges at night
const lit={};const wash=(hex,age)=>lit[hex]??=(()=>{const m=lime(hex,{age,ledges:hex==DARK?[]:[6.4,8.42,14.85,21.8],foot:hex==DARK?0:.7}),y=positionLocal.y,up=exp(y.sub(1).mul(-.1)).mul(.34).add(smoothstep(6.6,7.2,y).mul(smoothstep(13,8,y)).mul(.4)).add(smoothstep(15.3,16,y).mul(smoothstep(21,17,y)).mul(.42)).add(smoothstep(18.8,19.4,y).mul(.22)),face=normalLocal.y.mul(-.4).add(.62);m.emissiveNode=m.colorNode.mul(color(0xffd09a)).mul(night).mul(up).mul(face);return m})();
const W_=()=>wash(WHITE,.27),D_=()=>wash(DARK,.29);
const poly=(k,m,pts,z,d)=>k.add(m,new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:false,curveSegments:10}),0,0,z);
const quad=(k,m,a,b,c,d)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return k.add(m,g)};
// cornice round an eight-sided plan (face distance a, half face w) that lifts into an arch over the middle of each face
const lift=(R,c)=>x=>{const s=Math.sqrt(Math.max(0,R*R-x*x))-c;return .5*(s+Math.sqrt(s*s+.012))};
function ringCornice(k,m,a,w,y,f,prof){const N=30,v=[],n=prof.length;sides(k,q=>{const P=[];for(let i=0;i<=N;i++){const x=-w+2*w*i/N,h=f(x),e=(f(x+.01)-f(x-.01))/.02,l=Math.hypot(1,e),t=i==0?-.4142:i==N?.4142:0;P.push(prof.map(([o,u])=>[x-e/l*u+t*o,y+h+u/l,a+o]))}
    const g=new T.BufferGeometry(),p=[],put=(A,B)=>{for(let j=0;j<n-1;j++)p.push(...A[j],...B[j],...B[j+1],...A[j],...B[j+1],...A[j+1])};for(let i=0;i<N;i++)put(P[i],P[i+1]);
    // the short corner piece up to the next face
    const c=P[N],d=P[0].map(([x,Y,z])=>[z,Y,-x]);put(c,d);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();q.add(m,g)})}
const gableFill=(k,m,w,y0,y,f,z,d)=>{const p=[[-w,y0],[w,y0]];for(let i=0;i<=24;i++){const x=w-2*w*i/24;p.push([x,y+f(x)])}return poly(k,m,p,z,d)};

// open skeleton dial: pale glass blocks between heavy black numerals, dark blue-grey glass in the middle
let dm;const dial=()=>dm??=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle='#1b1d20';q.fillRect(0,0,512,512);q.translate(256,256);
  q.fillStyle='#e8ebe6';for(let i=0;i<60;i++){q.save();q.rotate(i*Math.PI/30);q.fillRect(-4,-245,8,11);q.restore()}
  q.beginPath();q.arc(0,0,208,0,7);q.arc(0,0,142,7,0,true);q.fill();const g=q.createLinearGradient(-90,-140,90,140);g.addColorStop(0,'#6f838c');g.addColorStop(1,'#465962');q.fillStyle=g;q.beginPath();q.arc(0,0,136,0,7);q.fill();
  q.fillStyle='#15171a';q.font='bold 68px Georgia,serif';q.textAlign='center';q.textBaseline='middle';'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((s,i)=>{q.save();q.rotate(i*Math.PI/6);q.translate(0,-175);q.scale(s.length>3?.46:s.length>2?.62:.8,1.2);q.lineWidth=7;q.strokeStyle='#15171a';q.strokeText(s,0,4);q.fillText(s,0,4);q.restore()});
  q.strokeStyle='#15171a';q.lineWidth=5;for(let i=0;i<12;i++){q.save();q.rotate(i*Math.PI/6+Math.PI/12);q.beginPath();q.moveTo(0,-210);q.lineTo(0,-60);q.stroke();q.restore()}q.lineWidth=6;for(const r of[146,60]){q.beginPath();q.arc(0,0,r,0,7);q.stroke()}
  const t=still(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const o=new T.MeshStandardNodeMaterial({roughness:.35});o.colorNode=texture(t);o.emissiveNode=texture(t).rgb.mul(color(0xffe7bd)).mul(night).mul(float(.9));return o})();

// ---- rusticated base ----
const Y0=.35,SP=4.3,TOP=6.42,B=2.33,RO=1.08,RI=.62; // platform, arch spring, underside of the first cornice, half width, arch radii
const TH=[0,25,45,65,81].map(a=>a*Math.PI/180);
function rustic(q,w,arch,i){const e=.02,z=B-.07,d=.07;
  for(let c=0;c<9;c++){const y=1.8+c*.5;if(arch&&c>=5)break;const h=Math.min(.5,TOP-y)-.04;if(arch)for(const s of[-1,1])q.box(w,s*(RO+B)/2,y+e,z+d/2,B-RO,h,d);else if(i==1||i==3){if(c>=3&&c<8){q.box(w,0,y+e,z+d/2,.5,h,d);for(const s of[-1,1])q.box(w,s*(B+.65)/2,y+e,z+d/2,B-.65,h,d)}else q.box(w,0,y+e,z+d/2,2*B,h,d)}}
  if(!arch)return q.box(w,0,6.3+e,z+d/2,2*B,.1,d);
  // stones that turn from level courses into the arch
  for(const s of[-1,1])for(let j=0;j<4;j++){const t0=TH[j]+.018,t1=TH[j+1]-.018,yl=SP+.5*j+e,yh=j<3?SP+.5*(j+1)-e:TOP-.02,on=t=>[RO*Math.cos(t),SP+RO*Math.sin(t)],P=[];P.push([B,yl]);if(j)P.push([(yl-SP)/Math.tan(t0),yl]);for(let a=0;a<=4;a++)P.push(on(t0+(t1-t0)*a/4));P.push([(yh-SP)/Math.tan(t1),yh]);P.push([B,yh]);const R=P.map(([x,y])=>[s*x,y]);poly(q,w,s>0?R.reverse():R,z,d)}
}
function splay(q,w,sill,z0,z1,ri=RI){const P=(r,t,z)=>[r*Math.cos(t),SP+r*Math.sin(t),z];for(const s of[-1,1]){const X=p=>[s*p[0],p[1],p[2]],F=(a,b,c,d)=>s>0?quad(q,w,X(a),X(b),X(c),X(d)):quad(q,w,X(d),X(c),X(b),X(a));for(let y=sill;y<SP-.01;){const n=Math.min(SP,Math.floor((y-1.8)/.5+1.0001)*.5+1.8);F([RO,n-.02,z0],[ri,n-.02,z1],[ri,y+.02,z1],[RO,y+.02,z0]);y=n}
    for(let j=0;j<4;j++)for(let a=0;a<3;a++){const t0=TH[j]+.02,t1=(j==3?Q:TH[j+1])-.02,u=t0+(t1-t0)*a/3,v=t0+(t1-t0)*(a+1)/3;F(P(RO,v,z0),P(ri,v,z1),P(ri,u,z1),P(RO,u,z0))}}}

const board=()=>mat.picture('clockboard',512,560,(c,W,H)=>{c.fillStyle='#121314';c.fillRect(0,0,W,H);c.strokeStyle='#8d7436';c.lineWidth=5;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#cfae5c';c.textAlign='center';c.font='bold 40px Georgia,serif';c.fillText('BIRCH MEMORIAL',W/2,150);c.fillText('CLOCK TOWER',W/2,204);c.font='30px Georgia,serif';c.fillText('IPOH',W/2,300);c.fillText('1909',W/2,350)},{rough:.25});
const paving=()=>mat.picture('clockpave2',1024,1024,(q,w)=>{const r=rng(5),u=w/10,R=(c,x,y,a,b)=>{q.fillStyle=c;q.fillRect(x*u,y*u,a*u,b*u)};R('#8c8b86',0,0,10,10);
  for(let a=0;a<10;a++)for(let b=0;b<10;b++){const v=(r()-.5)*16;R( $t`rgb(${178+v},${178+v},${173+v})`,a+.02,b+.02,.96,.96)}
  // red-brown block bands
  for(let i=0;i<50;i++)for(let j=0;j<4;j++){const v=(r()-.5)*26,c= $t`rgb(${128+v},${98+v*.8},${88+v*.8})`,p=i*.2+(j%2)*.1;R('#4d433c',p,j*.25,.2,.25);R(c,p+.01,j*.25+.01,.18,.23);R('#4d433c',j*.25,p,.25,.2);R(c,j*.25+.01,p+.01,.23,.18)}
  // grass strips between the slabs
  for(const[x,y,a,b]of[[2.6,3,6.2,.55],[2.6,8,6.2,.55],[5.2,3,.55,5.5]]){R('#566b38',x,y,a,b);for(let i=0;i<a*b*420;i++){q.fillStyle=r()>.5?'#6c8442':'#43582c';q.fillRect((x+r()*a)*u,(y+r()*b)*u,2,5)}}
  for(let i=0;i<240;i++){q.fillStyle= $t`rgba(40,38,30,${r()*.09})`;q.beginPath();q.ellipse(r()*w,r()*w,r()*60,r()*30,r()*3,0,7);q.fill()}},{repeat:true,rough:.9});
const stallPic=()=>mat.picture('clockstalls',1024,1024,(c,W)=>{const t=['NASI CAMPUR','MEE REBUS','ROTI CANAI','TEH TARIK','NASI KANDAR','ROJAK','SUP TULANG','AIR TEBU'],b=['#a3241c','#1f5a35','#d8a21c','#1d4f80','#7a1f4a','#c5571d','#28655f','#8a6a12'];t.forEach((s,i)=>{c.fillStyle=b[i];c.fillRect(0,i*128,W,128);c.fillStyle='#fff6df';c.font='bold 82px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,i*128+68,W*.9)})});

let im,pm;const inner=()=>im??=(()=>{const m=mat.stone(0x4d4e49);m.emissiveNode=m.colorNode.mul(color(0xffdcae)).mul(night).mul(1.5);return m})();
const stalls=()=>pm??=(()=>{const t=texture(stallPic().map),m=new T.MeshStandardNodeMaterial({roughness:.6});m.colorNode=t;m.emissiveNode=t.rgb.mul(night).mul(.8);return m})();
// ---- food-court arcade: front along z=0, facing +z, floor one step up ----
function arcade(k,L,n,D){const w=lime(0xf1f0ea,{age:.4,ledges:[5.05,7.5],foot:.6}),g=mat.stone(0x8a8c80),dk=mat.flat(0x24282a,.55,.3),st=mat.stone(0x8f8f8b),rf=mat.flat(0x6d7472,.55,.35),b=L/n,H=7.5,tb=mat.flat(0x7a3027,.5),al=mat.steel(),y=.36;
  k.box(st,0,-.4,-D/2+.1,L+.6,.4+y,D+.7).box(st,0,-.4,.62,L+.2,.58,.4).box(inner(),0,y,-D/2,L-.3,.02,D-.5);
  for(const f of[0,1])k.at(0,0,f?-D:0,f?Math.PI:0,q=>{for(let i=0;i<n;i++){const x=-L/2+b*(i+.5),hw=b/2-.42,P=[[-hw,5.05],[-hw,3.55]];for(let j=0;j<=14;j++){const u=-1+j/7;P.push([u*hw,3.55+.72*(1-u*u)])}P.push([hw,5.05]);
      q.at(x,0,0,0,r=>{poly(r,w,P.reverse(),-.5,.3);r.box(g,0,5.05,-.3,b-.8,.36,.36).box(w,0,5.41,-.36,b-.8,H-5.41,.24);for(const u of[-.25,0,.25])r.box(dk,u*b,5.45,-.235,.035,H-5.6,.02);
        r.box(w,0,H-.5,-.3,b-.8,.1,.3)})}
    for(let i=0;i<=n;i++){const x=-L/2+b*i;q.box(g,x,y,-.35,.84,4.7,.84).box(g,x,y,-.35,.96,.5,.96).box(g,x,5.05,-.3,.62,H-5.05,.5);for(let j=1;j<8;j++)q.box(dk,x,y+.35+j*.55,-.35,.85,.025,.85)}
    q.box(rf,0,H,-.1,L+.9,.16,.9).box(dk,0,H-.1,.32,L+.9,.1,.1)});
  for(const s of[-1,1])k.at(s*(L/2),0,-D/2,s*Q,q=>{const W=D-1.2,c=Math.round(W/4.6);q.box(w,0,y,-.1,W,H-y,.2).box(g,0,5.05,0,W,.36,.12).box(g,0,y,0,W,.5,.1).box(rf,0,H,.1,D+.6,.16,.7);for(let i=1;i<c;i++)q.box(g,-W/2+i*W/c,y,.02,.5,H-y,.16);
    for(let i=0;i<c;i++){const x=-W/2+(i+.5)*W/c;q.box(dk,x,3.1,-.01,1.8,1.1,.06).box(w,x,2.98,.06,2.1,.12,.24).box(w,x,4.2,.06,2.1,.1,.2);for(let j=0;j<8;j++)q.add(rf,new T.BoxGeometry(1.8,.03,.12),x,3.17+j*.135,.05,0,.6);for(const u of[-.25,.25])q.box(dk,x+u*W/c,5.45,.005,.035,H-5.6,.02)}});
  k.hip(rf,0,H+.14,-D/2,L,D,1.15,.4);const iw=inner();k.box(iw,0,5.3,-D/2,L-.4,.08,D-1);
  // stalls along the back, tables in front, strip lights and fans under the ceiling
  const back=-D+(D>15?6:1.2),zS=back+1.7;k.box(iw,0,y,back,L-1,4.9,.2);
  const m=Math.round(L/4.56);for(let i=0;i<m;i++){const x=-L/2+(i+.5)*L/m,W=L/m-.5;k.box(al,x,y,zS,W,.95,.7).box(dk,x,y+.95,zS,W+.1,.05,.8).box(mat.glass(),x-.4,y+1,zS+.1,W*.45,.5,.4);k.box(w,x-W/2-.2,y,back+.9,.1,3,1.9);k.box(al,x+W*.25,y+1,zS-.1,.4,.32,.4).cyl(dk,x+W*.12,y+1,zS,.14,.25,.16,8);
    const e=new T.PlaneGeometry(W,.52),u=e.attributes.uv;for(let j=0;j<4;j++)u.setY(j,(7-(i*3)%8+u.getY(j))/8);k.box(dk,x,2.95,zS+.22,W+.06,.58,.05).add(stalls(),e,x,3.24,zS+.26)}
  for(let i=0;i<n;i++)for(const u of[-.3,0,.3])for(const z of D>15?[-2.6,-5.4]:[-2.4,-4.6]){const x=-L/2+b*(i+.5+u);if((i*7+u*10-z*3|0)%5==0)continue;k.cyl(al,x,y+.72,z,.48,.03,.48,14).cyl(al,x,y,z,.04,.72,.04,6).cyl(al,x,y,z,.25,.03,.2,8);for(let j=0;j<4;j++){const a=j*Q+u*3+i;k.cyl(tb,x+Math.cos(a)*.78,y,z+Math.sin(a)*.78,.17,.45,.14,8)}}
  for(let i=0;i<n;i++){const x=-L/2+b*(i+.5);for(const z of[-2,back+3]){k.box(mat.lamp(),x-1.6,5.12,z,1.3,.05,.12).box(mat.lamp(),x+1.6,5.12,z,1.3,.05,.12)}k.cyl(dk,x,4.55,-3.4,.02,.75,.02,5).cyl(dk,x,4.45,-3.4,.13,.14,.13,10);for(let j=0;j<3;j++)k.add(dk,new T.BoxGeometry(.62,.015,.13).translate(.42,0,0),x,4.5,-3.4,j*2.094+i,.15)}
  for(const s of[-1,1]){k.cyl(rf,s*(L/2-.56),y,.12,.055,7,.055,8);for(let i=1;i<6;i++)k.box(rf,s*(L/2-.56),y+i*1.2,.12,.17,.05,.14)}}

const HAIR=[[0,.36,.24,.34],[.12,.35,.22,.33],[.5,.36,.22,.33],[.74,.37,.3,.24],[.86,.35,.35,.1],[.98,.27,.24,0],[1.18,.195,.155,0],[1.4,.235,.175,.01],[1.55,.24,.145,0],[1.64,.15,.1,0],[1.7,.075,.07,.01],[1.82,.065,.065,.02]];
// seated, draped corner figure in white, about 1.9 m; faces +z
function seated(k,kind){const m=W_(),s=kind%2?-1:1;
  k.box(m,0,0,-.12,.74,.72,.6).box(m,0,.72,-.36,.7,.5,.14);
  k.add(m,cloth(HAIR,(a,y)=>{const low=ss(.95,.6,y),kn=(c)=>.09*Math.exp(-(((a-c)/.36)**2)-((y-.68)/.16)**2);return low*(ridge(a*7+y*1.5+kind)*.075-.03)+kn(.42)+kn(-.42)-.07*Math.exp(-((a/.2)**2))*ss(.85,.5,y)+(y>.95&&y<1.55?ridge(a*6+y*6)*.02:0)+Math.exp(-(((y-1.16)/.03)**2))*.015},52,34));
  // mantle over the shoulder and across the lap
  k.add(m,cloth([[.42,.4,.24,.33],[.74,.4,.32,.24],[.88,.38,.38,.1],[1,.3,.27,0],[1.2,.225,.185,0],[1.42,.262,.2,.01],[1.56,.262,.165,0],[1.65,.16,.115,0]],(a,y)=>{const e=1.06+.45*Math.sin(a*s-.3)+(Math.abs(a)>2?.12:0),h=.6+.12*Math.sin(a*3+1),on=ss(h-.02,h+.02,y)*ss(e+.02,e-.02,y);return on*(.012+ridge(y*12+a*s*2.4)*.03)-(1-on)*.1},56,36));
  const h=new T.SphereGeometry(.13,20,16),p=h.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)/.13,y=p.getY(i)/.13,z=p.getZ(i)/.13;x*=.82*(1-.3*ss(.1,-1,y));if(z>.3){z+=.13*Math.exp(-((x/.14)**2)-((y+.12)/.2)**2);z-=.07*Math.exp(-(((Math.abs(x)-.32)/.17)**2)-((y-.1)/.13)**2)}p.setXYZ(i,x*.132,y*.158,z*.125)}h.computeVertexNormals();
  k.at(0,1.93,.04,s*.3,r=>{r.add(m,h);const c=new T.SphereGeometry(.146,20,12,0,Math.PI*2,0,1.65);r.add(m,c,0,.012,-.02,0,-.5);const v=new T.CylinderGeometry(.13,.26,.42,16,2,true,Q,Math.PI);r.add(m,v,0,-.16,-.02)});
  const A=(d,e,w)=>{limb(k,m,[d*.2,1.55,0],e,.095,.082);limb(k,m,e,w,.066,.045);k.add(m,new T.SphereGeometry(.055,10,7),...w)};
  if(kind==0){A(1,[.44,1.42,.12],[.5,1.72,.3]);k.cyl(m,.5,.05,.32,.02,2.1,.018,8);A(-1,[-.34,1.2,.06],[-.26,.98,.36])}
  if(kind==1){A(1,[.36,1.24,.1],[.3,1,.42]);k.box(m,.3,.1,.5,.06,.95,.025).box(m,.3,1.02,.5,.26,.045,.045);A(-1,[-.36,1.24,.06],[-.2,1,.36])}
  if(kind==2){A(1,[.34,1.22,.1],[.12,1.12,.34]);k.cyl(m,.05,1,.38,.07,.3,.1,10);A(-1,[-.34,1.22,.08],[-.08,1.02,.34])}
  if(kind==3){A(1,[.35,1.2,.08],[.24,.96,.4]);A(-1,[-.36,1.26,.1],[-.12,1.5,.24])}}

// everything above the clock cornice, stretched to the height measured in the front photograph
const CROWN=()=>new T.Matrix4().makeScale(1,1.2,1).setPosition(0,-.2*15.45,0);
function tower(k){const w=W_(),d=D_(),gr=mat.stone(GROOVE),blk=mat.flat(0x24282a,.55,.3),st=mat.stone(0x8f8f8b),br=mat.flat(0x7d6a43,.42,.75);
  // platform and its two steps
  k.box(st,0,-.4,0,14.6,.575,14.6).box(mat.stone(0xa5a49e),0,.17,0,13.9,.18,13.9);for(const s of[-1,1])k.box(st,0,.28,s*6.9,14,.07,.14).box(st,s*6.9,.28,0,.14,.07,14);
  // plain foot, then grooved courses with door, niche and slit sides
  k.box(w,0,Y0,0,4.78,1.38,4.78).box(d,0,Y0,0,4.84,.34,4.84).box(blk,0,1.7,0,2.7,4.7,2.7);sq(k,w,[[2.39,1.73],[B,1.8]]);
  sides(k,(q,i)=>{const arch=i%2==0;
    q.wall(gr,0,1.75,B-.06,2*B-.1,TOP-1.75,arch?[{x:0,y:i?.5:.75,w:2*RO,h:SP+RO-1.75-(i?.5:.75),arch:1}]:[-.45,.45].map(x=>({x,y:1.57,w:.4,h:2.42})),arch?.75:.6);rustic(q,w,arch,i);
    if(arch){const P=[[-.2,SP+RI-(i?.0:.02)],[.2,SP+RI-(i?0:.02)],[.4,TOP],[-.4,TOP]];poly(q,d,i?[[-.24,SP+RO-.35],[.24,SP+RO-.35],[.4,TOP],[-.4,TOP]]:[[-.21,SP+RO-.3],[.21,SP+RO-.3],[.4,TOP],[-.4,TOP]],B-.45,.5);
      if(!i){splay(q,w,2.5,B-.02,1.62);q.wall(w,0,2.5,1.64,2.2,TOP-2.6,[{x:0,y:0,w:2*RI,h:SP+RI-2.5,arch:1}],.12);q.box(blk,0,2.5,1.4,1.4,2.6,.04);
        // white folding grille below the fanlight
        for(let j=0;j<=16;j++)q.box(w,-.584+j*.073,2.52,j%2?1.5:1.54,.034,1.76,.03);for(const y of[2.56,3.4,4.24])q.box(w,0,y,1.54,1.2,.045,.03);}
      else{splay(q,w,2.3,B-.02,2.08,1.0);q.wall(w,0,2.3,2.1,2.1,SP+1.05-2.3,[{x:0,y:.42,w:1.16,h:SP+.58-2.72,arch:1}],.08);const N=[[.001,2.1]];for(let a=0;a<=8;a++)N.push([Math.max(.001,.58*Math.sin(a/8*Q)),1.58+.58*Math.cos(a/8*Q)-.0]);N.splice(0,1);N.push([.58,0]);q.add(w,new T.LatheGeometry(N.map(p=>new T.Vector2(...p)),14,Q,Math.PI),0,2.72,2.06).box(w,0,2.6,1.9,1.2,.13,.9);
        for(const s of[-1,1]){q.box(w,s*.8,2.62,2.2,.26,1.5,.22).box(w,s*.8,4.1,2.22,.36,.1,.28).box(w,s*.8,4.2,2.22,.42,.08,.32).box(w,s*.8,2.5,2.22,.34,.14,.28)}q.box(w,0,2.72,2.05,.6,.12,.5).box(w,0,2.84,2.05,.42,.1,.36);
        q.box(w,0,Y0,2.5,2.0,.75,.5).box(w,0,1.1,2.46,1.8,1.25,.4).box(w,0,2.3,2.48,2.02,.12,.5).box(w,0,2.42,2.44,1.84,.1,.4);for(const y of[1.25,2.12])q.box(w,0,y,2.67,1.4,.05,.04);for(const s of[-1,1])q.box(w,s*.68,1.25,2.67,.05,.9,.04)}}
    else{for(const x of[-.45,.45]){q.box(blk,x,3.32,1.75,.42,2.44,.04);for(let j=0;j<3;j++)q.box(blk,x-.1+j*.1,3.32,1.95,.02,2.42,.02);q.box(w,x,3.25,2.2,.4,.07,.32)}q.box(w,0,3.3,2.0,.5,2.5,.56)}});
  // balcony block in front of the door, with the memorial board
  k.box(w,0,Y0,3.05,5.1,2.05,1.5).box(w,0,Y0,3.12,2.75,2.05,1.5).box(d,0,Y0,3.05,5.18,.42,1.58).box(d,0,Y0,3.12,2.83,.42,1.58).box(w,0,2.3,3.08,5.3,.08,1.7).box(d,0,2.38,3.1,5.62,.17,1.9).box(blk,0,1.02,3.88,1.22,1.32,.05);k.add(board(),new T.PlaneGeometry(1.14,1.24),0,1.68,3.91);
  k.at(0,0,7.95,0,q=>{q.box(mat.stone(0x8f8f8b),0,-.2,0,1.35,1.62,.75).box(br,-.5,1.02,.385,.26,.3,.02)});
  // pylons, and the low walls that tie them to the tower
  for(const sx of[-1,1])for(const sz of[-1,1]){k.at(sx*5.25,Y0,sz*5.25,0,q=>{q.box(d,0,0,0,1.2,1.15,1.2).box(gr,0,1.15,0,.94,3,.94);for(let j=0;j<6;j++)q.box(w,0,1.17+j*.5,0,1.02,j==5?.52:.46,1.02);sq(q,w,[[.51,4.16],[.56,4.2],[.68,4.3]]);sq(q,d,[[.68,4.3],[.74,4.34],[.76,4.46],[.7,4.52],[0,4.52]]);sq(q,w,[[.5,4.52],[.47,4.6],[.17,6.22],[.12,6.32],[0,6.4]])});
    k.at(sx*3.72,Y0,sz*3.72,sx*sz*-Math.PI/4,q=>q.box(w,0,0,0,3.6,1.08,.34).box(w,0,1.08,0,3.6,.07,.42).box(d,0,0,0,3.62,.2,.38))}
  // steps that narrow between the front walls and the balcony block, and beds behind
  for(const s of[-1,1]){for(let j=0;j<5;j++){const z=4.75-j*.34,x1=z+.15;k.box(j%2?st:mat.stone(0xa5a49e),s*(2.5+x1)/2,Y0,z-.9,x1-2.5,.16*(j+1),1.8)}}
  // painted frieze between two charcoal cornices
  sq(k,d,[[B-.02,6.4],[B+.1,6.44],[B+.22,6.56],[B+.24,6.68],[2.2,6.74]]);sq(k,w,[[2.32,6.7],[2.32,6.98],[2.26,7.0],[2.26,8.1],[2.33,8.14],[2.38,8.3],[2.5,8.44]]);sq(k,d,[[2.5,8.44],[2.56,8.46],[2.62,8.62],[2.72,8.7],[2.73,8.84],[2.3,8.9]]);
  sides(k,(q,i)=>{strip(q,i,7.0,2.275,4.36,1.12);for(const x of[-1.5,0,1.5]){q.box(blk,x,6.72,2.42,.18,.03,.12).add(blk,new T.BoxGeometry(.2,.12,.1),x,6.83,2.42,0,.6).add(mat.lamp(),new T.BoxGeometry(.16,.015,.075),x,6.89,2.4,0,.6)}});
  // shaft: spreading foot, broad white faces, charcoal chamfers
  const a=2.09,f=1.72,ys=14.95;sq(k,w,[[2.3,8.86],[2.27,9.0],[2.17,9.35],[2.11,9.7],[a,9.95]]);k.box(blk,0,9.6,0,3.5,6,3.5);
  sides(k,(q,i)=>{const s=new T.Shape([[-a,9.95],[a,9.95],[f,10.4],[f,ys],[-f,ys],[-f,10.4]].map(p=>new T.Vector2(...p)));if(i%2==0)s.holes.push(new T.Path([[-.15,10.95],[-.15,12.5],[.15,12.5],[.15,10.95]].map(p=>new T.Vector2(...p))));q.add(w,new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),0,0,a-.3);
    if(i%2==0)q.box(w,0,10.88,a+.02,.42,.07,.14);
    quad(q,w,[a,9.95,a],[a,10.4,f],[f,10.4,a],[a,9.95,a]);quad(q,d,[f,10.4,a],[a,10.4,f],[a,ys,f],[f,ys,a]);
    // dial in its dark shouldered frame
    q.box(d,0,13.2,a+.03,2.16,2.3,.12).box(d,0,14.0,a+.03,2.5,.55,.1).box(d,0,13.35,a+.05,2.34,.25,.1);for(const s of[-1,1]){q.box(d,s*.8,13.02,a+.08,.6,.18,.22);for(let j=0;j<4;j++)q.box(d,s*.8-.21+j*.14,12.92,a+.1,.08,.1,.14)}
    q.add(d,new T.CylinderGeometry(1.06,1.06,.14,40),0,14.28,a+.1,0,Q);q.add(d,new T.TorusGeometry(.98,.075,8,44),0,14.28,a+.18);q.add(dial(),new T.CircleGeometry(.94,44),0,14.28,a+.18);
    for(const[t,L,W]of[[-1.0,.44,.075],[.95,.74,.055]]){const g=new T.BoxGeometry(W,L+.16,.02);g.translate(0,L/2-.08,0);q.add(blk,g,0,14.28,a+(W>.06?.205:.225),0,0,-t)}q.add(blk,new T.CylinderGeometry(.06,.06,.06,12),0,14.28,a+.22,0,Q)});
  const F1=lift(1.4,.55);sides(k,q=>gableFill(q,d,f,14.7,ys+.35,F1,1.2,a-1.2));ringCornice(k,d,a,f,ys,F1,[[0,-.36],[.09,-.33],[.1,-.2],[.2,-.12],[.22,0],[.34,.1],[.36,.2],[.47,.32],[.48,.44],[.3,.5],[-.4,.52]]);
  const y1=15.45,X0=k.X;k.X=X0.clone().multiply(CROWN());k.box(d,0,14.9,0,3.7,.53,3.7);
  // belfry
  const b=1.5,c=1.0;sides(k,(q,i)=>{q.wall(w,0,y1,b,2*c,3.45,[{x:0,y:.35,w:1.2,h:2.8,arch:1}],.32);quad(q,w,[c,y1,b],[b,y1,c],[b,18.9,c],[c,18.9,b]);quad(q,w,[b-.3,y1,c-.12],[c-.12,y1,b-.3],[c-.12,18.9,b-.3],[b-.3,18.9,c-.12]);
    q.add(w,new T.TorusGeometry(.66,.055,6,20,Math.PI),0,18.0,b+.02);for(const s of[-1,1]){q.box(w,s*.72,17.9,b+.02,.26,.1,.14);q.at(s*1.02,y1,1.66,0,p=>p.box(w,0,0,0,.44,.75,.4).box(w,0,.75,0,.5,.08,.46).cyl(w,0,.83,0,.2,.08,.17,14).cyl(w,0,.9,0,.165,2.02,.145,14).cyl(w,0,2.9,0,.15,.06,.2,14).box(w,0,2.96,0,.42,.08,.42).box(w,0,3.04,-.06,.36,.2,.36).box(d,0,3.22,-.04,.44,.06,.44))}
    poly(q,d,[[-.1,18.52],[.1,18.52],[.2,19.3],[-.2,19.3]],b-.1,.4);
    // seated figure on its pedestal, on the corner
    q.at(1.68,y1,1.68,Math.PI/4,p=>{p.box(w,0,0,0,.92,.12,.92).box(w,0,.12,0,.8,.72,.8).box(w,0,.84,0,.92,.1,.92);p.at(0,.94,-.06,0,r=>seated(r,i))})});
  const bell=[[.001,.62],[.2,.6],[.27,.5],[.31,.25],[.42,.06],[.48,0],[.4,.02]],bz=br;k.lathe(bz,0,16.5,0,bell.map(p=>[p[0]*1.5,p[1]*1.9]),24);for(let i=0;i<4;i++)k.lathe(bz,Math.cos(i*Q+Q/2)*.98,17.3,Math.sin(i*Q+Q/2)*.98,bell.map(p=>[p[0]*.5,p[1]*.7]),12);const wd=mat.wood(0x5a3a28);k.box(wd,0,17.68,0,2.5,.16,.18).box(wd,0,17.68,0,.18,.16,2.5).box(wd,0,18.88,0,2.9,.06,2.9);
  const F2=lift(1.5,.82);sides(k,q=>gableFill(q,w,1.2,18.6,18.92,F2,1.1,.6));ringCornice(k,d,1.68,1.2,18.92,F2,[[0,-.1],[.06,-.08],[.08,0],[.2,.08],[.22,.18],[.12,.22],[-.7,.24]]);
  // crown: stepped scrolls at the corners, corbels, lantern with four windows, dome and spire
  sq(k,w,[[1.5,18.95],[1.5,19.25],[1.3,19.3],[1.3,19.6],[1.12,19.68],[1.12,19.98],[1.2,20.02],[1.2,20.12]]);sq(k,d,[[1.2,20.12],[1.27,20.15],[1.27,20.25],[0,20.3]]);
  sides(k,q=>{for(let j=0;j<8;j++)q.box(w,-.77+j*.22,19.7,1.14,.1,.36,.12);q.at(0,0,0,Math.PI/4,p=>{for(const[r,y,h]of[[2.06,19.05,.2],[1.86,19.32,.18],[1.66,19.62,.17],[1.5,19.9,.13]])p.box(w,0,y-.12,r-.16,.5,h+.08,.42).add(w,new T.CylinderGeometry(h*.8,h*.8,.54,14),0,y+h*.5,r,0,0,Q);
      // bulging console against the lantern corner
      const s=new T.Shape();s.moveTo(.6,20.28);s.lineTo(1.36,20.28);s.bezierCurveTo(1.6,20.5,1.42,20.82,1.24,20.92);s.bezierCurveTo(1.36,21.1,1.2,21.42,.98,21.5);s.lineTo(.6,21.5);p.add(w,new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:false,curveSegments:8}),.17,0,0,-Q);p.add(w,new T.CylinderGeometry(.17,.17,.42,14),0,20.45,1.32,0,0,Q);p.add(w,new T.CylinderGeometry(.12,.12,.42,12),0,21.34,1.0,0,0,Q)});
    q.wall(w,0,20.25,.72,1.44,1.32,[{x:0,y:.2,w:.46,h:.84,arch:1}],.2).box(w,0,20.4,.75,.6,.06,.14);poly(q,d,[[-.05,21.24],[.05,21.24],[.09,21.5],[-.09,21.5]],.7,.06);q.box(blk,-.08,20.45,.6,.03,.8,.03).box(blk,.08,20.45,.6,.03,.8,.03)});k.box(blk,0,20.3,0,.7,1.2,.7);
  sq(k,d,[[.72,21.5],[.8,21.54],[.88,21.62],[.88,21.7],[0,21.74]]);k.lathe(w,0,21.7,0,[[.8,0],[.8,.07],[.77,.1],[.76,.24],[.7,.44],[.58,.64],[.42,.79],[.22,.88],[.13,.92],[.1,1.02],[.2,1.12],[.17,1.24],[.07,1.34],[.05,1.5],[.03,2.4],[.012,3.5]],28);
  k.X=X0;
  // plants that have rooted on the ledge, lightning strip and rain pipe
  const fern=mat.stone(0x46632c);for(const[x,y,z,n]of[[.1,8.88,2.5,16],[2.45,8.88,-1.2,8]])for(let i=0;i<n;i++){const t=i*2.4,g=new T.ConeGeometry(.03,.3+.12*(i%3),4);g.scale(1.6,1,.5);g.translate(0,.16,0);k.add(fern,g,x+Math.cos(t)*.08*(i%4),y,z,t,.35+.28*(i%3))}
  k.box(br,1.5,9.2,-2.12,.03,5.6,.015).box(br,1.5,1.8,-2.35,.03,4.6,.015)}

function square(k){const g=new T.PlaneGeometry(1,1).rotateX(-Q),st=mat.stone(0x8f8f8b),gs=mat.stone(0x8f8f8b),blk=mat.flat(0x24282a,.55,.3),pv=(x0,z0,x1,z1)=>{const q=g.clone(),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<4;i++){const x=p.getX(i)<0?x0:x1,z=p.getZ(i)<0?z0:z1;p.setXYZ(i,x,.08,z);u.setXY(i,(x+2.6)/10,-(z-7.4)/10)}k.add(paving(),q)};
  pv(-29.5,-18.6,21.3,16);k.box(st,-4.1,-.4,16.05,51,.49,.25).box(st,21.35,-.4,-1.2,.25,.49,34.5);
  // granite seats in two rows, clipped hedge at the top of the bank, bins and lamp posts
  for(const[x,z]of SEATS)k.box(gs,x,.08,z,.42,.12,.42).box(gs,x,.2,z,.34,.18,.34).box(gs,x,.38,z,.62,.14,.62);
  const green=mat.stone(0x46632c),r=v=>{const s=Math.sin(v*127.1)*43758.5;return s-Math.floor(s)-.5};for(const[z,L]of[[4.5,22],[-15.6,4]]){k.box(st,20.6,.0,z,1.3,.4,L);const h=new T.BoxGeometry(1.15,.85,L-.15,6,5,Math.ceil(L*4)),p=h.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),v=X*3.1+Y*7.7+Z*5.3;p.setXYZ(i,X+r(v)*.16,Y+r(v+1)*.15,Z+r(v+2)*.16)}h.computeVertexNormals();k.add(green,h,20.6,.8,z)}
  for(const[x,z]of[[19.2,-8.2],[-20.5,13.5]])k.at(x,.08,z,0,q=>{for(let j=0;j<8;j++)q.box(mat.wood(0x5a3a28),(j%4-1.5)*.13,.06,j<4?.24:-.24,.1,.72,.03);q.box(blk,0,.02,0,.5,.8,.44);for(const s of[-1,1])q.box(blk,s*.25,0,0,.05,1.12,.05);q.box(blk,0,1.1,0,.58,.05,.5)});
  k.box(blk,-1.7,.08,14.9,30,.012,.26);for(let i=0;i<60;i++)k.box(st,-16.6+i*.5,.08,14.9,.045,.02,.26)}

export function build(){const k=new Kit();square(k);tower(k);for(const[x,z,r,L,n,D]of[REAR,WING])k.at(x,0,z,r,q=>arcade(q,L,n,D));return k.done()}

export function far(){const k=new Kit(),w=wash(WHITE,.27),d=wash(DARK,.29),blk=mat.flat(0x24282a,.55,.3),f=mat.flat(0x8b6655,.7);
  k.box(mat.flat(0xa3a19a,.9),-4.1,-.3,-1.3,50.8,.38,34.6);k.box(w,0,0,0,4.7,8.5,4.7).box(w,0,0,3.1,5.3,2.5,1.7).box(d,0,8.45,0,5.4,.4,5.4);k.box(w,0,8.8,0,4.05,6,4.05).box(d,0,14.75,0,5,.75,5);const X0=k.X;k.X=CROWN();k.box(w,0,15.4,0,3.2,3.5,3.2).box(d,0,18.9,0,3.8,.25,3.8).box(w,0,19.1,0,2.4,1.1,2.4).box(w,0,20.2,0,1.8,1.4,1.8);
  k.cyl(w,0,21.6,0,.82,.95,.3,5).box(w,0,22.5,0,.08,2.6,.08);k.X=X0;sides(k,q=>{quad(q,f,[-2.15,7,2.38],[2.15,7,2.38],[2.15,8.1,2.38],[-2.15,8.1,2.38]);quad(q,blk,[-.6,15.9,1.63],[.6,15.9,1.63],[.6,18.5,1.63],[-.6,18.5,1.63]);q.add(dial(),new T.CircleGeometry(.95,8),0,14.2,2.52);q.box(w,1.7,15.4,1.7,.8,2.6,.8)});
  for(const x of[-5.25,5.25])for(const z of[-5.25,5.25])k.box(w,x,0,z,1.05,4.7,1.05).add(w,new T.ConeGeometry(.65,1.9,4,1,true),x,5.65,z,Math.PI/4);
  for(const[x,z,r,L,,D]of[REAR,WING])k.at(x,0,z,r,q=>q.box(blk,0,0,-D/2,L-.4,4.2,D-1).box(lime(0xf1f0ea,{age:.4,ledges:[5.05,7.5],foot:.6}),0,4.1,-D/2,L,3.4,D-.3).hip(mat.flat(0x6d7472,.55,.35),0,7.5,-D/2,L,D,1.15,.4));return k.done(false)}
