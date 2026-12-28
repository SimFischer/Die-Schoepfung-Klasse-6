import * as T from './vendor/three.js';
import { R, ORT, richtung, karte, boden, begehbar, hindernisse, weltBauen, himmelBauen, stellen, flussX } from './welt.js';
import { modelleLaden, Mensch, Tier } from './figuren.js';
import { TITEL, HILFE, ZIELE, FERNROHR, FLUSS, RAT, RUHE } from './inhalte.js';

const $ = i => document.getElementById(i), tafel = $('tafel'), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), adresse = new URLSearchParams(location.search);
const FOLGE = ['fernrohr', 'stimmen', 'rat', 'ruhe', 'frei'], SPEICHER = 'anvertraut-prototyp';
let stand = { phase: 'fernrohr', figur: 'kindA', gehoert: [], muell: 0, markt: false, schild: false, zaun: false };
const sichern = () => { if (!adresse.has('start')) try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch { /* privater Modus */ } };
const laden = () => { try { const s = JSON.parse(localStorage.getItem(SPEICHER)); return s && FOLGE.includes(s.phase) ? s : null; } catch { return null; } };

/* ---------- Ton ---------- */
let tonAn = true, ac; function klang(...noten) { if (!tonAn) return; try { ac ??= new AudioContext(); ac.resume(); noten.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + .5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .55); }); } catch { /* ohne Ton weiter */ } }

/* ---------- Bühne ---------- */
let bild; try { bild = new T.WebGLRenderer({ canvas: $('bild'), antialias: true, powerPreference: 'high-performance' }); } catch { tafel.hidden = false; tafel.className = 'mitte'; tafel.textContent = 'Auf diesem Gerät läuft die 3D-Ansicht leider nicht.'; throw new Error('WebGL fehlt'); }
bild.setPixelRatio(Math.min(devicePixelRatio, 1.75)); bild.shadowMap.enabled = true; bild.shadowMap.autoUpdate = false;
const szene = new T.Scene(), kamera = new T.PerspectiveCamera(50, 1, .1, 400), himmel = himmelBauen(); szene.add(himmel);
const sonne = new T.DirectionalLight('#fff1d6', 2.7), umgebung = new T.HemisphereLight('#dcefff', '#8f9a6a', 1.55); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); Object.assign(sonne.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); sonne.shadow.bias = -.0008; sonne.shadow.normalBias = .04; szene.add(sonne, sonne.target, umgebung);
const groesse = () => { bild.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); }; addEventListener('resize', groesse); groesse();
tafel.hidden = false; tafel.className = 'mitte'; tafel.innerHTML = `<h1>${TITEL.name}</h1><p>Der Planet wird gebaut …</p>`;
await new Promise(r => setTimeout(r, 30));
let welt; try { await modelleLaden(); welt = weltBauen(); szene.add(welt.welt); } catch (f) { console.error(f); tafel.innerHTML = '<h2>Das Laden hat nicht geklappt</h2><p>Startet das Spiel über „start.cmd“ oder über GitHub Pages und ladet die Seite neu.</p>'; throw f; }

/* ---------- Figuren ---------- */
const q0 = new T.Quaternion(), m0 = new T.Matrix4(), rechts = V();
const tangente = (v, o) => v.addScaledVector(o, -v.dot(o)).normalize();
function ausrichten(f, dt = 9) { rechts.crossVectors(f.d, f.vor).normalize(); m0.makeBasis(rechts, f.d, f.vor); q0.setFromRotationMatrix(m0); f.quaternion.slerp(q0, Math.min(1, dt * 10)); f.position.copy(f.d).multiplyScalar(R + boden(f.d) + (f.lift ?? 0)); }
function hinstellen(f, x, z, nachX, nachZ) { f.d = richtung(x, z); f.vor = tangente(richtung(nachX, nachZ).sub(f.d), f.d); ausrichten(f); if (!f.parent) szene.add(f); return f; }
const drehenZu = (f, d) => { f.vor = tangente(d.clone().sub(f.d), f.d); };
const leute = { mia: hinstellen(new Mensch('mia'), -7, -3.7, -4, 1), karl: hinstellen(new Mensch('karl'), -9.3, -4.3, -4, 1), jette: hinstellen(new Mensch('jette'), .3, 6.4, 3, 6), hinnerk: hinstellen(new Mensch('hinnerk'), 10.3, 3.2, 6, 3), malik: hinstellen(new Mensch('malik'), 5.4, -2.6, 3, -3), hirsch: hinstellen(new Tier('hirsch'), -1.2, -6.2, 2, -6) };
const herde = [['kuh', 14, 9.5], ['kuh', 11.5, 11.5], ['reh', -3.6, -8], ['reh', -14, -1], ['fuchs', -7, 12], ['esel', 7.6, -3.6]].map(([a, x, z], i) => { const t = hinstellen(new Tier(a), x, z, x + Math.sin(i * 2), z + Math.cos(i * 2)); if (a !== 'fuchs' && i % 2 === 0) t.pose = 'Eating'; hindernisse.push({ d: t.d, r: a === 'kuh' ? .9 : .45 }); return t; });
for (const f of Object.values(leute)) hindernisse.push({ d: f.d, r: .35, f });
let ich; const wer = k => { const alt = ich; ich = new Mensch(k); if (alt) { szene.remove(alt); ich.d = alt.d; ich.vor = alt.vor; ausrichten(ich); szene.add(ich); } else hinstellen(ich, ...ORT.start, ...ORT.fernrohr); }; wer('kindA');

