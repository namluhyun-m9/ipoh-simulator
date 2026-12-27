// Lanes that end on the side of a street. The map data left out the corner there, so 3 900 back lanes and car parks were joined to nothing and a line to a door behind the shops ended a street away.
// Nothing is changed in the map: these joins are only for finding a way. Imports nothing.
export function makeJoins({tiles,around,cellK,graph,vkey,TILE}){const seg=new Map(),end=new Map(),done=new Map(); // seg: road -> segment -> lane ends on it; end: place of a lane end -> the segments it touches
  // the streets round a square of 250 m as plain numbers, worked out once for all lane ends in it
  let memo=new Map();const flat=q=>{let l=memo.get(q);if(!l){l=[];for(const[o,i0,i1]of around(q,'r'))if(o.c<17)for(let j=i0;j<i1;j++){const e=o.p,a=e[2*j],b=e[2*j+1],c=e[2*j+2],d=e[2*j+3];l.push([a<c?a:c,a>c?a:c,b<d?b:d,b>d?b:d,o,j])}memo.set(q,l)}return l};
  function tile(k,t){for(const r of t.r){if(r.c>16)continue;const p=r.p,n=p.length/2;for(const i of[0,n-1]){const x=p[2*i],z=p[2*i+1],q=vkey(x,z);if(end.has(q)||(graph.get(q)?.length||0)>1)continue;let best=null,m=.35;
      for(const g of flat(cellK(x,z))){if(x<g[0]-.4||x>g[1]+.4||z<g[2]-.4||z>g[3]+.4||g[4]===r)continue;const o=g[4],j=g[5],e=o.p,a=e[2*j],b=e[2*j+1],u=e[2*j+2]-a,v=e[2*j+3]-b,l=u*u+v*v||1,s=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l)),w=Math.hypot(x-a-u*s,z-b-v*s);if(w<m){m=w;best=[o,j,s]}}
      if(!best)continue;const[o,j,s]=best;end.set(q,best);let g=seg.get(o);if(!g)seg.set(o,g=new Map());let l=g.get(j);if(!l)g.set(j,l=[]);l.push([r,i,s])}}}
  // squares of the map come one by one: a square is looked at again when a neighbour has arrived
  function fresh(){for(const[k,t]of tiles){if(!t)continue;const[a,b]=k.split(',').map(Number);let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(tiles.get((a+i)+','+(b+j)))n++;if(done.get(k)!==n){done.set(k,n);tile(k,t)}}memo=new Map()}
  const none=[];
  // from corner i of road r: [road, corner, the street gone along] for every place reached through such a join. A one-way street is only given the way it runs, unless any=true (on foot)
  function links(r,i,any){const p=r.p,q=vkey(p[2*i],p[2*i+1]);let o=none;const add=(...a)=>{if(o===none)o=[];o.push(a)};const E=end.get(q);
    if(E){const[s,j,t]=E,one=!any&&s.f&4;add(s,j+1,s);if(!one)add(s,j,s);for(const[a,b,u]of seg.get(s).get(j))if(u>t||!one&&u<t)add(a,b,s)}
    for(const[s,j]of graph.get(q)||none){const g=seg.get(s);if(!g)continue;const one=!any&&s.f&4;for(const[a,b]of g.get(j)||none)add(a,b,s);if(!one)for(const[a,b]of g.get(j-1)||none)add(a,b,s)}
    return o}
  return{fresh,links}}
