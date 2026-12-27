// Road signs that street.js does not have: speed limits, give way, school zones, roundabouts, keep left, route numbers, bus stop posts,
// blue and brown boards to places, and the paint that belongs to them (stop lines, give way lines, lane arrows, bus boxes).
// One mesh for all posts and one for all paint of the whole loaded town, so it costs two draw calls (and one in the shadow).
// Shapes and colours: Malaysian road signs after the public works department's list (RP7a, RP13, WD14 to WD39, GI5; en.wikipedia.org/wiki/Road_signs_in_Malaysia).
// The numbers are those by which js/more/law-rules.js judges; _signs-check.mjs compares them.
import * as T from 'three';import {texture,uniform} from 'three/tsl';import {paintMat} from './ground.js';
const {sin,cos,abs,min,max,hypot,floor,PI,atan2}=Math,hs=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)};

// ---------- what stands where ----------
export const LIMIT=[110,90,60,60,50,50,40,30,30];
// name, colour: 1 blue, 0 brown. WAY: x, z, heading of the driver in degrees, then rows 4 x name + arrow (0 ahead, 1 left, 3 right). Made by tools/signroute.mjs: who follows the arrows gets there on legal ways
const TO=[['HOSPITAL',1],['KEK LOK TONG',0],['SAM POH TONG',0],['PERAK TONG',0],['GUNUNG LANG',0],['MUZIUM DARUL RIDZUAN',0],['STESEN KERETAPI',1]];
export const WAY=/*WAY*/[[803,-2470,-13,0],[632,-1737,-6,1,20,24],[620,-1614,4,1],[633,-1535,24,0],[1518,-732,59,1],[-137,959,128,0,24],[305,425,80,1],[494,-67,165,0],[1086,16,74,1],[1408,-430,68,0],[2307,865,-119,0],[1954,665,-122,0],[1726,595,-92,1,25],[1135,422,-106,0,24],[1051,398,-106,3,23],[1252,-269,146,0,20],[3600,-2059,-75,1],[3473,-1639,-4,3],[3481,-1570,-72,0],[2990,-1371,-28,0],[2877,-1135,-13,3],[2199,-850,-44,0],[4448,-348,-69,3],[4286,-573,-126,1],[3525,-453,-98,0],[2806,-431,-107,0],[2346,-697,-119,0],[-638,-725,44,0,24],[-365,-419,29,1],[-312,-386,160,3],[309,-517,81,0],[310,-385,-42,1],[1142,272,-14,3,23],[2250,-740,-147,0,16],[557,-3,166,1,21,25],[986,1323,171,0,25],[1118,969,145,1],[1018,759,-140,1],[1110,59,165,0],[4120,2420,37,4,8],[4467,3065,17,5,8],[5119,3248,78,4],[5729,3024,151,7],[4482,3139,118,4,11],[5205,146,-15,5,8],[6011,1131,-2,4],[6005,2154,-7,4],[5770,2969,-29,5],[3500,1951,44,4,8],[2583,2189,91,4,8],[3164,2178,86,4,8],[3549,2030,137,7,11],[2279,834,61,8],[4482,3353,-3,9],[4889,545,-48,8],[3653,1950,-48,9],[1279,2192,90,8],[1813,2181,92,8],[1618,-3981,-47,15],[1975,-4348,139,12],[2279,-4788,132,12],[762,-2357,167,12,16],[1720,-4094,132,12],[4620,-3798,7,15],[4622,-3764,-83,15],[3822,-5591,-127,12],[3559,-5790,-127,13],[5252,-2465,-147,13,16],[4822,-2749,-84,12],[4702,-2952,-172,13],[1659,-3901,22,17],[213,-281,154,19,23],[569,-1301,175,16],[1583,-3968,135,19],[521,-170,160,16],[4683,-3241,5,16],[4733,-2829,10,17],[4796,-2754,97,17],[3053,-3499,-119,17],[-1393,-2990,-24,17],[-127,-968,167,16,20],[135,-1407,145,19,23],[489,-1506,115,16],[1621,-725,-68,16,20,25],[1478,-684,-133,16,20],[970,-1193,-108,16,20],[781,-1259,-124,17,21],[62,645,152,20,24],[-4,438,-162,20,24],[259,-339,137,23],[503,-258,68,21],[773,-1097,164,20],[648,-1314,-59,21],[1310,470,-111,20],[-942,-998,57,20],[-429,-500,43,21],[586,-1520,84,23],[307,-329,-132,20],[279,-355,-133,23],[1009,422,165,20],[432,-710,-11,24],[-603,1269,117,24],[641,283,-105,24],[55,315,-16,27],[51,321,-102,27],[1903,612,-76,25],[-1144,-1115,59,24],[-322,-274,10,24],[-28,425,84,24],[1111,380,-15,27],[1214,17,-16,24],[366,-299,-109,24],[431,986,-137,24]]/*END*/;
// federal route numbers. 1 runs through Ipoh from Kuala Kangsar to Gopeng, 5 leaves it by Jalan Lahat
const ROUTE=[[/^Jalan (Kuala Kangsar|Raja Doktor Nazrin Shah)$/,'r1'],[/^Jalan Lahat$/,'r5']];
const SCHOOL=/^(sk|smk|sjk|sjkc|smjk|s\.m\.j\.k|sek\.?|sekolah)\b/i,TEACH=/elementary_school|high_school|middle_school/;

