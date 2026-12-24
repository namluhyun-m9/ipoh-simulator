// Masjid Panglima Kinta: white hall with lobed arcades, two six-tier octagonal minarets, golden dome on a pyramid roof; old madrasah beside it.
import {Kit,mat,T,night} from './kit.js';import {positionLocal,color,vec3,mx_fractal_noise_float,mx_noise_float,smoothstep,abs,exp,max,normalLocal} from 'three/tsl';
export const info={id:'panglima',name:'Masjid Panglima Kinta',cat:'mosque',x:840,z:438,ry:1.1746,hide:16.5,clear:27,label:21,
  solid:[[3.7,-17.35,25.8,19.7],[3.7,-5.2,6.4,4.8],[-12.6,3.6,10.8,11.2,.077],[-2.95,8.8,7.1,.5],[9.85,8.8,5.9,.5],[12.7,3.6,.5,10.4]],enter:[3.7,0]};
// well-kept limewash: faint cloudiness, thin rain streaks under ledges, damp foot; warm wash at night from the arcade lamps and minaret floodlights
const paint=(hex,dirt)=>{const m=new T.MeshStandardNodeMaterial(),b=mat.plaster(0xf6f5f0,.1),p=positionLocal,s=smoothstep(.52,.95,mx_fractal_noise_float(vec3(p.x.mul(5),p.y.mul(.3),p.z.mul(5)),3).mul(.5).add(.5)),c=mx_fractal_noise_float(p.mul(.7),3).mul(.035).add(.965),up=smoothstep(.5,.9,normalLocal.y).mul(smoothstep(4,5,p.y)),foot=smoothstep(1.5,.2,p.y.add(mx_noise_float(p.mul(2)).mul(.35)));
  const k=color(hex).mul(c).mul(vec3(.55,.55,.5).mul(s.mul(dirt).add(up.mul(.35)).add(foot.mul(.28))).oneMinus().add(.02).clamp(0,1));m.colorNode=k;m.roughnessNode=b.roughnessNode;m.normalNode=b.normalNode;
  const x=p.x.sub(3.7),z=p.z.add(17.35),ax=abs(x),r=vec3(ax.sub(11.55),0,z.sub(8.6)).length(),mina=smoothstep(2.6,2.1,r).mul(exp(max(p.y.sub(1.5),0).mul(-.13))).mul(.3),low=smoothstep(5.6,4.2,p.y),hall=smoothstep(9.75,9.7,ax).mul(smoothstep(6.6,6.5,z)).mul(smoothstep(-9.7,-9.6,z)).mul(.3),ver=max(smoothstep(6.6,6.7,z).mul(smoothstep(9.6,9.2,z)).mul(smoothstep(12.4,12,ax)),smoothstep(9.6,9.65,ax).mul(smoothstep(12.7,12.4,ax)).mul(smoothstep(-9.6,-9.5,z)).mul(smoothstep(9.6,9.2,z))).mul(low).mul(p.y.mul(.045).add(.07)),porch=smoothstep(2.8,2.5,ax).mul(smoothstep(9.6,9.8,z)).mul(smoothstep(14.4,14,z)).mul(smoothstep(6.2,5.8,p.y)).mul(.25);
  m.emissiveNode=k.mul(color(0xffc078)).mul(max(max(mina,hall),max(ver,porch))).mul(night);return m};
const white=paint(0xf7f6f1,.3),blue=paint(0x94c4e0,.35),dark=mat.glass(0x1b2324,0),deep=mat.flat(0x3b78a8,.6),stone=mat.stone(0xb4aea2),tiles=mat.floorTile(0xe2ded0,0x6f9fba,0x2c4c66),iron=mat.flat(0x2a2c2c,.8),pipe=mat.flat(0xd8d6cc,.6),door=mat.wood(0x4a3424),roof=mat.tile(0x7a4a38),cream=mat.plaster(0xd9cfb2,.85),shut=mat.wood(0x5d7466);
const MX=3.7,MZ=-17.35,PL=.7;
// lobed opening: w wide, h high from sill y
function lobed(p,x,y,w,h,n=7){const r=w/2,rise=r*1.08,sy=y+h-rise,q=[[x-r,y],[x-r,sy]];for(let i=0;i<=n*4;i++){const a=Math.PI*(1-i/(n*4)),f=.9+.1*Math.sqrt(Math.abs(Math.sin(n*a)));q.push([x+Math.cos(a)*r*f,sy+Math.sin(a)*rise*f])}q.push([x+r,sy],[x+r,y]);q.forEach((e,i)=>i?p.lineTo(...e):p.moveTo(...e));p.closePath();return p}
const ext=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}).translate(0,0,-d);
// run of lobed arches facing +z, centred on x, standing on y; blue hood band and thin columns on the piers
function arcade(k,x,y,z,n,bay,h,ah,ry=0,ends=0,low=0){k.at(x,y,z,ry,k=>{const L=n*bay+ends*2,s=new T.Shape([[-L/2,0],[L/2,0],[L/2,h],[-L/2,h]].map(p=>new T.Vector2(...p))),w=bay-.62;
  for(let i=0;i<n;i++){const c=(i-(n-1)/2)*bay;s.holes.push(lobed(new T.Path(),c,.001,w,ah));
    const o=new T.Shape(),R=w/2+.2,sy=ah-w/2*1.08;o.moveTo(c+R,sy);for(let j=1;j<=16;j++){const a=j/16*Math.PI;o.lineTo(c+Math.cos(a)*R,sy+Math.sin(a)*(R+.06))}o.lineTo(c-w/2*.9,sy);for(let j=1;j<=28;j++){const a=Math.PI*(1-j/28),f=.9+.1*Math.sqrt(Math.abs(Math.sin(7*a)));o.lineTo(c+Math.cos(a)*w/2*f,sy+Math.sin(a)*w/2*1.08*f)}
    k.add(blue,ext(o,.08),0,0,.07);k.box(white,c,ah+.02,.05,.24,.34,.16);if(low)k.balustrade(white,c,0,-.2,w-.04,.85)}
  k.add(white,ext(s,.42));
  for(let i=0;i<=n;i++){const c=(i-n/2)*bay,sy=ah-w/2*1.08;k.box(white,c,0,.1,.5,.4,.3);k.cyl(white,c,.4,.12,.15,sy-.7,.13,10);k.box(blue,c,sy-.3,.1,.44,.14,.32);k.box(white,c,sy-.16,.1,.54,.16,.36);k.box(white,c,sy,.03,.22,h-sy,.1)}
  k.mould(white,0,h-.42,0,L,[[.04,0],[.1,.1],[.1,.18],[.3,.34],[.34,.42]]);k.box(blue,0,h-.62,.02,L,.14,.06).dentils(white,0,h-.3,.06,L,0,.1);for(let i=0;i<=n;i++)k.add(blue,new T.TorusGeometry(.13,.03,6,14),(i-n/2)*bay+(i?i<n?0:-.16:.16),h-.95,.1)})}