/* ---------- Zeichen: Marken über Zielen, Pfeil am Boden ---------- */
const gelb = new T.MeshBasicMaterial({ color: '#ffd23f' }), marken = {};
const marke = () => { const m = new T.Mesh(new T.OctahedronGeometry(.17, 0), gelb); m.scale.y = 1.5; m.visible = false; szene.add(m); return m; };
const pfeil = new T.Mesh(new T.ShapeGeometry(new T.Shape([[0, .34], [.26, -.08], [.09, -.08], [.09, -.3], [-.09, -.3], [-.09, -.08], [-.26, -.08]].map(p => new T.Vector2(...p)))).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', side: T.DoubleSide })); pfeil.renderOrder = 3; szene.add(pfeil);
const punkt = new T.Mesh(new T.RingGeometry(.2, .28, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, side: T.DoubleSide, depthTest: false })); punkt.visible = false; szene.add(punkt);
const stellen4 = { fernrohr: () => ({ d: richtung(ORT.fernrohr[0] + .9, ORT.fernrohr[1] + 1.2), h: 1.7, knopf: 'Zum Fernrohr', tun: station }), rat: () => ({ d: richtung(...ORT.rat), h: 1.6, knopf: 'Den Rat eröffnen', tun: rat, nah: 2.9 }), ruhe: () => ({ d: richtung(...ORT.bank), h: 1.5, knopf: 'Hinsetzen', tun: ruhe, nah: 2.1 }) };
function ziele() {
  if (stand.phase === 'stimmen') return Object.keys(FLUSS.stimmen).filter(k => !stand.gehoert.includes(k)).map(k => ({ id: k, d: leute[k].d, h: leute[k].hoehe + .35, knopf: FLUSS.stimmen[k].knopf, tun: () => stimme(k), nah: k === 'hirsch' ? 2.4 : 1.8 }));
  const s = stellen4[stand.phase]; return s ? [{ id: stand.phase, nah: 1.9, ...s() }] : [];
}

/* ---------- Zeit, die auch im Test von Hand läuft ---------- */
let uhr = 0; const wecker = [], warte = s => new Promise(r => wecker.push([uhr + s, r]));

/* ---------- Kamera ---------- */
const kam = { vor: tangente(richtung(...ORT.fernrohr).sub(ich.d), ich.d.clone()), neig: .5, dist: 6.6, fest: null, p: V(), l: V(), o: V(0, 1, 0), fov: 50, neu: true };
function kameraSchritt(dt) {
  let p, l, o, fov = 50, k = 5; if (kam.fest) ({ p, l, o, fov = 50, k = 2.6 } = typeof kam.fest === 'function' ? kam.fest() : kam.fest);
  else { tangente(kam.vor, ich.d); o = ich.d; l = ich.d.clone().multiplyScalar(R + boden(ich.d) + 1.05); p = l.clone().addScaledVector(kam.vor, -Math.cos(kam.neig) * kam.dist).addScaledVector(o, Math.sin(kam.neig) * kam.dist); const n = p.clone().normalize(), m = R + boden(n) + .5; if (p.length() < m) p.setLength(m); k = 7; }
  const a = kam.neu ? 1 : 1 - Math.exp(-dt * k); kam.neu = false; kam.p.lerp(p, a); kam.l.lerp(l, a); kam.o.lerp(o, a).normalize(); kam.fov += (fov - kam.fov) * a;
  kamera.position.copy(kam.p); kamera.up.copy(kam.o); kamera.lookAt(kam.l); if (Math.abs(kamera.fov - kam.fov) > .01) { kamera.fov = kam.fov; kamera.updateProjectionMatrix(); }
}
const auf = (d, h) => d.clone().multiplyScalar(R + boden(d) + h);
/** Nahaufnahme: schaut eine Figur von vorn an. Das Gesicht bleibt über der Tafel. */
function nah(f, weit = 3.4) { const h = f.hoehe, s = V().crossVectors(f.d, f.vor).normalize(), p = auf(f.d, h * .8 + .35).addScaledVector(f.vor, weit).addScaledVector(s, weit * .3), n = p.clone().normalize(), m = R + boden(n) + .5; if (p.length() < m) p.setLength(m); return { p, l: auf(f.d, h * .8 - weit * .2), o: f.d, fov: 45, ohneMich: f !== ich }; }

