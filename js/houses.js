// Whose house it is and how it was built. Plain numbers only (no three.js), so tools can count it without a browser.
// houseOf(b) gives a house or a row of houses its look: people and age of the neighbourhood -> kind of house, roof, storeys, and for every unit of a row its own family, colours, porch, fence and yard.
// The people live mixed: a neighbourhood only sets shares, and the shares run into each other without a border.
const fr=x=>x-Math.floor(x),hs=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453);
// looks of the painted wall (rows 8.. of the opening table in ordinary.js) and kinds of house
export const T60=1,T70=2,VIL=3,KAM=4,COL=5,MOD=6,REN=7,ANX=8,LOOKS=8;
// x, z, radius, shares of Chinese and Indian families (the rest Malay), then how much of each: old taman, new village, kampung, colonial, new estate, and how many of the old tamans are from the 60s (else 70s and 80s). Shares are estimates from what the quarters are known for.
const HOODS=[[-1387,522,850,.26,.66,3,2,.6,0,.4,.6],[-1484,-60,520,.42,.52,1.5,4,.4,0,.2,.6],[1360,2326,650,.89,.07,2,3,0,0,.4,.6],[2408,-1067,500,.52,.18,3,0,.3,2.2,.8,.8],[4213,-767,700,.70,.16,4,0,0,.7,.9,.85],[5053,-1602,900,.80,.12,4,0,0,.2,1.2,.45],
 [6116,-4055,1400,.84,.08,2,3,0,0,1,.3],[-1378,1723,650,.72,.20,2,3,0,.2,.3,.5],[-432,-2285,1000,.03,.03,1,0,4,0,.7,.4],[2760,-2380,620,.05,.05,.6,0,4,0,.4,.4],[-2914,3466,1200,.85,.10,2,3,0,0,.6,.5],[4703,2738,1100,.68,.20,3,1.4,.2,0,.8,.4],[4019,2806,450,.06,.05,.8,0,4,0,.4,.35],
 [4096,5808,1300,.52,.16,.6,.2,.3,0,4,.05],[7730,-2290,1700,.46,.10,1.2,.8,1.2,.6,2,.4],[-1431,-1415,800,.32,.42,3,.6,1,0,.6,.6],[3875,-2345,800,.85,.08,2.4,2.6,0,0,.5,.5],[-1054,-4422,1300,.50,.20,2,2,1.4,0,1,.35],[3916,-5729,1300,.40,.20,2,1,1.4,0,1.4,.15],[243,-7869,1600,.18,.14,.5,.1,1.4,0,3.4,.05],
 [4496,-7870,1500,.34,.14,.6,.3,1,0,3.4,.05],[-3167,6215,1500,.70,.15,1.4,3,1,0,.6,.4],[388,3167,900,.56,.15,2,2,1,0,.6,.5],[2354,-287,700,.42,.26,2,0,0,2,1,.8],[7545,-6816,1500,.44,.14,.6,.4,1,0,3,.1],[-3000,1000,700,.05,.05,.8,0,4,0,.4,.4],[5675,6602,1600,.60,.16,1,2.4,.8,0,1.6,.2]];
