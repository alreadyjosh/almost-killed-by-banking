import { renderTicketsApp } from './TicketsApp.js';
import { renderEmailApp } from './EmailApp.js';
import { renderTerminalApp } from './TerminalApp.js';
import { renderSSMSApp } from './SSMSApp.js';
import { renderPowerBIApp } from './PowerBIApp.js';
import { renderPowerPointApp } from './PowerPointApp.js';
import { renderDevapApp } from './DevapApp.js';
import { renderPostmanApp } from './PostmanApp.js';
import { renderAvaloqApp } from './AvaloqApp.js';
import { renderEdgeApp } from './EdgeApp.js';
import { renderRdpApp } from './RdpApp.js';
import { EDGE_LOGO_SVG } from './logos.js';

export const APP_CATALOG = {
  teams: {
    id: 'teams',
    name: 'Microsoft Teams',
    icon: '💬',
    iconBg: '#4b53bc',
    // Teams has its own handling — opened via TeamsPanel, not the generic window
    isTeams: true,
  },
  tickets: {
    id: 'tickets',
    name: 'AKB Ticketsystem',
    icon: '📋',
    iconBg: '#1e6b8f',
    render: renderTicketsApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['tickets'],
  },
  email: {
    id: 'email',
    name: 'Outlook',
    icon: '📧',
    iconBg: '#0f6cbd',
    render: renderEmailApp,
    acceptsTaskType: ['choice', 'quiz'],
    acceptsAppType: ['email'],
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    icon: '⬛',
    iconBg: '#111',
    render: renderTerminalApp,
    acceptsTaskType: [],
    acceptsAppType: ['terminal'],
  },
  ssms: {
    id: 'ssms',
    name: 'SQL Server Management Studio',
    shortName: 'SSMS',
    icon: '🗄️',
    iconBg: '#a1170a',
    render: renderSSMSApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['ssms'],
  },
  powerbi: {
    id: 'powerbi',
    name: 'Power BI Desktop',
    icon: '📊',
    iconBg: '#f2c811',
    render: renderPowerBIApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['powerbi'],
  },
  powerpoint: {
    id: 'powerpoint',
    name: 'PowerPoint',
    icon: '📽️',
    iconBg: '#b7472a',
    render: renderPowerPointApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['powerpoint'],
  },
  devap: {
    id: 'devap',
    name: 'DEVAP Remote',
    icon: '🖥️',
    iconBg: '#5a5a5a',
    render: renderDevapApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['devap'],
  },
  postman: {
    id: 'postman',
    name: 'Postman',
    icon: '🚀',
    iconBg: '#ef5b25',
    render: renderPostmanApp,
    acceptsTaskType: ['choice', 'quiz'],
    acceptsAppType: ['postman'],
  },
  avaloq: {
    id: 'avaloq',
    name: 'Avaloq Workbench',
    icon: '🏛️',
    iconBg: '#004b8d',
    render: renderAvaloqApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['avaloq'],
  },
  edge: {
    id: 'edge',
    name: 'Microsoft Edge',
    shortName: 'Edge',
    icon: '',
    iconBg: 'transparent',
    iconSvg: EDGE_LOGO_SVG,
    render: renderEdgeApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match'],
    acceptsAppType: ['edge'],
  },
  rdp: {
    id: 'rdp',
    name: 'Windows Remote Desktop',
    shortName: 'Remote Desktop',
    icon: '🖥️',
    iconBg: '#0067b8',
    render: renderRdpApp,
    acceptsTaskType: ['choice', 'quiz', 'text_reply', 'match', 'command'],
    acceptsAppType: ['rdp'],
  },
};

export function getAppForTask(deptApps, task) {
  // Task can specify explicit app: task.appType = 'ssms'
  if (task?.appType && APP_CATALOG[task.appType] && deptApps.includes(task.appType)) {
    return APP_CATALOG[task.appType];
  }
  // Fallback: first non-teams app in dept
  const first = deptApps.find(id => id !== 'teams' && APP_CATALOG[id]?.render);
  return first ? APP_CATALOG[first] : null;
}

export function getAppById(id) {
  return APP_CATALOG[id] || null;
}
