# Die Schöpfung · Klasse 6

**Spielen:** https://simfischer.github.io/Die-Schoepfung-Klasse-6/

3D-Lernspiel zum Abschluss der Einheit Schöpfung, Religion Klasse 6. Gedacht für zwei Kinder an einem iPad im Querformat.

**Für Lehrkräfte** (Überblick, Klassen-Link, Lösungen, nur mit Code): https://simfischer.github.io/Die-Schoepfung-Klasse-6/lehrkraft.html

**Enthalten:**
- Vorspann: die sieben Tage aus 1. Mose 1, vom schwarzen Bildschirm bis zum fertigen Planeten
- fünf Orte: Fernrohr (Wie und Warum), Zeitweg, Garten (1. Mose 2), Theater (Babylon), Spiegelsee (Ebenbild)
- Erde-Rat mit sechs Problemen: Fluss, Wiese, Wald, Schulweg, Müllberg, helle Nacht. Drei gehören zum Spiel, die übrigen sind freiwillig. Nach jeder Entscheidung sieht man, was ein Jahr später daraus geworden ist.
- Finale „Der siebte Tag“
- Extras: Müll sammeln, zwölf Tiere entdecken und benennen (1. Mose 2), Staunlabor (Kombinierspiel mit 123 Dingen, fünf Reisen, Staunfragen und eigenen Erfindungen), Reisebuch mit Merkwort
- Müll-Aufgaben: Nach 5, 10, 15 und 20 Teilen kommt je eine kurze Aufgabe dazu (sortieren, was wird daraus, wie lange bleibt es liegen, was ist am besten). Sie lassen sich verschieben und im Reisebuch nachholen.
- Der Laborplanet: Jede Entdeckung verändert ihn. Wind zieht darüber hinweg, Regen fällt aus Wolken, Tiere leben in ihrem Lebensraum, aus einem Haus wird ein Dorf, mit der Zeit wechseln Tag und Nacht. Von Menschen Gemachtes erscheint erst, wenn es Menschen gibt. Was wo liegt, steht in `laborkarte.js`. Mit zwei Fingern kommt man näher heran. Nach dem Finale steht das Labor als eigener Knopf oben bereit.
- Hilfen im Staunlabor: Der Knopf „Was geht noch?“ zeigt nur Dinge, die sofort etwas Neues ergeben. Nach der ersten Wahl bleiben höchstens sechs Karten. Ein Tipp auf ein Reiseziel gibt dazu einen Hinweis.
- Euer Garten: den Planeten selbst bepflanzen und mit stapelbaren Blöcken bebauen. Wilde Tiere ziehen ein, wenn ihr Lebensraum stimmt, und lassen sich danach auch selbst hinsetzen.
- Freischalten: Gesammelter Müll, besuchte Orte, gelöste Probleme und entdeckte Tiere bringen neue Kleidung, Begleiter und Bauteile. Die Bedingungen stehen in `inhalte.js` (`KISTE` und `GARTEN.ab`).
- Steuerung für das quer liegende iPad: links ein Steuerpad zum Laufen und Schwimmen, rechts mit dem Daumen umsehen. Antippen geht weiterhin.
- Fahrräder (das erste ab 12 Müllteilen, vier weitere durch Müll, Erde-Rat, Tiere und das Staunlabor) und Ruderboote (an zwölf Stegen): schneller unterwegs ohne Motor. Vom Boot aus springen Wale und Delfine.
- Inseln: Vogelinsel (Vögel mit dem Fernglas beobachten) und Bauinsel erreicht man nur mit dem Boot. Eigene Inseln lassen sich beim Gärtnern im Meer aufschütten.
- Geschenke: Es gibt sie nur an wenigen Etappen (6, 12, 18 und 24 Müllteile, 4, 8 und 12 Tiere, 1, 3 und 5 Orte). Neues wird als Geschenk ausgepackt und kann sofort ausprobiert werden. Eine kurze Übung führt ins Gärtnern ein: drei Blumen pflanzen, Schmetterlinge anlocken, Blöcke stapeln.
- Tutorial zum Mitmachen: laufen, umsehen, Müll sammeln, erste Aufgabe finden
- Tauchgang am Steg im Süden: selbst durchs Riff schwimmen, acht Meerestiere finden, Plastik bergen, eine Schildkröte befreien und mit Delfinen schwimmen, passend zum fünften Tag

Auf dem iPad in Safari über „Teilen“ und „Zum Home-Bildschirm“ als App ablegen. Nach dem ersten Laden läuft das Spiel auch ohne Internet. Das Spiel hat keinen Ton.

## Starten
Doppelklick auf `start.cmd`, der Browser öffnet sich. Das schwarze Fenster offen lassen. Ein Doppelklick auf `index.html` reicht nicht. Für iPads braucht es GitHub Pages: alle Dateien dieses Ordners in ein Repository legen und Pages einschalten.

## Zusätze zur Adresse
| Zusatz | Wirkung |
|---|---|
| `?ohne=garten,wiese` | lässt Teile weg: `prolog`, `fernrohr`, `zeitweg`, `garten`, `theater`, `spiegel`, `fluss`, `wiese`, `wald`, `schulweg`, `muellberg`, `nacht`, `labor`, `gestalten`, `riff` |
| `?start=wald` | springt direkt zu einem Teil, zusätzlich `staunen`, `ruhe`, `frei`, `labor`, `gestalten`, `riff` |
| `?leistung` | zeigt die Bilder pro Sekunde |

Mit `?start` bleibt der gespeicherte Spielstand unberührt.

## Texte ändern
Fast alle Texte und Lösungen stehen in `inhalte.js`. Die Seite für Lehrkräfte übernimmt Änderungen von selbst.

## Daten
Keine Anmeldung, kein Tracking, keine fremden Server. Nur der Spielstand liegt im Browser. Dazu gehören auch der Garten, Tiernamen und Erfindungen. Der Satz „Ich nehme mir vor, …“ wird nicht gespeichert.

## Quellen
| Was | Von | Lizenz |
|---|---|---|
| Menschen (Mini Characters) | Kenney (www.kenney.nl) | CC0 1.0 |
| Tiere (Ultimate Animated Animals, Farm Animals, Animated Fish Pack) | Quaternius | CC0 1.0 |
| three.js | three.js-Autoren | MIT, siehe `vendor/LICENSE-three.txt` |

Die Modelldateien stammen aus dem Repository „M-rchenland“. Planet, Häuser und Pflanzen entstehen im Code.
