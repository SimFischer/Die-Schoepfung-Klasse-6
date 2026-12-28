/* Hält neugierige Kinder von der Lehrkraftseite fern. Hier steht nur die Prüfsumme, nicht der Code.
   Das ist kein echter Schutz: Wer sich auskennt, findet die Lösungen im Quelltext. */
const SUMME = '3296d6a1b60bdd22c581a417709390dcb46c3d97cb6e735cd25561afc02a785d', MERKER = 'schoepfung-6-lehrkraft', DAUER = 30 * 60e3;
export async function passt(code) { const t = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!t || !crypto.subtle) return false; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('schoepfung-6:' + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') === SUMME; }
export const offen = () => { const t = Date.now() - Number(sessionStorage.getItem(MERKER) ?? 0); return t >= 0 && t < DAUER; };
export const aufschliessen = () => sessionStorage.setItem(MERKER, Date.now()), abschliessen = () => sessionStorage.removeItem(MERKER);