/* ---------- Laufen ---------- */
let weg = [], danach = null, frei = false, steckt = 0; const tasten = new Set(), achse = V(), probe = V();
const geht = d => begehbar(d) && !hindernisse.some(o => o.d.distanceTo(d) * R < o.r + .24 && o.d.distanceTo(d) < o.d.distanceTo(ich.d));
function gehe(d) { danach = null; weg = [d]; const [x, z] = karte(d), [a, b] = karte(ich.d); if (d.y > .4 && ich.d.y > .4 && z > -10 && b > -10 && z < 19 && b < 19) { const s = Math.sign(x - flussX(z)), t = Math.sign(a - flussX(b)), [bx, bz] = ORT.bruecke; if (s !== t) weg = [richtung(bx + t * 3.4, bz), richtung(bx + s * 3.4, bz), d]; } steckt = 0; }
function laufen(dt) {
  let w = null; const v = V();
  if (frei && tasten.size) { const r = V().crossVectors(kam.vor, ich.d); if (tasten.has('ArrowUp')) v.add(kam.vor); if (tasten.has('ArrowDown')) v.sub(kam.vor); if (tasten.has('ArrowRight')) v.add(r); if (tasten.has('ArrowLeft')) v.sub(r); if (v.lengthSq() > .01) { weg = []; danach = null; w = v; } }
  else if (frei && weg.length) { const nahe = ich.d.distanceTo(weg[0]) * R; if (nahe < (weg.length > 1 ? .45 : .15) || danach && weg.length === 1 && nahe < danach.nah) { weg.shift(); if (!weg.length && danach) { const t = danach; danach = null; ich.tempo = 0; t.tun(); return; } } if (weg.length) w = v.copy(weg[0]).sub(ich.d); }
  if (!w) { ich.tempo = 0; punkt.visible = false; return; }
  tangente(w, ich.d); const s = 3.9 * dt / R; let ok = false;
  for (const g of [0, .5, -.5, 1, -1, 1.5, -1.5]) { achse.copy(w).applyAxisAngle(ich.d, g); probe.copy(ich.d).addScaledVector(achse, s).normalize(); if (geht(probe)) { ich.d.copy(probe); ich.vor.lerp(achse, Math.min(1, dt * 9)); tangente(ich.vor, ich.d); steckt += g && !tasten.size ? dt : -dt; ok = true; break; } }
  steckt = Math.max(0, steckt); if (!ok || steckt > 2.5) { weg = []; danach = null; } ich.tempo = ok ? 3.9 : 0;
  if (ok && !zieht) { const z = tangente(ich.vor.clone(), ich.d); if (z.dot(kam.vor) > -.75) kam.vor.lerp(z, dt * .9); tangente(kam.vor, ich.d); }
}
let zieht = null; const finger = new Map(), strahl = new T.Raycaster();
const leinwand = $('bild');
leinwand.addEventListener('pointerdown', e => { finger.set(e.pointerId, [e.clientX, e.clientY]); leinwand.setPointerCapture(e.pointerId); zieht = { x: e.clientX, y: e.clientY, weit: finger.size > 1 ? 99 : 0 }; });
leinwand.addEventListener('pointermove', e => { const a = finger.get(e.pointerId); if (!a) return; if (finger.size === 2) { const b = [...finger].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), d1 = Math.hypot(e.clientX - b[0], e.clientY - b[1]); kam.dist = T.MathUtils.clamp(kam.dist * d0 / (d1 || 1), 4, 13); } else if (zieht) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; zieht.weit += Math.abs(dx) + Math.abs(dy); if (zieht.weit > 10 && frei) { kam.vor.applyAxisAngle(ich.d, -dx * .006); kam.neig = T.MathUtils.clamp(kam.neig + dy * .004, .12, 1.25); } } finger.set(e.pointerId, [e.clientX, e.clientY]); });
const los = e => { if (!finger.delete(e.pointerId)) return; if (e.type === 'pointerup' && zieht && zieht.weit <= 10 && !finger.size) tippen(e.clientX, e.clientY); if (!finger.size) zieht = null; };
leinwand.addEventListener('pointerup', los); leinwand.addEventListener('pointercancel', los);
leinwand.addEventListener('wheel', e => { kam.dist = T.MathUtils.clamp(kam.dist * (1 + e.deltaY * .001), 4, 13); }, { passive: true });
let ruhigTippen = null;
function tippen(x, y) {
  if (ruhigTippen) return ruhigTippen(); if (!frei) return; const z = ziele(), p = V();
  for (const t of z) { p.copy(auf(t.d, t.h * .55)); if (p.distanceTo(kamera.position) > 22) continue; const n = p.project(kamera); if (n.z < 1 && Math.hypot((n.x + 1) / 2 * innerWidth - x, (1 - n.y) / 2 * innerHeight - y) < 62) { if (ich.d.distanceTo(t.d) * R < t.nah) return t.tun(); gehe(t.d.clone()); danach = t; return; } }
  strahl.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), kamera); const [t] = strahl.intersectObjects([welt.gelaende, welt.wasser]); if (!t) return; const d = t.point.normalize(); gehe(d); punkt.visible = true; punkt.position.copy(auf(d, .08)); punkt.quaternion.setFromUnitVectors(V(0, 1, 0), d);
}
const TASTE = { w: 'ArrowUp', s: 'ArrowDown', a: 'ArrowLeft', d: 'ArrowRight' };
addEventListener('keydown', e => { if (e.target.tagName === 'TEXTAREA') return; const k = TASTE[e.key] ?? e.key; if (k.startsWith('Arrow') && frei) { tasten.add(k); e.preventDefault(); } if (e.key === 'Enter' && frei && !$('tun').hidden && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('tun').click(); } });
addEventListener('keyup', e => tasten.delete(TASTE[e.key] ?? e.key)); addEventListener('blur', () => tasten.clear());

