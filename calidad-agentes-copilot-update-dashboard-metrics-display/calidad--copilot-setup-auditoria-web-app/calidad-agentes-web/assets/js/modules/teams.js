import { DataManager } from '../data.js';

export function registerTeams(App) {
  App.loadTeamsView = function loadTeamsView() {
    const teams = DataManager.getAllTeams();
    const container = document.getElementById('teamsContainer');
    
    container.innerHTML = Object.values(teams).map(team => `
      <div class="glass" style="padding: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 2px solid ${team.color};">
          <div>
            <h3 style="font-size: 1.1rem; font-weight: 700; margin: 0 0 0.25rem 0; color: ${team.color};">
              <i class="fas fa-users"></i> ${team.name}
            </h3>
            <div style="font-size: 0.85rem; color: var(--text-muted);">
              <i class="fas fa-envelope"></i> ${team.email || 'No hay email configurado'}
            </div>
          </div>
          <button class="btn-accent" onclick="App.showAddMemberModal('${team.id}')" style="background: ${team.color}; color: white; border: none; cursor: pointer; font-size: 0.85rem; padding: 0.5rem 1rem;">
            <i class="fas fa-plus"></i> Agregar Integrante
          </button>
        </div>
        
        <div style="display: grid; gap: 0.5rem;">
          ${team.members.length === 0 ? '<p class="empty">No hay integrantes en este equipo</p>' : ''}
          ${team.members.map(member => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: #f9fafb; border-radius: 0.5rem; border-left: 3px solid ${team.color};">
              <div style="flex: 1;">
                <div style="font-weight: 600; color: var(--text-primary);">${member.name}</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">
                  <i class="fas fa-envelope"></i> ${member.email}
                  ${member.shift ? ` • <i class="fas fa-clock"></i> Turno: <span style="font-weight: 600; color: ${team.color};">${member.shift}</span>` : ''}
                </div>
              </div>
              <button class="btn-mini danger" onclick="App.removeMember('${team.id}', '${member.email}')" title="Eliminar">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  };

  App.showAddMemberModal = function showAddMemberModal(teamId) {
    const team = DataManager.getTeamById(teamId);
    if (!team) return;
    
    document.getElementById('addMemberTeamId').value = teamId;
    document.getElementById('addMemberTeamName').textContent = team.name;
    document.getElementById('memberName').value = '';
    document.getElementById('memberEmail').value = '';
    document.getElementById('memberShift').value = '';
    
    document.getElementById('addMemberModal').classList.remove('hidden');
  };

  App.closeAddMemberModal = function closeAddMemberModal() {
    document.getElementById('addMemberModal').classList.add('hidden');
  };

  App.handleAddMemberSubmit = function handleAddMemberSubmit(e) {
    e.preventDefault();
    
    const teamId = document.getElementById('addMemberTeamId').value;
    const name = document.getElementById('memberName').value.trim();
    const email = document.getElementById('memberEmail').value.toLowerCase().trim();
    const shift = document.getElementById('memberShift').value;
    
    if (!name || !email || !shift) {
      alert('Por favor complete todos los campos');
      return;
    }
    
    if (!email.includes('@')) {
      alert('Por favor ingrese un email válido');
      return;
    }
    
    const success = DataManager.addTeamMember(teamId, {
      name,
      email,
      shift
    });
    
    if (success) {
      this.closeAddMemberModal();
      this.loadTeamsView();
      alert('Integrante agregado exitosamente');
    } else {
      alert('Error al agregar integrante');
    }
  };

  App.removeMember = function removeMember(teamId, memberEmail) {
    if (confirm('¿Está seguro que desea eliminar este integrante del equipo?')) {
      const success = DataManager.removeTeamMember(teamId, memberEmail);
      if (success) {
        this.loadTeamsView();
      } else {
        alert('Error al eliminar integrante');
      }
    }
  };
}
