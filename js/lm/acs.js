// ACS Ipoh, main school building beside Jalan Lahat (opened 1914), after press photos of 2025: H plan, weathered buff brick with cream blocks, arches below and white
// panelled windows above, dark tiles, three gables that end in a half round, a white clock in the middle one. Its yard, letters and bus stop: schoolyard.js
import {Kit,mat,T,night} from './kit.js';
import {positionLocal,float,vec3,cos,fract,smoothstep} from 'three/tsl';
const W=[];for(const s of[-1,1])W.push([s*21.5,-.15,11,28.7],[s*3.85,14.2,1,1],[s*3.95,11.2,.8,.8],[s*10.2,11,9.6,5.2]);
export const info={id:'acs',name:'ACS Ipoh (SMK Methodist)',cat:'school',x:-44.7,z:706.1,ry:1.1112,hide:14,clear:29,label:17,solid:[[0,.75,32,14.5],...W],enter:[0,12]};
const F1=.6,F2=4.95,EV=9.1; // floor levels and eaves
const brick=()=>mat.brick(0xb59a80,0xdcd2be),tiles=()=>mat.tile(0x7a3f2e),conc=()=>mat.stone(0xa39d90),iron=()=>mat.flat(0x23282a,.6,.4);
// verandah and room surfaces take a warm wash from the tube lights at night, brighter near each lamp and ceiling
const L={},lit=(k,m,a)=>L[k]??=(()=>{const q=m.clone(),p=positionLocal,up=fract(p.y.sub(.6).div(4.35)),spot=cos(p.x.mul(1.653)).mul(.5).add(.5);q.emissiveNode=m.colorNode.mul(vec3(1,.78,.5)).mul(night).mul(float(a)).mul(k=='wall'?smoothstep(-.3,1,up).mul(.8).add(.2):float(1)).mul(spot.mul(.6).add(.4));return q})();
const white=()=>mat.plaster(0xf3e8cf,.3),cream=()=>lit('wall',mat.plaster(0xf0e4c8,.1),.42),paving=()=>lit('floor',mat.floorTile(0xb58f6c,0x7d3a2b,0x4a4a44),.3),wood=()=>mat.wood(0x4a3021);
// one sheet for all lettering and flags
const sheet=()=>mat.picture('acssheet',1024,512,(c)=>{c.fillStyle='#f1ebdf';c.fillRect(0,0,1024,512);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7c2a20';const t=(s,y,px)=>{c.font= $t`700 ${px}px Georgia,serif`;c.fillText(s,512,y,980)};t('ANGLO-CHINESE SCHOOL',68,78);t('SMK METHODIST (ACS) IPOH',196,68);for(let i=0;i<9;i++){const x=6+(i%3)*28,y=452+(i/3|0)*20;c.fillStyle=['#ffffff','#f7e08a','#bfe0ea','#f2b9b0'][i%4];c.fillRect(x,y,24,17);c.fillStyle='#555';for(let q=0;q<4;q++)c.fillRect(x+3,y+3+q*3,18-(q*5)%9,1)}c.fillStyle='#7c2a20';
  c.fillStyle='#f4f2ea';c.beginPath();c.arc(128,384,62,0,7);c.fill();c.strokeStyle='#1c1c1e';c.lineWidth=5;c.beginPath();c.arc(128,384,59,0,7);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(128,384,36,0,7);c.stroke();c.fillStyle='#1c1c1e';c.font='700 17px Georgia,serif';'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t,i)=>{c.save();c.translate(128,384);c.rotate(i*Math.PI/6);c.fillText(t,0,-47,20);c.restore()});
  for(const[a,l,w]of[[(7+25/60)*Math.PI/6,28,6],[25*Math.PI/30,45,4]]){c.save();c.translate(128,384);c.rotate(a);c.fillRect(-w/2,-l,w,l+8);c.restore()}
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#ffffff':'#c8202c';c.fillRect(256,256+i*192/14,384,14)}c.fillStyle='#1b2a6b';c.fillRect(256,256,192,110);c.fillStyle='#f3c623';c.beginPath();c.arc(338,311,40,0,7);c.fill();c.fillStyle='#1b2a6b';c.beginPath();c.arc(352,311,35,0,7);c.fill();c.fillStyle='#f3c623';c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?14:30;c.lineTo(378+Math.sin(a)*r,311-Math.cos(a)*r)}c.fill();
  ['#ffffff','#f3c623','#16161a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(640,256+i*64,384,64)})});
const pic=(k,x,y,z,w,h,[u0,v0,u1,v1],{wave=0,ry=0}={})=>{const g=new T.PlaneGeometry(w,h,wave?12:1,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const a=u.getX(i);u.setXY(i,(u0+(u1-u0)*a)/1024,1-(v1+(v0-v1)*u.getY(i))/512);if(wave)p.setXYZ(i,p.getX(i),p.getY(i)-a*a*.28,Math.sin(a*7)*wave*a)}g.computeVertexNormals();k.add(sheet(),g,x,y+h/2,z,ry);if(wave){const b=g.clone();b.index.array.reverse();b.computeVertexNormals();k.add(sheet(),b,x,y+h/2,z,ry)}};
const ring=(k,x,y,z,r,t=.24,d=.09)=>{const s=new T.Shape();s.absarc(0,0,r+t,0,Math.PI,false);s.absarc(0,0,r,Math.PI,0,true);k.add(white(),new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9}),x,y,z);k.box(white(),x,y+r-.05,z+.07,.3,t+.17,.17)};
// plain block letters, h high, d deep, standing on y: on the porch, and big in the yard
export const letter=(k,m,c,x,y,z,h,d)=>{const s=new T.Shape(),t=h*.25,R=h*.5,V=(X,Y)=>new T.Vector2(X*h,Y*h);if(c=='A'){s.setFromPoints([V(-.5,0),V(-.16,1),V(.16,1),V(.5,0),V(.23,0),V(.165,.2),V(-.165,.2),V(-.23,0)]);s.holes.push(new T.Path([V(-.1,.4),V(.1,.4),V(0,.74)]))}else if(c=='C'){s.absarc(0,R,R,.75,2*Math.PI-.75,false);s.absarc(0,R,R-t,2*Math.PI-.75,.75,true)}
  else{const r=h*.2875,a=-.35,b=-Math.PI/2;s.absarc(0,h-r,r,.35,1.5*Math.PI,false);s.absarc(0,r,r-t*.86,Math.PI/2,-Math.PI+.35,true);s.absarc(0,r,r,-Math.PI+.35,Math.PI/2,false);s.absarc(0,h-r,r-t*.86,1.5*Math.PI,.35,true)}
  k.add(m,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14}),x,y,z)};
