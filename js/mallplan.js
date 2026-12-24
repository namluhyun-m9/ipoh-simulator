// The floor plans of Ipoh Parade as numbers, worked out from data/parade.json (metres from the north and the west wall, taken from photos of the mall's own wall plan).
// n = metres south of the north wall, w = metres east of the west wall. South of n 188 the plan is squeezed a little so that it fits the real outline of the building.
// Scene: x = west, z = north, the same frame as the outside model js/lm/parade.js.
export const X=w=>31.1-w,Z=n=>126.2-n,N=n=>n<=188?n:188+(n-188)*.8;
export const LEV=['B1','G','1','2','3','4','5'],IX={B1:0,G:1,1:2,2:3,3:4,4:5,5:6};
const EW=54,WW=38.2,CN=132.7,CW=45.2,R=12,{sqrt,abs,min,max,cos,sin,PI,hypot}=Math;
export const ROUND={n:CN,w:CW,r:8.1,R};
const arcE=n=>abs(n-CN)<R?max(EW,CW+sqrt(R*R-(n-CN)**2)):EW,arcW=(n,l=WW)=>abs(n-CN)<R?min(l,CW-sqrt(R*R-(n-CN)**2)):l;
const span=(a,b,k)=>Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);
// edge of the galleries round the court, between two places
const east=(a=124.4,b=141)=>span(a,b,14).map(n=>[n,arcE(n),'E']),west=(a=142.5,b=122.9)=>span(a,b,16).map(n=>[n,arcW(n),'W']);
// the slanted south-west side: ground floor shops stand behind it, the escalators run along it
const DG=[204.5,WW],DU=[17.5,-15.7],DL=hypot(...DU);DU[0]/=DL;DU[1]/=DL;
const PA=[221.5,28.5],UU=[-.737,.676],VV=[.676,.737],bank=(s,t)=>[PA[0]+s*UU[0]+t*VV[0],PA[1]+s*UU[1]+t*VV[1]];
const rect=(a,b,c,d)=>[[a,c],[a,d],[b,d],[b,c]];
const ring=k=>span(0,2*PI,k).slice(0,k).map(a=>[CN+8.1*sin(a),CW+8.1*cos(a)]);
const VOIDS=[rect(81.7,91.7,42.1,50),rect(97.4,105,42.1,50),rect(109.4,118.4,44.1,47.9),ring(56),rect(146.8,188.5,40.9,49.7),
  [[192.3,40.9],[192.3,49.7],[221,49.7],[226,47],[230,42.5],[231,37],[229.6,32.4],bank(-.6,3.8),bank(4.6,3.8),bank(4.6,0),bank(13.6,0),bank(13.6,3.8),bank(16.4,3.8),[205.5,40.9]]];
const island=[...span(137,141.4,5).map(n=>[n,arcW(n,37),'I']),[204.5,37,'IS'],[204.5,25.5,'IW'],[137,25.5,'IN']];
// outer lines of the galleries; the letter names the side that begins at that corner
export const FLOORS=[
  {out:[[50,30,'N'],[50,54,'E'],[62.8,54,'x'],[62.8,58.2,'x'],[65.3,58.2,'-'],[65.3,54,'E'],[124,54,'p'],[124,38.2,'W'],[64,38.2,'x'],[64,30,'W3']],holes:[]},
  {out:[[64,38.2,'N'],[64,54,'R'],[74.1,54,'-'],[74.1,58.2,'x'],[75.9,58.2,'x'],[75.9,54,'E'],...east(),[236,54,'S'],[236,-10.4,'door'],[226,-10.4,'C'],[226,0,'L'],[210.5,0,'lift'],[210.5,6,'x'],[226,6,'C'],[226,22.5,'x'],[222,22.5,'D'],[...DG,'W'],...west()],holes:[]},
  ...[2,3].map(()=>({out:[[64,38.2,'N'],[64,54,'E'],...east(),[236,54,'S'],[236,15,'W2'],[214.5,15,'x'],[214.5,0,'x'],[210.5,0,'lift'],[210.5,17,'W2'],[129.5,17,'x'],...west(129.5,122.9)],holes:[...VOIDS,island]})),
  {out:[[64,38.2,'N'],[64,54,'E'],...east(),[236,54,'S'],[236,15,'W2'],[214.5,15,'x'],[214.5,0,'x'],[210.5,0,'lift'],[210.5,31.8,'x'],[203.5,38.2,'W'],...west()],holes:VOIDS},
  {out:[[210.5,0,'lift'],[210.5,17,'x'],[236,17,'x'],[236,0,'x']],holes:[]},
  {out:[[206,34,'E5'],[240,34,'P5'],[240,3,'x'],[214.5,3,'x'],[214.5,0,'x'],[210.5,0,'lift'],[210.5,3,'x'],[206,3,'x']],holes:[rect(218,232.9,19.5,23.3)]}];
