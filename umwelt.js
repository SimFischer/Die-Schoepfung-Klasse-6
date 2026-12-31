/* Kleine Aufgaben zur Nachhaltigkeit: Nach 5, 10, 15 und 20 eingesammelten Müllteilen kommt eine dazu. Wer nicht mag, macht sie später im Reisebuch. */
import { UMWELT as U } from './inhalte.js';
import { ordnen } from './stationen.js';
import { RADBILD } from './zeichen.js';
const s = t => `<svg viewBox="0 0 48 48" fill="none" stroke="#4a2f1b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${t}</svg>`;
const BILD = {
  flasche: s('<path d="M20 4h8v7l4 6v24c0 2-1 3-3 3H19c-2 0-3-1-3-3V17l4-6z" fill="#a8e6ee"/><path d="M16 22h16v10H16z" fill="#2f6fc0"/><path d="M20 4h8v5h-8z" fill="#e23b2e"/>'),
  becher: s('<path d="M12 13h24l-4 30H16z" fill="#fffaf0"/><path d="M14 24h20l-1.500 10h-17z" fill="#f08ab0"/><path d="M10 9h28v5H10z" fill="#c6ccd0"/>'),
  paeckchen: s('<path d="M13 14h22v30H13z" fill="#f08a2c"/><path d="M13 14l4-6h22l-4 6z" fill="#ffc07a"/><path d="M35 14l4-6v29l-4 7z" fill="#c96a1a"/><path d="M27 10l3-7 6 1" stroke-width="3"/><circle cx="24" cy="28" r="6" fill="#ffe07a"/>'),
  chips: s('<path d="M12 6c8 3 16 3 24 0l2 36c-9 3-19 3-28 0z" fill="#f2b21f"/><path d="M11 12c9 2 17 2 26 0M10 36c9 2 19 2 28 0" stroke="#d8322a" stroke-width="3.500"/><circle cx="24" cy="24" r="7" fill="#fff3c4"/>'),
  zeitung: s('<path d="M7 10h30v30c0 2-1 3-3 3H10c-2 0-3-1-3-3z" fill="#fffaf0"/><path d="M37 18h5v22c0 4-6 4-6 0" fill="#e2d6bf"/><path d="M12 16h20" stroke-width="4"/><path d="M12 24h8v9h-8z" fill="#9ab4c8"/><path d="M25 25h7M25 30h7M12 38h20" stroke-width="2"/>'),
  banane: s('<path d="M22 5l5 1v6c9 7 13 16 14 25-6-1-10-5-13-11 0 6-1 11-5 17-5-5-6-11-5-18-3 6-7 9-12 11 1-10 6-19 16-25z" fill="#ffd34d"/><path d="M27 12c0 5 1 10 1 14M22 12c-2 5-4 9-4 13"/>'),
  glas: s('<path d="M14 12h20v4c3 2 4 4 4 7v17c0 2-1 4-4 4H14c-3 0-4-2-4-4V23c0-3 1-5 4-7z" fill="#dff4f7"/><path d="M12 5h24v7H12z" fill="#d8322a"/><path d="M14 24h20v12H14z" fill="#fffaf0"/><circle cx="24" cy="30" r="3.500" fill="#d8322a"/>'),
  buerste: s('<path d="M6 40L30 16l5 5-24 24c-3 2-7-2-5-5z" fill="#6fc0ea"/><path d="M27 12l9 9 7-7-9-9z" fill="#6fc0ea"/><path d="M27 12l-5-4 7-7 5 4M29 9l-4-4" fill="#fffaf0"/>'),
  taschentuch: s('<path d="M10 40c-6-8 2-12 0-20 6 1 8-5 13-8 4 3 9 1 12 6 5 2 3 9 6 13-3 4-3 8-8 10-7 2-15 3-23-1z" fill="#ffffff"/><path d="M17 24c4 3 4 8 3 12M30 21c-4 4-3 9 0 13" stroke="#b9c4cc"/>'),
  dose: s('<path d="M14 9h20l3 5v24l-3 5H14l-3-5V14z" fill="#d8322a"/><path d="M11 14h26M11 38h26" stroke-width="2"/><path d="M14 9h20l-2-4H16z" fill="#c3cad0"/><path d="M16 20c6 6 10-2 16 4v7c-6-6-10 2-16-4z" fill="#fff" stroke="none"/>'),
  rucksack: s('<path d="M17 11c0-9 14-9 14 0" stroke-width="3.500"/><path d="M11 20c0-8 5-11 13-11s13 3 13 11v20c0 2-1 4-4 4H15c-3 0-4-2-4-4z" fill="#3f9fae"/><path d="M15 28h18v12H15z" fill="#7ccbd6"/><path d="M15 32h18M24 32v4"/>'),
  heft: s('<path d="M10 6h26c2 0 3 1 3 3v30c0 2-1 3-3 3H10z" fill="#8fcb5c"/><path d="M10 6v36" stroke-width="5"/><path d="M18 14h15v9H18z" fill="#fffaf0"/><path d="M21 18h9" stroke-width="2"/>'),
  neuglas: s('<path d="M13 7h22l-3 35H16z" fill="#dff4f7"/><path d="M14 18h20l-2 22H16z" fill="#8fd3ee"/><path d="M20 24v10" stroke="#fff"/>'),
  erde: s('<path d="M24 24V9" stroke="#2f6b35" stroke-width="3.500"/><path d="M24 14c-9 0-11-5-11-9 7 0 11 3 11 9zM24 18c0-7 5-10 12-9 0 6-4 9-12 9z" fill="#8fd05a"/><path d="M4 40c2-11 10-17 20-17s18 6 20 17z" fill="#7a4f2c"/>'),
  rad: RADBILD.lasten,
};
const TONNE = f => s(`<path d="M10 15h28l-3 28H13z" fill="${f}"/><path d="M7 9h34v6H7z" fill="${f}"/><path d="M19 9V5h10v4M18 22l1 14M24 22v14M30 22l-1 14"/>`);
const bild = (K, html, klasse = 'ding') => { const e = K.el('span', klasse); e.innerHTML = html; return e; };
/** Müll sortieren: Ein Teil nach dem anderen kommt in die richtige Tonne. */
const sortieren = K => new Promise(fertig => {
  const { el, knopf } = K, G = U.sortieren, liste = K.mischen(G.dinge).slice(0, 7); let n = 0, zu = false;
  const oben = el('div', 'sortiert'), satz = el('p', 'antwort'), tonnen = el('div', 'tonnen'), punkte = el('div', 'punkte1'), name = el('b', '');
  const zeig = () => { zu = false; const [k, titel] = liste[n]; oben.replaceChildren(bild(K, BILD[k])); name.textContent = titel; punkte.replaceChildren(...liste.map((_, i) => el('i', i < n ? 'voll' : i === n ? 'jetzt' : ''))); };
  for (const [k, [titel, f]] of Object.entries(G.tonnen)) { const b = knopf('', () => { if (zu) return; const [, , wohin, hilfe, lob] = liste[n]; if (k !== wohin) { satz.className = 'antwort nein'; satz.textContent = hilfe; b.classList.remove('nein1'); void b.offsetWidth; b.classList.add('nein1'); return; }
    zu = true; satz.className = 'antwort ja'; satz.textContent = lob; const flug = oben.firstChild, a = flug.getBoundingClientRect(), z = b.getBoundingClientRect(); flug.style.setProperty('--x', `${z.left + z.width / 2 - a.left - a.width / 2}px`); flug.style.setProperty('--y', `${z.top + 20 - a.top - a.height / 2}px`); flug.classList.add('fliegt'); b.classList.remove('gut1'); void b.offsetWidth; b.classList.add('gut1');
    K.warte(1.5).then(() => { n++; if (n < liste.length) return zeig(); oben.replaceChildren(); name.textContent = ''; tonnen.remove(); punkte.replaceChildren(...liste.map(() => el('i', 'voll'))); satz.textContent = G.fertig; K.tafel.append(K.reihe(knopf('Weiter', fertig, 'haupt'))); K.fokus(); }); }); b.append(bild(K, TONNE(f), 'tonne'), titel); tonnen.append(b); }
  K.zeige('umwelt', el('h2', '', G.titel), K.auftrag(G.auftrag), punkte, oben, name, tonnen, satz); zeig(); });
