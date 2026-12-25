// Bowling physics: ten pins and one ball as real rigid bodies. No imports, so it also runs in node for tests.
// Frame: x across the lane, y up, z = 0 at the foul line and negative towards the pins; metres, seconds, kilograms.
// A pin is a solid of revolution: its axis u, and the radius at each height taken from the measures of a real pin. That is enough for every contact.
export const LANE=1.0668,GUT=.235,HEAD=-18.288,PIN=.3048,R=.1085,PH=.381;
const {sqrt,abs,min,max,hypot,sin,cos,PI}=Math,CM=.147,MP=1.53,G=9.81;
export const PROF=[[0,.0258],[.019,.0359],[.057,.0496],[.0857,.0573],[.114,.0605],[.149,.058],[.184,.047],[.219,.0314],[.238,.025],[.254,.0228],[.276,.0237],[.298,.0266],[.3207,.0306],[.343,.0323],[.362,.0262],[.375,.0135],[.381,0]];
const rad=h=>{if(h<=0)return PROF[0][1];for(let i=1;i<14;i++)if(h<PROF[i][0]){const a=PROF[i-1],b=PROF[i];return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0])}return .0323};
const TOP=.349,ROW=PIN*.866; // the head is a ball round .349
export const SPOTS=[[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-3,3],[-1,3],[1,3],[3,3]].map(([a,r])=>[a*PIN/2,HEAD-r*ROW]);
const IA=1/(MP*.0112),IU=1/(MP*.0011),END=HEAD-3*ROW-.09,PIT=END-.95,SIDE=LANE/2+GUT;
const pin=i=>({i,k:'pin',p:[SPOTS[i][0],CM,SPOTS[i][1]],v:[0,0,0],w:[0,0,0],q:[0,0,0,1],u:[0,1,0],im:1/MP,sleep:true,out:false});
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// world inverse inertia times a vector
const iw=(b,t)=>{if(b.k=='ball')return[t[0]*b.ii,t[1]*b.ii,t[2]*b.ii];const d=dot(t,b.u)*(IU-IA);return[t[0]*IA+b.u[0]*d,t[1]*IA+b.u[1]*d,t[2]*IA+b.u[2]*d]};
const vel=(b,r)=>{const c=cross(b.w,r);return[b.v[0]+c[0],b.v[1]+c[1],b.v[2]+c[2]]},push=(b,r,j,s)=>{b.v[0]+=j[0]*b.im*s;b.v[1]+=j[1]*b.im*s;b.v[2]+=j[2]*b.im*s;const t=iw(b,cross(r,j));b.w[0]+=t[0]*s;b.w[1]+=t[1]*s;b.w[2]+=t[2]*s};
const under=(b,r,n)=>{const c=cross(r,n);return b.im+dot(cross(iw(b,c),r),n)};
// one contact: b is pushed along n, a the other way (a may be null: the world)
function solve(a,b,pt,n,e,mu,first){const rb=[pt[0]-b.p[0],pt[1]-b.p[1],pt[2]-b.p[2]],ra=a&&[pt[0]-a.p[0],pt[1]-a.p[1],pt[2]-a.p[2]],vb=vel(b,rb),va=a?vel(a,ra):[0,0,0],d=[vb[0]-va[0],vb[1]-va[1],vb[2]-va[2]],vn=dot(d,n);if(vn>=0)return 0;
  const j=-(1+(first&&vn<-.25?e:0))*vn/(under(b,rb,n)+(a?under(a,ra,n):0)),J=[n[0]*j,n[1]*j,n[2]*j];const t=[d[0]-vn*n[0],d[1]-vn*n[1],d[2]-vn*n[2]],l=hypot(...t);if(l>1e-5){t[0]/=l;t[1]/=l;t[2]/=l;const f=min(mu*j,l/(under(b,rb,t)+(a?under(a,ra,t):0)));for(let i=0;i<3;i++)J[i]-=t[i]*f}
  push(b,rb,J,1);if(a)push(a,ra,J,-1);return j}
