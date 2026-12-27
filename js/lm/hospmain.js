// Hospital Raja Permaisuri Bainun, the main block on the main road: the long white slab everybody in Ipoh has been born, mended or kept waiting in.
// After a public photo (clinicalresearch.my): bands of sill wall, slender upright fins, five louvres over every bay, open corridors with doors behind them,
// the cream porch with its long name board, palms and dark conifers. Outline from the map; storey height, bay width, the back and the side of the porch are guesses.
// The real porch stands over the drive; here it ends at the kerb, so that nothing hangs over a road.
import {Set,C,G,L,T,night,thin,rng} from './setkit.js';
const {sin:S,cos:K,PI,round}=Math,FH=3.5,N=9,BW=2.95,PORCH=22,TOP=N*FH+.35;
export const info={id:'hospmain',name:'Hospital Raja Permaisuri Bainun, main block',cat:'hospital',x:1957.45,z:-743.4,ry:PI+.11,hide:14,clear:72,label:38,
  solid:[[0,-9.7,124,19.4],[0,-64.5,19.5,91],[-42.5,-24,13,11],[40.5,-26,14.6,12],[54.8,-21,14,3.2],...[13.2,30.8].map(x=>[x,5.2,.6,.6])],enter:[22,1.4]};
const WHT=C(0xe6ddd2,.85,.12),FIN=C(0xe4e2d8,.8,.18),LOUV=C(0xb7b5aa,.8,.05),CREAM=C(0xe3d9b9,.8,.5),CONC=C(0xa8a49a,.95),DARK=C(0x33383a,.7),LEAF=[0x1f3a24,0x27462a,0x1a3320].map(c=>C(c,.95));
// the full model is a file of its own, fetched when somebody comes near: js/landmarks.js
export const more=()=>import('./hospmain_near.js');
export function far(H){const k=new Set(info,H),bx=[[0,-9.7,123.6,19.3],[0,-64.5,19.5,91]];for(const[x,z,w,d]of bx){k.box(WHT,x,-1,z,w,TOP+1.6,d);for(let f=0;f<N;f++)k.box(C(0x77746b,.9,.35),x,f*FH+(f?.75:.2),z,w+.12,f?1.75:2.9,d+.12)}for(const[x,z,w,d]of[[-42.5,-23.5,12.9,11.6],[40.5,-24.5,14.6,13]])k.box(WHT,x,-1,z,w,TOP+3.6,d);for(const s of[-1,1])k.box(WHT,s*61.9,-1,-10.4,.6,TOP+1.6,20.6);k.box(WHT,0,-1,-110.1,19.6,TOP+1.6,.6);k.box(WHT,0,TOP,-10,22,4,11);
  for(let i=0;i<=42;i++)k.box(FIN,-61.8+i*2.943,FH,.1,.16,TOP-FH,.3);k.box(CREAM,PORCH,4.3,3.2,21,1.5,5.6);k.box(CREAM,PORCH,5.9,5.6,16.4,2.3,.2);return k.end({shadow:false})}
export {FH,N,BW,PORCH,TOP,WHT,FIN,LOUV,CREAM,CONC,DARK,LEAF}; // for hospmain_near.js
