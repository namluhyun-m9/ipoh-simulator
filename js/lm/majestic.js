// The Majestic Ipoh: two linked condominium towers on a shop and car park podium. Local +z faces Jalan Dato Tahwil Azhar (map east), local +x is map north.
import {Kit,mat,night,T} from './kit.js';
import {texture,uv,color,mix,float} from 'three/tsl';
export const info={id:'majestic',name:'The Majestic Ipoh',cat:'hotel',x:1092.8,z:635.2,ry:Math.PI/2,hide:14,clear:50,label:80,
  solid:[[-14,26.7,66.6,35],[13.3,-27.6,22.4,39],[29.5,-32,10,29],[39,-39,10,16],[45.5,-44,6,6]],enter:[-12.75,50.4]};
const {PI,cos,sin,atan2,hypot,round,max}=Math,FH=3.25,N=14,PY=20.6,RY=PY+.8+N*FH; // RY = roof deck level
// outlines run left to right as seen from the street, so every edge faces outwards
const POD=[[-47.2,47.2],[22.3,47.2],[22.5,-.3],[47.7,-35.2],[48.3,-47.1],[1.9,-47.1],[2.5,-8.1],[-13.9,9.1],[-48.3,9.3]];
const TA=[[-44.5,43.6],[19,43.6],[19,18.6],[-44.5,18.6]],TB=[[4.5,-15],[30.5,-15],[45.2,-35.2],[45.2,-44.6],[4.5,-44.6]];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const own={},one=(k,f)=>own[k]??=f();
// window glass: uv.x says how brightly the room is lit at night, uv.y how much is pale curtain
const windowGlass=()=>one('win',()=>{const m=new T.MeshStandardNodeMaterial({metalness:.3}),v=uv();m.colorNode=mix(color(0x22363f),color(0xb9b2a0),v.y);m.roughnessNode=mix(float(.07),float(.5),v.y);m.emissiveNode=mix(color(0xffb060),color(0xffe3bd),v.y).mul(v.x).mul(night).mul(.8);return m});
// surfaces inside lit rooms: they glow softly at night in place of real lamps
const room=(hex,g=.5)=>one('room'+hex,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.6});m.colorNode=color(hex);m.emissiveNode=color(hex).mul(color(0xffdcae)).mul(night.mul(g).add(.06));return m});
const clear=()=>one('clear',()=>new T.MeshStandardMaterial({color:0x4c6266,roughness:.04,metalness:.3,transparent:true,opacity:.17,depthWrite:false}));
const lit=(key,w,h,draw,g=.4)=>one(key,()=>{const mk=n=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t},day=mk(0),m=new T.MeshStandardNodeMaterial({roughness:.6});m.colorNode=texture(day).rgb;m.emissiveNode=texture(g<0?mk(1):day).rgb.mul(night).mul(g<0?.8:g);return m});
const C=()=>({cream:mat.plaster(0xf0e7d3,.22),tan:mat.plaster(0xc49a6c,.22),brown:mat.plaster(0x74452f,.2),white:mat.plaster(0xfaf7ef,.15),win:windowGlass(),clear:clear(),dark:mat.flat(0x24262a,.95),rail:mat.flat(0x4a4f52,.45,.5),pave:mat.stone(0xa89f90),walk:mat.floorTile(0xb4a790,0x9c8872,0x7f6b5a),water:mat.flat(0x2f9fb8,.05,.05),green:mat.flat(0x35602c,.7),lamp:mat.lamp(0xffe2b0),room:room(0xe9e2d2),wood:room(0x7b5134),steel:mat.flat(0xb9bcb8,.45,.35),unit:mat.flat(0xdcdad0,.7),red:mat.flat(0xb23a2a,.6),yellow:mat.flat(0xe0ae2c,.6),marble:room(0xd8cdb8,.35)});
const WORDS=['KOPITIAM 茶餐室','FARMASI 藥房','DOBI 洗衣店','ROTI & KEK 麵包','MINI MARKET 迷你市場','SALON RAMBUT','NASI AYAM 雞飯','KEDAI CERMIN MATA','ALAT TULIS & BUKU','KLINIK','KLINIK GIGI 牙科','PUSAT TUISYEN 補習','PEJABAT PEGUAM','KELAS MUZIK','STUDIO YOGA','UNTUK DISEWA'],BG=['#8c2f22','#1f6a3a','#28508c','#8d4d1b','#b32c2c','#5d3565','#a5631c','#2d4a63','#1d5c63','#23626e','#2a6f86','#1f3d74','#3b2f28','#6d2536','#54663a','#d9b52c'];
const uvR=(x,y,w,h)=>{const a=x/1024+.002,b=(x+w)/1024-.002,c=1-(y+h)/2048+.001,d=1-y/2048-.001;return[[a,c],[b,c],[b,d],[a,d]]};
const uvRow=i=>i<0?uvR(0,0,1024,170):uvR(0,170+i*70,1024,70),SHELF=i=>uvR((i%2)*512,1300+(i>>1)*374,512,374);
// one picture sheet: name board, plain trade boards, and what stands on the shop walls
const sign=()=>lit('sheet',1024,2048,(c,w)=>{seed=11;c.textAlign='center';c.textBaseline='middle';const row=(y,h,bg,fg,t,f)=>{c.fillStyle=bg;c.fillRect(0,y,w,h);c.fillStyle=fg;c.font=f;c.fillText(t,w/2,y+h*.54,w*.92)};
  row(0,170,'#4f2b1d','#f0cf86','T H E   M A J E S T I C','bold 92px Georgia,serif');c.strokeStyle='#c79a4c';c.lineWidth=5;c.strokeRect(12,12,w-24,146);
  WORDS.forEach((t,i)=>{row(170+i*70,70,BG[i],i==15?'#222':'#fff',t,'bold 46px Arial,"Noto Sans CJK SC",sans-serif');c.fillStyle='rgba(0,0,0,.12)';for(let j=0;j<30;j++)c.fillRect(rnd()*w,170+i*70,2,10+rnd()*55)});
  const cell=(i,bg,f)=>{c.save();c.translate((i%2)*512,1300+(i>>1)*374);c.beginPath();c.rect(0,0,512,374);c.clip();c.fillStyle=bg;c.fillRect(0,0,512,374);f();c.restore()},goods=(H,S,round)=>{for(let y=0;y<5;y++){for(let x=6;x<500;){const a=10+rnd()*(round?12:26),h=30+rnd()*28;c.fillStyle=`hsl(${H+rnd()*S},${40+rnd()*40}%,${35+rnd()*40}%)`;c.fillRect(x,y*74+68-h,a-2,h);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(x+2,y*74+68-h*.6,a-6,h*.2);if(round)c.fillRect(x+a*.3,y*74+62-h,a*.3,7);x+=a}c.fillStyle='#6b5a48';c.fillRect(0,y*74+68,512,6)}};
  cell(0,'#cfc6b4',()=>goods(0,360));cell(1,'#e6ecea',()=>goods(120,120,1));
  cell(2,'#e8dcc0',()=>{for(let i=0;i<8;i++){const x=12+(i%4)*125,y=14+(i>>2)*180;c.fillStyle='#7a2a1c';c.fillRect(x,y,114,166);c.fillStyle='#f3ead2';c.beginPath();c.ellipse(x+57,y+62,44,34,0,0,7);c.fill();c.fillStyle=['#c98a35','#a5452a','#6a4a2a','#d8b45a'][i%4];c.beginPath();c.ellipse(x+57,y+62,30,22,0,0,7);c.fill();c.fillStyle='#ffe9a8';for(let j=0;j<3;j++)c.fillRect(x+12,y+112+j*16,60+rnd()*30,6)}});
  cell(3,'#dfe4e4',()=>{for(let i=0;i<4;i++){const x=14+i*125;c.fillStyle='#f7f7f5';c.fillRect(x,190,112,170);c.strokeStyle='#8a9296';c.lineWidth=4;c.strokeRect(x,190,112,170);c.fillStyle='#3a474d';c.beginPath();c.arc(x+56,284,38,0,7);c.fill();c.fillStyle='#8fa9b3';c.beginPath();c.arc(x+56,284,26,0,7);c.fill();c.fillStyle=['#d46a4a','#4a86b8','#e0b84a','#6aa06a'][i];c.fillRect(x,18,112,130);c.fillStyle='#fff';for(let j=0;j<5;j++)c.fillRect(x+12,34+j*20,50+rnd()*38,7)}})});
