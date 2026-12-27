// Surfaces of the big white and cream buildings of Old Town: painted plaster that weathers as real plaster does in the rain here, old window glass, louvres.
// What was wrong with mat.plaster on them: brown clouds as in marble. Real walls are plain paint; the dirt sits under and on ledges, in the joints and at the foot.
import * as T from 'three';import {mat,night} from './kit.js';
import {positionLocal,normalLocal,transformNormalToView,texture,vec3,vec2,color,mix,smoothstep,float,normalize,fract,floor,abs,step,fwidth,min,max,sin} from 'three/tsl';
import {ns,fb,fb2} from '../noise.js';
const M={},node=(k,f)=>M[k]??=f(),P=positionLocal,N=normalLocal,near=(v,c)=>smoothstep(.9,.25,fwidth(v).div(c));
const tex=(f,srgb)=>{const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;new T.ImageLoader().load($c(["./tex/",0],f),i=>{t.image=i;t.needsUpdate=true});return t};
let PC,PN;const load=()=>{PC??=tex('plaster_c.webp',1);PN??=tex('plaster_n.webp')};
const side=()=>{const a=abs(N).pow(4);return a.div(a.x.add(a.y).add(a.z))};
// metres along the wall, for walls in every direction
const along=P.x.add(P.z.mul(.83));
/* lime(paint, {
     age      0 fresh .. 1 never washed
     ledges   [y,...] heights of cornices, sills and bands: rain marks hang down from them, mould grows on them
     course   height of a course of stones, 0 = smooth;  block = length of a stone (0 = only level joints);  from,to = heights between which there are joints
     dim      [key, p => 0..1]  shade that belongs to the place (deep in an arcade) }) */
export const lime=(hex=0xf2efe6,{age=.3,ledges=[],course=0,block=0,from=-9,to=99,joint=.35,foot=0,dim=null}={})=>node(['l',hex,age,ledges,course,block,from,to,joint,foot,dim?.[0]]+'',()=>{load();const m=new T.MeshStandardNodeMaterial(),w=side(),q=P.mul(.42),l=texture(PC,q.zy).g.mul(w.x).add(texture(PC,q.xz).g.mul(w.y)).add(texture(PC,q.xy).g.mul(w.z)),
    r=P.mul(.42),nx=texture(PN,r.zy).xy.mul(2).sub(1).mul(w.x),ny=texture(PN,r.xz).xy.mul(2).sub(1).mul(w.y),nz=texture(PN,r.xy).xy.mul(2).sub(1).mul(w.z);
  // coats of paint: nearly even
  const big=fb2(vec2(along,P.y.mul(1.3)).mul(.6)).toVar(),run=fb(vec2(along.mul(7),P.y.mul(.22).add(P.z.mul(.4)))).toVar(),fine=ns(vec2(along.mul(9),P.y.mul(5))).toVar(),wall=step(abs(N.y),.5),up=smoothstep(.35,.9,N.y);
  let c=color(hex).mul(l.mul(.26).add(.80)).mul(big.mul(.09).add(.955)),nn=normalize(N.add(vec3(ny.x.add(nz.x),nx.y.add(nz.y),nx.x.add(ny.y)).mul(.34))),rough=float(.93).sub(l.mul(.14));
  // rain marks: long where the noise says so, dark right under the ledge; black mould on what lies open to the sky
  let mark=float(0),lip=float(0);for(const y of ledges){const d=float(y).sub(P.y).toVar();mark=max(mark,step(0,d).mul(d.div(run.mul(3.6).sub(.95).max(.08)).oneMinus().max(0)));lip=max(lip,smoothstep(.34,.02,abs(d.add(.1))))}
  const soot=smoothstep(.5,.72,run.mul(.55).add(big.mul(.3)).add(fine.mul(.22))).toVar(),rain=mark.mul(smoothstep(.38,.62,run)).mul(fine.mul(.5).add(.6)).mul(wall),crust=up.mul(smoothstep(.62-.4*age,.95-.35*age,big.mul(.5).add(fine.mul(.35)).add(l.mul(.3)))),
    low=foot?smoothstep(1,0,P.y.sub(.1).div(foot)).mul(fine.mul(.6).add(.4)):float(0),dirt=rain.mul(.62).add(lip.mul(soot).mul(.75)).add(low.mul(.5)).mul(Math.min(1.25,age*1.7)).add(crust.mul(Math.min(.92,age*1.5+.12))).clamp(0,.9);
  c=mix(c,vec3(.17,.17,.145).mul(l.mul(.7).add(.55)),dirt);
  if(age>.55){const bare=smoothstep(.655,.675,big.mul(.62).add(fine.mul(.1)).add(run.mul(.2)));c=mix(c,vec3(.43,.40,.34).mul(l.add(.35)),bare.mul(wall).mul(.8))}
  if(course){const v=P.y.div(course),f=fract(v).toVar(),k=near(v,1).mul(wall).mul(step(from,P.y)).mul(step(P.y,to)).toVar(),e=.016/course;let line=smoothstep(e,e*.45,min(f,f.oneMinus())),tilt=smoothstep(e*2.4,0,f).sub(smoothstep(1-e*2.4,1,f));
    if(block){const u=along.div(block).add(floor(v).mul(.5)),g=fract(u).toVar(),z=.012/block;line=max(line,smoothstep(z,z*.4,min(g,g.oneMinus())).mul(near(u,1)))}
    c=c.mul(line.mul(k).mul(joint).oneMinus()).mul(fract(sin(floor(v).mul(12.9)).mul(43.7)).mul(.035).mul(k).oneMinus());nn=normalize(nn.add(vec3(0,tilt.mul(k).mul(.5),0)))}
  if(dim)c=c.mul(dim[1](P));
  m.colorNode=c;m.roughnessNode=rough;m.normalNode=transformNormalToView(nn);return m});
