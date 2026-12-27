// The four old schools live by their timetable: the yard (js/lm/schoolyard.js, fetched within 650 m), the bell, pupils in and out by the gate, recess, practice on the field, the guard at the gate.
// Children keep to themselves; only the guard talks. Facts: ipohworld db 1515, 641, 973; Ipoh Echo 2017 and 2025.
import {LANDMARKS} from '../landmarks.js';import {LITE} from '../lite.js';import {bells,phase,schoolDay,own} from '../school_times.js';
const{sin,cos,hypot,atan2,min,max,PI}=Math,wrap=a=>atan2(sin(a),cos(a));let A=null,Y=null,ask=0,slow=9,lastB=-1,making=0;
// in the metres of each school: along the pavement, the way from outside the gate to the door, where the guard stands, a place for recess, where the bell hangs, a loop on the field
const SITE={
 smi:{away:[[-60,88.3],[-20,104.6]],way:[[-3.4,103.6],[-1.5,98],[9.9,66],[22.9,31],[23,19],[19.6,17.2]],guard:[2.16,100.4,-.34],yard:[48,38,8],run:[[-92,56],[-20,86],[4,28],[-82,22]],say:['Since December 1912. The Brothers started it.','Football field in front, basketball at the side. My ears know which one by the sound.']},
 acs:{away:[[80,61.3],[48,60.2]],way:[[41.2,59.4],[41.2,54],[41.4,19],[10,17.2],[0,15.6]],guard:[44.5,55.6,0],yard:[24,24,6],run:[[-28,-30],[49,-36],[49,-86],[-28,-76]],say:['This building, 1914. The school, 1895. So nobody here is allowed to feel old.','Under the arches you can walk from class to class and stay dry.']},
 convent:{away:[[-31,36.4],[-20,36.9]],way:[[-9,35.6],[-8.9,30],[-8.6,15.5],[-9.5,8.5],[-9.3,5.2],[-4.65,4.7],[-4.65,1.9]],guard:[-12.9,27.2,.6],yard:[12,16,6],say:['The Sisters opened it in January 1907. The colour is blue. You will hear about the blue.','The three arches in front are where everybody waits for everybody.']},
 anderson:{away:[[92,33],[75,29.8]],way:[[61,28.6],[56,28.3],[20,27.2],[3,26.4],[0,23]],guard:[57,31.9,1.57],yard:[14,30.5,5],run:[[-45,52],[70,52],[94,107],[-45,107]],say:['1909 is on the wall. This building came later, 1931.','They will tell you it is a hockey school. Then they will tell you again.']}};
