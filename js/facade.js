// Real facade geometry for buildings near the player: shophouse bays with a five-foot way, houses, flats, offices.
// Everything is written into one vertex format and drawn with one material, one mesh per 50 m cell.
import {once as still,LITE} from './lite.js';import {surface as picture} from './surface.js';import * as T from 'three';
import {dFdx,dFdy,exp,Fn,If,Discard,screenCoordinate,uniform,texture,attribute,property,array,select,float,int,vec2,vec3,vec4,mix,step,smoothstep,fract,floor,abs,min,max,sin,cos,pow,mod,dot,cross,normalize,length,clamp,fwidth,reflect,positionWorld,cameraPosition,cameraViewMatrix,normalViewGeometry,normalWorldGeometry} from 'three/tsl';
import {U,H,hash} from './world.js';
import {ordinary} from './ordinary.js';
import {shophouse} from './shophouse.js';
import {shopPre,shopShade,loadShopArt} from './shopmat.js';
export const PL=0,CO=1,TI=2,LO=3,GL=4,RS=5,TL=6,ME=7,VE=8,GO=9,EM=10,CA=11,AC=12,AT=13,DK=14,BO=15,KERB=16,PAVE=17,GH=18,RT=19;
const fr=x=>x-Math.floor(x);
// ------- shader kit shared with world.js -------
import {fb,fb2,ns} from './noise.js';export {fb,fb2,ns};
export const h1=n=>fract(sin(float(n).mul(127.1)).mul(43758.5453)),h2=p=>fract(sin(dot(p,vec2(127.1,311.7))).mul(43758.5453));
export const paint=c=>c.mul(c).mul(c.mul(.35).add(.55)).add(c.mul(.10)); // picked colour to albedo
// Standard material whose colour function also fills roughness, metalness, glow, bump (world space) and occlusion: fn({r,m,e,n,ao})
export function surface(opts,fn){const m=new T.MeshStandardNodeMaterial(opts),o={r:property('float','sR'),m:property('float','sM'),e:property('vec3','sE'),n:property('vec3','sN'),ao:property('float','sA')};
  m.colorNode=Fn(()=>{o.r.assign(opts.roughness??.9);o.m.assign(0);o.e.assign(vec3(0));o.n.assign(vec3(0));o.ao.assign(1);return vec4(fn(o),1)})();
  m.roughnessNode=o.r;m.metalnessNode=o.m;m.emissiveNode=o.e;m.aoNode=o.ao;m.normalNode=normalize(normalViewGeometry.add(cameraViewMatrix.mul(vec4(o.n,0)).xyz));return m}
// ------- surface texture sets -------
// setSurface('plaster'|'concrete',{map,detailMap,mean,scale,strength}): tiling colour map, and a detail map with the normal in red and green
// and roughness in blue. mean = the map's average linear colour, scale = metres per tile. Until a set arrives the shader uses its own noise. Colour works around that mean,
// so paint colours survive.
const px=(srgb,...c)=>{const t=new T.DataTexture(new Uint8Array(c),1,1);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};
const mk=()=>({c:texture(px(1,255,255,255,255)),n:texture(px(0,128,128,220,255)),mean:uniform(new T.Color(1,1,1)),scale:uniform(2),bump:uniform(0)}),SETS={plaster:mk(),concrete:mk()};
export function setSurface(kind,{map,detailMap,mean=[1,1,1],scale=2,strength=1}={}){const s=SETS[kind];for(const t of[map,detailMap])if(t){t.wrapS=t.wrapT=T.RepeatWrapping}
  if(map){map.colorSpace=T.SRGBColorSpace;s.c.value=map;s.mean.value.setRGB(...mean)}
  if(detailMap)s.n.value=detailMap;s.scale.value=scale;s.bump.value=detailMap?strength:0}
export async function loadSurfaces(){const art=loadShopArt();await Promise.all([['plaster',3.4,.9,[.634,.5,.358]],['concrete',3,.8,[.078,.059,.037]]].map(async([k,scale,strength,mean])=>{try{const[map,detailMap]=await Promise.all(['_c','_n'].map(s=>picture(k+s,s=='_c').ready.then(t=>t||Promise.reject())));setSurface(k,{map,detailMap,mean,scale,strength})}catch(e){console.warn('no texture set for',k)}}));await art}
export const sampleSet=(kind,q,g)=>{const s=SETS[kind],t=q.div(s.scale).toVar(),rd=x=>g?texture(x,t).grad(g[0].div(s.scale),g[1].div(s.scale)):texture(x,t),n=rd(s.n).toVar(),c=rd(s.c).rgb.div(s.mean).toVar();return{tint:min(mix(vec3(dot(c,vec3(.3,.55,.15))),c,.4),vec3(1.6)).toVar(),bump:n.xy.mul(2).sub(1).mul(s.bump).toVar(),rough:n.b.toVar()}};
// ------- sign, year and faded wall-paint atlas: generic trade words and shop mottoes only -------
const HZ=['KEDAI KOPI 茶室','GUNTING RAMBUT','KEDAI RUNCIT 杂货','PERABOT 家私','TAILOR 洋服','HARDWARE 五金','DISEWA  FOR RENT','STOR 货仓','தேநீர்  TEH TARIK','மளிகை  RUNCIT','PASAR MINI','KLINIK 诊所','DOBI 洗衣','CERMIN MATA 眼镜','KEDAI UBAT 药材','RESTORAN 饭店'],VT=['茶室','药行','五金','洋服','钟表','酒家','杂货','旅社'],
  GW=['KOPI & TEH','SABUN 肥皂','ICE COLD DRINKS','UBAT BATUK 咳药','தேநீர் கடை','冰室 AIS KRIM','MINYAK KELAPA','BATERI · TAYAR'],GV=['童叟無欺','貨真價實','價廉物美','歡迎光臨','生意興隆','五金雜貨','茶餐點心','布疋洋服'];
