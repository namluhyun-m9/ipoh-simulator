// One cup of white coffee at the family counter: spoon, pour, stir. One button does it all (mouse, finger, Space). No fail, no score.
import * as T from 'three';
import {makeInterior,kit} from './interior.js';import {makePerson} from './people.js';import {CAST} from './content.js';
const $=i=>document.getElementById(i),{min,max,sin,cos,PI,abs}=Math,mix=(a,b,k)=>a+(b-a)*k,A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),Q=new T.Quaternion(),R=new T.Quaternion(),COFFEE=new T.Color(0x2a1207),WHITE=new T.Color(0xa86f3e);
// turns bone b so that its child d points at a place in the room
const turn=(b,d,to)=>{b.getWorldPosition(A);d.getWorldPosition(B);Q.setFromUnitVectors(B.sub(A).normalize(),D.copy(to).sub(A).normalize());b.parent.getWorldQuaternion(R);b.quaternion.premultiply(R.clone().invert().multiply(Q).multiply(R))};
// upper arm and forearm bend so that the hand holds something at g
export function reach(P,s,g){const[u,f,h]=['UpperArm','Forearm','Hand'].map(n=>P.N[ $t`Bip01_${s}_${n}`]);if(!u||!f||!h)return;const a=u.getWorldPosition(new T.Vector3()),e=f.getWorldPosition(new T.Vector3()),w=h.getWorldPosition(new T.Vector3()),p=a.distanceTo(e),q=e.distanceTo(w),v=g.clone().sub(a),d=min(v.length()-.08,(p+q)*.985);v.normalize();
  const k=(p*p-q*q+d*d)/(2*d),o=new T.Vector3(s=='R'?-.5:.5,-1,-.25).addScaledVector(v,-new T.Vector3(s=='R'?-.5:.5,-1,-.25).dot(v)).normalize();e.copy(a).addScaledVector(v,k).addScaledVector(o,Math.sqrt(max(0,p*p-k*k)));w.copy(a).addScaledVector(v,d);turn(u,f,e);turn(f,h,w)}

