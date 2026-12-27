// Nobody wears shoes inside a house in Ipoh. barefoot(P) takes the shoes off a person: the photographed shoe is cut away and the foot from people/extra.bin
// (the one that stands in the slippers of the passers-by, without strap and sole) takes its place. Gives back a function that puts the shoes on again.
import * as T from 'three';import {extras} from './skin.js';import {join,SKIN} from './folk.js';
import {texture,vec2,vec3,vec4,mix,step,uv,normalMap,materialColor} from 'three/tsl';
// homes where the floor stays dry; a set with boots:1 keeps its shoes (wet kitchens, workshops)
const ALSO=/^(af_home|my_home|re_room|fe_divided|fe_reunion)$/; // homes that stand behind no ordinary door
export const bareRoom=s=>!s.boots&&(ALSO.test(s.id)||!!s.for?.some(f=>/^(small|terrace|semi|big|low|flat)$/.test(f)));
const DONE=new WeakMap(),MATS=new WeakMap(),ci=u=>Math.floor((u-2)*10+.02);
// where the shoe is in the picture of a body, as footOf of js/people.js has it
const shoeOf=id=>(u,v,y)=>id=='f_i2'?y<.085:y<.2&&(id[0]=='m'?v>=.855&&u<=.3||v>=.725&&v<=.855&&u>=.195&&u<=.265:v<=.285);
const cut=(g,id,bones,ex)=>{const A=g.attributes,p=A.position,uv=A.uv,q=ex[$c(["feet_",0],id[0])],S=new Uint8Array(p.count),strap=new Uint8Array(p.count),of=shoeOf(id),up=[];let slip=0;
  for(let i=0;i<p.count;i++){const u=uv.getX(i),c=ci(u);if(u>1.5){if(p.getY(i)<.19&&(c==2||c==8)){strap[i]=1;slip++}}else if(of(Math.abs(u-.5),uv.getY(i),p.getY(i)))S[i]=1}
  // the top row of a sock goes too, and the foot reaches a little further up the leg to meet the skin
  for(let k=0,X=g.index.array,T=[];k<X.length;k+=3){T=[X[k],X[k+1],X[k+2]];if(T.some(i=>S[i])&&T.every(i=>uv.getX(i)<1.5&&p.getY(i)<.215))for(const i of T)up.push(i)}
  const tall=y=>y>.14?.14+(y-.14)*1.7:y;for(const i of up)S[i]=1;
  if(slip){/* already in slippers: strap, sole and what is left of the sock go */const n=join(g,[],i=>strap[i]||S[i]),q=n.attributes.position;for(let i=0;i<p.count;i++)if(uv.getX(i)>1.5&&ci(uv.getX(i))==3&&p.getY(i)<.19)q.setY(i,tall(p.getY(i)));return n}
  // the foot stands where the shoe stood: same heel, same middle, sole on the ground
  const box=(n,x,y,z,ok)=>{const b={1:[9,-9,9],'-1':[9,-9,9]};for(let i=0;i<n;i++){if(!ok(i)||y(i)>.1)continue;const k=b[x(i)>0?1:-1];k[0]=Math.min(k[0],x(i));k[1]=Math.max(k[1],x(i));k[2]=Math.min(k[2],z(i))}return b};
  const skin=i=>ci(q.uv[i*2])==3,used=new Set(g.index.array),a=box(p.count,i=>p.getX(i),i=>p.getY(i),i=>p.getZ(i),i=>S[i]&&used.has(i)),b=box(q.p.length/3,i=>q.p[i*3],i=>q.p[i*3+1],i=>q.p[i*3+2],skin);if(a[1][0]>8||a[-1][0]>8)return g;
  const P=q.p.slice();for(let i=0;i<P.length;i+=3){const s=P[i]>0?1:-1;P[i]+=(a[s][0]+a[s][1]-b[s][0]-b[s][1])/2;P[i+1]=tall(P[i+1])-.0105;P[i+2]+=a[s][2]-b[s][2]+.006}
  const I=[];for(let i=0;i<q.i.length;i+=3)if(skin(q.i[i])&&skin(q.i[i+1])&&skin(q.i[i+2]))I.push(q.i[i],q.i[i+1],q.i[i+2]);
  return join(g,[{...q,p:P,i:I,m:q.names.map(n=>Math.max(0,bones.indexOf(n)))}],i=>S[i])};
// a body that wears its own photograph has no colour for a foot: it gets the colour of its hands
const paint=(m,id)=>{let n=MATS.get(m);if(n)return n;n=new T.MeshStandardNodeMaterial();T.MeshStandardMaterial.prototype.copy.call(n,m);n.name=m.name;for(const q of['positionNode','roughnessNode','aoNode'])if(m[q])n[q]=m[q];const on=step(1.5,uv().x),c=SKIN[id]?.[1]||[.5,.22,.11],l=uv().y.mul(2).clamp(.35,1.5);
  n.colorNode=vec4(mix(m.colorNode?m.colorNode.rgb:materialColor.rgb,vec3(...c).mul(l.mul(l.sqrt())),on),1);if(m.normalNode)n.normalNode=m.normalNode;else if(m.normalMap){n.normalNode=normalMap(mix(texture(m.normalMap).rgb,vec3(.5,.5,1),on),vec2(m.normalScale.x,m.normalScale.y));n.normalMap=null}MATS.set(m,n);return n};
export async function barefoot(P){const ex=await extras().catch(()=>null),L=[];if(!ex)return()=>{};const id=P.plan?.body||P.id;
  P.root.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||!(o.userData.part=='body'||o.material.name=='body'))return;const g=o.geometry,m=o.material;let n=DONE.get(g);if(!n)DONE.set(g,n=cut(g,id,o.skeleton.bones.map(b=>b.name),ex));DONE.set(n,n)/* bare already */;if(n==g)return;const w=n.attributes.uv.count>g.attributes.uv.count&&!m.userData.L?paint(m,id):m;o.geometry=n;o.material=w;L.push([o,g,m,n,w])});
  return()=>{for(const[o,g,m,n,w]of L){if(o.geometry==n)o.geometry=g;if(o.material==w)o.material=m}}}
