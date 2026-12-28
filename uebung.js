/* Das Tutorial: Die Kinder lernen die Steuerung, indem sie jeden Schritt einmal selbst machen. */
import { UEBUNG } from './inhalte.js';
export const HAND = '<svg viewBox="0 0 64 64" width="84" height="84"><path d="M25 6c-3 0-5 2-5 5v24l-5-5c-2-2-6-2-7 0-2 2-1 5 0 7l13 17c2 3 5 4 9 4h11c7 0 11-5 11-11V29c0-3-2-5-5-5-2 0-4 1-4 3 0-3-2-5-5-5-2 0-4 1-4 3-1-2-2-3-4-3V11c0-3-2-5-5-5z" fill="#fffaf0" stroke="#26313a" stroke-width="3" stroke-linejoin="round"/></svg>';
/** s: { ort(), kamera() → [Blickrichtung, Neigung, Abstand], muell() → Anzahl, naechsterMuell() → Ziel oder null, aufgabe() → gibt es eine?, amZiel(), frei(), gewicht } */
export function uebung(s, el, knopf, fertig) {
  const finger = matchMedia('(pointer:coarse)').matches, karte = el('div'), geste = el('div'), punkte = el('div', 'punkte'), titel = el('b'), satz = el('p');
  karte.id = 'lehre'; geste.id = 'geste'; karte.setAttribute('role', 'status'); geste.setAttribute('aria-hidden', 'true');
  let i = -1, start = null, summe = 0, lob = 0, ziel = null, aus = false;
  const SCHRITTE = [
    { k: 'laufen', geste: 'schieb', an: () => { start = s.ort().clone(); }, da: () => s.ort().distanceTo(start) * 30 > 1.5 },
    { k: 'umsehen', geste: 'zieh', an: () => { start = s.zug(); }, da: () => s.zug() - start > 260 },
    { k: finger ? 'zoomFinger' : 'zoomMaus', geste: finger ? 'zoom' : 'rad', an: () => { start = s.abstand(); summe = 0; }, da: () => { summe += Math.abs(s.abstand() - start); start = s.abstand(); return summe > 1.2; } },
    { k: 'muell', wenn: () => !!s.naechsterMuell(), an: () => { start = s.muell(); ziel = s.naechsterMuell(); }, da: () => s.muell() > start },
    { k: 'aufgabe', wenn: s.aufgabe, an: () => { ziel = null; }, da: () => false } ].filter(x => !x.wenn || x.wenn());
  const ende = () => { if (aus) return; aus = true; karte.remove(); geste.remove(); fertig(); };
  const naechster = () => { i++; if (i >= SCHRITTE.length) return ende(); const x = SCHRITTE[i]; ziel = null; x.an(); [titel.textContent, satz.textContent] = UEBUNG[x.k]; karte.classList.remove('lob'); geste.className = x.geste ?? ''; geste.innerHTML = x.geste === 'zoom' ? '<i></i><i></i>' : x.geste === 'rad' ? '<i></i>' : x.geste ? HAND : ''; punkte.replaceChildren(...SCHRITTE.map((_, n) => el('i', n < i ? 'gut' : n === i ? 'jetzt' : ''))); };
  karte.append(punkte, titel, satz, knopf(UEBUNG.ueberspringen, ende)); document.body.append(geste, karte); naechster();
  return { ende, get aufgabe() { return SCHRITTE[i]?.k === 'aufgabe'; }, get ziel() { return ziel; },
    schritt(dt) {
      if (aus) return; const x = SCHRITTE[i]; if (x.k === 'aufgabe') { if (!s.frei()) return ende(); const t = UEBUNG[s.amZiel() ? 'knopf' : 'aufgabe']; if (titel.textContent !== t[0]) [titel.textContent, satz.textContent] = t; return; }
      karte.hidden = geste.hidden = !s.frei(); if (lob) { lob -= dt; if (lob <= 0) { lob = 0; naechster(); } return; }
      if (x.da()) { lob = 1.3; ziel = null; geste.className = ''; geste.innerHTML = ''; titel.textContent = UEBUNG.lob[i % UEBUNG.lob.length]; satz.textContent = ''; karte.classList.add('lob'); punkte.children[i].className = 'gut'; }
    } };
}