const flat=g=>{g=g.toNonIndexed();g.deleteAttribute('normal');g.computeVertexNormals();return g};
const oct=(k,m,x,y,z,r,h,r2=r)=>k.add(m,flat(new T.CylinderGeometry(r2,r,h,8,1).rotateY(Math.PI/8)),x,y+h/2,z);
// crescent on a stem, facing +z
function finial(k,x,y,z,s){const g=mat.gold();k.cyl(g,x,y,z,.05*s,1.1*s,.03*s,8).add(g,new T.SphereGeometry(.14*s,10,8),x,y+.25*s,z).add(g,new T.SphereGeometry(.09*s,8,6),x,y+.55*s,z);
  const c=new T.Shape();c.absarc(0,0,.3*s,Math.PI*.5+.55,Math.PI*2.5-.55,false);c.absarc(0,.1*s,.235*s,Math.PI*2.5-.62,Math.PI*.5+.62,true);k.add(g,new T.ExtrudeGeometry(c,{depth:.05*s,bevelEnabled:false,curveSegments:14}),x,y+1.38*s,z-.025*s)}
function pin(k,x,y,z,s=1){k.box(white,x,y,z,.42*s,.12*s,.42*s).lathe(white,x,y+.12*s,z,[[.17,0],[.185,.1],[.14,.22],[.06,.32],[.012,.42]].map(e=>[e[0]*s,e[1]*s]),9).cyl(mat.gold(),x,y+.5*s,z,.02*s,.26*s,.006,6)}
// parapet facing +z with sunk blue panels and small pinnacles
function parapet(k,x,y,z,n,bay,ry){k.at(x,y,z,ry,k=>{const L=n*bay;k.box(white,0,0,-.18,L,.72,.16).box(white,0,0,-.13,L,.14,.3).box(white,0,.66,-.14,L,.12,.34);
  for(let i=0;i<=n;i++){const c=(i-n/2)*bay;k.box(white,c,0,-.13,.36,.86,.36);pin(k,c,.86,-.13,.95)}
  for(let i=0;i<n;i++){const c=(i-(n-1)/2)*bay;for(let j=-1;j<=1;j++)k.box(blue,c+j*bay*.27,.22,-.1,bay*.2,.36,.04)}})}
function minaret(k,x,z){k.at(x,0,z,0,k=>{oct(k,stone,0,0,0,2.14,PL+.02);oct(k,white,0,PL,0,1.8,.35,1.7);
  let y=1.05,T6=[[1.5,3.1],[1.36,2.75],[1.22,2.45],[1.08,2.2],[.95,1.95]];
  k.at(0,0,1.4,0,q=>{q.box(white,0,1.02,-.02,1.02,2.2,.12);leaf(q,0,1.08,.8,2.02,0);q.at(0,0,.4,0,f=>leaf(f,0,1.08,.8,2.02,0));for(let i=0;i<4;i++)q.box(stone,0,0,.3+i*.28,1.2,1.02-i*.25,.3)});for(let i=0;i<8;i++){const g=i*Math.PI/4;k.at(Math.sin(g)*1.6,PL,Math.cos(g)*1.6,g,q=>q.box(blue,0,.1,.06,.9,.14,.05))}
  T6.forEach(([r,h],t)=>{const a=r*Math.cos(Math.PI/8),f=2*r*Math.sin(Math.PI/8);oct(k,blue,0,y,0,r-.1,h);
    for(let i=0;i<8;i++){const g=i*Math.PI/4;k.at(Math.sin(g)*a,y,Math.cos(g)*a,g,k=>{k.wall(white,0,0,0,f,h,[{x:0,y:h*.17,w:f*.56,h:h*.62,arch:'point'}],.12);if(i%2==0&&t>0)k.box(deep,0,h*.17,-.09,f*.3,h*.42,.05);k.box(white,-f/2,0,-.03,.14,h,.12)})}
    y+=h;oct(k,white,0,y,0,r+.02,.16,r+.2);oct(k,blue,0,y+.16,0,r+.22,.08);oct(k,white,0,y+.24,0,r+.36,.1);oct(k,white,0,y+.34,0,r+.32,.2,r-.1); // small flared eave of each tier
    if(t==3){for(let i=0;i<8;i++){const g=i*Math.PI/4+Math.PI/8;k.box(white,Math.sin(g)*(r+.22),y+.34,Math.cos(g)*(r+.22),.1,.62,.1);k.at(Math.sin(g+Math.PI/8)*(r+.22)*.924,y+.34,Math.cos(g+Math.PI/8)*(r+.22)*.924,g+Math.PI/8,q=>{q.box(white,0,.5,0,(r+.22)*.765,.08,.09);for(let j=-2;j<=2;j++)q.box(white,j*.17,0,0,.05,.52,.05)})}}
    y+=.5});
  for(const g of[.8,2.4,-.8,-2.4])k.at(Math.sin(g)*1.02,y+.12,Math.cos(g)*1.02,g,q=>q.add(pipe,new T.CylinderGeometry(.24,.05,.42,14,1,true).rotateX(Math.PI/2),0,0,.12).add(iron,new T.CircleGeometry(.2,14),0,0,.24).add(iron,new T.CylinderGeometry(.24,.05,.42,14,1,true).scale(-1,1,1).rotateX(Math.PI/2),0,0,.118).box(pipe,0,-.06,-.16,.16,.14,.2));
  // sixth tier: open lantern under the cupola
  oct(k,white,0,y,0,.85,.3);for(let i=0;i<8;i++){const g=i*Math.PI/4+Math.PI/8;k.cyl(white,Math.sin(g)*.7,y+.3,Math.cos(g)*.7,.08,1.45,.07,8)}
  k.cyl(mat.lamp(),0,y+.3,0,.16,.35,.12,8);
  for(let i=0;i<8;i++){const g=i*Math.PI/4;k.at(Math.sin(g)*.7*.93,y+1.25,Math.cos(g)*.7*.93,g,k=>k.wall(white,0,0,0,.6,.62,[{x:0,y:-.2,w:.4,h:.62,arch:1}].map(o=>({...o,y:0,h:.42})),.1))}
  y+=1.75;oct(k,white,0,y,0,.8,.14,1.02);oct(k,blue,0,y+.14,0,1.04,.08);oct(k,white,0,y+.22,0,.98,.12,.8);k.dome(white,0,y+.34,0,.78,1.15,1,20);
  finial(k,0,y+1.5,0,.75)})}
