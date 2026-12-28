/* Alle Texte des Spiels. Nur den Text zwischen den Anführungszeichen ändern. */
export const TITEL = {
  name: 'Die Schöpfung', satz: 'Ein kleiner Planet. Erst staunen, dann hüten.',
  wahl: 'Mit wem wollt ihr loslaufen?', weiter: 'Weiterspielen', neu: 'Neu beginnen',
};
export const HILFE = 'Tippt auf den Boden, um dorthin zu laufen. Zieht mit dem Finger, um euch umzusehen. Der gelbe Pfeil zeigt euch den Weg. Am Computer gehen auch die Pfeiltasten und Enter.';

export const ZIELE = {
  fernrohr: 'Geht zu Mia und Opa Karl am Fernrohr.',
  stimmen: 'Der Fluss ist krank. Hört euch um:',
  rat: 'Geht zum Feuerkreis. Dort tagt der Erde-Rat.',
  ruhe: 'Geht zur Bank unter dem Baum.',
  frei: 'Ihr könnt euch weiter umsehen.',
};

/* Station 1: Fernrohr mit zwei Bilderrahmen */
export const FERNROHR = {
  anfang: [
    ['Mia', 'Da seid ihr ja! Ich will Astronautin werden. Mit dem Fernrohr finde ich heraus, wie alles funktioniert.'],
    ['Opa Karl', 'Und ich schaue hindurch und staune. Wir sehen dasselbe und erzählen doch etwas anderes.'],
    ['Mia', 'Das Fernrohr hat zwei Bilderrahmen. Findet ihr heraus, welcher Satz in welchen Rahmen gehört?'],
  ],
  rahmen: { wie: ['Wie?', 'Naturwissenschaft beobachtet und misst'], warum: ['Warum?', 'Glaube staunt, vertraut und dankt'] },
  dinge: [
    { was: 'mond', name: 'Der Mond', saetze: [
      ['wie', 'Der Mond ist etwa 384 000 Kilometer von uns entfernt.', 'Entfernungen kann man messen.'],
      ['warum', 'Gott hat den Mond als Licht für die Nacht an den Himmel gesetzt.', 'Davon erzählt 1. Mose 1. Es ist ein Satz des Glaubens.'],
      ['wie', 'Der Mond leuchtet nicht selbst. Die Sonne strahlt ihn an.', 'Das kann man beobachten und nachprüfen.'] ] },
    { was: 'baum', name: 'Der alte Baum', saetze: [
      ['warum', 'Der Baum ist ein Geschenk, für das ich Danke sage.', 'Danken kann man nicht messen. Der Satz sagt, was der Baum jemandem bedeutet.'],
      ['wie', 'An den Ringen im Stamm kann man zählen, wie alt ein Baum ist.', 'Zählen gehört zum Beobachten und Messen.'] ] },
    { was: 'mensch', name: 'Und das seid ihr', saetze: [
      ['wie', 'Den Homo sapiens gibt es seit ungefähr 300 000 Jahren.', 'Das haben Forschende an alten Funden herausgefunden.'],
      ['warum', 'Jeder Mensch ist ein Ebenbild Gottes und wertvoll.', 'Das sagt 1. Mose 1. Wie viel ein Mensch wert ist, zeigt kein Messgerät.'] ] },
  ],
  nein: 'Schaut noch einmal hin: Kann man das messen oder beobachten? Oder sagt der Satz, was etwas bedeutet?',
  frage: 'Mia fragt: „Und wer hat jetzt recht, Opa oder ich?“',
  antworten: [
    ['Nur Mia. Alles andere ist ausgedacht.', false, 'Mia: „Hm. Aber dass Opa staunt und dankt, ist doch nicht falsch.“'],
    ['Nur Opa Karl. Messen bringt nichts.', false, 'Opa Karl: „Na, na. Mias Zahlen stimmen schon.“'],
    ['Beide. Sie beantworten verschiedene Fragen.', true, 'Opa Karl: „Genau. Zwei Rahmen, ein Mond.“'],
  ],
  ende: [
    ['Opa Karl', 'In der Bibel steht noch etwas: Gott vertraut den Menschen die Erde an. Sie sollen sie bebauen und bewahren.'],
    ['Mia', 'Opa, schau mal durchs Fernrohr zum Fluss. Da stimmt etwas nicht!'],
  ],
};

