// Nothing forces the player. Whoever wants to tap on his shoulder (a call, a message that buzzes, somebody for the free chair, a story that starts by itself) asks here first.
// At most three times a day and 80 minutes apart, never at the wheel, in a taxi or at work, and whoever got a "no" is quiet for three days. What may not knock is still there: a message lies in the phone without a sound, a person stands where he stands.
// Pure, so _talk-lives.mjs lives with it. In the save: S.calm={d:day,n:how many today,at:minute of the last,no:{who:day},hush:day until which nobody speaks of the main story}
export const MOST=3,GAP=80,REST=3;
export class Calm{
  constructor(){this.get=()=>({});this.o={}}
  // get(): S.calm; o={now():minutes of the life, day(), held(): at the wheel, at work, in a talk}
  bind(get,o){this.get=get;this.o=o;return this}
  get s(){const s=this.get(),d=this.o.day?.()??0;s.no??={};if(s.d!==d){s.d=d;s.n=0;for(const k in s.no)if(d-s.no[k]>=REST||s.no[k]>d)delete s.no[k]}return s}
  rests(who,kind){const n=this.s.no,d=this.o.day?.()??0;return[who,kind&&'k:'+kind].some(k=>k&&n[k]!==undefined&&d-n[k]<REST)}
  may(who,kind){const s=this.s,t=this.o.now?.()??0;return!this.o.held?.()&&s.n<MOST&&!(s.at<=t&&t-s.at<GAP)&&!this.rests(who,kind)}
  took(){const s=this.s;s.n++;s.at=this.o.now?.()??0;return true}
  knock(who,kind){return this.may(who,kind)&&this.took()}
  // the player said no: to a person, or to a kind of thing ('table', 'tale')
  no(who,kind){const s=this.s,d=this.o.day?.()??0;if(who)s.no[who]=d;if(kind)s.no['k:'+kind]=d}
  // "Not yet" to the main story: three days without a word about it
  hush(){this.s.hush=(this.o.day?.()??0)+REST}
  get quiet(){return(this.s.hush||0)>(this.o.day?.()??0)}
}
export const calm=new Calm;
// what a "no" looks like among the quick answers of a message
export const isNo=t=>/^\W*(sorry|not today|not tonight|not now|not this|no\b|never\b|tomorrow, okay|see how|too busy|next sunday|half asleep|not a football|can.t now|i can.t|i.m too busy|maybe next|another time|i.m going to sleep|i don.t (watch|want|feel like))|\bnext time\W*$/i.test(t||'');
