// SMK Anderson, Ipoh: long two-storey school front facing the field, two rear wings, hall behind the middle (E-shaped outline from the map).
import {Kit,mat,T} from './kit.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const info={id:'anderson',name:'SMK Anderson',cat:'school',x:1759,z:-836.2,ry:-2.0133,hide:14,clear:45,label:29,
  solid:[[0,14.3,86.8,14.8],[36.9,-5.5,12.8,25],[-36.3,-6.1,14,26.2],[.8,1.3,17,11.4],[0,-13,43.3,17.4],[-2.6,35.5,17.6,5.6,.085,.95]],enter:[0,24.7]};
const WALL=0xf3ecd9,F1=.45,F2=4.65,EV=8.6;
const wall=()=>mat.plaster(WALL,.45),trim=()=>mat.plaster(0xf4efe4,.2),tile=()=>mat.tile(0x99492f),green=()=>mat.wood(0x2f5446);
// make a repeated part once, then place copies of it
const stamp=fn=>{const q=new Kit();fn(q);const L=[...q.b].map(([m,l])=>[m,mergeGeometries(l)]);return(k,x,y,z,ry=0)=>L.forEach(([m,g])=>k.add(m,g,x,y,z,ry))};
let S={};const dark=()=>mat.flat(0x2a2c2c,.8);
// hipped roof with ridge caps, rafter ends, boarded eave and gutters
const gut=()=>mat.flat(0xcfc8b8,.7);
function roof(k,x,y,z,w,d,h,over=.9,ry=0){k.at(x,y,z,ry,q=>{q.hip(tile(),0,0,0,w,d,h,over);const a=w/2+over,b=d/2+over,r=a-b,cap=mat.tile(0x7d3a27);
    for(let i=0,n=Math.round(2*r/.62);i<n;i++)q.add(cap,new T.CylinderGeometry(.15,.17,2*r/n+.03,5,1,true),-r+(i+.5)*2*r/n,h-.02,0,0,0,Math.PI/2);
    const l=Math.hypot(b,b,h);for(const s of[1,-1])for(const t of[1,-1]){const m=new T.Object3D();m.position.set(s*(r+b/2),h/2,t*b/2);m.lookAt(s*r,h,0);m.updateMatrix();for(let i=0,n=Math.round(l/.62);i<n;i++){const c=new T.CylinderGeometry(.17,.14,l/n+.03,5,1,true);c.rotateX(Math.PI/2);c.translate(0,0,-l/2+(i+.5)*l/n);c.applyMatrix4(m.matrix);q.add(cap,c)}}
    q.box(trim(),0,-.1,0,2*a-.2,.06,2*b-.2);const nx=Math.round(2*a/1),nz=Math.round(2*b/1);for(const s of[1,-1]){for(let i=0;i<nx;i++)q.box(green(),-a+(i+.5)*2*a/nx,-.24,s*(b-.45),.08,.15,.75);for(let i=1;i<nz-1;i++)q.box(green(),s*(a-.45),-.24,-b+(i+.5)*2*b/nz,.75,.15,.08);
      q.box(trim(),0,-.13,s*(b-.05),2*a,.2,.05).box(trim(),s*(a-.05),-.13,0,.05,.2,2*b).box(gut(),0,-.05,s*(b+.05),2*a+.2,.13,.14).box(gut(),s*(a+.05),-.05,0,.14,.13,2*b)}})}
