// Tools for the walk-in mall (js/mall.js): one light-weight material for everything, a fast recorder for shapes, picture sheets, and maps of light.
// Light is worked out once while building: a map of the light on every floor, and a map of the lamps in every ceiling that the shiny floor mirrors.
// Nothing here uses the scene's lamps, so a whole mall costs little to draw.
import * as T from 'three';
import {attribute,positionWorld,cameraPosition,texture,uniform,float,vec2,vec3,vec4,int,mix,smoothstep,step,clamp,max,min,abs,pow,dot,normalize,reflect,floor,fract,sin,select,fwidth,screenCoordinate,screenUV,interleavedGradientNoise,Discard,Fn,log2} from 'three/tsl';
export {T};
// floor heights are those of the outside model (js/lm/parade.js); CE = clear height under each ceiling
// storeys: B1, G, 1, 2, 3, 4 (car park), 5
export const LV=[-5,0,5.2,9.8,14.4,19,23],CE=[3.8,3.9,3.5,3.5,3.7,3.2,4.2],NF=7;
export const B0=[-46,-128],BS=[92,256],LP=4,CP=8; // map area in metres, pixels per metre of the light map and the lamp map
const LW=BS[0]*LP,LH=BS[1]*LP,CW=BS[0]*CP,CH=BS[1]*CP;
export const hash=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7+1.7)*43758.5453;return v-Math.floor(v)};
const {min:mn,max:mx,floor:fl,sin:sn,cos:cs,hypot,PI}=Math;