// ---------- the printed sheet, 1024 x 1024 ----------
const CELL={v110:[0,0],v90:[152,0],v60:[304,0],v50:[456,0],v40:[608,0],v30:[760,0],left:[0,152],give:[152,152],kids:[304,152],round:[456,152],r1:[608,152],r5:[760,152],chev:[0,304,224,150],haz:[232,304,60,150],bus:[300,304,110,150],sch:[418,304,250,96],grey:[912,0,40,40],
  up1:[700,470,84,84],up0:[700,560,84,84],A:[0,820,80,200],AL:[90,820,110,200],L:[210,820,110,200],BAS:[330,820,200,200],W:[560,830,180,180]};
TO.forEach((t,i)=>CELL['t'+i]=[i%2*340+(i%2?0:0),470+(i>>1)*86,336,84]);
function sheet(){const K=globalThis.matchMedia?.('(pointer:coarse)').matches?.5:1,c=document.createElement('canvas');c.width=c.height=1024*K;const x=c.getContext('2d');x.scale(K,K);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  const RED='#c4161c',BL='#0b4ea2',YE='#f7b500',WH='#f6f4ec',INK='#111',tx=(t,X,Y,s,col,w,b=700)=>{x.fillStyle=col;x.font= $t`${b} ${s}px "Noto Sans",Arial,sans-serif`;x.fillText(t,X,Y,w)},at=(k,bg,f)=>{const[X,Y,w=150,h=150]=CELL[k];x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}f(w,h);x.restore()},
    disc=(r,c)=>{x.fillStyle=c;x.beginPath();x.arc(75,75,r,0,7);x.fill()},fil=(c,P)=>{x.fillStyle=c;x.beginPath();P.forEach(([a,b])=>x.lineTo(a,b));x.closePath();x.fill()},
    dia=f=>{fil(YE,[[75,9],[141,75],[75,141],[9,75]]);x.fillStyle=x.strokeStyle=INK;f()};
  // speed: red ring, black figures, km/j under them
  for(const v of[110,90,60,50,40,30])at('v'+v,RED,()=>{disc(57,WH);tx(v,75,66,v>99?50:60,INK,92);tx('km/j',75,104,18,INK,60)});
  // blue disc, arrow down to the left: pass on this side
  at('left',BL,()=>{x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(75,75,69,0,7);x.stroke();x.save();x.translate(75,75);x.rotate(-PI*.75);fil('#fff',[[0,-48],[27,-14],[10,-14],[10,46],[-10,46],[-10,-14],[-27,-14]]);x.restore()});
  at('give',RED,()=>{fil(WH,[[31,32],[119,32],[75,109]]);tx('BERI',75,45,14,INK,44);tx('LALUAN',75,60,13,INK,40)});
  const kid=(X,Y,k,m)=>{x.save();x.translate(X,Y);x.scale(k*m,k);x.beginPath();x.arc(2,-27,7,0,7);x.fill();x.lineCap='round';x.lineWidth=9;x.beginPath();x.moveTo(0,-14);x.lineTo(-3,5);x.stroke();x.lineWidth=5.5;x.beginPath();x.moveTo(-3,5);x.lineTo(9,15);x.lineTo(6,28);x.moveTo(-3,5);x.lineTo(-9,18);x.lineTo(-19,24);x.moveTo(0,-14);x.lineTo(13,-4);x.moveTo(0,-14);x.lineTo(-12,-3);x.stroke();x.restore()};
  at('kids',INK,()=>dia(()=>{kid(58,78,1.05,1);kid(95,84,.85,1);x.fillRect(40,60,9,15)}));
  // roundabout ahead: three arrows that run clockwise
  at('round',INK,()=>dia(()=>{x.lineWidth=9;for(let i=0;i<3;i++){const a=i*PI*2/3-PI/2;x.beginPath();x.arc(75,75,27,a+.25,a+1.55);x.stroke();const e=a+1.62,X=75+27*cos(e),Y=75+27*sin(e);x.save();x.translate(X,Y);x.rotate(e+PI);fil(INK,[[-14,3],[14,3],[0,-17]].map(([u,v])=>[u,v]));x.restore()}}));
  for(const n of[1,5])at('r'+n,INK,()=>{fil('#f7c600',[0,1,2,3,4,5].map(i=>[75+66*cos(i*PI/3+PI/6),75+66*sin(i*PI/3+PI/6)]));tx(n,75,79,84,INK,90)});
  at('chev',YE,(w,h)=>{for(let i=0;i<2;i++)fil(INK,[[i*112+62,12],[i*112+106,12],[i*112+54,75],[i*112+106,138],[i*112+62,138],[i*112+10,75]])});
  at('haz',YE,(w,h)=>{for(let i=-1;i<5;i++)fil(INK,[[0,i*48],[60,i*48+40],[60,i*48+64],[0,i*48+24]])});
  at('bus',BL,(w,h)=>{x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#fff';x.fillRect(24,24,62,56);x.fillStyle=BL;x.fillRect(30,31,50,24);x.fillRect(53,31,4,24);x.fillStyle='#fff';x.fillRect(30,80,12,9);x.fillRect(68,80,12,9);x.fillStyle=BL;x.beginPath();x.arc(35,68,4,0,7);x.arc(75,68,4,0,7);x.fill();tx('BAS',55,116,34,'#fff',80)});
  at('sch',YE,(w,h)=>{x.strokeStyle=INK;x.lineWidth=5;x.strokeRect(6,6,w-12,h-12);tx('KAWASAN',w/2,32,30,INK,220);tx('SEKOLAH',w/2,65,32,INK,220)});
  at('grey','#8b8e90',()=>{});
  TO.forEach(([t,b],i)=>at('t'+i,b?BL:'#6a3a1c',(w,h)=>{x.textAlign='left';let X=16;if(!i){x.fillStyle='#fff';x.fillRect(14,16,52,52);tx('H',25,44,46,RED,40);X=82}tx(t,X,44,40,'#fff',w-X-10);x.textAlign='center'}));
  for(const b of[1,0])at($c(["up",0],b),b?BL:'#6a3a1c',()=>fil('#fff',[[42,10],[70,42],[51,42],[51,76],[33,76],[33,42],[14,42]]));
  // paint on the road, seen from above by the one who drives up the picture. Bare gaps where tyres ran
  const ar=(P,k)=>at(k,0,()=>{for(const q of P)fil('#fff',q)}),up=X=>[[X,4],[X+24,78],[X+9,78],[X+9,196],[X-9,196],[X-9,78],[X-24,78]];
  ar([up(40)],'A');ar([up(80),[[72,150],[72,128],[40,96],[40,118],[4,86],[40,30],[40,62],[72,104]]],'AL');ar([[[90,196],[72,196],[72,112],[40,92],[40,124],[4,76],[40,26],[40,60],[90,92]]],'L');
  at('BAS',0,()=>{x.save();x.scale(1,2.1);tx('BAS',100,50,84,'#fff',190,800);x.restore()});at('W','#fff',()=>{});
  x.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){const a=hs(i,1),b=hs(i,2),r=hs(i,3);x.fillStyle= $t`rgba(0,0,0,${.15+.6*hs(i,4)})`;x.beginPath();x.ellipse(a*760,832+b*180,1+r*r*7,1+r*3,a*6,0,7);x.fill()}x.globalCompositeOperation='source-over';
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}

