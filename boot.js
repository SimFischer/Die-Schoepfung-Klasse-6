/* Das Ruderboot und die Tiere, die unterwegs aus dem Wasser springen. */
import * as T from './vendor/three.js';
import { R, teil, netz, rohr, rund, ball, kasten, land, flussAbstand } from './welt.js';
import { Tier } from './figuren.js';
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
/** Tief genug für das Boot, und nicht im engen Fluss */
export const tief = d => land(d) < -.35 && flussAbstand(d) > 3;
/** Eine Bootswand aus Spanten: m = Breite, h = Tiefe */
function schale(farbe, m, h, innen) { const Z = 12, K = 8, p = [], pkt = (i, j) => { const u = i / Z * 2 - 1, b = m * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), .62) + .02, a = j / K * PI; return [Math.cos(a) * b, .3 + u * u * .16 - Math.sin(a) ** .7 * h * (1 - .45 * u * u), u * 1.5 * (innen ? .95 : 1)]; };
  for (let i = 0; i < Z; i++) for (let j = 0; j < K; j++) { const a = pkt(i, j), b = pkt(i + 1, j), c = pkt(i + 1, j + 1), d = pkt(i, j + 1); p.push(...(innen ? [a, c, b, a, d, c] : [a, b, c, a, c, d]).flat()); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return teil(g, farbe); }