// ---------- picture sheet: words in white on black (used as a mask) in the upper part, pictures below ----------
export class Sheet{
  constructor(w=2048,h=2048,split=1060){const c=this.c=document.createElement('canvas');c.width=w;c.height=h;this.w=w;this.h=h;const x=this.x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);this.a=[0,1,2].map(()=>({x:4,y:4,r:0,end:split}));this.b={x:4,y:split+4,r:0,end:h};this.m=new Map()}
  slot(s,w,h,soft){if(soft&&s.y+(s.x+w+6>this.w?s.r:0)+h+6>s.end)return null;if(s.x+w+6>this.w){s.x=4;s.y+=s.r;s.r=0}if(s.y+h+6>s.end){if(!s.full)console.warn('mall sheet full');s.full=1;s.y=s.end-h-6}const o=[s.x,s.y];s.x+=w+6;s.r=mx(s.r,h+6);return o}
  uv(x,y,w,h,asp){return{u0:(x+.5)/this.w,v0:(y+h-.5)/this.h,u1:(x+w-.5)/this.w,v1:(y+.5)/this.h,asp:asp??w/h}}
  // words in one line; asp = width over height of the written area
  text(t,font='800',fam='Arial,Helvetica,sans-serif',px=46,sp=0,soft){const k='t'+t+font+fam+px+sp;let r=this.m.get(k);if(r)return r;const x=this.x;x.save();x.font=`${font} ${px}px ${fam}`;if(sp)x.letterSpacing=sp+'px';const w=mn(1000,Math.ceil(x.measureText(t).width)+12),h=Math.ceil(px*1.24);
    // words are only masks, so red, green and blue each hold their own page of them
    let ch=soft?2:0,S_=null;for(;ch<3&&!S_;ch++)S_=this.slot(this.a[ch],w,h,soft||ch<2);if(!S_){x.restore();return null}ch--;const[X,Y]=S_;x.globalCompositeOperation='lighter';draw(x,t,X,Y,w,h,['#f00','#0f0','#00f'][ch]);x.restore();r=this.uv(X,Y,w,h);r.ch=ch;this.m.set(k,r);return r}
  pic(k,w,h,f){let r=this.m.get('p'+k);if(r)return r;const[X,Y]=this.slot(this.b,w,h),x=this.x;x.save();x.translate(X,Y);x.beginPath();x.rect(-1,-1,w+2,h+2);x.clip();f(x,w,h);x.restore();r=this.uv(X,Y,w,h);this.m.set('p'+k,r);return r}
}
const draw=(x,t,X,Y,w,h,c='#fff')=>{x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=c;x.textBaseline='middle';x.textAlign='center';x.fillText(t,X+w/2,Y+h*.54,w-8)};
// words that come and go with the shops near you: rows of one small sheet, given back when a shop is put away
export class Slate{
  constructor(w=2048,h=1024,row=44){const c=this.c=document.createElement('canvas');c.width=w;c.height=h;const x=this.x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);this.row=row;this.rows=Array.from({length:fl(h/row)},()=>({who:null,x:0}));this.w=w;this.h=h;const t=this.tex=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter}
  text(who,t){const k=who.words??=new Map();let r=k.get(t);if(r)return r;const x=this.x,h=this.row-4;x.save();x.font='700 34px Arial,Helvetica,sans-serif';const w=mn(900,Math.ceil(x.measureText(t).width)+12);let i=this.rows.findIndex(q=>q.who===who&&q.x+w<this.w);if(i<0)i=this.rows.findIndex(q=>!q.who);if(i<0){x.restore();return null}const q=this.rows[i];if(!q.who){q.who=who;q.x=2;x.fillStyle='#000';x.fillRect(0,i*this.row,this.w,this.row)}const X=q.x,Y=i*this.row+2;q.x+=w+6;draw(x,t,X,Y,w,h);x.restore();this.dirty=1;r={u0:(X+.5)/this.w,v0:(Y+h-.5)/this.h,u1:(X+w-.5)/this.w,v1:(Y+.5)/this.h,asp:w/h,dyn:1};k.set(t,r);return r}
  free(who){who.words=null;for(const q of this.rows)if(q.who===who){q.who=null;q.x=0}}
  flush(){if(this.dirty){this.dirty=0;this.tex.needsUpdate=true}}
}
// up to n sheets as one array picture; a missing one stays grey
export function stack(list,size=2048){const n=list.length,d=new Uint8Array(size*size*4*n).fill(110);list.forEach((c,i)=>{if(!c)return;let q=c;if(!(c instanceof HTMLCanvasElement)||c.width!=size||c.height!=size){q=document.createElement('canvas');q.width=q.height=size;q.getContext('2d').drawImage(c,0,0,size,size)}try{d.set(q.getContext('2d').getImageData(0,0,size,size).data,size*size*4*i)}catch(e){console.warn('sheet',i,e.message)}});
  const t=new T.DataArrayTexture(d,size,size,n);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

// ---------- surface patterns: layers of one array picture, each stored as a factor around the middle grey, so the colour comes from the shape ----------
const SZ=512,NL=14,FILE={marble:2,boards:3,wood:4,terrazzo:6,wall:7};
const metres=[1,1.2,1.8,2,1.1,1,1.4,3,.6,.25,.6,1.2,.8,1.2]; // how big one picture is
let PAT=null;
export function patterns(){if(PAT)return PAT;const d=new Uint8Array(SZ*SZ*4*NL).fill(128),t=new T.DataArrayTexture(d,SZ,SZ,NL);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;
  const c=document.createElement('canvas');c.width=c.height=SZ;const x=c.getContext('2d',{willReadFrequently:true});
  // turn a drawing into factors around its own mean; k = how strong
  const keep=(l,k=1)=>{const s=x.getImageData(0,0,SZ,SZ).data,m=[0,0,0];for(let i=0;i<s.length;i+=4)for(let j=0;j<3;j++)m[j]+=s[i+j];for(let j=0;j<3;j++)m[j]/=SZ*SZ;const o=l*SZ*SZ*4;for(let i=0;i<s.length;i+=4){for(let j=0;j<3;j++)d[o+i+j]=mx(0,mn(255,128*(1+(s[i+j]/m[j]-1)*k)));d[o+i+3]=255}};
  const g=(v,a=1)=>`rgba(${v},${v},${v},${a})`,base=(v=128)=>{x.fillStyle=g(v);x.fillRect(0,0,SZ,SZ)},speck=(n,a,s=1.5)=>{for(let i=0;i<n;i++){x.fillStyle=g(hash(i,3)<.5?0:255,a*hash(i,5));x.fillRect(hash(i,1)*SZ,hash(i,2)*SZ,s,s)}};
  // polished porcelain, four tiles, faint clouds
  base(196);for(let i=0;i<4;i++){const v=hash(i,9)*10-5;x.fillStyle=g(v<0?0:255,Math.abs(v)/255);x.fillRect((i%2)*256,(i>>1)*256,256,256)}for(let i=0;i<150;i++){const q=x.createRadialGradient(0,0,0,0,0,1),v=hash(i,4)<.5?90:255;q.addColorStop(0,g(v,.06));q.addColorStop(1,g(v,0));x.save();x.translate(hash(i,1)*SZ,hash(i,2)*SZ);x.rotate(hash(i,3)*6);x.scale(20+hash(i,6)*70,8+hash(i,7)*22);x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()}speck(5000,.05);x.fillStyle='rgba(70,66,60,.5)';for(const q of[0,256]){x.fillRect(q,0,1.6,SZ);x.fillRect(0,q,SZ,1.6)}keep(1);
  base();speck(60000,.5,2);speck(9000,.4,4);keep(5,.55); // carpet
  base(170);for(let i=0;i<900;i++){x.fillStyle=g(hash(i,1)<.5?90:240,.13);x.fillRect(0,hash(i,2)*SZ,SZ,.6+hash(i,3))}keep(8,.8); // brushed steel
  base();for(let i=0;i<64;i++)for(let j=0;j<64;j++){x.fillStyle=(i+j)%2?g(0,.16):g(255,.14);x.fillRect(i*8,j*8,8,(i+j)%2?8:5)}keep(9,.8); // cloth
  base(215);for(let i=0;i<2;i++)for(let j=0;j<4;j++){const v=hash(i,j)*16-8;x.fillStyle=g(v<0?0:255,Math.abs(v)/200);x.fillRect(i*256+3,j*128+3,250,122)}x.fillStyle='rgba(120,116,108,.8)';for(let i=0;i<2;i++)x.fillRect(i*256,0,3,SZ);for(let j=0;j<4;j++)x.fillRect(0,j*128,SZ,3);keep(10); // wall tile
  base(214);speck(14000,.22,2);x.fillStyle='rgba(120,120,118,.55)';for(const q of[0,256]){x.fillRect(q,0,5,SZ);x.fillRect(0,q,SZ,5)}x.fillStyle=g(255,.7);for(const q of[5,261]){x.fillRect(q,0,2,SZ);x.fillRect(0,q,SZ,2)}keep(11); // hung ceiling
  base(200);for(let j=0;j<8;j++){x.fillStyle=g(20,.55);x.fillRect(0,j*64,SZ,9);x.fillStyle=g(255,.4);x.fillRect(0,j*64+9,SZ,3)}keep(12); // slatted shop wall
  base(150);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=hash(i&7,j)*70;x.fillStyle=`rgb(${110+v},${95+v*.8},${85+v*.7})`;x.fillRect(i*64+(j%2)*32+2,j*32+2,60,28)}speck(9000,.15,2);keep(13,.8);
  const L=new T.ImageLoader();PAT={t,ready:Promise.all(Object.entries(FILE).map(([n,l])=>L.loadAsync(`tex/inside/${n}.webp`).then(i=>{x.drawImage(i,0,0,SZ,SZ);keep(l,n=='wall'?.6:1)}).catch(()=>{}))).then(()=>{t.needsUpdate=true})};return PAT}

