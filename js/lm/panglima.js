// Masjid Panglima Kinta (1898), by the Kinta River: low white hall with a verandah of round arches, a square porch under a blue dome, and an eight-sided minaret at each front corner that narrows step by step. Painted all white since the repairs of the early 2020s (before that white with blue lines); the timber school beside it kept its blue.
// Local axes: +z = the porch. Built from public photographs, plan from the map outline.
import {Kit,mat,T,lit,prism,collar,cornice,crest,knob,hood,fanGate,domeMat,round,open,ext} from './faith.js';
export const info={id:'panglima',name:'Masjid Panglima Kinta',cat:'mosque',x:840,z:438,ry:1.1746,hide:16.5,clear:27,label:17,
  solid:[[3.7,-17.35,25.8,19.7],[3.7,-5.2,6.8,4.9],[-12.6,3.6,10.8,11.2,.077],[-2.95,8.8,7.1,.5],[9.85,8.8,5.9,.5],[12.7,3.6,.5,10.4]],enter:[3.7,0]};
const X=3.7,W=25.8,ZF=-7.6,ZB=-27.2,H=5.1; // front wall, back wall, height of the cornice
const wall=()=>lit(0xf4f3ee,.16,1,9,.24),tower_=()=>lit(0xf6f5f0,.1,3,17,.26),trim=()=>lit(0xfbfaf6,.06,1,12,.2),blue=()=>domeMat(0x1f5fa8,0,0,.4),teal=()=>domeMat(0x2f86a0,0,0,.4),gold=()=>mat.gold(),iron=()=>mat.flat(0x4a2620,.6,.3),dark=()=>mat.flat(0x1c1b1c,.95),floor=()=>mat.floorTile(0xd9d3c4,0x9aa8a6,0xe9e5da),wood=()=>mat.wood(0x6a2a20);
const RAIL=[[.02,0],[.1,.06],[.24,.16],[.24,.28],[.32,.34],[.32,.46],[.04,.5]],STR=[[.02,0],[.1,.05],[.1,.16],[.02,.22]];
// parapet: cornice, a low wall with a row of slots, the crest, knobs on the posts
function parapet(k,x,z,len,ry=0,posts=4){k.at(x,0,z,ry,q=>{const w=wall(),t=trim();q.mould(t,0,H,0,len,RAIL);q.box(w,0,H+.5,-.12,len,.62,.24);const n=Math.round(len/.62);for(let i=0;i<n;i++)q.box(dark(),-len/2+(i+.5)*len/n,H+.72,.006,.2,.26,.012);q.box(t,0,H+1.12,-.12,len,.09,.36);crest(q,t,0,H+1.2,-.12,len,.44,.4);for(let i=0;i<=posts;i++){const X=-len/2+i*len/posts;q.box(t,X,H+.5,-.1,.42,.78,.34);knob(q,t,X,H+1.28,-.1,.75)}})}
// eight-sided minaret, 15.6 m to the tip
function minaret(k,x,z){k.at(x,0,z,0,q=>{const w=tower_(),t=trim();const ring=(y,r,p=STR)=>collar(q,t,0,y,0,r,p);
  prism(q,t,0,0,0,1.98,.5,1.95);prism(q,w,0,.5,0,1.88,4.7,1.84);ring(2.0,1.86);prism(q,t,0,5.15,0,1.95,.12);ring(5.1,1.84,RAIL);
  prism(q,w,0,5.6,0,1.62,3,1.56);ring(8.4,1.56,[[.02,0],[.12,.08],[.3,.22],[.3,.34],[.02,.38]]);
  // belfry: eight openings under a heavy ledge
  for(let i=0;i<8;i++)q.at(0,0,0,i*Math.PI/4,f=>{const a=Math.cos(Math.PI/8),L=2*Math.sin(Math.PI/8);
    for(const[y,R,h]of[[1.0,1.86,1.35],[3.0,1.85,1.35],[6.35,1.6,1.4]]){const d=R*a;if(y<1.5&&i%2)continue;f.add(t,open(ext(slot(.62,h+.3,.4,h),.07)),0,y,d-.02).add(dark(),new T.ShapeGeometry(slot(.4,h)),0,y+.15,d-.005)}
    const d=1.4*a;if(i%2)f.box(w,0,8.78,d-.16,1.4*L,1.95,.32);else{f.add(w,open(ext(slotWall(1.4*L,1.95,.62,1.6),.3)),0,8.78,d-.3);f.box(t,0,8.78,d-.05,.7,.5,.1)}
    f.box(t,0,10.55,1.62*a,.22,.4,.3)});
  prism(q,dark(),0,8.78,0,.8,1.9,.8,6);prism(q,w,0,10.72,0,1.42,.2);ring(10.7,1.42,[[.02,0],[.3,.16],[.34,.32],[.02,.4]]);
  prism(q,w,0,11.1,0,1.18,1.05,1.12);ring(12,1.12,[[.02,0],[.16,.1],[.16,.2],[.02,.24]]);prism(q,w,0,12.24,0,.92,.95,.86);ring(13.05,.86,[[.02,0],[.14,.09],[.14,.18],[.02,.22]]);prism(q,w,0,13.25,0,.66,.55,.6);ring(13.7,.6,[[.02,0],[.12,.08],[.12,.15],[.02,.2]]);
  q.lathe(teal(),0,13.88,0,[[.58,0],[.57,.3],[.45,.62],[.24,.9],[.1,1.02],[.001,1.05]],16);for(let i=0;i<8;i++){const a=i*Math.PI/4;q.add(gold(),new T.BoxGeometry(.05,.95,.05),Math.sin(a)*.42,14.4,Math.cos(a)*.42,a,-.5)}q.lathe(gold(),0,14.85,0,[[.1,0],[.16,.12],[.1,.22],[.05,.3],[.09,.4],[.02,.55],[.001,.8]],8)})}
