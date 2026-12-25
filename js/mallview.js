// Where the camera stands while you look at a thing in a shop. The boxes for walking (mall.js solid) do not know how high a shelf is, so the free line from
// the eye to the thing is tested against the real shapes of the shop near you: its triangles and the goods on the shelves.
const{sin,cos,abs,min,max,hypot,atan,tan,PI}=Math;
// all triangles of the solid shapes within r of (x,z), between y0 and y1; goods as boxes. Flat list, 9 numbers each
export function gather(u,GOODS,x,z,y,r=2.9){const out=[],x0=x-r,x1=x+r,z0=z-r,z1=z+r,y0=y+.35,y1=y+2.7;
  for(const m of u.full||[]){if(m.renderOrder>=2)continue;const P=m.geometry.attributes.position.array,I=m.geometry.index.array;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,X=P[a],Y=P[b],Z=P[c];if(min(X,Y,Z)>x1||max(X,Y,Z)<x0)continue;const p=P[a+2],q=P[b+2],s=P[c+2];if(min(p,q,s)>z1||max(p,q,s)<z0)continue;const d=P[a+1],e=P[b+1],f=P[c+1];if(max(d,e,f)<y0||min(d,e,f)>y1)continue;out.push(X,d,p,Y,e,q,Z,f,s)}}
  const C=cos(u.ry),N=sin(u.ry),dx=x-u.x,dz=z-u.z,lx=dx*C-dz*N,lz=dx*N+dz*C;
  for(const a of u.areas||[]){if(lx<a.x0-r||lx>a.x1+r||lz<a.z0-r||lz>a.z1+r)continue;for(const i of a.L){if(abs(i.x-lx)>r||abs(i.z-lz)>r)continue;const g=GOODS[i.n];if(!g||i.y+g.h<.35)continue;const c=cos(i.ry),n=sin(i.ry),w=g.w/2*(i.s||1),d=g.d/2*(i.s||1),h=g.h*(i.s||1),W=(p,q)=>{const X=i.x+p*c+q*n,Z=i.z-p*n+q*c;return[u.x+X*C+Z*N,u.z-X*N+Z*C]};
    // two upright planes through the middle of the thing stand for it
    for(const[p,q]of[[W(-w,0),W(w,0)],[W(0,-d),W(0,d)]]){const b=y+i.y,t=b+h;out.push(p[0],b,p[1],q[0],b,q[1],q[0],t,q[1],p[0],b,p[1],q[0],t,q[1],p[0],t,p[1])}}}
  return{T:Float32Array.from(out),n:out.length/9,last:0}}
// does something stand between a and b? (the first and the last few centimetres do not count)
export function between(S,ax,ay,az,bx,by,bz,e0=.02,e1=.02){const T=S.T,n=S.n;S.ops=(S.ops||0)+n;const dx=bx-ax,dy=by-ay,dz=bz-az,L=hypot(dx,dy,dz)||1,t0=e0/L,t1=1-e1/L;
  const lx=min(ax,bx),hx=max(ax,bx),lz=min(az,bz),hz=max(az,bz),ly=min(ay,by),hy=max(ay,by);
  for(let k=0;k<=n;k++){const j=k?k-1:S.last;if(k&&j==S.last||j>=n)continue;const i=j*9,X=T[i],Y=T[i+1],Z=T[i+2],X1=T[i+3],X2=T[i+6];if(X>hx&&X1>hx&&X2>hx||X<lx&&X1<lx&&X2<lx)continue;const Z1=T[i+5],Z2=T[i+8];if(Z>hz&&Z1>hz&&Z2>hz||Z<lz&&Z1<lz&&Z2<lz)continue;const Y1=T[i+4],Y2=T[i+7];if(Y>hy&&Y1>hy&&Y2>hy||Y<ly&&Y1<ly&&Y2<ly)continue;
    const ex=X1-X,ey=Y1-Y,ez=Z1-Z,fx=X2-X,fy=Y2-Y,fz=Z2-Z,px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,D=ex*px+ey*py+ez*pz;if(abs(D)<1e-9)continue;const sx=ax-X,sy=ay-Y,sz=az-Z,U=(sx*px+sy*py+sz*pz)/D;if(U<0||U>1)continue;const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex,V=(dx*qx+dy*qy+dz*qz)/D;if(V<0||U+V>1)continue;const t=(fx*qx+fy*qy+fz*qz)/D;if(t>t0&&t<t1){S.last=j;return true}}
  return false}
