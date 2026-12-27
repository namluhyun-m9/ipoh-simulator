// The four places of work of js/more/work_care.js: clinic, classroom, accounts office, tour desk. Imports nothing; built with the kit of js/interior.js.
// x right, z to the front door, y up. The places where hands work are named in work_care.js by the same numbers.
const PI=Math.PI;
const row=(k,x0,z,r,n,c,step=.62)=>k.at(x0,0,z,r,()=>{const{bx,tu,tilt,under,block}=k,L=n*step,e=L/2-.2;under(L+.2,.8);bx('steel',0x9da3a6,0,.33,-.02,L,.05,.06);for(const s of[-1,1])for(const q of[.22,-.24])tu('steel',0x9da3a6,[[s*e,.35,0],[s*e,.12,q],[s*e,.015,q*1.15]],.018,6);for(let i=0;i<n;i++)k.at((i-(n-1)/2)*step,0,0,0,()=>{bx('gloss',c,0,.41,.02,.47,.035,.44,0,.016);tilt(0,.5,-.2,-.24,0,0,()=>bx('gloss',c,0,0,0,.46,.4,.03,0,.014))});block(0,-.02,L,.5)});
const door=(k,x,z,r,c)=>k.at(x,0,z,r,()=>{k.bx('wood',c,.44,.01,0,.86,2.08,.04);k.bx('wood',c-0x101010,.44,.2,.022,.6,.75,.012);k.bx('wood',c-0x101010,.44,1.12,.022,.6,.75,.012);k.ball('shine',0xc8cbce,.8,1.0,.045,.022)});
const note=(t,o={})=>(c,w,h)=>{c.fillStyle=o.bg||'#f6f3ea';c.fillRect(0,0,w,h);c.fillStyle=o.head||'#2f7f80';c.fillRect(0,0,w,h*.16);c.fillStyle='#fff';c.font= $t`700 ${h*.09}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t[0],w/2,h*.085,w*.9);c.fillStyle='#2a2c2e';c.textAlign='left';c.font= $t`500 ${h*(o.s||.062)}px Arial`;t.slice(1).forEach((s,i)=>c.fillText(s,w*.07,h*(.25+i*(o.gap||.095)),w*.88))};

// ---------- the clinic by the hospital ----------
const HUES=[0xb8483a,0x3a6a9a,0xd9a53a,0x4f8a5a,0x7a5a8a,0xe6e0cf];
const clinic={id:'wc_clinic',n:'Klinik Meena',for:[],kind:'clinic',
 shell:{W:10,D:12,H:3,wall:0xe6eeec,dado:[1.15,0xe8f2f0,0x3d8a8a],floor:'fvinyl',tint:0xb9cbc6,roof:'grid',lid:0xeceae2,cool:1,gi:.8,age:.15,out:'street',
  front:[[0,0,1.7,2.4],[-3,.85,2.5,1.5,'glass'],[3,.85,2.5,1.5,'glass']],door:{c:0x3d8a8a,p:0x2f7374,k:'none'},right:[[-1.2,1.3,1.4,1.1,'glass']],fill:[[-1.6,2.6,-4,18,0xf2f8ff],[3.2,2.6,-3.3,14,0xf2f8ff]],top:[-.2,1.4,26],exit:'Go outside'},
 snd:{room:'room',amb:[['aircon']],now:[['phone',50,-1,-2.2,.3]]},
 build(k){const{at,bx,cy,la,tu,tilt,ball,add,under,block,part,look,X,Z,H,counter,shelf,stock,pc,papers,plant,desk,drawers,swivel,clock,poster,sign,words,tube,panel,calendar,curtain,cabinet,tissue}=k,teal=0x3d8a8a;
  // registration and medicine counter
  at(-1.6,0,-2.2,0,()=>{counter(3.6,{c:0xeef2ef,p:0xd5e4e1,tc:0xf4f4f0,h:1.05});at(-1.25,1.05,-.05,PI,pc);papers(-.35,1.05,.0,4);tissue(.05,1.05,.12,.2);la('gloss',0xffffff,1.62,1.05,.1,[[0,0],[.035,0],[.037,.12],[.012,.14],[.01,.17],[0,.17]],16);
   bx('steel',0xc8ccce,1.1,1.05,-.04,.34,.012,.24);for(let i=0;i<4;i++)bx('matte',0xf4f2ea,1.02+i*.05,1.062,-.04,.03,.09,.14,0,.002)});
  sign(1.5,.34,-1.6,2.62,-2.0,0,words('PENDAFTARAN  ·  UBAT','#0f5b5e','#ffffff',{edge:0,size:.5}),1.2);bx('paint',0x24403f,-1.6,2.43,-2.02,1.56,.4,.03);for(const s of[-1,1])cy('steel',0xb8bcbe,-1.6+s*.6,2.82,-2.03,.008,.2,.008,6);
  // patients' cards: three shelves by the first letter of the name
  [['A  –  H',-4.05],['I  –  P',-2.85],['Q  –  Z',-1.65]].forEach(([t,x],b)=>{at(x,0,-Z+.24,0,()=>shelf(1.12,1.95,5,(X,y,z,r,i)=>{const v=k.hash(X*31+b*7,r*3+i),w=.012+.012*v,h=.215+.02*k.hash(r,i+b);bx('matte',[0xe9dfc4,0xe4d7b6,0xefe8d6,0xdfd3b4][(i+r)%4],X,y,z+.02,w,h,.24,0,.002);if(i%3==0)bx('matte',HUES[(i/3+r+b)%6|0],X,y+h-.045,z+.142,w,.03,.003,0,0);return w+.0025},{k:'paint',c:0xf0f2ef}));sign(.9,.2,x,2.12,-Z+.4,0,words(t,'#0f5b5e','#ffffff',{edge:0,size:.62}))});
  // medicine: white boxes, brown bottles, syrup
  at(.42,0,-Z+.24,0,()=>{shelf(1.7,1.95,5,0,{k:'paint',c:0xf0f2ef});stock(1.7,1.95,5,[['medbox',{run:3,up:3}],['pillbottle',{run:4}],['medbox',{run:2,up:3,seed:5}],['lotion',{}],['cream',{up:2}]],1)});sign(1.1,.2,.42,2.12,-Z+.4,0,words('UBAT','#0f5b5e','#ffffff',{edge:0,size:.62}));
  at(-4.6,0,-3.6,PI/2,()=>{drawers(.9,.95,.5,0xe4e8e6,3,'paint');block(0,0,.9,.5);papers(-.2,.95,0,5);bx('gloss',0x2a6a9a,.25,.95,0,.16,.2,.12,0,.01)});
  // the doctor's room
  part(3.25,-2,0,3.5,[[-.6,0,.95,2.1]],{f:0xdfe6e2});part(1.5,-4,PI/2,4,[],{});door(k,2.18,-2.02,2.0,0xc9d6d2);sign(.62,.17,3.75,1.72,-1.94,0,words('BILIK DOKTOR 1','#0f5b5e','#ffffff',{edge:0,size:.55}));
  at(3.75,0,-4.55,0,()=>{desk(1.4,.7,0xe0d6c2);block(0,0,1.4,.7);at(.4,.735,-.05,2.7,pc);papers(-.35,.735,.05,3);la('gloss',0x3a7a8a,-.55,.735,-.18,[[0,0],[.036,0],[.04,.085],[.034,.09],[.03,.02],[0,.015]],16);tu('matte',0x22262a,[[-.1,.75,.2],[-.2,.752,.26],[-.32,.752,.18],[-.24,.752,.08],[-.12,.752,.14]],.006,6);at(0,0,-.72,0,()=>swivel(0x2f5f66))});
  at(3.0,0,-3.62,0,()=>{under(.45,.45,1);cy('steel',0xb8bcbe,0,.03,0,.03,.4,.03,10);la('steel',0xb8bcbe,0,0,0,[[.19,0],[.19,.03],[.03,.05],[0,.05]],20);la('cloth',0x2f7f80,0,.43,0,[[0,0],[.17,0],[.18,.02],[.17,.06],[0,.065]],22)});
  at(4.56,0,-3.0,0,()=>{under(1,2);block(0,0,.72,1.7);for(const s of[-1,1])for(const q of[-1,1])cy('steel',0xc9cdd0,s*.3,0,q*.74,.018,.55);bx('cloth',0x3f8f90,0,.55,0,.68,.09,1.7,0,.03);bx('cloth',0xffffff,0,.64,-.62,.46,.08,.32,0,.035);bx('cloth',0xf2f5f2,0,.636,.1,.56,.01,1)});
  sign(.5,.7,X-.01,1.75,-4.7,-PI/2,note(['MATA','','E','F  P','T O Z','L P E D'],{s:.11,gap:.13}));calendar(2.0,1.75,-Z+.015,0);cabinet&&at(1.95,0,-Z+.3,0,()=>{cabinet(.75,.9,.42,0xeef0ec,2,'paint');block(0,0,.75,.42);bx('steel',0xc8ccce,0,.9,0,.4,.02,.28);for(let i=0;i<3;i++)la('glass',0xe4f0ec,-.12+i*.12,.92,0,[[0,0],[.04,0],[.04,.12],[0,.12]],14)});
  // weight and pressure
  at(4.45,0,1.75,-PI/2,()=>{under(.6,.6);bx('paint',0xe9ece8,0,.0,0,.38,.07,.42,0,.015);bx('matte',0x2a2e30,0,.07,.02,.3,.006,.3);bx('paint',0xe9ece8,0,.06,-.2,.08,1.12,.05,0,.01);bx('paint',0xe9ece8,0,1.14,-.17,.34,.2,.07,.0,.02);sign(.24,.11,0,1.25,-.13,0,words('','#10261f','#8ff0b8',{edge:0,size:.8}),1.6);block(0,-.1,.4,.3)});
  at(4.5,0,-.95,-PI/2,()=>{desk(.8,.46,0xe6e2d6,.72);block(0,0,.8,.46);at(-.1,.72,0,0,()=>{bx('paint',0xf0f2f0,0,0,0,.22,.1,.16,0,.02);bx('paint',0xe2e4e2,0,.1,-.035,.18,.07,.05,0,.012);tilt(0,.15,0,1.07,0,0,()=>{bx('paint',0x20302e,0,0,.02,.19,.012,.1);/* the numbers: digits() in work_care.js */});tu('matte',0x33383a,[[.1,.04,0],[.2,.02,.05],[.26,.03,.12],[.2,.03,.2]],.007,6)});/* the cuff: cuffOn() in work_care.js */tissue(-.3,.72,.05,0)});
  at(4.4,0,.15,-PI/2,()=>{under(.7,.7);for(const s of[-1,1]){tu('steel',0xb8bcbe,[[s*.23,0,.22],[s*.23,.42,.2],[s*.23,.66,.16],[s*.23,.66,-.2]],.013,7);tu('steel',0xb8bcbe,[[s*.23,0,-.24],[s*.23,.45,-.22],[s*.23,.85,-.27]],.013,7)}bx('cloth',0x2f7f80,0,.4,0,.46,.07,.44,0,.025);tilt(0,.52,-.2,-.16,0,0,()=>bx('cloth',0x2f7f80,0,0,0,.44,.38,.05,0,.022))});
  // people wait
  row(k,-2.7,1.5,PI,4,0x2f8a8c);row(k,-2.7,3.2,PI,4,0x2f8a8c);
  at(-4.62,0,-.6,PI/2,()=>{block(0,0,.36,.36);under(.6,.6);bx('paint',0xf0f0ec,0,0,0,.33,.95,.33,0,.02);la('water',0x8fc4dc,0,.95,0,[[0,0],[.06,0],[.13,.06],[.135,.36],[.12,.4],[0,.4]],20);for(const s of[-1,1])bx('paint',s<0?0xb3271f:0x2a5a9a,s*.06,.72,.18,.03,.04,.05);for(let i=0;i<4;i++)la('matte',0xf6f3ea,.12,.95+i*.02,.12,[[0,0],[.025,0],[.035,.07],[.033,.07],[.023,.004],[0,.004]],12)});
  // a folded wheelchair waits by the door
  at(4.4,0,4.3,-PI/2,()=>{under(.8,1);block(0,0,.62,.85);for(const s of[-1,1]){tilt(s*.29,.3,-.1,0,0,PI/2,()=>{la('matte',0x1c1e20,0,-.014,0,[[.275,0],[.3,.0],[.3,.028],[.275,.028],[.275,0]],30);la('steel',0xc4c8ca,0,s*-.03,0,[[.25,0],[.258,0],[.258,.01],[.25,.01],[.25,0]],30);for(let i=0;i<8;i++)tilt(0,0,0,0,i*PI/4,PI/2,()=>cy('steel',0xc4c8ca,0,0,0,.002,.28,.002,4))});tilt(s*.24,.09,.4,0,0,PI/2,()=>la('matte',0x1c1e20,0,-.012,0,[[.05,0],[.09,0],[.09,.024],[.05,.024],[.05,0]],18));tu('paint',0x2a3a4a,[[s*.24,.12,.4],[s*.24,.5,.3],[s*.24,.5,-.28],[s*.24,.95,-.34],[s*.24,.95,-.46]],.013,7);tu('paint',0x2a3a4a,[[s*.24,.5,.25],[s*.24,.72,.2],[s*.24,.72,-.28]],.012,7)}bx('cloth',0x24303a,0,.48,0,.44,.03,.42,0,.012);tilt(0,.52,-.3,-.1,0,0,()=>bx('cloth',0x24303a,0,0,0,.44,.4,.025,0,.012));bx('matte',0x22262a,0,.12,.52,.4,.02,.14)});
  at(-X+.45,0,Z-.6,0,()=>{plant(1.45);block(0,0,.4,.4)});clock(-X,2.35,1.2,PI/2);
  poster(.6,.84,-X+.01,1.75,2.6,PI/2,['CUCI TANGAN','20 saat'],'#1f7a7a','#fff',6);poster(.6,.84,-X+.01,1.75,3.5,PI/2,['MINUM AIR','8 gelas sehari'],'#2a5a9a','#fff',8);sign(.6,.8,1.44,1.65,-3.1,-PI/2,note(['WAKTU KLINIK','Isnin – Jumaat','8 pagi – 5 petang','','Sabtu','8 pagi – 1 tengah hari','','Ahad  tutup']));
  // number board
  at(.95,2.45,-1.94,0,()=>{});tube(-2.6,H-.06,2.4);tube(-2,H-.06,-4);tube(2.6,H-.06,.6);tube(3.3,H-.06,-3.6);
  look(-4.4,2.9,1.1,'Read the posters','Wash your hands for twenty seconds. Drink water. Somebody has drawn a small smile on the glass of water, and nobody has ever taken it down.')}};

// ---------- the second-chance class ----------
// desks: [x, z]; who sits there is in work_care.js, always the same people, so names can be learned
export const DESKS=[[-3,-1.5],[-1.4,-1.5],[1.4,-1.5],[3,-1.5],[-3,.25],[-1.4,.25],[1.4,.25],[3,.25],[-3,2],[-1.4,2],[1.4,2],[3,2]],TAGS=['Zul','Kak Ros','Auntie Mei','Devi','','Encik Rahim','Jia Hui','','','','Suresh',''];
const klass={id:'wc_class',n:'The second-chance class',for:[],kind:'classroom',
 shell:{W:9.4,D:10.4,H:3.5,wall:0xe8e0bc,dado:[1.0,0x9fb8a4,0x5d7c66],floor:'fcement',tint:0xd2c7b4,roof:'plank',lid:0xe6dfcd,frame:0x6a452c,gi:.95,age:.4,out:'green',
  front:[[0,0,1.6,2.5],[-3,1,2.2,1.6,'louvre'],[3,1,2.2,1.6,'louvre']],door:{c:0x7a4a2a,p:0x64391f,k:'none'},left:[[-2.4,1,2.4,1.7,'louvre'],[1.2,1,2.4,1.7,'louvre']],right:[[2.4,1,2.4,1.7,'louvre'],[-1.2,1,2.4,1.7,'louvre']],sun:[9,9,4],aim:[-1,0,-1],fill:[[-2,2.9,-1,7],[2,2.9,1.4,7]],top:[0,-.6,24],exit:'Go outside'},
 snd:{room:'room',amb:[['birds_day']]},
 build(k){const{at,bx,cy,la,tu,tilt,ball,under,block,look,X,Z,H,desk,plainChair,papers,shelf,booksRow,fan,clock,sign,words,poster,plant,tube,hash,bucket,mop}=k,wood=0x8a5c36;
  // board: green, wooden frame, a ledge with chalk. What is written on it is drawn by work_care.js on its own sheet
  at(0,0,-Z,0,()=>{bx('matte',0x23483a,0,.95,0,5,1.35,.03,0,0);for(const s of[-1,1]){bx('wood',wood,s*2.5,.9,.01,.06,1.46,.05);bx('wood',wood,0,s>0?2.3:.9,.01,5.06,.06,.05)}bx('wood',wood,0,.88,.06,5,.02,.1);for(let i=0;i<5;i++)bx('matte',i%2?0xf4f2ea:0xe8c26a,-.6+i*.14,.9,.07,.07,.012,.012);sign(1.7,.24,0,2.62,.02,0,words('KELAS PELUANG KEDUA','#2a5a9a','#ffffff',{edge:0,size:.6}))});
  clock(3.05,2.45,-Z,0);for(const s of[-1,1])at(s*3.6,0,-Z+.24,0,()=>shelf(1.1,1.5,4,booksRow,{c:0x9a6c42}));
  at(2.9,0,-3.55,0,()=>{desk(1.4,.68,0xa87444);block(0,0,1.4,.68);papers(-.48,.735,.02,4);la('gloss',0x3a7a8a,.55,.735,-.12,[[0,0],[.036,0],[.04,.085],[.034,.09],[.03,.02],[0,.015]],16);at(0,0,-.58,0,()=>plainChair(0xb98248))});
  DESKS.forEach(([x,z],i)=>at(x,0,z,PI,()=>{desk(1.0,.52,0xc99a62,.72);block(0,0,1,.52);bx('paint',0x3a3f44,0,.52,0,.84,.012,.38);at(0,0,-.54,0,()=>plainChair(0xb98248));if(TAGS[i]){at(-.32,.72,.2,PI,()=>{tilt(0,0,0,-.35,0,0,()=>sign(.26,.1,0,.05,0,0,words(TAGS[i],'#f6f1e2','#2a2c2e',{edge:0,size:.62}),0,700))});bx('matte',0xf4f2ea,.12,.72,-.06,.3,.004,.21,.05,.001);at(.12,.7242,-.06,.05,()=>{/* what they have written so far */for(let q=0;q<4+i%4;q++){const n=.23*(.62+.38*hash(i*7+q,3));bx('matte',i%3?0x33457a:0x2a2c30,-.125+n/2,0,-.078+q*.021,n,.0006,.0034,0,0)}bx('matte',0xc4392c,-.137,0,0,.001,.0005,.2,0,0)});tilt(.32,.726,-.05,PI/2,0,.6+i,()=>cy('paint',0x2a4a8a,0,0,0,.004,.14,.004,6))}}));
  // things that belong to these people: helmet, market bag, flask, a grandchild's drawing
  at(-3.42,0,-.75,0,()=>{ball('gloss',0xb8382c,0,.13,0,.14,.13,.16);bx('glass',0x9ab0b8,0,.08,.12,.2,.1,.04)});at(1.95,0,-.95,.2,()=>{bx('cloth',0x5a8a6a,0,0,0,.34,.3,.16,0,.03);tu('cloth',0x4a7a5a,[[-.1,.29,0],[-.08,.42,0],[.08,.42,0],[.1,.29,0]],.008,5);for(let i=0;i<4;i++)tu('leaf',0x6a9a3a,[[-.06+i*.04,.28,0],[-.07+i*.05,.44,.01]],.012,5)});at(-1.72,.72,.12,0,()=>{la('paint',0x2f5f6e,0,0,0,[[0,0],[.036,0],[.038,.2],[.03,.23],[0,.24]],16)});
  poster(.62,.86,-X+.01,1.8,-3.6,PI/2,['BUKIT KAPUR','Lembah Kinta'],'#3f6b52','#fff',4);sign(.9,.62,X-.01,1.85,-3.55,-PI/2,(c,w,h)=>{c.fillStyle='#fbf6e8';c.fillRect(0,0,w,h);c.strokeStyle='#8a7a5a';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#7a2a24';c.textAlign='center';c.font= $t`700 ${h*.1}px Georgia,serif`;c.fillText('BELUM TERLAMBAT',w/2,h*.2);c.fillStyle='#2a2c2e';c.font= $t`500 ${h*.075}px Georgia,serif`;['11 passed last year.','The oldest was 67.','She came for the photograph.'].forEach((t,i)=>c.fillText(t,w/2,h*(.42+i*.16)))});
  fan(-2.2,.2,0xe6e2d6);fan(2.2,.2,0xe6e2d6);tube(0,H-.08,-2.6);tube(0,H-.08,2.6);at(-4.25,0,4.6,0,()=>{bucket(0x2b6a9a)});at(-4.45,0,4.2,0,()=>mop());at(4.2,0,4.7,0,()=>{plant(1.2);block(0,0,.4,.4)});
  // the bell by the door: a piece of rail and a hammer on a string, as schools had
  at(1.25,1.65,Z-.12,PI,()=>{tu('steel',0x4a3a30,[[-.1,.42,0],[0,.5,0],[.1,.42,0]],.006,5);bx('steel',0x6a5a4c,0,.1,0,.34,.3,.03,0,.01);cy('steel',0x3a3430,.2,-.12,.03,.012,.24,.012,8)});
  look(3.6,-2.6,1.1,'Read the framed page','Eleven passed last year. The oldest was sixty-seven. She says she only came for the photograph.')}};

// ---------- the accounts office ----------
export const TRAYS=[['BILLS','#3a6a9a'],['STOCK','#4f8a5a'],['TRAVEL','#c98a1e'],['ASK','#b8382c']],BAYS=[['JAN','#b8483a'],['FEB','#3a6a9a'],['MAR','#c98a1e'],['APR','#4f8a5a']];
const office={id:'wc_office',n:'Nathan & Co.',for:[],kind:'office',
 shell:{W:10,D:11,H:3,wall:0xe6e4da,floor:'ftile',tint:0xcfccc2,roof:'grid',lid:0xeceae2,skirt:[0x5a4a3c,.09],cool:1,gi:.85,age:.2,out:'street',
  front:[[0,0,1.6,2.4],[-3,.9,2.5,1.45,'glass'],[3,.9,2.5,1.45,'glass']],door:{c:0x5a6a72,p:0x4a5a62,k:'none'},left:[[-1.6,1,1.8,1.4,'glass'],[1.8,1,1.8,1.4,'glass']],fill:[[-2.2,2.6,-2.6,17,0xfaf6ec],[3.3,2.6,-3.3,13,0xfaf6ec]],top:[0,1,26],exit:'Go outside'},
 snd:{room:'room',amb:[['aircon'],['office',0,0,.6]]},
 build(k){const{at,bx,cy,la,tu,tilt,ball,under,block,part,look,X,Z,H,desk,pc,papers,plant,drawers,shelf,cabinet,swivel,clock,calendar,sign,words,tube,cup,counter,hash,framed,scenery,booksRow}=k;
  // your desk
  at(-3.4,0,1.5,PI/2,()=>{desk(1.5,.75,0xd3b388);block(0,0,1.5,.75);at(-.42,.735,-.06,0,pc);papers(.5,.735,-.15,3);cup(.62,.735,.18);at(0,0,-.72,0,()=>swivel())});
  // Kak Ros and Faizal
  at(-3.4,0,3.9,PI/2,()=>{desk(1.4,.7,0xd3b388);block(0,0,1.4,.7);at(.1,.735,-.05,0,pc);papers(-.45,.735,.08,5);at(.5,.735,.15,0,()=>plant(.32,0xe6e2d8));at(0,0,-.66,0,()=>swivel(0x6a3a4a))});
  at(3.5,0,2.9,-PI/2,()=>{desk(1.4,.7,0xd3b388);block(0,0,1.4,.7);at(.1,.735,-.05,0,pc);papers(-.45,.735,.08,4);cup(.5,.735,.15);at(0,0,-.66,0,()=>swivel(0x37506a))});
  // sorting table with four trays
  at(.35,0,-.6,0,()=>{desk(3.7,.72,0xe2dccb,.86);block(0,0,3.7,.72);TRAYS.forEach(([t,c],i)=>at(-1.35+i*.9,.86,-.06,0,()=>{bx('paint',0x3a3f44,0,0,0,.34,.012,.42);for(const s of[-1,1])bx('paint',0x3a3f44,s*.17,0,0,.01,.07,.42);bx('paint',0x3a3f44,0,0,-.21,.34,.07,.01);sign(.32,.085,0,.045,.225,0,words(t,c,'#ffffff',{edge:0,size:.72}));papers(-.01,.014,-.02,2)}))});
  // reading table along the left wall: five open pages of the book
  at(-4.55,0,-2.2,PI/2,()=>{desk(3.0,.62,0xe2dccb,.86);block(0,0,3.0,.62);for(let i=0;i<5;i++)at(-1.2+i*.6,.862,0,0,()=>{for(const s of[-1,1])bx('matte',s<0?0xf6f1e2:0xf1ead6,s*.115,0,0,.225,.012,.31,s*.02,.004);tilt(0,.0135,0,-PI/2,0,0,()=>sign(.4,.26,0,0,0,0,(c,w,h)=>{c.fillStyle='#f3edda';c.fillRect(0,0,w,h);c.fillStyle='#3a4a6a';c.font= $t`600 ${h*.07}px Arial`;for(let r=0;r<9;r++){c.fillRect(w*.04,h*(.14+r*.09),w*.43,1);c.fillRect(w*.53,h*(.14+r*.09),w*.43,1);c.fillText(String(100+hash(i,r)*800|0)+'.'+(10+hash(r,i)*89|0),w*.3,h*(.12+r*.09));c.fillText(String(100+hash(i,r+20)*800|0)+'.'+(10+hash(r,i+20)*89|0),w*.8,h*(.12+r*.09))}}))})});
  // file wall: four months, four colours
  BAYS.forEach(([t,c],b)=>{const x=-4.1+b*1.32;at(x,0,-Z+.22,0,()=>shelf(1.22,2.05,5,(X,y,z,r,i)=>{if(r==2&&i>8)return .09;bx('matte',parseInt(c.slice(1),16),X,y,z+.01,.074,.3,.27,0,.004);bx('matte',0xf4f1e6,X,y+.12,z+.147,.045,.11,.003,0,0);cy('steel',0xb8bcbe,X,y+.05,z+.146,.01,.006);return .08},{k:'paint',c:0xd9d6cb}));sign(.6,.18,x,2.16,-Z+.4,0,words(t,c,'#ffffff',{edge:0,size:.7}))});
  // Mr. Nathan behind glass
  const G=(x,z,r,L,hole)=>{part(x,z,r,L,[...hole?[[hole,0,.9,2.1]]:[],...(hole?[[hole>0?-.55:.55,.95,L-1.55,1.35]]:[[0,.95,L-.3,1.35]])],{f:0x4a4038});at(x,0,z,r,()=>{const w=hole?L-1.55:L-.3,q=hole?(hole>0?-.55:.55):0;bx('glass',0xdfeef0,q,.95,0,w,1.35,.012,0,0)})};
  G(3.4,-2.1,0,3.2,-1.05);G(1.8,-3.8,PI/2,3.4,0);sign(.8,.18,3.55,2.52,-2.04,0,words('MR. NATHAN','#26323f','#fff',{edge:0,size:.6}));
  at(3.5,0,-4.0,0,()=>{desk(1.6,.75,0x7a4a2c);block(0,0,1.6,.75);bx('gloss',0x2a3a2e,0,.735,.05,.6,.006,.4);papers(-.55,.735,0,6);la('shine',0xc6a55a,.6,.735,-.1,[[0,0],[.07,0],[.07,.012],[.012,.02],[.012,.2],[.08,.22],[.03,.3],[0,.3]],20);at(0,0,-.75,0,()=>swivel(0x3a2a22))});framed(.9,.6,3.5,1.9,-Z+.02,0,scenery(4,1));at(4.6,0,-4.9,0,()=>{plant(1.5,0xe6e2d8);block(0,0,.4,.4)});
  // copier, pantry, plastic plant
  at(1.2,0,3.9,PI,()=>{under(.9,.9);block(0,0,.62,.62);bx('paint',0xe6e6e0,0,.0,0,.6,.72,.6,0,.02);bx('paint',0xd6d6d0,0,.72,0,.62,.16,.62,0,.02);bx('paint',0x3a3f44,0,.88,-.02,.58,.05,.54,0,.015);tilt(.18,.93,.24,-.5,0,0,()=>bx('lamp',[.3,.5,.55],0,0,0,.18,.01,.09));for(let i=0;i<3;i++){bx('paint',0xdadad4,0,.08+i*.2,.302,.54,.17,.014,0,.006);bx('matte',0x5a5e60,0,.18+i*.2,.31,.18,.02,.01)}bx('paint',0xd6d6d0,-.4,.62,0,.22,.02,.36);papers(-.4,.64,0,2)});
  at(-1.7,0,Z-.35,PI,()=>{cabinet(1.3,.85,.5,0xd9cdb4,3);block(0,0,1.3,.5);la('steel',0xc8ccce,-.4,.85,0,[[0,0],[.09,0],[.1,.02],[.1,.26],[.04,.3],[0,.31]],22);for(let i=0;i<3;i++)cup(.05+i*.14,.85,.05);bx('gloss',0xb8382c,.48,.85,0,.2,.14,.14,0,.02)});
  at(4.5,0,Z-.6,0,()=>{plant(1.5);block(0,0,.4,.4)});clock(X,2.35,.6,-PI/2);calendar(X,1.75,1.6,-PI/2);
  tube(-2.4,H-.06,2.6);tube(-1.4,H-.06,-2.8);tube(2.4,H-.06,1);tube(3.4,H-.06,-3.8);
  look(4.1,4.4,1,'Water the plant','It is plastic. The soil is wet. Someone has watered it every Friday for six years.',{fx:{mood:3}})}};

// ---------- the tour desk in Old Town ----------
const tour={id:'wc_tour',n:'Old Town Walks',for:[],kind:'office',
 shell:{W:5.8,D:9,H:3.9,wall:0xdfe4d2,dado:[1.1,0xd9e2cf,0x3b6a58],floor:'fkopi',roof:'plank',lid:0xd9cfb8,frame:0x2f5b48,gi:.9,age:.8,out:'street',
  front:[[0,0,1.5,2.5],[-2,1,1.1,1.4,'louvre'],[2,1,1.1,1.4,'louvre']],door:{c:0x2f5b48,p:0x274d3d,k:'none',two:1},fill:[[-.8,2.8,1.4,8],[.8,2.8,-2.4,8]],top:[0,-.6,18],exit:'Go outside'},
 snd:{room:'room',amb:[['fan',0,0,.6]]},
 build(k){const{at,bx,cy,la,tu,tilt,ball,under,block,look,X,Z,H,counter,papers,plant,shelf,booksRow,sign,words,framed,scenery,fan,clock,bentwood,marbleTable,crate,bottle,cup,hash,plainChair}=k,dark=0x4a2a1c;
  at(-.3,0,-2.5,0,()=>{counter(2.6,{c:0x6b4529,h:.98});papers(-.7,.98,.05,5);at(.2,.98,0,0,()=>{for(let i=0;i<3;i++)bx('matte',[0xb8483a,0x3a6a9a,0xd9a53a][i],i*.16,0,0,.12,.16,.02,0,.003)});cup(-.2,.98,.1);la('shine',0xc6a55a,.95,.98,.05,[[0,0],[.05,0],[.045,.02],[.03,.05],[0,.055]],18)});
  // a drawn map of Old Town, not to scale and proud of it
  sign(2.3,1.45,-.3,2.0,-Z+.02,0,(c,w,h)=>{c.fillStyle='#efe4c6';c.fillRect(0,0,w,h);c.strokeStyle='#7fa9b8';c.lineWidth=h*.06;c.beginPath();c.moveTo(w*.93,0);c.bezierCurveTo(w*.86,h*.4,w*.99,h*.6,w*.9,h);c.stroke();c.strokeStyle='#c9b48a';c.lineWidth=h*.03;for(const x of[.2,.36,.52,.68,.8]){c.beginPath();c.moveTo(w*x,h*.12);c.lineTo(w*(x-.04),h*.92);c.stroke()}for(const y of[.28,.5,.72]){c.beginPath();c.moveTo(w*.06,h*y);c.lineTo(w*.86,h*(y+.04));c.stroke()}c.fillStyle='#5a2a1c';c.font= $t`700 ${h*.09}px Georgia,serif`;c.textAlign='center';c.fillText('IPOH OLD TOWN',w*.45,h*.1);c.font= $t`600 ${h*.045}px Georgia,serif`;for(const[t,x,y]of[['Station',.1,.45],['Town Hall',.2,.34],['Clock tower',.33,.6],['Straits Trading',.45,.44],['Kong Heng',.58,.58],['Concubine Lane',.7,.66],['Han Chin Pet Soo',.8,.4],['Sungai Kinta',.92,.85]]){c.fillStyle='#b8382c';c.beginPath();c.arc(w*x,h*y,h*.014,0,7);c.fill();c.fillStyle='#3a2a20';c.fillText(t,w*x,h*(y+.07))}},0,360);
  for(const s of[-1,1])bx('wood',dark,-.3+s*1.17,1.24,-Z+.03,.06,1.52,.04);for(const y of[1.22,2.72])bx('wood',dark,-.3,y,-Z+.03,2.4,.06,.04);
  // things to take along: umbrellas in a jar, a crate of water, the flag in its holder
  at(-2.45,0,-.6,PI/2,()=>{under(.7,.7);block(0,0,.5,.5);la('gloss',0x3a6a7a,0,0,0,[[0,0],[.17,0],[.2,.1],[.17,.42],[.19,.46],[.175,.46],[.15,.4],[0,.36]],26);for(let i=0;i<6;i++){const a=i*1.05;tilt(Math.cos(a)*.08,.1,Math.sin(a)*.08,Math.sin(a)*.12,0,-Math.cos(a)*.12,()=>{cy('cloth',[0x8a2a2e,0x2f5f6e,0xd9a53a][i%3],0,.05,0,.03,.6,.018,10);cy('steel',0xb8bcbe,0,.65,0,.006,.12,.006,6);tu('wood',0x6a4228,[[0,.76,0],[0,.84,0],[.04,.88,0],[.08,.84,0]],.011,6)})}});sign(.7,.2,-X+.01,1.6,-.6,PI/2,words('PAYUNG','#2f5b48','#f4ecd4',{edge:0,size:.62}));
  at(-2.4,0,.9,PI/2,()=>{under(.8,.7);block(0,0,.6,.5);bx('wood',0x7a5334,0,0,0,.62,.42,.46);at(0,.42,0,0,()=>crate(0x2a6a9a));for(let i=0;i<12;i++)at(-.15+(i%4)*.1,.44,-.09+(i/4|0)*.09,0,()=>{la('glass',0xcfe6ee,0,0,0,[[0,0],[.03,0],[.032,.02],[.032,.15],[.014,.19],[.014,.21],[0,.21]],12);cy('paint',0x2a5a9a,0,.205,0,.016,.02,.016,8)})});sign(.7,.2,-X+.01,1.6,.9,PI/2,words('AIR MINUMAN','#2a5a9a','#f4ecd4',{edge:0,size:.5}));
  at(1.95,0,-1.1,0,()=>{under(.4,.4,1);la('wood',0x5a3524,0,0,0,[[0,0],[.15,0],[.16,.03],[.05,.06],[.04,.3],[0,.3]],20)});
  at(2.5,0,-3.3,-PI/2,()=>shelf(1.5,1.9,5,booksRow,{c:0x6b4529}));framed(.8,.55,X,2.1,.6,-PI/2,scenery(4,1),dark);framed(.5,.66,X,2.1,1.7,-PI/2,scenery(8,1),dark);framed(.7,.5,-X,2.35,2.6,PI/2,scenery(2,1),dark);
  at(1.9,0,1.9,0,()=>{marbleTable(.32);block(0,0,.6,.6);cup(.08,.75,.06);at(0,0,-.62,0,()=>bentwood())});fan(-.2,.6,0x2f5b48);clock(1.4,2.7,-Z,0);at(2.4,0,3.9,0,()=>{plant(1.1,0xa4593a);block(0,0,.4,.4)});
  look(-.3,-1.9,.9,'Look at the drawn map','Kavitha drew it herself. Everything a visitor needs is large. Everything a resident needs is a dot.')}};
export const ROOMS={clinic,school:klass,office,guide:tour};export default[clinic,klass,office,tour];
