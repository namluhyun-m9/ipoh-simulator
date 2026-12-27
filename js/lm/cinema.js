// Bangunan Seri Kinta, Jalan Sultan Idris Shah: a government office tower on a four-storey podium, with the town's old-style cinema in the podium.
// Known: footprint (map data), podium of four storeys under an office block, fifteen in all, the cinema inside, its orange-red box office. Guess: wall colours, bays, where the cinema door is.
import {Kit,mat,T} from './kit.js';import * as Art from '../art.js';
// footprint in local metres, front edge at z 31.8 (the street side)
const POD=[[-26.9,31.8],[-33.4,-34],[6.1,-39],[34.2,3.1],[33.3,31.8]],TX=-1.8,TZ=15.3,TW=44.9,TD=21.3,F=3.75,PH=15,N=11,TF=3.35,TOP=PH+N*TF,FZ=31.8,CX=-14;
export const info={id:'cinema',name:'Seri Kinta Cinema',cat:'fun',x:757,z:-21,ry:2.8998,hide:24,clear:44,label:22,
  solid:[[.6,10.2,62.5,37],[0,-16,63,17],[-13,-29.5,39,12],[TX,TZ,TW,TD]],enter:[CX,FZ+2.4]};
const P=()=>mat.plaster(0xddd6c4,.5),P2=()=>mat.plaster(0xb9ad97,.6),DK=()=>mat.flat(0x3a3d40,.7),G=()=>mat.glass(0x26343a,.42),RED=()=>mat.flat(0xc8401c,.6),ST=()=>mat.stone(0xa7a297),TL=()=>mat.flat(0x8c3a24,.4),AL=()=>mat.flat(0xb4b9bc,.4,.6);
const prism=(k,m,p,y,h)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1]))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return k.add(m,g,0,y,0)};
// along an edge of the footprint, +z looks out
const edges=(k,fn)=>POD.forEach((p,i)=>{const q=POD[(i+1)%POD.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);k.at((p[0]+q[0])/2,0,(p[1]+q[1])/2,Math.atan2(dz,-dx),e=>fn(e,L,i))});
const shrink=d=>{const c=[2,2];return POD.map(p=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1]);return[p[0]-(p[0]-c[0])/l*d,p[1]-(p[1]-c[1])/l*d]})};
const PST=[['NO FEET,','NO SHOES','#16233a','#bfe0ea'],['THE LAST','EGG TART','#b52a16','#ffd76a'],['PLATFORM','TWO','#d98a4a','#3a1c22'],['TAUGEBOY','','#3f9a4a','#fff6c8'],['TIN','','#2c2a28','#e6dcc6']];
// drawn letters first, the painted poster as soon as its sheet is here
const poster=i=>{const m=plain(i),t=m.map;if(t&&!t.userData.art&&typeof Image!='undefined'){t.userData.art=1;Art.film().then(()=>{const c=t.image?.getContext?.('2d');if(c){c.setTransform(1,0,0,1,0,0);if(Art.poster(c,i,c.canvas.width,c.canvas.height))t.needsUpdate=true}})}return m};
// what one sees through the doors: warm light first, the painted lobby when it is here; it shines by itself, day and night
const lobby=()=>{const m=mat.picture('cinlobby',1024,448,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7a4a28');g.addColorStop(.6,'#c98a4c');g.addColorStop(1,'#6a1c16');c.fillStyle=g;c.fillRect(0,0,w,h)});if(!m.emissiveMap){m.emissive=new T.Color(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.55;m.roughness=1;Art.whole(m.map,'lobby')}return m};
let PN;const pane=()=>PN??=new T.MeshStandardMaterial({color:0xa9c0c2,roughness:.05,metalness:.3,transparent:true,opacity:.14,depthWrite:false});
const plain=i=>mat.picture($c(["cinp",0],i),192,272,(c,w,h)=>{const[a,b,bg,fg]=PST[i];c.fillStyle=bg;c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h*.4,8,w/2,h*.4,w*.8);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle=fg;
  if(i==0){c.globalAlpha=.8;c.beginPath();c.moveTo(w*.36,h*.62);c.quadraticCurveTo(w*.3,h*.2,w*.5,h*.14);c.quadraticCurveTo(w*.7,h*.2,w*.64,h*.62);c.quadraticCurveTo(w*.5,h*.54,w*.36,h*.62);c.fill();c.globalAlpha=1}
  if(i==1){for(let k=0;k<14;k++){c.save();c.translate(w/2,h*.38);c.rotate(k*.449);c.globalAlpha=.4;c.fillRect(30,-5,90,10);c.restore()}c.globalAlpha=1;c.beginPath();c.arc(w/2,h*.38,32,0,7);c.fill();c.fillStyle='#e8961c';c.beginPath();c.arc(w/2,h*.38,22,0,7);c.fill()}
  if(i==2){c.beginPath();c.moveTo(w*.42,h*.3);c.lineTo(w*.58,h*.3);c.lineTo(w*.95,h*.68);c.lineTo(w*.05,h*.68);c.fill();c.fillStyle='#ffd9a0';c.beginPath();c.arc(w/2,h*.24,22,0,7);c.fill()}
  if(i==3){c.lineWidth=15;c.strokeStyle='#fff';c.lineCap='round';c.beginPath();c.moveTo(w*.42,h*.66);c.quadraticCurveTo(w*.62,h*.45,w*.48,h*.24);c.stroke();c.fillStyle='#ffe04a';c.beginPath();c.ellipse(w*.47,h*.2,30,22,-.4,0,7);c.fill()}
  if(i==4){for(let k=0;k<6;k++)c.fillRect(w*(.12+k*.13),h*(.6-k*.06),w*.1,h*.09);c.fillRect(w*.1,h*.64,w*.8,6)}
  c.fillStyle=fg;c.textAlign='center';c.font='900 30px Arial';c.fillText(a,w/2,h*.8,w*.9);c.fillText(b,w/2,h*.92,w*.9)});
const lit=(id,w,h,draw)=>mat.picture(id,w,h,draw);
function tower(k,full){const p=P(),g=G(),q=P2();k.box(g,TX,PH,TZ,TW-1,TOP-PH,TD-1);
  for(let f=0;f<=N;f++){k.box(p,TX,PH+f*TF-.55,TZ,TW-.2,1.15,TD-.2);if(full&&f<N)k.box(q,TX,PH+f*TF+.62,TZ,TW+1.3,.1,TD+1.3)}
  for(const s of[-1,1]){k.box(p,TX+s*(TW/2-2.6),PH,TZ,5.4,TOP-PH+1.4,TD+.5);k.box(q,TX+s*(TW/2-2.6),PH,TZ+TD/2+.3,1.1,TOP-PH,.12);k.box(q,TX+s*(TW/2-2.6),PH,TZ-TD/2-.3,1.1,TOP-PH,.12)}
  const n=11,w=TW-10.8;for(let i=1;i<n;i++)for(const s of[-1,1])k.box(p,TX-w/2+i*w/n,PH,TZ+s*(TD/2+.1),.42,TOP-PH,1.05);
  k.box(p,TX,TOP,TZ,TW,1.3,TD).box(q,TX-6,TOP+1.3,TZ,12,3.6,9).box(p,TX-6,TOP+4.9,TZ,12.8,.35,9.8).box(ST(),TX+11,TOP+1.3,TZ-2,8,.6,7);
  if(full){for(let i=0;i<4;i++)k.cyl(mat.flat(0x7d9aa8,.5),TX+8.6+i%2*4.4,TOP+1.9,TZ-3.6+(i>1?3.4:0),1.5,2.2,1.5,14);k.cyl(AL(),TX-8,TOP+5.2,TZ,.07,7,.04,6);for(let i=0;i<3;i++)k.box(AL(),TX-8,TOP+7+i*1.4,TZ,1.5-i*.35,.05,.05);
    for(let f=0;f<N;f++)for(let i=0;i<n;i++)if((f*7+i*13)%5==0)k.aircon(TX-w/2+(i+.5)*w/n,PH+f*TF+.75,TZ+TD/2+.05)}}
export function build(){const k=new Kit(),p=P(),g=G(),q=P2(),dk=DK();
  // podium: arcade below, three floors of long windows behind upright fins
  prism(k,q,shrink(5.4),0,F+.2);prism(k,g,shrink(.9),F,PH-F-.6);prism(k,ST(),shrink(.2),PH-.25,.3);k.box(mat.floorTile(0xb7ab92,0x8c7f6a,0x6a6254),2.6,-.35,FZ-.4,60,.47,6.6);
  edges(k,(e,L,i)=>{for(let f=1;f<4;f++)e.box(p,0,f*F-.5,-.35,L,1.25,.7);e.box(p,0,PH-.7,-.25,L+.3,1.7,.6);e.box(q,0,PH+1,-.2,L+.5,.16,.85);const n=Math.round(L/2.6);for(let j=0;j<=n;j++){const x=-L/2+j*L/n;e.box(p,x,F,-.1,.22,PH-F,.95)}
    const m=Math.max(2,Math.round(L/5.2));for(let j=0;j<=m;j++){const x=-L/2+j*L/m*.985+.007*L;e.box(TL(),x,0,-.45,.75,1.1,.75);e.box(p,x,1.1,-.45,.68,F-1.1,.68)}
    for(let j=0;j<m;j++){const x=-L/2+(j+.5)*L/m;if(i==4&&Math.abs(x+3.2-CX)<9.5)continue; // the cinema has its own front here
      const t=(j*5+i*3)%4,z=-3.35;if(t<2)e.shutterGate(x,.05,z,4.2,2.7,t?0x8d9796:0x7c8a92);else{e.box(g,x,.35,z,4.2,2.5,.08);e.box(dk,x,.05,z,4.2,.32,.14);for(const s of[-1,0,1])e.box(AL(),x+s*2.05,.05,z+.05,.07,2.8,.1)}
      e.box(mat.lamp(0xf4f6f0),x,F-.62,-1.9,1.3,.06,.16)}});
  // the building's name on the parapet
  k.sign('BANGUNAN SERI KINTA',12.5,PH-.62,FZ+.42,17,1.15,{bg:'#ddd6c4',fg:'#3b342c',frame:0xddd6c4,font:'800 72px Arial'});
  tower(k,1);
  // ---- the cinema: orange-red wall with film holes, glass doors, a marquee with bulbs, a tall upright sign
  k.at(CX,0,FZ,0,e=>{const r=RED(),bulb=mat.lamp(0xffd890),W=17.6;e.box(r,0,.12,-3.2,W,F-.35,.2);
    for(const y of[.32,F-.55])for(let i=0;i<44;i++)e.box(mat.flat(0xf4e6cc),-W/2+.3+i*.4,y,-3.08,.17,.12,.02);
    // four glass doors, light from the lobby behind them
    e.box(mat.flat(0x3a2418,.8),0,.15,-3.14,6.4,2.75,.06);e.add(lobby(),new T.PlaneGeometry(6.4,2.75),0,1.525,-3.08);e.add(pane(),new T.PlaneGeometry(6.4,2.75),0,1.525,-2.98);for(let i=0;i<=4;i++)e.box(mat.flat(0xc8a24e,.35,.8),-3.2+i*1.6,.12,-2.97,.1,2.85,.12);e.box(mat.flat(0xc8a24e,.35,.8),0,2.95,-2.97,6.5,.12,.14);for(let i=0;i<4;i++)e.box(mat.flat(0xc8a24e,.35,.8),-3.2+(i+.5)*1.6+(i%2?-.58:.58),.9,-2.9,.04,.7,.05);
    // poster boxes, lit from inside
    [-7.6,-5.7,-3.95+.0,5,7].forEach((x,i)=>{if(i==2)x=-3.98;const w=i==2?1.2:1.5;e.box(mat.flat(0xc8a24e,.35,.8),x,.75,-3.04,w+.14,2.12,.1);e.add(poster(i),new T.PlaneGeometry(w,2),x,1.81,-2.98)});
    e.box(mat.flat(0x7a2016,.8),0,.125,-1.3,5,.02,3.6); // red carpet to the doors
    // marquee
    const my=F+.35;e.box(r,0,my,1,W+.4,1.7,5).box(mat.flat(0xf6efdc,.6),0,my-.08,1,W,.08,4.7);for(let i=0;i<36;i++){const x=-W/2+.1+i*W/35;for(const y of[.1,1.6])e.add(bulb,new T.IcosahedronGeometry(.07,1),x,my+y,3.58)}for(const s of[-1,1])for(let j=0;j<8;j++)for(const y of[.1,1.6])e.add(bulb,new T.IcosahedronGeometry(.07,1),s*(W/2+.27),my+y,-1+j*.62);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)e.box(mat.lamp(0xfff0cc),-6.8+i*3.4,my-.12,-.6+j*1.6,.34,.05,.34);
    e.add(lit('cinmq',1536,150,(c,w,h)=>{c.fillStyle='#fbf3dc';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,40,20,.18)';for(let y=1;y<3;y++){c.beginPath();c.moveTo(0,y*h/3);c.lineTo(w,y*h/3);c.stroke()}c.fillStyle='#b8260f';c.textAlign='center';c.textBaseline='middle';c.font='900 78px Arial';c.fillText('SERI KINTA CINEMA',w/2,h*.36);c.fillStyle='#2a2320';c.font='800 34px Arial';c.fillText('IPOH SHORTS  *  FIVE NEW FILMS  *  怡保短片  *  TAYANGAN SETIAP HARI',w/2,h*.82,w*.94)}),new T.PlaneGeometry(W-.6,1.42),0,my+.85,3.52);
    // upright sign
    e.box(r,-W/2-.9,my+1.9,1.4,.6,10,2.3).box(mat.flat(0xc8a24e,.35,.8),-W/2-.9,my+11.9,1.4,.75,.35,2.5);for(const s of[-1,1])e.add(lit('cinup',160,768,(c,w,h)=>{c.fillStyle='#b8260f';c.fillRect(0,0,w,h);c.fillStyle='#ffe2a0';c.textAlign='center';c.textBaseline='middle';c.font='900 108px Arial';[...'CINEMA'].forEach((q,i)=>c.fillText(q,w/2,h*(i+.55)/6))}),new T.PlaneGeometry(1.95,9.4),-W/2-.9+s*.32,my+6.9,1.4,s*Math.PI/2);
    for(let i=0;i<24;i++)for(const z of[.35,2.5])e.add(bulb,new T.IcosahedronGeometry(.065,1),-W/2-.9,my+2.2+i*.41,1.4+(z-1.43)*1.09);
    for(const s of[-1,1])e.pot(s*8.3,.12,-2.2,1.5,0x7a3a24)});
  // forecourt: kerb, low planters, parking lines, flag poles
  {const w=mat.stone(0xb3aa9b),j=mat.flat(0x6f675c,.9),b=mat.flat(0x8f4a34,.75);prism(k,w,[[-33,FZ-.1],[33.4,FZ-.1],[33.8,42.5],[-33,40.8]],-.3,.325);
    for(let x=-32.4;x<33;x+=1.2)k.box(j,x,.025,36.3+(x+33)*.012,.018,.003,8.9+(x+33)*.025);for(let z=FZ+.9;z<40.7;z+=1.2)k.box(j,.2,.025,z,66.2,.003,.018);for(const x of[CX-4.2,CX+4.2])k.box(b,x,.026,36.4,.5,.004,9);k.box(b,CX,.026,FZ+3.6,8.9,.004,.5).box(b,CX,.026,40.6,8.9,.004,.5)}
  k.box(ST(),17.5,-.35,FZ+3,32,.45,.3);for(const x of[2,11,20,29])k.box(q,x,0,FZ+3.4,6,.55,1.1).box(mat.flat(0x47692f,.9),x,.5,FZ+3.4,5.6,.45,.8);for(let i=0;i<3;i++)k.cyl(AL(),7+i*1.6,0,FZ+5,.06,9.5,.04,8);
  return k.done()}
export function far(){const k=new Kit(),p=P(),g=G();prism(k,g,shrink(.9),0,PH-.5);edges(k,(e,L)=>{for(let f=1;f<4;f++)e.box(p,0,f*F-.5,-.35,L,1.25,.7);e.box(p,0,PH-.7,-.25,L+.3,1.7,.6)});k.box(P2(),0,PH-.2,-2,40,.1,40);tower(k,0);k.box(RED(),CX,F+.35,FZ+1,18,1.7,5).box(RED(),CX-9.7,F+2.2,FZ+1.4,.6,10,2.3);return k.done(false)}
