// Database module for neuropsychology system with Supabase integration
import { supabase, handleSupabaseError, toSnakeCase, toCamelCase } from './supabase.js';

// In-memory cache for better performance (optional)
export const db = {
    clients: [],
    appointments: [],
    schedules: [],
    dailyNotes: [],
    generalDocuments: [],
    notifications: [],
    roles: [],
    users: [],
    anamnesisTypes: [
        ...Array.from({length: 40}, (_, i) => ({ id: `anamnese-${i+1}`, name: `Sessão ${i+1}` }))
    ],
    stockItems: [],
    stockMovements: [],
    nextClientId: 1,
    nextAppointmentId: 1,
    nextScheduleId: 1,
    nextNoteId: 1,
    nextChangeId: 1, // This is a general change ID for all history, including client and user changes
    nextDocumentId: 1,
    nextStockItemId: 1,
    nextMovementId: 1,
    nextUserId: 33, 
    nextDailyNoteId: 1, 
    nextGeneralDocumentId: 1,
    nextNotificationId: 1 // NEW: ID for notifications
};

// Supabase data operations
export async function saveDb() {
    // This function is no longer needed as data is saved directly to Supabase
    // Individual save operations are handled by specific functions
    console.log('saveDb() called - data is automatically saved to Supabase');
}

export async function loadDb() {
    try {
        // Load all data from Supabase
        await Promise.all([
            loadUsers(),
            loadClients(),
            loadAppointments(),
            loadSchedules(),
            loadDailyNotes(),
            loadGeneralDocuments(),
            loadNotifications(),
            loadRoles()
        ]);
        console.log('Database loaded from Supabase successfully');
    } catch (error) {
        console.error('Error loading database from Supabase:', error);
        handleSupabaseError(error, 'loading database');
    }
}

// Load functions for each table
export async function loadUsers() {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .order('id');
        
        if (error) throw error;
        
        db.users = toCamelCase(data || []);
        return db.users;
    } catch (error) {
        handleSupabaseError(error, 'loading users');
        return [];
    }
}

export async function loadClients() {
    try {
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .order('id');
        
        if (error) throw error;
        
        db.clients = toCamelCase(data || []);
        return db.clients;
    } catch (error) {
        handleSupabaseError(error, 'loading clients');
        return [];
    }
}

export async function loadAppointments() {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .select('*')
            .order('date', { ascending: false });
        
        if (error) throw error;
        
        db.appointments = toCamelCase(data || []);
        return db.appointments;
    } catch (error) {
        handleSupabaseError(error, 'loading appointments');
        return [];
    }
}

export async function loadSchedules() {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .select('*')
            .order('date', { ascending: false });
        
        if (error) throw error;
        
        db.schedules = toCamelCase(data || []);
        return db.schedules;
    } catch (error) {
        handleSupabaseError(error, 'loading schedules');
        return [];
    }
}

export async function loadDailyNotes() {
    try {
        const { data, error } = await supabase
            .from('daily_notes')
            .select('*')
            .order('date', { ascending: false });
        
        if (error) throw error;
        
        db.dailyNotes = toCamelCase(data || []);
        return db.dailyNotes;
    } catch (error) {
        handleSupabaseError(error, 'loading daily notes');
        return [];
    }
}

export async function loadGeneralDocuments() {
    try {
        const { data, error } = await supabase
            .from('general_documents')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        db.generalDocuments = toCamelCase(data || []);
        return db.generalDocuments;
    } catch (error) {
        handleSupabaseError(error, 'loading general documents');
        return [];
    }
}

export async function loadNotifications() {
    try {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        db.notifications = toCamelCase(data || []);
        return db.notifications;
    } catch (error) {
        handleSupabaseError(error, 'loading notifications');
        return [];
    }
}

export async function loadRoles() {
    try {
        const { data, error } = await supabase
            .from('roles')
            .select('*')
            .order('name');
        
        if (error) throw error;
        
        db.roles = toCamelCase(data || []);
        return db.roles;
    } catch (error) {
        handleSupabaseError(error, 'loading roles');
        return [];
    }
}

// Supabase CRUD operations

// Users operations
export async function createUser(userData) {
    try {
        const { data, error } = await supabase
            .from('users')
            .insert([toSnakeCase(userData)])
            .select();
        
        if (error) throw error;
        
        const newUser = toCamelCase(data[0]);
        db.users.push(newUser);
        return newUser;
    } catch (error) {
        handleSupabaseError(error, 'creating user');
        return null;
    }
}