// downpipe with hopper, bends back under the eave
const pipe=(k,x,z,h)=>{k.downpipe(x,.1,z,h-.9);k.box(gut(),x,h-.85,z,.26,.28,.2);k.add(gut(),new T.CylinderGeometry(.05,.05,1,7),x,h-.35,z+.35,0,.75)};
// open drain beside a wall with grating bars
const drain=(k,len,z)=>{k.box(mat.concrete(),0,-.05,z-.24,len,.13,.1).box(mat.concrete(),0,-.05,z+.24,len,.13,.1).box(dark(),0,-.02,z,len,.05,.4);for(let i=0,n=Math.floor(len/2.6);i<n;i++)for(let j=0;j<4;j++)k.box(gut(),-len/2+(i+.5)*len/n+j*.13,.03,z,.035,.03,.42)};
// plain flat-headed or arched windows in a wall, two storeys; faces +z, wall face at z=0
function rooms(k,len,n,{w=1.5,shut=true,arch=0,h=EV,ser=1}={}){const s=len/n,H=[];for(let i=0;i<n;i++){const x=-len/2+s*(i+.5);H.push({x,y:F1+1,w,h:2.1,arch},{x,y:F2+1,w,h:2.1,arch})}
  k.wall(wall(),0,0,0,len,h,H,.35);const win=S['w'+w+shut]??=stamp(q=>{q.window(0,0,-.05,w,2.1,{frame:trim(),bars:shut?2:3});if(shut)for(const e of[-1,1])q.at(e*w/2,0,.03,e*-.35,v=>{const g=green(),W=w/2;for(const u of[.04,W-.04])v.box(g,e*u,0,0,.08,2.1,.05);for(const y of[0,.98,2])v.box(g,e*W/2,y,0,W-.16,.1,.05);for(let i=0;i<8;i++)v.add(g,new T.BoxGeometry(W-.16,.018,.13),e*W/2,.2+i*.23+(i>3?.05:0),0,0,.75)});q.box(trim(),0,2.2,.12,w+.5,.09,.42);for(const e of[-.42,0,.42])q.box(dark(),e,2.5,.004,.2,.2,.02)});for(const o of H)win(k,o.x,o.y,0);
  k.box(trim(),0,F2-.25,.04,len,.22,.12);k.box(trim(),0,-.6,.04,len,1.02,.14);
  if(ser){k.mould(trim(),0,EV-.5,0,len,[[.05,0],[.1,.12],[.2,.22],[.22,.34]]);drain(k,len,.42);for(let i=1;i<n;i+=2)pipe(k,-len/2+s*i,.12,h);for(let i=0;i<n;i++)if((i*5+n)%4==1){const x=-len/2+s*(i+.5)+w/2+.45;k.aircon(x,F2+.15,.02);k.cyl(trim(),x+.33,F2-1.2,.06,.025,1.3,.025,5);if(i%3)k.aircon(x,F1+.1,.02)}}}
