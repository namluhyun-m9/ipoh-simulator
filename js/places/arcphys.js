// The physics of the arcade, without pictures: a basketball lane and a claw machine. Metres and seconds. x to the right of the one who plays, y up, z towards him, 0 = front edge of the machine (lane) or its middle (claw).
const {sin,cos,min,max,abs,hypot,sqrt,PI}=Math,clamp=(v,a,b)=>min(b,max(a,v));
export const G=9.81,BR=.095,RING={y:2.02,z:-2.02,R:.185,t:.011},FROM=[.06,1.97,.2],ANG=.92,LO=.80,WIDE=.40;
// speed that carries the ball at the angle ANG from FROM to the middle of the ring, b = how far the board has come forward
const need=b=>{const d=hypot(FROM[0],FROM[2]-RING.z-b),h=RING.y-FROM[1];return sqrt(G*d*d/(2*cos(ANG)**2*(d*Math.tan(ANG)-h)))},V0=need(0);
// the strength 0..1 that is right for the board at b, and half of the green part
export const sweet=b=>(need(b)/V0-LO)/WIDE,GREEN=.05;
const ground=z=>.69-z*.32/2.8+BR;
export class Lane{
  constructor(){this.b=0;this.bz=0;this.balls=[0,1,2,3].map(i=>({x:(i-1.5)*.21,y:0,z:-.16-(i%2)*.17,vx:0,vy:0,vz:0,w:[0,0,0],on:'tray'}));for(const b of this.balls)b.y=ground(b.z);this.hook=()=>{}}
  // the ball nearest to the hands, or null while all are still rolling back
  take(){let q=null;for(const b of this.balls)if(b.on=='tray'&&b.z>-.75&&(!q||b.z>q.z))q=b;if(q){q.on='hand';q.vx=q.vy=q.vz=0}return q}
  // p 0..1 strength; side: small error to the side in metres at the ring
  shoot(b,p,side=0){const v=V0*(LO+WIDE*p),dx=side-FROM[0],dz=RING.z+this.b-FROM[2],d=hypot(dx,dz);b.x=FROM[0];b.y=FROM[1];b.z=FROM[2];b.vx=dx/d*v*cos(ANG);b.vz=dz/d*v*cos(ANG);b.vy=v*sin(ANG);b.w=[-9,0,0];b.on='air';b.t=0;b.in=0;b.rim=0}
  step(dt){const n=max(1,Math.ceil(dt/.004));for(let i=0;i<n;i++)this.sub(dt/n)}
  sub(h){for(const b of this.balls){if(b.on=='hand')continue;const y0=b.y;b.t=(b.t||0)+h;b.vy-=G*h;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
      const rz=RING.z+this.b,bz=-2.315+this.b;
      // board, back wall, side nets, roof net
      if(b.y>1.80&&b.y<2.58&&abs(b.x)<.5&&b.z-BR<bz&&b.z>bz-.06&&b.vz<0){b.z=bz+BR;if(b.vz<-.6)this.hook('board',-b.vz,b);b.vz*=-.62;b.vx*=.9;b.vy*=.95}
      if(b.z<-2.62){b.z=-2.62;b.vz=abs(b.vz)*.3}if(abs(b.x)>.46){b.x=.46*Math.sign(b.x);b.vx*=-.35}if(b.y>2.85&&b.z<0){b.y=2.85;b.vy=-abs(b.vy)*.2}
      // the ring: the nearest point of the circle
      const dx=b.x,dz=b.z-rz,r=hypot(dx,dz);if(r>1e-4&&abs(b.y-RING.y)<BR+.02){const cx=dx/r*RING.R,cz=dz/r*RING.R,ex=dx-cx,ey=b.y-RING.y,ez=dz-cz,e=hypot(ex,ey,ez),m=BR+RING.t;if(e<m&&e>1e-5){const nx=ex/e,ny=ey/e,nz=ez/e,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.x+=nx*(m-e);b.y+=ny*(m-e);b.z+=nz*(m-e);if(vn<0){if(vn<-.5){this.hook('rim',-vn,b);b.rim=1}b.vx-=1.5*vn*nx;b.vy-=1.5*vn*ny;b.vz-=1.5*vn*nz}}}
      if(y0>=RING.y&&b.y<RING.y&&b.vy<0&&hypot(b.x,b.z-rz)<RING.R-.03&&!b.in){b.in=1;this.hook('in',b.rim?1:0,b)}
      if(b.in==1&&b.y<RING.y-.02&&b.y>1.68){const k=Math.exp(-9*h);b.vx*=k;b.vz*=k;b.vy=max(b.vy,-2.2)}else if(b.in==1&&b.y<1.68)b.in=2;
      // the sloping floor and the lip
      const g=ground(b.z);if(b.y<g&&b.z<.05){b.y=g;if(b.vy<-.5){this.hook('floor',-b.vy,b);b.vy*=-.48}else b.vy=0;b.vx*=1-.9*h;b.vz*=1-.35*h;b.vz+=G*.112*.7*h;if(b.on=='air'&&b.t>.4)b.on='tray'}
      if(b.z>-.13&&(b.y<1.2&&b.t>.35||b.on=='tray')){b.z=-.13;if(b.vz>0){b.vz*=-.25;if(abs(b.vz)<.08)b.vz=0}}
      b.w=[b.vz/BR,b.w[1]*.99,-b.vx/BR].map((v,i)=>b.on=='air'&&!b.rim&&!b.in?b.w[i]:v)}
    const L=this.balls;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=L[i],c=L[j];if(a.on=='hand'||c.on=='hand')continue;const x=c.x-a.x,y=c.y-a.y,z=c.z-a.z,d=hypot(x,y,z);if(d>=2*BR||d<1e-5)continue;const q=(2*BR-d)/2/d;a.x-=x*q;a.y-=y*q;a.z-=z*q;c.x+=x*q;c.y+=y*q;c.z+=z*q;const v=((c.vx-a.vx)*x+(c.vy-a.vy)*y+(c.vz-a.vz)*z)/d;if(v<0){const u=v*.75/d;a.vx+=x*u;a.vy+=y*u;a.vz+=z*u;c.vx-=x*u;c.vy-=y*u;c.vz-=z*u}}}
}
// ---------- the claw ----------
export const TR=.088,TH=.114,FL=.80,HIGH=1.52,WALL=.455,CH=[-.13,.13],CT=1.0,HOME=[-.3,.3],FIRM=.04,LOOSE=.068; // toy radius, its height above the floor, floor, height of the claw at rest, walls, corner of the chute (x below, z above), top of its walls
export class Claw{
  constructor(n=18,rnd=Math.random){this.t=[];this.hook=()=>{};for(let i=0;i<n;i++){let x,z,g=0;do{x=(rnd()*2-1)*.36;z=(rnd()*2-1)*.36}while(x<.0&&z>.0&&g++<99);this.t.push({x,y:FL+TH+.05+i*.05,z,vx:0,vy:0,vz:0,a:rnd()*6.28,p:(rnd()-.5)*.5,q:(rnd()-.5)*.5,k:rnd()<.62?0:1,on:1})}this.x=HOME[0];this.z=HOME[1];this.y=HIGH;this.open=1;this.st='rest';this.got=null;this.tm=0;for(let i=0;i<260;i++)this.toys(.016);for(const t of this.t)if(t.y<FL-.05)t.on=0}
  // nearest toy under the claw: [toy, distance to the side]
  under(){let q=null,m=9;for(const t of this.t){if(!t.on||t===this.got)continue;const d=hypot(t.x-this.x,t.z-this.z)-max(0,t.y-FL-TH)*.35;if(d<m){m=d;q=t}}return[q,q?hypot(q.x-this.x,q.z-this.z):9]}
  drop(){if(this.st=='move'){this.st='down';this.tm=0;const[t,d]=this.under();this.to=t&&d<.15?max(FL+.2,t.y+.15):FL+.215;this.hook('down')}}
  // ax, az: -1..1 from the stick
  step(dt,ax=0,az=0){const s=this.st;this.tm+=dt;this.mv=0;
    if(s=='move'){const l=hypot(ax,az);if(l>1){ax/=l;az/=l}const v=.31;this.vx=(this.vx||0)+((ax*v)-(this.vx||0))*min(1,dt*9);this.vz=(this.vz||0)+((az*v)-(this.vz||0))*min(1,dt*9);this.x=clamp(this.x+this.vx*dt,-.36,.36);this.z=clamp(this.z+this.vz*dt,-.36,.36);this.mv=hypot(this.vx,this.vz)/v}
    else if(s=='down'){this.y=max(this.to,this.y-.42*dt);if(this.y<=this.to){this.st='close';this.tm=0;this.hook('close')}}
    else if(s=='close'){this.open=max(0,1-this.tm/.55);if(this.tm>.75){const[t,d]=this.under();this.d=d;if(t&&d<.105){this.got=t;t.hx=t.x-this.x;t.hz=t.z-this.z;t.hy=t.y-this.y;this.slip=d<FIRM?9:d<LOOSE?1:0}else this.got=null;this.st='up';this.tm=0;this.hook('up')}}
    else if(s=='up'){this.y=min(HIGH,this.y+.36*dt);if(this.got&&this.slip==0&&this.y>this.to+.09)this.lose();if(this.y>=HIGH){if(this.got&&this.slip==1){this.lose();this.hook('jerk')}this.st='back';this.tm=0}}
    else if(s=='back'){const dx=HOME[0]-this.x,dz=HOME[1]-this.z,d=hypot(dx,dz),m=.4*dt;this.mv=1;if(d<=m){this.x=HOME[0];this.z=HOME[1];this.st='let';this.tm=0;if(this.got){const g=this.got;this.got=null;g.vx=g.vz=0;g.fall=1}}else{this.x+=dx/d*m;this.z+=dz/d*m}}
    else if(s=='let'){this.open=min(1,this.tm/.4);if(this.tm>1.5){this.st='rest';this.hook('end')}}
    if(this.got){const g=this.got;g.x=this.x+g.hx*.9;g.z=this.z+g.hz*.9;g.y=this.y+g.hy+(s=='back'?.004*sin(this.tm*9):0);g.vx=g.vy=g.vz=0}
    for(let r=dt;r>1e-5;r-=.012)this.toys(min(r,.012))}
  lose(){const g=this.got;this.got=null;this.hook('lost');if(g){g.vx=(g.hx||0)*3;g.vz=(g.hz||0)*3}}
  toys(h){const L=this.t;for(const t of L){if(!t.on||t===this.got)continue;t.vy-=G*h;const k=Math.exp(-(t.y<FL+TH+.004?14:2.5)*h);t.vx*=k;t.vz*=k;t.x+=t.vx*h;t.y+=t.vy*h;t.z+=t.vz*h}
    for(let n=0;n<4;n++){for(let i=0;i<L.length;i++){const a=L[i];if(!a.on)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(!b.on)continue;let x=b.x-a.x,y=(b.y-a.y)*.86,z=b.z-a.z,d=hypot(x,y,z);if(d>=2*TR)continue;if(d<1e-4){x=.001;d=.001}const q=(2*TR-d)/d*.5,fa=a===this.got?0:b===this.got?2:1,fb=2-fa;a.x-=x*q*fa;a.y-=y*q*fa;a.z-=z*q*fa;b.x+=x*q*fb;b.y+=y*q*fb;b.z+=z*q*fb;const v=((b.vx-a.vx)*x+(b.vy-a.vy)*y+(b.vz-a.vz)*z)/d;if(v<0){const u=v*.5/d;a.vx+=x*u*fa;a.vy+=y*u*fa;a.vz+=z*u*fa;b.vx-=x*u*fb;b.vy-=y*u*fb;b.vz-=z*u*fb}}}
      for(const t of L){if(!t.on||t===this.got)continue;t.x=clamp(t.x,-WALL+TR,WALL-TR);t.z=clamp(t.z,-WALL+TR,WALL-TR);const inside=t.x<CH[0]&&t.z>CH[1];
        if(t.fall||inside&&t.y>CT||inside&&t.dn){if(t.y<CT+.02){t.dn=1;t.x=clamp(t.x,-WALL+TR,CH[0]-TR*.8);t.z=clamp(t.z,CH[1]+TR*.8,WALL-TR)}if(t.y<FL-.35){t.on=0;t.fall=0;this.hook('won',t)}}
        else{if(t.y<CT+TR*.5){const px=t.x-(CH[0]+TR),pz=CH[1]-TR-t.z;if(px<0&&pz<0){if(px>pz)t.x-=px;else t.z+=pz}}if(t.y<FL+TH){t.y=FL+TH;if(t.vy<0)t.vy*=-.15}}}}}
}
