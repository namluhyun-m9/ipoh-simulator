// Masjid India Muslim, Ipoh. Local axes: +z = west, the long arcade on the forecourt towards the Padang; +x = south, the end on Jalan S.P. Seenivasagam.
import {Kit,mat,T,night} from './kit.js';import {positionWorld,normalWorld,color,smoothstep} from 'three/tsl';
export const info={id:'masjidindia',name:'Masjid India Muslim',cat:'mosque',x:516.5,z:-293.6,ry:-1.5886,hide:7,clear:24,label:16,
  solid:[[0,-1.9,38.4,8.4],[0,4.25,45,4.1],[-14.4,9.4,.4,6.2],[-8.4,12.4,12.2,.4],[12.2,12.4,20,.4],[22.2,7.4,.6,1],[22.2,12,.6,1]],enter:[0,14.5]};
// plaster with a soft wash of lamp light after dark: outside from flood lamps, inside from the ceiling lamps
let w0,w1;const lit=(hex,age,k)=>{const m=mat.plaster(hex,age).clone(),y=positionWorld.y;m.emissiveNode=color(k>.2?0xffc98a:0xffdcae).mul(night).mul(k>.2?smoothstep(-1,5,y).mul(k):smoothstep(13,1,y).mul(normalWorld.y.abs().oneMinus()).mul(k));return m};
const W=()=>w0??=lit(0xf3f2ea,.17,.13),N=()=>w1??=lit(0xf6f3e6,.08,.42),C=()=>mat.plaster(0xfbfaf4,.12),G=()=>mat.flat(0x37805b,.68),D=()=>mat.flat(0x17573a,.5),R=()=>mat.tile(0x4d7f66),F=()=>mat.stone(0xcfcabb),L=()=>mat.lamp(0xffe2b0),Y=()=>mat.gold(),I=()=>mat.glass(0x20322c,.8);
const v2=(x,y)=>new T.Vector2(x,y),ext=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});
// opening with a many-lobed (scalloped) Mughal arch: points from left foot over the top to right foot
function cusp(x,y,w,h,g=0,n=9,q=4){const r=w/2+g,rise=w*.62+g,sy=y+h-w*.62,B=[],o=[v2(x-r,y)];for(let i=0;i<=n;i++){const t=Math.PI*i/n,s=Math.sin(t);B.push([-Math.cos(t)*r,rise*(s*.86+.14*s**6)])}
  for(let i=0;i<n;i++){const a=B[i],b=B[i+1],dx=b[0]-a[0],dy=b[1]-a[1];for(let j=0;j<q;j++){const t=j/q,k=g?0:.44*Math.sin(Math.PI*t);o.push(v2(x+a[0]+dx*t-dy*k,sy+a[1]+dy*t+dx*k))}}
  o.push(v2(x+r,sy),v2(x+r,y));return o}
// band that follows an arch between two offsets, open at the foot
const band=(x,w,h,g0,g1,n=9)=>new T.Shape([...cusp(x,0,w,h,g1,n,2),...cusp(x,0,w,h,g0,n,g0?2:4).reverse()]);
const rect=(a,b,c,d)=>new T.Shape([v2(a,b),v2(c,b),v2(c,d),v2(a,d)]);
// wall with lobed arches, a raised green line round every arch and small roundels in the spandrels. holes [{x,w,h}]
function arcade(k,len,h,holes,th=.42,trim=1,M=W()){const s=rect(-len/2,0,len/2,h);for(const o of holes)s.holes.push(new T.Path(cusp(o.x,.001,o.w,o.h).reverse()));const g=ext(s,th);g.translate(0,0,-th);k.add(M,g);
  if(trim)for(const o of holes){k.add(G(),ext(band(o.x,o.w,o.h,.25,.36),.05));
    for(const e of[-1,1])k.add(G(),new T.CylinderGeometry(.15,.15,.06,12),o.x+e*(o.w/2-.02),o.h+.06,.03,0,Math.PI/2)}}
