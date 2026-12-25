// Vehicles: how they look on screen, drive and make the traffic. Right-hand drive, traffic keeps left. Their shapes are in js/carshape.js.
// Vehicle space: +z forward, +x is the LEFT side, -x the RIGHT (driver) side, y = 0 is the road.
import * as T from 'three';
import {Fn, If, attribute, uniform, positionGeometry, float, vec2, vec3, vec4, mix, smoothstep, step, clamp as sat, fract, floor, dot, length, fwidth, select, frontFacing, texture, normalize, normalGeometry, modelWorldMatrixInverse, cameraPosition, positionLocal, transformNormalToView, atan as atanN, sin as sinN, cos as cosN, max as maxN} from 'three/tsl';
import * as W from './world.js';import {setBike, tip as tipOver} from './street.js';import {floorAt} from './floor.js';
import {at, clamp, lerp, smooth, wrap, K, SPEC, TWO, uvBox, model, wheel, places, driver, keep, has, parkedBike} from './carshape.js';export {parkedBike};

const {sin, cos, abs, min, max, hypot, sqrt, PI, atan2, tan, sign, random} = Math;
const NIGHT = uniform(0), WHITE = {tint: new T.Vector4(1, 1, 1, 0), wear: new T.Vector4(0, 0, .5, 0)}; // wear: dust, sun damage, a number of its own, spare
// one small repeating picture of dirt, made here: r soft blotches, g fine grain, b streaks that run down, a cloth folds
const DIRT = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), lay = (fx, fy, sd) => { const g = Array.from({length: fx * fy}, (_, i) => { const q = sin(i * 127.1 + sd * 311.7) * 43758.5453; return q - Math.floor(q); }); return (x, y) => { const a = x / N * fx, b = y / N * fy, i = a | 0, j = b | 0, u = a - i, v = b - j, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v), G = (p, q) => g[(q % fy) * fx + p % fx]; return lerp(lerp(G(i, j), G(i + 1, j), U), lerp(G(i, j + 1), G(i + 1, j + 1), U), V); }; };
  const A = [lay(5, 5, 1), lay(11, 11, 2), lay(26, 26, 3), lay(70, 70, 4)], B = [lay(128, 128, 5), lay(64, 64, 6)], C = [lay(48, 3, 7), lay(110, 6, 8)], D = [lay(9, 6, 9), lay(20, 9, 10)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = 4 * (y * N + x); d[k] = 255 * (A[0](x, y) * .4 + A[1](x, y) * .3 + A[2](x, y) * .2 + A[3](x, y) * .1); d[k + 1] = 255 * (B[0](x, y) * .6 + B[1](x, y) * .4); d[k + 2] = 255 * (C[0](x, y) * .55 + C[1](x, y) * .45); d[k + 3] = 255 * (D[0](x, y) * .6 + D[1](x, y) * .4); }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();
