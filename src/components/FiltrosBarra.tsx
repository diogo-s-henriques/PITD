'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type OpcaoFiltro = { value: string; label: string };

export type CampoFiltro = {
  name: string;
  label: string;
  value: string;
  tipo?: 'text' | 'select' | 'date';
  placeholder?: string;
  opcoes?: OpcaoFiltro[];
  span?: number;
  secundario?: boolean;
};

const COLUNAS: Record<number, string> = {
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
};

const SPAN: Record<number, string> = {
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
};

function hrefCom(campos: CampoFiltro[], ocultos: { name: string; value: string }[], remover?: string) {
  const params = new URLSearchParams();
  for (const campo of [...campos, ...ocultos.map((o) => ({ ...o, label: '', tipo: 'text' as const }))]) {
    if (campo.name === remover || !campo.value) continue;
    params.set(campo.name, campo.value);
  }
  const q = params.toString();
  return q ? `?${q}` : '';
}

/**
 * Barra de filtros comum à plataforma.
 *
 * Mantém os filtros no URL (partilháveis e recarregáveis), atualiza os
 * resultados ao mudar um select e faz debounce na pesquisa. Os filtros
 * secundários ficam numa secção recolhida para não sobrecarregar a página.
 */
export function FiltrosBarra({
  acao,
  campos,
  ocultos = [],
  limparHref,
  resultados,
  submitLabel = 'Aplicar',
  colunas = 5,
}: {
  acao: string;
  campos: CampoFiltro[];
  ocultos?: { name: string; value: string }[];
  limparHref: string;
  resultados?: string;
  submitLabel?: string;
  colunas?: number;
}) {
  const router = useRouter();
  const timer = useRef<number | undefined>(undefined);
  const valoresRef = useRef<Record<string, string>>(
    Object.fromEntries(campos.map((c) => [c.name, c.value])),
  );
  const [valores, setValores] = useState<Record<string, string>>(valoresRef.current);
  const primarios = campos.filter((c) => !c.secundario);
  const secundarios = campos.filter((c) => c.secundario);
  const ativos = campos.filter((c) => c.value);
  const secundariosAtivos = secundarios.some((c) => c.value);

  // Quando chega uma nova versão da página (filtros aplicados ou limpos),
  // sincroniza os campos sem os desmontar nem perder o foco.
  useEffect(() => {
    const proximo = Object.fromEntries(campos.map((c) => [c.name, c.value]));
    valoresRef.current = proximo;
    setValores(proximo);
  }, [campos]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  function navegar() {
    if (timer.current) window.clearTimeout(timer.current);
    const params = new URLSearchParams();
    for (const [chave, valor] of Object.entries(valoresRef.current)) {
      if (valor) params.set(chave, valor);
    }
    for (const o of ocultos) {
      if (o.value) params.set(o.name, o.value);
    }
    params.delete('pagina');
    const q = params.toString();
    router.push(q ? `${acao}?${q}` : acao);
  }

  function atualizar(name: string, valor: string, imediato = false) {
    const proximo = { ...valoresRef.current, [name]: valor };
    valoresRef.current = proximo;
    setValores(proximo);
    if (timer.current) window.clearTimeout(timer.current);
    if (imediato) {
      navegar();
      return;
    }
    timer.current = window.setTimeout(navegar, 400);
  }

  const campo = (c: CampoFiltro) => {
    const valor = valores[c.name] ?? '';
    return (
      <div key={c.name} className={SPAN[c.span ?? 1] ?? ''}>
        <label className="label" htmlFor={c.name}>
          {c.label}
        </label>
        {c.tipo === 'select' ? (
          <select
            id={c.name}
            name={c.name}
            className="select"
            value={valor}
            onChange={(e) => atualizar(c.name, e.target.value, true)}
          >
            {(c.opcoes ?? [{ value: '', label: 'Todos' }]).map((o) => (
              <option key={o.value || 'todos'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={c.name}
            name={c.name}
            type={c.tipo === 'date' ? 'date' : 'text'}
            className="input"
            value={valor}
            placeholder={c.placeholder}
            onChange={(e) => atualizar(c.name, e.target.value, c.tipo !== 'text')}
          />
        )}
      </div>
    );
  };

  return (
    <div className="mb-4">
      <form
        method="get"
        action={acao}
        onSubmit={(e) => {
          e.preventDefault();
          navegar();
        }}
        className="panel p-3"
      >
        {ocultos.map((o) => (
          <input key={o.name} type="hidden" name={o.name} value={o.value} />
        ))}

        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${COLUNAS[colunas] ?? COLUNAS[5]}`}>
          {primarios.map(campo)}
        </div>

        {secundarios.length > 0 ? (
          <details className="mt-3 border-t border-line pt-3" open={secundariosAtivos}>
            <summary className="cursor-pointer text-xs font-semibold text-ink-soft">
              Mais filtros
              {secundariosAtivos ? (
                <span className="ml-1.5 text-primary-600">
                  ({secundarios.filter((c) => c.value).length} ativo
                  {secundarios.filter((c) => c.value).length === 1 ? '' : 's'})
                </span>
              ) : null}
            </summary>
            <div className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 ${COLUNAS[colunas] ?? COLUNAS[5]}`}>
              {secundarios.map(campo)}
            </div>
          </details>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" className="btn-primary">
              {submitLabel}
            </button>
            <Link
              href={limparHref}
              className="btn-secondary no-underline"
              onClick={() => {
                if (timer.current) window.clearTimeout(timer.current);
              }}
            >
              Limpar
            </Link>
            {resultados ? <span className="text-xs text-ink-faint">{resultados}</span> : null}
          </div>
          <span className="text-[11px] text-ink-faint">
            {ativos.length === 0
              ? 'Sem filtros aplicados'
              : `${ativos.length} filtro${ativos.length === 1 ? '' : 's'} ativo${ativos.length === 1 ? '' : 's'}`}
          </span>
        </div>
      </form>

      {ativos.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">A filtrar por</span>
          {ativos.map((c) => {
            const rotulo =
              c.tipo === 'select'
                ? (c.opcoes?.find((o) => o.value === c.value)?.label ?? c.value)
                : c.value;
            return (
              <Link
                key={c.name}
                href={`${acao}${hrefCom(campos, ocultos, c.name)}`}
                className="inline-flex items-center gap-1 border border-primary-200 bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700 no-underline hover:bg-primary-100"
                title={`Remover filtro ${c.label}`}
                onClick={() => {
                  if (timer.current) window.clearTimeout(timer.current);
                }}
              >
                <span className="text-primary-600/70">{c.label}:</span> {rotulo}
                <span aria-hidden>×</span>
              </Link>
            );
          })}
          <Link
            href={limparHref}
            className="ml-1 text-[11px] font-semibold text-primary-600 no-underline hover:underline"
            onClick={() => {
              if (timer.current) window.clearTimeout(timer.current);
            }}
          >
            Limpar tudo
          </Link>
        </div>
      ) : null}
    </div>
  );
}
