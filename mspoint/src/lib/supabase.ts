import { createClient } from '@supabase/supabase-js';

// Replace these with your actual Supabase project URL and anon key
// Get them from: https://supabase.com/dashboard -> Project Settings -> API
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://uwjkbqvcnhiwqmlxnvyi.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_H7TmK5UiGT-xvbccdiT97w_ju1AcC4D';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export type SupabaseFile = {
  id: string;
  name: string;
  metadata: {
    size: number;
    mimetype: string;
    lastModified?: string;
  };
  created_at: string;
  updated_at: string;
};