export const NVOID=VOIDS.length;
// Teratai on G, 1 and 2 and Istana Rumah on 3 fill the north end: one hall with a wide middle way
export const HALL={n0:3,n1:63.8,w0:5.4,w1:68.6,a0:35,a1:46,void:rect(26.4,35.4,38.6,42.4)};
// escalators: foot, heading, floors, how far; every pair has an up and a down side
const E=[],pair=(k0,k1,p,q,run,name)=>{const d=[(q[0]-p[0]),(q[1]-p[1])],l=hypot(...d);d[0]/=l;d[1]/=l;const dx=-d[1],dz=-d[0];for(const s of[0,1])E.push({k0,k1,x:X(p[0+1]),z:Z(p[0]),dx,dz,side:s?.95:-.95,run,up:s?1:-1,name})};
const pr=(k0,k1,a,b,run,name)=>pair(k0,k1,a,b,run,name);
for(const k of[1,2,3]){pr(k,k+1,bank(4.6,1.9),bank(13.6,1.9),9,'south court');pr(k,k+1,[109.4,46],[118.4,46],9,'round court')}
for(const k of[1,2])pr(k,k+1,[35.4,40.5],[26.4,40.5],9,'Teratai');
pr(0,1,[65.3,56.3],[74.1,56.3],8.8,'basement');pr(4,6,[218,21.4],[232.9,21.4],14.9,'cinema');
export const ESC=E.map(e=>({...e,x:e.x+(-e.dz)*-e.side,z:e.z+e.dx*-e.side}));
export const LIFTS=[{id:'round court',ks:[0,1,2,3,4],x:X(54),z:Z(100.2),ry:-PI/2},{id:'main entrance',ks:[1,2,3,4,5,6],x:X(2.9),z:Z(210.5),ry:0}];
// lots whose place the JSON gives only in words, and lots set by hand to fit: side, from, to, depth
const SPOT={B01A:['N',30.2,53.8,44],B01B:['W3',51,63.4,14],'B1':['W',110,122,12],
 G19C:['E',N(228.1),235.8],G19D:['S',48,53.8,12],G20:['S',40.2,47.8],G21:['S',32.2,40],G22:['S',21,32],G23:['S',10.2,20.8],'G24 & G25':['S',-10.2,10,10.4],G26B:['C',-10.2,-.3,6.4],G26C:['C',6.3,13.9,11],'G27 & G28':['C',14.1,22.3,11],G26A:['L',211,219,8.6],G30A:['D',2.5,7.5,4],G29:['D',7.9,14.5,6.3],
 'F20 & F21':['E',219.3,235.8],'F22 & F53A':['S',31.8,41.2],'F23 & F53B':['S',23.5,31.6],'F24 & F53C':['S',15.3,23.3],F25:['W2',223.2,235.8,26],F26:['W2',214.7,223,13],'F27 & F28':['W2',195.2,206.8,11],F29:['W2',187.7,195],
 S02A:['E',70.6,73.8],S02B:['E',73.8,77.1],S20:['E',218.6,235.8],S21:['S',39.2,53.8],'S22 (S22A on plan)':['S',15.2,39],'S22F, S23 & S24':['W2',214.7,235.8,26],S25:['W2',201,206.8,8],S26:['W2',194,200.8],
 'T12 & T13':['E',201.9,235.8],T06:['E',105.5,112.6],T15A:['S',41.9,47.6],T15:['S',32.9,41.7],T16:['S',24.5,32.7],T17:['S',15.2,24.3],T18:['W2',224.2,235.8,26],T19:['W2',214.7,224,24],'T20 - T22':['W',186,203.3,24],T23:['W',161.9,185.6,28],T24A:['W',157.4,161.7,9],T24B:['W',152.9,157.2,9],T23A:['W',95,152.7,34],R01:['E5',207,239.5,30],
 // shops on the August 2026 list whose lot is not known: put on a free lot of the right floor and half. A guess.
 'Pinball Kinta':['E',105.5,112.6],'Klinik Seri Kinta':['W2',179.9,187.4],'Tanpa Had':['E',109.7,112.4],'Pilihan Outlet':['W2',137.4,146],'Funtasi Kinta':['W2',146.2,161.4],'Kucing Face Wash':['W2',187.7,193.8]};
