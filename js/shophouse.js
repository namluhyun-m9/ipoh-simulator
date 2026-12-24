// Shophouses of Old Town and New Town (style 0): real shape where the outline or a shadow needs it, everything finer comes from the relief and goods pictures in shopmat.js.
// One bay = one house: early (timber eave, louvres), Straits (plaster ornament, arches, balusters) or art deco (bands, hoods, steel windows), and new, worn or run down.
import {H,hash} from './world.js';
import {CO,GL,RS,TL,ME,EM,CA,AC,AT,DK,BO,PAVE,RT,CEIL,BEAM,bays,pal,shut,blend,mul,TRIM,CONC,WOOD,plant,gem,ghost,hidden,A_H,A_V,A_P,A_G,sideCol} from './facade.js';
import {look} from './real.js';
import {RL,WR,GS,SH,PW,SW,FI,CELL,UV,GU,WI} from './shopmat.js';
const fr=x=>x-Math.floor(x),FN=[0,-.22,.975];
// one relief picture on a flat or slanted face; p = part of the picture across, flip mirrors it
const rl=(F,n,a,b,c,d,w,fi,col,ao=1,lamp=0,w1=w,p0=0,p1=1,fl=0)=>{const q=UV[n],x=q[0]+q[2]*(fl?p1:p0),y=q[0]+q[2]*(fl?p0:p1);F.s(RL,col,ao,lamp,fi+(fl?128:0));F.q([a,c,w],[b,c,w],[b,d,w1],[a,d,w1],w1>w?FN:[0,0,1],[x,q[1],y,q[1],y,q[1]+q[3],x,q[1]+q[3]])};
// a leaf standing open from (u,w) along (du,dw); both faces
const rleaf=(F,n,u,w,du,dw,len,c,d,fi,col,fl=0,lamp=0)=>{const q=UV[n],e=u+du*len,f=w+dw*len,x=q[0]+(fl?q[2]:0),y=q[0]+(fl?0:q[2]),t=[x,q[1],y,q[1],y,q[1]+q[3],x,q[1]+q[3]],ns=F.ns;F.ns=2;F.s(RL,col,.95,lamp,fi+(fl?128:0));F.q([u,c,w],[e,c,f],[e,d,f],[u,d,w],[-dw,0,du],t);F.s(RL,col,.95,lamp,fi+(fl?0:128));F.q([e,c,f],[u,c,w],[u,d,w],[e,d,f],[dw,0,-du],[y,q[1],x,q[1],x,q[1]+q[3],y,q[1]+q[3]]);F.ns=ns};
// a moulding or tiled pattern along u; hm = height of the picture used (0 = the whole moulding)
const wr=(F,n,a,b,c,d,w,fi,col,ao=1,lamp=0,w1=w,hm=0)=>{const h=hm||CELL[n][5];F.s(WR,col,ao,lamp,fi*16+WI[n]);F.q([a,c,w],[b,c,w],[b,d,w1],[a,d,w1],w1>w?FN:[0,0,1],[a,0,b,0,b,h,a,h])};
// moulding that leans out of the wall with a real top (and ends): the outline and the shadow are true, the profile is drawn
const ledge=(F,n,a,b,c,d,w0,w1,col,X,fi=FI.one,ends=0)=>{wr(F,n,a,b,c,d,w0,fi,col,1,0,w1);F.s(SW,col,.96,0,X);F.q([a,d,w1],[b,d,w1],[b,d,0],[a,d,0],[0,1,0]);if(ends&1)F.q([a,c,0],[a,c,w0],[a,d,w1],[a,d,0],[-1,0,0]);if(ends&2)F.q([b,c,w0],[b,c,0],[b,d,0],[b,d,w1],[1,0,0])};
const gd=(F,n,a,b,c,d,w,cut=0,ao=1,lamp=0,part)=>{const q=GU[n],[p,r,s,t]=part||[0,0,1,1];F.s(GS,[1,1,1],ao,lamp,cut);F.q([a,c,w],[b,c,w],[b,d,w],[a,d,w],[0,0,1],[q[0]+p*q[2],q[1]+r*q[3],q[0]+s*q[2],q[1]+r*q[3],q[0]+s*q[2],q[1]+t*q[3],q[0]+p*q[2],q[1]+t*q[3]])};
const KIND=[[/kopi|coffee|caf[eé]|kafe|restoran|restaurant|makan|nasi|mee?\b|noodle|food|bak[eé]|kue|dim ?sum|tea|teh|bar\b|chicken|ayam|dessert|eat/i,0],[/pharm|farmasi|medic|ubat|sinseh|herb|clinic|klinik|dent/i,5],[/boutique|butik|fashion|cloth|tailor|textile|kasut|shoe|apparel|pakaian|bridal|kain/i,3],[/hardware|auto|motor|tyre|tayar|electric|elektrik|tool|machin|paint|cat\b|perkakas|repair|computer|telefon|phone|industr/i,2],[/gift|craft|antique|ceram|home|furnit|perabot|book|optic|jewel|emas|art\b|gallery/i,4]];

