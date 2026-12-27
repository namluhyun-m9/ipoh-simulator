// The back walls of the narrow lanes of Old Town: what hangs, drips and stands along them. Used by marketlane.js and halelane.js.
// Everything keeps within half a metre of the wall, so the way through stays free.
import {C,L,G,thin,rng} from './setkit.js';
// S = line along the lane, wall(s) = offset of the wall there or null, side = -1 or 1, s0..s1 = stretch, o.gap = metres between things on a wall with shutters (no plinth there); o.big, o.small = which things (by number) may hang there. Never on a wall with shop fronts: js/world.js prep() says which those are
export function backs(k,S,wall,side,s0,s1,seed,o={}){const r=rng(seed),pick=a=>a[r()*a.length|0],D=C(0x2a2b2c,.7),GR=C(0x9b9d99,.6),PI=Math.PI;
  const at=(s,h,f,out=0)=>{const w=wall(s);if(w==null)return;const p=S.at(s,w-side*out),nx=-p[3]*-side,nz=p[2]*-side;k.at(p[0],k.y(p[0],p[1])+(o.lift??.13)+h,p[1],Math.atan2(nx,nz),f)};
  const stain=(q,x,y,w,h)=>{for(let i=0;i<4;i++){const l=h*(.45+r()*.55);q.box(C(0x8f8674,.95),x+(i-1.5)*w/4,y+h-l,.007,.018+r()*.022,l,.004)}};
  const things=[
    // cooler on a bracket with its pipe and the mark it left on the wall
    q=>{const y=2.75+r()*.7;stain(q,.1,y-1.5,.28,1.5);q.box(C(0xd8d5c9,.6),0,y,.21,.8,.55,.32).box(D,-.1,y+.09,.373,.42,.38,.008);for(let i=0;i<4;i++)q.box(C(0xb9b6aa),-.1,y+.14+i*.085,.38,.44,.018,.008);for(const e of[-.3,.3])q.box(D,e,y-.05,.18,.035,.05,.34);q.tube(GR,[[.34,y+.1,.05],[.34,y-.6,.03],[.36,.5,.03]],.016,4)},
    // steel back door with a sheet hood, step and lamp
    q=>{const c=pick([0x3f6b57,0x5b6f7c,0x7a4a35,0x8a8d88]);q.box(C(0xbdb6a5,.9),-.52,0,.03,.1,2.16,.09).box(C(0xbdb6a5,.9),.52,0,.03,.1,2.16,.09).box(C(0xbdb6a5,.9),0,2.1,.03,1.14,.1,.09).box(C(c,.55),0,.04,.035,.94,2.06,.04);for(const y of[.2,.85,1.5])q.box(C(c,.45),0,y,.06,.74,.5,.016);q.box(G(0xb9bcbc,.3),.36,1.02,.08,.03,.13,.05).box(C(0x8d897d,.95),0,-.13,.2,1.25,.15,.36).box(C(0x7e8a86,.5),0,2.32,.24,1.35,.025,.52,0,0,.26);for(const e of[-.6,.6])q.box(D,e,2.2,.2,.02,.02,.42);q.box(D,.62,2.34,.05,.08,.12,.08);q.ball(L(0xffe2b0,2.6),.62,2.3,.13,.045,0)},
    // small window behind iron
    q=>{const w=.95,y=1.55;q.box(D,0,y,.012,w,1,.012).box(C(0xe2dccb,.85),0,y-.1,.06,w+.24,.1,.16).box(C(0xe2dccb,.85),0,y+1,.05,w+.24,.09,.14);for(const e of[-1,1])q.box(C(0xe2dccb,.85),e*(w/2+.05),y,.03,.1,1,.07);for(let i=0;i<8;i++)q.box(D,-w/2+.07+i*.116,y,.075,.014,1,.014);for(const v of[.3,.7])q.box(D,0,y+v,.075,w,.018,.014);if(r()<.6)q.box(C(pick([0x9fb3a8,0xc7a98a,0x8aa0b4]),.8),-.2,y+.05,.02,.45,.9,.01);stain(q,.3,y-.75,.2,.65)},
    // meters, conduit, a paper notice
    q=>{q.box(C(0x5a4632,.8),0,1.35,.03,.66,.52,.05);for(const e of[-.16,.16]){q.box(D,e,1.45,.1,.2,.3,.1);q.box(G(0xcfd6d4,.2),e,1.58,.153,.12,.1,.006);q.cyl(GR,e,1.85,.05,.014,2.4,.014,5)}q.box(C(0xefe9d8,.9),.62,1.42,.012,.24,.33,.006)},
    // rain pipe with collars and a wet foot
    q=>{const c=pick([0x9da19d,0xb7ac8d,0x6f7a76]);q.cyl(C(c,.5),0,.12,.08,.052,5.2,.052,8);for(const y of[.6,2.1,3.6,5])q.box(C(c,.5),0,y,.06,.15,.05,.11);q.tube(C(c,.5),[[0,.16,.08],[.02,.06,.1],[.06,.04,.24]],.05,7);stain(q,.02,0,.5,.7)},
    // kitchen outlet: duct up the wall with a cowl
    q=>{const m=G(0xaeb3b3,.38);q.box(m,0,2.3,.2,.42,3.3,.34);for(let i=0;i<4;i++)q.box(m,0,2.9+i*.8,.2,.46,.03,.38);q.box(m,0,1.95,.21,.62,.36,.4).box(D,0,1.93,.21,.5,.02,.3);stain(q,.05,.6,.7,1.3)},
    // holes for air, two rows
    q=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++)q.box(D,-.36+i*.24,2.55+j*.22,.008,.13,.13,.012);q.box(C(0xcfc8b6,.9),0,2.45,.03,1.1,.05,.06)},
    // gas bottles on a chain, a crate, a bucket and a broom
    q=>{for(const e of[-.42,-.08]){q.lathe(C(pick([0x5f9a72,0xc24f33]),.45),e,0,.22,[[.15,0],[.16,.04],[.16,.5],[.08,.6],[.1,.62],[.1,.7],[0,.7]],9)}q.box(C(pick([0xb5352b,0x2f6fae,0x3d7a4a]),.6),.42,0,.22,.42,.27,.32).box(D,.42,.27,.22,.36,.01,.26);q.tube(C(0xc9a05a,.8),[[.78,0,.26],[.74,1.35,.05]],.013,4);q.box(C(0x8f7a45,.9),.78,0,.27,.26,.16,.07)},
    // stool, basin, and what is left of a poster
    q=>{const m=C(pick([0xd6332c,0x2f6fae]),.5);q.box(m,-.2,.44,.24,.3,.03,.3);for(const a of[-.12,.12])for(const b of[-.12,.12])q.box(m,-.2+a,0,.24+b,.03,.44,.03);q.lathe(C(0x6f8fae,.45),.35,0,.24,[[.13,0],[.21,.18],[.2,.18],[.12,.02],[0,.02]],10);q.box(C(0xe7dfcb,.95),.1,1.3,.008,.38,.55,.005).box(C(0xb8493a,.95),.1,1.62,.011,.3,.13,.005)}];
  const BIG=o.big||[0,1,2,3,5],SMALL=o.small||[4,6,7,8];let last=-1,n=0;for(let s=s0+.8;s<s1-.7;s+=o.gap?o.gap*(.5+r()):1.35+r()*.75){const l=n++%2?SMALL:BIG;let t=l[r()*l.length|0];if(t==last)t=l[(l.indexOf(t)+1)%l.length];last=t;at(s,0,things[t])}
  // plinth of grey mortar, and cables from bracket to bracket
  if(!o.gap)for(let s=s0;s<s1;s+=2){const e=Math.min(s1,s+2);if(wall(s+.1)==null||wall(e-.1)==null)continue;at((s+e)/2,-.15,q=>q.box(C(n%2?0x9a958a:0x8d887d,.95),0,0,.02,e-s,.5+r()*.12,.05))}
  const pt=(s,h)=>{const w=wall(s),p=S.at(s,w-side*.09);return[p[0],k.y(p[0],p[1])+h,p[1]]},W=thin(C(0x202122,.7));for(let s=s0+.3;s<s1-3;s+=4.4){const e=Math.min(s1-.3,s+4.4);if(wall(s)==null||wall(e)==null)continue;for(const h of[3.62,3.78,4.05])k.wire(W,pt(s,h),pt(e,h+(r()-.5)*.1),.05+r()*.16,.009,4);at(s,3.5,q=>q.box(D,0,0,.05,.05,.7,.1))}}
