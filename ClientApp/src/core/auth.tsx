import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, hasAnyRole } from './api';
import type { Me } from './models';

const ANONYMOUS: Me = { authenticated: false, id: 0, email: '', name: null, surName: null, groups: [], roles: [] };

interface AuthValue {
  me: Me;
  // Rilegge dal server chi e' l'utente collegato
  load: () => Promise<Me>;
  // Vero se l'utente ha almeno uno dei privilegi indicati
  hasAny: (...roles: string[]) => boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

// L'utente collegato e i suoi privilegi. Servono solo a decidere cosa mostrare:
// i controlli veri li fa il server a ogni chiamata.
export function AuthProvider({ children }: { children: ReactNode }) {
  // null finche' il server non ha risposto la prima volta
  const [me, setMe] = useState<Me | null>(null);

  // La stessa chiamata consegna il token anti-CSRF, che cambia con l'utente:
  // per questo va ripetuta dopo l'accesso e dopo l'uscita.
  const load = useCallback(async () => {
    let current = ANONYMOUS;
    try {
      current = await api.me();
    } catch {
      // server non raggiungibile: nessun utente collegato
    }
    setMe(current);
    return current;
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const value = useMemo<AuthValue | null>(() => {
    if (me === null) {
      return null;
    }
    return {
      me,
      load,
      hasAny: (...roles) => hasAnyRole(me.roles, roles),
      login: async (email, password, rememberMe) => {
        await api.login(email, password, rememberMe);
        await load();
      },
      logout: async () => {
        await api.logout();
        await load();
      },
    };
  }, [me, load]);

  // Prima di mostrare qualcosa si aspetta di sapere chi e' l'utente collegato
  if (value === null) {
    return null;
  }
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error('useAuth va usato dentro AuthProvider');
  }
  return value;
}
