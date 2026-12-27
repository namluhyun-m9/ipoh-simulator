// Limestone karst hills around Ipoh, and the blue Titiwangsa range behind them.
// The hills stand where the game's own height map (data/terrain.json, read through H) has them: Gunung Lang and Cheroh, Tambun, Rapat, Lanno...
// That map is one point per 80 m, so cliffs come out as soft ramps. Here each hill gets its shape back as a solid (a signed distance field)
// and is cut into triangles in small steps: near (5.2 m cells), middle (15 m) and far (50 m) all come from the same solid.
import * as T from 'three';
import {Fn,uniform,attribute,property,texture,uv,textureSize,varying,varyingProperty,float,vec2,vec3,vec4,mix,smoothstep,abs,sin,select,positionWorld,positionGeometry,normalWorldGeometry,cameraPosition,cameraViewMatrix,cameraProjectionMatrix,cross,normalize,max,hash,dFdx,dFdy,specularF90} from 'three/tsl';

import {out as lake,cliff,open} from './langlake.js';
const X0=-1600,Z0=-8000,NX=600,NZ=1030,G=20,RG=1500,SUB=500,NEAR=450,NEAR_OUT=640,MID=1900,MID_OUT=2400,CN=500/96,CM=500/34,CF=50;
// map cells of 40 m that hold a road or a building at the foot of a hill, as run lengths in base 36, so no rock covers them
const CARVE='9x9,1,8c,1,x0,2,8m,1,t,3,72,2,14,2,7j,1,o,4,7j,2,n,4,7k,3,k,4,7l,4,j,4,88,4,88,4,88,2,wg,2,8a,2,o,2,8b,1,8b,1,1,1,88,1,1,2,88,1,1,2,gk,2,8a,2,1,2,87,2,1,2,89,2,8a,2,8c,1,xb,3,8a,2,387,1,1ej,1,wr,1,8a,2,2u,1,5f,2,2s,6,5c,1,2t,2,1,2,3o,1,1n,2,2u,1,5f,2,8a,2,3q,3,4h,2,3p,6,2k,2,1t,2,2s,1,u,9,2k,2,4l,2,u,a,2j,2,3,1,4h,2,9,1,3,2,d,2,1,5,3,1,2j,3,2,1,4h,1,e,2,d,1,1,6,2n,3,4k,1,e,2,d,4,7d,2,d,3,d,2,7f,2,9,1,3,3,c,2,a,2,74,2,9,8,b,2,a,2,4a,2,2s,2,b,6,c,1,4n,1,2s,2,f,2,c,1,7f,2,h,1,g,1,7b,2,h,1,e,1,1,1,7b,1,8o,1,6,1,7q,1,9,1,3,2,6,1,4v,2,1,1,30,1,3,1,7,1,4v,1,2s,1,m,1,4u,2,2r,2,e,2,6,1,4u,2,2q,3,e,1,7u,2,h,2,52,2,2n,2,e,6,7q,2,f,1,3,2,7p,2,j,2,7p,1,k,1,7p,2,8b,1,f,2,7u,1,f,1,7u,3,5l,2,2m,3,8a,2,e1,1,8b,1,89,3,89,3,66,2,1r,1,9,3,4,1,60,1,1t,1,g,1,5z,2,3,1,1p,1,g,1,64,1,3,2,1k,1,6l,4,1,1,1j,1,6n,1,16,2,8,1,33,1,3m,3,4n,1,3l,4,1b,1,70,1,16,2,c,2,2z,1,3p,1,16,3,3c,1,d,1,4i,3,3c,1,d,3,3b,1,15,2,3c,2,d,1,3c,1,15,3,3c,3,3n,1,7,2,x,3,3e,2,3w,1,r,2,2,4,3f,4,3i,2,9,1,r,3,3,2,3h,2,3i,2,9,2,s,4,3j,2,3i,4,8,1,s,4,3j,1,3k,2,9,1,r,4,76,1,9,1,r,4,3l,2,3s,2,t,3,7d,2,u,1,1,1,1l3,6,86,6,1j,2,6f,1,5,8,1h,2,6g,1,3,9,7z,2,2,b,83,9,85,8,1h,1,6p,6,1g,1,6p,6,86,7,85,7,1j,1,6l,5,1m,1,8c,1,ez,1,8c,1,8b,1,2,1,xh,1,1d,1,6y,1,8a,2,8a,2,8c,1,8b,2,hn,2,hf,1,fv,1,hh,1,5y,1,gp,1,go,1,2b,1,65,1,25,1,61,5,25,2,oy,1,8b,1,7k,2,8b,1,2ja,1,8a,1,8a,2,8a,2,8b,1,16h,1,88,3,88,2,8a,1,wl,1,gp,2,8b,2,87,1,3,3,86,1,3,2,8b,1,83l,1,8a,1,5l,2,1,7,17,1,4,3,6n,5,1,3,2,1,1a,3,9,3,68,2,4,2,1a,1,6,1,6,3,3,2,69,1,2l,2,e,1,2,1,56,1,f,2,2k,1,1,2,55,2,h,2,2j,3,54,4,g,2,2j,2,53,6,f,1,1,2,v,1,16,1,5j,1,l,1,1,2,k,1,71,1,l,1,1,2,8,2,1u,1,5h,2,s,4,1,1,8,1,1l,1,5h,4,l,2,2,4,b,1,27,1,4w,3,l,2,1,4,c,1,71,1,3,1,5,3,7z,1,b,3,1,1,1y,1,68,4,2w,2,4y,1,d,2,u,1,20,3,58,6,s,3,1z,4,57,6,t,2,20,5,53,2,1,3,1,1,u,2,22,1,1,3,55,1,34,2,55,1,34,1,56,1,35,1,55,1,36,1,54,2,2c,2,q,3,53,2,2c,2,o,6,52,2,2b,1,r,2,2,3,50,2,29,2,r,1,2,6,50,2,27,3,p,3,6,3,50,1,r,2,1y,1,6,2,8,1,1,1,50,1,o,1,22,2,5,2,7,2,1,2,4y,2,n,1,23,2,5,2,5,4,1,2,4z,1,2r,3,4,2,3,7,1,2,52,2,2j,2,1,2,1,4,2,1,2,8,1,2,51,5,2i,3,4,5,1,2,1,2,1,5,50,1,1,4,7,2,1g,1,s,5,3,2,1,1,2,1,2,2,3,3,52,1,2l,4,5,3,2,4,2,4,6w,4,q,1,8,5,2,3,1,2,6y,1,1,3,n,4,7,1,1,2,5,1,1,1,56,4,1l,1,1,2,1,3,p,2,6,5,1,4,59,1,k,1,1,2,z,1,1,1,5,2,n,1,c,4,6z,2,6,1,n,1,d,4,5o,2,17,2,7,2,l,2,f,1,6w,3,7,1,1,1,j,3,7d,1,8,2,1,1,g,4,7r,4,6j,6,1j,1,6g,2,6,2,j,1,7g,4,q,2,7g,4,o,2,1,1,87,4,w,3,7b,2,7c,1,8,2,d,5,7j,1,b,1,1,1,e,1,6,1,1n,1,62,2,7v,1,1,2,i,1,7,1,g,2,1p,1,5b,2,2x,1,5d,2,e,1,b,1,c,1,u,1,w,1,6j,1,u,1,7,1,78,1,u,1,1,1,6,2,75,2,7,1,n,1,8,1,74,2,w,1,8,1,6y,1,12,2,75,3,d,2,m,1,78,2,8a,1,83,2,5,2,83,8,88,5,g,1,7u,2,f,1,7v,2,8a,2,8p,1,7w,1,5,1,7,1,82,2,7,1,7w,1,5,1,7,2,7w,1,4,2,7,1,7y,1,2,2,8,1,7z,2,a,1,8a,1,85,2,4,1,85,4,89,4,o,1,7k,1,p,2,1,1,z,1,gj,1,7b,1,7,1,r,1,2,1,79,1,y,1,2,1,79,1,d,1,8a,1,r,1,77,1,a,2,r,1,7i,1,1,2,p,2,3,1,86,1,2,4,6x,1,19,3,1,1,6v,3,19,2,2,1,88,2,1,1,4n,1,6,1,3c,5,4n,1,a,1,3b,2,8a,3,6k,1,1q,2,6j,1,1r,2,6i,1,y,1,t,1,7i,1,sqe';
// temples built into a cliff bring their own rock: x, z, turn, and the box to leave free (half width, back, front)
const TEMPLES=[[4643.3,3721,-1.75,40,-34,46],[6206,4224,Math.PI,30,-30,46]];
const ss=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)},hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};