const slot=(w,h,w2=0,h2=0)=>{const s=new T.Shape(),r=w/2,put=(p,r,y0,h,f)=>{p.absarc(0,y0+h-r,r,0,Math.PI,!1);p.absarc(0,y0+r,r,Math.PI,2*Math.PI,!1);p.closePath()};put(s,r,0,h);if(w2){const p=new T.Path(),q=w2/2,y0=.15;p.absarc(0,y0+q,q,2*Math.PI,Math.PI,true);p.absarc(0,y0+h2-q,q,Math.PI,0,true);p.closePath();s.holes.push(p)}return s};
const slotWall=(w,h,a,b)=>{const s=new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p=>new T.Vector2(...p)));s.holes.push(round(T.Path,0,.001,a,b));return s};
// timber school: white boards, blue posts and tall blue windows, red tiles
function school(k){k.at(-12.6,0,3.6,-.077,q=>{const wd=mat.picture('pkBoards',256,256,(c,w,h)=>{c.fillStyle='#e9e7de';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle= $t`rgba(60,66,70,${.28+.1*(i%3)})`;c.fillRect(0,i*16+14,w,2);c.fillStyle='rgba(120,110,90,.06)';c.fillRect((i*71)%w,i*16,50,14)}},{repeat:1,rough:.85}),b=mat.flat(0x3f8fb8,.6),b2=mat.flat(0x6fb0cc,.6),g=mat.glass(0x26313a,.5),tl=mat.tile(0x9a4b35),w=10.4,d=10.6;
  q.box(mat.stone(),0,0,0,w+.5,.35,d+.5);q.box(lit(0xe6e4da,.4,1,8,.1),0,.35,0,w,2.75,d);
  for(let s=0;s<4;s++){const L=s%2?d:w,o=(s%2?w:d)/2;q.at(0,0,0,s*Math.PI/2,f=>{const p=new T.PlaneGeometry(L,3.3),u=p.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L/2,u.getY(i)*1.6);f.add(wd,p,0,3.35+1.65,o+.02);const n=5;for(let i=0;i<=n;i++)f.box(b,-L/2+i*L/n,.35,o,.18,6.3,.16);f.box(b,0,3.1,o+.03,L,.24,.12).box(b,0,6.45,o+.03,L,.2,.14);
    for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;f.box(g,x,5.45,o+.03,1.1,.8,.04).box(b,x,5.4,o+.05,1.24,.07,.07).box(b,x,6.25,o+.05,1.24,.07,.07);for(const e of[-1,1]){f.box(b2,x+e*.29,3.75,o+.05,.54,1.6,.05);for(const y of[3.85,4.65])f.box(b,x+e*.29,y,o+.08,.36,.62,.02)}for(const e of[-.62,0,.62])f.box(b,x+e,3.7,o+.06,.07,2.6,.06);
      if(i%2)f.box(wood(),x,.35,o+.02,1.1,2.2,.08);else f.box(g,x,1.35,o+.02,1.3,1.1,.06).box(b,x,1.25,o+.05,1.45,.08,.1)}
    // low blue roof over the ground floor and the wavy board under the eaves
    f.add(mat.flat(0x3d86a8,.55,.2),new T.BoxGeometry(L+1.5,.05,1.35),0,2.98,o+.55,0,.35);for(let i=0;i<L/.35;i++)f.add(b,new T.CircleGeometry(.16,6,Math.PI,Math.PI),-L/2-.5+i*.38,6.62,o+.92)})}
  q.hip(tl,0,6.65,0,w,d,2.2,1);q.at(1.6,0,3.4,0,f=>{f.gable(wd,0,6.7,1.2,5.6,1.9,.1);for(const e of[-1,1])f.add(tl,new T.BoxGeometry(3.7,.1,3.4),e*1.62,7.62,0,0,0,-e*.6)});q.box(tl,0,8.82,0,.5,.18,.5).box(tl,1.6,8.62,3.4,.4,.14,3.4)})}
