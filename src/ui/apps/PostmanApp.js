import { mountTask } from './common.js';

export function renderPostmanApp(winBody, task, onComplete) {
  winBody.innerHTML = `
    <div class="postman">
      <div class="postman-tabs"><div class="postman-tab active">POST /api/v1/accounts</div></div>
      <div class="postman-req">
        <div class="postman-url"><span class="postman-method">POST</span> https://api.akb.ch/v1/accounts</div>
        <button class="postman-send">Send</button>
      </div>
      <div class="postman-body-tabs">
        <div class="postman-bt active">Body</div>
        <div class="postman-bt">Headers</div>
        <div class="postman-bt">Tests</div>
      </div>
      <div class="postman-body">{
  "customerId": "10018",
  "accountType": "SAVINGS",
  "currency": "CHF"
}</div>
      <div class="postman-taskoverlay" id="postman-taskoverlay" style="display:${task ? 'flex' : 'none'}"></div>
    </div>`;
  const overlay = winBody.querySelector('#postman-taskoverlay');
  if (task) mountTask(overlay, task, onComplete, { badgeLabel: 'API-TEST', badgeColor: '#ef5b25' });
}