// ---------- repeatable smooth noise, -1..1 ----------
const TN=new Float32Array(32768);{let s=7;for(let i=0;i<32768;i++){s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5|0;TN[i]=((s^s>>>14)>>>0)/2147483648-1}}
function vn3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u*=u*(3-2*u);v*=v*(3-2*v);w*=w*(3-2*w);const a=i&31,b=i+1&31,c=(j&31)<<5,d=(j+1&31)<<5,e=(k&31)<<10,f=(k+1&31)<<10;
  const p=TN[a|c|e],q=TN[a|d|e],r=TN[a|c|f],s=TN[a|d|f],A=p+(TN[b|c|e]-p)*u,B=q+(TN[b|d|e]-q)*u,C=r+(TN[b|c|f]-r)*u,D=s+(TN[b|d|f]-s)*u,E=A+(B-A)*v;return E+(C+(D-C)*v-E)*w}
function vn2(x,z,o=0){const i=Math.floor(x),k=Math.floor(z);let u=x-i,w=z-k;u*=u*(3-2*u);w*=w*(3-2*w);const a=i&31,b=i+1&31,c=(o&31)<<5,e=(k&31)<<10,f=(k+1&31)<<10,p=TN[a|c|e],r=TN[a|c|f],A=p+(TN[b|c|e]-p)*u;return A+(r+(TN[b|c|f]-r)*u-A)*w}

// ---------- where the hills are ----------
let H,E,TP,BS,caves; // E = metres inside the foot line (20 m grid); TP = hill height with the ramps undone, BS = level of the plain (80 m grid)
const N8=401,at8=(a,x,z)=>{x=Math.min(398,Math.max(1,(x+16000)/80));z=Math.min(398,Math.max(1,(z+16000)/80));const i=Math.round(x),j=Math.round(z),u=x-i,v=z-j,k=j*N8+i,A=.5*(.5-u)*(.5-u),B=.75-u*u,C=.5*(.5+u)*(.5+u);
  const r=q=>a[q-1]*A+a[q]*B+a[q+1]*C;return r(k-N8)*.5*(.5-v)*(.5-v)+r(k)*(.75-v*v)+r(k+N8)*.5*(.5+v)*(.5+v)};
const atE=(x,z)=>{x=(x-X0)/G-.5;z=(z-Z0)/G-.5;if(x<0||z<0||x>=NX-1||z>=NZ-1)return-99;const i=x|0,j=z|0,u=x-i,v=z-j,k=j*NX+i,a=E[k]+(E[k+1]-E[k])*u,b=E[k+NX]+(E[k+NX+1]-E[k+NX])*u;return a+(b-a)*v};
function*pass(src,r,f){ // separable filter on the 80 m grid
  let a=src;for(const s of[1,N8]){const o=new Float32Array(a.length);for(let j=0;j<N8;j++){for(let i=0;i<N8;i++){const p=s==1?i:j,k=j*N8+i;o[k]=f(a,k,s,Math.max(-r,-p),Math.min(r,N8-1-p))}if(j%12==11)yield}a=o}return a}
const mn=(a,k,s,l,h)=>{let v=1e9;for(let d=l;d<=h;d++)v=Math.min(v,a[k+d*s]);return v},mx=(a,k,s,l,h)=>{let v=-1e9;for(let d=l;d<=h;d++)v=Math.max(v,a[k+d*s]);return v},gs=q=>(a,k,s,l,h)=>{let v=0,w=0;for(let d=l;d<=h;d++){const g=Math.exp(-d*d/(2*q*q));v+=a[k+d*s]*g;w+=g}return v/w};
function*survey(){const h=new Float32Array(N8*N8);for(let j=0;j<N8;j++){for(let i=0;i<N8;i++)h[j*N8+i]=H(i*80-16000,j*80-16000);if(j%40==39)yield}
  let o=yield*pass(yield*pass(h,12,mn),12,mx);o=o.map((v,i)=>Math.min(v,h[i]));BS=yield*pass(o,12,gs(5));TP=yield*pass(yield*pass(h,2,mx),2,gs(.8));for(let i=0;i<TP.length;i++)TP[i]+=(TP[i]-BS[i])*.12;yield;yield;
  // keep only lumps that rise out of the plain and are steep somewhere; the soft granite foothills stay as they are
  const st=new Float32Array(h.length);for(let i=N8;i<h.length-N8;i++){const a=h[i+1]-h[i-1],b=h[i+N8]-h[i-N8];st[i]=a*a+b*b>2025&&h[i]-BS[i]>10?1:0;if(i%20000==0)yield}const by=yield*pass(st,3,mx); // within 240 m of something steep
  yield;const k8=h.map((v,i)=>v-BS[i]),lab=new Uint8Array(h.length),keep=new Float32Array(h.length).fill(-5),X=i=>(i%N8)*80-16000,Z=i=>(i/N8|0)*80-16000,ok=i=>k8[i]>10&&by[i]&&X(i)>-1500&&X(i)<10350&&Z(i)>-7900&&Z(i)<12400;
  for(let s=0;s<h.length;s++){if(s%8000==0)yield;if(lab[s]||!ok(s))continue;const q=[s];lab[s]=1;let sl=0,top=0,x0=1e9,x1=-1e9;for(let a=0;a<q.length;a++){const i=q[a];top=Math.max(top,k8[i]);sl=Math.max(sl,Math.hypot(h[i+1]-h[i-1],h[i+N8]-h[i-N8])/160);x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));for(const n of[i-1,i+1,i-N8,i+N8])if(!lab[n]&&ok(n)){lab[n]=1;q.push(n)}}
    if(q.length>4&&top>32&&sl>.33&&x1>0&&!(sl<.56&&x0>8000))for(const i of q)for(const n of[i,i-1,i+1,i-N8,i+N8])keep[n]=k8[n]}
  yield;const cut=new Uint8Array(300*515);{let p=0,v=0;for(const r of CARVE.split(',')){const n=parseInt(r,36);if(v)cut.fill(1,p,p+n);p+=n;v^=1}}
  const inn=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++){for(let i=0;i<NX;i++){const x=X0+(i+.5)*G,z=Z0+(j+.5)*G;inn[j*NX+i]=x<10120+vn2(z/300,3)*90&&!cut[(j>>1)*300+(i>>1)]&&at8(keep,x,z)>14&&!open(x,z)||cliff(x,z)?1:0}if(j%12==11)yield}
  // exact distance to the foot line, both sides
  const INF=1e6;function*edt(on){const d=new Float32Array(NX*NZ);for(let i=0;i<d.length;i++)d[i]=inn[i]==on?INF:0;yield;const f=new Float32Array(NZ),v=new Int32Array(NZ),z=new Float32Array(NZ+1);
    for(const[n,m,a,b]of[[NX,NZ,1,NX],[NZ,NX,NX,1]])for(let r=0;r<m;r++){for(let q=0;q<n;q++)f[q]=d[r*b+q*a];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{s=(f[q]+q*q-f[v[k]]-v[k]*v[k])/(2*q-2*v[k])}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[r*b+q*a]=Math.min(INF,(q-v[k])**2+f[v[k]])}if(r%16==15)yield}return d}
  const a=yield*edt(1),b=yield*edt(0),e=new Float32Array(NX*NZ);for(let i=0;i<e.length;i++){e[i]=(inn[i]?Math.sqrt(a[i])-.5:.5-Math.sqrt(b[i]))*G;if(i%60000==0)yield}yield;
  E=e.slice();for(let j=1;j<NZ-1;j++){for(let i=1;i<NX-1;i++){const k=j*NX+i;if(e[k]>-60&&e[k]<60)E[k]=(e[k]*4+(e[k-1]+e[k+1]+e[k-NX]+e[k+NX])*2+e[k-NX-1]+e[k-NX+1]+e[k+NX-1]+e[k+NX+1])/16}if(j%40==39)yield}
  // cave mouths: some points of the foot line, facing out
  caves=new Map();for(let j=2;j<NZ-2;j++){if(j%60==0)yield;for(let i=2;i<NX-2;i++){const k=j*NX+i,q=hs(i,j);if(E[k]<6||E[k]>24||q>.035)continue;let gx=E[k-1]-E[k+1],gz=E[k-NX]-E[k+NX];const l=Math.hypot(gx,gz);if(l<12)continue;gx/=l;gz/=l;
    const x=X0+(i+.5)*G,z=Z0+(j+.5)*G,w=5+hs(j,i)*9,t=4.5+hs(i+9,j)*7,dp=15+hs(i,j+9)*9;if(at8(TP,x,z)-H(x,z)<t*2.4)continue;const c={x,z,y:Math.max(H(x,z),H(x-gx*dp*.6,z-gz*dp*.6))+t*(.5+q*8),gx,gz,w,t,dp};
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const m=Math.floor(x/40)+a+','+(Math.floor(z/40)+b);caves.has(m)?caves.get(m).push(c):caves.set(m,[c])}}}}

