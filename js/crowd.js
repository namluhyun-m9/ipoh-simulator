// Passers-by of Ipoh: who is out at this hour and place, where they walk, and how they make room for each other, for you and for cars.
// Every street side has a footway: every 80 cm across it the free width is measured once (walls, columns, poles, tables, trees, water). People plan a few metres ahead on it,
// so they walk round things instead of into them. Near you they have a whole body, farther away a simple copy of the same body (js/figures.js).
// Nobody appears or goes where the camera can see it.
import * as T from 'three';import * as People from './people.js';import {plan,fresh} from './folk.js';import {Figures,Things} from './figures.js';
const{PI,sin,cos,hypot,atan2,abs,min,max,floor,round,sqrt,random:rand}=Math,clamp=(v,a,b)=>min(b,max(a,v)),wrap=a=>atan2(sin(a),cos(a)),one=a=>a[rand()*a.length|0],{animate,makePerson,CAST_LIST}=People;
// ---------- how full a place is, hour by hour from midnight: 0 empty .. 9 full, a = 10 (research: Ipoh street life by the hour) ----------
const AREA={old:['000001257666885655321110','000001257899988876422110'],new:['110001245667985567788742','210001246788997678899864'],home:['000001222111110112332110','000001233221111123333210']};
const HOT=[ // name, x, z, reach in metres, weekday, weekend ('' = as on weekdays, '-' = nothing)
  ['timah',506,106,60,'000101578765654652100000','000101679aa8765662100000'],['lane',576,122,50,'000000112223444354200000','0000001247aaa99986200000'],['clock',298,54,55,'000000112233554333332100',''],['station',60,0,70,'210001345433343346654333','210001345655554456765433'],
  ['padang',414,-42,110,'000000232111111136653100','000000454211111246653100'],['lindia',323,453,70,'000000123445544556642100','000000123566555667742100'],['kidd',-60,380,80,'000001467544456568864210',''],
  ['wet',1123,181,70,'000356899764211111100000','00036789aa86311111100000'],['laxa',952,-13,50,'532100000001222111368876','643100000001222111369987'],['nt',1179,315,75,'2110001334579953457899a8'.slice(0,24),'2110001345689a7567899a96'.slice(0,24)],['nt2',1244,402,60,'110000123456875346788753','110000134567986457899864'],
  ['kopi',1353,413,55,'000000356545995356665310',''],['dim',1060,532,55,'000015787543431112333100','00001689a975431112333100'],['gm',1202,230,55,'310000000001121113688963','410000000001121113689996'],['gm2',1262,177,45,'310000000001121113688963','410000000001121113689996'],['tsk',1553,226,55,'531000000001221113468887','642000000001221113579998'],
  ['memory',974,-160,60,'-','000003899975100000000000'],['parade',1867,123,70,'000000111134556556778842','000000111146789988999952'],['green',2209,-323,80,'111000238533997455643221','111000112234544334443221'],['hosp',1533,-717,70,'221112576555554566654332',''],
  ['river',614,-41,80,'000000121111111124555310','000000232111111235776421'],['river2',662,-576,80,'000000121111111124555310','000000232111111235776421'],['temple',701,-130,35,'000001222333222233211000','000001233444333333211000'],['gurney',4284,-612,120,'000001342111110123543210','000002565321110134654210'],['sport',3366,-1345,140,'000000342111112348865310','000000674321112357765310'],
  ['school1',439,-402,45,'00000099111116921122 000'.replace(' ','1'),'-'],['school2',1787,135,45,'000000891111168211331000','-'],['school3',1759,-836,45,'000000891111168211331000','-'],['school4',-45,706,45,'000000891111168211331000','-']];
const dig=(s,h)=>{const v=i=>{const c=s[(i+24)%24];return c=='a'?10:+c||0},i=floor(h),f=h-i;return v(i)*(1-f)+v(i+1)*f};
export const areaKind=(x,z)=>x>330&&x<820&&z>-430&&z<520?'old':x>=820&&x<1700&&z>-420&&z<900||x>-120&&x<=330&&z>-80&&z<620?'new':x>1700&&x<2400&&z>-900&&z<350?'new':'home';
export function density(x,z,h,we){let v=dig(AREA[areaKind(x,z)][we?1:0],h);if(areaKind(x,z)=='new'&&(x>1700||x<330))v*=.55;for(const s of HOT){const d=hypot(x-s[1],z-s[2]);if(d>s[3]*2.4)continue;const t=we&&s[5]?s[5]:s[4];if(t=='-')continue;v=max(v,dig(t,h)*Math.exp(-((d/s[3])**2)*.7))}return v}
// ---------- who walks at that hour: weight by place and time, how many together, pace, what they carry, what they stop for ----------
const at=(h,a,b,s=.7)=>clamp((h-a)/s+.5,0,1)*clamp((b-h)/s+.5,0,1),HX=c=>c.e;
const WHO=[
  {id:'office',w:(h,k,we)=>(we?.1:1)*(k=='home'?.3:1)*(at(h,7.2,9)*3+at(h,12.2,14)*2.6+at(h,17,18.6)*2.6+.25*at(h,9,17)),n:h=>h>12&&h<14?one([1,2,3,3]):one([1,1,1,2]),v:1.42,who:c=>c.a!='o'&&/office|suit|shirt|dress/.test(c.outfit),it:[['kopi',.3,7,10.5],['tote',.4,6,20]],stop:['text','phone']},
  {id:'market',w:(h,k)=>at(h,6,11.2)*(k=='home'?1.3:1.7),n:()=>one([1,1,2]),v:.98,who:c=>c.a!='y',it:[['bag',.8,6,13]],stop:['shop','talk']},
  {id:'uncle',w:(h,k)=>at(h,6.3,11.5)*1.3+at(h,15,20)*.8+.1,n:()=>one([1,1,1,2]),v:.86,who:c=>c.g=='m'&&c.a!='y',it:[['paper',.45,6,12],['kopi',.2,7,18]],stop:['look','talk','wait']},
  {id:'early',w:(h,k)=>(k=='home'?3.4:.9)*at(h,5.8,8.2)+(k=='home'?1.6:.3)*at(h,17.6,19.6),n:()=>one([1,2,2]),v:1.2,who:c=>c.a!='y',it:[['towel',.6,5,10]],stop:['look']},
  {id:'jog',w:(h,k)=>(k=='home'?1.1:.12)*(at(h,6.2,8.2)+at(h,17.4,19.6)),n:()=>one([1,1,2]),v:2.9,who:c=>c.a=='y'&&/tee|stripe|jacket/.test(c.outfit),it:[['towel',.3,5,20]],stop:[]},
  {id:'visitor',w:(h,k,we)=>(k=='old'?(we?2.2:1):k=='new'?.4:0)*at(h,9.3,18.5),n:()=>one([2,2,3,4]),v:.86,who:c=>c.a!='o',it:[['tote',.35,8,20],['box',.25,10,19],['umbrella',.12,10.5,16]],stop:['photo','shop','text','look']},
  {id:'home',w:(h,k)=>.9*at(h,8,22),n:()=>1,v:1.2,who:()=>1,it:[['bag',.3,8,21],['umbrella',.1,10.5,16]],stop:['text','phone','shop']},
  {id:'friends',w:(h,k,we)=>(we?1.3:.9)*(at(h,11.5,14)*.7+at(h,17,23.7)*1.7),n:()=>one([2,2,3]),v:1.06,who:c=>c.a=='y',it:[['kopi',.3,11,23]],stop:['talk','text','shop']},
  {id:'couple',w:(h,k)=>at(h,10,15)*.4+at(h,18,23.4)*1.4,n:()=>2,v:.95,pair:1,who:c=>c.a!='o',it:[['kopi',.25,11,23],['bag',.2,10,22]],stop:['shop','look']},
  {id:'family',w:(h,k,we)=>(we?1.7:.7)*(at(h,8,10)*.6+at(h,11.6,14)+at(h,18.4,22.2)*1.9),n:()=>one([3,3,4,5]),v:.9,who:()=>1,fam:1,it:[['bag',.3,8,22],['box',.25,11,22]],stop:['talk','look','shop']},
  {id:'late',w:(h,k)=>(h<5?1:0)+at(h,22,24.6)*.7,n:()=>one([1,1,2]),v:1.15,who:c=>c.a!='o'&&(c.g=='m'||rand()<.35),it:[['bag',.25,0,24]],stop:['text','phone']}];