function skin(k,len,h,holes,th=.32,M=W()){const s=rect(-len/2,0,len/2,h);for(const o of holes)s.holes.push(new T.Path((o.c?cusp(o.x,.001,o.w,o.h):[v2(o.x-o.w/2,o.y),v2(o.x-o.w/2,o.y+o.h),v2(o.x+o.w/2,o.y+o.h),v2(o.x+o.w/2,o.y)]).reverse()));const g=ext(s,th);g.translate(0,0,-th);k.add(M,g)}
const ring=(w,h,g=.12,d=.14,n=5)=>ext(band(0,w,h,0,g,n),d);
// slim engaged column with bulb foot and leaf cap
function shaft(k,x,z,h,r=.12){k.lathe(G(),x,0,z,[[r*2,0],[r*2,.16],[r*1.3,.22],[r*1.75,.42],[r*1.05,.62]],10).lathe(C(),x,0,z,[[r*1.05,.6],[r*1.12,1.5],[r*.92,h-.48]],10).lathe(G(),x,0,z,[[r*.9,h-.5],[r*1.5,h-.42],[r,h-.34],[r*1.9,h-.08],[r*1.9,h]],10)}
const lace=()=>mat.picture('mjLace',256,192,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#f6f5ee';c.lineWidth=13;for(let x=-64;x<=w+64;x+=64)for(const y of[32,96,160]){c.beginPath();c.arc(x+((y-32)/64%2?32:0),y,30,0,7);c.stroke()}c.fillStyle='#2f8a5b';for(let x=0;x<=w;x+=64)for(const y of[32,96,160]){const X=x+((y-32)/64%2?32:0);c.beginPath();c.arc(X,y,11,0,7);c.fill()}},{alpha:1,repeat:1});
// lace parapet: cornice, pierced band between posts, pointed leaf crest. Runs along x, facing +z
function parapet(k,len,y,z,step=.72,b=.62){k.mould(C(),0,y-.42,z,len+.1,[[.04,0],[.08,.12],[.26,.24],[.3,.34],[.42,.36],[.42,.44]]);k.box(G(),0,y-.52,z+.02,len,.09,.08);k.dentils(C(),0,y-.4,z+.05,len,0,.11);
  const g=new T.PlaneGeometry(len,b),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*len/1.05);k.add(lace(),g,0,y+.06+b/2,z-.05);
  k.box(C(),0,y+.02,z-.05,len,.08,.2).box(C(),0,y+b+.04,z-.05,len,.1,.22).box(G(),0,y+b+.14,z-.05,len,.04,.16);
  const n=Math.max(1,Math.round(len/step)),d=len/n,s=new T.Shape([[-.24,0],[.24,0],[.2,.1],[.27,.22],[.2,.34],[.08,.4],[0,.56],[-.08,.4],[-.2,.34],[-.27,.22],[-.2,.1]].map(p=>v2(...p)));for(let i=0;i<n;i++)k.add(C(),ext(s,.1),-len/2+(i+.5)*d,y+b+.18,z-.1);
  const m=Math.max(1,Math.round(len/3.2));for(let i=0;i<=m;i++){const X=-len/2+i*len/m;k.box(C(),X,y,z-.05,.26,b+.26,.28).box(C(),X,y+b+.26,z-.05,.36,.07,.38);k.lathe(G(),X,y+b+.33,z-.05,[[.1,0],[.17,.1],[.15,.24],[.06,.38],[.015,.52]],8)}}
function finial(k,y,s=1){k.lathe(Y(),0,y,0,[[.1*s,0],[.05*s,.12*s],[.13*s,.24*s],[.05*s,.38*s],[.03*s,.42*s],[.018*s,.78*s]],8);
  // crescent, open to the top
  const c=new T.Shape();c.absarc(0,0,.21*s,-Math.PI*1.36,Math.PI*.36,false);c.absarc(0,.075*s,.165*s,Math.PI*.3,-Math.PI*1.3,true);k.add(Y(),new T.ExtrudeGeometry(c,{depth:.05*s,bevelEnabled:false,curveSegments:10}),0,y+.96*s,-.025*s)}
function bulb(k,y,r,h,n=16){k.lathe(C(),0,y,0,[[r*.86,-.02],[r*1.12,.03],[r*1.12,.12*r+.03],[r*.88,.2*r+.03]],n);const y0=y+.18*r;k.lathe(G(),0,y0,0,[[.9,0],[1.04,.1],[1.1,.22],[1.07,.36],[.95,.5],[.75,.64],[.5,.77],[.27,.88],[.12,.95],[.03,1]].map(p=>[p[0]*r,p[1]*h]),n);k.lathe(C(),0,y0+h*.86,0,[[r*.33,0],[r*.2,.07*h],[r*.08,.13*h]],8);return y0+h*.97}
// little corner turret standing on the wall line
function turret(k,x,z,h,r=.42){k.at(x,0,z,0,q=>{q.box(W(),0,0,0,r*2.5,h*.62,r*2.5);for(const a of[0,1,2,3])q.at(0,0,0,a*Math.PI/2,e=>{const s=new T.Shape(cusp(0,0,r*1.3,h*.36,0,5,3));e.add(G(),ext(s,.03),0,h*.18,r*1.25)});q.box(C(),0,h*.62,0,r*2.9,.14,r*2.9).cyl(W(),0,h*.62+.14,0,r*1.05,h*.2,r*.98,8).cyl(G(),0,h*.72,0,r*1.13,.1,r*1.13,8);
  const y=h*.82+.14;q.cyl(C(),0,y,0,r*1.4,.1,r*1.5,8);for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;q.cyl(C(),Math.cos(a)*r,y+.1,Math.sin(a)*r,.07,h*.14,.06,6)}q.cyl(C(),0,y+.1+h*.14,0,r*1.4,.1,r*1.45,8);finial(q,bulb(q,y+.2+h*.14,r*1.05,r*2,12),.62)})}
