// Direction boards at the road side, on the ways that lead to the airport, Lost World, the general hospital, the convention centre and the middle of town.
// Blue with white letters on town roads, maroon for a place for visitors (https://en.wikipedia.org/wiki/Road_signs_in_Malaysia). Two steel posts, the back bare metal, the film shines in the lamps at night.
// The places were worked out from the road map: left kerb, off every road, path and house, before the turn that the shortest way takes. The arrows are that turn.
import {later} from '../lite.js';import * as T from 'three';import {uniform,texture} from 'three/tsl';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Where a board of js/signs.js already points to the hospital, this one leaves it out.
// x, z, the way one drives (degrees, 0 east, 90 south), width in metres, lines from the top: ^ ahead, < left, > right, \\ half left, / half right
export const WAY=[
  [1888.22,468.83,82,2.7,'lost\\ air^'], // Jalan Sultan Idris Shah
  [600.93,-209.61,71,2.7,'hosp^ icc^ air^'], // Jalan SP Seenivasagam
  [1503.7,122.5,3,2.7,'hosp< icc< lost^ air^'], // Jalan Sultan Idris Shah
  [1555.13,78.0,-90,2.2,'hosp^ icc>'], // Persiaran Greenhill
  [1757.3,-269.31,2,2.7,'hosp<'], // Jalan Dato Seri Ahmad Said
  [1649.62,-230.93,-73,2.7,'hosp>'], // Persiaran Greenhill
  [3392.53,2678.49,65,2.7,'air>'], // Persiaran Sultan Azlan Shah
  [8908.2,-2521.03,-6,2.7,'lost<'], // Persiaran Lagun Sunway
  [3309.51,2202.86,174,2.7,'air<'], // Jalan Sultan Azlan Shah
  [3494.46,-22.28,-25,2.7,'lost^'], // Jalan Raja Dihilir
  [3113.01,1470.09,47,2.7,'air\\'], // Jalan Sultan Nazrin Shah
  [3494.61,1937.58,49,2.7,'air>'], // slip road
  [5183.91,-104.68,-102,2.7,'lost^'], // Jalan Sultan Azlan Shah
  [5098.03,-470.01,-104,2.7,'lost>'], // Jalan Sultan Azlan Shah
  [1463.1,-785.54,63,2.7,'icc^ city^'], // Jalan Raja Musa Aziz
  [2130.49,-786.34,-171,2.7,'hosp<'], // Jalan Raja Ashman Shah
  [1944.81,-95.7,83,2.7,'icc>'], // Persiaran Bandaraya
  [4342.56,-623.24,150,2.7,'hosp^ icc^'], // slip road
  [490.09,-75.41,-75,2.7,'icc> air>'], // Jalan Sultan Yusuf
  [291.98,420.06,-26,2.7,'city< icc<'], // Jalan Lahat
  [2906.73,3075.13,134,2.7,'city< hosp< lost<'], // Jalan Lapangan Terbang
  [3361.96,2741.63,-30,2.7,'city< hosp< lost<'], // Jalan Lapangan Terbang
  [1354.99,133.3,-74,2.7,'hosp>'], // Jalan Raja Ekram
  [636.33,-1547.31,76,2.7,'city^ icc^'], // slip road
  [8309.13,-2691.01,-41,2.7,'lost>'], // Jalan Tambun
  [8418.52,-2745.68,141,2.7,'lost<'], // Jalan Tambun
  [4380.51,2889.12,-112,2.7,'air<'], // Jalan Sultan Nazrin Shah
  [4911.84,-1725.13,81,2.7,'air^'], // Jalan Sultan Azlan Shah
  [5418.59,-762.7,-28,2.7,'lost^'], // Jalan Tambun
  [6680.67,-1339.08,14,2.7,'lost^'], // Jalan Tambun
  [9070.63,-2848.71,-72,2.7,'lost^'], // Persiaran Lagun Sunway
  [3301.47,1710.85,52,2.7,'air^'], // Jalan Sultan Nazrin Shah
];
const NAMES={air:['Lapangan Terbang','Sultan Azlan Shah','plane'],hosp:['Hospital','Raja Permaisuri Bainun','H'],icc:['Ipoh Convention','Centre'],city:['Pusat Bandar','Ipoh'],lost:['Lost World','of Tambun',0,1]};
const CW=512,CH=118,LH=.62,GAP=.03,LOW=2.3,KEYS=[...new Set(WAY.flatMap(w=>w[4].split(' ')))],COLS=2,ROWS=Math.ceil(KEYS.length/COLS);
const ANG={'^':0,'<':-90,'>':90,'\\':-45,'/':45},rad=Math.PI/180;
let A=null,face=null,metal=null;const uN=uniform(0),live=new Map();
export function draw(){const e=document.createElement('canvas');e.width=CW*COLS;e.height=CH*ROWS;const c=e.getContext('2d');KEYS.forEach((k,i)=>{const[a,b,ic,tour]=NAMES[k.slice(0,-1)],g=ANG[k.slice(-1)],bg=tour?'#6b2430':'#12479b',x0=i%COLS*CW,y0=(i/COLS|0)*CH,right=g>0;c.save();c.translate(x0,y0);
  c.fillStyle=bg;c.fillRect(0,0,CW,CH);c.strokeStyle='#f2f4f3';c.lineWidth=5;c.beginPath();c.roundRect(7,7,CW-14,CH-14,14);c.stroke();
  c.save();c.translate(right?CW-60:60,CH/2);c.rotate(g*rad);c.fillStyle='#f2f4f3';c.beginPath();for(const[x,y]of[[-7,36],[7,36],[7,-6],[22,10],[22,-9],[0,-38],[-22,-9],[-22,10],[-7,-6]])c.lineTo(x,y);c.fill();c.restore();
  let x=right?26:112;const W=CW-138-(ic?74:0);if(ic){const p=right?x:x;c.fillStyle='#f2f4f3';c.beginPath();c.roundRect(p,30,58,58,8);c.fill();c.fillStyle=bg;if(ic=='H'){c.font='700 50px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('H',p+29,62)}else{c.save();c.translate(p+29,59);c.rotate(45*rad);c.beginPath();for(const[u,v]of[[0,-26],[4,-20],[4,-7],[25,6],[25,11],[4,5],[3,17],[9,22],[9,25],[0,23],[-9,25],[-9,22],[-3,17],[-4,5],[-25,11],[-25,6],[-4,-7],[-4,-20]])c.lineTo(u,v);c.fill();c.restore()}x+=74}
  c.fillStyle='#f2f4f3';c.textAlign='left';c.textBaseline='alphabetic';c.font='700 43px Arial, sans-serif';c.fillText(a,x,55,W);c.font='600 31px Arial, sans-serif';c.fillText(b,x,94,W);c.restore()});return e}
function mats(){if(face)return;const t=later(CW*COLS,CH*ROWS,draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;face=new T.MeshStandardNodeMaterial({map:t,roughness:.5});face.emissiveNode=texture(t).rgb.mul(uN.mul(.4));metal=new T.MeshStandardNodeMaterial({color:0x969c9e,roughness:.5,metalness:.55})}
// one board: local +z looks at the driver, the feet stand at y 0
export function board(w){mats();const[,,,W,l]=w,L=l.split(' '),F=[],M=[],H=L.length*(LH+GAP)-GAP,top=LOW+H;
  L.forEach((k,i)=>{const n=KEYS.indexOf(k),g=new T.PlaneGeometry(W,LH),u=g.attributes.uv,y=top-LH/2-i*(LH+GAP);for(let j=0;j<4;j++)u.setXY(j,(n%COLS+u.getX(j))/COLS,1-((n/COLS|0)+1-u.getY(j))/ROWS);F.push(g.translate(0,y,.075));M.push(new T.BoxGeometry(W,LH,.03).translate(0,y,.058))});
  for(const s of[-1,1])M.push(new T.CylinderGeometry(.045,.045,top+.45,10).translate(s*W*.34,(top-.35)/2,0),new T.CylinderGeometry(.052,.052,.03,10).translate(s*W*.34,top+.06,0));for(const y of[LOW+.14,top-.14])M.push(new T.BoxGeometry(W*.94,.06,.035).translate(0,y,.03));
  const g=new T.Group();for(const[q,m]of[[F,face],[M,metal]]){const o=new T.Mesh(mergeGeometries(q),m);o.castShadow=m==metal;o.receiveShadow=true;g.add(o);for(const e of q)e.dispose()}g.name='way board';return g}
const feet=(w,x,z)=>{const a=w[2]*rad,s=w[3]*.34;return[-1,1].map(q=>[x-Math.sin(a)*q*s,z+Math.cos(a)*q*s])};
function put(w){const P=A.W.postsAt(w[0],w[1]);if(!P)return;const a=w[2]*rad;let x=w[0],z=w[1];
  // a lamp or a trunk where a post would stand: a few steps back
  for(const d of[0,-1.5,1.5,-3,-4.5]){const X=w[0]+Math.cos(a)*d,Z=w[1]+Math.sin(a)*d;if(!feet(w,X,Z).some(f=>P.some(p=>Math.hypot(p[0]-f[0],p[1]-f[1])<p[2]+.4))){x=X;z=Z;break}}
  const g=board(w),f=feet(w,x,z);g.position.set(x,Math.min(...f.map(q=>A.W.groundY(...q))),z);g.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));A.scene.add(g);live.set(w,{g,f})}
let t=0;function street(dt){uN.value=A.sky.st.night;if((t-=dt)>0)return;t=.8;const o=A.P.o;let n=0;for(const w of WAY){const d=Math.hypot(w[0]-o.x,w[1]-o.z),h=live.get(w);
    if(h&&d>270){A.scene.remove(h.g);h.g.traverse(q=>q.geometry?.dispose());live.delete(w)}else if(!h&&d<210&&!n){n=1;put(w)}
    // a block that was built again has lost the two posts one bumps into
    else if(h&&d<90)for(const f of h.f){const P=A.W.postsAt(...f);if(P&&!P.some(p=>p[0]==f[0]&&p[1]==f[1]))P.push([f[0],f[1],.06])}}}
export default {name:'waysigns',init:a=>{A=a},street,live};
