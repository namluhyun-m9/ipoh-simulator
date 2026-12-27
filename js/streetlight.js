// Light where people walk after dark: lamps on walls and low posts in lanes and on footways, and lamps that fill the gaps the poles of js/street.js leave.
// js/street.js calls fill() while it builds a cell; js/sky.js reads the lamps back (sizes of the "glow" items below) and those of the landmarks (spots()).
const {hypot,atan2,min,max,floor,abs}=Math;
// size of a glow item -> [metres above the ground, strength, reach] of the light it stands for
export const glowLight=s=>s>10?[8,.75,38]:s==9?[3.1,.6,18]:s==5?[2,.3,12]:null;
export const LAMPS={ // models for js/street.js: flat head on a wall bracket, and a low post for paths; both stand on y=0 and shine towards +z
  wlamp:[1,m=>{m.c(0x6d7275,{r:.4,m:.7,g:.4}).box(.16,.26,.05,0,3.25,.025).bar([0,3.3,.04],[0,3.5,.42],.02,5).box(.17,.06,.36,0,3.5,.56).cyl(.012,.012,1.3,.05,1.95,.02,4);m.c(0xf4ecd8,{r:.3,g:0,k:1}).box(.13,.025,.28,0,3.462,.57)}],
  plamp:[1,m=>{m.c(0x2f3f38,{r:.5,m:.4,g:.4}).cyl(.075,.045,3.3,0,-.02,0,8,true).cyl(.12,.09,.22,0,0,0,8).cyl(.05,.16,.06,0,3.28,0,8).cyl(.2,.05,.14,0,3.62,0,8);m.c(0xf4ecd8,{r:.3,g:0,k:1}).cyl(.13,.15,.28,0,3.34,0,8,true)}]};
/** k: what street.js has at hand while it builds one cell. L = [[x,z],...] lamps that stand already, also those just outside the cell */
export function*fill({along,at,inC,put,one,hit,glow,gy,nearJ,built,blocked,L,S}){
  const lit=(x,z,d)=>{for(const l of L){const a=l[0]-x,b=l[1]-z;if(a*a+b*b<d*d)return true}return false},
    // a street within 45 m: gardens and forecourts in town have lamps too, paths into the hills have none
    street=(x,z)=>S.some(([r,a,b])=>{if(r.c<2||r.c>6)return false;const q=at(r,(a+b)/2);return q&&hypot(q[0]-x,q[1]-z)<45+(b-a)/2}),
    // on a wall beside the walker, if there is one close by and no arcade in front of it
    onWall=(p,far)=>{for(const s of[1,-1]){const nx=-p[3]*s,nz=p[2]*s,h=hit(p[0],p[1],nx,nz,far);if(!h||h.b.H<3.9||h.b.E?.some(e=>e?.D>1.4))continue;const x=p[0]+nx*(h.s-.03),z=p[1]+nz*(h.s-.03);if(!inC(x,z))continue;put('wlamp',x,gy(x,z),z,atan2(-nx,-nz));glow(x-nx*.9,z-nz*.9,9,[1,.66,.33]);return true}return false};
  // roads and back lanes: nobody should walk more than about 20 m from a lamp
  along(17,8.5,r=>r.c>0&&r.c<9,(r,p)=>{if(!inC(p[0],p[1])||lit(p[0],p[1],20)||!built(p[0],p[1],r.c<3?8:r.c<5?5:3))return;if(r.c>6&&onWall(p,r.w+3))return;
    for(const s of[1,-1])for(const d of[0,3,-3,6,-6]){const x=p[0]+p[2]*d-p[3]*s*(r.w+.5),z=p[1]+p[3]*d+p[2]*s*(r.w+.5);if(!inC(x,z)||nearJ(x,z,1.5))continue;const ry=atan2(p[3]*s,-p[2]*s);if(one('lamp',x,z,.17,ry,1)){glow(x+p[3]*s*2,z-p[2]*s*2,17,[1,.66,.33]);return}}
    onWall(p,r.w+5)});
  yield;
  // footways, squares, paths and steps between houses: small lamps, closer together
  along(12,5,r=>r.c>7&&r.c<13,(r,p)=>{if(!inC(p[0],p[1])||lit(p[0],p[1],14)||!built(p[0],p[1],3)&&!(r.c!=11&&street(p[0],p[1])))return;if(onWall(p,4.5))return;
    // between the houses of a landmark (Concubine Lane, Market Lane) there is no room for a post and the model has its own lamps on the walls: only their light is laid down
    if([1,-1].every(s=>[1,2,3].some(d=>blocked(p[0]-p[3]*s*d,p[1]+p[2]*s*d)))){glow(p[0],p[1],9,[1,.68,.36]);return}
    for(const s of[1,-1])for(const o of[r.w+.4,r.w+1.1,r.w+2]){const x=p[0]-p[3]*s*o,z=p[1]+p[2]*s*o;if(!inC(x,z))continue;if(one('plamp',x,z,.13,atan2(p[3]*s,-p[2]*s),1)){glow(x+p[3]*s*.5,z-p[2]*s*.5,9,[1,.68,.36]);return}}})}
// ---------- lamps of a landmark (materials marked by mat.lamp in js/lm/kit.js) ----------
// Its lamp faces, gathered in cells of 4 m: [x,y,z] in the frame of the mesh. Only what hangs over somebody's head outdoors or in a hall counts, not a lit tower. Read once per geometry.
export function spots(g){const u=g.userData;if(u.spots)return u.spots;const P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,C=new Map(),A=[0,0,0],B=[0,0,0],D=[0,0,0],rd=(i,o)=>{o[0]=P.getX(i);o[1]=P.getY(i);o[2]=P.getZ(i)};
  for(let i=0;i+2<n;i+=3){rd(I?I[i]:i,A);rd(I?I[i+1]:i+1,B);rd(I?I[i+2]:i+2,D);const x=(A[0]+B[0]+D[0])/3,y=(A[1]+B[1]+D[1])/3,z=(A[2]+B[2]+D[2])/3;if(y<1.7||y>10)continue;const a=B[0]-A[0],b=B[1]-A[1],c=B[2]-A[2],d=D[0]-A[0],e=D[1]-A[1],f=D[2]-A[2],w=hypot(b*f-c*e,c*d-a*f,a*e-b*d)/2+1e-6,k=floor(x/4)+','+floor(z/4),q=C.get(k);if(q){q[0]+=x*w;q[1]+=y*w;q[2]+=z*w;q[3]+=w}else C.set(k,[x*w,y*w,z*w,w])}
  return u.spots=[...C.values()].filter(q=>q[3]>.02).sort((a,b)=>b[3]-a[3]).slice(0,90).map(q=>[q[0]/q[3],q[1]/q[3],q[2]/q[3],min(.45,.22+q[3]*.12)])}