const STEP=.8,NJ=16,DJ=.38,BIG=1e6;
// ---------- one side of one road ----------
class Way{
  constructor(C,r,sd){this.C=C;this.r=r;this.sd=sd;const p=r.p,n=p.length/2,A=this.A=[0];for(let i=1;i<n;i++)A.push(A[i-1]+hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1]));this.len=A[n-1];this.n=max(2,floor(this.len/STEP)+1);this.s=new Array(this.n);
    this.foot=r.c>8&&r.c!=16;this.o0=this.foot?.1:r.c<8?r.w+.14:max(.35,r.w-.75);this.edge=this.foot?0:r.c<5?.9:r.c<8?.35:.8;this.joins=null}
  seg(a){const A=this.A;let i=0,j=A.length-2;while(i<j){const m=(i+j+1)>>1;A[m]<=a?i=m:j=m-1}return i}
  base(a,o){a=clamp(a,0,this.len);const A=this.A,i=this.seg(a),p=this.r.p,t=(a-A[i])/((A[i+1]-A[i])||1);o[0]=p[2*i]+(p[2*i+2]-p[2*i])*t;o[1]=p[2*i+1]+(p[2*i+3]-p[2*i+1])*t;return o}
  off(j){return this.o0+j*DJ}
  // sample k: middle of the road, way across, free places as bits, places on another carriageway, places under a roof
  at(k){let s=this.s[k];const C=this.C;if(s&&(C.t<s.till||C.made>=C.cap))return s;if(C.made>=C.cap){C.short=1;return NONE}C.made++;const a=min(this.len,k*STEP),u=this.base(a-1.5,[]),v=this.base(a+1.5,[]),b=this.base(a,[]),l=hypot(v[0]-u[0],v[1]-u[1])||1,nx=(v[1]-u[1])/l*this.sd,nz=-(v[0]-u[0])/l*this.sd;
    const G=C.G,m0=s?.m;s=this.s[k]={x:b[0],z:b[1],nx,nz,m:0,X:0,cov:0,till:C.t+(G.ready()?90+rand()*30:3)};const ex=-nz*.27,ez=nx*.27;
    for(let j=0;j<NJ;j++){const o=this.off(j),x=b[0]+nx*o,z=b[1]+nz*o;if(G.solid(x,z,.29)||G.solid(x+ex,z+ez,.29)||G.solid(x-ex,z-ez,.29)||o>this.r.w+.9&&G.water(x,z))continue;s.m|=1<<j;const q=G.other(x,z,this.r,-nz,nx);if(q){if(q==2)s.m&=~(1<<j);else s.X|=1<<j}if(o>this.r.w+.6&&G.roof(x,z))s.cov|=1<<j}
    // a strip of less than a metre beside a main road is no footway
    if(!this.foot&&this.r.c<5&&!(s.m&~s.X&~3))s.m&=s.X|0;return s}
  pos(a,off,o){a=clamp(a,0,this.len);const f=a/STEP,k=min(this.n-2,floor(f)),t=min(1,f-k),A=this.at(k),B=this.at(k+1);o.x=A.x+(B.x-A.x)*t+(A.nx+(B.nx-A.nx)*t)*off;o.z=A.z+(B.z-A.z)*t+(A.nz+(B.nz-A.nz)*t)*off;return o}
}
const NONE={x:1e7,z:1e7,nx:1,nz:0,m:0,X:0,cov:0,till:0};const P0={x:0,z:0},P1={x:0,z:0},cost=new Float64Array(NJ),nxt=new Float64Array(NJ),LOOK=10,from=Array.from({length:LOOK+1},()=>new Int8Array(NJ));
let uid=1;
export class Crowd{
  // G: solid(x,z,r) water(x,z) other(x,z,road) roof(x,z) ready() road(x,z,max,ok) next(road,i) seen(x,z) y(x,z); o: make(look) -> person, quality 0..2
  constructor(scene,G,o={}){this.scene=scene;this.G=G;Object.assign(this,{quality:1,share:1,make:null},o);this.t=0;this.all=[];this.peds=[];this.ways=new Map();this.cast=[];this.spare=[];this.making=0;this.obs=[];this.extra=[];this.c={x:1e9,z:0};this.made=0;this.cap=1e9;this.short=0;this.h0=-1;this.stats={};this.onRoad=[];
    this.kinds=[9,24,30][this.quality];if(scene){this.fig=new Figures(this.nLooks,[40,96,120][this.quality],this.quality?640:380);this.things=new Things(26);scene.add(this.fig.mesh,this.things.root)}}
  get nLooks(){return this.kinds}
  get maxBody(){return[6,15,20][this.quality]}
  way(r,sd){let w=this.ways.get(r);if(!w)this.ways.set(r,w={});return w[sd]??=new Way(this,r,sd)}
  // ---------- looks: people who live in this part of town. Each has a full body (made once, used again) and a far copy ----------
  async addLook(){if(this.casting||!this.make)return;this.casting=1;try{const i=this.cast.length<this.nLooks?this.cast.length:this.cast.findIndex(c=>!c.used&&c.age<this.t-240);if(i<0)return;
      const u=rand(),e=u<.42?'c':u<.82?'m':'i',have=(g,a)=>this.cast.filter(c=>c&&c.look.g==g&&c.look.a==a).length;let L=CAST_LIST.filter(c=>!['chef','clinic','work'].includes(c.outfit)&&c.e==e);const g=have('f','y')+have('f','m')+have('f','o')<=have('m','y')+have('m','m')+have('m','o')?'f':'m',old=have('m','o')+have('f','o')<this.cast.length*.26,l1=L.filter(c=>c.g==g&&(old?c.a=='o':c.a!='o'));if(l1.length)L=l1;
      const look=fresh({...one(L),wear:1,hue:0,cloth:one([0x3f7a7c,0x7c4a63,0x5a6f9a,0xa86b4a,0x59764a,0x8f3d3d]),tud:one([0xd9c7b8,0x35424d,0xc9a7a0,0xe9e2d5,0x6d8f8a])}),t0=performance.now(),P=await this.make(look),t1=performance.now();if(this.fig)await this.fig.bake(P,i);const t2=performance.now(),old1=this.cast[i];if(old1)for(const q of old1.free)this.bin(q);const c=this.cast[i]={i,look,used:0,age:this.t,free:[],last:-99,ok:1,pend:1};(this.cost??=[]).push([t1-t0,t2-t1]);if(this.cost.length>40)this.cost.shift();const k=this.cost.at(-1),pr=Promise.resolve(this.prep?.(P.root)).finally(()=>{c.pend=0;c.free.push(P);k[2]=performance.now()-t2});if(i>3)await pr}catch(e){console.warn('crowd look',e.message);this.cast.length<4&&(this.fails=(this.fails||0)+1)}finally{this.casting=0}}
  // the first looks and the first people while the screen is still covered: a street is never empty when it opens. The far copy is enough to walk, the full body follows
  async stock(n,ms){const t=performance.now();n=min(n,this.nLooks);while(this.cast.length<n&&performance.now()-t<ms&&!(this.fails>3)){if(this.casting)await new Promise(r=>setTimeout(r,15));else await this.addLook()}return this.cast.length>=n}
  async fill(step,ms=500){const t=performance.now();do{step();await new Promise(r=>setTimeout(r,0))}while(!this.filled&&this.cast.length>1&&performance.now()-t<ms)}
  bin(P){P.root.removeFromParent();P.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose?.()})}
  pick(w,g,hint){const near=new Set();for(const a of this.all)if(hypot(a.o.x-hint.x,a.o.z-hint.z)<45)near.add(a.c);let L=this.cast.filter(c=>c&&c.ok&&w.who(c.look)&&(!g||c.look.g==g));if(!L.length)L=this.cast.filter(c=>c&&c.ok&&(!g||c.look.g==g));if(!L.length)L=this.cast.filter(c=>c&&c.ok);const s=c=>(near.has(c)?6:0)+c.used*2-min(3,(this.t-c.last)*.05)+rand()*2;return L.sort((a,b)=>s(a)-s(b))[0]}
  // ---------- people come and go ----------
  want(h,we,rain){const d=max(density(this.c.x,this.c.z,h,we),h>1&&h<5.5?.15:.4);return min([24,64,80][this.quality],this.fig?this.fig.cap-4:99,round(this.share*[.45,1,1.2][this.quality]*(rain>.3?.6:1)*7.6*d**.92))}
  spot(near,any){const{G,c}=this;for(let q=0;q<(any?14:5);q++){const a=rand()*6.283,d=any?6+rand()**1.15*(near||76):24+rand()*56,x=c.x+sin(a)*d,z=c.z+cos(a)*d,r=G.road(x,z,30,r=>r.c>1&&r.c<12);if(!r)continue;const w=this.way(r.r,rand()<.5?1:-1);if(w.n<8)continue;const p=r.r.p,i=r.i,ux=p[2*i+2]-p[2*i],uz=p[2*i+3]-p[2*i+1],t=clamp(((x-p[2*i])*ux+(z-p[2*i+1])*uz)/(ux*ux+uz*uz||1),0,1),k=clamp(round((w.A[i]+(w.A[i+1]-w.A[i])*t)/STEP),1,w.n-2),s=w.at(k),L=[];for(let j=0;j<NJ;j++)if(s.m>>j&1&&!(s.X>>j&1))L.push(j);if(L.length<2)continue;
      const j=one(L),o=w.off(j);const X=s.x+s.nx*o,Z=s.z+s.nz*o,D=hypot(X-c.x,Z-c.z);if(D<(any?4:16)||D>94)continue;if(this.obs.some(b=>hypot(b.x-X,b.z-Z)<b.r+.7))continue;if(!any&&D<150&&G.seen(X,Z))continue;if(any&&this.cam&&hypot(X-this.cam.x,Z-this.cam.z)<5)continue;const dn=density(X,Z,this.h,this.we),d0=density(c.x,c.z,this.h,this.we);if(rand()>clamp(dn/(d0||.1),.12,1))continue;return{w,k,j,x:X,z:Z}}return null}
  spawn(any){const S=this.spot(0,any);if(!S)return 0;const kind=areaKind(S.x,S.z);let sum=0;const W=WHO.map(w=>{const v=max(0,w.w(this.h,kind,this.we));sum+=v;return v});let u=rand()*sum,w=WHO[6];for(let i=0;i<W.length;i++)if((u-=W[i])<=0){w=WHO[i];break}
    if(this.rain>.3&&w.id=='jog')w=WHO[6];const n=min(w.n(this.h),max(1,this.cast.length>>1)),dir=rand()<.5?1:-1,v=w.v*(.9+rand()*.2);let lead=null;for(let q=0;q<n;q++){const g=w.pair?q?'f':'m':w.fam?q==0?'m':q==1?'f':null:null,c=this.pick(w,g,S);if(!c)break;const a=this.person(c,w,S.x,S.z);a.v0=v*(c.look.a=='o'?.86:1);a.dir=dir;
      if(!lead){lead=a;a.way=S.w;a.a=S.k*STEP;a.off=S.w.off(S.j);a.pj=S.j;a.mem=[];const A=S.w.at(S.k),B=S.w.at(S.k+dir);a.yaw=atan2(B.x-A.x,B.z-A.z)}else{a.lead=lead;a.slot=lead.mem.push(a);a.yaw=lead.yaw;const f=a.slot*.75;let X=S.x-sin(a.yaw)*f,Z=S.z-cos(a.yaw)*f;if(this.G.solid(X,Z,.27)){X=S.x-sin(a.yaw)*.4*a.slot;Z=S.z-cos(a.yaw)*.4*a.slot;if(this.G.solid(X,Z,.2)){a.lead=null;lead.mem.pop();this.drop(a);continue}}a.o.x=X;a.o.z=Z}
      a.v=a.v0*.95;if(lead!==a)a.v0=lead.v0*1.12}return n}
  person(c,w,x,z){const a={id:uid++,c,w,o:{x,z},yaw:0,v:0,v0:1.2,dir:1,mode:'way',path:null,act:null,next:6+rand()*25,ph:rand()*8,it:null,hex:0xffffff,P:null,wait:0,stuck:0,q:null,tr:[],born:this.t,lk:0};c.used++;c.last=this.t;for(const[k,p,h0,h1]of w.it)if(this.h>=h0&&this.h<h1&&rand()<p){a.it=k;break}
    a.hex=a.it=='umbrella'?one([0x20242c,0x2a4a7a,0x7a2f4a,0x3f6a4f,0xc9b48a]):a.it=='bag'?one([0xf0eeea,0xc23a3a,0x3a62b0,0xe8b0b8]):a.it=='tote'?one([0x3a3230,0xc9b99a,0x6a4634,0x24303f]):a.it=='towel'?one([0xe9e4d8,0x9fc4d4,0xe8c0c0]):0xffffff;a.umb=rand()<(c.look.g=='f'?.6:.38);this.all.push(a);return a}
  drop(a){const i=this.all.indexOf(a);if(i>=0)this.all.splice(i,1);a.c.used--;a.c.last=this.t;this.unbody(a);if(a.mem?.length){const[h,...rest]=a.mem;h.lead=null;h.slot=0;h.mem=rest;rest.forEach((m,i)=>{m.lead=h;m.slot=i+1});this.join(h,1)}else if(a.lead){const m=a.lead.mem;m.splice(m.indexOf(a),1);m.forEach((q,i)=>q.slot=i+1)}}
  unbody(a){const P=a.P;if(!P)return;a.P=null;const i=this.peds.indexOf(P);if(i>=0)this.peds.splice(i,1);P.root.visible=false;P.root.removeFromParent();P.over=null;P.stop=0;P.agent=null;P.wx=null;P.eye=null;if(a.c.ok&&this.cast[a.c.i]===a.c&&a.c.free.length<1)a.c.free.push(P);else this.bin(P)}
  async body(a){this.making++;try{const P=a.c.free.pop()||await this.make(a.c.look).then(async P=>{await this.prep?.(P.root);return P});if(!this.all.includes(a)||a.P){a.c.free.length<1?a.c.free.push(P):this.bin(P);return}P.who=a.c.look;P.agent=a;P.o=a.o;P.fy=undefined;P.lx=1e9;P.jt=0;P.wx=this.rain>.05&&a.umb?{k:'umb',o:1,t:0}:null;P.stop=0;P.pose='idle';P.root.visible=false;P.nf=0;P.acc=0;P.sp=a.v;a.P=P;a.show=0;this.scene?.add(P.root)}catch(e){console.warn('crowd body',e.message)}finally{this.making--}}
  clear(){for(const a of[...this.all]){a.mem=null;a.lead=null;this.drop(a)}this.all.length=0}
  // js/more/acts.js takes a person out of the list (a friend for a dance, a game) and puts them back later: let go of them, and take them in again
  lent(){for(const a of[...this.all])if(a.inP&&a.P&&!this.peds.includes(a.P)){const P=a.P;a.P=null;P.agent=null;P.cast=a.c;P.o={x:a.o.x,z:a.o.z};this.drop(a)}
    for(const P of this.peds)if(!P.agent&&(!P.rec||P.rec.made)&&P.o){const c=P.cast||this.cast.find(c=>c?.ok);if(!c)continue;const a=this.person(c,WHO[6],P.o.x,P.o.z);a.P=P;a.o=P.o;a.yaw=P.root.rotation.y;a.inP=1;P.agent=a}}
  // ---------- walking ----------
  // puts somebody back on the nearest footway
  join(a,go){if(!go&&!a.esc&&this.G.lane(a.o.x,a.o.z)){a.esc=this.offRoad(a);if(a.esc){a.mode='way';a.way=null;a.path=null;return true}}this.short=0;const r=this.G.road(a.o.x,a.o.z,30,r=>r.c>1&&r.c<12);a.way=null;a.path=null;if(!r)return false;const p=r.r.p,i=r.i,ux=p[2*i+2]-p[2*i],uz=p[2*i+3]-p[2*i+1],dx=a.o.x-p[2*i],dz=a.o.z-p[2*i+1],t=clamp((dx*ux+dz*uz)/(ux*ux+uz*uz||1),0,1),sd=dx*uz-dz*ux>=0?1:-1,w=this.way(r.r,sd),k0=clamp(round((w.A[i]+(w.A[i+1]-w.A[i])*t)/STEP),0,w.n-1);let b=null,m=9;for(let e=-3;e<=3;e++){const k=k0+e;if(k<0||k>=w.n)continue;const s=w.at(k);for(let j=0;j<NJ;j++)if(s.m>>j&1&&!(s.X>>j&1)){const o=w.off(j),d=hypot(s.x+s.nx*o-a.o.x,s.z+s.nz*o-a.o.z);if(d<m){m=d;b=[k,j,s.x+s.nx*o,s.z+s.nz*o]}}}if(this.short){a.mode='way';a.way=null;return null}if(!b)return false;this.go(a,b[2],b[3],{way:w,k:b[0],j:b[1],dir:a.dir});return true}
  go(a,x,z,then,road){a.mode='go';a.q={x,z,then,road,t:0};a.path=null}
  land(a){const{way:w,k,j,dir}=a.q.then;a.mode='way';a.way=w;a.a=clamp(k*STEP,0,w.len);a.off=w.off(j);a.pj=j;a.dir=dir;a.path=null;a.q=null;a.stuck=0;a.turned=this.t}
  // the cheapest line over the next metres
  plan(a){const w=a.way,k0=clamp(round(a.a/STEP),0,w.n-1),jf=(a.off-w.o0)/DJ,obs=[],v=max(.6,a.v0);for(const b of this.obs){if(b.a===a||b.a&&(b.a.lead===a||a.lead&&b.a===a.lead))continue;const d=hypot(b.x-a.o.x,b.z-a.o.z);if(d<9+b.r)obs.push(b)}
    const covW=this.rain>.25&&a.it!='umbrella'?1.6:this.h>10.5&&this.h<16.5?.35:0;let n=0;cost.fill(BIG);
    for(let m=1;m<=LOOK;m++){const k=k0+a.dir*m;if(k<0||k>=w.n)break;const s=w.at(k),tm=m*STEP/v;nxt.fill(BIG);let any=false;for(let j=0;j<NJ;j++){if(!(s.m>>j&1))continue;let c=abs(j-a.pj)*.10;const on=s.X>>j&1;if(on)c+=.5;else if(!w.foot&&j<2)c+=w.edge*(j?.6:1.5);if(!(s.m>>(j-1)&1)&&j>2||!(s.m>>(j+1)&1))c+=.22;if(covW&&!(s.cov>>j&1))c+=covW;
        const o=w.off(j),x=s.x+s.nx*o,z=s.z+s.nz*o;for(const b of obs){const bx=b.x+b.vx*tm,bz=b.z+b.vz*tm,d=hypot(bx-x,bz-z)-b.r;if(d<.34)c+=b.a||b.vx||b.vz?9:60;else if(d<.75)c+=(b.a?1.4:.8)}
        let bc=BIG,bi=-1;if(m==1){const e=abs(j-jf);if(e<=1.6){bc=e*.3;bi=0}else if(e<4){bc=e*2;bi=0}}else for(let q=-2;q<=2;q++){const i=j+q;if(i<0||i>=NJ||cost[i]>=BIG)continue;const e=cost[i]+abs(q)*(abs(q)>1?1.1:.28)*(on?5:1);if(e<bc){bc=e;bi=i}}
        if(bi<0)continue;any=true;nxt[j]=bc+c;from[m][j]=bi}
      if(!any)break;cost.set(nxt);n=m}
    a.pl=this.t;if(!n){a.path=null;return 0}let j=0;for(let i=1;i<NJ;i++)if(cost[i]<cost[j])j=i;const c=cost[j];const p=new Array(n);for(let m=n;m>0;m--){p[m-1]=j;j=from[m][j]}a.path=p;a.k0=k0;a.pc=c;return n}
  turn(a){if(this.G.lane(a.o.x,a.o.z)){a.esc=this.offRoad(a);if(a.esc)return}a.dir*=-1;a.path=null;a.turns=(a.turns||0)+1;a.turned=this.t}
  // is a gap in the traffic long enough to walk from a to b?
  gap(x0,z0,x1,z1){const mx=(x0+x1)/2,mz=(z0+z1)/2,half=hypot(x1-x0,z1-z0)/2+1.4,T0=half*2/1.5+1;for(const c of this.cars||[]){const v=abs(c.v||0);if(v<.35)continue;const s=Math.sign(c.v)||1,fx=sin(c.yaw)*s,fz=cos(c.yaw)*s,dx=mx-c.x,dz=mz-c.z,f=dx*fx+dz*fz,l=abs(dx*fz-dz*fx);if(f>-half&&f<v*T0+(c.len||4)/2+half&&l<half+1)return false}return true}
  // the end of a street: round the corner, across, or back
  corner(a,i,force){const w=a.way,r=w.r,L=[],G=this.G,p=r.p,vx=p[2*i],vz=p[2*i+1];for(const[r2,i2]of G.next(r,i)){if(r2.c<2||r2.c>11||r2.c==12)continue;for(const d of[1,-1]){if(i2+d<0||i2+d>=r2.p.length/2||r2===r&&d==-a.dir)continue;for(const sd of[1,-1]){const q=this.way(r2,sd),kv=round(q.A[i2]/STEP);if(q===w&&d==a.dir&&!force)continue;
          for(let m=1;m<19;m++){const k=kv+d*m;if(k<0||k>=q.n)break;const s=q.at(k);let bj=-1,bd=99;for(let j=0;j<NJ;j++)if(s.m>>j&1&&!(s.X>>j&1)&&abs(j-a.pj)<bd){bd=abs(j-a.pj);bj=j}if(bj<0)continue;const o=q.off(bj),x=s.x+s.nx*o,z=s.z+s.nz*o,D=hypot(x-a.o.x,z-a.o.z);if(D>27)break;const c=this.line(a.o.x,a.o.z,x,z);if(!c)continue;L.push({w:(c.road?.4:1)*(a.lastX&&this.t-a.lastX[2]<40&&hypot(a.lastX[0]-x,a.lastX[1]-z)<5?.03:1)*(r2.n&&r2.n==r.n?1.7:1)*(r2.c<4?.7:r2.c>8?.8:1)*(r2===r?.6:1)/(1+D/22),q,k,j:bj,d,x,z,c,D});break}}}}
    if(this.short||!L.length)return false;let u=rand()*L.reduce((s,q)=>s+q.w,0),b=L[0];for(b of L)if((u-=b.w)<=0)break;this.go(a,b.x,b.z,{way:b.q,k:b.k,j:b.j,dir:b.d},b.c.road?b.c:0);return true}
  // straight line free of walls? also the piece of it that lies on a carriageway
  line(x0,z0,x1,z1){const D=hypot(x1-x0,z1-z0),n=max(1,Math.ceil(D/.4)),dx=(x1-x0)/(D||1),dz=(z1-z0)/(D||1);let a=null,b=null,w=0,k=0;for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;if(this.G.solid(x,z,.27))return null;const q=this.G.lane(x,z);if(q){if(!a){a=[x,z];const[r,m]=q,ux=r.p[2*m+2]-r.p[2*m],uz=r.p[2*m+3]-r.p[2*m+1];k=abs(ux*dx+uz*dz)/(hypot(ux,uz)||1)}b=[x,z];w=max(w,q[0].w)}}
    if(a){const L=hypot(b[0]-a[0],b[1]-a[1]);if(L>.9&&(k>.6||L>w*2.5+.8))return null}return{road:a?1:0,a,b}}
  // whoever stands on a carriageway and does not cross it goes to the nearest free place beside it
  offRoad(a){const{G}=this;let best=null,m=1e9;for(let r=.6;r<9&&!best;r+=.6)for(let i=0;i<16;i++){const h=i*PI/8+r,x=a.o.x+sin(h)*r,z=a.o.z+cos(h)*r;if(G.solid(x,z,.27)||G.lane(x,z,-.12))continue;let c=0;for(let q=.3;q<r;q+=.3)if(G.solid(a.o.x+sin(h)*q,a.o.z+cos(h)*q,.26)){c=1;break}if(c)continue;for(const b of this.obs)if(b.a!==a&&hypot(b.x-x,b.z-z)<b.r+.3)c+=1;if(c<m){m=c;best=[x,z,0]}}return best}
  // short steps toward a point, round people and things
  steer(a,tx,tz,v,dt,ends){const o=a.o,dx=tx-o.x,dz=tz-o.z,D=hypot(dx,dz);a.sT=(a.sT||0)-dt;if(a.sT<=0||a.h==null){a.sT=.16+rand()*.06;const h0=atan2(dx,dz),keep=!a.cross&&!this.G.lane(o.x,o.z);let bc=1e9,bh=h0;const L=min(.62,D);for(const e of[0,.35,-.35,.75,-.75,1.25,-1.25,1.9,-1.9]){const h=h0+e,x=o.x+sin(h)*L,z=o.z+cos(h)*L;let c=abs(e)*1.1+(e>0?.05:0)+(a.h!=null?abs(wrap(h-a.h))*.35:0);if(this.G.solid(x,z,.25))c+=40;else if(keep&&this.G.lane(x,z))c+=2.2;for(const b of this.obs){if(b.a===a)continue;const d=hypot(b.x+b.vx*.35-x,b.z+b.vz*.35-z)-b.r,d1=hypot(b.x-o.x,b.z-o.z)-b.r;if(d<.30&&d<d1)c+=b.a&&(b.a.lead===a||b.a===a.lead||b.a.lead&&b.a.lead===a.lead)?1.2:9;else if(d<.6&&d<d1)c+=.8}if(c<bc){bc=c;bh=h}}a.h=bh;a.hc=bc}
    const go=a.hc>=8.5?0:v*(abs(wrap(a.h-a.yaw))>1.3?.35:1);this.pace(a,go,dt);if(a.v<.02)return D;const st=min(a.v*dt,ends?D:9),x=o.x+sin(a.h)*st,z=o.z+cos(a.h)*st;if(!this.G.solid(x,z,.21)){o.x=x;o.z=z}else{a.v*=.5;a.sT=0;a.bump=(a.bump||0)+dt}this.face(a,a.h,dt,5);return D}
  pace(a,v,dt){a.v+=clamp(v-a.v,-3.2*dt,2.2*dt);if(a.v<0)a.v=0}
  face(a,h,dt,k=4){a.yaw+=clamp(wrap(h-a.yaw)*min(1,dt*k),-3.4*dt,3.4*dt)}
  // ---------- things people stop for ----------
  stop(a,kind){const w=a.way;if(!w||a.mem?.some(m=>hypot(m.o.x-a.o.x,m.o.z-a.o.z)>4))return;const s=w.at(clamp(round(a.a/STEP),0,w.n-1));if(s.X>>clamp(round((a.off-w.o0)/DJ),0,NJ-1)&1)return;const T={text:[7,18],phone:[10,24],shop:[6,16],look:[4,9],wait:[8,20],talk:[10,26],photo:[7,14]}[kind];a.act={kind,t:T[0]+rand()*(T[1]-T[0]),out:atan2(s.nx,s.nz)};a.next=a.act.t+14+rand()*50}
  // pose and direction while standing
  stand(a,dt){const k=a.act?.kind,L=a.lead||a,g=[L,...(L.mem||[])];let pose='idle',h=null;
    if(k=='text'||k=='phone')pose=a===L?k:'wait';else if(k=='look'||k=='wait')pose=k;else if(k=='shop'){pose='look';h=L.act.out}else if(k=='photo'){pose=a===L?'text':'idle';if(a===L&&g[1])h=atan2(g[1].o.x-a.o.x,g[1].o.z-a.o.z)}
    if(g.length>1&&k!='shop'&&k!='wait'&&!(k=='photo'&&a===L)){let x=0,z=0;for(const q of g){x+=q.o.x/g.length;z+=q.o.z/g.length}h=k=='photo'?atan2(L.o.x-a.o.x,L.o.z-a.o.z):atan2(x-a.o.x,z-a.o.z);if(k!='photo'&&!(a===L&&(k=='text'||k=='phone')))pose=this.says(L)===a?'talk':'listen'}
    if(a.meet){h=atan2(a.meet.o.x-a.o.x,a.meet.o.z-a.o.z);pose=(floor(this.t/4.2+min(a.id,a.meet.id))&1)==(a.id<a.meet.id?1:0)?'talk':'listen'}
    if(h!=null)this.face(a,h,dt,3);return pose}
  // whose turn it is to speak in a group
  says(L){const g=[L,...(L.mem||[])];if(!(L.sayT>this.t)){L.sayT=this.t+2.2+rand()*4.5;const c=g.filter(q=>q!==L.say);L.say=rand()<.16?null:one(c.length?c:g)}return L.say}
  // ---------- one person, one moment ----------
  move(a,dt){const P=a.P,held=P&&(P.stop>0||P.talking);if(held){if(!P.talking&&P.stop<90)P.stop-=dt;a.v=0;if(P.root)a.yaw=P.root.rotation.y;a.pose=null;if(!(P.stop>0)&&!P.talking){P.stop=0;P.pose='idle'}return}
    a.pose='idle';if(P?.jt>0){P.jt-=dt;const v=min(3.3,hypot(P.jx,P.jz)),q=v/(hypot(P.jx,P.jz)||1);this.pace(a,v,dt);const x=a.o.x+P.jx*q*dt,z=a.o.z+P.jz*q*dt;if(!this.G.solid(x,z,.22)){a.o.x=x;a.o.z=z}else this.G.push?.(a.o,.22);a.yaw=P.root.rotation.y;a.off_=1;a.act=null;return}
    // something was put where somebody stands: aside, at walking pace
    if((a.id+this.fr)%12==0&&this.G.push){const q={x:a.o.x,z:a.o.z};if(this.G.push(q,.19)){q.x=a.o.x;q.z=a.o.z;this.G.push(q,.25)}const d=hypot(q.x-a.o.x,q.z-a.o.z),k=min(1,1.2*dt*12/(d||1));if(d>.01&&d<4){a.sx=(q.x-a.o.x)*k/12;a.sz=(q.z-a.o.z)*k/12;a.sn=12}}
    if(a.sn>0){a.sn--;a.o.x+=a.sx;a.o.z+=a.sz;a.off_=1;return}
    // out of the way of a car
    const car=this.dodge(a);if(car){const x=a.o.x+car[0]*2.6*dt,z=a.o.z+car[1]*2.6*dt;this.pace(a,2.6,dt*3);if(!this.G.solid(x,z,.24)){a.o.x=x;a.o.z=z}this.face(a,atan2(car[0],car[1]),dt,9);a.off_=1;a.act=null;return}
    if(a.off_&&!a.lead){a.off_=0;if(a.mode=='way'){if(this.join(a)===false)a.lost=1;return}}
    if(a.esc){a.esc[2]+=dt;a.act=null;const ex=a.esc[0]-a.o.x,ez=a.esc[1]-a.o.z,D=hypot(ex,ez),h=atan2(ex,ez);this.face(a,h,dt,7);this.pace(a,abs(wrap(h-a.yaw))>1.4?.3:1.35,dt);const st=min(D,a.v*dt),X=a.o.x+sin(h)*st,Z=a.o.z+cos(h)*st;if(this.G.solid(X,Z,.2)&&!this.G.solid(a.o.x,a.o.z,.2))a.esc[2]=9;else{a.o.x=X;a.o.z=Z}if(D<.2||a.esc[2]>8||a.esc[2]>.3&&!this.G.lane(a.o.x,a.o.z,-.12)){a.esc=null;a.rs=0;if(!a.lead)a.off_=1;else a.xd=a.lead.xing}a.cross=1;return}
    if((a.id+this.fr)%5==0){const on=this.G.lane(a.o.x,a.o.z);a.rs=on?(a.rs||0)+5*dt*(a.v>.35&&(a.cross||a.lead||a.mode=='go')?.1:1):0;if(a.rs>.9){a.esc=this.offRoad(a);a.rs=0;if(a.esc){if(a.meet){a.meet.meet=null;a.meet=null}return}}}
    if(a.meet){a.meetT-=dt;this.pace(a,0,dt);a.pose=this.stand(a,dt);if(a.meetT<=0||!this.all.includes(a.meet)){if(a.meet.meet===a)a.meet.meet=null;a.meet=null;a.next=max(a.next,20)}return}
    if(a.lead)return this.follow(a,dt);
    if(a.mem?.length&&!(a.tr[0]&&hypot(a.tr[0][0]-a.o.x,a.tr[0][1]-a.o.z)<.3)){a.tr.unshift([a.o.x,a.o.z]);if(a.tr.length>24)a.tr.pop()}
    if(a.act){a.act.t-=dt;this.pace(a,0,dt);a.pose=a.v<.25?this.stand(a,dt):'idle';if(a.act.t<=0){a.act=null;a.path=null}if(a.v>.05&&a.mode=='way')this.along(a,dt);return}
    let v=a.v0*(this.rain>.3&&a.it!='umbrella'?1.45:1);if(a.mem?.length){const far=max(...a.mem.map(m=>hypot(m.o.x-a.o.x,m.o.z-a.o.z)));if(far>2.6)v*=max(.25,1-(far-2.6)*.4)}
    if(a.mode=='go'){const q=a.q;if(!q){if(this.join(a)===false)a.lost=1;return}q.t+=dt;
      if(q.road&&!q.ok){const e=q.road.a,D=hypot(e[0]-a.o.x,e[1]-a.o.z);if(D>.75){this.steer(a,e[0],e[1],D<1.4?min(v,.8):v,dt);if(q.t>25)a.lost=1;return}this.pace(a,0,dt);a.pose='look';this.face(a,atan2(q.x-a.o.x,q.z-a.o.z),dt);q.w=(q.w||0)+dt;if(q.w>.5)a.lastX=[a.o.x,a.o.z,this.t];if(q.w>.5&&this.gap(q.road.a[0],q.road.a[1],q.road.b[0],q.road.b[1])||q.w>26){q.ok=1;const{a:A,b:B}=q.road,l=hypot(B[0]-A[0],B[1]-A[1])||1,u=(B[0]-A[0])/l,v=(B[1]-A[1])/l;a.xing={k:q,a:[A[0]-u*.4,A[1]-v*.4],b:[B[0]+u*.6,B[1]+v*.6]}}return}
      if(q.ok){v=max(v,1.35);a.cross=1}const D=this.steer(a,q.x,q.z,v,dt,1);if(D<.12||D<.3&&a.v<.1){a.cross=0;if(q.then)this.land(a);else{a.mode='way';a.q=null}return}
      a.stuck=a.v<.1?a.stuck+dt:max(0,a.stuck-dt);if(a.stuck>5||q.t>40){a.stuck=0;a.cross=0;a.tries=(a.tries||0)+1;if(a.tries>3||this.join(a)===false)a.lost=1}return}
    // on a footway
    const w=a.way;if(!w){if(this.join(a)===false)a.lost=1;return}a.next-=dt;if(a.next<0&&a.path){a.next=12+rand()*40;const k=a.w.stop;if(k.length&&this.rain<.3)this.stop(a,one(k))}
    if(this.rain>.4&&!a.P&&!a.umb&&a.it!='umbrella'&&!a.act){const s=w.at(clamp(round(a.a/STEP),0,w.n-1));if(s.cov>>clamp(round((a.off-w.o0)/DJ),0,NJ-1)&1&&!(a.dry>this.t)){a.act={kind:'wait',t:15+rand()*25,out:atan2(-s.nx,-s.nz)};a.dry=this.t+70;return}}
    const k=round(a.a/STEP);if(!a.path||k!=a.k0||this.t-a.pl>.7){this.short=0;const n=this.plan(a);if(this.short&&n<4){a.path=null;this.pace(a,0,dt*.5);return}const end=a.dir>0?w.len-a.a:a.a;
      // a street that joins here
      const J=w.joins??=(()=>{const o=new Map();for(let i=0;i<w.A.length;i++)if(this.G.next(w.r,i).some(([r])=>r!==w.r&&r.c>1&&r.c<12))o.set(round(w.A[i]/STEP),i);return o})();const ji=J.get(k+a.dir*3)??J.get(k+a.dir*4);if(ji!=null&&a.ji!=ji){a.ji=ji;if(ji>0&&ji<w.A.length-1&&rand()<.34&&this.corner(a,ji,1))return;if(this.short)a.ji=null}
      if(end<4&&n*STEP<4||!n){const i=a.dir>0?w.A.length-1:0;if(end<14){this.short=0;if(this.corner(a,i))return;if(this.short){this.pace(a,0,dt*.5);return}}if(!n||end<1.2){if((a.turns||0)>3&&this.t-a.turned<9){a.lost=1;return}this.turn(a);return}}
      else if(n<4&&a.pc<BIG){if((a.turns||0)>5&&this.t-a.turned<9)a.lost=1;else if(n<3){this.turn(a);return}}
      if(this.t-(a.turned||0)>25)a.turns=0}
    if(!a.path)return;
    // the mouth of a side street: look first
    const s1=w.at(clamp(a.k0+a.dir*2,0,w.n-1)),j1=a.path[min(1,a.path.length-1)],s0=w.at(clamp(a.k0,0,w.n-1)),j0=clamp(round((a.off-w.o0)/DJ),0,NJ-1),onNow=s0.X>>j0&1;a.cross=onNow;if(!onNow&&s1.X>>j1&1){let e=2,land=0;while(e<30){const k2=a.k0+a.dir*e;if(k2<0||k2>=w.n)break;const q=w.at(k2);if(!(q.X>>j1&1)){land=q.m>>j1&1;break}e++}
      // no pavement on the other side along this line: look for another way from here
      if(!land){if(this.short){this.pace(a,0,dt);return}if(this.t-(a.noL||-9)>4){a.noL=this.t;const i=a.dir>0?w.seg(a.a)+1:w.seg(a.a);if(this.corner(a,i,1))return}this.pace(a,0,dt);this.turn(a);return}w.pos((a.k0+a.dir*2)*STEP,w.off(j1),P0);w.pos((a.k0+a.dir*e)*STEP,w.off(j1),P1);if(!this.gap(P0.x,P0.z,P1.x,P1.z)&&(a.wait+=dt)<22){this.pace(a,0,dt);a.pose='look';if(a.v>.05)this.along(a,dt);return}const ke=a.k0+a.dir*e;a.lastX=[a.o.x,a.o.z,this.t];if(a.mem?.length&&a.xing?.k!==ke){w.pos((a.k0+a.dir)*STEP,w.off(j1),P0);a.xing={k:ke,a:[P0.x,P0.z],b:[P1.x,P1.z]}}}else a.wait=0;
    // somebody close ahead: keep behind, never through
    if(onNow)v=max(v,1.35);v=this.behind(a,v);this.pace(a,v,dt);this.along(a,dt);if(a.v<.12){a.stuck+=dt;if(a.stuck>2.2){a.stuck=0;if(a.id%2||rand()<.4)this.turn(a);else a.pj=clamp(a.pj+one([-3,3]),0,NJ-1);a.path=null}}else a.stuck=max(0,a.stuck-dt*2)}
  behind(a,v){const sx=sin(a.yaw),cz=cos(a.yaw);for(const b of this.obs){if(b.a===a||b.a&&b.a.lead===a)continue;const dx=b.x-a.o.x,dz=b.z-a.o.z,f=dx*sx+dz*cz,l=abs(dx*cz-dz*sx),g=f-b.r-.24;if(f<=0||l>b.r+.22||g>1)continue;const bv=max(0,b.vx*sx+b.vz*cz);v=min(v,bv*.95+max(0,g-.12)*1.6)}return v}
  // the step along the planned line; the speed over the ground is exactly a.v
  along(a,dt){const w=a.way,p=a.path;if(!p||a.v<.004)return;const e=a.dir,k=a.k0,nk=clamp(k+e,0,w.n-1);let j=p[0],rem=(nk*STEP-a.a)*e;if(rem<.05&&p.length>1){j=p[1];rem=(clamp(k+2*e,0,w.n-1)*STEP-a.a)*e}rem=max(.12,rem);const to=w.off(j),sl=clamp((to-a.off)/rem,-1.1,1.1);
    w.pos(a.a,a.off,P0);w.pos(a.a+e*.1,a.off+sl*.1,P1);const g=max(.35,hypot(P1.x-P0.x,P1.z-P0.z)/.1),da=min(a.v*dt/g,.5),x0=a.o.x,z0=a.o.z;a.a=clamp(a.a+e*da,0,w.len);a.off+=sl*da;w.pos(a.a,a.off,P1);let dx=P1.x-x0,dz=P1.z-z0;const d=hypot(dx,dz),cap=max(a.v,.2)*dt*1.25+.002;if(d>cap){dx*=cap/d;dz*=cap/d}if(this.G.solid(x0+dx,z0+dz,.2)&&!this.G.solid(x0,z0,.2)){a.v=0;a.path=null;a.stuck+=.4;this.reset(a);return}a.o.x=x0+dx;a.o.z=z0+dz;if(d>1e-4)this.face(a,atan2(dx,dz),dt,6);if(d>1.2){a.mode='go';a.q=null}}
  // way and offset from where the body really is
  reset(a){const w=a.way,m=w.at(clamp(round(a.a/STEP),0,w.n-1));a.off=(a.o.x-m.x)*m.nx+(a.o.z-m.z)*m.nz}
  follow(a,dt){const L=a.lead;const sx=sin(L.yaw),cz=cos(L.yaw),i=a.slot,sd=i%2?1:-1;if(L.act&&L.v<.3||L.meet||L.P&&(L.P.stop>0||L.P.talking)){// a loose circle
      const n=L.mem.length+1,ph=L.act?.kind=='photo'?0:L.yaw+(i/n)*2*PI,r=L.act?.kind=='photo'?1.9+.0*i:.62+n*.07;if(!a.cp||a.cl!==L.act){a.cl=L.act;a.cp=null;for(const e of[0,.5,-.5,1,-1,1.6,-1.6,2.4,PI]){const h=(L.act?.kind=='photo'?L.yaw+(i-1)*.36:ph)+e,x=L.o.x+sin(h)*r,z=L.o.z+cos(h)*r;if(!this.G.solid(x,z,.27)&&!this.G.lane(x,z)&&!L.mem.some(m=>m!==a&&m.cp&&hypot(m.cp[0]-x,m.cp[1]-z)<.55)){a.cp=[x,z];break}}a.cp??=[a.o.x,a.o.z]}
      const D=hypot(a.cp[0]-a.o.x,a.cp[1]-a.o.z);if(D>.22&&(a.settle=(a.settle||0)+dt)<7){this.steer(a,a.cp[0],a.cp[1],min(1,D*1.6),dt,1);return}this.pace(a,0,dt);a.pose=L.act||L.meet?this.stand(a,dt):'wait';if(!L.act)this.face(a,atan2(L.o.x-a.o.x,L.o.z-a.o.z),dt,3);return}
    a.cp=null;a.settle=0;
    // beside the leader where there is room, else behind in the leader's steps
    let row=floor((i-1)/2),x,z,ok=false;if(i==1&&!(L.narrow>this.t)){for(const s of a.sd?[a.sd,-a.sd]:[sd,-sd]){x=L.o.x+cz*s*.62-sx*.12;z=L.o.z-sx*s*.62-cz*.12;if(!this.G.solid(x,z,.27)&&!this.G.solid(x+sx*.9,z+cz*.9,.27)&&!this.G.lane(x,z)&&!this.obs.some(b=>b.a!==a&&b.a!==L&&hypot(b.x-x-sx*.6,b.z-z-cz*.6)<b.r+.35)){ok=true;a.sd=s;break}}if(!ok)L.narrow=this.t+1.4}
    if(!ok){const back=(L.narrow>this.t?i*.85:max(1,row+1)*.95),t=L.tr[min(L.tr.length-1,round(back/.3))];if(t){x=t[0];z=t[1];if(!(L.narrow>this.t)&&i>1){const s=i%2?.32:-.32,X=x+cz*s,Z=z-sx*s;if(!this.G.solid(X,Z,.27)){x=X;z=Z}}}else{x=L.o.x-sx*back;z=L.o.z-cz*back}}
    // the leader crosses: each one goes to the kerb and straight over, then falls in again
    if(L.xing&&a.xd!==L.xing){const X=L.xing;if(a.xw!==X){a.xw=X;a.xs=0;a.xt=0;a.xo=null}a.xt+=dt;const l=hypot(X.b[0]-X.a[0],X.b[1]-X.a[1])||1,u=(X.b[0]-X.a[0])/l,q=(X.b[1]-X.a[1])/l,s1=a.xo??=[(a.slot%2?.34:-.34)*(a.slot>2?1.7:1),a.slot%2?-.3:.3].find(e=>[0,.33,.66,1].every(t=>!this.G.solid(X.a[0]+u*l*t-q*e+u*.25*t,X.a[1]+q*l*t+u*e+q*.25*t,.26)))??0,tx=X.b[0]+u*.25-q*s1,tz=X.b[1]+q*.25+u*s1;const along=(a.o.x-X.a[0])*u+(a.o.z-X.a[1])*q;
      if(!a.xs){if(along>.1||hypot(a.o.x-X.a[0],a.o.z-X.a[1])<.75)a.xs=1;else this.steer(a,X.a[0]-q*s1*.6,X.a[1]+u*s1*.6,min(1.7,L.v0*1.3),dt)}
      if(a.xs){a.cross=1;const e=clamp(along+1.6,0,l+.25),side=along<l-1?1:0;this.steer(a,side?X.a[0]+u*e-q*s1:tx,side?X.a[1]+q*e+u*s1:tz,max(1.35,min(1.7,L.v0*1.2)),dt)}
      if(along>l-.1||a.xt>7+l/1.1)a.xd=X;return}
    if(i&&this.G.lane((x+a.o.x)/2,(z+a.o.z)/2)){const tr=L.tr;let bi=-1,bd=2.6;for(let n=0;n<tr.length;n++){const d=hypot(tr[n][0]-a.o.x,tr[n][1]-a.o.z);if(d<bd-.02){bd=d;bi=n}}if(bi>2){x=tr[bi-2][0];z=tr[bi-2][1];a.tf=1}}
    const D=hypot(x-a.o.x,z-a.o.z),f=(x-a.o.x)*sx+(z-a.o.z)*cz;let v=clamp(L.v+f*1.1,0,L.v0*1.35+.25);if(a.tf){a.tf=0;v=max(v,min(1.5,L.v0*1.2))}if(D<.3){// keep step
      const v1=this.behind(a,v);this.pace(a,v1,dt);const e=min(1,dt*1.2),X=a.o.x+sx*a.v*dt+(x-a.o.x)*e*.5,Z=a.o.z+cz*a.v*dt+(z-a.o.z)*e*.5;const d=hypot(X-a.o.x,Z-a.o.z),c=min(1,(max(a.v,.25)*1.2*dt+1e-4)/(d||1));const nx=a.o.x+(X-a.o.x)*c,nz=a.o.z+(Z-a.o.z)*c;if(!this.G.solid(nx,nz,.21)){a.o.x=nx;a.o.z=nz}this.face(a,L.yaw,dt,5);a.stuck=0}
    else{this.steer(a,x,z,D>1.2?min(L.v0*1.4+.2,max(v,.7)):max(.35,v),dt);a.stuck=a.v<.08&&L.v>.3?(a.stuck||0)+dt:0;if(D>14||a.stuck>8){const m=L.mem;m.splice(m.indexOf(a),1);m.forEach((q,i)=>q.slot=i+1);a.lead=null;a.mem=[];a.v0=1.1;a.dir=L.dir;if(this.join(a)===false)a.lost=1}}
    a.cross=0;if(a.v>.2&&this.says(L)===a)a.pose='talk'}
  dodge(a){for(const c of this.cars||[]){const v=abs(c.v||0);if(v<1.2)continue;const s=Math.sign(c.v),fx=sin(c.yaw)*s,fz=cos(c.yaw)*s,dx=a.o.x-c.x,dz=a.o.z-c.z,f=dx*fx+dz*fz,l=dx*fz-dz*fx,hw=(c.wid||1.7)/2+.38;if(f>0&&f<(c.len||4)/2+max(1.2,v*(c.me?.75:.4))&&abs(l)<hw)return[(l>=0?fz:-fz),(l>=0?-fx:fx)]}return null}
  // two who know each other
  greet(){if(this.rain>.3)return;const L=this.all;for(let i=0;i<L.length;i++){const a=L[i];if(a.meet||a.act||a.mode!='way'||a.v<.4||a.w.id=='jog'||a.next<4)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.meet||b.act||b.mode!='way'||b.v<.4||b.w.id=='jog'||a.lead||b.lead||a.mem?.length||b.mem?.length)continue;const d=hypot(a.o.x-b.o.x,a.o.z-b.o.z);if(d>2.6||d<1||cos(a.yaw-b.yaw)>-.3||a.cross||b.cross)continue;const k=a.id*131+b.id;if(a.nod==k)continue;a.nod=k;if(rand()<.22){a.meet=b;b.meet=a;a.meetT=b.meetT=9+rand()*16;return}}}}
  // others may stand in the way of the player and are pushed aside gently
  collide(o,r=.28){let hit=false;for(const a of this.all){const dx=o.x-a.o.x,dz=o.z-a.o.z;if(abs(dx)>.8||abs(dz)>.8)continue;const d=hypot(dx,dz),m=r+.2;if(d<m&&d>1e-4){hit=true;const k=(m-d)/d;o.x+=dx*k*.75;o.z+=dz*k*.75;if(!(a.P?.stop>0)&&!a.P?.talking){const x=a.o.x-dx*k*.5,z=a.o.z-dz*k*.5;if(!this.G.solid(x,z,.24)){a.o.x=x;a.o.z=z;if(a.mode=='way'&&a.way&&!a.lead){const s=a.way.at(clamp(round(a.a/STEP),0,a.way.n-1));a.off=(a.o.x-s.x)*s.nx+(a.o.z-s.z)*s.nz}}a.lk=1.6}}}return hit}
  // ---------- every frame ----------
  // e: {x,z} middle, cam, hidden (black screen), h hour, we weekend, rain 0..1, me player's body, car player's car, cars all moving cars, solids [[x,z,r]..], film
  update(dt,e){const t0=performance.now();dt=min(dt,.1);this.t+=dt;this.fr=(this.fr||0)+1;this.made=0;this.cap=e.hidden?1e9:this.quality?9:5;this.short=0;if(!(this.gt>this.t)){this.gt=this.t+(this.G.ready()?25:6);this.G.tickGen?.()}const c={x:e.x,z:e.z},moved=hypot(c.x-this.c.x,c.z-this.c.z);this.c=c;this.h=e.h;this.we=e.we;this.rain=e.rain||0;this.cam=e.cam?.position;this.cars=e.cars;this.me=e.me;const G=this.G;G.view?.(e.cam);if(this.peds.length||this.all.length)this.lent();
    if(!(this.lt>this.t)){this.lt=this.t+(this.cast.length<8?.05:1.2);this.addLook()}
    if(moved>60||e.hidden&&(abs(e.h-this.h0)>.8||this.all.length&&!this.filled)){this.clear();this.filled=0;this.h0=e.h;this.fillT=0}
    // obstacles of this moment
    const O=this.obs;O.length=0;for(const a of this.all){const k=a.v;O.push({x:a.o.x,z:a.o.z,r:.2,vx:sin(a.yaw)*k,vz:cos(a.yaw)*k,a})}if(e.me&&!e.car){const m=this.mp||=[e.me.x,e.me.z],vx=(e.me.x-m[0])/max(dt,.001),vz=(e.me.z-m[1])/max(dt,.001),k=hypot(vx,vz)>8?0:1;m[0]=e.me.x;m[1]=e.me.z;O.push({x:e.me.x,z:e.me.z,r:.26,vx:vx*k,vz:vz*k,me:1})}
    if(e.film&&this.cam)O.push({x:this.cam.x,z:this.cam.z,r:1.1,vx:0,vz:0});for(const s of e.solids||[])O.push({x:s[0],z:s[1],r:s[2],vx:0,vz:0});for(const f of this.extra)for(const s of f()||[])O.push({x:s[0],z:s[1],r:s[2],vx:s[3]||0,vz:s[4]||0});
    for(const q of e.cars||[])if(abs(q.v||0)<1.5&&hypot(q.x-c.x,q.z-c.z)<70){const n=max(1,round((q.len||4)/1.3)),w=(q.wid||1.7)/2;for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*(q.len||4);O.push({x:q.x+sin(q.yaw)*u,z:q.z+cos(q.yaw)*u,r:w+.05,vx:0,vz:0})}}
    // how many
    const want=min(this.want(e.h,e.we,this.rain),this.cast.length>7?1e3:this.cast.length*6),n=this.all.length;if(this.cast.length>=min(2,this.nLooks)){if(!this.filled){if(e.hidden||n<want*.5&&this.fillT<2.5){const t=performance.now();for(let i=0;i<40&&this.all.length<want&&performance.now()-t<(e.hidden?14:4);i++)this.spawn(e.hidden||this.t<8);this.fillT=(this.fillT||0)+dt;if(this.all.length>=want||this.fillT>6)this.filled=1}else this.filled=1}else if(n<want&&!(this.sp>this.t)){this.sp=this.t+.12;this.spawn(e.hidden)}}
    if(!(this.cu>this.t)){this.cu=this.t+.5;const sur=n-want;let cut=max(0,sur);for(const a of[...this.all].sort((p,q)=>hypot(q.o.x-c.x,q.o.z-c.z)-hypot(p.o.x-c.x,p.o.z-c.z))){const d=hypot(a.o.x-c.x,a.o.z-c.z);if(d>175||(d>100||a.lost||cut>2&&d>22)&&(e.hidden||!G.seen(a.o.x,a.o.z))){if(a.lead||a.mem?.length){const g=a.lead||a;if([g,...g.mem].some(m=>m!==a&&hypot(m.o.x-c.x,m.o.z-c.z)<170&&G.seen(m.o.x,m.o.z)))continue;for(const m of[...g.mem,g]){m.lead=null;m.mem=null;this.drop(m);cut--}}else{this.drop(a);cut--}if(cut<=0&&d<100)break}else if(a.lost&&a.mode!='lost'){a.lost=0;a.tries=0;a.act={kind:'text',t:12};a.mode='way';a.way=null}}this.greet()}
    this.onRoad.length=0;for(const a of this.all){if(!a.way&&a.mode=='way'&&!a.lead&&!(a.act)){if(this.join(a)===false)a.lost=1}const x=a.o.x,z=a.o.z;this.move(a,dt);const m=hypot(a.o.x-x,a.o.z-z);a.go=m/max(dt,.001);a.ph=(a.ph+m*5.6)%8;if(a.cross||a.mode=='go'&&a.q?.ok)this.onRoad.push(a.o)}
    this.apart(dt);this.stats.logic=performance.now()-t0;if(this.scene)this.draw(dt,e);this.stats.ms=performance.now()-t0;this.stats.n=this.all.length}
  // nobody stands inside another
  apart(dt){const L=this.all;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=a.o.x-b.o.x,dz=a.o.z-b.o.z;if(abs(dx)>.44||abs(dz)>.44)continue;const d=hypot(dx,dz)||.01;if(d>.44)continue;const k=min(.44-d,.55*dt)/d*.5;for(const[q,s]of[[a,1],[b,-1]]){if(q.P?.stop>0||q.P?.talking)continue;const x=q.o.x+dx*k*s,z=q.o.z+dz*k*s;if(this.G.solid(x,z,.24))continue;q.o.x=x;q.o.z=z;if(q.mode=='way'&&q.way&&!q.lead){const w=q.way,m=w.at(clamp(round(q.a/STEP),0,w.n-1));q.off+=(dx*k*s)*m.nx+(dz*k*s)*m.nz}}}}
  // ---------- pictures ----------
  draw(dt,e){const{fig,things,G}=this,c=this.cam||this.c,maxB=this.maxBody,R=[30,46,60][this.quality],L=this.rank??=[];for(const a of this.all)a.d=hypot(a.o.x-c.x,a.o.z-(c.z??0));if(!(this.rt>this.t)||L.length!=this.all.length){this.rt=this.t+.25;L.length=0;L.push(...this.all);L.sort((a,b)=>(a.d-(a.P?3:0))-(b.d-(b.P?3:0)));L.forEach((a,i)=>a.rk=i)}
    fig.begin();things.begin();const grip=People.grip;let nb=0;for(const a of L){if(a.rk<maxB&&a.d<R&&!a.P&&!a.mk&&!a.c.pend&&this.making<(e.hidden?4:2)){a.mk=1;this.body(a).finally(()=>a.mk=0)}const P=a.P,y=(G.foot||G.y)(a.o.x,a.o.z);
      const real=P&&(a.rk<maxB+3&&a.d<R+8||P.stop>0||P.talking);if(P&&!real&&(a.d>R+25||a.rk>maxB+8))this.unbody(a);
      if(a.P&&real!=P.root.visible){P.root.visible=!!real;const i=this.peds.indexOf(P);real&&i<0&&this.peds.push(P);!real&&i>=0&&this.peds.splice(i,1);P.nf=0;a.inP=real?1:0}
      const wet=this.rain>.2,umb=(a.it=='umbrella'?wet||this.h>10.5&&this.h<16.5:wet&&a.umb);if(umb)a.itN='umbrella';else a.itN=a.it=='umbrella'?null:a.it;if(wet&&a.umb&&a.it!='umbrella'){a.it0=a.it;a.it='umbrella'}else if(!wet&&a.it0!==undefined){a.it=a.it0;delete a.it0}if(real&&this.rain>.04&&a.itN=='umbrella')a.itN=null;
      if(real){nb++;G.settle?G.settle(P,dt):P.root.position.set(a.o.x,y,a.o.z);P.root.rotation.y=a.yaw;if(a.pose&&P.pose!=a.pose)P.pose=a.pose;P.acc+=dt;P.nf++;a.sv=(a.sv??a.go)+(min(a.go,3.4)-(a.sv??a.go))*min(1,dt*7);
        const over=a.itN=='umbrella'?'umbrella':a.itN&&a.itN!='towel'&&a.itN!='paper'?'bagHand':null;if(grip&&!P.wx&&P.over!==over&&(!P.over||P.over=='umbrella'||P.over=='bagHand')&&!(P.pose=='text'||P.pose=='phone'))P.over=over;
        // eyes: the friend who speaks, you when you come close
        const L1=a.lead||a,sp=L1.mem?.length?this.says(L1):null,me=this.me;let to=null;if(sp&&sp!==a)to=sp.o;else if(sp===a){const m=L1===a?a.mem[0]:L1;to=m.o}if(me){const D=hypot(me.x-a.o.x,me.z-a.o.z);if(D<3.4&&!(a.lkN>this.t)){a.lk=1.3+rand();a.lkN=this.t+9+rand()*8}if(a.lk>0){a.lk-=dt;if(D<6)to=me}}
        if(!(P.stop>0)&&!P.talking){if(People.lookAt)People.lookAt(P,to?{x:to.x,z:to.z}:null);else{const w=to?clamp(wrap(atan2(to.x-a.o.x,to.z-a.o.z)-a.yaw),-.95,.95):0;P.lookY=(P.lookY||0)+(abs(to?wrap(atan2(to.x-a.o.x,to.z-a.o.z)-a.yaw):0)>1.9?0-(P.lookY||0):w-(P.lookY||0))*min(1,dt*4)}}
        const ev=a.d<22?1:a.d<40?2:3;P.root.hold=P.nf>2&&(P.nf+a.id)%ev!=0;if(!P.root.hold){animate(P,P.acc,P.stop>0?0:a.sv);P.acc=0}}
      else fig.add(a.o.x,y,a.o.z,a.yaw,a.c.i,a.go>.15?a.ph:8);
      if(a.itN&&a.d<(a.itN=='umbrella'?170:34)&&!(real&&(P.pose=='text'||P.pose=='phone')&&a.itN!='towel'))this.thing(a,real?P:null,y,grip)}
    this.stats.bodies=nb;this.stats.far=fig.end();things.end()}
  thing(a,P,y,grip){const k=a.itN,M=this.M??=new T.Matrix4(),s=sin(a.yaw),c=cos(a.yaw);const put=(l,h,f,ry=a.yaw)=>{M.makeRotationY(ry);M.setPosition(a.o.x+c*l+s*f,y+h,a.o.z-s*l+c*f)};
    if(k=='towel'){if(!P)return;const n=P.N.Bip01_Neck;n.updateWorldMatrix(true,false);const e=n.matrixWorld.elements;M.makeRotationY(a.yaw);M.setPosition(e[12]+s*.01,e[13]-.005,e[14]+c*.01)}
    else if(k=='umbrella'){if(P&&grip&&P.over=='umbrella'){const g=grip(P,'R');if(g)M.copy(g);else return}else put(-.17,1.27,.14)}
    else if(P){let g=grip&&P.over=='bagHand'?grip(P,'R'):null,e;if(g)e=g.elements;else{const n=P.N.Bip01_R_Hand;n.updateWorldMatrix(true,false);e=n.matrixWorld.elements}M.makeRotationY(a.yaw+(k=='tote'||k=='paper'?PI/2:0));M.setPosition(e[12],e[13]-(g?0:.07),e[14])}else put(-.24,.72,.02);
    this.things.add(k,M,a.hex)}
}
// what the crowd needs to know of the city, from js/world.js; a grid of 25 cm keeps the answers
export function cityHooks(W,foot){const o={x:0,z:0},S=new Map();let gen=0,cam=null,fr=new T.Frustum(),m4=new T.Matrix4(),sp=new T.Sphere(new T.Vector3(),1.3);
  const solid=(x,z,r)=>{const kx=round(x*8),kz=round(z*8),k=(kx+4e5)*1048576*4+(kz+4e5)*4+(r>.26?2:r>.22?1:0);const v=S.get(k);if(v!==undefined&&(v>>1)==gen)return v&1;o.x=kx/8;o.z=kz/8;const h=W.collide(o,r)?1:0;if(S.size>60000)S.clear();S.set(k,gen<<1|h);return h};let rt=0,rd=0;
  return{solid,y:W.H,foot:foot||((x,z)=>W.groundY(x,z)),push:(o,r)=>W.collide(o,r),ready:()=>W.ready>.97,tickGen(){gen=(gen+1)&1023},water:(x,z)=>W.isWater(x,z),road:(x,z,m,ok)=>W.roadAt(x,z,m,ok),next:W.nextRoads,
    // 0 off every carriageway; 1 on one that this way crosses; 2 on one that runs along it: nobody walks there
    other(x,z,r,dx,dz){let v=0;for(const[q,i]of W.onRoads(x,z,.06)){const p=q.p,ux=p[2*i+2]-p[2*i],uz=p[2*i+3]-p[2*i+1];if(q===r||abs(ux*dx+uz*dz)>.62*(hypot(ux,uz)||1))return 2;v=1}return v},
    lane:(x,z,e=.06)=>W.onRoads(x,z,e)[0]||null,roof:(x,z)=>{for(const b of W.nearB(x,z,0))if(b.in&&W.pip(b.p,x,z))return 1;return 0},
    view(c){cam=c;if(c){c.updateMatrixWorld?.();m4.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);fr.setFromProjectionMatrix(m4)}},
    // can the camera see a person at x,z? walls count, trees and cars do not
    seen(x,z){if(!cam)return false;const p=cam.position,y=W.H(x,z)+1;sp.center.set(x,y,z);sp.radius=1.6;if(!fr.intersectsSphere(sp))return false;const dx=x-p.x,dz=z-p.z,L=hypot(dx,dz);if(L<4)return true;const hit=(x,z)=>{for(const b of W.nearB((p.x+x)/2,(p.z+z)/2,L/2+2)){const q=b.in||b.p,n=q.length/2,top=b.top??((b.H||6)+(b.y??W.H(b.cx,b.cz)));for(let i=0,j=n-1;i<n;j=i++){const ax=q[2*i],az=q[2*i+1],ex=q[2*j]-ax,ez=q[2*j+1]-az,sx=x-p.x,sz=z-p.z,D=sx*ez-sz*ex;if(abs(D)<1e-9)continue;const t=((ax-p.x)*ez-(az-p.z)*ex)/D,u=((ax-p.x)*sz-(az-p.z)*sx)/D;if(t>0&&t<1&&u>=0&&u<=1&&p.y+(y+.8-p.y)*t<top)return true}}return false};
      const ex=dz/L*.35,ez=-dx/L*.35;return!(hit(x+ex,z+ez)&&hit(x-ex,z-ez))}}}
