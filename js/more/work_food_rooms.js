// The four workplaces of work_food.js, laid out for the work: stations, tables and ways are where the shifts need them.
const C=Math.cos,N=Math.sin,PI=Math.PI;
// places round a table: [x,z,facing]; the same sums as the chairs that the room draws
export const seats=(x,z,n,a0,R=.7)=>Array.from({length:n},(_,i)=>{const a=a0+i*2*PI/n;return[x+N(a)*R,z+C(a)*R,a+PI]});
// ---------- the kopitiam of Uncle Fatt: bar across the back, six marble tables, open front
export const KT=[[-2.9,-.9,2,.5],[-.05,-.6,3,.3],[2.9,-.9,2,-.4],[-2.9,2.2,3,1.2],[.1,2.5,2,1.57],[2.95,2.3,2,-1.57]];
const kopi={id:'wf_kopi',n:'Uncle Fatt’s kopitiam',for:[],kind:'cafe',
 shell:{W:9.4,D:12.4,H:3.9,wall:0xe9e2cc,dado:[1.3,0xeef3ea,0x2c5e4d],floor:'fkopi',roof:'plank',lid:0xd8ccb2,frame:0x35604f,sun:[-7,9,16],aim:[0,0,1.5],age:1,front:[[0,0,6.6,2.95]],left:[[1.2,1.5,1.5,1.7,'bars'],[-2.4,1.5,1.5,1.7,'bars']],door:{k:'none'},fill:[[-1.4,2.7,-4.4,9],[1.5,2.7,2.4,8]],top:[-1.2,-3.4,26],start:[0,4.6,0]},
 snd:{room:'tile',amb:[['crowd_kopi',0,1,.7],['fan',0,0,.4]],now:[['cup',14,2,1,.5]]},
 build(k){const{at,bx,cy,la,tu,ball,tilt,panel,add,block,under,counter,shelf,stock,sign,words,framed,poster,calendar,clock,scenery,marbleTable,bentwood,fan,wallFan,tube,cup,plate,cooker,kopiPot,tinAt,bottle,icebox,crate,stackStools,bucket,mop,steam,plant,who,X,Z,H,DARK,CREAM,teapot,tissue}=k,g=0x35604f;
  // the bar: customers see tiles, the crew sees shelves
  at(-1.25,0,-3.6,0,()=>{counter(5.3,{tile:1});for(let i=0;i<4;i++)bx('wood',0x6b4a33,-2+i*1.33,.5,-.31,1.2,.03,.3)});
  // boiler with its brass tap, fire below
  at(-3.45,.98,-3.6,0,()=>{la('shine',0xc9a45a,0,.1,0,[[0,0],[.2,0],[.21,.02],[.21,.44],[.17,.52],[.05,.56],[.05,.6],[0,.6]],30);bx('steel',0x8e9496,0,0,0,.46,.1,.46);tu('shine',0xc9a45a,[[.0,.18,-.2],[0,.18,-.29],[0,.14,-.3]],.014,8);cy('paint',0x2a1a12,0,.2,-.25,.012,.05);steam(0,.62,0,9)});
  at(-2.72,.98,-3.5,0,()=>{cooker(.42);kopiPot(0,.12,0,1.2,true)});
  for(let r=0;r<3;r++)for(let i=0;i<4-r;i++)tinAt(-2.38+i*.085+r*.042,.98+r*.1,-3.38,.04,.1,(i+r)%5);
  // cups upside down on a tray cloth, the grill, the mat where the coffee is made
  bx('cloth',0x9ab0a4,-2.2,.98,-3.74,.34,.006,.3);for(let i=0;i<6;i++)at(-2.31+(i%3)*.11,.986,-3.67-Math.floor(i/3)*.12,0,()=>la('gloss',CREAM,0,0,0,[[.041,0],[.0415,.004],[.036,.036],[.024,.058],[.025,.064],[0,.064]],20));
  bx('matte',0x3a4a42,-1.35,.98,-3.72,.3,.008,.26);at(-.55,.98,-3.66,0,()=>{bx('steel',0x9a9fa1,0,0,0,.44,.09,.34,0,.012);bx('lamp',[2.6,.7,.2],0,.088,0,.36,.004,.25,0,0);for(let i=0;i<9;i++)tu('steel',0x6a6e70,[[-.2+i*.05,.105,-.15],[-.2+i*.05,.105,.15]],.004,4,false,1)});
  // till and sweets at the end of the bar
  at(1.02,.98,-3.55,PI,()=>{bx('paint',0x5b2f22,0,0,0,.34,.12,.34,0,.012);bx('wood',0x7a4a2c,0,.12,-.06,.32,.16,.2,0,.012);for(let i=0;i<9;i++)bx('gloss',0xefe6cf,-.09+(i%3)*.09,.18+Math.floor(i/3)*.03,.045,.05,.018,.02);bx('shine',0xc9a45a,0,.05,.172,.08,.02,.01)});
  for(let i=0;i<3;i++)at(.52+i*.14,.98,-3.36,0,()=>{la('glass',0xdfe9e2,0,0,0,[[0,0],[.055,0],[.06,.02],[.06,.15],[.045,.17]],16);cy('paint',[0xb0301f,0xc88a20,0x2c5e4d][i],0,.17,0,.05,.025);for(let q=0;q<9;q++)ball('gloss',[0xd8a04a,0xe8d9b0,0x8a4a2a][i],.025*C(q*2.4),.02+.013*q,.025*N(q*2.4),.02,.013,.016)});
  // shelves behind the crew
  for(const x of[-3.3,-1.3])at(x,0,-Z+.22,0,()=>{shelf(1.9,2.05,4,null,{c:0x7a5334});k.lay&&stock(1.86,2.05,4,[['tin',{}],['kopicup',{ry:.6}],['mug',{}],['bottle',{}]],x>-2?2:0)});
  at(-1.6,3.0,-Z+.05,0,()=>{sign(3.2,.95,0,0,.03,0,(c,w,h)=>{c.fillStyle='#143d33';c.fillRect(0,0,w,h);c.fillStyle='#f4e6bd';c.textBaseline='middle';c.font= $t`700 ${h*.15}px Georgia,serif`;c.textAlign='center';c.fillText('KOPI  ·  TEH  ·  ROTI',w/2,h*.14);const R=[['Kopi','2.40'],['Kopi O','2.20'],['White coffee','3.00'],['Teh tarik','2.80'],['Kaya toast','3.60'],['Eggs, soft','3.20']];c.font= $t`600 ${h*.115}px Arial`;R.forEach((r,i)=>{const o=i%2,y=h*(.36+.2*Math.floor(i/2));c.textAlign='left';c.fillText(r[0],w*(.06+.49*o),y);c.textAlign='right';c.fillText(r[1],w*(.46+.49*o),y)})});for(const s of[-1,1]){bx('wood',DARK,s*1.63,-.52,.01,.06,1.04,.05);bx('wood',DARK,0,s>0?.47:-.52,.01,3.3,.06,.05)}});
  // sink with a tub for the cups
  at(2.75,0,-Z+.42,0,()=>{under(1.8,.9);block(0,0,1.6,.66);bx('steel',0xc3c8ca,0,.80,0,1.6,.05,.62);for(const s of[-1,1])for(const q of[-1,1])cy('steel',0x9da3a5,s*.74,0,q*.26,.02,.8);bx('steel',0x8f9698,0,.25,0,1.5,.03,.5);bx('steel',0x6e7577,-.32,.72,.02,.6,.09,.44);bx('water',0x9fb6b6,-.32,.835,.02,.54,.006,.38,0,0);tu('shine',0xd0d3d5,[[-.32,.85,-.24],[-.32,1.15,-.24],[-.32,1.2,-.14],[-.32,1.12,-.05]],.012,7);for(let i=0;i<5;i++)plate(.36,.85+i*.012,0,.1);for(let i=0;i<4;i++)cup(.12+(i%2)*.17,.85,.16-(i>1?.14:0));bucket&&at(1.05,0,.05,0,()=>bucket())});add('wtile',0xeef3ea,panel(1.8,1.3,3.7,1.9),0,0,-Z+.012);
  at(X-.42,0,-3.2,-PI/2,()=>icebox(0x2a6a72));at(X-.36,0,-2.3,-PI/2,()=>{block(0,0,.5,.4);for(let i=0;i<3;i++)at(0,i*.275,0,.03*i,()=>crate(i%2?0xb5341f:0xd9a22c))});at(X-.3,0,-Z+1.35,0,()=>mop());
  // tables, chairs
  KT.forEach(([x,z,n,a],i)=>{at(x,0,z,0,()=>{marbleTable();block(0,0,.84,.84);k.ring(n,.7,a,bentwood)});if(i==5)tissue(x+.12,.75,z-.1,.4)});
  // walls
  framed(.62,.95,-X,2.15,.55,PI/2,'mirror');framed(.62,.95,X,2.15,.6,-PI/2,'mirror');framed(.8,.56,-X,2.3,-2.9,PI/2,scenery(2,1));framed(.7,.5,X,2.25,2.4,-PI/2,scenery(6,1));calendar(X,1.9,-.6,-PI/2);clock(1.35,2.75,-Z,0);poster(.6,.85,-X,2.0,4.6,PI/2,['KOPI PUTIH','since the big flood'],'#8a2a1c','#f6e6bd',4);
  for(const[x,z]of[[-1.5,1],[1.7,1],[0,-3.9]])fan(x,z,0x6b7f74);tube(-1.2,H-.35,-4.5);tube(-2.2,H-.35,2.4,PI/2);tube(2.2,H-.35,2.4,PI/2);wallFan(X,2.9,-1.6,-PI/2);
  // the uncle who came at seven and has one cup
  who({g:'m',e:'c',a:'o',outfit:'shirt',hair:2,cloth:0x5a6f9a},2.95+N(-1.57)*.7,2.3+C(-1.57)*.7,-1.57+PI,'sit',{t:'chat',label:'Chat'});cup(2.62,.75,2.36);at(2.78,.752,2.12,1.4,()=>{for(let i=0;i<2;i++)bx('matte',0xe6e0d0,i*.004,i*.004,0,.29,.004,.38,.03*i,.0005)});
  for(const s of[-1,1])at(s*(X-.45),0,Z-.7,0,()=>{plant(1.2);block(0,0,.4,.4)})}};
