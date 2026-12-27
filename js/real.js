// What really stands on the streets: data/real.json (packed from data/real/*.json by tools/realpack.mjs) laid over the plain map buildings.
// Every generator reads the result from b.R, which is undefined for a building nobody has looked at, so those stay as they were:
// st style, per period (0..1, see bay() in shophouse.js), mod plain modern front, win window kind, wall trim shut (paint, 0..1), roof 0 tile 1 flat 2 metal, dead, aw awning colour or 1,
// door 1 timber doors 2 roller door, fin flagpole pylon, sc sign colours by shop name (signCol), cc / rc the colours packed for the far walls and roofs.
// The map draws most town blocks as one building, so R.g gives the single shopfronts by position (made when the block is built, not while the tile loads); look() gives the one of a bay, and R.lean tints the bays nobody has seen a little.
// skip: not a building at all. open: a filling station, only a roof on posts, because the map's lanes run through it (canopy). up: a tower of that many floors on top of this building (towerOf)
import {float,vec3,floor,mod,select} from 'three/tsl';
import {pal,blend} from './facade.js';
let DB=new Map();const fr=x=>x-Math.floor(x);
const MAY=new Uint8Array(65536); // quick no for the thousands of buildings without data
const key=(x,z)=>x*1e6+z; // sum of the west and east edge, and of the north and south edge, in decimetres
export async function loadReal(plain){try{const j=await fetch('data/real.json').then(r=>r.ok?r.json():{b:{}});DB=new Map(Object.entries(j.b).map(([k,e])=>{const[x,z]=k.split(',').map(Number);MAY[x*31+z&65535]=1;return[key(x,z),make(e,plain)]}))}catch(e){console.warn('no street data',e.message)}}
// six bits a channel, so the same colour fits in one vertex number and comes out equal near and far
// The colours were read off photos, which already hold sun and film contrast; the game adds its own, so they go in with less colour (else yellow walls lose all their blue).
const rgb=v=>{const c=[v>>16&255,v>>8&255,v&255].map(x=>x/255),l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(x=>Math.round((.04+.96*(l+(x-l)*.78))*63)/63)},pack=c=>c?2+Math.round(c[0]*63)*4096+Math.round(c[1]*63)*64+Math.round(c[2]*63):1;
const hex=v=>'#'+v.toString(16).padStart(6,'0'),shade=v=>{const c=[v>>16&255,v>>8&255,v&255],d=c[0]*.3+c[1]*.6+c[2]*.1>150;return $t`rgb(${c.map(x=>d?x*.78|0:x*.4|0)})`};
const read=(e,R)=>{for(const[k,n]of[['p','per'],['m','mod'],['i','win'],['d','dead'],['o','door'],['y','fin']])if(e[k]!==undefined)R[n]=e[k];for(const[k,n]of[['w','wall'],['t','trim'],['c','shut'],['a','aw']])if(e[k]!==undefined)R[n]=k=='a'&&e.a<0?1:rgb(e[k]);if(R.wall||R.shut||R.trim)R.cc=[pack(R.wall),pack(R.shut),pack(R.trim)];return R};
// Everything a building needs is worked out once at the start, so that a tile only has to look it up. plain turns a chain into its trade word
const make=(e,plain)=>{const R=read(e,{st:e.s,roof:e.r}),q={R,e,n:e.n===undefined?undefined:plain(e.n)};if(e.f)R.f=e.f;if(e.h)R.h=1;if(e.q!==undefined)R.rc=[pack(rgb(e.q)),1,1];
  if(e.u)q.u=e.u.map(u=>{const n=plain(u[0]);if(u[2]>=0&&n==u[0])(R.sc??={})[n]=u;return[n,u[1]]});
  if(e.b!==undefined)R.lean=rgb(e.b);R.skip=e.z==1;R.open=e.z==2;R.up=e.v;if(e.g)R.g=()=>e.g.map(g=>({k:g.k,u:g.u||1,n:g.n===undefined?null:q.u[g.n][0],R:read(g,{...R,cc:undefined,g:undefined})}));return q};
// o: map building {fl,h,n,pl,x0,x1,z0,z1}
export function applyReal(o){const x=Math.round((o.x0+o.x1)*10),z=Math.round((o.z0+o.z1)*10);if(!MAY[x*31+z&65535])return;const q=DB.get(key(x,z));if(!q)return;const e=q.e;o.R=q.R;
  if(e.f){o.fl=e.f;if(!e.h&&(o.h<e.f*2.7||o.h>e.f*5.2))o.h=0}if(e.h)o.h=e.h/10;if(q.n!==undefined)o.n=q.n;if(e.x)o.pl=o.pl.filter((_,i)=>!e.x.includes(i));if(q.u)o.pl=[...q.u,...o.pl]}
