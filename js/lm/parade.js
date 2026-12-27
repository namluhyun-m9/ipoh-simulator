// Ipoh Parade as it stands since the 2013-14 rebuild, checked against photos of 2014, 2018 and 2024-26.
// Local +z = north (Jalan Sultan Abdul Jalil), +x = west (Jalan Teratai 8 and Jalan Sultan Idris Shah).
// North end: leaning grey metal slabs, slanted grey portal, the Parkson door. This is the BACK entrance.
// MAIN entrance: under the green glass light wall on the WEST side at the SOUTH end, local x 42.4, z -83.6..-126.1.
import {once as still} from '../lite.js';import {Kit,mat,night,T} from './kit.js';import {yard} from './paradeyard.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import {fb,fb2} from '../noise.js';
import {cameraPosition,reflect,uv,vec2,vec3,float,color,mix,time,texture,sin,cos,floor,positionWorld,normalWorldGeometry,normalLocal,transformNormalToView,normalize,smoothstep,fwidth,fract,min,max,mod,abs,step} from 'three/tsl';
// enter: the north (Parkson) door, kept for older code. doors: local points just outside each real door.
export const info={id:'parade',name:'Ipoh Parade',cat:'mall',x:1867.5,z:122.5,ry:-2.9991,hide:30,clear:60,label:34,solid:[[-5.6,29.4,73.4,193.6],[-2.8,-75.4,67.8,16.4],[1.35,-104.8,75.9,42.6],[-13.1,-127,20,2.9],[-6.3,-132.7,2.4,7.6],[-21.3,-134.1,2.4,4.8],[35,-125.8,8.4,.5]],enter:[-5.6,130],doors:[{id:'main',x:41.2,z:-105.9},{id:'parkson',x:-8.5,z:127.4}]};
const CX=-5.6,FZ=126.2,H=24.4,HW=22.6; // street wall heights; HW: the west wall under the sign boards
let C;
// one picture sheet: letters above, sign boards below. cell = [x,y,w,h] in 1024ths
const CELL={ipoh:[0,0,1024,250],parade:[0,256,1024,124],parkson:[0,384,1024,124],b0:[0,512,256,224],b1:[256,512,256,224],b2:[512,512,256,224],b3:[768,512,256,224],b4:[0,736,256,224],b5:[256,736,256,224],b6:[512,736,256,224],b7:[768,736,256,224],parking:[0,960,256,64],masuk:[256,960,176,64],taxi:[432,960,128,64],h21:[560,960,112,64],band:[672,960,352,64]};
function sheet(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  const t=(k,s,f,col,dy=0,bg)=>{const[a,b,w,h]=CELL[k];if(bg){x.fillStyle=bg;x.fillRect(a,b,w,h)}x.fillStyle=col;x.font=f;x.fillText(s,a+w/2,b+h/2+dy,w-(bg?22:14))};
  t('ipoh','IPOH','800 300px Arial,Helvetica,sans-serif','#3b3a3d',18);t('parade','P A R A D E','800 118px Arial,Helvetica,sans-serif','#3b3a3d',6);t('parkson','PARKSON  百盛','600 104px "Trebuchet MS",Arial,"Noto Sans CJK SC","Microsoft YaHei",sans-serif','#2e2d30',6);
  // plain names, one neutral colour each; only the board colours follow the photo
  const B=[['b0','JAYA','GROCER','#efeee9','#3a3b3d'],['b1','MR D.I.Y.','','#33363d','#ecebe6'],['b2','AMPANG','SUPERBOWL','#dfab58','#2c2f3a'],['b3','K BOX','','#97303a','#efeee9'],['b4','GOLDEN SCREEN','CINEMAS','#efeee9','#3a3b3d'],['b5','HOCK KEE','KOPITIAM','#efeee9','#3a3b3d'],['b6','PARKSON','百盛','#f4f3ee','#2a292c'],['b7','UNIQLO','','#efeee9','#3a3b3d']];
  for(const[k,a,b,g,p]of B){t(k,a,$c(["800 ",0,"px Arial,Helvetica,sans-serif"],a.length>9?34:62),p,b?-32:4,g);if(b)t(k,b,'800 48px Arial,Helvetica,"Noto Sans CJK SC","Microsoft YaHei",sans-serif',p,38)}
  t('parking','◄  PARKING  P','700 36px Arial,sans-serif','#fff',2,'#23306e');t('masuk','MASUK','800 50px Arial,sans-serif','#26282b',3,'#e9e8e4');t('taxi','TAXI','800 50px Arial,sans-serif','#1d1d1d',3,'#f0c62f');t('h21','2.1 m','800 40px Arial,sans-serif','#1d1d1d',3,'#f0c62f');t('band','IPOH PARADE','800 46px Arial,Helvetica,sans-serif','#f3f1ea',3,'#3a3e3e');
  const s=still(new T.CanvasTexture(c));s.colorSpace=T.SRGBColorSpace;s.anisotropy=4;return s}
// what stands on the shelves: our own pictures from the mall's sheets (tex/mall), put together on one 1024 canvas; plain drawn goods until they are loaded, or if one is missing
const WARE={rail0:[0,0,512,448],rail1:[512,0,512,448],heels:[0,448,512,128],bags:[512,448,512,128],scent:[0,576,512,128],folds:[512,576,512,128],shoes:[0,704,512,128],care:[512,704,512,128],tins:[0,832,512,96],packs:[512,832,512,96],bottles:[0,928,512,96],milk:[512,928,512,96],post0:[0,1024,256,320],post1:[256,1024,256,320],post2:[512,1024,256,320],post3:[768,1024,256,320]};const WH=1344;
function wares(){const c=document.createElement('canvas');c.width=1024;c.height=WH;const x=c.getContext('2d'),t=new T.CanvasTexture(c),pal=['#c8bda9','#5d6672','#8c4a45','#e4ded2','#37424e','#a98f6c','#75806f','#c79a92'];t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  for(const[k,[a,b,w,h]]of Object.entries(WARE)){x.fillStyle='#b9b0a1';x.fillRect(a,b,w,h);if(k[0]=='p'&&k[1]=='o')continue;const rail=k[0]=='r',n=rail?22:9;for(let i=0;i<n;i++){const u=a+(i+.1)*w/n,W=w/n*.84,H2=rail?h*(.7+.1*((i*7)%3)):h*(.5+.12*((i*5)%4)),y=rail?b+h*.08:b+h-H2;x.fillStyle=pal[(i*3+a/512+b/128|0)%8];x.fillRect(u,y,W,H2);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(u+W*.72,y,W*.28,H2);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(u+W*.12,y,W*.14,H2)}}
  const put=(f,l)=>new T.ImageLoader().load($c(["./tex/mall/",0],f),i=>{for(const[k,s]of l){const d=WARE[k];x.drawImage(i,...s,...d)}t.needsUpdate=true},undefined,()=>{});
  put('wear.webp',[['rail0',[4,4,504,440]],['rail1',[516,4,504,440]],['heels',[1028,452,504,120]],['bags',[1028,580,504,120]],['scent',[4,836,504,120]],['folds',[1028,1092,504,120]],['shoes',[4,452,504,120]],['care',[1028,708,504,120]],...[0,1,2,3].map(i=>[$c(["post",0],i),[i*256+4,1732,248,312]])]);put('food.webp',[['tins',[4,4,1016,160]],['packs',[1028,4,1016,160]],['bottles',[4,676,1016,160]],['milk',[1028,676,1016,160]]]);return t}