// ---------- geometry ----------
const uvOf=(k,u,v)=>{const[X,Y,w=150,h=150]=CELL[k];return[(X+u*w)/1024,1-(Y+(1-v)*h)/1024]},GREY=uvOf('grey',.5,.5);
const RING=(n,a0)=>[...Array(n)].map((_,i)=>[cos(a0+i*PI*2/n),sin(a0+i*PI*2/n)]),SHAPE={disc:RING(24,0),dia:RING(4,0),hex:RING(6,PI/6),tri:[[-1,.75],[0,-.98],[1,.75]],box:[[-1,-1],[1,-1],[1,1],[-1,1]]};
class Mesh{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  add(P,n,U,c){const b=this.p.length/3;P.forEach((q,i)=>{this.p.push(...q);this.n.push(...n);this.u.push(...(U[0].length?U[i]:U));if(c)this.c.push(...c)});for(let i=1;i<P.length-1;i++)this.i.push(b,b+i,b+i+1)}}
/** a face of the sheet on a post at x,y,z that looks along ry: middle [u,v] beside and above the foot, half sizes a,b, shape, picture; turn = quarter turns of the picture */
function face(M,x,y,z,ry,u,v,a,b,shape,k,turn=0){const c=cos(ry),s=sin(ry),S=SHAPE[shape],at=(X,Y,w)=>[x+c*(u+X*a)+s*w,y+v+Y*b,z-s*(u+X*a)+c*w],R=[[1,0],[0,1],[-1,0],[0,-1]][turn],q=([X,Y])=>{const X2=X*R[0]+Y*R[1],Y2=Y*R[0]-X*R[1];return uvOf(k,.5+X2*.497,.5+Y2*.497)};
  // counter-clockwise from the front; the triangle stands on its tip and is listed the other way round
  const L=shape=='tri'?[S[0],S[1],S[2]]:S;M.add(L.map(p=>at(p[0],p[1],.052)),[s,0,c],L.map(q));M.add([...L].reverse().map(p=>at(p[0],p[1],.036)),[-s,0,-c],GREY);
  L.forEach((p,i)=>{const r=L[(i+1)%L.length],dx=(r[0]-p[0])*a,dy=(r[1]-p[1])*b,l=hypot(dx,dy)||1,nx=dy/l,ny=-dx/l;M.add([at(p[0],p[1],.036),at(r[0],r[1],.036),at(r[0],r[1],.052),at(p[0],p[1],.052)],[c*nx,ny,-s*nx],GREY)})}
