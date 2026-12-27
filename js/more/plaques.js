// Boards of the town: 29 real places of Ipoh, each with one thing that is known about it. A small green board on two posts stands by the way; walk up and read it, or do not.
// Every sentence was read in the source named beside it (src), December 2026. Where sources differ the board keeps to what they share. No private person is named.
import * as T from 'three';import {uniform,texture} from 'three/tsl';import {MORE} from '../more.js';
const E='theedgemalaysia.com/node/651913',Q='ipohecho.com.my/2016/08/16/mosques-in-ipoh',C='ipohecho.com.my/2016/09/16/churches-in-ipoh',N='ipohecho.com.my/2016/07/16/hindu-temples-in-ipoh',Y='thriftytraveller.wordpress.com/2011/01/11/ipoh-heritage-walk-part-1',D='db.ipohworld.org/view/id/',WK='en.wikipedia.org/wiki/';
// at = [x, z, the way the board looks], found with room to stand and off the road (node, _boards-check.mjs)
export const BOARDS=[
 {id:'station',n:'Railway Station',t:'Built from 1914 to 1917. The war in Europe made materials scarce and dear, and the work ended three years late.',src:E,near:[53,-22]},
 {id:'townhall',n:'Town Hall',t:'Begun in 1914, finished in 1916. From 1928 the rear half was the post and telegraph office.',src:E,near:[155,0]},
 {id:'court',n:'High Court',t:'Two years in the building. It opened on 14 July 1928.',src:E,near:[194,-73]},
 {id:'clock',n:'Clock Tower',t:'Unveiled on 8 December 1909. The four painted panels show how people lived, from the Stone Age on. The bells came from Croydon in England.',src:$c([0,"Birch_Memorial_Clock_Tower"],WK),near:[318,74]},
 {id:'hsbc',n:'A bank of 1931',t:'Until after independence no building in Ipoh was taller. The upper floor had a guest room for senior officers.',src:E,near:[479,-40]},
 {id:'straits',n:'Straits Trading Building',t:'Put up in 1907 by a company that bought tin ore. Three floors. It is a bank today.',src:$c([0," ; ",1],E,Y),near:[401,31]},
 {id:'chartered',n:'Chartered Bank',t:'Finished in 1924. It was built as a bank and still is one.',src:Y,near:[391,15]},
 {id:'mercantile',n:'Mercantile Bank',t:'As old as the big bank down the road, 1931, but in the newer style of its day: Art Deco.',src:Y,near:[365,9]},
 {id:'hydro',n:'The electric company',t:'It was set up in London in 1926. Its dam at Chenderoh, on the Perak River, was opened in 1930.',src:'ipohecho.com.my/2013/02/01/recognising-perak-hydros-contribution-to-perak',near:[327,-3]},
 {id:'arlene',n:'Business house, 1905',t:'Built as the head office of a leader of the Chinese community. Later a medicine hall. The repair of the building took from 2012 to 2020.',src:E,near:[414,54]},
 {id:'fms',n:'The old bar',t:'A man from Hainan opened it in 1906. It closed in 2008 and opened again in 2019.',src:E,near:[531,-142]},
 {id:'club',n:'Royal Ipoh Club',t:'Founded in 1895. During the occupation the soldiers used it as a laundry.',src:E,near:[252,-253]},
 {id:'indiamosque',n:'Indian Muslim Mosque',t:'Work began in 1908, with builders from India. In the fasting month rice porridge is given out here, free.',src:Q,near:[502,-294]},
 {id:'panglima',n:'Panglima Kinta Mosque',t:'Built in 1898 in memory of a wife who had died that year. One dome, two towers, repaired many times, never changed.',src:Q,near:[841,435]},
 {id:'paloh',n:'Kampung Paloh Mosque',t:'Begun in 1912. The tower has five tiers and still has its first form.',src:Q,near:[439,820]},
 {id:'statemosque',n:'State Mosque',t:'The first stone was laid in 1967. The mosque was opened in September 1978, on a birthday of the Sultan.',src:Q,near:[302,98]},
 {id:'stjohn',n:'Church of St John',t:'Built in 1912. In the war it was a noodle factory, and the wooden fittings were burned as firewood.',src:C,near:[299,-471]},
 {id:'stmichael',n:'Church of St Michael',t:'Begun in 1893, in use from 1896. The one before it was of wood and stood across the road, where the convent is now.',src:C,near:[1700,258]},
 {id:'lourdes',n:'Our Lady of Lourdes',t:'In 1901 it was a hut with a palm leaf roof, for families who had come with the railway. The brick church is from 1959.',src:C,near:[-497,-646]},
 {id:'wesley',n:'Wesley Church',t:'It began in September 1895 in a small Malay house behind the Land Office. That house was church and school in one.',src:C,near:[-161,664]},
 {id:'convent',n:'Main Convent',t:'It opened on 7 January 1907 with eight children. By the end of that year there were nearly a hundred.',src:D+'973',near:[1780,142]},
 {id:'cheroh',n:'Gunung Cheroh',t:'In 1889 the temple was inside the cave. A stone fell from the roof and killed a priest. The temple outside is from 1930.',src:N,near:[1221,-1209]},
 {id:'sivan',n:'Sivan Temple',t:'A map of Ipoh printed in 1896 already shows a temple here.',src:N,near:[-852,636]},
 {id:'mariamman',n:'Maha Mariamman Temple',t:'First built in 1905, near an old theatre. The town grew, and in 1914 the temple moved here.',src:N,near:[-678,600]},
 {id:'turf',n:'Race Course',t:'The club was formed in 1926 with 450 members, and the stand went up that year. The first races in Perak were run in Taiping, in 1886.',src:D+'745',near:[2956,421]},
 {id:'stadium',n:'Perak Stadium',t:'Finished in June 1965 for 10,000 people. Today there is room for more than four times as many.',src:$c([0,"Stadium_Perak"],WK),near:[3275,-1347]},
 {id:'bridge',n:'The bridge',t:'Wood in 1890, for carts to Gopeng. Iron in 1900. Made wider in 1930, when most of the traffic still had no motor.',src:D+'1801',near:[850,140]},
 {id:'airport',n:'Ipoh Airport',t:'It began as a small airfield in the 1930s, when tin and rubber paid for almost everything here.',src:'bernama.com/en/news.php?id=2625665',near:[2802,3001]},
 {id:'keklok',n:'Kek Lok Tong',t:'The temple in the cave is from about 1920. In the 1960s tin was dug here.',src:'wheregoesrose.com/ipoh-caves',near:[6206,4216]}];