let SHELF;const shelves=()=>SHELF??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.6}),t=texture(wares());m.colorNode=t.rgb.mul(.75);m.emissiveNode=t.rgb.mul(vec3(1,.93,.82)).mul(night.mul(.42).add(.2));return m})();
const ware=(k,n,x,y,z,w,h)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,[a,b,p,q]=WARE[n];for(let j=0;j<4;j++)u.setXY(j,(a+2+u.getX(j)*(p-4))/1024,1-(b+2+(1-u.getY(j))*(q-4))/WH);k.add(shelves(),g,x,y+h/2,z)};
function mats(){if(C)return C;const N=o=>new T.MeshStandardNodeMaterial(o),u=uv(),P=positionWorld;
  // colours packed in uv, so many small things share one draw: paint = outdoors, goods = lit shop insides
  const rgb=vec3(floor(u.x.div(256)).div(255),floor(mod(u.x,256)).div(255),u.y),dirt=fb(vec2(P.x.add(P.z).mul(1.1),P.y.mul(.35))),paint=N({roughness:.62});paint.colorNode=rgb.mul(dirt.mul(.34).add(.83));
  const leaf=N({roughness:.7,side:T.DoubleSide});leaf.colorNode=rgb.mul(fb2(vec2(P.x.add(P.z).mul(3),P.y.mul(3))).mul(.7).add(.65));
  const goods=N({roughness:.5}),gc=mix(rgb.dot(vec3(.3,.6,.1)).mul(vec3(1,.96,.9)),rgb,.42);goods.colorNode=gc.mul(.72);goods.emissiveNode=gc.mul(vec3(1,.86,.66)).mul(night.mul(.42).add(.17));
  // bare concrete: rain streaks, pour lines, tie holes; walls keep metres in uv, boxes keep -1000 so they get no up-lights
  const base=mat.concrete(0xd2cfc6),wall=step(-500,u.x),a=P.x.add(P.z),st=fb(vec2(a.mul(1.5),P.y.mul(.085))),st2=fb2(vec2(a.mul(.42),P.y.mul(.05))),pour=joint(P.y.div(1.22).add(.5),1.22,.016),q=vec2(fract(u.x.div(1.22)).sub(.5),fract(P.y.div(1.22).add(.5)).sub(.5)).length().mul(1.22),tie=smoothstep(.03,.018,q).mul(near(u.x,.12)).mul(wall);
  const con=N({roughness:.93});con.colorNode=base.colorNode.mul(smoothstep(.46,.8,st).mul(-.2).add(1)).mul(smoothstep(.45,.8,st2).mul(-.13).add(1.03)).mul(pour.mul(-.2).add(1)).mul(tie.mul(-.5).add(1));con.normalNode=base.normalNode;
  const ux=fract(u.x.div(8.4)).sub(.5).mul(8.4),uy=u.y.max(0),beam=ux.mul(ux).div(uy.mul(.42).add(.5).pow(2)).negate().exp().mul(uy.mul(-.17).exp()).mul(smoothstep(.1,1.2,uy));con.emissiveNode=color(0xffc27a).mul(st.mul(.5).add(.6)).mul(beam).mul(wall).mul(night).mul(.75);
  // metal wall panels, 2.5 by 1.45 m, each one a touch different, with open joints
  const skin=(hex,w,h)=>{const pq=u.div(vec2(w,h)),id=floor(pq),pj=max(joint(pq.x,w,.011),joint(pq.y,h,.013)),h1=fract(sin(id.x.mul(12.99).add(id.y.mul(78.23))).mul(43758.5)),h2=fract(h1.mul(57.3)),big=joint(pq.y.div(3),h*3,.022),drip=fb(vec2(a.mul(1.2),P.y.mul(.09)));
    const m=N({metalness:.22});m.colorNode=color(hex).mul(h1.mul(.07).add(.965)).mul(smoothstep(.5,.85,drip).mul(-.08).add(1)).mul(pj.mul(-.62).add(1)).mul(big.mul(-.3).add(1));m.emissiveNode=color(0xffe2b8).mul(P.y.sub(3).max(0).mul(-.16).exp()).mul(drip.mul(.5).add(.5)).mul(night).mul(.075);m.roughnessNode=h2.mul(.1).add(.4).add(drip.mul(.08));m.normalNode=transformNormalToView(normalize(normalLocal.add(vec3(h1.sub(.5),h2.sub(.5),h2.sub(h1)).mul(.028))));return m};
  // frosted green glass; at night a slow colour picture made of light strips
  const gu=u,gi=floor(gu.div(vec2(1.52,1.2))),gj=max(joint(gu.x.div(1.52),1.52,.01),joint(gu.y.div(1.2),1.2,.01)),gh=fract(sin(gi.x.mul(39.3).add(gi.y.mul(11.1))).mul(24634.6)),run=fb(vec2(gu.x.mul(1.4),gu.y.mul(.08)));
  const led=N({metalness:.3});led.colorNode=mix(color(0xa0c8c4),color(0xbddad7),smoothstep(0,24,gu.y)).mul(gh.mul(.05).add(.97)).mul(smoothstep(.5,.8,run).mul(-.16).add(1)).mul(gj.mul(-.4).add(1)).mul(night.mul(-.67).add(.87));led.roughnessNode=gh.mul(.05).add(.1);led.normalNode=transformNormalToView(normalize(normalLocal.add(vec3(gh.sub(.5),fract(gh.mul(57.3)).sub(.5),0).mul(.012))));
  const n1=fb(vec2(gu.x.mul(.055).add(time.mul(.05)),gu.y.mul(.1).sub(time.mul(.03)))),n2=fb2(vec2(gu.x.mul(.05).sub(time.mul(.04)),gu.y.mul(.15).add(time.mul(.02)))),strip=cos(gu.x.mul(6.2832/.3)).mul(.3).mul(near(gu.x,.15)).add(.72),dots=cos(gu.y.mul(6.2832/.3)).mul(.14).mul(near(gu.y,.12)).add(.86);
  // by day the panes mirror the sky: pale near the horizon, blue above, soft clouds, each pane tilted a little
  const wn=normalize(normalWorldGeometry.add(vec3(gh.sub(.5),fract(gh.mul(57.3)).sub(.5),gh.sub(.5)).mul(.05))),rv=reflect(normalize(positionWorld.sub(cameraPosition)),wn),up=rv.y.max(.04),cl=fb2(rv.xz.div(up.add(.18)).mul(.9).add(3.7)),
    skyc=mix(mix(vec3(.62,.72,.78),vec3(.16,.33,.6),smoothstep(.02,.6,rv.y)),vec3(.9,.92,.93),smoothstep(.47,.68,cl).mul(.75)).mul(smoothstep(-.03,.05,rv.y).mul(.75).add(.25)),fr=normalWorldGeometry.dot(normalize(cameraPosition.sub(positionWorld))).abs().oneMinus().pow(3).mul(.45).add(.17);
  led.emissiveNode=skyc.mul(vec3(.86,1,.97)).mul(fr).mul(gj.mul(-.7).add(1)).mul(night.oneMinus()).add(mix(mix(vec3(.04,.5,.85),vec3(.72,.16,.8),smoothstep(.38,.56,n1)),vec3(.95,.07,.2),smoothstep(.6,.72,n2)).mul(smoothstep(.22,.42,n2).mul(.88).add(.12)).mul(smoothstep(0,3.5,gu.y).mul(.7).add(.3)).mul(strip).mul(dots).mul(gj.mul(-.6).add(1)).mul(night).mul(1.15));
  const clear=N({color:0x5f7a80,roughness:.05,metalness:.45,transparent:true,opacity:.27,depthWrite:false});
  const tex=texture(sheet()),sign=N({roughness:.5,alphaTest:.4});sign.colorNode=tex.rgb;sign.opacityNode=tex.a;sign.emissiveNode=mix(tex.rgb.mul(.75),vec3(1.5,1.42,1.3),step(.5,u.y)).mul(night);
  return C={paint,leaf,goods,con,panel:skin(0xaba7a0,2.5,1.45),frame:skin(0x7c7a77,1.9,1.45),led,clear,sign,glass:mat.glass(0x1f3a3c,0),steel:mat.steel(),pave:mat.stone(0xa9a398),lamp:mat.lamp()}}
const near=(v,cell)=>smoothstep(.9,.25,fwidth(v).div(cell)); // fine patterns fade before they shimmer
// joint line at every whole number of v, hw metres half width, cell metres apart: far away it gets wider and fainter instead of broken
const joint=(v,cell,hw)=>{const f=fwidth(v).mul(cell),w=max(float(hw),f.mul(.7)),d=abs(fract(v.add(.5)).sub(.5)).mul(cell);return smoothstep(w.mul(1.35),w.mul(.55),d).mul(min(float(1),float(hw*1.5).div(w))).mul(near(v.mul(cell),cell*1.6))};
const HC=new Map(),code=hex=>{let v=HC.get(hex);if(!v){const c=new T.Color(hex);HC.set(hex,v=[Math.round(c.r*255)*256+Math.round(c.g*255)+.5,c.b])}return v};
const tint=(g,hex)=>{const u=g.attributes.uv,[a,b]=code(hex);for(let i=0;i<u.count;i++)u.setXY(i,a,b);return g};
// quick boxes written straight into arrays; mask picks faces: +x 1, -x 2, +y 4, -y 8, +z 16, -z 32
const UB=new T.BoxGeometry(1,1,1).toNonIndexed(),UP=UB.attributes.position.array,UN=UB.attributes.normal.array,UU=UB.attributes.uv.array,V=new T.Vector3(),M4=new T.Matrix4(),EU=new T.Euler(),SLAT=28;
function quick(k,m,cx,cy,cz,w,h,d,ry,rx,rz,mask,uvc){let g=k.q.get(m);if(!g)k.q.set(m,g={p:[],n:[],u:[]});let e=k.X.elements;if(ry||rx||rz){M4.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).setPosition(cx,cy,cz).premultiply(k.X);e=M4.elements;cx=cy=cz=0}
  for(let f=0;f<6;f++)if(mask>>f&1)for(let i=f*6;i<f*6+6;i++){const x=UP[i*3]*w+cx,y=UP[i*3+1]*h+cy,z=UP[i*3+2]*d+cz,a=UN[i*3],b=UN[i*3+1],c=UN[i*3+2];g.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);g.n.push(e[0]*a+e[4]*b+e[8]*c,e[1]*a+e[5]*b+e[9]*c,e[2]*a+e[6]*b+e[10]*c);if(uvc)g.u.push(uvc[0],uvc[1]);else g.u.push(UU[i*2],UU[i*2+1])}return k}
class Fast extends Kit{constructor(){super();this.q=new Map()}
  box(m,x,y,z,w,h,d,ry=0){return quick(this,m,x,y+h/2,z,w,h,d,ry,0,0,63)}
  flush(){for(const[m,g]of this.q){const o=new T.BufferGeometry();for(const[n,a,s]of[['position',g.p,3],['normal',g.n,3],['uv',g.u,2]])o.setAttribute(n,new T.Float32BufferAttribute(a,s));let l=this.b.get(m);if(!l)this.b.set(m,l=[]);l.push(o)}this.q.clear();return this}
  done(s){return this.flush(),super.done(s)}}