/* ---------- Tafel ---------- */
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t != null) e.textContent = t; return e; };
function zeige(klasse, ...teile) { tafel.className = klasse; tafel.replaceChildren(...teile); tafel.hidden = false; tafel.scrollTop = 0; }
const knopf = (t, f, k = '') => { const b = el('button', k, t); b.onclick = f; return b; };
const reihe = (...b) => { const r = el('div', 'reihe rechts'); r.append(...b); return r; };
const fokus = () => tafel.querySelector('button.haupt')?.focus({ preventScroll: true });
function sperren() { frei = false; weg = []; danach = null; tasten.clear(); ich.tempo = 0; $('tun').hidden = $('ziel').hidden = $('knoepfe').hidden = true; punkt.visible = pfeil.visible = false; }
function loslassen() { tafel.hidden = true; kam.fest = null; frei = true; $('knoepfe').hidden = false; $('ziel').hidden = false; zielText(); }
function zielText() { const o = stand.phase === 'stimmen' ? ' ' + Object.entries(FLUSS.stimmen).filter(([k]) => !stand.gehoert.includes(k)).map(([, s]) => s.kurz).join(', ') + '.' : ''; $('ziel').textContent = ZIELE[stand.phase] + o; }
const sage = (name, text, weiter = 'Weiter') => new Promise(r => { zeige('', el('div', 'name', name), el('p', '', text), reihe(knopf(weiter, r, 'haupt'))); fokus(); });
async function gespraech(l) { for (const [n, t] of l) { const f = { Mia: leute.mia, 'Opa Karl': leute.karl }[n]; if (f) { drehenZu(f, ich.d); kam.fest = nah(f); f.pose = 'Interact'; setTimeout(() => { f.pose = ''; }, 900); } await sage(n, t); } }
const frage = (kopf, liste) => new Promise(r => { const w = el('div', 'wahl'); liste.forEach((t, i) => w.append(knopf(t, () => r(i)))); zeige('', el('h2', '', kopf), w); });

