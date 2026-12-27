// Gerbang Malam, the older southern part: 180 m of white arched roof over Jalan Dato Tahwil Azhar from Jalan Sultan Iskandar to Jalan Mustapha Al-Bakri,
// the entrance arch with black script letters, brown and grey setts, black twin lamps. js/lm/gerbang.js holds the northern part with its stalls.
// Everything over the carriageway is higher than 4.6 m and all posts stand behind the kerb, so cars, stalls and people pass under it.
import {Kit} from './kit.js';import {when,wheels} from './hours.js';import {NIGHT,DAY,CARL,BAR,trestle,lite,parked,canopy} from './gerbang.js';
import {Set,C,G,L,cloth,thin,paveM,line,rng} from './setkit.js';import {step,max,mod,floor,fract,sin} from 'three/tsl';
const X=1215.15,Z=339.3,ROAD=[[1187.8-X,436.6-Z],[1206.1-X,371.5-Z],[1224.3-X,306.7-Z],[1242.5-X,242-Z]],S=line(ROAD),RY=Math.atan2(-S.at(100)[2],-S.at(100)[3]); // local +z looks back to Jalan Sultan Iskandar; s runs north from there, left = west
const OFF=4.75,BEAM=4.95,ARCH=9.3,AO=5.95;
const POSTS=[[12.5,19.7,26.6,32.4,41.6,47.7,54.9,62],[73,81,89.5,98,104.5,113,121.5,129.5],[140.5,148.5,156.5,165,171,180,190]]; // gaps: the two cross streets; lanes keep a free bay
const TW=[[64.4,-1],[71,1],[127.4,1],[142.8,-1],[192,-1],[192,1]]; // black twin lamps at the corners
const box=(s,o,w)=>{const p=S.at(s,o);return[p[0],p[1],w,w,0]};
export const info={id:'gerbangroof',name:'Gerbang Malam entrance',cat:'market',x:X,z:Z,ry:0,hide:0,clear:120,label:9,enter:S.at(5,0).slice(0,2),
  solid:[...POSTS.flat().flatMap(s=>[box(s,-OFF,.34),box(s,OFF,.34)]),box(ARCH,-AO,.8),box(ARCH,AO,.8),...TW.map(([s,o])=>box(s,o*4.4,.24))],
  clear2:(x,z)=>{const p=S.at(0),dx=x-X-p[0],dz=z-Z-p[1],s=dx*p[2]+dz*p[3],o=dz*p[2]-dx*p[3];return s>7&&s<194&&Math.abs(o)<5.6}};
// under the roof: stalls on both sides from six, a car's width free between them and the back lanes open; by day the cars of the shops
const RUNS=[[13.8,32.4],[37.8,61.4],[74.2,99.4],[104.8,128.6],[141.8,166.1],[171.5,189]],SO=3.2,PIT=3.1,yaw=s=>{const p=S.at(s);return Math.atan2(p[2],p[3])},CARS=[];
{const q=rng(23);for(const[a,b]of RUNS)for(const o of[-1,1])for(let s=a+2.4;s<b-2.4;s+=5.7)if(q()<.62)CARS.push([s+q()*.5-.2,o,q()*5|0,q()*8|0]);const n=info.solid.length;
  for(const[a,b]of RUNS)for(const o of[-1,1]){const m=(a+b)/2,p=S.at(m,o*(SO+.15));info.solid.push([p[0],p[1],2.6,b-a,yaw(m)])}const e=info.solid.length;
  for(const[s,o,t]of CARS){const p=S.at(s,o*3.45);info.solid.push([p[0],p[1],1.75,CARL[t],yaw(s)])}info.hours=[[...NIGHT,n,e],[...DAY,e,info.solid.length]]}