function minaret(k,x,z){k.at(x,0,z,0,q=>{const O=(m,y,r,h,r2=r)=>q.add(m,new T.CylinderGeometry(r2,r,h,8),0,y+h/2,0,Math.PI/8);
  O(C(),0,1.32,.7);O(G(),.7,1.25,.1);O(W(),.8,1.16,5.6,1.1);O(C(),6.4,1.2,.16,1.38);O(G(),6.56,1.3,.1);O(W(),6.66,.98,3.2,.9);O(C(),9.86,.95,.3,1.42);O(C(),10.16,1.5,.12);
  for(let i=0;i<8;i++)q.at(0,0,0,i*Math.PI/4,e=>{const a=new T.Shape(cusp(0,0,.52,2.2,0,5,3));e.add(G(),ext(a,.03),0,3.4,1.0).add(C(),ring(.52,2.2,.09,.12),0,3.4,1.0);e.box(D(),0,1.35,1.05,.5,1.5,.05);const b=new T.Shape(cusp(0,0,.42,1.7,0,5,3));e.add(D(),ext(b,.05),0,7.4,.83);
    e.box(C(),0,10.98,1.32,1.08,.08,.09);for(let j=-2;j<=2;j++)e.box(C(),j*.21,10.28,1.32,.06,.7,.06)});
  O(W(),10.28,.42,.25);for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;q.cyl(C(),Math.cos(a)*.74,10.28,Math.sin(a)*.74,.085,1.75,.075,6)}O(L(),11.75,.12,.22);O(C(),12.02,.85,.14,1.1);O(G(),12.16,1.02,.07);finial(q,bulb(q,12.23,.84,1.75,18),1);
  for(const a of[0,1.6])q.at(0,0,0,a,e=>e.add(grey(),new T.CylinderGeometry(.2,.06,.34,10),0,11.35,1.0,0,Math.PI/2))})}
function door(k,x,y,z,w,h,open=0){k.at(x,y,z,0,q=>{const H=h*.62,L=w*.48;for(const s of[-1,1])q.at(s*w*.49,0,-.2,open?s*1.25:0,e=>{const X=-s*L/2;e.box(D(),X,0,0,L,H,.06);for(const[a,b]of[[.05,.26],[.35,.26],[.65,.3]])e.box(G(),X,H*a,.035,L*.72,H*b,.03).box(D(),X,H*a+.06,.055,L*.5,H*b-.12,.03);e.box(Y(),-s*L*.9,H*.45,.06,.04,.26,.05);for(const a of[.1,.5,.88])e.box(grey(),0,H*a,.04,.09,.12,.04)});
    q.box(C(),0,H,-.18,w,.11,.14);if(!open){const g=ext(new T.Shape(cusp(0,0,w,h,0,9,3)),.03);q.add(I(),g,0,0,-.3)}else{const g=ext(new T.Shape([v2(-w/2,H),...cusp(0,0,w,h,0,9,3).filter(p=>p.y>H),v2(w/2,H)]),.03);q.add(I(),g,0,0,-.24)}
    for(let i=1;i<8;i++){const a=i*Math.PI/8,l=h*.31;q.add(C(),new T.BoxGeometry(.035,l,.05),Math.cos(a)*l/2,H+.1+Math.sin(a)*l/2,-.17,0,0,a-Math.PI/2)}q.add(C(),new T.TorusGeometry(h*.12,.022,5,12,Math.PI),0,H+.1,-.16);
    q.add(G(),ring(w,h,.14,.07,9));q.box(F(),0,-.02,-.05,w+.3,.07,.5)})}