const board=()=>mat.picture('pkBoard',1024,256,(c,w,h)=>{c.fillStyle='#8e4a2c';c.fillRect(0,0,w,h);c.strokeStyle='#e2b75f';c.lineWidth=8;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#f5dfa2';c.textAlign='center';c.textBaseline='middle';c.font='bold 84px Georgia,serif';c.fillText('MASJID PANGLIMA KINTA',w/2,h/2,w*.9)});
export function build(){const k=new Kit(),w=wall(),t=trim(),d=dark(),ir=iron(),lp=mat.lamp();
  // floor and the hall behind the verandah
  k.box(mat.stone(0xb9b4a8),X,0,(ZF+ZB)/2,W+.8,.3,ZF-ZB+.8).box(mat.stone(0xb9b4a8),X,0,-4.9,7.6,.3,5.4);for(let i=0;i<2;i++)k.box(mat.stone(0xb9b4a8),X,0,-2.05+i*.35,4.6-.2*i,.2-i*.1,.4);
  const fl=new T.PlaneGeometry(W-1,3.6),u=fl.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*40,u.getY(i)*6);k.add(floor(),fl,X,.31,ZF-2,0,-Math.PI/2);
  // front: five openings, the middle one in the porch
  const FA=[-7.6,-4.45,4.45,7.6].map((x,i)=>({x,y:.001,w:i%3?2.3:2.6,h:i%3?3.5:3.7,arch:1}));
  k.wall(w,X,.3,ZF,W-3.4,H,[...FA,{x:0,y:.001,w:3,h:3.9,arch:1}],.5);
  const deco=(q,o,z)=>{hood(q,t,o.x,.3,z,o.w,o.h,.26,.12);for(const s of[-1,1])q.box(t,o.x+s*(o.w/2+.22),.3+o.h-o.w/2-.55,z+.02,.5,.16,.22)};
  k.at(X,0,ZF,0,q=>{for(const o of FA){deco(q,o,0);q.box(w,o.x,.3,-.22,o.w,.16,.4).balustrade(t,o.x,.42,-.2,o.w,.8);const n=6;for(let i=0;i<=n;i++){const a=i*Math.PI/n;q.add(ir,new T.BoxGeometry(o.w/2-.06,.03,.03),o.x+Math.cos(a)*o.w/4,.3+o.h-o.w/2+Math.sin(a)*o.w/4,-.3,0,0,a)}}
    for(const x of[-10.6,-6.05,-3.45,3.45,6.05,10.6])q.box(t,x,.3,.02,.5,H-.1,.14).box(t,x,1.95,.03,.62,.16,.2).box(t,x,.3,.05,.62,.55,.2)});
  parapet(k,X-7.3,ZF,8);parapet(k,X+7.3,ZF,8);
  // verandah: back wall with tall red doors under fan lights, ceiling, lamps
  k.box(w,X,.3,ZF-3.9,W-1,H-.3,.3).box(t,X,H-.15,ZF-2,W-1,.12,3.6);for(const x of[-7.6,-4.45,0,4.45,7.6]){const o=x?0:1;k.box(wood(),X+x,.3,ZF-3.72,1.5+o*.4,2.5,.1);for(const s of[-1,1])for(const y of[.5,1.6])k.box(mat.wood(0x82382a),X+x+s*(.36+o*.1),y,ZF-3.66,.5+o*.12,.95,.03);k.add(mat.glass(0x2a3538,.8),new T.CircleGeometry(.75+o*.2,14,0,Math.PI),X+x,2.82,ZF-3.72);k.at(X+x,.3,ZF-3.74,0,q=>hood(q,t,0,0,0,1.5+o*.4,3.27+o*.2,.2,.08,2.4))}
  for(const x of[-6,-2,2,6])k.box(lp,X+x,H-.35,ZF-2,.9,.06,.14);
  // porch, open on three sides, 6.8 m square to the front, dome behind its parapet
  const PZ=-2.9,PW=6.8,PD=4.7,PH=5.9;k.wall(w,X,.3,PZ,PW,PH-.3,[{x:0,y:.001,w:3.5,h:4.35,arch:1}],.6);for(const s of[-1,1])k.wall(w,X+s*PW/2,.3,PZ-PD/2,PD,PH-.3,[{x:0,y:.001,w:2.5,h:3.85,arch:1}],.5,s*Math.PI/2);
  k.at(X,0,PZ,0,q=>{hood(q,t,0,.3,0,3.5,4.35,.34,.16,.7);for(const s of[-1,1]){q.box(t,s*2.62,.3,.02,1.5,.5,.24).box(t,s*2.62,2.75,.02,1.56,.24,.26).box(w,s*2.62,1.05,.03,1.06,1.45,.05).box(t,s*2.62,1.15,.05,.86,1.25,.05).box(t,s*3.05,.3,.05,.62,PH-.4,.12)}fanGate(q,ir,0,.3,-.34,3.5,4.35,12,14)});
  for(const s of[-1,1])k.at(X+s*PW/2,0,PZ-PD/2,s*Math.PI/2,q=>{hood(q,t,0,.3,0,2.5,3.85,.28,.14,.7);fanGate(q,ir,0,.3,-.3,2.5,3.85,9,10);q.box(t,0,.3,.02,PD,.5,.16).box(t,-1.8,2.6,.03,1.05,.2,.2).box(t,1.8,2.6,.03,1.05,.2,.2)});
  k.box(t,X,PH-.6,PZ-PD/2,PW-.6,.12,PD-.4).box(lp,X,PH-.8,PZ-PD/2,.5,.14,.5);
  for(const[x,z,L,a]of[[X,PZ,PW,0],[X-PW/2,PZ-PD/2,PD,-Math.PI/2],[X+PW/2,PZ-PD/2,PD,Math.PI/2],[X,PZ-PD-1.6,PW,Math.PI]])k.at(x,PH-H,z,a,q=>{q.mould(t,0,H,0,L+.6,RAIL);q.box(w,0,H+.5,-.15,L,.8,.3);const n=Math.round(L/.6);for(let i=0;i<n;i++)q.box(d,-L/2+(i+.5)*L/n,H+.78,.006,.22,.3,.012);q.box(t,0,H+1.3,-.15,L+.1,.1,.44);crest(q,t,0,H+1.39,-.15,L-1.4,.46,.42)});
  k.box(w,X,PH-.05,PZ-PD/2-.8,PW-.3,.55,PD+1.4);for(const s of[-1,1])for(const e of[0,1]){k.box(t,X+s*(PW/2-.35),PH+1.3,PZ-.35-e*.0,1.05,.42,.7);for(const o of[-.24,.24])knob(k,t,X+s*(PW/2-.35)+o,PH+1.72,PZ-.35-e*(PD+.9),.95)}
  const DZ=PZ-PD/2-.8;prism(k,w,X,PH+.5,DZ,2.9,.95,2.9,16);collar(k,t,X,PH+1.4,DZ,2.8,[[.02,0],[.14,.08],[.14,.18],[.02,.22]],24);
  const dome=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;dome.push([Math.max(.001,Math.cos(a)*2.72),Math.sin(a)*2.5])}k.lathe(blue(),X,PH+1.6,DZ,dome,32);
  for(let i=0;i<8;i++){const c=[];for(let j=0;j<=8;j++){const a=j/8*Math.PI/2*.96,b=i*Math.PI/4+Math.PI/8;c.push(new T.Vector3(Math.cos(a)*2.74*Math.sin(b),Math.sin(a)*2.52,Math.cos(a)*2.74*Math.cos(b)))}k.add(gold(),new T.TubeGeometry(new T.CatmullRomCurve3(c),8,.045,4),X,PH+1.6,DZ)}
  k.lathe(gold(),X,PH+4.05,DZ,[[.3,0],[.22,.1],[.1,.2],[.17,.36],[.1,.5],[.04,.6],[.08,.72],[.001,1.05]],10);
  minaret(k,X-W/2+1.75,ZF-.35);minaret(k,X+W/2-1.75,ZF-.35);
  // long sides: open verandah near the front, blind arches with keyhole windows behind; back wall
  const SL=ZF-ZB-3;for(const s of[-1,1])k.at(X+s*W/2,0,(ZF+ZB)/2-1.5,s*Math.PI/2,q=>{const n=5,p=SL/n,at=i=>(i-(n-1)/2)*p*-s;q.wall(w,0,.3,0,SL,H,[0,1,2,3,4].map(i=>({x:at(i),y:i<2?.001:1.5,w:i<2?2.3:1.15,h:i<2?3.5:2.3,arch:1})),.45);
    for(let i=0;i<n;i++){const x=at(i);if(i<2){hood(q,t,x,.3,0,2.3,3.5,.26,.12);q.balustrade(t,x,.35,-.2,2.3,.85)}else{hood(q,t,x,.3,0,2.4,3.6,.2,.08,2.4);q.at(x,1.8,0,0,f=>{hood(f,t,0,0,0,1.15,2.3,.16,.12,1.7)});q.box(mat.glass(0x2a3538,.9),x,1.8,-.3,1.2,2.3,.04);for(const e of[-.3,0,.3])q.box(t,x+e,1.8,-.25,.05,2.2,.05)}}
    for(let i=0;i<=n;i++)q.box(t,-SL/2+i*p,.3,.02,.5,H-.1,.14);q.box(t,0,.3,.03,SL,.5,.12);parapet(q,0,0,SL,0,6);q.box(d,0,.35,-3.6,SL,H-.6,.1)});
  k.at(X,0,ZB,Math.PI,q=>{const p=W/7;q.wall(w,0,.3,0,W,H,[-3,-2,-1,1,2,3].map(i=>({x:i*p,y:1.5,w:1.15,h:2.3,arch:1})),.4);for(const i of[-3,-2,-1,1,2,3]){hood(q,t,i*p,.3,0,2.4,3.6,.2,.08,2.4);q.at(i*p,1.8,0,0,f=>hood(f,t,0,0,0,1.15,2.3,.16,.12,1.7));q.box(mat.glass(0x2a3538,.9),i*p,1.8,-.3,1.2,2.3,.04)}for(let i=0;i<=7;i++)q.box(t,-W/2+i*p,.3,.02,.5,H-.1,.14);
    // the taller middle of the qibla wall
    q.box(w,0,.3,.25,3.4,H+2,.7);cornice(q,t,0,H+2.3,.25,3.4,.7,[[.02,0],[.16,.1],[.16,.24],[.02,.3]]);crest(q,t,0,H+2.6,.25,3.4,.46,.42);q.box(t,0,H+.75,.62,2.6,1.1,.04);parapet(q,0,0,W,0,7);for(const x of[-9.2,-5.5,5.5])q.aircon(x,.6,0)});
  // flat roof, and the low hipped lantern roof over the middle of the hall
  k.box(mat.stone(0xa8a59b),X,H+.25,(ZF+ZB)/2,W-.6,.15,ZF-ZB-.6);k.box(w,X,H+.4,-17.6,9.4,1.35,8.4);for(const s of[-1,1])for(let i=0;i<5;i++)k.box(mat.wood(0x33454c),X+(i-2)*1.7,H+.6,-17.6+s*4.22,1.3,.9,.04);k.hip(mat.tile(0x7b8d92),X,H+1.75,-17.6,9.4,8.4,1.6,.7);
  // forecourt, wall with white globes on the posts, gate, plants
  k.box(mat.stone(0xa8a49a),X-.4,0,3.4,17.6,.06,11.3);const fence=(x,z,L,ry)=>k.at(x,0,z,ry,q=>{q.box(lit(0xeceae2,.4,0,2,.1),0,0,0,L,.95,.26).rail(mat.flat(0x23282c,.5,.5),0,.95,0,L,.95);const n=Math.max(1,Math.round(L/2.6));for(let i=0;i<=n;i++){const X=-L/2+i*L/n;q.box(t,X,0,0,.46,2,.46).box(t,X,2,0,.6,.1,.6);q.add(lp,new T.SphereGeometry(.17,10,8),X,2.27,0)}});
  fence(-2.95,8.8,7.1,0);fence(9.85,8.8,5.9,0);fence(12.7,3.6,10.4,Math.PI/2);for(const s of[-1,1])k.at(X-.55+s*3.0,0,8.8,s*-1.25,q=>{for(let i=0;i<9;i++)q.box(mat.flat(0x23282c,.5,.5),s*-(.15+i*.3),.12,0,.035,1.75+.25*Math.sin(i/8*Math.PI),.035);for(const y of[.2,1.2,1.7])q.box(mat.flat(0x23282c,.5,.5),s*-1.35,y,0,2.6,.05,.05);q.add(mat.gold(),new T.CircleGeometry(.24,12),s*-1.35,1.45,.04)});
  k.add(board(),new T.PlaneGeometry(4.2,.72),9.85,.5,8.95);for(const x of[-2.6,-.2,7.6,10])k.pot(x,.06,-5.6+1.2,1.35,0xe8e6de);
  school(k);return k.done()}
