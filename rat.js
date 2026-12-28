/* Der Erde-Rat: zuhören, begründen, entscheiden und ein Jahr später sehen, was daraus geworden ist. */
import { RAT } from './inhalte.js';
import { ORT, richtung } from './welt.js';
const RUNDE = { fluss: ['mia', 'karl', 'jette', 'hinnerk', 'malik'], wiese: ['mia', 'karl', 'alma', 'hinnerk', 'martina'], wald: ['mia', 'karl', 'enno', 'malik', 'fiete'], schulweg: ['mia', 'karl', 'fiete', 'martina', 'ronja'], muellberg: ['mia', 'karl', 'malik', 'markus', 'hinnerk'], nacht: ['mia', 'karl', 'markus', 'enno', 'alma'] };
/** Manche Vorhaben lassen sich später zurücknehmen. */
const ZURUECK = { sperren: 'oeffnen', verbieten: 'erlauben', dunkel: 'hell' };
export async function stimme(K, p, k) {
  K.sperren(); const f = K.leute[k], s = RAT[p].stimmen[k]; K.drehenZu(K.ich, f.d); if (k !== 'hirsch') K.drehenZu(f, K.ich.d); K.kam.fest = K.nah(f, k === 'hirsch' ? 4.6 : 3.3);
  for (const [i, t] of s.texte.entries()) { if (k === 'hirsch' && p === 'fluss') f.pose = i ? '' : 'Eating'; await K.sage(s.name, t); } if (!K.stand.gehoert.includes(k)) K.stand.gehoert.push(k); K.sichern(); K.loslassen();
}
/** Rechnet ein Jahr weiter. Liefert den Text zur Folge und ob das Problem gelöst ist. */
export function anwenden(p, z, plan) {
  const f = RAT[p].folgen;
  if (p === 'fluss') { for (const k of ['markt', 'schild', 'zaun']) if (plan.has(k)) z[k] = true; if (plan.has('zaunweg')) z.zaun = false; z.muell = Math.min(1, (plan.has('sammeln') ? 0 : z.muell) + (z.markt ? 0 : z.schild ? .6 : 1)); const klar = z.muell < .15; return klar && !z.zaun ? [f.gut, true] : [klar ? f.zaun : z.zaun ? f.zaunMuell : z.markt ? f.alt : plan.has('sammeln') ? (z.schild ? f.neuSchild : f.neu) : f.schlimm, false]; }
  for (const k of plan) z[k] = true; for (const k in ZURUECK) if (plan.has(ZURUECK[k])) z[k] = z[ZURUECK[k]] = false;
  if (p === 'wiese') return z.streifen && z.ohnegift ? [f.gut, true] : [z.streifen ? f.gift : z.ohnegift ? f.hunger : z.hand ? f.hand : f.gekauft, false];
  if (p === 'schulweg') return z.laufen && z.sicher && !z.verbieten ? [f.gut, true] : [z.verbieten ? f.verbieten : z.laufen ? f.gefahr : z.parkplatz ? f.mehr : z.sicher ? f.gewohnt : f.bus, false];
  if (p === 'muellberg') return z.dose && z.reste ? [f.gut, true] : [z.dose ? f.brote : z.reste ? f.verpackung : z.graben ? f.graben : z.trennen ? f.trennen : f.eimer, false];
  if (p === 'nacht') return z.aus && z.sensor && !z.dunkel ? [f.gut, true] : [z.dunkel ? f.dunkel : z.aus ? f.strasse : z.sensor ? f.drinnen : f.kraftwerk, false];
  return z.pflanzen && z.grenze && !z.sperren ? [f.gut, true] : [z.sperren ? f.sperren : z.pflanzen ? f.weiter : z.grenze ? f.kahl : f.sparen, false];
}
const moeglich = (p, z) => p === 'fluss' ? ['sammeln', ...['markt', 'schild'].filter(k => !z[k]), z.zaun ? 'zaunweg' : 'zaun'] : Object.keys(RAT[p].plaene).filter(k => { const vor = Object.keys(ZURUECK).find(v => ZURUECK[v] === k); return vor ? z[vor] : !z[k]; });
/** Am Ende die Frage an die Kinder selbst: Was könnt ihr wirklich tun? */
const mission = (K, p) => new Promise(r => { const { el, knopf } = K, w = el('div', 'wahl'); RAT[p].mission.forEach((t, i) => w.append(knopf(t, () => { K.stand.mission[p] = i; r(); }))); K.zeige('', el('h2', '', RAT.echt.frage), el('p', 'klein', RAT.echt.regel), w, K.reihe(knopf(RAT.echt.schon, r), knopf(RAT.echt.spaeter, r))); });
const planen = (K, p) => new Promise(r => {
  const { el, knopf } = K, da = K.mischen(moeglich(p, K.stand.z)), an = new Set(), w = el('div', 'wahl zwei'), ok = knopf(RAT.knopf, () => r(an), 'haupt'); ok.disabled = true;
  const l = da.map(k => { const [t, s] = RAT[p].plaene[k], b = knopf(t, () => { an.has(k) ? an.delete(k) : an.size < 2 && an.add(k); da.forEach((x, i) => { l[i].setAttribute('aria-pressed', an.has(x)); l[i].disabled = an.size === 2 && !an.has(x); }); ok.disabled = !an.size; }); b.append(el('small', '', s)); b.setAttribute('aria-pressed', false); return b; }); w.append(...l); K.zeige('', el('h2', '', RAT.frage), el('p', 'klein', RAT.regel), w, K.reihe(ok)); });
