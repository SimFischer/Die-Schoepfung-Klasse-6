/* Das Fahrrad: aus Fundstücken gebaut, mit drehenden Rädern und Pedalen. Maße in der Größe der Figurenvorlage (Hüfte bei .176). */
import * as T from './vendor/three.js';
import { teil, netz, rohr, rund, ball, kasten } from './welt.js';
const PI = Math.PI, RAD = .15, HINTEN = -.25, VORN = .27, TRET = [.165, .02], KURBEL = .042, HUEFTE = [.345, -.1], BEIN = .176;
const reifen = (felge = '#e9eef0') => netz([teil(new T.TorusGeometry(RAD - .017, .017, 7, 24), '#2b2f33', [0, 0, 0], [0, PI / 2, 0]), teil(new T.TorusGeometry(RAD - .036, .006, 5, 24), felge, [0, 0, 0], [0, PI / 2, 0]), teil(rund(.018, .018, .06, 8), '#8d959b', [0, 0, 0], [0, 0, PI / 2]), ...[0, 1, 2, 3].map(k => teil(kasten(.005, RAD * 1.7, .005), '#dfe5e8', [0, 0, 0], [k * PI / 4, 0, 0])), teil(ball(.017, 1), '#f0b429', [.008, .075, 0]), teil(ball(.017, 1), '#e8553f', [.008, -.075, 0])]);
/** Die Fahrräder: Rahmen, Zweitfarbe, Felge, Sattel und was hinten und am Lenker dran ist */
const kiste1 = (z, y, k, f1 = '#a5683a', f2 = '#c98a4e') => [teil(kasten(.17 * k, .015, .17 * k), f1, [0, y, z]), ...[-1, 1].flatMap(x => [.025, .065].map(h => teil(kasten(.012, .028, .17 * k), f2, [x * .08 * k, y + h, z]))), ...[-1, 1].flatMap(q => [.025, .065].map(h => teil(kasten(.17 * k, .028, .012), f2, [0, y + h, z + q * .08 * k])))];
const bluete = (x, y, z, f, r = .017) => [...[0, 1, 2, 3, 4].map(i => teil(ball(r, 1), f, [x + Math.cos(i * 1.257) * r * 1.25, y, z + Math.sin(i * 1.257) * r * 1.25], [0, 0, 0], [1, .5, 1])), teil(ball(r * .8, 1), '#ffd34d', [x, y + .006, z])];
const zacke = (x, y, z, r) => [teil(new T.OctahedronGeometry(r, 0), '#ffd34d', [x, y, z], [0, 0, 0], [.45, 1, 1]), teil(new T.OctahedronGeometry(r * .8, 0), '#ffe99a', [x, y, z], [PI / 4, 0, 0], [.5, 1, 1])];
const ARTEN = {
  fund: { f: '#3f9f6a', f2: '#f08a3c', griff: '#e8553f', hinten: () => [...kiste1(-.285, .335, 1), teil(ball(.035, 1), '#d8402f', [-.03, .365, -.3]), teil(ball(.035, 1), '#e8b52e', [.035, .365, -.26])] },
  blumen: { f: '#e8749f', f2: '#fff0f4', griff: '#7cc255', sattel: '#a5563a', hinten: () => [teil(kasten(.1, .015, .17), '#8d959b', [0, .335, -.285]), ...[-1, 1].flatMap(x => [teil(ball(.06, 1), '#8f6433', [x * .085, .27, -.28], [0, 0, 0], [.7, 1, 1.3]), ...bluete(x * .1, .335, -.31, '#fffaf0'), ...bluete(x * .085, .34, -.25, '#f0a0c0')])], vorn: () => [teil(rund(.085, .06, .1, 10), '#c98a4e', [0, .4, .085]), teil(rund(.088, .088, .018, 10), '#8f6433', [0, .45, .085]), ...[[0, .085, '#e0503c'], [.045, .11, '#fffaf0'], [-.045, .11, '#8f8ae0'], [.035, .05, '#f0a0c0'], [-.035, .05, '#f0b429']].flatMap(([x, z, f]) => bluete(x, .478, z, f, .02))] },
  lasten: { f: '#2f7fc0', f2: '#f0b429', griff: '#26313a', sattel: '#26313a', hinten: () => kiste1(-.285, .335, 1, '#6b7278', '#9aa3aa'), vorn: () => [teil(kasten(.3, .16, .2), '#c98a4e', [0, .39, .15]), teil(kasten(.27, .02, .17), '#7a4f2c', [0, .472, .15]), ...[-.05, 0, .05].map(y => teil(kasten(.305, .008, .205), '#8f6433', [0, .39 + y, .15])), ...[[-.07, .13, '#6cb84a'], [.06, .17, '#e0503c'], [.02, .11, '#f0b429'], [-.02, .18, '#8fcb5c']].map(([x, z, f]) => teil(ball(.045, 1), f, [x, .495, z]))] },
  bambus: { f: '#d9b566', f2: '#cfa850', griff: '#6b4a30', sattel: '#8f6433', knoten: '#8a6a30', hinten: () => [...kiste1(-.285, .335, 1, '#8a6a30', '#d9b566'), ...[-1, 0, 1].map(x => teil(ball(.045, 1), '#6cb84a', [x * .045, .385, -.29 + x * .02], [.5, x, 0], [.35, 1.3, .8]))], vorn: () => [-1, 1].map(x => teil(ball(.03, 1), '#6cb84a', [x * .03, .445, -.01], [0, 0, x * .9], [.4, 1.3, .8])) },
  stern: { f: '#33409a', f2: '#5a4ab8', griff: '#ffd34d', sattel: '#1d2b5e', felge: '#ffd34d', hinten: () => [teil(kasten(.1, .015, .17), '#ffd34d', [0, .335, -.285]), ...zacke(0, .41, -.31, .06), ...zacke(.07, .3, -.27, .03), ...zacke(-.07, .3, -.27, .03)], vorn: () => [...zacke(0, .47, .04, .05), ...zacke(.05, .36, .03, .02), ...zacke(-.05, .36, .03, .02)] },
};
export function fahrrad(art = 'fund') {
  const A0 = ARTEN[art] ?? ARTEN.fund, g = new T.Group(), f = A0.f, t = [0, ...TRET], s = [0, .3, -.1], l = [0, .33, .185], h = [0, RAD, HINTEN];
  g.add(netz([rohr(t, s, .015, f), rohr(t, l, .018, A0.f2), rohr(s, l, .015, f), rohr(h, t, .011, f), rohr(h, s, .011, f), teil(ball(.055, 1), A0.sattel ?? '#4a2f1b', [0, .325, -.105], [0, 0, 0], [.85, .35, 1.35]), rohr(s, [0, .325, -.105], .012, '#8d959b'),
    // Bambus hat Knoten, hinten sitzt der Gepäckträger.
    ...(A0.knoten ? [[t, s], [t, l], [s, l]].flatMap(([a, b]) => [.3, .7].map(u => teil(ball(.021, 1), A0.knoten, a.map((q, i) => q + (b[i] - q) * u)))) : []), ...A0.hinten(), rohr([0, .33, -.3], h, .008, '#8d959b'),
    teil(ball(.016, 1), '#e0352b', [0, .3, -.385])]));
  const hinten = new T.Group(); hinten.position.set(0, RAD, HINTEN); hinten.add(reifen(A0.felge)); g.add(hinten);
  const lenker = new T.Group(); lenker.position.set(0, 0, .185); lenker.add(netz([rohr([0, .41, -.02], [0, RAD, VORN - .185], .014, f), rohr([-.13, .425, -.045], [0, .41, -.01], .011, '#8d959b'), rohr([.13, .425, -.045], [0, .41, -.01], .011, '#8d959b'), ...[-1, 1].map(x => teil(rund(.016, .016, .06, 7), A0.griff, [x * .14, .427, -.052], [0, 0, PI / 2])), teil(ball(.028, 1), '#fff3c4', [0, .36, .045]), teil(ball(.018, 1), '#ffd34d', [.06, .44, -.03]), ...(A0.vorn?.() ?? [])])); const vorn = new T.Group(); vorn.position.set(0, RAD, VORN - .185); vorn.add(reifen(A0.felge)); lenker.add(vorn); g.add(lenker);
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
