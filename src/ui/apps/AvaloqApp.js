import { mountTask } from './common.js';

export function renderAvaloqApp(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="avaloq">
      <div class="avaloq-titlebar">Avaloq Workbench — akb-prod</div>
      <div class="avaloq-body">
        <div class="avaloq-tree">
          <div>📁 Business Products</div>
          <div style="padding-left:16px">▸ SAVINGS_STD</div>
          <div style="padding-left:16px">▸ CREDIT_MORTGAGE</div>
          <div>📁 Scripts</div>
        </div>
        <div class="avaloq-editor">
DEFINE PROC handle_interest_calc
  arg accno   : ACCOUNT.NUMBER
BEGIN
  -- Berechnet Zinsen auf Sparkonto
  ...
END;</div>
      </div>
      <div class="avaloq-taskoverlay" id="avaloq-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;
  const overlay = winBody.querySelector('#avaloq-taskoverlay');
  if (task) mountTask(overlay, task, onComplete, { badgeLabel: 'AVALOQ-AUFGABE', badgeColor: '#004b8d' });
}
