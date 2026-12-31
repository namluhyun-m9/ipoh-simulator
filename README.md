# Ipoh Simulator

A 3D life game set in Ipoh, Malaysia. Seven questions decide who you are; Ipoh gives you a job, a room and a story. Walk or drive through the city, go into shops, kopitiams and the mall, work and talk to people. A clear main story leads the way, mission by mission; ignore it and the city is still yours. It runs for three months, what you say on one day comes back on another, and afterwards you choose who you love, where you live and what you take with you.

中文：游戏有华语版。浏览器是中文的话会自动用华语，也可以在设置里切换语言。

Made with three.js. It draws with WebGPU and falls back to WebGL2 where WebGPU is missing.

## Play it on your computer

There is nothing to build. Start any small web server in this folder:

    python3 -m http.server 8000

Then open http://localhost:8000 in a current Chrome, Edge, Firefox or Safari.

- `?gl` at the end of the address forces WebGL2.
- `?lite=1` shows the phone version, `?lite=0` the full one.
- `?lang=zh` plays in Chinese, `?lang=en` in English. The language can also be changed on the title page and in the settings.
- `?q=0`, `?q=1`, `?q=2` choose low, medium or high quality.

## What is where

| Folder | Content |
|---|---|
| `js/` | the game (`main.js` starts it) |
| `data/` | map of Ipoh, made from OpenStreetMap |
| `tex/`, `people/`, `fonts/` | pictures, people and the typeface |
| `tex_s/` | the same pictures at half size, for phones |
| `tex_a/` | one picture that is smaller when it travels packed for the graphics card (ASTC). All others travel as small .webp; a phone packs them itself (`js/packer.js`, `tools/astc.c`) |
| `lang/zh.bin`, `*.glb` | the Chinese lines without their English, and models as gzip (`tools/squeeze.cjs`, `tools/zhpack.cjs`) |
| `snd/` | music and sounds |
| `lang/` | the Chinese words (`js/lang.js` puts them on the screen) |
| `tex/art/` | posters, murals and window views, painted for this game with an image model |
| `lib/r188/` | three.js |
| `lib/jolt/` | Jolt Physics, for things you can knock over |

Sources and licences: `licences.txt`.
