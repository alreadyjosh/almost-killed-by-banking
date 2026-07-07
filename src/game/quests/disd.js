import { getDISDTicketPool, pickRandomTickets } from './disdTickets.js';

export function getDISDQuests(name, flags) {
  const pool = getDISDTicketPool(name);
  // Draw 6 random tickets per playthrough — mix of types guaranteed by pool size
  const tickets = pickRandomTickets(pool, 6);
  const firstBatch = tickets.slice(0, 3);
  const secondBatch = tickets.slice(3, 6);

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

    // === First batch of randomly drawn tickets ===
    ...firstBatch,

    { type: 'dialog', target: 'hugo', speaker: 'hugo', absorbNextChoice: true, lines: [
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

    // === Second batch of randomly drawn tickets ===
    ...secondBatch,

    { type: 'dialog', target: 'marc', speaker: 'marc', lines: [
      `${name}, das Semester neigt sich dem Ende zu.`,
      `Zeit für dein Abschlussgespräch. Setz dich.`
    ]},
    { type: 'abschluss' },
  ];
}
