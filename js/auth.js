// Authentication module with Supabase integration
import { db, loadUsers, updateUser } from './database.js';
import { supabase, handleSupabaseError } from './supabase.js';
import { sessionManager } from './session.js';

export let currentUser = null;

// New: Role-based access control helper constants
// These constants define the roles allowed for different features/tabs.
// 'financeiro' is intentionally excluded from all non-financial access groups.

// Roles with access to only Director-specific features (e.g., full stock control)
export const DIRECTOR_ONLY = ['director'];
// Roles with access to only Finance-specific features (e.g., daily financial notes)
export const FINANCE_ONLY = ['financeiro'];
// Roles with combined Director or Finance access (e.g., viewing main financial report)
export const DIRECTOR_OR_FINANCE = ['director', 'financeiro'];
// NEW: Roles with access to stock management features (Director and Finance)
export const STOCK_MANAGERS = ['director', 'financeiro'];
// Roles with Coordinator access and higher (Director included)
export const COORDINATOR_AND_HIGHER = ['director', 'coordinator_madre', 'coordinator_floresta'];
// Roles with access to non-finance operational features (e.g., Client Registration, General Agenda)
// This group explicitly excludes 'financeiro'.
export const NON_FINANCE_ACCESS = ['director', 'coordinator_madre', 'coordinator_floresta', 'staff', 'intern', 'musictherapist', 'receptionist', 'psychologist', 'psychopedagogue', 'speech_therapist', 'nutritionist', 'physiotherapist'];
// All professional roles that can be assigned to clients/schedules, or perform services
export const PROFESSIONAL_ROLES = ['staff', 'intern', 'musictherapist', 'receptionist', 'psychologist', 'psychopedagogue', 'speech_therapist', 'nutritionist', 'physiotherapist'];
// Roles for Director and all professional roles (e.g., 'Meus Pacientes' tab)
export const DIRECTOR_AND_PROFESSIONALS = ['director', ...PROFESSIONAL_ROLES];
// Roles that can view all clients and employees (Director, Coordinators, and Receptionists)
export const ALL_ADMIN_VIEW_CLIENTS_AND_EMPLOYEES = ['director', 'coordinator_madre', 'coordinator_floresta', 'receptionist'];
// New: Roles that can view AND manage ALL schedules (confirm/cancel any schedule)
export const ALL_SCHEDULE_VIEW_EDIT_MANAGERS = ['director', 'coordinator_madre', 'coordinator_floresta', 'receptionist'];
// NEW: Roles that can add/edit/delete general documents and meetings on the 'Mural do Coordenador' tab
export const DIRECTOR_AND_COORDINATORS_ONLY_DOCUMENTS = ['director', 'coordinator_madre', 'coordinator_floresta'];
// NEW: All users, for tab visibility (e.g. general view for "Mural do Coordenador")
export const ALL_USERS = ['director', 'coordinator_madre', 'coordinator_floresta', 'staff', 'intern', 'musictherapist', 'financeiro', 'receptionist', 'psychologist', 'psychopedagogue', 'speech_therapist', 'nutritionist', 'physiotherapist'];

export async function login(username, password) {
    try {
        // Primeiro garantir que os usuários estão carregados
        if (db.users.length === 0) {
            await loadUsers();
        }
        
        // Encontrar usuário no banco de dados
        const user = db.users.find(u => u.username === username && u.password === password);
        if (user) {
            const now = Date.now();
            currentUser = user;
            
            // Salvar todos os dados necessários na sessão
            sessionStorage.setItem('loginTimestamp', now.toString());
            sessionStorage.setItem('lastActivity', now.toString());
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            
            // Iniciar sessão com o novo SessionManager
            sessionManager.startSession(user);
            
            console.log('Login successful:', { 
                userId: user.id,
                username: user.username,
                timestamp: now 
            });
            
            return true;
        }
        return false;
    } catch (error) {
        console.error('Login error:', error);
        handleSupabaseError(error, 'user login');
        return false;
    }
}

export function logout() {
    currentUser = null;
    sessionManager.endSession();
}

export async function checkLogin() {
    try {
        if (!sessionManager.checkSession()) {
            logout();
            return false;
        }

        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
            currentUser = JSON.parse(storedUser);
            
            // Verify user still exists in database
            if (db.users.length === 0) {
                await loadUsers();
            }
            
            const dbUser = db.users.find(u => u.id === currentUser.id);
            if (dbUser) {
                // Update currentUser with latest data from database
                currentUser = dbUser;
                sessionStorage.setItem('currentUser', JSON.stringify(dbUser));
                return true;
            } else {
                // User no longer exists, logout
                logout();
                return false;
            }
        }
        return false;
    } catch (error) {
        console.error('Check login error:', error);
        logout();
        return false;
    }
}

