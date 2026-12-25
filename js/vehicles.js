// Vehicles: every body is one smooth skin (lofted rings, B-spline between them) that is cut by
// signed distance shapes into paint, glass, lamps and trim. Right-hand drive, traffic keeps left.
// Vehicle space: +z forward, +x is the LEFT side, -x the RIGHT (driver) side, y = 0 is the road.
import * as T from 'three';
import {Fn, If, attribute, uniform, positionGeometry, float, vec2, vec3, vec4, mix, smoothstep, step, clamp as sat, fract, floor, dot, length, fwidth, select, frontFacing, texture, normalize, normalGeometry, modelWorldMatrixInverse, cameraPosition, positionLocal, transformNormalToView, atan as atanN, sin as sinN, cos as cosN, max as maxN} from 'three/tsl';
import * as W from './world.js';import {setBike, tip as tipOver} from './street.js';import {floorAt} from './floor.js';

const {sin, cos, abs, min, max, hypot, sqrt, PI, atan2, tan, sign, random} = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const wrap = a => atan2(sin(a), cos(a));

// ---------- materials ----------
// One shader draws paint, rubber, chrome, lamps and cloth. Per vertex: colour, mt = roughness, metalness, coat, kind;
// aux = distance to the nearest panel gap, distance to the nearest window (both metres).
const K = {none: 0, paint: 1, head: 2, tail: 3, brake: 4, ind: 5, grille: 6, mesh: 7, corr: 8, refl: 9, cloth: 10, tread: 11, rev: 12, shirt: 14, paint2: 15, bezel: 16, pane: 17, skin: 18, roll: 19, plate: 20};
const mk = (hex, r, m = 0, coat = 0, k = 0) => { const c = new T.Color(hex); return {c: [c.r, c.g, c.b], r, m, coat, k}; };
const M = {
  paint: mk(0xffffff, .42, .25, 1, K.paint), black: mk(0x17181a, .62, 0, 0), gloss: mk(0x08090a, .12, 0, 1), rubber: mk(0x131313, .88), tread: mk(0x151515, .92, 0, 0, K.tread),
  under: mk(0x0b0b0c, .95), alloy: mk(0xb4b8bb, .32, .85, .4), steel: mk(0x8d9194, .45, .8), dark: mk(0x3b3e41, .45, .75), chrome: mk(0xe4e6e8, .08, 1), refl: mk(0x9aa0a5, .16, .95, 0, K.refl), head: mk(0xf4f6f8, .1, .2, 1, K.head),
  tail: mk(0x7a0a08, .22, 0, 1, K.tail), brake: mk(0x650807, .22, 0, 1, K.brake), ind: mk(0xc2610a, .25, 0, 1, K.ind), rev: mk(0xb9bcbe, .2, .3, 1, K.rev), grille: mk(0x0d0e0f, .5, 0, 0, K.grille), mesh: mk(0x0d0e0f, .6, 0, 0, K.mesh),
  seat: mk(0x4a4c50, .92, 0, 0, K.cloth), trim: mk(0x2b2c2f, .8), mirror: mk(0xaab4bd, .04, 1), corr: mk(0xd9dbda, .5, .1, .2, K.corr), white: mk(0xe9e9e4, .5, 0, .5), engine: mk(0x7d8084, .5, .6),
  skin: mk(0xa06c4c, .62, 0, 0, K.skin), hair: mk(0x0e0c0b, .55), bezel: mk(0x0c0d0f, .3, 0, .12, K.bezel), pane: mk(0x0a0d0f, .06, 0, 1, K.pane), yellow: mk(0xe0a312, .42, .05, 1, K.paint2), cream: mk(0xe9e2cf, .45, 0, .8, K.paint2), ruby: mk(0x9c1a17, .42, .05, 1, K.paint2), stripe: mk(0xf0f0ec, .42, .05, 1, K.paint2), plate: mk(0x070708, .5, 0, 0, K.plate), frubber: mk(0x151515, .9, 0, 0, K.roll), falloy: mk(0x9da1a4, .4, .8, 0, K.roll), fdark: mk(0x111213, .9, 0, 0, K.roll), denim: mk(0x2a3550, .9, 0, 0, K.cloth), shoe: mk(0x1c1a19, .7), vinyl: mk(0x141416, .5, 0, .15), wood: mk(0x7b5b3c, .85), red: mk(0xa31713, .3, 0, 1),
};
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
const GL = {clear: [.02, .025, .025, .10], side: [.010, .013, .013, .46], dark: [.008, .010, .011, .72], lens: [.12, .125, .13, .04], red: [.30, .005, .003, .34], visor: [.012, .012, .013, .80], none: 0};

// ---------- geometry collector ----------
class Geo {
  constructor(glass) { this.glass = glass; this.p = []; this.n = []; this.c = []; this.m = []; this.a = []; this.i = []; }
  v(x, y, z, nx, ny, nz, mat, a = 9, b = 9) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); if (this.glass) this.c.push(...mat); else { this.c.push(...mat.c); this.m.push(mat.r, mat.m, mat.coat, mat.k); }
    this.a.push(a, b); return this.p.length / 3 - 1;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  add(g, mat, mx) { // any three geometry
    const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, v = new T.Vector3(), nm = mx && new T.Matrix3().getNormalMatrix(mx), flip = mx && mx.determinant() < 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (mx) v.applyMatrix4(mx); const {x, y, z} = v; v.fromBufferAttribute(N, i); if (mx) v.applyMatrix3(nm).normalize(); this.v(x, y, z, v.x, v.y, v.z, mat); }
    const I = g.index ? g.index.array : [...Array(P.count).keys()]; for (let i = 0; i < I.length; i += 3) flip ? this.i.push(b + I[i], b + I[i + 2], b + I[i + 1]) : this.i.push(b + I[i], b + I[i + 1], b + I[i + 2]);
    return this;
  }
  both(g, mat, mx) { this.add(g, mat, mx); return this.add(g, mat, new T.Matrix4().makeScale(-1, 1, 1).multiply(mx)); }
  build() {
    const g = new T.BufferGeometry(), F = T.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, this.glass ? 4 : 3));
    if (!this.glass) g.setAttribute('mt', new F(this.m, 4)); g.setAttribute('aux', new F(this.a, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
// rounded rectangle in x,y pushed along z, soft sides
function slab(w, h, d, r, seg = 2) {
  const g = new T.BufferGeometry(), p = [], n = [], ix = [], R = []; r = min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  for (let q = 0; q < 4; q++) for (let k = 0; k <= seg; k++) { const a = (q + k / seg) * PI / 2; R.push([(q == 0 || q == 3 ? 1 : -1) * (w / 2 - r) + cos(a) * r, (q < 2 ? 1 : -1) * (h / 2 - r) + sin(a) * r, cos(a), sin(a)]); }
  const N = R.length; for (const [x, y, a, b] of R) { p.push(x, y, d / 2, x, y, -d / 2); n.push(a, b, 0, a, b, 0); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(2 * i, 2 * i + 1, 2 * j, 2 * j, 2 * i + 1, 2 * j + 1); }
  for (const s of [1, -1]) { const b = p.length / 3; for (const [x, y] of R) { p.push(x, y, s * d / 2); n.push(0, 0, s); } for (let i = 1; i < N - 1; i++) s > 0 ? ix.push(b, b + i, b + i + 1) : ix.push(b, b + i + 1, b + i); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const pod = (w, h, d, e = .62, a = 14, b = 9) => { const g = new T.SphereGeometry(1, a, b), P = g.attributes.position, f = q => sign(q) * abs(q) ** e; for (let i = 0; i < P.count; i++) P.setXYZ(i, f(P.getX(i)) * w / 2, f(P.getY(i)) * h / 2, f(P.getZ(i)) * d / 2); g.computeVertexNormals(); return g; };
// tube through points, radius may vary; el = [rx, ry] squash; ends closed
function tube(pts, rad, seg = 6, steps = 0) {
  const V = pts.map(p => new T.Vector3(...p)), rs = Array.isArray(rad) ? rad : [rad], cu = V.length > 2 ? new T.CatmullRomCurve3(V, false, 'centripetal') : new T.LineCurve3(V[0], V[1]);
  const n = steps || (V.length > 2 ? (V.length - 1) * 3 : max(1, rs.length - 1)), f = cu.getPointAt ? null : 0, p = [], no = [], ix = [], up = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); let t0 = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = cu.getPoint(t), d = cu.getTangent(t); if (!t0) { up.set(abs(d.y) > .9 ? 1 : 0, abs(d.y) > .9 ? 0 : 1, 0); }
    a.crossVectors(up, d).normalize(); b.crossVectors(d, a).normalize(); up.copy(b); t0 = d;
    const q = t * (rs.length - 1), k = min(rs.length - 2, q | 0), r = rs.length > 1 ? lerp(rs[k], rs[k + 1], q - k) : rs[0];
    for (let j = 0; j < seg; j++) { const w = j / seg * PI * 2, x = a.x * cos(w) + b.x * sin(w), y = a.y * cos(w) + b.y * sin(w), z = a.z * cos(w) + b.z * sin(w); p.push(c.x + x * r, c.y + y * r, c.z + z * r); no.push(x, y, z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const u = i * seg + j, v = i * seg + (j + 1) % seg; ix.push(u, v, u + seg, v, v + seg, u + seg); }
  for (const e of [0, n]) { const c = p.length / 3, q = cu.getPoint(e / n), d = cu.getTangent(e / n).multiplyScalar(e ? 1 : -1); p.push(q.x, q.y, q.z); no.push(d.x, d.y, d.z); for (let j = 0; j < seg; j++) { const u = e * seg + j, v = e * seg + (j + 1) % seg; e ? ix.push(u, v, c) : ix.push(v, u, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setIndex(ix); return g;
}
// blended body along y,z: sections [z, y, halfWidth, halfHeight, squareness], cross-section lies across the path
function loft(sec, seg = 12, sub = 3, closed = true) {
  const n = (sec.length - 1) * sub, p = [], ix = [], S = t => { const i = min(sec.length - 2, t | 0), u = t - i, g = k => sec[clamp(k, 0, sec.length - 1)]; return [0, 1, 2, 3, 4].map(q => { const a = g(i - 1)[q] ?? 2, b = g(i)[q] ?? 2, c = g(i + 1)[q] ?? 2, d = g(i + 2)[q] ?? 2; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); }); };
  for (let i = 0; i <= n; i++) {
    const t = i / sub, s = S(t), a = S(max(0, t - .05)), b = S(min(sec.length - 1, t + .05)); let dz = b[0] - a[0], dy = b[1] - a[1]; const l = hypot(dz, dy) || 1; dz /= l; dy /= l;
    for (let j = 0; j < seg; j++) { const w = j / seg * 2 * PI, e = 2 / max(1.2, s[4]), c = cos(w), q = sin(w), x = max(0, s[2]) * sign(c) * abs(c) ** e, h = max(0, s[3]) * sign(q) * abs(q) ** e; p.push(x, s[1] + h * dz, s[0] - h * dy); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const u = i * seg + j, v = i * seg + (j + 1) % seg; ix.push(u, v, u + seg, v, v + seg, u + seg); }
  if (closed) for (const e of [0, n]) { const c = p.length / 3, s = S(e / sub); p.push(0, s[1], s[0]); for (let j = 0; j < seg; j++) { const u = e * seg + j, v = e * seg + (j + 1) % seg; e ? ix.push(u, v, c) : ix.push(v, u, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// lathe about the x axis: profile [[radius, x], ...]
const lathe = (pr, seg) => { const g = new T.LatheGeometry(pr.map(q => new T.Vector2(...q)), seg); g.rotateZ(-PI / 2); return g; };
// sheet from a function u,v -> [x,y,z], two sided
function sheet(f, nu, nv) {
  const p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// ---------- 2D distances ----------
function poly(pts, r = 0) { // rounded polygon, negative inside
  const n = pts.length; let ar = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - a[1] * b[0]; } const s = sign(ar), q = pts.map(([x, y], i) => {
    if (!r) return [x, y]; const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = [x - a[0], y - a[1]], v = [b[0] - x, b[1] - y], lu = hypot(...u), lv = hypot(...v), n1 = [-u[1] / lu * s, u[0] / lu * s], n2 = [-v[1] / lv * s, v[0] / lv * s], d = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [x + (n1[0] + n2[0]) / d * r, y + (n1[1] + n2[1]) / d * r]; });
  return (x, y) => { let d = 1e9, c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = q[i], [bx, by] = q[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12)), dx = wx - ex * t, dy = wy - ey * t; d = min(d, dx * dx + dy * dy); if ((ay > y) != (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return (c ? -1 : 1) * sqrt(d) - r; };
}
const seg2 = (ax, ay, bx, by) => (x, y) => { const ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); return hypot(x - ax - ex * t, y - ay - ey * t); };
const curve = k => x => { let i = 0; const n = k.length; if (x <= k[0][0]) return k[0][1]; if (x >= k[n - 1][0]) return k[n - 1][1]; while (x > k[i + 1][0]) i++; const [x0, y0] = k[i], [x1, y1] = k[i + 1], h = x1 - x0, d = j => { if (j <= 0 || j >= n - 1) return (k[min(n - 1, j + 1)][1] - k[max(0, j - 1)][1]) / (k[min(n - 1, j + 1)][0] - k[max(0, j - 1)][0]); return (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0]); }, t = (x - x0) / h, t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + d(i) * h * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + d(i + 1) * h * (t3 - t2); };

// ---------- the skin ----------
// Ring parameter a: 0 front centre, .2 front corner, .8 rear corner, 1 rear centre (left half). v walks up the control rings.
const cn = n => 2 ** (-1 / n);
function ringPt(r, a, o) {
  let x, z; if (a < .2) { const f = a / .2 * cn(r.nf); x = r.w * f; z = r.lf * (1 - abs(f) ** r.nf) ** (1 / r.nf); } else if (a > .8) { const f = (1 - a) / .2 * cn(r.nr); x = r.w * f; z = -r.lr * (1 - abs(f) ** r.nr) ** (1 / r.nr); }
  else { const c0 = cn(r.nf), s = c0 - (c0 + cn(r.nr)) * (a - .2) / .6, n = s > 0 ? r.nf : r.nr; x = r.w * (1 - abs(s) ** n) ** (1 / n); z = (s > 0 ? r.lf : r.lr) * s; }
  z += r.zc; o[0] = x; o[2] = z; o[1] = typeof r.y == 'number' ? r.y : r.y(z, x, r); return o;
}
class Skin {
  constructor(rings, post) { this.R = rings; this.post = post; this.V = []; this.fc = new Map(); this.lock = new Set(); }
  pos(a, v) {
    const i = Math.floor(v), t = v - i, R = this.R, n = R.length - 1, w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], o = [0, 0, 0], e = [0, 0, 0];
    for (let k = 0; k < 4; k++) { if (!w[k]) continue; ringPt(R[clamp(i - 1 + k, 0, n)], a, e); o[0] += e[0] * w[k]; o[1] += e[1] * w[k]; o[2] += e[2] * w[k]; } return this.post ? this.post(o, a, v) : o;
  }
  vert(a, v) {
    const e = .004, p = this.pos(a, v), a1 = min(1.0, a + e), A = this.pos(a - e, v), B = a + e > 1 ? this.pos(1 - e, v).map((q, i) => i ? q : -q) : this.pos(a1, v), C = this.pos(a, max(0, v - e * 8)), D = this.pos(a, min(this.R.length - 2, v + e * 8));
    const x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], X = D[0] - C[0], Y = D[1] - C[1], Z = D[2] - C[2]; let n = [y * Z - z * Y, z * X - x * Z, x * Y - y * X]; const l = hypot(...n); n = l < 1e-9 ? [0, 1, 0] : n.map(q => q / l); if (a <= 0 || a >= 1) n[0] = 0;
    this.V.push({a, v, p, n}); return this.V.length - 1;
  }
  grid(as, vs) { const t = [], id = vs.map(v => as.map(a => this.vert(a, v))); for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < as.length - 1; i++) { const a = id[j][i], b = id[j][i + 1], c = id[j + 1][i + 1], d = id[j + 1][i]; if ((i + j) & 1) t.push([a, b, c], [a, c, d]); else t.push([a, b, d], [b, c, d]); } return t; }
  F(f) { let m = this.fc.get(f); if (!m) this.fc.set(f, m = new Map()); return i => { let r = m.get(i); if (r === undefined) { const V = this.V[i]; m.set(i, r = f(V.p[0], V.p[1], V.p[2], V)); if (abs(r) < 2e-4) m.set(i, r = 0); } return r; }; }
  // split the edges that test(i, j, length, midpoint position) picks; both sides of an edge get the same answer, so no cracks open
  split(tris, test, passes = 3) {
    const V = this.V; for (let pass = 0; pass < passes; pass++) {
      const C = new Map(), E = (i, j) => { const k = i < j ? i * 1e6 + j : j * 1e6 + i; let r = C.get(k); if (r !== undefined) return r; const A = V[i], B = V[j], l = hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]); const a = (A.a + B.a) / 2, v = (A.v + B.v) / 2; r = test(i, j, l, () => this.pos(a, v)) ? this.vert(a, v) : -1; C.set(k, r); return r; };
      const o = []; let ch = 0; for (const [a, b, c] of tris) { const x = E(a, b), y = E(b, c), z = E(c, a), n = (x >= 0) + (y >= 0) + (z >= 0); if (!n) { o.push([a, b, c]); continue; } ch++;
        if (n == 3) o.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); else { let [A, B, D, X, Y, Z] = [a, b, c, x, y, z]; while (!(n == 1 ? X >= 0 : Z < 0)) [A, B, D, X, Y, Z] = [B, D, A, Y, Z, X]; n == 1 ? o.push([A, X, D], [X, B, D]) : o.push([X, B, Y], [A, X, D], [X, Y, D]); } } tris = o; if (!ch) break; } return tris;
  }
  dense(tris, len) { return this.split(tris, (i, j, l) => l > len); }
  // drop free vertices that a flat patch can do without (outline vertices are locked)
  thin(tris, tol = .0018, bend = .995) {
    const V = this.V, T3 = tris.map(t => t.slice()), at = new Map(), E = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    T3.forEach((t, i) => t.forEach(v => (at.get(v) || at.set(v, new Set()).get(v)).add(i))); for (let pass = 0; pass < 2; pass++) for (const [v, fs] of at) {
      const P = V[v]; if (!fs.size || this.lock.has(v) || P.a <= 0 || P.a >= 1) continue; const cnt = new Map(); for (const f of fs) for (const u of T3[f]) if (u != v) cnt.set(u, (cnt.get(u) || 0) + 1); if ([...cnt.values()].some(c => c != 2)) continue; // open border
      let best = null, bd = tol; for (const u of cnt.keys()) { const U = V[u]; if (D(U.n, P.n) < bend) continue; let ok = true, e = 0; const lu = this.lock.has(u); for (const f of fs) { const t = T3[f]; if (t.includes(u)) continue; const [a, b, c] = t.map(q => V[q == v ? u : q]); if (lu && t.some(q => q != v && this.lock.has(q) && ![...at.get(q)].some(g => T3[g].includes(u)))) { ok = false; break; } const n = X(E(a.p, b.p), E(a.p, c.p)), l = hypot(...n), l1 = hypot(...E(a.p, b.p)), l2 = hypot(...E(b.p, c.p)), l3 = hypot(...E(c.p, a.p)); if (l < .12 * max(l1, l2, l3) ** 2 || D(n, a.n) < .94 * l || D(n, b.n) < .94 * l || D(n, c.n) < .94 * l) { ok = false; break; } e = max(e, abs(D(n, E(a.p, P.p))) / l); } if (ok && e < bd) { bd = e; best = u; } }
      if (best === null) continue; for (const f of [...fs]) { const t = T3[f]; if (t.includes(best)) { for (const q of t) at.get(q).delete(f); T3[f] = null; } else { t[t.indexOf(v)] = best; at.get(best).add(f); } } fs.clear(); }
    return T3.filter(Boolean);
  }
  // exact cut along f = 0; returns [inside, outside] and keeps the outline edges in this.edge
  cut(tris, f, tol = .002, lmin = .03) {
    const F = this.F(f), V = this.V; if (tol) tris = this.split(tris, (i, j, l, mid) => { const a = F(i), b = F(j); return l > lmin && min(abs(a), abs(b)) < l * .7 && abs(f(...mid()) - (a + b) / 2) > tol; }); const m = this.fc.get(f), C = new Map(), I = [], O = []; this.edge = [];
    const X = (i, j) => { if (i > j) [i, j] = [j, i]; const k = i * 1e6 + j; let r = C.get(k); if (r !== undefined) return r; const A = V[i], B = V[j], fa = F(i); let lo = 0, hi = 1; for (let q = 0; q < 9; q++) { const t = (lo + hi) / 2, p = this.pos(lerp(A.a, B.a, t), lerp(A.v, B.v, t)); (f(p[0], p[1], p[2], {a: lerp(A.a, B.a, t), v: lerp(A.v, B.v, t)}) > 0) == (fa > 0) ? lo = t : hi = t; } const t = (lo + hi) / 2; r = this.vert(lerp(A.a, B.a, t), lerp(A.v, B.v, t)); m.set(r, 0); this.lock.add(r); C.set(k, r); return r; };
    // slide free vertices that almost touch the outline onto it: far fewer slivers
    for (const t of tris) for (let i = 0; i < 3; i++) { let a = t[i], b = t[(i + 1) % 3]; if (F(a) * F(b) >= 0) continue; if (abs(F(a)) > abs(F(b))) [a, b] = [b, a]; if (this.lock.has(a) || abs(F(a)) > .4 * abs(F(b))) continue; const A = V[a], B = V[b]; if (A.a <= 0 || A.a >= 1) continue; let lo = 0, hi = 1; const at = t => [lerp(A.a, B.a, t), lerp(A.v, B.v, t)], sa = F(a) > 0; for (let q = 0; q < 9; q++) { const m = (lo + hi) / 2, [x, y] = at(m), p = this.pos(x, y); (f(p[0], p[1], p[2], {a: x, v: y}) > 0) == sa ? lo = m : hi = m; } const [x, y] = at((lo + hi) / 2), n = this.vert(x, y); V[a] = V[n]; for (const c of this.fc.values()) c.delete(a); m.set(a, 0); this.lock.add(a); }
    tris = this.split(tris, (i, j, l, mid) => { if (l < .008) return; const a = F(i), b = F(j); if (a * b < 0) return; if (min(abs(a), abs(b)) > l) return; const c = f(...mid()); return min(a, b) >= 0 ? c < -.0015 : c > .0015; });
    const fan = (P, L) => { for (let i = 1; i < P.length - 1; i++) L.push([P[0], P[i], P[i + 1]]); };
    for (const t of tris) { const s = t.map(F); if (s.every(q => q <= 0)) I.push(t); else if (s.every(q => q >= 0)) O.push(t); else { const a = [], b = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; if (s[i] <= 0) a.push(t[i]); if (s[i] >= 0) b.push(t[i]); if (s[i] * s[j] < 0) { const x = X(t[i], t[j]); a.push(x); b.push(x); } } fan(a, I); fan(b, O); } }
    for (const t of I) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if (F(a) === 0 && F(b) === 0) this.edge.push([a, b]); } return [I, O];
  }
  // write triangles, mirrored to the right side; move(V) may shift vertices
  emit(G, tris, mat, o = {}) {
    for (const s of o.sides || [1, -1]) { const id = new Map(), g = i => { let r = id.get(i); if (r === undefined) { const V = this.V[i], p = o.move ? o.move(V) : V.p, d = o.off || 0; r = G.v(s * (p[0] + V.n[0] * d), p[1] + V.n[1] * d, p[2] + V.n[2] * d, s * V.n[0], V.n[1], V.n[2], mat, o.gap ? o.gap(V) : 9, o.seal ? o.seal(V) : 9); id.set(i, r); } return r; };
      const b = G.i.length; for (const [a, c, d] of tris) s > 0 ? G.tri(g(a), g(c), g(d)) : G.tri(g(a), g(d), g(c));
      if (o.move) { const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), N = new Map(); for (let k = b; k < G.i.length; k += 3) { const q = [G.i[k], G.i[k + 1], G.i[k + 2]], P = (v, i) => v.set(G.p[3 * i], G.p[3 * i + 1], G.p[3 * i + 2]); P(A, q[0]); P(B, q[1]).sub(A); P(D, q[2]).sub(A); B.cross(D); for (const i of q) { let n = N.get(i); if (!n) N.set(i, n = new T.Vector3()); n.add(B); } } for (const [i, n] of N) { n.normalize(); G.n[3 * i] = n.x; G.n[3 * i + 1] = n.y; G.n[3 * i + 2] = n.z; } } }
  }
  // returned edge of a hole, gives the sheet metal thickness
  wall(G, edges, depth, mat, dir) { for (const s of [1, -1]) for (const [i, j] of edges) { const A = this.V[i], B = this.V[j], q = V => dir ? [dir[0] * depth, dir[1] * depth, dir[2] * depth] : V.n.map(e => -e * depth), a = q(A), b = q(B); const e = [B.p[0] - A.p[0], B.p[1] - A.p[1], B.p[2] - A.p[2]], n = [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]], l = hypot(...n) || 1; const v = (P, d) => G.v(s * (P[0] + d[0]), P[1] + d[1], P[2] + d[2], s * n[0] / l, n[1] / l, n[2] / l, mat), z = [0, 0, 0], k = [v(A.p, z), v(B.p, z), v(B.p, b), v(A.p, a)]; s > 0 ? G.i.push(k[0], k[1], k[2], k[0], k[2], k[3]) : G.i.push(k[0], k[2], k[1], k[0], k[3], k[2]); } }
  // surface point nearest to a side (z,y) or end (x,y) position
  probe(face, u, y) { const [a0, a1] = face == 'side' ? [.17, .83] : face == 'front' ? [0, .4] : [.6, 1], g = (a, v) => { const p = this.pos(a, v); return hypot((face == 'side' ? p[2] : p[0]) - u, p[1] - y); }; let b = 1e9, A = 0, V = 0; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const a = lerp(a0, a1, i / 40), v = lerp(0, this.R.length - 4, j / 40), d = g(a, v); if (d < b) { b = d; A = a; V = v; } } for (let s = .5; s > .004; s /= 2) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 0; k < 3; k++) { const a = clamp(A + i * s * .03, 0, 1), v = max(0, V + j * s), d = g(a, v); if (d < b) { b = d; A = a; V = v; } else break; } const i = this.vert(A, V); return this.V[i]; }
}

