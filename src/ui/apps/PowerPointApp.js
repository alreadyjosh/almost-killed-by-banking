import { mountTask } from './common.js';

export function renderPowerPointApp(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="pptx">
      <div class="pptx-ribbon">
        <div class="pptx-rib-tab active">Start</div>
        <div class="pptx-rib-tab">Einfügen</div>
        <div class="pptx-rib-tab">Entwurf</div>
        <div class="pptx-rib-tab">Übergänge</div>
        <div class="pptx-rib-tab">Bildschirmpräsentation</div>
      </div>
      <div class="pptx-body">
        <div class="pptx-slides">
          <div class="pptx-slide-thumb active">
            <div class="pptx-thumb-num">1</div>
            <div class="pptx-thumb-preview pptx-thumb-title"></div>
          </div>
          <div class="pptx-slide-thumb">
            <div class="pptx-thumb-num">2</div>
            <div class="pptx-thumb-preview pptx-thumb-content"></div>
          </div>
          <div class="pptx-slide-thumb">
            <div class="pptx-thumb-num">3</div>
            <div class="pptx-thumb-preview pptx-thumb-content"></div>
          </div>
          <div class="pptx-slide-thumb">
            <div class="pptx-thumb-num">4</div>
            <div class="pptx-thumb-preview pptx-thumb-chart"></div>
          </div>
        </div>
        <div class="pptx-canvas">
          <div class="pptx-slide">
            <div class="pptx-slide-title">Q2 Reporting — AKB Data Warehouse</div>
            <div class="pptx-slide-sub">Präsentiert an: Management Meeting</div>
            <div class="pptx-slide-footer">AKB IT — CDAN</div>
          </div>
          <div class="pptx-notes">
            <div class="pptx-notes-label">Notizen</div>
            <div class="pptx-notes-text">Klicke hier, um Notizen hinzuzufügen...</div>
          </div>
        </div>
      </div>
      <div class="pptx-taskoverlay" id="pptx-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;

  const overlay = winBody.querySelector('#pptx-taskoverlay');
  if (task) {
    mountTask(overlay, task, onComplete, { badgeLabel: 'PRÄSENTATION', badgeColor: '#b7472a' });
  }
}
