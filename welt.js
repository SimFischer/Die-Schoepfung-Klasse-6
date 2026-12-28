/* Der Planet. Karte: x und z in Metern vom Nordpol aus, entlang der Oberfläche gemessen. */
import * as T from './vendor/three.js';
export const R = 18, PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z), sm = T.MathUtils.smoothstep, mix = T.MathUtils.lerp;
export const ORT = { fernrohr: [-8, -5], linde: [-11.6, -8.4], rat: [-4, 9], bank: [-11.5, 5], bruecke: [3.2, 2], dorf: [11, 3], start: [-3.5, 1.5], garten: [9, -9.2], theater: [7.4, 11.6], see: [2.2, -13.1], zeitweg: [-14, 0], hain: [-5.8, -11.6], labor: [-46, 0], imkerei: [-9, 10.4], schule: [18, 1.6] };
const PLATZ = { fernrohr: 2.6, linde: 2.6, rat: 6.4, bank: 4.4, bruecke: 2.6, dorf: 6.5, start: 2.6, garten: 4.2, theater: 4, see: 2.4, zeitweg: 2.4, hain: 4.6, labor: 4, imkerei: 2.8, schule: 6.6 };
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

export function vogelRichtung({ userData: { a, w, v } }, t) { return V(a.y, -a.x, a.z * .3).cross(a).normalize().applyAxisAngle(a, w + t * v); }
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
/** Auto, Blick nach +z */
const auto = f => netz([teil(kasten(.8, .38, 1.55), f, [0, .36, 0]), teil(kasten(.7, .34, .8), f, [0, .7, -.08]), teil(kasten(.72, .22, .6), '#2f4350', [0, .71, -.08]), teil(kasten(.6, .24, .82), '#2f4350', [0, .7, -.08]), ...[-.4, .4].flatMap(x => [-.48, .48].map(z => teil(rund(.17, .17, .12, 10), '#23272b', [x, .18, z], [0, 0, Math.PI / 2]))), ...[-.26, .26].flatMap(x => [teil(kasten(.14, .1, .04), '#fff3c4', [x, .4, .78]), teil(kasten(.14, .1, .04), '#c8402f', [x, .4, -.78])])]);
const rad = f => netz([...[-.3, .3].map(z => teil(new T.TorusGeometry(.2, .03, 5, 14), '#2b2f33', [0, .22, z], [0, Math.PI / 2, 0])), teil(kasten(.04, .04, .5), f, [0, .42, 0], [.25, 0, 0]), teil(kasten(.04, .34, .04), f, [0, .36, -.12]), teil(kasten(.04, .36, .04), f, [0, .4, .26], [.2, 0, 0]), teil(kasten(.1, .04, .2), '#3b2c22', [0, .55, -.13]), teil(kasten(.34, .03, .03), '#5a6066', [0, .6, .22])]);
function dach(b, h, t) { const s = new T.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath(); return new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2); }
function haus(wand, ziegel) {
  return netz([teil(kasten(2.2, 1.9, 2), wand, [0, .75, 0]), teil(kasten(2.3, .5, 2.1), '#8b8478', [0, -.05, 0]), teil(dach(2.7, 1.25, 2.5), ziegel, [0, 1.68, 0]), teil(kasten(.55, 1.05, .08), '#6b4a30', [-.45, .7, 1.01]), teil(kasten(.5, .45, .08), '#ffe9a8', [.5, 1.05, 1.01]), teil(kasten(.6, .07, .12), '#f7f1e2', [.5, .8, 1.02]),
    teil(kasten(.08, .5, .5), '#ffe9a8', [1.1, 1, 0]), teil(kasten(.35, .9, .35), '#9b6a55', [.65, 2.6, -.4])]);
}

/* Pflanzen, die größer und kleiner werden können */
function wachsstoff() { const m = new T.MeshLambertMaterial({ vertexColors: true }), u = { value: 1 }; m.onBeforeCompile = s => { s.uniforms.wuchs = u; s.vertexShader = 'uniform float wuchs;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= wuchs;'); }; m.customProgramCacheKey = () => 'wuchs'; m.wuchs = u; return m; }

