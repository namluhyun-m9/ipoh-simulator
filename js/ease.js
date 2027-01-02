// Keeps the picture sharp and smooth on the device it runs on. Measures real frames in play and walks down a ladder: first the extra pixels of a fine screen, then people and cars, view, shadows.
// Less than one drawn pixel for each point of the screen looks blurred, so that comes last, and only while the game runs below 30 pictures a second.
// Inside and outside each keep their own step: a heavy street does not blur the mall.
// Nothing on the ladder builds a shader, except the last resort (one detail level), so a step is one changed picture and not a stop.
// step = [share of the pixels a side, thin: 1 nearer view and fewer things, 2 also no moving shadows, share of people and cars]
export const soft={least:0}; // the coarsest picture allowed, main.js sets it
export const LADDER=[[1,0,1],[.84,0,1],[.68,0,.85],[.68,1,.6],[.68,1,.45],[.68,2,.4],[.56,2,.4],[.46,2,.3]],SHARP=5; // up to SHARP the picture stays sharp
// pixels a side for each point of the screen; never under 1 on a fine screen, .85 on a plain one, until the last steps. best = what we would like, room = what the graphics chip should draw at most
export const ratioOf=(best,f,room=9)=>{const top=Math.min(best,room),one=Math.min(top>1.05?1:.85,top);return f>=.68?Math.max(one,top*f):Math.max(soft.least*one,one*f/.68)};/* a phone is held close: under .85 people see squares */
// o={at:first step on a new device, a number or (where)=>number, least: best step allowed from memory, max(): last step allowed now, q(): detail level now, best(): pixels a side at step 0, where(): 'in' or 'out', apply(step,i), lower(): one detail level less, false when there is none}. frame(ms) every frame, idle() when the time does not count
export function makeEase(o){const N=LADDER.length-1,KEY='ipoh-ease8',q=()=>o.q?.()??0,where=()=>o.where?.()||'out',old={};let wh=where();
  try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');if(m.q===q())for(const k of['in','out'])if(m[k]>=0)old[k]=Math.min(SHARP-1,Math.max(o.least||0,m[k]|0))}catch{} // the step this device needed last time
  const at=k=>typeof o.at=='function'?o.at(k):o.at||0,from=k=>old[k]??at(k),keep=()=>{old[wh]=i;try{localStorage.setItem(KEY,JSON.stringify({q:q(),...old}))}catch{}};
  let i=from(wh),buf=[],t=0,play=0,bad=0,good=0,ups=0,base=0,n=0,cap=false,since=99;const med=()=>{const l=buf.sort((a,b)=>a-b);return[l[l.length>>1],l[l.length*.9|0]-l[l.length*.1|0]]};
  // a step that changes nothing on this screen is passed over
  const same=(a,b)=>LADDER[a][1]==LADDER[b][1]&&LADDER[a][2]==LADDER[b][2]&&Math.abs(ratioOf(o.best?.()??1,LADDER[a][0])-ratioOf(o.best?.()??1,LADDER[b][0]))<.02,top=()=>Math.min(N,o.max?.()??N);
  const go=(k,slow)=>{const d=Math.sign(k-i),end=slow?top():Math.min(top(),SHARP);let j=Math.max(0,Math.min(i>end?i:end,k));while(d&&j!=i&&same(i,j)&&(d>0?j<end:j>0))j+=d;if(j==i||same(i,j)&&d>0)return false;i=j;good=bad=0;o.apply(LADDER[i],i);keep();return true};
  const move=()=>{const w=where();if(w==wh)return;old[wh]=i;wh=w;const j=from(w);buf.length=0;t=play=n=bad=good=base=0;if(j!=i){i=j;o.apply(LADDER[i],i)}};
  return{get step(){return i},set(k){i=Math.max(0,Math.min(N,k));o.apply(LADDER[i],i)},reset(){for(const k in old)delete old[k];i=at(wh);good=bad=ups=0;base=0;o.apply(LADDER[i],i);keep()},idle(){buf.length=0;t=0;move()},
    frame(ms){move();if(ms>400){buf.length=0;t=0;return}buf.push(ms);t+=ms;const first=play<10000;if(t<(first?1500:1000)||buf.length<8)return;play+=t;const[m,spread]=med();buf=[];t=0;n++;
      if(n==1&&first)return; // the first second after the door opens is still building
      since++;if(cap&&m<36)return;
      if(m>23.8){good=0;if(since<30)ups=9; // the last step up was one too many: stay below it
        if(!first&&++bad<2)return;
        // two steps changed nothing and every frame takes the same 33 ms: the device itself stops at 30 pictures a second (battery saver). Give the picture back
        if(base&&Math.abs(m-base.m)<1.5&&spread<4&&m>31.5&&m<35.5&&i-base.i>=2){cap=true;go(base.i);return}
        if(!base)base={m,i};const k=first?m>60?3:m>38?2:1:1;if(!go(i+k,m>36)&&m>36&&i>=top()&&o.lower()){i=2;base=0;o.apply(LADDER[i],i);keep()}}
      else{bad=0;base=0;if(m<17.9&&i>0&&ups<6&&++good>(i>SHARP?4:14)){good=0;ups++;since=0;go(i-1)}}}}}
