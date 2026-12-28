// parade.cjs <game folder>: makes parade.html (Ipoh Parade by itself, js/parade.js) from index.html, so that the starter that watches over phones is written once. Run it after a change in index.html
const fs=require('fs'),D=(process.argv[2]||'.')+'/',f=fs.existsSync(D+'src.html')?'src.html':'index.html';let h=fs.readFileSync(D+f,'utf8');
const put=(a,b)=>{const n=h.length;h=h.replace(a,()=>b);if(h.length==n&&!h.includes(b))throw Error('parade.html: not found: '+a)};
put(/<title>.*?<\/title>/,'<title>Ipoh Parade</title>');put(/<meta name="claude:search"[^>]*>\n/,'');put('js/main.js"></script>','js/parade.js"></script>');put(/<link rel="preload" href="tex\/title\.webp"[^>]*>\n/,'');
put(/<div id="hud" hidden>[\s\S]*?\n<\/div>\n/,`<div id="hud" hidden>
  <div id="corner"><div id="spot"><b id="street"></b></div></div>
  <div id="low"><div id="prompt"></div></div>
  <nav id="bar" aria-label="Menu"><button id="bfloor">Floors <kbd>M</kbd></button><button id="bsnd">Sound off</button></nav>
</div>
`);
put('<button data-k="KeyF">Car</button>','');put(/<section id="start">[\s\S]*?<\/section>/,'<section id="start"><h1 style="width:min-content">Ipoh Parade</h1><p class="tag">Only the building, nobody in it. Walk around, floor by floor.</p><p id="load">Opening the doors…</p><div id="lb" role="progressbar" aria-label="Loading the mall" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><div id="sbtn" hidden><button id="new" class="go">Walk in</button><button id="cont" hidden>Continue</button></div><small>A fan-made copy of the mall, not run by it.</small></section>');
put('<div id="still" aria-hidden="true">','<div id="still" aria-hidden="true" style="background:#14110e">');
for(const[a,b]of[["'ipoh-run7'","'ipoh-run-p'"],["'ipoh-cap7'","'ipoh-cap-p'"],["read('ipoh-simulator-1')","null"],['Still building the city.','Still building the mall.']])put(a,b);
fs.writeFileSync(D+'parade.html',h);