// ---------- the solid: positive inside the rock, about in metres ----------
let cx,cz,cw,cg,ct,cl1,cl2,cm1,cm2,cta,cno,cCv,cf,cH,cT; // one upright column, filled by col()
function col(x,z,fine){cx=x;cz=z;cf=fine;let e=atE(x,z);const e0=e;if(e<-34){cw=-99;return false}
  cg=at8(BS,x,z)+12;const big=vn2(x/96,z/96),m=vn2(x/37,z/37,5);e+=5+big*13+m*8+vn2(x/17,z/17,9)*3.6;
  // upright flutes: sharp ribs with round gullies between them. The +4 keeps rock from growing over a street
  const f=Math.abs(vn2(x/12.5+m*.6,z/12.5,13)),f2=Math.abs(vn2(x/8,z/8,17));e+=3-f*11;if(fine)e+=.6-f2*2.6;e=Math.min(e,e0+4);
  for(const t of TEMPLES){const dx=x-t[0],dz=z-t[1];if(dx*dx+dz*dz>14000)continue;const c=Math.cos(t[2]),s=Math.sin(t[2]),u=Math.abs(dx*c-dz*s)-t[3],v=dx*s+dz*c,w=Math.max(u,t[4]-v,v-t[5]);e=Math.min(e,w,e0-16*ss(60,20,w))} // and no thin leftovers beside the temple
  const la=lake(x,z);if(la<30)e=Math.min(e,la+1.5); // the lake at Gunung Lang stays open
  cw=e;const g=H(x,z);cH=g+3;const T0=at8(TP,x,z)-cg,k=Math.abs(vn2(x/88+m*.12,z/88,21)),k2=Math.abs(vn2(x/38,z/38,23)),o=1-Math.min(1,Math.max(0,e)/(42+T0*.32));
  // rounded domes side by side with creases between them; the outer rim starts as a cliff and then bends over
  const h=Math.max(T0*(.66+.62*Math.sqrt(k)*(1-.3*k)+.17*k2)*(.50+.1*big+.50*Math.sqrt(1-o*o)),18);ct=Math.max(cg+h,g+7);cT=h;const br=vn2(x/41,z/41,28)*.09;cl1=h*(.34+.13*vn2(x/140,z/140,27)+br);cl2=h*(.68+.12*vn2(x/120,z/120,29)-br);cm1=6*ss(-.25,.45,vn2(x/110,z/110,31));cm2=6*ss(-.2,.5,vn2(x/90,z/90,33));cta=9*ss(0,.6,vn2(x/45,z/45,35));cno=3.4*ss(-.1,.4,vn2(x/60,z/60,37));
  cCv=caves.get(Math.floor(x/40)+','+Math.floor(z/40));return true}
function den(y){const cap=(ct-y)*.85;if(cap<-14||cw<-32)return Math.min(cap,cw);const q=y-cg,over=Math.min(cw,(cH-y)*.7);let w=cw-(q>0?q*.035:0)-cm1*ss(cl1-3.5,cl1+3.5,q)-cm2*ss(cl2-4,cl2+4,q);
  if(w>30&&cap>14)w=30;else{const n=(q-3)/1.9;w-=cno*Math.exp(-n*n);if(q<13)w+=cta*(1-Math.max(q,-4)/13)**2; // solution notch at the foot, and fallen scree
    w+=vn3(cx/24,y/19,cz/24)*7+vn3(cx/10,y/17,cz/10+7)*3.6;if(cf)w+=vn3(cx/7,y/7.5,cz/7)*2.4}
  w=Math.max(w,over);const k=6,a=Math.max(k-Math.abs(w-cap),0)/k;let d=Math.min(w,cap)-a*a*k*.25;
  if(cCv)for(const c of cCv){const dx=cx-c.x,dz=cz-c.z,o=(dx*c.gx+dz*c.gz)/c.dp,s=(dz*c.gx-dx*c.gz)/c.w,v=(y-c.y)/c.t,r=Math.sqrt(o*o+s*s+(v<0?v*v*2.2:v*v))+vn3(cx/7,y/7,cz/7)*.22;d=Math.min(d,(r-1)*c.t)}return d}
export const inKarst=(x,z,r=0)=>!!E&&!!caves&&col(x,z,true)&&cw>-r; // true where a cliff stands on the ground
const dAt=(x,y,z)=>col(x,z,false)?den(y):-34;

// 0 in the open, 1 deep inside a cave: no sky gets in there
const hollow=(x,y,z)=>{const l=caves.get(Math.floor(x/40)+','+Math.floor(z/40));let m=0;if(l)for(const c of l){const dx=x-c.x,dz=z-c.z,o=(dx*c.gx+dz*c.gz)/c.dp,s=(dz*c.gx-dx*c.gz)/c.w,v=(y-c.y)/c.t;m=Math.max(m,ss(.5,-.3,o)*ss(1.75,1.2,Math.sqrt(o*o+s*s+v*v)))}return m};

