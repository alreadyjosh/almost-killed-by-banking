export function getCDANQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SEMESTER 2', subtitle: 'CDAN — Data Warehouse', text: `Neues Semester, neue Abteilung.\nDu wechselst ins Data Warehouse Team.\nSQL, SSIS, Power BI — eine neue Welt erwartet dich.` },

    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [
      `Hey ${name}, willkommen bei CDAN! Ich bin Koray, dein Praxisausbildner.`,
      `Hier geht es um Daten. Wir bauen Pipelines, schreiben SQL, und machen Reporting.`,
      `Lass mich dir das Team vorstellen.`
    ]},
    { type: 'dialog', speaker: 'andreas', lines: [`Moin ${name}! Andreas hier. Ich zeig dir nachher unsere SSIS Packages.`] },
    { type: 'dialog', speaker: 'tim', lines: [`Hi! Tim. Wenn du Hilfe mit SQL brauchst, komm zu mir.`] },
    { type: 'dialog', speaker: 'markusP', lines: [
      `Ciao ${name}! Ich bin Markus P.`,
      `Ja, ich wohne im Tessin. Und in Zofingen. Frag nicht.`,
      `...okay, im Keller in Zofingen. Aber nur unter der Woche!`
    ]},
    { type: 'dialog', speaker: 'thomas', lines: [`Hey! Thomas. Willkommen im Team.`] },
    { type: 'dialog', speaker: 'ilonka', lines: [`Hallo ${name}! Ilonka. Schön dass du da bist!`] },

    { type: 'quiz', title: 'SQL CHALLENGE', question: 'Alle Kunden die im letzten Monat mehr als 10\'000 CHF überwiesen haben. Welches SQL ist korrekt?', options: [
      { text: "SELECT * FROM transactions WHERE amount > 10000 AND date >= DATEADD(month, -1, GETDATE())", correct: true },
      { text: 'SELECT * FROM transactions WHERE amount = 10000', correct: false },
      { text: 'SELECT amount FROM customers WHERE transactions > 10000', correct: false },
      { text: 'GET ALL transactions BIGGER 10000 LAST MONTH', correct: false },
    ], scoreRight: 10, scoreWrong: -5 },

    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [
      `Hey ${name}, du glaubst nicht was mir passiert ist.`,
      `Ich musste eine GANZE WOCHE Ferien nehmen für meine Steuererklärung!`,
      `Eine ganze Woche! Weisst du warum?`
    ]},
    { type: 'choice', prompt: 'Markus P. erzählt von seiner Steuererklärung...', choices: [
      { text: '"Warum denn? Das dauert doch normalerweise einen Nachmittag."', score: 3, flag: 'markus_steuer', response: 'Markus P. grinst: "Weil ich sie auf ITALIENISCH mache! Ich bin im Tessin gemeldet." Du: "Aber... du sprichst doch gar kein Italienisch?" Markus: "EBEN!"' },
      { text: '"Weil du sie auf Italienisch machst obwohl du kein Italienisch kannst?"', score: 8, flag: 'markus_steuer', response: 'Markus P. starrt dich an. "Woher weisst du das?!" Er ist gleichzeitig beeindruckt und beunruhigt.' },
      { text: '"Keine Ahnung, erzähl."', score: 3, flag: 'markus_steuer', response: 'Markus: "Ich mach sie auf Italienisch. Im Tessin. Obwohl ich kein Wort Italienisch kann. Google Translate ist mein Steuerberater."' },
    ]},

    { type: 'dialog', target: 'andreas', speaker: 'andreas', lines: [
      `${name}, wir haben ein Problem. Ein SSIS Package ist letzte Nacht fehlgeschlagen.`,
      `Die Daten aus dem Quellsystem wurden nicht ins Data Warehouse geladen.`
    ]},
    { type: 'choice', prompt: 'Ein SSIS Package ist fehlgeschlagen. Was machst du?', choices: [
      { text: 'Logs prüfen, Fehlermeldung analysieren, Connection String checken', score: 10, response: 'Perfekt! Der Connection String war abgelaufen. Schnell gefunden und behoben!' },
      { text: 'Das Package einfach nochmal laufen lassen', score: 2, response: 'Es schlägt wieder fehl. Gleicher Fehler. Du hättest zuerst die Logs lesen sollen.' },
      { text: 'Koray fragen was man machen soll', score: 4, response: 'Koray hilft dir, aber merkt an dass du zuerst selbst die Logs hättest prüfen sollen.' },
    ]},

    { type: 'quiz', title: 'POWER BI REPORTING', question: 'Report über monatliche Transaktionsvolumen. Welche Visualisierung ist am besten?', options: [
      { text: 'Balkendiagramm mit Monaten auf X-Achse und Volumen auf Y-Achse', correct: true },
      { text: 'Kreisdiagramm mit allen Monaten', correct: false },
      { text: 'Eine einzelne Zahl mit dem Durchschnitt', correct: false },
    ], scoreRight: 8, scoreWrong: -3 },

    { type: 'dialog', target: 'tim', speaker: 'tim', lines: [`Hey ${name}, wusstest du dass Markus eine... interessante Beziehung zu Zofingen hat?`] },
    { type: 'dialog', speaker: 'markusP', lines: [
      `ZOFINGEN! Sprich mich nicht auf Zofingen an!`,
      `Ich hatte da mal ein Baumhaus. Als Kind. Mit einem Kollege.`,
      `Das schönste Baumhaus in ganz Zofingen!`,
      `Und dann... ist es abgebrannt. Einfach so. Weg.`,
      `Seitdem... seitdem ist Zofingen für mich gestorben.`,
      `...Aber ich wohne trotzdem da. Im Keller. Ist billiger als Tessin unter der Woche.`
    ]},

    { type: 'choice', prompt: 'Du findest inkonsistente Daten in einer wichtigen Tabelle. Einige Einträge haben NULL-Werte wo keine sein sollten.', choices: [
      { text: 'Problem dokumentieren, Koray informieren, und Datenbereinigung vorschlagen', score: 12, response: 'Koray ist beeindruckt. "Genau so macht man das! Datenqualität ist König."' },
      { text: 'Die NULL-Werte einfach mit 0 ersetzen', score: -8, response: 'NEIN! Das verfälscht die Reports! Koray erklärt dir warum das eine Katastrophe wäre.' },
      { text: 'Ignorieren — wahrscheinlich nicht so wichtig', score: -10, response: 'Die fehlerhaften Daten landen im Monatsreport. Peinlich.' },
    ]},

    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [`${name}, gutes Semester. Zeit für dein Abschlussgespräch.`] },
    { type: 'abschluss' },
  ];
}
