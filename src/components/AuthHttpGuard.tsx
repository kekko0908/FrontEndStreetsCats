import { useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function AuthHttpGuard() {
  const { logout } = useAuth();
  const loggingOutRef = useRef(false); // evita loop multipli

  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const res = await originalFetch(input, init);

      if (res.status === 401 && !loggingOutRef.current) {
        loggingOutRef.current = true;

        // 🔒 pulizia SINCRONA prima del redirect
        try {
          localStorage.removeItem('streetcats_token');
          localStorage.removeItem('streetcats_user');
          sessionStorage.clear();
        } catch {//xx 
            }

        // se il tuo logout fa anche altre cose (state, navigate), ok:
        try { logout(); } catch { // xx
            }

        // fallback hard, nel caso logout non rediriga subito
        if (!/\/login/.test(window.location.pathname)) {
          window.location.replace('/login?reason=expired');
        }
      }

      return res;
    };
    return () => { window.fetch = originalFetch; };
  }, [logout]);

  return null;
}
