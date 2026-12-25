// The player's screen as a glass visor with real depth. No extra 3D context and nothing blurred behind it, so it costs almost nothing:
// small solid shapes are worked out here (turned, lit, sorted, drawn on their own little canvas), plates and drums are moved by the browser's compositor.
const {sin,cos,min,max,abs,PI,round,hypot,atan2}=Math,$=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- small solid shapes ----------
const L=(()=>{const v=[-.45,.8,.55],l=hypot(...v);return v.map(a=>a/l)})();
// m = {v:[x,y,z ...], f:[[i,j,k,..,colour] ...]}; yaw round the upright axis, then tilt towards the viewer
function paint(c,m,yaw,tilt,size,oy=0){const x=c.getContext('2d'),w=c.width,h=c.height,a=cos(yaw),b=sin(yaw),d=cos(tilt),e=sin(tilt),P=[];for(const[X,Y,Z]of m.v){const u=X*a+Z*b,q=Z*a-X*b,v=Y*d-q*e,z=Y*e+q*d,k=size*4.2/(4.2-z);P.push([w/2+u*k,h/2-v*k+oy,z,u,v])}
  const F=[];for(const f of m.f){const n=f.length-1,A=P[f[0]],B=P[f[1]],C=P[f[2]],p=B[3]-A[3],q=B[4]-A[4],r=B[2]-A[2],s=C[3]-A[3],t=C[4]-A[4],o=C[2]-A[2],N=[q*o-r*t,r*s-p*o,p*t-q*s],l=hypot(...N)||1;if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>=0)continue;let z=0;for(let i=0;i<n;i++)z+=P[f[i]][2];const g=max(0,(N[0]*L[0]+N[1]*L[1]+N[2]*L[2])/l),hz=max(0,(N[0]*L[0]+N[1]*L[1]+N[2]*(L[2]+1))/l/1.76);F.push([z/n,f,.38+.72*g,hz**24*.75])}
  x.clearRect(0,0,w,h);x.lineJoin='round';x.lineWidth=.8;for(const[,f,g,s]of F.sort((p,q)=>p[0]-q[0])){const k=f.at(-1);x.fillStyle=x.strokeStyle=`rgb(${k.map(v=>min(255,v*g+255*s)|0)})`;x.beginPath();for(let i=0;i<f.length-1;i++)x.lineTo(P[f[i]][0],P[f[i]][1]);x.closePath();x.fill();x.stroke()}}
const GOLD=[255,196,148],DIM=[82,75,100],PEARL=[255,222,192],RED=[255,138,112];
// flat outline -> solid with a bevelled top
function solid(o,t,b,col,side=col){const n=o.length,v=[],f=[],cx=o.reduce((s,p)=>s+p[0],0)/n,cz=o.reduce((s,p)=>s+p[1],0)/n;for(const[y,k]of[[-t,1],[t-b,1],[t,1-b*1.3]])for(const[x,z]of o)v.push([cx+(x-cx)*k,y,cz+(z-cz)*k]);
  for(let r=0;r<2;r++)for(let i=0;i<n;i++){const j=(i+1)%n;f.push([r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i,r?col:side])}v.push([cx,t,cz]);for(let i=0;i<n;i++)f.push([2*n+i,2*n+(i+1)%n,3*n,col]);return{v,f}}
const ARROW=solid([[0,-1.05],[-.8,.62],[0,.24],[.8,.62]],.2,.13,GOLD,[214,140,104]),
 GEM=(()=>{const v=[[0,1.25,0],[0,-1.25,0]],f=[];for(let i=0;i<6;i++){const a=i*PI/3;v.push([sin(a)*.8,.12,cos(a)*.8])}for(let i=0;i<6;i++){const p=2+i,q=2+(i+1)%6;f.push([p,q,0,GOLD],[q,p,1,[226,150,112]])}return{v,f}})();
// a ring standing up: the lit part shows how much is left
function ring(k,low){const v=[],f=[],N=30,M=7,R=1,r=.17;for(let i=0;i<=N;i++){const a=-i/N*2*PI+PI/2;for(let j=0;j<M;j++){const b=j/M*2*PI,q=i<=k*N?r:r*.3;v.push([cos(a)*(R+cos(b)*q),sin(a)*(R+cos(b)*q),sin(b)*q])}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const J=(j+1)%M;f.push([i*M+j,(i+1)*M+j,(i+1)*M+J,i*M+J,i<k*N?low?RED:PEARL:DIM])}return{v,f}}

// ---------- number drums: every digit sits on a wheel with ten faces ----------
export function drums(e,s){if(e._s===s)return;const p=e._s;e._s=s;e.setAttribute('aria-label',s);const shape=t=>t?.replace(/\d/g,'0');if(shape(p)!==shape(s)){e._d=[];e.replaceChildren(...[...s].map(ch=>{const o=document.createElement('span');o.ariaHidden=true;if(!/\d/.test(ch)){o.textContent=ch;return o}o.className='drum';const w=document.createElement('i');for(let i=0;i<10;i++){const b=document.createElement('b');b.textContent=i;b.style.transform=`rotateX(${i*36}deg) translateZ(1.62em)`;w.append(b)}o.append(w);e._d.push({w,a:0,n:0});return o}))}
  let i=0;for(const ch of s)if(/\d/.test(ch)){const d=e._d[i++],n=+ch;d.a+=(n-d.n+15)%10-5;d.n=n;d.w.style.transform=`translateZ(-1.62em) rotateX(${-d.a*36}deg)`}}

