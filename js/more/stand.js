// Where a person can stand in a room full of furniture. collide() of a room pushes out of one thing, and sometimes into the next one: between a bed and a wardrobe it never ends.
// free(I, x, z, r, from): the nearest place to x,z where a body of radius r touches nothing and which can be walked to from `from` (else from the door). Always gives a place.
const {hypot,floor,min,max}=Math,ST=.2;
export const clear=(I,x,z,r=.28)=>{const o={x,z,h:0};I.collide(o,r);return hypot(o.x-x,o.z-z)<.02};
// all places one can walk to: a net of 20 cm over the floor
export function walk(I,from,r=.24){const nx=floor(I.W/ST),nz=floor(I.D/ST),at=(i,j)=>[(i+.5)*ST-I.W/2,(j+.5)*ST-I.D/2],seen=new Uint8Array(nx*nz),q=[];let s=null,m=1e9;const f=from||{x:0,z:I.D/2-.9};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const[x,z]=at(i,j),d=hypot(x-f.x,z-f.z);if(d<m&&d<1.2&&clear(I,x,z,r)){m=d;s=[i,j]}}if(!s)return[];q.push(s);seen[s[1]*nx+s[0]]=1;
  for(let n=0;n<q.length;n++){const[i,j]=q[n];for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v;if(a<0||b<0||a>=nx||b>=nz||seen[b*nx+a])continue;seen[b*nx+a]=1;if(clear(I,...at(a,b),r))q.push([a,b])}}return q.map(([i,j])=>at(i,j))}
export function free(I,x,z,r=.28,from){const L=walk(I,from,min(r,.24)),near=(x,z)=>L.some(p=>hypot(p[0]-x,p[1]-z)<.24);if(clear(I,x,z,r)&&(!L.length||near(x,z)))return{x,z};
  let b=null,m=1e9;for(let a=0;a<16;a++)for(let d=.08;d<.9;d+=.08){const u=x+Math.sin(a*.3927)*d,v=z+Math.cos(a*.3927)*d;if(d<m&&clear(I,u,v,r)&&near(u,v)){m=d;b=[u,v]}}
  if(!b)for(const rr of[r,.24]){for(const p of L){const d=hypot(p[0]-x,p[1]-z);if(d<m&&clear(I,p[0],p[1],rr)){m=d;b=p}}if(b)break}return b?{x:b[0],z:b[1]}:{x:0,z:I.D/2-.9}}
