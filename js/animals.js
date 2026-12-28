// Animals: dog, puppy, cat, kitten, rabbit, hamster. One skinned draw each: body, eyeballs, lids, tongue, whiskers and fur cards in one mesh; 3 levels of detail.
// const A=await makeAnimal({kind,look,size,collar,seed,tail:'normal|short|kink|bob',eartip:bool|'L'|'R',ears}); scene.add(A.root); root stands on the ground between the paws and looks along +z.
// Each frame: A.root.position / rotation.y (atan2(dx,dz)), A.speed (m/s, negative = backwards), A.tick(dt, metres to the camera). Contract and names of acts: S/r4/animals.md.
// Paws are locked to the world while they carry weight, so nothing slides whatever the caller does. Shapes: animals/*.bin, made from CC0 models (licences.txt).
import * as T from 'three';import {LITE,TINY} from './lite.js';import {worn} from './surface.js';
import {attribute,texture,uv,vec2,vec3,vec4,float,mix,smoothstep,step,max,min,abs,length,select,dFdx,dFdy,cross,dot,sign,normalize,sin,atan,pow,uniform,normalViewGeometry,positionView,positionViewDirection,Fn} from 'three/tsl';
export const LOOKS={dog:['tan','black','black and tan','tan and white','white with patches','brindle','brown'],puppy:['tan','black','black and tan','tan and white','white with patches','brown'],
 cat:['ginger tabby','brown tabby','calico','black and white','grey','black','white with ginger','silver tabby'],kitten:['ginger tabby','brown tabby','calico','black and white','grey','black','white with ginger','silver tabby'],rabbit:['brown agouti','white','grey','black and white'],hamster:['golden','cream','grey']};
export const ACTS='idle look sit lie rest side sleep cool pant eat gulp drink scratch groom groom2 stretch wag shake beg sniff bark growl meow jump pounce hiss crouch creep squeeze petted loaf rub knead annoyed stiff cower bow'.split(' ');
const NEAR_=TINY?2.4:8; // m: closer than this an animal has its fur
// 0 dry .. 1 soaked, one value per animal (A.wet): the coat turns dark and shines
const wetOf=uniform(0).onObjectUpdate(({object:o})=>Math.sqrt(o.userData.wet||0));
export const eyeLight=uniform(.2); // 0 bright day (cats: slit) .. 1 dark (wide pupils). The caller may set .value
const EYES={dog:['#4a2b14','#3c2210','#4a2a12','#573618','#4a2e16','#573718','#644420'],cat:['#7d5f2a','#686a3c','#75673a','#677340','#80642e','#7d6e34','#786d3a','#697644'],rabbit:['#2c1a12','#5b2626','#241a18','#1c1512'],hamster:['#0c0908','#120d0b','#0c0908']};EYES.puppy=[0,1,2,3,4,6].map(i=>EYES.dog[i]);EYES.kitten=EYES.cat.map((c,i)=>i%3==1?'#7f93a0':c);
const CAT={cat:1,kitten:1},DOG={dog:1,puppy:1},DIR='animals/',PI=Math.PI,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},cl=(x,a,b)=>x<a?a:x>b?b:x,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// ------------------------------------------------------------------ files
const shapes={},mats={},pics={},TL=new T.TextureLoader();
const pic=(n,srgb)=>pics[n]??=worn(n,()=>null,DIR).then(t=>{if(t)t.needsUpdate=true;return t||TL.loadAsync(DIR+n+'.webp')}).then(t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=LITE?2:4;return t}).catch(e=>{delete pics[n];throw e});
// The cat model is short in the back (33 cm nose to tail, real ones about 46) and has half a tail (15 cm, real ones about 30): metres added between hip and shoulder, factor for the tail
const GROW={cat:[.045,1.8],kitten:[.008,1.35]};
function grow(h,d,k){const P=h.P,I=h.id,t0=P[I.tail1].clone(),D={},v=V(),q=V(),a=P[I.HLt].z+.01*h.h/.245,b=P[I.FLs].z,te=V(...h.tailend),w=z=>z+d*(cl((z-a)/(b-a),0,1)-.5);for(let i=1;i<=6;i++){const j=I[$c(["tail",0],i)];D[j]=[P[j].clone(),(i<6?P[I[$c(["tail",0],i+1)]]:te).clone().sub(P[j]).normalize()]}
  for(const B of h.L)for(let i=0;i<B.c;i++){v.fromArray(B.p,i*3);q.set(0,0,0);for(let j=0;j<4;j++){const t=D[B.si[i*4+j]];if(t)q.addScaledVector(t[0],B.sw[i*4+j]/255).addScaledVector(t0,-B.sw[i*4+j]/255).addScaledVector(t[1],B.sw[i*4+j]/255*((v.x-t[0].x)*t[1].x+(v.y-t[0].y)*t[1].y+(v.z-t[0].z)*t[1].z))}v.addScaledVector(q,k-1);v.z=w(v.z);v.toArray(B.p,i*3)}
  for(let i=1;i<=6;i++)P[I[$c(["tail",0],i)]].sub(t0).multiplyScalar(k).add(t0);te.sub(t0).multiplyScalar(k).add(t0);te.z=w(te.z);h.tailend=te.toArray();for(const p of P)p.z=w(p.z);for(let i=2;i<h.ends.length;i+=3)h.ends[i]=w(h.ends[i]);for(const e of h.eyes)e[2]=w(e[2]);h.nose[2]=w(h.nose[2]);h.mouth[2]=w(h.mouth[2]);h.mouth[5]=w(h.mouth[5])}
async function load(kind){const r=await fetch(DIR+kind+'.bin');if(!r.ok)throw Error($c(["animal ",0],kind));const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),n=new DataView(b.buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));let o=4+n;
  let W; // the three points that foretell each point
  const u16=(c,k)=>{const a=new Uint16Array(c*k);for(let j=0;j<k;j++){for(let i=0;i<c;i++){const d=b[o+i]+(b[o+c+i]<<8),e=d&1?-(d+1>>1):d>>1;a[i*k+j]=i?e+a[W[i*3]*k+j]+a[W[i*3+1]*k+j]-a[W[i*3+2]*k+j]:e}o+=2*c}return a},u8=(c,k,S)=>{const a=S?new Int8Array(c*k):new Uint8Array(c*k);for(let j=0;j<k;j++){for(let i=0;i<c;i++)a[i*k+j]=b[o+i]+(i?a[W[i*3]*k+j]:0);o+=c}return a};
  const faces=(c,t)=>{const n=t*3,ix=new Uint16Array(n),op=new Map(),K=(a,b)=>a<b?a*65536+b:b*65536+a;W=new Uint16Array(c*3);let hw=0,kn=0;for(let f=0;f<t;f++){const T=[0,1,2].map(j=>{const q=j*t+f,d=b[o+q]+(b[o+n+q]<<8);return ix[f*3+j]=d?hw-d:hw++});for(let j=0;j<3;j++)if(T[j]==kn){const A=T[(j+1)%3],B=T[(j+2)%3],q=A<kn&&B<kn?op.get(K(A,B)):undefined;if(q!==undefined)W.set([A,B,q],kn*3);else W.fill(A<kn?A:B<kn?B:Math.max(0,kn-1),kn*3,kn*3+3);kn++}for(let j=0;j<3;j++)op.set(K(T[(j+2)%3],T[(j+1)%3]),T[j])}o+=2*n;return ix};
  const oct=(a,i,v)=>{let x=a[i*2]/126,y=a[i*2+1]/126;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const q=x;x=(1-Math.abs(y))*(q>=0?1:-1);y=(1-Math.abs(q))*(y>=0?1:-1)}return v.set(x,y,z).normalize()},v=V();
  h.L=h.lv.map(([c,t],l)=>{const ix=faces(c,t),q=u16(c,3),nn=u8(c,2,1),uvs=u16(c,2),si=u8(c,4),sw=u8(c,4),fd=l?0:u8(c,2,1),fl=l?0:u8(c,1),p=new Float32Array(c*3),nr=new Float32Array(c*3),D=l?0:new Float32Array(c*3);
    for(let i=0;i<c;i++){for(let j=0;j<3;j++)p[i*3+j]=h.lo[j]+q[i*3+j]/4095*(h.hi[j]-h.lo[j]);oct(nn,i,v).toArray(nr,i*3);if(D)oct(fd,i,v).toArray(D,i*3)}for(let i=0;i<uvs.length;i++)uvs[i]=Math.round(uvs[i]*65535/4095);return{c,t,p,n:nr,uv:uvs,si,sw,D,fl,ix}});
  h.P=h.bones.map((_,i)=>V(...h.J.slice(i*3,i*3+3)));h.id=Object.fromEntries(h.bones.map((n,i)=>[n,i]));if(GROW[kind])grow(h,...GROW[kind]);return h}