/* Das Problem: der Fluss */
export const FLUSS = {
  zeit: 'Ein Jahr ist vergangen.',
  anfang: [['Mia', 'Im Fluss schwimmt überall Müll. Fragt alle, die am Fluss leben. Danach treffen wir uns am Feuerkreis.']],
  stimmen: {
    jette: { name: 'Jette, Fischerin', kurz: 'Jette', knopf: 'Mit Jette sprechen', texte: ['Heute hatte ich drei Flaschen und eine Tüte im Netz. Und keinen einzigen Fisch.', 'Wir müssen den Müll herausholen. Aber wenn jeden Tag neuer kommt, fische ich bis in alle Ewigkeit.'] },
    hinnerk: { name: 'Hinnerk, Bauer', kurz: 'Hinnerk', knopf: 'Mit Hinnerk sprechen', texte: ['Auf dem Markt packe ich alles in Plastik. Das ist billig und geht schnell.', 'Der Wind weht es dann in den Fluss. Ehrlich gesagt: Allein ändere ich das nicht. Wenn alle mitmachen, bin ich dabei.'] },
    malik: { name: 'Malik', kurz: 'Malik', knopf: 'Mit Malik sprechen', texte: ['Früher haben wir hier gebadet. Jetzt dürfen wir nicht mehr ins Wasser.', 'Ich habe das meiste davon gar nicht hineingeworfen. Aber ausbaden müssen wir es, und die Kinder nach uns auch.'] },
    hirsch: { name: 'Der Hirsch', kurz: 'der Hirsch', knopf: 'Den Hirsch beobachten', texte: ['Der Hirsch geht ans Ufer. Er schnuppert am Wasser und zieht den Kopf zurück.', 'Er trinkt nicht. Sagen kann er euch nichts. Im Rat muss jemand für ihn sprechen.'] },
  },
};
export const RAT = {
  grund: { frage: 'Der Erde-Rat ist eröffnet. Warum kümmert ihr euch um den Fluss?', wahl: [
    ['Weil die Welt Gottes Schöpfung ist und uns anvertraut wurde.', 'Viele Christinnen und Christen sagen das so. Es passt zu 1. Mose 2,15: Der Mensch soll den Garten bebauen und bewahren.'],
    ['Weil wir Verantwortung für alle haben, die nach uns hier leben.', 'Das sagen viele Menschen, ob sie glauben oder nicht.'],
    ['Aus beiden Gründen.', 'Zwei Gründe, ein Ziel. So können alle im Rat zusammenarbeiten.'] ] },
  frage: 'Was beschließt ihr?', regel: 'Eure Kraft reicht in diesem Jahr für zwei Vorhaben. Was ihr einführt, bleibt bestehen.',
  plaene: {
    sammeln: ['Alle holen den Müll heraus', 'Ein großer Sammeltag für das ganze Dorf.'],
    markt: ['Markt ohne Wegwerfplastik', 'Alle bringen Körbe und Dosen mit.'],
    schild: ['Schilder aufstellen', '„Bitte keinen Müll in den Fluss!“'],
    zaun: ['Den Fluss einzäunen', 'Niemand kommt mehr ans Ufer.'],
    zaunweg: ['Den Zaun wieder abbauen', 'Menschen und Tiere kommen ans Wasser.'],
  },
  knopf: 'So machen wir es', nachher: 'Ein Jahr später',
  folgen: {
    gut: 'Der Fluss ist klar. Die Fische sind zurück, und der Hirsch trinkt wieder. Ihr habt den alten Müll herausgeholt und dafür gesorgt, dass kaum neuer dazukommt.',
    zaun: 'Das Wasser ist sauber. Aber der Hirsch steht vor dem Zaun und kommt nicht heran. Malik kann auch nicht baden.',
    zaunMuell: 'Der Zaun hält Tiere und Kinder fern. Der Wind weht den Müll trotzdem hinein.',
    neu: 'Der Fluss war kurz sauber. Doch vom Markt kommt immer neuer Müll nach.',
    neuSchild: 'Der Fluss war kurz sauber. Manche beachten die Schilder. Vom Markt weht aber weiter Plastik hinein.',
    alt: 'Es kommt kaum noch neuer Müll dazu. Aber der alte schwimmt noch immer im Fluss.',
    schlimm: 'Im Fluss hat sich kaum etwas verändert. Der alte Müll ist noch da, und neuer kommt dazu.',
  },
  nochmal: 'Etwas zu hüten braucht Geduld. Der Rat kann noch einmal tagen.', wieder: 'Noch einmal beraten', geschafft: 'Zur Bank gehen',
};
export const RUHE = {
  einladung: ['Opa Karl', 'Ihr habt sechs Tage lang viel getan. Kommt, setzt euch zu mir. Heute ist der siebte Tag.'],
  zeilen: ['Der siebte Tag.', 'Heute gibt es nichts zu tun.', '„Und Gott sah, dass es gut war.“', 'Schaut einfach zu.'],
  antippen: 'Ihr müsst nichts tun.',
  vorsatz: 'Morgen geht es weiter.', beginn: 'Ich nehme mir vor, ', hinweis: 'Euer Satz bleibt nur auf diesem Bildschirm. Er wird nicht gespeichert und nicht verschickt.',
  fertig: 'In den Himmel schreiben', frei: 'Weiter umsehen',
};
