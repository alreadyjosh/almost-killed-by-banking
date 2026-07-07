/**
 * Shared state for internal services (Jira, Confluence).
 * Used by EdgeApp (browser) and RdpApp (terminal) to simulate real service restarts.
 */

const DEFAULT_RESTART_MS = 20_000;
const startTime = Date.now() - 3 * 3600 * 1000; // "started" 3h ago

const services = {
  jira: { name: 'jira', displayName: 'Jira', restartingUntil: 0, pid: 8421 },
  confluence: { name: 'confluence', displayName: 'Confluence', restartingUntil: 0, pid: 8534 },
};

const listeners = new Set();

function notify() {
  for (const fn of listeners) {
    try { fn(); } catch (e) { console.error(e); }
  }
}

export function subscribeServices(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getService(name) {
  return services[name] || null;
}

export function isServiceDown(name) {
  const s = services[name];
  if (!s) return false;
  return Date.now() < s.restartingUntil;
}

export function secondsRemaining(name) {
  const s = services[name];
  if (!s) return 0;
  return Math.max(0, Math.ceil((s.restartingUntil - Date.now()) / 1000));
}

export function restartService(name, durationMs = DEFAULT_RESTART_MS) {
  const s = services[name];
  if (!s) return false;
  s.restartingUntil = Date.now() + durationMs;
  notify();
  // Notify again when it's back up
  setTimeout(notify, durationMs + 200);
  return true;
}

export function resetServices() {
  for (const key of Object.keys(services)) {
    services[key].restartingUntil = 0;
  }
  notify();
}

function fmtDuration(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${sec}s`;
  return `${sec}s`;
}

function fmtDate(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} UTC`;
}

export function getStatusOutput(name) {
  const s = services[name];
  if (!s) return `Unit ${name}.service could not be found.`;

  const isDown = Date.now() < s.restartingUntil;
  const activeSince = new Date(startTime);
  const uptimeMs = Date.now() - startTime;

  if (isDown) {
    const remaining = secondsRemaining(name);
    return [
      `● ${name}.service - Atlassian ${s.displayName} Server`,
      `     Loaded: loaded (/etc/systemd/system/${name}.service; enabled)`,
      `     Active: \x1b[33mactivating (auto-restart)\x1b[0m since ${fmtDate(new Date(s.restartingUntil - DEFAULT_RESTART_MS))}; ${DEFAULT_RESTART_MS/1000 - remaining}s ago`,
      `   Main PID: --`,
      `     Tasks: warming up`,
      `     Memory: 128M`,
      `     Status: "Waiting for tomcat startup... (~${remaining}s remaining)"`,
    ].join('\n');
  }

  return [
    `● ${name}.service - Atlassian ${s.displayName} Server`,
    `     Loaded: loaded (/etc/systemd/system/${name}.service; enabled; vendor preset: enabled)`,
    `     Active: \x1b[32mactive (running)\x1b[0m since ${fmtDate(activeSince)}; ${fmtDuration(uptimeMs)} ago`,
    `   Main PID: ${s.pid} (java)`,
    `     Tasks: 42`,
    `     Memory: 2.4G`,
    `     CGroup: /system.slice/${name}.service`,
    `             └─${s.pid} /usr/lib/jvm/java-11/bin/java -Xmx2G -jar ${name}.jar`,
  ].join('\n');
}

export function getRestartOutput(name) {
  const s = services[name];
  if (!s) return `Failed to restart ${name}.service: Unit not found.`;
  restartService(name);
  return [
    `[sudo] password for lehrling: `,
    `Stopping Atlassian ${s.displayName} Server...`,
    `[  OK  ] ${name}.service: Sent SIGTERM to main process.`,
    `[  OK  ] ${name}.service: Consumed 3h processing time.`,
    `Starting Atlassian ${s.displayName} Server...`,
    `[  OK  ] Reached target ${name}-preinit.target.`,
    `Waiting for service to become available (~20s)...`,
  ].join('\n');
}
