
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { onAuthStateChanged } from 'firebase/auth';
import { getFirebaseAuth } from '@/services/firebase';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let unsubscribe;

    try {
      const auth = getFirebaseAuth();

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

    return () => {
      mounted = false;

      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const value = useMemo(
    () => ({ user, loading }),
    [user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth deve ser usado dentro de AuthProvider.'
    );
  }

  return context;
}
