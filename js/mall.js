// Ipoh Parade from the inside: a mall one can walk through, built from data/parade.json on the real outline and storey heights.
// Shop insides come from js/mallfit/*.js, what one can buy and do from js/mallplay.js. Everything is drawn with the tools of js/mallkit.js.
import * as T from 'three';
import {LV,CE,NF,hash,Sheet,Slate,stack,patterns,Maps,lightAt,materials,U,Rec,S,picS,into,setFloor,shadeBy,at,tilt,world,heading,box,slab,face,quad4,lathe,cyl,ball,tube,poly,geo,pane,paneSide,paneFlat,words,patch,beam,rgb,reseed,withPen} from './mallkit.js';
import {plan,FLOORS,HALL,ESC,LIFTS,ROUND,NVOID,X as XW,Z as ZN,LEV,bank} from './mallplan.js';
import * as M from './mallparts.js';
import {makePerson,animate,dress,loadBody} from './people.js';
import {makeCrowd,STAND,SIT,PHONE} from './mallcrowd.js';
import {makeLifts,liftFront,makeTrips,escAt,bellyAt,lanes,stepsOf,stepAt,stepY,carry,BAGS} from './mallmove.js';
import {loadGoods,Pile,GOODS} from './goods3d.js';
import {prizeCar,goldTree,fir,basement,cinema,car as parked,SPLIT,inlay,ceilings,gallery,coffeeHall,xmasTree,xmasFar} from './malldress.js';
import * as Brand from './mallbrand.js';
import {glowName} from './mallfront.js';
const {PI,min,max,floor,abs,sin,cos,hypot,round,ceil,atan2}=Math;

// ---------- shop insides written by others: loaded once, a missing file leaves a plain shell ----------
export const FIT={},LOOK={},CELLS={};let fitted=null;const GROUP=['food','wear','tech'],SHEETS=[null,null,null];
const toCanvas=async s=>{if(typeof s!='string')return s;const i=await new T.ImageLoader().loadAsync(s),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c};
export const loadFits=()=>fitted??=Promise.all([()=>import('./mallfit/food.js'),()=>import('./mallfit/wear.js'),()=>import('./mallfit/tech.js')].map(async(f,i)=>{try{const m=await f();for(const k in m.FIT||{})FIT[k]={f:m.FIT[k],g:i+1,parts:m.PARTS};Object.assign(LOOK,m.LOOK||{});if(m.SHEET){const s=await m.SHEET();SHEETS[i]=await toCanvas(s.canvas||s.image||s.url);const c=CELLS[i+1]={};for(const n in s.cells){const[a,b,q,d]=s.cells[n];c[n]={u0:a,v0:d,u1:q,v1:b,asp:(q-a)/((d-b)||1)}}}}catch(e){console.warn('mall fit '+GROUP[i],e.message)}}));

// everything that can be fetched and unpacked before one goes in; called when the player comes near the mall
let planned=null;const plans=()=>planned??=fetch('data/parade.json').then(r=>{if(!r.ok)throw Error('parade.json');return r.json()}).catch(e=>{planned=null;throw e});
let asked=0;export const preload=()=>{if(asked)return;asked=1;plans().catch(()=>{});loadFits();Maps.load();loadGoods().catch(()=>{});patterns();for(const id of['f_c7','f_m1','m_i4','m_c1'])loadBody(id).catch(()=>{})};
// The mall is built once and kept while the player stays in the neighbourhood. near_(metres to the closest door): far = fetch the files, close = build and warm up a little per picture, away = give everything back
let kept=null;export function mallNear(d,{quality,R,post}){if(kept&&(d>420||kept.dead||kept.quality!=quality)){if(!kept.dead)kept.dispose();kept=null}if(d<190)preload();if(d<95&&!kept){const K=kept=makeMall({quality,quiet:1});K.warm(R,post);K.ready.catch(()=>{if(kept==K)kept=null})}}
export const openMall=o=>{if(kept&&!kept.dead&&kept.quality==o.quality)return kept.hurry();kept?.dispose();return kept=makeMall(o)};

// ---------- the collector `b` handed to a shop inside (see mall_contract.md) ----------
const MATS={matte:S.matte,satin:S.paint,gloss:S.gloss,metal:S.metal,chrome:S.chrome,wood:S.wood,fabric:S.cloth,lit:S.lamp,screen:S.screen};
// text(t) gives the cell of a line of words; sink receives what is not geometry
// b.pile: the real 3D goods of a shop you stand near (js/goods3d.js), missing when the shop is far. b.shelf(p=>p.row(...)) places them in the frame of the last b.at()
export function makeCollector({group=1,text,sink={},pile=null,base=null}={}){const cells=()=>CELLS[group]||{};sink.solid??=[];sink.acts??=[];sink.people??=[];sink.seats??=[];
  const turn=(x,y,z,ry,f)=>ry?at(x,y,z,ry,()=>f(0,0,0)):f(x,y,z);
  const glassBox=(c,x,y,z,w,h,d)=>{if(d>.06||w<=.06)for(const s of[-1,1])paneSide(x+s*w/2,y,z,d,h,c,.10);if(w>.06||d<=.06)for(const s of[-1,1])pane(x,y,z+s*d/2,w,h,c,.10);if(w>.06&&d>.06)paneFlat(x,y+h,z,w,d,c,.10)};
  const b={
    box(m,c,x,y,z,w,h,d,ry=0){turn(x,y,z,ry,(X,Y,Z)=>m=='glass'?glassBox(c,X,Y,Z,w,h,d):box(MATS[m]||S.matte,c,X,Y,Z,w,h,d))},
    geo(m,c,g,x=0,y=0,z=0,ry=0){at(x,y,z,ry,()=>m=='glass'?glassGeo(c,g):geo(MATS[m]||S.matte,c,g))},
    cyl(m,c,x,y,z,r,h,r2=r,n=12){cyl(MATS[m]||S.matte,c,x,y,z,r,h,r2,n)},
    pic(n,x,y,z,w,h,ry=0,lit=0){const q=cells()[n];turn(x,y,z,ry,(X,Y,Z)=>q?face(picS(group,lit),0xffffff,X,Y,Z,w,h,q):face(S.matte,0x8a8f90,X,Y,Z,w,h))},
    sign(t,bg,fg,x,y,z,w,h,ry=0,lit=1){turn(x,y,z,ry,(X,Y,Z)=>{if(bg!=null)face(lit>.2?S.dim:S.paint,bg,X,Y,Z,w,h);words(text?.(t),fg??0xffffff,X,Y+h/2,Z+.012,h*.8,lit>.2?1:0,w*.94)})},
    solid(x,z,w,d,ry=0){const p=world(x,0,z);sink.solid.push([p[0],p[2],w,d,heading()+ry])},
    act(x,z,r,type,label,data){const p=world(x,0,z);sink.acts.push({x:p[0],z:p[2],r,type,label,data})},
    staff(x,z,ry=0,pose='idle',outfit){const p=world(x,0,z);sink.people.push({x:p[0],z:p[2],ry:heading()+ry,pose,outfit,staff:1})},
    // a free place to sit, for the player and for tired visitors
    seat(x,z,ry=0){const p=world(x,0,z);sink.seats.push({x:p[0],z:p[2],ry:heading()+ry})},
    guest(x,z,ry=0,pose='idle'){const p=world(x,0,z);sink.people.push({x:p[0],z:p[2],ry:heading()+ry,pose})},
    pile,shelf(f){if(!pile)return;const p=world(0,0,0),dx=p[0]-base[0],dz=p[2]-base[2],c=cos(base[3]),s=sin(base[3]);pile.at(dx*c-dz*s,p[1]-base[1],dx*s+dz*c,heading()-base[3],()=>f(pile))},
    at(x,y,z,ry,f){at(x,y,z,ry,f)}};b.sink=sink;return b}
import {R as RR,G as GG,GLS} from './mallkit.js';
const glassGeo=(c,g)=>into(GG,GG,()=>geo({...GLS},[...rgb(c),28],g));
// how a shop of this kind looks when its author says nothing
const GROUND={tile:S.tile,wood:S.boards,carpet:S.carpet,marble:S.marble,terrazzo:S.terr,concrete:S.wall};
export const lookOf=k=>({floor:'tile',floorC:0xd9d4c9,wallC:0xe9e6df,ceilC:0xf1f0ec,light:[1,.97,.92],...LOOK[k]});
// floor, walls and ceiling of a unit in its own frame (z=0 the front line, +z into the shop). lamp(x,z,w,d) tells the light maps
export function shell(w,d,h,k,{lamp,sides=3,clad,u}={}){const l=lookOf(k),br=u&&Brand.brand(u);if(br)return Brand.shell(br,l,w,d,h,{lamp});const fl=GROUND[l.floor]||S.tile,X=w/2;
  slab(fl,l.floorC,-X,0,X,d,.004);slab(S.grid,l.ceilC,-X,0,X,d,h,-1);
  at(0,0,d,PI,()=>face(S.matte,l.wallC,0,0,0,w,h));for(const s of[-1,1])if(sides>>(s>0?1:0)&1)at(s*X,0,d/2,-s*PI/2,()=>face(S.matte,l.wallC,0,0,0,d,h));
  for(const s of[-1,1])box(S.paint,0x5a5854,s*(X-.008),0,d/2,.016,.1,d);box(S.paint,0x5a5854,0,0,d-.008,w,.1,.016);
  const lv=max(...l.light),nx=max(1,round(w/2.6)),nz=max(1,round(d/2.8)),big=w*d>260;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5-nx/2)*w/nx,z=(j+.5)*d/nz;const s=(i+j)%2||big?1.16:.58;face1(x,h-.012,z,s,big?.28:.58,lv);lamp?.(x,z,s,big?.28:.58,lv)}
  return l}
// a lamp panel set in the ceiling, facing down
const face1=(x,y,z,w,d,lv)=>{const c=lv>.6?0xfff6e6:lv>.4?0xf2d9b0:0x8a6a4a;slab(lv>.6?S.lamp:S.soft,c,x-w/2,z-d/2,x+w/2,z+d/2,y,-1)};


// ================= the whole mall =================
const P2=p=>[XW(p[1]),ZN(p[0])],pip=(x,z,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c},ccw=q=>{let s=0;for(let i=0,j=q.length-1;i<q.length;j=i++)s+=q[j][0]*q[i][1]-q[i][0]*q[j][1];return s>0};
const SEG=32,NS=8,segOf=z=>min(NS-1,max(0,floor((z+128)/SEG)));
const gapUnder=k=>LV[k]-LV[k-1]-CE[k-1]; // thickness between a ceiling and the floor above
// real outline of rooms on every floor: [x,z] rings
const RING=FLOORS.map(f=>({out:f.out.map(P2),holes:f.holes.map(h=>h.map(P2)),n:f.out,hn:f.holes}));
const HOLES=LV.map((_,k)=>[...(k>=2&&k<=4?RING[k].holes.slice(0,NVOID):[]),...(k==2||k==3?[HALL.void.map(P2)]:[]),...(k==1?[[[65.3,54.3],[65.3,58.2],[74.1,58.2],[74.1,54.3]].map(P2)]:[]),...(k==6?RING[6].holes:[])].map(q=>({q,x0:min(...q.map(p=>p[0])),x1:max(...q.map(p=>p[0])),z0:min(...q.map(p=>p[1])),z1:max(...q.map(p=>p[1]))})));
const inHole=(k,x,z)=>{for(const h of HOLES[k])if(x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1&&pip(x,z,h.q))return true;return false};
const kAt=y=>{let k=0;for(let i=1;i<NF;i++)if(y>=LV[i]-.6)k=i;return k};
const FLOOR=0xcfc0a4; // the cream floor tiles of all galleries
const PERSON={tee:'tee',office:'office',apron:'chef',polo:'shirt',shirt:'shirt',suit:'suit'};

