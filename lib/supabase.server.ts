import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'test_service_role_key';

export const supabaseServer = createClient(url, serviceRoleKey, {
  auth: { persistSession: false }
});
