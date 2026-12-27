// Little India (Jalan Lahat): welcome arch with two peacocks at Jalan Tun Abdul Razak, white steel arch at the square, block paving with
// white kolam inlays, red and white kerbs, scrolled lamp posts, icicle lights from post to post and a garland stall. Ornaments are own designs.
import {once as still} from '../lite.js';import {Set,C,G,L,cloth,net,thin,paveM,line,rng,hasGlyph,T} from './setkit.js';
import {texture,vec2,step,abs,mod,floor,fract,max,min} from 'three/tsl';
const X=225,Z=500,loc=a=>a.map(p=>[p[0]-X,p[1]-Z]);
const ROAD=loc([[149.9,569],[160.6,563.1],[208.7,530.8],[241.6,509.2],[245.3,506.3],[247.7,502.8],[250.1,498.1],[268.5,451],[272.4,443.2],[277.5,436.3],[283.2,430.7],[294.7,425],[302.9,424.8],[310.8,426.2],[338.2,434.3]]);
const ALLEY=loc([[294.7,425],[300.7,418.3],[306.2,414.1],[340.8,394.1],[345.7,392.4],[350.2,392.9]]);
const S=line(ROAD),W=3.784,W2=W+2.1; // half width of the carriageway, and to the back of the pavement
const RUNS=[[-1,10,65],[-1,75,203],[-1,227,247],[1,12,109],[1,135,247]]; // side, from, to: kerbs and pavements, broken where side streets come in
const LAMPS=[[-1,23],[1,36],[-1,50],[1,64],[-1,82],[1,95],[-1,108],[-1,141],[1,155],[-1,168],[1,181],[-1,194],[1,207],[1,234]].map(([d,s])=>{const p=S.at(s,d*(W+.62));return[p[0],p[1],Math.atan2(d*p[3],-d*p[2])]}); // x, z, turn: +z looks at the road
const A1={x:157.1-X,z:565.3-Z,ry:Math.atan2(-.8307,.5567)},A2={x:305.35-X,z:415.05-Z,ry:Math.atan2(-.866,.5)},ST={x:172.4-X,z:564.6-Z,ry:Math.atan2(-.557,-.8307)};
const off=(a,u,v=0)=>[a.x+u*Math.cos(a.ry)+v*Math.sin(a.ry),a.z-u*Math.sin(a.ry)+v*Math.cos(a.ry)],HW=5.72,LG=3.12;
export const info={id:'littleindia',name:'Little India',cat:'market',x:X,z:Z,ry:0,hide:0,clear:130,label:9,
  solid:[...[-HW,HW].map(u=>[...off(A1,u),1.05,1.05,A1.ry]),...[-LG,LG].map(u=>[...off(A2,u),1.1,1.35,A2.ry]),[...off(ST,0,.55),2.7,.8,ST.ry],...LAMPS.map(l=>[l[0],l[1],.3,.3,l[2]])],
  // the plain street lamps of this road give way to these
  clear2:(x,z)=>{x-=X;z-=Z;for(let i=1;i<ROAD.length;i++){const[a,b]=ROAD[i-1],c=ROAD[i][0]-a,d=ROAD[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*c+(z-b)*d)/(c*c+d*d))),m=Math.hypot(x-a-c*t,z-b-d*t);if(m<4.75&&m>3.9)return true}return false}};
// ---- pictures ----
const SH=[2048,1024],BAND=[0,0,2048,190],GREEN=[0,200,170,800],SLATE=[180,200,190,340],FRAME=[380,200,190,340],NAME=[600,200,1400,190],TAM=[600,400,1400,150],TIN=[180,560,400,130];
const spiral=(c,x,y,r,d,w)=>{c.lineWidth=w;c.beginPath();for(let i=0;i<=26;i++){const t=i/26,a=d*t*8.2+(d>0?-1.6:4.7),q=r*(1-t*.86);c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.stroke()};
const leaf=(c,x,y,a,l,w)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();c.restore()};
// creeper climbing a panel: a waving stem, a curl in every bend, leaves and buds
const vine=(c,x,y,w,h,n,hue,dark)=>{const p=t=>[x+w/2+Math.sin(t*n*Math.PI)*w*.26,y+h*(1-t)];for(const[co,o,k]of[[dark,2.5,1.5],[hue,0,1]]){c.strokeStyle=c.fillStyle=co;c.lineCap='round';c.save();c.translate(o,o);c.lineWidth=w*.035*k;c.beginPath();for(let i=0;i<=80;i++){const q=p(i/80);c[i?'lineTo':'moveTo'](...q)}c.stroke();
  for(let i=0;i<n;i++){const d=i%2?1:-1,q=p((i+.5)/n),r=Math.min(w*.2,h/n*.36);spiral(c,x+w/2-d*w*.13,q[1],r,d,w*.03*k);for(let j=0;j<5;j++)leaf(c,q[0]+d*w*.03,q[1]-r+j*r*.5,(d>0?0:Math.PI)+(j-2)*.42*d,w*.17,w*.045);leaf(c,x+w/2-d*w*.13,q[1]-r*.2,d>0?2.4:.7,w*.12,w*.05)}c.restore()}};