/* ---------- Welt bauen ---------- */
export function weltBauen() {
  const welt = new T.Group(), gebaut = new T.Group(), gruen = wachsstoff(), bunt = wachsstoff(), gross = wachsstoff(), klein = wachsstoff(), c = new T.Color(), p = V(), merk = new Map();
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
  welt.add(gebaut); const frei = Object.entries(ORT).map(([k, o]) => [richtung(...o), PLATZ[k]]); for (let x = -15; x > -27; x -= 2) frei.push([richtung(x, 0), 1.9]); const platz = (d, r) => { const h = land(d); if (h < .4 || h > 2.2 || flussAbstand(d) < 2.6 || frei.some(([q, a]) => q.distanceTo(d) * R < a * r)) return false; if (d.y > 0) { const [x, z] = karte(d); if (frei.some(([a, b], i) => Math.hypot(a - x, b - z) < [2.6, 2.6, 6.4, 4.4, 2.6, 6.5, 2.6][i] * r) || Math.abs(z - 2) < 1.6 && Math.abs(x - 3) < 8) return false; } return true; };
  const streuen = (geo, n, mat, r, dichte, gross, fest = 0, schatten = true) => {
    const l = [], q = new T.Quaternion(), dr = new T.Quaternion(), M = new T.Matrix4(); let v = 0;
    while (l.length < n && v++ < n * 40) { const y = zufall() * 2 - 1, u = zufall() * 2 * PI, s = Math.sqrt(1 - y * y), d = V(Math.cos(u) * s, y, Math.sin(u) * s); if (!platz(d, r) || rausch(d.x * 3.5 + dichte, d.y * 3.5, d.z * 3.5) < dichte * .1 - .12) continue;
      const k = gross[0] + zufall() * (gross[1] - gross[0]); if (fest && hindernisse.some(o => o.d.distanceTo(d) * R < fest * 2.6)) continue; q.setFromUnitVectors(O, d).multiply(dr.setFromAxisAngle(O, zufall() * 7)); l.push(M.compose(d.clone().multiplyScalar(R + land(d) - .06), q, V(k, k * (.9 + zufall() * .25), k)).clone()); if (fest) hindernisse.push({ d, r: fest * k }); }
    const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = schatten; m.receiveShadow = true; m.frustumCulled = false; welt.add(m); return m;
  };
  const stamm = teil(rund(.1, .15, .9, 6), '#7a5638', [0, .4, 0]);
  const kiefer = () => eins([stamm.clone(), teil(kegel(.85, 1.3), '#2f7350', [0, 1.25, 0]), teil(kegel(.66, 1.1), '#3a8258', [0, 1.85, 0]), teil(kegel(.44, .9), '#479164', [0, 2.45, 0])]);
  streuen(kiefer(), 95, gruen, 1, 1, [.7, 1.15], .3);
  streuen(eins([stamm, teil(ball(.72), '#5fa04a', [0, 1.45, 0]), teil(ball(.5), '#6fae52', [.42, 1.25, .2]), teil(ball(.48), '#54944a', [-.36, 1.3, -.22])]), 85, gruen, 1, 2, [.75, 1.2], .3);
  streuen(teil(new T.DodecahedronGeometry(.32), '#a39c92', [0, .08, 0], [.4, .2, 0], [1, .75, 1.2]), 70, gruen, .8, 1, [.5, 1.3], 0);
  streuen(eins([[-.09, .3], [0, 0], [.09, -.3]].map(([x, r]) => teil(kegel(.035, .34, 3), '#5e9a48', [x, .16, x * .6], [r * .4, 0, r]))), 900, gruen, .5, 0, [.7, 1.3], 0, false);
  const beet = new T.Object3D(); let sorte = 0; for (const [f, m] of [['#f4f0e4', '#e8b52e'], ['#d8577a', '#f6d65a'], ['#7a78cf', '#f6e58a']]) { const blume = eins([teil(rund(.015, .015, .26, 4), '#4f8a44', [0, .13, 0]), teil(ball(.075, 0), f, [0, .28, 0], [0, 0, 0], [1.3, .55, 1.3]), teil(ball(.035, 0), m, [0, .33, 0])]); streuen(blume, 130, bunt, .5, 0, [.8, 1.4], 0, false);
    // Die Wiese vor den Bienenkästen ist dichter: Hier sieht man, was der Rat bewirkt.
    const dicht = new T.InstancedMesh(blume, bunt, 55); dicht.frustumCulled = false; for (let k = 0; k < 55; k++) { const w = (k * 3 + sorte) * 2.4, q = 3.6 * Math.sqrt((k * 3 + sorte + .5) / 165); stellen(beet, -8.4 + Math.sin(w) * q, 9.7 + Math.cos(w) * q, w); beet.scale.setScalar(.9 + (k * 7 % 10) * .07); beet.updateMatrix(); dicht.setMatrixAt(k, beet.matrix); } welt.add(dicht); sorte++; }
  // Dorf
  const hin = (o, x, z, d = 0, l = 0, r = 0) => { stellen(o, x, z, d, l); gebaut.add(o); if (r) hindernisse.push({ d: richtung(x, z), r }); return o; };
  const haeuser = [['#f3e6cc', '#b9573c', 10, -.8, .3], ['#e7d3ae', '#8f4b3a', 13.6, 1.2, -.9], ['#f6efe0', '#4f6d86', 13.2, 5.6, -1.9], ['#ecd6c2', '#b9573c', 9.2, 7.6, 2.7]].map(([a, b, x, z, d]) => hin(haus(a, b), x, z, d, 0, 1.55));
  // Schule mit Straße, Autos, Fahrrädern und dem Platz für den Müllberg
  const [sx, sz] = ORT.schule, an = (liste, n) => liste.forEach((o, i) => { o.visible = i < n; if (o.userData.fest) o.userData.fest.weg = !o.visible; }), fest = (o, x, z, d, k) => { hin(o, x, z, d); const h = { d: richtung(x, z), r: k, weg: true }; hindernisse.push(h); o.userData.fest = h; o.visible = false; return o; };
  const schule = hin(netz([teil(kasten(4.4, 2.1, 2.2), '#f2dcae', [0, .85, 0]), teil(kasten(4.5, .5, 2.3), '#8b8478', [0, -.05, 0]), teil(dach(2.8, 1.1, 4.7), '#a8483a', [0, 1.88, 0], [0, Math.PI / 2, 0]), teil(kasten(1, 1.5, .5), '#e8c98a', [0, 2.3, 1]), teil(kegel(.85, .7, 4), '#a8483a', [0, 3.38, 1], [0, Math.PI / 4, 0]), teil(rund(.3, .3, .05, 16), '#fffaf0', [0, 2.6, 1.27], [Math.PI / 2, 0, 0]), teil(kasten(.03, .2, .03), '#2b2f33', [0, 2.68, 1.31]), teil(kasten(.14, .03, .03), '#2b2f33', [.06, 2.6, 1.31]), teil(kasten(.8, 1.15, .08), '#5f7f58', [0, .65, 1.11]), ...[-1.7, -1.05, 1.05, 1.7].map(x => teil(kasten(.42, .6, .06), '#bfe0ea', [x, 1.1, 1.11]))]), sx, sz + 3.2, Math.PI);
  for (const x of [-1.5, 0, 1.5]) hindernisse.push({ d: richtung(sx + x, sz + 3.2), r: 1.25 });
  const pflaster = (n, f, breit, x0, z0, dx) => { for (let k = 0; k < n; k++) { const o = netz([teil(kasten(dx + .06, .1, breit), f, [0, .01, 0])]); o.castShadow = false; hin(o, x0 + k * dx, z0); } }; pflaster(14, '#8d9196', 2.3, sx - 4.2, sz - 1, .65);
  const zebra = new T.Group(); for (let k = 0; k < 6; k++) zebra.add(stellen(netz([teil(kasten(.9, .04, .2), '#fbfaf5', [0, .08, 0])]), sx, sz - 1.95 + k * .38)); gebaut.add(zebra);
  const platzGruppe = new T.Group(); for (let k = 0; k < 10; k++) platzGruppe.add(stellen(netz([teil(kasten(.72, .08, 2.2), '#9b9fa4', [0, .01, 0])]), sx - 3 + k * .66, sz - 3.5)); gebaut.add(platzGruppe);
  const lack = ['#c8503c', '#3f7f9a', '#e8b52e', '#f0eee8', '#5f8f58', '#7a5aa8'], autos = [2.1, -1.4, .4, 3.8, -3.1, 2.9, -.6, 1.2, -2.3, -4].map((x, k) => fest(auto(lack[k % 6]), sx + (k < 5 ? x : x), sz - 1 + (k < 5 ? -.55 : .55), k < 5 ? Math.PI / 2 : -Math.PI / 2, .7)), parker = [-2.4, -1.1, .2, 1.5, 2.8].map((x, k) => fest(auto(lack[(k + 2) % 6]), sx + x, sz - 3.5, 0, .7));
  const bus = fest(netz([teil(kasten(1.1, 1.15, 2.9), '#e8b52e', [0, .8, 0]), teil(kasten(1.12, .4, 2.5), '#2f4350', [0, 1.02, -.05]), teil(kasten(.9, .45, 2.92), '#2f4350', [0, 1, 0]), ...[-.52, .52].flatMap(x => [-.9, .9].map(z => teil(rund(.22, .22, .14, 10), '#23272b', [x, .22, z], [0, 0, Math.PI / 2])))]), sx - 5, sz - 3.3, .9, 1.1);
  const raeder = [-2.6, 2.2, -2.15, 2.65, -1.7, 3.1, -1.25, 1.75].map((x, k) => fest(rad(lack[k % 6]), sx + x, sz - 2.6, .25, .2));
  const qualm = new T.InstancedMesh(ball(.2, 1), new T.MeshLambertMaterial({ color: '#8a8782', transparent: true, opacity: .5, depthWrite: false }), 40); qualm.frustumCulled = false; qualm.count = 0; welt.add(qualm);
  const bergOrt = [sx + 4, sz + 2.2], berg = fest(netz(Array.from({ length: 46 }, (_, k) => { const a = k * 2.4, l = 1.25 * Math.sqrt(1 - k / 46 * .95) * (.35 + h3(k, 1, 9) * .65), y = .1 + k / 46 * 1.35, f = ['#3f454b', '#f5f3f0', '#79c9b4', '#d0453a', '#e8b52e', '#d9a05a', '#5a6a8a'][k % 7], t = [h3(k, 2, 9) * 3, a, h3(k, 3, 9) * 3]; return teil(k % 7 === 0 ? ball(.36, 1) : k % 7 === 5 ? kasten(.34, .1, .3) : k % 3 ? kasten(.2, .32, .16) : rund(.09, .09, .34, 7), f, [Math.cos(a) * l, y * (1 - l * .3), Math.sin(a) * l], t); })), ...bergOrt, 0, 1.4);
  const huegel = fest(netz([teil(ball(1.35, 2), '#8a6444', [0, -.35, 0], [0, 0, 0], [1, .7, 1]), teil(rund(.09, .09, .34, 7), '#79c9b4', [.5, .5, .4], [.8, 0, .3]), teil(kasten(.3, .06, .22), '#d0453a', [-.4, .55, .3], [.5, .3, 0])]), ...bergOrt, 0, 1.3);
  const tonnen = [['#3f6fa8', 0], ['#e8c02e', .62], ['#7a5638', 1.24]].map(([f, x]) => fest(netz([teil(rund(.26, .22, .7, 10), f, [0, .35, 0]), teil(rund(.29, .29, .07, 10), '#3b4046', [0, .73, 0])]), sx + 3.1 + x, sz + .55, 0, .3));
  const tisch = fest(netz([teil(kasten(1.5, .08, .7), '#c89a62', [0, .62, 0]), ...[-.65, .65].flatMap(x => [-.25, .25].map(z => teil(kasten(.07, .62, .07), '#7a5638', [x, .3, z]))), ...[-.5, -.1, .35].map((x, k) => teil(kasten(.3, .14, .2), ['#3f8f6a', '#d9603b', '#3f7fb0'][k], [x, .73, 0])), teil(ball(.1, 1), '#d8402f', [.12, .75, .2]), teil(ball(.1, 1), '#8fbf4a', [.6, .75, -.1])]), sx + 3.4, sz + 1.9, .2, .75);
  // Straßenlampen, helle Fenster und Glühwürmchen
  let weich = null; if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, '#fff'); v.addColorStop(.12, '#8a8a8a'); v.addColorStop(.4, '#262626'); v.addColorStop(1, '#000'); x.fillStyle = v; x.fillRect(0, 0, 64, 64); weich = new T.CanvasTexture(c); }
  const schein = new T.SpriteMaterial({ map: weich, color: '#ffdf8a', transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending }), boden0 = new T.MeshBasicMaterial({ map: weich, color: '#ffc860', transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }), leucht = new T.MeshBasicMaterial({ color: '#fff0b8' });
  const lampen = [[7.2, 1], [11.9, -1.6], [11.3, 4.9], [15.6, 3.5], [7.4, 5.3], [15.4, -1.6], [20.6, -1.4], [7.8, -1.9], [20.4, 2.5]].map(([x, z]) => { const o = hin(netz([teil(rund(.05, .07, 2, 6), '#4a5258', [0, .95, 0]), teil(kegel(.24, .16, 8), '#4a5258', [0, 2.16, 0]), teil(ball(.13, 1), '#efe9d6', [0, 2, 0])]), x, z, 0, 0, .14), l = new T.Group(), k = new T.Mesh(ball(.16, 1), leucht), s = new T.Sprite(schein), b = new T.Mesh(new T.CircleGeometry(2.3, 24).rotateX(-Math.PI / 2), boden0); k.position.y = s.position.y = 2; s.scale.setScalar(2.4); b.position.y = .16; l.add(k, s, b); l.visible = false; o.add(l); return l; });
  const fenster = [...haeuser.map(h => [h, [[.5, 1.05, 1.06, 0], [1.15, 1, 0, 1]]]), [schule, [-1.7, -1.05, 1.05, 1.7].map(x => [x, 1.1, 1.15, 0])]].flatMap(([h, l]) => l.map(([x, y, z, q]) => { const m = new T.Mesh(kasten(q ? .04 : .46, .46, q ? .46 : .04), leucht), s = new T.Sprite(schein); m.position.set(x, y, z); s.scale.setScalar(1.7); m.add(s); m.visible = false; h.add(m); return m; }));
  const wuermer = new T.InstancedMesh(ball(.045, 0), new T.MeshBasicMaterial({ color: '#d9ff6a' }), 60); wuermer.frustumCulled = false; wuermer.count = 0; welt.add(wuermer);
  // Sternenzelt mit Milchstraße für die dunkle Nacht
  const sp = [], sf = []; for (let k = 0; k < 1500; k++) { const band = k > 600, a = h3(k, 1, 5) * 2 * PI, h = band ? (h3(k, 2, 5) + h3(k, 3, 5) - 1) * .22 : h3(k, 2, 5) * 2 - 1, l = Math.sqrt(1 - h * h), v = V(Math.cos(a) * l, h, Math.sin(a) * l); if (band) v.applyAxisAngle(V(.5, 0, 1).normalize(), 1.15); v.multiplyScalar(130); sp.push(v.x, v.y, v.z); const g = (band ? .35 : .5) + h3(k, 4, 5) ** 3 * .6, t = h3(k, 6, 5); sf.push(g, g * (.86 + t * .1), g * (.75 + t * .3)); }
  const sternenzelt = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sp, 3)).setAttribute('color', new T.Float32BufferAttribute(sf, 3)), new T.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sternenzelt.frustumCulled = false; sternenzelt.visible = false; welt.add(sternenzelt);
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
  // Garten mit Obstbäumen
  const [gx, gz] = ORT.garten, aepfel = new T.Group(); for (const [x, z] of [[-1.6, -1.9], [1.4, -2.2], [2.6, .3], [-2.7, .9]]) { hin(netz([teil(rund(.11, .17, 1.2, 7), '#7a5638', [0, .5, 0]), teil(ball(.85, 1), '#6aa84c', [0, 1.7, 0]), teil(ball(.55, 1), '#78b355', [.55, 1.45, .2])]), gx + x, gz + z, x, 0, .4); const o = new T.Mesh(eins(Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, y = .7 - i * .13, s = Math.sqrt(Math.max(0, 1 - y * y)); return teil(ball(.095, 1), '#d8402f', [Math.cos(a) * s * .87, 1.65 + y * .8, Math.sin(a) * s * .87]); })), matt); stellen(o, gx + x, gz + z, x); aepfel.add(o); } gebaut.add(aepfel);
  hin(netz([teil(kasten(1.9, .16, 1), '#7a5638', [0, .05, 0]), ...[-.6, -.2, .2, .6].flatMap((x, i) => [-.25, .25].map(z => teil(ball(.14, 0), ['#6fae52', '#e0862f', '#9a4f8a', '#6fae52'][i], [x, .2, z])))]), gx - .2, gz + 2, .4, 0, 1);
  // Theater
  const [tx, tz] = ORT.theater; hin(netz([teil(kasten(3.4, .35, 2), '#9a6e44', [0, .05, 0]), teil(kasten(.16, 2.4, .16), '#6b4a30', [-1.6, 1.3, -.85]), teil(kasten(.16, 2.4, .16), '#6b4a30', [1.6, 1.3, -.85]), teil(kasten(3.6, .2, .2), '#e3b04a', [0, 2.5, -.85]), ...Array.from({ length: 13 }, (_, i) => teil(rund(.14, .16, 2.2, 6), i % 2 ? '#a8303c' : '#c23f48', [-1.45 + i * .24, 1.35, -.9])), teil(kasten(.7, 1.1, .1), '#5f7fa8', [-.95, .75, -.6]), teil(kegel(.5, .5, 4), '#e3b04a', [-.95, 1.5, -.6]), teil(ball(.26, 1), '#ffd968', [.95, 1.95, -.6])]), tx, tz, Math.PI, 0, 1.5);
  // Zeitweg: zehn Meter, bei jedem Schritt der Weltgeschichte ein Fähnchen
  for (let i = 0; i <= 20; i++) hin(netz([teil(rund(.42, .46, .1, 9), i % 2 ? '#d9cba8' : '#c9b58c', [0, .06, 0])]), ORT.zeitweg[0] - i * .5, 0);
  for (const [m, z, t] of [[0, -.8, '#4a3f6b'], [.14, .8, '#e8b52e'], [6.7, -.8, '#2c7fb0'], [7.5, .8, '#3a8f6a'], [9.83, -.8, '#7a9a3a'], [9.95, .8, '#b0703a'], [10, -.8, '#c8402f']]) hin(netz([teil(rund(.03, .03, 1.1, 5), '#6b4a30', [0, .5, 0]), teil(kasten(.03, .3, .46), t, [0, .9, .24])]), ORT.zeitweg[0] - m - (m === 10 ? .25 : 0), z);
  // Imkerei
  for (const [x, z, t] of [[-1.3, -.6, '#e8b52e'], [-1.6, .5, '#5f9ac0'], [-1.1, 1.5, '#d8765a']]) hin(netz([teil(kasten(.6, .5, .5), t, [0, .45, 0]), teil(kasten(.7, .09, .6), '#f3ead2', [0, .74, 0]), teil(kasten(.3, .05, .04), '#3b2c22', [0, .3, .26]), ...[-.2, .2].map(a => teil(kasten(.07, .3, .4), '#6b4a30', [a, .1, 0]))]), ORT.imkerei[0] + x, ORT.imkerei[1] + z, .9, 0, .45);
  // Staunlabor: eine runde Hütte mit Kuppel
  hin(netz([teil(rund(1.3, 1.4, 1.6, 12), '#e9e2d2', [0, .7, 0]), teil(new T.SphereGeometry(1.42, 12, 6, 0, 2 * PI, 0, PI / 2), '#3f7f9a', [0, 1.45, 0]), teil(kasten(.7, 1.15, .1), '#7a4f34', [0, .6, 1.33]), teil(rund(.3, .3, .1, 12), '#ffe9a8', [.95, .95, .95], [PI / 2, 0, -.78]), teil(rund(.06, .06, .8, 6), '#8a8f94', [.5, 2.9, 0]), teil(ball(.2, 1), '#ffd23f', [.5, 3.35, 0])]), ...ORT.labor, 1.2, 0, 1.6);
  // Brücke
  const [qx, qz] = ORT.bruecke, N = 13; for (let i = 0; i < N; i++) { const x = qx + (i / (N - 1) - .5) * 2 * (BL - .1), u = Math.abs(x - qx) / BL, d = richtung(x, qz), o = netz([teil(kasten(.44, .09, BB * 2 + .1), i % 2 ? '#a87a4c' : '#9a6e44', [0, -.05, 0]), ...(i % 3 ? [] : [-1, 1].map(s => teil(kasten(.09, .8, .09), '#6b4a30', [0, .35, s * BB]))), ...[-1, 1].map(s => teil(kasten(.52, .07, .07), '#7a5638', [0, .7, s * BB]))]); const n = Math.sin(u * PI / 2) * .32 * Math.sign(qx - x); stellen(o, x, qz); o.position.copy(d).multiplyScalar(R + .72 + .62 * Math.cos(u * PI / 2)); o.rotateZ(n); gebaut.add(o); }
  // Boot
  const boot = netz([teil(kasten(.75, .3, 1.5), '#b0563c', [0, .08, 0]), teil(kegel(.53, .7, 4), '#b0563c', [0, .08, 1.08], [PI / 2, PI / 4, 0], [1, 1, .4]), teil(kasten(.6, .05, 1.3), '#e8cfa0', [0, .24, 0]), teil(kasten(.72, .06, .25), '#7a5638', [0, .33, -.2])]); gebaut.add(boot);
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
  gebaut.add(zaun, schilder); zaun.visible = schilder.visible = false;
  // Hain im Norden: Bäume, Stümpfe und junge Bäumchen am selben Ort
  const hainOrte = [], hq = new T.Quaternion(), hM = new T.Matrix4(); for (let i = 0; i < 40 && hainOrte.length < 24; i++) { const a = i * 2.4, l = .62 * Math.sqrt(i + .4), x = ORT.hain[0] + Math.cos(a) * l, z = ORT.hain[1] + Math.sin(a) * l, d = richtung(x, z); if (land(d) < .4 || flussAbstand(d) < 3) continue; hq.setFromUnitVectors(O, d); hainOrte.push(hM.compose(d.clone().multiplyScalar(R + land(d) - .06), hq, V(1, .85 + h3(i, 2, 3) * .4, 1)).clone()); hindernisse.push({ d, r: .28 }); }
  const hainNetz = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, hainOrte.length); hainOrte.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; welt.add(m); return m; };
  const hain = hainNetz(kiefer(), gross), stuempfe = hainNetz(eins([teil(rund(.16, .2, .3, 8), '#7a5638', [0, .15, 0]), teil(rund(.15, .15, .02, 8), '#e2c08e', [0, .31, 0])]), matt), jung = hainNetz(kiefer(), klein); stuempfe.visible = jung.visible = false; jung.castShadow = false;
  // Bienen kreisen über Garten und Imkerei
  const biene = eins([teil(ball(.05, 1), '#f0b429', [0, 0, 0], [0, 0, 0], [1, 1, 1.5]), teil(kasten(.085, .085, .03), '#3b2c22', [0, 0, 0]), teil(kasten(.16, .01, .06), '#f4f8fb', [0, .05, 0])]), bienen = new T.InstancedMesh(biene, matt, 30); bienen.frustumCulled = false; welt.add(bienen);
  // Vögel und Wolken
  const vogelGeo = s => teil(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, .14, s * .55, .05, -.06, 0, 0, -.12], 3)).setAttribute('uv', new T.Float32BufferAttribute(6, 2)), '#ffffff'), vMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), voegel = new T.Group();
  for (let i = 0; i < 14; i++) { const o = new T.Group(), k = new T.Mesh(teil(ball(.09, 0), ['#f7f4ec', '#5b6b7a', '#c8764a'][i % 3], [0, 0, 0], [0, 0, 0], [.7, .7, 2]), matt), l = new T.Mesh(vogelGeo(-1), vMat), q = new T.Mesh(vogelGeo(1), vMat); o.add(k, l, q); o.userData = { a: V(h3(i, 1, 1) - .5, h3(i, 2, 1) - .5, h3(i, 3, 1) - .5).normalize(), w: h3(i, 4, 1) * 7, h: 4.2 + h3(i, 5, 1) * 2.4, v: .1 + h3(i, 6, 1) * .07 }; voegel.add(o); } welt.add(voegel);
  const wolken = new T.Group(), wolkenStoff = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#8a97a3', transparent: true, opacity: 0 }); for (let i = 0; i < 13; i++) { const o = new T.Mesh(eins([[0, 0, 0, .9], [.9, -.1, .1, .65], [-.9, -.08, -.1, .7], [.2, .25, .3, .6]].map(([x, y, z, k]) => teil(ball(k, 1), '#ffffff', [x, y, z], [0, 0, 0], [1, .6, 1]))), wolkenStoff), y = 1 - (i + .5) / 6.5, a = i * 2.4, s = Math.sqrt(1 - y * y), d = V(Math.cos(a) * s, y, Math.sin(a) * s); o.position.copy(d).multiplyScalar(R + 8 + h3(i, 7, 7) * 2); o.quaternion.setFromUnitVectors(O, d); o.scale.setScalar(.8 + h3(i, 8, 8) * .7); wolken.add(o); } welt.add(wolken);
  // Verstreuter Müll zum Einsammeln, rund um den ganzen Planeten
  const streu = []; { const gut = d => begehbar(d) && land(d) > .45 && land(d) < 1.9 && !hindernisse.some(o => o.d.distanceTo(d) * R < o.r + .8), arten = [['#79c9b4', rund(.09, .09, .34, 7)], ['#f5f3f0', ball(.19)], ['#d0453a', rund(.09, .09, .24, 9)], ['#e8b52e', kasten(.3, .06, .22)]]; let v = 0;
    while (streu.length < 24 && v++ < 6000) { const nah = streu.length < 14, x = nah ? (zufall() - .5) * 27 : 0, z = nah ? (zufall() - .5) * 27 : 0, a = zufall() * 2 * PI, d = nah ? richtung(x, z) : V(Math.sin(a), Math.cos(a), (zufall() - .5) * .3).normalize(); if (nah && Math.hypot(x, z) > 14 || !nah && d.y > .6 || !gut(d) || streu.some(o => o.d.distanceTo(d) * R < 2.6)) continue; const [farbe, geo] = arten[streu.length % 4], m = netz([teil(geo.clone(), farbe, [0, .1, 0], [1.4, 0, .3])]); m.position.copy(d).multiplyScalar(R + land(d)); m.quaternion.setFromUnitVectors(O, d).multiply(new T.Quaternion().setFromAxisAngle(O, zufall() * 7)); m.scale.setScalar(1.25); gebaut.add(m); streu.push({ d, m }); } }
  // Regenbogen und Sonne
  const regenbogen = new T.Group(); ['#d8453c', '#ee8a34', '#f3cf45', '#5aa85a', '#3f86c0', '#7a58a8'].forEach((f, i) => regenbogen.add(new T.Mesh(new T.TorusGeometry(27.5 - i * .55, .28, 6, 80, PI), new T.MeshBasicMaterial({ color: f, transparent: true, opacity: .62, depthWrite: false })))); regenbogen.rotation.y = .7; regenbogen.position.y = 1; regenbogen.visible = false; welt.add(regenbogen);
  const sonnenball = new T.Group(); sonnenball.add(new T.Mesh(new T.IcosahedronGeometry(4, 4), new T.MeshBasicMaterial({ color: '#ffe9a0' })), new T.Mesh(new T.IcosahedronGeometry(5.2, 4), new T.MeshBasicMaterial({ color: '#ffcf5a', transparent: true, opacity: .35, depthWrite: false }))); sonnenball.visible = false; welt.add(sonnenball);
  // Mond
  const mondRichtung = richtung(-16, -17), mg = new T.IcosahedronGeometry(3.2, 26), ma = mg.attributes.position, mf = new Float32Array(ma.count * 3); const krater = Array.from({ length: 26 }, () => [V(zufall() - .5, zufall() - .5, zufall() - .5).normalize(), .12 + zufall() * .3]);
  for (let i = 0; i < ma.count; i++) { p.fromBufferAttribute(ma, i).normalize(); let t = 0, l = .84 + rausch(p.x * 2.2, p.y * 2.2, p.z * 2.2) * .13; for (const [k, r] of krater) { const q = p.distanceTo(k) / r; if (q < 1.15) { t += q < 1 ? -.16 * (1 - q * q) * r * 3 : .05 * r; l -= q < .95 ? .07 : -.05; } } c.setRGB(l, l * .98, l * .92); c.toArray(mf, i * 3); p.multiplyScalar(3.2 + t); ma.setXYZ(i, p.x, p.y, p.z); }
  mg.setAttribute('color', new T.BufferAttribute(mf, 3)); mg.computeVertexNormals(); const mond = new T.Mesh(mg, new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a5852' })); mond.position.copy(mondRichtung).multiplyScalar(74); welt.add(mond);

  // Mehr Grün: Schilf am Ufer, Farne, Pilze und Palmen am Strand. Steht am Ende, damit alles andere seinen Platz behält.
  const meer = new T.Group(); welt.add(meer);
  const reihe = (geo, l, schatten = false) => { const n = new T.InstancedMesh(geo, gruen, l.length), o = new T.Object3D(); l.forEach(([x, z, k], i) => { stellen(o, x, z, i * 2.4, -.04); o.scale.setScalar(k); o.updateMatrix(); n.setMatrixAt(i, o.matrix); }); n.castShadow = schatten; n.receiveShadow = true; n.frustumCulled = false; welt.add(n); };
  const ufer = []; for (let k = 0; k < 900 && ufer.length < 90; k++) { const z = -11.6 + h3(k, 1, 21) * 28, x = flussX(Math.max(z, -9)) + (h3(k, 2, 21) - .5) * 7, d = richtung(x, z), f = land(d); if (f < -.12 || f > .3 || flussAbstand(d) > 3.4 || rausch(x * .5, 3, z * .5) < -.05 || Math.abs(z - 2) < 1.8 || Math.hypot(x - .6, z - 6.4) < 2.2 || Math.hypot(x + .6, z + 6.2) < 1.8 || Math.hypot(x - 2.2, z + 12) < 1.9 || Math.hypot(x + 1.1, z + 8.4) < .8) continue; ufer.push([x, z, .75 + h3(k, 3, 21) * .55]); }
  reihe(eins([...[[-.1, .12, 0], [.02, -.1, .07], [.11, .08, -.06], [0, .02, -.11], [-.06, -.2, .1]].map(([x, r, z], i) => teil(kegel(.022, .95 + i * .06, 4), i % 2 ? '#7a9a4a' : '#658a3f', [x, .45, z], [r, 0, r * .8])), ...[[.05, .02], [-.05, -.06]].flatMap(([x, z]) => [teil(rund(.01, .01, .95, 4), '#6f8a45', [x, .47, z]), teil(rund(.032, .032, .2, 6), '#7a4a26', [x, .98, z])])]), ufer);
  streuen(eins(Array.from({ length: 7 }, (_, i) => teil(kegel(.07, .5, 3), i % 2 ? '#4f8f3f' : '#3f7d3a', [Math.sin(i * .9) * .16, .15, Math.cos(i * .9) * .16], [Math.cos(i * .9) * .95, 0, -Math.sin(i * .9) * .95], [1, 1, .4]))), 130, gruen, .6, 1, [.7, 1.4], 0, false);
  streuen(eins([[0, 0, 1], [.14, .06, .7], [-.09, .12, .55]].flatMap(([x, z, k]) => [teil(rund(.028 * k, .04 * k, .16 * k, 6), '#f3ead6', [x, .07 * k + .05, z]), teil(ball(.095 * k, 1), '#c8402f', [x, .16 * k + .05, z], [0, 0, 0], [1, .6, 1]), teil(ball(.02 * k, 0), '#fffaf0', [x + .03 * k, .21 * k + .05, z + .04 * k]), teil(ball(.018 * k, 0), '#fffaf0', [x - .05 * k, .2 * k + .05, z + .02 * k])])), 55, gruen, .7, 2, [.9, 1.5], 0, false);
  const palmen = [[-5.6, 16.4, 1], [-7.6, 14.8, .85], [4.9, 15.2, 1.05], [13.4, 11.4, .95], [10.4, 14, .8], [-12.4, 11.8, .9], [-3.2, 18, .8]].filter(([x, z]) => { const d = richtung(x, z); return land(d) > .18 && !hindernisse.some(o => o.d.distanceTo(d) * R < o.r + .4); });
  palmen.forEach(([x, z, k]) => hindernisse.push({ d: richtung(x, z), r: .22 * k }));
  reihe(eins([...[0, 1, 2, 3, 4].map(i => teil(rund(.085 - i * .008, .1 - i * .008, .5, 7), i % 2 ? '#9a7448' : '#8a663e', [.02 * i * i, .2 + i * .45, 0], [0, 0, -.045 * i])), ...Array.from({ length: 8 }, (_, i) => { const a = i * .785; return [teil(ball(.4, 1), i % 2 ? '#4f9a45' : '#5dab4c', [.34 + Math.cos(a) * .42, 2.3, Math.sin(a) * .42], [0, -a, -.35], [1.25, .1, .36]), teil(ball(.26, 1), '#478c40', [.34 + Math.cos(a) * .98, 2.06, Math.sin(a) * .98], [0, -a, -.85], [1.25, .1, .36])]; }).flat(), ...[0, 2.1, 4.2].map(a => teil(ball(.085, 1), '#6b4a30', [.34 + Math.cos(a) * .12, 2.14, Math.sin(a) * .12]))]), palmen, true);

  const M = new T.Matrix4(), q = new T.Quaternion(), dq = new T.Quaternion(), e = new T.Euler(); let menge = 0, farbe = -1;
  let bluete = 1;
  return { welt, gebaut, gelaende, wasser, linde, mond, bank, zaun, schilder, gruen, bunt, fische, voegel, meer, wolken, wolkenStoff, streu, regenbogen, sonnenball, hain, jung, stuempfe,
    /** 1 = alles blüht, 0 = kahl */ setzeBluete(v, obst = v > .8) { bluete = v; bunt.wuchs.value = Math.max(.001, v); aepfel.visible = obst; bienen.count = Math.round(30 * Math.max(0, v - .1)); },
    /** alt: der Wald steht. jungGross: Größe der jungen Bäume, 0 = keine. */ setzeWald(alt, jungGross = 0) { hain.visible = alt; stuempfe.visible = !alt && jungGross < .8; jung.visible = !alt && jungGross > 0; klein.wuchs.value = jungGross; jung.castShadow = jungGross > .8; },
    /** 0 = klar, 1 = voller Müll */ setzeMuell(v) { menge = v; const t = Math.round(sm(v, .05, .9) * 100) / 100; if (t !== farbe) { farbe = t; for (const [i, r, g, b, n] of nass) { const k = t * n * .85; wf[i * 3] = mix(r, trueb.r, k); wf[i * 3 + 1] = mix(g, trueb.g, k); wf[i * 3 + 2] = mix(b, trueb.b, k); } w.attributes.color.needsUpdate = true; } },
    /** Schulweg: wie viele Autos, Räder, Zebrastreifen … */
    setzeSchulweg({ autos: n = 0, rauch = n > 3, parkplatz = false, parker: pk = false, bus: b = false, raeder: f = 0, zebra: q = false }) { an(autos, n); an(parker, pk ? 5 : 0); an([bus], b ? 1 : 0); an(raeder, f); zebra.visible = q; platzGruppe.visible = parkplatz; qualm.count = rauch ? Math.min(40, n * 4) : 0; },
    /** Müllberg hinter der Schule, 0 = weg */
    setzeBerg(v, { tonnen: t = false, tisch: s = false, huegel: h = false } = {}) { an([berg], v > 0 ? 1 : 0); berg.scale.set(.5 + v * .5, v || .01, .5 + v * .5); an([huegel], h ? 1 : 0); an(tonnen, t ? 3 : 0); an([tisch], s ? 1 : 0); },
    /** Licht im Dorf. lampen: 0 = aus, .3 = einzelne, 1 = alle */
    setzeLicht({ lampen: n = 0, fenster: f = false, wuermer: g = false, sterne: st = false, stark = 1 } = {}) { lampen.forEach((l, k) => { l.visible = k < Math.ceil(lampen.length * n); }); fenster.forEach(m => { m.visible = f; }); schein.opacity = Math.min(1, .8 * stark); boden0.opacity = .55 * stark; sternenzelt.visible = st; wuermer.count = g ? 60 : 0; },
    get menge() { return menge; },
    schritt(t) {
      flamme.scale.set(1 + Math.sin(t * 9) * .08, 1 + Math.sin(t * 13) * .16, 1); mond.rotation.y = t * .01;
      muell.forEach(m => { m.count = Math.round(34 * menge); for (let i = 0; i < m.count; i++) { const [x, z, a, b, k] = m.userData.orte[i], d = richtung(x + Math.sin(t * .4 + a) * .08, z + Math.cos(t * .3 + b) * .12); q.setFromUnitVectors(O, d).multiply(dq.setFromEuler(e.set(Math.sin(t * 1.3 + a) * .22, a + t * .06, Math.sin(t * 1.1 + b) * .3))); m.setMatrixAt(i, M.compose(p.copy(d).multiplyScalar(R + .05 + Math.sin(t * 1.6 + b) * .025), q, V(k, k, k))); } m.instanceMatrix.needsUpdate = true; });
      for (let i = 0; i < bienen.count; i++) { const [ox, oz] = i % 2 ? ORT.garten : ORT.imkerei, a = t * (.5 + i % 5 * .12) + i * 1.7, l = 1 + i % 4 * .6, d = richtung(ox + Math.cos(a) * l, oz + Math.sin(a * 1.3) * l); q.setFromUnitVectors(O, d).multiply(dq.setFromAxisAngle(O, -a)); bienen.setMatrixAt(i, M.compose(p.copy(d).multiplyScalar(R + boden(d) + .9 + Math.sin(t * 3 + i) * .25), q, V(1, 1, 1))); } bienen.instanceMatrix.needsUpdate = true;
      if (voegel.visible) for (const o of voegel.children) { const { a, h, w } = o.userData, d = vogelRichtung(o, t), vor = V().crossVectors(a, d); o.position.copy(d).multiplyScalar(R + h); o.quaternion.setFromRotationMatrix(M.makeBasis(V().crossVectors(d, vor), d, vor)); const f = Math.sin(t * 7 + w * 5) * .55; o.children[1].rotation.z = -f; o.children[2].rotation.z = f; }
      for (let k = 0; k < qualm.count; k++) { const o = autos[k >> 2], u = (t * .35 + (k % 4) * .25 + (k >> 2) * .13) % 1, h = o.userData.fest.d, s = .4 + u * 1.7; p.set(Math.sin(k * 5) * .3 * u, .2 + u * 1.9, -.85 - u * .4).applyQuaternion(o.quaternion).add(o.position); qualm.setMatrixAt(k, M.compose(p, q.setFromUnitVectors(O, h), V(s, s, s))); } qualm.instanceMatrix.needsUpdate = true;
      for (let k = 0; k < wuermer.count; k++) { const d = richtung(7.4 + Math.sin(k * 2.4) * (1 + k % 7) * .42 + Math.sin(t * .5 + k) * .4, 3.2 + Math.cos(k * 2.4) * (1 + k % 5) * .7 + Math.cos(t * .4 + k * 2) * .4), s = Math.max(.05, Math.sin(t * 1.4 + k * 1.9)); wuermer.setMatrixAt(k, M.compose(p.copy(d).multiplyScalar(R + boden(d) + .4 + k % 6 * .16 + Math.sin(t + k) * .12), q, V(s, s, s))); } wuermer.instanceMatrix.needsUpdate = true;
      wolken.rotation.y = t * .008; const gesund = menge < .15; rosen.visible = gesund && gebaut.visible;
      for (const f of fische) { const u = (t * .32 + f.userData.t) % 2.4; f.visible = gesund && u < 1 && !fische.aus; if (!f.visible) continue; const z = f.userData.z + u * 1.1, d = richtung(flussX(Math.max(z, -9)), z); f.position.copy(d).multiplyScalar(R - .25 + Math.sin(u * PI) * 1.05); f.quaternion.setFromUnitVectors(O, d).multiply(dq.setFromEuler(e.set(-Math.cos(u * PI) * 1.1, 0, 0))); }
      const bd = richtung(flussX(6.3) + .15, 6.3); boot.position.copy(bd).multiplyScalar(R + .06 + Math.sin(t * 1.2) * .02); boot.quaternion.setFromUnitVectors(O, bd).multiply(dq.setFromEuler(e.set(Math.sin(t) * .03, .25, Math.sin(t * 1.3) * .04)));
    } };
}

