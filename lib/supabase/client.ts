import { createBrowserClient } from '@supabase/ssr';
import { makeResilientSupabaseClient } from './resilient';

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("❌ SUPABASE ENV VARS MISSING! Please restart 'npm run dev' and check your .env.local file.");
  }

  const rawClient = createBrowserClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseKey || 'placeholder');
  return makeResilientSupabaseClient(rawClient);
};