const pb=(k,m,hex,x,y,z,w,h,d,ry=0,rx=0,rz=0,mask=m=='goods'?23:63)=>quick(k,C[m],x,y+h/2,z,w,h,d,ry,rx,rz,mask,code(hex));
const pc=(k,m,hex,x,y,z,r,h,r2=r,n=10)=>k.add(C[m],tint(new T.CylinderGeometry(r2,r,h,n),hex),x,y+h/2,z);
// repeat a finished part cheaply, stretched to width w
const stamp=(k,sub,sx=1)=>{sub.m??=[...sub.flush().b].map(([m,l])=>[m,mergeGeometries(l)]);const X=k.X.clone().scale(new T.Vector3(sx,1,1));for(const[m,g]of sub.m){const c=g.clone().applyMatrix4(X);let l=k.b.get(m);if(!l)k.b.set(m,l=[]);l.push(c)}};
const BR=[0xb8432f,0x2f6f8f,0xe0b13c,0x3e7d4f,0xd9d4c8,0x77507f,0x2b2f3a,0xd77f3c,0x8fb5c4,0xc9a37a];
function doll(k,x,z,a,b,ry=0){k.at(x,.35,z,ry,q=>{pc(q,'goods',0x9b9b98,0,0,0,.22,.05,.22,8);for(const s of[-.08,.08])pc(q,'goods',b,s,.05,0,.06,.82,.09,6);pc(q,'goods',a,0,.85,0,.13,.55,.2,8);for(const s of[-.25,.25])q.add(C.goods,tint(new T.CylinderGeometry(.045,.035,.62,5),a),s,1.08,0,0,0,s*.5);pc(q,'goods',0xd8c4ae,0,1.4,0,.05,.1,.05,6);q.add(C.goods,tint(new T.IcosahedronGeometry(.12,1),0xd8c4ae),0,1.6,0)})}
// what is seen through a shop window: floor, walls, shelves, dolls, strip lights; opening w, z going back
function shopIn(k,w,seed,deep=4.4){const R=i=>{const v=Math.sin(seed*91.7+i*47.3)*9973;return v-Math.floor(v)},wall=[0xd8d0c2,0xc9d2d4,0xb59a78,0xd9d9d6][seed%4],g=(...a)=>pb(k,'goods',...a);
  g([0xb7ab98,0x8d7459,0xa7a9aa][seed%3],0,.05,-.6-deep/2,w,.08,deep);g(wall,0,.1,-.6-deep,w,3.8,.1);g(0xe6e3dc,0,3.74,-.6-deep/2,w,.08,deep);for(const s of[-1,1])g(wall,s*w/2,.1,-.6-deep/2,.1,3.7,deep);
  g([0x3f4a4e,0x6b4a3f,0x8b8272,0x33363d][seed%4],0,2.85,-.5-deep,w-.3,.75,.06);for(let i=0;i<3;i++)for(let j=0;j<2;j++)k.box(C.lamp,(i-1)*w/3.3,3.7,-1.5-j*1.7,1.3,.04,.16);
  const food=seed%5==4,N=food?['tins','packs','bottles','milk']:['folds','bags','heels','scent','shoes','care'],bz=-.38-deep;
  {const rail=!food&&w>5,rw=rail?1.9:0,x0=-w/2+.15+(rail&&seed%2?rw+.1:0),sw=w-.3-(rail?rw+.1:0),n=Math.max(1,Math.round(sw/1.9));if(rail){const rx=seed%2?-w/2+.2+rw/2:w/2-.2-rw/2;ware(k,$c(["rail",0],(seed>>1)%2),rx,.55,bz+.02,rw,1.66);g(0x8a7a66,rx,.45,bz-.15,rw+.06,.06,.42);g(0x8a7a66,rx,2.24,bz-.12,rw+.06,.05,.46);ware(k,N[seed%6],rx,2.29,bz+.02,rw,.4)}
    for(let r=0;r<4;r++){g(0x8a7a66,x0+sw/2,.45+r*.58,bz-.06,sw,.05,.34);for(let i=0;i<n;i++)ware(k,N[(r*2+i+seed)%N.length],x0+(i+.5)*sw/n,.5+r*.58,bz+.06,sw/n-.02,food?.36:.46)}}
  for(const s of[-1,1]){g(0xcfc6b6,s*w*.24,.1,-2.8,1.7,.75,.8);for(let i=0;i<4;i++)g([0xe4ded2,0x4c5a68,0x8c4a45,0xa98f6c][(i+seed)%4],s*w*.24-.6+i*.4,.85,-2.8,.32,.1+.16*R(i+s),.5)}
  if(seed%2){for(const[i,x]of[-.4,-.27,.3].entries())doll(k,x*w,-1.05,BR[(seed+i*3)%10],BR[(seed*2+i+5)%10],.3-i*.3);g(0xd2ccc0,-.33*w,.1,-1.05,2,.25,.8);g(0xd2ccc0,.3*w,.1,-1.05,1.2,.25,.8)}else{for(let i=0;i<2;i++){const x=(i?.3:-.3)*w;k.box(C.steel,x,1.45,-1.3,1.6,.04,.04).box(C.steel,x-.8,.1,-1.3,.04,1.4,.04).box(C.steel,x+.8,.1,-1.3,.04,1.4,.04);for(let j=0;j<12;j++)g([0xcfc6b6,0x4c5a68,0x8c4a45,0x2f3338,0xa98f6c,0x75806f][(j*5+seed+i)%6],x-.7+j*.127,.62+.1*R(j),-1.3,.045,.8-.1*R(j),.42)}}
  }
function car(k,x,y,z,hex){pb(k,'paint',hex,x,y+.28,z,1.72,.62,4.1,0,0,0,23);pb(k,'paint',0x15191c,x,y+.88,z+.15,1.5,.46,2.2,0,0,0,23);pb(k,'paint',hex,x,y+1.33,z+.15,1.42,.07,1.9);for(const s of[-1,1])pb(k,'paint',0xe9ebe6,x+s*.62,y+.72,z+2.04,.34,.14,.05,0,0,0,20)}
const louvre=(k,x,y,w,h,z=0)=>{pb(k,'paint',0x3a3d3f,x,y,z-.12,w,h,.05,0,0,0,16);for(let n=Math.floor(h/.16),i=0;i<n;i++)pb(k,'paint',0x9a9c9a,x,y+.05+i*h/n,z-.02,w,.035,.15,0,.6,0,SLAT);pb(k,'paint',0xb9b9b4,x-w/2,y,z,.07,h,.16);pb(k,'paint',0xb9b9b4,x+w/2,y,z,.07,h,.16);pb(k,'paint',0xb9b9b4,x,y+h,z,w+.07,.07,.16)};
// concrete box: no metres in uv
const cb=(k,x,y,z,w,h,d)=>quick(k,C.con,x,y+h/2,z,w,h,d,0,0,0,63,[-1000,0]);
// flat shape from corner points, d thick, front face at z
const shape=(k,m,pts,z,d,hex)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:d,bevelEnabled:false});g.translate(0,0,z-d);return k.add(m,hex===undefined?g:tint(g,hex))};
// one flat face only, for paint on a wall
const face=(k,m,pts,z,hex)=>{const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))));g.translate(0,0,z);return k.add(m,hex===undefined?g:tint(g,hex))};
// bar between two points of a wall plane
const bar=(k,hex,a,b,w,d,z,m='paint')=>pb(k,m,hex,(a[0]+b[0])/2,(a[1]+b[1])/2-Math.hypot(b[0]-a[0],b[1]-a[1])/2,z,w,Math.hypot(b[0]-a[0],b[1]-a[1]),d,0,0,-Math.atan2(b[0]-a[0],b[1]-a[1]));
// a cell of the sheet; more layers give the letters thickness
const sg=(k,c,x,y,z,w,h,n=1)=>{for(let i=0;i<n;i++){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,[a,b,p,q]=CELL[c];for(let j=0;j<4;j++)u.setXY(j,(a+1+u.getX(j)*(p-2))/1024,1-(b+1+(1-u.getY(j))*(q-2))/1024);k.add(C.sign,g,x,y,z-i*.035)}return k};
const name=(k,x,y,z,s,n=1)=>sg(sg(k,'ipoh',x,y+s*.16,z,s*2.35,s*.72,n),'parade',x+s*.05,y-s*.36,z,s*2.1,s*.25,n);
const rnd=s=>{const v=Math.sin(s*127.1)*43758.5453;return v-Math.floor(v)};
// clipped hedge: dark core and many small leaves
function hedge(k,x,z,l,d,h,cols=[0x3a6330,0x4f7a38,0x2c5026,0x6b8f45],y=.1,dens=60){pb(k,'paint',0x2f4a24,x,y-.35,z,l-.24,h*.78+.35,d-.26);let s=Math.abs(x*7919+z*104729|0)+1;const R=()=>(s=s*48271%2147483647)/2147483647;for(let i=0,n=l*dens*(d+h)*1.35|0;i<n;i++){const a=R(),b=R(),c=R(),top=c<d/(d+2*h),sd=c>.5+d/(d+2*h)/2?1:-1;
  pb(k,'leaf',cols[(R()*cols.length)|0],x-l/2+a*l,y+(top?h*(.86+.1*b):h*b*.9)-.05,top?z-d/2+b*d:z+sd*d/2,.1+.06*b,.075+.045*a,.008,a*6.3,b*1.6-.8,c*2-1,16)}}
