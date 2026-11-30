'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui';
import { percentagem } from '@/lib/format';
import { META_LABEL, PREENCHIMENTO_LABEL, type MetaEstado, type PreenchimentoEstado } from '@/lib/status';

export type ObjetivoPainel = {
  id: string;
  codigo: string;
  categoria: string;
  objetivo: string;
  docente: string;
  docenteChave: string;
  escola: string;
  dimensao: string;
  dimensaoChave: string;
  preenchimento: PreenchimentoEstado;
  meta: MetaEstado;
};

type Estado = 'TODOS' | PreenchimentoEstado | 'NA_OU_NOTA';
type Tipo = 'dimensao' | 'docente' | 'escola';

const TIPOS: { key: Tipo; label: string }[] = [
  { key: 'dimensao', label: 'Dimensão' },
  { key: 'docente', label: 'Docente' },
  { key: 'escola', label: 'Escola' },
];

function gruposDoObjetivo(o: ObjetivoPainel, tipo: Tipo): { chave: string; nome: string }[] {
  if (tipo === 'dimensao') return [{ chave: o.dimensaoChave, nome: o.dimensao }];
  if (tipo === 'docente') return [{ chave: o.docenteChave, nome: o.docente }];
  return [{ chave: o.escola, nome: o.escola }];
}