const shift=(b,n,s)=>{b.p[0]+=n[0]*s;b.p[1]+=n[1]*s;b.p[2]+=n[2]*s};
// the surface of pin b nearest to a ball of radius r at c: [depth, normal from c towards the pin, point]
function near(b,c,r){const d=[c[0]-b.p[0],c[1]-b.p[1],c[2]-b.p[2]];let s=max(-CM,min(TOP-CM,dot(d,b.u)));const x=b.p[0]+b.u[0]*s,y=b.p[1]+b.u[1]*s,z=b.p[2]+b.u[2]*s,n=[x-c[0],y-c[1],z-c[2]],l=hypot(...n)||1e-6,R=rad(s+CM),g=r+R-l;if(g<=0)return null;n[0]/=l;n[1]/=l;n[2]/=l;return[g,n,[c[0]+n[0]*(r-g/2),c[1]+n[1]*(r-g/2),c[2]+n[2]*(r-g/2)]]}
const TRY=[.012,.06,.114,.16,.22,.343],RIM=Array.from({length:6},(_,i)=>[cos(i*PI/3)*.0258,sin(i*PI/3)*.0258]);
const rot=(q,v)=>{const[x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
// how high the ground is: the deck, the gutters beside it, the pit behind it
const ground=(x,z)=>z<END?-.3:abs(x)>LANE/2?-.095:0;
export class Alley{
  constructor(){this.on=null;this.rack()}
  rack(only){this.pins=SPOTS.map((_,i)=>pin(i));if(only)for(const p of this.pins)p.out=!only.includes(p.i);this.ball=null;this.t=0;this.quiet=0}
  // x at the foul line, speed m/s, angle to the right in radians, spin = side turns, from -1 to 1 (left handed hook is positive), m = mass in kg
  throw({x=0,v=7,a=0,spin=0,m=5.4,loft=.12}){this.ball={k:'ball',p:[x,R+loft,-.1],v:[sin(a)*v,-.2,-cos(a)*v],w:[-v/R*.35,0,-spin*13],q:[0,0,0,1],im:1/m,ii:1/(.37*m*R*R),gut:0,out:false};this.t=0;this.quiet=0;this.hit=0}
  // the state of play: which pins still stand upright on the deck
  up(){return this.pins.filter(p=>!p.out&&p.u[1]>.94&&p.p[1]>.12&&p.p[1]<.3).map(p=>p.i)}
  get done(){return this.ball&&this.t>1&&(this.ball.out||this.t>14)&&(this.quiet>.5||this.t>this.outAt+2.4)}
  say(n,v,p){this.on?.(n,v,p)}
  step(dt){const N=max(1,Math.ceil(dt*600)),h=dt/N;for(let i=0;i<N;i++)this.sub(h);this.t+=dt;let m=0;for(const p of this.pins)if(!p.sleep&&!p.out)m=max(m,hypot(...p.v)+hypot(...p.w)*.05);this.quiet=m<.06?this.quiet+dt:0}
  sub(h){const B=this.ball,P=this.pins,C=[];
    if(B&&!B.out){const p=B.p,v=B.v,w=B.w;v[1]-=G*h;p[0]+=v[0]*h;p[1]+=v[1]*h;p[2]+=v[2]*h;
      const deck=p[2]>END,x=abs(p[0]);if(!B.gut&&deck&&x>LANE/2+.02){B.gut=1;this.say('gutter',1,p)}
      if(B.gut&&deck){const s=Math.sign(p[0]),c=LANE/2+GUT/2;v[0]+=(s*c-p[0])*60*h-v[0]*9*h;v[2]*=1-.05*h;const f=R-.095;if(p[1]<f){p[1]=f;v[1]=max(0,v[1])*.3}w[0]=v[2]/R;w[2]=0;w[1]*=.99}
      else{const f=ground(p[0],p[2])+(deck||p[2]<END-.12?R:-9);if(p[1]<f&&deck){if(v[1]<-.6)this.say('drop',-v[1],p);p[1]=f;v[1]=v[1]<-.5?-v[1]*.12:0;
          // sliding on the oil first, then the dry boards bite and the spin turns the ball
          const sx=v[0]+w[2]*R,sz=v[2]-w[0]*R,l=hypot(sx,sz),mu=p[2]>-11.5?.035:.21,a=min(mu*G*h,l*.28);if(l>1e-4){const ax=-sx/l*a,az=-sz/l*a;v[0]+=ax;v[2]+=az;w[2]+=ax*R*B.ii/B.im;w[0]-=az*R*B.ii/B.im}}
        else if(p[1]<f){p[1]=f;v[1]=0;v[0]*=1-6*h;v[2]*=1-6*h}}
      if(p[2]<PIT+R){if(!B.out){this.say('pit',hypot(...v),p);B.out=true;this.outAt=this.t}}if(x>SIDE-R&&p[2]<HEAD+.6){p[0]=Math.sign(p[0])*(SIDE-R);v[0]*=-.4}
      if(!B.out&&this.t>3&&abs(v[2])<.12){B.out=true;this.outAt=this.t}
      const a=hypot(...w)*h;if(a>1e-7)spin(B,h)}
    for(const b of P){if(b.out||b.sleep)continue;b.v[1]-=G*h;const k=1-.25*h;for(let i=0;i<3;i++){b.v[i]*=k;b.w[i]*=1-.9*h;b.p[i]+=b.v[i]*h}spin(b,h);b.u=rot(b.q,[0,1,0])}
    if(B&&!B.out&&!B.gut&&B.p[2]<HEAD+.5)for(const b of P)if(!b.out&&abs(b.p[2]-B.p[2])<.5&&abs(b.p[0]-B.p[0])<.5){const n=near(b,B.p,R);if(n){if(b.sleep)b.sleep=false;C.push([B,b,n[2],n[1],.68,.12,n[0]])}}
    for(let i=0;i<10;i++){const a=P[i];if(a.out)continue;for(let j=i+1;j<10;j++){const b=P[j];if(b.out||a.sleep&&b.sleep)continue;const dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],dz=a.p[2]-b.p[2];if(dx*dx+dy*dy+dz*dz>.17)continue;let m=null,A=null,Z=null;
        for(const[c,d]of[[a,b],[b,a]])for(const t of TRY){const s=t-CM,n=near(d,[c.p[0]+c.u[0]*s,c.p[1]+c.u[1]*s,c.p[2]+c.u[2]*s],rad(t));if(n&&(!m||n[0]>m[0])){m=n;A=c;Z=d}}
        if(m){A.sleep=Z.sleep=false;C.push([A,Z,m[2],m[1],.62,.12,m[0]])}}}
    for(const b of P){if(b.out||b.sleep)continue;const p=b.p,x=abs(p[0]);if(p[2]<PIT||p[1]<-1){b.out=true;continue}
      if(x<LANE/2+.2){for(const[a,c]of RIM){const o=rot(b.q,[a,-CM,c]),w=[p[0]+o[0],p[1]+o[1],p[2]+o[2]],g=ground(w[0],w[2])-w[1];if(g>0&&g<.08)C.push([null,b,w,[0,1,0],.25,.32,g])}}
      if(b.u[1]<.96)for(const t of[.03,.114,.343]){const s=t-CM,r=rad(t),k=b.u[1],d=[k*b.u[0],k*b.u[1]-1,k*b.u[2]],l=hypot(...d)||1,w=[p[0]+b.u[0]*s+d[0]/l*r,p[1]+b.u[1]*s+d[1]/l*r,p[2]+b.u[2]*s+d[2]/l*r],g=ground(w[0],w[2])-w[1];if(g>0&&g<.09)C.push([null,b,w,[0,1,0],.42,.24,g])}
      for(const t of[.114,.343]){const s=t-CM,X=p[0]+b.u[0]*s,q=abs(X)+rad(t)-SIDE;if(q>0){const e=-Math.sign(X);C.push([null,b,[-e*SIDE,p[1]+b.u[1]*s,p[2]+b.u[2]*s],[e,0,0],.5,.2,q])}}}
    for(let k=0;k<4;k++)for(const c of C){const j=solve(c[0],c[1],c[2],c[3],c[4],c[5],k==0);if(k==0&&j>.25){if(c[0]===B&&B){if(!this.hit)this.hit=this.t+.001;this.say('hit',j,c[2])}else if(c[0])this.say('knock',j,c[2]);else if(j>.5)this.say('fall',j,c[2])}}
    for(const c of C){const g=c[6]-.0006;if(g<=0)continue;const s=g*.35;if(c[0]){const t=c[0].im+c[1].im;shift(c[0],c[3],-s*c[0].im/t);shift(c[1],c[3],s*c[1].im/t)}else shift(c[1],c[3],s)}
    for(const b of P)if(!b.out&&!b.sleep&&b.u[1]>.9995&&hypot(...b.v)<.03&&hypot(...b.w)<.12&&b.p[1]<CM+.003){b.still=(b.still||0)+h;if(b.still>.25){b.sleep=true;b.still=0;b.v=[0,0,0];b.w=[0,0,0]}}else b.still=0}
}
function spin(b,h){const[x,y,z,w]=b.q,a=b.w[0]*h/2,c=b.w[1]*h/2,d=b.w[2]*h/2;let X=x+a*w+c*z-d*y,Y=y+c*w+d*x-a*z,Z=z+d*w+a*y-c*x,W=w-a*x-c*y-d*z;const l=1/sqrt(X*X+Y*Y+Z*Z+W*W);b.q=[X*l,Y*l,Z*l,W*l]}
// ---------- the score: rolls = pins knocked down, one after the other; N frames, the last one with its extra throws ----------
export function sheet(rolls,N=10){const F=[];let i=0,sum=0;for(let f=0;f<N;f++){const last=f==N-1,a=rolls[i],b=rolls[i+1],c=rolls[i+2],o={r:[],s:null,done:false};F.push(o);if(a===undefined){o.next=1;continue}
    if(!last){if(a==10){o.r=['X'];o.done=true;if(b!==undefined&&c!==undefined)o.s=sum+=10+b+c;i++}else{o.r=[a||'-'];if(b!==undefined){o.done=true;if(a+b==10){o.r.push('/');if(c!==undefined)o.s=sum+=10+c}else{o.r.push(b||'-');o.s=sum+=a+b}}i+=2}if(o.s===null)sum=NaN}
    else{const m=(v,p)=>v==10&&!(p>0&&p<10)?'X':p!==undefined&&p<10&&p+v==10?'/':v||'-';o.r=[m(a)];if(b!==undefined)o.r.push(a==10?m(b):m(b,a));const three=a==10||a+b==10;if(c!==undefined&&three)o.r.push(a==10&&b<10?m(c,b):m(c));if(b!==undefined&&(!three||c!==undefined)){o.done=true;o.s=sum+=a+b+(three?c:0)}}}
  let tot=0;for(const f of F)if(typeof f.s=='number'&&f.s==f.s)tot=f.s;else f.s=null;const at=F.findIndex(f=>!f.done);return{F,total:tot,at,over:at<0}}
// how many pins are left for the next throw, given the rolls so far; 10 = a new rack
export function left(rolls,N=10){const s=sheet(rolls,N);if(s.over)return 0;let i=0;for(let f=0;f<s.at;f++)i+=rolls[i]==10&&f<N-1?1:2;const r=rolls.slice(i);if(!r.length)return 10;if(s.at<N-1)return 10-r[0];let k=10;for(const v of r){k-=v;if(k<=0)k=10}return k}
