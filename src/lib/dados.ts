import { unstable_cache } from 'next/cache';
import { neon } from '@neondatabase/serverless';
import type { Dataset, Docente, Dimensao, Objetivo } from './pitd';

type Linha = Record<string, unknown>;

const texto = (valor: unknown) => (valor == null ? '' : String(valor));

/** O driver HTTP não suporta `channel_binding`; removemos esse parâmetro. */
function urlLimpa(ligacao: string): string {
  return ligacao
    .replace(/([?&])channel_binding=[^&]*/g, '$1')
    .replace(/[?&]+$/, '');
}

async function lerDados(): Promise<Dataset> {
  const ligacao = process.env.DATABASE_URL;
  if (!ligacao) {
    throw new Error(
      'DATABASE_URL não está configurada. Define-a em .env.local (desenvolvimento) ou nas variáveis do projeto (Vercel).',
    );
  }

  const sql = neon(urlLimpa(ligacao));

  const [linhasDimensoes, linhasDocentes, linhasObjetivos, linhasMeta] = await Promise.all([
    sql`select chave, nome from pitd_dimensoes order by ordem`,
    sql`select chave, nome, escola from pitd_docentes order by ordem`,
    sql`select * from pitd_objetivos order by ordem`,
    sql`select fonte, folha, importado_em from pitd_meta where id = 1`,
  ]);

  const dimensoes: Dimensao[] = (linhasDimensoes as Linha[]).map((d) => ({
    chave: texto(d.chave),
    nome: texto(d.nome),
  }));

  const docentes: Docente[] = (linhasDocentes as Linha[]).map((d) => ({
    chave: texto(d.chave),
    nome: texto(d.nome),
    escola: texto(d.escola),
  }));

  const objetivos: Objetivo[] = (linhasObjetivos as Linha[]).map((o) => ({
    id: texto(o.id),
    idOriginal: texto(o.id_original),
    docente: texto(o.docente),
    docenteChave: texto(o.docente_chave),
    escola: texto(o.escola),
    dimensao: texto(o.dimensao),
    numero: texto(o.numero),
    categoria: texto(o.categoria),
    objetivo: texto(o.objetivo),
    indicadores: texto(o.indicadores),
    observacoes: texto(o.observacoes),
    preenchido: texto(o.preenchido),
    fonte: texto(o.fonte),
    notaDea: texto(o.nota_dea),
    metaQuantificada: texto(o.meta_quantificada),
    indicadorDea: texto(o.indicador_dea),
    meta: texto(o.meta),
    origemMeta: texto(o.origem_meta),
    realizado: texto(o.realizado),
    cumprido: texto(o.cumprido),
  }));

  const meta = (linhasMeta as Linha[])[0] ?? {};

  return {
    meta: {
      fonte: texto(meta.fonte) || 'Objetivos PITD.xlsx',
      folha: texto(meta.folha) || 'Objetivos',
      importadoEm:
        meta.importado_em instanceof Date
          ? meta.importado_em.toISOString()
          : texto(meta.importado_em),
      total: objetivos.length,
      docentes: docentes.length,
      dimensoes: dimensoes.length,
    },
    dimensoes,
    docentes,
    objetivos,
  };
}

/** Dataset completo, servido a partir do Neon e revalidado a cada 5 minutos. */
export const carregarDados = unstable_cache(lerDados, ['pitd-dataset'], {
  revalidate: 300,
  tags: ['pitd'],
});
