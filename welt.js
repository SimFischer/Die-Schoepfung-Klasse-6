/* Der Planet. Karte: x und z in Metern vom Nordpol aus, entlang der Oberfläche gemessen. */
import * as T from './vendor/three.js';
export const R = 18, PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z), sm = T.MathUtils.smoothstep, mix = T.MathUtils.lerp;
export const ORT = { fernrohr: [-8, -5], linde: [-11.6, -8.4], rat: [-4, 9], bank: [-11.5, 5], bruecke: [3.2, 2], dorf: [11, 3], start: [-3.5, 1.5] };
const FLUSSLAUF = [[2.4, -9], [1.8, -4], [3.2, 0], [3.2, 4], [1.8, 8], [2.8, 13], [2, 23]];
export const flussX = z => { let i = 0; while (i < FLUSSLAUF.length - 2 && z > FLUSSLAUF[i + 1][1]) i++; const [a, b] = [FLUSSLAUF[i], FLUSSLAUF[i + 1]]; return mix(a[0], b[0], sm(z, a[1], b[1])); };

let saat = 7; const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function rausch(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), w = t => t * t * (3 - 2 * t), a = w(x - X), b = w(y - Y), c = w(z - Z);
  const k = (i, j) => mix(h3(X + i, Y + j, Z), h3(X + i, Y + j, Z + 1), c); return mix(mix(k(0, 0), k(1, 0), a), mix(k(0, 1), k(1, 1), a), b) * 2 - 1;
}
export function richtung(x, z) { const r = Math.hypot(x, z); if (r < 1e-6) return V(0, 1, 0); const a = r / R, s = Math.sin(a) / r; return V(x * s, Math.cos(a), z * s); }
export function karte(d) { const a = Math.acos(T.MathUtils.clamp(d.y, -1, 1)), s = Math.hypot(d.x, d.z) || 1e-9; return [d.x / s * a * R, d.z / s * a * R]; }
const glocke = (d, x, z, w) => { const c = richtung(x, z), q = 1 - c.dot(d); return Math.exp(-q * 2 * R * R / (w * w)); };
export function flussAbstand(d) { if (d.y < 0) return 99; const [x, z] = karte(d), z1 = T.MathUtils.clamp(z, -9, 23); return Math.hypot(x - flussX(z1), z - z1); }
export function land(d) {
  const n = rausch(d.x * 3.1 + 5, d.y * 3.1, d.z * 3.1) * .1 + rausch(d.x * 7, d.y * 7 + 9, d.z * 7) * .04, a = Math.acos(T.MathUtils.clamp(d.y, -1, 1));
  const m = Math.max(1.02 - a, .34 - Math.abs(d.z), .7 - (PI - a)) + n;
  let h = m > 0 ? .75 * sm(m, 0, .14) + .2 : -1.1 * sm(-m, 0, .16) + .2 * sm(m, -.1, 0);
  if (m > .05) { const b = sm(m, .05, .25); h += b * (.22 * rausch(d.x * 5, d.y * 5, d.z * 5 + 3) * (1 - .7 * glocke(d, 11, 3, 6)));
    h += 1.3 * glocke(d, ...ORT.fernrohr, 3.6) + .9 * glocke(d, ...ORT.bank, 3.4) + b * (4.6 * glocke(d, 24, -9, 3.6) + 3.8 * glocke(d, 27, -4, 2.8) + 5.2 * glocke(d, 8, -52, 5) + 3.5 * glocke(d, 0, -47, 4)); }
  const f = flussAbstand(d); if (f < 9) { const [, z] = karte(d), w = 1.15 + 1.5 * Math.exp(-((z + 9) ** 2) / 7); h = mix(Math.min(h, -.55), h, sm(f, w * .75, w * 1.75)); }
  return h;
}
const BL = 3.1, BB = .8; // halbe Länge und Breite der Brücke
export function deck(d) { const [x, z] = karte(d), u = Math.abs(x - ORT.bruecke[0]); return d.y > 0 && u < BL && Math.abs(z - ORT.bruecke[1]) < BB ? .72 + .62 * Math.cos(u / BL * PI / 2) : -9; }
export const boden = d => Math.max(land(d), deck(d));
export const hindernisse = [];
export function begehbar(d) { const b = deck(d), h = land(d); return b > 0 || (h > .16 && h < 2.9 && flussAbstand(d) > 1.2); }