const BS=[11.6,62.9,72.6,130.2,140.2,190.6];{const n=info.solid.length;for(const s of BS)for(const o of BAR){const p=S.at(s,o);info.solid.push([p[0],p[1],2,.4,yaw(s)])}info.hours.push([...NIGHT,n,info.solid.length])} // trestles at the ends and at the two cross streets
export const traders=()=>{const o=[];rows((p,ry)=>o.push([p[0]-Math.sin(ry)*.45,p[1]-Math.cos(ry)*.45,ry]));return o};
const rows=f=>{for(const[a,b]of RUNS){const n=Math.floor((b-a)/PIT),u=(b-a)/n;for(let j=0;j<n;j++)for(const o of[-1,1]){const s=a+(j+.5)*u,p=S.at(s,o*SO),c=S.at(s);f(p,Math.atan2(c[0]-p[0],c[1]-p[1]),j,o,s)}}};
const SH=[1024,512],R={script:[0,0,1024,190],banner:[0,196,1024,170],ipoh:[4,372,60,136],note:[80,372,180,136]};
function draw(c,W,H){c.clearRect(0,0,W,H);c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#3b1f16';c.font='italic bold 150px "Monotype Corsiva","Apple Chancery","URW Chancery L","Z003",Georgia,serif';/* a thin tube of warm light runs round each letter, so that the name is read at night too */c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#e8a94a';c.strokeText('Gerbang',270,96,490);c.strokeText('Malam',770,96,440);c.fillText('Gerbang',270,96,490);c.fillText('Malam',770,96,440);
  const[x,y,w,h]=R.banner,r=rng(41),K=['#d8262c','#f2c230','#2a62b4','#2f9a57','#e9742c','#fff'];{const g=c.createLinearGradient(x,y,x+w,y+h*.6);g.addColorStop(0,'#c6d92e');g.addColorStop(.12,'#d4262a');g.addColorStop(.36,'#c22428');g.addColorStop(.46,'#4a2f2a');g.addColorStop(.72,'#8a8f3a');g.addColorStop(.86,'#b9d52a');g.addColorStop(1,'#d8e23c');c.fillStyle=g;c.fillRect(x,y,w,h)}c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=0;i<90;i++){c.globalAlpha=.25+r()*.5;c.fillStyle=K[r()*6|0];c.beginPath();c.arc(x+w*(.42+r()*.34),y+r()*h*.7,2+r()*7,0,7);c.fill()}c.restore();
  c.globalAlpha=1;c.font='italic bold 78px Arial, sans-serif';c.lineWidth=12;c.strokeStyle='#10131c';c.lineJoin='round';c.strokeText('Selamat datang',w/2,y+66,640);c.fillStyle='#ffe25a';c.fillText('Selamat datang',w/2,y+66,640);c.font='bold 34px Arial, sans-serif';c.lineWidth=8;c.strokeText('PASAR MALAM IPOH  ·  6 PM - 12 AM',w/2,y+132,640);c.fillStyle='#fff';c.fillText('PASAR MALAM IPOH  ·  6 PM - 12 AM',w/2,y+132,640);
  {const[a,b,d,e]=R.ipoh;c.fillStyle='#f3dfe2';c.fillRect(a,b,d,e);c.fillStyle='#c3202c';c.font='bold 34px Arial, sans-serif';[...'IPOH'].forEach((t,i)=>c.fillText(t,a+d/2,b+20+i*32))}
  {const[a,b,d,e]=R.note;c.fillStyle='#1d57a6';c.fillRect(a,b,d,e);c.fillStyle='#fff';c.font='bold 25px Arial, sans-serif';c.fillText('TUTUP KEPADA',a+d/2,b+34,d-16);c.fillText('KENDERAAN',a+d/2,b+66,d-16);c.fillText('5 PM - 1 AM',a+d/2,b+104,d-16)}}
