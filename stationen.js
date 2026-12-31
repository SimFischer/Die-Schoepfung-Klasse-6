/* Die fünf Orte zum Staunen. Jede Funktion führt durch eine Station und endet, wenn sie geschafft ist. */
import * as T from './vendor/three.js';
import { ORT, STRECK, richtung, boden } from './welt.js';
import { zeitleiste } from './zeitweg.js';
import { blattDa } from './bilder.js';

/** Sätze nacheinander zwei Rahmen zuordnen. saetze: [Rahmen, Satz, Begründung] */
async function zuordnen(K, { name, aufgabe, saetze, rahmen, nein, farben }) {
  const { el, knopf } = K; for (const [i, [r, satz, grund]] of saetze.entries()) await new Promise(weiter => {
    const w = el('div', 'wahl zwei rahmen'), a = el('p', 'antwort nein'); Object.entries(rahmen).forEach(([k, [t, s]], j) => { const b = knopf(t, () => { if (k === r) { a.className = 'antwort ja'; a.textContent = grund; w.replaceWith(a); K.tafel.append(K.reihe(knopf('Weiter', weiter, 'haupt'))); K.fokus(); } else { a.textContent = nein[r]; K.tafel.append(a); b.disabled = true; } }, farben?.[j] ?? k); b.append(el('small', '', s)); w.append(b); });
    K.zeige('', el('div', 'name', saetze.length > 1 ? `${name} · Satz ${i + 1} von ${saetze.length}` : name), K.auftrag(aufgabe), el('p', 'karte', `„${satz.replaceAll('„', '‚').replaceAll('“', '‘')}“`), w); });
}
/** Karten in der richtigen Reihenfolge antippen. */
export const ordnen = (K, { titel, auftrag, karten, nein, fertig }) => new Promise(r => {
  const { el, knopf } = K, w = el('div', 'wahl zwei'), a = el('p', 'antwort nein'); let n = 0; K.mischen(karten.map((t, i) => [t, i])).forEach(([t, i]) => { const b = knopf(t, () => { if (i !== n) { a.textContent = nein[n]; return; } b.disabled = true; b.classList.add('fertig'); b.prepend(el('b', 'nummer', String(++n))); a.textContent = ''; if (n === karten.length) { a.className = 'antwort ja'; a.textContent = fertig; K.tafel.append(K.reihe(knopf('Weiter', r, 'haupt'))); K.fokus(); } }); w.append(b); }); K.zeige('', el('h2', '', titel), K.auftrag(auftrag), w, a); });