const draw=(c,W0,H0)=>{c.clearRect(0,0,W0,H0);
  // arch band, seen flat: blue field with a row of lotus flames, a striped rope, a running creeper and the welcome in the middle
  {const[,,w,h]=BAND,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f86b5');g.addColorStop(.6,'#3f9cc4');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#7d1f33';c.fillRect(0,0,w,9);
  for(let i=0;i<68;i++){const x=(i+.5)*w/68;if(Math.abs(x-w/2)<470)continue;for(const[co,s]of[['#fbe3c0',1.18],['#d8452f',1],['#f0a03c',.62],['#7a1d2c',.3]]){c.fillStyle=co;c.beginPath();c.moveTo(x-15*s,96);c.bezierCurveTo(x-19*s,96-34*s,x-5*s,96-34*s,x,96-62*s);c.bezierCurveTo(x+5*s,96-34*s,x+19*s,96-34*s,x+15*s,96);c.fill()}}
  const co=['#c2415c','#e8c35a','#4f9a5e','#c9cfe0','#8b3a62','#e7a13a'];for(let i=0;i<48;i++){c.fillStyle=co[i%6];c.fillRect(i*w/48,98,w/48+1,18);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(i*w/48,100,w/48,4)}
  c.fillStyle='#6b1a2e';c.fillRect(0,116,w,5);c.fillStyle='#16413d';c.fillRect(0,121,w,46);c.lineWidth=3;c.strokeStyle='#e6c66b';c.beginPath();for(let i=0;i<=400;i++)c[i?'lineTo':'moveTo'](i*w/400,144+Math.sin(i*.62)*11);c.stroke();for(let i=0;i<79;i++){const x=i*w/79+6,d=i%2?1:-1;c.fillStyle=['#58b58a','#f0c04a','#e58aa0'][i%3];leaf(c,x,144+d*4,d*.9,24,7);leaf(c,x,144+d*4,Math.PI-d*.9,20,6);c.beginPath();c.arc(x+13,144-d*11,5,0,7);c.fill()}
  c.fillStyle='#d3a441';c.fillRect(0,167,w,23);c.fillStyle='#8f2036';c.fillRect(0,166,w,4);
  c.fillStyle='#d9ae52';c.beginPath();c.moveTo(w/2-480,98);c.lineTo(w/2-440,11);c.lineTo(w/2+440,11);c.lineTo(w/2+480,98);c.fill();c.fillStyle='#4a1220';c.textAlign='center';c.textBaseline='middle';const ta=hasGlyph('ல','sans-serif');c.font=$c(["bold ",0,"px Arial, sans-serif"],ta?46:58);c.fillText('SELAMAT DATANG KE LITTLE INDIA',w/2,ta?36:56,860);if(ta){c.font='bold 30px sans-serif';c.fillText('லிட்டில் இந்தியா',w/2,77,560)}}
  {const[x,y,w,h]=GREEN;c.fillStyle='#0f7a44';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();vine(c,x+8,y+10,w-16,h-20,9,'#bfe8cf','#0a4f2d');c.restore();c.strokeStyle='#e9c55c';c.lineWidth=7;c.strokeRect(x+3,y+3,w-6,h-6)}
  {const[x,y,w,h]=SLATE;c.fillStyle='#4d5164';c.fillRect(x,y,w,h);c.strokeStyle=c.fillStyle='#c3c7d6';for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){c.save();c.translate(x+a*w,y+b*h);c.scale(a?-1:1,b?-1:1);spiral(c,46,46,28,1,5);spiral(c,34,104,18,-1,4);leaf(c,20,64,1.5,60,9);leaf(c,64,20,0,54,9);c.restore()}}
  {const[x,y,w,h]=FRAME;c.fillStyle='#8a7434';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();vine(c,x+4,y+4,w-8,h-8,5,'#ecdc9c','#4f3f16');c.restore()}
  c.fillStyle='#17181b';c.textAlign='center';c.textBaseline='middle';{const[x,y,w,h]=NAME;c.font='600 150px "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';c.fillText('LITTLE INDIA',x+w/2,y+h*.55,w*.96)}
  if(hasGlyph('ல','sans-serif')){const[x,y,w,h]=TAM;c.font='bold 104px "Nirmala UI", "Tamil Sangam MN", "Noto Sans Tamil", sans-serif';c.fillText('லிட்டில் இந்தியா',x+w/2,y+h*.55,w*.9)}
  {const[x,y,w,h]=TIN;c.fillStyle='#a3182b';c.fillRect(x,y,w,h);c.strokeStyle='#f2c14a';c.lineWidth=7;c.strokeRect(x+7,y+7,w-14,h-14);c.fillStyle='#ffe28a';c.font='bold 46px Georgia, serif';c.fillText('MALAI  •  BUNGA',x+w/2,y+48,w*.86);c.font='30px Arial';c.fillText('FRESH GARLANDS',x+w/2,y+95,w*.8)}};
