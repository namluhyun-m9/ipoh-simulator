// Shopfronts of the mall that people know by sight (photos of 2015 to 2026, S/r4/parade.md section 3), and what makes the others different from each other.
// Frame of a shop: x along the front, z=0 the shop line, the gallery lies at z<0. Names are words only, never a mark.
import {S,at,tilt,box,face,quad4,cyl,ball,tube,pane,words,hash,world} from './mallkit.js';
const {PI,min,max,sin,cos,hypot,round,floor,abs,sqrt,atan2}=Math;
const RE=(...l)=>l.map(q=>q);
export const OPEN_RE=/^(molly fantasy|k box|jaya grocer|hock kee)/i;
// a name with a light behind it: bright copies round the letters, then the letters, thick
export function glowName(c,x,y,z,H,W,col,halo=0xf2f6ff,deep=.05,o=.022){if(!c)return 0;const L=((col>>16&255)*.3+(col>>8&255)*.59+(col&255)*.11)/255>.55;if(!L)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]])words(c,halo,x+a*o,y+b*o,z+.003,H,.6,W);const d=[16,8,0].reduce((s,q)=>s*256+floor((col>>q&255)*(L?.32:.45)),0);for(let i=0;i<4;i++)words(c,d,x+(L?.012:0),y-(L?.012:0),z+.012+i*deep/4,H,0,W);return words(c,col,x,y,z+.014+deep,H,L?1:0,W)}
// a wall with a hole of any shape: strips; lo(x) and hi(x) are the edges of the hole (lo>=hi: no hole). Seen from outside, z = front, d = depth, rim = colour of the lit edge
function cut(m,c,x0,x1,top,lo,hi,n,z,d,rim){const W=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*W,b=a+W,e=.0006,la=lo(a+e),lb=lo(b-e),ha=hi(a+e),hb=hi(b-e),none=la>=ha&&lb>=hb;const F=(y0,y1,y2,y3)=>{if(max(y3-y0,y2-y1)<.004)return;quad4(m,c,[a,y0,z,b,y1,z,b,y2,z,a,y3,z]);quad4(m,c,[b,y1,z-d,a,y0,z-d,a,y3,z-d,b,y2,z-d])};
    if(none){F(0,0,top,top);continue}if(la>.01||lb>.01){F(0,0,lb,la);quad4(m,c,[a,la,z,b,lb,z,b,lb,z-d,a,la,z-d])}F(ha,hb,top,top);quad4(m,c,[a,ha,z-d,b,hb,z-d,b,hb,z,a,ha,z]);
    if(rim!=null){const g=.035;quad4(S.lamp,rim,[a,ha,z+.006,b,hb,z+.006,b,hb+g,z+.006,a,ha+g,z+.006]);if(la>.01)quad4(S.lamp,rim,[a,la-g,z+.006,b,lb-g,z+.006,b,lb,z+.006,a,la,z+.006])}}
  // upright edges of the hole
  for(let i=0;i<=n;i++){const x=x0+i*W,a=i?[lo(x-.001),hi(x-.001)]:[0,0],b=i<n?[lo(x+.001),hi(x+.001)]:[0,0],A=max(0,a[1]-a[0]),B=max(0,b[1]-b[0]);if(abs(A-B)<.3)continue;const[y0,y1]=B>A?b:a,s=B>A?1:-1;s>0?quad4(m,c,[x,y0,z,x,y0,z-d,x,y1,z-d,x,y1,z]):quad4(m,c,[x,y0,z-d,x,y0,z,x,y1,z,x,y1,z-d]);if(rim!=null)box(S.lamp,rim,x-s*.018,y0,z+.005,.036,y1-y0,.002,16)}}
const line=(c,x0,y0,x1,y1,z,t=.03)=>{const dx=x1-x0,dy=y1-y0,l=hypot(dx,dy)||1,u=-dy/l*t/2,v=dx/l*t/2;quad4(S.lamp,c,[x0-u,y0-v,z,x1-u,y1-v,z,x1+u,y1+v,z,x0+u,y0+v,z])};

