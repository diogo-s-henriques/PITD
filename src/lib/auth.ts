import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createHash, randomBytes } from 'node:crypto';
import { obterSql } from './neon';

/**
 * Sessões e autenticação Google.
 * - O login é feito exclusivamente por Google Sign-In (ver /api/auth/google).
 * - A sessão é um token aleatório no cookie httpOnly; a BD guarda só o SHA-256.
 * - O logout revoga a sessão no servidor.
 */
export const SESSION_COOKIE = 'pitd_sessao';
const DURACAO_DIAS = 7;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export type Papel = 'DOCENTE' | 'VISUALIZADOR';

export type Sessao = {
  email: string;
  nome: string;
  papel: Papel;
  docenteChave: string | null;
  escola: string | null;
};

/** Os visualizadores consultam todos os processos; os docentes só o seu. */
export function veTodosOsProcessos(sessao: Sessao): boolean {
  return sessao.papel === 'VISUALIZADOR';
}

export function opcoesCookieSessao() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURACAO_DIAS * 86400,
  };
}

export async function criarSessao(email: string): Promise<{ token: string }> {
  const token = randomBytes(32).toString('base64url');
  const expiraEm = new Date(Date.now() + DURACAO_DIAS * 86400000);
  const sql = obterSql();
  await sql`insert into pitd_sessoes (token_hash, email, expira_em)
    values (${hashToken(token)}, ${email.trim().toLowerCase()}, ${expiraEm})`;
  // Limpeza oportunista de sessões expiradas (sem bloquear o login).
  sql`delete from pitd_sessoes where expira_em < now()`.catch(() => undefined);
  return { token };
}

export async function terminarSessao(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await obterSql()`delete from pitd_sessoes where token_hash = ${hashToken(token)}`;
  }
  store.delete(SESSION_COOKIE);
}

export const getSessao = cache(async (): Promise<Sessao | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const sql = obterSql();
  const linhas = (await sql`
    select u.email, u.nome, u.papel, u.docente_chave, d.escola
    from pitd_sessoes s
    join pitd_utilizadores u on u.email = s.email
    left join pitd_docentes d on d.chave = u.docente_chave
    where s.token_hash = ${hashToken(token)}
      and s.expira_em > now()
      and u.ativo
    limit 1`) as Record<string, unknown>[];

  const linha = linhas[0];
  if (!linha) return null;

  return {
    email: String(linha.email),
    nome: String(linha.nome),
    papel: linha.papel === 'VISUALIZADOR' ? 'VISUALIZADOR' : 'DOCENTE',
    docenteChave: linha.docente_chave ? String(linha.docente_chave) : null,
    escola: linha.escola ? String(linha.escola) : null,
  };
});

export async function requireSessao(): Promise<Sessao> {
  const sessao = await getSessao();
  if (!sessao) redirect('/entrar');
  return sessao;
}