// ---------- needs ----------
const ICON={energy:'M13 2 5 13h5l-2 9 9-12h-5z',hunger:'M3 11h18a9 7 0 0 1-6 7v2H9v-2a9 7 0 0 1-6-7zM8 3c2 2-2 3 0 6M12 3c2 2-2 3 0 6M16 3c2 2-2 3 0 6',mood:'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M9 10v.6M15 10v.6M8.5 14.5q3.5 3.4 7 0',social:'M5.5 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M3 19q5.500-9 11 0M14.500 14.500q4-1 6.500 4.500'};
export function needs(e,names,val){if(!e._n){e._n={};for(const k in names){const o=document.createElement('div');o.innerHTML=`<canvas width="116" height="116"></canvas><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]||ICON.mood}"/></svg><span>${names[k]}</span>`;o.setAttribute('role','meter');o.ariaLabel=names[k];o.ariaValueMin=0;o.ariaValueMax=100;e.append(o);e._n[k]={o,c:o.firstChild,v:-1}}}
  for(const k in names){const q=e._n[k],v=round(val[k]);if(q.v==v)continue;if(q.v>=0&&abs(v-q.v)>2&&!still)q.o.animate([{transform:'none'},{transform:'translateZ(40px) scale(1.22) rotateY(180deg)'},{transform:'rotateY(360deg)'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});q.v=v;q.o.ariaValueNow=v;q.o.classList.toggle('low',v<20);paint(q.c,ring(v/100,v<20),.3,.16,42)}}

// ---------- compass: a band bent round the player ----------
let band=null,goalTag=null;function compass(){const e=$('comp');band=document.createElement('i');const put=(d,t,c)=>{const b=document.createElement('b');b.textContent=t;b.className=c;b.style.transform=`rotateY(${-d}deg) translateZ(-430px)`;band.append(b);return b};for(let d=0;d<360;d+=15)put(d,d%45?'':['N','NE','E','SE','S','SW','W','NW'][d/45],d%90?d%45?'t':'s':'m');goalTag=put(0,'','g');e.replaceChildren(band)}

// ---------- every frame ----------
const Q={x:0,y:0,vx:0,vy:0,yaw:0,pitch:0,t:0,a:0,shown:''},PL=[['goal',13,1],['purse',-13,-1],['corner',11,1],['bar',-11,-1]];
// s = {yaw,pitch,arrow,goal:bearing of the goal in rad or null,run:0..1,dt,on}
export function visor(s){if(!band)compass();const dt=min(.05,s.dt);Q.t+=dt;let dy=s.yaw-Q.yaw;dy=atan2(sin(dy),cos(dy));const dp=s.pitch-Q.pitch;Q.yaw=s.yaw;Q.pitch=s.pitch;
  // the plates lag a little behind the head, like something with weight
  if(!still){Q.vx+=(-Q.x*70-Q.vx*13)*dt+dy*150;Q.vy+=(-Q.y*70-Q.vy*13)*dt+dp*120;Q.x=max(-9,min(9,Q.x+Q.vx*dt));Q.y=max(-7,min(7,Q.y+Q.vy*dt));const bob=s.run*sin(Q.t*9)*1.6,k=`${Q.x.toFixed(1)},${(Q.y+bob).toFixed(1)}`;if(k!=Q.shown){Q.shown=k;for(const[i,r,g]of PL)$(i).style.transform=`perspective(900px) translate3d(${(Q.x*1.6).toFixed(1)}px,${(Q.y*1.4+bob).toFixed(1)}px,0) rotateY(${(r+Q.x*.9).toFixed(1)}deg) rotateX(${(-Q.y*.8).toFixed(1)}deg)`}}
  const h=round(-s.yaw*1800/PI)/10;if(h!=Q.h){Q.h=h;band.style.transform=`rotateY(${h}deg)`}if(Q.off!=(s.goal==null)){Q.off=s.goal==null;goalTag.style.visibility=Q.off?'hidden':''}if(s.goal!=null){const g=round(s.goal*180/PI);if(g!=Q.g){Q.g=g;goalTag.style.transform=`rotateY(${-g}deg) translateZ(-428px)`}}
  // the shapes turn 30 times a second at most
  if((Q.a+=dt)<.033)return;Q.a=0;const da=atan2(sin(s.arrow-(Q.ar??s.arrow)),cos(s.arrow-(Q.ar??s.arrow)));Q.ar=(Q.ar??s.arrow)+da*.35;paint($('way').firstElementChild,ARROW,Q.ar,.95,still?46:46+sin(Q.t*3.2)*2.5);const m=$('mark');if(!m.hidden)paint(m.firstElementChild,GEM,still?.4:Q.t*1.9,.16,25,still?0:sin(Q.t*2.6)*4)}

// ---------- plates that come up: swing in from the depth, then lean towards the pointer ----------
addEventListener('pointermove',e=>{if(still||e.pointerType=='touch')return;const c=$('panel').hidden?$('start').hidden?null:$('start').querySelector('h1'):$('panel').firstElementChild;if(!c)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5,k=c.tagName=='H1'?14:5;c.style.transform=`perspective(1200px) rotateY(${(x*k).toFixed(2)}deg) rotateX(${(-y*k).toFixed(2)}deg)`},{passive:true});