function atlas(){const c=document.createElement('canvas');c.width=1024;c.height=1280;const x=c.getContext('2d',{willReadFrequently:true});x.textAlign='center';x.textBaseline='middle';const F='"Noto Sans","PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Nirmala UI","Tamil Sangam MN","Noto Sans Tamil",Arial,sans-serif';
  // Tamil only where the device has a font for it (an unassigned character shows the missing-glyph width)
  x.font=$c(["40px ",0],F);const ta=x.measureText('க').width!=x.measureText('\u0BFF').width,T_=t=>ta?t:t.replace(/[\u0B80-\u0BFF]+/g,'').trim()||'KEDAI MAKAN',fit=(t,w,f,wt=700)=>{do{x.font= $t`${wt} ${f}px ${F}`;f-=2}while(x.measureText(t).width>w)};
  for(let i=0;i<16;i++){const u=i%8*128,v=(i>>3)*48;x.fillStyle='#d9d2c0';x.fillRect(u,v,128,48);x.strokeStyle='#8d8676';x.lineWidth=3;x.strokeRect(u+4,v+4,120,40);x.fillStyle='#4e483d';x.font='700 32px Georgia,"Times New Roman",serif';x.fillText(1908+i*2,u+64,v+26)}
  const C=[['#8e1f1b','#f3dca0'],['#efe8d6','#7c1d18'],['#17463a','#efe2bd'],['#203c62','#f0eee6'],['#cfa233','#2c1c0c'],['#e9e6dd','#1d3550'],['#ece8dc','#9b1c17'],['#50555a','#e8e6df']];
  HZ.forEach((t,i)=>{const[u,v]=H_(i);t=T_(t);x.fillStyle=C[(i+(i>>3)*3)%8][0];x.fillRect(u,v,256,64);x.fillStyle=C[(i+(i>>3)*3)%8][1];fit(t,232,34);x.fillText(t,u+128,v+34)});
  VT.forEach((t,i)=>{const u=i*128;x.fillStyle=C[(i*3+1)%8][0];x.fillRect(u,224,128,288);x.strokeStyle=x.fillStyle=C[(i*3+1)%8][1];x.lineWidth=5;x.strokeRect(u+8,232,112,272);x.font= $t`700 92px ${F}`;x.fillText(t[0],u+64,306);x.fillText(t[1],u+64,430)});
  x.fillStyle='rgba(70,55,35,.10)';for(let i=0;i<500;i++)x.fillRect(hash(i,1)*1024,hash(i,2)*512,1+hash(i,3)*3,4+hash(i,4)*30);
  // white on black: the shader paints these on the wall and wears them off
  x.fillStyle='#000';x.fillRect(0,512,1024,192);x.fillRect(0,704,512,320);x.fillStyle=x.strokeStyle='#fff';x.lineWidth=4;GW.forEach((t,i)=>{const u=i%4*256,v=512+(i>>2)*96;t=T_(t);x.strokeRect(u+9,v+9,238,78);fit(t,212,46,800);x.fillText(t,u+128,v+50)});GV.forEach((t,i)=>{x.font= $t`700 54px ${F}`;[...t].forEach((q,j)=>x.fillText(q,i*64+32,740+j*72))});
  homeMarks(x,F,ta);const t=still(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t}
// what hangs by the doors of homes. The Chinese lines are old and known to everybody, first line on the right hand of who comes in; the rest is a greeting, a number or a drawing
const HM={a1:[0,1024,40,256],a2:[40,1024,40,256],b1:[80,1024,40,256],b2:[120,1024,40,256],h0:[160,1024,160,40],h1:[160,1064,160,40],h2:[160,1104,160,40],fu:[160,1144,64,64],chun:[224,1144,64,64],salam:[160,1216,160,36],om:[320,1024,64,64],sky:[320,1088,56,112],earth:[376,1088,56,112],k0:[448,1024,128,128],k1:[576,1024,128,128],k2:[704,1024,128,128]};
export const A_M=k=>cellT(...typeof k=='number'?[448+k%8*64,1152+(k>>3)%3*32,64,32]:HM[k]);
function homeMarks(x,F,ta){const R='#b3201a',G='#f2c65a',box=(k,c)=>{const[a,b,w,h]=HM[k];x.fillStyle=c;x.fillRect(a,b,w,h);return[a,b,w,h]},down=(k,t,f,c=R)=>{const[a,b,w,h]=box(k,c),s=h/(t.length+.35);x.fillStyle=G;x.font= $t`700 ${f}px ${F}`;[...t].forEach((q,i)=>x.fillText(q,a+w/2,b+s*(i+.7)))},flat=(k,t,f,c=R,g=G)=>{const[a,b,w,h]=box(k,c);x.fillStyle=g;x.font= $t`700 ${f}px ${F}`;x.fillText(t,a+w/2,b+h/2+2,w-8)};
  down('a1','天增歲月人增壽',30);down('a2','春滿乾坤福滿門',30);down('b1','一帆風順年年好',30);down('b2','萬事如意步步高',30);flat('h0','五 福 臨 門',28);flat('h1','出 入 平 安',28);flat('h2','吉 星 高 照',28);flat('fu','福',50);flat('chun','春',50);down('sky','天官賜福',24);down('earth','門口土地財神',17);
  flat('salam','Assalamualaikum',19,'#1c5a43','#f1e6c4');{const[a,b]=box('om','#f0b92c');x.fillStyle='#a51d1a';if(ta){x.font= $t`700 34px ${F}`;x.fillText('ஓம்',a+32,b+34)}else for(let i=0;i<8;i++){x.beginPath();x.ellipse(a+32+Math.cos(i*.785)*14,b+32+Math.sin(i*.785)*14,9,5,i*.785,0,7);x.fill()}}
  // kolam: one line looping round the dots of a grid
  x.fillStyle='#000';x.fillRect(448,1024,384,128);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';for(let k=0;k<3;k++){const cx=512+k*128,cy=1088,dot=(a,b,r=2.6)=>{x.beginPath();x.arc(cx+a,cy+b,r,0,7);x.fill()};x.lineWidth=3.6;
    if(k==0)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){if(Math.abs(i)+Math.abs(j)>2)continue;dot(i*20,j*20);x.beginPath();x.arc(cx+i*20,cy+j*20,14.2,0,7);x.stroke()}
    else{const n=k==1?8:6;for(let i=0;i<n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a);x.beginPath();x.moveTo(cx,cy);x.bezierCurveTo(cx+c*30-s*24,cy+s*30+c*24,cx+c*56-s*14,cy+s*56+c*14,cx+c*58,cy+s*58);x.bezierCurveTo(cx+c*56+s*14,cy+s*56-c*14,cx+c*30+s*24,cy+s*30-c*24,cx,cy);x.stroke();dot(c*36,s*36,3.4);const q=a+Math.PI/n;dot(Math.cos(q)*50,Math.sin(q)*50,3.4)}x.beginPath();x.arc(cx,cy,k==1?14:18,0,7);x.stroke()}}
  for(let i=0;i<24;i++){const a=448+i%8*64,b=1152+(i>>3)*32,d=i%3;x.fillStyle=['#1d3f7a','#f3f1ea','#2a2a2a'][d];x.fillRect(a,b,64,32);x.fillStyle=['#fff','#1a1a1a','#e8c66a'][d];x.font='700 24px Arial,sans-serif';x.fillText(1+i*7%97,a+32,b+18)}}
let ATLAS=null;
const H_=i=>i<8?[i%4*256,96+(i>>2)*64]:[512+i%2*256,704+(i-8>>1)*64],cellT=(u,v,w,h)=>[u/1024,1-(v+h)/1280,w/1024,h/1280];
export const A_Y=i=>cellT(i%8*128,(i>>3)*48,128,48),A_H=i=>cellT(...H_(i),256,64),A_V=i=>cellT(i*128,224,128,288),A_G=i=>cellT(i%4*256,512+(i>>2)*96,256,96),A_P=i=>cellT(i*64,704,64,288);

