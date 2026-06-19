export function getDIACQuests(name, flags) {
  return [
    { type: 'cutscene', title: 'SEMESTER 3', subtitle: 'DIAC — Application Management', text: `2. Lehrjahr. Du bist kein Neuling mehr.\nDIAC — hier landet alles was der Service Desk nicht lösen konnte.\n2nd Level Support, externe Partner, und... Gleisbier.` },

    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
      `Hey ${name}! Sabrina hier, deine Praxisausbildnerin.`,
      `Bei DIAC sind wir die zweite Eskalationsstufe.`,
      `Was DISD nicht lösen kann, kommt zu uns.`,
      `Wir arbeiten viel mit externen Partnern zusammen. Professionelles Auftreten ist Pflicht.`
    ]},
    { type: 'dialog', speaker: 'simon', lines: [`Hey ${name}! Simon. Ich bin hier für die kniffligen Fälle zuständig.`] },
    { type: 'dialog', speaker: 'vuko', lines: [`Yo ${name}! Willkommen bei den Profis. Ich bin Vuko. Bier nach der Arbeit? Gleisbier ist Tradition hier.`] },
    { type: 'dialog', speaker: 'marcF', lines: [`Marc F. — ja, noch ein Marc bei der AKB. Willkommen!`] },
    { type: 'dialog', speaker: 'victor', lines: [`Victor. Wenn du bei externen Calls unsicher bist, frag einfach.`] },
    { type: 'dialog', speaker: 'blertim', lines: [`Hey! Blertim. Die Tickets können hier richtig komplex sein, aber das Team ist stark.`] },

    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
      `${name}, hier kommt ein eskaliertes Ticket vom Service Desk.`,
      ...(flags.hugo_patience ? [`Übrigens, Hugo von DISD hat mir erzählt dass du ein geduldiger Zuhörer bist. Gut so.`] : []),
      `Ein ganzes Team kann nicht auf ihre Applikation zugreifen. Seit heute Morgen.`
    ]},
    { type: 'choice', prompt: 'Ein ganzes Team (15 Leute) kann seit heute Morgen nicht auf ihre Applikation zugreifen. Was machst du?', choices: [
      { text: 'Server-Status checken, dann Netzwerk-Logs prüfen, dann beim Hersteller nachfragen', score: 12, response: 'Systematisch! Der Application Server war abgestürzt. Schnell neugestartet.' },
      { text: 'Alle 15 Leute einzeln anrufen und ihre Symptome erfragen', score: 2, response: 'Das dauert ewig. Simon sagt: "Wenn 15 Leute betroffen sind, ist es ein Server-Problem, nicht 15 Client-Probleme."' },
      { text: 'Ticket zurück an DISD eskalieren — ist nicht unser Problem', score: -10, response: 'Sabrina: "WIR sind die Eskalation. Es gibt kein zurück." Peinlich.' },
    ]},

    { type: 'dialog', target: 'marcF', speaker: 'marcF', lines: [
      `${name}, du hast einen Call mit dem externen Software-Partner in 10 Minuten.`,
      `Es geht um einen Bug in deren Banking-Modul. Sei professionell.`
    ]},
    { type: 'choice', prompt: 'Im Call mit dem externen Partner: "Wir können den Fehler auf unserer Seite nicht reproduzieren."', choices: [
      { text: '"Ich sende Ihnen unsere Logs und Screenshots mit den genauen Schritten zur Reproduktion."', score: 12, response: 'Perfekt! Mit den Logs finden sie den Bug sofort. Der Partner ist beeindruckt.' },
      { text: '"Das liegt sicher an Ihrem Code. Bitte fixen Sie das."', score: -8, response: 'Sabrina nimmt dich nach dem Call zur Seite: "So redet man NICHT mit Partnern."' },
      { text: '"Okay, dann ist es wohl kein Bug."', score: -5, response: 'Victor schüttelt den Kopf. "Nur weil SIE es nicht reproduzieren können heisst es nicht dass es keinen Bug gibt."' },
    ]},

    { type: 'dialog', target: 'vuko', speaker: 'vuko', lines: [
      `Feierabend! Gleisbier-Zeit, ${name}!`,
      `Das ganze Team geht. Kommst du mit?`
    ]},
    { type: 'choice', prompt: 'Das Team geht nach der Arbeit ins Gleisbier. Was machst du?', choices: [
      { text: 'Mitgehen! Teambuilding ist wichtig.', score: 8, flag: 'gleisbier', response: 'Gute Entscheidung! Du lernst das Team von einer anderen Seite kennen. Simon erzählt Witze, Vuko bestellt eine Runde.' },
      { text: 'Nein danke, ich muss noch lernen.', score: 0, response: 'Fleissig, aber du verpasst eine gute Gelegenheit das Team besser kennenzulernen.' },
    ]},

    { type: 'quiz', title: 'BUG ANALYSIS', question: '"Die Applikation stürzt ab wenn ich einen Umlaut (ä, ö, ü) im Suchfeld eingebe." Wahrscheinlichste Ursache?', options: [
      { text: 'Encoding-Problem (UTF-8 vs. Latin-1)', correct: true },
      { text: 'Die Tastatur ist kaputt', correct: false },
      { text: 'Der Benutzer hat keine Berechtigung für Umlaute', correct: false },
      { text: 'Windows Update fehlt', correct: false },
    ], scoreRight: 10, scoreWrong: -5 },

    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [`Super Semester ${name}. Abschlussgespräch time.`] },
    { type: 'abschluss' },
  ];
}