export function far(){const k=new Kit(),w=wall(),t=trim(),d=dark();k.box(w,X,0,(ZF+ZB)/2,W,H+1.4,ZF-ZB).box(w,X,0,-5.2,6.8,7.4,4.7);for(const x of[-7.6,-4.45,4.45,7.6])k.box(d,X+x,.3,ZF,2.3,3.2,.06);k.box(d,X,.3,-2.85,3.5,3.8,.06);k.lathe(blue(),X,7.5,-6,[[2.7,0],[2.5,1.1],[1.7,2],[.8,2.4],[.001,2.5]],12);
  for(const s of[-1,1]){const x=X+s*(W/2-1.75),z=ZF-.35;prism(k,w,x,0,z,1.9,5.3);prism(k,w,x,5.3,z,1.62,3.4);prism(k,w,x,8.7,z,1.45,2.2);prism(k,w,x,10.9,z,1.1,1.2);prism(k,w,x,12.1,z,.85,1.6);k.add(teal(),new T.ConeGeometry(.6,1.5,8),x,14.4,z)}
  k.hip(mat.tile(0x7b8d92),X,H+1.75,-17.6,9.4,8.4,1.6,.7);k.box(mat.flat(0xc3d2d6),-12.6,0,3.6,10.4,6.6,10.6,-.077);k.hip(mat.tile(0x9a4b35),-12.6,6.65,3.6,10.4,10.6,2.4,1,-.077);return k.done(false)}
