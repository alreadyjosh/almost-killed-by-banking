import { renderChoiceTask, renderQuizTask, renderTextReplyTask, renderMatchTask, emptyState } from './common.js';

export function renderTicketsApp(winBody, task, onComplete) {
  if (!task) {
    winBody.innerHTML = emptyState('✓', 'Keine offenen Tickets');
    return;
  }
  const badge = { badgeLabel: task.title || 'TICKET', badgeColor: '#1e6b8f' };
  switch (task.type) {
    case 'quiz':
      renderQuizTask(winBody, task, onComplete, badge);
      break;
    case 'text_reply':
      renderTextReplyTask(winBody, task, onComplete, { ...badge, badgeLabel: 'ANTWORT SCHREIBEN' });
      break;
    case 'match':
      renderMatchTask(winBody, task, onComplete, { ...badge, badgeLabel: 'ZUORDNUNG' });
      break;
    default:
      renderChoiceTask(winBody, task, onComplete, { ...badge, badgeLabel: 'NEUES TICKET' });
  }
}
