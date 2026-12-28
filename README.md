# Die Schöpfung · Klasse 6 (Prototyp)

**Spielen:** https://simfischer.github.io/Die-Schoepfung-Klasse-6/

3D-Lernspiel zum Abschluss der Einheit Schöpfung, Religion Klasse 6. Gedacht für zwei Kinder an einem iPad im Querformat.

**Enthalten:** eine Station (Fernrohr mit den Bilderrahmen „Wie?“ und „Warum?“), ein Problem (Müll im Fluss, Erde-Rat) und das Finale „Der siebte Tag“.

## Starten
Doppelklick auf `start.cmd`, der Browser öffnet sich. Das schwarze Fenster offen lassen. Ein Doppelklick auf `index.html` reicht nicht. Für iPads braucht es GitHub Pages: alle Dateien dieses Ordners in ein Repository legen und Pages einschalten.

## Zusätze zur Adresse
| Zusatz | Wirkung |
|---|---|
| `?start=stimmen` | beginnt beim Müll im Fluss |
| `?start=rat` | beginnt vor dem Erde-Rat |
| `?start=ruhe` | beginnt vor dem siebten Tag |
| `?start=frei` | freies Umsehen |
| `?leistung` | zeigt die Bilder pro Sekunde |

Mit `?start` bleibt der gespeicherte Spielstand unberührt.

## Texte ändern
Fast alle Texte stehen in `inhalte.js`.

## Daten
Keine Anmeldung, kein Tracking, keine fremden Server. Nur der Spielstand liegt im Browser. Der Satz „Ich nehme mir vor, …“ wird nicht gespeichert.

## Quellen
| Was | Von | Lizenz |
|---|---|---|
| Menschen (KayKit Adventurers, Character Animations) | Kay Lousberg | CC0 1.0 |
| Tiere (Ultimate Animated Animals) | Quaternius | CC0 1.0 |
| three.js | three.js-Autoren | MIT, siehe `vendor/LICENSE-three.txt` |

Die Modelldateien stammen aus dem Repository „M-rchenland“. Planet, Häuser und Pflanzen entstehen im Code.