const BASE=[.44,.17,2,1,.8,.15,1,.42];
const seen=new Map(); // worked out once for every 50 m
export function hood(x,z){const a=Math.round(x/50),b=Math.round(z/50),k=a*4096+b;let v=seen.get(k);if(!v){if(seen.size>4000)seen.clear();seen.set(k,v=quarter(a*50,b*50))}return v}
function quarter(x,z){let W=.08,o=BASE.map(v=>v*.08);for(const[a,b,r,...v]of HOODS){const d=Math.hypot(x-a,z-b)/r;if(d>1.5)continue;const w=d<.6?1:(1.5-d)/.9;const k=w*w;W+=k;for(let i=0;i<8;i++)o[i]+=v[i]*k}return o.map(v=>v/W)}
const pick=(w,h)=>{let s=0;for(const v of w)s+=v;h*=s;for(let i=0;i<w.length;i++)if((h-=w[i])<0)return i;return 0};
// ------- paint. Every family group has its usual colours, and everybody also buys plain cream now and then -------
const q63=c=>c.map(v=>Math.round(Math.min(1,v)*63)/63),pack=c=>2+Math.round(c[0]*63)*4096+Math.round(c[1]*63)*64+Math.round(c[2]*63);
const CREAM=[[.96,.93,.84],[.94,.94,.92],[.95,.89,.74],[.90,.88,.82]],
 WC=[...CREAM,[.96,.84,.80],[.80,.90,.84],[.97,.93,.70],[.82,.88,.94],[.92,.80,.68],[.85,.85,.83],[.88,.92,.80],[.95,.87,.88]],
 WI=[[.20,.72,.70],[.95,.45,.60],[.98,.62,.26],[.62,.48,.82],[.70,.84,.32],[.99,.84,.28],[.36,.66,.93],[.92,.36,.32],[.36,.74,.48],[.98,.74,.62],[.96,.93,.84],[.80,.70,.94]].map(c=>c.map((v,i)=>v+([.93,.90,.80][i]-v)*.16)),
 WM=[[.70,.90,.76],[.96,.94,.86],[.98,.91,.62],[.74,.87,.95],[.94,.94,.93],[.86,.80,.94],[.60,.82,.66],[.97,.82,.70],[.66,.85,.84],[.92,.90,.74]],
 WOODS=[[.50,.38,.28],[.42,.33,.27],[.60,.46,.33],[.55,.52,.47],[.38,.27,.20]],
 NEW=[[.93,.93,.92],[.80,.80,.79],[.88,.85,.80],[.62,.62,.62],[.95,.94,.91],[.74,.70,.66],[.40,.41,.43],[.86,.82,.72],[.70,.74,.76],[.90,.86,.84],[.54,.50,.47]],
 AC=[[.62,.12,.10],[.42,.25,.16],[.22,.40,.34],[.45,.47,.48],[.80,.16,.13],[.24,.34,.50],[.86,.85,.82]],AI=[[.72,.14,.36],[.16,.28,.66],[.48,.14,.44],[.78,.18,.12],[.10,.46,.38],[.92,.62,.10],[.36,.18,.56]],AM=[[.16,.44,.34],[.20,.40,.62],[.52,.32,.20],[.42,.60,.44],[.70,.50,.24],[.30,.52,.60],[.88,.87,.82]],AN=[[.20,.21,.23],[.46,.30,.20],[.32,.33,.35],[.62,.44,.28],[.12,.13,.14]];