// two kolam: loops round a grid of dots, and a lotus wheel. White on nothing.
let KT;const kolam=()=>{if(KT)return KT;const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';
  x.translate(256,256);x.lineWidth=9;const ring=(n,r,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i/n*Math.PI*2);x.translate(0,-r);f(i);x.restore()}},pet=(l,w)=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w,-l*.35,-w*.7,-l*.75,0,-l);x.bezierCurveTo(w*.7,-l*.75,w,-l*.35,0,0);x.stroke()};
  ring(8,30,()=>pet(92,44));ring(8,122,()=>{x.beginPath();x.arc(0,0,20,0,7);x.stroke()});x.beginPath();x.arc(0,0,152,0,7);x.stroke();ring(16,156,()=>pet(66,30));ring(16,232,()=>{x.beginPath();x.arc(0,0,6,0,7);x.fill()});x.beginPath();x.arc(0,0,16,0,7);x.fill();
  x.setTransform(1,0,0,1,768,256);x.rotate(Math.PI/4);const g=68;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){x.beginPath();x.arc(i*g,j*g,7,0,7);x.fill()}x.lineWidth=8;for(let i=-2;i<3;i++)for(const v of[0,1]){x.beginPath();for(let k=0;k<=80;k++){const t=(k/80-.5)*5*g,q=i*g+Math.cos(t/g*Math.PI)*g*.42;x[k?'lineTo':'moveTo'](v?t:q,v?q:t)}x.stroke();x.beginPath();for(let k=0;k<=80;k++){const t=(k/80-.5)*5*g,q=i*g-Math.cos(t/g*Math.PI)*g*.42;x[k?'lineTo':'moveTo'](v?t:q,v?q:t)}x.stroke()}
  KT=still(new T.CanvasTexture(c));KT.anisotropy=4;return KT};
const pave=()=>paveM('india',(q,c)=>{const a=abs(c.x),bay=mod(c.y,5.6),y=step(bay,.2);return max(max(step(3.55,a).mul(step(a,4.15)),step(2.0,a).mul(step(a,2.2))),max(step(2.2,a).mul(step(a,3.6)).mul(y),max(step(5.5,a),step(4.1,a).mul(step(mod(c.y,2.8),.1)))))},
  q=>{const n=q.y.sub(20).div(16),i=floor(n),f=fract(n).sub(.5).mul(16),u=q.x.div(3).add(.5).clamp(.002,.998),v=f.div(3).add(.5).clamp(.002,.998);return texture(kolam(),vec2(u.add(mod(i,2)).div(2),v)).r.mul(step(abs(q.x),1.49)).mul(step(abs(f),1.49))});