// ---------- maps of light ----------
export class Maps{
  constructor(){this.l=Array.from({length:NF},()=>new Float32Array(LW*LH*3).fill(.35));this.c=new Uint8Array(CW*CH*NF).fill(20);this.sh=[]}
  // an even level of light [r,g,b] over a rectangle
  fill(f,x0,z0,x1,z1,c){const L=this.l[f],a=mx(0,fl((x0-B0[0])*LP)),b=mn(LW,Math.ceil((x1-B0[0])*LP)),p=mx(0,fl((z0-B0[1])*LP)),q=mn(LH,Math.ceil((z1-B0[1])*LP));for(let j=p;j<q;j++)for(let i=a;i<b;i++){const k=(j*LW+i)*3;L[k]=c[0];L[k+1]=c[1];L[k+2]=c[2]}}
  // what the ceiling shows from below: v 0..1
  ceil(f,x0,z0,x1,z1,v){const C=this.c,o=CW*CH*f,a=mx(0,Math.round((x0-B0[0])*CP)),b=mn(CW,mx(a+1,Math.round((x1-B0[0])*CP))),p=mx(0,Math.round((z0-B0[1])*CP)),q=mn(CH,mx(p+1,Math.round((z1-B0[1])*CP)));for(let j=p;j<q;j++)C.fill(v*255,o+j*CW+a,o+j*CW+b)}
  // a soft pool of light
  pool(f,x,z,r,c){const L=this.l[f],a=mx(0,fl((x-r-B0[0])*LP)),b=mn(LW,(x+r-B0[0])*LP),p=mx(0,fl((z-r-B0[1])*LP)),q=mn(LH,(z+r-B0[1])*LP);for(let j=p;j<q;j++)for(let i=a;i<b;i++){const d=hypot((i+.5)/LP+B0[0]-x,(j+.5)/LP+B0[1]-z)/r;if(d>=1)continue;const w=(1-d*d)*(1-d*d),k=(j*LW+i)*3;L[k]+=c[0]*w;L[k+1]+=c[1]*w;L[k+2]+=c[2]*w}}
  // soft darkness under and around a thing standing on the floor, applied last
  shade(f,x,z,w,d,ry=0,k=.5,s=.55){this.sh.push([f,x,z,w,d,ry,k,s])}
  bake(){const A=new Float32Array(LW*LH*NF).fill(1);for(const[f,x,z,w,d,ry,k,s]of this.sh){const L=A.subarray(LW*LH*f,LW*LH*(f+1)),c=cs(ry),n=sn(ry),R=hypot(w,d)/2+s,a=mx(0,fl((x-R-B0[0])*LP)),b=mn(LW,(x+R-B0[0])*LP),p=mx(0,fl((z-R-B0[1])*LP)),q=mn(LH,(z+R-B0[1])*LP);for(let j=p;j<q;j++)for(let i=a;i<b;i++){const X=(i+.5)/LP+B0[0]-x,Z=(j+.5)/LP+B0[1]-z,u=mx(0,Math.abs(X*c-Z*n)-w/2),v=mx(0,Math.abs(X*n+Z*c)-d/2),e=1-hypot(u,v)/s;if(e<=0)continue;L[j*LW+i]*=1-k*e*e*(3-2*e)}}
    const u=new Uint8Array(LW*LH*4*NF);for(let f=0;f<NF;f++){const L=this.l[f],o=LW*LH*4*f;for(let i=0;i<LW*LH;i++){for(let j=0;j<3;j++)u[o+i*4+j]=mn(255,Math.sqrt(mx(0,L[i*3+j])*.4)*255);u[o+i*4+3]=A[LW*LH*f+i]*255}}
    const lt=new T.DataArrayTexture(u,LW,LH,NF);lt.minFilter=lt.magFilter=T.LinearFilter;lt.needsUpdate=true;const ct=new T.DataArrayTexture(this.c,CW,CH,NF);ct.format=T.RedFormat;ct.minFilter=T.LinearMipmapLinearFilter;ct.magFilter=T.LinearFilter;ct.generateMipmaps=true;ct.unpackAlignment=1;ct.needsUpdate=true;this.l=this.sh=null;return{lt,ct}}
}