// low cement panel cut through in crosses and squares
const pierced=(k,x,y,z,w,h)=>{const t=trim(),n=Math.round(w/.78),c=w/n,d=Math.hypot(c-.1,h-.24),a=Math.atan2(h-.24,c-.1);k.box(t,x,y,z,w,.12,.16).box(t,x,y+h-.12,z,w,.12,.2);for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*c;if(i)k.box(t,X-c/2,y+.12,z,.1,h-.24,.12);for(const e of[-1,1])k.add(t,new T.BoxGeometry(d,.07,.09),X,y+h/2,z,0,0,e*a);k.add(t,new T.BoxGeometry(.24,.24,.1),X,y+h/2,z,0,0,Math.PI/4)}};
// open verandah on two floors with the classrooms behind it
function verandah(k,len,n,back=2.7,arch=1,ends=0){const s=len/n,G=[],U=[],w=s-.75;for(let i=0;i<n;i++){const x=-len/2+s*(i+.5);G.push({x,y:F1,w,h:arch?3.05:3.45});U.push({x,y:F2,w,h:2.95})}
  const W=wall(),t=trim(),gr=green();k.wall(W,0,0,0,len,F2-.02,G,.4);k.at(0,F2-.02,0,0,q=>q.wall(W,0,0,0,len,EV-F2+.02,U.map(o=>({...o,y:.03})),.4));
  k.box(t,0,-.6,.04,len,1.02,.16);k.mould(t,0,F2-.42,0,len,[[.05,0],[.1,.12],[.2,.2],[.2,.34]]);k.mould(t,0,EV-.62,0,len,[[.06,0],[.14,.16],[.3,.3],[.34,.5]]);if(arch){k.dentils(t,0,EV-.66,.03,len,0,.15);k.box(gut(),0,F1+.02,-back+.02,len,.12,.03)}for(let i=1;i<n;i+=2)if(arch&&i!=3)pipe(k,-len/2+s*i+.42*(i<3?1:-1),.12,EV);
  for(let i=0;i<=n;i++){const x=-len/2+s*i;if((i>0&&i<n)||ends){k.box(t,x,F2,.06,.5,EV-F2-.55,.14);k.box(t,x,F2,.09,.62,.28,.18);k.box(t,x,EV-1,.09,.62,.16,.18);k.box(t,x,F1+2.05,.04,.75,.14,.12)}}
  for(let i=0;i<n;i++){const x=-len/2+s*(i+.5);if(arch){k.box(t,x,F1+3.05,.03,w+.3,.16,.14);pierced(k,x,F2+.03,-.2,w,.95);if(i!=3)pierced(k,x,F1,-.2,w,.8);k.box(mat.glass(),x,F2+1,-.26,w,1.95,.03);for(let j=0;j<=4;j++)k.box(t,x-w/2+j*w/4,F2+1,-.2,j%4?.05:.1,1.95,.08);for(const y of[0,.62,1.27,1.87])k.box(t,x,F2+1+y,-.2,w,.07,.08)}else k.box(W,x,F2,-.2,w,1,.18)
      // classroom wall behind: door and louvred window in turn; some doors stand open
    for(const[f,y]of[F1,F2].entries()){if(f&&arch)continue;const open=arch&&i%4==1,L=mat.glass(0x46564f,.5);if(i%2){for(const e of[-1,1]){k.box(t,x+e*.72,y,-back+.04,.14,2.98,.16);if(open)k.at(x+e*.64,y,-back+.02,e*1.9,q=>{q.box(gr,-e*.31,.02,0,.62,2.28,.05);q.box(t,-e*.31,.3,.03,.42,.7,.02).box(t,-e*.31,1.2,.03,.42,.85,.02)});else{k.box(gr,x+e*.32,y,-back-.08,.62,2.3,.06);k.box(gr,x+e*.32,y+.25,-back-.04,.42,.75,.03).box(L,x+e*.32,y+1.2,-back-.04,.42,.85,.03);k.box(mat.steel(),x+e*.07,y+1.02,-back-.02,.03,.18,.05)}}
        k.box(t,x,y+2.3,-back+.04,1.4,.09,.16);k.box(L,x,y+2.4,-back-.1,1.3,.5,.04);k.box(t,x,y+2.9,-back+.04,1.6,.1,.2);k.box(green(),x+1.05,y+2.1,-back+.03,.5,.2,.04)}
      else{k.box(dark(),x,y+1,-back-.12,2,1.75,.04);for(let j=0;j<9;j++)k.add(L,new T.BoxGeometry(.94,.012,.18),x-.5,y+1.12+j*.19,-back-.02,0,.75).add(L,new T.BoxGeometry(.94,.012,.18),x+.5,y+1.12+j*.19,-back-.02,0,.35+(i%3)*.2);for(const e of[-1.03,0,1.03])k.box(t,x+e,y+.95,-back+.04,.09,1.85,.16);k.box(t,x,y+.9,-back+.08,2.3,.1,.26);k.box(t,x,y+2.76,-back+.05,2.15,.09,.16)}
      if(i%2==0&&f==0&&arch){k.box(mat.wood(),x,y+.42,-back+.42,1.9,.06,.36);for(const e of[-.75,.75])k.box(mat.wood(),x+e,y,-back+.42,.07,.42,.32)}
      k.box(mat.lamp(),x,F1+(f?F2-F1+3.45:3.62),-back/2-.1,1.1,.06,.12)}
    if(i==n-2){const nx=x-s/2-.1;k.box(mat.wood(),nx,F1+1.15,-back+.03,1.2,.9,.05).box(mat.flat(0x24463a,.95),nx,F1+1.2,-back+.06,1.1,.8,.02);for(let j=0;j<7;j++)k.box(t,nx-.4+(j%4)*.26,F1+1.27+(j>3?.38:0)+(j%2)*.03,-back+.075,.18,.26,.01)}
    if(i==2){const nx=x+s/2-.05;k.cyl(mat.flat(0xb32a1f,.4),nx-.42,F1+.9,-back+.12,.075,.42,.075,10);k.box(dark(),nx-.42,F1+1.32,-back+.12,.05,.1,.05)}}
  const D=[];for(let i=1;i<n;i+=2)for(const y of[F1,F2])D.push({x:-len/2+s*(i+.5),y,w:1.3,h:2.9});for(let i=0;i<n;i+=2)for(const y of[F1,F2])D.push({x:-len/2+s*(i+.5),y:y+1,w:2,h:1.75});
  k.wall(W,0,0,-back,len,EV,D,.28);const c=mat.floorTile(0xb08f6c,0x8a4a38,0x54624f);k.box(mat.concrete(),0,-.5,-back/2-.1,len,.93,back);k.box(c,0,.43,-back/2-.1,len,.02,back);k.box(t,0,F2-.3,-back/2-.15,len,.27,back-.1);k.box(c,0,F2-.03,-back/2-.1,len,.03,back);
  if(arch)for(let i=1;i<n;i+=2)if(i%4==1){const x=-len/2+s*(i+.5);for(const y of[F1,F2])k.at(x,y,-back-.3,0,q=>{const wd=mat.wood(),st=mat.steel();q.box(mat.concrete(),0,-.04,-3.5,6.4,.04,7).box(t,0,3.5,-3.5,6.4,.05,7);for(const e of[-3.2,3.2])q.box(W,e,0,-3.5,.15,3.6,7);q.box(W,0,0,-7,6.4,3.6,.15).box(mat.wood(),0,.95,-6.9,4,1.35,.06).box(mat.flat(0x24463a,.95),0,1,-6.86,3.85,1.25,.03).box(mat.lamp(),0,3.4,-3.2,1.2,.06,.14);
      for(let r=0;r<4;r++)for(let u=-2;u<3;u++){const X=u*1.15,Z=-1.5-r*1.2;q.box(wd,X,.7,Z,.62,.04,.45);q.box(wd,X,.42,Z+.5,.4,.04,.38).box(wd,X,.6,Z+.68,.4,.3,.03);for(const e of[-.27,.27])q.box(st,X+e,0,Z,.03,.7,.4)}})}}
