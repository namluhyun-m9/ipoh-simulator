// Ordinary buildings (styles 1 house, 2 terrace, 3 flats, 4 office, 5 shed, 6 prayer hall, 7 school): one layout for the painted walls and for the real parts in front of them.
// ordWall() draws the wall in the shader of world.js, near and far: openings with real depth (the view ray is followed into the recess), frames, grilles, curtains, rooms behind
// the glass, corridors and laundry. ordinary() adds what sticks out near the player: sills, hoods, slab edges, pipes, porches, fences, gates, gutters.
// Both read cell() / the TB texture, so a window is always in the same place.
import * as T from 'three';
import {texture,textureLoad,ivec2,uint,vec2,vec3,vec4,float,If,mix,step,smoothstep,fract,floor,abs,min,max,sin,mod,dot,normalize,length,clamp,select,sign,pow,reflect,int} from 'three/tsl';
import {H} from './world.js';
import {realCol} from './real.js';
const COLS=20,BAY=[0,3.3,3.4,3.7,3.7,5,4.4,4.4];
// an opening: [half width (9 = the whole bay), bottom, top, depth, kind, lights across, rows, front]. front: 1 bar grille, 2 lattice grille, 3 railing, 4 arched top
// kinds: 1 glass 2 louvre 3 roller shutter 4 timber door 5 open corridor 6 balcony 7 shopfront
const O={no:[0,0,0,0,0,1,1,0],w3:[1.08,.95,2.3,.15,1,3,2,1],w2:[.74,.95,2.3,.15,1,2,2,2],w4:[1.3,.95,2.35,.15,1,4,2,2],wl:[.36,1.4,2.2,.12,2,1,1,0],l3:[1.0,1,2.3,.14,2,3,1,1],sd:[1.3,.03,2.35,.17,1,4,1,1],td:[.48,.03,2.12,.14,4,2,4,0],
  bp:[9,1,2.62,1.25,6,1,1,0],br:[9,.08,2.62,1.25,6,1,1,3],co:[9,1.08,2.62,1.5,5,1,1,0],fw:[1.15,.9,2.3,.16,1,3,2,0],
  rb:[9,.95,3.0,.24,1,3,1,0],cw:[9,.10,3.6,.08,1,2,2,0],pw:[1.12,.85,2.75,.34,1,2,2,0],ol:[.9,1.9,2.7,.16,2,2,1,0],sf:[9,.32,2.95,.42,7,3,1,0],sg:[9,.04,2.95,.42,7,3,1,0],rs:[9,.03,2.95,.32,3,1,1,0],
  rd:[1.95,.03,4.1,.30,3,1,1,0],hl:[1.7,3.5,4.4,.14,2,4,1,0],sw:[1.0,1.1,2.2,.14,1,3,2,1],pr:[.62,.55,3.3,.28,1,2,4,4],pd:[1.0,.03,3.1,.34,4,2,3,4],
  sc:[9,1.08,2.95,2.3,5,1,1,0],so:[9,.03,2.95,2.3,5,1,1,0],sl:[1.72,1,2.75,.18,2,4,1,0],sb:[.6,1.7,2.6,.14,2,2,1,0]};
// per style: upper front, upper rear, upper side, ground front, ground side; three choices each and the door bay
const LAY=[,...['w3 w3 w2 w3 w2 l3 w3 w2 w2 wl w2 w2 w3 l3 w4 sd w2 l3 wl td','w3 w4 l3 w3 l3 w2 wl w2 no wl w2 no w3 w4 w3 sd w2 l3 l3 td','bp br fw bp co fw co co w2 wl fw w2 fw w3 l3 sd w2 l3 w2 td','rb cw pw rb rb cw pw rb ol cw pw rb sf rs sf sg rb ol rs td',
  'hl hl hl hl hl hl hl hl no hl no hl hl sw rd rd sw no hl rd','pr pr pr pr pr pr pr pr pr pr pr pr pr pr pr pd pr pr pr pr','sc sc sc sc sl sl sl sl no sb no sb so so so so sl sl sb td'].map(s=>s.split(' ').map(k=>O[k]))];
// wall colours, then the second colour of the building (dado, doors, shutters, bands)
const WALL=[,[[.95,.92,.84],[.97,.89,.66],[.74,.87,.80],[.97,.80,.62],[.76,.86,.94],[.94,.78,.73],[.93,.94,.93],[.86,.91,.70]],[[.95,.92,.84],[.97,.86,.58],[.72,.86,.80],[.96,.78,.60],[.73,.84,.93],[.93,.76,.72],[.93,.94,.93],[.85,.90,.68]],
  [[.94,.92,.87],[.93,.93,.92],[.96,.88,.70],[.80,.89,.92],[.95,.84,.74],[.90,.93,.84],[.93,.93,.92],[.94,.90,.80]],[[.94,.94,.91],[.96,.92,.82],[.90,.90,.87],[.95,.95,.94],[.90,.84,.74],[.86,.90,.91],[.95,.94,.90],[.78,.80,.80]],
  [[.84,.86,.86],[.62,.75,.84],[.90,.88,.80],[.66,.78,.68],[.88,.88,.88],[.76,.80,.82],[.90,.86,.72],[.72,.76,.78]],[[.96,.95,.91],[.95,.90,.72],[.94,.95,.94],[.90,.94,.88],[.96,.88,.70],[.95,.93,.86],[.93,.95,.96],[.96,.91,.80]],[[.96,.94,.86],[.94,.95,.94],[.97,.90,.68],[.93,.95,.90],[.92,.94,.96],[.96,.93,.80],[.96,.89,.76],[.94,.94,.90]]],
  ACC=[,[[.55,.29,.20],[.24,.38,.33],[.88,.87,.84],[.42,.27,.17],[.26,.36,.47],[.66,.60,.50],[.50,.52,.52],[.60,.24,.18]],[[.55,.29,.20],[.24,.40,.35],[.88,.87,.84],[.42,.27,.17],[.24,.36,.50],[.64,.58,.48],[.50,.52,.52],[.60,.24,.18]],[[.30,.46,.60],[.78,.45,.30],[.42,.56,.42],[.62,.62,.60],[.82,.62,.28],[.55,.33,.27],[.32,.52,.55],[.70,.68,.62]],
  [[.22,.36,.52],[.44,.46,.48],[.56,.30,.22],[.28,.44,.42],[.62,.56,.46],[.30,.32,.35],[.66,.26,.20],[.40,.50,.58]],[[.24,.40,.58],[.54,.24,.19],[.30,.47,.36],[.50,.52,.53],[.24,.40,.58],[.62,.60,.55],[.44,.46,.48],[.56,.36,.22]],[[.22,.48,.38],[.62,.24,.18],[.78,.58,.24],[.24,.44,.56],[.56,.34,.20],[.30,.50,.40],[.70,.50,.26],[.36,.42,.52]],[[.20,.42,.66],[.24,.52,.40],[.58,.27,.20],[.24,.46,.62],[.80,.56,.24],[.30,.52,.42],[.22,.40,.62],[.52,.36,.26]]];