/* ---------- Station 1: Fernrohr ---------- */
async function station() {
  sperren(); drehenZu(ich, leute.mia.d); await gespraech(FERNROHR.anfang); const [fx, fz] = ORT.fernrohr, auge = auf(richtung(fx, fz), 1.75), sicht = {
    mond: () => ({ p: auge, l: welt.mond.position.clone().addScaledVector(richtung(fx, fz), -4.4), o: richtung(fx, fz), fov: 19, k: 4 }), baum: () => { const d = richtung(...ORT.linde); return { p: auge, l: auf(d, 1.6), o: d, fov: 88, k: 4 }; }, mensch: () => ({ ...nah(ich, 3), l: auf(ich.d, ich.hoehe * .2), fov: 40, k: 4 }) };
  for (const ding of FERNROHR.dinge) {
    $('rohr').hidden = false; tafel.hidden = true; [leute.mia, leute.karl].forEach(f => { f.visible = false; }); ich.visible = ding.was === 'mensch'; kam.fest = sicht[ding.was]; kam.neu = true; ich.pose = ding.was === 'mensch' ? 'Waving' : ''; await warte(1.1);
    for (const [r, satz, grund] of ding.saetze) await new Promise(weiter => {
      const w = el('div', 'wahl zwei rahmen'), a = el('p', 'antwort'); a.hidden = true;
      for (const k of ['wie', 'warum']) { const b = knopf(FERNROHR.rahmen[k][0], () => { a.hidden = false; if (k === r) { klang(523, 784); a.className = 'antwort ja'; a.textContent = grund; w.replaceWith(a); tafel.append(reihe(knopf('Weiter', weiter, 'haupt'))); fokus(); } else { klang(220); a.className = 'antwort nein'; a.textContent = FERNROHR.nein; tafel.append(a); b.disabled = true; } }, k); b.append(el('small', '', FERNROHR.rahmen[k][1])); w.append(b); }
      zeige('', el('div', 'name', ding.name), el('p', 'karte', satz), w); });
  }
  $('rohr').hidden = true; ich.pose = ''; ich.visible = leute.mia.visible = leute.karl.visible = true; kam.fest = nah(leute.mia); kam.neu = true;
  for (;;) { const i = await frage(FERNROHR.frage, FERNROHR.antworten.map(a => a[0])), [, gut, t] = FERNROHR.antworten[i]; if (gut) klang(523, 659, 784); const [n, s] = t.split(': '); await sage(n, s.replace(/^„|“$/g, ''), gut ? 'Weiter' : 'Noch einmal'); if (gut) break; }
  await gespraech(FERNROHR.ende); await jahr(FLUSS.zeit, () => { stand.muell = 1; aussehen(); });
  stand.phase = 'stimmen'; sichern(); kam.fest = flussBlick; tafel.hidden = true; kam.neu = true; await warte(1.2); await sage(...FLUSS.anfang[0]); loslassen();
}
const flussBlick = () => { const u = Math.sin(uhr * .12) * .8, d = richtung(-2.4, 6.2 + u); return { p: auf(d, 3.4), l: auf(richtung(3.1, 2.6 + u), -.5), o: d, fov: 50, k: 3 }; };
/** Zeitraffer: Der Planet dreht sich, Tag und Nacht wechseln. */
let nachtSoll = 0, abendSoll = 0, licht = 0, raffer = 0;
async function jahr(text, tu) {
  tafel.hidden = true; const s = uhr, d0 = ich.d.clone(), a = V(.25, 1, .1).normalize(), o = V(0, 1, .35).normalize(); kam.fest = () => { const d = d0.clone().applyAxisAngle(a, (uhr - s) * 1.15); return { p: d.multiplyScalar(56), l: V(), o, fov: 50, k: 3 }; };
  raffer = 1; $('himmelstext').textContent = text; $('himmelstext').classList.add('da'); await warte(2.7); tu(); await warte(2.7); $('himmelstext').classList.remove('da'); raffer = 0; kam.neu = true;
}
function aussehen() {
  welt.setzeMuell(stand.muell); welt.zaun.visible = stand.zaun; welt.schilder.visible = stand.schild; const klar = stand.muell < .15, h = leute.hirsch;
  if (klar && !stand.zaun) { hinstellen(h, -.45, -6, 2, -6); h.pose = 'Eating'; } else { hinstellen(h, stand.zaun ? -1.7 : -1.2, -6.2, 2, -6); h.pose = ''; } hindernisse.find(x => x.f === h).d = h.d;
}

