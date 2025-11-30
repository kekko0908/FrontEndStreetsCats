// src/routes/ProtectedRoute.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';

type JwtPayload = { exp?: number };

// --- Utils: decode base64url + stato token ---
function parseJwtPayload(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(b64)
        .split('')
        .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

/** Ritorna lo stato del token: 'valid' | 'expired' | 'invalid' | 'missing' */
function getTokenStatus(): 'valid' | 'expired' | 'invalid' | 'missing' {
  if (typeof window === 'undefined') return 'missing';
  const token = localStorage.getItem('streetcats_token');
  if (!token) return 'missing';
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return 'invalid';
  return Date.now() < payload.exp * 1000 ? 'valid' : 'expired';
}

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const toastShownRef = useRef(false);

  const tokenStatus = getTokenStatus();
  const authed = !!user && tokenStatus === 'valid';

  // Mostra il toast corretto UNA sola volta quando sappiamo lo stato
  useEffect(() => {
    if (isLoading || toastShownRef.current) return;

    if (!user) {
      toast.error('Non sei autenticato! Effettua il login per continuare.');
      toastShownRef.current = true;
      return;
    }

    if (tokenStatus === 'expired' || tokenStatus === 'invalid') {
      toast.error('Sessione scaduta. Per favore accedi di nuovo.');
      toastShownRef.current = true;
    }
  }, [isLoading, user, tokenStatus]);

  // Evita falsi negativi durante il bootstrap dell'AuthProvider
  if (isLoading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Caricamento sessione…
      </div>
    );
  }

  if (!authed) {
    // reason diverso in base al caso
    const reason =
      !user ? 'unauthenticated' : tokenStatus === 'expired' ? 'expired' : 'invalid';
    return (
      <Navigate
        to="/login"
        replace
        state={{ reason, from: location.pathname || '/' }}
      />
    );
  }

  return <Outlet />;
}