const L={},yard={},live=[],me=()=>A.car||A.P.o,out=(l,x,z)=>{const c=cos(l.ry||0),s=sin(l.ry||0);return[l.x+x*c+z*s,l.z-x*s+z*c]},rain=()=>(A.sky.st.rain||0)>.3;
const near=()=>{const o=me();let b=null,m=1e9;for(const k in L){const d=hypot(L[k].x-o.x,L[k].z-o.z);if(d<m){m=d;b=k}}return[b,m]};
async function lay(k){const l=L[k];yard[k]=1;try{const g=Y.build(k,A.W.H,l);await Promise.race([A.post.prepare?.(g)?.catch?.(()=>{}),A.wait(9e3)]);if(yard[k]!==1)return;yard[k]=g;A.scene.add(g)}catch(e){yard[k]=-1;console.warn('schools',k,e.stack||e)}}
function lift(k){const g=yard[k];yard[k]=0;if(g?.isObject3D){A.scene.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else o.geometry?.dispose()})}}
// ---------- people ----------
const FAM=['c','m','i'],kid=n=>{const e=FAM[Math.random()*3|0];return{g:n%2?'f':'m',e,a:'y',outfit:'tee',wear:1,child:12+Math.random(),seed:Math.random(),school:true,form:1}};
const adult=(role,k)=>role=='guard'?{g:'m',e:k=='smi'||k=='convent'?'i':'m',a:'o',outfit:'work',wear:1,seed:.31}:{g:Math.random()<.6?'f':'m',e:FAM[Math.random()*3|0],a:'m',outfit:'shirt',wear:1,seed:Math.random()};
function gone(p){A.scene.remove(p.root);let i=A.extras.indexOf(p);if(i>=0)A.extras.splice(i,1);i=live.indexOf(p);if(i>=0)live.splice(i,1)}
async function add(k,role,path,pose,ry,v){making++;try{const p=A.afoot(await A.makePerson(role=='kid'?kid(live.length+(Math.random()*2|0)):adult(role,k)));await Promise.race([A.post.prepare?.(p.root)?.catch?.(()=>{}),A.wait(9e3)]);if(A.inside)return;p.k=k;p.role=role;p.path=path.slice(1);p.o={x:path[0][0],z:path[0][1]};p.want=ry;p.pose=pose||'idle';p.v0=v||1.15+Math.random()*.25;p.nxt=5+Math.random()*9;p.root.rotation.y=ry??(path[1]?atan2(path[1][0]-path[0][0],path[1][1]-path[0][1]):0);A.settleOn(p);p.tick=dt=>step(p,min(dt,.1));A.scene.add(p.root);A.extras.push(p);live.push(p)}catch(e){console.warn('schools',e.message)}finally{making--}}
function step(p,dt){const o=p.o,r=p.root,c=A.P.o,x0=o.x,z0=o.z,d=hypot(o.x-c.x,o.z-c.z);
  if(p.path.length){const[x,z]=p.path[0],ex=x-o.x,ez=z-o.z,l=hypot(ex,ez)||1e-6,wait=d<.9&&!A.car&&(c.x-o.x)*ex+(c.z-o.z)*ez>0;if(l<.5){const q=p.path.shift();if(p.role=='run')p.path.push(q);else if(!p.path.length)p.done=1}else{const ry=atan2(ex,ez),m=wait?0:min(l,p.v0*dt);r.rotation.y+=wrap(ry-r.rotation.y)*min(1,dt*6);o.x+=ex/l*m;o.z+=ez/l*m;A.W.collide(o,.26);const got=hypot(o.x-x0,o.z-z0);p.held=!wait&&got<m*.35?(p.held||0)+dt:0;if(p.held>2){p.held=0;if(p.path.length>1)p.path.shift();else p.done=1}}}
  else if(p.want!=null){r.rotation.y+=wrap(p.want-r.rotation.y)*min(1,dt*4);if((p.nxt-=dt)<0){p.nxt=6+Math.random()*10;p.pose=p.role=='kid'?['talk','listen','look','idle'][Math.random()*4|0]:p.role=='guard'?['look','idle','look'][Math.random()*3|0]:['wait','phone','look','wait'][Math.random()*4|0]}}
  if(!A.car&&!A.inside&&A.mode=='play'&&d<.5&&d>1e-3){c.x+=(c.x-o.x)*(.5-d)/d;c.z+=(c.z-o.z)*(.5-d)/d}
  const v=hypot(o.x-x0,o.z-z0)/max(dt,1e-3);p.go=(p.go??v)+(v-(p.go??v))*min(1,dt*8);p.acc=(p.acc||0)+dt;p.nf=(p.nf||0)+1;r.hold=p.nf>2&&p.nf%(d<22?1:d<50?2:3)!=0;if(r.hold)return;A.settleOn(p,p.acc);p.far=d>18;A.animate(p,p.acc,p.go<.03?0:p.go);p.acc=0}
const MAX=LITE?2:5,count=(k,r)=>live.reduce((n,p)=>n+(p.k==k&&p.role==r),0);
function people(){const o=me(),day=A.S.day,mn=A.S.min%1440,f=phase(day,mn),[k,dist]=near(),l=L[k],s=SITE[k];
  for(const p of[...live]){const d=hypot(p.o.x-o.x,p.o.z-o.z);if(d>120||p.done&&(p.role!='kid'||p.f!='recess')||p.f&&p.f!=f&&d>16)gone(p)}
  if(!l||dist>230||making||A.inside||A.S.end)return;const W=s.way.map(q=>out(l,...q)),g=out(l,...s.guard),dg=hypot(g[0]-o.x,g[1]-o.z),mark=n=>{for(const p of live)p.f??=n};
  if(mn>=375&&mn<1110&&dg<75&&!count(k,'guard'))return add(k,'guard',[g],'look',s.guard[2]+(l.ry||0));
  if(rain()&&f!='in'&&f!='out')return;
  const go=(role,path,pose,ry,v)=>add(k,role,path,pose,ry,v).then(()=>{const p=live.at(-1);if(p&&!p.f&&p.role!='guard')p.f=f});
  if((f=='in'||f=='out')&&dg<85){if(!count(k,'parent')){const a=out(l,s.way[1][0]+(k=='anderson'?1:-2.6),s.way[1][1]+(k=='anderson'?-2.6:2.2));return go('parent',[a],'wait',atan2(W[2][0]-a[0],W[2][1]-a[1]))}
    if(count(k,'kid')<MAX){const j=Math.random()*1.4-.7,P=[...s.away.map(q=>out(l,...q)),...W].map(([x,z])=>[x+j*.8,z+j*.6]);if(f=='out')P.reverse();return go('kid',P)}}
  else if(f=='recess'){const y=out(l,s.yard[0],s.yard[1]);if(hypot(y[0]-o.x,y[1]-o.z)<85&&count(k,'kid')<MAX){const n=count(k,'kid'),a=n*2*PI/MAX;return go('kid',[[y[0]+sin(a)*1.15,y[1]+cos(a)*1.15]],'talk',a+PI)}}
  else if(f=='sport'&&s.run){const R=s.run.map(q=>out(l,...q)),i=R.map((q,i)=>[hypot(q[0]-o.x,q[1]-o.z),i]).sort((a,b)=>a[0]-b[0])[0];if(i[0]<100&&count(k,'run')<MAX-1){const n=count(k,'run'),P=[...R.slice(i[1]),...R.slice(0,i[1])];return go('run',P.map(([x,z])=>[x+n*.9,z-n*1.1]),'idle',null,2.5+n*.12)}}}