// The one near-wall material. aC = paint and occlusion, aK = (kind, seed, lamp light, extra), aU = metres on the wall or 0..1 on a panel.
// Night: the light comes from shops, arcade and street lamps, so it thins out above 3.2 m (h = height above the foot of the wall) and falls on undersides, not on ledges. up = how far the face looks up.
export const nightFall=(h,up,s=float(.5))=>{const e=exp(max(h.sub(3.2),0).mul(-.5)).toVar();return mix(1,e.mul(.80).add(.20).mul(mix(1,s.mul(.8).add(.6),smoothstep(2.9,3.7,h))).mul(float(1).sub(up.mul(.45).mul(float(1).sub(e)))),U.night)};
export const facadeMat=()=>surface({roughness:.9},o=>{
  const C=attribute('aC','vec4'),K=floor(attribute('aK','vec4').mul(255).add(.5)).toVar(),qr=attribute('aU','vec2').toVar(),k=int(K.x).toVar(),is=n=>k.equal(n),/* sashes and roller shutters carry their size: whole part = size x 32, fraction = place on it */enc=is(GL).or(is(RS)),sz=floor(qr).div(32).toVar(),q0=select(enc,fract(qr).sub(.002).div(.996).mul(sz),qr).toVar(),sd=K.y.div(255).toVar(),lp=K.z.div(255).toVar(),X=K.w.toVar(),u=q0.x,v=q0.y,P=positionWorld;
  const col=C.rgb.toVar(),ao=pow(C.a,.65).toVar(),nn=vec2(0).toVar(),lum=float(1).toVar(),tx=vec3(1).toVar(),d=length(P.sub(cameraPosition)).toVar(),near=float(1).sub(smoothstep(18,45,d)).toVar(),mid=float(1).sub(smoothstep(35,110,d)).toVar(),day=float(1).sub(U.night);
  const fw=max(fwidth(q0),vec2(1e-4)).toVar(),shopG=shopPre(q0),q=select(k.greaterThan(39).and(k.lessThan(43)),vec2(P.x.add(P.z),P.y),q0).add(vec2(sd.mul(37),sd.mul(11))).toVar(),flat=is(PAVE);
  // every texture read, up front
  const n1=fb(q.mul(.55)).toVar(),st=fb(vec2(q.x.mul(2.6),q.y.mul(.22))).toVar(),pe=fb2(q.mul(vec2(.8,.65))).mul(.62).add(fb(q.mul(5.3).add(3)).mul(.26)).add(ns(q.mul(31)).mul(.12)).toVar(),grain=fb2(vec2(u.mul(9).add(sd.mul(40)),v.mul(.7))).toVar(),spot=fb(q0.mul(3).add(sd.mul(20))).toVar(),
    wear=fb2(select(flat,P.xz.mul(.35),q0.mul(.8).add(sd.mul(9)))).toVar(),S=sampleSet('plaster',q),W={tint:vec3(1).toVar(),bump:vec2(0).toVar(),rough:float(.9).toVar()},sign=vec3(0).toVar(),wq=select(flat,P.xz,q).toVar(),wg=[dFdx(wq).toVar(),dFdy(wq).toVar()],wv=fb(vec2(P.x.add(P.z),P.y).mul(1.3)).toVar();
  // concrete and the sign sheet are read only by the kinds that show them (gradients are taken outside the branch)
  If(is(CO).or(flat),()=>{const w=sampleSet('concrete',wq,wg);W.tint.assign(w.tint);W.bump.assign(w.bump);W.rough.assign(w.rough)}).ElseIf(is(AT).or(is(GH)).or(is(34)),()=>{sign.assign(texture(ATLAS??=atlas(),q0).grad(shopG.gx,shopG.gy).rgb)});
  If(k.lessThan(2),()=>{const gr=X.div(255).toVar();col.mulAssign(n1.mul(.12).add(.93));
    If(is(PL),()=>{const th=float(.735).sub(gr.mul(.15)),pm=smoothstep(th,th.add(.012),pe).toVar();
      col.assign(mix(col,mix(col.mul(.9),vec3(.70,.66,.58),.45),smoothstep(.52,.60,n1).mul(.55)));
      col.assign(mix(col,mix(vec3(.58,.54,.48),vec3(.47,.42,.36),spot),pm.mul(.9)));nn.addAssign(vec2(smoothstep(th.sub(.02),th,pe).sub(pm)).mul(near.mul(.35)));
      const rw=v.div(.075).toVar(),bx=u.div(.225).add(mod(floor(rw),2).mul(.5)).toVar(),bk=smoothstep(th.add(.034),th.add(.048),pe).mul(mid).toVar(),mo=max(step(.86,fract(rw)),step(.945,fract(bx))).mul(near);col.assign(mix(col,mix(mix(vec3(.42,.27,.22),vec3(.56,.40,.32),h2(vec2(floor(bx),floor(rw)))),vec3(.60,.56,.49),mo),bk));
      tx.assign(mix(vec3(1),min(S.tint.mul(.8),vec3(1.15)),gr.mul(.88).add(.12).mul(mid.mul(.6).add(.4))));nn.addAssign(S.bump.mul(mid));o.r.assign(S.rough.mul(1.05))})
    .Else(()=>{tx.assign(W.tint);nn.addAssign(W.bump.mul(mid));o.r.assign(W.rough)});
    col.assign(mix(col,vec3(.24,.225,.20),gr.mul(.7).mul(smoothstep(.42,.80,st))));col.assign(mix(col,vec3(.23,.24,.18),gr.mul(.55).mul(float(1).sub(smoothstep(0,.9,v))).mul(smoothstep(.05,.4,n1))));
    // moss on ledges and in damp patches
    col.assign(mix(col,vec3(.24,.28,.14),max(step(.7,normalWorldGeometry.y).mul(smoothstep(.30,.55,n1)).mul(select(is(PL),.8,0)),smoothstep(.60,.76,wv).mul(gr).mul(smoothstep(.4,.6,st)).mul(.8)).mul(.8)))})
  .ElseIf(is(TI),()=>{ // panelled timber leaf: u 0..1, v metres, X height x 50
    const h=X.div(50),a=min(u,float(1).sub(u)).toVar(),r=fract(v.div(h).mul(3)).toVar(),b=min(r,float(1).sub(r)).mul(h.div(3)).toVar(),in1=smoothstep(.14,.17,a).mul(smoothstep(.05,.07,b)).toVar(),lip=smoothstep(.10,.14,a).mul(smoothstep(.02,.05,b)).sub(in1).toVar();
    col.mulAssign(grain.mul(.42).add(.78).mul(in1.mul(-.12).add(1)).mul(lip.mul(-.5).add(1)));col.assign(mix(col,vec3(.42,.37,.31),smoothstep(.62,.75,grain.add(float(1).sub(v.div(h)).mul(.2))).mul(.6)));col.mulAssign(smoothstep(0,.025,a).mul(.7).add(.3));o.r.assign(.62)})
  .ElseIf(is(LO),()=>{ // louvred shutter leaf
    const h=X.div(50),a=min(u,float(1).sub(u)).toVar(),b=min(min(v,h.sub(v)),abs(v.sub(h.mul(.52))).sub(.02)),fm=max(step(a,.13),step(b,.06)).toVar(),s=fract(v.div(.058)),lod=float(1).sub(smoothstep(.12,.35,fw.y.div(.058))).toVar();
    col.assign(mix(col,vec3(.55,.52,.46),smoothstep(.60,.78,grain).mul(.5)));col.mulAssign(mix(mix(float(.62),mix(.18,s.mul(.45).add(.75),smoothstep(.12,.3,s)),lod),grain.mul(.1).add(.95),fm).mul(smoothstep(0,.03,a).mul(.6).add(.4)));nn.y.addAssign(float(1).sub(fm).mul(lod).mul(.75));o.r.assign(.7)})
  .ElseIf(is(GL),()=>{ // glazed sash with a real room behind it. X = columns x 16 + window number 0..3 x 4 + rows
    const cs=floor(X.div(16)),wn=floor(mod(X,16).div(4)),rs=mod(X,4),px=fw.toVar(),cov=(a,w,p)=>clamp(float(w).sub(a).div(max(p,.004)).add(.5),0,1),nm=vec2(cs,rs),cell=sz.div(nm).toVar(),p=q0.sub(sz.mul(.5)).toVar(),H2=sz.mul(.5).toVar();
    // bars of the sash at one depth: how much is covered, and the distance to the nearest bar
    const bars=a=>{const gc=a.div(sz).add(.5).mul(nm),fd=float(.5).sub(abs(fract(gc).sub(.5))).mul(cell).toVar(),ed=H2.sub(abs(a)).toVar();return[max(max(cov(fd.x,.02,px.x),cov(ed.x,.055,px.x)),max(cov(fd.y,.018,px.y),cov(ed.y,.05,px.y))),min(min(fd.x,fd.y),min(ed.x,ed.y))]};
    const[m0,e0]=bars(p),m=m0.toVar(),id=floor(q0.div(cell)).toVar(),pane=h2(id.add(sd.mul(91)).add(wn.mul(7))).toVar(),lit=step(.3,lp).toVar(),R1=h1(sd.mul(31).add(wn.mul(1.7)).add(.3)).toVar(),R2=h1(sd.mul(17).add(wn.mul(2.9)).add(1.1)).toVar();
    const vd=P.sub(cameraPosition).div(d).toVar(),vn=dot(vd,normalWorldGeometry).negate().max(.03).toVar(),rf=reflect(vd,normalWorldGeometry),fz=pow(float(1).sub(vn),4).mul(.4).add(.04);
    const sky=mix(vec3(.16,.15,.13),vec3(.42,.52,.62),smoothstep(-.05,.35,rf.y.add(pane.sub(.5).mul(.06)))).mul(fz).mul(day.mul(.96).add(.04));
    const cc=mix(select(R2.lessThan(.35),vec3(.84,.80,.70),select(R2.lessThan(.55),vec3(.62,.72,.76),select(R2.lessThan(.75),vec3(.78,.58,.44),vec3(.60,.70,.58)))),vec3(.80,.78,.72),step(.6,R1)).toVar(),inn=vec3(0).toVar(),cu=float(0).toVar(),shd=float(1).toVar();
    If(U.room.greaterThan(.5).and(d.lessThan(80)),()=>{
      const tU=vec3(normalWorldGeometry.z,0,normalWorldGeometry.x.negate()),k0=clamp(vec2(dot(vd,tU),vd.y).div(vn),-9,9).toVar(),ks=select(abs(k0).lessThan(vec2(1e-3)),vec2(1e-3),k0).toVar();
      // the panes sit 35 mm behind the face of the bars: their inner sides show, and they shade the glass
      const[m1,e1]=bars(p.add(ks.mul(.035)));const side=m1.mul(m.oneMinus()).mul(step(px.x,.03)).toVar();
      const hc=p.add(ks.mul(.10)).toVar(),fold=mix(sin(hc.x.mul(46).add(sin(hc.x.mul(13)).mul(1.8))).mul(.20).add(.80),.82,smoothstep(.03,.09,px.x));
      cu.assign(select(R1.lessThan(.38),step(H2.x.mul(R2.mul(.35).add(.38)),abs(hc.x)),select(R1.lessThan(.58),step(hc.y,H2.y.mul(R2.mul(.5).sub(.25))),select(R1.lessThan(.84),step(H2.y.mul(R2.mul(1.3).sub(.45)),hc.y),0))));
      cc.mulAssign(mix(fold,mix(step(.2,fract(hc.y.div(.075))).mul(.28).add(.72),.93,smoothstep(.015,.045,px.y)),step(.58,R1)));
      If(cu.lessThan(.5),()=>{ // the room: 0.3 to 1.2 m wider than the window on each side, ceiling 0.45 m above it, floor 0.85 m below it
        const xl=H2.x.negate().sub(.3).sub(R2.mul(.9)),xr=H2.x.add(1.2).sub(R2.mul(.9)),cl=H2.y.add(.45).toVar(),fo=H2.y.negate().sub(.85).toVar(),Z=R1.mul(1.2).add(2.4).toVar(),t=vec2(select(ks.x.greaterThan(0),xr,xl).sub(p.x).div(ks.x),select(ks.y.greaterThan(0),cl,fo).sub(p.y).div(ks.y)).max(0).toVar(),ti=min(min(t.x,t.y),Z).toVar(),ip=p.add(ks.mul(ti)).toVar(),iy=ip.y.sub(fo).toVar(),soft=smoothstep(.03,.10,px.x).toVar();
        const iw=select(R2.lessThan(.4),vec3(.80,.74,.60),select(R2.lessThan(.7),vec3(.58,.72,.70),vec3(.80,.62,.52))).toVar(),wd=vec3(.34,.22,.14),rm=vec3(0).toVar(),gl=float(0).toVar(),store=R1.greaterThan(.70);
        If(ti.greaterThanEqual(Z.sub(.001)),()=>{ // back wall: shelves with boxes, or a wardrobe, a door and pictures
          const gy=floor(iy.div(.45)),gx=floor(ip.x.div(.31)),bx=step(fract(iy.div(.45)),h2(vec2(gx,gy.add(sd.mul(50)))).mul(.35).add(.45)).mul(step(.1,fract(ip.x.div(.31))));
          const box=mix(vec3(.62,.44,.27),vec3(.42,.52,.58),step(.6,h2(vec2(gx.add(9),gy)))).mul(h2(vec2(gx,gy.add(3))).mul(.5).add(.6)),wx=ip.x.sub(R2.sub(.5).mul(1.8)).toVar(),px2=ip.x.add(R1.sub(.3).mul(2.2)).toVar();
          const ward=step(abs(wx),.55).mul(step(iy,2.0)),seam=smoothstep(.0,.025,abs(wx)).mul(.5).add(.5),pic=step(abs(px2),.26).mul(step(abs(iy.sub(1.75)),.20)),mat=step(abs(px2),.19).mul(step(abs(iy.sub(1.75)),.13));
          rm.assign(select(store,mix(iw.mul(.8),mix(wd.mul(.5),mix(box,wd,soft.mul(.5)),bx),step(iy,2.3)),mix(mix(iw,wd.mul(.8),pic),vec3(.74,.70,.60),mat).mul(ward.oneMinus()).add(wd.mul(.62).mul(seam).mul(ward))));
          // darker into the corners, a pool of lamp light in the middle, the shade of the wardrobe beside it
          rm.mulAssign(iy.mul(.20).add(.34).mul(smoothstep(-.25,.7,min(min(ip.x.sub(xl),xr.sub(ip.x)),cl.sub(ip.y))).mul(.55).add(.45)).mul(ip.x.mul(ip.x).mul(-.35).exp().mul(.4).add(.7)).mul(select(store,1,smoothstep(.55,.72,abs(wx)).mul(.4).add(.6).max(ward))))})
        .ElseIf(t.x.lessThan(t.y),()=>{const dr=step(abs(ti.sub(1.5)),.42).mul(step(iy,2.05));rm.assign(mix(iw,wd.mul(1.3),dr).mul(iy.mul(.20).add(.26)))})
        .ElseIf(ks.y.greaterThan(0),()=>{ // boards on joists 0.6 m apart, and the lamp
          const pz=px.y.div(ks.y).toVar(),j=mix(step(.2,fract(ti.div(.6))),.8,smoothstep(.1,.5,pz)),a=length(vec2(ip.x.sub(R2.sub(.5).mul(.5)),ti.sub(1.3))).toVar();rm.assign(vec3(.70,.62,.50).mul(j.mul(.5).add(.5)).mul(a.mul(-1.6).exp().mul(.75).add(.30)));gl.assign(cov(a,.16,max(pz,px.x)))})
        .Else(()=>{rm.assign(vec3(.30,.20,.14).mul(.7))});
        // a chair back or boxes 1.1 m into the room, dark against it
        const fx=ip.x.sub(p.x),far=step(1.1,ti),mx=hc.x.add(ks.x).toVar(),my=hc.y.add(ks.y).sub(fo),ob=far.mul(step(my,select(store,1.25,1.02))).mul(step(abs(fract(mx.div(1.35).add(R1.mul(5))).sub(.5)),.21)).toVar();rm.mulAssign(ob.mul(-.75).add(1));gl.mulAssign(ob.oneMinus());
        const wm=select(R2.lessThan(.72),vec3(1,.70,.38),vec3(1,.90,.74));
        inn.assign(rm.div(ti.mul(ti).mul(.30).add(1)).mul(.34).mul(day).add(gl.mul(day).mul(.10)).add(rm.mul(rm.mul(1.1).add(.36)).mul(1.25).add(gl.mul(5)).mul(wm).mul(U.night).mul(lit).mul(R1.mul(.5).add(.75))))});
      const up=smoothstep(H2.y.negate(),H2.y,hc.y).mul(.6).add(.4);inn.assign(mix(inn,cc.mul(cc).mul(vec3(1,.74,.44)).mul(up).mul(.75).mul(U.night).mul(lit),cu));
      shd.assign(smoothstep(-.01,.075,e1).mul(.6).add(.4));inn.mulAssign(shd);inn.assign(mix(inn,vec3(0),side));cc.assign(mix(cc.mul(cu).mul(.8).mul(shd),col.mul(.38),side));cu.assign(max(cu,side));inn.addAssign(sky.mul(cu.mul(-.5).add(1)).mul(side.oneMinus()))
    }).Else(()=>{ // far away and on phones: curtains and dark panes on one plane
      cu.assign(step(.45,h1(id.x.add(sd.mul(77)))).mul(.6));cc.mulAssign(sin(q0.x.div(cell.x).mul(18)).mul(.3).add(.7).mul(.6));inn.assign(sky.add(vec3(1,.68,.36).mul(lit).mul(U.night).mul(q0.y.div(sz.y).mul(.5).add(.25))))});
    o.e.addAssign(inn.mul(m.oneMinus()));col.assign(mix(mix(vec3(.075,.09,.095),cc,cu),col.mul(smoothstep(0,.02,e0).mul(-.12).add(1)),m));o.r.assign(mix(mix(pane.mul(.10).add(.08),.8,cu),.6,m));lum.assign(0)})
  .ElseIf(is(RS),()=>{const s=v.div(.082),lod=float(1).sub(smoothstep(.15,.45,fw.y.div(.082))).toVar();nn.y.addAssign(cos(s.mul(6.2832)).mul(lod).mul(.8));col.mulAssign(mix(.92,smoothstep(0,.25,fract(s)).mul(.24).add(.80),lod));
    // sun-bleached in patches, dents; rust as specks and thin runs, thickest on the lowest slats where the rain splashes
    const ft=float(1).sub(smoothstep(0,.5,v)).toVar();col.assign(mix(col,vec3(dot(col,vec3(.33))).mul(1.08),smoothstep(.40,.72,n1).mul(.35)));nn.addAssign(vec2(spot.sub(.5),wear.sub(.5)).mul(near.mul(.5)));
    col.assign(mix(col,vec3(.40,.27,.18),smoothstep(.60,.80,st).mul(smoothstep(.1,.6,fract(s))).mul(.22)));col.assign(mix(col,mix(vec3(.30,.17,.11),vec3(.46,.29,.18),spot),smoothstep(.60,.70,pe.add(ft.mul(.13)).add(step(fract(s),.16).mul(.025))).mul(.5)));lum.assign(mix(.24,.05,smoothstep(0,2.2,v)));/* a closed shutter only takes light from outside: the arcade tube, thrown back by the floor */o.r.assign(.5);o.m.assign(.25)
    // it hangs back in its guides: dark slot at the sides and under the box, a hard line of shade below that, dirt at the foot
    const ex=min(u,sz.x.sub(u)),et=sz.y.sub(v);col.mulAssign(smoothstep(.02,.16,ex).mul(.55).add(.45).mul(smoothstep(0,.42,et).mul(.50).add(.50)).mul(smoothstep(.0,.035,ex.min(v)).mul(.7).add(.3)))})
  .ElseIf(is(TL),()=>{ // floor of a five-foot way (X>50: v = metres out from the shop, -.42 at the street) or of a porch. Every shop has its own: 0 pigmented cement, 1 checker, 2 star tile, 3 plain tile, 4 terrazzo, 5 octagon and dot, 6 quarter rings
    const out=step(50,X).toVar(),ty=select(X.greaterThan(50),mod(floor(sd.mul(255).add(.5)).mul(5),7),floor(sd.mul(4.99))).toVar(),pat=ty.equal(1).or(ty.equal(2)).or(ty.greaterThan(4.5)),sz=select(ty.lessThan(1),.75,select(ty.equal(5),.15,select(pat,.2,select(ty.lessThan(4),.3,.6)))).toVar(),t=q0.div(sz).toVar(),id=floor(t).toVar(),p=fract(t).sub(.5).toVar(),w=fw.div(sz).toVar(),lod=float(1).sub(smoothstep(.15,.5,max(w.x,w.y))).toVar(),jw=select(ty.lessThan(1),.984,select(ty.equal(4),.985,.955)),e=smoothstep(vec2(jw).sub(w),vec2(1),abs(p).mul(2)),R1=h1(sd.mul(91).add(3)).toVar(),a=vec3(.40,.215,.18).toVar(),r=length(p),s1=abs(p.x).add(abs(p.y)).toVar(),gt=vec3(.25,.235,.21).toVar();
    // where people walk: a pale, polished band down the middle, dull dirt under the shutters and along the piers
    const path=exp(v.add(1.22).div(.42).pow2().negate()).mul(out).mul(n1.mul(.5).add(.6)).toVar(),dirt=max(smoothstep(-.80,-.42,v),smoothstep(-1.75,-2.1,v)).mul(out).mul(spot.mul(.7).add(.3)).toVar(),soft=mix(select(ty.lessThan(1),.8,.35),1,lod);
    If(ty.lessThan(1),()=>{ // red as in most of the old rows, sometimes green or bare grey
      a.assign(select(R1.lessThan(.62),vec3(.405,.215,.18),select(R1.lessThan(.80),vec3(.27,.34,.29),vec3(.46,.44,.40))));a.mulAssign(spot.mul(.30).add(n1.mul(.16)).add(.76));
      a.assign(mix(a,mix(vec3(dot(a,vec3(.34))),a,.55).add(.15),path.mul(smoothstep(.25,.62,wear)).mul(.85)));
      const mend=smoothstep(.015,.0,max(abs(q0.x.sub(floor(q0.x.div(3.1)).add(.5).mul(3.1)).sub(R1.sub(.5))).sub(.36),abs(v.add(1.1)).sub(.30)).add(spot.mul(.05))).mul(step(.62,h1(floor(q0.x.div(3.1)).add(sd.mul(57))))).mul(out);a.assign(mix(a,vec3(.47,.455,.42).mul(spot.mul(.25).add(.82)),mend.mul(.9)));})
    .ElseIf(ty.equal(1),()=>{a.assign(mix(vec3(.54,.43,.37),mix(vec3(.70,.67,.58),select(R1.lessThan(.6),vec3(.38,.20,.16),vec3(.20,.22,.21)),mod(id.x.add(id.y).add(1e4),2)),lod))})
    .ElseIf(ty.equal(2),()=>{const b=mix(vec3(.72,.67,.56),vec3(.26,.37,.38),step(s1,.46)).toVar();b.assign(mix(b,vec3(.68,.58,.42),step(r,.24)));b.assign(mix(b,vec3(.45,.17,.13),step(abs(p.x.mul(p.y)),.006).mul(step(r,.36))));a.assign(mix(vec3(.52,.48,.40),b,lod))})
    .ElseIf(ty.equal(5),()=>{a.assign(mix(vec3(.61,.59,.53),mix(vec3(.69,.67,.60),select(R1.lessThan(.5),vec3(.16,.25,.22),vec3(.36,.16,.13)),step(.80,s1)),lod))})
    .ElseIf(ty.equal(6),()=>{const c=vec2(.5).sub(abs(p)).toVar(),q=select(mod(id.x.add(id.y).add(1e4),2).lessThan(.5),length(p.add(.5)),length(p.sub(.5))).toVar(),b=mix(vec3(.71,.66,.54),vec3(.34,.42,.33),step(abs(q.sub(.5)),.13)).toVar();b.assign(mix(b,vec3(.62,.44,.24),step(q,.20)));b.assign(mix(b,vec3(.45,.20,.15),step(abs(q.sub(.72)),.035)));b.mulAssign(step(.0,c.x).mul(.02).add(.98));a.assign(mix(vec3(.55,.52,.42),b,lod))})
    .ElseIf(ty.equal(4),()=>{ // terrazzo: chips of marble in cement, thin strips between the fields
      const g=q0.div(.021).toVar(),c=floor(g).toVar(),k1=h2(c.add(5)).toVar(),ch=step(length(fract(g).sub(.5).add(vec2(k1,h2(c.add(17))).sub(.5).mul(.5))),k1.mul(.30).add(.14)),nr=float(1).sub(smoothstep(.003,.017,max(fw.x,fw.y)));a.assign(select(R1.lessThan(.5),vec3(.56,.54,.49),vec3(.47,.50,.46)));a.assign(mix(a,mix(vec3(.74,.72,.67),select(R1.lessThan(.5),vec3(.33,.22,.18),vec3(.24,.25,.24)),step(.62,h2(c.add(29)))),ch.mul(nr).mul(.8)));gt.assign(vec3(.36,.31,.20))})
    .Else(()=>{a.assign(mix(select(R1.lessThan(.5),vec3(.60,.58,.53),vec3(.56,.47,.38)),select(R1.lessThan(.5),vec3(.51,.49,.45),vec3(.50,.41,.33)),h2(id)))});
    // a plain dark border in front of the patterned ones, and here and there a broken or replaced tile
    const bd=smoothstep(-.625,-.615,v).mul(select(pat,1,0)).mul(out);a.assign(mix(a,select(R1.lessThan(.6),vec3(.36,.19,.155),vec3(.24,.27,.26)),bd));
    a.assign(mix(a,vec3(.52,.505,.47),step(.965,h2(id.add(sd.mul(40)))).mul(select(ty.lessThan(1).or(ty.equal(4)),0,1)).mul(lod).mul(out).mul(.8)));
    a.mulAssign(h2(id.add(7)).mul(lod).mul(select(ty.lessThan(1),.08,.17)).add(.91));a.assign(mix(a,gt,max(e.x,e.y).mul(soft).mul(lod.mul(.75))));a.mulAssign(path.mul(select(ty.lessThan(1),0,.07)).add(1));
    a.assign(mix(a,vec3(.34,.32,.29),smoothstep(.45,.8,wear).mul(float(1).sub(path.mul(.7))).mul(.5)));a.assign(mix(a,vec3(.27,.255,.22),dirt.mul(.55)));
    o.r.assign(mix(.42,.85,wear).sub(path.mul(.14)).add(dirt.mul(.2)));
    // rain is blown in for half a metre, and feet carry it further
    If(U.wet.greaterThan(.02),()=>{const wt=smoothstep(-1.15,-.62,v.add(spot.sub(.5).mul(.9))).max(path.mul(smoothstep(.45,.6,spot)).mul(.7)).mul(out).mul(U.wet).toVar();a.mulAssign(wt.mul(-.34).add(1));o.r.assign(mix(o.r,.16,wt))});
    col.assign(a)})
  .ElseIf(is(ME),()=>{col.assign(mix(col,vec3(.35,.21,.13),smoothstep(.62,.8,spot).mul(.5)));o.r.assign(.5);o.m.assign(.2)})
  .ElseIf(is(VE),()=>{const p=abs(fract(q0.div(.085)).sub(.5));col.assign(mix(col.mul(.72),mix(col,vec3(.05),float(1).sub(smoothstep(.34,.40,p.x.add(p.y)))),float(1).sub(smoothstep(.2,.5,fw.x.div(.085)))))})
  .ElseIf(is(GO),()=>{ // stocked shelves: runs of equal goods
    const sh=v.div(.36),r=floor(sh).toVar(),y=fract(sh).toVar(),gp=floor(u.div(.46).add(h1(r.add(sd.mul(13))))).toVar(),iw=h2(vec2(gp,r.add(sd.mul(60)))).mul(.10).add(.075).toVar(),c=floor(u.div(iw)),x=fract(u.div(iw)).toVar(),hh=h2(vec2(gp.add(4),r.add(sd.mul(31)))).mul(.42).add(.42).toVar(),it=step(y,hh).mul(step(.07,x)).mul(step(.10,h2(vec2(gp.mul(1.7),r)))).mul(step(.10,h2(vec2(c,r.add(2)))));
    const ic=vec3(h2(vec2(gp,r.add(1))),h2(vec2(gp.add(9),r)),h2(vec2(gp,r.add(9)))).mul(.62).add(.20).toVar();ic.assign(mix(ic.mul(vec3(1.08,.95,.78)),vec3(dot(ic,vec3(.33))),.5));ic.assign(mix(ic,vec3(.74,.70,.60),step(abs(y.div(hh).sub(.5)),.16).mul(.7)));ic.mulAssign(sin(x.mul(3.14)).mul(.4).add(.72));col.assign(mix(mix(vec3(.15,.125,.10),ic,it),vec3(.40,.35,.28),step(.94,y)));col.assign(mix(col,vec3(.31,.27,.22),smoothstep(.03,.11,max(fw.x,fw.y))));o.r.assign(.7)})
  .ElseIf(is(EM),()=>{o.e.addAssign(col.mul(U.night.mul(select(X.greaterThan(.5),6,2.4)).add(.35)))})
  .ElseIf(is(CA),()=>{col.assign(mix(col,vec3(.80,.77,.70),step(.5,X).mul(step(.5,fract(u.div(.36))))));col.mulAssign(wear.mul(.4).add(.75))})
  .ElseIf(is(AC),()=>{const p=q0.sub(vec2(.36,.5)).mul(vec2(1.45,1)),r=length(p);col.assign(mix(col,vec3(step(.5,fract(r.mul(18))).mul(.22).add(.09)),step(r,.41).mul(.62)));o.r.assign(.6)})
  .ElseIf(is(AT),()=>{col.assign(pow(sign,vec3(1/2.2)).mul(spot.mul(.2).add(.85)));o.e.addAssign(col.mul(col).mul(U.night).mul(.35));o.r.assign(.7)})
  .ElseIf(is(GH),()=>{ // old advert painted on the wall: X picks the colours, aC is the wall under it
    const bg=select(X.lessThan(1),vec3(.80,.74,.60),select(X.lessThan(2),vec3(.20,.32,.42),select(X.lessThan(3),vec3(.52,.20,.15),vec3(.74,.72,.66)))),ink=select(X.lessThan(1),vec3(.42,.13,.10),select(X.lessThan(3),vec3(.86,.82,.70),vec3(.16,.17,.18))),wr=smoothstep(.36,.66,wv);
    col.assign(mix(col,mix(bg,ink,smoothstep(.2,.6,sign.r)),float(.82).sub(wr.mul(.6))));tx.assign(min(S.tint,vec3(1.1)));nn.addAssign(S.bump.mul(mid))})
  .ElseIf(is(RT),()=>{ // clay V tiles on a pent roof: u along, v up the slope
    const cu=u.div(.21),cv=v.div(.30),l2=float(1).sub(smoothstep(.35,1,max(fw.x.div(.21),fw.y.div(.30)))).toVar();col.assign(mix(mix(vec3(.40,.24,.18),vec3(.60,.38,.28),mix(.5,h2(vec2(floor(cu),floor(cv))),l2)),vec3(.20,.19,.16),smoothstep(.45,.8,n1).mul(.7)));
    col.mulAssign(mix(.8,abs(fract(cu).sub(.5)).add(.55).mul(smoothstep(0,.18,fract(cv)).mul(.45).add(.62)),l2));nn.x.addAssign(select(fract(cu).lessThan(.5),-.55,.55).mul(l2));o.r.assign(.92)})
  .ElseIf(is(DK),()=>{lum.assign(1.6)})
  .ElseIf(is(31),()=>{ // see-through steel fence or gate (ordinary.js). X: pattern 0..2, +4 gate, +8 or +16 fence height
    const pt=mod(X,4),gt=step(3.5,mod(X,8)).mul(step(X,7.5)).toVar(),h=select(gt.greaterThan(.5),1.55,select(X.lessThan(15.5),1.0,.6)).toVar(),wx=max(fw.x.mul(.6),.011).toVar(),wy=max(fw.y.mul(.6),.013).toVar(),bar=step(abs(fract(u.div(.125)).sub(.5)).mul(.125),wx),slat=step(abs(fract(v.div(.15)).sub(.5)).mul(.15),max(wy,.05)),rail=max(step(v,wy.mul(2).add(.02)),max(step(h.sub(wy.mul(2).add(.02)),v),step(abs(v.sub(h.mul(.72))),wy))).toVar(),
      m=max(select(pt.greaterThan(2.5),max(bar.mul(step(.25,fract(u.div(.5)))),step(abs(abs(fract(u.div(1.0)).sub(.5)).mul(1.6).add(abs(v.div(h).sub(.5)).mul(.9)).sub(.55)),wx.mul(1.6))),select(pt.lessThan(.5),bar,select(pt.lessThan(1.5),max(bar.mul(step(v,h.mul(.72))),step(abs(length(vec2(fract(u.div(.25)).sub(.5).mul(.25),v.sub(h.mul(.86)))).sub(.10)),wx)),max(slat,step(abs(fract(u.div(1.1)).sub(.5)).mul(1.1),.03))))),max(rail,gt.mul(max(step(u,.05),select(pt.lessThan(1.5),step(v,.42),0))))).toVar(),fa=smoothstep(.03,.06,fw.x),px=fract(sin(dot(floor(screenCoordinate.xy),vec2(12.9898,78.233))).mul(43758.5453));
    Discard(mix(m,select(px.lessThan(select(pt.lessThan(1.5),.34,.6)),1,rail),fa).lessThan(.5));col.mulAssign(gt.mul(step(v,.42)).mul(step(pt,1.5)).mul(-.12).add(1));o.r.assign(.45);o.m.assign(.1)})
  .ElseIf(is(33),()=>{ // clean paint: ledges, porches, gutters and pipes of ordinary buildings
    col.mulAssign(float(1).sub(smoothstep(.45,.8,st).mul(step(abs(normalWorldGeometry.y),.5)).mul(.14)).mul(n1.mul(.08).add(.95)));nn.addAssign(S.bump.mul(near.mul(.25)));o.r.assign(.62)})
  .ElseIf(is(32),()=>{ // ribbed sheet of awnings and car porches
    const s=fract(u.div(.18)),l=float(1).sub(smoothstep(.03,.09,fw.x)).toVar();col.mulAssign(mix(.95,smoothstep(0,.12,s).mul(smoothstep(1,.8,s)).mul(.22).add(.78),l));nn.x.addAssign(select(s.lessThan(.12),-.5,select(s.greaterThan(.8),.5,0)).mul(l));col.assign(mix(col,vec3(.45,.38,.30),smoothstep(.62,.85,st).mul(.35)));o.r.assign(.42);o.m.assign(.1)})
  // homes (js/homeyard.js): 34 white shape of the sheet cut out, 35 boards, 36 gloss paint, 37 leaves (X: 1 fruit, 2..5 flowers), 38 pierced blocks, 39 carved edge under the eaves
  .ElseIf(is(34),()=>{Discard(sign.r.lessThan(.35));o.r.assign(.95)})
  .ElseIf(is(35),()=>{const w=select(X.greaterThan(.5),v,u).div(.13),b1=h1(floor(w).add(sd.mul(31)));col.mulAssign(b1.mul(.24).add(.84).mul(mix(1,smoothstep(.46,.5,abs(fract(w).sub(.5))).mul(-.6).add(1),float(1).sub(smoothstep(.03,.08,max(fw.x,fw.y))))));o.r.assign(.8)})
  .ElseIf(is(36),()=>{col.mulAssign(n1.mul(.06).add(.96));o.r.assign(.24)})
  .ElseIf(is(37),()=>{const p=v.sub(.5).mul(2).toVar(),x=u.sub(.5).mul(2),l=sin(u.mul(83).add(sin(v.mul(47).add(sd.mul(40))).mul(1.4)).add(spot.mul(9))).mul(sin(v.mul(71).add(sin(u.mul(53)).mul(1.4)).add(spot.mul(7)))).mul(.6).add(spot.sub(.5).mul(1.6)).toVar();Discard(x.mul(x).add(p.mul(p)).sub(l.mul(.45)).greaterThan(.74));
    col.mulAssign(l.mul(.3).add(.72).add(v.mul(.4)));const g=vec2(u,v).mul(6).toVar(),r=length(fract(g).sub(.5).sub(h2(floor(g)).sub(.5).mul(.4))),f=step(r,.17).mul(step(.45,h2(floor(g).add(sd.mul(9))))).mul(step(.5,X));col.assign(mix(col,select(X.lessThan(1.5),vec3(.96,.62,.12),select(X.lessThan(2.5),vec3(.97,.96,.90),select(X.lessThan(3.5),vec3(.88,.14,.16),select(X.lessThan(4.5),vec3(.90,.22,.56),vec3(.98,.80,.18))))),f));o.r.assign(.75)})
  .ElseIf(is(38),()=>{const p=fract(q0.div(.2)).sub(.5).toVar(),r=length(p),e=max(abs(p.x),abs(p.y)),t=mod(X,3),h=select(t.lessThan(.5),step(r,.36).mul(step(.09,min(abs(p.x),abs(p.y)))),select(t.lessThan(1.5),step(e,.38).mul(step(.07,abs(abs(p.x).sub(abs(p.y))))),step(abs(p.x).add(abs(p.y)),.44).mul(step(.12,r)))).mul(float(1).sub(smoothstep(.05,.12,fw.x)));col.mulAssign(mix(1,.30,h).mul(smoothstep(.46,.5,e).mul(-.25).add(1)));o.r.assign(.9)})
  .ElseIf(is(39),()=>{const w=fract(u.div(.2)).sub(.5).toVar();Discard(v.lessThan(abs(w).mul(1.5)).or(length(vec2(w.mul(.2),v.sub(.55).mul(.2))).lessThan(.022)));o.r.assign(.7)})
  .ElseIf(is(KERB),()=>{ // painted black and white where X is set
    col.mulAssign(spot.mul(.3).add(.82));col.assign(mix(col,mix(vec3(.12),vec3(.80,.79,.74),step(.5,fract(u.mul(.5)))),step(.5,X).mul(float(1).sub(smoothstep(.45,.62,spot))).mul(.85)));col.mulAssign(float(1).sub(smoothstep(.985,1,fract(u)).mul(.35)))})
  .ElseIf(is(PAVE),()=>{const t=q0.mul(1.7),f=smoothstep(.93,.97,fract(t));col.assign(mix(vec3(.38,.365,.34),vec3(.52,.50,.46),h2(floor(t)).mul(near).mul(.4).add(.3)).mul(max(f.x,f.y).mul(near).mul(-.35).add(1)));col.assign(mix(col,vec3(.24,.235,.21),smoothstep(.5,.78,wear).mul(.55)));tx.assign(mix(vec3(1),W.tint,.6));nn.addAssign(W.bump.mul(near))})
  .ElseIf(k.greaterThan(39),()=>shopShade(o,{lp,k,is,q0,q,u,v,col,ao,nn,lum,tx,near,mid,day,sd,X,C,fw,S,n1,st,pe,spot,wv,P,g:shopG,h1,h2,U})) // shophouses, js/shopmat.js
  .Else(()=>{ // painted ceiling boards
    const s=fract(u.div(.17)),lod=float(1).sub(smoothstep(.1,.4,fw.x.div(.17)));col.mulAssign(mix(.94,smoothstep(0,.10,s).mul(.2).add(.78),lod));col.assign(mix(col,vec3(.38,.34,.28),smoothstep(.6,.8,wear).mul(.45)))});
  const N=normalWorldGeometry,tU=select(abs(N.y).greaterThan(.7),vec3(1,0,0),normalize(vec3(N.z,1e-5,N.x.negate()))).toVar();o.n.assign(tU.mul(nn.x).add(cross(N,tU).mul(nn.y)));o.ao.assign(ao);
  const c=min(paint(max(col,vec3(0))).mul(tx),vec3(.86)).toVar(),lc=mix(vec3(1,.72,.42),vec3(.86,.95,1),step(.72,fract(sd.mul(7.7))));
  o.e.addAssign(lc.mul(c).mul(lp).mul(step(.16,lp)).mul(lum).mul(ao.mul(1.1).add(.35)).mul(U.night.mul(1.15).add(step(.5,lp).mul(day).mul(.42))));
  o.e.addAssign(c.mul(vec3(.016,.019,.028)).mul(U.night)); // what the night sky gives, so nothing is quite black
  // light from below follows the shops: full over an open one, little over a closed one
  const hh=attribute('aN','vec4').w.mul(127/8).toVar(),gs=select(lp.lessThan(.16).and(lp.greaterThan(.02)),lp.mul(255).sub(8).div(32),.5).toVar();o.e.addAssign(c.mul(vec3(1,.72,.42)).mul(U.night).mul(gs.mul(gs)).mul(smoothstep(2.9,3.5,hh)).mul(exp(max(hh.sub(3.2),0).mul(-.55))).mul(.11));
  return c.mul(nightFall(hh,N.y.add(nn.y.mul(.6)),gs)).mul(ao.mul(.25).add(.75)).mul(float(1).sub(U.wet.mul(.22).mul(step(.5,abs(N.y))).mul(step(.8,ao))))});

