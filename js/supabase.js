import { createClient } from '@supabase/supabase-js'

// Get environment variables with fallbacks for development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || 'https://ghescvyqlnhfiniarphn.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdoZXNjdnlxbG5oZmluaWFycGhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzMjY2ODksImV4cCI6MjA2OTkwMjY4OX0.nvawq0UKDVSsO_xdbpSkU-yTRlpmdNixZHHK_9kUx20'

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