const DEEP={1:{W:n=>n<106?9:n<150?18:n<190?14:26},2:{W:n=>n<81?11:n<106?14:n<112?10:28,W2:()=>15},3:{W:n=>n<106?12:n<113?10:26,W2:()=>15},4:{W:()=>11}};
// kiosks: middle n, middle w, size along n, size along w
const KIOSK={KG01:[78,46.2,4.4,3],KG02:[87.6,46.2,4,3],KG03:[101,46.2,3.4,2.8],KG04:[107.3,41.6,2.2,2.4],ATM:[107.4,50,1,2.6],KG05:[151.8,45.3,4.6,3],KG06:[231,13,3.2,4],KF02:[94.5,46,2.6,4.2],KF03:[143.8,45.3,2.3,5],KS01:[73,46,8,3.4],KS02:[94.5,46,2.6,4.2],KS03:[143.8,45.3,2.3,5],KS04:[223,22.5,3,2.6],KS05:[228.6,22.5,3,2.6],KT03:[94.5,46,2.4,3.8],KT04:[227.4,26.2,3,2.4],KB01:[70,42,3,2.6],
 'Berlian Jewellery':[161,45.3,4.4,3],'Jalan Jalan Travel':[69.6,46.2,2.6,2.8],'Memori Coffee':[196.4,45.3,3,3.4],'Titis Water':[66.8,46,2,3.4],'Rehat massage chairs':[190.4,45.3,1.8,6]};
