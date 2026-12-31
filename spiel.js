/* Bühne, Laufen, Kamera, Tafeln und der Ablauf des ganzen Spiels. Die Aufgaben stehen in prolog.js, stationen.js, rat.js und labor.js. */
import * as T from './vendor/three.js';
import { R, ORT, richtung, karte, boden, begehbar, hindernisse, stege, flussAbstand, weltBauen, himmelBauen, sicht, STRECK } from './welt.js';
import { modelleLaden, Mensch, Tier } from './figuren.js';
import { steuerpad } from './steuer.js';
import { ZEICHEN, geschenkBild } from './zeichen.js';
import { bildchen } from './bilder.js';
import { TITEL, HILFE, UEBUNG, ZIELE, STATIONEN, RAT, RUHE, SAMMELN, BUCH, LABOR, PROLOG, TIERE, GARTEN, RIFF, KISTE, RAD, BOOT, INSELN } from './inhalte.js';
import { kiste } from './kiste.js';
import { vorspann } from './prolog.js';
import { stationen } from './stationen.js';
import { rat, stimme, anwenden } from './rat.js';
import { labor } from './labor.js';
import { kleintiere, tierLeben, einzeln } from './kleintiere.js';
import { garten } from './gestalten.js';
import { tauchen, steg } from './tauchen.js';
import { fahrrad } from './fahrrad.js';
import { ruderboot, springer, fahrbar } from './boot.js';
import { wasserwelt } from './insel.js';
import { zeitfahnen } from './zeitweg.js';
import { umweltPruefen, umweltBuch } from './umwelt.js';
import { blattDa } from './bilder.js';
import { vogelinsel, bautafel } from './inselleben.js';
import { uebung } from './uebung.js';
import { passt, aufschliessen } from './schloss.js';

const $ = i => document.getElementById(i), tafel = $('tafel'), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), adresse = new URLSearchParams(location.search);
const SPEICHER = 'schoepfung-6', ohne = (adresse.get('ohne') ?? '').split(','), probe0 = adresse.has('start');
export const alleRaete = ['fluss', 'wiese', 'wald', 'schulweg', 'muellberg', 'nacht'];
const orte = Object.keys(STATIONEN).filter(k => !ohne.includes(k)), raete = alleRaete.filter(k => !ohne.includes(k));
const frisch = () => ({ figur: 'kindA', prolog: ohne.includes('prolog'), fertig: [], rate: [], problem: null, mission: {}, begonnen: false, gehoert: [], z: {}, jahr: 0, muell: [], labor: [], tiere: [], namen: {}, garten: [], gaeste: [], erfunden: [], quatsch: [], reisen: 0, riff: [], ruhe: false, geuebt: false, look: {}, tauch: [], gesehen: [], kloetze: [], geschenke: [], ausgepackt: false, beetGeuebt: null, inseln: [], boot: null, inselDa: [], umwelt: [], umweltAngebot: 0, planet: null, r: R });
/** Gärten von kleineren Planeten: Was beieinander stand, bleibt gleich nah beieinander. */
const umziehenAuf = s => { const f = (s.r ?? 30) / R; s.r = R; if (f === 1) return s; const mitten = []; for (const e of [...s.garten ?? [], ...s.kloetze ?? []]) { if (!Array.isArray(e)) continue; let m = mitten.find(m => Math.hypot(m[0] - e[1], m[1] - e[2]) < 4); if (!m) mitten.push(m = [e[1], e[2]]); e[1] = m[0] + (e[1] - m[0]) * f; e[2] = m[1] + (e[2] - m[1]) * f; } return s; };
let stand = frisch();
const sichern = () => { if (!probe0) try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch { /* privater Modus */ } };
const laden = () => { try { const s = JSON.parse(localStorage.getItem(SPEICHER)); if (!Array.isArray(s?.fertig)) return null; if (s.begonnen && !s.problem) s.problem = ['fluss', 'wiese', 'wald'].find(k => !s.rate.includes(k)); return { ...frisch(), gesehen: null, umweltAngebot: null, ...umziehenAuf(s) }; } catch { return null; } };
const offen = () => orte.filter(k => !stand.fertig.includes(k)), problem = () => raete.includes(stand.problem) && !stand.rate.includes(stand.problem) ? stand.problem : null, uebrig = () => raete.filter(k => !stand.rate.includes(k));
/** Nach drei gelösten Problemen darf der siebte Tag kommen. Die übrigen sind freiwillig. */
const genug = () => raete.length - uebrig().length >= Math.min(3, raete.length);
const phase = () => !stand.prolog ? 'prolog' : offen().length ? 'staunen' : problem() ? (stand.gehoert.length < Object.keys(RAT[problem()].stimmen).length ? 'stimmen' : 'rat') : !genug() ? 'waehlen' : !stand.ruhe ? 'ruhe' : 'frei';

/* ---------- Merkwort: 19 Bit Spielstand und 6 Bit Prüfsumme, zusammen fünf Zeichen ---------- */
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', alleOrte = Object.keys(STATIONEN), pruef = n => Math.imul(n + 77, 2654435761) >>> 26;
export function merkwort(s) { let n = s.figur === 'kindB' ? 1 : 0; if (s.prolog) n |= 2; alleOrte.forEach((k, i) => { if (s.fertig.includes(k)) n |= 4 << i; }); alleRaete.forEach((k, i) => { if (s.rate.includes(k)) n |= 128 << i; }); if (s.ruhe) n |= 1 << 13; n |= s.muell.length << 14; const g = n << 6 | pruef(n); return [20, 15, 10, 5, 0].map(b => ABC[g >> b & 31]).join(''); }
export function ausMerkwort(w) { const z = [...w.toUpperCase().replace(/[^A-Z0-9]/g, '')].map(c => ABC.indexOf(c)); if (z.length !== 5 || z.includes(-1)) return null; const g = z.reduce((a, b) => a << 5 | b, 0), n = g >> 6, m = n >> 14; if (pruef(n) !== (g & 63) || m > 24) return null; return { ...frisch(), gesehen: null, umweltAngebot: null, figur: n & 1 ? 'kindB' : 'kindA', prolog: !!(n & 2), fertig: alleOrte.filter((_, i) => n & 4 << i), rate: alleRaete.filter((_, i) => n & 128 << i), ruhe: !!(n & 1 << 13), muell: Array.from({ length: m }, (_, i) => i) }; }

/* ---------- Bühne ---------- */
let bild; try { bild = new T.WebGLRenderer({ canvas: $('bild'), antialias: true, powerPreference: 'high-performance' }); } catch { tafel.hidden = false; tafel.className = 'mitte'; tafel.textContent = 'Auf diesem Gerät läuft die 3D-Ansicht leider nicht.'; throw new Error('WebGL fehlt'); }
let fein = Math.min(devicePixelRatio, 1.75); bild.setPixelRatio(fein); bild.shadowMap.enabled = true; bild.shadowMap.autoUpdate = false;
const szene = new T.Scene(), kamera = new T.PerspectiveCamera(50, 1, .1, 400), himmel = himmelBauen(); szene.add(himmel);
const sonne = new T.DirectionalLight('#fff1d6', 2.7), umgebung = new T.HemisphereLight('#dcefff', '#8f9a6a', 1.55); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); Object.assign(sonne.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sonne.shadow.bias = -.0008; sonne.shadow.normalBias = .04; szene.add(sonne, sonne.target, umgebung);
const groesse = () => { bild.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); }; addEventListener('resize', groesse); groesse();
tafel.hidden = false; tafel.className = 'mitte'; tafel.innerHTML = `<h1>${TITEL.name}</h1><p>Der Planet wird gebaut …</p>`;
await new Promise(r => setTimeout(r, 30));
let welt; try { await modelleLaden(); welt = weltBauen(); szene.add(welt.welt); } catch (f) { console.error(f); tafel.innerHTML = '<h2>Das Laden hat nicht geklappt</h2><p>Ladet die Seite neu. Auf dem eigenen Computer startet ihr das Spiel über „start.cmd“.</p>'; throw f; }

/* ---------- Figuren ---------- */
const q0 = new T.Quaternion(), m0 = new T.Matrix4(), rechts = V();
const tangente = (v, o) => v.addScaledVector(o, -v.dot(o)).normalize();
let ich, imBoot = false;
function ausrichten(f, dt = 9) { rechts.crossVectors(f.d, f.vor).normalize(); m0.makeBasis(rechts, f.d, f.vor); q0.setFromRotationMatrix(m0); if (f === ich && imBoot && boot) { f.quaternion.copy(boot.quaternion); f.position.copy(boot.position); return; } f.quaternion.slerp(q0, Math.min(1, dt * 10)); f.position.copy(f.d).multiplyScalar(R + boden(f.d) + (f.lift ?? 0)); }
function hinstellen(f, x, z, nachX, nachZ) { f.d = richtung(x, z); f.vor = tangente(richtung(nachX, nachZ).sub(f.d), f.d); ausrichten(f); if (!f.parent) szene.add(f); const o = hindernisse.find(o => o.f === f); if (o) o.d = f.d; return f; }
const setzen = (f, d, v) => { f.d = d; f.vor = v; ausrichten(f); const o = hindernisse.find(o => o.f === f); if (o) o.d = d; };
const drehenZu = (f, d) => { f.vor = tangente(d.clone().sub(f.d), f.d); };
const HEIM = { mia: [-7, -3.7, -4, 1], karl: [-9.3, -4.3, -4, 1], jette: [.3, 6.4, 3, 6], hinnerk: [10.3, 3.2, 6, 3], malik: [5.4, -2.6, 3, -3], martina: [8.6, -7.4, 6, -4], markus: [-13.1, -1.5, -10, 0], ronja: [6.4, 9.7, 4, 6], fiete: [2.2, -13.1, 2.4, -9], alma: [-9.4, 9.3, -6, 6], enno: [-2.2, -10.8, -3, -6] };
/** Wer bei welchem Problem woanders steht */
const STEHT = { schulweg: { fiete: [20.2, -2.2, 18, 3], martina: [16.9, 2.5, 17, -2], ronja: [22.9, 1.7, 21, -2] }, muellberg: { malik: [20.1, 1.5, 22, 1], markus: [24.2, 2.9, 22, 1], hinnerk: [24, 4.9, 23, 0] }, nacht: { markus: [8.4, -4.6, 9, -9], enno: [11.6, -4.4, 9, -9], karl: [7.9, 2.6, 3, 2] } };
const leute = {}; for (const [k, p] of Object.entries(HEIM)) { leute[k] = hinstellen(new Mensch(k), ...p); hindernisse.push({ d: leute[k].d, r: .35, f: leute[k] }); }
leute.hirsch = hinstellen(new Tier('hirsch'), -1.2, -6.2, 2, -6); hindernisse.push({ d: leute.hirsch.d, r: .5, f: leute.hirsch });
const REDET = { Mia: 'mia', 'Opa Karl': 'karl', Markus: 'markus', Martina: 'martina', Ronja: 'ronja', Fiete: 'fiete' };
/** Genug Abstand zu Bäumen und Häusern, damit kein Tier darin steckt */
const LANG = { kuh: 1.15, milchkuh: 1.15, pferd: 1.15, zebra: 1.05, esel: .95, wolf: .7 }, tierPlatz = (d, a, f) => begehbar(d) && !hindernisse.some(o => o.f !== f && o.weg !== true && o.d.distanceTo(d) * R < o.r + (o.f ? .2 : .6) + (LANG[a] ?? .6));
const herde = [['kuh', 15, -4], ['kuh', 12.6, -5.4], ['reh', -3.4, -7.6], ['reh', -15, 3], ['fuchs', -6, 13.2], ['esel', 7.6, -3.4], ['milchkuh', -31, 1.5], ['reh', -38, -2], ['reh', 24, 2.5], ['esel', 31, -1], ['pferd', 25.5, -.5], ['pferd', -35, 1.2], ['wolf', 40, 1], ['milchkuh', 14.4, -7.4], ['schaf', -1.6, 13.4], ['schaf', -3.4, 14.6], ['schaf', 5.6, -12.6], ['schwein', 10.6, 9.4], ['schwein', 12, 8.8], ['zebra', -40.5, .8], ['zebra', -42.5, -1.6]].map(([a, x, z], i) => { let ort = [x, z]; for (let k = 0; k < 160 && !tierPlatz(richtung(...ort), a); k++) ort = [x + Math.cos(k * 2.4) * .22 * Math.sqrt(k), z + Math.sin(k * 2.4) * .22 * Math.sqrt(k)]; const t = hinstellen(new Tier(a), ...ort, ort[0] + Math.sin(i * 2), ort[1] + Math.cos(i * 2)); t.art = a; if (t.spiele.Eating && i % 2 === 0) t.pose = 'Eating'; hindernisse.push({ d: t.d, r: a === 'kuh' || a === 'milchkuh' ? .9 : a === 'pferd' ? .7 : .45, f: t }); return t; });
const fuchs = herde[4];
// Lachse springen im Fluss, ein Steg führt zum Tauchen.
for (const f of welt.fische) { f.geometry = new T.BufferGeometry(); const l = new Tier('lachs'); l.scale.setScalar(1.25); f.add(l); f.lachs = l; }
const STEG = [-3.4, 18.3], wasser = ohne.includes('riff') ? null : wasserwelt(welt); if (!ohne.includes('riff')) { const s = steg(), d = richtung(...STEG), v = tangente(richtung(-3.8, 21).sub(d), d); s.position.copy(d).multiplyScalar(R - .1); s.quaternion.setFromRotationMatrix(m0.makeBasis(V().crossVectors(d, v), d, v)); welt.gebaut.add(s); stege.push({ d, v, s: V().crossVectors(d, v), l: 2.6, h: .44 }); }
const wer = k => { const alt = ich; ich = new Mensch(k, stand.look); if (alt) { alt.weg(); szene.remove(alt); ich.d = alt.d; ich.vor = alt.vor; ausrichten(ich); szene.add(ich); } else hinstellen(ich, ...ORT.start, ...ORT.fernrohr); }; wer('kindA');

