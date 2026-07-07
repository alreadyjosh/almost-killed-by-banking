export function renderTerminalApp(winBody /* task, onComplete */) {
  winBody.innerHTML = `
    <div class="cs-terminal">
      <div>Microsoft Windows [Version 10.0.22631]</div>
      <div>(c) AKB IT-Abteilung.</div>
      <div><br>C:\\Users\\Lehrling&gt; _</div>
    </div>`;
}
