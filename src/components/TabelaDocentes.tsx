'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { percentagem } from '@/lib/format';

export type LinhaDocente = {
  chave: string;
  nome: string;
  escola: string;
  total: number;
  preenchidos: number;
  porPreencher: number;
  metasQuantificadas: number;
  cobertura: number;
  coberturaMeta: number;
};

type Coluna = 'nome' | 'escola' | 'total' | 'porPreencher' | 'metas' | 'cobertura';
type Direcao = 'asc' | 'desc';

const COLUNAS: { chave: Coluna; label: string }[] = [
  { chave: 'nome', label: 'Docente' },
  { chave: 'escola', label: 'Escola' },
  { chave: 'total', label: 'Objetivos' },
  { chave: 'porPreencher', label: 'Em falta' },
  { chave: 'metas', label: 'Metas' },
  { chave: 'cobertura', label: 'Preenchimento' },
];

function valorDe(linha: LinhaDocente, coluna: Coluna): string | number {
  switch (coluna) {
    case 'nome':
      return linha.nome;
    case 'escola':
      return linha.escola;
    case 'total':
      return linha.total;
    case 'porPreencher':
      return linha.porPreencher;
    case 'metas':
      return linha.metasQuantificadas;
    case 'cobertura':
      return linha.cobertura;
  }
}

export function TabelaDocentes({ linhas }: { linhas: LinhaDocente[] }) {
  const [ordem, setOrdem] = useState<{ coluna: Coluna; direcao: Direcao }>({
    coluna: 'nome',
    direcao: 'asc',
  });
  const [termo, setTermo] = useState('');

  const visiveis = useMemo(() => {
    const alvo = termo.trim().toLowerCase();
    const filtradas = alvo
      ? linhas.filter(
          (l) => l.nome.toLowerCase().includes(alvo) || l.escola.toLowerCase().includes(alvo),
        )
      : linhas;
    const fator = ordem.direcao === 'asc' ? 1 : -1;
    return [...filtradas].sort((a, b) => {
      const va = valorDe(a, ordem.coluna);
      const vb = valorDe(b, ordem.coluna);
      if (typeof va === 'string' && typeof vb === 'string') {
        return va.localeCompare(vb, 'pt') * fator;
      }
      return ((va as number) - (vb as number)) * fator;
    });
  }, [linhas, ordem, termo]);

  function ordenar(coluna: Coluna) {
    setOrdem((atual) =>
      atual.coluna === coluna
        ? { coluna, direcao: atual.direcao === 'asc' ? 'desc' : 'asc' }
        : { coluna, direcao: coluna === 'nome' || coluna === 'escola' ? 'asc' : 'desc' },
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-faint">
          <span className="font-semibold text-ink">{visiveis.length}</span>
          <span>{visiveis.length === 1 ? 'docente' : 'docentes'}</span>
          <span aria-hidden>·</span>
          <span>
            {COLUNAS.find((c) => c.chave === ordem.coluna)?.label}{' '}
            {ordem.direcao === 'asc' ? '↑' : '↓'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Filtrar docente ou escola"
            className="input h-7 w-[220px] py-0 text-[11px]"
            aria-label="Filtrar docentes"
          />
          {termo ? (
            <button
              type="button"
              onClick={() => setTermo('')}
              className="text-[11px] font-semibold text-primary-600 hover:text-primary-700"
            >
              Limpar
            </button>
          ) : null}
        </div>
      </div>

      <div className="max-h-[600px] overflow-auto border-t border-[#eef3f7]">
        <table className="w-full min-w-[780px] border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-[#f7fafc]">
            <tr>
              {COLUNAS.map((coluna) => {
                const ativa = ordem.coluna === coluna.chave;
                return (
                  <th
                    key={coluna.chave}
                    aria-sort={ativa ? (ordem.direcao === 'asc' ? 'ascending' : 'descending') : 'none'}
                    className="border-b border-[#e9eff4] px-3 py-1.5 text-left text-[10px] font-semibold uppercase tracking-wider text-ink-faint"
                  >
                    <button
                      type="button"
                      onClick={() => ordenar(coluna.chave)}
                      className={`flex items-center gap-1 text-left uppercase tracking-wider transition-colors hover:text-ink ${
                        ativa ? 'text-primary-700' : ''
                      }`}
                      title={`Ordenar por ${coluna.label}`}
                    >
                      {coluna.label}
                      <span aria-hidden className={ativa ? 'text-[8px]' : 'text-[8px] text-line-strong'}>
                        {ativa ? (ordem.direcao === 'asc' ? '▲' : '▼') : '▲▼'}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visiveis.map((d) => (
              <tr key={d.chave} className="border-b border-[#f1f5f8] last:border-0 hover:bg-[#f9fbfd]">
                <td className="px-3 py-1.5">
                  <Link href={`/docentes/${d.chave}`} className="font-medium text-ink no-underline hover:underline">
                    {d.nome}
                  </Link>
                </td>
                <td className="px-3 py-1.5 text-[11px] text-ink-soft">{d.escola}</td>
                <td className="px-3 py-1.5 tabular-nums text-ink-soft">{d.total}</td>
                <td className="px-3 py-1.5">
                  <span className={`tabular-nums ${d.porPreencher > 0 ? 'font-semibold text-ink' : 'text-ink-faint'}`}>
                    {d.porPreencher}
                  </span>
                </td>
                <td className="px-3 py-1.5 tabular-nums text-ink-soft">
                  {d.metasQuantificadas}
                  <span className="ml-1 text-[10px] text-ink-faint">({percentagem(d.coberturaMeta, 0)})</span>
                </td>
                <td className="px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="h-1 w-14 flex-none overflow-hidden rounded-full bg-[#eef2f5]">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${d.cobertura}%`,
                          background: d.cobertura >= 100 ? '#1f7a4d' : '#0085ca',
                        }}
                      />
                    </span>
                    <span className="w-10 flex-none text-right text-[11px] tabular-nums text-ink-soft">
                      {percentagem(d.cobertura, 0)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {visiveis.length === 0 ? (
              <tr>
                <td colSpan={COLUNAS.length} className="px-4 py-8 text-center text-sm text-ink-soft">
                  Sem docentes para o filtro indicado.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
