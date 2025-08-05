import { createClient } from '@supabase/supabase-js'

// Get environment variables
const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper function to handle Supabase errors
export function handleSupabaseError(error, operation) {
    console.error(`Supabase error during ${operation}:`, error)
    throw new Error(`Database operation failed: ${operation}`)
}

// Helper function to convert camelCase to snake_case for database operations
export function toSnakeCase(obj) {
    if (Array.isArray(obj)) {
        return obj.map(item => toSnakeCase(item))
    } else if (obj !== null && typeof obj === 'object') {
        const result = {}
        for (const [key, value] of Object.entries(obj)) {
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
            result[snakeKey] = toSnakeCase(value)
        }
        return result
    }
    return obj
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