const win=(k,x,y,z,w,h,ry=0)=>k.window(x,y,z,w,h,{frame:C(),glass:I(),shutter:G(),bars:3,ry});
const sign=(key,w,h,s)=>mat.picture(key,1024,Math.round(1024*h/w),(c,W,H)=>{c.fillStyle='#17573a';c.fillRect(0,0,W,H);c.strokeStyle='#f3f2ea';c.lineWidth=7;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#fbfaf4';c.textAlign='center';c.textBaseline='middle';s.forEach((t,i)=>{let f=H*.62/s.length;c.font='600 '+f+'px Georgia,serif';const m=c.measureText(t).width;if(m>W*.88)c.font='600 '+f*W*.88/m+'px Georgia,serif';c.fillText(t,W/2,H*(i+.5)/s.length*.86+H*.07)})});
const floor=()=>mat.floorTile(0xe6e2d2,0x3b7d5c,0xf2efe4),grey=()=>mat.flat(0x8b8f8c,.5,.5),carpet=()=>mat.picture('mjCarpet',64,128,(c,w,h)=>{c.fillStyle='#1f5f45';c.fillRect(0,0,w,h);c.fillStyle='#c9b476';c.fillRect(0,4,w,5);c.fillStyle='#2f7a58';for(let i=0;i<40;i++)c.fillRect(i*29%w,14+i*47%108,5,3);c.fillStyle='#174a36';c.fillRect(0,118,w,6)},{repeat:1,rough:.95});
export function build(){const k=new Kit(),P=.6,bays=(n,p,w,h)=>Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*p,w,h}));
  // plinth, floor and steps
  k.box(F(),0,0,4.25,45,P,4.1).box(F(),0,0,-1.9,38.4,P,8.6).box(F(),0,0,6.6,18.6,P,2);const fl=new T.PlaneGeometry(44.4,4.9),u=fl.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*55,u.getY(i)*6);k.add(floor(),fl,0,P+.015,4.45,0,-Math.PI/2);
  for(let i=0;i<3;i++){k.box(F(),0,0,7.75+i*.34,7.6+i*.3,P-.15*(i+1),.4+.02*i);for(const s of[-1,1])k.box(F(),s*15.9,0,6.4+i*.34,3,P-.15*(i+1),.4)}
  k.at(0,P,0,0,k=>{
    // west side: two wings and a taller middle
    for(const s of[-1,1])k.at(s*15.9,0,6.2,0,q=>{const b=bays(4,3.05,2.35,3.5);arcade(q,13.2,4.5,b);for(let i=0;i<=4;i++)for(const e of[-.14,.14])shaft(q,(i-2)*3.05+e,.12,3.2,.1);parapet(q,13.2,4.9,0)});
    k.at(0,0,7.5,0,q=>{const b=[{x:-6.75,w:2.2,h:4.1},{x:-3.85,w:2.2,h:4.1},{x:0,w:3.5,h:4.75},{x:3.85,w:2.2,h:4.1},{x:6.75,w:2.2,h:4.1}];arcade(q,17,5.6,b,.5);for(const x of[-8.2,-5.3,-2.25,2.25,5.3,8.2])for(const e of[-.15,.15])shaft(q,x+e,.13,3.6,.11);
      for(const s of[-1,1])q.at(s*5.55,0,0,0,e=>parapet(e,5.9,6,0));
      // raised centre with the name
      q.box(W(),0,5.6,-.25,5.2,1.9,.5);q.add(sign('mjSign',4.4,.95,['MASJID INDIA MUSLIM','IPOH']),new T.PlaneGeometry(4.4,.95),0,6.62,.03);q.at(0,0,0,0,e=>parapet(e,5.2,7.9,0,.65,.4));for(const s of[-1,1])q.at(s*2.6,5.4,-.1,0,e=>turret(e,0,0,3.3,.27))});
    for(const s of[-1,1])k.box(W(),s*8.4,0,6.8,.45,5.6,1.2);
    // ends of the verandah
    for(const s of[-1,1])k.at(s*22.5,0,4.25,s*Math.PI/2,q=>{arcade(q,4.1,4.5,[{x:0,w:2.5,h:3.5}]);for(const x of[-1.65,1.65])shaft(q,x,.12,3.2,.1);parapet(q,4.1,4.9,0);if(s>0)q.add(sign('mjSign2',2.9,.42,['MASJID INDIA MUSLIM IPOH']),new T.PlaneGeometry(2.9,.42),0,4.13,.05)});
    // verandah roof slab and beams
    k.box(N(),0,4.4,4.2,44.6,.14,4).box(N(),0,5.45,5.2,16.6,.14,4.4);for(const x of[-20.4,-17.4,-14.3,-11.2,11.2,14.3,17.4,20.4])k.box(N(),x,4.12,4.2,.24,.28,3.9);
    for(const x of[-18.9,-15.9,-12.8,-6.75,-3.85,0,3.85,6.75,12.8,15.9,18.9]){const y=Math.abs(x)<9?4.9:4;k.cyl(L(),x,y-.44,4.8,.19,.3,.24,10);k.cyl(D(),x,y-.16,4.8,.025,.6,.025,5)}
    // body behind the verandah
    const WX=[11.4,14.4,17.4,20],RX=[2.9,6,10.4,13.6,16.8],pm=a=>a.flatMap(x=>[-x,x]);
    k.box(W(),0,0,-5.1,37.8,5.1,1.6).box(N(),0,4.5,2.24,16.6,1,.32);for(const s of[-1,1])k.box(W(),s*13.6,0,-1.1,10.6,5.1,6.3).box(W(),s*20,0,1.1,2.4,4.5,1.9);k.box(C(),0,5.12,-1.9,38.7,.12,8.6).box(N(),0,5.06,-.9,16.5,.06,6.4);for(const s of[-1,1])k.box(N(),s*8.25,0,-.95,.1,5.06,6).box(C(),s*8.18,1.2,-.95,.05,.08,6);
    k.at(0,0,2.42,0,q=>skin(q,42.5,4.5,[{c:1,x:0,w:2.3,h:3.9},...pm([3.85,6.75]).map(x=>({c:1,x,w:1.6,h:3.3})),...pm(WX).map(x=>({x,y:.9,w:1.15,h:2.3}))],.35,N()));
    k.at(0,0,-6.2,Math.PI,q=>skin(q,38.4,5.1,[{c:1,x:0,w:1.9,h:3.4},...pm(RX).map(x=>({x,y:1,w:1.2,h:2.4}))],.3));for(const s of[-1,1])k.at(s*19.2,0,-2.05,s*Math.PI/2,q=>skin(q,8.3,5.1,[-2.2,.6].map(x=>({x:x*s,y:1,w:1.15,h:2.3})),.3));
    // inside: carpet in rows, piers with lobed arches, lamps
    {const g=new T.PlaneGeometry(16.5,6.3),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*24,u.getY(i)*5);k.add(carpet(),g,0,.04,-1.1,0,-Math.PI/2);k.at(0,0,-3.6,0,q=>arcade(q,16.5,5.05,[-6,-3,0,3,6].map(x=>({x,w:2.3,h:3.9})),.3,1,N()));for(const x of[-5.3,0,5.3]){k.cyl(Y(),x,3.7,-.8,.02,1.4,.02,5).lathe(L(),x,3.3,-.8,[[.05,0],[.32,.12],[.36,.3],[.2,.44]],12);k.add(Y(),new T.TorusGeometry(.4,.03,5,16),x,3.5,-.8,0,Math.PI/2)}}
    for(const s of[-1,1]){k.at(s*13.6,0,-6.2,Math.PI,q=>parapet(q,11.2,5.4,0));k.at(s*19.2,0,-2.05,s*Math.PI/2,q=>parapet(q,8.3,5.4,0))}
    door(k,0,0,2.42,2.3,3.9,1);for(const x of pm([3.85,6.75]))door(k,x,0,2.42,1.6,3.3,Math.abs(x)<5?1:0);for(const x of pm(WX))win(k,x,.9,2.42,1.15,2.3);
    for(const x of pm(RX))win(k,x,1,-6.2,1.2,2.4,Math.PI);k.at(0,0,-6.2,Math.PI,q=>door(q,0,0,0,1.9,3.4));for(const s of[-1,1])for(const x of[-2.2,.6])win(k,s*19.2,1,-2.05-x,1.15,2.3,s*Math.PI/2);
    // hoods, bands, vents, pipes and coolers on the back and the ends
    const hood=(q,x,y,w)=>{q.box(C(),x,y,.22,w,.09,.5).box(C(),x-w*.4,y-.2,.12,.09,.2,.26).box(C(),x+w*.4,y-.2,.12,.09,.2,.26)},vent=(q,x,y)=>{q.box(C(),x,y,.02,.66,.5,.08);for(let i=0;i<4;i++)q.box(D(),x,y+.08+i*.1,.05,.52,.045,.05)};
    k.at(0,0,-6.2,Math.PI,q=>{for(const x of pm(RX)){hood(q,x,3.62,1.7);vent(q,x,4.05)}hood(q,0,3.75,2.8);q.box(G(),0,.45,.02,38.4,.07,.05).box(C(),0,.78,.03,38.4,.07,.08);for(const x of pm([8.3,18.7]))q.downpipe(x,-.5,.09,5.5);for(const x of[-12,4.45,15.2])q.aircon(x,3.05,0);for(let i=0;i<2;i++)q.box(F(),0,-.6+0,.35+i*.35,2.8-.2*i,.42-.2*i,.36);q.cyl(L(),0,4.25,.25,.11,.2,.15,10);
      q.box(grey(),-8.9,1.1,.12,.55,.75,.2).cyl(grey(),-8.9,-.5,.1,.025,1.6,.025,6)});
    for(const s of[-1,1])k.at(s*19.2,0,-2.05,s*Math.PI/2,q=>{for(const x of[-2.2,.6]){hood(q,x*s,3.5,1.65);vent(q,x*s,4)}q.box(G(),0,.45,.02,8.3,.07,.05).box(C(),0,.78,.03,8.3,.07,.08);q.downpipe(-s*3.6,-.5,.09,5.5);q.aircon(-s*.8,3.2,0)});
    // verandah: ceiling fans, notice boards, benches, clock
    for(const x of pm([5.3,14.4,18.4])){const y=Math.abs(x)<9?5.1:4.1;k.cyl(C(),x,y-.55,4.3,.02,.6,.02,5).cyl(C(),x,y-.62,4.3,.13,.13,.13,10);for(let i=0;i<3;i++)k.at(x,y-.56,4.3,i*2.094+x,q=>q.add(C(),new T.BoxGeometry(.62,.015,.13),.42,0,0,0,.14))}
    for(const x of[-9.6,9.6]){k.box(mat.wood(),x,1.15,2.5,1.5,1.05,.09);k.box(D(),x,1.21,2.53,1.38,.93,.05);[[-.45,.2,.3,.42],[0,.35,.36,.5],[.42,.18,.3,.4],[-.42,.68,.34,.2]].forEach(([a,b,w,h],i)=>k.box(C(),x+a,1.21+b,2.57,w,h,.012))}
    for(const x of[-16,16])k.at(x,0,2.75,0,q=>{q.box(mat.wood(),0,.42,.05,1.9,.05,.4);for(const e of[-.85,.85])q.box(mat.wood(),e,0,.05,.06,.42,.36)});
    k.add(C(),new T.CylinderGeometry(.24,.24,.06,20),2.2,3.55,2.47,0,Math.PI/2);k.add(D(),new T.TorusGeometry(.24,.025,6,20),2.2,3.55,2.5);k.box(D(),2.2,3.55,2.51,.02,.17,.01).box(D(),2.26,3.54,2.51,.12,.02,.01);
    // prayer hall rising above, with one pyramid roof
    k.box(W(),0,5.1,-1.4,15.4,2.6,9.2);k.box(G(),0,7.3,-1.4,15.6,.12,9.4).box(C(),0,5.24,-1.4,15.7,.2,9.5);for(const[X,Z,L,a]of[[0,3.2,15.4,0],[0,-6,15.4,Math.PI],[7.7,-1.4,9.2,Math.PI/2],[-7.7,-1.4,9.2,-Math.PI/2]]){k.dentils(C(),X,7.46,Z,L,a,.13);k.mould(D(),X+Math.sin(a)*.8,7.66,Z+Math.cos(a)*.8,L+1.7,[[.02,0],[.13,.02],[.15,.13],[.12,.13]],a)}for(const[ry,n,p,o]of[[0,7,2.05,3.2],[Math.PI,7,2.05,-6],[Math.PI/2,4,2.05,7.7],[-Math.PI/2,4,2.05,-7.7]])for(let i=0;i<n;i++){const t=(i-(n-1)/2)*p,X=Math.abs(ry)==Math.PI/2?o:t,Z=Math.abs(ry)==Math.PI/2?-1.4+t:o;k.at(X,5.75,Z,ry,q=>{q.add(I(),ext(new T.Shape(cusp(0,0,1.1,1.35,0,5,3)),.02)).add(C(),ring(1.1,1.35,.13,.17)).add(G(),ring(1.36,1.5,.05,.08));q.box(C(),0,-.1,.05,1.4,.1,.14).box(C(),0,0,.05,.05,1.3,.05)})}
    const cone=new T.ConeGeometry(Math.SQRT1_2,1,4,1).toNonIndexed();cone.rotateY(Math.PI/4);cone.scale(17.2,3.9,11);cone.computeVertexNormals();k.add(R(),cone,0,7.85+1.95,-1.4);k.box(C(),0,7.66,-1.4,17,.2,10.8);
    for(const[X,Z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const a=new T.Vector3(X*8.6,7.88,-1.4+Z*5.5),b=new T.Vector3(0,11.75,-1.4),d=b.clone().sub(a),l=d.length(),g=new T.CylinderGeometry(.11,.11,l,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));k.add(D(),g,(a.x+b.x)/2,(a.y+b.y)/2+.02,(a.z+b.z)/2)}
    k.at(0,11.6,-1.4,0,q=>finial(q,bulb(q,0,.42,.85,12),.95));
  });
  for(const s of[-1,1]){minaret(k,s*9.3,7.3);turret(k,s*22.4,6.1,7.9,.46);turret(k,s*22.4,2.3,7.3,.36);turret(k,s*19.2,-6,7.6,.4);turret(k,s*15.9,6.1,6.9,.3)}
  // forecourt, low wall with green rails, plain gate
  k.box(F(),4,0,9.4,37,.06,6.4);const run=(x,z,len,ry)=>k.at(x,0,z,ry,q=>{q.box(W(),0,0,0,len,.75,.24).box(C(),0,.75,0,len,.09,.34).box(G(),0,1.55,0,len,.05,.05).box(G(),0,.98,0,len,.04,.04);const n=Math.round(len/.2);for(let i=0;i<n;i++)q.box(G(),-len/2+(i+.5)*len/n,.84,0,.028,.86,.028);const m=Math.round(len/3.1);for(let i=0;i<=m;i++){q.box(W(),-len/2+i*len/m,0,0,.42,1.7,.42).box(C(),-len/2+i*len/m,1.7,0,.54,.1,.54);q.dome(G(),-len/2+i*len/m,1.8,0,.17,.24,1,8)}});
  run(-8.3,12.4,12.2,0);run(12.2,12.4,20,0);run(-14.4,9.6,5.6,Math.PI/2);
  for(const s of[-1,1]){k.box(W(),s*2.1,0,12.4,.62,2.5,.62).box(G(),s*2.1,2.1,12.4,.68,.1,.68).box(C(),s*2.1,2.5,12.4,.82,.13,.82);k.at(s*2.1,2.63,12.4,0,q=>finial(q,bulb(q,0,.27,.5,10),.5));k.at(s*1.78,0,12.3,s*-1.25,q=>{for(let i=0;i<9;i++)q.box(G(),-s*(.1+i*.19),.12,0,.035,1.55+.03*i,.035);for(const y of[.15,.9,1.6])q.box(G(),-s*.86,y,0,1.6,.05,.05)})}
  // square gateway at the street end of the forecourt
  k.at(22.2,0,9.7,0,q=>{for(let a=0;a<4;a++)q.at(0,0,0,a*Math.PI/2,e=>e.at(0,0,1.65,0,f=>{arcade(f,3.3,3.9,[{x:0,w:2.1,h:3.1}],.35);parapet(f,3.3,4.25,0,.66,.3)}));q.box(C(),0,3.75,0,3.2,.14,3.2);for(const X of[-1.65,1.65])for(const Z of[-1.65,1.65])q.at(X,3.7,Z,0,e=>turret(e,0,0,1.9,.2));q.cyl(L(),0,3.3,0,.16,.26,.2,10);q.cyl(W(),0,3.9,0,.95,.8,.9,12);finial(q,bulb(q,4.7,.95,1.5,18),.8)});
  // shoe racks, benches and pots by the steps
  for(const s of[-1,1]){k.at(s*12.6,P,2.75,0,q=>{for(const y of[0,.35,.7])q.box(mat.wood(),0,y,0,2,.05,.36);for(const x of[-1,1])q.box(mat.wood(),x,0,0,.05,.95,.36)});
    for(const x of[5.2,7.6,11.2]){k.lathe(C(),s*x,.05,x>10?7.4:8.6,[[.2,0],[.28,.1],[.34,.42],[.38,.46]],10);k.add(mat.flat(0x35602c,.7),new T.IcosahedronGeometry(.36,1),s*x,.82,x>10?7.4:8.6)}}
  // washing place on the north wall, under a small tiled lean-to
  k.at(-13.95,.06,9.6,Math.PI/2,q=>{q.box(floor(),0,0,.55,5,.04,1.5).box(W(),0,0,0,5,2.6,.2).box(G(),0,.3,.11,4.9,1,.03).box(C(),0,1.3,.12,5,.06,.08).box(F(),0,0,.95,5,.16,.12).box(F(),0,0,.3,5,.35,.35);for(let i=0;i<6;i++){const x=-2.05+i*.82;q.cyl(grey(),x,1,.2,.022,.1,.022,6);q.add(grey(),new T.CylinderGeometry(.02,.02,.2,6),x,1.05,.2,0,Math.PI/2);q.cyl(F(),x,.04,.72,.17,.34,.17,10)}q.cyl(grey(),0,1.62,.16,.02,.02,.02,6);
    for(const x of[-2.35,2.35])q.box(C(),x,0,1.5,.14,2.35,.14);const g=new T.PlaneGeometry(5.6,2.1),h=g.clone();h.index.array.reverse();q.add(R(),g,0,2.57,.72,0,-Math.PI/2+.17).add(C(),h,0,2.54,.72,0,-Math.PI/2+.17).box(C(),0,2.3,1.5,5.3,.12,.12);q.cyl(L(),0,2.2,.9,.12,.1,.12,10)});
  // lamp posts, flood lamps on the walls, drain with gratings, bin, benches
  for(const x of[-6.2,6.2,14.5])k.at(x,.06,11.6,0,q=>{q.lathe(D(),0,0,0,[[.2,0],[.2,.12],[.11,.25],[.13,.5],[.06,.62],[.045,2.9],[.09,2.95],[.05,3.05]],10);q.lathe(L(),0,3.05,0,[[.1,0],[.17,.1],[.19,.4]],8).lathe(D(),0,3.45,0,[[.25,0],[.16,.12],[.05,.2],[.015,.36]],8)});
  for(const s of[-1,1])for(const x of[5.55,11,20.6])k.at(s*x,x<9?.65:.35,x<9?8.75:6.75,0,q=>q.box(grey(),0,0,0,.26,.16,.12).box(L(),0,.03,-.07,.2,.1,.02));
  k.box(mat.flat(0x2a2c2c,.8),12.2,.005,13,20,.03,.42).box(mat.flat(0x2a2c2c,.8),-8.3,.005,13,12.2,.03,.42);for(let i=0;i<40;i++)k.box(F(),i<25?2.6+i*.8:-14+(i-25)*.82,.01,13,.62,.05,.46);
  k.box(F(),0,.02,-6.95,38,.05,.7);for(const s of[-1,1])k.at(s*10.2,.06,11.7,Math.PI,q=>{for(const x of[-.7,.7])q.box(C(),x,0,0,.12,.42,.42);for(const z of[-.15,0,.15])q.box(mat.wood(),0,.42,z,1.8,.05,.12);for(const y of[.62,.8])q.box(mat.wood(),0,y,-.24,1.8,.11,.04)});
  k.lathe(D(),2.9,.06,11.6,[[.2,0],[.24,.7],[.26,.72],[.24,.78],[.06,.86]],12);for(const s of[-1,1]){k.pot(s*4.35,.06,9.1,1.15,0xd9d6c8);k.pot(s*18.6,.06,7.5,1,0xd9d6c8)}
  // sandals left by the steps
  for(let i=0;i<13;i++){const x=(i-6)*.55+Math.sin(i*5)*.16,z=8.95+Math.sin(i*3.1)*.14,c=i%2?mat.wood():mat.flat(0x2a2c2c,.8);for(const e of[-.07,.07])k.box(c,x+e,.06,z,.09,.03,.26,Math.sin(i)*.25)}
  return k.done()}
