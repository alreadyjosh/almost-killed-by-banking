import { renderChoiceTask, renderQuizTask, emptyState } from './common.js';

export function renderEmailApp(winBody, task, onComplete) {
  if (!task) {
    winBody.innerHTML = emptyState('📭', 'Keine neuen E-Mails');
    return;
  }
  if (task.type === 'quiz') {
    renderQuizTask(winBody, task, onComplete, { badgeLabel: task.title || 'E-MAIL', badgeColor: '#0f6cbd' });
  } else {
    renderChoiceTask(winBody, task, onComplete, { badgeLabel: 'NEUE E-MAIL', badgeColor: '#0f6cbd' });
  }
}