const glowAt=(x,z)=>{let g=0;for(const l of LAMPS){const d=(x-l[0])**2+(z-l[1])**2;if(d<260)g+=Math.exp(-d/38)*.8}return Math.min(1.1,g+.05)};
// ---- parts ----
const PINK=C(0xc2566f,.5,.35),ROSE=C(0xe08a9c,.5,.35),WINE=C(0x8f2036,.55,.3),GOLD=C(0xd3a441,.42,.4),RED=C(0xb8352f,.55,.3),CREAM=C(0xf0dfb4,.6,.3);
// one curved petal, solid from both sides
const petal=(k,m,x,y,z,a,l,w,lean)=>k.at(x,y,z,a,q=>{const p=[],ix=[],R=3;for(let i=0;i<=R;i++){const t=i/R,b=w*Math.sin(Math.min(1,t*.82+.2)*Math.PI)*.62+(t<1?.012:0),h=Math.sin(t*1.25)*l,o=lean*Math.sin(t*2.2)*l;p.push(-b,h,o-b*.45,0,h,o+.01,b,h,o-b*.45);if(i){const n=(i-1)*3;for(const[e,f]of[[n,n+1],[n+1,n+2]])ix.push(e,f,e+3,f,f+3,e+3)}}const N=[];for(let i=0;i<p.length/3;i++){const s=i%3-1;N.push(s*.65,.25,.75)}q.raw(m,p,N,ix)});
const lotus=(k,x,y,z,s)=>k.at(x,y,z,0,q=>{q.lathe(PINK,0,0,0,[[.2*s,0],[.36*s,.1*s],[.4*s,.28*s],[.3*s,.48*s],[.1*s,.6*s],[0,.62*s]],14);for(const[n,r,l,w,e,m,o]of[[10,.33,.52,.17,.28,ROSE,0],[10,.29,.62,.17,.12,PINK,.5],[7,.2,.72,.16,-.05,ROSE,.2]])for(let i=0;i<n;i++){const a=(i+o)/n*6.2832;petal(q,m,Math.sin(a)*r*s,.02*s,Math.cos(a)*r*s,a,l*s,w*s,e)}});
function pillar(k){k.box(C(0x6d6a63,.9),0,-.3,0,1.12,.44,1.12);k.box(WINE,0,.14,0,1.04,.16,1.04).box(GOLD,0,.3,0,.98,.07,.98).box(C(0x9c2c45,.5,.25),0,.37,0,.84,.74,.84).box(GOLD,0,1.11,0,.94,.07,.94).box(WINE,0,1.18,0,1.02,.1,1.02).box(GOLD,0,1.28,0,.94,.05,.94);
  for(let f=0;f<4;f++)k.at(0,0,0,f*Math.PI/2,q=>{for(let i=0;i<6;i++)q.box(i%2?ROSE:CREAM,-.35+i*.14,.4,.42,.07,.68,.05);
    q.pic(GREEN,SH,0,1.36,.385,.6,3.4,0,{lit:.5});q.box(GOLD,-.36,1.33,.36,.1,3.5,.1).box(RED,-.292,1.36,.375,.035,3.42,.05).box(RED,.292,1.36,.375,.035,3.42,.05).box(GOLD,0,1.33,.37,.62,.05,.07).box(GOLD,0,4.75,.37,.62,.06,.07);
    q.pic(FRAME,SH,0,5.03,.43,.86,1.36,0,{lit:.4});q.pic(SLATE,SH,0,5.16,.445,.56,1.08,0,{lit:.4});for(const s of[-.3,.3])q.box(GOLD,s,5.12,.44,.035,1.16,.05);q.box(GOLD,0,5.11,.44,.6,.035,.05).box(GOLD,0,6.25,.44,.6,.035,.05)});
  k.box(C(0x0f6a3c,.6,.2),0,1.33,0,.74,3.5,.74).box(WINE,0,4.83,0,.9,.08,.9).box(GOLD,0,4.91,0,.98,.1,.98).box(C(0x8a7434,.6,.3),0,5.01,0,.84,1.4,.84).box(WINE,0,6.41,0,.96,.07,.96).box(GOLD,0,6.48,0,1.02,.07,1.02);
  // the rosette in the middle of the green panel
  for(const s of[1,-1])k.at(0,3.05,s*.4,s>0?0:Math.PI,q=>{for(let i=0;i<12;i++){const a=i/12*6.2832;q.ball(i%2?PINK:ROSE,Math.sin(a)*.1,Math.cos(a)*.1,.02,.055,0,[1,1,.8])}q.ball(WINE,0,0,.04,.07,1)});
  lotus(k,0,6.55,0,1.05)}
