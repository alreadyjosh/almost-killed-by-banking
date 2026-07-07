/**
 * DIAC (2nd Level Application Management) task pool.
 *
 * Three categories:
 * - Standalone 2nd-level tickets in the AKB Ticketsystem (more specific, tougher than DISD)
 * - Sabrina-assigned Teams tasks for Jira/Confluence restarts (command tasks in RDP terminal)
 * - Assigned Jira ScriptRunner/Groovy/Automation tasks in Edge → Jira
 */

// ============ STANDALONE 2ND LEVEL TICKETS ============
export function getDIACTicketPool(name) {
  return [
    {
      type: 'choice',
      location: 'computer',
      appType: 'tickets',
      prompt: 'Eskaliert von DISD: "URO stürzt bei ALLEN Nutzern beim Kontoabschluss reproduzierbar ab, Fehler INTERNAL_500."',
      choices: [
        { text: 'Server-Logs prüfen, dann Datenbank-Verbindungspool checken, dann Hersteller kontaktieren', score: 12, response: 'Perfekt strukturiert. Root Cause war ein Connection Pool Leak.' },
        { text: 'Alle User bitten den Cache zu leeren', score: -8, response: 'Das ist ein DISD-Move. Bei 500 Fehlern MUSS 2nd Level tiefer graben.' },
        { text: 'Sofort Rollback der letzten Release', score: 2, response: 'Vorsichtig! Rollback ohne Root Cause Analyse ist riskant. Sabrina rollt die Augen.' },
      ],
    },
    {
      type: 'quiz',
      location: 'computer',
      appType: 'tickets',
      title: '2ND LEVEL — LOG ANALYSIS',
      question: 'Du findest im Applikations-Log: "OutOfMemoryError: GC overhead limit exceeded". Was ist der wahrscheinlichste Root Cause?',
      options: [
        { text: 'Memory-Leak oder zu kleiner Heap — JVM Heap-Grösse und Memory-Dump analysieren', correct: true },
        { text: 'Server einfach neustarten und ignorieren', correct: false },
        { text: 'Anwendung neu deployen ohne Analyse', correct: false },
        { text: 'Kunde soll ein neues Passwort bekommen', correct: false },
      ],
      scoreRight: 12, scoreWrong: -6,
    },
    {
      type: 'quiz',
      location: 'computer',
      appType: 'tickets',
      title: '2ND LEVEL — SSO ISSUE',
      question: 'Ein User meldet "SSO Login geht sporadisch nicht" (mal ja, mal nein). Wo suchst du zuerst?',
      options: [
        { text: 'IdP-Logs + Token-Uhrzeit-Drift zwischen Client und Server prüfen (NTP)', correct: true },
        { text: 'Windows neu installieren', correct: false },
        { text: 'Dem User ein zweites Konto anlegen', correct: false },
      ],
      scoreRight: 10, scoreWrong: -5,
    },
    {
      type: 'text_reply',
      location: 'computer',
      appType: 'tickets',
      ticketSubject: 'Externer Partner — API Timeout',
      reporterName: 'Partner XYZ AG (extern)',
      problemDescription: 'Der externe Partner meldet: "Ihre API antwortet bei uns oft erst nach 30 Sekunden. Bei uns läuft ein Batch-Job der schnelle Antworten braucht." Schreibe eine professionelle Antwort mit Ursache-Analyse und nächsten Schritten.',
      templateHint: 'Guten Tag, danke für Ihre Meldung. Wir haben die Latenz analysiert und...',
      scoringRubric: `- Höfliche Anrede (extern)
- Klare Anerkennung des Problems
- Konkrete nächste Schritte (Logs analysieren, Rückmeldung Timeframe)
- Erwähnt intern zuständiges Team (DIAC)
- Professionell für externen Partner (KEINE Umgangssprache)`,
      maxScore: 18,
    },
    {
      type: 'match',
      location: 'computer',
      appType: 'tickets',
      title: 'ESKALATIONS-ZUORDNUNG',
      prompt: 'Ordne jedem 2nd-Level Ticket die richtige nächste Aktion zu:',
      pairs: [
        { id: 'db', left: 'Applikation antwortet gar nicht mehr', right: 'DB Health + Application-Server-Log prüfen' },
        { id: 'perf', left: 'Response Times langsam für alle', right: 'Load-Monitoring + Ressourcen-Auslastung prüfen' },
        { id: 'sso', left: 'Sporadische SSO Login-Fails', right: 'IdP-Logs + NTP Zeitdrift prüfen' },
        { id: 'ext', left: 'Externer Partner meldet API-Timeouts', right: 'Externe Latenz + Rate-Limits + Firewall prüfen' },
      ],
      maxScore: 15, minScore: -8,
    },
  ];
}

