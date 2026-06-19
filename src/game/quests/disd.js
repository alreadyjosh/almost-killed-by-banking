export function getDISDQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SEMESTER 1', subtitle: 'DISD — Service Desk', text: `Dein erster Tag als Informatik-Lehrling bei der AKB.\nDu betrittst das Gebäude mit klopfendem Herzen.\nDie IT-Abteilung... hier beginnt alles.` },

    { type: 'dialog', target: 'marc', speaker: 'marc', lines: [
      `Willkommen ${name}! Ich bin Marc, dein Praxisausbildner im Service Desk.`,
      `Hier bei DISD sind wir die erste Anlaufstelle für alle IT-Probleme der Bank.`,
      `Chat, Telefon, E-Mail — alles landet bei uns. URO, Eligamo, Windows-Probleme...`,
      `Ich stell dir mal das Team vor.`
    ]},
    { type: 'dialog', speaker: 'salvatore', lines: [`Hey ${name}! Ich bin Salvatore. Wenn du Fragen hast, komm einfach.`] },
    { type: 'dialog', speaker: 'lucia', lines: [`Hallo! Ich bin Lucia. Keine Sorge, die ersten Wochen sind immer chaotisch.`] },
    { type: 'dialog', speaker: 'hugo', lines: [
      `So so, ein neuer Lehrling. Ich bin Hugo.`,
      `Ich bin seit über 25 Jahren hier. Ich hab diese Abteilung gesehen, bevor es E-Mail gab.`,
      `Damals haben wir noch Tickets auf Papier geschrieben... Ach, die guten alten Zeiten.`
    ]},
    { type: 'dialog', target: 'marc', speaker: 'marc', lines: [
      `Okay ${name}, ab an deinen Arbeitsplatz!`,
      `Setz dich an einen freien Platz und fahr den PC hoch.`,
      `Im Ticketsystem warten schon die ersten Anfragen auf dich.`
    ]},

    { type: 'choice', location: 'computer', prompt: 'Ein Mitarbeiter ruft an: "Ich kann mich nicht bei Windows einloggen!"', choices: [
      { text: '"Haben Sie Ihr Passwort kürzlich geändert? Versuchen Sie das alte Passwort."', score: 8, response: 'Gut gedacht! Er hatte das Passwort vergessen.' },
      { text: '"Haben Sie den Computer schon neugestartet?"', score: 5, response: 'Klassiker. Hat aber nicht geholfen — es war das Passwort.' },
      { text: '"Da kann ich nix machen, wenden Sie sich an Ihren Vorgesetzten."', score: -10, response: 'Marc schaut dich entsetzt an. Das ist genau unser Job!' },
    ]},

    { type: 'quiz', location: 'computer', title: 'URO BANKING SOFTWARE', question: 'Ein Berater meldet: "URO zeigt Fehlermeldung 4012 beim Kontoabschluss." Was ist der erste Schritt?', options: [
      { text: 'URO Cache leeren und neu starten', correct: true },
      { text: 'Sofort an die Entwickler eskalieren', correct: false },
      { text: 'Den Berater bitten morgen nochmal zu versuchen', correct: false },
      { text: 'URO deinstallieren und neu installieren', correct: false },
    ], scoreRight: 10, scoreWrong: -5 },

    { type: 'dialog', target: 'hugo', speaker: 'hugo', lines: [
      `${name}, komm mal her. Ich muss dir was erzählen.`,
      `1998, als wir noch mit Novell NetWare gearbeitet haben...`,
      `Da gab es einen Bug, der hat alle Drucker im ganzen Gebäude gleichzeitig...`
    ]},
    { type: 'choice', prompt: 'Hugo erzählt eine seiner legendären Geschichten. Was machst du?', choices: [
      { text: 'Aufmerksam zuhören und Fragen stellen', score: 10, flag: 'hugo_patience', response: 'Hugo strahlt. "Endlich jemand der zuhört!" Er wird sich an deine Geduld erinnern.' },
      { text: 'Höflich zuhören aber nebenbei Tickets abarbeiten', score: 3, response: 'Hugo merkt es, sagt aber nichts. Immerhin bist du produktiv.' },
      { text: '"Sorry Hugo, ich hab gerade keine Zeit."', score: -5, response: 'Hugo ist enttäuscht. Er wollte dir was Wichtiges beibringen.' },
    ]},

    { type: 'dialog', speaker: 'marc', lines: [
      `${name}, weiter gehts. Setz dich wieder hin, es warten noch Tickets.`
    ]},

    { type: 'choice', location: 'computer', prompt: 'Ein Mitarbeiter will Zugang zu vertraulichen Daten ohne Genehmigung vom Vorgesetzten.', choices: [
      { text: 'Zugang verweigern und den korrekten Prozess erklären', score: 12, response: 'Richtig! Compliance ist bei einer Bank extrem wichtig. Marc ist beeindruckt.' },
      { text: 'Zugang trotzdem geben — der Mitarbeiter klingt dringend', score: -15, response: 'FALSCH! Bei einer Bank gibt man NIE Zugang ohne Genehmigung! Marc ist schockiert.' },
      { text: 'Den Vorgesetzten des Mitarbeiters direkt anrufen', score: 8, response: 'Proaktiv! Der Vorgesetzte bestätigt und du kannst den Zugang einrichten.' },
    ]},

    { type: 'choice', location: 'computer', prompt: '"WAS IST DAS FÜR EIN LADEN?! MEIN OUTLOOK GEHT SEIT 2 STUNDEN NICHT!"', choices: [
      { text: '"Ich verstehe Ihre Frustration. Lassen Sie mich das sofort anschauen."', score: 10, response: 'Der Anrufer beruhigt sich. Professionell reagiert!' },
      { text: '"Haben Sie schon neugestartet? Das löst 90% aller Probleme."', score: 4, response: 'Stimmt zwar, aber der Ton... Er fühlt sich nicht ernst genommen.' },
      { text: '"Bitte beruhigen Sie sich erst mal, so kann ich Ihnen nicht helfen."', score: -3, response: 'Er wird noch wütender. Nicht die beste Strategie.' },
    ]},

    { type: 'quiz', location: 'computer', title: 'ELIGAMO', question: 'Ein Benutzer hat sich bei Eligamo ausgesperrt. Was prüfst du zuerst?', options: [
      { text: 'Ob der Account gesperrt ist und ggf. entsperren', correct: true },
      { text: 'Eligamo komplett neu installieren', correct: false },
      { text: 'Den Benutzer bitten einen neuen Account zu erstellen', correct: false },
    ], scoreRight: 8, scoreWrong: -5 },

    { type: 'dialog', target: 'marc', speaker: 'marc', lines: [
      `${name}, das Semester neigt sich dem Ende zu.`,
      `Zeit für dein Abschlussgespräch. Setz dich.`
    ]},
    { type: 'abschluss' },
  ];
}