const pic=()=>mat.picture('anderson',1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#2b3a33';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#34383a';g.font='bold 92px Georgia,serif';g.fillText('ANDERSON  SCHOOL',512,52,990);g.font='bold 84px Georgia,serif';g.fillText('1909',512,144);
    g.fillStyle='#1f4437';g.fillRect(0,200,1024,120);g.fillStyle='#f3ead2';g.font='bold 74px Georgia,serif';g.fillText('SMK ANDERSON, IPOH',512,262,960);
    for(let i=0;i<14;i++){g.fillStyle=i%2?'#ffffff':'#c8202c';g.fillRect(0,340+i*12,336,12)}g.fillStyle='#1b2f6e';g.fillRect(0,340,176,96);g.fillStyle='#f6c81e';g.beginPath();g.arc(72,388,34,0,7);g.fill();g.fillStyle='#1b2f6e';g.beginPath();g.arc(84,388,29,0,7);g.fill();g.fillStyle='#f6c81e';g.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=i%2?12:26;g.lineTo(112+Math.sin(a)*r,388-Math.cos(a)*r)}g.fill();
    g.fillStyle='#f2eddc';g.beginPath();g.arc(768,424,78,0,7);g.fill();g.strokeStyle=g.fillStyle='#16171a';g.lineWidth=5;g.beginPath();g.arc(768,424,75,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(768,424,46,0,7);g.stroke();g.font='bold 24px Georgia,serif';'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((q,i)=>{g.save();g.translate(768,424);g.rotate(i*Math.PI/6);g.fillText(q,0,-60,26);g.restore()});for(const[a,l,w]of[[(7+25/60)*Math.PI/6,34,8],[25*Math.PI/30,56,5]]){g.save();g.translate(768,424);g.rotate(a);g.fillRect(-w/2,-l,w,l+10);g.restore()}
    g.fillStyle='#2f6fb5';g.fillRect(860,340,160,84);g.fillStyle='#f4f6f8';g.fillRect(860,424,160,84);
    ['#ffffff','#f4c316','#17171a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(344,340+i*56,336,56)})},{alpha:1});
// part of the picture as a flat sheet; wave bends it like a flag
function sheet(k,x,y,z,w,h,[u0,v0,u1,v1],wave=0,ry=0){const g=new T.PlaneGeometry(w,h,wave?12:1,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const a=u.getX(i);if(wave){p.setZ(i,Math.sin(a*7)*.13*a);p.setY(i,p.getY(i)-a*a*.35)}u.setXY(i,(u0+(u1-u0)*a)/1024,1-(v1+(v0-v1)*u.getY(i))/512)}g.computeVertexNormals();k.add(pic(),g,x,y,z,ry)}
// round wall lamp on a bracket
const bulkhead=(k,x,y,z)=>{k.box(dark(),x,y+.3,z,.08,.06,.5).box(dark(),x,y+.12,z-.18,.14,.34,.05);k.add(mat.lamp(),new T.SphereGeometry(.16,10,6),x,y+.12,z+.2);k.cyl(dark(),x,y+.26,z+.2,.09,.05,.05,10)};
// rough clipped shrub: a ball with uneven leafy facets
function bush(k,x,y,z,r,q){const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),m=mat.flat(0x3a5629,.95);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).divideScalar(r);const f=.8+.16*Math.abs(Math.sin(v.x*9.1+q)*Math.cos(v.y*8.3-q)+Math.sin(v.z*10.7+v.x*4));p.setXYZ(i,v.x*r*f*1.15,v.y*r*f,v.z*r*f*.95);n.setXYZ(i,v.x,v.y,v.z)}k.add(m,g,x,y,z,q);
  const a=[],b=[],u=new T.Vector3(),w=new T.Vector3(),c=new T.Vector3();for(let i=0;i<84;i++){const h=1-1.7*(i+.5)/84,t=i*2.4+q,e=Math.sqrt(1-h*h);v.set(Math.cos(t)*e,h,Math.sin(t)*e);u.set(-v.z,0,v.x).normalize().applyAxisAngle(v,i*1.9);w.crossVectors(v,u);const s=r*(.13+.05*Math.sin(i*3.1));c.copy(v).multiplyScalar(r*(.93+.1*Math.sin(i*5.7)));c.x*=1.12;for(const[d,o,l]of[[-.6,0,0],[.6,0,0],[0,1.5,.9]]){a.push(c.x+u.x*d*s+w.x*o*s+v.x*l*s,c.y+u.y*d*s+w.y*o*s+v.y*l*s,c.z+u.z*d*s+w.z*o*s+v.z*l*s);b.push(v.x+w.x*.3,v.y+.35,v.z+w.z*.3)}}
  const L=new T.BufferGeometry();L.setAttribute('position',new T.Float32BufferAttribute(a,3));L.setAttribute('normal',new T.Float32BufferAttribute(b,3));k.add(mat.flat(0x48682f,.9),L,x,y,z)}