// ---------- the material ----------
export const U={day:uniform(1),mir:uniform(0),mirY:uniform(0)}; // mir: how much of the true mirror picture the floor shows, mirY: its height
export function materials(sheets,slate,lt,ct){const pat=patterns(),P=positionWorld,A=attribute('col','vec4'),M=attribute('prm','vec4'),N0=attribute('nrm','vec4'),uv=attribute('tuv','vec2'),NS=sheets.image.depth;
  const lay=y=>{let l=step(LV[1],y);for(let i=2;i<NF;i++)l=l.add(step(LV[i],y));return l};
  const mirror=new T.RenderTarget(64,64,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true});mirror.texture.anisotropy=1;const h22=p=>fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)))).mul(43758.5)).sub(.5);
  const mapUV=p=>p.sub(vec2(...B0)).div(vec2(...BS));
  const LVn=l=>{let c=float(LV[0]);for(let i=1;i<NF;i++)c=c.add(step(i-.5,l).mul(LV[i]-LV[i-1]));return c};
  const ceilAt=l=>{let c=float(LV[0]+CE[0]);for(let i=1;i<NF;i++)c=c.add(step(i-.5,l).mul(LV[i]+CE[i]-LV[i-1]-CE[i-1]));return c};
  // what a shiny surface sees: the lamps in the ceiling above, the lit floor below
  const seen=(R,l,rough,L)=>{const t=ceilAt(l).sub(P.y).div(max(R.y,.05)).clamp(0,60),h=P.xz.add(R.xz.mul(t)),lod=log2(t.mul(rough).mul(5).add(1)).add(rough.mul(3.2)),s=texture(ct,mapUV(h)).depth(int(l.add(.5))).level(lod).r;return mix(vec3(.30,.285,.26).mul(L),vec3(1,.965,.90).mul(s.mul(s).mul(3.6).add(.16)).mul(max(L.g,.35)),smoothstep(-.06,.08,R.y))};
  const common=()=>{const N=normalize(N0.xyz).toVar(),V=normalize(P.sub(cameraPosition)).toVar(),l=lay(P.y.add(.28)).toVar(),q=texture(lt,mapUV(P.xz.add(N.xz.mul(.45)))).depth(int(l.add(.5))).level(0),L=q.rgb.mul(q.rgb).mul(2.5).mul(mix(q.a,1,smoothstep(0,1.1,P.y.sub(LVn(l))))).toVar();return{N,V,l,L}};
  const body=(fade,lite)=>Fn(()=>{if(lite)Discard(P.y.lessThan(U.mirY.add(.03)));if(fade)Discard(interleavedGradientNoise(screenCoordinate.xy).greaterThan(fade));const{N,V,l,L}=common(),lx=floor(M.x.mul(255).add(.5)).toVar(),g=M.y,e=M.z,m=M.w;
    const tp=texture(pat.t,uv).depth(int(min(lx,NL-1))).rgb.mul(2),ts=texture(sheets,uv).depth(int(clamp(lx.sub(200),0,NS-1))).rgb,c0=select(lx.greaterThan(150),ts,tp).mul(A.rgb).toVar(),alb=c0.mul(c0).toVar();
    const irr=L.mul(mix(1.16,1.0,smoothstep(-1,-.2,N.y)).add(abs(N.z).mul(.07))).mul(A.a);
    if(lite)return alb.mul(irr).add(alb.mul(e.mul(e)).mul(7));
    const R=reflect(V,N).toVar(),nv=clamp(dot(V,N).negate(),0,1),rough=g.oneMinus(),fr=pow(nv.oneMinus(),5).mul(g.mul(g)).mul(.9).add(.04).mul(smoothstep(.05,.3,g)).toVar(),flat=step(.95,N.y).mul(step(abs(P.y.sub(U.mirY)),.06)).mul(smoothstep(.55,.8,g)).mul(U.mir).toVar(),
      // every tile lies a hair out of level, so the picture breaks at the joints
      wob=h22(floor(P.xz.div(.6))).mul(.012).div(P.distance(cameraPosition).mul(.12).add(1)),mc=texture(mirror.texture,vec2(screenUV.x.oneMinus(),screenUV.y).add(wob)).level(rough.mul(6).add(.2)).rgb,env=mix(seen(R,l,rough,L),mc,flat).toVar();fr.addAssign(flat.mul(.10));
    const dif=alb.mul(irr).mul(m.mul(.75).oneMinus()),spc=mix(env.mul(fr),env.mul(alb).mul(1.15),m).mul(A.a.mul(.6).add(.4));
    return dif.add(spc).add(alb.mul(e.mul(e)).mul(7))})();
  const fade=uniform(1).onObjectUpdate(({object})=>object.userData.fade??1);
  const clear=(fd,lite)=>Fn(()=>{const{N,V,l,L}=common(),k=floor(M.x.mul(255).add(.5)).toVar();if(lite)Discard(P.y.lessThan(U.mirY.add(.03)).or(k.lessThan(.5)));const e=M.z,c2=A.rgb.mul(A.rgb).toVar();
    // words: a mask that stays sharp when you stand close
    const t3=texture(sheets,uv).depth(int(0)).rgb,ch=M.y.mul(255),ta=select(ch.lessThan(50),t3.r,select(ch.lessThan(150),t3.g,t3.b)),tb=texture(slate,uv).r,tt=select(k.greaterThan(3.5),tb,ta),w=fwidth(uv.x).mul(2048),msk=mix(clamp(tt.sub(.5).div(max(w.mul(.5),.16)).add(.5),0,1),tt,smoothstep(.8,1.6,w));
    const n2=select(dot(V,N).greaterThan(0),N.negate(),N),R=reflect(V,n2),nv=clamp(dot(V,n2).negate(),0,1),fr=pow(nv.oneMinus(),5).mul(.75).add(.045),env=seen(R,l,float(.05),L);
    const ra=uv.sub(.5).mul(2),fall=pow(max(ra.length().oneMinus(),.0001),1.6),bar=uv.y.mul(uv.y);
    const gl=vec4(env.mul(fr).add(c2.mul(L).mul(A.a)),A.a.add(fr.mul(.35))),tx=vec4(c2.mul(L.mul(.9).add(e.mul(e).mul(9))).mul(msk),msk),po=vec4(c2.mul(e.mul(e)).mul(6).mul(fall),fall.mul(A.a)),be=vec4(c2.mul(e.mul(e)).mul(6).mul(bar),bar.mul(A.a));
    const o=select(k.lessThan(.5),gl,select(k.lessThan(1.5).or(k.greaterThan(3.5)),tx,select(k.lessThan(2.5),po,be)));return fd?o.mul(fd):o})();
  const tr={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
  const mk=(o,c)=>{const q=new T.MeshBasicNodeMaterial({fog:false,...o});if(o.transparent){const v=c.toVar();q.colorNode=v.rgb;q.opacityNode=v.a}else q.colorNode=c;return q};
  const all={solid:mk({},body()),hi:mk({},body(fade)),glass:mk(tr,clear()),hiGlass:mk(tr,clear(fade)),mSolid:mk({},body(null,1)),mGlass:mk(tr,clear(null,1))};
  return{...all,mirror,ready:pat.ready,dispose(){mirror.dispose();for(const k in all)all[k].dispose();lt.dispose();ct.dispose();sheets.dispose();slate.dispose()}}}

