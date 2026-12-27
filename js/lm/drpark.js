// Taman D.R. Seenivasagam, second part (the first is seeni.js: Fun Bridge, Japanese garden, playground, gate). Here: the traffic garden where children learn
// to stop, on the small roads of the map; pedal boats at a red-brown jetty with a six-sided pavilion on posts; the pink house in the pond. After public
// photos of 2012 to 2019. The side of the lake where the jetty stands and the place of the house are guesses.
import {Set,C,G,L,T,thin,rng} from './setkit.js';
import {attribute,time,fract,step,float} from 'three/tsl';
const X=1100,Z=-650,rel=p=>p.map(([x,z])=>[x-X,z-Z]),{sin:S,cos:K,PI,hypot,atan2,min,max:mx}=Math,DK=.44;
const PIER=rel([[1024,-567.6],[1022,-583.8]]),PV=[1021.7-X,-586.2-Z,2.6],HOUSE=[973-X,-680-Z];
// the traffic garden: its small roads on the map are 4.4 m wide; at(road, metres along, metres to the right) gives [x,z,angle]
const RD=[[[1295.2,-727],[1298.3,-792.6]],[[1280,-748.1],[1283.6,-764.5]],[[1313.2,-731],[1316.5,-790.6]],[[1283.6,-764.5],[1304.7,-804.9]]],at=(r,s,o)=>{const[a,b]=RD[r],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;return[a[0]+u*s-v*o-X,a[1]+v*s+u*o-Z,atan2(-u,-v)]};
const SIGN=[[0,5,-2.7,0],[0,60,2.7,0],[0,26,-2.7,1],[1,2,-2.7,2],[1,13,-2.7,1],[2,8,2.7,2],[2,34,2.7,3],[3,30,-2.7,3]].map(([r,s,o,t])=>[...at(r,s,o),t]),LIGHT=[[0,3.4,2.7],[0,3.4,-2.7],[0,57,2.7],[0,45,-2.7]].map(q=>at(...q));
const near=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=mx(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return hypot(x-a[0]-u*t,z-a[1]-v*t)};
export const info={id:'drpark',name:'Taman D.R. Seenivasagam',cat:'park',x:X,z:Z,ry:0,hide:0,clear:330,label:8,
  solid:[[PV[0],PV[1],.9,.9,0],[...HOUSE,4,3.4,.3],...SIGN.map(s=>[s[0],s[1],.14,.14,0]),...LIGHT.map(s=>[s[0],s[1],.16,.16,0]),...[0,3].map(i=>[PIER[0][0],PIER[0][1]+i,-.9,-.9,0])]};
info.pass=(x,z)=>{x-=X;z-=Z;return near(...PIER,x,z)<.72||hypot(x-PV[0],z-PV[1])<PV[2]*.85};
let FP=[],FI=[],FO=[],HY=0;export const fresh=H=>{FP=[];FI=[];FO=[];HY=H?H(X,Z):0};
export const tri=(...q)=>{const n=FP.length/3;for(const[x,y,z]of q)FP.push(x+X,y+HY,z+Z);for(let i=1;i<q.length-1;i++){FO.push(1);const[a,b,c]=[q[0],q[i],q[i+1]];FI.push(...(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0?[n,n+i,n+i+1]:[n,n+i+1,n+i])}};
const disc=(x,y,z,r,n=16)=>tri(...Array.from({length:n},(_,i)=>[x+K(i*2*PI/n)*r,y,z+S(i*2*PI/n)*r]));
const RED=C(0x7c3f2c,.75,.25),LOG=C(0x5d3b26,.85,.2),ROOF=C(0x5a3a2a,.8,.15),WARM=L(0xffcf8a,2.4),BLUE=C(0x2f7ec0,.35,.2),WHT=C(0xe9ebe8,.4,.2);
// the full model is a file of its own, fetched when somebody comes near: js/landmarks.js
export const more=()=>import('./drpark_near.js');
export const walk=()=>[new Float32Array(FP),new Uint32Array(FI),FO];
export function far(H){const k=new Set(info,H),y=p=>k.y(p[0],p[1]),[a,b]=PIER;k.box(RED,(a[0]+b[0])/2,y(a)+.28,(a[1]+b[1])/2,1.7,.16,16.3,-.123);k.cyl(ROOF,PV[0],y(PV)+2.8,PV[1],PV[2]*1.3,1.8,.1,6);k.box(C(0xe3a3a6),HOUSE[0],y(HOUSE)+.4,HOUSE[1],3,1.8,2.4,-.3);return k.end({shadow:false})}
export {X,Z,DK,PIER,PV,HOUSE,at,SIGN,LIGHT,disc,RED,LOG,ROOF,WARM,BLUE,WHT}; // for drpark_near.js
