/* Der Weg der Zeit: beschriftete Fahnen am Weg und eine maßstäbliche Zeitleiste am unteren Bildrand. */
import * as T from './vendor/three.js';
import { ORT, R, richtung, boden, stellen, netz, teil, rund } from './welt.js';
import { blattTeil } from './bilder.js';
const PI = Math.PI;
/** Kleine Bilder zu den Schritten. Urknall und Erde sind gezeichnet, der Rest kommt aus den Bildchen. */
function bild(x, name, X, Y, g) {
  const m = X + g / 2, n = Y + g / 2, r = g / 2;
  if (name === 'urknall') { for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, l = r * (i % 2 ? .98 : .72); x.fillStyle = i % 2 ? '#ffb02e' : '#ff7d3c'; x.beginPath(); x.moveTo(m + Math.cos(a - .2) * r * .3, n + Math.sin(a - .2) * r * .3); x.lineTo(m + Math.cos(a) * l, n + Math.sin(a) * l); x.lineTo(m + Math.cos(a + .2) * r * .3, n + Math.sin(a + .2) * r * .3); x.fill(); } const v = x.createRadialGradient(m, n, 0, m, n, r * .5); v.addColorStop(0, '#ffffff'); v.addColorStop(.6, '#fff0a8'); v.addColorStop(1, '#ffc22e'); x.fillStyle = v; x.beginPath(); x.arc(m, n, r * .46, 0, 7); x.fill(); return; }
  if (name === 'erde') { x.save(); x.beginPath(); x.arc(m, n, r * .84, 0, 7); x.fillStyle = '#3a9fd8'; x.fill(); x.clip(); x.fillStyle = '#6cb84a'; for (const [a, b, c, d] of [[-.35, -.3, .42, .3], [.3, .25, .36, .42], [-.4, .55, .25, .2], [.55, -.5, .25, .2]]) { x.beginPath(); x.ellipse(m + a * r, n + b * r, c * r, d * r, .4, 0, 7); x.fill(); } x.restore(); return; }
  blattTeil(x, name, X, Y, g);
}
const rahmen = (x, X, Y, b, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + b, Y, X + b, Y + h, r); x.arcTo(X + b, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + b, Y, r); x.closePath(); };
/** Bild als Adresse für die Zeitleiste */
const adressen = new Map();
const adresse = name => { if (!adressen.has(name)) { const c = document.createElement('canvas'); c.width = c.height = 120; bild(c.getContext('2d'), name, 0, 0, 120); adressen.set(name, c.toDataURL()); } return adressen.get(name); };
/** Die Fahnen am Weg. Sie schauen immer zur Kamera. Bevor ein Schritt erraten ist, steht ein Fragezeichen darauf. */
export function zeitfahnen(eltern, schritte) {
  const g = new T.Group(); eltern.add(g); let da = -1, gross = 1;
  const l = schritte.map((s, i) => { const reihe = [0, 1, 0, 1, 0, 1, 2][i], hoch = [1.5, 2.12, 2.74][reihe], z = [-.8, -1.15, -1.5][reihe], x = ORT.zeitweg[0] - s.m - (i === 6 ? .22 : 0), mast = stellen(netz([teil(rund(.035, .045, hoch, 6), '#6b4a30', [0, hoch / 2 - .22, 0])]), x, z); g.add(mast);
    const c = document.createElement('canvas'); c.width = 640; c.height = 180; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, alphaTest: .4 })), d = richtung(x, z); o.position.copy(d).multiplyScalar(R + boden(d) + hoch + .1); g.add(o);
    const malen = auf => { const x = c.getContext('2d'); x.clearRect(0, 0, 640, 180); x.font = '800 62px ui-rounded,"SF Pro Rounded","Segoe UI",system-ui,sans-serif'; const text = auf ? s.kurz : '?', b = auf ? Math.min(630, x.measureText(text).width + 210) : 170, X = (640 - b) / 2; rahmen(x, X + 5, 8, b - 10, 160, 40); x.fillStyle = auf ? s.farbe : '#8f8a80'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#fff6df'; x.stroke(); if (auf) { x.fillStyle = '#fff6df'; x.beginPath(); x.arc(X + 92, 88, 66, 0, 7); x.fill(); bild(x, s.bild, X + 36, 32, 112); } x.fillStyle = '#fff'; x.textAlign = auf ? 'left' : 'center'; x.textBaseline = 'middle'; x.fillText(text, auf ? X + 172 : 320, 92, 440); t.needsUpdate = true; };
    return { o, malen, auf: null }; });
  const f = { /** Die ersten n Fahnen sind aufgedeckt. */ zeigen(n) { da = n; l.forEach((e, i) => { const auf = i < n; if (e.auf !== auf) { e.auf = auf; e.malen(auf); } }); f.gross(gross); }, gross(k) { gross = k; l.forEach(e => e.o.scale.set(2.3 * k, .647 * k, 1)); }, get da() { return da; } };
  f.zeigen(0); return f;
}
/** Die Zeitleiste: 0 bis 10 Meter maßstäblich, daneben die Lupe für die letzten 17 Zentimeter. */
export function zeitleiste(schritte) {
  const NS = 'http://www.w3.org/2000/svg', e = (n, a, t) => { const o = document.createElementNS(NS, n); for (const k in a) o.setAttribute(k, a[k]); if (t != null) o.textContent = t; return o; }, w = document.createElement('div'); w.id = 'zeitleiste'; const s = e('svg', { viewBox: '0 0 1000 158', role: 'img', 'aria-label': 'Zeitleiste vom Urknall bis heute' }); w.append(s); document.body.append(w);
  const A = 46, B = 690, L = 782, M = 950, Y = 112, xm = m => A + m / 10 * (B - A), xl = m => L + (m - 9.83) / .17 * (M - L);
  s.append(e('path', { d: `M${xm(9.83)} ${Y - 9}L752 12M${B} ${Y + 9}L752 148`, stroke: '#c9a873', 'stroke-width': 2, 'stroke-dasharray': '5 5', fill: 'none' }), e('rect', { x: 748, y: 6, width: 246, height: 146, rx: 22, fill: '#fffdf6', stroke: '#a56b3a', 'stroke-width': 4 }), e('text', { x: 871, y: 144, class: 'zahl' }, 'Lupe: die letzten 17 cm'));
  const voll = [[A, B, xm], [L, M, xl]].map(([a, b]) => { s.append(e('rect', { x: a, y: Y - 7, width: b - a, height: 14, rx: 7, fill: '#ead9b5', stroke: '#c9a873', 'stroke-width': 2 })); const r = e('rect', { x: a, y: Y - 5, width: 0, height: 10, rx: 5, fill: '#e0a22f' }); s.append(r); return r; });
  for (let m = 0; m <= 10; m++) s.append(e('path', { d: `M${xm(m)} ${Y + 8}v7`, stroke: '#6d4122', 'stroke-width': 2 }), e('text', { x: xm(m), y: Y + 31, class: 'zahl' }, m === 10 ? '10 m' : m));
  // Beschriftung: Wo zwei Punkte eng liegen, rückt der Name zur Seite.
  const LX = [44, 134, xm(6.7) - 34, xm(7.5) + 36, 794, 882, 958], pins = schritte.map((q, i) => { const lupe = i > 3, x = lupe ? xl(q.m) : xm(q.m), g = e('g', { class: 'pin' }); g.append(e('path', { d: `M${x} ${Y}L${LX[i]} 66`, stroke: q.farbe, 'stroke-width': 3.500, fill: 'none' }), e('circle', { cx: x, cy: Y, r: lupe && i > 4 ? 5 : 8, fill: q.farbe, stroke: '#fff', 'stroke-width': 2.500 }), e('circle', { cx: LX[i], cy: 32, r: 24, fill: '#fff6df', stroke: q.farbe, 'stroke-width': 4 }), e('image', { href: adresse(q.bild), x: LX[i] - 19, y: 13, width: 38, height: 38 }), e('text', { x: LX[i], y: 73, class: 'wort' }, q.kurz)); s.append(g); return g; });
  const ich = [0, 1].map(() => { const g = e('g', { class: 'ich' }); g.append(e('path', { d: `M0 ${Y - 8}l-10 -17h20z`, fill: '#2d7d46', stroke: '#fff', 'stroke-width': 2.500 })); s.append(g); return g; });
  const z = { /** Bis hierher sind die Kinder gelaufen. */ stand(m) { voll[0].setAttribute('width', xm(m) - A); ich[0].setAttribute('transform', `translate(${xm(m)} 0)`); const n = m >= 9.82; ich[1].style.display = n ? '' : 'none'; voll[1].setAttribute('width', n ? Math.max(0, xl(m) - L) : 0); if (n) ich[1].setAttribute('transform', `translate(${xl(Math.max(m, 9.83))} 0)`); }, zeigen(n) { pins.forEach((p, i) => p.classList.toggle('da', i < n)); }, weg() { w.remove(); document.body.classList.remove('zeitweg'); } };
  document.body.classList.add('zeitweg'); z.stand(0); z.zeigen(0); return z;
}