/* ---------- Leben auf dem Planeten ---------- */
const kleine = kleintiere(welt.gebaut, welt.meer); let tierPause = 0, fundZeit = 0;
/** Wer den Kindern begegnet, schaut her und winkt einmal. */
function gruessen() { for (const k in HEIM) { const f = leute[k], w = f.d.distanceTo(ich.d) * R; if (w > 8) f.gegruesst = false; else if (w < 3.6 && !f.gegruesst && !f.pose) { f.gegruesst = true; drehenZu(f, ich.d); f.pose = 'Waving'; warte(1.9).then(() => { if (f.pose === 'Waving') f.pose = ''; }); } } }
/** Rehe, Pferde und Esel ziehen langsam umher und bleiben in der Nähe ihres Platzes. Die braunen Kühe grasen nur, für sie gibt es keine Gehbewegung. */
function weiden(dt) {
  for (const t of herde) { if (t === fuchs && begleiter || !t.spiele.Walk) continue; if (!frei) { t.tempo = 0; t.nach = null; continue; } t.heim ??= t.d.clone(); t.wann ??= uhr + Math.random() * 9;
    if (t.nach) { const v = tangente(t.nach.clone().sub(t.d), t.d), n = t.d.clone().addScaledVector(v, .55 * dt / R).normalize(); if (n.distanceTo(t.nach) * R < .12 || n.distanceTo(ich.d) * R < 1.3) { t.nach = null; t.tempo = 0; t.pose = Math.random() < .6 && t.spiele.Eating ? 'Eating' : ''; t.wann = uhr + 5 + Math.random() * 9; } else { t.d.copy(n); t.vor.lerp(v, Math.min(1, dt * 3)); tangente(t.vor, t.d); } continue; }
    if (uhr < t.wann) continue; t.wann = uhr + 3; const [x, z] = karte(t.heim), a = Math.random() * 6.28, ziel = richtung(x + Math.cos(a) * 1.7, z + Math.sin(a) * 1.7), v = V(); let ok = true;
    for (let i = 1; i < 9 && ok; i++) { v.copy(t.d).lerp(ziel, i / 8).normalize(); ok = tierPlatz(v, t.art, t); } if (ok) { t.nach = ziel; t.pose = ''; t.tempo = .6; } }
}
/** Kleine Karte am Rand. Das Spiel läuft dabei weiter. */
function fund(kopf, satz, taste, s = 8, dazu = '', bild = '') { const f = $('fund'); f.replaceChildren(...(bild ? [bildchen(bild)] : []), el('b', '', kopf), el('p', '', satz), ...(dazu ? [el('p', 'klein', dazu)] : []), ...(taste ? [knopf(...taste)] : [])); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; f.hidden = false; fundZeit = uhr + s; }
/** Kleine Tiere: Wer nahe genug herankommt, entdeckt sie. */
function entdecken() {
  if (uhr < tierPause) return; const t = kleine.find(t => !stand.tiere.includes(t.art) && t.d.distanceTo(ich.d) * R < t.weit && !(t.nass && t.art === 'wal' && t.o.children[0].position.y < -.7)); if (!t) return;
  tierPause = uhr + 3; stand.tiere.push(t.art); sichern(); jubel(t.d, 24); const [name, satz] = TIERE.arten[t.art], n = stand.tiere.length;
  fund(TIERE.neu(name, n, kleine.length), satz, [TIERE.benennen, () => { sperren(); taufen(t.art, name, satz).then(loslassen); }], n === kleine.length ? 14 : 8, n === kleine.length ? TIERE.alle : n === 1 ? TIERE.spaeter : '', TIERE.bild[t.art]);
}
/** 1. Mose 2: Der Mensch gibt den Tieren Namen. Wer möchte, tut das hier auch. */
const taufen = (k, kopf, satz) => new Promise(r => { const f = el('input', 'namensfeld'); f.maxLength = 14; f.autocomplete = 'off'; f.setAttribute('aria-label', TIERE.taufe); f.placeholder = TIERE.platz; const ab = () => { const n = f.value.trim(); if (n) stand.namen[k] = n; sichern(); r(); }; f.onkeydown = e => { if (e.key === 'Enter') ab(); }; const z = el('label', 'taufe', TIERE.taufe); z.append(f); zeige('', el('div', 'name', kopf), el('p', '', satz), z, el('p', 'klein', TIERE.hinweis), reihe(knopf('Weiter', ab, 'haupt'))); });
const nenne = (k, art) => stand.namen[k] ? `${stand.namen[k]} (${art})` : art;
/** Bekannte Tiere mit Namen werden beim Wiedersehen begrüßt. */
function wiedersehen() { for (const t of kleine) { const w = t.d.distanceTo(ich.d) * R; if (w > t.weit + 4) t.begruesst = false; else if (w < t.weit + .3 && !t.begruesst && stand.namen[t.art]) { t.begruesst = true; if (uhr > tierPause + 3) melde(TIERE.wieder(stand.namen[t.art]), 2.2); } } }
/** Bunte Blütenblätter zum Feiern */
const BLATT = 90, blatt = new T.InstancedMesh(new T.PlaneGeometry(.13, .09), new T.MeshBasicMaterial({ side: T.DoubleSide }), BLATT), blaetter = []; blatt.frustumCulled = false; blatt.count = 0; szene.add(blatt); for (let i = 0; i < BLATT; i++) blatt.setColorAt(i, new T.Color(['#f4b8cc', '#ffd23f', '#7cc255', '#5bb0e8', '#f08a3c', '#fffaf0'][i % 6]));
function jubel(d, n = 70) { const o = d.clone(), a = tangente(V(.3, .2, 1), o), b = V().crossVectors(o, a); blaetter.length = 0; for (let i = 0; i < Math.min(n, BLATT); i++) { const w = i * 2.4, l = .4 + Math.random() * 1.7; blaetter.push({ ab: uhr + Math.random() * .35, p: auf(o, .6), v: a.clone().multiplyScalar(Math.cos(w) * l).addScaledVector(b, Math.sin(w) * l).addScaledVector(o, 3.4 + Math.random() * 2.2), o, r: Math.random() * 6 }); } }
const bm = new T.Matrix4(), bq = new T.Quaternion(), be = new T.Euler(), bp = V(), eins1 = V(1, 1, 1), null1 = V(0, 0, 0);
function blaetterSchritt() { blatt.count = blaetter.length; if (!blaetter.length) return; let da = false; blaetter.forEach((b, i) => { const t = uhr - b.ab, lebt = t > 0 && t < 3.6; if (t < 3.6) da = true; const fall = 3.1 * t * t; bp.copy(b.p).addScaledVector(b.v, Math.max(0, 1 - Math.exp(-t * 1.6)) / 1.1).addScaledVector(b.o, -Math.min(fall * .16, 1.9)); blatt.setMatrixAt(i, bm.compose(bp, bq.setFromEuler(be.set(b.r + t * 4, t * 3 + i, t * 2)), lebt ? eins1 : null1)); }); blatt.instanceMatrix.needsUpdate = true; if (!da) blaetter.length = 0; }

function aufstellen() { const p = problem(), l = { ...HEIM, ...(stand.begonnen && STEHT[p]) }; for (const k in l) hinstellen(leute[k], ...l[k]); if (['ruhe', 'frei'].includes(phase()) || stand.ruhe && p !== 'nacht') karlZurBank(); }

