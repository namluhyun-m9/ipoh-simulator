// Shared pieces for the mosques and the church: flat-sided towers, leaf crests, mouldings that go round, lobed arches, painted walls that catch the lamps after dark.
import {Kit,mat,T,night} from './kit.js';import {positionLocal,positionWorld,normalLocal,normalWorld,color,smoothstep,vec3,mx_noise_float} from 'three/tsl';
export const v2=(x,y)=>new T.Vector2(x,y),shape=p=>new T.Shape(p.map(q=>v2(...q)));
export const ext=(s,d,n=6)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:n});return g};
// drops the faces that look back into the wall
export const open=g=>{const a=g.index?g.toNonIndexed():g,P=a.attributes.position.array,N=a.attributes.normal.array,U=a.attributes.uv.array,o=[[],[],[]];for(let i=0;i<P.length/3;i+=3){if(N[i*3+2]<-.9)continue;for(let j=i*3;j<i*3+9;j++){o[0].push(P[j]);o[1].push(N[j])}for(let j=i*2;j<i*2+6;j++)o[2].push(U[j])}const b=new T.BufferGeometry();['position','normal','uv'].forEach((n,i)=>b.setAttribute(n,new T.Float32BufferAttribute(o[i],i<2?3:2)));return b};
const memo={},once=(k,f)=>memo[k]??=f();
// plaster washed by floodlights after dark: strongest at y0, gone at y1
export const lit=(hex,age,y0,y1,k=.3,lamp=0xffc98a)=>once('l'+[hex,age,y0,y1,k,lamp],()=>{const s=mat.plaster(hex,age),m=new T.MeshStandardNodeMaterial();m.colorNode=s.colorNode;m.roughnessNode=s.roughnessNode;m.normalNode=s.normalNode;
  m.emissiveNode=color(lamp).mul(color(hex)).mul(night).mul(smoothstep(y1,y0,positionLocal.y).mul(k).add(.02)).mul(normalWorld.y.mul(-.6).add(.7).clamp(0,1)).mul(mx_noise_float(positionWorld.mul(.33)).mul(.4).add(.85));return m});