// ---------- fleet: side view in metres from the nose, heights from the road ----------
const SPEC = {
  // small 1990s hatchback: upright, boxy, black bumpers
  mini: {len: 3.4, wid: 1.49, wb: 2.28, fo: .6, R: .262, tw: .155, sill: .20, n: [5, 6.5], gn: [6, 7], deck: [[0, .60], [.05, .655], [.4, .755], [.85, .85], [1.15, .885], [2.9, .91], [3.4, .90]], cowl: .87, ws: 1.36, rt: 2.98, rb: 3.30, roof: [[1.36, 1.355], [2.05, 1.41], [2.98, 1.365]], shd: .965, belt: 1.425, roofW: 1.15, swage: [.63, .66, .008], visor: 1, wiper: [1.02, .26], disc: 1,
    win: [[[1.20, .915], [1.50, 1.30], [2.05, 1.325], [2.05, .915]], [[2.14, .915], [2.14, 1.325], [2.74, 1.30], [2.99, .93]]], pillar: [[2.0, .91], [2.0, 1.33], [2.2, 1.33], [2.2, .91]],
    hl: {p: [[.36, .50], [.36, .625], [.70, .625], [.735, .50]], r: .02, lim: .26, b: [[.50, .562, .05]]}, ind: {p: [[.37, .40], [.37, .455], [.60, .455], [.60, .40]], lim: .3},
    fr: [{p: [[-.33, .515], [-.33, .60], [.33, .60], [.33, .515]], r: .015, m: 'grille'}, {p: [[-.46, .27], [-.46, .345], [.46, .345], [.46, .27]], r: .02, m: 'mesh'}], bump: .47, bumpR: .49, re: [],
    tl: [{p: [[.50, .60], [.50, .74], [.80, .74], [.80, .60]], r: .015, lim: 3.24, m: 'tail'}, {p: [[.50, .55], [.50, .598], [.80, .598], [.80, .55]], lim: 3.24, m: 'ind'}], door: [[1.13, .30], [1.13, .86], [1.44, 1.335], [2.08, 1.352], [2.08, .30]], door2: [[2.08, .30], [2.08, 1.352], [2.78, 1.33], [2.95, .97], [2.72, .62], [2.50, .52], [2.44, .30]],
    hood: [.62, .12, .80], hatch: {p: [[-.52, .54], [-.60, .92], [-.50, 1.335], [.50, 1.335], [.60, .92], [.52, .54]], lim: 2.9}, plate: [.42, .72], rim: 'steel', seat: [1.72, 2.55]},
  // modern compact hatchback
  hatch: {len: 3.86, wid: 1.68, wb: 2.52, fo: .74, R: .298, tw: .185, sill: .20, n: [5.4, 6], gn: [4.8, 5.6], deck: [[0, .77], [.05, .84], [.35, .925], [.95, 1.0], [1.3, 1.005], [3.2, 1.075], [3.86, 1.07]], cowl: .80, ws: 1.64, rt: 3.36, rb: 3.70, roof: [[1.64, 1.445], [2.3, 1.515], [3.36, 1.455]], belt: 1.54, roofW: 1.17, swage: [.80, .91, .019], dent: .016, crease: [.52, .40], visor: 1, bez: 1, wiper: [1.12, .30], disc: 1,
    win: [[[1.36, 1.055], [1.77, 1.385], [2.24, 1.43], [2.24, 1.075]], [[2.33, 1.075], [2.33, 1.43], [2.94, 1.40], [3.23, 1.215], [3.20, 1.12]]], pillar: [[2.2, 1.06], [2.2, 1.435], [2.37, 1.435], [2.37, 1.06]],
    hl: {p: [[.45, .665], [.41, .745], [.60, .80], [.86, .885], [.86, .775], [.76, .70]], r: .02, lim: .53, b: [[.55, .738, .046], [.67, .766, .043]]}, ind: {p: [[.60, .29], [.57, .43], [.70, .53], [.77, .52], [.79, .31]], r: .02, lim: .5, m: 'mesh'}, fog: [.665, .385, .042],
    fr: [{p: [[-.40, .69], [-.37, .755], [.37, .755], [.40, .69]], r: .015, m: 'grille'}, {p: [[-.415, .655], [-.41, .682], [.41, .682], [.415, .655]], r: .008, m: 'chrome', off: .007}, {p: [[-.47, .25], [-.54, .40], [-.42, .56], [.42, .56], [.54, .40], [.47, .25]], r: .035, m: 'mesh'}], blk: .285, re: [{p: [[-.66, .20], [-.58, .41], [.58, .41], [.66, .20]], r: .03, m: 'black'}, {p: [[.60, .445], [.60, .475], [.78, .475], [.78, .445]], r: .008, m: 'ruby'}],
    tl: [{p: [[.60, .79], [.58, .93], [.46, .95], [.45, 1.01], [.62, 1.04], [.88, 1.12], [.88, .84], [.74, .78]], r: .015, lim: 3.40, m: 'tail'}, {p: [[.46, .875], [.46, .938], [.572, .92], [.585, .86]], r: .008, lim: 3.4, m: 'ind'}], door: [[1.24, .30], [1.22, .75], [1.30, 1.0], [1.72, 1.415], [2.285, 1.452], [2.285, .30]], door2: [[2.285, .30], [2.285, 1.452], [2.98, 1.42], [3.27, 1.2], [3.10, .82], [2.84, .62], [2.74, .30]],
    hood: [.68, .22, .74], hatch: {p: [[-.58, .55], [-.66, 1.05], [-.53, 1.43], [.53, 1.43], [.66, 1.05], [.58, .55]], lim: 3.25}, plate: [.475, .73], rim: 'alloy', seat: [2.0, 2.85], spoiler: 1},
  // compact saloon
  sedan: {len: 4.42, wid: 1.73, wb: 2.6, fo: .84, R: .31, tw: .19, sill: .20, n: [5.2, 6], gn: [5, 5.2], deck: [[0, .725], [.05, .79], [.4, .87], [1.2, .95], [1.6, .955], [3.3, 1.005], [3.8, 1.035], [4.3, 1.03], [4.42, 1.0]], cowl: 1.10, ws: 1.98, rt: 3.12, rb: 3.86, roof: [[1.98, 1.405], [2.45, 1.475], [3.12, 1.415]], belt: 1.56, roofW: 1.13, swage: [.79, .88, .018], dent: .015, crease: [.50, .40], visor: 1, bez: 1, disc: 1,
    win: [[[1.64, 1.0], [2.09, 1.36], [2.50, 1.40], [2.50, 1.015]], [[2.59, 1.015], [2.59, 1.40], [3.02, 1.375], [3.46, 1.125], [3.42, 1.045]]], pillar: [[2.46, 1.0], [2.46, 1.40], [2.63, 1.40], [2.63, 1.0]],
    hl: {p: [[.47, .60], [.45, .69], [.64, .735], [.88, .815], [.88, .705], [.78, .625]], r: .02, lim: .57, b: [[.575, .66, .047], [.705, .695, .043]]}, ind: {p: [[.62, .30], [.60, .41], [.74, .43], [.80, .40], [.80, .32]], r: .02, lim: .5, m: 'mesh'}, fog: [.69, .365, .042],
    fr: [{p: [[-.36, .515], [-.44, .60], [-.44, .685], [.44, .685], [.44, .60], [.36, .515]], r: .02, m: 'grille'}, {p: [[-.46, .69], [-.46, .716], [.46, .716], [.46, .69]], r: .008, m: 'chrome', off: .007}, {p: [[-.42, .592], [-.42, .606], [.42, .606], [.42, .592]], r: .004, m: 'chrome', off: -.012}, {p: [[-.56, .255], [-.50, .40], [.50, .40], [.56, .255]], r: .03, m: 'mesh'}], blk: .285, re: [{p: [[-.64, .20], [-.56, .35], [.56, .35], [.64, .20]], r: .03, m: 'black'}, {p: [[.60, .385], [.60, .415], [.80, .415], [.80, .385]], r: .008, m: 'ruby'}, {p: [[-.42, .862], [-.42, .892], [.42, .892], [.42, .862]], r: .008, m: 'chrome', off: .006}],
    tl: [{p: [[.56, .79], [.55, .94], [.90, .985], [.90, .80], [.78, .775]], r: .02, lim: 4.02, m: 'tail'}, {p: [[.44, .805], [.43, .925], [.535, .938], [.545, .79]], r: .01, lim: 4.05, m: 'ind'}], door: [[1.42, .30], [1.40, .75], [1.50, .985], [2.05, 1.385], [2.545, 1.417], [2.545, .30]], door2: [[2.545, .30], [2.545, 1.417], [3.05, 1.39], [3.50, 1.13], [3.38, .80], [3.12, .62], [3.02, .30]],
    hood: [.70, .24, 1.04], boot: 1, hatch: {p: [[-.62, .58], [-.62, 1.2], [.62, 1.2], [.62, .58]], lim: 3.92}, plate: [.46, .70], rim: 'alloy', seat: [2.3, 3.12], shelf: 1},
  // seven seat family MPV
  mpv: {len: 4.3, wid: 1.72, wb: 2.68, fo: .80, R: .305, tw: .185, sill: .215, n: [4.5, 6], gn: [4.8, 6.5], deck: [[0, .78], [.07, .855], [.45, .97], [.95, 1.055], [1.3, 1.065], [4.3, 1.09]], cowl: .80, ws: 1.62, rt: 3.94, rb: 4.18, roof: [[1.62, 1.61], [2.4, 1.69], [3.94, 1.63]], shd: .97, belt: 1.65, roofW: 1.27, swage: [.82, .92, .016], dent: .014, crease: [.54, .42], bez: 1, wiper: [1.18, .30], disc: 1,
    win: [[[1.36, 1.11], [1.76, 1.545], [2.26, 1.60], [2.26, 1.12]], [[2.35, 1.12], [2.35, 1.60], [3.05, 1.60], [3.05, 1.12]], [[3.14, 1.12], [3.14, 1.60], [3.74, 1.57], [3.94, 1.15]]], pillar: [[2.2, 1.11], [2.2, 1.61], [3.2, 1.61], [3.2, 1.11]],
    hl: {p: [[.46, .67], [.44, .75], [.64, .80], [.88, .90], [.88, .79], [.76, .69]], r: .02, lim: .55, b: [[.59, .73, .042], [.70, .76, .036]]}, ind: {p: [[.62, .36], [.60, .46], [.74, .48], [.76, .38]], r: .01, lim: .5, m: 'gloss'},
    fr: [{p: [[-.42, .60], [-.45, .76], [.45, .76], [.42, .60]], r: .02, m: 'grille'}, {p: [[-.56, .28], [-.48, .45], [.48, .45], [.56, .28]], r: .03, m: 'mesh'}], blk: .31, re: [{p: [[-.65, .20], [-.58, .36], [.58, .36], [.65, .20]], r: .03, m: 'black'}],
    tl: [{p: [[.62, .85], [.62, 1.0], [.70, 1.30], [.88, 1.30], [.88, .85]], r: .02, lim: 4.02, m: 'tail'}], door: [[1.24, .31], [1.22, .8], [1.30, 1.06], [1.70, 1.58], [2.305, 1.632], [2.305, .31]], door2: [[2.305, .31], [2.305, 1.632], [3.095, 1.632], [3.095, .74], [2.98, .56], [2.95, .31]],
    hood: [.70, .22, .74], hatch: {p: [[-.60, .56], [-.60, 1.05], [-.56, 1.60], [.56, 1.60], [.60, 1.05], [.60, .56]], lim: 3.85}, plate: [.50, .76], rim: 'alloy', seat: [1.98, 2.78, 3.55]},
  // double cab pickup
  pickup: {len: 5.26, wid: 1.84, wb: 3.08, fo: .92, R: .372, tw: .235, sill: .40, n: [5.2, 11], gn: [5.5, 7], flare: .03, deck: [[0, .98], [.07, 1.05], [.5, 1.14], [1.3, 1.20], [1.7, 1.205], [3.5, 1.23], [5.26, 1.23]], cowl: 1.22, ws: 1.96, rt: 3.22, rb: 3.50, roof: [[1.96, 1.70], [2.4, 1.775], [3.22, 1.73]], belt: 1.62, roofW: 1.24, swage: [1.0, 1.05, .010], dent: .012, crease: [.58, .50], bez: 1, disc: 1,
    win: [[[1.78, 1.25], [2.10, 1.645], [2.50, 1.69], [2.50, 1.255]], [[2.59, 1.255], [2.59, 1.69], [3.10, 1.68], [3.27, 1.27]]], pillar: [[2.45, 1.245], [2.45, 1.70], [2.64, 1.70], [2.64, 1.245]],
    hl: {p: [[.54, .84], [.54, .98], [.74, 1.0], [.92, 1.03], [.92, .88], [.80, .84]], r: .02, lim: .42, b: [[.66, .915, .05]]}, ind: {p: [[.62, .52], [.62, .61], [.78, .61], [.78, .52]], r: .02, lim: .4, m: 'refl'},
    fr: [{p: [[-.46, .72], [-.52, .97], [.52, .97], [.46, .72]], r: .03, m: 'grille'}, {p: [[-.48, .46], [-.48, .60], [.48, .60], [.48, .46]], r: .02, m: 'mesh'}], blk: .46, re: [{p: [[-.90, .47], [-.90, .67], [.90, .67], [.90, .47]], r: .04, m: 'black', off: .035}, {p: [[-.10, 1.02], [-.10, 1.08], [.10, 1.08], [.10, 1.02]], r: .02, m: 'black', off: .004}],
    tl: [{p: [[.77, .80], [.77, 1.13], [.96, 1.13], [.96, .80]], r: .015, lim: 4.98, m: 'tail'}], door: [[1.62, .47], [1.60, .9], [1.68, 1.20], [2.06, 1.675], [2.545, 1.722], [2.545, .47]], door2: [[2.545, .47], [2.545, 1.722], [3.14, 1.71], [3.40, 1.22], [3.40, .86], [3.32, .47]],
    hood: [.76, .22, 1.15], bed: [3.60, 5.10, .76], seam: 3.52, hatch: {p: [[-.74, .69], [-.74, 1.3], [.74, 1.3], [.74, .70]], lim: 5.1}, plate: [.66, .60], rim: 'alloy', seat: [2.32, 3.0], step: 1},
  // small white delivery van
  van: {len: 4.32, wid: 1.69, wb: 2.42, fo: .82, R: .292, tw: .175, sill: .23, n: [4.4, 9], gn: [5, 10], deck: [[0, .84], [.06, .91], [.35, 1.02], [.62, 1.08], [1.0, 1.09], [4.32, 1.12]], cowl: .47, ws: 1.18, rt: 4.18, rb: 4.27, roof: [[1.18, 1.80], [1.9, 1.90], [4.18, 1.88]], shd: .985, belt: 1.655, roofW: 1.44, swage: [.70, .72, .010], dent: .010, disc: 1,
    win: [[[1.02, 1.13], [1.32, 1.70], [1.86, 1.75], [1.86, 1.14]]],
    hl: {p: [[.46, .66], [.44, .80], [.66, .84], [.88, .90], [.88, .74], [.80, .66]], r: .02, lim: .42, b: [[.62, .745, .055]]}, ind: {p: [[.52, .42], [.52, .50], [.70, .50], [.70, .42]], r: .02, lim: .4},
    fr: [{p: [[-.40, .68], [-.40, .76], [.40, .76], [.40, .68]], r: .02, m: 'grille'}, {p: [[-.46, .30], [-.42, .42], [.42, .42], [.46, .30]], r: .02, m: 'mesh'}], blk: .27, bump: .56, bumpR: .50, re: [],
    tl: [{p: [[.71, .84], [.71, 1.0], [.90, 1.0], [.90, .84]], r: .01, lim: 4.02, m: 'tail'}, {p: [[.71, 1.005], [.71, 1.08], [.90, 1.08], [.90, 1.005]], lim: 4.02, m: 'ind'}], door: [[1.05, .33], [1.0, .62], [.93, 1.05], [1.27, 1.74], [1.90, 1.79], [1.90, .33]], door2: [[2.02, .36], [2.02, 1.76], [2.94, 1.76], [2.94, .36]],
    hood: [.68, .16, .45], hatch: {p: [[-.68, .54], [-.68, 1.80], [.68, 1.80], [.68, .54]], lim: 4.15}, plate: [.48, .68], rim: 'steel', seat: [1.55]},
  // cab of the small lorry, the cargo body is added behind it
  lorry: {len: 5.5, cab: 1.72, wid: 1.76, wb: 2.85, fo: 1.0, R: .365, tw: .20, sill: .48, n: [5.5, 10], gn: [6, 10], deck: [[0, 1.16], [.05, 1.21], [.3, 1.24], [1.72, 1.26]], cowl: .07, ws: .42, rt: 1.60, rb: 1.68, roof: [[.42, 1.98], [.9, 2.07], [1.6, 2.05]], shd: .985, belt: 1.725, roofW: 1.50, swage: [.98, .98, .008],
    win: [[[.36, 1.28], [.56, 1.86], [1.36, 1.92], [1.36, 1.30]]], hl: {p: [[.48, .68], [.48, .84], [.82, .84], [.82, .68]], r: .03, lim: .26, b: [[.61, .76, .06]]}, ind: {p: [[.49, .60], [.49, .655], [.80, .655], [.80, .60]], r: .01, lim: .26},
    fr: [{p: [[-.42, .72], [-.42, .84], [.42, .84], [.42, .72]], r: .02, m: 'grille'}], bump: .60, re: [], tl: [], door: [[.34, .62], [.30, 1.1], [.48, 1.92], [1.42, 1.97], [1.42, .86], [1.36, .74], [.62, .62]], plate: [.52, .62], rim: 'steel', seat: [1.12]},
  bus: {len: 10.8, wid: 2.5, wb: 5.6, fo: 2.55, R: .47, tw: .28, sill: .33, n: [11, 16], gn: [11, 16], deck: [[0, 1.12], [.05, 1.16], [.4, 1.18], [10.8, 1.18]], cowl: .05, ws: .26, rt: 10.7, rb: 10.77, roof: [[.26, 2.94], [1.2, 3.05], [10.7, 3.03]], shd: .995, belt: 2.485, roofW: 2.34, swage: [.62, .62, .006],
    win: [[[.52, 1.32], [.52, 2.45], [1.38, 2.52], [1.38, 1.32]], ...[0, 1, 2, 3, 4, 5].map(i => [[1.46 + i * 1.46, 1.32], [1.46 + i * 1.46, 2.52], [2.84 + i * 1.46, 2.52], [2.84 + i * 1.46, 1.32]])], pillar: [[1.3, 1.28], [1.3, 2.56], [10.2, 2.56], [10.2, 1.28]],
    hl: {p: [[.70, .66], [.70, .84], [1.12, .88], [1.16, .70]], r: .05, lim: .5, b: [[.82, .76, .07], [1.0, .775, .06]]}, ind: {p: [[.72, .55], [.72, .61], [1.08, .62], [1.08, .56]], r: .02, lim: .4}, fr: [{p: [[-.5, .46], [-.5, .58], [.5, .58], [.5, .46]], r: .03, m: 'grille'}], blk: .40, re: [{p: [[-.8, .62], [-.8, 1.0], [.8, 1.0], [.8, .62]], r: .03, m: 'grille'}],
    tl: [{p: [[.98, .74], [.98, .98], [1.17, .98], [1.17, .74]], r: .03, lim: 10.45, m: 'tail'}, {p: [[.98, 1.0], [.98, 1.12], [1.17, 1.12], [1.17, 1.0]], r: .03, lim: 10.45, m: 'ind'}], plate: [.40, .52], rim: 'bus', seat: [1.3]},
};
SPEC.taxi = {...SPEC.sedan, taxi: 1}; SPEC.foodtruck = {...SPEC.lorry, len: 5.35, food: 1};
const cache = {}, LV = [.3, 1, 1.9, 2.9, 3.9, 4.8, 5.6, 6.3, 7, 8, 9, 10, 10.6, 11.4, 12.3, 12.9, 13.4, 14.2, 15.4, 17], LVF = [.3, 2, 4, 6, 7, 8.5, 10, 11, 12.9, 14, 17];
const cabLen = S => S.cab || S.len;
function makeSkin(S, far) {
  const L = cabLen(S), z0 = S.len / 2, W2 = S.wid / 2, sOf = z => z0 - z, dk = curve(S.deck), rf = curve(S.roof), ring = (w, s0, s1, nf, nr, y) => ({w, zc: z0 - (s0 + s1) / 2, lf: (s1 - s0) / 2, lr: (s1 - s0) / 2, nf, nr, y}), [nf, nr] = S.n, [gf, gr] = S.gn, R = [], flat = S.cab || S.len > 9 ? .4 : 1;
  for (const [q, w, a, b] of [[-.05, .86, .16, .16], [.02, .95, .055, .06], [.16, .985, .012, .012], [.36, 1, 0, 0], [.56, 1, .012, .008], [.75, .992, .03, .018], [.90, S.shd ? .5 + S.shd / 2 : .977, .055, .032], [1, S.shd ?? .952, .10, .055]]) R.push(ring(W2 * w, a * flat, L - b * flat, nf, nr, z => lerp(S.sill, dk(sOf(z)) - .03, q)));
  const s0 = .10 * flat, s1 = L - .055 * flat, B = S.belt / 2, Rw = S.roofW / 2;
  [.33, .7, 1, 1].forEach((e, i) => R.push(ring(lerp(W2 * (S.shd ?? .952), B, e), lerp(s0, S.cowl, e), lerp(s1, S.rb, e), lerp(nf, gf, e), lerp(nr, gr, e), (z, x) => dk(sOf(z)) + .035 * (1 - (x / W2) ** 2) * min(1, e * 1.4) + (flat < 1 ? .055 * (i + 1) : 0))));
  R.push(ring(lerp(B, Rw, .47) + .012, lerp(S.cowl, S.ws, .5) - .012, lerp(S.rb, S.rt, .5) + .012, gf, gr, z => lerp(dk(sOf(z)), rf(sOf(z)), .52)), ring(Rw + .012, S.ws - .03, S.rt + .02, gf, gr, z => rf(sOf(z)) - .03));
  for (const [k, d] of [[.88, .002], [.5, .022]]) R.push(ring(Rw * k, S.ws + (1 - k) * .9, S.rt - (1 - k) * .8, gf, gr, z => rf(sOf(z)) - .01 + d));
  for (let i = 0; i < 3; i++) R.push(ring(0, (S.ws + S.rt) / 2, (S.ws + S.rt) / 2, gf, gr, z => rf(sOf(z)) + .015));
  const wz = [z0 - S.fo, z0 - S.fo - S.wb].slice(0, S.cab ? 1 : 2), Ra = S.R + (S.R > .35 ? .065 : .048), fl = S.flare ?? .014, sw = S.swage;
  const crx = q => lerp(S.crease[1], S.crease[0], clamp(q / S.cowl)), post = (o, a, v) => { if (v < 8 && a > .12 && a < .88) { let k = 0; for (const z of wz) k += fl * (1 - smooth(0, .20, hypot(o[2] - z, o[1] - S.R) - Ra)); const y = lerp(sw[0], sw[1], clamp(sOf(o[2]) / L)) - o[1]; if (y > 0) k -= sw[2] * smooth(0, .055, y) * Math.exp(-y / .28) * smooth(.12, .2, a) * smooth(.88, .8, a); if (S.dent) { let e = S.dent * smooth(.16, .30, a) * smooth(.84, .72, a) * Math.exp(-(((o[1] - S.sill - .24) / .12) ** 2)); for (const z of wz) e *= smooth(Ra + .02, Ra + .22, abs(o[2] - z)); k -= e; } o[0] += k; } else if (S.crease && v >= 8 && v < 13) { const q = sOf(o[2]); if (q < S.cowl + .1) o[1] += .013 * smooth(crx(q) + .045, crx(q), abs(o[0])) * smooth(.10, .30, q) * smooth(S.cowl + .1, S.cowl - .15, q); } return o; };
  const sk = new Skin(R, post), nS = far ? 7 : S.len > 9 ? 30 : S.cab ? 9 : 17, as = far ? [0, .1, .17] : [0, .05, .095, .135, .17]; for (let i = 0; i <= nS; i++) as.push(.2 + .6 * i / nS); as.push(...(far ? [.83, .9, 1] : [.83, .865, .905, .95, 1]));
  return Object.assign(sk, {tris: sk.grid(as, far ? LVF : LV), z0, dk, sOf, crx, wz, Ra, W2, L, B, Rw});
}
function buildCar(kind, far) {
  const S = SPEC[kind], sk = makeSkin(S, far), {z0, W2, wz, Ra, L} = sk, G = new Geo(), GG = new Geo(true), tol = far ? .011 : .0035, zm = z0 - (S.ws + S.rt) / 2, big = S.len > 9, lines = [], wins = []; let P = sk.tris; if (!far) { const [a, b] = S.swage, [i, o] = sk.cut(P, (x, y, z) => x < .5 * W2 || y > a + .3 || y < a - .3 ? 1 : y - lerp(a, b, clamp(sk.sOf(z) / L)), 0); P = i.concat(o); if (S.crease) for (const e of [0, .045]) { const [i, o] = sk.cut(P, (x, y, z) => { const q = sk.sOf(z); return q > S.cowl + .05 || y < sk.dk(q) - .12 ? 1 : x - sk.crx(q) - e; }, 0); P = i.concat(o); } }
  const front = (p, r, lim) => { const q = poly(p, r); return (x, y, z) => max(q(x, y), z0 - lim - z); }, rear = (p, r, lim) => { const q = poly(p, r); return (x, y, z) => max(q(x, y), z - z0 + lim); }, side = (p, r) => { const q = poly(p.map(([s, y]) => [z0 - s, y]), r); return (x, y, z) => max(q(z, y), .5 * W2 - x); };
  const take = (f, lm) => { const [i, o] = sk.cut(P, f, tol, far ? S.len > 9 ? .6 : .17 : lm); P = o; return i; }, pane = (f, lm, c, fr, rim) => { wins.push(f); const t = take(f, lm); if (far) return sk.emit(G, t, M.pane, {off: -.004}); if (rim) sk.wall(G, sk.edge, .02, M.black); sk.emit(GG, sk.thin(t, .003), c, {off: -.004, gap: () => fr, seal: V => max(0, -f(...V.p))}); return t; };
  // wheel openings
  for (const z of wz) { take((x, y, Z) => max(hypot(Z - z, y - S.R) - Ra, .55 * W2 - x), .05); if (!far) sk.wall(G, sk.edge, .055, M.black, [-1, 0, 0]); }
  // screens and side glass
  const cf = cn(S.gn[0]), cr = cn(S.gn[1]), y0 = sk.dk(S.cowl) + .035, y1 = S.roof[0][1] - .045;
  pane(big ? front([[-1.13, 1.06], [-1.06, 2.86], [1.06, 2.86], [1.13, 1.06]], .08, .6) : front([[.01 - sk.B * cf, y0], [-sk.Rw * cf, y1], [sk.Rw * cf, y1], [sk.B * cf - .01, y0]], .05, z0 - zm), .04, GL.clear, .035);
  for (const w of S.win) { const t = pane(side(w, .025), .035, w == S.win[0] && !big ? GL.side : GL.dark, 0, 1); if (far || !S.visor) continue; // rain visors along the top of the doors
    const e = [...w].sort((p, q) => p[0] - q[0]), top = curve(e.filter((p, i) => !e.some((q, j) => j != i && abs(q[0] - p[0]) < .06 && q[1] > p[1]))), d = V => top(sk.sOf(V.p[2])) - V.p[1], [i] = sk.cut(t, (x, y, z) => top(sk.sOf(z)) - .062 - y, 0); sk.emit(GG, i.map(q => [q[0], q[2], q[1]]).map(q => [q[0], q[2], q[1]]), GL.visor, {gap: () => 0, move: V => V.p.map((q, i) => q + V.n[i] * (.004 + .30 * max(0, d(V))))}); }
  if (!S.cab) { const lo = S.boot ? S.deck[5][1] + .085 : sk.dk(S.rb) + (kind == 'van' ? .10 : .055), hi = S.roof[2][1] - .055; pane(big ? rear([[-.95, 1.6], [-.9, 2.5], [.9, 2.5], [.95, 1.6]], .08, 10.4) : rear([[.055 - sk.B * cr, lo], [.03 - sk.Rw * cr, hi], [sk.Rw * cr - .03, hi], [sk.B * cr - .055, lo]], .05, z0 - zm), .04, GL.dark, .03); }
  if (S.pillar) sk.emit(G, take(side(S.pillar, .01), .1), far ? M.pane : M.gloss, {off: -.002});
  // lamps: a reflector bowl sunk into the body under a clear cover
  const lamp = (f, mat, cover, depth, lm = .065) => { let t = take(f, .025); lines.push(f); const edge = V => max(0, -f(...V.p)); if (far) return sk.emit(G, t, mat == M.refl ? M.head : mat, {gap: () => .0115}); const cov = sk.thin(t, .003); t = sk.dense(t, lm); sk.emit(G, t, mat, {move: V => { const d = depth * smooth(0, .035, -f(...V.p)) + .004; return V.p.map((q, i) => q - V.n[i] * d * (i == 2 ? 1 : .55)); }, gap: edge}); sk.emit(GG, cov, cover, {off: .001, gap: () => 0}); };
  lamp(front(S.hl.p, S.hl.r, S.hl.lim), S.bez ? M.bezel : M.refl, GL.lens, .055, S.bez ? .035 : .065); lamp(front(S.ind.p, S.ind.r || .01, S.ind.lim), M[S.ind.m || 'ind'], GL.lens, .012, .1);
  if (!far) for (const [x, y, r] of S.fog ? [...S.hl.b, S.fog] : S.hl.b) { const q = sk.probe('front', x, y).p, fg = S.fog && y == S.fog[1], z = q[2] - (fg ? .028 : .062); // bulb or projector in a chrome bowl
    G.both(new T.SphereGeometry(r * (S.bez ? .60 : .42), 10, 4, 0, PI * 2, 0, PI / 2), fg ? M.refl : M.head, at(q[0] * .995, q[1], z, PI / 2)); G.both(lathe([[r * .5, 0], [r * .85, .012], [r * 1.05, .034], [r * 1.12, .030]], 14), fg ? M.gloss : M.chrome, at(q[0] * .995, q[1], z - .004, 0, -PI / 2)); }
  for (const l of S.tl) lamp(rear(l.p, l.r, l.lim), M[l.m], l.m == 'tail' ? GL.red : GL.lens, .014, .06);
  // grilles and black plastic
  for (const g of S.fr) { if (far && g.off) continue; const t = take(front(g.p, g.r, .35), .035); if (!far && !g.off) sk.wall(G, sk.edge, .03, M.black, [0, 0, -1]); sk.emit(G, t, M[g.m], far || g.off ? {off: g.off ?? 0} : {move: V => [V.p[0], V.p[1], V.p[2] - .028]}); }
  for (const g of S.re) if (!far || !g.off) sk.emit(G, take(rear(g.p, g.r, L - .15), .05), M[g.m], {off: g.off ?? -.004});
  const bumper = f => { lines.push(f); sk.emit(G, take(f, .1), M.black, {off: .006}); }; if (S.bump) bumper((x, y, z) => max(y - S.bump, z0 - S.fo + Ra * .4 - z)); if (S.bumpR) bumper((x, y, z) => max(y - S.bumpR, z - wz[1] + Ra * .4));
  if (S.blk) sk.emit(G, take((x, y) => y - S.blk, .1), M.black);
  if (S.bed) { const [a, b, w] = S.bed, q = poly([[-w, z0 - a], [w, z0 - a], [w, z0 - b], [-w, z0 - b]], .04); take((x, y, z) => max(q(x, z), 1.1 - y), .05); sk.wall(G, sk.edge, .46, M.black, [0, -1, 0]); G.add(box(2 * w, .02, b - a), M.black, at(0, .77, z0 - (a + b) / 2)); }
  // shut lines: the mesh gets an edge on the line, the shader draws the gap
  if (!far) {
    const line = f => { const [a, b] = sk.cut(P, f, .005, .06); P = a.concat(b); lines.push(f); };
    if (S.door) line(side(S.door, .045)); if (S.door2) line(side(S.door2, .045));
    if (S.hood) { const [w, a, b] = S.hood, q = poly([[-w * .9, z0 - a], [w * .9, z0 - a], [w, z0 - a - .25], [w, z0 - b], [-w, z0 - b], [-w, z0 - a - .25]], .05); line((x, y, z) => max(q(x, z), sk.dk(sk.sOf(z)) - .2 - y)); }
    if (S.hatch) line(rear(S.hatch.p, .05, S.hatch.lim)); if (S.seam) line((x, y, z) => z - z0 + S.seam);
    if (big) for (const s of [3.6, 5.6, 6.8, 9.4]) line((x, y, z) => max(z - z0 + s, y - 1.2, 1 - x));
    if (!S.bump && !big) { const yl = S.R + Ra * .55, tl = S.tl[0]; // bumper to wing joints
      for (const [za, zb, yb] of [[wz[0] + Ra - .03, z0 - S.hl.lim, S.hl.p[5][1] + .02], [wz[1] - Ra + .03, z0 - tl.lim, tl.p[0][1] + .01]]) { const d = seg2(za, yl, zb, yb), lo = min(za, zb) - .02, hi = max(za, zb) + .02, m = (yb - yl) / (zb - za), near = [], rest = []; for (const t of P) (t.some(i => { const q = sk.V[i].p; return q[2] > lo && q[2] < hi && q[0] > .5 * W2; }) ? near : rest).push(t); const [i, o] = sk.cut(near, (x, y, z) => (y - yl - (z - za) * m) / sqrt(1 + m * m), .003, .05); P = rest.concat(i, o); lines.push((x, y, z) => d(z, y) + max(0, .5 * W2 - x)); } }
  }
  const near = L => V => { let d = 9; for (const f of L) d = min(d, abs(f(...V.p))); return d; }; const gp = near(lines), se = near(wins); if (!far) { P = sk.thin(P, .0013, .9975); const V = sk.V, memo = f => { const c = []; return i => c[i] ??= f(V[i]); }, mg = memo(gp), ms = memo(se), bad = (f, m, i, j, l, mid) => l > .02 && m(i) < .004 && m(j) < .004 && f({p: mid()}) > .004 + l * .04; P = sk.split(P, (i, j, l, m) => bad(gp, mg, i, j, l, m) || bad(se, ms, i, j, l, m)); } else P = sk.thin(P, .006, .975);
  if (S.taxi) { const [i, o] = sk.cut(P, (x, y, z) => sk.dk(sk.sOf(z)) + .075 - y, .004); sk.emit(G, i, M.stripe, {gap: gp, seal: se}); P = o; } // red below, white above
  if (big) { let up = P; const dn = []; for (const [y1, m] of [[.99, M.stripe]]) /* town buses: pink, white lower side */ { const [i, o] = sk.cut(up, (x, y) => y - y1, 0); m ? sk.emit(G, i, m, {gap: gp, seal: se}) : dn.push(...i); up = o; } P = dn.concat(up); } sk.emit(G, P, M.paint, {gap: gp, seal: se});
  // floor, wheel wells, axles
  G.add(box(2 * W2 - .64, .03, L - .5), M.under, at(0, S.sill + .035, z0 - L / 2)); { const a = z0 - S.fo - Ra - .02, b = S.cab ? z0 - L + .1 : wz[1] + Ra + .02; G.add(box(2 * W2 - .16, .03, a - b), M.under, at(0, S.sill + .035, (a + b) / 2)); } const axle = wz.map(z => big ? W2 - .06 - S.tw / 2 : sk.probe('side', z + Ra * .9, S.R).p[0] - .02 - S.tw / 2);
  if (!far) for (const z of wz) { const a0 = Math.asin(clamp((S.sill - S.R + .02) / Ra, -1, 1)), arc = (r, u, x) => { const a = lerp(a0, PI - a0, u); return [x, S.R + sin(a) * r, z + cos(a) * r]; }; for (const f of [(u, v) => arc(Ra + .004, u, v ? W2 - .30 : sk.probe('side', arc(Ra + .03, u, 0)[2], arc(Ra + .03, u, 0)[1]).p[0] - .04), (u, v) => arc(Ra * v, u, W2 - .30)]) G.both(sheet(f, 12, 1), M.under, at(0, 0, 0)); }
  if (S.cab) { wz.push(z0 - S.fo - S.wb); axle.push(.66); }
  far ? farParts(G, S, sk, axle) : carParts(G, S, sk, kind); if (S.cab) lorryBody(G, S, z0, far); if (big) busParts(G, sk, far);
  return {geo: G.build(), glass: far ? null : GG.build(), wz, axle, S, sk, kind};
}
const taxiSign = (G, S, sk) => { const y = S.roof[1][1] + .005; G.add(slab(.12, .03, .40, .01), M.black, at(0, y + .012, sk.z0 - S.roof[1][0] + .1, 0, PI / 2)); G.add(slab(.52, .15, .13, .03), M.stripe, at(0, y + .10, sk.z0 - S.roof[1][0] + .1)); };
function farParts(G, S, sk, axle) {
  sk.wz.forEach((z, i) => { for (const s of [1, -1]) { const m = at(s * axle[i], S.R, z, 0, s < 0 ? PI : 0), h = S.tw / 2, r = S.R * .66, b = G.p.length / 3, al = S.rim == 'alloy'; G.add(lathe([[S.R, -h], [S.R, h], [r, h]], 12), M.frubber, m); G.add(lathe([[r, h - .01], [0, h - .03]], 10), al ? M.fdark : M.falloy, m);
    for (let k = 0; k < 5; k++) G.add(al ? box(.012, r * .95, .062) : box(.012, .03, .045), al ? M.falloy : M.fdark, m.clone().multiply(at(h - .014, 0, 0)).multiply(at(0, 0, 0, k / 5 * 2 * PI)).multiply(at(0, r * (al ? .5 : .68), 0))); for (let k = b; k < G.p.length / 3; k++) { G.a[2 * k] = z; G.a[2 * k + 1] = S.R; } } });
  G.add(box(.50, .11, .01), M.plate, at(0, S.plate[0], sk.probe('front', 0, S.plate[0]).p[2] + .012)); G.add(box(.50, .11, .01), M.plate, S.cab ? at(0, .74, -S.len / 2 - .008) : at(0, S.plate[1], sk.probe('rear', 0, S.plate[1]).p[2] - .006)); if (S.taxi) taxiSign(G, S, sk);
  if (S.len < 9) { const [s, y] = S.win[0][0], m = sk.probe('side', sk.z0 - s - .12, y + .02).p; G.both(slab(.17, .13, .08, .04, 1), M.paint, at(m[0] + .10, m[1] + .07, m[2])); }
}
function carParts(G, S, sk, kind) {
  const {z0, W2} = sk, big = S.len > 9, Z = s => z0 - s, plain = kind == 'mini' || kind == 'van' || S.cab, by = S.win[0][0][1];
  if (S.door) for (const d of [S.door, S.door2]) { if (!d) continue; const y = S.cab ? 1.12 : by - (kind == 'mini' ? .10 : .135), s = kind == 'van' && d == S.door2 ? 2.28 : max(...d.filter(q => q[1] > y - .3 && q[1] < y + .5 || d == S.door).map(q => q[0])) - (d == S.door2 && kind != 'van' ? .22 : .13), q = sk.probe('side', Z(s), y), r = atan2(q.n[0], q.n[2]) - PI / 2; G.both(slab(.022, .026, .17, .011), plain ? M.black : M.paint, at(q.p[0] + .022, y, q.p[2], 0, r)); for (const o of [-.065, .065]) G.both(box(.03, .02, .02), M.black, at(q.p[0] + .007, y, q.p[2] + o)); }
  if (!big) { // mirrors
    const my = by + (S.cab ? .18 : .02), q = sk.probe('side', Z(S.win[0][0][0] + (S.cab ? -.02 : .06)), my).p, h = S.cab ? .30 : .135, x = q[0] + (S.cab ? .22 : .135), y = my + .06;
    G.both(pod(.215, h, .135), plain ? M.black : M.paint, at(x, y, q[2] + .035, 0, .12)); if (!plain) { G.both(pod(.15, .035, .10), M.black, at(x - .03, y - h * .46, q[2] + .03, 0, .12)); G.both(slab(.09, .012, .01, .005, 1), M.ind, at(x + .045, y + .012, q[2] + .100, 0, .42)); } G.both(slab(.165, h * .8, .012, .04), M.black, at(x, y, q[2] + .012, 0, .12)); G.both(slab(.150, h * .72, .012, .035), M.mirror, at(x, y, q[2] + .005, 0, .12)); G.both(tube([[q[0] - .03, my, q[2] + .03], [x - .07, my + .015, q[2] + .03]], .02, 6), M.black, at(0, 0, 0)); }
  { const yb = big ? 1.10 : sk.dk(S.cowl) + .03, w = big ? 2.0 : S.belt; // wipers follow the glass
    for (const [x0, x1] of [[-.30 * w, .08 * w], [.10 * w, .40 * w]]) { const pts = []; for (let i = 0; i <= 5; i++) { const x = lerp(x0, x1, i / 5), v = sk.probe('front', abs(x), yb + .03 + .02 * i * (big ? 2.2 : 1)); pts.push([x, v.p[1] + v.n[1] * .016, v.p[2] + v.n[2] * .016]); } G.add(tube(pts, .007, 4, 5), M.black); G.add(tube([[x0 + .02, yb - .01, pts[0][2] + .05], pts[2]], .008, 4), M.black); } }
  if (big) return;
  if (!S.cab) { const e = sk.probe('rear', .45 * W2, S.sill + .06).p; G.add(tube([[e[0], S.sill, e[2] + .35], [e[0], S.sill + .02, e[2] - .02]], .024, 8), M.dark); }
  if (S.spoiler) { const y = S.roof[2][1] - .012, f = (s, a, b) => (u, v) => { const x = lerp(-s, s, u) * S.roofW * .47; return [x, y + a - .056 * x * x + b * v, Z(S.rt - .06) - v * .19 + abs(x) ** 3 * .3]; }; G.add(sheet(f(1, .002, -.02), 10, 2), M.paint); G.add(sheet(f(-1, -.032, .013), 10, 1), M.black); G.add(slab(.26, .014, .01, .005), M.brake, at(0, y - .028, Z(S.rt - .06) - .192)); }
  else if (!S.cab) G.add(slab(.24, .022, .02, .006), M.brake, at(0, S.roof[2][1] - .05, sk.probe('rear', 0, S.roof[2][1] - .06).p[2] - .006));
  if (S.wiper) { const [y, l] = S.wiper, p = sk.probe('rear', .02, y - .06), q = sk.probe('rear', l, y + .035), o = v => v.p.map((e, i) => e + v.n[i] * .018); G.add(lathe([[0, -.012], [.024, -.01], [.02, .012], [0, .014]], 8), M.black, at(...o(p), 0, PI / 2)); G.add(tube([o(p), o(q)], [.011, .006], 4), M.black); }
  if (S.taxi) taxiSign(G, S, sk);
  if (!S.cab && kind != 'pickup') { const y = S.roof[2][1] - .01, z = Z(S.rt - .22); G.add(new T.SphereGeometry(1, 8, 4, 0, 2 * PI, 0, PI / 2), M.black, at(0, y, z, 0, 0, 0, [.022, .02, .045])); G.add(tube([[0, y, z], [0, y + .17, z - .13]], [.004, .002], 4), M.black); }
  if (S.step) G.both(slab(.14, .05, 1.75, .02), M.black, at(W2 - .02, S.sill - .02, Z(2.5)));
  // cabin, steering wheel on the right (-x)
  const cy = sk.dk(S.cowl), w = S.belt - .10, sy = S.sill + (S.cab ? .62 : .24), dx = S.wid * .215, sw = Z(S.seat[0] - .47), st = at(-dx, cy + (S.cab ? .02 : -.015), sw, S.cab ? .75 : .42);
  G.add(slab(S.cab ? w - .3 : w, .30, .42, .07), M.trim, at(0, cy - .13, Z(S.cowl + (S.cab ? .30 : .38)), .12)); G.add(slab(.34, .10, .16, .04), M.vinyl, at(-dx, cy + .03, sw + .24, .3)); G.add(slab(.20, .13, .02, .015, 1), M.gloss, at(0, cy, sw + .20, -.2));
  G.add(new T.TorusGeometry(.18, .014, 6, 20), M.vinyl, st); G.add(slab(.15, .10, .04, .03), M.vinyl, st); for (const a of [0, PI, -PI / 2]) G.add(box(.13, .03, .015), M.vinyl, st.clone().multiply(at(cos(a) * .11, sin(a) * .11, 0, 0, 0, a))); G.add(tube([[-dx, cy - .02, sw], [-dx, cy - .10, sw + .30]], .03, 6), M.vinyl);
  { const f = S.cab ? .3 : S.fo + sk.Ra + .02; G.add(box(S.cab ? w : min(w, S.wid - 2 * S.tw - .14), .03, sk.L - f - .3), M.trim, at(0, S.sill + (S.cab ? .4 : .10), Z((f + sk.L - .3) / 2))); }
  S.seat.forEach((s, i) => { const bh = min(i ? .47 : .60, S.roof[1][1] - sy - .38), sw = i ? w - .16 : .47; for (const x of i ? [0] : [-dx, dx]) { G.add(slab(sw, .50, .15, .06), M.seat, at(x, sy + .07, Z(s - .02), PI / 2 - .10)); G.add(slab(sw, bh, .13, .07), M.seat, at(x, sy + .12 + bh / 2, Z(s + .27), -.22)); for (const h of i ? [-dx, dx] : [x]) G.add(slab(.25, .16, .09, .05), M.seat, at(h, sy + .20 + bh, Z(s + .37), -.15)); } });
  if (S.shelf) G.add(box(w - .1, .03, .55), M.trim, at(0, sk.dk(S.rb) - .05, Z(S.rb - .30)));
  const mz = sk.probe('front', 0, S.roof[0][1] - .10).p; G.add(slab(.22, .06, .02, .02), M.black, at(0, mz[1] - .02, mz[2] - .10));
}
function foodBody(G, S, z0, far) { // box with a serving hatch on the kerb side (+x), shutter down while it drives
  const Z = s => z0 - s, a = 1.80, b = S.len, w = 1.90, h0 = .80, h1 = 2.62, l = b - a, m = Z((a + b) / 2), H = h1 - h0, x = w / 2, ax = Z(S.fo + S.wb), wo = Z(3.55);
  G.add(slab(w, H, l, .09, far ? 1 : 4), M.paint, at(0, (h0 + h1) / 2, m)); G.add(box(w + .012, .34, l + .012), M.cream, at(0, h0 + .27, m)); G.add(box(w + .02, .035, l + .02), M.ruby, at(0, h0 + .46, m)); G.add(box(1.7, .13, .05), M.black, at(0, .70, Z(b) + .02)); G.add(box(.7, .16, l + .3), M.under, at(0, .70, m));
  for (const [q, k] of [[.76, M.tail], [.62, M.ind], [.50, M.rev]]) G.both(slab(.13, .10, .03, .015), k, at(q, .70, Z(b) - .015));
  G.add(box(.02, .82, 1.96), M.steel, at(x + .008, 1.90, wo)); for (let i = 0; i < (far ? 1 : 9); i++) G.add(box(.03, far ? .74 : .072, 1.86), M.alloy, at(x + .014, far ? 1.90 : 1.57 + i * .083, wo)); G.add(box(.26, .025, 1.96), M.steel, at(x + .13, 1.47, wo));
  for (let i = 0; i < 10; i++) { const z = wo + .98 - (i + .5) * .196; G.add(box(.42, .018, .197), i & 1 ? M.stripe : M.ruby, at(x + .19, 2.36, z, 0, 0, -.42)); G.add(box(.012, .09, .197), i & 1 ? M.stripe : M.ruby, at(x + .382, 2.235, z)); }
  G.add(box(.05, .34, 3.1), M.dark, at(x - .10, h1 + .17, m)); G.add(slab(.42, .16, .42, .05), M.steel, at(-.35, h1 + .07, Z(2.7))); if (far) return;
  G.add(lathe([[0, -.10], [.13, -.10], [.15, 0], [.13, .10], [0, .12]], 12), M.steel, at(.35, h1 + .10, Z(3.6), 0, 0, PI / 2)); G.add(box(.012, 1.5, .012), M.black, at(-.42, 1.72, Z(b) - .006)); G.add(box(.80, .012, .012), M.black, at(0, 2.46, Z(b) - .006)); G.add(box(.012, 1.5, .012), M.black, at(.40, 1.72, Z(b) - .006)); G.add(slab(.03, .16, .04, .01), M.chrome, at(.33, 1.6, Z(b) - .02)); G.add(slab(.52, .36, .012, .02), M.gloss, at(0, 2.16, Z(b) - .006));
  G.add(box(.05, .55, .30), M.dark, at(-x - .02, 1.15, Z(4.6))); for (const y of [1.0, 1.30]) G.add(tube([[-x - .02, y, Z(4.42)], [-x - .30, y, Z(4.42)], [-x - .30, y, Z(4.78)], [-x - .02, y, Z(4.78)]], .010, 5, 6), M.steel); G.add(lathe([[0, -.27], [.14, -.27], [.15, -.22], [.15, .17], [.06, .27], [0, .27]], 12), M.ruby, at(-x - .16, 1.15, Z(4.6), 0, 0, PI / 2));
  G.both(box(.46, .46, .02), M.rubber, at(.66, .46, ax - .55)); G.add(slab(.36, .32, .72, .06), M.dark, at(-.62, .60, Z(2.75))); G.add(lathe([[.06, -.6], [.06, .6]], 8), M.dark, at(0, .38, ax)); G.add(lathe([[0, -.13], [.12, -.1], [.15, 0], [.12, .1], [0, .13]], 10), M.dark, at(0, .38, ax));
}
function lorryBody(G, S, z0, far) {
  if (S.food) return foodBody(G, S, z0, far);
  const Z = s => z0 - s, a = 1.80, b = S.len, w = 1.86, h0 = .92, h1 = 2.62, l = b - a, m = Z((a + b) / 2), H = h1 - h0, ax = Z(S.fo + S.wb); G.add(slab(w, H, l, .03, 1), M.corr, at(0, (h0 + h1) / 2, m));
  G.add(box(1.7, .13, .05), M.black, at(0, .74, Z(b) + .02)); for (const [x, q] of [[.76, M.tail], [.62, M.ind], [.50, M.rev]]) G.both(slab(.13, .10, .03, .015), q, at(x, .74, Z(b) - .015)); if (far) return G.add(box(.7, .16, l + .3), M.under, at(0, .72, m));
  for (const x of [-w / 2, w / 2]) { for (const y of [h0 + .03, h1 - .03]) G.add(box(.04, .07, l + .02), M.steel, at(x, y, m)); for (const z of [Z(a), Z(b)]) G.add(box(.06, H, .06), M.steel, at(x * .985, (h0 + h1) / 2, z)); G.add(box(.06, .15, l + .75), M.under, at(sign(x) * .36, .74, m + .3)); }
  for (const y of [h0 + .04, h1 - .04]) G.add(box(w, .08, .05), M.steel, at(0, y, Z(b))); G.add(box(.012, H - .14, .012), M.black, at(0, (h0 + h1) / 2, Z(b) - .008)); for (const x of [-.32, -.12, .12, .32]) G.add(tube([[x, h0 + .08, Z(b) - .03], [x, h1 - .1, Z(b) - .03]], .014, 5), M.steel); for (const y of [h0 + .3, h0 + .85, h1 - .3]) G.both(box(.12, .05, .03), M.dark, at(.81, y, Z(b) - .02));
  G.both(box(.46, .50, .02), M.rubber, at(.66, .48, ax - .55)); G.add(slab(.36, .34, .72, .06), M.dark, at(-.62, .62, Z(2.75))); G.add(slab(.38, .26, .46, .03), M.black, at(.60, .62, Z(2.6))); G.add(lathe([[.06, -.6], [.06, .6]], 8), M.dark, at(0, .38, ax)); G.add(lathe([[0, -.13], [.12, -.1], [.15, 0], [.12, .1], [0, .13]], 10), M.dark, at(0, .38, ax)); G.both(box(.05, .05, .02), M.red, at(.88, h1 - .06, Z(b) - .03));
}
function busParts(G, sk, far) {
  const {z0, W2} = sk, Z = s => z0 - s, pole = mk(0xd8b021, .4); for (const [s, w] of [[1.03, 1.12], [5.0, 1.25]]) { const a = sk.probe('side', Z(s - w / 2), 1.3).p, b = sk.probe('side', Z(s + w / 2), 1.3).p, x = (a[0] + b[0]) / 2 + .024, r = PI / 2 - atan2(b[0] - a[0], a[2] - b[2]); const m = at(x, 1.42, Z(s), 0, r); G.add(slab(w, 2.05, .03, .04), M.gloss, m); if (!far) for (const o of [-1, 1]) { G.add(slab(w / 2 - .09, 1.85, .012, .05), mk(0x27333a, .05, .35, 1), m.clone().multiply(at(o * w / 4, .02, .014))); G.add(tube([[o * .06, -.35, .04], [o * .06, .25, .04]], .012, 6), M.steel, m); } } // doors on the kerb side only
  G.add(slab(1.6, .16, 3.0, .07), M.white, at(0, 3.10, Z(4.2))); G.add(slab(1.5, .14, 1.6, .06), M.white, at(0, 3.09, Z(8.2))); if (far) return;
  for (const s of [-1, 1]) { G.add(tube([[s * 1.05, 2.80, z0 - .22], [s * 1.22, 2.76, z0 + .20], [s * 1.26, 2.50, z0 + .26]], .02, 5), M.black); G.add(slab(.20, .42, .09, .05), M.black, at(s * 1.26, 2.24, z0 + .26)); G.add(slab(.17, .38, .01, .04), M.mirror, at(s * 1.26, 2.24, z0 + .21)); G.add(tube([[s * .32, 2.55, Z(1.6)], [s * .32, 2.55, Z(10.2)]], .016, 5), pole); for (const q of [2.2, 4.1, 5.9, 8]) G.add(tube([[s * .32, .64, Z(q)], [s * .32, 2.9, Z(q)]], .016, 5), pole); }
  G.add(box(2.2, .04, 10.2), M.trim, at(0, .62, 0)); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = Z(2.6 + i * .86); if (s > 0 && abs(z - Z(5)) < .9) continue; G.add(slab(.86, .5, .08, .06, 1), M.seat, at(s * .70, 1.42, z, -.12)); G.add(slab(.86, .42, .08, .05, 1), M.seat, at(s * .70, 1.12, z + .24, PI / 2)); }
  G.add(slab(1.0, .5, .5, .1), M.trim, at(-.65, 1.02, Z(.45))); const st = at(-.65, 1.36, Z(.78), 1.0); G.add(new T.TorusGeometry(.23, .016, 6, 20), M.vinyl, st); G.add(box(.42, .04, .02), M.vinyl, st); G.add(slab(.5, .7, .12, .07), M.seat, at(-.65, 1.42, Z(1.42), -.15)); G.add(slab(.5, .5, .12, .06), M.seat, at(-.65, 1.05, Z(1.2), PI / 2));
}
// ---------- car wheels, outer face towards +x ----------
function wheelGeo(R, w, style) {
  const G = new Geo(), r = R * (style == 'alloy' ? .70 : style == 'bus' ? .60 : .64), h = w / 2, m = style == 'alloy' ? M.alloy : M.steel;
  G.add(lathe([[r, -h * .8], [R - .010, -h * .9], [R, -h * .62]], 24), M.rubber); G.add(lathe([[R, -h * .62], [R, h * .62]], 24), M.tread); G.add(lathe([[R, h * .62], [R - .012, h * .86], [lerp(r, R, .45), h], [r - .008, h * .88]], 24), M.rubber);
  G.add(lathe([[r + .004, h * .86], [r - .004, h * .93], [r - .014, h * .78], [r - .022, -h * .1]], 24), m); G.add(lathe([[r - .02, -h * .1], [0, -h * .1]], 12), M.under);
  if (style == 'alloy') { G.add(lathe([[r * .72, h * .12], [.05, h * .14]], 18), M.dark); for (let i = 0; i < 5; i++) for (const o of [-1, 1]) G.add(slab(.026, r * .86, .024, .008, 1), m, at(0, 0, 0, i / 5 * 2 * PI).multiply(at(h * .62, r * .53, o * .028, 0, PI / 2)).multiply(at(0, 0, 0, 0, 0, o * .09))); G.add(lathe([[.062, h * .5], [.058, h * .72], [.045, h * .78], [0, h * .79]], 14), m); }
  else { G.add(lathe([[r - .02, h * .35], [r * .80, h * .55], [r * .55, h * .50], [r * .42, h * .78], [r * .30, h * .82], [r * .28, h], [0, h * 1.02]], 20), style == 'bus' ? M.steel : M.alloy); for (let i = 0; i < 8; i++) G.add(slab(.036, .024, .012, .011, 1), M.under, at(0, 0, 0, i / 8 * 2 * PI).multiply(at(h * .545, r * .70, 0, 0, PI / 2))); }
  return G.build();
}