export default {name:'schools',init(a){A=a;for(const l of LANDMARKS)if(SITE[l.id])L[l.id]=l},
  tick(){if(!A)return;const t=A.S.day*1440+A.S.min%1440|0;if(t!==lastB){own.near=near()[1]<420;const jump=lastB<0||t-lastB>4||t<lastB;if(!jump&&!A.inside){const[k,d]=near();if(d<420){const l=L[k];for(const[b,n]of bells(A.S.day))if(A.S.day*1440+b>lastB&&A.S.day*1440+b<=t)for(let i=0;i<n;i++)A.Snd.fx?.('bell_school',{at:[l.x,l.z],far:55,v:2.2,wait:i*2.6})}}lastB=t}},
  street(dt){if(!A||(slow+=dt)<.5)return;slow=0;const[k,d]=near();if(!Y){if(d<650&&performance.now()>ask){ask=1e12;import('../lm/schoolyard.js').then(m=>{Y=m;for(const k in L){const l=L[k];for(const s of Y.solids(k))l.solid.push([...out(l,s[0],s[1]),s[2],s[3],-(l.ry||0)-(s[4]||0),s[5]])}},e=>{ask=performance.now()+2e4;console.warn('schools',e.message)})}}
    else for(const q in L){const e=hypot(L[q].x-me().x,L[q].z-me().z);if(e<290&&!yard[q]){lay(q);break}if(e>400&&yard[q]?.isObject3D)lift(q)}
    people()},
  entered(){for(const p of[...live])gone(p)},
  near(o){if(A.car||A.inside||A.busy)return null;const p=live.find(p=>p.role=='guard'&&!p.busy&&told(p.k)&&hypot(p.o.x-o.x,p.o.z-o.z)<2.3);return p?['E','Greet the guard',()=>talk(p)]:null}};
// he says what there is to say about the hour once a day
const now=()=>A.S.day+phase(A.S.day,A.S.min%1440),told=k=>{const n=A.S.more.schools;return!n||(n[k]||0)<SITE[k].say.length||n[k+'_']!==now()};
async function talk(p){const l=L[p.k],n=A.S.more.schools??={},t=n[p.k]=(n[p.k]||0)+1,_=t>SITE[p.k].say.length&&(n[p.k+'_']=now()),f=phase(A.S.day,A.S.min%1440),say=SITE[p.k].say,open=schoolDay(A.S.day);A.busy=true;p.busy=1;A.open_();const was=p.want;p.want=atan2(o_().x-p.o.x,o_().z-p.o.z);A.face?.(p);
  try{await A.say('Guard',t<=say.length?say[t-1]:!open?'No bell today. The field is asleep.':f=='in'?'Mind the children. They are late and they do not look.':f=='out'?'Stand here, this side. In five minutes it is quiet again.':f=='recess'?'Twenty minutes. That is the whole recess, and the queue takes ten.':f=='sport'?'They run round, I count. Nobody asked me to count.':'Everybody is in class. This is my best hour.',false,p);A.apply?.({social:3,mood:2})}finally{A.close_();A.busy=false;p.busy=0;p.want=was}}
const o_=()=>A.P.o;
export {SITE};
