/* Das Staunlabor: zwei Dinge verbinden, Neues entdecken und fünf Reisen schaffen. */
import { LABOR as L } from './inhalte.js';
const BILD = Object.assign({}, ...Object.values(L.gruppen)), ALLE = Object.keys(BILD);
export function labor(K) {
  K.sperren(); const { el, knopf, stand } = K; stand.labor = [...new Set(stand.labor.map(x => x === 'Wärme' ? 'Feuer' : x))].filter(x => BILD[x] || L.wege[x]);
  const hat = new Set([...L.start, ...stand.labor]), dazu = x => { if (!hat.has(x)) { hat.add(x); stand.labor.push(x); } }, name = x => L.wege[x] ?? x, dinge = () => ALLE.filter(x => hat.has(x));
  const fehlt = r => r.ziele.filter(z => !hat.has(z)), reise = () => L.reisen.findIndex(r => fehlt(r).length || r.geschenk && !hat.has(r.geschenk)); let eins = null, gruppe = null, tippZiel = null, tippStufe = 0;
  const feld = el('div', 'labor'), mix = el('div', 'mix'), meldung = el('p', 'fund', L.auftrag), zahl = el('span', 'name'), leiste = el('div', 'gruppen'), ziele = el('div', 'ziele'), tipp = knopf(L.tipp, () => hilf());
  /** Sucht rückwärts vom Ziel den nächsten Schritt, der schon möglich ist. */
  const schritt = (ziel, war = new Set()) => { if (war.has(ziel)) return null; war.add(ziel); const suche = ziel === '#glaube' ? [['Staub', 'Atem des Lebens']] : ziel === '#forschung' ? [['Vorfahren', 'Zeit']] : L.rezepte.filter(([, , ...z]) => z.includes(ziel)); for (const [a, b] of suche) if (hat.has(a) && hat.has(b)) return [a, b]; for (const [a, b] of suche) { const f = [a, b].filter(x => !hat.has(x)); if (f.some(x => !L.rezepte.some(([, , ...z]) => z.includes(x)))) continue; const s = schritt(f[0], war); if (s) return s; } return null; };
  function hilf() { if (wartet) return; const i = reise(), ziel = i < 0 ? L.rezepte.flatMap(([, , ...z]) => z).find(x => !hat.has(x)) : fehlt(L.reisen[i])[0]; if (!ziel) return; const s = schritt(ziel); if (!s) return; const kenn = s.join('+'); tippStufe = tippZiel === kenn ? 2 : 1; tippZiel = kenn; meldung.textContent = tippStufe === 1 ? `Auf dem Weg zu „${name(ziel)}“: Probiert etwas mit ${s[0]}.` : `Verbindet ${s[0]} und ${s[1]}.`; }
  /** Ein Rezept ist offen, solange es noch etwas Neues bringt. */
  const offen = ([a, b, ...z]) => z.includes('Mensch') ? !hat.has(a === 'Vorfahren' ? '#forschung' : '#glaube') : z.some(y => !hat.has(y)), fertig = x => !L.rezepte.some(r => (r[0] === x || r[1] === x) && offen(r));
  /** Die Mischschale: links und rechts die Zutaten, in der Mitte das Ergebnis */
  const schale = (a, b, z, gut) => { const f = (x, k) => el('span', k, x ? BILD[x] : ''); mix.className = 'mix'; void mix.offsetWidth; mix.className = 'mix ' + (z ? 'treffer' : gut === false ? 'daneben' : ''); mix.replaceChildren(f(a, 'schale links'), ...(z ? [el('span', 'ergebnis', z.map(y => BILD[y]).join(''))] : []), f(b, 'schale rechts')); };
  const malen = (neu = []) => {
    zahl.textContent = `${dinge().length} von ${ALLE.length} entdeckt`; tipp.disabled = dinge().length === ALLE.length; const i = reise();
    ziele.replaceChildren(...(i < 0 ? [el('b', '', 'Alle fünf Reisen geschafft!')] : [el('b', '', `Reise ${i + 1} von ${L.reisen.length}: ${L.reisen[i].name}`), ...L.reisen[i].ziele.map(z => el('span', hat.has(z) ? 'da' : '', `${hat.has(z) ? '✓ ' : ''}${name(z)}`))]));
    leiste.replaceChildren(...[null, ...Object.keys(L.gruppen)].filter(g => !g || Object.keys(L.gruppen[g]).some(x => hat.has(x))).map(g => { const b = knopf(g ?? L.alles, () => { gruppe = g; malen(); }); b.setAttribute('aria-pressed', g === gruppe); return b; }));
    feld.replaceChildren(...(gruppe ? Object.keys(L.gruppen[gruppe]).filter(x => hat.has(x)) : dinge()).sort((p, s) => neu.includes(s) - neu.includes(p) || fertig(p) - fertig(s)).map(x => { const heil = L.hilft[x]?.some(h => hat.has(h)), b = knopf('', () => druecken(x), neu.includes(x) ? 'neu' : L.hilft[x] ? (heil ? 'heil' : 'sorge') : fertig(x) ? 'erforscht' : ''); b.append(el('span', 'zeichen', BILD[x]), x + (heil ? ' ✓' : '')); b.setAttribute('aria-pressed', x === eins); return b; })); if (neu.length) feld.querySelector('.neu')?.scrollIntoView({ block: 'nearest' }); };
  let daneben = 0; const druecken = x => {
    if (wartet) return; // gleich kommt die Feier
    if (!eins) { eins = x; schale(x); meldung.textContent = `${BILD[x]} ${x} und …`; malen(); return; } const a = eins; eins = null;
    const z = L.rezepte.find(([p, q]) => p === a && q === x || p === x && q === a)?.slice(2), atem = [a, x].includes('Atem des Lebens');
    if (!z) { schale(a, x, null, false); meldung.textContent = atem ? L.atem : L.nichts[daneben++ % L.nichts.length]; malen(); return; }
    schale(a, x, z);
    let neu = z.filter(y => !hat.has(y)), text = ''; if (z.includes('Mensch')) { const w = atem ? 'glaube' : 'forschung', erst = !hat.has('#' + w); dazu('#' + w); text = L.weg[w] + (hat.has('#glaube') && hat.has('#forschung') ? '' : ' ' + L.weg.noch); if (erst && !neu.length) neu = ['Mensch']; }
    if (!neu.length) { meldung.textContent = `${L.schon} ${z.join(' und ')}.`; malen(); return; }
    z.forEach(dazu); if (gruppe && !neu.some(y => L.gruppen[gruppe][y])) gruppe = null; meldung.textContent = `${L.neu} ${neu.map(y => `${BILD[y]} ${y}`).join(' und ')}! ${text || neu.map(y => L.wissen[y]).filter(Boolean).join(' ')}`; tippZiel = null; malen(neu); fertigeReisen(); K.sichern(); };
  /** Alle Ziele einer Reise entdeckt? Dann gibt es das Geschenk. */
  let wartet = false, gefeiert = reise() < 0 ? L.reisen.length : reise(); function fertigeReisen() { const r = L.reisen[gefeiert]; if (!r || fehlt(r).length) return; if (r.geschenk) dazu(r.geschenk); wartet = true; K.sichern(); const letzte = meldung.textContent; setTimeout(() => { wartet = false; if (K.tafel.contains(feld)) { gefeiert++; K.zeige('mitte', el('div', 'name', L.gelernt), el('h2', '', r.name), el('p', '', letzte), ...(r.geschenk ? [el('p', 'karte', `${BILD[r.geschenk]} ${r.geschenk}`)] : []), el('p', '', r.text), K.reihe(knopf(L.raetsel, async () => { await K.antworten(...r.frage); zeigen(); malen(r.geschenk ? [r.geschenk] : []); fertigeReisen(); }, 'haupt'))); K.fokus(); } }, 900); }
  const kopf = el('div', 'laborkopf'); kopf.append(el('h2', '', L.name), zahl); const zeigen = () => { meldung.textContent = L.auftrag; schale(); const oben = el('div', 'laboroben'); oben.append(mix, meldung); K.zeige('mitte gross werkstatt', kopf, ziele, oben, leiste, feld, el('p', 'klein', L.hinweis), K.reihe(tipp, knopf('Zurück auf den Planeten', () => K.loslassen(), 'haupt'))); }; zeigen(); malen(); fertigeReisen();
}
