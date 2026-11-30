import { normalizar } from './format';
import {
  metaEstado,
  preenchimentoEstado,
  type MetaEstado,
  type PreenchimentoEstado,
} from './status';

export type Objetivo = {
  id: string;
  idOriginal: string;
  docente: string;
  docenteChave: string;
  escola: string;
  dimensao: string;
  numero: string;
  categoria: string;
  objetivo: string;
  indicadores: string;
  observacoes: string;
  preenchido: string;
  fonte: string;
  notaDea: string;
  metaQuantificada: string;
  indicadorDea: string;
  meta: string;
  origemMeta: string;
  realizado: string;
  cumprido: string;
};

export type Docente = { nome: string; chave: string; escola: string };
export type Dimensao = { nome: string; chave: string };

export type Meta = {
  fonte: string;
  folha: string;
  importadoEm: string;
  total: number;
  docentes: number;
  dimensoes: number;
};

export type Dataset = {
  meta: Meta;
  dimensoes: Dimensao[];
  docentes: Docente[];
  objetivos: Objetivo[];
};

export function escolasDe(base: Objetivo[]): string[] {
  return [...new Set(base.map((o) => o.escola))].sort((a, b) => a.localeCompare(b, 'pt'));
}

/** Rótulo curto para os separadores de dimensão da lista de objetivos. */
export function nomeCurtoDimensao(nome: string): string {
  const letra = nome.charAt(0);
  const curtos: Record<string, string> = {
    A: 'Ensino-Aprendizagem',
    B: 'Investigação',
    C: 'Comunidade',
    D: 'Compromisso',
  };
  return `${letra}) ${curtos[letra] ?? nome}`;
}

// ---------------------------------------------------------------------------
// Filtros (mantidos no URL, como no resto da plataforma)
// ---------------------------------------------------------------------------

export type RawParams = Record<string, string | string[] | undefined>;

export type Filtros = {
  q: string;
  dimensao: string;
  docente: string;
  escola: string;
  preenchido: string;
  meta: string;
  nota: string;
};

export function um(sp: RawParams, chave: string): string {
  const valor = sp[chave];
  return (Array.isArray(valor) ? valor[0] : valor)?.trim() ?? '';
}

export function parseFiltros(sp: RawParams): Filtros {
  return {
    q: um(sp, 'q'),
    dimensao: um(sp, 'dimensao'),
    docente: um(sp, 'docente'),
    escola: um(sp, 'escola'),
    preenchido: um(sp, 'preenchido'),
    meta: um(sp, 'meta'),
    nota: um(sp, 'nota'),
  };
}

function correspondeMeta(o: Objetivo, filtro: string): boolean {
  if (!filtro) return true;
  const estado = metaEstado(o.metaQuantificada, o.meta);
  return estado === (filtro as MetaEstado);
}

export function filtrarObjetivos(filtros: Filtros, base: Objetivo[], dimensoes: Dimensao[]): Objetivo[] {
  const termo = normalizar(filtros.q);
  return base.filter((o) => {
    if (filtros.dimensao) {
      const dimensao = dimensoes.find((d) => d.chave === filtros.dimensao);
      if (!dimensao || o.dimensao !== dimensao.nome) return false;
    }
    if (filtros.docente && o.docenteChave !== filtros.docente) return false;
    if (filtros.escola && o.escola !== filtros.escola) return false;
    if (filtros.preenchido && preenchimentoEstado(o.preenchido) !== filtros.preenchido) return false;
    if (!correspondeMeta(o, filtros.meta)) return false;
    if (filtros.nota === 'COM' && !o.notaDea) return false;
    if (filtros.nota === 'SEM' && o.notaDea) return false;
    if (termo) {
      const alvo = normalizar(
        [o.categoria, o.objetivo, o.indicadores, o.meta, o.indicadorDea, o.observacoes, o.docente].join(' '),
      );
      if (!alvo.includes(termo)) return false;
    }
    return true;
  });
}

// ---------------------------------------------------------------------------
// Agregações
// ---------------------------------------------------------------------------

export type Resumo = {
  total: number;
  preenchidos: number;
  porPreencher: number;
  na: number;
  notas: number;
  comMeta: number;
  metasQuantificadas: number;
  metasNaoQuantificadas: number;
  semMeta: number;
  cobertura: number;
  coberturaMeta: number;
};

