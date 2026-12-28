/* Freischalten und Kleiderkiste. Was frei ist, ergibt sich allein aus dem Spielstand: gesammelter Müll, besuchte Orte, gelöste Probleme, entdeckte Tiere, Gäste im Garten. */
import { KISTE, GARTEN } from './inhalte.js';
const zaehlt = { muell: s => s.muell.length, orte: s => s.fertig.length, rat: s => s.rate.length, tiere: s => s.tiere.length, gaeste: s => s.gaeste.length, tauchen: s => s.tauch.length };
/** Wie viel fehlt noch? 0 heißt: frei. bedingung = [Quelle, Anzahl] oder ['gast', Tier] */
export function fehlt(s, b, orte = 5, rat = 6) { if (!b || s.alles) return 0; const [q, n] = b; if (q === 'gast') return s.gaeste.includes(n) ? 0 : 1; const soll = q === 'orte' ? Math.min(n, orte) : q === 'rat' ? Math.min(n, rat) : n; return Math.max(0, soll - zaehlt[q](s)); }
export const nochText = (b, n) => b[0] === 'gast' ? KISTE.anlocken : `noch ${n} ${KISTE.quellen[b[0]][n === 1 ? 0 : 1]}`;

export function kiste(K, orte, rat) {
  const { el, knopf } = K, rest = b => fehlt(K.stand, b, orte, rat);
  /** Alles, was es zu verdienen gibt: [Kennung, Name, Bedingung, Fach] */
  const alles = [...Object.entries(KISTE.faecher).flatMap(([f, { dinge }]) => Object.entries(dinge).filter(([, d]) => d[2]).map(([k, d]) => [f + ':' + k, d[3] ?? `${KISTE.faecher[f].art} „${d[0]}“`, d[2], f])),
    ...(K.kannGaertnern ? Object.entries(GARTEN.ab).map(([k, b]) => ['g:' + k, `${GARTEN.dinge[k][1]} (Gärtnern)`, b, 'g']) : [])];
  const offen = () => alles.filter(a => !rest(a[2])).map(a => a[0]);
  let schau = 0;
  /** Neu Freigeschaltetes als kleine Karte zeigen */
  function pruefen() {
    if (K.uhr < schau) return; schau = K.uhr + .5; const s = K.stand; if (!s.gesehen) { s.gesehen = offen(); return; }
    const neu = alles.filter(a => !s.gesehen.includes(a[0]) && !rest(a[2])); if (!neu.length) return; s.gesehen.push(...neu.map(a => a[0])); K.sichern(); const fach = neu.find(a => a[3] !== 'g')?.[3];
    K.jubel(K.ich.d, 30); K.fund(KISTE.neu, neu.slice(0, 3).map(a => a[1]).join(', ') + (neu.length > 3 ? ` und ${neu.length - 3} weitere` : ''), fach ? [KISTE.ansehen, () => oeffnen(fach)] : null, 9); }
  /** Was mit diesem Sammeln als Nächstes kommt */
  const naechstes = q => alles.filter(a => a[2][0] === q && rest(a[2])).map(a => [rest(a[2]), a[1]]).sort((a, b) => a[0] - b[0])[0];
  function oeffnen(fach = 'jacke') {
    K.sperren(); const vorn = K.ich.vor.clone(), hinten = vorn.clone().negate(); K.kam.fest = { ...K.nah(K.ich, 3.5), k: 5 };
    const zeigen = f => {
      const { dinge, titel } = KISTE.faecher[f], look = K.stand.look; K.ich.vor = (f === 'rucksack' ? hinten : vorn).clone();
      const tabs = el('div', 'faecher'); for (const [k, x] of Object.entries(KISTE.faecher)) { const b = knopf(x.titel, () => zeigen(k)); b.setAttribute('aria-pressed', k === f); tabs.append(b); }
      const jetzt = f === 'tier' ? K.begleiter() : look[f] ?? '', l = el('div', 'kleider');
      for (const [k, [name, bild, b]] of Object.entries(dinge)) { const n = rest(b), t = knopf('', () => { if (n) return; look[f] = k; K.sichern(); K.umziehen(f); zeigen(f); }); const z = el('span', 'zeichen', bild.startsWith('#') || bild.startsWith('linear') ? '' : n ? '🔒' : bild); if (!z.textContent) { z.classList.add('farbe'); z.style.background = bild; if (n) z.textContent = '🔒'; } t.append(z, name, ...(n ? [el('small', '', nochText(b, n))] : [])); t.setAttribute('aria-pressed', jetzt === k); if (n) { t.classList.add('zu'); t.setAttribute('aria-disabled', 'true'); } l.append(t); }
      const da = offen().length, satz = K.stand.look[f] && dinge[K.stand.look[f]]?.[4]; const oben = K.tafel.querySelector('.kleider')?.scrollLeft ?? 0, gleich = K.tafel.dataset.fach === f;
      K.zeige('kiste', tabs, l, el('p', 'klein', satz || KISTE.stand(da, alles.length)), K.reihe(knopf('Fertig', () => { K.ich.vor = vorn; K.kam.neu = true; K.loslassen(); }, 'haupt'))); K.tafel.dataset.fach = f; if (gleich) l.scrollLeft = oben;
    }; K.tafel.dataset.fach = ''; zeigen(fach); }
  return { pruefen, naechstes, oeffnen, rest, offen, alles };
}