// opening trim and glazing; pen stands on the outer face of the wall
const sash=(k,x,y,w,h,s,a)=>k.at(x,y,.02,s*a,q=>{const f=white(),c=s*-w/2;q.box(mat.glass(0x22302f),c,.05,0,w-.08,h-.1,.015);for(const u of[-1,1])q.box(f,c+u*(w/2-.035),0,0,.07,h,.05);for(const v of[0,h*.5,h-.07])q.box(f,c,v,0,w,.07,.05);for(const v of[.2,h-.4])q.box(iron(),s*-.03,v,.03,.06,.1,.02)});
let nw=0;const arch=(k,{x,y,w,h})=>{ring(k,x,y+h-w/2,0,w/2,.26);for(const s of[-1,1])k.box(white(),x+s*(w/2+.02),y+h-w/2-.2,-.12,.3,.2,.6)};
const win=(k,o)=>{const{x,y,w,h}=o,open=(nw=(nw*7+3)%11)<3,r=w/2,sp=o.arch?y+h-r:y+h,f=white(),z=-.27;k.box(mat.glass(0x22302f),x,y-.05,-.42,w+.1,h+.1,.05);
  for(const s of[-1,1])k.box(f,x+s*(w/2-.04),y,z,.08,sp-y,.1);k.box(f,x,y,z,.07,h-.02,.08);k.box(f,x,sp-.08,z,w,.1,.1);k.box(f,x,y,z,w,.1,.1);k.box(f,x,y+(sp-y)*.5,z,w,.05,.06);for(const s of[-1,1])k.box(f,x+s*w/4,y,z,.035,sp-y,.05);
  k.box(f,x,y-.16,.06,w+.36,.16,.3);for(const s of[-1,1])k.box(f,x+s*(w/2+.02),y-.34,.05,.14,.2,.14);if(open)for(const s of[-1,1])sash(k,x+s*w/2,y+.05,w/2,(sp-y)*.98,s,1.1+(nw%2)*.35);if(o.arch){ring(k,x,sp,0,r,.2);for(const s of[-1,1])k.box(f,x+s*(r+.17),sp-.18,.04,.34,.18,.14)}else{k.box(f,x,y+h,.03,w+.44,.3,.12);k.box(f,x,y+h-.02,.07,.26,.4,.16)}};
// wide window filled with white boards, one of them ajar here and there
const panel=(k,{x,y,w,h},q=0)=>{const f=white(),b=mat.flat(0xf2efe6,.6),n=Math.max(2,Math.round(w/.72)),c=w/n;k.box(mat.glass(0x22302f),x,y,-.3,w,h,.04);for(let i=0;i<n;i++)for(let j=0;j<3;j++)if((i*5+j*3+q)%31)k.box(b,x-w/2+(i+.5)*c,y+.03+j*h/3,-.2+(i%2)*.015,c-.05,h/3-.045,.05);
  k.box(f,x,y-.16,.06,w+.3,.16,.28);k.box(f,x,y+h,.03,w+.36,.24,.12);for(const e of[-1,1])k.box(f,x+e*(w/2+.06),y,-.05,.12,h,.18)};
// open arch of the ground floor with a verandah behind it
const alcove=(k,len)=>{const c=cream();k.box(c,0,F1,-2.7,len-.8,F2-F1-.3,.1).box(c,0,F2-.4,-1.5,len-.8,.1,2.4).box(paving(),0,F1-.05,-1.5,len-.8,.05,2.4);for(const e of[-1,1])k.box(c,e*(len/2-.45),F1,-1.5,.1,F2-F1-.3,2.4);
  for(const x of[-3.3,3.3])k.box(wood(),x,F1,-2.62,1.2,2.5,.06).box(mat.glass(0x22302f),x,F1+2.55,-2.62,1.2,.5,.05);k.box(mat.glass(0x22302f),0,F1+1,-2.62,2,1.5,.05);for(const e of[-1,-.33,.33,1])k.box(white(),e,F1+1,-2.6,.07,1.5,.08);k.box(mat.lamp(0xfff0d0),0,F2-.47,-1.4,1.22,.05,.12)};
