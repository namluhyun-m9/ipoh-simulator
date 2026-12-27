// The mall draws what one can see from here: things of other storeys only when the line to them goes through an opening in the floors between, and everything with fewer triangles the further away it is (fine.js).
import {Fine,TAU} from './fine.js';import {thin} from './places/thin.js';
const X0=-64,Z0=-140,NX=128,NZ=280,{min,max,floor,ceil}=Math;
export function makeFar({LV,inHole,quality}){
  const fine=new Fine({keep:3.4,face:4.8,slack:.95,step:.8,grow:quality>1?0:quality?.014:.025,tau:TAU*(quality>1?1:quality?1.6:1.85)}),E={x:0,y:1.6,z:0},M=4.6; // the camera is at most 3.8 m from you: what it could see from anywhere round you stays
  // how many square metres of opening lie left of and before every place; one sum per storey
  const sums=[];function*openings(){for(let k=1;k<LV.length;k++){const S=sums[k]=new Int32Array((NX+1)*(NZ+1));if(k==5){sums[k]=null;continue}for(let j=0;j<NZ;j++){let r=0;for(let i=0;i<NX;i++){let h=0;for(const[a,b]of[[.5,.5],[.1,.1],[.9,.9],[.1,.9],[.9,.1]])if(!h&&inHole(k,X0+i+a,Z0+j+b))h=1;r+=h;S[(j+1)*(NX+1)+i+1]=S[j*(NX+1)+i+1]+r}}yield}ready=true}let ready=false;
  const open=(k,x0,z0,x1,z1)=>{const S=sums[k];if(!S)return true;const a=max(0,min(NX,floor(x0-X0))),b=max(0,min(NX,ceil(x1-X0))),c=max(0,min(NZ,floor(z0-Z0))),d=max(0,min(NZ,ceil(z1-Z0))),W=NX+1;return S[d*W+b]-S[c*W+b]-S[d*W+a]+S[c*W+a]>0};
  // the shadow of a box on the floor y between, seen from the eye at height e
  const through=(k,y,e,x0,y0,z0,x1,y1,z1)=>{const c=v=>max(0,min(1,v)),up=y>e,near=up?max(y,y0):min(y,y1),far=up?max(y,y1):min(y,y0),t0=c((y-e)/(far-e||1e-6)),t1=c((y-e)/(near-e||1e-6)),m=M*(1-t0)+.8;return open(k,min(E.x+(x0-E.x)*t0,E.x+(x0-E.x)*t1)-m,min(E.z+(z0-E.z)*t0,E.z+(z0-E.z)*t1)-m,max(E.x+(x1-E.x)*t0,E.x+(x1-E.x)*t1)+m,max(E.z+(z1-E.z)*t0,E.z+(z1-E.z)*t1)+m)};
  const see=(x0,y0,z0,x1,y1,z1)=>{if(!ready||free)return true;for(let k=1;k<LV.length;k++){const y=LV[k];if(E.y<y&&y1<y+.05||E.y>y&&y0>y-.6)continue;if(!through(k,y,E.y,x0,y0,z0,x1,y1,z1)&&!(quality&&y>E.y&&through(k,y,2*fl-E.y,x0,y0,z0,x1,y1,z1)))return false}return true};let free=false,fl=0; // the shining floor shows what is above from below its own height
  let t=0;return{fine,openings,add:(m,parts)=>fine.add(m,{parts,see,cone:1,face:M}),
    // o: where you stand {x,z,h,car}. people: the real bodies near you
    tick(dt,o,cam,people){const f=!!o.car,k=o.h??0;if(f!=free||Math.abs(k-fl)>.2){free=f;fl=k;for(const q of fine.L)q.at=null}E.x=o.x;E.y=k+1.6;E.z=o.z;{const e=cam?.matrixWorld.elements,l=e?Math.hypot(e[8],e[10])||1:1,up=!e||l<.5;fine.tick({x:o.x,y:E.y,z:o.z,fx:up?0:-e[8]/l,fz:up?0:-e[10]/l,low:quality?2*fl-E.y:0})}if(cam&&(t-=dt)<0)t=thin(people,cam,quality>1?{full:6,mid:12,a:6,b:12}:quality?{full:3,mid:8,a:4.6,b:9}:{full:1,mid:2,a:3.4,b:7})?.12:0}}}
