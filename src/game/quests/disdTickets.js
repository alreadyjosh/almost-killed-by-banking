/**
 * DISD ticket pool. On each department load, a random subset is drawn.
 * Mix of types: choice, quiz, text_reply, match.
 * Each ticket has location: 'computer', appType: 'tickets'.
 */

export function getDISDTicketPool(name) {
  return [
    // ============ CHOICE TICKETS ============
    { type: 'choice', location: 'computer', appType: 'tickets',
      prompt: 'Ein Mitarbeiter ruft an: "Ich kann mich nicht bei Windows einloggen!"',
      choices: [
        { text: '"Haben Sie Ihr Passwort kürzlich geändert? Versuchen Sie das alte Passwort."', score: 8, response: 'Gut gedacht! Er hatte das Passwort vergessen.' },
        { text: '"Haben Sie den Computer schon neugestartet?"', score: 5, response: 'Klassiker. Hat aber nicht geholfen — es war das Passwort.' },
        { text: '"Da kann ich nix machen, wenden Sie sich an Ihren Vorgesetzten."', score: -10, response: 'Marc schaut dich entsetzt an. Das ist genau unser Job!' },
      ]
    },
    { type: 'choice', location: 'computer', appType: 'tickets',
      prompt: 'Ein Mitarbeiter will Zugang zu vertraulichen Daten ohne Genehmigung vom Vorgesetzten.',
      choices: [
        { text: 'Zugang verweigern und den korrekten Prozess erklären', score: 12, response: 'Richtig! Compliance ist bei einer Bank extrem wichtig.' },
        { text: 'Zugang trotzdem geben — der Mitarbeiter klingt dringend', score: -15, response: 'FALSCH! Bei einer Bank gibt man NIE Zugang ohne Genehmigung!' },
        { text: 'Den Vorgesetzten des Mitarbeiters direkt anrufen', score: 8, response: 'Proaktiv! Der Vorgesetzte bestätigt und du kannst den Zugang einrichten.' },
      ]
    },
    { type: 'choice', location: 'computer', appType: 'tickets',
      prompt: '"WAS IST DAS FÜR EIN LADEN?! MEIN OUTLOOK GEHT SEIT 2 STUNDEN NICHT!"',
      choices: [
        { text: '"Ich verstehe Ihre Frustration. Lassen Sie mich das sofort anschauen."', score: 10, response: 'Der Anrufer beruhigt sich. Professionell reagiert!' },
        { text: '"Haben Sie schon neugestartet? Das löst 90% aller Probleme."', score: 4, response: 'Stimmt zwar, aber der Ton... Er fühlt sich nicht ernst genommen.' },
        { text: '"Bitte beruhigen Sie sich erst mal, so kann ich Ihnen nicht helfen."', score: -3, response: 'Er wird noch wütender. Nicht die beste Strategie.' },
      ]
    },
    { type: 'choice', location: 'computer', appType: 'tickets',
      prompt: 'Ein Mitarbeiter aus einer anderen Filiale meldet: "Mein Bildschirm bleibt schwarz nach dem Login."',
      choices: [
        { text: 'Remote Session starten und den Bildschirm-Adapter prüfen', score: 10, response: 'Guter Ansatz! Der Zweitmonitor war einfach nicht als primär eingestellt.' },
        { text: 'Ihm sagen den Bildschirm auszutauschen', score: -6, response: 'Der Bildschirm war fein. Verschwendete Kosten.' },
        { text: 'Erst prüfen ob VPN aktiv ist bevor du Remote startest', score: 12, response: 'Sehr gut! Der VPN war nicht verbunden — das war das Kernproblem.' },
      ]
    },
    { type: 'choice', location: 'computer', appType: 'tickets',
      prompt: 'Ein Kollege ruft an: "Ich bekomme die Fehlermeldung DEP-2401 in URO."',
      choices: [
        { text: 'In der Wissensdatenbank nachschlagen was DEP-2401 bedeutet', score: 10, response: 'Richtig! In der Wissensdatenbank stand: URO-Modul neu synchronisieren.' },
        { text: 'Sofort an das URO-Team eskalieren', score: 2, response: 'Vuko ruft zurück: "Guck erst in der Doku bevor du eskalierst."' },
        { text: '"Ignorieren Sie die Meldung einfach"', score: -12, response: 'Der Fehler betrifft die Kontobuchung. Marc ist NICHT amüsiert.' },
      ]
    },

    // ============ QUIZ TICKETS ============
    { type: 'quiz', location: 'computer', appType: 'tickets',
      title: 'URO BANKING SOFTWARE',
      question: 'Ein Berater meldet: "URO zeigt Fehlermeldung 4012 beim Kontoabschluss." Was ist der erste Schritt?',
      options: [
        { text: 'URO Cache leeren und neu starten', correct: true },
        { text: 'Sofort an die Entwickler eskalieren', correct: false },
        { text: 'Den Berater bitten morgen nochmal zu versuchen', correct: false },
        { text: 'URO deinstallieren und neu installieren', correct: false },
      ],
      scoreRight: 10, scoreWrong: -5,
    },
    { type: 'quiz', location: 'computer', appType: 'tickets',
      title: 'ELIGAMO',
      question: 'Ein Benutzer hat sich bei Eligamo ausgesperrt. Was prüfst du zuerst?',
      options: [
        { text: 'Ob der Account gesperrt ist und ggf. entsperren', correct: true },
        { text: 'Eligamo komplett neu installieren', correct: false },
        { text: 'Den Benutzer bitten einen neuen Account zu erstellen', correct: false },
      ],
      scoreRight: 8, scoreWrong: -5,
    },
    { type: 'quiz', location: 'computer', appType: 'tickets',
      title: 'ACTIVE DIRECTORY',
      question: 'Ein Mitarbeiter hat die Abteilung gewechselt und braucht Zugriff auf neue Ordner. Wo passt du das an?',
      options: [
        { text: 'Über die entsprechenden AD-Gruppen zuweisen', correct: true },
        { text: 'Direkte NTFS-Berechtigungen auf den Ordner setzen', correct: false },
        { text: 'Ihm einfach das Passwort eines Kollegen geben', correct: false },
      ],
      scoreRight: 10, scoreWrong: -8,
    },
    { type: 'quiz', location: 'computer', appType: 'tickets',
      title: 'PHISHING-ALERT',
      question: 'Ein Mitarbeiter leitet dir eine verdächtige E-Mail weiter mit einem Link zu "akb-secure-login.com". Was tust du?',
      options: [
        { text: 'Sofort an das Security-Team eskalieren, die Mail nicht anklicken', correct: true },
        { text: 'Den Link öffnen um zu prüfen ob er echt ist', correct: false },
        { text: 'Die Mail einfach löschen und nichts sagen', correct: false },
      ],
      scoreRight: 15, scoreWrong: -12,
    },

    // ============ TEXT REPLY TICKETS ============
    { type: 'text_reply', location: 'computer', appType: 'tickets',
      ticketSubject: 'Passwort zurückgesetzt',
      reporterName: 'Frau Meier',
      problemDescription: 'Frau Meier hatte sich ausgesperrt. Du hast ihr Windows-Passwort erfolgreich zurückgesetzt (temporär: AKB2026!). Schreibe ihr eine professionelle Antwort im Ticketsystem und teile ihr das temporäre Passwort mit.',
      templateHint: `Hallo Frau Meier, ich habe Ihr Passwort zurückgesetzt... Freundliche Grüsse, ${name}`,
      scoringRubric: `- Höfliche Anrede mit "Frau Meier"
- Klare Information dass Passwort zurückgesetzt wurde
- Temporäres Passwort AKB2026! wird mitgeteilt
- Hinweis dass sie es beim ersten Login ändern muss
- Freundliche Grussformel`,
      maxScore: 15,
    },
    { type: 'text_reply', location: 'computer', appType: 'tickets',
      ticketSubject: 'URO Cache-Problem gelöst',
      reporterName: 'Herr Steiner',
      problemDescription: 'Herr Steiner konnte in URO keinen Kontoabschluss durchführen (Fehler 4012). Du hast den Cache geleert und URO neu gestartet. Das Problem ist gelöst. Verfasse eine kurze Antwort im Ticketsystem.',
      templateHint: `Guten Tag Herr Steiner, das Problem konnte durch Leerung des URO-Caches behoben werden... Freundliche Grüsse, ${name}`,
      scoringRubric: `- Klare Erklärung was gemacht wurde (Cache geleert, Neustart)
- Höflicher Ton
- Vollständiger Satzbau, keine Umgangssprache
- Optional: Hinweis dass er sich bei erneutem Auftreten melden kann`,
      maxScore: 15,
    },
    { type: 'text_reply', location: 'computer', appType: 'tickets',
      ticketSubject: 'Antwort auf Zugriffsanfrage',
      reporterName: 'Herr Widmer',
      problemDescription: 'Herr Widmer hat um Zugriff auf einen vertraulichen Ordner gebeten, hatte aber KEINE Genehmigung von seinem Vorgesetzten beigefügt. Du musst ihm erklären dass der Antrag zuerst vom Vorgesetzten unterschrieben werden muss, ohne dabei unhöflich zu wirken.',
      templateHint: `Guten Tag Herr Widmer, für die Freigabe benötige ich noch...`,
      scoringRubric: `- Höflich aber klar dass die Anfrage nicht ausgeführt werden kann
- Genehmigung vom Vorgesetzten wird erwähnt
- KEINE Ausnahme wird angedeutet
- Nächste Schritte werden klar erklärt
- Professioneller Ton für Banken-Umfeld`,
      maxScore: 18,
    },

    // ============ MATCH TICKETS ============
    { type: 'match', location: 'computer', appType: 'tickets',
      title: 'FEHLERCODES ZUORDNEN',
      prompt: 'Ordne die URO-Fehlercodes den passenden Lösungen zu:',
      pairs: [
        { id: 'err_4012', left: 'URO Fehler 4012', right: 'Cache leeren und URO neu starten' },
        { id: 'err_2401', left: 'URO Fehler DEP-2401', right: 'Modul neu synchronisieren' },
        { id: 'err_login', left: 'Windows Login schlägt fehl', right: 'Passwort zurücksetzen im AD' },
        { id: 'err_black', left: 'Bildschirm bleibt schwarz nach Login', right: 'Grafikadapter prüfen / VPN checken' },
      ],
      maxScore: 15, minScore: -8,
    },
    { type: 'match', location: 'computer', appType: 'tickets',
      title: 'SOFTWARE → ZUSTÄNDIGKEIT',
      prompt: 'Welche Software gehört zu welchem Team? Ordne zu:',
      pairs: [
        { id: 'uro_team', left: 'URO Banking-Modul', right: 'Application Management (DIAC)' },
        { id: 'ad_team', left: 'Active Directory', right: 'Service Desk (DISD)' },
        { id: 'ssis_team', left: 'SSIS Package Fehler', right: 'Data Warehouse (CDAN)' },
        { id: 'avaloq_team', left: 'Avaloq Parametrierung', right: 'Product & Assets (DDPA)' },
      ],
      maxScore: 12, minScore: -6,
    },
    { type: 'match', location: 'computer', appType: 'tickets',
      title: 'ANRUFERTYPEN & VERHALTEN',
      prompt: 'Ordne dem Anrufer-Typ die beste Reaktion zu:',
      pairs: [
        { id: 'angry', left: 'Wütender Abteilungsleiter', right: 'Ruhig bleiben, Frustration anerkennen, zur Sache' },
        { id: 'confused', left: 'Verwirrter neuer Mitarbeiter', right: 'Schritt für Schritt erklären, geduldig bleiben' },
        { id: 'vip', left: 'Vorstandsmitglied mit dringendem Problem', right: 'Sofort priorisieren und persönlich lösen' },
        { id: 'suspicious', left: 'Anfrage nach Passwort per Telefon', right: 'Nie am Telefon rausgeben, Prozess erklären' },
      ],
      maxScore: 15, minScore: -8,
    },
  ];
}

export { pickRandom as pickRandomTickets } from './util.js';
