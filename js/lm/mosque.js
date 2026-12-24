// Masjid Sultan Idris Shah II, the Perak State Mosque: white 1960s hall behind pierced concrete screens, 66 pointed domes round one big dome, 38 m minaret.
// Local axes: +x is the qibla (west) end, +z faces Jalan Dato Sagor and the clock tower. Origin = middle of the main hall.
import {Kit,mat,T,night} from './kit.js';import {normalWorld,positionWorld,positionLocal,color,mix,smoothstep,mx_noise_float,fract,float,vec3} from 'three/tsl';
export const info={id:'mosque',name:'Masjid Sultan Idris Shah II',cat:'mosque',x:290.4,z:126.8,ry:2.7706,hide:18,clear:46,label:33,solid:[[0,0,88,37.8],[0,24.4,13.6,10],[-40.7,22,5.4,5.4],[-39.5,-24.5,9,11.4],[21,28,9.4,.8]],enter:[0,31]};
const W=88,D=37.8,F=4.6,R1=10.2,BX=W/13,BZ=D/6,UX=82/13,UZ=33/6,TOP=12.9;
const memo={},once=(k,f)=>memo[k]??=f();
// weathered gold: laid in rows of small tiles, dusty near the bottom, lit from below at night
const gold=()=>once('gold',()=>{const m=new T.MeshStandardNodeMaterial({metalness:.4}),q=positionLocal,n=mx_noise_float(vec3(q.x.mul(3.1),q.y.mul(3.1),q.z.mul(3.1))).mul(.5).add(.5),c=mx_noise_float(q.mul(11)).mul(.5).add(.5),row=fract(q.y.div(.32)),line=smoothstep(.0,.07,row);m.colorNode=mix(color(0xa86f1c),color(0xe0a636),n.mul(.35).add(c.mul(.16)).add(.36)).mul(line.mul(.22).add(.78));m.roughnessNode=float(.3).add(n.mul(.18));m.emissiveNode=color(0xe08a24).mul(night).mul(normalWorld.y.mul(-.8).add(.55).clamp(.03,1)).mul(.4);return m});
// same plaster, washed by floodlights after dark, strongest near the lamps
const lit=(k,src,y0,y1)=>once(k,()=>{const m=new T.MeshStandardNodeMaterial();m.colorNode=src.colorNode;m.roughnessNode=src.roughnessNode;m.normalNode=src.normalNode;m.emissiveNode=color(0xffc27a).mul(night).mul(smoothstep(y1,y0,positionLocal.y).pow(1.6).mul(.3).add(.025)).mul(normalWorld.y.mul(-.75).add(.62).clamp(0,1)).mul(normalWorld.x.abs().mul(-.45).add(1)).mul(mx_noise_float(positionWorld.mul(.33)).mul(.45).add(.8)).mul(src.colorNode);return m});
const white=()=>mat.plaster(0xf1eee6,.22),trim=()=>mat.plaster(0xfaf8f2,.1),paving=()=>mat.stone(0xb7b0a3),leaf=()=>mat.flat(0x3f5f34,.95);
// oval dome that ends in a point, with its needle
const PRO=[[1,0],[1.055,.2],[1.05,.42],[.96,.7],[.76,.98],[.47,1.24],[.2,1.45],[.03,1.66]];
const pointed=(k,m,x,y,z,r,n=14,needle=.75)=>{k.lathe(m,x,y,z,PRO.map(p=>[p[0]*r,p[1]*r]),n);k.add(m,new T.CylinderGeometry(.012*r+.01,.045*r+.02,needle*r,5,1,true),x,y+(1.6+needle/2)*r,z)};
// 66 roof domes: 13 by 6 with the middle 3 by 4 left for the main dome
const spots=[];for(let i=0;i<13;i++)for(let j=0;j<6;j++)if(!(Math.abs(i-6)<2&&j>0&&j<5))spots.push([(i-6)*UX,(j-2.5)*UZ]);
// pierced panel: eight-pointed stars with small diamonds between
const screen=(w,h,nx,ny,th)=>{const s=new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p=>new T.Vector2(...p))),cx=w/nx,cy=h/ny,hole=(x,y,n,f)=>{const p=new T.Path();for(let i=0;i<n;i++){const[r,a]=f(i);p[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}p.closePath();s.holes.push(p)},R=Math.min(cx,cy)*.43;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)hole(-w/2+cx*(i+.5),cy*(j+.5),16,q=>[q%2?R*.765:R,-q*Math.PI/8]);for(let i=1;i<nx;i++)for(let j=1;j<ny;j++)hole(-w/2+cx*i,cy*j,4,q=>[R*.4,-q*Math.PI/2]);
  const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});g.translate(0,0,-th);return g};
