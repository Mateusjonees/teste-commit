import { createClient } from '@supabase/supabase-js'

// Hardcoded values for development - REPLACE IN PRODUCTION
const supabaseUrl = 'https://ghescvyqlnhfiniarphn.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdoZXNjdnlxbG5oZmluaWFycGhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMjY2ODksImV4cCI6MjA2OTkwMjY4OX0.nvawq0UKDVSsO_xdbpSkU-yTRlpmdNixZHHK_9kUx20'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper function to handle Supabase errors
export function handleSupabaseError(error, operation) {
    console.error(`Supabase error during ${operation}:`, error)
    throw new Error(`Database operation failed: ${operation}`)
}

// Campo obrigatórios para cada tabela
export const REQUIRED_FIELDS = {
    clients: ['name', 'created_by', 'type'],
    users: ['username', 'password', 'name', 'role']
};

// Helper function to convert camelCase to snake_case for database operations
export function toSnakeCase(obj) {
    console.log('toSnakeCase input:', obj); // Debug input

    if (Array.isArray(obj)) {
        return obj.map(item => toSnakeCase(item));
    }
    
    if (obj === null || typeof obj !== 'object' || obj instanceof Date) {
        return obj;
    }

    const result = {};
    for (const [key, value] of Object.entries(obj)) {
        console.log('Processing key:', key, 'with value:', value); // Debug cada campo

        // Tratamento especial para campos específicos
        if (key === 'createdBy') {
            console.log('Converting createdBy to created_by'); // Debug conversão especial
            result['created_by'] = value;
            continue;
        }
        if (key === 'createdAt') {
            result['created_at'] = value;
            continue;
        }
        if (key === 'updatedAt') {
            result['updated_at'] = value;
            continue;
        }

        // Conversão padrão para outros campos
        const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        result[snakeKey] = toSnakeCase(value);
    }

    console.log('toSnakeCase output:', result); // Debug output
    return result;
}

// Helper function to validate required fields
export function validateRequiredFields(table, data) {
    const requiredFields = REQUIRED_FIELDS[table];
    if (!requiredFields) {
        return { isValid: true };
    }

    const missingFields = requiredFields.filter(field => {
        const camelField = field.replace(/_([a-z])/g, g => g[1].toUpperCase());
        return !data[camelField] && !data[field];
    });

    return {
        isValid: missingFields.length === 0,
        missingFields
    };
}

// Helper function to convert snake_case to camelCase for frontend operations
export function toCamelCase(obj) {
    if (Array.isArray(obj)) {
        return obj.map(item => toCamelCase(item))
    } else if (obj !== null && typeof obj === 'object') {
        const result = {}
        for (const [key, value] of Object.entries(obj)) {
            const camelKey = key.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
            result[camelKey] = toCamelCase(value)
        }
        return result
    }
    return obj
}
