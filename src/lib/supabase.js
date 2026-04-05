import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Convert DB snake_case keys → app camelCase
// Special case: credit_limit (DB) → limit (app)
export function toCamel(obj) {
  if (!obj || typeof obj !== 'object') return obj
  const result = {}
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'credit_limit') {
      result['limit'] = v
    } else {
      result[k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = v
    }
  }
  return result
}

// Convert app camelCase keys → DB snake_case
// Special case: limit (app) → credit_limit (DB)
export function toSnake(obj) {
  if (!obj || typeof obj !== 'object') return obj
  const result = {}
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'limit') {
      result['credit_limit'] = v
    } else {
      result[k.replace(/([A-Z])/g, '_$1').toLowerCase()] = v
    }
  }
  return result
}