const at=(x,z)=>{const c=Math.cos(info.ry),s=Math.sin(info.ry);return[info.x+x*c+z*s,info.z-x*s+z*c]};
export function build(H){S={};const k=new Kit(),W=wall(),t=trim(),gr=green(),pave=mat.concrete(0xaaa294),steel=mat.steel();
  // two verandah runs between the centre and the end blocks
  const front=stamp(q=>verandah(q,23.8,7)),wing=stamp(q=>verandah(q,25,7,2.4,0,1));k.box(W,-30.2,0,-18.7,.4,EV,1.2);
  for(const s of[-1,1]){front(k,s*18.4,0,21.1);
    // end blocks
    k.at(s*36.85,0,21.75,0,q=>{rooms(q,13,3,{w:1.7,ser:0});q.dentils(t,0,EV-.66,.03,12.4,0,.15);pipe(q,2.17,.1,EV);for(const e of[-6.2,6.2]){q.box(t,e,F1,.06,.75,EV-F1,.16);for(let i=0;i<10;i++)q.box(t,e,F1+.12+i*.79,.12,.62,.6,.12)}q.mould(t,0,EV-.62,0,13.1,[[.06,0],[.14,.16],[.3,.3],[.34,.5]]);
      for(const x of[-13/3,0,13/3]){q.box(t,x,F2+3.25,.1,2.3,.14,.34);q.box(t,x,F1+3.25,.1,2.3,.14,.34);q.box(W,x,F2+.25,.03,1.7,.5,.1)}});
    k.box(W,s*30.5,0,20,.35,EV,3.4);
    // sides of the front block and the rear wings
    k.at(s*43.35,0,s>0?1.75:1.2,s*Math.PI/2,q=>rooms(q,s>0?39.9:41,12));
    k.at(s*36.6,0,s>0?-18.1:-19.3,Math.PI,q=>rooms(q,s>0?12.8:13.6,3));
    wing(k,s*30,0,-5.6,-s*Math.PI/2);
    roof(k,s*36.85,EV,s>0?1.8:1.2,s>0?39.9:41.1,13.1,3.75,.9,Math.PI/2)}
  // courtyard side of the front block
  k.at(19.8,0,7,Math.PI,q=>rooms(q,21,6,{shut:false}));k.at(-18.8,0,7,Math.PI,q=>rooms(q,22,6,{shut:false}));
  roof(k,0,EV,14.05,86.6,14.1,4.1);
  // link to the hall
  for(const s of[-1,1])k.at(s*8.4+.8,0,1.4,s*Math.PI/2,q=>rooms(q,11.4,3,{shut:false}));k.gable(tile(),.8,EV,1,18.4,4,16);k.box(t,.8,EV-.16,1.3,18.2,.15,11);
  // the centre, after an old photo (db.ipohworld.org 645): a low square-headed porch and a plain square tower, its eaves 2.6 times as high as those of the wings,
  // three slim windows on every floor, a round clock on each side and a wide hipped roof. Colours are a guess. The hands stand at 7.25, five minutes to the bell.
  // Colours, dial, corner strips and the glazed room over the porch after a press photo of 2025
  const c=[-4.1,0,4.1],TZ=17,TW=8.4,TE=22.6,PZ=23.9,PT=F2+3.2;k.at(0,0,PZ,0,q=>{q.wall(W,0,0,0,13,F2+1.25,c.map(x=>({x,y:F1,w:x?2.7:3.3,h:3.2})),.6);
    for(const x of[-6.05,-2.2,2.2,6.05]){q.box(W,x,0,.08,.85,F1+3.2,.3);q.box(t,x,0,.1,.98,.6,.36);q.box(t,x,F1+3,.1,.98,.2,.36)}q.box(t,0,F2-.62,.04,12.2,.1,.14).box(t,0,F2-.1,.03,12.2,.08,.1);sheet(q,0,F2+.42,.03,6.6,1.18,[0,4,1024,186]);
    const band=(u,len,n)=>{const w=len/n;u.box(t,0,F2+1.2,0,len,.1,.3);for(let i=0;i<=n;i++)u.box(W,-len/2+i*w,F2+1.25,-.15,.42,PT-F2-1.25,.36);for(let i=0;i<n;i++){const x=-len/2+(i+.5)*w,g=w-.42,m=Math.round(g/.68);u.box(mat.glass(),x,F2+1.3,-.2,g,1.85,.03);for(let j=0;j<=m;j++)u.box(t,x-g/2+j*g/m,F2+1.3,-.15,.06,1.85,.07);for(const y of[0,.9,1.78])u.box(t,x,F2+1.3+y,-.15,g,.07,.07)}};
    band(q,12.6,3);for(const s of[-1,1])q.at(s*6.45,0,-1.7,s*Math.PI/2,u=>{band(u,3.2,1);u.wall(W,0,0,0,3.4,F2+1.25,[{x:0,y:F1,w:1.9,h:3.2}],.4);u.aircon(.6,F2+.35,.02)});
    q.box(t,0,PT-.05,-2.4,14.6,.08,6.4).box(gut(),0,PT+.03,-2.4,14.8,.12,6.6);
    for(const s of[-1,1])q.at(s*6.1,PT-.55,.25,s*.5,u=>u.box(dark(),0,0,-.1,.06,.06,.4).add(gut(),new T.CylinderGeometry(.27,.07,.42,14,1),0,.03,.22,0,Math.PI/2).add(dark(),new T.CircleGeometry(.24,14),0,.03,.432));
    q.box(pave,0,-.3,.22,12.6,.3+F1-.2,.5)});
  for(let f=0;f<4;f++)k.at(Math.sin(f*Math.PI/2)*TW/2,0,TZ+Math.cos(f*Math.PI/2)*TW/2,f*Math.PI/2,q=>{const y0=f?EV-.3:F2,H=[];for(const y of f?[14.1]:[10.1,14.1])for(const x of[-1.75,0,1.75])H.push({x,y:y-y0,w:x?.55:1.15,h:2.1});q.at(0,y0,0,0,v=>v.wall(W,0,0,0,TW,TE-y0,H,.35));
    for(const h of H){q.box(mat.glass(),h.x,h.y+y0,-.22,h.w,2,.04);q.box(t,h.x,h.y+y0+.95,-.16,h.w,.07,.05);if(!h.x)q.box(t,0,h.y+y0,-.16,.06,2,.05)}for(const h of H)q.box(t,h.x,h.y+y0-.12,.05,h.w+.24,.12,.2);
    // flat strips at the corners, three bands near their top
    for(const e of[-1,1]){q.box(W,e*(TW/2-.75),y0,.02,1.66,18.9-y0,.3);for(const y of[17.7,18.05,18.4])q.box(t,e*(TW/2-.75),y,.04,1.76,.2,.36)}
    q.at(0,19.75,0,0,v=>{for(const e of[-1,1])v.box(t,e*1.35,-1.42,.04,.2,2.84,.2).box(t,0,e*1.35-.1,.04,2.9,.2,.2);v.box(W,0,-1.3,.0,2.6,2.6,.08);sheet(v,0,0,.055,2.1,2.1,[690,346,846,502])});
    q.mould(t,0,TE-.75,0,TW+.1,[[.05,0],[.14,.16],[.3,.34],[.36,.55]])});
  k.hip(tile(),0,TE,TZ,TW,TW,3.5,1.9);k.box(t,0,TE-.1,TZ,TW+3.7,.06,TW+3.7);for(const s of[-1,1]){k.box(gut(),0,TE-.06,TZ+s*(TW/2+1.95),TW+4,.14,.14);k.box(gut(),s*(TW/2+1.95),TE-.06,TZ,.14,.14,TW+4)}for(let i=0;i<9;i++)for(const s of[-1,1])k.box(gut(),-5.6+i*1.4,TE-.115,TZ+s*(TW/2+.95),.03,.02,1.8).box(gut(),s*(TW/2+.95),TE-.115,TZ-5.6+i*1.4,1.8,.02,.03);k.cyl(dark(),0,TE+3.4,TZ,.03,1.6,.015,6);
  for(const s of[-1,1])k.box(W,s*6.35,0,20.2,.35,EV,3.2);
  k.box(W,0,0,18.2,13,EV,.3);k.box(mat.concrete(),0,-.5,20.9,12.6,.93,5.6);k.box(mat.floorTile(0xb08f6c,0x8a4a38,0x54624f),0,.43,20.9,12.6,.02,5.6);k.box(t,0,F2-.3,20.9,12.6,.28,5.4);for(const x of c){k.box(gr,x,F1,18.4,2.1,2.8,.1);k.box(mat.glass(),x,F1+2.85,18.4,2.1,.6,.08);for(const e of[-1.12,0,1.12])k.box(t,x+e,F1,18.45,.12,3.5,.14);for(const e of[-.52,.52])k.box(mat.glass(),x+e,F1+1.2,18.47,.66,1.35,.02)}
  for(const x of[-2,2])bulkhead(k,x,3.1,24.15);for(const x of[-4,0,4]){k.cyl(dark(),x,3.75,20.2,.015,.5,.015,5);k.add(mat.lamp(),new T.SphereGeometry(.2,12,8),x,3.65,20.2)}for(const s of[-1,1])for(const i of[0,2,4,6])k.box(mat.lamp(),s*18.4-10.2+i*3.4,F2-.4,19.8,.9,.08,.16);
  // hall: tall arched windows between piers
  const hall=(len,n,skip)=>q=>{const s=len/n,H=[];for(let i=0;i<n;i++){const x=-len/2+s*(i+.5);if(!skip||Math.abs(x)>9)H.push({x,y:1.7,w:1.9,h:4.6,arch:1})}q.wall(W,0,0,0,len,7.8,H,.4);for(const o of H){q.box(mat.glass(),o.x,o.y,-.3,1.9,4.6,.05);for(const e of[-.32,.32])q.box(t,o.x+e,o.y,-.24,.06,4.6,.06);for(const e of[1.2,2.4,3.6])q.box(t,o.x,o.y+e,-.24,1.9,.06,.06);q.box(t,o.x,o.y-.14,.08,2.3,.14,.36);q.box(t,o.x,o.y+4.5,.05,.34,.5,.18);q.add(t,new T.TorusGeometry(1.04,.07,5,14,Math.PI),o.x,o.y+3.65,.02);for(const e of[-.55,0,.55])q.box(dark(),o.x+e,.8,.004,.32,.22,.02)}q.box(t,0,5.05,.03,len,.14,.1);
    for(let i=0;i<=n;i++){const x=-len/2+s*i;if(!skip||Math.abs(x)>9)q.box(W,Math.max(-len/2+.35,Math.min(len/2-.35,x)),0,.12,.7,7.2,.3)}q.box(t,0,-.6,.04,len,1.02,.16);q.mould(t,0,7.2,0,len,[[.06,0],[.14,.16],[.3,.3],[.34,.5]])};
  k.at(0,0,-21.6,Math.PI,hall(43.2,11));k.at(0,0,-4.4,0,hall(43.2,11,1));for(const s of[-1,1]){k.at(s*21.6,0,-13,s*Math.PI/2,hall(17.2,4));k.box(gr,s*21.72,F1,-13,.12,2.8,1.8)}
  roof(k,0,7.8,-13,43.3,17.2,4.7);
  // forecourt: paving, shrubs, flagpoles, low name wall
  k.box(pave,0,-.3,23.3,86.8,.36,2.4);for(const s of[-1,1]){k.box(t,s*18.4,-.1,22.05,22.6,.4,.95);for(let i=0;i<22;i++)bush(k,s*18.4-10.8+i*1.03,.46,22.05,.5+.1*Math.sin(i*5.3+s),i*1.7+s);for(const x of[7,30.1])bulkhead(k,s*x,3.1,x<10?21.55:21.8)}
  k.box(t,-20,-.1,24.1,7.4,1.75,.35);k.box(t,-20,1.6,24.1,7.7,.12,.5);sheet(k,-20,.95,24.29,6.8,.84,[0,202,1024,318]);
  // tiled stage at the edge of the field: chequered steps, steel posts, three flags (state, country, school: plain colours)
  const y0=H?H(...at(-2.6,35.5))-H(info.x,info.z):0;k.at(-2.6,y0,34.9,.085,q=>{const rd=mat.flat(0x9c4b36,.6),cr=mat.flat(0xe2d6a8,.6),gy=mat.flat(0x84827a,.6);q.box(rd,0,0,0,17.4,.93,4.2).box(mat.floorTile(0x9a5a48,0x8a4c3c,0xa06a55),0,.93,0,17.5,.03,4.3);for(let i=0;i<24;i++)q.box(mat.flat(0xb0604a,.6),-8.4+(i%12)*.62,.06+(i/12|0)*.46,2.105,.5,.38,.02);
    for(let j=0;j<4;j++)for(let i=0;i<20;i++)q.box((i+j)%2?cr:gy,-.3+i*.42,0,2.28+j*.36,.42,.93-j*.23,.36);
    for(const[x,i]of[[-7.8,0],[-5.6,1],[-3.4,2]]){q.cyl(steel,x,.93,1.6,.05,9.4,.035,8);q.add(steel,new T.SphereGeometry(.08,8,6),x,10.4,1.6);sheet(q,x+1.02,9.75,1.6,1.95,1,[[346,342,678,506],[2,342,334,506],[862,342,1018,506]][i],1)}
    for(const x of[1.6,4.7,7.8])for(const z of[-1.9,1.8])q.cyl(steel,x,.93,z,.045,1,.045,8);for(const z of[-1.9])q.box(steel,4.7,1.88,z,6.2,.05,.05).box(steel,4.7,1.4,z,6.2,.04,.04)});
  k.at(0,.045,0,0,q=>drain(q,86,22.9));
  const gs=mat.flat(0x5d7038,.95),pc=mat.concrete();for(const s of[-1,1]){const cx=s>0?19.6:-18.6,cw=s>0?17.5:18.5;k.box(gs,cx,-.1,1.3,cw,.18,7);k.box(pc,cx,-.1,5.4,cw+2,.16,1.3).box(pc,cx,-.1,-2.9,cw+2,.16,1.3);for(let i=0;i<9;i++)bush(k,cx-7+i*1.75,.38,4.4,.45+.1*Math.sin(i*4),i);
    k.at(cx,0,1.2,s*.02,q=>{q.box(pc,0,.4,0,2.2,.09,.5).box(pc,-.8,0,0,.2,.4,.4).box(pc,.8,0,0,.2,.4,.4)});
    k.pot(s*7.4,.03,22.75,1.5,0x9a5a3c);for(const x of[31.2,42.5])k.pot(s*x,.03,22.6,1.3,0x9a5a3c);
    k.cyl(gr,s*28.6,.03,23.6,.24,.75,.28,12).cyl(dark(),s*28.6,.78,23.6,.3,.06,.24,12);
    // hall ends: double doors under a small hood, steps, lamp
    k.at(s*21.6,0,-13,s*Math.PI/2,q=>{q.box(pc,0,-.3,.75,3,.6,1.1).box(pc,0,-.3,1.45,3.4,.45,.5);q.box(t,0,F1+3.05,.7,3,.14,1.3);for(const e of[-1.3,1.3])q.box(t,e,F1+2.6,.5,.12,.5,.8);for(const e of[-1.05,1.05])q.box(t,e,F1,.2,.18,3,.25);for(const e of[-.46,.46]){q.box(t,e,F1+.3,.2,.6,.8,.03).box(mat.glass(),e,F1+1.35,.2,.6,1.05,.03)}q.box(mat.lamp(),0,F1+2.92,.7,.4,.1,.4);q.box(t,0,5.6,.1,3,.08,.3)})}
  for(const x of[-17,-9.6,2,13.4])k.aircon(x,.9,-21.65,Math.PI);k.at(0,0,-21.6,Math.PI,q=>{drain(q,43,.5);for(const x of[-17.7,-5.9,5.9,17.7])bulkhead(q,x,4.1,.5);for(const x of[-15.7,-3.9,7.9,19.6])pipe(q,x+.5,.12,7.8)});
  k.box(mat.flat(0xd8d6cc,.6),20.4,1.1,-21.85,.7,1,.25);k.cyl(gut(),20.4,2.1,-21.85,.035,5,.035,6);
  return k.done()}
