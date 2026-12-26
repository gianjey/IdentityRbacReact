import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Forbidden } from '../pages/simple';
import { useAuth } from './auth';

// Pagina riservata a chi ha fatto l'accesso e, se "roles" e' indicato, ha almeno uno di quei privilegi.
// Evita di mostrare pagine inutilizzabili; i dati restano protetti dal server.
export function Protected({ roles, children }: { roles?: string[]; children: ReactNode }) {
  const auth = useAuth();
  const location = useLocation();
  const [checkedKey, setCheckedKey] = useState<string | null>(null);
  const { load } = auth;

  // I privilegi possono essere cambiati da un amministratore: si rileggono a ogni cambio di pagina
  useEffect(() => {
    let alive = true;
    void load().then(() => {
      if (alive) {
        setCheckedKey(location.key);
      }
    });
    return () => {
      alive = false;
    };
  }, [load, location.key]);

  if (checkedKey !== location.key) {
    return null;
  }
  if (!auth.me.authenticated) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/account/login?returnUrl=${returnUrl}`} replace />;
  }
  if (roles && !auth.hasAny(...roles)) {
    return <Forbidden />;
  }
  return children;
}