export const stationen = {
  async fernrohr(K, S) {
    const { leute, el, kam, welt } = K, ich = K.ich; K.drehenZu(ich, leute.mia.d); await K.gespraech(S.anfang);
    const e = S.erklaerung, feld = k => { const d = el('div', 'satz ' + k); d.append(el('b', '', e[k][0]), el('p', '', e[k][1]), el('p', 'klein', `${e.beispiel} ${e[k][2]}`)); return d; };
    await new Promise(r => { const f = el('div', 'wahl zwei'); f.append(feld('wie'), feld('warum')); K.zeige('mitte', el('h2', '', e.titel), el('p', '', e.text), f, K.reihe(K.knopf(e.knopf, r, 'haupt'))); K.fokus(); });
    const o = richtung(...ORT.fernrohr), auge = K.auf(o, 1.75), sicht = { mond: () => ({ p: auge, l: welt.mond.position.clone().addScaledVector(o, -4.4 * STRECK), o, fov: 19, k: 4 }), baum: () => { const d = richtung(...ORT.linde); return { p: auge, l: K.auf(d, 1.6), o: d, fov: 88, k: 4 }; }, mensch: () => ({ ...K.nah(ich, 3), l: K.auf(ich.d, ich.hoehe * .2), fov: 40, k: 4 }) };
    for (const ding of S.dinge) { K.$('rohr').hidden = false; K.tafel.hidden = true; leute.mia.visible = leute.karl.visible = false; ich.visible = ding.was === 'mensch'; kam.fest = sicht[ding.was]; kam.neu = true; ich.pose = ding.was === 'mensch' ? 'Waving' : ''; await K.warte(1.1); await zuordnen(K, { name: ding.name, aufgabe: S.auftrag, saetze: ding.saetze, rahmen: S.rahmen, nein: S.nein }); }
    K.$('rohr').hidden = true; ich.pose = ''; ich.visible = leute.mia.visible = leute.karl.visible = true; kam.fest = K.nah(leute.mia); kam.neu = true; await K.antworten(S.frage, S.antworten);
  },
  async zeitweg(K, S) {
    const { leute, el, knopf, kam } = K, ich = K.ich, [x0] = ORT.zeitweg, m = leute.markus; await K.gespraech(S.anfang); let ort = 0; K.hinstellen(ich, x0, .15, x0 - 5, 0); await blattDa(); const leiste = zeitleiste(S.schritte), fahnen = K.zeitfahnen; fahnen.zeigen(0);
    kam.fest = () => { const d = ich.d, s = K.V(0, 0, 1), l = K.auf(d, -.85).addScaledVector(s, -.6), p = K.ueberBoden(K.auf(d, 2.6).addScaledVector(s, 7).addScaledVector(ich.vor, -.6)); return { p, l, o: d, fov: 52, k: 3.5 }; }; kam.neu = true;
    for (const [i, s] of S.schritte.entries()) {
      await new Promise(r => { const l = S.schritte.map((_, j) => j).filter(j => j > i).slice(0, 2); for (let j = i - 1; l.length < 2; j--) l.push(j); const w = el('div', 'wahl drei'), a = el('p', 'antwort nein'); for (const j of K.mischen([i, ...l])) { const b = knopf(S.schritte[j].name, () => { if (j === i) { r(); } else { b.disabled = true; a.textContent = j < i ? S.schon : S.nein; } }); w.append(b); } K.zeige('', el('div', 'name', `Schritt ${i + 1} von ${S.schritte.length}`), K.auftrag(S.auftrag), w, a); });
      K.tafel.hidden = true; const von = ort, l = s.m - von; ort = s.m; if (l > .05) { ich.tempo = 2; await K.tween(Math.max(.8, l * .7), t => { leiste.stand(von + l * t); ich.d.copy(richtung(x0 - von - l * t, .15)); ich.vor = K.tangente(K.V(0, 0, 0).copy(richtung(x0 - von - l * t - 1, .15)).sub(ich.d), ich.d); }); ich.tempo = 0; } leiste.stand(ort); leiste.zeigen(i + 1); fahnen.zeigen(i + 1); K.jubel(ich.d, 14);
      await new Promise(r => { K.zeige('', el('div', 'name', s.name), el('p', 'karte', s.wann), el('p', '', s.wo), K.reihe(knopf('Weiter', r, 'haupt'))); K.fokus(); });
    }
    // Zum Schluss der Blick auf den ganzen Weg
    const mitte = richtung(x0 - 5.1, -.4), z1 = K.V(0, 0, 1), nah = kam.fest; fahnen.gross(1.75); kam.fest = () => ({ p: K.auf(mitte, 11).addScaledVector(z1, 20 * Math.max(1, 1.38 / K.kamera.aspect)), l: K.auf(mitte, -3.6), o: mitte, fov: 52, k: 1.8 }); K.tafel.hidden = true; await K.warte(3); await K.sage(...S.blick); fahnen.gross(1); leiste.weg(); kam.fest = nah;
    K.hinstellen(m, x0 - 11.3, .9, x0 - 9, 0); await K.gespraech(S.ende); K.hinstellen(m, ...K.HEIM.markus); K.kam.vor.copy(ich.vor);
  },
  async garten(K, S) { await K.gespraech(S.anfang); await ordnen(K, S.ordnen); const s = S.sortieren; await zuordnen(K, { name: s.titel, aufgabe: s.auftrag, saetze: s.saetze, rahmen: s.rahmen, nein: s.nein, farben: ['wie', 'warum'] }); await K.antworten(S.frage, S.antworten); if (K.kannGaertnern) await K.gespraech(S.ende); },
  async theater(K, S) {
    const { leute, el, knopf, kam } = K, ich = K.ich; await K.gespraech(S.anfang); const [x, z] = ORT.theater; const q = 1 / STRECK; K.hinstellen(leute.ronja, x + .85 * q, z - 1.5 * q, x - .5, z - 4); K.hinstellen(ich, x - .85 * q, z - 1.6 * q, x + .3, z - 4); const d = richtung(x, z - q); kam.fest = { p: K.ueberBoden(K.auf(richtung(x - 2.2 * q, z - 6 * q), 1.9)), l: K.auf(d, .2), o: d, fov: 45, k: 3 }; kam.neu = true;
    const rest = new Set(S.paare.map((_, i) => i)); for (const [i, [spruch, antwort]] of S.paare.entries()) { leute.ronja.pose = 'Interact'; await new Promise(r => { const w = el('div', 'wahl zwei'), a = el('p', 'antwort nein'); let l = [...rest].filter(j => j !== i); if (l.length < 2) l = S.paare.map((_, j) => j).filter(j => j !== i); for (const j of K.mischen([i, ...l])) { const b = knopf(S.paare[j][1], () => { if (j === i) { ich.pose = 'Cheering'; a.className = 'antwort ja'; a.textContent = S.ja; w.replaceWith(el('p', 'karte', antwort), a); K.tafel.append(K.reihe(knopf('Weiter', r, 'haupt'))); K.fokus(); } else { b.disabled = true; a.textContent = S.nein; } }); w.append(b); } K.zeige('', el('div', 'name', `${S.sprecher}: „${spruch}“`), K.auftrag(S.auftrag), w, a); }); rest.delete(i); ich.pose = leute.ronja.pose = ''; }
    K.hinstellen(leute.ronja, ...K.HEIM.ronja); K.hinstellen(ich, 5.2, 8.7, 6.4, 9.7); await K.gespraech(S.ende);
  },
  async spiegel(K, S) { await K.gespraech(S.anfang); for (const f of S.fragen) await K.antworten(f.auftrag, f.antworten, true); K.leute.fiete.pose = 'Cheering'; await K.warte(.1); await K.gespraech(S.ende); K.leute.fiete.pose = ''; },
};
