// Name boards of the shops. The sheet holds no colours, only shapes: red = letters, green = frame, seals and stripe, blue = years of rain.
// The colours come with each board, so the edge of a letter stays sharp at two metres although the sheet is as small as before.
// Three kinds, as they hang in Ipoh side by side: 0 painted timber, 1 letters of metal or acrylic standing off a panel, 2 a light box that glows by itself at night.
import * as T from 'three';import {attribute,texture,uniform,uv,vec2,vec3,float,mix,smoothstep,step,fract,abs,floor,clamp,max,min,fwidth,positionWorld,property,Fn,vec4} from 'three/tsl';import {fb,fb2} from './noise.js';
const fr=x=>x-Math.floor(x);
const KIND=[[/kopi|coffee|caf[eé]|kafe|restoran|restaurant|makan|nasi|mee?\b|noodle|food|bak[eé]|kue|dim ?sum|tea|teh|bar\b|chicken|ayam|dessert|eat/i,0],[/pharm|farmasi|medic|ubat|sinseh|herb|clinic|klinik|dent/i,5],[/boutique|butik|fashion|cloth|tailor|textile|kasut|shoe|apparel|pakaian|bridal|kain/i,3],[/hardware|auto|motor|tyre|tayar|electric|elektrik|tool|machin|paint|cat\b|perkakas|repair|computer|telefon|phone|industr/i,2],[/gift|craft|antique|ceram|home|furnit|perabot|book|optic|jewel|emas|art\b|gallery/i,4]],SEAL=['茶','金','五','布','藝','藥'];
// ground, letters, shade under painted letters, frame. The first three are old lacquer, seldom a light box
const SG=[['#15120f','#e8c25a','#6b4a12','#b98f35'],['#b01f1a','#fbe6a6','#4d0b08','#f0c456'],['#6e2a17','#f6dfa8','#2b0d05','#d8a24a'],['#14533f','#f7ecc6','#06261c','#e2b13c'],['#1f4a86','#ffffff','#0b2247','#f2c53d'],['#f5efdf','#b3221b','#c9b98f','#1f4f7d'],['#efb52c','#8e1610','#fff0b8','#8e1610'],['#f8f7f2','#17457c','#c8d2dc','#c8281f'],['#dfe9df','#1c5b45','#a9bfae','#b8302a']];
/** 0 timber, 1 raised letters, 2 light box; h = hash of the place of the board */
export const boardKind=h=>{const i=h*9|0,q=fr(h*233.7);return i<3?q<.62?0:q<.9?1:2:q<.24?0:q<.46?1:2};
/** shapes of one board into 512 x 64 at u,v */
export function paintBoard(x,u,v,t,h){const k=boardKind(h),q=fr(h*57.3),R=i=>fr(h*91.7+i*.6180339),serif=k==0?q<.6:q<.15,A='#f00',B='#0f0';x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(u,v,512,64);x.globalCompositeOperation='lighter';x.strokeStyle=B;
  if(k==0){x.lineWidth=q>.7?4:2;x.strokeRect(u+5,v+5,502,54);if(q<.7){x.lineWidth=1.4;x.strokeRect(u+10,v+10,492,44)}}else if(k==2){x.fillStyle=B;if(q<.5)x.fillRect(u,v+55,512,9);else if(q<.72){x.fillRect(u,v,512,5);x.fillRect(u,v+59,512,5)}}
  x.textAlign='center';x.textBaseline='middle';const top=k?44:38,wt=serif?700:800;let f=top;const set=()=>x.font= $t`${wt} ${f}px ${serif?'Georgia,"Noto Serif","Times New Roman",':''}"Noto Sans","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif`;do{set();f-=2}while(x.measureText(t).width>474&&f>13);const w=x.measureText(t).width,y=v+(k==2&&q<.5?30:34);
  if(w<366&&k!=1){let ty=5.5;for(const[a,b]of KIND)if(a.test(t)){ty=b;break}const c=ty==5.5?'號':SEAL[ty],g=x.font;for(const s of k?[-1]:[-1,1]){const X=u+256+s*(k?w/2+30:218);x.fillStyle=B;x.beginPath();x.arc(X,y-2,19,0,7);x.fill();x.globalCompositeOperation='source-over';x.fillStyle='#000';x.font='700 24px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.fillText(c,X,y);x.globalCompositeOperation='lighter'}x.font=g}
  x.fillStyle=A;x.fillText(t,u+256+(k==2&&w<366?22:0),y,480);
  for(let i=0;i<9;i++){x.fillStyle= $t`rgba(0,0,255,${.25+R(i+9)*.5})`;x.fillRect(u+R(i)*508,v,1+R(i+20)*4,14+R(i+40)*50)}x.globalCompositeOperation='source-over'}
const bytes=c=>{if(c[0]=='#'){const v=parseInt(c.slice(1),16);return[v>>16&255,v>>8&255,v&255]}return c.match(/[\d.]+/g).slice(0,3).map(Number)};
/** colours of one board, 4 corners into the arrays of boardGeo */
export function boardCol(o,h,g){const c=(g||SG[h*9|0]).map(bytes),k=boardKind(h);for(let i=0;i<4;i++){o.a.push(...c[0],k*85);o.b.push(...c[1],h*255);o.c.push(...c[2],255);o.d.push(...c[3],255)}}
export const boardGeo=(G,o)=>{for(const[n,k]of[['bG','a'],['bL','b'],['bS','c'],['bF','d']])G.setAttribute(n,new T.BufferAttribute(new Uint8Array(o[k]),4,true))};
/** t: the sheet, w x h pixels of 512 x 64 per board (the light games draw it at half size: pass the size in full pixels) */
export function boardMat(t,h,night){const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide}),H=uniform(h),rg=property('float','bR'),em=property('vec3','bE');t.colorSpace=T.NoColorSpace;
  m.colorNode=Fn(()=>{const q=uv(),one=vec2(float(1/1024),float(1).div(H)),lin=c=>c.mul(c).mul(c.mul(.3).add(.7)),A=attribute('bG','vec4'),L=attribute('bL','vec4'),k=floor(A.w.mul(3).add(.5)).toVar(),sd=L.w,box=step(1.5,k).toVar(),up=step(.5,k).mul(step(k,1.5)).toVar(),old=step(k,.5).toVar();
    // how many pixels of the sheet lie under one of the screen: near the board the soft edge of the drawing is drawn tight
    const px=max(fwidth(q.x).mul(1024),fwidth(q.y).mul(H)).toVar(),w=clamp(px.mul(.55),.10,.5).toVar(),cut=v=>smoothstep(float(.5).sub(w),float(.5).add(w),v),s=texture(t,q).toVar(),l=cut(s.r).toVar(),f=cut(s.g).toVar();
    const hi=texture(t,q.add(one.mul(vec2(-1.8,1.8)))).r,lo=texture(t,q.add(one.mul(vec2(1.6,-1.6)))).r,sh=cut(texture(t,q.add(one.mul(vec2(-2.4,2.6)))).r).mul(l.oneMinus()).toVar();
    const x=fract(q.x.mul(2)).toVar(),y=fract(q.y.mul(H.div(64))).toVar(),P=positionWorld,pu=vec2(P.x.add(P.z),P.y),n=fb(pu.mul(2.3).add(sd.mul(30))).toVar(),g=fb2(vec2(x.mul(5).add(sd.mul(50)),y.mul(9))).toVar(),near=smoothstep(1.4,.5,px);
    const c=lin(A.rgb).toVar(),ink=lin(L.rgb).toVar(),rim=lin(attribute('bF','vec4').rgb),dark=lin(attribute('bS','vec4').rgb);
    // ground: brushed paint on planks; a panel with joints; an acrylic face in an aluminium frame
    const plank=smoothstep(.0,.035,abs(fract(y.mul(3)).sub(.5)).mul(-1).add(.5)).mul(.35).add(.65),joint=smoothstep(.0,.004,abs(fract(x.mul(3)).sub(.5))).mul(.3).add(.7);
    c.mulAssign(mix(mix(1,joint,near),mix(1,plank,near).mul(g.mul(.5).add(.74)),old));c.assign(mix(c,rim,f));
    c.assign(mix(c,dark,sh.mul(old).mul(.9)));c.mulAssign(sh.mul(up).mul(-.55).add(1));
    const bev=clamp(float(1).sub(hi).mul(.55).sub(float(1).sub(lo).mul(.6)),-.5,.5).mul(up).mul(near);ink.mulAssign(bev.add(1).mul(mix(1,g.mul(.24).add(.86),old)));c.assign(mix(c,ink,l));
    // years: runs from the top edge, grime at the foot, bare wood where paint let go
    c.assign(mix(c,c.mul(.55).add(vec3(.02,.017,.012)),s.b.mul(mix(.35,.8,old))));c.mulAssign(smoothstep(0,.24,y.add(n.sub(.5).mul(.3))).mul(.28).add(.72));c.assign(mix(c,vec3(.16,.115,.075),smoothstep(.68,.76,n.mul(.7).add(g.mul(.3)).add(float(1).sub(smoothstep(0,.25,y)).mul(.09))).mul(old).mul(l.oneMinus()).mul(.6)));
    const e=min(min(x,float(1).sub(x)).mul(8),min(y,float(1).sub(y))).toVar(),fm=step(e,.045).mul(old.oneMinus()).toVar();c.assign(mix(c,vec3(.36,.37,.38),fm));c.mulAssign(smoothstep(.0,.03,abs(e.sub(.05))).mul(.4).add(.6));
    rg.assign(mix(mix(.34,.22,box),.72,old).add(n.mul(.12)));
    // night: tubes inside the box, or a lamp on an arm above. Some boxes are dark, their tubes are gone
    const on=step(.14,sd),tube=abs(y.sub(.5)).mul(-1.1).add(1.08).mul(smoothstep(0,.05,min(x,float(1).sub(x))).mul(.35).add(.65)),lamps=abs(fract(x.mul(2)).sub(.5)).mul(-1.5).add(1.05).mul(y.pow(1.3).mul(.8).add(.2));
    em.assign(c.mul(mix(vec3(1,.80,.55).mul(lamps).mul(.95),vec3(.95,1,1).mul(tube).mul(on.mul(1.05).add(.10)).mul(fm.oneMinus()),box)).mul(night));return vec4(c,1)})();
  m.roughnessNode=rg;m.emissiveNode=em;return m}