function pole(M,x,y,z,h,r=.03){for(let i=0;i<7;i++){const a=i/7*PI*2,b=(i+1)/7*PI*2,m=(a+b)/2,q=(t,e)=>[x+cos(t)*r,y+e,z+sin(t)*r];M.add([q(a,h),q(b,h),q(b,-.12),q(a,-.12)],[cos(m),0,sin(m)],GREY)}M.add([...Array(7)].map((_,i)=>[x+cos(-i/7*PI*2)*r,y+h,z+sin(-i/7*PI*2)*r]),[0,1,0],GREY)}

let root=null,mats=null,post=null,skin=null,due=false;const live=new Map();
/** once, by world.js. night = its uniform 0..1: the faces throw light back in the dark, as real ones do before headlamps */
export function init(scene,night=uniform(0)){const t=sheet(),a=new T.MeshStandardNodeMaterial({map:t,roughness:.5,metalness:0});a.emissiveNode=texture(t).rgb.mul(night).mul(.09);
  const b=paintMat({map:t,vertexColors:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});mats=[a,b];root=new T.Group();root.name='signs';scene.add(root);
  const mk=m=>{const o=new T.Mesh(new T.BufferGeometry(),m);o.frustumCulled=false;o.visible=false;o.receiveShadow=true;root.add(o);return o};post=mk(a);post.castShadow=true;skin=mk(b);skin.renderOrder=3;return root}
function build(){due=false;[[post,'P'],[skin,'S']].forEach(([o,k])=>{let nv=0,ni=0;for(const l of live.values()){nv+=l[k].p.length/3;ni+=l[k].i.length}o.visible=ni>0;const g=new T.BufferGeometry();if(ni){const A=k=='S'?{p:3,n:3,u:2,c:3}:{p:3,n:3,u:2},N={p:'position',n:'normal',u:'uv',c:'color'},I=new Uint32Array(ni);for(const q in A){const a=new Float32Array(nv*A[q]);let i=0;for(const l of live.values()){a.set(l[k][q],i);i+=l[k][q].length}g.setAttribute(N[q],new T.BufferAttribute(a,A[q]))}
    let j=0,b=0;for(const l of live.values()){for(const i of l[k].i)I[j++]=i+b;b+=l[k].p.length/3}g.setIndex(new T.BufferAttribute(I,1))}const old=o.geometry;o.geometry=g;old.dispose()})}
const later=()=>{if(!due){due=true;setTimeout(()=>due&&root&&build(),0)}};
/** everything that stands now, for tests: [kind, x, z, heading of its face] */
export const standing=()=>[...live.values()].flatMap(l=>l.L);
export const painted=()=>[...live.values()].flatMap(l=>l.D);

/** squares that were built before this file was here (it comes after the title screen): one by one, a little apart */
export async function late(Q){for(const[st,o]of Q.splice(0)){const n=st.userData.solid.length,it=signSteps(st,o);do await new Promise(r=>setTimeout(r,8));while(st.parent&&!it.next().done);o.trees?.push(...st.userData.solid.slice(n))}}

