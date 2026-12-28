// How high is the ground here? One answer for people, cars and things: the highest surface that is DRAWN at x,z and can be stepped on.
// world.js lays the roads, pavements, kerbs, five-foot ways and porches of each piece of the city as it is built, landmarks.js the paving and steps of its models.
// Under them lies the land itself, H(x,z), which is drawn with the same triangles.
const C=32,CELL=new Map(),key=(a,b)=>a*65536+b;
// p: positions x,y,z; ix: three corners a triangle. Only what faces up and is wider than a kerb edge (5 cm) counts. Give the result to lift() when the thing goes.
// over: 1 for each triangle that nobody can be under (a bridge over water): who appears there stands on it
export function lay(p,ix,over){const n=ix.length/3,T=[],W=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let t=0;t<n;t++){const a=ix[3*t]*3,b=ix[3*t+1]*3,c=ix[3*t+2]*3,ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2],uy=p[b+1]-p[a+1],vy=p[c+1]-p[a+1],A=Math.abs(uz*vx-ux*vz),nx=uy*vz-uz*vy,nz=ux*vy-uy*vx,L=Math.sqrt(Math.max(ux*ux+uz*uz,vx*vx+vz*vz,(ux-vx)**2+(uz-vz)**2));
    if(A<.05*L||A<.7*Math.sqrt(nx*nx+nz*nz))continue;T.push(t);if(A>1.5*L)W[t]=1;if(over?.[t])W[t]=2;x0=Math.min(x0,p[a],p[b],p[c]);x1=Math.max(x1,p[a],p[b],p[c]);z0=Math.min(z0,p[a+2],p[b+2],p[c+2]);z1=Math.max(z1,p[a+2],p[b+2],p[c+2])}
  if(!T.length)return null;const s=Math.max(2,Math.sqrt((x1-x0)*(z1-z0)/12000)),nx=Math.floor((x1-x0)/s)+1,nz=Math.floor((z1-z0)/s)+1,at=new Uint32Array(nx*nz+1);
  const each=f=>{for(const t of T){const a=ix[3*t]*3,b=ix[3*t+1]*3,c=ix[3*t+2]*3,i1=(Math.max(p[a],p[b],p[c])-x0)/s|0,j1=(Math.max(p[a+2],p[b+2],p[c+2])-z0)/s|0;for(let i=(Math.min(p[a],p[b],p[c])-x0)/s|0;i<=i1;i++)for(let j=(Math.min(p[a+2],p[b+2],p[c+2])-z0)/s|0;j<=j1;j++)f(j*nx+i,t)}};
  each(k=>at[k+1]++);for(let k=0;k<nx*nz;k++)at[k+1]+=at[k];const fill=at.slice(),id=new Uint32Array(at[nx*nz]*3);each((k,t)=>{const q=fill[k]++*3;id[q]=ix[3*t]*3+(W[t]||0);id[q+1]=ix[3*t+1]*3;id[q+2]=ix[3*t+2]*3});
  // keep only the corners that were used: p is often a whole row of houses
  {const nr=new Uint32Array(p.length/3),P=[];for(let i=0;i<id.length;i++){const w=i%3?0:id[i]%3,v=(id[i]-w)/3;if(!nr[v]){P.push(p[3*v],p[3*v+1],p[3*v+2]);nr[v]=P.length/3}id[i]=3*(nr[v]-1)+w}p=new Float32Array(P)}
  const o={p,id,at,x0,x1,z0,z1,s,nx,ks:[]};for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++)for(let b=Math.floor(z0/C);b<=Math.floor(z1/C);b++){const k=key(a,b);let l=CELL.get(k);if(!l)CELL.set(k,l=[]);l.push(o);o.ks.push(k)}return o}
export function lift(o){if(!o)return;for(const k of o.ks){const l=CELL.get(k),i=l?l.indexOf(o):-1;if(i>=0){l.splice(i,1);if(!l.length)CELL.delete(k)}}o.ks=[]}
// highest laid surface at x,z not above top, or m. A wide plate (stage, terrace) may be higher by WIDE: nobody walks through it at the height of the land
const WIDE=.7;
export function floorAt(x,z,top,m=-1e9){const l=CELL.get(key(Math.floor(x/C),Math.floor(z/C)));if(l)for(const o of l){if(x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;const{p,id,at}=o,k=((z-o.z0)/o.s|0)*o.nx+((x-o.x0)/o.s|0);
  for(let q=at[k]*3,e=at[k+1]*3;q<e;q+=3){const w=id[q]%3,a=id[q]-w,b=id[q+1],c=id[q+2],ax=p[a]-p[c],az=p[a+2]-p[c+2],bx=p[b]-p[c],bz=p[b+2]-p[c+2],d=az*bx-ax*bz,X=x-p[c],Z=z-p[c+2],u=(Z*bx-X*bz)/d,v=(az*X-ax*Z)/d;if(u<-1e-3||v<-1e-3||u+v>1.001)continue;const y=p[c+1]+u*(p[a+1]-p[c+1])+v*(p[b+1]-p[c+1]);if(y>m&&y<=top+(w>1?9:w*WIDE))m=y}}return m}
// STEP: what a person climbs in one step. y: where the person stands now, so that a platform is climbed step by step and a table is not
export const STEP=.42;
export const makeGround=H=>(x,z,y)=>{const h=H(x,z);return floorAt(x,z,(y>h?y:h)+STEP,h)};
