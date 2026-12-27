# Ipoh Simulator

A 3D life game set in Ipoh, Malaysia. Seven questions decide who you are; Ipoh gives you a job, a room and a story. Walk or drive through the city, go into shops, kopitiams and the mall, work and talk to people. The story runs for three months, and what you say on one day comes back on another.

Made with three.js. It draws with WebGPU and falls back to WebGL2 where WebGPU is missing.

## Play it on your computer

There is nothing to build. Start any small web server in this folder:

    python3 -m http.server 8000

Then open http://localhost:8000 in a current Chrome, Edge, Firefox or Safari.

- `?gl` at the end of the address forces WebGL2.
- `?lite=1` shows the phone version, `?lite=0` the full one.
- `?q=0`, `?q=1`, `?q=2` choose low, medium or high quality.

## What is where

| Folder | Content |
|---|---|
| `js/` | the game (`main.js` starts it) |
| `data/` | map of Ipoh, made from OpenStreetMap |
| `tex/`, `people/`, `fonts/` | pictures, people and the typeface |
| `tex_s/` | the same pictures at half size, for phones |
| `snd/` | music and sounds |
| `tex/art/` | posters, murals and window views, painted for this game with an image model |
| `lib/r188/` | three.js |
| `lib/jolt/` | Jolt Physics, for things you can knock over |

Sources and licences: `licences.txt`.
