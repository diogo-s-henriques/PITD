import { NextRequest, NextResponse } from 'next/server';
import { criarSessao, SESSION_COOKIE, opcoesCookieSessao } from '@/lib/auth';
import { obterSql } from '@/lib/neon';
import {
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
  googleConfig,
} from '@/lib/google';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type GoogleClaims = {
  aud?: string | string[];
  iss?: string;
  email?: string;
  email_verified?: boolean | string;
  hd?: string;
  sub?: string;
  name?: string;
};

function falha(request: NextRequest, codigo: string) {
  const response = NextResponse.redirect(new URL(`/entrar?erro=${codigo}`, request.url));
  response.cookies.delete(GOOGLE_STATE_COOKIE);
  response.cookies.delete(GOOGLE_VERIFIER_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const config = googleConfig(request);
  if (!config) return falha(request, 'config');

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const stateGuardado = request.cookies.get(GOOGLE_STATE_COOKIE)?.value;
  const verifier = request.cookies.get(GOOGLE_VERIFIER_COOKIE)?.value;

  if (!code || !state || !stateGuardado || state !== stateGuardado || !verifier) {
    return falha(request, 'state');
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: config.redirectUri,
      }),
      cache: 'no-store',
    });
    if (!tokenRes.ok) return falha(request, 'google');

    const tokens = (await tokenRes.json()) as { id_token?: string };
    if (!tokens.id_token) return falha(request, 'google');

    // O tokeninfo valida a assinatura, a audiência e a validade do ID token
    // junto da Google; não confiamos no conteúdo do token sem esta verificação.
    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokens.id_token)}`,
      { cache: 'no-store' },
    );
    if (!infoRes.ok) return falha(request, 'google');
    const info = (await infoRes.json()) as GoogleClaims;

    const aud = Array.isArray(info.aud) ? info.aud[0] : info.aud;
    const issuer = info.iss;
    const emailVerificado = info.email_verified === true || info.email_verified === 'true';
    if (
      aud !== config.clientId ||
      (issuer !== 'accounts.google.com' && issuer !== 'https://accounts.google.com') ||
      !emailVerificado
    ) {
      return falha(request, 'google');
    }

    const email = info.email?.trim().toLowerCase();
    if (!email) return falha(request, 'email');
    if (!email.endsWith(`@${config.allowedDomain}`)) return falha(request, 'dominio');
    if (info.hd && info.hd.toLowerCase() !== config.allowedDomain) return falha(request, 'dominio');

    const sql = obterSql();
    const linhas = (await sql`
      select email, ativo from pitd_utilizadores where email = ${email} limit 1`) as {
      email: string;
      ativo: boolean;
    }[];

    const utilizador = linhas[0];
    if (!utilizador) return falha(request, 'nao-autorizado');
    if (!utilizador.ativo) return falha(request, 'inativo');

    const { token } = await criarSessao(email);

    const response = NextResponse.redirect(new URL('/painel', request.url));
    response.cookies.set(SESSION_COOKIE, token, opcoesCookieSessao());
    response.cookies.delete(GOOGLE_STATE_COOKIE);
    response.cookies.delete(GOOGLE_VERIFIER_COOKIE);
    return response;
  } catch (erro) {
    console.error('Falha na autenticação Google.', erro);
    return falha(request, 'google');
  }
}
