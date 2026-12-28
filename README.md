# Die Schöpfung · Klasse 6

**Spielen:** https://simfischer.github.io/Die-Schoepfung-Klasse-6/

3D-Lernspiel zum Abschluss der Einheit Schöpfung, Religion Klasse 6. Gedacht für zwei Kinder an einem iPad im Querformat.

**Für Lehrkräfte** (Überblick, Klassen-Link, Lösungen): https://simfischer.github.io/Die-Schoepfung-Klasse-6/lehrkraft.html

**Enthalten:**
- Vorspann: die sieben Tage aus 1. Mose 1, vom schwarzen Bildschirm bis zum fertigen Planeten
- fünf Orte: Fernrohr (Wie und Warum), Zeitweg, Garten (1. Mose 2), Theater (Babylon), Spiegelsee (Ebenbild)
- Erde-Rat mit sechs Problemen: Fluss, Wiese, Wald, Schulweg, Müllberg, helle Nacht. Drei gehören zum Spiel, die übrigen sind freiwillig. Nach jeder Entscheidung sieht man, was ein Jahr später daraus geworden ist.
- Finale „Der siebte Tag“
- Extras: Müll sammeln, sechs kleine Tiere entdecken, Staunlabor (Kombinierspiel mit 112 Dingen, fünf Reisen und Staunfragen zur Wiederholung), Reisebuch mit Merkwort

Auf dem iPad in Safari über „Teilen“ und „Zum Home-Bildschirm“ als App ablegen. Nach dem ersten Laden läuft das Spiel auch ohne Internet. Das Spiel hat keinen Ton.

## Starten
Doppelklick auf `start.cmd`, der Browser öffnet sich. Das schwarze Fenster offen lassen. Ein Doppelklick auf `index.html` reicht nicht. Für iPads braucht es GitHub Pages: alle Dateien dieses Ordners in ein Repository legen und Pages einschalten.

## Zusätze zur Adresse
| Zusatz | Wirkung |
|---|---|
| `?ohne=garten,wiese` | lässt Teile weg: `prolog`, `fernrohr`, `zeitweg`, `garten`, `theater`, `spiegel`, `fluss`, `wiese`, `wald`, `schulweg`, `muellberg`, `nacht`, `labor` |
| `?start=wald` | springt direkt zu einem Teil, zusätzlich `staunen`, `ruhe`, `frei` |
| `?leistung` | zeigt die Bilder pro Sekunde |

Mit `?start` bleibt der gespeicherte Spielstand unberührt.

## Texte ändern
Fast alle Texte und Lösungen stehen in `inhalte.js`. Die Seite für Lehrkräfte übernimmt Änderungen von selbst.

## Daten
Keine Anmeldung, kein Tracking, keine fremden Server. Nur der Spielstand liegt im Browser. Der Satz „Ich nehme mir vor, …“ wird nicht gespeichert.

## Quellen
| Was | Von | Lizenz |
|---|---|---|
| Menschen (KayKit Adventurers, Character Animations) | Kay Lousberg | CC0 1.0 |
| Tiere (Ultimate Animated Animals) | Quaternius | CC0 1.0 |
| three.js | three.js-Autoren | MIT, siehe `vendor/LICENSE-three.txt` |

Die Modelldateien stammen aus dem Repository „M-rchenland“. Planet, Häuser und Pflanzen entstehen im Code.
