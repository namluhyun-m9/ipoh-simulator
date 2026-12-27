// The camera of a talk: two people, over each shoulder, a face when it matters, hands, the street when nobody speaks.
// It cuts on every second or third line, drifts slowly, stays on one side of the two (180 degrees) and only takes places it can see from.
// Pure maths on {x,y,z}; talk.js gives heads, hands and two questions: free(from,dir,m) metres to the next wall, sight(a,b) metres of free view.
const {sin,cos,min,max,abs,hypot,tan,PI}=Math,ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
const STRONG=/^(near|cold|laugh|shy|proud)$/;
export class Shots{
  constructor(){this.n=0;this.t=0;this.s=null;this.side=0;this.hist=[]}
  // W: {a,b heads of you and them, front:[x,z]|0 when both sit side by side, tall, block:[[x,z,r]..], free, sight}
  frame(k,W,p=0){const{a,b}=W,dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,sd=this.side||1,nx=W.front?W.front[0]:-uz*sd,nz=W.front?W.front[1]:ux*sd,me=/M$/.test(k),s=me?a:b,o=me?b:a,q=me?-1:1,fx=-ux*q,fz=-uz*q,near=k.replace(/[MP]$/,''),drift=(p-.5)*.16; // f: from the speaker to the listener
    let c,at,f=34;
    if(near=='two'||near=='wide'){const r=(near=='wide'?3.6:max(1.75,l*1.25+.75))*(W.tall?1.45:1)-.22*p,m=near=='wide'?.42:.1;at={x:(a.x+b.x)/2,y:(a.y+b.y)/2-(near=='wide'?.3:.2),z:(a.z+b.z)/2};c={x:at.x+nx*r-ux*(.55-drift*2),y:at.y+m+.12,z:at.z+nz*r-uz*(.55-drift*2)};f=near=='wide'?42:36}
    else if(near=='over'){const r=(W.front?.62:.74)-.12*p;c={x:o.x+(o.x-s.x)/l*r+nx*(.46+drift*.5),y:max(o.y,s.y)+.07,z:o.z+(o.z-s.z)/l*r+nz*(.46+drift*.5)};at={x:s.x-nx*.08,y:s.y-.09,z:s.z-nz*.08};f=32}
    else if(near=='face'){const r=1.12-.17*p;c=W.front?{x:s.x+nx*r+fx*r*.42,y:s.y+.02,z:s.z+nz*r+fz*r*.42}:{x:s.x+fx*min(r,l*.8)+nx*(.42+drift*.4),y:s.y+.02,z:s.z+fz*min(r,l*.8)+nz*(.42+drift*.4)};at={x:s.x,y:s.y-.055,z:s.z};f=W.tall?36:33}
    else if(near=='hand'){const h=W.hand||{x:(a.x+b.x)/2,y:min(a.y,b.y)-.55,z:(a.z+b.z)/2},r=.98-.1*p;at=h;c={x:h.x+nx*r-ux*(.34-drift),y:h.y+.3,z:h.z+nz*r-uz*(.34-drift)};f=34}
    else{const T=W.thing||b,X=T.x-(a.x+b.x)/2,Z=T.z-(a.z+b.z)/2,L=hypot(X,Z)||1,sx=-Z/L*sd,sz=X/L*sd,r=1.5-.15*p;c={x:(a.x+b.x)/2-X/L*r+sx*.75,y:max(a.y,b.y)+.16,z:(a.z+b.z)/2-Z/L*r+sz*.75};at={x:b.x+X/L*3,y:b.y-.02,z:b.z+Z/L*3};f=42} // 'thing': past their shoulder to what they point at
    return{c,at,f}}
  // how good a place is: 0 = something stands between, else the part of the way that is free
  clear(F,W){const{c,at}=F,d={x:c.x-at.x,y:c.y-at.y,z:c.z-at.z},l=hypot(d.x,d.y,d.z)||1;d.x/=l;d.y/=l;d.z/=l;
    for(const[x,z,r]of W.block||[]){const t=max(.25,min(l+.25,(x-at.x)*d.x+(z-at.z)*d.z));if(hypot(at.x+d.x*t-x,at.z+d.z*t-z)<r+.09)return 0}
    return min(1,min(W.free(at,d,l),W.sight?W.sight(at,c)+.02:l)/l)}
  // the side with the most room for all shots, once per talk
  choose(W){let b=1,m=-1;for(const s of W.front?[1]:[1,-1]){this.side=s;let v=0;for(const k of['two','overP','overM','faceP','faceM'])v+=this.clear(this.frame(k,W),W);v+=(W.like||0)*s*.25;if(v>m){m=v;b=s}}this.side=b;return m}
  cut(L,W){for(const k of L){const v=min(this.clear(this.frame(k,W),W),this.clear(this.frame(k,W,1),W));if(v>.93||v>.62&&/two|wide|over/.test(k)){this.k=k;this.s=v>.999?1:v>.93?v-.02:v-.06;this.t=0;this.n++;this.hist.push(k);if(this.hist.length>40)this.hist.shift();return k}}this.k='lean';this.t=0;return'lean'}
  // N: {say:'M'|'P'|'' who speaks, line: counts lines, g gesture, left seconds of the line, hush, calm, few (phones), len}
  want(N){const n=this.n,s=N.say||'P',o=s=='M'?'P':'M';
    if(N.hush)return['wide','two','hand','overP'];if(!n)return['two','overP','overM','faceP'];
    if(/^(give|take|show|hand)$/.test(N.g||''))return['hand','two',$c(["over",0],s)];if(N.g=='point')return['thing','overP','two'];
    if(N.calm)return n%3==2?['two',$c(["over",0],s)]:[$c(["over",0],s),'two'];if(STRONG.test(N.g||'')||N.deep)return[$c(["face",0],s),$c(["over",0],s),'two'];
    if(n%6==5)return['two',$c(["over",0],s),$c(["face",0],s)];if(n%4==3)return[$c(["face",0],s),$c(["over",0],s),'two'];return[$c(["over",0],s),$c(["face",0],s),'two',$c(["over",0],o)]}
  // one frame; gives {c,at,f} or null when only the player's own camera is possible
  step(dt,W,N){this.t+=dt;const hold=N.calm?6:N.few?3.8:2.1;let go=!this.n;
    // a new angle on every second or third line, not on every one; at once only when hands do something, when it goes quiet, or when one line is very long
    // the change waits for the other one to speak: a short question of yours is no reason to look at you during their answer
    if(N.line!==this.ln){this.ln=N.line;this.nl=(this.nl||0)+1;this.two=N.say==this.was;this.was=N.say}const hand=/^(give|take|show|hand|point)$/.test(N.g||'');
    if(!go&&this.t>hold&&(this.nl>=(N.say=='M'||this.two&&this.n%3==1?3:2)||hand&&this.nl&&!this.hd))go=1;
    if(!go&&!N.calm&&!N.few&&this.t>9&&N.left>2.5)go=2;if(!go&&N.hush!==this.hush&&this.t>.6)go=1;if(!go&&this.t>(N.calm?24:16))go=3;
    if(go){if(!this.side)this.choose(W);const L=go==2?[N.say=='M'?'faceP':'faceM','two']:go==3?['two','wide','overP','overM']:this.want(N);const K=L.filter(k=>k!=this.k);this.cut(K.length?K:L,W);this.nl=0;this.hd=hand;this.ln=N.line;this.hush=N.hush}
    if(this.k=='lean')return null;const F=this.frame(this.k,W,N.calm?0:ease(min(1,this.t/9)));if(this.s<1){for(const i of'xyz')F.c[i]=mix(F.at[i],F.c[i],this.s)}return F}
}
// room for the words below: turn the picture down until the faces stand in the free part, and step back a little when that part is small
export function above(F,cover){const k=1+max(0,cover-.42)*1.5,at=F.at,c={},d={};for(const i of'xyz')c[i]=at[i]+(F.c[i]-at[i])*k;const l=hypot(c.x-at.x,c.y-at.y,c.z-at.z),low=tan(F.f*PI/360)*l*cover;return{c,at:{x:at.x,y:at.y-low,z:at.z},f:F.f,d:l}}
// one person and nobody opposite (a call): the first free place that sees the face, always inside the walls. W: {h head, ry, free(o,d,m), sight(a,b), block[[x,z,r]]}
const ROUND=[.5,-.5,.85,-.85,.2,-.2,1.25,-1.25,1.7,-1.7,2.2,-2.2,2.7,-2.7];
export function solo(W){const h=W.h;let b=null,m=-9;for(const a of ROUND){const d={x:sin(W.ry+a)*.998,y:.06,z:cos(W.ry+a)*.998};let f=W.free(h,d,2.05);if(f>.5)f=min(f,W.sight(h,{x:h.x+d.x*f,y:h.y+d.y*f,z:h.z+d.z*f})-.12);
    for(const[x,z,r]of W.block||[]){const u=x-h.x,v=z-h.z,t=u*d.x+v*d.z;if(t>.1&&t<f+r&&hypot(u-d.x*t,v-d.z*t)<r)f=min(f,t-r-.1)}
    const s=min(f,1.9)-abs(a)*.16;if(f>.55&&s>m){m=s;b={c:{x:h.x+d.x*min(f,1.9),y:h.y+d.y*min(f,1.9),z:h.z+d.z*min(f,1.9)},at:{x:h.x,y:h.y-.1,z:h.z},f:f<1?54:42}}}
  return b}
