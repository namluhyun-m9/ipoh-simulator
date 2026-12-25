// Keeps the picture smooth on the device it runs on. Measures real frames in play and walks down a ladder: pixels, then shadows, people, cars and view, then the picture detail.
// Nothing on the ladder builds a shader, except the last resort (one detail level), so a step is one changed picture and not a stop.
// step = [share of the pixels a side, thin: 1 nearer view and fewer things, 2 also no moving shadows, share of people and cars]
export const LADDER=[[1,0,1],[.85,0,1],[.72,0,.8],[.72,1,.6],[.6,1,.5],[.6,2,.4],[.5,2,.3]];
// o={at:first step, max(): last step allowed now, q(): detail level now, apply(step,i), lower(): one detail level less, false when there is none, say?}. frame(ms) every frame, idle() when the time does not count
export function makeEase(o){let i=o.at||0; // the step this device needed last time
  const KEY='ipoh-ease',keep=()=>{try{localStorage.setItem(KEY,(o.q?.()??0)+':'+i)}catch{}};try{const[q,k]=(localStorage.getItem(KEY)||'').split(':');if(k&&+q==(o.q?.()??0))i=Math.max(i,Math.min(4,+k||0))}catch{}
  let buf=[],t=0,play=0,bad=0,good=0,ups=0,base=0,n=0,cap=false,since=99;const N=LADDER.length-1,med=()=>{const l=buf.sort((a,b)=>a-b);return[l[l.length>>1],l[l.length*.9|0]-l[l.length*.1|0]]};
  const go=k=>{const j=Math.max(0,Math.min(o.max?.()??N,k));if(j==i)return false;i=j;good=bad=0;o.apply(LADDER[i],i);keep();return true};
  return{get step(){return i},set(k){i=Math.max(0,Math.min(N,k));o.apply(LADDER[i],i)},reset(){i=0;good=bad=ups=0;base=0},idle(){buf.length=0;t=0},
    frame(ms){if(ms>400){buf.length=0;t=0;return}buf.push(ms);t+=ms;const first=play<10000;if(t<(first?1500:1000)||buf.length<8)return;play+=t;const[m,spread]=med();buf=[];t=0;n++;
      if(n==1&&first)return; // the first second after the door opens is still building
      since++;if(cap&&m<36)return;
      if(m>23.8){good=0;if(since<30)ups=9; // the last step up was one too many: stay below it
        if(!first&&++bad<2)return;
        // two steps changed nothing and every frame takes the same 33 ms: the device itself stops at 30 pictures a second (battery saver). Give the picture back
        if(base&&Math.abs(m-base.m)<1.5&&spread<4&&m>31.5&&m<35.5&&i-base.i>=2){cap=true;go(base.i);return}
        if(!base)base={m,i};const k=first?m>60?3:m>38?2:1:1;if(!go(i+k)&&m>32&&o.lower()){i=2;base=0;o.apply(LADDER[i],i);keep()}}
      else{bad=0;base=0;if(m<17.9&&i>0&&ups<6&&++good>14){good=0;ups++;since=0;go(i-1)}}}}}
