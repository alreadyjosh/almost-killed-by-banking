export function getWUNSCHQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SEMESTER 8', subtitle: 'Wunscheinsatz', text: `Letztes Semester. Du darfst wählen.\nWelche Abteilung hat dir am besten gefallen?\nZeig nochmal was du kannst.` },

    { type: 'choice', prompt: 'Wunscheinsatz: In welche Abteilung willst du zurück?', choices: [
      { text: 'DISD — Service Desk', score: 0, flag: 'wunsch_disd', response: 'Zurück zu den Wurzeln! Marc freut sich.' },
      { text: 'CDAN — Data Warehouse', score: 0, flag: 'wunsch_cdan', response: 'Koray: "Willkommen zurück! Wir haben neue SSIS Packages für dich."' },
      { text: 'DIAC — Application Management', score: 0, flag: 'wunsch_diac', response: 'Sabrina: "Schön dich wieder zu sehen! Gleisbier heute Abend?"' },
      { text: 'DDPA — Product & Assets', score: 0, flag: 'wunsch_ddpa', response: 'Florian: "Ah, du willst mehr Avaloq? Mutig!"' },
    ]},

    { type: 'wunsch_quests' },

    { type: 'cutscene', title: 'LEHRABSCHLUSS', subtitle: 'Geschafft!', text: `4 Jahre. 8 Semester. Unzählige Tickets, Bugs, und DEVAP-Abstürze.\nDu hast es geschafft.\n\nDu bist jetzt ausgelernter Informatiker bei der AKB.` },
    { type: 'victory' },
  ];
}

export function getWunschSubQuests(name, flags) {
  if (flags.wunsch_disd) return [
    { type: 'dialog', target: 'marc', speaker: 'marc', absorbNextChoice: true, lines: [
      `${name}! Schön dich wieder zu haben!`,
      `Diesmal bist du der Experte. Zeig den neuen Lehrlingen wie es geht.`
    ]},
    { type: 'choice', prompt: 'Ein neuer Lehrling fragt: "Was mache ich wenn ein User sein Passwort vergessen hat?"', choices: [
      { text: 'Geduldig den Prozess erklären und beim ersten Mal begleiten', score: 12, response: 'Perfekt! Genau wie Marc es dir beigebracht hat.' },
      { text: '"Google es" sagen', score: -8, response: 'Marc hört das und ist enttäuscht. So hast du es nicht gelernt.' },
      { text: 'Es einfach selbst schnell machen statt es zu erklären', score: 2, response: 'Der Lehrling hat nichts gelernt. Marc sagt: "Lehre heisst weitergeben."' },
    ]},
  ];
  if (flags.wunsch_cdan) return [
    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [`${name}! Der Data Warehouse Profi ist zurück!`] },
    { type: 'quiz', title: 'ADVANCED SQL', question: 'Welcher Join gibt alle Zeilen aus beiden Tabellen zurück, auch ohne Match?', options: [
      { text: 'FULL OUTER JOIN', correct: true },
      { text: 'INNER JOIN', correct: false },
      { text: 'LEFT JOIN', correct: false },
      { text: 'CROSS APPLY', correct: false },
    ], scoreRight: 12, scoreWrong: -5 },
  ];
  if (flags.wunsch_diac) return [
    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [`${name}! Willkommen zurück bei DIAC!`] },
    { type: 'dialog', speaker: 'vuko', lines: [`Gleisbier heute Abend? Natürlich! Tradition!`] },
    { type: 'choice', prompt: 'Kritischer Bug in Produktion. Gleisbier ist in 30 Minuten.', choices: [
      { text: 'Bug zuerst fixen. Gleisbier kann warten.', score: 12, response: 'Sabrina: "Richtige Priorität! Wir gehen danach. Auf dich!"' },
      { text: 'Bug kann bis morgen warten. Gleisbier!', score: -8, response: 'Der Bug verursacht über Nacht Probleme. Sabrina ist nicht happy.' },
    ]},
  ];
  if (flags.wunsch_ddpa) return [
    { type: 'dialog', target: 'florian', speaker: 'florian', lines: [`${name}! Zurück bei Avaloq! Du bist mutig.`] },
    { type: 'quiz', title: 'AVALOQ EXPERT', question: 'Bankprodukt soll per Stichtag den Zinssatz ändern. Wo konfigurierst du das?', options: [
      { text: 'In der Produktparametrierung mit Gültigkeitsdatum', correct: true },
      { text: 'Direkt in der Datenbank mit einem UPDATE Statement', correct: false },
      { text: 'Im Frontend der Banking-Applikation', correct: false },
    ], scoreRight: 12, scoreWrong: -5 },
  ];
  return [];
}