// ------- vertex writer. Local frame of one wall: u to the right seen from the street, v up, w out of the wall -------
const LOD=[0,.03,.045,.06,.08,.1,.12,.15,.18,.22,.28,.36,.45];
export const lodAt=(g,t,k='lod')=>{let j=LOD.length-1;while(t<LOD[j])j--;return g.userData[k][j]};
const FLAT=new Set([31,34,37,39,AT,GH,EM,GO,TL,PAVE,DK,AC,BO,40,41,42,43]);
const STAND=new Set([TL,CO,PAVE,KERB]);
export class Writer{constructor(){this.cap=1<<15;this.P=new Float32Array(this.cap*3);this.N=new Int8Array(this.cap*4);this.C=new Uint8Array(this.cap*4);this.K=new Uint8Array(this.cap*4);this.T=new Float32Array(this.cap*2);this.Q=new Uint8Array(this.cap);this.ns=0;this.gl=null;/* light from the shops below: 8 none .. 40 full, by place along the wall */this.n=0;this.s(0,[1,1,1])}
  grow(){this.cap*=2;for(const k of'PNCKTQ'){const a=this[k],b=new a.constructor(a.length*2);b.set(a);this[k]=b}}
  at(x,y,z,nx,nz,sd){this.x=x;this.y=y;this.z=z;this.nx=nx;this.nz=nz;this.sd=sd|0;return this}
  s(k,c,ao=1,lamp=0,X=0){this.k=k;this.c=c;this.ao=ao;this.l=lamp;this.X=X;return this}
  // four corners counter-clockwise seen from the front, normal, uv per corner; ao may be a 4-array
  q(a,b,c,d,n,t){if(this.n+4>this.cap)this.grow();if(n[1]===1&&this.fl&&a[1]<this.fm&&STAND.has(this.k))this.fl.push(this.n); /* floors people stand on, for js/floor.js */const{P,N,C,K,T,nx,nz,x,y,z,ao}=this,A=Array.isArray(ao),l=Array.isArray(this.l)?this.l:null,g=l?0:this.l||(this.gl!==null&&c[1]>2.9?a[1]>2.9&&Math.abs(c[0]-a[0])<.6?this.gl(a[0]):-1:0);let k=this.n;const X=(n[0]*nz+n[2]*nx)*127,Y=n[1]*127,Z=(-n[0]*nx+n[2]*nz)*127,ax=Math.abs(n[0]),ay=Math.abs(n[1]),r=this.c[0]*255,gg=this.c[1]*255,bb=this.c[2]*255,kd=this.k,sd=this.sd,XX=Math.min(255,this.X),ns=this.ns,Q=this.Q;
    for(let i=0;i<4;i++){const p=i<2?i?b:a:i<3?c:d;P[3*k]=x+p[0]*nz+p[2]*nx;P[3*k+1]=y+p[1];P[3*k+2]=z-p[0]*nx+p[2]*nz;N[4*k]=X;N[4*k+1]=Y;N[4*k+2]=Z;N[4*k+3]=Math.max(0,Math.min(127,p[1]*8));C[4*k]=r;C[4*k+1]=gg;C[4*k+2]=bb;C[4*k+3]=(A?ao[i]:ao)*255;K[4*k]=kd;K[4*k+1]=sd;K[4*k+2]=l?l[i]:g<0?this.gl(p[0]):g;K[4*k+3]=XX;Q[k]=ns;
      if(t){T[2*k]=t[2*i];T[2*k+1]=t[2*i+1]}else{T[2*k]=ax>.7?p[2]:p[0];T[2*k+1]=ay>.7?p[2]:p[1]}k++}this.n=k}
  // faces: 1 front 2 right 4 left 8 top 16 bottom 32 back
  box(a,b,c,d,e,f,m=31){const{ao}=this;if(m&1)this.q([a,c,f],[b,c,f],[b,d,f],[a,d,f],[0,0,1]);if(m&32)this.q([b,c,e],[a,c,e],[a,d,e],[b,d,e],[0,0,-1]);if(m&2)this.q([b,c,f],[b,c,e],[b,d,e],[b,d,f],[1,0,0]);if(m&4)this.q([a,c,e],[a,c,f],[a,d,f],[a,d,e],[-1,0,0]);if(m&8)this.q([a,d,f],[b,d,f],[b,d,e],[a,d,e],[0,1,0]);if(m&16){if(!Array.isArray(ao))this.ao=ao*.7;this.q([a,c,e],[b,c,e],[b,c,f],[a,c,f],[0,-1,0]);this.ao=ao}}
  // upright panel starting at (u,w) going (du,dw) for len, both faces shown
  leaf(u,w,du,dw,len,c,d){const e=u+du*len,f=w+dw*len,t=[0,0,1,0,1,d-c,0,d-c];this.q([u,c,w],[e,c,f],[e,d,f],[u,d,w],[-dw,0,du],t);this.q([e,c,f],[u,c,w],[u,d,w],[e,d,f],[dw,0,-du],t)}
  // flat face with a 0..1 uv (glass, air-con fronts) or 0..1 by metres (door and shutter leaves)
  face(a,b,c,d,w,metres){if(this.k==GL||this.k==RS){const x=Math.max(1,Math.min(255,Math.round((b-a)*32))),y=Math.max(1,Math.min(255,Math.round((d-c)*32))),X=this.X;if(this.k==GL)this.X=X+4*(Math.floor(Math.abs(a*7.31+c*3.77)*5)&3);this.q([a,c,w],[b,c,w],[b,d,w],[a,d,w],[0,0,1],[x+.002,y+.002,x+.998,y+.002,x+.998,y+.998,x+.002,y+.998]);this.X=X;return}const h=metres?d-c:1;this.q([a,c,w],[b,c,w],[b,d,w],[a,d,w],[0,0,1],[0,0,1,0,1,h,0,h])}
  wall(a,b,c,d,w,holes){let u=a;for(const h of holes){if(h[0]>u)this.q([u,c,w],[h[0],c,w],[h[0],d,w],[u,d,w],[0,0,1]);if(h[2]>c)this.q([h[0],c,w],[h[1],c,w],[h[1],h[2],w],[h[0],h[2],w],[0,0,1]);if(h[3]<d)this.q([h[0],h[3],w],[h[1],h[3],w],[h[1],d,w],[h[0],d,w],[0,0,1]);u=h[1]}if(b>u)this.q([u,c,w],[b,c,w],[b,d,w],[u,d,w],[0,0,1])}
  reveal(a,b,c,d,w,dep,arch){const e=w-dep,ao=this.ao;this.ao=[1,.5,.5,1].map(k=>k*ao);this.q([a,c,w],[a,c,e],[a,d,e],[a,d,w],[1,0,0]);this.ao=[.5,1,1,.5].map(k=>k*ao);this.q([b,c,e],[b,c,w],[b,d,w],[b,d,e],[-1,0,0]);this.ao=ao*.85;this.q([a,c,w],[b,c,w],[b,c,e],[a,c,e],[0,1,0]);this.ao=ao*.5;if(!arch)this.q([a,d,e],[b,d,e],[b,d,w],[a,d,w],[0,-1,0]);this.ao=ao}
  // fills between an elliptical arch and the top of a rectangular hole; band>0 adds a raised moulding
  arch(a,b,sp,top,w,dep,n=8,band=0,bc=null,back=false){const c=(a+b)/2,h=(b-a)/2,r=top-sp,pt=i=>{const t=Math.PI*(1-i/n);return[c+Math.cos(t)*h,sp+Math.sin(t)*r]},ao=this.ao,co=this.c;for(let i=0;i<n;i++){const p=pt(i),q=pt(i+1);this.q([p[0],p[1],w],[q[0],q[1],w],[q[0],top,w],[p[0],top,w],[0,0,1]);if(back)this.q([q[0],q[1],w-dep],[p[0],p[1],w-dep],[p[0],top,w-dep],[q[0],top,w-dep],[0,0,-1]);const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nu=(q[1]-p[1])/l,nv=-(q[0]-p[0])/l;this.ao=ao*.55;this.q([p[0],p[1],w-dep],[q[0],q[1],w-dep],[q[0],q[1],w],[p[0],p[1],w],[nu,nv,0]);this.ao=ao;
      if(band){const o=([x,y])=>[x+(x-c)/h*band,y+Math.max(0,(y-sp))/Math.max(r,.05)*band],P=o(p),Q=o(q),f=w+.05;this.c=bc;this.q([p[0],p[1],f],[q[0],q[1],f],[Q[0],Q[1],f],[P[0],P[1],f],[0,0,1]);this.q([P[0],P[1],f],[Q[0],Q[1],f],[Q[0],Q[1],w],[P[0],P[1],w],[-nu,-nv,0]);this.c=co}}}
  decal(a,b,c,d,w,t){const[x,y,s,h]=t;this.s(AT,[1,1,1]);this.q([a,c,w],[b,c,w],[b,d,w],[a,d,w],[0,0,1],[x,y,x+s,y,x+s,y+h,x,y+h])}
  // the noted floors as corners of triangles
  floors(){const o=[];for(const k of this.fl||[])o.push(k,k+1,k+2,k,k+2,k+3);this.fl=[];return o}
  // lod: big faces first in the index, and userData.lod[i] = how many index entries show the faces of at least LOD[i] metres (their short side)
  geo(lod){const n=this.n,g=new T.BufferGeometry(),A=(k,a,s,nm)=>g.setAttribute(k,new T.BufferAttribute(a.slice(0,n*s),s,nm));A('position',this.P,3);A('normal',this.N,4,true);g.setAttribute('aN',g.attributes.normal);/* same buffer, second name: three keeps one node per attribute name, and 'normal' is read as vec3 */A('aC',this.C,4,true);A('aK',this.K,4,true);A('aU',this.T,2);const m=n/4,ix=n>65535?new Uint32Array(m*6):new Uint16Array(m*6);let od;if(lod){const P=this.P,b=new Uint8Array(m),c=new Uint32Array(LOD.length+1),e=(p,q)=>Math.sqrt((P[p]-P[q])**2+(P[p+1]-P[q+1])**2+(P[p+2]-P[q+2])**2);od=new Uint32Array(m);
      for(let i=0,p=0;i<m;i++,p+=12){const u=Math.max(e(p,p+3),e(p+6,p+9)),v=Math.max(e(p+3,p+6),e(p+9,p)),t=this.K[16*i]==CA?Math.max(Math.min(u,v),.3*Math.max(u,v)):Math.min(u,v);let j=LOD.length-1;while(t<LOD[j])j--;b[i]=j;c[j]++}
      const at=new Uint32Array(LOD.length);g.userData.lod=[];let t=0;for(let j=LOD.length-1;j>=0;j--){at[j]=t;t+=c[j];g.userData.lod[j]=t*6}for(let i=0;i<m;i++)od[at[b[i]]++]=i;
      // the shadow has its own short index: no flat pictures, no shop rooms, nothing under 45 mm
      const sl=g.userData.shLod=new Array(LOD.length).fill(0),sx=n>65535?new Uint32Array(m*6):new Uint16Array(m*6);let s=0;for(let q=0;q<m;q++){const i=od[q],j=b[i];if(j<2)break;const f=this.Q[4*i];if(f==1||f!=2&&FLAT.has(this.K[16*i]))continue;const k=4*i;sx[s++]=k;sx[s++]=k+1;sx[s++]=k+2;sx[s++]=k;sx[s++]=k+2;sx[s++]=k+3;sl[j]=s}
      for(let j=LOD.length-2;j>=0;j--)sl[j]=Math.max(sl[j],sl[j+1]);g.userData.sh=new T.BufferAttribute(sx.slice(0,s),1)}
    for(let i=0,j=0;i<m;i++){const k=(od?od[i]:i)*4;ix[j++]=k;ix[j++]=k+1;ix[j++]=k+2;ix[j++]=k;ix[j++]=k+2;ix[j++]=k+3}g.setIndex(new T.BufferAttribute(ix,1));this.n=0;if(LITE&&this.cap>1<<15){this.cap=1<<15;for(const[k,s]of Object.entries({P:3,N:4,C:4,K:4,T:2,Q:1}))this[k]=new this[k].constructor(this.cap*s)}return g}}

