// Slim trees and clipped plants that belong to one landmark: the drooping mast trees (Monoon longifolium) beside St John's, the cypresses in front of the library,
// round clipped bushes and hedges. Leaves are loose blades over a dark core, so nothing is loaded for them. Used with a Kit from kit.js.
import * as T from 'three';import {positionLocal,color,mix,smoothstep} from 'three/tsl';import {fb} from '../noise.js';
const M={},leaf=(a,b)=>M[a+'_'+b]??=(()=>{const m=new T.MeshStandardNodeMaterial({roughness:.8,side:T.DoubleSide}),p=positionLocal,n=fb(p.xy.add(p.z.mul(.7)).mul(2.3));m.colorNode=mix(color(a),color(b),smoothstep(.25,.8,n));return m})();
const core=c=>M['c'+c]??=new T.MeshStandardMaterial({color:c,roughness:1});
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// n blades: at(i) gives [x,y,z, outward angle, droop, length, half width]
const blades=(k,m,n,at)=>{const p=new Float32Array(n*18),q=new Float32Array(n*18);let c=0;for(let i=0;i<n;i++){const[x,y,z,a,d,l,w]=at(i),ca=Math.cos(a),sa=Math.sin(a),h=Math.cos(d)*l,v=Math.sin(d)*l,X=x+ca*h,Y=y-v,Z=z+sa*h,mx=x+ca*h*.45,my=y-v*.45+l*.05,mz=z+sa*h*.45,A=[x,y,z],B=[mx-sa*w,my,mz+ca*w],C=[mx+sa*w,my,mz-ca*w],D=[X,Y,Z];
    for(const t of[A,B,C,C,B,D]){p.set(t,c);const nl=Math.hypot(ca,.7);q.set([ca/nl,.7/nl,sa/nl],c);c+=3}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));k.add(m,g)};
const outline={mast:t=>Math.min(1,t*5+.25)*(1-t)**.62*1.12,cypress:t=>Math.min(1,t*7+.45)*(1-t)**.55};
export function slim(k,x,y,z,h,r,{kind='mast',seed=1,n=620}={}){const R=rng(seed*7919+13),f=outline[kind],mast=kind=='mast',foot=mast?.7:.35,H=h-foot;
  k.cyl(core(0x4b4034),x,y-.1,z,.1+r*.06,h*.8,.03,6);
  const pts=[];for(let i=0;i<=9;i++){const t=i/9;pts.push([Math.max(.01,f(t)*r*.72),foot+t*H*.97])}k.lathe(core(mast?0x21381a:0x17281a),x,y,z,pts,8);
  blades(k,mast?leaf(0x2d5320,0x6d9a38):leaf(0x1c3320,0x3d5c33),n,()=>{const t=R()**.82,a=R()*6.283,q=f(t)*r*(.55+.5*R()),l=mast?.24+R()*.22:.2+R()*.24;return[x+Math.cos(a)*q,y+foot+t*H,z+Math.sin(a)*q,a+R()-.5,mast?.7+R()*.8:-1.35+R()*.55,l*(1-t*.4),mast?.035+R()*.02:.05+R()*.035]})}
// round clipped bush; stem = height of a bare trunk under it
export function ball(k,x,y,z,r,{seed=1,stem=0,n=240,a=0x35601f,b=0x86a83a}={}){const R=rng(seed*3571+5);if(stem)k.cyl(core(0x4b4034),x,y-.1,z,.07,stem+r*.4,.05,6);const Y=y+stem+r*.72;k.add(core(0x24401a),new T.IcosahedronGeometry(r*.86,2),x,Y,z);
  blades(k,leaf(a,b),n,()=>{const u=R()*1.72-.72,s=Math.sqrt(Math.max(0,1-u*u)),e=R()*6.283,q=r*(.84+R()*.14);return[x+Math.cos(e)*s*q,Y+u*q,z+Math.sin(e)*s*q,e+R()-.5,-u*1.1-.2+R()*.6,.1+R()*.08,.03+R()*.018]})}
// clipped hedge along local x, l long, h high, d deep
export function hedge(k,x,y,z,l,h,d,{ry=0,seed=1,a=0x2f561f,b=0x739440}={}){const R=rng(seed*911+3);k.at(x,y,z,ry,q=>{q.box(core(0x24401a),0,0,0,l-.08,h-.06,d-.08);blades(q,leaf(a,b),Math.round(l*46),()=>{const top=R()<.45,s=R()<.7?1:-1,u=(R()-.5)*l;return top?[u,h-.07,(R()-.5)*d,R()*6.283,-.7+R()*.5,.1+R()*.05,.03]:[u,R()*h,s*(d/2-.06),s*1.571+R()-.5,-.5+R()*.8,.1+R()*.05,.03]})})}
export const cone=(k,x,y,z,h,r,dark)=>k.add(core(dark?0x21361f:0x3a5f26),new T.ConeGeometry(r*.9,h*.92,6),x,y+h*.54,z);
