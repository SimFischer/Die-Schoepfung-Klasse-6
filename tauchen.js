/* Der Tauchgang: eine eigene kleine Unterwasserwelt zum fünften Tag. Wer ein Tier antippt, erfährt etwas darüber. */
import * as T from './vendor/three.js';
import { teil, netz, rund, ball, kegel, kasten } from './welt.js';
import { Tier } from './figuren.js';
import { einzeln } from './kleintiere.js';
import { RIFF } from './inhalte.js';
const PI = Math.PI, z = i => { const s = Math.sin(i * 127.1 + 31.7) * 43758.5; return s - Math.floor(s); };
/** [Tier, Größe, Mitte x y z, Weite x z, Tempo, Start] */
const WEGE = [
  ['wal', 1.7, 0, 4.6, -15, 15, 4, .1, 1.2], ['hai', 1.15, 0, 3.7, -5.5, 8.5, 3, .22, 3.6], ['manta', 1.25, 1, 5.1, -4, 7.5, 3.4, .2, .6],
  ['delfin', 1.15, -1, 5.7, -3, 7, 3.5, .36, 2.2], ['delfin', 1.05, -1, 5.3, -3.2, 7, 3.5, .36, 1.95], ['schildkroete', 1.7, 0, 3.5, -1, 5, 2.4, .13, 4.4],
  ...[0, 1, 2, 3, 4, 5].map(i => ['lachs', 1.5, 0, 2.9 + z(i) * .7, -2.5, 6.4 + z(i + 9) * .6, 2.6, .3, 5.2 + i * .13]),
  ...[0, 1, 2, 3].map(i => ['doktor', 1.25, 2.7, 1.5 + z(i) * .7, 1, 1.5 + z(i + 4) * .5, 1, .34, i * 1.6]),
  ...[0, 1, 2].map(i => ['clown', 1.35, -2.9, 1.05 + i * .24, 2.1, .75 + i * .12, .6, .5, i * 2.1]) ];
