/**
 * CDAN task pool. Each task follows the assigned_task flow:
 * 1. Assigned person sends Teams message
 * 2. Player opens the correct app manually
 * 3. Player solves the task in-app
 * 4. Player must Teams-message back with concrete detail
 * 5. AI evaluates the feedback for concrete detail (not just "hab's fertig")
 * 6. Person approves → +score, quest advances
 */

export function getCDANTaskPool(name) {
  return [
    // ============ SSMS TASKS (Koray or Tim) ============
    {
      type: 'assigned_task',
      assignedBy: 'koray',
      assignMessage: `Hey ${name}, chli SQL für dich. Ich brauch eine Query die mir alle Kunden aus Aarau zeigt. Öffne SSMS und wähle das richtige SQL aus.`,
      task: {
        type: 'quiz',
        appType: 'ssms',
        title: 'SQL: Kunden aus Aarau',
        question: 'Welches SQL findet alle Kunden aus Aarau?',
        options: [
          { text: "SELECT * FROM CUSTOMERS WHERE city = 'Aarau'", correct: true },
          { text: "SELECT * FROM CUSTOMERS WHERE city LIKE 'Aarau%'", correct: false },
          { text: "SELECT city FROM CUSTOMERS WHERE 'Aarau'", correct: false },
          { text: "GET CUSTOMERS FROM Aarau", correct: false },
        ],
        scoreRight: 10, scoreWrong: -5,
      },
      feedbackPromptMessage: `Und? Wie ists gelaufen? Kurz erklären was du gemacht hast.`,
      feedbackGoal: `Der Lehrling muss KONKRET erklären dass er die WHERE-Klausel mit city = 'Aarau' verwendet hat, ODER erklären warum die anderen Optionen falsch waren. Ohne konkretes Detail (nur "fertig" oder "easy") → nachfragen. Bei konkretem Detail → zufrieden approven.`,
      scoreOnFeedback: 5,
    },
    {
      type: 'assigned_task',
      assignedBy: 'tim',
      assignMessage: `Yo ${name}, kannst du in SSMS eine Query bauen die pro Kunde alle Konten zeigt? Zwei Tabellen musst du joinen: CUSTOMERS und ACCOUNTS.`,
      task: {
        type: 'quiz',
        appType: 'ssms',
        title: 'SQL: JOIN Kunden und Konten',
        question: 'Wie verknüpfst du CUSTOMERS und ACCOUNTS korrekt?',
        options: [
          { text: 'SELECT c.name, a.iban FROM CUSTOMERS c INNER JOIN ACCOUNTS a ON c.id = a.customer_id', correct: true },
          { text: 'SELECT * FROM CUSTOMERS + ACCOUNTS', correct: false },
          { text: 'SELECT c.*, a.* FROM CUSTOMERS c, ACCOUNTS a', correct: false },
          { text: 'JOIN CUSTOMERS TO ACCOUNTS BY id', correct: false },
        ],
        scoreRight: 12, scoreWrong: -6,
      },
      feedbackPromptMessage: `Fertig? Wie hast du die zwei Tabellen verknüpft?`,
      feedbackGoal: `Der Lehrling muss erwähnen dass er INNER JOIN auf customer_id verwendet hat. Bonus: erwähnt dass Kunden ohne Konto rausfallen (INNER vs LEFT). Ohne konkretes Detail → nachfragen. Mit Detail → approven.`,
      scoreOnFeedback: 6,
    },
    {
      type: 'assigned_task',
      assignedBy: 'koray',
      assignMessage: `${name}, ich test dich mal. Ordne die SQL-Keywords ihrer Funktion zu. Öffne SSMS und mach die Zuordnung.`,
      task: {
        type: 'match',
        appType: 'ssms',
        title: 'SQL Keywords zuordnen',
        prompt: 'Ordne SQL-Keywords ihrer Funktion zu:',
        pairs: [
          { id: 'where', left: 'WHERE', right: 'Filtert Zeilen nach Bedingung' },
          { id: 'group', left: 'GROUP BY', right: 'Gruppiert Zeilen für Aggregation' },
          { id: 'order', left: 'ORDER BY', right: 'Sortiert das Ergebnis' },
          { id: 'join', left: 'INNER JOIN', right: 'Verknüpft zwei Tabellen' },
        ],
        maxScore: 12, minScore: -6,
      },
      feedbackPromptMessage: `Und? Alles zugeordnet? Sag mir kurz welche Zuordnungen du gemacht hast.`,
      feedbackGoal: `Lehrling nennt mindestens 2 konkrete Zuordnungen (z.B. "WHERE filtert Zeilen", "GROUP BY für Aggregation"). Ohne Details → nachfragen. Mit Details → approven.`,
      scoreOnFeedback: 4,
    },
    {
      type: 'assigned_task',
      assignedBy: 'tim',
      assignMessage: `${name}, schreib mir eine SQL Query die alle TRANSACTIONS aus dem letzten Monat zeigt, sortiert nach Datum absteigend. Schreib das SQL direkt in SSMS.`,
      task: {
        type: 'text_reply',
        appType: 'ssms',
        title: 'SQL: Transaktionen letzter Monat',
        ticketSubject: 'SQL: Transaktionen letzter Monat',
        reporterName: 'Tim (interne Aufgabe)',
        problemDescription: 'Schreibe ein SQL Query das alle Zeilen aus dbo.TRANSACTIONS zeigt wo txn_date im letzten Monat war, sortiert nach txn_date absteigend.',
        templateHint: 'SELECT ... FROM dbo.TRANSACTIONS WHERE ... ORDER BY ... DESC',
        scoringRubric: `- Query enthält SELECT und FROM dbo.TRANSACTIONS (oder TRANSACTIONS)
- WHERE-Klausel mit Datumsvergleich (DATEADD, GETDATE, letzter Monat)
- ORDER BY txn_date DESC
- Keine offensichtlichen Syntax-Fehler
- Bonus: TOP N oder LIMIT verwendet`,
        maxScore: 15,
      },
      feedbackPromptMessage: `Und? Fertig? Wie hast du den letzten Monat abgegrenzt?`,
      feedbackGoal: `Lehrling erklärt konkret welche Datum-Funktion er verwendet hat (DATEADD, DATEDIFF, GETDATE etc.). Ohne konkrete Erwähnung der Datum-Logik → nachfragen. Mit Detail → approven.`,
      scoreOnFeedback: 5,
    },
    {
      type: 'assigned_task',
      assignedBy: 'koray',
      assignMessage: `${name}, quick check: Wenn ein SSIS Package fehlschlägt, was ist der ERSTE Schritt? Öffne SSMS und wähle.`,
      task: {
        type: 'quiz',
        appType: 'ssms',
        title: 'SSIS Package Fehleranalyse',
        question: 'Ein SSIS Package ist nachts fehlgeschlagen. Was ist der erste Schritt?',
        options: [
          { text: 'Logs prüfen und Fehlermeldung analysieren', correct: true },
          { text: 'Das Package einfach nochmal laufen lassen', correct: false },
          { text: 'Alle SSIS Packages neu deployen', correct: false },
          { text: 'Sofort den Kunden anrufen', correct: false },
        ],
        scoreRight: 8, scoreWrong: -4,
      },
      feedbackPromptMessage: `Und? Was war die Antwort? Warum diese?`,
      feedbackGoal: `Lehrling erklärt konkret dass Logs zuerst gecheckt werden, damit man den Root Cause findet. Ohne Erklärung "warum Logs" → nachfragen.`,
      scoreOnFeedback: 4,
    },

    // ============ POWERBI TASKS (Andreas, Ilonka, Tim) ============
    {
      type: 'assigned_task',
      assignedBy: 'andreas',
      assignMessage: `Moin ${name}, ich brauche einen Report über die monatlichen Transaktionsvolumen — 12 Monate. Welche Visualisierung nimmst du? Öffne PowerBI.`,
      task: {
        type: 'quiz',
        appType: 'powerbi',
        title: 'Report-Visualisierung',
        question: 'Für 12 Monate Transaktionsvolumen, welche Visualisierung ist am besten?',
        options: [
          { text: 'Balken- oder Liniendiagramm mit Monaten auf X-Achse', correct: true },
          { text: 'Kreisdiagramm mit allen 12 Monaten', correct: false },
          { text: 'Eine einzelne Zahl mit dem Durchschnitt', correct: false },
          { text: 'Tabelle mit allen 12 Werten untereinander', correct: false },
        ],
        scoreRight: 10, scoreWrong: -4,
      },
      feedbackPromptMessage: `Fertig? Wieso hast du die Visualisierung gewählt?`,
      feedbackGoal: `Lehrling erklärt konkret warum Linien-/Balkendiagramm passt (Zeitverlauf, sequenziell). Ohne Begründung → nachfragen.`,
      scoreOnFeedback: 5,
    },
    {
      type: 'assigned_task',
      assignedBy: 'ilonka',
      assignMessage: `Hallo ${name}! Kannst du in PowerBI eine Zuordnung machen: welche Chart-Art passt zu welcher Kennzahl?`,
      task: {
        type: 'match',
        appType: 'powerbi',
        title: 'KPI → Chart Zuordnung',
        prompt: 'Welche Chart-Art passt zu welcher Kennzahl?',
        pairs: [
          { id: 'trend', left: 'Volumen-Trend über 12 Monate', right: 'Liniendiagramm' },
          { id: 'share', left: 'Marktanteil pro Produkt', right: 'Kreisdiagramm' },
          { id: 'compare', left: 'Umsatz-Vergleich pro Filiale', right: 'Balkendiagramm' },
          { id: 'single', left: 'Aktueller Gesamt-Portfoliowert', right: 'KPI-Kachel (einzelne Zahl)' },
        ],
        maxScore: 12, minScore: -6,
      },
      feedbackPromptMessage: `Fertig? Erzähl kurz was du zugeordnet hast.`,
      feedbackGoal: `Lehrling nennt mindestens 2 konkrete Zuordnungen (z.B. Trend → Linie, Anteil → Kreis). Ohne konkrete Details → nachfragen.`,
      scoreOnFeedback: 4,
    },
    {
      type: 'assigned_task',
      assignedBy: 'tim',
      assignMessage: `${name}, mein PowerBI-Report zeigt alle Quartale — ich brauch nur Q2 2026. Wie filterst du das? Öffne PowerBI.`,
      task: {
        type: 'quiz',
        appType: 'powerbi',
        title: 'PowerBI Filter',
        question: 'Wie filterst du einen Report auf Q2 2026?',
        options: [
          { text: 'Filter-Pane rechts benutzen und Datumsbereich April-Juni 2026 setzen', correct: true },
          { text: 'Die Quelldaten in SQL manuell auf Q2 einschränken', correct: false },
          { text: 'Alle anderen Quartale aus dem Datenmodell löschen', correct: false },
          { text: 'Screenshot vom Q2 machen und Rest zensieren', correct: false },
        ],
        scoreRight: 8, scoreWrong: -4,
      },
      feedbackPromptMessage: `Fertig? Wie genau hast du den Filter gesetzt?`,
      feedbackGoal: `Lehrling erklärt konkret dass er den Filter-Pane rechts benutzt hat + Datumsbereich (April-Juni oder ähnlich). Ohne Detail → nachfragen.`,
      scoreOnFeedback: 4,
    },
    {
      type: 'assigned_task',
      assignedBy: 'andreas',
      assignMessage: `${name}, schreib mir kurz eine Beschreibung für ein PowerBI-Dashboard das ich morgen präsentiere. Es geht um Q2 Retail-Banking KPIs. 2-3 Sätze.`,
      task: {
        type: 'text_reply',
        appType: 'powerbi',
        title: 'Dashboard Beschreibung',
        ticketSubject: 'Beschreibung Q2 Retail-Banking Dashboard',
        reporterName: 'Andreas (interne Aufgabe)',
        problemDescription: 'Schreibe eine kurze Beschreibung (2-3 Sätze) für ein PowerBI-Dashboard über Q2 Retail-Banking KPIs. Was zeigt es? Für wen ist es? Welche Kennzahlen?',
        templateHint: 'Das Dashboard visualisiert die wichtigsten KPIs des Retail-Bankings für Q2 2026...',
        scoringRubric: `- 2-3 Sätze, präzise
- Erwähnt Kennzahlen (Volumen, Transaktionen, Kunden etc.)
- Zielgruppe angesprochen (Management, Team, etc.)
- Professioneller Ton
- Rechtschreibung`,
        maxScore: 12,
      },
      feedbackPromptMessage: `Danke! Und? Welche KPIs hast du reingeschrieben?`,
      feedbackGoal: `Lehrling nennt konkrete Kennzahlen die er in der Beschreibung erwähnt hat (z.B. Transaktionsvolumen, Kundenwachstum). Ohne Details → nachfragen.`,
      scoreOnFeedback: 4,
    },

    // ============ POWERPOINT TASKS (Everyone) ============
    {
      type: 'assigned_task',
      assignedBy: 'thomas',
      assignMessage: `Hey ${name}, wie strukturierst du eine 10-Minuten Management-Präsentation über Q2 Reporting? Öffne PowerPoint.`,
      task: {
        type: 'quiz',
        appType: 'powerpoint',
        title: 'Präsentations-Struktur',
        question: 'Welche Struktur passt für eine 10-Minuten Management-Präsentation?',
        options: [
          { text: 'Titel → Executive Summary → Kernzahlen → Details → Ausblick → Fragen', correct: true },
          { text: 'Titel → 50 Slides mit Daten → Ende', correct: false },
          { text: 'Titel → Direkt in Details ohne Kontext', correct: false },
          { text: 'Nur eine Slide mit allen Kennzahlen drauf', correct: false },
        ],
        scoreRight: 10, scoreWrong: -4,
      },
      feedbackPromptMessage: `Und? Warum diese Struktur?`,
      feedbackGoal: `Lehrling erklärt konkret warum Executive Summary vorne wichtig ist (Management will Kernbotschaft zuerst). Ohne Begründung → nachfragen.`,
      scoreOnFeedback: 4,
    },
    {
      type: 'assigned_task',
      assignedBy: 'ilonka',
      assignMessage: `${name} kannst du für unsere Team-Präsentation nächste Woche einen kurzen Intro-Text schreiben? Slide 2, ~3 Sätze über CDAN.`,
      task: {
        type: 'text_reply',
        appType: 'powerpoint',
        title: 'PowerPoint Slide 2: CDAN Team-Intro',
        ticketSubject: 'Team-Intro für Präsentation',
        reporterName: 'Ilonka (interne Aufgabe)',
        problemDescription: 'Schreibe einen kurzen Intro-Text für Slide 2 einer Präsentation. Thema: CDAN Team — was wir machen (Data Warehouse, SQL, PowerBI Reports). 2-3 Sätze, professionell.',
        templateHint: 'Das CDAN-Team verantwortet das Data Warehouse der AKB...',
        scoringRubric: `- Erwähnt CDAN oder Data Warehouse
- 2-3 Sätze, präzise
- Erwähnt mindestens eine konkrete Aufgabe (SQL, SSIS, Reporting)
- Professioneller Ton
- Rechtschreibung`,
        maxScore: 12,
      },
      feedbackPromptMessage: `Danke! Was für Themen hast du in den Text eingebaut?`,
      feedbackGoal: `Lehrling nennt konkrete Themen die er erwähnt hat (SQL, SSIS, Reporting, Data Warehouse). Ohne Details → nachfragen.`,
      scoreOnFeedback: 4,
    },
    {
      type: 'assigned_task',
      assignedBy: 'andreas',
      assignMessage: `Moin ${name}, kurze Aufgabe: Ordne mir in PowerPoint die Slide-Elemente ihrer Funktion zu.`,
      task: {
        type: 'match',
        appType: 'powerpoint',
        title: 'Slide-Elemente zuordnen',
        prompt: 'Ordne die Präsentations-Elemente ihrer Funktion zu:',
        pairs: [
          { id: 'title', left: 'Titel-Slide', right: 'Thema + Zielgruppe klar machen' },
          { id: 'agenda', left: 'Agenda', right: 'Überblick über die Kapitel' },
          { id: 'summary', left: 'Executive Summary', right: 'Kernbotschaften auf einer Seite' },
          { id: 'appendix', left: 'Anhang', right: 'Zusatz-Details für Rückfragen' },
        ],
        maxScore: 12, minScore: -6,
      },
      feedbackPromptMessage: `Fertig? Was hast du zugeordnet?`,
      feedbackGoal: `Lehrling nennt mindestens 2 konkrete Zuordnungen. Ohne Details → nachfragen.`,
      scoreOnFeedback: 3,
    },
  ];
}

export { pickRandom as pickRandomTasks } from './util.js';

export function getMarkusPSmallTalk(name) {
  return [
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [`${name}, wusstest du eigentlich dass mein Kindheits-Baumhaus in Zofingen abgebrannt ist? Sitz gerade wieder im Keller und denk drüber nach... 😐`] },
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [`${name}, musste heute wieder Google Translate für meine Steuererklärung benutzen. Cazzo, italiano ist schwer wenn man es nicht kann.`] },
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [`Der Zug ins Tessin heute Abend ist ausgebucht. Bleib im Keller. Mein Leben in einem Satz.`] },
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [`${name}, weisst du was in Zofingen aktuell läuft? Nichts. Absolut nichts. Ich hasse es hier.`] },
    { type: 'dialog', target: 'markusP', speaker: 'markusP', lines: [`Hab wieder das Bewusstsein verloren im Keller. Nur kurz. Alles gut. Denk ich.`] },
  ];
}
