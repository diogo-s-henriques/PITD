import { neon } from '@neondatabase/serverless';

/** O driver HTTP não suporta `channel_binding`; removemos esse parâmetro. */
function urlLimpa(ligacao: string): string {
  return ligacao
    .replace(/([?&])channel_binding=[^&]*/g, '$1')
    .replace(/[?&]+$/, '');
}

let cliente: ReturnType<typeof neon> | null = null;

/**
 * Cliente SQL partilhado. Lança um erro explícito quando a aplicação é
 * executada sem `DATABASE_URL`, em vez de falhar mais tarde numa página.
 */
export function obterSql(): ReturnType<typeof neon> {
  const ligacao = process.env.DATABASE_URL;
  if (!ligacao) {
    throw new Error(
      'DATABASE_URL não está configurada. Define-a em .env.local (desenvolvimento) ou nas variáveis do projeto (Vercel).',
    );
  }
  if (!cliente) cliente = neon(urlLimpa(ligacao));
  return cliente;
}