/** Was wird daraus? Alte und neue Dinge zusammenbringen. */
const verwandeln = K => new Promise(fertig => {
  const { el, knopf } = K, G = U.verwandeln, satz = el('p', 'antwort'), feld = el('div', 'paare'), l = el('div'), r = el('div'); let wahl = null, n = 0;
  const alt = K.mischen(G.paare).map(p => { const b = knopf('', () => { wahl = p; for (const [, x] of alt) x.setAttribute('aria-pressed', x === b); satz.className = 'antwort'; satz.textContent = G.und(p[1]); }); b.append(bild(K, BILD[p[0]]), p[1]); l.append(b); return [p, b]; });
  for (const p of K.mischen(G.paare)) { const b = knopf('', () => { if (!wahl) { satz.className = 'antwort nein'; satz.textContent = G.erst; return; } if (wahl !== p) { satz.className = 'antwort nein'; satz.textContent = wahl[4]; b.classList.remove('nein1'); void b.offsetWidth; b.classList.add('nein1'); return; }
    const a = alt.find(([q]) => q === p)[1]; for (const x of [a, b]) { x.disabled = true; x.classList.add('fertig'); x.setAttribute('aria-pressed', false); } a.prepend(el('b', 'nummer', String(++n))); b.prepend(el('b', 'nummer', String(n))); wahl = null; satz.className = 'antwort ja'; satz.textContent = p[5]; if (n === G.paare.length) { K.tafel.append(K.reihe(knopf('Weiter', fertig, 'haupt'))); K.fokus(); K.tafel.scrollTop = 9999; } }); b.append(bild(K, BILD[p[2]]), p[3]); r.append(b); }
  feld.append(l, el('span', 'pfeil1', '→'), r); K.zeige('umwelt', el('h2', '', G.titel), K.auftrag(G.auftrag), feld, satz); });