export function DashboardPitd({
  objetivos,
  totalMetasQuantificadas,
  notas,
  origens,
}: {
  objetivos: ObjetivoPainel[];
  totalMetasQuantificadas: number;
  notas: { nome: string; total: number }[];
  origens: { nome: string; total: number }[];
}) {
  const [estado, setEstado] = useState<Estado>('TODOS');
  const [tipo, setTipo] = useState<Tipo>('dimensao');
  const [grupo, setGrupo] = useState('');
  const explorador = useRef<HTMLDivElement>(null);

  const resumo = useMemo(() => {
    const total = objetivos.length;
    const preenchidos = objetivos.filter((o) => o.preenchimento === 'PREENCHIDO').length;
    const porPreencher = objetivos.filter((o) => o.preenchimento === 'POR_PREENCHER').length;
    const na = objetivos.filter((o) => o.preenchimento === 'NA').length;
    const notasContagem = objetivos.filter((o) => o.preenchimento === 'NOTA').length;
    const semMeta = objetivos.filter((o) => o.meta === 'NAO_QUANTIFICADA').length;
    return { total, preenchidos, porPreencher, na, notas: notasContagem, semMeta };
  }, [objetivos]);

  const grupos = useMemo(() => {
    const mapa = new Map<string, { chave: string; nome: string; total: number; preenchidos: number }>();
    for (const o of objetivos) {
      for (const g of gruposDoObjetivo(o, tipo)) {
        const atual = mapa.get(g.chave) ?? { chave: g.chave, nome: g.nome, total: 0, preenchidos: 0 };
        atual.total += 1;
        if (o.preenchimento === 'PREENCHIDO') atual.preenchidos += 1;
        mapa.set(g.chave, atual);
      }
    }
    const lista = [...mapa.values()].map((g) => ({
      ...g,
      cobertura: g.total ? Math.round((g.preenchidos / g.total) * 1000) / 10 : 0,
    }));
    // Por docente a ordem é alfabética; dimensões e escolas seguem o volume.
    return tipo === 'docente'
      ? lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
      : lista.sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
  }, [objetivos, tipo]);

  const grupoAtivo = grupos.find((g) => g.chave === grupo);
  // Com um docente selecionado não há «Limpar grupo»: basta voltar a clicar no
  // cartão para retirar a seleção.
  const mostrarLimpar = Boolean(grupoAtivo) && tipo !== 'docente';

  const filtrados = useMemo(
    () =>
      objetivos.filter((o) => {
        const correspondeEstado =
          estado === 'TODOS' ||
          (estado === 'NA_OU_NOTA'
            ? o.preenchimento === 'NA' || o.preenchimento === 'NOTA'
            : o.preenchimento === estado);
        if (!correspondeEstado) return false;
        if (grupo && !gruposDoObjetivo(o, tipo).some((g) => g.chave === grupo)) return false;
        return true;
      }),
    [objetivos, estado, grupo, tipo],
  );

  function abrirExplorador(novoEstado: Estado) {
    setEstado(novoEstado);
    explorador.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function selecionarGrupo(chave: string) {
    setGrupo((atual) => (atual === chave ? '' : chave));
    explorador.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* ---------------------------------------------------------- Pendências */}
      <section aria-labelledby="pendencias">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Pendencia
            valor={resumo.porPreencher}
            rotulo="Por preencher"
            urgente
            onClick={() => abrirExplorador('POR_PREENCHER')}
          />
          <Pendencia
            valor={resumo.semMeta}
            rotulo="Sem meta quantificada"
            href="/objetivos?meta=NAO_QUANTIFICADA"
          />
          <Pendencia
            valor={resumo.na + resumo.notas}
            rotulo="N/A ou notas"
            onClick={() => abrirExplorador('NA_OU_NOTA')}
          />
          <Pendencia valor={totalMetasQuantificadas} rotulo="Metas quantificadas" href="/objetivos?meta=QUANTIFICADA" />
        </div>
      </section>

      {/* ------------------------------------------------------------ Cobertura */}
      <section className="rounded-xl border border-[#e2e9ee] bg-surface p-4" aria-labelledby="cobertura">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="cobertura" className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
            Cobertura do PITD
          </h2>
          <span className="text-[11px] text-ink-faint">{percentagem(percentagemPreenchidos(resumo), 1)} preenchido</span>
        </div>

        <div
          className="mt-3 flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full bg-[#eef2f5]"
          role="group"
          aria-label="Distribuição dos objetivos por estado de preenchimento"
        >
          {[
            { key: 'PREENCHIDO' as Estado, valor: resumo.preenchidos, cor: '#1f7a4d', label: 'preenchidos' },
            { key: 'POR_PREENCHER' as Estado, valor: resumo.porPreencher, cor: '#0085ca', label: 'por preencher' },
            { key: 'NA_OU_NOTA' as Estado, valor: resumo.na + resumo.notas, cor: '#c3ced8', label: 'N/A ou notas' },
          ].map((s) =>
            s.valor > 0 ? (
              <button
                key={s.key}
                type="button"
                onClick={() => abrirExplorador(s.key)}
                title={`${s.valor} ${s.label}`}
                aria-label={`Ver ${s.valor} objetivos ${s.label}`}
                className="h-full min-w-[6px] cursor-pointer transition-opacity hover:opacity-80"
                style={{ width: `${(s.valor / Math.max(resumo.total, 1)) * 100}%`, background: s.cor }}
              />
            ) : null,
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <LegendaEstado valor={resumo.preenchidos} label="preenchidos" cor="#1f7a4d" onClick={() => abrirExplorador('PREENCHIDO')} />
          <LegendaEstado valor={resumo.porPreencher} label="por preencher" cor="#0085ca" onClick={() => abrirExplorador('POR_PREENCHER')} />
          <LegendaEstado
            valor={resumo.na + resumo.notas}
            label="N/A ou notas"
            cor="#c3ced8"
            onClick={() => abrirExplorador('NA_OU_NOTA')}
          />
        </div>
      </section>

      {/* ------------------------------------------------- Objetivos + progresso */}
      <section ref={explorador} className="scroll-mt-24 overflow-hidden rounded-xl border border-[#e2e9ee] bg-surface">
        <div className="flex flex-col">
          <div className="order-2 min-w-0">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line bg-[#f8fafb] text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                    <th className="w-[54%] px-4 py-2 font-semibold md:w-[44%]">Objetivo</th>
                    <th className="hidden w-[27%] px-3 py-2 font-semibold md:table-cell">Docente</th>
                    <th className="w-[30%] px-3 py-2 font-semibold md:w-[20%]">Estado</th>
                    <th className="w-[16%] px-3 py-2 md:w-[9%]" />
                  </tr>
                </thead>
                <tbody>
                  {filtrados.slice(0, 8).map((o) => (
                    <tr key={o.id} className="border-b border-line/80 transition-colors hover:bg-[#f9fbfc]">
                      <td className="px-4 py-2">
                        <span className="flex items-center gap-2">
                          <span className="flex-none rounded bg-[#eef4f8] px-1.5 py-0.5 text-[10px] font-semibold text-ink-soft">
                            {o.codigo}
                          </span>
                          <span className="min-w-0 break-words text-ink">
                            {o.categoria || o.objetivo || 'Sem categoria'}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] text-ink-faint md:hidden">{o.docente}</span>
                      </td>
                      <td className="hidden px-3 py-2 md:table-cell">
                        <Link href={`/docentes/${o.docenteChave}`} className="block break-words text-xs leading-snug text-ink-soft no-underline hover:underline">
                          {o.docente}
                        </Link>
                        <span className="block break-words text-[11px] leading-snug text-ink-faint">{o.escola}</span>
                      </td>
                      <td className="px-3 py-2">
                        <Badge tone={tomPreenchimento(o.preenchimento)}>
                          {PREENCHIMENTO_LABEL[o.preenchimento]}
                        </Badge>
                        <span className="mt-1 hidden flex-wrap gap-1 sm:flex">
                          <span className="text-[11px] text-ink-faint">{META_LABEL[o.meta]}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Link
                          href={`/objetivos/${o.id}`}
                          className="rounded-md px-2 py-1 text-xs font-semibold text-primary-600 no-underline transition-colors hover:bg-primary-50"
                        >
                          Abrir
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-ink-soft">
                        Sem objetivos para os filtros selecionados.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2">
              <span className="text-[11px] text-ink-faint">
                {filtrados.length > 8 ? `A mostrar 8 de ${filtrados.length}.` : `${filtrados.length} objetivos.`}
              </span>
              <span className="flex items-center gap-3">
                {estado !== 'TODOS' ? (
                  <button
                    type="button"
                    onClick={() => setEstado('TODOS')}
                    className="text-xs font-semibold text-primary-600 transition-colors hover:text-primary-700"
                  >
                    Ver todos
                  </button>
                ) : null}
                <Link href="/objetivos" className="text-xs font-semibold text-primary-600 no-underline hover:text-primary-700">
                  Abrir objetivos
                </Link>
              </span>
            </div>
          </div>

          <aside className="order-1 border-b border-line">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-1.5 pt-2.5">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-faint">Progresso</h3>
              <div className="flex rounded-lg bg-[#f1f5f8] p-0.5" role="tablist" aria-label="Agrupar progresso">
                {TIPOS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={tipo === t.key}
                    onClick={() => {
                      setTipo(t.key);
                      setGrupo('');
                    }}
                    className={`rounded-[6px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                      tipo === t.key ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(16,42,64,0.08)]' : 'text-ink-faint hover:text-ink'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="grid gap-1.5 px-3 pb-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {grupos.map((g) => {
                const ativo = g.chave === grupo;
                return (
                  <li key={g.chave}>
                    <button
                      type="button"
                      onClick={() => selecionarGrupo(g.chave)}
                      aria-pressed={ativo}
                      title={`${g.nome} · ${g.total} objetivos · ${g.preenchidos} preenchidos`}
                      className={`group w-full rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                        ativo ? 'border-primary-200 bg-[#f0f8fd]' : 'border-line bg-surface hover:border-line-strong hover:bg-[#f7fafc]'
                      }`}
                    >
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`min-w-0 break-words text-xs leading-snug ${ativo ? 'font-semibold text-ink' : 'text-ink-soft'}`}>
                          {g.nome}
                        </span>
                        <span className="flex-none text-[11px] tabular-nums text-ink-faint">
                          <span className="font-semibold text-ink">{percentagem(g.cobertura, 1)}</span>
                          <span className="ml-1">{g.total}</span>
                        </span>
                      </span>
                      <span className="mt-1 flex h-[4px] w-full overflow-hidden rounded-full bg-[#eef2f5]">
                        <span
                          className="h-full rounded-full transition-[width] duration-300"
                          style={{
                            width: `${g.cobertura}%`,
                            background: g.cobertura >= 100 ? '#1f7a4d' : ativo ? '#0071ad' : '#0085ca',
                          }}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
              {grupos.length === 0 ? <li className="px-3 py-4 text-sm text-ink-soft">Sem dados.</li> : null}
            </ul>
            {mostrarLimpar ? (
              <div className="border-t border-line px-4 py-2">
                <button
                  type="button"
                  onClick={() => setGrupo('')}
                  className="text-xs font-semibold text-primary-600 transition-colors hover:text-primary-700"
                >
                  Limpar grupo
                </button>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {/* --------------------------------------------------------- Qualidade */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#e2e9ee] bg-surface">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-faint">Origem das metas</h2>
            <span className="text-[11px] text-ink-faint">{origens.length} origens</span>
          </div>
          <div className="p-4">
            <ul className="flex flex-col gap-2">
              {origens.map((o, index) => (
                <li key={o.nome}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 break-words text-[13px] leading-snug text-ink-soft">
                      {o.nome}
                    </span>
                    <span className="flex-none text-xs tabular-nums text-ink-faint">
                      <span className="text-sm font-semibold text-ink">{o.total}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-[7px] w-full overflow-hidden rounded-full bg-[#eef2f5]">
                    <div
                      className="h-[7px] rounded-full"
                      style={{
                        width: `${Math.min(100, (o.total / Math.max(1, origens[0]?.total ?? 1)) * 100)}%`,
                        background: ['#0085ca', '#0071ad', '#5ba7d6'][index % 3],
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-xl border border-[#e2e9ee] bg-surface">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-faint">Notas DEA</h2>
            <Link href="/objetivos?nota=COM" className="text-xs font-semibold text-primary-600 no-underline hover:text-primary-700">
              Ver objetivos
            </Link>
          </div>
          <div className="p-3">
            {notas.length === 0 ? (
              <p className="px-1 py-4 text-sm text-ink-soft">Sem notas registadas.</p>
            ) : (
              <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line">
                {notas.map((n) => (
                  <li key={n.nome} className="bg-surface">
                    <div className="flex items-center gap-3 px-4 py-2.5">
                      <span className="h-1.5 w-1.5 flex-none rounded-full" style={{ background: '#c08a2e' }} aria-hidden />
                      <span className="min-w-0 flex-1 text-[13px] leading-snug text-ink">{n.nome}</span>
                      <span className="flex-none text-[11px] font-semibold tabular-nums text-ink-soft">{n.total}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function percentagemPreenchidos(r: { total: number; preenchidos: number }): number {
  return r.total ? Math.round((r.preenchidos / r.total) * 1000) / 10 : 0;
}

function tomPreenchimento(estado: PreenchimentoEstado): string {
  return estado === 'PREENCHIDO' ? 'aprovado' : estado === 'POR_PREENCHER' ? 'pendente' : estado === 'NOTA' ? 'info' : 'neutro';
}

function Pendencia({
  valor,
  rotulo,
  href,
  onClick,
  urgente = false,
}: {
  valor: number;
  rotulo: string;
  href?: string;
  onClick?: () => void;
  urgente?: boolean;
}) {
  const alerta = valor > 0 && urgente;
  const classe = `flex flex-col rounded-xl border px-3 py-2.5 text-left transition-colors ${
    valor === 0
      ? 'border-[#e8eef2] bg-[#fbfcfd] text-ink-faint'
      : alerta
        ? 'border-[#ecd9a4] bg-[#fffbf2] text-ink hover:border-[#dfc88e]'
        : 'border-[#e2e9ee] bg-surface text-ink hover:border-[#cfdbe4]'
  }`;
  const conteudo = (
    <>
      <span className={`text-[20px] font-semibold leading-none tabular-nums ${valor === 0 ? 'text-ink-faint' : ''}`}>
        {valor}
      </span>
      <span className="mt-1 text-[11px] font-medium leading-snug text-ink-soft">{rotulo}</span>
    </>
  );
  return href ? (
    <Link href={href} className={`${classe} no-underline`}>
      {conteudo}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={classe}>
      {conteudo}
    </button>
  );
}

function LegendaEstado({ valor, label, cor, onClick }: { valor: number; label: string; cor: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-baseline gap-1.5 text-ink-soft transition-colors hover:text-ink">
      <span className="inline-block h-2 w-2 flex-none rounded-full" style={{ background: cor }} aria-hidden />
      <span className="font-semibold text-ink tabular-nums">{valor}</span>
      <span>{label}</span>
    </button>
  );
}