/* ---------- Himmel ---------- */
export function himmelBauen() {
  const u = { oben: { value: V(0, 1, 0) }, abend: { value: 0 }, nacht: { value: 0 }, all: { value: 0 }, sterne: { value: 1 } };
  const m = new T.Mesh(new T.SphereGeometry(150, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 oben;uniform float abend,nacht,all,sterne;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=dot(n,oben);float t=smoothstep(-.45,.75,y);
      vec3 tag=mix(vec3(.80,.92,.95),vec3(.25,.53,.76),t),ab=mix(vec3(1.,.66,.42),vec3(.26,.24,.50),smoothstep(-.35,.6,y)),na=mix(vec3(.16,.22,.40),vec3(.04,.06,.16),t);
      vec3 c=mix(mix(mix(tag,ab,abend),na,nacht),vec3(.004,.006,.016),all);vec3 q=n*70.;vec3 z=floor(q);float s=h(z);float r=length(fract(q)-.5);
      c+=step(.985,s)*smoothstep(.32,.05,r)*max(max(nacht,abend*.45),all)*sterne*(.5+.5*h(z+3.));gl_FragColor=vec4(c,1.);}` })); // Farben stehen schon im Bildschirmfarbraum
  m.renderOrder = -1; m.frustumCulled = false; m.userData.u = u; return m;
}