const clip=(a,b)=>[a+.12,b-.12];
export function plan(J){const units=[],kiosks=[],rest=[];let seed=1;
  const add=(f,u,side,a,b,d)=>{const e={f,n:u.n,kind:u.kind,lot:u.lot,sure:u.sure,size:u.size,side,a,b,seed:((seed++*.6180339)%1),open:u.open};
    if(side=='E'||side=='W'||side=='W2'||side=='W3'||side=='I'||side=='E5'||side=='L'){const ea=side[0]=='E',base=side=='E5'?34:ea?EW:side=='W'?WW:side=='W3'?30:side=='L'?0:side=='I'?37:a>214?15:17,g=n=>side=='E'?arcE(n):side=='W'||side=='I'?arcW(n,base):base,ns=[...new Set([a,...(side=='E'?span(124.4,141,14):side=='W'?span(142.5,122.9,16):span(137,141.4,5)).filter(n=>n>a+.05&&n<b-.05),b])].sort((p,q)=>p-q),arc=ns.some(n=>abs(g(n)-base)>.05),line=arc?(ea?max:min)(...ns.map(g)):base,m=(a+b)/2;
      Object.assign(e,{x:X(line),z:Z(m),ry:ea?-PI/2:PI/2,w:b-a,d:d??(ea?(m>193.6?13.4:14):side=='I'?11.3-(37-line):DEEP[f]?.[side]?.(a)??15)});if(ea&&arc)e.d-=line-EW;if(arc){const s=ea?-1:1;// path of the glass in the shop's own frame: x along the front, z into the shop
        e.path=ns.map(n=>[(n-m)*s,-abs(g(n)-line)]).sort((p,q)=>p[0]-q[0])}}
    else if(side=='S'||side=='C'||side=='N'){const m=(a+b)/2,s=side=='S';Object.assign(e,{x:X(m),z:Z(s?236:side=='C'?226:50),ry:s?PI:0,w:b-a,d:d??15.4})}
    else if(side=='D'){const m=(a+b)/2;Object.assign(e,{x:X(DG[1]+DU[1]*m),z:Z(DG[0]+DU[0]*m),ry:Math.atan2(.737,.676),w:b-a,d})}
    e.d=Math.max(3.4,e.d);units.push(e);return e};
  const kio=(f,u,k)=>{const[n,w,ln,lw]=k,o={f,n:u.n,kind:u.kind,lot:u.lot,sure:u.sure,x:X(w),z:Z(n),l:ln,w:lw,seed:(seed++*.6180339)%1,kiosk:1};kiosks.push(o)};
  for(const F of J.floors){const f=IX[F.id];if(f===undefined)continue;for(const u of F.units){const lot=(u.lot||'').trim(),m=u.front_m||{},key=SPOT[lot]?lot:u.n,sp=SPOT[key];
    if(/^Teratai|^Istana Rumah|Magic Game/.test(u.n)||lot=='G44'||lot=='P4'){if(!/Magic/.test(u.n))rest.push({...u,f});else rest.push({...u,f,skip:1});continue}
    const kk=KIOSK[lot]||KIOSK[u.n]||(/ATM/.test(u.n)&&KIOSK.ATM);if(kk&&!sp){kio(f,/ATM/.test(u.n)?{...u,n:'Cash machines'}:u,kk);continue}
    const nm={...u,n:u.n.replace(/ \(.*$/,'')};
    if(sp){add(f,nm,sp[0],...clip(sp[1],sp[2]),sp[3]);continue}
    if(u.side=='island'&&m.from_north){const q=n=>137+(max(n,136)-136)*.823;add(f,nm,'I',...clip(q(m.from_north[0]),q(m.from_north[1])));continue}
    if(m.from_north&&(u.side=='east'||u.side=='west')){let[a,b]=m.from_north.map(N);const third=u.side=='west'&&m.from_west<30;if(u.side=='east'){a=max(a,65);if(a<97.6)b=min(b,97.4);else a=max(a,105)}if(!third&&u.side=='west'&&(f==2||f==3))b=min(b,129.3);if(third)b=min(b,206.8);add(f,nm,u.side=='east'?'E':third?'W2':'W',...clip(a,b));continue}
    rest.push({...u,f,lost:1})}}
  // known empty lots: closed boarding, no invented names
  for(const[f,s,a,b,l]of[[2,'W2',137.4,146,'F35'],[2,'W2',146.2,155.1,'F34']]){const e=add(f,{n:'',kind:'closed',lot:l,sure:'proved',size:'M'},s,...clip(a,b),4)}
  // the big stores: six departments either side of the middle way
  const DEP={1:['beauty','jewellery','bags','shoes','ladies','watches'],2:['ladies','teens','lingerie','sports','ladies','kids'],3:['men','home','kitchen','kids','men','luggage'],4:['tv','fridge','phones','computers','sofa','beds']};
  for(const e of units)for(const g of units)if(g!==e&&g.f==e.f&&g.side==e.side&&g.a<=e.a&&g.b>e.a-.2&&g.b<e.b)g.b=e.a-.24,g.w=g.b-g.a;
  for(const f of[1,2,3,4]){const st=rest.find(u=>f<4?/^Teratai/.test(u.n):/^Istana/.test(u.n));if(!st)continue;const H=HALL,cut=[[5,24.4],[24.8,43.6],[44,63.4]];cut.forEach(([a,b],i)=>{for(const s of[0,1]){const w=s?H.a1:H.a0,d=(s?H.w1-H.a1:H.a0-H.w0)-.1;units.push({f,n:st.n,kind:st.kind,lot:st.lot,sure:st.sure,size:'XL',side:s?'HE':'HW',a,b,x:X(w),z:Z((a+b)/2),ry:s?-PI/2:PI/2,w:b-a,d,seed:(seed++*.618)%1,sect:DEP[f][i*2+s],hall:1,open:1,first:!i&&!s})}})}
  return{units,kiosks,rest}}
export{EW,WW,DG,DU,bank,arcE,arcW};