// grows the extra parts onto the body: eyeballs, lids, tongue, teeth, whiskers, fur cards
function dress(h,l){let cards=l?0:TINY?320:LITE?700:1400;const B=h.L[l],R=rng(77),p=[...B.p],n=[...B.n],u=[...B.uv],si=[...B.si],sw=[...B.sw],k=new Array(B.c*4).fill(0),ix=[...B.ix],E=[];let c=B.c;
  const add=(P,N,uu,b,K,w)=>{p.push(P.x,P.y,P.z);n.push(N.x,N.y,N.z);u.push(uu[0],uu[1]);if(w){si.push(...b);sw.push(...w)}else{si.push(b,0,0,0);sw.push(255,0,0,0)}k.push(...K);return c++},a=V(),b=V(),d=V();
  if(l<2)for(const[j,s]of[[0,'L'],[1,'R']]){const e=h.eyes[j],C=V(...e.slice(0,3)),ax=V(...e.slice(3,6)),out=V(...e.slice(6,9)),up=V(...e.slice(9,12)),r=e[12],gu=l?8:14,gv=l?3:6,rt=out.clone().multiplyScalar(j?-1:1); // eyeball: front cap
    const base=c;for(let i=0;i<=gv;i++)for(let q=0;q<gu;q++){const t=i/gv*1.25,f=q/gu*2*PI,x=Math.sin(t)*Math.cos(f),y=Math.sin(t)*Math.sin(f),z=Math.cos(t);d.copy(rt).multiplyScalar(x).addScaledVector(up,y).addScaledVector(ax,z);add(a.copy(C).addScaledVector(d,r*(1+.035*Math.max(0,z-.8)*5*.2)),d,[0,0],h.id[$c(["eye",0],s)],[85,(x*.5+.5)*255,(y*.5+.5)*255,0])}
    for(let i=0;i<gv;i++)for(let q=0;q<gu;q++){const A=base+i*gu+q,G=base+i*gu+(q+1)%gu,H=A+gu,I=G+gu;ix.push(A,H,G,G,H,I)}
    // lid: a half ball round the eyeball that turns down; its colour comes from the skin above the eye
    a.copy(C).addScaledVector(ax,r*.8).addScaledVector(up,e[14]*2.3).addScaledVector(out,e[13]*.3);let m=0,md=9;for(let i=0;i<B.c;i++){const q=(B.p[i*3]-a.x)**2+(B.p[i*3+1]-a.y)**2+(B.p[i*3+2]-a.z)**2;if(q<md&&(l||B.fl[i]>0||h.kind=='hamster')){md=q;m=i}}
    const L0=c,U=[B.uv[m*2],B.uv[m*2+1]],lu=l?7:12,lv=l?2:4;for(let i=0;i<=lv;i++)for(let q=0;q<lu;q++){const t=i/lv*PI/2,f=q/lu*2*PI;d.copy(rt).multiplyScalar(Math.sin(t)*Math.cos(f)).addScaledVector(ax,Math.sin(t)*Math.sin(f)).addScaledVector(up,Math.cos(t));add(a.copy(C).addScaledVector(d,r*1.045),d,U,h.id[$c(["lid",0],s)],[255,i==lv?51:102,0,0])}
    for(let i=0;i<lv;i++)for(let q=0;q<lu;q++){const A=L0+i*lu+q,G=L0+i*lu+(q+1)%lu;ix.push(A,G,A+lu,G,G+lu,A+lu)}}
  const M=h.mouth,fr=V(M[0],M[1],M[2]),cr=V(M[3],M[4],M[5]),ml=fr.distanceTo(cr),mu=V(0,1,0),mz=fr.clone().sub(cr).normalize();
  if(l==0&&(DOG[h.kind]||CAT[h.kind])){const w=h.kind=='dog'?.017*h.h/.5*1:h.kind=='puppy'?.0125:h.kind=='cat'?.0056:.0034,len=ml*(CAT[h.kind]?.62:.80),nu=8,nv=7,b0=c; // tongue: a flat bag lying in the lower jaw
    for(let i=0;i<=nv;i++)for(let q=0;q<nu;q++){const t=i/nv,f=q/nu*2*PI,rr=w*Math.min(1,Math.sqrt(Math.max(0,1-Math.pow(t,6)))*1.02+.02)*(i==nv?.45:1);d.set(Math.cos(f),Math.sin(f)*.9+(Math.abs(Math.cos(f))<.4&&Math.sin(f)>0?-.55:0),0);a.copy(cr).addScaledVector(mz,-ml*.15+len*t*1.05);a.y-=w*.42;a.x+=Math.cos(f)*rr;a.y+=Math.sin(f)*rr*.24;add(a,d.normalize(),[0,0],h.id.tongue,[255,0,0,0])}
    for(let i=0;i<nv;i++)for(let q=0;q<nu;q++){const A=b0+i*nu+q,G=b0+i*nu+(q+1)%nu;ix.push(A,G,A+nu,G,G+nu,A+nu)}
    if(h.teeth)for(const up of[1,-1])for(const x of[1,-1]){const tw=h.teeth*.26,tl=h.teeth*(up>0?.62:.5),X=x*(CAT[h.kind]?.0040*h.h/.245:.0115),f=up>0?.80:.88,t0=c;a.copy(cr).addScaledVector(mz,ml*f*(CAT[h.kind]?.86:.83));for(let i=0;i<=2;i++)for(let q=0;q<5;q++){const g=q/5*2*PI,rr=tw*(1-i/2*.96);d.set(Math.cos(g),0,Math.sin(g));add(b.set(X+d.x*rr,a.y+up*(tl*.12)-up*tl*i/2,a.z+d.z*rr-(up>0?tl*.10*i*i/4:0)),d,[0,0],h.bones.length+(up>0?0:1),[255,153,0,0])}for(let i=0;i<2;i++)for(let q=0;q<5;q++){const A=t0+i*5+q,G=t0+i*5+(q+1)%5;ix.push(A,A+5,G,G,A+5,G+5)}}}
  if(l==0&&!DOG[h.kind]){const N=V(...h.nose),sz=h.hs*(h.kind=='hamster'?.34:h.kind=='rabbit'?.26:CAT[h.kind]?.30:.2);for(const s of[1,-1])for(let i=0;i<7;i++){const r0=i%2,x0=h.hs*(h.kind=='hamster'?.10:.055)+R()*h.hs*.02,y0=-h.hs*(.045+.028*(i%3)),o=V(s*x0,N.y+y0,N.z-h.hs*(.045+.03*(i%2)));a.copy(o);const dir=V(s*(.85+.2*R()),.10+.22*(1-(i%3))+.1*R(),.30-.55*(i/7)).normalize(),W=h.h*.0016,m0=c;for(let j=0;j<=3;j++){const t=j/3;b.copy(o).addScaledVector(dir,sz*t*(.75+.4*R()*0+.05*i));b.y-=sz*.22*t*t;add(b.clone().addScaledVector(mu,W*(1-t*.8)),V(0,1,0),[0,0],h.id.head,[255,204,0,0]);add(b.clone().addScaledVector(mu,-W*(1-t*.8)),V(0,1,0),[0,0],h.id.head,[255,204,0,0])}for(let j=0;j<3;j++){const A=m0+j*2;ix.push(A,A+1,A+2,A+2,A+1,A+3)}}}
  h.solid=ix.length/3;
  if(cards){cards=Math.min(cards,(8980-h.solid)/2|0);const ar=[];let tot=0;for(let t=0;t<B.t;t++){const[x,y,z]=[0,1,2].map(j=>B.ix[t*3+j]),lq=(B.fl[x]+B.fl[y]+B.fl[z])/3;let s=0;if(Math.min(B.fl[x],B.fl[y],B.fl[z])>18){a.fromArray(B.p,x*3);b.fromArray(B.p,y*3).sub(a);d.fromArray(B.p,z*3).sub(a);s=b.cross(d).length()*Math.pow(lq/128,-.6)}tot+=s;ar.push(tot)}
    const N=V(),D=V(),W=V(),acc=new Map();for(let i=0;i<cards;i++){const r=(i+R())/cards*tot;let lo=0,hi=ar.length-1;while(lo<hi){const m=lo+hi>>1;ar[m]<r?lo=m+1:hi=m}let q1=R(),q2=R();if(q1+q2>1){q1=1-q1;q2=1-q2}const bc=[1-q1-q2,q1,q2],id=[0,1,2].map(j=>B.ix[lo*3+j]);a.set(0,0,0);N.set(0,0,0);D.set(0,0,0);let U0=0,V0=0,L=0;acc.clear();
      id.forEach((v,j)=>{const w=bc[j];a.x+=B.p[v*3]*w;a.y+=B.p[v*3+1]*w;a.z+=B.p[v*3+2]*w;N.x+=B.n[v*3]*w;N.y+=B.n[v*3+1]*w;N.z+=B.n[v*3+2]*w;D.x+=B.D[v*3]*w;D.y+=B.D[v*3+1]*w;D.z+=B.D[v*3+2]*w;U0+=B.uv[v*2]*w;V0+=B.uv[v*2+1]*w;L+=B.fl[v]*w;for(let g=0;g<4;g++){const x=B.sw[v*4+g]*w;if(x)acc.set(B.si[v*4+g],(acc.get(B.si[v*4+g])||0)+x)}});
      N.normalize();D.addScaledVector(N,-D.dot(N)).normalize();const w4=[...acc].sort((x,y)=>y[1]-x[1]).slice(0,4);while(w4.length<4)w4.push([0,0]);const ws=w4.reduce((x,y)=>x+y[1],0),wq=w4.map(x=>Math.round(x[1]/ws*255)),bq=w4.map(x=>x[0]);wq[0]+=255-wq.reduce((x,y)=>x+y,0);
      const thin=w4.reduce((x,y)=>x+(/tail|ear|FLf|FRf|p$|m$|jaw/.test(h.bones[y[0]])?y[1]:0),0)/ws,len=(1-.55*thin)*L/255*.1*h.h*(.75+.6*R())*(h.kind=='hamster'?1.5:h.kind=='rabbit'?1.1:h.kind=='kitten'||h.kind=='puppy'?.85:.42),wd=len*(DOG[h.kind]||CAT[h.kind]?1.3-.6*thin:.8),lift=.10+.14*R();W.crossVectors(N,D).normalize();D.addScaledVector(W,(R()-.5)*.5).normalize();const rr=R()*255|0,b0=c;
      for(const[x,y]of[[-1,0],[1,0],[-1,1],[1,1]]){b.copy(a).addScaledVector(W,x*wd*.5).addScaledVector(D,(y-.25)*len).addScaledVector(N,-len*.05+y*len*lift);add(b,N,[U0,V0],bq,[170,y*255,(x*.5+.5)*255,rr],wq)}ix.push(b0,b0+1,b0+2,b0+2,b0+1,b0+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n),3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(u),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(si),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(sw),4,true));g.setAttribute('k',new T.BufferAttribute(new Uint8Array(k.map(x=>cl(Math.round(x),0,255))),4,true));g.setIndex(new T.BufferAttribute(c>65535?new Uint32Array(ix):new Uint16Array(ix),1));
  g.boundingSphere=new T.Sphere(V(0,h.h*.7,0),h.h*2.6);g.boundingBox=new T.Box3(V(-1,-.5,-2).multiplyScalar(h.h),V(1,2,2).multiplyScalar(h.h));return g}
