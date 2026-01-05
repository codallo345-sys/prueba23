import { DataManager } from '../data.js';

export function registerDashboard(App) {
  App.loadDashboard = function loadDashboard() {
    const user = DataManager.getCurrentUser();
    const userTeam = DataManager.getUserTeam();
    const isEditor = DataManager.isEditor();
    const allAudits = DataManager.getAllAudits();
    
    let filteredAudits = allAudits;
    let personalAudits = [];
    
    if (userTeam && !isEditor) {
      const teams = DataManager.getAllTeams();
      const team = teams[userTeam];
      let userAgentName = null;
      if (team && team.members) {
        const member = team.members.find(m => m.email === user.email);
        if (member) {
          userAgentName = member.name;
        }
      }
      if (userAgentName) {
        personalAudits = allAudits.filter(audit => audit.agentName === userAgentName);
        filteredAudits = personalAudits;
      } else {
        filteredAudits = [];
      }
    }
    
    const allMetrics = DataManager.calculateMetrics(filteredAudits);
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyAudits = filteredAudits.filter(audit => new Date(audit.date) >= oneWeekAgo);
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyAudits = filteredAudits.filter(audit => {
      const auditDate = new Date(audit.date);
      return auditDate.getMonth() === currentMonth && auditDate.getFullYear() === currentYear;
    });
    const qualityThisMonth = monthlyAudits.length > 0
      ? Math.round(monthlyAudits.reduce((sum, a) => sum + parseFloat(a.score || 0), 0) / monthlyAudits.length)
      : 0;

    document.getElementById('totalAuditsCount').textContent = allMetrics.total;
    document.getElementById('weeklyAuditsCount').textContent = weeklyAudits.length;
    
    const totalAgentsElement = document.getElementById('totalAgentsCount');
    if (totalAgentsElement) {
      const parentCard = totalAgentsElement.closest('.stat-card');
      if (parentCard) {
        const labelElement = parentCard.querySelector('.stat-label');
        if (labelElement) {
          labelElement.innerHTML = '<i class="fas fa-star"></i> % Calidad Acumulado Este Mes';
        }
        totalAgentsElement.textContent = qualityThisMonth + '%';
      }
    }

    this.loadRecentActivity();
    this.loadTopAgents();
    
    if (userTeam && !isEditor) {
      this.loadQualityComparisonChart();
    }
  };

  App.loadRecentActivity = function loadRecentActivity() {
    const user = DataManager.getCurrentUser();
    const userTeam = DataManager.getUserTeam();
    const isEditor = DataManager.isEditor();
    const allAudits = DataManager.getAllAudits();
    
    let audits = allAudits;
    
    if (userTeam && !isEditor) {
      const teams = DataManager.getAllTeams();
      const team = teams[userTeam];
      let userAgentName = null;
      if (team && team.members) {
        const member = team.members.find(m => m.email === user.email);
        if (member) {
          userAgentName = member.name;
        }
      }
      if (userAgentName) {
        audits = allAudits.filter(audit => audit.agentName === userAgentName);
      } else {
        audits = [];
      }
    }
    
    const recentAudits = audits
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    const container = document.getElementById('recentActivity');
    
    if (recentAudits.length === 0) {
      container.innerHTML = '<p class="empty">No hay actividad reciente</p>';
      return;
    }

    container.innerHTML = recentAudits.map(audit => `
      <div style="padding: 0.5rem 0; border-bottom: 1px solid rgba(0,0,0,0.05);">
        <div style="display: flex; justify-content: space-between; gap: 0.5rem;">
          <span style="font-weight: 600; color: var(--text-primary);">${audit.agentName}</span>
          <span style="font-size: 0.85rem; color: var(--text-muted);">${DataManager.formatDate(audit.date)}</span>
        </div>
        <div style="font-size: 0.85rem; color: var(--text-muted);">
          ${audit.type} - Puntuación: ${audit.score}
        </div>
      </div>
    `).join('');
  };

  App.loadTopAgents = function loadTopAgents() {
    const user = DataManager.getCurrentUser();
    const userTeam = DataManager.getUserTeam();
    const isEditor = DataManager.isEditor();
    const allAudits = DataManager.getAllAudits();
    const teams = DataManager.getAllTeams();
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const firstDayOfMonth = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
    const lastDayString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(lastDayOfMonth.getDate()).padStart(2, '0')}`;
    
    const currentMonthAudits = allAudits.filter(audit => {
      return audit.date >= firstDayOfMonth && audit.date <= lastDayString;
    });
    
    const container = document.getElementById('topAgents');
    
    const headingElement = container.parentElement.querySelector('h3');
    if (headingElement) {
      const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      headingElement.innerHTML = `<i class="fas fa-star"></i> Mejores y Con Oportunidad de Mejora - ${monthNames[currentMonth]} ${currentYear}`;
    }
    
    if (isEditor) {
      const teamRankings = {};
      
      Object.entries(teams).forEach(([teamId, team]) => {
        const teamMemberNames = team.members ? team.members.map(m => m.name) : [];
        const teamAudits = currentMonthAudits.filter(audit => teamMemberNames.includes(audit.agentName));
        
        const agentScores = {};
        teamAudits.forEach(audit => {
          if (!agentScores[audit.agentName]) {
            agentScores[audit.agentName] = { total: 0, count: 0 };
          }
          agentScores[audit.agentName].total += parseFloat(audit.score || 0);
          agentScores[audit.agentName].count++;
        });
        
        const sortedAgents = Object.entries(agentScores)
          .map(([name, data]) => ({
            name,
            avgScore: Math.round(data.total / data.count),
            count: data.count
          }))
          .sort((a, b) => b.avgScore - a.avgScore);
        
        const top2 = sortedAgents.filter(a => a.avgScore >= 81).slice(0, 2);
        const needsImprovement = sortedAgents.filter(a => a.avgScore < 81);
        
        teamRankings[teamId] = { team, top2, needsImprovement };
      });
      
      container.innerHTML = Object.entries(teamRankings).map(([teamId, data]) => {
        if (!data.top2.length && !data.needsImprovement.length) return '';
        
        return `
          <div style="margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 2px solid ${data.team.color};">
            <div style="font-weight: 700; color: ${data.team.color}; margin-bottom: 0.75rem; font-size: 1rem;">
              ${data.team.name}
            </div>
            ${data.top2.length > 0 ? `
              <div style="margin-bottom: 0.75rem;">
                <div style="font-size: 0.8rem; font-weight: 600; color: #10b981; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px;">
                  <i class="fas fa-trophy"></i> Mejores Agentes (≥81%)
                </div>
                ${data.top2.map((agent, index) => `
                  <div style="padding: 0.4rem 0.5rem; display: flex; justify-content: space-between; align-items: center; background: ${index === 0 ? '#f0fdf4' : '#f0f9ff'}; border-radius: 0.375rem; margin-bottom: 0.25rem;">
                    <div>
                      <span style="font-size: 1.2rem; margin-right: 0.5rem;">${index === 0 ? '🥇' : '🥈'}</span>
                      <span style="font-weight: 600; color: var(--text-primary);">${agent.name}</span>
                      <span style="font-size: 0.85rem; color: var(--text-muted);"> • ${agent.count} auditorías</span>
                    </div>
                    <div style="font-weight: 700; color: #10b981; font-size: 1rem;">
                      ${agent.avgScore}%
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            ${data.needsImprovement.length > 0 ? `
              <div>
                <div style="font-size: 0.8rem; font-weight: 600; color: #f59e0b; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px;">
                  <i class="fas fa-exclamation-triangle"></i> Se Puede Mejorar (<81%)
                </div>
                ${data.needsImprovement.map((agent) => `
                  <div style="padding: 0.4rem 0.5rem; display: flex; justify-content: space-between; align-items: center; background: #fef3f2; border-radius: 0.375rem; margin-bottom: 0.25rem;">
                    <div>
                      <span style="font-size: 1rem; margin-right: 0.5rem;">📊</span>
                      <span style="font-weight: 600; color: var(--text-primary);">${agent.name}</span>
                      <span style="font-size: 0.85rem; color: var(--text-muted);"> • ${agent.count} auditorías</span>
                    </div>
                    <div style="font-weight: 700; color: #f59e0b; font-size: 1rem;">
                      ${agent.avgScore}%
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
      
    } else if (userTeam) {
      const team = teams[userTeam];
      const teamMemberNames = team && team.members ? team.members.map(m => m.name) : [];
      const teamAudits = currentMonthAudits.filter(audit => teamMemberNames.includes(audit.agentName));
      
      const agentScores = {};
      teamAudits.forEach(audit => {
        if (!agentScores[audit.agentName]) {
          agentScores[audit.agentName] = { total: 0, count: 0 };
        }
        agentScores[audit.agentName].total += parseFloat(audit.score || 0);
        agentScores[audit.agentName].count++;
      });
      
      const sortedAgents = Object.entries(agentScores)
        .map(([name, data]) => ({
          name,
          avgScore: Math.round(data.total / data.count),
          count: data.count
        }))
        .sort((a, b) => b.avgScore - a.avgScore);
      
      const top2 = sortedAgents.filter(a => a.avgScore >= 81).slice(0, 2);
      const needsImprovement = sortedAgents.filter(a => a.avgScore < 81);
      
      if (top2.length === 0 && needsImprovement.length === 0) {
        container.innerHTML = '<p class="empty">No hay datos disponibles</p>';
        return;
      }
      
      container.innerHTML = `
        ${top2.length > 0 ? `
          <div style="margin-bottom: 1rem;">
            <div style="font-size: 0.8rem; font-weight: 600; color: #10b981; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px;">
              <i class="fas fa-trophy"></i> Mejores Agentes (≥81%)
            </div>
            ${top2.map((agent, index) => `
              <div style="padding: 0.5rem 0.75rem; border-bottom: 1px solid rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center; background: ${index === 0 ? '#f0fdf4' : '#f0f9ff'}; border-radius: 0.375rem; margin-bottom: 0.5rem;">
                <div>
                  <span style="font-size: 1.3rem; margin-right: 0.5rem;">${index === 0 ? '🥇' : '🥈'}</span>
                  <span style="font-weight: 600; color: var(--text-primary);">${agent.name}</span>
                  <div style="font-size: 0.85rem; color: ${team.color};">
                    ${team.name} • ${agent.count} auditorías
                  </div>
                </div>
                <div style="font-weight: 700; color: #10b981; font-size: 1.1rem;">
                  ${agent.avgScore}%
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${needsImprovement.length > 0 ? `
          <div>
            <div style="font-size: 0.8rem; font-weight: 600; color: #f59e0b; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px;">
              <i class="fas fa-exclamation-triangle"></i> Se Puede Mejorar (<81%)
            </div>
            ${needsImprovement.map((agent) => `
              <div style="padding: 0.5rem 0.75rem; border-bottom: 1px solid rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center; background: #fef3f2; border-radius: 0.375rem; margin-bottom: 0.5rem;">
                <div>
                  <span style="font-size: 1rem; margin-right: 0.5rem;">📊</span>
                  <span style="font-weight: 600; color: var(--text-primary);">${agent.name}</span>
                  <div style="font-size: 0.85rem; color: ${team.color};">
                    ${team.name} • ${agent.count} auditorías
                  </div>
                </div>
                <div style="font-weight: 700; color: #f59e0b; font-size: 1.1rem;">
                  ${agent.avgScore}%
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;
    } else {
      container.innerHTML = '<p class="empty">No hay datos disponibles</p>';
    }
  };

  App.loadQualityComparisonChart = function loadQualityComparisonChart() {
    const user = DataManager.getCurrentUser();
    const userTeam = DataManager.getUserTeam();
    const isEditor = DataManager.isEditor();
    
    if (!userTeam || isEditor) {
      return;
    }
    
    const teams = DataManager.getAllTeams();
    const team = teams[userTeam];
    const allAudits = DataManager.getAllAudits();
    
    let userAgentName = null;
    if (team && team.members) {
      const member = team.members.find(m => m.email === user.email);
      if (member) {
        userAgentName = member.name;
      }
    }
    
    if (!userAgentName) return;
    
    const personalAudits = allAudits.filter(audit => audit.agentName === userAgentName);
    const personalQuality = personalAudits.length > 0 
      ? Math.round(personalAudits.reduce((sum, a) => sum + parseFloat(a.score || 0), 0) / personalAudits.length)
      : 0;
    
    const teamMemberNames = team && team.members ? team.members.map(m => m.name) : [];
    const teamAudits = allAudits.filter(audit => teamMemberNames.includes(audit.agentName));
    
    const teamQuality = teamAudits.length > 0 
      ? Math.round(teamAudits.reduce((sum, a) => sum + parseFloat(a.score || 0), 0) / teamAudits.length)
      : 0;
    
    let chartContainer = document.getElementById('qualityComparisonChart');
    if (!chartContainer) {
      chartContainer = document.createElement('div');
      chartContainer.id = 'qualityComparisonChart';
      chartContainer.className = 'glass';
      chartContainer.style.cssText = 'padding: 1.5rem; margin-bottom: 1.5rem;';
      
      chartContainer.innerHTML = `
        <h3 style="font-size: 1.1rem; font-weight: 700; margin: 0 0 1rem 0;">
          <i class="fas fa-chart-pie"></i> Comparación de Calidad del Equipo
        </h3>
        <div style="max-width: 250px; margin: 0 auto;">
          <canvas id="qualityComparisonCanvas"></canvas>
        </div>
        <p style="text-align: center; margin-top: 1rem; font-size: 0.9rem; color: var(--text-muted);">
          Tu calidad: <strong style="color: #38CEA6; font-size: 1.2rem;">${personalQuality}%</strong> vs 
          Promedio del equipo: <strong style="color: #0ea5e9; font-size: 1.2rem;">${teamQuality}%</strong>
        </p>
      `;
      
      const heroSection = document.querySelector('#dashboardView .hero');
      if (heroSection && heroSection.nextElementSibling) {
        heroSection.parentElement.insertBefore(chartContainer, heroSection.nextElementSibling);
      }
    } else {
      const textElement = chartContainer.querySelector('p');
      if (textElement) {
        textElement.innerHTML = `
          Tu calidad: <strong style="color: #38CEA6; font-size: 1.2rem;">${personalQuality}%</strong> vs 
          Promedio del equipo: <strong style="color: #0ea5e9; font-size: 1.2rem;">${teamQuality}%</strong>
        `;
      }
    }
    
    setTimeout(() => {
      const ctx = document.getElementById('qualityComparisonCanvas');
      if (!ctx) return;
      
      if (this.charts.qualityComparison) {
        this.charts.qualityComparison.destroy();
      }
      
      this.charts.qualityComparison = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Tu Calidad', 'Promedio del Equipo', 'Meta (100%)'],
          datasets: [{
            data: [personalQuality, teamQuality, Math.max(0, 100 - Math.max(personalQuality, teamQuality))],
            backgroundColor: ['#38CEA6', '#0ea5e9', '#e5e7eb'],
            borderWidth: 2,
            borderColor: '#fff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: true,
              position: 'bottom',
              labels: {
                font: {
                  size: 11
                }
              }
            }
          },
          cutout: '65%'
        }
      });
    }, 100);
  };
}