// a full two-storey outside wall with windows; bays = window centres
const face=(k,x,z,ry,len,bays,o={})=>k.at(x,0,z,ry,k=>{const dr=o.door??99,h=[...bays.map((x,i)=>i==dr?{x,y:F1,w:1.35,h:3.4,door:1}:o.arc?{x,y:F1,w:1.95,h:3.3,arch:1,open:1}:{x,y:F1+.95,w:1.35,h:2.45}),...bays.map(x=>({x,y:F2+.95,w:1.95,h:2.05,pan:1}))];k.wall(brick(),0,0,0,len,EV,h,.35);h.forEach((q,i)=>q.door?door(k,q):q.pan?panel(k,q,i):q.open?arch(k,q):win(k,q));if(o.arc)alcove(k,len);trim(k,len,o.top??1);extras(k,len,bays,o)});
// panelled double door with fanlight, hood and steps
const door=(k,{x,y,w})=>{const f=white(),d=wood();k.box(mat.flat(0x1c1814,.9),x,y,-.44,w+.1,3.45,.04);for(const s of[-1,1]){k.box(f,x+s*(w/2-.04),y,-.2,.08,3.4,.14);k.box(d,x+s*w/4,y,-.24,w/2-.09,2.5,.06);for(const[a,b]of[[.2,.8],[1.15,1.15]])k.box(mat.wood(0x634330),x+s*w/4,y+a,-.2,w/2-.28,b,.04);k.box(mat.gold(),x+s*.08,y+1.02,-.18,.03,.16,.05)}
  k.box(f,x,y+2.5,-.2,w,.1,.14).box(mat.glass(0x22302f),x,y+2.6,-.28,w,.8,.04);for(const q of[-.33,0,.33])k.box(f,x+q,y+2.6,-.24,.04,.8,.05);k.box(f,x,y+3.4,.03,w+.44,.3,.12);k.box(f,x,y+3.72,.45,w+.9,.12,.95);for(const s of[-1,1])k.box(f,x+s*(w/2+.28),y+3.3,.28,.14,.42,.5);
  for(let i=0;i<3;i++)k.box(conc(),x,0,.2+(2-i)*.16,w+1,.2*(i+1),.4+(2-i)*.32);for(const s of[-1,1])k.box(iron(),x+s*(w/2+.42),.6,.12,.05,.9,.05).box(iron(),x+s*(w/2+.42),.2,.82,.05,.9,.05).add(iron(),new T.BoxGeometry(.05,.05,.82),x+s*(w/2+.42),1.29,.47,0,.52);k.add(mat.lamp(),new T.SphereGeometry(.12,10,8),x,y+3.62,.5)};
// small things on an outside wall: band between the arches, blocks under the cornice, air bricks, pipes, drain
const extras=(k,len,bays,o)=>{const f=white(),a=1.09;let p=-len/2;for(const x of[...bays,len/2+a]){const e=x-a,l=Math.min(e,len/2)-p;if(l>.15){for(const y of[.35,1.2,2.05,2.75])k.box(f,p+l/2,F2+y,.025,l,.24,.12);if(o.arc)for(const y of[.5,1.35])k.box(f,p+l/2,F1+y,.025,l,.24,.12)}p=x+a}
  if(o.top??1)k.dentils(f,0,EV-.62,.02,len-.4,0,.1);for(const x of bays)k.box(iron(),x,.24,.1,.44,.16,.02);
  k.box(conc(),0,0,.55,len+(o.wrap??0),.06,1.1).box(iron(),0,.055,.93,len,.012,.24);for(let i=0,n=len/.5|0;i<n;i++)k.box(conc(),-len/2+(i+.5)*len/n,.056,.93,.1,.016,.24);
  for(const x of o.pipes||[])k.downpipe(x,.1,.12,EV-.55,0xd8d0bf).box(mat.flat(0xd8d0bf,.7),x,EV-.8,.16,.3,.3,.22);
  for(const[x,y]of o.ac||[]){k.aircon(x,y,.02);k.cyl(mat.flat(0xd8d6cc,.6),x+.5,y-(o.drop||1.1),.05,.025,(o.drop||1.1)+.2,.025,6)}
  if(o.wire)k.box(iron(),0,F2-.62,.03,len-.8,.03,.03).box(mat.flat(0x9a9c98,.6),o.wire,1.5,.1,.45,.6,.2)};
