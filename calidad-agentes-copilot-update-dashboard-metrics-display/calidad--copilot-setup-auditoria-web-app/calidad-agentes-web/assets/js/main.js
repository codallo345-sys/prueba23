// Entry point that wires modular features together
import { DataManager } from './data.js';
import { registerBase } from './modules/app-base.js';
import { registerDashboard } from './modules/dashboard.js';
import { registerAudits } from './modules/audits.js';
import { registerTeams } from './modules/teams.js';
import { registerMetrics } from './modules/metrics.js';

const App = {};

registerBase(App);
registerDashboard(App);
registerAudits(App);
registerTeams(App);
registerMetrics(App);

if (typeof window !== 'undefined') {
  window.App = App;
  window.DataManager = DataManager;

  // Bubble up runtime errors so we can see them en consola
  window.addEventListener('error', (event) => {
    console.error('JS error:', event.message, event.filename, event.lineno);
  });
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
  });
}

const startApp = () => {
  if (typeof App.init === 'function') {
    App.init();
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
