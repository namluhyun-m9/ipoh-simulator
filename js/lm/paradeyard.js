// The service yard behind Ipoh Parade, between its south wall and the hotel: car park way out, loading dock with three doors, drain, bins, paving up to the street.
// A guess, drawn after what the backs of Malaysian malls of that size have in common; no public photo shows this side. Called by build() of parade.js, which hands over its own small helpers.
// Frame of q: X to the right when one looks at the wall, Z out of the wall, y=0 the shop floor. The land lies about .4 m lower and is asked from the map (h).
import {mat,night,T} from './kit.js';import {lime} from './old.js';import {fb,fb2} from '../noise.js';
import {positionLocal,positionWorld,vec2,vec3,float,fract,abs,step,smoothstep,mix,color} from 'three/tsl';
const SIGN={dock:[0,0,512,96],out:[0,96,256,96],m3:[256,96,128,96],smoke:[0,192,256,128],park:[256,192,256,128],n0:[0,320,128,128],n1:[128,320,128,128],n2:[256,320,128,128],fire:[384,320,128,64],slow:[384,384,128,64],p0:[0,448,192,252],p1:[192,448,192,252]};
const sheet=()=>mat.picture('paradeYard',512,704,x=>{x.textAlign='center';x.textBaseline='middle';const t=(k,bg,fg,l,s)=>{const[a,b,w,h]=SIGN[k];x.fillStyle=bg;x.fillRect(a,b,w,h);x.fillStyle=fg;l.forEach((v,i)=>{x.font= $t`800 ${s}px Arial,Helvetica,sans-serif`;x.fillText(v,a+w/2,b+h*(i+1)/(l.length+1)+(l.length>1?(i-.5)*s*.18:2),w-16)})};
  t('dock','#23306e','#f1efe8',['PUNGGAH BARANG  ·  LOADING'],44);t('out','#2c6b3f','#f1efe8',['KELUAR'],60);t('m3','#efc52f','#1c1c1c',['3.0 m'],42);t('smoke','#e9e6dd','#a52a22',['DILARANG','MEROKOK'],36);t('park','#e9e6dd','#23262a',['JANGAN LETAK','KERETA DI SINI'],30);
  for(let i=0;i<3;i++)t('n'+i,'#d9d5ca','#23262a',[''+(i+1)],110);t('p0','#b8322a','#f6e3b0',['JUALAN','GILA-GILA','70%'],38);t('p1','#1f5a66','#f1efe8',['PARKIR','RM2','SEHARI'],44);
  x.fillStyle='#f6e3b0';x.beginPath();x.arc(96,672,14,0,7);x.arc(130,672,14,0,7);x.arc(62,672,14,0,7);x.fill();x.fillStyle='#e9b949';x.fillRect(212,664,152,14);
  t('fire','#a52a22','#f1efe8',['API  FIRE'],24);t('slow','#efc52f','#1c1c1c',['PERLAHAN'],24)},{rough:.6});
let M;const mats=()=>M??=(()=>{const N=o=>new T.MeshStandardNodeMaterial(o),P=positionLocal,W=positionWorld,jt=(v,s,w)=>smoothstep(w,w*.4,abs(fract(v.div(s)).sub(.5)).mul(s));
  // worn concrete of the yard: slabs of 4.5 m, tar in the joints, oil and tyre marks
  const y=N({roughness:.92}),a=fb2(W.xz.mul(.6)),b=fb(W.xz.mul(.13)),oil=smoothstep(.6,.76,fb(W.xz.mul(.42).add(7))),j=jt(P.x,4.5,.03).max(jt(P.z,4.5,.03));y.colorNode=mix(vec3(.235,.23,.215),vec3(.33,.32,.295),b).mul(a.mul(.42).add(.78)).mul(oil.mul(-.5).add(1)).mul(j.mul(-.55).add(1));
  // steel grate over the drain, and clay pavers towards the street
  const g=N({roughness:.55,metalness:.3});g.colorNode=vec3(.30,.29,.27).mul(step(.42,fract(P.x.div(.07))).mul(.85).add(.1));
  const p=N({roughness:.88}),u=P.x.div(.4),v=P.z.div(.2),r=fract(v.floor().mul(.5)),e=abs(fract(u.add(r)).sub(.5)).mul(.4),f=abs(fract(v).sub(.5)).mul(.2),id=fract(u.add(r).floor().mul(.731).add(v.floor().mul(.317)));p.colorNode=mix(vec3(.38,.22,.16),vec3(.47,.31,.235),id).mul(fb2(W.xz.mul(.5)).mul(.4).add(.78)).mul(smoothstep(.2,.185,e).mul(smoothstep(.1,.09,f)).mul(.45).add(.55));
  return{y,g,p}})();
