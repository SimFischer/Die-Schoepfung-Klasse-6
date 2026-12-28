/* Kleine Tiere zum Entdecken. Sie sind selbst gebaut, damit sie zum Planeten passen. */
import * as T from './vendor/three.js';
import { R, richtung, boden, begehbar, hindernisse, teil, eins, matt, kasten, rund, ball, kegel } from './welt.js';
const O = new T.Vector3(0, 1, 0), PI = Math.PI;
const m = l => { const n = new T.Mesh(eins(l), matt); n.castShadow = true; return n; };
const augen = (x, y, z, r = .022) => [-x, x].map(s => teil(ball(r, 1), '#1d1a18', [s, y, z]));
const BAU = {
  hase: () => m([teil(ball(.17, 2), '#a9825c', [0, .17, -.05], [0, 0, 0], [.85, .9, 1.25]), teil(ball(.11, 2), '#b48d66', [0, .34, .14]), ...[-.045, .045].map(x => teil(ball(.05, 1), '#b48d66', [x, .54, .1], [-.2, 0, -x * 3], [.6, 2.4, .5])), teil(ball(.06, 1), '#f7f1e6', [0, .2, -.27]), ...[-.08, .08].map(x => teil(ball(.05, 1), '#957050', [x, .04, .1], [0, 0, 0], [.8, .6, 1.5])), ...augen(.075, .37, .21), teil(ball(.02, 1), '#d98a8a', [0, .33, .245])]),
  igel: () => m([teil(ball(.2, 2), '#6b5140', [0, .15, -.03], [0, 0, 0], [.9, .8, 1.15]), ...Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, y = .98 - i / 46 * .95, s = Math.sqrt(1 - y * y), n = new T.Vector3(Math.cos(a) * s, y, Math.sin(a) * s - .15).normalize(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(O, n)); return teil(kegel(.022, .11, 4), i % 3 ? '#4a382d' : '#c9b08c', [n.x * .19, .15 + n.y * .17, n.z * .23 - .04], [e.x, e.y, e.z]); }), teil(kegel(.09, .2, 8), '#d6b48c', [0, .12, .24], [PI / 2, 0, 0]), teil(ball(.028, 1), '#1d1a18', [0, .12, .345]), ...augen(.055, .16, .235, .018), ...[-.09, .09].flatMap(x => [-.1, .12].map(z => teil(ball(.035, 1), '#b8936c', [x, .02, z])))]),
  frosch: () => m([teil(ball(.14, 2), '#5fa83e', [0, .11, 0], [-.35, 0, 0], [1, .75, 1.15]), teil(ball(.11, 1), '#d9e8a0', [0, .08, .05], [0, 0, 0], [.95, .7, 1]), ...[-.13, .13].flatMap(x => [teil(ball(.075, 1), '#4f9434', [x, .07, -.07], [0, 0, 0], [.7, .8, 1.5]), teil(ball(.045, 1), '#5fa83e', [x * .8, .02, .13], [0, 0, 0], [1, .4, 1.4])]), ...[-.065, .065].flatMap(x => [teil(ball(.045, 1), '#7cc255', [x, .23, .07]), teil(ball(.024, 1), '#1d1a18', [x, .24, .105])])]),
  eichhorn: () => m([teil(ball(.12, 2), '#b5562a', [0, .17, 0], [0, 0, 0], [.85, 1.25, .9]), teil(ball(.075, 1), '#f6e7d2', [0, .17, .06], [0, 0, 0], [.8, 1.4, .7]), teil(ball(.09, 2), '#c0602f', [0, .36, .05]), ...[-.05, .05].map(x => teil(kegel(.025, .1, 5), '#8f3f1d', [x, .46, .03])), teil(ball(.1, 2), '#a84c22', [0, .2, -.17], [.5, 0, 0], [.8, 1.6, .8]), teil(ball(.095, 2), '#c0602f', [0, .4, -.2], [-.5, 0, 0], [.75, 1.3, .8]), teil(ball(.045, 1), '#7a4a24', [0, .22, .15]), ...augen(.06, .38, .105, .018)]),
  eule: () => m([teil(rund(.17, .22, .95, 8), '#7a5638', [0, .4, 0]), teil(rund(.165, .165, .02, 8), '#d9b684', [0, .885, 0]), teil(ball(.17, 2), '#8a6a4a', [0, 1.1, 0], [0, 0, 0], [.9, 1.25, .8]), teil(ball(.13, 1), '#e2cda6', [0, 1.07, .06], [0, 0, 0], [.8, 1.15, .7]), ...[-.155, .155].map(x => teil(ball(.12, 1), '#6b4f36', [x, 1.08, -.02], [0, 0, x], [.4, 1.35, .9])), ...[-.065, .065].flatMap(x => [teil(rund(.07, .07, .03, 12), '#f3e6c8', [x, 1.27, .125], [PI / 2, 0, 0]), teil(ball(.036, 1), '#1d1a18', [x, 1.27, .14]), teil(kegel(.03, .1, 4), '#6b4f36', [x * 1.4, 1.39, .04])]), teil(kegel(.025, .07, 4), '#e0a22f', [0, 1.21, .16], [PI, 0, 0])]),
  falter: () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const o = new T.Group(), f = ['#f08a3c', '#5b8fd8', '#f3cf45', '#e8748f'][i]; o.add(m([teil(ball(.02, 1), '#2a221d', [0, 0, 0], [0, 0, 0], [.8, .8, 3.5])])); for (const s of [-1, 1]) { const w = new T.Group(); w.add(new T.Mesh(eins([teil(ball(.075, 1), f, [s * .075, 0, .035], [0, 0, 0], [1, .08, .9]), teil(ball(.055, 1), f, [s * .06, 0, -.06], [0, 0, 0], [1, .08, .9])]), matt)); o.add(w); } g.add(o); } return g; },
};
/** Wo sie leben, und wohin sie schauen */
const ORTE = { hase: [-1, 3.6], igel: [-8.2, 7], frosch: [-1.15, -8.4], eichhorn: [-6.6, -7.2], eule: [-13, 2.7], falter: [6.4, -7.6] };
export function kleintiere(eltern) {
  return Object.entries(ORTE).map(([art, [x, z]], i) => {
    let d = richtung(x, z); // Ist der Platz besetzt, rückt das Tier ein Stück weiter.
    for (let k = 0; k < 90 && !(begehbar(d) && !hindernisse.some(o => o.d.distanceTo(d) * R < o.r + .45)); k++) d = richtung(x + Math.cos(k * 2.4) * .2 * Math.sqrt(k), z + Math.sin(k * 2.4) * .2 * Math.sqrt(k));
    const o = BAU[art](), h = new T.Group(); h.add(o); h.quaternion.setFromUnitVectors(O, d); h.position.copy(d).multiplyScalar(R + boden(d)); eltern.add(h); if (art === 'eule') hindernisse.push({ d, r: .3 });
    return { art, d, h, o, s: i * 1.9 };
  });
}
const runde = (t, l) => (t % l + l) % l;
/** Hoppeln, trippeln, flattern: Jedes Tier hat seine eigene Bewegung. nah = wie weit die Kinder weg sind. */
export function tierLeben(liste, uhr, nah) {
  for (const { art, d, h, o, s } of liste) {
    const t = uhr + s, neu = nah(d) < 3 ? 1 : 0;
    if (art === 'falter') { o.children.forEach((f, i) => { const a = t * (.7 + i * .13) + i * 1.6; f.position.set(Math.cos(a) * (.5 + i * .16), .75 + Math.sin(t * 1.7 + i) * .22, Math.sin(a * 1.2) * (.5 + i * .12)); f.rotation.y = -a; const w = Math.sin(t * 14 + i * 2) * .95; f.children[1].rotation.z = w; f.children[2].rotation.z = -w; }); continue; }
    if (art === 'eule') { o.rotation.y = Math.sin(t * .5) * .5; o.scale.y = 1 + Math.sin(t * 1.6) * .012; continue; }
    const lang = { hase: 5, igel: 9, frosch: 4, eichhorn: 4.5 }[art], weit = { hase: .5, igel: .45, frosch: .28, eichhorn: .4 }[art], n = Math.floor(t / lang), u = runde(t, lang), lauf = art === 'igel' ? 5 : 1.1, k = Math.min(1, u / lauf), W = j => j * 2.1 + s, x = j => Math.cos(W(j)) * weit, z = j => Math.sin(W(j)) * weit, g = k * k * (3 - 2 * k);
    o.position.set(x(n) + (x(n + 1) - x(n)) * g, 0, z(n) + (z(n + 1) - z(n)) * g); if (k < 1) o.rotation.y = Math.atan2(x(n + 1) - x(n), z(n + 1) - z(n));
    const huepf = art === 'igel' ? Math.abs(Math.sin(t * 9)) * .012 : Math.abs(Math.sin(k * PI * (art === 'frosch' ? 1 : 2))) * (art === 'frosch' ? .32 : .16); const wo = h.localToWorld(o.position.clone()).normalize(); o.position.y = boden(wo) - boden(d) + (k < 1 ? huepf : 0); o.rotation.x = k < 1 && art !== 'igel' ? -.25 * Math.cos(k * PI * 2) : 0;
    o.scale.y = 1 + (k < 1 ? 0 : Math.sin(t * (art === 'frosch' ? 7 : 3.5)) * .025) + neu * .06; // schaut auf, wenn jemand kommt
  }
}