/* old window glass: panes that do not lie quite flat, a dim room behind, pale curtains or half-drawn blinds in some windows, light at night in some.
   floor = [first sill height, storey height] so that blinds hang from the top of the windows; tone = colour of the blinds */
export const pane=({hex=0x1c2628,tone=0xc9bfa3,share=.45,glow=.6,cell=1.4,storey=4,base=0}={})=>node(['g',hex,tone,share,glow,cell,storey,base]+'',()=>{const m=new T.MeshStandardNodeMaterial({roughness:.09,metalness:0}),wide=floor(along.div(cell)),h=floor(P.y.sub(base).div(storey)),id=fract(sin(wide.mul(12.99).add(h.mul(78.2))).mul(4375.85)).toVar(),id2=fract(id.mul(17.3)),t=fract(P.y.sub(base).div(storey)).toVar(),
    drop=float(1).sub(id2.mul(.8)),has=step(id,share),fold=sin(along.mul(46)).mul(near(along.mul(7),1)).mul(.13).add(.87),blind=has.mul(smoothstep(drop.sub(.015),drop,t.mul(.62).add(.38))),room=mix(color(hex).mul(.55),color(hex).mul(1.7),t.mul(fb2(P.xy.add(P.z).mul(.9)))),behind=mix(room,color(tone).mul(fold).mul(.62),blind);
  m.colorNode=behind;const cl=floor(vec2(along,P.y).div(.31)),a=fract(sin(cl.x.mul(41.3).add(cl.y.mul(17.7))).mul(951.1)).sub(.5),b=fract(a.mul(31.7)).sub(.5);m.normalNode=transformNormalToView(normalize(N.add(vec3(b.mul(.045),a.mul(.05),b.mul(.045)))));
  m.emissiveNode=mix(vec3(1,.62,.3),color(tone),blind.mul(.5)).mul(night).mul(glow).mul(step(.52,fract(id.mul(7.7).add(id2)))).mul(fb(P.xy.add(P.z).mul(1.3)).mul(.7).add(.45));return m});
// timber louvres: level slats, drawn, 7 cm apart; for flat shutters and doors
export const slats=(hex=0xe9e6da,pitch=.075)=>node('s'+hex+pitch,()=>{const m=new T.MeshStandardNodeMaterial({roughness:.7}),v=P.y.div(pitch),f=fract(v),k=near(v,1).mul(step(abs(N.y),.4)),s=f.mul(.62).add(.38).mul(smoothstep(0,.13,f).mul(.6).add(.4));m.colorNode=color(hex).mul(mix(float(.74),s,k)).mul(ns(P.xy.add(P.z).mul(7)).mul(.18).add(.88));m.normalNode=transformNormalToView(normalize(N.add(vec3(0,k.mul(.42),0))));return m});
export {mat,night,T};
// how deep a point lies inside a plan made of rectangles [x0,z0,x1,z1], in metres (0 or less = outside); for the dim of arcades and verandahs
export const inside=(p,R)=>R.map(([a,b,c,d])=>min(min(p.x.sub(a),float(c).sub(p.x)),min(p.z.sub(b),float(d).sub(p.z)))).reduce((a,b)=>max(a,b));
// ferns and small weeds that root on old ledges: a handful of leaves
const LG={};export const weeds=(k,x,y,z,s=1,seed=1)=>{const g=LG[seed%4]??=(()=>{const v=[],r=i=>{const q=Math.sin((i+seed%4*31)*127.1)*43758.5;return q-Math.floor(q)};for(let i=0;i<13;i++){const a=i*2.4+r(i),l=.16+r(i+50)*.2,h=.1+r(i+90)*.22,w=.028+r(i+20)*.03,c=Math.cos(a),n=Math.sin(a),m=[c*l*.5,h*1.05,n*l*.5],e=[c*l,h*.75,n*l],L=[m[0]-n*w,m[1],m[2]+c*w],R=[m[0]+n*w,m[1],m[2]-c*w];v.push(0,0,0,...R,...L,...L,...R,...e,0,0,0,...L,...R,...L,...e,...R)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})(),q=g.clone();q.scale(s,s,s);k.add(mat.flat(0x4f6d2f,.85),q,x,y,z,seed*1.7);return k};