// steel work table: feet, lower shelf, top at h
const steelT=(k,w,d,h=.86)=>{const{bx,cy,under,block}=k;under(w+.3,d+.3);block(0,0,w,d);bx('steel',0xc3c8ca,0,h-.045,0,w,.045,d,0,.006);bx('steel',0x9aa1a4,0,.24,0,w-.1,.025,d-.08);for(const s of[-1,1])for(const q of[-1,1])cy('steel',0x9da3a5,s*(w/2-.06),0,q*(d/2-.06),.02,h-.04)};
const sinkT=(k,w=1.6)=>{const{bx,tu,at}=k;steelT(k,w,.62,.85);bx('steel',0x6e7577,-.3,.76,.02,.62,.095,.44);bx('water',0x9fb6b6,-.3,.852,.02,.56,.004,.38,0,0);tu('shine',0xd0d3d5,[[-.3,.85,-.25],[-.3,1.18,-.25],[-.3,1.22,-.14],[-.3,1.12,-.05]],.012,7);bx('steel',0xc3c8ca,0,.85,-.3,w,.3,.02)};
// ---------- the dim sum kitchen of Sifu Leong: benches at the back, the hall in front, one way through for the cart
export const DT=[[-3.3,1.5,3,.6],[-3.2,4.4,2,.3],[-.35,2.9,3,.2],[3.35,2.1,2,1.57],[3.35,4.7,2,1.57]],HOLES=[.12,.64,1.16,1.68];
const dimsum={id:'wf_dimsum',n:'Sifu Leong’s dim sum',for:[],kind:'restaurant',
 shell:{W:10,D:13,H:3.4,wall:0xe6dcc6,dado:[1.5,0xe9efe8,0x7a2a22],floor:'ftile',tint:0xb9b2a2,roof:'plain',frame:0x7a2a22,sun:[6,7,18],aim:[0,0,3],age:1,front:[[0,0,2.2,2.6],[-3.3,.9,2.8,1.7,'glass'],[3.3,.9,2.8,1.7,'glass']],door:{k:'none'},fill:[[-1,2.7,-4,12],[0,2.7,3,13]],top:[0,-3.8,30],start:[0,5.2,0]},
 snd:{room:'tile',amb:[['crowd_kopi',0,3,.6],['fan',0,-4,.5]],now:[['cup',12,1,3,.5]]},
 build(k){const{at,bx,cy,la,tu,ball,add,panel,part,shelf,stock,sign,words,framed,scenery,calendar,clock,marbleTable,bentwood,fan,tube,cup,plate,bowl,steamer,lid,steam,plant,under,block,who,crate,bucket,mop,X,Z,H}=k;
  part(0,-.7,0,2*X,[[2.1,0,1.9,2.4],[-1.7,1.05,3.0,1.05]],{c:0xe6dcc6,c2:0xeef3ea,f:0x7a2a22});bx('steel',0xc3c8ca,-1.7,1.03,-.7,3.1,.03,.36);
  add('wtile',0xeef3ea,panel(-X,0,X,2.1),0,0,-Z+.012);
  // the folding bench: flour, wrappers under a damp cloth, two fillings, the basket in the middle
  at(-2.95,0,-5.95,0,()=>{steelT(k,2.9,.86,.86);bx('wood',0xd8b888,-.15,.86,.06,.95,.02,.5,0,.006);const F=(x,c,c2)=>at(x,.86,-.16,0,()=>{bowl(0,0,0,.13,0xd8dcde);la('matte',c,0,.03,0,[[0,.07],[.06,.062],[.105,.035],[.1,.01],[0,.01]],20);for(let i=0;i<12;i++)ball('gloss',c2,.08*C(i*2.4)*Math.sqrt(i/12),.092-.03*i/12,.08*N(i*2.4)*Math.sqrt(i/12),.012,.008,.012)});F(-.62,0xe9b9a4,0xe58a6a);F(.42,0xd9b18a,0xd87a2a);
    for(let i=0;i<9;i++)la('matte',i%2?0xf1e6cf:0xe9dcc0,-.92+.004*(i%3),.86+i*.0022,.12,[[0,0],[.045,0],[.045,.002],[0,.002]],20);for(let i=0;i<9;i++)la('matte',i%2?0xeccf5c:0xe6c650,.76+.004*(i%3),.86+i*.0022,.12,[[0,0],[.045,0],[.045,.002],[0,.002]],20)});
  // steamer range: four holes and the fire below
  at(.9,0,-6.02,0,()=>{under(2.5,1);block(0,0,2.2,.82);bx('steel',0xb6bcbe,0,.08,0,2.2,.72,.8,0,.012);bx('steel',0x8f979a,0,.8,0,2.2,.03,.8);for(const h of HOLES)at(h-.9,.83,.08,0,()=>{la('steel',0x6c7376,0,0,0,[[.1,0],[.135,0],[.135,.022],[.1,.022]],28);la('matte',0x15181a,0,.002,0,[[0,0],[.1,0],[0,.001]],20)});for(let i=0;i<4;i++){bx('matte',0x2a2c2e,-.78+i*.52,.2,.402,.36,.2,.006);bx('lamp',[.3,.75,2.2],-.78+i*.52,.23,.404,.22,.02,.004,0,0);cy('matte',0x222427,-.78+i*.52,.62,.41,.022,.02)}bx('steel',0xb6bcbe,0,.83,-.38,2.2,.5,.03)});
  bx('steel',0xaab1b4,.9,2.25,-6.0,2.4,.5,.9,0,.01);bx('steel',0x8f979a,.9,2.75,-6.2,.5,.65,.5);
  at(3.55,0,-Z+.42,0,()=>{sinkT(k,1.9);steamer(.5,.85,0,4,.11)});at(X-.3,0,-4.6,0,()=>mop());
  at(-X+.24,0,-3.7,PI/2,()=>{shelf(2.0,1.9,4,null,{c:0x9aa1a4,k:'steel'});for(let r=0;r<3;r++)for(let i=0;i<5;i++)steamer(-.76+i*.38,.1+r*.46,0,3+(i+r)%3,.15)});
  at(-4.1,0,-1.55,0,()=>{steelT(k,1.3,.6,.84);plate(.1,.84,.02,.15,0xe8ded0);cup(-.35,.84,.1);cup(-.42,.84,-.1)});sign(.5,.24,-4.1,1.36,-.76,PI,words(['STAFF PLATE','ask nobody'],'#f4ead0','#7a2a22','sans'));
  at(X-.42,0,-2.6,-PI/2,()=>{under(.9,.8);block(0,0,1.1,.74);bx('steel',0xc9ced0,0,.05,0,1.1,1.95,.72,0,.012);bx('steel',0x8f979a,0,.1,.361,.008,1.8,.004);for(const s of[-1,1])bx('shine',0xd6d9db,s*.06,.95,.385,.02,.35,.03)});
  for(const x of[-3,1])tube(x,H-.3,-4.2,0);clock(-.6,2.7,-Z,0);calendar(X,1.7,-1.4,-PI/2);
  // the hall
  DT.forEach(([x,z,n,a])=>at(x,0,z,0,()=>{marbleTable();block(0,0,.84,.84);k.ring(n,.7,a,()=>bentwood(0x6a2a20))}));
  for(const[x,z]of[[-1.9,3.2],[1.6,3.4]])fan(x,z,0x8a7a6a);
  for(const x of[-4.2,.25,1.5,2.75,4.2])at(x,H-.75,-.35,0,()=>{la('cloth',0xc8281e,0,0,0,[[.06,0],[.15,.05],[.18,.14],[.15,.23],[.06,.28]],20);la('shine',0xd8a840,0,.28,0,[[.062,0],[.062,.02],[0,.02]],16);cy('matte',0x2a1a12,0,.3,0,.004,.45);tu('cloth',0xd8a840,[[0,0,0],[0,-.16,0]],.012,5)});
  sign(2.7,.62,-1.75,2.7,-.63,0,(c,w,h)=>{c.fillStyle='#7a2018';c.fillRect(0,0,w,h);c.fillStyle='#f6dc94';c.textAlign='center';c.textBaseline='middle';c.font= $t`700 ${h*.44}px Georgia,serif`;c.fillText('SIFU LEONG',w/2,h*.36);c.font= $t`600 ${h*.2}px Arial`;c.fillText('steamed since five this morning',w/2,h*.76)});
  framed(1.0,.7,-X,2.1,2.9,PI/2,scenery(3,1));framed(.8,.6,X,2.1,3.4,-PI/2,scenery(5,1));framed(.6,.9,-X,2.1,5.2,PI/2,'mirror');
  for(const s of[-1,1])at(s*(X-.45),0,Z-.5,0,()=>{plant(1.2);block(0,0,.4,.4)});
  who({g:'f',e:'c',a:'o',outfit:'dress',cloth:0x6a4a6a},3.35+N(1.57)*.7,4.7+C(1.57)*.7,1.57+PI,'sit',{t:'chat',label:'Chat'});cup(3.6,.75,4.6)}};