export async function rat(K, p) {
  K.sperren(); const { kam, leute, stand, el } = K, R0 = RAT[p], [rx, rz] = ORT.rat, platz = i => { const w = i / 7 * 2 * Math.PI + .3; return [rx + Math.sin(w) * 1.12, rz + Math.cos(w) * 1.12]; };
  RUNDE[p].forEach((k, i) => K.hinstellen(leute[k], ...platz(i + 1), rx, rz)); K.hinstellen(K.ich, ...platz(0), rx, rz);
  const blick = () => { const w = 2.6 + Math.sin(K.uhr * .1) * .25, d = richtung(rx, rz); return { p: K.auf(richtung(rx + Math.sin(w) * 3.7, rz + Math.cos(w) * 3.7), 4.7), l: K.auf(d, -1.1), o: d, fov: 50, k: 4 }; }; kam.fest = blick; kam.neu = true;
  const i = await new Promise(r => { const w = el('div', 'wahl'); R0.grund.wahl.forEach(([t], i) => w.append(K.knopf(t, () => r(i)))); K.zeige('', el('h2', '', R0.grund.frage), el('p', 'klein', 'Hier gibt es keine falsche Antwort. Sprecht darüber und wählt aus.'), w); }); await K.sage('Der Erde-Rat', R0.grund.wahl[i][1]);
  for (;;) {
    kam.fest = blick; const plan = await planen(K, p); const [text, gut] = anwenden(p, stand.z, plan); await K.jahr(RAT.nachher, K.aussehen); K.sichern();
    kam.fest = p === 'fluss' && stand.z.zaun && stand.z.muell < .15 ? K.nah(leute.hirsch, 5) : K.RATBLICK[p]; kam.neu = true; K.tafel.hidden = true; await K.warte(1.8);
    if (gut) { await K.sage(RAT.nachher, text); if (p === 'wald') { stand.z.erwachsen = true; await K.jahr(R0.folgen.spaeter, K.aussehen, 20); kam.fest = K.RATBLICK.wald; kam.neu = true; await K.warte(1.5); await K.sage(R0.folgen.spaeter, R0.folgen.dann); } kam.fest = blick; kam.neu = true; K.tafel.hidden = true; const froh = [...RUNDE[p].map(k => leute[k]), K.ich]; froh.forEach(f => { f.pose = 'Cheering'; }); K.jubel(richtung(rx, rz)); await K.warte(2.2); froh.forEach(f => { f.pose = ''; }); break; }
    await new Promise(r => { K.zeige('', el('div', 'name', RAT.nachher), el('p', '', text), el('p', '', RAT.nochmal), K.reihe(K.knopf(RAT.wieder, r, 'haupt'))); K.fokus(); }); kam.neu = true;
  }
  await mission(K, p); const vorher = K.genug(); stand.rate.push(p); stand.problem = null; stand.begonnen = false; stand.gehoert = []; stand.z = {}; if (K.genug() && !vorher) await K.merke('Der Erde-Rat', RAT.merksatz);
  K.aufstellen(); K.hinstellen(K.ich, rx - 2.8, rz - .5, ...ORT.bank); kam.vor.copy(K.ich.vor); K.aussehen(); K.sichern(); await K.weiter(!vorher);
}