const lineN = (d, h) => { const w = maxN(fwidth(d), 1e-5); return sat(float(h).sub(d).div(w).add(.5), 0, 1).mul(sat(float(2 * h).div(w), 0, 1)); }; // a thin line that fades instead of crawling
// What the lacquer and the glass mirror: the sky comes from the environment map, the street from here. A row of shophouses 9 m to each side of the
// vehicle (its own space), lit shops below, windows above, sliding past as it drives. Returns colour and how much of the sky it hides.
const street = Fn(([p, r, way, k]) => {
  const res = vec4(0).toVar(), px = length(fwidth(r)).toVar(); If(k.greaterThan(.02), () => {
  const t = float(9.5).sub(p.x.mul(select(r.x.greaterThan(0), float(1), float(-1)))).div(maxN(r.x.abs(), .02)), y = p.y.add(r.y.mul(t)).toVar(), z = p.z.add(r.z.mul(t)).add(way).toVar(), far = smoothstep(30, 110, t).toVar(), foot = px.mul(t).toVar(), aw = sat(foot.mul(.35), 0, 1).toVar();
  const lot = floor(z.div(5.6)).toVar(), h1 = fract(sinN(lot.mul(127.1).add(select(r.x.greaterThan(0), float(0), float(31.7)))).mul(43758.5)).toVar(), h2 = fract(h1.mul(57.3)), u = fract(z.div(5.6)).toVar(), top = h1.mul(4.2).add(7.6).toVar(), e = foot.add(.12);
  const wall = one => smoothstep(0, e, y).mul(one.sub(smoothstep(top, top.add(e), y))), bay = fract(u.mul(3)).sub(.5).abs(), fl = fract(y.sub(3.9).div(3.2)), win = smoothstep(.36, .30, bay).mul(smoothstep(.18, .26, fl)).mul(smoothstep(.84, .76, fl)).mul(step(3.9, y)), shop = smoothstep(.47, .43, u.sub(.5).abs()).mul(smoothstep(.15, .4, y)).mul(smoothstep(3.1, 2.7, y));
  const lamp = step(.42, fract(h1.mul(91.7).add(floor(u.mul(3)).mul(.37)).add(floor(y.sub(3.9).div(3.2)).mul(.61)))), day = mix(vec3(.62, .56, .46), vec3(.44, .52, .55), h2).mul(h1.mul(.5).add(.5)).mul(win.mul(-.8).add(1)).mul(shop.mul(-.72).add(1)), goods = step(.10, fract(u.mul(9))).mul(step(.16, fract(y.mul(2.1)))).mul(fract(sinN(floor(u.mul(9)).mul(12.9).add(floor(y.mul(2.1)).mul(78.2)).add(lot)).mul(437.5)).mul(.75).add(.12)).add(smoothstep(2.2, 2.6, y).mul(.9)), eve = vec3(.030, .036, .050).add(mix(vec3(1.4, .96, .52), vec3(1.0, 1.05, 1.0), step(.72, h1)).mul(win.mul(lamp).mul(.8).add(shop.mul(step(.38, h2)).mul(goods).mul(1.25))));
  const c = mix(mix(day.mul(.85), eve, NIGHT), mix(vec3(.34, .33, .31), vec3(.20, .145, .10), NIGHT), maxN(aw, far)), m = wall(float(1)).mul(float(1).sub(far.mul(.55)));
  res.assign(vec4(c.mul(m), maxN(m, smoothstep(.02, -.05, y).mul(.75)))); }); return res;
});
const WET = W.U.wet; // the shared rain value: 0 dry, 1 wet
// beads of water: a small tilt of the surface close to the eye
const beads = Fn(([q, k]) => { const res = vec3(0).toVar(); If(WET.greaterThan(.02), () => { const d = texture(DIRT, q.mul(5.5)), e = texture(DIRT, q.mul(5.5).add(vec2(.37, .11))); res.assign(vec3(d.y.sub(e.y), d.x.sub(.5), e.y.sub(d.y).mul(.6)).mul(smoothstep(.50, .62, e.y)).mul(k)); }); return res; });
// One material for every vehicle: colour, lamps and wear come from mesh.userData.v, or from instanced attributes for distant traffic
// (iA colour and lamps, iB dust, sun damage, wheel angle, slope, iP place and heading), where the wheels turn in the shader.
// lamps: 1 lights on, 2 braking, 4 left indicator, 8 right indicator
function bodyMat(far) {
  const m = new T.MeshPhysicalNodeMaterial({side: T.DoubleSide}), mt = attribute('mt', 'vec4'), aux = attribute('aux', 'vec2'), P = positionGeometry, vk = mt.w, base = attribute('color', 'vec3'), is = k => select(vk.sub(k).abs().lessThan(.5), float(1), float(0));
  const V = o => o.userData.v || WHITE, own = far ? attribute('iA', 'vec4') : uniform(new T.Vector4(1, 1, 1, 0)).onObjectUpdate(({object}, u) => { u.value.copy(V(object).tint); }), wear = far ? vec4(attribute('iB', 'vec4').xy, .5, 0) : uniform(new T.Vector4()).onObjectUpdate(({object}, u) => { u.value.copy(V(object).wear); }); let eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
  if (far) {
    const iP = attribute('iP', 'vec4'), iB = attribute('iB', 'vec4'), rx = (v, a) => { const c = cosN(a), s = sinN(a); return vec3(v.x, v.y.mul(c).sub(v.z.mul(s)), v.y.mul(s).add(v.z.mul(c))); }, ry = (v, a) => { const c = cosN(a), s = sinN(a); return vec3(v.x.mul(c).add(v.z.mul(s)), v.y, v.z.mul(c).sub(v.x.mul(s))); }, tip = attribute('iR', 'float'), rz = (v, a) => { const c = cosN(a), s = sinN(a); return vec3(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c)), v.z); }, roll = is(K.roll), hub = vec3(0, aux.y, aux.x).mul(roll), spin = iB.z.mul(roll);
    eye = ry(modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(iP.xyz), iP.w.negate());
    m.positionNode = ry(rx(rz(rx(P.sub(hub), spin).add(hub), tip), iB.w), iP.w).add(iP.xyz); m.normalNode = normalize(transformNormalToView(ry(rx(rz(rx(normalGeometry, spin), tip), iB.w), iP.w)).mul(select(frontFacing, float(1), float(-1))));
  }
  const tint = own.xyz, w0 = floor(own.w.add(.25)), bit = k => floor(w0.div(k)).mod(2), lit = bit(1), brk = bit(2), turn = select(P.x.greaterThan(0), bit(4), bit(8)), fw = length(fwidth(P)), fade = k => sat(float(1).sub(fw.mul(k)), 0, 1), DUST = vec3(.33, .265, .19), low = (a, b) => float(1).sub(smoothstep(a, b, P.y)), dust = wear.x.mul(WET.mul(-.6).add(1));
  const q = vec2(P.z.add(P.x.mul(.7)), P.y.add(P.x.mul(.3))), D1 = texture(DIRT, q.mul(.42).add(wear.zz.mul(vec2(7.3, 3.1)))), D2 = texture(DIRT, q.mul(3.1)), n = smoothstep(.25, .75, D1.x), fine = D2.y, up = smoothstep(.45, .92, normalGeometry.y);
  let col = base, rough = mt.x, metal = mt.y, coat = mt.z; const put = (k, c) => { col = mix(col, c, is(k)); }, one = float(1);
  // paint: chalky where the sun has eaten the lacquer, dust low down and in streaks, rubber round the windows, dark shut lines
  { const p2 = is(K.paint2), k = maxN(is(K.paint), p2), c0 = base.mul(mix(tint, vec3(1), p2)), sun = wear.y.mul(up.mul(smoothstep(.30, .62, D1.x.add(wear.y.mul(.22)))).add(.10)), gray = dot(c0, vec3(.3, .55, .15));
    const c1 = mix(c0, mix(c0, vec3(gray), .35).mul(.85).add(.05), sun), d = sat(low(.16, .85).mul(.48).mul(n.mul(.7).add(.3)).add(smoothstep(.55, .85, D1.z).mul(up.oneMinus()).mul(.22)).add(up.mul(n).mul(.06)).add(.02).mul(dust), 0, .85), se = lineN(aux.y, .013), g = lineN(aux.x, .0034), soft = smoothstep(0, .022, aux.x).mul(.28).add(.72), keep = one.sub(maxN(se, g));
    col = mix(col, mix(mix(c1, DUST.mul(sat(dot(c1, vec3(.3, .55, .15)).mul(2.2).add(.30), 0, 1)), d).mul(soft), vec3(.012), se).mul(one.sub(g.mul(.95))), k); rough = mix(rough, mix(mix(rough.add(sun.mul(.35)), .9, d), .7, se), k); coat = mix(coat, coat.mul(maxN(one.sub(d.mul(.9)).mul(one.sub(sun.mul(.95))), WET.mul(.85))).mul(keep), k); rough = mix(rough, rough.mul(.55), k.mul(WET)); metal = mix(metal, metal.mul(keep).mul(one.sub(d)), k); }
  { const w = fract(P.y.mul(34)).sub(.5).abs().mul(2), s = mix(float(.4), smoothstep(.45, .6, w), fade(30)); put(K.grille, mix(vec3(.004), vec3(.05), s)); }
  { const f = fract(vec2(P.x.mul(42).add(floor(P.y.mul(44)).mul(.5)), P.y.mul(44))).sub(.5).abs(); put(K.mesh, mix(vec3(.003), vec3(.03), mix(float(.4), smoothstep(.30, .38, maxN(f.x, f.y)), fade(40)))); }
  { const d = low(.6, 1.4).mul(.5).add(.12).add(smoothstep(.5, .8, D1.z).mul(.35)).mul(n).mul(dust); put(K.corr, mix(base.mul(tint).mul(mix(one, smoothstep(-.6, .5, sinN(P.z.mul(42))).mul(.2).add(.8), fade(10))), DUST, d)); }
  rough = rough.add(step(.5, fract(P.x.mul(60))).mul(.1).mul(fade(25)).mul(is(K.refl)));
  // lamps: a light guide follows the outline 1 to 3 cm inside it, small prisms fill the rest
  const guide = mix(smoothstep(.009, .014, aux.x).mul(one.sub(smoothstep(.026, .032, aux.x))), one, step(5, aux.x)), rp = is(K.tail), bz = is(K.bezel);
  { const f = fract(P.xy.mul(55)).sub(.5).abs(), pr = mix(one, maxN(f.x, f.y).mul(1.4).add(.5), fade(22)); put(K.tail, base.mul(pr).mul(guide.mul(1.5).add(.45))); put(K.brake, base.mul(pr)); put(K.bezel, mix(base, vec3(.55), guide.mul(step(aux.x, 5)))); }
  put(K.ind, base.mul(mix(one, step(.5, fract(P.x.mul(80))).mul(.6).add(.7), fade(30)))); put(K.cloth, base.mul(fine.mul(.4).add(.8))); put(K.shirt, base.mul(tint).mul(fine.mul(.22).add(.72)).mul(smoothstep(.2, .7, D1.w).mul(.34).add(.74))); put(K.skin, base.mul(wear.z.mul(1.1).add(.45)));
  put(K.tread, mix(base.mul(one.sub(step(.62, fract(atanN(P.y, P.z).add(P.x.abs()).mul(14))).mul(.6).mul(fade(30)))), vec3(.16, .135, .105), .12)); put(K.none, mix(base, DUST, low(.15, .7).mul(.20).mul(dust).mul(step(.01, P.y))));
  if (far) { const f = fract(P.x.mul(15)), h = fract(P.y.mul(3)); put(K.plate, mix(vec3(.006), vec3(.62), smoothstep(.2, .3, f).mul(one.sub(smoothstep(.75, .85, f))).mul(.55))); put(K.pane, base.add(D2.x.mul(.006)).add(h.mul(.004))); }
  const WARM = vec3(1, .93, .8), glow = WARM.mul(lit.mul(NIGHT.mul(is(K.refl)).mul(.5).add(NIGHT.mul(9).add(.35).mul(is(K.head))).add(bz.mul(guide).mul(NIGHT.mul(far ? 12 : 2.2).add(.6))))).add(bz.mul(guide).mul(.05))
    .add(vec3(1, .008, .005).mul(lit.mul(NIGHT).mul(rp).mul(guide.mul(1.5).add(.22)).add(brk.mul(NIGHT.mul(.25).add(1)).mul(rp.mul(guide.mul(.5).add(.7)).add(is(K.brake)))))).add(vec3(1, .30, .02).mul(turn).mul(is(K.ind).mul(2.2).add(bz.mul(guide).mul(2))));
  // the inside of the shell is dark lining
  const inside = select(frontFacing, float(0), step(.5, vk)), out = one.sub(inside); m.colorNode = mix(col.mul(WET.mul(is(K.none).add(is(K.cloth))).mul(-.3).add(1)), vec3(.035), inside); m.roughnessNode = mix(rough, .9, inside); m.metalnessNode = metal.mul(out);
  // lacquer: street mirrored on top, sky dimmed where the street stands in front of it, beads when it rains
  const ct = coat.mul(out).toVar(), N0 = normalize(normalGeometry), Nl = far ? N0 : normalize(N0.add(beads(q, WET.mul(fade(120)).mul(ct).mul(.55)))), Vl = normalize(eye.sub(P)), nv = sat(dot(Nl, Vl), 0, 1), S = street(P, Vl.negate().add(Nl.mul(nv.mul(2))), wear.w, ct).mul(ct).toVar(), F = one.sub(nv).pow(4).mul(.80).add(.075);
  m.clearcoatNode = ct; m.clearcoatRoughnessNode = float(.03); if (!far) m.clearcoatNormalNode = transformNormalToView(Nl); m.aoNode = one.sub(S.w.mul(.55)); m.specularIntensityNode = one.sub(is(K.grille).add(is(K.mesh)).add(bz).mul(.8)); m.emissiveNode = glow.mul(out).add(S.xyz.mul(F)); return m;
}
const BODY = bodyMat(false), FAR = bodyMat(true);
// Glass: tint is blended, reflections are added on top at full strength. aux.y = distance to the edge, aux.x = width of the black border.
const glassMat = (() => {
  const m = new T.MeshPhysicalNodeMaterial({roughness: .03, ior: 1.75, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor}), aux = attribute('aux', 'vec2'), c = attribute('color', 'vec4');
  const fr = float(1).sub(smoothstep(aux.x, aux.x.add(maxN(fwidth(aux.y), .004)), aux.y)).mul(step(.0001, aux.x)), a = mix(c.w, 1, fr); const P = positionGeometry, du = float(1).sub(smoothstep(0, .16, aux.y)).mul(texture(DIRT, vec2(P.z.add(P.x.mul(.7)), P.y.add(P.x.mul(.3))).mul(1.1)).x).mul(.30).mul(step(.0001, aux.x)).mul(float(1).sub(fr)), a2 = maxN(a, du.add(c.w)); m.colorNode = mix(mix(c.xyz, vec3(.006), fr), vec3(.30, .26, .20), du).mul(a2); m.opacityNode = a2; const N = normalize(normalGeometry), wy = uniform(0).onObjectUpdate(({object}) => (object.userData.v || WHITE).wear.w), E = normalize(modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(P)), Nw = normalize(N.add(beads(vec2(P.z.add(P.x.mul(.7)), P.y.add(P.x.mul(.3))), WET.mul(sat(float(1).sub(length(fwidth(P)).mul(120)), 0, 1)).mul(.45)))), nv = sat(dot(Nw, E), 0, 1), S = street(P, E.negate().add(Nw.mul(nv.mul(2))), wy, float(1)); m.aoNode = float(1).sub(S.w.mul(.6)); m.emissiveNode = S.xyz.mul(float(1).sub(nv).pow(4).mul(.80).add(.085)); return m;
})();