// how much of a thing of w x h at t is hidden from the eye e: 5 lines to it, 4 to the air round it (0..5, 0..4)
export function hidden(S,e,t,w,h,stop){const dx=t[0]-e[0],dz=t[2]-e[2],l=hypot(dx,dz)||1,X=dz/l,Z=-dx/l,p=w*.4,q=h*.4,r=max(.02,min(w,.5)*.5);let a=0,b=0;
  for(const[u,v]of[[0,0],[p,0],[-p,0],[0,q],[0,-q]]){if(between(S,e[0],e[1],e[2],t[0]+X*u,t[1]+v,t[2]+Z*u,.02,r)){a++;if(stop)return[a,4]}}
  // the picture round it: a shelf end close to the eye that fills half the view is as bad
  for(const[u,v]of[[.34,.2],[-.34,.2],[.34,-.16],[-.34,-.16]])if(between(S,e[0],e[1],e[2],e[0]+(t[0]+X*u-e[0])*.72,e[1]+(t[1]+v-e[1])*.72,e[2]+(t[2]+Z*u-e[2])*.72))b++;return[a,b]}
// the best place for the eye. at(yaw) = where the thing is in the hands; wall(a,b) = true when a wall or a floor is between; crowd(a,b) = somebody is in between.
// First with the body as it stands; when no line is free the body turns, as one turns away from a shelf to look at what one took
// MOST: triangles looked at in one search, so that a phone does not stop for it
const MOST=9e6;
export function eye(S,{x,y,z,yaw,w,h,at,wall,crowd}){let best=null;
  for(const turn of[0,.5,-.5,1,-1,1.6,-1.6,2.2,-2.2,PI]){const Y=yaw+turn,t=at(Y),lx=x+sin(Y)*.3,lz=z+cos(Y)*.3,base=abs(turn)*.9;if(best&&best.cost<=base+.12)break;
    if(turn&&(between(S,x,y+1.2,z,t[0]+sin(Y)*.1,t[1],t[2]+cos(Y)*.1)||wall([x,y+1.2,z],t)))continue;
    for(const a of[.6,.35,.9,1.2,1.45])for(const s of[1,-1])for(const r of[2,1.65,1.35,1.1])for(const up of[.24,.55]){if(S.ops>MOST&&best)return best;let cost=base+abs(a-.6)*.5+(2-r)*.8+(up>.3?.12:0);if(best&&cost>=best.cost)continue;
      const e=[lx+sin(Y+s*a)*r,y+1.2+up,lz+cos(Y+s*a)*r];if(wall(t,e))continue;const[b,c]=hidden(S,e,t,w,h,best&&best.b==0);cost+=b*3+c*.35+(crowd&&crowd(t,e)?1.2:0);if(!best||cost<best.cost)best={cost,b,c,eye:e,yaw:Y,a:s*a,r}}}
  return best}
// ox, oy = how far the picture is pushed aside already (setViewOffset), as a part of its size
// free = the part of the picture without words, 0..1 from left and top. Gives the angles that put the thing into its middle and the lens that lets it fit
export function framing(free,asp,w,h,d,fov,ox=0,oy=0){const fx=max(.1,free.x1-free.x0),fy=max(.1,free.y1-free.y0),need=max(h/2/fy,w/2/(fx*asp))*1.3/max(.3,d-.1),f=max(fov,min(82,atan(need)*360/PI)),k=tan(f*PI/360);return{fov:f,turn:atan((free.x0+free.x1-1+2*ox)*k*asp),tip:-atan((1-free.y0-free.y1-2*oy)*k)}}