const RI=7.37,CY=-.12,TH=.812,on=(a,r,z)=>[r*Math.sin(a),CY+r*Math.cos(a),z];
const S64=new T.SphereGeometry(1,5,3),S53=new T.SphereGeometry(1,4,3);
// a peacock on the crown of the arch, looking along +x; its train lies down the other way over the arch
function peacock(k,d){const B=C(0x1f5f96,.35,.4),B2=C(0x2a86ad,.35,.4),TR=[C(0x1f7a55,.45,.4),C(0x2f9467,.45,.4),C(0x17604a,.45,.4)],TAN=C(0xb59a63,.6,.4),y0=CY+RI+1.12;
  k.ball(B,.52*d,y0+.62,0,.2,2,[1.35,1,.85]);k.tube(B,[[.66*d,y0+.68,0],[.78*d,y0+.84,0],[.76*d,y0+1.02,0],[.72*d,y0+1.18,0],[.76*d,y0+1.33,0]],t=>.125-.075*t,9);k.ball(B2,.78*d,y0+1.38,0,.068,1,[1.15,1,.9]);k.add(C(0x2c2a26,.5),new T.ConeGeometry(.02,.1,6),.87*d,y0+1.375,0,0,0,-Math.PI/2*d);
  for(let i=-2;i<3;i++){k.tube(B2,[[.77*d,y0+1.43,0],[(.75+i*.028)*d,y0+1.57,i*.012]],.005,3);k.ball(B2,(.75+i*.028)*d,y0+1.58,i*.012,.016,0)}
  for(const s of[-1,1]){k.tube(C(0x6e5a3a,.6),[[.5*d,y0+.5,s*.07],[.53*d,y0+.26,s*.08],[.5*d,y0+.0,s*.08]],.018,5);k.box(C(0x6e5a3a,.6),.53*d,y0-.01,s*.08,.13,.025,.07);for(let r=0;r<4;r++)for(let i=0;i<4;i++)k.ball(r%2?TAN:CREAM,(.62-r*.085)*d,y0+.76-i*.055-r*.01,s*(.13+i*.018),.062,0,[1.3,.75,.4])}
  // train: feathers in overlapping rows on a tapering back, following the curve of the arch
  const pts=t=>{const a=-d*(.045+t*.40),r=RI+1.21+.56*Math.max(0,1-t)**1.6;return on(a,r,0)},hw=t=>.13+.2*Math.sin(Math.min(1,t*1.25)*1.9);
  for(let i=0;i<20;i++){const t=i/20,p=pts(t),q=pts(t+.09),an=Math.atan2(q[1]-p[1],q[0]-p[0]),n=3+(i%2);for(let j=0;j<n;j++){const u=(j-(n-1)/2)/(n/2),z=u*hw(t),y=-u*u*.13;const m=TR[(i+j)%3];k.add(m,S64,p[0],p[1]+y,z,0,0,an,[.2,.05,.085]);if(i>5&&(i+j)%3==0){k.add(C(0xc79a3c,.4,.4),S53,q[0],q[1]+y+.022,z,0,0,an,[.05,.034,.04]);k.add(C(0x1c4f8c,.35,.4),S53,q[0],q[1]+y+.036,z,0,0,an,[.026,.03,.022])}}}}
function welcome(k){for(const s of[-1,1])k.at(s*HW,0,0,0,pillar);const N=30,D=.3,R1=RI+1.12;
  const face=(r0,r1,z0,z1,m,rect)=>{const p=[],n=[],u=[],ix=[];for(let i=0;i<=N;i++){const a=-TH+2*TH*i/N,q=on(a,r0,z0),w=on(a,r1,z1),fl=r0==r1?1:0,s=rect?Math.sign(z0):0;p.push(...q,...w);for(let j=0;j<2;j++)n.push(...(rect?[0,0,s]:[Math.sin(a)*(r0<RI+.5?-1:1),Math.cos(a)*(r0<RI+.5?-1:1),0]));if(rect){const x=(rect[0]+(s>0?i/N:1-i/N)*rect[2])/SH[0];u.push(x,1-(rect[1]+rect[3])/SH[1],x,1-rect[1]/SH[1])}if(i){const b=2*i-2,A=[b,b+2,b+1,b+1,b+2,b+3];ix.push(...((rect?s>0:r0<RI+.5)?A:A.slice().reverse()))}}k.raw(m,p,n,ix,rect?u:undefined)};
  const PM={k:'pic',c:[1,1,1,1],l:.6};face(RI,R1,D,D,PM,BAND);face(RI,R1,-D,-D,PM,BAND);face(RI,RI,D,-D,C(0xcba24a,.55,.5));face(R1,R1,D,-D,WINE);
  const arc=(r,z,rad,m)=>{const p=[];for(let i=0;i<=N;i++)p.push(on(-TH+2*TH*i/N,r,z));k.tube(m,p,rad,6)};for(const s of[-1,1]){arc(R1+.01,s*D,.045,WINE);arc(RI+.03,s*D,.05,GOLD);arc(RI+.44,s*(D+.01),.034,C(0xd98a4a,.5,.4))}
  for(const s of[-1,1])for(const a of[-.5,-.27,0,.27,.5]){const p=on(a,RI+.3,s*(D+.12));k.box(C(0x1b1b1d,.5),p[0],p[1],p[2],.2,.13,.14,0,-a);k.ball(L(0xfff0cc,2),p[0],p[1]+.13,p[2]+s*.02,.035,0)}
  peacock(k,-1);peacock(k,1)}