const nextFrame=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,400)});
export function makeMall({name='Ipoh Parade',quality=1,door='main',hour=12,quiet=0}={}){
  const scene=new T.Scene();scene.background=new T.Color(0x0b0c0e);scene.fog=null;const hemi=new T.HemisphereLight(0xfff6ea,0xbfb2a0,2.5),sun=new T.DirectionalLight(0xfff0dc,1.1);sun.position.set(.3,1,.25);hemi.layers.enable(1);sun.layers.enable(1);scene.add(hemi,sun);
  const sh=new Sheet(2048,2048,1400),slate=new Slate(),maps=new Maps(),I=M.pictures(sh),solid=Array.from({length:NF},()=>[]),acts=Array.from({length:NF},()=>[]),slots=Array.from({length:NF},()=>[]),seats=Array.from({length:NF},()=>[]),lifts=makeLifts({scene,LIFTS});
  const zones=Array.from({length:NF},()=>Array.from({length:NS+1},()=>({o:new Rec(2048),g:new Rec(512),fo:new Rec(2048),fg:new Rec(512),m:[],f:[],r:[],rf:[]})));
  let zNow=null;const zone=(k,s,f)=>{const z=zNow=zones[k][s];into(z.o,z.g,()=>{setFloor(LV[k]);f(z)})},here=(k,x,z,ry,f)=>zone(k,segOf(z),q=>at(x,LV[k],z,ry,()=>f(q)));
  // small things: not drawn on floors farther than one away, nor at the far end of the galleries
  const small=f=>into(zNow.fo,zNow.fg,f);
  const put=(k,sk)=>{for(const q of sk.solid.splice(0))solid[k].push(q);for(const a of sk.acts.splice(0)){a.k=k;acts[k].push(a)}for(const p of sk.people.splice(0)){p.k=k;slots[k].push(p)}seats[k].push(...(sk.seats?.splice(0)||[]))};
  let LT=null,units=[],kiosks=[],MAT=null,data=null,dead=false,cur=1,steps=null;const sinkOf=()=>({solid:[],acts:[],people:[],seats:[]}),stats={};
  // ---- light of the galleries first, then shops write over their own part
  const lamp=(k,x,z,r,c,s=.32,t=0)=>{maps.pool(k,x,z,r,c,t);maps.ceil(k,x-s/2,z-s/2,x+s/2,z+s/2,.9)};

  // the long functions are generators: each yield is a place where the picture may go on
  function*galleries(k){const ch0=(x,z)=>k<4&&k>0?RING[k+1].holes.slice(0,NVOID).some(h=>pip(x,z,h)||pip(x+.2,z,h)||pip(x-.2,z,h)||pip(x,z+.2,h)||pip(x,z-.2,h)):k==4&&OVALS.some(o=>hypot((x-XW(o[1]))/(o[3]+.3),(z-ZN(o[0]))/(o[2]+.3))<1);const G=RING[k],y=LV[k],park=k==5,H=y+CE[k],up=k>=2&&k<=4,holes=up?G.holes:k==6?G.holes:[],inside=(x,z,m=0)=>{if(!pip(x,z,G.out))return false;if(m)for(const[a,b]of[[m,0],[-m,0],[0,m],[0,-m]])if(!pip(x+a,z+b,G.out))return false;for(const h of holes)if(pip(x,z,h)||m&&[[m,0],[-m,0],[0,m],[0,-m]].some(([a,b])=>pip(x+a,z+b,h)))return false;return true};
    for(let s=0;s<1;s++)zone(k,NS,()=>{if(k==0){// lobby in tiles under a white ceiling, then the car park in polished concrete
        const r=(a,b)=>[...a,...b].map(P2),lob=[[50,30],[50,54],[62.8,54],[62.8,58.2],[65.3,58.2],[65.3,54],[SPLIT,54],[SPLIT,38.2],[64,38.2],[64,30]].map(P2),cp=[[SPLIT,38.2],[SPLIT,54],[124,54],[124,38.2]].map(P2);poly(S.tile,FLOOR,lob,[],y,1);poly({...S.wall,g:.86},0x55544f,cp,[],y,1);poly(S.matte,0xf1ede4,lob,[],H,-1);poly(S.wall,0x3e3e3c,cp,[],H,-1)}else poly(park?S.wall:S.tile,park?0x9a9a98:FLOOR,G.out,holes,y,1);
      // ceiling: the openings of the floor above; on the top gallery the ovals
      let ch=k<4&&k>0?RING[k+1].holes.slice(0,NVOID):[];if(k==1)ch=[...ch];if(k==0)ch=[];if(k==4){ch=OVALS.map(o=>oval(o,1))}if(k==0);else if(k==5){poly(S.wall,0x8f8f8c,G.out,[],H,-1)}else poly(S.matte,0xf1ede4,G.out,ch,H,-1);
      if(k==4){ch.push([[54,0]].length?null:null);ch.pop();OVALS.forEach((o,i)=>ovalWork(o,H,OVALS[i+1]))}});
    // flat white ceiling: flush round lamps in loose rows, thin air slots, sprinklers. Under the openings the light of the hidden troughs far above arrives soft and warm
    yield;const RA=[];if(k==1)yield*border();
    yield;
    // lamps in rows
    const bx=[min(...G.out.map(p=>p[0])),min(...G.out.map(p=>p[1])),max(...G.out.map(p=>p[0])),max(...G.out.map(p=>p[1]))],free_=(x,z)=>pip(x,z,G.out)&&!ch0(x,z);if(k>0&&k<5)yield*ceilings(k,H,bx,(x,z)=>pip(x,z,G.out)&&!ch0(x,z)&&!ESC.some(e=>{if(e.k1!=k+1)return false;const s=(x-e.x)*e.dx+(z-e.z)*e.dz,t=(x-e.x)*e.dz-(z-e.z)*e.dx;return abs(t)<1.2&&s>-1&&s<e.run+1}),{zone,segOf,small});
    maps.fill(k,-46,-128,46,128,park?[.13,.135,.145]:k==0?[.29,.285,.27]:k==6?[.225,.195,.15]:[.285,.252,.20]);if(k==0)maps.fill(k,-46,-128,46,ZN(SPLIT),[.13,.135,.145]);
    if(k==1)for(const h of RING[2].holes.slice(0,NVOID)){const x0=min(...h.map(p=>p[0])),x1=max(...h.map(p=>p[0])),z0=min(...h.map(p=>p[1])),z1=max(...h.map(p=>p[1]));maps.fill(k,x0,z0,x1,z1,[.335,.295,.23]);for(let x=x0+1.6;x<x1;x+=3)for(let z=z0+1.6;z<z1;z+=3)if(pip(x,z,h)){maps.pool(k,x,z,2.6,[.62,.545,.40],1)}}
    const xs=G.out.map(p=>p[0]),zs=G.out.map(p=>p[1]);let odd=0;for(let z=min(...zs)+1.4;z<max(...zs);z+=park?5:3.3){odd^=1;yield;for(let x=min(...xs)+1.2+(odd?.0:1.6);x<max(...xs);x+=park?5:3.2)if(inside(x,z,.55)&&!RA.some(r=>x>r[0]-.6&&x<r[2]+.6&&z>r[1]-.6&&z<r[3]+.6)&&!(k==4&&OVALS.some(o=>Math.hypot((x-XW(o[1]))/(o[3]*1.25),(z-ZN(o[0]))/(o[2]*1.1))<1))&&!(k<4&&k>0&&RING[k+1].holes.slice(0,NVOID).some(h=>pip(x,z,h)||pip(x+.4,z,h)||pip(x-.4,z,h)))){zone(k,segOf(z),()=>{if(park||k==0&&z<ZN(SPLIT)){if(k==0&&odd&&hash(x,z)>.5)return;box(S.paint,0xd8dadc,x,H-.10,z,.17,.05,1.36);box(S.lamp,0xf4f8ff,x,H-.12,z,.1,.02,1.3);lamp(k,x,z,3,[.62,.66,.74],.5,1)}else{can(x,H,z);lamp(k,x,z,1.8,[1.06,.93,.70],.2)}})}}
    yield;if(k>0&&k<5)floorBars(k,inside);yield;
    // edges of the openings with rails
    if(up||k==6)for(const[i,h]of G.holes.slice(0,k==6?1:NVOID).entries()){const cc=ccw(h),n=G.hn[i];for(let j=0;j<h.length;j++){if(j%4==3)yield;const p=h[j],q=h[(j+1)%h.length],a=n[j],b=n[(j+1)%n.length];const land=ESC.some(e=>{if(e.k1!=k&&e.k0!=k)return false;const mx=(p[0]+q[0])/2-e.x,mz=(p[1]+q[1])/2-e.z,s=mx*e.dx+mz*e.dz,t=abs(mx*e.dz-mz*e.dx),al=abs((q[0]-p[0])*e.dx+(q[1]-p[1])*e.dz)<.2;return al&&t<1.6&&(abs(s)<.6||abs(s-e.run)<.6)});
        zone(k,segOf((p[1]+q[1])/2),()=>{const L=hypot(q[0]-p[0],q[1]-p[1]);const c=max(1,ceil(L/16));for(let g=0;g<c;g++){const u=[p[0]+(q[0]-p[0])*g/c,p[1]+(q[1]-p[1])*g/c],v=[p[0]+(q[0]-p[0])*(g+1)/c,p[1]+(q[1]-p[1])*(g+1)/c];const sk=[];M.edge(cc?u:v,cc?v:u,LV[k],gapUnder(k),1,!land,sk);solid[k].push(...sk)}})}}
    // walls where there is no shop
    const sideParam=s=>/^(E|W|W2|W3|I|L|E5)$/.test(s)?0:/^(S|C|N|IS|IN|x|p|door|lift|P5)$/.test(s)?1:2;
    const run=function*(pts,raw,flip){for(let i=0;i<pts.length;i++){if(i%3==2)yield;const p=pts[i],q=pts[(i+1)%pts.length],a=raw[i],b=raw[(i+1)%raw.length],s=a[2]||'x';if(s=='-')continue;const L=hypot(q[0]-p[0],q[1]-p[1]);if(L<.02)continue;const dd=/^D/.test(s),pr=t=>{const n=a[0]+(b[0]-a[0])*t,w=a[1]+(b[1]-a[1])*t;return dd?hypot(n-204.5,w-38.2):(sideParam(s)==0||abs(a[1]-b[1])<.05)?n:w},t0=pr(0),t1=pr(1),lo=min(t0,t1),hi=max(t0,t1);
        let free=[[lo,hi]];const cut=(u,v)=>{free=free.flatMap(([m,n])=>v<=m||u>=n?[[m,n]]:[...(u>m?[[m,u]]:[]),...(v<n?[[v,n]]:[])])};for(const u of units)if(u.f==k&&!u.hall&&(u.side==s||u.side=='W2'&&s=='W2'))cut(u.a-.0,u.b+.0);for(const o of openings(k,s))cut(o[0],o[1]);
        const pos=t=>{const f=(t-t0)/(t1-t0||1);return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]};for(const[u,v]of k==0?free.flatMap(([u,v])=>sideParam(s)==0&&u<SPLIT-.1&&v>SPLIT+.1?[[u,SPLIT],[SPLIT,v]]:[[u,v]]):free)if(v-u>.05){const A=pos(t1<t0?v:u),B=pos(t1<t0?u:v),o=flip?-1:1;wall(k,A,B,o,s)}}};
    yield*run(G.out,G.n,!ccw(G.out));if(k==2||k==3){const h=G.holes[NVOID];yield*run(h,G.hn[NVOID],ccw(h))}
  }
  // parts of a side that stay open or are built by hand
  const openings=(k,s)=>s=='P5'?[[6,13]]:s=='E'?(k<=4?[[97.6,104.9]]:[]):s=='N'&&k>0?[[38.3,45.9]]:s=='door'?[[-99,999]]:s=='lift'?[[.7,5.1]]:s=='R'?[[-99,999]]:s=='D'?[[15.6,21.4]]:s=='W'&&k==2?[]:[];
  const ch0_=(k,x,z)=>k<4&&k>0?RING[k+1].holes.slice(0,NVOID).some(h=>pip(x,z,h)):k==4&&OVALS.some(o=>hypot((x-XW(o[1]))/o[3],(z-ZN(o[0]))/o[2])<1);
  // room for a thing of radius r on a gallery: on the floor, clear of furniture, doors, moving stairs and lifts
  const near4=new Map(),freeAt=(k,x,z,r)=>{const G=RING[k];let S4=near4.get(k);if(!S4){near4.set(k,S4=new Map());for(const s of solid[k]){const q=hypot(s[2],s[3])/2+3.4;for(let i=floor((s[0]-q)/4);i<=floor((s[0]+q)/4);i++)for(let j=floor((s[1]-q)/4);j<=floor((s[1]+q)/4);j++){const c=i*1000+j;(S4.get(c)||S4.set(c,[]).get(c)).push(s)}}}
    for(let i=8;i>=0;i--){const a=i*PI/4,X=i<8?x+cos(a)*(r+.15):x,Z=i<8?z+sin(a)*(r+.15):z;if(!pip(X,Z,G.out)||inHole(k,X,Z))return false}for(const s of S4.get(floor(x/4)*1000+floor(z/4))||[]){const dx=x-s[0],dz=z-s[1],c=cos(s[4]),n=sin(s[4]);if(hypot(max(0,abs(dx*c-dz*n)-s[2]/2),max(0,abs(dx*n+dz*c)-s[3]/2))<r+.45)return false}
    for(const u of units)if(u.f==k&&u.door){const dx=x-u.x,dz=z-u.z,c=cos(u.ry),n=sin(u.ry),X=dx*c-dz*n,Z=dx*n+dz*c;if(Z<0&&Z>-r-1.9&&X>u.door[0]-r-.3&&X<u.door[1]+r+.3)return false}for(const e of ESC)for(const[q,s]of[[e.k0,-1.2],[e.k1,e.run+1.2]])if(q==k&&hypot(x-e.x-e.dx*s,z-e.z-e.dz*s)<r+1.7)return false;for(const L of LIFTS)if(L.ks.includes(k)&&hypot(x-L.x,z-L.z)<r+2.6)return false;for(const a of acts[k])if(a.t=='exit'&&hypot(x-a.x,z-a.z)<r+3)return false;return true};
  const wayAt=(k,x,z)=>{let b=[1e9,x,z];const p=WAY[k].p;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],dx=c[0]-a[0],dz=c[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),X=a[0]+dx*t,Z=a[1]+dz*t,d=hypot(x-X,z-Z);if(d<b[0])b=[d,X,Z]}return b};
  function wall(k,a,b,o,side){const L=hypot(b[0]-a[0],b[1]-a[1]),mx_=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let ry=-atan2(b[1]-a[1],b[0]-a[0]);if(o<0)ry+=PI;if(L>18){const m=[mx_,mz];wall(k,a,m,o,side);wall(k,m,b,o,side);return}
    here(k,mx_,mz,ry,()=>{const h=CE[k],back=side[0]=='I',park=k==5||k==0&&mz<ZN(SPLIT);face(park?S.wall:S.matte,park?0xb8b6b0:k==6?0xa8834e:back?0xd6d0c4:k==4?0xcfc2a9:0xe9e2d3,0,0,0,L,h);box(S.paint,park?0xc0587e:0x2c2925,0,0,.012,L,park?.4:.2,.02,20);solid[k].push(M.sbox(M.world2(0,-.12),L+.1,.24,1));
      if(L>1.4&&k!=6&&k<5){const m=max(1,round(L/2.3));for(let i=0;i<m;i++){const p=world((i+.5-m/2)*L/m,0,.8);if(!ch0_(k,p[0],p[2])){at((i+.5-m/2)*L/m,0,.8,0,()=>can(0,h,0));lamp(k,p[0],p[2],1.75,[1.75,1.53,1.15],.2,3)}}}if(park)return;const n=floor(L/3.2),r=hash(mx_*7.3,mz*3.1+k);if(L>2.2)for(let i=0;i<max(1,n);i++){const x=(i+.5)*L/max(1,n)-L/2,q=(floor(r*8)+i*3)%8;if((i+floor(r*9))%3&&L>5)continue;box(S.metal,0x8f9294,x,.55,.03,1.36,2.16,.06);face(picS(0,.45),0xffffff,x,.59,.064,1.28,2.08,I['post'+q])}else if(L>1.05&&k!=6){box(S.paint,0xd6d0c4,0,0,.02,.95,2.1,.04);box(S.metal,0xa0a3a5,.32,1,.05,.12,.03,.05);face(picS(0,.6),0xffffff,0,2.25,.03,.6,.22,I.exit)}})}
  // ovals in the ceiling of the top gallery: [n,w,half length,half width]
  const OVALS=[[86.7,46,4.6,3.7],[101.2,46,3.6,3.7],[113.9,46,4.6,3.2],[132.7,45.2,8.6,8.4],[152.6,45.3,5.3,4.9],[163.4,45.3,5.3,4.9],[174.2,45.3,5.3,4.9],[184.4,45.3,4.7,4.9],[199.6,45.3,6.6,5.2],[213.6,43.6,7,7.4],[225.6,38.4,5,8.6]];
  const oval=([n,w,a,b],in_)=>Array.from({length:44},(_,i)=>{const t=i/44*2*PI,s=sin(t),W=in_?b:b-min(1.35,b*.27)*abs(s)**2.6;return[XW(w)+s*W,ZN(n)+cos(t)*a*(in_?1:.985)]});
  // as in the photos: a plain plaster field, a hidden warm light round it, and only on the left and on the right a crescent with an orange underside; neighbours meet in square steps
  function ovalWork(o,H,next){const A=oval(o,1),B=oval(o,0),Y=H-.14,T1=H+.42,n=A.length;poly(S.matte,0xeee7d9,A,[],T1,-1);for(let i=0;i<n;i++){const j=(i+1)%n,a=A[i],a2=A[j],b=B[i],b2=B[j],wide=hypot(a[0]-b[0],a[1]-b[1])+hypot(a2[0]-b2[0],a2[1]-b2[1])>.12;
      if(wide){quad4(S.paint,0xc8622c,[a[0],Y,a[1],b[0],Y,b[1],b2[0],Y,b2[1],a2[0],Y,a2[1]]);quad4(S.matte,0xf3efe4,[a2[0],Y,a2[1],a2[0],H,a2[1],a[0],H,a[1],a[0],Y,a[1]]);quad4(S.matte,0xf3efe4,[a[0],Y,a[1],a[0],H,a[1],a2[0],H,a2[1],a2[0],Y,a2[1]])}
      const y0=wide?Y:H,y1=wide?H+.22:H+.04;quad4(S.matte,0xf3efe4,[b2[0],y0,b2[1],b2[0],y1,b2[1],b[0],y1,b[1],b[0],y0,b[1]]);quad4(S.matte,0xf3efe4,[b[0],y0,b[1],b[0],y1,b[1],b2[0],y1,b2[1],b2[0],y0,b2[1]]);
      quad4(S.cove,0xfff3c4,[a[0],T1-.2,a[1],a[0],T1,a[1],a2[0],T1,a2[1],a2[0],T1-.2,a2[1]]);quad4(S.cove,0xfff3c4,[a2[0],T1-.2,a2[1],a2[0],T1,a2[1],a[0],T1,a[1],a[0],T1-.2,a[1]])}
    if(next&&abs(next[1]-o[1])<1&&next[0]-next[2]-o[0]-o[2]<2.5){const z=ZN((o[0]+o[2]+next[0]-next[2])/2),b=min(o[3],next[3]);for(const s of[-1,1])for(let j=0;j<3;j++){const x=XW(o[1])+s*(b-.35-j*.62),d=2.7-j*.8;box(S.paint,0xf3efe4,x,Y,z,.6,.14,d);slab(S.paint,0xc8622c,x-.27,z-d/2+.03,x+.27,z+d/2-.03,Y-.002,-1)}}
    maps.coveOval(4,XW(o[1]),ZN(o[0]),o[3],o[2],.92,[1,2,3,4]);for(let i=0;i<8;i++){const t=(i+.5)*PI/4;maps.pool(4,XW(o[1])+sin(t)*o[3]*.8,ZN(o[0])+cos(t)*o[2]*.8,2.4,[.46,.40,.28],1)}}
  // even ladders of dark bars let into the floor, as in the photos of the real galleries
  function floorBars(k,inside){for(const[n0,n1,w]of[[68,100,42.3],[68,100,51],[146,190,43.4],[146,190,51.3],[192,232,51.2]])for(let n=n0;n<n1;n+=.57){if((n-n0)%7.98>3.9)continue;const x=XW(w),z=ZN(n);if(!inside(x-.75,z,.2)||!inside(x+.75,z,.2))continue;zone(k,segOf(z),()=>small(()=>inlay(x,z,LV[k])))}}
  // a dark band half a metre wide in the ground floor under the edge of every opening
  function*border(){for(const h of RING[2].holes.slice(0,NVOID)){const s=ccw(h)?1:-1,m=h.length,O=h.map((p,i)=>{const a=h[(i+m-1)%m],b=h[(i+1)%m],n=(u,v)=>{const l=hypot(v[0]-u[0],v[1]-u[1])||1;return[(v[1]-u[1])/l*s,-(v[0]-u[0])/l*s]},p1=n(a,p),p2=n(p,b),k=max(.5,1+p1[0]*p2[0]+p1[1]*p2[1]);return[p[0]+(p1[0]+p2[0])/k*.5,p[1]+(p1[1]+p2[1])/k*.5]});for(let i=0;i<m;i++){const j=(i+1)%m;if(i%9==8)yield;zone(1,segOf(h[i][1]),()=>poly(S.marble,0x6d6050,[h[i],h[j],O[j],O[i]],[],LV[1]+.0032,1))}}}
  // a round lamp let into the ceiling, flush, with a white ring
  const can=(x,H,z)=>small(()=>{at(x,H-.004,z,0,()=>poly(S.matte,0xffffff,RGN,[],0,-1));at(x,H-.008,z,0,()=>disc(.062))}),RGN=Array.from({length:9},(_,i)=>[sin(i*PI/4.5)*.098,cos(i*PI/4.5)*.098]);
  const disc=r=>poly(S.lamp,0xfff2da,Array.from({length:7},(_,i)=>[sin(i*PI/3.5)*r,cos(i*PI/3.5)*r]),[],0,-1);

  // ---- shops
  const w_big=u=>u.w*u.d>260;
  function shop(u){const k=u.f,H=CE[k],sk=sinkOf(),l=lookOf(u.kind),clad=u.hall;u.h=H-.02;u.x1=u.x;u.k=k;
    if(!u.door){const m=u.path?u.path.reduce((a,b)=>b[1]>a[1]?b:a)[0]:0,wd=min(u.w-1,u.w>14?4.6:u.w>9?3.2:2.5),c=max(-u.w/2+wd/2+.45,min(u.w/2-wd/2-.45,u.path?m:u.w>10&&!M.isOpenFront(u)?(u.seed>.5?1:-1)*u.w*.12:0));u.door=[c-wd/2,c+wd/2]}
    // light of this shop, straight on the map
    const c=cos(u.ry),s=sin(u.ry),cx=u.x+s*u.d/2,cz=u.z+c*u.d/2,hw=(abs(c)*u.w+abs(s)*u.d)/2,hd=(abs(s)*u.w+abs(c)*u.d)/2;Object.assign(u,{cx,cz,hw,hd,r:hypot(u.w,u.d)/2});
    if(u.kind=='closed'){here(k,u.x,u.z,u.ry,()=>{const v=floor(u.seed*3),c0=[0xf2efe8,0x24463f,0xe8ded0][v],c1=[0xd06a34,0xe9c46a,0x8a6a50][v];box(S.paint,c0,0,0,.03,u.w,H,.06);box(S.paint,c1,0,0,-.004,u.w,.22,.01);const n=max(1,round(u.w/3.4));for(let i=0;i<n;i++)at((i+.5-n/2)*u.w/n,.75,-.006,PI,()=>{const X=u.w/n;box(S.metal,0x8a8d90,X/2-.01,-.5,0,.03,H-.3,.012);if(i==n-1&&n>1){box(S.paint,0x9a9488,0,-.74,0,.95,2.1,.03);box(S.metal,0xc8cacc,.36,.3,.03,.03,.16,.04);box(S.gloss,0xf0c020,0,1.0,.03,.3,.3,.01)}else face(picS(0),0xffffff,0,0,0,min(X-.3,4.2),1.8,[I.barrier,I.board2,I.board3][(v+(i%2?0:0))%3])});solid[k].push(M.sbox(M.world2(0,.1),u.w,.3,1))});return}
    maps.fill(k,cx-hw,cz-hd,cx+hw,cz+hd,l.light.map(q=>q*.27));
    here(k,u.x,u.z,u.ry,z=>{u.seg=segOf(u.z);if(u.path)for(const p of u.path){const w=world(p[0],0,p[1]/2);maps.fill(k,min(w[0],u.x)-.5,w[2]-.7,max(w[0],u.x)+.5,w[2]+.7,l.light.map(q=>q*.27))}
      shell(u.w,u.d,u.h,u.kind,{clad,u,lamp:(x,zz,a,b,v)=>{const p=world(x,0,zz),q=abs(c)>.7;maps.pool(k,p[0],p[2],2.3,l.light.map(t=>t*(w_big(u)?.46:.42)*(v>.6?1:.8)),1);maps.ceil(k,p[0]-(q?a:b)/2,p[2]-(q?b:a)/2,p[0]+(q?a:b)/2,p[2]+(q?b:a)/2,v)}});
      if(!w_big(u)&&max(...l.light)>.5&&u.w>3){const n=max(1,round((u.d-1)/2.1));for(const q of[-1,1])for(let i=0;i<n;i++){const x=q*(u.w/2-.95),zz=.7+(i+.5)*(u.d-1)/n,p=world(x,0,zz);at(0,0,0,0,()=>can(x,u.h,zz));maps.pool(k,p[0],p[2],1.7,[2.0,1.84,1.55].map((v,j)=>v*l.light[j]),3)}}
      const so=[];if(u.hall){hallFront(u,so)}else M.shopfront(u,u.h,sh,I,so);const w2=M.world2;for(const s of[-1,1])if(!u.hall||(s>0)==(u.a<6)==(u.side=='HE')){const e=u.path?-u.path[s<0?0:u.path.length-1][1]:0;so.push(M.sbox(w2(s*(u.w/2+.1),(u.d-e)/2),.24,u.d+e,1))};so.push(M.sbox(w2(0,u.d+.12),u.w,.26,1));solid[k].push(...so);
      // warm light falling out of the front onto the gallery
      const fp=world(0,0,-1.1);if(!u.hall)maps.pool(k,fp[0],fp[2],min(4,u.w*.5),l.light.map(q=>q*.20),2);
      inner(u,0,z,sk)});
    for(const a of sk.acts)a.unit=u;for(const p of sk.people)p.unit=u;u.acts=sk.acts.slice();
    if(!u.acts.length||!u.acts.some(a=>a.type=='buy')){const p=[u.x+s*min(3,u.d*.4),u.z+c*min(3,u.d*.4)];sk.acts.push({x:p[0],z:p[1],r:2.6,type:'buy',label:'Look around '+u.n,unit:u})}
    put(k,sk)}
  // the goods: detail 0 goes into the big piece of this part of the floor, detail 1 into a piece of its own
  function inner(u,detail,z,sk,cut){const F=FIT[u.kind];if(!F)return;const br=Brand.brand(u);let b=makeCollector({group:F.g,text:t=>detail?slate.text(u,t):sh.text(t,'700','Arial,Helvetica,sans-serif',22,0,1),sink:sk,pile:detail?cut?.pile:null,base:[u.x,LV[u.k],u.z,u.ry]}),fo=z.fo||z.o,fg=z.fg||z.g,i0=fo.i,j0=fg.i;reseed(0);if(br)b=Brand.tint(b,br);const o={brand:br,w:u.w,d:u.d,h:u.h,seed:u.seed,name:u.n,detail,door:u.door.slice(),sect:u.sect,...cut,pile:undefined};try{into(fo,fg,()=>{F.f(b,o);if(br&&!cut?.part&&!M.isOpenFront(u)&&!u.path)Brand.windows(u,br,detail)})}catch(e){if(!u.bad){u.bad=1;console.warn('fit',u.kind,u.n,e.message)}}if(!detail){u.i=[i0,fo.i];u.j=[j0,fg.i]}}
  // open fronts of the departments in the big stores: a low header with the department's name
  function hallFront(u,so){const st=M.styleOf(u),n=(u.sect||'').toUpperCase();box(S.paint,0xf0ece2,0,2.9,.1,u.w,u.h-2.9,.2);for(const s of[-1,1]){box(S.marble,0xcfc8ba,s*(u.w/2-.3),0,.1,.6,u.h,.5);so.push(M.sbox(M.world2(s*(u.w/2-.3),.1),.6,.5,1))}at(0,3.28,-.004,PI,()=>words(sh.text(n,'700','Georgia,serif',30,3),st.fg==0xffffff?0x4a463e:st.fg,0,0,.006,.26,.5,u.w*.6))}

  // ---- the big store at the north end
  function hall(k){const y=LV[k],h=HALL,n=k<4?'Parkson':'Harvey Norman',st=M.styleOf({n,kind:'department',seed:.3}),o=[[h.n0,h.a0],[h.n0,h.a1],[64,h.a1],[64,h.a0]].map(P2),v=k==2||k==3?[h.void.map(P2)]:[],H=y+CE[k];
    zone(k,NS-1,()=>{poly(k<4?S.marble:S.carpet,k<4?0xe9e2d4:0x9a9c9e,o,v,y,1);poly(S.matte,0xf8f7f4,o,k==1||k==2?[h.void.map(P2)]:[],H,-1);for(const s of[-1,1])for(let i=0;i<18;i++){const x=XW(40.5)+s*(k<4?4.4:3.4),z=ZN(5.5+i*3.3);at(x,H-.013,z,0,()=>{disc(.1)});lamp(k,x,z,2.2,[1.35,1.25,1.08])}
      for(let j=0;j<v.length;j++){const q=v[0],cc=ccw(q);for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],alongX=abs(a[0]-b[0])>1;M.edge(cc?a:b,cc?b:a,y,gapUnder(k),1,!alongX,solid[k])}}
      // the end wall, or the street door on the ground floor
      for(const[w,r]of[[h.a0,-PI/2],[h.a1,PI/2]]){at(XW(w),y,ZN(3.95),r,()=>face(S.matte,0xe9e4da,0,0,0,2.1,CE[k]));solid[k].push([XW(w)+(w<40?.12:-.12),ZN(3.95),.24,2.3,0,1])}
      if(k==1)entrance(XW(40.5),ZN(3),PI,11,'parkson');else{at(XW(40.5),y,ZN(3),PI,()=>{face(S.matte,0xe9e4da,0,0,0,11,CE[k]);for(const s of[-1,0,1])face(picS(0,.45),0xffffff,s*3,.6,.03,1.5,2.4,I['post'+(k+s+3)])});solid[k].push([XW(40.5),ZN(2.9),11,.3,0,1])}});
    // the gate to the galleries with the store's name
    here(k,XW(46),ZN(64),PI,()=>{const w=15.8,hh=CE[k],hn=k==4,B=hh-2.95;box(S.matte,hn?0xc3b598:0xb5aea2,0,2.95,.14,w,B,.36);const c=sh.text(hn?n:'PARKSON  \u767e\u76db',hn?'700':'600',hn?'Georgia,serif':'Optima,Candara,Verdana,sans-serif',64,hn?0:3);glowName(c,-3.7,2.95+B*(hn?.56:.5),.325,min(.8,B*.76),6.6,hn?0x161616:0x3a2a20,0xf2f8ff,.05,.02);if(hn)box(S.gloss,0xd0202a,-3.7,3.0,.33,min(4.2,w*.3),.03,.03);for(let i=0;i<(hn?0:4);i++)for(const s of[-1,1]){const x=-3.7+(i-1.5)*1.7;box(S.metal,0x1c2a4a,x+s*.02,0,-.25,.05,1.45,.34);solid[k].push(M.sbox(M.world2(x,-.25),.12,.36,0))}box(S.marble,0xbdb6a8,-7.6,0,.1,.6,hh,.5);box(S.marble,0xbdb6a8,.2,0,.1,.6,hh,.5);
      // display wall beside the gate
      box(S.paint,k==4?0xc3b598:st.bg,4.1,0,-.05,7.3,2.95,.14);for(let i=0;i<4;i++)face(picS(0,.5),0xffffff,1.4+i*1.8,.45,.03,1.5,2.2,I['post'+((i*3+k)%8)]);solid[k].push(M.sbox(M.world2(4.1,-.05),7.6,.3,1),M.sbox(M.world2(-7.6,.1),.6,.5,1))});
    here(k,XW(36.6),ZN(63.9),0,()=>{face(S.matte,0xe9e4da,0,0,0,3.3,CE[k]);solid[k].push(M.sbox(M.world2(0,-.1),3.3,.2,1))})}
  // glass doors to the street; the light outside follows the hour
  function entrance(x,z,ry,w,id){at(x,0,z,ry,()=>{const H=CE[1];for(let i=0;i<=6;i++)box(S.metal,0x8f9294,-w/2+i*w/6,0,-.05,.08,H,.12);box(S.metal,0x8f9294,0,2.5,-.05,w,.1,.14);for(let i=0;i<6;i++){const door=i==2||i==3;pane(-w/2+(i+.5)*w/6,door?2.6:.05,-.05,w/6-.08,H-(door?2.6:.05),0xb8d0ca,.05);if(door)pane(-w/2+(i+.5)*w/6+(i==2?-1:1)*w/7,.05,-.12,w/6-.1,2.4,0xb8d0ca,.06)}
      box(S.carpet,0x3a3a3c,0,.002,1.7,w*.5,.012,2.6,20);face(picS(0,.6),0xffffff,0,2.75,.03,.66,.24,I.exit);for(const s of[-1,1])solid[1].push(M.sbox(M.world2(s*w/3,-.05),w/3-.1,.2,2));solid[1].push(M.sbox(M.world2(0,-.5),w/3,.2,2));const p=world(0,0,1.1);acts[1].push({k:1,x:p[0],z:p[2],r:2.2,t:'exit',door:id,label:id=='main'?'Go out to Jalan Sultan Idris Shah':'Go out to Jalan Sultan Abdul Jalil'});const o=world(0,0,-2.9);outs.push([o[0],o[2],heading(),w]);slab(S.wall,0x8d8a84,-w/2-.1,-3,w/2+.1,-.06,.002);slab(S.matte,0xd8d4ca,-w/2-.1,-3,w/2+.1,-.06,H,-1);for(const s of[-1,1])at(s*(w/2+.02),0,-1.5,-s*PI/2,()=>face(S.matte,0xc9c4b8,0,0,0,3,H))})}
  const outs=[];

  // ---- lifts, toilets, escalators, pillars, kiosks, decoration
  function*fittings(){for(const L of LIFTS)for(const k of L.ks)here(k,L.x,L.z,L.ry,()=>{liftFront(L,k,sh,I,solid[k]);const p=world(0,0,-.9);acts[k].push({k,x:p[0],z:p[2],r:1.9,type:'lift',label:'Call the lift',lift:L.id})});lifts.draw(sh,I);
    // toilets: a tiled passage mouth beside the lifts, and on the ground floor behind the slanted shops
    const wc=(k,x,z,ry,w)=>here(k,x,z,ry,()=>{const h=CE[k];box(S.gloss,0x1d2030,0,2.35,.1,w,h-2.35,.3);for(const s of[-1,1])box(S.wtile,0xe6e2d8,s*(w/2-.1),0,.8,.2,2.35,1.6);face(S.wtile,0xe6e2d8,0,0,-.0,.01,.01);at(0,0,1.6,PI,()=>face(S.wtile,0xd8d4c8,0,0,0,w,2.35));slab(S.wtile,0xc8c4b8,-w/2,0,w/2,1.6,.006);slab(S.matte,0xe8e6e0,-w/2,0,w/2,1.6,2.35,-1);for(const s of[-1,1])at(s*(w/4),0,1.58,PI,()=>{box(S.paint,s<0?0x3a5a7a:0x8a4a5a,0,0,.01,.8,2.05,.04);box(S.metal,0xc8cacc,.28,1,.04,.03,.3,.03)});at(0,2.62,-.06,PI,()=>face(picS(0,.5),0xffffff,0,0,0,.95,.58,I.wc));solid[k].push(M.sbox(M.world2(0,1.6),w,.3,1));for(const s of[-1,1])solid[k].push(M.sbox(M.world2(s*(w/2-.05),.8),.3,1.8,1));const p=world(0,0,.4);acts[k].push({k,x:p[0],z:p[2],r:1.3,type:'wc',label:'Use the toilet'})});
    yield;for(const k of[0,1,2,3,4])wc(k,XW(54),ZN(103.75),-PI/2,2.2);{const d=18.5,n=204.5+17.5/23.51*d,w=38.2-15.7/23.51*d;wc(1,XW(w),ZN(n),atan2(.737,.676),5.4)}
    yield;for(const e of ESC)if(e.up>0||1)here(e.k0,e.x,e.z,atan2(e.dx,e.dz),()=>{M.escalator(e.run,LV[e.k1]-LV[e.k0],e.k0==0||e.k0==4);if(e.up>0){M.bollard(-e.side,-1.35);const q=world(-e.side,0,-1.35),t=world(-e.side,0,e.run+1.35);solid[e.k0].push([q[0],q[2],.16,.16,0,0]);/* no post in the bay over the basement: it is the way out */if(e.k0){at(0,LV[e.k1]-LV[e.k0],0,0,()=>M.bollard(-e.side,e.run+1.35));solid[e.k1].push([t[0],t[2],.16,.16,0,0])}}const r=(k,s0,s1)=>{for(const s of[-1,1]){const p=world(s*.66,0,(s0+s1)/2);solid[k].push([p[0],p[2],.2,s1-s0,atan2(e.dx,e.dz),0])}};const B_=bellyAt(e);r(e.k0,-.9,B_-.2);const c=world(0,0,B_);solid[e.k0].push([c[0],c[2],1.5,.3,atan2(e.dx,e.dz),0]);r(e.k1,e.run-.2,e.run+.9);const d=world(0,0,1.6);maps.shade(e.k0,d[0],d[2],1.5,5,atan2(e.dx,e.dz),.45,.9)});
    yield;for(const k of LIFTS[0].ks)for(const[n,w]of[[97.82,.5],[102.52,.36]])here(k,XW(54.05),ZN(n),-PI/2,()=>{box(S.matte,0xece7dd,0,0,.2,w,CE[k],.4);solid[k].push(M.sbox(M.world2(0,.2),w,.4,1))});
    // the shaft of the basement stairs below the ground floor
    yield;zone(0,segOf(ZN(70)),()=>{const y=LV[0],h=4.75;at(XW(58.2),y,ZN(69.7),PI/2,()=>face(S.matte,0xe6e0d4,0,0,0,8.9,h));at(XW(54.06),y,ZN(69.7),-PI/2,()=>face(S.matte,0xe6e0d4,0,0,0,8.9,h));at(XW(56.1),y,ZN(74.12),0,()=>face(S.matte,0xe6e0d4,0,0,0,4.3,h));slab(S.wall,0x8f8f8c,XW(58.2),ZN(74.1),XW(54),ZN(65.3),y+.004)});maps.fill(0,XW(58.2),ZN(74.2),XW(54),ZN(65),[.28,.26,.23]);
    // basement stairwell rails on the ground floor and the shaft up to the cinema
    yield;zone(1,segOf(ZN(70)),()=>{const a=P2([64.1,54.15]),b=P2([74.1,54.15]);M.edge(a,b,0,gapUnder(1),-1,true,solid[1]);at(XW(58.2),0,ZN(69.7),PI/2,()=>face(S.matte,0xe6e0d4,0,-1.2,0,11.6,5.1));at(XW(56.2),0,ZN(64),PI,()=>face(S.matte,0xe6e0d4,0,-1.2,0,4.4,5.1));slab(S.matte,0xf1eee8,XW(58.3),ZN(76),XW(54),ZN(63.9),CE[1],-1);maps.fill(1,XW(58.3),ZN(76),XW(54),ZN(64),[.26,.245,.21])});
    yield;here(4,XW(21.4),ZN(225.5),0,()=>{for(const s of[-1,1])at(s*2.0,CE[4]-.02,0,-s*PI/2,()=>{face(S.matte,0xd8d2c6,0,0,0,16.4,5.1);face(S.matte,0xd8d2c6,0,0,-.05*0-.12,16.4,5.1,null,1)})});
    // pillars at the openings
    const PL=[[80.6,42.1],[80.6,50],[106.8,42],[106.8,50.1],[92.2,42.1],[92.2,50],[150.6,40.9],[158.8,40.9],[167,40.9],[175.2,40.9],[183.4,40.9],[150.6,49.7],[158.8,49.7],[167,49.7],[175.2,49.7],[183.4,49.7],[196,40.9],[196,49.7],[204.4,49.7],[213,49.7],[221.4,49.4],[229.2,44],[230.6,35.6],[225.6,29.6]];for(const a of[38,142,218,322])PL.push([ROUND.n+cos(a*PI/180)*8.15,ROUND.w+sin(a*PI/180)*8.15]);
    yield;for(const[n,w]of PL)for(const k of[1,2,3,4]){const x=XW(w),z=ZN(n);zone(k,segOf(z),()=>at(0,LV[k],0,0,()=>M.pillar(x,z,.56,k,I,k==1&&abs(n-ROUND.n)<8)));solid[k].push([x,z,1.0,1.0,.6,1]);maps.shade(k,x,z,.9,.9,0,.42,.7)}
    // bare steel wires down the openings; in the main court mirror balls and strings of small lights for the season
    const strings=(n,w,len,s)=>{const x=XW(w),z=ZN(n),y1=LV[4]+CE[4]+.3;zone(4,segOf(z),()=>{box(S.metal,0x6a665e,x,LV[1]+3.2,z,.012,y1-3.2,.012,51);if(len)for(const[dx,dz]of[[.55,.3],[-.4,.55],[.1,-.6]])for(let y=5.4+hash(s,dx)*1.6;y<y1;y+=.42)ball(S.lamp,0xffdca0,x+dx,y,z+dz,.02,.024,4)});for(let i=0;i<len;i++){const y=5.6+(i+.3+.5*hash(s,i))*11/len,k=kAt(y),r=.17+.26*hash(s+i,3),c=(i+s)%3==1?0xe0b850:(i+s)%5==2?0xb8242a:0xe4e8ec;zone(min(4,max(2,k)),segOf(z),()=>{ball(S.chrome,c,x,y,z,r,r,18);cyl(S.metal,0xd8b050,x,y+r-.01,z,.045,.05,.045,8)})}};
    let q=0;for(const[n,w]of[[196,45.5],[200,43],[200,47.5],[205,45],[209,47.5],[209.5,43.4],[214,46.8],[215,42],[219,46],[223,43.5],[225.5,39],[216,38.8],[152,45.3],[158,45.3],[165,45.3],[172,45.3],[179,45.3],[185,45.3],[84,46],[89,46],[101,46]])strings(n,w,n>208?4:n>190?3:0,++q);
    // banners and hanging signs
    yield;for(const k of[1,2,3,4]){const h=CE[k];for(const[n,w,r]of[[108.2,52,0],[190.4,51.9,0],[190.4,39.6,0],[150,51.9,0],[78,52,0],[233.6,44,PI/2],[218,51.8,0]])if(!(k==1&&w<40))here(k,XW(w),ZN(n),r,()=>M.banner(sh,k,h));
      for(const[n,w,r,l]of[[95,52,0,[['LIFTS','liftp'],['TOILETS','wc']]],[122.6,51.8,0,[['ESCALATOR','escp'],['LIFTS','liftp']]],[186.6,51.9,0,[[k<4?'LEVEL '+LEV[k+1]:'CINEMA','escp'],['FOOD COURT 3']]],[232.8,31,PI/2,[['MAIN ENTRANCE'],['LIFTS','liftp']]],[206,52,0,[['ESCALATOR','escp'],['EXIT']]],[70,48,0,[[k<4?'PARKSON':'HARVEY NORMAN'],['LIFTS','liftp']]]])here(k,XW(w),ZN(n),r,()=>M.hangSign(sh,I,l,h));
      for(const[n,w,r]of[[188.2+2,51.6,-PI/2],[110.6,39.4,PI/2],[234.4,36,PI]])here(k,XW(w),ZN(n),r,()=>{M.directory(I);solid[k].push(M.sbox(M.world2(0,0),.9,.6,0));const p=world(0,0,.6);acts[k].push({k,x:p[0],z:p[2],r:1.5,type:'map',label:'Read the floor guide'})});
      for(const[n,w,r]of[[155,50.6,PI/2],[171,50.6,PI/2],[179.4,50.6,PI/2],[155,40,-PI/2],[171,40,-PI/2],[200,50.6,PI/2],[209,50.6,PI/2]]){if(k==1)continue;here(k,XW(w),ZN(n),r+PI,()=>{M.bench();for(const s of[-.42,.42]){const q=world(s,0,.02);seats[k].push({x:q[0],z:q[2],ry:heading()})}solid[k].push(M.sbox(M.world2(0,0),1.6,.5,0));const p=world(0,0,0);acts[k].push({k,x:p[0],z:p[2],r:1.3,type:'sit',label:'Sit down for a while'})});maps.shade(k,XW(w),ZN(n),.5,1.6,0,.4,.4)}
      for(const[n,w]of[[163,50.4],[163,40.2],[207,50.4],[94.4,50.4],[119.6,39.3]]){here(k,XW(w),ZN(n),0,()=>{M.bin()});solid[k].push([XW(w),ZN(n),.4,.4,0,0])}
      for(const[n,w,q]of[[151.2,50.6,1.7],[183,50.6,1.6],[198,50.6,1.8],[232.6,48,2],[81.8,51,1.6],[232.6,25.4,1.8]]){here(k,XW(w),ZN(n),n,()=>small(()=>M.plant(q)));solid[k].push([XW(w),ZN(n),.55,.55,0,0]);maps.shade(k,XW(w),ZN(n),.6,.6,0,.45,.5)}}
  }
  function*kiosksAll(){for(const q of kiosks){yield;const k=q.f,sk=sinkOf();q.k=k;here(k,q.x,q.z,0,()=>{const b=makeCollector({sink:sk});M.kiosk(q,sh,I,b);maps.shade(k,q.x,q.z,q.w,q.l,0,.4,.6);if(!/massage|ITSU|ATM|Cash/i.test(q.n))for(const s of[-1,1])maps.pool(k,q.x,q.z+s*(q.l/2+.6),2.2,[.12,.10,.07],2)});for(const a of sk.acts)a.unit=q;for(const p of sk.people)p.unit=q;for(const s of sk.solid)s[5]=0;put(k,sk)}}
  // what stands on the ground floor: the round cafe, sofas for sale, festive stalls, the big tree
  function*ground(){const k=1,sk=sinkOf(),b=makeCollector({sink:sk}),R=ROUND,cx=XW(R.w),cz=ZN(R.n);
    const sr=data.floors.find(f=>f.id=='G').units.find(u=>u.lot=='G44');if(sr)here(k,cx,cz,0,()=>{const u={n:sr.n,kind:sr.kind,seed:.4,k,f:1,w:15,l:15,x:cx,z:cz};stats.round=u;const circ=(r,n=48)=>Array.from({length:n},(_,i)=>[sin(i/n*2*PI)*r,cos(i/n*2*PI)*r]);poly(S.boards,0x8a5434,circ(7.7).map(p=>[p[0]+0,p[1]]),[],.014);
      // kitchen block with counters, dark roof, name on the four sides
      box(S.paint,0x1c1c1e,0,2.3,0,5.4,.5,4.2);for(const s of[-1,1])for(const t of[-1,1])box(S.metal,0x1c1c1e,s*2.6,0,t*2,.1,2.3,.1);for(const[r,w,d]of[[0,5.4,2.1],[PI,5.4,2.1],[PI/2,4.2,2.7],[-PI/2,4.2,2.7]])at(sin(r)*d,2.55,cos(r)*d,r,()=>words(M.signCell(sh,u,50),0xffffff,0,0,.012,.34,1,w*.7));
      for(const r of[0,PI/2,-PI/2])at(sin(r)*(r?2.35:1.75),0,cos(r)*(r?2.35:1.75),r,()=>{const w=r?3.2:4.6;box(S.wood,0x5a3a26,0,0,0,w,.9,.6);box(S.gloss,0xf2efe8,0,.9,0,w+.06,.05,.68);for(const s of[-1,1])pane(-w*.15,.95,.26*s,w*.6,.46,0xc8dcd6,.06);box(S.metal,0xc0c3c5,-w*.15,1.41,0,w*.6,.03,.54);box(S.soft,0xffe6be,-w*.15,1.395,.18,w*.58,.012,.05);for(let i=0;i<w*.6/.34-1;i++){const x=-w*.45+.24+i*.34,c=[0x6a2a1a,0xf0e2c8,0xc83a4a,0x4a2a1c,0xe0b050,0x8a9a4a][floor(hash(i,r+3)*6)];cyl(S.paint,c,x,.96,.04,.13,.11,.13,12);cyl(S.paint,0xf6f0e2,x,1.07,.04,.13,.012,.125,12);for(let j=0;j<4;j++)ball(S.gloss,0xb82a2a,x+sin(j*1.6)*.08,1.095,.04+cos(j*1.6)*.08,.018,.018,5)}});
      box(S.metal,0xb0b3b5,0,0,-1.7,4.4,1.5,.6);for(let i=0;i<8;i++)cyl(S.gloss,0xf2efe8,-1.8+i*.5,1.5,-1.7,.09,.16,.09,10);for(let i=0;i<6;i++){box(S.metal,0x141414,-2.2+i*.88,1.98,1.9,.02,.32,.02);cyl(S.lamp,0xffdca0,-2.2+i*.88,1.86,1.9,.09,.12,.04,10)}b.solid(0,0,5.4,4.2);
      for(let i=0;i<10;i++){const a=.32+i*2*PI/10,r=5.6;if(abs(sin(a))>.97)continue;at(sin(a)*r,0,cos(a)*r,a+PI/2,()=>{M.table(.38,0xc8a878);cyl(S.gloss,0xf6f2ea,.1,.74,.05,.05,.07,.055,10);for(const s of[-1,1])at(s*.86,0,0,-s*PI/2,()=>M.armchair(i%2?0x2a4f78:0x3a3c40));b.solid(0,0,.7,.7);for(const s of[-1,1]){b.solid(s*.88,0,.6,.6);if((i*2+(s>0?1:0))%5==1)b.guest(s*.80,0,-s*PI/2,'sit')}if(i%3==0)b.act(0,0,1.5,'sit','Sit down at '+u.n)})}
      // low dark fence with gaps
      for(let i=0;i<40;i++){const a=(i+.5)*2*PI/40;if(i%10<2||i%10==9)continue;at(sin(a)*7.6,0,cos(a)*7.6,a,()=>{box(S.metal,0x1c1c1e,0,.06,0,1.15,.05,.04);box(S.metal,0x1c1c1e,0,.82,0,1.2,.05,.05);for(let j=0;j<5;j++)box(S.metal,0x1c1c1e,-.48+j*.24,.06,0,.025,.8,.025);b.solid(0,0,1.2,.1)})}
      for(let i=0;i<4;i++)at(sin(i*PI/2+.6)*6.9,0,cos(i*PI/2+.6)*6.9,0,()=>{M.plant(1.5,0x2a2a2c);b.solid(0,0,.5,.5)});b.staff(-1,1.15,0,'work','tee');b.staff(1.1,.95,0,'idle','tee');b.act(0,2.8,2,'buy','Look at the cakes');for(const s of[-1,1])b.act(s*3.3,0,1.8,'buy','Look at the cakes');maps.shade(k,cx,cz,5.4,4.2,0,.35,1);for(const a of sk.acts)a.unit??=u;for(const p of sk.people)p.unit??=u});
    // furniture sale on a dark carpet
    yield;here(k,XW(45.3),ZN(178),0,()=>{box(S.carpet,0x3a3c40,0,.0,0,6.6,.02,15,4);const col=[0xc8b8a0,0x8a9a3a,0x5a3a34,0x2f5a6a,0x8a8278,0xb87a4a];for(let i=0;i<6;i++){const s=i%2?1:-1,z=-6+floor(i/2)*5.2;at(s*2.2,.02,z,-s*PI/2,()=>{M.sofa(col[i],i%3==0?3:2);b.solid(0,0,2.3,.9);b.act(0,.2,1.5,'sit','Try the sofa')});at(s*.75,.02,z,0,()=>{box(S.wood,0x7a5030,0,.32,0,.6,.05,.9);for(const p of[-1,1])box(S.metal,0x222222,p*.25,0,0,.04,.32,.8);cyl(S.gloss,0xe8e2d4,0,.37,.2,.06,.18,.04,10);b.solid(0,0,.6,.9)})}
      for(const s of[-1,1]){at(s*2.5,0,-8.1+(s>0?0:16),0,()=>{box(S.metal,0x222222,0,0,0,.3,.03,.3);box(S.metal,0x222222,0,0,0,.03,1.6,.03);cyl(S.lamp,0xffdca8,0,1.5,0,.22,.3,.14,14);b.solid(0,0,.3,.3)})}for(const s of[-1,1])at(0,0,s*7.7,s>0?0:PI,()=>{box(S.paint,0xb8302a,0,.7,0,1.6,1.0,.05);box(S.metal,0x222222,0,0,0,.05,.7,.05);words(sh.text('SOFA & BED FAIR','800'),0xffffff,0,1.4,.03,.16,.4,1.4);words(sh.text('UP TO 70% OFF','900'),0xf6e04a,0,1.08,.03,.22,.4,1.4);b.solid(0,0,1.6,.2)})});
    // stalls under red frames
    yield;[[201.4,42.4,'CHRISTMAS COOKIES'],[201.4,48,'FRUIT CAKE & TEA'],[207.6,42.4,'GIFT HAMPERS'],[207.6,48,'NUTS & CHOCOLATE']].forEach(([n,w,t],i)=>here(k,XW(w),ZN(n),w>45?PI/2:-PI/2,()=>{const n0=sk.acts.length;M.stall(sh,I,t,i,b);for(const a of sk.acts.slice(n0))a.unit={n:'the '+t.toLowerCase()+' stall',kind:'bakery',k:1,x:XW(w),z:ZN(n),w:3,l:3,stall:1}}));
    // Christmas: a tall tree of coloured balls, gold arches over a red carpet. Our own design in the spirit of earlier years
    yield;here(k,XW(39.6),ZN(220.6),0,()=>{cyl(S.carpet,0x8a1420,0,0,0,3.1,.14,3.05,32);cyl(S.metal,0xc89a3a,0,.0,0,3.16,.1,3.16,32);const col=[0xb81c28,0xd8a83a,0x1f6a44,0xe8d9a8,0xc83a4a],HT=6.3;show(k,XW(39.6),ZN(220.6),0,15,(o,g,put,n,st)=>{let more;into(o,g,()=>put(()=>{more=xmasTree(col,HT,n,st)}));return more},()=>xmasFar(col,HT));
      at(0,HT+.25,0,0,()=>{for(let i=0;i<5;i++)tilt(0,0,0,0,0,i*2*PI/5,()=>{quad4(S.lamp,0xffd070,[-.09,0,.02,.09,0,.02,.012,.5,.0,-.012,.5,.0]);quad4(S.lamp,0xffd070,[.09,0,-.02,-.09,0,-.02,-.012,.5,.0,.012,.5,.0])})});for(let i=0;i<14;i++){const a=i*.449;at(sin(a)*2.65,.14,cos(a)*2.65,a,()=>{const c=col[i%5],s=.3+.2*hash(i,7);box(S.gloss,c,0,0,0,s,s*.8,s);box(S.gloss,0xf0d48a,0,-.0,0,s*.16,s*.81,s*1.01);box(S.gloss,0xf0d48a,0,0,0,s*1.01,s*.81,s*.16)})}b.solid(0,0,4.6,4.6,0);b.solid(0,0,4.6,4.6,PI/4);b.act(0,3.4,2.2,'photo','Take a photo with the tree');b.act(3.4,0,2.2,'photo','Take a photo with the tree')});maps.shade(k,XW(39.6),ZN(220.6),6,6,0,.3,1);
    yield;here(k,XW(45),ZN(213.5),0,()=>{box(S.carpet,0xa01824,0,.0,0,2.2,.016,8.4,4);
      // seven square frames of gold, each turned ten degrees more than the last; what would go into the floor is cut away
      const h=1.62,cy=1.56;for(let i=0;i<7;i++){const a=i*PI/18,z=3.3-i*1.1;tilt(0,cy,z,0,0,a,()=>{for(let e=0;e<4;e++)tilt(0,0,0,0,0,e*PI/2,()=>{box(S.chrome,0xdcae48,h,-h-.06,0,.12,2*h+.12,.12);box(S.lamp,0xffe2a0,h-.066,-h+.02,0,.012,2*h-.04,.03,63)})});
        const c=cos(a),s=sin(a),hit=[];for(const[p,q]of[[c,s],[-s,c]])for(const g of[-1,1])if(abs(p)>.05){const x=(g*h+cy*q)/p,u=abs(p==c?-s*x-cy*c:c*x-cy*s);if(u<h+.02)hit.push(x)}for(const x of hit)b.solid(x+Math.sign(x)*.12,z,.24,.16)}
      // hedges with glowing sticks on both sides, small trees of gold, green firs with gold balls
      for(const s of[-1,1]){for(const z of[-2.4,1.4])at(s*2.75,0,z,PI/2,()=>{box(S.paint,0xf2ede2,0,0,0,2.6,.26,.42);for(let i=0;i<34;i++){const x=-1.2+i*.072,g=[0x1d4a2c,0x275a34,0x346a3c][i%3];ball(S.cloth,g,x,.33+.03*hash(i,z),(hash(i,4)-.5)*.2,.10,.11,6)}for(let i=0;i<9;i++)cyl(S.lamp,0xffe6b4,-1.16+i*.29,.34,(i%2-.5)*.14,.013,.42+.28*hash(i,s),.011,6);b.solid(0,0,2.6,.45)});
        at(s*2.9,0,-4.4,0,()=>{goldTree(2.5);b.solid(0,0,.9,.9)});at(s*2.7,0,3.9,0,()=>{fir(2.3,3);b.solid(0,0,.9,.9)})}
      at(-4.4,0,1.2,0,()=>{fir(3,5);b.solid(0,0,1.1,1.1)})});
    // big pale fans and circles of broken tile in the floor of the court, round the tree
    yield;zone(k,segOf(ZN(216)),()=>{const cx=XW(39.6),cz=ZN(220.6),P=(a,r)=>[cx+sin(a)*r,cz+cos(a)*r],q=(c,l,y)=>poly(S.terr,c,l,[],LV[k]+y,1),disc_=(c,r,y)=>q(c,Array.from({length:56},(_,i)=>P(i/56*2*PI,r)),y);
      for(let i=0;i<9;i++){const a=i*2*PI/9,[X,Z]=P(a,4.5),fan=(r,c,y)=>q(c,Array.from({length:17},(_,j)=>{const t=a-PI/2+j/16*PI;return[X+sin(t)*r,Z+cos(t)*r]}),y);fan(1.86,0x6d6050,.0032);fan(1.78,0xf3efe6,.0042);fan(1.36,0xcfc2aa,.0052);fan(.96,0xf3efe6,.0062);fan(.5,0x8d7c62,.0072)}disc_(0x6d6050,4.62,.0082);disc_(0xf3efe6,4.5,.0092);disc_(0xcfc2aa,3.95,.0102)});
    // reindeer of gold rods beside the tree
    yield;for(const[n,w,r]of[[216.4,37.4,.7],[215.8,41.4,-.5]])here(k,XW(w),ZN(n),r,()=>{const g=0xe0b04a;tube(S.metal,g,[[0,1.0,-.5],[0,1.06,0],[0,1.02,.45]],.17,8);for(const s of[-1,1])for(const z of[-.45,.4])tube(S.metal,g,[[s*.1,.95,z],[s*.13,.5,z+.04],[s*.12,0,z-.02]],.035,6);tube(S.metal,g,[[0,1.05,.42],[0,1.4,.62],[0,1.62,.7]],.085,7);ball(S.metal,g,0,1.68,.8,.1,.09,8);for(const s of[-1,1]){tube(S.metal,g,[[s*.05,1.74,.7],[s*.2,2.0,.62],[s*.18,2.3,.7]],.018,5);tube(S.metal,g,[[s*.17,1.95,.63],[s*.34,2.1,.7]],.014,5)}b.solid(0,0,.5,1.3)});
    // information counter by the slanted escalators
    yield;here(k,XW(33.6),ZN(230.5),-.6,()=>{for(let i=0;i<9;i++){const a=-1.25+i*.3125;at(sin(a)*1.7,0,cos(a)*1.7,a,()=>{box(S.paint,0xf2efe8,0,0,0,.56,1.0,.3);box(S.paint,0xd06a34,0,.12,.152,.56,.1,.01,16);box(S.gloss,0x4a3a30,0,1.0,0,.6,.05,.46)})}at(0,2.2,0,0,()=>{for(const s of[0,PI])at(0,0,0,s,()=>{face(S.paint,0xd06a34,0,0,.04,1.9,.5);words(sh.text('INFORMATION','700'),0xffffff,0,.25,.05,.22,.7,1.7)})});for(const s of[-1,1])box(S.metal,0x9a9d9f,s*.9,0,0,.05,2.2,.05);b.solid(0,1,2.6,1.4);b.staff(0,.5,0,'idle','office');b.act(0,2.4,1.8,'info','Ask at the information counter')});
    put(k,sk)}
  // the car park levels: only as much as one sees from the lift
  function park(){const car=(x,z,ry,c)=>at(x,0,z,ry,()=>parked(c,c&1?1:0));
    const bay=(k,list)=>list.forEach(([n,w,r,c],i)=>{const x=XW(w),z=ZN(n);zone(k,segOf(z),()=>at(0,LV[k],0,0,()=>{for(const s of[-1,1])at(x,0,z,r,()=>box(S.paint,0xf0eee4,s*1.25,.0,0,.1,.008,4.8,4));if(c)car(x,z,r,c)}));if(c){solid[k].push([x,z,1.8,4.2,r,0]);maps.shade(k,x,z,1.8,4.2,r,.55,.6)}});
    const C=[0xc8ccd0,0x2a2c30,0x8a1c24,0,0xe8e8e4,0x2a4a7a,0,0x6a6e72];bay(5,Array.from({length:14},(_,i)=>[217.4+floor(i/2)*2.6,i%2?14.4:2.8,PI/2*(i%2?1:-1),C[(i*3)%8]]));
    for(const n of[218,226,234])zone(5,segOf(ZN(n)),()=>at(0,LV[5],0,0,()=>{box(S.wall,0xc8c6c0,XW(8.6),0,ZN(n),.7,3.2,.7);box(S.paint,0xd8707a,XW(8.6),.6,ZN(n),.72,.9,.72);solid[5].push([XW(8.6),ZN(n),.7,.7,0,1])}))}

  // ================= building, spread over short steps =================
  // a showpiece: a full model within R metres of the camera, a light one farther away and in the floor mirror
  const shows=[];function show(k,x,z,ry,R,near,far){const f=[new Rec(4000),new Rec(64)],put=g=>{setFloor(LV[k]);at(x,LV[k],z,ry,g)};withPen([1,0,0,0,1,0,0,0,1,0,0,0],()=>into(...f,()=>put(far)));shows.push({k,x,z,R,near,put,f,n:null,seg:segOf(z)})}
  const showMesh=(s,r)=>r.map((q,i)=>{const m=q.mesh(i?MAT.glass:MAT.solid);if(m){m.renderOrder=i?2:.01;m.userData.k=s.k;m.visible=false;scene.add(m)}return m}).filter(m=>m);
  const showOne=s=>{s.f=showMesh(s,s.f);if(quality)s.t=s.f.map(m=>twin(m))};
  // the full models come in pieces while the player already walks about; until then the light one stands there
  function*showNear(s){const r=[new Rec(60000),new Rec(2000)],st={};for(let n=0;s.near(r[0],r[1],s.put,n,st)===true;n++)yield;yield;const q=showMesh(s,r);for(const m of q)yield m;s.n=q;s.near=null}
  // the parked cars of B1: a few full models, each drawn many times; phones and the first moments have the light ones. Turned models are made apart, because the light on them is worked out from their own shape
  const FLEET=quality?{l:[new Rec(4000),new Rec(64)],lm:[],m:[],kinds:(quality>1?[['sedan',0xd4d6d8],['hatch',0x2a2d31],['mpv',0x6e1a20]]:[['sedan',0xd4d6d8],['hatch',0x33475e]]).flatMap(([t,c])=>[1,0].map(r=>({t,c,r,at:[]})))}:null;
  const fleet=FLEET&&((x,z,r,i,lite)=>{const q=FLEET.kinds.filter(f=>f.r==r);q[i%q.length].at.push([x,z]);into(...FLEET.l,lite)});
  function*fleetNear(){for(const f of FLEET.kinds){if(!f.at.length)continue;const a=new Rec(60000),g=new Rec(2000);prizeCar(a,g,p=>{setFloor(LV[0]);at(0,LV[0],0,f.r?PI/2:-PI/2,p)},f.c,FLEET.plate[FLEET.kinds.indexOf(f)],f.t);yield;for(const[i,r]of[a,g].entries()){const b=r.mesh(i?MAT.glass:MAT.solid);if(!b)continue;const m=new T.InstancedMesh(b.geometry,b.material,f.at.length),M4=new T.Matrix4();f.at.forEach(([x,z],n)=>m.setMatrixAt(n,M4.makeTranslation(x,0,z)));m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=i?2:.01;m.userData.k=0;m.visible=false;scene.add(m);FLEET.m.push(m);yield m}}FLEET.done=1}
  const fleetTick=(all,cz,ck)=>{if(!FLEET)return;const v=all||ck==0&&cz<ZN(48);for(const m of FLEET.lm)m.visible=v&&!FLEET.done;for(const m of FLEET.m)m.visible=v&&!!FLEET.done};
  const showTick=(all,cx,cz,ck)=>{for(const s of shows){if(!s.f[0]?.isMesh)continue;const v=all||!!zones[s.k][s.seg].m[0]?.visible,d=hypot(s.x-cx,s.z-cz),n=!!s.n&&(all||d<s.R&&abs(s.k-ck)<2);for(const m of s.f)m.visible=v&&(all||!n);if(s.n)for(const m of s.n)m.visible=v&&n;if(s.t)for(const m of s.t)m.visible=all||v&&s.k==ck&&d<32}};
  // quiet: built while the player still walks outside, a few milliseconds of each picture; fast: behind the black screen
  let slice=performance.now(),lastS=slice,fast=!quiet;const mark=n=>(stats.T??=[]).push([n,performance.now()-t0|0]);const breathe=async()=>{if(dead)await new Promise(()=>{});const t=performance.now();stats.block?.(t-slice);if(!fast&&t-slice>(stats.slow?.[0]||0))stats.slow=[+(t-slice).toFixed(1),stats.T?.at(-1)?.[0]||'start'];if(t-slice>(fast?250:slice-lastS<60?2.2:min(60,(slice-lastS)*.12))){await(fast?new Promise(r=>setTimeout(r)):nextFrame());lastS=t;slice=performance.now()}};
  const zoneMeshes=(k,s)=>{const z=zones[k][s];if(z.done)return;z.done=1;for(const[r,m,n,l,t]of[[z.o,MAT.solid,0,z.m,z.r],[z.g,MAT.glass,1,z.m,z.r],[z.fo,MAT.solid,0,z.f,z.rf],[z.fg,MAT.glass,1,z.f,z.rf]]){const q=r.mesh(m);if(!q)continue;q.renderOrder=n?2:0;q.userData.k=k;if(l==z.f)q.userData.fit=1;l[n]=q;scene.add(q);if(quality)t[n]=twin(q)}z.o=z.g=z.fo=z.fg=null};
  // the same piece once more, seen only by the camera of the floor mirror
  const twin=q=>{const t=new T.Mesh(q.geometry,q.renderOrder>1?MAT.mGlass:MAT.mSolid);t.matrixAutoUpdate=false;t.renderOrder=q.renderOrder;t.layers.set(1);t.userData.twin=1;scene.add(t);return t};
  const t0=performance.now();
  const ready=(async()=>{const[J]=await Promise.all([plans(),loadFits(),patterns().ready,loadGoods().then(()=>goods=true).catch(e=>console.warn('goods',e.message))]);data=J;slice=performance.now();const p=plan(J);units=p.units;kiosks=p.kiosks;await breathe();mark('files');if(dead)return;
    const go=async g=>{let q;while(!(q=g.next()).done)await breathe();await breathe();return q.value};for(let k=0;k<NF;k++)await go(galleries(k));for(const u of units){shop(u);await breathe()}
    mark('shops');for(const k of[1,2,3,4]){hall(k);await breathe()}zone(1,segOf(ZN(231)),()=>entrance(XW(-10.4),ZN(231),-PI/2,10,'main'));await breathe();await go(fittings());await go(kiosksAll());await go(ground());const hd={show,here,zone,segOf,maps,sh,I,sinkOf,put,solid,LV,CE,CELLS,world,fleet,plate:q=>{if(FLEET)FLEET.plate=q},film:units.find(u=>u.kind=='cinema'),free:freeAt,way:wayAt,box4:k=>{const o=RING[k].out,x=o.map(p=>p[0]),z=o.map(p=>p[1]);return[min(...x),min(...z),max(...x),max(...z)]},collect:sk=>makeCollector({sink:sk})};await go(basement(hd));await go(cinema(hd));coffeeHall(hd,units.find(u=>u.n=='Starbucks'&&u.w*u.d>150)||{none:1});await breathe();stats.dress=await gallery({...hd,here:(k,x,z,r,f)=>here(k,x,z,r,q=>small(()=>f(q)))},breathe);near4.clear();park();await breathe();
    mark('things');await breathe();for(let k=0;k<NF;k++){let n=0;for(const s of solid[k])if(!s[5]&&s[2]*s[3]>.25&&s[2]<8){maps.shade(k,s[0],s[1],s[2],s[3],s[4],.3,.45);if(!(++n%24))await breathe()}}
    for(const k of[2,3,4])maps.opening(k,HOLES[k].map(h=>h.q));await breathe();maps.skylight([]);await breathe();const b0=performance.now();const sg=maps.sig,rd=await Maps.load();stats.ready=!!rd&&rd.sig==sg;if(rd&&!stats.ready)console.warn('light: the lamps have changed, run _light-bake.mjs');const{lt,ct}=stats.ready?(await breathe(),maps.finish(rd.ul,rd.u1,rd.u2)):await maps.bake(solid,breathe);LT=lt;stats.sig=sg;Maps.got=null;stats.bake=performance.now()-b0|0;await breathe();mark('light');const all4=await stack([sh.c,...SHEETS],quality?2048:1024,breathe);MAT=materials(all4,slate.tex,lt,ct,{lod:quality>1?0:.6});mark('sheets');await breathe();
    for(let k=0;k<NF;k++){grid(k);await breathe();const L=acts[k].slice(),bad=new Set();for(const a of L){if(a.type=='sit'&&!canReach(k,a))bad.add(a);await breathe()}acts[k]=acts[k].filter(a=>!bad.has(a))}LANE=await go(lanes(WAY,onRound,freeWay));stats.lane=LANE.map(l=>l.bad.length);await go(trips.build());stats.trips=trips.lost;mark('paths');const first=[1,2,3,4,0,5,6];for(const k of first)for(let s=NS;s>=0;s--){zoneMeshes(k,s);await breathe()}
    // run every kind of shop once while the screen is still dark, so that the first ones on the way do not cost more than the rest
    mark('meshes');const did=new Set(),w0=performance.now();for(const u of units)if(FIT[u.kind]&&!did.has(u.kind)&&performance.now()-w0<700&&!fast){did.add(u.kind);draw1(u);slate.free(u);await breathe()}stats.warm=performance.now()-w0|0;
    for(const s of shows){showOne(s);await breathe()}lifts.mesh(MAT,quality);if(FLEET)FLEET.lm=showMesh({k:0},FLEET.l);await breathe();stairs();street();await breathe();stats.sheet=[...sh.a.map(a=>a.y),sh.b.r,sh.b.y,sh.b.end];sh.c.width=sh.c.height=1;stats.build=performance.now()-t0|0;stats.units=units.length;stats.kiosks=kiosks.length;crowdStart();built=true;tick(0,true);mark('end')})().catch(e=>{console.error('mall',e);throw e});
  let built=false;
  // moving steps of all escalators in one draw
  function stairs(){const N=ESC.reduce((a,e)=>a+stepsOf(e.run),0),g=new T.BoxGeometry(.94,.2,1),m=new T.MeshStandardNodeMaterial({roughness:.45,metalness:.5,color:0x3c3e42});const A=new Float32Array(N*4),B=new Float32Array(N*4);let o=0;for(const e of ESC){const n=stepsOf(e.run);for(let j=0;j<n;j++,o+=4){A.set([e.x,LV[e.k0],e.z,atan2(e.dx,e.dz)],o);B.set([e.run,LV[e.k1]-LV[e.k0],j/n,e.up*n],o)}}steps=stepMesh(g,m,A,B,N);scene.add(steps)}
  // the street seen through the glass doors
  function street(){for(const[x,z,ry,w]of outs){const o=streetPanel(w*1.06,5);o.position.set(x,2.0,z);o.rotation.y=ry;scene.add(o)}}

  // ---- collision: small cells per floor
  const cells=LV.map(()=>new Map()),CELL=4;
  function grid(k,L=solid[k]){for(const s of L){const c=abs(cos(s[4])),n=abs(sin(s[4])),hx=(c*s[2]+n*s[3])/2+.5,hz=(n*s[2]+c*s[3])/2+.5,q={x:s[0],z:s[1],a:s[2]/2,b:s[3]/2,c:cos(s[4]),s:sin(s[4]),tall:s[5]};for(let i=floor((s[0]-hx)/CELL);i<=floor((s[0]+hx)/CELL);i++)for(let j=floor((s[1]-hz)/CELL);j<=floor((s[1]+hz)/CELL);j++){const key=i*1000+j;let l=cells[k].get(key);l||cells[k].set(key,l=[]);l.push(q)}}}
  // a seat counts only if one can walk up to it: from the free places round it one must get 3 metres away
  const canReach=(k,a)=>{const G=.3,n=13,W=2*n+1,seen=new Uint8Array(W*W),q=[],free_=(i,j)=>{const x=a.x+(i-n)*G,z=a.z+(j-n)*G;for(const s of near(k,x,z)){const dx=x-s.x,dz=z-s.z;if(abs(dx*s.c-dz*s.s)<s.a+.27&&abs(dx*s.s+dz*s.c)<s.b+.27)return false}return true};
    for(let i=0;i<W;i++)for(let j=0;j<W;j++)if(hypot(i-n,j-n)*G<a.r-.1&&free_(i,j)){seen[i*W+j]=1;q.push([i,j])}for(let h=0;h<q.length;h++){const[i,j]=q[h];if(hypot(i-n,j-n)*G>3)return true;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+u,J=j+v;if(I<0||J<0||I>=W||J>=W||seen[I*W+J])continue;seen[I*W+J]=1;if(free_(I,J))q.push([I,J])}}return false};
  const near=(k,x,z)=>cells[k].get(floor(x/CELL)*1000+floor(z/CELL))||NONE;
  const lane=(e,x,z)=>{const dx=x-e.x,dz=z-e.z;return[dx*e.dx+dz*e.dz,dx*e.dz-dz*e.dx]};
  function collide(o,r){if(o.k===undefined&&M_.o){o.k=M_.o.k??1;o.t_=1}if(!o.t_)M_.o=o;/* a spot somebody only tries out has no level yet: it is tried on yours, and it is not you */o.k??=1;o.h??=LV[o.k];
    // sitting: stays until he is moved by the keys, then stands in front of the seat
    if(o.seat){const q=o.seat;if(hypot(o.x-q.x,o.z-q.z)<.004){o.x=q.x;o.z=q.z;o.h=LV[o.k];return}q.by=null;o.seat=null;o.x=q.x+sin(q.ry)*.55;o.z=q.z+cos(q.ry)*.55}
    if(lifts.collide(o,r))return;
    for(const e of ESC){const dx=o.x-e.x,dz=o.z-e.z;if(abs(dx)+abs(dz)>24)continue;const s=dx*e.dx+dz*e.dz,t=dx*e.dz-dz*e.dx;if(abs(t)>.62||s<-.05||s>e.run+.05)continue;const y=LV[e.k0]+stepY(e,s,clock.value);if(abs(y-o.h)>.75)continue;const q=max(-.2,min(.2,t));o.x+=(q-t)*e.dz;o.z-=(q-t)*e.dx;o.h=y;o.on=e;o.k=s>e.run/2?e.k1:e.k0;return}
    if(o.on){o.k=kAt(o.h+.3);o.on=null}o.h=LV[o.k];
    for(let it=0;it<2;it++)for(const q of near(o.k,o.x,o.z)){const dx=o.x-q.x,dz=o.z-q.z;let u=dx*q.c-dz*q.s,v=dx*q.s+dz*q.c;const a=q.a+r-abs(u),b=q.b+r-abs(v);if(a<=0||b<=0)continue;const ex=abs(u)-q.a,ez=abs(v)-q.b;if(ex>0&&ez>0){const d=hypot(ex,ez);if(d>=r)continue;const m=(r-d)/(d||1);u+=Math.sign(u)*ex*m;v+=Math.sign(v)*ez*m}else if(a<b)u+=(u<0?-1:1)*a;else v+=(v<0?-1:1)*b;o.x=q.x+u*q.c+v*q.s;o.z=q.z-u*q.s+v*q.c}}
  const solidAt=(k,x,z,m)=>{for(const q of near(k,x,z)){if(!q.tall)continue;const dx=x-q.x,dz=z-q.z;if(abs(dx*q.c-dz*q.s)<q.a+m&&abs(dx*q.s+dz*q.c)<q.b+m)return true}return false};
  const blocked=(x,y,z,m)=>{if(M_.o?.car){const q=lifts.blocked(M_.o.car,x,y,z,m);if(q!==null)return q}else if(lifts.shut(x,y,z,m))return true;for(let k=1;k<NF;k++)if(y>LV[k]-gapUnder(k)-m&&y<LV[k]+m)return!inHole(k,x,z);if(y>LV[6]+CE[6]-m||y<LV[0]+m)return true;return solidAt(kAt(y),x,z,m)};
  const camRoom=(t,d,mx)=>{for(let s=.12;s<=mx+.12;s+=.12)if(blocked(t.x+d.x*s,t.y+d.y*s,t.z+d.z*s,.1))return max(.3,s-.28);return mx};
  const clearLine=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=hypot(dx,dy,dz)||1;for(let s=.15;s<l;s+=.12)if(blocked(a.x+dx/l*s,a.y+dy/l*s,a.z+dz/l*s,.04))return max(.2,s-.15);return l};

  // ================= shops near you in full detail =================
  let hot=[],busyU=null;const area=u=>u.w*u.d,dUnit=(u,x,z)=>hypot(max(0,abs(x-u.cx)-u.hw),max(0,abs(z-u.cz)-u.hd));
  const zero=(u,on)=>{const z=zones[u.k][u.seg];for(const[m,r,key]of[[z.f[0],u.i,'I0'],[z.f[1],u.j,'J0']]){if(!m||!r||r[1]<=r[0])continue;const ix=m.geometry.index,n=r[1]-r[0];if(on){u[key]??=ix.array.slice(r[0],r[1]);ix.array.fill(0,r[0],r[1])}else if(u[key])ix.array.set(u[key],r[0]);ix.addUpdateRange(r[0],n);ix.needsUpdate=true}};
  const rec=[new Rec(30000),new Rec(4000)];
  // one shop at a time and one step per frame: its shapes, the solid mesh, the see-through mesh, then into the scene
  let job=null,goods=false;
  const draw1=(u,cut)=>{const [o,g]=rec,z={o,g};if(!cut?.part){o.clear();g.clear()}into(o,g,()=>{setFloor(LV[u.k]);at(u.x,LV[u.k],u.z,u.ry,()=>inner(u,1,z,sinkOf(),cut))})};
  // a file of shop insides may offer PARTS(kind,o): a big shop then comes in n parts, one per frame
  const sharpen=u=>{let n=1;try{n=max(1,FIT[u.kind].parts?.(u.kind,{w:u.w,d:u.d,h:u.h,seed:u.seed,name:u.n,detail:1,door:u.door.slice(),sect:u.sect})|0)}catch{}job={u,st:0,m:[],p:0,n}};
  function work(){const j=job,u=j.u,t=performance.now();if(!hot.includes(u)){job=null;return}
    if(!j.st){if(!j.pile&&goods){const G_=new T.Group();G_.position.set(u.x,LV[u.k],u.z);G_.rotation.y=u.ry;G_.updateMatrixWorld();G_.matrixAutoUpdate=false;j.pile=new Pile(G_,{light:.35+.75*lightAt(LT,u.k,u.cx,u.cz,1.3,[0,0,0,0])[0]});if(u.kind=='supermarket')j.pile.areas=4}draw1(u,j.n>1?{part:j.p,parts:j.n,pile:j.pile}:{pile:j.pile});if(++j.p<j.n)j.st=-1}else if(j.st==3&&j.pile?.list.length){split(u,j.pile);j.pile=null;j.st=2}
    else if(j.st<3){const q=rec[j.st-1].mesh(j.st==1?MAT.hi:MAT.hiGlass);if(q){q.userData.fade=0;q.renderOrder=j.st==2?3:.01;j.m.push(q)}}
    else{if(u.areas)scene.add(u.areas.G);for(const q of j.m){scene.add(q);if(quality)(u.tw??=[]).push(twin(q))}u.full=j.m;u.fade=0;slate.flush();job=null}
    const e=performance.now()-t;j.st++;stats.sharp=max(stats.sharp||0,e);if(j.st<2){stats.sharpN=(stats.sharpN||0)+1;stats.sharpSum=(stats.sharpSum||0)+e}}
  const soften=u=>{if(job?.u===u)job=null;for(const m of u.full||[]){scene.remove(m);m.geometry.dispose()}for(const m of u.tw||[])scene.remove(m);u.tw=u.full=null;if(u.areas){scene.remove(u.areas.G);for(const a of u.areas)a.p?.dispose();u.areas=null}if(u.zero){zero(u,false);u.zero=0}slate.free(u)};
  // the real goods of a shop: a small shop is one piece, a hall is cut into areas of about 8 x 8 m. At most one area is made per frame, the nearest first;
  // a supermarket has areas of 4 m that come within 3.5 m of you, before that its shelves show blocks, and go from 5.5 m on;
  // while the areas of the halls need too many pieces or triangles the farthest ones are put away (others beyond 12 m)
  const split=(u,p)=>{const L=p.list,G=new Map(),q=p.areas||8,big=!!p.areas||max(u.w,u.d)>13&&L.length>600,nx=max(1,round(u.w/q)),nz=max(1,round(u.d/q)),out=[];out.G=p.parent;for(const o of L){const i=big?max(0,min(nx-1,floor((o.x/u.w+.5)*nx)))*99+max(0,min(nz-1,floor(o.z/u.d*nz))):0;let a=G.get(i);if(!a){G.set(i,a={L:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,p:null,big,R:p.areas?3.5:1e9,l:p.light});out.push(a)}a.L.push(o);a.x0=min(a.x0,o.x);a.x1=max(a.x1,o.x);a.z0=min(a.z0,o.z);a.z1=max(a.z1,o.z)}p.list=[];u.areas=out};
  function stock(x,z){let best=null,bd=1e9,far=null,fd=0,calls=0,tris=0;for(const u of hot){if(!u.areas)continue;const c=cos(u.ry),s=sin(u.ry),dx=x-u.x,dz=z-u.z,X=dx*c-dz*s,Z=dx*s+dz*c;for(const a of u.areas){const d=hypot(max(0,a.x0-X,X-a.x1),max(0,a.z0-Z,Z-a.z1));if(a.p){if(a.big){calls+=a.n;tris+=a.t;const e=d-(a.R<9?5.5:12);if(e>fd){fd=e;far=a}}}else if(d<bd&&d<a.R){bd=d;best=a;best.G=u.areas.G}}}
    stats.goods=[calls,tris];stats.wait=!!best;const full=calls>22||tris>84000;if(far&&full&&(calls>30||tris>90000||best&&bd<9)){far.p.dispose();far.p=null;return}
    if(!best||best.big&&full&&bd>9)return;const t=performance.now(),p=new Pile(best.G,{light:best.l,size:best.R<9?99:2.4});p.list=best.L.slice();p.commit();const q=p.stats;best.p=p;best.n=q.calls;best.t=q.far;const e=performance.now()-t;stats.stockN=(stats.stockN||0)+1;stats.stock=max(stats.stock||0,e)}
  function detail(x,z,k,dt){if(job)work();else stock(x,z);for(let i=hot.length-1;i>=0;i--){const u=hot[i];if(!u.full)continue;if(u.fade<1){u.fade=min(1,u.fade+dt*2.6);for(const m of u.full)m.userData.fade=u.fade;if(u.fade>=1){zero(u,true);u.zero=1;for(const m of u.full)m.material=m.renderOrder==3?MAT.glass:MAT.solid}}}
    if(slow%3||job)return;const R=quality?14:11;let best=null,bd=R;for(const u of units){if(u.k!=k||!FIT[u.kind]||u.kind=='closed')continue;const d=dUnit(u,x,z);if(!u.full&&!hot.includes(u)&&d<bd){bd=d;best=u}}
    let tri=0;for(let i=hot.length-1;i>=0;i--){const u=hot[i];if(u.k!=k||dUnit(u,x,z)>R+7){soften(u);hot.splice(i,1)}else tri+=min(60000,area(u)>150?14000+100*(area(u)-150):14000)}
    if(best){const max_=quality>1?8:quality?6:4;if(hot.length>=max_||tri>260000){let w=null,wd=bd+3;for(const u of hot){const d=dUnit(u,x,z);if(d>wd){wd=d;w=u}}if(!w)return;soften(w);hot.splice(hot.indexOf(w),1)}hot.push(best);sharpen(best)}}

  // ================= people =================
  const people=[],LOOKS=[{g:'f',e:'m',a:'y'},{g:'m',e:'c',a:'y'},{g:'f',e:'c',a:'y'},{g:'m',e:'m',a:'y'},{g:'f',e:'i',a:'y'},{g:'m',e:'i',a:'m'},{g:'f',e:'m',a:'o'},{g:'m',e:'c',a:'o'},{g:'f',e:'c',a:'m'},{g:'m',e:'m',a:'m'},{g:'f',e:'i',a:'o'},{g:'m',e:'i',a:'y'}];
  // closed walks along the galleries, [n,w]