/* ---------- Zeichen: Marken über Zielen, Pfeil am Boden ---------- */
const gelb = new T.MeshBasicMaterial({ color: '#ffd23f' }), blau = new T.MeshBasicMaterial({ color: '#4fb3ff' }), marken = {};
const marke = b => { const m = new T.Mesh(new T.OctahedronGeometry(.17, 0), b ? blau : gelb); m.scale.y = 1.5; m.visible = false; szene.add(m); return m; };
const pfeil = new T.Mesh(new T.ShapeGeometry(new T.Shape([[0, .34], [.26, -.08], [.09, -.08], [.09, -.3], [-.09, -.3], [-.09, -.08], [-.26, -.08]].map(p => new T.Vector2(...p)))).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', side: T.DoubleSide })); szene.add(pfeil);
const punkt = new T.Mesh(new T.RingGeometry(.2, .28, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .8, side: T.DoubleSide, depthTest: false })); punkt.visible = false; szene.add(punkt);
const STELLE = { fernrohr: () => ({ d: richtung(ORT.fernrohr[0] + .9 / STRECK, ORT.fernrohr[1] + 1.2 / STRECK), h: 1.7 }), zeitweg: () => ({ d: leute.markus.d, h: 1.45 }), garten: () => ({ d: leute.martina.d, h: 1.45 }), theater: () => ({ d: leute.ronja.d, h: 1.45 }), spiegel: () => ({ d: leute.fiete.d, h: 1.4 }) };
function ziele() {
  if (lehre && !lehre.aufgabe) return lehre.ziel ? [lehre.ziel] : []; if (lehre) return zieleAlle().filter(t => !t.bonus); return zieleAlle();
}
function zieleAlle() {
  if (imBoot) { const h = hafenBei(ich.d); return [...(h || ufer(ich.d, 5) ? [{ id: 'land', d: ich.d, h: 99, nah: 1, knopf: h ? BOOT.steg : BOOT.aus, tun: aussteigen, bonus: true }] : []), ...Object.entries(wasser.inseln).filter(([k, i]) => !stand.inselDa.includes(k) && gleichesMeer(i.d)).map(([k, i]) => ({ id: 'insel' + k, d: i.d, h: 6.2, nah: -9, bonus: true, zeigt: true, tun: () => {} }))]; }
  const p = phase(), l = [], ort = (k, bonus) => l.push({ id: k + (bonus ? '+' : ''), nah: 1.9, knopf: STATIONEN[k].knopf, tun: () => besuch(k), bonus, ...STELLE[k]() });
  if (p === 'staunen') offen().forEach(k => ort(k)); if (p === 'frei') orte.forEach(k => ort(k, true));
  if (p === 'stimmen') { const s = RAT[problem()].stimmen; for (const k in s) if (!stand.gehoert.includes(k)) l.push({ id: k, d: leute[k].d, h: leute[k].hoehe + .35, knopf: s[k].knopf, nah: k === 'hirsch' ? 2.4 : 1.8, tun: () => stimme(K, problem(), k) }); }
  if (p === 'rat') l.push({ id: 'rat', d: richtung(...ORT.rat), h: 1.6, knopf: 'Den Rat eröffnen', nah: 2.9, tun: () => rat(K, problem()) });
  if (['waehlen', 'ruhe', 'frei'].includes(p) && uebrig().length && !offen().length) l.push({ id: 'mehr', d: richtung(...ORT.rat), h: 1.6, knopf: RAT.waehlen.knopf, nah: 2.9, bonus: p !== 'waehlen', tun: async () => { sperren(); const k = await waehle(p !== 'waehlen'); if (k) await beginne(k); loslassen(); } });
  if (p === 'ruhe') l.push({ id: 'ruhe', d: richtung(...ORT.bank), h: 1.5, knopf: RUHE.knopf, nah: 2.1, tun: ruhe });
  if (!ohne.includes('riff') && stand.prolog) l.push({ id: 'riff', d: richtung(STEG[0] + .1, STEG[1] - .9), h: 2.3, knopf: RIFF.knopf, nah: 1.9, bonus: true, tun: () => tauchen(K) });
  if (boot?.visible && bootD && stand.prolog) l.push({ id: 'boot', d: bootD, h: 1.9, knopf: BOOT.ein, nah: 5.6, bonus: true, tun: () => einsteigen() });
  if (wasser && stand.prolog) { for (const h of wasser.haefen) if (h.d.distanceTo(ich.d) * R < 30 && !(boot?.visible && bootD?.distanceTo(h.liege) * R < 3.4)) l.push({ id: 'hafen' + h.nr, d: h.ende, h: 1.9, knopf: BOOT.ein, nah: 3.2, bonus: true, tun: () => einsteigen(h) });
    if (wasser.versteck.distanceTo(ich.d) * R < 24) l.push({ id: 'vogelinsel', d: wasser.versteck, h: 2.4, knopf: INSELN.vogel.knopf, nah: 2.3, bonus: true, tun: () => vogelinsel(K, wasser) }); if (wasser.tafel && wasser.tafel.distanceTo(ich.d) * R < 24) l.push({ id: 'bauinsel', d: wasser.tafel, h: 2.1, knopf: INSELN.bau.knopf, nah: 2.2, bonus: true, tun: () => bautafel(K) }); }
  if (!ohne.includes('labor')) l.push({ id: 'labor', d: richtung(...ORT.labor), h: 3.9, knopf: LABOR.knopf, nah: 3, bonus: true, tun: () => labor(K) }); return l;
}

/* ---------- Zeit, die auch im Test von Hand läuft ---------- */
let uhr = 0; const wecker = [], laeufer = [], warte = s => new Promise(r => wecker.push([uhr + s, r]));
/** Ruft f(0…1) über s Sekunden auf. */
const tween = (s, f) => new Promise(r => laeufer.push({ von: uhr, s, f, r }));

/* ---------- Kamera ---------- */
let lehre = null, gezogen = 0; const kam = { vor: tangente(richtung(...ORT.fernrohr).sub(ich.d), ich.d.clone()), neig: .5, dist: 6.6, fest: null, p: V(), l: V(), o: V(0, 1, 0), fov: 50, neu: true };
const ueberBoden = (p, x = .5) => { const n = p.clone().normalize(), m = R + Math.max(0, boden(n)) + x; if (p.length() < m) p.setLength(m); return p; };
function kameraSchritt(dt) {
  let p, l, o, fov = 50, k = 5; kam.ohneMich = kam.baeume = false; if (kam.fest) ({ p, l, o, fov = 50, k = 2.6, ohneMich: kam.ohneMich = false, baeume: kam.baeume = false } = typeof kam.fest === 'function' ? kam.fest() : kam.fest);
  else { tangente(kam.vor, ich.d); o = ich.d; if (faehrt()) fov += schwung * .55; l = ich.d.clone().multiplyScalar(R + (imBoot ? .1 : boden(ich.d)) + 1.05); if (beet.offen) l.addScaledVector(kam.vor, -.24 * kam.dist); p = ueberBoden(l.clone().addScaledVector(kam.vor, -Math.cos(kam.neig) * kam.dist).addScaledVector(o, Math.sin(kam.neig) * kam.dist)); k = 7; }
  const a = kam.neu ? 1 : 1 - Math.exp(-dt * k); kam.neu = false; kam.p.lerp(p, a); kam.l.lerp(l, a); kam.o.lerp(o, a).normalize(); kam.fov += (fov - kam.fov) * a;
  kamera.position.copy(kam.p); kamera.up.copy(kam.o); kamera.lookAt(kam.l); if (Math.abs(kamera.fov - kam.fov) > .01) { kamera.fov = kam.fov; kamera.updateProjectionMatrix(); }
}
const auf = (d, h) => d.clone().multiplyScalar(R + (imBoot ? Math.max(0, boden(d)) : boden(d)) + h);
/** Nahaufnahme: schaut eine Figur von vorn an. Das Gesicht bleibt über der Tafel. */
function nah(f, weit = 3.4) { const h = f.hoehe, s = V().crossVectors(f.d, f.vor).normalize(); let q = .3;
  // Seite suchen, von der aus nichts im Bild steht
  const frei3 = x => [.35, .55, .75, .95].every(t => { const n = f.d.clone().addScaledVector(f.vor, weit * t / R).addScaledVector(s, weit * x * t / R).normalize(); return !hindernisse.some(o => o.f !== f && o.f !== ich && o.d.distanceTo(n) * R < o.r + .2); }); suche: for (const w of [weit, weit * .78]) for (const x of [.3, -.3, .6, -.6, .9, -.9, 0]) { weit = w; if (frei3(x)) { q = x; break suche; } }
  const p = ueberBoden(auf(f.d, h * .8 + .35).addScaledVector(f.vor, weit).addScaledVector(s, weit * q)); return { p, l: auf(f.d, h * .8 - weit * .2), o: f.d, fov: 45, ohneMich: f !== ich }; }

/* ---------- Laufen ---------- */
const pad = steuerpad(); pad.daumen($('tun')); pad.daumen($('rad'));
let schlupf = 1, umweg = 0, halte = 0, weg = [], danach = null, frei = false, steckt = 0; const tasten = new Set(), achse = V(), probe = V();
const geht = d => imBoot ? fahrbar(d) : begehbar(d) && !hindernisse.some(o => o.weg !== true && o.d.distanceTo(d) * R < o.r * schlupf + (schlupf < 1 ? 0 : .24) && o.d.distanceTo(d) < o.d.distanceTo(ich.d));
/** Sucht auf einem Raster (halbe Meter) den kürzesten Weg um Wasser, Häuser und Bäume. Ganz im Süden geht es geradeaus. */
const SCHRITT = .32, MITTE = 110, BREIT = MITTE * 2 + 1;
let versuche = 0;
/** Liegt das Ziel in einem Hindernis oder im Wasser, gilt der nächste freie Platz davor. */
function freiesZiel(d) {
  const gut = v => begehbar(v) && !hindernisse.some(o => o.weg !== true && o.d.distanceTo(v) * R < o.r + .32); if (gut(d) || d.y < -.2) return d;
  const a = tangente(V(.31, .2, 1), d), b = V().crossVectors(d, a); for (let r = .25; r < 4; r += .25) { let best = null, w = 1e9; for (let i = 0; i < 16; i++) { const g = i * Math.PI / 8, v = d.clone().addScaledVector(a, Math.cos(g) * r / R).addScaledVector(b, Math.sin(g) * r / R).normalize(), l = v.distanceTo(ich.d); if (l < w && gut(v)) { best = v; w = l; } } if (best) return best; } return d;
}
let naeher = 1e9, seitNaeher = 0;
function gehe(d, neu = true) { if (imBoot) { weg = [d]; naeher = 1e9; seitNaeher = steckt = halte = 0; schlupf = 1; if (neu) versuche = 0; return; } d = freiesZiel(d); naeher = 1e9; seitNaeher = 0; if (neu) versuche = 0; for (schlupf of [1, .5, .1]) if (suche(d)) return; } // Ist alles zugestellt, darf man sich zwischen den Dingen durchquetschen.
function suche(d) {
  danach = null; weg = [d]; steckt = halte = 0; if (d.y < -.2 || ich.d.y < -.2) return true;
  const ort = i => richtung((i % BREIT - MITTE) * SCHRITT, ((i / BREIT | 0) - MITTE) * SCHRITT), feld = v => { const [x, z] = karte(v); return Math.round(x / SCHRITT) + MITTE + (Math.round(z / SCHRITT) + MITTE) * BREIT; };
  const merk = new Map(), offenFuer = v => begehbar(v) && !hindernisse.some(o => o.weg !== true && o.d.distanceTo(v) * R < o.r * schlupf + (schlupf < 1 ? .05 : .3)), frei1 = i => { if (!merk.has(i)) merk.set(i, offenFuer(ort(i))); return merk.get(i); };
  const gerade = (a, b) => { const n = Math.ceil(a.distanceTo(b) * R / .25), v = V(); for (let i = 1; i < n; i++) if (!offenFuer(v.copy(a).lerp(b, i / n).normalize())) return false; return true; };
  if (gerade(ich.d, d)) return true;
  const start = feld(ich.d), ende = feld(d), ex = ende % BREIT, ez = ende / BREIT | 0, fern = i => Math.hypot(i % BREIT - ex, (i / BREIT | 0) - ez), kosten = new Map([[start, 0]]), her = new Map(), fertig = new Set(), rand = [[fern(start), start]]; let best = start;
  while (rand.length) {
    let k = 0; for (let i = 1; i < rand.length; i++) if (rand[i][0] < rand[k][0]) k = i; const [, i] = rand[k]; rand[k] = rand[rand.length - 1]; rand.pop(); if (fertig.has(i)) continue; fertig.add(i); if (fern(i) < fern(best)) best = i; if (i === ende) break; const x = i % BREIT, z = i / BREIT | 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const nx = x + a, nz = z + b, n = nx + nz * BREIT; if (!a && !b || nx < 0 || nz < 0 || nx >= BREIT || nz >= BREIT || fertig.has(n) || !frei1(n) || a && b && !(frei1(x + a + z * BREIT) && frei1(x + nz * BREIT))) continue; const c = kosten.get(i) + Math.hypot(a, b); if (c < (kosten.get(n) ?? 1e9)) { kosten.set(n, c); her.set(n, i); rand.push([c + fern(n), n]); } }
  }
  const p = []; for (let i = best; i !== start && i != null; i = her.get(i)) p.unshift(ort(i)); const da = fern(best) * SCHRITT < 2.6; if (da) p.push(d); if (!da && schlupf > .1 && begehbar(d)) return false; if (!p.length) { weg = []; return true; }
  weg = []; let von = ich.d; for (let i = 0; i < p.length;) { let w = i; for (let n = Math.min(p.length - 1, i + 24); n > i; n--) if (gerade(von, p[n])) { w = n; break; } weg.push(von = p[w]); i = w + 1; }
  return true;
}
/* ---------- Fahrrad ---------- */
let radSchau = false, radelt = false, rad = null, schwung = 0; const radVor = V(), radFrei = () => stand.prolog && !kleider.rest(RAD.ab);
/** Das gewählte Fahrrad, sonst das aus Fundstücken */
const radArt = () => { const r = stand.look.rad; return r && !kleider.rest(KISTE.faecher.rad.dinge[r]?.[2] ?? RAD.ab) ? r : 'fund'; };
function radeln(an) { radelt = an && radFrei(); if (radelt && !stand.geradelt) { stand.geradelt = true; sichern(); } radKnopf(); }
function radKnopf() { const b = $('rad'); b.hidden = !radFrei(); b.disabled = imBoot; b.classList.toggle('neu', !stand.geradelt); b.setAttribute('aria-pressed', radelt); b.querySelector('.wort').textContent = radelt ? RAD.ab1 : RAD.auf; }
/* ---------- Boot ---------- */
let boot = null, bootD = null, springen = null; const bootVor = V();
/** Freier Platz am Ufer in der Nähe */
function ufer(d, weit = 5.5, hoch = 0) { const a = tangente(V(.31, .2, 1), d), b = V().crossVectors(d, a); for (let r = .8; r < weit; r += .4) for (let i = 0; i < 20; i++) { const v = d.clone().addScaledVector(a, Math.cos(i * .314) * r / R).addScaledVector(b, Math.sin(i * .314) * r / R).normalize(); if (begehbar(v) && boden(v) > hoch && !hindernisse.some(o => o.weg !== true && o.d.distanceTo(v) * R < o.r + .3)) return v; } return null; }
function bootStellen() { if (ohne.includes('riff')) return; if (!boot) { boot = ruderboot(); welt.gebaut.add(boot); springen = springer(szene, gross => { const k = gross ? 'wal' : 'delfin'; if (stand.springer?.includes(k)) return; (stand.springer ??= []).push(k); sichern(); fund(...BOOT[k], null, 9, '', gross ? 'Wal' : 'Delfin'); }); }
  imBoot = false; ich.faehrt = null; const s = stand.boot && richtung(...stand.boot); bootD = s && fahrbar(s) && ufer(s) ? s : null;
  if (!bootD) { boot.visible = false; return; } boot.visible = true; bootVor.copy(tangente(bootD.clone().sub(ufer(bootD)), bootD)); }