function mesh(k){const S1=C(0xe4e4df,.5,.45),N=net(0xdadcd8,0,.45),H1=5.35,H2=6.75,D=.55,O=3.62,I=2.62,t=.1;
  for(const s of[-1,1]){k.box(C(0x8d8a80,.95,.15),s*LG,-.35,0,1.12,.75,1.4);for(const x of[I,O])for(const z of[-D,D])k.box(S1,s*x,.4,z,t,H1-.4,t);
    for(const z of[-D,D]){for(const y of[.45,1.45,2.45,3.45,4.45])k.box(S1,s*LG,y,z,O-I,.05,.05);const u=[[0,0],[O-I,0],[O-I,H1-.4],[0,H1-.4]].flat();k.quad(N,[s>0?I:-O,.4,z],[s>0?O:-I,.4,z],[s>0?O:-I,H1,z],[s>0?I:-O,H1,z],u)}for(const x of[I,O]){k.quad(N,[s*x,.4,D],[s*x,.4,-D],[s*x,H1,-D],[s*x,H1,D],[0,0,2*D,0,2*D,H1-.4,0,H1-.4]);for(const y of[1.45,3.45])k.box(S1,s*x,y,0,.05,.05,2*D)}}
  for(const z of[-D,D]){for(const y of[H1,H2-t])k.box(S1,0,y,z,2*O+t,t,t);k.box(S1,0,H1,z,t,H2-H1,t);for(const s of[-1,1])k.box(S1,s*O,H1,z,t,H2-H1,t);k.quad(N,[-O,H1,z],[O,H1,z],[O,H2,z],[-O,H2,z],[0,0,2*O,0,2*O,H2-H1,0,H2-H1])}
  for(const s of[-1,1])for(const y of[H1,H2-t])k.box(S1,s*O,y,0,t,t,2*D);k.quad(N,[-O,H2,D],[O,H2,D],[O,H2,-D],[-O,H2,-D],[0,0,2*O,0,2*O,2*D,0,2*D]);
  for(const z of[-.42,.42]){const p=[[-2.12,.05,z],[-2.12,1.6,z],[-2.12,3.1,z]];for(let i=1;i<16;i++){const a=Math.PI*(1-i/16);p.push([Math.cos(a)*2.12,3.12+Math.sin(a)*2.12,z])}p.push([2.12,3.1,z],[2.12,1.6,z],[2.12,.05,z]);k.tube(S1,p,.075,9)}
  for(let i=1;i<9;i++){const a=Math.PI*i/9;k.box(S1,Math.cos(a)*2.12,3.1+Math.sin(a)*2.12,0,.05,.05,.8)}for(const s of[-1,1])for(const y of[1.2,2.4])k.box(S1,s*2.12,y,0,.05,.05,.8).box(S1,s*2.37,y,.42,.5,.05,.05);
  for(const f of[0,Math.PI])k.at(0,0,0,f,q=>{for(const e of[0,.018,.036]){q.pic(NAME,SH,0,5.98,D+.08+e,5.2,.7,0,{lit:.25});q.pic(TAM,SH,0,5.5,D+.08+e,4.5,.48,0,{lit:.25})}})}
