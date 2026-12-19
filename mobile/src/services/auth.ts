import { supabase } from '../../lib/supabase';
export const authService = {
  signIn: (email: string, password: string) => supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }),
  signUp: (email: string, password: string) => supabase.auth.signUp({ email: email.trim().toLowerCase(), password }),
  signOut: () => supabase.auth.signOut(),
  getSession: () => supabase.auth.getSession(),
};