export function yard(k,{pb,pc,cb,roller,louvre,deck,hedge,palm,strip,C},h,far){const{y:slab,g:grate,p:pavers}=mats();
  k.at(-2.9,0,-125.5,Math.PI,q=>{const E=(...a)=>pb(q,'paint',...a),G=(X,Z)=>h(-2.9-X,-125.5-Z),YEL=0xe2b52b,BLK=0x26272a,GREY=0x8d9092,STEEL=0xb5b8b6;
    const sg=(c,x,y,z,w,hh,ry=0)=>{const[a,b,p,r]=SIGN[c],g=new T.PlaneGeometry(w,hh),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(a+2+u.getX(i)*(p-4))/512,1-(b+2+(1-u.getY(i))*(r-4))/704);q.add(sheet(),g,x,y,z,ry)};
    // ground that follows the land
    const lay=(m,x0,x1,z0,z1,up)=>{const a=Math.max(1,Math.round((x1-x0)/6)),b=Math.max(1,Math.round((z1-z0)/6)),g=new T.PlaneGeometry(x1-x0,z1-z0,a,b);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i)+(x0+x1)/2,Z=p.getZ(i)+(z0+z1)/2;p.setXYZ(i,X,G(X,Z)+up,Z)}q.add(m,g)};
    lay(slab,-34.2,24.2,0,16.2,.09);lay(pavers,-50,-34.2,.4,27.5,.1);lay(pavers,-34.2,24.2,16.2,18.7,.17);lay(pavers,-34.2,-31,18.7,27.5,.1);
    const porch=()=>q.wall(lime(0xcfc8b8,{age:.7,foot:.6}),-37.9,-.6,.28,8.4,5.6,far?[]:[{x:-2.2,y:.6,w:1.1,h:2.2}],.3);
    if(far){porch();cb(q,10.2,-.6,1.5,20,1.15,2.9);for(const x of[3.4,10.2,17])E(0x949b9c,x,.55,.03,4,3.5,.05);E(0x2a2c2e,-24,-.3,.03,6.6,3.5,.05);E(0x9fa6a4,10.2,4.75,2,20.6,.1,4.1);E(0xe8e6de,3.4,.6,6.7,2.3,2.4,5.3);return}
    for(let i=0;i<29;i++)E(i%2?0xe7e5df:0x2b2c2d,-33.2+i*2,G(-33+i*2,16.1)-.1,16.12,2,.29,.2);
    // drain along the wall
    E(0x9a968c,-5,G(-5,1.2)-.1,.92,58,.2,.16);E(0x9a968c,-5,G(-5,1.2)-.1,1.6,58,.2,.16);q.box(grate,-5,G(-5,1.2)-.1,1.26,58,.185,.52);
    // ---- wall: painted, streaked by rain; openings of the car park decks above, doors below ----
    const D0=.55,DOOR=[3.4,10.2,17],up=[],low=[{x:-24,y:-.3,w:6.6,h:3.5},{x:-14.6,y:.02,w:1.1,h:2.15},{x:22.4,y:.02,w:1.1,h:2.15},...DOOR.map(x=>({x,y:D0,w:4,h:3.5}))];
    for(let i=0;i<6;i++)for(const y of[16,20.2])up.push({x:-28.8+i*8.4,y,w:6.9,h:1.9});
    const paint=lime(0xd3cec0,{age:.95,ledges:[5.3,9.9,14.5,24.4],foot:.7}),dado=lime(0x8f918c,{age:.9,foot:.8});
    const cut=(l,a,b)=>l.filter(o=>o.y>=a-.4&&o.y<b).map(o=>({...o,y:o.y-a}));
    q.wall(dado,0,-.6,0,67,.6,[{x:-24,y:0,w:6.6,h:.599}],.4);q.wall(paint,0,0,0,67,24.4,[...low.map(o=>({...o,y:Math.max(0,o.y),h:o.y<0?o.h+o.y:o.h})),...up],.4);cb(q,0,24.4,-.1,67,.28,.8);
    for(const y of[5.2,9.8,14.4])E(0xaaa598,0,y,.03,66.8,.1,.08);for(const x of[-32.4,-19.4,-10.8,-.4,20.4])E(0xb9b4a7,x,-.5,.06,.5,24.8,.14);
    for(let i=0;i<12;i++)deck(q,up[i].x,up[i].y,6.9,1.9,i*3+1,i%3!=1);for(const[a,b]of[[-19.9,-20.6],[-7,-6.2]])strip(q,a,b,5.4,24.2);
    // ---- way out of the car park ----
    q.at(-24,0,0,0,q=>{const E=(...a)=>pb(q,'paint',...a),g0=G(-24,0)+.1;for(const s of[-1,1]){cb(q,s*3.4,g0-.1,-5.4,.3,3.9,10.6);E(YEL,s*3.32,g0,.2,.34,1.1,.5);E(BLK,s*3.32,g0+.4,.21,.35,.25,.5);E(YEL,s*3.32,g0+1.1,.12,.2,2.5,.2);for(let i=0;i<4;i++)E(i%2?YEL:BLK,s*3.22,g0+.35,-1.4-i*1.1,.05,.5,1.1)}
      const f=new T.BoxGeometry(6.5,.2,10.4);q.add(slab,f,0,g0+.62,-5.2,0,.16);E(0x35373a,0,0,-10.5,6.6,3.6,.2);E(0x55575a,0,3.2,-5.4,6.6,.12,10.6);for(let i=0;i<4;i++)q.box(C.lamp,1.6,3.1,-1.2-i*2.6,.16,.07,1.3);
      for(let i=0;i<14;i++)E(i%2?YEL:BLK,-3.2+i*.492,2.86,.24,.492,.18,.08);for(const s of[-2.6,2.6])E(GREY,s,3.03,.24,.03,.35,.03);sg('out',-1.2,3.62,.3,2.6,.9);sg('m3',1.5,3.62,.3,1.15,.86);E(0x3a3c3e,0,3.14,.2,6.8,.96,.1);
      // ticket post and raised arm
      E(0xd8d5cc,2.35,g0,1.5,.5,1.25,.4);E(0x2a2d31,2.35,g0+.75,1.71,.34,.34,.03);E(0xb03028,-2.6,g0,1.7,.4,1.05,.36);for(let i=0;i<8;i++)E(i%2?0xb03028:0xeceae4,-2.6+Math.sin(.22)*(i+.5)*.42,g0+.95+i*.41,1.7,.09,.42,.05,0,0,-.22);
      for(let i=0;i<11;i++)E(i%2?YEL:BLK,-2.75+i*.55,g0-.07,3.3,.55,.1,.4)});
    // ---- loading dock ----
    const gd=G(10,3),dx=10.2,dw=20;cb(q,dx,gd-.3,1.5,dw,D0-gd+.3,2.9);for(let i=0;i<20;i++)E(i%2?YEL:BLK,dx-dw/2+.5+i,D0-.18,2.97,1,.185,.05);
    for(const[i,x]of DOOR.entries()){for(const s of[-1,1])for(const e of[0,.42])E(0x17181a,x+s*1.25+e*s,gd+.35,3.02,.3,.5,.18);
      if(i==1){for(let n=0;n<8;n++)E(n%2?0x8b9294:0x9ba2a3,x,D0+2.4+n*.14,-.2,4,.12,.05);cb(q,x-2.2,D0-.1,-3,.2,3.8,5.6);cb(q,x+2.2,D0-.1,-3,.2,3.8,5.6);E(0xa8a498,x,D0-.12,-3,4.4,.12,5.6);E(0x6d6a63,x,D0,-5.7,4.4,3.6,.1);q.box(C.lamp,x,D0+3.3,-2.4,1.4,.05,.14);
        for(let n=0;n<14;n++){const a=n%5,b=n/5|0;E([0xb08a5a,0xa67f50,0xbd9a69][n%3],x-1.35+a*.68,D0+.14+b*.5,-2.3-(n%2)*.3,.6,.47,.55)}E(0x7d6040,x,D0,-2.4,3.6,.13,1.1)}
      else q.at(x,D0,0,0,b=>roller(b,0,4,3.5));
      sg('n'+i,x-2.65,D0+2.7,.05,.6,.6)}
    // sheet roof on brackets, lamps under it
    q.box(mat.steel(),dx,4.75,2,dw+.6,.05,4.1);for(let i=0;i<69;i++)E(0x9fa6a4,dx-dw/2-.1+i*.297,4.79,2,.09,.045,4.1);E(0x6f7674,dx,4.6,4.06,dw+.7,.24,.06);for(let i=0;i<6;i++){const x=dx-dw/2+.3+i*3.88;E(GREY,x,4.55,2,.1,.2,4);q.add(mat.steel(),new T.CylinderGeometry(.035,.035,4.35,6),x,5.65,1.95,0,1.12);if(i<5)q.box(C.lamp,x+1.94,4.62,2.3,1.5,.06,.16)}
    sg('dock',dx,5.62,.06,6.2,1.16);
    // steps with a rail, wheel stops and painted bays
    for(let i=0;i<4;i++)cb(q,dx+dw/2+.75,gd-.2,2.5-i*.36,1.4,(i+1)*(D0-gd)/4+.2,.36);for(const s of[.12,1.4]){for(const z of[2.6,1.3])E(YEL,dx+dw/2+s,(z>2?gd:D0-.1),z,.05,1.05,.05);E(YEL,dx+dw/2+s,gd+1.02,1.95,.05,.05,1.5,0,-.55)}
    for(let i=0;i<4;i++){const x=[.2,6.8,13.6,20.2][i],l=9;for(let n=0;n<3;n++){const z=5+n*3;E(0xd9d6cc,x,G(x,z)+.093,z,.13,.012,3.02,0,0,0,4)}}for(let i=0;i<9;i++)E(YEL,-13.4+i*1.35,G(-8,3)+.092,3.1,.14,.012,3.4,.6,0,0,4);for(const z of[1.9,4.5])E(YEL,-8,G(-8,z)+.092,z,12.2,.012,.12,0,0,0,4);
    // a lorry backed up to the first door
    q.at(3.4,G(3.4,8)+.1,6.7,0,q=>{const E=(...a)=>pb(q,'paint',...a);E(0xe8e6de,0,1.02,0,2.3,2.35,5.3);E(0x2c4a6e,0,1.75,0,2.33,.34,5.32);E(0xb9bab4,0,.98,0,2.36,.07,5.36);E(0x2b2d30,0,.55,.4,.9,.35,6.6);E(0xd9d7ce,0,.55,3.75,2.1,1.66,1.6);E(0x1a2024,0,1.55,4.56,1.86,.66,.06);for(const s of[-1,1]){E(0x1a2024,s*1.04,1.55,3.95,.04,.56,.9);E(0x9a9890,s*1.055,.62,3.4,.012,1.5,.02);E(0x9a9890,s*1.055,1.36,3.55,.02,.04,.16);E(0x2b2d30,s*1.24,1.5,4.45,.2,.4,.06)}E(0x3a3c3e,0,.85,4.59,1.3,.24,.05);E(0xd9d7ce,0,2.2,3.65,2.05,.14,1.6);E(0x2b2d30,0,.42,4.62,2.1,.26,.12);for(const s of[-1,1]){E(0xf0ecdc,s*.8,.75,4.62,.3,.2,.04);E(0xb03028,s*.95,.72,-2.7,.16,.22,.05);for(const z of[3.55,-1.6])q.add(C.paint,q.wheel??=pcw(),s*.92,.45,z)}});
    // ---- what collects along such a wall ----
    for(const x of[-14.6,22.4]){E(0x5f6d70,x,0,-.12,1.1,2.15,.06);E(STEEL,x+.36,1,-.06,.05,.16,.06);E(0x8d8a82,x,-.42,.55,1.5,.42,1.1);q.box(C.lamp,x,2.5,.12,.36,.14,.14)}
    E(0xa52a22,-16.6,.75,.12,.75,.95,.22);sg('fire',-16.6,1.9,.05,.62,.31);sg('smoke',-12.7,2.3,.05,1.05,.54);sg('park',-7.4,2.5,.05,1.5,.75);sg('slow',-19.4,2.6,.15,.9,.45);
    for(let i=0;i<4;i++)q.aircon(-11.2+i*1.5,3.3,.05);E(0x9ba2a3,-3.1,.5,.45,.8,19.5,.62);for(let i=0;i<8;i++)E(0x7f8685,-3.1,2.4+i*2.4,.45,.86,.07,.68);E(0x9ba2a3,-3.1,19.9,-.1,.8,.8,1.7);louvre(q,-8.6,7,3.2,1.6,.05);louvre(q,8.4,8,3.2,1.6,.05);
    for(const[x,w]of[[-28.4,.07],[-10.2,.08],[-1.6,.06],[21.1,.07],[23.3,.05]]){pc(q,'paint',0x9b968c,x,G(x,.3)+.2,.16,w,24,w,8);for(let y=1.4;y<24;y+=2.8)E(0x7f7a70,x,y,.09,.24,.05,.18)}
    // damp stains under the openings and by the pipes, moss at the foot
    for(let i=0;i<26;i++){const x=-32+i*2.17+Math.sin(i*7.3),w=.12+.3*Math.abs(Math.sin(i*3.1)),l=1.2+2.6*Math.abs(Math.sin(i*5.7)),y=i%3?15.85:20.05;q.add(stain(),new T.PlaneGeometry(w,l),x,y-l/2,.012)}
    // bins, pallets, flattened boxes
    for(let i=0;i<4;i++)q.at(-11.6+i*.86,G(-11,1)+.1,2.5,.06*(i%2?1:-1),q=>{const E=(...a)=>pb(q,'paint',...a),c=i==3?0x2b5a8c:0x2f6b43;E(c,0,.12,0,.62,.9,.7);E(c,0,1.02,.02,.68,.07,.78);E(BLK,0,.98,-.4,.6,.06,.06);for(const s of[-.27,.27])E(BLK,s,0,-.3,.06,.2,.2)});
    q.at(-6.4,G(-6,1)+.1,2.9,.05,q=>{const E=(...a)=>pb(q,'paint',...a);for(let i=0;i<5;i++){for(let n=0;n<5;n++)E(0x9c7d55,-.5+n*.25,.1+i*.15,0,.12,.025,1);for(const s of[-.42,0,.42])E(0x86693f,0,i*.15,s,1.12,.1,.09)}for(let i=0;i<4;i++)E(0xb08a5a,.02*i,.78+i*.09,0,1,.085,.8,.05*i)});
    q.at(18.4,G(18,8)+.1,8.6,.04,q=>{const E=(...a)=>pb(q,'paint',...a);E(0x35614a,0,.2,0,2.2,1.35,4.6);E(0x2b4f3c,0,1.55,0,2.34,.1,4.74);E(0x1c1d1e,0,1.58,0,2,.1,4.4);for(let i=0;i<6;i++)for(const s of[-1,1])E(0x2b4f3c,s*1.13,.2,-2+i*.8,.09,1.35,.12);for(let i=0;i<9;i++)E([0xb08a5a,0x33363a,0xcfcac0][i%3],Math.sin(i*5)*.7,1.5,-1.9+i*.45,.7,.3,.5,i,.2)});
    // ---- the open end of the porch: wall with a staff door, floor and kerb, so that nobody looks in under the building ----
    porch();E(0x54606a,-40.1,0,.1,1.1,2.2,.06);E(STEEL,-39.7,1,.16,.05,.16,.05);q.box(slab,-37.9,-.6,-1.6,8.4,.45,4);q.box(C.lamp,-40.1,2.5,.42,.36,.14,.14);
    for(const[i,x]of[-37.6,-35].entries()){E(0x3a3c3e,x,.55,.44,2,2.5,.07);sg('p'+i,x,1.8,.487,1.8,2.3)}q.box(pavers,-39,-.62,1.9,10.4,.4,3);louvre(q,-37.9,3.6,3.4,.8,.46);
    // planting towards the street
    for(const[x,z,l]of[[-42.4,12,5],[-42.4,21,5]]){E(0x9a968c,x,G(x,z)-.1,z,l+.5,.5,1.7);hedge(q,x,z,l,1.1,.7,undefined,G(x,z)+.35,26)}for(const[x,z]of[[-45.6,16.5],[-38.6,16.5],[-45.6,25.5]])q.at(x,G(x,z)+.05,z,0,b=>palm(b,0,0,x,.95))})}
let ST;const stain=()=>ST??=(()=>{const m=new T.MeshStandardNodeMaterial({transparent:true,depthWrite:false,roughness:1}),P=positionWorld;m.colorNode=vec3(.14,.135,.115);m.opacityNode=fb(vec2(P.x.add(P.z).mul(4),P.y.mul(.5))).mul(.42).sub(.09).clamp(0,.26);return m})();
const pcw=()=>{const g=new T.CylinderGeometry(.45,.45,.28,14);g.rotateZ(Math.PI/2);const u=g.attributes.uv,c=0x17181a;for(let i=0;i<u.count;i++)u.setXY(i,c>>8,(c&255)/255);return g};
