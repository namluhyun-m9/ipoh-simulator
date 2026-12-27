// The lake at Gunung Lang: its shore from the map, how far a point is from it, and the ground round it.
// The height map has one point per 80 m, so the lake came out as a slope. world.js levels it with GROUND, karst.js lets the cliffs start at the water.
const S=[60,-97.6,54.3,-91.3,32.6,-84.7,29.5,-75.1,22,-66.2,11.4,-59.6,-13.4,-50.2,-24.8,-49.3,-35.9,-44.8,-37.5,-39.2,-28.1,-33.8,-24.8,-25.6,-28.1,-18.3,-31.6,-0.7,-43.2,17.1,-47,29.1,-39.7,38.4,-26.7,50.2,-21.5,58.6,-20.1,72.5,-32.4,84.2,-41.1,89.8,-46,100.9,-41.1,116.8,-46.3,135.8,-60.2,151.5,-75.6,166.1,-77.2,169.8,-75.1,174.5,-47.9,188.9,-43.5,192.6,-40.8,193,-30.8,190.1,-25,189.5,-19.5,192.3,-8.2,192.7,-2.4,194.9,25.9,233.1,31.1,234.8,36.6,233.5,56.7,216.5,69.7,207.3,77.9,202.7,80.6,201.4,91.4,201.5,103.1,199.4,112.1,195.6,113.5,193.6,112.1,187.1,116.2,179,116,175.1,113.4,159.6,109.6,155.1,111.4,145.9,104.8,145.5,104.7,134.5,111.6,134.5,115.2,119,113.9,112.4,126.4,76.7,134,66.4,134.2,57.7,123.8,23.9,125.7,12.4,133.2,7.7,142.5,6.3,164.7,9.8,184.5,15.4,202,17.1,219.7,10.8,231.3,3,247.8,-17.4,250.2,-21.6,247.8,-29.1,237.4,-37.8,220.6,-42.8,215.6,-48.3,205.9,-68.5,187.7,-97,185.3,-95.3,181.2,-101.1,137.9,-72.7,128.7,-65.8,119,-66.4,114.1,-69.6,108.3,-74.4,106.4,-82.8,103.5,-86.3,97.1,-91.5,87.3,-95.1];
export const SHORE=[];for(let i=0;i<S.length;i+=2)SHORE.push([1700+S[i],S[i+1]-3200]);
export const C=[1760,-3200],BED=56,WATER=60.1; // middle of the lake (a point of the height map), its bed there, the water level
const LOW=[[1600,-3280],[1600,-3200],[1600,-3120],[1600,-3040],[1600,-2960],[1680,-3280],[1680,-3200],[1680,-3120],[1680,-3040],[1680,-2960],[1760,-3360],[1760,-3280],[1760,-3040],[1760,-2960],[1840,-3360],[1840,-3280],[1840,-3200],[1840,-3120],[1840,-3040],[1840,-2960],[1920,-3360],[1920,-3280],[1920,-3200],[2000,-3280],[2000,-3200]];
export const level=t=>{const put=(x,z,h)=>{t.h[Math.round((z+t.r)/t.step)*t.n+Math.round((x+t.r)/t.step)]=h};for(const[x,z]of LOW)put(x,z,60);put(...C,BED);put(1760,-3120,57)};
// metres from the shore: more than 0 on land, less than 0 on the water. Far away it answers 99
const B=[1590,1990,-3330,-2930],G=4,N=101;let F=null;
export function exact(x,z){let m=1e9,c=false;for(let i=0,j=SHORE.length-1;i<SHORE.length;j=i++){const[a,b]=SHORE[i],[d,e]=SHORE[j],u=d-a,v=e-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),p=x-a-u*t,q=z-b-v*t;m=Math.min(m,p*p+q*q);if(b>z!=e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return Math.sqrt(m)*(c?-1:1)}
export function out(x,z){if(x<B[0]||x>=B[1]||z<B[2]||z>=B[3])return 99;if(!F){F=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)F[j*N+i]=exact(B[0]+i*G,B[2]+j*G)}
  const a=(x-B[0])/G,b=(z-B[2])/G,i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return(F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+N]*(1-u)+F[k+N+1]*u)*v}
// the west and north-west shore is bare limestone that goes straight into the water
export const cliff=(x,z)=>x<1752&&x>1470&&z>-3345&&z<-3012&&(x<1700||z<-3255)&&(x<1590||z<=-3325||out(x,z)>3);
// no rock on the lake, round the jetty and in the park at the south end
export const open=(x,z)=>out(x,z)<0||x>1756&&x<1985&&z>-3420&&z<-3238||x>1652&&x<1858&&z>-3009&&z<-2890||x>1800&&x<1858&&z>-3080&&z<-2990;