export function ruderboot() {
  const g = new T.Group(); g.add(netz([schale('#c8553d', .62, .46), schale('#e6c48c', .56, .24, true), ...[-1, 1].flatMap(s => Array.from({ length: 12 }, (_, i) => { const o = k => { const u = k / 12 * 2 - 1; return [s * (.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), .62) + .02), .31 + u * u * .16, u * 1.5]; }; return rohr(o(i), o(i + 1), .035, '#f3e3bd'); })), teil(kasten(1.02, .05, .26), '#a5683a', [0, .2, -.12]), teil(kasten(.8, .05, .22), '#a5683a', [0, .22, .85]), teil(kasten(.8, .05, .22), '#a5683a', [0, .22, -.95]), ...[-1, 1].map(s => teil(rund(.03, .03, .12, 6), '#6b4a30', [s * .6, .37, .22]))]));
  const ruder = [1, -1].map(s => { const a = new T.Group(); a.position.set(s * .6, .4, .22); a.add(netz([rohr([-s * .42, .04, 0], [s * 1.15, -.08, 0], .024, '#b98a5a'), teil(kasten(.42, .03, .17), '#f0b429', [s * 1.25, -.09, 0])])); g.add(a); return a; });
  let w = 0, zug = 0, neig = 0;
  g.schritt = (dt, tempo, kurve = 0) => { w += dt * (tempo > .1 ? 1.4 + tempo * .5 : 0); zug += ((tempo > .1 ? 1 : 0) - zug) * Math.min(1, dt * 4); neig += (Math.max(-.12, Math.min(.12, kurve * .05)) - neig) * Math.min(1, dt * 4); ruder.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(0, s * -Math.cos(w) * .5 * zug, s * (Math.sin(w) * .2 * zug - .04)); }); };
  g.neigung = () => neig; const E = V(1, 0, 0), A = V(), B = V();
  g.sitzen = (kn, k, innen) => { const h = Math.cos(w) * zug; innen.rotation.z = -neig; k.position.set(0, .015, -.055); kn.torso.quaternion.setFromAxisAngle(E, .1 + h * .22); ['leg-left', 'leg-right'].forEach(n => kn[n].quaternion.setFromAxisAngle(E, -1.25)); [1, -1].forEach(x => kn[x > 0 ? 'arm-left' : 'arm-right'].quaternion.setFromUnitVectors(A.set(x, 0, 0), B.set(x * .35, -.25 - Math.sin(w) * .2 * zug, .9 + h * .2).normalize())); };
  return g;
}
/** Wale und Delfine springen neben dem Boot aus dem Wasser. */
export function springer(eltern, melden) {
  const gr = new T.Group(), wal = [new Tier('wal')], delfine = [0, 1, 2].map(() => new Tier('delfin')), M = new T.Matrix4(), q = new T.Quaternion(), TR = 70, tropfen = new T.InstancedMesh(ball(.09, 1), new T.MeshLambertMaterial({ color: '#eefaff', emissive: '#7fb4c8' }), TR), flug = []; tropfen.frustumCulled = false; tropfen.count = 0; delfine.forEach(d => d.scale.setScalar(1.25)); wal[0].scale.setScalar(1.5);
  gr.add(...wal, ...delfine, tropfen); for (const t of [...wal, ...delfine]) t.visible = false; eltern.add(gr); let naechste = 5, lauf = null, folge = 0, zeit = 0;
  const spritzer = (d, stark) => { const a = V(.3, .9, .2).cross(d).normalize(), b = V().crossVectors(d, a); for (let i = 0; i < 26 * stark && flug.length < TR; i++) { const w = i * 2.4, l = (.5 + Math.random() * 1.4) * stark; flug.push({ t: 0, p: d.clone().multiplyScalar(R + .05), v: a.clone().multiplyScalar(Math.cos(w) * l).addScaledVector(b, Math.sin(w) * l).addScaledVector(d, (2 + Math.random() * 2.4) * stark), d, k: .6 + Math.random() * stark }); } };
  /** Sucht vor dem Boot eine Stelle mit tiefem Wasser. */
  function los(ich, vor) { const gross = folge % 2 === 0; for (const [g, l] of [[-.16, 11], [.06, 12], [-.45, 10], [.3, 10], [-.9, 9], [.9, 9]]) { const r = vor.clone().applyAxisAngle(ich, g), d = ich.clone().addScaledVector(r, l / R).normalize(), quer = V().crossVectors(d, r).normalize().multiplyScalar(g < 0 ? 1 : -1), w = gross ? 5.4 : 4.2; if (![-1, -.5, 0, .5, 1].every(k => tief(d.clone().addScaledVector(quer, k * w / 1.6 / R).normalize()))) continue; lauf = { gross, d, quer, w, t: 0, dauer: gross ? 2.3 : 1.35, da: [] }; folge++; melden(gross); return true; } return false; }
  return { get springt() { return !!lauf; }, sofort() { naechste = 0; },
    schritt(dt, an, ich, vor) { zeit += dt; if (!lauf && an) { naechste -= dt; if (naechste <= 0) naechste = los(ich, vor) ? 14 + Math.random() * 10 : 1.5; }
      if (lauf) { lauf.t += dt; const { gross, d, quer, w, dauer, da } = lauf, liste = gross ? wal : delfine; let fertig = true; liste.forEach((o, i) => { const u = (lauf.t - i * .32) / dauer; o.visible = u > -.12 && u < 1.12; if (u < 1.12) fertig = false; if (!o.visible) return; o.schritt(dt); const s = (u - .5) * w, seit = V().crossVectors(d, quer), p = d.clone().addScaledVector(quer, s / R).addScaledVector(seit, (i - (liste.length - 1) / 2) * 1.1 / R).normalize(), hoch = gross ? 2.5 : 1.7, y = Math.sin(Math.max(-.15, Math.min(1.15, u)) * PI) * hoch - (gross ? .9 : .35), steig = Math.cos(u * PI) * hoch * PI / w;
          o.position.copy(p).multiplyScalar(R + y); const v = quer.clone().addScaledVector(p, -quer.dot(p)).normalize().addScaledVector(p, steig).normalize(), x = V().crossVectors(p, v).normalize(); o.quaternion.setFromRotationMatrix(M.makeBasis(x, V().crossVectors(v, x), v)); if (gross) o.rotateZ(u * 1.1);
          for (const [k, um] of [[0, .06], [1, .94]]) if (u > um && !da[i * 2 + k]) { da[i * 2 + k] = 1; spritzer(p.clone(), gross ? 1.25 : .55); } }); if (fertig) { lauf = null; liste.forEach(o => { o.visible = false; }); } }
      for (let i = flug.length; i--;) { const f = flug[i]; f.t += dt; f.v.addScaledVector(f.d, -7.5 * dt); f.p.addScaledVector(f.v, dt); if (f.p.length() < R - .1) flug.splice(i, 1); } tropfen.count = flug.length; flug.forEach((f, i) => tropfen.setMatrixAt(i, M.compose(f.p, q.identity(), V(f.k, f.k, f.k)))); tropfen.instanceMatrix.needsUpdate = true; } };
}