// ---------- recorder: shapes go straight into flat arrays ----------
const CC=new Map(),K=new T.Color();
// colours are kept as the square root of the light they reflect
export const rgb=c=>{if(Array.isArray(c))return c;let v=CC.get(c);if(!v){K.set(c);CC.set(c,v=[Math.sqrt(K.r)*255,Math.sqrt(K.g)*255,Math.sqrt(K.b)*255])}return v};
export class Rec{
  constructor(v=4096){this.v=0;this.i=0;this.cap=v;this.P=new Float32Array(v*3);this.N=new Int8Array(v*4);this.T=new Float32Array(v*2);this.C=new Uint8Array(v*4);this.M=new Uint8Array(v*4);this.I=new Uint32Array(v*2)}
  room(v,i){if(this.v+v>this.cap){const c=this.cap=mx(this.cap*2,this.v+v),g=(a,n)=>{const b=new a.constructor(c*n);b.set(a);return b};this.P=g(this.P,3);this.N=g(this.N,4);this.T=g(this.T,2);this.C=g(this.C,4);this.M=g(this.M,4)}if(this.i+i>this.I.length){const b=new Uint32Array(mx(this.I.length*2,this.i+i));b.set(this.I);this.I=b}}
  clear(){this.v=this.i=0;return this}
  mesh(mat){if(!this.i)return null;const g=new T.BufferGeometry(),a=(n,A,s,k)=>g.setAttribute(n,new T.BufferAttribute(A.slice(0,this.v*s),s,k));a('position',this.P,3);a('nrm',this.N,4,true);a('tuv',this.T,2);a('col',this.C,4,true);a('prm',this.M,4,true);g.setIndex(new T.BufferAttribute(this.I.slice(0,this.i),1));g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.matrixAutoUpdate=false;return o}
}
// surface kinds: l layer, g gloss, e glow, m metal
export const S={paint:{l:0,g:.42},matte:{l:0,g:.08},gloss:{l:0,g:.86},plastic:{l:0,g:.62},metal:{l:8,g:.72,m:.9},chrome:{l:0,g:.95,m:1},tile:{l:1,g:.93},marble:{l:2,g:.93},boards:{l:3,g:.62},wood:{l:4,g:.5},carpet:{l:5,g:0},terr:{l:6,g:.88},wall:{l:7,g:.1},cloth:{l:9,g:.02},wtile:{l:10,g:.85},grid:{l:11,g:.04},slat:{l:12,g:.3},brick:{l:13,g:.06},
  lamp:{l:0,g:0,e:.95},soft:{l:0,g:0,e:.55},dim:{l:0,g:.2,e:.3},glow:{l:0,g:0,e:.44},cove:{l:0,g:0,e:.72},screen:{l:0,g:.7,e:.42}};
const fin=s=>{s.p=[s.l,(s.g||0)*255,(s.e||0)*255,(s.m||0)*255];s.s=1/(metres[s.l]||1);return s};for(const k in S)fin(S[k]);
// picture of sheet i, glowing by lit 0..1
export const picS=(i,lit=0)=>{const q=Math.round(mn(1,+lit)*10);return S['pic'+i+'_'+q]??=fin({l:200+i,g:.32,e:Math.sqrt(q/10)*.5})};