// ============ ASSIGNED TASKS (via Teams from Sabrina & Team) ============
export function getDIACAssignedTaskPool(name) {
  return [
    // ---- Sabrina: Jira restart ----
    {
      type: 'assigned_task',
      assignedBy: 'sabrina',
      assignMessage: `${name}, Jira ist überlastet — mehrere User melden Timeouts. Kannst du sofort über die Remote Desktop Session auf den Jumphost und Jira restarten? "systemctl restart jira" im Terminal.`,
      task: {
        type: 'command',
        appType: 'rdp',
        title: 'Jira Service Restart',
        prompt: 'Öffne die Remote Desktop App, logge dich in den Jumphost ein, öffne das Terminal und führe den Restart-Befehl aus.',
        expectedCommand: 'systemctl restart jira',
        scoreOnRun: 12,
      },
      feedbackPromptMessage: `Und? Jira wieder up? Was hast du geprüft?`,
      feedbackGoal: `Der Lehrling muss KONKRET erklären dass er systemctl restart jira ausgeführt hat und idealerweise nachher Jira via Edge/Browser geprüft hat ob es wieder erreichbar ist. Ohne diese Details → nachfragen. Mit Detail → approven.`,
      scoreOnFeedback: 6,
    },
    // ---- Sabrina: Confluence restart ----
    {
      type: 'assigned_task',
      assignedBy: 'sabrina',
      assignMessage: `${name}, Confluence antwortet extrem langsam — User beschweren sich massiv. Bitte restarten über den Jumphost. Du weisst wie.`,
      task: {
        type: 'command',
        appType: 'rdp',
        title: 'Confluence Service Restart',
        prompt: 'Öffne die Remote Desktop App, logge dich in den Jumphost ein, öffne das Terminal und führe den Restart-Befehl aus.',
        expectedCommand: 'systemctl restart confluence',
        scoreOnRun: 12,
      },
      feedbackPromptMessage: `Confluence wieder oben? Wie lange war die Downtime ungefähr?`,
      feedbackGoal: `Lehrling erklärt konkret dass er systemctl restart confluence ausgeführt hat und die Downtime beobachtet hat (~20s). Ohne Details → nachfragen.`,
      scoreOnFeedback: 5,
    },

    // ---- Simon: Jira ScriptRunner Groovy quiz ----
    {
      type: 'assigned_task',
      assignedBy: 'simon',
      assignMessage: `Hey ${name}, ich brauch eine Meinung zu einem ScriptRunner Groovy Script. Öffne Jira (via Edge) und antworte mir dann was du gewählt hättest.`,
      task: {
        type: 'quiz',
        appType: 'edge',
        title: 'Jira ScriptRunner — Groovy',
        question: 'Ein Groovy-Script im ScriptRunner soll bei Ticket-Erstellung automatisch das Feld "Priority" auf "High" setzen wenn "Summary" das Wort "outage" enthält. Welcher Ansatz ist korrekt?',
        options: [
          { text: 'Post Function auf "Create" Transition mit issue.summary.contains("outage") → issue.priority = "High"', correct: true },
          { text: 'Auf jedem User-Login alle Tickets durchscannen', correct: false },
          { text: 'Alle Priorities manuell in JQL setzen', correct: false },
          { text: 'Die Datenbank direkt updaten', correct: false },
        ],
        scoreRight: 12, scoreWrong: -6,
      },
      feedbackPromptMessage: `Und? Was war die richtige Antwort und warum?`,
      feedbackGoal: `Lehrling erklärt konkret dass eine Post Function auf Create Transition korrekt ist. Bonus wenn er "issue.summary.contains" oder ähnliches erwähnt. Ohne konkretes Detail → nachfragen.`,
      scoreOnFeedback: 5,
    },

    // ---- Vuko: Jira Automation flow (match) ----
    {
      type: 'assigned_task',
      assignedBy: 'vuko',
      assignMessage: `Yo ${name}, ich baue grad eine Jira Automation Rule. Ordne mir die Bausteine ihrer Funktion zu — öffne Jira in Edge.`,
      task: {
        type: 'match',
        appType: 'edge',
        title: 'Jira Automation — Ablaufdiagramm',
        prompt: 'Ordne die Automation-Bausteine ihrer Funktion zu:',
        pairs: [
          { id: 'trigger', left: 'Trigger: "Issue transitioned"', right: 'Startet die Rule wenn ein Ticket in einen Status wechselt' },
          { id: 'condition', left: 'Condition: "Priority = High"', right: 'Filtert nur relevante Tickets weiter' },
          { id: 'action', left: 'Action: "Send Slack notification"', right: 'Führt Effekt aus wenn Condition passt' },
          { id: 'branch', left: 'Branch: "Für alle Sub-tasks"', right: 'Iteriert über verwandte Issues' },
        ],
        maxScore: 15, minScore: -8,
      },
      feedbackPromptMessage: `Danke! Welche Bausteine waren dir vorher unklar?`,
      feedbackGoal: `Lehrling nennt konkret mindestens 2 Bausteine (Trigger, Condition, Action, Branch) und erklärt kurz was sie tun. Ohne Detail → nachfragen.`,
      scoreOnFeedback: 5,
    },

    // ---- Marc F.: Confluence page write ----
    {
      type: 'assigned_task',
      assignedBy: 'marcF',
      assignMessage: `${name}, kannst du eine kurze Confluence-Doku für unser Restart-Playbook schreiben? Ich brauch nur einen Einleitungs-Absatz (2-3 Sätze). Öffne Edge → Confluence.`,
      task: {
        type: 'text_reply',
        appType: 'edge',
        title: 'Confluence — Restart-Playbook Intro',
        ticketSubject: 'Restart-Playbook Einleitung',
        reporterName: 'Marc F. (interne Aufgabe)',
        problemDescription: 'Schreibe einen kurzen Einleitungs-Absatz (2-3 Sätze) für die Confluence-Seite "Restart Playbook". Beschreibe kurz für wen die Seite ist (2nd Level DIAC) und was drin steht (systemctl-Befehle für Jira/Confluence Restarts).',
        templateHint: 'Diese Seite beschreibt für das DIAC 2nd Level Team...',
        scoringRubric: `- Zielgruppe klar (DIAC 2nd Level)
- Erwähnt Restart-Prozess (systemctl / Jumphost)
- 2-3 Sätze, präzise
- Professioneller Ton
- Rechtschreibung`,
        maxScore: 15,
      },
      feedbackPromptMessage: `Danke! Was hast du in den Text geschrieben?`,
      feedbackGoal: `Lehrling erklärt konkret was er in den Text reingeschrieben hat (Zielgruppe, systemctl-Befehle). Ohne Details → nachfragen.`,
      scoreOnFeedback: 5,
    },

    // ---- Blertim: Second Jira quiz (JQL) ----
    {
      type: 'assigned_task',
      assignedBy: 'blertim',
      assignMessage: `${name}, ich brauch die richtige JQL Query — alle offenen High-Priority Tickets im Projekt APP. Öffne Jira in Edge.`,
      task: {
        type: 'quiz',
        appType: 'edge',
        title: 'Jira JQL Query',
        question: 'Welche JQL findet alle offenen High-Priority Tickets im Projekt APP?',
        options: [
          { text: 'project = APP AND status != Done AND priority = High', correct: true },
          { text: 'SELECT * FROM APP WHERE priority = High', correct: false },
          { text: 'FIND APP:High UNRESOLVED', correct: false },
          { text: 'jql: APP high open', correct: false },
        ],
        scoreRight: 10, scoreWrong: -5,
      },
      feedbackPromptMessage: `Und? Welche Query war richtig und warum?`,
      feedbackGoal: `Lehrling nennt konkret die richtige JQL-Struktur (project = X AND status != Done AND priority = High). Ohne konkrete Erwähnung der Syntax → nachfragen.`,
      scoreOnFeedback: 4,
    },
  ];
}

export { pickRandom as pickRandomTasks } from './util.js';