export const signCol=(b,n)=>{const u=b.R?.sc?.[n];return u&&[hex(u[2]),hex(u[3]),shade(u[2]),hex(u[3])]};
export const fitReal=b=>{const R=b.R;if(R?.f&&R.h)b.fh=Math.max(2.6,Math.min(6.5,(b.H-(b.st?.25:.7))/b.nf))};
export const realFirst=l=>l.some(b=>b.R)?[...l.filter(b=>b.R),...l.filter(b=>!b.R)]:l;
export const look=(b,edge,bay)=>b.bl?.get(edge+':'+bay)||b.R;
// Puts the known shopfronts of a block on its bays: each on the wall nearest to its position, in walking order, as close to its place as the others allow; the other names share what is left.
// S = bays [edge, next corner, edge length, bays on the edge, bay]. Returns the bays that carry a name, with the name added, and fills b.bl
export function spread(b,S,names){const out=[],p=b.p,bl=b.bl=new Map(),K=s=>s[0]+':'+s[4],left=new Set(names),W=new Map(),R=b.R;S.forEach(s=>W.has(s[0])?W.get(s[0]).s.push(s):W.set(s[0],{s:[s],f:[]}));
  for(const g of R.g()){let m=1e18,w=null,at=0;const x=g.k[0]/10,z=g.k[1]/10;for(const[j,o]of W){const q=o.s[0][1],a=p[2*j],c=p[2*j+1],u=p[2*q]-a,v=p[2*q+1]-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v))),d=(a+u*t-x)**2+(c+v*t-z)**2;if(d<m){m=d;w=o;at=t}}if(w)w.f.push([at*w.s.length,g])}
  for(const{s,f}of W.values()){if(!f.length)continue;f.sort((a,c)=>a[0]-c[0]);const n=f.length,m=s.length,C=[new Float64Array(m+1)],T=[null];for(let i=1;i<=n;i++){const[at,g]=f[i-1],u=Math.min(g.u,m),c=C[i]=new Float64Array(m+1),t=T[i]=new Uint8Array(m+1);for(let j=0;j<=m;j++){c[j]=C[i-1][j]+(g.n?90:40);if(j&&c[j-1]<=c[j]){c[j]=c[j-1];t[j]=1}if(j>=u){const v=C[i-1][j-u]+Math.abs(j-u/2-at);if(v<c[j]){c[j]=v;t[j]=2}}}}
    for(let i=n,j=m;i>0;){if(T[i][j]==1){j--;continue}if(T[i][j]==2){const g=f[i-1][1],u=Math.min(g.u,m);for(let k=0;k<u;k++)bl.set(K(s[j-u+k]),g.R);if(g.n&&names.includes(g.n)){left.delete(g.n);out.push([...s[j-u+(u>>1)],g.n])}j-=u}i--}}
  const used=new Set(out.map(K)),F=S.filter(s=>!bl.has(K(s))&&!used.has(K(s))),L=[...left],c=Math.min(F.length,L.length);for(let k=0;k<c;k++)out.push([...F[Math.floor(k*F.length/c)],L[k]]);
  // nobody has seen these fronts: the usual varied paint, a little nearer to the tone of the block
  if(R.lean)for(const s of S){const k=K(s),l=bl.get(k)||R;if(l.wall)continue;const wall=blend(pal(fr(s[4]*.38197+b.seed*5.317)),R.lean,.22).map(x=>Math.round(x*63)/63);bl.set(k,{...l,wall,cc:[pack(wall),pack(l.shut),pack(l.trim)],soft:1})}return out}