// ---------- solid to triangles (surface nets) ----------
let D=new Float32Array(1),VI=new Int32Array(1);
// returns {p,n,k,ix} for the square x0,z0,size, with one cell of overlap so that neighbours of another level leave no crack
function*cutOut(x0,z0,size,cell,fine){const n=Math.round(size/cell)+3;let lo=1e9,hi=-1e9;
  const step=Math.max(cell,20);for(let z=z0-step;z<=z0+size+step;z+=step)for(let x=x0-step;x<=x0+size+step;x+=step)if(atE(x,z)>-50){lo=Math.min(lo,H(x,z));hi=Math.max(hi,at8(TP,x,z)+36,H(x,z)+16)}
  if(hi<lo)return null;yield;const y0=Math.floor((lo-9)/cell)*cell,ny=Math.ceil((hi-y0)/cell)+2,S=n*ny;if(D.length<S*n){D=new Float32Array(S*n);VI=new Int32Array(S*n)}
  let any=false;for(let k=0;k<n;k++){for(let i=0;i<n;i++){const x=x0+(i-1)*cell,z=z0+(k-1)*cell,o=k*S+i*ny;if(!col(x,z,fine)){D.fill(-34,o,o+ny);continue}const g=H(x,z)-9-cell;for(let j=0;j<ny;j++){const y=y0+j*cell;D[o+j]=y<g?NaN:den(y)}
      // below the ground nothing shows, so repeat the lowest value
      let j=0;while(j<ny&&D[o+j]!==D[o+j])j++;D.fill(D[o+j],o,o+j);any||=cw>0}yield}
  if(!any)return null;const p=[],ix=[];
  for(let k=0;k<n-1;k++){for(let i=0;i<n-1;i++){const o=k*S+i*ny;for(let j=0;j<ny-1;j++){const q=o+j;let m=0,sx=0,sy=0,sz=0,c=0;const a=D[q],b=D[q+ny],d=D[q+1],e=D[q+ny+1],f=D[q+S],g=D[q+S+ny],h=D[q+S+1],l=D[q+S+ny+1];
      m=(a>0)+(b>0)+(d>0)+(e>0)+(f>0)+(g>0)+(h>0)+(l>0);if(m==0||m==8){VI[q]=-1;continue}
      const X=(u,v,y,z)=>{if(u>0!=v>0){sx+=u/(u-v);sy+=y;sz+=z;c++}},Y=(u,v,x,z)=>{if(u>0!=v>0){sy+=u/(u-v);sx+=x;sz+=z;c++}},W=(u,v,x,y)=>{if(u>0!=v>0){sz+=u/(u-v);sx+=x;sy+=y;c++}};
      X(a,b,0,0);X(d,e,1,0);X(f,g,0,1);X(h,l,1,1);Y(a,d,0,0);Y(b,e,1,0);Y(f,h,0,1);Y(g,l,1,1);W(a,f,0,0);W(b,g,1,0);W(d,h,0,1);W(e,l,1,1);
      VI[q]=p.length/3;p.push(x0+(i-1+sx/c)*cell,y0+(j+sy/c)*cell,z0+(k-1+sz/c)*cell)}}yield}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;const L=(u,v)=>(p[u*3]-p[v*3])**2+(p[u*3+1]-p[v*3+1])**2+(p[u*3+2]-p[v*3+2])**2;if(f){const t=b;b=d;d=t}if(L(a,c)<L(b,d))ix.push(a,b,c,a,c,d);else ix.push(a,b,d,b,c,d)};
  for(let k=1;k<n-1;k++){for(let i=1;i<n-1;i++)for(let j=1;j<ny-1;j++){const q=k*S+i*ny+j,s=D[q]>0;
      if(s!=D[q+ny]>0)quad(VI[q],VI[q-1],VI[q-1-S],VI[q-S],!s);if(s!=D[q+1]>0)quad(VI[q],VI[q-S],VI[q-S-ny],VI[q-ny],!s);if(s!=D[q+S]>0)quad(VI[q],VI[q-ny],VI[q-ny-1],VI[q-1],!s)}yield}
  { // drop lumps that hang in the air: not on the ground, not at the edge of the square
    const m=p.length/3,up=new Int32Array(m).map((_,i)=>i),top=i=>{while(up[i]!=i)i=up[i]=up[up[i]];return i};for(let i=0;i<ix.length;i+=3){const a=top(ix[i]);up[top(ix[i+1])]=a;up[top(ix[i+2])]=a}yield;
    const ok=new Uint8Array(m);for(let i=0;i<m;i++){const x=p[3*i],z=p[3*i+2];if(x<x0||z<z0||x>x0+size||z>z0+size||p[3*i+1]<H(x,z)+2)ok[top(i)]=1}let w=0;for(let i=0;i<ix.length;i+=3)if(ok[top(ix[i])]){ix[w++]=ix[i];ix[w++]=ix[i+1];ix[w++]=ix[i+2]}ix.length=w;yield}
  // slope, plants, shade: always measured on the solid itself at the same width, so all levels have the same colours
  const nv=p.length/3,P=new Float32Array(p),nr=new Int8Array(nv*4),K=new Uint8Array(nv*4),h=2.6;for(let i=0;i<nv;i++){const x=p[3*i],y=p[3*i+1],z=p[3*i+2];
    const a=dAt(x+h,y-h,z-h),b=dAt(x-h,y-h,z+h),c=dAt(x-h,y+h,z-h),d=dAt(x+h,y+h,z+h);let u=-(a-b-c+d),v=-(-a-b+c+d),w=-(-a+b-c+d);const l=Math.hypot(u,v,w)||1;u/=l;v/=l;w/=l;
    const s1=dAt(x+u*6,y+v*6,z+w*6),s2=dAt(x+u*20,y+v*20,z+w*20),ao=.5*Math.min(1,Math.max(0,-s1/5.5))+.5*Math.min(1,Math.max(0,-s2/17)),r=vn3(x/19,y/15,z/19)*.20+vn3(x/7,y/7,z/7)*.13,q=y-H(x,z),bare=ss(-.22,.12,vn3(x/82,y/46,z/82+3))*ss(.95,.6,(y-cg)/Math.max(cT,1)),cv=hollow(x,y,z),fr=ss(7000,7500,x)*ss(3100,3600,z)*ss(.62,.40,(y-cg)/Math.max(cT,1));
    nr[4*i]=u*127;nr[4*i+1]=v*127;nr[4*i+2]=w*127;K[4*i]=255*Math.max(ss(.16,.36,v+r-bare*.34-fr*.12),v>-.1?ss(9,2,q+r*22)*.9:0)*(1-cv);K[4*i+1]=255*ao*(1-cv*.93);K[4*i+2]=255*ss(.05,-.45,v);K[4*i+3]=Math.min(255,Math.max(0,127.5+127*vn3(x/70,y/60,z/70)+fr*(vn3(x/55+9,y/50,z/55)>0?70:-55)));if(i%400==399)yield}
  return{p:P,n:nr,k:K,ix}}

// ---------- plants on the solid ----------
const kind=q=>q<.42?2:q<.80?3:q<.86?0:q<.90?1:q<.915?4:q<.94?8:q<.965?12:11; // atlas slots of js/trees.js: 2 3 round crowns, 0 1 rain tree, 4 palm, 8 banana, 12 tall pale trunk, 11 bush
// item = x,y,z,size, turn 0..1, atlas slot, squash, shade. Listed in random order: the first third is enough for the middle distance.
function*grow(x0,z0,m){const o=[],C=8.6,n=Math.round(SUB/C);for(let j=0;j<n;j++){for(let i=0;i<n;i++){const a=hs(x0+i*3.1,z0+j),b=hs(z0+j*2.3,x0+i),x=x0+(i+a)*SUB/n,z=z0+(j+b)*SUB/n;if(!col(x,z,false)||cw<-14)continue;const g=H(x,z);let y=Math.max(ct+3,g+3);while(y>g-1&&den(y)<0)y-=2.5;const c=cw,floor=y<=g-1;if(floor){if(c<-9||a>.9||atE(x,z)<-7)continue;y=g}else{let l=y,u=y+2.5;for(let k=0;k<4;k++){const m=(l+u)/2;if(den(m)<0)u=m;else l=m}y=l;
      const e=3.2,s=Math.max(Math.abs(dAt(x+e,y+e*1.5,z)),Math.abs(dAt(x-e,y+e*1.5,z)));if(den(y-11)<0&&y-11>g||s>e*1.9||dAt(x+2,y-3.5,z)<0&&dAt(x-2,y-3.5,z)<0)continue;
      // the hills seen from afar have no needles of rock, a tree on one would hang in the air
      if((dAt(x+6,y-9,z)>0)+(dAt(x-6,y-9,z)>0)+(dAt(x,y-9,z+6)>0)+(dAt(x,y-9,z-6)>0)<2)continue}
      const q=hs(x,z),t=kind(q),ban=t==8,big=ban?3.5+hs(z,x)*2.5:6+hs(z,x)**1.8*8;o.push([hs(q,a),x,y-(t==11?.4:big*(floor?.02:.16)),z,t==11?Math.min(big*.5,5):big,b,t,.82+.4*a,(ban?.42:1)*(.62+.55*hs(a,b))])}yield}
  for(let i=0,n=m.p.length/3;i<n;i++){const x=m.p[3*i],y=m.p[3*i+1],z=m.p[3*i+2],v=m.n[4*i+1]/127,q=hs(x,z+y),a=hs(z-y,x);if(x<x0||x>=x0+SUB||z<z0||z>=z0+SUB||v>.66||v<.02||m.k[4*i]<120||y<H(x,z)+1)continue;for(let k=0;k<(q<.6?2:1);k++){const b=hs(a+k,q),c=(b-.5)*9,s=4.5+hs(b,a)*6;o.push([hs(q,a+k),x+m.n[4*i]/127*1.5-m.n[4*i+2]/127*c,y-s*.35+(hs(q,b)-.5)*7*(1-v),z+m.n[4*i+2]/127*1.5+m.n[4*i]/127*c,s,b,q<.3?11:kind(a)==4||kind(a)==8?3:kind(a),.95,.55+.5*b])}if(i%2000==1999)yield}
  o.sort((a,b)=>a[0]-b[0]);return new Float32Array(o.flatMap(t=>t.slice(1)))}