// ---------- plates: Malaysian style, white on black. I and O are never issued, so these numbers belong to nobody ----------
let plateMat; const PL = 24;
function signs(x) { // own lettering only: taxi, lorry weights, road tax disc, food truck
  const f = (px, w = 'bold') => { x.font = `${w} ${px}px "Arial Narrow",Arial,Helvetica,sans-serif`; }, box = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }, say = (c, t, a, b, w) => { x.fillStyle = c; x.fillText(t, a, b, w); };
  box('#f2c21c', 0, 512, 256, 72); f(60); say('#101010', 'TEKSI', 128, 550); f(44); say('#f4f4ef', 'TEKSI BERMETER', 384, 534, 250); f(26); say('#f4f4ef', 'IPOH, PERAK', 384, 568);
  f(30); say('#1b2a44', 'BTM  4 990 KG', 640, 530); say('#1b2a44', 'BDM  2 480 KG', 640, 564);
  x.fillStyle = '#e8eef2'; x.beginPath(); x.arc(808, 548, 34, 0, 7); x.fill(); x.strokeStyle = '#2b6b9b'; x.lineWidth = 7; x.stroke(); f(26); say('#17415f', '12 27', 808, 549); x.beginPath(); x.fillStyle = '#d6452f'; x.arc(890, 548, 32, 0, 7); x.fill(); f(20); say('#fff', 'IPOH', 890, 549);
  box('#173f3a', 0, 592, 1024, 200); box('#e9b63a', 0, 592, 1024, 10); box('#e9b63a', 0, 782, 1024, 10); f(92); say('#f7ecd2', 'NASI LEMAK  •  MEE GORENG', 512, 660, 960); f(52); say('#f0c65a', 'TEH TARIK   AIR BANDUNG   ROTI BAKAR', 512, 742, 940);
  box('#20231f', 0, 800, 512, 224); f(40); say('#f5e7b8', 'MENU HARI INI', 256, 828); f(30, 'normal'); ['Nasi lemak telur      3.50', 'Mee goreng mamak   6.00', 'Kuey teow basah       6.50', 'Teh tarik                    2.20', 'Milo ais                      3.20'].forEach((t, i) => say('#f1f1ea', t, 256, 868 + i * 34, 470));
}
function plates() {
  if (plateMat) return plateMat; const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#070708'; x.fillRect(0, 0, 1024, 512); x.strokeStyle = '#4b4c4e'; x.lineWidth = 2.5; for (let i = 0; i < PL; i++) x.strokeRect((i % 4) * 256 + 3, (i >> 2) * 56 + 3, 250, 51); for (let i = 0; i < 8; i++) x.strokeRect(i * 128 + 3, 342, 122, 88); x.fillStyle = '#f4f4ef'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const A = 'ABCDEFGHJKLMNPQRSTUVWXY', r = i => W.hash(i, 7.3), L = i => A[r(i) * A.length | 0], num = i => 100 + (r(i + 50) * 9800 | 0); x.font = 'bold 50px "Arial Narrow",Arial,Helvetica,sans-serif';
  for (let i = 0; i < PL; i++) x.fillText(`A${i & 1 ? 'I' : 'O'}${L(i)} ${num(i)}`, (i % 4) * 256 + 128, (i >> 2) * 56 + 30, 236);
  x.font = 'bold 44px "Arial Narrow",Arial,Helvetica,sans-serif'; for (let i = 0; i < 8; i++) { x.fillText(`A${i & 1 ? 'I' : 'O'}${L(i + 90)}`, i * 128 + 64, 364); x.fillText(num(i + 70), i * 128 + 64, 408, 116); }
  x.fillStyle = '#ffa226'; x.font = 'bold 52px Arial,Helvetica,sans-serif'; x.fillText('T34   MEDAN KIDD - IPOH', 512, 472); signs(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return plateMat = new T.MeshStandardMaterial({map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .06, roughness: .45, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
}
function plateGeo(list) { // [x, y, z, w, h, facing back?, u0, v0, u1, v1, tilt]
  const p = [], n = [], u = [], ix = [], V = new T.Vector3(); for (const q of list) {
    if (q.m) { const k = p.length / 3, [u0, v0, u1, v1] = q.uv; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(...V.set(i * q.w / 2, j * q.h / 2, 0).applyMatrix4(q.m).toArray()); n.push(...V.set(0, 0, 1).transformDirection(q.m).toArray()); u.push(i < 0 ? u0 : u1, j < 0 ? v1 : v0); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); continue; }
    const [x, y, z, w, h, b, u0, v0, u1, v1, t = 0] = q; const k = p.length / 3, s = b ? -1 : 1; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x + s * i * w / 2, y + j * h / 2 * cos(t), z - j * h / 2 * sin(t)); n.push(0, sin(t) * s, s); u.push(i < 0 ? u0 : u1, j < 0 ? v1 : v0); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u.map((q, i) => i & 1 ? 1 - q : q), 2)); g.setIndex(ix); return g;
}
const longUV = i => uvBox(i % 4 * 256, (i >> 2) * 56 + 1, 256, 55), bikeUV = i => uvBox(i % 8 * 128, 340, 128, 92);
// ---------- assembled vehicles ----------
const DYN = { // acceleration, top speed, braking, sideways grip (m/s2), wheelbase, steering lock, how lazily it turns, body roll, nose dive
  bike: [5.2, 27, 8.5, 7.5, 1.3, .62, .10, 0, 0], bicycle: [1.7, 8.5, 5, 4.5, 1.05, .7, .10, 0, 0], car: [4.3, 36, 9, 7.6, 2.5, .60, .14, .009, .007], foodtruck: [1.9, 20, 6.5, 4.4, 2.85, .58, .26, .013, .009], mini: [3.5, 30, 8, 6.8, 2.28, .62, .13, .012, .010], mpv: [3.8, 34, 8.5, 7, 2.7, .58, .17, .011, .009], pickup: [4.0, 34, 8, 6.4, 3.1, .56, .19, .012, .011], van: [3.0, 28, 7.5, 5.8, 2.4, .60, .19, .013, .010], lorry: [2.1, 23, 6.5, 4.6, 2.85, .58, .26, .012, .008], bus: [1.5, 21, 5.5, 3.6, 5.6, .68, .34, .010, .005]};
const pool = {}, _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _p = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
// A car takes a slow phone two to four seconds to cut, so js/carwork.js does it on another processor. Without it (an old browser, a page that forbids it) they are cut here when somebody needs one.
let cutter; const asked = new Map(), made = k => !!TWO[k] || has('d' + k), geoOf = q => { if (!q) return null; const g = new T.BufferGeometry(); for (const [n, a, s] of q.a) g.setAttribute(n, new T.BufferAttribute(a, s)); g.setIndex(new T.BufferAttribute(q.i, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(...q.s), q.r); return g; };
export function carReady(k = 'hatch') { // a promise: from then on makeCar(k) costs nothing
  if (made(k) || cutter === null) return Promise.resolve();
  if (!cutter) try { cutter = new Worker(new URL('./carwork.js', import.meta.url), {type: 'module'}); cutter.onmessage = ({data: o}) => { const S = SPEC[o.k], p = o.places; keep(o.k, () => ({geo: geoOf(o.geo), glass: geoOf(o.glass), wz: o.wz, axle: o.axle, S, kind: o.k})); keep(o.k + '_', () => ({geo: geoOf(o.far), glass: null, S, kind: o.k})); keep('w' + o.k, () => geoOf(o.wheel)); keep('p' + o.k, () => [p[0], p[1], p[2].map(d => d.m ? {...d, m: new T.Matrix4().fromArray(d.m)} : d)]); keep('d' + o.k, () => geoOf(o.driver)); asked.get(o.k)?.done(); };
    cutter.onerror = e => { e.preventDefault?.(); console.info('cars are cut here:', e.message || 'no worker'); cutter = null; for (const q of asked.values()) q.done(); }; } catch { cutter = null; return Promise.resolve(); }
  let q = asked.get(k); if (!q) { asked.set(k, q = {}); q.p = new Promise(r => { q.done = r; }); cutter.postMessage(k); } return q.p;
}
const mesh = (g, geo, mat, cast = true, v) => { const o = new T.Mesh(geo, mat); o.userData.v = v; o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
// soft dark patch under each vehicle, so it sits on the road in shade too
const underMat = new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), underGeo = (() => { const g = new T.PlaneGeometry(1, 1, 8, 8).rotateX(-PI / 2), P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) c.push(0, 0, 0, .86 * smooth(.5, .25, abs(P.getX(i))) * smooth(.5, .38, abs(P.getZ(i)))); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); return g; })();
const SHIRT = [0xc9ced4, 0x27405e, 0x7c2b2b, 0x3d5a45, 0xd8c39a, 0x2b2b30, 0x5b7fa3];
function shell(k, color) {
  const free = pool[k]?.pop(); if (free) return free; const two = !!TWO[k], q = model(k), g = new T.Group(), body = new T.Group(), v = {tint: new T.Vector4(1, 1, 1, 0), wear: new T.Vector4(.35, 0, .5, 0)}, v2 = {tint: new T.Vector4(1, 1, 1, 0), wear: new T.Vector4(0, 0, .15 + random() * .7, 0)}, i = random() * PL | 0; g.add(body); g.rotation.order = 'YXZ'; mesh(body, q.geo, BODY, true, v); { const o = mesh(g, underGeo, underMat, false), S = q.S; o.receiveShadow = false; o.renderOrder = 1; o.position.y = .03; o.scale.set(S.wid * (two ? .9 : 1.25), 1, S.len * 1.1); } let wheels, steer, rider; const shirt = new T.Color(SHIRT[random() * SHIRT.length | 0]); v2.tint.set(shirt.r, shirt.g, shirt.b, 0);
  if (two) { const S = q.S; steer = new T.Group(); steer.position.set(0, 0, S.hd[0]); const tilt = new T.Group(); tilt.position.set(0, 0, -S.hd[0]); steer.add(tilt); body.add(steer); mesh(tilt, q.steer, BODY, true, v); wheels = [mesh(tilt, q.w[0], BODY), mesh(body, q.w[1], BODY)]; wheels[0].position.set(0, S.R, S.zf); wheels[1].position.set(0, S.R, S.zr); rider = mesh(body, q.rider, BODY, true, v2); rider.visible = false; if (k != 'bicycle') mesh(body, plateGeo([[0, .575, -.896, .145, .115, 1, ...bikeUV(i), -.25]]), plates(), false); }
  else { const {S, axle, wz} = q; const gl = mesh(body, q.glass, glassMat, false, v); gl.renderOrder = 3; wheels = new T.InstancedMesh(wheel(k), BODY, 4); wheels.castShadow = wheels.receiveShadow = true; wheels.userData = {wz, axle}; wheels.frustumCulled = false; g.add(wheels);
    const [zF, zB, dec] = places(k), l = [[0, S.plate[0], zF, .50, .11, 0, ...longUV(i)], [0, S.cab ? .74 : S.plate[1], zB, .50, .11, 1, ...longUV(i)]]; l.push(...dec); if (S.len > 9) l.push([0, 2.70, S.len / 2 - .235, 1.5, .19, 0, ...uvBox(0, 440, 1024, 63), .09]); mesh(body, plateGeo(l), plates(), false).receiveShadow = true;
    rider = mesh(body, driver(k), BODY, false, v2); rider.visible = false; }
  return {g, body, wheels, steer, rider, v};
}
// The city's shadow maps draw a light stand-in instead of the detailed parts: it is on the layers that only those maps see (SHADOW in world.js).
// A vehicle that is never placed in the city (a workshop scene) keeps its ordinary shadow.
function standIn(c) {
  const s = c.sh, two = c.k == 'bike', q = model(c.kind, 1); if (!s.px) { s.g.traverse(o => { o.castShadow = false; }); s.px = mesh(s.body, q.geo, BODY); s.px.layers.mask = 1 << W.SHADOW.near | 1 << W.SHADOW.mid; s.px.scale.set(.97, .985, .985); s.px.position.y = .01; }
  if (two) { const g = s.rider.visible ? q.geo : q.bare; if (s.px.geometry !== g) s.px.geometry = g; }
}
function make(k, color) {
  const s = shell(k), two = !!TWO[k], S = two ? TWO[k] : SPEC[k], bk = two ? 'bike' : k, seat = two ? {x: 0, y: k == 'bicycle' ? .94 : .80, z: -.30} : {x: -S.wid * .215, y: S.sill + .44, z: S.len / 2 - S.seat[0]};
  const q = new T.Color(color); s.v.tint.set(q.r, q.g, q.b, 0); { const old = /mini|van|lorry|taxi|kapcai|pickup/.test(k); s.v.wear.set(.15 + random() * .5 + (k == 'lorry' ? .3 : 0), random() ** 1.6 * (old ? 1 : .45), random(), 0); } s.rider.visible = false; s.g.visible = true;
  return {g: s.g, wheels: s.wheels, k: bk, kind: k, len: S.len, wid: S.wid, seat, v: 0, steer: 0, yaw: 0, x: 0, z: 0, color, sh: s, dyn: DYN[k] || (two ? DYN.bike : DYN.car), spin: 0, ro: 0, rv: 0, pi: 0, pv: 0, ac: 0, w: 0, sl: 0, th: 0};
}
export function makeCar(k = 'hatch', color = 0xc23a2c) { return make(SPEC[k] ? k : 'hatch', color); }
export function makeBike(color = 0x1f5f8a, k = 'kapcai') { return make(TWO[k] ? k : 'kapcai', color); }
export const KINDS = {cars: Object.keys(SPEC), bikes: Object.keys(TWO)};
const lamps = (c, on, brake, side = 0) => { c.sh.v.tint.w = (on ? 1 : 0) + (brake ? 2 : 0) + (side == 2 ? 12 : side > 0 ? 4 : side < 0 ? 8 : 0); }; // side: 1 left, -1 right, 2 both

