import {
  getDIACTicketPool,
  getDIACAssignedTaskPool,
  pickRandomTasks,
} from './diacTasks.js';

export function getDIACQuests(name, flags) {
  const ticketPool = getDIACTicketPool(name);
  const assignedPool = getDIACAssignedTaskPool(name);
  // Guarantee: at least one Sabrina-restart task in every playthrough
  const sabrinaTasks = assignedPool.filter(t => t.assignedBy === 'sabrina');
  const otherTasks = assignedPool.filter(t => t.assignedBy !== 'sabrina');
  const chosenSabrina = pickRandomTasks(sabrinaTasks, 1);
  const chosenOthers = pickRandomTasks(otherTasks, 3);
  const assignedTasks = [...chosenSabrina, ...chosenOthers].sort(() => Math.random() - 0.5);
  const tickets = pickRandomTasks(ticketPool, 3);

  const hugoNote = flags?.hugo_patience
    ? [{ type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
        `Übrigens ${name}, Hugo hat mir erzählt du bist ein guter Zuhörer. Sowas bleibt hängen. Gut so.`,
      ]}]
    : [];

  return [
    { type: 'cutscene', title: 'SEMESTER 3', subtitle: 'DIAC — Application Management',
      text: `2. Lehrjahr. Du bist kein Neuling mehr.\nDIAC — hier landet alles was der Service Desk nicht lösen konnte.\n2nd Level Support, externe Partner, und... Gleisbier.` },

    // Team intro via Teams
    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
      `Hey ${name}! Sabrina hier, deine Praxisausbildnerin bei DIAC.`,
      `Wir sind die zweite Eskalationsstufe. Was DISD nicht lösen kann, kommt zu uns.`,
      `Wir arbeiten viel mit externen Partnern zusammen — professionelles Auftreten ist Pflicht.`,
      `Bei uns wird alles über den PC gemacht: Ticketsystem, Edge für Jira/Confluence, und Remote Desktop für den Jumphost.`,
    ]},
    ...hugoNote,
    { type: 'dialog', target: 'simon', speaker: 'simon', lines: [`Hey ${name}! Simon. Ich bin hier für die kniffligen Fälle zuständig.`] },
    { type: 'dialog', target: 'vuko', speaker: 'vuko', lines: [`Yo ${name}! Vuko. Bier nach der Arbeit? Gleisbier ist Tradition hier.`] },
    { type: 'dialog', target: 'marcF', speaker: 'marcF', lines: [`Marc F. — ja, noch ein Marc bei der AKB. Willkommen!`] },
    { type: 'dialog', target: 'victor', speaker: 'victor', lines: [`Victor. Bei externen Calls immer erst prüfen, dann antworten.`] },
    { type: 'dialog', target: 'blertim', speaker: 'blertim', lines: [`Hey! Blertim. Die Tickets können hier richtig komplex sein — Team hilft immer.`] },

    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
      `Los gehts ${name}. Setz dich hin und schau dir deine Tickets an. Wenn was Wichtiges reinkommt, ping ich dich per Teams.`,
    ]},

    // First batch: 2 tickets from the pool
    tickets[0],
    tickets[1],

    // First 2 assigned tasks — one of them will typically be Sabrina restart
    assignedTasks[0],
    assignedTasks[1],

    // Middle ticket + Vuko Gleisbier invite
    tickets[2],

    { type: 'dialog', target: 'vuko', speaker: 'vuko', absorbNextChoice: true, lines: [
      `Feierabend nähert sich ${name}! Gleisbier heute? Das Team geht.`,
    ]},
    { type: 'choice', prompt: 'Vuko lädt zum Gleisbier ein.', choices: [
      { text: 'Klar, komme mit!', score: 8, flag: 'gleisbier', response: 'Gute Entscheidung. Teambuilding zählt.' },
      { text: 'Muss noch was fertig machen, nächstes Mal.', score: 0, response: 'Vuko: "Okay, verstehe. Ist aber Tradition!"' },
      { text: 'Nein, hab keine Lust.', score: -3, response: 'Vuko zuckt die Schultern. Das Team merkt es.' },
    ]},

    // Rest of the assigned tasks
    assignedTasks[2],
    assignedTasks[3],

    // Abschluss
    { type: 'dialog', target: 'sabrina', speaker: 'sabrina', lines: [
      `${name}, das Semester ist rum. Zeit fürs Abschlussgespräch.`,
    ]},
    { type: 'abschluss' },
  ];
}