export async function updateUser(id, userData) {
    try {
        const { data, error } = await supabase
            .from('users')
            .update(toSnakeCase(userData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedUser = toCamelCase(data[0]);
        const index = db.users.findIndex(u => u.id === id);
        if (index !== -1) {
            db.users[index] = updatedUser;
        }
        return updatedUser;
    } catch (error) {
        handleSupabaseError(error, 'updating user');
        return null;
    }
}

// Clients operations
export async function createClient(clientData) {
    try {
        const { data, error } = await supabase
            .from('clients')
            .insert([toSnakeCase(clientData)])
            .select();
        
        if (error) throw error;
        
        const newClient = toCamelCase(data[0]);
        db.clients.push(newClient);
        return newClient;
    } catch (error) {
        handleSupabaseError(error, 'creating client');
        return null;
    }
}

export async function updateClient(id, clientData) {
    try {
        const { data, error } = await supabase
            .from('clients')
            .update(toSnakeCase(clientData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedClient = toCamelCase(data[0]);
        const index = db.clients.findIndex(c => c.id === id);
        if (index !== -1) {
            db.clients[index] = updatedClient;
        }
        return updatedClient;
    } catch (error) {
        handleSupabaseError(error, 'updating client');
        return null;
    }
}

export async function deleteClient(id) {
    try {
        const { error } = await supabase
            .from('clients')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.clients = db.clients.filter(c => c.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting client');
        return false;
    }
}

// Appointments operations
export async function createAppointment(appointmentData) {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .insert([toSnakeCase(appointmentData)])
            .select();
        
        if (error) throw error;
        
        const newAppointment = toCamelCase(data[0]);
        db.appointments.push(newAppointment);
        return newAppointment;
    } catch (error) {
        handleSupabaseError(error, 'creating appointment');
        return null;
    }
}

export async function updateAppointment(id, appointmentData) {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .update(toSnakeCase(appointmentData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedAppointment = toCamelCase(data[0]);
        const index = db.appointments.findIndex(a => a.id === id);
        if (index !== -1) {
            db.appointments[index] = updatedAppointment;
        }
        return updatedAppointment;
    } catch (error) {
        handleSupabaseError(error, 'updating appointment');
        return null;
    }
}

export async function deleteAppointment(id) {
    try {
        const { error } = await supabase
            .from('appointments')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.appointments = db.appointments.filter(a => a.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting appointment');
        return false;
    }
}

// Similar operations for other entities...
export async function createSchedule(scheduleData) {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .insert([toSnakeCase(scheduleData)])
            .select();
        
        if (error) throw error;
        
        const newSchedule = toCamelCase(data[0]);
        db.schedules.push(newSchedule);
        return newSchedule;
    } catch (error) {
        handleSupabaseError(error, 'creating schedule');
        return null;
    }
}

export async function createDailyNote(noteData) {
    try {
        const { data, error } = await supabase
            .from('daily_notes')
            .insert([toSnakeCase(noteData)])
            .select();
        
        if (error) throw error;
        
        const newNote = toCamelCase(data[0]);
        db.dailyNotes.push(newNote);
        return newNote;
    } catch (error) {
        handleSupabaseError(error, 'creating daily note');
        return null;
    }
}

export async function createGeneralDocument(docData) {
    try {
        const { data, error } = await supabase
            .from('general_documents')
            .insert([toSnakeCase(docData)])
            .select();
        
        if (error) throw error;
        
        const newDoc = toCamelCase(data[0]);
        db.generalDocuments.push(newDoc);
        return newDoc;
    } catch (error) {
        handleSupabaseError(error, 'creating general document');
        return null;
    }
}

export async function createNotification(notificationData) {
    try {
        const { data, error } = await supabase
            .from('notifications')
            .insert([toSnakeCase(notificationData)])
            .select();
        
        if (error) throw error;
        
        const newNotification = toCamelCase(data[0]);
        db.notifications.push(newNotification);
        return newNotification;
    } catch (error) {
        handleSupabaseError(error, 'creating notification');
        return null;
    }
}

// Helper functions for compatibility
export function allPredefinedRoles() {
    return [
        'director', 'staff', 'financeiro', 'coordinator_floresta', 'coordinator_madre',
        'intern', 'musictherapist', 'psychologist', 'neuropsychologist', 'receptionist',
        'psychopedagogue', 'nutritionist', 'speech_therapist', 'physiotherapist'
    ];
}

// Initialize database on load
export async function initializeDatabase() {
    try {
        await loadDb();
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Failed to initialize database:', error);
    }
}

// Auto-initialize database when module loads
initializeDatabase();

        parsedDb.schedules.forEach(schedule => {
            if (schedule.assignedToUserId === undefined) {
                schedule.assignedToUserId = null;
                schedule.assignedToUserName = null;
            }
        });
        
        // NEW MIGRATION: from visibleTabs array to tabAccess object
        parsedDb.users.forEach(user => {
            if (user.visibleTabs && Array.isArray(user.visibleTabs)) {
                if (!user.tabAccess) { // Only set if tabAccess doesn't exist
                    user.tabAccess = {};
                    user.visibleTabs.forEach(tabId => {
                        user.tabAccess[tabId] = 'edit'; // Assume old visible tabs grant full edit access
                    });
                }
                delete user.visibleTabs; // Remove the old property
            } else if (user.visibleTabs === null) {
                // If visibleTabs was explicitly null, make tabAccess null too
                user.tabAccess = null;
            }

            if(user.tabAccess === undefined) {
                user.tabAccess = null; // Initialize if it doesn't exist at all
            }
        });

        // Merge users to ensure new demo users are added and roles are updated if needed
        // IMPORTANT: When merging, ensure existing custom roles from user-created entries are preserved.
        const defaultUsersMap = new Map(db.users.map(u => [u.id, u]));
        const updatedUsers = parsedDb.users.map(existingUser => {
            const defaultUser = defaultUsersMap.get(existingUser.id);
            if (defaultUser) {
                // For predefined roles, take the default role. For custom roles, keep the existing one.
                const roleToKeep = allPredefinedRoles().includes(existingUser.role) ? defaultUser.role : existingUser.role;

                const mergedUser = { 
                    ...defaultUser, 
                    ...existingUser, 
                    role: roleToKeep // Prioritize default role if it's predefined
                };
                // Explicitly retain tabAccess and changeHistory from the existing user if they exist
                mergedUser.tabAccess = existingUser.tabAccess !== undefined ? existingUser.tabAccess : defaultUser.tabAccess;
                mergedUser.changeHistory = existingUser.changeHistory || [];
                return mergedUser;
            }
            return existingUser; // If no match in default, keep existing user as is (including custom roles)
        });

        // Add new default users that might not be in parsedDb.users
        defaultUsersMap.forEach((defaultUser, id) => {
            if (!updatedUsers.some(u => u.id === id)) {
                updatedUsers.push({ 
                    ...defaultUser, 
                    changeHistory: [], 
                    academicInfo: defaultUser.academicInfo || {}, 
                    tabAccess: defaultUser.tabAccess || null 
                }); 
            }
        });
        parsedDb.users = updatedUsers;
        
        // Ensure all users have the new fields initialized (e.g., to empty string or empty array for history) if missing
        parsedDb.users.forEach(user => {
            user.address = user.address !== undefined ? user.address : '';
            user.academicInfo = user.academicInfo !== undefined ? user.academicInfo : {}; // Ensure academicInfo is an object
            user.academicInfo.institution = (user.academicInfo && user.academicInfo.institution) !== undefined ? user.academicInfo.institution : '';
            user.academicInfo.graduationPeriod = (user.academicInfo && user.academicInfo.graduationPeriod) !== undefined ? user.academicInfo.graduationPeriod : '';
            user.academicInfo.education = (user.academicInfo && user.academicInfo.education) !== undefined ? user.academicInfo.education : '';
            user.academicInfo.discipline = (user.academicInfo && user.academicInfo.discipline) !== undefined ? user.academicInfo.discipline : '';
            user.phone = user.phone !== undefined ? user.phone : '';
            user.email = user.email !== undefined ? user.email : '';
            user.cpf = user.cpf !== undefined ? user.cpf : '';
            user.changeHistory = user.changeHistory !== undefined ? user.changeHistory : []; // Initialize changeHistory
            user.tabAccess = user.tabAccess !== undefined ? user.tabAccess : null; // Initialize tabAccess
        });

        // Ensure stockItems have unitValue and unit as 'unidade'
        if (!parsedDb.stockItems) parsedDb.stockItems = [];
        parsedDb.stockItems.forEach(item => {
            if (item.unitValue === undefined) {
                item.unitValue = 0;
            }
            if (item.unit !== 'unidade') { 
                const conversionFactor = {
                    'unidade': 1,
                    'pacote': 5,
                    'caixa': 10,
                    'resma': 15,
                    'kit': 20,
                    'lote': 25
                }[item.unit] || 1;
                item.quantity = item.quantity * conversionFactor;
                item.unit = 'unidade';
            }
        });

        // Ensure stockMovements have itemUnitValue and quantity adjusted if unit was converted
        if (!parsedDb.stockMovements) parsedDb.stockMovements = [];
        parsedDb.stockMovements.forEach(movement => {
            if (movement.itemUnitValue === undefined) {
                // Try to derive from stockItems if possible, otherwise default to 0
                const relatedItem = parsedDb.stockItems.find(item => item.id === movement.itemId);
                movement.itemUnitValue = relatedItem ? relatedItem.unitValue : 0;
            }
            // Migration: Ensure itemName exists for movements
            if (movement.itemName === undefined) {
                const relatedItem = parsedDb.stockItems.find(item => item.id === movement.itemId);
                movement.itemName = relatedItem ? relatedItem.name : (movement.type === 'exclusao' ? 'Item Removido' : 'Item Desconhecido');
            }
            // NEW: Initialize new fields
            if (movement.purchaseNotes === undefined) {
                movement.purchaseNotes = null;
            }
            if (movement.purchaseFileData === undefined) {
                movement.purchaseFileData = null;
            }
            if (movement.purchaseFileName === undefined) {
                movement.purchaseFileName = null;
            }
        });

        // Ensure appointments have durationHours
        if (!parsedDb.appointments) parsedDb.appointments = [];
        parsedDb.appointments.forEach(app => {
            if (app.durationHours === undefined) {
                app.durationHours = 0;
            }
        });

        // NEW: Ensure clients have assignedProfessionalId, assignedProfessionalName, unit, createdByUserId AND changeHistory
        parsedDb.clients.forEach(client => {
            if (client.assignedInternId !== undefined) {
                client.assignedProfessionalId = client.assignedInternId;
                delete client.assignedInternId;
            }
             if (client.assignedInternName !== undefined) {
                client.assignedProfessionalName = client.assignedInternName;
                delete client.assignedInternName;
            }
            if (client.assignedProfessionalId !== undefined) {
                 // MIGRATION: from single professional to multiple
                 if (client.assignedProfessionalIds === undefined) {
                    client.assignedProfessionalIds = [];
                    if (client.assignedProfessionalId !== null) {
                        client.assignedProfessionalIds.push(client.assignedProfessionalId);
                    }
                 }
                 delete client.assignedProfessionalId;
                 delete client.assignedProfessionalName;
            }
            if (client.assignedProfessionalIds === undefined) {
                client.assignedProfessionalIds = [];
            }
            if (client.unit === undefined) { 
                client.unit = null;
            }
            if (client.changeHistory === undefined) { // Initialize client changeHistory if missing
                client.changeHistory = [];
            }
            if (client.createdByUserId === undefined) { // Initialize createdByUserId if missing
                // This assumes old clients were created by director (ID 1) or no specific user
                client.createdByUserId = 1; // Default to director for old clients
            }
            // If old 'observacoes' daily notes type exists, change to 'nota'
            if (parsedDb.dailyNotes) {
                parsedDb.dailyNotes.forEach(note => {
                    if (note.type === 'observacao') {
                        note.type = 'nota';
                    }
                });
            }
        });

        Object.assign(db, parsedDb);

        // Calculate nextUserId based on the highest existing user ID
        const maxUserId = db.users.reduce((maxId, user) => Math.max(maxId, user.id), 0);
        db.nextUserId = Math.max(db.nextUserId, maxUserId + 1);

        // Ensure nextClientId is set correctly based on existing clients
        if (db.clients.length > 0) {
            const maxClientId = db.clients.reduce((maxId, client) => Math.max(maxId, client.id), 0);
            db.nextClientId = Math.max(db.nextClientId, maxClientId + 1);
        }

        saveDb(); // Save the updated state to localStorage
    } else {
        // If no storedDb, add simplified stock items and a test client for initial setup
        const newStockItems = [
            { id: 1, name: 'Lápis HB', category: 'papelaria', quantity: 50, minStock: 10, unit: 'unidade', description: 'Lápis para desenhos e escrita', unitValue: 1.50 },
            { id: 2, name: 'Papel A4 (folhas)', category: 'papelaria', quantity: 375, minStock: 75, unit: 'unidade', description: 'Folhas de papel A4 branco para impressão', unitValue: 1.33 },
            { id: 3, name: 'Teste WISC-IV (componentes)', category: 'testes', quantity: 60, minStock: 20, unit: 'unidade', description: 'Componentes avulsos da Escala de Inteligência Wechsler para Crianças', unitValue: 40.00 },
            { id: 4, name: 'Blocos de Madeira (peças)', category: 'brinquedos', quantity: 80, minStock: 20, unit: 'unidade', description: 'Peças individuais de blocos coloridos para atividades lúdicas', unitValue: 4.50 },
            { id: 5, name: 'Quebra-cabeça (unidades)', category: 'jogos', quantity: 75, minStock: 15, unit: 'unidade', description: 'Unidades de quebra-cabeças diversos temas', unitValue: 6.00 },
            { id: 6, name: 'WISC-IV Protocolo de Aplicação Geral', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo para aplicação geral do WISC-IV', unitValue: 10.00 },
            { id: 7, name: 'WISC-IV Protocolo de Aplicação Códigos e Procurar Símbolos', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo de aplicação para subtestes de Códigos e Procurar Símbolos do WISC-IV', unitValue: 10.00 },
            { id: 8, name: 'WISC-IV Protocolo de Aplicação Cancelamento', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo de aplicação para o subteste de Cancelamento do WISC-IV', unitValue: 10.00 },
            { id: 9, name: 'BPA-2 Livros de Aplicação - Atenção Alternada', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste BPA-2 - Atenção Alternada', unitValue: 30.00 },
            { id: 10, name: 'BPA-2 Livros de Aplicação - Atenção Dividida', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste BPA-2 - Atenção Dividida', unitValue: 30.00 },
            { id: 11, name: 'BPA-2 Livros de Aplicação - Atenção Concentrada', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste BPA-2 - Atenção Concentrada', unitValue: 30.00 },
            { id: 12, name: 'RAVLT Livro de Aplicação - Vol. 2', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste RAVLT - Volume 2', unitValue: 25.00 },
            { id: 13, name: 'TDE-II Livro de Aplicação Subteste Escrita 1º ao 9º ano VOL. 3', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o Subteste de Escrita do TDE-II (1º ao 9º ano)', unitValue: 35.00 },
            { id: 14, name: 'TDE-II Livro de Avaliação Subteste Escrita 1º ao 4º ano VOL. 4', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Escrita do TDE-II (1º ao 4º ano)', unitValue: 35.00 },
            { id: 15, name: 'TDE-II Livro de Avaliação Qualitativa Subteste Escrita 1º ao 4º ano VOL. 5', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação qualitativa para o Subteste de Escrita do TDE-II (1º ao 4º ano)', unitValue: 35.00 },
            { id: 16, name: 'TDE-II Livro de Aplicação Subteste Aritmética 1º ao 5º ano VOL. 6', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o Subteste de Aritmética do TDE-II (1º ao 5º ano)', unitValue: 35.00 },
            { id: 17, name: 'TDE-II Livro de Avaliação Subteste Aritmética 1º ao 5º ano VOL. 7', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Aritmética do TDE-II (1º ao 5º ano)', unitValue: 35.00 },
            { id: 21, name: 'TDE-II Livro de Avaliação Subteste Leitura 1º ao 4º ano VOL. 8', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Leitura do TDE-II (1º ao 4º ano)', unitValue: 35.00 },
            { id: 22, name: 'TDE-II Livro de Avaliação Subteste Escrita 5º ao 9º ano VOL. 9', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Escrita do TDE-II (5º ao 9º ano)', unitValue: 35.00 },
            { id: 23, name: 'TDE-II Livro de Avaliação Qualitativa Subteste Escrita 5º ao 9º ano VOL. 10', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação qualitativa para o Subteste de Escrita do TDE-II (5º ao 9º ano)', unitValue: 35.00 },
            { id: 24, name: 'TDE-II Livro de Aplicação Subteste Aritmética 6º ao 9º ano VOL. 11', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o Subteste de Aritmética do TDE-II (6º ao 9º ano)', unitValue: 35.00 },
            { id: 25, name: 'TDE-II Livro de Avaliação Subteste Aritmética 6º ao 9º ano VOL. 12', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Aritmética do TDE-II (6º ao 9º ano)', unitValue: 35.00 },
            { id: 26, name: 'TDE-II Livro de Avaliação Subteste Leitura 5º ao 9º ano VOL. 13', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação para o Subteste de Leitura do TDE-II (5º ao 9º ano)', unitValue: 35.00 },
            { id: 27, name: 'TDE-II Livro de Avaliação Geral VOL. 14', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de avaliação geral para o TDE-II - Volume 14', unitValue: 40.00 },
            { id: 28, name: 'THCP - Livro de Exercício I - VOL. 2', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de exercício I para THCP - Volume 2', unitValue: 20.00 },
            { id: 29, name: 'THCP - Livro Protocolo de Registro para Respostas - VOL. 4', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Livro de protocolo de registro para respostas do THCP - Volume 4', unitValue: 15.00 },
            { id: 30, name: 'TRIA - Livro de Aplicação VOL.2', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste TRIA - Volume 2', unitValue: 25.00 },
            { id: 31, name: 'TRIC - Livro de Aplicação VOL.2', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação para o teste TRIC - Volume 2', unitValue: 25.00 },
            { id: 32, name: 'MTL - Livro de Aplicação I', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de aplicação I para o teste MTL', unitValue: 30.00 },
            { id: 33, name: 'PRONUMERO - Livro de Aplicação e Avaliação Tarefa de Cálculos Aritméticos Básicos (TCAB)', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação e Avaliação Tarefa de Cálculos Aritméticos Básicos (TCAB)', unitValue: 30.00 },
            { id: 34, name: 'PRONUMERO - Livro de Aplicação e Avaliação Tarefa de Problemas Aritmético Narrativos (TPAN)', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação e Avaliação Tarefa de Problemas Aritméticos Narrativos (TPAN)', unitValue: 30.00 },
            { id: 35, name: 'PRONUMERO - Livro de Aplicação e Avaliação Tarefa de Transcodificação Numérica (TTN)', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação e Avaliação Tarefa de Transcodificação Numérica (TTN)', unitValue: 30.00 },
            { id: 36, name: 'TISD - Livro de Aplicação VOL.4', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação para o teste TISD - Volume 4', unitValue: 25.00 },
            { id: 37, name: 'TISD - Livro de Aplicação VOL.5', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação para o teste TISD - Volume 5', unitValue: 25.00 },
            { id: 38, name: 'Perfil Sensorial 2 - Caderno Criança', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno para aplicação do Perfil Sensorial 2 - Versão Criança', unitValue: 18.00 },
            { id: 39, name: 'Perfil Sensorial 2 - Caderno Abreviado', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno para aplicação do Perfil Sensorial 2 - Versão Abreviada', unitValue: 15.00 },
            { id: 40, name: 'Perfil Sensorial 2 - Caderno Criança Pequena', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno para aplicação do Perfil Sensorial 2 - Versão Criança Pequena', unitValue: 18.00 },
            { id: 41, name: 'Perfil Sensorial 2 - Caderno Bebê', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno para aplicação do Perfil Sensorial 2 - Versão Bebê', unitValue: 18.00 },
            { id: 42, name: 'Perfil Sensorial 2 - Caderno Acompanhamento Escolar', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno para aplicação do Perfil Sensorial 2 - Versão Acompanhamento Escolar', unitValue: 18.00 },
            { id: 43, name: 'WASI - Protocolo De Registro', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Protocolo de registro para o teste WASI', unitValue: 12.00 },
            { id: 44, name: 'Vineland - 3 - Formulário Extensivo Pais', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário Extensivo Vineland-3 para Pais', unitValue: 22.00 },
            { id: 45, name: 'Vineland - 3 - Formulário Domínio Pais', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário Domínio Vineland-3 para Pais', unitValue: 20.00 },
            { id: 46, name: 'Vineland - 3 - Formulário Extensivo Professores', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário Extensivo Vineland-3 para Professores', unitValue: 22.00 },
            { id: 47, name: 'Vineland - 3 - Formulário Domínio Professores', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário Domínio Vineland-3 para Professores', unitValue: 20.00 },
            { id: 48, name: 'Vineland - 3 - Formulário de Entrevista Dos Níveis de Domínio', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário de Entrevista Vineland-3 - Níveis de Domínio', unitValue: 25.00 },
            { id: 49, name: 'Vineland - 3 - Formulário de Entrevista Extensivo', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário de Entrevista Vineland-3 - Extensivo', unitValue: 25.00 },
            { id: 50, name: 'IDADI - Livro de Aplicação 4 a 35 meses VOL. 2', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação IDADI para 4 a 35 meses - Volume 2', unitValue: 30.00 },
            { id: 51, name: 'IDADI - Livro de Aplicação 36 a 72 meses VOL. 3', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Aplicação IDADI para 36 a 72 meses - Volume 3', unitValue: 30.00 },
            { id: 52, name: 'IDADI - Livro de Avaliação VOL. 4', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Livro de Avaliação IDADI - Volume 4', unitValue: 30.00 },
            { id: 53, name: 'D2-R - Folhas de Respostas', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Folhas de respostas para o teste D2-R', unitValue: 8.00 },
            { id: 54, name: 'FDT - Folha de Resposta', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Folha de respostas para o teste FDT', unitValue: 7.00 },
            { id: 55, name: 'CPM - RAVEN Folha da Respostas', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Folha de respostas para o teste CPM - RAVEN', unitValue: 9.00 },
            { id: 56, name: 'Ditado Balanceado - Ficha Individual de Avaliação', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Ficha individual de avaliação para Ditado Balanceado', unitValue: 6.00 },
            { id: 57, name: 'Ditado Balanceado - Ficha Individual de Avaliação Progressiva', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Ficha individual de avaliação progressiva para Ditado Balanceado', unitValue: 6.00 },
            { id: 58, name: 'Ditado Balanceado - Perfil Ortográfico da Turma', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Perfil ortográfico da turma para Ditado Balanceado', unitValue: 12.00 },
            { id: 59, name: 'SRS-2 - Protocolo Pré-Escolar', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo Pré-Escolar para SRS-2', unitValue: 18.00 },
            { id: 60, name: 'SRS-2 - Protocolo Escolar', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo Escolar para SRS-2', unitValue: 18.00 },
            { id: 61, name: 'SRS-2 - Protocolo Adulto Autorrelato', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo Adulto (Autorrelato) para SRS-2', unitValue: 18.00 },
            { id: 62, name: 'SRS-2 - Protocolo Adulto Heterorrelato', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo Adulto (Heterorrelato) para SRS-2', unitValue: 18.00 },
            { id: 63, name: 'BFP - Folha de Resposta', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Folha de Resposta para o teste BFP', unitValue: 7.50 },
            { id: 64, name: 'BFP - Folha de Apuração', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Folha de Apuração para o teste BFP', unitValue: 9.00 },
            { id: 65, name: 'SON-R 6-40 - Folha de Registro', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de Registro para o teste SON-R 6-40', unitValue: 10.00 },
            { id: 66, name: 'SON-R 6-40 - Caderno Padrões', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de Padrões para o teste SON-R 6-40', unitValue: 28.00 },
            { id: 67, name: 'SON-R 6-40 - Caderno Padrões', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de Padrões para o teste SON-R 6-40', unitValue: 28.00 },
            { id: 68, name: 'SON-R 2-7 - Caderno Padrões', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de Padrões para o teste SON-R 2-7', unitValue: 28.00 },
            { id: 69, name: 'SON-R 2-7 - Folha de Registro', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de Registro para o teste SON-R 2-7', unitValue: 10.00 },
            { id: 70, name: 'Figura de Rey - Ficha de Anotação Figura A', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Ficha de Anotação para Figura de Rey - Figura A', unitValue: 6.50 },
            { id: 71, name: 'Figura de Rey - Ficha de Anotação Figura B', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Ficha de Anotação para Figura de Rey - Figura B', unitValue: 6.50 },
            { id: 72, name: 'Columbia 3 - Folha de Respostas', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de Respostas para o teste Columbia 3', unitValue: 9.50 },
            { id: 73, name: 'PROLEC-SE-R - Folha de Respostas e Anotações', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de Respostas e Anotações para PROLEC-SE-R', unitValue: 11.00 },
            { id: 74, name: 'PROLEC-SE-R - Folha de Respostas Rastreio', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de Respostas de Rastreio para PROLEC-SE-R', unitValue: 10.50 },
            { id: 75, name: 'HUMOR-IJ - Folha de aplicação', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de aplicação para o teste HUMOR-IJ', unitValue: 8.00 },
            { id: 76, name: 'FPT - Bloco de Respostas', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Bloco de Respostas para o teste FPT', unitValue: 12.00 },
            { id: 77, name: 'WISC-IV - Protocolo de Avaliação Completo', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Protocolo de avaliação completo para a Escala Weschler de Inteligência para Crianças (WISC-IV)', unitValue: 150.00 },
            { id: 78, name: 'WISC-IV - Caderno de Respostas - Bloco 1', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno de respostas do WISC-IV, Bloco 1 de itens', unitValue: 25.00 },
            { id: 79, name: 'WISC-IV - Caderno de Respostas - Bloco 2', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno de respostas do WISC-IV, Bloco 2 de itens', unitValue: 25.00 },
            { id: 80, name: 'BPA-2 - Manual Técnico', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual técnico da Bateria Psicológica para Avaliação da Atenção (BPA-2)', unitValue: 80.00 },
            { id: 81, name: 'BPA-2 - Folha de Respostas Geral', category: 'testes', quantity: 20, minStock: 10, unit: 'unidade', description: 'Folha de respostas geral para a Bateria Psicológica para Avaliação da Atenção (BPA-2)', unitValue: 10.00 },
            { id: 82, name: 'BPA-2 - Caderno de Aplicação I', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Primeiro caderno de aplicação da Bateria Psicológica para Avaliação da Atenção (BPA-2)', unitValue: 40.00 },
            { id: 83, name: 'RAVLT - Manual de Instruções', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de instruções para o Teste de Aprendizagem Auditivo Verbal de Rey (RAVLT)', unitValue: 70.00 },
            { id: 84, name: 'TDE-II - Manual de Avaliação Qualitativa', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de avaliação qualitativa para o Teste de Desempenho Escolar (TDE-II)', unitValue: 38.00 },
            { id: 85, name: 'TDE-II - Livro de Respostas Leitura Oral', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Livro de respostas para o subteste de Leitura Oral do TDE-II', unitValue: 20.00 },
            { id: 86, name: 'TDE-II - Caderno de Estímulos - Leitura', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de estímulos para o subteste de Leitura do TDE-II', unitValue: 30.00 },
            { id: 87, name: 'TDE-II - Caderno de Estímulos - Escrita', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de estímulos para o subteste de Escrita do TDE-II', unitValue: 30.00 },
            { id: 88, name: 'TDE-II - Caderno de Estímulos - Aritmética', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de estímulos para o subteste de Aritmética do TDE-II', unitValue: 30.00 },
            { id: 89, name: 'TDE-II - Protocolo de Observação Comportamental', category: 'testes', quantity: 8, minStock: 4, unit: 'unidade', description: 'Protocolo para registro de observações comportamentais durante a aplicação do TDE-II', unitValue: 15.00 },
            { id: 90, name: 'TDE-II - Folha de Registro de Erros - Leitura', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de registro detalhado para erros no subteste de Leitura do TDE-II', unitValue: 10.00 },
            { id: 91, name: 'TDE-II - Folha de Registro de Erros - Escrita', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de registro detalhado para erros no subteste de Escrita do TDE-II', unitValue: 10.00 },
            { id: 92, name: 'TDE-II - Folha de Registro de Erros - Aritmética', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de registro detalhado para erros no subteste de Aritmética do TDE-II', unitValue: 10.00 },
            { id: 93, name: 'TDE-II - Escala de Desempenho Global', category: 'testes', quantity: 7, minStock: 3, unit: 'unidade', description: 'Escala para avaliação do desempenho global no Teste de Desempenho Escolar (TDE-II)', unitValue: 22.00 },
            { id: 94, name: 'TDE-II - Relatório de Avaliação Padronizado', category: 'testes', quantity: 7, minStock: 3, unit: 'unidade', description: 'Formulário padronizado para elaboração de relatório de avaliação do TDE-II', unitValue: 28.00 },
            { id: 95, name: 'TDE-II - Kit de Aplicação Rápida', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Kit de componentes essenciais para aplicação rápida do TDE-II', unitValue: 60.00 },
            { id: 96, name: 'THCP - Manual de Correção', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de correção para o Teste de Habilidades e Conhecimento Pré-Alfabetização (THCP)', unitValue: 30.00 },
            { id: 97, name: 'THCP - Caderno de Estímulos', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno de estímulos visuais para o Teste de Habilidades e Conhecimento Pré-Alfabetização (THCP)', unitValue: 25.00 },
            { id: 98, name: 'TriA - Manual de Interpretação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de interpretação para a Triagem de Psicopatologia para Adultos (TriA)', unitValue: 40.00 },
            { id: 99, name: 'TriC - Manual de Avaliação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de avaliação para a Triagem de Problemas Emocionais e Comportamentais em Crianças (TriC)', unitValue: 40.00 },
            { id: 100, name: 'MTL-Brasil - Protocolo Completo', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Protocolo completo para a Bateria Montreal-Toulouse de Avaliação da Linguagem (MTL-Brasil)', unitValue: 100.00 },
            { id: 101, name: 'PRONUMERO - Manual de Padronização', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de padronização para a Bateria de Avaliação do Processamento Numérico e Cálculo (PRONUMERO)', unitValue: 45.00 },
            { id: 102, name: 'PRONUMERO - Caderno de Respostas Geral', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Caderno de respostas geral para a Bateria de Avaliação do Processamento Numérico e Cálculo (PRONUMERO)', unitValue: 15.00 },
            { id: 103, name: 'PRONUMERO - Kit de Materiais Manipuláveis', category: 'testes', quantity: 2, minStock: 1, unit: 'unidade', description: 'Kit de materiais manipuláveis para aplicação do PRONUMERO', unitValue: 80.00 },
            { id: 104, name: 'TISD - Manual de Correção e Interpretação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de correção e interpretação para o Teste para Identificação de Sinais de Dislexia (TISD)', unitValue: 35.00 },
            { id: 105, name: 'TISD - Caderno de Respostas Escrita', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno de respostas focado na escrita para o Teste para Identificação de Sinais de Dislexia (TISD)', unitValue: 12.00 },
            { id: 106, name: 'Perfil Sensorial 2 - Manual Técnico', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual técnico completo para o Perfil Sensorial 2', unitValue: 90.00 },
            { id: 107, name: 'Perfil Sensorial 2 - Protocolo de Registro Global', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo de registro global para a avaliação com o Perfil Sensorial 2', unitValue: 20.00 },
            { id: 108, name: 'Perfil Sensorial 2 - Folha de Respostas para Pais', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de respostas específica para pais no Perfil Sensorial 2', unitValue: 15.00 },
            { id: 109, name: 'Perfil Sensorial 2 - Folha de Respostas para Professores', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de respostas específica para professores no Perfil Sensorial 2', unitValue: 15.00 },
            { id: 110, name: 'Perfil Sensorial 2 - Kit Completo de Avaliação', category: 'testes', quantity: 2, minStock: 1, unit: 'unidade', description: 'Kit completo de avaliação com todos os componentes do Perfil Sensorial 2', unitValue: 200.00 },
            { id: 111, name: 'WASI - Manual de Aplicação e Interpretação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para aplicação e interpretação da Escala Weschler Abreviada de Inteligência (WASI)', unitValue: 75.00 },
            { id: 112, name: 'Vineland-3 - Manual de Pontuação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual detalhado para pontuação da Vineland Escala de Comportamentos Adaptativos - 3a Edição', unitValue: 60.00 },
            { id: 113, name: 'Vineland - 3 - Caderno de Estímulos', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno com materiais de estímulo para a Vineland-3', unitValue: 45.00 },
            { id: 114, name: 'Vineland - 3 - Formulário para Cuidadores', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário específico para avaliação de cuidadores na Vineland-3', unitValue: 20.00 },
            { id: 115, name: 'Vineland - 3 - Relatório Interpretativo', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário para geração de relatório interpretativo da Vineland-3', unitValue: 25.00 },
            { id: 116, name: 'Vineland - 3 - Folha de Respostas Abreviada', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Folha de respostas em formato abreviado para a Vineland-3', unitValue: 15.00 },
            { id: 117, name: 'Vineland - 3 - Kit Básico', category: 'testes', quantity: 2, minStock: 1, unit: 'unidade', description: 'Kit básico com os componentes essenciais para a aplicação da Vineland-3', unitValue: 250.00 },
            { id: 118, name: 'IDADI - Manual Técnico', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual técnico para o Inventário Dimensional de Avaliação do Desenvolvimento Infantil (IDADI)', unitValue: 50.00 },
            { id: 119, name: 'IDADI - Caderno de Respostas Geral', category: 'testes', quantity: 15, minStock: 7, unit: 'unidade', description: 'Caderno de respostas geral para o Inventário Dimensional de Avaliação do Desenvolvimento Infantil (IDADI)', unitValue: 18.00 },
            { id: 120, name: 'IDADI - Material Lúdico (Conjunto)', category: 'testes', quantity: 2, minStock: 1, unit: 'unidade', description: 'Conjunto de materiais lúdicos para a aplicação do IDADI', unitValue: 70.00 },
            { id: 121, name: 'D2-R - Manual de Aplicação e Avaliação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para aplicação e avaliação do Teste D2 Revisado (D2-R)', unitValue: 40.00 },
            { id: 122, name: 'FDT - Manual de Instruções', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de instruções para o Teste dos Cinco Dígitos (FDT)', unitValue: 35.00 },
            { id: 123, name: 'CPM-RAVEN - Manual de Aplicação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para aplicação das Matrizes Progressivas Coloridas de Raven (CPM-RAVEN)', unitValue: 60.00 },
            { id: 124, name: 'Ditado Balanceado - Manual do Aplicador', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para o aplicador do Ditado Balanceado - Avaliação da escrita alfabético-ortográfica', unitValue: 25.00 },
            { id: 125, name: 'Ditado Balanceado - Ficha de Síntese Individual', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Ficha para síntese individual dos resultados do Ditado Balanceado', unitValue: 8.00 },
            { id: 126, name: 'Ditado Balanceado - Kit de Figuras para Ditado', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Kit de figuras para uso no Ditado Balanceado', unitValue: 40.00 },
            { id: 127, name: 'SRS-2 - Manual de Interpretação e Avaliação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para interpretação e avaliação da Escala de Responsividade Social (SRS-2)', unitValue: 70.00 },
            { id: 128, name: 'SRS-2 - Protocolo para Educadores', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Protocolo da SRS-2 adaptado para uso por educadores', unitValue: 20.00 },
            { id: 129, name: 'SRS-2 - Caderno de Casos Clínicos', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno com exemplos de casos clínicos e aplicação da SRS-2', unitValue: 30.00 },
            { id: 130, name: 'SRS-2 - Formulário de Follow-up', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Formulário para acompanhamento (follow-up) após a aplicação da SRS-2', unitValue: 15.00 },
            { id: 131, name: 'BFP - Manual de Instruções', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de instruções para a Bateria Fatorial de Personalidade (BFP)', unitValue: 50.00 },
            { id: 132, name: 'BFP - Caderno de Questões', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Caderno contendo as questões da Bateria Fatorial de Personalidade (BFP)', unitValue: 20.00 },
            { id: 133, name: 'SON-R 6-40 - Manual de Aplicação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para aplicação do Teste Não-Verbal de Inteligência (SON-R 6-40 anos)', unitValue: 65.00 },
            { id: 134, name: 'SON-R 6-40 - Caderno de Itens', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno contendo os itens para aplicação do Teste Não-Verbal de Inteligência (SON-R 6-40 anos)', unitValue: 40.00 },
            { id: 135, name: 'SON-R 2-7 - Manual de Pontuação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para pontuação do Teste Não-Verbal de Inteligência (SON-R 2-7 anos)', unitValue: 65.00 },
            { id: 136, name: 'SON-R 2-7 - Material de Blocos', category: 'testes', quantity: 2, minStock: 1, unit: 'unidade', description: 'Conjunto de blocos para a aplicação do Teste Não-Verbal de Inteligência (SON-R 2-7 anos)', unitValue: 120.00 },
            { id: 137, name: 'Figura de Rey - Manual de Aplicação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual para aplicação e interpretação da Figura Complexa de Rey', unitValue: 30.00 },
            { id: 138, name: 'Figura de Rey - Folha de Registro para Análise de Erros', category: 'testes', quantity: 10, minStock: 5, unit: 'unidade', description: 'Folha de registro para análise detalhada de erros na Figura Complexa de Rey', unitValue: 9.00 },
            { id: 139, name: 'Columbia 3 - Manual Completo', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual completo da Escala de Maturidade Mental Colúmbia 3', unitValue: 55.00 },
            { id: 140, name: 'PROLEC-SE-R - Manual de Instruções', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de instruções para as Provas de Avaliação dos Processos de Leitura (PROLEC-SE-R)', unitValue: 48.00 },
            { id: 141, name: 'PROLEC-SE-R - Caderno de Leitura Texto', category: 'testes', quantity: 5, minStock: 2, unit: 'unidade', description: 'Caderno com textos para avaliação de leitura no PROLEC-SE-R', unitValue: 25.00 },
            { id: 142, name: 'HUMOR-IJ - Manual de Avaliação', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual de avaliação da Bateria de Escalas de Sintomas Internalizantes Infantojuvenil (HUMOR-IJ)', unitValue: 42.00 },
            { id: 143, name: 'Teste dos Cinco Pontos - Manual', category: 'testes', quantity: 3, minStock: 1, unit: 'unidade', description: 'Manual completo para o Teste dos Cinco Pontos', unitValue: 38.00 }
        ];
        
        db.stockItems = newStockItems;

        // Add a test client if no stored data exists (initial load)
        db.clients.push({
            id: 1, // Start with ID 1 for the test client
            type: 'adult',
            name: 'Cliente Teste',
            email: 'cliente.teste@example.com',
            phone: '(11) 98765-4321',
            birthDate: '1990-01-01',
            gender: 'outro',
            cpf: '123.456.789-00',
            rg: '12.345.678-9',
            naturalidade: 'São Paulo/SP',
            estadoCivil: 'solteiro',
            escolaridade: 'superior-completo',
            profissao: 'Engenheiro',
            contatoEmergencia: 'Contato Teste (11) 91234-5678',
            unit: 'madre', 
            cep: '01000-000',
            address: 'Rua de Teste',
            number: '123',
            complement: 'Apto 101',
            neighborhood: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            observations: 'Este é um cliente de teste para demonstração do sistema.',
            diagnosticoPrincipal: 'Nenhum',
            historicoMedico: 'Nenhum',
            queixaNeuropsicologica: 'Nenhum',
            expectativasTratamento: 'Acompanhamento geral.',
            appointments: [],
            notes: [],
            documents: [],
            changeHistory: [], // Initialize change history for test client
            createdByUserId: 1, // Created by Director (ID 1)
            assignedProfessionalIds: [2], // Assign to 'staff' user (ID 2)
        });

        // NEW: Add a test notification for the staff user about the test client
        if (!db.notifications) db.notifications = [];
        db.notifications.push({
            id: db.nextNotificationId++,
            userId: 2, // For 'staff' user (ID: 2)
            type: 'client_assignment',
            title: 'Novo Paciente Vinculado',
            message: `O "Cliente Teste" foi vinculado a você.`,
            relatedId: 1, // client id
            createdAt: new Date().toISOString(),
            isRead: false
        });

        // Update nextClientId to be after the last client added (which is the test client, ID 1)
        db.nextClientId = 2; // Next available ID will be 2

        // Update nextStockItemId to be after the last new item added
        db.nextStockItemId = 144;

        // Calculate nextUserId based on the hardcoded users if no storedDb existed
        const maxUserId = db.users.reduce((maxId, user) => Math.max(maxId, user.id), 0);
        db.nextUserId = Math.max(db.nextUserId, maxUserId + 1);

        saveDb(); // Save the initial state with only users, anamnesis, and sample stock
    }
}

// Auto-initialize database when module loads
initializeDatabase();