/* ---------- Problem: Stimmen und Rat ---------- */
async function stimme(k) { sperren(); const f = leute[k], s = FLUSS.stimmen[k]; drehenZu(ich, f.d); if (k !== 'hirsch') drehenZu(f, ich.d); kam.fest = nah(f, k === 'hirsch' ? 4.6 : 3.3); for (const [i, t] of s.texte.entries()) { if (k === 'hirsch') f.pose = i ? '' : 'Eating'; await sage(s.name, t); } stand.gehoert.push(k); klang(587, 740); if (stand.gehoert.length === Object.keys(FLUSS.stimmen).length) stand.phase = 'rat'; sichern(); loslassen(); }
const karlZurBank = () => { const [x, z] = ORT.bank; hinstellen(leute.karl, x + 1, z - 1.2, x + 5, z + 2); hindernisse.find(o => o.f === leute.karl).d = leute.karl.d; };
let heim = null;
function versammeln() { const [rx, rz] = ORT.rat, s = i => { const w = i / 7 * 2 * Math.PI + .3; return [rx + Math.sin(w) * 1.6, rz + Math.cos(w) * 1.6]; }; heim ??= Object.fromEntries(Object.entries(leute).map(([k, f]) => [k, [f.d.clone(), f.vor.clone()]])); ['mia', 'karl', 'jette', 'hinnerk', 'malik'].forEach((k, i) => { hinstellen(leute[k], ...s(i + 1), rx, rz); }); hinstellen(ich, ...s(0), rx, rz); }
function verteilen() { for (const [k, [d, v]] of Object.entries(heim ?? {})) if (k !== 'hirsch') { leute[k].d = d.clone(); leute[k].vor = v.clone(); ausrichten(leute[k]); hindernisse.find(o => o.f === leute[k]).d = leute[k].d; } heim = null; }
const ratBlick = () => { const w = 2.6 + Math.sin(uhr * .1) * .25, [x, z] = ORT.rat, d = richtung(x, z); return { p: auf(richtung(x + Math.sin(w) * 5.4, z + Math.cos(w) * 5.4), 4.3), l: auf(d, -1.1), o: d, fov: 50, k: 4 }; };
async function rat() {
  sperren(); versammeln(); kam.fest = ratBlick; kam.neu = true; const g = RAT.grund, i = await frage(g.frage, g.wahl.map(w => w[0])); klang(523, 659); await sage('Der Erde-Rat', g.wahl[i][1]);
  for (;;) {
    kam.fest = ratBlick; const plan = await plaene(); klang(523, 659, 784); const war = stand.muell; if (plan.has('markt')) stand.markt = true; if (plan.has('schild')) stand.schild = true; if (plan.has('zaun')) stand.zaun = true; if (plan.has('zaunweg')) stand.zaun = false;
    stand.muell = Math.min(1, (plan.has('sammeln') ? 0 : war) + (stand.markt ? 0 : stand.schild ? .6 : 1)); await jahr(RAT.nachher, aussehen); sichern();
    const f = RAT.folgen, klar = stand.muell < .15, gut = klar && !stand.zaun; const text = gut ? f.gut : klar ? f.zaun : stand.zaun ? f.zaunMuell : stand.markt ? f.alt : plan.has('sammeln') ? (stand.schild ? f.neuSchild : f.neu) : f.schlimm;
    kam.fest = klar && stand.zaun ? nah(leute.hirsch, 5) : flussBlick; kam.neu = true; tafel.hidden = true; await warte(1.8); if (gut) klang(523, 659, 784, 1047);
    if (gut) { await sage(RAT.nachher, text); break; } await new Promise(r => { zeige('', el('div', 'name', RAT.nachher), el('p', '', text), el('p', '', RAT.nochmal), reihe(knopf(RAT.wieder, r, 'haupt'))); fokus(); }); kam.neu = true;
  }
  verteilen(); karlZurBank(); stand.phase = 'ruhe'; sichern(); hinstellen(ich, ORT.rat[0] - 2.8, ORT.rat[1] - .5, ...ORT.bank); kam.vor.copy(ich.vor); kam.fest = nah(leute.karl); kam.neu = true; await sage(...RUHE.einladung); kam.neu = true; loslassen();
}
const plaene = () => new Promise(r => {
  const da = ['sammeln', ...(stand.markt ? [] : ['markt']), ...(stand.schild ? [] : ['schild']), stand.zaun ? 'zaunweg' : 'zaun'], an = new Set(), w = el('div', 'wahl zwei'), ok = knopf(RAT.knopf, () => r(an), 'haupt'); ok.disabled = true;
  const knoepfe = da.map(k => { const [t, s] = RAT.plaene[k], b = knopf(t, () => { an.has(k) ? an.delete(k) : an.size < 2 && an.add(k); da.forEach((x, i) => { knoepfe[i].setAttribute('aria-pressed', an.has(x)); knoepfe[i].disabled = an.size === 2 && !an.has(x); }); ok.disabled = !an.size; }); b.append(el('small', '', s)); b.setAttribute('aria-pressed', false); return b; }); w.append(...knoepfe);
  zeige('', el('h2', '', RAT.frage), el('p', 'klein', RAT.regel), w, reihe(ok)); });

