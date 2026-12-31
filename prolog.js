/* Der Vorspann: Ein Priester erzählt die sieben Tage aus 1. Mose 1. Die Kinder wählen, was als Nächstes kommt. */
import * as T from './vendor/three.js';
import { richtung, vogelRichtung, STRECK } from './welt.js';
import { PROLOG } from './inhalte.js';
const ZAHL = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte'], mix = T.MathUtils.lerp;
export async function vorspann(K, nochmal = false) {
  const { welt: w, V, el, zeige, knopf, reihe, auftrag, warte, tween, kam, himmel } = K, u = himmel.userData.u, schwarz = K.$('schwarz'), hain = w.hain.material.wuchs;
  K.sperren(); let ab = false; const alle = [...Object.values(K.leute), ...K.herde, K.ich], L = { sonne: 0, rund: 0, nah: 58 * STRECK, dreh: 0 };
  const heim = alle.map(f => [f, f.d.clone(), f.vor.clone()]);
  // Alles ist wüst und leer.
  w.gebaut.visible = false; w.setzeWald(true); w.setzeMuell(0); w.regenbogen.visible = false; [w.gruen.wuchs, w.bunt.wuchs, hain].forEach(x => { x.value = .001; }); w.gelaende.scale.setScalar(.74); w.inselGruppe.scale.setScalar(.74); w.wolkenStoff.opacity = 0; w.voegel.visible = w.meer.visible = false; w.fische.aus = true; w.mond.visible = w.sonnenball.visible = false; u.all.value = 1; u.sterne.value = 0; alle.forEach(f => { f.visible = false; });
  schwarz.hidden = false; schwarz.style.opacity = 1; const s = K.uhr, blick = V(), wo = V();
  const amFluss = () => { const t = Math.sin(K.uhr * .12) * .8, d = richtung(-3, 7 + t); return { p: K.auf(richtung(-4.6, 9.5 + t), 5 * STRECK), l: K.auf(richtung(2.2, 1.6), -2.2), o: d, fov: 50, k: 1.6 }; };
  kam.fest = () => { if (L.fluss) return amFluss(); const a = .55 + (K.uhr - s) * .035 + L.dreh; blick.set(Math.sin(a) * .8, .72, Math.cos(a) * .8).normalize(); return { p: blick.clone().multiplyScalar(L.nah), l: V(0, -L.nah * .13, 0), o: V(0, 1, 0), k: 3 }; }; kam.neu = true;
  K.licht = () => { const o = blick.clone().applyAxisAngle(V(0, 1, 0), .95); K.sonne.position.copy(o).multiplyScalar(60); K.sonne.target.position.set(0, 0, 0); K.sonne.castShadow = false; K.sonne.intensity = L.sonne; K.umgebung.intensity = L.rund; K.umgebung.position.set(0, 1, 0); const c = K.kamera, x = Math.min(39, 41 * c.aspect - 8); c.updateMatrixWorld(); w.wolken.children.forEach(o => { o.visible = !L.fluss || o.getWorldPosition(wo).distanceTo(c.position) > 30; }); /* keine Wolke direkt vor der Kamera */ w.sonnenball.position.set(x, 25, -90).applyMatrix4(c.matrixWorld); w.mond.position.set(-x, 25, -90).applyMatrix4(c.matrixWorld); };
  const mondOrt = w.mond.position.clone(); let raus; const abbruch = new Promise(r => { raus = r; }); if (nochmal) { const b = K.$('raus'); b.hidden = false; b.onclick = () => { ab = true; raus(); }; }
  const tafelWarten = (...t) => new Promise(r => { zeige('erzaehlung', ...t, reihe(knopf('Weiter', r, 'haupt'))); K.fokus(); });
  const effekt = [
    async () => { await tween(1.6, t => { schwarz.style.opacity = 1 - t; }); schwarz.hidden = true; await tween(2.8, t => { L.sonne = 3.4 * t; L.rund = .16 * t; }); },
    async () => { await tween(3.4, t => { u.all.value = 1 - t; w.wolkenStoff.opacity = .85 * t; L.rund = mix(.16, 1.15, t); L.sonne = mix(3.4, 2.5, t); }); },
    async () => { await tween(3, t => { w.gelaende.scale.setScalar(mix(.74, 1, t)); w.inselGruppe.scale.copy(w.gelaende.scale); }); await tween(2.4, t => { [w.gruen.wuchs, w.bunt.wuchs, hain].forEach(x => { x.value = Math.max(.001, t); }); }); },
    async () => { w.sonnenball.visible = w.mond.visible = true; await tween(2.6, t => { w.sonnenball.scale.setScalar(Math.max(.01, t)); w.mond.scale.setScalar(Math.max(.01, t / STRECK)); }); u.sterne.value = 1; await tween(1.8, t => { u.nacht.value = t; L.nacht = t; }); await warte(1.4); await tween(1.4, t => { L.nacht = 1 - t; }); },
    async () => { w.fische.aus = false; w.voegel.visible = w.meer.visible = true; L.fluss = true; w.sonnenball.visible = w.mond.visible = false; w.voegel.children.slice(0, 11).forEach((o, i) => { const q = o.userData, ziel = richtung(4 - i % 4 * 2.2, -1 - i % 3 * 2), a = i * .5 + .3; q.a.set(Math.cos(a), .06, Math.sin(a)).normalize(); q.h = 2.6 + i % 4 * .8; q.w = 0; let b = 9, f = 0; for (let x = 0; x < 6.28; x += .05) { q.w = x; const l = vogelRichtung(o, 0).distanceTo(ziel); if (l < b) { b = l; f = x; } } q.w = f - (K.uhr + 3 + i * .9) * q.v; o.scale.setScalar(1.7); }); await warte(4.4); },
    async () => { const da = [[K.herde[0], -1.6, 3.4], [K.herde[2], -3.4, 1.8], [K.leute.hirsch, -.6, -.6], [K.herde[4], -3.6, 5], [K.herde[5], 6.6, 1.2]], paar = [[K.leute.jette, -1.6, 6.3], [K.leute.hinnerk, -.6, 6.5]]; for (const [f, x, z] of [...da, ...paar]) { K.hinstellen(f, x, z, f === K.herde[5] ? 2 : -3, 9); f.scale.setScalar(.01); } da.forEach(([f]) => { f.visible = true; }); await tween(2.2, t => da.forEach(([f]) => f.scale.setScalar(Math.max(.01, t)))); paar.forEach(([f]) => { f.visible = true; }); await tween(2, t => paar.forEach(([f]) => f.scale.setScalar(Math.max(.01, t)))); },
    async () => { L.fluss = false; L.nah = 54 * STRECK; w.sonnenball.visible = w.mond.visible = true; await warte(4); } ];
  const licht0 = K.licht; K.licht = () => { licht0(); u.nacht.value = L.nacht ?? 0; K.sonne.intensity = L.sonne * (1 - .75 * (L.nacht ?? 0)); K.umgebung.intensity = L.rund * (1 - .6 * (L.nacht ?? 0)); };
  const waehle = i => new Promise(r => {
    const l = PROLOG.tage, andere = l.map((_, j) => j).filter(j => j > i).slice(0, 2); while (andere.length < 2) andere.push(i - 1 - andere.length); const hin = el('p', 'antwort nein'); hin.hidden = true; const wahl = el('div', 'wahl drei');
    for (const j of K.mischen([i, ...andere])) { const b = knopf(l[j].titel, () => { if (j === i) { r(); } else { b.disabled = true; hin.hidden = false; hin.textContent = j < i ? 'Das hat der Priester schon erzählt.' : l[i].tipp; } }); wahl.append(b); } zeige('', el('div', 'name', `Der ${ZAHL[i]} Tag`), auftrag(PROLOG.auftrag), wahl, hin); });
  const erzaehlen = async () => {
    K.himmelstext(PROLOG.anfang[0]); K.$('himmelstext').classList.add('mitte'); await tafelKnopf(); if (ab) return; K.himmelstext(PROLOG.anfang[1]); await tafelKnopf();
    for (let i = 0; i < 7 && !ab; i++) {
      if (i) { K.himmelstext(''); await waehle(i); if (ab) return; } const t = PROLOG.tage[i]; K.tafel.hidden = true; K.himmelstext(t.text[0]); if (!i) await warte(2.2); K.$('himmelstext').classList.toggle('mitte', !i); await effekt[i](); if (ab) return; K.$('himmelstext').classList.remove('mitte'); await warte(.5); K.himmelstext(''); 
      const vers = t.gut ? PROLOG.kehrvers : t.schluss; await tafelWarten(el('div', 'name', `Der ${ZAHL[i]} Tag`), ...t.text.map(x => el('p', '', x)), ...(vers ? [el('p', 'kehrvers', vers)] : []));
    }
    for (const t of PROLOG.ende) { if (ab) return; await tafelWarten(el('p', '', t)); }
  };
  const tafelKnopf = () => new Promise(r => { zeige('schmal', reihe(knopf('Weiter', r, 'haupt'))); K.fokus(); });
  await Promise.race([erzaehlen(), abbruch]); ab = true;
  // Zurück auf den Planeten von heute
  K.$('raus').hidden = true; schwarz.hidden = true; K.himmelstext(''); K.$('himmelstext').classList.remove('mitte'); K.licht = null; w.gebaut.visible = true; w.gelaende.scale.setScalar(1); w.inselGruppe.scale.setScalar(1); [w.gruen.wuchs, w.bunt.wuchs, hain].forEach(x => { x.value = 1; }); w.wolkenStoff.opacity = .85; w.wolken.children.forEach(o => { o.visible = true; }); w.voegel.visible = w.meer.visible = true; w.fische.aus = false; w.mond.visible = true; w.mond.scale.setScalar(1); w.mond.position.copy(mondOrt); w.sonnenball.visible = false; u.all.value = 0; u.sterne.value = 1; alle.forEach(f => { f.visible = true; f.scale.setScalar(1); }); w.voegel.children.forEach(o => o.scale.setScalar(1)); heim.forEach(([f, d, v]) => K.setzen(f, d, v)); K.tafel.hidden = true;
}
