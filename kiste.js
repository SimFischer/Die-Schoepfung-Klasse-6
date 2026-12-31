/* Freischalten und Kleiderkiste. Was frei ist, ergibt sich allein aus dem Spielstand: gesammelter Müll, besuchte Orte, gelöste Probleme, entdeckte Tiere, Gäste im Garten. */
import { KISTE, GARTEN, RAD } from './inhalte.js';
import { geschenkBild, SCHLOSS, ZEICHEN, RADBILD } from './zeichen.js';
import { bildchen, gibtBild } from './bilder.js';
const PAUSE = 180;
const zaehlt = { muell: s => s.muell.length, orte: s => s.fertig.length, rat: s => s.rate.length, tiere: s => s.tiere.length, gaeste: s => s.gaeste.length, tauchen: s => s.tauch.length, staunen: s => s.labor.filter(x => x[0] !== '#').length, labor: s => s.reisen ?? 0 };
/** Wie viel fehlt noch? 0 heißt: frei. bedingung = [Quelle, Anzahl] oder ['gast', Tier] */
export function fehlt(s, b, orte = 5, rat = 6) { if (!b || s.alles) return 0; const [q, n] = b; if (q === 'gast') return s.gaeste.includes(n) ? 0 : 1; const soll = q === 'orte' ? Math.min(n, orte) : q === 'rat' ? Math.min(n, rat) : n; return Math.max(0, soll - zaehlt[q](s)); }
export const nochText = (b, n) => b[0] === 'gast' ? KISTE.anlocken : `noch ${n} ${KISTE.quellen[b[0]][n === 1 ? 0 : 1]}`;