const trim=(k,len,top=1)=>{k.box(conc(),0,0,.03,len+.12,F1-.1,.14);k.box(white(),0,F1-.1,.05,len+.16,.12,.16);k.mould(white(),0,F2-.45,0,len+.1,[[.05,0],[.07,.28],[.17,.34],[.17,.45]]);if(top)k.mould(white(),0,EV-.55,0,len+.2,[[.05,0],[.07,.2],[.2,.32],[.34,.42],[.36,.55]])};
const quoin=(k,x,z,sx,sz,y1=EV-.55)=>{for(let y=F1+.04,i=0;y<y1-.3;y+=.43,i++){if(y>F2-.8&&y<F2)continue;const a=i%2?.82:.5,b=i%2?.5:.82;k.box(white(),x-sx*(a/2-.07),y,z-sz*(b/2-.07),a,.37,b)}};
// gable end: shoulders, straight slopes with a cream coping, a band and a half-round head with a small finial. w wide, H height of the band
const gable=(k,x,y,z,ry,w,sh,H)=>k.at(x,y,z,ry,k=>{const a=w/2,r=w*.165,f=white(),A=Array.from({length:13},(_,i)=>{const t=Math.PI*(1-i/12);return[Math.cos(t)*r,H+.3+Math.sin(t)*r]}),P=[[-a,0],[-a,sh],[-a+.8,sh],[-r-.35,H],[-r,H],...A,[r,H],[r+.35,H],[a-.8,sh],[a,sh],[a,0]];
  k.add(brick(),new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:.42,bevelEnabled:false}),0,0,-.42);
  for(const s of[-1,1]){const p=[s*(a-.8),sh],q=[s*(r+.3),H],l=Math.hypot(q[0]-p[0],q[1]-p[1]);k.add(f,new T.BoxGeometry(l+.3,.34,.66),(p[0]+q[0])/2,(p[1]+q[1])/2+.06,-.18,0,0,Math.atan2(q[1]-p[1],q[0]-p[0]));k.box(f,s*(a-.42),sh-.02,-.18,.95,.2,.66).box(f,s*(a-.42),sh+.18,-.18,.5,.2,.5).add(f,new T.SphereGeometry(.2,10,8),s*(a-.42),sh+.52,-.18)}
  k.box(f,0,H-.05,-.16,2*r+.95,.34,.72);const c=new T.Shape();c.absarc(0,0,r+.14,0,Math.PI,false);c.absarc(0,0,r-.24,Math.PI,0,true);k.add(f,new T.ExtrudeGeometry(c,{depth:.68,bevelEnabled:false,curveSegments:14}),0,H+.3,-.52);k.lathe(f,0,H+.3+r+.1,-.18,[[.2,0],[.1,.12],[.17,.3],[.06,.44],[.03,.8],[.001,.86]],8)});
const round=(k,x,y,z,r)=>{k.add(white(),new T.TorusGeometry(r,.13,8,24),x,y,z+.03);k.add(wood(),new T.CylinderGeometry(r,r,.06,24),x,y,z,0,Math.PI/2);for(let i=-3;i<4;i++)k.box(white(),x,y+i*r*.26,z+.05,2*Math.sqrt(1-(i*.26)**2)*r,.05,.05)};
const balus=(k,x,y,z,w)=>k.balustrade(white(),x,y,z,w,1);
// clump of slim yellow palms
export const areca=(k,x,y,z,h,q)=>{const g=mat.flat(0x7f9a3c,.75),b=mat.flat(0xa8a05c,.8);k.cyl(b,x,y,z,.075,h*.62,.05,6);const v=[];for(let i=0;i<9;i++){const a=i*2.4+q,L=h*(.36+.05*(i%3)),up=1.25-i*.12,c=Math.cos(a),e=Math.sin(a),P=t=>[Math.cos(up)*L*t*(1+.3*t),h*.6+Math.sin(up)*L*t-L*.75*t*t];for(let j=1;j<10;j++){const t=j/10,[r,Y]=P(t),[r2,Y2]=P(t+.08),w=L*.3*Math.sin(t*2.7+.35);for(const n of[-1,1]){const A=[c*r,Y,e*r],B=[c*r2,Y2,e*r2],C=[c*(r2+w*.45)-e*n*w,Y2-w*.35,e*(r2+w*.45)+c*n*w];v.push(...A,...(n<0?[...B,...C]:[...C,...B]),...A,...(n<0?[...C,...B]:[...B,...C]))}}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(v,3));o.computeVertexNormals();k.add(g,o,x,y,z)};
// a clipped hedge: dark core with a skin of small leaves, seen from both sides
const hedge=(k,x,y,z,w,h,d,seed=1)=>{const G=[0x35552a,0x466b30,0x5d8038].map(c=>mat.flat(c,.85)),R=i=>{const s=Math.sin((i+seed*17.3)*91.7)*43758.5;return s-Math.floor(s)},v=[[],[],[]];k.box(mat.flat(0x22381c,.95),x,y,z,w-.1,h-.06,d-.1);const n=Math.round((w*h*2+w*d+d*h*2)*62);
  for(let i=0;i<n;i++){const q=i*7,a=R(q)*(2*h+d),f=a<h?1:a<2*h?-1:0,X=(R(q+1)-.5)*w,Y=f?R(q+2)*h:h+R(q+2)*.06,Z=f?f*(d/2+R(q+3)*.05-.02):(R(q+3)-.5)*d,l=.05+R(q+4)*.05,t=R(q+5)*6.28,b=(R(q+6)-.5)*1.6,c=Math.cos(t)*l,e=Math.sin(t)*l,A=[X-c,Y-e*.4,Z-e],B=[X+c,Y+e*.4,Z+e],C=[X+c*.2-e*b,Y+l*1.5,Z+e*.2+c*b+f*l*.6];v[i%3].push(...A,...B,...C,...A,...C,...B)}
  v.forEach((p,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(G[i],g,x,y,z)})};
