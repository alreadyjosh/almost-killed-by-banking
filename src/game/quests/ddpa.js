export function getDDPAQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SEMESTER 6', subtitle: 'DDPA — Product & Assets', text: `3. Lehrjahr. Du bist jetzt ein Senior-Lehrling.\nDDPA — hier wird direkt am Banking-System gearbeitet.\nAvaloq Parametrierung. Das Herz der Bank.` },

    { type: 'dialog', target: 'florian', speaker: 'florian', lines: [
      `Willkommen bei DDPA, ${name}! Ich bin Florian.`,
      `Hier parametrieren wir Avaloq — das Core Banking System.`,
      `Jeder Fehler hier kann echte Auswirkungen auf Bankprodukte haben.`,
      `Also: konzentriert arbeiten.`
    ]},
    { type: 'dialog', speaker: 'jan', lines: [`Hey ${name}! Jan hier. Avaloq Scripting ist am Anfang weird, aber du gewöhnst dich dran.`] },
    { type: 'dialog', speaker: 'christoph', lines: [`Christoph. Willkommen. Die Avaloq-Doku ist dein bester Freund hier.`] },
    { type: 'dialog', speaker: 'isabelle', lines: [`Hallo! Isabelle. Keine Panik, wir fangen langsam an.`] },
    { type: 'dialog', speaker: 'maren', lines: [`Maren. Vier-Augen-Prinzip ist hier heilig — gewöhn dich dran!`] },
    { type: 'dialog', speaker: 'martin', lines: [`Martin. Willkommen bei DDPA. Hier zählt jede Kommastelle.`] },

    { type: 'quiz', title: 'AVALOQ BASICS', question: 'Was ist der Hauptzweck von Avaloq in einer Bank?', options: [
      { text: 'Core Banking System — Verwaltung von Konten, Transaktionen, und Bankprodukten', correct: true },
      { text: 'Ein E-Mail Programm für Banker', correct: false },
      { text: 'Eine Programmiersprache wie Java', correct: false },
    ], scoreRight: 8, scoreWrong: -5 },

    { type: 'dialog', target: 'florian', speaker: 'florian', lines: [
      `${name}, wir müssen ein neues Sparkonto-Produkt parametrieren.`,
      `Zinssatz, Konditionen, Gebühren — alles muss stimmen.`
    ]},
    { type: 'choice', prompt: 'Du parametrierst ein neues Sparkonto. Der Zinssatz soll 1.5% sein, aber du hast aus Versehen 15% eingegeben.', choices: [
      { text: 'Fehler sofort bemerken, korrigieren, und Florian informieren', score: 12, response: 'Florian: "Gut aufgepasst! 15% Zinsen hätten uns Millionen gekostet." Das war knapp!' },
      { text: 'Direkt deployen ohne nochmal zu prüfen', score: -20, response: 'KATASTROPHE! 15% Zinsen auf allen neuen Sparkonten! Die Compliance-Abteilung rastet aus!' },
      { text: 'Unsicher sein und Maren um eine Kontrolle bitten', score: 8, response: 'Maren findet den Fehler. "Immer Vier-Augen-Prinzip bei Parametrierungen!" Gut dass du gefragt hast.' },
    ]},

    { type: 'quiz', title: 'AVALOQ SCRIPTING', question: 'Script für alle Konten mit negativem Saldo. Richtiger Ansatz?', options: [
      { text: 'Avaloq Object Model nutzen, nach balance_val < 0 filtern', correct: true },
      { text: 'Direkt in der Produktionsdatenbank ein SQL UPDATE ausführen', correct: false },
      { text: 'Alle Konten einzeln in der GUI öffnen und manuell prüfen', correct: false },
    ], scoreRight: 10, scoreWrong: -5 },

    { type: 'dialog', target: 'martin', speaker: 'martin', lines: [
      `${name}, ein Kundenberater meldet dass bei einem Produkt die Gebühren falsch berechnet werden.`,
      `Wir müssen die Parametrierung überprüfen.`
    ]},
    { type: 'choice', prompt: 'Die Gebührenberechnung eines Bankprodukts ist fehlerhaft. Was machst du?', choices: [
      { text: 'Parametrierung Schritt für Schritt durchgehen und mit der Spezifikation vergleichen', score: 10, response: 'Gefunden! Ein Datumsfeld war falsch konfiguriert. Die Gebühr wurde doppelt berechnet.' },
      { text: 'Die Parametrierung komplett neu machen', score: 2, response: 'Funktioniert, aber Christoph sagt: "Wir müssen den Fehler VERSTEHEN, nicht einfach überschreiben."' },
      { text: 'Den Kundenberater sagen dass es kein Fehler ist', score: -10, response: 'Es WAR ein Fehler. Der Kunde hat zu viel bezahlt. Das geht nicht bei einer Bank.' },
    ]},

    { type: 'dialog', target: 'florian', speaker: 'florian', lines: [`Starkes Semester, ${name}. Abschlussgespräch.`] },
    { type: 'abschluss' },
  ];
}