/* ---------- Der siebte Tag ---------- */
async function ruhe() {
  sperren(); const [bx, bz] = ORT.bank, blick = [bx + Math.sin(.9) * 5, bz + Math.cos(.9) * 5]; const karl = leute.karl; for (const [f, v] of [[ich, -.42], [karl, .42]]) { hinstellen(f, bx + v * .62, bz - v * .78, ...blick); f.quaternion.copy(welt.bank.quaternion); f.pose = 'Sit_Chair_Idle'; } ich.lift = -.02; const d = ich.d.clone(), vor = ich.vor.clone(), seite = V().crossVectors(d, vor).normalize(), s = uhr, him = $('himmelstext');
  hinstellen(herde[4], bx + 1.2, bz + 1.9, ...blick); hinstellen(herde[3], bx - 1.2, bz + 2.6, ...blick); abendSoll = 1;
  kam.fest = () => { const t = Math.min(1, (uhr - s) / 30), e = t * t * (3 - 2 * t); return { p: auf(d, 1.7 + e * 7).addScaledVector(vor, -3.6 - e * 10).addScaledVector(seite, 1.6 + e * 2), l: auf(d, 1.3 - e * 1.6).addScaledVector(vor, 5), o: d, fov: 50, k: 1.5 }; };
  let mahnt = 0; ruhigTippen = () => { if (uhr > mahnt) { mahnt = uhr + 4; him.textContent = RUHE.antippen; } };
  for (const z of RUHE.zeilen) { him.textContent = z; him.classList.add('da'); await warte(4.6); him.classList.remove('da'); await warte(1.5); } nachtSoll = .75; await warte(3.5); ruhigTippen = null;
  const satz = await new Promise(r => { const t = el('textarea'); t.rows = 2; t.maxLength = 140; t.value = RUHE.beginn; t.setAttribute('aria-label', RUHE.vorsatz); const b = knopf(RUHE.fertig, () => r(t.value.trim()), 'haupt'); b.disabled = true; t.oninput = () => { b.disabled = t.value.trim().length < RUHE.beginn.trim().length + 4; }; zeige('', el('h2', '', RUHE.vorsatz), t, el('p', 'klein', RUHE.hinweis), reihe(b)); t.focus(); t.setSelectionRange(t.value.length, t.value.length); });
  klang(523, 659, 784, 1047); him.textContent = satz; him.classList.add('da'); stand.phase = 'frei'; sichern(); zeige('schmal', reihe(knopf(TITEL.neu, neu), knopf(RUHE.frei, () => { him.classList.remove('da'); abendSoll = nachtSoll = 0; ich.pose = karl.pose = ''; ich.lift = 0; karlZurBank(); hinstellen(ich, bx + 1.3, bz + 1.1, ...blick); kam.vor.copy(ich.vor); loslassen(); }, 'haupt')));
}
function neu() { try { localStorage.removeItem(SPEICHER); } catch { /* egal */ } location.href = location.pathname; }

