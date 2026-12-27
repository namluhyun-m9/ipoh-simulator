// The first evening: two stools outside her shop, she on one of them. Nobody is called, nothing buzzes, one may walk past. js/more/firstday.js loads this file on day 1 in the afternoon.
// In the save: S.more.firstday.eve = 1 sat with her | 2 the stools are in
import * as T from 'three';
const {hypot,atan2,sin,cos,PI,min,max,abs}=Math,D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const FROM=18.1,TILL=20.75;
// what she says by herself, with long quiet in between. [ok(c), words]; c={night, bump, h, late}
export const LINES=[
 [()=>1,'You took the good stool.'],
 [()=>1,'Every evening I sit here for ten minutes. The doctor says I’m resting. I’m watching the street.'],
 [c=>c.night>.3&&!c.late,'Look, that lamp is always the last one to come on. Every evening I think it’s broken.'],
 [c=>c.late,'You came too late to see that lamp come on. It’s always the last one.'],
 [c=>c.bump>0,c=>c.bump>1? $t`There are ${c.bump} new scratches on the car. I wasn’t checking. I only walked past.`:'There’s one new scratch on the car. I wasn’t checking. I only walked past.'],
 [c=>!c.bump,'I looked at the car. No new scratches. I looked twice.'],
 [()=>1,'When you were small you fell asleep on this stool, sitting up.']];
export const LAST='I’m closing now. You carry both stools. I carry the key.';
export const ASKS=[['Ask about her knee','What knee? My knee is fine.'],['Ask who usually sits here','Uncle Loong, when his wife mops the floor. On other days I put the onions here.'],['Say nothing, just sit with her',c=>c.name.length<9? $t`Good, ${c.name}. No need to talk when we sit here.`:'Good. No need to talk when we sit here.']];
export const AFTER='Tomorrow the shop opens early. I’m not asking you to come. I’m only telling you.';
// two free places by the wall beside the door, both facing the road
export function places(W,shop){const e=W.roadAt(shop.x,shop.z,60,r=>r.c>0&&r.c<9);if(!e)return null;const p=e.r.p,i=e.i,l=hypot(p[2*i+2]-p[2*i],p[2*i+3]-p[2*i+1])||1,ux=(p[2*i+2]-p[2*i])/l,uz=(p[2*i+3]-p[2*i+1])/l,s=(shop.x-p[2*i])*uz-(shop.z-p[2*i+1])*ux>0?1:-1,nx=-uz*s,nz=ux*s; // n: from the wall to the road
  const free=(x,z,r=.3)=>!W.collide({x,z},r)&&e.d-((x-shop.x)*nx+(z-shop.z)*nz)>e.r.w+.45;let best=null;
  for(const b of[-1.4,-1.1,-1.7,-.8,-.5,0])for(const a of[1.5,-1.5,1.9,-1.9,2.3,-2.3,2.8,-2.8,3.3,-3.3]){const q=[a,a+Math.sign(a)*.82].map(a=>({x:shop.x+ux*a+nx*b,z:shop.z+uz*a+nz*b}));if(!q.every(q=>free(q.x,q.z)))continue;const c=(q[0].x+q[1].x)/2,d=(q[0].z+q[1].z)/2,room=[1,2].every(k=>free(c+nx*k*.6,d+nz*k*.6,.25))?0:1,m=abs(a)+abs(b+1.4)*.6+room*3;if(!best||m<best.m)best={m,q,ry:atan2(nx,nz),u:[ux*Math.sign(a),uz*Math.sign(a)],n:[nx,nz]}}return best}