let PALM;
function palm(k,x,z,ry=0,s=1){if(!PALM){PALM=new Fast();const p=PALM;for(let i=0;i<7;i++)pc(p,'paint',i%2?0x9b9485:0xa8a192,Math.sin(i*.45)*.12,i*.95,0,.165-i*.006+(i?0:.07),.96,.165-i*.007,8);pc(p,'paint',0x6d8a4a,.02,6.6,0,.13,1.05,.09,8);
    for(let f=0;f<17;f++){const an=f*2.4,up=.95-(f/17)*1.35,L=2.5+.4*rnd(f),pt=t=>{const r=L*t*(1-.16*t),y=7.5+up*L*t*.8-1.75*t*t;return[r,y]},v=[],hex=f%4==3?0x5c7a35:[0x3f6b2c,0x4a7a34,0x35602a][f%3],n=15,ca=Math.cos(an),sa=Math.sin(an),W=(r,y,q)=>v.push(r*ca-q*sa,y,r*sa+q*ca);
      for(let i=1;i<=n;i++){const t=i/n,[r,y]=pt(t),[r0,y0]=pt(t-.055),ln=.62*Math.sin(Math.PI*Math.min(1,t*.9+.12))+.1;for(const e of[-1,1]){W(r0,y0,0);W(r,y,0);W(r+ln*.45,y-ln*.55,e*ln*.78)}}
      for(let i=0;i<5;i++){const[a,b]=pt(i/5),[c,d]=pt((i+1)/5);W(a,b,.03);W(a,b,-.03);W(c,d,0)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();p.add(C.leaf,tint(g,hex))}}
  k.at(x,0,z,ry,q=>{const X=q.X.clone();q.X.scale(new T.Vector3(1.25,1.25*s,1.25));stamp(q,PALM);q.X=X})}
// black street lamp with two bells
const post=(k,x,z)=>{const P=(...a)=>pb(k,'paint',0x1e2022,...a);pc(k,'paint',0x1e2022,x,0,z,.13,.7,.09,8);pc(k,'paint',0x1e2022,x,.7,z,.055,3.5,.04,6);for(const s of[-1,1]){for(const[a,b,r]of[[.12,4.32,.9],[.36,4.5,1.35],[.58,4.42,2.2]])P(x+s*a,b-.14,z,.045,.3,.045,0,0,-s*r);k.add(C.paint,tint(new T.CylinderGeometry(.05,.22,.26,10,1,true),0x1e2022),x+s*.68,4.12,z);k.add(C.lamp,new T.SphereGeometry(.1,8,6),x+s*.68,4.03,z)}};
const fence=(k,x,z,ry=0)=>k.at(x,0,z,ry,q=>{const W=(...a)=>pb(q,'paint',...a),w=0xeceae4;for(const s of[-.97,.97])W(w,s,.1,0,.07,.98,.07);W(w,0,1,0,2,.07,.06);W(w,0,.24,0,2,.06,.05);for(let i=0;i<13;i++)W(w,-.84+i*.14,.28,0,.035,.74,.03);for(const s of[-1,1])W(0xd9a72e,s*.34,.42,.03,.09,.75,.02,0,0,s*1.05)});
const bollard=(k,x,z)=>{pc(k,'paint',0x1d1f21,x,.05,z,.13,.2,.13,8);pc(k,'paint',0x1d1f21,x,.25,z,.085,.62,.075,8);pc(k,'paint',0x1d1f21,x,.87,z,.1,.12,.03,8)};
// ---- open car park row: opening with rails, sill and lintel already in the wall; adds what is behind it ----
function deck(k,x,y,w,h,v,cars=1){const P=(...a)=>pb(k,'paint',...a);for(const e of[.3,.56,.82])P(0xaeb3b2,x,y+e,-.16,w,.05,.05);for(let i=1;i<5;i++)P(0x8b908f,x-w/2+i*w/5,y,-.18,.05,h,.05);P(0xbdb8ac,x,y-.1,.03,w+.16,.1,.12);
  if(cars)for(let i=0;i<3;i++)if((v*5+i*3)%4)car(k,x+(i-1)*2.4,y-.8,-3,[0xd8d9d6,0x2b2e33,0x7e2a24,0x9da3a8,0x2c4a6e,0xeceae4][(v*2+i*5)%6]);k.box(C.lamp,x-1.2,y+h+.12,-4,1.4,.05,.14)}
// orange strip from the ground to the top, leaning
const ORANGE=0xe8762c,strip=(k,xt,xb,y0,y1,w=.52)=>{shape(k,C.paint,[[xb-w/2,y0],[xb+w/2,y0],[xt+w/2,y1],[xt-w/2,y1]],.07,.07,ORANGE)};
const roller=(k,x,w,h)=>{for(let n=0;n<h/.15;n++)pb(k,'paint',n%2?0x8b9294:0x9ba2a3,x,.06+n*.15,-.2,w,.13,.05,0,.18,0,SLAT);pb(k,'paint',0x6d7476,x,h,-.1,w+.2,.35,.3);for(const s of[-1,1])pb(k,'paint',0xe2c23b,x+s*(w/2+.35),0,.35,.14,1,.14)};
// north front in viewer's x: two leaning gaps, three slabs, seams, sloping tops (metres read off the photo)
const topA=x=>29+(x+36.95)*(-2.8/21.1),topB=x=>25.7+(x+14.15)*(-.4/22.8),topC=x=>25.4+(x-10.55)*(-.7/26.4),Y0=4.2;
const SLABS=[[[-36.95,Y0],[-22.25,Y0],[-26.95,topA(-26.95)],[-36.95,29]],[[-21.95,Y0],[-19.7,Y0],[-15.85,26.2],[-26.65,topA(-26.65)]],[[-17.7,Y0],[-5.45,Y0],[-9.85,topB(-9.85)],[-14.15,25.7]],[[-5.15,Y0],[-.15,Y0],[3.45,topB(3.45)],[-9.55,topB(-9.55)]],[[.15,Y0],[13.15,Y0],[8.65,topB(8.65)],[3.75,topB(3.75)]],[[14.85,Y0],[20.15,Y0],[23.25,topC(23.25)],[10.55,25.4]],[[20.45,Y0],[30.95,Y0],[28.45,topC(28.45)],[23.55,topC(23.55)]],[[31.25,Y0],[36.95,Y0],[36.95,topC(36.95)],[28.75,topC(28.75)]]];
const PORTAL=[[-9.74,-.3],[-12.5,14.3],[5.3,11.6],[4.07,-.3],[3.17,-.3],[4.3,10.75],[-11.35,13.1],[-8.8,-.3]];
// glass wall, viewer's x: leaning posts [top x, bottom x] and the slanting cross bars of each bay [left, right] as part of the height
const GH=24.1,GY=5.3,POSTS=[[-21.25,-21.25],[-18.4,-15.9],[-10,-12.9],[-7.1,-5.1],[1.4,-1.7],[4.3,6.3],[9.9,12.6],[18.4,15.5],[21.25,21.25]],BARS=[[[.933,.948],[.719,.707],[.498,.52],[.286,.266],[.033,.05]],[[.97,.945],[.723,.763],[.539,.516],[.304,.325],[.07,.05]],[[.923,.945],[.72,.713],[.486,.516],[.292,.276],[.026,.044]],[[.969,.945],[.721,.759],[.534,.516],[.314,.323]],[[.924,.944],[.72,.712],[.492,.52]],[[.968,.945],[.735,.768],[.549,.529],[.32,.33],[.08,.06]],[[.9,.94],[.735,.705],[.488,.516],[.283,.271],[.049,.065]],[[.965,.952],[.728,.755],[.543,.531],[.289,.313],[.096,.077]]];
const BIG=[[-5.04,-.5],[-6.6,12],[9.1,14.9],[7.14,-.5],[6.34,-.5],[8.15,13.85],[-5.75,11.3],[-4.24,-.5]];
// west wall: bay number from the glass box; orange strips [top, bottom] in bays, as in the photo, the pattern goes on to the north
const WB=209.8/25,wx=n=>104.9-(n+.5)*WB,WS=[[-.28,-.03],[1.42,1.2],[2.15,2.6],[4,3.65],[4.8,5.05],[6.4,6.15],[7.15,7.45],[9,8.7],[9.6,9.9],[11.3,11],[12,12.3],[13.7,13.4],[14.4,14.7],[16.1,15.8],[16.8,17.1],[18.5,18.2],[19.2,19.5],[20.9,20.6],[21.6,21.9]];
const glassFace=(k,w,z)=>{const g=new T.PlaneGeometry(w,GH),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w,u.getY(i)*GH);k.add(C.led,g,0,GY+GH/2,z)};
const signs=(k)=>{for(let n=0;n<8;n++){pb(k,'paint',0x5b5d5f,wx(n),17.95,.42,5.1,4.5,.3);sg(k,'b'+n,wx(n),20.2,.6,4.9,4.3);if(n%2)for(const s of[-1.8,1.8])pb(k,'paint',0x4c4f52,wx(n)+s,17,.3,.08,1,.08)}};