let beam = null, driven = null, drivenAt = 0; const PARKED = new Set();
export const nightCars = n => { NIGHT.value = n; if (plateMat) plateMat.emissiveIntensity = .06 + n * .35; if (poolMat) poolMat.opacity = n * .17; if (driven && performance.now() - drivenAt > 400) { lamps(driven, 0, 0); driven.sh.rider.visible = false; driven.ridden = 0; driven.calm = 150; PARKED.add(driven); driven = null; if (beam) beam.intensity = 0; }
  // standing cars: rock to a stop after you get out, and rise when the paving under them is laid only now (landmarks come late)
  for (const c of PARKED) { if (c === driven || c.path || !c.g.parent) { PARKED.delete(c); continue; } let d = c.calm > 0 ? 1 : 0; if (!d) c.spots.forEach(([a, b], i) => { const s = sin(c.yaw), k = cos(c.yaw); d = max(d, abs(ground(c.x + a * k + b * s, c.z + b * k - a * s) - c.wh[i])); }); if (d > .003) { if (!(c.calm > 0)) c.calm = 60; c.calm--; place(c, 1 / 60); } } };

function farMesh(kind, n) { // all distant vehicles of one kind, one draw
  const q = model(kind, 1).geo, g = new T.InstancedBufferGeometry(); for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setIndex(q.index); const own = new T.InstancedInterleavedBuffer(new Float32Array(13 * n), 13, 1).setUsage(T.DynamicDrawUsage); /* one buffer for all four: WebGPU takes 8 buffers at most */ ['iA', 'iB', 'iP', 'iR'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(own, i == 3 ? 1 : 4, i * 4))); g.instanceCount = 0;
  const m = new T.Mesh(g, FAR); m.name = 'far_' + kind; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false; return m;
}
const farPut = (m, c, i) => { const A = m.geometry.attributes, v = c.sh.v, p = c.g.position; A.iA.setXYZW(i, v.tint.x, v.tint.y, v.tint.z, v.tint.w); A.iB.setXYZW(i, v.wear.x, v.wear.y, c.spin, c.g.rotation.x); A.iP.setXYZW(i, p.x, p.y, p.z, c.yaw); A.iR.setX(i, c.g.rotation.z); };
// ---------- standing on the road ----------
const ground = (x, z) => { const y = W.groundY(x, z), h = W.H(x, z); return y > h + .45 ? floorAt(x, z, h - .28, h) : y; }; // a stage or terrace is for people: vehicles stay below it // the surface that is drawn there, js/floor.js
// Every wheel stands on its own spot. The vehicle's frame is the plane through them (nose up or down, tilt to the side), what is left over goes to the single wheel (c.dy).
// A wheel climbs an edge (kerb, joint, ramp) no steeper than about 45 degrees, so nothing jumps.
function stand(c, dt) {
  const bike = c.k == 'bike', S = bike ? TWO[c.kind] : SPEC[c.kind], P = c.spots ??= bike ? [[0, S.zf], [0, S.zr]] : c.wheels.userData.wz.flatMap((z, i) => [[c.wheels.userData.axle[i], z], [-c.wheels.userData.axle[i], z]]), s = sin(c.yaw), k = cos(c.yaw), h = c.wh ??= [], g = c.g, new_ = !dt || !h.length || hypot(c.x - c.ox, c.z - c.oz) > 3, m = (abs(c.v) * .55 + .7) * dt;
  c.ox = c.x; c.oz = c.z; for (let n = new_ ? 3 : 1; n--;) { const A = bike ? 0 : cos(g.rotation.z), B = cos(g.rotation.x); for (let i = 0; i < P.length; i++) { const a = P[i][0] * A, b = P[i][1] * B, t = ground(c.x + a * k + b * s, c.z + b * k - a * s); h[i] = new_ ? t : h[i] + clamp(t - h[i], -m, m); } level(c, g, P, h, bike); }
  return new_;
}
function level(c, g, P, h, bike) {
  const base = P[0][1] - P[P.length - 1][1], F = bike ? h[0] : (h[0] + h[1]) / 2, B = bike ? h[1] : (h[2] + h[3]) / 2, pitch = -Math.asin(clamp((F - B) / base, -.8, .8)), y = F - (F - B) / base * P[0][1]; g.position.set(c.x, y, c.z); g.rotation.y = c.yaw; g.rotation.x = pitch;
  if (!bike) { const t = P[0][0] + P[2][0], side = (h[0] - h[1] + h[2] - h[3]) / t, dy = c.dy ??= [0, 0, 0, 0]; g.rotation.z = Math.asin(clamp(side / cos(pitch), -.8, .8)); for (let i = 0; i < 4; i++) dy[i] = clamp(h[i] - y - side * P[i][0] - (F - B) / base * P[i][1], -.14, .14); }
}
// one spring: the body has its own height or angle and its own speed, the wheels' frame pulls it along
const spring = (c, n, base, to, k, d, dt, lim, fresh) => { const o = (c.sp ??= {})[n] ??= {y: base, v: 0, b: base}; if (fresh || !dt) { o.y = base + (fresh ? 0 : to); o.v = 0; o.b = base; return o.y - base; } let q = o.y; for (let i = 0, N = Math.ceil(dt / .012), t = dt / N, b = o.b, vb = (base - o.b) / dt; i < N; i++) { b += vb * t; o.v += (k * (b + to - o.y) + d * (vb - o.v)) * t; o.y += o.v * t; } q = clamp(o.y - base, -lim, lim); if (q !== o.y - base) { o.y = base + q; o.v = (base - o.b) / dt; } o.b = base; return q; };
const HEAVY = {lorry: [62, 6.2], bus: [48, 6.4], foodtruck: [58, 6], van: [90, 7.5], pickup: [95, 7], car: [112, 8.6]};
export function place(c, dt = 0) {
  standIn(c); if (!dt && !c.path && !c.ridden) PARKED.add(c); if (dt > .05) dt = .05; const bike = c.k == 'bike', fresh = stand(c, dt), g = c.g, sh = c.sh, body = sh.body, v = c.v;
  const wr = c.wr ?? v / c.dyn[4] * tan(c.steer); if (dt > 0) { const ac = clamp((v - c.pv) / dt, -12, 8); c.ac += (ac - c.ac) * min(1, dt * 9); } c.pv = v; const R = bike ? TWO[c.kind].R : SPEC[c.kind].R; c.spin = (c.spin + v * dt / R) % (2 * PI); sh.v.wear.w = (sh.v.wear.w + v * dt) % 5600;
  if (bike) { // leans into the bend, dips its fork; the wheels stay on the road
    const S = TWO[c.kind], to = -clamp(atan2(v * wr, 9.8) * 1.05, -.52, .52) + (sh.rider.visible || v || c.ridden ? 0 : -.10); g.rotation.z += (to - g.rotation.z) * (dt ? min(1, dt * 6) : 1); const cy = c.kind == 'bicycle', u = cy ? 0 : spring(c, 'y', g.position.y, 0, 120, 8, dt, .08, fresh), p = cy ? 0 : spring(c, 'p', g.rotation.x, clamp(-c.ac * .008, -.03, .055), 110, 9, dt, .07, fresh);
    body.position.y = u; body.rotation.x = p; c.wheels[0].position.y = S.R - u + S.zf * sin(p); c.wheels[1].position.y = S.R - u + S.zr * sin(p); sh.steer.rotation.y = c.steer * (abs(v) > 6 ? .55 : .85); sh.rider.rotation.z = clamp(g.rotation.z, -.5, .5) * .16; for (const w of c.wheels) w.rotation.x = c.spin; return; }
  const [K1, D1] = HEAVY[c.kind] || HEAVY.car, r = g.rotation, u = spring(c, 'y', g.position.y, 0, K1, D1, dt, .075, fresh); c.ro = spring(c, 'r', r.z, clamp(v * wr * c.dyn[7], -.075, .075), K1 * .85, D1 * .8, dt, .10, fresh); c.pi = spring(c, 'p', r.x, clamp(-c.ac * c.dyn[8], -.045, .055), K1 * .9, D1 * .85, dt, .075, fresh);
  body.rotation.set(c.pi, 0, c.ro); body.position.y = u; const {wz, axle} = c.wheels.userData; let n = 0;
  for (let i = 0; i < wz.length; i++) for (const q of [1, -1]) { const t = i ? 0 : tan(c.steer), st = t ? Math.atan(t / (1 - q * axle[0] * t / c.dyn[4])) : 0; /* the inner wheel turns more */ _e.set(q > 0 ? c.spin : -c.spin, st + (q > 0 ? 0 : PI), 0); c.wheels.setMatrixAt(n, _m.compose(_p.set(q * axle[i], R + c.dy[n], wz[i]), _q.setFromEuler(_e), ONE)); n++; } c.wheels.instanceMatrix.needsUpdate = true;
}
// a person on a two-wheeler goes with it: up and down hills, into the bend, down with the springs
const _s = new T.Vector3(); export function seatOn(c, o, back = .3) { const g = c.g; o.rotation.order = 'YXZ'; o.rotation.set(g.rotation.x + c.sh.body.rotation.x, c.yaw, g.rotation.z); o.position.copy(_s.set(0, c.sh.body.position.y, -back).applyEuler(g.rotation).add(g.position)); }
// ---------- vehicles are solid ----------
// Two boxes on the ground: how far a must move to be clear of b, [x, z, depth], or nothing
export function overlap(a, b, gap = 0) {
  const dx = a.x - b.x, dz = a.z - b.z; if (dx * dx + dz * dz > ((a.len + b.len) / 2 + gap + 1.5) ** 2) return null; let best = null, m = 1e9;
  for (const [o, q] of [[a, b], [b, a]]) { const s = sin(o.yaw), k = cos(o.yaw), S = sin(q.yaw), C = cos(q.yaw); for (const [ux, uz, r] of [[s, k, o.len / 2], [k, -s, o.wid / 2]]) { const w = r + abs(ux * S + uz * C) * q.len / 2 + abs(ux * C - uz * S) * q.wid / 2 + gap, d = dx * ux + dz * uz, e = w - abs(d); if (e <= 0) return null; if (e < m) { m = e; const t = sign(d) || 1; best = [ux * t, uz * t, e]; } } }
  return best;
}
const MASS = {bike: .22, bicycle: .1, bus: 9, lorry: 3.5, foodtruck: 3.6, van: 1.4, pickup: 1.9, mpv: 1.3}, mass = c => MASS[c.kind] || MASS[c.k] || 1;
// the driven one runs into others: both give way by their weight, lose speed and rock on their springs. Returns the speed of the blow
export function bump(c, list) {
  let hit = 0; for (const o of list) { if (!o || o === c || !o.len) continue; const q = overlap(c, o); if (!q) continue; const [x, z, d] = q, a = mass(c), b = mass(o) * (o.v ? 1 : 1.6), w = b / (a + b); c.x += x * d * w; c.z += z * d * w; if (o.path || !o.v) { o.x -= x * d * (1 - w) * .8; o.z -= z * d * (1 - w) * .8; }
    const rel = -((sin(c.yaw) * c.v - sin(o.yaw) * o.v) * x + (cos(c.yaw) * c.v - cos(o.yaw) * o.v) * z); if (rel <= 0) continue; hit = max(hit, rel); if (rel > 1) c.knock = {o, v: c.v, ov: o.v, rel, x: c.x, z: c.z, yaw: c.yaw, ox: o.x, oz: o.z, oyaw: o.yaw}; /* for who is at fault */ const f = sin(c.yaw) * x + cos(c.yaw) * z, e = sin(o.yaw) * x + cos(o.yaw) * z; c.v += rel * w * f * 1.1; o.v = max(0, o.v - rel * (1 - w) * e * 1.1); for (const [t, n, k] of [[c, f, w], [o, -e, 1 - w]]) if (t.sp) { if (t.sp.p) t.sp.p.v -= n * rel * k * .10; if (t.sp.r) t.sp.r.v += (t === c ? 1 : -1) * (x * cos(t.yaw) - z * sin(t.yaw)) * rel * k * .10; }
    if (o.path) { o.shock = max(o.shock || 0, rel < 4.2 ? .8 : 1.5 + random() * 2); if (o.dead === undefined && rel > 4.2) o.haz = 6; } if (!o.path && o.g) place(o); }
  return hit;
}
// Easy to drive: soft speed limit by the kind of road (about 45 km/h in town), a held steering key slows the car by itself, walls and kerbs turn the car along themselves.
// fast: the player asks for more (Shift). Returns how hard something solid was hit, in m/s straight into it; c.tipped counts light things that fell over.
export const EASY = [25, 22, 15.3, 15.3, 12.5, 12.5, 10.6, 9, 8]; // m/s by class of road, below what js/more/law.js allows there
export function drive(c, th, st, brake, dt, fast = false) {
  const [acc, top, brk, grip, wb, lock, lazy] = c.dyn, v0 = abs(c.v), off = W.roadAt(c.x, c.z, 12), on_ = off && off.d < off.r.w + 3, easy = min(top, on_ ? EASY[min(8, off.r.c)] + (fast ? 9 : 0) : fast ? 11 : 8); c.g.visible = true; c.off = !on_; c.cap = c.cap ? c.cap + clamp(easy - c.cap, -3 * dt, 4 * dt) : easy;
  c.th += (th - c.th) * min(1, dt * (abs(th) > abs(c.th) ? 3.2 : 9)); let stop = brake;
  if (th < 0 && c.v > .3) { c.v = max(0, c.v - brk * .7 * abs(c.th) * dt); stop = 1; c.back = .25; } else if (th > 0 && c.v < -.3) { c.v = min(0, c.v + brk * .8 * abs(c.th) * dt); stop = 1; }
  else if (th < 0 && c.back > 0) { c.back -= dt; c.v = 0; stop = 1; } // a short stop between forward and back
  else if (th) c.v += c.th * (th > 0 ? acc * (.55 + .3 * smooth(0, 3, c.v)) * max(0, 1 - (max(0, c.v) / c.cap) ** 3) : acc * .55) * dt; else c.v -= sign(c.v) * min(v0, (.6 + v0 * .07) * dt);
  if (v0 > c.cap) c.v -= sign(c.v) * min(v0 - c.cap, 2.2 * dt);
  if (abs(c.v) > .3 || th) c.v += 9.8 * sin(c.g.rotation.x) * (abs(c.g.rotation.x) > .35 ? 1 : .45) * dt; // hills hold you back or pull you along
  if (brake) c.v -= sign(c.v) * min(abs(c.v), brk * dt); c.v = max(-4, c.v);
  // a tap turns a little, a held key turns fully and takes the speed down to what the corner needs
  c.st = (c.st || 0) + clamp(st - (c.st || 0), -1, 1) * min(1, dt * (abs(st) < abs(c.st || 0) || st * c.st < 0 ? 10 : 4.5)); c.held = abs(st) > .6 ? (c.held || 0) + dt : 0; const vt = sqrt(grip * .85 * 8.5); if (c.held > .3 && c.v > vt && !fast) c.v = max(vt, c.v - 4.5 * dt);
  const v = abs(c.v), lim = min(lock, Math.atan(wb * grip * .85 / max(1, v * v))), to = c.st * lim; c.steer += clamp(to - c.steer, -1, 1) * min(1, dt * (abs(to) < abs(c.steer) ? 10 : 8)); const wt = clamp(c.v / wb * tan(c.steer), -grip / max(v, 1), grip / max(v, 1));
  c.w += (wt - c.w) * min(1, dt / lerp(.03, lazy, smooth(1, 9, v))); c.wr = c.w; c.yaw += c.w * dt; const sl = c.w * v * (brake && c.k != 'bike' ? .035 : .006); c.sl += (sl - c.sl) * min(1, dt * 4); const h = c.yaw - c.sl; c.x += sin(h) * c.v * dt; c.z += cos(h) * c.v * dt;
  // walls: only the part of the speed that goes into the wall is lost, the car turns along it
  let hit = 0, touch = false; const thin = [], e = max(.1, c.len / 2 - c.wid * .5), n = max(2, Math.round(c.len / c.wid)), dir = sign(c.v) || sign(th) || 1, turn = (nx, nz, k) => { const hx = sin(c.yaw) * dir, hz = cos(c.yaw) * dir, into = -(hx * nx + hz * nz); if (into < .03) return 0; const side = into > .93 && abs(st) > .2 ? sign(st) * dir : sign(hz * nx - hx * nz) || 1; c.yaw += side * min(into > .93 ? 1 : 2.6, Math.asin(min(1, into)) * 6) * k * dt; return min(1, into); };
  for (let i = 0; i < n; i++) { const o = e * (1 - 2 * i / (n - 1)), p = {x: c.x + sin(c.yaw) * o, z: c.z + cos(c.yaw) * o}, a = p.x, b = p.z; if (!W.collide(p, c.wid * .52, thin)) continue; const x = p.x - a, z = p.z - b, l = hypot(x, z); c.x += x; c.z += z; if (l < 1e-4 || !v && !th) continue; touch = true; const into = turn(x / l, z / l, o * dir > 0 ? 1 : 0); if (!into) continue; const vn = abs(c.v) * into; if (!c.rub) hit = max(hit, vn); c.v *= 1 - into * into * (c.rub ? min(1, dt * 7) : 1); }
  // posts and small things never stop the car: light ones fall over, the others push it aside
  c.tipped = 0; for (const t of new Set(thin)) { const dx = t[0] - c.x, dz = t[1] - c.z, s = sin(c.yaw), k = cos(c.yaw), sd = dx * k - dz * s, f = dx * s + dz * k, w = c.wid / 2 + t[2] - abs(sd); if (w <= 0 || abs(f) > c.len / 2 + t[2] || t.down) continue; if (v > .5 && tipOver(t[0], t[1])) { t.down = 1; c.tipped++; c.v *= .9; continue; } const m = min(w, (1.2 + v * .55) * dt), q = -(sign(sd) || 1); c.x += k * q * m; c.z -= s * q * m; if (!c.rub && !touch) hit = max(hit, v * .25 * min(1, w / .8)); if (v > 3) c.v -= sign(c.v) * min(v - 3, (1 + w * 9) * dt); if (f * dir > 0 && v > .5) c.yaw += q * dir * min(1, w * 1.5) * .5 * dt; touch = true; }
  // a step higher than a kerb is a wall too: it turns the car away from the side where it stands
  if (abs(c.v) > .05) { const f = sign(c.v), s = sin(c.yaw) * f, k = cos(c.yaw) * f, l = c.len / 2 - .05, up = [-.4, .4].map(q => { const x = c.x + s * l + k * q * c.wid, z = c.z + k * l - s * q * c.wid; return ground(x + s * .15, z + k * .15) - ground(x - s * .15, z - k * .15) > .25; }); if (up[0] || up[1]) { const both = up[0] && up[1], m = abs(c.v) * dt + .01, q = both ? sign(st) : up[1] ? -1 : 1; if (!c.rub) hit = max(hit, abs(c.v) * (both ? 1 : .4)); c.x += -s * m + k * f * q * .02; c.z += -k * m - s * f * q * .02; c.yaw += q * dt * 1.5; c.v *= both ? 0 : 1 - min(1, dt * 3); touch = true; } }
  c.rub = touch ? .35 : max(0, (c.rub || 0) - dt); if (c.rub < .001) c.rub = 0;
  if (driven && driven !== c) { lamps(driven, 0, 0); driven.sh.rider.visible = false; } driven = c; c.ridden = 1; drivenAt = performance.now(); c.sh.rider.visible = c.k != 'bike'; const on = NIGHT.value > .12; lamps(c, on, stop && v > .2); place(c, dt);
  if (beam) { const s = sin(c.yaw), k = cos(c.yaw), y = c.g.position.y, f = c.len / 2 + .1; beam.intensity = on ? 90 * NIGHT.value * (c.k == 'bike' ? .6 : 1) : 0; beam.position.set(c.x + s * f, y + (c.k == 'bike' ? .95 : .72), c.z + k * f); beam.target.position.set(c.x + s * (f + 16), y - .2 - sin(c.g.rotation.x) * 16, c.z + k * (f + 16)); beam.target.updateMatrixWorld(); }
  return hit;
}

