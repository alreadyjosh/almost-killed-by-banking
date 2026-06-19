export function getSPRACHQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SPRACHAUFENTHALT', subtitle: '2 Wochen im Ausland', text: `Halbzeit der Lehre! Zeit für den Sprachaufenthalt.\nZwei Wochen in einer fremden Stadt.\nZeit zum Lernen, Erleben, und Durchatmen.` },

    { type: 'choice', prompt: 'Wohin willst du für deinen Sprachaufenthalt?', choices: [
      { text: 'Nizza (Französisch)', score: 0, flag: 'sprach_french', response: 'Bonjour! Ab an die Côte d\'Azur!' },
      { text: 'London (Englisch)', score: 0, flag: 'sprach_english', response: 'Cheerio! Ab nach London!' },
    ]},

    { type: 'sprach_quizzes' },

    { type: 'cutscene', title: 'SPRACHAUFENTHALT', subtitle: 'Geschafft!', text: `Zwei unvergessliche Wochen.\nNeue Sprachkenntnisse, neue Erfahrungen.\nZurück zur AKB — es wird ernst.` },
  ];
}

export const FRENCH_QUIZZES = [
  { q: 'Übersetze: "Ich möchte ein Konto eröffnen"', options: [
    { text: 'Je voudrais ouvrir un compte', correct: true },
    { text: 'Je veux un croissant', correct: false },
    { text: 'Où est la banque?', correct: false },
  ]},
  { q: 'Was bedeutet "virement bancaire"?', options: [
    { text: 'Banküberweisung', correct: true },
    { text: 'Bankkarte', correct: false },
    { text: 'Bankgeheimnis', correct: false },
  ]},
  { q: '"Le taux d\'intérêt" bedeutet...', options: [
    { text: 'Der Zinssatz', correct: true },
    { text: 'Die Steuer', correct: false },
    { text: 'Der Wechselkurs', correct: false },
  ]},
  { q: 'Wie bestellt man höflich einen Kaffee in Nizza?', options: [
    { text: 'Un café, s\'il vous plaît', correct: true },
    { text: 'KAFFEE!', correct: false },
    { text: 'Give me coffee now', correct: false },
  ]},
];

export const ENGLISH_QUIZZES = [
  { q: 'Translate: "Ich möchte ein Konto eröffnen"', options: [
    { text: 'I would like to open an account', correct: true },
    { text: 'I want money please', correct: false },
    { text: 'Where is the bank?', correct: false },
  ]},
  { q: 'What does "wire transfer" mean?', options: [
    { text: 'Banküberweisung', correct: true },
    { text: 'Drahtlosübertragung', correct: false },
    { text: 'Kabelfernsehen', correct: false },
  ]},
  { q: '"Interest rate" bedeutet...', options: [
    { text: 'Zinssatz', correct: true },
    { text: 'Interessantes Tempo', correct: false },
    { text: 'Steuererklärung', correct: false },
  ]},
  { q: 'How do you politely order fish and chips in London?', options: [
    { text: 'Could I have fish and chips, please?', correct: true },
    { text: 'FISH AND CHIPS JETZT!', correct: false },
    { text: 'Gib mir Fisch und Pommes', correct: false },
  ]},
];