export function getCurrentUser() {
    // Tentar pegar do estado da memória primeiro
    if (currentUser) {
        return currentUser;
    }

    // Se não tiver na memória, tentar recuperar da sessão
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
        try {
            currentUser = JSON.parse(storedUser);
            return currentUser;
        } catch (e) {
            console.error('Error parsing stored user:', e);
        }
    }

    // Se chegou aqui, não há usuário autenticado
    return null;
}

// New: Role-based access control helper
export function isRoleAllowed(allowedRoles) {
    const user = getCurrentUser();
    if (!user) return false;
    // allowedRoles can be a single string or an array of strings
    if (Array.isArray(allowedRoles)) {
        return allowedRoles.includes(user.role);
    }
    return user.role === allowedRoles;
}

export function checkTabAccess(tabId, requiredAccess = 'view', user = getCurrentUser()) {
    if (!user) return false;

    let effectiveAccessLevel = null; // Can be 'none', 'view', 'edit' from custom settings, or null if no custom setting for this tab.

    // 1. Check for user-specific custom permissions first
    // If user.tabAccess is an object, check if it contains a specific override for this tabId.
    if (user.tabAccess && typeof user.tabAccess === 'object') {
        const customAccessForTab = user.tabAccess[tabId];
        if (customAccessForTab !== undefined) { // If there's an explicit custom setting for this tab (can be 'none', 'view', 'edit')
            effectiveAccessLevel = customAccessForTab;
        }
    }

    // Now, evaluate the determined `effectiveAccessLevel`
    if (effectiveAccessLevel === 'none') {
        return false; // Explicitly denied by custom permission
    } else if (effectiveAccessLevel === 'view') {
        return requiredAccess === 'view'; // Only view is allowed
    } else if (effectiveAccessLevel === 'edit') {
        return true; // Edit implies both view and edit are allowed
    }

    // 2. If no custom user override, check for custom role permissions
    const userRole = db.roles.find(r => r.id === user.role);
    if (userRole && userRole.tabAccess) {
        const roleAccessForTab = userRole.tabAccess[tabId];
        if (roleAccessForTab) { // If there's a setting in the custom role
            if (requiredAccess === 'view' && (roleAccessForTab === 'view' || roleAccessForTab === 'edit')) {
                return true;
            }
            if (requiredAccess === 'edit' && roleAccessForTab === 'edit') {
                return true;
            }
            return false;
        }
    }

    // 3. If still no specific permission, fall back to default hardcoded role-based permissions.
    const tabsConfig = {
        'cadastro': NON_FINANCE_ACCESS,
        'agenda': NON_FINANCE_ACCESS,
        'historico': ALL_ADMIN_VIEW_CLIENTS_AND_EMPLOYEES,
        'meus-pacientes': DIRECTOR_AND_PROFESSIONALS,
        'financeiro': DIRECTOR_OR_FINANCE,
        'relatorios': ALL_ADMIN_VIEW_CLIENTS_AND_EMPLOYEES,
        'estoque': STOCK_MANAGERS,
        'funcionarios': ALL_ADMIN_VIEW_CLIENTS_AND_EMPLOYEES,
        'documentos': ALL_USERS, 
    };

    const editAccessConfig = {
        'documentos': DIRECTOR_AND_COORDINATORS_ONLY_DOCUMENTS,
    };

    const defaultRolesForTab = tabsConfig[tabId] || [];
    const hasDefaultAccess = isRoleAllowed(defaultRolesForTab); // This uses the current user's role unless `user` is passed

    if (requiredAccess === 'view') {
        return hasDefaultAccess;
    } else if (requiredAccess === 'edit') {
        const editRolesForTab = editAccessConfig[tabId] || defaultRolesForTab; // Fallback to view roles if no specific edit config
        return isRoleAllowed(editRolesForTab);
    }
    return false; // Should not reach here for valid requiredAccess values.
}

export function hasEditAccess(tabId) {
    // This function is a simple wrapper to check for 'edit' permissions.
    return checkTabAccess(tabId, 'edit');
}

// NEW FUNCTION: Update User Password
export async function updateUserPassword(userId, newPassword) {
    try {
        const user = db.users.find(u => u.id === userId);
        if (user) {
            // Add to change history
            const change = {
                timestamp: new Date().toISOString(),
                type: 'password_change',
                userId: getCurrentUser()?.id || 'system',
                userName: getCurrentUser()?.name || 'Sistema',
                details: `Senha alterada para usuário: ${user.name}`,
                targetUserId: userId
            };
            
            const changeHistory = user.changeHistory || [];
            changeHistory.push(change);
            
            // Update user in Supabase
            const updatedUser = await updateUser(userId, {
                password: newPassword,
                changeHistory: changeHistory
            });
            
            return updatedUser !== null;
        }
        return false;
    } catch (error) {
        console.error('Error updating user password:', error);
        handleSupabaseError(error, 'updating user password');
        return false;
        saveDb();
        return true;
    }
    return false;
}