export function build(land){const {con,panel,frame,led,clear,glass,steel,pave,lamp}=mats(),k=new Fast(),P=(...a)=>pb(k,'paint',...a);
  // ---- floors and roof ----
  const K=(a,b,z0,z1,y,h)=>cb(k,(a+b)/2,y,(z0+z1)/2,b-a,h,z1-z0);
  K(-41.8,30.6,-67,125,14.6,.4);K(-41.8,30.6,-67,125,18.8,.4);K(-41.8,15,-67,125,22.9,.35);K(-36.2,30.7,-125.6,-67,14.6,.4);K(-36.2,30.7,-125.6,-67,18.8,.4);K(-36.2,31,-125.6,-67,22.9,.35);
  K(-30,18,-120,115,15,3.8);K(-30,12,-120,115,19.2,3.7);cb(k,15,19.2,29,.35,5.2,192);
  // tall concrete block beside the glass, lift heads, tank room
  K(8,31.1,-83.6,-71.6,HW,4.7);K(7.6,31.5,-84,-71.2,27.3,.45);K(8,39,-124.5,-83.6,23.2,5.8);cb(k,33.5,29,-88,8.5,2.6,7);cb(k,33.5,31.6,-88,9,.25,7.5);
  for(const[x,z]of[[-37.5,-37],[-37.5,48],[2,96],[-20,-100]]){cb(k,x,23.2,z,8,3.4,7);cb(k,x,26.6,z,9.4,.3,8.4)}
  // roof car park: long solar shelters on V legs
  for(const x of[-24,-6])for(let i=0;i<14;i++){const z=-52+i*11;P(0x34393f,x,26.1,z,9.6,.09,10.8,0,0,.07);P(0xc9ccca,x,25.95,z,9.6,.12,.14,0,0,.07);for(const s of[-1,1])for(const e of[-1,1])P(0xd5d7d4,x+s*2.6+e*.55,23.2,z,.13,2.85+s*.18,.13,0,0,-e*.38)}
  // ---- north front ----
  k.at(CX,0,FZ,0,q=>{const E=(...a)=>pb(q,'paint',...a),D=(...a)=>pb(q,'goods',...a);
    const win=[[-24.2,7],[-16.2,6.4],[8.4,6.2],[16.2,6],[23.5,5.6]];
    q.wall(con,0,0,-.5,73.4,Y0+.3,[{x:-30.6,y:.02,w:2.4,h:2.9},...win.map(([x,w])=>({x,y:.25,w,h:3.55})),{x:-2.95,y:.02,w:12.7,h:4.05}],.35);
    for(const[i,[x,w]]of win.entries()){q.at(x,.2,-.55,0,b=>shopIn(b,w,i*2+3,3.6));q.box(clear,x,.25,-.72,w,3.55,.03);{const c=[0xc3d6d8,0xd3d2cc,0xd9c9bd,0xc9d6d0,0xcfd3da][i],y=x-w*.2+(i%2)*w*.42;D(c,y,.3,-.98,w*.52,3.3,.04);ware(q,$c(["post",0],i%4),y,.55,-.95,Math.min(w*.46,2.2),2.75)}for(let n=0;n<=4;n++)E(0x4a4c4e,x-w/2+n*w/4,.25,-.7,.06,3.55,.1);E(0x4a4c4e,x,3.05,-.7,w,.06,.1);E(0x8d8a83,x,.12,-.45,w+.2,.13,.35)}
    for(const x of[-28.4,-19.9,-12.2,4.9,12.3,19.9,27.1])cb(q,x,0,-.3,1,Y0,.75);
    q.at(0,0,-.45,0,b=>roller(b,-30.6,2.3,2.9));
    // wall behind the slabs with louvres in the two gaps
    cb(q,0,Y0+.3,-1.6,73.4,20,.6);for(const[x,l]of[[-15,.15],[9.6,-.17]])for(let i=0;i<26;i++)E(0x6f7274,x+(i-26)*l*.25,17.6+i*.26,-1.15,2.6,.05,.3,0,.6,0,SLAT);
    for(const[a,b]of[[[-22.1,Y0],[-26.8,27.6]],[[-5.3,Y0],[-9.7,25.6]],[[0,Y0],[3.6,25.3]],[[20.3,Y0],[23.4,25]],[[31.1,Y0],[28.6,24.8]]])bar(q,0x57544f,a,b,.62,.06,.02);
    for(const[a,b,s]of[[[-19.7,Y0],[-15.85,26.2],1],[[-17.7,Y0],[-14.15,25.7],-1],[[13.15,Y0],[8.65,25.3],1],[[14.85,Y0],[10.55,25.4],-1]])bar(q,0x8d8a84,a,b,.1,1.6,-.45);
    for(const s of SLABS)shape(q,panel,s,.35,.42);
    E(0x4d4b47,0,Y0-.06,-.05,73.8,.07,.8);for(let i=0;i<24;i++)E(0x9a9c9b,-35+i*3.04,24.2,-.6,.09,1.6,.09);
    // portal
    shape(q,frame,PORTAL,2.95,2.7);cb(q,-2.95,4.15,-.1,12.6,1.2,.7);
    // glass canopy, tilted up to the street, with ribs, slats and four rods
    q.at(-2.95,5.25,.35,0,c=>{const w=14.8,d=5.1,t=.19;c.add(clear,new T.BoxGeometry(w,.03,d),0,d/2*t+.16,d/2,0,-t);for(let i=0;i<9;i++){const x=-w/2+.15+i*(w-.3)/8;pb(c,'paint',0x5d6062,x,d/2*t-.02,d/2,.09,.2,d+.1,0,-t);pb(c,'paint',0x5d6062,x,.02,.6,.1,.42,1.2,0,-t)}for(let j=0;j<8;j++)pb(c,'paint',0xc9d8d2,0,(j+.5)*d/8*t+.22,(j+.5)*d/8,w-.3,.02,.2,0,-t-.35);pb(c,'paint',0x74777a,0,d*t+.02,d+.02,w,.16,.09);
      for(const x of[-5,-1.7,1.7,5]){const a=Math.atan2(3.9,3.4);c.add(steel,new T.CylinderGeometry(.035,.035,Math.hypot(3.9,3.4),6),x,2.75,1.75,0,-(Math.PI/2-a))}});
    // Parkson door: black granite steps, pale frame, glass, lit cove
    for(let i=0;i<3;i++)E(i%2?0x26272a:0x2e3033,-2.95,i*.13-(i?0:.3),.35-i*.36,13,i?.13:.43,1.9);E(0x33353a,-2.95,.26,-1.9,12.7,.13,2.6);E(0xd9d5cb,-2.95,4.05,-1.6,12.7,.08,2.3);q.box(lamp,-2.95,3.98,-1.1,11.6,.05,.16);
    E(0xc6c0b6,-2.95,2.95,-2.5,7.4,1.1,.5);for(const s of[-1,1])E(0xc6c0b6,-2.95+s*3.35,.39,-2.5,.7,2.6,.5);sg(q,'parkson',-2.95,3.5,-2.2,5.6,.68,3);
    q.box(clear,-2.95,.39,-2.75,12.7,3.6,.03);for(let i=0;i<=12;i++)E(0x3e4042,-9.25+i*1.05,.39,-2.72,.06,3.6,.1);E(0x3e4042,-2.95,2.55,-2.7,12.7,.07,.1);for(const x of[-4.1,-2.95,-1.8])for(const s of[-.09,.09])q.box(steel,x+s,1.1,-2.6,.03,1,.04);
    q.at(-2.95,.35,-2.4,0,b=>shopIn(b,12.6,6,5.6));for(const s of[-1,1])q.at(-2.95+s*4.6,.35,-1.9,0,b=>doll(b,0,-1.1,BR[s+3],BR[s+6],s*.2));
    // name, thick letters
    name(q,-27.4,20.6,.62,5.2,6);for(const x of[-31,-27.4,-24])E(0x6d6f70,x,17.4,.36,.1,.1,.1);
    sg(q,'b6',32.4,22.4,.6,5.2,4.4);E(0x6d6f70,32.4,20.1,.47,5.4,4.6,.22);
    // forecourt, 0.12 m lower like the ground there: paving, hedges, lamps, benches
    q.at(0,-.12,0,0,q=>{const E=(...a)=>pb(q,'paint',...a);q.box(pave,0,-.3,1.9,73.4,.4,4.8);E(0x8f897c,0,.1,1.2,73,.006,.03);for(let i=0;i<36;i++)E(0x8f897c,-35.6+i*2.04,.1,1.9,.025,.006,4.7,0,0,0,4);
    for(let i=0;i<36;i++)E(i%2?0xe7e5df:0x2b2c2d,-35.7+i*2.04,-.3,4.3,2.04,.47,.2);
    for(const[x,l]of[[-24.2,6.6],[-16.4,5],[9,5.6],[16.4,6],[24,6],[31.6,6]])hedge(q,x,2.4,l,1,.62,x>8&&x<20?[0x3a6330,0x4f7a38,0xb23f78,0x6b8f45,0xc4577a]:undefined);
    for(const x of[-28.6,-12.9,6.4,28])post(q,x,3.8);for(const x of[-34.6,-32.8,-31])bollard(q,x,3.8);
    for(const x of[-31.6,12.6]){E(0x6f4a30,x,.5,2.2,1.8,.05,.5);for(const s of[-.7,.7])E(0x3a3c3e,x+s,.1,2.2,.07,.4,.45)}
    for(const x of[-9.2,3.4])q.box(lamp,x,.1,3.7,.22,.03,.22)})});
  // green strip across the drive: white rails, clipped bushes, a row of palms (drive and street stay free)
  k.at(CX,-.27,FZ+17,-.042,q=>{for(let i=0;i<17;i++)if(i!=8)fence(q,-33+i*2.1+(i>7?2.2:0),0);for(let i=0;i<10;i++){const x=-34+i*7.4;if(i%2)hedge(q,x,1.7,3.4,1,.6,i%4==1?[0x6b8f45,0x7fa04a,0x55803a]:[0x7a3a30,0x93503a,0x5a2f2c,0x6b4a34],0,24);else hedge(q,x,1.8,1.9,1.5,.95,[0x4c6436,0x5b7440,0x6a7f4c],0,24)}for(let i=0;i<7;i++)palm(q,-33+i*11,3.1,i*2.1,1.05+.1*(i%3))});
  // ---- west side: long concrete wall ----
  k.at(31.1,0,21.3,Math.PI/2,q=>{const E=(...a)=>pb(q,'paint',...a),h=[];
    for(let n=1;n<8;n++)h.push({x:wx(n),y:16,w:6.6,h:1.9});for(let n=0;n<3;n++)h.push({x:wx(n),y:.05,w:6.9,h:4});h.push({x:wx(4.5),y:.02,w:7,h:3.3});for(const n of[9,14,20])h.push({x:wx(n),y:.02,w:3.4,h:3.3});
    // high part with the signs, low part to the north
    q.wall(con,wx(3.5),0,0,8*WB,HW,h.filter(o=>o.x>wx(7.6)).map(o=>({...o,x:o.x-wx(3.5)})),.45);const lx=wx(7.5),lw=lx+104.9;q.wall(con,lx-lw/2,0,0,lw,21.6,h.filter(o=>o.x<lx).map(o=>({...o,x:o.x-lx+lw/2})),.45);
    cb(q,wx(3.5),HW,-.25,8*WB+.2,.25,.8);cb(q,lx-lw/2,21.6,-.25,lw,.25,.75);cb(q,lx,21.6,-4,.4,1.3,8);
    for(let n=0;n<25;n++){const x=wx(n+.5);E(0x8f8a80,x,.1,.02,.05,n<8?22.4:21.3,.03);E(0x3a3c3e,wx(n),.12,.5,.32,.22,.3,0,-.5);q.box(lamp,wx(n),.32,.48,.24,.03,.2)}
    for(const y of[5.2,9.8,14.4])E(0x8b867c,0,y,.01,209.6,.05,.04);
    // dark wedges between the pairs, then the orange strips
    for(let i=0;i+1<WS.length;i++){const t=n=>n<7.6?17.6:21.5,[a,b]=WS[i],[c,d]=WS[i+1];if(i%2==0)face(q,C.paint,[[wx(d-(d-b)*.42),.3],[wx(b+(d-b)*.42),.3],[wx(a+.12),t(a)],[wx(c-.42),t(c)]],.012,0x85827c)}
    for(const[a,b]of WS)strip(q,wx(a),wx(b),.25,a<7.6?(a>0?17.8:17):21.5);
    for(let n=1;n<8;n++)deck(q,wx(n),16,6.6,1.9,n,n%2);louvre(q,wx(0),15.4,6.6,2.3,.04);signs(q);
    // ground: shops by the porch, basement ramp, shutters
    for(let n=0;n<3;n++){const x=wx(n);q.at(x,0,0,0,b=>shopIn(b,6.9,n*2+4,4));q.box(clear,x,.05,-.5,6.9,4,.03);for(let i=0;i<=4;i++)E(0x3e4042,x-3.42+i*1.71,.05,-.46,.08,4,.12);E(0x3e4042,x,3,-.46,6.9,.08,.12);E(0x5b5d5f,x,4.1,.6,7.4,.14,1.3);q.box(lamp,x,4.06,.6,5,.04,.12)}
    const r=wx(4.5);cb(q,r-3.8,0,-5,.4,3.6,10);cb(q,r+3.8,0,-5,.4,3.6,10);E(0x1c1d1e,r,.02,-9.8,7.4,3.6,.2);E(0x35373a,r,.015,-5,7.2,.03,9.6);E(0x4a4c4e,r,3.35,-5,7.4,.1,10);E(0xe9e8e4,r,3.4,.32,5.4,.85,.12);sg(q,'masuk',r,3.83,.39,3.2,.78);sg(q,'h21',r+2,3.1,.2,1.2,.3);E(0xe2c23b,r,2.98,.14,6.8,.12,.12);
    for(const s of[-1,1]){E(0xe0a91f,r+s*.0-1.9*s,.05,.3,.36,1.15,.5);E(0xb03028,r+s*1.6-s*.2,.95,.3,2.6,.09,.05);for(let i=0;i<6;i++)E(i%2?0xe2c23b:0x2b2c2d,r+s*3.72,.02,-.6-i*.9,.3,.2,.9);for(let i=0;i<3;i++)q.box(lamp,r+s*2,3.28,-2-i*3,.14,.05,1.2)}
    for(const n of[9,14,20])roller(q,wx(n),3.4,3.3);for(const n of[11,17,22]){E(0x5f6d70,wx(n),.05,.02,1.05,2.15,.06);E(0xd7d7d2,wx(n)+.36,1,.07,.05,.16,.06);louvre(q,wx(n)-2,1.8,1.4,1,.05);q.aircon(wx(n)+2,3,.02)}
    for(let n=2;n<25;n+=3){pc(q,'paint',0x9b968c,wx(n+.5)+.35,.1,.1,.06,n<8?22:21,.06,7);for(let y=1.6;y<21;y+=2.6)E(0x7f7a70,wx(n+.5)+.35,y,.06,.2,.05,.16)}
    E(0xe7e5df,2,-.3,.75,190,.4,.16);for(let i=0;i<38;i++)E(0x2b2c2d,-92+i*5,-.3,.75,2.5,.402,.163);
    // the metal skin turns the corner for one slab
    shape(q,panel,[[-105.2,Y0],[-93.6,Y0],[-91.4,24],[-105.2,24.7]],.4,.4);
    // roof: name board on a steel frame, cooling plant
    const S=wx(2.95);cb(q,S,23.5,-1.6,9.2,6.1,.35);for(const s of[-3.8,0,3.8]){E(0x3d4042,S+s,20,-1.95,.18,9.3,.18);E(0x3d4042,S+s,22.9,-3.4,.14,6.6,.14,0,.42)}E(0x3d4042,S,23.2,-.9,10,.16,.16);for(const s of[-4.9,4.9])E(0x3d4042,S+s,23.2,-1.9,.16,.16,2.2);name(q,S,26.75,-1.36,3.7,6);
    for(let i=0;i<4;i++)louvre(q,wx(1.75)+(i-1.5)*1.7,22.9,1.6,2.8,-1.9);E(0x8f9492,wx(1.75),22.8,-3.7,6.8,2.8,3);for(let i=0;i<4;i++){pc(q,'paint',0x5f6462,wx(1.75)-2.5+i*1.7,25.5,-3.7,.6,.35,.6,14);pc(q,'paint',0x2f7d5b,wx(1.75)-2.8+i*1.8,25.5,-2.6,.05,.7,.05,6)}E(0x2f7d5b,wx(1.75),26.1,-2.6,6,.09,.09)});
  // ---- east side and the south-east step ----
  const plain=(q,len,n,o={})=>{const w=len/n,h=[],E=(...a)=>pb(q,'paint',...a),X=i=>-len/2+(i+.5)*w,tw=i=>o.tower?.includes(i),cl=i=>o.clad&&X(i)>len/2-o.clad;
    for(let i=0;i<n;i++){if(cl(i))continue;if(tw(i)){for(const y of[16,20.2])h.push({x:X(i),y,w:1.7,h:2.6})}else for(const y of[16,20.2])h.push({x:X(i),y,w:w-1.3,h:1.9});if(i%5==1)h.push({x:X(i),y:.02,w:3.4,h:3.3})}
    q.wall(con,0,0,0,len,H,h,.45);cb(q,0,H,-.25,len+.1,.28,.75);
    for(const y of[5.2,9.8,14.4])E(0x8b867c,0,y,.01,len-.2,.05,.04);
    for(let i=0;i<n;i++){const x=X(i);if(!cl(i)){cb(q,x-w/2,15.6,.1,.75,H-15.6,.35);if(tw(i)){for(const s of[-1,1])cb(q,x+s*(w/2-1.7),0,.18,2.6,H+2.4,.5);cb(q,x,H+2.4,-1,w+1,.3,3.4);for(const y of[16,20.2])for(const s of[-1,1]){for(let j=0;j<3;j++)E(0x8f8b82,x,y+.05+j*.85,-.15,.1,1.15,.1,0,0,s*.95)}}else for(const[j,y]of[16,20.2].entries())deck(q,x,y,w-1.3,1.9,i+j*3,(i+j)%3==0)}
      if(i%5==1){if(!cl(i))roller(q,x,3.4,3.3)}else if(i%5==3&&!cl(i)){E(0x5f6d70,x,.05,.03,1.05,2.15,.06);q.aircon(x+2,3,.02);q.aircon(x+2,4,.02);louvre(q,x-2,1.8,1.4,1,.05)}
      E(0x3a3c3e,x,.12,.9,.32,.22,.3,0,-.5);if(i%3==0){pc(q,'paint',0x9b968c,x+w/2-.5,.1,.1,.06,H-1,.06,7);for(let y=1.6;y<H;y+=2.6)E(0x7f7a70,x+w/2-.5,y,.06,.2,.05,.16)}}};
  k.at(-42.3,0,29.45,-Math.PI/2,q=>{const E=(...a)=>pb(q,'paint',...a),L=193.5,X=i=>-L/2+(i+.5)*L/23;plain(q,L,23,{tower:[3,12],clad:31});
    for(const[a,b]of[[1.05,.95],[2,2.35],[4.55,4.4],[6.5,6.85],[8.5,8.2],[10.4,10.75],[13.6,13.3],[15.5,15.85],[17.5,17.2]]){strip(q,X(a),X(b),.25,15.7);for(const y of[18.2,22.3])E(ORANGE,X(a),y,.05,.52,1.7,.06)}
    // two metal slabs come round the corner; their tops fall away from the tall edge
    const e=L/2+.35;shape(q,panel,[[e-9.3,Y0],[e,Y0],[e,29],[e-7.3,28]],.42,.42);shape(q,panel,[[e-19.6,Y0],[e-9.6,Y0],[e-7.6,28],[e-18.2,26.4]],.42,.42);shape(q,panel,[[e-25,Y0],[e-21.2,Y0],[e-19.9,25.6],[e-26.2,25.2]],.42,.42);shape(q,panel,[[e-31.4,Y0],[e-25.3,Y0],[e-26.5,25.2],[e-31.4,24.9]],.42,.42);for(let i=0;i<18;i++)E(0x6f7274,e-19.2+i*.04,18+i*.4,.05,1.7,.05,.24,0,.6,0,SLAT);
    E(0x4d4b47,e-15.7,Y0-.06,.1,31.4,.07,.7);
    // white rails of the service ramp, kerb, hedge, palms
    for(const y of[.45,.75,1.05])E(0xe6e4dc,e-16,y,2.6,24,.06,.05);for(let i=0;i<=12;i++)E(0xe6e4dc,e-28+i*2,.05,2.6,.07,1.06,.07);q.box(pave,0,-.3,1.6,L,.4,3.2);for(let i=0;i<64;i++)E(i%2?0xe2c23b:0x2b2c2d,-L/2+1.5+i*3,-.3,3.25,3,.46,.18);
    for(let i=0;i<9;i++){hedge(q,-88+i*16,2.2,7,.9,.75,i%2?[0x7a3a30,0x93503a,0x4f6a34,0x5a2f2c]:undefined,.1,20);palm(q,-80+i*16,2.3,i*1.7,.95+.12*(i%3))}});
  k.at(-36.6,0,-95.5,-Math.PI/2,q=>plain(q,56.4,7,{tower:[5]}));cb(k,-39.4,0,-67.1,5.8,H,.5);
  yard(k,{pb,pc,cb,roller,louvre,deck,hedge,palm,strip,C},spot(land));
  // ---- main entrance: glass light wall over an open porch ----
  k.at(42.4,0,-104.85,Math.PI/2,q=>{const E=(...a)=>pb(q,'paint',...a),D=(...a)=>pb(q,'goods',...a),px=(i,f)=>POSTS[i][1]+(POSTS[i][0]-POSTS[i][1])*f;
    glassFace(q,42.5,0);for(const s of[-1,1])q.at(s*21.25,0,-5.65,s*Math.PI/2,b=>{glassFace(b,11.3,0);const c=0x5f6b69;for(const[a,d]of[[-1.8,-.4],[2.4,1.3]])bar(b,c,[d,GY],[a,GY+GH],.24,.26,.06);for(const y of[.2,.42,.66,.9])bar(b,c,[-5.6,GY+GH*(y-.02)],[5.6,GY+GH*(y+.03)],.2,.2,.06)});
    const c=0x5f6b69;for(const[a,b]of POSTS.slice(1,-1)){bar(q,c,[b,GY],[a,GY+GH],.3,.36,.12);bar(q,0x87928f,[b,GY],[a,GY+GH],.1,.06,.32)}for(const s of[-1,1])E(c,s*21.25,GY,0,.34,GH,.4);
    BARS.forEach((r,i)=>{for(const[a,b]of r)bar(q,c,[px(i,a),GY+a*GH],[px(i+1,b),GY+b*GH],.24,.28,.1)});E(c,0,GY+GH,-.2,42.9,.28,.9);E(0x4b504f,0,GY-.32,-.1,42.8,.32,.7);cb(q,0,GY+GH-.3,-5.7,42.2,.3,10.8);
    // slanted portal box with dark glass and hangers
    shape(q,frame,BIG,2.35,2.3);face(q,glass,[[-4.75,5.7],[6.95,5.7],[8.15,13.85],[-5.75,11.3]],.16);for(let i=0;i<9;i++){const x=-4.4+i*1.4;bar(q,0x2f3a3a,[x,5.7],[x*1.04-.1,11.5+(x+4.4)*.18],.07,.1,.2)}for(const y of[7.1,8.6,10.1])E(0x2f3a3a,1.2,y,.2,12.4,.06,.09);
    for(let i=0;i<8;i++){const x=-4+i*1.5;bar(q,0xb8bcba,[x,5.75],[x,9.6],.06,.06,1.5);q.add(steel,new T.CylinderGeometry(.03,.03,5.4,5),x,7.55,3.3,0,-.78)}
    // canopy over the lane with lit ribbed soffit
    E(0x6d706f,1.05,5.42,3.1,15.4,.26,6.4);E(0x3a3e3e,1.05,5.28,6.3,15.6,.68,.14);D(0xe2cfa6,1.05,5.36,3.1,15.2,.06,6.2,0,0,0,8);for(let i=0;i<11;i++)E(0x5a5245,-5.9+i*1.39,5.18,3.1,.12,.2,6.1);for(let i=0;i<10;i++)q.box(lamp,-5.2+i*1.39,5.33,3.4,.2,.04,1.6);sg(q,'band',1.05,5.62,6.39,3.5,.6);
    // porch ceiling, columns, floor
    D(0xd8d2c6,0,GY-.42,-1.7,42.4,.08,3.2,0,0,0,8);for(let i=0;i<14;i++)q.box(lamp,-19.5+i*3,GY-.46,-1.4,.9,.05,.14);for(const x of[-20.4,-13.4,13.4,20.4]){pc(q,'paint',0xa5a19a,x,-.4,-.6,.48,GY+.1,.48,20);pc(q,'paint',0x5b5d5f,x,-.4,-.6,.52,.6,.52,20)}
    // the ground here lies 0.25 m under the shop floor: two low steps along the glass
    q.box(pave,0,-.6,-.4,42.5,.45,5.6);for(let i=0;i<21;i++)E(0x8f897c,-20.4+i*2.04,-.15,-.4,.025,.006,5.5,0,0,0,4);E(0xd9b23c,0,-.15,2.1,42.4,.012,.3);for(let i=0;i<21;i++)E(i%2?0xe7e5df:0x2b2c2d,-20.2+i*2.02,-.6,2.35,2.02,.5,.16);E(0x3a3c3f,0,-.3,-2.75,42.3,.28,.75);E(0x4a4c4f,0,-.3,-2.95,42.3,.38,.45);
    q.at(-21.1,0,-7.3,-Math.PI/2,c=>{cb(c,0,-.4,0,8.1,.6,.3);face(c,glass,[[-4,.1],[4,.1],[4,4.9],[-4,4.9]],.02);for(let i=0;i<=5;i++)pb(c,'paint',0x3a3c3e,-4+i*1.6,.1,.06,.08,4.8,.1);pb(c,'paint',0x3a3c3e,0,2.9,.06,8,.08,.1);cb(c,0,0,.05,8.1,.35,.2)});
    // shops left and right, doors in the middle
    for(const[i,x]of[-17.4,-10.9,12.3,18].entries()){const w=i<2?6.3:5.5;q.at(x,0,-2.55,0,b=>shopIn(b,w,i+3,4.6));q.box(clear,x,.05,-3.05,w,4.7,.03);for(let n=0;n<=4;n++)E(0x3a3c3e,x-w/2+n*w/4,.05,-3,.07,4.75,.12);E(0x3a3c3e,x,2.9,-3,w,.08,.12);D([0x3d5a4c,0x7c4038,0x2b2f3a,0x9b7f4e][i],x,3.75,-2.92,w-.6,.75,.1);E(0x8b867c,x-w/2-.12,0,-2.95,.3,GY-.4,.4)}
    D(0xc4bcae,1,.06,-8.2,15.6,.06,10.4);for(let i=0;i<8;i++)D(0x9b9284,1,.12,-3.8-i*1.3,15.6,.006,.04,0,0,0,4);D(0xe4e0d8,1,4.8,-8.2,15.6,.1,10.4);for(const s of[-1,1])D(0xd9d2c5,1+s*7.8,.1,-8.2,.12,4.8,10.4);D(0xcfc6b6,1,.1,-13.4,15.6,4.8,.12);for(let i=0;i<4;i++){const x=-4.8+i*3.9;D([0x3f4a4e,0x6b4a3f,0x33363d,0x8b8272][i],x,3.3,-13.2,3.4,.7,.1);D(0xd8d2c5,x,.12,-13.25,3.4,3.1,.06);if(i%2)for(let j=0;j<4;j++){ware(q,['bags','scent','heels','care'][j],x,.5+j*.62,-13.1,3.1,.5);D(0x8a7a66,x,.45+j*.62,-13.15,3.2,.05,.2)}else ware(q,$c(["rail",0],i>>1),x,.35,-13.1,3,2.6)}
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)q.box(lamp,-4.8+i*3.9,4.74,-4.6-j*3.4,1.4,.05,.3);for(const x of[-4.2,6.2])pc(q,'goods',0xe9e5dc,x,.1,-8,.42,4.7,.42,16);
    D(0xe5dfd2,1,.1,-9,3.4,1.05,1.1);D(0x7c4038,1,.35,-8.42,3.2,.5,.04);for(const x of[-1.6,3.6])doll(q,x,-8.6,BR[(x+9)|0],BR[2],x*.1);
    q.box(clear,1,.05,-3.05,15.4,4.75,.03);for(let i=0;i<=12;i++)E(0x3a3c3e,-6.7+i*1.283,.05,-3,i%4?.06:.16,4.75,.14);for(const y of[2.55,3.7])E(0x3a3c3e,1,y,-3,15.4,.1,.14);for(const g of[0,1,2])for(const s of[-.12,.12])for(const e of[-1.28,1.28])q.box(steel,-4.13+g*5.13+e+s,.95,-2.88,.035,1,.05);
    for(const x of[-4.1,1,6.1]){E(0x3a3a38,x,-.15,-1.5,3.4,.02,1.3);E(0xd8d8d2,x,1.5,-2.94,2.2,.09,.02)}
    // taxi stand, benches, green cafe umbrellas, bollards, planters
    q.at(0,-.25,0,0,q=>{const E=(...a)=>pb(q,'paint',...a);E(0x54585a,-13.4,.1,1.5,.07,2.7,.07);E(0x54585a,-13.4,2.3,1.5,1.3,.42,.06);sg(q,'taxi',-13.4,2.51,1.54,1.2,.34);for(const x of[-17.4,-10]){E(0x6f4a30,x,.5,.4,1.9,.05,.5);for(const s of[-.75,.75])E(0x3a3c3e,x+s,.1,.4,.07,.4,.45)}
    for(const x of[12,15.6,19]){pc(q,'paint',0xcfd0cc,x,.1,.7,.035,2.5,.035,6);q.add(C.leaf,tint(new T.ConeGeometry(1.45,.55,8,1,true),0x2f7a4c),x,2.65,.7);pc(q,'paint',0x7a5538,x,.78,.7,.42,.05,.42,14);for(const s of[-1,1]){E(0x4a4c4e,x+s*.75,.5,.7,.42,.05,.42);E(0x4a4c4e,x+s*.95,.5,.7,.05,.5,.42);for(const e of[-.17,.17])E(0x4a4c4e,x+s*.75+e,.1,.7,.04,.42,.36)}}
    for(let i=0;i<9;i++)bollard(q,-8.6+i*2.35,2);for(const x of[-20,21])hedge(q,x,1.6,1.9,.8,.7,[0x3a6330,0x4f7a38,0xb23f78,0x6b8f45],.1,34)})});
  // parking board at the north-east corner
  k.at(-46.2,-.15,128.6,.25,q=>{pb(q,'paint',0x23306e,0,1.6,0,2.1,1,.16);sg(q,'parking',0,2.1,.09,1.95,.5);for(const s of[-.8,.8])pb(q,'paint',0x8d9092,s,0,0,.1,1.7,.1)});
  return k.done()}