export let R=null,G=null; // where shapes go now: solid things, see-through things
export const into=(o,g,f)=>{const a=R,b=G;R=o;G=g;try{f()}finally{R=a;G=b}};
let X=[1,0,0,0,1,0,0,0,1,0,0,0],FY=0,SH=1;
export const setFloor=y=>{FY=y};export const shadeBy=(k,f)=>{const o=SH;SH=o*k;f();SH=o};
const mul=(a,b)=>{const o=new Array(12);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];for(let r=0;r<3;r++)o[9+r]=a[r]*b[9]+a[3+r]*b[10]+a[6+r]*b[11]+a[9+r];return o};
export const pen=()=>X,withPen=(m,f)=>{const o=X;X=m;try{f()}finally{X=o}};
export const at=(x,y,z,ry,f)=>{const o=X,c=cs(ry||0),s=sn(ry||0);X=mul(o,[c,0,-s,0,1,0,s,0,c,x,y,z]);try{f()}finally{X=o}};
const EM=new T.Matrix4(),EE=new T.Euler();
export const tilt=(x,y,z,rx,ry,rz,f)=>{const o=X,e=EM.makeRotationFromEuler(EE.set(rx,ry,rz,'YXZ')).elements;X=mul(o,[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],x,y,z]);try{f()}finally{X=o}};
export const world=(x,y,z)=>[X[0]*x+X[3]*y+X[6]*z+X[9],X[1]*x+X[4]*y+X[7]*z+X[10],X[2]*x+X[5]*y+X[8]*z+X[11]];
export const heading=()=>Math.atan2(X[6],X[8]);
// one vertex; ao = local darkness 0..1
function vx(r,s,c,x,y,z,a,b,d,u,v,ao){const i=r.v++,p=i*3,q=i*4,e=X,wy=e[1]*x+e[4]*y+e[7]*z+e[10];r.P[p]=e[0]*x+e[3]*y+e[6]*z+e[9];r.P[p+1]=wy;r.P[p+2]=e[2]*x+e[5]*y+e[8]*z+e[11];const A=e[0]*a+e[3]*b+e[6]*d,B=e[1]*a+e[4]*b+e[7]*d,D=e[2]*a+e[5]*b+e[8]*d,l=127/(hypot(A,B,D)||1);r.N[q]=A*l;r.N[q+1]=B*l;r.N[q+2]=D*l;r.T[i*2]=u;r.T[i*2+1]=v;
  const h=wy-FY,k=ao*SH*(h<.6&&h>-.02?.74+.43*mx(0,h):1);r.C[q]=c[0];r.C[q+1]=c[1];r.C[q+2]=c[2];r.C[q+3]=mn(255,(c[3]??255)*k);const m=s.p;r.M[q]=m[0];r.M[q+1]=m[1];r.M[q+2]=m[2];r.M[q+3]=m[3]}
const quadI=(r,v)=>{const I=r.I,i=r.i;I[i]=v;I[i+1]=v+1;I[i+2]=v+2;I[i+3]=v;I[i+4]=v+2;I[i+5]=v+3;r.i+=6};
let seq=0;export const reseed=n=>{seq=n},seqNow=()=>seq;
// box standing on y. mask picks faces: +x 1, -x 2, +y 4, -y 8, +z 16, -z 32. By default the underside is left out when it stands on the floor
export function box(s,c,x,y,z,w,h,d,mask){const r=R;r.room(24,36);c=rgb(c);const a=w/2,b=d/2,x0=x-a,x1=x+a,y0=y,y1=y+h,z0=z-b,z1=z+b,k=s.s,o=s.l&&s.l<200?hash(++seq)*3:0,J=.97+.05*hash(++seq,2),cc=s.e||s.l>150?c:[mn(255,c[0]*J),mn(255,c[1]*J),mn(255,c[2]*J)];if(mask===undefined)mask=y<=.02?55:63;const lo=h>.5?.88:.94;
  const f=(p,n,t)=>{const v=r.v;for(let i=0;i<4;i++)vx(r,s,cc,p[i*3],p[i*3+1],p[i*3+2],n[0],n[1],n[2],t[i*2]*k+o,t[i*2+1]*k+o,p[i*3+1]==y0?lo:1);quadI(r,v)};
  if(mask&1)f([x1,y0,z1,x1,y0,z0,x1,y1,z0,x1,y1,z1],[1,0,0],[0,0,d,0,d,h,0,h]);if(mask&2)f([x0,y0,z0,x0,y0,z1,x0,y1,z1,x0,y1,z0],[-1,0,0],[0,0,d,0,d,h,0,h]);
  if(mask&4)f([x0,y1,z1,x1,y1,z1,x1,y1,z0,x0,y1,z0],[0,1,0],[0,0,w,0,w,d,0,d]);if(mask&8)f([x0,y0,z0,x1,y0,z0,x1,y0,z1,x0,y0,z1],[0,-1,0],[0,0,w,0,w,d,0,d]);
  if(mask&16)f([x0,y0,z1,x1,y0,z1,x1,y1,z1,x0,y1,z1],[0,0,1],[0,0,w,0,w,h,0,h]);if(mask&32)f([x1,y0,z0,x0,y0,z0,x0,y1,z0,x1,y1,z0],[0,0,-1],[0,0,w,0,w,h,0,h])}