// all plain painted parts share one small colour chart, which keeps the number of draw calls low
const squash=k=>{const L=[...k.b.keys()].filter(m=>m.isMeshStandardMaterial&&!m.isMeshStandardNodeMaterial&&!m.map&&m!==mat.gold()&&m!==mat.steel()),n=L.length,p=mat.picture('acschart',n*8,8,c=>L.forEach((m,i)=>{c.fillStyle='#'+m.color.getHexString();c.fillRect(i*8,0,8,8)}),{rough:.6}),all=[];L.forEach((m,i)=>{for(const g of k.b.get(m)){const u=g.attributes.uv.array;for(let j=0;j<u.length;j+=2){u[j]=(i+.5)/n;u[j+1]=.5}all.push(g)}k.b.delete(m)});k.b.set(p,all);return k};
// what you see through the open doors: two classrooms and the entrance hall with its stair
const rooms=k=>{const c=cream(),y=F1,H=3.7,Z=-.5,D=5.6;
  for(const x of[-9.4,0,9.4]){const W=x?4.4:4.2;k.box(mat.wood(0x6d4a30),x,y-.05,2.35,W,.05,D+.1).box(c,x,y+H,2.35,W,.05,D+.1).box(c,x,y,Z,W,H,.08);for(const s of[-1,1])k.box(c,x+s*W/2,y,2.35,.08,H,D+.1).box(mat.flat(0x5d7268,.7),x+s*(W/2-.05),y,2.35,.03,1.1,D);
    k.box(mat.lamp(0xfff0d0),x,y+H-.12,3.6,1.2,.05,.12).box(mat.lamp(0xfff0d0),x,y+H-.12,1.2,1.2,.05,.12);
    if(x){k.box(wood(),x,y+.95,Z+.07,3.1,1.3,.05).box(mat.flat(0x23463a,.85),x,y+1.02,Z+.1,2.96,1.16,.05).box(white(),x-.7,y+1.7,Z+.13,.9,.03,.01).box(white(),x-.5,y+1.5,Z+.13,1.2,.025,.01);
      for(let i=0;i<9;i++){const u=x+(i%3-1)*1.25,v=1.1+(i/3|0)*1.15,m=mat.wood(0x8a5c38);k.box(m,u,y+.68,v,.6,.04,.42).box(m,u,y+.42,v+.42,.36,.04,.34).box(m,u,y+.62,v+.58,.36,.24,.03);for(const a of[-1,1])k.box(iron(),u+a*.26,y,v,.03,.68,.36).box(iron(),u+a*.16,y,v+.42,.025,.42,.3)}
      k.cyl(iron(),x,y+H-.5,2.6,.02,.5,.02,6);for(let i=0;i<3;i++)k.at(x,y+H-.55,2.6,i*2.094,q=>q.box(mat.flat(0xd8d6cc,.5),.5,0,0,.85,.02,.14))}
    else{for(let i=0;i<12;i++)k.box(mat.wood(0x7a5233),-.9+0,y+i*.17,3-i*.27,2,.17,.29);for(let i=0;i<12;i+=1)k.box(white(),.15,y+.17+i*.17,3-i*.27,.05,.85,.05);k.add(wood(),new T.BoxGeometry(.08,.08,3.6),.15,y+1.95,1.52,0,.562);k.box(wood(),2.0,y+1.1,2.6,.05,1.3,2)}}};