// hairs of a fur card: 11 pointed strands
let hairT;const hairs=()=>{if(hairT)return hairT;const W=128,H=64,a=new Uint8Array(W*H*4),R=rng(5),S=[...Array(17)].map((_,i)=>({x:(i+.5)/17+.04*(R()-.5),l:.55+.45*R(),b:(R()-.5)*.16,s:.7+.3*R()}));for(let y=0;y<H;y++)for(let x=0;x<W;x++){let al=0,sh=.8;const t=y/(H-1),u=x/(W-1);for(const s of S){const w=.036*(1-Math.pow(t/s.l,1.6)),d=Math.abs(u-s.x-s.b*t*t);if(t<s.l&&d<w){const q=Math.min(1,(w-d)*90);if(q>al){al=q;sh=s.s}}}const i=(y*W+x)*4;a[i]=sh*255;a[i+1]=al*255;a[i+2]=0;a[i+3]=255}hairT=new T.DataTexture(a,W,H,T.RGBAFormat);hairT.magFilter=T.LinearFilter;hairT.minFilter=T.LinearMipmapLinearFilter;hairT.generateMipmaps=true;hairT.needsUpdate=true;return hairT};
const mat=(kind,look,l)=>mats[kind+look+'_'+Math.min(l,1)]??=(async()=>{const[C,F]=await Promise.all([pic(kind+'_'+look,1),pic(kind+'_f')]),m=new T.MeshStandardNodeMaterial({roughness:.8,metalness:0,envMapIntensity:.8}),near=l==0,k=attribute('k','vec4'),pt=k.x,uvv=uv(),cx=texture(C,uvv).rgb,coat=mix(vec3(dot(cx,vec3(.3,.59,.11))),cx,.76).mul(vec3(.93,.93,.95)),f=texture(F,uvv),ao=f.r,st=f.g,skin=f.b;
  const eye=step(.2,pt).mul(step(pt,.5)),card=step(.5,pt).mul(step(pt,.8)),sol=step(.9,pt),fres=float(1).sub(abs(dot(normalViewGeometry,positionViewDirection))).toVar(),fur=float(1).sub(skin);
  let col=coat.mul(st.sub(.5).mul(near?.20:.12).add(1)).mul(ao.mul(.55).add(.45)).mul(fres.mul(fres).mul(.30).mul(fur).add(1)),rough=mix(float(kind=='rabbit'||kind=='hamster'?.86:.60).sub(st.sub(.5).mul(.22)),float(.36),skin);
  // eye: iris with fibres, dark ring, pupil (slit for cats), dim white at the corners
  const e=k.yz.mul(2).sub(1),r=length(e),ang=atan(e.y,e.x),cat=CAT[kind],ic=new T.Color(EYES[kind][look]||'#5a3416'),iv=vec3(ic.r,ic.g,ic.b),ri=cat?.86:kind=='rabbit'||kind=='hamster'?.95:.60,wide=eyeLight,px=cat?mix(float(.085),float(.40),wide):float(.24).add(wide.mul(.12)),py=cat?mix(float(.50),float(.46),wide):px,pd=length(vec2(e.x.div(px),e.y.div(py)));
  const fib=sin(ang.mul(37)).mul(sin(ang.mul(23).add(1.7))).mul(.14).add(1),iris=iv.mul(fib).mul(mix(float(.72),float(1.35),smoothstep(ri*.95,ri*.25,r))).mul(cat?1.15:1),ring=smoothstep(ri*.70,ri*1.0,r),shade=smoothstep(.95,.10,e.y).mul(.55).add(.45),wht=vec3(.17,.13,.11).mul(smoothstep(1.02,.7,r)),eyeC=mix(mix(iris,vec3(.012,.009,.008),smoothstep(1.12,.94,pd)),mix(vec3(.02,.014,.012),wht,smoothstep(ri*1.0,ri*1.12,r)),ring).mul(shade).mul(cat?.62:1);
  const solC=select(k.y.lessThan(.1),vec3(.50,.13,.14),select(k.y.lessThan(.3),coat.mul(.22),select(k.y.lessThan(.5),coat.mul(CAT[kind]?.42:.8),select(k.y.lessThan(.7),vec3(.72,.68,.56),vec3(.72,.71,.69)))));
  if(l<2){col=mix(col,eyeC,eye);col=mix(col,solC,sol);rough=mix(rough,float(cat?.2:.1),eye);rough=mix(rough,select(k.y.lessThan(.1),float(.34),float(.6)),sol)}
  if(near){const H=texture(hairs(),vec2(k.z.add(k.w.mul(3.7)),k.y));m.opacityNode=select(card.greaterThan(.5),H.g,float(1));m.alphaTest=.42;m.side=T.DoubleSide;col=mix(col,coat.mul(H.r.mul(.12).add(.89)).mul(k.y.mul(.08).add(.96)).mul(k.w.mul(.05).add(.975)).mul(ao.mul(.5).add(.5)).mul(fres.mul(fres).mul(.30).add(1)),card);
    // the hair picture as a bump: light runs along the strands
    m.normalNode=Fn(()=>{const N=normalViewGeometry.normalize().toVar(),dx=dFdx(uvv),dy=dFdy(uvv),g=step(pt,.1),h0=st,hx=texture(F,uvv.add(dx)).g.sub(h0),hy=texture(F,uvv.add(dy)).g.sub(h0),P=positionView,sx=dFdx(P),sy=dFdy(P),R1=cross(sy,N),R2=cross(N,sx),det=dot(sx,R1).toVar(),sc=float(h_(kind)*.0011).mul(fur).mul(g);const G=sign(det).mul(R1.mul(hx).add(R2.mul(hy))).mul(sc);return normalize(abs(det).mul(N).sub(G))})()}
  else m.normalNode=normalViewGeometry.normalize();
  {const w=wetOf.mul(float(1).sub(eye));col=mix(col,mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.18).mul(.52),w);rough=mix(rough,float(.34).sub(st.sub(.5).mul(.5)),w.mul(.9))}
  m.colorNode=vec4(max(col,0),1);m.roughnessNode=rough;
  const cat2=eye.mul(smoothstep(.12,.05,length(e.sub(vec2(.20,.26))))).mul(.3);if(l<2)m.emissiveNode=vec3(1,.98,.94).mul(cat2).mul(float(1).sub(eyeLight.mul(.85)));
  m.name=$c(["animal ",0],kind);return m})();
const h_=k=>({dog:.5,puppy:.235,cat:.245,kitten:.125,rabbit:.165,hamster:.055})[k];
const shape=k=>shapes[k]??=load(k).then(h=>{h.G=[0,1,2].map(l=>dress(h,l));measure(h);return h}).catch(e=>{delete shapes[k];throw e});
// numbers the movement needs
function measure(h){const P=h.P,I=h.id,E=h.ends,e=i=>V(...E.slice(i*3,i*3+3));h.legs=['FL','FR','HL','HR'].map((n,i)=>{const F=i<2,ids=(F?'sufp':'tsmp').split('').map(c=>I[n+c]),j=ids.map(q=>P[q]),end=e(i);end.y=0;const l={n,F,ids,sd:i%2?-1:1,end,d:j.map((p,q)=>(q<3?j[q+1]:end).clone().sub(p)),L:[]};l.L=l.d.map(v=>v.length());l.u=l.d.map(v=>v.clone().normalize());
    // the lowest points of the paw, seen from the point that touches the ground: they decide how high a turned paw stands
    const bin={},B=h.L[0];for(let k=0;k<B.c;k++){let w=0;for(let j=0;j<4;j++)if(B.si[k*4+j]==ids[3])w+=B.sw[k*4+j];const y=B.p[k*3+1];if(w<150||y>h.h*.10)continue;const z=B.p[k*3+2]-end.z,b=Math.round(z/h.h*22);if(!bin[b]||y<bin[b].y+end.y)bin[b]=V(0,y,z);const c=b+'t';if(!bin[c]||z>bin[c].z)bin[c]=V(0,y,z)}l.sole=Object.values(bin);return l});
  // the neck, for collars
  const a=P[I.neck1].clone().lerp(P[I.neck2],.62),ax=P[I.neck2].clone().sub(P[I.neck1]).normalize(),pz=V(1,0,0).cross(ax).normalize();let xm=0,z0=9,z1=-9;const B=h.L[0],v=V();for(let i=0;i<B.c;i++){v.fromArray(B.p,i*3).sub(a);if(Math.abs(v.dot(ax))<.035*h.h&&Math.abs(v.x)<.4*h.h&&Math.abs(v.dot(pz))<.5*h.h){xm=Math.max(xm,Math.abs(v.x));const z=v.dot(pz);z0=Math.min(z0,z);z1=Math.max(z1,z)}}h.neck={c:a.addScaledVector(pz,(z0+z1)/2),ax,rx:xm,rz:(z1-z0)/2}}