// raised star frame round each opening, open at the back where it meets the panel
const frontOnly=g=>{const a=g.index?g.toNonIndexed():g,P=a.attributes.position.array,N=a.attributes.normal.array,U=a.attributes.uv.array,o=[[],[],[]];for(let i=0;i<P.length/3;i+=3){if(N[i*3+2]<-.9)continue;for(let j=i*3;j<i*3+9;j++){o[0].push(P[j]);o[1].push(N[j])}for(let j=i*2;j<i*2+6;j++)o[2].push(U[j])}const b=new T.BufferGeometry();['position','normal','uv'].forEach((n,i)=>b.setAttribute(n,new T.Float32BufferAttribute(o[i],i<2?3:2)));return b};
const starRing=(R,R2,th)=>{const v=(r,d)=>Array.from({length:16},(_,i)=>{const a=d*i*Math.PI/8,q=i%2?r*.765:r;return new T.Vector2(Math.cos(a)*q,Math.sin(a)*q)}),s=new T.Shape(v(R2,1));s.holes.push(new T.Path(v(R,-1)));return frontOnly(new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}))};
const board=()=>mat.picture('mosque-board',1024,512,(c,w)=>{c.fillStyle='#f3efe4';c.fillRect(0,0,w,256);c.strokeStyle='#b98a2c';c.lineWidth=8;c.strokeRect(14,14,w-28,228);c.fillStyle='#2c4a3a';c.textAlign='center';c.font='bold 62px Georgia,serif';c.fillText('MASJID SULTAN',w/2,108,940);c.fillText('IDRIS SHAH II',w/2,192,940);
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#c8102e';c.fillRect(0,256+i*256/14,512,19)}c.fillStyle='#0b2a6f';c.fillRect(0,256,256,146);c.fillStyle='#ffcc00';c.beginPath();c.arc(100,329,54,0,7);c.fill();c.fillStyle='#0b2a6f';c.beginPath();c.arc(120,329,46,0,7);c.fill();c.fillStyle='#ffcc00';c.beginPath();for(let i=0;i<28;i++){const r=i%2?20:44,a=i*Math.PI/14;c.lineTo(168+Math.cos(a)*r,329+Math.sin(a)*r)}c.fill();
  ['#fff','#f7c600','#111'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(512,256+i*85.4,512,86)})});
const card=(w,h,u0,v0,u1,v1,wave=0)=>{const g=new T.PlaneGeometry(w,h,wave?8:1,1),p=g.attributes.position,q=g.attributes.uv;for(let i=0;i<p.count;i++){if(wave){const u=q.getX(i);p.setZ(i,Math.sin(u*7)*.14*u);p.setY(i,p.getY(i)-u*u*.3)}q.setXY(i,u0+(u1-u0)*q.getX(i),v0+(v1-v0)*q.getY(i))}g.computeVertexNormals();return g};
const bothSides=g=>{const b=g.toNonIndexed(),n=b.attributes.position.count;for(const a of['position','uv']){const t=b.attributes[a],s=t.itemSize,r=t.array;for(let i=0;i<n;i+=3)for(let c=0;c<s;c++){const x=r[(i+1)*s+c];r[(i+1)*s+c]=r[(i+2)*s+c];r[(i+2)*s+c]=x}}b.computeVertexNormals();return b};

// the part of the prayer hall seen through the porch doors: carpet with prayer rows, pillars, lamps
function hall(k,px,y,z,h,w,t,g,lamp){const L=13.6;k.box(mat.flat(0x7c2b2a,.98),0,y-.02,z-L/2,px*2,.04,L);for(let i=0;i<11;i++)k.box(t,0,y+.02,z-1.2-i*1.2,px*2,.006,.07);k.box(w,0,y,z-L,px*2,h,.2);k.box(t,0,y+h-.12,z-L/2,px*2,.1,L);
  for(const x of[-5.2,0,5.2]){k.add(mat.flat(0x35695f,.6),new T.PlaneGeometry(3.4,3.6),x,y+2.2,z-L+.12);k.add(g,new T.TorusGeometry(.95,.05,5,24),x,y+2.4,z-L+.15)}
  for(const e of[-1,1])for(const d of[4.5,9])k.cyl(t,e*3.3,y,z-d,.32,h-.1,.32,16);for(const d of[3,7.5]){k.cyl(g,0,y+h-1.3,z-d,.03,1.2,.03,6);for(const[r,q]of[[1.2,1.5],[.7,1.2]]){k.add(g,new T.TorusGeometry(r,.035,5,24),0,y+h-q,z-d,0,Math.PI/2);for(let i=0;i<12;i++)k.add(lamp,new T.IcosahedronGeometry(.075,1),Math.cos(i*Math.PI/6)*r,y+h-q+.1,z-d+Math.sin(i*Math.PI/6)*r)}}}