export function build(){nw=0;const k=new Kit(),B=brick(),w=white(),R=tiles();
  // wings
  for(const s of[-1,1]){const X=s*21.5,two=[-3.3,0,3.3];
    face(k,X,14.2,0,11,two,{arc:1});face(k,X,-14.5,Math.PI,11,two,{pipes:[-4.7],ac:[[1.6,F2+.6],[-1.6,1.3]]});face(k,s*27,-.15,s*Math.PI/2,28.7,[-12,-8.6,-5.2,-1.75,1.75,5.2,8.6,12],{door:s>0?4:3,pipes:[-6.9,6.9,-13.4,13.4],ac:[[s*3.5,F2+.5],[-10.3,F2+.5],[10.3,1.4]],wire:s*-3.4});
    face(k,s*16,11.1,-s*Math.PI/2,6.2,[-1.5,1.5]);face(k,s*16,-10.5,-s*Math.PI/2,8,[-1.9,1.9],{ac:[[0,F2+.7]]});
    for(const z of[14.2,-14.5])for(const e of[-1,1])quoin(k,X+e*5.5,z,e,Math.sign(z));
    gable(k,X,EV,14.2,0,11,1,3.75);gable(k,X,EV,-14.5,Math.PI,11,1,3.75);round(k,X,EV+1.95,14.22,.72);round(k,X,EV+1.95,-14.52,.72);
    k.gable(R,X,EV,-.15,12.1,3.9,28);k.box(w,X,EV+3.8,-.15,.3,.2,28);k.box(w,X,EV-.12,-.15,12.2,.14,27.8)}
  // back of the middle range
  face(k,0,-6.5,Math.PI,32,[-14,-10.5,-7,-3.5,0,3.5,7,10.5,14],{door:4,pipes:[-12.2,-5.2,5.2,12.2],ac:[[-8.7,F2+.6],[1.75,F2+.6],[8.7,1.3],[-1.75,F2+.6]],wire:-15.2});
  k.gable(R,0,EV,.75,15.6,4.2,42,Math.PI/2);k.box(w,0,EV-.12,.75,31.9,.14,15.7);k.box(R,0,EV+4.12,.75,42,.16,.34);for(let i=0;i<60;i++)k.box(R,-20.6+i*.698,EV+4.26,.75,.16,.24,.1);
  // front verandahs, two floors of arches between porch and wings
  const bays=[-4.2,-1.4,1.4,4.2],AW=2.05,A1=3.35;
  for(const s of[-1,1])k.at(s*10.18,0,8,0,k=>{const U=bays.map(x=>({x,y:F2+.95,w:2.12,h:2.05}));k.wall(B,0,0,0,11.66,EV,[...bays.map(x=>({x,y:F1,w:AW,h:A1,arch:1})),...U],.5);trim(k,11.6);k.dentils(w,0,EV-.62,.02,11.4,0,.1);for(const x of[-5.3,5.3])k.downpipe(x,.1,.1,EV-.55,0xefe9da);U.forEach((o,i)=>panel(k,o,i*4+s));k.aircon(s*-2.8,F2+.15,.02);k.aircon(s*1.2,F2+.1,.02);
    for(const x of bays)arch(k,{x,y:F1,w:AW,h:A1});
    for(const x of[-5.52,-2.8,0,2.8,5.52]){const e=Math.abs(x)>5?.62:.52;for(const y of[.35,1.2,2.05,2.75])k.box(w,x,F2+y,.025,e,.24,.14);k.box(w,x,F1+.55,.025,e+.1,.24,.14).box(w,x,F1+1.35,.025,e+.1,.24,.14)}});
  for(const y of[F1])k.box(conc(),0,y-.2,6.7,32,.19,2.5).box(paving(),0,y-.012,6.7,31.9,.014,2.48);k.box(cream(),0,F2-.32,6.7,32,.1,2.5);
  for(const y of[F2-.36])for(let x=-15.6;x<16;x+=.8)k.box(cream(),x,y-.12,6.7,.1,.16,2.5);
  // classroom wall behind the verandahs
  const D=[-14,-9.4,-4.7,0,4.7,9.4,14].map(x=>({x,w:1.4,h:2.9})),V=[-11.7,-7.1,-2.4,2.4,7.1,11.7].map(x=>({x,w:1.7,h:1.9}));
  k.wall(cream(),0,0,5.4,32,F2,[F1].flatMap(y=>[...D.map(d=>({...d,y})),...V.map(d=>({...d,y:y+1}))]),.25);
  rooms(k);
  for(const s of[-1,1])k.at(s*15.98,0,6.6,-s*Math.PI/2,q=>{q.box(cream(),0,0,-.1,2.7,F2,.12);for(const y of[F1]){q.box(wood(),0,y,-.02,1.1,2.35,.06);for(const a of[-1,1])for(const[b,h]of[[.15,.8],[1.1,1.05]])q.box(mat.wood(0x634330),a*.27,y+b,.02,.38,h,.03);for(const a of[-1,1])q.box(w,a*.6,y,0,.1,2.45,.1);q.box(w,0,y+2.35,0,1.3,.1,.12).box(mat.gold(),.08,y+1.05,.04,.03,.14,.05)}});
  for(const y of[F1]){for(const d of D){if(y==F1&&Math.abs(d.x)!=14&&Math.abs(d.x)!=4.7){for(const s of[-1,1])k.at(d.x+s*.7,y,5.4,s*1.25,q=>{q.box(wood(),-s*.35,0,.02,.68,2.3,.05);for(const[a,b]of[[.15,.7],[1,1.1]])for(const z of[-.01,.05])q.box(mat.wood(0x634330),-s*.35,a,z,.48,b,.02)});k.box(w,d.x,y+2.3,5.27,d.w,.08,.08).box(mat.glass(0x22302f),d.x,y+2.38,5.25,d.w,.52,.03);continue}k.box(wood(),d.x,y,5.2,d.w,d.h,.06);for(const s of[-1,1])for(const[a,b]of[[.15,.8],[1.1,1.1]])k.box(mat.wood(0x634330),d.x+s*.35,y+a,5.25,.5,b,.06);k.box(w,d.x,y+2.3,5.27,d.w,.08,.08)}
    for(const d of V){k.box(mat.glass(0x22302f),d.x,y+1,5.12,1.7,1.9,.05);for(const q of[-.85,-.28,.28,.85])k.box(w,d.x+q,y+1,5.2,.06,1.9,.08);k.box(w,d.x,y+.92,5.42,1.95,.1,.16);k.box(w,d.x,y+2.3,5.2,1.7,.06,.06)}
    for(const x of[-13.2,-8.8,8.8,13.2]){k.cyl(iron(),x,y+3.62,6.7,.02,.35,.02,6).cyl(mat.flat(0x2f4a40,.5),x,y+3.5,6.7,.24,.12,.06,14).add(mat.lamp(),new T.SphereGeometry(.12,10,8),x,y+3.48,6.7)}
    for(const x of[-11.7,7.1])k.box(mat.flat(0xb3261e,.4),x+1.25,y+.75,5.5,.02,.5,.02).cyl(mat.flat(0xb3261e,.35),x+1.25,y+.75,5.53,.085,.5,.07,10).cyl(iron(),x+1.25,y+1.25,5.53,.03,.1,.02,8);
    for(const x of[-9.4,-4.7,4.7,9.4])k.box(wood(),x,y+3.0,5.46,.6,.2,.04)}
  for(const y of[F2-.46])for(const x of[-14,-10.2,-6.4,-2.1,2.1,6.4,10.2,14])k.box(mat.flat(0xe4e2da,.5),x,y,6.5,1.3,.05,.12).box(mat.lamp(0xfff0d0),x,y-.05,6.5,1.22,.05,.05);
  // notice boards, benches, bins, loudspeakers and plants under the arches
  for(const x of[-12.9,12.9]){k.box(wood(),x*.92,F1+1,5.47,.0+1.1,.95,.06);pic(k,x*.92,F1+1.05,5.51,1,.85,[4,450,90,511])}
  for(const s of[-1,1]){for(const x of[7.1,11.7]){const m=mat.wood(0x7a5233);k.box(m,s*x,F1+.42,5.75,1.7,.05,.36);for(const a of[-.7,.7])k.box(iron(),s*x+a,F1,5.75,.05,.42,.3);k.box(m,s*x,F1+.75,5.6,1.7,.14,.03)}
    for(const x of[5.6,8.4,12.9])k.pot(s*x,F1,7.1,.85,x<8?0x8a4a2a:0x2f5d63);
    k.at(s*4.75,F1+2.9,7.9,0,q=>q.cyl(mat.flat(0xc9c7be,.5),0,.2,-.6,.04,.2,.04,6).add(mat.flat(0xc9c7be,.5),new T.CylinderGeometry(.2,.06,.34,14,1),0,.15,-.55,0,Math.PI/2))}
  ['#1f5fa8','#d9762a','#6b4a2c'].forEach((c,i)=>{const m=mat.flat(+('0x'+c.slice(1)),.5);k.cyl(m,-5.6-i*.5,F1,5.72,.19,.62,.22,14).cyl(m,-5.6-i*.5,F1+.62,5.72,.23,.08,.12,14)});
  // porch bay with the main entrance
  const PW=8.7,PZ=14.7,TOP=EV+1.05;
  k.at(0,0,PZ,0,k=>{const g=[{x:0,y:0,w:3.3,h:3.85,arch:1},{x:-2.75,y:0,w:1.3,h:3.05,arch:1},{x:2.75,y:0,w:1.3,h:3.05,arch:1}],u=[{x:0,y:F2+.75,w:1.7,h:3.05,arch:1},{x:-2.35,y:F2+.75,w:1.25,h:2.7,arch:1},{x:2.35,y:F2+.75,w:1.25,h:2.7,arch:1}];
    k.wall(B,0,0,0,PW,TOP,[...g,...u],.45);for(const a of g)ring(k,a.x,a.h-a.w/2,0,a.w/2,.24);for(const a of u)win(k,a);
    for(const x of[-1.88,1.88])k.box(w,x,2.12,-.2,.5,.2,.62);for(const x of[-3.88,3.88])k.box(w,x,2.3,-.2,1,.18,.6);
    k.mould(w,0,F2-.45,0,PW+.1,[[.05,0],[.07,.28],[.17,.34],[.17,.45]]);k.mould(w,0,EV-.42,0,PW+.1,[[.05,0],[.07,.15],[.16,.22],[.16,.3]]);k.mould(w,0,TOP-.25,0,PW+.3,[[.05,0],[.2,.1],[.36,.2],[.38,.3]]);
    k.box(w,0,F2-.5,.12,5.3,.62,.2);pic(k,0,F2-.46,.235,5,.54,[0,136,1024,256]);'ACS'.split('').forEach((c,i)=>letter(k,mat.flat(0x2c2a28,.6),c,(i-1)*1.5,EV+.1,.02,.62,.06));
    for(const s of[-1,1])k.box(conc(),s*3.88,0,-.2,.98,.5,.62).box(conc(),s*1.88,0,-.2,.5,.5,.62)});
  for(const s of[-1,1])k.at(s*PW/2,0,11.35,s*Math.PI/2,k=>{const g=[-1.55,1.55].map(x=>({x,y:0,w:2.1,h:3.45,arch:1})),u=[-1.55,1.55].map(x=>({x,y:F2+.95,w:1.35,h:2.6,arch:1}));k.wall(B,0,0,0,6.7,TOP,[...g,...u],.45);for(const a of g)ring(k,a.x,2.4,0,1.05);for(const a of u)win(k,a);
    k.box(w,0,2.2,-.2,1.1,.2,.62);k.box(conc(),0,0,-.2,1.08,.5,.62);k.mould(w,0,F2-.45,0,6.7,[[.05,0],[.07,.28],[.17,.34],[.17,.45]]);k.mould(w,0,TOP-.25,0,6.9,[[.05,0],[.2,.1],[.36,.2],[.38,.3]])});
  for(const s of[-1,1])quoin(k,s*PW/2,PZ,s,1,EV-.4);
  k.box(cream(),0,F2-.6,11.3,7.9,.2,6.3);k.box(mat.flat(0x8f867a,.85),0,0,11.4,8.6,.05,6.6);
  gable(k,0,TOP,PZ,0,PW,.75,2.95);k.add(w,new T.TorusGeometry(.72,.1,8,28),0,TOP+1.65,PZ+.03);k.add(w,new T.CylinderGeometry(.72,.72,.06,28),0,TOP+1.65,PZ,0,Math.PI/2);pic(k,0,TOP+1.65-.72,PZ+.045,1.44,1.44,[64,320,192,448]);
  k.gable(R,0,TOP,7.6,PW+.9,3,14);k.box(R,0,TOP+2.92,7.6,.28,.18,14);for(const s of[-1,1])k.box(B,s*(PW/2-.2),EV-.3,4.6,.4,1.35,7.2);
  // entrance: triple arch into the verandah, steps
  k.wall(B,0,0,8,PW+.1,EV,[{x:0,y:F1,w:2.4,h:3.4,arch:1},{x:-2.8,y:F1,w:1.7,h:3,arch:1},{x:2.8,y:F1,w:1.7,h:3,arch:1}],.45);ring(k,0,F1+2.2,8,1.2);for(const s of[-1,1])ring(k,s*2.8,F1+2.15,8,.85,.2);
  for(let i=0;i<3;i++)k.box(mat.stone(0xc2baa9),0,0,8.2+(2-i)*.18,7.6,.2*(i+1),.4+(2-i)*.36);
  for(const z of[9.3,11.35,13.4])k.box(w,0,F2-.74,z,7.8,.16,.24);k.box(w,0,F2-.7,11.3,.24,.12,6.2);
  k.cyl(iron(),0,F2-1.45,11.35,.02,.75,.02,6).box(mat.lamp(),0,F2-1.95,11.35,.26,.42,.26).lathe(iron(),0,F2-1.55,11.35,[[.26,0],[.2,.1],[.05,.2],[.02,.26]],4).box(iron(),0,F2-2,11.35,.34,.05,.34);for(const a of[-1,1])for(const b of[-1,1])k.box(iron(),a*.14,F2-1.95,11.35+b*.14,.03,.44,.03);
  for(const s of[-1,1]){k.box(mat.lamp(),s*1.88,2.55,PZ+.2,.16,.3,.16).box(iron(),s*1.88,2.85,PZ+.17,.24,.05,.28).box(iron(),s*1.88,2.5,PZ+.17,.2,.05,.24);k.pot(s*3.55,.05,8.55,1.15);k.rail(iron(),s*3.45,.6,8.35,.7,.9)}
  k.dentils(w,0,TOP-.4,PZ,PW-.6,0,.12);for(const s of[-1,1])k.dentils(w,s*PW/2,TOP-.4,11.35,6.2,s*Math.PI/2,.12);
  k.box(paving(),0,.05,11.4,7.7,.012,5.9);
  // forecourt: lawns, hedges, pots, flagpoles
  const G=mat.stone(0x55713a);
  for(const s of[-1,1]){k.box(w,s*10.2,0,11.1,9.8,.14,5.2);k.box(G,s*10.2,.02,11.1,9.5,.16,4.9);hedge(k,s*10.2,.15,9.05,9.3,.85,.7,s+2);hedge(k,s*10.2,.15,13.3,9.3,.42,.45,s+5);
    for(const x of[6.4,7,13.4,14.1])areca(k,s*x,.15,11.2+(x*7%2)*.5-.5,3.3+(x*3%1.4),x*9);for(let i=0;i<26;i++)k.add(mat.flat([0xc8485a,0xd8a63a,0xe2d9c8][i%3],.7),new T.IcosahedronGeometry(.045+(i%4)*.012,0),s*10.2-4.4+i*.35,.6+(i*5%3)*.02,13.3+((i*7)%5-2)*.08);
    k.box(w,s*10.2,.15,11.3,1,.35,1);k.cyl(mat.steel(),s*10.2,.5,11.3,.06,9.2,.04,10);k.add(mat.gold(),new T.SphereGeometry(.12,10,8),s*10.2,9.75,11.3)
    const f=s<0?[256,256,640,448]:[640,256,1024,448];pic(k,s*10.2+1.05,8.45,11.3,2.1,1.05,f,{wave:.16});}
  return squash(k).done()}