const spot=land=>land?(x,z)=>{const c=Math.cos(info.ry),s=Math.sin(info.ry);return land(info.x+x*c+z*s,info.z-x*s+z*c)-land(info.x,info.z)}:(x,z)=>-.39+(z+130)*.004;
export function far(land){const {con,panel,led}=mats(),k=new Fast();yard(k,{pb,cb,C},spot(land),true);const W=(x,z,w,h,ry,y=0,m=con)=>k.at(x,0,z,ry,q=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(u.getX(i)-.5)*w,u.getY(i)*h);q.add(m,g,0,y+h/2,0)});
  W(31.1,-50,67.2,HW,Math.PI/2);W(31.1,54.9,142.6,21.6,Math.PI/2);W(-42.3,29.45,193.5,H,-Math.PI/2);W(-36.6,-95.5,56.4,H,-Math.PI/2);W(CX,FZ-.5,73.4,H,0);W(-2.9,-125.5,67,H,Math.PI);
  cb(k,-12.4,20,29,59.6,3.2,192);cb(k,-2.7,20,-96,67.6,3.2,59);cb(k,23,18,29,16,2.6,192);cb(k,19.5,HW,-77.6,23.1,4.8,12);cb(k,23.5,23,-104,31,5.8,41);cb(k,33.5,29,-88,8.5,2.7,7);cb(k,-39.4,0,-67.1,5.8,H,.5);for(const x of[-24,-6])pb(k,'paint',0x34393f,x,26,20,9.6,.15,154);
  k.at(CX,0,FZ,0,q=>{for(const s of SLABS)shape(q,panel,s,.35,.42);shape(q,C.paint,PORTAL,2.95,2.7,0x74726e);pb(q,'paint',0x2b2d2f,0,.3,-.3,56,3.4,.1);pb(q,'paint',0x9db3ad,-2.95,5.6,2.9,14.8,.12,5);name(q,-27.4,20.6,.62,5.2);sg(q,'b6',32.4,22.4,.6,5.2,4.4)});
  k.at(31.1,0,21.3,Math.PI/2,q=>{for(let i=0;i+1<WS.length;i+=2){const t=n=>n<7.6?17.6:21.5,[a,b]=WS[i],[c,d]=WS[i+1];face(q,C.paint,[[wx(d-(d-b)*.42),.3],[wx(b+(d-b)*.42),.3],[wx(a+.12),t(a)],[wx(c-.42),t(c)]],.05,0x85827c)}for(const[a,b]of WS)strip(q,wx(a),wx(b),.25,a<7.6?17.6:21.5);for(let n=1;n<8;n++)pb(q,'paint',0x3a3b3b,wx(n),16,.02,6.6,1.9,.06);signs(q);cb(q,wx(2.95),23.5,-1.6,9.2,6.1,.35);name(q,wx(2.95),26.75,-1.36,3.7);pb(q,'paint',0x8f9492,wx(1.75),22.8,-3.2,6.8,2.8,3);shape(q,panel,[[-105.2,Y0],[-93.6,Y0],[-91.4,24],[-105.2,24.7]],.4,.4);for(let n=0;n<3;n++)pb(q,'paint',0x4a463e,wx(n),.1,.03,6.9,4,.05);pb(q,'paint',0x2b2d2f,wx(4.5),.02,.03,7,3.3,.05)});
  k.at(-42.3,0,29.45,-Math.PI/2,q=>{const L=193.5,X=i=>-L/2+(i+.5)*L/23,e=L/2+.35;for(let i=0;i<19;i++)if(i!=3&&i!=12)for(const y of[16,20.2])pb(q,'paint',0x3a3b3b,X(i),y,.02,7.1,1.9,.06);for(const[a,b]of[[1.05,.95],[2,2.35],[4.55,4.4],[6.5,6.85],[8.5,8.2],[10.4,10.75],[13.6,13.3],[15.5,15.85],[17.5,17.2]])strip(q,X(a),X(b),.25,15.7);shape(q,panel,[[e-19.6,Y0],[e,Y0],[e,29],[e-18.2,26.4]],.42,.42);shape(q,panel,[[e-31.4,Y0],[e-21.2,Y0],[e-19.9,25.6],[e-31.4,24.9]],.42,.42)});
  k.at(42.4,0,-104.85,Math.PI/2,q=>{glassFace(q,42.5,0);for(const s of[-1,1])q.at(s*21.25,0,-5.65,s*Math.PI/2,b=>glassFace(b,11.3,0));const c=0x5f6b69,px=(i,f)=>POSTS[i][1]+(POSTS[i][0]-POSTS[i][1])*f;for(const[a,b]of POSTS)bar(q,c,[b,GY],[a,GY+GH],.34,.3,.1);BARS.forEach((r,i)=>{for(const[a,b]of r)bar(q,c,[px(i,a),GY+a*GH],[px(i+1,b),GY+b*GH],.28,.2,.1)});shape(q,C.paint,BIG,2.35,2.3,0x74726e);face(q,C.paint,[[-4.75,5.7],[6.95,5.7],[8.15,13.85],[-5.75,11.3]],.3,0x24383a);pb(q,'paint',0x6d706f,1.05,5.42,3.1,15.4,.3,6.4);pb(q,'goods',0xa08f74,0,.1,-3,41,4.9,.1);pb(q,'paint',0x3b4142,0,.1,-7,42,4.9,7.9);pb(q,'paint',0x4b504f,0,GY-.4,-1.6,42.6,.4,3.4)});
  return k.done(false)}