export function kiste(K, orte, rat) {
  const { el, knopf } = K, kennung = new Map();
  /** Was einmal frei war, bleibt frei, auch wenn sich die Etappen ändern. */
  const rest = b => b && K.stand.gesehen?.includes(kennung.get(b)) ? 0 : fehlt(K.stand, b, orte, rat);
  /** Alles, was es zu verdienen gibt: [Kennung, Name, Bedingung, Fach] */
  const alles = [...Object.entries(KISTE.faecher).flatMap(([f, { dinge }]) => Object.entries(dinge).filter(([k, d]) => d[2] && k !== 'fund').map(([k, d]) => [f + ':' + k, d[3] ?? `${KISTE.faecher[f].art} „${d[0]}“`, d[2], f])),
    ...(orte && !K.ohne.includes('gestalten') ? [['beet:', KISTE.gaertnern, ['orte', 1], 'beet']] : []),
    ['rad:', RAD.name, RAD.ab, 'zweirad'],
    ...(K.kannGaertnern ? Object.entries(GARTEN.ab).map(([k, b]) => ['g:' + k, `${GARTEN.dinge[k][1]}`, b, 'g']) : [])];
  for (const a of alles) kennung.set(a[2], a[0]);
  const offen = () => alles.filter(a => !rest(a[2])).map(a => a[0]);
  const schloss = () => { const i = el('span', 'schloss'); i.innerHTML = SCHLOSS; return i; }; let schau = 0, ruheBis = 0;
  const knopfP = K.$('paket');
  /** Der Geschenkknopf oben: zu sehen, solange etwas auszupacken ist */
  function paket() { const n = (K.stand.geschenke = K.stand.geschenke.filter(k => alles.some(a => a[0] === k))).length; knopfP.hidden = !n; if (!n) return; const i = el('span', 'bild'); i.innerHTML = geschenkBild(48); knopfP.replaceChildren(i, el('span', 'zahl', n), el('span', 'wort', KISTE.auspacken)); }
  knopfP.onclick = () => auspacken();
  /** Neues wird zum Geschenk. Kleine kommen angeflogen und warten oben, große (Orte, Rat) werden gleich ausgepackt.
      Tiere und Gäste zeigen schon eine eigene Karte. Ihr Geschenk wartet deshalb, bis das letzte PAUSE Sekunden her ist. */
  function pruefen() {
    if (K.uhr < schau) return; schau = K.uhr + .5; const s = K.stand; if (!s.gesehen) { s.gesehen = offen(); return; }
    let neu = alles.filter(a => !s.gesehen.includes(a[0]) && !rest(a[2])); const still = neu.filter(a => a[2][0] === 'gast'); if (still.length) { s.gesehen.push(...still.map(a => a[0])); K.sichern(); neu = neu.filter(a => !still.includes(a)); }
    if (!neu.length || K.uhr < ruheBis && neu.every(a => ['tiere', 'gaeste'].includes(a[2][0]))) return; ruheBis = K.uhr + PAUSE; s.gesehen.push(...neu.map(a => a[0])); s.geschenke.push(...neu.map(a => a[0])); K.sichern(); K.jubel(K.ich.d, 40); paket();
    if (!s.ausgepackt || neu.some(a => ['orte', 'rat'].includes(a[2][0]) || a[3] === 'zweirad')) return auspacken();
    const f = el('div'), z = knopfP.getBoundingClientRect(); f.id = 'flug'; f.innerHTML = geschenkBild(150); f.append(el('b', '', KISTE.geschenk)); f.style.setProperty('--x', `${z.left + z.width / 2 - innerWidth / 2}px`); f.style.setProperty('--y', `${z.top + 32 - innerHeight * .46}px`); document.body.append(f); knopfP.classList.remove('da'); setTimeout(() => { f.remove(); knopfP.classList.add('da'); }, 2300); }
  const bildVon = ([id, , , f]) => { const k = id.split(':')[1], b = f === 'zweirad' ? 'rad:fund' : f === 'beet' ? 'Pflanze' : f === 'g' ? GARTEN.dinge[k][0] : KISTE.faecher[f].dinge[k][1], z = el('span', 'zeichen'); if (b.startsWith('rad:')) z.innerHTML = RADBILD[b.slice(4)]; else if (/^(#|linear)/.test(b)) { z.classList.add('farbe'); z.style.background = b; } else z.append(bildchen(b)); return z; };
  /** Ein Geschenk auspacken: erst antippen, dann springt der Deckel auf. */
  function auspacken() {
    const s = K.stand, da = alles.filter(a => s.geschenke.includes(a[0])).sort((a, b) => ['zweirad', 'beet'].includes(b[3]) - ['zweirad', 'beet'].includes(a[3])); if (!da.length) return; K.sperren(); K.kam.fest = { ...K.nah(K.ich, 4.2), k: 3 };
    const g = el('div'), kopf = el('h2', '', KISTE.neuTitel), zu = el('button', 'kiste3'), satz = el('p', '', KISTE.antippen); g.id = 'geschenk'; g.setAttribute('role', 'dialog'); zu.innerHTML = geschenkBild(220); zu.setAttribute('aria-label', KISTE.antippen); g.append(el('div', 'strahlen'), kopf, zu, satz); document.body.append(g); zu.focus({ preventScroll: true });
    const weg = f => { g.remove(); K.loslassen(); f?.(); };
    zu.onclick = () => { zu.disabled = true; g.classList.add('offen'); s.geschenke = []; s.ausgepackt = true; K.sichern(); K.ich.pose = 'Cheering'; K.warte(1.6).then(() => { if (K.ich.pose === 'Cheering') K.ich.pose = ''; });
      for (let i = 0; i < 34; i++) { const c = el('i', 'schnipsel'), w = i * 2.4, l = 130 + i * 37 % 260; c.style.cssText = `--a:${Math.cos(w) * l * 1.3}px;--b:${Math.sin(w) * l - 120}px;background:${['#ffd34d', '#ff7d5c', '#6cb84a', '#5bb4e8', '#f08ac0'][i % 5]}`; g.append(c); }
      setTimeout(() => { const l = el('div', 'gaben'); da.slice(0, 5).forEach((a, i) => { const [id, name, , f] = a, k = id.split(':')[1], b = knopf('', () => weg(() => { if (f === 'zweirad') K.radeln(true); else if (f === 'rad') { s.look.rad = k; K.sichern(); K.radeln(true); } else if (f === 'beet') K.gaertnern(); else if (f === 'g') K.gaertnern(k); else { s.look[f] = k; K.sichern(); K.umziehen(f); oeffnen(f); } })); b.style.animationDelay = `${i * .13}s`; b.append(bildVon(a), el('b', '', f in KISTE.faecher ? KISTE.faecher[f].dinge[k][0] : name), el('small', '', f === 'zweirad' ? RAD.kurz : f === 'beet' ? KISTE.beetSatz : f === 'g' ? KISTE.zumBauen : KISTE.faecher[f].art)); l.append(b); });
        const beet = da.some(a => a[3] === 'beet'), rad = da.some(a => a[3] === 'zweirad'), r = K.reihe(knopf(KISTE.weiterspielen, () => weg(), beet || rad ? '' : 'haupt'), ...(rad ? [knopf(RAD.los, () => weg(() => K.radeln(true)), 'haupt')] : []), ...(beet && !rad ? [knopf(KISTE.losGaertnern, () => weg(() => K.gaertnern()), 'haupt')] : []));
        zu.remove(); kopf.textContent = KISTE.neu; satz.textContent = (rad ? RAD.satz + ' ' : '') + (da.length > 5 ? `Und ${da.length - 5} weitere. ` : '') + KISTE.probieren; satz.before(l); g.append(r); r.querySelector('.haupt').focus({ preventScroll: true }); }, 750); };
  }
  /** Was mit diesem Sammeln als Nächstes kommt */
  const naechstes = q => alles.filter(a => a[2][0] === q && rest(a[2])).map(a => [rest(a[2]), a[1], a[2][1]]).sort((a, b) => a[0] - b[0])[0];
  /** Die letzte Stufe, die schon geschafft ist */
  const vorher = q => Math.max(0, ...alles.filter(a => a[2][0] === q && !rest(a[2])).map(a => a[2][1]));
  function oeffnen(fach = 'jacke') {
    K.sperren(); const vorn = K.ich.vor.clone(), hinten = vorn.clone().negate(); K.kam.fest = { ...K.nah(K.ich, 3.5), k: 5 };
    const zeigen = f => {
      K.radZeigen(f === 'rad'); const { dinge, titel } = KISTE.faecher[f], look = K.stand.look; K.ich.vor = (f === 'rucksack' ? hinten : vorn).clone();
      const tabs = el('div', 'faecher'); for (const [k, x] of Object.entries(KISTE.faecher)) { const b = knopf(x.titel, () => zeigen(k)); b.setAttribute('aria-pressed', k === f); tabs.append(b); }
      const jetzt = f === 'rad' ? (rest(RAD.ab) ? '' : look.rad ?? 'fund') : f === 'tier' ? K.begleiter() : look[f] ?? '', l = el('div', 'kleider');
      for (const [k, [name, bild, b]] of Object.entries(dinge)) { const n = rest(b), t = knopf('', () => { if (n) return; look[f] = k; K.sichern(); K.umziehen(f); zeigen(f); }); const z = el('span', 'zeichen'); if (bild.startsWith('rad:')) z.innerHTML = RADBILD[bild.slice(4)]; else if (gibtBild(bild)) z.append(bildchen(bild)); else { z.classList.add('farbe'); z.style.background = bild; } if (n) z.append(schloss()); t.append(z, name, ...(n ? [el('small', '', nochText(b, n))] : [])); t.setAttribute('aria-pressed', jetzt === k); if (n) { t.classList.add('zu'); t.setAttribute('aria-disabled', 'true'); } l.append(t); }
      const da = offen().length, satz = K.stand.look[f] && dinge[K.stand.look[f]]?.[4]; const oben = K.tafel.querySelector('.kleider')?.scrollLeft ?? 0, gleich = K.tafel.dataset.fach === f;
      K.zeige('kiste', tabs, l, el('p', 'klein', satz || KISTE.stand(da, alles.length)), K.reihe(knopf('Fertig', () => { K.radZeigen(false); K.ich.vor = vorn; K.kam.neu = true; K.loslassen(); }, 'haupt'))); K.tafel.dataset.fach = f; if (gleich) l.scrollLeft = oben;
    }; K.tafel.dataset.fach = ''; zeigen(fach); }
  return { pruefen, paket, auspacken, vorher, naechstes, oeffnen, rest, offen, alles };
}
