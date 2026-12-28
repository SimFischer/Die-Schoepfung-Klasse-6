/* Das Staunlabor: zwei Dinge antippen und Neues entdecken. */
import { LABOR as L } from './inhalte.js';
export function labor(K) {
  K.sperren(); const { el, knopf, stand } = K, hat = new Set([...L.start, ...stand.labor]), alle = Object.keys(L.bilder); let eins = null;
  const suche = (a, b) => L.rezepte.find(([x, y]) => x === a && y === b || x === b && y === a)?.[2], feld = el('div', 'labor'), meldung = el('p', 'fund', L.auftrag), zahl = el('span', 'name'), tipp = knopf(L.tipp, () => { const l = L.rezepte.filter(([a, b, c]) => !hat.has(c) && hat.has(a) && hat.has(b)); if (!l.length) return; const [a, b] = l[Math.random() * l.length | 0]; meldung.textContent = `Probiert ${a} und ${b}.`; });
  const malen = neu => { zahl.textContent = `${hat.size} von ${alle.length} entdeckt`; tipp.disabled = hat.size === alle.length; feld.replaceChildren(...alle.filter(x => hat.has(x)).map(x => { const b = knopf('', () => druecken(x), x === neu ? 'neu' : ''); b.append(el('span', 'zeichen', L.bilder[x]), x); b.setAttribute('aria-pressed', x === eins); return b; })); if (neu) feld.querySelector('.neu')?.scrollIntoView({ block: 'nearest' }); };
  const druecken = x => {
    if (!eins) { eins = x; meldung.textContent = `${x} und …`; malen(); return; } const a = eins, c = suche(a, x); eins = null;
    if ([a, x].sort().join() === 'Erde,Luft'.split(',').sort().join() && hat.has('Staub') || [a, x].sort().join() === 'Luft,Schlamm') { K.klang(392, 523); meldung.textContent = L.mensch; malen(); return; }
    if (!c) { K.klang(262); meldung.textContent = L.nichts; malen(); return; } if (hat.has(c)) { meldung.textContent = `${L.schon} ${c}.`; malen(); return; }
    hat.add(c); stand.labor.push(c); K.sichern(); K.klang(523, 659, 880); meldung.textContent = `${L.neu} ${c}! ${L.wissen[c] ?? ''}${hat.size === alle.length ? ' ' + L.alle : ''}`; malen(c); };
  const kopf = el('div', 'laborkopf'); kopf.append(el('h2', '', L.name), zahl); K.zeige('mitte gross', kopf, meldung, feld, el('p', 'klein', L.hinweis), K.reihe(tipp, knopf('Zurück auf den Planeten', () => K.loslassen(), 'haupt'))); malen();
}