const WH=C(0xdfe1dc,.5,.14),WT=thin(WH),BK=C(0x17181a,.42,.05),FAB=cloth(0xe9e4d4,.3),rise=t=>BEAM+.25+1.75*Math.sin(Math.max(0,Math.min(1,t))*Math.PI)**.8;
export function build(H){const k=new Set(info,H),r=rng(9),gy=(s,o)=>{const p=S.at(s,o);return k.y(p[0],p[1])},P=(s,o,h)=>{const p=S.at(s,o);return[p[0],k.y(p[0],p[1])+h,p[1]]},Q=(s,o,h)=>{const p=S.at(s,o),c=S.at(s);return[p[0],k.y(c[0],c[1])+h,p[1]]},at=(s,o,h,f)=>k.at(...P(s,o,h),RY,f);
  const all=POSTS.flat(),glow=(x,z)=>{const p=S.at(0),s=(x-p[0])*p[2]+(z-p[1])*p[3];let g=.06;for(const q of all)g+=Math.exp(-((s-q)**2)/9)*.34;return g};
  k.pave(ROAD,2.9,.1385,6.6,194.5,0x6e655c,glow,{A:2});
  // steel: posts, arched truss of two chords, tie beam
  const hoop=s=>{const top=[],low=[];for(let i=0;i<=10;i++){const t=i/10,o=(t-.5)*2*OFF;top.push(Q(s,o,rise(t)-.06));if(i>0&&i<10)low.push(Q(s,o,rise(t)-.42))}k.tube(WH,top,.065,5);k.tube(WH,low,.04,4);for(let i=1;i<9;i++)k.tube(WT,[top[i],low[i]],.02,3);
    for(const e of[-1,1]){at(s,e*OFF,0,q=>{q.box(C(0x9a988f,.9,.05),0,-.2,0,.46,.32,.46);q.cyl(WH,0,.1,0,.1,BEAM+.12,.09,8);q.box(WH,0,.12,0,.3,.03,.3);q.box(C(0xe0a92e,.6),0,.95,0,.215,.28,.215)});k.tube(WH,[P(s,e*OFF,3.9),P(s,e*(OFF-.95),BEAM+.02)],.035,4)}
    k.tube(WH,[Q(s,-OFF,BEAM),Q(s,OFF,BEAM)],.05,4);for(const o of[-2.4,2.4])k.tube(WT,[Q(s,o,BEAM),Q(s,o,rise(.5+o/OFF/2)-.42)],.025,3);
    for(const o of[-2.7,2.7]){const b=Q(s,o,BEAM-.17);k.cyl(thin(BK),b[0],b[1]+.05,b[2],.11,.08,.05,7);k.ball(L(0xfff4de,6),b[0],b[1]+.02,b[2],.085,1)}};
  for(const g of POSTS){g.forEach(hoop);
    for(let i=0;i<g.length-1;i++){const a=g[i],b=g[i+1],len=b-a,p=[],ix=[],NX=14,NZ=4; // the fabric: dips a little between the hoops and has a turned-down edge
      for(let j=0;j<=NZ;j++)for(let x=0;x<=NX;x++){const v=j/NZ,t=-.045+1.09*x/NX,e=x==0||x==NX,o=(t-.5)*2*OFF;p.push(...Q(a+.12+(len-.24)*v,o,rise(t)+.04-(e?.2:0)-.17*4*v*(1-v)*(e?.3:1)))}
      for(let j=0;j<NZ;j++)for(let x=0;x<NX;x++){const c=j*(NX+1)+x;ix.push(c,c+1,c+NX+1,c+1,c+NX+2,c+NX+1)}k.raw(FAB,p,null,ix);
      for(const o of[-OFF,-2.4,2.4,OFF])k.tube(o*o>20?WH:WT,[Q(a,o,rise(.5+o/OFF/2)-(o*o>20?.1:.3)),Q(b,o,rise(.5+o/OFF/2)-(o*o>20?.1:.3))],.04,4);
      // gutters, coloured cloth triangles and lit diamonds under the crown
      for(const e of[-1,1])k.tube(WT,[Q(a,e*(OFF+.42),BEAM-.02),Q(b,e*(OFF+.42),BEAM-.02)],.07,5);
      const m=(a+b)/2,z=i%2?1:-1,A=Q(m-len*.36,-2.9*z,5.62),B=Q(m+len*.36,2.9*z,5.7),M=Q(m,.5*z,5.32),D=Q(m+len*.1,-1.6*z,5.5);k.raw(cloth(i%2?0xc92a2a:0xe8b92c,.5),[...A,...M,...D],null,[0,1,2]);k.raw(cloth(i%2?0xe8b92c:0x2f5fae,.5),[...B,...M,...D],null,[0,1,2]);
      k.wire(BK,Q(m,-OFF+.3,5.4),Q(m,OFF-.3,5.4),.22,.007,6);for(let j=0;j<5;j++){const o=-3.2+j*1.6,t=(o+OFF-.3)/(2*OFF-.6),c=Q(m,o,5.4-.88*t*(1-t));k.tube(thin(BK),[c,[c[0],c[1]-.12,c[2]]],.006,3);k.ball(L(j%3==1?0xb8f05a:0xffc53d,2.6),c[0],c[1]-.3,c[2],.17,0,[1,1.05,.45])}}}
  // the arch: two lattice legs, a banner, the name in black letters
  at(ARCH,0,0,q=>{const yl=gy(ARCH,0);for(const e of[-1,1]){const y0=gy(ARCH,e*AO)-yl;q.box(C(0x9a988f,.9,.05),e*AO,y0-.25,0,.86,.5,.86);for(const a of[-.24,.24])for(const b of[-.24,.24])q.cyl(WH,e*AO+a,y0+.25,b,.055,8.3,.055,7);
      for(let i=0;i<11;i++){const y=y0+.5+i*.72,f=i%2?1:-1;for(const b of[-.24,.24]){q.tube(WT,[[e*AO-.24*f,y,b],[e*AO+.24*f,y+.7,b]],.022,4);q.tube(WT,[[e*AO+b,y,-.24*f],[e*AO+b,y+.7,.24*f]],.022,4)}}
      q.box(WH,e*AO,y0+8.5,0,.62,.06,.62);for(const f of[1,-1])q.pic(R.ipoh,SH,e*AO,y0+3.7,f*.32,.42,.95,f>0?0:Math.PI,{lit:.35});q.box(WH,e*AO,y0+3.66,0,.46,1.03,.6);q.pic(R.note,SH,e*AO,y0+1.7,.31,.62,.47,0,{lit:.25})}
    for(const y of[5.05,6.72,8.35])for(const b of[-.2,.2])q.tube(WH,[[-AO,y,b],[AO,y,b]],.055,6);for(let i=0;i<=8;i++)for(const b of[-.2,.2])q.tube(WT,[[-5.4+i*1.35,5.05,b],[-5.4+i*1.35,8.35,b]],.025,4);
    q.box(C(0x3a3c40,.7),0,5.12,0,10.7,1.56,.34);for(const f of[1,-1])q.pic(R.banner,SH,0,5.1,f*.19,10.8,1.6,f>0?0:Math.PI,{lit:.75});q.pic(R.script,SH,0,6.6,.3,10.6,1.96,0,{lit:1.4})
    for(let i=0;i<5;i++)for(const f of[1,-1]){const x=-4+i*2;q.tube(thin(BK),[[x,5.05,f*.2],[x,4.92,f*.75]],.02,4);q.box(thin(BK),x,4.84,f*.8,.26,.15,.12);q.box(L(0xfff0d0,3),x,4.99,f*.8,.2,.012,.09)}
    for(let i=0;i<=26;i++)q.ball(L(0xffc26a,2.4),-5.85+i*.45,8.44,.24,.045,0)});
  // black twin lamps: fluted post, two scrolled arms with bell shades
  const twin=(s,o)=>at(s,o,0,q=>{q.lathe(BK,0,-.1,0,[[.19,0],[.19,.28],[.12,.42],[.1,.95],[.13,1],[.13,1.08],[.065,1.2],[.05,4.7],[.08,4.75],[.05,4.85],[.035,5.5],[.07,5.56],[0,5.75]],10);for(const e of[-1,1]){const a=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI;a.push([e*(.38-.38*Math.cos(t)),4.8+.42*Math.sin(t),0])}q.tube(BK,a,.024,5);const c=[];for(let i=0;i<=9;i++){const t=i/9;c.push([e*(.3+Math.cos(t*6)*.16*(1-t*.8)),4.72+Math.sin(t*6)*.16*(1-t*.8),0])}q.tube(thin(BK),c,.012,4);q.lathe(BK,e*.76,4.45,0,[[.2,0],[.17,.06],[.07,.17],[.05,.3],[0,.34]],10);q.ball(L(0xffd9a0,3.4),e*.76,4.45,0,.11,1)}});
  for(const[s,o]of TW)twin(s,o*4.4);
  // the real letters need a surface behind them only at the edges; setts: a brown band each 2.4 m and a chequer field
  const g=k.end({sheet:['gerbangroof',...SH,draw],pave:paveM('gerbang',(q,c)=>max(step(mod(c.y,2.4),.42),step(2.62,c.x.abs())).max(step(.72,fract(sin(c.x.mul(41.3).add(c.y.mul(17.7))).mul(437.5))).mul(.6)).mul(.6))});
  const n=new Kit(),d=new Kit(),q=rng(77);let i=0;rows((p,ry)=>{const s=(q()*1e9|0)+1;n.at(p[0],k.y(p[0],p[1])+.03,p[1],ry,t=>lite(t,i,rng(s)));i++});for(const s of BS)for(const o of BAR){const p=S.at(s,o);n.at(p[0],k.y(p[0],p[1])+.03,p[1],yaw(s),trestle)}for(const[s,o,t,c]of CARS){const p=S.at(s,o*3.45);d.at(p[0],k.y(p[0],p[1])+.03,p[1],yaw(s),e=>parked(e,t,c))}
  g.add(when(n.done(),...NIGHT),wheels(when(d.done(),...DAY)));return g}