// The rule above asks the solid, but a coarse net misses its thin needles and drops its loose lumps: trees hung up to 260 m over Gunung Rapat.
// So each level sets the first `part` of the trees on the rock that it really draws: a foot in the air comes down, one with no rock near goes.
function*settle(c,x0,z0,l,part,big){const C=10,N=54,{p,ix}=c,head=new Int32Array(N*N).fill(-1),nx=[],tr=[],cell=(v,o)=>Math.max(0,Math.min(N-1,Math.floor((v-o)/C)+2));
  for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,d=ix[i+2]*3,u1=cell(Math.max(p[a],p[b],p[d]),x0),w0=cell(Math.min(p[a+2],p[b+2],p[d+2]),z0),w1=cell(Math.max(p[a+2],p[b+2],p[d+2]),z0);for(let u=cell(Math.min(p[a],p[b],p[d]),x0);u<=u1;u++)for(let w=w0;w<=w1;w++){nx.push(head[w*N+u]);tr.push(i);head[w*N+u]=tr.length-1}if(i%4500==4497)yield}
  const rock=(x,z,top)=>{let y=H(x,z);for(let q=head[cell(z,z0)*N+cell(x,x0)];q>=0;q=nx[q]){const i=tr[q],a=ix[i]*3,b=ix[i+1]*3,d=ix[i+2]*3,ax=p[a],az=p[a+2],bx=p[b]-ax,bz=p[b+2]-az,dx=p[d]-ax,dz=p[d+2]-az,D=bx*dz-dx*bz;if(D<1e-6&&D>-1e-6)continue;const u=((x-ax)*dz-dx*(z-az))/D,v=(bx*(z-az)-(x-ax)*bz)/D;if(u<-.01||v<-.01||u+v>1.02)continue;const Y=p[a+1]+u*(p[b+1]-p[a+1])+v*(p[d+1]-p[a+1]);if(Y<top&&Y>y)y=Y}return y};
  const k=Math.ceil((l.length>>3)*part),o=new Float32Array(k*8);let n=0;for(let q=0;q<k;q++){const i=q*8,x=l[i],y=l[i+1],z=l[i+2],s=l[i+3]*big,r=s*.3,t=y+s*.7;let g=y-rock(x,z,t);if(g>.5)g=Math.min(g,y-rock(x+r,z,t),y-rock(x-r,z,t),y-rock(x,z+r,t),y-rock(x,z-r,t));if(q%200==199)yield;if(g>s)continue;for(let e=0;e<8;e++)o[n+e]=l[i+e];if(g>.5)o[n+1]-=g+.1*s;n+=8}
  return o.slice(0,n)}
// shrubs on ledges, creepers over the edges and stone drips under the overhangs, all taken from the points of the near mesh
function*cling(m,x0,z0){const S=[],V=[],R=[];for(let i=0,n=m.p.length/3;i<n;i++){const x=m.p[3*i],y=m.p[3*i+1],z=m.p[3*i+2],u=m.n[4*i]/127,v=m.n[4*i+1]/127,w=m.n[4*i+2]/127,g=m.k[4*i]/255,q=hs(x,z+y),r=hs(z,x-y);if(x<x0||x>=x0+SUB||z<z0||z>=z0+SUB||y<H(x,z)+1.5)continue;
    if(v>.02&&v<.66&&q<(v>.12?.06:0)+g*.34){const s=2+r*r*4.5;S.push(x+u*.3,y-s*.35,z+w*.3,s,q*9%1,r<.75?11:r<.9?3:8,1,(r<.9?1:.45)*(.6+.5*r))}
    else if(y>H(x,z)+6&&v>.0&&v<.5&&g>.06&&g<.7&&q>.78)V.push(x+u*.9,y+1.2,z+w*.9,3.5+r*5.5,u,w,5+r*r*14+q*2,r*2);
    else if(v<-.42&&q<.42&&dAt(x,y-6,z)<0)R.push(x,y+.5,z,.8+r*r*r*7,q*20);if(i%3000==2999)yield}
  return{S:new Float32Array(S),V:new Float32Array(V),R:new Float32Array(R)}}

// ---------- pictures made in code ----------
const data=(a,n,srgb)=>{const t=new T.DataTexture(a,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
// rock face, u across and v up: slope x, slope y, height, water stain
function*bakeRock(n=512){const h=new Float32Array(n*n),st=new Float32Array(n*n),a=new Uint8Array(n*n*4),w=(u,v,f,g,o)=>vn3(u*f,o+.5,v*g);
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const u=i/n,v=j/n,x=u+w(u,v,8,8,3)*.012+w(u,v,32,32,3)*.006,rib=1-Math.abs(w(x,v,32,4,1)),fi=vn3(u*160,11.5,v*96),bed=Math.abs(w(u*.5+.1,v+w(u,v,8,4,29)*.012,8,32,13));
      const c1=1-Math.abs(w(x,v,32,8,1)),c2=1-Math.abs(vn3(x*64,9.5,v*32)),c3=1-Math.abs(vn3(u*96,7.5,v*64));h[j*n+i]=rib*.35+c1*c1*.75+c2*c2*.55+c3*c3*.32+fi*.16+w(u,v,16,8,7)*.45-ss(.05,0,bed)*.3*ss(0,.3,w(u,v,16,16,15));
      const s=w(x,v,32,2,17)*.75+vn3(x*64,19.5,v*2)*.6+vn3(x*160,21.5,v*4)*.25+w(u,v,4,4,23)*.55;st[j*n+i]=ss(-.35,.85,s)}if(j%8==7)yield}
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i,dx=h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n],dy=h[(j+1)%n*n+i]-h[(j+n-1)%n*n+i];a[4*k]=127.5-Math.max(-1,Math.min(1,dx*1.5))*127;a[4*k+1]=127.5-Math.max(-1,Math.min(1,dy*1.5))*127;a[4*k+2]=Math.max(0,Math.min(255,(h[k]-.25)*150));a[4*k+3]=255*st[k]}if(j%40==39)yield}return data(a,n)}
// jungle roof from above: round crowns; slope x, slope z, height, leaf tone
function*bakeCanopy(n=512){const h=new Float32Array(n*n),c=new Float32Array(n*n),a=new Uint8Array(n*n*4);for(let q=0;q<430;q++){const x=hs(q,1)*n,y=hs(q,2)*n,r=12+hs(q,3)**2*27,t=hs(q,4),b=hs(q,5)*.5;for(let j=-r|0;j<=r;j++)for(let i=-r|0;i<=r;i++){const ang=Math.atan2(j,i),l=Math.hypot(i,j)/(r*(.86+.16*Math.sin(ang*5+q)*Math.sin(ang*3+q*2)));if(l>=1)continue;const k=((y+j|0)+n)%n*n+((x+i|0)+n)%n,v=b+Math.sqrt(1-l*l)*(.5+r/50);if(v>h[k]){h[k]=v;c[k]=t}}if(q%8==7)yield}
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i,u=i/n,v=j/n;h[k]+=vn3(u*64,31.5,v*64)*.10+vn3(u*160,33.5,v*160)*.09}if(j%30==29)yield}
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){const k=j*n+i,dx=h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n],dy=h[(j+1)%n*n+i]-h[(j+n-1)%n*n+i];a[4*k]=127.5-Math.max(-1,Math.min(1,dx*2.6))*127;a[4*k+1]=127.5-Math.max(-1,Math.min(1,dy*2.6))*127;a[4*k+2]=Math.min(255,h[k]*165);a[4*k+3]=255*c[k]}if(j%60==59)yield}return data(a,n)}
// two curtains of creepers side by side
function*bakeVine(n=512){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let half=0;half<2;half++)for(let q=0;q<19;q++){const m=n/2,t=r(),x0=half*m+m*(.12+.76*t),len=n*(.25+.72*r()*r());let x=x0,y=n*(.01+.16*r()*r()+.12*Math.abs(t-.5));while(y<len){const f=y/len;x+=(r()-.5)*7+(x0-x)*.05;const w=(1-f*.8)*(11-half*3)*(.6+.6*Math.sin(y*.05+q)),L=34+r()*32-f*8,H_=82+r()*26,S=34+r()*22;for(let l=0;l<3;l++){const a=x+(r()-.5)*w*2.3,b=y+(r()-.5)*9,z=2.6+r()*3.8*(1-f*.4);if(a<half*m+6||a>half*m+m-6)continue;g.fillStyle= $t`hsl(${H_} ${S}% ${L*(.26+.34*r())}%)`;g.beginPath();g.ellipse(a,b,z*.62,z*1.25,(r()-.5)*1.3,0,7);g.fill()}y+=4.2}yield}
  yield;const d=g.getImageData(0,0,n,n).data,o=new Uint8Array(d.length);yield;for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a<8){o[i]=44;o[i+1]=62;o[i+2]=22;o[i+3]=0}else{o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2];o[i+3]=a}}const t=data(o,n,1);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}

