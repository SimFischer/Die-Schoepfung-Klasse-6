/* Euer Garten: Die Kinder gestalten den Planeten selbst. Tiere kann man nicht hinstellen. Sie kommen von allein, wenn sie finden, was sie brauchen. */
import * as T from './vendor/three.js';
import { R, ORT, richtung, karte, boden, land, deck, begehbar, hindernisse, stellen, teil, netz, kasten, rund, ball, kegel } from './welt.js';
import { einTier, tierLeben } from './kleintiere.js';
import { Tier } from './figuren.js';
import { GARTEN as G } from './inhalte.js';
const PI = Math.PI, HOECHST = 60, NAH = 3.4;
const FARBEN = [['#d8577a', '#f6d65a'], ['#f4f0e4', '#e8b52e'], ['#7a78cf', '#f6e58a'], ['#f08a3c', '#7a4a26'], ['#c8402f', '#ffe27a']];
const kreis = (n, r, f) => Array.from({ length: n }, (_, i) => f(Math.sin(i / n * 2 * PI) * r, Math.cos(i / n * 2 * PI) * r, i)).flat();
/** art: [Platzbedarf, Hindernis, Bauplan]. v ist eine Zufallszahl für Farbe und Form. */
const BAU = {
  blume: [.2, 0, v => { const [f, m] = FARBEN[v % 5]; return [[0, 0], [.16, .08], [-.12, .13], [.03, -.17]].flatMap(([x, z], i) => { const h = .3 + (v + i * 3) % 4 * .05; return [teil(rund(.014, .014, h, 4), '#4f8a44', [x, h / 2, z]), ...kreis(5, .065, (a, b) => [teil(ball(.045, 0), f, [x + a, h, z + b], [0, 0, 0], [1, .6, 1])]), teil(ball(.04, 0), m, [x, h + .02, z])]; }); }],
  sonnenblume: [.25, 0, v => [[0, 0, 1.25], [.24, .1, .95]].flatMap(([x, z, h]) => [teil(rund(.022, .028, h, 5), '#4f8a44', [x, h / 2, z]), teil(ball(.1, 0), '#5a9a4c', [x + .1, h * .45, z], [0, 0, .4], [1.3, .25, .8]), ...kreis(9, .15, (a, b) => [teil(ball(.065, 0), '#f3c22e', [x + a, h + b, z + .03], [0, 0, 0], [1, 1, .4])]), teil(rund(.11, .11, .05, 10), '#6b4322', [x, h, z + .05], [PI / 2, 0, 0])])],
  busch: [.45, .4, v => [[0, .28, 0, .4], [.32, .22, .1, .3], [-.28, .24, -.08, .32], [.04, .2, .3, .28]].map(([x, y, z, r], i) => teil(ball(r, 1), ['#4b8f45', '#5a9f4c', '#437f40', '#66a855'][(i + v) % 4], [x, y, z])).concat(kreis(7, .36, (x, z, i) => [teil(ball(.045, 0), '#c8402f', [x, .3 + i % 3 * .1, z])]))],
  apfelbaum: [.55, .3, () => [teil(rund(.11, .17, 1.2, 7), '#7a5638', [0, .5, 0]), teil(ball(.75, 1), '#5fa04a', [0, 1.6, 0]), teil(ball(.5, 1), '#6fae52', [.45, 1.4, .2]), teil(ball(.48, 1), '#54944a', [-.4, 1.45, -.22]), ...kreis(8, .68, (x, z, i) => [teil(ball(.085, 1), '#d0402f', [x, 1.35 + i % 3 * .24, z])])]],
  tanne: [.5, .3, v => { const k = .9 + v % 4 * .1; return [teil(rund(.1, .15, .9, 6), '#7a5638', [0, .4, 0]), teil(kegel(.8 * k, 1.3 * k), '#2f7350', [0, 1.2 * k, 0]), teil(kegel(.62 * k, 1.1 * k), '#3a8258', [0, 1.8 * k, 0]), teil(kegel(.42 * k, .9 * k), '#479164', [0, 2.4 * k, 0])]; }],
  schilf: [.25, 0, () => kreis(8, .16, (x, z, i) => [teil(kegel(.025, .95 + i % 3 * .12, 4), i % 2 ? '#7a9a4a' : '#658a3f', [x, .45, z], [z * 1.2, 0, -x * 1.2])]).concat([[.05, .02], [-.06, .05], [0, -.07]].flatMap(([x, z]) => [teil(rund(.01, .01, 1, 4), '#6f8a45', [x, .5, z]), teil(rund(.034, .034, .2, 6), '#7a4a26', [x, 1.02, z])]))],
  teich: [.85, .75, () => [teil(rund(.86, .92, .1, 20), '#7fae63', [0, .02, 0]), teil(rund(.74, .74, .06, 20), '#4fb4d0', [0, .06, 0]), teil(rund(.42, .42, .062, 16), '#3f9fc0', [.05, .062, 0]), ...kreis(11, .8, (x, z, i) => [teil(ball(.1 + i % 3 * .03, 0), i % 2 ? '#a39c92' : '#8f897f', [x, .07, z], [i, i, 0], [1, .7, 1])]), teil(rund(.14, .14, .02, 9), '#3f8f57', [.36, .1, .22]), teil(ball(.06, 0), '#f6d9e4', [.36, .14, .22])]],
  laub: [.45, .25, () => kreis(26, 1, (x, z, i) => { const l = .5 * Math.sqrt((i + 1) / 26), a = i * 2.4; return [teil(ball(.13, 0), ['#b5652a', '#d08a35', '#8f4f24', '#c9a23a'][i % 4], [Math.cos(a) * l, .3 * (1 - l * 1.6) + .06, Math.sin(a) * l], [i, i * 2, 0], [1, .35, .8])]; }).concat([teil(ball(.42, 1), '#8a5a2c', [0, 0, 0], [0, 0, 0], [1, .62, 1])])],
  steine: [.45, .4, () => [[0, .12, 0, .3], [.34, .08, .06, .22], [-.3, .09, .1, .24], [.05, .08, .32, .2], [.04, .36, .02, .22], [-.12, .1, -.28, .2]].map(([x, y, z, r], i) => teil(new T.DodecahedronGeometry(r), ['#a39c92', '#b5aea3', '#8f897f'][i % 3], [x, y, z], [i, i * 2, 0], [1.15, .7, 1]))],
  hotel: [.4, .3, () => [...[-.36, .36].map(x => teil(kasten(.07, 1.3, .24), '#7a5638', [x, .6, 0])), ...[.35, .72, 1.1].map(y => teil(kasten(.74, .05, .24), '#7a5638', [0, y, 0])), teil(kasten(.66, .74, .04), '#5c4028', [0, .72, -.09]), teil(kasten(.95, .06, .4), '#a8483a', [0, 1.28, 0], [.12, 0, 0]), ...[0, 1, 2, 3].flatMap(i => [0, 1].map(j => teil(rund(.06, .06, .2, 8), j ? '#d9b684' : '#c89a62', [-.24 + i * .16, .46 + j * .13, .02], [PI / 2, 0, 0]))), ...[-.2, 0, .2].map(x => teil(rund(.085, .085, .2, 9), '#b5653c', [x, .86, .02], [PI / 2, 0, 0]))]],
  nistkasten: [.3, .15, v => [teil(rund(.04, .05, 1.4, 6), '#7a5638', [0, .68, 0]), teil(kasten(.3, .36, .28), ['#d9a05a', '#7fb0c8', '#d98a7a'][v % 3], [0, 1.52, 0]), teil(rund(.055, .055, .02, 12), '#2b221b', [0, 1.57, .145], [PI / 2, 0, 0]), teil(rund(.012, .012, .1, 5), '#6b4a30', [0, 1.46, .19], [PI / 2, 0, 0]), teil(kasten(.26, .04, .4), '#8f4b3a', [.11, 1.77, 0], [0, 0, -.6]), teil(kasten(.26, .04, .4), '#8f4b3a', [-.11, 1.77, 0], [0, 0, .6])]],
  zaun: [.35, .2, () => [...[-.5, 0, .5].map(x => teil(kasten(.09, .72, .09), '#f0e6d2', [x, .32, 0])), ...[.25, .52].map(y => teil(kasten(1.2, .08, .05), '#f7f0e0', [0, y, .05]))]],
  bank: [.5, .5, () => [teil(kasten(1.4, .07, .42), '#a87a4c', [0, .4, 0]), teil(kasten(1.4, .26, .06), '#a87a4c', [0, .7, -.22], [-.15, 0, 0]), ...[-.55, .55].map(x => teil(kasten(.08, .44, .4), '#6b4a30', [x, .18, 0]))]],
  zelt: [.8, .65, v => { const f = ['#d8573c', '#3f7f9a', '#e8b52e'][v % 3]; return [teil(kegel(.95, 1.5, 8), f, [0, .7, 0]), teil(kegel(.4, 1, 4), '#4a3428', [0, .42, .5], [-.38, PI / 4, 0], [1, 1, .5]), teil(rund(.02, .02, .4, 5), '#6b4a30', [0, 1.55, 0]), teil(kasten(.26, .15, .02), '#fffaf0', [.13, 1.66, 0])]; }],
};
/** Hier muss der Weg frei bleiben: [Ort, Umkreis] */
const FREI = { fernrohr: 2.4, rat: 3.4, bank: 3, bruecke: 2.6, theater: 3, schule: 5.6, labor: 2.8, see: 1.6, start: 1, steg: 2, imkerei: 1.6 };

