import { mountTask } from './common.js';

export function renderSSMSApp(winBody, task, onComplete) {
  const treeItems = [
    { name: 'DWH_AKB', type: 'db', open: true, children: [
      { name: 'dbo.CUSTOMERS', type: 'table' },
      { name: 'dbo.ACCOUNTS', type: 'table' },
      { name: 'dbo.TRANSACTIONS', type: 'table' },
      { name: 'dbo.PRODUCTS', type: 'table' },
      { name: 'dbo.DIM_DATE', type: 'table' },
      { name: 'dbo.FACT_TXN', type: 'table' },
    ]},
    { name: 'REPORTING', type: 'db', children: [] },
    { name: 'STAGING', type: 'db', children: [] },
  ];

  const defaultQuery = task?.sql?.initial || `SELECT TOP 100 *
FROM dbo.TRANSACTIONS
WHERE txn_date >= DATEADD(day, -30, GETDATE())
ORDER BY txn_date DESC;`;

  winBody.innerHTML = `
    <div class="ssms">
      <div class="ssms-toolbar">
        <button class="ssms-btn ssms-btn-run">▶ Ausführen</button>
        <button class="ssms-btn">✓ Parsen</button>
        <button class="ssms-btn">▪ Stop</button>
        <span class="ssms-tb-sep"></span>
        <select class="ssms-db-select">
          <option>DWH_AKB</option>
          <option>REPORTING</option>
          <option>STAGING</option>
        </select>
      </div>
      <div class="ssms-body">
        <div class="ssms-tree">
          <div class="ssms-tree-title">Object Explorer</div>
          ${renderTree(treeItems)}
        </div>
        <div class="ssms-editor-col">
          <div class="ssms-tab-bar">
            <div class="ssms-tab active">SQLQuery1.sql</div>
          </div>
          <textarea class="ssms-editor" spellcheck="false">${defaultQuery}</textarea>
          <div class="ssms-results">
            <div class="ssms-results-tabs">
              <div class="ssms-res-tab active">Ergebnisse</div>
              <div class="ssms-res-tab">Meldungen</div>
            </div>
            <div class="ssms-results-body" id="ssms-results-body">
              <div class="ssms-hint">Drücke ▶ Ausführen um die Abfrage zu starten.</div>
            </div>
          </div>
        </div>
      </div>
      <div class="ssms-taskoverlay" id="ssms-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  const runBtn = winBody.querySelector('.ssms-btn-run');
  const resultsBody = winBody.querySelector('#ssms-results-body');
  const editor = winBody.querySelector('.ssms-editor');
  const overlay = winBody.querySelector('#ssms-taskoverlay');

  runBtn.addEventListener('click', () => {
    resultsBody.innerHTML = `<div class="ssms-running">Query wird ausgeführt...</div>`;
    setTimeout(() => {
      resultsBody.innerHTML = renderSampleResults(editor.value);
    }, 700);
  });

  if (task) mountTask(overlay, task, onComplete, { badgeLabel: 'SQL-AUFGABE', badgeColor: '#a1170a' });
}

function renderTree(items, level = 0) {
  return items.map(it => {
    const icon = it.type === 'db' ? '🗄️' : '📋';
    const kids = it.children && it.open
      ? `<div class="ssms-tree-kids">${renderTree(it.children, level + 1)}</div>`
      : '';
    return `<div class="ssms-tree-item" style="padding-left:${8 + level * 12}px">${icon} ${it.name}</div>${kids}`;
  }).join('');
}

function renderSampleResults(sql) {
  const q = (sql || '').toLowerCase();
  if (q.includes('transactions')) {
    return `<table class="ssms-table">
      <thead><tr><th>txn_id</th><th>customer_id</th><th>amount</th><th>txn_date</th><th>currency</th></tr></thead>
      <tbody>
        <tr><td>7823421</td><td>10018</td><td>1250.00</td><td>2026-06-30</td><td>CHF</td></tr>
        <tr><td>7823420</td><td>10122</td><td>4800.50</td><td>2026-06-30</td><td>CHF</td></tr>
        <tr><td>7823419</td><td>10018</td><td>-320.00</td><td>2026-06-29</td><td>CHF</td></tr>
        <tr><td>7823418</td><td>10774</td><td>15000.00</td><td>2026-06-29</td><td>EUR</td></tr>
        <tr><td>7823417</td><td>10203</td><td>75.20</td><td>2026-06-28</td><td>CHF</td></tr>
      </tbody></table>
      <div class="ssms-rowcount">(5 Zeilen betroffen — 47 ms)</div>`;
  }
  return `<div class="ssms-msg">Command(s) completed successfully. (0 rows, 12 ms)</div>`;
}
