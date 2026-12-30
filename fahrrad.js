/* Das Fahrrad: aus Fundstücken gebaut, mit drehenden Rädern und Pedalen. Maße in der Größe der Figurenvorlage (Hüfte bei .176). */
import * as T from './vendor/three.js';
import { teil, netz, rohr, rund, ball, kasten } from './welt.js';
const PI = Math.PI, RAD = .15, HINTEN = -.25, VORN = .27, TRET = [.165, .02], KURBEL = .042, HUEFTE = [.345, -.1], BEIN = .176;
const reifen = () => netz([teil(new T.TorusGeometry(RAD - .017, .017, 7, 24), '#2b2f33', [0, 0, 0], [0, PI / 2, 0]), teil(new T.TorusGeometry(RAD - .036, .006, 5, 24), '#e9eef0', [0, 0, 0], [0, PI / 2, 0]), teil(rund(.018, .018, .06, 8), '#8d959b', [0, 0, 0], [0, 0, PI / 2]), ...[0, 1, 2, 3].map(k => teil(kasten(.005, RAD * 1.7, .005), '#dfe5e8', [0, 0, 0], [k * PI / 4, 0, 0])), teil(ball(.017, 1), '#f0b429', [.008, .075, 0]), teil(ball(.017, 1), '#e8553f', [.008, -.075, 0])]);
export function fahrrad() {
  const g = new T.Group(), f = '#3f9f6a', t = [0, ...TRET], s = [0, .3, -.1], l = [0, .33, .185], h = [0, RAD, HINTEN];
  g.add(netz([rohr(t, s, .015, f), rohr(t, l, .018, '#f08a3c'), rohr(s, l, .015, f), rohr(h, t, .011, f), rohr(h, s, .011, f), teil(ball(.055, 1), '#4a2f1b', [0, .325, -.105], [0, 0, 0], [.85, .35, 1.35]), rohr(s, [0, .325, -.105], .012, '#8d959b'),
    // Gepäckträger mit alter Obstkiste
    teil(kasten(.17, .015, .17), '#a5683a', [0, .335, -.285]), ...[-1, 1].flatMap(x => [.36, .4].map(y => teil(kasten(.012, .028, .17), '#c98a4e', [x * .08, y, -.285]))), ...[-1, 1].flatMap(z => [.36, .4].map(y => teil(kasten(.17, .028, .012), '#c98a4e', [0, y, -.285 + z * .08]))), rohr([0, .33, -.3], h, .008, '#8d959b'),
    teil(ball(.035, 1), '#d8402f', [-.03, .365, -.3]), teil(ball(.035, 1), '#e8b52e', [.035, .365, -.26]), teil(ball(.016, 1), '#e0352b', [0, .3, -.385])]));
  const hinten = new T.Group(); hinten.position.set(0, RAD, HINTEN); hinten.add(reifen()); g.add(hinten);
  const lenker = new T.Group(); lenker.position.set(0, 0, .185); lenker.add(netz([rohr([0, .41, -.02], [0, RAD, VORN - .185], .014, f), rohr([-.13, .425, -.045], [0, .41, -.01], .011, '#8d959b'), rohr([.13, .425, -.045], [0, .41, -.01], .011, '#8d959b'), ...[-1, 1].map(x => teil(rund(.016, .016, .06, 7), '#e8553f', [x * .14, .427, -.052], [0, 0, PI / 2])), teil(ball(.028, 1), '#fff3c4', [0, .36, .045]), teil(ball(.018, 1), '#ffd34d', [.06, .44, -.03])])); const vorn = new T.Group(); vorn.position.set(0, RAD, VORN - .185); vorn.add(reifen()); lenker.add(vorn); g.add(lenker);
  const kurbel = new T.Group(); kurbel.position.set(0, ...TRET); kurbel.add(netz([teil(rund(.035, .035, .012, 12), '#5a6066', [.02, 0, 0], [0, 0, PI / 2]), rohr([.035, 0, 0], [.035, KURBEL, 0], .008, '#5a6066'), rohr([-.035, 0, 0], [-.035, -KURBEL, 0], .008, '#5a6066')])); g.add(kurbel);
  const pedale = [1, -1].map(x => { const p = netz([teil(kasten(.07, .012, .045), '#2b2f33')]); g.add(p); return p; }); let w = 0, neig = 0;
  const pedal = i => [TRET[0] + Math.cos(w * .42 + i * PI) * KURBEL, TRET[1] + Math.sin(w * .42 + i * PI) * KURBEL];
  g.schritt = (dt, tempo, mass, kurve) => { w += tempo * dt / (RAD * mass); hinten.rotation.x = vorn.rotation.x = w; kurbel.rotation.x = w * .42; pedale.forEach((p, i) => p.position.set((i ? -1 : 1) * .075, ...pedal(i))); neig += (Math.max(-.28, Math.min(.28, kurve * .11)) - neig) * Math.min(1, dt * 7); lenker.rotation.y = neig * .7; };
  const A = new T.Vector3(), B = new T.Vector3(), E = new T.Vector3();
  /** Setzt die Figur aufs Rad: Die Füße folgen den Pedalen, die Hände halten den Lenker. */
  g.sitzen = (kn, k, innen) => { k.position.set(0, HUEFTE[0] - BEIN, HUEFTE[1] + .029); innen.rotation.z = -neig; kn.root.position.set(0, 0, 0); kn.torso.quaternion.setFromAxisAngle(E.set(1, 0, 0), .16);
    ['leg-left', 'leg-right'].forEach((n, i) => { const [y, z] = pedal(i), dy = HUEFTE[0] - y - .012, dz = z - HUEFTE[1]; kn[n].quaternion.setFromAxisAngle(E.set(1, 0, 0), -Math.atan2(dz, dy)); kn[n].scale.set(1, Math.hypot(dy, dz) / BEIN, 1); });
    [1, -1].forEach(x => kn[x > 0 ? 'arm-left' : 'arm-right'].quaternion.setFromUnitVectors(A.set(x, 0, 0), B.set(x * .16, -.16, 1).normalize())); };
  /** Abgestellt neben der Figur */
  g.stehen = () => { g.position.set(.44, 0, -.1); g.rotation.set(0, .25, -.1); }; g.fahren = () => { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); };
  return g;
}
