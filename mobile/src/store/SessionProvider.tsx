import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
interface SessionContextValue { session: Session | null; loading: boolean }
const SessionContext = createContext<SessionContextValue>({ session: null, loading: true });
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => { if (mounted) { setSession(data.session); setLoading(false); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => { setSession(current); setLoading(false); });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);
  return <SessionContext.Provider value={{ session, loading }}>{children}</SessionContext.Provider>;
}
export function useSession() { return useContext(SessionContext); }