// ---------- traffic follows the real street graph ----------
// shortcut: one vehicle at a time holds a junction. Lights: this.halt(c) gives the metres to a line where c has to stop, or null (set by js/more/law.js)
let poolMat;
function poolMesh(n) { // headlamp light on the road for traffic, one draw call
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; for (const s of [22, 42]) { const g = x.createRadialGradient(s, 96, 2, s, 74, 52); g.addColorStop(0, 'rgba(255,236,205,.75)'); g.addColorStop(.35, 'rgba(255,230,190,.28)'); g.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); } x.globalCompositeOperation = 'destination-in'; for (const [a, b, c, d] of [[0, 0, 64, 0], [0, 0, 0, 128]]) { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, '#000'); g.addColorStop(c ? .65 : .9, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; poolMat = new T.MeshBasicMaterial({map: t, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); const g = new T.PlaneGeometry(8, 17).rotateX(-PI / 2).rotateY(PI); g.translate(0, .035, 7); const m = new T.InstancedMesh(g, poolMat, n); m.frustumCulled = false; m.renderOrder = 2; m.count = 0; return m;
}
// what Malaysians drive, in percent: white 23, grey 20, silver 18, red 14, black 10, blue 7, brown and beige 3, orange and yellow 2, green 1, other 2
const SHARE = [[23, 0xf1f1ee, 0xe9e9e4], [20, 0x565b60, 0x77797b, 0x44484d], [18, 0xb9bdc0, 0xa9adb0], [14, 0x8d1f1d, 0xa3201f, 0x6d1a22], [10, 0x17181b], [7, 0x1f3f69, 0x2f6ea3], [3, 0x5b3a2a, 0xc9b98f], [2, 0xc8641a, 0xd3a21e], [1, 0x2c5a3c], [2, 0x4b2f55, 0x2f7f83]], COL = SHARE.flatMap(([n, ...q]) => Array.from({length: n}, (_, i) => q[i % q.length])), BCOL = [0x14161a, 0x1b3f8c, 0xa8191a, 0x14161a, 0x0f5b4a, 0x5f666c, 0xd05a12];
const MIX = [['kapcai', .22], ['delivery', .07], ['scooter', .06], ['bicycle', .02], ['mini', .11], ['hatch', .19], ['sedan', .12], ['taxi', .03], ['mpv', .07], ['pickup', .045], ['van', .035], ['lorry', .025], ['foodtruck', .01], ['bus', .015]], NEAR = 26, any = a => a[random() * a.length | 0];
const legOk = r => r.c >= 1 && r.c <= 7, KEY = (r, i) => r.p[2 * i] + ',' + r.p[2 * i + 1];
const WALK = new WeakMap(); // people on foot and how fast they go, so that drivers see a step off the kerb coming
export class Traffic {
  constructor(scene, n) {
    this.s = scene; this.n = n; this.c = []; this.j = new Map(); this.far = {}; this.pool = poolMesh(40); this.blob = new T.InstancedMesh(underGeo, underMat, 40); this.blob.frustumCulled = false; this.blob.renderOrder = 1; this.blob.visible = false; scene.add(this.pool, this.blob); beam = new T.SpotLight(0xfff0d6, 0, 55, .50, .7, 1.1); scene.add(beam, beam.target);
    const ks = [...MIX.map(q => q[0])]; let i = 0; const step = () => { if (i >= ks.length * 2) return; const k = ks[i >> 1]; if (TWO[k]) model(k, i & 1); else { carReady(k); if (!cutter) model(k, i & 1); } i++; setTimeout(step, 40); }; setTimeout(step, 300); // build models a little at a time
  }
  legs(c) { // keep the next 45 m of road known, so corners are seen coming
    let L = 0; for (const l of c.path) L += l.l; while (L < 45 + c.s) { const q = c.path[c.path.length - 1], j = q.i + q.dir, opt = []; for (const [r, i] of W.nextRoads(q.r, j)) { if (!legOk(r)) continue; for (const d of r.f & 4 ? [1] : [1, -1]) { const n = i + d; if (n < 0 || n >= r.p.length / 2 || r === q.r && d == -q.dir) continue; const l = this.leg(r, i, d), t = abs(wrap(l.a - q.a)); if (t > 2.4 || r.w < c.wid * .5 + .9 || c.len > 5.3 && r.c > 5) continue; opt.push([l, (t < .4 ? 5 : 1) * (r.c <= q.r.c ? 1.5 : .6)]); } } if (!opt.length) return; let s = opt.reduce((a, o) => a + o[1], 0) * random(), o = opt[0]; for (o of opt) if ((s -= o[1]) <= 0) break; c.path.push(o[0]); L += o[0].l; }
  }
  leg(r, i, dir) { const p = r.p, j = i + dir, ax = p[2 * i], az = p[2 * i + 1], x = p[2 * j] - ax, z = p[2 * j + 1] - az, l = hypot(x, z) || .01; return {r, i, dir, ax, az, dx: x / l, dz: z / l, l, a: atan2(x, z)}; }
  lane(c, l) { return clamp((l.r.f & 4 ? .25 : .5) * l.r.w * (c.k == 'bike' ? 1.3 : 1) + (c.lat || 0), l.r.f & 4 || c.go ? -l.r.w + c.wid / 2 : c.wid / 2 + .15, max(.2, l.r.w - c.wid / 2 - .15) + (c.verge || 0)); }
  spawn(px, pz) {
    const a = random() * 6.28, d = 95 + random() * 185, q = W.roadAt(px + cos(a) * d, pz + sin(a) * d, 45, r => r.c >= 1 && r.c <= 6 && !(r.f & 1)); if (!q) return; let k = random() * MIX.reduce((s, m) => s + m[1], 0), kind = 'hatch'; for (const [n, w] of MIX) if ((k -= w) <= 0) { kind = n; break; }
    if ((kind == 'bus' || kind == 'lorry' || kind == 'foodtruck') && q.r.c > 5 || kind == 'bicycle' && q.r.c < 4 || (SPEC[kind]?.wid || 0) * .5 + .9 > q.r.w) kind = 'mini'; if (!made(kind)) { carReady(kind); if (cutter) return; } const dir = q.r.f & 4 || random() < .5 ? 1 : -1, l = this.leg(q.r, dir > 0 ? q.i : q.i + 1, dir), t = random() * l.l, wid = (TWO[kind] || SPEC[kind]).wid, o = this.lane({k: TWO[kind] ? 'bike' : '', wid}, l), x = l.ax + l.dx * t + l.dz * o, z = l.az + l.dz * t - l.dx * o; if (this.c.some(o => hypot(o.x - x, o.z - z) < 8 + (o.len + 6) / 2) || hypot(x - px, z - pz) < 70) return;
    const c = TWO[kind] ? makeBike(any(BCOL), kind) : makeCar(kind, kind == 'van' || kind == 'lorry' ? (random() < .7 ? 0xf1f1ee : 0x2c5aa0) : kind == 'bus' ? 0xe23a86 : kind == 'taxi' ? 0xa81c22 : kind == 'foodtruck' ? any([0x1f6f6a, 0xb8432a, 0x3a5f9a]) : any(COL)); Object.assign(c, {path: [l], s: t, x, z, yaw: l.a, v: 5, cruise: .85 + random() * .2, lat: 0}); this.legs(c); c.sh.rider.visible = true; this.s.add(c.g); place(c); this.c.push(c);
  }
  drop(i) { const c = this.c[i]; this.s.remove(c.g); (pool[c.kind] ??= []).push(c.sh); this.c.splice(i, 1); }
  update(dt, px, pz, obst) {
    if (dt > 0) for (const o of obst) if (!o.len) { let m = WALK.get(o); if (!m) WALK.set(o, m = {x: o.x, z: o.z, vx: 0, vz: 0}); const vx = (o.x - m.x) / dt, vz = (o.z - m.z) / dt, k = min(1, dt * 8); if (hypot(vx, vz) < 9) { m.vx += (vx - m.vx) * k; m.vz += (vz - m.vz) * k; } m.x = o.x; m.z = o.z; }
    const me = driven?.ridden && obst.includes(driven) ? driven : null, wide = (o, a) => o.len ? 2 * (abs(sin(o.yaw - a)) * o.len / 2 + abs(cos(o.yaw - a)) * o.wid / 2) : .5; if (me) obst = obst.filter(o => o === me || o.len || hypot(o.x - me.x, o.z - me.z) > .6); // who sits in the car is not somebody standing on the road
    if (this.c.length < this.n && random() < dt * 6) this.spawn(px, pz); const now = this.t = (this.t || 0) + dt; for (const [k, o] of this.j) if (now > o.t || !this.c.includes(o.c)) this.j.delete(k); const night = NIGHT.value > .12;
    for (let q = this.c.length - 1; q >= 0; q--) {
      const c = this.c[q], dp = hypot(c.x - px, c.z - pz); if (dp > 330 || c.dead && dp > 45) { this.drop(q); continue; } const [acc, , brk, grip, wb, lock] = c.dyn, bike = c.k == 'bike';
      // progress along the route
      let l = c.path[0]; c.s = max(c.s, (c.x - l.ax) * l.dx + (c.z - l.az) * l.dz); const off = n => abs((c.x - n.ax) * n.dz - (c.z - n.az) * n.dx - this.lane(c, n)), on = n => (c.x - n.ax) * n.dx + (c.z - n.az) * n.dz;
      while (c.path.length > 1) { const n = c.path[1], p = on(n); if (c.s < l.l && !(p > 0 && off(n) < off(l))) break; c.s = clamp(p, 0, n.l); c.path.shift(); l = n; } this.legs(c); const end = c.path.length < 2 || c.path.reduce((a, b) => a + b.l, -c.s) < 12; if (end && dp > 45) c.dead = 1;
      let hard = 0, want = min(W.SPEED[l.r.c] * .85 * c.cruise * (bike ? 1.1 : 1), c.kind == 'bicycle' ? 4.6 : c.len > 5.4 ? 11 : 99), s = -c.s, prev = null, sig = 0; const dec = 2.2;
      // corners and junctions ahead
      for (const n of c.path) { if (prev) { const d = max(0, s), t = abs(wrap(n.a - prev.a)); if (t > .6 && d < 26 && !sig) sig = sign(wrap(n.a - prev.a)); if (t > .3) want = min(want, sqrt(lerp(7, 3.2, smooth(.3, 1.5, t)) ** 2 * (c.len > 6 ? .6 : 1) + 2 * dec * d)); const near = W.nextRoads(prev.r, prev.i + prev.dir), arms = near.reduce((a, [r, i]) => a + (r.c > 7 ? 0 : (i > 0) + (i < r.p.length / 2 - 1)), 0);
          if (arms > 2 && d < 30) { want = min(want, sqrt(8.5 ** 2 + 2 * dec * d)); const k = KEY(n.r, n.i), h = this.j.get(k), best = min(...near.map(e => e[0].c)), minor = prev.r.c > best; if (d < 16) { const cross = h && h.c !== c && abs(cos(h.a - prev.a)) < .8; let hold = cross; if (!cross && minor) for (const o of this.c) if (o !== c && abs(cos(o.yaw - prev.a)) < .75 && hypot(o.x - n.ax, o.z - n.az) < 8 + o.v * 1.6 && (n.ax - o.x) * sin(o.yaw) + (n.az - o.z) * cos(o.yaw) > 0 && o.v > 1) { hold = true; break; } if (hold && (c.wait = (c.wait || 0) + dt) < 9 && d > 3) want = min(want, sqrt(2 * dec * max(0, d - c.len / 2 - max(...near.map(e => e[0].w)) - 2))); else if (!h || h.c === c || c.wait >= 9) { this.j.set(k, {c, a: prev.a, t: now + 1.2}); if (!hold) c.wait = 0; } } } }
        prev = n; s += n.l; if (s > 40) break; }
      const red = this.halt?.(c) ?? null; if (red !== null) { const q = red < .7 ? 0 : sqrt(2 * dec * (red - .6)); if (c.v > q + .6) hard = 1; want = min(want, q); }
      // whoever is in front; motorbikes look for room beside slow cars
      const fx = sin(c.yaw), fz = cos(c.yaw); let lat = 0, block = null, blockSd = 0; for (const list of [obst, this.c]) for (const o of list) {
        if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, see = 9 + c.v * 1.7, ow = o.path ? o.wid : wide(o, c.yaw), ol = o.len || .5; if (o === me) continue; if (hypot(dx, dz) > see + (c.len + ol) / 2) continue; let f = dx * fx + dz * fz, sd = dx * fz - dz * fx;
        if (abs(sd) > .5) { let s0 = -c.s; for (const n of c.path) { const al = (o.x - n.ax) * n.dx + (o.z - n.az) * n.dz, ac = (o.x - n.ax) * n.dz - (o.z - n.az) * n.dx - this.lane(c, n); if (al > 0 && al < n.l && s0 + al > 0 && abs(ac) < abs(sd)) { f = s0 + al; sd = ac; } s0 += n.l; if (s0 > see) break; } } // round the corner: measure along the route
        const gap = f - (c.len + ol) / 2; if (f < 0 || gap > see) continue;
        if (!o.len) { const near = c.wid / 2 + .45; // somebody on foot: stop for them, slow down for one at the edge of the road; after a while drive round them slowly
          const m = WALK.get(o), t = min(1.8, max(0, gap) / max(c.v, 1) + .4), sp = m ? sd + (m.vx * fz - m.vz * fx) * t : sd; // where they will be when I get there
          if (abs(sd) < near || abs(sd) < 4 && (abs(sp) < near || sp * sd < 0)) { if (c.go && abs(sd) > c.wid / 2 + .15) { want = min(want, 1.4); continue; } const q = gap < 1.5 ? 0 : sqrt(2 * 3.4 * (gap - 1.5)); if (c.v > q + .4) hard = 1; want = min(want, q); if (abs(sd) < near) { block = o; blockSd = sd; } } else if (abs(sd) < near + .45 && gap < 9) want = min(want, 5); continue; }
        const room = (c.wid + ow) / 2 + (bike ? .22 : .35), face = o.yaw === undefined ? 1 : cos(o.yaw - c.yaw), ov = o.v ? o.v * max(0, face) : 0; if (o.path && o.path[0].r !== l.r && face > .5 && gap < 2 && abs(sd) < room + .9) want = min(want, ov * .6); // lanes joining: the one behind lets the other in
        if (face < -.3 && abs(sd) > .5) { if (abs(sd) < room && gap < 6) want = min(want, 2.5); continue; } // tight for two: both creep past
        if (abs(sd) > room || face < -.3 && gap > 5) { if (bike && c.lat && gap < 4 && abs(sd) < room + .7) lat = c.lat; continue; }
        if (bike && ow > 1 && face > .7 && ov < c.v + 1 && gap < 12) { const base = this.lane({...c, lat: 0}, l), w = l.r.w, mine = this.lane(c, l), need = (ow + c.wid) / 2 + .30, L = mine + sd + need, Rr = mine + sd - need; lat = L < w - .4 ? L - base : Rr > (l.r.f & 4 ? -w : -.3) ? Rr - base : 0; if (lat) { want = min(want, gap < .5 ? 0 : max(1.3, sqrt(ov * ov + 2 * dec * max(0, gap - 1)))); continue; } }
        const still = !o.path && !o.v; if (c.go && c.goBy === o) { want = min(want, 3); continue; } want = min(want, max(0, gap < (still ? 3.6 : 1.6) ? 0 : sqrt(ov * ov + 2 * dec * max(0, gap - (still ? 3.8 : 1.8) - c.v * .55)))); if (still && gap < 15) { block = o; blockSd = sd; } }
      // The player's car has the right of way, wherever it stands and however it drives: look along my own way for the first place where the two would touch, now or when I get there.
      let meGap = 99; if (me && dp < 60) { const mv = me.v || 0, ms = sin(me.yaw), mk = cos(me.yaw), D = 11 + c.v * .9 + c.v * c.v / 5, tl = c.go || 0, box = {x: 0, z: 0, yaw: 0, len: c.len + .5, wid: c.wid + (c.go ? .25 : .5)}, fut = {x: 0, z: 0, yaw: me.yaw, len: me.len, wid: me.wid}, beh = (me.x - c.x) * fx + (me.z - c.z) * fz < -.2 * c.len; let base = -c.s, i = 0;
        if (dp < D + (c.len + me.len) / 2 + abs(mv) * 2.2) for (let d = .3; d < D && meGap > 90; d += .8) { while (i < c.path.length - 1 && d - base > c.path[i].l) { base += c.path[i].l; i++; } const n = c.path[i], a = d - base, lt = c.lat; c.lat += clamp(tl - lt, -d * .4, d * .4); let o = this.lane(c, n); c.lat = lt; if (!i) o += ((c.x - n.ax) * n.dz - (c.z - n.az) * n.dx - this.lane(c, n)) * max(0, 1 - d / (c.go ? 4 : 7)); box.x = n.ax + n.dx * a + n.dz * o; box.z = n.az + n.dz * a - n.dx * o; box.yaw = n.a;
          const along = max(0, mv * cos(me.yaw - n.a)); let q = null; if (overlap(box, me)) { if (d < 1 && beh) break; q = sqrt(along * along + 2 * dec * max(0, d - (mv > .5 ? 1.2 : c.go ? .4 : 4 + wide(me, n.a)) - (along > 1 ? c.v * .4 : 0))); } else if (abs(mv) > .8 && !(along > 2 && d > c.v * 2)) { const t = min(2.2, d / max(c.v, 3)); for (const u of [t * .7, t]) { fut.x = me.x + ms * mv * u; fut.z = me.z + mk * mv * u; if (overlap(box, fut)) { if (d < 2 && beh) break; q = sqrt(2 * dec * max(0, d - 1.4)); break; } } }
          if (q === null) continue; meGap = d; if (c.v > q + .5) hard = 1; want = min(want, q); const across = (me.x - n.ax) * n.dz - (me.z - n.az) * n.dx - this.lane(c, n); if (abs(mv) < 1.2 && d < 16) { block = me; blockSd = across; } else if (cos(me.yaw - n.a) < -.3 && !c.go) lat = max(lat, min(1.6, (wide(me, n.a) + c.wid) / 2 + .4 + across)); /* somebody comes on my side: over to the kerb */ }
        if (c.go && c.goBy === me && want < .8 && meGap < 90 && !overlap({x: c.x + fx * .5, z: c.z + fz * .5, yaw: c.yaw + (c.wr || 0) * .3, len: c.len, wid: c.wid}, me, .1)) { want = .8; hard = 0; } // squeezing past, a hand's breadth is enough
        // too close to swing out: back a little first, when nobody stands behind
        if (c.go && c.goBy === me && c.v < .1 && want < .1) c.jam = (c.jam || 0) + dt; else if (!(c.rev > 0)) c.jam = 0; if (c.jam > 1.2 && !(c.rev > 0) && !this.c.some(o => o !== c && overlap({x: c.x - fx * 2.4, z: c.z - fz * 2.4, yaw: c.yaw, len: c.len, wid: c.wid}, o, .2))) { c.rev = 2.6; c.jam = -2; }
        if (c.rev > 0) { c.rev -= dt; want = 0; c.v = 0; const b = min(1, c.rev * 2) * dt, u = {x: c.x - fx * b, z: c.z - fz * b, yaw: c.yaw, len: c.len, wid: c.wid}; if (!overlap(u, me, .1) || beh) { c.x = u.x; c.z = u.z; c.s = max(0, c.s - b); } }
        c.held = meGap < 90 && c.v < 1.5 ? (c.held || 0) + dt : 0; if (c.held > 1.1 && !(now < c.horn) && !(now < this.horn)) { c.horn = now + 25; this.horn = now + 4; if (dp < 40) this.honk?.(c, dp); } }
      // a car that stands in the way, or a person who stays: wait a little, then go round when nothing comes the other way
      if (block) c.wait2 = (c.wait2 || 0) + dt; else if (!c.go) c.wait2 = max(0, (c.wait2 || 0) - dt * .4);
      if (block && !c.go && red === null && c.wait2 > (block === me ? 2 : block.len ? .6 : 3)) { const mine = this.lane({...c, lat: 0}, l), at = this.lane(c, l), w = l.r.w - c.wid / 2 - .1, need = (wide(block, l.a) + c.wid) / 2 + .6, L = at + blockSd + need, Rr = at + blockSd - need, one = l.r.f & 4, free = one || !this.c.some(o => o !== c && cos(o.yaw - c.yaw) < .3 && hypot(o.x - c.x, o.z - c.z) < 42 && (o.x - c.x) * fx + (o.z - c.z) * fz > -4); c.verge = 0; if (L < w) c.go = L - mine || .01; else if (free && Rr > -w) c.go = Rr - mine; else if (c.wait2 > 5 && L < w + 2 && [2, 5, 8].every(d => !W.collide({x: c.x + fx * d + fz * (L - at), z: c.z + fz * d - fx * (L - at)}, c.wid / 2))) { c.verge = 2; c.go = L - mine; } /* one wheel on the verge, as people do */ if (c.go) { c.goBy = block; c.goT = 0; c.goX = block.x; c.goZ = block.z; } }
      if (c.go) { lat = c.go; c.goT += dt; const o = c.goBy, ol = o.len || .5; if ((o.x - c.x) * fx + (o.z - c.z) * fz < -(c.len + ol) / 2 - .8 || c.goT > 20 || hypot(o.x - c.x, o.z - c.z) > 30 || o === me && hypot(o.x - c.goX, o.z - c.goZ) > .8) { c.go = 0; c.wait2 = 0; c.verge = 0; } else { want = min(want > .1 || block !== o ? want : 9, abs(c.lat - lat) > .5 ? 1.3 : 3.5); if (!sig) sig = lat > c.lat ? 1 : -1; } }
      c.lat += clamp(lat - c.lat, -1, 1) * min(1.6, .15 + c.v * (c.go ? .9 : .5)) * dt; if (end && dp <= 45 && c.path.length < 2) want = min(want, max(0, (l.l - c.s) * .6)); // the sideways step that all going round needs
      // it takes a moment before the next one pulls off
      if (c.shock > 0) { c.shock -= dt; want = 0; } if (c.haz > 0) c.haz -= dt; if (c.v < .25 && want > .6) { c.lag = (c.lag ?? .2 + random() * .45) - dt; if (c.lag > 0) want = 0; } else c.lag = undefined;
      // last look: nobody drives into the side of another
      if (want > 0 || c.v > 0) { const t = min(1.1, .25 + c.v * .09), a = c.wr || 0, q = {x: c.x + sin(c.yaw + a * t / 2) * (c.v * t + .5), z: c.z + cos(c.yaw + a * t / 2) * (c.v * t + .5), yaw: c.yaw + a * t, len: c.len, wid: c.wid}; for (const list of [this.c, obst]) for (const o of list) { if (o === c || o === me || abs(o.x - c.x) + abs(o.z - c.z) > 26) continue; const ahead = (o.x - c.x) * fx + (o.z - c.z) * fz; if (!o.len) { const m = WALK.get(o), u = {x: o.x + (m ? m.vx * t : 0), z: o.z + (m ? m.vz * t : 0), yaw: 0, len: .5, wid: .5}; if (ahead > c.len / 2 - .4 && overlap(q, u, .1) && !overlap(c, {...u, x: o.x, z: o.z})) { want = 0; hard = 1; break; } continue; } const his = -(o.x - c.x) * sin(o.yaw) - (o.z - c.z) * cos(o.yaw); if (ahead < 0 || o.path && his > 0 && ahead / c.len < his / o.len) continue; /* the other sees me first */ const u = {x: o.x + sin(o.yaw) * (o.v || 0) * t, z: o.z + cos(o.yaw) * (o.v || 0) * t, yaw: o.yaw, len: o.len, wid: o.wid}; if (overlap(q, u, o.path ? .12 : .03) && !(overlap(c, o) && (c.stuck || 0) > 3)) { want = 0; hard = 1; break; } } }
      c.stuck = want < .4 && red === null ? (c.stuck || 0) + dt : max(0, (c.stuck || 0) - dt * 2); if (c.stuck > 16) c.dead = 1;
      const pv = c.v; c.v = max(0, c.v + clamp((want - c.v) * (hard ? 9 : 2), -brk, min(acc, 2.8)) * dt); if (want < .05 && c.v < .12) c.v = 0;
      // steer at a point ahead in the lane, like a driver does
      let ah = c.s + max(wb * 1.05, 2.4 + c.v * .62), t = l; for (const n of c.path) { t = n; if (ah <= n.l) break; ah -= n.l; } const o = this.lane(c, t), al = min(ah, t.l + 5), tx = t.ax + t.dx * al + t.dz * o - c.x, tz = t.az + t.dz * al - t.dx * o - c.z, er = wrap(atan2(tx, tz) - c.yaw), D = max(2, hypot(tx, tz)); const to = clamp(Math.atan(2 * wb * sin(er) / D), -lock, lock); c.steer += (to - c.steer) * min(1, dt * 7); c.wr = c.v / wb * tan(c.steer); const x0 = c.x, z0 = c.z, y0 = c.yaw; c.yaw += c.wr * dt; c.x += sin(c.yaw) * c.v * dt; c.z += cos(c.yaw) * c.v * dt;
      if (me && dp < 14 && c.v > 0) { const q = overlap(c, me, .1); if (q && sin(c.yaw) * q[0] + cos(c.yaw) * q[1] < .1) { c.x = x0; c.z = z0; c.yaw = y0; c.v = 0; c.wr = 0; } } // never the last hand's breadth
      const m = this.lane(c, l), offx = (c.x - l.ax) * l.dz - (c.z - l.az) * l.dx - m; if (abs(offx) > 9) c.dead = 1; // lost its road
      c.brk = c.v < pv - .8 * dt || c.v < .3; c.near = dp < (c.near ? NEAR + 5 : NEAR); if (!sig && abs(c.steer) > .3 && c.v > 1) sig = c.sig || 0; c.sig = sig; lamps(c, night, c.brk, c.kind != 'bicycle' && (now * 1.45 + c.cruise * 9) % 1 < .55 ? c.haz > 0 ? 2 : sig : 0); c.g.visible = c.near; if (c.near) place(c, dt); else { stand(c, dt); c.sp = null; if (bike) c.g.rotation.z += (-clamp(atan2(c.v * c.wr, 9.8), -.52, .52) - c.g.rotation.z) * min(1, dt * 6); c.pv = c.v; c.spin = (c.spin + c.v * dt / (bike ? TWO[c.kind] : SPEC[c.kind]).R) % (2 * PI); }
    }
    // distant traffic: one instanced draw per model; lamps' light on the road: one draw for all
    let n = 0, nb = 0; const N = {}; for (const c of this.c) {
      c.g.updateMatrix(); if (night && n < 40 && c.kind != 'bicycle') this.pool.setMatrixAt(n++, _m.copy(c.g.matrix).multiply(at(0, 0, c.len / 2 - .4, 0, 0, 0, c.k == 'bike' ? [.6, 1, .8] : 1))); if (c.near) continue;
      let f = this.far[c.kind]; if (!f) this.s.add(f = this.far[c.kind] = farMesh(c.kind, 40)); const i = N[c.kind] ??= 0; if (i < 40) { farPut(f, c, i); N[c.kind]++; } if (nb < 40) this.blob.setMatrixAt(nb++, _m.copy(c.g.matrix).multiply(at(0, .03, 0, 0, 0, 0, [c.wid * (c.k == 'bike' ? .9 : 1.25), 1, c.len * 1.1]))); }
    this.blob.count = nb; this.blob.visible = nb > 0; this.blob.instanceMatrix.needsUpdate = true;
    for (const k in this.far) { const f = this.far[k], g = f.geometry, A = g.attributes; g.instanceCount = N[k] || 0; if (f.visible = !!N[k]) A.iA.needsUpdate = true; } this.pool.count = n; this.pool.visible = n > 0; this.pool.instanceMatrix.needsUpdate = true;
  }
}
setBike(parkedBike, (x, z) => W.groundY(x, z));
