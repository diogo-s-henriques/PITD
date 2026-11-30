/** Vocabulário do PITD, tons visuais e derivações a partir das colunas do Excel. */

export const PREENCHIMENTO_ESTADOS = ['PREENCHIDO', 'POR_PREENCHER', 'NA', 'NOTA'] as const;
export type PreenchimentoEstado = (typeof PREENCHIMENTO_ESTADOS)[number];

export const PREENCHIMENTO_LABEL: Record<PreenchimentoEstado, string> = {
  PREENCHIDO: 'Preenchido',
  POR_PREENCHER: 'Por preencher',
  NA: 'N/A',
  NOTA: 'Nota',
};

export const PREENCHIMENTO_TONE: Record<PreenchimentoEstado, string> = {
  PREENCHIDO: 'aprovado',
  POR_PREENCHER: 'pendente',
  NA: 'neutro',
  NOTA: 'info',
};

/** Traduz a coluna «Preenchido» (Sim / Não / N/A / Nota). */
export function preenchimentoEstado(valor: string): PreenchimentoEstado {
  const normalizado = valor.trim().toLowerCase();
  if (normalizado === 'sim') return 'PREENCHIDO';
  if (normalizado === 'n/a') return 'NA';
  if (normalizado === 'nota') return 'NOTA';
  return 'POR_PREENCHER';
}

export const META_ESTADOS = ['QUANTIFICADA', 'NAO_QUANTIFICADA', 'SEM_META'] as const;
export type MetaEstado = (typeof META_ESTADOS)[number];

export const META_LABEL: Record<MetaEstado, string> = {
  QUANTIFICADA: 'Meta quantificada',
  NAO_QUANTIFICADA: 'Sem meta quantificada',
  SEM_META: 'Sem meta',
};

export const META_TONE: Record<MetaEstado, string> = {
  QUANTIFICADA: 'aprovado',
  NAO_QUANTIFICADA: 'pendente',
  SEM_META: 'neutro',
};

/** Traduz a coluna «Meta quantificada nos indicadores (estimativa DEA)». */
export function metaEstado(metaQuantificada: string, meta: string): MetaEstado {
  if (!meta) return 'SEM_META';
  return metaQuantificada.trim().toLowerCase() === 'sim' ? 'QUANTIFICADA' : 'NAO_QUANTIFICADA';
}

export const TONE_CLASSES: Record<string, string> = {
  neutro: 'border-estado-neutro-line bg-estado-neutro-bg text-estado-neutro',
  info: 'border-estado-info-line bg-estado-info-bg text-estado-info',
  pendente: 'border-estado-pendente-line bg-estado-pendente-bg text-estado-pendente',
  devolvido: 'border-estado-devolvido-line bg-estado-devolvido-bg text-estado-devolvido',
  aprovado: 'border-estado-aprovado-line bg-estado-aprovado-bg text-estado-aprovado',
  rejeitado: 'border-estado-rejeitado-line bg-estado-rejeitado-bg text-estado-rejeitado',
};

export function toneClasses(tone: string): string {
  return TONE_CLASSES[tone] ?? TONE_CLASSES.neutro;
}
