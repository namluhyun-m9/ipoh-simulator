// How a pet lives: needs that rise and fall, a nature fixed by its seed, a memory of its person. No pictures and no imports here, so that a test can run months of it (S/tools/animallife_pet.mjs).
// Nothing is on a timetable: every minute each thing it could do gets a score = need x how well a place serves it - distance; the best wins, with some patience.
const {sin,cos,exp,abs,min,max,hypot,sqrt,floor,PI}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),fr=x=>x-floor(x),H=(a,b)=>fr(sin(a*127.1+b*311.7)*43758.5453);
export const hash=H;
// five sides of a nature, -1..1: bold - shy, lively - lazy, friendly - wary, greedy - picky, noisy - quiet
export const SIDES=['bold','lively','friendly','greedy','noisy'];
export function nature(seed){const n={};SIDES.forEach((k,i)=>{const v=H(seed*.731+3.17,i*7.77+1.3)*2-1;n[k]=Math.sign(v)*Math.pow(abs(v),.7)});return n}
const SAY={bold:['Nothing frightens {him}. {He} walks up to the vacuum cleaner.','Shy. {He} looks from the back first. Give {him} a week, don’t grab.'],lively:['Lively. Tired is something other animals are.','Lazy, I won’t lie to you. {He} has one speed, and it is lying down.'],friendly:['{He} loves people. Sits on your foot and stays there.','Careful with people. {He} likes you in the same room, not in the same chair.'],greedy:['Eats everything, and then yours. Close the biscuit tin.','Picky with food. {He} smells it, and looks at you like you cooked it.'],noisy:['Talks all day. If your neighbour works nights, think first.','You will hardly hear {him}.']};
export const WORD={bold:['bold','shy'],lively:['lively','lazy'],friendly:['friendly','wary'],greedy:['greedy','picky'],noisy:['noisy','quiet']};
const he=(t,f)=>$r(t,'replace',/\{(\w+)\}/g,(m,w)=>f?{He:'She',he:'she',him:'her',his:'her'}[w]:w);
export const female=seed=>H(seed,55)>.5;
// what an honest owner says, the strongest sides first; and three words for a card
export const strongest=n=>[...SIDES].sort((a,b)=>abs(n[b])-abs(n[a]));
export const honest=(seed,k=3)=>{const n=nature(seed);return strongest(n).slice(0,k).map(s=>he(SAY[s][n[s]>0?0:1],female(seed)))};
export const words=(seed,k=3)=>{const n=nature(seed);return $j(strongest(n).slice(0,k).map(s=>WORD[s][n[s]>0?0:1]),', ')};
export const pron=(seed,w)=>he('{'+w+'}',female(seed));
// how near it lets a stranger come, metres; and how long it looks before it moves, seconds
export const keeps=(n,kind='cat')=>cl((kind=='cat'?1.5:1.25)-.85*n.bold-.55*n.friendly,.15,3.4);
export const looks=n=>cl(1.6-1.1*n.bold-.5*n.friendly,.2,4);
// ---------- the world as an animal feels it ----------
// light 0..1; half light is when cicak, moths and mice move, and that wakes a cat
export const light=(h,rise=7.1,set=19.2)=>cl(.5+(h<13?h-rise:set-h)/1.7);
export const half=h=>{const l=light(h);return 4*l*(1-l)};
export const warm=(h,rain=0)=>24.5+8*exp(-(((h-13.8)/4.1)**2))-4*rain;
const RESTS=/lie|sleep|loaf|side|cool|rest/;
export const kindOf=a=>RESTS.test(a)?'lie':/groom|scratch/.test(a)?'groom':a=='sit'||a=='beg'?'sit':a=='walk'||a=='creep'?'walk':'stand';
// places: {id,x,z,soft,cool,hide,high,view}: how well it serves, 0..1. Ids door, bowl, bed, table, cool, window are used by name.
export class Mind{
  constructor(kind,seed,mem){this.kind=kind;this.cat=kind=='cat';this.seed=seed;this.n=nature(seed);this.x=0;this.z=0;this.act='sit';this.opt='sit';this.t0=0;this.i=1;
    // memory, saved: ret = hour it learned to expect you, sure = how well, bond = what it thinks of you, spot = where it liked to lie
    this.m=mem||{};const m=this.m;m.ret??=18;m.sure??=0;m.bond??=.35;m.spot??={};m.need??={tired:.4,itch:.3,cur:.3,hunger:.4,thirst:.3,heat:0,fear:0,love:.3};this.need=m.need;this.heard=0}
  r(){return H(this.seed+this.i++*.37,this.i%977)}
  // w: {h hour, rain 0..1, storm 0/1, home (you are in), up (you are awake), px,pz, food, water (in the bowls), places, real (metres walked a minute)}
  step(dm,w){const q=this.need,n=this.n,cat=this.cat,L=n.lively,tw=half(w.h),night=1-light(w.h),T=w.t??warm(w.h,w.rain),kind=kindOf(this.act),here=this.at,there=!this.go,m=this.m;
    const lying=kind=='lie',near=w.home&&hypot(w.px-this.x,w.pz-this.z)<1.6;
    if(lying)q.tired-=dm/(cat?92:88)*(1+.15*L)*(1+(1-w.up)*.1);else q.tired+=dm/(cat?148:78)*(1-.32*L)*(1.12-.62*tw*(cat?1:.2))*(cat?1:w.home&&w.up?.45:1.25)*(1+.5*cl((T-30)/3));
    if(kind=='groom')q.itch-=dm/6;else q.itch+=dm/(cat?112:1500)*(1+.5*q.heat);
    if(this.opt=='roam')q.cur-=dm/(cat?27:16);else q.cur+=dm/(cat?100:120)*(.32+(cat?2.6*tw:w.home&&w.up?1.1:.15))*(1+.45*L);
    q.hunger+=dm/620;q.thirst+=dm/420*(1+q.heat);
    q.heat+=dm/25*((T-28.4)/4-(there&&here?.cool||0)*.9-q.heat);
    q.fear+=w.storm?dm/3*cl(.95-.75*n.bold-q.fear):-dm/(18+10*n.bold)*(q.fear>0);
    if(w.home&&w.up)q.love+=near?-dm/30:dm/(cat?70:45)*(1+.7*n.friendly)*(.5+m.bond);else q.love+=dm/900;
    for(const k in q)q[k]=cl(q[k]);
    if(this.opt=='eat'&&there&&w.food){q.hunger-=dm/(7+3*n.greedy*-1);if(q.hunger<=.05+(n.greedy<0?.25*-n.greedy:0)){this.ate=1;this.t0=99}}
    if(this.opt=='drink'&&there&&w.water)q.thirst-=dm/2.2;
    for(const k in q)q[k]=cl(q[k]);
    // moving
    if(this.go){const d=hypot(this.go.x-this.x,this.go.z-this.z),s=(w.real||36)*dm*(this.opt=='hide'?3:1);if(w.body){if(w.arrived){this.at=this.go;this.go=null}}else if(d<=s){this.x=this.go.x;this.z=this.go.z;this.at=this.go;this.go=null}else{this.x+=(this.go.x-this.x)*s/d;this.z+=(this.go.z-this.z)*s/d}}
    this.t0+=dm;this.act=this.now(w,q,n,night);
    // an empty bowl is said more than once
    if(this.opt=='beg'&&there&&!w.food){this.ask=(this.ask??4)-dm;if(this.ask<0){this.ask=14-6*n.noisy;if(this.r()<.35+.3*n.noisy){this.heard++;this.call='beg'}}}if(this.t0<(this.opt=='roam'?1.5:3)&&!(q.fear>.35&&this.opt!='hide')&&this.t0<90)return this;
    // what it could do now
    const P=w.places,by=i=>P.find(p=>p.id==i),D=p=>hypot(p.x-this.x,p.z-this.z)*.025,you=w.home?{id:'you',x:w.px,z:w.pz,soft:.2,cool:.4,view:.4}:null;
    const rest=p=>p.id=='bowl'?-9:(p.soft||0)*(.25+.55*night)+(p.cool||0)*q.heat*2.1-(p.soft||0)*q.heat*1.3+(p.high||0)*(cat?.3+.15*n.bold:-9)+(p.hide||0)*(-.35*n.bold)*.6+(p.id=='you'?q.love*(.25+.45*n.friendly)+(cat?0:.35):0)+cl((m.spot[p.id]||0)/600)*.22-D(p)-(p.id=='door'?.25:0);
    const best=f=>{let b=null,v=-9;for(const p of you?[...P,you]:P){const s=f(p);if(s>v){v=s;b=p}}return b};
    const wait=!w.home&&m.sure>.05?exp(-(((w.h-m.ret+.25)/.55)**2))*m.sure*(cat?.62+.3*n.friendly:.95+.15*n.friendly):0,O=[];
    /* trust: after weeks it comes to you when it thunders, not under the table */O.push(['hide',q.fear*1.7,m.trust&&you?you:by('table')],['lie',(q.tired>.12?q.tired*.98:0)+(cat?0:.06)+.1*night,null],['groom',q.itch*.93,this.at],['roam',q.cur*.92,null],['wait',wait,by('door')]);
    const h2=max(0,q.hunger-(.42-.2*n.greedy));O.push(w.food?['eat',h2*2.4,by('bowl')]:['beg',h2*1.5*(w.home?1:.45),by('bowl')]);if(w.water)O.push(['drink',max(0,q.thirst-.5)*2,by('bowl')]);
    if(you&&w.up)O.push(['near',q.love*((cat?.6:.85)+.3*n.friendly)*(.6+.5*m.bond)+(w.low&&m.heart?.5:0),you]); /* low: you had a bad day; heart: it has learned to see that */O.push(['sit',cat?.4:.24,null]);
    for(const o of O)if(o[0]==this.opt)o[1]+=.3*exp(-this.t0/50)+(o[0]=='lie'&&q.tired>.1?.3:0)+(o[0]=='groom'&&q.itch>.08?.5:0)+(o[0]=='roam'&&q.cur>.1?.25:0);
    O.sort((a,b)=>b[1]-a[1]);const[k,,pl]=O[0];
    if(k!=this.opt||k=='roam'&&this.t0>2.5&&!this.go||this.t0>=99){if(this.opt=='lie'&&this.at)m.spot[this.at.id]=min(900,(m.spot[this.at.id]||0)*.96+this.t0);const was=this.opt;this.opt=k;this.t0=0;let to=pl;if(k=='lie')to=best(rest);else if(k=='roam'){const c=P.filter(p=>p!==this.at);this.hop=(this.hop||0)+1;to=this.r()<(cat?.32:.4)?c[floor(this.r()*c.length)]:this.at}else if(k=='sit')to=this.r()<.35?best(p=>(p.view||0)+(p.id=='you'?.4*n.friendly:0)-D(p)*3):this.at;
      this.go=to&&to!==this.at&&hypot(to.x-this.x,to.z-this.z)>(to.id=='you'?1:.05)?this.beside(to):null;if(!this.go&&to)this.at=to;this.pick=this.r();
      // the voice: with a reason
      const why=k=='beg'?.9:was=='eat'?.05:k=='near'?.35:k=='wait'?.25:k=='roam'&&night>.5?.18:.04;if(this.r()<why*(1+.85*n.noisy)*.7)this.heard++,this.call=k;this.act=this.now(w,q,n,night)}
    return this}
  // next to a person, not in them: a wary one sits further off
  beside(p){if(p.id!='you')return p;const a=this.r()*6.28,d=.55+.45*(1-this.n.friendly)*(1.2-this.m.bond);return{...p,x:p.x+sin(a)*d,z:p.z+cos(a)*d}}
  now(w,q,n,night){if(this.go)return this.opt=='roam'&&this.cat&&half(w.h)>.4?'creep':'walk';const c=this.cat,p=this.pick||.5;switch(this.opt){
    case'lie':return q.heat>.45?(c?'side':'cool'):this.t0<4?(c?'loaf':'lie'):q.tired>.3||night>.6?'sleep':c?(p<.4?'loaf':'side'):(p<.5?'rest':'side');
    case'hide':return c?'crouch':'cower';case'groom':return c?(p<.5?'groom':'groom2'):'scratch';case'eat':return n.greedy>.2&&!c?'gulp':'eat';case'drink':return'drink';case'beg':return c?'sit':'beg';
    case'roam':return this.t0<1?'look':p<.55?'sniff':p<.7&&c?'stretch':'look';case'wait':return c?'sit':'lie';case'near':return c?(p<.3+.3*n.friendly&&this.t0<1?'rub':this.m.bond>.62&&p>.6&&this.t0>1&&this.t0<4?'knead':p<.75?'sit':'loaf'):p<.5?'sit':'lie';default:return'sit'}}
  // ---- what people do to it
  // you come in at hour h: it learns when to expect you. Gives how the welcome is: seconds it takes, how near it comes, how loud
  back(h,gone){const m=this.m,n=this.n;if(gone>90){m.ret+=(h-m.ret)*(m.sure<.2?.8:abs(h-m.ret)>2.5?.35:.25);m.sure=cl(m.sure+(abs(h-m.ret)<1.5?.2:-.06))}
    const b=m.bond;return{wait:cl((this.cat?4:2.6)-.9*n.friendly-(this.cat?2.6:1.8)*b+(this.act=='sleep'?1.5:0)-(this.opt=='wait'?1:0),.3,7),dist:cl(1.1-.55*n.friendly-.9*b,.25,2),loud:cl(.45+.5*n.noisy)}}
  kind_(v){this.m.bond=cl(this.m.bond+v*(1-this.m.bond))} // stroked, fed, played with
  bad(v){this.m.bond=cl(this.m.bond-v*(.4+this.m.bond))} // forgotten, shouted at
  // hours that nobody watched: lived in steps of a minute
  skip(min_,world){const n=min(4320,floor(min_));for(let i=0;i<n;i++)this.step(1,world(i))}
}
