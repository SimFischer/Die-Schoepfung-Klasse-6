/* Was es auf den beiden Bootsinseln zu tun gibt: Vögel beobachten und die Bautafel lesen. */
import { INSELN } from './inhalte.js';
import { R } from './welt.js';
/** Aus dem Versteck durchs Fernglas schauen. Drei Nester, drei Fragen. */
export async function vogelinsel(K, wasser) {
  const { el, knopf, kam } = K, G = INSELN.vogel; K.sperren(); const war = K.stand.inselDa.includes('beobachtet');
  if (war && !await new Promise(r => { K.zeige('', el('div', 'name', G.da[0]), el('p', '', G.nochmal), K.reihe(knopf('Später', () => r(false)), knopf(G.knopf, () => r(true), 'haupt'))); K.fokus(); })) return K.loslassen();
  await K.sage(...G.anfang);
  for (const [k, [name, frage, antworten]] of Object.entries(G.fragen)) { const n = wasser.nester[k], d = n.d, seit = K.uhr, mitte = wasser.versteck, o = d;
    kam.fest = () => { const von = mitte.clone().sub(d); von.addScaledVector(d, -von.dot(d)).normalize().applyAxisAngle(d, Math.sin((K.uhr - seit) * .2) * .35); return { p: K.auf(d, 1.15).addScaledVector(von, 2.5), l: K.auf(d, .05), o, fov: 44, k: 3, ohneMich: true }; }; kam.neu = true; K.tafel.hidden = true; await K.warte(1.2);
    await K.antworten(`${name}: ${frage}`, antworten.map(([t, gut, s]) => [t, gut, name, s])); }
  kam.fest = null; kam.neu = true; if (!war) { K.stand.inselDa.push('beobachtet'); K.sichern(); K.jubel(K.ich.d); } await K.sage(...G.ende, 'Alles klar'); K.loslassen();
}
export function bautafel(K) {
  const G = INSELN.bau; K.sperren(); const darf = K.darfGaertnern(); K.zeige('', K.el('div', 'name', G.tafel[0]), K.el('p', '', G.tafel[1]), ...(darf ? [] : [K.el('p', 'klein', G.spaeter)]), K.reihe(K.knopf('Später', K.loslassen), ...(darf ? [K.knopf(G.los, () => { K.loslassen(); K.gaertnern(); }, 'haupt')] : []))); K.fokus();
}
