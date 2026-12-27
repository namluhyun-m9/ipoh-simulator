// Dam: checkers as it is played with bottle caps on Malaysian tables. No imports, so it also runs in node (rule tests: _dam-check.mjs).
// Rules (Malaysian/Singaporean checkers): lower left square dark, 8 by 8 with 12 caps or 12 by 12 with 30. A man goes and takes forwards only. A cap on the far row
// gets a second cap: it flies any distance, and lands where it likes behind what it took. Taking is a duty, and the longest chain is the one to take; what was taken leaves
// the board only when the chain is over, and nothing is jumped twice. Whoever does not take loses the cap that should have: the other one picks it up ("dam!") and then moves.
// Who cannot move has lost.
// Squares: a frame of 9 round the board, row r and column c are at (r+1)*W+c+1. Side 1 starts at the bottom and goes up, side -1 comes down. 1 man, 2 flying cap.
const sgn=v=>v>0?1:v<0?-1:0;
export const RULES={dam:{n:8,rows:3},big:{n:12,rows:5},world:{n:10,rows:4,back:1},english:{n:8,rows:3,step:1,any:1}};
export class Dam{
  constructor(r='dam'){const R=typeof r=='string'?RULES[r]:r;this.R=R;const n=this.n=R.n,W=this.W=n+2;this.D=[-W-1,-W+1,W-1,W+1];this.b=new Int8Array(W*W).fill(9);this.sq=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y+1)*W+x+1,dark=(x+y+n)%2==1;this.b[i]=dark?y<R.rows?-1:y>=n-R.rows?1:0:9;if(dark)this.sq.push(i)}this.side=1;this.owe=[];this.log=[];this.calm=0;this.seen={}}
  at(x,y){return(y+1)*this.W+x+1}xy(i){return[i%this.W-1,(i/this.W|0)-1]}far(s,i){const y=(i/this.W|0)-1;return s>0?y==0:y==this.n-1}
  // every chain of the cap on i: path of landings, caps taken. all=1 also gives chains that stop too early
  chains(i,out,all){const{b,D,R}=this,v=b[i],s=sgn(v),fly=(v==2||v==-2)&&!R.step,took=[],path=[i];b[i]=0;let ends=0;const go=(p,last)=>{let on=false;for(let k=0;k<4;k++){const d=D[k];if(v==s&&!R.back&&(s>0?d>0:d<0))continue;let q=p+d;if(fly)while(b[q]==0)q+=d;const t=b[q];if(t==9||t==0||sgn(t)!=-s||took.includes(q))continue;let l=q+d;if(b[l]!=0)continue;
        on=true;took.push(q);do{path.push(l);go(l,q);path.pop();l+=d}while(fly&&b[l]==0);took.pop()}
      if(took.length&&(!on||all))out.push({from:i,to:p,path:path.slice(),took:took.slice(),open:on?1:0})};go(i);b[i]=v;return out}
  steps(i,out){const{b,D,R}=this,v=b[i],s=sgn(v),fly=(v==2||v==-2)&&!R.step;for(let k=0;k<4;k++){const d=D[k];if(v==s&&(s>0?d>0:d<0))continue;let q=i+d;while(b[q]==0){out.push({from:i,to:q,path:[i,q],took:[]});if(!fly)break;q+=d}}return out}
  // the moves the rules ask for
  moves(s=this.side){const C=[],b=this.b;for(const i of this.sq)if(sgn(b[i])==s)this.chains(i,C);if(C.length){if(this.R.any)return C;let m=0;for(const c of C)if(c.took.length>m)m=c.took.length;return C.filter(c=>c.took.length==m)}for(const i of this.sq)if(sgn(b[i])==s)this.steps(i,C);return C}
  // everything a hand could do, the forgetful things too
  loose(s=this.side){const C=[];for(const i of this.sq)if(sgn(this.b[i])==s){this.chains(i,C,1);this.steps(i,C)}return C}
  play(m){const s=this.side,best=this.moves(s),n=best[0]?.took.length||0;this.owe=[];if(m.took.length<n){this.owe=m.took.length?[m.to]:[...new Set(best.map(c=>c.from==m.from?m.to:c.from))]}
    const v=this.b[m.from];this.b[m.from]=0;for(const q of m.took)this.b[q]=0;const up=v==s&&this.far(s,m.to);this.b[m.to]=up?2*s:v;m.up=up;this.calm=m.took.length||v==s?0:this.calm+1;this.side=-s;const k=this.key();this.seen[k]=(this.seen[k]||0)+1;this.log.push(m);return m}
  // the penalty: only the one whose turn it is now, only before moving
  huff(i){if(!this.owe.includes(i))return false;this.b[i]=0;this.owe=[];this.calm=0;return true}
  key(){return this.b.join('')+this.side}
  count(s){let m=0,k=0;for(const i of this.sq){const v=this.b[i];if(v==s)m++;else if(v==2*s)k++}return[m,k]}
  // 1 or -1 the winner, 0 a draw (same picture three times, or twenty moves each with flying caps only), null go on
  over(){if(!this.moves().length)return-this.side;if(this.calm>=40||Object.values(this.seen).some(n=>n>2))return 0;return null}
  copy(){const c=Object.create(Dam.prototype);Object.assign(c,this);c.b=this.b.slice();c.log=[];c.seen={...this.seen};c.owe=this.owe.slice();return c}
  // ---------- thinking ----------
  worth(s){const{b,n,W}=this;let e=0,mine=0,his=0;for(const i of this.sq){const v=b[i];if(!v)continue;const t=sgn(v),y=(i/W|0)-1,x=i%W-1,up=t>0?n-1-y:y;let w;if(v==t){w=100+up*3+(up==0&&(x&2)?9:0)-(x==0||x==n-1?3:0);if(up>=n-3){const d1=i-t*W-1,d2=i-t*W+1;if(b[d1]==0||b[d2]==0)w+=14*(up-n+4)}}else w=330+(x==y||x+y==n-1?6:0);e+=t*w;t==s?mine++:his++}
    e*=s;return e+(mine-his)*60/(mine+his)*2}
  *search(L,rnd=Math.random){const me=this.side,root=this.moves();if(root.length<2)return root[0]||null;for(const m of root)m.j=(rnd()-.5)*2*L.noise;let nodes=0,stop=false,best=root[0];const b=this.b,G=this;const kill=[];
    const doit=(m,s)=>{const v=b[m.from];b[m.from]=0;m.was=m.took.map(q=>{const w=b[q];b[q]=0;return w});b[m.to]=v==s&&G.far(s,m.to)?2*s:v;return v},undo=(m,v)=>{b[m.to]=0;m.took.forEach((q,i)=>b[q]=m.was[i]);b[m.from]=v};
    const ab=function*(s,d,lo,hi,ply){if(++nodes%600==0)yield nodes;if(nodes>L.nodes){stop=true;return 0}const M=G.moves(s);if(!M.length)return-9000+ply;if(d<=0&&(!M[0].took.length||ply>24))return G.worth(s);const k=kill[ply];if(k&&!M[0].took.length){const i=M.findIndex(m=>m.from==k[0]&&m.to==k[1]);if(i>0)M.unshift(M.splice(i,1)[0])}
      let top=-1e5;for(const m of M){const v=doit(m,s),e=-(yield*ab(-s,M[0].took.length||M.length==1?d:d-1,-hi,-lo,ply+1));undo(m,v);if(stop)return 0;if(e>top){top=e;if(e>lo){lo=e;if(lo>=hi){kill[ply]=[m.from,m.to];break}}}}return top};
    for(let d=1;d<=L.depth&&!stop;d++){let lo=-1e5,top=null;for(const m of root){const v=doit(m,me);const k=G.b.join('')+-me,rep=(G.seen[k]||0)>1;let e=-(yield*ab(-me,d-1,-1e5,-(lo-m.j)+1,1));undo(m,v);if(stop)break;if(rep)e=0;e+=m.j;m.e=e;if(e>lo){lo=e;top=m}}if(top&&!stop)best=top;else if(stop&&top&&top===root[0])best=top;if(stop)break;root.sort((a,b)=>b.e-a.e);if(root[0].e>8000)break}
    this.nodes=nodes;return best}
  // what a person does: {move} and before it perhaps {huff:square}. blind: how often a duty is overlooked, his own or yours
  *think(L,rnd=Math.random){const r={huff:null,move:null};if(this.owe.length&&rnd()>=(L.blind||0)){let w=-1;for(const i of this.owe){const v=Math.abs(this.b[i]);if(v>w){w=v;r.huff=i}}this.huff(r.huff)}
    if(!this.moves().length)return r;if(L.blind&&rnd()<L.blind){const M=this.moves();if(M[0].took.length){const l=[];for(const i of this.sq)if(sgn(this.b[i])==this.side)this.steps(i,l);if(l.length){r.move=l[rnd()*l.length|0];r.slip=1;return r}}}
    r.move=yield*this.search(L,rnd);return r}
}
export const LEVEL={easy:{depth:1,nodes:4000,noise:45,blind:.3},mid:{depth:3,nodes:30000,noise:14,blind:.03},hard:{depth:16,nodes:26000,noise:1.5,blind:0}};
export const now=g=>{for(;;){const r=g.next();if(r.done)return r.value}};
