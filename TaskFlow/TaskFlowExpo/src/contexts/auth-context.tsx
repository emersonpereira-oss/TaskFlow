import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { getFirebaseAuth } from '@/services/firebase';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    // Load Firebase Auth only on the client. Expo Router may also evaluate
    // route modules on the server, where browser globals are unavailable.
    (async () => {
      try {
        const [{ onAuthStateChanged }, auth] = await Promise.all([
          import('firebase/auth'),
          getFirebaseAuth(),
        ]);
        if (!mounted) return;
        unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          if (!mounted) return;
          setUser(currentUser);
          setLoading(false);
        });
      } catch (error) {
        console.error('Falha ao inicializar Firebase Auth:', error);
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo(() => ({ user, loading }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return context;
}