function stool(hex){const g=new T.Group(),m=new T.MeshStandardMaterial({color:hex,roughness:.42}),d=new T.MeshStandardMaterial({color:hex,roughness:.6}),add=(q,x,y,z)=>{const o=new T.Mesh(q,x==null?d:m);o.position.set(x||0,y,z||0);o.castShadow=o.receiveShadow=true;g.add(o);return o};d.color.multiplyScalar(.72);
  add(new T.CylinderGeometry(.135,.15,.03,20),0,.435,0);add(new T.CylinderGeometry(.152,.158,.05,20,1,true),0,.40,0);add(new T.CylinderGeometry(.03,.03,.004,14),null,.452,0);
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4,o=add(new T.BoxGeometry(.07,.41,.018),cos(a)*.155,.20,sin(a)*.155);o.rotation.set(0,PI/2-a,0);o.rotateX(-.12)}const r=add(new T.TorusGeometry(.158,.010,6,24),0,.15,0);r.rotation.x=PI/2;return g}
// h: {voice(words,who), her(), ahead(p), name()}
export function evening(A,h,ST){let gran=null,busy=0,st=null,at=null,sit=null,said=new Set,next=0,n=0,quiet=0,over=0,bye=0;const P=()=>A.P,S=()=>A.S,open=()=>{const q=A.hr();return!ST.eve&&q>=FROM&&q<TILL};
  const c=()=>({night:A.sky.st.night||0,bump:ST.bump||0,h:A.hr(),late:!!sit?.late,name:h.name()}),say=t=>{const w=typeof t=='function'?t(c()):t;h.voice(w,h.her());quiet=0;next=2.2+w.length*.05;if(gran){gran.speak=true;gran.still=1.1+w.length*.045}};
  async function put(){busy=1;try{at=places(A.W,A.SP.shop);if(!at){over=1;return}gran=A.afoot(await A.makePerson(A.CAST.gran.l(S()),false));const[a,b]=at.q;gran.o={...b};gran.pose='sit';gran.seat=.45;gran.now=1;gran.root.rotation.y=at.ry;A.settleOn(gran);gran.tick=dt=>{if(gran.still>0&&(gran.still-=dt)<=0)gran.speak=false;A.animate(gran,dt,0)};
      st=[0xb3322a,0x2f6fb0].map((x,i)=>{const g=stool(x),q=at.q[i];g.position.set(q.x,A.W.groundY(q.x,q.z),q.z);g.rotation.y=at.ry+i*.5;A.scene.add(g);return g});await A.post.prepare?.(gran.root)?.catch?.(()=>{});A.scene.add(gran.root);A.extras.push(gran)}catch(e){over=1;console.warn('firstnight',e)}finally{busy=0}}
  function away(){if(gran){gran.root.removeFromParent();const i=A.extras.indexOf(gran);if(i>=0)A.extras.splice(i,1);gran=null}for(const g of st||[]){g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}st=null}
  function down(){const p=P(),q=at.q[0];p.to=null;p.vx=p.vz=0;sit={t:0,x:p.o.x,z:p.o.z,late:A.hr()>=19.4&&c().night>.3};const y=A.W.groundY(q.x,q.z);let was=0,k=0;const x0=p.o.x,z0=p.o.z,r0=p.root.rotation.y,turn=atan2(sin(at.ry-r0),cos(at.ry-r0));
    p.held=(dt,fw=0,sd=0)=>{was+=dt;if(was>.8&&hypot(fw,sd)>.3||A.mode!='play'&&was>.8&&A.mode!='panel')return up();k=min(1,k+dt/.7);const e=k*k*(3-2*k);p.o.x=x0+(q.x-x0)*e;p.o.z=z0+(q.z-z0)*e;p.fy=y;p.y=0;p.lx=p.o.x;p.lz=p.o.z;p.root.position.set(p.o.x,y,p.o.z);p.root.rotation.set(0,r0+turn*e,0);p.seat=.45;p.pose=k>.35?'sit':'idle';p.eyeY=1.05};
    A.setView(at.ry+.85*(at.u[0]*cos(at.ry)-at.u[1]*sin(at.ry)>0?-1:1),.10,3.1);ST.eve??=0;ST.sat=1;next=1.6;quiet=0;A.lookAt(gran,p);A.lookAt(p,gran)}
  function up(){const p=P(),q=at?.q[0];if(!sit)return;p.held=null;p.pose='idle';p.y=0;A.lookAt(p,null);if(q){p.o.x=q.x+at.n[0]*.62;p.o.z=q.z+at.n[1]*.62;A.W.collide(p.o,.32)}A.settleOn(p);sit=null;if(said.size>2&&!ST.eve){ST.eve=1;A.apply({gran:3,mood:6,energy:3});S().log.push([S().day,'Two stools','You sat together and watched the street lamps come on. She was happy that you were there.']);A.save()}}
  async function inside(){if(A.busy)return;A.busy=true;try{await A.fade(async()=>{up();away();A.pass(6)})}finally{A.busy=false}if(!ST.eve)A.apply({gran:3,mood:6});ST.eve=2;over=1;h.voice(AFTER,h.her());A.Snd.hit?.('cups',.1);A.save()}
  return{get sitting(){return!!sit},get on(){return!!gran},get _(){return{gran,st,at,sit,said,put,down,up}},
    // the one quiet line on the screen; a hungry player hears about food first
    line(){return open()&&!ST.sat&&!over?'Two stools stand outside her shop. One is for you.':''},
    tick(dt){if(busy||over&&!gran)return;const p=P(),near=D(A.SP.shop,p.o);if(sit&&(p.pose!='sit'&&p.pose!='idle'||A.car||A.inside)){p.held=null;sit=null}
      if(!gran){if(open()&&!A.inside&&near<80&&!A.busy&&(near>14||!h.ahead({o:{...A.SP.shop}})||ST.sat))put();return}
      if(!sit){if((A.hr()>=TILL+.4||A.hr()<FROM||ST.eve==2||S().day>1)&&(A.inside||near>34||near>9&&!h.ahead(gran))){away();if(A.hr()>=TILL||S().day>1)over=1}return}
      // sitting: the light goes a little faster while nobody speaks
      sit.t+=dt;quiet+=dt;const N=c();if(!A.busy&&N.night<.55&&quiet>next&&A.hr()<19.6)S().min+=dt*1.2;if(quiet<next+(said.size?7.5:0))return;
      if(bye)return;const L=LINES.findIndex(([ok],i)=>!said.has(i)&&ok(N)&&(i!=6||said.size>2)&&(i<4||N.night>.3));if(L>=0){said.add(L);say(LINES[L][1])}else if(N.night>.3&&(quiet>16||A.hr()>=TILL)){bye=1;say(LAST)}},
    near(o){if(!gran||over||A.inside||A.car)return null;const f={first:1};if(sit){if(bye)return['E','Carry the stools in',inside,f];const q=ASKS[n];return q&&quiet>next+.6?['E',q[0],()=>{n++;say(q[1])},f]:null}
      if(ST.eve==2||A.hr()>=TILL+.4)return null;return D(o,at.q[0])<2.2&&!A.P.held?['E', $t`Sit down beside ${h.her()}`,down,f]:null}}}