export function far(){const k=new Kit(),w=W(),g=G();k.box(w,0,0,-1.9,38.4,5.9,8.4).box(w,0,0,4.2,45,6.2,4).box(w,0,0,6.6,17,7.3,1.8).box(w,0,5,7.2,5.2,4,.6).box(w,0,5,-1.4,15.4,3.3,9.2);
  const c=new T.ConeGeometry(Math.SQRT1_2,1,4,1).toNonIndexed();c.rotateY(Math.PI/4);c.scale(17.2,3.9,11);c.computeVertexNormals();k.add(R(),c,0,10.4,-1.4);
  for(const s of[-1,1]){k.box(D(),s*15.9,.6,6.22,12,3.1,.04).box(D(),s*5.3,.6,7.52,5.2,3.6,.04);k.cyl(w,s*9.3,0,7.3,1.15,12.2,.9,6);k.add(g,new T.ConeGeometry(.9,2,6),s*9.3,13.2,7.3);for(const[x,z]of[[22.4,6.1],[19.2,-6]]){k.box(w,s*x,0,z,1.1,7.2,1.1);k.add(g,new T.ConeGeometry(.5,1.1,5),s*x,7.7,z)}}
  k.box(D(),0,.6,7.53,3.4,4.5,.04).box(w,22.2,0,9.7,3.3,4.6,3.3);k.add(g,new T.ConeGeometry(1,1.7,6),22.2,5.5,9.7);k.box(w,-8.3,0,12.4,12.2,.85,.3).box(w,12.2,0,12.4,20,.85,.3);return k.done(false)}