export const PORCH={slab:0,sheet:1,tile:2,box:3,colonnade:4,timber:5,none:6},FENCE={steel:0,block:1,hedge:2,wire:3,picket:4,open:5};
const TILES=[[.70,.36,.24],[.60,.30,.22],[.52,.34,.27],[.42,.45,.48],[.36,.50,.42],[.30,.36,.50],[.78,.46,.30],[.34,.25,.22]],ZINC=[[.62,.64,.64],[.55,.40,.32],[.70,.72,.72],[.28,.40,.52],[.50,.22,.17],[.30,.46,.36],[.46,.36,.30]];
// area of a home, its long side and its form are all the map tells us. ed = longest edge in metres
export function houseOf(b,ed){const x=b.cx,fl=b.fl||0,z=b.cz,A=b.A,s=b.seed,Q=hood(x,z),
  // the estate: homes of one 120 m field were built by the same builder in the same years
  ex=Math.floor((x+18*Math.sin(z*.021))/120),ez=Math.floor((z+18*Math.sin(x*.023))/120),E=i=>hs(ex*3.7+i*11.3,ez*5.1+i*2.9),r=i=>hs(s*913.7+i*17.13,i*3.1+s*57);
  const people=()=>[Q[0],Q[1],Math.max(0,1-Q[0]-Q[1])],small=A<60;let W=Q.slice(2,7);if(E(1)<.88){const m=pick(W.map(v=>v**1.7),E(2)),t=W.reduce((a,c)=>a+c,0);W[m]+=2.2*t} // most estates have one main kind, and it is mostly the one the quarter is known for
  let e0=pick(people(),r(1)),kind=pick(W,r(3)); // 0 taman 1 village 2 kampung 3 colonial 4 new
  if(kind==3&&A<230)kind=0;if(kind==1&&e0==2)kind=2;if(kind==2&&e0==0&&r(4)<.75)kind=A<260?1:0;if((kind==1||kind==2)&&A>430)kind=0;
  // choices go round by place, not by chance: a step of 9 m or one house on in a row moves on by more than a third of the list, so the next house never has the same
  const X9=Math.floor(x/9)*.7548777+Math.floor(z/9)*.5698403,go=(j,k=0)=>fr(X9+k*.6180340+j*.3719+E(20+j)),at=(n,j,k=0)=>go(j,k)*n|0;
  const sh=A/ed,long=ed/sh,row=!small&&kind!=2&&kind!=3&&(b.k==2?A>200:A>=225&&long>1.65&&ed>=18||A>420&&ed>17),semi=!row&&!small&&(kind==0||kind==4)&&A>185&&A<460&&ed>13&&E(5)<.62;
  if(row&&kind==1)kind=0;const U=row?Math.max(2,Math.floor(ed/6.8+.5)):semi?2:1;
  let look=[T70,VIL,KAM,COL,MOD][kind];if(kind==0&&E(6)<Q[7])look=T60;if(small)look=A<45?ANX:kind==1?VIL:kind==2?KAM:T60;
  let nf=look==T60||look==VIL||look==KAM||look==ANX?1:look==COL?(r(5)<.6?2:1):look==MOD?2:row||semi?(E(7)<.8?2:1):r(5)<.55?2:1;if(look==MOD&&(row||semi)&&E(8)<.3&&b.k==2)nf=3;
  if(fl){nf=fl;if(fl>1&&(look==T60||look==VIL||look==KAM||look==ANX))look=T70}
  const wood=(look==VIL&&r(6)<.62)||(look==KAM&&r(6)<.86),up=look==KAM&&wood&&!small&&A<330&&r(7)<.8?.8+.6*r(8):0;
  // roof: kind (0 tiles, 1 flat, 2 metal), colour, rise, hip, overhang
  const BL=at(3,6); // a row that stands apart: laid in another year than the row beside it, in a tile close to it
  let rk=0,rc=TILES[(E(9)*TILES.length+(U==1?at(6,7):BL)|0)%TILES.length],rise=.5,hip=U==1&&r(11)<.7,ov=.8;
  if(look==VIL||look==ANX||look==KAM&&r(12)<.7){rk=2;rc=ZINC[at(ZINC.length,6)];rise=look==KAM?.62:look==ANX?.24:.38;hip=look==VIL&&r(14)<.2;ov=look==ANX?.35:.75}else if(look==KAM){rise=.72;hip=0;ov=.9}
  else if(look==COL){rise=.66;hip=1;ov=1.25;rc=TILES[[0,2,7,1][at(4,6)]]}else if(look==MOD){rk=E(10)<.55?1:0;rc=rk?NEW[[2,1,5][BL]]:TILES[[3,7,5,2][(E(11)*4|0)+BL&3]];rise=.36;ov=.6}else if(look==T60&&E(12)<.4){rk=2;rc=ZINC[((E(13)*ZINC.length|0)+BL)%ZINC.length];rise=.3;ov=.7}
  const u=[];for(let k=0;k<U;k++){const g=i=>hs(s*913.7+i*17.13+k*31.7,i*3.1+k*7.9+s*57),e=k?pick(people(),g(1)):e0,ren=U>1&&g(20)<(look==MOD?.14:.2),lk=ren?REN:look;
    let w=[WC,WI,WM][e],a=[AC,AI,AM][e][g(22)*7|0],wall=w[at(w.length,1,k)],rcr=0,rm=0;
    if(lk==MOD||lk==REN){wall=NEW[at(11,2,k)];a=AN[g(22)*5|0];if(e==1&&g(23)<.4)wall=[[.98,.86,.66],[.80,.88,.95],[.95,.80,.74]][g(24)*3|0]}
    else if(lk==COL){wall=[[.96,.95,.91],[.97,.93,.78],[.93,.94,.92],[.88,.91,.84]][at(4,3)];a=[[.13,.20,.17],[.26,.17,.12],[.16,.30,.26],[.22,.22,.22]][g(22)*4|0]}
    else if(lk==ANX)wall=[[.76,.74,.69],[.62,.60,.56],[.86,.84,.78],mix(wall,[.8,.78,.72],.45),mix(wall,[.8,.78,.72],.25),WOODS[g(21)*5|0],[.52,.62,.66]][at(7,4)];
    else if(wood&&g(23)<(e==1?.12:e==0?.5:.55))wall=WOODS[at(5,5)];
    else if(U>1&&g(24)<.34)wall=WC[E(15)*WC.length|0]; // never repainted since the builder left
    // a third of the families in a row had their part of the roof laid new, in other tiles or in painted metal
    if(U>1&&rk==0&&(ren||g(30)<.3)){rm=g(31)<.4;const c=rm?ZINC[at(ZINC.length,6,k)]:TILES[at(TILES.length,7,k)];rcr=[pack(q63(c)),1,1]}
    wall=q63(wall);a=q63(a);const trim=q63(lk==REN||lk==MOD?mix(wall,[.97,.97,.96],.6):e==1&&g(25)<.6?[.98,.95,.80]:mix(wall,[.95,.94,.91],.78)),P=PORCH;
    // porch and fence
    let po=lk==T60?[P.slab,P.slab,P.sheet,P.sheet,P.none]:lk==T70?[P.slab,P.sheet,P.tile,P.tile,P.sheet]:lk==VIL?[P.sheet,P.sheet,P.none]:lk==KAM?[P.timber,P.timber,P.none]:lk==COL?[P.colonnade]:lk==ANX?[P.none]:[P.box,P.box,P.slab];po=po[at(po.length,9,k)];
    const F=FENCE;let fe=lk==T60||lk==T70?[F.steel,F.steel,F.steel,F.block,F.block]:lk==VIL?[F.wire,F.steel,F.picket,F.block,F.open]:lk==KAM?[F.open,F.open,F.picket,F.hedge,F.wire]:lk==COL?[F.hedge,F.hedge,F.steel]:lk==ANX?[F.open]:[F.steel,F.steel,F.block];fe=fe[at(fe.length,10,k)];
    u.push({e,lk,wall,rcr,rm,/* gate and fence: height of the wall, pattern, paint of the steel; floor of the yard */gt:[at(3,11,k),at(4,12,k),at(5,13,k)],fl:at(5,14,k),ac:a,trim,cc:[pack(wall),pack(a),pack(trim)],po,fe,ren,seed:(Math.floor(fr(s*.7+k*.6180339+.013)*251)+.5)/251,wood:wood&&(lk==VIL||lk==KAM)})}
  return{look,U,nf,up,rk,rc:q63(rc),cr:[pack(q63(rc)),1,1],rise,hip,ov,u,small}}
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
export const WHO=['c','i','m'];
// the homes that somebody can see are different: what a walker notes of a house across the street
export const sign=(h,k=0)=>{const u=h.u[k];return[u.lk,h.nf,u.cc[0],h.cr[0],h.rk,u.po,u.fe,u.e,h.up>0].join()};