// hand-painted shop board, 512 x 64: ground, border, shaded letters, a round seal with the trade at the ends, then years of sun and rain
const SG=[['#15120f','#e8c25a','#6b4a12','#b98f35'],['#b01f1a','#fbe6a6','#4d0b08','#f0c456'],['#f5efdf','#b3221b','#c9b98f','#1f4f7d'],['#14533f','#f7ecc6','#06261c','#e2b13c'],['#1f4a86','#ffffff','#0b2247','#f2c53d'],['#efb52c','#8e1610','#fff0b8','#8e1610'],['#f8f7f2','#17457c','#c8d2dc','#c8281f'],['#6e2a17','#f6dfa8','#2b0d05','#d8a24a'],['#dfe9df','#1c5b45','#a9bfae','#b8302a']],SEAL=['茶','金','五','布','藝','藥'];
export function paintSign(x,u,v,t,h,g){const k=g||SG[h*9|0],q=fr(h*57.3),R=i=>fr(h*91.7+i*.6180339),serif=q<.42;x.fillStyle=k[0];x.fillRect(u,v,512,64);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(u,v+21,512,1);x.fillRect(u,v+42,512,1);x.lineWidth=q>.7?4:2;x.strokeStyle=k[3];x.strokeRect(u+5,v+5,502,54);if(q<.7){x.lineWidth=1;x.strokeRect(u+9,v+9,494,46)}
  x.textAlign='center';x.textBaseline='middle';let f=38;const set=()=>x.font=`${serif?700:800} ${f}px ${serif?'Georgia,"Noto Serif","Times New Roman",':''}"Noto Sans","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif`;do{set();f-=2}while(x.measureText(t).width>474&&f>13);const w=x.measureText(t).width;
  if(w<366){let ty=5.5;for(const[a,b]of KIND)if(a.test(t)){ty=b;break}const c=ty==5.5?'號':SEAL[ty];for(const s of[-1,1]){const X=u+256+s*218;x.fillStyle=k[3];x.beginPath();x.arc(X,v+32,19,0,7);x.fill();x.fillStyle=k[0];const g=x.font;x.font='700 24px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.fillText(c,X,v+34);x.font=g}}
  x.fillStyle=k[2];x.fillText(t,u+258.5,v+36.5,480);x.fillStyle=k[1];x.fillText(t,u+256,v+34,480);
  x.fillStyle='rgba(60,45,25,.13)';for(let i=0;i<9;i++)x.fillRect(u+R(i)*512,v,1+R(i+20)*4,14+R(i+40)*50);x.fillStyle='rgba(235,225,200,.16)';for(let i=0;i<7;i++)x.fillRect(u+R(i+60)*500,v+R(i+80)*60,3+R(i+90)*22,2)}

export function* shophouse(F,b,o){airwell(F,b);const n2=b.H<4.6?0:Math.max(1,Math.min(b.nf-1,Math.floor((b.H-4)/2.5))),sh=n2?(b.H-4)/n2:0;
  for(let i=0;i<b.E.length;i++){const e=b.E[i];if(e.L<.05)continue;if(e.f==2){const nb=bays(e.L),bw=e.L/nb,op=e.op=[];for(let k=0;k<nb;k++)op.push(front(b,e,i,k,nb,o));
    // the wall above takes its night light from the shop below: vertices near a party wall get a mean of both sides
    const lv=k=>op[Math.max(0,Math.min(nb-1,k))].open?1:0,f1=x=>x<0?0:x>1?1:x;for(let k=0;k<nb;k++){const a=lv(k-1),m=lv(k),c=lv(k+1),x0=k*bw,x1=x0+bw,v=8+32*m;F.gl=a==m&&c==m?()=>v:x=>8+32*(m+(a-m)*.5*f1(1-(x-x0)/.9)+(c-m)*.5*f1(1-(x1-x)/.9))|0;bay(F,b,e,i,k,nb,n2,sh,o);F.gl=null;yield}}else{back(F,b,e,i,n2,sh,o);yield}}
  // short return walls where a recessed front meets a flush neighbouring edge
  for(const[x0,z0,x1,z1]of b.J){const L=Math.hypot(x1-x0,z1-z0),nx=(z1-z0)/L,nz=-(x1-x0)/L;F.at(x1,b.y,z1,nx,nz,b.seed*255).s(SW,mul(pal(fr(b.seed*5.317)),.95),.7,0,120);F.q([0,b.lo,0],[L,b.lo,0],[L,CEIL,0],[0,CEIL,0],[0,0,1])}}

// air well between two roof ranges, or a jack roof on the ridge of a single range, one for every second shop
function airwell(F,b){const e=b.E[b.front],W=e.depth;if(b.R?.roof==1||!(W>8&&W<46)||b.A<e.L*W*.8)return;const nr=Math.max(1,Math.round(W/11)),nb=bays(e.L),bw=e.L/nb;F.at(e.x,b.y,e.z,e.nx,e.nz,b.seed*255);
  for(let k=0;k<nb;k++){if(hash(b.seed*77,k)<.45)continue;const u=(k+.5)*bw,h=.95;if(nr>1){const w=-W/nr;F.s(SW,sideCol(b),.9,0,190);for(const[a,c,p,q]of[[u-h,u+h,w+h-.14,w+h],[u-h,u+h,w-h,w-h+.14],[u-h,u-h+.14,w-h,w+h],[u+h-.14,u+h,w-h,w+h]])F.box(a,c,b.H-.2,b.H+1,p,q,47);F.s(DK,[.05,.05,.05],.4);F.q([u-h,b.H+.35,w+h],[u+h,b.H+.35,w+h],[u+h,b.H+.35,w-h],[u-h,b.H+.35,w-h],[0,1,0])}
    else{const w=-W/2,y=b.H+W/4;F.s(SW,[.86,.83,.76],.8,0,110);F.box(u-.7,u+.7,y-.5,y+.35,w-.6,w+.55,38);wr(F,'vent2',u-.7,u+.7,y-.3,y+.32,w+.56,FI.wood,[.62,.50,.38],.8,0,w+.56,.4);F.s(RT,CONC);for(const s of[1,-1]){const a=[u-s*.95,y+.3,w+s*.9],c=[u+s*.95,y+.3,w+s*.9];F.q(a,c,[c[0],y+.75,w],[a[0],y+.75,w],[0,.9,s*.43],[0,0,1.9,0,1.9,1,0,1])}}}}

// kind of shopfront: t<.22 timber doors, <.45 roller shutter, else open
function front(b,e,ei,k,nb,o){const ib=nb-1-k,bw=e.L/nb,u0=k*bw,u1=u0+bw,r=i=>hash(b.seed*917.3+ib*13.7+ei*3.1,i*1.9+.3),R=look(b,ei,ib),nm=b.sn?.get(ei+':'+ib)||'',dead=R?.dead??(!b.pl.length&&r(5)<.16),i0=k==0?e.il:Math.min(Math.max(u0,e.il),e.ir),i1=k==nb-1?e.ir:Math.min(Math.max(u1,e.il),e.ir);
  let t=r(8);const cor=o.corner(b,ei,k,nb);if(b.pl.length&&t<.45)t=.55+t*.6;if(cor&&t>=.45)t=r(8)*.44;if(R?.door&&!nm)t=R.door==1?.1:.3;else if(dead)t=r(8)<.08?.1:.3;else if(!b.pl.length&&r(59)<.28)t=.1;return{t,cor,open:i1-i0>=2.5&&t>=.45}}

function bay(F,b,e,ei,k,nb,n2,sh,o){const L=e.L,bw=L/nb,u0=k*bw,u1=u0+bw,ib=nb-1-k,cx=(u0+u1)/2,hb=fr(ib*.38197+b.seed*5.317),r=i=>hash(b.seed*917.3+ib*13.7+ei*3.1,i*1.9+.3),D=e.D,arc=D>1;F.at(e.x,b.y,e.z,e.nx,e.nz,fr(hb*17.3+ib*.27)*255);
  const R=look(b,ei,ib),mod=!!R?.mod,dead=R?.dead??(!b.pl.length&&r(5)<.16),age=dead?1:R?.wall&&!R.soft?r(2)<.55?0:1:r(2)<.34?0:r(2)<.80?1:2,up=dead?235:[14+r(3)*24,70+r(3)*70,165+r(3)*50][age],c0=R?.wall||pal(hb),c=age==0?c0:blend(c0,[.84,.81,.74],R?.wall&&!R.soft?.04:age==1?.10:.24),trim=R?.trim||blend(c,TRIM,age==0?.88:.62),sc0=R?.shut||shut(fr(hb*7.3)),sc=blend(sc0,[.62,.62,.58],[.06,.20,.36][dead?2:age]),H0=b.H,style=hash(b.seed*31,4),g=(u,w)=>H(e.x+u*e.nz+w*e.nx,e.z-u*e.nx+w*e.nz)+.11-b.y,lo=b.lo;
  const name=b.sg?.get(ei+':'+ib),nm=b.sn?.get(ei+':'+ib)||'',pl=(a=1)=>F.s(SW,c,a,0,up),tr=(a=1)=>F.s(SW,trim,a,0,up*.6),lamp=r(6)<.55&&!dead,al=lamp?55:0,fst=k==0?1:0,lst=k==nb-1?2:0,ends=fst|lst;
  const hz=dead?6:r(33)<.38?[0,8,15][r(16)*3|0]:[1,2,3,4,5,7,9,10,11,12,13,14][r(16)*12|0]; // word on the board of an unnamed shop
  // period, shared by neighbouring bays
  const per=R?.per??hash(b.seed*43+(ib/(3+b.seed*3|0)|0)*7.3,6),early=per<.24,deco=per>.72,orn=!early&&!deco,two=FI.two;
  // ---- upper wall, openings and trim
  const nW=!n2||mod?1:orn||early?3:r(7)<.55?1:2,mar=.34,us=bw-2*mar,pt=us/nW,ww=nW==1?us*.82:deco?pt*.72:Math.min(nW==3?.98:1.25,pt*(early?.70:.74)),kind=nW==1?'band':deco?'steel':R?.win?R.win:orn?(r(7)<.62?'arch':'seg'):r(7)<.25?'seg':'rect';
  const wall=(v0,v1,holes)=>{const cut=v1-.55;pl();if(holes.length&&cut<=holes[0][3]+.05){F.ao=1;F.wall(u0,u1,v0,holes[0][3],0,holes.map(h=>[h[0],h[1],h[2],h[3]]));F.ao=[1,1,.72,.72];F.q([u0,holes[0][3],0],[u1,holes[0][3],0],[u1,v1,0],[u0,v1,0],[0,0,1])}else{F.wall(u0,u1,v0,cut,0,holes);F.ao=[1,1,.72,.72];F.q([u0,cut,0],[u1,cut,0],[u1,v1,0],[u0,v1,0],[0,0,1])}F.ao=1};
  let v=BEAM;for(let j=0;j<n2;j++){const vb=3.5+j*sh,sill=vb+(deco?.95:orn?.74:.66),head=vb+Math.min(sh-.5,2.72),rise=kind=='arch'?Math.min(ww/2,.55):kind=='seg'?.16:0,hs=[];for(let i=0;i<nW;i++){const m=u0+mar+pt*(i+.5);hs.push([m-ww/2,m+ww/2,sill,head])}
    const top=j==n2-1?H0:vb+sh;wall(v,top,hs);v=top;
    hs.forEach((h,i)=>{const w=j*7+i,m=(h[0]+h[1])/2;pl();F.reveal(...h,0,.2,rise>0);if(rise){pl();F.arch(h[0],h[1],head-rise,head,0,.2,kind=='arch'?8:5,.10,trim)}else if(!deco){if(orn||style<.5)ledge(F,'m_string',h[0]-.14,h[1]+.14,head+.03,head+.20,.02,.13,trim,up*.6,FI.one,3);else{tr();F.box(h[0]-.10,h[1]+.10,head,head+.13,0,.06)}}
      ledge(F,'m_string',h[0]-.12,h[1]+.12,sill-.12,sill,.03,.12,trim,up*.7,FI.one,3);
      if(!orn&&!deco)for(const s of[-1,1])rl(F,'corbel',m+s*ww*.42-.05,m+s*ww*.42+.05,sill-.30,sill-.12,.02,FI.one,trim,1,0,.09);
      windowIn(F,h,kind,sc,dead,k=>r(20+w*5+k),rise,trim);if(orn&&rise){rl(F,'corbel',m-.09,m+.09,head-.14,head+.22,.075,FI.one,trim,1,0,.15);tr();F.q([m-.09,head-.14,0],[m-.09,head-.14,.075],[m-.09,head+.22,.15],[m-.09,head+.22,0],[-1,0,0]);F.q([m+.09,head-.14,.075],[m+.09,head-.14,0],[m+.09,head+.22,0],[m+.09,head+.22,.15],[1,0,0])}});
    if(orn){ // carved panels or glazed vases under the windows, pilasters with leaf capitals between them, garlands above
      const pn=['vase','festoon','scroll','coffer'][style*8&3],bal=style<.42;for(const h of hs){const y0=vb+.13,y1=sill-.13;if(bal)wr(F,'baluster',h[0]-.02,h[1]+.02,y0,y1,.03,FI.glaze,r(64)<.6?[.20,.46,.36]:trim,1);else rl(F,pn,h[0]-.05,h[1]+.05,y0,y1,.03,two,c)}
      for(let i=1;i<nW;i++){const x=u0+mar+pt*i;rl(F,'flute',x-.075,x+.075,vb+.12,head-.02,.055,FI.one,trim);tr();F.q([x-.075,vb+.12,0],[x-.075,vb+.12,.055],[x-.075,head,.055],[x-.075,head,0],[-1,0,0]);F.q([x+.075,vb+.12,.055],[x+.075,vb+.12,0],[x+.075,head,0],[x+.075,head,.055],[1,0,0]);rl(F,'capital',x-.15,x+.15,head-.04,head+.20,.05,FI.one,trim,1,0,.14);tr();F.q([x-.15,head+.2,.14],[x+.15,head+.2,.14],[x+.15,head+.2,0],[x-.15,head+.2,0],[0,1,0])}
      if(top-head>.74&&j==n2-1)for(let i=0;i<nW;i++){const x=u0+mar+pt*(i+.5);rl(F,'frieze',x-pt*.44,x+pt*.44,head+.24,Math.min(top-.36,head+.24+pt*.33),.014,FI.cut,trim)}}
    if(deco){const y=head+.10;F.s(SW,trim,[.96,.96,.8,.8],0,up);F.q([u0+.12,y+.10,.55],[u1-.12,y+.10,.55],[u1-.12,y+.10,0],[u0+.12,y+.10,0],[0,1,0]);F.s(SW,trim,1,0,up);F.box(u0+.12,u1-.12,y,y+.10,.45,.55,1);F.box(u0+.12,u1-.12,y,y+.10,0,.55,22);if(!mod)wr(F,'m_deco',u0,u1,vb+.16,vb+.48,.02,FI.one,blend(trim,sc0,.16));if(nW>1)rl(F,'pier',cx-Math.min(.3,pt*.12),cx+Math.min(.3,pt*.12),sill,head,.02,two,c)}
    if(early){const pn=style<.5?'coffer':'scroll';for(const h of hs){rl(F,'flute',h[0]-.10,h[0],sill,head+.03,.02,FI.one,trim);rl(F,'flute',h[1],h[1]+.10,sill,head+.03,.02,FI.one,trim);if(age!=2)rl(F,pn,h[0]-.06,h[1]+.06,vb+.13,sill-.14,.02,two,c)}const y=head+.26;if(y+.28<top-.25)for(const h of hs)wr(F,j%2||style<.6?'vent0':'vent1',(h[0]+h[1])/2-.4,(h[0]+h[1])/2+.4,y,y+.28,.012,FI.glaze,style<.35?[.22,.46,.34]:trim,.95,0,.012,.4)}
    if(r(60+j)<.42&&!dead){const x=hs[r(61+j)*nW|0];for(let i=0;i<1+(r(62+j)*2|0);i++)plant(F,x[0]+.18+i*.34,early?sill:vb+(deco?.47:.11),.12,.7,r(63+i+j*5))}
    if(!(j==0&&name)){if(orn&&j==0)wr(F,'m_key',u0,u1,vb-.13,vb+.10,.03,two,c);else ledge(F,'m_string',u0,u1,vb-.12,vb+.09,.02,.12,trim,up*.7,FI.one,ends)}
    if(r(40+j)>.60&&!dead){const a=u0+.4+r(42+j)*(bw-1.7),y=vb+.13;F.s(ME,[.88,.87,.83]);F.box(a,a+.82,y,y+.54,.06,.36,14);F.s(AC,[.86,.85,.81]);F.face(a,a+.82,y,y+.54,.36);F.s(ME,[.80,.78,.73]);F.box(a+.86,a+.92,vb-.55,y+.2,0,.06,7)}}
  if(!n2)wall(v,H0,[]);
  // side pilasters with base, shaft and leaf capital
  if(!early&&n2){const pw=.20,cp=orn?(style<.5?'capital':'capital2'):null,y0=3.61,y1=H0-(orn?.42:.12);for(const[a,q]of[[u0,u0+pw],[u1-pw,u1]]){const yc=cp?y1-.34:y1;rl(F,cp?'pier':'flute',a,q,y0+.24,yc,.07,FI.one,trim);tr();F.q([a,y0,0],[a,y0,.07],[a,yc,.07],[a,yc,0],[-1,0,0]);F.q([q,y0,.07],[q,y0,0],[q,yc,0],[q,yc,.07],[1,0,0]);wr(F,'m_base',a-.0,q+.0,y0,y0+.24,.10,FI.one,trim,1,0,.10);if(cp){rl(F,cp,a-.05,q+.05,yc-.02,y1,.075,FI.one,trim,1,0,.17);tr(.85);F.q([a-.05,y1,.17],[q+.05,y1,.17],[q+.05,y1,0],[a-.05,y1,0],[0,1,0]);F.q([a-.05,yc,0],[a-.05,yc,.075],[a-.05,y1,.17],[a-.05,y1,0],[-1,0,0]);F.q([q+.05,yc,.075],[q+.05,yc,0],[q+.05,y1,0],[q+.05,y1,.17],[1,0,0])}}}
  // eave, cornice, parapet and pediment
  {const pf=hash(b.seed*53,3),P=early?H0+.22:H0+.75+hash(b.seed*71,2)*.45,w=Math.min(1.35,bw*.27),slab=(a,c,y,z)=>F.box(a,c,y,z,-.2,0,39);
  if(early){const o1=.85,y1=H0-.36,yb=H0+.12,l=Math.hypot(o1,yb-y1),N=[0,o1/l,(yb-y1)/l];pl();slab(u0,u1,H0,P);F.s(RT,CONC);F.q([u0,y1,o1],[u1,y1,o1],[u1,yb,0],[u0,yb,0],N,[u0,0,u1,0,u1,l,u0,l]);F.s(BO,[.52,.40,.29],.55);F.q([u1,y1-.05,o1],[u0,y1-.05,o1],[u0,yb-.05,0],[u1,yb-.05,0],[0,-1,0]);
    wr(F,'m_tiles',u0,u1,y1-.10,y1+.13,o1+.02,FI.clay,[.7,.4,.28]);F.s(ME,WOOD,.8);for(let x=u0+.35;x<u1;x+=.7){F.s(ME,WOOD,.75);F.q([x-.04,H0-.50,.02],[x-.04,H0-.62,.02],[x-.04,H0-.60,.55],[x-.04,H0-.50,.55],[-1,0,0]);F.q([x+.04,H0-.62,.02],[x+.04,H0-.50,.02],[x+.04,H0-.50,.55],[x+.04,H0-.60,.55],[1,0,0]);F.q([x+.04,H0-.62,.02],[x-.04,H0-.62,.02],[x-.04,H0-.60,.55],[x+.04,H0-.60,.55],[0,-1,0])}}
  else if(deco){ledge(F,'m_string',u0,u1,H0-.14,H0+.05,.02,.12,trim,up*.7,FI.one,ends);const st=(R?.fin||pf<.6)&&!mod;pl();slab(u0,u1,H0,P);tr();F.box(u0,u1,P,P+.09,-.24,.06,57);if(!mod){wr(F,'m_deco',u0+.3,cx-1,H0+.14,H0+.46,.02,FI.one,trim);wr(F,'m_deco',cx+1,u1-.3,H0+.14,H0+.46,.02,FI.one,trim)}
    if(st){pl();slab(cx-1.25,cx+1.25,P+.08,P+.42);slab(cx-.8,cx+.8,P+.42,P+.95);tr();F.box(cx-1.3,cx+1.3,P+.42,P+.48,-.24,.05,63);F.box(cx-.85,cx+.85,P+.95,P+1.02,-.24,.05,63);rl(F,'sun',cx-.7,cx+.7,P+.50,P+.93,.015,two,c);rl(F,'year'+(6+(b.seed*19&1)),cx-.44,cx+.44,H0+.12,H0+.56,.03,two,blend(c,sc0,.35));for(const x of[-.62,.62])F.box(cx+x-.07,cx+x+.07,H0+.08,P+.42,0,.12,15);F.s(ME,[.80,.80,.78]);F.box(cx-.025,cx+.025,P+1.0,P+3.1,.02,.07,7)}
    else if(r(9)<.8&&!mod)rl(F,'year'+(5+(hash(b.seed*19,1)*3|0)),cx-.5,cx+.5,H0+.14,H0+.64,.03,two,blend(c,sc0,.3))}
  else{ledge(F,style<.6?'m_dentil':'m_leaf',u0,u1,H0-.38,H0+.03,.03,.34,trim,up*.8,FI.one,ends);
    const bal=pf>.45,c0=bal?cx-w-.12:u0,c1=bal?cx+w+.12:u1;pl();slab(c0,c1,H0,P);if(bal){slab(u0,c0,H0,H0+.10);slab(c1,u1,H0,H0+.10);const gl=r(65)<.5?[.24,.50,.40]:trim;for(const[a,q]of[[u0+.28,c0],[c1,u1-(lst?.28:0)]]){wr(F,'baluster',a,q,H0+.10,P,-.05,FI.cut,gl);F.s(WR,gl,.7,0,FI.cut*16+WI.baluster);F.q([q,H0+.10,-.13],[a,H0+.10,-.13],[a,P,-.13],[q,P,-.13],[0,0,-1],[q,0,a,0,a,.6,q,.6])}}
    ledge(F,'m_beam',u0,u1,P-.06,P+.12,.02,.10,trim,up*.8,FI.one,ends);tr();F.q([u1,P-.06,-.24],[u0,P-.06,-.24],[u0,P+.12,-.24],[u1,P+.12,-.24],[0,0,-1]);F.q([u0,P+.12,0],[u1,P+.12,0],[u1,P+.12,-.24],[u0,P+.12,-.24],[0,1,0]);if(!bal)for(const m of[u0+bw*.2,u1-bw*.2])rl(F,'festoon',m-bw*.14,m+bw*.14,H0+.10,P-.10,.012,two,c);
    for(const x of lst?[u0+.14,u1-.14]:[u0+.14]){if(bal){pl();slab(x-.14,x+.14,H0,P)}urn(F,x,P+.12,-.10,trim,up)}
    const ty=pf<.25?1:pf<.72?2:3,h=.66,n=ty==2?8:2;pl();
    if(ty==3){slab(cx-w,cx+w,P+.1,P+.5);slab(cx-w*.55,cx+w*.55,P+.5,P+.95);ledge(F,'m_string',cx-w-.05,cx+w+.05,P+.42,P+.54,.01,.08,trim,up,FI.one,3);ledge(F,'m_string',cx-w*.55-.05,cx+w*.55+.05,P+.88,P+1.0,.01,.08,trim,up,FI.one,3);rl(F,'medal',cx-.28,cx+.28,P+.10,P+.66,.014,FI.cut,trim);for(const s of[-1,1])rl(F,'scroll',cx+s*w*.68-.3,cx+s*w*.68+.3,P+.13,P+.40,.012,two,c)}
    else{for(let i=0;i<n;i++){const f=t=>ty==1?1-Math.abs(t):Math.sqrt(Math.max(0,1-t*t)),a=-1+2*i/n,z=-1+2*(i+1)/n,y0=P+.1+h*f(a),y1=P+.1+h*f(z),x0=cx+a*w,x1=cx+z*w,l=Math.hypot(x1-x0,y1-y0);pl();F.q([x0,P+.1,0],[x1,P+.1,0],[x1,y1,0],[x0,y0,0],[0,0,1]);F.q([x1,P+.1,-.2],[x0,P+.1,-.2],[x0,y0,-.2],[x1,y1,-.2],[0,0,-1]);
      tr();const N=[-(y1-y0)/l,(x1-x0)/l,0];F.q([x0,y0+.09,.08],[x1,y1+.09,.08],[x1,y1+.09,-.24],[x0,y0+.09,-.24],N);wrA(F,x0,y0,x1,y1,trim)}rl(F,'medal',cx-.27,cx+.27,P+.13,P+.67,.014,FI.cut,trim)}
    if(age==0||r(9)<.75){if(style>.3)rl(F,'plaque'+(hash(b.seed*19,1)*4|0),cx-1.08,cx+1.08,P-.62,P-.08,.02,FI.gold,[[.42,.09,.08],[.10,.22,.17],[.16,.16,.18],c][style*9&3]);else rl(F,'year'+(hash(b.seed*19,1)*6|0),cx-.46,cx+.46,P-.52,P-.07,.02,two,blend(c,sc0,.25))}}
  if(n2&&r(58)<(age==2?.8:.25))plant(F,u0+.15+r(56)*.5,3.61,.1,.9,r(57),false);if(r(55)<(age==2?.75:.2))plant(F,u0+.5+r(56)*(bw-1),P+.08,-.1,.8,r(57),false)}
  // ---- ground floor: piers with panel, base and capital (two neighbours share one), beam or arch
  const pd=arc?.42:D;for(const[a,q,l]of[[u0,u0+.21,1],[u1-.21,u1,0]]){const y=g(l?a:q,-.2),p=x=>[l?a:a-x,l?q+x:q],h0=l?.5:0,h1=l?1:.5,tile=age!=2&&style<.55&&!deco;pl();F.box(a,q,lo,BEAM,-pd,0,38);if(tile){wr(F,'green',a,q,y+.30,y+1.20,.004,FI.tile,style<.3?[.22,.46,.38]:[.60,.24,.18],1,0,.004,.9);rl(F,'pier',a,q,y+1.20,2.62,0,two,c,1,0,0,h0,h1)}else rl(F,'pier',a,q,y+.30,2.62,0,early?FI.one:two,c,1,0,0,h0,h1);
    F.s(SW,trim,1,0,Math.max(up,90));F.box(...p(.035),lo,y+.12,-pd-.03,.035,46);wr(F,'m_base',...p(.035),y+.0,y+.34,.036,FI.one,trim);F.box(...p(.0),lo,y+.02,0,.035,1);tr();F.box(...p(.045),2.62,BEAM,-pd-.05,.0,54);rl(F,orn?'capital2':'capital2',...p(.05),2.58,BEAM,.02,FI.one,trim,1,0,.085,l?.5:.0,l?1:.5);F.q([p(.05)[0],2.58,0],[p(.05)[0],2.58,.02],[p(.05)[0],BEAM,.085],[p(.05)[0],BEAM,0],[-1,0,0]);F.q([p(.05)[1],2.58,.02],[p(.05)[1],2.58,0],[p(.05)[1],BEAM,0],[p(.05)[1],BEAM,.085],[1,0,0])}
  if(arc&&orn&&r(4)<.75){pl();F.arch(u0+.21,u1-.21,BEAM-.42,BEAM,0,.3,12,.10,trim,true);rl(F,'corbel',cx-.12,cx+.12,BEAM-.10,BEAM+.30,.06,FI.one,trim,1,0,.13)}else{pl(.55);F.q([u0,BEAM,-.3],[u1,BEAM,-.3],[u1,BEAM,0],[u0,BEAM,0],[0,-1,0]);if(!name&&!deco)wr(F,'m_beam',u0+.24,u1-.24,BEAM+.0,BEAM+.2,.012,FI.one,trim)}
  const i0=k==0?e.il:Math.min(Math.max(u0,e.il),e.ir),i1=k==nb-1?e.ir:Math.min(Math.max(u1,e.il),e.ir),iw=i1-i0,w=-D;
  // the light the shop sheds: the inner edge of the five-foot way catches it, and the list in userData.lit tells the sky's lamp map (see world.js)
  const{t,cor,open}=e.op[k],ss=F.sd*3+40&255,cool=fr(ss/255*7.7)>.72,wm=cool?[.92,.96,1]:[1,.80,.50],sp=open?[Math.max(al,62),Math.max(al,62),126,126]:al;if((open||lamp)&&iw>2){const m=(i0+i1)/2,z=open?w-.2:-1.1;o.lit?.push({x:e.x+m*e.nz+z*e.nx,y:b.y+g(m,w),z:e.z-m*e.nx+z*e.nz,w:open?iw-.56:1.2,nx:e.nx,nz:e.nz,c:open?wm:[.95,.95,.9],p:open?1:.35})}
  // ---- five-foot way: floor, ceiling, cross beams
  if(arc){pl(.5);F.l=al;F.q([u1,BEAM,-.3],[u0,BEAM,-.3],[u0,CEIL,-.3],[u1,CEIL,-.3],[0,0,-1]);
    F.s(CO,[.72,.69,.62],[.95,.95,.85,.85],0,60);F.q([u0,g(u0,.02),.02],[u1,g(u1,.02),.02],[u1,g(u1,-.42),-.42],[u0,g(u0,-.42),-.42],[0,1,0]);F.q([u0,lo,.02],[u1,lo,.02],[u1,g(u1,.02),.02],[u0,g(u0,.02),.02],[0,0,1]);
    const j0=u0+(i0-u0)*.42/D,j1=u1+(i1-u1)*.42/D;F.s(hash(b.seed*7,ib)<.12?CO:TL,CONC,[.9,.9,.55,.55],sp,90);F.q([j0,g(j0,-.42),-.42],[j1,g(j1,-.42),-.42],[i1,g(i1,w),w],[i0,g(i0,w),w],[0,1,0]);
    F.s(!deco?BO:SW,!deco?blend([.82,.81,.75],c,.3):[.86,.84,.78],[.4,.4,.6,.6],open?[110,110,al,al]:al,age==0?10:90);F.q([i0,CEIL,w],[i1,CEIL,w],[u1,CEIL,-.3],[u0,CEIL,-.3],[0,-1,0]);
    if(i0<u0+.3){pl(.55);F.l=al;F.box(u0,u0+.1,BEAM-.05,CEIL,w,-.3,k?18:22)}if(i1>u1-.3){pl(.55);F.l=al;F.box(u1-.1,u1,BEAM-.05,CEIL,w,-.3,k<nb-1?20:22)}
    if(lamp&&iw>2){F.s(EM,[.9,.95,1],1,0,1);F.box(cx-.6,cx+.6,CEIL-.09,CEIL-.03,-1.15,-1.08,49)}}
  {const A=Math.min(5,e.m+.9);if(A>.3){F.s(PAVE,CONC,[.85,1,1,.85]);F.q([u0,g(u0,0)-.05,0],[u0,g(u0,A)-.065,A],[u1,g(u1,A)-.065,A],[u1,g(u1,0)-.05,0],[0,1,0])}}
  const gf=Math.max(g(i0,w),g(i1,w));
  // ---- shopfront on the inner line
  if(iw>.05){if(iw<2.5){pl(.7);F.l=al;F.wall(i0,i1,lo,CEIL,w,[])}else{
    const home=!b.pl.length&&!dead&&t<.22&&iw>3.6&&r(66)<.6;
    const a=i0+.28,q=i1-.28,top=Math.min(gf+2.62,CEIL-.35),bk=blend(c,[.86,.84,.78],.25),s=w-.2,y0=gf+.04,mid=(a+q)/2,wl=()=>F.s(SW,bk,.78,al,Math.min(150,up*.8)),dado=(x0,x1,h=1.05)=>{if(x1-x0>.05)wr(F,'green',x0,x1,gf,gf+h,w+.012,FI.tile,style<.3?[.22,.46,.38]:style<.55?[.60,.24,.18]:style<.8?[.24,.36,.56]:[.30,.44,.30],.8,al,w+.012,h)};
    if(home){ // dwelling: middle doorway with a low swing door, a barred window each side
      const ww2=Math.min(1.2,(iw-1.9)/2-.35),wx=[(i0+mid-.6)/2,(i1+mid+.6)/2],hs=[[wx[0]-ww2/2,wx[0]+ww2/2,gf+1.0,top-.25],[mid-.62,mid+.62,lo,top],[wx[1]-ww2/2,wx[1]+ww2/2,gf+1.0,top-.25]];wl();F.wall(i0,i1,lo,CEIL,w,hs);for(const h of hs){wl();F.reveal(h[0],h[1],Math.max(h[2],gf),h[3],w,.18)}F.s(CO,CONC,.7,al,60);F.box(hs[1][0],hs[1][1],lo,y0,w-.4,w+.05,9);
      for(const i of[0,2]){const h=hs[i],m=(h[0]+h[1])/2;F.s(DK,[.12,.10,.08],.6,al);F.face(...h,w-.17);wr(F,'bars',h[0],h[1],h[2],h[3],w-.03,FI.steel,[.24,.30,.28],.9,al,w-.03,h[3]-h[2]);rleaf(F,'shutter',h[0],w+.01,-.80,.6,ww2/2,h[2],h[3],FI.wood,sc,1,al);rleaf(F,'shutter',h[1],w+.01,.80,.6,ww2/2,h[2],h[3],FI.wood,sc,0,al);ledge(F,'m_string',h[0]-.1,h[1]+.1,h[2]-.1,h[2],w+.02,w+.09,trim,60)}
      F.s(DK,[.17,.14,.10],.6,al);F.face(mid-.62,mid+.62,y0,top,w-.9);for(const s2 of[-1,1])rleaf(F,'door1',mid+s2*.62,w-.18,-s2*.12,-.99,.6,y0,top-.42,FI.wood,sc,s2>0?0:1,al);rl(F,'fanrect',mid-.62,mid+.62,top-.40,top,w-.12,FI.glass,blend(sc,TRIM,.3),.8,al,w-.12,0,.76);rl(F,'pagar',mid-.60,mid+.60,y0+.12,y0+1.32,w-.05,FI.cut,sc,.95,al);
      dado(i0,hs[1][0]-.08,.95);dado(hs[1][1]+.08,i1,.95);if(style>.3)rl(F,'plaque'+(r(67)*4|0),mid-.62,mid+.62,top+.05,Math.min(CEIL-.04,top+.36),w+.03,FI.gold,[.42,.09,.08],.8,al);F.s(ME,[.62,.12,.09],.7,al);F.box(mid-.82,mid-.70,gf+1.5,gf+1.8,w,w+.06,7)}
    else{wl();F.wall(i0,i1,lo,CEIL,w,[[a,q,lo,top]]);F.s(CO,CONC,.7,al,60);F.box(a,q,lo,y0,w-.5,w+.04,9);dado(i0,a-.07,1.2);dado(q+.07,i1,1.2);
    F.s(SW,trim,.75,al,40);F.box(a-.07,a,gf,top+.07,w,w+.05,7);F.box(q,q+.07,gf,top+.07,w,w+.05,7);wr(F,'m_string',a-.07,q+.07,top,top+.12,w+.05,FI.one,trim,.8,al);
    {const vk=['vent0','vent1','vent2'][style*3|0],y1=CEIL-.05,y=top+.14;if(y1-y>.12)for(let x=a+.15;x+.8<q;x+=1.05)wr(F,vk,x,x+.8,y,y1,w+.012,FI.glaze,r(68)<.6?[.24,.50,.38]:trim,.75,al,w+.012,.4*(y1-y)/.4)}
    wl();F.reveal(a,q,gf,top,w,.22);
    if(t<.22)doors(F,a,q,y0,top,s,sc,al,r);
    else if(t<.45){F.s(RS,[[.70,.72,.72],[.46,.58,.52],[.52,.60,.70],[.72,.66,.54]][r(12)*4|0],.75,al);const y=top-.3;F.face(a,q,y0,y,s);F.box(a,q,y,top,s,s+.18,17);F.s(ME,[.46,.46,.44],.7,al);F.box(a,q,y0,y0+.09,s,s+.03,9);F.box(cx-.09,cx+.09,y0+.09,y0+.2,s,s+.05);for(const x of[a,q-.05])F.box(x,x+.05,y0,y,s,s+.05,7);if(dead)F.decal(cx-.75,cx+.75,y0+1.25,y0+1.62,s+.03,A_H(r(13)<.7?6:7));else if(r(69)<.4)gd(F,'p3',a+.3,a+.86,y0+1.4,y0+1.72,s+.03,0,.8,al)}
    else{if(t<.55){const y=y0+1.95+r(14)*.3;F.s(RS,[.66,.68,.68],.7,al);F.face(a,q,y,top,s);F.s(ME,[.46,.46,.44],.7,al);F.box(a,q,y-.07,y,s-.02,s+.03,49)}
      else if(t<.80){const f=.32;for(const[x,z]of[[a,a+f],[q-f,q]])wr(F,'fold',x,z,y0,top,s+.02,FI.steel,[.40,.44,.42],.85,al,s+.02,top-y0)}
      else rl(F,'fanrect',a,q,top-.40,top,s,FI.glass,blend(sc,TRIM,.3),.8,al)
      let ty=name?-1:[0,3,1,4,3,2,-1,2,0,1,1,5,3,4,5,0][hz];const cat=nm+' '+(b.pl.find(p=>p[0]==nm)?.[1]||'');if(nm)for(const[x,y]of KIND)if(x.test(cat)){ty=y;break}if(ty<0)ty=[0,1,1,2,3,4,5,1][r(33)*8|0];shop(F,a,q,y0,top,s,Math.min(3.8,e.depth-D-1),r,ty,sc)}}}}
  // ---- meter box and conduit, crates, pots, notices, shop mottoes painted on the piers
  if(iw>3&&D>.2){const x=i0+.03;F.s(ME,[.66,.68,.65],.75,al);F.box(x,x+.2,gf+1.45,gf+1.85,w+.01,w+.14,31);F.box(x+.08,x+.11,gf+1.85,CEIL,w+.01,w+.04,7);if(r(70)<.45)for(let i=0;i<2+(r(71)*2|0);i++)plant(F,i1-.5-i*.42,g(i1-.5,w+.2),w+.2,.85+r(72+i)*.4,r(74+i));
    if(r(76)<.36){const q=i0+.36;F.s(CA,[.74,.58,.38],.8,al);F.box(q,q+.8,gf,gf+.74,w+.03,w+.37,14);gd(F,'carton',q,q+.8,gf,gf+.8,w+.375,1,.9,al)}if(!dead&&r(78)<.5)gd(F,'p'+[0,2,3,5][r(79)*4|0],i1-.27,i1-.02,gf+1.55,gf+1.72,w+.02,0,.8,al)}
  if(arc&&r(84)<.45){const j=r(85)*8|0,X=r(86)*4|0,y=1.42;for(const[a,m]of[[u0+.03,j],[u1-.18,(j+3)%8]])ghost(F,a,a+.15,y,y+.80,.022,A_P(m),c,X)}
  // ---- things people hang on the front
  if(arc&&!name&&r(15)<.6){const m=1.45;F.s(ME,[.34,.25,.17]);F.box(cx-m-.05,cx+m+.05,2.97,3.49,0,.10,30);F.decal(cx-m,cx+m,2.99,3.46,.105,A_H(hz))}
  if(name){const h=3.04+name/8,m=name/2;F.s(ME,[.40,.29,.18]);F.box(cx-m-.06,cx+m+.06,2.95,h+.03,.02,.165,30);F.s(ME,[.62,.46,.24]);F.q([cx-m-.06,h-.03,.195],[cx+m+.06,h-.03,.195],[cx+m+.06,h+.03,.205],[cx-m-.06,h+.03,.205],[0,0,1]);F.q([cx-m-.06,2.95,.205],[cx+m+.06,2.95,.205],[cx+m+.06,3.012,.195],[cx-m-.06,3.012,.195],[0,0,1])}
  if(n2&&r(17)<.34&&!dead){const y=Math.min(3.9,H0-3),h=2,x=u1-.28,[a,p,s,z]=A_V(r(18)*8|0),t=[a,p,a+s,p,a+s,p+z,a,p+z],pt=(X,i,j)=>[X,i?y+h-.03:y+.03,j?.99:.25],R=x+.055,Q=x-.055;F.s(ME,[.36,.27,.18]);F.box(x-.05,x+.05,y,y+h,.22,1.02,63);for(const z of[y+.3,y+h-.35])F.box(x-.02,x+.02,z,z+.04,0,.22,27);F.s(AT,[1,1,1]);F.q(pt(R,0,1),pt(R,0,0),pt(R,1,0),pt(R,1,1),[1,0,0],t);F.q(pt(Q,0,0),pt(Q,0,1),pt(Q,1,1),pt(Q,1,0),[-1,0,0],t)}
  if(arc&&(R?.aw||r(19)<.20)&&e.m>1.7){const o2=1.15,y=2.92,z=2.42,col=R?.aw?.length?R.aw:[[.20,.44,.38],[.70,.22,.17],[.24,.42,.64],[.80,.64,.30]][r(21)*4|0],a=u0+.1,q=u1-.1,l=Math.hypot(o2,y-z);F.s(CA,col,1,0,r(22)<.55?1:0);F.q([a,z,o2],[q,z,o2],[q,y,.03],[a,y,.03],[0,o2/l,(y-z)/l],[a,0,q,0,q,l,a,l]);F.ao=.6;F.q([q,z,o2],[a,z,o2],[a,y,.03],[q,y,.03],[0,-o2/l,-(y-z)/l],[q,0,a,0,a,l,q,l]);F.ao=1;F.q([a,z-.18,o2],[q,z-.18,o2],[q,z,o2],[a,z,o2],[0,0,1])}
  else if(arc&&r(19)>.84){const y=BEAM-.05,z=y-.6-r(23)*.6;F.s(CA,[[.80,.70,.50],[.28,.48,.44],[.86,.84,.74]][r(24)*3|0],.95,0,1);F.leaf(u0+.24,-.12,1,0,bw-.48,z,y);F.s(ME,WOOD,.9);F.box(u0+.24,u1-.24,z-.04,z,-.14,-.09,57)}
  if(r(25)<.6){const x=u0+.06;F.s(ME,blend(c,[.74,.72,.66],.7));F.box(x,x+.09,lo,H0-.55,.01,.14,7);F.q([x-.06,H0-.33,.20],[x-.06,H0-.33,0],[x,H0-.55,0],[x,H0-.55,.14],[-1,0,0]);F.q([x,H0-.55,.14],[x+.09,H0-.55,.14],[x+.15,H0-.33,.20],[x-.06,H0-.33,.20],[0,-.3,.95]);for(const y of[1.5,3.2,H0-1.4])F.box(x-.02,x+.11,y,y+.04,.01,.15,1)}
  F.s(ME,[.12,.12,.12]);const sg=.05+r(26)*.10,zw=name?.1:.2;for(let q=0;q<2;q++)for(let i=0;i<4;i++){const f=t=>3.66-q*.09-sg*(1+q)*4*t*(1-t),a=i/4,z=(i+1)/4;F.q([u0+a*bw,f(a)-.012,zw],[u0+z*bw,f(z)-.012,zw],[u0+z*bw,f(z)+.012,zw],[u0+a*bw,f(a)+.012,zw],[0,0,1])}}

// a moulding along a sloping line (pediments)
const wrA=(F,x0,y0,x1,y1,col)=>{F.s(WR,col,1,0,FI.one*16+WI.m_string);F.q([x0,y0-.06,.02],[x1,y1-.06,.02],[x1,y1+.09,.08],[x0,y0+.09,.08],FN,[x0,0,x1,0,x1,.22,x0,.22])};
// four-sided vase with foot, belly, neck and lid
const urn=(F,x,y,w,col,up)=>{const R=[[0,.12],[.07,.06],[.24,.145],[.36,.075],[.41,.10],[.56,.01]];F.s(SW,col,1,0,up);for(let i=0;i<5;i++){const[a,p]=R[i],[c,q]=R[i+1],n=(p-q)/(c-a),l=Math.hypot(1,n);for(const[s,t]of[[1,0],[0,1],[-1,0],[0,-1]])F.q([x+(s-t)*p,y+a,w+(t+s)*p],[x+(s+t)*p,y+a,w+(t-s)*p],[x+(s+t)*q,y+c,w+(t-s)*q],[x+(s-t)*q,y+c,w+(t+s)*q],[s/l,n/l,t/l],[-p,a,p,a,q,c,-q,c])}};

// shutters, casements and fanlight inside one opening
function windowIn(F,h,kind,sc,dead,r,rise,trim){const[a,b,c,d]=h,m=(a+b)/2,w2=(b-a)/2,lit=!dead&&r(0)<.30?120:0;
  if(kind=='band'||kind=='steel'){F.s(GL,[.50,.56,.54],.85,lit,Math.round((b-a)/.55)*16+3);F.face(a,b,c,d,-.14);F.s(ME,blend(sc,[.5,.55,.53],.5),.9);const n=Math.max(2,Math.round((b-a)/1.1));for(let i=1;i<n;i++){const x=a+(b-a)*i/n;F.box(x-.025,x+.025,c,d,-.14,-.07,7)}return}
  const t=d-(rise?Math.max(.42,rise+.02):.45),q=t-.05,op=r(1)<.36,one=r(1)>.92,cell=r(3)<.55?'louvre':'shutter',W=FI.wood;F.s(ME,sc,.85);F.box(a,b,q,t+.02,-.16,-.05,25);
  if(kind=='arch')rl(F,'fanarch',a-.02,b+.02,t,d+.015,-.11,FI.glass,blend(trim,sc,.25),.85,lit);else rl(F,'fanrect',a,b,t,d,-.11,FI.glass,blend(sc,TRIM,.35),.85,lit,-.11,0,b-a<1.1?.525:.763);
  if(op||one){F.s(GL,blend(sc,TRIM,.2),.6,lit,2*16+3);F.face(a,b,c,t,-.19);const an=.75+r(2)*.7,cs=Math.cos(an),sn=Math.sin(an);rleaf(F,cell,b,.02,cs,sn,w2,c,q,W,sc,0);if(op)rleaf(F,cell,a,.02,-cs,sn,w2,c,q,W,sc,0);else rl(F,cell,a+.01,m-.004,c,q,-.07,W,sc,.88)}
  else{rl(F,cell,a+.01,m-.004,c,q,-.07,W,sc,.88,lit);rl(F,cell,m+.004,b-.01,c,q,-.07,W,sc,.88,lit,-.07,0,1,1)}}

// row of folding timber doors under a lattice light, sometimes with one pair folded open
function doors(F,a,b,y,top,s,sc,al,r){const fan=top-.42,n=Math.max(4,Math.round((b-a)/.62)),w=(b-a)/n,op=r(30)<.5?1+(r(31)*(n-2)|0):-9,c=[sc,[.50,.31,.19],[.88,.86,.78],[.42,.60,.54],[.62,.36,.24]][r(32)*5|0],cell=['door0','door1','board'][r(29)*3|0],W=FI.wood;rl(F,'fanrect',a,b,fan+.05,top,s,FI.glass,blend(c,TRIM,.25),.75,al);F.s(ME,c,.7,al);F.box(a,b,fan,fan+.06,s-.03,s+.06,25);
  for(let i=0;i<n;i++){const u=a+i*w;if(i==op){rleaf(F,cell,u,s,-.12,.99,w*.95,y,fan,W,c,0,al);F.s(DK,[.20,.16,.12],.6,al);F.q([u,y,s-.25],[u+2*w,y,s-.25],[u+2*w,fan,s-.25],[u,fan,s-.25],[0,0,1]);if(w>.5)rl(F,'pagar',u+.03,u+2*w-.03,y+.10,y+1.25,s-.02,FI.cut,c,.9,al)}else if(i==op+1)rleaf(F,cell,u+w,s,.12,.99,w*.95,y,fan,W,c,1,al);else rl(F,cell,u+.004,u+w-.004,y,fan,s+(i%2?.03:0),W,c,.8,al,s+(i%2?.03:0),0,1,i%2)}}

// a shop room with real depth. ty: 0 kopitiam 1 sundries 2 hardware 3 cloth 4 crockery 5 medicine hall
// shortcut: rooms of corner shops are not cut to the second front, so parts of it can show inside; clip them when players may walk in
function shop(F,a,b,y,top,s,dp,r,ty,sc){dp=Math.max(1.2,dp);const lit=[150,150,250,250],e=s-dp,sd=F.sd,W=b-a,h=top-y,m=(a+b)/2,kopi=ty==0,sx=[0,0,1,2,3,4][ty];F.ns=1;F.sd=sd*3+40&255;F.s(TL,CONC,[.7,.7,.45,.45],[165,165,150,150]);F.q([a,y,s],[b,y,s],[b,y,e],[a,y,e],[0,1,0]);F.s(SW,[.93,.92,.87],[.45,.45,.6,.6],[205,205,255,255],0);F.q([a,top,e],[b,top,e],[b,top,s],[a,top,s],[0,-1,0]);
  const wc=[[.90,.93,.84],[.95,.90,.74],[.78,.89,.92],[.94,.93,.88]][r(34)*4|0],wide=Math.min(W,3.2),x0=m-wide/2,vh=Math.min(1,h/2.56);
  // side walls
  const side=L=>(c,d,o,t)=>{const x=L?a+o:b-o,z0=e,z1=s;F.q(L?[x,c,z1]:[x,c,z0],L?[x,c,z0]:[x,c,z1],L?[x,d,z0]:[x,d,z1],L?[x,d,z1]:[x,d,z0],[L?1:-1,0,0],t)};
  for(const L of[1,0]){const S_=side(L);if(kopi){F.s(SW,wc,[.6,.6,.7,.7],lit,20);S_(y,top,0,[0,.6,dp,.6,dp,.6+h,0,.6+h]);if(kopi){F.s(WR,r(90)<.5?[.24,.52,.42]:[.66,.28,.20],.75,190,FI.tile*16+WI.green);S_(y,y+1.12,.012,[0,0,dp,0,dp,1.12,0,1.12]);F.s(ME,WOOD,.7,170);S_(y+1.12,y+1.17,.03)}
      for(let i=0;i<3;i++){const z=s-.55-i*1.05,q=r(91+i+L*4),w=.5+q*.25,g=GU['p'+[0,1,2,7,5,6,1,0][(q*97|0)%8]];if(z-w<e+.1)break;const x=L?a+.03:b-.03,z1=z,z2=z-w,c=y+1.38+q*.15,d=c+w*.6;F.s(GS,[1,1,1],.85,200,0);F.q(L?[x,c,z1]:[x,c,z2],L?[x,c,z2]:[x,c,z1],L?[x,d,z2]:[x,d,z1],L?[x,d,z1]:[x,d,z2],[L?1:-1,0,0],[g[0],g[1],g[0]+g[2],g[1],g[0]+g[2],g[1]+g[3],g[0],g[1]+g[3]])}}
    else{F.s(SH,wc,[.7,.6,.6,.7],lit,sx);S_(y,top,.0,[0,0,dp,0,dp,h,0,h])}}
  // back wall: a painted counter scene, or shelves to the ceiling
  if(kopi||ty==3){if(W>wide+.02){F.s(SW,wc,.6,lit,20);F.q([a,y,e],[b,y,e],[b,top,e],[a,top,e],[0,0,1],[0,.6,W,.6,W,.6+h,0,.6+h])}gd(F,kopi?'kopi':'cloth',x0,x0+wide,y,top,e+.02,0,.95,lit,[.5-wide/6.4,0,.5+wide/6.4,vh])}
  else{F.s(SH,wc,.72,lit,sx);F.q([a,y,e],[b,y,e],[b,top,e],[a,top,e],[0,0,1],[dp,0,dp+W,0,dp+W,h,dp,h]);gd(F,['kopi','p2','p0','p1','p1','p2'][ty],m-.42,m+.42,top-.62,top-.12,e+.05,0,.9,lit)}
  // tube light, ceiling fan, altar shelf
  F.s(EM,fr((F.sd&255)/255*7.7)>.72?[.92,.96,1]:[1,.80,.50],1,0,1);F.box(m-.6,m+.6,top-.07,top-.02,s-dp*.45,s-dp*.45+.06,17);F.s(ME,[.90,.90,.86],.75,180);{const x=m-W*.2,z=s-1.1,Y=top-.42;F.box(x-.015,x+.015,Y,top,z-.015,z+.015,7);F.box(x-.09,x+.09,Y-.07,Y+.05,z-.09,z+.09,23);F.q([x-.62,Y,z-.07],[x+.62,Y,z-.07],[x+.62,Y,z+.07],[x-.62,Y,z+.07],[0,-1,0]);F.q([x-.07,Y,z-.62],[x+.07,Y,z-.62],[x+.07,Y,z+.62],[x-.07,Y,z+.62],[0,-1,0])}
  if(r(35)<.6){const x=a+.5;F.s(ME,[.70,.16,.11],.75,190);F.box(x-.3,x+.3,y+1.85,y+2.2,e+.02,e+.28);F.s(EM,[.95,.35,.18]);F.box(x-.18,x+.18,y+1.92,y+2.08,e+.28,e+.285,1)}
  if(kopi){ // marble tables on one leg, bentwood chairs
    for(let i=0;i<3;i++){const x=a+.8+i*1.45,z=s-.8-(i%2)*1.0;if(x>b-.6||z-.4<e)break;F.s(ME,[.90,.89,.85],.85,235);F.q([x-.36,y+.74,z+.36],[x+.36,y+.74,z+.36],[x+.36,y+.74,z-.36],[x-.36,y+.74,z-.36],[0,1,0]);F.box(x-.36,x+.36,y+.70,y+.74,z-.36,z+.36,7);F.s(ME,[.42,.27,.17],.6,190);F.box(x-.045,x+.045,y,y+.7,z-.045,z+.045,7);F.box(x-.2,x+.2,y,y+.05,z-.2,z+.2,15);gd(F,'case',x-.12,x+.10,y+.74,y+.84,z,1,1,lit,[.03,.62,.16,.72]);
      for(const j of[-1,1]){const X=x+j*.56;F.s(ME,[.40,.24,.14],.6,190);F.q([X-.17,y+.45,z+.17],[X+.17,y+.45,z+.17],[X+.17,y+.45,z-.17],[X-.17,y+.45,z-.17],[0,1,0]);F.box(X-.17,X+.17,y+.42,y+.45,z-.17,z+.17,7);for(const p of[-.15,.15])for(const q of[-.15,.15])F.box(X+p-.014,X+p+.014,y,y+(j*p>0?.88:.42),z+q-.014,z+q+.014,5);const B=X+j*.155;for(const Y of[.62,.80])F.q(j>0?[B,y+Y,z+.16]:[B,y+Y,z-.16],j>0?[B,y+Y,z-.16]:[B,y+Y,z+.16],j>0?[B,y+Y+.08,z-.16]:[B,y+Y+.08,z+.16],j>0?[B,y+Y+.08,z+.16]:[B,y+Y+.08,z-.16],[-j,0,0])}}
    fridge(F,b-.95,y,e+.12)}
  else{ // glass counter, sacks, cartons
    const q=Math.min(a+2.0,a+.2+W*.5),w=s-.95;F.s(ME,[.46,.30,.19],.75,190);F.box(a+.2,q,y,y+.94,w-.5,w,14);gd(F,'case',a+.2,q,y,y+.96,w+.005,0,1,lit,[0,0,Math.min(1,(q-a-.2)/1.8),1]);
    if(ty==1||ty==5){const l=Math.min(1.8,b-q-.25);if(l>.6)gd(F,'sacks',b-.12-l,b-.12,y,y+1,s-.55,1,1,lit,[0,0,l/1.8,1]);if(l>.6)gd(F,'sacks',b-.02-l,b-.02,y,y+1,s-.95,1,.8,lit,[1-l/1.8,0,1,1])}
    else if(ty==2||ty==4){for(const[X,Z]of[[b-1.0,s-.7],[b-1.05,s-1.25]])if(X>q){F.s(CA,[.76,.60,.40],.7,190);F.box(X+.02,X+.86,y,y+.72,Z-.35,Z-.01,14);gd(F,'carton',X,X+.9,y,y+.9,Z,1,1,lit)}}
    if(ty==1)fridge(F,b-1.0,y,e+.32)}F.sd=sd;F.ns=0}
const fridge=(F,x,y,w)=>{F.s(ME,[.90,.91,.88],.8,220);F.box(x,x+.8,y,y+1.7,w,w+.5,14);gd(F,'fridge',x,x+.8,y,y+1.7,w+.505,0,1,250)};

// side and rear walls. A wall square to the front with no street beside it is a party wall: bare plaster, no windows
function back(F,b,e,ei,n2,sh,o){const L=e.L,f0=b.E[b.front],c=sideCol(b),dirt=60+hash(b.seed*3,ei)*110,r=i=>hash(b.seed*411+ei*7.7,i),a0=Math.max(0,e.il),a1=Math.min(L,e.ir);F.at(e.x,b.y,e.z,e.nx,e.nz,fr(b.seed*9+ei*.3)*255);
  const party=Math.abs(e.nx*f0.nx+e.nz*f0.nz)<.5&&(!e.f||r(1)<.5),K=party?PW:SW,p=()=>F.s(K,c,1,0,dirt),flat=(u,z,v,t)=>{p();if(!party){F.wall(u,z,v,t,0,[]);return}const m=L/2;F.q([u,v,0],[z,v,0],[z,t,0],[u,t,0],[0,0,1],[u-m,v,z-m,v,z-m,t,u-m,t])};
  // the last metre and a half under the roof takes the rain
  const wet=v=>{const y=Math.max(v,b.H-1.6);if(y>v)flat(0,L,v,y);p();F.ao=[1,1,.62,.62];const m=party?L/2:0;F.q([0,y,0],[L,y,0],[L,b.H,0],[0,b.H,0],[0,0,1],[-m,y,L-m,y,L-m,b.H,-m,b.H]);F.ao=1};
  if(L<2.4||hidden(o,e)){if(a0>.05||a1<L-.05){flat(0,L,CEIL,b.H);flat(a0,a1,b.lo,CEIL)}else flat(0,L,b.lo,b.H);return}
  const nb=bays(L),bw=L/nb,g=b.lo+.6;
  if(party){if(a0>.05||a1<L-.05){flat(a0,a1,b.lo,CEIL);wet(CEIL)}else wet(b.lo);
    // clay coping, a few late openings, pipes, meter, weeds
    F.s(SW,blend(c,[.88,.83,.72],.6),1,0,dirt);F.box(0,L,b.H,b.H+.34,-.22,0,39);wr(F,'m_tiles',0,L,b.H+.30,b.H+.44,.05,FI.clay,[.7,.4,.28]);F.s(RT,CONC,1);F.q([0,b.H+.42,.05],[L,b.H+.42,.05],[L,b.H+.42,-.24],[0,b.H+.42,-.24],[0,1,0],[0,0,L,0,L,.3,0,.3]);
    for(let k=0;k<nb;k++){const x=(k+.5)*bw;if(n2&&r(k+30)<.38){const y=4.5+r(k+31)*.5;F.s(GL,[.62,.60,.54],.8,r(k+32)<.4?90:0,2*16+3);F.face(x-.45,x+.45,y,y+1.1,.015);F.s(SW,c,1,0,dirt);F.box(x-.6,x+.6,y+1.12,y+1.2,0,.38);F.box(x-.5,x+.5,y-.07,y,0,.08,31)}
      else if(x-1.6>a0&&x+1.6<a1&&r(k+33)<.4)ghost(F,x-1.5,x+1.5,g+.9,g+2.3,.012,A_G(r(k+81)*8|0),blend([.88,.83,.72],c,.22),r(k+82)*4|0);if(n2&&r(k+99)<.3){F.s(ME,[.88,.87,.83]);F.box(x+1,x+1.8,3.7,4.24,.05,.36,30);F.s(AC,[.86,.85,.81]);F.face(x+1,x+1.8,3.7,4.24,.36)}}
    F.s(ME,[.72,.70,.64]);for(let k=0;k<nb;k++)if(r(k+90)<.55){const x=k*bw+.5;if(x>a0&&x<a1){F.box(x,x+.09,b.lo,b.H-.3,.02,.12,7);F.box(x+.4,x+.45,CEIL,b.H-.9,.02,.07,7)}}for(let k=0;k<nb;k++)if(r(k+71)<.5){const x=k*bw+1.0+r(k+72)*2;if(x>a0+.3&&x<a1-.3)plant(F,x,g-.02,.10,.9,r(k+72),false)}
    if(r(73)<.5)plant(F,L*(.2+.6*r(74)),b.H-.02,.05,1.1,r(75),false);return}
  const lo=[];let v=CEIL;for(let j=0;j<n2;j++){const vb=3.5+j*sh,h=[];for(let k=0;k<nb;k++)if(r(k+j*31)<.8){const x=(k+.5)*bw,w=r(k+50)<.4?.95:.55;h.push([x-w,x+w,vb+.95,Math.min(vb+2.15,vb+sh-.4)])}const top=j==n2-1?b.H:vb+sh,hd=h[0]?.[3]??top-.6;p();F.wall(0,L,v,hd,0,h);F.ao=[1,1,.7,.7];F.q([0,hd,0],[L,hd,0],[L,top,0],[0,top,0],[0,0,1]);F.ao=1;v=top;
    for(const q of h){p();F.reveal(...q,0,.14);const m=(q[0]+q[1])/2,lit=r(q[0])<.35?90:0,sc=blend(shut(r(5)),[.6,.6,.56],.2);if(q[1]-q[0]>1.4){F.s(GL,[.62,.60,.54],.8,lit,4*16+3);F.face(...q,-.12)}else{const cl=r(q[0]+3)<.6;if(cl){rl(F,'louvre',q[0],m-.003,q[2],q[3],-.06,FI.wood,sc,.9);rl(F,'louvre',m+.003,q[1],q[2],q[3],-.06,FI.wood,sc,.9,0,-.06,0,1,1)}else{F.s(GL,[.62,.60,.54],.8,lit,2*16+3);F.face(...q,-.12);rleaf(F,'louvre',q[0],.02,-.75,.66,.55,q[2],q[3],FI.wood,sc);rleaf(F,'louvre',q[1],.02,.75,.66,.55,q[2],q[3],FI.wood,sc)}}
      ledge(F,'m_string',q[0]-.1,q[1]+.1,q[2]-.12,q[2],.02,.10,blend(c,TRIM,.4),dirt,FI.one,3);F.s(SW,blend(c,TRIM,.3),1,0,dirt);F.box(q[0]-.12,q[1]+.12,q[3]+.02,q[3]+.10,0,.40)}}
  p();if(v<b.H)F.wall(0,L,v,b.H,0,[]);const T=[];for(let k=0;k<nb;k++){const x=(k+.5)*bw,t=r(k+80);if(x-.75<a0||x+.75>a1)continue;if(t<.40){lo.push([x-.5,x+.5,b.lo,g+2.1]);T.push(1)}else if(t<.78){lo.push([x-.7,x+.7,g+.75,g+1.95]);T.push(0)}}
  p();F.wall(a0,a1,b.lo,CEIL,0,lo);lo.forEach((q,i)=>{p();F.reveal(...q,0,.15);if(T[i]){const m=r(q[0])<.5;if(m)rl(F,'gate',q[0],q[1],g,q[3],-.10,FI.glass,[.36,.46,.42],.85);else{rl(F,'board',q[0],q[1],g,q[3],-.12,FI.wood,[.46,.36,.26],.85)}}else{F.s(GL,[.62,.60,.54],.8,r(q[0])<.4?90:0,4*16+3);F.face(...q,-.12);wr(F,'bars',q[0],q[1],q[2],q[3],-.03,FI.steel,[.42,.46,.44],1,0,-.03,1.2)}F.s(SW,blend(c,TRIM,.3),1,0,dirt);F.box(q[0]-.15,q[1]+.15,q[3]+.05,q[3]+.13,0,.42);if(!T[i])F.box(q[0]-.06,q[1]+.06,q[2]-.07,q[2],0,.07)});
  // tarred foot, brick piers, and an old advert where a bay has no opening
  F.s(SW,mul(c,.72),1,0,190);for(let k=0;k<=nb;k++){const x=Math.min(a1-.16,Math.max(a0+.16,k*bw));F.box(x-.15,x+.15,b.lo,CEIL+.1,0,.07,15)}ledge(F,'m_string',0,L,CEIL-.06,CEIL+.12,.02,.10,blend(c,TRIM,.35),dirt,FI.one,3);
  for(let k=0;k<nb;k++)if(r(k+80)>=.78){const x=(k+.5)*bw,h=Math.min(bw-.7,3.4)/2;if(x-h>a0&&x+h<a1)ghost(F,x-h,x+h,g+.7,g+.7+h*.75,.012,A_G(r(k+81)*8|0),c,r(k+82)*4|0)}
  for(let k=0;k<nb;k++)if(r(k+70)<.45){const x=k*bw+.62;if(x+.4<a1&&x>a0){F.s(ME,[.62,.64,.61]);F.box(x,x+.3,g+1.3,g+1.8,0,.16,31);F.box(x+.13,x+.16,g+1.8,CEIL+.6,0,.03,7);if(r(k+71)<.5)plant(F,x+.2,g-.02,.3,1.1,r(k+72))}}
  F.s(ME,[.72,.70,.64]);for(let k=0;k<nb;k++)if(r(k+90)<.6){const x=k*bw+.35;if(x>a0&&x<a1)F.box(x,x+.1,b.lo,b.H-.1,0,.11,7)}
  for(let k=0;k<nb;k++)if(n2&&r(k+99)<.35){const x=(k+.5)*bw+1.1;if(x+.8<L){F.s(ME,[.88,.87,.83]);F.box(x,x+.8,3.6,4.14,.05,.36,30);F.s(AC,[.86,.85,.81]);F.face(x,x+.8,3.6,4.14,.36)}}}
