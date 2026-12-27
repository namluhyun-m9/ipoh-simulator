// Market Lane (三奶巷): new grey and red-brick paving with covered drains, purple cloth and small rainbow umbrellas over the lane,
// red lanterns along the walls and a carved sign at each end. The murals of the real lane are left out on purpose.
import {Set,C,G,L,cloth,thin,paveM,line,rng,lanePaint,noTree,T} from './setkit.js';
import {backs} from './lanewall.js';import {vec2,step,abs,mod,max,min,smoothstep} from 'three/tsl';
const X=552,Z=211,ROAD=[[499.4-X,195.9-Z],[605.1-X,225.9-Z]],S=line(ROAD),RY=Math.atan2(-S.at(1)[3],S.at(1)[2]); // walking east: left wall (north) and right wall (south) stand where N() and 2.9 say, measured from the map as js/world.js draws it
const N=s=>s<9||s>101.6?null:s<34.7?-2.95:s<37.4?null:s<82?-2.76:s<83.4?null:-2.72-(s-83.5)*.0238,Q=s=>s<9.4||s>101?null:2.89+s*.0005
export const info={id:'marketlane',name:'Market Lane',cat:'market',x:X,z:Z,ry:0,hide:0,clear:60,label:7,solid:noTree([-4,-2,0,2,4,6].flatMap(o=>[S.at(1,o),S.at(3.4,o)])),
  clear2:(x,z)=>{const p=S.at(0),dx=x-X-p[0],dz=z-Z-p[1],s=dx*p[2]+dz*p[3],o=dz*p[2]-dx*p[3];return (s>5&&s<S.len-3&&Math.abs(o)<1.9||s>-3&&s<=8&&Math.abs(o)<3.4)}};
