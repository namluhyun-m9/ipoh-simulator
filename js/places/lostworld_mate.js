// A friend who came along to the water park: walks beside you, takes the other slide, the next chair, the same hot pool. Loaded only when somebody is with you.
import * as T from 'three';
const PI=Math.PI,{sin,cos,min,max,hypot,atan2,random}=Math,wrap=a=>atan2(sin(a),cos(a)),one=l=>l[random()*l.length|0];
const SAY={in:['You carry the bag, I carry the enthusiasm.','I brought a towel. One. We will discuss it.','If I scream, that is a private matter.'],
 slide:['Again. No, wait. Again.','I had my eyes open for almost half of it.','Did you see me? Say yes.','My shirt arrived before I did.'],
 tube:['I am not lost, I am floating.','Don’t splash. Okay, one splash.','We could just stay. They would find us in March.'],
 spring:['Five more minutes. I say this now so that nobody is surprised.','My shoulders used to be up here. Look where they are.','It smells of eggs. Nice eggs.'],
 dry:['I had lunch. It wants to talk to me.','Never again. When does it go next?','I held on to your sleeve. That was the wind.']};
export async function come(v,f,{api,flowAt,lie,chair,put}){
  const g=v.g,n=f.m?.name||f.rec.n,me=()=>api.P,o0=me().o,p=await put(f.p.who||f.rec.look,o0.x+1.1,o0.z+.7,PI,'idle',{t:'chat',label:$c(["Talk to ",0],n)}),a=v.room.acts.find(a=>a.person==p),R=p.root,o=p.o={x:R.position.x,z:R.position.z};
  p.lw=1;p.rec=f.rec;f.body=p;f.in=v.room;if(a)a.r=1.4;const at=new T.Vector3,t=new T.Vector3,U=new T.Vector3,m=new T.Matrix4,ring=new T.Mesh(new T.TorusGeometry(.42,.155,8,20).rotateX(PI/2),new T.MeshStandardMaterial({color:0xe85a8a,roughness:.3}));ring.visible=false;v.S.add(ring);v.own.push(()=>{ring.geometry.dispose();ring.material.dispose()});
  let h=g.ground(o.x,o.z),was='',run=null,lost=0,last='',near=0;const say=k=>{const l=one(SAY[k].filter(l=>l!=last));last=l;api.toast( $t`${n}: “${l}”`,3.8)};
  const face=(y,dt,k=7)=>{R.rotation.set(0,R.rotation.y+wrap(y-R.rotation.y)*min(1,dt*k),0)};
  // to a place, at most sp metres a second; gives the way that is left
  const to=(x,z,sp,dt)=>{const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz),k=min(d,sp*dt);if(d>1e-3){o.x+=dx/d*k;o.z+=dz/d*k}return d-k};
  const stand=dt=>{const l=g.poolAt(o.x,o.z),f=g.ground(o.x,o.z),y=l&&f<.27?max(f,l.level-1.32):f;h=Math.abs(y-h)>3?y:h+max(-dt*4.5,min(dt*5.5,y-h));R.position.set(o.x,h,o.z)};
  // the way down, a little after you
  function*down(path,wait){let i=0,k=0,s=5;while(wait>0)wait-=yield;p.pose='sleep';p.seat=.02;p.now=1;while(i<path.length-2){const dt=yield;s=max(2,min(10,s+(path[i][1]-path[i+1][1]-.05)*12*dt));k+=s*dt;for(;;){const A=path[i],B=path[i+1],l=hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);if(k<l||i>=path.length-2){t.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();at.fromArray(A).addScaledVector(t,min(k,l));break}k-=l;i++}
      U.set(0,1,0).addScaledVector(t,-t.y).normalize();at.addScaledVector(U,-.5);lie(p,at,t,U);o.x=at.x;o.z=at.z}
    v.spray.burst(o.x,-.1,o.z,1.2);api.Snd.fx?.('splash',{at:[o.x,o.z]});h=-.9;p.pose='idle';p.seat=undefined;R.rotation.set(0,PI/4,0);say('slide');api.apply({social:4})}
  say('in');
  return{p,tick(dt){const P=me(),q=P.o,k=v.me?v.rk:'';p.spd=0;if(a){a.x=o.x;a.z=o.z}
    if(run){if(run.next(dt).done)run=null;return}
    if(k!=was){ // a ride begins or ends
      if(k=='twin'||k=='pipe'){if(hypot(o.x-q.x,o.z-q.z)<9){run=down(k=='pipe'?g.TUBE:g.TWINS[q.x>g.HX?0:1],k=='pipe'?3:1.5);run.next()}}
      else if(!k&&/tube|spring|swing|ship/.test(was)&&near){p.pose='idle';p.now=1;R.rotation.set(0,R.rotation.y,0);api.apply({social:4});if(/swing|ship/.test(was)){o.x=q.x+1;o.z=q.z+.6;say('dry')}}
      was=k;near=0;ring.visible=false;if(run)return}
    if(k=='tube'){const i=g.riverAt(q.x,q.z)[1]-6,[x,z,r]=flowAt(g,i),d=to(x,z,3.2,dt);if(d<1.6||near){if(!near){near=1;say('tube')}p.pose='sit';ring.visible=true;const b=sin(v.t*1.4)*.03;R.position.set(o.x,-.52+b,o.z);R.rotation.set(-.12,r+sin(v.t*.3)*.6,0);ring.position.set(o.x,-.1+b,o.z)}else{stand(dt);face(atan2(x-o.x,z-o.z),dt);p.spd=2.6}return}
    if(k=='spring'){const[x,z,r]=g.SPR[v.rn||0],e=[2.4,.4,-.9][v.rn||0]+PI+1.15,X=x+sin(e)*(r-1.35),Z=z+cos(e)*(r-1.35),d=to(X,Z,1.6,dt);if(d<.08){if(!near){near=1;say('spring')}p.pose='sit';R.position.set(X,-.86,Z);face(e+PI,dt,5)}else{stand(dt);face(atan2(X-o.x,Z-o.z),dt);p.spd=1.3}return}
    if((k=='swing'||k=='ship')&&(near||hypot(o.x-q.x,o.z-q.z)<16)){near=1;p.pose='sit';if(k=='swing'){chair(v,2,m);at.set(0,-4.83,-.02)}else{v.ship.updateMatrixWorld(true);m.copy(v.ship.matrixWorld).multiply(new T.Matrix4().makeTranslation(3.05,-5.52,.72)).multiply(new T.Matrix4().makeRotationY(-PI/2));at.set(0,0,0)}R.quaternion.setFromRotationMatrix(m);R.position.copy(at.applyMatrix4(m));return}
    const T0=api.more.MORE.talk?.now;if(T0?.p==p){stand(dt);face(atan2(q.x-o.x,q.z-o.z),dt);return}
    p.pose='idle';const y=P.root.rotation.y,x=q.x+cos(y)*.95-sin(y)*.3,z=q.z-sin(y)*.95-cos(y)*.3,d=hypot(x-o.x,z-o.z),sp=v.me||d<.4?0:min(d>5?4.6:2.7,.4+d*1.5),bx=o.x,bz=o.z;if(sp){to(x,z,sp,dt);v.free(o,.3)}const w=hypot(o.x-bx,o.z-bz)/max(dt,.001);
    // stuck behind something: he found another way, out of sight
    lost=d>9&&w<.4?lost+dt:0;if(lost>4||d>34){lost=0;const c=api.cam.position,l=hypot(c.x-q.x,c.z-q.z)||1,X=c.x+(c.x-q.x)/l*2,Z=c.z+(c.z-q.z)/l*2;if(!g.poolAt(X,Z)&&Math.abs(X)<56&&Math.abs(Z)<58&&Math.abs(g.ground(X,Z)-g.ground(q.x,q.z))<1.2){o.x=X;o.z=Z;h=g.ground(X,Z)}}
    stand(dt);p.spd=w>.2?w:0;face(w>.25?atan2(x-o.x,z-o.z):atan2(q.x-o.x,q.z-o.z),dt)}}}
