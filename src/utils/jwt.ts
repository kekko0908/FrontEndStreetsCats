// Decodifica base64url "safe", senza librerie
export function decodeJwt<T = unknown>(token: string): T | null {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string, skewSec = 30): boolean {
  const payload = decodeJwt<{ exp?: number }>(token);
  if (!payload?.exp) return true; // token malformato => trattalo come scaduto
  const nowSec = Math.floor(Date.now() / 1000);
  return payload.exp <= (nowSec + skewSec);
}

export function msUntilExpiry(token: string, skewSec = 5): number {
  const payload = decodeJwt<{ exp?: number }>(token);
  if (!payload?.exp) return 0;
  const ms = payload.exp * 1000 - Date.now() - skewSec * 1000;
  return Math.max(0, ms);
}