const SH=[512,768],R=[[4,4,460,100],[4,112,280,500],[4,620,460,100]],draw=(c,w,h)=>{c.clearRect(0,0,w,h);lanePaint(c,R,'SINCE 1892','三奶巷','MARKET LANE')};
// red brick against both walls, a band every eleven metres, drain covers with slots along the grey field
const pave=()=>paveM('market',(q,c)=>max(max(step(1.55,c.x),step(c.x,-1.35)),step(mod(c.y,11),.4)),q=>{const a=max(step(abs(q.x.sub(1.36)),.17),step(abs(q.x.add(1.16)),.17)),u=mod(q.y,.6);return a.mul(step(.02,u)).mul(step(abs(mod(u,.075).sub(.037)),.02).mul(-.55).add(.5)).mul(.7)});
const rnd=rng(23),LED=[9,20,31,42,53,64,75,86,97];
const glow=s=>{let g=.12;for(const l of LED)g+=Math.exp(-((s-l)**2)/22)*.34;return g};
const PURPLE=[0x6a24b0,0x8a3fd0,0x54199a,0xa766dd,0x7a2fc2],RAIN=[0xe23b3b,0xf08a24,0xf6d32d,0x3fb35a,0x2f9fd8,0x3b56c4,0x8b3fbf,0xe85a9b];
export function build(H){const k=new Set(info,H),y0=(s,o)=>{const p=S.at(s,o);return[p[0],k.y(p[0],p[1])+.135,p[1]]},P=(s,o,h)=>{const p=y0(s,o);p[1]+=h;return p};
  k.pave(ROAD,2.92,.172,4.6,S.len-3.6,0x6f6e69,(x,z)=>glow((x-ROAD[0][0])*S.at(1)[2]+(z-ROAD[0][1])*S.at(1)[3]),{A:4});
  // purple cloth: gathered strips slung from wire to wire, with loose tails. Lowest point 3.4 m
  const WI=C(0x2a2a2c,.6);let prev=null;for(let r=0;r<34;r++){const s=6+r*1.12,h=5.15+Math.sin(r*1.7)*.12;k.tube(thin(WI),[P(s,-2.74,h),P(s,.2,h-.09),P(s,2.88,h)],.007,3);if(r<33)for(let j=0;j<6;j++){const o=-1.9+j*.78+(rnd()-.5)*.3,w=.3+rnd()*.12,m=cloth(PURPLE[rnd()*5|0],.35),sag=.28+rnd()*.3,p=[],ix=[],n=5;for(let i=0;i<=n;i++){const t=i/n,q=s+t*1.12,y=h-.06-sag*4*t*(1-t);for(const e of[-1,0,1]){const v=P(q,o+e*w*(1-.35*Math.sin(t*Math.PI)),y+(e?-.07:.05));p.push(...v)}if(i){const b=(i-1)*3;for(const e of[0,1])ix.push(b+e,b+e+3,b+e+1,b+e+1,b+e+3,b+e+4)}}k.raw(m,p,null,ix);
      if(rnd()<.62){const l=.55+rnd()*.85,a=o+(rnd()-.5)*.4,q=[],qi=[];for(let i=0;i<=3;i++){const t=i/3,sw=Math.sin(t*2.4+r)*.07;for(const e of[-1,0,1]){const v=P(s+(e?.05:-.05)+sw,a+e*(.13+.07*t),h-.02-l*t);q.push(...v)}if(i){const b=(i-1)*3;for(const e of[0,1])qi.push(b+e,b+e+3,b+e+1,b+e+1,b+e+3,b+e+4)}}k.raw(cloth(PURPLE[rnd()*5|0],.35),q,null,qi)}}}
  // small umbrellas, every panel another colour
  const umb=(s,o,h,tilt)=>{const c=P(s,o,h),r=.46,a0=rnd()*6;k.at(c[0],c[1],c[2],rnd()*6,q=>{for(let i=0;i<8;i++){const a=a0+i*Math.PI/4,b=a+Math.PI/4,m=(a+b)/2,e=(t,R,y)=>[Math.cos(t)*R,y+Math.cos(t)*R*tilt,Math.sin(t)*R],co=cloth(RAIN[i],.4),T0=[0,.2,0],A=e(a,r*.6,.14),B=e(b,r*.6,.14),D=e(a,r,-.02),E=e(b,r,-.02),M=e(m,r*.9,.012);q.raw(co,[...T0,...B,...A],null,[0,1,2]);q.raw(co,[...A,...B,...E,...M,...D],null,[0,1,3,1,2,3,0,3,4])}q.tube(thin(C(0x8b8d90,.4)),[[0,.24,0],[0,-.42,0],[.03,-.47,0],[.06,-.43,0]],.008,3)})};
  for(let r=0;r<15;r++){const s=47+r*1.95,h=4.75+(r%3)*.12;k.tube(thin(WI),[P(s,-2.72,h+.3),P(s,.2,h+.2),P(s,2.88,h+.3)],.007,3);for(let j=0;j<4;j++)umb(s+(j%2-.5)*.5,-1.55+j*1.18,h-.02,(rnd()-.5)*.35)}
  // lanterns: strings along both walls, a few larger ones across, and at the far end
  for(const[o,a,b]of[[-2.8,9.4,34],[-2.62,38,78],[2.76,14,60],[2.76,66,99]])for(let s=a;s<b;s+=5.2){const e=Math.min(b,s+5.2),A=P(s,o,3.45),B=P(e,o,3.45),w=k.wire(WI,A,B,.16,.006,5);for(let i=0;i<4;i++){const t=(i+.5)/4,q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.64*t*(1-t),A[2]+(B[2]-A[2])*t];k.paperLantern(q[0],q[1],q[2],.105,.85,8)}}
  for(let i=0;i<7;i++){const s=79+i*3.6,h=5;k.wire(WI,P(s,-2.72,h),P(s,2.88,h),.2,.007,4);for(const o of[-1.1,.25,1.6])k.paperLantern(...P(s,o,h-.17),.2,.75,10)}
  for(const s of LED){k.wire(WI,P(s,-2.72,5.35),P(s,2.88,5.35),.08,.007,3);const p=P(s,.2,5.27);k.cyl(thin(C(0x26272a,.4)),...p,.05,.09,.1,8);k.ball(L(0xf4f6ff,5),p[0],p[1]-.02,p[2],.07,1)}
  // baskets of paper flowers on the walls, pots at the foot
  const FL=[0xe8569a,0xf3f0ea,0xd9333f,0xf0b52e];for(let i=0;i<11;i++){const s=12+i*7.7,w=i%2?N(s):Q(s),o=w==null?0:i%2?w+.13:w-.13,p=P(s,o,1.75+(i%3)*.16);if(!o||i%2&&s>36&&s<83)continue;k.lathe(C(0x8a5f34,.8,.5),p[0],p[1]-.18,p[2],[[.02,0],[.09,.05],[.12,.16]],7);for(let j=0;j<9;j++){const a=j*2.4,r=.12*Math.sqrt(j/9);k.ball(C(j%3?FL[(i+j)%4]:0x3f7a35,.8,.6),p[0]+Math.cos(a)*r,p[1]+.02+(1-r*6)*.07,p[2]+Math.sin(a)*r,.05,0)}}
  for(const[s,o]of[[16,-2.62],[45,2.6],[58,-2.45],[73,2.6],[88,-2.5]]){const p=P(s,o,0);k.pot(...p,.75,0x2f5d63)}
  k.laneSign(R,SH,...P(9.6,-2.9,2.62),RY-Math.PI/2,.9);k.laneSign(R,SH,...P(S.len-10,2.88,2.62),RY+Math.PI/2,.9);
  backs(k,S,N,-1,10.6,34.4,11);backs(k,S,N,-1,84,101,13);backs(k,S,Q,1,10.4,98,14,{big:[0,7],small:[4,8],gap:4.4}); // left 37 to 82 m are shop fronts: nothing on them; the long right wall has shutters: only coolers above, pipes and loose things
  // open drain at the foot of the south wall: some slabs lie, some lean, some are gone
  for(let i=0;i<95;i++){const s=10+i*.94,o=Q(s)-.24;if(i%9==4)continue;const a=P(s,o,-.02),t=(rnd()-.5)*(i%7==2?.34:.05);k.box(C([0x8f8c84,0x7d7a72,0x9a968c][rnd()*3|0],.95),a[0],a[1],a[2],.88,.07,.38,RY,t)}
  return k.end({sheet:['marketlane',...SH,draw],pave:pave()})}
export function far(H){const k=new Set(info,H),P=(s,o,h)=>{const p=S.at(s,o);return[p[0],k.y(p[0],p[1])+h,p[1]]};for(let i=0;i<9;i++)k.quad(cloth(PURPLE[i%5]),P(6+i*4.1,-2,5.1),P(6+i*4.1,2.5,5.1),P(10+i*4.1,2.5,4.7),P(10+i*4.1,-2,4.7));for(let i=0;i<8;i++)k.quad(cloth(RAIN[i]),P(47+i*3.6,-1.9,4.9),P(47+i*3.6,2.3,4.9),P(49+i*3.6,2.3,4.7),P(49+i*3.6,-1.9,4.7));return k.end({shadow:false})}
