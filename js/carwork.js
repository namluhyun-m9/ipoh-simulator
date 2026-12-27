// Runs on another processor: cuts one car after another from js/carshape.js and sends the finished numbers to js/vehicles.js.
import {model, wheel, places, driver} from './carshape.js';
const pack = g => g && {a: Object.entries(g.attributes).map(([n, a]) => [n, a.array, a.itemSize]), i: g.index.array, s: [...g.boundingSphere.center], r: g.boundingSphere.radius};
self.onmessage = e => { const k = e.data, q = model(k), far = model(k, 1), [zF, zB, dec] = places(k), o = {k, geo: pack(q.geo), glass: pack(q.glass), far: pack(far.geo), wheel: pack(wheel(k)), driver: pack(driver(k)), crew: driver(k).userData.n, axle: q.axle, wz: q.wz, places: [zF, zB, dec.map(d => d.m ? {...d, m: d.m.elements} : d)]};
  const L = []; for (const g of [o.geo, o.glass, o.far, o.wheel, o.driver]) if (g) L.push(g.i.buffer, ...g.a.map(a => a[1].buffer)); self.postMessage(o, L); };