const AT={station:[54.8,-26.1,1.09],townhall:[150.5,-0.5,-1.84],court:[189.5,-73.5,-1.83],clock:[313.8,75.5,-0.27],hsbc:[476.8,-43.9,-0.31],straits:[398.8,27.1,2.87],chartered:[395,17,-0.27],mercantile:[369.5,9,-0.27],hydro:[331,-1,-0.51],arlene:[410.4,68.6,-0.27],fms:[520.6,-140.4,2.32],club:[265.3,-243.2,1.34],indiamosque:[498.9,-290.7,-1.92],panglima:[845,437,1.25],paloh:[440,814.1,2.86],statemosque:[303.6,89.1,2.87],stjohn:[295.9,-467.7,-2.02],stmichael:[1696.9,261.3,0.37],lourdes:[-505.4,-652.3,-2.24],wesley:[-144.1,670.2,1.26],convent:[1783.4,139.1,1.64],cheroh:[1234.1,-1192.6,0.72],sivan:[-869.9,647,-1.46],mariamman:[-691.9,615.7,-0.14],turf:[2976.9,418.9,1.71],stadium:[3274.7,-1351.5,1.54],bridge:[854,142,1.3],airport:[2807,3006.6,0.87],keklok:[6201.5,4215.5,-3.05]};for(const b of BOARDS)b.at=AT[b.id];
const uN=uniform(0),W_=.92,H_=.62,live=new Map();let api=null,t=0,post=null,wood=null;
function paint(b){const e=document.createElement('canvas');e.width=640;e.height=432;const c=e.getContext('2d');c.fillStyle='#1f3d33';c.fillRect(0,0,640,432);c.strokeStyle='#d9c48a';c.lineWidth=4;c.strokeRect(14,14,612,404);c.fillStyle='#ecdca8';c.textAlign='left';let s=52;do c.font= $t`600 ${s}px Georgia,serif`;while(c.measureText(b.n).width>560&&--s>26);c.fillText(b.n,40,82);c.fillRect(40,102,90,3);
  c.fillStyle='#f4efdf';for(s=36;s>22;s--){c.font= $t`${s}px Georgia,serif`;const L=[];let l='';for(const w of b.t.split(' ')){if(c.measureText(l+w).width>556){L.push(l);l=''}l+=$c([0," "],w)}L.push(l);if(L.length*s*1.34<285){L.forEach((q,i)=>c.fillText(q,40,150+i*s*1.34));break}}return e}
function put(b){const[x,z,a]=b.at,g=new T.Group(),tx=new T.CanvasTexture(paint(b));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=new T.MeshStandardNodeMaterial({roughness:.55}),q=texture(tx);m.colorNode=q;m.emissiveNode=q.rgb.mul(uN).mul(.35);
  if(!post){post=new T.BoxGeometry(.055,1.95,.055);wood=new T.MeshStandardMaterial({color:0x2c2f2c,roughness:.5,metalness:.4})}
  for(const s of[-1,1]){const p=new T.Mesh(post,wood);p.position.set(s*(W_/2+.03),.72,0);p.castShadow=true;g.add(p)}
  const k=new T.Mesh(new T.BoxGeometry(W_+.02,H_+.02,.03),wood);k.position.y=1.32;k.castShadow=true;g.add(k);const f=new T.Mesh(new T.PlaneGeometry(W_,H_),m);f.position.set(0,1.32,.0165);f.receiveShadow=true;g.add(f);
  g.position.set(x,api.W.groundY(x,z),z);g.rotation.y=a;api.scene.add(g);return{g,free(){api.scene.remove(g);tx.dispose();m.dispose();k.geometry.dispose();f.geometry.dispose()}}}
function street(dt){uN.value=api.sky.st.night;if((t-=dt)>0)return;t=.8;const o=api.P.o;let made=0;for(const b of BOARDS){if(!b.at)continue;const d=Math.hypot(b.at[0]-o.x,b.at[1]-o.z),h=live.get(b.id);if(h&&d>95){h.free();live.delete(b.id)}else if(!h&&d<70&&!made){made=1;live.set(b.id,put(b))}}}
const facing=(b,o)=>{const dx=o.x-b.at[0],dz=o.z-b.at[1],f=dx*Math.sin(b.at[2])+dz*Math.cos(b.at[2]);return f>.2&&f<2.6&&Math.abs(dx*Math.cos(b.at[2])-dz*Math.sin(b.at[2]))<1.3};
MORE.boards={name:'boards',init(a){api=a},street,near(o){if(api.car||api.inside)return null;for(const b of BOARDS)if(live.has(b.id)&&facing(b,o))return['E','Read the board',()=>api.toast($c([0,". ",1],b.n,b.t)),{first:true}];return null}};export default MORE.boards;