// ------- palettes: must stay in step with pal()/shut() and the hashes in world.js, or colours jump when detail loads -------
export const PAL=[[.95,.92,.84],[.97,.95,.90],[.56,.79,.82],[.97,.80,.46],[.91,.60,.49],[.67,.84,.68],[.97,.89,.66],[.50,.67,.87],[.95,.80,.66],[.90,.89,.85],[.95,.73,.72],[.76,.87,.90]],SHU=[[.10,.27,.22],[.36,.20,.12],[.13,.26,.40],[.45,.13,.10],[.30,.38,.33],[.55,.52,.45]];
export const pal=h=>PAL[Math.min(11,h*12|0)],shut=h=>SHU[Math.min(5,h*6|0)],blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),mul=(a,k)=>a.map(x=>x*k);
export const TRIM=[.93,.91,.85],CONC=[.60,.58,.54],WOOD=[.36,.24,.15];
export const bays=L=>Math.max(1,Math.floor(L/5.6+.35)),CEIL=3.2,BEAM=2.95;

// shortcut: pots and crates have no collision, add circles to b.cols in world.js if people should bump into them
// potted plant or, without a pot, a weed growing from a crack
export function plant(F,u,v,w,s,r,pot=true){if(pot){F.s(CA,[[.45,.24,.17],[.22,.34,.36],[.62,.58,.50],[.16,.17,.17]][r*39%4|0],.9);F.box(u-.13*s,u+.13*s,v,v+.24*s,w-.13*s,w+.13*s,15);v+=.22*s}
  F.s(CA,r<.5?[.20,.36,.14]:[.33,.42,.17],.85);for(let i=0;i<9;i++){const a=i*2.4+r*9,l=(.38+.3*((i*7)%5)/5)*s,h=.05*s,c=Math.cos(a),q=Math.sin(a),m=l*.45,A=[u+c*m,v+l*.75,w+q*m],B=[u+c*l*.95,v+l*(.55+.3*(i%3)),w+q*l*.95],x=-q*h,z=c*h;
    F.q([u-x*.3,v,w-z*.3],[u+x*.3,v,w+z*.3],[A[0]+x,A[1],A[2]+z],[A[0]-x,A[1],A[2]-z],[c*.5,.8,q*.5]);F.q([A[0]-x,A[1],A[2]-z],[A[0]+x,A[1],A[2]+z],B,B,[c*.3,.9,q*.3]);F.q([u+x*.3,v,w+z*.3],[u-x*.3,v,w-z*.3],[A[0]-x,A[1],A[2]-z],[A[0]+x,A[1],A[2]+z],[-c*.5,.4,-q*.5]);F.q([A[0]+x,A[1],A[2]+z],[A[0]-x,A[1],A[2]-z],B,B,[-c*.5,.4,-q*.5])}}
