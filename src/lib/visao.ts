import { requireSessao, type Sessao } from './auth';
import { carregarDados } from './dados';
import type { Dataset } from './pitd';

export type Visao = Dataset & { sessao: Sessao };

/**
 * Dados que a sessão pode consultar:
 * - visualizadores veem todos os objetivos e docentes;
 * - docentes veem apenas os objetivos associados ao seu registo.
 */
export async function carregarVisao(): Promise<Visao> {
  const sessao = await requireSessao();
  const dados = await carregarDados();

  if (sessao.papel === 'VISUALIZADOR') return { ...dados, sessao };

  const objetivos = dados.objetivos.filter((o) => o.docenteChave === sessao.docenteChave);
  const docentes = dados.docentes.filter((d) => d.chave === sessao.docenteChave);

  return { ...dados, objetivos, docentes, sessao };
}
