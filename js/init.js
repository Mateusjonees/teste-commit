// Initialize all views and data
export async function initializeApp() {
    try {
        // Atualizar data atual
        updateCurrentDate();

        // Atualizar nome e papel do usuário atual
        const currentUser = getCurrentUser();
        if (!currentUser) {
            throw new Error('Usuário não encontrado');
        }

        document.getElementById('current-user-name').textContent = currentUser.name;

        // Inicializar componentes principais
        await Promise.all([
            initializeClients(),
            initializeSchedule(),
            initializeFinancial(),
            initializeStock(),
            initializeEmployees(),
            initializeKnowledgeBoard()
        ]);

        // Configurar pesquisa global
        updateGlobalSearchDatalist();

        console.log('App initialized successfully');
        return true;
    } catch (error) {
        console.error('Error in initializeApp:', error);
        showNotification('Erro ao inicializar aplicação: ' + error.message, 'error');
        return false;
    }
}

// Inicialização de Clientes
async function initializeClients() {
    const clientList = document.getElementById('client-list-container');
    if (clientList) {
        await renderClientList();
    }
}

// Inicialização da Agenda
async function initializeSchedule() {
    const scheduleContainer = document.getElementById('schedule-container');
    if (scheduleContainer) {
        await initScheduleView();
        await renderSchedule();
    }
}

// Inicialização do Financeiro
async function initializeFinancial() {
    const financialContainer = document.getElementById('financial-container');
    if (financialContainer) {
        await renderFinancialReport();
        await renderDailyNotes();
    }
}

// Inicialização do Estoque
async function initializeStock() {
    const stockContainer = document.getElementById('stock-container');
    if (stockContainer) {
        await renderStockList();
        await renderStockMovements();
        await updateStockSummary();
    }
}

// Inicialização de Funcionários
async function initializeEmployees() {
    const employeeList = document.getElementById('employee-list-container');
    if (employeeList) {
        await renderFuncionarioList();
    }
}

// Inicialização do Mural do Saber
async function initializeKnowledgeBoard() {
    const boardContainer = document.getElementById('mural-container');
    if (boardContainer) {
        // Implementar renderização do mural
    }
}
