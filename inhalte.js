/* Alle Texte des Spiels. Nur den Text zwischen den Anführungszeichen ändern. */
export const TITEL = {
  name: 'Die Schöpfung', satz: 'Ein kleiner Planet. Erst staunen, dann hüten.', start: 'Spiel starten', weiter: 'Weiterspielen', neu: 'Neu beginnen', code: 'Merkwort eingeben',
  wahl: 'Wer soll eure Spielfigur sein?', figuren: { kindA: 'Mädchen', kindB: 'Junge' },
};
export const HILFE = ['Tippt auf den Boden, um dorthin zu laufen.', 'Zieht mit dem Finger, um euch umzusehen. Mit zwei Fingern kommt ihr näher heran.', 'Der gelbe Pfeil zeigt zur nächsten Aufgabe. Gelbe Zeichen schweben über allen Aufgaben, blaue über Extras.', 'Lauft über herumliegenden Müll, um ihn einzusammeln.', 'Am Computer gehen auch die Pfeiltasten und Enter.'];
export const ZIELE = { staunen: 'Entdeckt den Planeten', stimmen: 'Hört euch um:', rat: 'Geht zum Feuerkreis. Dort tagt der Erde-Rat.', ruhe: 'Geht zur Bank unter dem rosa Baum.', frei: 'Ihr könnt euch weiter umsehen.' };

/* ---------- Vorspann: die sieben Tage nach 1. Mose 1 ---------- */
export const PROLOG = {
  anfang: ['Vor langer Zeit, in der Fremde in Babylon, erzählt ein Priester den Kindern:', '„Am Anfang schuf Gott Himmel und Erde. Die Erde war leer und wüst, und es war finster.“'],
  auftrag: 'Erinnert ihr euch? Wählt aus, was der Priester als Nächstes erzählt.',
  kehrvers: 'Und Gott sah, dass es gut war.',
  tage: [
    { titel: 'Licht und Dunkelheit', text: ['Da sprach Gott: „Es werde Licht!“', 'Und es wurde hell. Gott trennte das Licht von der Dunkelheit.'], gut: true },
    { titel: 'Der Himmel über dem Wasser', text: ['Gott machte ein Gewölbe, den Himmel.', 'Er trennte das Wasser oben vom Wasser unten.'], tipp: 'Bisher gibt es nur Licht, Dunkelheit und Wasser. Es fehlt noch etwas über dem Wasser.' },
    { titel: 'Land, Meer und Pflanzen', text: ['Gott sprach: „Das Wasser soll sich sammeln, damit das trockene Land sichtbar wird!“', 'Auf dem Land ließ Gott Gras, Pflanzen und Bäume wachsen.'], gut: true, tipp: 'Schaut auf die Erde: Überall ist noch Wasser. Worauf könnte man stehen?' },
    { titel: 'Sonne, Mond und Sterne', text: ['Gott setzte zwei große Lichter an den Himmel: eines für den Tag und eines für die Nacht.', 'Dazu die Sterne.'], gut: true, tipp: 'Erst kommen die Lichter am Himmel, danach das Leben im Wasser und in der Luft.' },
    { titel: 'Fische und Vögel', text: ['Gott ließ das Wasser voller Fische sein und den Himmel voller Vögel.', 'Er segnete sie.'], gut: true, tipp: 'Das Wasser und der Himmel sind noch leer.' },
    { titel: 'Landtiere und Menschen', text: ['Gott schuf die Tiere auf dem Land.', 'Zuletzt schuf Gott den Menschen als sein Bild, als Mann und Frau. Er segnete sie und vertraute ihnen die Erde an.'], schluss: 'Gott sah alles an, was er gemacht hatte: Es war sehr gut.', tipp: 'Auf dem Land lebt noch niemand.' },
    { titel: 'Ruhe', text: ['Am siebten Tag ruhte Gott von all seiner Arbeit.', 'Er segnete diesen Tag und machte ihn zu einem heiligen Tag.'], tipp: 'Alles ist da. Was fehlt nach sechs Tagen Arbeit?' },
  ],
  ende: ['So erzählt es 1. Mose 1. Der Text will nicht erklären, wie die Welt genau entstanden ist.', 'Er will Mut machen: Gott hat die Welt gewollt, und sie ist gut.', 'Jetzt seid ihr dran. Schaut euch diesen Planeten an!'],
  merksatz: '1. Mose 1 erzählt in sieben Tagen, dass Gott alles erschaffen hat. Der Text wurde für die Menschen im Exil in Babylon geschrieben und will ihnen Mut machen.',
};