// level surface with its pattern fixed to the world, so neighbouring pieces join; up=-1 for ceilings
export function slab(s,c,x0,z0,x1,z1,y,up=1,ao=1){const r=R,v=r.v;r.room(4,6);c=rgb(c);const k=s.s,q=up>0?[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],o=SH,F=FY;SH=1;FY=-99;for(const[x,z]of q){const w=world(x,y,z);vx(r,s,c,x,y,z,0,up,0,w[0]*k,w[2]*k,ao)}FY=F;SH=o;quadI(r,v)}
// level surface of any outline with holes, points as [x,z] of the scene
export function poly(s,c,out,holes,y,up=1){const V=l=>l.map(p=>new T.Vector2(p[0],p[1])),a=V(out),h=holes.map(V);if(T.ShapeUtils.isClockWise(a))a.reverse();for(const q of h)if(!T.ShapeUtils.isClockWise(q))q.reverse();const t=T.ShapeUtils.triangulateShape(a,h),all=[...a,...h.flat()],r=R,v=r.v,k=s.s,F=FY;r.room(all.length,t.length*3);c=rgb(c);FY=-99;for(const p of all)vx(r,s,c,p.x,y,p.y,0,up,0,p.x*k,p.y*k,1);FY=F;for(const q of t){const[A,B,C]=q.map(i=>all[i]),ccw=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x)>0;const w=ccw==(up>0)?[q[0],q[2],q[1]]:q;for(const i of w)r.I[r.i++]=v+i}}
// round column wrapped in a picture of the sheet
export function column(s,c,x,y,z,rad,h,cell,n=20,turns=1){const r=R,v=r.v;c=rgb(c);r.room((n+1)*2*turns,n*6*turns);for(let q=0;q<turns;q++)for(let i=0;i<=n/turns;i++){const t=(q/turns+i/n)*2*PI,A=sn(t),B=cs(t),u=cell.u0+(cell.u1-cell.u0)*i/(n/turns);vx(r,s,c,x+A*rad,y,z+B*rad,A,0,B,u,cell.v0,1);vx(r,s,c,x+A*rad,y+h,z+B*rad,A,0,B,u,cell.v1,1)}const m=n/turns;for(let q=0;q<turns;q++)for(let i=0;i<m;i++){const e=v+(q*(m+1)+i)*2,I=r.I;I[r.i++]=e;I[r.i++]=e+2;I[r.i++]=e+3;I[r.i++]=e;I[r.i++]=e+3;I[r.i++]=e+1}}
// upright panel in the xy plane facing +z; pattern in metres, or a cell of a sheet
export function face(s,c,x,y,z,w,h,cell,back){const r=R,v=r.v,k=s.s;r.room(4,6);c=rgb(c);const u=cell?[cell.u0,cell.v0,cell.u1,cell.v0,cell.u1,cell.v1,cell.u0,cell.v1]:[0,0,w*k,0,w*k,h*k,0,h*k],n=back?-1:1;for(let i=0;i<4;i++){const a=i==1||i==2?1:-1,b=i>1?1:0;vx(r,s,c,x+a*n*w/2,y+b*h,z,0,0,n,u[i*2],u[i*2+1],b||s.l>150?1:.9)}quadI(r,v)}
// any four corners, front side by the order given (counter-clockwise)
export function quad4(s,c,p,uv,ao){const r=R,v=r.v;r.room(4,6);c=rgb(c);const a=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],b=[p[9]-p[0],p[10]-p[1],p[11]-p[2]],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],k=s.s;for(let i=0;i<4;i++)vx(r,s,c,p[i*3],p[i*3+1],p[i*3+2],n[0],n[1],n[2],uv?uv[i*2]:(i==1||i==2?1:0)*hypot(...a)*k,uv?uv[i*2+1]:(i>1?1:0)*hypot(...b)*k,ao?ao[i]:1);quadI(r,v)}
// turned shape from [radius,height] pairs, sharp corners stay sharp
export function lathe(s,c,x,y,z,prof,n=12){const r=R,m=prof.length-1;c=rgb(c);r.room(m*2*(n+1),m*n*6);for(let k=0;k<m;k++){const[a,p]=prof[k],[b,q]=prof[k+1],l=hypot(b-a,q-p)||1,na=(q-p)/l,nb=-(b-a)/l,v=r.v;for(const[rr,h]of[[a,p],[b,q]])for(let j=0;j<=n;j++){const t=j/n*2*PI,X1=sn(t),Z1=cs(t);vx(r,s,c,x+X1*rr,y+h,z+Z1*rr,X1*na,nb,Z1*na,j/n*rr*6*s.s,h*s.s,1)}for(let j=0;j<n;j++){const e=v+j,f=e+n+1,I=r.I;I[r.i++]=e;I[r.i++]=e+1;I[r.i++]=f+1;I[r.i++]=e;I[r.i++]=f+1;I[r.i++]=f}}}
export const cyl=(s,c,x,y,z,r,h,r2=r,n=12)=>lathe(s,c,x,y,z,[[r,0],[r2,h],[0,h]],n);
// ball or egg
export function ball(s,c,x,y,z,a,b=a,n=8){const r=R,m=mx(3,n>>1),v=r.v;c=rgb(c);r.room((m+1)*(n+1),m*n*6);for(let i=0;i<=m;i++){const t=PI*i/m,q=sn(t),h=-cs(t);for(let j=0;j<=n;j++){const p=j/n*2*PI;vx(r,s,c,x+sn(p)*q*a,y+h*b,z+cs(p)*q*a,sn(p)*q/a,h/b,cs(p)*q/a,j/n,i/m,1)}}for(let i=0;i<m;i++)for(let j=0;j<n;j++){const e=v+i*(n+1)+j,f=e+n+1,I=r.I;I[r.i++]=e;I[r.i++]=e+1;I[r.i++]=f+1;I[r.i++]=e;I[r.i++]=f+1;I[r.i++]=f}}
// tube through points
export function tube(s,c,pts,rad,n=6){const r=R,m=pts.length;c=rgb(c);r.room(m*(n+1),(m-1)*n*6);const v=r.v;let ux=0,uy=1,uz=0;for(let i=0;i<m;i++){const a=pts[mx(0,i-1)],b=pts[mn(m-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;if(!i&&Math.abs(dy)>.8){ux=1;uy=0;uz=0}
    let k=ux*dx+uy*dy+uz*dz;ux-=dx*k;uy-=dy*k;uz-=dz*k;l=hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;const wx=dy*uz-dz*uy,wy=dz*ux-dx*uz,wz=dx*uy-dy*ux;for(let j=0;j<=n;j++){const t=-j/n*2*PI,A=cs(t),B=sn(t),nx=ux*A+wx*B,ny=uy*A+wy*B,nz=uz*A+wz*B;vx(r,s,c,pts[i][0]+nx*rad,pts[i][1]+ny*rad,pts[i][2]+nz*rad,nx,ny,nz,j/n,i*.2,1)}}
  for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const e=v+i*(n+1)+j,f=e+n+1,I=r.I;I[r.i++]=e;I[r.i++]=f+1;I[r.i++]=e+1;I[r.i++]=e;I[r.i++]=f;I[r.i++]=f+1}}
// a finished three.js shape
export function geo(s,c,g){const r=R,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=r.v,m=p.count,ix=g.index;c=rgb(c);r.room(m,ix?ix.count:m);for(let i=0;i<m;i++)vx(r,s,c,p.getX(i),p.getY(i),p.getZ(i),n?n.getX(i):0,n?n.getY(i):1,n?n.getZ(i):0,u?u.getX(i):0,u?u.getY(i):0,1);if(ix)for(let i=0;i<ix.count;i++)r.I[r.i++]=v+ix.getX(i);else for(let i=0;i<m;i++)r.I[r.i++]=v+i}

// ---------- see-through things ----------
const TR=(k,e=0)=>({l:k,s:1,p:[k,0,e*255,0]});export const GLS=TR(0);const T3=e=>[0,1,2].map(c=>({l:1,s:1,p:[1,c*100,e*255,0]})),TXT=T3(0),TXL=T3(.46),TXD=T3(.3),DYN=TR(4),DYL=TR(4,.46),POL=TR(2,.4),SHD=TR(2,0),BEM=TR(3,.4);
export const gq=(s,c,a,p,n,uv)=>{const r=G,v=r.v;r.room(4,6);const q=rgb(c),k=[q[0],q[1],q[2],a*255],F=FY,H=SH;FY=-99;SH=1;for(let i=0;i<4;i++)vx(r,s,k,p[i*3],p[i*3+1],p[i*3+2],n[0],n[1],n[2],uv?uv[i*2]:0,uv?uv[i*2+1]:0,1);FY=F;SH=H;quadI(r,v)};
export const pane=(x,y,z,w,h,c=0xa8c4bd,a=.05)=>gq(GLS,c,a,[x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z],[0,0,1]);
export const paneSide=(x,y,z,d,h,c=0xa8c4bd,a=.05)=>gq(GLS,c,a,[x,y,z+d/2,x,y,z-d/2,x,y+h,z-d/2,x,y+h,z+d/2],[1,0,0]);
export const paneFlat=(x,y,z,w,d,c=0xa8c4bd,a=.05)=>gq(GLS,c,a,[x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2],[0,1,0]);
// words of the sheet, h = height of the line, y = its middle; lit: 0 painted, 1 glowing, .5 a little
export function words(cell,c,x,y,z,h,lit=0,maxW=99){if(!cell)return 0;let w=h*cell.asp;if(w>maxW){h*=maxW/w;w=maxW}const s=cell.dyn?(lit>.2?DYL:DYN):(lit>.75?TXL:lit>.2?TXD:TXT)[cell.ch||0];gq(s,c,1,[x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z],[0,0,1],[cell.u0,cell.v0,cell.u1,cell.v0,cell.u1,cell.v1,cell.u0,cell.v1]);return w}
// soft patch on the floor: light when lit, else shadow
export const patch=(x,y,z,w,d,c,a,lit)=>gq(lit?POL:SHD,c,a,[x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2],[0,1,0],[0,0,1,0,1,1,0,1]);
export const beam=(x,y,z,w,h,c,a=0)=>gq(BEM,c,a,[x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z],[0,0,1],[0,0,1,0,1,1,0,1]);
