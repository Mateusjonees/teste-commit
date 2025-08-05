// Session management module
const IDLE_TIME = 60 * 60 * 1000; // 1 hora em milissegundos

class SessionManager {
    constructor() {
        this.idleTimeout = null;
        this.isInitialLoad = true;
    }

    init() {
        // Configurar listeners de eventos
        document.addEventListener('mousemove', () => this.resetIdleTimer());
        document.addEventListener('keydown', () => this.resetIdleTimer());
        document.addEventListener('click', () => this.resetIdleTimer());
        document.addEventListener('scroll', () => this.resetIdleTimer());

        // Verificar sessão existente
        if (this.checkSession()) {
            this.startIdleTimer();
        }
    }

    startIdleTimer() {
        if (this.idleTimeout) {
            clearTimeout(this.idleTimeout);
        }
        this.idleTimeout = setTimeout(() => this.endSession(), IDLE_TIME);
    }

    resetIdleTimer() {
        if (this.isInitialLoad) {
            this.isInitialLoad = false;
            return;
        }

        if (this.idleTimeout) {
            clearTimeout(this.idleTimeout);
        }

        if (sessionStorage.getItem('currentUser')) {
            sessionStorage.setItem('lastActivity', Date.now().toString());
            this.startIdleTimer();
        }
    }

    checkSession() {
        const savedUser = sessionStorage.getItem('currentUser');
        if (!savedUser) {
            return false;
        }

        const lastActivity = parseInt(sessionStorage.getItem('lastActivity') || '0', 10);
        const loginTimestamp = parseInt(sessionStorage.getItem('loginTimestamp') || '0', 10);
        const now = Date.now();
        
        // Se é o carregamento inicial dentro de 5 segundos do login, não verificar timeout
        if (this.isInitialLoad && (now - loginTimestamp < 5000)) {
            return true;
        }
        
        if (now - lastActivity > IDLE_TIME) {
            this.endSession();
            return false;
        }

        return true;
    }

    startSession(user) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        sessionStorage.setItem('lastActivity', Date.now().toString());
        this.startIdleTimer();
    }

    endSession() {
        if (this.idleTimeout) {
            clearTimeout(this.idleTimeout);
        }
        sessionStorage.clear();
        window.location.reload(); // Recarregar a página para limpar o estado
    }
}

export const sessionManager = new SessionManager();