/* ---------- Fünf Stationen ---------- */
export const STATIONEN = {
  fernrohr: { name: 'Das Fernrohr', wo: 'auf dem Hügel', knopf: 'Zum Fernrohr',
    anfang: [
      ['Mia', 'Da seid ihr ja! Ich will Astronautin werden. Mit dem Fernrohr finde ich heraus, wie alles funktioniert.'],
      ['Opa Karl', 'Und ich schaue hindurch und staune. Wir sehen dasselbe und erzählen doch etwas anderes.'] ],
    erklaerung: { titel: 'Eure Aufgabe am Fernrohr', text: 'Ihr seht gleich drei Dinge: den Mond, einen Baum und euch selbst. Dazu lest ihr nacheinander Sätze. Entscheidet bei jedem Satz: Welche Frage beantwortet er?',
      wie: ['Wie?', 'Der Satz erklärt, wie etwas ist oder funktioniert. Man kann es beobachten, messen oder berechnen.', '„Unsere Oma ist klein und hat graue Locken.“'],
      warum: ['Warum?', 'Der Satz erzählt, was etwas bedeutet oder warum es wertvoll ist. Hier spricht der Glaube oder das Herz.', '„Unsere Oma hört uns immer zu.“'], beispiel: 'Beispiel:', knopf: 'Verstanden, los geht’s' },
    auftrag: 'Welche Frage beantwortet dieser Satz? Tippt auf „Wie?“ oder „Warum?“.',
    rahmen: { wie: ['Wie?', 'So ist es. Das kann man messen.'], warum: ['Warum?', 'Das bedeutet es. Das kann man glauben.'] },
    dinge: [
      { was: 'mond', name: 'Der Mond', saetze: [
        ['wie', 'Der Mond ist etwa 384 000 Kilometer von uns entfernt.', 'Richtig: Wie? Entfernungen kann man messen.'],
        ['warum', 'Gott hat den Mond als Licht für die Nacht an den Himmel gesetzt.', 'Richtig: Warum? Davon erzählt 1. Mose 1. Es ist ein Satz des Glaubens.'],
        ['wie', 'Der Mond leuchtet nicht selbst. Die Sonne strahlt ihn an.', 'Richtig: Wie? Das kann man beobachten und nachprüfen.'] ] },
      { was: 'baum', name: 'Der alte Baum', saetze: [
        ['warum', 'Der Baum ist ein Geschenk, für das ich Danke sage.', 'Richtig: Warum? Der Satz sagt, was der Baum jemandem bedeutet.'],
        ['wie', 'An den Ringen im Stamm kann man zählen, wie alt ein Baum ist.', 'Richtig: Wie? Zählen gehört zum Beobachten und Messen.'] ] },
      { was: 'mensch', name: 'Und das seid ihr', saetze: [
        ['wie', 'Den Homo sapiens gibt es seit ungefähr 300 000 Jahren.', 'Richtig: Wie? Das haben Forschende an alten Funden herausgefunden.'],
        ['warum', 'Jeder Mensch ist ein Ebenbild Gottes und wertvoll.', 'Richtig: Warum? Wie viel ein Mensch wert ist, zeigt kein Messgerät.'] ] } ],
    nein: { wie: 'Schaut noch einmal hin: Hier wird etwas beobachtet, gezählt oder gemessen.', warum: 'Schaut noch einmal hin: Kann man das messen? Oder sagt der Satz, was etwas bedeutet?' },
    frage: 'Mia fragt: „Und wer hat jetzt recht, Opa oder ich?“',
    antworten: [ ['Nur Mia. Alles andere ist ausgedacht.', false, 'Mia', 'Hm. Aber dass Opa staunt und dankt, ist doch nicht falsch.'], ['Nur Opa Karl. Messen bringt nichts.', false, 'Opa Karl', 'Na, na. Mias Zahlen stimmen schon.'], ['Beide. Sie beantworten verschiedene Fragen.', true, 'Opa Karl', 'Genau. Zwei Bilderrahmen, ein Mond.'] ],
    merksatz: 'Die Naturwissenschaft fragt, wie die Welt entstanden ist. Der Glaube fragt, warum es die Welt gibt und wer dahintersteht. Beide schauen durch einen anderen Bilderrahmen. Deshalb widersprechen sie sich nicht.' },

  zeitweg: { name: 'Der Weg der Zeit', wo: 'im Westen, hinter der Bank', knopf: 'Mit Markus sprechen',
    anfang: [ ['Markus', 'Hallo! Ich bin Dinofan. In der Bibel kommen Dinos ja gar nicht vor. Also habe ich nachgeforscht.'], ['Markus', 'Dieser Weg ist zehn Meter lang. Er erzählt die ganze Geschichte der Welt, vom Urknall bis heute. Lauft ihr ihn mit mir?'] ],
    auftrag: 'Was geschah als Nächstes? Wählt aus, dann lauft ihr auf dem Zeitweg weiter.',
    schritte: [
      { m: 0, name: 'Der Urknall', wann: 'vor 13,8 Milliarden Jahren', wo: 'Hier beginnt der Weg.' },
      { m: .14, name: 'Die ersten Sterne', wann: 'vor 13,6 Milliarden Jahren', wo: 'Das sind nur 14 Zentimeter.' },
      { m: 6.7, name: 'Die Erde entsteht', wann: 'vor 4,6 Milliarden Jahren', wo: 'Ihr seid 6,70 Meter weit gelaufen.' },
      { m: 7.5, name: 'Erstes Leben im Wasser', wann: 'vor 3,5 Milliarden Jahren', wo: 'Das ist bei 7,50 Meter.' },
      { m: 9.83, name: 'Die Dinosaurier', wann: 'vor 230 Millionen Jahren', wo: 'Es fehlen nur noch 17 Zentimeter bis heute.' },
      { m: 9.95, name: 'Erste Vorfahren der Menschen', wann: 'vor 7 Millionen Jahren', wo: 'Das ist einen halben Zentimeter vor dem Ende.' },
      { m: 10, name: 'Der Mensch (Homo sapiens)', wann: 'vor 300 000 Jahren', wo: 'Uns gibt es erst seit den letzten 0,2 Millimetern!' } ],
    nein: 'Noch nicht. Davor ist noch etwas anderes passiert.', schon: 'Das war schon. Schaut auf dem Weg zurück.',
    ende: [ ['Markus', 'Verrückt, oder? Den Menschen gibt es erst ganz am Schluss. Das ist in 1. Mose 1 übrigens auch so.'], ['Markus', 'Aber die Bibel misst keine Jahre. Sie will etwas anderes sagen. Für das Wie frage ich die Naturwissenschaft.'] ],
    merksatz: 'Die Naturwissenschaft beobachtet, misst und rechnet. Sie erklärt, wie die Welt und das Leben entstanden sind. Diese langsame Entwicklung des Lebens nennt man Evolution.' },

  garten: { name: 'Der Garten', wo: 'im Nordosten, jenseits des Flusses', knopf: 'Mit Martina sprechen',
    anfang: [ ['Martina', 'Willkommen im Garten! Wusstet ihr, dass die Bibel zwei Schöpfungserzählungen hat?'], ['Martina', 'Die mit den sieben Tagen habt ihr schon gesehen. Die andere steht in 1. Mose 2 und spielt in einem Garten. Dort ist die Reihenfolge anders.'] ],
    ordnen: { titel: 'Die Reihenfolge in 1. Mose 2', auftrag: 'Was erschafft Gott in der Garten-Erzählung zuerst, was danach? Tippt die Karten in der richtigen Reihenfolge an.', karten: ['Der Mann', 'Der Garten mit Pflanzen', 'Die Tiere', 'Die Frau'],
      nein: ['Diesmal beginnt es nicht mit den Pflanzen oder Tieren. Gott formt zuerst jemanden aus Erde.', 'Gott braucht nun einen Ort, an dem der Mensch leben kann.', 'Der Mensch soll nicht allein sein. Wer kommt zuerst zu ihm und bekommt von ihm Namen?', ''],
      fertig: 'Genau. In 1. Mose 1 ist es anders: Da kommen erst die Pflanzen, dann die Tiere und zuletzt Mann und Frau.' },
    sortieren: { titel: 'Welche Erzählung ist das?', auftrag: 'Zu welcher Erzählung gehört dieser Satz? Tippt sie an.', rahmen: { eins: ['1. Mose 1', 'Die sieben Tage'], zwei: ['1. Mose 2', 'Der Garten'] },
      saetze: [ ['eins', 'Gott erschafft alles durch sein Wort.', 'Richtig. „Gott sprach …“ heißt es an jedem Tag.'], ['zwei', 'Gott formt den Menschen aus Erde und schenkt ihm Atem.', 'Richtig. Gott ist ganz nah und arbeitet mit den Händen.'], ['zwei', 'Der Mensch soll den Garten bebauen und bewahren.', 'Richtig. Das steht in 1. Mose 2,15.'], ['eins', 'Am Ende ruht Gott.', 'Richtig. Das ist der siebte Tag.'] ],
      nein: { eins: 'Überlegt: Klingt das nach dem Text mit den sieben Tagen?', zwei: 'Überlegt: Klingt das nach dem Garten?' } },
    frage: 'Martina fragt: „Warum haben die Menschen beide Erzählungen aufgeschrieben?“',
    antworten: [ ['Sie haben nicht gemerkt, dass es zwei sind.', false, 'Martina', 'Doch, sie kannten beide sehr gut.'], ['Beide waren ihnen wichtig. Zusammen zeigen sie mehr über Gott.', true, 'Martina', 'Ja! Gott ist groß und ordnet die Welt. Und Gott ist nah und schenkt Atem.'], ['Eine ist richtig und eine ist falsch.', false, 'Martina', 'Sie wollen beide nicht erklären, wie die Welt genau entstanden ist. Also muss auch keine falsch sein.'] ],
    merksatz: 'In der Bibel gibt es zwei Schöpfungserzählungen. Sie erzählen unterschiedlich. 1. Mose 1 zeigt: Gott ist groß. 1. Mose 2 zeigt: Gott ist nah.' },

  theater: { name: 'Das Theater', wo: 'im Süden, hinter dem Dorf', knopf: 'Mit Ronja sprechen',
    anfang: [ ['Ronja', 'Gut, dass ihr kommt! Wir proben ein Stück. Es spielt in Babylon, vor mehr als 2500 Jahren.'], ['Ronja', 'Die Menschen aus Jerusalem wurden dorthin verschleppt. Die Babylonier lachen über ihren Gott. Ihr spielt den Priester, der ihnen antwortet.'] ],
    auftrag: 'Ihr seid der Priester. Welche Antwort aus 1. Mose 1 passt zu diesem Spruch?', sprecher: 'Ronja als Babylonierin',
    paare: [ ['Sonne und Mond sind mächtige Götter!', 'Gott hat Sonne und Mond als Lichter an den Himmel gesetzt.'], ['Die Welt entstand aus einem Kampf der Götter!', 'Gott schafft ohne Kampf, nur durch sein Wort.'], ['Die Menschen sind bloß Diener der Götter!', 'Der Mensch ist Gottes Ebenbild. Gott segnet ihn.'], ['Euer Gott hat verloren!', 'Gott hat Himmel und Erde gemacht. Ihm gehört alles.'] ],
    ja: 'Bravo, das sitzt!', nein: 'Das stimmt zwar, passt aber nicht zu diesem Spruch. Achtet darauf, worum es geht.',
    ende: [ ['Ronja', 'Applaus! Jetzt verstehe ich es: Der Text war eine Antwort. Er sollte den Menschen in der Fremde Mut machen.'] ],
    merksatz: '1. Mose 1 ist ein Glaubens- und Mutmach-Text. Er sagt: Unser Gott hat alles erschaffen. Die Welt ist gut, und jeder Mensch ist wertvoll.' },

  spiegel: { name: 'Der Spiegelsee', wo: 'im Norden, am See', knopf: 'Mit Fiete sprechen',
    anfang: [ ['Fiete', 'Ach, ihr seid es. Ich schaue nur ins Wasser. Da sieht man sich selbst.'], ['Fiete', 'Beim Sport wurde ich wieder als Letzter gewählt. Einer hat gesagt, mit mir verliert man immer. Vielleicht bin ich wirklich nichts wert.'] ],
    fragen: [
      { auftrag: 'Was sagt ihr zu Fiete?', antworten: [ ['Dann musst du eben mehr trainieren.', false, 'Fiete', 'Und wenn ich trotzdem langsam bleibe? Bin ich dann weniger wert?'], ['Nimm es nicht so ernst.', false, 'Fiete', 'Es tut aber weh. Ich wünschte, das würde jemand sehen.'], ['Das war gemein. Du bist wertvoll, egal wie schnell du läufst.', true, 'Fiete', 'Danke. Das hat noch keiner so gesagt. Aber woher wisst ihr das?'] ] },
      { auftrag: 'Früher galt im Alten Orient nur einer als Bild Gottes. Was sagt die Bibel? Wer ist Bild Gottes?', antworten: [ ['Nur der König', false, 'Fiete', 'So dachte man damals. In 1. Mose 1 steht aber etwas anderes, oder?'], ['Nur besonders gute Menschen', false, 'Fiete', 'Dann müsste ich mir das erst verdienen. Steht das wirklich so da?'], ['Jeder Mensch', true, 'Fiete', 'Jeder? Dann bin ich das auch!'] ] },
      { auftrag: 'Fiete fragt: „Heißt Ebenbild, dass Gott so aussieht wie ich?“', antworten: [ ['Ja, Gott hat dein Gesicht.', false, 'Fiete', 'Aber wir sehen doch alle verschieden aus.'], ['Nein. Es heißt: Du gehörst zu Gott und bist gewollt.', true, 'Fiete', 'Gewollt. Das ist ein schönes Wort.'] ] } ],
    ende: [ ['Fiete', 'Wisst ihr was? Morgen sage ich das auch dem, der gestern allein am Rand stand.'] ],
    merksatz: 'Nach 1. Mose 1 ist jeder Mensch ein Ebenbild Gottes. Gemeint ist nicht sein Aussehen, sondern seine besondere Beziehung zu Gott. Deshalb besitzt jeder Mensch eine unverlierbare Würde und ist wertvoll.' },
};