function mosque(k){const F=9.85,S=12.9,H=5.3,bay=2.72,hall=9.7,hf=6.75;
  k.box(stone,0,0,0,25.8,PL-.12,19.7).box(white,0,PL-.12,0,26,.12,19.9).box(tiles,0,PL,F-1.55,25,.012,3).box(tiles,-11.2,PL,-1.5,3,.011,16).box(tiles,11.2,PL,-1.5,3,.011,16);
  k.box(blue,0,.36,0,25.86,.08,19.76);inside(k);
  // arcades: front each side of the porch, then the two flanks
  for(const s of[-1,1]){arcade(k,s*6.95,PL,F-.15,3,bay,H-PL,3.7,0,.05);arcade(k,s*(S-.15),PL,-.75,6,2.8,H-PL,3.7,s*Math.PI/2,.1,1);
    parapet(k,s*6.95,H,F,3,bay,0);parapet(k,s*S,H,-.75,6,2.8,s*Math.PI/2);minaret(k,s*(S-1.35),F-1.25);
    k.box(white,s*11.3,PL,-9.7,3.2,H-PL,.35);k.box(white,s*11.3,H,-9.7,3.2,.75,.3);k.box(white,s*(S-.35),PL,-9.45,.7,H+.2,.8);pin(k,s*(S-.35),H+PL+.2,-9.45,1.5)}
  k.box(white,0,H-.3,8.2,25.4,.3,2.95);for(const s of[-1,1])k.box(white,s*11.2,H-.3,-1.4,3,.3,16.4);
  // prayer hall
  const front=[-7.6,-5.05,-2.7,0,2.7,5.05,7.6];
  k.at(0,0,hf,0,k=>{k.wall(white,0,PL,0,19.4,8.6,[...front.map((x,i)=>({x,y:i%2?0:.9,w:i==3?1.9:1.35,h:i%2?3.4:2.5,arch:1})),...[-7.6,-4.55,-1.52,1.52,4.55,7.6].map(x=>({x,y:6,w:1.3,h:1.65,arch:1}))],.4);
    front.forEach((x,i)=>{const w=i==3?1.9:1.35,y=PL+(i%2?0:.9),h=i%2?3.4:2.5;if(i%2)leaf(k,x,y,w,h,i==3||i==1||i==5);else glaz(k,x,y,w,h)})});
  const cl=(k,L,n)=>{const p=L/n;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*p;k.box(mat.glass(),x,6.7,-.3,1.3,1.65,.05);k.box(white,x,6.7,-.24,.06,1.65,.06).box(white,x,7.62,-.24,1.3,.06,.06);k.box(blue,x,6.56,.03,1.6,.12,.14);
      const o=new T.Shape();o.absarc(0,0,.85,0,Math.PI,false);o.absarc(0,0,.66,Math.PI,0,true);k.add(blue,ext(o,.07),x,7.7,.06)}
    for(let i=0;i<=n;i++)k.box(white,(i-n/2)*p*.995,6,.03,.34,2.9,.14)};
  k.at(0,0,hf,0,k=>cl(k,18.24,6));
  for(const s of[-1,1])k.at(s*hall,0,-1.45,s*Math.PI/2,k=>{const X=[-6.2,-3.1,0,3.1,6.2];k.wall(white,0,PL,0,16.6,8.6,[...X.map((x,i)=>({x,y:i%2?0:.9,w:1.35,h:i%2?3.4:2.5,arch:1})),...X.map(x=>({x,y:6,w:1.3,h:1.65,arch:1}))],.4);X.forEach((x,i)=>i%2?leaf(k,x,PL,1.35,3.4,i==1):glaz(k,x,PL+.9,1.35,2.5));cl(k,15.5,5)});
  k.wall(white,0,PL,-9.85,19.4,8.6,[-7.6,-4.56,-1.52,1.52,4.56,7.6].map(x=>({x,y:6,w:1.3,h:1.65,arch:1})),.4,Math.PI);k.at(0,0,-9.85,Math.PI,k=>{cl(k,18.24,6);});
  for(const[x,z,L,r]of[[0,hf,19.4,0],[0,-9.85,19.4,Math.PI],[hall,-1.5,16.6,Math.PI/2],[-hall,-1.5,16.6,-Math.PI/2]])k.mould(white,x,8.8,z,L+.5,[[.04,0],[.1,.12],[.12,.2],[.34,.36],[.38,.5]],r).dentils(white,x,8.72,z,L,r,.13);
  k.hip(roof,0,9.28,-1.5,19.4,16.6,3.9,.75);k.box(white,0,9.16,-1.5,20.8,.13,18);for(const[x,z,L,r]of[[0,7.6,21,0],[0,-10.6,21,Math.PI],[10.5,-1.5,18.2,Math.PI/2],[-10.5,-1.5,18.2,-Math.PI/2]])k.mould(pipe,x,9.2,z,L,[[0,0],[.12,0],[.15,.13],[.12,.13],[.1,.03]],r);for(const s of[-1,1]){k.cyl(pipe,s*9.95,H,7,.05,3.9,.05,8).cyl(pipe,s*9.9,PL,-10.02,.05,8.5,.05,8).cyl(pipe,s*3.4,PL,-10.02,.05,8.5,.05,8);for(const y of[2,4,6,8])k.box(pipe,s*9.9,y,-10,.18,.05,.12).box(pipe,s*3.4,y,-10,.18,.05,.12)}
  back(k);
  for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const a=new T.Vector3(sx*10.4,9.36,-1.5+sz*9),b=new T.Vector3(sx*1.5,13.2,-1.5),d=b.clone().sub(a),g=new T.CylinderGeometry(.12,.12,d.length(),6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));k.add(white,g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}
  // drum and golden dome
  k.at(0,11.7,-1.5,0,k=>{oct(k,white,0,0,0,2.75,.5);oct(k,blue,0,.5,0,2.3,1.6);for(let i=0;i<8;i++){const g=i*Math.PI/4,a=2.45*.924;k.at(Math.sin(g)*a,.5,Math.cos(g)*a,g,k=>{k.wall(white,0,0,0,1.876,1.6,[{x:0,y:.3,w:.9,h:1.05,arch:1}],.16);k.box(mat.glass(),0,.3,-.13,.9,1,.04)})}
    oct(k,white,0,2.1,0,2.5,.16,2.8);oct(k,blue,0,2.26,0,2.8,.09);oct(k,white,0,2.35,0,2.72,.2,2.3);k.dome(mat.gold(),0,2.5,0,2.15,2.75,1,36);k.cyl(mat.gold(),0,5.3,0,.3,.14,.2,14);finial(k,0,5.35,0,1.25)});
  // entrance porch
  k.at(0,0,F,0,k=>{k.box(stone,0,0,2.3,5.6,PL-.12,4.9).box(white,0,PL-.12,2.35,5.8,.12,5).box(tiles,0,PL,2.1,4.6,.012,4.2);const ph=5.2;
    k.at(0,PL,4.6,0,k=>{const s=new T.Shape([[-2.75,0],[2.75,0],[2.75,ph],[-2.75,ph]].map(p=>new T.Vector2(...p)));s.holes.push(lobed(new T.Path(),0,.001,3.2,4.1,7));k.add(white,ext(s,.45));
      const o=new T.Shape();o.absarc(0,0,1.86,0,Math.PI,false);o.absarc(0,0,1.62,Math.PI,0,true);k.add(blue,ext(o,.1),0,2.42,.08);k.box(white,0,4.12,.05,.34,.5,.2);
      for(const e of[-1,1]){for(const q of[1.95,2.5]){k.box(white,e*q,0,.18,.44,.5,.44);k.cyl(white,e*q,.5,.18,.17,3.4,.14,12);k.box(blue,e*q,3.9,.18,.38,.12,.38);k.box(white,e*q,4.02,.18,.48,.18,.48)}k.box(white,e*2.22,4.2,.14,1.1,.24,.36);const r=new T.RingGeometry(.2,.28,20);k.add(blue,r,e*2.05,4.72,.02)}
      k.mould(white,0,ph-.45,0,5.9,[[.05,0],[.12,.12],[.14,.2],[.4,.36],[.44,.48]]);
      // stepped, curved gable
      const g=new T.Shape();g.moveTo(-2.75,0);g.lineTo(2.75,0);g.lineTo(2.75,.55);g.lineTo(2.1,.55);g.quadraticCurveTo(1.75,.6,1.6,1.05);g.quadraticCurveTo(1.05,1.15,0,2.15);g.quadraticCurveTo(-1.05,1.15,-1.6,1.05);g.quadraticCurveTo(-1.75,.6,-2.1,.55);g.lineTo(-2.75,.55);g.closePath();k.add(white,ext(g,.34),0,ph,.12);
      const g2=new T.Shape();g2.moveTo(-1.5,.3);g2.lineTo(1.5,.3);g2.lineTo(1.4,.86);g2.quadraticCurveTo(.95,1,0,1.82);g2.quadraticCurveTo(-.95,1,-1.4,.86);g2.closePath();k.add(blue,ext(g2,.06),0,ph,.16);k.add(white,new T.CylinderGeometry(.42,.42,.08,24).rotateX(Math.PI/2),0,ph+.85,.18);
      const c=new T.Shape();c.absarc(0,0,.27,.75,Math.PI*2-.75,false);c.absarc(.09,0,.2,Math.PI*2-.95,.95,true);k.add(deep,ext(c,.04),-.03,ph+.85,.26);
      finial(k,0,ph+2.05,-.05,.55);for(const e of[-1,1])pin(k,e*2.5,ph+.55,-.05,1.5)});
    for(const s of[-1,1]){k.at(s*2.75,PL,2.2,s*Math.PI/2,k=>{const e=new T.Shape([[-2.2,0],[2.2,0],[2.2,ph],[-2.2,ph]].map(p=>new T.Vector2(...p)));e.holes.push(lobed(new T.Path(),0,.001,2.8,3.9));k.add(white,ext(e,.42));k.mould(white,0,ph-.45,0,4.6,[[.05,0],[.12,.12],[.14,.2],[.4,.36],[.44,.48]]);k.box(white,0,ph,-.12,4.4,.5,.24)})}
    k.box(white,0,PL+ph-.3,2.2,5.2,.3,4.4);k.cyl(iron,0,4.7,2.3,.02,1,.02,6).add(mat.lamp(),new T.SphereGeometry(.24,14,10),0,4.55,2.3);
    for(let i=0;i<4;i++)k.box(stone,0,0,4.95+i*.34,5.2-i*.0,PL-.12-i*.15,.36);
    for(const s of[-1,1])k.box(white,s*2.75,0,5.5,.4,.75,1.5).box(white,s*2.75,.75,5.5,.52,.1,1.6)});
  for(const s of[-1,1])for(const x of[4.2,6.95,9.7])k.cyl(iron,s*x,4.5,8.2,.015,.6,.015,5).add(mat.lamp(),new T.SphereGeometry(.15,10,8),s*x,4.42,8.2)}