// a sign with six sides, points left and right; edge(x,y,X,Y) draws its rim
const hexa=(M,c,x,y,z,a,b,edge)=>{const d=b*.62,P=[[x-a,y],[x-a+d,y-b],[x+a-d,y-b],[x+a,y],[x+a-d,y+b],[x-a+d,y+b]],q=(...n)=>quad4(M,c,n.flatMap(i=>[P[i][0],P[i][1],z]));q(0,1,2,3);q(3,4,5,0);P.forEach((p,i)=>edge(...p,...P[(i+1)%6]))};
const FR=[
 // leaf green over the whole width, lime pillars in front, wide open, soft blocks for a threshold
 [/^molly fantasy/i,(u,k)=>{const{w,h,hb,solid,sbox,world2,name,door}=k,G=0x5da532,Y=0xa9b82a;box(S.gloss,G,0,hb-.12,-.12,w,h-hb+.12,.5);box(S.lamp,0xeaffd0,0,hb-.135,.14,w-.3,.012,.05,8|16);
   at(0,0,-.375,PI,()=>{glowName(name('round',56),0,hb+(h-hb)*.46,.0,(h-hb)*.76,w*.62,0xffffff,0xd8ff9a,.07);for(let i=0;i<9;i++){const x=(i-4)*w/9.4,r=.09+.05*(i%3);if(abs(x)<w*.24)continue;disc([0xffc83a,0xf07ab0,0x3ab0e0][i%3],x,hb+(h-hb)*(.3+.4*(i%2)),.012,r)}});
   const n=max(4,round(w/4.6));for(let i=0;i<=n;i++){const x=-w/2+.35+i*(w-.7)/n;if(x>door[0]-.5&&x<door[1]+.5)continue;cyl(S.gloss,Y,x,0,-.42,.26,hb-.12,.26,18);cyl(S.gloss,0x7d8a1c,x,0,-.42,.3,.16,.3,18);for(const y of[.7,1.5])cyl(S.gloss,[0xffffff,0xf07ab0,0xffc83a][(i+(y>1))%3],x,y,-.42,.268,.09,.268,18);solid.push(sbox(world2(x,-.42),.56,.56,1))}
   // low soft wall between the pillars, gaps to walk in
   for(let i=0;i<n;i++){const a=-w/2+.75+i*(w-.7)/n,L=(w-.7)/n-.8,x=a+L/2;if(i%2==0||x+L/2>door[0]-.8&&x-L/2<door[1]+.8)continue;for(let q=0;q<4;q++)box(S.plastic,[0xd8342c,0xffc83a,0xf08a2a,0x4aa83a][(q+i)%4],x+(q-1.5)*L/4,0,-.1,L/4-.012,.42,.34);solid.push(sbox(world2(x,-.1),L,.34,0))}return{rim:G}}],
 // black gate, three frames one behind the other with blue light in the corners; the red frame with bent lime mirrors beside it
 [/^k box/i,(u,k)=>{const{w,h,hb,solid,sbox,world2,name,door}=k,mid=(door[0]+door[1])/2,L=w*.40,side=mid>0?-1:1,px=side*(w/2-L/2-.26),ox0=side<0?px+L/2:-w/2+.26,ox1=side<0?w/2-.26:px-L/2,W=ox1-ox0,cx=(ox0+ox1)/2,BL=0x2a5cff;
   box(S.gloss,0x0c0d12,cx,hb,-.1,W,h-hb,.5);for(let i=0;i<3;i++){const z=-.28+i*.42,t=.34-.05*i;for(const s of[-1,1]){box(S.gloss,0x0e0f16,cx+s*(W/2-t/2),0,z,t,hb,.34);box(S.lamp,BL,cx+s*(W/2-t-.012),.02,z-.16,.022,hb-t*.6,.022,63);solid.push(sbox(world2(cx+s*(W/2-t/2),z),t,.34,1))}box(S.gloss,0x0e0f16,cx,hb-t*.6,z,W,t*.6,.34);box(S.lamp,BL,cx,hb-t*.6-.02,z-.16,W-2*t,.022,.022,63)}
   slab2(S.carpet,0x5a1f6a,cx-1.5,-1.5,cx+1.5,1.1,.012);for(let i=0;i<14;i++){const x=cx-W/2+.6+i*(W-1.2)/13,l=.2+.32*hash(i,4);box(S.metal,0x20222a,x,hb-.2-l,-.5,.004,l,.004,51);for(let q=0;q<3;q++)ball(S.lamp,0xdfe8ff,x,hb-.22-l*(q+1)/3,-.5,.014,.014,4)}
   at(cx,0,-.36,PI,()=>{const c=name('black',56),H=(h-hb)*.5;const y0=hb+.06,y1=h-.08,a=min(W*.36,(y1-y0)*2.1);hexa(S.matte,0x2a0509,0,(y0+y1)/2,.012,a,(y1-y0)/2,(x,y,X,Y)=>line(0xff2a2a,x,y,X,Y,.035,.035));words(c,0xff5a4c,0,(y0+y1)/2,.034,H*1.25,1,a*1.45)});
   // red frame, bent stripes of mirror and lime
   box(S.gloss,0xc0392b,px,hb-.25,-.06,L,h-hb+.25,.46);box(S.gloss,0xc0392b,px,0,-.06,L,.42,.46);for(const s of[-1,1])box(S.gloss,0xc0392b,px+s*(L/2-.17),.42,-.06,.34,hb-.67,.46);box(S.cove,0xfff0c0,px,h-.05,-.32,L,.04,.05);
   at(px,0,.02,PI,()=>{const n=10,I=L-.68,y0=.42,y1=hb-.25,m=(y0+y1)/2,e=I/n;for(let i=0;i<n;i++){const x=-I/2+i*e,l=e*.9,b=min(l,I/2-x-e),c=[0x9fc12c,0xd9ddcf,0x5f7f1a,0xc9dc6a][i%4],M=i%4==1?S.chrome:S.gloss;quad4(M,c,[x,y0,0,x+e,y0,0,x+e+b,m,.13,x+l,m,.13]);quad4(M,c,[x+l,m,.13,x+e+b,m,.13,x+e,y1,0,x,y1,0])}const X=-I/2,l=e*.9;quad4(S.gloss,0x5f7f1a,[X,m,0,X,y0,0,X+l,m,.13,X+l/2,m,.065]);quad4(S.gloss,0x5f7f1a,[X,m,0,X+l,m,.13,X,y1,0,X,(m+y1)/2,0]);hexa(S.gloss,0xb0201c,0,m,.165,min(1.25,I*.3),.42,(x,y,X,Y)=>line(0xffe6e0,x,y,X,Y,.025,.17));words(name('black',56),0xffffff,0,m,.185,.44,1,1.7)});solid.push(sbox(world2(px,-.02),L,.5,1));return{rim:0x101118}}],
 // magenta wall with a soft arch, then a navy wall with a cloud for a window
 [/^mr\.?\s?toy/i,(u,k)=>{const{w,h,hb,solid,sbox,world2,name,door}=k,A=max(3.2,door[1]-door[0]+1.2),mid=(door[0]+door[1])/2;at(0,0,0,PI,()=>{const m=-mid,x0=-w/2+.02,x1=w/2-.02,r=.75,top=hb-.12,lo=()=>0,hi=x=>{const q=abs(x-m)-(A/2-r);return abs(x-m)>A/2?0:q<=0?top:top-r+sqrt(max(0,r*r-q*q))},right=x1-(m+A/2)>m-A/2-x0,b=right?m+A/2+.7:m-A/2-.7,N=0x1d3f63;
      for(const[p,q,o]of[[right?x0:b,m-A/2,0],[m-A/2,m+A/2,1],[m+A/2,right?b:x1,0]])if(q-p>.02)cut(S.matte,0xa51f52,p,q,h,o?lo:()=>1,o?hi:()=>0,o?36:1,.16,.28,0xffe6f0);
      const a=right?b:x0,e=right?x1:b,W=e-a,c=(a+e)/2,R=min(W*.42,1.9),cy=1.45,B=[[-.62,-.05,.42],[-.25,.22,.55],[.22,.3,.6],[.62,0,.42]];cut(S.matte,N,a,e,h,x=>{const q=(x-c)/R;return abs(q)>1?1:cy-.42*sqrt(max(0,1-q**4))*min(1,R/1.1)},x=>{const q=(x-c)/R;if(abs(q)>1)return 0;let y=0;for(const[p,v,s]of B)if(abs(q-p)<s)y=max(y,v+sqrt(s*s-(q-p)**2));return cy+y*min(1.05,R*.72)},40,.16,.28,0xffffff);
      pane(c,cy-.5,.03,2*R,1.55,0xb8d0e0,.05);for(let i=0;i<9;i++)disc(0xf4f6fa,a+W*(.06+.88*hash(i,3)),hb*.94*hash(i,8)+.2,.166,.02+.015*(i%3));
      const H=(h-hb)*.62;for(let i=0;i<5;i++)words(name('black',60),0x5a1030,m,hb+(h-hb)*.48,.17+i*.016,H,0,w*.4);words(name('black',60),0xffe23a,m,hb+(h-hb)*.48,.255,H,1,w*.4);
      for(const[p,q]of[[x0,m-A/2],[m+A/2,x1]])if(q-p>.05)solid.push(sbox(world2((p+q)/2,.02),q-p,.3,1))});return{shut:1}}],
 // red frame in a wall of small brown and orange tiles; crates of fruit on both sides
 [/^jaya grocer/i,(u,k)=>{const{w,h,hb,solid,sbox,world2,name,door}=k,T=0xb5703a,R=0xc8202f,P=2.5,I=w-2*P;box(S.wtile,T,0,hb,.0,w,h-hb,.36);for(const s of[-1,1]){box(S.wtile,T,s*(w/2-P/2),0,0,P,hb,.36);solid.push(sbox(world2(s*(w/2-P/2),0),P,.36,1));box(S.gloss,R,s*(I/2-.18),0,-.12,.36,hb+.16,.5);solid.push(sbox(world2(s*(I/2-.18),-.12),.36,.5,1))}
   at(0,0,0,PI,()=>{for(const s of[-1,1])for(let i=0;i<34;i++){const r=hash(i,s+4),X=s*(w/2-P)+s*floor(hash(i,2+s)*P/.16)*.16+s*.08,Y=floor(hash(i,7+s)*(hb/.16))*.16;if(abs(X)>w/2-.1)continue;box(S.gloss,[0xd98a4a,0x8a4e26,0xe0a060,0xc05f2a][floor(r*4)],X,Y+.005,.18,.15,.15,.016,31)}});
   box(S.gloss,R,0,hb-.22,-.12,I,.4,.5);box(S.lamp,0xfff4e0,0,hb-.235,.06,I-.8,.012,.06,8);at(0,0,-.375,PI,()=>{words(name('round',60),0xffffff,0,hb-.02,.0,.27,1,I*.4);
    const y=hb+(h-hb)*.52,W=min(6,w*.3);box(S.paint,0xf6f0e2,-w*.28,hb+.2,-.13,W,h-hb-.3,.1);glowName(name('round',60),-w*.28,y+.03,-.07,(h-hb)*.45,W*.86,0x2a6a34,0xffffff,.03,.012)});
   for(const s of[-1,1])at(s*(w/2-1.25),0,-.62,PI,()=>{for(let r=0;r<2;r++)for(let i=0;i<3;i++)tilt((i-1)*.72,.34+r*.34,.18-r*.34,.24,0,0,()=>{box(S.wood,0xb98a56,0,0,0,.68,.03,.4);for(const q of[-1,1]){box(S.wood,0xa87a48,q*.33,0,0,.025,.15,.4);box(S.wood,0xa87a48,0,0,q*.19,.68,.15,.025)}const C=[0xd8421e,0xf0a020,0x7aa83a,0xe8c83a,0xb0202a,0xe8842a][(i+r*3+(s>0?2:0))%6];for(let a=0;a<6;a++)for(let b=0;b<3;b++)ball(S.gloss,C,(a-2.5)*.108+.01*(b%2),.075+.02*hash(a,b),(b-1)*.115,.052,.05,7)});box(S.wood,0x8a6238,0,0,0,2.2,.32,.72);box(S.paint,0x1f2a22,0,1.18,-.3,1.5,.34,.03);words(k.text('BUAH SEGAR','800'),0xffffff,0,1.35,-.28,.17,.3,1.3);for(const q of[-1,1])box(S.wood,0x8a6238,q*.8,0,-.3,.04,1.5,.04);solid.push(sbox(world2(0,-.05),2.3,.85,0))});return{}}],
 // a cream band with timber letters, a brown lintel, folded cream doors, no glass
 [/^hock kee/i,(u,k)=>{const{w,h,hb,solid,sbox,world2,name,door}=k;box(S.matte,0xf6ecd6,0,hb,0,w,h-hb,.42);box(S.wood,0x7d5a48,0,hb-.1,-.05,w,.13,.62);box(S.cove,0xffe2b0,0,hb+.04,-.24,w-.4,.03,.05);
   at(0,0,-.22,PI,()=>{const c=name('sans',60),H=(h-hb)*.62,y=hb+(h-hb)*.5;for(let i=0;i<6;i++)words(c,0x7a4a24,0,y,.01+i*.012,H,0,w*.8);words(c,0xc9974f,0,y,.086,H,.35,w*.8)});
   for(const s of[-1,1])for(let i=0;i<4;i++){const x=s*(w/2-.36-i*.13),ry=s*(1.25-.05*i);at(x,0,-.02-.3*(i%2?1:.0)+.1,ry,()=>{box(S.paint,0xf0e4cc,0,.02,0,.62,hb-.14,.045);box(S.wood,0x8a6248,0,.02,.026,.62,.12,.006,16);for(const y of[.35,1.45])box(S.matte,0xe0d0b2,0,y,.0245,.44,.95,.004,16)});if(!i)solid.push(sbox(world2(s*(w/2-.5),0),.85,.6,1))}
   // the menu on a stand
   at(w/2-1.55,0,-.55,PI,()=>{box(S.wood,0x7d5236,0,0,0,.5,.05,.4);box(S.wood,0x7d5236,0,0,0,.05,1.05,.05);tilt(0,1.02,0,-.55,0,0,()=>{box(S.wood,0x7d5236,0,0,0,.52,.68,.03);face(S.paint,0xfbf4e2,0,.03,.017,.46,.62);words(k.text('MENU','800'),0x7a4a24,0,.57,.02,.07,.3);for(let i=0;i<8;i++)box(S.matte,0x8a7a66,-.05,.09+i*.05,.019,.3-.06*(i%3),.012,.001,16)});solid.push(sbox(world2(0,0),.5,.4,0))});return{}}]
];
const disc=(c,x,y,z,r,n=16)=>{for(let i=0;i<n;i+=1){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad4(S.gloss,c,[x,y,z,x+cos(a)*r,y+sin(a)*r,z,x+cos((a+b)/2)*r,y+sin((a+b)/2)*r,z,x+cos(b)*r,y+sin(b)*r,z])}};
const slab2=(m,c,x0,z0,x1,z1,y)=>quad4(m,c,[x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0]);
export const special=u=>FR.find(f=>f[0].test(u.n||''))?.[1]||null;