// ---------- materials ----------
const U={t:uniform(0)},toView=n=>normalize(cameraViewMatrix.mul(vec4(n,0)).xyz);
const load=(f,srgb,flip=true,wrap=true)=>{const t=new T.TextureLoader().load(f);t.flipY=flip;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
// leaves and rough stone do not mirror a low sun: without this a wood against the light turns white
class Dull extends T.MeshStandardNodeMaterial{static get type(){return'KarstDullMaterial'}setupSpecular(){super.setupSpecular();specularF90.assign(this.f90??.12)}}
function rockMat(RT,CT,CC){const m=new Dull({roughness:.95}),oN=property('vec3','kN'),oA=property('float','kA');
  m.colorNode=Fn(()=>{const p=positionWorld,n=normalize(normalWorldGeometry).toVar(),K=attribute('aK','vec4').toVar(),d=p.distance(cameraPosition).toVar(),w=abs(n.x).pow(3).toVar(),wz=abs(n.z).pow(3).toVar();w.assign(w.div(w.add(wz).add(1e-4)));wz.assign(w.oneMinus());
    const side=(sx,sy,o)=>texture(RT,vec2(p.z.div(sx).add(o),p.y.div(sy))).mul(w).add(texture(RT,vec2(p.x.div(sx).add(o),p.y.div(sy).add(o))).mul(wz)),bend=s=>{const q=s.xy.mul(2).sub(1);return vec3(q.x.mul(wz),q.y,q.x.mul(w))};
    const A=side(46,150,.1).toVar(),B=side(15,19,.37).toVar(),C=side(190,310,.7).toVar(),grain=texture(CC,p.zy.mul(.42)).g.mul(w).add(texture(CC,p.xy.mul(.42)).g.mul(wz)).toVar(),near=smoothstep(90,15,d).toVar();
    // pale grey stone, dark where rain runs, white where it broke off, rust and cream where it stays dry
    const wetS=smoothstep(.41,.68,A.a.mul(.62).add(B.a.mul(.38)).add(C.a.sub(.5).mul(.6))).max(smoothstep(.56,.66,A.a.add(C.a.sub(.5).mul(.5)).add(B.a.sub(.5).mul(.2))).mul(smoothstep(.6,.3,abs(n.y))).mul(.85)).toVar(),fresh=smoothstep(.60,.82,C.z.mul(.5).add(K.w.mul(.55))).toVar();
    const r=mix(vec3(.38,.365,.325),vec3(.66,.625,.54),B.z.mul(.5).add(A.z.mul(.5))).toVar();r.assign(mix(r,vec3(.82,.76,.65),fresh.mul(.6)));r.assign(mix(r,vec3(.10,.098,.092),wetS.mul(K.z.mul(.7).oneMinus()).mul(.92)));
    const rust=smoothstep(.50,.78,C.a.mul(.55).add(K.w.oneMinus().mul(.45)).add(K.z.mul(.25))).mul(A.z.mul(.6).add(.5)).toVar();r.assign(mix(r,mix(vec3(.42,.19,.095),vec3(.70,.43,.27),B.z),rust.mul(.8)));r.assign(mix(r,vec3(.13,.16,.07),smoothstep(.12,.45,K.x.add(A.a.sub(.5).mul(.35))).mul(.5)));
    r.mulAssign(mix(1,grain.mul(1.3).add(.38),near.mul(.8).add(.2)));r.mulAssign(B.z.mul(.42).add(.68));
    // jungle roof
    // seen from the side or from above, whichever the slope faces. The border between two directions is broken up like leaves, so one look at each picture is enough
    const px=dFdx(p).toVar(),py=dFdy(p).toVar(),br=B.z.sub(.5).mul(.5).add(hash(p.mul(3).floor().dot(vec3(1,57,113)).add(1e6)).sub(.5).mul(.28)).toVar(),av=abs(n).toVar(),up=av.y.mul(1.25).add(br).greaterThan(max(av.x,av.z)).toVar(),ex=av.x.add(br.mul(.6)).greaterThan(av.z).toVar();
    const pick=a=>select(up,a.xz,select(ex,a.zy,a.xy)),q=pick(p).toVar(),qx=pick(px).toVar(),qy=pick(py).toVar(),turn=a=>vec2(a.y,a.x.negate());
    const c1=texture(CT,q.div(74)).grad(qx.div(74),qy.div(74)).toVar(),c2=texture(CT,turn(q).div(31).add(.3)).grad(turn(qx).div(31),turn(qy).div(31)).toVar(),tone=c1.a.mul(.5).add(c2.a.mul(.25)).add(C.z.mul(.45)).toVar();
    const j=mix(vec3(.022,.052,.014),vec3(.085,.135,.034),tone).toVar();j.assign(mix(j,vec3(.15,.155,.05),smoothstep(.93,.99,c1.a).mul(.6)));j.mulAssign(c1.z.mul(.95).add(.28).mul(c2.z.mul(.5).add(.68)));
    const g=smoothstep(.36,.60,K.x.add(c2.z.sub(.55).mul(.45)).add(B.z.sub(.5).mul(.3))).toVar(),cn=c1.xy.mul(2).sub(1).mul(.95).add(c2.xy.mul(2).sub(1).mul(.55)).toVar();
    oN.assign(normalize(n.add(mix(bend(A).mul(.75).add(bend(B).mul(.85)),select(up,vec3(cn.x,0,cn.y),select(ex,vec3(0,cn.y,cn.x),vec3(cn.x,cn.y,0))),g))));oA.assign(K.y);
    return mix(r,j,g).mul(K.y.mul(.5).add(.5)).mul(smoothstep(0,.2,K.y).mul(.82).add(.18)).mul(mix(vec3(1),vec3(.34,.45,.40),smoothstep(1700,5500,d)))})(); // far off, bare rock must not shine like snow
  m.normalNode=toView(oN);m.aoNode=oA;return m}
// trees far off: the pictures of js/trees.js on cards that turn to the camera
function treeMat(map,nrm,CT){const m=new Dull({roughness:.9,alphaTest:.4,side:T.DoubleSide}),a=attribute('iA','vec4'),b=attribute('iB','vec4'),uvv=varyingProperty('vec2','kUv'),vx=varyingProperty('vec3','kX'),vy=varyingProperty('vec3','kY'),vz=varyingProperty('vec3','kZ'),sh=varyingProperty('float','kS'),cell=vec2(170).div(vec2(textureSize(texture(map))));
  m.positionNode=Fn(()=>{const e=cameraPosition.sub(a.xyz).toVar(),d=normalize(e).toVar(),hi=d.y.greaterThan(.4),fl=select(b.x.greaterThan(.5),float(1),float(-1)),cz=normalize(vec3(d.x,select(hi,d.y,float(0)),d.z)).toVar(),cx0=normalize(cross(vec3(0,1,0),cz)).toVar(),cy=cross(cz,cx0).toVar(),p=positionGeometry;
    uvv.assign(vec2(b.y.mod(2).mul(3).add(select(hi,float(2),select(b.x.mul(7).fract().greaterThan(.5),float(1),float(0)))),b.y.mul(.5).floor()).add(.5).add(vec2(p.x.mul(fl),p.y.negate()).mul(.488)).mul(cell));
    vx.assign(cx0.mul(fl));vy.assign(cy);vz.assign(cz);sh.assign(b.w);
    const h=a.w.mul(b.z);return a.xyz.add(vec3(0,h.mul(.5),0)).add(cx0.mul(p.x.mul(a.w).mul(.5))).add(cy.mul(p.y.mul(h).mul(.5)))})();
  const c=texture(map,uvv),n=texture(nrm,uvv).xyz.mul(2).sub(1),pg=varying(positionGeometry.xy),lump=texture(CT,pg.mul(varying(a.w.mul(.011))).add(varying(vec2(b.x,b.w).mul(7)))).z,edge=smoothstep(.45,1,pg.length());m.colorNode=vec4(c.rgb.mul(c.g.mul(6).add(.25)).mul(sh).mul(lump.mul(1.5).add(.3)).mul(uvv.y.div(170).mul(vec2(textureSize(texture(map))).y).fract().oneMinus().mul(.5).add(.55)),c.a.mul(1.25).sub(lump.oneMinus().mul(edge).mul(1.3)).sub(smoothstep(.84,1.06,vec2(pg.x,max(pg.y,-.35)).length())));m.normalNode=toView(vx.mul(n.x).add(vy.mul(n.y.add(.35))).add(vz.mul(n.z)));return m}
function vineMat(map){const m=new Dull({roughness:.9,alphaTest:.4,side:T.DoubleSide}),a=attribute('iA','vec4'),b=attribute('iB','vec4'),n=vec3(b.x,.25,b.y),sh=varying(b.w.mul(.35).add(.55));
  m.positionNode=Fn(()=>{const p=positionGeometry,t=normalize(vec3(b.y,0,b.x.negate())),o=normalize(vec3(b.x,0,b.y)),f=p.y.negate();return a.xyz.add(t.mul(p.x.mul(a.w))).add(vec3(0,f.mul(b.z).negate(),0)).add(o.mul(f.mul(4).min(1).mul(.9).add(sin(U.t.mul(1.1).add(a.x)).mul(f).mul(.12)).sub(f.mul(b.z).mul(.05)).add(p.x.abs().mul(-.8))))})();
  m.colorNode=texture(map,vec2(uv().x.mul(.5).add(b.w.mul(37).fract().greaterThan(.5).select(.5,0)),uv().y.oneMinus())).mul(vec4(vec3(sh),1.2));m.normalNode=toView(normalize(n));return m}
function dripMat(){const m=new T.MeshStandardNodeMaterial({roughness:.95}),a=attribute('iA','vec4');m.positionNode=positionGeometry.mul(vec3(a.w.mul(.16).add(.12),a.w,a.w.mul(.16).add(.12))).add(a.xyz);
  m.colorNode=mix(vec3(.17,.155,.135),vec3(.50,.43,.33),positionGeometry.y.add(1).mul(.6).add(a.x.mul(3.7).sin().mul(.25)).clamp(0,1)).mul(.7);return m}

// ---------- Titiwangsa: ridges 17 to 34 km away, past the camera's reach ----------
// Each point is pulled in along the line of sight, so the haze still works, and drawn at the very back of the picture.
const PEAKS=[[24.8,-9.9,2183],[27.5,-10.4,2173],[31.5,-6.2,2181],[30.5,-28,2168],[29,-20,2050],[34.5,8.9,2032],[32,7,2110],[33,1.5,1964],[27,-15.5,1900],[24,-4.5,1500],[25.5,3,1450],[27,13,1600],[25,21,1500],[17.5,29.5,1234],[31,17,1840],[21.5,-22,1700]]; // km east, km south, metres: Korbu, Gayong, Yong Belar, Yong Yap, Brinchang, Irau, Bujang Melaka... placed by their map position, rounded
function*range(){const A=300,R=30,p=[],n=[],ix=[],ht=(x,z)=>{let e=0;for(const[a,b,h]of PEAKS){const d=((x/1000-a)**2+(z/1000-b)**2)/22;e=Math.max(e,h/(1+d))}let w=0,f=2600,a=1,s=0;for(let i=0;i<5;i++){w+=(1-Math.abs(vn2(x/f+w*.3,z/f+i*7,41+i*2))*1.7)*a;s+=a;a*=.5;f*=.49}w/=s;return Math.max(0,Math.min(2183,e*(.52+.62*w))+w*170-60)};
  for(let i=0;i<=A;i++){const t=(-68+i/A*250-90)*Math.PI/180;for(let j=0;j<=R;j++){const r=16500+17500*(j/R)**1.15,x=Math.cos(t)*r*1,z=Math.sin(t)*r;const e=120,h=ht(x,z);p.push(x,h*Math.min(1,j/4),z);const u=ht(x-e,z)-ht(x+e,z),w=ht(x,z-e)-ht(x,z+e),l=Math.hypot(u,2*e,w);n.push(u/l,2*e/l,w/l);if(i<A&&j<R){const k=i*(R+1)+j;ix.push(k,k+1,k+R+1,k+1,k+R+2,k+R+1)}}if(i%5==4)yield}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g}
function rangeMat(){const m=new T.MeshStandardNodeMaterial({roughness:1,side:T.DoubleSide}),r=positionGeometry.sub(cameraPosition),d=r.length();m.positionNode=cameraPosition.add(r.mul(d.mul(.10).add(9500).div(d)));const c=cameraProjectionMatrix.mul(cameraViewMatrix).mul(vec4(cameraPosition.add(r.mul(.1)),1));m.vertexNode=vec4(c.xy,c.w.mul(.9999999),c.w);m.colorNode=vec3(.030,.058,.026);return m}

// ---------- keeping the right level around the camera ----------
let group,M,job=null,start=null,far=null,trees,vines,drips,lastX=1e9,lastZ=1e9,dirty=false;const mids=new Map(),nears=new Map(),NONE={none:1};
const geoOf=c=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c.p,3));g.setAttribute('normal',new T.BufferAttribute(c.n,4,true));g.setAttribute('aK',new T.BufferAttribute(c.k,4,true));g.setIndex(new T.BufferAttribute(c.ix instanceof Uint32Array?c.ix:new Uint32Array(c.ix),1));g.computeBoundingSphere();return g};
// joins pieces; each keeps its own part of the index, so it can be switched off when a finer level replaces it
function*join(l){let nv=0,ni=0;for(const[,c]of l){nv+=c.p.length/3;ni+=c.ix.length}const o={p:new Float32Array(nv*3),n:new Int8Array(nv*4),k:new Uint8Array(nv*4),ix:new Uint32Array(ni)},part=new Map();let v=0,i=0;for(const[k,c]of l){o.p.set(c.p,v*3);o.n.set(c.n,v*4);o.k.set(c.k,v*4);const a=new Uint32Array(c.ix.length);for(let q=0;q<a.length;q++)a[q]=c.ix[q]+v;o.ix.set(a,i);part.set(k,[i,a,true]);v+=c.p.length/3;i+=a.length;if(o.ix.length>150000)yield}
  yield;const m=new T.Mesh(geoOf(o),M.rock);m.receiveShadow=true;m.userData.part=part;group.add(m);return m}
