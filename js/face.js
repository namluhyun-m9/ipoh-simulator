// The face of a person who is near: lips that say the words on the screen, a smile that reaches the eyes, lids, brows, and a look that meets yours. Called by js/body.js for each person and frame.
// Others may set on a person P:  speak 1 while talking | tells the words of the line (the mouth says them once, then rests; without words it murmurs) | tellsT seconds the line has | mien '' smile laugh shy proud cold sad | sm 0..1 a smile from outside (js/acts/body.js)
// Bones of the face lie in the head: x up, y ahead, z to the person's left, centimetres. Those of the lower lip hang on the jaw: there x is ahead and -y is up.
const {sin,cos,min,max,abs,exp,hypot,random,PI}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
// ---------- sounds as shapes: jaw (rad), corners out, upper lip up, lower lip down, lips ahead (cm)
const SH={A:[.145,.02,.12,.16,0],E:[.10,.20,.13,.14,-.04],I:[.05,.30,.12,.16,-.06],O:[.125,-.34,.08,.10,.24],U:[.055,-.48,.04,.05,.36],M:[-.005,-.02,-.10,-.13,.02],F:[.03,.06,.10,-.16,-.05],S:[.022,.14,.11,.13,0],C:[.04,-.20,.13,.12,.20],T:[.055,.05,.06,.07,0],R:[0,0,0,0,0]};
const KEY={a:'A',e:'E',i:'I',y:'I',o:'O',u:'U',w:'U',m:'M',b:'M',p:'M',f:'F',v:'F',s:'S',z:'S',c:'S',x:'S',j:'C'},VOW='AEIOU',SMALL=/^(the|a|an|to|of|and|is|it|in|on|at|for|you|i|he|she|we|my|your|la|lah|ah|yang|di|ke)$/;
// words -> a list of [second, shape, strength]. About fifteen letters a second, as people here talk
export function track(text,fit=0){const L=[];let t=.05;const put=(s,k,d)=>{L.push([t,SH[s],k]);t+=d};
  for(const w of text.toLowerCase().replace(/[‘’']/g,'').match(/[a-z]+|\d|[,;:]|[.!?…—–]+|[^\s\x00-\x7f“”"]/g)||[]){
    if(/[,;:]/.test(w)){put('R',1,.2);continue}if(/[.!?…—–]/.test(w)){put('R',1,.34);continue}if(!/[a-z]/.test(w)){put('T',.8,.05);put('AEOI'[w.charCodeAt(0)%4],1,.13);continue}
    const n=w.length,weak=SMALL.test(w),end=n>3&&/[^aeiou]e$/.test(w)?n-1:n;let first=1;
    for(let i=0;i<end;i++){let s=KEY[w[i]]||'T',two=w[i]+(w[i+1]||'');if(/sh|ch/.test(two)){s='C';i++}else if(two=='oo'||two=='ou'){s='U';i++}else if(two=='ee'||two=='ea'){s='I';i++}else if(two=='ph'){s='F';i++}else if(w[i]=='y'&&!i)s='I';
      if(VOW.includes(s)){put(s,weak?.55:first?1.08:.75,weak?.07:first?.125:.09);first=0}else put(s,weak?.7:1,s=='M'?.075:.05);if(w[i+1]==w[i])i++}
    put('T',.35,.03)}
  put('R',1,.1);const k=fit&&t>fit?max(.62,fit/t):1;if(k<1)for(const e of L)e[0]*=k;L.end=t*k;return L}
const BAB=['A','T','E','M','O','S','I','T','A','U','T','E'];
// ---------- what a line feels like. Few and clear words only: a wrong smile at a sad line is worse than none
const HA=/\b(ha){2,}h?\b|\bhehe|\bhihi/i,SAD=/\b(sorry|died|dead|passed away|funeral|grave|hospital|cancer|crying|cried|tears|lonely|miss (you|her|him|them|home)|goodbye|afraid)\b/i;
const MIEN={smile:[.8,0,0,0],happy:[.8,.12,0,0],laugh:[1,.15,0,.09],shy:[.45,0,.05,0],proud:[.5,.12,0,0],near:[.5,0,.08,0],nod:[.3,0,0,0],wave:[.8,.15,0,0],cold:[-.35,-.22,-.12,0],sad:[-.35,0,.34,0]}; // smile, brows, inner brows, jaw
const meshOf=P=>{let m=null;P.root.traverse?.(o=>{if(o.isMesh&&o.userData.wear&&/head/.test(o.material.name))m=o});return m};
const SIDE=[['L',1],['R',-1]],V=(P,n)=>{const b=P.N[$c(["Bip01_",0],n)];return b&&[b,b.position.x,b.position.y,b.position.z]};
const rig=P=>{const R={mesh:meshOf(P),cur:[0,0,0,0,0],sm:0,fr:0,in:0,sq:0,lip:0,bl:0,ax:0,ay:0,aT:2+random()*3,aw:0,tone:0,press:4+random()*7,warm:.5+.5*sin((P.look?.variant||0)*7.1+P.id.length+P.id.charCodeAt(3)*3.7+(P.plan?.key||0)*5.3),jaw:V(P,'MJaw'),up:V(P,'MUpperLip'),low:V(P,'MBottomLip'),s:SIDE.map(([s,m])=>({m,s,eye:P.N[`Bip01_${s}Eye`]?.quaternion,ey0:V(P,$c([0,"Eye"],s)),mc:V(P,$c([0,"MouthCorner"],s)),ul:V(P,$c([0,"Upperlip"],s)),mb:V(P,$c([0,"MouthBottom"],s)),ck:V(P,$c([0,"Cheek"],s)),cn:V(P,$c([0,"Caninus"],s)),top:V(P,$c([0,"EyeBlinkTop"],s)),bot:V(P,$c([0,"EyeBlinkBottom"],s)),bi:V(P,$c([0,"InnerEyebrow"],s)),bo:V(P,$c([0,"OuterEyebrow"],s))})),bm:V(P,'MMiddleEyebrow')};
  R.jq=R.jaw&&[R.jaw[0].quaternion.x,R.jaw[0].quaternion.y,R.jaw[0].quaternion.z,R.jaw[0].quaternion.w];return R};
const put=(b,x,y,z)=>{if(b){const p=b[0].position;p.x=b[1]+x;p.y=b[2]+y;p.z=b[3]+z}};
// q = a turn about x (yaw) and z (pitch) laid before the rest of the eye
const aim=(o,r,yaw,pit)=>{const a=yaw/2,b=pit/2,x=sin(a)*cos(b),y=-sin(a)*sin(b),z=cos(a)*sin(b),w=cos(a)*cos(b);o.set(w*r[0]+x*r[3]+y*r[2]-z*r[1],w*r[1]-x*r[2]+y*r[3]+z*r[0],w*r[2]+x*r[1]-y*r[0]+z*r[3],w*r[3]-x*r[0]-y*r[1]-z*r[2])};
// ty,tp: where to look, seen from the body; has 1 = at somebody or something; jaw0: what the pose wants (chewing, yawning)
export function face(P,dt,ty,tp,has,nap,jaw0){const B=P.B,F=B.F??=rig(P),say=!!(P.speak||P.pose=='talk')&&!nap,t=P.t,far=P.thin>1,eye=has==1,k=r=>dt?1-exp(-dt*r):1;
  // ---------- a new line
  if(P.tells!==F.old||say!==F.say){if(say&&(P.tells!==F.old||!F.say)){const x=P.tells||'';F.tr=x?track(x,P.tellsT):null;F.T=0;F.i=0;F.q=/\?\W*$/.test(x);F.loud=/!/.test(x)?1.15:1;F.tone=HA.test(x)?'laugh':SAD.test(x)?'sad':'';const e=P.eye?.B?.F;if(e){e.tone=F.tone;e.keep=9}}else if(!say){F.tr=null;if(F.say&&P.tells===F.old)P.tells=''/* said: whoever speaks next without words murmurs */}F.old=P.tells;F.say=say;F.keep=7}if(F.tone&&!say&&(F.keep-=dt)<0)F.tone=0;
  let s=SH.R,a=1;if(say){F.T+=dt;const L=F.tr;if(L){while(F.i<L.length-1&&L[F.i+1][0]<F.T+.035)F.i++;if(F.T<L.end){s=L[F.i][1];a=L[F.i][2]*F.loud}}
    else{const n=t*8.5,i=n|0,h=sin(i*78.2)*43758.5,r=h-Math.floor(h);if(sin(t*1.15)>-.72){s=SH[BAB[(i*7+(r*5|0))%12]];a=.6+r*.45}}}
  const talking=s!==SH.R;let m=MIEN[P.mien]||MIEN[F.tone]||null;if(m===MIEN.laugh){if((F.lg=(F.lg||0)+dt)>2.4)m=MIEN.smile}else F.lg=0; // nobody laughs for a whole minute
  if(!far){F.press-=dt;const pr=!say&&F.press<0?sin(min(1,-F.press/.7)*PI)*.5:0;if(F.press<-.7)F.press=5+random()*9;const c=F.cur,kl=k(s===SH.M?34:24);for(let i=0;i<5;i++)c[i]+=(s[i]*a*(.85+.2*F.warm)+SH.M[i]*pr-c[i])*kl}
  // ---------- feeling: a little warmth when eyes meet, less of it while the mouth has to speak
  const want=nap?0:max(P.sm||0,m?m[0]:eye?.16+.2*F.warm:.03);F.sm+=(want*(talking&&want>0?.72:1)-F.sm)*k(want>F.sm?6:2.6);const sm=F.sm,joy=max(0,sm),gl=min(0,sm);
  const c=F.cur;let jw=max(c[0]+(m&&!talking?m[3]*(.7+.3*sin(t*19)):0),jaw0);if(nap)jw=max(jw,.035);if(F.jq){const h=sin(jw/2),w=cos(jw/2),r=F.jq;F.jaw[0].quaternion.set(r[0]*w+r[1]*h,r[1]*w-r[0]*h,r[2]*w+r[3]*h,r[3]*w-r[2]*h)}
  if(!far){put(F.up,c[2]+joy*.06+joy*min(1,jw*7)*.24,c[4]-joy*.10,0);put(F.low,c[4]*.9-joy*.08,c[3]+joy*.02,0)}
  // ---------- eyes. Both turn in a little to what is near; who speaks looks away for a moment to think
  if(has!==1||nap){F.ax=F.ay=0}else if((F.aT-=dt)<0){if(F.aw){F.aw=0;F.ax=F.ay=0;F.aT=(say?1.8:4)+random()*4}else{F.aw=1;F.ax=(random()<.5?-1:1)*(.16+random()*.16);F.ay=random()*.2-.13;F.aT=.35+random()*(say?.7:.35)}if(P.blink>.3&&random()<.45)P.blink=0}
  const ke=k(38);B.ey0+=(cl(ty-B.ay+F.ax,-.45,.45)-B.ey0)*ke;B.ep0+=(cl(tp-B.ap+F.ay,-.3,.32)-B.ep0)*ke;let vg=.004;if(eye&&P.eye){const o=P.eye.root?P.eye.root.position:P.eye,p=P.root.position;vg=min(.06,.031/max(.3,hypot(o.x-p.x,o.z-p.z)-.1))}
  // lids: quick down, slower up; they go along with the eye, and a smile lifts the lower one
  P.blink-=dt;if(P.blink<-.22)P.blink=random()<.14?.1:1.5+random()*4.2;const u=-P.blink,bl=nap&&!P.awake?ease(P.fade):u>0?u<.075?ease(u/.075):1-ease((u-.075)/.145):0,dn=cl(B.ap+B.ep0,-.25,.5),lid=max(bl,cl(dn*.55,0,.3)+.05+joy*.07)-(dn<0?-dn*.3:0);F.sq+=((joy>.2?joy:0)-F.sq)*k(7);
  if(F.mesh?.userData.wear)F.mesh.userData.wear.lid=bl;
  for(let i=0;i<2;i++){const q=F.s[i],z=q.m,r=B.ey[q.s];if(q.eye&&r)aim(q.eye,r,B.ey0-z*vg,B.ep0);if(q.top)q.top[0].position.x=q.top[1]-lid*1.05-bl*.18;if(q.ey0)q.ey0[0].position.y=q.ey0[2]-bl*.32;/* the ball draws back a little, or it comes through a closed lid */if(q.bot)q.bot[0].position.x=q.bot[1]+bl*.22+F.sq*.15;
    if(!far){const w=c[1],pk=c[4];put(q.mc,c[2]*.2-c[3]*.2+joy*.88+gl*.5,pk*.7-joy*.5-max(0,w)*.35,z*(w+joy*.62));put(q.ul,c[2]*.9+joy*.22+joy*min(1,jw*7)*.18,pk*.85-joy*.2,z*(w*.35+joy*.16));put(q.mb,pk*.7-joy*.14,c[3]*.8-joy*.12,z*(w*.3+joy*.12));put(q.cn,joy*.34,joy*.06,z*joy*.2);put(q.ck,joy*.62,joy*.16,z*joy*.1)}}
  // ---------- brows: up when eyes meet, on a word that matters, at the end of a question
  if(eye&&!B.met)B.bf=.45;B.met=eye;B.bf=max(0,(B.bf||0)-dt);if(talking&&B.bf<=0&&random()<dt*.45)B.bf=.25+random()*.35;const ask=say&&F.q&&F.tr&&F.T>F.tr.end-.7&&F.T<F.tr.end+.5;
  F.fr+=((B.bf>0?.36:0)+(ask?.3:0)+(m?m[1]:0)+(P.brow||0)-F.fr)*k(11);F.in+=((m?m[2]:0)-F.in)*k(6);const f=F.fr,n=F.in;if(abs(f-(F.f0??9))+abs(n-(F.n0??9))>.004){F.f0=f;F.n0=n;for(const q of F.s){if(q.bi)q.bi[0].position.x=q.bi[1]+f+n;if(q.bo)q.bo[0].position.x=q.bo[1]+f-max(0,n)*.25}if(F.bm)F.bm[0].position.x=F.bm[1]+f+n*.8}}