let riff;
function bauen() {
  const s = new T.Scene(), k = new T.PerspectiveCamera(52, 1, .1, 60), blau = new T.Color('#2b93bd'); s.background = blau; s.fog = new T.Fog(blau, 9, 31);
  s.add(new T.HemisphereLight('#d9f6ff', '#3b7f8c', 2.1)); const l = new T.DirectionalLight('#fff6dc', 1.9); l.position.set(3, 10, 5); s.add(l);
  const g = new T.PlaneGeometry(60, 44, 60, 44).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getZ(i); p.setY(i, Math.sin(x * .7) * Math.cos(y * .6) * .22 + Math.sin(x * 2.3 + y * 1.7) * .06 + Math.max(0, -y - 8) * .1); } g.translate(0, 0, -8);
  s.add(netz([teil(g, '#e3cf95')]));
  const setz = (o, x, y, gr = 1, d = 0) => { o.position.set(x, 0, y); o.scale.setScalar(gr); o.rotation.y = d; s.add(o); return o; };
  const ast = f => netz(Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, h = .5 + z(i) * .6; return [teil(rund(.045, .08, h, 6), f, [Math.sin(a) * .16, h / 2, Math.cos(a) * .16], [Math.cos(a) * .4, 0, -Math.sin(a) * .4]), teil(ball(.08, 1), f, [Math.sin(a) * (.16 + h * .2), h * .96, Math.cos(a) * (.16 + h * .2)])]; }).flat());
  const hirn = f => netz([teil(ball(.5, 2), f, [0, .15, 0], [0, 0, 0], [1.1, .8, 1]), teil(ball(.3, 2), f, [.55, .1, .2], [0, 0, 0], [1, .8, 1])]);
  const rohr = f => netz([0, 1, 2, 3, 4].flatMap(i => { const a = i * 1.26, h = .5 + z(i + 3) * .7; return [teil(rund(.13, .09, h, 9), f, [Math.sin(a) * .22, h / 2, Math.cos(a) * .22]), teil(rund(.09, .09, .02, 9), '#5a3550', [Math.sin(a) * .22, h + .005, Math.cos(a) * .22])]; }));
  const stein = () => netz([teil(new T.DodecahedronGeometry(.7), '#7f8f94', [0, .2, 0], [.4, .2, 0], [1.4, .8, 1]), teil(new T.DodecahedronGeometry(.4), '#6f8086', [.8, .1, .3])]);
  [[ast('#e8604c'), 3.4, .6, 1.3], [ast('#f2a03d'), 2.1, -.2, 1], [hirn('#d77fb0'), 4.3, 1.4, 1], [rohr('#9a6fc8'), 2.9, 1.9, .9], [stein(), -3.6, 1, 1.1], [hirn('#8fc46a'), -4.6, 2, .8], [ast('#d95f9a'), -1.9, .4, 1], [rohr('#f0c23f'), -5.6, -.6, 1.2], [ast('#5fb8a8'), 5.8, -1.5, 1.5], [stein(), .6, -3.5, 1.4], [hirn('#e8934c'), -1.2, -4.5, 1.3], [ast('#e8604c'), 7.5, -4, 1.9], [rohr('#d95f9a'), -8, -4.5, 1.8], [stein(), 5, -7, 2]].forEach(([o, x, y, gr], i) => setz(o, x, y, gr, i * 1.3));
  // Anemone, in der die Clownfische wohnen
  const arme = setz(netz([teil(rund(.42, .3, .4, 12), '#b8517f', [0, .2, 0]), ...Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = .4 * Math.sqrt((i + .5) / 34); return [teil(rund(.028, .045, .5, 5), '#f0a6c8', [Math.sin(a) * r * 1.35, .58, Math.cos(a) * r * 1.35], [Math.cos(a) * r, 0, -Math.sin(a) * r]), teil(ball(.045, 1), '#ffe1ee', [Math.sin(a) * r * 1.65, .83, Math.cos(a) * r * 1.65])]; }).flat()]), -2.9, 2.1, 1.1);
  const algen = Array.from({ length: 16 }, (_, i) => setz(netz([0, 1, 2, 3, 4].map(j => teil(ball(.2, 1), j % 2 ? '#3f8f57' : '#4fa362', [Math.sin(j) * .05, .25 + j * .42, 0], [0, 0, j % 2 ? .4 : -.4], [.55, 1.5, .18]))), (z(i) - .5) * 20, -1 - z(i + 20) * 8, .7 + z(i + 40) * .8, i));
  const strahl = new T.MeshBasicMaterial({ color: '#dff8ff', transparent: true, opacity: .045, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), strahlen = [-6, -2.5, 1, 4.5, 8].map((x, i) => { const m = new T.Mesh(new T.CylinderGeometry(.35, 1.5, 14, 12, 1, true), strahl); m.position.set(x, 5, -5 - i % 2 * 2); m.rotation.z = -.28; s.add(m); return m; });
  const blasen = new T.InstancedMesh(ball(.05, 1), new T.MeshLambertMaterial({ color: '#eafaff', transparent: true, opacity: .65 }), 46); blasen.frustumCulled = false; s.add(blasen);
  const tiere = WEGE.map(([art, gr, ...w]) => { const o = art === 'schildkroete' ? einzeln(art) : new Tier(art), h = new T.Group(); o.scale.setScalar(gr); h.add(o); h.rotation.order = 'YXZ'; s.add(h); return { art, o, h, w }; }), M = new T.Matrix4();
  let uhr = 0; return { szene: s, kamera: k, tiere, blick: null,
    schritt(dt) {
      uhr += dt; k.aspect = innerWidth / innerHeight; k.fov = k.aspect < 1.2 ? 66 : 52; k.updateProjectionMatrix(); k.position.set(Math.sin(uhr * .18) * .7, 2.9 + Math.sin(uhr * .4) * .12, 9); k.lookAt(Math.sin(uhr * .12) * .5, 2.35, 0);
      for (const { art, o, h, w: [x, y, zz, wx, wz, v, a0] } of tiere) { const a = a0 + uhr * v, auf = Math.sin(uhr * .6 + a0) * .18; h.position.set(x + Math.cos(a) * wx, y + auf, zz + Math.sin(a) * wz); h.rotation.y = Math.atan2(-Math.sin(a) * wx, Math.cos(a) * wz); h.rotation.x = -Math.cos(uhr * .6 + a0) * .06; if (o.schritt) o.schritt(dt); else o.rotation.z = Math.sin(uhr * 1.6) * .12; if (art === 'manta') h.rotation.z = -.18; }
      algen.forEach((m, i) => { m.rotation.z = Math.sin(uhr * .9 + i) * .1; }); arme.rotation.z = Math.sin(uhr * 1.3) * .05; strahlen.forEach((m, i) => { m.position.x += Math.sin(uhr * .3 + i) * .002; });
      for (let i = 0; i < 46; i++) { const t = (uhr * (.1 + z(i) * .07) + z(i + 60)) % 1, q = .5 + z(i + 7); M.makeScale(q, q, q).setPosition((i % 3 - 1) * 4.4 + Math.sin(uhr * 2 + i) * .12, t * 8, -1 + z(i + 90) * 2); blasen.setMatrixAt(i, M); } blasen.instanceMatrix.needsUpdate = true;
    } };
}
/** Ein Steg am Strand zeigt, wo man abtauchen kann. */
export const steg = () => netz([...[0, 1, 2, 3, 4, 5, 6].map(i => teil(kasten(1.2, .08, .38), i % 2 ? '#a87a4c' : '#9a6e44', [0, .5, i * .42])), ...[-.55, .55].flatMap(x => [0, 1.25, 2.5].map(y => teil(rund(.07, .08, 1.7, 7), '#6b4a30', [x, .1, y]))), teil(rund(.03, .03, 1.5, 6), '#6b4a30', [-.55, 1.4, 0]), teil(kasten(.62, .36, .04), '#2b7fb0', [-.25, 1.95, 0]), teil(ball(.09, 1), '#f5a33c', [-.27, 1.95, .03], [0, 0, 0], [1.5, .8, .3]), teil(kegel(.07, .12, 4), '#f5a33c', [-.44, 1.95, .03], [0, 0, -PI / 2], [1, 1, .3])]);