// found by S/tools/sw/mallsim.mjs (FIX=floors): 70 cm of free floor on both sides wherever there is room, and never over the ground of an escalator (escAt in mallmove.js)
  const ROUNDS=[[[57.4,36],[56.4,48.6],[66,50.4],[79,46.8],[84,46.8],[107.5,46.8],[107.5,45.4],[84,45.4],[79,45.4],[67,45.4],[61,43.8],[60.4,38.4]],
    [[67,51.6],[106.2,52.4],[118,51.8],[125.6,53.8],[126.2,54.4],[138.6,54.8],[141.8,53.2],[147,51.8],[189.4,52.8],[212,51.6],[230,51],[230.8,41.4],[230,40],[227.2,32.4],[228,20],[227.9,-5],[234.2,-5],[234.2,18],[228,28],[224.8,28],[218.4,30],[212,34.6],[205,39.6],[196.6,39.6],[194.6,39.2],[191.8,40],[190,39.7],[174.4,39.3],[166,42.9],[150,42.5],[147,39.6],[141.8,38.8],[138.6,36],[126.6,36.2],[122.6,39.4],[119,40.6],[118,39.6],[109.6,40.8],[108.8,39.6],[67,40.2],[65,41.2],[64.4,42.7],[62.6,42],[60,37.1],[8,37.1],[6.6,40.6],[8,44.2],[60,44.2],[65,43.8]],
    [[67,51.9],[108,51.9],[118,52.6],[125.2,53],[126.2,54.4],[132.7,55.6],[138.6,54.8],[141.8,53.2],[147,51.9],[190,52.9],[222,52],[233.4,49.2],[234.2,43.2],[233,33.6],[231,27.2],[224.2,25.6],[210.2,34],[211.6,36],[205,39.6],[190.2,39.2],[149.2,38.4],[147,39.5],[140.2,37.5],[137,36.6],[132.7,34.8],[126.2,36],[122.6,39.6],[119,40.4],[118,39.4],[109.6,40.6],[108,39.8],[67,40.2],[65,41.2],[64.2,42.4],[62.6,42],[60,37.1],[8,37.1],[6.6,40.6],[8,44.2],[60,44.2],[65,43.8]],
    [[67,51.9],[108,51.9],[118,52.4],[125.6,53.2],[127.8,54],[132.7,55.6],[138.6,54.4],[141.4,52.8],[147,51.9],[189.4,52.7],[222,52],[233.4,49.2],[234.2,43.2],[233,33.6],[231,27.2],[218.6,29.2],[211.6,36],[205,39.6],[190.2,39.2],[149.2,38.4],[147,39.5],[140.2,37.5],[132.7,34.8],[126.2,36],[124.2,40],[119,40.4],[118,39.4],[109.6,40.6],[108,39.8],[67,40.2],[65,41.2],[64.2,42.4],[62.6,42],[60,37.1],[8,37.1],[6.6,40.6],[8,44.2],[60,44.2],[65,43.8],[65,48.6]],
    [[67,51.9],[108,51.9],[118,52.6],[125.6,53.8],[126.2,54.4],[132.7,55.6],[138.6,54.8],[141.8,53.2],[147,51.9],[190,52.9],[222,52],[233.4,49.2],[234.2,43.2],[233,33.6],[231,27.2],[229.4,24],[225,24.2],[216.6,30.4],[211.6,36],[205,39.6],[184.4,39.6],[182.4,39.4],[180.8,39.6],[178.6,39.4],[169.6,38.8],[167.6,39.5],[163.2,39.5],[161.4,39.6],[154.4,38.8],[151.6,39.6],[147,39.5],[141.4,38.3],[138.8,35.8],[132.7,34.8],[127.1,35.6],[126.2,36],[122.6,39.2],[119.4,40.8],[118,39.4],[109.6,40.6],[108,39.8],[67,40.2],[65,41.2],[60.2,38],[8,37.1],[6.6,40.6],[8,44.2],[60,44.2],[65,43.8]],
    [[212.4,3],[212.4,15],[234,10.8],[214,10.8]],
    [[213.6,30],[217,30],[218.8,25.2],[229.2,25.2],[232.6,30],[236.8,30.4],[237.5,26],[237.2,16.4],[236.4,8.2],[231,7.9],[219,7.9],[213.6,8.2],[212.8,12],[212.6,24],[212.2,27.6]]];
  const WAY=ROUNDS.map(w=>{const p=w.map(P2),l=[0];for(let i=1;i<=p.length;i++){const a=p[i-1],b=p[i%p.length];l.push(l[i-1]+hypot(b[0]-a[0],b[1]-a[1]))}return{p,l,L:l[l.length-1]}});
  const onWay=(k,s,out)=>{const w=WAY[k];s=((s%w.L)+w.L)%w.L;let i=0;while(i<w.p.length-1&&w.l[i+1]<s)i++;const a=w.p[i],b=w.p[(i+1)%w.p.length],f=(s-w.l[i])/(w.l[i+1]-w.l[i]||1);out.x=a[0]+(b[0]-a[0])*f;out.z=a[1]+(b[1]-a[1])*f;out.r=atan2(b[0]-a[0],b[1]-a[1]);return out};
  // the same way with its corners rounded off, for people who walk beside its middle line
  const oa={},ob={},onRound=(k,s,out)=>{onWay(k,s-1.1,oa);onWay(k,s+1.1,ob);out.x=(oa.x+ob.x)/2;out.z=(oa.z+ob.z)/2;out.r=atan2(ob.x-oa.x,ob.z-oa.z);return out};
  const tmp={x:0,z:0,r:0},NP=quality>1?18:quality?13:8;
  // who is here: [id of the body, duty, clothes]. Duty: '' a shopper, 'polo' staff in a shirt of the shop's colour, 'apron' staff where food is made
  const CAST=[['f_c7','polo'],['f_m1','',0x2f7f8a],['m_i4','apron'],['m_c1',''],['m_c3','polo'],['f_mo','',0x8a4f6e],['f_c2',''],['f_i3','polo'],['m_m1',''],['f_c1','apron'],['m_i1',''],['m_m2',''],['m_c2','polo'],['m_mo',''],['f_c6',''],['m_i3','polo'],['f_i1',''],['m_co',''],['f_c3','polo'],['f_co','']];
  const shirt=u=>{if(!u||/watch|jewel|department|optical|electronics|service|beauty|cinema/.test(u.kind||''))return 0xdfe6ea;const c=M.styleOf(u),l=v=>((v>>16&255)*.3+(v>>8&255)*.6+(v&255)*.1)/255;return l(c.bg)<.78&&l(c.bg)>.12?c.bg:l(c.fg)<.78&&l(c.fg)>.12?c.fg:0x34506e};
  // walkers: every one has a place on the round of a floor. Near you one of the real bodies takes the place over, farther away the simple copy is drawn
  const KINDS=CAST.filter(c=>!c[1]&&!['m_mo','f_c6','m_co','f_i1','f_co'].includes(c[0])).map(c=>c[0]).slice(0,quality?7:4),crowd=makeCrowd(KINDS.length,quality>1?120:quality?96:44),souls=[];if(crowd)scene.add(crowd.mesh);
  if(crowd)LV.forEach((_,k)=>{const n=[14,96,46,42,44,0,12][k];let q=null;for(let i=0;i<n;i++){const pair=q&&i%5==2,s={k,n:souls.length,v:floor(hash(i,k+2)*KINDS.length)%KINDS.length,s0:pair?q.s0+.1:(i+hash(i,k)*.8)/n*WAY[k].L,way:pair?q.way:hash(k+4,i)<.5?1:-1,pace:pair?q.pace:.75+hash(i+9,k)*.5,off:pair?q.off+(q.off>0?-.62:.62):(hash(i,k+7)-.5)*1.7,rest:0,step:hash(i,3)*8,hue:hash(i,k+5),bag:hash(i,k+11)<.4?0:-1,y:LV[k],P:null,x:0,z:0,r:0,set:0,v_:0,mate:pair?q:null};if(pair){q.led=1;if(s.v==q.v)s.v=(s.v+1)%KINDS.length}if(s.bag==0)s.bag=floor(s.hue*13.7%1*BAGS);souls.push(q=s)}});
  // a visitor who comes into the picture never looks like the one beside him
  let slotN=1000;const kindFor=s=>{if(s.mate||s.led||s.P)return;let used=0,n=0;for(const q of souls)if(q!==s&&q.on&&q.k==s.k&&abs(q.x-s.x)+abs(q.z-s.z)<9){used|=1<<q.v;n++}if(!(used>>s.v&1))return;for(let i=1;i<KINDS.length;i++){const v=(s.v+i)%KINDS.length;if(!(used>>v&1)){s.v=v;return}}};
  const inHall=(k,x,z)=>{if(k<1||k>4)return false;const n=126.2-z,w=31.1-x;return n>HALL.n0+.3&&n<HALL.n1+1.5&&w>HALL.w0&&w<HALL.w1&&!(k>1&&pip(x,z,HV))},HV=HALL.void.map(P2);
  const freeWay=(k,x,z,r,own)=>{if(!inHall(k,x,z)&&(!pip(x,z,RING[k].out)||inHole(k,x,z))||escAt(ESC,k,x,z,r,own))return false;for(const q of near(k,x,z)){const dx=x-q.x,dz=z-q.z;if(abs(dx*q.c-dz*q.s)<q.a+r&&abs(dx*q.s+dz*q.c)<q.b+r)return false}return true};
  const trips=crowd?makeTrips({WAY,onWay:onRound,free:freeWay,ESC,lifts,seats,souls,clock:()=>clock.value,me:()=>M_.o}):{*build(){},lost:[]};
  // everybody on the round keeps to the free width beside it (LANE): never through a thing, never into an escalator or the ground before it.
  // at: how far to the side of the round he is; s.pace is the speed of the feet, so an outer curve takes longer
  let LANE=null;const laneOf=(s,w)=>{const L=LANE[s.k],d=WAY[s.k].L/L.n,g=((s.s0/d%L.n)+L.n)%L.n,a=floor(g)%L.n,b=(a+1)%L.n,t=g-floor(g),m=s.way<0?-1:1,h=L.hi[a]+(L.hi[b]-L.hi[a])*t,l=L.lo[a]+(L.lo[b]-L.lo[a])*t;return max(l,min(h,w*m))};
  const spotOf=(s,w,out)=>{onRound(s.k,s.s0,out);const q=laneOf(s,w);out.x+=cos(out.r)*q;out.z-=sin(out.r)*q;return out};
  function along(s,dt,v){const m=s.mate,a=s.s0;let w=s.off+(s.side||0);s.at??=w;s.at+=max(-.45*dt,min(.45*dt,w-s.at));
    if(m){s.k=m.k;s.s0=m.s0+.1}else if(v){const x0=spotOf(s,s.at,tmp).x,z0=tmp.z,p=s.led?spotOf(s,s.at-s.off*2,ah):null,x1=ah.x,z1=ah.z;s.s0+=v*dt*s.way;spotOf(s,s.at,tmp);let d=hypot(tmp.x-x0,tmp.z-z0);if(p){spotOf(s,s.at-s.off*2,ah);d=max(d,hypot(ah.x-x1,ah.z-z1))}if(d>v*dt)s.s0=a+v*dt*s.way*v*dt/d}
    spotOf(s,s.at,tmp);if(!s.set){s.x=tmp.x;s.z=tmp.z;s.r=tmp.r+(s.way<0?PI:0);s.set=1}s.x=tmp.x;s.z=tmp.z;let q=tmp.r+(s.way<0?PI:0)-s.r;q=atan2(sin(q),cos(q));s.r+=q*min(1,dt*4)}
  const ah={x:0,z:0,r:0};
  function walkers(dt,x,z,k){nsh=0;if(!crowd)return;crowd.begin();const c=lastCam,busy=M_.busy??1;if(c)c.getWorldDirection(seenDir);const px=c?c.position.x:x,pz=c?c.position.z:z,py=c?c.position.y:LV[k];
    const show=(s,y,f)=>{const dx=s.x-px,dz=s.z-pz,d=hypot(dx,dz);if(d>78||d>3&&dx*seenDir.x+dz*seenDir.z<d*.25){s.on=0;return}if(!s.on){s.on=1;kindFor(s)}if(d<34&&abs(y-LV[k])<.3&&nsh<120)shadeOf(s.x,y,s.z,s.k);crowd.add(s.x,y,s.z,s.r,s.v+min(.95,lightAt(LT,s.k,s.x,s.z,1.2,la)[0]/2.2),f+(s.bag>=0?16:0),s.hue,s.n%3?.85*max(0,min(1,(d-17)/9)):0)};
    for(let pass=0;pass<2;pass++)for(const s of souls){if((s.k==k)!=!pass||s.fr===slow)continue;if(!s.trip&&s.k!=k&&!(k>0&&k<5&&s.k>0&&s.k<5&&abs(s.k-k)<=3))continue;s.fr=slow;
      const t=s.trip;if(t){if(!(s.P?.stop&&/to|back|sit|queue/.test(t.ph)))trips.go(s,dt)}
      else{let v=0;const m=s.mate,a=s.s0,hid=s.n%100>100*busy;if(m)s.rest=m.rest;if(s.rest>0)s.rest-=dt;else{v=s.pace;if(!m&&Math.random()<dt*.018)s.rest=4+Math.random()*9}
        const d0=hypot(s.x-x,s.z-z);if(s.k==k&&d0<1.2)s.side=min(.9,(s.side||0)+dt*.5);else if(s.side)s.side=max(0,s.side-dt*.4);if(!s.P?.stop)along(s,dt,v);else v=0;if(v&&!m&&!s.led&&!hid&&trips.turn(s,a,s.s0))v=0;
        s.v_=v;s.y=LV[s.k];s.pose=s.rest>0?(s.bag<0&&s.n%5<2?'phone':'look'):'idle'}
      s.step=(s.step+s.v_*dt*5.6)%8;if(s.P||s.n%100>100*busy&&!s.trip)continue;show(s,s.y,s.pose=='sit'?SIT:s.v_>.05?s.step:s.pose=='phone'?PHONE:STAND+.5)}
    // guests at the tables: a simple copy sits there until one of the real bodies has the seat
    for(const s of slots[k]){if(s.by||s.staff||s.pose!='sit'||hypot(s.x-px,s.z-pz)>44)continue;if(s.n===undefined){s.n=slotN++;s.hue=hash(s.n,5);s.v=floor(hash(s.n,3)*KINDS.length);s.bag=-1;s.r=s.ry}if(hash(s.n,8)>.62*busy)continue;show(s,LV[k],SIT)}
    stats.crowd=crowd.end()}
  function crowdStart(){const mk=async i=>{const[id,duty,cloth]=CAST[i%CAST.length],P=await makePerson({id,cloth,tud:cloth?0xe6d6c4:undefined,wear:duty?undefined:1,variant:i});if(dead)return;P.duty=duty;
      if(duty){dress(P,duty=='apron'?{top:0x304048,flat:.85,bot:0x2b2e34,apron:0x7a2a24}:{top:0x304049,flat:.85,bot:0x2b2e34});P.root.traverse(m=>{if(m.isMesh&&m.material.name=='body'){m.material=m.material.clone();m.material.name='body';m.material.colorNode.traverse(n=>{if(n.isUniformNode&&n.value?.isColor){const h=n.value.getHex();if(h==0x304048||h==0x304049){n.value=n.value.clone();P.top=n.value}if(h==0x7a2a24){n.value=n.value.clone();P.bib=n.value}}})}})}P.kind=-1;if(crowd&&!duty)try{const v=KINDS.indexOf(id);if(v>=0){stats.crowdTris=crowd.bake(P,v,cloth);P.kind=v}}catch(e){console.warn('crowd',id,e.message)}P.job=null;P.root.visible=false;P.far=1;P.n=i;P.root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=false}});P.act={x:0,z:0,r:0,type:'talk',label:'',person:P};scene.add(P.root);bodies.add(P.root);if(M_.ripe)await M_.ripe(P);if(dead)return;people.push(P)};let i=0;const go=async()=>{while(i<NP&&!dead){await mk(i++).catch(()=>{});await new Promise(r=>setTimeout(r,fast?30:200))}};stats.people=go()}
  const seenDir=new T.Vector3();
  const inView=(x,z,o)=>{const c=lastCam;if(!c)return false;const dx=x-c.position.x,dz=z-c.position.z,d=hypot(dx,dz)||1;c.getWorldDirection(seenDir);return (dx*seenDir.x+dz*seenDir.z)/d>.45&&d<46};
  let lastCam=null;scene.onBeforeRender=(r,s,c)=>{if(c!==eye)lastCam=c};
  function assign(P,x,z,k){// a place in a shop or at a kiosk near you, else a walk along the gallery
    let b=null,m=26;for(const s of slots[k]){if(s.by||!s.staff!=!P.duty||P.duty=='apron'&&!/food|cafe|bakery|bubble/.test(s.unit?.kind||'')||P.duty=='polo'&&/chef|apron/.test(s.outfit||''))continue;const d=hypot(s.x-x,s.z-z)+(s.staff?0:5)+hash(s.x,s.z)*3;if(d<m&&!(P.job&&inView(s.x,s.z))){m=d;b=s}}
    let sat=0;for(const q of people)if(!q.duty&&q.job&&q.job!='walk')sat++;if(b&&(P.duty||sat<NP*(/cafe|food/.test(b.unit?.kind||'')&&hypot(b.x-x,b.z-z)<13?.5:.2))&&(!inView(b.x,b.z)||!P.ever||fresh>0)){P.ever=1;b.by=P;P.job=b;P.pose=b.pose=='sit'?'sit':b.pose||'idle';P.root.position.set(b.x,LV[k],b.z);P.root.rotation.y=b.ry;P.k=k;P.root.visible=true;P.act.r=b.staff?1.9:1.6;P.act.x=b.x;P.act.z=b.z;if(P.top)P.top.set(P.bib?0x2e3a40:shirt(b.unit));if(P.bib)P.bib.set(shirt(b.unit));P.act.unit=b.unit;P.act.role=b.staff?'staff':'guest';P.act.label=b.staff?'Talk to the staff':'Say hello';return}
    if(P.duty)return;if(crowd){let g=null,gd=17;for(const s of souls){if(s.k!=k||s.P||s.n%100>100*(M_.busy??1))continue;const d=hypot(s.x-x,s.z-z)+(s.v==P.kind?0:3);if(d<gd&&s.set){gd=d;g=s}}if(!g)return;g.P=P;P.soul=g;P.job='walk';P.pose='idle';P.k=k;P.root.position.set(g.x,g.y,g.z);P.root.rotation.y=g.r;P.now=1;P.root.visible=true;P.sp=g.v_;P.act.unit=null;P.act.role='guest';P.act.r=1.7;P.act.label='Say hello';return}
    const w=WAY[k];for(let t=0;t<8;t++){const s=Math.random()*w.L;onWay(k,s,tmp);const d=hypot(tmp.x-x,tmp.z-z);if(d<4||d>42||inView(tmp.x,tmp.z)&&P.ever&&fresh<=0&&d<38)continue;P.ever=1;P.job='walk';P.s0=s;P.way=Math.random()<.5?1:-1;P.pace=.8+Math.random()*.45;P.off=(Math.random()-.5)*1.5;P.pose='idle';P.k=k;P.root.visible=true;P.act.unit=null;P.act.role='guest';P.act.r=1.7;P.act.label='Say hello';P.rest=0;return}}
  let built2=false;
  let fresh=0;function folk(dt,x,z,k){fresh-=dt;
    // a simple copy has come close: the real body farthest from you changes over to it
    if(slow%8==0&&crowd){let a=null,ad=10,b=null,bd=0;for(const s of souls)if(s.k==k&&s.set&&!s.P&&s.trip?.ph!='car'&&s.n%100<=100*(M_.busy??1)){const d=hypot(s.x-x,s.z-z);if(d<ad){ad=d;a=s}}if(a){for(const P of people)if(!P.duty&&!P.stop&&!P.own){const o=P.root.position,d=P.job?hypot(o.x-x,o.z-z):99;if(d>bd){bd=d;b=P}}if(b&&bd>ad+3){free(b);assign(b,x,z,k)}}}
    for(let i=0;i<people.length;i++){const P=people[i];if(P.own)continue;if(P.k!==undefined&&(P.k!=k)&&P.job&&!(P.soul?.trip&&abs(P.root.position.y-(M_.o?.h??0))<3.2)){const d=abs(P.k-k);if(d>1||!(k>0&&k<5&&P.k>0&&P.k<5)||slow%90==i){free(P)}}
      if(!P.job){if(slow%5==i%5)assign(P,x,z,k);if(!P.job)continue}
      const o=P.root.position,d=hypot(o.x-x,o.z-z);if(d>48&&slow%20==i||d>30&&P.job!='walk'&&slow%30==i&&!inView(o.x,o.z)){free(P);continue}
      let v=0;const g=P.soul;if(g){if(d>19.5&&!P.stop){free(P);continue}if(P.stop){P.stop=max(0,P.stop-dt);g.rest=max(g.rest,.3)}else{P.pose=g.pose||'idle';v=g.v_;if(d<1.1&&!g.trip)v*=.4}P.k=g.k;o.set(g.x,g.y,g.z);if(!P.stop)P.root.rotation.y=g.r}else if(P.job=='walk'&&P.stop){P.stop=max(0,P.stop-dt)}else if(P.job=='walk'){if(P.rest>0){P.rest-=dt;P.pose=P.n%3?'look':'phone'}else{if(P.pose!='idle')P.pose='idle';v=P.pace;if(d<1.1){const a=atan2(o.x-x,o.z-z);v=.25;P.side=min(.9,(P.side||0)+dt)}else P.side=max(0,(P.side||0)-dt*.4);P.s0+=v*dt*P.way;if(Math.random()<dt*.025)P.rest=3+Math.random()*6;onWay(P.k,P.s0,tmp);const r=tmp.r+(P.way<0?PI:0),of=P.off+(P.side||0);const tx=tmp.x+cos(r)*of,tz=tmp.z-sin(r)*of;if(!P.placed){o.set(tx,LV[P.k],tz);P.placed=1;P.root.rotation.y=r}const e=min(1,dt*4);o.x+=(tx-o.x)*e;o.z+=(tz-o.z)*e;let q=r-P.root.rotation.y;q=atan2(sin(q),cos(q));P.root.rotation.y+=q*min(1,dt*3)}}
      if((d<9)!=!!P.low){P.low=d<9;P.root.traverse(m=>{if(m.isMesh)P.low?m.layers.enable(1):m.layers.disable(1)})}P.act.x=o.x;P.act.z=o.z;const ev=d<9?1:d<20?2:4;P.lag=(P.lag||0)+dt;if((slow+i)%ev==0){P.root.hold=false;animate(P,min(.2,P.lag),v);carry(P,g?g.bag:-1,min(.2,P.lag),v);P.lag=0;P.held=0}else if(P.held){P.root.hold=true}else P.held=1}}
  const free=P=>{if(P.own)return;if(P.soul){P.soul.P=null;P.soul=null}if(P.job&&P.job!='walk')P.job.by=null;P.job=null;P.placed=0;P.root.visible=false;P.act.r=0};
  // soft shadows under feet
  let blobs=null;const BM=new T.Matrix4();
  // one shadow close to the feet and one long one that falls away from the lamps
  const la=[0,0,1,0],BE=new T.Matrix4().elements,NSH=quality?300:90;let nsh=0;
  function shadeOf(x,y,z,k){if(!LT)return;blobs??=scene.add(blobMesh(NSH)).children.at(-1);if(nsh+2>NSH)return;const l=lightAt(LT,k,x,z,.9,la),h=hypot(l[1],l[3])||1e-3,m=min(1.5,1.62*h/max(.35,l[2])),dx=-l[1]/h,dz=-l[3]/h,e=BM.elements,set=(w,len,c)=>{e[0]=dz*w;e[1]=0;e[2]=-dx*w;e[3]=0;e[4]=0;e[5]=1;e[6]=0;e[7]=0;e[8]=dx*len;e[9]=0;e[10]=dz*len;e[11]=0;e[12]=x+dx*c;e[13]=y+.012;e[14]=z+dz*c;e[15]=1;blobs.setMatrixAt(nsh++,BM)};set(.62,.62,0);if(m>.25)set(.66,m+.45,m*.5)}
  const hv=new T.Vector3();
  function shadows(me){for(const P of people)if(P.root.visible){const o=P.root.position;shadeOf(o.x,o.y,o.z,P.k??1)}if(me)shadeOf(me.x,me.y,me.z,M_.o?.k??1);if(!blobs)return;blobs.count=nsh;blobs.instanceMatrix.needsUpdate=true;
    // people stand in the light of the place where the player is
    if(LT&&me){const l=lightAt(LT,M_.o?.k??1,me.x,me.z,1.4,la),t=.08;hemi.intensity+=(.75+1.15*min(1.5,l[0])-hemi.intensity)*t;sun.intensity+=(.6+1.7*min(1.4,l[0])-sun.intensity)*t;hv.set(l[1]*1.4+.12,max(.4,l[2]),l[3]*1.4+.1).normalize();sun.position.lerp(hv,t)}}

  // ================= each frame =================
  let slow=0;const list=[{x:XW(-8),z:ZN(231),r:0,t:'exit',door:'main',label:'Go out'}],mePos=new T.Vector3();
  function tick(dt,all){const o=M_.o||{x:0,z:0,k:1,h:0};slow++;if(built){lifts.step(dt);if(o.car){o.h=o.car.y;if(o.car.ph!='move')o.k=o.car.k}}const k=o.k??1;
    if(o.on){const e=o.on,v=.62*dt*e.up;o.x+=e.dx*v;o.z+=e.dz*v;o.h=LV[e.k0]+stepY(e,(o.x-e.x)*e.dx+(o.z-e.z)*e.dz,clock.value)}const y=o.h??0;
    if(slow%5==0||all){const c=lastCam?.position,cx=c?c.x:o.x,cz=c?c.z:o.z,ck=c&&!all?kAt(c.y-.2):k,Kd=ck,wide=cz<ZN(62),rg=RING[min(4,max(1,Kd))].out,mid=pip(cx,cz,rg)||pip(o.x,o.z,rg)||pip(cx+7,cz,rg)||pip(cx-7,cz,rg)||pip(cx,cz+7,rg)||pip(cx,cz-7,rg);
      if(built)lifts.show(c||{x:o.x,y:y+1.6,z:o.z},all);for(let q=0;q<NF;q++){const link=q==ck||q==k||(o.on&&(q==o.on.k0||q==o.on.k1))||o.car&&abs(LV[q]+1-y)<6.5;const void_=q>0&&q<5&&Kd>0&&Kd<5&&mid&&wide;const base=q<2&&Kd<2&&cz>ZN(80);const cine=(q==4&&Kd==6||q==6&&Kd==4)&&cz<ZN(205);const hallV=!wide&&q>0&&q<4&&Kd>0&&Kd<4;for(let s=0;s<=NS;s++){const off0=abs((s+.5)*SEG-128-cz)/SEG;let v=link||base||cine||void_&&s!=NS-1||hallV&&(s>=NS-3);if(all)v=true;const Z=zones[q][s],far_=s<NS-0&&abs((s+.5)*SEG-128-cz)>SEG*(q==ck?2.6:1.9),fv=v&&(all||abs(q-ck)<=1&&!far_),mv=quality&&(all||q==ck&&s!=NS+9&&(s==NS||abs((s+.5)*SEG-128-cz)<SEG*1.6));for(const m of Z.m)if(m)m.visible=v;const ro=s==NS?.9:min(.8,(q==ck?.02:.3)+off0*.12);for(const l of[Z.m,Z.f,Z.r,Z.rf])if(l[0])l[0].renderOrder=ro;const off=abs((s+.5)*SEG-128-cz)/SEG;if(Z.f[0])Z.f[0].visible=fv&&(all||q==ck||off<1.75);if(Z.f[1])Z.f[1].visible=fv&&(all||q==ck&&off<1.75);const nr=all||abs((s+.5)*SEG-128-cz)<SEG*1.05;if(Z.r[0])Z.r[0].visible=mv;if(Z.r[1])Z.r[1].visible=mv&&nr;for(const m of Z.rf)if(m)m.visible=mv&&nr&&s<NS}}
      showTick(all,cx,cz,ck);fleetTick(all,cz,ck);list.length=0;if(o.car)list.push({k,x:o.x,z:o.z,r:3,type:'lift',label:'Choose a floor',lift:o.car.L.id,car:o.car});else for(const a of acts[k])list.push(a);if(k==1&&!o.car){let b=-1,bd=1e9;for(let i=0;i<list.length;i++)if(list[i].t=='exit'){const d=hypot(list[i].x-o.x,list[i].z-o.z);if(d<bd){bd=d;b=i}}if(b>0){const a=list[0];list[0]=list[b];list[b]=a}}for(const P of people)if((P.job||P.own)&&P.k==k&&P.act?.r)list.push(P.act);if(k!=1&&!o.car){if(!GO.has(k))GO.set(k,nearestDown(k));list.push(GO.get(k))}}
    if(!built)return;detail(o.x,o.z,k,dt);walkers(dt,o.x,o.z,k);folk(dt,o.x,o.z,k);if(slow>40)built2=true;mePos.set(o.x,y,o.z);shadows(mePos);if(steps)steps.visible=true}
  const GO=new Map(),nearestDown=k=>{if(k==0){const e=ESC.find(e=>e.k0==0&&e.up>0);return{x:e.x-e.dx*.6,z:e.z-e.dz*.6,r:0,t:'exit',label:'Way up'}}const e=ESC.find(e=>e.k1==k&&e.up<0)||LIFTS.map(l=>({x:l.x,z:l.z,run:0,dx:0,dz:0}))[1];return{x:e.x+e.dx*e.run,z:e.z+e.dz*e.run,r:0,t:'exit',label:e.run?'Way down':'Lift down'}};

  // where one stands after coming in
  const start=d=>d=='parkson'?{x:XW(40.5),z:ZN(5.2),yaw:0}:{x:XW(-8),z:ZN(231),yaw:PI/2};
  const M_={scene,W:BSX,D:BSZ,H:27,kind:'mall',get name(){return name+(M_.o?NAMES[M_.o.k??1]:'')},ready,solid,people,stats,start,o:null,FLOORS:LEV,LV,LIFTS,ESC,
    lifts,trips,seats,souls,solidAt,freeWay,restock:(u,a)=>{if(!u.areas)return;const o=a.p;if(!o)return;const p=new Pile(u.areas.G,{light:a.l,size:a.R<9?99:2.4});p.list=a.L.slice();p.commit();a.p=p;o.dispose()},
    staffFor:u=>{if(people.some(P=>P.duty&&P.act?.unit==u&&P.job&&P.job!='walk'))return;const s=slots[u.k].find(s=>s.staff&&s.unit==u&&!s.by);if(!s)return;let b=null,m=5;for(const P of people)if(P.duty=='polo'&&!P.own){const o=P.root.position,d=P.job&&P.k==u.k?hypot(o.x-s.x,o.z-s.z):99;if(d>m&&(d>30||!inView(o.x,o.z))){m=d;b=P}}if(b){const f=fresh;fresh=1;free(b);assign(b,s.x,s.z,u.k);fresh=f}},
    slots,addSolid:(k,L)=>{solid[k].push(...L);grid(k,L);return()=>{solid[k]=solid[k].filter(s=>!L.includes(s));cells[k].clear();grid(k)}},get clock(){return clock.value},get acts(){return list},ways:WAY,allActs:acts,get units(){return units},get kiosks(){return kiosks},get detailN(){return hot.length},
    floorAt:o=>o.h??0,camRoom,clearLine,collide,put:()=>Promise.resolve(null),
    // go to a floor by lift
    goto(k,x,z){const o=M_.o;o.car=o.seat=null;lifts.me=null;o.k=k;o.h=LV[k];o.on=null;if(x!==undefined){o.x=x;o.z=z}tick(0,false);slow=(slow/5|0)*5;fresh=.5;for(const P of people)free(P);tick(0,true)},
    get mats(){return MAT},get built(){return built},get light(){return LT},
    find:n=>units.find(u=>u.n==n)||kiosks.find(u=>u.n==n),
    // the camera under the floor: draws what the polished tiles mirror, at half size
    mirror(R,cam,q=quality){shownN++;if(warming&&!mirOk||!q||!quality||!built||!MAT){U.mir.value=0;return}const k=kAt(cam.position.y-.2),y=LV[k]+.004;if(cam.position.y<y+.1){U.mir.value=0;return}R.getDrawingBufferSize(mSize).multiplyScalar(q>1?.6:.5).floor();const rt=MAT.mirror;if(rt.width!=mSize.x||rt.height!=mSize.y)rt.setSize(mSize.x,mSize.y);
      cam.updateMatrixWorld();cam.getWorldDirection(mDir);eye.position.copy(cam.position);eye.position.y=2*y-cam.position.y;eye.up.set(0,1,0).applyQuaternion(cam.quaternion);eye.up.y*=-1;eye.lookAt(eye.position.x+mDir.x,eye.position.y-mDir.y,eye.position.z+mDir.z);eye.projectionMatrix.copy(cam.projectionMatrix);eye.projectionMatrixInverse.copy(cam.projectionMatrixInverse);eye.coordinateSystem=cam.coordinateSystem;eye.updateMatrixWorld();clipBelow(y+.03);
      const mv=mSeen.k===k&&mSeen.p.distanceToSquared(cam.position)<.25&&mSeen.d.dot(mDir)>.985;mSeen.k=k;mSeen.f=mv?max(0,mSeen.f-1):4;if(mv&&!mSeen.f&&(mSeen.n^=1)){U.mir.value=mirV;return}mSeen.p.copy(cam.position);mSeen.d.copy(mDir);U.mirM.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
      U.mirY.value=y;U.mir.value=mirV;const a=R.getRenderTarget(),b=R.getMRT();R.setMRT(null);R.setRenderTarget(rt);lifts.plain(MAT,1);R.render(scene,eye);lifts.plain(MAT,0);R.setRenderTarget(a);R.setMRT(b)},
    // to the graphics chip in short steps, by a camera that sees no pixel. First what the entrance needs (then the fade may lift): pictures, the shaders of the mall, the shapes near the door.
    // After that, one small step per picture: people (each is seen once he is ready), showpieces, the other floors. While the player still walks outside all steps are of this slow kind
    warm(R,post){if(warming||!post.warm)return warming;const P=stats.prep={ms:0,long:0,at:'',steps:0,seen:0},rest=()=>fast?new Promise(r=>setTimeout(r)):nextFrame();let tail=Promise.resolve();
      const step=(n,f)=>tail=tail.then(async()=>{if(dead)return;const t=performance.now();try{f()}catch(e){console.warn('warm',n,e.message)}const d=performance.now()-t|0;if(P.seen||!fast){if(d>P.long){P.long=d;P.at=n}if(d>100)(P.over??=[]).push([n,d])}P.steps++;(P.by??={})[n]=(P.by[n]||0)+d;await rest()}),draw=(n,l,rt)=>step(n,()=>post.warm(scene,l,rt));
      M_.ripe=async Q=>{await openAll;const L=[];Q.root.traverse(o=>{if(o.isMesh)L.push(o)});for(const o of L)await step('people',()=>{const v=L.map(q=>q.visible);for(const q of L)q.visible=q==o;post.warm(scene,[Q.root]);L.forEach((q,i)=>q.visible=v[i])})};
      return warming=(async()=>{await ready;if(!fast)await new Promise(r=>setTimeout(r,200));if(!MAT||dead)return;const T0=performance.now();
      for(const t of MAT.tex)await step('pictures',()=>R.initTexture(t));
      const r=[new Rec(64),new Rec(16)],one=[],add=async(q,rt)=>{if(!q)return;one.push(q);scene.add(q);await draw('shaders',[q],rt);scene.remove(q)};into(...r,()=>{setFloor(0);box(S.paint,0xffffff,0,0,0,.1,.1,.1);pane(0,0,0,.1,.1)});await add(r[0].mesh(MAT.solid));await add(r[1].mesh(MAT.glass));
      if(!M_.o)M_.o={...start('main'),k:1,h:0};slow=(slow/5|0)*5+4;tick(0,false);
      const tri=o=>o.geometry?.index?o.geometry.index.count/3:3000,pack=(L,n)=>{const out=[];let c=null,t=0;for(const o of L){if(!c||t+tri(o)>n){out.push(c=[]);t=0}c.push(o);t+=tri(o)}return out},mine=o=>o.isMesh&&o.userData.k!==undefined&&!o.userData.twin,Z=scene.children.filter(o=>mine(o)&&o.visible&&o.userData.k==1);
      for(const l of pack(Z,fast?200000:8000))await draw('near shapes',l);P.seen=performance.now()-T0|0;{const cold=fast,n=shownN;seenOk();if(cold)for(let i=0;i<200&&shownN<n+4&&!dead;i++)await new Promise(r=>setTimeout(r,50))}openOk(); // the first pictures inside come before everything else, the mirror in the floor fades in right after them
      if(quality){await add(r[0].mesh(MAT.mSolid),MAT.mirror);await add(r[1].mesh(MAT.mGlass),MAT.mirror)}mirV=0;mirOk=true;
      for(const o of scene.children.filter(o=>!o.isLight&&!o.userData.twin&&!mine(o)&&!bodies.has(o)&&!hot.some(u=>u.full?.includes(o))))await draw('others',[o]);
      for(const[a,b]of[[r[0],MAT.hi],[r[1],MAT.hiGlass]]){const q=a.mesh(b);q.userData.fade=.5;await add(q)}
      if(goods)try{const g=new T.Group(),pile=new Pile(g,{light:1});pile.add(Object.keys(GOODS)[0],0,0,0).commit();await add(g);pile.dispose()}catch{}for(const q of one)q.geometry?.dispose();
      const O=scene.children.filter(o=>mine(o)&&!Z.includes(o)).sort((a,b)=>abs(a.userData.k-1.6)-abs(b.userData.k-1.6));for(const l of pack(O,8000))await draw('far shapes',l);
      if(quality)for(const s of shows)if(s.near){const it=showNear(s);for(let end=false;!end&&!dead;){let v;await step('showpieces',()=>{v=it.next();end=v.done;if(v.value)post.warm(scene,[v.value])})}}if(FLEET)for(const it=fleetNear();!FLEET.done&&!dead;)await step('cars',()=>{const v=it.next().value;if(v)post.warm(scene,[v])});P.ms=performance.now()-T0|0})().catch(e=>{console.warn('warm',e.message);seenOk();openOk();mirOk=true})},
    async prepare(R,post){fast=true;M_.warm(R,post);await Promise.race([seenAll,new Promise(r=>setTimeout(r,post.warm?8000:0))]);fast=false},
    // the player goes in: no more waiting for the next picture
    hurry(){fast=true;lifts.me=null;if(built){M_.o=null;slow=(slow/5|0)*5;fresh=.5;for(const P of people)free(P)}return M_},get dead(){return dead},quality,
    update(dt,night){if(mirOk&&mirV<1)mirV=min(1,mirV+dt*1.6);U.day.value=1-night*.93;clock.value+=dt;tick(dt,false)},
    dispose(){dead=true;crowd?.dispose();scene.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.userData.twin)o.geometry?.dispose()});MAT?.dispose();for(const m of own)m.dispose()}};
  const own=[],bodies=new Set();let warming=null,seenOk,openOk,shownN=0,mirOk=false,mirV=1;const seenAll=new Promise(r=>seenOk=r),openAll=new Promise(r=>openOk=r);return M_}