/* ---------- Bild für Bild ---------- */
const u = himmel.userData.u, sonnenort = V(), schief = V(.55, .25, -.45); let bilder = 0, seit = performance.now();
function schritt(dt) {
  uhr += dt; for (let i = wecker.length; i--;) if (wecker[i][0] <= uhr) wecker.splice(i, 1)[0][1]();
  laufen(dt); if (!ich.lift) ausrichten(ich, dt); ich.schritt(dt); for (const f of [...Object.values(leute), ...herde]) { if (!ich.lift && f !== ich) ausrichten(f, dt * .6); f.schritt(dt); }
  welt.schritt(uhr); kameraSchritt(dt); if ($('rohr').hidden) ich.visible = !kam.fest?.ohneMich;
  const z = frei ? ziele() : [], nahe = z.filter(t => ich.d.distanceTo(t.d) * R < t.nah + .5).sort((a, b) => a.d.distanceTo(ich.d) - b.d.distanceTo(ich.d))[0], k = $('tun');
  if (nahe && !weg.length) { if (k.hidden || k.textContent !== nahe.knopf) { k.textContent = nahe.knopf; k.hidden = false; k.onclick = nahe.tun; } } else k.hidden = true;
  for (const m of Object.values(marken)) m.visible = false; for (const t of z) { const m = marken[t.id] ??= marke(); m.visible = true; m.position.copy(auf(t.d, t.h + .35 + Math.sin(uhr * 3) * .08)); m.quaternion.setFromUnitVectors(V(0, 1, 0), t.d).multiply(q0.setFromAxisAngle(V(0, 1, 0), uhr * 1.6)); }
  const t = z.length && !nahe ? z.reduce((a, b) => a.d.distanceTo(ich.d) < b.d.distanceTo(ich.d) ? a : b) : null; pfeil.visible = !!t;
  if (t) { const v = tangente(t.d.clone().sub(ich.d), ich.d), r = V().crossVectors(ich.d, v); pfeil.position.copy(auf(ich.d, .3)).addScaledVector(v, 1.05 + Math.sin(uhr * 4) * .06); pfeil.quaternion.setFromRotationMatrix(m0.makeBasis(r, ich.d, v)); }
  // Licht wandert mit, damit es bei den Kindern hell ist. Im Zeitraffer wechselt es.
  const weit = kamera.position.length() > 45, o = weit ? kamera.position.clone().normalize() : ich.d; licht += ((raffer ? .5 - .5 * Math.cos(uhr * 4.6) : nachtSoll) - licht) * Math.min(1, dt * (raffer ? 8 : .5)); u.abend.value += (abendSoll - u.abend.value) * Math.min(1, dt * .25); u.nacht.value = licht; u.oben.value.copy(weit ? V(0, 1, 0) : o); himmel.position.copy(kamera.position);
  const a = u.abend.value; sonnenort.copy(o).addScaledVector(schief, 1 + a * 1.2).normalize(); sonne.target.position.copy(ich.d).multiplyScalar(weit ? 0 : R); sonne.position.copy(sonne.target.position).addScaledVector(sonnenort, 30); sonne.castShadow = !weit; sonne.color.set('#fff1d6').lerp(new T.Color('#ff9d5c'), a); sonne.intensity = 2.7 * (1 - licht * .8) * (1 - a * .2); umgebung.position.copy(o); umgebung.intensity = 1.55 * (1 - licht * .55);
}
let vorher = 0, zahl = 0, zaeh = 0, fein = Math.min(devicePixelRatio, 1.75); bild.setAnimationLoop(t => { const roh = (t - vorher) / 1000 || 0, dt = Math.min(.05, roh); vorher = t; schritt(dt); bild.shadowMap.needsUpdate = ++zahl % 2 === 0; // Schatten nur jedes zweite Bild
  // Ruckelt es länger, wird das Bild etwas gröber gerechnet.
  zaeh = roh > .042 && roh < .3 ? zaeh + 1 : Math.max(0, zaeh - 2); if (zaeh > 90 && fein > .8) { fein = Math.max(.8, fein * .8); bild.setPixelRatio(fein); groesse(); zaeh = 0; }
  bild.render(szene, kamera); if (adresse.has('leistung')) { bilder++; if (t - seit > 1000) { $('messung').hidden = false; $('messung').textContent = `${Math.round(bilder * 1000 / (t - seit))} Bilder/s · ${bild.info.render.calls} Aufrufe · ${Math.round(bild.info.render.triangles / 1000)}k Dreiecke`; bilder = 0; seit = t; } } });

/* ---------- Start ---------- */
$('ton').onclick = () => { tonAn = !tonAn; $('ton').textContent = tonAn ? 'Ton an' : 'Ton aus'; $('ton').setAttribute('aria-pressed', tonAn); };
$('hilfe').onclick = async () => { sperren(); await sage('Hilfe', HILFE, 'Alles klar'); loslassen(); };
function beginnen(s) { stand = { ...stand, ...s }; wer(stand.figur); if (stand.phase === 'ruhe') { karlZurBank(); } aussehen(); sichern(); kam.vor.copy(ich.vor); kam.neu = true; loslassen(); }
{
  const s = uhr; kam.fest = () => { const w = (uhr - s) * .06 + .6; return { p: V(Math.sin(w) * 40, 30, Math.cos(w) * 40), l: V(0, -3, 0), o: V(0, 1, 0), k: 5 }; };
  const sprung = adresse.get('start'), alt = laden();
  if (FOLGE.includes(sprung)) beginnen({ phase: sprung, muell: ['stimmen', 'rat'].includes(sprung) ? 1 : 0, markt: ['ruhe', 'frei'].includes(sprung) });
  else { const w = el('div', 'reihe'), figur = (k, t) => knopf(t, () => { klang(523, 659); beginnen({ figur: k }); }, alt ? '' : 'haupt'); w.append(figur('kindA', 'Kind mit gelber Jacke'), figur('kindB', 'Kind mit blauer Jacke'));
    zeige('', el('h1', '', TITEL.name), el('p', '', TITEL.satz), ...(alt ? [reihe(knopf(TITEL.weiter, () => { klang(523); beginnen(alt); }, 'haupt')), el('p', 'klein', 'Oder neu beginnen:')] : [el('p', '', TITEL.wahl)]), w); }
}
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__spiel = { schritt: (s, d = .04) => { for (let i = 0; i < s / d; i++) schritt(d); }, get stand() { return stand; }, get ich() { return ich; }, get weg() { return weg; }, ziele, gehe, karte, richtung, kam, leute, zeichnen: () => bild.render(szene, kamera) };