const sign=(key,t,bg,fg)=>mat.picture(key,1024,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.fillStyle=fg;c.font='700 74px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+5,w-70)});
// 1950s two-storey school, closed and weathered
function madrasah(k){const W=10.4,D=11,F=D/2,X=[-3.35,0,3.35];k.box(stone,0,0,0,W+.2,.3,D+.2);
  k.wall(cream,0,.3,F,W,3.5,X.map(x=>({x,y:0,w:2.7,h:2.9})),.32);k.wall(cream,0,3.8,F,W,3.5,X.map(x=>({x,y:.95,w:2.3,h:1.6})),.32);
  k.wall(cream,0,.3,F-2.2,W-.4,3.4,X.map((x,i)=>({x,y:i==1?0:.9,w:i==1?1.7:2,h:i==1?2.5:1.5})),.2);
  for(const x of X)if(x)k.window(x,1.2,F-2.2,2,1.5,{frame:cream,glass:shut,bars:4});k.box(shut,0,.3,F-2.36,1.7,2.5,.08).box(cream,0,.3,F-2.3,.06,2.5,.06);
  for(const x of X){k.window(x,4.75,F,2.3,1.6,{frame:cream,glass:x>0?shut:dark,shutter:x?shut:null,bars:4});k.box(cream,x,6.45,F+.3,2.8,.1,.7)}
  for(const s of[-1,1]){k.wall(cream,s*W/2,.3,0,D-.02,7,[-3.4,0,3.4].flatMap(x=>[{x,y:1,w:1.7,h:1.5},{x,y:4.45,w:1.7,h:1.6}]),.32,s*Math.PI/2);k.at(s*W/2,0,0,s*Math.PI/2,k=>{for(const x of[-3.4,0,3.4])k.window(x,1.3,0,1.7,1.5,{frame:cream,glass:shut,bars:4}).window(x,4.75,0,1.7,1.6,{frame:cream,glass:x?dark:shut,shutter:x?shut:null,bars:3}).box(cream,x,6.45,.25,2.1,.09,.6)})}
  k.box(cream,0,.3,-F+.16,W-.1,7,.3).box(cream,0,3.55,0,W-.4,.25,D-.4);
  for(const x of[-5,-1.675,1.675,5])k.box(cream,x,.3,F+.08,.34,7.3,.22);
  k.mould(cream,0,3.55,F,W+.3,[[.05,0],[.3,.06],[.3,.2],[.05,.28]]);k.box(cream,0,7.2,0,W+1,.16,D+1);k.hip(roof,0,7.36,0,W,D,2.5,.55);
  k.box(tiles,0,.3,F-1.1,W-.6,.012,2);for(const[x,y]of[[-5.05,7.2],[5.05,7.2]])k.downpipe(x,.3,F+.26,y-.3,0x5d7466);k.box(iron,0,.02,F+.75,W,.03,.4);for(let i=0;i<26;i++)k.box(stone,-5+i*.4,.03,F+.75,.3,.04,.4);
  for(const x of X){k.box(stone,x,0,F+.3,2.3,.16,.5);for(let r=0;r<2;r++)for(let i=0;i<7;i++)k.box(iron,x-.75+i*.25,3.34-r*.2-.02,F-2.19,.15,.12,.03);k.rail(shut,x,.95+3.8,F-.06,2.3,.55,0,.16)}
  k.box(pipe,-1.1,1.5,F-2.12,.34,.5,.14).box(iron,-1.1,2,F-2.12,.03,1.6,.03).cyl(iron,1.675,3.3,F-.9,.015,.25,.015,5).box(pipe,1.675,3.24,F-.9,.9,.05,.08);
  for(const[x,z,h]of[[-5.1,F+.45,1.0],[4.7,F+.5,.7],[0.6,F+.5,.45]])for(let i=0;i<9;i++)k.add(mat.flat(0x35602c,.7),new T.ConeGeometry(.025,h*(.5+(i%4)*.17),3),x+(i%3)*.09,h*.3,z+(i%4)*.05,i,.35*Math.sin(i),.3*Math.cos(i*2));
  k.mould(pipe,0,7.22,F+.5,W+1,[[0,0],[.12,0],[.14,.12],[.11,.12],[.09,.03]]);for(const s of[-1,1])k.at(s*W/2,0,0,s*Math.PI/2,q=>{q.box(cream,0,3.6,.03,D,.18,.12).downpipe(1.7,.3,.08,6.8,0x5d7466)});
  k.at(0,0,-F,Math.PI,q=>{for(const x of[-3.4,0,3.4])q.window(x,1.3,.2,1.7,1.5,{frame:cream,glass:shut,bars:4}).window(x,4.75,.2,1.7,1.6,{frame:cream,glass:dark,shutter:shut,bars:3}).box(cream,x,6.45,.25,2.1,.09,.6);q.box(cream,0,3.6,.05,W,.18,.14).downpipe(1.7,.3,.08,6.8,0x5d7466)});
  k.add(sign('panglima_mad','MADRASAH KAMALIAH','#cfc7ad','#4b5a50'),new T.PlaneGeometry(2.95,.44),0,3.35,F+.035)}
// arched door: two panelled leaves, open or shut, under a fan light
function leaf(k,x,y,w,h,open){const sp=h-w/2;k.box(white,x,y+sp-.04,-.3,w,.08,.12);k.add(mat.glass(),new T.CircleGeometry(w/2,16,0,Math.PI),x,y+sp,-.33);for(let i=1;i<5;i++){const a=i*Math.PI/5;k.add(white,new T.BoxGeometry(w/2,.04,.04),x+Math.cos(a)*w/4,y+sp+Math.sin(a)*w/4,-.3,0,0,a)}
  for(const s of[-1,1])k.at(x+s*w/2,y,-.32,open?s*1.35:0,q=>{const c=-s*w/4,l=w/2-.03;q.box(door,c,.02,0,l,sp-.06,.05);for(const[a,b]of[[.15,.75],[1.05,sp-1.3]])for(const z of[-1,1])q.box(door,c,a,z*.028,l-.18,b,.02).box(door,c,a+.08,z*.036,l-.34,b-.16,.02);q.add(mat.gold(),new T.SphereGeometry(.035,8,6),-s*(w/2-.1),1,.06).box(mat.gold(),-s*(w/2-.1),.86,.03,.05,.3,.012)})}
// arched window with bars and a fan light
function glaz(k,x,y,w,h){const sp=h-w/2;k.box(mat.glass(),x,y,-.36,w,h,.05);k.box(white,x,y,-.3,.06,h,.07).box(white,x,y+sp,-.3,w,.07,.07).box(white,x-w/2+.04,y,-.3,.08,sp,.07).box(white,x+w/2-.04,y,-.3,.08,sp,.07).box(white,x,y,-.3,w,.08,.07);for(const a of[.7,2.44])k.add(white,new T.BoxGeometry(w/2,.04,.05),x+Math.cos(a)*w/4,y+sp+Math.sin(a)*w/4,-.3,0,0,a);for(const t of[.33,.67])k.box(white,x,y+sp*t,-.3,w,.04,.05);k.box(white,x,y-.1,.06,w+.3,.1,.26).box(blue,x,y-.2,.02,w+.1,.1,.12)}
// prayer hall seen through the open doors
function inside(k){const rug=mat.flat(0x7c2b2a,.95),rug2=mat.gold();k.box(rug,0,PL,-1.6,18.9,.02,15.6);for(let i=0;i<12;i++)k.box(rug2,0,PL,-8.6+i*1.24,18.6,.028,.07);
  k.box(white,0,8.4,-1.5,19,.1,16.2);for(const x of[-4.6,4.6])for(const z of[-6,-1.5,3]){k.column(white,x,PL,z,7.6,.27);k.box(blue,x,2.2,z,.62,.1,.62).box(white,x,PL,z,.8,.5,.8)}for(const z of[-6,-1.5,3])k.box(white,0,7.9,z,19,.5,.35);for(const x of[-4.6,4.6])k.box(white,x,7.9,-1.5,.35,.5,16);
  k.at(0,PL,-9.42,0,q=>{q.wall(white,0,0,.35,3.6,5,[{x:0,y:0,w:1.8,h:3.6,arch:1}],.3).box(deep,0,0,.02,1.9,3.7,.04).box(blue,0,.02,.05,1.8,1.1,.04).box(mat.gold(),0,1.12,.06,1.8,.07,.05).cyl(mat.gold(),0,2.5,.2,.012,1.1,.012,5).lathe(mat.lamp(),0,2.2,.2,[[.03,0],[.13,.12],[.08,.26],[.12,.34]],10).mould(mat.gold(),0,4.7,.36,3.7,[[.04,0],[.16,.12],[.18,.2]]);const o=new T.Shape();o.absarc(0,0,1.14,0,Math.PI,false);o.absarc(0,0,.95,Math.PI,0,true);q.add(mat.gold(),ext(o,.05),0,2.7,.4);
    q.at(2.9,0,.9,0,m=>{for(let i=0;i<5;i++)m.box(door,0,0,1.5-i*.3,1,.25*(i+1),.3);m.box(door,0,0,-.1,1,1.25,.7);for(const s of[-1,1])m.box(door,s*.5,1.25,-.1,.07,1.6,.07).box(door,s*.5,1.25,-.45,.07,1.6,.07);m.box(door,0,2.85,-.27,1.2,.12,.6).dome(mat.gold(),0,2.97,-.27,.32,.42,1,14)})});
  for(const x of[-7,0,7])for(const z of[-4,1.5]){k.cyl(iron,x,5.4,z,.015,3,.015,5).add(mat.gold(),new T.TorusGeometry(.5,.025,6,20).rotateX(Math.PI/2),x,5.4,z);for(let i=0;i<6;i++){const a=i*Math.PI/3;k.add(mat.lamp(),new T.SphereGeometry(.09,8,6),x+Math.cos(a)*.5,5.5,z+Math.sin(a)*.5)}}
  for(const x of[-4.6,4.6]){k.cyl(iron,x,4.6,8.3,.02,.45,.02,6);k.cyl(pipe,x,4.5,8.3,.12,.14,.12,10);for(let i=0;i<4;i++)k.at(x,4.56,8.3,i*Math.PI/2,q=>q.box(pipe,.42,0,0,.6,.015,.12))}}
// river side: false arches, high windows, mihrab bay, condensers
function back(k){k.at(0,0,-9.85,Math.PI,k=>{const X=[-7.6,-4.56,4.56,7.6];k.wall(white,0,PL,.42,3,5.6,[{x:0,y:1,w:1.5,h:3.4,arch:1}],.2).box(blue,0,PL,.26,2.9,5.5,.05).box(white,-1.4,PL,.2,.2,5.6,.42).box(white,1.4,PL,.2,.2,5.6,.42);k.mould(white,0,PL+5.3,.42,3.3,[[.04,0],[.1,.12],[.28,.3],[.3,.4]]).box(white,0,PL+5.6,.2,3.3,.12,.7);k.dome(white,0,PL+5.7,.05,1.15,.9,0,20);
    for(const x of X){const o=new T.Shape();o.absarc(0,0,.86,0,Math.PI,false);o.absarc(0,0,.68,Math.PI,0,true);k.at(x,1.75,.2,0,q=>{q.box(white,0,-.12,.03,1.7,.12,.26);q.add(blue,ext(o,.09),0,1.9,.08);for(const s of[-1,1])q.box(white,s*.77,0,0,.18,1.9,.14);q.box(mat.glass(),0,0,-.16,1.36,1.9,.03);q.add(mat.glass(),new T.CircleGeometry(.68,16,0,Math.PI),0,1.9,-.14);q.box(white,0,0,-.12,.06,2.5,.06);for(const y of[.6,1.25,1.88])q.box(white,0,y,-.12,1.36,.05,.06);for(let i=-4;i<=4;i++)q.box(iron,i*.15,0,-.04,.016,1.9,.016)})}
    k.box(white,0,5.2,.06,19.4,.16,.16).box(blue,0,5.05,.03,19.4,.12,.1).box(white,0,PL,.05,19.4,.45,.12);for(const x of[-9.5,-6.08,-3.04,3.04,6.08,9.5])k.box(white,x,PL,.05,.36,8,.14);for(const x of[-7.6,-4.56,4.56])k.aircon(x,5.6,.05).box(pipe,x-.55,1,.04,.05,4.8,.05);for(const s of[-1,1])k.window(s*11.35,1.7,.2,1.1,2,{frame:white,shutter:deep}).box(blue,s*11.35,4.3,-.02,2.6,.14,.1).box(white,s*11.35,4.45,0,2.9,.16,.2)});
  for(const s of[-1,1])k.at(s*9.7,0,0,s*Math.PI/2,q=>{for(const z of[-3,3.2])q.aircon(z,5.95,.02);for(const x of[-6.2,0,6.2]){q.box(iron,x-1.5,3.6,.1,.06,.25,.1).add(mat.lamp(),new T.SphereGeometry(.12,10,8),x-1.5,3.92,.16)}})}
function yard(k){k.box(mat.stone(0x9c978c),3.2,0,.6,18.6,.05,16);
  for(let i=0;i<9;i++)k.box(stone,-5.6+i*2.2,.05,.7,.12,.008,15.4);for(let i=0;i<7;i++)k.box(stone,3.2,.05,-6.4+i*2.3,18,.009,.12);
  for(let i=0;i<4;i++)k.box(tiles,3.7,.052,-.6+i*2.4,2,.008,2); // tiled path to the steps
  k.box(iron,3.2,.05,8.1,18,.012,.34);for(let i=0;i<60;i++)k.box(stone,-5.7+i*.302,.055,8.1,.2,.02,.3);
  for(const s of[-1,1]){k.at(3.7+s*4.6,0,-6.6,0,q=>{for(const y of[.12,.45,.78])q.box(door,0,y,0,1.7,.04,.34);for(const x of[-.85,0,.85])q.box(door,x,0,0,.04,.95,.34);for(let i=0;i<9;i++)q.box(i%3?iron:door,-.68+(i%5)*.3,.16+(i%2)*.33,0,.1,.08,.25).box(i%2?iron:cream,-.55+(i%5)*.3,.49-(i%2)*.33,.02,.09,.07,.25)});
    for(const x of[6.9,8.6])k.pot(3.7+s*x,.05,-6.2,1.1,0x3b6f8f)}
  for(const x of[-1.6,9])k.pot(x,.05,7.6,1.25,0x3b6f8f);k.pot(12,.05,-2.2,1.3,0x3b6f8f).pot(12,.05,3,1.1,0x3b6f8f);
  k.at(-5.4,0,1.2,.9,q=>{for(const s of[-1,1])q.box(door,s*.95,0,0,.09,2.15,.09);q.box(door,0,.95,0,1.8,1.05,.08).box(shut,0,1.02,.03,1.66,.9,.04).box(roof,0,2.1,.05,2.1,.06,.5);for(let i=0;i<6;i++)q.box(i%2?cream:white,-.6+(i%4)*.4,1.12+(i%2)*.36,.055,.26,.34,.006)});
  k.cyl(shut,11.9,.05,.9,.26,.8,.29,14).cyl(iron,11.9,.85,.9,.3,.05,.3,14);
  // washing taps on a tiled wall by the south arcade
  k.at(-12.2,0,-10.5,Math.PI/2,q=>{q.box(white,0,0,0,5,1.5,.2).box(blue,0,1.5,0,5.1,.08,.3).box(tiles,0,0,.75,5,.06,1.3);for(let i=0;i<6;i++){const x=-2+i*.8;q.box(pipe,x,.92,.16,.05,.05,.16).cyl(pipe,x,.84,.23,.02,.1,.02,6).cyl(white,x,.06,.95,.17,.34,.17,12).cyl(tiles,x,.4,.95,.17,.012,.17,12)}});
  const run=(x,z,L,ry)=>k.at(x,0,z,ry,k=>{k.box(white,0,0,0,L,.75,.24).box(blue,0,.75,0,L,.09,.34);const n=Math.round(L/2.2);for(let i=0;i<=n;i++){const c=(i/n-.5)*(L-.36);k.box(white,c,0,0,.36,1.75,.36).box(blue,c,1.75,0,.46,.1,.46);pin(k,c,1.85,0,.9)}k.box(iron,0,1.5,0,L,.05,.05).box(iron,0,.95,0,L,.04,.04);const m=Math.floor(L/.16);for(let i=1;i<m;i++)k.box(iron,-L/2+i*L/m,.84,0,.022,.82,.022)});
  run(-3.1,8.8,7,0);run(9.7,8.8,6,0);run(12.7,3.7,10,Math.PI/2);
  // gateway
  for(const s of[-1,1])k.at(MX+s*2.95,0,8.8,0,k=>{k.box(stone,0,0,0,.95,.35,.95).box(white,0,.35,0,.75,2.6,.75);for(const z of[-1,1])k.box(blue,0,.8,z*.37,.42,1.6,.05);k.box(white,0,2.95,0,1,.14,1).box(blue,0,3.09,0,.86,.1,.86).dome(white,0,3.19,0,.38,.6,1,16);finial(k,0,3.8,0,.4);k.box(iron,-s*.42,2.3,.42,.05,.05,.3).add(mat.lamp(),new T.SphereGeometry(.13,10,8),-s*.42,2.2,.56);
    k.at(-s*.4,0,-.1,s*1.25,q=>{for(let i=0;i<=12;i++)q.box(iron,-s*i*.19,.12,0,.035,1.6+.3*Math.sin(i/12*1.57),.035);for(const y of[.15,1,1.6])q.box(iron,-s*1.14,y,0,2.3,.06,.05)})});
  k.at(9.7,0,9.02,0,k=>{k.box(white,0,.5,-.05,4.9,1.02,.16).add(sign('panglima_sg','MASJID PANGLIMA KINTA','#f3f3ee','#2f6b9c'),new T.PlaneGeometry(4.7,.8),0,1.02,.04)});
  for(const x of[-3.6,11])k.cyl(iron,x,0,1.5,.08,4.3,.05,8).box(iron,x,4.3,1.5,.4,.06,.4).cyl(mat.lamp(),x,4.36,1.5,.13,.42,.2,8).cyl(iron,x,4.78,1.5,.26,.18,.02,8)}
export function build(){const k=new Kit();k.at(MX,0,MZ,0,mosque);k.at(-12.6,0,3.6,.077,madrasah);yard(k);return k.done()}
export function far(){const k=new Kit(),pl=(m,x,y,z,w,h,ry=0)=>k.add(m,new T.PlaneGeometry(w,h),x,y+h/2,z,ry),g=mat.glass();
  k.at(MX,0,MZ,0,()=>{k.box(white,0,0,0,25.8,6.1,19.7).box(white,0,6,-1.5,19.4,3.3,16.6).hip(roof,0,9.28,-1.5,19.4,16.6,3.9,.75).cyl(white,0,11.7,-1.5,2.5,2.5,2.5,8).lathe(mat.gold(),0,14.2,-1.5,[[2.15,0],[2.1,1.3],[1,2.4],[.05,3.4]],8);
    k.box(white,0,0,12.1,5.6,6.2,4.6).gable(white,0,6.2,14.3,4,1.8,.25);pl(dark,0,.8,14.45,3.2,4);
    for(const s of[-1,1]){for(const x of[4.2,6.95,9.7])pl(dark,s*x,.8,9.9,2,3.6);for(let i=0;i<6;i++)pl(dark,s*12.95,.8,-7.7+i*2.8,2.1,3.6,s*Math.PI/2);for(const x of[4.56,7.6])pl(g,s*x,6.7,6.85,1.3,1.6);k.cyl(white,s*11.55,0,8.6,1.7,17.7,.95,6).lathe(white,s*11.55,17.7,8.6,[[.9,0],[.8,.7],[.03,1.6]],5)}});
  k.at(-12.6,0,3.6,.077,()=>{k.box(cream,0,0,0,10.4,7.36,11).hip(roof,0,7.36,0,10.4,11,2.5,.55);for(const x of[-3.35,0,3.35]){pl(dark,x,.3,5.55,2.7,2.9);pl(dark,x,4.75,5.55,2.3,1.6)}for(const s of[-1,1])for(const x of[-3.4,3.4])pl(dark,s*5.25,4.75,x,1.7,1.6,s*Math.PI/2)});
  k.box(white,-3.1,0,8.8,7,1.2,.25).box(white,9.7,0,8.8,6,1.2,.25);return k.done(false)}