export function far(){const k=new Kit(),B=mat.plaster(0xbba68c,.25),w=white(),R=tiles(),g=mat.flat(0x3a332b),b=mat.flat(0xe9e4d8,.7),cap=(x,y,z,W,H)=>{const r=W*.165,s=new T.Shape([[-W/2,0],[W/2,0],[W/2-.5,1],[r+.3,H],[-r-.3,H],[-W/2+.5,1]].map(p=>new T.Vector2(...p)));k.add(B,new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false}),x,y,z-.42);const d=new T.Shape();d.absarc(0,0,r+.1,0,Math.PI,false);k.add(w,new T.ExtrudeGeometry(d,{depth:.5,bevelEnabled:false,curveSegments:8}),x,y+H+.2,z-.45);for(const e of[-1,1]){const l=Math.hypot(W/2-r-.8,H-1);k.add(w,new T.BoxGeometry(l+.3,.3,.5),x+e*(W/4+r/2-.1),y+(H+1)/2,z-.15,0,0,-e*Math.atan2(H-1,W/2-r-.8))}};
  k.box(B,0,0,.5,32,EV,13.9).gable(R,0,EV,.75,15.6,4.2,42,Math.PI/2);
  for(const s of[-1,1]){const X=s*21.5;k.box(B,X,0,-.15,11,EV,28.7).gable(R,X,EV,-.15,12.1,3.9,28).box(w,X,EV-.5,-.15,11.5,.5,29.2).box(w,X,F2-.4,-.15,11.2,.36,29);cap(X,EV,14.4,11,3.75);
    k.box(b,s*27.02,F2+.95,-.15,.05,2,25).box(g,s*27.02,1.5,-.15,.05,2.2,25);for(const e of[-3.3,0,3.3])k.box(b,X+e,F2+.95,14.22,1.95,2,.05).box(g,X+e,F1,14.22,1.95,3.1,.05);for(let i=0;i<4;i++)k.box(b,s*(6+i*2.8),F2+.95,7.48,2.1,2,.05).box(g,s*(6+i*2.8),F1,7.48,2,3.1,.05)}k.box(w,0,F2-.45,7.6,32,.5,.5);
  k.box(B,0,F2-.6,11.2,8.7,EV+1.65-F2,7).gable(R,0,EV+1.05,7.6,9.6,3,14).box(w,0,EV+.8,11.2,9,.3,7.2).box(w,0,F2-.4,11.2,9,.36,7.2);cap(0,EV+1.05,14.7,8.7,2.95);k.add(b,new T.CircleGeometry(.75,16),0,EV+2.7,14.74);for(const s of[-1,1])k.box(B,s*3.9,0,14.4,1,F2,.8).box(B,s*3.9,0,8.4,1,F2,.8);
  k.box(g,0,5.7,14.68,5.8,2.6,.05);
  return k.done(false)}