const SPIELE = { sortieren, verwandeln, dauer: K => ordnen(K, U.dauer), stufen: K => ordnen(K, U.stufen) };
/** Welche Aufgaben sind schon erreicht? */
export const erreicht = st => Object.keys(SPIELE).filter(k => st.muell.length >= U.ab[k]);
export async function umweltSpiel(K, k) {
  K.sperren(); K.kam.fest = K.nah(K.ich, 4.4); K.kam.neu = true; await SPIELE[k](K); if (!K.stand.umwelt.includes(k)) K.stand.umwelt.push(k); K.sichern(); K.tafel.hidden = true; K.ich.pose = 'Cheering'; K.jubel(K.ich.d); await K.warte(1.4); K.ich.pose = ''; await K.sage(...U.gut[k], 'Alles klar'); K.kam.neu = true; K.loslassen();
}
/** Kommt nach dem 5., 10., 15. und 20. Teil: jetzt gleich oder später im Reisebuch. Liefert true, wenn etwas gezeigt wurde. */
export function umweltPruefen(K) {
  const st = K.stand, da = erreicht(st); st.umweltAngebot ??= da.length; if (da.length <= st.umweltAngebot) return false; st.umweltAngebot = da.length; const k = da[da.length - 1]; K.sichern(); if (st.umwelt.includes(k)) return false;
  K.sperren(); K.kam.fest = K.nah(K.ich, 3.8); K.zeige('', K.el('div', 'name', U.name(U.ab[k])), K.el('p', '', U.frage[k]), K.reihe(K.knopf('Später', () => { K.loslassen(); K.melde(U.spaeter, 3); }), K.knopf(U.los, () => umweltSpiel(K, k), 'haupt'))); K.fokus(); return true;
}
/** Die Aufgaben im Reisebuch */
export function umweltBuch(K) { const da = erreicht(K.stand); if (!da.length) return null; const a = K.el('section'); a.append(K.el('h3', '', U.buch(K.stand.umwelt.length, Object.keys(SPIELE).length)), ...da.map(k => K.knopf((K.stand.umwelt.includes(k) ? '✓ ' : '') + (U[k].kurz ?? U[k].titel), () => umweltSpiel(K, k)))); return a; }