export function resumo(base: Objetivo[]): Resumo {
  const total = base.length;
  const preenchidos = base.filter((o) => preenchimentoEstado(o.preenchido) === 'PREENCHIDO').length;
  const metaPorObjetivo = base.map((o) => metaEstado(o.metaQuantificada, o.meta));
  const metasQuantificadas = metaPorObjetivo.filter((m) => m === 'QUANTIFICADA').length;
  const metasNaoQuantificadas = metaPorObjetivo.filter((m) => m === 'NAO_QUANTIFICADA').length;
  const semMeta = metaPorObjetivo.filter((m) => m === 'SEM_META').length;
  return {
    total,
    preenchidos,
    porPreencher: base.filter((o) => preenchimentoEstado(o.preenchido) === 'POR_PREENCHER').length,
    na: base.filter((o) => preenchimentoEstado(o.preenchido) === 'NA').length,
    notas: base.filter((o) => preenchimentoEstado(o.preenchido) === 'NOTA').length,
    comMeta: metasQuantificadas + metasNaoQuantificadas,
    metasQuantificadas,
    metasNaoQuantificadas,
    semMeta,
    cobertura: total ? Math.round((preenchidos / total) * 1000) / 10 : 0,
    coberturaMeta: total ? Math.round((metasQuantificadas / total) * 1000) / 10 : 0,
  };
}

export type Grupo = {
  chave: string;
  nome: string;
  total: number;
  preenchidos: number;
  porPreencher: number;
  na: number;
  notas: number;
  metasQuantificadas: number;
  cobertura: number;
  coberturaMeta: number;
};

function agrupar(base: Objetivo[], chaveDe: (o: Objetivo) => string, nomeDe: (o: Objetivo) => string): Grupo[] {
  const mapa = new Map<string, Objetivo[]>();
  for (const o of base) {
    const chave = chaveDe(o);
    mapa.set(chave, [...(mapa.get(chave) ?? []), o]);
  }
  return [...mapa.entries()]
    .map(([chave, lista]) => {
      const r = resumo(lista);
      return {
        chave,
        nome: nomeDe(lista[0]),
        total: r.total,
        preenchidos: r.preenchidos,
        porPreencher: r.porPreencher,
        na: r.na,
        notas: r.notas,
        metasQuantificadas: r.metasQuantificadas,
        cobertura: r.cobertura,
        coberturaMeta: r.coberturaMeta,
      };
    })
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
}

export function porDimensao(base: Objetivo[], dimensoes: Dimensao[]): Grupo[] {
  return dimensoes
    .map((dimensao) => {
      const lista = base.filter((o) => o.dimensao === dimensao.nome);
      const r = resumo(lista);
      return {
        chave: dimensao.chave,
        nome: dimensao.nome,
        total: r.total,
        preenchidos: r.preenchidos,
        porPreencher: r.porPreencher,
        na: r.na,
        notas: r.notas,
        metasQuantificadas: r.metasQuantificadas,
        cobertura: r.cobertura,
        coberturaMeta: r.coberturaMeta,
      };
    })
    .filter((g) => g.total > 0);
}

export function porDocente(base: Objetivo[]): Grupo[] {
  // A lista de docentes é alfabética: ninguém fica destacado por ter mais
  // objetivos. Quem quiser outra ordem usa os controlos da página.
  return agrupar(
    base,
    (o) => o.docenteChave,
    (o) => o.docente,
  ).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
}

export function porEscola(base: Objetivo[]): Grupo[] {
  return agrupar(
    base,
    (o) => o.escola,
    (o) => o.escola,
  );
}

export function categoriasDe(base: Objetivo[]): { nome: string; total: number }[] {
  const mapa = new Map<string, number>();
  for (const o of base) {
    if (!o.categoria) continue;
    mapa.set(o.categoria, (mapa.get(o.categoria) ?? 0) + 1);
  }
  return [...mapa.entries()]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
}

export function origensDe(base: Objetivo[]): { nome: string; total: number }[] {
  const mapa = new Map<string, number>();
  for (const o of base) {
    if (!o.origemMeta) continue;
    mapa.set(o.origemMeta, (mapa.get(o.origemMeta) ?? 0) + 1);
  }
  return [...mapa.entries()]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
}

export function notasDea(base: Objetivo[]): { nome: string; total: number }[] {
  const mapa = new Map<string, number>();
  for (const o of base) {
    if (!o.notaDea) continue;
    mapa.set(o.notaDea, (mapa.get(o.notaDea) ?? 0) + 1);
  }
  return [...mapa.entries()]
    .map(([nome, total]) => ({ nome, total }))
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
}

// ---------------------------------------------------------------------------
// Acessos singulares
// ---------------------------------------------------------------------------

export function obterObjetivo(base: Objetivo[], id: string): Objetivo | undefined {
  return base.find((o) => o.id === id);
}

export function obterDocente(docentes: Docente[], chave: string): Docente | undefined {
  return docentes.find((d) => d.chave === chave);
}

export function objetivoAnterior(base: Objetivo[], id: string): Objetivo | undefined {
  const indice = base.findIndex((o) => o.id === id);
  return indice > 0 ? base[indice - 1] : undefined;
}

export function objetivoSeguinte(base: Objetivo[], id: string): Objetivo | undefined {
  const indice = base.findIndex((o) => o.id === id);
  return indice >= 0 && indice < base.length - 1 ? base[indice + 1] : undefined;
}

export type { PreenchimentoEstado };