/* ---------- Drei Entscheidungen im Erde-Rat ---------- */
export const RAT = {
  uebergang: [ ['Opa Karl', 'Ihr habt gestaunt und viel entdeckt. In der Bibel vertraut Gott den Menschen die Erde an. Sie sollen sie bebauen und bewahren.'], ['Mia', 'Ob das immer so gut klappt? Lasst uns sehen, was in einem Jahr ist.'] ],
  frage: 'Was beschließt ihr?', regel: 'Eure Kraft reicht in diesem Jahr für zwei Vorhaben. Was ihr einführt, bleibt bestehen.', knopf: 'So machen wir es', nachher: 'Ein Jahr später',
  nochmal: 'Etwas zu hüten braucht Geduld. Der Rat kann noch einmal tagen.', wieder: 'Noch einmal beraten',
  fluss: { name: 'Der kranke Fluss', ziel: 'Der Fluss ist krank.', zeit: 'Ein Jahr ist vergangen.', anfang: ['Mia', 'Im Fluss schwimmt überall Müll! Fragt alle, die am Fluss leben. Danach treffen wir uns am Feuerkreis.'],
    stimmen: {
      jette: { name: 'Jette, Fischerin', kurz: 'Jette', knopf: 'Mit Jette sprechen', texte: ['Heute hatte ich drei Flaschen und eine Tüte im Netz. Und keinen einzigen Fisch.', 'Wir müssen den Müll herausholen. Aber wenn jeden Tag neuer kommt, fische ich bis in alle Ewigkeit.'] },
      hinnerk: { name: 'Hinnerk, Bauer', kurz: 'Hinnerk', knopf: 'Mit Hinnerk sprechen', texte: ['Auf dem Markt packe ich alles in Plastik. Das ist billig und geht schnell.', 'Der Wind weht es dann in den Fluss. Allein ändere ich das nicht. Wenn alle mitmachen, bin ich dabei.'] },
      malik: { name: 'Malik', kurz: 'Malik', knopf: 'Mit Malik sprechen', texte: ['Früher haben wir hier gebadet. Jetzt dürfen wir nicht mehr ins Wasser.', 'Ich habe das meiste davon gar nicht hineingeworfen. Aber ausbaden müssen wir es, und die Kinder nach uns auch.'] },
      hirsch: { name: 'Der Hirsch', kurz: 'der Hirsch', knopf: 'Den Hirsch beobachten', texte: ['Der Hirsch geht ans Ufer. Er schnuppert am Wasser und zieht den Kopf zurück.', 'Er trinkt nicht. Sagen kann er euch nichts. Im Rat muss jemand für ihn sprechen.'] } },
    grund: { frage: 'Der Erde-Rat ist eröffnet. Warum kümmert ihr euch um den Fluss?', wahl: [ ['Weil die Welt Gottes Schöpfung ist und uns anvertraut wurde.', 'Viele Christinnen und Christen sagen das so. Es passt zu 1. Mose 2,15: Der Mensch soll den Garten bebauen und bewahren.'], ['Weil wir Verantwortung für alle haben, die nach uns hier leben.', 'Das sagen viele Menschen, ob sie glauben oder nicht.'], ['Aus beiden Gründen.', 'Zwei Gründe, ein Ziel. So können alle im Rat zusammenarbeiten.'] ] },
    plaene: { sammeln: ['Alle holen den Müll heraus', 'Ein großer Sammeltag für das ganze Dorf.'], markt: ['Markt ohne Wegwerfplastik', 'Alle bringen Körbe und Dosen mit.'], schild: ['Schilder aufstellen', '„Bitte keinen Müll in den Fluss!“'], zaun: ['Den Fluss einzäunen', 'Niemand kommt mehr ans Ufer.'], zaunweg: ['Den Zaun wieder abbauen', 'Menschen und Tiere kommen ans Wasser.'] },
    folgen: { gut: 'Der Fluss ist klar. Die Fische sind zurück, und der Hirsch trinkt wieder. Ihr habt den alten Müll herausgeholt und dafür gesorgt, dass kaum neuer dazukommt.', zaun: 'Das Wasser ist sauber. Aber der Hirsch steht vor dem Zaun und kommt nicht heran. Malik kann auch nicht baden.', zaunMuell: 'Der Zaun hält Tiere und Kinder fern. Der Wind weht den Müll trotzdem hinein.', neu: 'Der Fluss war kurz sauber. Doch vom Markt kommt immer neuer Müll nach.', neuSchild: 'Der Fluss war kurz sauber. Manche beachten die Schilder. Vom Markt weht aber weiter Plastik hinein.', alt: 'Es kommt kaum noch neuer Müll dazu. Aber der alte schwimmt noch immer im Fluss.', schlimm: 'Im Fluss hat sich kaum etwas verändert. Der alte Müll ist noch da, und neuer kommt dazu.' } },
  wiese: { name: 'Die stille Wiese', ziel: 'Die Wiesen sind still.', zeit: 'Wieder vergeht ein Jahr.', anfang: ['Mia', 'Hört ihr das? Nein? Genau: Es summt nicht mehr. Und fast alle Blumen sind weg. Fragt nach, was passiert ist!'],
    stimmen: {
      alma: { name: 'Alma, Imkerin', kurz: 'Alma', knopf: 'Mit Alma sprechen', texte: ['Meine Bienenkästen sind fast leer. Die Bienen finden keine Blüten mehr.', 'Und das Spritzmittel auf den Feldern macht sie krank. Neue Bienen kaufen? Die hätten ja dasselbe Problem.'] },
      hinnerk: { name: 'Hinnerk, Bauer', kurz: 'Hinnerk', knopf: 'Mit Hinnerk sprechen', texte: ['Ich habe jede Ecke gemäht, damit es ordentlich aussieht. Und gespritzt, damit keine Käfer kommen.', 'Ich muss von meiner Ernte leben. Wenn ich weniger spritze, brauche ich Leute, die mir helfen.'] },
      martina: { name: 'Martina', kurz: 'Martina', knopf: 'Mit Martina sprechen', texte: ['Seht euch die Bäume an: kein einziger Apfel!', 'Wenn keine Biene die Blüten besucht, wächst kein Obst. Ich hätte nie gedacht, dass so kleine Tiere so wichtig sind.'] } },
    grund: { frage: 'Bienen können im Rat nicht sprechen. Was würde eine Biene sagen?', wahl: [ ['„Auch ich gehöre zu dem, was Gott gut genannt hat.“', 'In 1. Mose 1 heißt es bei den Tieren: „Und Gott sah, dass es gut war.“ Tiere sind also wertvoll, nicht nur nützlich.'], ['„Ohne mich habt ihr bald keine Äpfel mehr.“', 'Stimmt. Viele Obst- und Gemüsesorten brauchen Insekten, die sie bestäuben.'], ['„Ich brauche Blüten und saubere Luft. Mehr nicht.“', 'Das ist ein guter Hinweis für eure Entscheidung.'] ] },
    plaene: { streifen: ['Blumen wachsen lassen', 'An allen Wegen und Feldern bleiben Blühstreifen stehen.'], ohnegift: ['Kein Gift mehr spritzen', 'Alle helfen Hinnerk beim Jäten und Absammeln.'], kaesten: ['Neue Bienen kaufen', 'Alma bekommt zehn neue Völker.'], hand: ['Blüten von Hand bestäuben', 'Alle ziehen mit kleinen Pinseln los.'] },
    folgen: { gut: 'Es summt wieder! Überall blüht es, und an den Bäumen hängen Äpfel. Hinnerk hat mit eurer Hilfe genug geerntet, auch ohne Gift.', gift: 'Die Blumen locken Bienen an. Aber das Spritzmittel macht viele von ihnen krank.', hunger: 'Das Gift ist weg. Doch die Wiesen sind kahl gemäht, und die Bienen finden kaum etwas zu fressen.', gekauft: 'Die neuen Bienen sind schon wieder verschwunden. Es gab zu wenige Blüten und zu viel Gift.', hand: 'Ihr habt tagelang mit Pinseln in den Bäumen gesessen. Es gibt genau elf Äpfel. Bienen können das besser.' } },
  wald: { name: 'Der kahle Wald', ziel: 'Der Wald verschwindet.', zeit: 'Noch ein Jahr vergeht.', anfang: ['Mia', 'Schaut mal nach Norden. Da war doch ein Wald! Jetzt stehen dort nur noch Stümpfe. Hört euch um, was los ist.'],
    stimmen: {
      enno: { name: 'Enno, Förster', kurz: 'Enno', knopf: 'Mit Enno sprechen', texte: ['Das Dorf wächst. Alle brauchen Holz für Häuser, Papier und Öfen. Also haben wir gefällt.', 'Ein Baum ist in zehn Minuten gefällt. Zum Wachsen braucht er viele Jahrzehnte. Wir haben mehr genommen, als nachwächst.'] },
      malik: { name: 'Malik', kurz: 'Malik', knopf: 'Mit Malik sprechen', texte: ['Mein Opa hat in diesem Wald ein Baumhaus gebaut. Ich wollte auch eins bauen.', 'Wenn ihr heute Bäume pflanzt, bin ich erwachsen, bis man darin klettern kann. Aber dann klettern eben meine Kinder.'] },
      hirsch: { name: 'Der Hirsch', kurz: 'der Hirsch', knopf: 'Den Hirsch beobachten', texte: ['Der Hirsch steht zwischen den Stümpfen. Er findet keinen Schatten und kein Versteck.', 'Er lauscht. Kein Vogel ruft.'] } },
    grund: { frage: 'Wer soll etwas von eurer Entscheidung haben?', wahl: [ ['Wir. Wir brauchen jetzt Holz.', 'Das stimmt, das Dorf braucht Holz. Die Frage ist, wie viel der Wald verkraftet.'], ['Die Tiere, die im Wald wohnen.', 'In den Schöpfungserzählungen leben Menschen und Tiere zusammen auf der Erde. Der Mensch soll gut für sie sorgen.'], ['Die Menschen, die nach uns kommen.', 'Wer einen Baum pflanzt, denkt an Menschen, die er vielleicht nie kennenlernt.'] ] },
    plaene: { pflanzen: ['Junge Bäume pflanzen', 'Das ganze Dorf gräbt und gießt.'], grenze: ['Nur so viel fällen, wie nachwächst', 'Enno zählt genau mit.'], papier: ['Holz und Papier sparen', 'Hefte vollschreiben, Möbel reparieren.'], sperren: ['Den Wald sperren', 'Niemand darf mehr hinein.'], oeffnen: ['Den Wald wieder öffnen', 'Alle dürfen wieder hinein.'] },
    folgen: { gut: 'Kleine Bäumchen stehen in Reihen, und gefällt wird nur noch wenig. Viel sieht man nach einem Jahr noch nicht. Schaut, was daraus wird!', weiter: 'Die Bäumchen wachsen. Aber es wird immer noch mehr gefällt, als nachwächst.', kahl: 'Es wird kaum noch gefällt. Aber die kahle Fläche ist noch immer kahl. Von allein dauert es sehr lange.', sparen: 'Alle sparen Holz, das hilft. Aber die kahle Fläche bleibt leer.', sperren: 'Niemand darf mehr in den Wald. Auch Malik nicht. Und das Holz kommt jetzt aus dem Nachbarwald, der kleiner wird.', spaeter: 'Zwanzig Jahre später', dann: 'Der Wald ist zurück. Maliks Tochter hat das erste Baumhaus gebaut. Sie weiß gar nicht, dass hier einmal alles kahl war.' } },
  geschafft: 'Drei Jahre lang habt ihr beraten, ausprobiert und verbessert. Hüten heißt nicht, alles sofort richtig zu machen. Es heißt dranzubleiben.',
  merksatz: 'Gott vertraut den Menschen die Erde an. Sie sollen sie bebauen und bewahren (1. Mose 2,15). Christen verstehen das als Auftrag, gut für die Schöpfung zu sorgen. Auch ohne Glauben tragen Menschen Verantwortung für die Erde und für alle, die nach ihnen leben.',
};