// painted metal or tile dome, with thin seams
export const domeMat=(hex,ribs=0,rib=0xd9a93a,rough=.45,glow=0xffd9a0)=>once('d'+[hex,ribs,rib,rough],()=>{const m=new T.MeshStandardNodeMaterial({roughness:rough,metalness:.15}),n=mx_noise_float(positionLocal.mul(1.3)).mul(.1).add(.96),fall=smoothstep(.2,.9,mx_noise_float(vec3(positionLocal.x.mul(4),positionLocal.y.mul(.5),positionLocal.z.mul(4)))).mul(.22).oneMinus();m.colorNode=color(hex).mul(n).mul(fall);m.emissiveNode=color(hex).mul(color(glow)).mul(night).mul(normalWorld.y.mul(-.8).add(.65).clamp(.06,1)).mul(.35);return m});
// n-sided drum with flat faces. a turns it so that a face looks to +z
export const prism=(k,m,x,y,z,r,h,r2=r,n=8,cap=true)=>{let g=new T.CylinderGeometry(r2,r,h,n,1,!cap);g=g.toNonIndexed();g.computeVertexNormals();return k.add(m,g,x,y+h/2,z,Math.PI/n)};
// moulding [[out,up],...] round an n-sided drum of radius r (r is measured to the corners)
export const collar=(k,m,x,y,z,r,p,n=8)=>{let g=new T.LatheGeometry(p.map(q=>v2(r+q[0],q[1])),n);g=g.toNonIndexed();g.computeVertexNormals();return k.add(m,g,x,y,z,Math.PI/n)};
// cornice round a box of w by d, centre x,z
export const cornice=(k,m,x,y,z,w,d,p)=>{for(let i=0;i<4;i++){const a=i*Math.PI/2,L=i%2?d:w,o=(i%2?w:d)/2,out=Math.max(...p.map(q=>q[0]));k.at(x,0,z,a,q=>q.mould(m,0,y,o,L+2*out*.98,p))}};
// crest of leaves along x: small bodies with a waist, as on Ipoh's old mosques
const LEAF=[[-.5,0],[.5,0],[.36,.2],[.5,.42],[.36,.62],[.13,.72],[0,1],[-.13,.72],[-.36,.62],[-.5,.42],[-.36,.2]];
export const crest=(k,m,x,y,z,len,h=.5,w=.42,gap=1.12,ry=0,th=.1)=>k.at(x,y,z,ry,q=>{const n=Math.max(1,Math.round(len/(w*gap))),s=ext(shape(LEAF.map(p=>[p[0]*w,p[1]*h])),th);for(let i=0;i<n;i++)q.add(m,s,-len/2+(i+.5)*len/n,0,-th/2)});
// turned knob on a parapet
export const knob=(k,m,x,y,z,s=1,n=8)=>k.lathe(m,x,y,z,[[.2,0],[.2,.08],[.09,.14],[.2,.32],[.22,.42],[.16,.52],[.06,.58],[.11,.7],[.1,.78],[.03,.9],[.001,1.1]].map(p=>[p[0]*s,p[1]*s]),n);
export const crescent=(k,x,y,z,s=1,m=mat.gold())=>{k.cyl(m,x,y,z,.03*s,.5*s,.018*s,6);const c=new T.Shape();c.absarc(0,0,.2*s,-Math.PI*1.36,Math.PI*.36,false);c.absarc(0,.075*s,.155*s,Math.PI*.3,-Math.PI*1.3,true);k.add(m,ext(c,.05*s,8),x,y+.68*s,z-.025*s)};
// round arch outline: springs at height s, radius r
export const round=(S,x,y,w,h)=>{const p=new S(),r=w/2;p.moveTo(x-r,y);p.lineTo(x-r,y+h-r);p.absarc(x,y+h-r,r,Math.PI,0,true);p.lineTo(x+r,y);p.closePath();return p};
// raised band round a round arch of w by h, from the springing up; a widens it
export const hood=(k,m,x,y,z,w,h,a=.28,d=.12,leg=.5)=>{const r=w/2,c=h-r,s=new T.Shape();s.moveTo(-r-a,c-leg);s.lineTo(-r-a,c);s.absarc(0,c,r+a,Math.PI,0,true);s.lineTo(r+a,c-leg);s.lineTo(r,c-leg);s.lineTo(r,c);s.absarc(0,c,r,0,Math.PI,false);s.lineTo(-r,c-leg);s.closePath();return k.add(m,open(ext(s,d,8)),x,y,z)};
// arch with many round lobes and a small point, points from left foot to right foot; g pushes it outwards
export function lobes(x,y,w,h,g=0,n=9,q=4){const r=w/2+g,rise=w*.56+g,sy=y+h-w*.56,B=[],o=[[x-r,y]];for(let i=0;i<=n;i++){const t=Math.PI*i/n;B.push([-Math.cos(t)*r,rise*Math.sin(t)])}
  for(let i=0;i<n;i++){const a=B[i],b=B[i+1],dx=b[0]-a[0],dy=b[1]-a[1],mid=i==(n-1)/2;for(let j=0;j<q;j++){const t=j/q,u=(mid?.62:.46)*Math.sin(Math.PI*t);o.push([x+a[0]+dx*t-dy*u,sy+a[1]+dy*t+dx*u])}}o.push([x+r,sy],[x+r,y]);return o}
export const lobedWall=(k,m,x,y,z,len,h,holes,th=.4,ry=0,n=9)=>{const s=shape([[-len/2,0],[len/2,0],[len/2,h],[-len/2,h]]);for(const o of holes)s.holes.push(new T.Path(lobes(o.x,Math.max(.001,o.y||0),o.w,o.h,0,n).map(p=>v2(...p)).reverse()));const g=ext(s,th);g.translate(0,0,-th);return k.add(m,g,x,y,z,ry)};
// fan of spokes in a round arch head, grille below, for gates of dark iron
export const fanGate=(k,m,x,y,z,w,h,spokes=9,bars=8)=>{const r=w/2,c=h-r;k.box(m,x,y+c-.05,z,w,.07,.05).box(m,x,y+.1,z,w,.05,.05);for(let i=1;i<bars;i++)k.box(m,x-r+i*w/bars,y,z,.03,c,.03);for(let i=0;i<=spokes;i++){const a=i*Math.PI/spokes,L=r*.68;k.add(m,new T.BoxGeometry(L,.03,.03),x+Math.cos(a)*(r*.32+L/2),y+c+Math.sin(a)*(r*.32+L/2),z,0,0,a)}k.add(m,new T.TorusGeometry(r*.32,.025,4,12,Math.PI),x,y+c,z)};
export {Kit,mat,T,night};