function show(m,k,on){const q=m?.userData.part.get(k);if(!q||q[2]==on)return;q[2]=on;const ix=m.geometry.index;if(on)ix.array.set(q[1],q[0]);else ix.array.fill(0,q[0],q[0]+q[1].length);ix.addUpdateRange(q[0],q[1].length);ix.needsUpdate=true}
const cells=(S,x,z,r)=>{const o=[];for(let i=Math.floor((x-r-X0)/S);i<=Math.floor((x+r-X0)/S);i++)for(let j=Math.floor((z-r-Z0)/S);j<=Math.floor((z+r-Z0)/S);j++){if(i<0||j<0||i*S>=NX*G||j*S>=NZ*G)continue;const a=X0+i*S,b=Z0+j*S,d=Math.hypot(Math.max(a-x,0,x-a-S),Math.max(b-z,0,z-b-S));if(d<r)o.push([d,i+','+j,a,b])}return o.sort((a,b)=>a[0]-b[0])};
const distTo=(k,S,x,z)=>{const[i,j]=k.split(',').map(Number),a=X0+i*S,b=Z0+j*S;return Math.hypot(Math.max(a-x,0,x-a-S),Math.max(b-z,0,z-b-S))};
const cards=(n,geo,mat)=>{const g=new T.InstancedBufferGeometry();g.setIndex(geo.index);for(const k of['position','normal','uv'])if(geo.attributes[k])g.setAttribute(k,geo.attributes[k]);for(const k of['iA','iB'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.visible=false;m.receiveShadow=true;group.add(m);return m};
function fill(m,lists){const A=m.geometry.attributes.iA,B=m.geometry.attributes.iB,max=A.count;let n=0;for(const[a,part,add]of lists){const c=a.length>>3,k=Math.min(max-n,Math.ceil(c*part));for(let i=0;i<k;i++,n++){const o=i*8;for(let q=0;q<4;q++){A.array[n*4+q]=a[o+q];B.array[n*4+q]=a[o+4+q]}if(add){A.array[n*4+3]*=add}}}
  m.geometry.instanceCount=n;m.visible=n>0;for(const t of[A,B]){t.clearUpdateRanges();t.addUpdateRange(0,Math.max(4,n*4));t.needsUpdate=true}}
function plants(){const t=[],v=[],r=[];for(const c of nears.values())if(c.mesh){t.push([c.S,1],[c.trees,1]);v.push([c.V,1]);r.push([c.R,1])}for(const[k,m]of mids)if(m.trees)for(const[s,l]of m.trees)if(!nears.get(s)?.mesh)t.push([l,1,1.2]);fill(trees,t);fill(vines,v);fill(drips,r)}
const kids=(k)=>{const[i,j]=k.split(',').map(Number),o=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)o.push([i*3+a,j*3+b]);return o},dad=k=>k.split(',').map(v=>Math.floor(v/3)).join();
const LOAD=(k)=>$c(["./tex/",0],k)+'.webp';
function*first(){yield*survey();M.vine=yield*bakeVine();const rt=yield*bakeRock(),ct=yield*bakeCanopy(),cc=load(LOAD('concrete_c'));M.rock=rockMat(rt,ct,cc);const pl=new T.PlaneGeometry(2,2);trees=cards(60000,pl,treeMat(load(LOAD('trees/far'),1,false,false),load(LOAD('trees/far_n'),0,false,false),ct));
  vines=cards(9000,new T.PlaneGeometry(1,1,2,4).translate(0,-.5,0),vineMat(M.vine));drips=cards(2600,new T.ConeGeometry(1,1,6,1,true).rotateX(Math.PI).translate(0,-.5,0),dripMat());yield;
  const rg=new T.Mesh(yield*range(),rangeMat());rg.frustumCulled=false;rg.name='titiwangsa';group.add(rg);yield;
  const l=[];for(const[,k,a,b]of cells(RG,4000,1000,99999)){const c=yield*cutOut(a,b,RG,CF,false);if(c)l.push([k,c])}far=yield*join(l);far.name='karst far';dirty=true}
function*midJob(k,x,z){const l=[],tr=[],raw=new Map();for(const[i,j]of kids(k)){const s=i+','+j,a=X0+i*SUB,b=Z0+j*SUB,c=yield*cutOut(a,b,SUB,CM,false);if(c){l.push([s,c]);const g=yield*grow(a,b,c);raw.set(s,g);tr.push([s,yield*settle(c,a,b,g,.42,1.2)])}}if(!l.length){mids.set(k,NONE);return}
  const m=yield*join(l);m.name='karst mid';mids.set(k,{mesh:m,trees:new Map(tr),raw});for(const[s,c]of nears)if(c.mesh)show(m,s,false);show(far,k,false);dirty=true}
function*nearJob(k,a,b){const m=mids.get(dad(k));if(!m?.trees?.has(k)){nears.set(k,NONE);return}const c=yield*cutOut(a,b,SUB,CN,true);if(!c){nears.set(k,NONE);return}const e=yield*cling(c,a,b),q=new T.Mesh(geoOf(c),M.rock);q.name='karst near';q.castShadow=q.receiveShadow=true;group.add(q);nears.set(k,{mesh:q,trees:yield*settle(c,a,b,m.raw.get(k),1,1),...e});show(m.mesh,k,false);dirty=true}
const drop=c=>{if(c.mesh){group.remove(c.mesh);c.mesh.geometry.dispose()}};

// scene, and H(x,z) = height of the ground. Returns at once; the hills are raised by updateKarst.
export function buildKarst(scene,ground){H=ground;group=new T.Group();group.name='karst';scene.add(group);M={};job=start=first();return group}
// Call every frame with the camera (x and z are enough) and the time in seconds. Works at most `ms` per call.
// Returns how many pieces are still missing, 0 when all is in place.
export function updateKarst(cam,time=0,ms=6){if(!group)return 0;U.t.value=time;const t0=performance.now(),{x,z}=cam;let left=0;
  do{if(!job){const wait=mids.size&&Math.hypot(x-lastX,z-lastZ)<12&&!dirtyJobs;if(wait)break;const a=cells(RG,x,z,MID).filter(c=>!mids.has(c[1])),b=cells(SUB,x,z,NEAR).filter(c=>!nears.has(c[1])&&mids.has(dad(c[1])));left=a.length+b.length;
      if(!left){lastX=x;lastZ=z;dirtyJobs=false;break}dirtyJobs=true;if(b.length&&(!a.length||b[0][0]<=a[0][0]+200))job=nearJob(...b[0].slice(1));else job=midJob(a[0][1])}
    if(job.next().done){job=null;start=null;left=1}}while(performance.now()-t0<ms);
  if(!job&&!start)for(const[k,c]of nears)if(distTo(k,SUB,x,z)>NEAR_OUT){nears.delete(k);if(c.mesh){drop(c);show(mids.get(dad(k))?.mesh,k,true);dirty=true}}
  if(!job&&!start)for(const[k,c]of mids)if(distTo(k,RG,x,z)>MID_OUT){mids.delete(k);if(c.mesh){drop(c);show(far,k,true);dirty=true}}
  if(dirty&&!start&&trees){dirty=false;plants()}return left+(job?1:0)}
let dirtyJobs=true;