/* ---------- Müll sammeln ---------- */
export const SAMMELN = { stand: (n, g) => `Müll gesammelt: ${n} von ${g}`,
  bonus: [ [8, 'Der Fuchs begleitet euch', 'Acht Teile gesammelt! Ein Fuchs hat euch beobachtet. Ab jetzt läuft er mit euch mit.'], [16, 'Ein Blumenkranz', 'Sechzehn Teile gesammelt! Die Kinder im Dorf haben euch einen Blumenkranz geflochten.'], [24, 'Der Regenbogen', 'Der ganze Planet ist sauber! Seht nach oben: ein Regenbogen. In der Bibel ist er das Zeichen dafür, dass Gott die Erde bewahren will (1. Mose 9).'] ] };

/* ---------- Finale ---------- */
export const RUHE = {
  einladung: ['Opa Karl', 'Ihr habt so viel getan. Kommt, setzt euch zu mir. Heute ist der siebte Tag.'], knopf: 'Hinsetzen',
  zeilen: ['Der siebte Tag.', 'Heute gibt es nichts zu tun.', '„Und Gott sah, dass es gut war.“', 'Schaut einfach zu.'], antippen: 'Ihr müsst nichts tun.',
  vorsatz: 'Morgen geht es weiter. Was nehmt ihr euch vor?', beginn: 'Ich nehme mir vor, ', hinweis: 'Euer Satz bleibt nur auf diesem Bildschirm. Er wird nicht gespeichert und nicht verschickt.', fertig: 'In den Himmel schreiben', frei: 'Weiter umsehen',
};
export const BUCH = { titel: 'Euer Reisebuch', leer: 'Hier sammeln sich eure Merksätze.', offen: 'noch nicht besucht', code: 'Merkwort für ein anderes iPad:', codeHinweis: 'Schreibt es auf. Auf der Startseite könnt ihr damit weiterspielen.', codeFalsch: 'Dieses Merkwort gibt es nicht. Prüft die Buchstaben.' };

