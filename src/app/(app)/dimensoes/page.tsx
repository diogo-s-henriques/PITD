import Link from 'next/link';
import { PageHeader, Panel } from '@/components/ui';
import { BarList, Kpi } from '@/components/charts';
import { numero, percentagem, plural } from '@/lib/format';
import { carregarVisao } from '@/lib/visao';
import { categoriasDe, porDimensao, resumo } from '@/lib/pitd';

export const metadata = { title: 'Dimensões' };
export const dynamic = 'force-dynamic';

export default async function DimensoesPage() {
  const { objetivos, dimensoes } = await carregarVisao();
  const r = resumo(objetivos);
  const grupos = porDimensao(objetivos, dimensoes);

  return (
    <div>
      <PageHeader title="Dimensões do PITD" />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Dimensões" value={dimensoes.length} />
        <Kpi label="Objetivos" value={numero(r.total)} />
        <Kpi label="Preenchidos" value={`${numero(r.preenchidos)} de ${numero(r.total)}`} accent />
        <Kpi label="Metas quantificadas" value={`${numero(r.metasQuantificadas)} de ${numero(r.total)}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {grupos.map((grupo) => {
          const categorias = categoriasDe(objetivos.filter((o) => o.dimensao === grupo.nome)).slice(0, 7);
          return (
            <Panel
              key={grupo.chave}
              title={grupo.nome}
              actions={
                <Link href={`/objetivos?dimensao=${grupo.chave}`} className="text-xs font-semibold no-underline">
                  Abrir
                </Link>
              }
              bodyClassName="p-4"
            >
              <div className="mb-3 grid grid-cols-3 gap-2 border-b border-line pb-3">
                <div>
                  <p className="eyebrow">Objetivos</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">{numero(grupo.total)}</p>
                </div>
                <div>
                  <p className="eyebrow">Preenchidos</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">{numero(grupo.preenchidos)}</p>
                </div>
                <div>
                  <p className="eyebrow">Metas quantificadas</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">{numero(grupo.metasQuantificadas)}</p>
                </div>
              </div>

              <div className="mb-3 flex items-center gap-2">
                <span className="w-12 flex-none text-xs font-semibold tabular-nums text-ink">{percentagem(grupo.cobertura, 1)}</span>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef2f5]">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${grupo.cobertura}%`, background: grupo.cobertura >= 100 ? '#1f7a4d' : '#0085ca' }}
                  />
                </span>
                <span className="flex-none text-[11px] text-ink-faint">preenchimento</span>
              </div>

              <p className="eyebrow mb-2">Categorias com mais objetivos</p>
              <BarList
                items={categorias.map((c) => ({
                  label: c.nome,
                  value: c.total,
                  href: `/objetivos?dimensao=${grupo.chave}&q=${encodeURIComponent(c.nome)}`,
                }))}
              />

              <p className="mt-3 text-[11px] text-ink-faint">
                {plural(grupo.porPreencher, 'objetivo por preencher', 'objetivos por preencher')} ·{' '}
                {plural(grupo.na + grupo.notas, 'linha N/A ou nota', 'linhas N/A ou nota')}
              </p>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