// what the mirror showed last: it is drawn anew every second frame, and laid on the floor by its own camera, so it never slides
// the near side of the mirror's camera is laid on the floor: all that is below falls away before it is painted
const cP=new T.Vector3(),cN=new T.Vector3();function clipBelow(y){const e=eye.projectionMatrix.elements;cN.set(0,1,0).transformDirection(eye.matrixWorldInverse);cP.set(eye.position.x,y,eye.position.z).applyMatrix4(eye.matrixWorldInverse);const w=-cP.dot(cN),gl=eye.coordinateSystem==T.WebGLCoordinateSystem,s=(gl?2:1)/(cN.x*(Math.sign(cN.x)+e[8])/e[0]+cN.y*(Math.sign(cN.y)+e[9])/e[5]-cN.z+w*(1+e[10])/e[14]);
  e[2]=cN.x*s;e[6]=cN.y*s;e[10]=cN.z*s+(gl?1:0);e[14]=w*s;eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()}
const mSeen={k:-1,n:0,f:0,p:new T.Vector3(),d:new T.Vector3()};
const eye=new T.PerspectiveCamera(),mSize=new T.Vector2(),mDir=new T.Vector3();eye.layers.set(1);eye.matrixAutoUpdate=true;
const NONE=[],NAMES=[', basement',', ground floor',', level 1',', level 2',', level 3',', level 4',', level 5'],BSX=92,BSZ=256;