const edges=p=>p.map((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1];return{x:a[0],z:a[1],len:hypot(dx,dz),ry:atan2(-dz,dx)}});
const grow=(p,o)=>p.map((v,i)=>{const n=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},k=p.length,A=n(p[(i+k-1)%k],v),B=n(v,p[(i+1)%k]),s=o/(1+A[0]*B[0]+A[1]*B[1]);return[v[0]+(A[0]+B[0])*s,v[1]+(A[1]+B[1])*s]});
const slab=(k,m,p,y,h,o=0)=>{const g=new T.ExtrudeGeometry(new T.Shape((o?grow(p,o):p).map(v=>new T.Vector2(v[0],-v[1]))),{depth:h,bevelEnabled:false});g.rotateX(-PI/2);return k.add(m,g,0,y,0)};
// quick box batch: only the faces that can be seen. Frame axes: u along the wall, y up, n out of the wall
class Batch{
  constructor(k){this.k=k;this.m=new Map();this.on(0,0,0)}
  on(x,z,ry){this.x=x;this.z=z;this.c=cos(ry);this.s=sin(ry);return this}
  quad(m,v,uv){let l=this.m.get(m);if(!l)this.m.set(m,l={p:[],n:[],t:[]});const P=v.map(([u,y,n])=>[this.x+u*this.c+n*this.s,y,this.z-u*this.s+n*this.c]),[a,b,,d]=P,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let q=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const L=hypot(...q)||1;q=q.map(i=>i/L);const t=uv||[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3]){l.p.push(...P[i]);l.n.push(...q);l.t.push(...t[i])}return this}
  box(m,a,b,y,Y,n,o,f='FKLRTD'){for(const c of f)this.quad(m,c=='F'?[[a,y,o],[b,y,o],[b,Y,o],[a,Y,o]]:c=='K'?[[b,y,n],[a,y,n],[a,Y,n],[b,Y,n]]:c=='R'?[[b,y,o],[b,y,n],[b,Y,n],[b,Y,o]]:c=='L'?[[a,y,n],[a,y,o],[a,Y,o],[a,Y,n]]:c=='T'?[[a,Y,o],[b,Y,o],[b,Y,n],[a,Y,n]]:[[a,y,n],[b,y,n],[b,y,o],[a,y,o]]);return this}
  face(m,a,b,y,Y,n,uv){return this.quad(m,[[a,y,n],[b,y,n],[b,Y,n],[a,Y,n]],uv)}
  // one pane with its own lit or dark room, and sometimes curtains drawn part way
  pane(u,v,y,Y,n,chance=.45,cloth=.6){const g=rnd()<chance?.45+rnd()*.55:.015,q=t=>[[g,t],[g,t],[g,t],[g,t]],w=v-u,m=windowGlass();this.face(m,u,v,y,Y,n,q(0));if(rnd()<cloth){const a=w*(.12+rnd()*.33),b=rnd()<.35?w-a-.02:w*(.1+rnd()*.15);this.face(m,u,u+a,y,Y,n+.015,q(.75)).face(m,v-b,v,y,Y,n+.015,q(.75))}return this}
  flush(){for(const[m,l]of this.m){if(!l.p.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(l.t,2));this.k.add(m,g)}}
}
const WT={W:3.7,C:3.5,B:4.8,S:1.9};
const bays=(len,pat)=>{const s=[...pat],k=len/s.reduce((a,c)=>a+WT[c],0);let u=0;return s.map(t=>{const w=WT[t]*k,r={t,u,w};u+=w;return r})};
const PAT={A:['WBWSWBWSCBCSWBWSWBW','WBSBW','WBWSWBWSWBWSWBWSWBW','WBSBW'],B:['WBSWBW','WSBSBW','WBW','WBWSBWSWBW','WBWSBWSW']};
function tower(k,b,c,pts,pats){
  const y0=PY+.8,y1=RY;
  edges(pts).forEach((e,i)=>{b.on(e.x,e.z,e.ry);
    for(const{t,u,w}of bays(e.len,pats[i])){const v=u+w;
      if(t=='W'||t=='C'){const o=t=='C'?.9:0,m=t=='C'?c.tan:c.cream,p=w*.17;
        b.box(m,u,u+p,y0,y1,-.35,o,t=='C'?'FLR':'FR').box(m,v-p,v,y0,y1,-.35,o,t=='C'?'FLR':'FL');
        b.box(c.white,(u+v)/2-.045,(u+v)/2+.045,y0,y1,o-.28,o-.18,'FLR');for(const s of[u+p,v-p-.06])b.box(c.white,s,s+.06,y0,y1,o-.28,o-.2,'FLR');
        for(let f=0;f<=N;f++){const y=y0+f*FH,a=f?y-.5:y,z=f<N?y+.8:y;b.box(m,u+p,v-p,a,z,o-.35,o,'FTD');if(f==N)break;
          b.pane(u+p,v-p,y+.8,y+2.75,o-.28).box(c.white,u+p-.15,v-p+.15,y+.8,y+.92,o,o+.18,'FTD').box(c.white,u+p,v-p,y+2.05,y+2.11,o-.28,o-.2,'FD');
          if(t=='W'){b.box(c.white,u+p-.15,v-p+.15,y+2.75,y+2.87,o,o+.34,'FTDLR');if(rnd()<.16){const x=rnd()<.5?u+p-.1:v-p-.8;b.box(c.unit,x,x+.85,y+.02,y+.6,.1,.42,'FTLRD').face(c.dark,x+.08,x+.52,y+.08,y+.54,.425).box(c.rail,x+.05,x+.1,y-.06,y+.02,0,.45,'FLR').box(c.rail,x+.75,x+.8,y-.06,y+.02,0,.45,'FLR')}}
          else b.box(c.white,u-.04,v+.04,y-.1,y+.05,o,o+.08,'FTDLR')}
      }else if(t=='B'){
        b.box(c.cream,u,u+.18,y0,y1,-1.5,0,'FR').box(c.cream,v-.18,v,y0,y1,-1.5,0,'FL').face(c.tan,u,v,y0,y1,-1.5);
        for(const g of[.28,.5,.72])b.box(c.white,u+w*g-.04,u+w*g+.04,y0,y1,-1.46,-1.38,'FLR');
        for(let f=0;f<=N;f++){const y=y0+f*FH;b.box(c.white,u+.02,v-.02,y-.22,y+.06,-1.5,.75,'FTDLR').box(c.tan,u+.18,v-.18,y-.75,y-.22,-1.5,-1.4,'F').box(c.white,u-.03,v+.03,y-.08,y+.0,.75,.81,'FTD');if(f==N)break;
          b.pane(u+w*.28,v-.35,y+.06,y+2.5,-1.45,.45,.75);
          b.box(c.rail,u+.06,v-.06,y+1.02,y+1.1,.62,.72,'FKT').box(c.rail,u+.06,v-.06,y+.16,y+.2,.65,.69,'FK');
          const n=round(w/.64);for(let i=0;i<=n;i++){const x=u+.08+i*(w-.16)/n;b.box(c.rail,x-.02,x+.02,y+.06,y+1.02,.64,.69,'FL')}
          for(const s of[u+.06,v-.1])b.box(c.rail,s,s+.04,y+1.02,y+1.1,0,.62,'LRT').box(c.rail,s,s+.04,y+.06,y+1.02,.28,.32,'LRF');
          // signs of life: plants, washing, chairs, a condenser, a ceiling lamp
          const r=rnd();if(r<.3)for(let j=0;j<3;j++){const x=u+.5+j*.42;b.box(j%2?c.brown:c.tan,x-.13,x+.13,y+.06,y+.36,.25,.5,'FLRT');k.at(e.x,0,e.z,e.ry,q=>q.add(c.green,new T.IcosahedronGeometry(.24+.1*rnd(),0),x,y+.58,.37,j))}
          else if(r<.52){b.box(c.steel,u+.3,v-.3,y+2.05,y+2.08,.2,.23,'FTD');for(let j=0;j<5;j++){const x=u+.5+j*(w-1.2)/5,h=.5+rnd()*.5;b.box([c.white,c.red,c.unit,c.yellow,c.tan][floor5(rnd())],x,x+.42,y+2.06-h,y+2.06,.2,.225,'FKLR')}}
          else if(r<.68){b.box(c.unit,v-1.2,v-.35,y+.12,y+.72,-.5,-.1,'FTLR').face(c.dark,v-1.1,v-.65,y+.18,y+.66,-.095)}
          else if(r<.8)for(const x of[u+.8,u+1.9])b.box(c.wood,x,x+.5,y+.45,y+.52,-.6,-.1).box(c.wood,x,x+.5,y+.52,y+1,-.62,-.56).box(c.rail,x+.03,x+.07,y+.06,y+.45,-.55,-.15,'FLR').box(c.rail,x+.43,x+.47,y+.06,y+.45,-.55,-.15,'FLR');
          if(rnd()<.35)b.box(c.lamp,u+w/2-.16,u+w/2+.16,y+FH-.27,y+FH-.22,-.5,-.18,'FKLRD')}
      }else{
        b.face(c.tan,u,v,y0,y1,-.9).box(c.cream,u-.01,u,y0,y1,-.9,0,'R').box(c.cream,v,v+.01,y0,y1,-.9,0,'L');
        k.at(e.x,0,e.z,e.ry,q=>{q.cyl(c.unit,u+.14,y0,-.72,.06,y1-y0,.06,6).cyl(c.unit,v-.16,y0,-.75,.045,y1-y0,.045,6)});
        for(let f=0;f<N;f++){const y=y0+f*FH;b.box(c.white,u,v,y-.1,y+.06,-.9,-.05,'FTD').box(c.unit,u+.4,v-.4,y+.1,y+.82,-.75,-.35,'FTLR').face(c.dark,u+.5,v-.8,y+.18,y+.74,-.34);b.pane(u+.45,v-.45,y+1.9,y+2.6,-.88,.2,0);for(let s=0;s<3;s++)b.box(c.brown,u,v,y+1.02+s*.26,y+1.07+s*.26,-.16,-.05,'FTD')}
      }}});
}
const floor5=r=>Math.floor(r*4.999);
// shop units with a real room behind the glass; frame: u along the front, glass line at n 0, room back to n -D
const D=4;
function shops(k,b,c,S,x,z,ry,len,start,skip){
  const n=round(len/5.8),w=len/n;k.at(x,0,z,ry,q=>{for(let i=0;i<n;i++){const u=i*w,v=u+w,id=(start+i*3)%10,mid=u+w/2;b.on(x,z,ry);
    if(skip&&i>=skip[0]&&i<=skip[1])continue;
    b.box(c.cream,u-.14,u+.14,0,4.36,-D,.12,'FKLR').box(c.cream,v-.14,v+.14,0,4.36,-D,.12,'FKLR').box(c.brown,u+.14,v-.14,3.2,4.36,-.1,.12,'FKD').face(S,u+.35,v-.35,3.32,4.12,.2,uvRow(id)).box(c.dark,u+.3,v-.3,3.27,4.17,.12,.19,'FTDLR').box(c.lamp,u+.6,v-.6,4.2,4.24,.3,.36,'FDT');
    b.box(c.steel,mid-.03,mid+.03,3.1,3.2,.12,1.1,'LRD').box(c.wood,mid-.05,mid+.05,2.6,3.12,.35,1.05,'FKLRTD').quad(S,[[mid+.055,2.64,1.02],[mid+.055,2.64,.38],[mid+.055,3.08,.38],[mid+.055,3.08,1.02]],uvRow(id)).quad(S,[[mid-.055,2.64,.38],[mid-.055,2.64,1.02],[mid-.055,3.08,1.02],[mid-.055,3.08,.38]],uvRow(id));
    if((i+start)%7==5){b.box(c.steel,u+.14,v-.14,3,3.25,-.08,.2,'FD');for(let s=0;s<26;s++)b.box(c.steel,u+.2,v-.2,.18+s*.11,.265+s*.11,-.05,s%2?.02:.0,'FTD');b.box(c.rail,u+.14,u+.24,.17,3.1,-.06,.08,'FR').box(c.rail,v-.24,v-.14,.17,3.1,-.06,.08,'FL').face(S,mid-.5,mid+.5,1.5,2.05,.03,uvRow(15));continue}
    // room
    b.box(c.marble,u+.14,v-.14,.1,.19,-D,.1,'TF').box(c.room,u+.14,v-.14,3.16,3.2,-D,-.1,'D').face(c.room,u+.14,v-.14,.19,3.2,-D+.02);for(const s of[-1,1])b.quad(c.room,s<0?[[u+.15,.19,-.1],[u+.15,.19,-D],[u+.15,3.16,-D],[u+.15,3.16,-.1]]:[[v-.15,.19,-D],[v-.15,.19,-.1],[v-.15,3.16,-.1],[v-.15,3.16,-D]]);
    for(const s of[.28,.72])b.box(c.lamp,u+w*s-.6,u+w*s+.6,3.1,3.16,-2.2,-1.95,'FKLRD');
    const pic=[2,1,3,0,0,3,2,1,0,1][id],eat=id==0||id==6;b.face(S,u+.5,v-.5,.9,2.95,-D+.05,SHELF(pic));
    b.box(c.wood,u+.5,u+2.9,.19,1.15,-3.1,-2.55,'FKLRT').box(c.marble,u+.42,u+2.98,1.15,1.2,-3.15,-2.45,'FKLRTD').box(c.dark,u+.9,u+1.3,1.2,1.5,-2.95,-2.9);
    if(eat){for(const[tx,tz]of[[u+1.4,-1.1],[u+3.9,-1.3],[u+4.2,-3],[u+1.5,1.25]]){q.cyl(c.marble,tx,.9,tz,.45,.04,.45,14).cyl(c.wood,tx,.19,tz,.05,.72,.05,6).cyl(c.wood,tx,.18,tz,.3,.04,.1,8);for(let a=0;a<4;a++){const A=a*PI/2+.6;q.cyl(c.red,tx+cos(A)*.72,.6,tz+sin(A)*.72,.16,.05,.16,8).cyl(c.red,tx+cos(A)*.72,.18,tz+sin(A)*.72,.15,.42,.09,6)}q.cyl(c.white,tx+.1,.94,tz,.04,.07,.05,7).cyl(c.brown,tx-.15,.94,tz+.1,.03,.17,.03,6)}
      q.cyl(c.dark,mid,2.75,-1.6,.02,.42,.02,5);for(let a=0;a<4;a++)q.add(c.dark,new T.BoxGeometry(.62,.015,.12),mid+cos(a*PI/2)*.4,2.76,-1.6-sin(a*PI/2)*.4,a*PI/2)}
    else{if(pic!=3)for(const g of[.42,.68]){const a=u+w*g;b.box(c.wood,a,a+.5,.19,1.6,-2.9,-.9,'FKLRT').quad(S,[[a-.01,.25,-2.9],[a-.01,.25,-.9],[a-.01,1.55,-.9],[a-.01,1.55,-2.9]],SHELF(pic)).quad(S,[[a+.51,.25,-.9],[a+.51,.25,-2.9],[a+.51,1.55,-2.9],[a+.51,1.55,-.9]],SHELF(pic))}else for(let j=0;j<4;j++){const a=u+3.3+j*.62;b.box(c.dark,a,a+.45,.55,.62,-1.6,-1.1).box(c.dark,a,a+.45,.62,1.1,-1.65,-1.58).box(c.rail,a+.2,a+.25,.19,.55,-1.4,-1.35,'FKLR')}
      // glazed front with a double door, handles, notices and a mat
      b.face(c.clear,u+.14,v-.14,.3,3.2,0).box(c.brown,u+.14,v-w*.62,.17,.42,-.06,.08,'FTK').box(c.brown,u+w*.66,v-.14,.17,.42,-.06,.08,'FTK').box(c.rail,u+.14,v-.14,2.42,2.5,-.05,.05,'FKTD');for(const f of[.03,.2,.38,.52,.66,.82,.97])b.box(c.rail,u+w*f-.03,u+w*f+.03,.19,3.2,-.05,.05,'FKLR');for(const s of[-1,1])b.box(c.steel,u+w*.52+s*.1-.015,u+w*.52+s*.1+.015,.9,1.7,.07,.11);
      b.face(S,u+w*.05,u+w*.18,1.3,2.15,.012,SHELF(2)).face(S,u+w*.84,u+w*.95,1.5,2.1,.012,SHELF(3)).box(c.dark,u+w*.42,u+w*.62,.17,.19,.3,1.1,'T')}
  }})}
