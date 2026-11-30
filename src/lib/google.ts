export const GOOGLE_STATE_COOKIE = 'pitd_google_state';
export const GOOGLE_VERIFIER_COOKIE = 'pitd_google_verifier';
const GOOGLE_COOKIE_MAX_AGE = 600;

export type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  allowedDomain: string;
};

/**
 * Lê as credenciais do OAuth 2.0 a partir do ambiente. Sem Client ID e
 * Client Secret a aplicação mostra uma mensagem de configuração em vez de
 * iniciar um fluxo que falharia na Google.
 */
export function googleConfig(request: Request): GoogleConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  const allowedDomain = (process.env.GOOGLE_ALLOWED_DOMAIN?.trim() || 'iseclisboa.pt')
    .toLowerCase()
    .replace(/^@/, '');
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    new URL('/api/auth/google/callback', request.url).toString();

  return { clientId, clientSecret, redirectUri, allowedDomain };
}

export function opcoesCookieGoogle() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: GOOGLE_COOKIE_MAX_AGE,
  };
}
