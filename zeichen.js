/* Gezeichnete Knopfbilder im Stil der Welt: dicke Umrisse, runde Formen. */
const s = (inhalt, b = 48) => `<svg viewBox="0 0 48 48" width="${b}" height="${b}" fill="none" stroke="#4a2f1b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inhalt}</svg>`;
/** Ein Fahrrad in den Farben des Modells: Rahmen, Reifen, Schmuck */
export const radBild = (rahmen, reifen, schmuck = '') => s(`<circle cx="12" cy="32" r="8.5" fill="${reifen}"/><circle cx="36" cy="32" r="8.5" fill="${reifen}"/><path d="M12 32l7-15h13l4 15M19 17l5 15 8-15M12 32h12" stroke="${rahmen}" stroke-width="4"/><path d="M15 13h8M30 11h7" stroke-width="4"/><path d="M32 17l-1.5-6"/>${schmuck}`);
export const RADBILD = {
  fund: radBild('#3f9f6a', '#fff3d2', '<path d="M4 14h9v7H4z" fill="#c98a4e"/>'),
  blumen: radBild('#e8749f', '#fff0f4', '<path d="M35 14h11l-2 8h-7z" fill="#c98a4e"/><circle cx="37" cy="10" r="3.4" fill="#fffaf0"/><circle cx="44" cy="10" r="3.4" fill="#8f8ae0"/>'),
  lasten: radBild('#2f7fc0', '#fff3d2', '<path d="M33 13h14v11H33z" fill="#c98a4e"/><path d="M33 18.500h14" stroke-width="1.800"/>'),
  bambus: radBild('#c99a3a', '#eaf3d2', '<path d="M12 14C4 14 3 8 4 4c6 1 9 4 8 10z" fill="#8fd05a"/><path d="M22 24l3-3M15 25l4 1" stroke-width="2"/>'),
  stern: radBild('#33409a', '#ffe38a', '<path d="M8 4l2 4 4.500.6-3.300 3 .8 4.400L8 13.900 4 16l.8-4.400-3.300-3L6 8z" fill="#ffd34d" stroke-width="1.800"/>') };
export const ZEICHEN = {
  gaertnern: s('<path d="M24 29V17" stroke="#2f6b35" stroke-width="4"/><path d="M24 20C13 21 10 14 10 9c8-1 14 3 14 11z" fill="#8fd05a"/><path d="M24 17c0-8 6-12 14-11 0 7-4 12-14 11z" fill="#6cb84a"/><path d="M12 28h24l-3 14H15z" fill="#e08a4e"/><path d="M10 26h28v6H10z" fill="#f0a268"/>'),
  rad: s('<circle cx="12" cy="32" r="8.5" fill="#fff3d2"/><circle cx="36" cy="32" r="8.5" fill="#fff3d2"/><path d="M12 32l7-15h13l4 15M19 17l5 15 8-15M12 32h12" stroke="#2f8a5a" stroke-width="3.4"/><path d="M15 13h8M30 11h7" stroke-width="4"/><path d="M32 17l-1.500-6"/>'),
  kleider: s('<path d="M17 8 6 14l4 10 5-2v18h18V22l5 2 4-10-11-6c-2 5-12 5-14 0z" fill="#ffd34d"/><path d="M24 24l2 4 4 .5-3 3 .8 4.3L24 33.700l-3.800 2 .8-4.300-3-3 4-.5z" fill="#ff8b5c" stroke-width="1.800"/>'),
  labor: s('<path d="M19 6h10M21 6v12L9 37c-2 4 0 6 4 6h22c4 0 6-2 4-6L27 18V6" fill="#fff3d2"/><path d="M15 29h18l5 9c1 2 0 4-2 4H12c-2 0-3-2-2-4z" fill="#7ad0e8" stroke-width="2"/><circle cx="20" cy="35" r="2.400" fill="#ffd34d" stroke-width="1.600"/><circle cx="28" cy="37" r="1.800" fill="#ff8b5c" stroke-width="1.600"/>'),
  buch: s('<path d="M24 13c-5-4-11-5-18-4v28c7-1 13 0 18 4 5-4 11-5 18-4V9c-7-1-13 0-18 4z" fill="#fff3d2"/><path d="M24 13v28"/><path d="M11 17c3 0 6 .5 8 1.500M11 24c3 0 6 .5 8 1.500" stroke="#b98f5e" stroke-width="2.200"/><path d="M30 8v13l3.500-3 3.500 3V8z" fill="#e8553f"/>'),
  hilfe: s('<path d="M16 17c0-6 4-9 9-9s9 3 9 8c0 7-9 7-9 14" stroke="#4a2f1b" stroke-width="9"/><circle cx="25" cy="39" r="4.500" fill="#4a2f1b"/><path d="M16 17c0-6 4-9 9-9s9 3 9 8c0 7-9 7-9 14" stroke="#fff" stroke-width="4.500"/><circle cx="25" cy="39" r="2.600" fill="#fff" stroke="none"/>'),
};
/** Das Geschenk: Der Deckel ist eine eigene Gruppe und kann aufspringen. */
export const geschenkBild = b => s('<path d="M8 22h32v20H8z" fill="#ff7d5c"/><path d="M20 22h8v20h-8z" fill="#ffd34d"/><g class="deckel"><path d="M24 13C17 3 8 6 11 11c2 3 8 3 13 2zM24 13c7-10 16-7 13-2-2 3-8 3-13 2z" fill="#ffd34d"/><path d="M5 13h38v9H5z" fill="#ff9a78"/><path d="M19 13h10v9H19z" fill="#ffe07a"/></g>', b);
/** Vorhängeschloss für alles, was noch zu ist */
export const SCHLOSS = s('<path d="M15 23v-7c0-12 18-12 18 0v7" stroke-width="5" stroke="#8a6a45"/><path d="M9 22h30v20H9z" fill="#ffd34d"/><path d="M24 29v6" stroke-width="4"/>', 26);
export const FUSS = s('<path d="M13 30c-5-8-3-20 3-20s7 10 4 19zM12 34l8-1c1 8-7 9-8 1z" fill="#e8a868"/><path d="M29 24c-4-8-2-19 4-19s7 11 3 20zM29 28l8 1c0 8-8 7-8-1z" fill="#e8a868"/>', 28), SCHAUFEL = s('<path d="M34 6 22 22" stroke="#a5683a" stroke-width="6"/><path d="M30 3l9 7" stroke="#6b7278" stroke-width="5"/><path d="M14 19l13 10-6 12C12 44 5 38 6 29z" fill="#c6d2da"/>', 28), DREH = s('<path d="M38 24a14 14 0 1 1-5-11" stroke="#2d7d46" stroke-width="5"/><path d="M35 4v11H24" stroke="#2d7d46" stroke-width="5"/>', 26);
