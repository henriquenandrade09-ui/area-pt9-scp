// Sistema SCP Área PT-9 - JavaScript

class SCPSystem {
    constructor() {
        this.currentUser = null;
        this.users = this.loadFromStorage('users') || [];
        this.documents = this.loadFromStorage('documents') || [];
        this.missions = this.loadFromStorage('missions') || [];
        this.scps = this.loadFromStorage('scps') || [];
        
        // Usuários administrativos padrão
        this.adminUsers = [
            {
                email: 'henriquenandrade09@gmail.com',
                password: 'Bb170014',
                name: 'Henrique Nandrade',
                accessLevel: 6,
                managementLevel: 4,
                department: 'Administrativo',
                isApproved: true,
                isAdmin: true,
                isGodMode: true
            },
            {
                email: 'admin@area-pt9.scp',
                password: 'admin1234',
                name: 'Administrador Principal',
                accessLevel: 6,
                managementLevel: 3,
                department: 'Administrativo',
                isApproved: true,
                isAdmin: true
            }
        ];

        // Adicionar usuários admin se não existirem
        this.adminUsers.forEach(admin => {
            if (!this.users.find(u => u.email === admin.email)) {
                this.users.push(admin);
            }
        });

        this.init();
    }

    init() {
        this.updateTime();
        this.setupEventListeners();
        this.loadSampleData();
        this.updateStats();
        setInterval(() => this.updateTime(), 1000);
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                this.showSection(item.dataset.section);
            });
        });

        // Users tabs
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });
    }

    handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        const user = this.users.find(u => u.email === email && u.password === password && u.isApproved);

        if (user) {
            this.currentUser = user;
            this.showDashboard();
            this.updateUserLevel();
            this.updateStats();
            
            // Verificar se é God Mode
            if (user.managementLevel === 4) {
                this.showNotification('🔴 GOD MODE ATIVADO - Acesso total concedido!', 'success');
                this.activateGodMode();
            } else {
                this.showNotification(`Bem-vindo, ${user.name}!`, 'success');
            }
        } else {
            this.showNotification('Email ou senha incorretos.', 'error');
        }
    }

    showDashboard() {
        document.getElementById('login-section').classList.remove('active');
        document.getElementById('dashboard-section').classList.add('active');
    }

    showSection(sectionId) {
        // Atualizar navegação
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

        // Mostrar seção
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionId).classList.add('active');

        // Carregar dados da seção
        this.loadSectionData(sectionId);
    }

    loadSectionData(sectionId) {
        switch(sectionId) {
            case 'documents':
                this.loadDocuments();
                break;
            case 'missions':
                this.loadMissions();
                break;
            case 'scps':
                this.loadSCPs();
                break;
            case 'users':
                this.loadUsers();
                break;
            case 'admin':
                this.updateStats();
                break;
        }
    }

    loadDocuments() {
        const container = document.getElementById('documents-list');
        if (!container) return;

        if (this.documents.length === 0) {
            container.innerHTML = '<p>Nenhuma documentação encontrada.</p>';
            return;
        }

        container.innerHTML = this.documents.map(doc => `
            <div class="doc-card">
                <h3>${doc.title}</h3>
                <p><strong>Nível:</strong> ${doc.level}</p>
                <p><strong>Departamento:</strong> ${doc.department}</p>
                <p><strong>Criado por:</strong> ${doc.createdBy}</p>
                <p><strong>Data:</strong> ${new Date(doc.createdAt).toLocaleDateString('pt-BR')}</p>
            </div>
        `).join('');
    }

    loadMissions() {
        const container = document.getElementById('missions-list');
        if (!container) return;

        if (this.missions.length === 0) {
            container.innerHTML = '<p>Nenhuma missão encontrada.</p>';
            return;
        }

        container.innerHTML = this.missions.map(mission => `
            <div class="mission-card">
                <h3>${mission.title}</h3>
                <p><strong>Status:</strong> ${mission.status}</p>
                <p><strong>Prioridade:</strong> ${mission.priority}</p>
                <p><strong>Departamento:</strong> ${mission.department}</p>
                <p><strong>Criado por:</strong> ${mission.createdBy}</p>
            </div>
        `).join('');
    }

    loadSCPs() {
        const container = document.getElementById('scps-list');
        if (!container) return;

        if (this.scps.length === 0) {
            container.innerHTML = '<p>Nenhum SCP encontrado.</p>';
            return;
        }

        container.innerHTML = this.scps.map(scp => `
            <div class="scp-card">
                <h3>${scp.name}</h3>
                <p><strong>Nível:</strong> ${scp.level}</p>
                <p><strong>Status:</strong> ${scp.isActive ? 'Ativo' : 'Inativo'}</p>
                <p><strong>Registrado por:</strong> ${scp.createdBy}</p>
            </div>
        `).join('');
    }

    loadUsers() {
        const approvedContainer = document.getElementById('approved-users');
        const pendingContainer = document.getElementById('pending-users');
        
        if (approvedContainer) {
            const approvedUsers = this.users.filter(u => u.isApproved);
            approvedContainer.innerHTML = approvedUsers.map(user => `
                <div class="user-card">
                    <h3>${user.name}</h3>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Departamento:</strong> ${user.department}</p>
                    <p><strong>Nível:</strong> ${user.accessLevel}</p>
                </div>
            `).join('');
        }
        
        if (pendingContainer) {
            const pendingUsers = this.users.filter(u => !u.isApproved);
            pendingContainer.innerHTML = pendingUsers.map(user => `
                <div class="user-card">
                    <h3>${user.name}</h3>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Departamento:</strong> ${user.department}</p>
                    <p><strong>Status:</strong> Pendente de Aprovação</p>
                </div>
            `).join('');
        }
    }

    switchTab(tabName) {
        // Atualizar tabs
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Atualizar conteúdo
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-users`).classList.add('active');
    }

    updateUserLevel() {
        const userLevelElement = document.getElementById('user-level');
        if (userLevelElement && this.currentUser) {
            userLevelElement.textContent = `NÍVEL: ${this.currentUser.accessLevel}`;
        }
    }

    updateStats() {
        document.getElementById('docs-count').textContent = this.documents.length;
        document.getElementById('missions-count').textContent = this.missions.length;
        document.getElementById('scps-count').textContent = this.scps.length;
        document.getElementById('users-count').textContent = this.users.length;
        
        document.getElementById('total-users').textContent = this.users.length;
        document.getElementById('total-docs').textContent = this.documents.length;
        document.getElementById('total-missions').textContent = this.missions.length;
        document.getElementById('total-scps').textContent = this.scps.length;
    }

    loadSampleData() {
        if (this.documents.length === 0) {
            this.documents = [
                {
                    title: 'Protocolo de Segurança - Área PT-9',
                    level: 3,
                    department: 'Departamento de Segurança',
                    createdBy: 'Henrique Nandrade',
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveToStorage('documents', this.documents);
        }

        if (this.missions.length === 0) {
            this.missions = [
                {
                    title: 'Missão de Contenção SCP-001',
                    status: 'Ativa',
                    priority: 'Alta',
                    department: 'Força Tarefa Móvel',
                    createdBy: 'Henrique Nandrade'
                }
            ];
            this.saveToStorage('missions', this.missions);
        }

        if (this.scps.length === 0) {
            this.scps = [
                {
                    name: 'SCP-001 - A Porta',
                    level: 3,
                    isActive: true,
                    createdBy: 'Henrique Nandrade'
                }
            ];
            this.saveToStorage('scps', this.scps);
        }
    }

    activateGodMode() {
        // Adicionar indicador visual de God Mode
        const godModeIndicator = document.createElement('div');
        godModeIndicator.id = 'god-mode-indicator';
        godModeIndicator.innerHTML = `
            <div class="god-mode-banner">
                <i class="fas fa-crown"></i>
                <span>GOD MODE ATIVO - NÍVEL DE ACESSO ABSOLUTO</span>
                <i class="fas fa-crown"></i>
            </div>
        `;
        document.body.appendChild(godModeIndicator);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    loadFromStorage(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Erro ao carregar do storage:', error);
            return null;
        }
    }

    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Erro ao salvar no storage:', error);
        }
    }

    logout() {
        this.currentUser = null;
        document.getElementById('dashboard-section').classList.remove('active');
        document.getElementById('login-section').classList.add('active');
        document.getElementById('login-form').reset();
        
        // Remover God Mode indicator
        const godModeIndicator = document.getElementById('god-mode-indicator');
        if (godModeIndicator) {
            godModeIndicator.remove();
        }
    }

    backupSystem() {
        const data = {
            users: this.users,
            documents: this.documents,
            missions: this.missions,
            scps: this.scps
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scp-area-pt9-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Backup do sistema criado com sucesso!', 'success');
    }

    resetSystem() {
        if (confirm('⚠️ ATENÇÃO: Você está prestes a RESETAR TODO O SISTEMA. Todos os dados serão perdidos exceto usuários administrativos. Continuar?')) {
            this.documents = [];
            this.missions = [];
            this.scps = [];
            
            this.saveToStorage('documents', this.documents);
            this.saveToStorage('missions', this.missions);
            this.saveToStorage('scps', this.scps);
            
            this.updateStats();
            this.showNotification('Sistema resetado com sucesso!', 'success');
        }
    }
}

// Funções globais
function showRegister() {
    alert('Sistema de registro será implementado em breve!\n\nPara testar, use:\nEmail: henriquenandrade09@gmail.com\nSenha: Bb170014');
}

function showCreateDoc() {
    alert('Sistema de criação de documentações será implementado em breve!');
}

function showCreateMission() {
    alert('Sistema de criação de missões será implementado em breve!');
}

function showCreateSCP() {
    alert('Sistema de registro de SCPs será implementado em breve!');
}

function logout() {
    if (window.scpSystem) {
        window.scpSystem.logout();
    }
}

function backupSystem() {
    if (window.scpSystem) {
        window.scpSystem.backupSystem();
    }
}

function resetSystem() {
    if (window.scpSystem) {
        window.scpSystem.resetSystem();
    }
}

// Inicializar sistema
document.addEventListener('DOMContentLoaded', function() {
    window.scpSystem = new SCPSystem();
}); 