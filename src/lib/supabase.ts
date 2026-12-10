import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

let client: SupabaseClient<Database> | undefined

function getJwtRole(key: string): string | null {
  const payload = key.split('.')[1]
  if (!payload) return null

  try {
    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = normalizedPayload.padEnd(
      normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
      '=',
    )
    const decoded = JSON.parse(atob(paddedPayload)) as { role?: unknown }
    return typeof decoded.role === 'string' ? decoded.role : null
  } catch {
    return null
  }
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) return client

  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !publishableKey) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(url)
  } catch {
    throw new Error('VITE_SUPABASE_URL must be a valid URL.')
  }

  if (
    !['https:', 'http:'].includes(parsedUrl.protocol) ||
    (parsedUrl.protocol === 'http:' &&
      parsedUrl.hostname !== 'localhost' &&
      parsedUrl.hostname !== '127.0.0.1')
  ) {
    throw new Error('VITE_SUPABASE_URL must use HTTPS (except for localhost).')
  }

  if (/^(sb_secret_|service_role)/i.test(publishableKey) ||
      getJwtRole(publishableKey) === 'service_role') {
    throw new Error(
      'Do not use a Supabase secret or service-role key in the frontend. Use a publishable key.',
    )
  }
  if (
    !publishableKey.startsWith('sb_publishable_') &&
    getJwtRole(publishableKey) !== 'anon'
  ) {
    throw new Error(
      'VITE_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable key or legacy anon key.',
    )
  }

  client = createClient<Database>(url, publishableKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  })

  return client
}

