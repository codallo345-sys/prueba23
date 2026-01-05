import { DataManager } from '../data.js';

export function registerBase(App) {
  App.currentView = App.currentView || 'dashboard';
  App.charts = App.charts || {};

  App.init = function init() {
    const user = DataManager.getCurrentUser();
    if (user) {
      this.showMainApp(user);
    } else {
      this.showAuthScreen();
    }
    this.setupEventListeners();
  };

  App.setupEventListeners = function setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    const clearSessionBtn = document.getElementById('clearSessionBtn');
    if (clearSessionBtn) {
      clearSessionBtn.addEventListener('click', () => this.handleClearSession());
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }

    const navBtns = document.querySelectorAll('.nav-btn[data-view]');
    navBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.currentTarget.getAttribute('data-view');
        this.switchView(view);
      });
    });

    const createAuditBtn = document.getElementById('createAuditBtn');
    if (createAuditBtn) {
      createAuditBtn.addEventListener('click', () => this.openAuditModal());
    }

    const auditForm = document.getElementById('auditForm');
    if (auditForm) {
      auditForm.addEventListener('submit', (e) => this.handleAuditSubmit(e));
    }

    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => this.closeAuditModal());
    }
    if (cancelModalBtn) {
      cancelModalBtn.addEventListener('click', () => this.closeAuditModal());
    }

    const searchAudit = document.getElementById('searchAudit');
    const filterTeam = document.getElementById('filterTeam');
    const filterMonth = document.getElementById('filterMonth');
    const filterMonthMetrics = document.getElementById('filterMonthMetrics');
    if (searchAudit) {
      searchAudit.addEventListener('input', () => this.filterAudits());
    }
    if (filterTeam) {
      filterTeam.addEventListener('change', () => this.filterAudits());
    }
    if (filterMonth) {
      filterMonth.addEventListener('change', () => this.filterAudits());
    }
    if (filterMonthMetrics) {
      filterMonthMetrics.addEventListener('change', () => this.loadWeeklyMetrics());
    }

    const filterTeamWeekly = document.getElementById('filterTeamWeekly');
    if (filterTeamWeekly) {
      filterTeamWeekly.addEventListener('change', () => this.loadWeeklyMetrics());
    }

    const filterMonthlyMetrics = document.getElementById('filterMonthlyMetrics');
    if (filterMonthlyMetrics) {
      filterMonthlyMetrics.addEventListener('change', () => this.loadMonthlyMetrics());
    }

    const filterTeamMonthly = document.getElementById('filterTeamMonthly');
    if (filterTeamMonthly) {
      filterTeamMonthly.addEventListener('change', () => this.loadMonthlyMetrics());
    }

    const auditModal = document.getElementById('auditModal');
    if (auditModal) {
      auditModal.addEventListener('click', (e) => {
        if (e.target === auditModal) {
          this.closeAuditModal();
        }
      });
    }

    const closeViewModalBtn = document.getElementById('closeViewModalBtn');
    if (closeViewModalBtn) {
      closeViewModalBtn.addEventListener('click', () => this.closeViewModal());
    }

    const auditViewModal = document.getElementById('auditViewModal');
    if (auditViewModal) {
      auditViewModal.addEventListener('click', (e) => {
        if (e.target === auditViewModal) {
          this.closeViewModal();
        }
      });
    }

    // Use event delegation for buttons that might not exist at initialization
    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'configWeeksBtn') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.openWeekConfigModal();
      }
      
      if (e.target && e.target.id === 'bulkPasteMetricsBtn') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.openBulkPasteModal();
      }
    });

    const closeWeekConfigBtn = document.getElementById('closeWeekConfigBtn');
    const cancelWeekConfigBtn = document.getElementById('cancelWeekConfigBtn');
    if (closeWeekConfigBtn) {
      closeWeekConfigBtn.addEventListener('click', () => this.closeWeekConfigModal());
    }
    if (cancelWeekConfigBtn) {
      cancelWeekConfigBtn.addEventListener('click', () => this.closeWeekConfigModal());
    }

    const saveWeekConfigBtn = document.getElementById('saveWeekConfigBtn');
    if (saveWeekConfigBtn) {
      saveWeekConfigBtn.addEventListener('click', () => this.saveWeekConfig());
    }

    const closeManualMetricsBtn = document.getElementById('closeManualMetricsBtn');
    const cancelManualMetricsBtn = document.getElementById('cancelManualMetricsBtn');
    if (closeManualMetricsBtn) {
      closeManualMetricsBtn.addEventListener('click', () => this.closeManualMetricsModal());
    }
    if (cancelManualMetricsBtn) {
      cancelManualMetricsBtn.addEventListener('click', () => this.closeManualMetricsModal());
    }

    const manualMetricsForm = document.getElementById('manualMetricsForm');
    if (manualMetricsForm) {
      manualMetricsForm.addEventListener('submit', (e) => this.handleManualMetricsSubmit(e));
    }
    
    const closeBulkPasteBtn = document.getElementById('closeBulkPasteBtn');
    if (closeBulkPasteBtn) {
      closeBulkPasteBtn.addEventListener('click', () => this.closeBulkPasteModal());
    }
    
    const cancelBulkPasteBtn = document.getElementById('cancelBulkPasteBtn');
    if (cancelBulkPasteBtn) {
      cancelBulkPasteBtn.addEventListener('click', () => this.closeBulkPasteModal());
    }
    
    const bulkPasteForm = document.getElementById('bulkPasteForm');
    if (bulkPasteForm) {
      bulkPasteForm.addEventListener('submit', (e) => this.handleBulkPasteSubmit(e));
    }
    
    this.setupTableKeyboardNavigation();

    const weekConfigModal = document.getElementById('weekConfigModal');
    if (weekConfigModal) {
      weekConfigModal.addEventListener('click', (e) => {
        if (e.target === weekConfigModal) {
          this.closeWeekConfigModal();
        }
      });
    }

    const manualMetricsModal = document.getElementById('manualMetricsModal');
    if (manualMetricsModal) {
      manualMetricsModal.addEventListener('click', (e) => {
        if (e.target === manualMetricsModal) {
          this.closeManualMetricsModal();
        }
      });
    }
    
    const bulkPasteModal = document.getElementById('bulkPasteModal');
    if (bulkPasteModal) {
      bulkPasteModal.addEventListener('click', (e) => {
        if (e.target === bulkPasteModal) {
          this.closeBulkPasteModal();
        }
      });
    }

    const addMemberForm = document.getElementById('addMemberForm');
    if (addMemberForm) {
      addMemberForm.addEventListener('submit', (e) => this.handleAddMemberSubmit(e));
    }

    const closeAddMemberBtn = document.getElementById('closeAddMemberBtn');
    if (closeAddMemberBtn) {
      closeAddMemberBtn.addEventListener('click', () => this.closeAddMemberModal());
    }

    const cancelAddMemberBtn = document.getElementById('cancelAddMemberBtn');
    if (cancelAddMemberBtn) {
      cancelAddMemberBtn.addEventListener('click', () => this.closeAddMemberModal());
    }

    const addMemberModal = document.getElementById('addMemberModal');
    if (addMemberModal) {
      addMemberModal.addEventListener('click', (e) => {
        if (e.target === addMemberModal) {
          this.closeAddMemberModal();
        }
      });
    }
  };
  
  App.setupTableKeyboardNavigation = function setupTableKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      const activeElement = document.activeElement;
      const tableScroll = activeElement.classList.contains('table-scroll') 
        ? activeElement 
        : activeElement.closest('.table-scroll');
      
      if (tableScroll) {
        const scrollAmount = 50;
        switch(e.key) {
          case 'ArrowLeft':
            e.preventDefault();
            tableScroll.scrollLeft -= scrollAmount;
            break;
          case 'ArrowRight':
            e.preventDefault();
            tableScroll.scrollLeft += scrollAmount;
            break;
          case 'ArrowUp':
            e.preventDefault();
            tableScroll.scrollTop -= scrollAmount;
            break;
          case 'ArrowDown':
            e.preventDefault();
            tableScroll.scrollTop += scrollAmount;
            break;
        }
      }
    });
    
    const makeTablesFocusable = () => {
      const tables = document.querySelectorAll('.table-scroll');
      tables.forEach(table => {
        if (!table.hasAttribute('tabindex')) {
          table.setAttribute('tabindex', '0');
        }
      });
    };
    
    makeTablesFocusable();
    
    const observer = new MutationObserver(makeTablesFocusable);
    observer.observe(document.body, { childList: true, subtree: true });
  };

  App.handleLogin = function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('emailInput').value;
    const user = DataManager.login(email);
    this.showMainApp(user);
  };

  App.handleLogout = function handleLogout() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
      DataManager.logout();
      this.showAuthScreen();
    }
  };

  App.handleClearSession = function handleClearSession() {
    if (confirm('¿Está seguro que desea limpiar todos los datos y la sesión? Esta acción no se puede deshacer.')) {
      localStorage.clear();
      DataManager.init();
      this.showAuthScreen();
      const emailInput = document.getElementById('emailInput');
      if (emailInput) {
        emailInput.value = '';
      }
      alert('Sesión y datos limpiados exitosamente. Por favor, inicie sesión nuevamente.');
    }
  };

  App.showAuthScreen = function showAuthScreen() {
    document.getElementById('authScreen').classList.remove('hidden');
    document.getElementById('mainApp').classList.add('hidden');
  };

  App.showMainApp = function showMainApp(user) {
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');

    document.getElementById('userEmail').textContent = user.email;
    const roleBadge = document.getElementById('userRoleBadge');
    
    if (user.role === 'editor') {
      roleBadge.textContent = 'Editor';
      roleBadge.className = 'badge badge-editor';
      document.querySelectorAll('.only-editor').forEach(el => {
        el.style.display = 'block';
      });
    } else {
      roleBadge.textContent = 'Lector';
      roleBadge.className = 'badge badge-viewer';
      document.querySelectorAll('.only-editor').forEach(el => {
        el.style.display = 'none';
      });
    }

    this.initializeTeamFilters();
    this.initializeOverlayScrollbars();
    this.switchView('dashboard');
  };

  App.initializeTeamFilters = function initializeTeamFilters() {
    const teams = DataManager.getAllTeams();
    
    const filterTeamWeekly = document.getElementById('filterTeamWeekly');
    if (filterTeamWeekly) {
      while (filterTeamWeekly.options.length > 1) {
        filterTeamWeekly.remove(1);
      }
      Object.values(teams).forEach(team => {
        const option = document.createElement('option');
        option.value = team.id;
        option.textContent = team.name;
        filterTeamWeekly.appendChild(option);
      });
    }

    const filterTeamMonthly = document.getElementById('filterTeamMonthly');
    if (filterTeamMonthly) {
      while (filterTeamMonthly.options.length > 1) {
        filterTeamMonthly.remove(1);
      }
      Object.values(teams).forEach(team => {
        const option = document.createElement('option');
        option.value = team.id;
        option.textContent = team.name;
        filterTeamMonthly.appendChild(option);
      });
    }
  };

  App.initializeOverlayScrollbars = function initializeOverlayScrollbars() {
    if (typeof OverlayScrollbars !== 'undefined') {
      document.querySelectorAll('.table-scroll').forEach(element => {
        OverlayScrollbars(element, {
          scrollbars: {
            theme: 'os-theme-dark',
            visibility: 'auto',
            autoHide: 'never',
            autoHideDelay: 800
          }
        });
      });
    }
  };

  App.switchView = function switchView(viewName) {
    document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
      if (btn.getAttribute('data-view') === viewName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    document.querySelectorAll('.view-section').forEach(view => {
      view.classList.add('hidden');
    });

    this.currentView = viewName;
    
    switch(viewName) {
      case 'dashboard':
        document.getElementById('dashboardView').classList.remove('hidden');
        this.loadDashboard();
        break;
      case 'audits':
        document.getElementById('auditsView').classList.remove('hidden');
        this.loadAuditsView();
        break;
      case 'teams':
        document.getElementById('teamsView').classList.remove('hidden');
        this.loadTeamsView();
        break;
      case 'metrics-weekly':
        document.getElementById('metricsWeeklyView').classList.remove('hidden');
        this.loadWeeklyMetrics();
        break;
      case 'metrics-monthly':
        document.getElementById('metricsMonthlyView').classList.remove('hidden');
        this.loadMonthlyMetrics();
        break;
    }
  };
}