// moving stairs: every step is one instance; its place along the way is worked out on the graphics card
import {instancedBufferAttribute,positionLocal,positionWorld as pW,normalLocal,vec3 as v3,vec4 as v4,float as fl_,fract,clamp as cl_,sin as sn_,cos as cs_,uniform as un_,mix as mx_n,smoothstep as ss_,uv as uv_,step as st_} from 'three/tsl';
const clock=un_(0);
function stepMesh(g,m,A,B,N){const a=instancedBufferAttribute(new T.InstancedBufferAttribute(A,4)),b=instancedBufferAttribute(new T.InstancedBufferAttribute(B,4)),q=fract(b.z.add(clock.mul(.62).mul(b.w.sign()).div(b.x))),s=q.mul(b.x),h=y=>cl_(y.sub(.45).div(b.x.sub(.9)),0,1).mul(b.y),L=b.x.div(b.w.abs()),p=positionLocal,z=s.add(p.z.mul(L.mul(.97))),y=a.y.add(h(s)).add(p.y).sub(.095),c=cs_(a.w),k=sn_(a.w);
  m.positionNode=v3(a.x.add(p.x.mul(c)).add(z.mul(k)),y,a.z.sub(p.x.mul(k)).add(z.mul(c)));const rib=st_(.45,fract(p.x.mul(24)));m.colorNode=mx_n(v3(.10,.105,.11),v3(.30,.31,.32),rib).mul(mx_n(fl_(1),fl_(2.4),st_(.46,p.z.abs())));const o=new T.Mesh(g,m);o.count=N;o.isInstancedMesh=false;const I=new T.InstancedMesh(g,m,N);const e=new T.Matrix4();for(let i=0;i<N;i++)I.setMatrixAt(i,e);I.frustumCulled=false;I.castShadow=I.receiveShadow=false;return I}
