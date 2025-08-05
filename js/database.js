// Database module for neuropsychology system with Supabase integration
import { supabase, handleSupabaseError, toSnakeCase, toCamelCase } from './supabase.js';

// Stock operations
export async function createStockItem(itemData) {
    try {
        const dataToInsert = {
            name: itemData.name,
            description: itemData.description,
            quantity: itemData.quantity || 0,
            min_quantity: itemData.minQuantity || 0,
            unit: itemData.unit,
            category: itemData.category,
            location: itemData.location,
            created_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('stock_items')
            .insert([dataToInsert])
            .select()
            .single();
        
        if (error) throw error;
        return toCamelCase(data);
    } catch (error) {
        console.error('Error in createStockItem:', error);
        throw new Error('Erro ao criar item: ' + error.message);
    }
}

export async function loadStockItems() {
    try {
        const { data, error } = await supabase
            .from('stock_items')
            .select('*')
            .order('name');
        
        if (error) throw error;
        return toCamelCase(data || []);
    } catch (error) {
        console.error('Error loading stock items:', error);
        throw error;
    }
}

export async function updateStockItem(id, itemData) {
    try {
        const dataToUpdate = toSnakeCase({
            name: itemData.name,
            description: itemData.description,
            quantity: itemData.quantity,
            minQuantity: itemData.minQuantity,
            unit: itemData.unit,
            category: itemData.category,
            location: itemData.location
        });

        const { data, error } = await supabase
            .from('stock_items')
            .update(dataToUpdate)
            .eq('id', id)
            .select()
            .single();
        
        if (error) throw error;
        return toCamelCase(data);
    } catch (error) {
        console.error('Error updating stock item:', error);
        throw new Error('Erro ao atualizar item: ' + error.message);
    }
}

export async function createStockMovement(movementData) {
    try {
        const dataToInsert = {
            item_id: movementData.itemId,
            type: movementData.type,
            quantity: movementData.quantity,
            description: movementData.description,
            created_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('stock_movements')
            .insert([dataToInsert])
            .select()
            .single();
        
        if (error) throw error;

        // Atualizar quantidade do item
        const item = await updateStockItem(movementData.itemId, {
            quantity: movementData.type === 'in' 
                ? movementData.currentQuantity + movementData.quantity
                : movementData.currentQuantity - movementData.quantity
        });

        return { movement: toCamelCase(data), item };
    } catch (error) {
        console.error('Error in createStockMovement:', error);
        throw new Error('Erro ao registrar movimentação: ' + error.message);
    }
}

export async function loadStockMovements(itemId = null) {
    try {
        let query = supabase
            .from('stock_movements')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (itemId) {
            query = query.eq('item_id', itemId);
        }

        const { data, error } = await query;
        
        if (error) throw error;
        return toCamelCase(data || []);
    } catch (error) {
        console.error('Error loading stock movements:', error);
        throw error;
    }
}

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
    nextChangeId: 1,
    nextDocumentId: 1,
    nextStockItemId: 1,
    nextMovementId: 1,
    nextUserId: 33, 
    nextDailyNoteId: 1, 
    nextGeneralDocumentId: 1,
    nextNotificationId: 1
};

// Supabase data operations
export async function saveDb() {
    // This function is no longer needed as data is saved directly to Supabase
    // Individual save operations are handled by specific functions
    console.log('saveDb() called - data is automatically saved to Supabase');
}

export async function loadDb() {
    try {
        // Carregar usuários primeiro, pois são necessários para outras operações
        await loadUsers();
        console.log('Users loaded successfully');

        // Carregar o resto dos dados em paralelo
        const results = await Promise.allSettled([
            loadClients(),
            loadAppointments(),
            loadSchedules(),
            loadDailyNotes(),
            loadGeneralDocuments(),
            loadNotifications(),
            loadRoles()
        ]);

        // Verificar se houve algum erro
        const errors = results
            .filter(result => result.status === 'rejected')
            .map(result => result.reason);

        if (errors.length > 0) {
            console.error('Alguns dados não puderam ser carregados:', errors);
        }

        console.log('Database loaded from Supabase successfully');
        return true;
    } catch (error) {
        console.error('Error loading database from Supabase:', error);
        handleSupabaseError(error, 'loading database');
        return false;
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
        console.log('Carregando lista de clientes...');
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .order('id');
        
        if (error) throw error;
        
        // Limpar e atualizar cache local
        db.clients = [];
        db.clients = toCamelCase(data || []);
        console.log(`${db.clients.length} clientes carregados`);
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
        // Preparar dados básicos
        const dataToInsert = {
            name: clientData.name,
            type: clientData.type,
            birth_date: clientData.birthDate,
            gender: clientData.gender,
            cpf: clientData.cpf,
            created_at: new Date().toISOString()
        };

        // Inserir no Supabase
        const { data, error } = await supabase
            .from('clients')
            .insert([dataToInsert])
            .select()
            .single();
        
        if (error) {
            console.error('Erro ao criar cliente:', error);
            throw new Error('Erro ao criar cliente: ' + error.message);
        }
        
        // Adicionar ao cache local
        const newClient = toCamelCase(data);
        db.clients.push(newClient);
        
        return newClient;
    } catch (error) {
        console.error('Error in createClient:', error);
        handleSupabaseError(error, 'creating client');
        throw error; // Propagar o erro para melhor tratamento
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

// Schedule operations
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

export async function updateSchedule(id, scheduleData) {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .update(toSnakeCase(scheduleData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedSchedule = toCamelCase(data[0]);
        const index = db.schedules.findIndex(s => s.id === id);
        if (index !== -1) {
            db.schedules[index] = updatedSchedule;
        }
        return updatedSchedule;
    } catch (error) {
        handleSupabaseError(error, 'updating schedule');
        return null;
    }
}

export async function deleteSchedule(id) {
    try {
        const { error } = await supabase
            .from('schedules')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.schedules = db.schedules.filter(s => s.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting schedule');
        return false;
    }
}

// Daily notes operations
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

export async function updateDailyNote(id, noteData) {
    try {
        const { data, error } = await supabase
            .from('daily_notes')
            .update(toSnakeCase(noteData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedNote = toCamelCase(data[0]);
        const index = db.dailyNotes.findIndex(n => n.id === id);
        if (index !== -1) {
            db.dailyNotes[index] = updatedNote;
        }
        return updatedNote;
    } catch (error) {
        handleSupabaseError(error, 'updating daily note');
        return null;
    }
}

export async function deleteDailyNote(id) {
    try {
        const { error } = await supabase
            .from('daily_notes')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.dailyNotes = db.dailyNotes.filter(n => n.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting daily note');
        return false;
    }
}

// General documents operations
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

export async function updateGeneralDocument(id, docData) {
    try {
        const { data, error } = await supabase
            .from('general_documents')
            .update(toSnakeCase(docData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedDoc = toCamelCase(data[0]);
        const index = db.generalDocuments.findIndex(d => d.id === id);
        if (index !== -1) {
            db.generalDocuments[index] = updatedDoc;
        }
        return updatedDoc;
    } catch (error) {
        handleSupabaseError(error, 'updating general document');
        return null;
    }
}

export async function deleteGeneralDocument(id) {
    try {
        const { error } = await supabase
            .from('general_documents')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.generalDocuments = db.generalDocuments.filter(d => d.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting general document');
        return false;
    }
}

// Notifications operations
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

export async function updateNotification(id, notificationData) {
    try {
        const { data, error } = await supabase
            .from('notifications')
            .update(toSnakeCase(notificationData))
            .eq('id', id)
            .select();
        
        if (error) throw error;
        
        const updatedNotification = toCamelCase(data[0]);
        const index = db.notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            db.notifications[index] = updatedNotification;
        }
        return updatedNotification;
    } catch (error) {
        handleSupabaseError(error, 'updating notification');
        return null;
    }
}

export async function deleteNotification(id) {
    try {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        db.notifications = db.notifications.filter(n => n.id !== id);
        return true;
    } catch (error) {
        handleSupabaseError(error, 'deleting notification');
        return false;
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
