/* Das Steuerpad links unten: Der linke Daumen schiebt den Knopf, x und y gehen von -1 bis 1 (y nach oben). */
export function steuerpad() {
  const feld = document.createElement('div'), knauf = document.createElement('i'), p = { x: 0, y: 0, kraft: 0, feld }; let wer = null, mx = 0, my = 0, weite = 1;
  feld.id = 'pad'; feld.hidden = true; feld.setAttribute('aria-hidden', 'true'); feld.append(knauf); document.body.append(feld);
  const setze = (x, y) => { const l = Math.hypot(x, y), k = Math.min(1, l) / (l || 1); x *= k; y *= k; knauf.style.transform = `translate(${x * weite}px,${y * weite}px)`; const g = Math.min(1, l), kraft = g < .14 ? 0 : (g - .14) / .86; p.kraft = kraft; p.x = g ? x / g * kraft : 0; p.y = g ? -y / g * kraft : 0; feld.classList.toggle('an', wer !== null); };
  const los = e => { if (e && e.pointerId !== wer) return; wer = null; setze(0, 0); };
  p.los = () => los(); p.zeigen = an => { if (!an) los(); feld.hidden = !an; };
  feld.addEventListener('pointerdown', e => { if (wer !== null) return; e.preventDefault(); wer = e.pointerId; try { feld.setPointerCapture(wer); } catch { /* Zeiger schon weg */ } const r = feld.getBoundingClientRect(); mx = r.left + r.width / 2; my = r.top + r.height / 2; weite = r.width * .3; setze((e.clientX - mx) / weite, (e.clientY - my) / weite); });
  feld.addEventListener('pointermove', e => { if (e.pointerId === wer) setze((e.clientX - mx) / weite, (e.clientY - my) / weite); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) feld.addEventListener(n, los); addEventListener('blur', () => los());
  /** Safari meldet keinen Klick, solange der andere Daumen auf dem Pad liegt. Dann zählt das Loslassen des Knopfes. */
  p.daumen = knopf => { let zuletzt = -1e9; knopf.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' || wer === null) return; const r = knopf.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; knopf.click(); zuletzt = performance.now(); }); knopf.addEventListener('click', e => { if (e.isTrusted && performance.now() - zuletzt < 500) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); };
  return p;
}
