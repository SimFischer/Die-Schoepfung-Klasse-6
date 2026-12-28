/* Menschen (KayKit) und Tiere (Quaternius), beide CC0. Umfärben nach dem Vorbild aus dem Märchenland. */
import * as T from './vendor/three.js';
import { teil, eins, kasten, rund } from './welt.js';
let menschen, tiere;
export async function modelleLaden() {
  const l = new T.GLTFLoader();
  [menschen, tiere] = await Promise.all([l.loadAsync('modelle/figuren.glb'), l.loadAsync('modelle/tiere.glb')]);
}
const stoff = new T.MeshLambertMaterial({ vertexColors: true });
const sr = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
function familie(r, g, b) {
  const h = Math.max(r, g, b), s = h - Math.min(r, g, b);
  if (h < .22) return 'schwarz'; if (r > .86 && g > .58 && b > .42) return 'haut'; if (s < .13) return 'grau';
  if (r === h) return b > g + .06 ? 'rot' : 'braun'; return b === h && r > g - .03 ? 'lila' : 'gruen';
}
const HELL = { haut: .78, lila: .36, grau: .6, braun: .46, gruen: .36, rot: .3, schwarz: .13 };
const wams = (haupt, arm, guertel = '#6b4a30') => ['', 'L', 'R'].map(s => ({ nimm: 'wams' + s, farben: { gruen: haupt, braun: s ? arm : guertel } }));
/** Pulli für Kinder: ohne Gürtel und Schnürung */
const pulli = (haupt, arm) => ['', 'L', 'R'].map(s => ({ nimm: 'wams' + s, farben: { gruen: haupt, braun: s ? arm : haupt, grau: s ? arm : haupt } }));
const stiefel = f => ['L', 'R'].map(s => ({ nimm: 'stiefel' + s, farben: { braun: f } }));
const zopf = (haar, haut) => ({ nimm: 'frauZopf', ohne: [3, 4], farben: { '#0': haar, '#1': haar, ...(haut && { haut }) } });
export const LEUTE = {
  kindA: { rucksack: '#c8503c', mass: .52, kopf: 1.12, teile: [zopf('#8a4a26'), ...pulli('#e0a22f', '#f3e3bd'), ...stiefel('#355c7d')] },
  kindB: { rucksack: '#e0a22f', mass: .52, kopf: 1.12, teile: [{ nimm: 'mann', ohne: [2, 3, 4, 7, 8], farben: { braun: '#2f241f', haut: '#c98d62' } }, ...pulli('#2f8a8a', '#f0e6d0'), ...stiefel('#7a4a2c')] },
  mia: { rucksack: '#e0709a', mass: .5, kopf: 1.12, teile: [zopf('#d9a441'), ...pulli('#7a5aa8', '#efe6f7'), ...stiefel('#4a3f6b')] },
  karl: { mass: .64, teile: [{ nimm: 'alter', ohne: [1, 2], farben: { grau: '#f4f1ea' } }, ...wams('#5d6f52', '#d8c9a6'), ...stiefel('#5a4030')] },
  martina: { rucksack: '#d9812f', mass: .52, kopf: 1.12, teile: [zopf('#5a2f1e', '#d9a070'), ...pulli('#4f9a5a', '#f4ecd2'), ...stiefel('#8a5a34')] },
  markus: { rucksack: '#3f6fa8', mass: .52, kopf: 1.12, teile: [{ nimm: 'mann', ohne: [2, 3, 4, 7, 8], farben: { braun: '#d8a648' } }, ...pulli('#3f8f6a', '#e9dcae'), ...stiefel('#5b4a3c')] },
  ronja: { rucksack: '#3f8f8a', mass: .52, kopf: 1.12, teile: [zopf('#c8502e'), ...pulli('#7c2f5c', '#e9c9dc'), ...stiefel('#5a2f3c')] },
  fiete: { rucksack: '#c8503c', mass: .5, kopf: 1.12, teile: [{ nimm: 'mann', ohne: [2, 3, 4, 7, 8], farben: { braun: '#a8683a' } }, ...pulli('#4d6fa8', '#dfe6ee'), ...stiefel('#37425a')] },
  alma: { mass: .62, teile: [{ nimm: 'frau', ohne: [4, 5], farben: { '#0': '#ddd6cc', '#1': '#ddd6cc', '#2': '#ddd6cc', haut: '#b9805a' } }, ...wams('#e0a62e', '#fff6dc'), ...stiefel('#6b4a30')] },
  enno: { mass: .67, teile: [{ nimm: 'mann', ohne: [7, 8], farben: { braun: '#3b2c22', haut: '#a56f4a' } }, ...wams('#3d5f3a', '#c9b98f'), ...stiefel('#3f2f24')] },
  jette: { mass: .63, teile: [{ nimm: 'frau', ohne: [4, 5], farben: { '#0': '#c96f35', '#1': '#c96f35', '#2': '#c96f35' } }, ...wams('#2c6a9a', '#e8eef2'), ...stiefel('#e0b02f')] },
  hinnerk: { mass: .67, teile: [{ nimm: 'mann', ohne: [7, 8], farben: { braun: '#6b4a2c' } }, ...wams('#a8483a', '#ead9b8'), ...stiefel('#3f342c')] },
  malik: { rucksack: '#3f7fb0', mass: .5, kopf: 1.12, teile: [{ nimm: 'mann', ohne: [2, 3, 4, 7, 8], farben: { braun: '#1f1916', haut: '#8a5a3c' } }, ...pulli('#d9603b', '#f6d9b8'), ...stiefel('#2f6b52')] },
};
function koerper(teile, namen, skelett) {
  const P = [], N = [], C = [], SI = [], SW = [], IX = [], f = new T.Color();
  for (const w of teile) {
    const m = menschen.scene.getObjectByName(w.nimm), a = m.geometry.attributes, s = P.length / 3;
    for (let i = 0; i < a.position.count; i++) {
      P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
      for (let j = 0; j < 4; j++) { SI.push(a.skinIndex.getComponent(i, j)); SW.push(a.skinWeight.getComponent(i, j)); }
      let l = [0, 1, 2].map(k => (a._farbe.getComponent(i, k) / 255) ** 2); const [r, g, b] = l.map(sr), fam = familie(r, g, b), neu = w.farben?.['#' + a._stueck.getX(i)] ?? w.farben?.[fam];
      if (neu) { const q = T.MathUtils.clamp((.3 * r + .59 * g + .11 * b) / HELL[fam], .72, 1.22); f.set(neu); l = f.toArray().map(v => Math.min(1, v * q * q)); }
      C.push(...l);
    }
    const ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 3) if (!w.ohne?.includes(a._stueck.getX(ix[i]))) IX.push(s + ix[i], s + ix[i + 1], s + ix[i + 2]); // ohne = strenge Augenbrauen weglassen
  }
  const g = new T.BufferGeometry(); g.setIndex(IX);
  for (const [n, d, k] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['skinWeight', SW, 4]]) g.setAttribute(n, new T.Float32BufferAttribute(d, k));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4));
  const m = new T.SkinnedMesh(g, stoff); m.bind(skelett, new T.Matrix4()); return m;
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
const rucksack = f => stueck([teil(kasten(.52, .56, .22), f, [0, .88, -.4]), teil(kasten(.4, .24, .1), dunkler(f), [0, .76, -.53]), teil(kasten(.54, .1, .24), dunkler(f), [0, 1.13, -.4]), ...[-.2, .2].map(x => teil(kasten(.08, .5, .05), dunkler(f), [x, .92, .27], [-.08, 0, 0]))]);
/** Aufdruck auf dem Pulli: ein heller Kreis mit buntem Punkt */
const aufdruck = f => stueck([teil(rund(.15, .15, .04, 16), '#fff6e0', [0, .84, .325], [Math.PI / 2 - .12, 0, 0]), teil(rund(.085, .085, .05, 5), f, [0, .84, .335], [Math.PI / 2 - .12, 0, 0])]);
export class Mensch extends Wesen {
  ruhig = 'Idle_A'; geh = 'Walking_A'; lauf = 'Running_A';
  constructor(wer) {
    super(); const plan = LEUTE[wer], k = T.klon(menschen.scene.getObjectByName('skelett')), kn = {};
    k.traverse(o => { kn[o.userData.name ?? o.name] = o; });
    const v = menschen.scene.getObjectByName(plan.teile[0].nimm).skeleton, namen = v.bones.map(b => b.userData.name ?? b.name), sk = new T.Skeleton(namen.map(n => kn[n]), v.boneInverses);
    const m = koerper(plan.teile, namen, sk); m.castShadow = true; m.frustumCulled = false; k.add(m);
    if (plan.kopf) kn.head.scale.setScalar(plan.kopf);
    const i = new T.Group(); i.scale.setScalar(plan.mass); i.add(k); this.add(i); this.hoehe = 2.2 * plan.mass; this.kopf = kn.head; this.kopfUmkehr = v.boneInverses[namen.indexOf('head')];
    this.bewegen(menschen.animations.map(c => [c.name, c]), k); this.spiele.Walking_A.timeScale = 1.35;
    if (plan.rucksack) { const r = new T.Group(); r.applyMatrix4(v.boneInverses[namen.indexOf('chest')]); r.add(rucksack(plan.rucksack), aufdruck(plan.rucksack)); kn.chest.add(r); }
  }
}
/** Setzt etwas auf den Kopf. Maße wie bei der stehenden Figur, Scheitel etwa bei 2,15. */
export function aufsetzen(m, ding) { const g = new T.Group(); g.applyMatrix4(m.kopfUmkehr); g.add(ding); m.kopf.add(g); return g; }
const TIERMASS = { kuh: .26, reh: .22, hirsch: .27, fuchs: .19, esel: .27 };
export class Tier extends Wesen {
  ruhig = 'Idle'; geh = 'Walk';
  constructor(art) {
    super(); const k = T.klon(tiere.scene.getObjectByName(art)); let m; k.traverse(o => { if (o.isSkinnedMesh) m = o; });
    let d = m.userData.teile ? m.userData : m.geometry.userData; const a = m.geometry.attributes, C = [];
    for (let i = 0; i < a.position.count; i++) C.push(...d.farben[a._teil.getX(i)].map(v => Math.min(1, v * 1.55)));
    m.geometry = m.geometry.clone(); m.geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3)); m.material = stoff; m.castShadow = true; m.frustumCulled = false;
    const i = new T.Group(); i.scale.setScalar(TIERMASS[art]); i.add(k); this.add(i); this.hoehe = 5 * TIERMASS[art];
    this.bewegen(tiere.animations.filter(c => c.name.startsWith(art + ':')).map(c => [c.name.split(':')[1], c]), k);
  }
}