export async function tauchen(K) {
  const { el, knopf, stand } = K, alle = Object.keys(RIFF.tiere), p = new T.Vector3(); K.sperren(); await K.sage(...RIFF.anfang);
  riff ??= bauen(); riff.schritt(0); K.buehne = riff; const kopf = el('div', 'name'), satz = el('p', '', RIFF.auftrag), zaehlen = () => { kopf.textContent = RIFF.zahl(stand.riff.length, alle.length); }; zaehlen();
  const zeigen = () => { K.zeige('riff', kopf, satz, K.reihe(knopf(RIFF.auftauchen, () => fertig(), 'haupt'))); }; zeigen();
  let fertig; const ende = new Promise(r => { fertig = r; });
  K.tippenAuf((x, y) => { let best = null, weit = 1e9; for (const t of riff.tiere) { t.h.getWorldPosition(p); const fern = p.distanceTo(riff.kamera.position), n = p.project(riff.kamera), d = Math.hypot((n.x + 1) / 2 * innerWidth - x, (1 - n.y) / 2 * innerHeight - y) - Math.min(120, { wal: 1700, hai: 700, manta: 600, delfin: 420 }[t.art] / fern || 0); if (n.z < 1 && d < 62 && d < weit) { weit = d; best = t; } }
    if (!best) return; const neu = !stand.riff.includes(best.art), [name, text] = RIFF.tiere[best.art]; if (neu) { stand.riff.push(best.art); K.sichern(); } zaehlen(); satz.replaceChildren(el('b', '', name + '. '), text); if (neu && stand.riff.length === alle.length) satz.append(' ', el('b', '', RIFF.alle)); });
  await ende; K.tippenAuf(null); K.buehne = null; K.kam.neu = true; await K.sage(...RIFF.ende); K.loslassen();
}
