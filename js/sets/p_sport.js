// A badminton hall: three courts of green mat, yellow walls, a steel roof, a counter with rackets and cold drinks, benches full of bags.
// The nets, posts and lines are drawn here; the shuttle, the rackets and the players' arms move in js/places/sport.js.
const {sin,cos,PI,abs}=Math;
export const COURTS=[-9.4,0,9.4],CZ=-1.7; // middle of each court
const G=0x2f7a4e,G2=0x2b6e56,LN=0xf2f3ea,Y1=0xe3bb4c,Y2=0xf0ddaa,BL=0x1f3f7a;
const P=(g,e,a,outfit,o={})=>({g,e,a,outfit,...o});
export default [{id:'sport_hall',n:'Badminton hall',for:[],
  shell:{W:31,D:22,H:7.6,wall:Y2,dado:[2.4,Y1,BL],floor:'fvinyl',tint:0x8e979a,roof:'zinc',lid:0x9aa3a6,beam:0x2f5b9a,skirt:0,age:.25,cool:1,front:[[0,0,2.4,2.5],[-9.5,5.1,8,1.3,'bars'],[9.5,5.1,8,1.3,'bars']],back:[[-9.4,5.3,8,1.2,'bars'],[0,5.3,8,1.2,'bars'],[9.4,5.3,8,1.2,'bars']],left:[],right:[],door:{c:0x3c4a54,open:1.35},frame:0x3c4a54,fill:[[-7,6.4,-2,95],[7,6.4,-2,95]],top:[0,-1.7,260,0xf4f8ff,7.3],gi:.8,exit:'Leave the hall',mat:0},
  fit(R){R.scene.traverse(o=>{if(o.isMesh&&/^f[a-z]/.test(o.material?.name||''))o.renderOrder=.5})}, // the floor last: most of it lies under the mats
  build(k){const{T,at,bx,cy,tu,add,panel,tilt,act,sign,words,look,block,who,S,X,Z,W,D,H,own,jobs,put,part,tube,clock,hash}=k;
    // ---- three courts ----
    const flatP=(c,x,z,w,d,y,kd='paint')=>tilt(x,y,z,-PI/2,0,0,()=>add(kd,c,panel(-w/2,-d/2,w/2,d/2)));
    COURTS.forEach((cx,i)=>at(cx,0,CZ,0,()=>{
      for(const s of[-1,1]){flatP(G2,s*3.625,0,1.15,16.2,.009,'matte');flatP(G2,0,s*7.4,6.1,1.4,.009,'matte')}flatP(G,0,0,6.1,13.4,.009,'matte'); // side by side, never one on the other: every point is painted once
      for(let j=1;j<9;j++)flatP(0x245f49,-4.2+j*.933,0,.012,16.2,.0105,'matte');
      const L=(x,z,w,d)=>flatP(LN,x,z,w,d,.012);
      for(const s of[-1,1]){L(s*3.03,0,.04,13.4);L(s*2.57,0,.04,13.4);L(0,s*6.68,6.1,.04);L(0,s*5.92,6.1,.04);L(0,s*1.98,6.1,.04);L(0,s*4.33,.04,4.7)}
      for(const s of[-1,1]){at(s*3.13,0,0,0,()=>{cy('steel',0x3a4f86,0,.1,0,.026,1.47,.022,10);bx('gloss',0x24355f,s*.18,0,0,.62,.13,.34);for(const w of[-.05,.38])cy('matte',0x1a1c20,s*w,.03,.16,.05,.05,.05,8);bx('steel',0xb8bcc0,0,.72,.045,.05,.09,.04)})}
      tu('cloth',0x20262e,[[-3.11,.79,0],[0,.772,0],[3.11,.79,0]],.006,4);
      for(const o of[.012,-.012])add('cloth',0xf4f4ee,panel(-3.11,1.475,3.11,1.55),0,0,o,o<0?PI:0);
      block(0,0,6.6,.3);
    }));
    // the nets: one drawn mesh with holes, soft from far away
    if(typeof document!='undefined'&&T.CanvasTexture){const e=document.createElement('canvas');e.width=e.height=64;const c=e.getContext('2d');c.strokeStyle='#23262b';c.lineWidth=9;c.strokeRect(0,0,64,64);const t=new T.CanvasTexture(e);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(76,9);t.anisotropy=8;const m=new T.MeshStandardMaterial({map:t,transparent:true,side:T.DoubleSide,forceSinglePass:true,roughness:.9,depthWrite:false}),q=[[],[],[],[]];COURTS.forEach((x,i)=>{const g=new T.PlaneGeometry(6.2,.7).translate(x,1.135,CZ);['position','normal','uv'].forEach((n,j)=>q[j].push(...g.attributes[n].array));q[3].push(...[...g.index.array].map(v=>v+i*4))});const b=new T.BufferGeometry();['position','normal','uv'].forEach((n,j)=>b.setAttribute(n,new T.Float32BufferAttribute(q[j],j==2?2:3)));b.setIndex(q[3]);const o=new T.Mesh(b,m);o.userData.room=1;S.add(o)}
    const wire=(x,y,z,h)=>{for(const a of[0,PI/2])for(const b of[0,PI])at(x,y,z,a+b,()=>add('steel',0x8a9094,panel(-.006,0,.006,h)))};
    // lamps in rows between the courts, hung from the roof
    for(const x of[-14.1,-4.7,4.7,14.1])for(let z=-8.6;z<6;z+=2.45){tube(x,5.7,z,PI/2,1.9);for(const s of[-.8,.8])wire(x,5.75,z+s,1.6)}
    // ---- the strip along the front: benches, bags, counter ----
    const bag=(x,y,z,r,c)=>at(x,y,z,r,()=>{bx('cloth',c,0,0,0,.74,.3,.26,0,.1);bx('cloth',0x1c1e22,0,.29,0,.3,.03,.05);tu('cloth',0x1c1e22,[[-.16,.27,.05],[0,.4,.06],[.16,.27,.05]],.011,8);bx('paint',0xf0f0ea,.1,.1,.132,.3,.05,.006)});
    const racket=(x,y,z,r,c,rx=0)=>at(x,y,z,r,()=>tilt(0,0,0,rx,0,0,()=>{cy('cloth',0x22252a,0,0,0,.015,.17,.014,8);cy('steel',c,0,.17,0,.0045,.23,.004,6);const O=[];for(let i=0;i<=20;i++){const a=i/20*2*PI;O.push([sin(a)*.098,.535-cos(a)*.128,0])}tu('steel',c,O,.0055,5,false,20);for(let i=-3;i<4;i++){const h=.12*Math.sqrt(1-(i/4)**2);add('paint',0xe8ead8,panel(i*.025-.0011,.535-h,i*.025+.0011,.535+h));const w=.092*Math.sqrt(1-(i/4)**2);add('paint',0xe8ead8,panel(-w,.534+i*.032,w,.536+i*.032))}}));
    const bench=(x,z,w)=>at(x,0,z,0,()=>{for(let i=0;i<3;i++)bx('gloss',0x2a5fa0,0,.42,-.13+i*.13,w,.035,.115);for(const s of[-1,1]){bx('paint',0x50585e,s*(w/2-.3),0,-.15,.04,.42,.04);bx('paint',0x50585e,s*(w/2-.3),0,.15,.04,.42,.04);bx('paint',0x50585e,s*(w/2-.3),.38,0,.04,.04,.34)}block(0,0,w,.42)});
    bench(-9.4,9.7,3.4);bench(-4.6,9.7,3.4);bench(4.9,9.7,3.4);
    bag(-10.4,0,9.2,.3,0xa8322c);bag(-3.7,.455,9.7,.1,0x24426e);bag(5.9,.455,9.72,-.1,0x2f6b52);bag(4.2,0,9.15,.8,0x33363c);racket(-8.4,.47,9.7,0,0xc23a30,-1.5);racket(4.9,.47,9.65,.5,0x2f6fb0,-1.5);
    for(const[x,z,c]of[[-9.9,9.6,0x4a8fc0],[-5.4,9.65,0xd8d9d0],[5.2,9.8,0xe07a34]])cy('gloss',c,x,.455,z,.034,.2,.03,12);
    for(const[x,z]of[[-8.0,9.15],[3.7,9.3]])at(x,0,z,.4,()=>{for(const s of[-.07,.07]){bx('cloth',0xf0efe8,s,0,0,.095,.06,.28,0,.03);bx('matte',0x7a4a2a,s,0,0,.1,.018,.29)}});
    // counter with rackets behind it, shuttle tubes, a fridge
    at(11.7,0,8.9,0,()=>{bx('gloss',0xf0efe6,0,0,0,4.6,1,.62,0,.02);bx('gloss',BL,0,.98,0,4.8,.05,.74,0,.015);bx('paint',BL,0,.12,-.32,4.6,.14,.01);block(0,0,4.8,.78);
      for(let i=0;i<8;i++)at(-1.9+i*.085,1.03,.12,0,()=>{cy('paint',[0x2e7d4f,0xf1efe4][i%2],0,0,0,.034,.38,.034,12);cy('steel',0xd6b04a,0,.38,0,.035,.012,.035,12)});
      at(1.5,1.03,0,PI,()=>{bx('matte',0x22252a,0,0,0,.34,.22,.05,0,.01);bx('lamp',[.35,.5,.6],0,.02,.026,.3,.17,.004)});bx('paint',0xf7f4ea,.3,1.03,-.05,.22,.012,.3);
      sign(2.4,.62,0,.52,-.322,PI,words(['COURTS BY THE HOUR','GELANGGANG IKUT JAM'],'#1f3f7a','#fff3cf',{size:.66}))});
    at(11.7,0,10.86,PI,()=>{bx('wood',0x9a6d42,0,.9,-.02,4.6,1.5,.04);for(let i=0;i<13;i++)racket(-1.95+i*.33,1.35,.05,0,[0xc23a30,0x2f6fb0,0xe2b23a,0x22252a,0x3b8a5a][i%5]);for(const y of[1.52,1.9])bx('steel',0xb8bcc0,0,y,.03,4.3,.012,.03);sign(1.7,.42,0,2.62,.03,0,words('RACKETS RM3','#f3e2a6','#7a1f1a',{size:.6}))});
    at(15,0,6.9,-PI/2,()=>k.icebox(0xc8382e));
    // a rack of folding chairs, a mop, a fan on the wall
    at(-15.1,0,9.2,PI/2,()=>{for(let i=0;i<6;i++)tilt(-.6+i*.12,0,.1,-.1,.0,0,()=>{bx('gloss',[0x2a5fa0,0xb8322c][i%2],0,.42,0,.04,.42,.42,0,.01);for(const s of[-1,1])tu('steel',0xb9bdc1,[[0,0,s*.19],[0,.95,s*.19]],.011,6)});block(-.3,.15,1,.5)});
    k.low(()=>{for(const z of[-6,2])k.wallFan(-15.36,3.4,z,PI/2),k.wallFan(15.36,3.4,z,-PI/2)},.5);
    // ---- walls ----
    sign(5.2,1.1,0,3.9,-Z+.04,0,words(['DEWAN BADMINTON','羽毛球馆'],'#1f3f7a','#ffe59a',{size:.8,edge:0}),0,150);
    sign(2.1,1.5,-X+.04,2.0,5.2,PI/2,words(['HOUSE RULES','Clean soles only','No durian. Yes, again','Loser fetches the shuttle','Aunties play until nine'],'#fbf7ea','#22304a',{size:.78}),0,240);
    sign(2.4,1.6,X-.04,2.1,-3.2,-PI/2,(c,w,h)=>{c.fillStyle='#f7f1df';c.fillRect(0,0,w,h);c.fillStyle='#1f3f7a';c.fillRect(0,0,w,h*.2);c.fillStyle='#ffe59a';c.textAlign='center';c.textBaseline='middle';c.font= $t`700 ${h*.12}px Arial`;c.fillText('SUNDAY LADDER',w/2,h*.105);c.fillStyle='#22304a';c.textAlign='left';c.font= $t`600 ${h*.082}px Arial`;['1  Cikgu Azlan','2  Swee Lan','3  Dinesh','4  The Tan twins (one place)','5  Uncle Wing, 71','6  your name here'].forEach((t,i)=>c.fillText(t,w*.08,h*(.3+i*.118)))},0,220);
    for(const[x,c1,c2]of[[-9.4,'#b3261e','#ffd98a'],[9.4,'#1f6b4b','#f2f0dc']])sign(3.4,1.5,x,3.7,-Z+.04,0,Object.assign((c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,c1);g.addColorStop(1,'#17213a');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=c2;c.fillStyle=c2;c.lineWidth=h*.03;c.save();c.translate(w*.68,h*.44);c.rotate(.6);c.beginPath();c.ellipse(0,0,h*.2,h*.26,0,0,7);c.stroke();c.lineWidth=h*.008;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*h*.05,-h*.24);c.lineTo(i*h*.05,h*.24);c.moveTo(-h*.19,i*h*.065);c.lineTo(h*.19,i*h*.065);c.stroke()}c.lineWidth=h*.03;c.beginPath();c.moveTo(0,h*.26);c.lineTo(0,h*.62);c.stroke();c.restore();c.save();c.translate(w*.26,h*.42);c.rotate(-.7);c.beginPath();c.moveTo(-h*.17,-h*.22);c.lineTo(h*.17,-h*.22);c.lineTo(h*.06,h*.12);c.lineTo(-h*.06,h*.12);c.closePath();c.stroke();c.beginPath();c.arc(0,h*.15,h*.07,0,7);c.fill();c.restore();c.font= $t`800 ${h*.13}px Arial`;c.textAlign='center';c.fillText(c1=='#b3261e'?'SMASH NOW, MAKAN LATER':'KELUARGA MAIN BERSAMA',w/2,h*.88)},{art:{k:'smash',bg:c1,fg:c2,t:c1=='#b3261e'?'SMASH NOW, MAKAN LATER':'KELUARGA MAIN BERSAMA'}}),0,150);
    clock(0,3.1,Z-.03,PI,.26);
    // ---- people: court = the place on the courts, js/places/sport.js plays them ----
    const pl=(l,x,z,r)=>jobs.push(put(l,x,z,r,'idle'));
    pl(P('m','i','y','tee',{court:0,side:1,role:'player'}),-9.4,CZ+4,PI);pl(P('m','c','m','tee',{court:0,side:-1,role:'player'}),-9.4,CZ-4,0);
    pl(P('f','c','y','tee',{court:2,side:1,role:'player'}),9.4,CZ+4,PI);pl(P('f','m','y','tee',{court:2,side:-1,role:'player',tud:0x3b5a7a}),9.4,CZ-4,0);
    who(P('m','c','o','shirt',{role:'keeper'}),11.9,9.85,PI,'idle',{t:'court',label:'Ask for a court'});
    who(P('f','i','m','tee'),-5.2,9.62,PI,'sit',{t:'chat',label:'Talk to the woman on the bench'});who(P('m','m','y','jacket'),5.6,9.62,PI,'sit',{t:'chat',label:'Talk to the man on the bench'});
    act(0,CZ+5.6,2.2,'court','Play badminton');
    look(-13.6,5.2,1.6,'Read the house rules',['HOUSE RULES. Clean soles only. No durian. Yes, again. Loser fetches the shuttle. Aunties play until nine.','Someone has underlined "aunties" twice.'],{fx:{mood:1},min:1});
    look(13.6,-3.2,1.7,'Read the ladder',['The Sunday ladder. Uncle Wing, seventy-one, is fifth. Last month he was seventh.','The last line says "your name here".'],{fx:{mood:1},min:1});
    look(11.4,8.0,1.0,'Look at the shuttles',['A real shuttle has sixteen feathers and weighs about five grams.','It leaves a hard smash faster than a train and lands like a leaf. That is the whole game.'],{fx:{mood:1},min:1})}
}];