// ---------- the chip factory: three machines, a microscope with a screen, a trolley and a red rack
export const MX=[-3.5,0,3.5];
const chips={id:'wf_chips',n:'Line 3, bonding',for:[],kind:'factory',
 shell:{W:12,D:12,H:3.2,wall:0xe9eef0,dado:[1.1,0xd4dde0,0x7d8c92],floor:'fvinyl',tint:0xc6ced0,roof:'grid',cool:1,frame:0x7d8c92,age:0,front:[[0,0,1.5,2.3,'glass']],door:{c:0xd4dde0,p:0x7d8c92},fill:[[-3,2.85,-2.4,24],[3,2.85,-2.4,24],[0,2.85,3,24]],top:[0,-1,40],start:[0,4.9,0]},
 snd:{room:'tile',amb:[['fan',0,-2,.8]]},
 build(k){const{at,bx,cy,la,tu,ball,add,panel,sign,words,clock,under,block,who,bentwood,shelf,X,Z,H}=k,Y=0xe3b92c;
  for(const z of[-.45,-3.0])bx('paint',Y,0,.001,z,10.6,.003,.07,0,0);for(const x of[-5.3,5.3])bx('paint',Y,x,.001,-1.72,.07,.003,2.6,0,0);bx('paint',Y,0,.001,2.4,10.6,.003,.07,0,0);
  MX.forEach((x,i)=>at(x,0,-1.75,0,()=>{under(1.9,1.4);block(0,0,1.55,1.1);bx('paint',0xf0f2f1,0,.1,0,1.5,.75,1.05,0,.02);bx('paint',0x3f6f86,0,.1,.53,1.44,.12,.006);bx('steel',0xc3c9cb,0,.85,0,1.5,.05,1.05,0,.006);bx('paint',0xe6eaea,0,.9,-.3,1.5,.85,.45,0,.02);bx('glass',0xbfdbe0,-.25,.9,.1,.9,.5,.35,0,.01);
    bx('steel',0x8b9396,-.25,.9,.12,.7,.12,.24);cy('shine',0xd6d9db,-.25,1.02,.12,.03,.2);bx('shine',0xc9a24a,-.25,1.025,.12,.24,.006,.07);bx('matte',0x15202a,.5,1.25,-.07,.36,.28,.02);bx('lamp',[.25,.9,1.1],.5,1.29,-.058,.3,.2,.004,0,0);bx('paint',0x4a5a62,.5,.9,.32,.36,.02,.3);sign(.3,.2,-.55,1.5,-.07,0,words(['ABC'[i]],'#2f5a70','#ffffff','sans'))}));
  // microscope bench with its screen
  at(-3.9,0,-5.45,0,()=>{under(2.4,1);block(0,0,2.2,.72);bx('paint',0xeef1f0,0,.8,0,2.2,.045,.72,0,.008);for(const s of[-1,1])bx('steel',0x9aa1a4,s*1.0,0,0,.05,.8,.6);at(-.25,.845,.06,0,()=>{bx('paint',0xf2f3f1,0,0,0,.24,.035,.26,0,.01);bx('paint',0xf2f3f1,0,.03,-.1,.07,.34,.06,0,.01);bx('paint',0xf2f3f1,0,.32,-.01,.09,.08,.22,0,.02);cy('matte',0x1d2022,0,.18,.03,.026,.15);for(const s of[-1,1])tu('matte',0x1d2022,[[s*.03,.38,.06],[s*.035,.46,.13]],.017,10);cy('steel',0x5a6266,.08,.12,-.1,.022,.03)});bx('matte',0x1b1f22,.5,.845,-.18,.22,.02,.16);bx('matte',0x1b1f22,.5,.86,-.2,.05,.16,.03);bx('matte',0x1b1f22,.5,.99,-.19,.86,.5,.035,0,.01)});
  // red rack
  at(3.3,0,-5.6,0,()=>{under(1.6,.7);block(0,0,1.4,.5);for(const s of[-1,1])for(const q of[-1,1])bx('paint',0xb8281e,s*.68,0,q*.21,.04,1.5,.04);for(const y of[.35,.85,1.35])bx('paint',0xb8281e,0,y,0,1.36,.03,.44)});sign(1.0,.3,3.3,1.95,-Z+.02,0,words(['HOLD','bad strips here'],'#b8281e','#ffffff','sans'));sign(1.0,.3,0,1.95,-Z+.02,0,words(['GOOD','to the truck'],'#2f7a4a','#ffffff','sans'));bx('paint',0x2f7a4a,0,.001,-5.2,1.2,.003,.9,0,0);
  // hatch to the loading bay
  sign(1.7,1.15,X-.02,1.55,2.9,-PI/2,(c,w,h)=>{c.fillStyle='#aab4b8';c.fillRect(0,0,w,h);for(let i=0;i<14;i++){c.fillStyle=i%2?'#9aa5aa':'#b8c1c4';c.fillRect(0,i*h/14,w,h/14)}});bx('steel',0x8b9396,X-.2,.95,2.9,.4,.04,1.8);bx('paint',Y,4.9,.001,2.9,1.2,.003,1.4,0,0);sign(1.2,.26,X-.02,2.35,2.9,-PI/2,words(['LOADING BAY'],'#2f5a70','#ffffff','sans'));
  // gowning: bench, hooks with smocks, wrist strap tester
  at(-4.6,0,4.7,0,()=>{under(1.9,.6);block(0,0,1.7,.4);bx('steel',0xc3c9cb,0,.42,0,1.7,.04,.4,0,.006);for(const s of[-1,1])bx('steel',0x8b9396,s*.75,0,0,.05,.42,.34)});for(let i=0;i<5;i++)at(-X+.1,1.0,2.6+i*.32,PI/2,()=>{la('cloth',0xeaf0f2,0,0,0,[[.12,0],[.11,.4],[.13,.6],[.05,.68]],10);cy('steel',0x8b9396,0,.68,0,.008,.06)});sign(.34,.42,-X+.02,1.5,4.9,PI/2,(c,w,h)=>{c.fillStyle='#22313a';c.fillRect(0,0,w,h);c.fillStyle='#57d08a';c.fillRect(w*.2,h*.15,w*.6,h*.25);c.fillStyle='#fff';c.font= $t`700 ${h*.11}px Arial`;c.textAlign='center';c.fillText('WRIST STRAP',w/2,h*.6);c.fillText('TOUCH HERE',w/2,h*.78)});
  at(4.9,0,5.2,PI,()=>{shelf(1.6,1.7,4,null,{c:0x9aa1a4,k:'steel'});for(let r=0;r<3;r++)for(let i=0;i<4;i++)bx('paint',0x2c6a8a,-.55+i*.37,.12+r*.42,0,.3,.14,.2,0,.008)});
  clock(-2.0,2.6,-Z,0);sign(1.9,.7,2.6,1.75,Z-.02,PI,words(['Hair in the hood.','Yes, all of it.'],'#eef3f4','#2f5a70','sans'));sign(1.5,.8,-X+.02,1.8,-2,PI/2,words(['Days without a','birthday: 0'],'#2f5a70','#ffffff','sans'));
  who({g:'f',e:'i',a:'m',outfit:'clinic'},-5.1,-.2,2.2,'work',{t:'chat',label:'Chat'});who({g:'m',e:'m',a:'y',outfit:'clinic'},5.0,-3.9,-2.4,'work',{t:'chat',label:'Chat'})}};
