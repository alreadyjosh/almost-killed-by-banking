import { getCDANTaskPool, pickRandomTasks, getMarkusPSmallTalk } from './cdanTasks.js';

export function getCDANQuests(name /* , flags */) {
  const pool = getCDANTaskPool(name);
  const tasks = pickRandomTasks(pool, 6);
  const smallTalks = pickRandomTasks(getMarkusPSmallTalk(name), 2);

  return [
    { type: 'cutscene', title: 'SEMESTER 2', subtitle: 'CDAN — Data Warehouse',
      text: `Neues Semester, neue Abteilung.\nDu wechselst ins Data Warehouse Team.\nSQL, SSIS, Power BI — eine neue Welt erwartet dich.` },

    // Team intro via Teams (routes automatically when player sits)
    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [
      `Hey ${name}, willkommen bei CDAN! Ich bin Koray, dein Praxisausbildner.`,
      `Hier geht es um Daten. Wir bauen Pipelines, schreiben SQL, und machen Reporting.`,
      `Lass mich dir das Team vorstellen. Alle schreiben dir dann direkt.`,
    ]},
    { type: 'dialog', target: 'andreas', speaker: 'andreas', lines: [`Moin ${name}! Andreas hier. Ich zeig dir nachher unsere SSIS Packages.`] },
    { type: 'dialog', target: 'tim', speaker: 'tim', lines: [`Hi! Tim. Wenn du Hilfe mit SQL oder PowerBI brauchst, komm zu mir.`] },
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [
      `Ciao ${name}! Ich bin Markus P.`,
      `Ja, ich wohne im Tessin. Und in Zofingen. Frag nicht.`,
      `...okay, im Keller in Zofingen. Aber nur unter der Woche!`,
    ]},
    { type: 'dialog', target: 'thomas', speaker: 'thomas', lines: [`Hey! Thomas. Willkommen im Team.`] },
    { type: 'dialog', target: 'ilonka', speaker: 'ilonka', lines: [`Hallo ${name}! Ilonka. Schön dass du da bist!`] },

    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [
      `Ok ${name}, setz dich an einen freien PC.`,
      `Sobald du sitzt, wird das Team dir per Teams Aufgaben zuweisen.`,
      `Öffne die passende App und wenn du fertig bist, gib der Person Feedback zurück. Alles über Teams.`,
    ]},

    // First 3 tasks
    ...tasks.slice(0, 3),

    // Markus P. small talk
    smallTalks[0],

    // Middle tasks
    ...tasks.slice(3, 5),

    // Markus P. lore reveal (steuererklärung)
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [
      `Hey ${name}, du glaubst nicht was mir passiert ist.`,
      `Ich musste eine GANZE WOCHE Ferien nehmen für meine Steuererklärung!`,
      `Eine ganze Woche! Weisst du warum?`,
    ]},

    // Last task
    ...tasks.slice(5, 6),

    // Second small talk
    smallTalks[1],

    // Abschluss
    { type: 'dialog', target: 'koray', speaker: 'koray', lines: [
      `${name}, das Semester neigt sich dem Ende zu.`,
      `Zeit für dein Abschlussgespräch.`,
    ]},
    { type: 'abschluss' },
  ];
}