// ------------------------------------------------------------------ poses. Lengths in shoulder heights, angles in radians; pitch + = nose down, yaw + = to the animal's left, roll + = onto its right side
const KEYS='y z pit yaw rol cp cy cr nk ny hd hy hr jaw tng ear flat spl tl tc ty tcy lid nose nw heel body'.split(' '),PK='x y z p f'.split(' ');const NK=KEYS.length;const ix={};KEYS.forEach((k,i)=>ix[k]=i);['a','b','u','d'].forEach((L,j)=>PK.forEach((k,i)=>ix[L+k]=NK+j*5+i));const NP=NK+20; // a front left, b front right, u hind left, d hind right
const POSE={
 idle:{},look:{ear:.5,nk:-.12},
 sit:{y:-.53,z:.16,pit:-.86,cp:-.66,nk:.05,uz:.44,dz:.44,ux:.09,dx:.09,heel:1,tl:-.55,tc:.12},
 lie:{y:-.555,z:.02,pit:-.05,cp:-.02,nk:.0,az:.30,bz:.30,ap:-1.15,bp:-1.15,ax:-.02,bx:-.02,uz:.30,dz:.30,ux:.12,dx:.12,heel:1,tl:-.5,tc:.10},
 rest:{of:'lie',cp:.10,nk:1.22,hd:-.10,z:.0,lid:.35,ear:-.2,az:.42,bz:.42,nose:.05,nw:.6},
 cool:{of:'lie',y:-.60,az:.42,bz:.42,ax:.06,bx:.06,uz:-.98,dz:-.98,ux:.24,dx:.24,up:2.9,dp:2.9,heel:-1,nk:.15,jaw:.42,tng:1,lid:.15},
 // flat on its side: ribs, cheek and lower legs on the floor, the upper legs bent and laid down in front of the lower ones (straight legs in the air look dead)
 side:{y:-.655,rol:1.50,cr:1.41,hr:1.30,body:1,nk:.35,hd:.10,az:.16,ay:.22,ax:-.21,bz:.03,by:.12,bx:-.05,uz:.04,uy:.16,ux:-.24,dz:.18,dy:.05,dx:-.05,ap:.5,bp:.35,af:1,bf:1,uf:1,df:1,lid:1,ear:-.3,tl:-.5,tcy:.05,yaw:0},
 sleep:{y:-.60,z:.0,pit:.0,yaw:-.95,rol:.30,cp:.06,cy:1.05,cr:.12,nk:1.05,ny:1.55,hd:.10,hy:.85,hr:.12,az:-.26,bz:-.22,ax:.10,bx:-.30,ap:1.3,bp:-1.1,uz:.42,dz:.44,ux:.20,dx:.02,heel:1,lid:1,ear:-.35,tl:-.62,ty:.85,tcy:.36,tc:.0},
 loaf:{y:-.57,z:.02,pit:-.02,cp:-.04,nk:.12,az:.13,bz:.13,ap:1.75,bp:1.75,ax:-.05,bx:-.05,uz:.34,dz:.34,ux:.04,dx:.04,heel:1,lid:.45,tl:-.62,ty:.75,tcy:.34},
 pant:{jaw:.42,tng:1,nk:-.05,ear:-.2},
 eat:{y:-.10,pit:.03,cp:.34,nk:.95,hd:.36,nose:.02,nw:1,ax:.05,bx:.05,az:.14,bz:.02,ear:-.15,tl:-.15},
 sniff:{y:-.08,pit:.02,cp:.28,nk:.92,hd:.22,nose:.07,nw:1,ear:.35},
 crouch:{y:-.28,cp:.10,nk:.35,hd:-.25,ear:.1,flat:.4,tl:-.5},
 creep:{y:-.36,pit:.02,cp:.10,nk:.62,hd:-.50,ear:.7,tl:-.55,tc:.06},squeeze:{y:-.45,cp:.05,nk:.95,hd:-.25,flat:.6,tl:-.6},
 hiss:{y:-.08,sp:0,pit:.10,cp:.34,nk:.10,hd:-.10,jaw:.62,flat:1,tl:.2,tc:.25},
 stiff:{y:.02,nk:-.20,hd:.10,ear:.8,tl:.75,tc:.16},cower:{y:-.26,pit:.18,cp:-.02,nk:.75,hd:.15,flat:.9,tl:-1.25,tc:-.12,az:.03,bz:.03},
 bow:{y:.0,z:-.08,pit:.42,cp:.46,nk:-.25,hd:-.25,az:.40,bz:.40,ap:-1.05,bp:-1.05,ear:.4,tl:.55,tc:.22,jaw:.25},
 beg:{y:-.46,z:.10,pit:-1.18,cp:-1.12,nk:-.30,hd:.05,uz:.34,dz:.34,heel:1,af:1,bf:1,body:0,ay:.62,by:.62,az:.12,bz:.12,ap:1.5,bp:1.5,ax:-.05,bx:-.05,ear:.6,tl:-.55},
 petted:{nk:-.18,hd:-.10,flat:.25,lid:.55,tl:.2},rub:{y:-.03,nk:.18,hr:-.42,hy:-.35,ny:-.2,cy:-.12,rol:-.07,cr:-.16,lid:.6,tl:1.15,tc:.10},
 knead:{y:-.06,nk:.30,hd:.15,lid:.6,tl:.3},growl:{y:-.05,cp:.10,nk:.42,hd:-.12,jaw:.16,flat:.45,tl:.35},annoyed:{flat:.65,nk:.05,tl:-.35},
 stretch:{y:-.02,z:-.16,pit:.40,cp:.50,nk:-.42,hd:-.30,az:.50,bz:.50,ap:-1.0,bp:-1.0,tl:.7,tc:.15,lid:.55,jaw:.35}};
const ALIAS={gulp:'eat',drink:'eat',bark:'idle',meow:'idle',wag:'idle',shake:'idle',scratch:'sit',groom:'sit',groom2:'sit',jump:'crouch',pounce:'crouch'};
const zero=()=>new Float32Array(NP);
function poseOf(n,kind){const o=POSE[n]||POSE[ALIAS[n]]||{},p={...(o.of?POSE[o.of]:0),...o};
  if(CAT[kind]){if(n=='sit'||ALIAS[n]=='sit')Object.assign(p,{y:-.52,z:.20,pit:-.88,cp:-.60,uz:.56,dz:.56,ux:.02,dx:.02,az:-.04,bz:-.04,tl:-.80,ty:.85,tcy:.46,tc:.02});if(n=='sleep')Object.assign(p,{yaw:-1.05,cy:1.05,ny:1.65,hy:.75,ty:1.0,tcy:.42});if(n=='lie'||n=='rest')Object.assign(p,{y:-.56,ty:.5,tcy:.25});if(n=='bow')Object.assign(p,POSE.stretch);if(n=='hiss')Object.assign(p,{y:.05,tl:1.1,tc:.10});if(n=='idle'||n=='look')p.tl=(p.tl||0)}
  if(DOG[kind]&&n=='loaf')return poseOf('lie',kind);
  const lift={puppy:{lie:.08,rest:.08,sleep:.11,side:.09,cool:.06},kitten:{loaf:.12,lie:.12,rest:.12,sleep:.14,side:.11,cool:.1},cat:{loaf:.035,lie:.035,rest:.035,sleep:.06,side:.055},dog:{sleep:.01}}[kind]?.[n];if(lift)p.y+=lift;
  if(kind=='rabbit'||kind=='hamster'){const lowp={sit:'idle',lie:'idle',rest:'idle',loaf:'idle',sleep:'idle',side:'idle',cool:'idle',crouch:'idle',squeeze:'idle',stiff:'idle',bow:'idle',scratch:'idle',groom:'beg',groom2:'idle',creep:'idle',hiss:'idle',cower:'idle',stretch:'idle',knead:'idle'}[n],q={...(lowp=='beg'?0:lowp?{}:p)};
    if(['sleep','rest','lie','loaf','side','crouch','cower'].includes(n))Object.assign(q,{y:kind=='rabbit'?-.035:-.02,nk:kind=='rabbit'?.22:.10,flat:kind=='rabbit'?.75:.3,lid:n=='sleep'||n=='side'?1:n=='rest'?.4:0});
    if(n=='beg'||n=='groom')Object.assign(q,kind=='rabbit'?{y:.05,z:-.10,pit:-.62,cp:-.95,nk:-.75,hd:-.10,af:1,bf:1,ay:.62,by:.62,az:-.12,bz:-.12,ap:1.2,bp:1.2}:{y:.10,z:-.18,pit:-.75,cp:-1.0,nk:-.75,hd:-.15,af:1,bf:1,ay:.62,by:.62,az:.10,bz:.10,ax:-.16,bx:-.16,ap:.9,bp:.9});
    if(n=='eat'||n=='sniff'||n=='drink'||n=='gulp')Object.assign(q,{y:0,cp:.08,nk:kind=='rabbit'?.62:.25,hd:.25,nw:kind=='rabbit'?.8:0,nose:.05,ax:0,bx:0,az:0,bz:0});delete q.heel;return q}
  return p}
const cache={},target=(n,k)=>cache[n+k]??=(()=>{const a=zero(),p=poseOf(n,k);for(const q in p)if(q in ix)a[ix[q]]=p[q];return a})();
// ------------------------------------------------------------------ gaits
const G=9.81;
// Step length and time on the ground come from measured animals, carried over to our size with s=v/sqrt(g*h) (r4/real.mjs compares them again):
// dog: Maes 2008, J Exp Biol 211:138 (stride .489+.297v, ground part .652-.210 ln v, 61 cm high). cat: Verdugo 2013, BMC Vet Res 9:129 (.62 m/s: 47 cm, 60 % front, 55 % hind), Goslow 1973 (63, 43, 22 % at .68, 1.62, 7.34 m/s).
// hamster: Hampton 2011, doi 10.1155/2011/235354 (16 cm/s: 8.0 cm, 72 %). rabbit: only the time on the ground is known (.40 s), step length is our guess.
const LAW={dog:[.80,1.19,1.19,.464,.012,.95,.17,.10],cat:[1.0,2.1,1.5,.405,.023,1.02,.22,.18],rabbit:[1.0,1.5,1.5,.46,0,.78,0,.28],hamster:[.62,1.35,1.35,.44,0,.60,.25]};LAW.puppy=[.72,1.1,1.1,.464,.012,.74,.17,.08];LAW.kitten=[.95,1.9,1.5,.405,.023,.95,.22,.12]; // stride/h: a+b*s, slope c above s=.5; ground part d-.21 ln s, +-e front/hind; longest way of a planted paw/h; fore after hind on one side when walking; how much shorter that way is in a run
function gaitOf(kind,h,v){const s=Math.abs(v)/Math.sqrt(G*h),L=LAW[kind],hopper=kind=='rabbit',tiny=kind=='hamster',fr=(L[0]+L[1]*Math.min(s,.5)+L[2]*Math.max(0,s-.5))*(v<0?.7:1),tr=tiny?1:ss(.50,.64,s),ga=hopper?1:tiny?0:ss(1.35,1.62,s);
  const duty=Math.min(cl(L[3]-.21*Math.log(s+.01),.17,.74),(L[5]-(L[7]||0)*ss(.35,1.4,s))/fr),m=(a,b,c)=>a+(b-a)*tr+(c-(a+(b-a)*tr))*ga;
  return{reach:L[5]*.56,f:Math.abs(v)/(fr*h),duty,dF:duty+L[4],dH:duty-L[4],off:hopper?[.42,.50,0,.02]:[m(L[6],.5,.46),m(L[6]+.5,1,.60),m(0,0,0),m(.5,.5,.12)],tr,ga,s}}
