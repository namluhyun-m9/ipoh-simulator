// The light of the mall as made beforehand by _light-bake.mjs (tex/mall/light*), back into lists of numbers for js/mallkit.js. Done by a helper (js/packwork.js): all it used for that goes with it.
export async function readLight(at,{VW,VH,VL,NF,LW,LH}){const get=async u=>{const r=await fetch(at+u);if(!r.ok)throw Error(u+' '+r.status);return r},{sig}=await(await get('.json')).json();
  // put(y, numbers, where the row starts) for every row. Read in strips: picture, sheet and numbers of the whole would be three times 32 MB
  const rows=async(n,put)=>{const m=await createImageBitmap(await(await get(`_${n}.webp`)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),W=m.width,H=128,c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true});x.globalCompositeOperation='copy';
    for(let y=0;y<m.height;y+=H){x.drawImage(m,0,-y);const h=Math.min(H,m.height-y),d=new Uint32Array(x.getImageData(0,0,W,h).data.buffer);for(let j=0;j<h;j++)put(y+j,d,j*W);if(y/H%4==3)await new Promise(r=>setTimeout(r))}m.close();c.width=c.height=1};
  const N=VW*VH*VL*NF,u1=new Uint32Array(N),u2=new Uint32Array(N),ul=new Uint32Array(LW*LH*NF).fill(0xff000000),S=VL*NF,AX=14,T3=Math.ceil(S/AX)*VH,
    tiles=(u,y,f)=>{const j=y%VH;for(let c=0,k=Math.floor(y/VH)*AX;c<AX&&k<S;c++,k++)f(u,(k*VH+j)*VW,c*VW)};
  await rows('s',(y,d,p)=>tiles(y<T3?u1:u2,y%T3,(u,o,q)=>{q+=p;for(let i=0;i<VW;i++)u[o++]|=(d[q++]&255)<<24}));
  for(const[n,u]of[['a',u1],['d',u2]])await rows(n,(y,d,p)=>tiles(u,y,(u,o,q)=>{q+=p;for(let i=0;i<VW;i++)u[o++]|=d[q++]&0xffffff}));
  await rows('f',(y,d,p)=>{const j=y%LH,c=8*Math.floor(y/LH);for(let k=0;k<NF;k++){let o=(k*LH+j)*LW,q=p+k*LW;for(let i=0;i<LW;i++)ul[o++]|=(d[q++]&255)<<c}});
  const B=u=>new Uint8Array(u.buffer);return{sig,ul:B(ul),u1:B(u1),u2:B(u2)}}
