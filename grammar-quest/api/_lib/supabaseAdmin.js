import { createClient } from '@supabase/supabase-js';

export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'rekhaganesh2008@gmail.com').toLowerCase();

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('Server Supabase configuration missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function extractBearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

export async function requireAuthenticatedUser(req) {
  const token = extractBearerToken(req);
  if (!token) {
    return { user: null, error: 'Missing Authorization Bearer token', status: 401 };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return { user: null, error: 'Invalid or expired session token', status: 401 };
  }

  return { user: data.user, supabase, error: null, status: 200 };
}

/**
 * Strict backend admin authorization:
 * Checks public.admin_users table (role verification) AND enforces the configured admin email.
 * Never trusts client-side claims or UI state.
 */
export async function requireAdminUser(req) {
  const auth = await requireAuthenticatedUser(req);
  if (auth.error) return auth;

  const { user, supabase } = auth;
  const email = (user.email || '').toLowerCase();

  const { data: adminRow, error } = await supabase
    .from('admin_users')
    .select('id, email, role, is_active, user_id')
    .eq('email', email)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !adminRow || adminRow.role !== 'admin' || email !== ADMIN_EMAIL) {
    return {
      user: null,
      supabase: null,
      error: 'Forbidden: Administrator database role required.',
      status: 403,
    };
  }

  // Ensure user_id is linked on first verified admin access
  if (!adminRow.user_id) {
    await supabase.from('admin_users').update({ user_id: user.id }).eq('id', adminRow.id);
  }

  return { user, supabase, adminRow, error: null, status: 200 };
}