// ---------- people on board (simple, seen through glass or from a few metres) ----------
M.visor = mk(0x0d0f12, .06, .3, 1); M.shirt = mk(0xffffff, .9, 0, 0, K.shirt);
// a face from a ball: narrower jaw, brow, nose, sockets
const headGeo = far => { const g = new T.SphereGeometry(1, far ? 7 : 18, far ? 6 : 14), P = g.attributes.position, e = (a, b) => Math.exp(-(a * a + b * b)); for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const j = max(0, -y); if (z > 0) z += .30 * e(x / .17, (y + .16) / .24) + .10 * e(x / .5, (y - .30) / .12) - .13 * (e((x - .40) / .2, (y - .10) / .13) + e((x + .40) / .2, (y - .10) / .13)) + .08 * e(x / .3, (y + .52) / .1) + .16 * e(x / .34, (y + .88) / .22); x *= 1 - .34 * j ** 1.6; if (z < 0) z *= 1 - .35 * j; P.setXYZ(i, x * .076, y * .118, z * .094); } g.computeVertexNormals(); return g; };
const HEAD = [], lip = mk(0x6a3a30, .5), flask = mk(0x23262b, .22, 0, 1), slip = mk(0x2c3a52, .85);
function person(G, o, far) { // o: long = jacket with long sleeves, bare = slippers
  const [hy, hz] = o.hip, l = o.lean, s = far ? 4 : 8, t = far ? 1 : 2, P = (y, d = 0) => hz + d + (y - hy) * l;
  G.add(loft([[P(hy - .02), hy - .06, .15, .11, 2.4], [P(hy + .08), hy + .08, .168, .125, 2.4], [P(hy + .22), hy + .22, .152, .112, 2.3], [P(hy + .38), hy + .38, .182, .122, 2.5], [P(hy + .49), hy + .49, .178, .098, 2.4], [P(hy + .555), hy + .555, .115, .070, 2.2], [P(hy + .59), hy + .59, .058, .056, 2]], far ? 6 : 14, t), M.shirt);
  const [hx, hh, hk] = o.hand, sh = [.168, hy + .455, P(hy + .455)], el = [lerp(sh[0], hx, .5) + .06, lerp(sh[1], hh, .5) - .10, lerp(sh[2], hk, .5) - .02], m = [0, 1, 2].map(i => lerp(sh[i], el[i], .7)), I = at(0, 0, 0), wr = [0, 1, 2].map(i => lerp(el[i], o.hand[i], .86));
  if (o.long) G.both(tube([[sh[0] - .07, sh[1] + .015, sh[2]], sh, el, wr], [.052, .066, .056, .050, .044, .040], s, far ? 3 : 7), M.shirt, I); else { G.both(tube([[sh[0] - .07, sh[1] + .015, sh[2]], sh, m], [.052, .068, .064], s, far ? 2 : 4), M.shirt, I); G.both(tube([m, el, wr], [.043, .041, .030], s, far ? 2 : 4), M.skin, I); }
  if (!far) { G.both(new T.SphereGeometry(1, 8, 6), M.skin, at(hx, hh, hk, .2, 0, 0, [.038, .030, .048])); G.both(tube([[hx - .028, hh + .004, hk + .03], [hx - .03, hh - .02, hk + .045], [hx + .03, hh - .02, hk + .045]], .013, 5, 3), M.skin, I); }
  const [fx, fy, fz] = o.foot, kn = [lerp(.10, fx, .8) + .03, o.knee[0], o.knee[1]]; G.both(tube([[.09, hy - .02, hz], [lerp(.09, kn[0], .6), lerp(hy - .01, kn[1], .6), lerp(hz, kn[2], .6)], kn, [lerp(kn[0], fx, .5), lerp(kn[1], fy + .08, .5), lerp(kn[2], fz, .5) - .012], [fx, fy + .08, fz]], [.092, .080, .066, .060, .052], s, far ? 3 : 9), M.denim, I);
  if (o.bare && !far) { G.both(loft([[fz - .05, fy + .035, .030, .034, 2.2], [fz + .04, fy + .03, .036, .028, 2.4], [fz + .13, fy + .012, .044, .014, 2.6], [fz + .17, fy + .010, .034, .009, 2.4]], 8, 1), M.skin, at(fx, 0, 0)); G.both(slab(.095, .018, .26, .008, 1), slip, at(fx, fy - .010, fz + .06)); G.both(tube([[-.044, fy + .012, fz + .06], [0, fy + .046, fz + .085], [.044, fy + .012, fz + .06]], .008, 4, 4), slip, at(fx, 0, 0)); } else G.both(slab(.085, .075, .25, .03, 1), M.shoe, at(fx, fy + .02, fz + .06));
  const y = hy + .728, z = P(y, .03); if (!far && o.long) G.add(new T.TorusGeometry(1, .22, 5, 14), M.shirt, at(0, hy + .575, P(hy + .575), PI / 2 - .1, 0, 0, [.060, .060, .075])); G.add(tube([[0, hy + .54, P(hy + .55)], [0, y - .05, z - .02]], .050, far ? 5 : 8), M.skin); G.add(HEAD[far ? 1 : 0] ??= headGeo(far), M.skin, at(0, y, z + .005));
  if (!far) { for (const q of [1, -1]) { G.add(new T.SphereGeometry(1, 6, 4), M.skin, at(q * .076, y - .005, z - .004, 0, 0, 0, [.012, .030, .018])); G.add(slab(.024, .010, .006, .004, 1), M.vinyl, at(q * .031, y + .010, z + .087, 0, q * .3)); G.add(box(.034, .007, .006), M.hair, at(q * .031, y + .030, z + .092, 0, q * .3)); } G.add(slab(.042, .010, .006, .004, 1), lip, at(0, y - .061, z + .094)); }
  if (!o.helmet) G.add(new T.SphereGeometry(1, far ? 6 : 14, far ? 4 : 8, 0, 2 * PI, 0, 1.52), M.hair, at(0, y + .014, z - .012, -.42, 0, 0, [.085, .122, .106]));
  else { const h = o.helmet; G.add(new T.SphereGeometry(1, far ? 7 : 18, far ? 5 : 9, 0, 2 * PI, 0, 1.80), h, at(0, y + .022, z - .018, -.40, 0, 0, [.128, .140, .146])); if (!far) { G.add(new T.TorusGeometry(1, .035, 5, 22), M.rubber, at(0, y - .008, z - .035, PI / 2 - .55, 0, 0, [.122, .142, .16])); G.add(new T.SphereGeometry(1, 14, 4, PI / 2 - 1.15, 2.3, .72, .62), M.visor, at(0, y + .030, z - .006, -.25, 0, 0, [.136, .152, .158])); G.both(tube([[.112, y - .03, z + .01], [.088, y - .085, z + .02], [.02, y - .128, z + .045]], .006, 4, 4), M.rubber, at(0, 0, 0)); G.both(lathe([[0, .008], [.018, .006], [.02, -.004]], 8), M.gloss, at(.130, y + .02, z + .01)); } }
}