function podium(k,b,c,S){
  slab(k,c.white,POD,4.35,.35,.12);slab(k,c.dark,POD,4.7,PY-4.8,-.75);slab(k,c.cream,POD,PY-.1,.9);slab(k,c.white,POD,PY+.45,.35,.3);slab(k,c.white,POD,8.75,.3,.28);slab(k,c.tan,POD,8.6,.16,.16);
  // ground rooms; the notch at the back is the car park way in
  slab(k,c.cream,[[-47.2,40.2],[15.3,40.2],[15.3,9.2],[-28,9.3],[-28,15.4],[-35,15.4],[-35,9.3],[-48.2,9.3]],0,4.4);slab(k,c.cream,[[2.5,-8.1],[19.5,-8.1],[44.9,-43.3],[2,-43.3]],0,4.4);
  b.on(0,0,0);b.box(c.cream,-47.25,-47,0,4.4,40,44.3).box(c.cream,14.8,19.4,0,4.4,9.2,9.5).box(c.cream,19.2,24.6,0,4.4,-8.4,-8.1).box(c.cream,48,48.25,0,4.4,-47.1,-40.7).box(c.cream,1.9,2.15,0,4.4,-47.1,-43.2);
  edges(POD).forEach((e,i)=>{const n=max(1,round(e.len/5.8)),w=e.len/n,shop=i<5;b.on(e.x,e.z,e.ry);
    for(let q=0;q<n;q++){const u=q*w,v=u+w,gate=i==0&&q>4&&q<7;
      b.box(c.cream,u,u+.4,4.7,8.75,-.75,.1,'FR').box(c.cream,v-.4,v,4.7,8.75,-.75,.1,'FL').box(c.white,u-.45,u+.45,8.2,8.6,.1,.2,'FTDLR');
      if(shop){for(let g=0;g<3;g++)b.pane(u+.4+g*(w-.8)/3,u+.4+(g+1)*(w-.8)/3,5.7,8.75,-.33,.4,.5);b.box(c.white,u+.4,v-.4,7.6,7.68,-.33,-.22,'FTD');for(const g of[.035,.337,.663,.965])b.box(c.white,u+w*g-.04,u+w*g+.04,5.7,8.75,-.33,-.22,'FLR');b.box(c.cream,u+.4,v-.4,4.7,5.7,-.4,.02,'FT').box(c.white,u+.4,v-.4,5.66,5.76,.02,.12,'FTDLR');const id=(q*3+i*4)%7;if(!gate&&id<6)b.box(c.dark,u+.55,v-.55,4.8,5.56,.02,.09,'FTDLR').face(S,u+.6,v-.6,4.84,5.52,.1,uvRow(10+id));
        if((q+i)%3==1)b.box(c.unit,v-1.4,v-.55,7.75,8.3,-.2,.15,'FTDLR').face(c.dark,v-1.3,v-.85,7.8,8.25,.16)}
      else{b.box(c.cream,u+.4,v-.4,4.7,6.1,-.6,-.1,'FT').box(c.cream,u+.4,v-.4,7.7,8.75,-.6,-.1,'FD').box(c.cream,u+w/2-.5,u+w/2+.5,6.1,7.7,-.6,-.1,'FLR').pane(u+.4,u+w/2-.5,6.1,7.7,-.4,.25,.3).pane(u+w/2+.5,v-.4,6.1,7.7,-.4,.25,.3).box(c.white,u+.3,v-.3,6,6.1,-.1,.06,'FTD');for(const g of[.22,.78])b.box(c.white,u+w*g-.035,u+w*g+.035,6.1,7.7,-.4,-.3,'FLR');b.box(c.unit,u+w/2-.42,u+w/2+.42,6.6,7.2,-.1,.25,'FTDLR').face(c.dark,u+w/2-.35,u+w/2+.1,6.66,7.14,.26)}
      // car park: upstands, louvres, fins, tubes of light, a rain pipe at every second pier
      for(const g of[0,.5])b.box(g?c.cream:c.tan,u+g*w-(g?.12:.35),u+g*w+(g?.12:.35),9.05,PY,-.7,g?.12:.3,'FLR');
      if(q%2)k.at(e.x,0,e.z,e.ry,z=>{z.cyl(c.unit,u+.45,4.4,.18,.06,16.1,.06,6);for(let y=6;y<20;y+=3)z.box(c.rail,u+.45,y,.12,.18,.05,.14)});
      for(let l=0;l<4;l++)if((q+l*2)%3)b.box(c.lamp,u+w*.62,u+w*.62+1.3,11.45+l*2.9,11.52+l*2.9,-.74,-.68,'FD');
      if((i<3||i==6)&&!(gate&&q==6)){b.box(c.cream,u-.35,u+.35,0,4.35,-.85,-.1,'FKLR').box(c.brown,u-.42,u+.42,0,.7,-.92,-.03,'FKLRT').box(c.white,u-.45,u+.45,3.85,4.1,-.95,0,'FKLRTD').box(c.white,u-.4,u+.4,.7,.78,-.9,-.05,'FKLRT');b.box(c.rail,u-.09,u+.09,2.5,2.85,-.1,.0,'FLRTD').box(c.lamp,u-.07,u+.07,2.52,2.78,0,.03,'FLRTD')}}
    for(let l=0;l<4;l++){const y=9.05+l*2.9;b.box(c.cream,0,e.len,y-(l?.25:0),y+1.05,-.7,0,'FTD').box(c.white,0,e.len,y+1.05,y+1.12,-.7,.06,'FTD');for(let s=0;s<3;s++)b.box(c.white,0,e.len,y+1.3+s*.42,y+1.38+s*.42,-.35,-.1,'FTD')}
  });
  shops(k,b,c,S,-47.2,44.2,0,66.5,0,[4,6]);shops(k,b,c,S,19.3,44.2,PI/2,35,4);shops(k,b,c,S,24.4,-8.1,atan2(32.7,23.6),40.3,7);shops(k,b,c,S,48.3,-47.1,PI,46.4,3);
  // working side: doors, barred windows, pipes, condensers, bins, meter boxes
  const rear=(x,z,ry,len,skip)=>{b.on(x,z,ry);k.at(x,0,z,ry,q=>{for(let i=0,n=round(len/5);i<n;i++){const u=i*len/n+.4;if(skip&&u+4.4>skip[0]&&u<skip[1])continue;
    b.box(c.brown,u-.4,u+len/n-.4,0,.5,0,.05,'FT');
    if(i%3==1){b.box(c.white,u,u+1.3,0,2.4,0,.1,'FTLR').face(c.rail,u+.1,u+1.2,.1,2.3,.11).box(c.steel,u+1,u+1.06,1,1.25,.11,.18).box(c.white,u-.3,u+1.6,2.7,2.82,0,.8,'FTDLR').box(c.lamp,u+.5,u+.8,2.45,2.62,.1,.24).box(c.steel,u+2,u+3.1,.9,2.1,0,.28,'FTDLR').face(S,u+2.1,u+2.6,1.4,1.9,.29,SHELF(3));for(const s of[2.15,2.6,3.05])q.cyl(c.unit,u+s,2.1,.12,.035,2.2,.035,6)}
    else{b.pane(u+.2,u+2.4,1.5,2.9,.03,.4,.4).box(c.white,u+.1,u+2.5,1.38,1.5,0,.22,'FTDLR').box(c.white,u+.1,u+2.5,2.9,3,0,.35,'FTDLR').box(c.white,u+.1,u+.2,1.5,2.9,0,.1,'FLR').box(c.white,u+2.4,u+2.5,1.5,2.9,0,.1,'FLR').box(c.white,u+1.26,u+1.34,1.5,2.9,.03,.1,'FLR');for(let s=1;s<14;s++)b.box(c.rail,u+.2+s*.157,u+.215+s*.157,1.5,2.9,.14,.155,'FLR');for(const y of i%2?[2.5,3.3]:[2.5]){b.box(c.unit,u+2.85,u+3.7,y,y+.6,.08,.42,'FTDLR').box(c.rail,u+2.95,u+3,y-.07,y,0,.45,'FLRD').box(c.rail,u+3.55,u+3.6,y-.07,y,0,.45,'FLRD');q.add(c.dark,new T.CylinderGeometry(.22,.22,.02,14),u+3.14,y+.3,.425,0,PI/2)}}
    q.downpipe(u+4.1,0,.1,4.4,0xdcdad0);if(i%4==2)for(let j=0;j<2;j++){const X=u+.6+j*.8;b.box(j?c.green:c.rail,X,X+.6,.12,1,.4,1,'FKLRD').box(j?c.green:c.rail,X-.03,X+.63,1,1.08,.36,1.06)}}})};
  rear(2.05,-43.2,-PI/2,35);rear(19,9.25,PI,67,[45.5,55.5]);rear(-47.9,9.5,-PI/2,30);rear(2.6,-8.1,0,17);
  // car park way in at the back: ramp, height bar, barrier, booth
  b.on(-31.5,9.3,PI);b.box(c.room,-3.5,3.5,.03,4.3,-6.05,-5.98,'F').box(c.yellow,-3.5,3.5,2.1,2.35,-5.98,-5.96,'F').box(c.dark,.6,3.2,1.7,4,-5.97,-5.95,'F').box(c.steel,-3.5,3.5,4,4.12,-5.9,-5.6,'FD').quad(c.pave,[[-3.4,.03,.4],[3.4,.03,.4],[3.4,1.7,-6],[-3.4,1.7,-6]]).box(c.lamp,-1.5,1.5,4.25,4.33,-3,-2.8,'FKLRD');for(let i=0;i<14;i++)b.box(i%2?c.yellow:c.dark,-3.5+i*.5,-3+i*.5,2.5,2.75,.1,.2);for(const s of[-1,1])b.box(c.rail,s*2.5-.02,s*2.5+.02,2.75,4.3,.13,.17);
  b.box(c.yellow,2.6,2.9,0,1.05,1,1.35);for(let i=0;i<10;i++)b.box(i%2?c.red:c.white,2.5-i*.55,2.5-(i-1)*.55,.9,1,1.1,1.16);b.box(c.white,4,5.7,0,1,1,2.6,'FKLRT').box(c.clear,4,5.7,1,2.2,1,2.6,'FKLR').box(c.white,3.7,6,2.2,2.4,.7,2.9);for(const x of[4.05,5.65])for(const z of[1.05,2.55])b.box(c.white,x-.05,x+.05,1,2.2,z-.05,z+.05,'FKLR');
  // forecourt: walkway tiles, paving, drain with grating, bollards, planters, lamps, bins
  b.on(0,0,0);b.box(c.pave,-47.8,24,0,.15,47.4,51.4,'FTLR').box(c.walk,-47.2,22.4,0,.17,44,47.4,'T').box(c.walk,19.3,22.4,0,.17,.4,44,'T').box(c.pave,22.4,24,0,.15,.4,47.4,'TR').box(c.pave,2,22,0,.14,-9,9.3,'TLR').box(c.steel,-47.8,24,0,.19,51.4,51.65,'FTLRK').box(c.dark,-47.8,24,.15,.165,50.7,51,'T');for(let i=0;i<180;i++)if(i<70||i>95)b.box(c.steel,-47.7+i*.4,-47.6+i*.4,.16,.18,50.7,51,'T');
  k.at(24.4+.3,0,-8.1-.2,atan2(32.7,23.6),q=>q.box(c.walk,20,.05,1.5,41,.12,3).box(c.pave,20.5,.03,3.7,42,.1,1.5));
  k.at(0,.15,0,0,q=>{for(let i=0;i<19;i++){const x=-46.5+i*3.85;if(x>-24&&x<-2)continue;q.cyl(c.steel,x,0,50.2,.07,.85,.07,8).cyl(c.yellow,x,.62,50.2,.075,.1,.075,8)}
    for(const x of[-43,-31,3,14]){q.box(c.tan,x,0,49.2,3,.5,.8).box(c.white,x,.5,49.2,3.1,.07,.9);for(let j=0;j<6;j++)q.add(c.green,new T.IcosahedronGeometry(.36,1).scale(1,.9+.25*rnd(),1),x-1.2+j*.48,.8,49.2,j)}
    for(const x of[-37,-25,-1,8.5,21]){q.cyl(c.rail,x,0,49.6,.09,4.2,.055,8).cyl(c.rail,x,0,49.6,.16,.35,.12,8).cyl(c.rail,x,4.2,49.6,.24,.06,.24,10).cyl(c.lamp,x,3.85,49.6,.13,.35,.19,10)}
    for(const x of[-34,6]){q.cyl(c.green,x,0,48.6,.26,.8,.3,12).cyl(c.rail,x,.8,48.6,.31,.06,.28,12)}q.pot(-20.6,0,46.8,1.1,0x7a3a24).pot(-4.9,0,46.8,1.1,0x7a3a24).pot(21.2,0,40.5,.9,0x7a3a24)});
  // podium roof between the towers: ducts, vents, planters
  for(const[x,z,w,d,h]of[[12,3,4,2.4,1.5],[7,-4,2,2,1],[-20,13.5,6,1.4,1.1],[-36,13.5,6,1.4,1.1],[0,13.5,5,1.4,1.1]]){b.box(c.unit,x-w/2,x+w/2,PY+.8,PY+.8+h,z-d/2,z+d/2,'FKLRT');for(let s=1;s<5;s++)b.box(c.dark,x-w*.4,x+w*.4,PY+.8+s*h/6,PY+.86+s*h/6,z+d/2,z+d/2+.02,'F')}
}
function entrance(k,b,c,S){const x=-12.75;
  k.wall(c.brown,x,.16,49.2,13,10.6,[{x:0,y:0,w:6.2,h:7.4,arch:1},{x:-4.8,y:0,w:1.9,h:4.6,arch:1},{x:4.8,y:0,w:1.9,h:4.6,arch:1}],.8);
  // lobby room behind the arch
  b.on(x-1.2,44.2,0);b.box(c.marble,-9.1,9.1,.1,.3,-4,3.2,'TF').face(c.room,-9.1,9.1,.3,4.35,-3.95).box(c.wood,-9.1,9.1,.3,1.25,-3.95,-3.88,'FT').box(c.wood,-9.1,9.1,3.9,4.35,-3.95,-3.8,'FD');
  b.on(x,44.2,0);b.box(c.wood,-2.6,2.6,.3,1.4,-2.5,-1.8,'FKLRT').box(c.marble,-2.75,2.75,1.4,1.47,-2.6,-1.65).face(S,-2.4,2.4,2.4,3.2,-3.85,uvRow(-1)).box(c.lamp,-2.6,2.6,.3,.36,-1.8,-1.76,'FT');
  for(const s of[-6,-4.4,5]){b.box(c.steel,s-.65,s+.65,.3,2.6,-3.9,-3.82,'FTLR').box(c.dark,s-.01,s+.01,.3,2.5,-3.82,-3.81,'F').box(c.lamp,s-.2,s+.2,2.75,2.9,-3.88,-3.8,'FTD')}
  for(const s of[-5.2,5.2]){b.box(c.red,s-.9,s+.9,.45,.75,-1.6,-.8).box(c.red,s-.9,s+.9,.75,1.15,-1.65,-1.45).box(c.wood,s-.4,s+.4,.55,.6,-.3,.3)}
  k.lathe(c.lamp,x,2.9,43.8,[[.05,0],[.55,.25],[.7,.5],[.35,.75],[.05,.9]],12).cyl(c.wood,x,3.75,43.8,.03,.6,.03,6);for(const s of[-3.4,3.4])k.pot(x+s,.3,42.4,1.3,0x7a3a24);
  b.on(x-1.2,45.2,0);b.face(c.clear,-9,9,.3,4.35,0).box(c.rail,-9,9,2.7,2.8,-.05,.06,'FKTD');for(const u of[-9,-7,-5,-3,-.8,1.2,3.2,5.4,7.2,9])b.box(c.rail,u-.045,u+.045,.3,4.35,-.05,.06,'FKLR');for(const u of[1.05,1.35])b.box(c.steel,u-.02,u+.02,1,2.1,.08,.13);
  b.on(x,0,0);b.box(c.brown,-6.5,-6.1,.16,10.7,47.2,48.4,'LRF').box(c.brown,6.1,6.5,.16,10.7,47.2,48.4,'LRF').box(c.cream,-6.5,6.5,10.4,10.76,47,48.4,'FTD')
   .box(c.cream,-7,7,10.76,11,46.8,49.7).box(c.white,-7.3,7.3,11,11.3,46.8,50).face(S,-4.9,4.9,8.6,10.1,49.24,uvRow(-1)).box(c.lamp,-5,5,8.45,8.5,49.25,49.3,'FTD');
  b.box(c.pave,-6.8,6.8,.15,.3,47.4,50.7,'FTLR').box(c.walk,-3,3,.3,.305,45.4,49,'T').box(c.pave,-7.2,7.2,.1,.22,50.7,51.1,'FTLR').box(c.dark,-1.4,1.4,.3,.325,45.9,47.3,'T').box(c.lamp,-2.2,2.2,7.6,7.7,46.2,47.2);
  // mouldings and joints on the portal
  for(const s of[-1,1]){for(let j=0;j<11;j++)b.box(c.brown,s*6.15-.42,s*6.15+.42,.5+j*.85,1.25+j*.85,49.2,49.27,'FTDLR');b.box(c.white,s*3.35-.12,s*3.35+.12,4.2,4.5,49.2,49.35);b.box(c.white,s*4.8-1.15,s*4.8+1.15,4.95,5.1,49.2,49.34)}
  k.dentils(c.white,x,10.45,49.2,12.8,0,.16);
  for(const s of[-1,1]){k.cyl(c.white,x+s*3.65,.31,49.8,.3,4.9,.25,18).lathe(c.white,x+s*3.65,.3,49.8,[[.46,0],[.46,.18],[.38,.24],[.41,.34],[.31,.42]],18).lathe(c.white,x+s*3.65,5.05,49.8,[[.25,0],[.33,.08],[.3,.18],[.45,.4],[.5,.5]],18).box(c.white,x+s*3.65,5.55,49.8,1.05,.18,1.05);k.lathe(c.white,x+s*3.65,5.73,49.8,[[.2,0],[.3,.1],[.12,.3],[.34,.62],[.36,.8],[.2,1],[.06,1.15],[.001,1.3]],14);
    palm(k,c,x+s*9.6,.8,49.4,5.4);k.box(c.tan,x+s*9.6,.15,49.4,2.2,.65,1.6).box(c.white,x+s*9.6,.8,49.4,2.3,.08,1.7);for(let j=0;j<5;j++)k.add(c.green,new T.IcosahedronGeometry(.34,1),x+s*9.6-.8+j*.4,1.02,49.9);k.at(x+s*5.9,3.3,49.35,0,q=>q.box(c.rail,0,0,0,.22,.5,.2).box(c.lamp,0,.05,.06,.16,.4,.14))}
  const ring=new T.TorusGeometry(3.12,.17,8,30,PI);k.add(c.white,ring,x,.16+7.4-3.1,49.24);k.box(c.white,x,7.35,49.3,.6,.75,.35);
  // flagpoles
  for(const s of[-13.5,13.5]){k.cyl(c.steel,x+s,.15,50.3,.05,8.5,.035,8).cyl(c.tan,x+s,.15,50.3,.3,.4,.25,12);k.add(c.steel,new T.SphereGeometry(.09,8,6),x+s,8.7,50.3)}
}
function palm(k,c,x,y,z,h){k.cyl(c.tan,x,y,z,.17,h,.12,7);const p=[],r=13;for(let i=0;i<r;i++){const a=i*2.4,L=(1.7+.35*(i%3))*(h>4?1.15:.85),up=(i%3)*.32,at=(d,s,u)=>[cos(a)*d-sin(a)*s,u,sin(a)*d+cos(a)*s],P=[[0,.05,0],[L*.35,.3,.3+up*.8],[L*.72,.26,.18+up],[L,.03,-.5+up]];for(const s of[-1,1])for(let j=0;j<3;j++){const A=P[j],B=P[j+1],a0=at(A[0],0,A[2]),b0=at(B[0],0,B[2]),a1=at(A[0]+.12,s*A[1],A[2]-.16),b1=at(B[0]+.05,s*B[1],B[2]-.16);p.push(...a0,...b0,...b1,...a0,...b1,...a1,...a0,...b1,...b0,...a0,...a1,...b1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(c.green,g,x,y+h,z)}
const bush=(k,c,x,y,z,r)=>k.add(c.green,new T.IcosahedronGeometry(r,0).scale(1.2,.8,1),x,y+r*.6,z,x+z);
// draped figure on a plinth, plain original shape
function statue(k,c,x,y,z,ry){k.at(x,y,z,ry,q=>{q.box(c.cream,0,0,0,.9,.9,.9).box(c.white,0,.9,0,1.05,.12,1.05);q.lathe(c.white,0,1.02,0,[[.36,0],[.3,.35],[.22,.95],[.27,1.35],[.12,1.55],[.09,1.62],[.15,1.75],[.13,1.92],[.001,2]],9);q.add(c.white,new T.CylinderGeometry(.06,.07,.75,6),.3,2.45,.05,0,0,-.7).add(c.white,new T.CylinderGeometry(.06,.07,.7,6),-.28,2.05,.1,0,.3,.45)})}
function roofs(k,b,c,S){
  for(const[p]of[[TA],[TB]]){slab(k,c.tan,p,RY-2*FH-.32,.34,.3);slab(k,c.white,p,RY-2*FH,.16,.55);slab(k,c.white,p,PY+.8,.3,.25);slab(k,c.cream,p,RY-.25,.25,.35);slab(k,c.white,p,RY,.22,.95);
    for(const e of edges(grow(p,.35))){b.on(e.x,e.z,e.ry);b.box(c.cream,0,e.len,RY+.2,RY+1.3,-.3,0,'FKT').box(c.white,-.06,e.len+.06,RY+1.3,RY+1.42,-.38,.08,'FKTDLR');const n=round(e.len/5);for(let i=0;i<=n;i++){const u=i*(e.len-.5)/n;b.box(c.tan,u,u+.5,RY+.2,RY+1.62,-.4,.12)}}}
  b.on(0,0,0);
  // arched crowns: street front, the canted corner and the rear of the second tower
  const crown=(x,z,ry,w,h,named)=>k.at(x,RY,z,ry,q=>{q.wall(c.cream,0,.2,.5,w,h,[{x:0,y:2.9,w:w*.52,h:h-4,arch:1},{x:-w*.385,y:2.9,w:w*.12,h:h-5.6,arch:1},{x:w*.385,y:2.9,w:w*.12,h:h-5.6,arch:1}],1.1);
    q.box(c.white,0,h+.2,0,w+.9,.35,2).box(c.tan,0,h+.55,0,w*.7,.5,1.4).box(c.white,0,h+1.05,0,w*.74,.22,1.7);q.box(c.white,0,2.75,0,w+.4,.2,1.7);for(const s of[-1,1])q.box(c.tan,s*(w/2-.3),.2,-3,.6,h-1.2,5).add(c.white,new T.SphereGeometry(.42,10,7),s*(w/2-.1),h+.95,0);
    q.add(c.white,new T.TorusGeometry(w*.26,.14,5,20,PI),0,h-1.1-w*.26+.0,.52);
    if(named){const g=new T.PlaneGeometry(w-1.2,1.95),u=uvRow(-1);g.setAttribute('uv',new T.Float32BufferAttribute([...u[3],...u[2],...u[0],...u[1]],2));q.add(S,g,0,1.6,.56)}});
  crown(-12.75,43.6,0,14,9.5,1);crown(37.85,-25.1,edges(TB)[1].ry,12,8.5,0);
  // lift and tank rooms
  for(const[x,z,w,d,h]of[[-12.75,27.5,13,8,5.2],[-34,25,7,6,3.4],[13.5,-32,9,11,5.2],[30,-38.5,7,6,3.4]]){for(const s of[-1,1])b.box(c.dark,x+s*w*.41-.5,x+s*w*.41+.5,RY+.3,RY+2.4,z+d/2,z+d/2+.03,'F');b.box(c.cream,x-w/2,x+w/2,RY,RY+h,z-d/2,z+d/2,'FKLRT').box(c.white,x-w/2-.4,x+w/2+.4,RY+h,RY+h+.3,z-d/2-.4,z+d/2+.4).box(c.tan,x-w/2-.06,x+w/2+.06,RY+h-1.1,RY+h-.5,z-d/2-.06,z+d/2+.06,'FKLR').pane(x-w*.3,x+w*.3,RY+.3,RY+2.7,z+d/2+.04,1,0);for(let i=-3;i<4;i++)b.box(c.white,x+i*w*.1-.04,x+i*w*.1+.04,RY+.3,RY+2.7,z+d/2+.04,z+d/2+.12,'FLR')}
  for(const[x,z]of[[-14.5,27.5],[-10.8,27.5],[13.5,-33]])k.cyl(c.rail,x,RY+5.5,z,1.5,2.1,1.5,16);
  k.cyl(c.rail,-6.8,RY+5.5,29.5,.05,5,.03,6).box(mat.lamp(0xff3a20),-6.8,RY+10.5,29.5,.25,.3,.25);
  // sky deck pool and terrace on the front tower
  b.box(c.pave,-43.6,18.4,RY+.2,RY+.26,19,43.3,'T').box(c.white,-42,-22.5,RY+.2,RY+.75,34,42.2,'FKLRT').box(c.water,-41.4,-23.1,RY+.7,RY+.78,34.6,41.8,'T').box(c.pave,3,17.5,RY+.2,RY+.75,38,42,'FKLRT').box(c.water,3.5,17,RY+.7,RY+.78,38.5,41.5,'T');
  const cabana=(x,z,w,d)=>{for(const s of[-1,1])for(const t of[-1,1])b.box(c.brown,x+s*w/2-.09,x+s*w/2+.09,RY+.26,RY+3,z+t*d/2-.09,z+t*d/2+.09,'FKLR');for(const t of[-1,1])b.box(c.brown,x-w/2-.4,x+w/2+.4,RY+3,RY+3.2,z+t*d/2-.08,z+t*d/2+.08);const n=round(w/.5);for(let i=0;i<=n;i++)b.box(c.white,x-w/2+i*w/n-.05,x-w/2+i*w/n+.05,RY+3.2,RY+3.36,z-d/2-.4,z+d/2+.4,'FKLRTD');b.box(c.white,x-w*.3,x+w*.3,RY+.26,RY+.7,z-.5,z+.4,'FKLRT')};
  cabana(-38,30,4,3);cabana(-31.5,30,4,3);cabana(-25,30,4,3);cabana(10,31,7,4);cabana(24,-20.5,6,4);cabana(39,-39.5,5,4);
  for(let i=0;i<8;i++)b.box(c.white,-41+i*2.3,-40.3+i*2.3,RY+.5,RY+.62,31.9,33.6);
  for(const[x,z]of[[-43,29],[-21,40],[-21,33],[1,40],[1,33],[17.5,34],[17.5,24],[-20,22],[8,-18],[8,-42],[28,-29],[41,-34]]){b.box(c.tan,x-.7,x+.7,RY+.2,RY+.85,z-.7,z+.7,'FKLRT');palm(k,c,x,RY+.8,z,2.6)}
  for(const[x,z]of[[-24,22],[-27,22],[-30,21.5],[4,24],[7,24],[12,24.5],[8,-24],[8,-28],[20,-42],[24,-42],[36,-42],[33,-31]])bush(k,c,x,RY+.2,z,.9);
  for(const x of[-41,-32,-23,-3,6,15])statue(k,c,x,RY+1.4,43.7,0);for(const x of[8,19,28])statue(k,c,x,RY+1.4,-14.9,0);
  // glowing line under the main cornice, glass pool edge, ducts and condensers
  for(const p of[TA,TB])for(const e of edges(grow(p,.8))){b.on(e.x,e.z,e.ry);b.box(c.lamp,.2,e.len-.2,RY-.06,RY-.01,-.08,-.02,'FD')}b.on(0,0,0);b.box(c.clear,-42,-22.5,RY+.75,RY+1.7,42.15,42.2,'FK').box(c.lamp,-41.5,-23,RY+.62,RY+.7,33.95,33.99,'K');
  for(const[x,z]of[[-3,21],[-1.2,21],[.6,21],[-18.5,30],[19,-40],[20.8,-40],[36,-36]])b.box(c.unit,x-.7,x+.7,RY+.35,RY+1.6,z-.6,z+.6).box(c.dark,x-.5,x+.5,RY+1.6,RY+1.63,z-.45,z+.45,'T');
  // sky bridge between the two roofs
  const X=7,w=2.1,z0=-15.5,z1=19,L=z1-z0;b.box(c.white,X-w,X+w,RY-.5,RY+.24,z0,z1).box(c.tan,X-w+.5,X+w-.5,RY-1.5,RY-.5,z0,z1,'LRD').box(c.white,X-w-.25,X+w+.25,RY+3.7,RY+3.9,z0-1,z1+1);
  for(const s of[-1,1]){const x=X+s*w;b.box(c.rail,x-.05,x+.05,RY+1.35,RY+1.45,z0,z1).box(c.brown,x-.08,x+.08,RY+3.45,RY+3.7,z0,z1);const n=10;for(let i=0;i<=n;i++){const z=z0+i*L/n;b.box(c.brown,x-.09,x+.09,RY+.2,RY+3.5,z-.09,z+.09,'FKLR');if(i<n){const h=2.1,l=hypot(h,L/n);k.add(c.brown,new T.BoxGeometry(.09,.09,l),x,RY+2.4,z+L/n/2,0,(i%2?1:-1)*atan2(h,L/n))}}
    for(let i=0;i<70;i++)b.box(c.rail,x-.02,x+.02,RY+.24,RY+1.35,z0+(i+.5)*L/70-.02,z0+(i+.5)*L/70+.02,'LR')}
  for(let i=0;i<5;i++)b.box(c.lamp,X-.4,X+.4,RY+3.62,RY+3.7,z0+3+i*7,z0+3.4+i*7,'D');
}
export function build(){seed=7;const k=new Kit(),c=C(),S=sign(),b=new Batch(k);seed=7;podium(k,b,c,S);entrance(k,b,c,S);tower(k,b,c,TA,PAT.A);tower(k,b,c,TB,PAT.B);roofs(k,b,c,S);b.flush();const g=k.done();for(const o of g.children)if(o.material==c.clear){o.castShadow=o.receiveShadow=false;o.renderOrder=2}return g}
// drawn front for the light version: tower floors above, podium below; n = 1 draws only what glows at night
const front=()=>lit('far',2048,1024,(x,W,H,n)=>{seed=5;const r=(c,a,b,w,h)=>{x.fillStyle=n?'#000':c;x.fillRect(a,b,w,h)},g=(a,b,w,h)=>{const l=rnd()<.42;x.fillStyle=n?(l?'#c98a48':'#050505'):rnd()<.4?'#5d6a6c':'#2b3f48';x.fillRect(a,b,w,h)};r('#e9e0cc',0,0,W,H);const Q=680/N,m=W/63.5;
  for(const{t,u,w}of bays(63.5,PAT.A[0])){const a=u*m,b=w*m;if(t=='S'||t=='C')r('#bd946a',a,0,b,680);for(let f=0;f<N;f++){const y=f*Q;if(t=='B'){r('#8f7a60',a+4,y,b-8,Q);g(a+b*.28,y+8,b*.6,Q-20);r('#f3eee0',a,y+Q-7,b,7);r('#6a6c6a',a,y+Q-20,b,2);r('rgba(74,79,82,.45)',a,y+Q-18,b,11)}else if(t=='S'){r('#e2ddce',a,y+Q-4,b,4);r('#55504a',a+10,y+Q-16,b-20,10)}else{g(a+b*.17,y+8,b*.66,Q-22);r('#f7f3e8',a+b*.5-1,y+8,2,Q-22);r('#f7f3e8',a+b*.12,y+Q-14,b*.76,3)}}}
  const y=v=>1024-v*340/21.4;for(let l=0;l<4;l++){const a=y(11.9+l*2.9);r('#34332f',0,a,W,1.75*16);for(let s=0;s<3;s++)r('#d9d3c4',0,a+5+s*7,W,2)}for(let i=0;i<24;i++)r(i%2?'#e9e0cc':'#bd946a',i*W/24-6,y(20.6),12,y(9)-y(20.6));
  r('#fbf8ef',0,y(9.05),W,5);for(let i=0;i<12;i++){const a=i*W/12;g(a+12,y(8.6),W/12-24,45);r(BG[i],a+18,y(5.5),W/12-36,11);g(a+20,y(3.2),W/12-40,48);r(BG[(i*3+1)%15],a+20,y(4.1),W/12-40,13)}r('#fbf8ef',0,y(4.7),W,6)},-1);
export function far(){const k=new Kit(),c=C(),b=new Batch(k),y0=PY+.8,F=front(),f=340/1024;slab(k,c.cream,POD,0,y0);
  const put=(p,a,z,v0,v1)=>edges(p).forEach((e,i)=>{b.on(e.x,e.z,e.ry);const w=Math.min(1,e.len/63.5),s=(i*.21)%(1.001-w);b.face(F,.05,e.len-.05,a,z,.06,[[s,v0],[s+w,v0],[s+w,v1],[s,v1]])});
  put(POD,0,y0,0,f);for(const p of[TA,TB]){slab(k,c.cream,p,y0,RY-y0+1.4);slab(k,c.white,p,RY-2*FH-.2,.3,.5);slab(k,c.white,p,RY,.3,.9);put(p,y0,RY,f,1)}
  b.on(0,0,0);b.box(c.white,4.9,9.1,RY-1.2,RY+.4,-15.5,19,'LRTD').box(c.white,4.7,9.3,RY+3.6,RY+3.9,-16,19.5,'LRTD').box(c.brown,-19.75,-5.75,RY,RY+3,42.6,44.1,'FKLRT').box(c.cream,-19.75,-16,RY+3,RY+9.5,42.6,44.1,'FKLR').box(c.cream,-9.5,-5.75,RY+3,RY+9.5,42.6,44.1,'FKLR').box(c.white,-20,-5.5,RY+8.2,RY+10.5,42.5,44.2).box(c.cream,-19.2,-6.2,RY,RY+5.2,23.5,31.5,'FKLRT').box(c.cream,9,18,RY,RY+5.2,-37.5,-26.5,'FKLRT').box(c.brown,-19.2,-6.3,0,11,46,49.2,'FLRT').box(c.dark,-15.8,-9.7,.2,7,49.2,49.25,'F').box(c.pave,-47.8,24,0,.15,44,51.4,'FTLR');
  k.at(37.85,RY,-25.1,edges(TB)[1].ry,q=>q.box(c.cream,-4.3,0,0,3.2,8,1.4).box(c.cream,4.3,0,0,3.2,8,1.4).box(c.white,0,7,0,12.4,2,1.6));b.flush();return k.done(false)}
