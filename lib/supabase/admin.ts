import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { makeResilientSupabaseClient } from './resilient';

export const createClient = () => {
  const rawClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder',
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
  return makeResilientSupabaseClient(rawClient);
};
