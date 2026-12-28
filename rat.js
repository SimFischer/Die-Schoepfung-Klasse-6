/* Der Erde-Rat: zuhören, begründen, entscheiden und ein Jahr später sehen, was daraus geworden ist. */
import { RAT } from './inhalte.js';
import { ORT, richtung } from './welt.js';
const RUNDE = { fluss: ['mia', 'karl', 'jette', 'hinnerk', 'malik'], wiese: ['mia', 'karl', 'alma', 'hinnerk', 'martina'], wald: ['mia', 'karl', 'enno', 'malik', 'fiete'] };
export async function stimme(K, p, k) {
  K.sperren(); const f = K.leute[k], s = RAT[p].stimmen[k]; K.drehenZu(K.ich, f.d); if (k !== 'hirsch') K.drehenZu(f, K.ich.d); K.kam.fest = K.nah(f, k === 'hirsch' ? 4.6 : 3.3);
  for (const [i, t] of s.texte.entries()) { if (k === 'hirsch' && p === 'fluss') f.pose = i ? '' : 'Eating'; await K.sage(s.name, t); } if (!K.stand.gehoert.includes(k)) K.stand.gehoert.push(k); K.klang(587, 740); K.sichern(); K.loslassen();
}
/** Rechnet ein Jahr weiter. Liefert den Text zur Folge und ob das Problem gelöst ist. */
export function anwenden(p, z, plan) {
  const f = RAT[p].folgen;
  if (p === 'fluss') { for (const k of ['markt', 'schild', 'zaun']) if (plan.has(k)) z[k] = true; if (plan.has('zaunweg')) z.zaun = false; z.muell = Math.min(1, (plan.has('sammeln') ? 0 : z.muell) + (z.markt ? 0 : z.schild ? .6 : 1)); const klar = z.muell < .15; return klar && !z.zaun ? [f.gut, true] : [klar ? f.zaun : z.zaun ? f.zaunMuell : z.markt ? f.alt : plan.has('sammeln') ? (z.schild ? f.neuSchild : f.neu) : f.schlimm, false]; }
  for (const k of plan) z[k] = true; if (plan.has('oeffnen')) z.sperren = z.oeffnen = false;
  if (p === 'wiese') return z.streifen && z.ohnegift ? [f.gut, true] : [z.streifen ? f.gift : z.ohnegift ? f.hunger : z.hand ? f.hand : f.gekauft, false];
  return z.pflanzen && z.grenze && !z.sperren ? [f.gut, true] : [z.sperren ? f.sperren : z.pflanzen ? f.weiter : z.grenze ? f.kahl : f.sparen, false];
}
const moeglich = (p, z) => p === 'fluss' ? ['sammeln', ...['markt', 'schild'].filter(k => !z[k]), z.zaun ? 'zaunweg' : 'zaun'] : p === 'wiese' ? ['streifen', 'ohnegift', 'kaesten', 'hand'].filter(k => !z[k]) : [...['pflanzen', 'grenze', 'papier'].filter(k => !z[k]), z.sperren ? 'oeffnen' : 'sperren'];
const planen = (K, p) => new Promise(r => {
  const { el, knopf } = K, da = K.mischen(moeglich(p, K.stand.z)), an = new Set(), w = el('div', 'wahl zwei'), ok = knopf(RAT.knopf, () => r(an), 'haupt'); ok.disabled = true;
  const l = da.map(k => { const [t, s] = RAT[p].plaene[k], b = knopf(t, () => { an.has(k) ? an.delete(k) : an.size < 2 && an.add(k); da.forEach((x, i) => { l[i].setAttribute('aria-pressed', an.has(x)); l[i].disabled = an.size === 2 && !an.has(x); }); ok.disabled = !an.size; }); b.append(el('small', '', s)); b.setAttribute('aria-pressed', false); return b; }); w.append(...l); K.zeige('', el('h2', '', RAT.frage), el('p', 'klein', RAT.regel), w, K.reihe(ok)); });
export async function rat(K, p) {
  K.sperren(); const { kam, leute, stand, el } = K, R0 = RAT[p], [rx, rz] = ORT.rat, platz = i => { const w = i / 7 * 2 * Math.PI + .3; return [rx + Math.sin(w) * 1.6, rz + Math.cos(w) * 1.6]; };
  RUNDE[p].forEach((k, i) => K.hinstellen(leute[k], ...platz(i + 1), rx, rz)); K.hinstellen(K.ich, ...platz(0), rx, rz);
  const blick = () => { const w = 2.6 + Math.sin(K.uhr * .1) * .25, d = richtung(rx, rz); return { p: K.auf(richtung(rx + Math.sin(w) * 5.4, rz + Math.cos(w) * 5.4), 4.3), l: K.auf(d, -1.1), o: d, fov: 50, k: 4 }; }; kam.fest = blick; kam.neu = true;
  const i = await new Promise(r => { const w = el('div', 'wahl'); R0.grund.wahl.forEach(([t], i) => w.append(K.knopf(t, () => r(i)))); K.zeige('', el('h2', '', R0.grund.frage), el('p', 'klein', 'Hier gibt es keine falsche Antwort. Sprecht darüber und wählt aus.'), w); }); K.klang(523, 659); await K.sage('Der Erde-Rat', R0.grund.wahl[i][1]);
  for (;;) {
    kam.fest = blick; const plan = await planen(K, p); K.klang(523, 659, 784); const [text, gut] = anwenden(p, stand.z, plan); await K.jahr(RAT.nachher, K.aussehen); K.sichern();
    kam.fest = p === 'fluss' && stand.z.zaun && stand.z.muell < .15 ? K.nah(leute.hirsch, 5) : K.RATBLICK[p]; kam.neu = true; K.tafel.hidden = true; await K.warte(1.8);
    if (gut) { K.klang(523, 659, 784, 1047); await K.sage(RAT.nachher, text); if (p === 'wald') { stand.z.erwachsen = true; await K.jahr(R0.folgen.spaeter, K.aussehen, 20); kam.fest = K.RATBLICK.wald; kam.neu = true; await K.warte(1.5); await K.sage(R0.folgen.spaeter, R0.folgen.dann); } break; }
    await new Promise(r => { K.zeige('', el('div', 'name', RAT.nachher), el('p', '', text), el('p', '', RAT.nochmal), K.reihe(K.knopf(RAT.wieder, r, 'haupt'))); K.fokus(); }); kam.neu = true;
  }
  RUNDE[p].forEach(k => K.hinstellen(leute[k], ...K.HEIM[k])); stand.rate.push(p); stand.begonnen = false; stand.gehoert = []; const letzter = !K.offeneRaete().length; if (letzter) await K.merke('Der Erde-Rat', RAT.merksatz); K.hinstellen(K.ich, rx - 2.8, rz - .5, ...ORT.bank); kam.vor.copy(K.ich.vor); K.aussehen(); K.sichern(); await K.weiter();
}