const POLE=C(0xb99a5c,.42,.25),CURL=C(0xc9a964,.4,.35);
let odd=0;const lamp=k=>k.scrollLamp(POLE,CURL,odd++%2==0);
const RND=rng(41);
function icicles(k,a,b){const p=k.hang(a,b,.5,8),LN=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.floor(LN/.86),W1=thin(C(0x20231f,.8));k.tube(W1,p,.011,3);for(let i=1;i<n;i++){const t=i/n,j=Math.min(7,Math.floor(t*8)),f=t*8-j,q=[0,1,2].map(e=>p[j][e]*(1-f)+p[j+1][e]*f),l=.4+RND()*.55;k.tube(W1,[q,[q[0]+(RND()-.5)*.05,q[1]-l,q[2]+(RND()-.5)*.05]],.005,3);for(let e=0;e<3;e++)k.add(L(e%2?0xfff1d0:0xffd27a,3.2),TET,q[0],q[1]-l*(e+.8)/3.1,q[2],RND()*6)}}
const TET=new T.TetrahedronGeometry(.032);
function stall(k){const PO=C(0xe9e9e6,.4,.4),WH=cloth(0xf2f1ec,.7),GR=cloth(0x16733c,.8),w=1.5,d=1.25,ho=2.35;
  for(const x of[-w,w])for(const z of[-d,d])k.cyl(PO,x,-.1,z,.025,ho+.1,.025,6);
  // peaked white roof with a scalloped edge
  const top=[0,3.35,0],E1=[[-w-.1,ho,d+.1],[w+.1,ho,d+.1],[w+.1,ho,-d-.1],[-w-.1,ho,-d-.1]];for(let i=0;i<4;i++){const a=E1[i],b=E1[(i+1)%4],M=6;for(let j=0;j<M;j++){const e=t=>[a[0]+(b[0]-a[0])*t,ho,a[2]+(b[2]-a[2])*t],p=e(j/M),q=e((j+1)/M),m1=t=>[p[0]*(1-t),0,p[2]*(1-t)],h1=t=>[p[0]*(1-t),ho+(3.35-ho)*t**1.35,p[2]*(1-t)],h2=t=>[q[0]*(1-t),ho+(3.35-ho)*t**1.35,q[2]*(1-t)];for(const[t0,t1]of[[0,.35],[.35,.7],[.7,1]])k.quad(WH,h1(t0),h2(t0),h2(t1),h1(t1));const mid=[(p[0]+q[0])/2,ho-.34,(p[2]+q[2])/2];k.quad(j%2?cloth(0xc9262f,.7):cloth(0xf0a81e,.7),[p[0],ho,p[2]],[p[0],ho-.22,p[2]],mid,[(p[0]+q[0])/2,ho,(p[2]+q[2])/2]).quad(j%2?cloth(0xc9262f,.7):cloth(0xf0a81e,.7),[(p[0]+q[0])/2,ho,(p[2]+q[2])/2],mid,[q[0],ho-.22,q[2]],[q[0],ho,q[2]])}}
  // gathered green cloth at the back and round the table
  const drape=(x0,x1,y0,y1,z,amp,m)=>{const n=Math.round((x1-x0)*11),p=[],ix=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,o=(i%2?1:-1)*amp;p.push(x,y1,z+o*.4,x,y0,z+o);if(i){const b=2*i-2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}k.raw(m,p,null,ix)};drape(-w,w,.1,ho,-d+.05,.05,GR);drape(-1.3,1.3,-.05,.84,.95,.035,cloth(0x8f1d3a,.8));for(const s of[-1,1])k.at(s*1.3,0,.55,s*Math.PI/2,q=>drape(-.4,.4,-.05,.84,0,.03,cloth(0x8f1d3a,.8)));
  k.box(C(0x8a6a44,.7,.6),0,.82,.55,2.66,.05,.86);for(let i=0;i<9;i++){const a=[-1.3+i*.29,.86,.96],b=[a[0]+.29,.86,.96];k.tube(thin(C(0xe2a62a,.4,.8)),k.hang(a,b,.09,5),.012,4)}
  // flowers: threaded into garlands on the front bar, loose in baskets on the table
  const FL=[[0xe8861a,0xf2a22c],[0xf2c21c,0xf8da52],[0xb91d2c,0xd8394a],[0xf4f1e2,0xe6e3c8],[0xd9447c,0xec7aa4]].map(c=>c.map(h=>C(h,.85,1.1))),I0=new T.IcosahedronGeometry(1,0),fl=(c,x,y,z,r)=>k.add(FL[c][RND()*2|0],I0,x,y,z,RND()*6,RND()*6,0,[r,r*.8,r]);k.cyl(PO,0,0,0,.001,.001,.001,3);k.tube(PO,[[-w,2.2,d-.05],[w,2.2,d-.05]],.02,5);
  for(let g=0;g<11;g++){const x=-1.3+g*.26,l=.75+.35*((g*7)%4)/3,c=[0,1,2,0,3,1,4,0,1,2,3][g],n=Math.round(l/.07);for(let i=0;i<n;i++)fl(i%6==5?(c+2)%5:c,x,2.16-i*.07,d-.05,.042);fl(2,x,2.16-l-.05,d-.05,.06);k.cyl(L(0xf0c040,.2),x,2.16-l-.2,d-.05,.02,.1,.008,5)}
  for(let b=0;b<4;b++){const x=-.95+b*.64;k.cyl(C(0xa8793f,.8,.8),x,.87,.6,.2,.13,.25,12);for(let i=0;i<15;i++){const a=i*2.4,r=.21*Math.sqrt(i/15);fl([0,1,3,2][b],x+Math.cos(a)*r,1.0+.05*(1-r*4),.6+Math.sin(a)*r,.045)}}
  k.pic(TIN,SH,0,1.5,-d+.13,1.7,.55,0,{lit:1});for(const x of[-.8,.8]){k.tube(thin(C(0x222222)),[[x,2.95,0],[x,2.12,.2]],.006,3);k.ball(L(0xfff2d8,5),x,2.06,.2,.055,1)}
  for(const[x,z]of[[1.05,-.55],[.45,-.6]]){k.lathe(C(0x3f77b5,.45,.7),x,-.02,z,[[.16,0],[.21,.34],[.23,.36],[.23,.38]],12);for(let i=0;i<14;i++)fl(x>1?0:1,x+Math.cos(i*2.4)*.15*Math.sqrt(i/14),.38,z+Math.sin(i*2.4)*.15*Math.sqrt(i/14),.05)}}