const O = V(0, 1, 0);
/** Stellt etwas auf den Planeten. dreh = Winkel um die Hochachse. */
export function stellen(o, x, z, dreh = 0, lift = 0) { const d = richtung(x, z); o.position.copy(d).multiplyScalar(R + boden(d) + lift); o.quaternion.setFromUnitVectors(O, d).multiply(new T.Quaternion().setFromAxisAngle(O, dreh)); return o; }

/* ---------- Formen ---------- */
const F = new T.Color();
export function teil(g, farbe, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(...s))); g.computeVertexNormals(); g.deleteAttribute('uv');
  F.set(farbe); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) F.toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
export const eins = l => T.mergeGeometries(l), kasten = (x, y, z) => new T.BoxGeometry(x, y, z), rund = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n), ball = (r, n = 1) => new T.IcosahedronGeometry(r, n), kegel = (r, h, n = 7) => new T.ConeGeometry(r, h, n);
export const matt = new T.MeshLambertMaterial({ vertexColors: true });
export function netz(teile, mat = matt) { const m = new T.Mesh(eins(teile), mat); m.castShadow = m.receiveShadow = true; return m; }
function dach(b, h, t) { const s = new T.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath(); return new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2); }
function haus(wand, ziegel) {
  return netz([teil(kasten(2.2, 1.9, 2), wand, [0, .75, 0]), teil(kasten(2.3, .5, 2.1), '#8b8478', [0, -.05, 0]), teil(dach(2.7, 1.25, 2.5), ziegel, [0, 1.68, 0]), teil(kasten(.55, 1.05, .08), '#6b4a30', [-.45, .7, 1.01]), teil(kasten(.5, .45, .08), '#ffe9a8', [.5, 1.05, 1.01]), teil(kasten(.6, .07, .12), '#f7f1e2', [.5, .8, 1.02]),
    teil(kasten(.08, .5, .5), '#ffe9a8', [1.1, 1, 0]), teil(kasten(.35, .9, .35), '#9b6a55', [.65, 2.6, -.4])]);
}