export function far(H){const k=new Set(info,H),Q=(s,o,h)=>{const p=S.at(s,o),c=S.at(s);return[p[0],k.y(c[0],c[1])+h,p[1]]};for(const g of POSTS){const a=g[0],b=g[g.length-1],n=6,p=[],ix=[];for(let j=0;j<2;j++)for(let i=0;i<=n;i++){const t=i/n;p.push(...Q(j?b:a,(t-.5)*2.1*OFF,rise(t)))}for(let i=0;i<n;i++)ix.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);k.raw(FAB,p,null,ix);for(const s of g)for(const e of[-1,1])k.tube(WT,[Q(s,e*OFF,0),Q(s,e*OFF,5.1)],.11,3)}
  const c=S.at(ARCH);k.at(c[0],k.y(c[0],c[1]),c[1],RY,q=>{for(const e of[-1,1])q.box(WH,e*AO,0,0,.5,8.5,.5);q.box(C(0x8d7f3e,.7,.7),0,5.1,0,10.8,1.6,.2);q.box(C(0x2a2622),0,7.1,0,9.4,.8,.05)});const g=k.end({shadow:false}),n=new Kit();rows((p,ry,j,o)=>{if(j%2==0)n.at(p[0],k.y(p[0],p[1]),p[1],ry,q=>canopy(q,j+(o>0?3:0),1))});g.add(when(n.done(false),...NIGHT));return g}