// ---------- two wheels ----------
const TWO = {kapcai: {wire: 1, basket: 1, len: 1.92, wid: .68, R: .285, zf: .64, zr: -.60, hd: [.40, .80], hand: [.30, 1.0, .22], foot: [.17, .30, .06]}, scooter: {len: 1.84, wid: .70, R: .235, zf: .64, zr: -.62, hd: [.44, .82], hand: [.31, 1.02, .22], foot: [.14, .335, .16]}, delivery: {len: 1.95, wid: .68}, bicycle: {len: 1.74, wid: .58, R: .335, zf: .55, zr: -.50, hd: [.36, .80], hand: [.27, 1.02, .22], foot: [.11, .26, .0]}}; TWO.delivery = {...TWO.kapcai, ...TWO.delivery, box: 1, basket: 0, wire: 0};
const LIME = mk(0x2f8f5b, .7, 0, .1);
function bikeWheel(R, w, wire, side) {
  const G = new Geo(), r = R - w * .62, h = w / 2; G.add(lathe([[r, -h * .62], [r + .012, -h * .9], [R - .018, -h * .92], [R - .004, -h * .5], [R, 0], [R - .004, h * .5], [R - .018, h * .92], [r + .012, h * .9], [r, h * .62]], 28), wire ? M.rubber : M.tread);
  const m = wire ? M.chrome : M.alloy; G.add(lathe([[r + .004, h * .62], [r - .010, h * .55], [r - .016, 0], [r - .010, -h * .55], [r + .004, -h * .62]], 24), m); G.add(lathe([[0, .045], [.022, .045], [.026, .02], [.026, -.02], [.022, -.045], [0, -.045]], 10), wire ? M.steel : M.dark);
  if (wire && w > .05) G.add(lathe([[0, -.058], [.052, -.055], [.060, -.03], [.060, .03], [.052, .055], [0, .058]], 14), M.engine); if (wire) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, s = i & 1 ? 1 : -1, b = a + (i & 2 ? .5 : -.5); G.add(tube([[s * (w > .05 ? .045 : .032), cos(b) * (w > .05 ? .055 : .024), sin(b) * (w > .05 ? .055 : .024)], [0, cos(a) * (r - .012), sin(a) * (r - .012)]], w > .05 ? .0021 : .0017, 3), M.steel); }
  else { for (let i = 0; i < 5; i++) G.add(slab(.030, r - .03, .020, .009, 1), m, at(0, 0, 0, i / 5 * 2 * PI).multiply(at(0, r * .52, 0, 0, PI / 2))); if (side) G.add(lathe([[.045, side * .050], [.105, side * .050], [.105, side * .054], [.045, side * .054]], 20), M.steel); else G.add(lathe([[0, -.05], [.066, -.045], [.07, .0], [.066, .045], [0, .05]], 14), M.dark); }
  return G.build();
}
function buildBike(kind, far) {
  const S = TWO[kind], G = new Geo(), F = new Geo(), {R, zf, zr, hd: [hz, hy]} = S, I = at(0, 0, 0), pk = far == 2, n = pk ? 9 : far ? 6 : 12, sb = pk ? 2 : far ? 1 : 3, ts = pk ? 5 : far ? 4 : 8, ds = pk ? 12 : far ? 6 : 18, cy = kind == 'bicycle';
  const cut = (...q) => { const g = tube(...q); if (pk) g.setIndex([...g.index.array].slice(0, -6 * q[2])); return g; }; // the light model leaves out the lids of its rods
  const bar = (p, r, m, H = G, s = ts) => H.add(cut(p, r, s, far && p.length > 2 ? (p.length - 1) * (pk && p.length < 5 ? 2 : 1) : 0), m), pair = (p, r, m, H = G) => H.both(cut(p, r, ts, far && p.length > 2 ? (p.length - 1) * (pk && p.length < 5 ? 2 : 1) : 0), m, I), body = (s, m, H = G, k = n) => H.add(loft(s, k, sb), m);
  const guard = (H, z, r, w, a0, a1, m, dz = 0) => H.add(sheet((u, v) => { const a = lerp(a0, a1, u), t = lerp(-1, 1, v), q = r - .022 * t * t; return [-t * w / 2, R + sin(a) * q, z + dz + cos(a) * q]; }, pk ? 8 : far ? 4 : 12, far ? 2 : 6), m);
  const mirrors = (x, y, z) => { if (far && !pk) return; F.both(tube([[x, y, z], [x + .03, y + .10, z + .01], [x + .05, y + .19, z - .02]], .006, pk ? 3 : 5, pk ? 2 : 0), M.black, I); F.both(slab(.115, .075, .022, .03, pk ? 1 : 2), M.black, at(x + .06, y + .225, z - .02)); F.both(slab(.100, .062, .006, .026, pk ? 1 : 2), M.mirror, at(x + .06, y + .225, z - .033)); };
  const bars = (y, z, w) => { bar([[-w, y, z - .07], [-w * .5, y + .01, z], [0, y - .02, z + .03], [w * .5, y + .01, z], [w, y, z - .07]], .011, cy ? M.chrome : M.black, F); F.both(tube([[w - .11, y + .003, z - .045], [w + .005, y, z - .075]], .017, 7), M.rubber, I); if (!far || pk) F.both(tube([[w - .13, y + .002, z - .02], [w - .06, y - .004, z + .012], [w + .01, y - .01, z - .015]], .005, pk ? 3 : 4, pk ? 2 : 0), M.steel, I); };
  if (cy) { // black roadster frame with basket and rack
    const m = M.paint, bb = [0, .28, -.06], st = [0, .74, -.24], ht = [0, .86, .33], hb = [0, .68, .385], ax = [0, R, zr];
    bar([ht, hb], .02, m); bar([[0, .80, .345], [0, .70, -.22]], .015, m); bar([hb, bb], .018, m); bar([bb, st], .016, m); G.both(tube([[.02, .28, -.07], [.055, R, zr]], .009, 6), m, I); G.both(tube([[.018, .70, -.23], [.055, R, zr]], .008, 6), m, I); bar([st, [0, .85, -.27]], .013, M.chrome);
    body([[-.42, .875, .085, .025, 2.4], [-.33, .885, .085, .03, 2.4], [-.22, .88, .04, .025, 2.2], [-.12, .875, .02, .018, 2]], M.vinyl); F.both(tube([[.04, .70, .385], [.042, .55, .43], [.045, R, zf]], .010, 6), m, I); bar([[0, .86, .33], [0, 1.0, .29]], .012, M.chrome, F); bars(1.02, .29, .27);
    guard(F, zf, R + .028, .055, .5, 2.6, m); guard(G, zr, R + .028, .055, .3, 2.9, m); G.add(lathe([[.0, -.052], [.09, -.052], [.092, -.048], [0, -.046]], ds), M.chrome, at(0, .28, -.06)); for (const s of [1, -1]) { const e = [s * .075, .28 + s * .165, -.06 + s * .02]; bar([[s * .055, .28, -.06], e], .009, M.chrome); G.add(box(.085, .02, .075), M.rubber, at(e[0] + s * .045, e[1], e[2])); }
    if (!far) { for (const y of [.352, .222]) bar([[-.05, y, -.08], [-.05, lerp(y, R, .8), zr]], .005, M.dark); for (let i = 0; i <= 6; i++) { const y = .72 + i * .034, k = .115 + i * .006; F.add(tube([[-k * 1.3, y, .46], [-k * 1.3, y, .46 + k * 2], [k * 1.3, y, .46 + k * 2], [k * 1.3, y, .46], [-k * 1.3, y, .46]], .003, 3, 12), M.steel); } for (let i = 0; i < 9; i++) { const x = lerp(-.15, .15, i / 8); F.add(tube([[x, .72, .46], [x, .72, .69], [x * 1.12, .93, .74]], .0025, 3, 4), M.steel); } }
    pair([[.05, .74, -.32], [.05, .74, -.72]], .006, M.dark); pair([[.05, .74, -.66], [.055, R, zr]], .005, M.dark); G.add(slab(.05, .035, .02, .01), M.tail, at(0, .55, -.815)); F.add(new T.SphereGeometry(.035, 8, 6), M.head, at(0, .66, .45));
  } else {
    const sc = kind == 'scooter'; // shared running gear
    F.both(tube([[.072, hy - .16, hz + .01], [.072, R + .20, lerp(zf, hz, .35)]], .017, ts), M.steel, I); F.both(tube([[.072, R + .24, lerp(zf, hz, .42)], [.070, R - .02, zf]], .026, ts), M.black, I); bar([[0, hy - .16, hz + .01], [0, hy + .16, hz - .07]], .03, M.black, F); guard(F, zf, R + .035, .125, .15, 2.35, M.paint); bars(1.0, hz - .10, .31); mirrors(.20, 1.02, hz - .09);
    // handlebar cowl with headlamp and clocks
    body([[hz - .17, 1.0, .07, .022, 2.6], [hz - .10, 1.012, .125, .046, 2.8], [hz - .02, 1.0, .128, .064, 3], [hz + .055, .975, .108, .070, 3.2], [hz + .085, .965, .098, .064, 3.4]], M.paint, F); F.add(slab(.15, .06, .02, .02), M.gloss, at(0, 1.062, hz - .075, -1.15));
    F.add(slab(.196, .128, .018, sc ? .05 : .03), M.gloss, at(0, .963, hz + .088, .12)); F.add(pk ? new T.SphereGeometry(1, 12, 3, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2) : new T.SphereGeometry(1, n, 6), M.refl, at(0, .963, hz + .085, .12, 0, 0, [.082, .050, .034])); if (!far || pk) { F.add(new T.TorusGeometry(1, .06, pk ? 3 : 4, pk ? 12 : 18), M.chrome, at(0, .963, hz + .098, .12, 0, 0, [.082, .050, .06])); F.add(new T.SphereGeometry(.022, pk ? 6 : 8, pk ? 3 : 6), M.head, at(0, .963, hz + .108)); F.both(slab(.05, .036, .03, .014, pk ? 1 : 2), M.ind, at(.142, .985, hz + .045, 0, .5)); }
    // leg shield curves back around the shins
    const top = .86, bot = sc ? .30 : .33, ls = (o, x0) => (u, v) => { const t = lerp(-1, 1, u), y = lerp(top, bot, v), w = lerp(sc ? .17 : .135, sc ? .205 : .20, sin(clamp(v * 1.35) * PI / 2)) * (v > .8 ? 1 - (v - .8) * .9 : 1); return [t * w, y - .02 * t * t, hz + (sc ? .06 : .035) - .10 * v * (sc ? .6 : 1.0) - .115 * abs(t) ** 2.4 + o]; };
    G.add(sheet((u, v) => ls(0)(1 - u, v), pk ? 8 : far ? 4 : 14, pk ? 5 : far ? 3 : 10), M.paint); G.add(sheet((u, v) => ls(-.012)(u, v), far ? 4 : 10, far ? 2 : 6), sc ? M.black : M.trim);
    if (sc) body([[hz + .02, .87, .05, .05, 2.4], [hz + .07, .80, .085, .055, 2.4], [hz + .085, .70, .095, .05, 2.5], [hz + .06, .58, .06, .04, 2.2], [hz + .03, .50, .02, .02, 2]], M.paint, G); else { G.add(sheet((u, v) => { const t = lerp(1, -1, u), y = lerp(.87, .52, v), w = lerp(.062, .085, sin(v * PI)) * (1 - .35 * v); return [t * w, y, hz + .068 - .055 * v - .035 * t * t]; }, pk ? 4 : far ? 2 : 8, pk ? 3 : far ? 2 : 6), M.stripe); if (!far) { G.add(lathe([[0, .012], [.03, .010], [.036, -.006]], 12), M.gloss, at(0, .60, hz + .055, 0, -PI / 2)); G.add(slab(.10, .012, .008, .004, 1), M.chrome, at(0, .79, hz + .068)); } } if (sc) for (const s of [1, -1]) G.add(slab(.075, .035, .02, .014), M.ind, at(s * .135, .795, hz + .028, 0, s * .45, s * .3));
    if (S.basket) { const z0 = hz + .10, z1 = hz + .33, yb = .665, yt = .885, k = v => lerp(.125, .165, v), Q = (v, e = 0) => [[-k(v), lerp(yb, yt, v), z0], [k(v), lerp(yb, yt, v), z0], [k(v), lerp(yb, yt, v), lerp(z1 - .03, z1, v)], [-k(v), lerp(yb, yt, v), lerp(z1 - .03, z1, v)]]; // wire basket ahead of the shield
      if (pk) { const rod = (a, b, r) => G.add(cut([a, b], r, 3, 1), M.steel); for (const i of [0, 1, 3, 5]) { const c = Q(i / 5); for (let j = 0; j < 4; j++) rod(c[j], c[(j + 1) % 4], i == 5 ? .006 : .0035); } const A = Q(0), C = Q(1); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const t = i / 4, a = A[j], b = A[(j + 1) % 4], c = C[j], d = C[(j + 1) % 4]; rod(a.map((q, i) => lerp(q, b[i], t)), c.map((q, i) => lerp(q, d[i], t)), .003); } } else if (far) G.add(box(.30, .20, .21), M.mesh, at(0, .775, hz + .215)); else { const rod = (a, b, r = .0024) => G.add(tube([a, b], r, 3, 1), M.steel); for (let i = 0; i <= 5; i++) { const c = Q(i / 5), r = i == 5 ? .0055 : .0024; for (let j = 0; j < 4; j++) rod(c[j], c[(j + 1) % 4], r); } const A = Q(0), C = Q(1); for (let j = 0; j < 4; j++) for (let i = 0; i < (j & 1 ? 5 : 7); i++) { const t = i / (j & 1 ? 5 : 7), a = A[j], b = A[(j + 1) % 4], c = C[j], d = C[(j + 1) % 4]; rod(a.map((q, i) => lerp(q, b[i], t)), c.map((q, i) => lerp(q, d[i], t))); } for (let i = 1; i < 6; i++) rod([lerp(-.125, .125, i / 6), yb, z0], [lerp(-.125, .125, i / 6), yb, z1 - .03]); G.both(tube([[.05, .66, hz + .28], [.04, .60, hz + .05]], .006, 4), M.steel, I); } }
    if (sc) { G.add(slab(.30, .50, .06, .05), M.black, at(0, .315, .16, PI / 2)); G.add(slab(.31, .52, .05, .05), M.paint, at(0, .275, .15, PI / 2)); body([[-.05, .40, .10, .10, 3], [-.13, .52, .135, .17, 3], [-.32, .56, .145, .14, 2.8], [-.58, .62, .135, .10, 2.6], [-.80, .70, .085, .055, 2.4], [-.88, .725, .04, .025, 2.2]], M.paint); body([[.0, .715, .10, .03, 2.8], [-.12, .745, .135, .045, 3], [-.38, .75, .145, .05, 3], [-.62, .795, .135, .05, 2.8], [-.76, .80, .09, .03, 2.4]], M.vinyl); G.add(slab(.12, .22, .42, .05), M.dark, at(.06, .28, -.44, -.03)); }
    else { body([[hz + .02, .74, .055, .06, 2.4], [.22, .60, .065, .085, 2.5], [.06, .54, .080, .105, 2.6], [-.10, .575, .108, .125, 2.8], [-.35, .625, .122, .105, 2.8], [-.62, .685, .098, .070, 2.6], [-.84, .765, .045, .03, 2.2]], M.paint); body([[.08, .69, .05, .025, 2.5], [-.05, .735, .105, .035, 3], [-.28, .74, .130, .04, 3], [-.45, .765, .125, .042, 3], [-.70, .80, .10, .032, 2.6]], M.vinyl);
      // small horizontal engine, step-through pegs, chain cover
      body([[.16, .355, .058, .058, 3.5], [.05, .355, .066, .066, 3.5], [-.04, .345, .062, .062, 3]], M.engine); if (!far) for (let i = 0; i < 6; i++) G.add(slab(.150, .150, .005, .02, 1), M.engine, at(0, .355, .02 + i * .022)); G.add(lathe([[0, -.115], [.075, -.110], [.095, -.075], [.095, .075], [.075, .110], [0, .115]], pk ? 9 : ds), M.engine, at(0, .325, -.12)); G.add(slab(.10, .10, .22, .03), M.engine, at(.02, .33, -.22)); bar([[-.235, .275, .02], [.235, .275, .02]], .009, M.dark); G.both(tube([[.13, .285, .02], [.235, .285, .02]], .018, 7), M.rubber, I); bar([[.13, .30, .02], [.15, .27, .16]], .007, M.steel); G.add(slab(.02, .09, .44, .04), M.black, at(.085, .305, -.40, -.02)); }
    // swing arm, shocks, silencer on the right
    pair([[.075, .31, -.18], [.08, R, zr]], .017, sc ? M.dark : M.black); pair([[.105, R + .02, zr + .03], [.115, .62, zr + .14]], .014, M.chrome); if (!far || pk) G.both(new T.CylinderGeometry(.026, .026, .17, pk ? 6 : 10), M.red, at(.110, .47, zr + .085, .32));
    if (!sc) bar([[-.03, .32, .14], [-.07, .22, .10], [-.10, .22, -.08], [-.125, .27, -.22]], .015, M.steel); body([[-.18, .275, .024, .026, 2], [-.27, .29, .042, .044, 2.2], [-.70, .355, .048, .050, 2.2], [-.78, .368, .030, .032, 2]], M.dark, G); for (let i = G.p.length / 3 - (n * (3 * sb + 1) + 2); i < G.p.length / 3; i++) G.p[3 * i] -= sc ? .15 : .135; G.add(slab(.012, .062, .32, .025), M.chrome, at(sc ? -.200 : -.186, .33, -.50, .15));
    guard(G, zr, R + .05, .13, .9, 3.0, M.black); G.add(slab(.15, .055, .05, .022), M.tail, at(0, sc ? .735 : .742, sc ? -.865 : -.835, .25)); for (const s of [1, -1]) G.add(new T.SphereGeometry(1, pk ? 6 : 8, pk ? 3 : 6), M.ind, at(s * .105, .69, -.80, 0, 0, 0, [.04, .022, .026])); G.add(slab(.15, .20, .01, .02), M.black, at(0, .57, -.885, .25));
    bar([[-.10, .77, -.58], [-.10, .815, -.80], [0, .825, -.86], [.10, .815, -.80], [.10, .77, -.58]], .010, M.steel); if (pk) bar([[.09, .29, -.04], [.27, .024, .03]], .012, M.dark); else if (!far) { bar([[.10, .27, -.05], [.13, .17, -.32], [.16, .16, -.34]], .011, M.dark); }
    if (S.box) { G.add(slab(.44, .40, .42, .035), LIME, at(0, 1.03, -.72)); G.add(slab(.455, .04, .435, .018), M.black, at(0, 1.245, -.72)); if (!far) { G.add(slab(.30, .05, .004, .01), M.white, at(0, 1.16, -.932)); for (const s of [1, -1]) G.add(box(.004, .035, .40), M.white, at(s * .222, .92, -.72)); } G.add(slab(.36, .02, .36, .01), M.black, at(0, .82, -.70)); }
  }
  const hip = cy ? [.94, -.30] : [.80, -.28], rd = {hip, lean: cy ? .32 : .16, hand: S.hand, foot: S.foot, knee: cy ? [.72, .10] : [.79, .14], helmet: cy ? null : S.wire ? flask : S.box ? LIME : M.white, long: S.wire || S.box, bare: cy || S.wire};
  if (pk) { // parked in the street: front wheel turned to the stand's side, everything in one piece
    const wheel = (H, z) => { const r = R - .040, h = .030, m = at(0, R, z); H.add(lathe([[r, -h], [R - .012, -h], [R, 0], [R - .012, h], [r, h]], 18), M.rubber, m); H.add(lathe([[r + .002, h * .7], [r - .016, 0], [r + .002, -h * .7]], 16), M.chrome, m); H.add(lathe([[0, -.058], [.055, -.05], [.055, .05], [0, .058]], 8), M.engine, m); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, s = i & 1 ? 1 : -1, b = a + (i & 2 ? .5 : -.5); H.add(cut([[s * .045, cos(b) * .05, sin(b) * .05], [0, cos(a) * (r - .008), sin(a) * (r - .008)]], .0032, 3, 1), M.steel, m); } };
    wheel(G, zr); wheel(F, zf); const ax = new T.Vector3(0, hy - R, hz - .02 - zf).normalize(), m = new T.Matrix4().makeRotationAxis(ax, .30), o = new T.Matrix4().makeTranslation(0, R, zf); G.add(F.build(), M.black, o.clone().multiply(m).multiply(o.clone().invert()));
    const b = (G.p.length - F.p.length) / 3; F.c.forEach((q, i) => { G.c[3 * b + i] = q; }); F.m.forEach((q, i) => { G.m[4 * b + i] = q; }); return G;
  }
  if (far) { for (const z of [zf, zr]) { const b = G.p.length / 3; G.add(lathe([[R - .055, -.03], [R - .02, -.035], [R, 0], [R - .02, .035], [R - .055, .03]], 12), M.frubber, at(0, R, z)); for (let i = 0; i < 3; i++) G.add(box(.02, 2 * R - .08, S.wire || cy ? .008 : .03), M.falloy, at(0, R, z, i * PI / 3)); for (let k = b; k < G.p.length / 3; k++) { G.a[2 * k] = z; G.a[2 * k + 1] = R; } } const join = q => { const b = G.p.length / 3; for (const k of 'pncma') G[k].push(...q[k]); G.i.push(...q.i.map(i => i + b)); }; join(F); const bare = G.build(), D = new Geo(); person(D, rd, 1); join(D); return {geo: G.build(), bare}; }
  const D = new Geo(); person(D, rd); return {geo: G.build(), steer: F.build(), rider: D.build(), S, w: [bikeWheel(R, cy ? .038 : S.wire ? .064 : .075, cy || S.wire, 1), bikeWheel(R, cy ? .038 : S.wire ? .070 : .085, cy || S.wire, 0)]};
}