export function far(){const k=new Kit(),W=wall(),r=tile(),d=mat.flat(0x5b5a50,.9),p=(x,y,z,w,h,ry=0)=>k.add(d,new T.PlaneGeometry(w,h),x,y+h/2,z,ry);k.box(W,0,0,14.1,86.7,EV,13.8).hip(r,0,EV,14.05,86.6,14.1,4.1,.9);
  for(const s of[-1,1]){k.box(W,s*36.85,0,1.4,13,EV,40.7).hip(r,s*36.85,EV,1.5,40.4,13.1,3.75,.9,Math.PI/2);for(const y of[F1,F2]){for(let i=0;i<7;i++)p(s*18.4-10.2+i*3.4,y,21.05,2.6,y>1?2.9:3.4);p(s*36.85,y+1,21.8,10,2);p(s*43.4,y+1,1.4,38,2,s*Math.PI/2)}p(s*21.65,1.7,-13,13,4.4,s*Math.PI/2)}
  k.box(W,.8,0,1.4,17,EV,11.4).gable(r,.8,EV,1,18.4,4,16).box(W,0,0,-13,43.2,7.8,17.2).hip(r,0,7.8,-13,43.3,17.2,4.7,.9);for(let i=0;i<11;i++)p(-19.6+i*3.93,1.7,-21.65,1.9,4.6,Math.PI);
  k.box(W,0,0,21,13,5.7,1.9).box(W,0,0,17,8.4,22.6,8.4).hip(r,0,22.6,17,8.4,8.4,3.5,1.9).box(W,0,F2-.4,22.4,12.9,3.5,3).box(trim(),0,7.8,21.6,14.7,.16,6.5);for(const s of[-1,1])k.box(W,s*6.05,0,23.4,.9,F2,.9).box(W,s*2.2,0,23.6,.9,F2,.6);p(0,F2+1.3,23.95,12,1.8);p(0,F1,21.98,12,3.3);for(const y of[10.1,14.1])for(const x of[-1.75,0,1.75])p(x,y,21.25,x?.55:1.15,2.1);for(let i=0;i<4;i++){const a=i*Math.PI/2,f=(m,g,o)=>k.add(m,g,Math.sin(a)*o,19.75,17+Math.cos(a)*o,a);f(d,new T.CircleGeometry(1.05,16),4.24);f(trim(),new T.CircleGeometry(.92,16),4.28)}return k.done(false)}