export function garten(K, steht) {
  const gruppe = new T.Group(), da = []; K.welt.gebaut.add(gruppe); let an = null, gaeste = [], offen = false;
  const { el, knopf } = K, leiste = K.$('garten'), abstand = (a, b) => a.distanceTo(b) * R;
  const hin = ([art, x, z, v]) => { const [, h, bau] = BAU[art], m = netz(bau(v)); stellen(m, x, z, v * .7, -.02); gruppe.add(m); const d = richtung(x, z), o = { art, d, m }; if (h) hindernisse.push(o.h = { d, r: h }); da.push(o); return o; };
  const fort = o => { gruppe.remove(o.m); o.m.geometry.dispose(); if (o.h) hindernisse.splice(hindernisse.indexOf(o.h), 1); K.stand.garten.splice(da.indexOf(o), 1); da.splice(da.indexOf(o), 1); };
  const passt = (d, art) => { if (land(d) < .16 || deck(d) > 0) return G.nein.wasser; if (!begehbar(d)) return G.nein.steil; const [x, z] = karte(d), r = BAU[art][0];
    if (Object.entries(FREI).some(([k, w]) => Math.hypot((ORT[k] ?? [-3.4, 17.6])[0] - x, (ORT[k] ?? [-3.4, 17.6])[1] - z) < w + r * .5) || x < -12.6 && x > -26 && Math.abs(z) < 1.2 + r || steht().some(p => Math.hypot(p[0] - x, p[1] - z) < .9 + r)) return G.nein.weg;
    if (abstand(d, K.ich.d) < r + .35) return G.nein.ihr; if (da.some(o => abstand(o.d, d) < (r + BAU[o.art][0]) * .8) || hindernisse.some(o => !o.f && !o.weg && abstand(o.d, d) < o.r + r * .7)) return G.nein.voll; return ''; };
  /** Wer findet hier, was er braucht? Alles muss nah beieinander sein. */
  const zuhause = braucht => { for (const o of da) { const um = da.filter(p => abstand(p.d, o.d) < NAH); if (braucht.every(([arten, n]) => um.filter(p => arten.includes(p.art)).length >= n) && braucht[0][0].includes(o.art)) return o; } return null; };
  const freierPlatz = (o, art) => { if (['ente', 'vogel', 'falter', 'biene'].includes(art)) return o.d.clone(); const [x, z] = karte(o.d); for (const r of [1.3, 1.7, 2.2, .9]) for (let i = 0; i < 10; i++) { const d = richtung(x + Math.cos(i * 2.4) * r, z + Math.sin(i * 2.4) * r); if (begehbar(d) && !hindernisse.some(h => !h.weg && abstand(h.d, d) < h.r + .5)) return d; } return o.d.clone(); };
  /** Eine Richtung, aus der kein Baum im Bild steht */
  const blickVon = (d, v0) => { for (let i = 0; i < 16; i++) { const v = v0.clone().applyAxisAngle(d, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .4); if ([.9, 1.7, 2.5, 3.2].every(w => { const n = d.clone().addScaledVector(v, -w / R).normalize(); return !hindernisse.some(o => !o.weg && abstand(o.d, n) < o.r + .8 && abstand(o.d, d) > .05); })) return v; } return v0; };
  function einziehen(k) { const [name, , braucht] = G.gaeste[k], o = zuhause(braucht), d = freierPlatz(o, k), g = { k, name, d }; if (k === 'reh') { g.tier = K.hinstellen(new Tier('reh'), ...karte(d), ...karte(o.d)); g.tier.pose = 'Eating'; } else { g.klein = einTier(k, d, K.welt.gebaut, d.x * 40); if (k === 'ente') { g.klein.eng = .42; g.klein.h.scale.setScalar(.8); g.klein.h.position.copy(d).multiplyScalar(R + boden(d) + .09); } } gaeste.push(g); return g; }
  function ausziehen(g) { if (g.tier) K.szene.remove(g.tier); else g.klein.h.removeFromParent(); gaeste = gaeste.filter(x => x !== g); }
  /** Vergleicht nach jeder Änderung, wer einzieht und wer weiterzieht. */
  async function pruefen(leise) {
    const weg = gaeste.filter(g => !zuhause(G.gaeste[g.k][2])); weg.forEach(ausziehen); if (weg.length && !leise) K.melde(G.fort(weg.map(g => g.name)), 4);
    for (const k of Object.keys(G.gaeste)) { if (gaeste.some(g => g.k === k) || !zuhause(G.gaeste[k][2])) continue; const g = einziehen(k); if (leise) continue; const neu = !K.stand.gaeste.includes(k); K.jubel(g.d, 30); if (!neu) { K.melde(G.wieder(K.nenne('+' + k, g.name)), 4); continue; }
      K.stand.gaeste.push(k); K.sichern(); leiste.hidden = true; K.sperren(); const h = k === 'reh' ? .8 : k === 'falter' || k === 'biene' ? .7 : .25, vor = blickVon(g.d, K.tangente(g.d.clone().sub(K.ich.d), g.d)); K.kam.fest = { p: K.ueberBoden(K.auf(g.d, h + 1.5).addScaledVector(vor, -3.1)), l: K.auf(g.d, h - .55), o: g.d, fov: 45, k: 3, ohneMich: abstand(g.d, K.ich.d) < 3.6 };
      await K.taufen('+' + k, G.neu(g.name, K.stand.gaeste.length, Object.keys(G.gaeste).length), G.gaeste[k][3]); if (K.stand.gaeste.length === Object.keys(G.gaeste).length) await K.sage(...G.alle); K.kam.neu = true; oeffnen(true); }
  }
  const stand = () => { const z = K.$('ziel'); z.replaceChildren(el('div', '', an === 'weg' ? G.wegnehmen : an ? G.setzen(G.dinge[an][1]) : G.laufen), el('div', 'klein', G.zahl(da.length, HOECHST, K.stand.gaeste.length, Object.keys(G.gaeste).length))); };
  const waehlen = k => { an = k; for (const b of leiste.querySelectorAll('[data-k]')) b.setAttribute('aria-pressed', b.dataset.k === (k ?? '')); stand(); };
  const taste = (k, bild, name) => { const b = knopf('', () => waehlen(k)); b.dataset.k = k ?? ''; b.append(el('span', 'zeichen', bild), name); return b; };
  function bauen() {
    const wahl = el('div', 'dinge'); wahl.append(taste(null, '👣', 'Laufen'), taste('weg', '🧤', 'Wegnehmen'), ...Object.entries(G.dinge).map(([k, [b, n]]) => taste(k, b, n)));
    const u = el('div', 'reihe'); u.append(knopf(G.knopfGaeste, gaesteListe), knopf(G.knopfSchauen, anschauen), knopf('Fertig', schliessen, 'haupt')); leiste.replaceChildren(wahl, u); }
  function oeffnen(zurueck) { offen = true; K.loslassen(); K.$('knoepfe').hidden = true; leiste.hidden = false; if (!zurueck || !leiste.children.length) { bauen(); waehlen('blume'); } stand(); }
  function schliessen() { offen = false; leiste.hidden = true; K.loslassen(); }
  function gaesteListe() { leiste.hidden = true; K.sperren(); const l = el('div', 'buch'); for (const [k, [name, bild, , , rat]] of Object.entries(G.gaeste)) { const hier = gaeste.some(g => g.k === k), war = K.stand.gaeste.includes(k), a = el('section', war ? '' : 'zu'); a.append(el('h3', '', `${bild} ${K.nenne('+' + k, name)}${hier ? ' ✓' : ''}`), el('p', '', rat)); l.append(a); } K.zeige('mitte gross', el('h2', '', G.knopfGaeste), el('p', '', G.erklaerung), l, K.reihe(knopf('Weiter gärtnern', () => oeffnen(true), 'haupt'))); K.fokus(); }
  /** Einmal rundherum schauen, ohne Knöpfe im Bild. Gut für ein Bildschirmfoto. */
  function anschauen() { leiste.hidden = true; K.sperren(); const m = da.length ? da.reduce((a, o) => abstand(o.d, K.ich.d) < 9 ? a.add(o.d) : a, K.ich.d.clone()).normalize() : K.ich.d.clone(), s = K.uhr, a = K.tangente(K.kam.vor.clone(), m).negate(); K.kam.fest = () => { const v = a.clone().applyAxisAngle(m, (K.uhr - s) * .22); return { p: K.ueberBoden(K.auf(m, 4.2).addScaledVector(v, 7.5)), l: K.auf(m, .5), o: m, fov: 50, k: 3 }; }; K.himmelstext(G.schauen); K.warte(2.6).then(() => K.himmelstext('')); K.tippen1(() => { K.himmelstext(''); K.kam.neu = true; oeffnen(true); }); }
  return {
    get offen() { return offen; }, get gaeste() { return gaeste.map(g => g.k); }, passt, dinge: BAU,
    /** Stellt den gespeicherten Garten wieder auf. */
    laden() { [...gaeste].forEach(ausziehen); while (da.length) { const o = da.pop(); gruppe.remove(o.m); if (o.h) hindernisse.splice(hindernisse.indexOf(o.h), 1); } K.stand.garten = K.stand.garten.filter(e => BAU[e?.[0]] && e.slice(1).every(Number.isFinite)).slice(0, HOECHST); K.stand.gaeste = K.stand.gaeste.filter(k => G.gaeste[k]); K.stand.garten.forEach(hin); pruefen(true); },
    async start() { if (!K.stand.garten.length && !K.stand.gaeste.length) { K.sperren(); for (const t of G.anfang) await K.sage(...t); } oeffnen(); },
    /** Ein Tipp auf den Boden. Liefert false, wenn die Kinder nur laufen wollen. */
    tipp(d) {
      if (!an) return false; if (an === 'weg') { const o = da.filter(o => abstand(o.d, d) < BAU[o.art][0] + .5).sort((a, b) => abstand(a.d, d) - abstand(b.d, d))[0]; if (o) { fort(o); K.sichern(); stand(); pruefen(); } else K.melde(G.nein.leer, 2); return true; }
      if (da.length >= HOECHST) { K.melde(G.nein.genug, 3); return true; } const n = passt(d, an); if (n) { K.melde(n, 2.4); return true; }
      const [x, z] = karte(d).map(w => Math.round(w * 100) / 100), e = [an, x, z, Math.random() * 60 | 0], o = hin(e); K.stand.garten.push(e); K.sichern(); K.tween(.35, t => { o.m.scale.setScalar(Math.max(.01, t * (1 + Math.sin(t * PI) * .25))); }); K.drehenZu(K.ich, d); K.ich.pose = 'Interact'; K.warte(.6).then(() => { if (K.ich.pose === 'Interact') K.ich.pose = ''; }); stand(); pruefen(); return true; },
    schritt(uhr, dt, nah) { if (!gaeste.length) return; tierLeben(gaeste.filter(g => g.klein).map(g => g.klein), uhr, nah); for (const g of gaeste) g.tier?.schritt(dt); },
  };
}
