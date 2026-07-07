import { mountTask } from './common.js';

export function renderPowerBIApp(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="pbi">
      <div class="pbi-ribbon">
        <div class="pbi-rib-tab active">Start</div>
        <div class="pbi-rib-tab">Einfügen</div>
        <div class="pbi-rib-tab">Modellierung</div>
        <div class="pbi-rib-tab">Ansicht</div>
        <div class="pbi-rib-tab">Optimieren</div>
      </div>
      <div class="pbi-body">
        <div class="pbi-canvas">
          <div class="pbi-report-title">AKB — Transaktionsvolumen Q2 2026</div>
          <div class="pbi-grid">
            <div class="pbi-tile pbi-tile-kpi">
              <div class="pbi-kpi-label">Gesamtvolumen</div>
              <div class="pbi-kpi-value">CHF 42.7M</div>
              <div class="pbi-kpi-delta pbi-up">▲ 8.2% vs Q1</div>
            </div>
            <div class="pbi-tile pbi-tile-kpi">
              <div class="pbi-kpi-label">Transaktionen</div>
              <div class="pbi-kpi-value">128'443</div>
              <div class="pbi-kpi-delta pbi-up">▲ 3.1%</div>
            </div>
            <div class="pbi-tile pbi-tile-kpi">
              <div class="pbi-kpi-label">Aktive Kunden</div>
              <div class="pbi-kpi-value">18'920</div>
              <div class="pbi-kpi-delta pbi-down">▼ 0.4%</div>
            </div>
            <div class="pbi-tile pbi-tile-bar">
              <div class="pbi-tile-title">Monatliches Volumen (CHF)</div>
              <div class="pbi-bars">
                ${['Apr', 'Mai', 'Jun'].map((m, i) => {
                  const h = [55, 72, 88][i];
                  return `<div class="pbi-bar-col"><div class="pbi-bar" style="height:${h}%"></div><div class="pbi-bar-lbl">${m}</div></div>`;
                }).join('')}
              </div>
            </div>
            <div class="pbi-tile pbi-tile-pie">
              <div class="pbi-tile-title">Verteilung nach Produkt</div>
              <div class="pbi-pie-wrap">
                <svg viewBox="0 0 100 100" class="pbi-pie">
                  <circle cx="50" cy="50" r="35" fill="#f2c811" />
                  <path d="M 50 50 L 50 15 A 35 35 0 0 1 82 65 Z" fill="#118dff"/>
                  <path d="M 50 50 L 82 65 A 35 35 0 0 1 30 78 Z" fill="#e66c37"/>
                </svg>
                <div class="pbi-pie-legend">
                  <div><span class="pbi-sw" style="background:#f2c811"></span> Sparen 52%</div>
                  <div><span class="pbi-sw" style="background:#118dff"></span> Kredit 31%</div>
                  <div><span class="pbi-sw" style="background:#e66c37"></span> Anlage 17%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="pbi-fieldpane">
          <div class="pbi-pane-title">Felder</div>
          <div class="pbi-field">📊 FACT_TXN</div>
          <div class="pbi-field-sub">▸ amount</div>
          <div class="pbi-field-sub">▸ txn_date</div>
          <div class="pbi-field-sub">▸ currency</div>
          <div class="pbi-field">📅 DIM_DATE</div>
          <div class="pbi-field-sub">▸ month</div>
          <div class="pbi-field-sub">▸ quarter</div>
          <div class="pbi-field">👤 DIM_CUSTOMER</div>
        </div>
      </div>
      <div class="pbi-taskoverlay" id="pbi-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  const overlay = winBody.querySelector('#pbi-taskoverlay');
  if (task) {
    mountTask(overlay, task, onComplete, { badgeLabel: 'REPORT-AUFGABE', badgeColor: '#c8a80f' });
  }
}
