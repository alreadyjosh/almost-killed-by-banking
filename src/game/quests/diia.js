export function getDIIAQuests(name, flags, isSem7 = false) {
  return [
    { type: 'cutscene', title: isSem7 ? 'SEMESTER 7' : 'SEMESTER 4', subtitle: 'DIIA — Automation & Integration', text: isSem7 ?
      `Du bist zurück bei DIIA. Diesmal als erfahrener Lehrling.\nDie DEVAPs sind immer noch langsam.\nNatürlich.` :
      `Willkommen in der Entwicklung.\nJava, MuleSoft, Postman, Sprint Reviews...\nUnd der legendäre DEVAP.`
    },

    { type: 'dialog', target: 'taulant', speaker: 'taulant', lines: [
      `${name}! ${isSem7 ? 'Willkommen zurück!' : 'Willkommen bei DIIA!'} Ich bin Taulant, dein Praxisausbildner.`,
      `Wir entwickeln hier APIs und Integrationen. Java, MuleSoft Anypoint.`,
      `Ach ja, und wir haben DEVAPs. Die Remote Desktops für die Entwicklung.`,
      `Die sind... naja... du wirst sehen.`
    ]},
    { type: 'dialog', speaker: 'konsti', lines: [`Hey ${name}! Konsti hier. Tipp: Spar dir die Nerven und starte DEVAP BEVOR du Kaffee holst.`] },
    { type: 'dialog', speaker: 'beat', lines: [`Beat. Willkommen im Team. Die DEVAPs sind... naja, du wirst schon sehen.`] },
    { type: 'dialog', speaker: 'schneidi', lines: [`Schneidi. Die DEVAPs sind heute besonders langsam. Also ein normaler Tag.`] },
    { type: 'dialog', speaker: 'beni', lines: [`Beni. Ich bin zuständig für die Postman Tests. Mein Beileid im Voraus.`] },
    { type: 'dialog', speaker: 'petros', lines: [`Petros. Schön dass du da bist — wir können jede Hilfe gebrauchen.`] },
    { type: 'dialog', speaker: 'kevin', lines: [`Kevin! Wenn Sprint Reviews zu lang werden, sitzen wir das zusammen durch.`] },

    { type: 'dialog', target: 'taulant', speaker: 'taulant', lines: [`Okay ${name}, log dich in den DEVAP ein. Wir müssen eine API bauen.`] },
    { type: 'devap_loading' },
    { type: 'choice', prompt: 'DEVAP braucht 15 Minuten zum Starten. Was machst du während du wartest?', choices: [
      { text: 'Dokumentation lesen und den API-Entwurf vorbereiten', score: 10, response: 'Produktiv! Als DEVAP endlich lädt bist du schon vorbereitet.' },
      { text: 'Dich bei Beat und Schneidi über DEVAP beschweren', score: 3, flag: 'devap_complaint', response: 'Beat: "Willkommen im Club. Wir beschweren uns seit Jahren." Schneidi: "Management sagt: nächstes Quartal. Seit 2019."' },
      { text: 'Einfach warten und auf den Bildschirm starren', score: 0, response: '15 Minuten deines Lebens. Weg. Für immer. DEVAP zeigt 43% und friert ein.' },
    ]},

    { type: 'quiz', title: 'JAVA CHALLENGE', question: 'REST API: Welcher HTTP Status Code für "Ressource erfolgreich erstellt"?', options: [
      { text: '201 Created', correct: true },
      { text: '200 OK', correct: false },
      { text: '301 Moved Permanently', correct: false },
      { text: '404 Not Found', correct: false },
    ], scoreRight: 10, scoreWrong: -5 },

    { type: 'dialog', target: 'taulant', speaker: 'taulant', lines: [`Sprint Review in 5 Minuten. Alle müssen teilnehmen.`, `Es wird... lang.`] },
    { type: 'dialog', speaker: 'kevin', lines: [`*flüstert* Letzte Woche hat das Review 2 Stunden gedauert. Für 3 User Stories.`] },
    { type: 'choice', prompt: 'Das Sprint Review dauert jetzt schon 90 Minuten. Jemand diskutiert die Farbe eines Buttons. Was machst du?', choices: [
      { text: 'Aufmerksam bleiben und konstruktive Kommentare einbringen', score: 8, flag: 'sprint_survived', response: 'Taulant nickt anerkennend. Die meisten schlafen nach 60 Minuten ein.' },
      { text: 'Heimlich auf dem Handy Reddit browsen', score: 0, response: 'Beni bemerkt es und grinst. "Rookie. Mach das Handy unter den Tisch."' },
      { text: 'Vorschlagen das Meeting abzukürzen', score: 5, response: 'Petros: "Das haben wir alle schon versucht." Aber Taulant schätzt deinen Mut.' },
    ]},

    { type: 'dialog', target: 'beni', speaker: 'beni', lines: [
      `${name}, du musst heute die Postman Tests für die neue API schreiben.`,
      `Fair warning: Es ist... mühsam.`
    ]},
    { type: 'quiz', title: 'POSTMAN TESTING', question: 'API Test gibt Status 500 obwohl der Code korrekt aussieht. Was prüfst du?', options: [
      { text: 'Die Testumgebung und Environment Variables in Postman prüfen', correct: true },
      { text: 'Den Test einfach nochmal laufen lassen', correct: false },
      { text: 'Den Status Code in der Assertion auf 500 ändern damit der Test grün wird', correct: false },
    ], scoreRight: 10, scoreWrong: -8 },

    { type: 'choice', prompt: 'MuleSoft Anypoint Flow: Der Datamapper funktioniert nicht wie erwartet.', choices: [
      { text: 'DataWeave Expression überprüfen und die Transformation debuggen', score: 10, response: 'Gefunden! Ein Tippfehler im DataWeave. Klassiker.' },
      { text: 'Den ganzen Flow löschen und von vorne anfangen', score: -3, response: 'Konsti: "Bro, du hättest nur die eine Transformation fixen müssen..."' },
      { text: 'Taulant fragen ob er das für dich macht', score: -5, response: 'Taulant: "Du musst das selbst lernen. Ich zeig dir wie man debugged."' },
    ]},

    { type: 'dialog', target: 'schneidi', speaker: 'schneidi', lines: [
      `Oh nein. Nicht schon wieder.`,
      `DEVAP ist abgestürzt. Mitten in der Arbeit.`,
      `Ich hab seit 2 Stunden nicht gespeichert.`
    ]},
    { type: 'choice', prompt: 'Dein DEVAP ist auch abgestürzt. Du hattest ungespeicherte Änderungen.', choices: [
      { text: '*Tief durchatmen* und DEVAP neustarten. Git hat hoffentlich den letzten Commit.', score: 8, response: 'Du hast vor 30 Minuten committed. Nur 30 Minuten Arbeit verloren. Könnte schlimmer sein.' },
      { text: 'Wütend auf den Tisch hauen und "DEVAP!" schreien', score: 3, flag: 'devap_rage', response: 'Beat: "DEVAP!" Petros: "DEVAP!" Es wird zum Team-Ritual. Zusammen leiden verbindet.' },
      { text: 'Ein Ticket an das Infrastruktur-Team schreiben', score: 5, response: 'Das Ticket wird "acknowledged". Keine Lösung in Sicht. Business as usual.' },
    ]},

    { type: 'dialog', target: 'taulant', speaker: 'taulant', lines: [`Daily Standup, ${name}. Was hast du gestern gemacht?`] },
    { type: 'choice', prompt: 'Im Daily Standup: Was reportest du?', choices: [
      { text: '"API Endpoints implementiert, Tests geschrieben, ein DEVAP-Absturz hat mich 30 Min gekostet."', score: 10, response: 'Ehrlich und präzise. Taulant schätzt die Transparenz.' },
      { text: '"Alles gut, mache weiter wie gestern."', score: 2, response: `Taulant: "Das ist nicht sehr informativ, ${name}. Spezifischer bitte."` },
      { text: '"Ich war hauptsächlich damit beschäftigt DEVAP zum Laufen zu bringen."', score: 5, response: 'Kevin nickt verständnisvoll. Beat murmelt: "Same."' },
    ]},

    { type: 'dialog', target: 'taulant', speaker: 'taulant', lines: [`Gutes Semester ${name}. Abschlussgespräch.`] },
    { type: 'abschluss' },
  ];
}
