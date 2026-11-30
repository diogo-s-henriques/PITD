import Link from 'next/link';
import { Badge, PageHeader, Panel, ProgressBar } from '@/components/ui';
import { BarList, CHART, Donut, Kpi } from '@/components/charts';
import { numero, percentagem, plural } from '@/lib/format';
import { carregarDados } from '@/lib/dados';
import {
  categoriasDe,
  notasDea,
  origensDe,
  porDimensao,
  porDocente,
  porEscola,
  resumo,
} from '@/lib/pitd';

export const metadata = { title: 'Estatísticas' };
export const dynamic = 'force-dynamic';

export default async function EstatisticasPage() {
  const { objetivos, dimensoes, docentes, meta } = await carregarDados();
  const r = resumo(objetivos);
  const dimensao = porDimensao(objetivos, dimensoes);
  const escolas = porEscola(objetivos);
  const docentesGrupos = porDocente(objetivos);
  const categorias = categoriasDe(objetivos).slice(0, 10);
  const origens = origensDe(objetivos);
  const notas = notasDea(objetivos);

  const estados = [
    { label: 'Preenchido', value: r.preenchidos, color: CHART.green, href: '/objetivos?preenchido=PREENCHIDO' },
    { label: 'Por preencher', value: r.porPreencher, color: CHART.primary, href: '/objetivos?preenchido=POR_PREENCHER' },
    { label: 'N/A', value: r.na, color: CHART.gray, href: '/objetivos?preenchido=NA' },
    { label: 'Nota', value: r.notas, color: CHART.light, href: '/objetivos?preenchido=NOTA' },
  ].filter((e) => e.value > 0);

  return (
    <div>
      <PageHeader
        title="Estatísticas"
        actions={
          <Link href="/docentes" className="btn-secondary no-underline">
            Docentes
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">Objetivos PITD · leitura agregada</p>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-soft">
            Uma leitura simples do plano. Clique numa dimensão, numa escola ou num estado para ver os objetivos que
            estão por trás de cada número.
          </p>
        </div>
        <Badge tone="info">Fonte: {meta.fonte}</Badge>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Objetivos no PITD" value={numero(r.total)} />
        <Kpi label="Com objetivo preenchido" value={`${numero(r.preenchidos)} de ${numero(r.total)}`}>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">Cobertura de {percentagem(r.cobertura, 1)}</p>
        </Kpi>
        <Kpi label="Metas quantificadas" value={`${numero(r.metasQuantificadas)} de ${numero(r.total)}`} accent>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
            {percentagem(r.coberturaMeta, 1)} do total de objetivos
          </p>
        </Kpi>
        <Kpi label="Por preencher" value={numero(r.porPreencher)} href="/objetivos?preenchido=POR_PREENCHER">
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
            {plural(r.na + r.notas, 'linha N/A ou nota', 'linhas N/A ou nota')}
          </p>
        </Kpi>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Panel title="Preenchimento dos objetivos" className="lg:col-span-4" bodyClassName="p-4">
          <Donut data={estados} centerLabel="Objetivos" />
          <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
            «Por preencher» corresponde às linhas em que o docente assinalou «Não». «N/A» e «Nota» assinalam linhas sem
            objetivo aplicável ou com observações fora da tabela.
          </p>
        </Panel>

        <Panel title="Objetivos por dimensão" className="lg:col-span-8" bodyClassName="p-4">
          <BarList
            items={dimensao.map((d) => ({
              label: d.nome,
              value: d.total,
              nota: `${d.preenchidos} preenchidos`,
              href: `/objetivos?dimensao=${d.chave}`,
            }))}
          />
          <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
            Clique numa dimensão para consultar os respetivos objetivos e indicadores.
          </p>
        </Panel>

        <Panel title="Metas quantificadas por dimensão" className="lg:col-span-6" bodyClassName="p-4">
          <BarList
            items={dimensao.map((d) => ({
              label: d.nome,
              value: d.metasQuantificadas,
              nota: `${d.metasQuantificadas} de ${d.total} · ${percentagem(d.coberturaMeta, 1)}`,
              href: `/objetivos?dimensao=${d.chave}&meta=QUANTIFICADA`,
            }))}
          />
        </Panel>

        <Panel title="Objetivos por escola" className="lg:col-span-6" bodyClassName="p-4">
          <BarList
            items={escolas.map((e) => ({
              label: e.nome,
              value: e.total,
              nota: `${e.preenchidos} preenchidos`,
              href: `/objetivos?escola=${encodeURIComponent(e.nome)}`,
            }))}
          />
        </Panel>

        <Panel title="Origem das metas" className="lg:col-span-5" bodyClassName="p-4">
          <BarList
            items={origens.map((o) => ({
              label: o.nome,
              value: o.total,
              nota: percentagem((o.total / Math.max(1, r.total)) * 100, 1),
            }))}
          />
          <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
            Indica se a meta foi proposta pelo docente ou sinalizada pela DEA como proposta a rever.
          </p>
        </Panel>

        <Panel title="Notas DEA e linhas a rever" className="lg:col-span-7" bodyClassName="p-0">
          <ul className="divide-y divide-line">
            {notas.map((n) => (
              <li key={n.nome} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-[#c08a2e]" aria-hidden />
                  <span className="text-[13px] leading-snug text-ink">{n.nome}</span>
                </div>
                <span className="flex-none text-xs font-semibold tabular-nums text-ink-soft">{n.total}</span>
              </li>
            ))}
            {notas.length === 0 ? <li className="px-4 py-6 text-sm text-ink-soft">Sem notas registadas.</li> : null}
          </ul>
          <div className="border-t border-line px-4 py-2.5">
            <Link href="/objetivos?nota=COM" className="text-xs font-semibold text-primary-600 no-underline hover:underline">
              Ver linhas com nota DEA →
            </Link>
          </div>
        </Panel>

        <Panel title="Categorias com mais objetivos" className="lg:col-span-7" bodyClassName="p-4">
          <BarList
            items={categorias.map((c) => ({
              label: c.nome,
              value: c.total,
              href: `/objetivos?q=${encodeURIComponent(c.nome)}`,
            }))}
          />
          {categoriasDe(objetivos).length > categorias.length ? (
            <p className="mt-3 text-[11px] text-ink-faint">A mostrar as 10 categorias com mais objetivos.</p>
          ) : null}
        </Panel>

        <Panel title="O que significam estes números?" className="lg:col-span-5" bodyClassName="p-4">
          <dl className="space-y-3 text-sm leading-relaxed text-ink-soft">
            <div>
              <dt className="font-semibold text-ink">Preenchido</dt>
              <dd>O docente assinalou «Sim» na coluna «Preenchido» do PITD.</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Meta quantificada</dt>
              <dd>
                A coluna «Meta quantificada nos indicadores (estimativa DEA)» está assinalada com «Sim» e existe uma meta
                definida.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Por preencher</dt>
              <dd>O objetivo não foi preenchido. Não é o mesmo que um objetivo com 0% de execução.</dd>
            </div>
          </dl>
          <details className="mt-3 border-t border-line pt-3">
            <summary className="cursor-pointer text-xs font-semibold text-primary-600">Metodologia completa</summary>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-ink-faint">
              <li>
                <strong className="text-ink-soft">Objetivos:</strong> todas as linhas da folha «{meta.folha}» do
                ficheiro {meta.fonte}.
              </li>
              <li>
                <strong className="text-ink-soft">Dimensões:</strong> A, B, C e D do PITD, depois de uniformizados os
                títulos usados em cada escola.
              </li>
              <li>
                <strong className="text-ink-soft">Cobertura:</strong> percentagem de objetivos preenchidos sobre o total
                de objetivos do mesmo âmbito.
              </li>
              <li>
                <strong className="text-ink-soft">Realizado e Cumprido:</strong> ainda não existem registos no ficheiro;
                por isso não são apresentadas percentagens de execução.
              </li>
            </ul>
          </details>
        </Panel>
      </div>

      <Panel title={`Preenchimento por docente (${docentes.length})`} bodyClassName="p-0">
        <div className="max-h-[560px] overflow-auto">
          <table className="table table-compact min-w-[820px]">
            <thead className="sticky top-0 z-10">
              <tr>
                <th>Docente</th>
                <th>Escola</th>
                <th>Objetivos</th>
                <th>Preenchidos</th>
                <th>Metas quantificadas</th>
                <th className="min-w-[160px]">Preenchimento</th>
              </tr>
            </thead>
            <tbody>
              {docentesGrupos.map((d) => {
                const escola = docentes.find((x) => x.chave === d.chave)?.escola ?? '-';
                return (
                  <tr key={d.chave}>
                    <td>
                      <Link href={`/docentes/${d.chave}`} className="text-ink no-underline hover:underline">
                        {d.nome}
                      </Link>
                    </td>
                    <td className="text-[11px] text-ink-soft">{escola}</td>
                    <td className="tabular-nums text-ink-soft">{d.total}</td>
                    <td className="tabular-nums text-ink-soft">
                      {d.preenchidos}
                      <span className="ml-1 text-[10px] text-ink-faint">({percentagem(d.cobertura, 0)})</span>
                    </td>
                    <td className="tabular-nums text-ink-soft">
                      {d.metasQuantificadas}
                      <span className="ml-1 text-[10px] text-ink-faint">({percentagem(d.coberturaMeta, 0)})</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="w-10 text-right text-[11px] font-semibold tabular-nums">
                          {percentagem(d.cobertura, 1)}
                        </span>
                        <div className="flex-1">
                          <ProgressBar value={d.cobertura} height={5} />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