// a soft round shadow under every person
function blobMesh(n){const g=new T.PlaneGeometry(1.15,1.15);g.rotateX(-PI/2);const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false});m.colorNode=v3(0);m.opacityNode=ss_(1,.05,uv_().sub(.5).length().mul(2)).pow(1.4).mul(.62);const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.renderOrder=1;return o}
// blurred street behind the glass doors
function streetPanel(w,h){const m=new T.MeshBasicNodeMaterial({fog:false}),u=uv_(),d=U.day,tree=ss_(.35,.6,u.y.add(sn_(u.x.mul(21)).mul(.05)).add(sn_(u.x.mul(57)).mul(.03))),sky=mx_n(v3(.035,.045,.08),v3(1.5,1.65,1.8),d),green=mx_n(v3(.012,.018,.014),v3(.22,.34,.14),d),road=mx_n(v3(.05,.045,.04),v3(.72,.69,.63),d);m.colorNode=mx_n(road,mx_n(green,sky,tree),ss_(.24,.3,u.y));return new T.Mesh(new T.PlaneGeometry(w,h),m)}

// ---------- test bench for one unit: _mall.html?fit=food&kind=cafe ----------
export async function bench({kind='cafe',w=8,d=12,h=3.6,seed=.37,name='Test',detail=1,door,front}={}){await Promise.all([loadFits(),patterns().ready,loadGoods().catch(()=>{})]);const pg=new T.Group(),pile=+detail?new Pile(pg):null;const sh=new Sheet(2048,2048),sl=new Slate(),o=new Rec(),g=new Rec(),maps=new Maps(),who={},l=lookOf(kind),L=l.light,sink={};
  maps.fill(1,-w/2-3,-8,w/2+3,0,[.4,.38,.35]);maps.fill(1,-w/2,0,w/2,d,L.map(q=>q*.36));let ms=0;
  const bu={n:name,kind,seed,w,d,h,door:door||[-1.2,1.2]},br=Brand.brand(bu);into(o,g,()=>{setFloor(0);shell(w,d,h,kind,{u:bu,lamp:(x,z,a,b,v)=>{maps.ceil(1,x-a/2,z-b/2,x+a/2,z+b/2,v);maps.pool(1,x,z,2.3,L.map(q=>q*.75),1)}});if(front)M.shopfront(bu,h,sh,null,[]);slab(S.tile,0xd9d2c4,-w/2-3,-8,w/2+3,0,0);const F=FIT[kind];if(F){let b=makeCollector({group:F.g,text:t=>sl.text(who,t),sink,pile,base:[0,0,0,0]});if(br)b=Brand.tint(b,br);const t=performance.now(),v=o.i+g.i;try{F.f(b,{w,d,h,seed,name,detail:+detail,door:door||[-1.2,1.2],brand:br});if(br&&!(front&&M.isOpenFront(bu)))Brand.windows(bu,br,+detail)}catch(e){console.error('fit '+kind,e)}ms=performance.now()-t;sink.tris=(o.i+g.i-v)/3}});
  for(const s of sink.solid||[])maps.shade(1,...s,.45,.5);sl.flush();const{lt,ct}=await maps.bake([[],[...(sink.solid||[]),[-w/2-.1,d/2,.2,d,0,1],[w/2+.1,d/2,.2,d,0,1],[0,d+.1,w,.2,0,1]]]),m=materials(await stack([sh.c,...SHEETS]),sl.tex,lt,ct),G=new T.Group();for(const x of[o.mesh(m.solid),g.mesh(m.glass)])if(x)G.add(x);if(pile){pile.setLight(.35+.75*lightAt(lt,1,0,d/2,1.3)[0]).commit();G.add(pg)}
  return{group:G,info:{kind,found:!!FIT[kind],tris:sink.tris|0,goods:pile?.stats,ms:+ms.toFixed(1),solids:sink.solid?.length||0,acts:sink.acts||[],people:sink.people||[]},sink}}