/* ---------- Staunlabor ---------- */
export const LABOR = { name: 'Das Staunlabor', knopf: 'Ins Staunlabor', auftrag: 'Tippt zwei Dinge an. Vielleicht entsteht etwas Neues. Ihr dürft auch zweimal dasselbe nehmen.', hinweis: 'Die Rezepte sind ein Spiel. In Wirklichkeit hat vieles davon Millionen Jahre gedauert.', nichts: 'Daraus wird nichts Neues. Probiert etwas anderes!', schon: 'Das habt ihr schon entdeckt:', neu: 'Neu entdeckt:', tipp: 'Tipp', alle: 'Ihr habt alles entdeckt!',
  mensch: 'Erde und Atem: So erzählt 1. Mose 2 vom Menschen. Im Labor geht das nicht. Der Mensch ist nicht gemacht wie ein Ding, sondern gewollt.',
  start: ['Licht', 'Wasser', 'Erde', 'Luft'],
  bilder: { Licht: '☀️', Wasser: '💧', Erde: '🟤', Luft: '🌬️', Wärme: '🔥', Dampf: '♨️', Wolke: '☁️', Regen: '🌧️', Regenbogen: '🌈', Meer: '🌊', Schlamm: '🟫', Berg: '⛰️', Wind: '🍃', Sand: '🏖️', Schnee: '❄️', Eis: '🧊', Gewitter: '⛈️', Pflanze: '🌱', Blume: '🌼', Baum: '🌳', Wald: '🌲', Wiese: '🌾', Alge: '🌿', Fisch: '🐟', Frosch: '🐸', Eidechse: '🦎', Vogel: '🐦', Dinosaurier: '🦕', Schmetterling: '🦋', Biene: '🐝', Honig: '🍯', Apfel: '🍎', Nest: '🪺', Reh: '🦌', Schaf: '🐑', Staub: '💨', Stern: '⭐', Mond: '🌙', Sternenhimmel: '🌌', 'Ebbe und Flut': '🐚', Eule: '🦉', Wüste: '🏜️', Oase: '🌴', Pinguin: '🐧', Wal: '🐋', Schwarm: '🐠', Pilz: '🍄', Regenwurm: '🪱' },
  rezepte: [ ['Licht', 'Luft', 'Wärme'], ['Wasser', 'Wärme', 'Dampf'], ['Dampf', 'Luft', 'Wolke'], ['Wolke', 'Wasser', 'Regen'], ['Regen', 'Licht', 'Regenbogen'], ['Wasser', 'Wasser', 'Meer'], ['Erde', 'Wasser', 'Schlamm'], ['Erde', 'Erde', 'Berg'], ['Luft', 'Luft', 'Wind'], ['Berg', 'Wind', 'Sand'], ['Wolke', 'Berg', 'Schnee'], ['Schnee', 'Schnee', 'Eis'], ['Wolke', 'Wolke', 'Gewitter'], ['Schlamm', 'Licht', 'Pflanze'], ['Pflanze', 'Licht', 'Blume'], ['Pflanze', 'Regen', 'Baum'], ['Baum', 'Baum', 'Wald'], ['Pflanze', 'Pflanze', 'Wiese'], ['Meer', 'Licht', 'Alge'], ['Alge', 'Meer', 'Fisch'], ['Fisch', 'Erde', 'Frosch'], ['Frosch', 'Sand', 'Eidechse'], ['Eidechse', 'Luft', 'Vogel'], ['Eidechse', 'Berg', 'Dinosaurier'], ['Blume', 'Luft', 'Schmetterling'], ['Blume', 'Wiese', 'Biene'], ['Biene', 'Blume', 'Honig'], ['Biene', 'Baum', 'Apfel'], ['Vogel', 'Baum', 'Nest'], ['Wald', 'Wiese', 'Reh'], ['Wiese', 'Berg', 'Schaf'], ['Erde', 'Luft', 'Staub'], ['Staub', 'Licht', 'Stern'], ['Staub', 'Erde', 'Mond'], ['Stern', 'Stern', 'Sternenhimmel'], ['Mond', 'Meer', 'Ebbe und Flut'], ['Wald', 'Vogel', 'Eule'], ['Sand', 'Wärme', 'Wüste'], ['Wüste', 'Wasser', 'Oase'], ['Eis', 'Vogel', 'Pinguin'], ['Fisch', 'Fisch', 'Schwarm'], ['Schwarm', 'Meer', 'Wal'], ['Baum', 'Schlamm', 'Pilz'], ['Erde', 'Wiese', 'Regenwurm'] ],
  wissen: { Regenbogen: '1. Mose 9: Der Regenbogen ist das Zeichen für Gottes Bund mit der Erde.', Stern: 'Forschende sagen: Die ersten Sterne leuchteten vor 13,6 Milliarden Jahren.', Sternenhimmel: 'Psalm 8: Wer den Himmel, den Mond und die Sterne ansieht, kommt ins Staunen.', Mond: 'Der Mond ist etwa 384 000 Kilometer entfernt. In 1. Mose 1 ist er das Licht für die Nacht.', Alge: 'Das erste Leben entstand im Wasser, vor etwa 3,5 Milliarden Jahren.', Dinosaurier: 'Markus freut sich! Dinosaurier lebten ab etwa 230 Millionen Jahren vor uns.', Biene: 'Für ein Glas Honig fliegen Bienen zusammen viele Zehntausend Kilometer.', Baum: 'Psalm 104: Auch die Vögel haben in den Bäumen ihre Nester.', Wal: 'In 1. Mose 1 kommen am fünften Tag auch die großen Meerestiere vor.', Vogel: 'Forschende sagen: Vögel stammen von Dinosauriern ab.', Regenwurm: 'Regenwürmer lockern den Boden. Ohne sie wüchse vieles schlechter.', Oase: 'So kann man sich den Garten in 1. Mose 2 vorstellen: Wasser und Bäume mitten in trockenem Land.' },
};