export function build(){
  const k=new Kit(),w=lit('w',white(),4,30),t=lit('t',trim(),2,40),g=gold(),bz=mat.flat(0x4d4236,.45,.6),dado=mat.stone(0x8a8378),lamp=mat.lamp(0xffdcae),gl=mat.glass(0x1d2a30,.8),st=paving(),wd=mat.wood(0x5b3820),steel=mat.steel();
  const pipe=(q,x,y,z,h)=>{q.cyl(t,x,y,z,.06,h,.06,8);for(let i=.6;i<h;i+=1.8)q.box(t,x,y+i,z,.17,.05,.14)};
  // plinth and ground floor, set back behind the pillars
  k.box(st,0,-1.4,0,W+2.4,1.55,D+2.4).box(st,0,-1.4,0,W+3.4,1.4,D+3.4);
  const gx=W-7,gz=D-7,row=n=>Array.from({length:n},(_,i)=>i-(n-1)/2);
  const win=(n,p)=>row(n).map((i,j)=>j%3==1?{x:i*p,y:.05,w:2.2,h:2.9}:{x:i*p,y:1,w:3.6,h:2.1});
  for(const s of[1,-1]){k.wall(w,0,.15,s*gz/2,gx,F-.55,win(13,gx/13),.35,s>0?0:Math.PI);k.wall(w,s*gx/2,.15,0,gz,F-.55,win(6,gz/6),.3,s*Math.PI/2)}
  k.box(mat.flat(0x2a2c2c,.8),0,.15,0,gx-2.6,F-.6,gz-2.6);
  const ground=(n,p,z,ry)=>k.at(0,.15,0,ry,q=>row(n).forEach((i,j)=>{const x=i*p;if(j%3==1){q.box(gl,x,.05,z-.28,2.1,2.85,.05);q.box(t,x,2.95,z+.02,2.6,.14,.18);for(const e of[-1,1]){q.box(t,x+e*1.12,.05,z-.05,.12,2.95,.2);q.box(wd,x+e*.52,.05,z-.2,.98,2.1,.07);for(const b of[.2,1.1])q.box(mat.wood(0x74492a),x+e*.52,b,z-.155,.7,.75,.03);q.box(steel,x+e*.12,.95,z-.13,.035,.35,.05)}q.box(wd,x,2.15,z-.2,2.1,.09,.09);q.box(st,x,0,z+.3,2.6,.08,.7)}
    else{q.window(x,1,z-.1,3.6,2.1,{frame:t,glass:gl,bars:4});for(let a=0;a<4;a++)for(const e of[-1,1])q.box(steel,x+(a-1.5)*.9+e*.2,1,z-.13,.018,1.3,.018);q.box(t,x,3.15,z+.12,4,.1,.5)}
    q.box(dado,x+(j%3==1?0:0),0,z+.02,j%3==1?.01:p-.0,.5,.05);q.cyl(bz,x,F-.78,z+1.7,.2,.06,.2,12);q.cyl(lamp,x,F-.84,z+1.7,.17,.07,.17,12)}));
  for(const s of[1,-1]){ground(13,gx/13,gz/2,s>0?0:Math.PI);ground(6,gz/6,gx/2,s*Math.PI/2)}
  // floor slab with a stepped edge
  k.box(w,0,F-.75,0,W-.5,.35,D-.5).box(t,0,F-.4,0,W+.5,.55,D+.5);
  // upper hall: glass wall behind the screens
  const gw=W-3.4,gd=D-3.4,gh=R1-F-.1,px=BX*1.5-.2;k.box(gl,0,F+.1,-gd/2,gw,gh,.1);for(const s of[1,-1]){k.box(gl,s*gw/2,F+.1,0,.1,gh,gd);k.box(gl,s*(gw/2+px)/2,F+.1,gd/2,gw/2-px,gh,.1);k.box(w,s*(px+.1),F+.1,gd/2-7,.2,gh,14)}
  hall(k,px,F+.15,gd/2,gh,w,t,g,lamp);
  for(const s of[1,-1])for(let i=0;i<13;i++)if(s<0||Math.abs(i-6)>1)for(const e of[-1,1])k.box(lamp,(i-6)*BX+e*1.4,R1-.08,s*(D/2-1),.9,.07,.14);

  for(const s of[1,-1]){for(let i=0;i<=39;i++)k.box(t,(i-19.5)*(W-3.4)/39,F+.1,s*(D/2-1.66),.1,R1-F,.14);for(let i=0;i<=18;i++)k.box(t,s*(W/2-1.66),F+.1,(i-9)*(D-3.4)/18,.14,R1-F,.1);k.box(t,0,F+2.7,s*(D/2-1.66),W-3.4,.12,.16)}
  const sw=.55,mk=(b)=>screen(b-sw,5.15,3,3,.32),rg=b=>{const R=Math.min((b-sw)/3,5.15/3)*.43;return starRing(R,R*1.15,.07)},rx=rg(BX),rz=rg(BZ),stars=(q,ge,b)=>{for(let a=0;a<3;a++)for(let c=0;c<3;c++)q.add(w,ge,(a-1)*(b-sw)/3,(c+.5)*5.15/3,-.005)},panel=(ge,ri,b,x,z,ry)=>k.at(x,F+.4,z,ry,q=>{q.add(t,ge);stars(q,ri,b);q.box(w,0,-.02,.03,b-sw,.14,.12);q.box(w,0,5.06,.03,b-sw,.14,.12)}),sx=mk(BX),sz=mk(BZ),sh=F+.4;
  for(let i=0;i<13;i++){const x=(i-6)*BX;if(Math.abs(i-6)>1)panel(sx,rx,BX,x,D/2-.25,0);if(i<1||i>5)panel(sx,rx,BX,x,-D/2+.25,Math.PI);else k.at(x,0,-D/2+.35,Math.PI,q=>{q.wall(w,0,sh,0,BX-.5,5.2,[{x:0,y:1,w:3.6,h:2.4}],.3);q.window(0,sh+1,-.08,3.6,2.4,{frame:t,glass:gl,bars:4})})}
  for(let i=0;i<6;i++)for(const s of[1,-1])panel(sz,rz,BZ,s*(W/2-.25),(i-2.5)*BZ,s*Math.PI/2);
  // slim pillars run past both floors
  const pil=(x,z,ry)=>k.at(x,0,z,ry,q=>{q.box(t,0,.15,-.35,.5,F-.5,1.1);q.box(t,0,F,.0,.42,R1-F+.2,.85);q.box(dado,0,.15,-.35,.72,.5,1.32);q.box(t,0,F-1.05,-.35,.72,.16,1.3);q.box(t,0,F-.9,-.35,.9,.16,1.5);q.box(w,0,F+.35,.44,.2,R1-F-.6,.06);q.box(w,0,R1-.35,.12,.62,.3,1)});
  for(let i=0;i<=13;i++)for(const s of[1,-1])pil((i-6.5)*BX*.9965,s*(D/2-.1),s>0?0:Math.PI);for(let i=1;i<6;i++)for(const s of[1,-1])pil(s*(W/2-.1),(i-3)*BZ,s*Math.PI/2);
  // lower roof, then the raised tier with its strip of high windows
  k.box(t,0,R1,0,W+2.4,.3,D+2.4).box(w,0,R1+.3,0,W+1.8,.4,D+1.8);
  for(const s of[1,-1]){const a=s>0?0:Math.PI;k.dentils(w,0,R1-.3,s*(D/2+.35),W+.8,a,.26);k.dentils(w,s*(W/2+.35),R1-.3,0,D+.8,s*Math.PI/2,.26);
    k.mould(t,0,R1+.68,s*(D/2+.9),W+1.8,[[0,0],[.16,.02],[.2,.12],[.1,.16],[.1,.24]],a).mould(t,s*(W/2+.9),R1+.68,0,D+1.8,[[0,0],[.16,.02],[.2,.12],[.1,.16],[.1,.24]],s*Math.PI/2);
    k.mould(t,0,F-.4,s*(D/2+.25),W+.5,[[0,-.1],[.06,-.1],[.14,.08],[.14,.42],[.06,.5]],a).mould(t,s*(W/2+.25),F-.4,0,D+.5,[[0,-.1],[.06,-.1],[.14,.08],[.14,.42],[.06,.5]],s*Math.PI/2);
    for(const x of[-37.2,-23.7,23.7,37.2])pipe(k,x,.15,s*(gz/2+.08),F-.6);k.box(bz,0,.155,s*(D/2+1),W+1,.02,.22);k.box(bz,s*(W/2+1),.155,0,.22,.02,D+1)}
  for(const x of[-38,-30.5,3,9.5,23,29.8])k.aircon(x,.6,-gz/2-.02,Math.PI);
  const uw=82,ud=33,uy=R1+.7,uh=TOP-.5-uy;
  k.box(gl,0,uy,0,uw-1.2,uh,ud-1.2);
  for(const s of[1,-1]){for(let i=0;i<=26;i++)k.box(w,(i-13)*UX/2*.985,uy,s*(ud/2-.55),i%2?.22:.7,uh,.45);for(let i=0;i<=12;i++)k.box(w,s*(uw/2-.55),uy,(i-6)*UZ/2*.965,.45,uh,i%2?.22:.7);k.box(w,0,uy,s*(ud/2-.55),uw-1,.35,.4);k.box(w,s*(uw/2-.55),uy,0,.4,.35,ud-1)}
  k.box(t,0,TOP-.5,0,uw+.9,.5,ud+.9);
  const deck=mat.stone(0xb3aea2);k.box(deck,0,TOP,0,uw-.2,.06,ud-.2).box(deck,0,R1+.7,0,W+1.4,.05,D+1.4);for(const s of[1,-1]){k.box(w,0,TOP,s*(ud/2+.25),uw+.9,.5,.2);k.box(w,s*(uw/2+.25),TOP,0,.2,.5,ud+.9);for(let i=0;i<12;i++)k.cyl(bz,(i-5.5)*UX,TOP+.05,s*(ud/2-.6),.11,.14,.11,8)}
  // crossed roof beams carry the domes
  for(let i=0;i<13;i++)k.box(w,(i-6)*UX,TOP,0,.5,.45,ud+.4);for(let j=0;j<6;j++)k.box(w,0,TOP,(j-2.5)*UZ,uw+.4,.45,.5);
  for(const[x,z]of spots){k.add(t,new T.CylinderGeometry(2.02,2.12,.8,14,1,true),x,TOP+.4,z);k.add(t,new T.RingGeometry(1.7,2.03,14,1),x,TOP+.8,z,0,-Math.PI/2);k.lathe(t,x,TOP+.78,z,[[2.12,0],[2.16,.08],[2.08,.16],[1.8,.2]],16);pointed(k,g,x,TOP+.9,z,1.85,18);k.add(g,new T.OctahedronGeometry(.13,1),x,TOP+.9+1.85*1.78,z)}
  // main dome
  k.box(w,0,TOP,0,18,.7,20.5);k.cyl(t,0,TOP+.7,0,8.1,.4,8.1,32);k.cyl(gl,0,TOP+1.1,0,6.75,1.9,6.75,32);for(let i=0;i<24;i++){const a=i*Math.PI/12;k.box(t,Math.sin(a)*6.95,TOP+1.1,Math.cos(a)*6.95,.5,1.9,.6,a);const b=a+Math.PI/24;k.add(t,new T.TorusGeometry(.62,.08,5,10,Math.PI),Math.sin(b)*6.86,TOP+2.25,Math.cos(b)*6.86,b);k.box(w,Math.sin(a)*7.45,TOP+3,Math.cos(a)*7.45,.3,.62,.34,a)}k.cyl(t,0,TOP+3,0,7.6,.45,7.6,32);k.cyl(t,0,TOP+3.45,0,6.9,.35,6.9,32);
  k.lathe(g,0,TOP+3.8,0,Array.from({length:22},(_,i)=>{const u=i/21*(PRO.length-1),a=Math.min(PRO.length-2,u|0),f=u-a,p=n=>PRO[Math.max(0,Math.min(PRO.length-1,n))],c=n=>{const[A,B,C,E]=[p(a-1)[n],p(a)[n],p(a+1)[n],p(a+2)[n]];return .5*(2*B+(C-A)*f+(2*A-5*B+4*C-E)*f*f+(3*B-A-3*C+E)*f**3)};return[Math.max(.02,c(0))*6.5,c(1)*6.5]}),40);
  k.add(g,new T.CylinderGeometry(.05,.24,3.2,8),0,TOP+3.8+12,0).add(g,new T.SphereGeometry(.38,10,8),0,TOP+3.8+11.2,0);
  // entrance: broad stair up to a porch with three pointed arches
  const pz=D/2+2.5,pw=BX*3,ph=7.7;
  k.box(t,0,F-.4,D/2+1.2,pw+.6,.55,3.2).box(w,0,F-.75,D/2+1,pw,.35,2.8);
  k.wall(t,0,F+.15,pz,pw,ph,row(3).map(i=>({x:i*BX,y:.02,w:5,h:6.3,arch:'point'})),.55);
  for(const s of[1,-1]){k.wall(t,s*pw/2,F+.15,D/2+1.1,2.7,ph,[{x:0,y:1.05,w:1.5,h:5,arch:'point'}],.4,s*Math.PI/2);k.box(t,s*(pw/2-.35),.15,pz-.5,.6,F-.8,.8);k.box(t,s*BX/2,.15,pz-.5,.6,F-.8,.8);k.box(t,s*BX/2,F+.15,pz+.12,.5,ph,.3);k.box(t,s*(pw/2-.25),F+.15,pz+.12,.5,ph,.3);
    // rail in the side arches of the porch
    for(let i=0;i<17;i++)k.box(steel,s*(6.7+i*.2),F+.15,pz-.25,.03,1,.03);k.box(steel,s*8.3,F+1.15,pz-.25,3.4,.06,.07)}
  k.box(t,0,F+.15+ph,D/2+.6,pw+1.2,.45,4.9).box(w,0,F+.6+ph,D/2+.4,pw+.4,.3,4.2);
  k.wall(w,0,F+.15,D/2-1.38,pw,5.5,row(3).map(i=>({x:i*BX,y:.001,w:3.5,h:4.95})),.32);for(const i of row(3))k.at(i*BX,F+.15,D/2-1.35,0,q=>{for(const e of[-1,1]){q.at(e*1.72,0,-.12,e*(i?.12:1.15),h=>{h.box(wd,-e*.85,.04,0,1.68,3.1,.09);for(const f of[1,-1])for(let b=0;b<3;b++)for(const c of[-1,1])h.box(mat.wood(0x74492a),-e*.85+c*.39,.25+b*.95,f*.055,.62,.8,.04);for(const f of[1,-1])h.box(g,-e*1.52,1.1,f*.1,.05,.6,.06)});q.box(t,e*1.8,0,.08,.18,5.05,.2);q.lathe(lamp,e*2.7,2.7,.22,[[.05,0],[.16,.12],[.18,.4],[.12,.6],[.02,.7]],8);q.box(bz,e*2.7,3.35,.12,.1,.06,.3)}
    q.box(t,0,3.18,-.1,3.5,.16,.2);q.box(t,0,4.95,.08,3.8,.16,.24);q.box(gl,0,3.34,-.2,3.4,1.6,.04);for(let a=-3;a<=3;a++)q.box(t,a*.48,3.34,-.14,.05,1.6,.06);q.box(t,0,4.1,-.14,3.4,.05,.06);q.box(bz,0,.0,.5,2.6,.03,.9)});
  // porch arch edges, ceiling lamps, shoe racks, notice board
  for(const i of row(3)){k.at(i*BX,F+.17,pz+.02,0,q=>{for(const e of[-1,1]){const c=new T.CatmullRomCurve3([[2.5,0],[2.5,2],[2.5,3.9],[2.34,4.66],[1.875,5.32],[1.09,5.87],[0,6.3]].map(p=>new T.Vector3(e*p[0]*1.035,p[1]*1.01,0)));q.add(w,new T.TubeGeometry(c,18,.1,5),0,0,0)}q.add(g,starRing(.3,.42,.05),0,6.95,0)});k.cyl(bz,i*BX,F+ph-.35,D/2+.7,.03,.5,.03,6);k.lathe(lamp,i*BX,F+ph-1.05,D/2+.7,[[.06,0],[.3,.15],[.36,.4],[.28,.65],[.1,.75]],12);k.add(bz,new T.TorusGeometry(.37,.03,5,16),i*BX,F+ph-.64,D/2+.7,0,Math.PI/2)}
  for(const e of[-1,1])k.at(e*(pw/2-.55),F+.15,D/2+.55,-e*Math.PI/2,q=>{for(let y=0;y<3;y++)q.box(wd,0,.1+y*.4,.05,1.8,.05,.38);for(const x of[-.9,.9])q.box(wd,x,0,.05,.05,1.1,.38);for(let n=0;n<9;n++)q.box([bz,wd,dado][n%3],-.7+(n%5)*.34,.15+(n%3)*.4,.08,.2,.09,.27)});
  k.at(9,.15,gz/2+.06,0,q=>{q.box(wd,0,1.15,0,1.5,1.05,.08);q.box(mat.flat(0x35695f,.6),0,1.2,.03,1.38,.95,.05);for(let n=0;n<6;n++)q.box(t,-.46+(n%3)*.45,1.25+(n>2)*.44,.055,.3,.38,.012)});
  const N=27,z0=pz+.25,run=.3,rise=(F+.15)/N;for(let i=0;i<N;i++){const y=(N-1-i)*rise;k.box(st,0,Math.max(-.6,y-.5),z0+(i+.5)*run,12.6,Math.min(.5,y+.6)+rise,run+.02);k.box(dado,0,y+rise-.005,z0+i*run+.27,12.6,.012,.05)}
  const L=N*run,para=new T.ExtrudeGeometry(new T.Shape([[0,-.6],[L+.5,-.6],[L+.5,.75],[L,.75],[0,F+.95]].map(p=>new T.Vector2(...p))),{depth:.45,bevelEnabled:false});para.rotateY(-Math.PI/2);
  for(const x of[6.75,-6.3])k.add(t,para,x,0,z0);const sl=Math.atan2(F+.15,L);for(const x of[-2.1,2.1]){k.add(steel,new T.BoxGeometry(.06,.06,Math.hypot(L,F+.15)),x,(F+.15)/2+.95,z0+L/2,0,sl);for(let i=0;i<9;i++)k.box(steel,x,F+.15-(i+.5)*L/9*(F+.15)/L-.05,z0+(i+.5)*L/9,.04,1,.04)}
  // rear wing at the east end
  k.at(-39.5,0,-D/2-5.6,0,q=>{q.box(st,0,-1.4,0,10,1.55,12);q.box(w,0,.15,0,8.4,R1-.4,11);q.box(t,0,F-.4,0,9.2,.5,11.6);q.box(t,0,R1-.3,0,9.8,.5,12);q.box(deck,0,R1+.2,0,9.2,.05,11.4);for(const s of[1,-1]){q.box(w,s*4.75,R1+.2,0,.18,.55,12);pipe(q,s*3.9,.15,-5.56,R1-.5);q.aircon(s*.9,F+1.2,-5.52,Math.PI);q.box(dado,s*4.22,.15,0,.06,.5,11)}q.box(w,0,R1+.2,-5.9,9.6,.55,.18);q.dentils(w,0,R1-.62,-5.5,8.4,Math.PI,.22);q.box(wd,0,.15,-5.5,1.5,2.2,.12);q.box(t,0,2.4,-5.8,2.4,.14,.9);q.box(lamp,0,2.32,-5.75,.5,.07,.14);for(const s of[1,-1])for(const z of[-3.4,0,3.4])for(const y of[1,F+1.2])q.window(s*4.36,y,z,1.8,2.4,{ry:s*Math.PI/2,frame:t,glass:gl});for(const x of[-2.2,2.2])for(const y of[1,F+1.2])q.window(x,y,-5.66,1.8,2.4,{ry:Math.PI,frame:t,glass:gl})});
  // minaret, 38 m to the tip
  k.at(-40.7,0,22,0,q=>{const top=26.6;q.box(st,0,-1.4,0,6.4,1.6,6.4).box(w,0,.2,0,5.2,.8,5.2).box(gl,0,1,0,3.0,top-1,3.0).box(dado,0,.95,0,5.4,.14,5.4);
    for(let i=0;i<4;i++)q.at(0,0,0,i*Math.PI/2,h=>{h.box(w,1.62,1,1.62,1.05,top-1,1.05);h.box(t,1.62,1,2.17,.3,top-1,.14);h.box(t,1.62-.0,1,-2.17,.3,top-1,.14);h.box(t,0,1,1.7,.22,top-1,.36);for(let y=1.6;y<top-.6;y+=.92)h.box(t,0,y,1.66,2.3,.34,.3);for(const y of[9.4,18])h.box(t,0,y,1.8,4.5,.5,.95);
      h.wall(t,0,top+2,1.95,3.9,4.3,[{x:0,y:.02,w:2.3,h:3.7,arch:'point'}],.4);h.add(t,screen(5.9,1.1,6,1,.14),0,top+1.75,3.02);h.box(t,0,top+2.82,3,6.2,.12,.26);h.box(w,3,top+1.75,3,.4,1.35,.4);h.dentils(w,0,top-.42,2.18,4.3,0,.2);h.box(t,0,top+6.15,2.2,4.7,.2,.3);h.add(g,starRing(.2,.3,.05),0,top+6,2);h.box(steel,0,top+3.05,3.03,6,.04,.04);
      h.at(1.3,top+3.6,2.05,0,z=>{z.add(steel,new T.CylinderGeometry(.3,.07,.55,12,1,true),0,0,.35,0,Math.PI/2);z.add(mat.flat(0x2a2c2c,.8),new T.CircleGeometry(.24,12),0,0,.5);z.box(steel,0,-.12,.05,.12,.24,.16)});for(let y=3;y<top-1;y+=3.2)h.box(w,1.62,y,2.17,1.06,.1,.12)});q.box(lamp,0,top+5.9,0,1.6,.12,1.6);q.box(wd,0,1,2.0,1.2,2.4,.3);q.box(t,0,3.4,2.05,1.6,.16,.4);q.box(st,0,.15,3.1,1.8,.45,1);
    q.box(t,0,top,0,4.7,.35,4.7);q.add(t,new T.CylinderGeometry(4.2,3.1,1.1,4,1).rotateY(Math.PI/4),0,top+.9,0);q.box(t,0,top+1.4,0,6.2,.4,6.2);q.box(w,0,top+1.8,0,.9,4.5,.9);q.box(t,0,top+6.3,0,4.9,.4,4.9);q.cyl(t,0,top+6.7,0,1.85,.75,1.75,20);pointed(q,g,0,top+7.45,0,1.55,24,.95)});
  const tuft=v=>{const a=new T.IcosahedronGeometry(.5,1),p=a.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.2*Math.sin(x*17+v*3)*Math.sin(y*19+v)*Math.sin(z*18)+.09*Math.sin(x*41+z*37+v);p.setXYZ(i,x*n,y*n*.85,z*n)}a.computeVertexNormals();return a},leafy=[0,1,2,3].map(v=>({m:v%2?leaf():mat.flat(0x54753c,.95),g:tuft(v)}));
  // forecourt, name wall, flags, planting
  k.box(st,18.4,-1.3,26.2,51.2,1.42,13);const b=board();
  k.box(w,21,.1,28,9.4,2.35,.6).box(t,21,2.45,28,9.8,.18,.95).box(st,21,.1,28,10.2,.35,1.5).add(b,card(8.4,1.75,0,.5,1,1),21,1.42,28.32);
  [[12,0],[14.4,.5]].forEach(([x,u])=>{k.box(st,x,.1,29,.8,.4,.8);k.cyl(steel,x,.5,29,.07,9.5,.04,8);k.add(g,new T.SphereGeometry(.11,8,6),x,10.05,29);const f=card(1.9,1.05,u,0,u+.5,.5,1);k.add(b,f,x+1,9.35,29).add(b,bothSides(f),x+1,9.35,29)});
  for(const[x,z,l]of[[27,21.3,30],[33,28.5,10]]){k.box(t,x,.1,z,l,.5,1.7);k.box(bz,x,.52,z,l-.25,.1,1.4);for(let i=0,n=Math.round(l/.42);i<n;i++)for(const e of[-1,1]){const h=(i*37+e*11)%7/7,a=leafy[(i*3+e+5)%4];k.add(a.m,a.g,x-l/2+.3+i*(l-.6)/(n-1),.72+h*.08,z+e*.34,i*1.7)}}
  for(const x of[-5.4,5.4])k.pot(x,F+.15,pz-.95,1.25,0x8a5a3a);
  for(const x of[9.2,43])k.pot(x,.12,24.4,1.7,0x8a5a3a);for(let i=0;i<9;i++){const x=9+i*4.2;k.cyl(dado,x,.1,32.2,.11,.75,.11,10);k.cyl(steel,x,.72,32.2,.115,.05,.115,10)}
  for(const x of[-37,-14,14,37])k.at(x,.15,D/2+2,0,q=>{q.box(bz,0,0,0,.4,.12,.25);q.add(bz,new T.BoxGeometry(.42,.3,.16),0,.28,0,Math.PI,-.6);q.add(lamp,new T.BoxGeometry(.34,.22,.02),0,.33,-.09,0,.6)});
  k.at(8.1,.12,23.2,0,q=>{q.cyl(mat.flat(0x35695f,.6),0,0,0,.24,.8,.27,14);q.cyl(steel,0,.8,0,.28,.06,.2,14)});
  // paving joints
  for(let i=1;i<21;i++)k.box(dado,-7.2+i*2.44,.121,26.2,.03,.004,13);for(let i=1;i<6;i++)k.box(dado,18.4,.121,19.7+i*2.17,51.2,.004,.03);
  for(const x of[-7.3+15.5,17,38]){k.cyl(steel,x,.1,31.8,.06,3.4,.05,8);k.add(mat.lamp(),new T.SphereGeometry(.24,12,8),x,3.65,31.8)}
  return k.done()}

export function far(){const k=new Kit(),w=white(),g=gold(),c=(r,h,n)=>new T.ConeGeometry(r,h,n,1,true);
  k.box(mat.flat(0x8b8780),0,-.5,0,W-4,F,D-4).box(mat.flat(0xc9c6bd),0,F-.5,0,W,R1-F+.5,D).box(w,0,R1,0,W+2.4,.7,D+2.4).box(w,0,R1+.7,0,82,TOP-R1-.7,33);
  for(const[x,z]of spots)k.add(g,c(2.1,3.9,4),x,TOP+1.95,z);k.add(w,new T.CylinderGeometry(7.4,7.4,3.8,7,1,true),0,TOP+1.9,0);k.lathe(g,0,TOP+3.8,0,[[6.5,0],[6.5,3.4],[0,11]],8);
  k.box(w,-40.7,0,22,4.2,26.6,4.2).box(w,-40.7,26.6,22,5.8,2.2,5.8).box(w,-40.7,28.8,22,3.9,5,3.9).add(g,c(1.7,4.2,4),-40.7,35.9,22);return k.done(false)}