// The motorcycle that stands parked along the streets, in the vertex layout of js/street.js (see useBike there): one light model for all of them.
export function parkedBike() {
  const G = buildBike('kapcai', 2), N = G.p.length / 3, uv = new Float32Array(2 * N + 8).fill(.004), c = new Uint8Array(4 * N + 16), m = new Uint8Array(4 * N + 16); for (let i = 0; i < N; i++) {
    const [r, me, coat, k] = G.m.slice(4 * i, 4 * i + 4), tint = k == K.paint; for (let j = 0; j < 3; j++) c[4 * i + j] = Math.sqrt(G.c[3 * i + j]) * 255; c[4 * i + 3] = tint ? 255 : 0; uv[2 * i + 1] = .996;
    m[4 * i] = 255 * (tint ? .2 : coat > .5 ? min(r, .16) : k == K.refl ? .1 : r); m[4 * i + 1] = 255 * (tint ? .12 : me); m[4 * i + 3] = 255 * (tint || coat > .5 ? .12 : .4); }
  // number plate: kind 18 picks one of five printed cells by place
  const g = new T.BufferGeometry(), q = [[1, -1], [-1, -1], [-1, 1], [1, 1]].map(([x, y]) => [x * .070, .575 + y * .055 * cos(.25), -.8965 + y * .055 * sin(.25)]); q.forEach((p, i) => { G.p.push(...p); G.n.push(0, sin(.25) * -1, -cos(.25)); uv[2 * (N + i)] = (681 + (i == 1 || i == 2 ? 62 : 0)) / 1024; uv[2 * (N + i) + 1] = 1 - (757 + (i < 2 ? 50 : 0)) / 1024; c.fill(255, 4 * (N + i), 4 * (N + i) + 3); m.set([110, 0, 18, 40], 4 * (N + i)); });
  const B = (a, n, z) => new T.BufferAttribute(a, n, z); g.setAttribute('position', B(new Float32Array(G.p), 3)); g.setAttribute('normal', B(new Float32Array(G.n), 3)); g.setAttribute('uv', B(uv, 2)); g.setAttribute('aC', B(c, 4, true)); g.setAttribute('aM', B(m, 4, true)); g.setIndex([...G.i, N, N + 1, N + 2, N, N + 2, N + 3]); g.computeBoundingSphere(); return g;
}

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
const uvBox = (a, b, w, h) => [a / 1024, b / 1024, (a + w) / 1024, (b + h) / 1024], longUV = i => uvBox(i % 4 * 256, (i >> 2) * 56 + 1, 256, 55), bikeUV = i => uvBox(i % 8 * 128, 340, 128, 92);
function decals(k, S, sk) { // signs and stickers of one model, drawn in the same call as its plates
  const L = [], z0 = S.len / 2, on = (face, u, y, w, h, uv, off = .006) => { const p = sk.probe(face, u, y), f = (s, o = 0) => { const N = new T.Vector3(s * p.n[0], p.n[1], p.n[2]), X = new T.Vector3(0, 1, 0).cross(N).normalize(), Y = N.clone().cross(X), m = new T.Matrix4().makeBasis(X, Y, N); m.setPosition(s * p.p[0] + N.x * off, p.p[1] + N.y * off, p.p[2] + N.z * off); L.push({m, w, h, uv}); }; return f; };
  if (S.disc) { const w = S.win[0][0], u = S.belt * .5 - .20, y = sk.dk(S.cowl) + .13; on('front', u, y, .085, .085, uvBox(772, 512, 72, 72), .004)(1); on('front', u, y + .10, .07, .07, uvBox(856, 514, 68, 68), .004)(1); }
  if (S.taxi) { const y = S.roof[1][1] + .105, z = z0 - S.roof[1][0] + .1; for (const s of [1, -1]) L.push({m: at(0, y, z + s * .0665, 0, s > 0 ? 0 : PI), w: .46, h: .115, uv: uvBox(4, 514, 248, 68)}); const f = on('side', z0 - 1.98, .72, .62, .17, uvBox(258, 512, 252, 72)); f(1); f(-1); }
  if (k == 'lorry') { const f = on('side', z0 - .98, .98, .40, .11, uvBox(536, 512, 208, 72)); f(1); f(-1); }
  if (S.food) { const m = z0 - 3.57, x = .95; L.push({m: at(x - .072, 2.79, m, 0, PI / 2), w: 3.0, h: .30, uv: uvBox(0, 602, 1024, 110)}, {m: at(-x - .004, 1.98, m + .3, 0, -PI / 2), w: 2.7, h: .53, uv: uvBox(0, 592, 1024, 200)}, {m: at(x + .012, 1.86, z0 - 5.0, 0, PI / 2), w: .50, h: .30, uv: uvBox(0, 800, 512, 224)}); }
  return L;
}

