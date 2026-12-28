/* Menschen (Kenney, Mini Characters) und Tiere (Quaternius), beide CC0. */
import * as T from './vendor/three.js';
import { teil, eins, kasten, rund } from './welt.js';
let menschen, tiere, mehr;
export async function modelleLaden() {
  const l = new T.GLTFLoader();
  [menschen, tiere, mehr] = await Promise.all([l.loadAsync('modelle/menschen.glb'), l.loadAsync('modelle/tiere.glb'), l.loadAsync('modelle/mehrtiere.glb')]);
}
const stoff = new T.MeshLambertMaterial({ vertexColors: true });
const KNOCHEN = ['root', 'leg-left', 'leg-right', 'torso', 'arm-left', 'arm-right', 'head'], TEIL = ['sitz', 'bein', 'bein', 'rumpf', 'arm', 'arm', 'kopf'];
// Farben: Körperteil + Farbfeld der Vorlage, oder ein einzelnes Stück (s12). ohne = Stücke weglassen.
const KIND = 1.5, GROSS = 1.95;
export const LEUTE = {
  kindA: { nimm: 'female-b', mass: KIND, augen: [18, 19], rucksack: '#c8503c', farben: { kopf33: '#8a4a26', kopf49: '#e0503c' } },
  kindB: { nimm: 'male-d', mass: KIND, rucksack: '#e0a22f', farben: { kopf33: '#2f241f', kopf37: '#c98d62', arm37: '#c98d62', rumpf55: '#2f8a8a', arm55: '#2f8a8a', arm63: '#2f8a8a', rumpf47: '#f3ead2', rumpf63: '#f3ead2', bein55: '#4a5a8a' } },
  mia: { nimm: 'female-f', mass: KIND * .95, augen: [26, 27], farben: { kopf33: '#e3b04a', kopf35: '#d39c38', rumpf55: '#7a5aa8', arm55: '#7a5aa8' } },
  martina: { nimm: 'female-a', mass: KIND, augen: [24, 25], rucksack: '#d9812f', ohne: [4, 5, 6, 7, 8, 9, 10, 11], farben: { s22: '#4a2a1e', s26: '#4a2a1e', kopf35: '#b97a52', arm35: '#b97a52', rumpf34: '#b97a52', rumpf21: '#4f9a5a', arm21: '#4f9a5a' } },
  markus: { nimm: 'male-e', mass: KIND, rucksack: '#3f6fa8', farben: { arm55: '#e0aa86', rumpf49: '#c8503c', bein49: '#5a6b8a', bein63: '#5a6b8a' } },
  ronja: { nimm: 'female-c', mass: KIND, augen: [16, 17], stuhl: true, ohne: [10], farben: { kopf51: '#c8502e', kopf47: '#f0c040', kopf33: '#eab592', arm33: '#eab592', rumpf32: '#eab592', rumpf17: '#8c3f70', arm17: '#8c3f70', rumpf47: '#5a3a6a', bein33: '#3f8f8a', bein37: '#f4efe4' } },
  fiete: { nimm: 'male-e', mass: KIND * .95, rucksack: '#c8503c', ohne: [24, 10, 11], farben: { arm55: '#e0aa86', kopf35: '#d8a648', rumpf63: '#4d7fc0', arm63: '#4d7fc0', rumpf49: '#3b5f92', bein49: '#6b5a48', bein63: '#6b5a48' } },
  malik: { nimm: 'male-a', mass: KIND * .95, rucksack: '#3f7fb0', ohne: [19], farben: { rumpf41: '#e0653b', arm41: '#e0653b' } },
  karl: { nimm: 'male-b', mass: GROSS * .96, farben: { kopf33: '#f1eee8', s21: '#f1eee8', kopf35: '#c9c2b8', rumpf47: '#5d7f52', arm47: '#5d7f52', bein17: '#6b5a48', bein33: '#4a3728', bein37: '#5a4636' } },
  alma: { nimm: 'female-d', mass: GROSS * .94, augen: [15, 16], farben: { kopf33: '#d9d3ca', kopf37: '#b9805a', arm37: '#b9805a', rumpf51: '#e0a62e', arm51: '#e0a62e', bein51: '#7a5a3a' } },
  enno: { nimm: 'male-g', mass: GROSS * 1.03, ohne: [19, 20], farben: { kopf51: '#3b2c22', kopf37: '#b07a55', arm37: '#b07a55', rumpf53: '#4a7a46', arm53: '#4a7a46', rumpf33: '#6b4a30', arm33: '#4a7a46', bein37: '#5a5038', bein33: '#4a3728' } },
  jette: { nimm: 'female-e', mass: GROSS * .97, augen: [18, 19], farben: { s15: '#c96f35', s16: '#c96f35', rumpf63: '#f0c030', arm63: '#f0c030', rumpf53: '#2c6a9a', rumpf33: '#2c6a9a', bein63: '#e0b02f', bein53: '#c89a20', arm17: '#e6ad88' } },
  hinnerk: { nimm: 'worker', mass: GROSS, ohne: [21, 22, 23], strohhut: true, farben: { kopf55: '#6b4a2c', s14: '#2b2624', s15: '#2b2624', s16: '#2b2624', kopf35: '#e6ad88', arm35: '#e6ad88', rumpf62: '#c8503c', arm17: '#c8503c', bein49: '#5a4030' } },
};
const linear = v => (v / 255) ** 2.2, hell = l => .3 * l[0] + .59 * l[1] + .11 * l[2];
/** Umgefärbte Kopie der Vorlage. Schattierungen der Vorlage bleiben erhalten. */
const koerper = p => { const g = stoffteil(p); if (!p.augen) return g; const v = menschen.scene.getObjectByName('male-a').geometry.attributes._art, alle = [...new Set(Array.from({ length: v.count }, (_, i) => v.getY(i)))]; return T.mergeGeometries([g, stoffteil({ nimm: 'male-a', ohne: alle.filter(x => x !== 13 && x !== 14) })]); }; // augen = freundliche runde Augen statt der strengen
function stoffteil({ nimm, farben = {}, ohne = [], augen = [] }) {
  ohne = [...ohne, ...augen];
  const v = menschen.scene.getObjectByName(nimm).geometry, { _farbe: f, _art: a, position, normal } = v.attributes, n = position.count, C = [], SI = [], SW = [], feld = i => TEIL[a.getZ(i)] + a.getX(i), mittel = {}, q = new T.Color();
  for (let i = 0; i < n; i++) { const m = mittel[feld(i)] ??= [0, 0]; m[0] += hell([linear(f.getX(i)), linear(f.getY(i)), linear(f.getZ(i))]); m[1]++; }
  for (let i = 0; i < n; i++) {
    let l = [linear(f.getX(i)), linear(f.getY(i)), linear(f.getZ(i))]; const neu = farben['s' + a.getY(i)] ?? farben[feld(i)];
    if (neu) { const m = mittel[feld(i)], s = T.MathUtils.clamp(hell(l) / (m[0] / m[1]), .78, 1.2); l = q.set(neu).toArray().map(x => Math.min(1, x * s)); }
    C.push(...l); SI.push(a.getZ(i), 0, 0, 0); SW.push(1, 0, 0, 0);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', position); g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => normal.getComponent(i / 3 | 0, i % 3)), 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4));
  const ix = v.index.array, IX = []; for (let i = 0; i < ix.length; i += 3) if (!ohne.includes(a.getY(ix[i]))) IX.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(IX); return g;
}
/** Eigene Bewegungen auf Grundlage von Stehen oder Sitzen: [Zeit, x, y, z] in Grad */
function bewegung(name, grund, spuren, hopp) {
  const e = new T.Euler(), q = new T.Quaternion(), neu = Object.entries(spuren).map(([k, l]) => new T.QuaternionKeyframeTrack(k + '.quaternion', l.map(p => p[0]), l.flatMap(p => q.setFromEuler(e.set(...p.slice(1).map(w => w * Math.PI / 180))).toArray()))), dauer = Math.max(...neu.map(t => t.times[t.times.length - 1]));
  const rest = grund.tracks.filter(t => !neu.some(x => x.name === t.name)).map(t => { const c = t.clone(), n = c.getValueSize(); c.times = new Float32Array([0]); c.values = c.values.slice(0, n); return c; });
  if (hopp) { const r = rest.find(t => t.name === 'root.position'), [x, y, z] = r ? r.values : [0, 0, 0]; if (r) rest.splice(rest.indexOf(r), 1); neu.push(new T.VectorKeyframeTrack('root.position', [0, dauer / 4, dauer / 2, dauer * .75, dauer], [0, .09, 0, .09, 0].flatMap(h => [x, y + h, z]))); }
  return new T.AnimationClip(name, dauer, [...rest, ...neu]);
}
let satz;
function bewegungen(sitzt) {
  satz ??= {}; if (satz[sitzt]) return satz[sitzt]; const c = n => menschen.animations.find(a => a.name === n), ruhe = c(sitzt ? 'wheelchair-sit' : 'idle');
  return satz[sitzt] = [['steht', ruhe], ['geht', c('walk')], ['rennt', c('sprint')], ['Sit_Chair_Idle', c('sit')], ['nickt', c('emote-yes')],
    ['Waving', bewegung('Waving', ruhe, { 'arm-right': [[0, 0, 0, -22], [.22, 0, 0, -58], [.44, 0, 0, -22], [.66, 0, 0, -58], [.88, 0, 0, -22]], 'arm-left': [[0, 0, 0, -62], [.88, 0, 0, -62]], head: [[0, 0, 0, 5], [.44, 0, 0, -5], [.88, 0, 0, 5]] })],
    ['Cheering', bewegung('Cheering', ruhe, { 'arm-right': [[0, 0, 0, -38], [.2, 0, 0, -66], [.4, 0, 0, -38], [.6, 0, 0, -66], [.8, 0, 0, -38]], 'arm-left': [[0, 0, 0, 38], [.2, 0, 0, 66], [.4, 0, 0, 38], [.6, 0, 0, 66], [.8, 0, 0, 38]], head: [[0, -6, 0, -4], [.4, -10, 0, 4], [.8, -6, 0, -4]] }, !sitzt)],
    ['Interact', bewegung('Interact', ruhe, { 'arm-right': [[0, 0, 50, 35], [.3, 0, 72, 5], [.6, 0, 50, 35], [.9, 0, 72, 5], [1.2, 0, 50, 35]], 'arm-left': [[0, 0, 0, -62], [.45, 0, -45, -35], [.9, 0, -45, -35], [1.2, 0, 0, -62]], head: [[0, 0, 0, 0], [.3, 7, 5, 0], [.6, -2, 0, 0], [.9, 7, -5, 0], [1.2, 0, 0, 0]] })]].map(([n, k]) => [n, k]);
}
class Wesen extends T.Group {
  tempo = 0; pose = ''; gewicht = {}; spiele = {};
  bewegen(clips, wurzel) {
    this.mix = new T.AnimationMixer(wurzel);
    for (const [n, c] of clips) { const a = this.mix.clipAction(c); a.play(); a.time = Math.random() * c.duration; a.weight = this.gewicht[n] = n === this.ruhig ? 1 : 0; this.spiele[n] = a; }
  }
  schritt(dt) {
    const an = this.pose || (this.tempo > 3.4 && this.lauf ? this.lauf : this.tempo > .1 ? this.geh : this.ruhig);
    for (const n in this.spiele) { const w = this.gewicht[n] += ((n === an ? 1 : 0) - this.gewicht[n]) * Math.min(1, dt * 9); this.spiele[n].enabled = w > .004; this.spiele[n].weight = w; }
    this.mix.update(dt);
  }
}
const stueck = l => { const m = new T.Mesh(eins(l), stoff); m.castShadow = true; return m; }, dunkler = f => '#' + new T.Color(f).multiplyScalar(.6).getHexString();
const rucksack = f => stueck([teil(kasten(.2, .2, .09), f, [0, .265, -.165]), teil(kasten(.15, .09, .05), dunkler(f), [0, .225, -.225]), teil(kasten(.21, .04, .1), dunkler(f), [0, .355, -.165])]);
export class Mensch extends Wesen {
  ruhig = 'steht'; geh = 'geht'; lauf = 'rennt';
  constructor(wer) {
    super(); const plan = LEUTE[wer], ruhe = menschen.scene.getObjectByName(plan.nimm).userData.ruhe, kn = {}, k = new T.Group();
    for (const n of KNOCHEN) { kn[n] = new T.Bone(); kn[n].name = n; kn[n].position.set(...ruhe[n]); }
    k.add(kn.root); kn.root.add(kn['leg-left'], kn['leg-right'], kn.torso); kn.torso.add(kn['arm-left'], kn['arm-right'], kn.head); k.updateMatrixWorld(true);
    const m = new T.SkinnedMesh(koerper(plan), stoff), sk = new T.Skeleton(KNOCHEN.map(n => kn[n])); m.bind(sk, new T.Matrix4()); m.castShadow = true; m.frustumCulled = false; k.add(m);
    if (plan.stuhl) { const s = new T.Mesh(koerper({ nimm: 'wheelchair' }), stoff); s.castShadow = true; k.add(s); }
    const i = new T.Group(); i.scale.setScalar(plan.mass); i.add(k); this.add(i); this.hoehe = (plan.stuhl ? .68 : .77) * plan.mass; this.kopf = kn.head; this.kopfUmkehr = sk.boneInverses[KNOCHEN.indexOf('head')];
    this.bewegen(bewegungen(!!plan.stuhl), k); if (plan.rucksack) { const r = new T.Group(); r.applyMatrix4(sk.boneInverses[KNOCHEN.indexOf('torso')]); r.add(rucksack(plan.rucksack)); kn.torso.add(r); }
    if (plan.strohhut) { const h = stueck([teil(rund(.27, .29, .025, 14), '#e3c777', [0, .645, .01]), teil(rund(.15, .185, .12, 14), '#ecd48c', [0, .71, .01]), teil(rund(.187, .19, .035, 14), '#a8483a', [0, .67, .01])]), g = new T.Group(); g.applyMatrix4(this.kopfUmkehr); g.add(h); kn.head.add(g); }
    if (plan.stuhl) { const b = new T.Box3().setFromObject(k.children[2]); k.position.y = -b.min.y; }
  }
}
/** Setzt etwas auf den Kopf. Maße: Scheitel etwa bei 2,15. */
export function aufsetzen(m, ding) { const g = new T.Group(), h = new T.Group(); g.applyMatrix4(m.kopfUmkehr); h.scale.set(.46, .36, .46); h.position.y = -.09; h.add(ding); g.add(h); m.kopf.add(g); return g; }
const TIERMASS = { kuh: .26, reh: .22, hirsch: .27, fuchs: .19, esel: .27, pferd: .29, wolf: .21 };
/** Höhe der Tiere aus mehrtiere.glb. Sie sind dort schon in Spielgröße. */
const MEHR = { milchkuh: 1.07, schaf: .77, schwein: .59, zebra: 1.34, delfin: .56, lachs: .18, doktor: .37, clown: .23, manta: .22, hai: .92, wal: 1.41 }, geteilt = {};
export class Tier extends Wesen {
  ruhig = 'Idle'; geh = 'Walk';
  constructor(art) {
    super(); if (MEHR[art]) { const k = T.klon(mehr.scene.getObjectByName(art)); k.traverse(o => { if (!o.isSkinnedMesh) return; o.geometry = geteilt[art] ??= (() => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.computeVertexNormals(); return g; })(); o.material = stoff; o.castShadow = true; o.frustumCulled = false; }); this.add(k); this.hoehe = MEHR[art]; const c = mehr.animations.filter(c => c.name.startsWith(art + ':')).map(c => [c.name.split(':')[1], c]); if (c.some(([n]) => n === 'Swim')) this.ruhig = this.geh = 'Swim'; this.bewegen(c, k); return; }
    const k = T.klon(tiere.scene.getObjectByName(art)); let m; k.traverse(o => { if (o.isSkinnedMesh) m = o; });
    let d = m.userData.teile ? m.userData : m.geometry.userData; const a = m.geometry.attributes, C = [];
    for (let i = 0; i < a.position.count; i++) C.push(...d.farben[a._teil.getX(i)].map(v => Math.min(1, v * 1.55)));
    m.geometry = m.geometry.clone(); m.geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3)); m.material = stoff; m.castShadow = true; m.frustumCulled = false;
    const i = new T.Group(); i.scale.setScalar(TIERMASS[art]); i.add(k); this.add(i); this.hoehe = 5 * TIERMASS[art];
    this.bewegen(tiere.animations.filter(c => c.name.startsWith(art + ':')).map(c => [c.name.split(':')[1], c]), k);
  }
}