// a tower on a podium: same outline drawn in, standing on the roof of o
export function towerOf(o){const f=Math.sqrt(Math.min(.5,1300/o.A)),p=o.p.map((v,i)=>{const c=i%2?o.cz:o.cx;return c+(v-c)*f}),w=(o.x1-o.x0)*f/2,d=(o.z1-o.z0)*f/2,R={...o.R,st:3,up:0,sc:undefined,g:undefined,f:o.R.up};return{k:9,fl:o.R.up,h:0,n:'',p,pl:[],x0:o.cx-w,x1:o.cx+w,z0:o.cz-d,z1:o.cz+d,A:o.A*f*f,cx:o.cx,cz:o.cz,R,seed:o.seed*.7+.1,on:o}}
// roof on posts over a driveway, written with the box writer B of world.js; tri triangulates the outline, near(x,z,max) is the distance to the closest road edge (posts and pumps keep clear of it)
export function canopy(B,b,y,tri,near){const p=b.p,n=p.length/2,h0=4.7,h1=5.6,pts=[],c=b.R.trim||[.8,.2,.15],w=[.93,.93,.91],s=[11,.5,3,0],f=[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],T=(ps,yy,up,col)=>{const k=B.p.length/3;for(const v of ps){B.p.push(v.x,yy,v.y);B.n.push(0,up,0);B.a.push(0,0,1,1);B.b.push(...s);B.c.push(...col)}for(const[a,d,e]of tri(ps,[])){const X=ps[a],Y=ps[d],Z=ps[e],q=(Y.x-X.x)*(Z.y-X.y)-(Y.y-X.y)*(Z.x-X.x)<0;q==up>0?B.i.push(k+a,k+d,k+e):B.i.push(k+a,k+e,k+d)}};
  for(let i=0;i<n;i++)pts.push({x:p[2*i],y:p[2*i+1],equals(o){return o.x==this.x&&o.y==this.y}});T(pts,y+h1,1,w);T(pts,y+h0,-1,w);
  for(let i=0;i<n;i++){const q=(i+1)%n,a=p[2*i],e=p[2*i+1],d=p[2*q],g=p[2*q+1],L=Math.hypot(d-a,g-e);if(L>.05)B.quad([d,y+h0,g],[a,y+h0,e],[a,y+h1,e],[d,y+h1,g],[(g-e)/L,0,-(d-a)/L],f,s,c)}
  if(!near)return;const inn=(x,z)=>{let r=false,m=99;for(let i=0,j=n-1;i<n;j=i++){const a=p[2*i],e=p[2*i+1],d=p[2*j],g=p[2*j+1],u=d-a,v=g-e,t=Math.max(0,Math.min(1,((x-a)*u+(z-e)*v)/(u*u+v*v+1e-9)));m=Math.min(m,Math.hypot(a+u*t-x,e+v*t-z));if(e>z!=g>z&&x<(d-a)*(z-e)/(g-e)+a)r=!r}return r?m:-1};
  let L=0,ux=1,uz=0;for(let i=0;i<n;i++){const q=(i+1)%n,a=p[2*q]-p[2*i],e=p[2*q+1]-p[2*i+1],l=Math.hypot(a,e);if(l>L){L=l;ux=a/l;uz=e/l}}const an=Math.atan2(uz,ux);b.posts=[];
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const x=b.cx+ux*i*7-uz*j*6.5,z=b.cz+uz*i*7+ux*j*6.5;if(inn(x,z)<1.2||near(x,z,9)<.9||b.posts.length>23)continue;b.posts.push([x,z,.35]);B.box(x,y-.4,z,.42,h0+.4,.42,an,w);for(const t of[-1.5,1.5])if(near(x+ux*t,z+uz*t,9)>.6&&inn(x+ux*t,z+uz*t)>.6){B.box(x+ux*t,y,z+uz*t,.85,1.75,.5,an,c);B.box(x+ux*t,y+1,z+uz*t,.6,.45,.54,an,[.12,.13,.14])}}}
// shader side: v is one packed colour of the vertex, or 1 for "none"; def is used then
export const realCol=(v,def)=>{const p=floor(float(v).sub(1.5)).toVar();return select(float(v).greaterThan(1.5),vec3(floor(p.div(4096)),mod(floor(p.div(64)),64),mod(p,64)).div(63),def)};
// the shop whose sign hangs closest to a point, as an index into pl; -1 for blocks nobody has looked at
export const signNear=(b,x,z)=>{if(!b.R?.g||!b.SP)return-1;let m=36,r=-1;for(const[j,q,L,n,e,t]of b.SP){const k=(e+.5)/n,p=b.p,d=(p[2*j]+(p[2*q]-p[2*j])*k-x)**2+(p[2*j+1]+(p[2*q+1]-p[2*j+1])*k-z)**2;if(d<m){const i=b.pl.findIndex(p=>p[0]==t);if(i>=0){m=d;r=i}}}return r};
