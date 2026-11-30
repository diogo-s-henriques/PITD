/** Formatação em pt-PT, determinística entre servidor e cliente. */

const numFmt = new Intl.NumberFormat('pt-PT');

export function numero(value: number | null | undefined): string {
  return value === null || value === undefined ? '-' : numFmt.format(value);
}

export function percentagem(value: number | null | undefined, decimais = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '-';
  return `${value.toFixed(decimais).replace('.', ',')}%`;
}

export function dataLonga(d: Date | string | null | undefined): string {
  if (!d) return '-';
  const date = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function iniciais(nome: string): string {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function truncar(texto: string, limite: number): string {
  return texto.length > limite ? `${texto.slice(0, limite).trimEnd()}…` : texto;
}

export function plural(total: number, singular: string, pluralForma: string): string {
  return `${total} ${total === 1 ? singular : pluralForma}`;
}

/** Divide a meta em tópicos legíveis (linhas, travessões e numeração). */
export function itensMeta(meta: string | null | undefined): string[] {
  const texto = String(meta ?? '').replace(/\r/g, '').trim();
  if (!texto) return [];
  const blocos = /\n/.test(texto) ? texto.split('\n') : texto.includes(';') ? texto.split(';') : [texto];
  return blocos
    .flatMap((bloco) => bloco.split(/(?=\s*\d{1,2}[).]\s+)/))
    .map((item) =>
      item
        .replace(/^\s*(?:[-•]|\d{1,2}[).])\s*/, '')
        .replace(/\s+/g, ' ')
        .replace(/[;,.]+\s*$/, '')
        .trim(),
    )
    .filter(Boolean);
}