/** Es gibt zwei Meere, vorn und hinten. Der Fluss gehört zum vorderen. */
const gleichesMeer = d => (ich.d.z > 0 || flussAbstand(ich.d) < 6) === d.z > 0;
/** Liegt ein Steg in Reichweite? */
const hafenBei = d => wasser?.haefen.find(h => h.liege.distanceTo(d) * R < 5);
let bootTempo = 0; const brueckenOrt = richtung(...ORT.bruecke);
function einsteigen(h = null) { if (h) { bootD = h.liege.clone(); bootVor.copy(h.vor); h.leer = true; boot.visible = true; } imBoot = true; bootTempo = 0; if (begleiter) fuchs.visible = false; if (freund) freund.visible = false; weg = []; danach = null; ich.d.copy(bootD); ich.vor.copy(bootVor); kam.vor.copy(bootVor); if (h) kam.vor.copy(tangente(h.v.clone(), ich.d)); kam.neu = true; radKnopf(); zielText(); }
function aussteigen() { const h = hafenBei(ich.d), v = h ? h.ende.clone() : ufer(ich.d, 7, .42) ?? ufer(ich.d); if (!v) return; imBoot = false; if (begleiter) fuchs.visible = true;
  if (h) { h.leer = false; bootD = null; boot.visible = false; stand.boot = null; } else { bootD = ich.d.clone(); bootVor.copy(ich.vor); stand.boot = karte(bootD).map(w => Math.round(w * 100) / 100); } sichern(); ich.vor.copy(tangente(h ? h.v.clone().negate() : v.clone().sub(ich.d), v)); kam.vor.copy(ich.vor); ich.d.copy(v); ich.faehrt = null; ich.tempo = 0; weg = []; kam.neu = true; radKnopf(); zielText(); ankommen(); }
/** Zum ersten Mal auf einer Insel? Dann gibt es eine kleine Karte. */
function ankommen() { for (const [k, i] of Object.entries(wasser.inseln)) if (i.d.distanceTo(ich.d) * R < i.g + 5 && !stand.inselDa.includes(k)) { stand.inselDa.push(k); sichern(); jubel(ich.d, 40); fund(...INSELN[k].da, null, 9); } }
function bootSchritt(dt) { wasser?.schritt(uhr, dt, ich.d, imBoot, bootD); welt.setzeBruecke(imBoot && ich.d.distanceTo(brueckenOrt) * R < 7.5); if (!boot?.visible) { springen?.schritt(dt, false, ich.d, kam.vor); return; } if (imBoot) { ich.faehrt = boot; bootD.copy(ich.d); } const k = imBoot ? radVor.cross(ich.vor).dot(ich.d) / Math.max(dt, .001) : 0; if (imBoot) { radVor.copy(ich.vor); bootVor.copy(ich.vor); } boot.schritt(dt, imBoot && rudert ? ich.tempo : 0, k); boot.liegen(bootD, bootVor, uhr); springen.schritt(dt, imBoot && frei && !beet.offen && !fundZeit, ich.d, kam.vor); }
const faehrt = () => !imBoot && radelt && frei && !beet.offen && !ich.lift;
/** Beim Reden und Rätseln steht das Rad neben der Figur, beim Gärtnern ist es weg. */
function radSchritt(dt) {
  if (imBoot) { if (rad) rad.visible = false; schwung = 0; return; }
  if (!radelt && !radSchau) { if (ich.faehrt) ich.faehrt = null; if (rad) rad.visible = false; schwung = 0; return; }
  if (rad && rad.art !== radArt()) { rad.removeFromParent(); rad = null; } if (!rad) { rad = fahrrad(radArt()); rad.art = radArt(); } if (rad.parent !== ich.innen) ich.innen.add(rad); const f = faehrt(); rad.visible = f || radSchau || !beet.offen && !ich.lift && ich.tempo < .1 && ich.pose !== 'sit'; if (!f || ich.tempo < .1) schwung = Math.min(schwung, 3);
  const k = f ? radVor.cross(ich.vor).dot(ich.d) / Math.max(dt, .001) : 0; radVor.copy(ich.vor); rad[f ? 'fahren' : 'stehen'](); rad.schritt(dt, f ? ich.tempo : 0, ich.mass, k); ich.faehrt = f ? rad : null;
}
/** Das Boot dreht träge, wird langsam schneller und gleitet aus. */
let rudert = false;
function rudern(dt, w, kraft) {
  rudert = !!w; let soll = 0; if (w) { const g = Math.atan2(rechts.crossVectors(ich.vor, w).dot(ich.d), ich.vor.dot(w)); ich.vor.applyAxisAngle(ich.d, T.MathUtils.clamp(g, -1.7 * dt, 1.7 * dt)); tangente(ich.vor, ich.d); soll = 5.6 * kraft * (.3 + .7 * Math.max(0, Math.cos(g))); }
  bootTempo += (soll - bootTempo) * Math.min(1, dt * (w ? 1.2 : 1)); if (bootTempo < .12) { bootTempo = ich.tempo = 0; return; }
  for (const g of [0, .3, -.3, .6, -.6, 1, -1, 1.4, -1.4]) { achse.copy(ich.vor).applyAxisAngle(ich.d, g); probe.copy(ich.d).addScaledVector(achse, bootTempo * dt / R).normalize(); if (!fahrbar(probe)) continue; ich.d.copy(probe); if (g) { ich.vor.lerp(achse, Math.min(1, dt * 2.5)); bootTempo *= 1 - Math.min(.5, dt * Math.abs(g)); } tangente(ich.vor, ich.d); ich.tempo = bootTempo; return; }
  bootTempo = ich.tempo = 0;
}
function laufen(dt) {
  let w = null, kraft = 1; const v = V(), hand = tasten.size || pad.kraft > 0;
  if (frei && hand) { const r = V().crossVectors(kam.vor, ich.d); if (pad.kraft) { v.addScaledVector(kam.vor, pad.y).addScaledVector(r, pad.x); kraft = Math.max(.3, pad.kraft); } if (tasten.has('ArrowUp')) v.add(kam.vor); if (tasten.has('ArrowDown')) v.sub(kam.vor); if (tasten.has('ArrowRight')) v.add(r); if (tasten.has('ArrowLeft')) v.sub(r); if (v.lengthSq() > .0001) { weg = []; danach = null; schlupf = 1; w = v; } }
  else if (frei && weg.length) { const nahe = ich.d.distanceTo(weg[0]) * R; if (nahe < (weg.length > 1 ? .45 : radelt ? .4 : .15) || danach && ich.d.distanceTo(danach.d) * R < danach.nah - .1) { weg.shift(); naeher = 1e9; if (danach && (!weg.length || ich.d.distanceTo(danach.d) * R < danach.nah - .1)) { weg = []; const t = danach; danach = null; ich.tempo = 0; t.tun(); return; } } if (weg.length) w = v.copy(weg[0]).sub(ich.d); }
  if (imBoot) { if (w) tangente(w, ich.d); if (weg.length) { const l = ich.d.distanceTo(weg[0]) * R; if (l < naeher - .05) { naeher = l; seitNaeher = 0; } else seitNaeher += dt; if (l < 1.2 || seitNaeher > 3) { weg = []; w = null; } } rudern(dt, frei ? w : null, kraft); if (!w) punkt.visible = false; if (bootTempo > .4 && !zieht) { const z = tangente(ich.vor.clone(), ich.d); if (z.dot(kam.vor) > -.75) kam.vor.lerp(z, dt * .7); } tangente(kam.vor, ich.d); return; }
  if (!w) { if (frei) ich.tempo = 0; punkt.visible = false; return; }
  tangente(w, ich.d); if (faehrt()) schwung += (10.5 * kraft - schwung) * Math.min(1, dt * 2.6); const tempo = faehrt() ? schwung : 6.4 * kraft, s = tempo * dt / R; let ok = false;
  halte -= dt; const u = Math.sign(umweg) || 1, winkel = [.5, 1, 1.5, 2, 2.5].flatMap(g => [g * u]).concat([.5, 1, 1.5, 2, 2.5].map(g => -g * u)); // Ein begonnener Bogen wird kurz weitergelaufen, sonst bleibt man in Ecken hängen.
  for (const g of hand ? [0, .5, -.5, 1, -1] : halte > 0 ? [umweg, 0, ...winkel] : [0, ...winkel]) { achse.copy(w).applyAxisAngle(ich.d, g); probe.copy(ich.d).addScaledVector(achse, s).normalize(); if (geht(probe)) { ich.d.copy(probe); ich.vor.lerp(achse, Math.min(1, dt * 9)); tangente(ich.vor, ich.d); if (g && halte <= 0) { umweg = g; halte = .28; } steckt += g && !hand ? dt : -dt; ok = true; break; } }
  /* Kommt die Figur dem nächsten Wegpunkt nicht mehr näher, läuft sie im Kreis. Dann wird neu gesucht oder angehalten. */
  if (weg.length) { const l = ich.d.distanceTo(weg[0]) * R; if (l < naeher - .08) { naeher = l; seitNaeher = 0; } else seitNaeher += dt; }
  steckt = Math.max(0, steckt); if (!ok || steckt > 5 || seitNaeher > 1.6) { naeher = 1e9; seitNaeher = 0; const ziel = weg[weg.length - 1], t = danach; weg = []; danach = null; if (ziel && versuche++ < 2) { gehe(ziel, false); danach = t; } } /* Steht plötzlich jemand im Weg, wird neu gesucht. */ ich.tempo = ok ? tempo : 0;
  if (ok && !zieht) { const z = tangente(ich.vor.clone(), ich.d); if (z.dot(kam.vor) > -.75) kam.vor.lerp(z, dt * .9); tangente(kam.vor, ich.d); }
}
let zieht = null, ruhigTippen = null; const finger = new Map(), strahl = new T.Raycaster(), leinwand = $('bild');
leinwand.addEventListener('pointerdown', e => { finger.set(e.pointerId, [e.clientX, e.clientY]); leinwand.setPointerCapture(e.pointerId); zieht = { weit: finger.size > 1 ? 99 : 0 }; });
leinwand.addEventListener('pointermove', e => { const a = finger.get(e.pointerId); if (!a) return; if (finger.size === 2) { const b = [...finger].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), d1 = Math.hypot(e.clientX - b[0], e.clientY - b[1]); kam.dist = T.MathUtils.clamp(kam.dist * d0 / (d1 || 1), 4, 13); } else if (zieht) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; zieht.weit += Math.abs(dx) + Math.abs(dy); if (zieht.weit > 10 && frei) { gezogen += Math.abs(dx) + Math.abs(dy); kam.vor.applyAxisAngle(ich.d, -dx * .006); kam.neig = T.MathUtils.clamp(kam.neig + dy * .004, .12, 1.25); } } finger.set(e.pointerId, [e.clientX, e.clientY]); });
const los = e => { if (!finger.delete(e.pointerId)) return; if (e.type === 'pointerup' && zieht && zieht.weit <= 10 && !finger.size) tippen(e.clientX, e.clientY); if (!finger.size) zieht = null; };
leinwand.addEventListener('pointerup', los); leinwand.addEventListener('pointercancel', los);
leinwand.addEventListener('wheel', e => { kam.dist = T.MathUtils.clamp(kam.dist * (1 + e.deltaY * .001), 4, 13); }, { passive: true });
function tippen(x, y) {
  if (ruhigTippen) return ruhigTippen(x, y); if (!frei) return; const p = V();
  if (!beet.offen) for (const t of ziele()) { p.copy(auf(t.d, t.h * .55)); if (p.distanceTo(kamera.position) > 22) continue; const n = p.project(kamera); if (n.z < 1 && Math.hypot((n.x + 1) / 2 * innerWidth - x, (1 - n.y) / 2 * innerHeight - y) < 62) { if (ich.d.distanceTo(t.d) * R < t.nah) return t.tun(); gehe(t.d.clone()); danach = t; return; } }
  strahl.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), kamera); const [t] = strahl.intersectObjects([welt.gelaende, welt.wasser, ...welt.inselGruppe.children]); if (beet.offen && beet.klotzTipp(strahl, t?.distance ?? 1e9)) return; if (!t) return; const d = t.point.normalize(); if (beet.offen && beet.tipp(d)) return; gehe(d); punkt.visible = true; punkt.position.copy(auf(d, .08)); punkt.quaternion.setFromUnitVectors(V(0, 1, 0), d);
}
const TASTE = { w: 'ArrowUp', s: 'ArrowDown', a: 'ArrowLeft', d: 'ArrowRight' };
addEventListener('keydown', e => { if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = TASTE[e.key] ?? e.key; if (k.startsWith('Arrow') && frei) { tasten.add(k); e.preventDefault(); } if (e.key === 'Enter' && frei && !$('tun').hidden && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('tun').click(); } });
addEventListener('keyup', e => tasten.delete(TASTE[e.key] ?? e.key)); addEventListener('blur', () => tasten.clear());

