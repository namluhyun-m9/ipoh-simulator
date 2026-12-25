// The cinema in Bangunan Seri Kinta, Jalan Sultan Idris Shah. Building outside: js/lm/cinema.js, rooms: js/sets/p_cinema.js, everything one can do: js/more/cinema.js
const c=Math.cos(2.8998),s=Math.sin(2.8998),at=(x,z)=>[757+x*c+z*s,-21-x*s+z*c];
export default [{id:'cinema',n:'Seri Kinta Cinema',at:[at(-14,33.5),at(-17,34),at(-11,34)],r:4.2,hours:[11,1.5],shut:'The shutters are down. First show is at eleven.',set:'cin_lobby',go:'Go into the cinema',kind:'play',x:'Five short films made in Ipoh. Popcorn, red carpet, one hall that still smells of 1986.'}];