/* ---------- Welt bauen ---------- */
export function weltBauen() {
  const welt = new T.Group(), c = new T.Color(), p = V(), merk = new Map();
  const hoehe = d => { const k = Math.round(d.x * 5e3) + '|' + Math.round(d.y * 5e3) + '|' + Math.round(d.z * 5e3); let h = merk.get(k); if (h === undefined) merk.set(k, h = land(d)); return h; };
  // Gelände
  const g = new T.IcosahedronGeometry(1, 50), a = g.attributes.position, far = new Float32Array(a.count * 3), H = [0, 0, 0];
  for (let i = 0; i < a.count; i += 3) {
    const m = V();
    for (let j = 0; j < 3; j++) { p.fromBufferAttribute(a, i + j).normalize(); m.add(p); H[j] = hoehe(p); p.multiplyScalar(R + H[j]); a.setXYZ(i + j, p.x, p.y, p.z); }
    m.normalize(); const h = (H[0] + H[1] + H[2]) / 3, s = Math.max(...H) - Math.min(...H), n = rausch(m.x * 4, m.y * 4 + 7, m.z * 4), k = h3(m.x * 9, m.y * 9, m.z * 9) * .05;
    if (h < .05) c.set('#c9b27c'); else if (h < .34) c.set('#ecd9a0'); else if (h > 3.5) c.set('#f7fafc'); else if (h > 2.45 || s > .55 && h > 1.4) c.set('#9a938c'); else c.set('#79b257').lerp(F.set('#a5c95f'), sm(n, -.5, .6)).lerp(F.set('#4f9a55'), sm(-n, .2, .8) * .8);
    c.offsetHSL(0, 0, k - .025); for (let j = 0; j < 3; j++) c.toArray(far, (i + j) * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(far, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); const gelaende = new T.Mesh(g, matt); gelaende.receiveShadow = true; welt.add(gelaende);
  // Wasser. Punkte im Fluss können trüb werden.
  const w = new T.IcosahedronGeometry(R, 44), wa = w.attributes.position, wf = new Float32Array(wa.count * 3), nass = [], hell = new T.Color('#4db4d2'), tief = new T.Color('#2c7fb0'), trueb = new T.Color('#73603a');
  for (let i = 0; i < wa.count; i++) { p.fromBufferAttribute(wa, i).normalize(); const f = flussAbstand(p), t = sm(-hoehe(p), .2, 1); c.copy(hell).lerp(tief, t); c.toArray(wf, i * 3); if (f < 5) nass.push([i, c.r, c.g, c.b, 1 - sm(f, 2.6, 5)]); }
  w.setAttribute('color', new T.BufferAttribute(wf, 3)); w.deleteAttribute('uv'); w.computeVertexNormals(); const wasser = new T.Mesh(w, new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: '#33505c' })); wasser.receiveShadow = true; welt.add(wasser);
  // Bäume und Kleinkram
  const frei = Object.values(ORT), platz = (d, r) => { const h = land(d); if (h < .4 || h > 2.2 || flussAbstand(d) < 2.6) return false; if (d.y > 0) { const [x, z] = karte(d); if (frei.some(([a, b], i) => Math.hypot(a - x, b - z) < [2.6, 2.6, 6.4, 4.4, 2.6, 6.5, 2.6][i] * r) || Math.abs(z - 2) < 1.6 && Math.abs(x - 3) < 8) return false; } return true; };
  const streuen = (geo, n, mat, r, dichte, gross, fest = 0, schatten = true) => {
    const l = [], q = new T.Quaternion(), dr = new T.Quaternion(), M = new T.Matrix4(); let v = 0;
    while (l.length < n && v++ < n * 40) { const y = zufall() * 2 - 1, u = zufall() * 2 * PI, s = Math.sqrt(1 - y * y), d = V(Math.cos(u) * s, y, Math.sin(u) * s); if (!platz(d, r) || rausch(d.x * 3.5 + dichte, d.y * 3.5, d.z * 3.5) < dichte * .1 - .12) continue;
      const k = gross[0] + zufall() * (gross[1] - gross[0]); if (fest && hindernisse.some(o => o.d.distanceTo(d) * R < fest * 2.6)) continue; q.setFromUnitVectors(O, d).multiply(dr.setFromAxisAngle(O, zufall() * 7)); l.push(M.compose(d.clone().multiplyScalar(R + land(d) - .06), q, V(k, k * (.9 + zufall() * .25), k)).clone()); if (fest) hindernisse.push({ d, r: fest * k }); }
    const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = schatten; m.receiveShadow = true; m.frustumCulled = false; welt.add(m); return m;
  };
  const stamm = teil(rund(.1, .15, .9, 6), '#7a5638', [0, .4, 0]);
  streuen(eins([stamm, teil(kegel(.85, 1.3), '#2f7350', [0, 1.25, 0]), teil(kegel(.66, 1.1), '#3a8258', [0, 1.85, 0]), teil(kegel(.44, .9), '#479164', [0, 2.45, 0])]), 95, matt, 1, 1, [.7, 1.15], .3);
  streuen(eins([stamm, teil(ball(.72), '#5fa04a', [0, 1.45, 0]), teil(ball(.5), '#6fae52', [.42, 1.25, .2]), teil(ball(.48), '#54944a', [-.36, 1.3, -.22])]), 85, matt, 1, 2, [.75, 1.2], .3);
  streuen(teil(new T.DodecahedronGeometry(.32), '#a39c92', [0, .08, 0], [.4, .2, 0], [1, .75, 1.2]), 70, matt, .8, 1, [.5, 1.3], 0);
  streuen(eins([[-.09, .3], [0, 0], [.09, -.3]].map(([x, r]) => teil(kegel(.035, .34, 3), '#5e9a48', [x, .16, x * .6], [r * .4, 0, r]))), 900, matt, .5, 0, [.7, 1.3], 0, false);
  for (const [f, m] of [['#f4f0e4', '#e8b52e'], ['#d8577a', '#f6d65a'], ['#7a78cf', '#f6e58a']]) streuen(eins([teil(rund(.015, .015, .26, 4), '#4f8a44', [0, .13, 0]), teil(ball(.075, 0), f, [0, .28, 0], [0, 0, 0], [1.3, .55, 1.3]), teil(ball(.035, 0), m, [0, .33, 0])]), 130, matt, .5, 0, [.8, 1.4], 0, false);
  // Dorf
  const hin = (o, x, z, d = 0, l = 0, r = 0) => { stellen(o, x, z, d, l); welt.add(o); if (r) hindernisse.push({ d: richtung(x, z), r }); return o; };
  hin(haus('#f3e6cc', '#b9573c'), 10, -.8, .3, 0, 1.55); hin(haus('#e7d3ae', '#8f4b3a'), 13.6, 1.2, -.9, 0, 1.55); hin(haus('#f6efe0', '#4f6d86'), 13.2, 5.6, -1.9, 0, 1.55); hin(haus('#ecd6c2', '#b9573c'), 9.2, 7.6, 2.7, 0, 1.55);
  hin(netz([teil(kasten(1.7, .1, .8), '#a87a4c', [0, .75, 0]), ...[-.75, .75].flatMap(x => [-.33, .33].map(z => teil(kasten(.08, z < 0 ? 1.9 : 1.7, .08), '#7a5638', [x, .85, z]))), ...[0, 1, 2, 3].map(i => teil(kasten(.44, .06, 1.05), i % 2 ? '#fbf6ea' : '#c8503c', [-.66 + i * .44, 1.78, 0], [.2, 0, 0])), ...[-.5, -.1, .3].map((x, i) => teil(ball(.15), ['#d9542f', '#e8b52e', '#6fae52'][i], [x, .9, .1]))]), 9.4, 3.2, -PI / 2, 0, .95);
  // Fernrohr, Linde, Feuerkreis, Bank
  const [fx, fz] = ORT.fernrohr;
  hin(netz([...[0, 1, 2].map(i => { const w = i * 2.1; return teil(rund(.035, .045, 1.15, 5), '#6b4a30', [Math.sin(w) * .22, .5, Math.cos(w) * .22], [-Math.cos(w) * .38, 0, Math.sin(w) * .38]); }), teil(rund(.17, .13, 1.1, 12), '#d1a544', [0, 1.2, .1], [.95, 0, 0]), teil(rund(.19, .19, .12, 12), '#8a6420', [0, 1.52, .55], [.95, 0, 0]), teil(rund(.08, .1, .2, 10), '#3b332b', [0, .86, -.4], [.95, 0, 0])]), fx, fz, .5, 0, .5);
  const linde = hin(netz([teil(rund(.42, .62, 2.4, 9), '#6f4f36', [0, 1, 0]), teil(rund(.14, .22, 1.5, 6), '#6f4f36', [.6, 2.2, 0], [0, 0, -.8]), teil(rund(.14, .22, 1.5, 6), '#6f4f36', [-.5, 2.3, .3], [.3, 0, .7]), ...[[0, 3.9, 0, 1.6], [1.2, 3.1, .2, 1.1], [-1.2, 3.2, .4, 1.15], [.2, 3.1, 1.1, 1.1], [0, 3.2, -1.1, 1.15], [.7, 4.3, -.4, .9]].map(([x, y, z, r], i) => teil(ball(r, 2), ['#6aa84c', '#5c9a45', '#78b355'][i % 3], [x, y, z]))]), ...ORT.linde, 0, 0, .8);
  const [rx, rz] = ORT.rat; for (let i = 0; i < 7; i++) { const w = i / 7 * 2 * PI + .3; hin(netz([teil(rund(.3, .34, .45, 9), '#8a6444', [0, .15, 0]), teil(rund(.28, .28, .03, 9), '#d9b684', [0, .385, 0])]), rx + Math.sin(w) * 2, rz + Math.cos(w) * 2, 0, 0, .35); }
  hin(netz([...Array.from({ length: 8 }, (_, i) => teil(ball(.15, 0), '#8f8a84', [Math.sin(i * PI / 4) * .5, .05, Math.cos(i * PI / 4) * .5])), ...[0, 1, 2].map(i => teil(rund(.06, .07, .8, 5), '#6b4a30', [0, .18, 0], [1.1, i * 2.1, 0]))]), rx, rz, 0, 0, .7);
  const flamme = hin(new T.Mesh(eins([teil(kegel(.24, .75, 6), '#ff9a2e', [0, .5, 0]), teil(kegel(.13, .45, 6), '#ffe27a', [.04, .42, .1])]), new T.MeshBasicMaterial({ vertexColors: true })), rx, rz);
  const [bx, bz] = ORT.bank; const bank = hin(netz([teil(kasten(1.9, .08, .5), '#a87a4c', [0, .4, 0]), teil(kasten(1.9, .28, .07), '#a87a4c', [0, .72, -.26], [-.15, 0, 0]), ...[-.75, .75].map(x => teil(kasten(.1, .75, .5), '#6b4a30', [x, .1, -.02]))]), bx, bz, .9, 0, .75);
  hin(netz([teil(rund(.2, .3, 1.8, 8), '#6f4f36', [0, .8, 0]), ...[[0, 2.4, 0, 1.1], [.7, 2, .3, .75], [-.7, 2.1, -.1, .8]].map(([x, y, z, r]) => teil(ball(r, 2), '#d98fa8', [x, y, z]))]), bx - 1.7, bz + 1.5, 0, 0, .5);
  // Brücke
  const [qx, qz] = ORT.bruecke, N = 13; for (let i = 0; i < N; i++) { const x = qx + (i / (N - 1) - .5) * 2 * (BL - .1), u = Math.abs(x - qx) / BL, d = richtung(x, qz), o = netz([teil(kasten(.44, .09, BB * 2 + .1), i % 2 ? '#a87a4c' : '#9a6e44', [0, -.05, 0]), ...(i % 3 ? [] : [-1, 1].map(s => teil(kasten(.09, .8, .09), '#6b4a30', [0, .35, s * BB]))), ...[-1, 1].map(s => teil(kasten(.52, .07, .07), '#7a5638', [0, .7, s * BB]))]); const n = Math.sin(u * PI / 2) * .32 * Math.sign(qx - x); stellen(o, x, qz); o.position.copy(d).multiplyScalar(R + .72 + .62 * Math.cos(u * PI / 2)); o.rotateZ(n); welt.add(o); }
  // Boot
  const boot = netz([teil(kasten(.75, .3, 1.5), '#b0563c', [0, .08, 0]), teil(kegel(.53, .7, 4), '#b0563c', [0, .08, 1.08], [PI / 2, PI / 4, 0], [1, 1, .4]), teil(kasten(.6, .05, 1.3), '#e8cfa0', [0, .24, 0]), teil(kasten(.72, .06, .25), '#7a5638', [0, .33, -.2])]); welt.add(boot);
  // Müll: Flaschen, Tüten, Dosen
  const muell = [eins([teil(rund(.09, .09, .3, 7), '#79c9b4', [0, 0, 0], [PI / 2, 0, 0]), teil(rund(.035, .06, .14, 6), '#79c9b4', [0, 0, .2], [PI / 2, 0, 0]), teil(rund(.04, .04, .05, 6), '#d9402f', [0, 0, .29], [PI / 2, 0, 0])]), teil(ball(.2), '#f5f3f0', [0, .03, 0], [0, 0, 0], [1.2, .55, .9]), eins([teil(rund(.09, .09, .24, 9), '#d0453a', [0, 0, 0], [PI / 2, 0, .4]), teil(rund(.092, .092, .05, 9), '#dfe3e6', [0, 0, 0], [PI / 2, 0, .4])])]
    .map((geo, k) => { const m = new T.InstancedMesh(geo, matt, 34); m.frustumCulled = false; m.userData.orte = Array.from({ length: 34 }, () => { const z = -9.5 + zufall() * 24; return [flussX(Math.max(z, -9)) + (zufall() - .5) * (z < -6.5 ? 3.4 : 1.7), z, zufall() * 7, zufall() * 7, .85 + zufall() * .5]; }); welt.add(m); return m; });
  // Fische
  const fische = [0, 1, 2, 3, 4].map(i => { const m = netz([teil(ball(.17), '#f08a3c', [0, 0, 0], [0, 0, 0], [.5, .8, 1.5]), teil(kegel(.15, .22, 4), '#f2b05c', [0, 0, -.32], [PI / 2, 0, 0], [.35, 1, 1])]); m.userData = { z: [-8, -2.5, 5.4, 7.5, 11][i], t: i * 1.7 }; welt.add(m); return m; });
  // Seerosen am Ufer, wenn der Fluss gesund ist
  const rosen = new T.Group(); for (let i = 0; i < 22; i++) { const z = -10 + i * 1.05, s = i % 2 ? 1 : -1; if (Math.abs(z - 2) < 1.4) continue; const o = netz([teil(rund(.24, .24, .03, 9), '#3f8f57'), teil(ball(.1, 0), i % 3 ? '#f6d9e4' : '#fff6d8', [.04, .08, 0])]); o.position.copy(richtung(flussX(Math.max(z, -9)) + s * (z < -7 ? 1.7 : .85), z)).multiplyScalar(R + .03); o.quaternion.setFromUnitVectors(O, o.position.clone().normalize()); rosen.add(o); } welt.add(rosen);
  // Zaun und Schilder
  const zaun = new T.Group(), schilder = new T.Group(); for (let z = -7; z < 16; z += .95) for (const s of [-1, 1]) { if (Math.abs(z - 2) < 1.3) continue; const x = flussX(z) + s * 2.15, o = netz([teil(kasten(.1, .95, .1), '#6b4a30', [0, .4, 0]), ...[.35, .7].map(y => teil(kasten(.05, .09, 1), '#8a6444', [0, y, .47]))]); stellen(o, x, z, Math.atan2(flussX(z + .95) - flussX(z), .95)); zaun.add(o); }
  for (const [x, z, d] of [[6.6, 3.5, -1.2], [-.3, 5.6, .9], [5, 8.4, -1.9]]) schilder.add(stellen(netz([teil(kasten(.1, 1.3, .1), '#6b4a30', [0, .55, 0]), teil(kasten(1, .6, .07), '#f7f1e2', [0, 1.15, .06]), teil(rund(.2, .2, .03, 16), '#c8402f', [0, 1.15, .11], [PI / 2, 0, 0]), teil(rund(.14, .14, .04, 16), '#f7f1e2', [0, 1.15, .115], [PI / 2, 0, 0]), teil(kasten(.32, .05, .03), '#c8402f', [0, 1.15, .13], [0, 0, .8])]), x, z, d));
  welt.add(zaun, schilder); zaun.visible = schilder.visible = false;
  // Mond
  const mondRichtung = richtung(-16, -17), mg = new T.IcosahedronGeometry(3.2, 26), ma = mg.attributes.position, mf = new Float32Array(ma.count * 3); const krater = Array.from({ length: 26 }, () => [V(zufall() - .5, zufall() - .5, zufall() - .5).normalize(), .12 + zufall() * .3]);
  for (let i = 0; i < ma.count; i++) { p.fromBufferAttribute(ma, i).normalize(); let t = 0, l = .84 + rausch(p.x * 2.2, p.y * 2.2, p.z * 2.2) * .13; for (const [k, r] of krater) { const q = p.distanceTo(k) / r; if (q < 1.15) { t += q < 1 ? -.16 * (1 - q * q) * r * 3 : .05 * r; l -= q < .95 ? .07 : -.05; } } c.setRGB(l, l * .98, l * .92); c.toArray(mf, i * 3); p.multiplyScalar(3.2 + t); ma.setXYZ(i, p.x, p.y, p.z); }
  mg.setAttribute('color', new T.BufferAttribute(mf, 3)); mg.computeVertexNormals(); const mond = new T.Mesh(mg, new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a5852' })); mond.position.copy(mondRichtung).multiplyScalar(74); welt.add(mond);

  const M = new T.Matrix4(), q = new T.Quaternion(), dq = new T.Quaternion(), e = new T.Euler(); let menge = 0, farbe = -1;
  return { welt, gelaende, wasser, linde, mond, bank, zaun, schilder,
    /** 0 = klar, 1 = voller Müll */ setzeMuell(v) { menge = v; const t = Math.round(sm(v, .05, .9) * 100) / 100; if (t !== farbe) { farbe = t; for (const [i, r, g, b, n] of nass) { const k = t * n * .85; wf[i * 3] = mix(r, trueb.r, k); wf[i * 3 + 1] = mix(g, trueb.g, k); wf[i * 3 + 2] = mix(b, trueb.b, k); } w.attributes.color.needsUpdate = true; } },
    get menge() { return menge; },
    schritt(t) {
      flamme.scale.set(1 + Math.sin(t * 9) * .08, 1 + Math.sin(t * 13) * .16, 1); mond.rotation.y = t * .01;
      muell.forEach(m => { m.count = Math.round(34 * menge); for (let i = 0; i < m.count; i++) { const [x, z, a, b, k] = m.userData.orte[i], d = richtung(x + Math.sin(t * .4 + a) * .08, z + Math.cos(t * .3 + b) * .12); q.setFromUnitVectors(O, d).multiply(dq.setFromEuler(e.set(Math.sin(t * 1.3 + a) * .22, a + t * .06, Math.sin(t * 1.1 + b) * .3))); m.setMatrixAt(i, M.compose(p.copy(d).multiplyScalar(R + .05 + Math.sin(t * 1.6 + b) * .025), q, V(k, k, k))); } m.instanceMatrix.needsUpdate = true; });
      const gesund = menge < .15; rosen.visible = gesund;
      for (const f of fische) { const u = (t * .32 + f.userData.t) % 2.4; f.visible = gesund && u < 1; if (!f.visible) continue; const z = f.userData.z + u * 1.1, d = richtung(flussX(Math.max(z, -9)), z); f.position.copy(d).multiplyScalar(R - .25 + Math.sin(u * PI) * 1.05); f.quaternion.setFromUnitVectors(O, d).multiply(dq.setFromEuler(e.set(-Math.cos(u * PI) * 1.1, 0, 0))); }
      const bd = richtung(flussX(6.3) + .15, 6.3); boot.position.copy(bd).multiplyScalar(R + .06 + Math.sin(t * 1.2) * .02); boot.quaternion.setFromUnitVectors(O, bd).multiply(dq.setFromEuler(e.set(Math.sin(t) * .03, .25, Math.sin(t * 1.3) * .04)));
    } };
}

/* ---------- Himmel ---------- */
export function himmelBauen() {
  const u = { oben: { value: V(0, 1, 0) }, abend: { value: 0 }, nacht: { value: 0 } };
  const m = new T.Mesh(new T.SphereGeometry(150, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 oben;uniform float abend,nacht;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=dot(n,oben);float t=smoothstep(-.45,.75,y);
      vec3 tag=mix(vec3(.80,.92,.95),vec3(.25,.53,.76),t),ab=mix(vec3(1.,.66,.42),vec3(.26,.24,.50),smoothstep(-.35,.6,y)),na=mix(vec3(.16,.22,.40),vec3(.04,.06,.16),t);
      vec3 c=mix(mix(tag,ab,abend),na,nacht);vec3 q=n*70.;vec3 z=floor(q);float s=h(z);float r=length(fract(q)-.5);
      c+=step(.985,s)*smoothstep(.32,.05,r)*max(nacht,abend*.45)*(.5+.5*h(z+3.));gl_FragColor=vec4(c,1.);}` })); // Farben stehen schon im Bildschirmfarbraum
  m.renderOrder = -1; m.frustumCulled = false; m.userData.u = u; return m;
}