/** After street.js has furnished a square: puts its signs there. st = the group from streetSteps (its solid list grows), o = what streetSteps got and pts = the mapped places round here [{x,z,n,c}] */
export function*signSteps(st,o){if(!root)return;const{ox,oz,size:C,H,near}=o,P=new Mesh(),S=new Mesh(),L=[],D=[],solid=st.userData.solid,items=k=>st.userData.items.find(q=>q[0]==k)?.[1]||[],inC=(x,z)=>x>=ox&&x<ox+C&&z>=oz&&z<oz+C;
  const roads=[...new Set(o.roads.map(q=>q[0]))].filter(r=>r.c<9),AR=new Map(),arcs=r=>{let a=AR.get(r);if(!a){a=[0];for(let i=1;i<r.p.length/2;i++)a.push(a[i-1]+hypot(r.p[2*i]-r.p[2*i-2],r.p[2*i+1]-r.p[2*i-1]));AR.set(r,a)}return a};
  // point s metres along a street with the direction of travel, d -1: against the drawing
  const at=(r,s,d=1)=>{const A=arcs(r),n=A.length;if(s<0||s>A[n-1])return null;let i=0;while(i<n-2&&A[i+1]<s)i++;const l=A[i+1]-A[i]||1,dx=(r.p[2*i+2]-r.p[2*i])/l,dz=(r.p[2*i+3]-r.p[2*i+1])/l,t=s-A[i];return[r.p[2*i]+dx*t,r.p[2*i+1]+dz*t,dx*d,dz*d]};
  const B=o.buildings.filter(b=>b.x1>ox-3&&b.x0<ox+C+3&&b.z1>oz-3&&b.z0<oz+C+3),sd=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v+1e-9)));return hypot(x-a-u*t,z-b-v*t)};
  const wall=(x,z)=>{let m=3;for(const b of B){if(x<b.x0-m||x>b.x1+m||z<b.z0-m||z>b.z1+m)continue;const p=b.p,n=p.length/2;let c=false;for(let i=0,j=n-1;i<n;j=i++){const X=p[2*i],Z=p[2*i+1],U=p[2*j],V=p[2*j+1];if(Z>z!=V>z&&x<(U-X)*(z-Z)/(V-Z)+X)c=!c;m=min(m,sd(x,z,X,Z,U,V))}if(c)return 0}return m};
  // The rule for every post: off all roads and footpaths, close to the kerb, and 1.2 m free behind it to walk past
  const free=(x,z,r,room=1.2,far=1.6)=>{if(!inC(x,z))return false;const e=near(x,z,4);if(e<r+.24||e>far||wall(x,z)<room+r||o.water?.(x,z)||o.blocked?.(x,z))return false;
    for(const t of o.avoid||[])if(abs(t[0]-x)<3&&hypot(t[0]-x,t[1]-z)<t[2]+r+.3)return false;
    for(const t of solid)if(abs(t[0]-x)<3&&abs(t[1]-z)<3){const d=hypot(t[0]-x,t[1]-z)-t[2]-r;if(d<.35||d<1.2&&near(t[0],t[1],4)>e+.45)return false}return true};
  const y=(x,z)=>H(x,z)+.055,stand=(k,x,z,ry,f,h=2.8,r=.03,room)=>{if(!free(x,z,r+.03,room))return false;solid.push([x,z,r+.03]);pole(P,x,y(x,z),z,h,r);f((u,v,a,b,s,c,t)=>face(P,x,y(x,z),z,ry,u,v,a,b,s,c,t));L.push([k,x,z,ry]);return true};
  // left of the one who drives through point p, looking at him
  const beside=(k,r,p,off,f,h,rad,room)=>p&&stand(k,p[0]+p[3]*(r.w+off),p[1]-p[2]*(r.w+off),atan2(-p[2],-p[3]),f,h,rad,room);
  const disc=k=>q=>q(0,2.42,.3,.3,'disc',k),faceOff=(k,x,z,m)=>L.some(l=>l[0]==k&&hypot(l[1]-x,l[2]-z)<m);
  // paint: middle p, direction of travel (dx,dz), half width, half length, picture, colour. In pieces of 2 m, so it lies on the land
  const WH=[.70,.69,.64],YE=[.72,.42,.05],lay=(r,x,z,dx,dz,a,b,k,col,flip)=>{const up=.114+(17-r.c)*.0035,n=max(1,Math.ceil(b)),e=flip?-1:1;for(let i=0;i<n;i++){const v0=-b+2*b*i/n,v1=-b+2*b*(i+1)/n,q=(u,v)=>{const X=x-dz*u+dx*v,Z=z+dx*u+dz*v;return[X,H(X,Z)+up,Z]};S.add([q(-a,v0),q(a,v0),q(a,v1),q(-a,v1)],[0,1,0],[[-a,v0],[a,v0],[a,v1],[-a,v1]].map(([u,v])=>uvOf(k,k=='W'?.05+.9*hs(floor(x*3+u),1)*.4+(u+a)/(2*a+3)*.5:.5+u/a*.5*e,k=='W'?.05+(v+b)/(2*b+3)*.9:.5+v/b*.5)),col)}};
  yield;
  // ---------- junctions ----------
  const J=new Map(),key=(x,z)=>Math.round(x*2)*100003+Math.round(z*2);for(const r of roads)for(let i=0;i<r.p.length/2;i++){const x=r.p[2*i],z=r.p[2*i+1];if(x<ox-60||x>ox+C+60||z<oz-60||z>oz+C+60)continue;const k=key(x,z);let j=J.get(k);if(!j)J.set(k,j={x,z,a:[]});for(const d of[-1,1])if(r.p[2*(i+d)]!==undefined)j.a.push({r,i,d})}
  const K=[...J.values()].filter(j=>j.a.length>2),nearK=(x,z,m)=>K.some(j=>abs(j.x-x)<m+6&&hypot(j.x-x,j.z-z)<m+max(...j.a.map(a=>a.r.w))),arm=(a,s)=>{const p=at(a.r,arcs(a.r)[a.i]+a.d*s,a.d);return p},len=a=>a.d>0?arcs(a.r).at(-1)-arcs(a.r)[a.i]:arcs(a.r)[a.i],ring=r=>r.f&4&&/^Bulatan /.test(r.n||'');
  const sig=items('signal'),ps=items('psign'),sigs=[],signs=[];for(let i=0;i<sig.length;i+=8)sigs.push([sig[i],sig[i+2],sig[i+3]]);for(let i=0;i<ps.length;i+=8)signs.push([ps[i],ps[i+2],ps[i+6]]);
  let nj=0;for(const j of K){if(j.x<ox-30||j.x>ox+C+30||j.z<oz-30||j.z>oz+C+30)continue;if(++nj%6==0)yield;const rnd=j.a.filter(a=>ring(a.r)),lit=sigs.some(s=>hypot(s[0]-j.x,s[1]-j.z)<24);
    for(const a of j.a){const r=a.r;if(r.c>6||ring(r)||r.f&4&&a.d>0)continue;const wo=max(...j.a.filter(b=>b.r!==r).map(b=>b.r.w),r.w*.7),l=len(a),p=arm(a,wo+1.9),go=q=>q&&[q[0],q[1],-q[2],-q[3]];if(!p)continue;
      const line=(s,b,n)=>{const q=go(arm(a,s));if(!q||!inC(q[0],q[1]))return;const u0=r.f&4?-r.w+.35:.12,w=r.w-.35-u0;for(let i=0;i<n;i++){const u=u0+w*(i+.5)/n,h=n>1?w/n*.3:w/2;lay(r,q[0]+q[3]*u,q[1]-q[2]*u,q[2],q[3],h,b,'W',WH)}};
      if(rnd.length){// into a roundabout: triangle, double broken line, the warning further back, the black and yellow board opposite
        if(l>12){beside('give',r,go(p),.5,q=>q(0,2.4,.38,.38,'tri','give'));line(wo+.75,.1,5);line(wo+1.1,.1,5)}
        const w=l>60&&arm(a,wo+44);if(w&&!nearK(w[0],w[1],8))beside('round',r,go(w),.5,q=>q(0,2.42,.42,.42,'dia','round'));
        const t=rnd.find(b=>b.d>0)||rnd[0],e=arm(t,.5);if(e){const f=t.d>0?1:-1,X=j.x-e[3]*f*(t.r.w+1.3),Z=j.z+e[2]*f*(t.r.w+1.3);if(!faceOff('chev',X,Z,9))stand('chev',X,Z,atan2(p[2],p[3]),q=>{q(-.45,1.05,.45,.3,'box','chev');q(.45,1.05,.45,.3,'box','chev')},1.3,.03,1)}continue}
      if(lit||r.c<5||l<22)continue;const stop=signs.some(s=>s[2]==101&&hypot(s[0]-p[0],s[1]-p[1])<r.w+3);
      if(stop){line(wo+.7,.15,1);D.push(['stop',p[0],p[1]]);continue}
      if(!j.a.some(b=>b.r!==r&&b.r.c<r.c&&b.r.c<6)||hs(j.x,j.z*1.3)>.62)continue;if(beside('give',r,go(p),.5,q=>q(0,2.4,.34,.34,'tri','give'))){line(wo+.6,.1,4);line(wo+.95,.1,4)}}
    // a street splits round an island: pass on the left
    if(j.a.length<5){const two=j.a.find(a=>!(a.r.f&4)&&a.r.c<6),out=j.a.find(a=>a.r.f&4&&a.d>0),inn=j.a.find(a=>a.r.f&4&&a.d<0);if(two&&out&&inn&&out.r.n==two.r.n&&inn.r.n==two.r.n&&two.r.n)for(let s=5;s<46;s+=2){const b=arm(out,s),c=arm(inn,s);if(!b||!c)break;const g=hypot(b[0]-c[0],b[1]-c[1])/2-max(out.r.w,inn.r.w);if(b[2]*c[2]+b[3]*c[3]<.4)break;if(g<.45)continue;const x=(b[0]+c[0])/2,z=(b[1]+c[1])/2,t=atan2(j.x-x,j.z-z);if(stand('left',x,z,t,q=>{q(0,1.75,.3,.3,'disc','left');q(0,1.02,.1,.32,'box','haz')},2.1,.03,.5))break}}}
  yield;
  // ---------- lane arrows on one-way streets with two lanes, before the lights ----------
  const bays=(st.userData.bay||[]).flatMap(b=>b.P.map(q=>q[1])); // no arrow over parking bays
  for(const[x,z,ry]of sigs){const dx=sin(ry),dz=cos(ry);let b=null,m=1.6;for(const r of roads){if(!(r.f&4)||r.c>5)continue;const A=arcs(r);for(let i=0;i<A.length-1;i++){const e=abs(sd(x,z,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3])-r.w-.62),l=A[i+1]-A[i]||1,ux=(r.p[2*i+2]-r.p[2*i])/l,uz=(r.p[2*i+3]-r.p[2*i+1])/l;if(e<m&&-(ux*dx+uz*dz)>.85){m=e;b=[r,A[i]+(x-r.p[2*i])*ux+(z-r.p[2*i+1])*uz]}}}
    if(!b)continue;const[r,s]=b,p=at(r,max(0,s));let T0=0;for(const j of K){const f=(j.x-p[0])*p[2]+(j.z-p[1])*p[3];if(f<0||hypot(j.x-p[0],j.z-p[1])>19)continue;for(const a of j.a){if(a.r.c>7||a.r.f&4&&a.d<0)continue;const q=arm(a,min(9,len(a)));if(!q)continue;const t=atan2(p[2]*q[3]-p[3]*q[2],p[2]*q[2]+p[3]*q[3]);if(abs(t)<.6)T0|=1;else if(t<-.9&&t>-2.4)T0|=2;else if(t>.9&&t<2.4)T0|=4}}
    // z runs south, so a turn to the left has a negative angle here
    const L1=T0&2?T0&1?['AL',0]:['L',0]:['A',0],R1=T0&4?T0&1?['AL',1]:['L',1]:['A',0];if(!T0)continue;for(const g of[7.5,24]){const q=at(r,s-g);if(!q||!inC(q[0],q[1])||g>8&&nearK(q[0],q[1],5)||bays.some(b=>hypot(b[0]-q[0],b[1]-q[1])<r.w+5))continue;for(const[e,[k,f]]of[[1,L1],[-1,R1]])lay(r,q[0]+q[3]*e*r.w/2,q[1]-q[2]*e*r.w/2,q[2],q[3],k=='A'?.42:.58,2.1,k,WH,f);D.push(['arrow',q[0],q[1],T0])}}
  // ---------- bus stops: the post with the sign, a yellow box on the road before the shelter ----------
  {const a=items('shelter');for(let i=0;i<a.length;i+=8){const x=a[i],z=a[i+2],nx=sin(a[i+3]),nz=cos(a[i+3]),hx=nz,hz=-nx;let r=null,m=4;for(const q of roads)if(q.c>1&&q.c<5)for(let k=0;k<q.p.length/2-1;k++){const e=abs(sd(x,z,q.p[2*k],q.p[2*k+1],q.p[2*k+2],q.p[2*k+3])-q.w-1.35);if(e<m){m=e;r=q;r.dot_=(q.p[2*k+2]-q.p[2*k])*hx+(q.p[2*k+3]-q.p[2*k+1])*hz}}
      if(!r||m>.4)continue;const no=r.f&4&&r.dot_<0;delete r.dot_;if(no)continue; // buses open on the left: nothing on the wrong side of a one-way street
      for(const e of[-3.95,-4.6,3.95,4.6])if(stand('bus',x+hx*e+nx*.8,z+hz*e+nz*.8,atan2(-hx,-hz),q=>q(0,2.35,.26,.355,'box','bus')))break;
      if(r.f&4&&r.c==4)continue;const X=x+nx*2.72,Z=z+nz*2.72,E=[-6.5,0,6.5].map(e=>[X+hx*e,Z+hz*e]);if(!inC(X,Z)||E.some(q=>nearK(q[0],q[1],7)||near(q[0]+nx*-1.2,q[1]+nz*-1.2,3)>.35))continue;
      for(const e of[-1.2,1.2])lay(r,X+nx*e,Z+nz*e,hx,hz,.06,6.5,'W',YE);for(const e of[-6.5,6.5])lay(r,X+hx*e,Z+hz*e,hx,hz,1.26,.06,'W',YE);lay(r,X,Z,hx,hz,.85,1.7,'BAS',YE);D.push(['bus',X,Z])}}
  yield;
  // ---------- schools: children, and 30 for the time of the school run (being made law, October 2026) ----------
  const zone=[],seen=[];for(const q of(o.pts||[]).filter(q=>(TEACH.test(q.c)||SCHOOL.test(q.n||''))&&q.x>ox-200&&q.x<ox+C+200&&q.z>oz-200&&q.z<oz+C+200).sort((a,b)=>a.x-b.x)){if(seen.some(s=>hypot(s.x-q.x,s.z-q.z)<220))continue;let b=null,m=130;for(const r of roads){if(r.c<2||r.c>6||arcs(r).at(-1)<60)continue;for(let i=0;i<r.p.length/2-1;i++){const e=sd(q.x,q.z,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3])+(r.c>5?35:0);if(e<m){m=e;b=[r,i]}}}
    if(!b)continue;seen.push(q);const[r,i]=b,A=arcs(r),l=A[i+1]-A[i]||1,s=A[i]+max(0,min(l,((q.x-r.p[2*i])*(r.p[2*i+2]-r.p[2*i])+(q.z-r.p[2*i+1])*(r.p[2*i+3]-r.p[2*i+1]))/l)),c=at(r,s);zone.push([c[0],c[1]]);
    for(const d of r.f&4?[1]:[1,-1]){const put=(k,g,f)=>{for(const e of[g,g+5,g-5,g+11,g-11,g+17]){const S0=s-d*e;if(S0>5&&S0<A.at(-1)-5){const p=at(r,S0,d);if(!nearK(p[0],p[1],3)&&beside(k,r,p,.5,f))return}}};put('kids',72,q=>{q(0,2.5,.4,.4,'dia','kids');q(0,1.86,.36,.138,'box','sch')});put('v30',46,disc('v30'))}}
  // ---------- speed limits and route numbers ----------
  let nr=0;for(const r of roads){if(r.c>5||ring(r))continue;if(++nr%12==0)yield;const n=arcs(r).at(-1);if(n<90)continue;const v=LIMIT[r.c],rt=ROUTE.find(q=>q[0].test(r.n||''))?.[1];
    for(const d of r.f&4?[1]:[1,-1])for(let k=0;45+k*420<n-30;k++){const s=45+k*420,g=hs(r.p[0]+k*3.7,r.p[1]+d);const p=q=>at(r,d>0?q:n-q,d);let a=p(s);if(!a)continue;
      // 90 on the federal road stands outside the town only: which number stands inside is not known
      if(g<(r.c<4?.75:.4)&&!(r.c==1&&hypot(a[0]-800,a[1]-100)<4200)&&!zone.some(q=>hypot(q[0]-a[0],q[1]-a[1])<150))for(const e of[0,6,-6,12]){a=p(s+e);if(a&&!nearK(a[0],a[1],4)&&!faceOff('v'+v,a[0],a[1],110)&&beside('v'+v,r,a,.5,disc('v'+v)))break}
      if(rt&&r.c<3&&g<.6)for(const e of[22,30,38]){a=p(s+e);if(a&&!nearK(a[0],a[1],4)&&!faceOff(rt,a[0],a[1],200)&&beside(rt,r,a,.5,q=>q(0,2.3,.27,.27,'hex',rt),2.6))break}}}
  yield;
  // ---------- boards to places ----------
  for(const[x,z,deg,...rows]of WAY){if(!inC(x,z))continue;const h=deg*PI/180,hx=sin(h),hz=cos(h);let w=3,m=6;for(const r of roads)for(let i=0;i<r.p.length/2-1;i++){const e=sd(x,z,r.p[2*i],r.p[2*i+1],r.p[2*i+2],r.p[2*i+3]);if(e<m){m=e;w=r.w}}
    const N=rows.length,top=2.3+N*.31;let ok=false;for(const s of[0,-5,5,-10,-15,9,-20,14]){if(ok)break;for(const e of[.5,.85,1.25]){const X=x+hx*s+hz*(w+e),Z=z+hz*s-hx*(w+e),ed=near(X,Z,4);if(ed>1.6)continue;
      // the board reaches away from the road, over the heads of those who walk
      if(ok=stand('way',X,Z,atan2(-hx,-hz),q=>rows.forEach((c,i)=>{const t=c>>2,a=c&3,v=top-.155-i*.31,f=a==1;q(f?-1.37:.22,v,.15,.15,'box',$c(["up",0],TO[t][1]),a);q(f?-.52:-.63,v,.7,.15,'box','t'+t)}),top,.045,1.75))break}}}
  if(!L.length&&!S.i.length)return;const g=new T.BufferGeometry(),hold=new T.Mesh(g);hold.visible=false;hold.name='signhold';st.add(hold);live.set(g,{P,S,L,D});g.addEventListener('dispose',()=>{live.delete(g);later()});later()}