export function build(H){odd=0;const k=new Set(info,H),up=(x,z,f)=>f(k.y(x,z)+.055);
  k.pave(ROAD,W,.149,8.6,247,0x6d6f70,glowAt);k.pave(ALLEY,2.2,.135,4.5,46,0x6d6f70,glowAt);
  const e=(W+.17)/W2/2;for(const[d,a,b]of RUNS){k.pave(ROAD,W2,.055,a,b,0x77746e,glowAt,d<0?{e0:0,e1:.5-e,A:2}:{e0:.5+e,e1:1,A:2});
    const rd=C(0xb3262a,.7),wt=C(0xdedacb,.7);for(let s=a;s<b-.5;s++){const p=S.at(s,d*(W+.09)),q=S.at(Math.min(b,s+1),d*(W+.09)),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=glowAt(...m)*.5,l=Math.hypot(q[0]-p[0],q[1]-p[1]);k.at(m[0],(k.y(p[0],p[1])+k.y(q[0],q[1]))/2+.149,m[1],Math.atan2(-(q[1]-p[1]),q[0]-p[0]),v=>{const y0=k.y(p[0],p[1]),y1=k.y(q[0],q[1]);v.raw({...((s-a)%2?wt:rd),k:'thin',l:g},KB(l,d,(y1-y0)/2),null,d>0?KR:KI)})}}
  for(const[a,f]of[[A1,welcome],[A2,mesh],[ST,stall]])up(a.x,a.z,y=>k.at(a.x,y,a.z,a.ry,f));
  for(const l of LAMPS)up(l[0],l[1],y=>k.at(l[0],y,l[1],l[2],lamp));
  const tip=i=>[LAMPS[i][0],k.y(LAMPS[i][0],LAMPS[i][1])+6.35,LAMPS[i][1]];for(let i=1;i<LAMPS.length;i++)if(i!=7)icicles(k,tip(i-1),tip(i));
  {const a=tip(12),b=tip(13);icicles(k,a,[off(A2,3.6)[0],a[1]-.1,off(A2,3.6)[1]]);}
  return k.end({sheet:['littleindia',...SH,draw],pave:pave()})}
// a kerb stone: sloping face to the road, flat top, 1 m long
const KB=(l,d,r)=>{const h=l/2,v=[[-.115,-.02],[-.075,.082],[.1,.088],[.1,-.13]],p=[];for(let i=0;i<2;i++)for(const[x,j]of[[-h,i],[h,i],[h,i+1],[-h,i+1]])p.push(x,v[j][1]+(x>0?r:-r),v[j][0]*d);return p},KI=[0,1,2,0,2,3,4,5,6,4,6,7],KR=KI.slice().reverse();
export function far(H){const k=new Set(info,H);k.at(A1.x,k.y(A1.x,A1.z),A1.z,A1.ry,q=>{for(const s of[-1,1])q.box(C(0x3b6b45),s*HW,0,0,.86,4.9,.86).box(C(0x7d6a3c),s*HW,4.9,0,.9,1.6,.9).box(PINK,s*HW,6.5,0,.7,.6,.7);const N=10;for(let i=0;i<N;i++){const a=-TH+2*TH*(i+.5)/N,p=on(a,RI+.56,0);q.box(C(i%2?0x5a7f86:0x8d7a55),p[0],p[1]-.56,0,1.36,1.12,.6,0,-a)}for(const s of[-1,1])q.box(C(0x2a7f6a),s*1.6,8.5,0,2.4,.25,.4)});
  k.at(A2.x,k.y(A2.x,A2.z),A2.z,A2.ry,q=>{const m=C(0xb9bab5);for(const s of[-1,1])q.box(m,s*LG,0,0,.9,5.4,1);q.box(m,0,5.35,0,7.2,1.4,1)});
  for(const l of LAMPS)k.at(l[0],k.y(l[0],l[1]),l[1],l[2],q=>q.box(POLE,0,0,0,.1,6.4,.1).box(POLE,0,6.4,.5,.06,.06,1).box(L(0xffd9a0,3),0,6,1.1,.2,.2,.2));k.at(ST.x,k.y(ST.x,ST.z),ST.z,ST.ry,q=>q.box(C(0xe6e4dc),0,2.2,0,3,.5,2.6).box(C(0x8f1d3a),0,0,.55,2.6,.9,.8));return k.end({shadow:false})}