// ---------- assembled vehicles ----------
const DYN = { // acceleration, top speed, braking, sideways grip (m/s2), wheelbase, steering lock, how lazily it turns, body roll, nose dive
  bike: [5.2, 27, 8.5, 7.5, 1.3, .62, .10, 0, 0], bicycle: [1.7, 8.5, 5, 4.5, 1.05, .7, .10, 0, 0], car: [4.3, 36, 9, 7.6, 2.5, .60, .14, .009, .007], foodtruck: [1.9, 20, 6.5, 4.4, 2.85, .58, .26, .013, .009], mini: [3.5, 30, 8, 6.8, 2.28, .62, .13, .012, .010], mpv: [3.8, 34, 8.5, 7, 2.7, .58, .17, .011, .009], pickup: [4.0, 34, 8, 6.4, 3.1, .56, .19, .012, .011], van: [3.0, 28, 7.5, 5.8, 2.4, .60, .19, .013, .010], lorry: [2.1, 23, 6.5, 4.6, 2.85, .58, .26, .012, .008], bus: [1.5, 21, 5.5, 3.6, 5.6, .68, .34, .010, .005]};
const model = (k, far) => cache[k + (far ? '_' : '')] ??= TWO[k] ? buildBike(k, far) : buildCar(k, far), pool = {}, _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _p = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
const mesh = (g, geo, mat, cast = true, v) => { const o = new T.Mesh(geo, mat); o.userData.v = v; o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
// soft dark patch under each vehicle, so it sits on the road in shade too
const underMat = new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), underGeo = (() => { const g = new T.PlaneGeometry(1, 1, 8, 8).rotateX(-PI / 2), P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) c.push(0, 0, 0, .86 * smooth(.5, .25, abs(P.getX(i))) * smooth(.5, .38, abs(P.getZ(i)))); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); return g; })();
const SHIRT = [0xc9ced4, 0x27405e, 0x7c2b2b, 0x3d5a45, 0xd8c39a, 0x2b2b30, 0x5b7fa3];
function shell(k, color) {
  const free = pool[k]?.pop(); if (free) return free; const two = !!TWO[k], q = model(k), g = new T.Group(), body = new T.Group(), v = {tint: new T.Vector4(1, 1, 1, 0), wear: new T.Vector4(.35, 0, .5, 0)}, v2 = {tint: new T.Vector4(1, 1, 1, 0), wear: new T.Vector4(0, 0, .15 + random() * .7, 0)}, i = random() * PL | 0; g.add(body); g.rotation.order = 'YXZ'; mesh(body, q.geo, BODY, true, v); { const o = mesh(g, underGeo, underMat, false), S = q.S; o.receiveShadow = false; o.renderOrder = 1; o.position.y = .03; o.scale.set(S.wid * (two ? .9 : 1.25), 1, S.len * 1.1); } let wheels, steer, rider; const shirt = new T.Color(SHIRT[random() * SHIRT.length | 0]); v2.tint.set(shirt.r, shirt.g, shirt.b, 0);
  if (two) { const S = q.S; steer = new T.Group(); steer.position.set(0, 0, S.hd[0]); const tilt = new T.Group(); tilt.position.set(0, 0, -S.hd[0]); steer.add(tilt); body.add(steer); mesh(tilt, q.steer, BODY, true, v); wheels = [mesh(tilt, q.w[0], BODY), mesh(body, q.w[1], BODY)]; wheels[0].position.set(0, S.R, S.zf); wheels[1].position.set(0, S.R, S.zr); rider = mesh(body, q.rider, BODY, true, v2); rider.visible = false; if (k != 'bicycle') mesh(body, plateGeo([[0, .575, -.896, .145, .115, 1, ...bikeUV(i), -.25]]), plates(), false); }
  else { const {S, sk, axle, wz} = q; const gl = mesh(body, q.glass, glassMat, false, v); gl.renderOrder = 3; wheels = new T.InstancedMesh(cache['w' + k] ??= wheelGeo(S.R, S.tw, S.rim), BODY, 4); wheels.castShadow = wheels.receiveShadow = true; wheels.userData = {wz, axle}; wheels.frustumCulled = false; g.add(wheels);
    const [zF, zB, dec] = cache['p' + k] ??= [sk.probe('front', 0, S.plate[0]).p[2] + .02, S.cab ? -S.len / 2 - .012 : sk.probe('rear', 0, S.plate[1]).p[2] - .012, decals(k, S, sk)], l = [[0, S.plate[0], zF, .50, .11, 0, ...longUV(i)], [0, S.cab ? .74 : S.plate[1], zB, .50, .11, 1, ...longUV(i)]]; l.push(...dec); if (S.len > 9) l.push([0, 2.70, S.len / 2 - .235, 1.5, .19, 0, ...uvBox(0, 440, 1024, 63), .09]); mesh(body, plateGeo(l), plates(), false).receiveShadow = true;
    const D = cache['d' + k] ??= (() => { const G = new Geo(), sy = S.sill + (S.cab ? .62 : S.len > 9 ? .75 : .24), z = S.len / 2 - S.seat[0], dx = S.len > 9 ? .65 : S.wid * .215, wy = S.len > 9 ? 1.40 : sk.dk(S.cowl), H = new Geo(), hy = min(sy + .22, S.roof[1][1] - .93); person(H, {hip: [hy, z - .06], lean: -.16, hand: [.15, wy + .04, z + .40], foot: [.12, S.sill + .12, z + .62], knee: [hy + .10, z + .34]}); for (let i = 0; i < H.p.length; i += 3) H.p[i] -= dx; return H.build(); })();
    rider = mesh(body, D, BODY, false, v2); rider.visible = false; }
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
    const ks = [...MIX.map(q => q[0])]; let i = 0; const step = () => { if (i >= ks.length * 2) return; model(ks[i >> 1], i & 1); i++; setTimeout(step, 40); }; setTimeout(step, 300); // build models a little at a time
  }
  legs(c) { // keep the next 45 m of road known, so corners are seen coming
    let L = 0; for (const l of c.path) L += l.l; while (L < 45 + c.s) { const q = c.path[c.path.length - 1], j = q.i + q.dir, opt = []; for (const [r, i] of W.nextRoads(q.r, j)) { if (!legOk(r)) continue; for (const d of r.f & 4 ? [1] : [1, -1]) { const n = i + d; if (n < 0 || n >= r.p.length / 2 || r === q.r && d == -q.dir) continue; const l = this.leg(r, i, d), t = abs(wrap(l.a - q.a)); if (t > 2.4 || r.w < c.wid * .5 + .9 || c.len > 5.3 && r.c > 5) continue; opt.push([l, (t < .4 ? 5 : 1) * (r.c <= q.r.c ? 1.5 : .6)]); } } if (!opt.length) return; let s = opt.reduce((a, o) => a + o[1], 0) * random(), o = opt[0]; for (o of opt) if ((s -= o[1]) <= 0) break; c.path.push(o[0]); L += o[0].l; }
  }
  leg(r, i, dir) { const p = r.p, j = i + dir, ax = p[2 * i], az = p[2 * i + 1], x = p[2 * j] - ax, z = p[2 * j + 1] - az, l = hypot(x, z) || .01; return {r, i, dir, ax, az, dx: x / l, dz: z / l, l, a: atan2(x, z)}; }
  lane(c, l) { return clamp((l.r.f & 4 ? .25 : .5) * l.r.w * (c.k == 'bike' ? 1.3 : 1) + (c.lat || 0), l.r.f & 4 || c.go ? -l.r.w + c.wid / 2 : c.wid / 2 + .15, max(.2, l.r.w - c.wid / 2 - .15) + (c.verge || 0)); }
  spawn(px, pz) {
    const a = random() * 6.28, d = 95 + random() * 185, q = W.roadAt(px + cos(a) * d, pz + sin(a) * d, 45, r => r.c >= 1 && r.c <= 6 && !(r.f & 1)); if (!q) return; let k = random() * MIX.reduce((s, m) => s + m[1], 0), kind = 'hatch'; for (const [n, w] of MIX) if ((k -= w) <= 0) { kind = n; break; }
    if ((kind == 'bus' || kind == 'lorry' || kind == 'foodtruck') && q.r.c > 5 || kind == 'bicycle' && q.r.c < 4 || (SPEC[kind]?.wid || 0) * .5 + .9 > q.r.w) kind = 'mini'; const dir = q.r.f & 4 || random() < .5 ? 1 : -1, l = this.leg(q.r, dir > 0 ? q.i : q.i + 1, dir), t = random() * l.l, wid = (TWO[kind] || SPEC[kind]).wid, o = this.lane({k: TWO[kind] ? 'bike' : '', wid}, l), x = l.ax + l.dx * t + l.dz * o, z = l.az + l.dz * t - l.dx * o; if (this.c.some(o => hypot(o.x - x, o.z - z) < 8 + (o.len + 6) / 2) || hypot(x - px, z - pz) < 70) return;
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