// the tables as a texture: rows 0,1 openings (style x 20 + role x 4 + choice), row 2 wall colours, row 3 second colours (style x 8 + i)
const TB=(()=>{const W=COLS*8,d=new Float32Array(W*4*4);for(let s=1;s<8;s++){LAY[s].forEach((o,i)=>{for(let k=0;k<8;k++)d[4*((k>>2)*W+s*COLS+i)+k%4]=o[k]});for(let i=0;i<8;i++){d.set(WALL[s][i],4*(2*W+s*8+i));d.set(ACC[s][i],4*(3*W+s*8+i))}}
  const t=new T.DataTexture(d,W,4,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
// whole-number hash, the same in JS and on every graphics card
const ih=(a,b,s)=>{const x=(a*37+b*101+s)%257;return((x*x*3+x*71+17)%257)/257},ihn=(a,b,s)=>{const x=floor(mod(float(a).mul(37).add(float(b).mul(101)).add(s).add(.5),257)).toVar();return floor(mod(x.mul(x).mul(3).add(x.mul(71)).add(17.5),257)).div(257)};
const seedI=b=>Math.floor(Math.floor(b.seed*16384+.5)/16384*251);
export const wallCol=b=>{const s=b.st==9?5:b.st;return b.R?.wall||WALL[s]?.[ih(3,5,seedI(b))*8|0]},accCol=b=>{const s=b.st==9?5:b.st;return b.R?.shut||ACC[s][ih(9,2,seedI(b))*8|0]};
// what a wall is: 0 side, 1 front, 2 rear, 3 blank. Stored with the edge number in the fourth number of aS
export const flags=(st,i,f,nx,nz,front,L,hid)=>{const q=nx*front.nx+nz*front.nz;return(hid?3:q>.7&&(st>2||f)?1:f&&st!=3&&st!=7?1:(q<-.7?L>8:st>2&&L>13)?2:0)+4*(i%16)};
const cell=(st,S,fl,k,n,f,nf,bw,fh,Hb)=>{const rf=fl%4,ei=fl>>2;if(rf==3)return null;const g=f==0,ro=g?rf==1?3:4:rf==1?0:rf==2?1:2,door=g&&(st==2?k%2==0:k==n>>1),c=LAY[st][ro*4+(door?3:st<3||ro==3?ih(k,ro*7,S+ei*13)*3|0:S%3)],hw=Math.min(c[0],bw/2-.16),y1=Math.min(c[2],(f==nf-1?Hb-f*fh:fh)-.35);
  return hw>.3&&c[4]>.5&&y1>c[1]+.35?{hw,y0:c[1],y1,d:c[3],k:c[4],nx:c[5],gr:c[7],door}:null};

// ------- the painted wall -------
// c: {F,A attributes, P world position, d distance, fw pixel size in metres, N, sun (vector node), night, dirt, wet noise, S plaster set}. Returns the linear colour.
export function ordWall(o,{F,A,V,C,d,fw,N,sun,night,dirt,moss,S:PT}){
  const st=floor(A.x.add(.5)).toVar(),S=floor(A.y.mul(251)).toVar(),fh=A.z,fl=floor(A.w.add(.5)).toVar(),rf=mod(fl,4).toVar(),e13=floor(fl.div(4)).mul(13).add(S).toVar(),L=F.z,Hb=F.w,u=L.sub(F.x).toVar(),v=F.y,TX=texture(TB),ld=(x,y)=>textureLoad(TB,ivec2(int(x),y));
  const bay=select(st.lessThan(1.5),BAY[1],select(st.lessThan(2.5),BAY[2],select(st.lessThan(4.5),BAY[3],select(st.lessThan(5.5),BAY[5],BAY[7])))),n=max(floor(L.div(bay).add(.35)),1).toVar(),bw=L.div(n).toVar(),b=clamp(floor(u.div(bw)),0,n.sub(1)).toVar(),nf=max(1,floor(Hb.div(fh).add(.01))).toVar(),f=clamp(floor(v.div(fh)),0,nf.sub(1)).toVar();
  const y=v.sub(f.mul(fh)).toVar(),x=u.sub(b.add(.5).mul(bw)).toVar(),gnd=f.lessThan(.5),isF=rf.equal(1),ro=select(gnd,select(isF,3,4),select(isF,0,select(rf.equal(2),1,2))).toVar(),door=gnd.and(select(st.equal(2),mod(b,2).lessThan(.5),b.equal(floor(n.div(2)))));
  const ch=select(door,3,select(st.lessThan(2.5).or(ro.equal(3)),floor(ihn(b,ro.mul(7),e13).mul(3)),floor(mod(S.add(.5),3)))),ci=st.mul(COLS).add(ro.mul(4)).add(ch).add(.25).toVar(),A0=ld(ci,0).toVar(),A1=ld(ci,1).toVar(),hw=min(A0.x,bw.mul(.5).sub(.16)).toVar(),y0=A0.y,top=select(f.equal(nf.sub(1)),Hb.sub(f.mul(fh)),fh).toVar(),y1=min(A0.z,top.sub(.35)).toVar(),kind=A1.x;
  const is=k=>abs(kind.sub(k)).lessThan(.5),fr3=k=>abs(A1.w.sub(k)).lessThan(.5),has=step(.3,hw).mul(step(.5,kind)).mul(step(y0.add(.35),y1)).mul(step(rf,2.5)).mul(step(2.2,L)).toVar();
  const unit=select(st.equal(2),floor(b.div(2)),0),wc=realCol(C.x,ld(st.mul(8).add(floor(ihn(select(st.equal(2),unit.mul(5).add(3),3),5,S).mul(8))).add(.25),2).rgb).toVar(),ac=realCol(C.y,ld(st.mul(8).add(floor(ihn(select(st.equal(2),unit.mul(3).add(9),9),2,S).mul(8))).add(.25),3).rgb).toVar(),lamps=smoothstep(.12,.6,night).toVar(),trim=realCol(C.z,mix(wc,vec3(.95,.94,.91),.75)).toVar(),day=float(1).sub(night).toVar();
  const near=float(1).sub(smoothstep(22,60,d)).toVar(),far=smoothstep(30,46,d).toVar(),fx=fw.x,fy=fw.y,cov=(a,w,p)=>clamp(float(w).sub(a).div(max(p,.004)).add(.5),0,1),band=(a,lo,hi,p)=>clamp(a.sub(lo).div(max(p,.004)).add(.5),0,1).mul(clamp(float(hi).sub(a).div(max(p,.004)).add(.5),0,1));
  // view and sun in wall space: right, up, into the wall / out of the wall
  const tU=vec3(N.z,0,N.x.negate()).toVar(),vz=max(dot(V,N).negate(),.02).toVar(),ks0=clamp(vec2(dot(V,tU),V.y).div(vz),-9,9).toVar(),ks=vec2(select(abs(ks0.x).lessThan(1e-3),1e-3,ks0.x),select(abs(ks0.y).lessThan(1e-3),1e-3,ks0.y)).toVar(),lz=dot(sun,N).toVar(),lk=clamp(vec2(dot(sun,tU),sun.y).div(max(lz,.05)),-12,12).toVar(),sunny=smoothstep(0,.06,lz).mul(day).mul(smoothstep(0,.1,sun.y)).toVar();
  // ---- the wall itself
  const col=wc.toVar(),lin=vec3(0).toVar(),raw=float(0).toVar(),nn=PT.bump.mul(near.mul(.55)).toVar(),mm=float(0).toVar(),rr=PT.rough.mul(.25).add(.7).toVar(),em=vec3(0).toVar(),ao=float(1).toVar();
  col.mulAssign(mix(vec3(1),min(PT.tint,vec3(1.12)),near.mul(.05).add(.03)));
  const eave=top.sub(y),grime=smoothstep(.40,.75,dirt).toVar();
  // sheds: painted metal sheet above a plastered foot
  If(st.equal(5),()=>{const m=step(1.25,v).toVar(),r=fract(u.div(.2)),l=float(1).sub(smoothstep(.018,.06,fx)).toVar(),w=smoothstep(0,.1,r).mul(smoothstep(.32,.22,r)).toVar();col.mulAssign(ihn(floor(u.div(1)),floor(v.sub(1.25).div(2.4)),S).mul(.09).add(.95));col.mulAssign(float(1).sub(cov(abs(fract(v.sub(1.25).div(2.4)).sub(.5)).sub(.5).abs().mul(2.4),.02,fy).mul(.18)));col.assign(mix(vec3(.80,.78,.73),mix(col.mul(.94),col.mul(w.mul(-.2).add(1)),l),m));nn.x.addAssign(smoothstep(.22,.32,r).sub(smoothstep(0,.1,r)).add(w).mul(select(r.lessThan(.16),-1,1)).mul(0).add(select(r.lessThan(.16),-.5,.5).mul(step(r,.32)).mul(w.oneMinus())).mul(l).mul(m));rr.assign(mix(rr,.5,m));col.mulAssign(float(1).sub(band(v,1.18,1.27,fy).mul(.35)));col.assign(mix(col,vec3(.52,.36,.26),m.mul(grime).mul(moss).mul(.5)))})
  .Else(()=>{ // coloured or tiled foot, storey bands with a shadow line, coping
    const ft=select(st.lessThan(2.5),.78,select(st.equal(7),1.0,.55)),dado=step(v,ft).mul(step(.25,ihn(4,4,S))).mul(select(st.equal(6),0,1)).toVar(),tile=step(ihn(6,1,S),.45).mul(select(st.equal(7),0,1)).toVar(),t=vec2(u,v).div(vec2(.3,.26)).toVar(),j=max(cov(fract(t.x).mul(.3),.008,fx),cov(fract(t.y).mul(.26),.008,fy)).mul(float(1).sub(smoothstep(.05,.14,max(fx,fy))));
    const tc=mix(ac,vec3(.74,.72,.68),.45).mul(ihn(floor(t.x),floor(t.y).add(3),S).mul(near).mul(.16).add(.9));col.assign(mix(col,mix(mix(ac,wc,.35),mix(tc,tc.mul(.62),j),tile),dado));rr.assign(mix(rr,.32,dado.mul(tile)));nn.mulAssign(float(1).sub(dado.mul(tile)));
    col.mulAssign(float(1).sub(band(v,ft.add(.0),ft.add(.03),fy).mul(step(.25,ihn(4,4,S))).mul(.25)));
    const bd=select(st.lessThan(2.5),step(.5,ihn(1,1,S)),1).mul(step(.5,f)).toVar();col.assign(mix(col,trim,band(y,-.02,.07,fy).mul(bd)));
    const bu=band(top.sub(y),.0,.11,fy).mul(select(f.equal(nf.sub(1)),1,select(st.lessThan(2.5),step(.5,ihn(1,1,S)),1))).toVar();col.assign(mix(col,trim,bu));col.mulAssign(float(1).sub(band(top.sub(y),.11,.24,fy).mul(select(f.equal(nf.sub(1)),.18,.22)).mul(step(.5,bd.add(step(f,.5))))));
    // piers between the bays of schools, flats and offices, party walls of terraces
    col.assign(mix(col,mix(ac,wc,.45),select(st.equal(3).or(st.equal(4)),1,0).mul(step(.5,ihn(7,7,S))).mul(step(.5,f)).mul(cov(abs(x),hw.min(bw.mul(.5).sub(.17)),fx)).mul(band(y,.09,y0.sub(.09),fy)).mul(step(.3,hw)).mul(step(rf,2.5))));const pe=bw.mul(.5).sub(abs(x)),pier=select(st.equal(7).or(st.equal(3)),cov(pe,.17,fx),0).toVar();col.assign(mix(col,select(st.equal(7),mix(wc,ac,step(ihn(7,7,S),.5)),mix(trim,ac,step(ihn(7,7,S),.5).mul(.8))),pier.mul(step(rf,2.5))));
    col.mulAssign(float(1).sub(select(st.equal(2),cov(abs(u.sub(floor(u.div(bw.mul(2)).add(.5)).mul(bw.mul(2)))),.02,fx).mul(.45),0)))});
  // weather: soft grey runs under ledges and roofs, damp foot. Kept light so paint stays clean
  col.mulAssign(float(1).sub(grime.mul(exp2(eave.mul(-1.3))).mul(.13)));col.assign(mix(col,vec3(.36,.36,.32),smoothstep(.42,.75,moss).mul(float(1).sub(smoothstep(-.1,.45,v))).mul(.55)));
  // ---- the opening
  const yc=y0.add(y1).mul(.5).toVar(),h=vec2(hw,y1.sub(y0).mul(.5)).toVar(),q=vec2(x,y.sub(yc)).toVar(),E=abs(q).sub(h).toVar(),arch=fr3(4),ar=length(vec2(q.x,max(q.y.sub(h.y.sub(h.x)),0))).sub(h.x),IN=clamp(float(.5).sub(select(arch,ar,E.x).div(max(fx,.004))),0,1).mul(clamp(float(.5).sub(E.y.div(max(fy,.004))),0,1)).mul(has).toVar();
  const win=has.mul(select(kind.lessThan(2.5).and(st.lessThan(3.5).or(st.greaterThan(5.5))),1,0)).toVar(),ax=abs(x).toVar();
  // ledge below, hood above, plaster band around, and the shade they throw
  const sill=band(y,y0.sub(.09),y0,fy).mul(cov(ax,hw.add(.09),fx)).mul(win).mul(step(.4,y0)).toVar(),hood=win.mul(select(st.lessThan(3.5),1,0)).mul(step(ihn(8,3,S),.72)).toVar(),hy=y1.add(.09);
  col.assign(mix(col,trim,max(cov(max(E.x,E.y),.08,max(fx,fy)).mul(win).mul(step(.4,ihn(2,6,S))),sill)));col.mulAssign(float(1).sub(band(y,y0.sub(.20),y0.sub(.09),fy).mul(cov(ax,hw.add(.09),fx)).mul(win).mul(step(.4,y0)).mul(.32)));
  const streak=min(abs(ax.sub(hw)),abs(ax.sub(hw.mul(.35))).add(.05)).mul(-7).exp().mul(smoothstep(y0.sub(1.15),y0.sub(.12),y)).mul(step(y,y0.sub(.09))).mul(win);col.mulAssign(float(1).sub(streak.mul(smoothstep(.3,.7,dirt)).mul(.26)));
  col.assign(mix(col,trim,band(y,hy,hy.add(.1),fy).mul(cov(ax,hw.add(.24),fx)).mul(hood).mul(far)));
  const hs=(p,s)=>{const t=hy.sub(p.y).div(max(lk.y,.01)).sub(s);return step(0,t).mul(step(t,.45)).mul(step(abs(p.x.add(lk.x.mul(t.add(s)))),hw.add(.25))).mul(hood).mul(sunny).mul(far)};
  const wsh=mix(1,.42,hs(vec2(x,y),float(0)).mul(float(1).sub(IN))).toVar();
  If(IN.greaterThan(.002),()=>{
    const D=A0.w.toVar(),c5=is(5),c6=is(6),open=c5.or(c6).toVar(),p=clamp(q,h.negate(),h).toVar(),t2=select(ks.greaterThan(0),h,h.negate()).sub(p).div(ks).toVar(),ty=t2.y,tx=select(c5,99,t2.x).toVar(),s=min(min(tx,ty),D).toVar(),back=step(D.sub(1e-3),s).toVar(),hp=p.add(ks.mul(s)).toVar(),dk=s.div(max(D,.01)).toVar();
    // light on the recess: open to the sky at the front, dark in the top corner, and the edge of the sun patch
    const sp=hp.add(lk.mul(s)).toVar(),sE=abs(sp).sub(h),lit=clamp(float(.5).sub(select(c5,sE.y,max(sE.x,sE.y)).div(max(fx,.02))),0,1).mul(float(1).sub(hs(vec2(hp.x,hp.y.add(yc)),s))),sh=mix(1,mix(select(open,.55,.36),1,lit),sunny).toVar();
    const occ=float(1).sub(smoothstep(0,.35,h.y.sub(hp.y).add(float(1).sub(dk).mul(.3))).oneMinus().mul(.45)).mul(mix(1,select(open,.80,.86),dk)).toVar();
    const c=mix(wc,vec3(.94,.93,.90),.45).mul(select(tx.lessThan(ty),.80,select(ks.y.greaterThan(0),.62,1))).toVar(),fm=vec3(.90,.90,.88).toVar(),hF=ihn(5,8,S).toVar(),w01=ihn(b.mul(3).add(1),f.mul(5).add(2),e13).toVar(),w02=ihn(b.add(7),f.mul(3).add(11),e13).toVar(),HP=hp.y.add(yc).toVar(); // height over this floor
    fm.assign(select(hF.lessThan(.5),fm,select(hF.lessThan(.72),vec3(.62,.63,.63),select(hF.lessThan(.88),vec3(.34,.26,.20),mix(ac,vec3(.9),.25)))));
    const cs=h.mul(2).div(A1.yz).toVar(),gc=hp.add(h).div(cs).toVar(),id=floor(clamp(gc,vec2(0),A1.yz.sub(.01))).toVar(),fd=float(.5).sub(abs(fract(gc).sub(.5))).mul(cs).toVar(),ed=h.sub(abs(hp)).toVar(),fl2=smoothstep(.12,.45,fx.div(cs.x)).toVar(),frm=mix(max(max(cov(fd.x,.028,fx),cov(ed.x,.06,fx)),max(cov(fd.y,.024,fy),cov(ed.y,.055,fy))),.2,fl2).toVar();
    const edge=min(min(fd.x,fd.y),min(ed.x,ed.y)).toVar();
    If(back.lessThan(.5),()=>{If(open,()=>{c.assign(select(ks.y.greaterThan(0),vec3(.93,.93,.90),vec3(.60,.57,.53)))})})
    .ElseIf(is(1).or(is(7)),()=>{ // glass: frame, curtain or blind, a room behind, the sky in front
      const shop=is(7),rf3=reflect(normalize(V),N).toVar(),pn=ihn(id.x.add(b.mul(4)),id.y.add(f.mul(7)),e13).sub(.5),fz=pow(float(1).sub(vz.div(max(length(V),.01))).max(0),4).toVar();
      // curtain or blind first, so that a room nobody sees is not worked out
      const hc=hp.add(ks.mul(.07)).toVar(),office=select(st.equal(4),1,0).toVar(),cv=ihn(b.mul(2).add(5),f.mul(9).add(1),e13).toVar(),fold=mix(sin(hc.x.mul(46).add(sin(hc.x.mul(13)).mul(1.8))).mul(.17).add(.83),.84,smoothstep(.03,.09,fx)),blind=mix(step(.22,fract(hc.y.div(.07))).mul(.3).add(.7),.92,smoothstep(.015,.045,fy)),cu=mix(select(cv.lessThan(.36),step(h.x.mul(w02.mul(.5).add(.30)),abs(hc.x)),select(cv.lessThan(.62),1,0)),step(h.y.sub(h.y.mul(2.1).mul(ihn(b.mul(4).add(id.x),f.mul(3).add(5),e13))),hc.y).mul(step(cv,.55)),office).mul(select(shop,0,1)).toVar();
      const cc=mix(select(w02.lessThan(.3),vec3(.90,.87,.78),select(w02.lessThan(.5),vec3(.70,.80,.84),select(w02.lessThan(.68),vec3(.86,.66,.50),select(w02.lessThan(.82),vec3(.62,.74,.60),vec3(.80,.55,.52))))).mul(fold),vec3(.93,.92,.88).mul(blind),office);
      // the room: offices and shops run over two or three bays, with rows of ceiling lamps, shelves, desks. g room size in bays, R1 R2 its dice
      const g=select(st.equal(4),floor(ihn(13,f,S).mul(2)).add(2),1).toVar(),gi=floor(b.div(g)).toVar(),R1=ihn(gi.mul(3).add(1),f.mul(5).add(2),e13).toVar(),R2=ihn(gi.add(7),f.mul(3).add(11),e13).toVar(),big=shop.or(st.equal(4)).toVar(),rm=vec3(0).toVar(),gl=vec3(0).toVar(),ti=float(0).toVar();
      If(cu.lessThan(.98),()=>{
        const xl=gi.mul(g).mul(bw).sub(b.add(.5).mul(bw)),yc0=yc.negate(),cl=fh.sub(.28).sub(yc),Z=select(shop,5,select(big,6,3.6)).toVar(),t3=vec2(select(ks.x.greaterThan(0),xl.add(g.mul(bw)),xl).sub(hp.x).div(ks.x),select(ks.y.greaterThan(0),cl,yc0).sub(hp.y).div(ks.y)).max(0).toVar();ti.assign(min(min(t3.x,t3.y),Z));
        const ip=hp.add(ks.mul(ti)).toVar(),iy=ip.y.add(yc).toVar(),iw=mix(vec3(.84,.79,.68),mix(vec3(.70,.74,.72),vec3(.80,.64,.50),step(.6,R2)),step(.5,R1)).toVar(),soft=smoothstep(.03,.10,fx).toVar();
        If(ti.greaterThanEqual(Z.sub(.001)),()=>{ // far wall: shelves, or furniture and pictures; brighter where a lamp shines on it
          const sh1=shop.or(st.equal(4).and(R2.lessThan(.42))),gx=floor(ip.x.div(.17)),gy=floor(iy.div(.42)),gb=floor(ip.x.div(.7)),bk=step(fract(iy.div(.42)),ihn(gx.add(30),gy,e13).mul(.34).add(.46)).mul(step(.12,fract(ip.x.div(.17)))),wd=vec3(.34,.23,.15),bc=mix(vec3(.60,.42,.27),vec3(ihn(gb.add(40),gy,e13),ihn(gb.add(60),gy.add(5),e13),ihn(gb.add(80),gy.add(9),e13)).mul(.6).add(.16),.5).mul(ihn(gx,gy,S).mul(.5).add(.65));
          const thing=max(step(abs(ip.x.sub(R2.sub(.5).mul(1.6))),.45).mul(step(iy,2.05)),step(abs(ip.x.add(R1.sub(.3).mul(1.7))),.5).mul(step(abs(iy.sub(1.55)),.28)).mul(.7));
          rm.assign(select(sh1,mix(iw,mix(mix(wd.mul(.5),bc,bk),mix(wd,bc,.45).mul(.72),soft),step(iy,2.32).mul(step(.10,fract(ip.x.div(2.4))))),mix(iw,vec3(.30,.21,.15),thing)));
          const sc=abs(fract(ip.x.div(1.2)).sub(.5)).mul(1.2);rm.mulAssign(iy.mul(.17).add(.30).add(sc.mul(sc).mul(-9).exp().mul(smoothstep(.6,2.7,iy)).mul(.55)))})
        .ElseIf(t3.x.lessThan(t3.y),()=>{rm.assign(iw.mul(iy.mul(.19).add(.28)))})
        .ElseIf(ks.y.greaterThan(0),()=>{ // ceiling: lamps in rows, one lamp in a home
          const pz=fy.div(abs(ks.y).max(.03)).mul(1.4).toVar(),a=select(big,abs(fract(ti.div(1.7).add(.2)).sub(.5)).mul(1.7),abs(ti.sub(1.6))).toVar(),l=select(big,abs(fract(ip.x.div(2.1)).sub(.5)).mul(2.1),abs(ip.x)).toVar(),lm=mix(cov(a,select(big,.10,.17),pz).mul(cov(l,select(big,.68,.17),fx)),select(big,.06,.02),smoothstep(.5,1.5,pz));
          rm.assign(vec3(.88,.86,.81).mul(a.mul(-2.6).exp().mul(.55).add(.48)));gl.assign(vec3(lm))})
        .Else(()=>{rm.assign(mix(vec3(.42,.33,.25),vec3(.36,.38,.40),office).mul(.6))});
        // desks, screens and plants halfway into the room, dark against the light
        const dz=select(big,2.1,1.5),dx=hc.x.add(ks.x.mul(dz)).toVar(),dy=hc.y.add(ks.y.mul(dz)).add(yc),dc=dx.div(1.3).toVar(),dh=select(ihn(floor(dc),f.mul(7).add(gi),e13).greaterThan(.45),select(abs(fract(dc).sub(.5)).lessThan(.24),1.22,.76),.76);
        rm.mulAssign(float(1).sub(step(dz,ti).mul(step(dy,dh)).mul(.72)));gl.mulAssign(float(1).sub(step(dz,ti).mul(step(dy,dh))))});
      const tint=select(st.equal(4),select(hF.lessThan(.4),vec3(.34,.50,.60),select(hF.lessThan(.7),vec3(.42,.52,.48),vec3(.46,.48,.50))),vec3(.42,.47,.50)),cb=st.equal(4).and(A1.z.greaterThan(1.5)),hz=sin(rf3.x.mul(9).add(S)).mul(.05).add(sin(rf3.z.mul(17).add(x.mul(.4))).mul(.035)).add(.14),bld=float(1).sub(smoothstep(hz.sub(.02),hz.add(.03),rf3.y.add(pn.mul(.05)))),F0=tint.mul(select(cb,1.15,.62)).mul(pn.mul(.35).add(1)).mul(mix(1,.42,bld)).add(fz.mul(.5)).min(.9);
      const fall=float(1).div(ti.mul(ti).mul(.35).add(1.1)),onL=step(R1,select(shop,.88,select(big,.54,.46))).toVar(),lv=onL.mul(R2.mul(.6).add(.6)).mul(lamps).toVar(),warm=select(R2.lessThan(.74),vec3(1,.70,.38),vec3(1,.90,.74)),up=smoothstep(h.y.negate(),h.y,hc.y).mul(.6).add(.35);
      const inn=mix(rm.mul(fall).mul(select(shop,.40,.26)),cc.mul(cc).mul(mix(.30,.52,lit.mul(sunny))),cu.mul(.93));
      em.assign(inn.mul(day).mul(float(1).sub(F0.y.mul(.6))).add(gl.mul(onL).mul(day).mul(.45)).add(mix(rm.mul(rm.mul(.6).add(.5)).mul(float(1.1).sub(ti.mul(.06))).mul(1.15).add(gl.mul(5)),cc.mul(cc).mul(up).mul(.62),cu.mul(.94)).mul(warm).mul(lv)).mul(float(1).sub(frm)));
      nn.assign(vec2(pn,ihn(id.x.add(9),id.y.add(b),S).sub(.5)).mul(.035).mul(float(1).sub(frm)));lin.assign(F0.mul(mix(vec3(1),vec3(.46,.38,.32),night)));raw.assign(float(1).sub(frm));mm.assign(float(1).sub(frm));rr.assign(mix(.07,.55,frm));c.assign(fm.mul(mix(1,smoothstep(0,.03,edge).mul(.25).add(.8),near)));
      If(shop,()=>{const kick=step(hp.y,h.y.negate().add(.02));c.assign(mix(c,ac,kick))})})
    .ElseIf(is(2),()=>{ // glass or timber louvres
      const p2=select(hF.lessThan(.6),.11,.085),sl=fract(hp.y.div(p2)).toVar(),l=float(1).sub(smoothstep(.25,.6,fy.div(p2))).toVar(),glassy=hF.lessThan(.6),a=select(glassy,vec3(.62,.72,.74),mix(ac,vec3(.8),.15)),dkc=select(glassy,vec3(.20,.25,.27),ac.mul(.25));
      c.assign(mix(mix(dkc,a,mix(.62,smoothstep(.12,.32,sl).mul(sl.mul(-.35).add(1.1)),l)),fm,frm));nn.y.addAssign(l.mul(float(1).sub(frm)).mul(.55));rr.assign(mix(select(glassy,.22,.6),.6,frm));em.assign(vec3(1,.85,.6).mul(step(w01,.4)).mul(night).mul(.16).mul(float(1).sub(frm)).mul(select(glassy,1,.1)))})
    .ElseIf(is(3),()=>{const sl=fract(HP.div(.1)),l=float(1).sub(smoothstep(.03,.07,fy)).toVar(),g=select(w01.lessThan(.4),vec3(.72,.74,.75),select(w01.lessThan(.7),mix(ac,vec3(.7),.2),vec3(.55,.62,.66)));c.assign(g.mul(mix(.92,smoothstep(0,.2,sl).mul(.25).add(.78),l)));nn.y.addAssign(sin(sl.mul(6.283)).mul(l).mul(.6));c.mulAssign(float(1).sub(grime.mul(smoothstep(.9,0,HP)).mul(.35)));c.assign(mix(c,vec3(.35),max(cov(abs(HP.sub(1.02)),.035,fy).mul(cov(abs(hp.x),.12,fx)),cov(ed.x,.05,fx))));rr.assign(.42);mm.assign(.15)})
    .ElseIf(is(4),()=>{const in1=smoothstep(.07,.10,min(fd.x,fd.y)).sub(smoothstep(.12,.15,min(fd.x,fd.y)).mul(.4));c.assign(mix(ac,vec3(.45,.30,.19),step(.6,w02)).mul(in1.mul(.18).add(.82)).mul(cov(fd.x,.008,fx).mul(-.5).add(1)));c.assign(mix(c,vec3(.8,.74,.5),cov(length(vec2(hp.x.sub(.07),HP.sub(1.02))),.035,fx)));rr.assign(.5)})
    .Else(()=>{ // back wall of a corridor or balcony: a door and a window in every bay
      const gu=select(c5,u.add(ks.x.mul(s)),x.add(ks.x.mul(s)).add(b.add(.5).mul(bw))).toVar(),gb=floor(gu.div(bw)).toVar(),bx=gu.sub(gb.add(.5).mul(bw)).toVar(),r1=ihn(gb.add(20),f.mul(3),e13).toVar(),sg=select(st.equal(7),1,step(.5,r1).mul(2).sub(1)),dx=bx.mul(sg).add(bw.mul(.24)).toVar(),wx=bx.mul(sg).sub(bw.mul(.2)).toVar(),ww=bw.mul(.23);
      const dm=cov(abs(dx),.46,fx).mul(cov(HP,2.08,fy)).toVar(),df=cov(abs(dx),.53,fx).mul(cov(HP,2.15,fy)),wm=cov(abs(wx),ww,fx).mul(band(HP,.95,2.1,fy)).toVar(),wf=cov(abs(wx),ww.add(.06),fx).mul(band(HP,.89,2.16,fy)),sl=mix(fract(HP.div(.12)),.5,smoothstep(.03,.08,fy)),mu=cov(abs(fract(wx.div(ww).mul(1.5)).sub(.5)).sub(.5).abs().mul(ww.div(1.5)),.02,fx);
      c.assign(mix(wc,vec3(.93),.25).mul(.96));c.assign(mix(c,mix(ac,wc,.4),step(HP,.9).mul(select(st.equal(7),1,0))));c.assign(mix(c,vec3(.92),max(df,wf)));c.assign(mix(c,mix(ac,vec3(.42,.28,.18),step(.7,r1)),dm));c.assign(mix(c,mix(mix(vec3(.20,.25,.27),vec3(.60,.70,.72),sl),vec3(.92),mu),wm));
      em.assign(vec3(1,.86,.62).mul(wm).mul(step(r1,.5)).mul(night).mul(.35))});
    If(open,()=>{ // ceiling lamp, washing on a pole, railing
      const cL=step(ihn(b,f.add(4),S),.7).mul(lamps).toVar();em.addAssign(c.mul(vec3(1,.84,.60)).mul(cL).mul(.42));em.addAssign(vec3(1,.90,.72).mul(cL).mul(2.6).mul(back.oneMinus()).mul(step(0,ks.y)).mul(step(ty,tx)).mul(cov(abs(s.sub(D.mul(.55))),.05,fy.div(abs(ks.y).max(.03)))).mul(cov(abs(hp.x),.6,fx)));
      const lp=p.add(ks.mul(.35)).toVar(),lc=lp.x.div(.46).add(b.mul(7)).toVar(),li=floor(lc),r1=ihn(li,f.mul(5).add(1),S),hang=step(.35,min(t2.y,select(c6,t2.x,9))).mul(select(st.equal(3),1,0)).mul(step(w01,.36)),lx=abs(fract(lc).sub(.5)).toVar(),ly=h.y.sub(.22).sub(lp.y).toVar(),cl=band(ly,0,r1.mul(.45).add(.4),fy).mul(cov(lx.mul(.46),r1.mul(.07).add(.13),fx)).mul(step(.22,r1)).mul(hang).toVar();
      const lcD=select(r1.lessThan(.4),vec3(.92,.92,.90),select(r1.lessThan(.58),vec3(.42,.52,.68),select(r1.lessThan(.70),vec3(.74,.42,.40),select(r1.lessThan(.80),vec3(.88,.80,.58),vec3(.62,.70,.66)))));c.assign(mix(c,lcD.mul(sin(lx.mul(26)).mul(.1).add(.92)),cl));sh.assign(mix(sh,1,cl));occ.assign(mix(occ,.95,cl));c.assign(mix(c,vec3(.75),band(ly,-.03,0,fy).mul(hang)));
      const rl=fr3(3).and(y.lessThan(1.05)),ry=select(rl,1,0).toVar(),bar=max(mix(cov(abs(fract(x.div(.125)).sub(.5)).mul(.125),.011,fx),.18,smoothstep(.03,.09,fx)),max(band(y,.98,1.05,fy),band(y,.1,.14,fy))).mul(ry);c.assign(mix(c,mix(ac,vec3(.85),.3),bar));sh.assign(mix(sh,1,bar));occ.assign(mix(occ,1,bar));em.mulAssign(float(1).sub(bar))});
    // window grille, just inside the wall face
    If(fr3(1).or(fr3(2)),()=>{const g=p.add(ks.mul(.035)).toVar(),l=smoothstep(.025,.07,fx),g1=max(cov(abs(fract(g.x.div(.13).add(.5)).sub(.5)).mul(.13),.0075,fx),cov(abs(fract(g.y.add(h.y).div(.42)).sub(.5)).mul(.42),.009,fy)),dg=abs(fract(g.x.add(g.y).div(.24)).sub(.5)).mul(.17),de=abs(fract(g.x.sub(g.y).div(.24)).sub(.5)).mul(.17),g2=max(cov(min(dg,de),.007,fx),cov(abs(fract(g.x.div(h.x)).sub(.5)).mul(h.x),.012,fx)),m=mix(select(fr3(1),g1,g2),.15,l).mul(step(.035,min(t2.x,t2.y))).mul(step(.18,ihn(11,4,S))).toVar(),gcx=select(ihn(12,2,S).lessThan(.6),vec3(.93,.93,.90),select(ihn(12,2,S).lessThan(.8),vec3(.30,.27,.24),mix(ac,vec3(.8),.2)));
      c.assign(mix(c,gcx,m));raw.mulAssign(m.oneMinus());mm.mulAssign(m.oneMinus());em.mulAssign(m.oneMinus());rr.assign(mix(rr,.6,m));sh.assign(mix(sh,1,m));occ.assign(mix(occ,1,m))});
    const k=sh.mul(occ);nn.assign(mix(PT.bump.mul(near.mul(.4)),nn,IN));col.assign(mix(col,c.mul(mix(k,k.max(0).pow(.5),.55)),IN));ao.assign(mix(1,occ,IN));wsh.assign(mix(wsh,1,IN));raw.mulAssign(IN);mm.mulAssign(IN);em.mulAssign(IN)});
  const cn=select(st.equal(4).and(gnd).and(isF),1,0).mul(lamps),ct=top.sub(y);em.addAssign(vec3(1,.78,.50).mul(cn).mul(band(ct,.20,.25,fy).mul(2.4).add(wc.mul(wc).mul(ct.sub(.15).max(0).mul(-.9).exp()).mul(step(.15,ct)).mul(IN.oneMinus()).mul(.42))));
  o.n.addAssign(tU.mul(nn.x).add(vec3(0,1,0).mul(nn.y)));o.r.assign(rr);o.m.assign(mm);o.e.assign(em);o.ao.assign(ao);col.mulAssign(wsh);
  const pc=col.mul(col).mul(col.mul(.35).add(.55)).add(col.mul(.10));return mix(pc,lin,raw)}
const exp2=x=>x.exp();

// ------- real parts near the player, written with the Writer of facade.js -------
const TL=6,AC=12,RT=19,PT=33;export const GRILL=31,EM=10; // GRILL: see-through steel, X = pattern + 4 x top arch
const WHITE=[.93,.93,.90],TILE=[[.62,.30,.20],[.48,.27,.20],[.36,.38,.40],[.66,.36,.24]],mx=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
export function* ordinary(F,b,o){const st=b.st==9?5:b.st,S=seedI(b),wc=wallCol(b),ac=accCol(b),tr=b.R?.trim||mx(wc,[.95,.94,.91],.75),fh=b.fh,nf=Math.max(1,Math.floor(b.H/fh+.01)),R=(a,c=0)=>ih(a,c,S),hoods=st<=3&&R(8,3)<=.72,sdB=R(6,6)*255;
  const two=(q,n)=>{F.q(q[0],q[1],q[2],q[3],n);F.q(q[1],q[0],q[3],q[2],n.map(x=>-x))};
  for(let i=0;i<b.E.length;i++){const e=b.E[i],L=e.L;if(L<2.2||e.w%4==3)continue;const rf=e.w%4,nx=e.nx,nz=e.nz,n=Math.max(1,Math.floor(L/BAY[st]+.35)),bw=L/n,named=b.pl.length||b.n;F.at(e.x,b.y,e.z,nx,nz,fr(b.seed*9+i*.21)*255);
    for(let f=0;f<Math.min(nf,8);f++){const vb=f*fh,top=(f==nf-1?b.H:vb+fh);let sh=0;
      for(let k=0;k<n;k++){const c=cell(st,S,e.w,k,n,f,nf,bw,fh,b.H);if(!c)continue;const x=(k+.5)*bw,r=j=>ih(k*3+j,f*7+j,S+i*13),y0=vb+c.y0,y1=vb+c.y1;
        if(c.k<3&&st!=4&&st!=5){F.s(PT,tr,1,0,15);if(c.y0>.4)F.box(x-c.hw-.09,x+c.hw+.09,y0-.09,y0,0,.10,25);if(hoods)F.box(x-c.hw-.24,x+c.hw+.24,y1+.09,y1+.19,0,.45,31)}
        // fan coil on brackets with its drip pipe
        if(c.k<3&&c.y0>.4&&st<5&&!(st==4&&f==1)&&r(1)<(st==3?.55:.34)){const a=st==4?x-.4:x+(r(2)<.5?-.95:.15),y=y0-.78;if(y>b.lo+.9){F.s(PT,[.88,.88,.85]);F.box(a,a+.82,y,y+.56,.06,.38,30);F.s(AC,[.88,.88,.85]);F.face(a,a+.82,y,y+.56,.38);F.s(PT,[.90,.90,.87]);F.box(a+.88,a+.93,f?y-.75:b.lo,y+.3,0,.05,7)}}
        if(c.k==6&&f){F.s(PT,tr,1,0,20);F.box(x-bw/2+.1,x+bw/2-.1,vb-.12,vb+.04,0,.22,31)}
        // awning over a ground floor window or side door
        if(!f&&c.k<5&&c.k!=3&&st<4&&(rf!=1||!b.yd)&&!hoods&&r(3)<.6){const a=x-c.hw-.25,q=x+c.hw+.25,z=y1+.12,y=z+.42,w=1.05,l=Math.hypot(w,y-z),col=r(4)<.5?ac:[.80,.82,.82];F.s(RSH,col);lean(F,a,q,y,z,w,l)}
        if(c.k==3||c.k==7){sh++;if(rf==1&&st==4&&!named){const j=r(5)*16|0,g=[ac,[.93,.93,.90],[.72,.20,.16],[.16,.34,.55],[.88,.66,.20],[.18,.42,.32]][r(6)*6|0];F.s(PT,g);F.box(x-bw/2+.12,x+bw/2-.12,vb+3.02,vb+3.62,0,.14,31);if(o.sign&&r(7)<.75)F.decal(x-1.15,x+1.15,vb+3.05,vb+3.59,.145,o.sign(j))}}
        if(c.k==3&&st==5){F.s(PT,[.70,.72,.73]);F.box(x-c.hw-.1,x+c.hw+.1,y1,y1+.35,0,.22,31)}}
      // storey ledges, sun breakers and fins
      if(f&&(st>2||R(1,1)>=.5)&&st!=5){F.s(PT,tr,1,0,15);F.box(0,L,vb-.11,vb+.07,0,.10,25)}
      if(st==4&&S%3==0&&(f||rf!=1)){F.s(PT,tr,1,0,12);F.box(-.02,L+.02,vb+3.04,vb+3.16,0,.55,31)}
      if(st==4&&!f&&rf==1&&!b.yd){F.s(PT,WHITE,1,0,10);F.box(0,L,vb+fh-.16,vb+fh+.02,0,1.5,31);F.s(EM,[1,.74,.42],1,0,1);F.q([0,vb+fh-.13,1.51],[L,vb+fh-.13,1.51],[L,vb+fh-.08,1.51],[0,vb+fh-.08,1.51],[0,0,1])}
      // lit shop rooms (same dice as the shader) tell the lamp map of the sky where light falls on the pavement
      if(st==4&&!f&&rf==1&&o.lit){const g=(ih(13,0,S)*2|0)+2,z=.2;for(let i=0;i*g<n;i++){const k1=Math.min(n,(i+1)*g),se=S+(e.w>>2)*13;let w=0;for(let k=i*g;k<k1;k++)w+=cell(st,S,e.w,k,n,0,nf,bw,fh,b.H)?.k==7;if(w<1||ih(i*3+1,2,se)>.88)continue;const m=(i*g+k1)/2*bw;o.lit.push({x:e.x+m*nz+z*nx,y:b.y+b.lo+.6,z:e.z-m*nx+z*nz,w:w*bw,nx,nz,c:ih(i+7,11,se)<.74?[1,.76,.46]:[1,.90,.74],p:1})}}}
    const up=st==4?fh:0;if(st==4&&S%3==2&&b.H<40&&nf>1){F.s(PT,tr,1,0,12);for(let k=0;k<=n;k++){const x=Math.min(L-.09,Math.max(.09,k*bw));F.box(x-.09,x+.09,up,b.H+.25,0,.5,7)}}
    if((st==7||st==3)&&rf&&b.H<40){F.s(PT,R(7,7)<.5?st==7?ac:mx(tr,ac,.8):st==7?wc:tr,1,0,15);for(let k=0;k<=n;k++){const x=Math.min(L-.17,Math.max(.17,k*bw));F.box(x-.17,x+.17,b.lo,b.H-.02,0,.16,7)}}
    if(st==2&&(rf==1||rf==2)){F.s(PT,tr,1,0,25);for(let k=0;k<=n;k+=2){const x=Math.min(L-.08,Math.max(.08,k*bw));F.box(x-.08,x+.08,b.lo,b.H-.05,0,rf==1?.55:.12,7)}}
    // rainwater pipes with a swan neck, meter box
    if(st!=6&&L>3.4){F.s(PT,R(4,4)<.5?[.90,.90,.87]:mx(wc,[.6,.6,.6],.35));const P=st>2&&L>16?[.42,L/2+.3,L-.52]:[L-.34];for(const x of P){F.box(x,x+.1,b.lo,b.H-.35,.03,.13,7);F.box(x-.05,x+.15,b.H-.38,b.H-.12,0,.2,31)}}
    if(st<3&&rf==1){F.s(PT,[.62,.65,.64]);F.box(.12,.4,1.35,1.82,0,.16,31);F.box(.24,.27,1.82,b.H-.4,0,.03,7)}
    if(st<4&&rf==(R(5,1)<.5?1:0)&&R(5,2)<.62){const x=L*.78,y=b.H-.75;F.s(PT,[.55,.56,.56]);F.box(x-.02,x+.02,y-.3,y,0,.42,15);F.s(PT,[.86,.87,.87]);const c0=[x,y+.02,.42],P=[0,1,2,3,4,5,6,7].map(j=>{const a=j*Math.PI/4;return[x+Math.cos(a)*.36,y+.05+Math.sin(a)*.34,.56+Math.sin(a)*.14]});for(let j=0;j<8;j+=2){F.q(c0,P[j],P[j+1],P[(j+2)%8],[0,-.35,.93]);F.q(P[(j+2)%8],P[j+1],P[j],c0,[0,.35,-.93])}}
    yield;
    if(i==b.front&&st<3)yard(F,b,e,o,{S,R,wc,ac,tr,n,bw,two,sdB})}
  eaves(F,b,wc,tr,R);yield}
const RSH=RT+13; // 32: ribbed sheet for awnings and car porches
const fr=x=>x-Math.floor(x);
const lean=(F,a,q,y,z,w,l)=>{const N=[0,w/l,(y-z)/l];F.q([a,z,w],[q,z,w],[q,y,0],[a,y,0],N,[a,0,q,0,q,l,a,l]);F.ao=.7;F.q([q,z,w],[a,z,w],[a,y,0],[q,y,0],N.map(v=>-v),[q,0,a,0,a,l,q,l]);F.ao=1;F.q([a,z-.12,w],[q,z-.12,w],[q,z,w],[a,z,w],[0,0,1],[0,0,.05,0,.05,.1,0,.1])};
// soffit, fascia board and gutter around a pitched roof
function eaves(F,b,wc,tr,R){const r=b.rf;if(!r)return;const P=(u,v,y)=>[u*r.sx-v*r.sz,y,u*r.sz+v*r.sx],{u0,u1,v0,v1,ye:y}=r,N=(a,c)=>[a*r.sx-c*r.sz,0,a*r.sz+c*r.sx],h=.2;F.at(0,0,0,0,1,0).s(15,[.90,.90,.86],.62);const n=[0,-1,0];
  const Q=(a,c,d,e,n)=>{const s=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],t=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],k=(s[1]*t[2]-s[2]*t[1])*n[0]+(s[2]*t[0]-s[0]*t[2])*n[1]+(s[0]*t[1]-s[1]*t[0])*n[2];const T=[0,0,1,0,1,.2,0,.2];k>0?F.q(a,c,d,e,n,T):F.q(c,a,e,d,n,T)};
  Q(P(u0,v0,y-.02),P(u1,v0,y-.02),P(u1,v1,y-.02),P(u0,v1,y-.02),n);const fc=R(2,2)<.6?WHITE:R(2,2)<.8?[.42,.28,.19]:accCol(b),S=[[[u0,v1],[u1,v1],[0,1]],[[u0,v0],[u1,v0],[0,-1]],[[u1,v0],[u1,v1],[1,0]],[[u0,v0],[u0,v1],[-1,0]]];
  S.forEach(([a,c,d],i)=>{const m=N(...d);F.s(PT,fc);if(i<2||r.hip)Q(P(...a,y-h),P(...c,y-h),P(...c,y+.03),P(...a,y+.03),m);if(i<2||r.hip){const g=.13,A=[a[0]+d[0]*g,a[1]+d[1]*g],C=[c[0]+d[0]*g,c[1]+d[1]*g];F.s(PT,[.80,.81,.80]);Q(P(...A,y-.12),P(...C,y-.12),P(...C,y+.02),P(...A,y+.02),m);Q(P(...a,y-.12),P(...c,y-.12),P(...C,y-.12),P(...A,y-.12),n);F.s(PT,[.45,.46,.46]);Q(P(...a,y),P(...c,y),P(...C,y),P(...A,y),[0,1,0])}
    else{const e=(r.v0+r.v1)/2,K=(v,q)=>P(a[0],v,q);F.s(PT,fc);for(const[v,w]of[[v0,1],[v1,-1]])Q(K(v,y-h),K(e,r.yr-h),K(e,r.yr+.03),K(v,y+.03),m)}})}
// car porch, drive, fence and gate in front of a house or of every unit of a terrace. b.yd is the free depth towards the street (prep in world.js)
function yard(F,b,e,o,C){const{S,R,wc,ac,tr,n,bw,two}=C,L=e.L,g=(u,w)=>H(e.x+u*e.nz+w*e.nx,e.z-u*e.nx+w*e.nz)+.06-b.y;let D=b.yd||0;const out=(u,w)=>{const x=e.x+u*e.nz+w*e.nx,z=e.z-u*e.nx+w*e.nz;return o.near.some(q=>q!==b&&o.pip(q.p,x,z))};
  if(D)for(const w of[D,D*.55])for(const t of[0,.25,.5,.75,1])if(out(t*L,w+.3)){D=w<D?0:Math.min(D,D*.55+.01);break}
  const terr=b.st==2,U=terr?Math.max(1,Math.round(n/2)):1;b.fence=[];const seg=(u,w,q,z)=>b.fence.push([e.x+u*e.nz+w*e.nx,e.z-u*e.nx+w*e.nz,e.x+q*e.nz+z*e.nx,e.z-q*e.nx+z*e.nz]);
  for(let k=0;k<U;k++){const u0=terr?k*2*bw:0,u1=terr?Math.min(L,u0+2*bw):L,r=j=>ih(k*5+j,j*3+1,S),w=u1-u0,dx=Math.min(u1-1.8,Math.max(u0+1.8,terr?u0+bw*1.0:(Math.floor(n/2)+.5)*bw)),A=terr?mx(ac,[.9,.88,.84],r(9)*.5):ac,pd=Math.min(D?D-.7:2,4.7),pw=Math.min(w-(terr?.3:.1),6.2)/2,cx=Math.min(u1-pw,Math.max(u0+pw,dx)),lim=b.H<4.2?b.H-.45:3.05,t=terr?R(3,1):r(1);if(w<3)continue;
    if(pd>1.4){const a=cx-pw,q=cx+pw,hi=lim-.02,post=(x,z,s,c,top)=>{F.s(PT,c,1,0,30);const y=g(x,z)-.4;F.box(x-s,x+s,y,top,z-s,z+s,39)};
      if(t<.36){F.s(PT,tr,1,0,25);F.box(a,q,hi-.18,hi,0,pd,31);F.s(PT,wc,1,0,20);F.box(a,q,hi,hi+.32,pd-.12,pd,59);F.box(a,a+.12,hi,hi+.32,0,pd-.12,14);F.box(q-.12,q,hi,hi+.32,0,pd-.12,14);for(const x of[a+.18,q-.18])post(x,pd-.3,.14,tr,hi-.18)}
      else if(t<.72){const z=hi-.42,l=Math.hypot(pd,.42);F.s(RSH,[[.86,.88,.88],[.30,.48,.62],[.36,.55,.42],[.62,.28,.22]][r(2)*4|0]);lean(F,a,q,hi,z,pd,l);F.s(PT,[.82,.83,.83]);F.box(a,q,z-.2,z-.08,pd-.12,pd-.02,59);for(const x of[a+.08,q-.08]){F.box(x-.04,x+.04,g(x,pd)-.3,z-.1,pd-.12,pd-.04,39);F.box(x-.025,x+.025,hi-.14,hi-.06,.0,.1,7)}}
      else{const z=2.45,y=Math.min(b.H-.25,z+pd*.36),l=Math.hypot(pd+.4,y-z),N=[0,(pd+.4)/l,(y-z)/l],e2=pd+.4;F.s(RT,[.6,.4,.3]);F.q([a-.2,z,e2],[q+.2,z,e2],[q+.2,y,0],[a-.2,y,0],N,[0,0,q-a+.4,0,q-a+.4,l,0,l]);F.s(PT,[.9,.9,.86],.6);F.q([q+.2,z-.05,e2],[a-.2,z-.05,e2],[a-.2,y-.06,0],[q+.2,y-.06,0],[0,-N[1],-N[2]],[0,0,q-a,0,q-a,l,0,l]);F.s(PT,WHITE);F.box(a-.2,q+.2,z-.16,z+.02,e2-.03,e2,17);F.s(PT,tr,1,0,20);F.box(a,q,z-.2,z+.08,pd-.35,pd-.1,51);
        for(const x of[a+.16,q-.16])post(x,pd-.22,.15,tr,z-.15)}
      // tiled porch floor, drive to the gate
      const F0=(a,q,w0,w1,k,c,sd)=>{const s=F.sd;F.sd=sd;F.s(k,c,1,0,30);F.q([a,g(a,w1)+.02,w1],[q,g(q,w1)+.02,w1],[q,g(q,w0)+.02,w0],[a,g(a,w0)+.02,w0],[0,1,0]);F.sd=s};F0(a,q,0,pd,TL,WHITE,[60,120,175,225][r(3)*4|0]);if(D)F0(dx-1.7,dx+1.7,pd,D+.9,17,[.70,.69,.66],0)}
    if(!D)continue;
    // fence: low wall with steel on top, piers, a sliding gate left half open so people can walk in
    const hb=[.55,.95,1.25][r(4)*3|0],ht=1.55,g0=dx-1.7,g1=dx+1.7,wl=mx(wc,[.9,.9,.88],r(5)<.5?0:.7),pat=(r(6)*3|0),gc=r(7)<.45?[.30,.29,.28]:r(7)<.75?[.90,.90,.88]:mx(A,[.3,.3,.3],.2),pier=(x,z,h)=>{F.s(PT,wl,1,0,35);const y=g(x,z);F.box(x-.15,x+.15,y-.5,y+h,z-.15,z+.15,47);F.s(PT,tr,1,0,30);F.box(x-.19,x+.19,y+h,y+h+.08,z-.19,z+.19,63)};
    const run=(ua,wa,ub,wb)=>{const l=Math.hypot(ub-ua,wb-wa);if(l<.35)return;const y=Math.min(g(ua,wa),g(ub,wb)),Y=Math.max(g(ua,wa),g(ub,wb)),X=wa==wb;F.s(PT,wl,1,0,45);const c=X?[ua,ub,wa-.06,wa+.06]:[ua-.06,ua+.06,wa,wb];F.box(c[0],c[1],y-.5,Y+hb,c[2],c[3],X?41:14);if(!X)F.box(c[0],c[1],y-.5,Y+hb,c[2],c[3],1);if(hb>1.2){F.s(PT,tr,1,0,20);F.box(c[0]-.05,c[1]+.05,Y+hb,Y+hb+.07,c[2]-.05,c[3]+.05,X?57:30);if(X){F.s(8,mx(wl,[.95,.94,.9],.5),.9);F.q([ua+.15,Y+.72,wa+.065],[ub-.15,Y+.72,wa+.065],[ub-.15,Y+1.06,wa+.065],[ua+.15,Y+1.06,wa+.065],[0,0,1])}}if(hb<1.2){F.s(GRILL,gc,1,0,pat+(hb<.6?8:16));const q=X?[[ua,Y+hb,wa],[ub,Y+hb,wa],[ub,Y+ht,wa],[ua,Y+ht,wa]]:[[ua,Y+hb,wb],[ua,Y+hb,wa],[ua,Y+ht,wa],[ua,Y+ht,wb]],T=[0,0,l,0,l,ht-hb,0,ht-hb];F.q(...q,X?[0,0,1]:[1,0,0],T);F.q(q[1],q[0],q[3],q[2],X?[0,0,-1]:[-1,0,0],[l,0,0,0,0,ht-hb,l,ht-hb])}seg(ua,wa,ub,wb)};
    const a=u0+.08,q=u1-.08;if(g0>a+.3)run(a,D,g0,D);if(g1<q-.3)run(g1,D,q,D);if(!terr||k==0)run(a,.0,a,D);if(!terr||k==U-1)run(q,.0,q,D);else run(q,0,q,D);pier(Math.max(a,g0),D,1.75);pier(Math.min(q,g1),D,1.75);
    {const x0=Math.max(a,g0)+.15,x1=x0+(g1-g0)*.56,y=Math.max(g(x0,D),g(x1,D))+.06,h=1.55,z=D-.2,l=x1-x0,T=[0,0,l,0,l,h,0,h];F.s(GRILL,gc,1,0,4+pat);F.q([x0,y,z],[x1,y,z],[x1,y+h,z],[x0,y+h,z],[0,0,1],T);F.q([x1,y,z],[x0,y,z],[x0,y+h,z],[x1,y+h,z],[0,0,-1],[l,0,0,0,0,h,l,h]);seg(x0,z,x1,z)}
    if(r(8)<.6){F.s(PT,[[.70,.16,.12],[.18,.32,.50],[.80,.80,.78]][r(8)*5|0]);const x=Math.min(q,g1);F.box(x+.0,x+.02,1.0,1.02,D,D+.01,1);F.box(x-.12,x+.12,g(x,D)+1.05,g(x,D)+1.32,D+.15,D+.27,31)}}
  if(!b.fence.length)b.fence=null}
