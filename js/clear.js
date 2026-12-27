// Keeps buildings off the roads: data/clear.json (made by tools/clear.py, proved by _clear-check.mjs) laid over the map while a tile loads.
// The map draws a lane through an arcade, a car park or a filling station right through the outline of the house; raised as it is, the house would stand across the road.
let LANDMARKS=[]; // fetched in loadClear, not imported on top: js/landmarks.js waits for its files, and js/world.js must not wait in a circle
let D={b:{},r:{},g:[]};
export async function loadClear(){({LANDMARKS}=await import('./landmarks.js'));try{const r=await fetch('data/clear.json');if(r.ok)D=await r.json()}catch(e){console.warn('no clear data',e.message)}}
const poly=a=>{const o=new Float32Array(a.length);let x=0,z=0;for(let i=0;i<a.length;i+=2){x+=a[i];z+=a[i+1];o[i]=x/10;o[i+1]=z/10}return o};
// what is left of a map building: none, the building itself (maybe as a roof on posts), or its parts beside the road. The biggest part keeps the names
export function bodies(o){const c=D.b[Math.round((o.x0+o.x1)*10)+','+Math.round((o.z0+o.z1)*10)];if(c===undefined)return[o];if(!c)return[];if(c===2){o.R={...o.R,open:true};return[o]}
  return c.map((d,k)=>{const p=poly(d);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,A=0;for(let i=0,n=p.length;i<n;i+=2){const x=p[i],z=p[i+1];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);A+=x*p[(i+3)%n]-p[(i+2)%n]*z}
    return{...o,p,x0,x1,z0,z1,A:Math.abs(A/2),cx:(x0+x1)/2,cz:(z0+z1)/2,...(k?{n:'',pl:[],R:o.R&&{...o.R,g:undefined,up:0}}:{})}})}
// the roads of a tile; a lane that only leads into a house ends at its door
export const streets=(l,k)=>{const c=D.r[k.replace(',','_')];return c?l.flatMap((r,i)=>c[i]?c[i].map(p=>[r[0],r[1],r[2],p]):[r]):l};
// those doors, written with the box writer B of js/world.js: dark opening, concrete frame, yellow and black height bar, two bollards
export function doors(B,x0,z0,s,H){for(const[x,z,a,w,k]of D.g){if(k>2||x<x0||x>=x0+s||z<z0||z>=z0+s)continue;const t=a*Math.PI/180,nx=Math.cos(t),nz=Math.sin(t),ry=t-Math.PI/2,W=Math.min(6,w/5),h=k?3.5:2.9,y=H(x,z)-.1,P=(u,v,d,b,e,f,c)=>B.box(x+nx*(d-.25)+nz*u,y+v,z+nz*(d-.25)-nx*u,b,e,f,ry,c);
  P(0,0,.02,W,h,.1,[.075,.078,.08]);for(let i=0;i<4;i++)P(0,.55+i*h/4.6,.075,W,.05,.03,[.16,.16,.16]);P(0,h,.12,W+.9,.55,.5,[.55,.53,.49]);for(const q of[-1,1]){P(q*(W/2+.22),0,.12,.45,h,.5,[.55,.53,.49]);P(q*(W/2+.22),.02,.55,.2,1,.2,[.72,.52,.06]);P(q*(W/2+.22),.45,.55,.21,.22,.21,[.04,.04,.04])}
  for(let i=0,n=Math.round(W/.5);i<n;i++)P(-W/2+(i+.5)*W/n,h-.42,.42,W/n,.2,.06,i%2?[.72,.52,.06]:[.04,.04,.04])}}
// landmarks in the built-up town stand on paving, not on a lawn (temples in the hills, parks and schools keep their grass)
const GREEN=new Set('court townhall station smi acs convent anderson stmichael stadium indera hydro kallumalai sampohtong keklok peraktong pomelorow sunwaysite lostworld gununglang riverwalk riverfront seeni towboo'.split(' '));
const yard=l=>{const c=Math.cos(l.ry||0),q=Math.sin(l.ry||0);return(l.pave||[]).map(([x,z,w,d])=>[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,b])=>{const u=x+a*w/2,v=z+b*d/2;return[l.x+u*c+v*q,l.z-u*q+v*c]}))}; // info.pave: [x,z,w,d] in the measure of the model, a forecourt without grass
export const paved=()=>LANDMARKS.filter(l=>!GREEN.has(l.id)&&l.solid.length).map(l=>[l.x,l.z,l.solid.filter(s=>s[2]*s[3]>12&&!(s[5]<1.2)).map(([x,z,w,d,a])=>{const c=Math.cos(a),q=Math.sin(a),P=(u,v)=>[x+u*c-v*q,z+u*q+v*c];return[...P(-w/2,-d/2),...P(w/2,-d/2),...P(w/2,d/2),...P(-w/2,d/2)]}).concat(yard(l))]);