// ---------- the others: which kind of header ----------
// 0 plain band, thick letters · 1 lit cream board on the band · 2 timber laths · 3 whole frame round the opening · 4 tiles · 5 black with a line of light round the opening · 6 cloth awning · 7 band with two white lines of light
const KIND=[[/nike/i,3],[/adidas|jd sports|al-ikhsan|energized|g-shock|vans|converse|hip hop|y2 cam|gadget|box hunt|pinball|xox|pc /i,5],[/uniqlo|miniso|giordano|xiaomi|huawei|machines|coway|cuckoo|kiehl|watsons|guardian|caring|^anta/i,1],[/body shop|hush|dees|little beads|arokaya|century|ebony|rosemary|o\.w\.l|colegacy|kenangan|hwc|zus|old|legend of tea|lam fong|soon|oiso|dzi|montigo/i,2],[/born|souper|krispy|tealive|llao|baskin|mixue|penang|boat noodle|face wash|green party|shins/i,4],[/shihlin|subway|marry|burger|samsung|vivo|oppo|celcom|maxis|u mobile|harvey|senq|lg /i,7],[/chateraise|pastry|bread|bakery|cake|secret recipe|starbucks|chendul|kopitiam|salon du/i,6],[/tomei|lazo|pandora|sk jewel|wah chan|diamond|pl white|city|elegant|karyna|swaganz|dor$|voir|pierre|vincci|opera|top secret|bath/i,3]];
export const headKind=u=>{const q=KIND.find(l=>l[0].test(u.n||''));return q?q[1]:[0,1,2,3,5,7,0,4][floor(hash((u.seed||0)*53,7)*8)]};
// what one straight piece of the header wears; L long, called in its own frame, gallery at z<0
export function header(t,L,h,hb,bg,fg,ac){const B=h-hb,Z=-.18;
  if(t==2){box(S.boards,0x9a6e44,0,hb,Z-.012,L,B,.02,63);const n=max(3,floor(L/.15));for(let i=0;i<n;i++)box(S.wood,i%3?0x8a5f38:0x77502e,(i+.5-n/2)*L/n,hb-.04,Z-.045,.05,B+.04,.05,32|1|2|8)}
  if(t==4){box(S.wtile,bg,0,hb,Z-.02,L,B,.03,63)}
  if(t==7||t==5){box(S.lamp,t==5?0xeaf2ff:0xffffff,0,hb+.05,Z-.012,L,.022,.02,63);if(t==7)box(S.lamp,0xffffff,0,h-.09,Z-.012,L,.022,.02,63)}
  if(t==1){box(S.paint,ac??bg,0,hb,Z-.01,L,.08,.02,63)}
  if(t==6){const n=max(4,round(L/.34)),d=.72,y0=hb+.42,y1=hb-.02;for(let i=0;i<n;i++){const a=-L/2+i*L/n,b=a+L/n,c=i%2?0xf4eee0:bg;quad4(S.cloth,c,[b,y1,Z-d,a,y1,Z-d,a,y0,Z,b,y0,Z]);quad4(S.cloth,c,[a,y0-.01,Z,a,y1-.01,Z-d,b,y1-.01,Z-d,b,y0-.01,Z]);quad4(S.cloth,c,[b,y1-.16,Z-d,a,y1-.16,Z-d,a,y1,Z-d,b,y1,Z-d]);quad4(S.cloth,c,[a,y1-.16,Z-d+.004,b,y1-.16,Z-d+.004,b,y1,Z-d+.004,a,y1,Z-d+.004])}}}
// the frame round the opening of kinds 3 and 5, for a straight front
export function frame(t,w,h,hb,bg,d0,d1,solid,sbox,world2){if(t==3)for(const x of[d0-.3,d1+.3]){if(abs(x)>w/2-.5)continue;box(S.gloss,bg,x,0,-.26,.5,hb+.02,.5);box(S.lamp,0xfff0dc,x+(x<d0?.255:-.255),.05,-.3,.012,hb-.1,.04,3);solid.push(sbox(world2(x,-.26),.5,.5,1))}
  if(t==5)for(const x of[d0-.09,d1+.09])box(S.lamp,0xeaf2ff,x,0,-.03,.03,hb,.03,51)}