/* ---------- Tafel ---------- */
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t != null) e.textContent = t; return e; };
function zeige(klasse, ...teile) { tafel.className = klasse; tafel.replaceChildren(...teile); tafel.hidden = false; tafel.scrollTop = 0; }
const knopf = (t, f, k = '') => { const b = el('button', k, t); b.onclick = f; return b; };
const reihe = (...b) => { const r = el('div', 'reihe rechts'); r.append(...b); return r; };
const fokus = () => tafel.querySelector('button.haupt')?.focus({ preventScroll: true });
const auftrag = t => { const p = el('p', 'auftrag'); p.append(el('b', '', 'Eure Aufgabe: '), t); return p; };
const mischen = l => { const a = [...l]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function sperren() { frei = false; weg = []; danach = null; tasten.clear(); pad.zeigen(false); ich.tempo = 0; for (const i of ['tun', 'ziel', 'knoepfe', 'meldung', 'fund']) $(i).hidden = true; punkt.visible = pfeil.visible = false; }
function loslassen() { tafel.hidden = true; kam.fest = null; frei = true; pad.zeigen(true); $('knoepfe').hidden = $('ziel').hidden = false; $('gaertnern').hidden = !kannGaertnern(); $('gaertnern').classList.toggle('neu', !stand.beetGeuebt); kleider.paket(); radKnopf(); $('labor').hidden = !stand.ruhe || ohne.includes('labor'); $('labor').classList.toggle('neu', !stand.laborNeu); zielText(); }
/** Gärtnern geht nach dem ersten geschafften Ort. */
const kannGaertnern = () => !ohne.includes('gestalten') && stand.prolog && (!orte.length || stand.alles || stand.fertig.length > 0);
function zielText() {
  const p = phase(), z = $('ziel'), s = p === 'stimmen' ? RAT[problem()] : null; z.replaceChildren(el('div', '', imBoot ? (l => !l.length ? BOOT.ziel2 : l.some(([, i]) => gleichesMeer(i.d)) ? BOOT.ziel : BOOT.ziel3)(Object.entries(wasser.inseln).filter(([k]) => !stand.inselDa.includes(k))) : p === 'staunen' ? `${ZIELE.staunen}: ${stand.fertig.filter(k => orte.includes(k)).length} von ${orte.length} Orten` : s ? `${s.ziel} ${ZIELE.stimmen} ${Object.entries(s.stimmen).filter(([k]) => !stand.gehoert.includes(k)).map(([, x]) => x.kurz).join(', ')}.` : ZIELE[p] ?? ''));
  const n = kleider.naechstes('muell'); z.append(el('div', 'klein', SAMMELN.stand(stand.muell.length, welt.streu.length)));
  if (n && stand.prolog) { const w = el('div', 'weg'), ab = kleider.vorher('muell'); for (let i = ab; i < n[2]; i++) w.append(el('i', i < stand.muell.length ? 'voll' : '')); { const p = el('span'); p.innerHTML = geschenkBild(26); w.append(p); } z.append(w); }
}
const sage = (name, text, weiter = 'Weiter') => new Promise(r => { zeige('', el('div', 'name', name), el('p', '', text), reihe(knopf(weiter, r, 'haupt'))); fokus(); });
async function gespraech(l) { for (const [n, t] of l) { const f = leute[REDET[n]]; if (f) { drehenZu(f, ich.d); kam.fest = nah(f); f.pose = 'Interact'; warte(.9).then(() => { f.pose = ''; }); } await sage(n, t); } }
/** Frage mit Antworten [Text, richtig?, Name, Reaktion]. Falsche Antworten führen zurück zur Frage. */
async function antworten(kopf, liste, aufg = false) { const l = mischen(liste); for (;;) { const i = await new Promise(r => { const w = el('div', 'wahl'); l.forEach(([t], i) => w.append(knopf(t, () => r(i)))); zeige('', aufg ? auftrag(kopf) : el('h2', '', kopf), w); }), [, gut, n, s] = l[i]; await sage(n, s, gut ? 'Weiter' : 'Noch einmal'); if (gut) return; } }
let meldeZeit = 0; function melde(t, s = 3) { $('meldung').textContent = t; $('meldung').hidden = false; meldeZeit = uhr + s; }

/* ---------- Ablauf ---------- */
async function besuch(k) {
  sperren(); await stationen[k](K, STATIONEN[k]); const neu = !stand.fertig.includes(k); if (neu) stand.fertig.push(k); sichern(); if (neu) { tafel.hidden = true; kam.fest = nah(ich, 4); kam.neu = true; ich.pose = 'Cheering'; jubel(ich.d); await warte(1.7); ich.pose = ''; } await merke(STATIONEN[k].name, STATIONEN[k].merksatz); kam.neu = true; await weiter(neu);
}
const merke = (name, satz) => new Promise(r => { zeige('', el('div', 'name', `Merksatz: ${name}`), el('p', 'merksatz', satz), el('p', 'klein', 'Der Satz steht jetzt in eurem Reisebuch.'), reihe(knopf('Weiter', r, 'haupt'))); fokus(); });
/** Schaut, was als Nächstes kommt, und gibt dann die Steuerung frei. */
async function weiter(neu = true) {
  if (stand.prolog && !offen().length && (problem() ? !stand.begonnen : !genug())) {
    sperren(); const p = problem(), erstes = uebrig().length === raete.length; if (erstes && !p && neu) await gespraech(RAT.uebergang); await beginne(p ?? (erstes ? raete[0] : await waehle()));
  } else if (phase() === 'ruhe' && neu) { sperren(); karlZurBank(); kam.fest = nah(leute.karl); kam.neu = true; await sage('Opa Karl', RAT.geschafft); await sage(...RUHE.einladung); kam.neu = true; }
  loslassen();
}
/** Die Kinder suchen sich das nächste Problem aus. */
const waehle = kannNein => new Promise(r => { kam.fest = titelflug(uhr); const w = el('div', 'wahl zwei'); uebrig().forEach(k => { const b = knopf(RAT[k].name, () => { r(k); }); b.append(el('small', '', RAT[k].kurz)); w.append(b); }); zeige('', el('h2', '', RAT.waehlen.frage), w, ...(kannNein ? [reihe(knopf(RAT.waehlen.spaeter, () => r(null)))] : [])); });
async function beginne(p) {
  stand.problem = p; stand.begonnen = true; stand.gehoert = []; stand.z = p === 'fluss' ? { muell: 1 } : {}; await jahr(RAT[p].zeit, () => { aufstellen(); aussehen(); }); sichern();
  kam.fest = RATBLICK[p]; kam.neu = true; tafel.hidden = true; await warte(1.3); await sage(...RAT[p].anfang); kam.neu = true;
}
const titelflug = s => () => { const w = (uhr - s) * .06 + .6; return { p: V(Math.sin(w) * 40, 30, Math.cos(w) * 40).multiplyScalar(STRECK), l: V(0, -3 * STRECK, 0), o: V(0, 1, 0), k: 5 }; };
const schwenk = (px, pz, hoch, lx, lz) => () => { const u = Math.sin(uhr * .12) * .8, d = richtung(px, pz + u); return { p: ueberBoden(auf(d, hoch * STRECK)), l: auf(richtung(lx, lz + u), -.5), o: d, fov: 50, k: 3 }; };
const RATBLICK = { fluss: schwenk(-2.4, 6.2, 3.4, 3.1, 2.6), wiese: () => ({ ...schwenk(-5.2, 7.2, 2.7, -9.4, 10.6)(), ohneMich: true }), wald: () => ({ ...schwenk(-6.6, -5.2, 4.2, -5.8, -11)(), baeume: true }), schulweg: () => ({ ...schwenk(17.6, -6.4, 3.3, 18, 1.6)(), ohneMich: true }), muellberg: () => ({ ...schwenk(23.6, -1.6, 2.6, 21.2, 3.4)(), ohneMich: true }), nacht: () => ({ ...schwenk(4.6, 3.1, 2.7, 11, 2.6)(), l: auf(richtung(11, 2.6), 1.5), ohneMich: true }) };
let nachtSoll = 0, abendSoll = 0, dunkel = 0, raffer = 0, rafft = 0;
/** Zeitraffer: Der Planet dreht sich, Tag und Nacht wechseln. */
async function jahr(text, tu, viele = 1) {
  tafel.hidden = true; const s = uhr, d0 = ich.d.clone(), a = V(.25, 1, .1).normalize(), o = V(0, 1, .35).normalize(); kam.fest = () => ({ p: d0.clone().applyAxisAngle(a, (Math.min(1, (uhr - s) / 8.4) - 1) * 2.1).multiplyScalar(58 * STRECK), l: V(), o, fov: 50, k: 3 });
  raffer = 1; rafft = uhr; stand.jahr += viele; himmelstext(text); await warte(4.2); tu(); await warte(4.2); himmelstext(''); raffer = 0; kam.neu = true;
}
function himmelstext(t) { const h = $('himmelstext'); if (t) h.textContent = t; h.classList.toggle('da', !!t); }
/** Überträgt den Spielstand auf den Planeten. */
function aussehen() {
  fahnen.zeigen(stand.fertig.includes('zeitweg') ? 7 : 0);
  const p = stand.begonnen ? problem() : null, z = stand.z, h = leute.hirsch, klar = p !== 'fluss' || z.muell < .15;
  welt.setzeMuell(p === 'fluss' ? z.muell : 0); welt.zaun.visible = p === 'fluss' && !!z.zaun; welt.schilder.visible = p === 'fluss' && !!z.schild;
  const fertig = k => stand.rate.includes(k), da = k => p === k, laeuft = z.laufen && z.sicher;
  welt.setzeSchulweg(da('schulweg') ? { autos: z.verbieten ? 0 : laeuft ? 2 : z.laufen ? 7 : z.bus ? 8 : 10, parkplatz: !!z.parkplatz, parker: !!z.parkplatz && !z.verbieten && !laeuft, bus: !!z.bus && !z.verbieten, raeder: z.laufen ? (z.sicher ? 8 : z.parkplatz ? 0 : 2) : z.verbieten && !z.parkplatz ? 4 : 0, zebra: !!z.sicher } : fertig('schulweg') ? { autos: 1, raeder: 8, zebra: true } : { autos: 3 });
  welt.setzeBerg(!da('muellberg') || z.dose && z.reste || z.graben ? 0 : z.dose ? .5 : z.reste ? .7 : z.trennen ? .85 : 1, { tonnen: da('muellberg') ? !!(z.trennen || z.eimer) : fertig('muellberg') && !da('schulweg'), tisch: da('muellberg') ? !!z.reste : fertig('muellberg') && !da('schulweg'), huegel: da('muellberg') && !!z.graben && !(z.dose && z.reste) });
  const n = da('nacht'), klarN = n && z.aus && z.sensor && !z.dunkel; welt.setzeLicht(n ? { lampen: z.dunkel ? 0 : z.sensor ? .34 : 1, fenster: !z.aus, wuermer: klarN || !!z.dunkel, sterne: klarN || !!z.dunkel, stark: z.kraftwerk ? 1.6 : klarN ? .6 : 1 } : {}); nachtSoll = n ? .95 : 0; himmel.userData.u.sterne.value = !n || klarN || z.dunkel ? 1 : 0;
  const gut = p !== 'wiese' || z.streifen && z.ohnegift; welt.setzeBluete(p === 'wiese' ? (gut ? 1 : z.streifen ? .85 : z.ohnegift ? .25 : .04) : 1, gut); if (p === 'wiese' && z.streifen && !gut) welt.setzeBluete(.85, false);
  if (p === 'wald') welt.setzeWald(false, z.erwachsen ? 1 : z.pflanzen ? .3 : 0); else welt.setzeWald(!stand.rate.includes('wald'), stand.rate.includes('wald') ? 1 : 0);
  if (p === 'wald' && !z.erwachsen) { hinstellen(h, -8.7, -9.6, -5, -11); h.pose = ''; } else if (klar && !(p === 'fluss' && z.zaun)) { hinstellen(h, -.45, -6, 2, -6); h.pose = 'Eating'; } else { hinstellen(h, z.zaun ? -1.7 : -1.2, -6.2, 2, -6); h.pose = ''; }
  welt.streu.forEach((s, i) => { s.m.visible = !stand.muell.includes(i); if (!s.m.visible) welt.erbluehen(i, true); else if (s.beet) s.beet.visible = false; }); bonusZeigen(); if (!imBoot) bootStellen();
}

/* ---------- Müll sammeln ---------- */
/** Begleiter: der Fuchs aus der Herde oder ein eigenes Tier */
let begleiter = false, freund = null, freundArt = '';
const werBegleitet = () => { const w = stand.look.tier; if (w && !kleider.rest(KISTE.faecher.tier.dinge[w]?.[2])) return w; return !kleider.rest(KISTE.faecher.tier.dinge.fuchs[2]) ? 'fuchs' : 'keiner'; };
function bonusZeigen() {
  const w = stand.prolog ? werBegleitet() : 'keiner'; begleiter = w === 'fuchs'; hindernisse.find(o => o.f === fuchs).weg = begleiter; welt.regenbogen.visible = stand.muell.length >= SAMMELN.bonus[2][0] && stand.prolog;
  const art = begleiter ? '' : w; if (art === freundArt) return; freundArt = art; if (freund) szene.remove(freund); freund = null; if (!art || art === 'keiner') return;
  if (['hase', 'ente'].includes(art)) { const o = einzeln(art); freund = new T.Group(); freund.add(o); freund.tempo = 0; if (art === 'ente') o.children.forEach((c, i) => { if (i) c.position.set((i % 2 - .5) * .12, 0, -.2 - i * .24); }); let t = 0; freund.schritt = dt => { t += dt; const geht = freund.tempo > .1; o.position.y = geht && art === 'hase' ? Math.abs(Math.sin(t * 9)) * .2 : 0; if (art === 'ente') o.children.forEach((c, i) => { c.rotation.z = geht ? Math.sin(t * 11 + i) * .13 : 0; }); }; }
  else freund = new Tier(art); const [x, z] = karte(ich.d); hinstellen(freund, x + .5, z + .5, x, z);
}
function sammeln() {
  for (let i = 0; i < welt.streu.length; i++) { const s = welt.streu[i]; if (stand.muell.includes(i) || s.d.distanceTo(ich.d) * R > 1.05) continue;
    stand.muell.push(i); s.m.visible = false; welt.erbluehen(i); sichern(); zielText(); bonusZeigen(); const b = SAMMELN.bonus[2]; if (stand.muell.length === b[0]) { sperren(); const o = V(.2, .7, 1).normalize(); kam.fest = { p: o.clone().multiplyScalar(66 * STRECK), l: V(0, 6 * STRECK, 0), o: V(0, 1, 0), k: 2 }; warte(2.5).then(() => sage(b[1], b[2])).then(() => { kam.neu = true; loslassen(); }); } else { const n = kleider.naechstes('muell'); melde(n?.[0] === 1 ? SAMMELN.fast : SAMMELN.sauber(welt.streu.length - stand.muell.length), 2.6); } return; }
}
/** Läuft hinterher und macht um Bäume, Steine und das Feuer einen Bogen. */
function begleiterSchritt(f, dt) { const l = f.d.distanceTo(ich.d) * R, eng = v => begehbar(v) && !hindernisse.some(o => o.f !== f && o.weg !== true && o.d.distanceTo(v) * R < o.r + .12 && o.d.distanceTo(v) < o.d.distanceTo(f.d)); if (l > 9) { f.d.copy(ich.d).addScaledVector(kam.vor, -1.2 / R).normalize(); if (!eng(f.d)) f.d.copy(ich.d); } if (l > 1.6 && frei) { const v = tangente(ich.d.clone().sub(f.d), f.d), n = V(); let r = null; for (const g of [0, .6, -.6, 1.2, -1.2]) { const w = v.clone().applyAxisAngle(f.d, g); n.copy(f.d).addScaledVector(w, Math.min(radelt ? 11 : 6, l * 1.6) * dt / R).normalize(); if (eng(n)) { r = w; break; } } f.tempo = r ? 2 : 0; if (r) { f.d.copy(n); f.vor.lerp(r, Math.min(1, dt * 8)); } tangente(f.vor, f.d); } else f.tempo = 0; }

/* ---------- Der siebte Tag ---------- */
const karlZurBank = () => { const [x, z] = ORT.bank; hinstellen(leute.karl, x + 1, z - 1.2, x + 5, z + 2); };
async function ruhe() {
  sperren(); const [bx, bz] = ORT.bank, blick = [bx + Math.sin(.9) * 5, bz + Math.cos(.9) * 5], karl = leute.karl; for (const [f, v] of [[ich, -.42], [karl, .42]]) { hinstellen(f, bx + v * .62 / STRECK, bz - v * .78 / STRECK, ...blick); f.quaternion.copy(welt.bank.quaternion); f.pose = 'Sit_Chair_Idle'; f.lift = .42; ausrichten(f, 0); f.position.addScaledVector(f.vor, f === karl ? .16 : .12); } const d = ich.d.clone(), vor = ich.vor.clone(), seite = V().crossVectors(d, vor).normalize(), s = uhr;
  hinstellen(fuchs, bx + 1.2, bz + 1.9, ...blick); fuchs.tempo = 0; hinstellen(herde[3], bx - 1.2, bz + 2.6, ...blick); abendSoll = 1;
  kam.fest = () => { const t = Math.min(1, (uhr - s) / 30), e = t * t * (3 - 2 * t); return { p: auf(d, 1.7 + e * 7).addScaledVector(vor, -3.6 - e * 10).addScaledVector(seite, 1.6 + e * 2), l: auf(d, 1.3 - e * 1.6).addScaledVector(vor, 5), o: d, fov: 50, k: 1.5 }; };
  let mahnt = 0; ruhigTippen = () => { if (uhr > mahnt) { mahnt = uhr + 4; himmelstext(RUHE.antippen); } };
  for (const z of RUHE.zeilen) { himmelstext(z); await warte(4.6); himmelstext(''); await warte(1.5); } nachtSoll = .75; await warte(3.5); ruhigTippen = null;
  const satz = await new Promise(r => { const t = el('textarea'); t.rows = 2; t.maxLength = 140; t.value = RUHE.beginn; t.setAttribute('aria-label', RUHE.vorsatz); const b = knopf(RUHE.fertig, () => r(t.value.trim()), 'haupt'); b.disabled = true; t.oninput = () => { b.disabled = t.value.trim().length < RUHE.beginn.trim().length + 4; }; zeige('', el('h2', '', RUHE.vorsatz), t, el('p', 'klein', RUHE.hinweis), reihe(b)); t.focus(); t.setSelectionRange(t.value.length, t.value.length); });
  himmelstext(satz); stand.ruhe = true; sichern(); const ende = lab => { himmelstext(''); abendSoll = nachtSoll = 0; ich.pose = karl.pose = ''; ich.lift = karl.lift = 0; karlZurBank(); hinstellen(ich, bx + 1.3, bz + 1.1, ...blick); kam.vor.copy(ich.vor); aufstellen(); loslassen(); if (lab) { stand.laborNeu = true; labor(K); } else if (!ohne.includes('labor')) fund(...LABOR.oben, null, 12); }; zeige('schmal', reihe(...(ohne.includes('labor') ? [] : [knopf(LABOR.knopf, () => ende(true))]), knopf(RUHE.frei, () => ende(false), 'haupt')));
}

/* ---------- Reisebuch ---------- */
/** Alle Tiernamen auf einen Blick. Hier können die Kinder jederzeit welche vergeben oder ändern. */
function tierNamen() {
  const l = el('div', 'buch'), felder = [...stand.tiere.map(k => [k, TIERE.arten[k][0]]), ...stand.gaeste.map(k => ['+' + k, GARTEN.gaeste[k][0]])].map(([k, n]) => { const f = el('input', 'namensfeld'), z = el('label', 'taufe', n); f.maxLength = 14; f.autocomplete = 'off'; f.placeholder = TIERE.platz; f.value = stand.namen[k] ?? ''; z.append(f); l.append(z); return [k, f]; });
  zeige('mitte gross', el('h2', '', TIERE.knopf), el('p', 'klein', TIERE.hinweis), l, reihe(knopf('Fertig', () => { for (const [k, f] of felder) { const n = f.value.trim(); if (n) stand.namen[k] = n; else delete stand.namen[k]; } sichern(); buch(); }, 'haupt')));
}
function buch() {
  const tierReihe = (l, da, name) => { const r = el('div', 'tierreihe'); r.append(...l.map(k => { const e = el('span'); e.append(bildchen(TIERE.bild[k] ?? 'Fisch', da(k) ? '' : 'schatten'), da(k) ? name(k) : '?'); return e; })); return r; };
  sperren(); const l = el('div', 'buch'), satz = (n, t, ok) => { const a = el('section', ok ? '' : 'zu'); a.append(el('h3', '', n), el('p', '', ok ? t : BUCH.offen)); l.append(a); };
  if (!ohne.includes('prolog')) satz('Die sieben Tage', PROLOG.merksatz, stand.prolog); orte.forEach(k => satz(STATIONEN[k].name, STATIONEN[k].merksatz, stand.fertig.includes(k))); if (raete.length) satz('Der Erde-Rat', RAT.merksatz, genug()); const getan = raete.filter(k => stand.rate.includes(k)); if (getan.length) { const a = el('section'); a.append(el('h3', '', 'Gelöste Probleme'), el('p', '', getan.map(k => RAT[k].name).join(', '))); l.append(a); } if (stand.tiere.length) { const a = el('section'); a.append(el('h3', '', `${TIERE.titel}: ${stand.tiere.length} von ${kleine.length}`), tierReihe(kleine.map(t => t.art), k => stand.tiere.includes(k), k => nenne(k, TIERE.arten[k][0])), knopf(TIERE.knopf, tierNamen)); l.append(a); } if (stand.garten.length || stand.gaeste.length) { const a = el('section'); a.append(el('h3', '', GARTEN.titel), el('p', '', `${stand.garten.length} Dinge gepflanzt und gebaut. ${stand.gaeste.length ? 'Zu Gast: ' + stand.gaeste.map(k => nenne('+' + k, GARTEN.gaeste[k][0])).join(', ') + '.' : ''}`)); l.append(a); } if (stand.riff.length) { const a = el('section'); a.append(el('h3', '', `${RIFF.titel}: ${stand.riff.length} von ${Object.keys(RIFF.tiere).length}`), tierReihe(Object.keys(RIFF.tiere), k => stand.riff.includes(k), k => RIFF.tiere[k][0])); l.append(a); } if (stand.erfunden.length) { const a = el('section'), ul = el('ul'); stand.erfunden.forEach(e => ul.append(el('li', '', `${e.name} (${e.a} + ${e.b})`))); a.append(el('h3', '', LABOR.erfinden.gruppe), ul); l.append(a); } const ziel = getan.filter(k => RAT[k].mission[stand.mission[k]]); if (ziel.length) { const a = el('section'), ul = el('ul'); ziel.forEach(k => ul.append(el('li', '', RAT[k].mission[stand.mission[k]]))); a.append(el('h3', '', 'Eure Missionen'), ul); l.append(a); }
  { const a = umweltBuch(K); if (a) l.append(a); }
  const extra = el('p', '', `${SAMMELN.stand(stand.muell.length, welt.streu.length)}. ${KISTE.stand(kleider.offen().length, kleider.alles.length)}`), code = el('p', ''); code.append(BUCH.code + ' ', el('b', 'code', merkwort(stand)), el('span', 'klein', ' ' + BUCH.codeHinweis));
  const u = reihe(...((stand.ruhe || stand.labor.length) && !ohne.includes('labor') ? [knopf(LABOR.knopf, () => { loslassen(); labor(K); })] : []), ...(stand.prolog && !ohne.includes('prolog') ? [knopf('Sieben Tage noch einmal ansehen', async () => { await vorspann(K, true); aussehen(); kam.neu = true; loslassen(); })] : []), knopf(KISTE.knopf, () => kleider.oeffnen()), knopf('Zur Startseite', () => { location.reload(); }), knopf('Schließen', loslassen, 'haupt')); zeige('mitte gross', el('h2', '', BUCH.titel), l, extra, code, u); fokus();
}

/* ---------- Was die Aufgaben benutzen dürfen ---------- */
const fahnen = zeitfahnen(welt.gebaut, STATIONEN.zeitweg.schritte); blattDa()?.then(() => { const n = fahnen.da; fahnen.zeigen(-1); fahnen.zeigen(n); });
const K = { zeitfahnen: fahnen, pad, $, V, el, zeige, knopf, reihe, fokus, auftrag, mischen, sage, gespraech, antworten, warte, tween, melde, nah, auf, ueberBoden, hinstellen, setzen, drehenZu, tangente, sperren, loslassen, jahr, himmelstext, aussehen, sichern, merke, weiter, tafel, kam, leute, herde, welt, himmel, sonne, umgebung, kamera, HEIM, RATBLICK, orte, genug, jubel, bootNah: (d, w) => !!bootD && bootD.distanceTo(d) * R < w, radeln, aufstellen, szene, fund, begleiter: () => werBegleitet(), umziehen: f => { if (f === 'rad') return; if (f === 'tier') return bonusZeigen(); wer(stand.figur); }, taufen, radZeigen: an => { radSchau = an && radFrei() && !imBoot; }, bedingung: b => kleider.rest(b), nenne, ohne, tippen1: f => { ruhigTippen = () => { ruhigTippen = null; f(); }; }, buehne: null, tippenAuf: f => { ruhigTippen = f; }, darfGaertnern: () => kannGaertnern(), get kannGaertnern() { return !ohne.includes('gestalten'); }, licht: null, get uhr() { return uhr; }, get ich() { return ich; }, get stand() { return stand; } };
const kleider = kiste(K, orte.length, raete.length);
const beet = garten(K, () => [...Object.values(HEIM), ...Object.values(STEHT).flatMap(Object.values), [-1.2, -6.2], [-.45, -6], [-8.7, -9.6]], () => herde.slice(0, 21).map(t => karte(t.d)));

/* ---------- Bild für Bild ---------- */
const u = himmel.userData.u, sonnenort = V(), schief = V(.55, .25, -.45), warm = new T.Color('#ff9d5c');
function schritt(dt) {
  uhr += dt; for (let i = wecker.length; i--;) if (wecker[i][0] <= uhr) wecker.splice(i, 1)[0][1](); for (let i = laeufer.length; i--;) { const l = laeufer[i], t = Math.min(1, (uhr - l.von) / l.s); l.f(t * t * (3 - 2 * t)); if (t === 1) { laeufer.splice(i, 1); l.r(); } }
  if (radelt && dt > .025) { laufen(dt / 2); laufen(dt / 2); } else laufen(dt); radSchritt(dt); bootSchritt(dt); if (imBoot) { /* Begleiter warten an Land */ } else if (begleiter) begleiterSchritt(fuchs, dt); if (freund && !imBoot) { begleiterSchritt(freund, dt); ausrichten(freund, dt); freund.schritt(dt); freund.visible = ich.visible || !!frei; } weiden(dt); if (frei) gruessen(); tierLeben(kleine, uhr, d => d.distanceTo(ich.d) * R); K.buehne?.schritt(dt); for (const f of welt.fische) if (f.visible) f.lachs.schritt(dt); beet.schritt(uhr, dt, d => d.distanceTo(ich.d) * R); blaetterSchritt(); if (!ich.lift) ausrichten(ich, dt); ich.schritt(dt); for (const f of [...Object.values(leute), ...herde]) { if (!f.visible) continue; if (!ich.lift) ausrichten(f, dt * .6); f.schritt(dt); }
  welt.schritt(uhr); kameraSchritt(dt); const oben = kamera.position.clone().normalize(), all = kamera.position.length() > 32 * STRECK; sicht.a.value.copy(kamera.position); sicht.b.value.copy(kam.l); sicht.an.value = kamera.position.length() > R + 16 || kam.baeume ? 0 : 1; for (const f of [...Object.values(leute), ...herde]) for (const c of f.children) c.visible = all || oben.dot(f.d) > .2; beet.sichtbar(oben, all); // hinter dem Horizont wird nichts gezeichnet
  if ($('rohr').hidden && !K.licht) ich.visible = !kam.ohneMich; if (fundZeit && uhr > fundZeit) { $('fund').hidden = true; fundZeit = 0; } if (meldeZeit && uhr > meldeZeit) { $('meldung').hidden = true; meldeZeit = 0; }
  if (frei && !beet.offen) { sammeln(); if (!lehre) { if (!meldeZeit && !fundZeit && !document.getElementById('flug') && umweltPruefen(K)) { /* erst die Aufgabe, dann alles Weitere */ } else if (!fundZeit) kleider.pruefen(); if (frei) wiedersehen(); if (frei && !fundZeit) entdecken(); } } lehre?.schritt(dt); const z = frei && !beet.offen ? ziele() : [], nahe = z.filter(t => ich.d.distanceTo(t.d) * R < t.nah + .5).sort((a, b) => a.d.distanceTo(ich.d) - b.d.distanceTo(ich.d))[0], k = $('tun');
  if (nahe && !weg.length) { if (k.hidden || k.textContent !== nahe.knopf) { k.textContent = nahe.knopf; k.hidden = false; k.onclick = nahe.tun; } } else k.hidden = true;
  for (const m of Object.values(marken)) m.visible = false; for (const t of z) { const m = marken[t.id] ??= marke(t.bonus); m.visible = true; m.position.copy(auf(t.d, t.h + .35 + Math.sin(uhr * 3) * .08)); m.quaternion.setFromUnitVectors(V(0, 1, 0), t.d).multiply(q0.setFromAxisAngle(V(0, 1, 0), uhr * 1.6)); }
  const wichtig = z.filter(t => t.zeigt || !t.bonus), t = wichtig.length && !(nahe && !nahe.bonus) ? wichtig.reduce((a, b) => a.d.distanceTo(ich.d) < b.d.distanceTo(ich.d) ? a : b) : null; pfeil.visible = !!t;
  if (t) { const v = tangente(t.d.clone().sub(ich.d), ich.d), r = V().crossVectors(ich.d, v); pfeil.position.copy(auf(ich.d, .3)).addScaledVector(v, 1.05 + Math.sin(uhr * 4) * .06); pfeil.quaternion.setFromRotationMatrix(m0.makeBasis(r, ich.d, v)); }
  // Licht wandert mit, damit es bei den Kindern hell ist. Im Zeitraffer wechselt es.
  const weit = kamera.position.length() > 45 * STRECK, o = weit ? kamera.position.clone().normalize() : ich.d; dunkel += ((raffer ? .36 - .36 * Math.cos((uhr - rafft) * 1.5) : nachtSoll) - dunkel) * Math.min(1, dt * (raffer ? 3 : .5)); u.abend.value += (abendSoll - u.abend.value) * Math.min(1, dt * .25); u.nacht.value = dunkel; u.oben.value.copy(weit ? V(0, 1, 0) : o); himmel.position.copy(kamera.position);
  const a = u.abend.value; sonnenort.copy(o).addScaledVector(schief, 1 + a * 1.2).normalize(); sonne.target.position.copy(ich.d).multiplyScalar(weit ? 0 : R); sonne.position.copy(sonne.target.position).addScaledVector(sonnenort, 30); sonne.castShadow = !weit; sonne.color.set('#fff1d6').lerp(warm, a); sonne.intensity = 2.7 * (1 - dunkel * .8) * (1 - a * .2); umgebung.position.copy(o); umgebung.intensity = 1.55 * (1 - dunkel * .55); K.licht?.();
}
let vorher = 0, zahl = 0, zaeh = 0, bilder = 0, seit = performance.now(); bild.setAnimationLoop(t => {
  const roh = (t - vorher) / 1000 || 0; vorher = t; const dt = Math.min(.15, roh), n = Math.ceil(dt / .05) || 1; for (let i = 0; i < n; i++) schritt(dt / n); // auch auf langsamen Geräten in echter Geschwindigkeit
  bild.shadowMap.needsUpdate = ++zahl % 2 === 0; // Schatten nur jedes zweite Bild
  // Ruckelt es länger, wird das Bild etwas gröber gerechnet.
  zaeh = roh > .042 && roh < .3 ? zaeh + 1 : Math.max(0, zaeh - 2); if (zaeh > 90 && fein > .8) { fein = Math.max(.8, fein * .8); bild.setPixelRatio(fein); groesse(); zaeh = 0; }
  bild.render(K.buehne?.szene ?? szene, K.buehne?.kamera ?? kamera); if (adresse.has('leistung')) { bilder++; if (t - seit > 1000) { $('messung').hidden = false; $('messung').textContent = `${Math.round(bilder * 1000 / (t - seit))} Bilder/s · ${bild.info.render.calls} Aufrufe · ${Math.round(bild.info.render.triangles / 1000)}k Dreiecke`; bilder = 0; seit = t; } } });

/* ---------- Start ---------- */
new ResizeObserver(() => document.documentElement.style.setProperty('--garten', `${$('garten').offsetHeight}px`)).observe($('garten')); // Beim Gärtnern rückt das Steuerpad über die Leiste.
for (const k in ZEICHEN) { const b = $(k), i = el('span', 'bild'); i.innerHTML = ZEICHEN[k]; b.replaceChildren(i, el('span', 'wort', b.textContent)); }
K.gaertnern = k => beet.start(k);
$('buch').onclick = buch; $('kleider').onclick = () => kleider.oeffnen(); $('gaertnern').onclick = () => beet.start(); $('rad').onclick = () => radeln(!radelt); $('labor').onclick = () => { stand.laborNeu = true; sichern(); fundZeit = 0; labor(K); };
const hilfe = () => new Promise(r => { const l = el('ul'); HILFE.forEach(t => l.append(el('li', '', t))); zeige('mitte', el('h2', '', 'So geht es'), l, reihe(knopf(UEBUNG.nochmal, () => r(true)), knopf('Alles klar', () => r(false), 'haupt'))); fokus(); });
$('hilfe').onclick = async () => { sperren(); const nochmal = await hilfe(); loslassen(); if (nochmal) ueben(); };
/** Das Tutorial läuft im Spiel selbst. Bis es geschafft ist, sind nur die nötigen Zeichen zu sehen. */
function ueben() {
  lehre?.ende(); $('ziel').hidden = $('knoepfe').hidden = true; const mitte = d => { const [x, z] = karte(d); return Math.hypot(x, z); };
  lehre = uebung({ ort: () => ich.d, zug: () => gezogen, abstand: () => kam.dist, muell: () => stand.muell.length, frei: () => frei, amZiel: () => !$('tun').hidden, aufgabe: () => zieleAlle().some(t => !t.bonus),
    naechsterMuell: () => { const l = welt.streu.filter((s, i) => !stand.muell.includes(i) && s.m.visible && begehbar(s.d) && mitte(s.d) < 17).sort((a, b) => a.d.distanceTo(ich.d) - b.d.distanceTo(ich.d)); return l[0] ? { id: 'uebung', d: l[0].d, h: .75, nah: -1, knopf: '', tun: () => {} } : null; } },
  el, knopf, () => { lehre = null; stand.geuebt = true; sichern(); if (frei) loslassen(); });
}
/** Startbild: der Planet schwebt im All, hinter ihm geht das Licht auf. */
const schein = (farben, gr) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); farben.forEach(([s, f]) => g.addColorStop(s, f)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const bildchen = new T.CanvasTexture(c); bildchen.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: bildchen, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); s.scale.setScalar(gr); return s; };
let all = null; const mondOrt = welt.mond.position.clone();
function allAn() {
  if (all) return all.flug; const luft = schein([[0, '#4a9fdc'], [.55, '#4a9fdc'], [.63, '#2c6a9e'], [.75, '#123250'], [1, '#000']], 68 * STRECK), licht = schein([[0, '#fff6d8'], [.05, '#ffeab4'], [.11, '#c98f45'], [.25, '#6e4826'], [.5, '#2c1d18'], [1, '#000']], 150 * STRECK); szene.add(licht, luft);
  const von = uhr, auf1 = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0, r = V(), h = V(), v = V(); u.all.value = 1; welt.mond.material.emissiveIntensity = 0;
  const flug = () => { const w = (uhr - von) * .06 + .6, t = Math.max(auf1, Math.min(1, (uhr - von) / 3.5)), e = t * t * (3 - 2 * t), weit = 67 * STRECK * Math.max(1, 1.12 / kamera.aspect), p = V(Math.sin(w) * .84, .54, Math.cos(w) * .84).normalize().multiplyScalar(weit);
    v.copy(p).normalize().negate(); r.crossVectors(v, V(0, 1, 0)).normalize(); h.crossVectors(r, v); luft.position.copy(v).multiplyScalar(6 * STRECK); licht.position.copy(v).multiplyScalar(26 * STRECK).addScaledVector(r, 27 * STRECK * Math.min(1, kamera.aspect / 1.33)).addScaledVector(h, (2 + e * 13) * STRECK); luft.material.opacity = .75 * e; licht.material.opacity = e;
    welt.mond.position.copy(v).multiplyScalar(12 * STRECK).addScaledVector(r, -30 * STRECK * Math.min(1, kamera.aspect / 1.33)).addScaledVector(h, 16 * STRECK); return { p, l: h.clone().multiplyScalar(2.6 * STRECK), o: V(0, 1, 0), k: 5 }; };
  all = { flug, aus() { szene.remove(luft, licht); [luft, licht].forEach(s => { s.material.map.dispose(); s.material.dispose(); }); welt.mond.position.copy(mondOrt); welt.mond.material.emissiveIntensity = 1; u.all.value = 0; all = null; } }; kam.neu = true; return flug;
}
async function beginnen(s) {
  all?.aus(); stand = s; if (ohne.includes('prolog')) stand.prolog = true; wer(stand.figur); hinstellen(ich, ...ORT.start, ...ORT.fernrohr); sperren(); tafel.hidden = true; const erst = !stand.prolog; aufstellen(); aussehen(); beet.laden();
  if (erst) { await vorspann(K); stand.prolog = true; sichern(); aussehen(); kam.vor.copy(ich.vor); kam.fest = null; kam.neu = true; } else sichern(); kam.vor.copy(ich.vor); kam.neu = true; await weiter(false); if (erst || !probe0 && !stand.geuebt && !stand.fertig.length) ueben();
}
function titel() {
  kam.fest = allAn(); const alt = laden();
  const gehLos = () => { figurWahl(); }, code = knopf(TITEL.code, () => { const f = el('input'); f.maxLength = 10; f.autocapitalize = 'characters'; f.autocomplete = 'off'; f.setAttribute('aria-label', TITEL.code); const fehl = el('p', 'antwort nein'), ab = async () => { const n = ausMerkwort(f.value); if (n) { beginnen(n); } else if (await passt(f.value)) { aufschliessen(); location.href = 'lehrkraft.html'; } else fehl.textContent = BUCH.codeFalsch; }; f.onkeydown = e => { if (e.key === 'Enter') ab(); }; zeige('', el('h2', '', TITEL.code), f, fehl, reihe(knopf('Zurück', titel), knopf(TITEL.weiter, ab, 'haupt'))); f.focus(); });
  const w = el('div', 'reihe'); if (alt?.prolog) w.append(knopf(TITEL.weiter, () => { beginnen(alt); }, 'haupt'), knopf(TITEL.neu, gehLos)); else w.append(knopf(TITEL.start, gehLos, 'haupt')); w.append(code); const kopf = el('div'); kopf.append(el('h1', '', TITEL.name), el('p', '', TITEL.satz)); zeige('titel', kopf, w);
}
function figurWahl() {
  all?.aus();
  const paar = ['kindA', 'kindB'].map((k, i) => { const m = new Mensch(k); hinstellen(m, ORT.start[0] + (i ? .75 : -.75) / STRECK, ORT.start[1], ORT.start[0] + (i ? .5 : -.5), ORT.start[1] + 6); m.pose = 'Waving'; leute['wahl' + i] = m; return m; }); hinstellen(ich, 0, 14, 0, 10);
  const d = richtung(...ORT.start); kam.fest = { p: auf(richtung(ORT.start[0], ORT.start[1] + 4.6 / STRECK), 1.5), l: auf(d, .1), o: d, fov: 42, k: 4 }; kam.neu = true;
  const w = el('div', 'wahl zwei'); ['kindA', 'kindB'].forEach(k => { const b = knopf(TITEL.figuren[k], () => { paar.forEach((m, i) => { szene.remove(m); delete leute['wahl' + i]; }); beginnen({ ...frisch(), figur: k }); }, 'haupt'); b.style.textAlign = 'center'; w.append(b); }); zeige('', el('h2', '', TITEL.wahl), w);
}
{
  const s = adresse.get('start'); if (s && (s in STATIONEN || alleRaete.includes(s) || ['prolog', 'staunen', 'ruhe', 'frei', 'labor', 'gestalten', 'riff'].includes(s))) {
    const n = { ...frisch(), prolog: s !== 'prolog', gesehen: null, alles: s === 'gestalten' }; if (alleRaete.includes(s) || ['ruhe', 'frei', 'labor', 'gestalten', 'riff'].includes(s)) n.fertig = [...orte]; if (alleRaete.includes(s)) n.problem = s; if (['ruhe', 'frei', 'labor', 'gestalten', 'riff'].includes(s)) n.rate = raete.slice(0, 3); n.ruhe = ['frei', 'labor', 'gestalten', 'riff'].includes(s);
    beginnen(n).then(() => { if (s === 'labor') labor(K); if (s === 'gestalten') beet.start(); if (s === 'riff') tauchen(K); if (s in STATIONEN) { const { d } = STELLE[s]() , [x, z] = karte(d); hinstellen(ich, x + 1.2, z + 1.2, x, z); if (!begehbar(ich.d)) hinstellen(ich, x - 1.2, z - .6, x, z); kam.vor.copy(ich.vor); kam.neu = true; } });
  } else titel();
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__spiel = { K, schritt: (s, d = .04) => { for (let i = 0; i < s / d; i++) schritt(d); }, get stand() { return stand; }, get ich() { return ich; }, get weg() { return weg; }, ziele, gehe, karte, richtung, kam, leute, phase, kleine, wasser, get boot() { return { an: imBoot, tempo: bootTempo, d: bootD, o: boot }; }, einsteigen, aussteigen, sammeln, fahrbar, beet, tippen, kamera, bild, merkwort, ausMerkwort, begehbar, anwenden, get frei() { return frei; } };