const M4=new T.Matrix4(),t1=V(),t2=V(),t3=V(),t4=V(),t5=V(),q1=Q(),q2=Q(),q3=Q(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),eu=new T.Euler(0,0,0,'YXZ');
const turn=(q,p,y,r)=>q.setFromEuler(eu.set(p,y,r,'YXZ'));
let count=0;
export async function makeAnimal({kind='dog',look=0,size=1,collar=0,seed=0,tail,ears,eartip}={}){if(!LOOKS[kind])kind='dog';look=((look|0)%LOOKS[kind].length+LOOKS[kind].length)%LOOKS[kind].length;const h=await shape(kind),ms=await Promise.all([mat(kind,look,0),mat(kind,look,1)]),R=rng((seed||look*131+(count++)*977+kind.length*17)|0),H=h.h,I=h.id,nb=h.bones.length,P=h.P,par=h.par;
  const root=new T.Group(),inner=new T.Group();root.name='animal';root.add(inner);root.scale.setScalar(size);const bones=h.bones.map((n,i)=>{const b=new T.Bone();b.name=n;return b});bones.forEach((b,i)=>{const p=par[i];b.position.copy(P[i]);});for(let i=0;i<2;i++){const b=new T.Bone();b.name=$c(["gum",0],i);bones.push(b)}bones.forEach(b=>inner.add(b));inner.updateMatrixWorld(true);
  const sk=new T.Skeleton(bones,[...P,P[I.jaw],P[I.jaw]].map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))),mesh=h.G.map((g,l)=>{const m=new T.SkinnedMesh(g,ms[l?1:0]);m.bind(sk,new T.Matrix4());m.boundingSphere=g.boundingSphere;m.boundingBox=g.boundingBox;m.castShadow=l<2;m.receiveShadow=true;m.visible=false;m.raycast=()=>{};inner.add(m);return m});
  let ring=null;if(collar){const N=h.neck,g=new T.TorusGeometry(1,.075,6,28).rotateX(PI/2);g.scale(N.rx*1.05,H*.13,N.rz*1.06);ring=new T.Mesh(g,new T.MeshStandardMaterial({color:collar===1||collar===true?'#8e1f1c':collar,roughness:.55}));q1.setFromUnitVectors(Y,N.ax);ring.quaternion.copy(q1);ring.position.copy(N.c).sub(P[I.neck1]);ring.castShadow=true;bones[I.neck1].add(ring)}
  // this one animal: how the ears hang, the tail, small differences of shape
  const fold=DOG[kind]?(ears??(kind=='puppy'?0:[1.55,.05,1.7,.1,1.2,.9,1.6][look]))*(kind=='dog'?1:0):0,tk=tail??(CAT[kind]?['normal','normal','kink','short','normal','kink','bob','short'][(look*3+(R()*3|0))%8]:'normal'),curl=DOG[kind]?(kind=='dog'?[.42,.20,.30,.52,.38,.18,.46][look]:.16):0,tlift=DOG[kind]?(kind=='dog'?.55:.15):0,cut={short:3,bob:2}[tk]||0,tip=CAT[kind]&&kind=='cat'&&(eartip??R()<.3)?(eartip==='R'?'R':'L'):'',waist=kind=='dog'?[.95,.86]:[1,1];
  const cur=zero(),osc=zero(),legs=h.legs.map((l,i)=>({...l,w:V(),from:V(),to:V(),pos:V(),step:-1,dur:.2,air:0,pit:0,ph:0,y:0,plant:true,flex:0})),Gq=h.bones.map(Q),Gp=h.bones.map(()=>V());
  const mood={ears:0,tail:0,tense:0},mc={ears:0,tail:0,tense:0};let act='idle',at=0,t=R()*50,phase=R(),blink=1+R()*3,bl=0,slow=0,twL=0,twR=0,twT=1,eyeT=null,eyeP=V(),ly=0,lp=0,gx=0,gy=0,gT=0,hearT=0,hearP=V(),wag=0,tlag=0,yawV=0,py=0,noseK=0,first=true,acc=0,vis=-1,tiltT=0,tilt=0,spd=0,mouth=0,hop=null,lastP=V(),wx=0,wy=0,wT=0,leapV=0,gw=0;
  const A={root,kind,look,name:LOOKS[kind][look],h:H*size,size,collar,act,speed:0,mood,tailKind:tk,bones:h.id,skeleton:sk,ground:null,leap:0,set wet(v){for(const m of mesh)m.userData.wet=v},
   set(a){if(!ACTS.includes(a))a='idle';if(a==act)return;act=A.act=a;at=0},lookAt(v){if(v)(eyeT??=V()).copy(v);else eyeT=null},hear(v){hearP.copy(v);hearT=1.5},tilt(p){tiltT=p},blink(s){bl=1;slow=s?1:0},mouth(v){mouth=v},hop(height=1,dist=.6,sec=.55){hop={t:0,h:height,d:dist,s:sec,pre:height>.1?.22:.14}},
   dispose(){root.removeFromParent();ring?.geometry.dispose();ring?.material.dispose();sk.dispose?.()},
   tick(dt,near=0){dt=Math.min(dt,.1);A.leap=0;const lv=near>70?3:near>22?2:near>NEAR_?1:0;if(lv!=vis){vis=lv;mesh.forEach((m,i)=>m.visible=i==lv);if(ring)ring.visible=lv<2;root.visible=lv<3}if(lv==3){first=true;return 0}acc+=dt;if(lv==2&&acc<.05)return 0;if(lv==1&&acc<.02)return 0;const d=acc;acc=0;move(d,lv);return A.leap}};
  const place=()=>{root.updateWorldMatrix(true,false)};
  function move(dt,lv){t+=dt;at+=dt;place();const W=root.matrixWorld,k=s=>1-Math.exp(-dt/s),v=A.speed;spd+=(v-spd)*k(.10);if(Math.abs(v)<.01&&Math.abs(spd)<.02)spd=0;
    const go=Math.abs(spd)>.03,walkAct=go&&!['creep','squeeze','sniff','bark','growl','stiff','cower','rub','pant','wag','look','hiss','annoyed'].includes(act)?'idle':act;
    const T_=target(walkAct,kind);osc.fill(0);
    // ---- gait
    const g=gaitOf(kind,H*size,spd),s=g.s,low=go?1:0;gw+=((go?1:0)-gw)*k(.08);if(go)phase=(phase+Math.sign(spd)*0+g.f*dt)%1;const c1=Math.cos(2*PI*phase),s1=Math.sin(2*PI*phase),c2=Math.cos(4*PI*phase),s2=Math.sin(4*PI*phase),o=(n,x)=>osc[ix[n]]+=x;
    const resting=!go&&['sit','lie','rest','side','sleep','cool','loaf'].includes(act),hopk=kind=='rabbit';
    if(gw>.01&&!hopk){const w1=(1-g.tr)*(1-g.ga),t1_=g.tr*(1-g.ga),ga=g.ga;o('y',gw*(-.015-.02*g.tr-.04*ga+w1*.012*c2+t1_*.030*Math.cos(4*PI*(phase-g.duty*.5+.5))+ga*.055*Math.cos(2*PI*(phase-.80))));o('pit',gw*(w1*.018*s2+ga*(.13*Math.sin(2*PI*(phase-.22)))));o('cp',gw*(w1*-.018*s2+ga*(-.12*Math.sin(2*PI*(phase-.10)))));o('yaw',gw*w1*.055*s1);o('cy',-gw*w1*.05*s1);o('rol',gw*(w1*.03*c1));o('cr',-gw*w1*.03*c1);o('nk',gw*(w1*.035*c2+.10*g.tr+.32*ga+.05));o('hd',gw*(-.03*w1*c2-.10*g.tr-.25*ga));if(CAT[kind])o('nk',gw*.22);
      o('tl',gw*(CAT[kind]?.15*(1-ga):.0)-ga*.1);if(DOG[kind]&&s>.6&&act=='idle')o('jaw',gw*.16*ss(.6,1.2,s))}
    if(gw>.01&&hopk){const a=Math.sin(2*PI*(phase-.62));o('pit',gw*(.30*a*ss(.05,.5,s)+.06*a));o('cp',gw*-.14*a);o('y',gw*((.05+.22*ss(.1,1,s))*Math.max(0,Math.cos(2*PI*(phase-.82)))+.16*Math.max(0,-a)*(.3+.7*ss(.05,.5,s))));o('nk',-gw*.12*a);o('flat',gw*.3*ss(.4,1.2,s))}
    // ---- what the act does on top
    const br=resting?(act=='sleep'||act=='side'?1.5:2.2):2.6,pan=T_[ix.tng]>.5&&!go||act=='pant'||(DOG[kind]&&s>1.1),bs=(pan?.028*Math.sin(t*2*PI*4.2):.020*Math.sin(t*br))*(kind=='hamster'?2.4:1)*(kind=='hamster'?Math.sin(t*14)*.4+1:1);
    if(pan){o('jaw',.05*Math.sin(t*2*PI*4.2));o('hd',.012*Math.sin(t*2*PI*4.2))}
    const loop=(p)=>(at%p)/p,lick=(f)=>Math.max(0,Math.sin(t*2*PI*f));
    if(!go)switch(act){
     case'idle':case'look':case'wag':case'stiff':{if((wT-=dt)<0){wT=3+R()*5;wx=(R()-.5)*.05;wy=(R()-.5)*.04}o('z',wx);o('rol',wy*.6);o('cr',wy*.4);break}
     case'eat':case'gulp':case'drink':{const f=act=='gulp'?3.4:act=='drink'?3.2:2.1,c=lick(f),ch=act=='drink'?0:Math.sin(t*.9)>.55?1:0;o('jaw',act=='drink'?.10+.05*c:.22*c);o('hd',.05*c*(act=='gulp'?2:1)+(act=='gulp'?.10*Math.sin(t*2*PI*1.1):.03*Math.sin(t*1.7)));o('hy',(act=='gulp'?.12:.06)*Math.sin(t*1.3));if(act=='drink')o('tng',.9*lick(f));if(ch&&act=='eat'&&!hopk){o('nk',-.10);osc[ix.nose]+=.10}break}
     case'sniff':o('hy',.32*Math.sin(t*1.1)+.1*Math.sin(t*2.7));o('ny',.18*Math.sin(t*1.1));o('hd',.03*Math.sin(t*2*PI*4));break;
     case'scratch':{const w=.5+.5*Math.sin(t*1.1),f=Math.sin(t*2*PI*5.5),on=at%5<3.6?1:0;if(hopk||kind=='hamster'){o('hr',.4);o('hy',.3+.06*f);break}o('hr',on*.55+.05*f*on);o('hy',on*.45);o('hd',on*.12);o('cr',on*.16);o('rol',on*.24);o('df',on);o('lid',on*.5);o('nk',on*.35);break}
     case'groom':{if(hopk||kind=='hamster'){const f=Math.sin(t*2*PI*3);o('ay',.10*f+.08);o('by',.10*f+.08);o('hd',.25+.10*f);o('lid',.6);break}const c=loop(1.5),r=Math.sin(c*2*PI),wash=at%6>2.2;o('nk',.34);o('hd',.38+(wash?.10*r:.05*lick(2.2)));o('hy',-.20);o('hr',wash?-.28:-.05);o('lid',.72);o('bf',1);o('by',wash?.86+.13*r:.70);o('bz',wash?.20-.05*r:.26);o('bx',-.12+(wash?.05*r:0));o('bp',wash?1.3:.95);o('tng',wash?0:.8*lick(2.2));o('jaw',wash?.02:.16);break}
     case'groom2':{const c=lick(1.7);o('ny',1.05);o('hy',1.05);o('cy',.42);o('nk',.55+.05*c);o('hd',.55+.16*c);o('hr',.35);o('lid',.75);o('tng',.8*c);o('jaw',.15);if(hopk||kind=='hamster')o('cy',-.2);break}
     case'shake':{const w=ss(0,.15,at)*ss(1.5,.9,at),f=(q)=>Math.sin(t*2*PI*5.2-q);o('hr',w*.62*f(0));o('cr',w*.34*f(1.1));o('rol',w*.24*f(2.2));o('ty',w*.7*f(3.2));o('spl',w*.7*Math.abs(f(.5)));o('lid',w*.9);if(at>1.6)A.set('idle');break}
     case'bark':{const c=at%.75,b=ss(0,.05,c)*ss(.20,.10,c)+ss(.28,.33,c)*ss(.48,.38,c);o('jaw',.62*b);o('hd',-.22*b);o('nk',-.10*b-.08);o('cp',-.06*b);o('y',.012*b);o('ear',.5);o('tl',.25);if(b>.1&&b<.9)o('z',.02*b);break}
     case'meow':{const c=at%3.2,b=ss(0,.16,c)*ss(.85,.55,c);o('jaw',.48*b);o('hd',-.22*b);o('nk',-.12*b);o('lid',.25*b);break}
     case'growl':case'hiss':o('hd',.012*Math.sin(t*31));break;
     case'jump':{const c=at%1.6;if(!hop&&c<dt*1.5)A.hop(1.2*H*size,0,.42);break}
     case'pounce':{if(at<1.0){o('y',-.10);o('rol',.05*Math.sin(t*2*PI*2.6));o('ty',.25*Math.sin(t*2*PI*1.6));o('ear',.8);o('nk',.2)}else if(!hop&&at<1.1)A.hop(1.8*H*size,3.2*H*size,.42);else if(at>2.2)A.set('idle');break}
     case'petted':o('hr',.10*Math.sin(t*1.3));o('nk',.05*Math.sin(t*1.7));if(DOG[kind]){wag=1}break;
     case'rub':{const r=Math.sin(t*1.4);o('hr',.18*r);o('cy',.10*r);o('rol',-.05*r);break}
     case'knead':{const r=Math.sin(t*2*PI*.8);o('ay',.10*Math.max(0,r));o('by',.10*Math.max(0,-r));o('af',r>0?1:0);o('bf',r<0?1:0);o('cr',.03*r);break}
     case'stretch':{const w=ss(0,.7,at)*ss(3.2,2.5,at);for(let i=0;i<NP;i++)osc[i]-=T_[i]*(1-w);o('jaw',.35*w*ss(.8,1.4,at)*ss(2.6,2,at));if(at>3.3)A.set('idle');break}
     case'bow':wag=1;o('hr',.12*Math.sin(t*3));break;
     case'side':case'sleep':{const tw=Math.sin(t*.23+look)>.72?Math.sin(t*2*PI*6)*Math.sin(t*5.1):0;o('ap',.12*tw);o('dz',.02*tw);o('bz',.015*tw);o('ear',.2*tw);if(act=='side'&&DOG[kind])o('jaw',.03);break}}
    if(act=='wag'||act=='petted'&&DOG[kind])wag=1;wag+=((act=='wag'||act=='bow'||(act=='petted'&&DOG[kind])?1:0)-wag)*k(.25);
    if(act=='annoyed'||mc.tail<-.6&&CAT[kind]&&!go){const b=Math.sin(t*2*PI*.9);o('ty',.55*Math.sign(b)*Math.pow(Math.abs(b),.5));o('tcy',.12*Math.sin(t*2*PI*.9-1))}
    if(mouth)o('jaw',mouth*.55);
    // ---- mood of the caller
    for(const m in mc)mc[m]+=((mood[m]||0)-mc[m])*k(.18);if(mc.ears>0)o('ear',mc.ears*.8);else o('flat',-mc.ears);o('tl',mc.tail>0?mc.tail*(DOG[kind]?.7:1.0):mc.tail*(DOG[kind]?1.15:.5));if(mc.tail<-.3&&DOG[kind])o('tc',.4*mc.tail);if(!resting){o('y',mc.tense>0?mc.tense*.025:mc.tense*.10);o('nk',-mc.tense*.14)}
    // ---- smooth to the wanted pose (0.3 s)
    const kp=first?1:k(resting||cur[ix.y]<-.2?.15:.10);for(let i=0;i<NP;i++)cur[i]+=(T_[i]-cur[i])*kp;const q=(n)=>cur[ix[n]]+osc[ix[n]],qi=i=>cur[i]+osc[i];
    // ---- jumping by hand of the caller
    let fy=0,fp=0,air=0,hz=0;if(hop){hop.t+=dt;const a=hop.t,p0=hop.pre,f=(a-p0)/hop.s;if(a<p0){const w=ss(0,p0,a);fy=-.24*w;fp=(hop.h>.1?-.10:.12)*w}else if(f<1){air=ss(0,.12,f)*ss(1.02,.90,f);fp=hop.h>=0?-.55*Math.cos(PI*f)*ss(0,.1,f)*(hop.h>.1?1:.6)+.0:.45*ss(0,.35,f);fp=cl(fp,-.75,.6);if(act=='pounce'||act=='jump'){A.leap=hop.d*dt/hop.s;fy=(hop.h/size)*4*f*(1-f)/(H)*(act=='jump'||act=='pounce'?.55:0)*.9}}else{const w=ss(0,.08,a-p0-hop.s)*ss(.38,.10,a-p0-hop.s);fy=-.22*w;fp=.10*w;if(a>p0+hop.s+.4)hop=null}if(hop)hz=ss(p0,p0+hop.s,hop.t)}
    // ---- spine
    tilt+=(tiltT-tilt)*k(.15);const yr=root.rotation.y;let dy=yr-py;dy-=Math.round(dy/(2*PI))*2*PI;if(first)dy=0;py=yr;yawV+=((dt>0?dy/dt:0)-yawV)*k(.12);const bend=cl(yawV*.10,-.35,.35);
    const S1=I.spine1,S2=I.spine2,CH=I.chest,RT=I.root,pit=q('pit')+fp-tilt,cp=q('cp')+fp*.8-tilt,yaw=q('yaw')-bend*.5,cy=q('cy')+bend*.5,rol=q('rol')-cl(spd*yawV*.03,-.12,.12),cr=q('cr')-cl(spd*yawV*.03,-.12,.12);
    turn(Gq[RT],pit,yaw,rol);turn(Gq[CH],cp,cy,cr);Gq[S1].copy(Gq[RT]).slerp(Gq[CH],.30);Gq[S2].copy(Gq[RT]).slerp(Gq[CH],.68);
    const off=(i,p)=>Gp[i].copy(P[i]).sub(P[p]).applyQuaternion(Gq[p]).add(Gp[p]);Gp[RT].copy(P[RT]);Gp[RT].y+=(q('y')+fy)*H;Gp[RT].z+=q('z')*H;
    // ground under the paws and the body: slope, or the caller's own ground function
    off(S1,RT);off(S2,S1);off(CH,S2);
    // ---- paws
    const inv=M4.copy(W).invert(),wy0=W.elements[13],Tc=go&&g.f>0?1/g.f:1,bodyS=cl(q('body'),0,1);if(first||lastP.distanceToSquared(t1.setFromMatrixPosition(W))>H*H*9*size*size)legs.forEach((l,i)=>{l.step=-1;t2.copy(l.end);t2.x+=qi(NK+i*5)*l.sd*H;t2.z+=qi(NK+i*5+2)*H;l.w.copy(t2.applyMatrix4(W))});lastP.setFromMatrixPosition(W);
    const gy_=(x,z)=>A.ground?A.ground(x,z):null;let airborne=0;for(const l of legs)if(l.step>=0)airborne++;
    let drop=0;legs.forEach((l,i)=>{const b=NK+i*5,mx=l.end.x+qi(b)*l.sd*H,mz=l.end.z+qi(b+2)*H+(go?H*(l.F?.02:-.02)*0:0),my=qi(b+1)*H,free=Math.max(cl(qi(b+4),0,1),air);t1.set(mx,0,mz).applyMatrix4(W);let lift=0,pw=0,sp=-1;
      if(go){let ph=(phase-g.off[i])%1;if(ph<0)ph+=1;const du=l.F?g.dF:g.dH,wrap=ph<l.ph-.5;l.ph=ph;if(l.plant){t2.set(0,0,1).transformDirection(W);if(ph<.88&&(ph>=du||ph>.12&&((t1.x-l.w.x)*t2.x+(t1.z-l.w.z)*t2.z)*Math.sign(spd)>g.reach*H*size)){l.lift=ph;l.up=true}}else if(wrap)l.up=false;const st=!l.up;if(st){if(!l.plant){l.plant=true;l.w.copy(l.pos)}l.step=-1;pw=ss(.62,1,ph/du)*(l.F?.42:.30)*(.5+.5*ss(.1,.8,s))*(spd<0?0:1)}else{const x=(ph-l.lift)/(1-l.lift);if(l.plant){l.plant=false;l.from.copy(l.w)}sp=x;const ahead=du*Tc*(l.F?.45:.5)+(1-ph)*Tc; // where the body will be, plus half a stance
          t2.set(0,0,1).transformDirection(W).multiplyScalar(spd*(ahead)*1);l.to.copy(t1).add(t2);const e=x*x*(3-2*x)*.75+x*.25;l.w.lerpVectors(l.from,l.to,e);const cw=hopk?.10+.12*s:.085+.10*g.tr+.12*g.ga;lift=(CAT[kind]?.9:1)*(l.F?1:1-.55*g.ga*(hopk?0:1))*cw*H*Math.pow(Math.sin(PI*Math.pow(x,.80)),1.15);pw=(l.F?1.25:.75)*(.55+.45*ss(.1,.8,s))*Math.sin(PI*Math.min(1,x*1.12))*(x<.89?1:0)-(l.F?.10:.05)*ss(.75,.95,x)*(1-ss(.95,1,x));if(hopk&&!l.F)pw*=.4}}
      else{l.plant=true;l.up=false;const dist=Math.hypot(t1.x-l.w.x,t1.z-l.w.z)/(H*size);if(l.step<0){if(dist>.045&&airborne<2&&(dist>.12||i!=lastLeg)){l.step=0;lastLeg=i;l.from.copy(l.w);l.dur=cl(.15+.10*dist,.15,.26);airborne++}}if(l.step>=0){l.step+=dt/l.dur;const x=Math.min(1,l.step),e=x*x*(3-2*x);l.w.lerpVectors(l.from,t1,e);lift=Math.sin(PI*x)*H*.07;pw=Math.sin(PI*x)*(l.F?.6:.3);if(x>=1)l.step=-1}}
      // height of the ground there
      t2.copy(l.w);const gr=gy_(l.w.x,l.w.z);t2.y=gr==null?wy0:gr;t2.applyMatrix4(inv);if(gr==null)t2.y=Math.tan(tilt)*t2.z;const gh=t2.y;l.gh=gh;l.pos.copy(l.w);t2.y+=lift+(1-bodyS)*my*(free>0?1:0);
      if(free>0){t3.set(mx,my,mz);if(air>.01){t3.z+=H*(l.F?.10+.25*(1-hz)*1-.05:-.30*(1-hz)+.18*hz)*air;t3.y+=H*(l.F?.30:.12-.06*hz)*air}if(act=='scratch'&&!l.F&&!go){t3.copy(Gp[I.head]);const f=Math.sin(t*2*PI*5.5);t3.x+=l.sd*H*.17;t3.y+=H*(.02+.05*f);t3.z+=H*(-.02+.04*f)}if(bodyS>0){t4.copy(l.end);t4.x+=qi(b)*l.sd*H;t4.y+=my;t4.z+=qi(b+2)*H;t4.sub(P[l.F?CH:RT]).applyQuaternion(Gq[l.F?CH:RT]).add(Gp[l.F?CH:RT]);t3.lerp(t4,bodyS)}t2.lerp(t3,free)}
      l.t=l.t||V();l.t.copy(t2);l.pit=qi(b+3)*(go?0:1)+pw+air*(l.F?.5:.3);l.free=free});
    // carried by the legs: if a planted leg is too short the body comes down
    const heel=q('heel');drop=0;for(const l of legs){if(l.free>.5||heel&&!l.F)continue;const p=l.F?CH:RT;off(l.ids[0],p);let top=Gp[l.ids[0]];if(l.F){const sw=blade(l);t3.copy(l.d[0]).applyAxisAngle(X,-sw).applyQuaternion(Gq[p]).add(top);top=t3}const dx=Math.hypot(l.t.x-top.x,l.t.z-top.z),mxr=l.F?l.L[1]+l.L[2]+l.L[3]*.97:l.L[0]+l.L[1]+l.L[2]*.97+l.L[3]*.55,hh=Math.sqrt(Math.max(.02*H*H,mxr*mxr*.99-dx*dx));drop=Math.max(drop,(top.y-l.t.y)-hh)}
    drop=Math.min(drop,H*.45);sag=first?drop:drop>sag?sag+(drop-sag)*k(.03):sag+(drop-sag)*k(go?.30:.12);if(sag>1e-5)for(const i of[RT,S1,S2,CH])Gp[i].y-=sag;
    for(const l of legs)l.F?front(l,CH):hind(l,RT,heel);
    // ---- neck and head: look, steady, nose to the bowl
    const N1=I.neck1,N2=I.neck2,HD=I.head;off(N1,CH);let ty=0,tp=0,lw=0;const awake=q('lid')<.8&&act!='side'&&act!='sleep';if(eyeT&&awake&&!['eat','gulp','drink','groom','groom2','sniff','scratch','shake'].includes(act)){t1.copy(eyeT).applyMatrix4(inv).sub(t2.copy(Gp[N1]).add(t3.set(0,.25*H,.3*H)));ty=cl(Math.atan2(t1.x,t1.z),-1.5,1.5);tp=cl(-Math.atan2(t1.y,Math.hypot(t1.x,t1.z)),-.8,.7);lw=1}else if(awake){if((gT-=dt)<0){gT=1.2+R()*3.6;gx=(R()-.5)*(go?.35:1.1);gy=(R()-.45)*.28}ty=gx;tp=gy;lw=go?.4:.7}
    const lk=k(Math.abs(ty*lw-ly)>.25?.10:.20);ly+=(ty*lw-ly)*lk;lp+=(tp*lw-lp)*lk;
    const nw=cur[ix.nw];if(nw>.05){const e=(nosePos(t5).y-(q('nose')*H+Math.tan(tilt)*t5.z))/H;noseK=cl(noseK+e*dt*9,-.9,1.5)}else noseK*=1-k(.12);
    const nk=q('nk')+noseK*nw,hd=q('hd')+Math.max(0,noseK)*nw*.12;const up=cl(-cp*.18,-.2,.2);turn(q1,nk*.80+lp*.25+up+(cp-0)*.12,cy*.7+q('ny')*.5+ly*.28,cr*.8+q('hr')*.2);Gq[N1].copy(q1);turn(Gq[N2],nk+lp*.45,cy*.45+q('ny')+ly*.52,cr*.55+q('hr')*.5);turn(Gq[HD],Math.min(hd+(nk-noseK*nw)*.42,1.25)+lp,cy*.25+q('ny')*1+q('hy')+ly,q('hr')+cr*.2);off(N2,N1);off(HD,N2);
    // ---- face
    const J=I.jaw,put=(i,p,y,r)=>{turn(q1,p,y,r);Gq[i].copy(Gq[par[i]]).multiply(q1);off(i,par[i])};put(J,Math.max(0,q('jaw'))-shut*(1-ss(0,.08,q('jaw'))),0,0);const tg=q('tng');off(I.tongue,J);turn(q1,-Math.max(0,q('jaw'))*.45-.10*tg+(tg>.5?.24:0),.05*Math.sin(t*1.3)*tg,0);Gq[I.tongue].copy(Gq[J]).multiply(q1);
    if((blink-=dt)<0&&bl<=0){bl=1;slow=resting&&CAT[kind]&&R()<.4||act=='petted'?1:0;blink=kind=='rabbit'?6+R()*8:1.8+R()*4.5}if(bl>0)bl=Math.max(0,bl-dt/(slow?1.3:.20));const lid=cl(lid0+(CAT[kind]?.33*(1-eyeLight.value):0)+q('lid')*(1-lid0)+Math.sin(PI*Math.min(1,bl*1.15))*1.05,0,1);const ey=cl((ty*lw-ly)*.8,-.22,.22),ep=cl((tp*lw-lp)*.6,-.15,.15);for(const s of['L','R']){off(I[$c(["eye",0],s)],HD);turn(q1,ep,ey,0);Gq[I[$c(["eye",0],s)]].copy(Gq[HD]).multiply(q1);off(I[$c(["lid",0],s)],HD);t1.fromArray(h.eyes[s=='L'?0:1],6).multiplyScalar(s=='L'?1:-1);q1.setFromAxisAngle(t1,-.80+1.50*lid);Gq[I[$c(["lid",0],s)]].copy(Gq[HD]).multiply(q1)}
    // ---- ears: flick, turn to a sound, flat when afraid
    if((twT-=dt)<0){twT=1.2+R()*4;R()<.5?twL=1:twR=1}twL=Math.max(0,twL-dt*5);twR=Math.max(0,twR-dt*5);let hx=0;if(hearT>0){hearT-=dt;t1.copy(hearP).applyMatrix4(inv);hx=cl(Math.atan2(t1.x,t1.z),-2.4,2.4);if(hearT<1.1&&awake&&!eyeT){gx=cl(hx,-1.2,1.2);gT=1.5}}
    const fl=cl(q('flat'),0,1),ef=cl(q('ear'),-1,1),spl=q('spl'),floppy=kind=='puppy',swing=cl(-osc[ix.hr]*.6-(Gp[HD].y-(A.hy0||Gp[HD].y))*9/H,-.6,.6);A.hy0=Gp[HD].y;for(const[s,sd,tw]of[['L',1,twL],['R',-1,twR]]){const f=Math.sin(tw*PI*3)*tw*.35,hh=hearT>0?cl(hx*sd>0?-.9:.25,-1,.4):0;
      if(floppy){put(I[$c(["ear",0],s)],.05*ef+swing*.3+f*.3,0,sd*(.10*ef+spl*.6+Math.abs(swing)*.25+f*.5));put(I[$c(["ear",0,"2"],s)],swing*.4,0,sd*(spl*.4+Math.abs(swing)*.3))}
      else{put(I[$c(["ear",0],s)],.14*ef-(kind=='rabbit'?1.25:.62)*fl-.25*f+(kind=='rabbit'?-.10+.06*Math.sin(t*.7+sd):0),sd*(-.15*ef+(kind=='rabbit'?.2:.85)*fl+f+hh*-.9),sd*(-.55*fl*(kind=='rabbit'?.1:1)-.10*ef-spl*.5-f*.3+(ef<0?.25*ef:0)));put(I[$c(["ear",0,"2"],s)],fold*(1-.55*Math.max(0,ef)-.8*fl)+swing*.5*(fold>.5?1:.15)-.25*fl,0,sd*(-.1*fl-fold*.12))}}
    // ---- tail: lift, curl, wag as a running wave, lag behind turns
    tlag+=(cl(-yawV*.22,-.7,.7)-tlag)*k(.16);const TL0=q('tl')+(resting?0:tlift*(1-ss(0,1,-q('tl')))),TC=q('tc')+(resting?0:curl*(1-ss(0,.7,-q('tl')))),wf=2*PI*(act=='bow'?3.4:2.7),wa=wag*.62,sw=CAT[kind]?.13:.07;
    for(let i=1;i<=6;i++){const b=I[$c(["tail",0],i)],w=wa*Math.sin(t*wf-i*.45)*(i<3?.55:.22)+sw*Math.sin(t*.9-i*.7)*(resting?.25:1)*(i/6)+gw*.05*Math.sin(2*PI*phase-i*.5);let p_=(i==1?TL0*.75:i==2?TL0*.25:0)+TC*(i>1?1:.4),y_=(i==1?q('ty')*.6:i==2?q('ty')*.4:0)+q('tcy')*(i>1?1:0)+tlag*.24+w,r_=0;if(CAT[kind]&&!resting){p_+=[.0,.0,.03,.10,.16,.18][i-1]*(TL0>.4?-.2:1)*(1+.4*Math.sin(t*.6))}if(tk=='kink'&&i>=5){p_+=i==5?1.25:.9;y_+=.35}turn(q1,p_,y_,r_);
      const pr=i==1?RT:I[$c(["tail",0],i-1)];Gq[b].copy(Gq[pr]).multiply(q1);if(i==1&&resting){} off(b,pr);
      // never through the floor
      const thick=H*(DOG[kind]?.055:.05)*(1.15-i*.12);if(i>1){t1.copy(P[b]).sub(P[pr]);}const e=i<6?t1.copy(P[I[$c(["tail",0],i+1)]]).sub(P[b]):t1.fromArray(h.tailend).sub(P[b]);const ln=e.length();e.applyQuaternion(Gq[b]);const tipY=Gp[b].y+e.y,flo=thick+Math.tan(tilt)*Gp[b].z;if(tipY<flo&&bodyS<.5){const want=cl((flo-Gp[b].y)/ln,-.95,.95),cy_=cl(e.y/ln,-.99,.99);t2.copy(e).setY(0).normalize();t3.copy(t2).multiplyScalar(Math.sqrt(1-want*want)).setY(want);q2.setFromUnitVectors(e.normalize(),t3.normalize());Gq[b].premultiply(q2)}}
    // ---- write
    // every bone stands on its own in the animal's space, so a scale never spreads to its neighbours
    for(let i=0;i<nb;i++){bones[i].position.copy(Gp[i]);bones[i].quaternion.copy(Gq[i])}
    const jo=Math.max(0,q('jaw')),gu=Math.max(.001,ss(.05,.22,jo));for(const[i,p]of[[0,HD],[1,J]]){const b=bones[nb+i];b.quaternion.copy(Gq[p]);b.position.copy(P[J]).sub(P[p]).applyQuaternion(Gq[p]).add(Gp[p]);b.scale.set(1,gu>.01?1:.01,gu)}
    if(cut)for(let i=cut;i<=6;i++){bones[I[$c(["tail",0],i)]].scale.setScalar(.02);if(i>cut)bones[I[$c(["tail",0],i)]].position.copy(Gp[I[$c(["tail",0],cut)]])}
    bones[S1].scale.set(waist[0]*(1+bs*.5),waist[1]*(1+bs*.4),1);bones[S2].scale.set(1+bs,1+bs*.7,1);
    // a folded thigh is thicker
    for(const l of legs)if(!l.F){const a=t1.copy(l.u[0]).applyQuaternion(Gq[l.ids[0]]).dot(t2.copy(l.u[0]).applyQuaternion(Gq[RT])),f=.42*Math.sqrt(Math.max(0,1-Math.max(0,a)**2));bones[l.ids[0]].scale.set(1+f*(CAT[kind]?.15:.55),1+f*.10,1+f)}
    if(CAT[kind])for(const e of['L','R']){bones[I[$c(["eye",0],e)]].scale.setScalar(kind=='cat'?.95:.96);bones[I[$c(["lid",0],e)]].scale.setScalar(.97)};
    const tn=cl(tg,0,1),th=ss(.03,.12,jo);bones[I.tongue].scale.set(.7+.3*th,.45+.55*th,.78+.22*th+.42*tn);if(tip)bones[I[$c(["ear",0,"2"],tip)]].scale.set(1,.42,.8);
    A.phase=phase;first=false}
  const lid0=CAT[kind]?.14:kind=='dog'?.22:.13,shut=h.mouth[6]/Math.hypot(h.mouth[1]-P[I.jaw].y,h.mouth[2]-P[I.jaw].z)*1.5;let lastLeg=-1,sag=0;const blade=l=>{const s=l.ids[0];return cl((l.t.z-Gp[s].z-(l.end.z-P[s].z))/P[s].y*.62,-.46,.46)};
  const nosePos=o=>o.fromArray(h.nose).sub(P[I.head]).applyQuaternion(Gq[I.head]).add(Gp[I.head]);
  // sets a bone so that its rest direction u points to d (minimal turn from its parent)
  const aim=(i,p,u,d)=>{q2.setFromUnitVectors(t4.copy(u).applyQuaternion(Gq[p]),d);Gq[i].copy(q2.multiply(Gq[p]))};
  // two bones a+b from S to E with the middle joint toward the pole; returns middle joint in out
  const two=(S,E,a,b,pole,out)=>{const d=t1.copy(E).sub(S);let D=d.length();const mx=(a+b)*.9985,mn=Math.abs(a-b)*1.02+1e-5;if(D>mx)D=mx;if(D<mn)D=mn;d.normalize();const c=cl((a*a+D*D-b*b)/(2*a*D),-1,1),s=Math.sqrt(1-c*c);t2.copy(pole).addScaledVector(d,-pole.dot(d));if(t2.lengthSq()<1e-9)t2.set(0,1,0);t2.normalize();out.copy(S).addScaledVector(d,a*c).addScaledVector(t2,a*s);return D};
  const pole=V(),mid=V(),wr=V(),dr=V(),dn=V();
  // how far the turned paw would reach under the ground
  const under=(l,ph)=>{const c=Math.cos(ph),s=Math.sin(ph);let m=9;for(const v of l.sole)m=Math.min(m,v.y*c-v.z*s);return -m};
  function front(l,CH){const[s,u,f,p]=l.ids,C=Gq[CH];Gp[s].copy(P[s]).sub(P[CH]).applyQuaternion(C).add(Gp[CH]);
    // the shoulder blade swings with the leg
    const ry=Gp[s].y-l.t.y,h0=P[s].y,sw=blade(l),fd=cl(1-ry/h0,-.1,.75);q1.setFromAxisAngle(X,-sw+fd*.22);Gq[s].copy(C).multiply(q1);Gp[u].copy(l.d[0]).applyQuaternion(Gq[s]).add(Gp[s]);
    // paw: its own pitch, and more heel lift when the leg would be too long
    let ph=l.pit;const base=l.free>.5?C:null;let best=9,bp=ph;for(let n=0;n<14;n++){dr.copy(l.d[3]).applyAxisAngle(X,ph);if(base)dr.applyQuaternion(base);wr.copy(l.t).sub(dr);const D=wr.distanceTo(Gp[u]);if(D>best){dr.copy(l.d[3]).applyAxisAngle(X,ph=bp);if(base)dr.applyQuaternion(base);wr.copy(l.t).sub(dr);break}best=D;bp=ph;if(D<(l.L[1]+l.L[2])*.996)break;ph+=.07}
    if(l.free<.5){wr.y+=under(l,ph)}l.used=ph;const lo=H*.035;if(l.free<.5&&wr.y<l.gh+lo)wr.y=l.gh+lo;pole.set(l.sd*.10,0.05,-1).applyQuaternion(C);two(Gp[u],wr,l.L[1],l.L[2],pole,mid);if(l.free<.5&&mid.y<l.gh+H*.07)mid.y=l.gh+H*.07;aim(u,s,l.u[1],dn.copy(mid).sub(Gp[u]).normalize());Gp[f].copy(l.d[1]).applyQuaternion(Gq[u]).add(Gp[u]);aim(f,u,l.u[2],dn.copy(wr).sub(Gp[f]).normalize());Gp[p].copy(l.d[2]).applyQuaternion(Gq[f]).add(Gp[f]);
    // the paw itself keeps level with the ground (or hangs with the forearm when it is free)
    aim(p,f,l.u[3],dn.copy(dr).normalize())}
  function hind(l,RT,heel){const[s,u,f,p]=l.ids,C=Gq[RT];Gp[s].copy(P[s]).sub(P[RT]).applyQuaternion(C).add(Gp[RT]);const free=l.free>.5;
    // toes
    dr.copy(l.d[3]).applyAxisAngle(X,l.pit*.9);if(free)dr.applyQuaternion(C);const mt=pole.copy(l.t).sub(dr);if(!free)mt.y+=under(l,l.pit*.9); // joint of toes and foot
    const MT=l._m||(l._m=V());MT.copy(mt);const toe=l._t||(l._t=V());toe.copy(dr).normalize();
    // foot bone from the toes up to the hock: between its rest slope and the way to the hip; flat when sitting; leans back until the other two bones can close
    dn.copy(l.d[2]).multiplyScalar(-1).normalize();if(free)dn.applyQuaternion(C);const hip=t3.copy(Gp[s]).sub(MT),D0=hip.length();hip.normalize();const full=l.L[0]+l.L[1]+l.L[2],k=D0/full;
    dn.lerp(hip,free?.25:.42*ss(.55,.85,k)).normalize();const hl=Math.min(1,Math.abs(heel));if(hl>.01&&!free){t5.set(l.sd*(heel>0?.10:-.2),.10,heel>0?-1:1).normalize();dn.lerp(t5,hl).normalize()}
    for(let n=0;n<20;n++){wr.copy(MT).addScaledVector(dn,l.L[2]);const D=wr.distanceTo(Gp[s]);if(D>(l.L[0]+l.L[1])*.995){dn.lerp(hip,.16).normalize()}else if(D<l.L[0]*(gw>.4&&kind!='rabbit'?.98:.52)){t5.set(0,.0,-1).applyQuaternion(C);dn.lerp(t5,.15).normalize()}else break}
    if(!free&&wr.y<l.gh+H*.062)wr.y=l.gh+H*.062;const wx=V.w=wr;if(hl>.3)pole.set(l.sd*(heel>0?(CAT[kind]?-.12:.12):1),heel>0?(cur[ix.pit]<-.4?1.5:.6):.15,heel>0?1:.4);else pole.set(l.sd*.10,.05,1).applyQuaternion(C);two(Gp[s],wr,l.L[0],l.L[1],pole,mid);aim(s,RT,l.u[0],dr.copy(mid).sub(Gp[s]).normalize());Gp[u].copy(l.d[0]).applyQuaternion(Gq[s]).add(Gp[s]);aim(u,s,l.u[1],dr.copy(wr).sub(Gp[u]).normalize());Gp[f].copy(l.d[1]).applyQuaternion(Gq[u]).add(Gp[u]);aim(f,u,l.u[2],dr.copy(MT).sub(Gp[f]).normalize());Gp[p].copy(l.d[2]).applyQuaternion(Gq[f]).add(Gp[f]);aim(p,f,l.u[3],toe)}
  A.debug={legs,Gp,Gq,cur,ix,shape:h,mesh};A.tris=h.G.map(g=>g.index.count/3);A.tick(0.016,0);return A}