// n = the scene of STORY with n.brew = {sit, in, ask, end, out}; c = helpers of main.js. Returns how it went: well, fixed or skip
export async function brew(n,c){const{S,P,say,fade}=c,W=n.brew,her=CAST.gran.n(S),o0=P.root.position.clone(),r0=P.root.rotation.y,up=P.root.parent;let room,G,cx,cz,V,how='skip',step=0,on=false,skip=false,idle=0,spoons=0,level=0,stir=0,lift=0,turnS=0,move=0,clink=0,served=0,hand=null;
  const at=(x,y,z)=>new T.Vector3(cx+x,y,cz+z),tell=async L=>{for(const[w,t]of L){if(w!='*')G.pose=W.sit?'sit':'talk';await say(w=='*'?'':CAST[w].n(S),t,w=='*',null);if(!W.sit&&G.pose=='talk')G.pose='listen'}};
  // views: where the camera stands, what it looks at (metres from the middle of the counter), how wide
  const VIEW=W.sit?{all:[2.1,1.6,1.8,.1,1.02,0,42],her:[-.45,1.34,1.5,.62,1.04,.8,40]}:{all:[.1,1.6,1.75,.1,1.28,-.5,44],her:[.28,1.5,.62,.47,1.38,-.6,36]};Object.assign(VIEW,{1:[-.2,1.86,.86,-.28,1.06,.04,40],2:[-.1,1.78,1.3,-.26,1.24,.03,46],3:[-.14,1.68,.74,-.18,1.03,.04,40]});
  const view=(k,cut)=>{const v=VIEW[k];V={p:at(...v.slice(0,3)),l:at(...v.slice(3,6)),f:v[6],n:V&&!cut?V.n:null}};
  let set,I={};const say1=t=>{$('who').textContent=her;$('line').className='';$('line').textContent=t},put=(m,x,y,z)=>{m.position.set(x,y,z);set.add(m);return m};
  const build=()=>{set=new T.Group();set.position.set(cx,.98,cz);room.scene.add(set);const g=(f,...p)=>put(new T.Group().add(...kit(f)),...p),m=(q,col,...p)=>put(new T.Mesh(q,new T.MeshStandardMaterial({color:col,roughness:.18})),...p),X=-.16,Z=.05;
    I.sock=g(k=>k.kopiPot(0,0,0,PI*.75,true),-.24,0,Z);I.pot=g(k=>k.kopiPot(0,0,0,0,false),-.62,0,.2);I.pot.rotation.order='YXZ';
    I.cup=g(k=>{const C=k.CREAM;k.la('gloss',C,0,0,0,[[0,.002],[.045,.002],[.074,.014],[.076,.017],[.045,.007],[0,.006]],30);k.la('gloss',C,0,.007,0,[[0,0],[.024,0],[.025,.006],[.037,.034],[.0405,.062],[.039,.065],[.0355,.062],[.03,.03],[.02,.021],[0,.02]],32);k.la('gloss',0x2f6b58,0,.007,0,[[.0403,.05],[.0412,.055],[.041,.058]],32);k.tu('gloss',C,[[.036,.055,0],[.062,.056,0],[.064,.034,0],[.036,.026,0]],.005,6)},X,0,Z);I.cup.scale.setScalar(1.25);
    I.tin=g(k=>{k.la('steel',0xb9b2a2,0,0,0,[[0,0],[.042,0],[.043,.002],[.043,.08],[.041,.081],[.04,.079],[.04,.05],[0,.05]],24);k.la('matte',0x2c170b,0,.066,0,[[.04,0],[.02,.006],[0,.009]],18)},-.46,0,.19);
    I.spoon=g(k=>{k.tu('shine',0xd8dadb,[[0,.004,0],[0,.02,-.012],[0,.09,-.022],[0,.15,-.03]],.0028,6);k.ball('shine',0xd8dadb,0,0,0,.015,.006,.019)},-.46,.07,.19);
    const disc=r=>new T.CylinderGeometry(r,r*.93,.003,30);I.dust=m(new T.CylinderGeometry(.052,.03,.05,24),0x2c170b,-.24,.12,Z);I.dust.material.roughness=1;I.load=m(new T.SphereGeometry(.014,12,8),0x2c170b,0,0,0);I.load.material.roughness=1;I.milk=m(disc(.0335),0xf3e4c4,X,.041,Z);I.brew=m(disc(.043),0x2a1207,X,.05,Z);I.jet=m(new T.CylinderGeometry(.0045,.003,1,10),0x3a1b0b,X,0,Z);I.spill=m(disc(.075),0x3a1b0b,X,.0165,Z);
    I.curl=[0,1,2].map(i=>{const q=m(new T.TorusGeometry(.012+i*.009,.0016,5,20,2.6),0xf0dcb4,X,0,Z);q.rotation.x=-PI/2;q.rotation.z=i*2;return q});if(W.sit)g(k=>k.bentwood(),.75,-.98,.8).rotation.y=-1.5};
  // everything that moves, once a frame, after the bodies have moved
  function tick(k,t,dt){const X=-.16,Z=.05,go=on&&!skip;hand=null;idle=go?0:idle+dt;
    if(step==1){move=max(0,move-dt*2.4);const q=1-move,a=spoons&&move>0?q<.5?q*2:2-q*2:0,s=sin(a*PI/2);I.spoon.position.set(mix(-.46,-.24,s),.085+s*.2+sin(a*PI)*.03,mix(.19,Z,s));I.load.visible=move>0&&q<.5;I.load.position.copy(I.spoon.position).y+=.006;hand=I.spoon.position.clone().add(A.set(0,.12,-.025))}
    const full=mix(0,1,min(1,spoons/4.4));I.dust.visible=spoons>0;I.dust.position.y+=(.115+full*.075-I.dust.position.y)*min(1,dt*7);I.dust.scale.setScalar(.72+full*.3);
    if(step==2){lift+=((go?1:0)-lift)*min(1,dt*5);const run=go&&lift>.75;if(run){level+=dt/3.4;if((clink-=dt)<0){clink=1.7;I.snd=c.Snd.hit('pour',.5)}}else if(I.snd){I.snd.end();I.snd=null;clink=0}const h=.17+.2*min(1,level*1.5),th=lift*.9,tx=.215*sin(th)+.175*cos(th),ty=.215*cos(th)-.175*sin(th);I.pot.rotation.set(th,PI/2,0);I.pot.position.set(X-tx-(1-lift)*.05,h+(1-lift)*-.04-ty+.02,Z);const y=.036+min(level,1)*.045,top=h+.018;I.jet.visible=run;I.jet.scale.y=max(.01,top-y);I.jet.position.y=(top+y)/2;hand=new T.Vector3(0,.145,-.135).applyEuler(I.pot.rotation).add(I.pot.position)}else I.jet.visible=false;
    if(step==3){if(go){stir+=dt/4.6;turnS+=dt*7;if((clink-=dt)<0){clink=.8;c.Snd.hit('spoon',.3)}}const y=.05+min(level,1)*.045;I.spoon.position.set(X+cos(turnS)*.018,y,Z+sin(turnS)*.018);hand=I.spoon.position.clone().add(A.set(0,.13,-.027))}
    const l=min(level,1),y=.043+l*.045,mk=min(1,stir);I.brew.visible=l>.02;I.brew.position.y=y;I.brew.scale.set(.86+l*.14,1,.86+l*.14);I.brew.material.color.copy(COFFEE).lerp(WHITE,mk);I.spill.visible=level>1.02;I.curl.forEach((q,i)=>{q.visible=step==3&&stir>.04&&stir<.97;q.position.y=y+.0012;q.rotation.z=turnS*(.9-i*.12)+i*2;q.material.color.set(0xf3e4c4).lerp(I.brew.material.color,mk)});
    if(served){served+=dt;const q=sin(min(1,max(0,served-.6)/2.4)*PI),h=q*.1,x=.44+q*.08;I.cup.position.set(x,h,.72);I.brew.position.set(x,h+y,.72);reach(G,'R',at(x+.03,1.03+h,.68))}
    if(hand)reach(P,'R',hand.add(set.position));if(step)reach(P,'L',at(.0,1.03,-.14));
    for(const p of room.people)if(p!==G&&abs(p.root.position.x-cx)<1.9&&p.root.position.z<cz)p.root.visible=false; // the uncle at the counter has the morning off
    const N=V.n??={p:V.p.clone(),l:V.l.clone(),f:V.f},e=1-Math.exp(-dt*3);N.p.lerp(V.p,e);N.l.lerp(V.l,e);N.f+=(V.f-N.f)*e;c.cam.position.copy(N.p);A.copy(N.l);if(innerWidth<innerHeight&&step)A.y-=.1;c.cam.lookAt(A);c.lens(c.fovFor(N.f));shot.focus=N.p.distanceTo(N.l)}
  const shot={t:0,dur:1,focus:1,fn:tick};
  // the one button
  const press=()=>{if(!step||skip)return;on=true;if(step==1&&move<.35&&spoons<5){spoons++;move=1;c.Snd.hit('spoon',.35)}},off=()=>{on=false},K=e=>{if(!step||!/^(Space|Enter)$/.test(e.code)||document.activeElement?.id=='bskip')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press()},U=e=>{if(/^(Space|Enter)$/.test(e.code))off()};let last=null,dirn=null;
  const down=e=>{if(e.target.closest('#bskip'))return;last=[e.clientX,e.clientY];press()},drag=e=>{if(!on||step!=3||!last)return;const x=e.clientX-last[0],y=e.clientY-last[1];if(x*x+y*y<16)return;const a=Math.atan2(y,x);if(dirn!=null){const q=min(1,abs(Math.atan2(sin(a-dirn),cos(a-dirn))));stir+=q/40;turnS+=q*.8}dirn=a;last=[e.clientX,e.clientY]},no=e=>e.preventDefault(),talk=$('talk');
  const LIST=[[window,'keydown',K,true],[window,'keyup',U,true],[window,'blur',off],[talk,'pointerdown',down],[window,'pointermove',drag],[window,'pointerup',off],[window,'pointercancel',off],[talk,'contextmenu',no]];
  const play=async(i,label,done)=>{on=false;idle=0;step=i;view(i);say1(W.ask[i-1]);$('next').hidden=true;const b=document.createElement('button'),s=document.createElement('button');b.innerHTML='<kbd>Space</kbd><span></span>';b.lastChild.textContent=label;b.onclick=e=>{if(e.detail)return;if(i==1){press();off()}else on?off():press()};s.id='bskip';s.innerHTML='<span>Skip. Let her make it.</span>';if(W.sit)s.firstChild.textContent='Skip to the full cup.';s.onclick=()=>{skip=true};$('choices').replaceChildren(b,s);while(!skip&&!done())await new Promise(r=>setTimeout(r,60));on=false};
  try{
    await fade(async()=>{room=makeInterior('cafe','Kedai Kopi Tiga Daun',.17,1);c.room(room);cx=-room.W/2+2.35;cz=-room.D/2+2.25;G=await makePerson(CAST.gran.l(S));room.people.push(G);room.scene.add(G.root);build();
      if(W.sit){G.pose='sit';G.root.position.set(cx+.75,0,cz+.8);G.root.rotation.y=-1.5}else{G.pose='listen';G.root.position.set(cx+.45,0,cz-.62);G.root.rotation.y=-.75}
      room.scene.add(P.root);P.pose='idle';P.root.position.set(cx-.28,0,cz-.52);P.root.rotation.y=0;await Promise.race([room.ready,new Promise(r=>setTimeout(r,2500))]);await room.prepare?.(c.R,c.post);view('all',true);c.shot(shot);talk.style.touchAction='none'});
    for(const l of LIST)l[0].addEventListener(...l.slice(1));
    const t=W.in(S);await tell(t.slice(0,1));view('her',true);await tell(t.slice(1));
    await play(1,'Add a spoon of coffee',()=>spoons>4&&move<=0||spoons&&idle>1.4);
    if(!skip){I.sock.position.set(-.84,0,.3);I.dust.position.x=-.84;I.dust.position.z=.3;I.tin.visible=I.spoon.visible=false;await play(2,'Hold to pour',()=>level>1.06||level>.3&&idle>1)}
    if(!skip){I.pot.rotation.set(0,PI/2,0);I.pot.position.set(-.58,0,.22);I.spoon.visible=true;await play(3,'Hold to stir, or draw circles',()=>stir>1.3||stir>.3&&idle>1)}
    how=skip?'skip':spoons==3&&level>.72&&level<=1.02&&stir>.8?'well':'fixed';step=0;$('choices').replaceChildren();I.spoon.visible=false;
    // she puts it right without a word; on day thirty she leaves it as it is
    if(how=='skip'||how=='fixed'&&!W.sit){view('her');if(!W.sit)G.pose='work';level=min(level,1);if(how=='skip')spoons=3;for(let i=0;i<24;i++){level+=(.9-level)*.15;stir+=(1-stir)*.15;await new Promise(r=>setTimeout(r,60))}}
    view('her',true);I.milk.visible=false;level=min(level,1);if(W.sit)served=.01;else{I.cup.visible=false;level=0;G.pose='drink'}
    const e=W.end(S,how);await say('',e[0][1],true,null);await tell(e.slice(1))
  }catch(e){console.warn('brew',e)}
  finally{for(const l of LIST)l[0].removeEventListener(...l.slice(1));talk.style.touchAction='';$('choices').replaceChildren();if(room)await fade(async()=>{c.shot(null);c.room(null);up.add(P.root);P.root.position.copy(o0);P.root.rotation.y=r0;P.pose='listen';room.dispose()})}
  for(const[w,t]of W.out(S,how))await say(w=='*'?'':CAST[w].n(S),t,w=='*',null);return how}