// raised four-sided boss, and a garland hanging between two points
export const gem=(F,x,y,rx,ry,w,h)=>{const c=[x,y,w+h],P=[[x-rx,y,w],[x,y-ry,w],[x+rx,y,w],[x,y+ry,w]];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],n=[(a[0]+b[0]-2*x)*h,(a[1]+b[1]-2*y)*h,rx*ry],l=Math.hypot(...n);F.q(a,b,c,c,n.map(q=>q/l))}};
const swag=(F,a,b,y,d,t=.09)=>{const f=q=>y-d*4*q*(1-q),n=8;for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,x=a+(b-a)*p,z=a+(b-a)*q,h=t*(.6+1.6*p*(1-p)),j=t*(.6+1.6*q*(1-q));F.q([x,f(p)-h,.01],[z,f(q)-j,.01],[z,f(q),.075],[x,f(p),.075],[0,-.45,.89]);F.q([x,f(p),.075],[z,f(q),.075],[z,f(q)+h*.5,.01],[x,f(p)+j*.5,.01],[0,.8,.6])}gem(F,a,y,.09,.12,.01,.08);gem(F,b,y,.09,.12,.01,.08)};
export const ghost=(F,a,b,c,d,w,t,col,X)=>{F.decal(a,b,c,d,w,t);const n=F.n-4;for(let i=0;i<4;i++){F.K[4*(n+i)]=GH;F.K[4*(n+i)+3]=X;for(let j=0;j<3;j++)F.C[4*(n+i)+j]=col[j]*255}};

export function* facade(F,b,o){if(b.st==0)yield*shophouse(F,b,o);else{o.sign=A_H;o.mark=A_M;yield*ordinary(F,b,o)}}

// colour of the bare side walls, also used for roof gables
export const sideCol=b=>blend(b.R?.wall||pal(fr(b.seed*5.317)),[.70,.67,.60],.45);
// a wall counts as hidden only when a neighbour stands against its whole length
export const hidden=(o,e)=>[.12,.5,.88].every(t=>o.inside(e.x+t*e.L*e.nz+.7*e.nx,e.z-t*e.L*e.nx+.7*e.nz));