// ---------- the bean sprout chicken shop of Auntie Lin, at night, front open to the road
export const TT=[[-3.2,-.3,3,.5],[.1,.2,3,.3],[3.3,-.2,2,-.4],[-3.1,3.1,3,1.2],[.3,3.6,3,1.57],[3.3,3.2,2,-1.57]];
const tauge={id:'wf_tauge',n:'Auntie Lin’s bean sprout chicken',for:[],kind:'restaurant',
 shell:{W:10,D:12.4,H:3.7,wall:0xe3dcc8,dado:[1.4,0xe8eee6,0x2e6a72],floor:'fterr',roof:'plain',frame:0x2e6a72,age:1,front:[[0,0,8.2,2.95]],door:{k:'none'},fill:[[-2.4,2.8,-3.6,10],[2,2.8,2.4,10]],top:[-.4,-3.0,30],start:[0,4.6,0]},
 snd:{room:'tile',amb:[['crowd_kopi',0,2,.9],['fan',0,0,.5]],now:[['cup',10,1,2,.5]]},
 build(k){const{at,bx,cy,la,tu,ball,add,panel,counter,shelf,stock,sign,words,framed,scenery,calendar,clock,fan,wallFan,tube,cup,plate,bowl,chops,bottle,stool,crate,steam,plant,under,block,who,icebox,mop,cooker,X,Z,H}=k;
  at(-.7,0,-3.4,0,()=>{counter(6.2,{tile:1,c:0xe8eee6})});
  // the two pots, sprouts and stock
  for(const[x,r]of[[-2.95,.24],[-3.5,.2]])at(x,.98,-3.38,0,()=>{la('steel',0xb9bfc1,0,0,0,[[0,0],[r,0],[r,.2],[r+.012,.205],[r+.012,.215],[r-.012,.215],[r-.012,.17]],32);la('water',r>.22?0xcfd8c8:0xd8c890,0,.17,0,[[r-.012,0],[0,.001]],26);for(const s of[-1,1])tu('steel',0x8e9496,[[s*r,.15,-.04],[s*(r+.04),.16,0],[s*r,.15,.04]],.008,6);steam(0,.25,0,8)});
  at(-2.35,.98,-3.3,0,()=>{la('paint',0x3a7ab0,0,0,0,[[0,0],[.15,0],[.19,.13],[.2,.13],[.2,.14],[.185,.14]],26);for(let i=0;i<70;i++){const a=i*2.4,r=.17*Math.sqrt(i/70),y=.12+.05*(1-r/.17);tu('gloss',i%7?0xf2f0e2:0xe6dc8a,[[r*C(a),y,r*N(a)],[r*C(a)+.02*C(i),y+.012,r*N(a)+.02*N(i)],[r*C(a)+.035*C(i+.8),y+.004,r*N(a)+.035*N(i+.8)]],.0042,4)}});
  bx('matte',0x3a4a42,-1.8,.98,-3.52,.36,.008,.3);for(let i=0;i<9;i++)plate(-1.33,.98+i*.012,-3.3,.105);
  // chopping block, chickens on hooks over the bar
  at(-.35,.98,-3.5,0,()=>{la('wood',0xb98a55,0,0,0,[[0,0],[.21,0],[.215,.01],[.215,.075],[.21,.085],[0,.085]],34)});
  bx('steel',0xa8afb2,-.35,1.95,-3.25,1.5,.03,.03);for(const s of[-1,1])bx('steel',0xa8afb2,-.35+s*.74,.98,-3.25,.03,1.0,.03);
  // till, sauces
  at(2.0,.98,-3.35,PI,()=>{bx('paint',0x34424a,0,0,0,.34,.12,.34,0,.012);bx('paint',0x34424a,0,.12,-.06,.32,.16,.2,0,.012);for(let i=0;i<9;i++)bx('gloss',0xefe6cf,-.09+(i%3)*.09,.18+Math.floor(i/3)*.03,.045,.05,.018,.02)});
  for(const x of[-3.6,-1.5,1.2])at(x,0,-Z+.22,0,()=>{shelf(1.9,2.0,4,null,{c:0x9aa1a4,k:'steel'});stock(1.86,2.0,4,x<-3?[['mug',{}],['kopicup',{ry:.6}],['tin',{}],['mug',{}]]:x<0?[['bottle',{}],['mug',{}],['kopicup',{ry:.6}],['tin',{}]]:[['kopicup',{ry:.6}],['tin',{}],['mug',{}],['kopicup',{ry:.4}]],x>0?1:3)});
  sign(4.2,.85,-.7,3.05,-Z+.03,0,(c,w,h)=>{c.fillStyle='#1c5a62';c.fillRect(0,0,w,h);c.fillStyle='#ffe9b0';c.textAlign='center';c.textBaseline='middle';c.font= $t`700 ${h*.34}px Georgia,serif`;c.fillText('TAUGE AYAM',w/2,h*.32);c.font= $t`600 ${h*.19}px Arial`;c.fillText('Sprouts 5.00 · Chicken 9.00 · Hor fun 3.50 · Tea 1.50',w/2,h*.74)});
  at(3.7,0,-Z+.42,0,()=>{sinkT(k,1.7);for(let i=0;i<6;i++)plate(.45,.85+i*.012,0,.105)});at(X-.3,0,-4.5,0,()=>mop());at(X-.42,0,-3.0,-PI/2,()=>icebox(0xb5341f));
  TT.forEach(([x,z,n,a],i)=>{at(x,0,z,0,()=>{under(1,1,1);block(0,0,.84,.84);la('steel',0xc9ced0,0,.722,0,[[0,0],[.44,0],[.446,.01],[.44,.03],[0,.03]],44);for(let q=0;q<3;q++)tu('steel',0x8b9396,[[.3*C(q*2.1),0,.3*N(q*2.1)],[.05*C(q*2.1),.4,.05*N(q*2.1)],[.26*C(q*2.1+.3),.72,.26*N(q*2.1+.3)]],.014,6);k.ring(n,.7,a,()=>stool(i%2?0x2a6aa0:0xc2261c));chops(.14,.752,-.12)})});
  for(const[x,z]of[[-1.6,1.6],[1.8,1.6]])fan(x,z,0x6b7f84);for(const[x,z]of[[-2.2,-4.3],[1.6,-4.3],[-3.2,2.2],[3.2,2.2]])tube(x,H-.35,z);wallFan(X,2.8,1.2,-PI/2);wallFan(-X,2.8,1.2,PI/2);
  framed(.9,.62,-X,2.2,-.6,PI/2,scenery(4,1));framed(.7,.9,X,2.2,-1.2,-PI/2,'mirror');calendar(-X,1.9,2.6,PI/2);clock(3.4,2.75,-Z,0);
  for(const s of[-1,1])at(s*(X-.4),0,Z-.6,0,()=>{plant(1.1);block(0,0,.4,.4)});
  who({g:'m',e:'c',a:'o',outfit:'tee',cloth:0x7a8a6a},3.3+N(-1.57)*.7,3.2+C(-1.57)*.7,-1.57+PI,'sit',{t:'chat',label:'Chat'});cup(3.0,.752,3.25)}};
export const ROOMS={kopi,dimsum,chips,tauge};
export default [kopi,dimsum,chips,tauge];
